/*! Pasos: tabla y muestreo de Manhattan (patch.gg/games/blendi/manhattan), MIT, Copyright (c) 2026 Blendi. Movimiento original: 100STYLE de Ian Mason, CC BY 4.0, https://www.ianxmason.com/100style/ */
const TB=[[[0,155,-284,0,0,25,-13,0,0],[0,0,0,-93,-63,0,0,-3,-3],[0,423,550,0,0,38,22,0,0],[0,-70,5,0,0,112,-21,0,0],[0,-341,477,0,0,27,-67,0,0],[0,251,133,0,0,2,31,0,0],[1,0,0,117,-191,0,0,6,-10],[-2,0,0,1,-81,0,0,-34,30],[-293,918,-432,-54,144,-23,1,-22,14],[961,-427,-15,-5,-65,27,-33,9,-2],[-1384,1616,-643,-226,608,-34,-49,-94,-3],[979,-289,-117,-32,42,22,-48,-8,-1],[-1002,1899,-769,-317,777,-42,-41,-128,-43],[-252,2269,444,304,-537,21,-75,-9,-67],[1564,-156,-551,-205,177,151,51,37,-68],[1723,-3084,-3306,-2415,2513,816,826,-255,32],[3872,-987,-3458,-2332,1517,215,965,148,198]],[[0,-18,-207,0,0,4,-7,0,0],[0,0,0,-74,-143,0,0,-1,-11],[0,1145,434,0,0,-6,63,0,0],[0,340,-484,0,0,199,-53,0,0],[0,-363,-19,0,0,-95,214,0,0],[0,267,710,0,0,-72,102,0,0],[0,0,0,-306,84,0,0,-250,30],[0,0,0,-527,340,0,0,-176,13],[3035,2426,-750,446,60,177,-50,-348,109],[2894,-573,-522,509,50,16,-61,-88,0],[-2025,9402,-1856,-1342,841,-5,188,-74,61],[-455,4228,-485,-1093,234,-107,90,78,17],[-4263,10372,-1892,-1843,746,50,252,-137,136],[-5,2119,205,165,-417,-37,-13,53,-31],[1658,-312,-520,5,172,74,-57,5,-41],[2847,-4858,-3658,-898,3180,404,-81,-92,436],[6006,-1737,-2658,-1658,1735,-415,450,52,90]],[[0,16,-175,0,0,9,1,0,0],[0,0,0,244,-193,0,0,12,-9],[0,210,-629,0,0,252,-42,0,0],[0,-40,130,0,0,53,77,0,0],[0,-908,-502,0,0,232,-67,0,0],[0,-78,819,0,0,-157,56,0,0],[0,0,0,-126,-10,0,0,-121,18],[0,0,0,-258,244,0,0,-146,73],[3141,1876,-524,78,159,1,122,-156,67],[2689,-621,-714,18,212,7,-145,-28,8],[-12386,1908,-1344,-231,552,117,-82,-91,-53],[-3989,1537,278,-260,-121,15,143,68,-52],[-13837,2408,-2293,-562,548,261,-151,-120,-93],[-430,1949,351,324,-314,45,-13,79,-56],[1819,-380,-596,17,148,84,-21,19,-26],[3816,-4452,-3914,-618,2047,76,-3,-187,163],[7402,-1676,-2451,-2478,1203,-488,150,-120,34]]];
const{sin,cos,acos,atan2,hypot,min,max,PI}=Math,N=128,C=17,CI=TB.map(l=>{const o=new Float32Array((N+1)*C);for(let j=0;j<=N;j++)for(let c=0;c<C;c++){let x=l[c][0];for(let q=1;q<=4;q++)x+=l[c][2*q-1]*cos(q*j*2*PI/N)+l[c][2*q]*sin(q*j*2*PI/N);o[j*C+c]=x/1e4;}return o;});
const mz=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
export const largo=v=>mz(1+.3*v,.95+.5*v,sm(2.1,3.2,v));
export function paso(f,v,o){
  const r=sm(2.1,3.2,v),e=min(.42,max(.04,.1+.28*(v-1)));
  for(let l=0;l<2;l++){let g=(f+l*.5)%1*N;const j=g|0,u=g-j;for(let c=l?8:0;c<C;c++){const q=j*C+c,m=t=>mz(CI[t][q],CI[t][q+C],u);o[l?c+9:c]=r>=1?m(2):mz(mz(m(0),m(1),e),r?m(2):0,r);}}
  o.r=r;return o;
}
export function pierna(R,i,j,y,z,pi,gi,s,ab=0){
  const A=j[i][1]-j[i+1][1],B=j[i+1][1]-j[i+2][1],D=min((A+B)*.998,max(.12,hypot(y,z))),a=atan2(-z,y)-acos(min(1,max(-1,(A*A+D*D-B*B)/(2*A*D)))),k=PI-acos(min(1,max(-1,(A*A+B*B-D*D)/(2*A*B))));
  R[i][0]=a;R[i][1]=gi;R[i][2]=ab*s;R[i+1][0]=k;R[i+1][1]=0;R[i+1][2]=0;R[i+2][0]=min(1.1,max(-.8,pi-a-k));R[i+2][1]=0;R[i+2][2]=0;
}
const PU=[10,13,4,7,0,5,8,6,9,11,14,12,15],HU=[[2,5,.05,2.4],[5,7,.045,2],[3,6,.05,2.4],[6,8,.045,2],[0,9,.075,8],[9,11,.055,4.5],[1,10,.075,8],[10,12,.055,4.5]],VI=[],TO=[0,0,0];
export class Trapo{
  constructor(it,U,g,vx,vy,vz,T,W){this.T=T;this.it=it;this.W=W;const j=it.j,a=new T.Vector3(),q=this.k=new T.Quaternion(),Y=new T.Vector3(0,1,0);this.b=PU.map((i,n)=>n===4?[0,j[3][1]+(it.d[1]-j[3][1])*.62,j[3][2]]:j[i]);const p=this.p=this.b.map((b,n)=>{a.set(...b).applyMatrix4(U[n===4?3:PU[n]]).applyMatrix4(g);return{x:a.x,y:a.y,z:a.z};});
    this.t=0;this.q=0;this.M=Array.from({length:4},()=>new T.Matrix4());this.v=Array.from({length:8},()=>new T.Vector3());
    const m=this.base(new T.Matrix4(),p[0],p[1],p[2],p[3],[0,0,0]),c=new T.Vector3(),R=()=>(Math.random()-.5)*1.6,y0=g.elements[13],V=y=>[vx*(.55+(y-y0)*.4)+R(),vy,vz*(.55+(y-y0)*.4)+R()],lo=(n,o,k)=>[a.set(p[n].x-o.x,p[n].y-o.y,p[n].z-o.z).applyQuaternion(k.clone().invert()).x,a.y,a.z];
    for(const i of[0,1,2,3])c.add(a.copy(p[i]));c.multiplyScalar(.25);q.setFromRotationMatrix(m);const L=hypot((p[2].x+p[3].x-p[0].x-p[1].x)/2,(p[2].y+p[3].y-p[0].y-p[1].y)/2,(p[2].z+p[3].z-p[0].z-p[1].z)/2),H=[W.hueso(c.x,c.y,c.z,q,[.13,L/2+.06,.095],34,V(c.y))],Z=this.Z=[];
    for(const i of[0,1,2,3])Z[i]=[H[0],lo(i,c,q)];Z[4]=[H[0],lo(4,c,q)];W.bola(H[0],Z[4][1],.11,5);
    HU.forEach(([i,j,r,ma],e)=>{const A=p[i],B=p[j],d=new T.Vector3(B.x-A.x,B.y-A.y,B.z-A.z),L=d.length()||.1,k=new T.Quaternion().setFromUnitVectors(Y,d.divideScalar(L)),b=W.hueso((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,k,[Math.max(.02,L/2-r),r],ma,V((A.y+B.y)/2)),f=e%2?H[e]:H[0];H.push(b);Z[j]=[b,[0,L/2,0]];W.une(f,b,e%2?[0,Math.hypot(p[HU[e-1][0]].x-A.x,p[HU[e-1][0]].y-A.y,p[HU[e-1][0]].z-A.z)/2,0]:Z[i][1],[0,-L/2,0]);});
    this.H=H;W.TS.add(this);VI.push(this);if(VI.length>8)VI[0].fin();}
  suelo(f){f(this.p[0].x,this.p[0].z,1.6);}
  fin(){if(!this.H)return;this.H.forEach(b=>this.W.quitaH(b));this.H=null;this.W.TS.delete(this);const i=VI.indexOf(this);if(i>=0)VI.splice(i,1);}
  paso(dt){if(!this.H)return 0;this.t+=dt;this.Z.forEach(([b,l],i)=>{const o=this.W.punto(b,l,TO),p=this.p[i];p.x=o[0];p.y=o[1];p.z=o[2];});if(this.H[0].isSleeping()||this.t>9)this.fin();return 1;}
  base(m,a,b,c,d,j){const[x,y,z,w]=this.v;y.set((c.x+d.x-a.x-b.x)/2,(c.y+d.y-a.y-b.y)/2,(c.z+d.z-a.z-b.z)/2).normalize();x.set(a.x-b.x+c.x-d.x,a.y-b.y+c.y-d.y,a.z-b.z+c.z-d.z);z.crossVectors(x,y).normalize();x.crossVectors(y,z);m.makeBasis(x,y,z);w.set(...j).applyMatrix4(m);return m;}
  pon(U,g){
    const p=this.p,b=this.b,v=this.v,o=v[4],m=this.M[0],G=g.position,fija=(D,bi,P)=>{o.set(bi[0],bi[1],bi[2]).applyMatrix4(D);const e=D.elements;e[12]=P.x-G.x-o.x;e[13]=P.y-G.y-o.y;e[14]=P.z-G.z-o.z;};
    const me=(a,c)=>({x:(a.x+c.x)/2,y:(a.y+c.y)/2,z:(a.z+c.z)/2}),mb=(a,c)=>[(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2];
    this.base(m,p[0],p[1],p[2],p[3],b[0]);const h=me(p[0],p[1]),s=me(p[2],p[3]);for(const i of[0,1,16]){U[i].copy(m);fija(U[i],mb(b[0],b[1]),h);}U[2].copy(m);fija(U[2],mb(b[2],b[3]),s);
    const gi=(i,a,c,P)=>{const A=v[5].set(b[c][0]-b[a][0],b[c][1]-b[a][1],b[c][2]-b[a][2]).transformDirection(P),B=v[6].set(p[c].x-p[a].x,p[c].y-p[a].y,p[c].z-p[a].z).normalize();U[i].makeRotationFromQuaternion(this.k.setFromUnitVectors(A,B)).multiply(this.M[1].extractRotation(P));fija(U[i],b[a],p[a]);};
    const n=this.it.j[3];{const A=v[5].set(b[4][0]-n[0],b[4][1]-n[1],b[4][2]-n[2]).transformDirection(U[2]),N=v[7].set(...n).applyMatrix4(U[2]),B=v[6].set(p[4].x-G.x-N.x,p[4].y-G.y-N.y,p[4].z-G.z-N.z).normalize();U[3].makeRotationFromQuaternion(this.k.setFromUnitVectors(A,B)).multiply(this.M[1].extractRotation(U[2]));fija(U[3],n,{x:N.x+G.x,y:N.y+G.y,z:N.z+G.z});}
    gi(4,2,5,U[2]);gi(5,5,7,U[4]);gi(7,3,6,U[2]);gi(8,6,8,U[7]);gi(10,0,9,U[0]);gi(11,9,11,U[10]);gi(13,1,10,U[0]);gi(14,10,12,U[13]);
    for(const[i,k,q]of[[6,5,7],[9,8,8],[12,11,11],[15,14,12]]){U[i].copy(U[k]);}
  }
}
