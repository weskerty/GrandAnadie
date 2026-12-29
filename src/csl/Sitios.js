/*! Ciudad Sin Ley - Copyright (c) 2026 Weskerty - LaWiskaPY - MIT */
const{hypot,abs,atan2,PI}=Math;
const TB=[
  ['hogar','o','🏠','Tu casa',-376,-3828],['hogar2','o','🏠','Tu casa',30,-60],
  ['arma0','a','🔫','Tienda de armas',-640,-4840],['arma1','a','🔫','Tienda de armas',60,150],['arma2','a','🔫','Tienda de armas',-900,-7800],['arma3','a','🔫','Tienda de armas',300,-2300],['arma4','a','🔫','Tienda de armas',-500,1500],
  ['taller0','t','🔧','Taller',-1050,-4700],['taller1','t','🔧','Taller',-300,-500],['taller2','t','🔧','Taller',250,-6900],['taller3','t','🔧','Taller',-1300,-10500],
  ['hosp0','h','🏥','Hospital',250,-4500],['hosp1','h','🏥','Hospital',-150,-1500],['hosp2','h','🏥','Hospital',-250,-8300],['hosp3','h','🏥','Hospital',-500,1900],
  ['com0','c','🍔','Comida',-560,-5060],['com1','c','🍔','Comida',150,-100],['com2','c','🍔','Comida',-820,-3900],['com3','c','🍔','Comida',-1050,-7000],['com4','c','🍔','Comida',400,900],
  ['banco0','b','🏦','Banco',-250,-4750],['banco1','b','🏦','Banco',-300,2100],['banco2','b','🏦','Banco',100,-2600],
  ['comis0','p','🚔','Comisaria',-120,-5000],['comis1','p','🚔','Comisaria',-350,250],['comis2','p','🚔','Comisaria',-900,-3300],['comis3','p','🚔','Comisaria',-1100,-8900]];
export async function SI1(w,M){
  const K=M.cal,L=[],U=new Set(),libre=(x,z)=>{const q={x,z};return!M.empuja(q,M.suelo(x,z),2,.8);};
  const pone=(x,z,lej)=>{let m=null,d=1e9;for(let i=0;i<K.NX.length;i++){const e=hypot(K.NX[i]-x,K.NZ[i]-z);if(e>400)continue;for(const a of K.AD[i]){if(a.b<i||a.L<45)continue;const cx=(K.NX[i]+K.NX[a.b])/2,cz=(K.NZ[i]+K.NZ[a.b])/2,c=hypot(cx-x,cz-z);if(c>=d)continue;const dx=(K.NX[a.b]-K.NX[i])/a.L,dz=(K.NZ[a.b]-K.NZ[i])/a.L;for(const s of[1,-1]){const o=a.w/2+lej,X=cx-dz*o*s,Z=cz+dx*o*s,k=(X|0)+','+(Z|0);if(U.has(k)||!libre(X,Z))continue;d=c;m={x:X,z:Z,k,yaw:atan2(dx,dz),cx,cz,w:a.w};break;}}}if(m)U.add(m.k);return m;};
  for(const[id,k,ic,n,x,z]of TB){const p=pone(x,z,2.3);if(p)L.push({id,k,ic,n,x:p.x,z:p.z,y:M.suelo(p.x,p.z),yaw:p.yaw,p});}
  const sitio=id=>{const l=L.find(l=>l.id===id)||L[0];return[l.x,l.y,l.z,l.yaw];},cerca=(k,x,z)=>L.filter(l=>l.k===k).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0].id;
  const FI=[],f=(t,x,z,yaw,o)=>FI.push({t,x,z,yaw,...o});
  for(const l of L){const s=Math.sin(l.yaw),c=Math.cos(l.yaw),b=(d,o=0)=>[l.x+s*d+(l.p.cx-l.x)/(l.p.w/2+2.3)*o,l.z+c*d+(l.p.cz-l.z)/(l.p.w/2+2.3)*o];if(l.k==='p'){let q=b(9,3.4);f('patrulla',...q,l.yaw,{pol:1});q=b(-9,3.4);f('patrulla',...q,l.yaw,{pol:1});q=b(15,3.2);f('motopol',...q,l.yaw,{pol:1});q=b(4,0);f('jefe',...q,l.yaw,{pol:1});}
    if(l.k==='t'){let q=b(11,3.4);f(l.id==='taller0'?'super':'camioneta',...q,l.yaw,{});q=b(-10,3.2);f('moto',...q,l.yaw,{});}if(l.k==='o'){const q=b(8,3.2);f('moto',...q,l.yaw,{});}}
  const orilla=(x,z)=>{for(let r=0;r<900;r+=14)for(let a=0;a<2*PI;a+=PI/12){const X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(M.tierra(X,Z))continue;let ok=1;for(let b=0;b<8;b++)if(M.tierra(X+Math.sin(b*PI/4)*18,Z+Math.cos(b*PI/4)*18))ok=0;if(ok)return[X,Z];}};
  for(const[i,x,z]of[[0,-2650,-4860],[1,1100,-3600],[2,-900,3300],[3,-2700,-9500],[4,1500,900]]){const o=orilla(x,z);if(!o)continue;f('lancha',o[0],o[1],0,{});if(i<2){const q=orilla(o[0],o[1]-60);if(q)f(i?'submarino':'yate',q[0],q[1],0,{});}L.push({id:'muelle'+i,k:'m',ic:'⛵',n:'Lanchas',x:o[0],z:o[1],y:0,yaw:0,p:{cx:o[0],cz:o[1],w:0}});}
  const base=[-1130,-5830];for(let i=0;i<3;i++)f('f16',base[0]-45+i*26,base[1]+60,PI,{mil:1});f('bombardero',base[0]+40,base[1]+60,PI,{mil:1});for(let i=0;i<2;i++)f('helicoptero',base[0]-50+i*30,base[1]+95,PI,{mil:1});f('blindado',base[0]+25,base[1]+95,PI,{mil:1});f('blindado',base[0]+40,base[1]+95,PI,{mil:1});
  const MON=[];for(let i=0;i<30;i++){const n=(i*2654435761>>>0)%K.NX.length,p=pone(K.NX[n],K.NZ[n],1.6);if(p)MON.push([p.x,p.z]);}
  return{L,FI,MON,base,sitio,cerca,pone};
}
