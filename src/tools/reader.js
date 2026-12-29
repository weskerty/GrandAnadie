'use strict'
// Native modal inside the game frame. Let the browser restore focus.
;(()=>{
  const dialog=document.createElement('dialog')
  dialog.setAttribute('aria-label','Manhattan credits and sources')
  dialog.id='city-notes'
  dialog.innerHTML='<style>'+
    '#city-notes{position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(92vw,800px);height:min(88vh,920px);max-height:96dvh;border:0;padding:0;background:#f4f1e9;color:#172626;box-shadow:0 18px 100px #0008;text-align:left}'+
    '#city-notes::backdrop{background:#070e14cc}#city-notes[open]{display:flex;flex-direction:column}'+
    '#city-notes header{background:#101517;color:#fcf8ed;display:flex;justify-content:space-between;align-items:center;font:700 14px system-ui;letter-spacing:.1em;padding:10px 22px}'+
    '#city-notes button{border:0;background:#ffc83b;color:#101517;padding:10px 18px;font:700 15px system-ui;cursor:pointer}'+
    '#city-notes article{box-sizing:border-box;overflow:auto;overscroll-behavior:contain;min-height:0;max-width:100%;width:auto;user-select:text;cursor:auto;touch-action:pan-y;font:16px/1.6 system-ui;letter-spacing:normal;text-transform:none;white-space:normal;overflow-wrap:anywhere;padding:28px clamp(16px,5vw,56px) 56px}'+
    '#city-notes main{display:block;position:static;margin:auto;max-width:44em}'+
    '#city-notes h1,#city-notes h2{font:700 clamp(26px,4vw,42px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:16px 0}'+
    '#city-notes h2{font-size:27px;margin-top:32px}#city-notes p{margin:14px 0;color:inherit;font:inherit}'+
    '#city-notes details{border-top:1px solid #1232;padding:.5em 0}#city-notes summary{cursor:pointer;font-weight:650}'+
    '#city-notes details.credit-source{display:inline;border:0;font-size:12px;color:#116258}#city-notes .credit-source summary{display:inline;text-decoration:underline}'+
    '#city-notes pre,#city-notes code{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.45 monospace}#city-notes code{display:block;background:#fbfaf7;padding:6px}'+
    '</style><header>MANHATTAN<button type="button" autofocus>Close</button></header><article tabindex="0" aria-label="Sources and craft"></article>'
  document.body.append(dialog)
  const panel=dialog.querySelector('article')
  const close=()=>{if(dialog.open)dialog.close()}
  dialog.querySelector('button').onclick=close
  dialog.addEventListener('click',e=>{if(e.target===dialog)close()})
  window.addEventListener('keydown',e=>{
    if(!dialog.open)return
    e.stopImmediatePropagation()
    if(e.key==='Escape'){e.preventDefault();close()}
  },true)
  for(const evt of ['wheel','keyup','pointerdown','pointerup','mousedown','mouseup']){
    window.addEventListener(evt,e=>{if(dialog.open)e.stopImmediatePropagation()},true)
  }
  for(const link of document.querySelectorAll('[data-open-credits]'))link.addEventListener('click',async e=>{
    e.preventDefault()
    e.stopPropagation()
    if(document.pointerLockElement)document.exitPointerLock()
    if(!dialog.open)dialog.showModal()
    panel.scrollTop=0
    if(panel.querySelector('main'))return
    panel.textContent='Loading credits…'
    try{
      const response=await fetch('credits.html')
      if(!response.ok)throw Error()
      const doc=new DOMParser().parseFromString(await response.text(),'text/html')
      const main=doc.querySelector('main')
      if(!main)throw Error()
      panel.replaceChildren(main)
    }catch{panel.textContent='Could not load the credits. Close this window and open it again to retry.'}
  })
})()
