// Follow the actual kerbs of the hand-built blocks. The surrounding
// street archive ends at the join and has its own rotated road network.
;(()=>{
'use strict'
const {abs,min,max,hypot,ceil,floor}=Math
function paths(k,blocks=k.blocks){
 const {X,Z}=k.survey,stops=[],bins=new Map(),empty=[]
 const cell=(x,z)=>floor(x/4)*10000+floor(z/4)
 for(const o of blocks){
   const [x,z,r]=o
   if(!Number.isFinite(x+z+r)||r>9||r<=0)continue
   for(let i=floor((x-r-.63)/4);i<=floor((x+r+.63)/4);i++)
   for(let j=floor((z-r-.63)/4);j<=floor((z+r+.63)/4);j++){
     const id=i*10000+j
     if(!bins.has(id))bins.set(id,[])
     bins.get(id).push(o)
   }
 }
 function room(x,z,d=.308){
   const b=bins.get(cell(x,z))||empty
   for(let i=0;i<b.length;i++){
      const o=b[i]
      if((x-o[0])**2+(z-o[1])**2<(o[2]+d)**2)return false
   }
   return true
 }
 function surface(x,z){
   const h=k.crossingHeight?.(x,z)
   if(h!=null)return h
   if(x< -162.2||x>172.2||z< -324||z>144)return k.world?.measure?.(x,z)??-1
   for(const u of X)if(abs(x-u)<(abs(u)>100?8.9:4.35))return -.145
   for(const v of Z)if(abs(z-v)<(v===10?6.7:5.7))return -.145
   return 0
 }
 function safe(x,z,d=.287){
   if(!room(x,z,d))return false
   const h=surface(x,z)
   // Passing on the upper portion of a curb cut is safe. Leave the
   // lowest 38 cm of its slope clear, well back from moving traffic.
   if(h<-.108||h>.043)return false
   // Some outer approach legs follow the angled, regraded joins.
   // Use both measured sidewalk edges where they leave the square grid.
   if(x< -162.2||x>172.2||z< -324||z>144){
     for(const [axis,[x0,z0,x1,z1],line] of window.SohoStreet?.groups||empty){
       if(x<x0||x>x1||z<z0||z>z1)continue
       const u=axis?z:x,v=axis?x:z
       for(let i=1;i<line.length;i++){
         const a=line[i-1],b=line[i]
         if(u<a[0]||u>b[0])continue
         const t=(u-a[0])/(b[0]-a[0])
         for(let j=1;j<4;j+=2){
           if(v<a[j]+t*(b[j]-a[j])+.291)continue
           if(v<=a[j+1]+t*(b[j+1]-a[j+1])-.291)return true
         }
         return false
       }
     }
   }
   for(const u of X)if(abs(x-u)<(abs(u)>100?11.76:7.24))return true
   for(const v of Z)if(abs(z-v)<(v===10?9.56:8.56))return true
   return false
 }
 // A short path search on the walkable strip. Run once per arm at
 // admission. The distance penalty is quadratic so that a walker begins
 // moving aside several strides before a tree grate or stair railing.
 // At this spacing a legal 27.3 cm step reaches only two columns on
 // either side. Retain two rows of costs and one byte per predecessor,
 // instead of allocating a chain of linked objects for every candidate.
 const offsets=Float64Array.from({length:19},(_,i)=>.532+i*.124)
 function ribbon(point,from,to,v,goal,step=.362){
   const n=ceil((to-from)/step),rows=[],parent=new Int8Array(19*n)
   let prev=new Float64Array(19),next=new Float64Array(19),length=0
   for(let i=1;i<=n;i++){
     const u=from+(to-from)*i/n
     const aim=v+(goal-v)*min(1,i/8)
     let any=false
     next.fill(Infinity)
     for(let a=0;a<=18;a++){
       const b=offsets[a],[x,z]=point(u,b)
       if(!room(x,z,.42))continue
       let best=Infinity,pick=-1
       const lo=i===1?0:max(0,a-2),hi=i===1?0:min(18,a+2)
       for(let j=lo;j<=hi;j++){
         const d=b-(i===1?v:offsets[j])
         if(abs(d)>.273)continue
         const c=prev[j]+d*d*27+(aim-b)**2
         if(c<best){best=c;pick=j}
       }
       if(pick>=0){
         any=true
         next[a]=best
         parent[(i-1)*19+a]=pick
       }
     }
     if(!any)break
     const tmp=prev;prev=next;next=tmp
     length=i
   }
   // The original reduction chose the last endpoint on equal costs.
   let q=0
   for(let j=1;j<19;j++)if(prev[j]<=prev[q])q=j
   for(let i=length;i>0;i--){
     rows[i-1]={u:from+(to-from)*i/n,v:offsets[q]}
     q=parent[(i-1)*19+q]
   }
   for(let j=0;j<6;j++)for(let i=0;i<rows.length-1;i++){
     const p=rows[i],b=.5*p.v+.25*((i?rows[i-1].v:v)+rows[i+1].v)
     const [x,z]=point(p.u,b)
     if(room(x,z,.395))p.v=b
   }
   return rows.map(p=>point(p.u,p.v))
 }
 // Frame (u,v) starts at the kerb corner and points into the block.
 // Use opposite sides of the 1.4 m warning tile in each direction.
 function side(r,end,dir){
   const {h,b,across,sign,X,Z}=r
   const a=across?1:-1
   const t=sign*dir*a
   const v=1.926+t*.486
   const point=across?(u,v)=>[X+end*(h+u),Z+sign*(b+v)]:
                            (u,v)=>[X+sign*(b+v),Z+end*(h+u)]
   const start=point(.894,v),head=[start]
   if(!room(...start,.36))return
   const edge=across?abs(X)>100&&X*end>0:Z===-315&&end<0||Z===135&&end>0
   // At the corner of Prince the north and south walks continue
   // beside the two stair mouths. The northeast curb jogs at Crosby.
   if(across&&X===160&&Z===-315&&end===1&&sign===-1){
     return head.concat([point(1.766,2.19),[171.079,-322.69],[171.567,-321.59],
       [172.066,-321.215],[174.418,-321.145],[178.859,-321.381],[181.873,-321.53]])
   }
   if(!across&&X===160&&Z===-315&&end<0&&sign>0){
     return head.concat([point(1.762,v),[170.865+.214*dir,-323.52],
       [170.871+.209*dir,-326.953],[170.875+.204*dir,-333.703]])
   }
   // At the other three outside corners the sidewalks fan out across
   // the joins. Stay inside the two measured edges at each station.
   if(edge&&abs(X)>100&&(Z===135||Z===-315)&&sign*(across?Z:X)>0){
     const [sx,sz]=point(3.3,1.969)
     const g=window.SohoStreet?.groups?.find(([a,[x0,z0,x1,z1]])=>
         a===+!across&&sx>x0-.01&&sx<x1+.01&&sz>z0-.01&&sz<z1+.01)
     if(!g)return
     const row=g[2],from=end<0?row.length-1:0
     const [lo,hi]=sign<0?[0,1]:[2,3]
     for(let i=from;i>=0&&i<row.length;i+=end){
       const [u,...line]=row[i]
       // Keep to the right within this pair of walking lanes.
       const c=(line[lo]+line[hi])*.5+dir*a*.442
       const x=across?u:c,z=across?c:u
       if(!room(x,z,.33))break
       head.push([x,z])
     }
     return head.length>=3?head:null
   }
   if(!edge){
     const goal=1.79+.469*t
     head.push(...ribbon(point,.894,16.047,v,goal))
   }else{
     // Turn on the sidewalk at the outer boundary. Keep the last
     // several metres on the continuous commissioned pavement.
     const goal=1.845-.433*t
     for(let i=1;i<=5;i++){
       const a=i/5
       head.push(point(.894+(goal-.894)*Math.sin(a*1.571),v+(3.02-v)*(1-Math.cos(a*1.571))))
     }
     head.push(...ribbon((b,a)=>point(a,b),3.02,16.414,goal,goal))
   }
   return head.length>12?head:null
 }
 function fit(q,seed){
   const [x,z,X,Z,across,sign,h,b]=q
   const r={x,z,X,Z,h,b,across,sign,axis:across?'X':'Z',dx:+across,dz:+!across,
     left:-h,right:h,width:1.499,lanes:[],active:false,seed,pilot:true}
   for(const dir of [1,-1]){
     const enter=side(r,-dir,dir),leave=side(r,dir,dir)
     if(!enter||!leave)continue
     const pts=[]
     function add(x,z){
        const p=pts.at(-1),len=p?hypot(x-p.x,z-p.z):0
        if(p&&!len)return p
        if(p){p.dx=(x-p.x)/len;p.dz=(z-p.z)/len}
        const v={x,z,d:p?p.d+len:0}
        pts.push(v);return v
     }
     for(let j=enter.length-1;j>0;j--)add(...enter[j])
     const dx=dir*r.dx,dz=dir*r.dz,off=.486
     const stop=add(...enter[0])
     const curb=add(x-dx*h-dz*off,z-dz*h+dx*off)
     const exit=add(x+dx*h-dz*off,z+dz*h+dx*off)
     const finish=add(...leave[0])
     for(let j=1;j<leave.length;j++)add(...leave[j])
     r.lanes.push({r,dir,dx,dz,off,pts,road:2*h,hx:stop.x,hz:stop.z,length:pts.at(-1).d,
        stop:stop.d,curb:curb.d,exit:exit.d,finish:finish.d,actors:[],due:0,index:0})
   }
   if(r.lanes.length)return r
 }
 for(const x of X)for(const z of Z){
   const A=abs(x)>100?8.9:4.35,B=z===10?6.7:5.7
   for(const s of [-1,1]){
     if(x!==-75||z!==-315||s<0)stops.push([x,z+s*(B+1.926),x,z,true,s,A,B])
     stops.push([x+s*(A+1.926),z,x,z,false,s,B,A])
   }
 }
 // Continue both sides of the street. These shop windows were outside
 // the original Greene Street block circuits. At each end turn back
 // through the clear portion of the sidewalk without stepping off it.
 function* strips(){
   function strip(a,b,x,z,dx,dz,nx,nz,crowd){
     const point=(u,v)=>[x+u*dx+v*nx,z+u*dz+v*nz]
     const forward=dx*nz-dz*nx>0?2.336:1.103,back=3.439-forward
     // Work in 48 cm stations, including every narrowed tree pit.
     const left=ribbon(point,a,b,forward,forward,.48)
     const right=ribbon(point,a,b,back,back,.48)
     let lo=0,hi=min(left.length,right.length)-1
     const free=i=>i>=0&&i<left.length&&i<right.length&&
       hypot(left[i][0]-right[i][0],left[i][1]-right[i][1])>.887&&
       room((left[i][0]+right[i][0])*.5,(left[i][1]+right[i][1])*.5,1.11)
     while(lo<hi&&!free(lo))lo++
     while(hi>lo&&!free(hi))hi--
     if(hi-lo<35)return
     const nodes=[]
     function push(x,z,dir,cap=false){
       const p=nodes.at(-1)
       const d=p?hypot(p.x-x,p.z-z):0
       nodes.push({x,z,nx,nz,s:p?p.s+d:0,lo:cap?0:-.235,hi:cap?0:.235})
     }
     function turn(p,q,dir){
       const x=(p[0]+q[0])*.5,z=(p[1]+q[1])*.5
       for(let j=1;j<8;j++){
         const a=j*Math.PI/8,c=Math.cos(a),s=Math.sin(a)*dir*.77
         push(x+(p[0]-x)*c+s*dx,z+(p[1]-z)*c+s*dz,dir,true)
       }
     }
     for(let i=lo;i<=hi;i++)push(...left[i],1)
     turn(left[hi],right[hi],1)
     for(let i=hi;i>=lo;i--)push(...right[i],-1)
     turn(right[lo],left[lo],-1)
     for(let i=0;i<nodes.length;i++){
       const p=nodes[i],before=nodes[(i+nodes.length-1)%nodes.length],after=nodes[(i+1)%nodes.length]
       p.tx=after.x-before.x;p.tz=after.z-before.z
       for(const dir of [-1,1]){
         let d=.235
         while(d>.027&&!safe(p.x+d*dir*nx,p.z+d*dir*nz,.34))d-=.047
         if(dir<0)p.lo=max(p.lo,-d)
         else p.hi=min(p.hi,d)
       }
     }
     const p=nodes.at(-1),q=nodes[0],length=p.s+hypot(q.x-p.x,q.z-p.z)
     nodes.push({...q,s:length})
     return {nodes,length,people:[],crowd}
   }
   for(let i=1;i<Z.length;i++){
     const start=Z[i-1]+(Z[i-1]===10?10:9),end=Z[i]-(Z[i]===10?10:9)
     yield strip(start+(i===3?5.117:2.514),end-2.514,168.9,0,0,1,1,0,12.09)
     yield strip(start+4.124,end-3.782,-158.9,0,0,1,-1,0,16.4)
   }
   for(let i=1;i<X.length;i++){
     const start=X[i-1]+(i===1?12.2:7.7),end=X[i]-(i===X.length-1?12.2:7.7)
     yield strip(start+2.514,end-2.514,0,-320.7,1,0,0,-1,16.43)
     yield strip(start+2.514,end-2.514,0,140.7,1,0,0,1,21.47)
   }
 }
 function perimeter(){return [...strips()].filter(Boolean)}
 return {stops,surface,safe,fit,room,perimeter,strips}
}
window.CitySohoWalk=paths
})()

