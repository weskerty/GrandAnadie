/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT. Movimientos: Mesh2Motion, CC0 1.0 */
const{sin,cos,sqrt,min,max,abs,floor,hypot}=Math;
export const NH=17,PADRE=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,0],LP=NH*4+3;
const NB=NH-1,FR=NB*4+3;
export const CP={};
export async function AM1(){
  const r=await fetch(new URL('anim.bin',import.meta.url));if(!r.ok)throw Error('anim');const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  for(const k in J){const c=J[k];CP[k]={...c,k,D:new Int16Array(b,4+n+c.o,c.n*FR)};}return CP;
}
export const nueva=()=>{const q=new Float32Array(LP);for(let i=0;i<NH;i++)q[i*4+3]=1;return q;};
export const saca=(c,t,o)=>{const u=(t%1+1)%1,x=u*(c.n-1),a=min(c.n-2,floor(x)),f=x-a,A=a*FR,B=A+FR,D=c.D;
  for(let i=0;i<NB;i++){const k=i*4,p=A+k,q=B+k;let x0=D[p]+(D[q]-D[p])*f,y=D[p+1]+(D[q+1]-D[p+1])*f,z=D[p+2]+(D[q+2]-D[p+2])*f,w=D[p+3]+(D[q+3]-D[p+3])*f;const l=1/(sqrt(x0*x0+y*y+z*z+w*w)||1);o[k]=x0*l;o[k+1]=y*l;o[k+2]=z*l;o[k+3]=w*l;}
  const k=NB*4;o[k]=o[k+1]=o[k+2]=0;o[k+3]=1;for(let e=0;e<3;e++)o[NH*4+e]=(D[A+k+e]+(D[B+k+e]-D[A+k+e])*f)/8000;return o;};
export const mez=(a,b,w,M)=>{if(w<=0)return a;for(let i=0;i<NH;i++){const f=M?w*M[i]:w;if(f<=0)continue;const k=i*4,s=a[k]*b[k]+a[k+1]*b[k+1]+a[k+2]*b[k+2]+a[k+3]*b[k+3]<0?-f:f,g=1-f,x=a[k]*g+b[k]*s,y=a[k+1]*g+b[k+1]*s,z=a[k+2]*g+b[k+2]*s,u=a[k+3]*g+b[k+3]*s,l=1/(sqrt(x*x+y*y+z*z+u*u)||1);a[k]=x*l;a[k+1]=y*l;a[k+2]=z*l;a[k+3]=u*l;}
  const f=M?w*M[0]:w;for(let e=NH*4;e<LP;e++)a[e]+=(b[e]-a[e])*f;return a;};
