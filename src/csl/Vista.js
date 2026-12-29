/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
import{PK1,material,NH,PADRE,uK}from'./Pack.js';
import{AR,VT,RU}from'./Datos.js';
import{largo,paso,pierna,Trapo}from'./Paso.js';
const T=window.THREE,{sin,cos,PI,abs,min,max,hypot,random:RN}=Math,CL=(x,a,b)=>x<a?a:x>b?b:x;
export async function VI1(w,M,nivel,av=()=>{}){
  const k0=w.k,R=w.renderer,ES=new T.Group(),CA=w.cam,X={nivel,sa:0,ES,CA,R,M},op={gl:R,ani:nivel?8:2},AS=k0.actorLight,SB=m=>{AS?.skin(m);return m;},NS=m=>{if(m.isMesh)AS?.removeSkin(m);};ES.name='CSL';k0.scene.add(ES);
  op.lado=nivel?1024:512;const MO=await(await fetch(new URL('modelos.json',import.meta.url))).json(),US=new Map(),IT=new Map(),AU={},gm=new Map(),LIB=new Map();let co=Promise.resolve(),tS=0;
  const pide=u=>{let o=US.get(u);if(!o){US.set(u,o={});co=co.then(()=>PK1(u,op)).then(p=>{o.P=p;},()=>{o.f=1;}).then(()=>{o.t=performance.now();});}if(!o.f)o.t=performance.now();return o.P;};
  const suelta=(u,P)=>{US.delete(u);if(!P)return;for(const m in P.it){for(const o of LIB.get(m)||[]){o.c.skeleton.dispose();NS(o.c);NS(o.a);}LIB.delete(m);gm.get(m)?.dispose();gm.delete(m);}for(const t in AU){const a=AU[t];if(a.P!==P)continue;a.r.forEach(r=>r[3].dispose());for(const n in a.x)a.x[n][0].dispose();a.v?.dispose();delete AU[t];}mR.get(P)?.dispose();mR.delete(P);P.libre();};
  const barre=()=>{const n=performance.now();if(n-tS<2e3)return;tS=n;for(const m of IT.values())pide(m.u);for(const[u,o]of US)if((o.P||o.f)&&n-o.t>(o.f?5e3:3e4))suelta(u,o.P);};
  {let n=0;for(const u of['vecinos','flota']){pide(u);await co;av(++n/2);}}
  const mR=new Map(),MR=P=>{if(!mR.has(P))mR.set(P,material(P.tx,{doble:1}));return mR.get(P);};
  const q0=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),mx=new T.Matrix4(),z1=new T.Vector3(0,0,1);const GI={...MO.gente,...MO.vecinos},IA=MO.armas;

  const RO=Array.from({length:NH},()=>[0,0,0]),MZ=Array.from({length:NH},()=>new T.Matrix4()),mt=new T.Matrix4();
  const OY=[0,0],PS=[];const arma=(j,U)=>{for(let i=0;i<NH;i++){const[a,b,c]=RO[i],p=j[i];mt.makeRotationFromEuler(eu.set(a,b,c));const e=mt.elements;e[12]=p[0]-e[0]*p[0]-e[4]*p[1]-e[8]*p[2];e[13]=p[1]-e[1]*p[0]-e[5]*p[1]-e[9]*p[2];e[14]=p[2]-e[2]*p[0]-e[6]*p[1]-e[10]*p[2];if(PADRE[i]<0){e[12]+=OY[0];e[13]+=OY[1];U[i].copy(mt);}else U[i].multiplyMatrices(U[PADRE[i]],mt);}};
  const P0=(i,a,b=0,c=0)=>{const r=RO[i];r[0]=a;r[1]=b;r[2]=c;};
  const pose=(p,dt)=>{
    const v=p.vp=(p.vp||0)+((p.vel||0)-(p.vp||0))*min(1,dt*9),it=GI[p.m],j=it.j,pr=it.k==='p',me=it.k==='m';for(const r of RO)r.fill(0);OY[0]=OY[1]=0;const es=j[10][1]/.924,df=pr?v*4.2:me?v*1.15:v/(.86*largo(v/es)*es)*2*PI;p.fa=(p.fa||RN()*6)+dt*df;
    const f=p.fa,A=min(1,v*(me?.09:.27)),s=sin(f),c=cos(f),t=performance.now()/1e3+(p.ra||(p.ra=RN()*9));
    if(pr){const a=min(.75,v*.22);P0(4,-s*a);P0(13,-s*a);P0(7,s*a);P0(10,s*a);P0(5,max(0,c)*a);P0(14,max(0,c)*a);P0(8,max(0,-c)*a);P0(11,max(0,-c)*a);P0(16,0,sin(t*7)*.5);P0(3,sin(t*1.3)*.1+(p.gol>0?sin(p.gol*9)*.5:0),sin(t*.7)*.25);if(p.muerto)for(const i of[4,7,10,13])P0(i,.5*(i%2?1:-1));return arma(it.j,p.vi.U);}
    if(me){P0(10,-s*A);P0(13,s*A);P0(11,max(0,c)*A*1.55+A*.12);P0(14,max(0,-c)*A*1.55+A*.12);P0(12,-max(0,c)*A*.3);P0(15,-max(0,-c)*A*.3);P0(0,0,-s*A*.08);}
    else{const o=paso(f/(2*PI),v/es,PS),w=min(1,v*1.4),q=1-w,z1=largo(v/es),po=(p.ra*7%1-.5),b=sin(t*1.6),de=sin(t*.31)*.6+sin(t*.17+2)*.4,ag=p.aga?1:0,ba=(.897-.031*o.r+o[1]-.924)*w+(-.006+b*.0015)*q-ag*.33,am=o.r<.5?1.5:1;OY[1]=ba*es;OY[0]=(o[0]*w+de*.028*q)*es;
      const pe=o[2]*.8*w,ro=o[3]*.7*w-de*.03*q;P0(0,0,pe,ro);P0(1,.02*w+.05*o.r+ag*.22,o[4]*.7*w-pe*.5,(o[5]-ro)*.5);P0(2,.02+b*.008*q+o[6]*.5*w+.09*o.r+ag*.2,o[4]*.7*w-pe*.5,(o[5]-ro)*.5);P0(3,-.03-.1*o.r+o[7]*.5*w-ag*.35,-o[4]*.9*w+sin(t*.43)*.3*q*sin(t*.19),-o[5]*.5*w);
      for(let l=0;l<2;l++){const k=l*9,i=l?10:13,h=l?4:7,sg=l?1:-1,z=(o[k+13]*z1*w+sg*(.03+ag*.12+po*.03)*q)*es,y=j[i][1]+OY[1]-j[i+2][1]-((o[k+14]-.116)*w)*es;pierna(RO,i,j,max(.1,y),z,max(-.3,o[k+15]*.8)*w,-pe+sg*.09,sg,(q*.02+.01)-OY[0]*sg/es);const up=(o[k+8]-.02)*am*w+(-.02+.04*po+b*.006)*q,fo=(o[k+10]*(o.r<.5?.8:1)-.1)*w-.16*q;P0(h,up,0,sg*(CL(o[k+9]-.05,.03,.2)*w+.07*q));P0(h+1,min(-.05,fo-up),0,sg*-.03);P0(h+2,-.06,sg*.1);}}
    if(me){P0(2,0,0);P0(3,0,0);P0(4,-.05);P0(7,-.05);P0(5,0);P0(8,0);}
    const g=AR[p.ar]?.g||0;
    if(p.sen){OY[0]=OY[1]=0;const mo=p.sen==='m';P0(0,0);P0(10,mo?-1.15:-1.45,.14);P0(13,mo?-1.15:-1.45,-.14);P0(11,mo?1.5:.55);P0(14,mo?1.5:.6);P0(12,0);P0(15,0);P0(4,mo?-1.05:-1.05,-.12);P0(7,mo?-1.05:-1.05,.12);P0(5,-.35);P0(8,-.35);P0(2,mo?.42:-.06);P0(1,0);P0(3,mo?-.3:0,p.mi?CL(p.mi,-1,1)*.7:0);}
    else if(p.nad){OY[0]=OY[1]=0;P0(11,.1);P0(14,.1);P0(12,.6);P0(15,.6);P0(0,1.25);P0(4,-1.5+sin(t*4)*1.4);P0(7,-1.5-sin(t*4)*1.4);P0(10,sin(t*7)*.35);P0(13,-sin(t*7)*.35);P0(3,-.8);P0(5,-.2);P0(8,-.2);}
    else if(p.muerto){}
    else if(p.aire){OY[0]=OY[1]=0;P0(10,-.55);P0(13,.15);P0(11,.9);P0(14,.6);P0(4,-.5,0,.6);P0(7,-.5,0,-.6);}
    if(p.manos&&!p.muerto){P0(4,-2.7,0,.25);P0(7,-2.7,0,-.25);P0(5,-.5);P0(8,-.5);}
    const ap=p.ap&&!p.muerto&&!p.nad,pi=p.pit||0;
    if(p.cb>0){const k=1-p.cb,a=k<.35?-2.6*k/.35:-2.6+(k-.35)/.65*2.6;if(g===8||g===1||p.ma2){P0(7,a);P0(8,-.4);P0(2,.15,-.5+k);}else{P0(7,k<.4?-1.5*k/.4:-1.5*(1-k)/.6,.25);P0(8,k<.4?-1.6*(1-k/.4):-1.6*(k-.4)/.6);P0(4,-.9);P0(5,-1.9);P0(2,.08,.45*sin(k*PI));}}
    else if(ap&&g>1&&g<8){const r=p.rec||0,k=g===2;P0(2,RO[2][0]*.4-pi*.35,k?0:-.35);P0(7,-1.5-pi*.65-r*.18,k?.05:.45);P0(8,k?-.05:-.25);P0(4,k?-1.42-pi*.65:-1.35-pi*.65,k?-.42:-.32);P0(5,k?-.2:-.35);P0(3,-pi*.35,k?0:.3);}
    else if(g>3&&g<8&&!p.sen&&!p.manos&&!p.muerto){P0(7,-.55,.2);P0(8,-.85);P0(4,-.75,-.55);P0(5,-.75);}
    if(p.car>0){P0(4,-1.2,-.5);P0(5,-1.1+sin(t*9)*.4);}
    if(p.bai){P0(4,-1.4+sin(t*8)*.7,0,.5);P0(7,-1.4-sin(t*8)*.7,0,-.5);P0(0,0,sin(t*4)*.5,sin(t*8)*.08);P0(10,-abs(sin(t*4))*.5);P0(13,-abs(cos(t*4))*.5);P0(11,.6);P0(14,.6);}
    arma(it.j,p.vi.U);
  };
  const geoA=(P,id)=>{if(!gm.has(id)){const q=P.it[id].p.cuerpo,b=q.b,g=AR[id].g,e=P.geo(q.L[0]).clone(),[z,y]=g===1?[.13,.5]:g===2?[.16,.4]:g===8?[.5,.5]:[.32,.42];e.translate(-(b[0]+b[3])/2,-(b[1]+(b[4]-b[1])*y),-(b[2]+(b[5]-b[2])*z));gm.set(id,e);}return gm.get(id);};
  X.saca=p=>{p.tr?.fin();const o=p.vi;if(!o)return;ES.remove(o.g);p.vi=null;const l=LIB.get(o.m)||LIB.set(o.m,[]).get(o.m);if(l.length<6)l.push(o);else{o.c.skeleton.dispose();NS(o.c);NS(o.a);}};
  const crea=(m,D)=>{const l=LIB.get(m);if(l?.length)return l.pop();const it=D.it[m],g=new T.Group(),L=it.p.cuerpo.L.map(D.geo),U=Array.from({length:NH},()=>new T.Matrix4()),c=new T.SkinnedMesh(L[0],MR(D)),a=new T.Mesh(gS,cS),sk=new T.Skeleton(Array.from({length:NH},()=>new T.Bone()),U.map(()=>new T.Matrix4()));sk.update=()=>{for(let i=0;i<NH;i++)U[i].toArray(sk.boneMatrices,i*16);if(sk.boneTexture)sk.boneTexture.needsUpdate=true;};c.bindMode='detached';c.bind(sk,new T.Matrix4());c.frustumCulled=false;a.visible=false;g.add(c,a);g.rotation.order='YXZ';SB(c);SB(a);return{m,g,c,a,L,U};};
  const fru=new T.Frustum(),es=new T.Sphere();
  X.persona=(p,dt)=>{
    const d=hypot(p.x-CA.position.x,p.y-CA.position.y,p.z-CA.position.z);p.dc=d;const li=nivel?170:110,D=d<li*1.5&&pide(GI[p.m].u);if(!D||d>li||p.oc){if(p.vi)X.saca(p);return;}
    if(p.vi&&p.vi.m!==p.m)X.saca(p);if(!p.vi){p.vi=crea(p.m,D);ES.add(p.vi.g);}const o=p.vi,it=GI[p.m];if(!p.muerto&&p.tr){p.tr.fin();p.tr=null;}
    es.center.set(p.x,p.y+1,p.z);es.radius=2.4;const ve=fru.intersectsSphere(es);o.g.visible=ve&&!(p.fp);if(!ve&&d>8)return;
    {const a=nivel>1?26:nivel?16:9,l=o.L.length>2?d>a*2.2?2:d>a*.4?1:0:d>a?1:0;o.c.geometry=o.L[l]||o.L[0];}p.sk=(p.sk||0)+1;if(!p.tr&&(d<34||p.sk%(d>80?4:2)===0))pose(p,d<34?dt:dt*(d>80?4:2));
    o.g.position.set(p.x,p.y,p.z);o.g.rotation.set(p.inX||0,p.yaw,p.inZ||0);
    if(p.muerto&&it.k!=='p'&&it.k!=='m'&&!p.sen&&!p.nad){if(!p.tr&&performance.now()-p.muerto<3000||p.tr){if(!p.tr){o.g.updateMatrix();pose(p,0);p.tr=new Trapo(it,o.U,o.g.matrix,p.vx||0,(p.vy||0)+.5,p.vz||0,T,M.RW);}o.g.rotation.set(0,0,0);p.tr.paso(dt);p.tr.pon(o.U,o.g);}else{o.g.rotation.x=-PI/2;o.g.position.y+=.14;}}
    else if(p.muerto){const k=min(1,(performance.now()-p.muerto)/520);o.g.rotation.x=-(PI/2)*k*k*(p.cae||1);o.g.position.y+=(it.k==='p'?.1:.14)*k;if(it.k==='p'){o.g.rotation.x=0;o.g.rotation.z=PI/2*k;}}
    const w=IA[p.ar],W=w&&pide(w.u),s=W&&(d<70||p.yo)&&!p.muerto&&(!p.sen||p.ap)&&it.k!=='p'&&it.k!=='m';o.a.visible=!!s;if(s){o.a.geometry=geoA(W,p.ar);o.a.material=MR(W);const h=it.j[9],g=AR[p.ar].g;v1.set(h[0],h[1]-.07,h[2]).applyMatrix4(o.U[9]);o.a.position.copy(v1);if(g===1){mt.copy(o.U[9]);o.a.quaternion.setFromRotationMatrix(mt);o.a.rotateX(-PI*.02);}else if(p.ap||p.cb>0){o.a.rotation.set(-(p.pit||0),0,0);o.a.position.y+=.05;}else if(g>3&&g<8)o.a.rotation.set(-.35,.75,0);else o.a.rotation.set(1.15,0,0);}
  };
  X.boca=p=>{const q=p.ar&&IA[p.ar],l=q?q.d[2]*.6:.4,y=(p.yaw||0),c=cos(p.pit||0);if(p.vi&&p.vi.g.visible&&p.vi.a.visible){v1.copy(p.vi.a.position).applyMatrix4(p.vi.g.matrixWorld);return[v1.x+sin(y)*c*l,v1.y+sin(p.pit||0)*l+.05,v1.z+cos(y)*c*l];}const h=p.sen?1:1.42;return[p.x+sin(y)*c*(l+.4)-cos(y)*.15,p.y+h+sin(p.pit||0)*l,p.z+cos(y)*c*(l+.4)+sin(y)*.15];};
  const pieza=t=>{const f0=VT[t].f||t,P=pide((MO.flota[f0]||MO.autos[t]||MO.bichos[t]).u);if(!P)return;if(AU[t])return AU[t];const a={c:[],r:[],x:{},P};
    if(MO.flota[f0]){const it=P.it[f0],f=n=>it.p[n].L.map(P.geo);a.c=f('cuerpo');a.g=f('vidrio');for(const n of['r0','r1','r2','r3']){const q=it.p[n],g=P.geo(q.L[0]).clone(),x=(q.b[0]+q.b[3])/2;g.translate(-x,-q.h[0],-q.h[1]);a.r.push([x,q.h[0],q.h[1],g,0]);}a.ra=it.p.r0.h[0];a.v=material(P.tx,{vidrio:1});}
    else{const it=P.it[t],f=n=>it.p[n].L.map(P.geo);a.c=f('cuerpo');for(const n in it.p)if(/^r\d$/.test(n)){const b=it.p[n].b,g=P.geo(it.p[n].L[0]).clone(),x=(b[0]+b[3])/2,y=(b[1]+b[4])/2,z=(b[2]+b[5])/2;g.translate(-x,-y,-z);a.r.push([x,y,z,g,0]);}else if(n!=='cuerpo'){const e={rotor:[0,4.2,-.08],cola:[0,3.65,-10.67],torre:[0,1.9,.1]}[n]||[0,0,0],g=f(n)[0].clone();g.translate(-e[0],-e[1],-e[2]);a.x[n]=[g,e];}}
    return AU[t]=a;};
  const cS=new T.MeshBasicMaterial({color:new T.Color(1.9,.05,.03)}),cT=new T.MeshBasicMaterial({color:new T.Color(.03,.14,2.3)}),gS=new T.BoxGeometry(.34,.12,.2);
  let cP=null;const cartel=t=>{if(!cP){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,96);x.fillStyle='#c81e1e';x.fillRect(0,84,512,12);x.fillStyle='#0b1a3c';x.font='bold 74px sans-serif';x.textAlign='center';x.fillText('POLICIA',256,70);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;cP=new T.MeshLambertMaterial({map:q,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});}const g=new T.Group();for(const s of[-1,1]){const m=new T.Mesh(gP,cP);m.position.set(s*(t.d[0]/2-.035),.86,-.05);m.rotation.y=s*PI/2;g.add(m);}return g;};const gP=new T.PlaneGeometry(1.7,.32);
  X.sacaV=v=>{const o=v.vi;if(!o)return;ES.remove(o.g);o.g.traverse(NS);o.m?.dispose();v.vi=null;if(v.pe)X.saca(v.pe);};
  X.auto=(v,dt)=>{v.lz=v.luz??(uK.value>.35&&!!v.oc?.[0]);
    const d=hypot(v.x-CA.position.x,v.y-CA.position.y,v.z-CA.position.z),t=VT[v.t],li=t.k==='a'||t.k==='h'?3500:nivel?420:260;v.dc=d;if(d>li){if(v.vi)X.sacaV(v);if(d<li*1.3&&t.k!=='r')pieza(v.t);return;}
    if(t.k==='r'){const p=v.pe||(v.pe={m:'jefe',ra:1});Object.assign(p,{x:v.x,y:v.y,z:v.z,yaw:v.yaw,vel:v.vel||0,muerto:v.roto||0,fp:0});X.persona(p,dt);return;}
    const a=pieza(v.t),AM=v.t==='lancha'&&pide(IA.mini.u);if(!a||AM===undefined)return;if(!v.vi){const g=new T.Group(),o=v.vi={g,r:[],x:{}};g.rotation.order='YXZ';
      {o.m=material(a.P.tx,{doble:1});o.c=SB(new T.Mesh(a.c[0],o.m));g.add(o.c);if(a.g){o.v=new T.Mesh(a.g[0],a.v);g.add(o.v);}for(const[x,y,z,gg,k]of a.r){const e=new T.Group(),w=SB(new T.Mesh(gg,MR(a.P)));e.position.set(x,y,z);e.rotation.order='YXZ';e.add(w);if(k)w.rotation.y=PI;g.add(e);o.r.push([e,w,z>0,y]);}{const R=RU[v.t];if(R&&o.r.length)o.ru=o.r.map(([e])=>{let m=0,d=1e9;R.forEach(([x,,z],i)=>{const q=hypot(x-e.position.x,z-e.position.z);if(q<d){d=q;m=i;}});return m;});}for(const n in a.x){const w=SB(new T.Mesh(a.x[n][0],n==='torre'?o.m:MR(a.P)));w.position.set(...a.x[n][1]);g.add(w);o.x[n]=w;}if(v.t==='lancha'){const w=SB(new T.Mesh(geoA(AM,'mini'),MR(AM)));w.scale.setScalar(1.7);w.position.set(0,1.75,2.5);g.add(w);o.arm=w;}
        if(t.po&&t.k==='c'){o.s=[new T.Mesh(gS,cS),new T.Mesh(gS,cT)];o.s.forEach((m,i)=>{m.position.set(i?-.36:.36,t.d[1]-.02,.1);g.add(m);});g.add(cartel(t));}}
      ES.add(g);}
    const o=v.vi,m=o.m;o.g.position.set(v.x,v.y-(t.k==='b'?v.t==='submarino'?1.6:.5:0),v.z);if(v.q)o.g.quaternion.set(...v.q);else o.g.rotation.set(-(v.pi||0),v.yaw,-(v.ro||0));
    es.center.set(v.x,v.y+1,v.z);es.radius=t.d[2]*.7+2;const ve=fru.intersectsSphere(es);o.g.visible=ve;if(!ve&&!v.yo)return;
    if(o.c){o.c.geometry=a.c[d>(nivel>1?55:nivel?32:16)?a.c.length-1:0];if(o.v){const g=o.c.geometry===a.c[0]?a.g[0]:a.g[1];o.v.visible=!!g;if(g)o.v.geometry=g;}m.U.uPi.value.set(VT[v.t].c||a.col||v.col||'#d8d8d8');m.U.uDa.value=v.roto?1.4:CL(1.1-v.hp/t.hp*1.4,0,.8);m.U.uLu.value=v.t==='moto'?-9:v.lz&&!v.roto?2.2:0;if(v.roto)m.U.uPi.value.setRGB(.06,.055,.05);}
    if(o.r.length){const ce=o.v?o.c.geometry===a.c[0]:d<95;v.gr=(v.gr||0)+(v.v||0)*dt/(a.ra||.36);for(const[i,[e,w,del,y]]of o.r.entries()){e.visible=ce;if(!ce)continue;w.rotation.x=(v.gr%(2*PI));e.rotation.y=del?(v.s||0)*.55:0;e.position.y=y+(v.su&&o.ru?v.su[o.ru[i]]||0:0);}}
    if(o.x.rotor){const k=v.mo||0;o.x.rotor.rotation.y+=dt*k*28;o.x.cola.rotation.x+=dt*k*34;}if(o.x.torre)o.x.torre.rotation.y=v.ty||0;
    if(o.s){const f=v.sir&&!v.roto?(performance.now()/140|0)%2:9;o.s.forEach((m,i)=>m.visible=f===i);}
  };

  const N=nivel?900:420,pp=new Float32Array(N*3).fill(1e9),pc=new Float32Array(N*4),ps=new Float32Array(N),PT=Array.from({length:N},()=>null),pg=new T.BufferGeometry();let pn=0;pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('c',new T.BufferAttribute(pc,4));pg.setAttribute('s',new T.BufferAttribute(ps,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:700},b:{value:1}},vertexShader:'attribute vec4 c;attribute float s;uniform float h;varying vec4 v;void main(){v=c;vec4 q=viewMatrix*vec4(position,1.);float w=max(.2,-q.z);q.xyz*=max(.25,1.-min(1.4,s*.45)/length(q.xyz));gl_Position=projectionMatrix*q;gl_PointSize=min(h*.7,h*s/w);}',fragmentShader:`varying vec4 v;uniform float b;float r2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+vec2(1,0)),f.x),mix(r2(i+vec2(0,1)),r2(i+1.),f.x),f.y);}void main(){vec2 p=gl_PointCoord-.5;vec2 o=p*5.+vec2(v.r*7.,v.g*13.+v.a*1.5);float n=no(o)*.6+no(o*2.3)*.4,d=length(p)*2.+(n-.5)*.75;float a=smoothstep(1.,.3,d);if(a*v.a<.01)discard;vec3 c=v.rgb*(v.r>1.?mix(.35,1.15,a*n*1.6):b*(.65+n*.7));gl_FragColor=vec4(c,v.a*a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),pt=new T.Points(pg,pm);pt.frustumCulled=false;pt.renderOrder=98;ES.add(pt);
  X.humo=(p,v,t,s,c,a=1,cr=0,fr=1,gv=0)=>{PT[pn]={p:[...p],v:[...v],t,T:t,s,c,a,cr,fr,gv};pn=(pn+1)%N;};const r1=n=>(RN()-.5)*n;
  X.explota=(x,y,z,k=1)=>{const p=[x,y+.6,z],n=nivel?1:.5,M1=(m,f)=>{for(let i=0;i<m*n;i++)f();};X.humo(p,[0,0,0],.09,5*k,[5,3.2,1.4],.8);M1(26,()=>X.humo([x+r1(1.6*k),y+.5+RN()*k,z+r1(1.6*k)],[r1(13*k),1+RN()*7*k,r1(13*k)],.35+RN()*.55,(1+RN()*1.5)*k,[3.2,.75+RN()*.6,.1],.95,4.5*k,2.6));M1(22,()=>X.humo([x+r1(2*k),y+.5+RN()*k,z+r1(2*k)],[r1(7*k),2.5+RN()*5*k,r1(7*k)],2+RN()*2.6,(1.4+RN()*1.8)*k,RN()<.5?[.05,.048,.045]:[.12,.11,.1],.8,2.6*k,1.3));M1(16,()=>X.humo(p,[r1(30*k),5+RN()*13*k,r1(30*k)],.8+RN(),.13,[5,2.2,.4],1,0,.4,14));};
  X.sangre=(x,y,z,k=6)=>{for(let i=0;i<k;i++)X.humo([x,y,z],[r1(3.4),RN()*2.6,r1(3.4)],.45+RN()*.3,.09+RN()*.1,[.32,.012,.01],.95,0,1,9);};
  X.chispa=(x,y,z,k=5,c=[4,2.6,.9])=>{for(let i=0;i<k;i++)X.humo([x,y,z],[r1(6),RN()*4,r1(6)],.18+RN()*.25,.05+RN()*.05,c,1,0,1,9);X.humo([x,y,z],[0,.5,0],.5,.25,[.5,.47,.42],.5,1);};
  X.salpica=(x,y,z,k=1)=>{for(let i=0;i<7*k;i++)X.humo([x+r1(k),y,z+r1(k)],[r1(3*k),2+RN()*3.4*k,r1(3*k)],.5+RN()*.6,.3+RN()*.45*k,[.8,.88,.92],.6,.9,.6,9);};
  const bm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color(5,3.4,1.2)}),120),TZ=[];bm.frustumCulled=false;bm.count=0;ES.add(bm);
  X.traza=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(d>3)TZ.push({a,b,d,t:0});if(TZ.length>110)TZ.shift();};X.boca2=(p,k=1)=>{X.humo(p,[0,0,0],.05,.55*k,[5,3.4,1.2],1);};
  X.cosa=(k,id,x,y,z,g)=>{let m=IT.get(k);if(!m){m=new T.Mesh(gS,cS);m.visible=false;m.u=(IA[id]||MO.bichos[id]).u;IT.set(k,SB(m));ES.add(m);}const P=pide(m.u);if(P&&!m.visible){m.geometry=P.geo(P.it[id].p.cuerpo.L[0]);m.material=MR(P);m.visible=true;}m.position.set(x,y,z);m.rotation.y=g||0;return m;};X.suelta=(k,m)=>{IT.set(k,m);ES.add(m);};X.gira=(k,o)=>{const m=IT.get(k);if(m){m.position.set(o.x,o.y,o.z);m.quaternion.set(...o.q);}};X.ruedas=(v,n)=>{const o=v.vi,R=[];if(o)while(n--&&o.r.length>2){const i=RN()*o.r.length|0,[e,w]=o.r.splice(i,1)[0];o.ru?.splice(i,1);e.visible=false;const m=SB(new T.Mesh(w.geometry,w.material)),s=sin(v.yaw),c=cos(v.yaw),p=e.position;R.push([v.x+p.x*c+p.z*s,v.y+p.y,v.z+p.z*c-p.x*s,VT[v.t].d[1]>2.2?.39:.34,m]);}return R;};X.quita=k=>{const m=IT.get(k);if(m){ES.remove(m);NS(m);IT.delete(k);}};X.cosas=IT;
  const LGR=[];X.lugares=L=>{const cg=new T.CylinderGeometry(.85,.85,.5,32,1,true),cm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:X.tl={value:0}},vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float v;uniform float t;void main(){gl_FragColor=vec4(1.,.72,.15,pow(1.-v,2.)*(.5+.12*sin(t*3.)));}'});for(const l of L){const g=new T.Group(),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='92px "Fluent Emoji Color","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(l.ic,64,70);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:q,depthWrite:false}));s.position.y=2.45;s.scale.setScalar(.55);const m=new T.Mesh(cg,cm);m.position.y=.25;g.add(m,s);g.position.set(l.x,l.y,l.z);g.visible=false;ES.add(g);LGR.push(g);}};
  X.mira=(c,dt)=>{if(!c.p)return;CA.position.set(...c.p);if(X.sa>0){X.sa=max(0,X.sa-dt*1.8);CA.position.add(v1.set(RN()-.5,RN()-.5,RN()-.5).multiplyScalar(X.sa*X.sa*.4));}CA.up.set(0,1,0);CA.lookAt(v1.set(...c.a));if(abs(CA.fov-c.fov)>.01){CA.fov=c.fov;CA.updateProjectionMatrix();}CA.updateMatrixWorld();};
  X.sacude=q=>{X.sa=min(1.2,max(X.sa,q));};
  X.dibuja=(dt,P,V)=>{uK.value=k0.lens?.day?1-CL(k0.lens.day.value,0,1):0;pm.uniforms.b.value=1-uK.value*.86;pm.uniforms.h.value=R.domElement.height*.8;fru.setFromProjectionMatrix(mx.multiplyMatrices(CA.projectionMatrix,CA.matrixWorldInverse));
    for(const g of LGR)g.visible=hypot(g.position.x-CA.position.x,g.position.z-CA.position.z)<140;if(X.tl)X.tl.value+=dt;
    for(const p of P)X.persona(p,dt);for(const v of V)X.auto(v,dt);barre();
    let n=0;for(let i=TZ.length-1;i>=0;i--){const q=TZ[i];q.t+=dt*260;if(q.t>q.d){TZ.splice(i,1);continue;}const f=q.t/q.d,l=min(7,q.d*.5);v1.set(q.b[0]-q.a[0],q.b[1]-q.a[1],q.b[2]-q.a[2]).normalize();q0.setFromUnitVectors(z1,v1);bm.setMatrixAt(n++,mx.compose(v2.set(q.a[0]+(q.b[0]-q.a[0])*f,q.a[1]+(q.b[1]-q.a[1])*f,q.a[2]+(q.b[2]-q.a[2])*f),q0,v3.set(.028,.028,l)));}bm.count=n;bm.instanceMatrix.needsUpdate=true;
    for(let i=0;i<N;i++){const q=PT[i];if(!q)continue;q.t-=dt;if(q.t<=0){PT[i]=null;pp[i*3]=pp[i*3+1]=pp[i*3+2]=1e9;continue;}const f=Math.exp(-q.fr*dt);q.s+=q.cr*dt;q.v[1]-=q.gv*dt;for(let k=0;k<3;k++){q.v[k]*=f;q.p[k]+=q.v[k]*dt;pp[i*3+k]=q.p[k];pc[i*4+k]=q.c[k];}pc[i*4+3]=q.a*min(1,q.t/q.T*1.5);ps[i]=q.s;}for(const k in pg.attributes)pg.attributes[k].needsUpdate=true;
  };
  X.pantalla=(p,s)=>{v1.set(...p).project(CA);v2.set(...p).sub(CA.position);s.a=v2.dot(CA.getWorldDirection(v3))>0;s.x=(v1.x*.5+.5)*innerWidth;s.y=(.5-v1.y*.5)*innerHeight;s.v=s.a&&abs(v1.x)<1&&abs(v1.y)<1;return s;};
  return X;
}
