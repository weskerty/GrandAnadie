/*! Che Agana - (c) 2026 Weskerty - LaWiskaPY - Licencia FSS: https://cheagana.com/LICENCE.md */
import{SL_BL,SL_BA}from'./Salas.js';
import{AM_T,AM_G}from'./Amigos.js';
export const NR_P=/CheAganaPlay\//.test(navigator.userAgent);
const LG=k=>{try{return localStorage.getItem(k)||'';}catch(e){return'';}},LP=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},ID=()=>!!AM_T(LG('cw_n'),24)&&/^[0-9a-f]{64}$/.test(LG('cw_k'));
export const NR_S=()=>!NR_P||LG('nr_ok')==='1'&&ID();
const DI=(t,ps,bs,i)=>new Promise(ok=>{
  const d=document.createElement('dialog'),h=document.createElement('h2'),fin=v=>{document.removeEventListener('contentUnload',no);d.close();d.remove();ok(v);},no=()=>fin(-1);
  d.className='OS1';d.style.cssText='width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 32px);box-sizing:border-box;overflow:auto;padding:18px;border:1px solid var(--RD_L);border-radius:18px;background:#16110d;color:#fff;text-align:center';
  h.textContent=t;h.style.cssText='margin:0 0 10px;font-size:22px';d.append(h);
  for(const x of ps){const p=x instanceof Node?x:document.createElement('p');if(p!==x){p.textContent=x;p.style.cssText='margin:0 0 8px;text-align:left';}d.append(p);}
  if(i)d.append(i);
  bs.forEach((x,n)=>{const b=document.createElement('button');b.type='button';b.className='RD_B1';b.textContent=x;b.style.cssText='display:block;width:100%;min-height:46px;margin:8px 0 0';b.onclick=()=>{if(i&&!n&&!AM_T(i.value,24))return i.focus();fin(n);};d.append(b);});
  d.oncancel=e=>{e.preventDefault();no();};d.addEventListener('keydown',e=>e.stopPropagation());
  document.addEventListener('contentUnload',no);if(document.pointerLockElement)document.exitPointerLock();document.body.append(d);d.showModal();
});
let PR=null;
export function NR_A(){
  if(NR_S())return Promise.resolve(true);
  return PR??=(async()=>{
    let i=null;if(!ID()){i=document.createElement('input');i.maxLength=24;i.placeholder='Tu apodo';i.setAttribute('aria-label','Tu apodo');i.value=AM_T(LG('cw_n'),24);i.style.cssText='width:100%;min-height:46px;margin:4px 0 0;box-sizing:border-box';}
    const a=document.createElement('a');a.href='/#web/paginas/PoliticaPrivacidad.html';a.target='_blank';a.rel='noopener';a.textContent='Politica de privacidad';a.style.color='inherit';
    const r=await DI('Antes de hablar o escribir',['🤝 Trata bien a los demas: sin insultos, amenazas, acoso ni odio.','🚯 Nada sexual ni ilegal, y sin datos personales tuyos o de otros.','🚫 Si alguien no cumple, en 🧑 Jugadores lo podes bloquear 🚫 o reportar 🚩.','📡 La voz y los mensajes van directo entre los jugadores, no los guardamos.',a],['Acepto las normas','Ahora no'],i);
    if(r!==0)return false;if(i)AM_G(AM_T(i.value,24));LP('nr_ok','1');return true;
  })().finally(()=>{PR=null;});
}
export function NR1(o){
  const SB=new Set(),YA=new Set(),RP=new Map();let tm=0;
  const lee=()=>{try{const v=JSON.parse(LG('cw_bl'));return v&&typeof v==='object'?v:{};}catch(e){return{};}};
  const bl=p=>NR_P&&(SB.has(p)||!!o.GE.get(p)?.p&&SL_BL().has(o.GE.get(p).p));
  const pon=(p,v)=>{
    const g=o.GE.get(p);v?SB.add(p):SB.delete(p);v?o.VZ.MU.add(p):o.VZ.MU.delete(p);if(!g?.p)return;
    const b=lee();if(v)b[g.p]=[(Date.now()/1e3|0)+604800,g.n.replace(/ #\w{4}$/,'')];else{delete b[g.p];SL_BA(g.p,1);}LP('cw_bl',JSON.stringify(b));
  };
  const va=(c,m)=>{clearTimeout(tm);tm=0;YA.clear();RP.clear();o.cambia(c,m);};
  const junta=t=>{
    const s=RP.get(t),R=o.R();if(tm||!YA.has(t)||!s||![...s].some(p=>o.GE.has(p))||[...s].some(p=>o.GE.has(p)&&p<R.yo))return;
    tm=setTimeout(()=>{const c=o.cod(),d=new Set(R.gente.filter(x=>x.directo).map(x=>x.id)),l=[...s].filter(p=>d.has(p));tm=0;if(!l.length)return;l.forEach(p=>R.a(p,{k:'rq',p:t,c}));tm=setTimeout(()=>va(c,true),500);},1500);
  };
  return{
    bl,
    ve:p=>{if(bl(p))o.VZ.MU.add(p);},
    dato(p,d){
      if(d.k!=='rp'&&d.k!=='rq')return false;if(!NR_P||typeof d.p!=='string'||!o.GE.has(d.p)||d.p===p)return true;
      if(d.k==='rp'){if(!RP.has(d.p))RP.set(d.p,new Set());RP.get(d.p).add(p);if(YA.has(d.p)&&!d.r)o.R().a(p,{k:'rp',p:d.p,r:1});junta(d.p);}
      else if(YA.has(d.p)&&RP.get(d.p)?.has(p)&&/^[A-Z0-9]{4,8}$/.test(d.c))va(d.c,false);
      return true;
    },
    bot(p){
      if(!NR_P)return[];const B=(t,n,f)=>{const b=document.createElement('button');b.type='button';b.className='RD_B1';b.textContent=t;b.title=n;b.setAttribute('aria-label',n);b.onclick=f;return b;},v=bl(p),k=B('🚫',v?'Desbloquear':'Bloquear',()=>{pon(p,!v);o.lista();});
      k.setAttribute('aria-pressed',v);
      const r=B('🚩','Reportar',async()=>{
        const dos=o.GE.size===1,g=o.GE.get(p),q=await DI('🚩 Reportar',[(g?.n||'Este invitado')+(g?.p?': dejas de escuchar y leer a esta persona aca, en Secret Chat, Notas Anonimas y AmuTok.':': dejas de escuchar y leer a esta persona en esta partida.'),...(dos?[]:['Si otra persona tambien reporta, pasan juntos a una sala nueva sin quien molesta.'])],[...(dos?[]:['🚩 Reportar']),'🚩 Reportar y cambiar de sala','Cancelar']);
        const n=dos&&q>=0?q+1:q;if(n<0||n>1||!o.GE.has(p))return;pon(p,true);if(n===1)return va('',true);YA.add(p);o.R().gente.forEach(x=>x.id!==p&&o.R().a(x.id,{k:'rp',p}));junta(p);o.lista();
      });r.disabled=YA.has(p);return[k,r];
    },
    fin(){clearTimeout(tm);tm=0;YA.clear();RP.clear();}
  };
}
