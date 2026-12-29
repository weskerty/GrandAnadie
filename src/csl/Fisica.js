/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
import{nuevo,sigue,paso as vuela,rota}from'./Vuelo.js';
import{VT}from'./Datos.js';
import{MU1,GV,cuat}from'./Mundo.js';
const{sin,cos,PI,abs,min,max,hypot,atan2,exp,tan,sign,sqrt}=Math;
export const CL=(x,a,b)=>x<a?a:x>b?b:x,AN=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI;};
let RW=null,M=null;const V3={x:0,y:0,z:0},P3={x:0,y:0,z:0},v3=(x,y,z)=>{V3.x=x;V3.y=y;V3.z=z;return V3;},p3=(x,y,z)=>{P3.x=x;P3.y=y;P3.z=z;return P3;},NU={g:0,s:0,f:1};
export function anda(M,p,m,dt){if(p.rg)return;
  const g=p.gi||.36,al=p.alt||1.75,w=M.agua(p.x,p.z);let n=hypot(m.x,m.z);const ve=(p.nad?(m.c?3.4:2.1):p.aga?1.7:m.l?2.3:m.c?(p.co||6.9):(p.ca||3.7))*min(1,n);if(n>1e-3){m.x/=n;m.z/=n;}
  if(p.ev>0){p.ev-=dt;const c=cos(1.15),s=sin(1.15)*p.el,x=m.x;m.x=x*c+m.z*s;m.z=m.z*c-x*s;}
  const k=1-exp(-(p.aire?1.6:11)*dt);p.vx=(p.vx||0)+(m.x*ve-(p.vx||0))*k;p.vz=(p.vz||0)+(m.z*ve-(p.vz||0))*k;if(p.emp){if(performance.now()>p.emp.t)p.emp=null;else{p.vx=p.emp.x;p.vz=p.emp.z;}}p.vel=hypot(p.vx,p.vz);p.vy=p.vy||0;p.ulp=0;
  const h=p.piso=M.piso(p.x,p.y,p.z,.65),ho=w-1.25;let dy=-.06;const ag=w>h+1.3&&p.y<=ho+.35;
  if(ag){if(!p.nad&&p.vy<-5)p.cha=1;p.nad=1;p.aire=0;p.vy=0;dy=(ho-p.y)*min(1,dt*6);if(m.j&&M.piso(p.x+sin(p.yaw)*.8,p.y+1.6,p.z+cos(p.yaw)*.8,.4)>p.y+.7){p.y+=1.7;p.vy=3;p.nad=0;p.aire=1;p.x+=sin(p.yaw)*.8;p.z+=cos(p.yaw)*.8;}}
  else{p.nad=0;if(m.j&&!p.aire){p.vy=p.sal||5.6;p.aire=1;}if(p.aire){p.vy-=15*dt;dy=p.vy*dt;}}
  const c=RW.capsula(p,p.aga?1.15:al,g);let es=0;if(!p.aire&&!ag&&p.vel>.2){const q=(g+.08)/p.vel;es=M.piso(p.x+p.vx*q,c.y,p.z+p.vz*q,.48)-c.y;if(es>.07&&es<.5)dy=es+.02;else es=0;}const R=RW.mueveC(c,p.vx*dt,dy,p.vz*dt,p.v?3:27,p.aire&&p.vy>0||ag||es>0);p.x=c.x;p.z=c.z;p.choca=R.ch;
  if(R.ch&&dt>0){p.vx+=(R.x/dt-p.vx)*.5;p.vz+=(R.z/dt-p.vz)*.5;}if(R.v&&p.ia&&!(p.ev>0)){const o=R.v.v||R.v.g;p.ev=.7;p.el=(o.x-p.x)*m.z-(o.z-p.z)*m.x>0?-1:1;}
  if(p.nad){p.y=c.yv=c.y;return;}
  if(p.aire){if(R.g&&p.vy<=0){if(p.vy<-12.5)p.ulp=(-p.vy-11.5)*8;p.vy=0;p.aire=0;}else if(p.vy>0&&R.y<dy*.5)p.vy=0;}else if(!R.g&&!es&&M.piso(p.x,c.y,p.z,.4)<c.y-.5){p.aire=1;p.vy=0;}
  const q=p.aire?-1e9:M.piso(p.x,c.y,p.z,.4),y=abs(q-c.y)<.27?q:c.y;p.y+=p.aire||abs(y-p.y)>.8?y-p.y:(y-p.y)*min(1,dt*18);c.yv=p.y;
}
const AG={super:1.75,deportivo:1.6,electrico:1.5,bus:1,escolar:1,camion:.95,mudanza:.95,correo:1,van:1.15,suv:1.25},GR=9.8,UY={x:0,y:1,z:0},ft=a=>sin(1.45*Math.atan(9*a));
const rueda=(o,m,h)=>{
  const{v,T,F,vc,rb,f,u:U,a:w3}=o,mo=T.k==='m',s=mo?[cos(v.yaw),0,-sin(v.yaw)]:o.s,ta=T.k==='t',R=F.R,nr=R.length,ma=F.ma,yo=RW.J.yo?.ve===v&&v.oc[0]===RW.J.yo,g=v.roto?0:CL(m.g||0,-1,1);
  vc.updateVehicle(h,undefined,0xffff0001);let N=0;const S=v.su||(v.su=R.map(()=>0));for(let i=0;i<nr;i++){const c=vc.wheelIsInContact(i);o.n[i]=c?max(0,vc.wheelSuspensionForce(i)):0;N+=o.n[i];S[i]=F.L-(c?vc.wheelSuspensionLength(i):F.L+F.ha);}
  const u=v.vx*f[0]+v.vy*f[1]+v.vz*f[2],l=v.vx*s[0]+v.vy*s[1]+v.vz*s[2],w=mo?w3[1]:w3[0]*U[0]+w3[1]*U[1]+w3[2]*U[2],au=abs(u),sg=u<0?-1:1,ca=min(1.15,N/(ma*GV));
  v.s=(v.s||0)+(CL(m.s||0,-1,1)-(v.s||0))*min(1,h*(7-min(3.6,au*.08)));if((v.tc=(v.tc||0)-h)<0){v.tc=.25;const q=M.cal.calle(v.x,v.z);v.tie=!(q&&q.d<2.6);}
  v.v=u;v.w=w;v.aire=N?0:1;let ax=0;
  if(U[1]<.45&&hypot(v.vx,v.vy,v.vz)<4)v.vu=(v.vu||0)+h;else if(yo&&m.g&&hypot(v.vx,v.vy,v.vz)<.35&&o.n.some(x=>!x))v.vu=(v.vu||0)+h*.4;else if(U[1]>.7)v.vu=0;
  if(v.en>0){v.en-=h;const q=RW.hacia(o,cuat(v.yaw,0,0),h,min(1,h*7));rb.setAngvel(v3(CL(q[0],-4,4),CL(q[1],-4,4),CL(q[2],-4,4)),true);if(v.en>1.25&&v.vy<2.4||U[1]<.3&&v.vy<1)rb.setLinvel(v3(v.vx+f[0]*m.g*h*9,U[1]<.3&&v.en<=1.25?1:2.4,v.vz+f[2]*m.g*h*9),true);if(U[1]>.97&&v.en<1.2)v.en=0;}
  else if(v.vu>.7&&!v.roto&&v.oc[0]&&(yo?m.g||m.s||m.f:v.vu>2.5)){v.en=1.6;v.vu=0;}
  if(N){
    const vm=(yo&&T.k==='c'?min(36,T.v*.72):T.v)*(v.tie&&!ta?.72:1)*(v.hp<T.hp*.25?.7:1),A=yo&&T.k==='c'?min(T.ac*.82,6.2+T.ac*.22):T.ac,mu=(mo?1.35:AG[v.t]||1.35)*(v.tie&&!ta?.66:1)*(1-.28*(M.u?.uMo.value||0))*GR,fr=g<0&&u>.6||g>0&&u<-.5,q=(x)=>sg*min(au/h,x);
    if(v.roto)ax=-q(mu*.6);else if(fr)ax=-q(mu*.95*abs(g));else if(g>0)ax=min(mu*.8,A*(1+.35*max(0,1-u/14))*max(0,1-(u/vm)**2))*g;else if(g<0)ax=T.ac*.7*max(0,1-(u/9)**2)*g;else ax=-q(au<.7?mu*.7:1.1+au*.045);
    if(u>vm)ax-=(u-vm)*1.2;if(m.f)ax-=q(mu*.42);if(m.q)ax-=q(mu*1.1);
    const zf=R[0][2],zr=R[nr-1][2],ba=zf-zr,am=.62/(1+au*au/(mo?260:420));let di=ta?0:am*v.s;
    if(!ta&&!mo&&au>3.5&&!m.f){const e=CL(atan2(l+zf*w,au),-.55,.55)*sg;di=CL(di-CL(atan2(l,au),-.5,.5)*(abs(m.s||0)>.2&&m.s*l>0?0:.5),e-.15,e+.15);}
    if(mo&&au>3){const q=mu*.95*ba/(u*u);di=CL(di,-q,q);}
    const ce=CL(g*(fr?.25:A/mu),-.6,.6),rt=m.f?.42:sqrt(1-ce*ce)*1.13,cd=cos(di*sg),sd=sin(di*sg),my=F.cy,pl=mo?1:.3;
    for(let i=0;i<nr;i++){const n=o.n[i];if(!n)continue;const z=R[i][2],de=z>0&&!ta,la=l+(ta?0:w*z),k=ma/nr,pe=n/N*ca,c=vc.wheelContactPoint(i);let fy;
      if(ta)fy=-CL(la*k*min(1,h*9)/h,-mu*n/GV*.75,mu*n/GV*.75);else{const al=de?la*cd-abs(u)*sd:la,fm=mu*n/GV*(de?1:rt);fy=-sign(al)*min(abs(fm*(mo?min(1,abs(al)*7):ft(atan2(la,max(au,.01))-(de?di*sg:0)))),abs(al)*k*(mo?.7:.62)/h);}
      const fx=ma*ax*pe-(de?sd*fy:0),cx=de?fy*cd:fy,nn=vc.wheelContactNormal(i)||UY,j=s[0]*nn.x+s[1]*nn.y+s[2]*nn.z,e=1/sqrt(max(.2,1-j*j)),B=[f[0]*fx+(s[0]-nn.x*j)*e*cx,f[1]*fx+(s[1]-nn.y*j)*e*cx,f[2]*fx+(s[2]-nn.z*j)*e*cx];
      rb.applyImpulseAtPoint(v3(B[0]*h,B[1]*h,B[2]*h),p3(c.x+U[0]*my*pl,c.y+U[1]*my*pl,c.z+U[2]*my*pl),true);}
    const q3=rb.angvel(),wu=mo?q3.y:q3.x*U[0]+q3.y*U[1]+q3.z*U[2];let t=0;if(ta)t=((abs(g)<.1&&au<.3&&!m.s?0:v.s*1.15*(u<-1?-1:1))-wu)*min(1,h*8)*min(1,ca);else t=-wu*(au<2&&!mo?min(1,h*3):CL(au*.05-.2,.2,1.1)*h);
    if(mo){const co=v.oc[0]&&!v.oc[0].muerto&&!v.roto,ob=co?-CL(atan2(w*u,9.8)*.8,-.6,.6):!v.cd&&au<1.5?.2:null,wf=q3.x*f[0]+q3.y*f[1]+q3.z*f[2];if(co)v.cd=0;if(ob!=null){const e=CL((v.ro-ob)*(co?9:4),-5,5)-wf,ws=q3.x*s[0]+q3.z*s[2];q3.x+=f[0]*e-s[0]*ws*h*3;q3.z+=f[2]*e-s[2]*ws*h*3;}else v.cd=1;}
    if(mo)q3.y+=t;else{q3.x+=U[0]*t;q3.y+=U[1]*t;q3.z+=U[2]*t;}rb.setAngvel(q3,true);
    v.der=abs(l)>2.2&&au>4||m.f&&au>6||m.q&&au>9;v.acl=ax;
  }else{v.der=0;v.acl=0;if(v.oc[0]&&!v.roto&&U[1]>.2){const q=rb.angvel(),k=exp(-h*(mo?3:1.2));q.x*=k;q.z*=k;if(mo){const c=v.ro*5,wf=q.x*f[0]+q.z*f[2];q.x+=f[0]*(c-wf)*h*8;q.z+=f[2]*(c-wf)*h*8;}rb.setAngvel(q,true);}}
  const wa=M.agua(v.x,v.z);v.hun=wa>v.y+T.d[1]*.62;if(wa>v.y){const p=rb.linvel(),k=exp(-h*1.8);rb.setLinvel(v3(p.x*k,p.y*k+GV*.35*h,p.z*k),true);}
};
const barco=(o,m,h)=>{
  const{v,T,F,rb,f,s,u:U}=o,L=T.d[2]*.44,W=T.d[0]*.45,wa=M.agua(v.x,v.z),en=wa>-1e5&&v.y<wa+.6,V=rb.linvel(),q=rb.angvel(),ma=F.ma,tu=m.t&&(v.fu??100)>1&&m.g>0&&!v.roto;
  v.fu=tu?v.fu-20*h:min(100,(v.fu??100)+4*h);let u=V.x*f[0]+V.z*f[2];v.s=m.s||0;v.piso=wa;
  if(en){const g=v.roto?0:m.g||0,ob=g>0?(tu?T.v:T.v*.58)*g:g<0?5.5*g:0,k=1-exp(-(tu?1.5:g>0?.95:g<0?1.7:.45)*h),l=V.x*s[0]+V.z*s[2],du=(ob-u)*k,dl=-l*(1-exp(-3*h));u+=du;V.x+=f[0]*du+s[0]*dl;V.z+=f[2]*du+s[2]*dl;
    const w=v.s*(.3+1.05*min(1,abs(u)/6))*(u<-.6?-1:1)*(v.t==='lancha'?1:.7);q.y+=(w-q.y)*(1-exp(-4.5*h));v.w=q.y;const k1=exp(-2.2*h);q.x*=k1;q.z*=k1;rb.setLinvel(V,true);rb.setAngvel(q,true);
    const hu=v.roto?min(6,(performance.now()-v.roto)/900):0,t=.055*CL(u/12,0,1.8)*L,r=v.w*.2*W;
    for(const[a,b]of[[L*.85,W],[L*.85,-W],[-L*.85,W],[-L*.85,-W]]){const x=f[0]*a+s[0]*b,y=f[1]*a+s[1]*b,z=f[2]*a+s[2]*b,d=M.agua(v.x+x,v.z+z);if(d<-1e5)continue;const e=d-hu+sign(a)*t+sign(b)*r-v.y-y,vy=V.y+q.z*x-q.x*z;if(e<-.35)continue;const p=o.lp,j=ma*.25*h*max(0,GV+42*e-7*vy);rb.applyImpulseAtPoint(v3(0,j,0),p3(p.x+x,p.y+y,p.z+z),true);}}
  else{v.w=q.y;if(!v.aire&&!v.roto&&m.g&&v.y>wa+.6&&abs(u)<3){V.x+=f[0]*m.g*4*h;V.z+=f[2]*m.g*4*h;rb.setLinvel(V,true);}}
  v.v=u;if(U[1]<.3){const e=RW.hacia(o,cuat(v.yaw,0,0),h,min(1,h*3));rb.setAngvel(v3(e[0],e[1],e[2]),true);}
};
const heli=(o,m,h)=>{
  const{v,T,rb}=o,on=m.on&&!v.roto;v.mo=(v.mo||0)+((on?1:0)-(v.mo||0))*min(1,h*(on?.9:.35));const k=CL((v.mo-.75)*5,0,1),V=rb.linvel(),pi=v.piso=M.piso(v.x,v.y,v.z,1.2),ti=v.y<=pi+.12,wa=M.agua(v.x,v.z);
  const s=sin(v.yaw),c=cos(v.yaw),y=ti?0:m.y||0,x=ti?0:m.x||0;v.v=V.x*s+V.z*c;v.hun=0;
  if(v.roto){V.y-=13*h;if(v.y<wa){V.x*=.97;V.z*=.97;V.y*=.96;}rb.setLinvel(V,true);return;}
  v.w=(v.w||0)+((ti?0:(m.s||0)*1.5)*k-(v.w||0))*min(1,h*4);const e=min(1,h*2.4);o.pi=(o.pi??v.pi)+(-y*.42*k-(o.pi??v.pi))*e;o.ro=(o.ro??v.ro)+(-(x*.4+(m.s||0)*.18*min(1,abs(v.v)/20))*k-(o.ro??v.ro))*e;
  const d=exp(-h*(ti?6:.3));V.x=V.x*d+(s*y*T.v*.33+c*x*11)*k*h;V.z=V.z*d+(c*y*T.v*.33-s*x*11)*k*h;const vy=on?(m.u||0)*(m.u>0?12:14):0;V.y+=k>.3&&on?(vy-V.y)*min(1,h*2.2)*k:-7*h;if(v.y>1600)V.y=min(0,V.y);
  if(v.y<wa-.3){v.hun=1;V.y=max(V.y,-1);V.y+=9*h;V.x*=.97;V.z*=.97;}rb.setLinvel(V,true);
  if(k<.3){o.pi=o.ro=null;return;}const q=RW.hacia(o,cuat(v.yaw+v.w*h,o.pi,o.ro),h,min(1,h*10));rb.setAngvel(v3(CL(q[0],-3,3),CL(q[1],-3,3)+v.w*(1-min(1,h*10)),CL(q[2],-3,3)),true);
};
const avion=(o,m,h)=>{
  const{v,T,rb,f,u:U}=o,kv=T.kv,V=rb.linvel();
  if(v.roto){if(v.q){v.o=null;v.q=null;}V.y-=GV*h;v.v=0;if(v.y<M.agua(v.x,v.z)){V.x*=.96;V.y*=.95;V.z*=.96;}rb.setLinvel(V,true);return;}
  if(!v.o){const wa=M.agua(v.x,v.z);v.piso=M.piso(v.x,v.y,v.z,.9);let u=V.x*f[0]+V.y*f[1]+V.z*f[2];let to=0;o.vc.updateVehicle(h,undefined,0xffff0001);for(let i=0;i<3;i++)to+=o.vc.wheelIsInContact(i)?1:0;v.aire=!to;V.y=rb.linvel().y;v.hun=wa>v.y+2;v.s=m.s||0;v.mo=CL(u/60+(m.g>0?.4:.15),0,1);v.q=null;V.y-=GV*h;v.v=u;
    if(!v.aire){let n=u+((m.g>0?17*m.g*(kv<1?.8:1):0)-(m.g<0?24:1.2)*sign(u)*(abs(u)>.2))*h;if(m.g<0&&n<.4)n=max(-4,n-6*h);if(m.f&&!m.g&&abs(n)<1)n=0;const w=v.w=v.s*CL(abs(n)/4,0,1)*.7/(1+abs(n)/38)*sign(n||1),l=V.x*o.s[0]+V.z*o.s[2],k=1-exp(-6*h),q=rb.angvel();V.x+=f[0]*(n-u)-o.s[0]*l*k;V.y+=f[1]*(n-u);V.z+=f[2]*(n-u)-o.s[2]*l*k;q.y+=(w-q.y)*min(1,h*12);rb.setAngvel(q,true);u=v.v=n;}
    rb.setLinvel(V,true);const vd=kv<1?52:78,D=m.D;if(u>vd&&(D&&D[1]>-.06||u>vd*1.35)){v.o=nuevo(v.x,v.y+.4,v.z,v.yaw,u/kv);v.o.v[1]=7;const a=-.09;v.o.q=[sin(a/2)*cos(v.yaw/2),cos(a/2)*sin(v.yaw/2),-sin(a/2)*sin(v.yaw/2),cos(a/2)*cos(v.yaw/2)];v.o.mo=1;v.te=1.6;rb.setLinvel(v3(V.x,7*kv,V.z),true);}return;}
  const O=v.o,D=m.D,e=v.e||(v.e={x:0,y:0,z:0}),q=o.q;O.p[0]=v.x;O.p[1]=v.y;O.p[2]=v.z;O.v[0]=V.x/kv;O.v[1]=V.y/kv;O.v[2]=V.z/kv;if(!(v.te>1.5))O.q=[q.x,q.y,q.z,q.w];
  if(D)sigue(O,D,e);else e.x=e.y=e.z=0;e.t=m.t||m.g>.5||v.te>0;e.f=m.g<-.3;e.a=!D;if(m.x)e.x=CL(e.x*(1-abs(m.x))-m.x,-1,1);v.te-=h;if(v.te>0)e.y=max(e.y,.35);vuela(O,e,h);const g=RW.hacia(o,{x:O.q[0],y:O.q[1],z:O.q[2],w:O.q[3]},h);rb.setAngvel(v3(g[0],g[1],g[2]),true);rb.setLinvel(v3(O.v[0]*kv,O.v[1]*kv,O.v[2]*kv),true);v.q=O.q;v.v=O.V*kv;v.mo=O.mo;v.w=0;
  const pi=v.piso=max(M.piso(v.x,v.y,v.z,2.5),-1e8);if(M.agua(v.x,v.z)>v.y&&M.agua(v.x,v.z)>pi)v.im=99;else if(v.y<pi+.4&&v.te<0){if(U[1]>.86&&v.vy>-13&&f[1]>-.16){v.o=v.q=null;v.im=v.vy<-8?6:0;}else v.im=99;}
};
const FU={c:rueda,m:rueda,t:rueda,b:barco,h:heli,a:avion};
const fuerza=(o,h)=>{o.lp=o.rb.translation();FU[o.T.k](o,o.ct||NU,h);};
const riel=(v,dt)=>{const T=VT[v.t],m=v.ct;if(!/[cmt]/.test(T.k)||v.roto)return;const u=v.v||0;v.v=u+(m.g>0?T.ac*max(0,1-(u/T.v)**2)*m.g:m.g<0?(u>0?9:3)*m.g:-min(1,abs(u))*sign(u)*2)*dt;if(m.q||m.f)v.v*=exp(-3*dt);v.s=m.s||0;v.w=T.k==='t'?v.s*1.15:v.v*tan(.62/(1+u*u/420)*v.s)/(T.d[2]*.58);v.yaw=AN(v.yaw+v.w*dt);v.vx=sin(v.yaw)*v.v;v.vz=cos(v.yaw)*v.v;v.vy=0;v.x+=v.vx*dt;v.z+=v.vz*dt;if((v.rk=(v.rk||0)+1)%3===0)v.y=M.piso(v.x,v.y,v.z,1.2);v.pi=v.ro=0;v.im=0;};
export async function FI1(J,w){M=J.M;RW=J.RW=M.RW=await MU1(M,w);RW.J=J;RW.sim=dt=>RW.paso(dt,J.V,J.yo,fuerza,riel);return RW;}
export const mueve=(M,v,m,dt,D)=>{const k=VT[v.t].k;if(k==='r'||k==='d'){const o=v.pp||(v.pp={v});Object.assign(o,{x:v.x,y:v.y,z:v.z,yaw:v.yaw,gi:k==='d'?2:.9,alt:k==='d'?5:2.7,ca:k==='d'?7:3.4,co:k==='d'?15:8,sal:k==='d'?9:8.5});const s=sin(v.yaw),c=cos(v.yaw);anda(M,o,v.roto?{x:0,z:0}:{x:s*max(-.4,m.g),z:c*max(-.4,m.g),c:m.t,j:m.j},dt);v.w=(m.s||0)*2.1;if(!v.roto)v.yaw=AN(v.yaw+v.w*dt);v.x=o.x;v.y=o.y;v.z=o.z;v.piso=o.piso;v.vel=o.vel;v.v=o.vel;v.vx=o.vx;v.vz=o.vz;v.im=0;v.hun=0;v.pi=v.ro=0;}else{const c=v.ct=v.cc||(v.cc={});c.g=m.g||0;c.s=m.s||0;c.f=m.f;c.q=m.q;c.t=m.t;c.on=m.on;c.x=m.x;c.y=m.y;c.u=m.u;c.D=D;}};
export const asiento=(v,i)=>{const a=VT[v.t].a[i]||VT[v.t].a[0],s=sin(v.yaw),c=cos(v.yaw);if(v.q){const r=rota(v.q,...a);return[v.x+r[0],v.y+r[1],v.z+r[2]];}const p=-(v.pi||0),r=-(v.ro||0),X=a[0]*cos(r)-a[1]*sin(r),Y0=a[0]*sin(r)+a[1]*cos(r),Y=Y0*cos(p)-a[2]*sin(p),Z=Y0*sin(p)+a[2]*cos(p);return[v.x+X*c+Z*s,v.y+Y,v.z+Z*c-X*s];};
