/*! Ciudad Sin Ley - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
import{nuevo,sigue,paso as vuela,rota}from'./Vuelo.js';
import{VT}from'./Datos.js';
const{sin,cos,PI,abs,min,max,hypot,atan2,exp,tan}=Math;
export const CL=(x,a,b)=>x<a?a:x>b?b:x,AN=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
const q0={x:0,z:0};
export function anda(M,p,m,dt){
  const g=p.gi||.36,al=p.alt||1.75,w=M.agua(p.x,p.z);let n=hypot(m.x,m.z);const ve=(p.nad?(m.c?3.4:2.1):p.aga?1.7:m.l?2.3:m.c?(p.co||6.9):(p.ca||3.7))*min(1,n);if(n>1e-3){m.x/=n;m.z/=n;}
  const k=1-exp(-(p.aire?1.6:11)*dt);p.vx=(p.vx||0)+(m.x*ve-(p.vx||0))*k;p.vz=(p.vz||0)+(m.z*ve-(p.vz||0))*k;p.vel=hypot(p.vx,p.vz);
  const d=p.vel*dt,N=Math.ceil(d/.3)||1;let ch=0;for(let i=0;i<N;i++){q0.x=p.x+p.vx*dt/N;q0.z=p.z+p.vz*dt/N;if(M.empuja(q0,p.y,p.aga?1.15:al,g))ch=1;const h=M.piso(q0.x,p.y,q0.z,.65);if(!p.aire&&!p.nad&&h<-1e8&&p.y<-60)break;p.x=q0.x;p.z=q0.z;}
  p.choca=ch;const h=p.piso=M.piso(p.x,p.y,p.z,.65),ho=w-1.25;p.vy=p.vy||0;p.ulp=0;
  if(w>h+1.3&&p.y<=ho+.35){if(!p.nad&&p.vy<-5)p.cha=1;p.nad=1;p.aire=0;p.vy=0;p.y+=(ho-p.y)*min(1,dt*6);if(m.j&&M.piso(p.x+sin(p.yaw)*.8,p.y+1.6,p.z+cos(p.yaw)*.8,.4)>p.y+.7){p.y+=1.7;p.vy=3;p.nad=0;p.aire=1;p.x+=sin(p.yaw)*.8;p.z+=cos(p.yaw)*.8;}return;}
  p.nad=0;if(m.j&&!p.aire){p.vy=p.sal||5.6;p.aire=1;p.y+=.02;}
  if(p.aire||p.y>h+.5){p.aire=1;p.vy-=15*dt;p.y+=p.vy*dt;if(p.y<=h){p.y=h;if(p.vy<-12.5)p.ulp=(-p.vy-11.5)*8;p.vy=0;p.aire=0;}}else{p.y+=(h-p.y)*min(1,dt*16);p.vy=0;}
}
const golpe=(M,v,dt,T,L=T.d[2]/2-T.d[0]/2,r=T.d[0]*.5)=>{
  v.im=0;const s=sin(v.yaw),c=cos(v.yaw),N=L>3.2?[1,0,-1]:[1,-1];for(const e of N){const x=v.x+s*L*e,z=v.z+c*L*e;q0.x=x;q0.z=z;if(!M.empuja(q0,v.y+.15,T.d[1]*.7,r,v))continue;const dx=q0.x-x,dz=q0.z-z;v.x+=dx;v.z+=dz;const n=hypot(dx,dz)||1,nx=dx/n,nz=dz/n,im=-(v.vx*nx+v.vz*nz);v.yaw+=CL((dx*c-dz*s)*e*.09,-.07,.07);if(im>0){v.vx+=nx*im*1.2;v.vz+=nz*im*1.2;v.im=max(v.im,im);}}return v.im;
};
const AG={super:1.5,deportivo:1.35,electrico:1.25,bus:.9,escolar:.9,camion:.85,mudanza:.85,correo:.9},GR=9.8,ft=a=>sin(1.45*Math.atan(9*a));
export function rueda(M,v,m,dt){
  const T=VT[v.t],mo=T.k==='m',ta=T.k==='t',s=sin(v.yaw),c=cos(v.yaw);let u=(v.vx||0)*s+(v.vz||0)*c,l=(v.vx||0)*c-(v.vz||0)*s;const muerto=v.roto,g=muerto?0:m.g,u0=u;
  v.s=(v.s||0)+(CL(m.s||0,-1,1)-(v.s||0))*min(1,dt*(7-min(3.6,abs(u)*.08)));
  if((v.tc=(v.tc||0)-dt)<0){v.tc=.25;const q=M.cal.calle(v.x,v.z);v.tie=!(q&&q.d<2.6);}
  let ax=0,ay=0;
  if(!v.aire){
    const vm=T.v*(v.tie&&!ta?.72:1)*(v.hp<T.hp*.25?.7:1),mu=(mo?1.35:AG[v.t]||1.12)*(v.tie&&!ta?.66:1)*(1-.28*(M.u?.uMo.value||0))*GR,fr=g<0&&u>.6||g>0&&u<-.5;
    if(fr)u-=Math.sign(u)*min(abs(u),mu*.95*abs(g)*dt);else if(g>0)u+=min(mu*.62,T.ac*(1+.35*max(0,1-u/14))*max(0,1-(u/vm)**2))*g*dt;else if(g<0)u+=T.ac*.7*max(0,1-(u/9)**2)*g*dt;else u-=Math.sign(u)*min(abs(u),(1.1+abs(u)*.045)*dt);
    if(u>vm)u-=(u-vm)*min(1,dt*1.2);if(m.f)u-=Math.sign(u)*min(abs(u),mu*.42*dt);if(m.q)u-=Math.sign(u)*min(abs(u),mu*1.1*dt);u-=sin(v.pi||0)*GR*dt;
    const ba=T.d[2]*.58,a=ba*.5,au=abs(u),am=(mo?.62:.62)/(1+au*au/(mo?260:420));
    if(ta){const w=v.s*1.15*(u<-1?-1:1);v.w=(v.w||0)+((abs(g)<.1&&au<.3&&!m.s?0:w)-(v.w||0))*min(1,dt*8);l*=exp(-dt*9);}
    else{const k=mo?0:CL((au-3.5)/4,0,1),wk=CL(u*tan(am*v.s)/ba,-mu/max(3,au),mu/max(3,au)),lk=l*exp(-dt*9),wv=(v.w||0)+(wk-(v.w||0))*min(1,dt*10);
      if(k>0){let w=v.w||0,L=l;const n=2,h=dt/n;let di=am*v.s;if(!m.f){const f=CL(atan2(L+a*w,au),-.55,.55)*(u<0?-1:1);di=CL(di-CL(atan2(L,au),-.5,.5)*(abs(m.s||0)>.2&&m.s*L>0?0:.5),f-.15,f+.15);};const sg=u<0?-1:1,ca=CL(g*(fr?.25:T.ac/mu),-.6,.6),rt=(m.f?.42:Math.sqrt(1-ca*ca)*1.13);for(let i=0;i<n;i++){const F=-mu*ft(atan2(L+a*w,au)-di*sg),B=-mu*rt*ft(atan2(L-a*w,au));L+=((F+B)*.5-u*w)*h;w+=(F-B)*.5*a/(a*a*1.05)*h;w*=1-1.1*h;}
        ay=(L-l)/dt+u*w;l=lk+(L-lk)*k;v.w=wv+(w-wv)*k;u-=Math.sign(u)*min(abs(u),abs(l)*.1*dt);}else{v.w=wv;l=lk;ay=u*wv;}}
    v.der=abs(l)>2.2&&au>4||m.f&&au>6||m.q&&au>9;
  }else v.w=(v.w||0)*(1-dt*.5);
  ax=(u-u0)/max(dt,.004);v.v=u;v.yaw=AN(v.yaw+v.w*dt);const S=sin(v.yaw),C=cos(v.yaw);if(!v.aire){v.vx=S*u+C*l;v.vz=C*u-S*l;}v.x+=v.vx*dt;v.z+=v.vz*dt;golpe(M,v,dt,T);
  const L=T.d[2]*.32,W=T.d[0]*.4,y=v.y,A=M.piso(v.x+S*L+C*W,y,v.z+C*L-S*W,.8),B=M.piso(v.x+S*L-C*W,y,v.z+C*L+S*W,.8),D=M.piso(v.x-S*L+C*W,y,v.z-C*L-S*W,.8),E=M.piso(v.x-S*L-C*W,y,v.z-C*L+S*W,.8);
  const h=v.piso=max((A+B+D+E)/4,M.piso(v.x,y,v.z,.8)-.05);v.vy=v.vy||0;
  if(v.aire){v.vy-=16*dt;v.y+=v.vy*dt;if(v.y<=h){v.y=h;v.sy=min(0,v.vy)*.55;if(v.vy<-11)v.im=max(v.im,-v.vy*.9);v.caido=v.vy;v.vy=0;v.aire=0;}}
  else{const o=v.y;if(v.y>h+.55||(v.uy||0)>2.4&&v.y>h+.1){v.aire=1;v.vy=min(7,v.uy||0);}else{v.y+=(h-v.y)*min(1,dt*18);v.uy=(v.uy||0)*.6+.4*CL((v.y-o)/max(dt,.004),-9,9);}}
  if(!v.aire){const f=min(1,dt*10),pi=CL(atan2(A+B-D-E,4*L),-.8,.8),ro=-CL(atan2(A+D-B-E,4*W),-.6,.6);v.tp1=(v.tp1||0)+(pi-(v.tp1||0))*f;v.tr1=(v.tr1||0)+(ro-(v.tr1||0))*f;
    if(mo){v.pi=v.tp1;v.ro=(v.ro||0)+(-CL(atan2(v.w*u,9.8),-.85,.85)-(v.ro||0))*min(1,dt*7);v.dy=v.dp=v.dr=0;}}
  if(!mo){const pe=T.d[1]>2.2?1.35:1,tr=v.aire?0:CL(ay*.0062*pe,-.085,.085),tp=v.aire?0:CL(ax*.0042*pe,-.06,.05),o=ta?14:10.5,d=ta?.7:.32,q=Math.ceil(dt/.017),e=dt/q;for(let i=0;i<q;i++){for(const[p,z,t]of[['dr','wr',tr],['dp','wp',tp],['dy','sy',0]]){v[z]=(v[z]||0)+((t-(v[p]||0))*o*o-2*d*o*(v[z]||0))*e;v[p]=CL((v[p]||0)+v[z]*e,-.16,.12);}}v.pi=(v.aire?(v.pi||0)-(v.dp||0):v.tp1||0)+(v.dp||0);v.ro=(v.tr1||0)+(v.dr||0);if(v.aire)v.pi=max(-.5,v.pi-dt*.12);}
  if(mo&&abs(u)<.6&&!v.oc?.[0])v.ro=.2;const wa=M.agua(v.x,v.z);v.hun=wa>v.y+T.d[1]*.62;
}
export function barco(M,v,m,dt){
  const T=VT[v.t],g=v.roto?0:m.g,tu=m.t&&(v.fu??100)>1&&g>0;v.fu=tu?v.fu-20*dt:min(100,(v.fu??100)+4*dt);const mx=T.v*.58,ob=g>0?(tu?T.v:mx)*g:g<0?5.5*g:0;v.v=(v.v||0)+(ob-(v.v||0))*(1-exp(-(tu?1.5:g>0?.95:g<0?1.7:.45)*dt));v.s=m.s||0;
  const w=v.s*(.3+1.05*min(1,abs(v.v)/6))*(v.v<-.6?-1:1)*(v.t==='lancha'?1:.7);v.w=(v.w||0)+(w-(v.w||0))*(1-exp(-4.5*dt));v.yaw=AN(v.yaw+v.w*dt);const s=sin(v.yaw),k=cos(v.yaw),r=1-exp(-3*dt);v.vx=(v.vx||0)+(s*v.v-(v.vx||0))*r;v.vz=(v.vz||0)+(k*v.v-(v.vz||0))*r;v.x+=v.vx*dt;v.z+=v.vz*dt;v.im=0;
  const L=T.d[2]*.44,W=T.d[0]*.45;for(const[o,l]of[[L,0],[-L,0],[1,W],[1,-W]]){const x=v.x+s*o+k*l,z=v.z+k*o-s*l,a=M.hondo(x,z);if(a<-.9)continue;let nx=M.hondo(x-9,z)-M.hondo(x+9,z),nz=M.hondo(x,z-9)-M.hondo(x,z+9);const n=hypot(nx,nz)||1;nx/=n;nz/=n;const im=-(v.vx*nx+v.vz*nz),p=min(.5,(a+.9)*.4+.02);v.x+=nx*p;v.z+=nz*p;if(im>0){v.vx+=nx*im*1.2;v.vz+=nz*im*1.2;v.v*=1-min(.5,im*.045);v.im=max(v.im,im);}}
  q0.x=v.x;q0.z=v.z;if(M.empuja(q0,v.y+.4,1.5,T.d[0]*.5)){v.x=q0.x;v.z=q0.z;v.v*=.9;}
  const a=M.agua(v.x+s*L*.85,v.z+k*L*.85),b=M.agua(v.x-s*L*.85,v.z-k*L*.85),c=M.agua(v.x+k*W,v.z-s*W),d=M.agua(v.x-k*W,v.z+s*W),h=(a+b+c+d)/4,l=max(h,M.hondo(v.x,v.z)+.2)-(v.roto?min(6,(performance.now()-v.roto)/900):0);if(abs(v.y-l)>9){v.y=l;v.vy=0;}
  const ai=v.y>l+.5;v.vy=(v.vy||0)+(ai?-15:(l-v.y)*42-(v.vy||0)*8)*dt;v.y+=v.vy*dt;const f=1-exp(-(ai?1.2:7)*dt);v.pi=(v.pi||0)+(CL(atan2(a-b,L*1.7),-.7,.7)+.055*CL(v.v/12,0,1.8)-(v.pi||0))*f;v.ro=(v.ro||0)+(CL(atan2(d-c,W*2)*.75,-.6,.6)+v.w*.2-(v.ro||0))*f;v.piso=l;
}
export function heli(M,v,m,dt){
  const T=VT[v.t],on=m.on&&!v.roto;v.mo=(v.mo||0)+((on?1:0)-(v.mo||0))*min(1,dt*(on?.9:.35));const k=CL((v.mo-.75)*5,0,1),h=v.piso=M.piso(v.x,v.y,v.z,1.2),ti=v.y<=h+.06;
  v.w=(v.w||0)+((ti?0:(m.s||0)*1.5)*k-(v.w||0))*min(1,dt*4);v.yaw=AN(v.yaw+v.w*dt);const s=sin(v.yaw),c=cos(v.yaw),y=ti?0:m.y||0,x=ti?0:m.x||0;v.pi=(v.pi||0)+(-y*.42*k-(v.pi||0))*min(1,dt*2.4);v.ro=(v.ro||0)+(-(x*.4+(m.s||0)*.18*min(1,abs(v.v||0)/20))*k-(v.ro||0))*min(1,dt*2.4);
  const d=exp(-dt*(ti?6:.3));v.vx=(v.vx||0)*d+(s*y*T.v*.33+c*x*11)*k*dt;v.vz=(v.vz||0)*d+(c*y*T.v*.33-s*x*11)*k*dt;const vy=on?(m.u||0)*(m.u>0?12:14):0;v.vy=(v.vy||0)+(k>.3&&on?(vy-(v.vy||0))*min(1,dt*2.2)*k:-(v.roto?13:7)*dt);if(v.y>1600)v.vy=min(0,v.vy);
  v.x+=v.vx*dt;v.z+=v.vz*dt;v.y+=v.vy*dt;v.v=v.vx*s+v.vz*c;v.im=0;const a=max(h,M.agua(v.x,v.z)-.6);if(v.y<a){if(v.vy<-7||hypot(v.vx,v.vz)>16)v.im=max(-v.vy,hypot(v.vx,v.vz)*.7)*1.3;if(a>h&&!v.im)v.hun=1;v.y=a;v.vy=max(0,v.vy);}
  if(!ti)golpe(M,v,dt,T,T.d[2]*.22,T.d[0]*.45);
}
export function avion(M,v,m,dt,D){
  const T=VT[v.t],kv=T.kv;v.im=0;
  if(!v.o){v.pi=v.pi||0;const h=v.piso=M.piso(v.x,v.y,v.z,.9),s=sin(v.yaw),c=cos(v.yaw);v.v=(v.v||0)+((m.g>0&&!v.roto?17*m.g*(kv<1?.8:1):0)-(m.g<0?24:1.2)*Math.sign(v.v||0)*(abs(v.v||0)>.2))*dt;if(m.g<0&&v.v<.4)v.v=max(-4,(v.v||0)-6*dt);v.s=m.s||0;v.w=(m.s||0)*CL(abs(v.v)/4,0,1)*.7/(1+abs(v.v)/38)*Math.sign(v.v||1);v.yaw=AN(v.yaw+v.w*dt);v.vx=s*v.v;v.vz=c*v.v;v.x+=v.vx*dt;v.z+=v.vz*dt;golpe(M,v,dt,T,T.d[2]*.3,2);if(v.y>h+1&&v.v<50){v.vy=(v.vy||0)-12*dt;v.y+=v.vy*dt;if(v.y<h){v.im=v.vy<-9?30:0;v.y=h;v.vy=0;}}else v.y=h;v.ro=0;v.mo=CL((v.v||0)/60+(m.g>0?.4:.15),0,1);v.q=null;v.hun=M.agua(v.x,v.z)>v.y+2;
    const vd=kv<1?52:78;if(v.v>vd&&(D&&D[1]>-.06||v.v>vd*1.35)){v.o=nuevo(v.x,v.y+.4,v.z,v.yaw,v.v/kv);v.o.v[1]=7;const a=-.09;v.o.q=[sin(a/2)*cos(v.yaw/2),cos(a/2)*sin(v.yaw/2),-sin(a/2)*sin(v.yaw/2),cos(a/2)*cos(v.yaw/2)];v.o.mo=1;v.te=1.6;}return;}
  const o=v.o,a=[...o.p],e=v.e=v.e||{x:0,y:0,z:0};if(D)sigue(o,D,e);else{e.x=e.z=0;e.y=0;}e.t=m.t||m.g>.5||v.te>0;e.f=m.g<-.3;e.a=v.roto||!D;if(m.x){e.x=CL(e.x*(1-abs(m.x))-m.x,-1,1);}v.te-=dt;if(v.te>0)e.y=max(e.y,.35);for(let i=0,n=Math.ceil(dt/.017);i<n;i++)vuela(o,e,dt/n);for(let i=0;i<3;i++)o.p[i]=a[i]+(o.p[i]-a[i])*kv;[v.x,v.y,v.z]=o.p;v.q=o.q;const f=rota(o.q,0,0,1),u=rota(o.q,0,1,0);v.yaw=atan2(f[0],f[2]);v.pi=Math.asin(CL(f[1],-1,1));v.v=o.V*kv;v.vx=o.v[0]*kv;v.vy=o.v[1]*kv;v.vz=o.v[2]*kv;v.ro=0;v.mo=o.mo;
  const h=v.piso=max(M.piso(v.x,v.y,v.z,2.5),-1e8),w=M.agua(v.x,v.z);if(v.y<h+.25&&v.te<0){if(u[1]>.86&&v.vy>-13&&f[1]>-.16&&!v.roto){v.o=v.q=null;v.y=h;v.vy=0;v.pi=0;v.w=0;v.im=v.vy<-8?6:0;}else v.im=99;}else if(w>v.y)v.im=99;else{q0.x=v.x;q0.z=v.z;if(v.y<420&&M.empuja(q0,v.y,1.5,1.8))v.im=99;}
}
export const mueve=(M,v,m,dt,D)=>{const k=VT[v.t].k;if(k==='b')barco(M,v,m,dt);else if(k==='h')heli(M,v,m,dt);else if(k==='a')avion(M,v,m,dt,D);else if(k==='r'||k==='d'){const o=v.pp||(v.pp={});Object.assign(o,{x:v.x,y:v.y,z:v.z,yaw:v.yaw,gi:k==='d'?2:.9,alt:k==='d'?5:2.7,ca:k==='d'?7:3.4,co:k==='d'?15:8,sal:k==='d'?9:8.5});const s=sin(v.yaw),c=cos(v.yaw);anda(M,o,v.roto?{x:0,z:0}:{x:s*max(-.4,m.g),z:c*max(-.4,m.g),c:m.t,j:m.j},dt);v.w=(m.s||0)*2.1;if(!v.roto)v.yaw=AN(v.yaw+v.w*dt);v.x=o.x;v.y=o.y;v.z=o.z;v.piso=o.piso;v.vel=o.vel;v.v=o.vel;v.vx=o.vx;v.vz=o.vz;v.im=0;v.hun=0;v.pi=v.ro=0;}else rueda(M,v,m,dt);};
export const asiento=(v,i)=>{const a=VT[v.t].a[i]||VT[v.t].a[0],s=sin(v.yaw),c=cos(v.yaw);if(v.q){const r=rota(v.q,...a);return[v.x+r[0],v.y+r[1],v.z+r[2]];}const p=-(v.pi||0),r=-(v.ro||0),X=a[0]*cos(r)-a[1]*sin(r),Y0=a[0]*sin(r)+a[1]*cos(r),Y=Y0*cos(p)-a[2]*sin(p),Z=Y0*sin(p)+a[2]*cos(p);return[v.x+X*c+Z*s,v.y+Y,v.z+Z*c-X*s];};
