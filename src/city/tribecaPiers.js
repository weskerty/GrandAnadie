'use strict'
// Hudson River Park, North Moore Street to Houston Street. The anchors
// and bearings come from the same shoreline and pier lots as the ground
// survey. Local u runs out to the river, v towards the north edge.
// See research/tribecaPiers.md for references and approximations.
;(()=>{
 const {abs,min,max,sin,cos,PI,hypot}=Math
 const clamp=x=>max(0,min(1,x))
 const ease=x=>(x=clamp(x),x*x*(3-2*x))
 const paths=[
   [25,-942.5,878,-259,114,283,19.5,2.32],
   [26,-943.5,770,-220,95,240,18.6,2.39],
   [34,-1217,262,-276,131,306,26.1,2.16],
   [40,-1332,-61,-228,115,250,124,2.49]
 ]
 function frame([id,X,Z,a,b,L,W,Y]){
   const m=hypot(a,b),dx=a/m,dz=b/m
   const U=(x,z)=>L+(x-X)*dx+(z-Z)*dz,V=(x,z)=>(z-Z)*dx-(x-X)*dz
   const at=(u,v,h)=>[X+(u-L)*dx-v*dz,h,Z+(u-L)*dz+v*dx]
   const xz=(u,v)=>[X+(u-L)*dx-v*dz,Z+(u-L)*dz+v*dx]
   const len=id===26?272:L
   const edge=id===25?u=>u>225?19.5:u<29?20.9:20.9+.015*(u-29):()=>W
   function deck(u,v){
     // The public esplanade follows the surveyed relief, but the piles
     // carry a level slab across water. Blend at each landward apron.
     if(id===40)return Y-.318*(1-ease((u+7)/25))
     if(u<12){
       const start=id===25?2.141-.00372*v-.000488*v*v:
         id===26?2.135+.021*v-.0164*max(v-2,0)-.015*max(-v-15,0):
         1.456+.0095*max(-v-11,0)-.0054*max(v-8,0)-.052*max(0,1-abs(v+7)/7)
       return start+(Y-start)*ease(u/12)
     }
     if(id===26&&u>150)return Y+3.27*ease((u-150)/102)
     return Y
   }
   function contains(u,v){
     if(id===40)return u>=54&&u<186&&v>=-47&&v<62||u>=-7&&u<54&&abs(v-7.04)<=4.12
     return u>=0&&u<=len&&v<=W&&v>=-edge(u)
   }
   function water(u,v){
     if(id===26)return u>218&&u<265&&abs(v)<12.74
     if(id===34)return u>21&&u<279&&abs(v)<17.72
     return false
   }
   // Segment tests use local coordinates throughout, including the
   // walking surface, rails, furniture and the hull of the old boat shed.
   const obstacles=[]
   function obstacle(x,y,w,d){
     obstacles.push([x-.5*w,y-.5*d,x+.5*w,y+.5*d])
   }
   function border(u,v,r){
     if(id===40)return u<53.89&&abs(v-7.04)>3.93-r
     if(v>W-r||v<r-edge(u)||u>len-r)return true
     if(id===26&&u>218-r&&u<265+r&&abs(v)<12.74+r)return true
     if(id===34&&(u>21-r&&abs(v)<17.72+r||u>15-r&&v>=17.72||u>276-r))return true
     return false
   }
   function blocked(u,v,r){
     if(border(u,v,r))return true
     for(let q of obstacles)if(u>q[0]-r&&v>q[1]-r&&u<q[2]+r&&v<q[3]+r)return true
     return false
   }
   function collide(u,v,r){
     if(u<(id===40?-7:-.1)||u>len+.8||v< -edge(u)-.8||v>W+.8)return null
     let x=u,y=v
     for(const q of obstacles){
       const l=q[0]-r,b=q[1]-r,h=q[2]+r,t=q[3]+r
       if(x<=l||x>=h||y<=b||y>=t)continue
       const d=min(x-l,h-x,y-b,t-y)
       if(d===x-l)x=l
       else if(d===h-x)x=h
       else if(d===y-b)y=b
       else y=t
     }
     if(id===40&&x<53.89){
       y=max(7.04-3.93+r,min(7.04+3.93-r,y))
     }else if(id!==40){
       y=max(-edge(x)+r,min(W-r,y));x=min(x,len-r)
       const a=id===26?218:21,b=id===26?265:len+1,w=(id===26?12.74:17.72)+r
       if((id===26||id===34)&&x>a-r&&x<b+r&&abs(y)<w){
         if(x<a-r+.92&&x-a+r<w-abs(y))x=a-r
         else if(id===26&&x>b+r-.92&&b+r-x<w-abs(y))x=b+r
         else if(w-abs(y)<.92)y=y<0?-w:w
       }
     }
     return x===u&&y===v?null:xz(x,y)
   }
   return {id,X,Z,L,W,Y,len,dx,dz,at,xz,U,V,edge,deck,contains,water,obstacles,obstacle,blocked,collide}
 }
 // Pedestrians and benches share the deck curves, including the rise
 // over Pier 26's wetland. Spline callers receive world x,z,y in metres.
 function circulation(sites){
   const routes=[],stations=[]
   function trail(p,path,closed){
     const points=[]
     for(let i=0;i<path.length-(closed?0:1);i++){
       const [a,b]=path[i],[c,d]=path[(i+1)%path.length]
       const count=Math.ceil(hypot(c-a,d-b)/3.91)
       for(let j=0;j<count;j++){
         const u=a+(c-a)*j/count,v=b+(d-b)*j/count
         points.push([...p.xz(u,v),p.deck(u,v)])
       }
     }
     if(!closed){
       const end=path.at(-1)
       points.push([...p.xz(...end),p.deck(...end)])
     }
     routes.push({name:'Pier '+p.id,points,closed,twoWay:!closed,range:170})
   }
   function pause(p,pose,u,v,lookU,lookV,seatHeight,step,pair){
     const [x,z]=p.xz(u,v),[lookX,lookZ]=p.xz(lookU,lookV)
     const s={name:'Pier '+p.id,x,z,y:p.deck(u,v),lookX,lookZ,range:105,pose}
     if(seatHeight)s.seatHeight=seatHeight
     if(step)s.y+=step
     if(pair)s.pair=pair
     stations.push(s)
   }
   const [a,b,c]=sites
   trail(a,[[7.12,-16.82],[275.9,-16.82],[278.63,-15.52],[279.46,-12.7],
     [279.46,12.5],[278.27,15.45],[275.66,16.32],[7.17,16.32],[4.93,15.12],
     [4.06,12.32],[4.06,-13.02],[4.96,-15.61]],true)
   trail(b,[[19.7,-16.32],[266.96,-16.32],[268.72,-15.6],[269.44,-13.92],
     [269.44,13.81],[268.72,15.59],[266.96,16.33],[19.71,16.33],[17.99,15.39],
     [17.02,13.02],[17.02,-13.54],[17.92,-15.62]],true)
   trail(c,[[2.05,-22.12],[272.14,-22.12]],false)
   for(const [site,side,ids] of [[a,-1,[1,5,8,11]],[a,1,[2,4,7,10]],[b,-1,[2,5,8,10]],[b,1,[4,7,10]],[c,-1,[1,4,7]]]){
     const spacing=site.id===34?28:23.4
     for(const i of ids){
       const u=12+i*spacing,w=side<0?site.edge(u):site.W
       const v=side*(w-1.236)
       pause(site,'sit',u+4.13,v,u+4.13,0,.497)
     }
   }
   pause(a,'pair',143.48,18.65,150,27)
   pause(a,'stand',255.31,18.61,247,26.8)
   pause(a,'stand',182.72,-21.42,171,-46)
   pause(a,'pair',281.96,-3,310,-6)
   pause(b,'pair',239.69,-13.52,236,2)
   pause(b,'stand',241.02,13.55,235,2)
   pause(b,'pair',271.14,7.63,300,10)
   // Feet rest on the lower timber tread. Keep each hip a little
   // behind its edge and both views across the garden open.
   pause(b,'sit',80.19,-3.31,107,-2.86,.396,.479,1)
   pause(b,'sit',80.19,-2.43,107,-2.82,.396,.479,1)
   pause(b,'sit',79.02,4.62,59,2.81,.396,.875)
   pause(c,'stand',118.38,-25.09,130,-37)
   pause(c,'pair',209.82,-18.62,256,4)
   return {routes,stations}
 }

 // The waterfront jogs out around the skatepark, then steps back to
 // form the short slip between Piers 25 and 26. Anchor the inland edge
 // to the stationing of the long Hudson River Park promenade.
 function quayApron(p,next,height){
   const land=v=>v< -33.9?-17.02+.05*(v+33.9):
     v< -5.9?-17.02+.0649*(v+33.9):
     v<19.2?-15.2+.0438*(v+5.9):
     v<75.1?-14.1-.0251*(v-19.2):-15.5-.0324*(v-75.1)
   const corner=78.97058
   const shore=v=>v<-20.9?29.18:v<19.5?0:
     v<corner?-.402+.015888*(v-19.5):.54288-.007005*(v-corner)
   const obstacles=[],trees=p.trees
   const t=(u,v,w,d)=>obstacles.push([u-w*.5,v-d*.5,u+w*.5,v+d*.5])
   const inside=(u,v)=>v>=-44.9&&v<94.6&&u>=land(v)&&u<=shore(v)
   function deck(u,v){
     const [x,z]=p.xz(u,v)
     const datum=height?.(x,z)??2.297
     const mast=datum+.0274-.111*ease((u-land(v))/5.77)
     if(v<=23.5){
       const d=v< -20.9?p.deck(max(0,u),-20.9):p.deck(0,min(v,19.5))
       return mast+(d-mast)*ease((u-land(v))/(-land(v)))*(1-ease((v-19.5)/4))
     }
     if(v>=75.4){
       const h=next.deck(0,max(-18.6,next.V(x,z)))
       const join=ease((u+6.5)/6.97)*ease((v-75.4)/3.68)
       return mast+(h-mast)*join
     }
     return mast
   }
   function blocked(u,v,r){
     if(v<-44.59+r||v<-20.9&&u>28.73-r)return true
     if(v>19.497&&v<corner&&u>shore(v)-.36-r)return true
     for(const [a,b,c,d] of obstacles)if(u>a-r&&u<c+r&&v>b-r&&v<d+r)return true
     return false
   }
   function collide(u,v,r){
     if(!blocked(u,v,r))return null
     let x=u,y=max(v,-44.59+r)
     if(y< -20.9)x=min(x,28.73-r)
     if(y>19.497&&y<corner)x=min(x,shore(y)-.36-r)
     for(const [a,b,c,d] of obstacles){
       const l=a-r,h=c+r,t=d+r,g=b-r
       if(x<=l||x>=h||y<=g||y>=t)continue
       const gap=min(x-l,h-x,y-g,t-y)
       if(x-l===gap)x=l-.002
       else if(h-x===gap)x=h+.002
       else if(y-g===gap)y=g-.002
       else y=t+.002
     }
     return p.xz(x,y)
   }
   // Both sculpture footprints, sand beds and ramp ends stay clear of
   // the two approaches to the original public pier gates.
   const sturgeon=[[-7.65,37.51,1,1],[-6.91,56.4,-1,.817]]
   for(const [u,v,s,size] of sturgeon){
     t(u+.124,v,4.13*size,13.36*size)
     t(u+2.55*s*size,v-1.75*s*size,2.43*size,3.12*size)
   }
   const islands=[[-9.92,23.85,4.19,4.94],[-8.78,72.39,3.53,5.89],
     [-8.21,-14.24,3.27,8.13],[-9.23,11.16,3.74,6.9],
     [-12.85,-36.92,4.41,7.27],[-12.9,-25.71,4.67,6.18]]
   for(let i=0;i<islands.length;i++){
     const [u,v,w,d]=islands[i]
     t(u,v,w,d)
     const [x,z]=p.xz(u,v)
     trees.push([x,deck(u,v)-.072,z,7.1+1.27*sin(i*5.1),2.59+.45*cos(i*3.14),.194,[6,9,1,52,1,6][i],i*1.773])
   }
   const lamps=[-36.4,-13.1,10.2,33.5,56.8,80.1]
   for(const v of lamps)t(-2.03,v,.24,.24)
   const benches=[[-12.56,35.8],[-12.774,50.3],[-11.81,-8.02],[-11.88,7.07],[-8,83.41]]
   for(const [u,v] of benches)t(u,v,.586,3.23)
   // Low banks, rails, manual pads and stair sets in the skatepark.
   const ledges=[[2.53,-27.87,7.97,1.46,.514],[6.87,-38.09,4.89,1.12,.441],
     [12.37,-32.73,8.34,3.07,.613],[19.77,-39.21,9.61,.43,.42],[21.74,-26.46,5.53,.48,.527]]
   for(const [u,v,w,d] of ledges)t(u,v,w,d)
   t(13.4,-28.11,3.234,3.27)
   t(-4.876,-33.09,4.54,12.67)
   t(25.63,-32.57,4.62,8.15)
   return {id:25,U:p.U,V:p.V,inside,deck,water:()=>false,collide,blocked,
     land,shore,corner,sturgeon,islands,lamps,benches,ledges}
 }

 // An original pair of fish-shaped play frames. Stagger the timber
 // rings around a curving spine. Leave daylight under each belly.
 function fishFrame(b,q,band,u,v,sign,k){
   const {face,box,beam}=b
   const y=q.deck(u,v)
   const at=(s,x,h)=>[u+k*(x+.386*sin(s*.551)),v+sign*k*s,y+k*h]
   const shape=[[-6.15,.189,1.76,.33],[-4.79,.316,1.633,.59],
     [-3.23,.716,1.683,.912],[-1.61,1.147,1.907,1.336],[.08,1.293,1.962,1.558],
     [1.81,1.281,1.929,1.46],[3.29,.964,1.781,1.112],
     [4.23,.783,1.612,.806],[5.46,.388,1.447,.412],[6.38,.178,1.217,.148]]
   const orange=sign>0?0xb06539:0xb1784b,bronze=0x765338,pine=0xbd8c5e
   const ring=([s,r,h,H],n,t=0)=>at(s,(r+t)*cos(n*PI/6),h+(H+t)*sin(n*PI/6))
   if(!band){
     for(let i=1;i<shape.length;i++){
       const a=shape[i-1],d=shape[i]
       for(let j=0;j<12;j++){
         if(i>=3&&i<=6&&(j===0||j===5||j===11||j===6))continue
         const col=j>6&&j<11?0xceaa79:(i+j)%2?pine:orange
         face(col,ring(a,j),ring(a,j+1),ring(d,j+1),ring(d,j),wood)
       }
     }
     for(const s of [-3.1,.3,3.22])for(const r of sides){
       const [x,z]=at(s,r*.421,0)
       const floor=q.deck(x,z)
       box(bronze,x,z,floor,.155,.161,y-floor+.841*k,wood)
     }
     const fin=(a,d,c)=>face(orange,at(...a),at(...d),at(...c),null,wood)
     fin([-3.93,0,2.49],[-2.4,0,2.56],[-4.72,.071,3.411])
     fin([-4.10,0,1.97],[-6.54,.162,3.198],[-6.06,0,1.719])
     fin([-4.27,0,1.84],[-6.09,0,1.69],[-6.19,-.04,.451])
     for(const r of sides){
       fin([.88,r,.922],[2.17,r,1.44],[-.47,r*2.13,.391])
       const a=at(3.53,r*.933,1.994),z=at(3.69,r*.943,1.98)
       box(0x382d22,a[0],a[1],a[2],.084,k*.409,.281*k)
       box(0xefe2bb,z[0],z[1],z[2]+.073,.098,k*.079,.081*k)
     }
   }else if(band===1){
     // Slender ribs stand out across the openings of the play cage.
     for(let i=1;i<shape.length-1;i++){
       const a=shape[i]
       for(let j=0;j<12;j++)beam(bronze,ring(a,j,.039),ring(a,j+1,.039),.078,.084)
       if(i>1&&i<7)for(const r of sides){
         const [s,w,h,H]=a
         const point=at(s,w*.691*r,h+H*.70)
         box(0xccaa6f,point[0],point[1],point[2],.193,.287,.218)
       }
     }
     for(let j=1;j<7;j++){
       const a=shape[j],d=shape[j+1]
       beam(0xb69b6c,ring(a,3,.047),ring(d,3,.047),.106)
     }
     const slide=sign>0?1:-1
     const end=at(-1.15,slide*3.19,.537),point=at(-2.97,slide*3.231,.265)
     end[2]=q.deck(end[0],end[1])+.533*k
     point[2]=q.deck(point[0],point[1])+.263*k
     beam(0x758e93,at(.26,slide*1.19,1.207),end,.726*k,.14)
     beam(0x8fa2a5,end,point,.726*k,.14)
   }else{
     for(const r of sides){
       const a=s=>at(s,r*1.19,1.1)
       for(let i=0;i<9;i++){
         const s=-1.59+i*.36
         beam(0x5a5542,a(s),at(s+.18,r*1.268,2.63),.028)
       }
       for(const h of [1.613,2.15])for(let i=0;i<3;i++){
         const s=-1.59+i*1.08
         beam(0x675e44,at(s,r*1.311,h),at(s+1.08,r*1.311,h),.028)
       }
     }
   }
 }

 function apronDetails(q,b,band){
   const {face,box,beam,mound,ellipse,botanical,rnd}=b
   const {land,shore,deck}=q
   const at=(u,v,h=0)=>[u,v,deck(u,v)+h]
   // Keep the surface transverse samples aligned across uneven ground.
   function strip(col,kind,from,to,left,right,raise=0,n=4){
     const count=Math.ceil((to-from)/3.54)
     function row(v){
       const a=left(v),c=right(v),pts=[]
       for(let j=0;j<=n;j++)pts.push(at(a+(c-a)*j/n,v,raise))
       return pts
     }
     let prev=row(from)
     for(let i=1;i<=count;i++){
       const next=row(from+(to-from)*i/count)
       for(let j=0;j<n;j++)face(col,prev[j],prev[j+1],next[j+1],next[j],kind)
       prev=next
     }
   }
   function coping(a,v,c,z){
     const count=Math.ceil(hypot(a-c,v-z)/2.933)
     const pt=(i,h)=>at(a+(c-a)*i/count,v+(z-v)*i/count,h)
     for(let i=0;i<count;i++){
       const [x,y,h]=pt(i,0),[u,w,H]=pt(i+1,0)
       if(!band){
         face(0x938778,[x,y,h],[u,w,H],[u,w,-.622],[x,y,-.622],piling)
         beam(0xb8b6a9,pt(i,.038),pt(i+1,.038),.415,.117,paving)
         if(i%3===0)box(0x504238,x,y,-.687,.478,.49,h+.63,piling)
       }else if(band===1){
         box(steel,x,y,h,.095,.088,1.17)
         beam(0x775238,pt(i,1.127),pt(i+1,1.127),.134,.116,wood)
         beam(steel,pt(i,.216),pt(i+1,.216),.061,.057)
       }else{
         for(const h of [.418,.65,.859])beam(steel,pt(i,h),pt(i+1,h),.025)
       }
     }
   }
   if(!band){
     strip(0xada693,paving,-44.9,-20.9,land,()=>29.18,.004,12)
     strip(0xaba497,paving,-20.9,19.5,land,()=>0)
     strip(0xb8af9d,paving,19.5,q.corner,land,shore,0,5)
     strip(0xb8af9d,paving,q.corner,94.6,land,shore)
     // Reclaimed granite leads into two smaller blue rubber islands.
     strip(0x6f8380,paving,27.12,66.71,()=>-11.75,()=>-2.47,.047,3)
     for(const [u,v,r,s,col] of [[-7.28,37.4,4.34,9.42,0x387083],
       [-6.63,56.78,3.87,8.08,0x447d90],[-9.64,48,1.55,2.24,0x8ca789]]){
       const point=(i,k=1,h=.111)=>at(u+r*k*cos(i*PI/10),v+s*k*sin(i*PI/10),h)
       for(let i=0;i<20;i++){
         face(col,at(u,v,.11),point(i),point(i+1),null,paving)
         face(col,point(i),point(i,1.026,.039),point(i+1,1.026,.039),point(i+1),paving,.84)
       }
     }
     strip(0xa6aba9,paving,-43.78,-22.29,()=>-7.94,()=>28.19,.051,10)
     for(const [u,v,w,d,h] of q.ledges)if(d>.5){
       const y=deck(u,v)
       box(0x9b9c92,u,v,y-.128,w,d,h+.128,paving)
       box(0x414446,u,v,y+h,w+.127,d+.12,.064)
     }
     // Mirror the two wedge profiles in the long axis of the skater
     // plaza. The change in surrounding grade is included at both ends.
     for(const [u,v,s,w] of [[-7.1,-33.09,1,12.67],[27.94,-32.57,-1,8.15]]){
       const x=u+4.45*s,c=v+w*.5,d=v-w*.5
       const h=deck(u,v)+1.084,A=[u,c,h],B=[u,d,h],C=at(x,d,.106),D=at(x,c,.106)
       face(0xb2b0a8,A,B,C,D,paving)
       face(0x736f62,A,B,at(u,d,0),at(u,c,0),stone)
       face(0x94887c,A,at(u,c,0),D,null,stone)
       face(0x94887c,B,at(u,d,0),C,null,stone)
       beam(0x475355,A,B,.083)
     }
     for(let i=0;i<3;i++){
       const u=12.33+i*1.07
       box(0x91928d,u,-28.11,deck(u,-28.11),1.078,3.27,.149*(i+1),stone)
     }
     for(const v of q.lamps){
       const u=-2.03,h=deck(u,v)
       box(steel,u,v,h,.145,.145,4.773)
       box(0x383d3c,u-.276,v,h+4.68,.836,.375,.195)
       box(0xebdbc1,u-.298,v,h+4.611,.754,.331,.114,lamp)
       b.fixture?.(u-.298,v,h+4.611)
     }
   }else if(band===1){
     for(const [u,v,w,d,h] of q.ledges)if(d<.5){
       const y=deck(u,v)
       for(let i=-1;i<=1;i++)box(steel,u+i*w*.365,v,y,.112,.113,h+.25)
       beam(0x3c4241,[u-w*.5,v,y+h+.196],[u+w*.5,v,y+h+.196],.096,.083)
     }
     for(const [u,v] of q.benches){
       const h=deck(u,v)
       box(0x936b4d,u,v,h+.374,.578,3.23,.121,wood)
       box(0x9a6d4a,u-.231,v,h+.493,.096,3.21,.348,wood)
       for(const s of sides)box(steel,u,v+s*1.11,h-.097,.421,.136,.475)
     }
     for(const [u,v] of [[-10.22,61.21],[-4.1,45.71],[-9.88,29.32]]){
       for(let i=-1;i<=1;i++){
         const A=at(u+i*.405,v+i*.32,.026)
         beam(i===0?0x69854b:0x567475,A,[A[0]+i*.294,A[1]-.622,A[2]+1.432+i*.436],.156,.141)
       }
     }
   }
   for(const [u,v,w,d] of q.islands){
     if(!band){
       strip(0x536532,grass,v-d*.5,v+d*.5,()=>u-w*.5,()=>u+w*.5,.163,1)
       for(const r of sides){
         const x=u+r*w*.5,z=v+r*d*.5
         beam(0xa9a496,at(x,v-d*.5,.11),at(x,v+d*.5,.11),.241,.298,paving)
         beam(0xa29c8a,at(u-w*.5,z,.11),at(u+w*.5,z,.11),.241,.298,paving)
       }
     }else if(band===1){
       for(let i=0;i<3;i++){
         const x=u+.19*w*cos(i*3.8),z=v+.267*d*sin(i*4.211)
         mound(i%2?0x5f7536:0x718543,x,z,deck(x,z)+.034,w*.318,1.261,.784+.441*rnd(),leaf,5)
       }
     }else{
       for(let j=0;j<17;j++){
         const x=u+w*(rnd()-.5)*.874,z=v+d*(rnd()-.5)*.834
         botanical(x,z,deck(x,z)+.114,1.627,.751+.73*rnd(),j%4)
       }
     }
   }
   coping(-17.32,-44.683,28.948,-44.683)
   coping(28.948,-44.683,28.948,-20.927)
   coping(-.49,19.52,.449,q.corner)
   for(const s of q.sturgeon)fishFrame(b,q,band,...s)
 }
 function access(sites){
   // The fast reject runs before any interval or furniture searches.
   function find(x,z,margin=0){
     if(x< -1430||x> -636||z< -304||z>911)return null
     for(const p of sites){
       const u=p.U(x,z),v=p.V(x,z)
       if(p.contains(u,v))return p
       if(margin&&p.id!==40&&u>=0&&u<=p.len+margin&&v>=-p.edge(u)-margin&&v<=p.W+margin)return p
     }
     const q=sites[0].apron
     if(q?.inside(q.U(x,z),q.V(x,z)))return q
     return null
   }
   return {
     floor(x,z){
       const p=find(x,z)
       if(!p)return null
       const u=p.U(x,z),v=p.V(x,z)
       return p.water(u,v)?null:p.deck(u,v)
     },
     // Enter the enclosed passage from its ends. Landing in the
     // open court is fine, descending through the garage roof isn't.
     covered(x,z){
       const p=find(x,z)
       if(p?.id!==40)return false
       const u=p.U(x,z)
       return u> -2.57&&u<54.58
     },
     blocked(x,z,r=.23){
       const p=find(x,z,.685)
       return p?p.blocked(p.U(x,z),p.V(x,z),r+.08):false
     },
     collide(x,z,r=.19){
       const p=find(x,z,.685)
       return p?p.collide(p.U(x,z),p.V(x,z),max(.32,r+.13)):null
     },
     address(x,z){
       const p=find(x,z)
       return p?['Pier '+p.id,'Hudson River Park']:null
     }
   }
 }
 // The outer garage face and the courtyard have different bearings.
 // Split each wall at its actual intersection with a single through-bay.
 // Keep the survey's roof polygon and holes unchanged for triangulation.
 const shed=frame(paths[3])
 function gate(lot,x,z,X,Z,w){
   const a=shed.U(x,z),b=shed.U(X,Z)
   const c=shed.V(x,z),d=shed.V(X,Z)
   if(abs(d-c)<8||min(c,d)>2.92||max(c,d)<11.16)return null
   const t=(7.04-c)/(d-c),u=a+t*(b-a)
   if(u< -4.2||u>55.1)return null
   if(!lot.pedestrianGate){
     const holes=lot.holes.slice()
     holes.push([shed.xz(-5.38,3.11),shed.xz(56.32,3.11),shed.xz(56.32,10.97),shed.xz(-5.38,10.97)])
     lot.holes=holes
     lot.pedestrianGate=(x,z)=>{
       const u=shed.U(x,z)
       return u>=-5.38&&u<=56.32&&abs(shed.V(x,z)-7.04)<=3.74
     }
   }
   const half=w*4.12/abs(d-c)
   return [t*w-half,t*w+half,7.09]
 }
 // The old shoreline in the raster and triangulated ground treats the
 // pair of walkways over the Holland Tunnel as one broad quay. The same
 // opening in both detail tiers reveals the actual moving Hudson below.
 function opening(world){
   return `{
     vec2 hrpSite=${world};
     if(abs(hrpSite.x+1080.)<166.&&abs(hrpSite.y-197.)<118.){
       vec2 site=hrpSite-vec2(-1217.,262.);
       float u=306.+dot(site,vec2(-.903404,.428790));
       float v=dot(site,vec2(-.428790,-.903404));
       if(u>20.93&&u<279.07&&abs(v)<17.82)discard;
     }
     if(abs(hrpSite.x+938.)<27.&&abs(hrpSite.y-764.)<31.){
       vec2 site=hrpSite-vec2(-943.5,770.);
       float u=240.+dot(site,vec2(-.918062,.396436));
       float v=dot(site,vec2(-.396436,-.918062));
       if(u>217.93&&abs(v)<12.85)discard;
     }
   }`
 }
 const wood=1,paving=2,grass=3,sand=4,piling=5,lamp=6,pane=7,leaf=8,rope=9,stone=10,sprig=11,letters=12
 const steel=0x45515a,cap=0xb9b8ac,weathered=0x857665,concrete=0xb4ada0,line=0xeee9da
 const sides=[-1,1]
 function palette(T){
   const t=new T.Color(),cache=new Map()
   return color=>{
     let c=cache.get(color)
     if(!c){
       t.setHex(color)
       c=[255*t.r,255*t.g,255*t.b]
       cache.set(color,c)
     }
     return c
   }
 }
 // A pier and a distance band share one indexed mesh. u and v are
 // retained as metre-space texture coordinates on all four shorelines.
 function builder(p,colorOf){
   // Flat-shaded quads have no shared vertices across faces. Fill one
   // growable set of scratch arrays and quantize normals and local UVs.
   // The retained buffers hold only the occupied ranges.
   let vertices=0,cursor=0,capacity=2048
   let position=new Float32Array(capacity*3),surface=new Int16Array(capacity*3)
   let tint=new Uint8Array(capacity*3),normal=new Int8Array(capacity*3)
   let index=new Uint16Array(capacity*2)
   function expand(){
     capacity*=2
     const more=a=>{const b=new a.constructor(a.length*2);b.set(a);return b}
     position=more(position);surface=more(surface)
     tint=more(tint);normal=more(normal);index=more(index)
   }
   const {at,deck}=p
   const site=p.id===25?0:p.id===26?16:p.id===34?32:48
   let seed=(0xac2c15ad^p.id)>>>0
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   function face(color,a,b,c,d,kind=0,gain=1){
     const j=vertices,rgb=colorOf(color)
     const r=min(255,Math.round(rgb[0]*gain)),g=min(255,Math.round(rgb[1]*gain)),h=min(255,Math.round(rgb[2]*gain))
     const n=d?4:3
     if(j+n>capacity)expand()
     const ax=c[0]-a[0],az=c[1]-a[1],ay=c[2]-a[2]
     const bx=b[0]-a[0],bz=b[1]-a[1],by=b[2]-a[2]
     const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
     const inv=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     const X=Math.round((nx*p.dx-nz*p.dz)*inv)
     const Y=Math.round(ny*inv)
     const Z=Math.round((nx*p.dz+nz*p.dx)*inv)
     for(let i=0;i<n;i++){
       const q=i===0?a:i===1?b:i===2?c:d
       const u=q[0],v=q[1],slot=3*vertices++
       position[slot]=p.X+(u-p.L)*p.dx-v*p.dz
       position[slot+1]=q[2]
       position[slot+2]=p.Z+(u-p.L)*p.dz+v*p.dx
       tint[slot]=r;tint[slot+1]=g;tint[slot+2]=h
       normal[slot]=X;normal[slot+1]=Y;normal[slot+2]=Z
       surface[slot]=Math.round(kind>=sprig?q[3]*30000:u*100)
       surface[slot+1]=Math.round(kind>=sprig?q[4]*30000:v*100)
       surface[slot+2]=kind+site
     }
     index[cursor++]=j;index[cursor++]=j+2;index[cursor++]=j+1
     if(d){index[cursor++]=j;index[cursor++]=j+3;index[cursor++]=j+2}
   }
   function top(col,a,b,c,d,y,kind=0,gain=1){
     if(c<a)[a,c]=[c,a]
     if(d<b)[b,d]=[d,b]
     face(col,[a,b,y],[c,b,y],[c,d,y],[a,d,y],kind,gain)
   }
   function field(col,a,b,c,d,raise,kind=0,gain=1,step=7){
     // Split ramps at a few metres per segment. Long flat decks use
     // exactly the same grade function as walking and collision.
     if(c<a)[a,c]=[c,a]
     if(d<b)[b,d]=[d,b]
     const count=max(1,Math.ceil(abs(c-a)/step))
     for(let i=0;i<count;i++){
       const u=a+(c-a)*i/count,w=a+(c-a)*(i+1)/count
       face(col,[u,b,deck(u,b)+raise],[w,b,deck(w,b)+raise],
        [w,d,deck(w,d)+raise],[u,d,deck(u,d)+raise],kind,gain)
     }
   }
   function box(col,u,v,y,l,b,h,kind=0,gain=1,base=false){
     const a=u-l*.5,c=u+l*.5,d=v-b*.5,e=v+b*.5,H=y+h
     if(l<.131&&b<.131&&h>.44){
       face(col,[a,v,y],[a,v,H],[c,v,H],[c,v,y],kind,gain)
       face(col,[u,d,y],[u,d,H],[u,e,H],[u,e,y],kind,gain*.864)
       return
     }
     const low=[[a,d,y],[c,d,y],[c,e,y],[a,e,y]],high=[[a,d,H],[c,d,H],[c,e,H],[a,e,H]]
     face(col,high[0],high[1],high[2],high[3],kind,gain)
     for(let i=0;i<4;i++){
       const j=(i+1)%4
       face(col,low[i],high[i],high[j],low[j],kind,gain*(i%2?.824:.943))
     }
     if(base)face(col,low[3],low[2],low[1],low[0],kind,gain*.637)
   }
   function beam(col,a,b,w,h=w,kind=0){
     const u=b[0]-a[0],v=b[1]-a[1],y=b[2]-a[2],l=hypot(u,v),d=hypot(l,y)
     if(d<.00003)return
     const x=l?v/l:1,z=l?-u/l:0
     const q=[x*w*.5,z*w*.5,0],r=[z*y/d*h*.5,-x*y/d*h*.5,l/d*h*.5]
     if(w<=.131&&h<=.143){
       // Thin rails, net cords and shrouds rarely cover a full pixel.
       // Two crossing strips retain the top and side silhouette.
       const shift=(p,a,s)=>[p[0]+s*a[0],p[1]+s*a[1],p[2]+s*a[2]]
       face(col,shift(a,q,-1),shift(a,q,1),shift(b,q,1),shift(b,q,-1),kind)
       face(col,shift(a,r,-1),shift(a,r,1),shift(b,r,1),shift(b,r,-1),kind)
       return
     }
     function ring(s){
       const t=[]
       for(let j=0;j<4;j++){
         const A=j===0||j===3?-1:1,B=j<2?-1:1
         t.push([s[0]+A*q[0]+B*r[0],s[1]+A*q[1]+B*r[1],s[2]+B*r[2]])
       }
       return t
     }
     const A=ring(a),B=ring(b)
     for(let j=0;j<4;j++){
       const i=(j+1)%4
       face(col,A[j],A[i],B[i],B[j],kind)
     }
     if(w>.079){
       face(col,A[3],A[2],A[1],A[0],kind)
       face(col,B[0],B[1],B[2],B[3],kind)
     }
   }
   function mound(col,u,v,y,r,s,h,kind=0,n=6){
     const ring=[],a=rnd()*PI,head=[u+r*(rnd()-.5)*.46,v+s*(rnd()-.5)*.46,y+h]
     const stonework=kind===stone||kind===piling
     const bottom=[],crown=[]
     for(let j=0;j<n;j++){
       const t=a+2*PI*j/n,q=.78+rnd()*.365
       const x=cos(t)*r*q,z=sin(t)*s*q
       ring.push([u+x,v+z,y+(.281+.224*rnd())*h])
       bottom.push([u+x*.84,v+z*.84,y-.113])
       const c=stonework?.531+.182*rnd():.426+.19*rnd()
       crown.push([u+x*c,v+z*c,y+(.756+.194*rnd())*h])
     }
     for(let i=0;i<n;i++){
       const j=(i+1)%n
       face(col,crown[i],crown[j],head,null,kind,.814+.24*rnd())
       face(col,ring[i],ring[j],crown[j],crown[i],kind,.761+.225*rnd())
       face(col,bottom[i],bottom[j],ring[j],ring[i],kind,.412+.153*rnd())
     }
   }
   function stamp(kind,col,u,v,y,w,h,angle,x,t,W,H,lean=0,gain=1){
     const dx=cos(angle)*w*.5,dz=sin(angle)*w*.5
     const left=(x+.5)/512,right=(x+W-.5)/512
     const top=1-(t+.5)/256,base=1-(t+H-.5)/256
     const shiftX=sin(angle)*lean,shiftZ=-cos(angle)*lean
     face(col,[u-dx,v-dz,y,right,base],[u+dx,v+dz,y,left,base],
       [u+dx+shiftX,v+dz+shiftZ,y+h,left,top],[u-dx+shiftX,v-dz+shiftZ,y+h,right,top],kind,gain)
   }
   function botanical(u,v,y,w,h,type,amount=2){
     let angle=rnd()*PI
     for(let j=0;j<amount;j++){
       const tilt=(rnd()-.5)*h*.47
       stamp(sprig,0xf8f9ee,u,v,y,w,h*(.861+.29*rnd()),angle,
        type%2*128,Math.floor(type/2)*128,128,128,tilt,.813+.35*rnd())
       angle+=PI/amount
     }
   }
   function label(i,u,v,y,w,h,angle){
     stamp(letters,0xffffff,u,v,y,w,h,angle,256,i*32,256,32)
   }
   function ellipse(col,u,v,y,r,s,kind=0,count=12){
     const h=[u,v,y],point=t=>[u+r*cos(t),v+s*sin(t),y]
     let a=point(0)
     for(let i=1;i<=count;i++){
       const b=point(i*2*PI/count)
       face(col,h,a,b,null,kind)
       a=b
     }
   }
   function finish(T,material,name){
     if(!cursor)return null
     const g=new T.BufferGeometry()
     const count=vertices*3,attr=(a,unit=false)=>new T.BufferAttribute(a.slice(0,count),3,unit)
     g.setAttribute('position',attr(position))
     g.setAttribute('normal',attr(normal,true))
     g.setAttribute('color',attr(tint,true))
     g.setAttribute('pierSurface',attr(surface))
     g.setIndex(new T.BufferAttribute(index.slice(0,cursor),1))
     g.computeBoundingSphere()
     const m=new T.Mesh(g,material)
     m.name='Hudson · Pier '+p.id+' · '+name
     m.frustumCulled=true;m.matrixAutoUpdate=false;m.receiveShadow=true
     return m
   }
   return {at,deck,face,top,field,box,beam,mound,ellipse,rnd,finish,botanical,label}
 }
 // A small shared cutout sheet for close grass, shrubs and lettering.
 // Each blade follows its own wind-bent stem from a common root.
 function ink(T){
   const canvas=document.createElement('canvas')
   canvas.width=512;canvas.height=256
   const ctx=canvas.getContext('2d')
   let seed=125867
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   for(let tile=0;tile<4;tile++){
     ctx.save()
     ctx.translate((tile%2)*128,Math.floor(tile/2)*128)
     ctx.beginPath();ctx.rect(1,1,126,126);ctx.clip()
     const shrub=tile===0,reeds=tile===1,gold=tile===2
     const stems=shrub?17:reeds?86:67
     for(let i=0;i<stems;i++){
       const s=(i%2?-1:1)*rnd(),x=64+s*(shrub?38:32)+5*(rnd()-.5)
       const z=124-rnd()*8
       const tip=64+s*(shrub?54:57)+18*(rnd()-.5)
       const h=(17+rnd()*49)+s*s*31,kink=(x+tip)*.5+s*7
       const w=shrub?2.8:.58+rnd()*1.92
       const tone=shrub?'#3b5329':gold?'#b1a353':reeds?'#788040':'#6b7837'
       ctx.fillStyle=i%3===0?'#364927':i%3===1?tone:shrub?'#738443':'#98a253'
       ctx.beginPath()
       ctx.moveTo(x-w,z+6)
       ctx.quadraticCurveTo(kink-w,z*.65,tip,h)
       ctx.quadraticCurveTo(kink+w,z*.65,x+w,z+6)
       ctx.closePath();ctx.fill()
       if(shrub){
         for(let j=0;j<17;j++){
           const t=.18+.86*rnd(),u=1-t
           const a=x*u*u+2*kink*u*t+tip*t*t+(rnd()-.5)*14
           const b=z*u*u+2*z*.65*u*t+h*t*t+(rnd()-.5)*20
           ctx.fillStyle=['#3c5c2a','#718741','#91a24c','#48622c','#708143','#5c742d'][Math.floor(6*rnd())]
           ctx.beginPath()
           ctx.ellipse(a,b,2.13+3*rnd(),1.83+1.44*rnd(),(rnd()-.5)*PI,0,2*PI)
           ctx.fill()
         }
       }else if(i%4===0||gold&&i%2===0){
         ctx.save()
         ctx.translate(tip,h);ctx.rotate((tip-x)*.014)
         const color=reeds?'#cab06d':gold?'#e3c16d':'#a56865'
         for(let j=0;j<9;j++){
           ctx.fillStyle=j%4?color:'#d7cc98'
           ctx.beginPath();ctx.ellipse((j%2?1:-1)*rnd()*1.4,-1.15*j,1.14,.87+2.27*rnd(),(rnd()-.5)*.47,0,PI*2);ctx.fill()
         }
         ctx.restore()
       }
     }
     ctx.restore()
   }
   const titles=['PIER 25','PIER 26','PIER 34','PIER 40','LILAC','SHERMAN ZWICKER','HUDSON RIVER PARK','SERVICE ACCESS']
   for(let i=0;i<8;i++){
     const y=32*i
     ctx.fillStyle=i===4||i===5?'#f0e4c9':i===7?'#682518':'#152f3a'
     ctx.fillRect(256,y,256,32)
     if(i<4){
       ctx.fillStyle='#ce893d';ctx.fillRect(262,y+4,4,24)
       ctx.fillStyle='#e6e4d4';ctx.font='bold 24px Arial';ctx.fillText(titles[i],275,y+24)
       ctx.font='bold 12px Arial';ctx.fillText('HUDSON RIVER',392,y+15)
       ctx.fillText('PARK',392,y+27)
     }else{
       ctx.textAlign='center';ctx.font=i===4?'bold 27px Georgia':'bold 21px Arial'
       ctx.fillStyle=i===4||i===5?'#1a3138':'#ede5d4'
       ctx.fillText(titles[i],384,y+24,240)
       ctx.textAlign='left'
     }
   }
   const tex=new T.CanvasTexture(canvas)
   tex.name='Hudson · marsh stems and pier lettering'
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
   return tex
 }
 function finish(k){
   const {T}=k
   let seed=39405
   const n=128,bytes=new Uint8Array(4*n*n)
   for(let i=0;i<bytes.length;i++)bytes[i]=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>24
   const map=new T.DataTexture(bytes,n,n,T.RGBAFormat)
   map.name='Hudson · timber and stone grain'
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
   const night=k.daylight?.uniforms?.nyNight||{value:0},autumn=k.autumn||{value:0}
   const atlas={value:null}
   const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   m.name='Hudson · promenade, berths and marsh'
   m.onBeforeCompile=s=>{
     Object.assign(s.uniforms,{hrpNight:night,hrpAutumn:autumn,hrpNoise:{value:map},hrpAtlas:atlas})
     s.vertexShader='attribute vec3 pierSurface; varying vec4 hrpData; varying float hrpPlace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       hrpPlace=floor(pierSurface.z/16.);
       float detail=mod(pierSurface.z,16.);
       hrpData=vec4(pierSurface.xy*(detail>10.5?1./30000.:.01),detail,position.y);
     `)
     s.fragmentShader=`
       uniform sampler2D hrpNoise,hrpAtlas;
       uniform float hrpNight,hrpAutumn;
       varying vec4 hrpData;
       varying float hrpPlace;
       float hrpJoint(float x,float s,float d){
         float dist=abs(fract(x+.5)-.5);
         return (1.-smoothstep(s-d,s+d,dist))*(1.-smoothstep(.17,.58,d));
       }
     `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 hrp=hrpData.xy;
       float useType=hrpData.z;
       float tide=hrpData.w;
       vec2 rate=fwidth(hrp);
       float pixel=max(rate.x,rate.y);
       vec3 grain=texture2D(hrpNoise,hrp*.091).rgb-.5;
       vec3 pore=texture2D(hrpNoise,hrp*.472).rgb-.5;
       float nearDetail=1.-smoothstep(.13,.69,pixel);
       float joint=0.;
       if(useType>10.5){
         vec4 printColor=texture2D(hrpAtlas,hrp);
         if(printColor.a<.337)discard;
         diffuseColor.rgb*=printColor.rgb;
         if(useType<11.5)diffuseColor.rgb*=mix(vec3(1.),vec3(1.57,.886,.57),hrpAutumn);
       }else if(useType>.5&&useType<1.5){
         // Cross-course hardwood planks with staggered scarf joints.
         float plank=hrp.x*6.89;
         float band=hrp.y*.391+floor(plank)*.411;
         float seam=max(hrpJoint(plank,.024,.002+rate.x*4.1),hrpJoint(band,.0023,.001+rate.y*.244));
         float cut=texture2D(hrpNoise,vec2(plank*.0078125,hrp.y*.0014)).r-.5;
         joint=.251*grain.x+.233*pore.y+.29*cut*nearDetail-.62*seam*nearDetail;
       }else if(useType>1.5&&useType<2.5){
         float gap=max(hrpJoint(hrp.x*.418,.0028,.001+.209*rate.x),hrpJoint(hrp.y*.813,.0042,.001+.407*rate.y));
         joint=.218*grain.y+.246*pore.z-.388*gap;
       }else if(useType>2.5&&useType<3.5){
         joint=.37*grain.x+.53*pore.z+.036*cos(hrp.x*1.38)*(1.-smoothstep(.3,1.5,pixel));
         diffuseColor.rgb*=mix(vec3(1.),vec3(1.25,.88,.62),hrpAutumn);
       }else if(useType>3.5&&useType<4.5){
         float wave=cos(hrp.y*21.+grain.y*2.+sin(hrp.x*1.17));
         joint=.225*grain.y+.396*pore.x+.067*wave*nearDetail;
       }else if(useType>4.5&&useType<5.5){
         vec2 bank=vec2(hrp.x+hrp.y,tide);
         vec3 crust=texture2D(hrpNoise,bank*vec2(.076,.028)).rgb-.5;
         float damp=1.-smoothstep(-.4,.79,tide+.23*crust.y);
         diffuseColor.rgb*=mix(vec3(1.),vec3(.28,.413,.267),damp);
         joint=.51*crust.x+.28*grain.z;
       }else if(useType>7.5&&useType<8.5){
         diffuseColor.rgb*=mix(vec3(1.),vec3(2.16,1.055,.367),hrpAutumn);
         joint=.48*grain.z+.23*pore.x;
       }else if(useType>9.5){
         vec2 rock=hrp*vec2(.19,.12)+vec2(tide*.241,-tide*.192);
         vec3 vein=texture2D(hrpNoise,rock).rgb-.5;
         joint=.471*vein.x+.33*pore.z+.22*grain.y;
       }
       diffuseColor.rgb*=1.+joint;
     `).replace('#include <opaque_fragment>',`
       if(hrpPlace>2.5&&useType<10.5&&hrp.x<54.27&&abs(hrp.y-7.04)<4.13&&tide<7.09){
         float station=clamp(floor((hrp.x-1.73)/7.019+.5),0.,7.);
         vec2 offset=vec2(hrp.x-1.73-7.019*station,hrp.y-7.04);
         float pool=.32/(1.+.083*dot(offset,offset));
         outgoingLight+=vec3(.934,.815,.689)*(diffuseColor.rgb*pool+float(abs(useType-6.)<.5));
       }
       if(hrpData.z>8.5&&hrpData.z<9.5)outgoingLight+=vec3(3.13,.094,.019)*hrpNight;
       else if(hrpData.z>5.5&&hrpData.z<7.5){
         float soft=hrpData.z<6.5?1.:.186+.084*floor(fract((hrp.x+hrp.y)*.169)*3.);
         outgoingLight+=vec3(1.44,.763,.269)*soft*hrpNight;
       }else if(hrpNight>.004){
         // Reconstruct the actual lamp row nearest to this surface.
         // Only the south walk of Pier 34 has public lighting.
         float halo=.0;
         if(useType>10.5)halo=useType>11.5?.17:.034;
         else if(hrpPlace<2.5&&tide<12.){
           bool vent=hrpPlace>1.5;
           float stepX=vent?28.:23.4;
           float row=clamp(floor(.5+(hrp.x-12.)/stepX),0.,vent?10.:hrpPlace>.5?10.:11.);
           float width=vent?26.1:hrpPlace>.5?18.6:hrp.y>=0.||hrp.x>225.?19.5:
             20.9+.015*max(hrp.x-29.,.0);
           float z=vent?-hrp.y:abs(hrp.y);
           vec2 delta=vec2(hrp.x-12.-row*stepX,z-width+1.304);
           float r2=dot(delta,delta);
           halo=.748*(1.-smoothstep(66.,193.,r2))/(1.+.059*r2);
           // Preserve the grain under the paired lamps on Piers 25 and
           // 26. The solitary row on Pier 34 keeps its longer throw.
           if(!vent&&useType>.5&&useType<1.5)halo*=.70;
           halo*=smoothstep(-.42,1.864,tide);
           if(hrpPlace>.5&&!vent&&hrp.x>214.&&tide>4.67)
             halo+=.121*(1.-smoothstep(0.,3.43,min(abs(z-12.75),abs(hrp.x-265.))));
           if(hrpPlace<.5&&z<14.&&hrp.x>166.&&hrp.x<268.)halo+=.086;
           if(hrpPlace<.5&&hrp.y>19.&&hrp.x>110.)halo+=.133*(1.-smoothstep(5.,12.,tide));
           if(hrpPlace<.5&&hrp.y< -32.&&hrp.x>42.){
             float slip=clamp(floor((hrp.x-66.57)/18.2+.5),0.,6.);
             vec2 berth=hrp-vec2(66.57+slip*18.2,-39.023);
             float dist=dot(berth,berth);
             halo+=.422*(1.-smoothstep(42.,155.,dist))/(1.+.094*dist);
           }
           if(hrpPlace>.5&&!vent&&abs(hrp.x-79.19)<8.&&z<12.){
             float pad=clamp(floor((hrp.y+.52)/3.12+.5),-3.,3.);
             vec2 apron=vec2(abs(hrp.x-79.19)-2.104,hrp.y+.52-3.12*pad);
             halo+=.412*(1.-smoothstep(7.,21.,dot(apron,apron)))/(1.+.487*dot(apron,apron));
           }
           if(hrpPlace<.5&&hrp.x<5.&&hrp.x> -19.&&tide>1.){
             float idx=clamp(floor((hrp.y+36.4)/23.3+.5),0.,5.);
             vec2 d=hrp-vec2(-2.298,idx*23.3-36.4);
             float dist=dot(d,d);
             halo+=.69*(1.-smoothstep(61.,154.,dist))/(1.+.074*dist);
           }
         }else if(hrpPlace>1.5&&hrpPlace<2.5&&tide>11.81&&tide<36.){
           halo=.064*(1.-smoothstep(12.,34.,tide));
         }else if(hrpPlace>2.5&&tide<20.){
           float across=abs(hrp.y-7.);
           float row=clamp(floor(.5+(hrp.x-59.44)/40.43),0.,3.);
           vec2 pitch=vec2(hrp.x-59.44-row*40.43,across-37.);
           halo=(.144+.431/(1.+.0028*dot(pitch,pitch)))*(1.-smoothstep(49.,64.,across));
           if(tide>15.&&hrp.y< -51.)halo=.162;
         }
         outgoingLight+=hrpNight*vec3(.874,.506,.242)*halo*(diffuseColor.rgb+.019);
       }
       #include <opaque_fragment>
     `)
     k.weather?.bind(s,'pier')
     if(k.eco)k.night?.bind?.(s)
   }
   return {material:m,detail(){if(!atlas.value&&typeof document==='object')atlas.value=ink(T)},
      dispose(){m.dispose();map.dispose();atlas.value?.dispose()}}
 }
 function allot(p){
   const trees=p.trees=[],t=p.obstacle
   const tree=(u,v,h,r,species=1)=>{
     const [x,z]=p.xz(u,v)
     trees.push([x,p.deck(u,v)-.08,z,h,r,max(.118,h*.028),species,(u*13+v*27)%6.28])
     t(u,v,.42,.42)
   }
   if(p.id===25){
     // Comfortable doors and a continuous 3–4 m perimeter promenade.
     t(88.7,-8.5,25.8,10.7)
     t(87,7,15.6,5.6)
     t(36,2,7,7.1);t(54,-5,7,4);t(44,8.3,10,2.1)
     for(let i=0;i<6;i++)for(const side of sides){
       tree(18+i*8.7,side*(12.72+.57*sin(i*5.1)),5.78+.8*cos(i),2.64+.36*sin(i+side),i%3?1:6)
     }
     for(let i=0;i<8;i++)tree(104+i*8.43,(i%2?1:-1)*(10.83+cos(i)),4.1+i%3*.45,1.72,i%2?13:1)
     for(let i=0;i<3;i++){
       t(180+16*i-5,0,.16,.16);t(180+16*i+5,0,.16,.16)
     }
   }else if(p.id===26){
     t(7.52,8.1,10.4,22.7)
     t(33,12.46,14.31,6.56)
     t(79.19,-.52,4.18,20.12)
     t(193.46,-8.17,10.32,9.96)
     for(let i=0;i<9;i++)t(266.73,-10.84+i*2.69,1.95,1.82)
     for(let i=0;i<18;i++){
       const side=i%2?1:-1,u=23+i*2.92,v=side*(7.86+3.11*sin(3.6*i))
       if(u>27&&u<41&&v>8)continue
       tree(u,v,5.24+2.95*(.5+.5*sin(i*11.341)),2.12+.45*cos(i),[9,1,6,6,13][i%5])
     }
     for(let i=0;i<13;i++){
       tree(77+i*3.99,13.71-1.25*abs(cos(i)),5.28+1.26*cos(i),2.34+.45*sin(i),i%3?1:52)
     }
     for(let i=0;i<8;i++)tree(128+i*3.13,-10.47+1.53*cos(i),4.68+.42*i,1.82+.41*sin(i),i%2?1:9)
     for(let i=0;i<7;i++)tree(184+i*4.59,9.982+1.7*sin(i),3.77+.62*cos(i),1.46,i%2?39:13)
   }else if(p.id===34){
     t(289.43,1.83,17.52,34.8)
     t(15,21.63,.36,9.3)
     t(276,-21.87,.36,9.36)
   }else if(p.id===40){
     for(const s of sides)for(let i=0;i<4;i++)t(59.44+40.43*i,7.05+s*51.48,.351,.365)
   }
   parkFurniture(p,p,-1)
 }
 function base(p,b,band){
   const {face,box,field,beam,deck}=b
   const {id,len,W}=p
   if(id===40)return
   const spans=id===25?[[0,29,20.9,20.9],[29,225,20.9,23.84],[225,283,19.5,19.5]]:[[0,len,W,W]]
   const openings=id===25?null:id===26?[218,265,12.74]:[21,279,17.72]
   // Slab joints share exact endpoints with the top and side fascias.
   function slab(a,c,lo,hi,mat=paving,color=concrete){
     if(a===0&&c>12){
       slab(0,12,lo,hi,mat,color)
       slab(12,c,lo,hi,mat,color)
       return
     }
     const n=max(1,Math.ceil((c-a)/(a===0?2:6)))
     for(let i=0;i<n;i++){
       const u=a+(c-a)*i/n,w=a+(c-a)*(i+1)/n
       const d=lo(u),e=hi(u),f=lo(w),g=hi(w)
       const count=a===0?Math.ceil((e-d)/4.82):1
       for(let j=0;j<count;j++){
         const l=d+(e-d)*j/count,r=d+(e-d)*(j+1)/count
         const t=f+(g-f)*j/count,z=f+(g-f)*(j+1)/count
         face(color,[u,l,deck(u,l)],[w,t,deck(w,t)],[w,z,deck(w,z)],[u,r,deck(u,r)],mat)
       }
     }
   }
   function edge(a,c,va,vc,turn=false,inside=false){
     const length=turn?abs(vc-va):abs(c-a),count=max(1,Math.ceil(length/5.42))
     const intervals=band===0?count:band===1?count*2:count
     const spot=(i,h)=>{
       const u=a+(c-a)*i/intervals,v=va+(vc-va)*i/intervals
       return [u,v,deck(u,v)+h]
     }
     for(let i=0;i<intervals;i++){
       const A=spot(i,0),B=spot(i+1,0)
       if(band===0){
         const u=A[0],v=A[1],w=B[0],z=B[1]
         const a1=spot(i,-.47),b1=spot(i+1,-.47)
         face(0x9e9787,A,B,b1,a1,paving)
         if(!inside&&id!==34&&!(id===26&&u>=218)){
           face(0x615c55,a1,b1,[w,z,-.61],[u,v,-.61],piling)
         }
         if(!turn||length>5){
           const top=deck(u,v)
           if(id===34||inside||id===26&&u>218)box(0x544941,u,v,-.56,.52,.52,top+.11,piling)
           else if(i%2===0)box(0x4c453f,u,v,-.52,.52,.57,top+.62,piling)
         }
       }else if(band===1){
         box(steel,A[0],A[1],A[2],.084,.084,1.08)
         beam(id===26?0x9e6741:0x5a6260,spot(i,1.092),spot(i+1,1.092),.108,.086)
         beam(steel,spot(i,.21),spot(i+1,.21),.055,.076)
         if(!turn&&!inside&&i%3===1)box(0x494037,A[0],A[1],-.58,.219,.368,A[2]+.74,piling)
       }else{
         for(let h of [.408,.61,.81])beam(steel,spot(i,h),spot(i+1,h),.023)
         if(!turn&&!inside&&i%5===0){
           const s=va<0?-1:1,x=A[0],v=A[1]-.28*s
           box(0x495056,x,v,A[2],.29,.27,.116)
           box(0x303338,x,v,A[2]+.115,.17,.16,.28)
           box(0x505558,x,v,A[2]+.38,.47,.198,.123)
         }
       }
     }
   }
   for(const [a,c,l,r]of spans){
     const lo=u=>-l-(r-l)*(u-a)/(c-a),hi=()=>W,left=u=>lo(u)+3.12,right=()=>W-3.12
     if(!band){
       if(openings){
         const [start,end,w]=openings
         slab(a,start,left,right)
         slab(start,end,left,()=>-w)
         slab(start,end,()=>w,right)
         slab(end,c,left,right)
       }else slab(a,c,left,right)
       slab(a,c,lo,left,wood,0x987d63)
       slab(a,c,right,hi,wood,0x987d63)
     }
     edge(a,c,-l,-r)
     edge(a,c,W,W)
   }
   if(openings){
     const [a,c,v]=openings
     for(const s of sides)edge(a,c,s*v,s*v,false,true)
     edge(a,a,-v,v,true,true);edge(c,c,-v,v,true,true)
   }
   edge(len,len,-p.edge(len),W,true)
   if(id===25)edge(225,225,-23.84,-19.5,true)
   if(!band){
     // A narrow concrete coping protects the ends of timber boards.
     for(const s of sides)field(0x736854,1,s*(W-3.27),id===26?217.97:len,s*(W-3.05),.032,paving)
   }
 }
 // Berths are outside the ferry routes. The historic tender has a
 // rounded stern and a casemate, the restaurant schooner a fine bow,
 // bowsprit and two gaffs. The small yachts are shown under bare poles.
 function vessel(b,band,model,u,v,L,B,angle,paint){
   const {face,box,beam,ellipse}=b
   const c=cos(angle),s=sin(angle),steam=model===1,schooner=model===2
   const main=steam||schooner,H=steam?2.51:schooner?1.91:.516
   const at=(x,z,y)=>[u+x*c-z*s,v+x*s+z*c,y]
   const fit=(col,x,z,y,l,d,h,k=0)=>{
     const q=at(x,z,y)
     if(abs(s)<.01)box(col,q[0],q[1],y,l,d,h,k)
     else beam(col,at(x-l*.5,z,y+h*.5),at(x+l*.5,z,y+h*.5),d,h,k)
   }
   const ropeFrom=(col,a,d,r)=>beam(col,at(...a),at(...d),r)
   const outline=main?[[-.48,.21],[-.41,.41],[-.29,.5],[.21,.5],[.37,.338],[.46,.17],[.5,.016]]:
                      [[-.46,.32],[-.24,.5],[.18,.47],[.41,.213],[.5,.025]]
   if(!band){
     const hull=outline.concat(outline.slice().reverse().map(([x,z])=>[x,-z]))
     const point=([x,z],f,h)=>at(x*L*f,z*B*f,h+max(0,x-.21)*H*.55)
     for(let i=0;i<hull.length;i++){
       const a=hull[i],d=hull[(i+1)%hull.length],A=point(a,1,H),D=point(d,1,H)
       face(paint,point(a,.893,-.74),point(d,.893,-.74),point(d,1,H*.88),point(a,1,H*.88),piling)
       face(main?0xe0d9c9:0x31414d,point(a,1,H*.88),point(d,1,H*.88),D,A)
       face(main?0xa8825d:0xe3e0d4,A,D,at(0,0,H),null,wood)
     }
     if(steam){
       fit(0xe6e0d4,-3,0,H,26,7.25,2.76)
       fit(0xa2a29b,-3,0,H+2.76,27,7.87,.23)
       fit(0xf0e8d5,5,0,H+2.99,8.72,5.32,2.25)
       fit(0x363d43,5,0,H+4.02,8.93,5.39,.855,pane)
       fit(0x8b7562,5,0,H+5.225,9.65,6.044,.28)
       fit(0xc88a47,-5,0,H+3,2.58,2.42,5.36)
       fit(0x202328,-5,0,H+8.36,2.62,2.46,1.25)
       for(const x of [-20.7,16.2]){
         fit(0xe4d6ad,x,0,H,.348,.348,15)
         fit(0xe7dbba,x,0,H+12,.221,6.42,.199)
       }
     }else if(schooner){
       fit(0xe9e1c6,-10,0,H,6.44,5.5,1.76)
       for(const x of [-6.2,8.83]){
         fit(0xc59a63,x,0,H,.39,.39,x<0?24.73:21.86)
         fit(0xded9c8,x,0,H+13.69,.21,5.19,.234)
         fit(0xaf8049,x-5.9,0,H+3.73,12.08,.24,.33)
         fit(0xdad7cc,x-5.72,0,H+4.11,11.85,.78,.688)
       }
       ropeFrom(0x795739,[L*.43,0,H+.41],[L*.64,0,H+1.72],.295)
       for(let i=0;i<18;i++){
         const x=-3.95+i*.611
         const shade=i%2?0xd5a044:0xefe6cc
         for(const j of sides)face(shade,at(x,0,H+3.52),at(x+.618,0,H+3.52),at(x+.618,j*3.6,H+2.79),at(x,j*3.6,H+2.79))
       }
     }else{
       fit(0xede9de,0,0,H,L*.472,B*.606,.312)
       fit(0x375162,.004*L,0,H+.312,L*.296,B*.409,.553)
       if(model===3)fit(0xb5ada2,.82,0,H,.116,.116,L*1.083)
       else fit(0x39516a,-2.75,0,H,L*.24,B*.72,.594)
     }
   }else if(band===1){
     if(main){
       for(const j of sides){
         for(let i=0;i<outline.length-1;i++){
           const [x,z]=outline[i],[xx,zz]=outline[i+1]
           ropeFrom(0xd6d0bf,[x*L,j*z*B,H+.788],[xx*L,j*zz*B,H+.788],.084)
           fit(0xbbb9ab,x*L,j*z*B,H,.094,.094,.84)
         }
         for(let i=0;i<7;i++){
           const x=-14.65+i*4.56
           fit(0x222830,x,j*B*.504,H*.345,.48,.34,1.089)
         }
         if(steam){
           for(let i=0;i<10;i++){
             fit(0x192733,-13.82+i*2.39,j*3.645,H+1.07,.967,.102,.943,pane)
           }
           fit(0x9e5e29,-10.9,j*3.43,H+3.56,5.8,1.62,.785)
           ropeFrom(0xcead73,[16.2,0,H+12.05],[L*.41,j*2,H+1.1],.104)
           ropeFrom(0xcead73,[-20.7,0,H+12.38],[-L*.273,j*3.8,H+1.1],.104)
         }else{
           for(let i=0;i<4;i++){
             const x=-3+i*2.83
             fit(0xede2ce,x,j*2.56,H+.459,1.22,1.06,.124)
             fit(0x6d5143,x,j*2.52,H,.15,.15,.55)
             fit(0x8c643d,x,j*3.48,H,.09,.09,2.83)
           }
           for(const x of [-6.2,8.83]){
             ropeFrom(0x7e745b,[x,0,H+13.7],[x-2.14,j*3.96,H+.33],.077)
             ropeFrom(0x725136,[x,0,H+6.9],[x-8.72,0,H+10.012],.169)
           }
         }
       }
       if(schooner){
         for(const h of [15,20])ropeFrom(0x908369,[L*.631,0,H+1.76],[8.83,0,H+h],.06)
         ropeFrom(0x918876,[8.83,0,H+20.9],[-6.2,0,H+23.6],.06)
         ropeFrom(0x918876,[-6.2,0,H+23.6],[-20.4,0,H+1.23],.06)
       }
       for(const j of sides)ropeFrom(0xb6a88c,[j*L*.33,-B*.41,1.2],[j*L*.392,19.14-v,2.45],.074)
     }else if(model===3){
       ropeFrom(0xb7b4ab,[.82,0,H+L*1.063],[-.459*L,0,H+.26],.034)
       ropeFrom(0xc3c5c5,[.82,0,H+L*1.063],[.454*L,0,H+.19],.034)
       fit(0xd6d8cb,-.141*L,0,H+1.42,L*.437,.212,.24)
       const [x,z]=at(L*.716,.15,-.23)
       ellipse(0xe6bfb1,x,z,-.224,.407,.407)
     }
   }else if(main){
     cabin(b,steam,u,v)
     for(let i=0;i<26;i++){
       const x=-L*.32+i*.025*L
       for(const j of sides)fit(0xede9db,x,j*(B*.479),H,.052,.052,.77)
     }
     for(const x of [-.359*L,.35*L]){
       fit(0xded8c2,x,-B*.368,H+1.92,.16,.16,.34,lamp)
       ropeFrom(0x877855,[x,-B*.368,H+1.92],[x,-B*.368,H+.32],.082)
     }
   }
   if(!main&&band)fitting()

   // The shallow slips are visible from handrail height. Keep the
   // sunshade, brushed aluminium, dark companionway and swim ladder in
   // the close batch while the mast and sheer line persist in flight.
   function fitting(){
     const sail=model===3
     const canvas=paint===0x39596a?0xbfc6c3:paint===0xc2d0d4?0x773828:0x213653
     const alloy=0xc3c8c7,trim=0xa16f45,glass=0x1d323d,ivory=0xe6dfcd
     const atx=(x,z,y)=>at(x*L,z*B,H+y)
     function bar(A,D,r=.032,col=alloy){beam(col,atx(...A),atx(...D),r)}
     if(band===1){
       // Sloping windscreen across the deckhouse.
       face(0x385462,atx(.241,-.276,.284),atx(.241,.276,.284),
         atx(.157,.224,.831),atx(.157,-.224,.831),pane)
       for(const j of sides){
         face(glass,atx(.241,.276*j,.27),atx(.154,.226*j,.824),
           atx(-.147,.229*j,.809),atx(-.214,.304*j,.258),pane)
         face(0x123044,atx(.123,.305*j,.232),atx(.103,.305*j,.53),
           atx(-.168,.305*j,.504),atx(-.192,.305*j,.216),pane)
         bar([-.184,.309*j,.209],[.138,.309*j,.209],.056,trim)
       }
       fit(0xe9dfc9,.023*L,0,H+.903,.298*L,.585*B,.094)
       fit(0x263544,-.211*L,0,H+.074,.094,.204*B,.641,pane)
       face(0xcfc9b4,atx(-.207,-.308,.26),atx(-.207,.308,.26),
         atx(-.151,.232,.844),atx(-.151,-.232,.844))
       if(sail){
         fit(canvas,-.124*L,0,H+1.418,L*.488,.216,.236)
         const upper=H+L*.961
         ropeFrom(0x88837b,[.82,0,upper],[-.197*L,B*.41,H+.089],.021)
         ropeFrom(0x88837b,[.82,0,upper],[-.197*L,-B*.41,H+.089],.021)
         fit(0xe6ded0,.82,0,H+L*1.062,.111,.116,.217,lamp)
       }else{
         for(const j of sides){
           bar([-.221,j*.29,.419],[-.264,j*.26,1.926],.074)
           bar([-.417,j*.29,.636],[-.346,j*.26,1.879],.073)
         }
         face(canvas,atx(-.429,-.357,1.911),atx(-.429,.357,1.911),
           atx(-.171,.366,1.954),atx(-.171,-.366,1.954))
         fit(0x435159,-.462*L,0,H-.378,.891,.685,.899)
         fit(0xdad7cc,-.475*L,0,H+.52,.698,.678,.091)
       }
       // A single low mast lamp keeps moored boats legible at night.
       if(!sail||v> -62){
         bar([-.093,0,.982],[-.093,0,1.53],.051)
         fit(0xffe3a4,-.093*L,0,H+1.49,.178,.137,.168,lamp)
       }
     }else{
       for(const j of sides){
         // Pulpit follows the bow taper. The lifelines end before
         // the open transom and the pair of fenders beside each slip.
         const posts=[[-.408,.34],[-.229,.473],[.047,.449],[.196,.411],[.386,.2],[.483,.037]]
         let prior
         for(const [x,z] of posts){
           const h=(x>.23?.635:.522)+.053*x
           bar([x,z*j,.013],[x,z*j,h],.032)
           const here=[x,z*j,h]
           if(prior)bar(prior,here,x<.196?.018:.036)
           prior=here
         }
         for(const sx of [-.167,.096]){
           const f=atx(sx,j*.507,-.43)
           box(0xeeead9,f[0],f[1],f[2],.162,.176,.613)
           bar([sx,j*.507,.193],[sx+.007,j*.456,.446],.026,0x857769)
         }
         bar([.24,.28*j,.287],[.153,.235*j,.85],.059,ivory)
         bar([.156,.233*j,.843],[-.218,.261*j,.83],.062,ivory)
         bar([-.176,.316*j,.204],[-.176,.247*j,.816],.06,ivory)
         for(const x of [-.081,.038])bar([x,.307*j,.219],[x,.303*j,.552],.064,ivory)
       }
       bar([.238,0,.296],[.16,0,.823],.068,ivory)
       fit(0x354351,.294*L,0,H+.029,.66,.79,.066)
       fit(0xcbd3d2,.317*L,0,H+.099,.143,.864,.102)
       for(const j of sides){
         bar([-.471,.226+j*.054,.149],[-.487,.226+j*.054,-.561],.038)
       }
       for(let n=0;n<3;n++)bar([-.478,.168,.07-.216*n],[-.478,.28,.07-.216*n],.044)
     }
   }
 }
 // The plate windows, fenders and reefing stays are close-range detail
 // on the two berth-side profiles. Their positions use the same deck
 // heights as the coarse hulls.
 function cabin(b,steam,x,z){
   const {face,box,beam,label}=b,H=steam?2.51:1.91
   const w=steam?3.625:2.75,lo=steam?-16:-13.22,hi=steam?10:-6.78
   const height=steam?2.76:1.76
   const glass=0x18333e,frame=0xd6cdb7,woodTrim=0x714c32
   for(const side of sides){
     const a=x+(side<0?lo:hi),front=a+side*.037
     const door=z+side*(steam?2.71:1.91)
     box(woodTrim,front,door,H+.025,.083,.874,steam?2.235:1.65,wood)
     box(glass,front+side*.06,door,H+.976,.066,.61,steam?.861:.52,pane)
     box(0xb29c69,front+side*.09,door-.251,H+.819,.093,.144,.075)
     const count=steam?4:3
     for(let j=0;j<count;j++){
       const v=z+(j-.5*(count-1))*1.02
       const h=steam?.918:.574
       box(0x857058,front,v,H+.78,.064,.93,h+.128)
       box(glass,front+side*.046,v,H+.847,.071,.81,h,pane)
       box(frame,front+side*.094,v,H+.852,.05,.052,h)
       box(0xbcb6a4,front+side*.084,v,H+.759,.099,.995,.084)
     }
     const y=H+(steam?1.989:1.448)
     box(woodTrim,front,z,y,.203,steam?3.46:3.93,.42)
     label(steam?4:5,front+side*.109,z,y+.036,steam?3.31:3.83,.346,side*PI*.5)
     box(0xefe4ce,a+side*.145,z,H+height-.21,.313,w*1.935,.16)
     if(steam){
       for(let n=0;n<7;n++){
         const v=z-2.36+n*.78
         box(frame,x+5+side*4.503,v,H+4.014,.105,.096,.896)
       }
       for(let n=0;n<8;n++){
         const u=x-15.05+n*3.44
         box(frame,u,z+side*(w+.334),H,.086,.086,2.791)
       }
       box(0x414846,x-2.8,z+side*(w+.213),H+.211,25.91,.316,.146)
       for(let i=0;i<5;i++){
         const y=H+3.48+.973*i
         box(0x664522,x-5,z+side*1.226,y,2.616,.08,.075)
       }
       beam(0xd2b781,[x+15.99,z+side*.152,H+9.953],[x+20.341,z+side*1.014,H+3.19],.155)
       beam(0xbca06c,[x+20.3,z+side*1.014,H+3.19],[x+20.3,z+side*1.014,H+1.144],.074)
       box(0x586267,x+20.316,z+side*1.014,H+.817,.43,.49,.371)
     }else{
       box(0x77502c,x-10,z+side*2.823,H+1.567,6.68,.184,.181)
       for(let i=0;i<5;i++)box(glass,x-12.316+i*1.09,z+side*2.776,H+.742,.827,.093,.609,pane)
       for(let i=0;i<9;i++){
         const u=x-3.64+i*1.24
         box(0xa77832,u,z+side*3.557,H+2.557,.588,.045,.229)
         box(0xf5e7bc,u+.606,z+side*3.557,H+2.557,.607,.048,.229)
         if(i%2===0){
           box(0xe2ac5d,u,z+side*3.51,H+2.201,.118,.139,.113,lamp)
           beam(steel,[u,z+side*3.51,H+2.29],[u,z+side*3.51,H+2.67],.036)
         }
       }
       for(const u of [-6.2,8.83]){
         const h=H+(u<0?23.74:20.84)
         beam(0x8e805f,[x+u,z,H+12.61],[x+u-1.64,z+side*4.04,H+.91],.057)
         beam(0x756449,[x+u,z,H+12.61],[x+u-.29,z+side*4.04,H+.91],.044)
         for(let j=0;j<12;j++){
           const q=j*.054
           beam(0x796b50,[x+u-1.64*(1-q),z+side*4.04*(1-q),H+.91+q*11.7],
            [x+u-.29*(1-q),z+side*4.04*(1-q),H+.91+q*11.7],.031)
         }
         for(let i=0;i<9;i++)box(0x80603b,x+u-11.05+i*1.28,z+side*.376,H+4.089,.081,.058,.726)
         beam(0x8d6744,[x+u,z,h],[x+u-11.82,z,H+4.58],.047)
       }
     }
     // Red-orange life rings on bright metal brackets.
     const u=x+(steam?5.63:-8.66),v=z+side*(w+.449),h=H+1.051
     const point=(i,r)=>[u+cos(i*PI/8)*r,v,h+sin(i*PI/8)*r]
     for(let i=0;i<16;i++){
       face(i%4===0?0xeee6cf:0xbd4523,point(i,.215),point(i,.374),point(i+1,.374),point(i+1,.215))
     }
   }
   for(const u of steam?[-20.7,16.2]:[-6.2,8.83]){
     const h=H+(steam?15:u<0?24.73:21.86)
     box(0xe8d2a0,x+u,z,h,.187,.186,.281,lamp)
   }
 }
 function basin(p,b,band){
   const {box,beam}=b
   vessel(b,band,1,151,26.4,52.7,9.81,0,0x263a42)
   vessel(b,band,2,247,25.58,43.24,8.46,0,0x202e39)
   const yachts=[0xe2ded5,0xf6ebde,0x39596a,0xe6e7e4,0xeeede5,0xc2d0d4]
   if(band<2)for(let i=0;i<11;i++){
     const u=79+(i%6)*42+(i<6?0:17)+sin(i*6.81)*7
     const v=(i<6?-81:-131)+sin(i*4.17)*12
     vessel(b,band,i===3||i===7?0:3,u,v,9.2+sin(i*12.43)*2.63,3.4+.32*cos(3*i),1.267+.33*sin(i*2.42),yachts[i%6])
   }
   for(let i=0;i<7;i++)if(i!==2)vessel(b,band,i%2?0:3,62+i*18.2,-48.6,10.3,3.5,1.54,yachts[(i+2)%6])
   if(!band){
     box(0x80654e,121,-40,-.66,146,3.13,1.08,wood)
     box(0x84715e,52,-50.5,-.66,6.04,30.6,1.09,wood)
     for(let i=0;i<8;i++){
       const u=56.25+i*18.2
       box(0xa28b6d,u,-48.31,-.64,1.446,13.57,.995,wood)
       for(let v of [-39.05,-55.71]){
         box(0x584e40,u,v,-.69,.449,.449,3.95,piling)
         box(0xe7dfcb,u,v,3.26,.464,.464,.237)
       }
     }
   }else if(band===1){
     for(const v of [-41.53,-38.451])box(0x363b3c,121,v,.115,146,.113,.161)
   }

   // Each mooring line follows the cleat on its own finger dock.
   // A shallow catenary keeps the slack above the water surface.
   if(band===2){
     const line=(a,b)=>{
       const middle=[.5*(a[0]+b[0]),.5*(a[1]+b[1]),.5*(a[2]+b[2])-.186]
       beam(0x887b62,a,middle,.034)
       beam(0x887b62,middle,b,.034)
       box(0x7b7770,b[0],b[1],b[2]-.151,.194,.115,.154)
       box(0x9e9c92,b[0],b[1],b[2]-.021,.341,.124,.063)
     }
     for(let i=0;i<7;i++){
       const x=62+i*18.2
       if(i!==2){
         line([x-.14,-43.58,.585],[x-1.06,-41.31,.568])
         line([x-1.48,-51.18,.547],[x-5.24,-53.44,.499])
       }
       const v=-39.023
       box(0x53646c,x+4.57,v,.408,.558,.561,1.39)
       box(0xb9b9ae,x+4.57,v,1.743,.587,.592,.113)
       box(0xf8e7c3,x+4.57,v,1.837,.492,.494,.128,lamp)
       box(0x756a59,x+4.57,v-.309,.873,.332,.092,.465)
     }
   }
   // A short hinged transition joins the sloping gangways to the
   // decking. The waterfront gate stays closed to public walkers.
   for(const x of [83,174]){
     const low=.42,high=p.Y,v=-p.edge(x),z=-39.07
     const at=(t,side,h)=>[x+7.3*t+side,v+(z-v)*t,high+(low-high)*t+h]
     if(!band){
       beam(0x979287,at(0,0,-.102),at(1,0,-.102),2.215,.248,wood)
       box(0x8b837a,x,v-.125,high-.134,2.41,1.116,.188,paving)
       box(0x767367,x+7.3,z+.156,low-.136,2.45,1.079,.192,paving)
     }else if(band===1){
       for(const s of sides){
         beam(cap,at(0,s*1.023,1.114),at(1,s*1.023,1.114),.094)
         beam(steel,at(0,s*1.023,.415),at(1,s*1.023,.415),.047)
         for(let i=0;i<=8;i++)beam(steel,at(i/8,s*1.023,0),at(i/8,s*1.023,1.092),.087)
       }
       box(0x234451,x,v+.037,high+.693,2.069,.134,.342)
     }else{
       for(let j=0;j<=13;j++){
         const u=x-1.14+j*.175
         box(0x636a63,u,-p.edge(u),high+.14,.038,.048,.94)
       }
       b.label(7,x,v+.114,high+.74,1.869,.234,0)
       for(let i=1;i<28;i++)beam(0x565a54,at(i/28,-1.018,.026),at(i/28,1.018,.026),.041,.017)
     }
   }
 }
 function rail(b,a,c,v,band,double=true){
   if(!band)return
   const {deck,box,beam}=b
   const count=Math.ceil((c-a)/3.15)
   for(let i=0;i<count;i++){
     const x=a+i*(c-a)/count,y=a+(i+1)*(c-a)/count
     if(band===1){
       box(steel,x,v,deck(x,v),.116,.116,1.11)
       beam(0x89603f,[x,v,deck(x,v)+1.086],[y,v,deck(y,v)+1.086],.13,.113)
     }else if(double){
       for(const h of [.29,.64])beam(steel,[x,v,deck(x,v)+h],[y,v,deck(y,v)+h],.032)
     }
   }
 }
 function parkFurniture(p,b,band){
   const {deck,box,beam}=b
   const {id,len}=p
   if(id===40)return
   const far=id===26?263:len-6,interval=id===34?28:23.4
   for(let i=0,u=12;u<far;i++,u+=interval){
     for(const s of sides){
       const w=s<0?p.edge(u):p.W,v=s*(w-.827),y=deck(u,v)
       if(id===34&&s>0)continue
       if(band===-1){
         p.obstacle(u,v,.315,.315)
         if(i%2===0)p.obstacle(u+.56,v,.508,.484)
         if(i%3!==0&&!(id===25&&u+4.13>210&&u+4.13<230))
           p.obstacle(u+4.13,s*(w-1.324),2.78,.601)
         continue
       }
       if(!band){
         box(0x3d474d,u,v,y,.148,.148,4.784)
         box(0x374344,u,v-s*.173,y+4.718,.417,.737,.166)
         box(0xe9debf,u,v-s*.196,y+4.637,.327,.677,.102,lamp)
         b.fixture?.(u,v-s*.196,y+4.637)
       }else if(band===1){
         box(0x545f63,u,v,y,.313,.313,.741)
         if(i%2===0){
           box(0x495451,u+.56,v,y,.508,.484,.914)
           box(0x1f2526,u+.56,v,y+.916,.389,.312,.036)
         }
       }
       if(i%3===0||!band)continue
       const vv=s*(w-1.324),x=u+4.13,h=deck(x,vv)
       if(id===25&&x>210&&x<230)continue
       if(band===1){
         box(0x926348,x,vv,h+.387,2.78,.563,.11,wood)
         box(0x976448,x,vv+s*.24,h+.51,2.78,.115,.356,wood)
         for(const j of sides)box(steel,x+j*.883,vv,h,.094,.393,.387)
       }else{
         for(let j=-2;j<=2;j++)box(0x543c2c,x,vv+j*.091,h+.498,2.77,.009,.008)
         for(let j of sides){
           beam(0x37474a,[x+j*1.346,vv-s*.21,h+.47],[x+j*1.346,vv-s*.21,h+.712],.052)
           beam(0x37474a,[x+j*1.346,vv-s*.21,h+.712],[x+j*1.346,vv+s*.229,h+.712],.052)
         }
       }
     }
   }
 }
 function pitch(b,u,v,L,W,level=false){
   const {field,box,beam,deck}=b
   const a=u-L*.5,c=u+L*.5,d=v-W*.5,e=v+W*.5
   const thick=level?.254:.153
   for(let j=0;j<10;j++){
     field(j%2?0x417047:0x487a4c,a+j*L*.1,d,a+(j+1)*L*.1,e,.031,grass)
   }
   for(const s of sides){
     const z=v+s*(W*.5-.93),x=u+s*(L*.5-1.47)
     field(line,a+1.47,z-thick*.5,c-1.47,z+thick*.5,.063)
     field(line,x-thick*.5,d+.93,x+thick*.5,e-.93,.064)
     const w=W*.189,w1=W*.094,x1=x-s*L*.134
     field(line,x1-thick*.5,v-w,x1+thick*.5,v+w,.065)
     for(const j of sides){
       field(line,min(x,x1),v+j*w-thick*.5,max(x,x1),v+j*w+thick*.5,.065)
       box(0xece8d2,x,v+j*w1,deck(x,v+j*w1),.094,.094,level?2.39:1.44)
     }
     box(0xeee8da,x,v,deck(x,v)+(level?2.39:1.44),.12,2*w1,.106)
   }
   field(line,u-thick*.5,d+.93,u+thick*.5,e-.93,.068)
   const r=W*.133
   const point=t=>{
     const x=u+r*cos(t),z=v+r*sin(t)
     return [x,z,deck(x,z)+.089]
   }
   for(let j=0;j<24;j++)beam(line,point(j*PI/12),point((j+1)*PI/12),thick,.023)
 }
 function pier25(p,b,band){
   const {box,beam,mound,face,field,top,ellipse,rnd}=b
   const y=p.Y
   if(!band){
     // The play yard has rubber surfacing, shade sails and water jets.
     field(0x788884,13,-13.8,70,13.63,.028,paving)
     ellipse(0x3b8082,35,2,y+.045,10.2,8.82)
     ellipse(0x526f80,54,-4,y+.048,8.91,7.44)
     for(const [u,v] of [[35,2],[54,-4]]){
       for(const j of sides)for(const s of sides)box(steel,u+j*2.55,v+s*2.29,y,.16,.16,4.627+.199*s)
       const shade=u<40?0xdbc994:0x9d4938
       face(shade,[u-2.68,v-2.56,y+4.52],[u+2.68,v-2.56,y+4.52],[u,v,y+5.25],[u-2.68,v+2.56,y+4.85])
       face(shade,[u,v,y+5.25],[u+2.68,v-2.56,y+4.52],[u+2.68,v+2.56,y+4.85],[u-2.68,v+2.56,y+4.85])
       box(0x9f6645,u,v,y+1.57,4.9,4.13,.252,wood)
       beam(0xcc853e,[u-2.33,v,y+1.78],[u-6.22,v,y+.236],1.12,.124)
     }
     for(let j=0;j<3;j++){
       const x=76+j*8.89
       box(0x384647,x,7.2,y, .166,.166,3.66)
       face(j%2?0x7e4431:0xc1a67d,[x-4.55,3.42,y+3],[x+4.29,3.42,y+3],[x+2.1,10.7,y+3.42],null)
     }
     box(0x654838,87,7,y,14.56,3.92,2.49,wood)
     box(0x282e32,87,7,y+2.49,14.96,4.31,.194)
     box(0x2a3636,87,4.985,y+.98,12.1,.086,1.025,pane)
     for(const side of sides)field(0x637643,16,side*11.48,70,side*14.6,.073,grass)
     // Miniature links. Six bends of three holes flank the path.
     field(0xa99d83,101,-15.43,168,14.31,.054,paving)
     for(let i=0;i<18;i++){
       const x=107+10.8*(i%6),v=-10.26+9.18*Math.floor(i/6),turn=i%2?1:-1
       ellipse(0x506f45,x,v,y+.076,4.39,3.07+.39*sin(i*2.125),grass,10)
       ellipse(0x779b4a,x+turn*.508,v+.23,y+.091,3.49+.37*cos(i*2.28),1.741+.38*cos(i*2.016),grass,11)
       ellipse(0x77994a,x-turn*1.74,v-1.21,y+.087,1.54+.439*sin(i*4.231),1.13,grass,9)
       mound(0x81786b,x-turn*3.48,v+2.814,y+.032,1.19,1.029,.475+.236*(i%3),stone,8)
     }
     // Three beach courts and turf play space at the water end.
     field(0xdbc193,169,-14.73,224,13.28,.048,sand)
     for(let i=0;i<3;i++){
       const x=180+16*i
       for(const j of sides){
         box(0x9a4f28,x+j*5,0,y,.123,.14,2.941)
         top(0xe9d2a2,x+j*4-.067,-8,x+j*4+.067,8,y+.074)
         top(0xe9d2a2,x-4,j*8-.067,x+4,j*8+.067,y+.074)
       }
       box(0xb8452c,x,0,y+2.397,10.1,.116,.164)
     }
     field(0x3e623e,228.2,-14.756,267.454,14.38,.019,grass)
     pitch(b,247.58,-.09,35.5,24.6)
     field(0xa28564,268,-16,282.95,16,.068,wood)
   }else if(band===1){
     for(const j of sides)rail(b,13,70,j*14.58,1)
     for(let j=0;j<7;j++){
       const x=43+j*1.47
       box(0x42626b,x,8.15,y,.103,.103,3.03)
       if(j<6)box(0x416568,x+.735,8.15,y+3,1.56,.118,.122)
     }
     for(let i=0;i<18;i++){
       const x=107+10.8*(i%6),v=-10.26+9.18*Math.floor(i/6),turn=i%2?1:-1
       const r=x+turn*2.33
       box(0xd5d3bb,r,v+.18,y,.035,.035,1.265)
       face(i%3?0xb83927:0xd6bd49,[r,v+.18,y+1.245],[r+.508,v+.18,y+1.09],[r,v+.18,y+.893],null)
       ellipse(0x363632,r,v+.18,y+.098,.073,.073)
       for(let j=0;j<5;j++){
         mound(0x697c46,x-4.45+rnd()*.74,v-3.11+j*.477,y+.021,.47,.54,.43+.62*rnd(),leaf,5)
       }
     }
     for(const s of sides){
       for(let x=169;x<=224;x+=6.0625)box(0x505654,x,s*13.03,y,.105,.105,4.33)
       box(steel,196.5,s*13.03,y+4.247,55,.062,.065)
       for(let i=0;i<8;i++)box(0x405350,231.1+i*4.72,s*13.85,y,.11,.11,3.974)
       box(0x42524d,247.6,s*13.85,y+3.95,33.32,.084,.084)
     }
     for(let i=0;i<3;i++){
       const x=180+16*i
       for(let j=0;j<8;j++)box(0x766449,x,0,y+1.494+.118*j,9.46,.023,.024)
       for(let j=0;j<28;j++)box(0x735846,x-4.66+j*.345,0,y+1.48,.023,.024,.935)
     }
   }else{
     for(const s of sides)rail(b,13,70,s*14.58,2)
     for(let i=0;i<9;i++){
       const x=74+i*3.28
       box(0x674c34,x,-1.77,y+.748,1.92,.74,.09,wood)
       for(const j of sides){
         box(0x795638,x,-1.77+j*.697,y+.412,1.92,.312,.084,wood)
         box(steel,x+j*.77,-1.77,y,.087,.65,.774)
       }
     }
   }
   basin(p,b,band)
 }
 function pier26(p,b,band){
   const {field,deck,mound,box,face,beam,ellipse,top,rnd}=b
   const y=p.Y
   if(!band){
     // The narrow white-oak promenade follows the grade to a raised
     // horseshoe boardwalk above the estuarine test garden.
     field(0xac865e,12,-14.79,217.97,14.79,.04,wood)
     // The elevated overlook is one continuous timber course, including
     // the outside walkways beyond the gardens' concrete edge strip.
     field(0xac865e,265,-18.57,271.97,18.57,.044,wood)
     for(const s of sides)field(0xac865e,217.97,s*12.755,265,s*18.57,.044,wood)
     for(const s of sides){
       for(let i=0;i<14;i++){
         const u=16+i*4.31,w=u+4.31
         const a=2.46+1.12*sin(u*.163),c=2.46+1.12*sin(w*.163)
         face(0x5b6c3d,[u,s*13.87,y+.066],[w,s*13.87,y+.066],[w,s*c+.87*sin(w*.24),y+.066],[u,s*a+.87*sin(u*.24),y+.066],grass)
       }
     }
     for(let i=0;i<31;i++){
       const u=16.9+56.5*plant(i,1),v=(i%2?1:-1)*(4.63+8.31*plant(i,2))
       mound(i%4===0?0x706844:0x547137,u,v,y+.01,.97+1.49*rnd(),1.12+1.2*rnd(),.54+1.08*rnd(),leaf)
     }
     // Low timber garden pavilions and the eastern boathouse terrace.
     for(let i=0;i<5;i++)for(const s of sides){
       box(0x564337,26+i*3.49,12.8+s*2.85,y,.27,.32,3.12,wood)
     }
     box(0xb58b62,33,12.8,y+3.14,15.29,6.66,.194,wood,1,true)
     box(0x78523a,33,13.98,y,14.45,2.39,2.36,wood)
     box(0x394847,33,12.76,y+.89,13.81,.103,1.03,pane)
     box(0x8d6244,13.53,8.57,y,1.87,21.1,.39,wood)
     for(const v of [-1.5,3.42,8.34,13.26,18.18]){
       box(0x705037,14.22,v,y,.17,.23,3.337,wood)
       beam(0xb99563,[11.52,v,y+3.06],[14.45,v,y+3.48],.21,.12,wood)
     }
     face(0xcab795,[11.64,-1.95,y+3.07],[14.53,-1.95,y+3.49],[14.53,18.22,y+3.49],[11.64,18.22,y+3.07])
     field(0x748f47,76.94,-11.65,123.22,10.74,.083,grass)
     field(0x576a36,76.94,11.26,123.65,14.64,.078,grass)
     field(0x63743b,125.8,-13.87,153.3,-7.86,.084,grass)
     for(let i=-2;i<=2;i++){
       const x=79.19+i*.834
       box(i%2?0x936a46:0x8f6846,x,-.52,y,.834,20.1,.083+.396*(3-abs(i)),wood)
     }
     for(const s of sides)for(let i=-3;i<=3;i++){
       const x=79.19+2.092*s,v=-.52+3.12*i
       box(0x463a2e,x,v,y+.219,.038,.426,.143)
       box(0xf5d999,x+.026*s,v,y+.241,.019,.358,.068,lamp)
     }
     field(0x657d4a,127.1,-6.68,177.21,12.09,.088,grass)
     for(let i=0;i<2;i++){
       const x=138.99+i*24.9
       for(const j of sides){
         field(line,x-10.58,2.2+j*7.572-.083,x+10.58,2.2+j*7.572+.083,.12)
         field(line,x+10.58*j-.084,-5.37,x+10.58*j+.084,9.77,.123)
       }
       field(line,x-.085,-5.37,x+.085,9.77,.121)
       for(let j=0;j<=6;j++){
         const a=x-10.57+j*3.52
         for(const s of sides)box(steel,a,2.2+s*9.14,deck(a,0),.093,.096,4.49)
       }
       for(const s of sides)beam(steel,[x-10.57,2.2+s*9.14,deck(x-10.57,0)+4.48],[x+10.57,2.2+s*9.14,deck(x+10.57,0)+4.48],.113)
     }
     for(const s of sides){
       field(0x7a823e,181,s*3.36,216.83,s*14.44,.084,grass)
       for(let i=0;i<23;i++){
         const x=183+32*rnd(),v=s*(5.07+7.65*rnd())
         mound(i%4===0?0x577439:0x929145,x,v,deck(x,v)+.043,1.53,1.38,.739+rnd()*.52,leaf,5)
       }
     }
     for(let i=0;i<8;i++){
       const x=189+i*1.277
       box(i%2?0x9c774b:0x8a6642,x,-8.17,deck(x,-8.17),1.29,9.93,.243+.174*i,wood)
     }
     // Cut granite supports intertidal pools. The low research trail
     // sits inside the loop and above the waterline, below the lookout.
     for(let i=0;i<46;i++){
       const x=220+rnd()*42,v=(i%2?1:-1)*(3.3+8.43*rnd())
       mound(i%3?0x615a4b:0x4d5353,x,v,-.79,1.03+rnd()*2.7,1.4+1.36*rnd(),1.28+rnd()*.69,piling)
     }
     for(let i=0;i<8;i++){
       const x=225.42+i*4.013,z=sin(i*.67)*2.22
       beam(0x8c7656,[x,z,.83],[x+4.013,sin((i+1)*.67)*2.22,.83],2.11,.293,wood)
       for(const s of sides)box(steel,x,z+s*.877,-.52,.164,.19,1.32,piling)
     }
     for(const side of sides){
       const u=side<0?217.98:265.02,z=side<0?0:sin(8*.67)*2.22
       const h=deck(u,z),foot=side<0?225.46:257.51
       beam(0x7d6245,[u,z,h-.205],[foot,z,.784],2.132,.235,wood)
       for(const s of sides){
         beam(steel,[u,z+s*.979,h+1.026],[foot,z+s*.979,1.987],.092)
         for(let j=0;j<5;j++){
           const x=u+(foot-u)*j/4,H=h+(.965-h)*j/4
           box(steel,x,z+s*.979,H-.188,.095,.095,1.231)
         }
       }
     }
     // Kayaks sit on floating, low freeboard docks beside the boathouse.
     box(0xab9474,61.33,33.52,-.63,49.1,4.68,1.03,wood)
     box(0x8c775a,40.26,40.17,-.63,3.5,9.17,1,wood)
     for(let i=0;i<10;i++){
       const x=43+i*4.28,z=31.02+(i%2?-.98:-1.79)
       mound([0xc96728,0xaea737,0xd59c28,0xa14731][i%4],x,z,-.6,.442,2.25,.576)
       ellipse(0x343835,x,z,-.046,.264,.63,0,7)
     }
   }else if(band===1){
     for(const side of sides){
       const u=side<0?217.98:265.02,z=side<0?0:sin(8*.67)*2.22
       const h=deck(u,z),foot=side<0?225.46:257.51,n=side<0?23:27
       for(let i=0;i<n;i++){
         const q=(i+.526)/n
         box(0x997955,u+(foot-u)*q,z,h+(.988-h)*q-.173,abs(foot-u)/n+.009,2.129,.182,wood)
       }
     }
     for(let i=0;i<8;i++)for(const s of sides){
       const x=225.42+i*4.013,z=sin(i*.67)*2.22
       box(steel,x,z+s*.892,.931,.072,.086,1.047)
       beam(0x484841,[x,z+s*.892,1.961],[x+4.013,sin((i+1)*.67)*2.22+s*.892,1.961],.072)
     }
     for(let i=0;i<23;i++)box(0x735335,25.618+i*.68,12.83,y+3.334,.246,6.97,.124,wood)
     for(let i=0;i<16;i++)box(0x7b573e,13.15,-1.87+i*1.306,y+.375,.12,.145,2.58,wood)
     for(let i=0;i<30;i++){
       const x=219+45*rnd(),z=(i%2?1:-1)*(4.29+7.91*rnd())
       for(let j=0;j<4;j++){
         const a=x+rnd()*1.23,w=z+rnd()*.78
         face(j%2?0x777641:0x6d7945,[a-.217,w,.222],[a+.31,w,.24],[a+.421,w+.32,.96+rnd()*.77],null,leaf)
       }
     }
     for(const s of sides){
       rail(b,184,214,s*3.63,1,false)
       for(let i=0;i<5;i++){
         const x=102+i*3.68,z=s*12.53
         beam(0x8f6849,[x-.963,z,y+.32],[x+.76,z,y+.68],.724,.16,wood)
         for(const j of sides)box(steel,x+j*.56,z,y,.096,.621,j<0?.331:.534)
       }
     }
     for(let i=0;i<9;i++)box(0x865d36,266.73,-10.84+i*2.69,deck(267,0),1.95,1.82,.533,wood)
     for(const v of [32.15,35.38]){
       for(const u of [37.6,49.3,64.64,84.5])box(steel,u,v,-.56,.276,.276,3.14,piling)
     }
   }else{
     for(let i=0;i<10;i++){
       const x=43+i*4.28
       beam(steel,[x-1.08,31.88,.496],[x+1.03,34.82,.476],.053)
       for(let j=0;j<2;j++)box(0xcc8e3b,x+(j?1:-1),j?34.82:31.88,.476,.216,.526,.027)
     }
     for(let i=0;i<15;i++)box(0x73512e,26.33+.949*i,12.658,y+.719,.048,.074,1.29)
   }
 }
 function pier34(p,b,band){
   const {field,box,beam,face,deck,rnd}=b
   const y=p.Y
   // Survey envelope 1088954. The mass is the Holland Tunnel vent
   // building, with louver banks and stone piers instead of windows.
   const x=289.42,v=1.79
   if(!band){
     box(0x665e54,x,v,y,18.3,35.17,3.37,piling)
     box(0x9b9588,x,v,5.38,17.84,34.87,30.15,paving)
     box(0x827e77,x,v,35.46,18.03,35.08,4.46,paving)
     box(0x716d68,x,v,39.89,18.44,35.58,.48)
     box(0xb4aa98,x,v,40.33,18.7,35.67,.29)
     box(0x645f57,x,v,40.56,17.31,34.33,.15)
     for(const side of sides){
       const u=x+8.99*side
       for(let i=0;i<5;i++){
         const z=v-16.43+i*8.216
         box(0xb0a492,u,z,5.41,.832,1.62,30.983,paving)
         box(0x8a8171,u,z,36.36,.92,1.793,.222)
         if(i===4)break
         for(const [Y,H] of [[7.84,9.68],[20.25,12.55]]){
           box(0x353b3b,u,z+4.107,Y,.135,6.58,H)
           for(const f of sides){
             box(0x726f63,u+side*.115,z+4.107+f*1.717,Y,.23,.258,H)
           }
         }
         box(0x3c4140,u+side*.126,z+4.107,36.97,.189,6.64,2.03)
       }
       box(0x968b79,x+side*9.166,v,18.86,.392,34.75,.59)
       box(0xb7ac9e,x+side*9.22,v,5.52,.505,35.51,.71)
       const z=v+side*17.57
       for(let i=0;i<3;i++){
         const u=x-8.047+8.04*i
         box(0xa39988,u,z,5.43,1.446,.99,30.78,paving)
         if(i===2)break
         box(0x3a413f,u+4.017,z,7.84,6.61,.149,9.68)
         box(0x414543,u+4.017,z,20.25,6.61,.149,12.55)
         box(0x332f2f,u+4.017,z+.08*side,37.09,6.59,.236,1.94)
       }
       for(const s of sides){
         const u=x+side*8.033,z=v+s*16.367
         box(0x928879,u,z,35.22,2.054,2.34,5.797,paving)
         box(0xb7aea1,u,z,40.968,2.159,2.45,.295)
         box(0xbb714c,u,z,41.263,.33,.33,.44,rope)
       }
       box(0x333839,x,v+side*7.29,40.71,13.44,12.29,.219)
     }
     field(0xa79378,22,-22.9,277,-18.04,.07,wood)
     field(0x98938a,22,18.09,277,22.91,.067,paving)
     // Linear sleepers and interrupted remnants within the split pier.
     for(let j=0;j<4;j++)for(let i=0;i<40;i++){
       const u=25.66+i*6.33,z=-13.21+8.88*j
       const q=rnd(),w=.431+.233*rnd()
       if(q<.4||u>140&&u<185&&j>0&&j<3)continue
       box(0x615644,u,z,-.46,w,w,1.09+q*.943,piling)
     }
     for(const [u,z,W] of [[15,21.87,8.51],[276,-21.9,8.4]]){
       box(steel,u,z,y+.03,.171,W,2.51)
       for(const s of sides)box(0xd9bc6b,u,z+W*.42*s,y,.29,.31,2.81)
     }
   }else if(band===1){
     for(const side of sides){
       const u=x+9.166*side
       for(let i=0;i<4;i++){
         const z=v-12.32+8.215*i
         for(let j=0;j<12;j++){
           const Y=7.98+j*.815
           box(0x5f635f,u,z,Y,.126,6.55,.159)
           box(0x686761,u,z,20.49+j*1.025,.119,6.55,.233)
         }
         if(i<2)for(let j=0;j<9;j++)box(0x686861,x-4.018+8.035*i,v+17.734*side,8.41+j*1.03,6.57,.134,.233)
       }
       for(let j=0;j<16;j++)box(0x62605b,x+6.44-j*.85,v+side*7.29,40.933,.223,12.26,.165)
       if(side>0)for(let j=0;j<8;j++){
         const a=36+j*30
         box(0x6c736f,a,19.44,y,.325,.325,1.79)
         beam(steel,[a,19.44,y+1.56],[a+30,19.44,y+1.56],.118)
         box(0x946c42,a,-18.853,y+.439,6.48,.765,.124,wood)
         for(const s of sides)box(steel,a+s*2.67,-18.853,y,.16,.61,.45)
       }
     }
   }else{
     for(const side of sides)for(let i=0;i<4;i++){
       const u=x+side*9.321,z=v-12.32+8.215*i
       for(let j=0;j<3;j++)box(0x8b8475,u,z-2.83+2.81*j,36.964,.172,.163,2.15)
     }
   }
 }
 // Covered pedestrian entrance through the landward garage bay.
 // The front and rear piers conceal the slight skew in the survey.
 function concourse(p,b,band){
   const {box,beam,face,field,label,deck}=b
   const v=7.04
   if(!band){
     field(0x968d7d,-6.99,2.94,54,11.14,.022,paving,1,2.31)
     face(0x6e6a63,[-2.04,2.921,7.058],[-2.04,11.158,7.058],[54.04,11.158,7.058],[54.04,2.921,7.058],paving)
     for(const s of sides){
       box(0xaca593,25.89,v+s*4.045,2.027,56.66,.24,5.09,paving)
       box(0x30546c,25.89,v+s*3.918,2.062,56.66,.068,1.319)
       field(0xc19640,-6.92,v+s*3.248,53.99,v+s*3.317,.046,0,1,2.31)
       for(const u of [-2.252,54.14]){
         box(0x27475a,u,v+s*4.142,2.092,1.02,.765,5.916,paving)
         box(0xb4994e,u,v+s*4.14,2.092,1.046,.786,1.07)
       }
     }
     box(0x253c47,-2.97,v,6.526,2.29,12.532,.624,0,1,true)
     box(0x244352,54.333,v,6.526,1.413,10.32,.62,0,1,true)
     for(let i=0;i<8;i++){
       const u=1.73+i*7.019
       box(0x615e58,u,v,6.674,.511,7.898,.411,paving,1,true)
       box(0xafa994,u,v,6.542,.464,2.967,.149)
       box(0xede0c1,u,v,6.528,.432,2.831,.031,lamp,1,true)
     }
   }else if(band===1){
     for(const s of sides){
       const z=v+s*3.65
       for(let i=0;i<8;i++){
         const u=1.73+i*7.019
         box(0x7a7165,u,z+s*.215,2.25,.5,.367,4.57,paving)
         box(0xb89d55,u,z+s*.207,2.25,.519,.394,.97)
         box(0x345367,u,z+s*.31,5.948,7.011,.167,.083)
       }
       beam(0x858789,[-1.544,z,3.301],[17.927,z,3.603],.086)
       beam(0x858789,[17.927,z,3.603],[53.064,z,3.603],.086)
       for(const u of [-3.739,55.54]){
         box(0x344550,u,v+s*2.89,deck(u,0),.269,.269,1.115)
         box(0xe3ba59,u,v+s*2.89,deck(u,0)+.91,.272,.271,.072)
       }
     }
   }else{
     label(3,-4.127,v,6.577,4.81,.529,-PI*.5)
     label(3,55.056,v,6.577,4.81,.529,PI*.5)
     for(const s of sides)for(let i=0;i<4;i++){
       const x=5.213+14.045*i,z=v+s*3.868
       label(i%2?3:6,x,z,4.011,3.946,.492,s>0?0:PI)
     }
   }
 }
 function pier40(p,b,band){
   const {field,box,top,beam,rnd}=b
   const Y=15.73
   concourse(p,b,band)
   if(!band){
     // Two small practice areas and overlapping full-pitch markings at
     // the center court. Keep the boundary inside the surveyed atrium.
     field(0x3f6847,54,-46.86,185.83,62,.017,grass)
     pitch(b,119.95,7.1,124.85,94.51,true)
     for(const s of sides){
       for(const f of sides){
         const x=120+s*52.73,z=7+f*42.46
         beam(0xdbd4b9,[x,z,p.Y+.105],[x-s*22.2,z,p.Y+.105],.178,.022)
         beam(0xdbd4b9,[x,z,p.Y+.104],[x,z-f*22.2,p.Y+.104],.178,.022)
       }
       for(let i=0;i<4;i++){
         const x=59.44+40.43*i,z=7.05+s*51.48
         box(steel,x,z,p.Y,.351,.365,20.3)
         box(steel,x,z,p.Y+19.57,4.44,.76,1.3)
         box(0xcac6ac,x,z-s*.382,p.Y+19.62,4.34,.174,1.12,pane)
       }
     }
     // A separate playing surface and parking lanes occupy the shed.
     box(0x4d5c59,127,-81.62,Y-.118,139,59.67,.175)
     for(let j=0;j<11;j++)top(j%2?0x497c4b:0x457548,63+11.74*j,-107.99,63+11.74*(j+1),-56.41,Y+.082,grass)
     for(const side of sides){
       const z=-82.2+side*24.65
       top(0xeae6d5,65,z-.174,190,z+.174,Y+.146)
       const x=127.51+side*62.51
       top(0xeae6d5,x-.137,-106.85,x+.137,-57.55,Y+.144)
       for(let j=0;j<12;j++)box(steel,62.43+j*11.84,z+side*1.4,Y,.163,.192,4.24)
       box(steel,127.53,z+side*1.4,Y+4.16,130.19,.161,.12)
     }
     top(0xeae6d5,127.28,-106.94,127.71,-57.59,Y+.144)
     box(0x969087,120.42,90.63,Y-.217,232.97,49.91,.28)
     box(0x99958a,213.79,-21.83,Y-.217,48.7,172.06,.28)
     for(let j=0;j<4;j++){
       const v=71.45+12.02*j
       for(let i=0;i<79;i++)top(0xddd4bf,7.54+i*2.82,v-2.45,7.67+i*2.82,v+2.47,Y+.094)
     }
     for(let i=0;i<11;i++){
       const x=9.9+21.81*i
       box(0xc1b9aa,x,114.24,Y,.252,.253,5.67)
       box(steel,x,114.24,Y+5.57,1.19,.582,.326)
       box(0xe2dcc3,x,114.24,Y+5.524,1.12,.563,.136,lamp)
     }
     for(const v of [-112,117])box(0x9d9584,117,v,Y-.287,237,.41,1.12)
     for(const x of [2,240])box(0xa09a8e,x,1,Y-.286,.414,227.5,1.11)
   }else if(band===1){
     const colors=[0x465260,0x27323d,0xa8acaa,0xe3ded5,0x7d463c,0x4e5d68,0x5c6164]
     for(let j=0;j<4;j++)for(let i=0;i<78;i++){
       if(rnd()>.461)continue
       const x=8.94+i*2.82,z=71.45+12.02*j
       const col=colors[Math.floor(colors.length*rnd())]
       box(col,x,z,Y+.182,1.86,4.38,.884)
       box(0x26343c,x,z,Y+1.034,1.69,2.64,.413)
       top(col,x-.827,z-1.31,x+.827,z+1.31,Y+1.478)
     }
     for(const s of sides)for(let i=0;i<4;i++){
       const x=79.14+28.33*i,z=7.28+s*50.85
       for(let j=0;j<3;j++)box(0x9e8b69,x,z+s*.672*j,p.Y+.107+j*.276,18.4,.612,.248,wood)
     }
     for(const x of [14,38,201,220])for(const v of [-18,21,38])box(0xc4bca8,x,v,Y-.447,5.5,8.59,1.84)
   }
 }
 function habitat(p,b,band){
   const {botanical,box,beam,label,deck,rnd}=b
   const {W,id}=p
   if(!band)return
   const entry=id===25?[9.72,12.47]:id===26?[13.69,-11.45]:id===34?[9.87,-18.65]:[66.29,57.29]
   const sign=(u,v,y,angle,caption,w,h)=>{
     const c=cos(angle),s=sin(angle)
     if(band===1){
       for(const d of [-w*.372,w*.372]){
         box(steel,u+d*c,v+d*s,y,.116,.116,1.896)
       }
       beam(0x203943,[u-.5*w*c,v-.5*w*s,y+1.571],[u+.5*w*c,v+.5*w*s,y+1.571],.13,h+.09)
     }else{
       for(const side of sides){
         label(caption,u+.071*s*side,v-.071*c*side,y+1.571-.5*h,w-.073,h,angle+(side<0?PI:0))
       }
     }
   }
   sign(...entry,deck(...entry),PI*.5,id===25?0:id===26?1:id===34?2:3,3.51,.549)
   if(id===34){
     for(const [u,v] of [[14.806,21.936],[275.806,-21.87]])sign(u,v,deck(u,v),-PI*.5,7,2.51,.372)
   }
   if(id===26)sign(213.08,12.16,deck(213.08,12.16),-.5*PI,6,3.573,.442)
   if(id===25)sign(265.38,-13.968,p.Y,-.5*PI,6,3.57,.445)
   if(band!==2)return
   if(id===25){
     for(let i=0;i<18;i++){
       const x=107+10.8*(i%6),v=-10.26+9.18*Math.floor(i/6)
       for(let j=0;j<5;j++){
         const a=x-4.42+rnd()*.68,z=v-3.11+j*.477
         botanical(a,z,p.Y+.036,1.516,.963+.52*rnd(),0)
         if(j%2===0)botanical(a+.381,z+.15,p.Y+.076,.946,.718+rnd()*.268,2)
       }
       for(let j=0;j<3;j++)botanical(x-1.033+j*1.13,v+2.982,p.Y+.054,.914,.672+.452*rnd(),i%4?1:3)
     }
     for(const s of sides)for(let i=0;i<21;i++){
       const u=17.00+i*2.501,v=s*(12.88+.421*sin(u))
       botanical(u,v,p.Y+.044,2.83,1.345,i%3?0:2)
     }
   }else if(id===26){
     for(let i=0;i<31;i++){
       const u=16.9+56.5*plant(i,1),v=(i%2?1:-1)*(4.63+8.31*plant(i,2))
       for(let j=0;j<4;j++){
         const angle=PI*j*.5+i
         botanical(u+cos(angle)*1.054,v+sin(angle)*1.02,p.Y+.027,2.87,1.69+.785*rnd(),i%7?0:3)
       }
     }
     for(const s of sides){
       for(let i=0;i<94;i++){
         const u=182.32+32.99*rnd(),v=s*(4.1+9.381*rnd())
         botanical(u,v,deck(u,v)+.071,1.438+rnd(),1.004+rnd()*.788,i%7===0?3:i%4?2:1)
       }
       for(let i=0;i<52;i++){
         const u=220.5+42.03*rnd(),v=s*(4.01+7.98*rnd())
         botanical(u,v,-.431,1.016+.866*rnd(),1.396+1.115*rnd(),i%3?1:2)
       }
       for(let i=0;i<31;i++){
         const u=78.24+1.42*i,v=s>0?13.473:-11.98
         botanical(u,v,p.Y+.055,1.602,.648+rnd()*.415,2)
       }
     }
   }
 }
 function plant(i,salt){
   const a=sin((i+1)*12.876+salt*3.467)*970.327
   return a-Math.floor(a)
 }
 const constructors={25:pier25,26:pier26,34:pier34,40:pier40}
 function simpleTrees(p,b){
   for(const [x,y,z,h,r,d,sp,t] of p.trees){
     const u=p.U(x,z),v=p.V(x,z)
     const col=sp===6?0x607c36:sp===13?0x5e773e:0x4f6c36
     b.face(0x635444,[u-d*.5,v,y],[u+d*.5,v,y],[u+d*.5,v,y+.58*h],[u-d*.5,v,y+.58*h])
     b.face(0x635444,[u,v-d*.5,y],[u,v+d*.5,y],[u,v+d*.5,y+.58*h],[u,v-d*.5,y+.58*h])
     const low=[u,v,y+.264*h],top=[u+r*.13,v,y+h]
     const point=i=>[u+1.19*r*cos(t+i*.4*PI),v+1.19*r*sin(t+i*.4*PI),y+.657*h]
     for(let j=0;j<5;j++){
       const a=point(j),c=point(j+1)
       b.face(col,a,c,top,null,leaf)
       b.face(col,c,a,low,null,leaf,.487)
     }
   }
 }
 function CityTribecaPiers(k){
   const {scene,T}=k
   const sites=paths.map(frame),root=new T.Group(),coating=finish(k),color=palette(T)
   const labels=['decks, berths and fields','railings and furniture','rigging and hardware','trees from the air','trees on the pier']
   const range=k.eco?[2560,432,123]:[3510,640,207],slack=[80,30,12]
   const stats={batches:0,slices:0,total:0,peak:0}
   root.name='Hudson · Tribeca piers';root.matrixAutoUpdate=false
   scene.add(root)
   for(const p of sites){
     allot(p)
     p.parts=[]
   }
   sites[0].apron=quayApron(sites[0],sites[1],k.height)
   function* build(p,band){
     const id=p.id,name=labels[band]
     let mesh
     if(band===4||band===3&&k.world?.motion?.t?.planted){
       const grove=new T.Group()
       grove.name='Hudson · Pier '+id+' · '+name
       grove.matrixAutoUpdate=false
       // The six foliage clusters and stem use the same 14 triangles
       // as the bare fallback. Preserve each tree's measured position
       // and its colour across the switch and while the near tier loads.
       k.world.motion.t.planted(p.trees,{name:'Pier '+id,group:grove,far:band===3,siteRange:true})
       mesh=grove
     }else{
       const b=builder(p,color)
       // The timber shader supplies diffuse pools. Register the same
       // lights once for glints in wet boards and airborne droplets.
       if(!band&&k.night?.fixture)b.fixture=(u,v,y)=>{
         const [x,z]=p.xz(u,v)
         k.night.fixture(root,x,y-.076,z,0xffe6bc,p.id===34?.72:.504,'path')
       }
       if(band===3)simpleTrees(p,b)
       else{
         base(p,b,band)
         yield
         parkFurniture(p,b,band)
         yield
         constructors[id](p,b,band)
         yield
         if(band===2){coating.detail();yield}
         habitat(p,b,band)
         yield
         if(p.apron){apronDetails(p.apron,b,band);yield}
       }
       mesh=b.finish(T,coating.material,name)
       if(mesh){
         mesh.userData.pierBase=band===0
         mesh.castShadow=!k.eco&&band<2&&p.distance<268
       }
     }
     p.parts[band]=mesh||false
     if(mesh)root.add(mesh)
     if(mesh&&p.distance<268&&band<2&&!k.eco)k.shadowDirty=true
     if(!band&&p.trees.length)yield* build(p,3)
   }
   // Keep one partial batch while the camera approaches the river. A
   // teleport reprioritizes the current pier before resuming scenic detail.
   let disposed=false,job=null
   function update(eye){
     if(disposed||!root.visible)return
     let next=null,stage=0,score=1e8
     for(const p of sites){
       const u=p.U(eye.x,eye.z),v=p.V(eye.x,eye.z)
       const d=p.distance=hypot(max(0,-u,u-p.len),max(0,abs(v)-p.W),max(0,eye.y-p.Y))
       const parts=p.parts
       let want=-1
       for(let i=0;i<3;i++){
         const threshold=range[i]+(parts[i]?.visible?slack[i]:0)
         if(parts[i]){
           parts[i].visible=d<threshold
           const shade=!k.eco&&i!==2&&d<(parts[i].castShadow?278:254)
           if(parts[i].castShadow!==shade){parts[i].castShadow=shade;k.shadowDirty=true}
         }else if(parts[i]===undefined&&d<threshold&&want<0)want=i
       }
       if(p.trees.length&&parts[0]){
         const near=d<(parts[4]?.visible?352:313)&&!!k.world?.motion?.t?.planted
         if(near&&!parts[4]&&want<0)want=4
         if(parts[4])parts[4].visible=near
         if(parts[3])parts[3].visible=parts[0].visible&&!(near&&parts[4])
       }
       const priority=d+(want===0?0:want===1?61:want===4?106:267)
       if(want>=0&&priority<score){score=priority;next=p;stage=want}
     }
     if(job&&(job.p.distance>range[0]+slack[0]||job.p!==next&&next?.distance+112<job.p.distance))job=null
     if(next){
       if(!job)job={p:next,stage,steps:build(next,stage)}
       const start=performance.now()
       const limit=window.walk&&job.p.distance>26?start+.82:Infinity
       do{
         if(!job.steps.next().done)continue
         if(job.stage===4)job.p.parts[3].visible=false
         stats.batches++;job=null;break
       }while(performance.now()<limit)
       const span=performance.now()-start
       stats.slices++;stats.total+=span;stats.peak=max(stats.peak,span)
     }
   }
   function dispose(){
     if(disposed)return
     disposed=true
     job=null
     root.removeFromParent()
     root.traverse(o=>o.geometry?.dispose())
     coating.dispose()
   }
   let pathsCache
   return {...access(sites),sites,root,update,dispose,stats,footpaths:()=>pathsCache??=circulation(sites)}
 }

 // Short-range contact over the channel. Recover the berth or mooring
 // from its lane in one step. Only the nearest hull can cover a fragment.
 // The longer shadows still come from the regular sunlight camera.
 const wetShade=`
   vec2 hpWorld=incident.xz+cameraPosition.xz;
   if(range<1340.&&abs(hpWorld.x+809.)<201.&&abs(hpWorld.y-841.)<235.){
     vec2 hp=axes(hpWorld-vec2(-942.5,878.),vec2(-.91526292,.40285704))+vec2(283.,0.);
     vec2 hq=axes(hpWorld-vec2(-943.5,770.),vec2(-.91806235,.39643602))+vec2(240.,0.);
     // Signed distances to the two aprons and to the inner tidal cut.
     float hpRim=hp.x>225.?19.5:20.9+.015*max(0.,hp.x-29.);
     float hpDeck=max(abs(hp.x-141.5)-141.5,max(hp.y-19.5,-hp.y-hpRim));
     float hpGarden=max(abs(hq.x-136.)-136.,abs(hq.y)-18.6);
     hpGarden=max(hpGarden,min(23.5-abs(hq.x-241.5),12.74-abs(hq.y)));
     hpDeck=min(hpDeck,hpGarden);
     float hpHull=90.;
     if(hp.y>19.&&hp.y<38.){
       // Historic tender and restaurant schooner. The projected bow
       // narrows to the stem much more rapidly than the rounded stern.
       vec2 hpV=hp-(hp.x<202.?vec2(151.,26.4):vec2(247.,25.58));
       vec2 hpD=hp.x<202.?vec2(52.7,9.81):vec2(43.24,8.46);
       float hpS=hpV.x/hpD.x;
       float hpB=.481-.478*smoothstep(.18,.517,hpS)-.241*smoothstep(.31,.50,-hpS);
       hpHull=max(abs(hpV.y)-hpD.y*hpB,max(hpV.x-.49*hpD.x,-hpV.x-.467*hpD.x));
     }else if(hp.y< -33.&&hp.x>39.){
       if(hp.y> -59.){
         // Main float, short return and regularly spaced fingers.
         float hpI=clamp(floor((hp.x-56.25)/18.2+.5),0.,7.);
         hpDeck=min(hpDeck,max(abs(hp.x-121.)-73.,abs(hp.y+40.)-1.565));
         hpDeck=min(hpDeck,max(abs(hp.x-52.)-3.02,abs(hp.y+50.5)-15.3));
         hpDeck=min(hpDeck,max(abs(hp.x-56.25-hpI*18.2)-.723,abs(hp.y+48.31)-6.785));
       }
       vec2 hpV=vec2(0.);
       vec2 hpD=vec2(1.);
       float hpR=0.;
       if(hp.y> -63.){
         float hpI=clamp(floor((hp.x-62.)/18.2+.5),0.,6.);
         hpV=hp-vec2(62.+18.2*hpI,-48.6);
         if(abs(hpI-2.)<.5)hpV.x=31.;
         hpD=vec2(10.3,3.5);
         hpR=1.54;
       }else{
         float hpRow=step(108.,-hp.y);
         float hpU=79.+17.*hpRow;
         float hpI=clamp(floor((hp.x-hpU)/42.+.5),0.,5.-hpRow);
         float hpId=hpI+6.*hpRow;
         hpV=hp-vec2(hpU+hpI*42.+7.*sin(hpId*6.81),-81.-50.*hpRow+12.*sin(hpId*4.17));
         hpD=vec2(9.2+2.63*sin(hpId*12.43),3.4+.32*cos(3.*hpId));
         hpR=1.267+.33*sin(hpId*2.42);
       }
       hpV=axes(hpV,vec2(cos(hpR),sin(hpR)));
       float hpS=hpV.x/hpD.x;
       float hpB=.453-.428*smoothstep(.165,.496,hpS)-.158*smoothstep(.26,.46,-hpS);
       hpHull=max(abs(hpV.y)-hpB*hpD.y,max(hpV.x-.46*hpD.x,-hpV.x-.442*hpD.x));
     }
     // Disturb the contact line with the same wave packet used for
     // the reflection. A narrow wash breaks against solid edges.
     float hpD=min(hpDeck,hpHull);
     float hpPixel=min(1.75,range*.00185);
     float hpFringe=hpD+.46*windlet.a+.22*curl+.143*longSet.r;
     float hpNear=1.-smoothstep(-.32-hpPixel,.92+hpPixel,hpFringe);
     float hpSoft=1.-smoothstep(.1,3.49+.51*flow.b,hpD);
     float hpEffect=1.-smoothstep(527.,1339.,range);
     river*=1.-(.427*hpNear+.147*hpSoft)*hpEffect;
     float hpWash=hpNear*smoothstep(.081,.396,curl+.566*fetch.a);
     river+=vec3(.016,.024,.023)*estuaryLight*hpWash*hpEffect;
   }
 `
 CityTribecaPiers.wetShade=wetShade
 CityTribecaPiers.opening=opening
 CityTribecaPiers.gate=gate
 window.CityTribecaPiers=CityTribecaPiers
})()