export const suma=(a,b,c,w,M)=>{for(let i=0;i<NH;i++){const f=M?w*M[i]:w;if(f<=0)continue;const k=i*4,cx=-c[k],cy=-c[k+1],cz=-c[k+2],cw=c[k+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3];let x=cw*bx+cx*bw+cy*bz-cz*by,y=cw*by-cx*bz+cy*bw+cz*bx,z=cw*bz+cx*by-cy*bx+cz*bw,u=cw*bw-cx*bx-cy*by-cz*bz;if(u<0){x=-x;y=-y;z=-z;u=-u;}x*=f;y*=f;z*=f;u=1-f+u*f;const l=1/sqrt(x*x+y*y+z*z+u*u);der(a,k,x*l,y*l,z*l,u*l);}};
export const der=(a,k,x,y,z,w)=>{const X=a[k],Y=a[k+1],Z=a[k+2],W=a[k+3];a[k]=W*x+X*w+Y*z-Z*y;a[k+1]=W*y-X*z+Y*w+Z*x;a[k+2]=W*z+X*y-Y*x+Z*w;a[k+3]=W*w-X*x-Y*y-Z*z;};
export const izq=(a,k,x,y,z,w)=>{const X=a[k],Y=a[k+1],Z=a[k+2],W=a[k+3];a[k]=w*X+x*W+y*Z-z*Y;a[k+1]=w*Y-x*Z+y*W+z*X;a[k+2]=w*Z+x*Y-y*X+z*W;a[k+3]=w*W-x*X-y*Y-z*Z;};
export const eje=(f,a,i,e,g)=>{const s=sin(g/2),c=cos(g/2);f(a,i*4,e===0?s:0,e===1?s:0,e===2?s:0,c);};
const SG={4:5,5:6,7:8,8:9,10:11,11:12,13:14,14:15};
export const ajusta=j=>{const q=new Float32Array(NH*4);for(let i=0;i<NH;i++){q[i*4+3]=1;const h=SG[i],m=h?i:SG[PADRE[i]]===i&&i!==12&&i!==15?PADRE[i]:-1;if(m<0||i===16)continue;const n=SG[m];let x=j[n][0]-j[m][0],y=j[n][1]-j[m][1],z=j[n][2]-j[m][2];const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;const w=1-y,L=sqrt(z*z+x*x+w*w)||1;q[i*4]=z/L;q[i*4+1]=0;q[i*4+2]=-x/L;q[i*4+3]=w/L;}return q;};
const WC=new Float32Array(NH*4),WM=new Float32Array(NH*4),PO=new Float32Array(NH*3);export const HU={WC,WM,PO};
export const cine=(a,j,A)=>{const H=j[0][1];for(let i=0;i<NH;i++){const k=i*4,p=PADRE[i],P=p*4;if(p<0){WC[0]=a[0];WC[1]=a[1];WC[2]=a[2];WC[3]=a[3];PO[0]=j[0][0]+a[NH*4]*H;PO[1]=j[0][1]+a[NH*4+1]*H;PO[2]=j[0][2]+a[NH*4+2]*H;}
    else{const X=WC[P],Y=WC[P+1],Z=WC[P+2],W=WC[P+3],x=a[k],y=a[k+1],z=a[k+2],w=a[k+3];WC[k]=W*x+X*w+Y*z-Z*y;WC[k+1]=W*y-X*z+Y*w+Z*x;WC[k+2]=W*z+X*y-Y*x+Z*w;WC[k+3]=W*w-X*x-Y*y-Z*z;hijo(i,p,j);}
    const X=WC[k],Y=WC[k+1],Z=WC[k+2],W=WC[k+3],x=A[k],y=A[k+1],z=A[k+2],w=A[k+3];WM[k]=W*x+X*w+Y*z-Z*y;WM[k+1]=W*y-X*z+Y*w+Z*x;WM[k+2]=W*z+X*y-Y*x+Z*w;WM[k+3]=W*w-X*x-Y*y-Z*z;}return PO;};
const hijo=(i,p,j)=>{const P=p*4,e=p*3,dx=j[i][0]-j[p][0],dy=j[i][1]-j[p][1],dz=j[i][2]-j[p][2],mx=WM[P],my=WM[P+1],mz=WM[P+2],mw=WM[P+3],tx=2*(my*dz-mz*dy),ty=2*(mz*dx-mx*dz),tz=2*(mx*dy-my*dx);PO[i*3]=PO[e]+dx+mw*tx+my*tz-mz*ty;PO[i*3+1]=PO[e+1]+dy+mw*ty+mz*tx-mx*tz;PO[i*3+2]=PO[e+2]+dz+mw*tz+mx*ty-my*tx;};
const gira=(k,ax,ay,az,bx,by,bz)=>{const la=1/(hypot(ax,ay,az)||1),lb=1/(hypot(bx,by,bz)||1);ax*=la;ay*=la;az*=la;bx*=lb;by*=lb;bz*=lb;const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,w=1+ax*bx+ay*by+az*bz;if(w<1e-5)return;const l=1/sqrt(x*x+y*y+z*z+w*w);izq(WM,k,x*l,y*l,z*l,w*l);};
export const ik=(i,tx,ty,tz,f=1)=>{const a=i*3,b=a+3,c=a+6,ax=PO[a],ay=PO[a+1],az=PO[a+2],bx=PO[b]-ax,by=PO[b+1]-ay,bz=PO[b+2]-az,cx=PO[c]-ax,cy=PO[c+1]-ay,cz=PO[c+2]-az;tx=cx+(tx-ax-cx)*f;ty=cy+(ty-ay-cy)*f;tz=cz+(tz-az-cz)*f;const L1=hypot(bx,by,bz),L2=hypot(cx-bx,cy-by,cz-bz),d0=hypot(tx,ty,tz)||1e-4,d=min(max(d0,abs(L1-L2)+.02),(L1+L2)*.9995),ux=tx/d0,uy=ty/d0,uz=tz/d0;
  let s=bx*ux+by*uy+bz*uz,px=bx-ux*s,py=by-uy*s,pz=bz-uz*s,l=hypot(px,py,pz);if(l<1e-3){px=0;py=0;pz=i>9?1:-1;l=1;}const x=(L1*L1+d*d-L2*L2)/(2*d),h=sqrt(max(0,L1*L1-x*x))/l,Bx=ux*x+px*h,By=uy*x+py*h,Bz=uz*x+pz*h,Cx=ux*d,Cy=uy*d,Cz=uz*d;
  gira(i*4,bx,by,bz,Bx,By,Bz);gira(i*4+4,cx-bx,cy-by,cz-bz,Cx-Bx,Cy-By,Cz-Bz);PO[b]=ax+Bx;PO[b+1]=ay+By;PO[b+2]=az+Bz;PO[c]=ax+Cx;PO[c+1]=ay+Cy;PO[c+2]=az+Cz;};
