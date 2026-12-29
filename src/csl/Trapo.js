/*! GrandAnadie - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
const{hypot}=Math;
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
    for(const[i,k]of[[6,5],[9,8],[12,11],[15,14]]){U[i].copy(U[k]);}
  }
}
