'use strict'
const fs=require('fs'),z=require('zlib'),path=require('path')
const D=path.join(__dirname,'../csl/'),EN=new Set(['flota','vecinos']),JU={yate:'lancha'},MO={}
for(const f of process.argv.slice(2)){
  const n=path.basename(f,'.bin'),b=z.gunzipSync(fs.readFileSync(f)),l=b.readUInt32LE(0),j=JSON.parse(b.subarray(4,4+l)),o=4+l,G={}
  const M=MO[n]={},I=(m,u)=>{const{p,...r}=j.it[m];M[m]={u,...r}}
  if(EN.has(n)){fs.copyFileSync(f,D+n+'.bin');for(const m in j.it)I(m,n);continue}
  for(const m in j.it)(G[n+'-'+(JU[m]||m)]??=[]).push(m)
  for(const u in G){
    const B=[],it={},ca=new Set();let t=0
    const pon=(a,k)=>{const i=t;B.push(a);t+=a.length;while(k&&t%4){B.push(Buffer.alloc(1));t++;}return i}
    const cada=f=>{for(const m of G[u])for(const p in j.it[m].p)j.it[m].p[p].L.forEach((q,i)=>f(q,m,p,i))}
    cada(q=>{const k=q.xn||2;for(let i=0;i<q.c;i++){const c=b[o+q.x+i*k];if(c)ca.add(c)}})
    const C=[...ca].sort((a,b)=>a-b),N=new Map(C.map((c,i)=>[c,i+1]))
    for(const m of G[u])it[m]=structuredClone(j.it[m])
    cada((q,m,p,i)=>{
      const r=it[m].p[p].L[i],k=q.xn||2,c=(a,n)=>Buffer.from(b.subarray(o+a,o+a+n)),x=c(q.x,q.c*k)
      for(let i=0;i<q.c;i++)if(x[i*k])x[i*k]=N.get(x[i*k])
      r.p=pon(c(q.p,q.c*6),1);r.n=pon(c(q.n,q.c*3),1);r.k=pon(c(q.k,q.c*3),1);r.x=pon(x,1)
      if(q.u!=null)r.u=pon(c(q.u,q.c*4),1)
      if(q.sk!=null)r.sk=pon(c(q.sk,q.c*8),1)
      r.i=pon(c(q.i,q.t*(q.w===4?4:2)),1)
    })
    const ly=C.map(c=>{const[a,n]=j.ly[c-1];return[pon(b.subarray(o+a,o+a+n)),n]})
    let h=JSON.stringify({L:j.L,ly,it});while(Buffer.byteLength(h)%4)h+=' '
    const c=Buffer.alloc(4);c.writeUInt32LE(Buffer.byteLength(h))
    fs.writeFileSync(D+u+'.bin',z.gzipSync(Buffer.concat([c,Buffer.from(h),...B]),{level:9}))
    for(const m of G[u])I(m,u)
  }
}
const J=D+'modelos.json';fs.writeFileSync(J,JSON.stringify({...(fs.existsSync(J)?JSON.parse(fs.readFileSync(J)):{}),...MO})+'\n')