export const pinta=(j,U)=>{for(let i=0;i<NH;i++){const k=i*4,x=WM[k],y=WM[k+1],z=WM[k+2],w=WM[k+3],e=U[i].elements,J=j[i],a0=1-2*(y*y+z*z),a1=2*(x*y+z*w),a2=2*(x*z-y*w),b0=2*(x*y-z*w),b1=1-2*(x*x+z*z),b2=2*(y*z+x*w),c0=2*(x*z+y*w),c1=2*(y*z-x*w),c2=1-2*(x*x+y*y);
    e[0]=a0;e[1]=a1;e[2]=a2;e[3]=0;e[4]=b0;e[5]=b1;e[6]=b2;e[7]=0;e[8]=c0;e[9]=c1;e[10]=c2;e[11]=0;e[12]=PO[i*3]-a0*J[0]-b0*J[1]-c0*J[2];e[13]=PO[i*3+1]-a1*J[0]-b1*J[1]-c1*J[2];e[14]=PO[i*3+2]-a2*J[0]-b2*J[1]-c2*J[2];e[15]=1;}};
export const arma=(a,j,A,U)=>{cine(a,j,A);pinta(j,U);return PO;};
export const rehace=j=>{for(let i=1;i<NH;i++)hijo(i,PADRE[i],j);};

const SU=[0,.35,1,.6,1,1,1,1,1,1,0,0,0,0,0,0,0],BR=[0,0,.15,0,1,1,1,1,1,1,0,0,0,0,0,0,0],BI=[0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0],TR=[.35,.8,1,1,1,1,1,1,1,1,.35,.35,.35,.35,.35,.35,0];
export const AC={jab:['punch-jab',.12,.75,1.5,.31],cruz:['punch-cross',.12,.8,1.5,.31],izq:['fighting-left-jab',.12,.85,1.45,.45],der:['fighting-right-jab',.1,.8,1.4,.43],pat:['kick-front',.06,.7,1.6,.32],lat:['kick-side',.06,.7,1.6,.33],giro:['kick-roundhouse',.06,.72,1.6,.33],
  tajo:['sword-attack',.06,.72,1.75,.36],corte:['two-handed-horizontal-swing',.08,.8,1.8,.42],punta:['dagger-stab',.05,.8,1.7,.38],reves:['sword-regular-a',.1,1,1.05,.6],lanza:['grenade-throw',.2,.8,1.7,.52],puerta:['open-door',.06,.42,2.4,.2],toma:['pick-up',.1,.75,1.9,.3],usa:['interact',.15,.75,1.6,.4],
  saca:['weapon-draw',.2,.9,2.2,.5],cae:['jump-land',.12,.72,2,.2],leva:['laytoidle',0,1,1.05,.5],sale:['sitting-exit',.2,.95,1.9,.5],rec2:['pistol-reload',.02,.98,1,.5],rec5:['rifle-reload',.02,.98,1,.5]};
