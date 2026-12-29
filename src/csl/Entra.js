/*! Ciudad Sin Ley - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
const q=new URLSearchParams(location.search),v='./Ley.js'+(q.get('d')?'?'+q.get('d'):''),L=import(v);L.catch(()=>0);
window.__AN1=q.get('sala')||'';
for(const f of['autos','flota','gente','armas','bichos','vecinos'])fetch(new URL(f+'.bin?v=1',import.meta.url),{priority:'low'}).catch(()=>0);
for(let i=0;i<400&&!window.CityHome;i++)await new Promise(r=>setTimeout(r,25));
window.CityHome.start('fifth');
while(!window.walk)await new Promise(r=>setTimeout(r,120));
const J=document.createElement('div');J.id='CL_J';document.body.append(J);
const{CS1}=await L;
window.__CSF=await CS1(J,window.walk);
