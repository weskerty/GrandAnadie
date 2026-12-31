/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
importScripts('lista.js');
const L=self.LS,N='GrandAnadie',B=new URL('./',location).href,P2=new URL('../P2P/1/p2p.js',location).href,TY={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',ogg:'audio/ogg',wasm:'application/wasm'};
const OP=()=>navigator.storage.getDirectory().then(d=>d.getDirectoryHandle(N,{create:true})),HA=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b),0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sirve=async(e,u,p)=>{
  const h=L[p],js=/\.(js|wasm)$/.test(p);let c,d;
  try{if(js){c=await caches.open(N);const r=await c.match(u);if(r)return r;}
  else{d=await OP();const f=await(await d.getFileHandle(h)).getFile();if(f.size)return new Response(f,{headers:{'Content-Type':TY[p.split('.').pop()]||'application/octet-stream'}});}}catch(x){}
  const r=await fetch(u,{cache:'no-cache'});
  if(r.status===200&&(c||d)){const a=r.clone(),g=js&&r.clone();e.waitUntil(a.arrayBuffer().then(async b=>{if(await HA(b)!==h)return;if(js)return c.put(u,g);const w=await(await d.getFileHandle(h,{create:true})).createWritable();await w.write(b);await w.close();}).catch(()=>{}));}
  return r;};
addEventListener('message',e=>{if(e.data==='ya')skipWaiting();});
addEventListener('activate',e=>e.waitUntil((async()=>{
  try{const c=await caches.open(N),k=B+'lista',a=await c.match(k).then(r=>r?r.json():{});for(const q of await c.keys()){const p=q.url.slice(B.length);if(!L[p]||a[p]!==L[p])await c.delete(q);}await c.put(k,new Response(JSON.stringify(L)));}catch(x){}
  try{const d=await OP(),s=new Set(Object.values(L));for await(const n of d.keys())if(!s.has(n))await d.removeEntry(n);}catch(x){}
  await clients.claim();})()));
addEventListener('fetch',e=>{
  const q=e.request,u=q.url.split(/[?#]/)[0],p=u===B?'index.html':u.slice(B.length);if(u===P2)return e.respondWith(caches.open('p2p').then(c=>fetch(u,{cache:'no-cache',signal:AbortSignal.timeout(6000)}).then(r=>{if(r.ok)e.waitUntil(c.put(u,r.clone()));return r;}).catch(async()=>await c.match(u)||Response.error())));if(q.method!=='GET'||!u.startsWith(B)||!L[p]||q.headers.has('range'))return;
  e.respondWith((async()=>{
    if(q.mode==='navigate'&&registration.waiting&&(await clients.matchAll({type:'window'})).length<2){registration.waiting.postMessage('ya');return new Response('',{headers:{Refresh:'0'}});}
    return sirve(e,u,p);})().catch(()=>fetch(q)));});