export const GO=[['jab','cruz','der','pat'],['jab','cruz','izq','giro'],['izq','der','lat','cruz']],GA=[['tajo','corte','reves']],GC=['punta','tajo'];
export const elige=(ar,g,n,id)=>{if(g===8)return'lanza';if(g===1){const l=/cuchi|navaja/.test(ar)?GC:GA[0];return l[n%l.length];}const l=GO[id%GO.length];return l[n%l.length];};
export const dura=k=>{const a=AC[k];return(a[2]-a[1])*CP[a[0]].d/a[3];},pega=k=>{const a=AC[k];return(a[4]-a[1])*CP[a[0]].d/a[3];};
export const actua=(p,k,o={})=>{const a=p.an;if(!a||!AC[k])return;const c=AC[k];if(!o.M)for(const x of a.L)x.fin=1;a.L.push({c:CP[c[0]],k,t:0,a:c[1],b:c[2],du:o.du||dura(k),w:0,...o});if(a.L.length>4)a.L.shift();};
const sm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x);},CL=(x,a,b)=>x<a?a:x>b?b:x,AG=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI;},T1=nueva(),T2=nueva(),T3=nueva(),FI=new Map(),fin=c=>{let q=FI.get(c);if(!q)FI.set(c,q=saca(c,c.c?0:.9999,nueva()));return q;},va=(a,b,k)=>a+(b-a)*k;
const BA=['dance-simple','dance-reach-hip','dance-charleston','dance-body-roll'],PA=['idle-talkingphone','idle-foldarms','idle-talking','idle-listening','idle-shakeoff','confused'];
export const nace=p=>p.an={Q:nueva(),f:Math.random(),v:0,x:0,z:1,h:0,t:Math.random()*9,L:[],wc:0,wj:0,wn:0,wg:0,wp:0,wr:0,wa:0,wm:0,wh:0,wb:0,ws:0,ai:0,yv:0,ln:0,ac:0,k:1,vx:0,vz:0,sx:0,sz:0,hp:null,cb:0,re:0,y0:null,mz:/^(furra|v0|v2b|v3|v5|v7)/.test(p.m)?1:0};
export const anima=(p,it,g,dt)=>{
  const a=p.an||nace(p),Q=a.Q,s=sin(p.yaw),c=cos(p.yaw),id=p.id>>>0,ve=p.vel||0;let vx=p.vx||0,vz=p.vz||0;if(p.sen||p.muerto)vx=vz=0;let lz=vx*s+vz*c,lx=vx*c-vz*s;if(hypot(lx,lz)<ve*.35){lz=ve;lx=0;}
  const vv=min(9,hypot(lx,lz)),k9=1-Math.exp(-dt*9),yv=a.y0==null?0:AG(p.yaw-a.y0)/max(dt,.004);a.y0=p.yaw;a.yv+=(CL(yv,-9,9)-a.yv)*k9;const v0=a.v;a.v+=(vv-a.v)*(1-Math.exp(-dt*(vv>a.v?7:10)));a.ac+=(CL((a.v-v0)/max(dt,.004),-12,12)-a.ac)*(1-Math.exp(-dt*6));if(vv>.25){a.x+=(lx/vv-a.x)*k9;a.z+=(lz/vv-a.z)*k9;}
  a.t+=dt;const v=a.v,quie=p.nad||p.sen||p.aire,gi=v<.35&&!quie?CL(abs(a.yv)*.35-.12,0,.8):0,E=j0(it),ve1=v/E;
  let h=Math.atan2(a.x,a.z),at=1;if(abs(h)>1.85){at=-1;h=AG(h+Math.PI);}h=v>.3?CL(h,-1.25,1.25):0;a.h+=AG(h-a.h)*k9;a.at=va(a.at??1,at,k9);
  const wq=1-sm(ve1/.7),wt=sm((ve1-1.9)/1.1),wp=sm((ve1-4.9)/1.5),cad=va(CL(.6+.3*ve1,.6,1.35),.98+.09*ve1,wt)*(1+gi*.2);a.f=(a.f+dt*cad*(v>.12||gi>.02?1:0))%1;const t0=a.t,pi=(c,o=0)=>(a.f+c.f+o)%1;
  const N=CP[id%3===0?'idle-a':'idle-subtle'];saca(N,t0/N.d,Q);
  if(p.hp<(p.hm||100)*.28&&!p.rob&&!p.muerto)mez(Q,saca(CP['idle-hurt'],t0/CP['idle-hurt'].d,T1),.8);
  let na=0;if(wq<1||gi>.02){const C=CP[a.at<0?'walk-backwards':a.mz?'walk-female':p.hp<(p.hm||100)*.28&&!p.rob?'walk-injured':id%2?'walk':'walk-relaxed'],J1=CP['run-female'],S1=CP.sprint;saca(C,pi(C),T1);na=C.v*C.d;if(wt>0&&a.at>0){mez(T1,saca(J1,pi(J1),T2),wt);na=va(na,J1.v*J1.d,wt);if(wp>0){mez(T1,saca(S1,pi(S1),T2),wp);na=va(na,S1.v*S1.d,wp);}}mez(Q,T1,max(1-wq,gi*.55));}
  const an=na?CL(ve1/cad/na,.12,1.35):1;a.k=va(a.k,gi>.02&&v<.35?.15:an,k9);
  const L=(n,x,r=9)=>{const q=va(a[n],x?1:0,1-Math.exp(-dt*r));a[n]=q<.004&&!x?0:q>.996&&x?1:q;};
  L('wc',p.aga&&!p.manos,8);if(a.wc>0){const C=CP['walk-stealth'],D=CP['crouch-walk'],I=CP['crouch-idle'];saca(I,t0/I.d,T1);if(wq<1)mez(T1,saca(D,pi(D),T2),1-wq);mez(T1,saca(C,pi(C),T2),.42+.3*wt);mez(Q,T1,a.wc);}
  if(p.aire&&!p.nad&&!p.sen){a.ai+=dt;a.vy=p.vy||0;}else{if(a.ai>.18&&!p.nad&&!p.muerto&&!(p.tk>0)){const f=CL(-(a.vy||0)/9,.15,1);actua(p,'cae',{M:v>2?TR:null,pe:v>2?.45*f:f,du:.36+.3*f});}a.ai=0;}
  L('wj',a.ai>.06&&!p.muerto,14);if(a.wj>0){const C=a.vy<-9?CP.freefall:v>3.4?CP['jump-running']:a.ai<.42?CP['jump-start']:CP['jump-air'];saca(C,C===CP['jump-start']?.18+a.ai*.95:t0/C.d,T1);T1[NH*4+1]*=.35;mez(Q,T1,a.wj);}
  L('wn',p.nad,6);if(a.wn>0){const C=CP['swim-fwd'],I=CP['swim-idle'];saca(I,t0/I.d,T1);T1[NH*4+1]-=.1;mez(T1,saca(C,t0*(.75+v*.16)/C.d,T2),sm(v/1.2));mez(Q,T1,a.wn);}
  const ap=p.ap&&!p.muerto&&!p.nad,rec=p.reca&&!p.sen;
  L('wg',!p.sen&&g<2&&!p.nad&&!p.aire&&!p.manos&&p.gu>performance.now(),7);if(a.wg>0){const C=CP['fighting-idle'];saca(C,t0/C.d,T1);mez(Q,T1,a.wg*(v>.5?.95:1),v>.5?SU:null);}
  L('wr',!p.sen&&g>3&&g<8&&!p.nad&&!p.manos&&!p.muerto,8);if(a.wr>0){const I=CP['rifle-idle'],C=CP['rifle-run'],w=sm((v-2.6)/1.4);saca(I,t0/I.d,T1);if(w>0)mez(T1,saca(C,pi(C),T2),w);mez(Q,T1,a.wr,SU);}
  L('wa',ap&&g>1&&g<8,p.fue>performance.now()-300?20:12);if(a.wa>0){const C=CP[g<4?'pistol-idle-aim':'rifle-walk'];saca(C,g<4?t0/C.d:v>.3?pi(C):.02,T1);if(v<.4&&!p.sen){mez(Q,T1,a.wa*(g<4?1:.0));}mez(Q,T1,a.wa,SU);const q=(p.pit||0)*a.wa;eje(der,Q,1,0,-q*.45);eje(der,Q,2,0,-q*.5);eje(der,Q,3,0,q*.25);}
  L('wm',p.manos&&!p.muerto,8);if(a.wm>0){if(p.aga){const C=CP['sit-ground-crying'];mez(Q,saca(C,t0/C.d,T1),a.wm);}else{const C=CP['help-two-arms'];saca(C,.1+.06*sin(t0*3),T1);mez(Q,T1,a.wm,SU);}}
  L('wb',p.bai||p.ge,5);if(a.wb>0){if(p.bai)a.bc=BA[id%4];else if(p.ge)a.bc=PA[p.ge-1]||PA[0];const C=CP[a.bc];if(C)mez(Q,saca(C,t0/C.d,T1),p.ge===1?a.wb:a.wb*wq,p.ge===1&&v>.3?SU:null);}
  if(p.sen&&!p.muerto){const mo=p.sen==='m',C=CP[mo?'mount-idle':p.asi===0||mo?'driving':'sitting-idle'];saca(C,t0/C.d,T1);T1.fill(0,NH*4);if(mo){const w=T1;eje(der,w,0,0,.42);eje(der,w,1,0,.1);eje(der,w,3,0,-.45);for(const[i,q]of[[4,1],[7,-1]]){eje(der,w,i,0,-.75);eje(der,w,i,2,q*.1);eje(der,w,i+1,0,.25);}for(const i of[10,13]){eje(der,w,i,0,-.35);eje(der,w,i+1,0,.55);}}
    if(!mo&&!(p.alv>2.2)){for(const i of[10,13]){const u=i*4;T1.fill(0,u,u+12);T1[u+3]=T1[u+7]=T1[u+11]=1;eje(der,T1,i,0,-1.42);eje(der,T1,i,2,i===10?.13:-.13);eje(der,T1,i+1,0,.62);eje(der,T1,i+2,0,.1);}eje(der,T1,1,0,-.1);eje(der,T1,3,0,.08);}
    const m=CL(p.mi||0,-1,1);a.mi=va(a.mi||0,m,k9);if(!mo&&p.asi===0){eje(der,T1,4,0,a.mi*.32);eje(der,T1,7,0,-a.mi*.32);eje(der,T1,2,1,a.mi*.1);eje(der,T1,3,1,a.mi*.22);}if(ap){saca(CP['pistol-idle-aim'],t0/2,T2);mez(T1,T2,a.wa,SU);}if(p.manos)mez(T1,saca(CP['help-two-arms'],.1,T2),1,SU);mez(Q,T1,p.mv?sm(p.mv.t*1.2):1);}
  if(p.muerto&&p.sen){saca(CP['sitting-idle'],0,T1);T1.fill(0,NH*4);eje(der,T1,1,0,.45);eje(der,T1,2,0,.35);eje(der,T1,3,0,.6);mez(Q,T1,1);}
  if(p.cb>a.cb+.3&&!p.muerto){a.n=(a.n||0)+1;const k=p.gk||elige(p.ar,g,a.n,id);const e=v>1.2||p.aire;actua(p,k,{M:e||g===8?SU:null,fi:.07});p.gk=0;}a.cb=p.cb||0;
  if(p.reca&&p.reca!==a.re){const k=g<4?'rec2':'rec5';actua(p,k,{M:SU,du:max(.6,(p.reca-performance.now())/1e3),fi:.18});}a.re=p.reca||0;
  if(p.ar!==a.ar){if(a.ar!=null&&g>0&&g<8&&!p.sen&&!p.muerto)actua(p,'saca',{M:SU,pe:.8});a.ar=p.ar;}
  if(p.mo&&!a.mo)actua(p,'puerta',{fi:.1,du:.6});a.mo=p.mo?1:0;
  if(a.hp!=null&&p.hp<a.hp-1.5&&!p.muerto){const q=CL((a.hp-p.hp)/28,.25,1.1),H=CP[(a.nh=(a.nh||0)+1)%2?'hit-chest':'hit-head'];a.L.push({c:H,t:0,a:0,b:1,du:H.d*1.15,w:0,ad:1,pe:q,fi:.03,M:SU});const d=p.gd??p.yaw+Math.PI;a.vx+=(sin(d)*c-cos(d)*s)*q*3.4;a.vz+=(sin(d)*s+cos(d)*c)*q*3.4;p.gd=null;}a.hp=p.hp;
  for(let i=a.L.length-1;i>=0;i--){const o=a.L[i],fi=o.fi||.09,fo=o.fo||.2;o.t+=dt;const r=o.du-o.t;if(o.fin&&!o.ad)o.w-=dt/.12;else o.w=min(1,sm(o.t/fi),sm(r/fo+(o.fo===0?1:0)));if(r<=0||o.w<=0&&o.t>fi||p.sen&&!o.ad){a.L.splice(i,1);continue;}saca(o.c,o.a+(o.b-o.a)*(o.t/o.du),T1);const w=o.w*(o.pe??1);if(o.ad)suma(Q,T1,fin(o.c),w,o.M);else mez(Q,T1,w,o.M);}
  {const e=Math.exp(-dt*8);a.vx=(a.vx-a.sx*90*dt)*e;a.vz=(a.vz-a.sz*90*dt)*e;a.sx=CL(a.sx+a.vx*dt,-.5,.5);a.sz=CL(a.sz+a.vz*dt,-.5,.5);}
  if(abs(a.sx)+abs(a.sz)>.003){eje(der,Q,1,0,a.sz*.8);eje(der,Q,1,2,-a.sx*.8);eje(der,Q,3,0,-a.sz*.5);}
  if(p.rec>0&&g>1&&g<8){const r=p.rec*(g===4||g===6?.16:.05);eje(der,Q,2,0,-r);eje(der,Q,4,0,-r*.5);eje(der,Q,7,0,-r*.5);}
  if(!quie&&!p.muerto){const w=a.h*(1-a.wj);if(abs(w)>.01){eje(izq,Q,0,1,w);eje(izq,Q,1,1,-w*.55);eje(izq,Q,2,1,-w*.4);}
    a.ln=va(a.ln,CL(-a.yv*v*.022,-.3,.3),1-Math.exp(-dt*6));const lp=CL(a.ac*.018,-.16,.16)*(a.at>0?1:-1)*(1-a.wa*.7);if(abs(a.ln)+abs(lp)>.004){eje(izq,Q,0,2,a.ln);eje(izq,Q,0,0,lp);const H=NH*4;Q[H]-=sin(a.ln)*.9;Q[H+2]+=sin(lp)*.35;}
    if(p.mira!=null&&!p.ap){const m=CL(AG(p.mira-p.yaw),-1.1,1.1);a.hd=va(a.hd||0,abs(AG(p.mira-p.yaw))>2.2?0:m,1-Math.exp(-dt*5));eje(der,Q,3,1,a.hd*.6);eje(der,Q,2,1,a.hd*.18);}}
  return a;
};
const j0=it=>it.E||(it.E=it.j[0][1]/.961);
export const pisa=(a,it,p,suelo)=>{if(p.sen||p.muerto||p.nad||a.wj>.5||p.tk>0||a.wm>.5&&p.aga)return;const E=j0(it),mu=a.v>.12||a.k<.5&&abs(a.yv)>.4?1-a.wj:0,s=sin(a.h),c=cos(a.h);let ba=0;const d=[0,0];
  if(suelo){const S=sin(p.yaw),C=cos(p.yaw);for(let l=0;l<2;l++){const i=l?15:12,x=PO[i*3],z=PO[i*3+2],h=suelo(p.x+x*C+z*S,p.z+z*C-x*S)-p.y;d[l]=CL(h,-.3,.35);}ba=min(0,d[0],d[1]);a.ba=va(a.ba||0,ba,.25);a.d0=va(a.d0||0,d[0],.3);a.d1=va(a.d1||0,d[1],.3);}else{a.ba=(a.ba||0)*.8;a.d0=(a.d0||0)*.8;a.d1=(a.d1||0)*.8;}
  for(let k=0;k<NH;k++)PO[k*3+1]+=a.ba;
  for(let l=0;l<2;l++){const i=l?13:10,A=i*3+6,f=(a.k-1)*mu;let x=PO[A],y=PO[A+1],z=PO[A+2];const u=(x-PO[0])*s+(z-PO[2])*c,al=max(0,y-it.j[i+2][1]*1.02-a.ba);x+=s*u*f;z+=c*u*f;y+=(l?a.d1:a.d0)-a.ba+(f<0?al*f*.45:0);if(f||a.ba||a.d0||a.d1)ik(i,x,y,z);}};
