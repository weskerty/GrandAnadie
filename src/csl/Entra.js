/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
const q=new URLSearchParams(location.search),v='./Ley.js'+(q.get('d')?'?'+q.get('d'):''),L=import(v);L.catch(()=>0);
const h=location.hash.slice(1);window.__AN1='';if(/^[A-Z0-9]{4,8}$/i.test(h)){window.__AN1=h;history.replaceState(history.state,'',location.pathname+location.search);}
for(let i=0;i<400&&!window.CityHome;i++)await new Promise(r=>setTimeout(r,25));
window.CityHome.start('fifth');
while(!window.walk)await new Promise(r=>setTimeout(r,120));
const J=document.createElement('div');J.id='CL_J';document.body.append(J);
try{const{CS1}=await L;window.__CSF=await CS1(J,window.walk);document.getElementById('load')?.remove();}catch(e){console.error(e);window.CityHome.error(e);}
