'use strict'
// Neighboring requests share one immutable HTTP object. The compressed
// byte cache is bounded, and each caller gets fresh, mutable tile data.
window.ManhattanTile = (function (index) {
  const ready = new Map(), pending = new Map()
  const budget = 8 * 1024 * 1024
  let retained = 0
  function keep(page, data) {
    if (data.byteLength > budget) return
    while (ready.size && retained + data.byteLength > budget) {
      const oldest = ready.keys().next().value
      retained -= ready.get(oldest).byteLength
      ready.delete(oldest)
    }
    ready.set(page, data)
    retained += data.byteLength
  }
  function load(page) {
    const controller = new AbortController()
    const task = { controller, users: 0 }
    pending.set(page, task)
    task.promise = fetch('./data/map-' + page + '.bin', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error('Map page ' + page + ' returned ' + response.status)
        return response.arrayBuffer()
      })
      .then(bytes => {
        if (pending.get(page) === task) keep(page, bytes)
        return bytes
      })
      .finally(() => {
        if (pending.get(page) === task) pending.delete(page)
      })
    return task
  }
  function acquire(page, signal) {
    const hit = ready.get(page)
    if (hit) {
      ready.delete(page)
      ready.set(page, hit)
      return hit
    }
    const task = pending.get(page) || load(page)
    task.users++
    return new Promise((resolve, reject) => {
      let active = true
      function finish() {
        if (!active) return
        active = false
        signal.removeEventListener('abort', cancel)
        if (--task.users === 0 && pending.get(page) === task) {
          pending.delete(page)
          task.controller.abort()
        }
      }
      function cancel() {
        finish()
        reject(signal.reason || new DOMException('Cancelled', 'AbortError'))
      }
      signal.addEventListener('abort', cancel, { once: true })
      task.promise.then(value => { finish(); resolve(value) }, err => { finish(); reject(err) })
      if (signal.aborted) cancel()
    })
  }
  return async (id, signal) => {
    if (!Object.hasOwn(index, id)) throw Error('Unknown city tile ' + id)
    signal.throwIfAborted()
    const [page, offset, length] = index[id]
    const bytes = await acquire(page, signal)
    signal.throwIfAborted()
    const slice = new Uint8Array(bytes, offset, length)
    const stream = new Blob([slice]).stream().pipeThrough(new DecompressionStream('gzip'), { signal })
    const tile = await new Response(stream).json()
    signal.throwIfAborted()
    return tile
  }
})(/* CITY_INDEX */)
