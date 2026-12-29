// 42nd Street, Midtown. GCT local coordinates, metres. See research/fortySecond.md
;(()=>{
const {sin,cos,abs,hypot,atan2,PI,round,floor,ceil,max,min}=Math,half=PI/2,tau=PI*2,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862,A=.06274657314
const spot=(x,z)=>[X+x*cos(A)+z*sin(A),Z-x*sin(A)+z*cos(A)]
const cream=0xe3d8bd,white=0xf2e9d9,sand=0xbaaa8c,bronze=0x725c3c,bronze2=0x9e8050,
 iron=0x293033,gun=0x394246,gold=0xd6b068,silver=0x969f9d,dark=0x1a2125,
 smoke=0x375062,rock=0x8e8982,granite=0x797571,ink=0x151b1e,sky=0x748e9b,jade=0x204839,
 slates=0x465052,glass=0x3b5261,wood=0x8c5d3f
// Registry, bounds and the three street groups. Vanderbilt gets its own walk surface.
const groups=[
 ['fortySecond','West 42nd Street',367,[1087268,1087119,1034195,1034196,1034197,1034198,1090910,1091077,1090520,1090172,1091076,1091074,1090962,1090963]],
 ['fortySecondEast','East 42nd Street',206,[1035346,1035347,1035348,1035340,1035341,1035334,1035335,1035336]],
 ['oneVanderbilt','One Vanderbilt',427,[1090825]]
]
const trees=[[-63.24,7.27,2.24],[-66.62,18.3,2.1],[-60.58,27.45,2.814],[-66.07,37.26,2.13],[-61.29,49.78,2.551]]
// The land parcel contains the covered block crossing. The east return
// lines up with the inset in BIN 1087268 at 42nd, the other with 4 Times
// Square. Both the granite strips and the path use the local survey grade.
const arcadeW=-769.063,arcadeE=-759.931,arcadeX=(arcadeW+arcadeE)/2
const pathStart=-.441,pathEnd=61.753
const galleryFloor=(k,x,z)=>(k.height?.(...spot(x,z))??15.72)+.033
const bollardRows=[
  [-758.35,67.467,2.518,0,5],[-736.792,67.592,2.581,0,15],
  [-695.503,67.592,2.485,0,19],[-633.904,8.914,0,2.55,9],
  [-748.654,-3.715,2.285,0,11]
]
function bankPost(x,z){
  if(x< -759||x> -633||z< -5||z>68.12)return false
  for(const [cx,cz,dx,dz,n] of bollardRows){
    let d=dx?abs(z-cz):abs(x-cx)
    if(d>.293)continue
    const axis=dx?x-cx:z-cz,step=dx||dz
    const i=round(axis/step)
    if(i>=0&&i<n&&d*d+(axis-i*step)**2<.293**2)return true
  }
  return false
}
// The city's lot mask sometimes ends a metre or two short of the
// sidewalk. Bridge only the measured faces with the same paver material
// just under the flags. Walkers keep all authored ramps and road heights.
const forecourts={
 durst1133:[
   [-669.344,-635.693,-19.621,-17.953],
   [-637.239,-635.693,-37.101,-19.621],
   [-637.391,-635.693,-80.02,-61.841]
 ],
 durst1155:[
   [-701.537,-640.273,-159.519,-156.166],
   [-643.643,-640.273,-156.166,-153.54],
   [-640.273,-637.958,-159.519,-158.818]
 ],
 americasTower:[
   [-696.921,-637.84,-239.029,-235.604],
   [-672.621,-637.84,-181.874,-176.239],
   [-637.84,-634.102,-239.029,-236.791],
   [-637.84,-634.102,-181.338,-176.239]
 ],
 sixth1185:[
   [-680.78,-640.377,-262.476,-260.95]
 ],
 simon1230:[
   [-607.273,-606.062,-477.524,-416.783],
   [-607.273,-534.574,-416.783,-414.991]
 ],
 fortySecondEast:[
   [-254.941,-165.713,59.974,61.917],
   [-167.992,-165.713,-0.539,59.974],
   [-217.955,-167.992,-0.539,0.209],
   [-245.134,-231.215,89.745,91.375],
   [-52.819,-38.777,90.759,98.741],
   [-38.777,-34.687,90.759,95.964],
   [-34.687,-25.566,90.759,98.741],
   [-25.566,-22.49,90.785,121.72],
   [-25.566,-22.49,125.57,130.517],
   [-22.49,-19.548,90.795,130.517],
   [-25.566,-19.548,130.517,150.731],
   [-144.117,-142.932,92.925,135.691],
   [-246.972,-217.955,-.382,4.254],
   [-217.955,-217.607,.209,4.254],
   [-107.372,-101.786,149.546,150.731],
   [-107.372,-19.548,150.731,151.736]
 ],
 fortySecond:[
   [-759.183,-638.699,60.634,61.923],
   [-640.376,-638.699,0.26,60.634],
   [-685.86,-637.436,89.186,91.458],
   [-728.397,-709.578,89.782,91.367],
   [-640.362,-637.436,91.458,150.746]
 ],
 bushTower:[
   [-743.328,-728.397,89.793,91.365]
 ]
}
function forecourt(k,name,x,z){
 const p=forecourts[name]
 if(p)for(let [l,r,n,s]of p)if(x>=l&&x<=r&&z>=n&&z<=s){
   const [a,b]=spot(x,z)
   if(k.world?.measure&&k.world.measure(a,b)!==-.19)return null
   return (k.height?.(a,b)??0)-.012
 }
 return null
}
function layPavers(k,name){
 const {T}=k,pos=[],uv=[],idx=[]
 function add(p){
   const base=pos.length/3
   for(let i=0;i<p.length;i++){
     const [x,z]=p[i]
     pos.push(x,(k.height?.(x,z)??0)-.012,z)
     uv.push(x,z)
     if(i>1)idx.push(base,base+i-1,base+i)
   }
 }
 for(let [l,r,n,s]of forecourts[name]){
   const quad=[spot(l,n),spot(l,s),spot(r,s),spot(r,n)]
   if(k.height?.polygon)k.height.polygon(quad,add)
   else add(quad)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx)
 k.add(g,k.shared.cityFlags||0x99968d)
}
const bankBeds=[[-239.397,2.433,3.021,2.312],[-224.23,2.442,3.716,2.327]]
// One Grand Central Place. On the owner plan three revolving doors
// occupy the west half of the portico. The 60 E 42nd address point
// marks an end door, 3.62 m west of the centre pier.
const lincolnX=-63.672,lincolnZ=90.768,urns=[-5.883,0,5.976]
function coveredEntry(k,site,b,u,v){
   const p=b.members[1035335]?.map(([x,z])=>CityGeo.rotate(x-X,z-Z,-A))
   if(!p)return
   const w=lincolnX-4.859,e=lincolnX+4.859
   const j=p.findIndex(([x,z],i)=>x<w&&z<91&&p[(i+1)%p.length][0]>e)
   if(j<0)return
   p.splice(j+1,0,[w,lincolnZ],[w,lincolnZ+4.631],[lincolnX-.037,lincolnZ+4.631],
      [lincolnX-.037,lincolnZ+3.929],[e,lincolnZ+3.929],[e,lincolnZ])
   const floor=(k.height?.(...spot(lincolnX,lincolnZ))||0)+.037
   site.walls.push(p.map(([x,z])=>[x-u,z-v]))
   site.ignoreBins.push('1035335')
   site.walk=(a,b)=>{
      const x=u+a,z=v+b
      if(x>w-.053&&x<e+.053&&z>lincolnZ-.039&&z<lincolnZ+4.642)return floor
      return forecourt(k,'fortySecondEast',x,z)
   }
}
// 120 Park. Surveyed from the public-space plan in MAS m050059.
// Coordinates inside the room start at the NW corner. The three open
// levels and their step nosings use the same dimensions as the collision.
const hallX=-40.358,hallZ=98.673,hallW=14.792,hallD=31.717,hallF=19.014
const hp=(x,z)=>[hallX+x,hallZ+z]
const terrace120=hallF+.959,table120=[
 [7.91,7.968,.371],[11.97,9.83,1.816],[8.371,15.627,1.977],
 [11.983,17.117,.341],[5.757,21.787,.521],[5.917,26.879,1.213],
 [8.662,2.77,.563],[1.74,10.441,1.491]
]
const garden120=[[9.891,7.156],[10.344,16.531],[12.418,4.113],[2.072,17.734]]
const piers120=Array.from({length:6},(_,j)=>[-51.568+5.886*j,92.11])
for(let z of [101.568,111.032,120.496,129.96,139.424,148.888])piers120.push([-22.138,z])
const first120=8.074,stair120=.367,riser120=.137
const step120=[2.344,1.991,1.638],rise120=.149
function space120(x,z){
   if(z>=21.06&&x>=first120)return hallF+riser120*min(7,1+floor((x-first120)/stair120))
   const d=hypot(max(0,7.677-x),max(0,6.868-z,z-17.157))
   return hallF+rise120*(d<=1.638?3:d<=1.991?2:d<=2.344?1:0)
}
const low120=18.537,drop120=(terrace120-low120)/8
// The eastern line of piers continues beyond the public room to
// East 41st. The private lobby faces that street across three risers.
// Across the slope the first two treads ease into the level threshold.
const front41=150.731,lip41=149.417,glass41=147.98,level41=19.893,
   rails41=[-36.293,-34.002,-31.524,-29.133]
function step41(x,z,ramp=x< -36.433){
   const g=19.673-.031*(x+38.978)
   const t=ramp?(front41-z)/(front41-glass41):1-min(2,floor((z-lip41)/.438))/3
   return g+(level41-g)*max(0,min(1,t))
}
function parkStep(x){
   return terrace120-drop120*max(0,min(8,1+floor((x+25.128)/.32975)))
}
function ground120(x,z){
   if(x>=hallX&&x<=hallX+hallW&&z>=hallZ&&z<=hallZ+hallD)return space120(x-hallX,z-hallZ)
   if(x>=-38.777&&x<=-34.687&&z>=95.964&&z<hallZ)return 18.864+(hallF-18.864)*(z-95.964)/(hallZ-95.964)
   if(x>=-25.566&&x<=-22.49&&z>=121.72&&z<=125.57)return parkStep(x)
   return null
}
function hallBlock(x,z){
   if(x< -52.811||x> -20.944||z<91.193||z>151.044)return false
   if(abs(x+44.106)<1.754&&z>96.612&&z<98.741)return true
   for(let [a,b]of piers120)if(abs(x-a)<.67&&abs(z-b)<.702)return true
   if(z>130.473){
      if(z>148.437&&z<150.946)for(let r of rails41)if(abs(x-r)<.107)return true
      return false
   }
   if(x>=-25.752&&x< -22.389&&z>121.384&&z<125.914&&abs(z-123.645)>1.664)return true
   const u=x-hallX,v=z-hallZ
   if(u<0||u>hallW||v<0||v>hallD)return false
   if(v>28.468&&u<4.561||u<.73&&v>15.54&&v<24.87)return true
   if(u>7.955&&v>20.874&&(v<21.328||v>29.341))return true
   if(u>7.95&&u<10.831&&abs(v-25.879)<.14)return true
   if(u>5.159&&u<6.915&&(abs(v-10.179)<.139||abs(v-14.669)<.139))return true
   if(u>13.839&&v<19.817||v<.828&&u>8.337)return true
   for(let [a,b]of table120)if((u-a)**2+(v-b)**2<1.016)return true
   for(let [a,b]of garden120)if((u-a)**2+(v-b)**2<.462)return true
   return false
}
function public120(site,u,v,rect){
   const L=hallX,R=hallX+hallW,N=hallZ,S=N+hallD
   site.walls.push(rect((L-52.793)*.5,(S+N)*.5,L+52.793,S-N),
      rect((-52.793+R)*.5,(S+glass41)*.5,R+52.793,glass41-S),
      rect((-52.793-38.978)*.5,(glass41+150.778)*.5,52.793-38.978,150.778-glass41),
      rect((R-28.971)*.5,(glass41+150.778)*.5,R+28.971,150.778-glass41),
      rect(L+1.063,N,2.126,.452),rect(L+10.079,N,9.426,.45),
      rect(R,(N+121.786)*.5,.466,121.786-N),rect(R,(S+125.45)*.5,.457,S-125.45))
   const floor=site.walk
   site.walk=(a,b)=>{
      const x=u+a,z=v+b
      if(z>=glass41&&z<=front41&&x>=-38.978&&x<=-28.971)return step41(x,z)
      if(x> -40.366&&x< -22.46&&z>95.948&&z<130.409){
         const h=ground120(x,z)
         if(h!==null)return h
      }
      return floor(a,b)
   }
}
function eastObstacles(x,z){
   if(officePorch(x,z))return true
   if(z>89.746&&z<92.129&&abs(x-lincolnX)<6.637){
      if(abs(x-lincolnX)<.599&&z>90.519&&z<92.042)return true
      for(let d of urns)if((lincolnX+d-x)**2+(90.34-z)**2<.289)return true
   }
   return hallBlock(x,z)
}
function officePorch(x,z){
 if(z<1.108||z>4.397||x< -246.269||x> -222.137)return false
 if(x>=-246.043&&x<=-241.67&&z>=2.682)return true
 return bankBeds.some(([u,v,w,d])=>abs(x-u)<w*.5+.134&&abs(z-v)<d*.5+.131)
}
// The Salmon Tower vestibules occupy short notches in the two street
// edges of BIN 1034198. The private corridor between its doors stays shut.
const salmonPortals=[
   {x:-419.072,z:60.216,y:21.932,ry:.001136,left:-28.83,right:30.114,number:11},
   {x:-425.312,z:.021,y:20.949,ry:PI+.003324,left:-22.344,right:22.77,number:20}
]
const salmonRadius=1.698,salmonDoor=-8.765
function salmonEntrance(site,b,u,v){
   const loop=b.members[1034198]?.map(([x,z])=>CityGeo.rotate(x-X,z-Z,-A))
   if(!loop)return
   const sign=loop.reduce((area,[x,z],i)=>{
      const [a,b]=loop[(i+1)%loop.length]
      return area+x*b-z*a
   },0)
   if(sign>0)loop.reverse()
   // On the south frontage the original survey splits into three
   // nearly straight sections. Keep every point outside the arch.
   for(let q of salmonPortals){
      const {x,z,ry}=q,C=cos(ry),S=sin(ry)
      const index=loop.findIndex(([a,b],i)=>{
         const [c,d]=loop[(i+1)%loop.length]
         return abs((b+d)*.5-z)<.4&&(a-x)*C<0&&(c-x)*C>0
      })
      if(index<0)return
      const R=salmonRadius-.066,side=q.number===11?[
         [-6.293,0],[-6.293,-1.387],[-3.173,-1.387],[-3.173,.244]
      ]:[[-3.173,0],[-3.173,.244]]
      const west=[...side,[-R,.244],[-R,salmonDoor]]
      const arch=west.concat(west.slice().reverse().map(([i,j])=>[-i,j]))
      let start=index
      while(start>0&&abs(loop[start][0]-x)<6.303&&abs(loop[start][1]-z)<.4)start--
      let last=index+1
      while(last<loop.length&&abs(loop[last][0]-x)<6.303&&abs(loop[last][1]-z)<.4)last++
      loop.splice(start+1,last-start-1,...arch.map(([i,j])=>[x+i*C+j*S,z-i*S+j*C]))
   }
   site.ignoreBins.push('1034198')
   site.walls.push(loop.map(([x,z])=>[x-u,z-v]))
}
function salmonFloor(x,z,p){
   const {x:a,z:b,ry,y,number}=p,C=cos(ry),S=sin(ry)
   const u=abs((x-a)*C-(z-b)*S),v=(x-a)*S+(z-b)*C
   if(v>=salmonDoor-.011&&v<=.301&&u<salmonRadius+.016)return y
   if(number===11&&u<6.48&&v>=-1.459&&v<=.116)return y
   return null
}
const L=window.Landmarks||={}
for(let [name,label,h,bins] of groups){
 L[name]={label,h,bins:bins.map(String),absoluteY:true,north:29,combine:true,phased:true,phaseMid:true,
   init(k,b){
     const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
     const rect=(x,z,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w*.5-u,z+j*d*.5-v])
     // The eastern RFP newsstand has an oversized archived depth.
     // Leave the real sidewalk gap behind the subway stairs.
     if(name==='fortySecond'){
       this.ignoreBins=['1090962','1087268']
       // The footprint includes the roof over Anita’s Way. Keep the
       // east and west walls as the solids, with the whole lane clear.
       const building=[[arcadeE,-.408],[-701.716,-.107],[-678.194,.03],[-639.881,.253],
        [-640.257,61.401],[-675.914,61.193],[-736.499,60.84],[-759.207,60.708],[arcadeE,57.167]]
       this.walls=[rect(-353.664,85.729,5.663,1.956),rect(-769.45,28.38,.779,57.92),
        building.map(([x,z])=>[x-u,z-v])]
       salmonEntrance(this,b,u,v)
       this.exteriorGuests=[
         // West 43rd's narrow pavement leaves space against the piers.
         [-466.672,-.606,1.167,'phone'],[-454.553,-.676,.127,'view'],
         // West 41st deliveries, then the quick turn up Sixth to the market.
         [-679.182,151.859,2.583,'browse'],[-657.168,151.777,-2.883,'phone'],
         [-639.067,143.472,-1.283,'view'],[-638.274,143.08,-1.369,'coffee'],
         [-639.114,130.388,-1.643,'browse'],[-638.903,127.566,-1.668,'view'],
         [-637.667,132.104,-.988,'phone'],[-639.146,104.722,-1.748,'view'],
         [-639.04,95.139,-1.371,'browse'],[-638.307,94.675,-1.416,'view'],
         [-646.581,90.241,-.199,'browse'],[-669.312,90.046,-.368,'view']
       ].map(([x,z,yaw,role])=>({x:x-u,z:z-v,y:k.height?.(...spot(x,z))??0,yaw,role}))
       // At W 43rd the two garage aprons cover a recessed parcel
       // between the surveyed sidewalk edge and Grace's north wall.
       this.walk=(a,b)=>{
         const x=u+a,z=v+b
         if(x>arcadeW&&x<arcadeE&&z>pathStart&&z<pathEnd)return galleryFloor(k,x,z)
         if(x> -432&&x< -412&&z>-.31&&z<60.535){
            const y=salmonFloor(x,z,z>30?salmonPortals[0]:salmonPortals[1])
            if(y!==null)return y
         }
         if(x>=-471.281&&x<=-323.693&&z>=60.002&&z<=62.243)return 21.917
         if(x>=-466.613&&x<=-452.261&&z>62.243&&z<=66.766)return 21.917
         if(x< -493.251||x> -471.48||z<.173||z>2.78)return forecourt(k,name,x,z)
         return (k.height?.(...spot(x,z))||0)+.033
       }
       this.block=(a,b)=>(abs(v+b-2.154)<.289&&abs(u+a+484.337)<.463)||
          (abs(u+a+639.684)<.277&&abs(v+b-137.906)<.341)||bankPost(u+a,v+b)
       if(window.Landmarks?.twoBryant)this.ignoreBins.push('1034195')
       if(window.Landmarks?.graceHall)this.ignoreBins.push('1034196')
       if(window.Landmarks?.sunyOptometry)this.ignoreBins.push('1034197')
     }
     if(name==='oneVanderbilt'){
       this.ignoreBins=['1090825']
       this.walls=[[[-142.73,-.44],[-142.73,59.69],[-132.16,59.69],[-109.16,55.29],[-78.32,50.31],[-78.32,31.247],[-79.72,31.247],[-79.72,-.44]].map(([x,z])=>[x-u,z-v])]
       this.block=(a,b)=>trees.some(([x,z,r])=>hypot(u+a-x,v+b-z)<r)
       this.walk=(a,b)=>{
         let x=u+a,z=v+b
         if(x< -77.2||x> -49.24||z<.67||z>60.52)return null
         return (k.height?.(...spot(x,z))||0)+.029
       }
       window.VanderbiltPlaza?.init(this,k,b)
     }
     if(name==='fortySecondEast'){
       this.ignoreBins=['1035334']
       this.exteriorVendors=restaurantStaff.map(([center,x,z,apron])=>({
          x:center-x-u,z:91.259-z-v,y:(k.height?.(...spot(center,91.259))||0)+.028,
          yaw:PI,apron,indoor:true,counter:1.026,reach:.368
       }))
       // The 330 Madison cases sit behind the continuous curb cut and
       // bus shelter. Keep people at the windows off the through path.
       this.exteriorGuests=[
         [-215.176,61.686,2.79,'phone'],[-205.294,61.91,-2.91,'browse'],
         [-194.083,61.482,-2.762,'browse'],[-193.49,62.371,-2.991,'view'],
         [-189.177,62.503,-.07,'coffee'],[-178.664,61.427,-3.096,'view'],
         [-172.365,62.864,.668,'phone'],[-166.93,49.817,-1.18,'view'],
         [-166.913,13.947,-1.583,'coffee'],[-166.841,6.218,-2.185,'browse']
       ].map(([x,z,yaw,role])=>({x:x-u,z:z-v,y:k.height?.(...spot(x,z))??0,yaw,role}))
       this.walk=(a,b)=>forecourt(k,name,u+a,v+b)
       this.walls=[]
       this.block=(a,b)=>eastObstacles(u+a,v+b)
       coveredEntry(k,this,b,u,v)
       public120(this,u,v,rect)
     }
   },
   build(k,b,lod=0){make(k,b,lod,name)}
 }
}
// 120 West 42nd Street and the raised public court at Three Bryant.
// Keep the low annex out of the skyline batch. The archive gives the
// annex the 191 m height of its neighbour across the plaza.
const courtW=-709.596,courtE=-685.887,courtN=89.742,courtS=152.753,
  courtZ=(courtN+courtS)*.5,courtX=(courtE+courtW)*.5,deckY=19.344,
  rampX=-689.176,first=1.588,tread=.378,flights=6,rampRun=14.36
const wing=(d,s)=>s>0?courtS-d:courtN+d
// Two broad through routes remain open, one along the Cubes and the
// second beside the tower. Both ramps land at the same entry as the steps.
const beds=[
  [-698.175,13.471,4.126,18.342],[-692.702,8.781,2.466,2.912],[-692.544,16.839,3.095,2.97]
]
const benches=[
  [-692.875,5.304,4.221,.677],[-694.723,6.462,.551,2.852],
  [-692.714,21.434,4.161,.704],[-690.881,20.226,.594,2.811]
]
const tables=[[-701.9,8.861],[-701.84,14.55],[-701.85,20.231],[-692.713,12.794]]
function approach(k,x,z){
  const d=min(z-courtN,courtS-z)
  if(d<0||d>first+rampRun||x<rampX&&d>first+tread*flights)return deckY
  const u=z<courtZ?courtN+first:courtS-first
  const start=(k.height?.(...spot(x,u))??18.35)+.039
  const progress=x<rampX?min(1,max(0,1+floor((d-first)/tread))/flights):min(1,max(0,(d-first)/rampRun))
  return start+(deckY-start)*progress
}
function courtSolids(x,z){
  if(x<courtW||x>courtE||z<courtN||z>courtS)return false
  const d=min(z-courtN,courtS-z)
  if(d>24.64)return false
  if(d>first-.147&&d<first+rampRun+.173&&abs(x-rampX)<.186)return true
  if(d>first-.421&&d<5.221&&(abs(x+700.152)<.143||abs(x+696.193)<.143))return true
  if((x+700.512)**2+(d-23.185)**2<.413**2)return true
  for(const [u,v,w,l]of beds)if(abs(x-u)<w*.5+.133&&abs(d-v)<l*.5+.133)return true
  for(const [u,v,w,l]of benches)if(abs(x-u)<w*.5+.126&&abs(d-v)<l*.5+.126)return true
  for(const [u,v]of tables)if(abs(x-u)<.667&&abs(d-v)<1.085)return true
  return false
}
L.bushTower={
 label:'Bush Tower · 130 West 42nd Street',h:128.912,bins:['1022577'],north:29,
 noSkyline:true,keepFar:true,absoluteY:true,phased:true,phaseMid:true,
 nearRange:108,midRange:387,
 init(k,b){
   const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
   this.walk=(a,b)=>forecourt(k,'bushTower',u+a,v+b)
 },
 build(k,b,lod=0){make(k,b,lod,'bushTower')}
}
L.bryantCourt={
 label:'The Cubes · 120 West 42nd Street',h:25.91,bins:['1090617'],north:29,
 noSkyline:true,keepFar:true,absoluteY:true,phased:true,phaseMid:true,
 nearRange:87,midRange:235,
 init(k,b){
   const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
   this.walk=(a,b)=>{
     const x=a+u,z=b+v
     if(x<=courtW||x>=courtE||z<=courtN||z>=courtS)return null
     return approach(k,x,z)
   }
   this.block=(a,b)=>courtSolids(a+u,b+v)
 },
 build:buildCourt
}
function buildCourt(k,b,lod=0){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,fine=near&&!k.eco,far=lod===2
 const phases=far||!k.phases?(...steps)=>{for(const fn of steps)fn()}:k.phases
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const satin=0xb8bfba,bright=0xdfe5e1,powder=0x96a2a1,ash=0x8b8274,
   paving=k.finish('granite'),rough=k.finish('bluestone'),pane=k.finish('shopglass')
 const materials=k.shared.street42||={},steel=0x738081
 const M=new T.Matrix4(),V=new T.Vector3(),plane=new T.PlaneGeometry()
 function quad(a,b,c,d,m){
   const p=plane.attributes.position
   p.setXYZ(0,...d);p.setXYZ(1,...c);p.setXYZ(2,...a);p.setXYZ(3,...b)
   plane.computeVertexNormals()
   k.add(plane,m)
 }
 function print(id,x,y,z,w,h,a=0,tilt=0){
   if(!near)return
   const {stamp,art}=materials.court
   k.add(stamp[id],art,M.makeRotationFromEuler(new T.Euler(tilt,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function deck(){
   // Six granite treads at the north and south ends with a continuous
   // landing between them. The east edge is a separate 1:13 ramp.
   const apron=first+tread*(flights-1),wide=rampX-courtW
   P((courtW+rampX)*.5,deckY,courtZ,wide,courtS-courtN-2*apron,paving,0,-half)
   P((courtE+rampX)*.5,deckY,courtZ,courtE-rampX,courtS-courtN-2*(first+rampRun),paving,0,-half)
   for(let s of S){
     const fly=(x,d,t)=>[x,t??approach(k,x,wing(d,s)),wing(d,s)]
     function ramp(x,v,t,u,level=null){
       const h=(a,d)=>fly(a,d,level==null?null:approach(k,a,wing(level,s)))
       if(s<0)quad(h(x,t),h(x,u),h(v,u),h(v,t),paving)
       else quad(h(x,u),h(x,t),h(v,t),h(v,u),paving)
     }
     for(const [a,b]of [[courtW,rampX],[rampX,courtE]]){
       const n=near?5:2
       for(let j=0;j<n;j++)ramp(a+(b-a)*j/n,a+(b-a)*(j+1)/n,0,first,0)
     }
     ramp(rampX,courtE,first,first+rampRun)
     for(let i=0;i<flights;i++){
       const t=first+i*tread,u=t+tread
       for(let j=0;j<4;j++){
         const x=courtW+wide*j*.25,v=x+wide*.25
         const h=(x,n)=>approach(k,x,wing(t+n,s))
         if(i<flights-1)ramp(x,v,t,u,t+.021)
         if(s<0)quad(fly(v,t,h(v,-.01)),fly(x,t,h(x,-.01)),fly(x,t,h(x,.01)),fly(v,t,h(v,.01)),rough)
         else quad(fly(x,t,h(x,-.01)),fly(v,t,h(v,-.01)),fly(v,t,h(v,.01)),fly(x,t,h(x,.01)),rough)
       }
     }
     // Raised granite cheek between the stairs and sloping passage.
     for(let i=0;i<flights;i++){
       const t=first+i*tread,u=i===flights-1?first+rampRun:t+tread
       const h=approach(k,rampX-.021,wing(t+.011,s))
       const a=fly(rampX,t),b=fly(rampX,u),c=fly(rampX,u,h),d=fly(rampX,t,h)
       if(s<0)quad(b,a,d,c,rough);else quad(a,b,c,d,rough)
     }
     if(!near)continue
     const rail=(x,h,t,u)=>{
       const y=approach(k,x,wing(t,s))+.952,Y=approach(k,x,wing(u,s))+.952
       R(x,y,wing(t,s),x,Y,wing(u,s),.035,satin,7)
       const N=ceil((u-t)/2.11)
       for(let j=0;j<=N;j++){
         const v=t+(u-t)*j/N,z=wing(v,s)
         R(x,approach(k,x,z)-h,z,x,y+(Y-y)*j/N,z,.037,steel,6)
       }
     }
     for(let x of [-700.152,-696.193])rail(x,.036,first-.145,apron+.517)
     rail(rampX+.025,.049,first,first+rampRun)
   }
   if(!near)return
   const z0=courtN+apron,z1=courtS-apron,depth=z1-z0
   for(let j=0;j<=13;j++){
     const x=courtW+.973+j*1.463
     P(x,deckY+.008,courtZ,.017,depth-.038,0x5c5b55,0,-half)
   }
   for(let j=0;j<36;j++){
     const z=z0+depth*(j+.5)/36,edge=z<courtN+first+rampRun||z>courtS-first-rampRun?rampX:courtE
     P((edge+courtW)*.5,deckY+.009,z,edge-courtW,.016,0x5c605f,0,-half)
   }
 }
 function furnishings(s){
   const stainless=k.finish('steel'),tint=0x71452a,sign=s
   // A low granite seat wall and short timber slats, wrapping around
   // each small square bed. Keep the wood off the approach paths.
   for(let [x,d,w,l] of benches){
     const z=wing(d,s),y=deckY
     B(x,y+.223,z,w,.451,l,rough)
     B(x,y+.437,z,w+.018,.088,l+.016,paving)
     if(!near||l>w)continue
     B(x,y+.483,z,w-.123,.078,l-.062,tint)
     for(let i=0;i<5;i++)B(x,y+.537,z+sign*(i-2)*.121,w-.176,.046,.112,[0x875032,0x935c35,0x7d4b2d][i%3])
     const line=sign*(d<10?.301:-.301)
     for(let k of S)B(x+k*1.383,y+.683,z+line,.075,.437,.073,steel)
     for(let j=0;j<3;j++)B(x,y+.673+j*.114,z+line,w-.184,.104,.046,j%2?0x8b582a:0x7c4a2b)
   }
   if(!near)return
   for(let [x,d]of tables){
     const z=wing(d,s)
     G(x,deckY,z,.266*sin(x+z),()=>{
       // Bistro tops, slatted folding chairs and crossed black legs.
       R(0,.692,0,0,.743,0,.431,bright,12)
       B(0,.346,0,.062,.725,.062,gun)
       for(const a of [0,half])B(0,.042,0,.592,.045,.055,iron,a)
       for(const j of S){
          G(0,0,j*.739,j>0?0:PI,()=>{
             B(0,.444,0,.413,.052,.379,0x344c45)
             for(let p of S){
               B(p*.171,.211,0,.034,.542,.031,iron,0,.58)
               B(p*.171,.294,-.042,.032,.681,.034,iron,0,-.577)
               B(p*.177,.616,.153,.025,.482,.023,iron,0,.198)
             }
             B(0,.755,.184,.418,.159,.039,0x4b655e,0,.186)
          })
       }
     })
   }
   // Flush slot drain, low steel bin and a small public passage plaque.
   const x=-700.512,z=wing(23.185,s)
   R(x,deckY,z,x,deckY+.936,z,.287,stainless,9)
   R(x,deckY+.939,z,x,deckY+.97,z,.246,dark,9)
   R(x,deckY+.942,z,x,deckY+.976,z,.18,iron,10)
   B(-698.262,deckY+.115,wing(22.646,s),.583,.285,.127,steel)
   print('pass',-698.262,deckY+.141,wing(22.719,s),.512,.236,s>0?PI:0)
   B(courtX,deckY+.002,wing(first+tread*(flights-1)+.154,s),14.592,.021,.112,gun)
   if(fine)for(let j=-3;j<=3;j++)B(courtX+j*2.092,deckY+.017,wing(first+tread*(flights-1)+.154,s),1.986,.017,.046,steel)
 }
 function planting(s){
   // The two interrupted beds preserve the long transverse line between
   // the lobby and the stepped glass volumes on the opposite side.
   const rng=k.rng(219056+s),shrubs=near&&window.CityBotanical?.(k,{name:'120 West · planters',seed:661+s})
   for(let [x,d,w,l]of beds){
     const z=wing(d,s)
     B(x,deckY+.122,z,w,.267,l,paving)
     B(x,deckY+.252,z,w-.187,.079,l-.197,0x302719)
     if(!near){B(x,deckY+.518,z,w-.227,.501,l-.253,0x3b5032);continue}
     for(let j of S){
       B(x+j*(w*.5-.036),deckY+.29,z,.078,.052,l,steel)
       B(x,deckY+.296,z+j*(l*.5-.034),w-.079,.048,.069,steel)
     }
     const nx=w>4?3:2,nz=l>8?14:3
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
       const u=x+(i+.5-nx*.5)*(w-.259)/nx,v=d+(j+.5-nz*.5)*(l-.194)/nz
       if(v<7.09&&abs(u+698.175)<1.174)continue
       const floral=(j+2*i)%7===1||d<10
       const size=min(1.457,w/nx+.27)
       shrubs?.add(floral?'annual':'laurel',u,deckY+.282,wing(v,s),size,floral?.339+rng()*.162:.401+rng()*.431,
         [0xe7b4a0,0xcb723a,0xe8c896][floor(3*rng())])
     }
   }
   if(shrubs)shrubs.flush()
 }
 function treesInCourt(s){
   if(!near)return
   const rng=k.rng(1925+s),leaf=new T.PlaneGeometry()
   const crown=(x,h,z,w,r,a,t)=>k.add(leaf,materials.green,M.makeRotationFromEuler(new T.Euler(t,a,0,'YXZ')).scale(V.set(w,r,1)).setPosition(x,h,z))
   for(let [x,d,h]of [[-698.204,15.938,6.841],[-692.702,8.775,5.855],[-692.489,16.872,5.237]]){
     const z=wing(d,s),y=deckY+.301
     const dx=.178*rng()-.097,dz=.136*rng()-.05
     R(x,y,z,x+dx,y+h*.52,z+dz,.112,0x645344,7)
     R(x+dx,y+h*.501,z+dz,x-dx,y+h*.911,z-dz,.077,0x635345,6)
     const sides=fine?8:5
     for(let j=0;j<sides;j++){
       const a=j*2.389+d,r=h*(.224+.065*rng()),p=cos(a)*r,q=sin(a)*r
       const u=x+p,v=z+q,H=y+h*(.628+.304*rng())
       R(x+dx,y+h*(.348+.063*(j%4)),z+dz,u-p*.256,H-.458,v-q*.256,.047,0x564436,5)
       if(fine)R(u-p*.256,H-.467,v-q*.256,u,H+.274,v,.026,0x4a3d37,4)
       crown(u,H,v,r*1.804,r*1.531,a,.146)
       crown(u-p*.539,H+.261,v-q*.525,r*1.854,r*1.699,a+1.149,.597)
       if(fine)crown(u-p*.425,H-.116,v-q*.417,r*1.722,r*1.693,a+2.017,1.153)
     }
     crown(x,y+h-.227,z,h*.584,h*.406,d,.224)
     crown(x,y+h-.364,z,h*.516,h*.477,d+1.375,.988)
   }
 }
 function sculpture(s){
   const x=-698.175,z=wing(5.89,s),y=deckY+.258
   B(x,y+.376,z,1.467,.798,1.417,rough)
   B(x,y+.83,z,1.435,.124,1.386,slates)
   B(x,y+.929,z,1.113,.117,1.068,iron)
   if(!near){B(x,y+2.42,z,.597,3.569,.585,bright);return}
   // Original forms built from turned metal plates. The two profiles
   // are different so the north and south landings read at a glance.
   const metal=k.finish('steel'),ring=new T.CylinderGeometry(1,.978,1,10)
   const n=fine?24:14,h=s<0?2.86:2.624
   for(let i=0;i<n;i++){
     const f=i/(n-1),a=f*4.171
     const w=s<0?.174+.171*sin(f*8.05)**2+.264*f**4:.132+.362*(1-f)+.319*f**6
     const dx=(s<0?.115:.151)*cos(a+.312),dz=(s<0?.063:.116)*sin(a*1.4)
     const t=y+1.051+f*h
     k.add(ring,s<0?(i%3?bright:satin):metal,
       M.makeRotationY(a*2).scale(V.set(w,h*.778/n,w*(s<0?.738:1.385))).setPosition(x+dx,t,z+dz))
   }
   R(x,y+.945,z,x,y+1.051+h,z,.082,steel,7)
 }
 function courtPage(){
   if(materials.court)return
   const stamp={},rng=k.rng(12042)
   const texture=k.tex(512,512,c=>{
     const fill=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
     function patch(name,x,y,w,h,draw){
       const g=stamp[name]=new T.PlaneGeometry(),uv=g.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(x+1+(w-2)*uv.getX(j))/512,1-(y+1+(h-2)*(1-uv.getY(j)))/512)
       phases(function annexGraphics(){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         draw(w,h)
         c.restore()
       })
     }
     function type(t,x,y,w,size,col,font='Arial'){
       c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
       c.font='bold '+size+'px '+font;c.fillText(t,x,y,w)
     }
     patch('bakery',0,0,306,64,()=>type('ROSETTA BAKERY',153,35,294,51,'#fff7de','Georgia'))
     patch('equinox',306,0,206,64,()=>type('E Q U I N O X',103,34,194,39,'#fffef4'))
     patch('annex',0,64,184,64,()=>type('1 2 0   W E S T',92,33,176,32,'#e5e5df'))
     patch('pass',184,64,132,64,()=>{
       fill(0,0,132,64,'#232723')
       type('PUBLIC SPACE',66,18,114,14,'#f0efe7')
       type('41 ST   ↔   42 ST',66,44,114,17,'#f0efe7')
     })
     patch('129',316,64,196,64,()=>type('129   W 4 1',98,34,187,39,'#282828'))
     // Original light installation for the north display. No photographed
     // signage or exterior imagery is used on these glass walls.
     patch('light',0,128,512,190,()=>{
       const q=c.createLinearGradient(0,0,380,157)
       q.addColorStop(0,'#461e2e');q.addColorStop(.42,'#bb4044')
       q.addColorStop(.83,'#d47853');q.addColorStop(1,'#86343a')
       fill(0,0,512,190,q)
       for(let j=0;j<17;j++){
         c.strokeStyle=j%2?'#ffccc155':'#f4b59155'
         c.lineWidth=4+j*.36;c.beginPath()
         c.ellipse(116+j*12,106,253-j*5,196-j*5,-.36,0,tau)
         c.stroke()
       }
       for(let j=0;j<512;j+=5)fill(j,0,1,190,'#41141a36')
       type('1 2 0',340,80,228,86,'#f4eddd','Georgia')
       type('W E S T  4 2 N D',340,139,209,25,'#fceac7')
     })
     patch('counter',0,318,256,194,()=>{
       fill(0,0,256,194,'#3f2e24')
       for(let i=0;i<24;i++)fill(i*11,0,9,115,i%2?'#685039':'#523823')
       for(let i=0;i<4;i++){
         const y=45+i*31
         for(let j=0;j<13;j++){
           const x=3+j*19
           c.fillStyle=['#bea060','#af6f37','#ecd291','#c37532'][floor(rng()*4)]
           c.beginPath();c.ellipse(x+11,y+1,8,5.5+rng()*6,-.25,0,tau);c.fill()
           fill(x+10,y-3,1.5,5,'#ffe6ad')
         }
         fill(0,y+10,256,5,'#311d14')
         fill(0,y+10,256,2,'#ffce85')
       }
       for(let i=0;i<3;i++){
         const x=46+i*77
         fill(x,0,1.6,21,'#181512');fill(x-24,21,48,4,'#fff0c8')
         fill(x-14,30,29,10,'#f0daaf')
       }
       fill(0,155,256,39,'#67422b');fill(0,152,256,4,'#f6e7c7')
     })
     patch('room',256,318,256,194,()=>{
       const q=c.createLinearGradient(0,0,0,192)
       q.addColorStop(0,'#1e2120');q.addColorStop(.58,'#60524b');q.addColorStop(1,'#252324')
       fill(0,0,256,194,q)
       for(let i=0;i<8;i++){
         fill(i*36,0,4,170,'#353534')
         fill(7+i*36,23,23,2,'#ffdd9d')
         fill(6+i*36,110,18,12,'#191e20');fill(12+i*36,130,5,32,'#151518')
       }
       fill(0,125,256,6,'#27211e')
     })
   },true)
   phases(function courtArtReady(){
     const art=new T.MeshBasicMaterial({map:texture,alphaTest:.43})
     art.userData.noShadow=true
     materials.court={stamp,art}
   })
 }
 const frontZ=91.333,backZ=150.739,leftX=-728.39,lo=18.395,story=6.096,
   firstY=lo+story,secondY=lo+2*story,roof=lo+3*story,crownY=lo+25.908
 function vestibule(x,y,w,title){
   G(x,y,0,0,()=>{
     B(0,1.466,-.711,w,3.344,.268,iron)
     B(0,2.957,.033,w+.422,.216,1.481,satin)
     for(let j of S){
       B(j*(w*.5-.039),1.417,-.226,.154,3.029,.886,steel)
       B(j*w*.22,1.411,-.238,.049,2.831,.213,satin)
       B(j*.23,1.427,-.159,.059,1.132,.077,bright)
       P(j*w*.237,1.464,-.37,w*.461,2.752,pane)
     }
     B(0,3.602,.077,w+.439,1.124,.164,iron)
     print(title,0,3.609,.178,w+.116,.961)
   })
 }
 function atrium(x,z,a,w,y,entry){
   G(x,0,z,a,()=>{
     if(!near){
       B(0,(y+firstY-1.573)*.5,-.213,w-.041,firstY-y+.92,.388,k.finish('glass'));return
     }
     const depth=3.951,count=round(w/2.151),pitch=w/count,top=firstY-.065
     P(0,(top+y-.713)*.5,-.073,w,top-y+.728,pane)
     B(0,top-.162,-1.895,w,.268,4.198,bright)
     B(0,y-.256,-1.966,w,.531,4.048,paving)
     const n=ceil(w/5.273),width=w/n
     for(let i=0;i<n;i++){
       const u=(i+.5-n*.5)*width,food=entry==='bakery'||!entry&&u>10.41
       print(food?'counter':'room',u,(y+top)*.5,-depth,width+.002,top-y+.071)
       if(!entry||abs(u)>3.923){
         B(u,y+.624,-1.569,width*.851,1.294,.684,food?wood:iron)
         B(u,y+1.326,-1.547,width*.867,.136,.781,food?bright:ash)
         if(fine&&food)for(let j=-2;j<=2;j++){
            B(u+j*width*.147,y+1.557,-1.672,width*.114,.343,.239,j%2?0xc1844f:0xc09053)
         }
       }
       B(u,top-.589,-1.923,width*.774,.047,.223,0xfff4d7)
     }
     for(let j=0;j<=count;j++){
       const u=(j-count*.5)*pitch
       B(u,(top+y-.381)*.5,.012,.078,top-y+.629,.154,satin)
       if(j%3===0)B(u,(top+y-.29)*.5,-.998,.377,top-y+.612,.454,bright)
     }
     B(0,top-1.402,-.004,w,.086,.231,satin)
     B(0,y+.144,.019,w,.118,.177,steel)
     if(entry){
       vestibule(0,y,5.69,entry)
       if(entry==='bakery'){
         B(0,firstY-.812,.078,10.255,1.072,.157,ink)
         print('annex',0,firstY-.813,.189,8.912,.977)
       }else{
         B(0,firstY-.899,.092,6.809,1.019,.173,bright)
         print('129',0,firstY-.927,.191,5.102,.868)
       }
     }else{
       for(let u of [-17.263,-1.902,17.169])vestibule(u,y,5.129,u>8?'bakery':u< -8?'equinox':'annex')
       B(0,top-.753,1.007,15.048,.177,2.488,satin)
       B(0,top-.887,2.227,15.116,.112,.173,steel)
     }
   })
 }
 function base(){
   const w=courtW-leftX,d=backZ-frontZ,m=(leftX+courtW)*.5,n=(frontZ+backZ)*.5
   B(m-2.242,firstY-4.231,n,w-4.586,8.426,d-8.496,gun)
   B(m,firstY-.177,n,w+.042,.329,d+.058,satin)
   B(leftX+.179,firstY-4.311,n,.41,8.582,d-.033,steel)
   if(far){B(m,lo+1.264,n,w,9.958,d,smoke);return}
   phases(function bakery(){
     atrium(m,frontZ,PI,w,grade(m,frontZ),'bakery')
     atrium(m,backZ,0,w,grade(m,backZ),'equinox')
   },function throughFace(){
     atrium(courtW,n,half,d,deckY)
   })
 }
 function volume(left,right,front,back,y,h,milk=false,display=false){
    const w=right-left,d=back-front,x=(left+right)/2,z=(front+back)/2
    const blue=milk?0xa6bbbb:0x476875
    if(!near){
      B(x,y+h*.49,z,w,h*.981,d,milk?blue:k.finish('glass'))
      B(x,y+h-.111,z,w+.033,.227,d+.021,satin)
      return
    }
    B(x,y+h*.462,z,w-1.277,h*.941,d-1.277,milk?0xa4b5b3:0x394443)
    B(x,y+h-.138,z,w+.041,.308,d+.058,bright)
    B(x,y+h+.025,z,w-.37,.083,d-.362,paving)
    B(x,y+.138,z,w+.021,.253,d+.032,satin)
    for(const [u,v,a,width]of [[x,front,PI,w],[right,z,half,d],[x,back,0,w],[left,z,-half,d]]){
      G(u,y,v,a,()=>{
        const n=round(width/2.62),active=display&&a===PI,sep=width/n
        if(active)print('light',0,h*.5,-.368,width-.094,h-.153)
        else if(!milk){
          const count=max(2,round(width/6.19)),pitch=width/count
          for(let j=0;j<count;j++)print('room',(j+.5-count*.5)*pitch,h*.5,-.552,pitch,h-.105)
        }
        P(0,h*.5,-.031,width,h-.201,pane)
        if(active)for(let j=1;j<5;j++)P(0,j*h/5,-.233,width-.115,.041,0x582d32)
        for(let i=0;i<=n;i++){
           const p=sep*(i-n*.5)
           B(p,h*.5,.039,.073,h,.117,satin)
           if(fine&&i>0&&i<n)B(p+.016,h*.5,.099,.029,h-.146,.021,bright)
        }
      })
    }
 }
 function steppedGlass(){
   // 20 ft floor spacing above the bakery. Stagger the missing volumes
   // and projecting bays independently so both terraces are open to sky.
   volume(leftX+.026,courtW-.113,frontZ+.127,107.244,firstY,story,false,true)
   volume(leftX+.063,courtW-4.631,107.298,133.129,firstY,story)
   volume(leftX+.058,courtW-.109,133.182,backZ-.147,firstY,story)
   volume(leftX+.131,courtW-3.486,frontZ+.132,111.89,secondY,story)
   volume(leftX+.156,courtW-4.449,128.046,136.218,secondY,story)
   volume(leftX+.163,courtW-2.103,136.261,backZ-.244,secondY,story)
   volume(courtW-4.411,courtW+1.819,128.069,136.12,secondY+.181,story-.219,true)
   if(!near)return
   const walk=firstY+.223
   for(let j=0;j<=13;j++)B(courtW-.164,walk+.398,107.377+j*1.971,.048,1.309,.041,steel)
   P(courtW-.19,walk+.449,120.173,25.477,1.098,pane,half)
   B(courtW-.165,walk+1.029,120.174,.086,.091,25.761,bright)
   for(let j=0;j<9;j++){
      const z=109.312+j*2.658
      B(courtW-1.854,walk-.007,z,1.237,.488,1.676,ash)
      B(courtW-1.854,walk+.283,z,1.106,.259,1.543,0x45603a)
   }
 }
 function mechanical(){
   const top=crownY
   for(let [x,z,w,d]of [[-722.011,100.384,8.791,11.726],[-722.161,141.177,9.196,11.359]]){
     B(x,(roof+top)*.5,z,w,top-roof,d,powder)
     B(x,top-.101,z,w+.194,.202,d+.23,satin)
     if(far)continue
     for(let j=0;j<(near?15:4);j++){
       const h=top-.345-j*(near?.437:1.493)
       B(x+w*.5+.044,h,z,.143,.167,d+.104,steel)
       B(x,h,z-d*.5-.019,w+.112,.15,.119,steel)
     }
   }
   if(!near)return
   for(let u of [-722.582,-718.731]){
      B(u,secondY+1.447,119.862,2.766,2.578,7.661,steel)
      for(let j of [-1,1]){
        const z=119.862+j*1.913
        R(u,secondY+2.773,z,u,secondY+2.885,z,1.133,gun,12)
        R(u,secondY+2.873,z,u,secondY+2.968,z,.45,satin,8)
      }
   }
 }
 G(X,0,Z,A,()=>{
   if(near&&!materials.court)phases(courtPage)
   if(near&&!materials.green)phases(function courtFoliage(){if(!materials.green)roofGarden(k,materials,phases)})
   phases(base,steppedGlass,mechanical)
   if(far)return
   phases(deck)
   for(let s of S)phases(function borders(){planting(s)},function steelwork(){sculpture(s)},
     function seating(){furnishings(s)},function grove(){treesInCourt(s)})
 })
}
// Selected NYC CityGML roof plates, decimetre precision, clockwise.
const survey={
 1034197:[[61.9,-471.4,0.2,-471.2,60.3,-447.9,60.2,-448.1,0.1,-453.8,0.1],
  [77.1,-471.3,11.7,-469.2,11.7,-469.1,39.1,-471.2,39.1,-471.2,60.3,-447.9,60.2,-448.1,0.1,-471.4,0.2],
  [82.7,-455.1,50.1,-447.9,50.1,-447.9,39.5,-455.1,39.5],
  [82.7,-466.1,44.8,-471.2,44.8,-471.2,58.7,-466.1,58.7],
  [82.7,-468.9,6.7,-469,0.2,-471.4,0.2,-471.3,11.7,-463.8,11.7,-463.8,6.7],
  [82.7,-451.1,11.5,-448.1,11.5,-448.1,0.1,-453.8,0.1,-453.8,6.9,-451.1,6.9],
  [82.7,-458.5,10.7,-458.5,17.4,-451.4,17.3,-451.4,10.7],
  [89.4,-455.1,50.1,-447.9,50.1,-447.9,39.5,-455.1,39.5]],
 1034198:[[20,-447.9,60.2,-389,60.2,-389.1,30.1,-402.9,30.1,-403,0,-448.1,0.1,-448.1,2.1],
  [60.9,-437.7,2.1,-448.1,2.1,-448,20.1,-438.6,20.1,-438.8,39.8,-448,39.8,-447.9,60.2,-390.1,60.2,-390.2,35.9,-402.7,35.9,-402.7,39.6,-411.8,39.6,-411.9,20.2,-402.9,20.1,-403,2.2,-412.5,2.2,-412.5,0,-417.5,0,-417.5,2,-432.9,2.1,-432.9,0,-437.7,0.1],
  [75.2,-432.8,5.3,-438,5.3,-438,7.5,-448,7.5,-448,20.1,-438.6,20.1,-438.8,39.8,-448,39.8,-447.9,60.2,-438.8,60.2,-438.8,55.1,-400,55,-400,60.2,-390.1,60.2,-390.2,39.6,-411.8,39.6,-411.9,20.2,-402.9,20.1,-402.9,7.1,-412.2,7.1,-412.2,5.1,-417.5,5.2,-417.5,7.4,-432.8,7.5],
  [91.9,-431.3,10.4,-448.1,10.4,-448,20.1,-438.6,20.1,-438.7,34.5,-434.8,34.5,-434.9,39.8,-438.8,39.8,-438.8,42,-443.5,42,-443.5,52.6,-438.8,52.6,-438.8,55.1,-400,55,-400,52.6,-395,52.6,-395,41.8,-402.7,41.8,-402.7,39.6,-411.8,39.6,-411.9,20.2,-407.4,20.2,-407.4,18.4,-402.9,18.4,-402.9,10.5,-418.9,10.5,-419,7.4,-431.3,7.4],
  [105,-429.4,34.5,-434.8,34.5,-434.9,39.8,-438.8,39.8,-438.8,42,-443.5,42,-443.5,52.6,-438.8,52.6,-438.8,55.1,-400,55,-400,52.6,-395,52.6,-395,41.8,-402.7,41.8,-402.7,39.6,-416.1,39.6,-416.1,34.5],
  [109.8,-429.4,34.5,-434.8,34.5,-434.9,37.3,-431.4,37.3,-431.4,38.8,-429.4,38.8,-429.4,43.3,-437,43.3,-438.1,44.4,-438.1,47.6,-408.8,47.5,-408.9,39.6,-416.1,39.6,-416.1,34.5],
  [114.8,-416.1,34.5,-429.4,34.5,-429.4,47.5,-408.8,47.5,-408.9,39.6,-416.1,39.6]],
 1035334:[[110.5,-21,150.8,-21,90.8,-52.8,90.8,-52.8,150.8,-34.2,150.8],
  [114.2,-37,106.6,-52.8,106.6,-52.8,142.6,-43.9,142.6,-43.9,135.1,-37,135.1],
  [125,-37,106.6,-52.8,106.6,-52.8,135.1,-37,135.1]],
 1035335:[[17.5,-102,90.7,-102,120.8,-143.1,120.8,-143.1,135.7,-113.9,135.7,-113.9,134.9,-107.3,134.9,-107.3,149.6,-101.8,149.6,-101.8,150.8,-52.8,150.8,-52.7,91.4,-52.8,90.8,-54.1,90.8],
  [46.2,-101.7,144.7,-101.8,150.8,-85,150.8,-85,128.1,-71.5,128,-71.6,150.8,-52.8,150.8,-52.8,90.8,-71.2,90.7,-71.2,107.7,-73.9,107.7,-84.8,107.7,-84.8,90.8,-102,90.7,-102,120.8,-143.1,120.8,-143.1,135.7,-113.9,135.7,-113.9,134.9,-101.7,134.9],
  [71,-101.7,139.9,-101.7,144.7,-85,144.7,-85,128.1,-71.5,128,-71.6,144.7,-52.8,144.7,-52.8,90.8,-71.2,90.7,-71.2,107.7,-73.9,107.7,-84.8,107.7,-84.8,90.8,-102,90.7,-102,120.8,-137.5,120.8,-137.6,135.7,-113.9,135.7,-113.9,134.9,-101.7,134.9],
  [92.9,-52.8,96.6,-71.2,96.6,-71.2,107.7,-73.9,107.7,-84.8,107.7,-84.8,96.6,-102,96.6,-102,120.8,-131.7,120.8,-131.7,135.7,-113.9,135.7,-113.9,134.9,-101.7,134.9,-101.7,139.9,-85,139.9,-85,128.1,-71.5,128,-71.6,139.9,-52.8,140],
  [114.5,-102,121.7,-102.7,121.7,-102.7,127.1,-101.7,127.2,-101.7,134,-85,134.1,-85,128.1,-71.5,128,-71.5,134.1,-52.8,134.1,-52.7,102,-71.2,102,-71.2,107.7,-84.8,107.7,-84.8,101.6,-102,101.6],
  [175.2,-102.7,121.7,-102.7,127.1,-101.7,127.2,-101.7,128,-52.8,128.1,-52.8,107.7,-102,107.7,-102,121.7],
  [200.7,-102.7,121.7,-102.7,127.1,-101.7,127.2,-101.7,128,-95.9,128,-95.9,127.8,-88.2,127.7,-88.2,128,-82.2,128,-82.2,127.7,-73.9,127.7,-73.9,128.1,-67.9,128.1,-67.9,127.7,-60.3,127.7,-60.3,128.1,-52.8,128.1,-52.8,107.7,-60.3,107.7,-60.3,108,-67.9,108,-67.9,107.7,-73.9,107.7,-73.9,108,-82.2,108,-82.2,107.7,-88.2,107.7,-88.1,108,-95.9,108,-95.9,107.7,-102,107.7,-102,121.7],
  [202.3,-59.4,110.8,-96.8,110.8,-96.8,125,-59.4,125,-59.4,126.7,-54.6,126.7,-54.6,118.7,-58.2,118.7,-59.4,120.8],
  [204.8,-59.4,120.8,-59.4,126.7,-54.6,126.7,-54.6,118.7,-58.2,118.7]],
 1035336:[[22.1,-140.7,90.7,-143,93.1,-143.1,120.8,-102,120.8,-102,90.8,-110.7,90.7],
  [79.1,-117.1,98.4,-143,98.4,-143.1,114.9,-117.1,114.9],
  [86.2,-141.4,100.6,-141.4,112.8,-119,112.8,-119,100.6],
  [91.6,-122.8,100.6,-139.4,100.6,-139.4,111.1,-138,112.8,-121.3,112.8,-121.3,102.2],
  [97.8,-137.1,103.1,-137.1,109.7,-122.9,109.7,-122.9,103.1]],
 1035347:[[26,-247,4.2,-246.9,23.5,-242.3,23.5,-242.2,60.1,-217.6,60,-217.7,4.1,-230.2,4.2],
  [45.9,-242.2,53.8,-217.6,53.7,-217.7,4.1,-247,4.2,-246.9,23.5,-242.3,23.5],
  [60.5,-217.6,10,-247,10.1,-246.9,23.5,-242.3,23.5,-242.2,53.8,-217.6,53.7],
  [114.3,-217.6,10,-247,10.1,-246.9,23.5,-242.3,23.5,-242.2,35.3,-217.6,35.3],
  [117.9,-217.6,10,-247,10.1,-246.9,23.5,-242.3,23.5,-242.2,35.3,-217.6,35.3]],
 1035348:[[40,-167.8,60.5,-167.9,0.1,-217.9,0.1,-217.8,60.6,-206.3,60.6],
  [56.8,-204.2,6.4,-217.9,6.4,-217.8,60.6,-167.8,60.5,-167.8,25.6,-174.7,25.6,-174.7,6.4],
  [78.9,-204.2,12.9,-205.9,12.9,-205.9,19.2,-214.3,19.2,-214.3,25.7,-217.9,25.7,-217.8,53.7,-174.7,53.6,-174.7,25.6,-189.1,25.6,-189.1,12.9],
  [151.4,-204.2,12.9,-205.9,12.9,-205.9,19.2,-214.3,19.2,-214.3,41.5,-205.9,41.5,-205.8,47.7,-189,47.7,-189.1,12.9],
  [162.2,-204.2,12.9,-205.9,12.9,-205.9,19.2,-214.3,19.2,-214.3,41.5,-205.9,41.5,-205.8,47.7,-189,47.7,-189.1,12.9]]
}
// A single facade material for all roof tiers. UV counts window bays and stories.
// Style, pane half-width and a deterministic tint index travel on vertex colors.
function skin(k){
 const T=k.T,m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 m.defines={USE_UV:''}
 m.customProgramCacheKey=()=>k.eco||!k.roofField?.tex?'42nd: day 6':'42nd: day 6 with Midtown'
 m.onBeforeCompile=s=>{
  const vars='varying vec3 tSite,tFace;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   tSite=(modelMatrix*vec4(position,1.)).xyz;tFace=mat3(modelMatrix)*normal;
  `)
  s.fragmentShader=vars+`
   float tRand(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
    vec2 cell=floor(vUv),q=fract(vUv),dd=.49-abs(q-.5);
    vec2 aa=clamp(fwidth(vUv),vec2(.002),vec2(.35));
    float st=vColor.x,vary=vColor.z,facet=tRand(cell+floor(tSite.xz*.002)+vary*10.);
    bool curtain=st>3.5;
    // The older, paired punches on Park are narrow enough to leave
    // nearly a full metre of stone on both sides of the floor plate.
    vec3 stone=st<-.5?vec3(.333,.292,.273):st<.5?vec3(.624,.538,.433):st<1.5?vec3(.396,.308,.217):st<2.5?vec3(.737,.694,.603):vec3(.428,.365,.324);
    vec2 edge=dd-vec2(.49-vColor.y,curtain?.04:st<-.5?.298:.175);
    if(st>4.5&&st<5.5)edge.y=dd.y-.086;
    if(st>5.5&&st<6.5)edge.y=dd.y-.101;
    if(st>6.5)edge.y=dd.y-.016;
    if(st>7.5)edge.y=dd.y-(st>8.5?.023:.146);
    vec2 plane=smoothstep(-aa*.5,aa*.5,edge);
    float windowMask=plane.x*plane.y;
    vec2 bar=abs(fract(vUv*vec2(2.,2.)+.5)-.5);
    float pane=smoothstep(.009-aa.x,.033+aa.x,bar.x);
    if(!curtain&&st>-.5)pane*=smoothstep(.009-aa.y,.044+aa.y,bar.y);
    // A real pane on 42nd is about 1.6 metres wide. Integrate the
    // narrow mullion over the camera footprint so it fades to its
    // area at distance, even on the raking view down Sixth Avenue.
    if(st>6.5){
      float d=.5-abs(q.x-.5),line=st>7.5?.015:.012;
      float barCover=clamp((line+.5*aa.x-d)/aa.x,0.,min(1.,2.*line/aa.x));
      pane=1.-mix(barCover,2.*line,smoothstep(.14,.35,aa.x));
      float halfFrame=st>9.5?(st>10.5?.083:.058):st>7.5?(st>8.5?.035:.156):.013;
      float sash=clamp((dd.y+.01-halfFrame)/aa.y+.5,0.,1.);
      windowMask=mix(sash,1.-2.*halfFrame,smoothstep(.148,.348,aa.y));
      float row=floor((tSite.y-34.913)/3.968);
      facet=tRand(vec2(floor(vUv.x)+vary*10.,row+floor(vUv.y)*.02));
      facet=mix(facet,.46,smoothstep(.177,.348,max(aa.x,aa.y)));
    }
    float rib=smoothstep(.003-aa.y,.022+aa.y,dd.y);
    float shade=mix(.55,1.,smoothstep(.01-aa.y,.047+aa.y,edge.y));
    if(curtain){
      stone=st<4.5?vec3(.122,.157,.185):st<5.5?vec3(.776,.734,.644):st<6.5?vec3(.647,.589,.49):vec3(.207,.247,.253);
      if(st>9.5){
        stone=(st>10.5?vec3(.083,.186,.168):vec3(.326,.402,.431))*(.867+.149*facet);
      }else if(st>7.5){
        float cloud=tRand(vec2(floor(vUv.x*1.75),floor(tSite.y*.252)));
        float block=abs(fract(vUv.x*1.75+.5)-.5);
        float joint=clamp((.003+.7*aa.x-block)/max(.002,1.4*aa.x),0.,min(1.,.006/aa.x));
        stone=vec3(.756,.703,.632)*(.94+.085*cloud-.353*joint);
      }
      stone*=.76+.24*rib;
      if(st>5.5&&st<6.5)stone*=.92+.08*cos(121.*vUv.x);
    }else{
      float grain=tRand(floor(vUv*vec2(3.,9.)));
      stone*=(.89+.085*grain+.043*facet)*(.827+.173*smoothstep(.005,.052,min(dd.x,dd.y)));
      stone*=.71+.29*smoothstep(.023,.064,abs(min(edge.x,edge.y)));
    }
    diffuseColor.rgb=stone;
  `).replace('#include <opaque_fragment>',`
    vec3 N=normalize(tFace),I=normalize(tSite-cameraPosition),T42=vec3(N.z,0.,-N.x);
    vec3 ray=reflect(I,N);
    float angle=max(.001,dot(ray,N)),fres=pow(1.-min(1.,angle),3.);
    vec2 sl=vec2(dot(ray,T42),ray.y)/max(angle,.117);
    sl+=.004*(facet-.5)+.004*sin(6.283*vec2(2.*q.x,q.y));
    vec2 rp=vec2(dot(T42,tSite),tSite.y)+sl*34.;
    float district=tRand(vec2(floor(rp.x/27.),13.)),top=45.+district*92.;
    vec2 block=abs(fract(rp/vec2(2.48,3.59))-.5);
    vec2 blur=clamp(fwidth(rp)*vec2(.205,.14),vec2(.007),vec2(.32));
    vec2 openings=1.-smoothstep(vec2(.29,.338)-blur,vec2(.29,.338)+blur,block);
    vec3 street=mix(vec3(.21,.16,.126),vec3(.563,.541,.521),district)*(.95-.805*openings.x*openings.y);
    vec3 zenith=mix(vec3(.84,.946,1.),vec3(.151,.347,.676),sqrt(max(ray.y,0.)));
    vec3 reflected=mix(street,zenith,smoothstep(top-.6,top+.6,rp.y));
    #ifdef CITY_LOCAL_GLASS
      reflected=mirrorVista(tSite,N,sl,reflected,zenith,.955);
    #endif
    float blinds=step(.72,facet)*smoothstep(.66,.704,q.y+.359*facet-.312);
    vec3 office=blinds*vec3(.141,.13,.102)+mix(vec3(.008,.012,.017),vec3(.039,.028,.02),facet);
    office+=step(.957,facet)*smoothstep(.36,.381,q.y)*vec3(.179,.103,.044);
    vec3 reflectedGlass=office+reflected*vec3(.71,.898,1.)*((.163+vary*.269)+fres*.42);
    vec3 frame=mix(vec3(.044,.051,.052),vec3(.209,.257,.258),fres+vary*.321);
    if(st>9.5){
      // Low-iron glass around the tower and a cooler green curtain
      // across the intersection. Keep office strips behind the glass.
      bool green=st>10.5;
      vec3 tint=green?vec3(.392,.869,.786):vec3(.786,.983,1.089);
      float strip=1.-smoothstep(.016,.046+aa.y,abs(q.y-.689));
      float lights=smoothstep(.67,.79,facet)*strip;
      office=office*.549+vec3(.368,.311,.223)*lights;
      reflectedGlass=office+reflected*tint*((green?.496:.61)+.333*fres);
      frame=mix(vec3(.14,.18,.195),vec3(.388,.441,.461),fres+.125);
    }else if(st>7.5){
      // Smoke-coloured office glass beneath the Grace Building's
      // travertine strips. Read the lit soffits from below.
      float station=floor((tSite.y-34.913)/3.968);
      float suite=tRand(vec2(station,floor(vary*4.)));
      vec2 grid=abs(fract(q*vec2(1.,1.)+vec2(.057*facet,.214))-.5);
      float light=1.-smoothstep(.008,.018+aa.y,grid.y);
      float activeLight=smoothstep(.717,.967,suite*.812+facet*.316);
      float frameShade=.759+.241*smoothstep(.015,.154,dd.x);
      float screen=step(.825,facet)*smoothstep(.36,.45,q.y);
      office=vec3(.009,.009,.012)+vec3(.026,.025,.024)*facet;
      office+=vec3(.073,.057,.039)*screen;
      office+=vec3(.514,.284,.085)*activeLight*(.099+.817*light);
      float tint=.113+.238*fres;
      reflectedGlass=(office+reflected*vec3(.667,.704,.762)*tint)*frameShade;
      frame=vec3(.022,.019,.017)+.124*fres;
    }else if(st>6.5){
      reflectedGlass=reflected*vec3(.74,.947,1.147)*(.361+.421*fres)+office*.426;
      frame=vec3(.052,.064,.068);
    }
    if(st>11.5){
      // The square black granite punches at 1155 are well inside each
      // module. The chamfered corners use the ordinary glass profile.
      vec2 clear=smoothstep(vec2(.227,.246)-aa*.55,vec2(.227,.246)+aa*.55,dd);
      vec2 lip=smoothstep(vec2(.208,.229)-aa*.55,vec2(.208,.229)+aa*.55,dd);
      float joint=smoothstep(.009-aa.x,.017+aa.x,min(dd.x,dd.y));
      vec3 rock=vec3(.018,.021,.027)*(.62+.248*facet+.333*joint);
      rock+=reflected*vec3(.076,.1,.124)*(.711+.299*facet+.337*fres);
      outgoingLight=rock*(1.-.721*lip.x*lip.y);
      reflectedGlass=office*.484+reflected*vec3(.494,.551,.636)*(.611+.421*fres);
      pane=1.;shade=1.;windowMask=clear.x*clear.y;
    }
    #ifdef CITY_INTERIOR
      frame=nxOutside(frame);
      reflectedGlass=nxOutside(reflectedGlass);
      if(st>11.5)outgoingLight=nxOutside(outgoingLight);
      float nxLot=floor(vary*879.+.5)+floor(st+.5)*23.+floor(N.x*6.+.5)*13.+floor(N.z*6.+.5);
      vec2 nxSize=fwidth(vUv);
      vec3 nxWork=nxTenancy(vUv,nxLot,.953,nxSize);
      float nxTube=1.-smoothstep(.017,.049+nxSize.y,abs(q.y-.688));
      float nxShade=(1.-.482*blinds)*(.359+.17*facet+.389*nxTube);
      reflectedGlass+=nxWork*nxShade*(1.-fres*.418);
      if(st>5.5&&st<7.5&&vary>.91&&tSite.y>314.){
         float summit=smoothstep(314.,340.,tSite.y);
         vec3 crown=mix(vec3(.076,.133,.213),vec3(.291,.467,.793),smoothstep(347.,411.,tSite.y));
         reflectedGlass+=crown*summit*nxCycle.x*(.38+.43*facet+.356*nxTube);
      }
    #endif
    outgoingLight=mix(outgoingLight,mix(frame,reflectedGlass,pane)*shade,windowMask);
    #include <opaque_fragment>
  `)
  window.CityLocalGlass?.(k,s)
  k.night?.emission(s)
 }
 return m
}
const labels=['ONE  VANDERBILT','SUMMIT','Grand Central Terminal','TRANSIT HALL','VANDERBILT  PLAZA','Le Pavillon','MADISON  AVENUE','ONE GRAND CENTRAL PLACE','60 EAST 42ND STREET','Chick-fil-A','50  EAST  42ND','120 PARK AVENUE','330  MADISON','5 EAST 42','1 EAST 42','TABLETIME','18 EAST 42','11 WEST 42','NEW YORK UNIVERSITY','29 WEST 42','THE   GRACE   BUILDING','Gabriel Kreuther','2 BRYANT PARK','WHOLE FOODS MARKET','3 BRYANT PARK','Bank of America','ONE BRYANT PARK','Stephen Sondheim Theatre','Subway','42 St – Bryant Park','BRYANT PARK','42nd Street','FIFTH AVENUE','TO GRAND CENTRAL','Vanderbilt Avenue','REGIONAL RAIL','READING ROOM','BREADS BAKERY','Wafels & Dinges','RESTROOMS']
// The two shop counters, in 42nd Street coordinates. Each vendor stands
// behind the short side, 36.8 cm from the rear of the service surface.
const restaurantStaff=[[-234.565,1.034,-2.576,"forest"],[-241.52,0.686,-3.006,"red"]]
// The lower two rows of formerly unreferenced directional art (indices
// 30 through 35) now hold the marquee and three menu illustrations.
function lunchGraphics(c){
   c.save();c.translate(0,410)
   c.textAlign='center';c.textBaseline='middle'
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,col,a=0)=>{
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
   }
   const print=(s,x,y,w,size,col,font='Arial')=>{
      c.font='bold '+size+'px '+font;c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const gradient=(x,y,w,h,upper,lower)=>{
      const g=c.createLinearGradient(x,y,x,y+h)
      g.addColorStop(0,upper);g.addColorStop(1,lower);rect(x,y,w,h,g)
   }
   const bone='#fff5db',maroon='#b71523',black='#1b1b1c',yellow='#ffb724'
   // Dotted theatre letters on a mica-coloured surround.
   gradient(0,0,363,82,'#583121','#2d2017')
   for(let i=0;i<19;i++)rect(i*21,0,2,82,'#412317')
   rect(5,6,353,70,'#edaa52');rect(7,8,349,66,'#67432c')
   rect(10,11,343,60,'#251712')
   const glyphs={
      T:'11111/00100/00100/00100/00100/00100/00100',
      A:'01110/10001/10001/11111/10001/10001/10001',
      B:'11110/10001/10001/11110/10001/10001/11110',
      L:'10000/10000/10000/10000/10000/10000/11111',
      E:'11111/10000/10000/11110/10000/10000/11111',
      I:'11111/00100/00100/00100/00100/00100/11111',
      M:'10001/11011/10101/10101/10001/10001/10001'
   }
   for(let layer=0;layer<2;layer++)for(const [i,ch] of [...'TABLETIME'].entries()){
      const rows=glyphs[ch].split('/')
      for(let j=0;j<7;j++)for(let l=0;l<5;l++){
         if(rows[j][l]!=='1')continue
         const x=22+i*36.55+l*6.51,y=20+j*6.96
         if(!layer)oval(x,y,6.14,6.04,'#f680295f')
         else{
            oval(x,y,3.08,3.11,'#ffc355')
            oval(x-.28,y-.42,2.29,2.58,i+j===6?'#ead79d':'#fffada')
         }
      }
   }
   // Distinct artwork for the three boards and the order terminals.
   for(let i=0;i<3;i++){
      c.save();c.translate(364+i*125,0)
      gradient(0,0,125,82,i===1?'#5c251a':'#fff2d1',i===1?'#c1381e':'#dbc6a4')
      const col=i===1?bone:black
      print(['CLASSICS','FRIES','COFFEE'][i],61,13,105,14,col)
      oval(62,68,45,5,'#35170244')
      if(i===0){
         oval(62,63,43,8,'#ab5b26');oval(62,61,43,7,'#eaa247')
         oval(62,54,46,8,'#60301e');oval(62,50,46,6,'#8d4a21')
         rect(20,44,83,6,'#ffe57c')
         for(let q=0;q<17;q++)oval(19+q*5.3,42+2.3*sin(q*4),6,4,q%2?'#698b28':'#92aa32')
         oval(62,38,44,13,'#ac4f1c');oval(62,35,43,13,'#f2a03c')
         oval(61,31,37,8,'#fab854')
         for(let j=0;j<27;j++)oval(30+(j*11.2)%64,29+(j*5.6)%10,1.68,.71,'#fff1b9',sin(j))
      }else if(i===1){
         for(let m=0;m<24;m++){
            c.save();c.translate(36+m*2.22,43);c.rotate((m-12)*.028)
            rect(-2,-18+sin(m*3.57)*6,4.8,31,m%3?yellow:'#fee599');c.restore()
         }
         c.beginPath();c.moveTo(29,35);c.quadraticCurveTo(61,56,97,35)
         c.lineTo(87,69);c.lineTo(39,69);c.closePath();c.fillStyle='#cb1323';c.fill()
         for(const x of [58,68]){
            c.beginPath();c.ellipse(x,61,5,10,0,PI,tau);c.strokeStyle='#ffce2f';c.lineWidth=3;c.stroke()
         }
      }else{
         for(let j=0;j<2;j++){
            const x=24+j*43,y=22+7*j
            rect(x+2,y+4,31,39-j*7,j?bone:maroon)
            rect(x,y,35,6,'#211a17');rect(x+2,y-2,31,3,'#452819')
            rect(x+4,y+15,27,13,'#a18054')
            oval(x+18,y+22,5,4,'#533322',-.58)
            oval(x+24,y+21,3,4,'#72432e',.64)
         }
      }
      c.restore()
   }
   rect(739,0,284,82,black)
   rect(739,0,200,42,maroon);print('McDonald’s',839,22,189,33,'#fffdf7')
   print('ORDER',781,61,71,18,bone);print('PICK UP',878,61,86,18,bone)
   rect(940,0,83,40,'#064b68');print('ATM',981,21,68,25,'#f2fcff')
   rect(940,41,83,40,'#293230');print('OPEN',981,62,69,21,'#ff7c47')
   c.restore()
}
// 42nd at Madison. Recut the unused 23–27, 29 and 37–38 cells of the existing
// 1024 sheet, clear of the food hall row below. No new storefront map.
const shopRects=[
 [0,328,248,82],[248,328,93,82],[341,328,224,41],
 [565,328,39,41],[604,328,39,41],[643,328,39,41],
 [682,287,89,123],[771,287,84,123],[855,287,168,45],
 [855,332,168,44],[855,376,83,34],[938,376,85,34],
 [341,492,682,41],[0,123,87,41],[87,123,59,41]
]
function shopArt42(c){
   const red='#c41933',ivory='#fff8e9',night='#141d31',gilt='#e0bb80'
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,col,a=0)=>{
      c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()
   }
   const type=(s,x,y,w,size,col,font='bold @px Arial')=>{
      c.fillStyle=col;c.font=font.replace('@',size);c.fillText(s,x,y,w)
   }
   function card(i,top,bottom,draw){
      const [x,y,w,h]=shopRects[i]
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
      const g=c.createLinearGradient(0,0,w*.27,h)
      g.addColorStop(0,top);g.addColorStop(1,bottom)
      rect(0,0,w,h,g);draw(w,h);c.restore()
   }
   function sandwich(x,y,r){
      c.save();c.translate(x,y);c.scale(r,r)
      oval(0,9,24,2.8,'#432a244a')
      oval(0,6,20,6,'#b54d19');oval(-1,5,20,5,'#f4aa42')
      for(let i=0;i<4;i++)oval(-15+i*10,4+(i&1),6.3,1.8,i%2?'#829a2c':'#42581c')
      oval(0,1,21,5,'#702f12')
      for(let i=0;i<30;i++)oval(-20+(i*29)%41,sin(i*2.2)*2,3.45,1.96,['#b35519','#eb932e','#9e390c'][i%3])
      oval(0,-4,20,5,'#fff0b2');oval(0,-8,20,7,'#cd5e0e')
      oval(0,-9,19,6,'#eba13d');oval(-4,-12,11,2,'#f8c568')
      for(let i=0;i<13;i++)oval(-14+(i*3)%28,-8+3.14*cos(i),.89,.43,ivory,i*.38)
      c.restore()
   }
   function shades(x,y,r,alt=0){
      c.save();c.translate(x,y);c.scale(r,r)
      const frame=alt?'#683a20':'#171821'
      rect(-17,-5,34,2,frame);rect(-4,-3,8,1.6,frame)
      for(let s of S){
         oval(s*8,0,7.7,6.2,frame,-.28*s)
         oval(s*8,0,6.6,5,alt?'#996645':'#283548',-.28*s)
         oval(s*8,1.1,5.8,3.9,alt?'#c49c77':'#465566',-.28*s)
         oval(s*8-1,-2,3.7,.65,'#fff9ea83',-.53)
         rect(s*15-.5,-4.6,1.3,1,gilt)
      }
      c.restore()
   }
   c.save();c.textAlign='center';c.textBaseline='middle'
   card(0,'#fbf8ef','#ded9ce',()=>{
      // Draw the curled initial and its comb independently of system fonts.
      for(let i=2;i>=0;i--){
         c.save();c.translate(1.5*i,i*1.8)
         const col=['#ce1334','#9d1325','#baa99c'][i]
         c.fillStyle=c.strokeStyle=col;c.lineCap='round';c.lineWidth=5.7
         c.beginPath();c.moveTo(38,40);c.bezierCurveTo(54,19,33,14,20,34)
         c.bezierCurveTo(4,60,26,80,48,52);c.stroke()
         for(let j=0;j<4;j++)oval(14+j*6.4,12+1.1*(j-2)*(j-2),2.8,2.5+j*.78,col,(j-2)*.45)
         c.beginPath();c.moveTo(16,30);c.lineTo(5,31);c.lineTo(11,38);c.fill()
         c.font='italic bold 53px Georgia';c.lineWidth=.98
         c.strokeText('hick-fil-A',143,47,193);c.fillText('hick-fil-A',143,47,193)
         c.restore()
      }
      oval(27,32,1.8,2.3,'#41181d')
   })
   card(1,'#fffcf1','#e6d9bf',()=>{
      type('CHICKEN',47,13,78,14,red)
      type('S A N D W I C H',47,25,77,9,night)
      sandwich(46,56,1.84)
   })
   card(2,'#fff9e8','#ecdfc7',()=>{
      for(let i=0;i<4;i++){
         const x=28+i*56
         type(['CLASSICS','SPICY','NUGGETS','BREAKFAST'][i],x,7,49,8,red)
         sandwich(x-5,25,.73)
         rect(x+11,17,7,15,red);rect(x+10,16,9,2,'#fff')
         rect(x+14,13,1,4,'#bc845e')
         rect(x-19,35,37,1.4,'#75684f')
         rect(x+27,0,1,41,'#bcaa87')
      }
   })
   for(let i=0;i<3;i++)card(3+i,[ivory,night,'#b9212a'][i],['#e0dacb','#0b1324','#7c0917'][i],()=>{
      const col=i?ivory:night
      if(i===1){
         type('NEW YORK',20,13,33,9,col)
         type('NY',19,26,30,19,col,'italic bold @px Georgia')
      }else{
         type('I',12,13,11,16,col,'bold @px Georgia')
         type('♥',25,13,19,19,i?ivory:red)
         type('NY',19,28,32,18,col,'bold @px Georgia')
      }
   })
   card(6,'#eb945e','#f5d1a7',()=>{
      oval(27,59,49,56,'#ffdbac')
      type('SUN',44,19,74,32,night,'bold @px Georgia')
      type('C O L L E C T I O N',44,37,72,8,night)
      c.translate(44,66);c.rotate(-.19);shades(0,0,2.35)
      c.rotate(.19);type('COHEN’S',0,42,76,17,night)
   })
   card(7,'#304755','#111826',()=>{
      c.translate(40,45);c.rotate(.23);shades(0,0,2.23,1);c.rotate(-.23)
      type('EYE',2,34,66,29,ivory,'bold @px Georgia')
      type('E X A M S',2,57,65,14,gilt)
   })
   card(8,'#fffae9','#dec7a8',()=>{
      for(let j=0;j<2;j++)for(let i=0;i<5;i++)shades(18+i*33,12+21*j,.84,(i+j)&1)
      rect(0,21,168,2,'#8a7158');rect(0,42,168,2,'#8a7158')
   })
   card(9,'#7badd1','#ffd78e',()=>{
      oval(106,18,12,12,ivory)
      for(let i=0;i<26;i++){
         const x=i*6.6,y=7+13*abs(cos(i*2.19))
         rect(x,y,7.5,29,['#3c4150','#586473','#514856'][i%3]);rect(x+2,y-4,2.5,6,night)
         if(i===12||i===2)rect(x+2.5,1,1,13,night)
         for(let j=0;j<3;j++)rect(x+1.3,y+3+j*3,3.4,1.16,gilt)
      }
      rect(0,26,168,18,night)
      type('N E W   Y O R K   C I T Y',84,35,158,13,ivory,'@px Georgia')
   })
   card(10,'#252322','#110d0a',()=>{
      type('3 1 5',41,11,65,17,gilt,'bold @px Georgia')
      type('MADISON AVENUE',41,24,76,8,ivory)
   })
   card(11,'#c81a33','#9a0c1e',()=>{
      type('PICK UP',42,13,74,17,ivory)
      type('O R D E R S',42,25,66,8,ivory)
   })
   card(12,'#9c1025','#c22236',(w,h)=>{
      // The clear reading angle from the sidewalk is on the drop,
      // never on the almost edge-on sloping canvas.
      rect(0,2,w,2,'#780f24');rect(0,h-4,w,1,'#ef9490')
      for(let s of S){
         const x=w*.5+s*282
         rect(x-35,19,70,1.8,'#ffddd2')
         oval(x,20,4.7,4.7,'#fff1de')
      }
      c.save();c.translate(w*.5,h*.5+1);c.scale(1.115,1)
      type("COHEN’S FASHION OPTICAL",0,1,423,31,'#750c1c')
      type("COHEN’S FASHION OPTICAL",0,0,423,31,'#fff9e9')
      c.restore()
   })
   card(13,'#f3ce82','#9e763f',()=>{
      type('ABRAMSON',44,12,78,14,night,'bold @px Georgia')
      type('B R O T H E R S',44,23,75,8,night)
      type('315 MADISON AVENUE',44,33,78,7,night)
   })
   card(14,'#b91718','#981722',()=>{
      type('SPRINKLER',29,11,54,9,ivory)
      type('FIRE DEPT.',29,21,53,10,ivory)
      type('CONNECTION',29,31,54,8,ivory)
   })
   c.restore()
}
function paint(k,phases){
 const T=k.T
 const map=k.tex(1024,1024,c=>{
  const rand=k.rng(1449)
  const fill=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
  c.textAlign='center';c.textBaseline='middle'
  function label(v,i){
   if(i>=23&&i<=27||i>=29&&i<36||i===37||i===38)return
   const x=i%3*341,y=floor(i/3)*41,park=/BRYANT|READING|WHOLE/.test(v),red=/Chick/.test(v),serif=/Pavillon|Kreuther|WEST|GRACE|Grand/.test(v)
   if(i===11){
      fill(x,y,341,41,'#1d2122')
      c.font='bold 39px Arial';c.fillStyle='#fffaf0'
      for(let j=0;j<3;j++)c.fillText('120'[j],x+30+j*61,y+21,36)
      fill(x+183,y,112,41,'#324d62')
      c.font='bold 19px Arial';c.fillStyle='#fffcf1';c.fillText('PUBLIC SPACE',x+239,y+21,104)
      fill(x+295,y,46,41,'#b81823')
      c.font='bold 16px Arial';c.fillStyle='#fffcf1';c.fillText('EXIT',x+318,y+21,39)
      return
   }
   if(i===7){
     fill(x,y,341,41,'#a28e76')
     c.font='21px Georgia';c.fillStyle='#432d1f';c.fillText(v,x+126,y+21,239)
     c.font='15px Georgia';c.fillText('60 EAST',x+298,y+12,69)
     c.fillText('42ND STREET',x+298,y+29,82)
     return
   }
   if(i===8){
     fill(x,y,341,41,'#9e8872')
     c.font='bold 26px Georgia';c.fillStyle='#674321';c.fillText('60',x+17,y+21)
     c.font='bold 12px Georgia';c.fillText('BLUE BOTTLE COFFEE',x+85,y+12,98)
     c.font='bold 16px Georgia';c.fillText('pera',x+61,y+30,42)
     c.fillText('6B',x+111,y+30,39)
     fill(x+138,y,60,41,'#295d9f')
     c.fillStyle='#fcf8ea';c.font='bold 15px Arial';c.fillText('CHASE',x+168,y+22,52)
     fill(x+198,y,78,41,'#243642')
     c.font='italic 15px Georgia';c.fillText('charles',x+237,y+12,69)
     c.fillText('SCHWAB',x+237,y+29,71)
     fill(x+276,y,65,41,'#1a4639')
     c.font='14px Georgia';c.fillText('FIRST',x+308,y+12,54)
     c.fillText('REPUBLIC',x+308,y+29,59)
     return
   }
   if(i===9||i===10){
     // The shopfronts at the chamfer share the two old 50 East cells.
     const stamp=(u,w,col,s,tone,font)=>{
        fill(x+u,y,w,41,col)
        c.font=font;c.fillStyle=tone
        c.fillText(s,x+u+w*.5,y+22,w-9)
     }
     if(i===9){
        // Left cell reserved for the Heckscher building and fire plates.
        stamp(146,61,'#262624','315','#c3a970','bold 28px Georgia')
        stamp(207,134,'#ecece5','just salad','#202a30','bold 24px Arial')
     }else{
        stamp(0,157,'#ab1933',"COHEN’S FASHION OPTICAL",'#fff9eb','bold 25px Arial')
        fill(x+157,y,104,41,'#191d23')
        c.fillStyle='#f1f0df';c.font='bold 17px Georgia'
        c.fillText('Grand Central',x+209,y+15,96)
        c.font='11px Arial';c.fillText('GIFTS & SOUVENIRS',x+209,y+30,93)
        stamp(261,80,'#b91b68','T-Mobile','#ffffff','bold 18px Georgia')
     }
     return
   }
   if(i===13){
     fill(x,y,341,41,'#846961')
     c.font='bold 26px Arial';c.fillStyle='#242323'
     c.fillText('E M I G R A N T    S A V I N G S    B A N K',x+170,y+22,328)
     return
   }
   if(i===14){
     fill(x,y,173,41,'#be9756')
     c.font='bold 12px Georgia';c.fillStyle='#533611'
     c.fillText('Taipei Economic and',x+86,y+12,154)
     c.fillText('Cultural Office in New York',x+86,y+29,166)
     fill(x+173,y,168,41,'#353535')
     c.fillStyle='#e4ddc7';c.font='20px Georgia'
     c.fillText('1 EAST 42nd STREET',x+257,y+21,154)
     return
   }
   if(i===15){
     fill(x,y,341,41,'#121416')
     fill(x+4,y+2,105,37,'#fffcf5');fill(x+7,y+5,99,31,'#191919')
     c.save();c.translate(x+56,y+21);c.scale(2.411,1)
     c.fillStyle='#f5f1e9';c.font='bold 16px Arial';c.fillText('T',-11,-2);c.fillText('T',11,-2)
     c.beginPath();c.ellipse(0,-2,5.164,5.164,0,0,tau);c.lineWidth=1.18;c.strokeStyle='#eee';c.stroke()
     c.beginPath();c.moveTo(.2,-5.5);c.lineTo(.2,-1.58);c.lineTo(2.91,.08);c.stroke()
     c.font='bold 4px Arial';c.fillText('TABLETIME',0,8.44,31);c.restore();c.fillStyle='#fffaf5'
     c.font='24px Arial';c.fillText('T A B L E T I M E',x+226,y+22,208)
     return
   }
   if(i===16){
     fill(x,y,341,41,'#343838')
     c.font='33px Arial';c.fillStyle='#fffcf8'
     c.fillText('6',x+17,y+21);c.fillText('43',x+66,y+21)
     c.fillStyle='#febd39';c.fillText('E',x+37,y+21)
     c.fillStyle='#fffbf6';c.fillText('EMIGRANT',x+181,y+21,166)
     fill(x+271,y,70,41,'#1b6042')
     c.fillText('ATM',x+305,y+22,57)
     return
   }
   if(i===17||i===18){
      fill(x,y,341,41,'#201f1e')
      function type(left,w,value,font='bold 25px Georgia'){
         c.font=font;c.fillStyle='#edc887';c.fillText(value,x+left+w*.5,y+21,w-9)
      }
      if(i===17){
         type(0,54,'11','bold 31px Georgia');type(54,54,'20','bold 31px Georgia')
         type(108,127,'M&T Bank');type(235,106,'CAVA')
      }else{
         type(0,132,'pura vida','italic 27px Georgia')
         type(132,107,'PRET A MANGER','bold 17px Arial')
         type(239,102,'CHOPT','bold 26px Arial')
      }
      return
   }
   if(i===12){
     // Reuse the 330 Madison cell for smaller signs across three fronts.
     c.save()
     fill(x,y,341,41,'#2d2d2d')
     fill(x,y,106,41,'#144787')
     c.fillStyle='#fff';c.font='30px Arial'
     c.fillText('citibank',x+53,y+24,99)
     c.strokeStyle='#ff6256';c.lineWidth=2;c.beginPath()
     c.arc(x+27,y+22,15,3.86,5.654);c.stroke()
     c.fillStyle='#f7eede';c.font='bold 16px Arial'
     c.fillText('330 MADISON AVENUE',x+183,y+11,145)
     c.fillStyle='#c8e2f7';c.font='bold 15px Arial'
     c.fillText('BLUESTONE LANE',x+183,y+31,137)
     fill(x+259,y,81,41,'#242625')
     c.font='26px Georgia';c.fillStyle='#fffbf4'
     c.fillText('ETON',x+299,y+22,73)
     c.restore()
     return
   }
   if(i===39){
     fill(x,y,341,41,'#b7a290')
     c.font='bold 33px Georgia';c.fillStyle='#483f34';c.fillText('WOMEN · MEN',x+170,y+22,313)
     return
   }
   fill(x,y,341,41,park?'#234338':red?'#a2141a':i===18?'#502076':'#181e21')
   c.font=(serif?'bold 31px Georgia':'bold 27px Arial');c.fillStyle=serif?'#eddbbb':'#fff6dc';c.fillText(v,x+170,y+23,320)
  }
  for(let first=0;first<labels.length;){
    const start=first,end=min(labels.length,first+(first<18?3:5))
    phases(function streetNames(){for(let i=start;i<end;i++)label(labels[i],i)})
    first=end
  }
  phases(function foodPanels(){lunchGraphics(c)},function windowCards(){shopArt42(c)})
  phases(function garageSigns(){
    // Two otherwise vacant cells in the last row serve the north
    // elevation. Keep letters, contrasting placards and tube lights
    // on the existing shared emissive artwork batch.
    fill(341,533,683,41,'#202427')
    function garage(x,w,n,t,color='#faf8f1',font='Arial'){
      c.font='bold '+n+'px '+font;c.fillStyle=color;c.fillText(t,x+w*.5,555,w-6)
    }
    garage(343,163,31,'PARKING')
    garage(508,131,22,'EXIT   ONLY')
    fill(641,533,159,41,'#ac161c');garage(641,159,26,'ENTRANCE')
    fill(802,533,112,41,'#b7141d');garage(802,112,21,'PULL AHEAD')
    fill(987,533,19,41,'#fff5dd');fill(1008,533,15,41,'#b9161c')
  })
  for(let j=0;j<4;j++)phases(function windowShelves(){
    const x=j*256
    let grad=c.createLinearGradient(0,576,0,1024)
    grad.addColorStop(0,'#845636');grad.addColorStop(.316,'#221914');grad.addColorStop(.76,'#4a3625');grad.addColorStop(1,'#867e6f')
    fill(x,576,256,448,grad)
    for(let n=0;n<4;n++){
      fill(x+10+n*63,576,3,342,'#17130f')
      for(let i=0;i<6;i++){
        let y=715+32*i
        fill(x+10+n*63,y,62,6,'#937051')
        for(let s=0;s<6;s++){
          let u=x+13+n*63+s*9
          fill(u,y-19,7,19,['#ab6b52','#cf9656','#7b8e78','#e7ce91','#493724'][floor(5*rand())])
          fill(u+1,y-16,5,8,'#e4c698')
        }
      }
    }
    for(let n=0;n<4;n++){
      let x1=x+26+n*64
      fill(x1,582,2,70,'#3c2d1f')
      c.beginPath();c.fillStyle='#ffe6ad';c.arc(x1,651,10,0,tau);c.fill()
    }
    fill(x,885,256,86,j%2?'#513e31':'#3c4345');fill(x,881,256,5,'#d5b58b')
    if(j>1){
      fill(x+43,649,174,232,j===2?'#7d674d':'#735336')
      for(let i=0;i<11;i++)fill(x+45+16*i,650,5,229,'#48342a')
      for(let y=687;y<836;y+=46)fill(x+74,y,102,3,'#c0a173')
    }
  })
 },true)
 const art=new T.MeshBasicMaterial({map})
 art.userData.noShadow=true
 return art
}
// This sheet is used only by Bryant Park's kiosk roof gardens and by the
// fallback Vanderbilt plaza. Publish the sampler after its last leaf.
function roofGarden(k,cache,phases){
 const T=k.T,r=k.rng(341)
 const leaf=k.tex(256,256,c=>{
   for(let row=0;row<184;row+=23)phases(function vines(){
     for(let i=0;i<23;i++){
       let a=r()*tau,d=r()**.5*103,x=128+d*cos(a),y=128+d*sin(a)
       for(let j=0;j<23;j++){
         let v=r()*tau,q=r()*23
         c.beginPath();c.ellipse(x+q*cos(v),y+q*sin(v),3+r()*5,2,v,0,tau)
         c.fillStyle=['#6f852b','#516832','#739443','#354b1a','#a9bb52'][floor(5*r())];c.fill()
       }
     }
   })
 },true)
 phases(function leavesReady(){
   cache.green||=new T.MeshStandardMaterial({map:leaf,alphaTest:.37,side:T.DoubleSide})
 })
}
// Counter labels, opening menus and pantry stock. Draw only when a
// pavilion enters the near pass. All five buildings share one sampler.
function kioskArt(k,phases){
 const rand=k.rng(5157609),t=k.tex(1024,768,c=>{
   function rect(x,y,w,h,a){c.fillStyle=a;c.fillRect(x,y,w,h)}
   function line(x,y,w,a){rect(x,y,w,1,a)}
   function word(s,x,y,n,col,font='Arial',w=242){
     c.textBaseline='middle';c.textAlign='center';c.font=n+'px '+font;c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const bone='#ffefd5',ivory='#f3ebcf',chalk='#fff6e5',amber='#f0ae32',pine='#18332c',
      berry='#9e1c2c',cocoa='#3a2921',fog='#99ada7',blue='#1779a6',jet='#1e2223'
   const brands=[
    ['BREADS BAKERY',berry,chalk,27,'Arial'],['wafels and dinges','#4d372c','#ffc747','bold 25','Georgia'],
    ['JOE COFFEE COMPANY','#1d2e2b','#edfafa','bold 18'],['CASA TOSCANA','#d48526',ivory,'bold 25','Georgia'],
    ['BRYANT PARK',pine,chalk,'bold 25'],['ORDER HERE',berry,chalk,'bold 24'],
    ['order here',cocoa,amber,'bold 30','Georgia'],['Espresso Bar     Craft Sandwiches     Pastries',pine,ivory,16],
    ['coffee',amber,jet,27,'Georgia'],['croissants',amber,jet,27,'Georgia'],['PICK UP',berry,chalk,'bold 24'],
    ['JOE',blue,chalk,'bold 29'],['BRYANT PARK',pine,ivory,'bold 24','Georgia'],
    ['',berry,ivory],['VISITOR INFORMATION',pine,ivory,'bold 18'],
    ['',amber,ivory]
   ]
   for(let j=0;j<brands.length;j+=4)phases(function awningTitles(){
    for(let i=j;i<j+4;i++){
      const [label,bg,fg,n,font]=brands[i]
      const x=i%4*256,y=floor(i/4)*48
      rect(x,y,256,48,bg)
      if(i===13||i===15){
        rect(x+6,y+4,244,40,i===13?'#ded0b3':'#a4bbbb')
        rect(x+82,y+23,92,2,pine)
        for(let t=-2;t<3;t++){
          const h=24-5*abs(t)
          rect(x+124+t*10,y+24-.5*h,8,h,i===13?pine:cocoa)
        }
        continue
      }
      if(i===0||i===3||i===12||i===13){
        c.strokeStyle=fg;c.lineWidth=1;c.strokeRect(x+5.5,y+4.5,245,39)
      }
      word(label,x+128,y+25,n,fg,font,i===0?221:240)
    }
   })
   for(let i=0;i<5;i++)phases(function kioskMenu(){
     const x=i*158,y=192,mid=x+79
     const card=i===4,bg=[berry,'#f6ab27','#e8f0ec','#efe8cd','#eadfc7'][i],ink=[chalk,cocoa,blue,pine,pine][i]
     rect(x,y,158,304,bg);c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(x+5.5,y+6.5,147,291)
     let menu=[
       ['BREADS','Bakery','Chocolate Babka','Almond Croissant','Cheese Bourekas','Rugelach','From the bar','Brewed Coffee','Cappuccino','Iced Latte','Mint Lemonade'],
       ['wafels','Classics','Liege Wafel','Brussels Wafel','Spekuloos','De Throwdown','dinges','Strawberries','Banana','Whipped Cream','Chocolate'],
       ['JOE','ESPRESSO','Espresso','Macchiato','Cortado','Cappuccino','COLD','Cold Brew','Iced Latte','Affogato','Lemonade'],
       ['TOSCANA','Focaccia','Caprese','Prosciutto','Mortadella','Vegetariana','Espresso','Doppio','Cappuccino','Macchiato','Affogato']
     ][i]
     if(menu){
       word(menu[0],mid,y+31,'bold 23',ink,i===2?'Arial':'Georgia',130)
       for(let j=0;j<2;j++){
         const Y=y+69+j*115
         line(x+13,Y-15,132,ink);word(menu[j*5+1],mid,Y,'bold 13',ink,'Georgia',125)
         for(let k=0;k<4;k++)word(menu[j*5+k+2],mid,Y+23+k*19,12,ink,'Arial',124)
       }
     }else{
       word('BRYANT PARK',mid,y+28,'bold 15',pine,'Georgia',137)
       word('VISITOR MAP',mid,y+46,9,pine)
       rect(x+17,y+67,124,160,'#c2cdb3')
       rect(x+27,y+80,104,39,'#b1a89c')
       rect(x+35,y+133,88,63,'#8ea26c')
       for(let j=0;j<6;j++){
         rect(x+22,y+126+16*j,114,3,ivory)
         for(const s of S)rect(mid+s*41,y+130,3,72,ivory)
       }
       rect(x+45,y+133,68,61,'#647d48')
       c.beginPath();c.arc(mid,y+207,10,0,tau);c.fillStyle='#7ba1a1';c.fill()
       for(let j=0;j<4;j++)line(x+19,y+243+11*j,65+rand()*49,pine)
     }
   })
   const pack=(x,y,w,h,bg,ink)=>{
      rect(x,y,w,h,bg);rect(x+.9,y+1,w-2,2,'#ffffff65')
      rect(x,y+h*.31,w,h*.36,ink);rect(x+2,y+h*.42,w-4,2,bg)
      rect(x+w*.74,y,w*.26,h,'#00000044')
   }
   phases(function drinksCooler(){
   rect(790,192,234,304,'#131b1c')
   for(let i=0;i<5;i++){
      let y=199+58*i
      rect(797,y,220,52,'#263638')
      for(let j=0;j<12;j++){
        let x=801+j*18
        let hue=['#6f9774','#bf452c','#bf8434','#4c8592','#927151'][(i+floor(j/3))%5]
        pack(x,y+15,15,36,hue,ivory)
        rect(x+4,y+7,7,9,hue);rect(x+4,y+7,7,3,'#ece9cf')
        rect(x+2,y+15,2,32,'#ffffff45')
      }
      rect(797,y+52,220,3,'#a1a29d')
   }
   const cool=c.createLinearGradient(790,0,1024,0)
   cool.addColorStop(0,'#191315cc');cool.addColorStop(.4,'#15223358');cool.addColorStop(1,'#0c171888')
   rect(790,192,234,304,cool)
   })
   for(let i=0;i<4;i++)phases(function serviceWindow(){
      const x=i*256,y=496,ink=[berry,cocoa,jet,pine][i]
      rect(x,y,256,272,'#79583d')
      for(let j=0;j<15;j++){
        for(let h=0;h<8;h++)rect(x+((j%2)*16+32*h)%256,y+j*18,31,17,['#afa794','#95694d','#737a76','#b4b299'][i])
      }
      rect(x+17,y+19,222,88,ink)
      word(['BREADS BAKERY','wafels and dinges','JOE  COFFEE','ESPRESSO   •   GELATO'][i],x+128,y+36,'bold 14',bone,'Georgia',190)
      const drinks=['ESPRESSO','LATTE','AMERICANO','ICED COFFEE'],pastry=[
        ['BABKA','BOUREKAS','RUGELACH','CROISSANT'],
        ['BRUSSELS','LIEGE','SPEKULOOS','DE THROWDOWN'],
        ['CORTADO','COLD BREW','MACCHIATO','MOCHA'],
        ['FOCACCIA','CAPRESE','MORTADELLA','PROSCIUTTO']
      ][i]
      for(let j=0;j<4;j++){
         word(pastry[j],x+73,y+58+j*12,10,bone,'Arial',88)
         word(drinks[j],x+180,y+58+j*12,10,bone,'Arial',88)
      }
      rect(x+127,y+51,1,46,'#fff1c955')
      for(let j=0;j<2;j++){
        const Y=y+123+59*j
        rect(x,Y,256,54,'#322620')
        for(let n=0;n<12;n++){
           const h=25+rand()*19
           pack(x+n*21+4,Y+50-h,17,h,[berry,'#e7c578',blue,'#8a703b',pine][(floor(n/3)+i+j)%5],bone)
        }
        rect(x,Y+50,256,8,'#534336');line(x,Y+50,256,'#deb58a');rect(x,Y+55,256,3,'#30201d')
      }
      rect(x,y+235,256,37,'#8b775c')
      const g=c.createLinearGradient(0,y,0,y+272)
      g.addColorStop(0,'#130e09c9');g.addColorStop(.26,['#5b34205a','#dd740b47','#140c0898','#ffe88040'][i]);g.addColorStop(.81,['#3217055a','#9c430a65','#1a0b0885','#d5922748'][i]);g.addColorStop(1,'#130e0999')
      rect(x,y,256,272,g)
   })
 },true)
 const m=new k.T.MeshBasicMaterial({map:t});m.userData.noShadow=true
 return m
}
// One page for both corners. The white space in the title rows is a
// cutout, so the stainless letters stand clear of the sky and glass.
// Counters, watches and theater graphics are all drawn locally.
function cornersPage(k,lib,phases){
 const T=k.T,stamp={},rng=k.rng(145015),ivory='#fff0cd',silver='#d5d6d1',navy='#18233c'
 const texture=k.tex(1024,1280,c=>{
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function words(t,x,y,width,size,color,face='Arial',style='bold'){
     c.fillStyle=color;c.font=style+' '+size+'px '+face
     c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,width)
   }
   function ellipse(x,y,w,h,color){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
   }
   function wash(y,h,colors){
     const grad=c.createLinearGradient(0,y,0,y+h)
     for(let i=0;i<colors.length;i++)grad.addColorStop(i/(colors.length-1),colors[i])
     return grad
   }
   function patch(name,x,y,w,h,run){
     const g=stamp[name]=new T.PlaneGeometry(),uv=g.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,(x+1.1+(w-2.2)*uv.getX(i))/1024,1-(y+1.1+(h-2.2)*(1-uv.getY(i)))/1280)
     phases(function towerDetails(){
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
       run(w,h)
       c.restore()
     })
   }
   const titles=[
      ['tower','BANK OF AMERICA TOWER',710,null,'Arial','normal'],
      ['one','ONE BRYANT PARK',314,null,'Arial','normal'],
      ['market','WHOLE FOODS MARKET',474,'#125036','Georgia'],
      ['sales','Salesforce Tower',304,'#474747','Arial','normal'],
      ['three','T H R E E   B R Y A N T   P A R K',246,'#373735','Arial','normal'],
      ['arcade','ANITA’S WAY',250,ivory],
      ['theatre','Stephen Sondheim',458,'#ffedc5','Georgia','italic bold'],
      ['lobster','BURGER  &  LOBSTER',316,'#fff0dc'],
      ['branch','BANK OF AMERICA',357,'#124c9f'],
      ['watch','B U C H E R E R',258,'#312d28','Georgia'],
      ['coffee','STARBUCKS',191,'#f8f8ec'],
      ['tea','One Bryant Park',218,'#ece0bf','Georgia','normal'],
      ['station','Subway',144,'#ffffff'],['pandora','PANDORA',148,'#1f1a1f'],
      ['43','W 43 STREET   ↑',197,ivory],['42','W 42 STREET   ↑',197,ivory],
      ['stage','STAGE DOOR',170,ivory],['number','124 • 130',168,'#624934','Georgia']
   ]
   let x=0,y=0
   for(const [id,t,w,a,font,style]of titles){
     patch(id,x,y,w,64,()=>{
       const q=a||wash(7,53,['#faf9e7','#8d9394','#eeeddf','#666665'])
       words(t,w*.5+1,36,w-9,52,'#0e1217aa',font,style);words(t,w*.5,33,w-9,52,q,font,style)
     })
     x+=w
     if(x===1024){x=0;y+=64}
   }
   const cities=['NEW YORK','LONDON','RIO','CHICAGO','TORONTO','VIENNA','GENEVA','MOSCOW','TOKYO','PARIS','HONG KONG','SYDNEY','ROME','DUBAI','MADRID','SEOUL']
   const offset=[0,5,1,-1,0,6,6,7,13,6,12,14,6,8,6,13]
   for(let i=0;i<16;i++)patch('dial'+i,i*64,320,64,64,()=>{
     ellipse(32,26,24,24,'#242528');ellipse(32,26,19.6,19.6,'#eeeadd')
     for(let j=0;j<12;j++){
       c.save();c.translate(32,26);c.rotate(j*tau/12)
       fill(-1.2,-18,2.4,3.7,'#271f1b');c.restore()
     }
     for(let [a,h,w] of [[(9.14+offset[i])*tau/12,13,3.1],[tau*.14,17,2.7]]){
       c.save();c.translate(32,26);c.rotate(a);fill(-w*.5,-h,w,h+2,'#191511');c.restore()
     }
     words(cities[i],32,56,58,9,'#221f1d')
   })
   const tile=(id,n,fn)=>patch(id,n%4*256,384+floor(n/4)*212,256,212,fn)
   tile('bamboo',0,()=>{
     fill(0,0,256,212,'#201715')
     for(let j=0;j<7;j++){
       const x=j*37
       fill(x,0,35,212,wash(0,212,[['#7a4527','#a76f40','#915832','#845335','#b67a45'][j%5],'#a06740','#86502e']))
       for(let i=0;i<69;i++)fill(x+rng()*35,rng()*212,.43,rng()*78,rng()>.5?'#ffda982c':'#43251130')
       for(let i=1;i<3;i++)fill(x,i*71,36,.76,'#28130e')
       if(!(j%2))for(let i=0;i<3;i++){
         ellipse(x+17,i*71+41,2.7,2.25,'#442713')
         ellipse(x+17,i*71+41,1.63,1.44,'#ffedc0')
       }
     }
   })
   tile('ashlar',1,()=>{
     fill(0,0,256,212,'#a58966')
     for(let i=0;i<16;i++){
       let u=i%2?-43:-2
       while(u<=256){
         const width=29+rng()*66,v=i*13.25
         fill(u,v,width-.8,13,['#c7ab84','#d6bd98','#decaac','#ddb88f','#f1ddbc'][floor(5*rng())])
         fill(u,v+.5,width-.8,.87,'#ffedcdbb')
         for(let j=0;j<6;j++)fill(u+rng()*(width-8),v+1+rng()*11,rng()*8,.6,'#71421c28')
         u+=width
       }
     }
     fill(0,0,256,212,wash(0,212,['#4e271675','#4425170a','#ffde9e2c']))
   })
   tile('coffeeBar',2,()=>{
     fill(0,0,256,212,wash(0,212,['#291816','#40241c','#1a2021']))
     for(let j=0;j<14;j++){
        fill(j*18.8,0,2,195,'#733d24');fill(j*18.8+1,0,1,195,'#cca369')
        for(let i=0;i<4;i++)if(rng()>.195){
          fill(6+j*18.8,57+26*i,4,6,'#bc8f50')
          fill(4+j*18.8,62+26*i,8,12,['#703b23','#ba7442','#829547'][floor(rng()*3)])
          fill(5+j*18.8,65+26*i,6,5,ivory)
        }
     }
     for(let j=0;j<4;j++){fill(0,74+j*26,256,4,'#221b13');fill(0,74+j*26,256,1,'#ffd794')}
     for(let i=0;i<4;i++){
        const u=29+65*i
        fill(u,0,1.46,39,'#181517');ellipse(u,39,15,4,'#c69861');ellipse(u,41,12,2,ivory)
        fill(u-19,168,38,22,'#201513');fill(u-18,169,36,8,'#8d5746')
     }
     fill(0,155,256,7,'#624636');fill(0,155,256,1.4,'#f6e6ad')
   })
   tile('lounge',3,()=>{
     fill(0,0,256,212,wash(0,212,['#241e19','#382b22','#674c37','#2d2421']))
     for(let i=0;i<10;i++){
       fill(i*28,13,21,.7,'#f2b865')
       fill(i*26,0,1.8,188,'#1d1718')
     }
     for(let j=0;j<4;j++){
       const u=j*63+31
       fill(u,0,1,68,'#161316')
       ellipse(u,67,9,9,'#fff1c2')
       fill(u-26,122,52,6,'#966639');fill(u-1,128,3,39,'#151618')
       for(const s of S){
         const a=u+s*19
         fill(a-9,102,18,28,'#733f28')
         fill(a-9,105,18,19,'#b0825d')
         fill(a-8,130,2,37,'#1c1715');fill(a+5,130,2,37,'#1c1715')
       }
     }
   })
   for(let j=0;j<2;j++)tile('shelf'+j,4+j,()=>{
     fill(0,0,256,212,wash(0,212,['#201b18','#372619','#47382d','#251c15']))
     for(let n=0;n<5;n++){
        const y=56+n*27
        for(let i=0;i<19;i++){
          const x=6+i*13,h=11+rng()*11
          fill(x,y-h,10,h,['#833722','#dd8538','#74873d','#9f3332','#e6b466','#e1cc9d'][(floor(i/3)+n+j)%6])
          fill(x,y-h,2,h,'#fff5c04d');fill(x+1,y-h*.77,8,5,'#fff1bf94')
        }
        fill(0,y,256,6,'#291b14');fill(0,y,256,1.4,'#ffdfae')
     }
     for(let i=0;i<3;i++)fill(8+i*88,19,74,3,'#ffe5ae')
   })
   tile('counter',6,()=>{
     fill(0,0,256,212,wash(0,212,['#b5a58e','#ecdcbc','#736759']))
     for(let i=0;i<22;i++)fill(10+11*i,0,1,197,'#88664944')
     for(let i=0;i<3;i++){
       const u=10+i*84
       fill(u,28,68,3,'#fff9de')
       fill(u+6,92,36,24,'#212325');fill(u+22,116,4,9,'#222728')
       fill(u+34,132,26,27,'#565557');fill(u+37,156,2,31,'#494540')
     }
     fill(0,124,256,7,'#63503b')
     fill(0,119,256,5,'#eee1c6')
   })
   patch('brushed',768,596,256,64,()=>{
     fill(0,0,256,64,wash(0,64,['#adb7b9','#d3d9d8','#f4f2e6','#969e9d','#b7c3c0']))
     for(let j=0;j<152;j++)fill(0,rng()*64,256,.44,rng()>.5?'#535a5736':'#fff4d140')
   })
   patch('jewel',768,660,256,148,()=>{
     fill(0,0,256,148,wash(0,148,['#544449','#bc5f61','#ecb5a9','#f7dec7','#947962']))
     for(let j of [16,52,87]){
       fill(0,j-14,256,28,wash(j-14,28,['#eb153500','#fb2f40','#f1284600']))
       fill(0,j-.8,256,1.8,'#ff989b')
     }
     for(let j=0;j<11;j++){
        let x=j*25
        fill(x,0,1,148,'#75504866')
        fill(x+2,99,20,22,'#f6e5dad9');fill(x+3,101,18,18,'#dbc6b9')
        ellipse(x+12,109,4,5,'#fbf0e8')
        fill(x+5,116,14,2,ivory)
     }
     fill(0,120,256,4,'#f7ecd7')
   })
   // Artwork in the gallery is original and independent of the live program.
   tile('mural',8,()=>{
     fill(0,0,256,212,'#d28e54')
     c.translate(126,101);c.rotate(.3)
     for(let i=0;i<17;i++){
       const u=-216+i*23
       fill(u,-162,16,330,['#efbe6a','#234f62','#c14930','#efe3ae'][i%4])
       ellipse(u,72*sin(i*.7),16+rng()*27,24+rng()*35,['#183449','#ea802c','#20474d','#f0d496'][i%4])
     }
   })
   for(let i=0;i<2;i++)tile('bill'+i,9+i,()=>{
     fill(0,0,256,212,wash(0,212,i?[navy,'#174b53','#36756a']:[navy,'#951f42','#ed8a42']))
     for(let j=0;j<40;j++)ellipse(rng()*256,65+rng()*151,.7+rng()*2,1.6,ivory)
     for(let j=-2;j<=2;j++){
       const x=128+j*43,y=118+23*cos(j)
       ellipse(x,y,9,10,ivory);ellipse(x,y+32,12,28,ivory)
       fill(x-2,y-27,3,21,ivory)
     }
     words('S T E P H E N   S O N D H E I M',128,22,224,15,ivory)
     words(i?'NEW YORK':'BROADWAY',128,60,226,43,ivory,'Georgia','italic')
     words('T H E A T R E',128,91,189,17,ivory)
   })
   tile('salesSky',11,()=>{
     fill(0,0,256,212,wash(0,212,['#2d7199','#86c4e8','#d5ecf3']))
     for(let j=0;j<24;j++)ellipse(256*rng(),200-76*rng(),28,20,'#ecf6ff91')
     for(let j=0;j<18;j++)fill(j*15,142+46*rng(),16,70,['#24554f','#397364','#3b635b'][j%3])
     words('salesforce',128,75,218,47,'#ffffff','Arial','normal')
   })
   // West 41st receiving doors, the 43rd Street college and the market
   // return on Sixth share the main corner artwork. Retain a gutter
   // around every crop for the low-resolution oblique views.
   patch('college',0,1024,403,72,()=>{
      fill(0,0,403,72,'#182c49')
      words('College of Optometry',201,37,378,36,'#f5f3eb','Georgia','normal')
   })
   patch('state',403,1024,196,72,()=>{
      fill(0,0,196,72,'#11589a');ellipse(39,35.5,23,23,'#ecf2fa')
      ellipse(39,35.5,17,17,'#11589a')
      words('SUNY',121,38,101,37,'#f9f8f2')
   })
   patch('dock',599,1024,425,72,()=>{
      fill(0,0,425,72,'#273134')
      words('L O A D I N G   D O C K',212,27,389,32,'#f5efe2')
      words('THREE BRYANT PARK    /    WEST 41 STREET',212,55,392,14,'#e3e4df')
   })
   patch('eye',0,1096,136,184,()=>{
      fill(0,0,136,184,'#ebebdf')
      for(let [i,letters]of ['E','F P','T O Z','L P E D','P E C F D','E D F C Z P'].entries())
         words(letters,68,[31,69,95,118,138,154][i],122,[46,31,24,18,14,10][i],'#262a2e')
      fill(14,145,108,2,'#ae3344');fill(14,160,108,2,'#306f59')
      words('OPTOMETRY',68,172,114,9,'#133664')
   })
   patch('clinic',136,1096,134,184,()=>{
      fill(0,0,134,184,'#142f5b')
      ellipse(66,61,54,34,'#aac2cd');ellipse(67,61,32,32,'#265a85')
      ellipse(67,61,19,19,'#07121c');ellipse(57,47,8,9,'#f6f8f6')
      words('University',67,121,117,18,'#f2f5f6')
      words('Eye Center',67,143,116,19,'#f4f4ee')
      words('SUNY',67,168,116,12,'#9bc4e1')
   })
   patch('service',270,1096,292,62,()=>{
      fill(0,0,292,62,'#1b2427')
      words('S E R V I C E    E N T R A N C E',146,31,268,24,'#dee3dc')
   })
   patch('notice',270,1158,144,122,()=>{
      fill(0,0,144,122,'#dcdeda')
      fill(5,6,134,39,'#ac3227')
      words('NO PARKING',72,27,126,23,'#fbf5e0')
      words('DELIVERIES',72,64,125,18,'#212426')
      words('ONLY',72,86,128,17,'#252a26')
      fill(8,100,128,5,'#ac3227')
   })
   patch('receipt',414,1158,148,122,()=>{
      fill(0,0,148,122,'#efba44')
      for(let i=-1;i<7;i++){
         c.fillStyle='#191d20';c.beginPath();c.moveTo(i*26,0);c.lineTo(i*26+13,0)
         c.lineTo(i*26+25,15);c.lineTo(i*26+12,15);c.fill()
      }
      words('CAUTION',74,36,133,24,'#171c20')
      words('TRUCKS',74,59,132,19,'#1f2326')
      words('ENTERING',74,77,135,18,'#1f2326')
      words('AND EXITING',74,98,135,17,'#1f2326')
      fill(7,110,134,4,'#252624')
   })
   patch('produce',562,1096,141,184,()=>{
      fill(0,0,141,184,'#19372c')
      fill(7,8,127,168,'#e5d4b7');fill(9,10,123,164,'#173f34')
      words('BRYANT PARK',70,28,112,14,'#d4dfcc')
      words('Fresh',69,57,119,33,'#f8e7c6','Georgia','italic')
      words('THIS WEEK',69,79,123,11,'#cae4c9')
      for(let i=0;i<5;i++){
         const x=34+17*i,y=114+sin(i)*7
         ellipse(x,y,14,16,i%2?'#ef944b':'#cc5b46')
         ellipse(x-8,y-7,4,5,'#ffffff47')
         ellipse(x+6,y-16,7,3,'#abc174')
      }
      words('FRUIT   &   VEG',70,155,111,13,'#fff5d7')
   })
   patch('weekend',703,1096,147,184,()=>{
      fill(0,0,147,184,'#262d2b')
      words('BRYANT PARK',73,23,133,13,'#b4c59d')
      words('BAR',73,51,129,29,'#eedcc1','Georgia')
      fill(15,71,117,1.5,'#fff3cf')
      words('Happy',73,97,129,27,'#f2dbc9','Georgia','italic')
      words('Hour',73,126,128,31,'#f2dbc9','Georgia','italic')
      fill(15,145,117,1.5,'#fff3cf')
      words('W E E K E N D',73,159,118,12,'#d8e0c6')
   })
   patch('timepiece',850,1096,174,184,()=>{
      fill(0,0,174,184,wash(0,184,['#18232d','#445968','#252725']))
      for(let i=0;i<12;i++)fill(65,16*i,45,13,'#9d8965')
      ellipse(87,88,54,54,'#e3b77e');ellipse(87,88,49,49,'#dddbce')
      ellipse(87,88,45,45,'#1f3744')
      for(let i=0;i<12;i++){
         let a=i*tau/12
         ellipse(87+38*sin(a),88-38*cos(a),1.6,1.6,'#dfd0ac')
      }
      c.strokeStyle='#e0d6b6';c.lineWidth=3;c.beginPath()
      c.moveTo(64,76);c.lineTo(87,88);c.lineTo(111,63);c.stroke()
      fill(0,145,174,39,'#242928')
      words('BUCHERER',87,166,154,18,'#e3d1ae','Georgia')
   })
 },true)
 let privateSheet=true
 function release(){
    if(!privateSheet)return
    privateSheet=false
    texture.dispose()
    for(const patch of Object.values(stamp))patch.dispose()
 }
 k.onStageCancel?.(release)
 phases(function cornerSignsReady(){
    if(lib.corners)return release()
    privateSheet=false
    const art=new T.MeshBasicMaterial({map:texture,alphaTest:.43})
    art.userData.noShadow=true
    lib.corners={stamp,art}
    k.prepare?.queueTexture?.(texture)
 })
}
// Sixth Avenue, between 45th and 46th. Coordinates use the same
// Grand Central grid as the library and the two 42nd Street districts.
// See research/midtownWalk.md for the survey and walking clearances.
const M6={
 x:-576.194,z:-208.626,turn:.00389,w:54.452,d:54.422,
 top:19.362,north:-238.54,south:-178.821,west:-553.064,east:-523.41,
 outer:-518.878,notch:-221.678,landing:.574,tread:.399,
 arcade:-548.393,walk:-527.11,front:-605.803,curbN:-238.966,curbS:-176.901
}
const garden6=[
 // The three west and east end beds flank the two street approaches.
 [-543.517,-231.673,7.314,2.491,8.38],[-531.109,-231.673,5.132,2.491,8.62],
 [-543.58,-183.487,7.248,2.799,8.211],[-531.19,-183.487,5.532,2.799,8.19],
 [-521.322,-202.363,3.393,26.571,9.179],
 [-544.549,-222.971,2.423,2.122,6.115],[-544.56,-211.515,2.434,2.273,7.251],
 [-544.597,-200.164,2.423,2.147,6.662],[-544.583,-189.038,2.45,2.11,7.2],
 [-530.641,-218.081,3.897,3.114,7.157],[-530.647,-191.28,3.862,2.958,8.045]
]
const fountain6=[-530.335,-204.327,5.692,8.119]
const easternSteps=[-548.389,-539.391,-534.263,-527.116]
const poles6=[[-546.133,-223.387],[-546.152,-200.166],[-546.132,-188.529],[-527.849,-219.164],[-527.762,-190.41]]
const bins6=[[-544.59,-221.316],[-544.61,-198.392],[-544.595,-190.857],[-529.068,-215.999],[-530.269,-193.363]]
const tables6=[
 [-544.523,-227.155,.276],[-541.25,-226.731,-.431],[-541.236,-223.861,.864],
 [-544.374,-218.352,-.132],[-541.255,-217.676,.671],[-541.588,-214.388,-.497],
 [-544.326,-207.118,.431],[-541.565,-207.854,-.693],[-541.043,-204.465,.346],
 [-544.234,-194.207,.749],[-541.054,-194.906,-.327],[-541.251,-191.656,.189],
 [-530.423,-227.111,.171],[-530.341,-223.583,-.586],[-531.657,-213.483,.716],
 [-529.349,-211.215,-.238],[-531.481,-197.418,.328],[-529.214,-195.874,-.415]
]
function marshFloor(k,x,z){
 const {top,north,south,west,east,outer,notch,tread,arcade,walk,landing}=M6
 // Survey uses the old drive apron (-19 cm) under the sidewalk
 // outside the tower. Bridge this at both ends of the arcade too.
 if(x>=M6.front&&x<=arcade&&z>=M6.curbN&&z<=M6.curbS&&
    (z<north||z>south||x<west&&(x< -603.187||z< -235.636||z> -181.602)))
    return (k.height?.(...spot(x,z))||0)+.048
 if(x<west||x>(z<notch?east:outer)||z<north||z>south)return null
 const n=z< -208,edge=n?north:south,steps=n?8:2,d=abs(z-edge)
 const sloped=x<arcade||x>walk,run=sloped?(n?13.2:6.17):steps*tread
 if(d>=run+landing)return top
 const base=(k.height?.(...spot(x,edge))||0)+.048
 const f=sloped?max(0,(d-landing)/run):min(1,max(0,1+floor((d-landing)/tread))/steps)
 return base+(top-base)*f
}
function marshBlock(x,z){
 if(z< -239||z> -178||x< -606||x> -518)return false
 const {west,east,north,south,notch,outer,x:cx,z:cz,turn}=M6
 if(x<west+.45){
   const u=(x-cx)*cos(turn)-(z-cz)*sin(turn),v=(x-cx)*sin(turn)+(z-cz)*cos(turn)
   if(abs(v)<27.122&&u> -27.187&&u<23.021)return true
 }
 if(z<north||z>south||x<west-.427)return false
 if(abs(x-west)<.183&&(z< -235.61||z> -181.516))return true
 if(x>(z<notch?east:outer)+.226)return false
 if(abs(x+549.59)<.469){
   const j=round((z+232.63)/6.843)
   if(j>=0&&j<=7&&hypot(x+549.59,z+232.63-j*6.843)<.445)return true
 }
 const post=abs(z-(z< -208?north:south))
 if(post<(z< -208?3.831:1.72)&&easternSteps.some(t=>abs(x-t)<.128))return true
 if(post<(z< -208?13.892:6.908)&&(abs(x-M6.arcade)<.123||abs(x-M6.walk)<.123))return true
 if(z> -221.74&&z< -215.702&&abs(x+519.087)<.243)return true
 for(const [u,v,w,d]of garden6)if(abs(x-u)<w*.5+.153&&abs(z-v)<d*.5+.153)return true
 const [u,v,w,d]=fountain6
 if(abs(x-u)<w*.5+.172&&abs(z-v)<d*.5+.172)return true
 for(const [u,v]of tables6)if(abs(x-u)<1.092&&abs(z-v)<1.092&&hypot(x-u,z-v)<1.038)return true
 for(const [u,v]of poles6)if(abs(x-u)<.258&&abs(z-v)<.258)return true
 for(const [u,v]of bins6)if(abs(x-u)<.414&&abs(z-v)<.414)return true
 return false
}
L.marshCourt={
 label:'1166 Avenue of the Americas · Public garden',h:173.74,bins:['1071414'],
 north:29,absoluteY:true,phased:true,phaseMid:true,nearRange:117,midRange:318,
 ignoreBins:['1071414'],
 init(k,b){
   const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
   this.walk=(a,b)=>marshFloor(k,a+u,b+v)
   this.block=(a,b)=>marshBlock(a+u,b+v)
 },
 build(k,b,lod=0){make(k,b,lod,'marshCourt')}
}
// The 1221 amphitheater intersects two 160 m tiles and the seam at
// Z = -4320. The terrain cutter, visible steps and foot tests use one
// local profile. The four constants around the opening describe its rim.
const ap={
 w:-665.772,e:-637.776,n:-461.218,s:-433.204,mid:-447.211,
 west:-683.141,front:-671.411,back:-634.85,north:-477.891,south:-414.938,
 floor:15.146,seat:6.826,opening:3.322,tread:.333,landing:1.169,
 stair:-648.935,gate:-642.247,half:14.007
}
const plazaBeds=[
 [-663.316,-468.83,8.875,3.678],[-643.322,-468.83,8.337,3.678],
 [-662.698,-425.111,9.546,3.643],[-649.972,-425.117,8.548,3.634],[-640.586,-425.118,5.325,3.642],
 [-664.052,-475.185,9.946,2.183],[-649.352,-475.197,12.818,2.199],[-638.637,-475.22,4.859,2.209],
 [-660.112,-419.279,14.431,1.768],[-643.957,-419.27,10.673,1.778]
]
const apLift=[-653.121,-466.768,3.255,3.248]
// Circles on the lower plaza are freestanding. Small clearances
// correspond to the outer lips, including the attached seat rings.
const apPots=[
 [-661.785,-456.093,1.037,4.98],[-660.016,-455.283,.645,0],[-662.997,-454.825,.695,0],
 [-655.254,-457.294,1.159,3.723],[-653.419,-457.157,.619,0],[-655.228,-455.731,.594,0],
 [-653.399,-450.615,.896,3.981],[-652.141,-451.499,.603,0],[-652.039,-449.438,.589,0],
 [-660.238,-449.787,.983,4.265],[-662.041,-449.846,.843,0],[-659.055,-450.931,.601,0],
 [-655.276,-443.167,1.059,4.814],[-654.023,-442.183,.648,0],[-656.255,-441.883,.475,0],
 [-660.328,-438.412,1.145,3.563],[-661.658,-439.593,.704,0],[-662.077,-437.713,.632,0],
 [-652.761,-436.982,.968,4.213],[-651.426,-437.855,.584,0],[-654.519,-437.044,.626,0]
]
const apTables=[[-663.008,-452.475,.473],[-657.942,-454.07,1.213],[-651.255,-454.165,-.551],[-652.517,-440.136,1.096],[-661.276,-443.257,.69],[-657.813,-438.287,-.657]]
const apDeck=(k,x,z)=>{
   const h=(k.height?.(...spot(x,z))??18.228)+.036
   // A shallow grade change towards the west doors evens out the sharp
   // depression in the local height field. Blend out at all four walks.
   const corner=(x-ap.west)/12.891
   const d=min(1,max(0,min((ap.back-x)/12,(z-ap.north)/15,(ap.south-z)/15,corner)))
   return h+max(0,19.173-h)*d
}
function stairDistance(i){
   return ap.stair+ap.tread*i+(i>=19?ap.landing:0)
}
function apFoot(k,x,z){
   const {w,e,n,s,front,back,north,south,mid,floor:lo,stair,landing,tread}=ap
   if(x<ap.west||x>back||z<north||z>south)return null
   if(x<front&&z> -464.258&&z< -430.154)return null
   if(x<w||x>e||z<n||z>s)return apDeck(k,x,z)
   if(x<stair||abs(z-mid)<ap.opening&&x<ap.gate)return lo
   const t=x-stair
   const j=min(30,t<19*tread?1+floor(t/tread):max(19,1+floor((t-landing)/tread)))
   return lo+(apDeck(k,e,z)-lo)*j/30
}
function apSolid(x,z){
   const {w,e,n,s,mid,opening,stair,gate,half,seat}=ap
   if(x<ap.front-1||x>ap.back+1||z<ap.north-1||z>ap.south+1)return false
   const d=abs(z-mid)
   if(abs(x-w)<.327&&d<half+.296||x>w-.293&&x<e+.247&&abs(d-half)<.239)return true
   if(x>w&&x<e+.236&&d<half){
      if(x>stair-.157&&(d<seat+.187&&(d>opening-.174||x>=gate-.115)||abs(d-10.397)<.206))return true
      for(const [u,v,r]of apPots)if(hypot(x-u,z-v)<r+.117)return true
      for(const [u,v]of apTables)if(hypot(x-u,z-v)<1.002)return true
      return false
   }
   if(abs(x-apLift[0])<apLift[2]*.5+.116&&abs(z-apLift[1])<apLift[3]*.5+.116)return true
   for(const [u,v,b,h]of plazaBeds)if(abs(x-u)<b*.5+.142&&abs(z-v)<h*.5+.134)return true
   return false
}
// Clip only triangles and curb edges meeting the opening. Points stay
// in world space until the tile is committed, including seam vertices.
const apTerrain=(()=>{
   const c=cos(A),s=sin(A)
   const delta=(p,j)=>{
      const x=p[0]-X,z=p[1]-Z
      if(j<2){
         const u=x*c-z*s
         return j===0?u-ap.w:ap.e-u
      }
      const v=x*s+z*c
      return j===2?v-ap.n:ap.s-v
   }
   const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
   const outside=p=>p[0]< -779||p[0]> -745||p[1]< -4333||p[1]> -4302
   return {
      cut(poly,draw){
         let a=poly[0]
         if(outside(a)&&(poly.every(p=>p[0]< -779)||poly.every(p=>p[0]> -745)||
             poly.every(p=>p[1]< -4333)||poly.every(p=>p[1]> -4302)))return draw(poly)
         for(let j=0;j<4&&poly.length>2;j++){
            const keep=[],rest=[]
            a=poly[poly.length-1]
            let qa=delta(a,j)
            for(let b of poly){
               const qb=delta(b,j)
               if((qa<0)!==(qb<0)){
                  const p=at(a,b,qa/(qa-qb))
                  keep.push(p);rest.push(p)
               }
               ;(qb<0?keep:rest).push(b)
               a=b;qa=qb
            }
            if(keep.length>2)draw(keep)
            poly=rest
         }
      },
      edge(a,b,emit){
         let lo=0,hi=1
         for(let j=0;j<4;j++){
            const d=delta(a,j),u=delta(b,j)
            if(d<0&&u<0)return emit(a,b)
            if(d<0)lo=max(lo,d/(d-u))
            if(u<0)hi=min(hi,d/(d-u))
         }
         if(hi<=lo)return emit(a,b)
         if(lo>.000001)emit(a,at(a,b,lo))
         if(hi<.999999)emit(at(a,b,hi),b)
      },
      append(){}
   }
})()
// The frontages between Bryant Park and Rockefeller Center. Keep the
// actual survey plates (including mechanical roof voids) for the upper
// storeys. On the ground the glass sits behind the line of the piers.
const sixthSites={
 simon1230:{bin:'1077287',number:1230,h:83.14,head:8.8,main:10,returns:[9,11],beds:[],
   pads:[[-609.671,-606.091,-477.242,-416.829,3,38]]},
 plaza1221:{bin:'1022693',number:1221,h:205.28,head:14.529,main:8,returns:[1,5,7,9],beds:[],pads:[]},
 durst1133:{bin:'1080824',number:1133,h:167.16,head:7.6,main:6,returns:[2,3,4,5,7,8,9],
   beds:[[-640.968,-49.458,2.821,11.717]],pads:[[-645.466,-636.151,-61.841,-37.101,3,8]]},
 durst1155:{bin:'1022631',number:1155,h:155.8,head:11.826,main:2,returns:[1,3,4,5,6,7,8,9],
   beds:[[-670.483,-104.524,5.136,3.467],[-648.769,-104.582,4.991,3.428],[-638.24,-120.913,1.765,4.162]],
   pads:[[-673.741,-633.182,-108.596,-95.691,12,4],[-645.073,-633.182,-118.524,-108.596,4,3],[-640.273,-633.182,-158.818,-118.524,3,12]]},
 americasTower:{bin:'1076173',number:1177,h:202.45,head:13.229,main:0,returns:[1,5],
   beds:[],pads:[[-637.84,-634.519,-236.791,-181.338,1,16]]},
 sixth1185:{bin:'1083717',number:1185,h:167.77,head:8.9,main:2,returns:[1,3],
   beds:[[-638.122,-300.946,1.467,5.426],[-638.122,-274.74,1.467,5.245]],
   pads:[[-640.377,-634.553,-319.441,-256.307,2,18]]}
}
for(let [name,o]of Object.entries(sixthSites)){
 L[name]={
   label:o.number+' Avenue of the Americas',h:o.h,bins:[o.bin],north:29,
   absoluteY:true,phased:true,phaseMid:true,nearRange:96,midRange:284,
   init(k,b){
      const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
      if(o.number===1221){
         this.block=(a,b)=>apSolid(a+u,b+v)
         this.walk=(a,b)=>apFoot(k,a+u,b+v)
         return
      }
      this.block=(a,b)=>{
         const x=a+u,z=b+v
         if(o.number===1155&&abs(z+102.496)<.251&&(abs(x+666.244)<.251||abs(x+652.096)<.251))return true
         for(let [l,t,w,d]of o.beds)if(abs(x-l)<w*.5+.115&&abs(z-t)<d*.5+.111)return true
         return false
      }
      this.walk=(a,b)=>{
         const x=a+u,z=b+v
         for(let [l,r,n,s]of o.pads)if(x>=l&&x<=r&&z>=n&&z<=s)return (k.height?.(...spot(x,z))||0)+.039
         return forecourt(k,name,x,z)
      }
   },
   build(k,b,lod=0){make(k,b,lod,name)}
 }
}
// The street mesh is cut in the two terrain cells straddling the plaza.
// Suppress only incidental plantings within the improved terrace.
Object.assign(L.plaza1221,{nearRange:154,midRange:371,terrain:apTerrain,keepFar:true,
 maskTree(x,z){
   if(x< -788||x> -740||z< -4352||z> -4286)return false
   const [u,v]=CityGeo.rotate(x-X,z-Z,-A)
   return u>ap.front&&u<ap.back&&v>ap.north&&v<ap.south
 }
})
// At 1211 the survey closes over a public arcade. The street recess
// on 47th is the actual width of the passage. Preserve a continuous
// walking strip all the way beneath the shop bridges to 48th Street.
const newsroom={
 x:-656.981,n:-387.507,s:-347.738,e:-637.98,w:-734.112,
 nr:-396.479,sr:-338.21,wn:-760.478,ws:-771.218,arc:-745.52,
 nw:-699.852,sw:-683.967,rev:-352.121,street:-635.301
}
const newsUrns=[-394.69,-391.566,-388.416,-385.262,-382.122,-378.961,
 -361.574,-358.413,-355.243,-352.112,-348.902,-345.741,-342.604,-339.436]
const newsFlags=[[-640.29,-378.45],[-640.271,-374.113],[-640.285,-362.309]]
const newsBeds=[[-648.374,-382.341,9.611,2.864],[-648.374,-356.361,9.611,2.719]]
const newsCafe=[[-736.322,-357.61],[-736.322,-361.74],[-736.322,-385.093],[-736.322,-389.784]]
const newsApron=[
 [-745.52,-734.112,-397.064,-336.779,3,16],
 [-656.981,-635.878,-387.507,-352.121,6,10],
 [-699.852,-635.878,-397.064,-387.507,18,3],
 [-760.478,-745.52,-397.064,-396.479,4,1],
 [-734.112,-699.852,-397.064,-396.479,10,1],
 [-734.112,-683.967,-347.738,-336.779,14,3],
 [-683.967,-637.98,-338.21,-336.779,13,1],
 [-637.98,-635.878,-352.121,-336.779,1,5],
 [-771.218,-745.52,-339.022,-336.779,7,1]
]
function newsSolid(x,z){
 const {x:r,w,arc,nr,sr,n,s,wn,ws,nw,sw,rev,e,street}=newsroom
 if(x<ws||z< -397.5||z> -336.51||x> -633.4)return false
 if(x<arc+.299){
   if(x<wn)return z>= -367.498&&z<= -339.022
   return z>=nr&&z<= -339.022
 }
 if(x>=w-.328&&x<=r+.297){
   if(z>=(x<nw?nr:n)&&z<=(x<sw?s:sr))return true
 }
 if(x>r&&x<=e+.109&&z>rev-.203&&z<sr+.089)return true
 if(x>=arc&&x<w){
   for(const [u,v]of newsCafe)if(hypot(x-u,z-v)<1.102||abs(x-u)<.699&&abs(z-v+1.437)<.466)return true
   if(abs(x-arc)<1.537&&(abs(z+380.43)<4.65||abs(z+366.5)<4.21))return true
 }
 if(abs(x+655.602)<.283&&abs(abs(z+362.934)-8.921)<.748)return true
 if(abs(x-street)<.837)for(const q of newsUrns)if(hypot(x-street,z-q)<.837)return true
 for(const [u,v,W,D]of newsBeds)if(abs(x-u)<W*.5+.221&&abs(z-v)<D*.5+.16)return true
 for(const [u,v]of newsFlags)if(hypot(x-u,z-v)<.347)return true
 return false
}
L.newsCourt={
 label:'1211 Avenue of the Americas · Public arcade',h:181.82,bins:['1022678'],north:29,
 ignoreBins:['1022678'],absoluteY:true,phased:true,phaseMid:true,nearRange:108,midRange:318,
 init(k,b){
    const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
    this.block=(a,b)=>newsSolid(a+u,b+v)
    this.walk=(a,b)=>{
       const x=a+u,z=b+v
       for(const [l,r,n,s]of newsApron)if(x>=l&&x<=r&&z>=n&&z<=s)return (k.height?.(...spot(x,z))||0)+.045
       return null
    }
 },
 build(k,b,lod=0){make(k,b,lod,'newsCourt')}
}
// Reuse a single small lettering sheet across the Sixth Avenue courts.
// The local shop pages and the tower skin retain their own caches.
function sixthPrint(k){
 const T=k.T
 if(k.shared.sixthPrint)return k.shared.sixthPrint
 const lines=[
  ['1166','1166'],['six','AVENUE OF THE AMERICAS'],['marsh','Marsh McLennan'],['coffee','GROUND CENTRAL'],
  ['pub','PUBLIC SPACE'],['west','West 45 Street'],['east','West 46 Street'],['publisher','SIMON & SCHUSTER'],
  ['1211','1211'],['news','News Corporation'],['studio','FOX'],['tv','NEWS'],
  ['bank48','First Republic'],['loft','L O F T'],['1177','1 1 7 7'],['1155','1 1 5 5'],
  ['1133','1 1 3 3'],['fresh','fresh&co'],['1185','1185'],['1200','1200'],
  ['tower','1221  AVENUE  OF  THE  AMERICAS'],['1221','1221'],['1212','1212'],['ticker','FOX NEWS   •   NEW YORK   •   FOX NEWS'],
  ['steinway','STEINWAY & SONS'],['street44','WEST 44 STREET'],['carnegie','CARNEGIE'],['1192','1192'],
  ['bodega','CAFÉ'],['metro','Subway'],['w47','West 47 Street'],['w48','West 48 Street'],['1230','1230']
 ]
 const stamps={}
 const map=k.tex(768,512,c=>{
   c.textBaseline='middle';c.textAlign='center'
   for(const [i,[name,string]]of lines.entries()){
     const x=i%3*256,y=floor(i/3)*46
     const serif=['news','marsh','publisher','bank48','steinway','1155','1177','1185','1133'].includes(name),heavy=['studio','tv'].includes(name)
     c.font=(heavy?'900 ':serif?'':'bold ')+'37px '+(serif?'Georgia':'Arial')
     c.fillStyle=name==='ticker'?'#ff3629':name==='1133'?'#161b1b':'#fffbf2'
     const w=min(246,ceil(c.measureText(string).width)+4)
     c.fillText(string,x+128,y+23,w-4)
     const g=new T.PlaneGeometry(),u=x+128-w*.5
     g.attributes.uv.array.set([u/768,1-y/512,(u+w)/768,1-y/512,u/768,1-(y+45)/512,(u+w)/768,1-(y+45)/512])
     stamps[name]=g
   }
 },true)
 const ink=new T.MeshBasicMaterial({map,alphaTest:.37})
 ink.userData.noShadow=true
 k.prepare?.queueTexture?.(map)
 return k.shared.sixthPrint={ink,stamps}
}
function sixthLetters(k){
 const {ink,stamps}=sixthPrint(k),{T}=k,m=new T.Matrix4(),v=new T.Vector3()
 return function letters(name,x,y,z,w,h,a=0){
   const p=stamps[name]
   k.add(p,ink,m.makeRotationY(a).scale(v.set(w,h,1)).setPosition(x,y,z))
 }
}
function make(k,b,lod,name){
 const {T,group:G,box:B,rod:R,plane:P}=k,near=lod===0,fine=near&&!k.eco,far=lod===2
 const materials=k.shared.street42||={}
 const foliageGeo=new T.PlaneGeometry()
 const foliage=(x,y,z,w,h,m,yaw,pitch=0)=>k.add(foliageGeo,m,M.makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 const panel=materials.skin||=skin(k)
 const phases=far||!k.phases?(...steps)=>{for(const fn of steps)fn()}:k.phases
 if(near&&!sixthSites[name]&&name!=='bushTower'&&name!=='marshCourt'&&name!=='newsCourt'&&!materials.art)phases(function streetSigns(){
   if(materials.art)return
   const art=paint(k,phases)
   // East and west can cross into range on adjacent frames. Reuse
   // whichever complete sheet arrives first, never a partial drawing.
   let privateSheet=true
   function release(){
     if(!privateSheet)return
     privateSheet=false
     art.map.dispose();art.dispose()
   }
   k.onStageCancel?.(release)
   phases(function signSheet(){
     if(materials.art)return release()
     privateSheet=false
     materials.art=art
     k.prepare?.queueTexture?.(art.map)
   })
 })
 if(!materials.green&&(near&&(name==='fortySecond'||name==='marshCourt'||name==='plaza1221')||!far&&name==='oneVanderbilt'&&!window.VanderbiltPlaza))
    phases(function parkVines(){if(!materials.green)roofGarden(k,materials,phases)})
 const pane=k.finish('shopglass'),stone=k.finish('ashlar'),pale=k.finish('limestone')
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const M=new T.Matrix4(),V=new T.Vector3(),geometry=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(12),3),norm=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2),col=new T.BufferAttribute(new Float32Array(12),3)
 for(let [key,t] of Object.entries({position:pos,normal:norm,uv,color:col}))geometry.setAttribute(key,t)
 geometry.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,m,w=1,h=1,style=0,span=.322,tone=.34){
  pos.array.set([...a,...b,...c,...d]);uv.array.set([0,0,w,0,w,h,0,h])
  for(let j=0;j<4;j++)col.setXYZ(j,style,span,tone)
  geometry.computeVertexNormals()
  k.add(geometry,m)
 }
 const wall=(x,y,z,X,Y,Z,m)=>face([x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],m,hypot(x-X,z-Z),Y-y)
 const cap=(ring,y,c=granite)=>{
   const g=new T.BufferGeometry(),p=ring.map(([x,z])=>new T.Vector2(x,z))
   g.setAttribute('position',new T.Float32BufferAttribute(ring.flatMap(([x,z])=>[x,y,z]),3))
   g.setIndex(T.ShapeUtils.triangulateShape(p,[]).flat().reverse())
   g.computeVertexNormals();k.add(g,c)
 }
 const memo=new Map()
 function sign(i,x,y,z,w,h,a=0){
   if(!near||i<0)return
   let geom=memo.get(i)
   if(!geom){
     geom=new T.PlaneGeometry()
     let t=geom.attributes.uv
     for(let j=0;j<4;j++){
       const u=t.getX(j),v=t.getY(j),p=i>=40?[256*(i-40)+2+u*252,578+(1-v)*443]:[341*(i%3)+1.3+338*u,41*floor(i/3)+1.4+38*(1-v)]
       t.setXY(j,p[0]/1024,1-p[1]/1024)
     }
     memo.set(i,geom)
   }
   k.add(geom,materials.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function cornerStamp(id,x,y,z,w,h,a=0,r=0){
   if(!near)return
   const {stamp,art}=materials.corners
   k.add(stamp[id],art,M.makeRotationFromEuler(new T.Euler(r,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 const colm=(x,z,y,Y,r,c,n=8)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 function arc(x,y,z,w,h,t,c,n=12){
    const pt=(i,d)=>[x+(w+d)*cos(PI*i/n),y+(h+d)*sin(PI*i/n),z]
    for(let i=0;i<n;i++)face(pt(i,0),pt(i,t),pt(i+1,t),pt(i+1,0),i%2?c:cream)
 }
 function shop(x,z,a,w,h,key,mat=gun,hero=false){
   // Heights follow curb grade on each bay. Rear wall sits 2.1m behind the door.
   const Y=grade(x,z)
   if(!near){
     G(x,Y,z,a,()=>B(0,h*.48,-.37,w,h+1.57,.75,smoke))
     return
   }
   G(x,Y,z,a,()=>{
     const n=max(1,round(w/2.468)),W=w/n,H=min(h-.68,hero?5.92:4.46)
     const food=[5,9,15,21,23].includes(key),decor=food?wood:hero?bronze2:silver
     B(0,-.201,-.932,w,.471,2.66,rock)
     B(0,H+.381,-.88,w,.848,2.241,mat)
     B(0,H+.877,-.748,w,.077,2.611,decor)
     for(let t=0;t<n;t++){
       const u=(t+.5-n/2)*W,door=abs(u)<W*.77
       const [v,f]=spot(x+u*cos(a),z-u*sin(a)),y=(k.height?.(v,f)||Y)-Y
       G(u,y,0,0,()=>{
         B(0,-.247,-.773,W,.592,2.211,rock)
         sign(40+(food?t%2:2+t%2),0,H*.487,-2.117,W,H)
         if(door){
           B(0,1.446,-.739,W,2.97,.094,ink)
           for(let i of S){
             const d=i*W*.246
             P(d,1.436,-.681,W*.441,2.615,pane)
             B(d,2.735,-.635,W*.472,.097,.068,decor)
             B(i*.042,1.422,-.621,.071,2.819,.079,decor)
             B(i*.192,1.325,-.548,.037,.712,.076,gold)
             B(i*.461*W,1.472,-.322,.113,2.986,.904,mat)
           }
           B(0,2.967,-.16,W,.243,1.381,mat)
           P(0,(H+2.993)*.5,-.001,W,H-2.985,pane)
         }else{
           P(0,H*.5,-.071,W,H,pane)
           B(0,.127,.011,W,.217,.319,mat)
           if(food||fine){
             B(0,.59,-1.092,W*.94,1.154,.73,food?wood:slates)
             B(0,1.187,-1.121,W*.945,.105,.864,cream)
             if(food)for(let i=-2;i<=2;i++){
               B(i*W*.158,1.427,-1.113,W*.124,.361,.257,i%2?bronze:jade)
               B(i*W*.158,1.526,-.96,W*.109,.067,.051,white)
             }
             if(fine)for(let s of S){
               let q=s*W*.24
               colm(q,-.707,H-.713,H,.027,bronze,5)
               colm(q,-.707,H-.781,H-.58,.124,gold,6)
             }
           }
         }
         B(0,3.046,.032,W,.106,.125,decor)
       })
       B(u-W/2,H*.492,.024,.117,H+1.095,.217,mat)
     }
     for(let t of S){
       B(t*(w*.5-.179),h*.474,hero?-.833:-.86,.377,h+2.76,2.237,hero?stone:mat)
       B(t*(w*.5-.172),.34,.168,.395,1.16,.409,mat)
     }
     B(0,H+.359,.154,w,.784,.276,dark)
     sign(key,0,H+.351,.303,min(9.4,w*.79),.62)
     if(hero||food){
       const ww=min(w-.621,hero?11.533:5.713)
       B(0,3.643,1.22,ww,.213,2.748,mat)
       B(0,3.692,2.52,ww,.42,.215,decor)
       sign(key,0,3.675,2.647,ww*.841,.355)
       for(let s of S)R(s*ww*.421,H+.721,.186,s*ww*.421,3.812,2.534,.031,decor,5)
     }
   })
 }
 const rect=(x,z,w,d)=>[[x,z],[x,z+d],[x+w,z+d],[x+w,z]]
 // All survey loops run clockwise in local coordinates.
 function tier(p,y,Y,type,c,detail=false,spacing=0,floors=0,salmon=false){
   cap(p,Y)
   const glass=type>3,v=spacing||[2.856,2.68,2.471,2.302,1.674,2.792,1.616,1.842][type]
   const frame=type>=10?.478:[.319,.298,.284,.323,.477,.448,.466,.478][type]
   const levels=floors||max(1,round((Y-y)/(glass?4.061:3.747))),H=(Y-y)/levels
   for(let i=0;i<p.length;i++){
     let a=p[i],b=p[(i+1)%p.length],w=hypot(b[0]-a[0],b[1]-a[1])
     if(salmon&&a[1]>60&&b[1]>60)continue
     if(w<.008)continue
     const n=max(1,round(w/v)),W=w/n
     if(w<1.33||Y-y<2.762)wall(a[0],y,a[1],b[0],Y,b[1],c)
     else face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],panel,n,levels,type,frame,glass?.81:.357)
     if(!near||w<4.32||!detail||y<28&&abs(a[1]-b[1])>9&&abs(a[0]-b[0])<1.2&&a[0]< -230)continue
     edge(a,b,()=>{
       B(0,Y-.129,.052,w-.087,.257,.377,glass?silver:c)
       if(y<91){
         const step=glass?3:1
         for(let j=0;j<n;j+=step){
           const x=(j-n/2)*W
           B(x,(Y+y)*.5,.052,glass?.086:.275,Y-y,glass?.179:.356,glass?silver:c)
           if(!glass&&fine&&y<43){
             B(x,Y-.381,.112,.374,.727,.466,cream)
             if(type===1||type===2){
               B(x,Y-.93,.178,.138,.696,.292,sand)
               B(x,y+.31,.231,.462,.661,.374,cream)
             }
           }
         }
       }
       if(!glass&&y<28){
         for(let j=0;j<levels;j++){
           let t=y+H*j
           // End the belt just shy of the next wall's window plane.
           B(0,t+.087,.08,w-.087,.162,.326,c)
           if(j>1||!fine)continue
           for(let f=0;f<n;f++){
             let x=(f+.5-n*.5)*W
             B(x,t+H*.146,.092,W*frame*2+.195,.153,.287,cream)
             B(x,t+H*.848,.093,W*frame*2+.262,.179,.315,c)
           }
         }
       }
     })
   }
 }
 // The 43rd Street side of the former Aeolian Hall. Warren & Wetmore's
 // 1912 north elevation had three fanlights under the iron balcony,
 // and separate returns outside the three carriage bays.
 function aeolianNorth(end){
   const cx=-459.729,cz=.1355,a=PI+.003305,W=23.294,p=W/5,y=20.849,h=end-y
   const skin=0xcfc1ad,buff=0xc5ad8d,ironwork=0x383732,black=0x242526
   const brass=0xad956e,crown=0xd8c9b4,blue=0x1d4470
   function lift(x){return grade(cx+x*cos(a),cz-x*sin(a))-y}
   function fan(x){
      G(x,0,0,0,()=>{
         const r=1.468,z=.085,spring=2.933,d=r+.308,n=fine?19:13
         const pt=(a,u,z)=>[u*cos(a),spring+u*sin(a),z]
         // The arch stones have real inner returns and slightly proud
         // center keys. Stop the joints at the top of the molded impost.
         for(let i=0;i<n;i++){
            const lo=i*PI/n,hi=(i+1)*PI/n,t=i*2+1===n
            const g=t?.033:(i%2)*.009
            face(pt(lo,r,z+g),pt(lo,d,z+g),pt(hi,d,z+g),pt(hi,r,z+g),i%4?skin:buff)
            face(pt(lo,r,-.398),pt(lo,r,z+g),pt(hi,r,z+g),pt(hi,r,-.398),buff)
            face(pt(hi,d,-.052),pt(lo,d,-.052),[d*cos(lo),4.984,-.052],[d*cos(hi),4.984,-.052],pale)
            if(near){
               R(...pt(lo,d-.053,z+g),...pt(hi,d-.053,z+g),.026,crown,5)
               R(...pt(lo,r+.019,z+g),...pt(hi,r+.019,z+g),.033,cream,5)
               R(...pt(lo,r-.117,-.321),...pt(hi,r-.117,-.321),.042,ironwork,5)
               R(...pt(lo,.45,-.29),...pt(hi,.45,-.29),.024,brass,4)
               if(i)R(...pt(lo,r,.101),...pt(lo,d,.101),.009,granite,4)
            }
         }
         B(0,4.595,.149,.271,.464,.17,cream)
         B(0,4.786,.169,.338,.128,.194,skin)
         if(!near)return
         for(let j=1;j<10;j++){
            const angle=PI*j/10
            R(...pt(angle,.446,-.298),...pt(angle,1.366,-.298),.021,ironwork,5)
         }
         B(0,spring,-.302,3.046,.146,.176,ironwork)
         B(0,spring+.031,-.211,2.854,.027,.037,brass)
         for(let s of S){
            B(s*1.61,spring,.017,.473,.162,.391,crown)
            B(s*1.609,spring-.11,.059,.42,.07,.227,buff)
            B(s*1.477,1.398,-.119,.081,2.934,.551,skin)
            B(s*1.392,1.418,-.266,.102,2.883,.197,ironwork)
         }
      })
   }
   function entrance(i){
      const x=i*p,g=lift(x)
      const shop=abs(i)===2
      G(x,0,0,0,()=>{
         const u=shop?1.27:1.416,H=shop?3.679:4.527
         const base=shop?g+.111:.046
         for(let s of S)B(s*(1.787+u)/2,shop?2.341:1.318,-1.854,1.788-u,shop?5.221:3.255,3.663,pale)
         B(0,base-.163,-1.872,3.455,.308,3.779,granite)
         B(0,2.251,-3.725,3.576,4.774,.216,i===2?ironwork:0x847459)
         if(!near){
            B(0,2.368,-.488,3.561,5.261,.169,smoke)
            return
         }
         P(0,(base+H)/2,-.424,u*2.04,H-base,pane)
         B(0,3.494,-2.414,3.394,.117,2.474,cream)
         B(0,3.421,-2.442,2.992,.046,.614,0xffebc2)
         for(let s of S)B(u*s,1.86,-2.028,.087,3.764,3.372,skin)
         if(shop){
            B(0,4.218,-.208,3.097,1.613,.328,pale)
            B(0,3.604,.022,3.217,.158,.197,crown)
            B(0,3.454,-.147,u*2,.917,.157,black)
            for(let j=0;j<7;j++)B(0,3.039+j*.113,-.069,u*1.905,.044,.141,ironwork,0,.208)
            B(0,2.798,.031,2.944,.277,.517,buff)
            B(0,2.702,.145,2.991,.065,.377,crown)
            for(let s of S){
               B(s*1.327,1.399,-.113,.159,2.711,.591,pale)
               B(s*1.199,1.354,-.276,.12,2.817,.253,ironwork)
            }
         }
         // A display chart and lobby at the public-facing bays. The
         // carriage arches keep their original proportions over new leaves.
         if(i===0||i===2){
            B(0,2.38,-.277,u*1.918,.524,.161,i===2?ironwork:blue)
            cornerStamp(i===2?'service':'college',0,2.383,-.172,u*1.801,.471)
            B(0,1.632,-3.548,2.391,2.651,.078,0x3d4b50)
            B(0,1.92,-3.498,2.066,.398,.05,cream)
            if(!i)cornerStamp('state',0,1.916,-3.459,1.332,.406)
            for(let t of S){
               B(t*.453,1.076,-.294,.059,2.21,.135,ironwork)
               B(t*.057,1.119,-.336,.069,2.193,.192,bronze)
               B(t*.891,1.129,-.334,.116,2.297,.221,ironwork)
               B(t*.47,.172,-.28,.842,.224,.118,ironwork)
               B(t*.483,.986,-.249,.849,.088,.122,bronze)
               R(t*.218,.815,-.138,t*.218,1.589,-.138,.021,brass,7)
               for(let y of [.883,1.532])B(t*.22,y,-.239,.049,.051,.245,brass)
            }
         }else{
            const left=i<0
            B(0,2.698,-.322,u*2,.126,.179,ironwork)
            B(0,.36,-.26,u*1.981,.708,.276,buff)
            B(0,.713,-.217,u*2.047,.088,.379,crown)
            B(0,1.223,-1.145,u*1.836,.861,1.03,0x645447)
            B(0,1.629,-1.136,u*1.886,.091,1.044,cream)
            B(.397,1.972,-1.473,.161,.704,.146,slates)
            B(.39,2.084,-1.411,.823,.614,.136,ink)
            B(-.732,1.808,-1.088,.419,.271,.147,blue)
            cornerStamp(left?'eye':'clinic',-.733,1.811,-.997,.191,.261)
            B(-.281,2.096,-3.518,1.472,1.964,.161,cream)
            cornerStamp(left?'clinic':'eye',-.284,2.106,-3.427,1.339,1.798)
            for(let s of S){
               B(s*.462,1.641,-.318,.053,2.659,.142,bronze)
               B(s*.462,1.196,-.286,.893,.085,.159,ironwork)
            }
         }
      })
   }
   function gallery(){
      // Shallow cast balcony and paired scroll brackets, tied into the
      // spring piers above the three passage arches.
      const w=3*p+.349
      B(0,5.462,.352,w,.314,1.573,buff)
      B(0,5.539,1.125,w+.201,.171,.118,crown)
      B(0,5.66,.434,w+.27,.09,1.601,black)
      if(!near)return
      for(let s=0;s<4;s++){
         const u=(s-1.5)*p
         for(let j of S){
            let x=u+j*.269
            B(x,5.1,.241,.209,.644,.547,buff)
            B(x,5.217,.481,.273,.249,.941,skin)
            B(x,4.984,.343,.227,.244,.471,buff)
            R(x,4.814,.198,x,5.295,.901,.107,cream,7)
            R(x-.143,5.197,.762,x+.143,5.197,.762,.144,skin,8)
            R(x-.164,5.197,.762,x+.164,5.197,.762,.062,granite,8)
         }
      }
      for(let y of [5.742,6.532,6.69])B(0,y,1.129,w,.062,.095,ironwork)
      for(let s of S){
         B(s*(w-.077)*.5,6.152,.669,.061,.866,1.073,ironwork)
         B(s*(w-.077)*.5,6.688,.647,.077,.088,1.123,black)
      }
      const pitch=w/24
      for(let j=0;j<=24;j++){
         let x=(j-12)*pitch
         B(x,6.172,1.134,j%4?.031:.081,.967,.065,black)
         if(j===24)continue
         if(j%4===0){
            B(x,6.73,1.147,.109,.097,.111,ironwork)
            B(x,5.801,1.141,.113,.161,.122,ironwork)
         }
         for(let i=1;i<4;i++)B(x+i*pitch/4,6.183,1.139,.018,.813,.042,ironwork)
         if(fine)for(let s of S)R(x+.053,6.134+s*.223,1.17,x+pitch-.053,6.134-s*.223,1.17,.012,bronze,4)
      }
   }
   function second(){
      for(let i=-2;i<=2;i++){
         const x=i*p,w=abs(i)<2?3.528:2.552
         B(x,8.696,-.386,w+.123,5.896,.329,ironwork)
         if(near){
            // Gallery-height paired bronze windows below the offices.
            P(x,8.624,-.201,w,5.728,pane)
            for(let t=-2;t<=2;t++){
               const u=x+t*w*.25
               B(u,8.721,-.098,t%2?.059:.111,5.723,.179,black)
               B(u+.018,8.73,.003,.014,5.648,.044,brass)
            }
            for(let y of [6.18,7.49,8.759,9.327,10.927,11.479]){
               B(x,y,-.052,w,.107,.203,ironwork)
               B(x,y+.032,.061,w-.033,.018,.027,bronze2)
            }
            B(x,9.022,-.076,w,.493,.159,ironwork)
            for(let j=-1;j<=1;j++){
               const u=x+j*w/3
               B(u,9.035,.008,w*.301,.321,.044,bronze)
               B(u,9.047,.038,w*.27,.247,.031,black)
            }
         }
         for(let s of S){
            const r=(p-w)*.5,u=x+s*(w+r)*.5
            B(u,8.663,-.612,r-.029,5.857,1.422,pale)
            B(u,6.026,.139,r+.01,.246,.16,buff)
            B(u,11.269,.124,r+.018,.33,.193,skin)
            if(near)B(u,8.57,.064,.076,5.167,.16,buff)
         }
      }
      for(let [y,t,d]of [[11.596,.273,.374],[11.85,.251,.661],[12.099,.22,.549]])
         B(0,y,.067,W-.083,t,d,crown)
      if(near)for(let i=-19;i<=19;i++)B(i*.583,11.625,.285,.217,.239,.177,buff)
      const finish=12.164
      face([-W*.5,finish,-.132],[W*.5,finish,-.132],[W*.5,h,-.132],[-W*.5,h,-.132],panel,5,3,1,.351,.37)
      for(let i=-2;i<=2;i++){
         const x=i*p
         B(x-p*.46,(finish+h)/2,-.076,.224,h-finish,.316,pale)
         if(near)for(let j=0;j<3;j++){
            const u=finish+(j+.181)*(h-finish)/3
            B(x,u,-.044,3.733,.169,.354,skin)
            B(x,u+.063,-.038,3.829,.076,.437,crown)
         }
      }
   }
   function aeolianReturn(){
      // The slot between the garage and the north facade exposes the
      // first 15.7 m of brick down the west side of the hall. Turn the
      // stone base, rustication, sill and cornice around that corner.
      G(W*.5,0,-7.859,half,()=>{
         B(0,.222,.048,15.579,1.248,.122,stone)
         B(0,.897,.059,15.602,.124,.175,skin)
         B(0,5.449,.054,15.704,.446,.144,skin)
         B(0,5.721,.144,15.701,.135,.193,pale)
         B(0,12.764,.053,15.704,.519,.137,skin)
         B(0,13.062,.136,15.686,.13,.187,crown)
         B(-7.428,2.987,.044,.856,4.42,.109,skin)
         B(-7.443,9.318,.058,.827,6.64,.122,skin)
         if(!near)return
         for(let j=0;j<7;j++)B(-7.427,.977+j*.587,.096,.833,.569,.073+(j%2)*.017,j%3?skin:0xc8b9a7)
         for(let i=0;i<4;i++){
            const u=-5.743+i*3.495
            B(u,3.377,.037,1.362,.836,.054,ironwork)
            B(u,3.831,.058,1.592,.173,.097,skin)
            B(u,2.926,.073,1.451,.093,.137,skin)
            for(let n=0;n<7;n++)
               B(u,3.071+n*.098,.077,1.267,.042,.049,0x595956,0,.273)
            B(u,3.377,.134,.051,.82,.056,ironwork)
            if(i===3)continue
            for(let j=0;j<2;j++){
               const y=7.437+j*2.7
               B(u,y,.034,1.766,2.027,.062,ironwork)
               B(u,y,.079,1.629,1.883,.052,0x38494f)
               P(u,y,.111,1.619,1.872,pane)
               for(let d of S)B(u+d*.277,y,.133,.049,1.854,.059,ironwork)
               B(u,y+.273,.151,1.697,.081,.093,ironwork)
               B(u,y-1.041,.118,1.91,.146,.247,skin)
               B(u,y+1.043,.051,1.971,.197,.122,skin)
            }
         }
         for(let d of [-4.109,6.741]){
            R(d,.462,.101,d,12.571,.101,.066,0x5f6059,7)
            for(let n=0;n<6;n++)R(d,.701+n*2.229,.101,d,.801+n*2.229,.101,.089,ironwork,7)
            R(d,1.948,.089,d,2.006,.089,.079,brass,7)
         }
      })
   }
   G(cx,y,cz,a,()=>{
      B(0,5.254,-1.621,W-.055,.658,3.436,pale)
      B(0,5.743,-.289,W-.064,.393,.807,skin)
      for(let j=0;j<=5;j++){
         const x=(j-2.5)*p,t=(j===5||j===0),u=t?x-Math.sign(x)*.277:x
         const w=t?.529:p-3.536
         B(u,2.433,-1.874,w,5.326,3.836,stone)
         B(u,.272,.096,w+.023,.816,.147,0x7f7165)
         B(u,.683,.141,w+.052,.081,.176,cream)
         if(near)for(let i=0;i<7;i++){
            const col=(j+i)%3?skin:0xc8b9a7
            B(u,.977+i*.587,.058,w-.024,.569,.113+(i%2)*.013,col)
         }
         if(!t&&near){
            B(u,1.747,.114,.397,.597,.117,ironwork)
            cornerStamp(j%2?'clinic':'eye',u,1.763,.182,.343,.501)
            B(u,2.637,.177,.269,.45,.211,black)
            B(u,2.633,.253,.192,.346,.152,0xffedc2)
            B(u,2.893,.186,.314,.09,.29,ironwork)
         }
      }
      if(near)for(let i=-1;i<=1;i++)fan(i*p)
      for(let i=-2;i<=2;i++)entrance(i)
      if(near){
         // Small projecting identity boards are mounted over fixed piers.
         for(let u of [-1.5*p,1.5*p])G(u,3.461,.13,0,()=>{
            B(0,.373,.537,.095,.084,1.097,ironwork)
            B(0,-.019,.581,.107,.538,1.108,blue)
            for(let s of S)cornerStamp('state',s*.065,-.017,.568,.998,.389,half*s)
         })
      }
      phases(function aeolianBalcony(){gallery()},function aeolianClerestory(){second()},aeolianReturn)
   })
 }
 function building(id,q,w,H,type,c,keys,extras=[]){
    const [x,z,a]=q,base=grade(x,z)
    const p=b.members[id]?.map(([u,v])=>CityGeo.rotate(u-X,v-Z,-A))
    if(!p)return
    let tiers=survey[id]
    if(!tiers)tiers=[[id===1035346?73.5:id===1035340?25.3:24.1,...p.slice().reverse().flat()]]
    // Keep a recessed lantern behind all the bays, including the two returns.
    const suny=id===1034197&&window.Landmarks?.sunyOptometry
    const end=base+(suny?21.744:H)
    function streetFront(){
      if(id===1035348)return madisonPavilion(end)
      if(id===1035336)return heckscher(base)
      if(id===1034198)return salmonTower(base,p)
      const low=Math.min(...p.map(([u,v])=>grade(u,v)))-.44
      for(let j=0;j<p.length;j++){
        let [u,v]=p[j],[r,t]=p[(j+1)%p.length]
        let n=(u+r)*.5,d=(v+t)*.5
        if([[x,z,a,w],...extras].some(([x,z,a,w])=>abs((n-x)*sin(a)+(d-z)*cos(a))<1.341&&abs((n-x)*cos(a)-(d-z)*sin(a))<w/2+.152))continue
        if(suny&&d<.353&&abs(r-u)>20)continue
        wall(r,low,t,u,end,v,suny&&n< -471.28&&d<14?k.finish('buffbrick'):gun)
      }
      if(suny)return phases(function optometry43(){aeolianNorth(end)})
      if(id===1035346)return G(x,0,z,a,()=>eastOne(w,base))
      if(id===1035347){
         phases(function emigrant(){
            G(x,0,z,.00154,()=>savingsHall(base,end,false))
         },function east43Bank(){
            G(-232.306,0,4.165,PI+.00154,()=>savingsHall(base,end,true))
         },savingsPlanters)
         return
      }
      if(id===1035340||id===1035341)return G(x,0,z,a,()=>dining(w,base,id===1035341))
      if(id===1035335)return phases(function lincolnFront(){lincolnPlace(end)})
      const sides=suny?[]:[[...q,w,keys],...extras]
      for(let [x,z,a,w,keys] of sides){
        const W=w/keys.length
        for(let j=0;j<keys.length;j++){
           const u=W*(j+.5-keys.length/2)
           shop(x+u*cos(a),z-u*sin(a),a,W,H,keys[j],type>3?iron:type===3||type===1?bronze:gun,keys.length<2||j===(keys.length-1)*.5)
        }
        G(x,base,z,a,()=>{
          B(0,H+.574,.035,w,1.33,.644,c)
          B(0,H+.031,.221,w,.208,.641,bronze2)
          B(0,H-1.053,-2.61,w,4.277,.096,dark)
          if(type<=3){
            B(0,H+1.321,.143,w,.217,.777,cream)
            if(near)for(let i=0;i<w/.69;i++)B(-w*.5+.227+.69*i,H+1.19,.46,.221,.317,.253,sand)
          }
        })
      }

    }
    // A setback tower has several roof drawings. Keep its street level,
    // masonry, higher terraces and carved portal in independent stages.
    if(!far)phases(streetFront)
    for(let start=!far&&(id===1035336||id===1034198)?1:0;start<tiers.length;start+=start<2?1:6){
      phases(function steppedTower(){
        const count=start<2?1:6
        let y=start?tiers[start-1][0]:suny?21.744:far?-5:H
        for(let i=start;i<min(tiers.length,start+count);i++){
          const [h,...p]=tiers[i],ring=[]
          for(let j=0;j<p.length;j+=2)ring.push([p[j],p[j+1]])
          const extra=id!==1035340&&id!==1035341&&!(id===1035347&&i===0)
          const pitch=suny&&i===0?4.551:id===1035348?1.541:id===1035347?1.051:id===1035346?3.073:0
          tier(ring,base+y,base+h,type,c,near&&extra&&(y<70||i===tiers.length-2),pitch,id===1035346&&!far?12:0,!far&&id===1034198&&i===1)
          y=h
        }
      })
    }

 }
 // East and west shops flank a pair of deeply recessed entrances.
 // The open vestibules end at bronze doors. Do not link the offices.
 function salmonTower(base,ring){
   const stoneTop=base+12.62,bronze=0x53453a,brass=k.finish('brass'),darkStone=k.finish('granite'),
      midnight=0x211f21,chocolate=0x4b3833,ironwork=0x29282a,bronzed=0xa28058,
      putty=0xb5aa97,alabaster=0xf4e8cf,sable=0x615b55,glassInk=0x202427,
      R0=salmonRadius,D=salmonDoor,Y=4.684
   function lantern(x,y,z,rise,scale=1){
      const r=.224*scale,h=.752*scale,t=y+h*.5,l=y-h*.5
      colm(x,z,t,rise,.019,bronze,5)
      if(!near){
         B(x,y,z,r*1.73,h,r*1.73,cream)
         return
      }
      colm(x,z,l-.041,l+.035,r+.022,bronze,8)
      colm(x,z,t-.031,t+.033,r+.026,bronze,8)
      colm(x,z,t,t+.097,r*.581,brass,8)
      for(let j=0;j<8;j++){
         const a=tau*j/8,b=a+PI/8,u=x+r*sin(a),v=z+r*cos(a)
         B(u,y,v,.034,h,.035,bronze,a)
         streetLabel(18,x+r*.922*sin(b),y,z+r*.922*cos(b),r*.754,h-.052,b)
      }
      glowWall(x,l-.061,z,r*1.368,r*1.392,1,0,half)
   }
   function vestibule(q){
      const r=R0,front=.253,n=near?16:9,L=front-D
      const vault=(t,z,w=r)=>[w*cos(t),Y+w*sin(t),z]
      B(0,-.092,(front+D)*.5,r*2,.184,L,stone)
      for(let s of S){
         B(s*(r+.649),Y*.5-.145,(front+D)*.5,1.298,Y+.289,L,pale)
         B(s*(r+.659),6.121,(front+D)*.5,1.341,2.927,L,stone)
         if(!near)continue
         for(let i=0;i<3;i++){
            const z=front-(i+.5)*L/3
            B(s*(r-.006),2.181,z,.031,3.344,L/3-.247,chocolate)
            B(s*(r-.024),2.18,z,.022,3.247,L/3-.331,darkStone)
            B(s*(r-.012),.251,z,.076,.472,L/3-.153,bronze)
            B(s*(r-.014),4.129,z,.042,.064,L/3-.286,bronzed)
            B(s*(r-.008),Y-.116,z,.067,.129,L/3-.044,cream)
            B(s*(r-.041),2.284,z-L/6,.144,4.631,.231,stone)
            B(s*(r-.074),.417,z-L/6,.152,.841,.294,putty)
         }
         B(s*.973,.004,(front+D)*.5,.036,.009,L-.164,bronzed)
      }
      for(let i=0;i<n;i++){
         const a=PI*i/n,b=PI*(i+1)/n
         face(vault(a,front),vault(b,front),vault(b,D),vault(a,D),stone,(b-a)*r,L)
         face(vault(b,front),vault(a,front),[r*cos(a),7.226,front],[r*cos(b),7.226,front],pale,r*(b-a),2.381)
         if(!near)continue
         for(let j=0;j<3;j++){
            const z=front-j*L/3
            face(vault(a,z+.022,r-.049),vault(b,z+.022,r-.049),vault(b,z-.161,r-.049),vault(a,z-.161,r-.049),putty,.336,.183)
         }
      }
      B(0,7.959,-1.415,6.139,1.568,3.252,stone)
      B(0,8.814,.068,6.416,.204,.736,cream)
      B(0,8.932,.082,6.551,.112,.829,stone)
      B(0,5.53,D-.174,3.803,3.098,.314,stone)
      B(0,1.924,D-.203,3.674,4.239,.252,midnight)
      for(let s of S){
         B(s*2.406,.289,.234,1.329,.841,.309,darkStone)
         B(s*2.395,3.961,.267,1.307,6.569,.173,stone)
         B(s*1.796,Y*.5,.292,.174,Y,.174,putty)
         B(s*1.795,Y-.025,.331,.243,.241,.296,cream)
         B(s*3.032,4.691,.384,.126,8.091,.157,pale)
      }
      if(!near)return
      arc(0,Y,.398,r,r,.178,putty,22)
      arc(0,Y,.413,r+.04,r+.04,.077,cream,26)
      for(let i=0;i<4;i++){
         const x=-2.423+i*1.61
         B(x,8.974,.674,.129,.074,.746,bronze)
         B(x,9.051,.976,.25,.166,.196,ironwork,0,.419)
         B(x,9.024,.879,.204,.108,.038,alabaster,0,.419)
      }
   }
   function threshold(q){
      for(let j=0;j<3;j++){
         const z=-1.241-3.011*j
         lantern(0,4.349,z,Y+R0)
         for(let s of S)for(let i=0;i<9;i++){
            const path=f=>{
               const t=f*half/9
               return [s*1.65*cos(t),Y+1.642*sin(t),z+(s<0?1:-1)*1.446*cos(t)]
            }
            const a=path(i),b=path(i+1)
            R(...a,...b,.034,sable,5)
            R(a[0],a[1],2*z-a[2],b[0],b[1],2*z-b[2],.036,putty,5)
         }
      }
      B(0,3.041,D+.038,3.254,.117,.143,brass)
      B(0,4.098,D+.044,3.346,.148,.167,brass)
      B(0,.008,D+.941,2.796,.012,1.813,ironwork)
      for(let j=-1;j<=1;j++){
         const x=j*1.064
         B(x-.525,2.059,D+.057,.061,4.088,.161,bronzed)
         for(let row=0;row<2;row++){
            const y=row?3.583:1.471,h=row?.904:2.954
            glowWall(x,y,D-.049,.997,h-.074,j===0?0:3)
            P(x,y,D+.066,1.006,h,pane)
         }
         if(j!==0)continue
         for(let s of S){
            B(x+s*.081,1.301,D+.144,.039,1.25,.116,brass)
            B(x+s*.396,.123,D+.127,.757,.169,.072,bronze)
         }
      }
      B(1.593,2.03,D+.042,.083,4.033,.184,brass)
      streetLabel(q.number===11?33:34,0,3.526,D+.105,.736,.466)
   }
   function limestone(q){
      // A braided archivolt meets six month panels on each jamb.
      for(let j=0;j<39;j++){
         const a=PI*j/39,b=PI*(j+1)/39,r=R0+.078
         R((r-.043)*cos(a),Y+(r-.043)*sin(a),.435,
            (r+.051)*cos(b),Y+(r+.051)*sin(b),.433,.05,j%2?cream:stone,5)
      }
      for(let s of S){
         for(let j=0;j<21;j++)R(s*1.729,.627+.192*j,.418,s*1.819,.795+.192*j,.415,.047,j%2?putty:cream,5)
         for(let i=0;i<6;i++){
            const y=6.651-i*1.064,x=s*2.457
            B(x,y,.369,1.053,1.048,.072,putty)
            B(x,y-.476,.427,1.058,.067,.088,cream)
            B(x,y+.475,.421,1.066,.055,.094,stone)
            relief(s<0?i:i+6,x,y,.423,.964,1.008)
         }
      }
      relief(12,0,7.966,.292,5.78,1.338)
      B(0,7.254,.381,6.128,.121,.193,cream)
      B(0,8.683,.372,6.179,.116,.224,putty)
      for(let i=0;i<31;i++)B(-3.01+i*.2,8.777,.434,.136,.109,.131,pale)
   }
   function carving(){
      // One small page of original limestone reliefs for both portals.
      // Pairs of shallow figures occupy twin niches on each month.
      if(materials.salmon)return
      const stamps=[],cells=Array.from({length:12},(_,i)=>[i%6*84,floor(i/6)*112,84,112])
      cells.push([0,224,504,112])
      const map=k.tex(512,336,c=>{
         function panel(i){
            const [x,y,w,h]=cells[i],u=x+1,v=y+1
            const tile=stamps[i]=new T.PlaneGeometry()
            tile.attributes.uv.array.set([u/512,1-v/336,(x+w-1)/512,1-v/336,u/512,1-(y+h-1)/336,(x+w-1)/512,1-(y+h-1)/336])
            const grad=c.createLinearGradient(0,y,0,y+h)
            grad.addColorStop(0,'#c1ac92');grad.addColorStop(.093,'#f6ecda')
            grad.addColorStop(.751,'#cabbab');grad.addColorStop(1,'#ecdfca')
            c.fillStyle=grad;c.fillRect(x,y,w,h)
            c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         }
         function line(x,y,u,v,s,m){
            c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
            c.strokeStyle=m;c.lineWidth=s;c.stroke()
         }
         function raised(x,y,u,v,w){
            line(x+1.04,y+2,u+1.04,v+2,w+1.244,'#756858')
            line(x,y,u,v,w,'#d6c8b0')
            line(x-.934,y-1.884,u-.934,v-1.884,w*.478,'#f6eddd')
         }
         function worker(x,j,upper,t=1){
            const y=upper?27:29,a=(j%5-2)*1.21
            c.save();c.translate(x,y);c.scale(t,upper?1.216:1)
            const wall=c.createLinearGradient(-19,-20,14,61)
            wall.addColorStop(0,'#76664f');wall.addColorStop(.53,'#bea98f');wall.addColorStop(1,'#ac9d8b')
            c.beginPath();c.arc(0,-3,17,PI,tau);c.lineTo(17,48);c.lineTo(-17,48)
            c.closePath();c.fillStyle=wall;c.fill()
            c.strokeStyle='#9f8d76';c.lineWidth=2;c.stroke()
            c.lineCap='round'
            raised(-4,32,-9+a,53,8);raised(4,29,7-a,52,8)
            raised(-5,12,1+a,35,15);raised(6,13,2+a,34,12)
            raised(-1,-3,0,1,15);raised(-4,1,-3,4,4)
            raised(-8,-7,1,-12,5);raised(1,-12,8,-8,4)
            for(let v=-2;v<2;v++)raised(a+v*4,27,a+v*5,41,2.6)
            const y0=20+4*sin(3.1*j),q=j%3
            raised(-9,10,-13+a,y0,5)
            raised(-13+a,y0,3,24-q,5)
            raised(9,11,14,y0-3,5)
            raised(14,y0-3,11+a,1+5*q,4)
            if(q===0)raised(6,22,4,-6,2.7)
            else if(q===1)raised(-3,16,8,13,6)
            else raised(3,17,11,20,6)
            raised(-12,54,9,54,3.7)
            c.restore()
         }
         for(let i=0;i<12;i+=2)phases(function carvedMonths(){
            for(let j=i;j<i+2;j++){
               panel(j)
               worker(23,j,false);worker(61,j+2,false,-1)
               c.textAlign='center';c.textBaseline='middle';c.font='bold 13px Georgia'
               const name=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][j]
               c.fillStyle='#fff6de';c.fillText(name,42,98,78)
               c.fillStyle='#8f7963';c.fillText(name,42,96,78)
               c.restore()
            }
            k.raster?.(c)
         })
         for(let i=0;i<13;i+=4)phases(function frieze(){
            if(i===0)panel(12)
            else{c.save();c.translate(0,224)}
            for(let j=i;j<min(i+4,13);j++)worker(22+j*38.339,j,true,j%2?1:-1)
            c.restore();k.raster?.(c)
         })
      },true)
      let pending=true
      const discard=()=>{if(pending){pending=false;map.dispose();for(let s of stamps)s?.dispose()}}
      k.onStageCancel?.(discard)
      phases(function friezeReady(){
         if(materials.salmon)return discard()
         pending=false
         const art=new T.MeshStandardMaterial({map,roughness:.87})
         materials.salmon={art,stamps};k.prepare?.queueTexture?.(map)
      })
   }
   function relief(i,x,y,z,w,h){
      const {art,stamps}=materials.salmon
      k.add(stamps[i],art,M.makeScale(w,h,1).setPosition(x,y,z))
   }
   function lowerShell(){
      const roof=base+20,top=base+60.9
      cap(ring.slice().reverse(),roof,granite)
      for(let i=0;i<ring.length;i++){
         const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
         if(v>59.8&&z>59.8||v<.21&&z<.21)continue
         wall(u,base-2.163,v,x,roof,z,darkStone)
      }
      // Carry the paired windows up to the first shoulder of the south
      // elevation. The east end steps back above the fifth storey.
      function run(left,right,y,Y,bays,rows){
         const z=60.208
         face([left,y,z],[right,y,z],[right,Y,z],[left,Y,z],panel,bays,rows,0,.321,.357)
         if(!near)return
         const w=(right-left)/bays
         for(let i=0;i<bays;i++){
            const x=left+(i+.5)*w
            B(x,(Y+y)*.5,z+.044,.331,Y-y,.168,putty)
            for(let s of S)B(x+s*(w*.5-.34),(Y+y)*.5,z+.066,.658,Y-y,.177,buff)
         }
         B((left+right)*.5,Y-.074,z+.023,right-left,.158,.395,stone)
      }
      run(-447.9,-389,stoneTop,roof,11,2)
      run(-447.9,-390.1,roof,top,11,11)
      const {x,z,ry,left,right}=salmonPortals[1]
      G(x,stoneTop,z,ry,()=>{
         face([left,0,0],[right,0,0],[right,roof-stoneTop,0],[left,roof-stoneTop,0],panel,9,2,0,.346,.291)
         if(near)for(let i=1;i<9;i++)B(left+(right-left)*i/9,(roof-stoneTop)*.5,.066,.794,roof-stoneTop,.205,buff)
      })
   }
   function center(q){
      const H=stoneTop-q.y,office=q.number===11
      // A continuous stone frame wraps both of the side recesses.
      B(0,(H+8.876)*.5,-.509,16.023,H-8.832,1.014,chocolate)
      for(let s of S){
         const x=s*4.748,z=office?-1.359:-.094
         B(s*7.197,H*.5-.421,-.972,1.632,H+.882,2.039,chocolate)
         B(x,6.911,-.596,3.331,4.296,1.193,chocolate)
         B(x,5.147,-.153,3.262,1.119,.321,bronze)
         B(x,4.741,-.963,3.234,.208,2.152,putty)
         B(x,2.043,z-1.428,3.142,5.707,.304,midnight)
         if(office)B(x,-.125,-.653,3.289,.25,1.467,darkStone)
         B(x,6.653,.007,2.992,2.019,.104,glassInk)
         P(x,6.683,.104,2.836,1.947,pane)
         P(x,2.272,z,3.137,4.504,pane)
         if(!near)continue
         B(x,2.334,z-.131,3.17,.067,.203,bronze)
         B(x,7.712,.062,3.023,.151,.215,bronze)
         B(x,5.686,.071,3.068,.149,.193,bronze)
         for(let j of S)B(x+j*1.453,2.267,z-.031,.067,4.604,.159,brass)
         glowWall(x,2.582,z-1.207,2.982,4.147,s<0?3:0)
         glowWall(x,6.67,.071,2.947,1.934,3)
         streetLabel(office?33:34,x,5.137,.053,.753,.428)
         lantern(x,3.817,z+.377,4.629,.656)
         B(s*7.223,5.382,.127,.096,1.511,.164,brass)
         lantern(s*7.223,5.252,.233,6.056,.824)
         if(office)for(let i=0;i<3;i++){
            const u=x-.903+i*.929
            B(u,.599,z-.616,.783,1.244,.449,sable)
            B(u,1.241,z-.617,.828,.109,.458,putty)
            B(u,1.574,z-.567,.182,.563,.241,bronze)
         }
      }
      for(let i=-1;i<=1;i++)officeLight(i*4.934,H-2.063,3.833,1.833)
   }
   function officeLight(x,y,w,h){
      B(x,y,.009,w,h,.109,glassInk)
      P(x,y,.082,w-.083,h-.074,pane)
      if(!near)return
      B(x,y-h*.5,.073,w+.107,.092,.193,putty)
      for(let j of S)B(x+j*w*.279,y,.11,.053,h,.091,bronze)
      B(x,y+.548,.137,w,.054,.097,bronze)
      B(x,y+.621,.048,w*.389,.071,.061,alabaster)
   }
   function side(q,s){
      const front=q.number===11,L=s>0?8.01:q.left,U=s>0?q.right:-8.01,
         n=front?4:3,w=(U-L)/n,H=stoneTop-q.y,m=(L+U)*.5
      B(m,(H+8.327)*.5,-.664,U-L,H-8.12,1.279,pale)
      B(m,8.423,.014,U-L,.256,.362,stone)
      B(m,H-.126,.103,U-L-.064,.222,.488,putty)
      for(let j=0;j<n;j++){
         const x=L+(j+.5)*w
         officeLight(x,H-2.147,w*.671,1.981)
         B(x,7.017,-.236,w,2.731,.222,midnight)
         B(x,4.765,-.101,w,1.615,.229,ironwork)
         for(let i=-1;i<=1;i++){
            const u=x+w*i/3
            B(u-w/6,6.959,.008,.058,2.731,.128,bronze)
            if(near){
               B(u,7.638,-.089,w/3-.143,1.081,.049,j%2?0x88827a:0x74695c)
               P(u,6.987,.054,w/3-.029,2.531,pane)
            }
         }
         B(x,5.547,.033,w,.141,.279,bronze)
         B(x,6.679,.071,w,.075,.103,ironwork)
         B(x,3.941,.027,w-.033,.197,.169,ironwork)
         B(L+j*w,4.214,-.306,.309,9.837,.926,bronze)
         if(!near)continue
         for(let i=0;i<24;i++)B(x+w*((i+.5)/24-.5),4.709,.038,.059,1.298,.099,gun)
         for(let i=0;i<9;i++)B(x+w*((i+.5)/9-.5),H-.328,.211,.212,.299,.307,cream)
         R(x,8.676,.15,x,8.778,.98,.047,ironwork,5)
         B(x,8.742,1.026,.262,.201,.186,metal,0,-.237)
      }
      if(front)return
      // 43rd Street returns are partly screened by deep grilles.
      const d=s>0?0:n-1
      for(let i=0;i<n;i++){
         const x=L+(i+.5)*w
         B(x,1.933,-.292,w,4.176,.268,ironwork)
         B(x-w*.5,.39,-.232,.456,.981,.829,darkStone)
         B(x,3.584,-.127,w-.274,.697,.204,metal)
         if(!near)continue
         if(i===d){
            for(let j=0;j<14;j++)B(x,.173+.219*j,-.109,w-.449,.191,.131,gun)
         }else{
            for(let j=-1;j<=1;j++){
               const u=x+j*w/3
               glowWall(u,1.71,-.123,w/3-.162,2.909,3)
               P(u,1.69,-.043,w/3-.122,2.903,pane)
               B(u-w/6,1.626,.001,.077,3.234,.179,brass)
            }
            B(x,.162,-.061,w-.273,.593,.369,darkStone)
            B(x,2.465,.037,w-.155,.091,.149,bronze)
            for(let s of S)B(x+s*.126,1.191,.101,.051,1.154,.108,brass)
         }
      }
   }
   function retail(L,R,id){
      const w=R-L,x=(L+R)*.5,pura=id===37,bank=id===35,n=w>7?6:3,
         door=bank?4:pura?0:id===36?1:0,v=w/n
      G(x,0,0,0,()=>{
         B(0,1.523,-3.331,w,5.519,.272,ironwork)
         B(0,-.179,-1.651,w,.356,3.295,darkStone)
         B(0,3.391,-.832,w,1.202,1.752,midnight)
         for(let s of S)B(s*(w*.5-.063),1.399,-1.569,.144,3.673,3.127,bronze)
         for(let i=0;i<n;i++){
            const x=(i+.5-n*.5)*v
            B(x-v*.5,1.516,-.048,.067,3.071,.159,bronze)
            P(x,1.465,-.016,v-.062,2.935,pane)
            if(!near)continue
            glowWall(x,1.471,-3.169,v-.089,2.991,bank?0:pura?1:3)
            if(i===door){
               B(x,1.001,-.009,.046,2.133,.151,midnight)
               B(x,2.118,-.014,v,.096,.174,bronze)
               for(let s of S)B(x+s*.097,1.029,.083,.028,.661,.099,brass)
            }else{
               B(x,.091,-.047,v,.197,.164,bronze)
               if(bank){
                  B(x,.728,-1.824,v*.74,1.461,.563,slates)
                  B(x,.974,-1.524,.789,.532,.121,smoke)
               }else{
                  B(x,.892,-.761,v,.104,.668,pura?alabaster:wood)
                  B(x,.418,-.748,.071,.872,.079,bronzed)
                  B(x,.689,-1.37,.471,.082,.369,cream)
                  B(x,.329,-1.371,.063,.628,.071,bronze)
               }
            }
            B(x,2.769,-1.152,.064,.496,.064,bronze)
            B(x,2.392,-1.152,pura?.412:.252,.226,.261,pura?cream:bronzed)
            glowWall(x,2.254,-1.152,.26,.232,1,0,half)
         }
         if(!near)return
         streetLabel(id,bank?2.394:id===36?-2.488:0,3.432,.062,
            bank?3.777:pura?3.369:id===38?4.339:3.047,.729)
         glowWall(0,2.892,-2.311,w-.291,1.463,0,0,half)
      })
   }
   function flags(){
      for(let s of S){
         const x=7.514*s
         R(x,8.472,.113,x,13.736,2.555,.039,bronze,6)
         for(let i=0;i<13;i++){
            const y=11.867-i*.194,z=1.772
            const lift=(u,v,t)=>[x+s*(.084+.181*sin(t*5.634+(i*.194-u)*.856)),y+u+v*t,z+t*1.806]
            for(let j=0;j<6;j++){
               const a=j/6,b=(j+1)/6,f=(s>0?i===0||i===12?bronze2:0x202c48:i%2?alabaster:0x923131)
               const m=s<0&&i<7&&j<3?0x29374d:f
               const p=lift(0,.712,a),q=lift(.201,.712,a),r=lift(.201,.712,b),t=lift(0,.712,b)
               face(p,q,r,t,m)
               face(t,r,q,p,m)
            }
         }
      }
   }
   const buff=k.finish('buffbrick'),metal=ironwork
   if(near)phases(carving)
   phases(lowerShell)
   for(const q of salmonPortals)G(q.x,q.y,q.z,q.ry,()=>{
      phases(function keystone(){vestibule(q)},function brownStone(){center(q)},
         function eastBays(){side(q,1)},function westBays(){side(q,-1)})
      if(near)phases(function pendantLights(){threshold(q)},function twelveMonths(){limestone(q)})
      if(q.number!==11)return
      if(near)phases(flags)
      phases(function coffeeWest(){retail(q.left,-18.423,37)},
         function bankOffice(){retail(-18.423,-8.01,35)},
         function pret(){retail(8.01,13.536,38)},function salads(){retail(13.536,19.062,39)},
         function bowls(){retail(19.062,q.right,36)})
   })
 }
 // Bush Tower. The 41st Street wing is only ten stories. Its exposed
 // east wall and the shaft’s light court become visible above the Cubes.
 function bush(){
   const west=-743.332,east=-728.399,north=91.345,back=118.957,south=150.753,
     center=(west+east)*.5,breadth=east-west,depth=back-north,mid=(north+back)*.5,
     base=grade(center,north),wing=36.872,ridge=45.293,shoulder=92.757,
     oct=118.409,top=128.912,frontH=15.942
   const buff=k.finish('buffbrick'),brown=0x907963,lime=0xc1ada0,stoneBand=0xa28e7b,
     black=0x241f1d,sash=0x514539,frost=0xc6b9ac,verdigris=0x537268
   const wingLeft=-758.575,wingMid=(wingLeft+east)*.5,wingW=east-wingLeft
   function label(id,x,y,z,w,h){
     if(!near)return
     const {art,stamp}=materials.bush
     k.add(stamp[id],art,M.makeScale(w,h,1).setPosition(x,y,z))
   }
   function plaques(){
     if(materials.bush)return
     const stamp={}
     const texture=k.tex(512,256,c=>{
       c.textAlign='center';c.textBaseline='middle'
       const list=['130  WEST  42ND','B U S H   T O W E R','wework','NEBULA','135 WEST 41','141','130','135']
       for(let i=0;i<8;i++){
         const q=stamp[i]=new T.PlaneGeometry(),uv=q.attributes.uv
         const x=(i%2)*256,y=floor(i/2)*64
         for(let j=0;j<4;j++)uv.setXY(j,(x+1+uv.getX(j)*254)/512,1-(y+1+(1-uv.getY(j))*62)/256)
         c.fillStyle=i===3?'#f3dfc5':'#ffefd3'
         c.font='bold '+(i>4?52:40)+'px '+(i===0||i===2?'Georgia':'Arial')
         c.fillText(list[i],x+128,y+34,i>4?135:243)
       }
     },true)
     const art=new T.MeshBasicMaterial({map:texture,alphaTest:.411})
     art.userData.noShadow=true
     materials.bush={art,stamp}
   }
   function pier(u,width,y,Y,projection,mat=lime){
      B(u,(y+Y)*.5,projection*.5,width,Y-y,projection,mat)
      if(near&&width>.186)B(u-width*.341,(y+Y)*.5,projection+.012,width*.153,Y-y,.044,frost)
   }
   function panes(x,y,Y,w,cols,rows,z=.043){
     face([x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,Y,z],[x-w*.5,Y,z],panel,cols,rows,1,.447,.474)
     if(!near)return
     const h=(Y-y)/rows
     for(let i=0;i<rows;i++){
       const level=y+(i+.096)*h
       P(x,level,z+.021,w-.009,.177*h,sash)
       if(fine&&i%3!==1)P(x,level+.134*h,z+.028,w-.023,.047*h,brown)
     }
   }
   function parapet(x,y,width,high=1.226,n=8){
     B(x,y,.069,width-.114,high,.236,stoneBand)
     B(x,y+high*.563,.145,width+.035,.181,.473,brown)
     B(x,y-high*.56,.126,width+.027,.141,.355,lime)
     if(!near)return
     for(let i=0;i<n;i++){
        const u=x+((i+.5)/n-.5)*width
        P(u,y,.198,width*.759/n,high*.853,brown)
        B(u-width*.413/n,y,.223,.096,high,.107,frost)
        if(fine){
           P(u,y+.081,.217,width*.405/n,high*.584,lime)
           P(u,y-.262,.212,width*.237/n,high*.174,lime)
        }
     }
   }
   function fenestration(w,y,Y,n,detailed=true){
     B(0,(y+Y)*.5,-.167,w,Y-y,.311,buff)
     const pitch=(w-1.362)/7
     for(let j=0;j<3;j++){
       const u=(j-1)*pitch*2.492,width=pitch*(j===1?2.886:1.886)
       panes(u,y+.017,Y-.162,width,j===1?3:2,n)
     }
     if(far)return
     for(let j=0;j<=7;j++){
       const u=(j-3.5)*pitch,principal=[0,2,5,7].includes(j)
       pier(u,principal?.381:.216,y-.046,Y,principal?.372:.233,principal?lime:stoneBand)
       if(!near||!detailed)continue
       B(u,Y+.284,.256,principal?.485:.259,.657,.464,brown)
       B(u,Y+.641,.268,principal?.313:.181,.31,.366,cream)
       if(fine&&principal){
         colm(u,.253,Y+.778,Y+1.254,.118,verdigris,6)
         B(u,Y+.897,.292,.292,.442,.289,lime,PI*.25)
       }
     }
     if(!near)return
     for(let i=0;i<7;i++){
       const u=(i-3)*pitch
       P(u,Y-.431,.155,pitch*.756,.492,stoneBand)
       if(fine)arc(u,Y-.968,.205,pitch*.367,.411,.073,lime,6)
     }
   }
   function curtainReturn(side){
     // Clay brick ribs on each side of the recessed east light court.
     // Recesses are kept dark behind a few steel cross ties.
     const x=side>0?east:west
     G(x,base,mid,side*half,()=>{
       const m=side>0?2.724:0,high=shoulder-9.092
       for(let t of S){
         const width=depth*.5-m,u=t*(m+width*.5)
         B(u,shoulder*.5-.612,-.182,width,shoulder+1.216,.344,buff)
         for(let j=0;j<5;j++){
           const a=t*(m+.56+j*(width-1.12)/4)
           P(a,shoulder*.5,.026,.418,shoulder-.15,brown)
           P(a+.227,shoulder*.5,.034,.128,shoulder-.15,lime)
           if(near)B(a-.185,shoulder*.5,.049,.084,shoulder-.18,.106,stoneBand)
         }
         if(!far){
           const q=t*(depth*.5-2.021)
           panes(q,frontH,high,2.809,2,16,.132)
           for(let k of [-1,0,1])pier(q+k*1.412,k?.163:.193,frontH,high,.161,stoneBand)
           panes(q,high+1.09,shoulder-.465,2.781,2,2,.137)
         }
       }
       if(m){
          B(0,shoulder*.5,-3.968,m*2,shoulder,.248,black)
          panes(0,wing,high,4.694,3,11,-3.809)
          for(let t of S){
            B(t*(m+.08),shoulder*.5,-1.918,.224,shoulder,3.925,stoneBand)
            B(t*m,high*.5,.052,.241,high,.249,lime)
          }
          if(!far){
            arc(0,high-1.324,.184,m-.131,1.163,.21,lime,12)
            for(let j=0;j<10;j++)B(0,wing+3.779+j*4.162,-1.26,m*2,.231,2.149,sash)
          }
          panes(0,high+.346,shoulder-.852,m*1.972,3,2)
       }
       parapet(0,high+.617,depth,1.113,16)
       parapet(0,shoulder-.635,depth,1.027,16)
     })
   }
   function lowerBody(){
      G(center,base,north,PI,()=>{
        fenestration(breadth,frontH,shoulder,18)
        parapet(0,shoulder-9.039,breadth,1.068,12)
      })
      G(center,base,back,0,()=>{
        fenestration(breadth,wing-.068,shoulder,14)
        parapet(0,shoulder-9.067,breadth,1.085,12)
      })
      const plan=[[west,north],[west,back],[east,back],[east,mid+2.738],[east-3.884,mid+2.738],
        [east-3.884,mid-2.738],[east,mid-2.738],[east,north]]
      cap(plan,base+shoulder-.06,rock)
      if(!far)for(let t of S)G(center+t*6.61,base,mid,0,()=>{
         for(let d of S){
           const z=d*12.53
           colm(0,z,shoulder-.084,shoulder+1.934,.424,verdigris,7)
           colm(0,z,shoulder+.083,shoulder+1.216,.496,lime,7)
           colm(0,z,shoulder+1.917,shoulder+2.603,.183,verdigris,5)
         }
      })
   }
   function octagon(y,Y,w,l,cut,lantern){
     const a=w/2,d=l/2
     const points=[[-a,-d+cut],[-a,d-cut],[-a+cut,d],[a-cut,d],
       [a,d-cut],[a,-d+cut],[a-cut,-d],[-a+cut,-d]].map(([x,z])=>[center+x,mid+z])
     cap(points,base+Y-.032,granite)
     for(let i=0;i<8;i++)edge(points[i],points[(i+1)%8],width=>{
        const h=Y-y,H=base+y
        B(0,H+h*.5,-.189,width,h,.342,buff)
        if(i%2){
          panes(0,H+.228,H+h-.548,width-.47,2,lantern?2:6)
          if(!far)pier(0,.15,H,H+h,.151)
        }else if(i%4===2){
          const n=lantern?4:5
          panes(0,H+.188,H+h-.876,width-.742,n,lantern?2:6)
          if(!far)for(let j=0;j<=n;j++)pier((j/n-.5)*(width-.511),.171,H-.074,H+h-.127,.161)
        }else{
          const n=round(width/2.451)
          for(let j=0;j<n;j++){
             const u=((j+.5)/n-.5)*width
             if(!lantern&&abs(u)<2.233)continue
             pier(u,.138,H,H+h,.123)
          }
          if(lantern){
            panes(0,H+.502,H+h-2.369,width-.662,n,1)
            if(!far)for(let j=0;j<n;j++)arc(((j+.5)/n-.5)*width,H+h-2.571,.209,.866,1.021,.174,lime,7)
          }else{
            B(0,H+h*.464,.024,4.594,h*.933,.138,black)
            panes(0,H+.148,H+h-2.699,4.103,3,6,.127)
            for(let t of S)pier(t*2.291,.206,H,H+h-2.064,.216,lime)
            if(!far)arc(0,H+h-2.229,.209,2.278,1.733,.205,lime,13)
          }
        }
        if(far)return
        B(0,H+h-.083,.143,width+.021,.386,.328,stoneBand)
        if(!near)return
        if(lantern)for(let j=0;j<round(width/1.19);j++){
           const u=(j+.5-round(width/1.19)*.5)*width/round(width/1.19)
           B(u,H+h+.023,.163,.104,.791,.149,lime)
        }
     })
   }
   function wingEast(){
     const start=back+.009,length=south-start
     G(east,base,(start+south)*.5,half,()=>{
       B(0,wing*.5-1.224,-.233,length,wing+2.497,.441,buff)
       const Y=wing-5.289
       if(far)return
       for(let j=0;j<8;j++){
          const u=(j-3.5)*length/8
          const w=[2.319,1.712,1.327,1.611,2.137,1.727,1.859,2.028][j]
          pier(u-1.867,.196,7.413,wing,.156,stoneBand)
          panes(u,10.321,Y-.392,w,1,5)
          if(j%3!==1)panes(u,Y+1.007,wing-.812,w+.121,1,1)
       }
       parapet(0,Y,length,1.254,22)
     })
   }
   function wingSouth(){
      const start=back+.021,w=wingW*.5
      const p=[[west,start],[west,123.516],[-755.738,123.532],[-755.734,133.336],
        [wingLeft,133.34],[wingLeft,south],[east,south],[east,start]]
      cap(p,base+wing-.021,rock)
      for(let j=0;j<5;j++){
         const [x,z]=p[j],[u,v]=p[j+1]
         wall(x,base-.374,z,u,base+wing,v,buff)
      }
      for(let s of S)G(wingMid+s*w*.5,base,south,0,()=>{
         fenestration(w-.033,frontH,wing,5)
         parapet(0,frontH+.376,w-.095,1.234,13)
      })
      G(wingMid,base,132.14,0,()=>{
        B(3.799,wing-.384,-8.861,14.954,.713,8.287,granite)
        B(1.157,wing+1.779,6.184,26.211,3.779,19.694,buff)
        B(1.157,wing+3.612,6.184,26.436,.27,19.958,granite)
        B(.649,wing+5.99,7.293,23.211,4.636,14.791,buff)
        B(.649,ridge-.119,7.293,23.548,.237,15.11,slates)
        if(far)return
        panes(1.157,wing+.112,wing+3.593,25.962,13,1,16.084)
        panes(.649,wing+3.783,ridge-.456,22.727,11,1,14.752)
        G(14.272,0,6.184,half,()=>panes(0,wing+.051,wing+3.466,19.417,11,1,.073))
        G(12.269,0,7.293,half,()=>panes(0,wing+3.927,ridge-.526,14.672,9,1,.058))
        if(!near)return
        for(let i=-1;i<=1;i++){
           B(-3.749+i*4.183,ridge+.859,6.317,2.78,1.967,6.773,silver)
           for(let j of S)colm(-3.749+i*4.183,6.317+j*1.511,ridge+1.847,ridge+2.045,1.167,gun,10)
        }
      })
   }
   function archHead(u,h,r,rise,depth,metal){
      for(let t of S){
        const pt=(i,a)=>[u+t*(1-i/6)*(r+a),h+rise*(i/6)**.59+a,depth]
        for(let j=0;j<6;j++){
          const a=pt(j,0),b=pt(j+1,0)
          R(...a,...b,.074,metal,5)
          if(fine)R(...pt(j,.141),...pt(j+1,.141),.043,brown,5)
        }
      }
   }
   function mainStore(northFace,side){
      const frontWidth=northFace?breadth:wingW*.5,trim=frontWidth*.5-.399
      B(0,frontH*.5-.621,-1.861,northFace?frontWidth:frontWidth-.057,frontH+1.236,3.718,buff)
      if(far)return
      const bay=frontWidth*.302
      for(let i=-1;i<=1;i++){
        const u=bay*i,width=i?bay-.713:bay-.352
        const door=northFace?i===1:side<0?i===0:i===-1
        B(u,4.197,.052,width,9.416,.142,black)
        panes(u,9.167,frontH-.534,width,i?2:3,2,.164)
        if(!near)continue
        const slip=northFace?.11:-.14
        G(u,slip,0,0,()=>{
           if(door){
             const id=northFace?6:side<0?5:7
             B(0,4.707,.106,width,8.951,.225,northFace?0xd1a25c:0x3b5260)
             for(let s of S){
               const x=s*width*.239
               B(x,1.849,.196,width*.44,3.772,.16,gun)
               P(x,1.867,.296,width*.396,3.571,pane)
               B(s*.158,1.488,.424,.061,1.27,.115,bronze2)
               B(x,.086,.324,width*.423,.169,.092,bronze)
             }
             B(0,3.858,.676,width+.477,.402,1.736,ink)
             B(0,3.61,.616,width+.299,.087,1.717,bronze)
             B(0,3.538,.564,width+.271,.039,1.44,0xffefc2)
             label(id,0,3.862,1.565,width*.827,.392)
             P(0,6.247,.272,width,4.27,pane)
             label(northFace?0:side<0?2:4,0,4.724,.289,width-.109,.633)
           }else{
             // Inlaid glass and brass, leaving the retail displays free of
             // a tenant where the published elevations have changed.
             B(0,2.109,.154,width,4.492,.121,iron)
             P(0,2.093,.221,width-.151,4.312,pane)
             B(0,4.313,.211,width,.235,.14,bronze)
             P(0,6.419,.216,width-.036,3.982,pane)
             for(let t of [-1,0,1])B(t*width*.232,2.114,.216,.066,4.165,.158,sash)
             if(!northFace&&side>0&&i===0){
                B(0,3.877,.254,width,.847,.177,black)
                label(3,0,3.879,.369,width-.154,.799)
             }
           }
           if(northFace){
             archHead(0,8.36,width*.5,.677,.291,brown)
             B(0,9.328,.147,width,.722,.24,lime)
           }
        })
      }
      for(let x of [-trim,-bay*.527,bay*.527,trim]){
        const a=abs(x)>bay
        B(x,7.619,.157,a?.707:.567,16.738,.417,near?pale:stoneBand)
        if(near){
          B(x,.384,.223,a?.761:.604,1.197,.555,stoneBand)
          B(x,4.508,.353,.131,7.176,.112,brown)
          B(x,8.789,.347,a?.747:.577,.309,.336,lime)
          B(x,15.11,.383,.378,1.615,.279,stoneBand)
        }
      }
      parapet(0,frontH-.167,frontWidth-.041,1.016,14)
      if(!near)return
      if(northFace){
        for(let j=-15;j<=15;j++){
           const u=.432*j
           B(u,9.67,.227,.111,1.098,.146,frost)
        }
        B(0,9.778,.374,4.472,.614,.177,bronze)
        label(1,0,9.769,.479,4.115,.511)
        B(0,10.321,.305,.599,.612,.404,cream)
      }else if(side<0){
        archHead(0,5.033,1.386,1.624,.381,stoneBand)
        for(let t of S)B(t*1.441,2.663,.352,.138,5.046,.208,stoneBand)
      }
   }
   if(near&&!materials.bush)phases(plaques)
   phases(lowerBody,function eastCourt(){curtainReturn(1)},function westRibs(){curtainReturn(-1)},
     function lanterns(){octagon(shoulder,oct,breadth-.266,depth-.748,2.621,false)},
     function roofPavilion(){octagon(oct,top,breadth-1.869,depth-3.044,2.275,true)},
     wingEast,wingSouth,function mainPortal(){
       G(center,base,north,PI,()=>mainStore(true,0))
     },function southernPortals(){
       for(let t of S)G(wingMid+t*wingW*.25,base,south,0,()=>mainStore(false,t))
     })
 }
 function publicSteps(){
   const {w,e,n,s,mid,opening,seat,front,back,north,south,floor:lo,half:width,gate,stair}=ap
   const upper=(x,z)=>apDeck(k,x,z),graphite=0x3c4243,pewter=0x4b5153,iron=0x282f32,
      brass=0xbfa069,warm=0xffdba1,limestone=0xd9d2c3,cream=0xeadfcc,
      marble=k.finish('ashlar'),darkTile=k.finish('bluestone'),glass=k.finish('shopglass'),
      glow=materials.sixthGlow||=new T.MeshBasicMaterial({color:0xfff8df,toneMapped:false})
   const label=near?sixthLetters(k):()=>{},rise=z=>upper(e,z)-lo
   const below=(x,z)=>[x,lo,z],above=(x,z)=>[x,upper(x,z),z]
   function court(){
      const width=stair-w
      face(below(w,s),below(stair,s),below(stair,n),below(w,n),marble,width,s-n)
      face(below(stair,mid+opening),below(gate,mid+opening),below(gate,mid-opening),below(stair,mid-opening),marble,gate-stair,opening*2)
      if(far)return
      if(near){
         for(let j=1;j<18;j++)P(w+width*.5,lo+.014,n+j*(s-n)/18,width,.023,0x9e9588,0,-half)
         for(let j=1;j<12;j++)P(w+j*width/12,lo+.016,mid,.018,s-n,0xaaa494,0,-half)
         // Expansion strips angle inwards from the paired flights.
         for(let d of S){
            R(stair-.001,lo+.012,mid+d*opening,stair-4.84,lo+.012,mid,.019,0x736b5e,5)
            R(stair-4.84,lo+.012,mid,stair-9.084,lo+.012,mid+d*opening,.018,0x80776a,5)
         }
      }
   }
   function paving(){
      function slab(l,r,n,s,m,h){
         const du=(r-l)/m,dv=(s-n)/h
         for(let i=0;i<m;i++)for(let j=0;j<h;j++){
            const x=l+i*du,z=n+j*dv
            face(above(x,z+dv),above(x+du,z+dv),above(x+du,z),above(x,z),darkTile,du,dv)
         }
      }
      slab(front,w,n,s,4,18)
      slab(e,back,n,s,3,18)
      slab(front,back,north,n,21,11)
      slab(front,back,s,south,21,13)
      slab(ap.west,front,north,-464.258,9,10)
      slab(ap.west,front,-430.154,south,9,11)
   }
   // Generate all three rising edges from the same height used by the
   // walker. A continuous reveal and a tilted railing enclose the cut.
   function parapets(){
      function run(x,z,X,Z,N){
         const length=hypot(X-x,Z-z),dx=(X-x)/length,dz=(Z-z)/length
         const u=(X-x)/N,v=(Z-z)/N
         for(let i=0;i<N;i++){
            const a=x+i*u,b=z+i*v,c=a+u,d=b+v
            const U=upper(a,b),V=upper(c,d)
            const panel=(y,Y,h,H,mat,ds)=>face([a+dz*ds,y,b-dx*ds],[c+dz*ds,Y,d-dx*ds],
               [c+dz*ds,H,d-dx*ds],[a+dz*ds,h,b-dx*ds],mat,length/N,.351)
            panel(lo-.041,lo-.041,U+.087,V+.087,graphite,.022)
            panel(U-.225,V-.225,U+.115,V+.115,pewter,-.047)
            if(far)continue
            panel(U-.351,V-.351,U-.249,V-.249,warm,-.064)
            const y=U+.097,Y=V+.097
            R(a,y,b,c,Y,d,.073,iron,6)
            R(a,U+1.234,b,c,V+1.234,d,.048,brass,7)
            if(!near){
               R(a,U+.104,b,a,U+1.231,b,.037,iron,5)
               continue
            }
            for(let j=0;j<4;j++){
               const p=j/4,q=(j+1)/4
               const x=a+u*p,z=b+v*p,X=a+u*q,Z=b+v*q
               const h=U+p*(V-U),H=U+q*(V-U)
               R(x,h+.145,z,X,H+1.218,Z,.018,iron,4)
               R(x,h+1.221,z,X,H+.151,Z,.018,iron,4)
            }
         }
      }
      // Traversal gives faces pointing into the lower terrace.
      phases(function northParapet(){run(w,n,e,n,22)},
         function westParapet(){run(w,s,w,n,22)},
         function southParapet(){run(e,s,w,s,22)})
   }
   function shop(a,b,theta,W,adjoining){
      const H=adjoining?3.244:3.281
      G(a,lo,b,theta,()=>{
         B(0,H+.076,.102,W,.208,.297,graphite)
         B(0,H-.11,.117,W-.116,.186,.331,brass)
         B(0,H-.225,.157,W-.209,.063,.309,glow)
         B(0,H*.5,.077,W-.057,H,.215,0x5a4b41)
         const N=adjoining?7:11,d=W/N
         for(let j=0;j<N;j++){
            const X=(j+.5-.5*N)*d
            const door=j===floor(N/2),active=door||adjoining&&j===N-2
            const h=H-.213
            if(near){
               B(X,1.435,.197,d-.117,2.873,.077,active?0x69523e:0x988a7a)
               if(active){
                  P(X,1.629,.254,d-.149,2.473,0x756049)
                  for(let t of S){
                     B(X+t*.217,1.355,.367,.047,.833,.075,brass)
                     B(X+t*d*.296,1.593,.271,d*.213,2.297,.047,0x503c29)
                  }
               }else{
                  const tone=[0xaa9977,0x666057,0x46372b,0xae7747][j%4]
                  P(X,1.471,.254,d-.183,2.791,tone)
                  const i=(j+1)%3
                  for(let t=0;t<3;t++){
                     const Y=.842+.489*t
                     P(X+.117*sin(t),Y,.281,d*(.351+.231*cos(j+t)),.069,cream,0,0,.578*(i-1))
                  }
               }
               P(X,1.463,.321,d-.042,2.912,glass)
               B(X,.077,.345,d,.212,.141,iron)
            }
            B(X-d*.5,h*.5,.267,.081,h,.186,brass)
         }
         for(let s of S)B(s*(W*.5-.073),1.498,.258,.16,3.034,.375,iron)
      })
   }
   function stores(){
      shop(w,mid,half,s-n-.548,false)
      shop((stair+w)*.5,n,0,stair-w-.375,true)
      shop((stair+w)*.5,s,PI,stair-w-.375,true)
      G(gate,lo,mid,-half,()=>{
         B(0,1.754,-.062,opening*2,3.63,.253,0x67503e)
         B(0,3.078,.071,opening*2-.066,.232,.34,brass)
         B(0,2.921,.137,opening*2-.189,.068,.442,glow)
         for(let i=-2;i<=2;i++){
            const X=i*1.23
            B(X,1.489,.125,1.221,2.897,.097,0x67573d)
            P(X,1.354,.208,1.127,2.512,i%2?0x413328:0x4f4934)
            P(X,1.436,.227,1.122,2.703,glass)
            B(X-.57,1.491,.193,.091,2.846,.173,brass)
            B(X+.412,1.255,.271,.052,.76,.101,brass)
         }
      })
   }
   function flight(side){
      const a=mid+seat*side,b=mid+width*side,rail=mid+10.397*side
      // Follow the compound slope of the upper apron on each side
      // of the handrail. A single plane here left a lip at the top.
      for(let [z,Z]of [[min(a,b),rail],[rail,max(a,b)]]){
         const u=rise(z)/30,v=rise(Z)/30
         const p=(x,j)=>[x,lo+j*u,z],q=(x,j)=>[x,lo+j*v,Z]
         for(let j=0;j<30;j++){
            const x=stairDistance(j),X=stairDistance(j+1)
            const h=j+1,C=p(x,h),D=q(x,h)
            face(p(x,j),q(x,j),D,C,marble,Z-z,.181)
            face(D,q(X,h),p(X,h),C,marble,X-x,Z-z)
            if(near){
               const y=C[1]+.012,Y=D[1]+.012
               face([x+.017,Y,Z],[x+.054,Y,Z],[x+.054,y,z],[x+.017,y,z],0x716e68)
            }
         }
      }
      if(far)return
      for(let x of [7.021,10.316,10.482,13.801]){
         const v=mid+x*side
         const h=j=>lo+rise(v)*j/30
         const level=h(0)+.973,bridge=h(19)+.973,last=h(30)+.973
         const first=stairDistance(0),cross=stairDistance(18),next=stairDistance(19),end=stairDistance(29)
         R(first-.06,level,v,cross,bridge,v,.029,iron,7)
         R(cross,bridge,v,next,bridge,v,.029,iron,7)
         R(next,bridge,v,end,last,v,.029,iron,7)
         R(end,last,v,end+.327,last,v,.029,iron,7)
         for(let j of [0,4,9,13,18,19,24,29]){
            const u=stairDistance(j)
            const top=j<=18?level+(bridge-level)*j/18:bridge+(last-bridge)*(j-19)/10
            R(u+.026,h(j+1)-.041,v,u+.026,top+.003,v,.026,iron,6)
         }
      }
   }
   function seating(){
      const top=(z,j)=>lo+rise(z)*j/10
      function bench(z,Z,x,X,j){
         const a=top(z,j),b=top(Z,j),c=top(z,j+1),d=top(Z,j+1)
         face([x,a,z],[x,b,Z],[x,d,Z],[x,c,z],marble,Z-z,c-a)
         face([x,d,Z],[X,d,Z],[X,c,z],[x,c,z],marble,X-x,Z-z)
         if(near){
            R(x-.016,c-.056,z,x-.016,d-.056,Z,.067,cream,6)
            const z0=z+(Z-z)*.617
            if(j%3===0&&Z-z<5){
               const z1=Z<mid?z0:z+(Z-z)*.383,h=top(z1,j+1)
               colm(x+.526,z1,h-.088,h+.426,.355,iron,10)
               colm(x+.526,z1,h+.391,h+.484,.391,graphite,10)
               garden?.add('grass',x+.526,h+.429,z1,.811,.427)
            }
         }
      }
      const garden=near?window.CityBotanical?.(k,{name:'1221 · seat tubs',seed:8821}):null
      const cut=gate
      for(let i=0;i<10;i++){
         const x=i<6?stair+(cut-stair)*i/6:cut+(e-cut)*(i-6)/4
         const X=i<6?stair+(cut-stair)*(i+1)/6:cut+(e-cut)*(i-5)/4
         const u=i<6?opening:0
         for(let a of S){
            const z=mid+a*u,Z=mid+a*seat,q=a>0?z:Z,t=a>0?Z:z
            bench(q,t,x,X,i)
            const outer=top(Z,i+1),inner=top(z,i+1)
            // Close the two side differences between the seats and
            // the narrower tread modules on the adjacent staircases.
            const l=[x,outer-1.14,Z],r=[X,outer-1.14,Z],p=[X,outer,Z],farEnd=[x,outer,Z]
            if(a>0)face(l,r,p,farEnd,marble,X-x,1.14)
            else face(r,l,farEnd,p,marble,X-x,1.14)
            if(i<6){
               const depth=inner-lo
               const l=[x,lo,z],r=[X,lo,z],p=[X,inner,z],q=[x,inner,z]
               if(a>0)face(r,l,q,p,marble,X-x,depth)
               else face(l,r,p,q,marble,X-x,depth)
               if(near){
                  const rail=z-.028*a
                  R(x,inner-.105,rail,X,inner-.105,rail,.041,brass,6)
               }
            }
         }
      }
      garden?.flush()
      if(!near)return
      for(let side of S){
         const v=mid+side*opening
         const y=top(v,6)+.845
         R(stair,lo+.814,v,gate,y,v,.044,brass,7)
         for(let j=0;j<=6;j++){
            const x=stair+(gate-stair)*j/6
            R(x,top(v,j)-.037,v,x,top(v,j)+.832,v,.026,silver,7)
         }
      }
      R(gate,top(mid-opening,6)+.849,mid-opening,gate,top(mid+opening,6)+.849,mid+opening,.044,brass,6)
   }
   function elevator(){
      const [x,z,w,d]=apLift,y=upper(x,z)
      G(x,y,z,0,()=>{
         B(0,-.176,0,w,.497,d,graphite)
         B(0,2.737,-.18,w-.681,5.477,d-.978,0x867044)
         B(0,5.489,0,w+.079,.262,d+.128,brass)
         B(0,5.682,0,w-.721,.173,d-.721,0xb09258)
         if(!near)return
         for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
            B(-w*.5+.079,2.769,d*.5-.101,.127,5.476,.136,0x8c6b37)
            P(0,2.77,d*.5-.104,w-.189,5.41,glass)
            B(0,4.41,d*.5-.119,w-.082,.072,.123,brass)
            B(0,2.197,d*.5-.098,.062,4.432,.084,brass)
            B(0,.187,d*.5-.124,w-.127,.209,.174,brass)
            B(0,4.899,d*.5-.231,w-1.116,.341,.212,iron)
            label('1221',0,4.913,d*.5-.074,1.096,.302)
            if(j%2===0){
               B(0,1.493,1.219,2.396,2.951,.298,warm)
               B(0,1.477,1.386,.023,2.874,.061,0x886842)
               B(-1.252,1.527,1.445,.139,.479,.059,iron)
               B(-1.252,1.439,1.476,.071,.076,.024,glow)
            }
         })
      })
   }
   function beds(start,end){
      const garden=near?window.CityBotanical?.(k,{name:'1221 · trees',seed:7520+start}):null
      for(let i=start;i<end;i++){
         const [x,z,W,D]=plazaBeds[i],h=upper(x,z),y=h+.662
         B(x,y-.53,z,W,1.193,D,pewter)
         B(x,y+.093,z,W-.121,.092,D-.172,0x51412d)
         for(let s of S){
            B(x+s*(W*.5-.097),y+.108,z,.211,.188,D+.032,graphite)
            B(x,y+.109,z+s*(D*.5-.103),W-.411,.183,.213,iron)
         }
         if(!near){
            B(x,y+.401,z,W-.391,.562,D-.477,0x475738)
            continue
         }
         const count=ceil(W/1.25)
         for(let j=0;j<count;j++){
            const u=x+W*((j+.5)/count-.5)
            for(let t of S){
               const v=z+t*(D-.831)*.279
               garden?.add('laurel',u,y+.139,v,1.238,.628+.272*sin(i+j+.53*t))
               if(t>0)garden?.add('annual',u+.222,y+.184,v+.129,.699,.426,0xd2b85a)
            }
         }
         const dir=z>mid?-1:1
         for(let j=0;j<12;j++){
            const u=x+((j+.5)/12-.5)*(W-.183)
            B(u,y+.192,z+dir*(D*.5-.139),(W-.224)/12-.021,.063,.343,0x79573e)
         }
      }
      garden?.flush()
   }
   function courtFurniture(a,b){
      const garden=near?window.CityBotanical?.(k,{name:'1221 · garden',seed:8343+a}):null
      for(let i=a;i<b;i++){
         const [x,z,r,h]=apPots[i],base=lo+(h?.687:.559)
         colm(x,z,lo-.017,base,r,pewter,near?13:8)
         if(near){
            colm(x,z,base-.074,base+.03,r+.041,h?iron:graphite,12)
            colm(x,z,base+.032,base+.074,r-.076,0x403229,13)
            garden?.add(i%3===2?'grass':'laurel',x,base+.068,z,r*1.59,.627+.196*cos(i*.329))
            if(i%2===1)garden?.add('annual',x-.167,base+.083,z+.159,.756,.427,0xd9cc9d)
         }
      }
      garden?.flush()
   }
   function courtyardSeats(){
      const bistro=window.CityBistro?.(k,'1221 · café')
      for(let [x,z,a]of apTables){
         bistro?.table(x,lo,z,a,'meal')
         colm(x,z,lo,lo+.73,.044,iron,6)
         colm(x,z,lo+.724,lo+.767,.421,0x9c7f5b,14)
         colm(x+.137,z-.111,lo+.766,lo+.941,.052,cream,8)
      }
      bistro?.flush()
   }
   function plantedTrees(start,end,street){
      const rng=k.rng(3939+start)
      const crown=(x,y,z,h,scale)=>{
         const a=rng()*tau,v=sin(a)*.18,u=cos(a)*.172
         R(x,y,z,x+u,y+h*.776,z+v,.118*scale,0x5b5043,7)
         const N=fine?8:5
         for(let i=0;i<N;i++){
            const t=a+i*2.399,dx=cos(t)*(.151+.061*rng())*h,dz=sin(t)*(.187+.048*rng())*h
            const b=y+h*(.64+.281*rng()),r=h*(.374+.073*rng())
            R(x+u*.579,y+h*(.299+.238*rng()),z+v*.55,x+dx,b-.222,z+dz,.044*scale,0x665d49,5)
            foliage(x+dx,b,z+dz,r,r*.914,materials.green,t,.618)
            foliage(x+dx*.717,b-.131,z+dz*.864,r*1.143,r,materials.green,t+1.423,.174)
            if(fine)foliage(x+dx*.866,b+.117,z+dz*.849,r,r*.761,materials.green,t+.802,1.10)
         }
         foliage(x+u,y+h,z+v,h*.376,h*.299,materials.green,a,.292)
         foliage(x,y+h*.897,z,h*.394,h*.342,materials.green,a+1.421,1.042)
      }
      for(let i=start;i<end;i++){
         const [x,z,W,D]=street?plazaBeds[i]:apPots[i]
         if(street){
            const h=i===3?5.629:6.434+rng()*1.268
            for(let s of W>7.618?S:[0]){
               const u=x+s*W*.256
               crown(u,upper(x,z)+.634,z,h+.39*s,1.043)
            }
         }else if(D)crown(x,lo+.659,z,D,.649)
      }
   }
   phases(court)
   if(!far)phases(paving)
   phases(parapets,function southStair(){flight(1)},function northStair(){flight(-1)},seating)
   if(far)return
   phases(stores,elevator,function northBeds(){beds(0,5)},function southBeds(){beds(5,10)},
      function potsA(){courtFurniture(0,10)},function potsB(){courtFurniture(10,apPots.length)})
   if(near)phases(courtyardSeats,function lowerPlanting(){plantedTrees(0,apPots.length,false)},
      function treeWalk(){plantedTrees(0,5,true)},function treeWalkB(){plantedTrees(5,10,true)})
 }
 // Contact and reflected lamp light on the opposing walls. Reuse a
 // small vertex field across all bays rather than dozens of live lamps.
 function glowWall(x,y,z,w,h,tone=0,yaw=0,tilt=0){
    const mat=materials.warmInterior||=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
    mat.userData.noShadow=true
    const strips=materials.recessWashes||=[]
    if(!strips[tone]){
       const floor=tone===2||tone===5,dark=tone===3,light=tone===1,blue=tone===4
       const mesh=new T.PlaneGeometry(1,1,6,6),uv=mesh.attributes.uv
       const col=new T.BufferAttribute(new Float32Array(uv.count*3),3)
       const c=new T.Color(),u=new T.Color(blue?0x041b46:tone===5?0x28211f:floor?0x6e5b4b:dark?0x6f442e:light?0xc18a4c:0x947d60)
       const v=new T.Color(blue?0x246dde:tone===5?0x977252:floor?0xf4dbb2:dark?0xf7b365:light?0xffefbf:0xffe7c4)
       for(let i=0;i<uv.count;i++){
          const x=uv.getX(i)*2-1,d=uv.getY(i)
          const fade=floor?.228+.67*Math.exp(-x*x*1.3-9*(d-.329)**2):
             .117+.804*Math.exp(-x*x*2.076-(light?3.749:6.31)*(d-(light?.567:.781))**2)
          c.copy(u).lerp(v,fade)
          col.setXYZ(i,c.r,c.g,c.b)
       }
       mesh.setAttribute('color',col)
       strips[tone]=mesh
    }
    k.add(strips[tone],mat,M.makeRotationFromEuler(new T.Euler(tilt,yaw,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function sixthFronts(){
   const site=sixthSites[name],{bin,number,main,returns,beds,pads,head}=site
   const row=k.cityRows.get(bin)
   const mark1133=number===1133,mark1155=number===1155,mark1177=number===1177,mark1185=number===1185,mark1221=number===1221,book=number===1230
   const paleGray=0xcbc9c2,frame=0x353c40,black=0x23252b,sill=0xbeb8ad,warm=0xd3c3a5,
      blush=0xaf9080,rose=0x8c7064,cast=0x564439,silver=0x929c9d,mist=0x98adac,
      stone=mark1177?blush:mark1155?black:mark1185?0xdddad0:0xc2b9a9
   const tile=k.finish('granite'),lamp=0xfff4cc,signage=near?sixthLetters(k):()=>{}
   const base=grade(...CityGeo.rotate(b.x-X,b.z-Z,-A)),high=base+head
   const points=p=>{
      const ring=[]
      for(let i=0;i<p.length;i+=2)ring.push(CityGeo.rotate(.01*p[i]-X,.01*p[i+1]-Z,-A))
      return ring
   }
   const contour=points(row[10])
   const localTop=(x,z)=>grade(x,z)+.039
   const minor=(i)=>i===main||returns.includes(i)
   // The public face of Sixth is already glazed and occupied. Around
   // the corners the western wings step back to street-level freight and
   // secondary doors. The former upper-window skin continued to grade.
   const service=(i)=>mark1133&&(i===1||i===10||i===11||i===12)||mark1185&&(i===7||i===0)
   const delivery=near&&(mark1133||mark1185)&&window.CityShops?.hall?.(k,{seed:number*71})
   const part=delivery?.beam||(k.section?.plane===P?k.section:(x,y,z,w,h,d,c,t,a,b,r)=>B(x,y,z,w,h,d,c,a,b,r))
   // Run the apron in the local axes of each inset. Retain the terrain's
   // exact triangulation and the depth of the pedestrian clearway.
   function dockCourt(i,W,truck){
      if(!near||!k.height?.polygon)return
      const slab=k.shared.citySlabMap
      if(!slab)return
      let mat=k.shared.sixthApron
      if(!mat){
         mat=k.shared.sixthApron=new T.MeshStandardMaterial({roughness:.82})
         mat.name='Sixth · inset service court'
         mat.customProgramCacheKey=()=>'Sixth loading bays and secondary doors'
         mat.onBeforeCompile=s=>{
            s.uniforms.sxMap={value:slab}
            s.vertexShader='varying vec2 scUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
              '#include <begin_vertex>\n scUV=uv;')
            s.fragmentShader=`
              varying vec2 scUV;
              uniform sampler2D sxMap;
              float scHash(vec2 st){
                 vec3 t=fract(st.yxy*vec3(.1384,.14742,.10427));
                 t+=dot(t,t.yzx+19.526);
                 return fract((t.x+t.z)*t.y);
              }
              float scBar(float d,float r,float pixel){
                 return clamp((r+.5*pixel-abs(d))/pixel,0.,min(1.,r*2./pixel));
              }
            `+s.fragmentShader.replace('#include <map_fragment>',`
              float scSuit=step(29.5,scUV.y),scWest=step(8.,scUV.y)*(1.-scSuit);
              vec2 sc=vec2(scUV.x,scUV.y-32.*scSuit-16.*scWest);
              vec2 scDx=dFdx(sc),scDy=dFdy(sc);
              vec2 scAa=abs(scDx)+abs(scDy)+.0002;
              vec2 scPitch=mix(vec2(2.447,2.021),vec2(1.362,.688),scSuit);
              vec2 scBlock=sc/scPitch;
              scBlock.x+=.5*mod(floor(scBlock.y),2.)*scSuit;
              float scTone=scHash(floor(scBlock));
              vec2 scFissure=(.5-abs(fract(scBlock)-.5))*scPitch;
              vec2 scGrain=textureGrad(sxMap,sc*.52+vec2(scTone),scDx*.52,scDy*.52).rg;
              vec2 scCloud=texture2D(sxMap,sc*.103).rg;
              float scOne=scBar(scFissure.x,.006,scAa.x),scTwo=scBar(scFissure.y,.006,scAa.y);
              float scEdge=max(scOne,scTwo);
              float scBevel=max(scBar(scFissure.x-.011,.006,scAa.x),scBar(scFissure.y-.011,.006,scAa.y));
              float scMud=clamp(.864+(scGrain.x-.182)*1.61+(scCloud.x-.21)*.851,.493,1.392);
              vec3 scColor=mix(vec3(.327,.321,.294),vec3(.424,.407,.369),scTone);
              if(scSuit<.5){
                 float scOffset=mix(2.866,2.787,scWest);
                 float scLane=abs(sc.x)-scOffset;
                 float scYaw=sc.y*(sc.x<0.?-.071:.042)*sc.y*.107;
                 float scTread=abs(scLane+scYaw+(scCloud.y-.44)*.077)-.893;
                 float scTire=exp(-scTread*scTread*12.4)*(.62+.213*scCloud.x+.235*sin(sc.x*8.1));
                 scColor*=1.-scTire*.341;
                 scColor*=.88+.12*smoothstep(.1,1.74,sc.y);
                 float scBorder=scBar(abs(scLane)-1.945,.052,scAa.x);
                 float scPaint=.51+.48*smoothstep(.21,.409,scGrain.x);
                 float scLine=abs(scLane)-1.91;
                 float scWave=fract((scLine+sc.y)*1.331)-.5;
                 float scDiag=scBar(scWave,.086,(scAa.x+scAa.y)*1.331);
                 scBorder=max(scBorder,scDiag*step(.02,scLine)*step(scLine,.719));
                 scColor=mix(scColor,vec3(.837,.568,.181),scBorder*scPaint*step(.267,sc.y));
              }else{
                 scColor*=.712;
                 float scSpine=scBar(abs(sc.x)-2.057,.276,scAa.x);
                 scColor=mix(scColor,vec3(.162,.163,.165),scSpine);
                 scColor=mix(scColor,vec3(.71,.568,.32),scBar(abs(sc.x)-1.754,.018,scAa.x));
              }
              scColor*=scMud*(1.-.567*scEdge+.17*scBevel);
              scColor*=1.-.638*scBar(sc.y-mix(5.89,9.111,scWest),.12,scAa.y);
              float scSlot=scBar(sc.y-.354,.124,scAa.y);
              float scVent=scBar(fract(sc.x*17.8)-.5,.247,17.8*scAa.x);
              vec3 scDrain=mix(vec3(.101,.097,.088),vec3(.02,.021,.023),scVent);
              scDrain+=vec3(.089)*scBar(abs(sc.y-.354)-.105,.006,scAa.y);
              diffuseColor.rgb=mix(scColor,scDrain,scSlot);
            `)
         }
      }
      const id='sixthApron'+number+'_'+i
      let g=k.shared[id]
      if(!g){
         const a=contour[i],b=contour[i+1]||contour[0]
         const L=spot(...a),R=spot(...b),dx=(R[0]-L[0])/W,dz=(R[1]-L[1])/W
         const world=(u,v)=>[L[0]+u*dx-v*dz,L[1]+u*dz+v*dx]
         const d=mark1185?9.212:truck?6.007:5.985,lo=.018,hi=W-.018
         const pos=[],uv=[],index=[]
         k.height.polygon([world(lo,-.168),world(lo,d),world(hi,d),world(hi,-.168)],poly=>{
            const n=pos.length/3
            for(let [x,z]of poly){
               const u=(x-L[0])*dx+(z-L[1])*dz-W*.5
               const v=-(x-L[0])*dz+(z-L[1])*dx
               pos.push(u,k.height(x,z)+.029,v)
               uv.push(u,v+(truck?mark1185?16:0:32))
            }
            for(let j=2;j<poly.length;j++)index.push(n,n+j-1,n+j)
         })
         g=k.shared[id]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         g.setIndex(index)
         g.computeVertexNormals()
      }
      k.add(g,mat)
   }
   function serviceWing(i,W,Y,at){
      // Compare the developer's clear dimensions at 111 West 43rd.
      // All projections remain on the building side of the paving.
      const back=i===10||mark1185&&i===0,loading=mark1133?i===1:i===7
      const side=i===11||i===12,small=W<12
      if(loading||side&&!small)dockCourt(i,W,loading)
      const y=at(0),H=Y-y,dark=mark1185?0x364043:0x303031,c=mark1185?0x929b9d:0x867e73
      const pewter=0x6e7476,seal=0x212327
      const letter=(s,x,y,z,w,h,color=white,type=3)=>delivery?.write?.(s,x,y,z,w,h,type,color)
      // Render only the jambs at ground level. Continue the deep pier
      // rhythm above the loading lintel as an independent course.
      const low=min(at(-W*.5),at(W*.5))-.481
      const cap=4.474
      const skin=(x,w,z=.017,C=stone)=>{
         part(x,(cap+low-y)*.5,z-.124,w,cap+y-low,.243,C,19)
         if(!near)return
         part(x,.229,z,w-.027,.686,.094,0x5b5953,20)
         for(let j=1;j<5;j++)P(x,cap-j*.956,z+.024,w-.023,.017,0x716c62)
         for(let d of S)P(x+d*(w*.5-.03),(cap+.533)*.5,z+.019,.022,cap-.598,d<0?0xd6c8b1:0x786f63)
      }
      function shutter(x,H,id){
         const a=mark1185?0x808a89:0x5e5753,front=-.238,t=H-.085
         const cols=mark1185?6:H<3.6?18:20
         part(x,t*.5-.074,front-.08,id,t+.389,.154,a,19)
         if(!near)return
         const yellow=0xce9130
         for(let n=0;n<cols;n++){
            const p=(n+.51)*t/cols
            P(x,p,front+.021,id-.098,.042,n%5===0?0x383d3d:0x454645)
            P(x,p+.03,front+.023,id-.096,.019,0x868484)
         }
         for(let s of S){
            part(x+s*id*.5,t*.5,-.146,.133,t+.273,.23,seal,19)
            part(x+s*(id*.5-.042),t*.5,-.024,.061,t+.285,.042,pewter,19)
            part(x+s*(id*.5-.132),.533,-.099,.164,1.112,.301,yellow,31)
            for(let q=0;q<3;q++)P(x+s*(id*.5-.132),.353+q*.242,.069,.148,.096,0x4f4430)
         }
         part(x,H+.123,-.066,id+.143,.368,.342,0x666c6b,31)
         P(x,H+.068,.124,id+.075,.063,0x242829)
         if(mark1185){
            for(let n=-3;n<=3;n++){
               const X=x+n*(id-.762)/7,w=(id-.817)/7
               part(X,2.332,-.196,w-.026,.414,.065,seal,23)
               P(X,2.332,-.147,w-.124,.339,0x374546)
               P(X,2.448,-.124,w-.133,.072,n%3===0?0x92948a:0x69736e)
               P(X,2.332,-.106,w-.128,.335,pane)
            }
         }
         part(x,1.501,-.145,1.475,.585,.057,0xf4eee0,31)
         letter(mark1185?'NO PARKING':'ACTIVE DRIVEWAY',x,1.625,-.093,1.319,.146,0x9e221c)
         P(x,1.487,-.09,1.204,.017,0x86281f)
         letter(mark1185?'KEEP CLEAR':'24 HOURS',x,1.366,-.093,1.04,.156,0x302722)
         if(fine)for(let s of S)for(let j of S)P(x+.675*s,1.507+.263*j,-.086,.036,.031,0x403f3b)
         part(x,H-.215,-.178,id-.146,.21,.119,seal,19)
         for(let j=-3;j<=3;j++){
            const X=x+j*(id-.196)/7
            P(X,H-.215,-.101,(id-.196)*.124,.157,j%2?0x73736f:0x626965)
            P(X,H-.159,-.091,(id-.196)*.111,.031,0x919995)
         }
      }
      function serviceEntry(x,w,tint){
         const e=w*.5,hi=2.796
         part(x,hi*.5-.17,-.122,w,hi+.431,.133,tint,19)
         if(!near)return
         part(x,hi+.012,-.041,w+.057,.096,.146,c,28)
         for(let s of S){
            part(x+s*(e-.027),hi*.5-.068,-.041,.087,hi+.317,.146,c,19)
            part(x+s*.029,hi*.5,-.038,.028,hi,.036,0x181d20,19)
            part(x+s*e*.49,.142,-.033,e*.824,.217,.039,pewter,28)
            part(x+s*.143,1.082,-.014,.058,.377,.123,0x929796,19)
            if(w>1.7){
               part(x+s*e*.494,1.867,-.051,e*.519,.641,.041,0x232627,31)
               P(x+s*e*.494,1.867,-.014,e*.455,.573,pane)
            }
         }
         part(x,hi+.245,-.156,w*.503,.107,.12,0x56524a,19)
         part(x,hi+.198,-.026,w*.487,.057,.143,light,27)
      }
      function intake(x,w){
         part(x,2.013,-.183,w,2.954,.128,0x272829,19)
         if(!near)return
         for(let i=0,n=fine?27:9;i<n;i++){
            const h=2.844/n
            part(x,.592+(i+.5)*h,-.096,w-.021,h*.586,.166,i%6?0x494f4e:0x515553,28,0,-.241)
         }
         for(let s of S)part(x+s*(w*.5-.012),2.028,-.097,.061,2.985,.264,c,19)
         for(let u of [.563,3.517])part(x,u,-.081,w+.014,.055,.271,c,28)
      }
      function resetCabinet(x){
         if(!near)return
         const stripe=0x953624
         part(x,1.209,.034,.561,.79,.079,0x48403b,31)
         P(x,1.217,.103,.494,.704,stripe)
         letter('F D N Y',x,1.416,.124,.431,.099)
         for(let s of S){
            R(x+.115*s,1.096,.116,x+.115*s,1.096,.181,.093,0x8f7756,8)
            R(x+.115*s,1.096,.176,x+.115*s,1.096,.204,.074,0x653621,8)
         }
      }
      function room(x,w,j,gate){
         const z=-1.714,g=4.087
         if(!near){part(x,2.013,-.241,w,4.12,.226,0x38403f,19);return}
         const room={x,w,h:g,j:21,seed:113341+j*109,salon:10,entrySide:0}
         if(!window.CityShopDepth?.bay?.(k,x,g*.5,z,w,g,room))P(x,g*.5,z,w,g,0x674d38)
         part(x,.057,-.855,w,.154,1.708,0x6b675e,20)
         part(x,g-.093,-.847,w,.131,1.709,c,24)
         part(x,g-.181,-.984,w*.781,.041,.163,light,27)
         P(x,g*.5,-.079,w,g,pane)
         part(x,2.974,-.052,w,.125,.142,dark,28)
         part(x,.079,-.011,w,.186,.153,seal,28)
         if(gate){
            for(let i=-1;i<=1;i++)part(x+i*w*.301,1.526,-.031,.063,2.942,.149,dark,19)
            for(let s of S)part(x+s*.174,1.318,.075,.043,1.341,.081,silver,31)
            signage('1133',x,3.376,-.043,w*.384,.316)
         }else{
            for(let s of S)part(x+s*w*.166,g*.5,-.021,.066,g,.124,dark,19)
            const warm=[0xc5a176,0x51787a,0xa97753,0x725743][j%4]
            part(x,1.843,-1.147,w*.464,1.866,.088,bronze,31)
            P(x,1.843,-1.088,w*.423,1.692,warm)
            P(x-w*.066,2.158,-1.067,w*.217,.635,0xbcb3a7)
            P(x+w*.067,1.573,-1.065,w*.233,.511,0xb3956e)
            part(x,.422,-.649,w*.733,.572,.449,0x684b38,31)
            part(x,.719,-.649,w*.763,.048,.469,0xbc9c71,28)
         }
      }
      G(0,y,0,0,()=>{
         const rear=side&&!small?-1.923:-.489
         part(0,(H+low-y)*.5,rear,W,H+y-low,.112,dark,19)
         const band=mark1185?0xbdbbb3:0xb6ad9d
         const crown=cap+1.287,vent=H-crown-.191
         part(0,cap+.665,-.144,W,1.347,.482,band,16)
         part(0,cap-.054,-.038,W,.162,.339,dark,28)
         part(0,H-.126,-.017,W,.276,.396,stone,28)
         if(vent>.13){
            part(0,crown+vent*.5,-.198,W,vent,.137,seal,19)
            if(near){
               const pitch=W/max(2,round(W/1.472)),n=round(W/pitch)
               for(let j=0;j<n;j++){
                  const x=(j-(n-1)*.5)*pitch
                  P(x,crown-.014,-.123,pitch-.043,.024,0x837662)
                  P(x,crown+vent*.5,-.116,pitch-.123,vent-.054,j%4?0x374042:0x434745)
                  if(fine)P(x,crown+vent*.724,-.094,pitch*.821,.033,0x656765)
                  part(x-pitch*.5+.089,crown+vent*.5,-.038,.082,vent,.265,pewter,19)
               }
               for(let u of [.299,.596,.884])part(0,crown+vent*u,-.067,W-.049,.047,.186,frame,28)
            }
         }
         if(near){
            const n=max(1,round(W/1.74))
            for(let j=1;j<n;j++)P(W*(j/n-.5),cap+.647,.114,.017,1.206,0x71695d)
            part(0,cap+.143,.114,W,.047,.098,0xd3c7b9,28)
         }
         if(loading){
            const d=W*(mark1185?.319:.241),e=(W-2*d)*.5-.461,trim=.332
            skin(0,.703)
            const x=d*.5+.339
            for(let s of S){
               const Ht=mark1185?3.626:s<0?3.455:3.759
               const U=x*s
               shutter(U,Ht,d)
               part(U,Ht+(cap-Ht)*.5,-.168,d,cap-Ht,.116,dark,19)
               if(near){
                  part(U,cap-.343,-.067,d*.489,.101,.312,0x373c3c,23)
                  part(U,cap-.407,.061,d*.462,.056,.115,light,27)
                  if(fine&&mark1133)letter(s<0?'11 FT 4 IN':'12 FT 4 IN',U,Ht+.171,.126,1.087,.154,cream)
               }
               const X=(x+d*.5+e*.5+.065)*s
               skin(X,e,-.29)
               for(let q of S)skin(X+q*(e*.5-.24),.479)
               if(s>0)serviceEntry(X,min(e-1.093,2.001),frame)
               else intake(X,e-1.167)
               if(e>3.711&&s>0){
                  skin(X+1.258,.565)
                  resetCabinet(X+1.258)
               }
            }
            if(near){
               const line=mark1185?'1185 AVENUE OF THE AMERICAS':'111 WEST 43 STREET'
               part(0,cap+.668,.161,mark1185?9.179:7.314,.771,.081,mark1185?0x474b4e:0x2b3132,31)
               letter(line,0,cap+.686,.228,8.151,.431,0xe1ddd0)
               for(let u of S){
                  const x=u*.211
                  part(x,1.54,.081,.121,.348,.164,ink,31)
                  for(let i of [0,1])R(x,1.644-i*.143,.184,x,1.644-i*.143,.217,.053,i?0x255849:0xb54d32,8)
               }
            }
         }else if(side&&!small){
            const n=5,pitch=W/n
            for(let j=0;j<n;j++){
               const x=(j-2)*pitch
               for(let s of S)skin(x+s*(pitch*.5-.123),.242)
               room(x,pitch-.438,j,j===2)
               part(x,4.19,-.061,pitch-.456,.469,.236,0x474641,19)
               if(near&&j===2)signage('street44',x,4.208,.093,pitch-.721,.249)
            }
         }else{
            const pitch=W/3
            for(let j=0;j<3;j++){
               const x=(j-1)*pitch
               if(j!==1)skin(x,pitch-.011)
               if(j===1&&!back){
                  skin(x,pitch-.013,-.292)
                  serviceEntry(x,min(2.032,pitch-.198),frame)
               }else if(back&&j===1){
                  skin(x,pitch-.012,-.286)
                  intake(x,pitch-.166)
               }
            }
            if(!back)resetCabinet(-pitch)
         }
      })
   }
   function ceiling(plans,y){
      if(plans.length===1)return cap(plans[0],y)
      const geometry=new T.BufferGeometry(),list=plans.flat()
      const [p,...holes]=plans.map(g=>g.map(([x,z])=>new T.Vector2(x,z)))
      geometry.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(([x,z])=>[x,y,z]),3))
      geometry.setIndex(T.ShapeUtils.triangulateShape(p,holes).flat().reverse())
      geometry.computeVertexNormals()
      k.add(geometry,granite)
   }
   function fronts(a,b,lo,hi,ornament){
      const W=hypot(b[0]-a[0],b[1]-a[1]),Y=base+hi,y=base+lo
      if(W<.1||hi<lo+.041)return
      if(mark1133&&!far&&W>36&&W<39&&abs(a[0]+645.35)<.28&&abs(b[0]+645.35)<.28&&lo>=7.59&&hi>20)
         return durstShaft(a,b,lo,hi,W)
      if(book)return bookWall(a,b,lo,hi,W)
      const wide=mark1155&&W>7.087
      const style=wide?12:mark1155?10:9
      const pitch=wide?3.141:mark1177?1.835:mark1133?1.646:mark1221?1.556:1.586
      const bays=max(1,round(W/pitch)),floors=max(1,round((hi-lo)/(mark1177?4.287:3.878)))
      if(W<1.24||hi-lo<2.795||lo>site.h-7.745&&W<19.3){
         wall(a[0],y,a[1],b[0],Y,b[1],stone)
         return
      }
      face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],panel,bays,floors,style,.441,mark1177?.627:.845)
      if(far||!ornament||W<4.442||hi-lo<6.59)return
      edge(a,b,()=>{
         if(mark1155){
            const trim=wide?black:frame
            part(0,Y-.153,.045,W-.111,.268,.132,trim,28)
            for(let side of S)B(side*(W*.5-.069),(Y+y)*.5,.032,.123,Y-y-.071,.147,trim)
            if(!wide&&near)for(let i=1;i<bays;i++)B(W*(i/bays-.5),(Y+y)*.5,.026,.075,Y-y-.101,.139,frame)
            return
         }
         const n=mark1221?bays:max(1,round(W/(mark1185?6.41:mark1177?(hi<30?5.6:2.629):2.187)))
         const width=mark1185?.811:mark1177?(hi<30?1.121:.791):.709
         B(0,Y-.157,.037,W-.141,.32,.161,mark1177?rose:frame)
         if(mark1177&&lo<.11+head){
            const lower=y+(Y-y)*.403
            B(0,lower,.123,W-.152,1.26,.352,rose)
            B(0,lower+.639,.124,W-.211,.113,.474,blush)
            B(0,Y-1.14,.139,W-.14,1.998,.369,rose)
         }
         for(let j=0;j<=n;j++){
            const x=(j/n-.5)*(W-width*.851)
            if(!near&&hi>60&&j%2===1&&!mark1185&&!mark1221&&j<n)continue
            B(x,(Y+y)*.5,.083,width,Y-y-.014,.496,stone)
            if(!near||lo>59)continue
            B(x,(Y+y)*.5,.327,width*.686,Y-y-.073,.12,mark1177?0xbaa08e:mark1185?0xe7e4dc:0xc5bcaf)
            if(mark1177||mark1185)for(let k=1;k<min(floors,9);k++){
               const q=y+(Y-y)*k/floors
               B(x,q,.383,width*.649,.042,.044,mark1177?rose:0xb9b8b2)
            }
         }
      })
   }
   const [ground,...layers]=row[16]
   function shell(){
      // Keep the side pavilions' lower slab out of the double-height lobby.
      const trim=mark1133&&!far?[...contour.slice(0,6),[-653.369,-37.041],[-653.49,-61.768],...contour.slice(8)]:contour
      ceiling([trim],base+.01*ground[0])
      for(let i=0;i<contour.length;i++){
         const a=contour[i],b=contour[(i+1)%contour.length]
         if(far||!minor(i)&&!service(i))fronts(a,b,-1.71,head,false)
         fronts(a,b,head,.01*ground[0],minor(i))
      }
   }
   function plate([top,outer,holes,low]){
      if(!low||top<=low)return
      const plans=[points(outer),...holes.map(points)]
      ceiling(plans,base+.01*top)
      for(const [j,ring]of plans.entries())for(let i=0;i<ring.length;i++){
         fronts(ring[i],ring[(i+1)%ring.length],.01*low,.01*top,!j)
      }
   }
   const light=materials.sixthGlow||=new T.MeshBasicMaterial({color:0xfff8df,toneMapped:false})
   function plaza(){
      for(let [l,r,n,s,m,h]of pads){
         const du=(r-l)/m,dv=(s-n)/h,pt=(x,z)=>[x,localTop(x,z),z]
         for(let i=0;i<m;i++)for(let j=0;j<h;j++){
            const x=l+du*i,z=n+dv*j
            face(pt(x,z+dv),pt(x+du,z+dv),pt(x+du,z),pt(x,z),tile,du,dv)
            if(near){
               const q=(u,v)=>[u,localTop(u,v)+.013,v]
               face(q(x,z+.017),q(x+du,z+.017),q(x+du,z),q(x,z),rock)
               if(m>1)face(q(x,z+dv),q(x+.017,z+dv),q(x+.017,z),q(x,z),rock)
            }
         }
      }
      const garden=near&&beds.length?window.CityBotanical?.(k,{name:number+' · terrace',seed:3150+number}):null
      for(let [x,z,w,d]of beds){
         const y=localTop(x,z),trim=mark1185?frame:stone
         B(x,y+.187,z,w-.424,.491,d-.326,mark1155?frame:tile)
         B(x,y+.488,z,w-.26,.153,d-.261,trim)
         B(x,y+.593,z,w,.144,d,mark1155?0x363638:paleGray)
         B(x,y+.68,z,w-.603,.042,d-.641,0x423529)
         const m=ceil((w-.503)/1.262),h=ceil((d-.509)/1.218)
         if(near){
            for(let i=0;i<m;i++)for(let j=0;j<h;j++){
               const u=x+((i+.5)/m-.5)*(w-.559),v=z+((j+.5)/h-.5)*(d-.6)
               garden?.add(i%4?'laurel':'grass',u,y+.666,v,1.224,.366+.446*abs(cos(i+j*1.176)))
               if((i+j)%2)garden?.add('annual',u+.37,y+.688,v+.298,.691,.267,mark1155?0xce806a:0xf6edcf)
            }
         }else B(x,y+.879,z,w-.654,.479,d-.737,0x415439)
      }
      if(mark1133)for(let s of S){
         const x=-639.863,z=-49.458+s*5.537,y=localTop(x,z)
         colm(x,z,y+.621,y+5.009,.059,silver,8)
         colm(x,z,y+4.91,y+4.973,.291,light,9)
         colm(x,z,y+4.993,y+5.092,.324,silver,10)
         if(!near)continue
         const u=-640.951,v=-49.458+s*2.673
         colm(u,v,y+.619,y+3.478,.036,0x554b3c,6)
         for(let j=0;j<5;j++){
            const a=j*2.417+s,U=u+.469*sin(a),V=v+.471*cos(a),Y=y+2.379+.257*j
            R(u,y+1.557+.273*j,v,U,Y,V,.014,0x635441,4)
            garden?.add('laurel',U,Y-.067,V,.807,1.147+.389*abs(sin(a)),0xfff5d6,{foliage:'gold'})
         }
      }
      garden?.flush()
      if(mark1155)for(let x of [-666.244,-652.096]){
         const z=-102.496,y=localTop(x,z)
         colm(x,z,y,y+4.896,.051,silver,8)
         colm(x,z,y,y+.282,.132,frame,8)
         colm(x,z,y+4.783,y+4.823,.244,light,9)
         colm(x,z,y+4.824,y+4.899,.318,silver,10)
      }
   }
   function vertical(x,y,z,w,h,c){
      B(x,y,z,w,h,.837,c)
      if(!near||w<.646)return
      const n=ceil(h/1.765)
      for(let i=1;i<n;i++)B(x,y+(i/n-.5)*h,z+.418,w-.062,.019,.045,mark1155?0x454950:mark1177?0x82695d:0xa7a199)
      B(x-w*.5+.043,y,z+.426,.071,h-.06,.039,mark1155?0x454644:mark1177?0xc6a897:0xd7d2ca)
      B(x+w*.5-.044,y,z+.426,.069,h-.074,.039,mark1155?0x414247:mark1177?0xc7a493:0xd7d3ca)
      B(x,y-h*.5+.416,z+.467,w-.048,.371,.167,frame)
   }
   function drum(x,y,z,r=1.092,a=0){
      G(x,y,z,a,()=>{
         colm(0,0,-.048,.037,r+.119,frame,15)
         colm(0,0,.011,2.733,.052,silver,8)
         colm(0,0,2.688,2.922,r+.072,silver,18)
         for(let i=0;i<4;i++){
            const A=half*i+.148
            const x=cos(A)*r,z=sin(A)*r
            R(0,2.639,0,x,2.639,z,.029,silver,5)
            R(x,.013,z,x,2.681,z,.036,silver,6)
            R(0,1.106,0,x,1.108,z,.027,silver,6)
            P(x*.496,1.343,z*.496,r-.053,2.536,pane,-A)
         }
         for(let side of S)for(let j=-1;j<2;j++){
            const a=side*half+j*.367,d=.372
            P(sin(a)*r,1.367,cos(a)*r,r*d,2.615,pane,a)
         }
      })
   }
   function desk(x,y,z,W){
      const trim=mark1155?0xb3c4b9:mark1185?paleGray:0xc3a07a
      B(x,y+.534,z,W,.983,1.309,trim)
      B(x,y+1.072,z,W+.142,.118,1.347,mark1177?cast:frame)
      B(x,y+.136,z+.655,W-.129,.097,.034,0x5f584f)
      for(let s of S){
         const U=x+s*W*.274
         B(U,y+1.32,z,.085,.409,.078,frame)
         B(U,y+1.472,z,.717,.41,.059,ink)
         B(U,y+1.441,z+.035,.045,.04,.024,silver)
         colm(U-.733,z-.151,y+1.09,y+1.61,.107,silver,8)
         for(let j=0;j<5;j++)R(U-.733,y+1.584,z-.157,U-.733+.131*cos(j*1.455),y+1.773+.152*sin(j*1.718),z-.153+.09*sin(j),.041,j%2?0xb6694a:0xdbcd9d,6)
      }
   }
   function plazaLobby(W,h){
      const n=11,pitch=(W-.949)/n,y=apDeck(k,ap.front+4.702,ap.mid)+.041,H=h-y
      const bottom=base-1.618
      B(0,(bottom+h)*.5,-8.447,W,h-bottom,.473,0x5f503f)
      B(0,y-.473,-3.897,W,.814,8.481,0x605d58)
      B(0,h-.188,-3.721,W,.387,8.403,0x493c2c)
      for(let j=0;j<=n;j++){
         const x=(j-n*.5)*pitch
         const c=j===0||j===n?.994:.715
         B(x,(bottom+h)*.5,-.134,c,h-bottom,.932,0xafa798)
         if(near){
            B(x,(h+bottom)*.5,.333,c-.134,h-bottom-.14,.085,0xc9c0b1)
            B(x,y+.271,.386,c-.159,.693,.093,0xb39873)
            B(x,y+.617,.44,c-.247,.061,.059,light)
         }
         if(j===n)continue
         const u=x+pitch*.5
         if(!near||j<2){
            B(u,(bottom+h)*.5,-.487,pitch-.362,h-bottom,.557,0x292826)
            if(near)for(let a=-5;a<=5;a++)
               B(u+.188*a,(bottom+h)*.5,-.189,.041,h-bottom,.111,frame)
            continue
         }
         P(u,(bottom+h)*.5,-.303,pitch-.353,h-bottom-.181,pane)
         B(u,(bottom+h)*.5,-.232,.068,h-bottom-.089,.145,cast)
         for(let k=1;k<4;k++)B(u,y+H*k/4,-.316,pitch-.421,.066,.132,cast)
         B(u,h-.416,-4.344,pitch-.648,.112,4.118,0xc2a777)
         B(u,y+H*.57,-7.43,pitch-.173,H*.618,.412,0x383632)
         B(u,y+H*.427,-7.131,pitch-.354,.189,.344,0xad8960)
         B(u,y+H*.711,-7.212,pitch-.688,.087,.119,light)
         if(j>=4&&j<=6)drum(u,y,-1.231,1.034,j*.345)
         else{
            B(u,y+.413,-1.927,1.855,.829,.711,0x655440)
            for(let t of S)colm(u+t*.495,-3.842,y-.436,h-.461,.178,0x5d5246,8)
         }
      }
      B(0,h+.352,.391,W-.172,.876,.293,0x706659)
      signage('tower',0,h+.344,.562,13.744,.798)
   }
   function durstShaft(a,b,lo,hi,W){
      const y=base+max(lo,12.482),Y=base+hi,N=12,d=W/N
      const start=lo<8
      if(start){
         fronts(a,contour[6],lo,12.482,false)
         fronts(contour[7],b,lo,12.482,false)
      }
      face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],panel,N,round((Y-y)/3.856),4,.429,.684)
      edge(a,b,()=>{
         for(let i=0;i<=N;i++){
            const s=i===0?1:i===N?-1:0
            const x=(i-.5*N)*d+s*.321,w=s?.638:.948
            const u=start&&abs(x)>12.89?base+lo:y
            B(x,(u+Y)*.5,-.018,w,Y-u-.022,.777,buff)
            if(near&&start){
               B(x,(u+Y)*.5,.362,w-.071,Y-u-.044,.036,0xd9d2c5)
               for(let j=1;j<13;j++)B(x,u+(Y-u)*j/13,.391,w-.046,.021,.035,0xa3a197)
            }
         }
      })
   }
   function entrance1133(W,h,at){
      // Four double-height bays. The revolving doors are at both ends,
      // flanking the long backlit reception desk and the planted court.
      const f=at(0)+.013,H=h-f,width=1.211,d=(W-width)/4,glazing=d-width+.086
      const transom=f+3.141,travertine=0xc7bfb0,post=0x252625
      function surround(){
         B(0,f-.584,-3.947,W-.129,1.12,8.034,0xbcb29f)
         B(0,h-.08,-3.928,W-.097,.164,8.097,cream)
         B(0,(f+h)*.5,-7.681,W-.052,H+.012,.353,0xbcb19e)
         for(let s of S)B(s*(W*.5-.213),(f+h)*.5,-3.742,.381,H-.017,7.738,travertine)
         for(let i=-2;i<=2;i++){
            const x=d*i
            vertical(x,(f+h-.498)*.5,-.157,width,H+.455,travertine)
            B(x,(f+h)*.5,-1.003,width-.092,H-.055,1.173,stone)
            if(near&&abs(i)===1){
               B(x,f+1.385,.392,.733,2.09,.038,0x404340)
               for(let j=0;j<5;j++)P(x,f+.723+.285*j,.437,.534,.03,silver)
            }
         }
         for(let i=0;i<4;i++){
            const x=(i-1.5)*d,door=i===0||i===3
            B(x,transom,-.281,glazing,.244,.256,post)
            B(x,h-.307,-.292,glazing,.263,.283,post)
            if(!near){
               B(x,(h+f)*.5,-.439,glazing,H-.08,.133,0x66625a)
               continue
            }
            P(x,(transom+h-.392)*.5,-.292,glazing-.094,h-transom-.449,pane)
            for(let j=0;j<=3;j++){
               B(x+glazing*(j/3-.5),(transom+h-.271)*.5,-.234,.056,h-transom-.421,.106,post)
               B(x+(j-1.5)*1.05,h-.193,.039,.172,.083,.142,light)
            }
            if(door){
               signage('1133',x,transom+.565,-.091,2.276,.908)
               drum(x,f,-1.169,1.054,.313+i*.334)
               for(let s of S){
                  B(x+s*1.619,f+1.493,-.223,.043,2.944,.148,post)
                  P(x+s*1.627,f+1.557,-.269,1.142,2.888,pane)
                  R(x+s*1.897,f+.875,-.071,x+s*1.897,f+1.933,-.071,.033,silver,6)
               }
            }else{
               P(x,f+1.548,-.226,glazing-.071,2.961,pane)
               B(x,f+.113,-.197,glazing,.248,.154,post)
               for(let s of S)B(x+s*glazing*.49,f+1.543,-.195,.074,3.082,.143,post)
            }
         }
      }
      function reception(){
         for(let i=-3;i<=3;i++){
            const x=i*3.285
            glowWall(x,f+1.944,-7.445,3.282,3.802,1)
            glowWall(x,f+3.829+(H-3.829)*.5,-7.449,3.28,H-3.866,0)
            glowWall(x,f-.003,-3.866,3.278,7.354,2,0,-half)
            B(x,f+3.83,-7.306,3.263,.081,.218,light)
         }
         B(0,f+1.033,-5.285,11.169,.113,1.054,post)
         B(0,f+.558,-5.303,11.052,.903,.963,0xb1a07d)
         for(let j=-2;j<=2;j++)glowWall(j*2.162,f+.553,-4.792,2.147,.83,1)
         for(let s of S){
            B(s*2.329,f+1.311,-5.181,.711,.378,.093,lead)
            B(s*2.329,f+1.173,-5.148,.097,.221,.036,lead)
            B(s*7.791,f+.409,-6.738,1.374,.659,1.002,0x916c55)
            B(s*7.791,f+.688,-6.683,1.412,.154,1.093,0xbf8b68)
         }
         colm(-4.11,-5.464,f+1.091,f+1.577,.131,bronze,7)
         for(let i=0;i<13;i++){
            const x=-4.11+.682*sin(i*1.71),z=-5.464+.551*cos(i*1.8),y=f+2.573+.547*sin(i*4.138)
            R(-4.11,f+1.373,-5.464,x,y,z,.014,0x826446,4)
            B(x,y,z,.176,.141,.19,i%2?0xdcc4bb:0x7b4c41)
         }
      }
      function chandelier(begin,end){
         for(let i=begin;i<end;i++){
            const x=i*.172,z=-3.347+.292*sin(i*.34)
            const bottom=f+4.336+.484*sin(i*2.19)+.237*cos(i*.351)
            B(x,(bottom+h)*.5,z,.023,h-bottom-.09,.022,0xadb3b8)
            for(let j=0;j<5;j++){
               const y=bottom+(j+.437)*(h-bottom-.237)/5
               const tone=(i*17-j*7)%3?light:0x848f9e
               B(x,y,z+.036,.062,.346+.471*abs(cos(i+j*.713)),.052,tone)
            }
         }
      }
      k.phases(surround)
      if(near)k.phases(reception,function strandsA(){chandelier(-59,0)},function strandsB(){chandelier(0,60)})
   }
   function northPavilion(W,Y,at){
      // The opposite corner has tall orange display panels, a recessed
      // entrance and a low stone crown continuous around West 44th.
      const D=26.804,y=at(0)+.044,H=Y-y,hw=W*.5,glass=H-1.513
      const oak=0xb57c42,trim=0x272729,frame=0x3a3b38
      function storefront(w,n,door){
         const d=w/n
         B(0,H-.694,-.216,w,.999,.583,stone)
         B(0,H-.156,-.167,w+.043,.225,.728,buff)
         B(0,glass+.193,-.097,w-.053,.398,.394,trim)
         B(0,-.386,-.18,w,1.032,.417,frame)
         for(let i=0;i<n;i++){
            const x=(i+.5-n*.5)*d
            B(x-d*.5,glass*.5,-.044,.123,glass+.126,.157,trim)
            if(!near){
               B(x,glass*.5,-.163,d-.094,glass,.087,i===0?0x92673f:0x403f38)
               continue
            }
            const entrance=door&&i===floor(n/2)
            P(x,glass*.5,-.149,d-.064,glass-.021,pane)
            if(i%2===1){
               B(x-d*.28,H-.736,.16,.169,.197,.353,frame)
               colm(x-d*.28,.289,H-.896,H-.819,.082,light,6)
            }
            if(entrance){
               B(x,3.101,.137,d+.302,.348,.782,trim)
               B(x,2.974,.413,d-.079,.037,.111,light)
               B(x,1.446,-1.529,d-.093,2.887,.077,0x4b4135)
               B(x,1.031,-.068,d-.012,.057,.143,silver)
               for(let j of [-.461,0,.461])B(x+j*d,1.468,-.044,.072,2.886,.153,frame)
               for(let s of S)R(x+s*.146,.891,.161,x+s*.146,1.805,.161,.028,bronze2,6)
            }else if(i===1||i===n-2){
               const x0=x+(i===1?.182:-.182)
               B(x0,2.161,-.892,d*.596,2.454,.122,0xf9f0dc)
               B(x0,2.696,-.819,d*.409,.661,.068,oak)
               for(let k=0;k<5;k++)B(x0,1.631+.118*k,-.812,d*(.279+.123*abs(cos(k))),.036,.067,0x6e573d)
               B(x0,.684,-.886,.068,.872,.065,silver)
               B(x0,.268,-.886,1.17,.12,.628,trim)
            }
         }
         if(door&&near){
            B(0,glass+.226,.182,4.976,.59,.242,0x2e4537)
            signage('street44',0,glass+.241,.327,4.385,.389)
         }
      }
      function enclosure(){
         B(0,-.33,-D*.5,W-.049,.61,D-.041,warm)
         B(0,glass+.193,-D*.5,W-.066,.255,D-.058,linen44)
         B(0,H-.195,-D*.5,W-.087,.252,D-.076,buff)
         B(0,glass*.5,-D+.218,W-.102,glass,.222,sill)
         B(-hw+.139,glass*.5,-17.511,.23,glass,18.573,sill)
         storefront(W,7,true)
         G(hw-.027,0,-D*.5,half,()=>storefront(D,10,false))
         G(-hw+.029,0,-4.067,-half,()=>storefront(8.112,3,false))
      }
      function displays(){
         for(let i=-3;i<=3;i++){
            const x=i*d,dark=i===-2||i===1
            glowWall(x,glass*.5,-D+.372,d-.014,glass-.069,0)
            glowWall(x,.003,-D*.5,d-.015,D-.321,2,0,-half)
            if(i!==1){
               B(x,glass*.523,-8.516,d-.047,glass-.263,.173,dark?0xb04f23:0xb28a5f)
               glowWall(x,glass*.523,-8.411,d-.142,glass-.485,dark?3:1)
               B(x,.627,-6.117,d-.273,1.064,1.305,oak)
               B(x,1.204,-6.107,d-.174,.096,1.447,cream)
               B(x,1.644,-6.076,.617,.442,.159,trim)
               B(x,1.38,-6.07,.083,.278,.098,trim)
               B(x+1.009,1.743,-8.349,.039,2.915,.063,bronze2)
            }
            for(let j=0;j<7;j++){
               const z=-2.376-j*3.196
               B(x,glass-.172,z,.394,.219,1.062,silver)
               B(x,glass-.292,z,.372,.035,.977,light)
            }
         }
         for(let j=0;j<4;j++){
            const z=-9.889-j*4.132
            B(hw-2.743,.432,z,1.336,.608,2.317,0x995632)
            B(hw-2.733,.786,z,1.354,.122,2.327,0xbf8055)
            B(hw-3.374,1.031,z,.214,.672,2.419,0xad6c44)
            B(hw-4.825,glass*.5,z,.618,glass-.037,.638,wash)
         }
      }
      const d=W/7,linen44=0xe2d4b8
      G(0,y,0,0,()=>{
         k.phases(enclosure)
         if(near)k.phases(displays)
      })
   }
   function lobby(W,h,at){
      const y=at(0),N=mark1155?3:mark1177?9:8
      const width=mark1177?1.312:mark1185?.946:1.324
      const pitch=(W-width)/N
      const span=mark1177?3:mark1185?2:1
      const center=span*pitch-width
      const high=h-y,frameColor=mark1177?cast:silver
      const inside=mark1155?0xe1dfd7:mark1177?0x846247:0xaba99e
      const screen=mark1155?1.914:mark1177?1.662:1.243
      B(0,h-.122,-3.681,W-.026,.237,7.621,mark1177?0x5f5145:paleGray)
      B(0,y-.469,-3.66,W-.137,.891,7.644,mark1177?rose:sill)
      B(0,(h+y-1.338)*.5,-7.394,W,high+1.338,.365,inside)
      for(let i=0;i<=N;i++){
         const u=(i-.5*N)*pitch
         if(abs(u)<center*.5-.15)continue
         const Y=at(u)-.496
         vertical(u,(h+Y)*.5,-.186,width,h-Y,stone)
         B(u,(h+Y)*.5,-1.192,width-.061,h-Y-.117,1.188,mark1177?cast:stone)
      }
      for(let s of S){
         B(s*(W*.5-.257),(h+y)*.5,-3.526,.43,high+1.433,6.328,stone)
         B(s*(center*.5+.19),(h+y)*.5,-2.423,.241,high,4.478,mark1177?cast:stone)
      }
      if(!near){
         B(0,(h+y-.91)*.5,-screen,W-.156,high+.91,.103,0x455459)
         return
      }
      const trim=mark1185?4.968:mark1177?5.359:3.26
      for(let i=0;i<N;i++){
         const x=(i+.5-.5*N)*pitch
         const threshold=abs(x)<center*.5,Y=at(x)-.113
         const glassW=threshold?pitch-.071:pitch-width+.21
         const top=y+trim,H=h-top-.228
         const posts=mark1155?5:mark1177?3:4
         if(!threshold){
            P(x,(top+Y)*.5,-screen,glassW,top-Y-.093,pane)
            B(x,Y+.156,-screen+.051,glassW,.322,.089,silver)
         }
         if(H>.194)P(x,top+.062+H*.5,-screen,glassW,H,pane)
         B(x,top,-screen+.03,glassW,.221,.164,frameColor)
         for(let j=0;j<=posts;j++){
            const u=x+glassW*(j/posts-.5),low=threshold?top+.051:Y
            B(u,(h+low)*.5,-screen+.018,.031,h-low-.069,.064,frameColor)
            if(mark1155)for(let q=1;q<5;q++){
               const v=low+(h-low)*q/5
               B(u,v,-screen+.066,.086,.084,.06,silver)
               if(j<posts)B(u+glassW*.5/posts,v,-screen+.011,glassW/posts,.019,.044,silver)
            }
         }
         for(let j=0;j<4;j++){
            const z=-.567-j*1.809
            B(x,h-.272,z,pitch*.626,.063,.167,light)
         }
         if(!threshold){
            const c=mark1177?0x664237:mark1155?0xce8760:mark1185?0xc1c6c2:0xb48f59
            B(x,y+1.199,-5.644,pitch-.521,2.653,.372,c)
            B(x,y+1.758,-5.425,pitch-.66,.074,.084,warm)
            for(let j=-1;j<=1;j++){
               const U=x+j*pitch*.207
               B(U,y+.493,-3.912,.903,.923,1.081,mark1185?0x868784:0x856042)
               B(U,y+.79,-3.811,.227,.028,.142,frame)
            }
         }
      }
      const n=mark1177||mark1185?4:2,radius=mark1177?1.131:mark1185?1.051:1.082
      for(let i=0;i<n;i++){
         const u=(i+.5-.5*n)*center/(n+.424)
         drum(u,y,-screen-radius*.713,radius,.438+.329*i)
      }
      const top=y+trim
      B(0,top-.163,-screen+.014,center,.286,.223,frameColor)
      // Frameless glass over the revolving doors. The transom and floor track
      // meet the drum rims so the entrance reads as a continuous threshold.
      const beam=mark1177?cast:mark1155?warm:silver,crossH=2.946
      const q=screen-.211
      B(0,y+crossH,-q,center,.134,.302,beam)
      B(0,y+.013,-q,center,.058,.197,frame)
      B(0,y+.018,-q-.791,center,.066,1.829,0x696967)
      if(trim>3.21){
         P(0,y+(crossH+trim)*.5,-q-.096,center-.053,trim-crossH-.108,pane)
         B(0,y+crossH+.045,-q+.141,center-.144,.033,.093,light)
      }
      for(let i=0;i<=n;i++){
         const u=(i-.5*n)*center/(n+.424),d=(i===0||i===n)?1:0
         const w=min(.774,center/(n+.424)-2*radius+.079)
         B(u,y+crossH*.5,-q-.119,.097,crossH,.169,beam)
         B(u,y+1.029,-q+.032,.165,.438,.137,frame)
         if(trim>3.21){
            B(u,y+(crossH+trim)*.5,-q+.031,.036,trim-crossH,.069,frameColor)
            B(u,y+trim-.195,-q+.042,.107,.096,.086,frameColor)
         }
         if(!d)P(u,y+1.466,-q-.141,w,2.797,pane)
         else{
            const sign=i===0?-1:1
            P(u+sign*.368,y+1.424,-q-.124,.829,2.711,pane)
            R(u+sign*.211,y+.814,-q+.049,u+sign*.211,y+1.885,-q+.049,.03,beam,6)
         }
      }
      for(let i=0;i<n;i++){
         const x=(i+.5-.5*n)*center/(n+.424)
         const z=-screen-radius*.713
         for(let side of S){
            const a=side*.552
            colm(x+sin(a)*radius,z+cos(a)*radius,y+.043,y+2.712,.043,beam,7)
         }
         colm(x,z,y+2.911,y+2.965,radius+.028,beam,15)
         B(x,y+1.141,z+radius+.015,.336,.083,.029,beam)
      }
      if(mark1185||mark1177){
         // Deep steel reveals and light concealed at the ceiling edge.
         for(let side of S){
            const u=side*(center*.5-.144)
            B(u,y+trim*.5,-screen+.255,.298,trim,.403,beam)
            B(u,y+trim-.148,-screen+.452,.214,.082,.047,light)
            B(u*.771,y+high*.432,-6.548,1.672,high*.783,.244,frame)
            for(let t=0;t<6;t++)B(u*.771+(t-2.5)*.269,y+high*.431,-6.391,.047,high*.749,.109,silver)
            B(u*.92,y+high-.359,-3.592,.108,.052,6.152,light)
            for(let j=0;j<3;j++){
               const x=side*(center*.5+pitch*(j+.5))
               if(abs(x)>W*.5-pitch*.359)continue
               B(x,y+high*.441,-6.918,pitch*.824,high*.717,.224,mark1177?0x76553b:0x525556)
               for(let t of S)B(x+pitch*.28*t,y+high*.444,-6.786,.056,high*.616,.101,mark1177?bronze2:paleGray)
            }
         }
         B(0,y+high-.362,-.503,center*.929,.063,.091,light)
         if(mark1185)for(let i=-2;i<=2;i++){
            const x=i*center*.219
            B(x,top+.012,1.511,.166,.062,3.913,frame)
            B(x,top-.024,1.537,.068,.025,3.624,light)
         }
      }
      if(!mark1185){
         const depth=mark1177?-screen+.399:-screen+.197
         B(0,top+.318,depth-.04,min(center+.092,5.643),.823,.171,mark1177?0x735033:mark1155?0x8b6147:frame)
         signage(String(number),0,top+.333,depth+.073,mark1177?3.824:2.279,.837)
      }else{
         const d=center+2.72
         B(0,top+.318,1.302,d,.486,4.624,silver)
         B(0,top+.338,3.572,d,.435,.099,frame)
         B(0,top+.052,3.468,d-.31,.061,.119,light)
         signage('1185',-d*.423,top+.35,3.636,1.072,.318)
         signage('six',-d*.231,top+.349,3.635,d*.257,.309)
      }
      desk(0,y+.037,-5.684,min(center-.431,8.679))
      for(let s of S){
         const u=s*center*.376
         B(u,y+high*.557,-7.08,center*.236,high*.712,.146,mark1185?0x474543:mark1155?0xcab295:0xb58355)
         B(u,y+high*.557,-6.971,center*.182,high*.673,.079,mark1185?0x515256:mark1155?0xe1d4c5:0x9c6549)
         B(u+s*center*.109,y+high*.51,-6.906,.083,high*.701,.064,light)
      }
   }
   // W 43rd at Sixth. The architect's ground-floor plan has the
   // revolving door on the short front with a continuous long return.
   // Coordinates below face into the hall from that entrance.
   const instruments=[
      [-5.612,-2.218,-1.072,1.045],[5.574,-2.212,-.581,.945],
      [-.092,-5.852,-.93,1.031],[-.024,-9.539,-.814,1],
      [-5.915,-10.98,-1.102,.911],[-5.921,-14.098,-1.08,.955],
      [-6.065,-17.224,-1.132,.948],[-6.142,-20.059,-1.065,.913],
      [-6.19,-22.673,-1.066,.899],[-6.565,-25.602,-1.093,.876],
      [5.582,-16.373,-1.027,.896],[5.428,-19.053,-1.013,.917],
      [5.44,-21.772,-.982,.949],[5.37,-24.452,-1.038,.885],[-.32,-25.865,.93,.931]
   ]
   function parquet(){
      if(materials.steinway)return materials.steinway
      const map=k.tex(768,512,c=>{
         const rnd=k.rng(1853)
         function pool(x,y,r,color,falloff){
            const light=c.createRadialGradient(x,y,.1,x,y,r)
            light.addColorStop(0,color);light.addColorStop(1,falloff)
            c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r)
         }
         // A single tile of individually cut end-grain blocks is
         // repeated below a unique wash of light and contact shadows.
         const colors=Array.from({length:48},(_,t)=>'rgb('+(188+t)+','+(135+t)+','+(82+t)+')')
         for(let row=0;row<32;row+=8)k.phases(function oakBlocks(){
            if(!row){c.fillStyle='#745037';c.fillRect(0,0,304,512)}
            for(let j=row;j<row+8;j++)for(let i=0;i<32;i++){
               const x=i*3,y=j*3,t=round(47*rnd())
               c.fillStyle=colors[t]
               c.fillRect(x,y,2.967,2.967)
               c.fillStyle=rnd()<.5?'#64311b38':'#fff7d73b'
               c.fillRect(x+.25,y+.399+1.741*rnd(),2.132,.413)
            }
         })
         // The tile is opaque and copied at integer offsets. Read its
         // pixels just once to avoid repeated snapshots of the full sheet.
         k.phases(function layOak(){
            const cut=c.getImageData(0,0,96,96)
            for(let j=0;j<6;j++)for(let i=0;i<4;i++)if(i||j)c.putImageData(cut,i*96,j*96)
         },function galleryLight(){
            c.save();c.beginPath();c.rect(0,0,304,512);c.clip()
            for(let i=0;i<4;i++)for(let j=0;j<9;j++)pool(i*77+36,31+j*56,43,'#ffdc89d5','#ffda7800')
            for(let [x,z,a,d]of instruments){
               c.save();c.translate(152+x*16.97,510+z*15.81);c.rotate(-a);c.scale(1,d)
               c.save();c.scale(1,1.443);pool(0,0,21,'#34180fd6','#17090400');c.restore()
               for(let [u,v]of [[-12,9],[12,9],[-6,-16],[0,22]])pool(u,v,5.5,'#2c1914e5','#371a0800')
               c.restore()
            }
            for(let x of [0,304]){
               const g=c.createLinearGradient(x,0,x===0?23:281,0)
               g.addColorStop(0,'#382514af');g.addColorStop(1,'#55342400')
               c.fillStyle=g;c.fillRect(x?281:0,0,23,512)
            }
            c.restore()
         },function bentwood(){
            c.fillStyle='#3e3122';c.fillRect(304,0,464,512)
            for(let i=0;i<14;i++)for(let j=0;j<14;j++){
               const x=305+i*16,y=146+j*16
               c.fillStyle=i%2?'#b2743c':'#aa682d'
               c.fillRect(x,y,15.01,15.21)
               c.beginPath();c.moveTo(x+2,y+15)
               c.bezierCurveTo(x+15,y+1,x+10,y+1,x+2,y)
               c.fillStyle='#7a4018';c.fill()
               c.beginPath();c.moveTo(x+1,y+15)
               c.bezierCurveTo(x+17,y+13,x+13,y+3,x+2,y)
               c.lineWidth=.974;c.strokeStyle='#ffce84';c.stroke()
               if((i+j)%3===1)pool(x+8,y+8,7.792,'#ffdc83ce','#ffcf8100')
            }
            for(let x of [417,646]){
               c.fillStyle='#bb9970';c.fillRect(x-111,372,221,139)
               pool(x,394,110,'#ffedd1ea','#e8a25000')
            }
            c.fillStyle='#c4b9a8';c.fillRect(533,146,233,224)
            pool(649,179,112,'#fff7e8','#faebdd00')
            pool(649,292,73,'#ffedde88','#fcddca00')
         },function goldLyre(){
            c.fillStyle='#161519';c.fillRect(304,0,464,144)
            c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe4a1'
            c.font='bold 28px Georgia';c.fillText('S T E I N W A Y   &   S O N S',536,107,407)
            c.save();c.translate(536,45)
            c.strokeStyle='#dfb065';c.lineWidth=2.524
            for(let s of S){
               c.save();c.scale(s,1)
               c.beginPath();c.moveTo(3,-25);c.bezierCurveTo(22,-33,3,-5,19,5)
               c.bezierCurveTo(37,16,15,38,3,21)
               c.bezierCurveTo(-1,15,11,10,11,18);c.stroke()
               c.beginPath();c.moveTo(18,-25);c.bezierCurveTo(14,-10,0,-17,0,-7);c.stroke()
               c.restore()
            }
            c.strokeRect(-13,-14,26,3);c.strokeRect(-8,5,16,2)
            c.lineWidth=1.057
            for(let i=-3;i<=3;i++){
               c.beginPath();c.moveTo(i*3.719,-13);c.lineTo(i*2.419,6);c.stroke()
            }
            c.restore()
         })
      },true)
      const mat=new T.MeshBasicMaterial({map,toneMapped:false})
      mat.name='1133 · oak and bentwood'
      mat.userData.noShadow=true
      k.onStageCancel?.(()=>{if(materials.steinway!==mat){mat.dispose();map.dispose()}})
      k.phases(function sealParquet(){
         materials.steinway=mat
         k.prepare?.queueTexture?.(map)
      })
      return mat
   }
   function concertGrand(i){
      const [x,z,yaw,length]=instruments[i],close=i<3||fine&&i<10
      const black=k.mat(0x151313,.159,.086),lacquer=0x171313,rim=0x49342a
      const ring=[[-.763,.573],[.765,.573],[.765,.187],[.727,-.003],
         [.621,-.114],[.496,-.168],[.372,-.251],[.282,-.362],[.226,-.557],
         [.173,-.893],[.122,-1.079],[.036,-1.221],[-.124,-1.313],
         [-.29,-1.354],[-.469,-1.342],[-.613,-1.269],[-.7,-1.154],
         [-.756,-.986],[-.763,-.811]].map(([u,v])=>[u,v<0?v*length:v])
      const lid=i%5===4?.506:.671,ct=cos(lid),st=sin(lid)
      const edge=([u,v],h)=>[-.763+(u+.763)*ct-h*st,1.011+(u+.763)*st+h*ct,v]
      const cloth=0x2d292a,brass=0xc79a52
      G(x,.002,z,yaw,()=>{
         // The curved rim, soundboard and propped lid share the same
         // grand outline. The lid hinges about the straight bass side.
         cap(ring,.918,0x986633)
         const lidGeometry=new T.BufferGeometry(),n=ring.length
         const points=ring.map(([a,b])=>new T.Vector2(a,b))
         const triangles=T.ShapeUtils.triangulateShape(points,[]).flat()
         const xyz=[...ring.flatMap(p=>edge(p,0)),...ring.flatMap(p=>edge(p,.037))]
         lidGeometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
         lidGeometry.setIndex([...triangles,...triangles.slice().reverse().map(j=>j+n)])
         lidGeometry.computeVertexNormals();k.add(lidGeometry,black)
         for(let j=0;j<n;j++){
            const a=ring[j],b=ring[(j+1)%n]
            wall(a[0],close?.683:.674,a[1],b[0],close?.989:.997,b[1],black)
            if(close){
               wall(a[0],.989,a[1],b[0],1.006,b[1],bronze)
               wall(a[0],.67,a[1],b[0],.683,b[1],rim)
            }
            face(edge(a,0),edge(b,0),edge(b,.037),edge(a,.037),j%4?rim:lacquer)
         }
         R(.432,.964,.083,...edge([.578,.188],-.008),.022,black,6)
         if(close){
            // Low treble and bass string fans below the brass plate.
            for(let j=0;j<21;j++){
               const u=-.675+j*.062
               const z=j<13?-1.113+.032*j:-.699+.079*(j-13)
               R(u,.932,.398,min(.167,u*.64-.095),.94,z*length,.004,0xf5dba7,3)
            }
            for(let j=0;j<5;j++){
               const start=-.639+j*.273
               R(start,.965,.394,start*.568-.159,.96,(-1.078+j*.184)*length,.025,brass,5)
            }
            B(0,.973,.393,1.337,.056,.077,brass)
            B(-.747,1.006,-.341,.031,.032,1.424,bronze2)
         }
         // Fallboard, music desk, keybed and 52 natural / 36 raised
         // key pattern. Start at A0 and end at C8.
         B(0,.661,.741,1.539,.125,.409,black)
         B(0,.739,.771,1.393,.033,.323,white)
         B(0,.843,.616,1.463,.171,.069,black)
         B(0,.92,.648,1.386,.011,.019,brass)
         B(0,.854,.657,.239,.014,.013,brass)
         B(0,1.133,.423,.802,.394,.033,black,0,-.193)
         B(0,.989,.506,.848,.051,.097,black)
         for(let s of S)B(s*.734,.748,.753,.083,.094,.362,black)
         if(close){
            const w=1.354/52
            for(let j=0;j<51;j++){
               const u=(j-25)*w
               P(u,.757,.791,.0025,.261,0x54413b,0,-half)
               if(j%7!==1&&j%7!==4)B(u,.774,.738,w*.73,.035,.178,lacquer)
            }
            if(i===1||i===5){
               for(let s of S){
                  B(s*.125,1.161,.464,.243,.297,.011,white,0,-.195)
                  for(let m=0;m<4;m++)B(s*.125,1.063+.059*m,.492-.012*m,.184,.011,.01,0x887965)
               }
            }
         }else B(0,.757,.696,1.337,.024,.073,lacquer)
         // Tapered legs and brass casters. A padded concert bench
         // sits at the keyboard with its separate four feet.
         for(let [u,v]of [[-.688,.509],[.688,.509],[-.325,-1.158*length]]){
            B(u,.366,v,.088,.532,.094,black)
            B(u,.556,v,.127,.209,.136,black)
            B(u,.635,v,.168,.085,.17,lacquer)
            B(u,.104,v,.109,.092,.112,black)
            R(u-.05,.036,v,u+.051,.036,v,.035,bronze2,6)
         }
         for(let s of S){
            R(.069*s,.177,.486,.073*s,.625,.478,.023,black,5)
            R(.075*s,.192,.441,.252*s,.67,.212,.014,black,5)
            for(let v of [1.233,1.549])B(s*.352,.214,v,.056,.44,.055,black)
         }
         B(0,.131,.506,.242,.111,.116,black)
         for(let j=-1;j<=1;j++)B(j*.059,.085,.604,.037,.021,.142,brass,0,.086)
         B(0,.397,1.391,.842,.083,.427,black)
         B(0,.467,1.391,.856,.097,.453,cloth)
         if(close)for(let s of S){
            R(s*.413,.424,1.385,s*.467,.424,1.385,.029,bronze,7)
            for(let i=-2;i<=2;i++)colm(i*.127,1.391+s*.096,.509,.519,.017,lacquer,5)
         }
      })
   }
   function pianoHall(W,h,at){
      const y=at(0)+.026,H=h-y,D=32.149,b=W*.5,top=H-1.324,clear=top-.236
      const cased=0x26272a,blackened=0x17191c,base=0x413e3b,
         caramel=0x91623c,oak=0xc59461,linen=0xfff4de,dark=0x645247
      const paper=near?parquet():null
      const tile=(x,y,z,w,h,u,v,sw,sh,rot=0,tilt=0)=>{
         const U=(u+sw)/768,V=1-(v+sh)/512
         const uv=plane.attributes.uv
         uv.setXY(0,u/768,1-v/512);uv.setXY(1,U,1-v/512)
         uv.setXY(2,u/768,V);uv.setXY(3,U,V)
         k.add(plane,paper,M.makeRotationFromEuler(new T.Euler(tilt,rot,0,'YXZ')).scale(V3.set(w,h,1)).setPosition(x,y,z))
      }
      const V3=new T.Vector3(),plane=new T.PlaneGeometry()
      function front(){
         B(0,H-.677,-.151,W+.231,1.361,.562,0xb9b2a6)
         B(0,top+.347,.146,W+.171,1.097,.049,stone)
         B(0,top-.076,.021,W+.153,.166,.411,cased)
         B(0,H-.137,-.076,W+.303,.148,.817,buff)
         const door=3.57
         B(0,clear-1.052,-.291,2*door,2.104,1.038,blackened)
         if(near)tile(0,clear-1.017,.237,2*door-.085,2.023,305,1,462,142)
         for(let s of S){
            const x=s*(b+door)*.5,w=b-door-.073
            B(x,-.323,-.114,w,.916,.328,cased)
            B(door*s,(clear-.669)*.5,-.197,.231,clear+.687,.665,blackened)
            B((b-.126)*s,(clear-.376)*.5,-.184,.218,clear+.427,.318,cased)
            B(x,clear+.021,-.014,w,.154,.258,base)
            B(x,clear*.5,-.079,.078,clear,.129,cased)
            if(near){
               P(x,clear*.5,-.102,w,clear-.183,pane)
               B((b-.658)*s,clear*.5,-.862,.544,clear,.563,linen)
               B((b-.658)*s,.086,-.864,.578,.166,.596,base)
            }else B(x,clear*.5,-.299,w,clear-.15,.083,0x51443c)
         }
         const height=clear-2.104
         B(0,height-.034,-.531,7.062,.091,1.439,bronze2)
         B(0,-.327,-.197,7.1,.619,.837,plinth)
         if(!near)return
         for(let j=-1;j<=1;j++){
            const x=j*2.245
            B(x,height*.5,-.336,2.192,.064,.088,base)
            P(x,height*.5,-.393,2.167,height-.106,pane)
         }
         for(let i of [-3,-1,1,3]){
            B(i*1.091,height*.5,-.344,.067,height-.08,.092,blackened)
            if(abs(i)===1){
               R(i*1.259,.878,-.231,i*1.259,1.612,-.231,.031,bronze2,6)
               B(i*1.173,1.212,-.299,.174,.106,.134,blackened)
            }
         }
         const turnY=height-.531,cz=-1.431
         colm(0,cz,turnY,turnY+.149,1.129,cased,18)
         colm(0,cz,turnY+.167,turnY+.19,1.089,bronze,18)
         colm(0,cz,.02,turnY,.057,blackened,7)
         G(0,0,cz,.791,()=>{
            for(let angle of [0,half])G(0,0,0,angle,()=>{
               B(0,.068,0,2.139,.086,.078,cased)
               B(0,1.142,0,2.081,.049,.076,cased)
               B(0,turnY-.063,0,2.139,.086,.078,cased)
               for(let s of S)B(s*1.037,turnY*.5,0,.051,turnY,.083,cased)
            })
         })
         for(let j=-2;j<=2;j++){
            const x=j*3.873
            B(x,top+.563,.298,.197,.162,.283,cased)
            colm(x,.406,top+.464,top+.537,.079,light,7)
            P(x,top+.377,.182,.014,.487,0x8f877c)
         }
      }
      function glazing(W,n){
         const d=W/n
         B(0,H-.693,-.124,W,1.345,.425,buff)
         B(0,H-.791,.108,W-.042,1.055,.063,stone)
         B(0,H-.086,-.043,W+.052,.117,.477,sill)
         B(0,top-.147,.031,W-.083,.18,.315,blackened)
         B(0,-.337,-.142,W,.994,.307,cased)
         B(0,.031,.058,W-.102,.035,.128,frame)
         for(let j=0;j<n;j++){
            const x=(j+.5-n*.5)*d
            B(x-d*.5,clear*.5,-.082,.094,clear,.192,cased)
            if(near){
               P(x,clear*.5,-.132,d-.068,clear-.148,pane)
               if(j%2===1){
                  B(x-d*.5,top+.542,.216,.202,.166,.284,cased)
                  colm(x-d*.5,.319,top+.427,top+.468,.082,light,6)
               }
            }else B(x,clear*.5,-.195,d-.055,clear-.143,.095,0x51443c)
         }
         B(0,clear-.073,-.102,W,.164,.381,cased)
      }
      function side(){
         G(-b+.021,0,-D*.5,-half,()=>glazing(D,13))
         G(b-.029,0,-4.052,half,()=>glazing(8.104,3))
         G(-b+3.098,0,-D,PI,()=>glazing(6.201,2))
         B(0,H-.458,-D*.5,W-.079,.782,D-.074,buff)
         if(!near){
            B(0,clear*.5,-.465,7.14,clear,.147,0x534539)
            return
         }
         for(let j=1;j<=4;j++){
            const z=-D*j/4+.537
            B(-b+.821,clear*.5,z,.556,clear,.522,linen)
            B(-b+.821,.077,z,.569,.155,.565,dark)
         }
      }
      function finish(){
         B(0,-.343,-D*.5,W-.108,.665,D-.12,plinth)
         tile(0,.005,-D*.5,W-.134,D-.041,1,1,302,510,0,-half)
         const back=-D+.174
         B(0,clear*.5,back,W,.01+clear,.286,linen)
         for(let i=-2;i<=2;i++){
            const x=i*W*.197
            tile(x,clear*.5,back+.174,W*.197,clear,534,148,231,220)
            if(abs(i)<=1){
               B(x,1.793,back+.417,2.346,3.587,.214,0x51371f)
               P(x,1.803,back+.552,2.204,3.397,0x302a25)
            }
         }
         // A solid north wall behind the side entrance and balcony.
         B(b-.193,clear*.5,-20.095,.219,clear,24.017,linen)
         for(let j=0;j<6;j++){
            const z=-10.074-j*4.005
            tile(b-.331,clear*.5,z,4.003,clear,534,148,231,220,-half)
            if(j%2===0){
               B(b-.409,1.798,z,.106,3.604,2.215,0x3a3128)
               B(b-.462,1.802,z,.027,3.473,2.053,0x816749)
            }
         }
         for(let z of [-1.645,-7.922,-13.545,-21.158,-27.127]){
            B(2.499,clear*.5,z,.688,clear,.689,linen)
            B(2.499,.095,z,.71,.172,.71,0xbaa88e)
            tile(2.499,clear*.5,z+.351,.683,clear-.148,601,155,96,195)
         }
         B(6.571,.523,-5.659,3.396,1.033,1.087,0x604231)
         B(6.571,1.056,-5.659,3.583,.063,1.143,cream)
         B(6.526,1.356,-5.651,.652,.436,.087,blackened)
         B(6.526,1.189,-5.731,.237,.329,.199,lead)
      }
      function overhead(){
         B(0,clear+.091,-D*.5,W-.172,.131,D-.282,linen)
         // The open slot over the stairs interrupts the oak baffle grid.
         for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
            const x=i*4.73,z=-3.096-j*5.137
            if(!i&&j===3)continue
            tile(x,clear-.026,z,4.727,5.135,306,147,222,222,0,half)
            for(let a of S){
               B(x+a*2.338,clear-.101,z,.036,.166,5.105,caramel)
               B(x,clear-.082,z+a*2.545,4.65,.136,.049,oak)
               for(let b of S){
                  const u=x+a*1.106,v=z+b*1.229
                  colm(u,v,clear-.278,clear-.065,.091,0x756555,6)
                  colm(u,v,clear-.296,clear-.273,.086,light,9)
               }
            }
         }
         for(let j=0;j<11;j++){
            const z=-1.422-j*2.831
            colm(-b+1.264,z,clear-.181,clear+.008,.102,lead,6)
            colm(-b+1.264,z,clear-.211,clear-.176,.093,light,7)
         }
      }
      function lounge(){
         const x=.247,z=-17.739
         B(x,.033,z,3.051,.054,6.20,0xb89f7c)
         B(x,.075,z,2.982,.041,6.124,0x645347)
         for(let side of S){
            R(x+side*1.532,.966,z-3.103,x+side*1.532,.966,z+3.101,.027,bronze2,6)
            for(let j=-2;j<=2;j++){
               R(x+side*1.532,.029,z+j*1.548,x+side*1.532,.955,z+j*1.548,.026,silver,5)
            }
         }
         P(x,.527,z+3.137,3.024,.871,pane)
         B(x,.957,z+3.137,3.119,.044,.067,bronze2)
         // A cluster of suspended colored-glass rods over the stair.
         const colors=[0x66b2bc,0x7679b0,0xd9b34c,0x93c08f,0xeab7b9,0x7099bc]
         for(let j=0;j<(fine?47:23);j++){
            const angle=j*2.399,r=.76*Math.sqrt((j+1)/48)
            const u=x+r*cos(angle),v=z+r*sin(angle),h=.184+.762*abs(sin(j*1.41))
            R(u,h,v,u,clear,v,.013,cream,4)
            for(let k=0;k<5;k++){
               const y=h+k*.742+.147*cos(j*7.128)
               R(u,y,v,u,y+.531,v,.032,colors[(k+j)%6],4)
            }
         }
         B(0,.044,-12.833,3.653,.037,2.149,0xd3bc91)
         B(0,.337,-12.84,.639,.511,1.639,0x8e6a51)
         B(0,.613,-12.84,.74,.098,1.737,cream)
         for(let side of S){
            B(side*1.26,.361,-12.835,.924,.392,1.773,0x744a36)
            B(side*1.26,.51,-12.835,.879,.154,1.649,0xb4694c)
            B(side*1.668,.621,-12.835,.206,.78,1.745,0x734431)
            for(let z of [-12.033,-13.623])B(side*1.26,.563,z,.92,.494,.181,0x8d5541)
         }
      }
      G(0,y,0,0,()=>{
         k.phases(front,side)
         if(!near)return
         k.phases(finish,overhead,lounge)
         for(let j=0;j<instruments.length;j++)k.phases(function instrument(){concertGrand(j)})
      })
   }
   function mezzanine(i,W,h,at){
      const Y=at(0),rise=h-Y
      const side=mark1185&&(i===1||i===3),loading=i===9&&mark1155||mark1177&&i===1&&W>35
      const pitch=mark1155?5.814:mark1177?5.653:6.691
      const n=max(1,round(W/pitch)),d=mark1177?1.053:.728
      const m=(W-d-.198)/n,bottom=min(at(-W*.5),at(W*.5))-.479,top=min(Y+5.741,h-.896)
      const tint=mark1155?black:mark1177?rose:mark1185?paleGray:sill
      const deep=W>11.24?5.682:1.611
      part(0,(h+bottom)*.5,-deep,W-.224,h-bottom,.243,mark1155?0x8c7c70:mark1177?0x735445:0x9b9386,mark1185&&i===1?61:63)
      B(0,top-.122,-deep*.476,W-.217,.177,deep,mark1177?rose:paleGray)
      B(0,(h+top)*.5+.023,-.527,W-.218,h-top,.737,tint)
      B(0,bottom+.15,-deep*.417,W-.229,.361,deep*.937,0xb9b4a2)
      B(0,h-.196,-.051,W-.143,.39,.363,mark1177?rose:stone)
      const H=top-bottom
      for(let j=0;j<=n;j++){
         const x=(j-n*.5)*m
         vertical(x,(bottom+h)*.5,-.187,d,h-bottom,tint)
         if(j===n)continue
         const u=x+m*.5,M=m-d+.159,y=at(u)
         if(h-top>2.117){
            const w=M-.184,v=top+.768,t=h-.319
            face([u-w*.5,v,-.124],[u+w*.5,v,-.124],[u+w*.5,t,-.124],[u-w*.5,t,-.124],panel,3,max(1,round((t-v)/3.691)),mark1155?10:9,.439,.77)
            if(near)for(let a of S)B(u+a*w/6,(v+t)*.5,-.05,.059,t-v,.184,frame)
         }
         const cargo=loading&&j>=3&&j<=5
         if(!near||cargo){
            B(u,(top+bottom)*.5,-.253,M,H,.247,cargo?0x555755:0x394344)
            if(cargo&&near)for(let i=1;i<23;i++)
               B(u,bottom+H*i/23,-.114,M-.219,.048,.076,0x413e3b)
            continue
         }
         P(u,(top+bottom)*.5,-.111,M,H,pane)
         B(u,top-.426,-.071,M,.297,.311,mark1177?cast:frame)
         B(u,top-1.979,-.117,M,.076,.169,frame)
         B(u,y+.114,-.123,M,.522,.213,mark1177?blush:frame)
         for(let a of S){
            B(u+a*M/6,(top+bottom)*.5,-.066,.066,H,.138,frame)
            if(j===floor(n*.5))R(u+.19*a,y+.916,.007,u+.19*a,y+1.683,.008,.029,silver,6)
         }
         B(u,top-.246,-deep*.572,M*.667,.069,.197,light)
         if(deep<2)continue
         const q=mark1177?0x81644a:mark1185?0x504943:0x71543f
         B(u,y-.169,-deep*.527,M+.443,.289,deep-.14,mark1177?tile:paleGray)
         B(u,y+2.196,.518-deep,M-.214,3.943,.248,q)
         if(side){
            B(u,y+.767,-2.913,M-.515,1.269,.954,wood)
            B(u,y+1.372,-2.869,M-.36,.129,1.107,frame)
            B(u,y+2.729,.752-deep,M-.756,1.374,.244,0x5a4237)
            for(let k=0;k<4;k++)B(u,y+2.318+k*.228,.893-deep,(M-1.243)*(.617+.238*sin(j+k*.785)),.046,.076,warm)
            B(u,y+1.649,-2.767,.733,.541,.17,black)
         }else{
            const color=mark1155?frame:mark1177?blush:sill
            B(u,y+.575,-3.331,M-.377,.913,.761,color)
            for(let k=0;k<3;k++){
               const U=u+(k-1)*M*.254
               const tone=[0xd4b17a,0x9a5f4a,0x7a8e8b,0x43464d][(j+k)%4]
               B(U,y+2.439,.773-deep,M*.214,2.563,.199,tone)
               B(U,y+1.073,-3.291,.431+.062*k,.086,.308,0x392b21)
               colm(U,-3.312,y+1.13,y+1.396+.086*cos(k+j),.121,tone,8)
            }
         }
      }
      if(!near)return
      if(mark1185&&i===1){
         B(W*.298,Y+4.124,.132,7.149,.841,.318,0x5a483b)
         signage('carnegie',W*.298,Y+4.119,.315,5.161,.517)
      }
   }
   // Simon & Schuster. A continuous 12-bay vertical recess spans
   // the full upper shaft. Lower Art Deco wings project to the sidewalk.
   const buff=0xcac1b1,lead=0x434445,plinth=0x6d665f,wash=0xe6dfcf
   function bookWall(a,b,lo,hi,W,continuous=false){
      const y=base+lo,Y=base+hi,H=Y-y
      if(W<1.714||H<2.139){
         wall(a[0],y,a[1],b[0],Y,b[1],buff)
         return
      }
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
      const west=abs(a[0]-b[0])<.142&&x< -598.4
      const pier=west&&x< -602.8&&x> -603.6&&W>33
      if(!continuous&&lo>=8.799&&(
        pier||west&&x< -606&&W>12.9||
        west&&x> -599&&lo>=25.69&&W>8.4))return
      const front=west||abs(a[1]-b[1])<.17&&(z< -470||z> -426)
      const n=pier?12:west&&x< -606.01&&W>12.9&&W<15?4:max(1,round(W/2.82))
      const rows=max(1,round(H/3.583)),d=W/n,h=H/rows
      face([a[0],y,a[1]],[b[0],y,b[1]],[b[0],Y,b[1]],[a[0],Y,a[1]],panel,n,rows,2,.259,.512)
      if(far||!front||W<4.09)return
      edge(a,b,()=>{
         const w=min(1.271,d*.449)
         for(let j=0;j<=n;j++){
            const side=j===0?1:j===n?-1:0
            const u=(j-n*.5)*d+side*(w*.25+.017)
            B(u,(Y+y)*.5,.037,side?w*.5-.045:w,H-.023,.228,buff)
            if(!near)continue
            if(!side){
               B(u+w*.466,(Y+y)*.5,.143,.047,H-.058,.07,0xaba398)
               B(u-w*.466,(Y+y)*.5,.14,.041,H-.06,.069,0xe2d9cc)
            }
            if(j===n||!continuous&&lo>35.1)continue
            const center=(j+.5-n*.5)*d,width=d-w-.032
            for(let i=0;i<=rows;i++){
               const thick=min(1.436,h*.373)*(i===rows||!i?.5:1)
               const p=y+i*h+(i===rows?-.5:!i?.5:0)*thick
               P(center,p,.028,width,thick-.021,lead)
               if(p>base+32.54||!fine)continue
               for(const side of S)P(center+side*width*.271,p,.051,.059,thick-.04,0x545658)
               if(i<rows)P(center,y+(i+.5)*h,.04,width,.071,0x424444)
            }
         }
      })
   }
   function westSpine(){
      bookWall([-603.25,-463.985],[-603.186,-430.085],8.8,84.5,33.9,true)
      bookWall([-606.239,-477.489],[-606.206,-463.981],8.8,25.7,13.508,true)
      bookWall([-606.163,-430.061],[-606.142,-416.674],8.8,25.7,13.387,true)
      bookWall([-598.686,-473.842],[-598.668,-463.989],25.7,76.7,9.853,true)
      bookWall([-598.589,-430.091],[-598.569,-420.698],25.7,76.7,9.393,true)
   }
   function bookRetail(l,r,Y,at,shop,sign=true){
      const u=(l+r)*.5,w=r-l,h=at(u),bank=shop==='bank48'
      const base=min(h-.224,at(l),at(r)),top=Y-(bank?3.194:3.689)
      const threshold=base+.21,H=top-threshold
      const stone=bank?0x675046:0xb8a993
      B(u,base-.373,-.41,w,1.088,1.028,plinth)
      B(u,(Y+top)*.5,-.319,w,Y-top,.879,buff)
      B(u,(base+top)*.5,-2.95,w,top-base+.175,.312,stone)
      B(u,base+.134,-1.53,w,.209,2.971,stone)
      B(u,top-.046,-1.468,w-.129,.091,2.883,cream)
      for(const side of S){
         const x=u+side*w*.5
         B(x-side*.522,(Y+base-1.122)*.5,-.997,1.035,Y-base+1.12,2.189,buff)
         if(near)B(x-side*1.067,(top+threshold)*.5,-.061,.064,H,.168,bronze)
      }
      const n=max(3,round((w-2.2)/2.25)),d=(w-2.2)/n,door=bank?floor(n/2):n-1
      if(!near)return
      B(u,threshold+.027,-.011,w-2.181,.085,.218,bronze2)
      B(u,top-.093,-.083,w-2.197,.114,.373,bronze)
      B(u,h+2.843,-.103,w-2.21,.049,.168,bronze)
      for(let j=0;j<n;j++){
         const x=u+(j+.5-n*.5)*d,y=at(x)
         const post=x-d*.5
         if(j)B(post,(top+threshold)*.5,-.069,.054,H,.115,bronze)
         glowWall(x,(top+threshold)*.5,-2.751,d-.072,H-.148,bank?3:0)
         glowWall(x,threshold+.043,-1.413,d-.036,2.551,bank?5:2,0,-half)
         if(bank&&j%2===0){
            colm(x,-1.513,top-.667,top-.07,.025,bronze,5)
            colm(x,-1.513,top-.732,top-.661,.475,bronze2,12)
            colm(x,-1.513,top-.87,top-.717,.414,light,12)
         }else if(!bank&&fine){
            for(const side of S)colm(x+side*.438,-1.841,top-.261,top-.154,.096,light,7)
         }
         if(j===door){
            B(x,(y+top)*.5,-2.522,d-.239,top-y-.323,.061,0x2c2521)
            P(x,y+1.25,-.285,d-.157,2.491,0x513e2f)
            B(x,y+2.587,.078,d+.051,.109,.468,bronze2)
            for(let side of S){
               B(x+side*d*.472,y+1.36,.052,.103,2.45,.165,bronze2)
               B(x+side*.172,y+1.174,.085,.049,.977,.112,bronze2)
            }
         }else if(bank){
            B(x,h+.711,-1.854,d-.173,1.113,.647,0x684333)
            B(x,h+1.236,-1.803,d-.027,.12,.741,0xad8c64)
            for(let m=0;m<4;m++){
               B(x,h+2.279+.352*m,-2.69,d*.677,.037,.059,wash)
            }
         }else{
            // A dress form behind each bronze mullion. Dark fabric falls
            // in front of a separate brightly lit textile on the rear rack.
            const c=[0x695946,0xd5beac,0x343441,0xd08877,0x836448][j%5]
            P(x,h+2.336,-2.537,d*.558,2.807,j%2?0xb07254:0x67596b)
            B(x,h+.399,-1.209,d*.643,.239,.659,cream)
            for(let s of S)R(x+.088*s,h+.51,-1.277,x+.086*s,h+1.362,-1.311,.064,0x453e36,6)
            colm(x,-1.31,h+1.061,h+1.373,.263,c,8)
            colm(x,-1.31,h+1.377,h+1.912,.181,c,8)
            colm(x,-1.31,h+1.877,h+1.968,.216,c,8)
            colm(x,-1.31,h+1.93,h+2.038,.088,wash,6)
            colm(x,-1.31,h+2.042,h+2.248,.118,wash,8)
            for(let s of S)R(x+s*.187,h+1.876,-1.311,x+s*.286,h+1.402,-1.26,.055,c,6)
         }
         P(x,(top+threshold)*.5,-.019,d-.052,H-.063,pane)
      }
      if(sign){
         const span=bank?5.124:2.873
         B(u,top+.451,.156,span+.277,.68,.137,bank?0x493933:0x554f45)
         signage(shop,u,top+.448,.235,span,.446)
      }
      const lights=round((w-2.62)/4.417)
      for(let j=0;j<=lights;j++){
         const x=u+(j/lights-.5)*(w-2.624)
         B(x,Y-1.499,.209,.462,.694,.399,lead)
         B(x,Y-1.745,.227,.594,.236,.505,0x302f2e)
         P(x,Y-1.869,.227,.474,.342,light,0,-half)
      }
   }
   function bookFlags(Y){
      const green=near?window.CityBotanical?.(k,{name:'1230 · parapet',seed:8479}):null
      const h=Y+.155
      B(0,h,-1.477,33.721,.366,1.336,0x2d4331)
      if(green){
         for(let j=-14;j<=14;j++)green.add('laurel',j*1.143,h+.116,-1.462,1.338,.538+.063*cos(j*.573))
         green.flush()
      }
      for(let side of S){
         const x=side*5.747
         const a=Y+1.054,b=a+3.243
         B(x,a,-2.394,.247,1.367,.517,lead)
         R(x,a,-2.793,x,b,3.582,.057,0x887c62,8)
         colm(x,3.568,b-.071,b+.138,.099,bronze2,8)
         if(!near)continue
         // A turned edge and a slightly deeper fold at the fly end
         // keep the cloth legible on the crossing from the old plaza.
         const point=(u,v)=>{
            const t=u*4.812+.751*side
            return [x-.65*v+.265*sin(t+v*.648)*(.344+v),b-.16-3.367*v-1.277*u+.097*cos(t+v),
               3.383-2.583*u+.457*v+.128*sin(t)]
         }
         const strip=(u,U,v,V,c)=>{
            const a=point(u,v),b=point(U,v),d=point(u,V),e=point(U,V)
            face(a,b,e,d,c);face(d,e,b,a,c)
         }
         for(let j=0;j<13;j++)for(let i=0;i<5;i++){
            const tone=i<2&&j<7?0x233958:j%2?0xede8d6:0x972636
            strip(i/5,(i+1)/5,j/13,(j+1)/13,tone)
         }
         if(fine)for(let j=0;j<6;j++)for(let i=0;i<4;i++){
            const [u,v,w]=point((i+.211+(j%2)*.5)/10,(j+.536)/11.613)
            R(u-.05,v,w,u+.05,v,w,.026,white,4)
         }
      }
   }
   function bookVestibule(Y,at){
      const y=at(0),r=6.899,H=Y-.989,lintel=y+3.055
      const trim=0xaf935b,night=0x3d3531
      // Lift the inner brass footwall to meet the sloping pavement.
      B(0,(y+H)*.5,-4.884,r*2,H-y+.991,.226,night)
      B(0,y-.288,-2.631,r*2,.536,4.532,plinth)
      B(0,H-.125,-2.418,r*2,.216,4.834,0xd5c7a7)
      B(0,lintel-.176,-.306,2*r,.456,.984,0x594b3c)
      B(0,lintel+.053,-.293,2*r+.042,.055,1.101,trim)
      B(0,H+.544,.192,6.534,.896,.198,lead)
      if(!near)return
      signage('publisher',0,H+.531,.314,6.096,.391)
      signage('publisher',0,lintel-.154,.216,4.633,.229)
      for(let j=-3;j<=3;j++)for(let k=0;k<5;k++){
         const x=j*1.775,z=-.539-k*.905
         colm(x,z,H-.251,H-.223,.152,light,7)
      }
      B(0,H-.286,-2.611,.211,.041,4.237,light)
      for(let j=-3;j<=3;j++){
         const x=j*1.899
         glowWall(x,(H+y-.236)*.5,-4.721,1.853,H-y-.263,0)
         glowWall(x,y-.003,-2.571,1.881,4.248,2,0,-half)
         B(x-.933,(H+y-.329)*.5,-4.672,.045,H-y-.275,.052,trim)
      }
      for(let s of S){
         const dx=s*5.543,f=at(dx)
         B(s*(r-.137),(H+y)*.5,-2.324,.225,H-y+1.369,4.827,buff)
         B(s*3.495,(H+y)*.5,-3.411,.48,H-y+.411,.631,0xb39f80)
         B(dx,f+1.317,-2.185,2.505,3.411,.086,0x443732)
         B(dx,lintel-.048,-.146,2.803,.641,1.087,0x5d5343)
         B(dx,lintel+.234,-.128,2.813,.085,1.197,bronze2)
         signage('1230',dx,lintel-.062,.422,.981,.236)
         const doorTop=lintel-.391
         for(let i=-3;i<=3;i++){
            const u=dx+sin(i*.403)*1.119
            const d=-1.135+cos(i*.403)*1.084
            R(u,f-.079,d,u,doorTop,d,.036,trim,6)
            if(i===3)continue
            const b=dx+sin((i+1)*.403)*1.119,z=-1.135+cos((i+1)*.403)*1.084
            face([u,f-.066,d],[b,f-.066,z],[b,doorTop,z],[u,doorTop,d],pane)
            R(u,f+1.138,d,b,f+1.138,z,.023,trim,5)
         }
         G(dx,f,-1.117,.351*s,()=>{
            B(0,1.25,0,.127,2.589,.124,bronze2)
            for(let a of S){
               B(a*1.009,1.25,0,.064,2.59,.075,trim)
               B(a*.524,1.07,0,1.021,.051,.075,trim)
               B(a*.524,2.433,0,1.011,.071,.075,trim)
            }
         })
         const q=s*3.144
         colm(q,-1.199,y-.29,y+.607,.341,cream,12)
         for(let j=0;j<9;j++){
            const d=j*2.317,u=q+cos(d)*.475,v=-1.199+sin(d)*.462
            R(q,y+.552,-1.199,u,y+1.671+.32*cos(j),v,.031,0x485639,5)
            B(u,y+1.652+.273*cos(j),v,.121,.442,.192,0x3f582e)
         }
         B(s*1.588,y+.382,-1.922,2.011,.386,.836,0x987963)
         B(s*1.588,y+.691,-2.297,2.011,.641,.207,0xc0a98e)
         // Two low displays of books inside the publisher's vestibule.
         const timber=0x654a32
         B(s*1.588,y+.823,-3.121,1.471,1.683,.317,timber)
         const covers=[0xa34631,0x5b5d52,0xe2c698,0x343338,0x7a9788,0xcf9e5a]
         for(let j=0;j<4;j++){
            const h=y+.253+j*.361
            B(s*1.588,h,-2.933,1.497,.068,.266,0xa88b61)
            for(let n=0;n<8;n++){
               const u=s*1.588+(n-3.5)*.166,H=.218+.085*abs(cos(j*3.78+n))
               B(u,h+.032+H*.5,-2.865,.138,H,.115,covers[(j*7+n)%6])
               B(u,h+H*.828,-2.798,.106,.024,.02,n%2?cream:0x473523)
            }
         }
         colm(s*2.098,-2.958,y+1.649,y+2.164,.026,trim,6)
         colm(s*2.098,-2.958,y+2.138,y+2.388,.242,light,10)
         colm(s*2.098,-2.958,y+2.393,y+2.439,.241,trim,10)
      }
      for(let j=-3;j<=3;j++){
         const x=j*1.98
         B(x,(H+lintel)*.5,.018,.044,H-lintel-.096,.087,trim)
         P(x,(H+lintel)*.5-.024,-.074,1.919,H-lintel-.166,pane)
      }
      B(0,H-1.873,.069,13.819,.039,.127,trim)
      for(let j=-1;j<=1;j++){
         const x=2.742*j,h=at(x)
         B(x,h-.223,-1.759,2.742,.411,3.834,0x85735b)
         B(x,h+.118,.019,2.743,.224,.205,trim)
         P(x,(lintel+h)*.5-.107,-.083,2.721,lintel-h-.489,pane)
         B(x-1.361,(lintel+h)*.5-.116,-.023,.039,lintel-h-.426,.069,trim)
      }
   }
   function flankConcourse(d,Y,at){
      const bank=d>0,u=d*11.913,W=9.991,y=at(u)
      const top=Y-.991,n=4,a=W/n,stone=0xdacfbb
      B(u,(top+y)*.5,-2.927,W,top-y+2.148,.261,bank?0x6d4b36:stone)
      B(u,y-.412,-1.423,W,.663,3.036,0x70665a)
      B(u,top-.061,-1.327,W,.124,2.911,bank?0x8c6847:stone)
      for(let j=0;j<n;j++){
         const x=u+(j+.5-2)*a,v=x-a*.5,H=at(x)
         const stair=j===0&&!bank
         B(v,(y+top)*.5,.014,.067,top-y+1.918,.132,bronze2)
         if(stair){
            // Glazed street return beside the subway stair. The
            // underground concourse is outside the walking model.
            B(x,H+1.128,-2.557,a,3.934,.052,0x2e2c27)
            B(x,H+2.996,.082,a,.116,.229,lead)
            if(near){
               B(x,H+2.982,-1.242,a,.161,2.653,lead)
               B(x,H+2.889,-.762,1.473,.035,.181,light)
               B(x,H+2.859,-2.171,1.227,.035,.159,light)
               B(x,H+2.079,-2.441,a,.238,.186,frame)
               B(x,H+1.954,-2.317,1.891,.072,.254,light)
               for(let j=0;j<3;j++){
                  const w=a-.236-.239*j
                  B(x,H+.123-.075*j,-.163-.329*j,w,.124,.301,0x655947)
                  B(x,H+.177-.075*j,-.027-.329*j,w,.038,.048,bronze2)
               }
               for(let t of S){
                  const l=x+t*1.082
                  R(x+t*.952,H+.991,-.032,x+t*.951,H-.109,-2.311,.047,silver,6)
                  B(l,H+1.461,-1.188,.145,3.126,2.583,0x8c7d6b)
                  B(l,H+1.461,-.074,.137,3.079,.404,bronze2)
                  for(let j=0;j<4;j++)B(l-t*.063,H+.683*j+.479,-1.337,.057,.024,2.473,frame)
               }
               const l=x-1.267
               B(l,H+2.968,.563,.166,.522,1.103,ink)
               for(let s of S)signage('metro',l+.092*s,H+2.96,.613,.937,.254,s*half)
            }
         }else{
            B(x,H-.152,-.082,a-.043,.708,.379,0x8f7e69)
         }
         if(!near)continue
         const low=stair?H+3.056:H+.17
         if(bank){
            glowWall(x,(low+top-.075)*.5,-2.768,a-.081,top-low-.173,3)
            glowWall(x,H-.054,-1.462,a-.035,2.521,5,0,-half)
            colm(x,-1.438,top-.746,top-.009,.028,bronze,6)
            colm(x,-1.438,top-.92,top-.724,.617,bronze,12)
            colm(x,-1.438,top-1.118,top-.921,.55,light,11)
            B(x,H+.684,-1.389,a-.198,.795,.637,0x584032)
            B(x,H+1.109,-1.368,a-.153,.159,.758,bronze2)
            for(let l=0;l<4;l++)B(x,H+2.416+l*.287,-2.712,a*.687,.056,.19,0xb7a688)
         }else{
            glowWall(x,(top+low)*.5,-.387,a-.065,top-low-.01,0)
         }
         P(x,(top+low)*.5,-.073,a-.061,top-low-.084,pane)
      }
      if(!near)return
      B(u,top-1.887,.073,W,.048,.139,bronze2)
      B(u,top-3.958,.071,W,.059,.136,bronze2)
      if(bank){
         B(u,y+2.932,.112,W-.168,.689,.281,0x263d31)
         signage('bank48',u,y+2.938,.276,W-.896,.39)
      }else{
         for(let j=0;j<2;j++){
            B(u,top-1.081-1.552*j,-.286,W-.152,1.141,.073,0x485053)
            signage('publisher',u,top-1.086-1.552*j,-.221,W-.49,.597)
         }
      }
   }
   function bookEntry(W,Y,at){
      const w=W*.5
      B(0,Y-.472,-1.349,33.909,.907,3.014,buff)
      B(0,Y-.868,.257,33.89,.109,.221,bronze)
      B(0,Y-.053,.156,33.89,.157,.256,lead)
      for(let j=-3;j<=3;j++){
         if(!j)continue
         const x=5.463*j
         B(x,Y-.559,.271,.377,.547,.315,lead)
         B(x,Y-.707,.294,.511,.213,.421,iron)
      }
      k.phases(function loftCorner(){
         bookRetail(-w,-16.96,Y,at,'loft')
         flankConcourse(-1,Y,at)
      },function publisher(){
         bookVestibule(Y,at)
      },function bankCorner(){
         flankConcourse(1,Y,at)
         bookRetail(16.96,w,Y,at,'bank48')
      },function pavilionHedge(){
         bookFlags(Y)
      })
   }
   function galleryReturn(i,W,Y,at){
      const north=i===9,edge=north?W*.5:-W*.5
      const t=north?1:-1,end=edge-16.888*t
      bookRetail(min(edge,end),max(edge,end),Y,at,north?'loft':'bank48')
      // Stop the curtain hardware before the solid eastern party wall.
      const u=edge-(W-.091)*t,a=min(u,end),b=max(u,end),z=(a+b)*.5,l=b-a
      const y=at(z),n=round(l/2.923),d=l/n,gate=round(n*.512),mid=north?Y-1.064:Y-1.529
      B(u-.023*t,(y+Y-1.29)*.5,-.153,.249,Y-y+1.253,.656,buff)
      B(z,(y+Y)*.5,-4.015,l,Y-y+1.417,.223,0x907763)
      B(z,Y-.221,-1.968,l,.458,4.221,0xc9bda3)
      B(z,y-.537,-1.896,l,.711,4.196,plinth)
      B(z,Y-.419,.076,l,.814,.362,buff)
      B(z,Y-.842,.221,l-.041,.112,.129,lead)
      for(let j=0;j<n;j++){
         const x=a+(j+.5)*d,f=at(x),h=mid-f
         const shop=north||j>gate,m=j===gate||j===gate-1
         B(x-d*.5,(f+mid-.547)*.5,.018,.084,h+.657,.138,bronze)
         B(x,f-.237,.021,d,.593,.211,lead)
         B(x,(mid+Y-.771)*.5,-.039,d,Y-mid-.795,.262,lead)
         if(!near)continue
         B(x,f+3.089,.013,d,.097,.208,lead)
         B(x,mid-1.592,.061,d,.069,.198,bronze)
         glowWall(x,f+h*.5,-3.817,d-.087,h-.03,shop?0:3)
         glowWall(x,f-.029,-1.932,d-.031,3.676,shop?2:5,0,-half)
         if(m){
            B(x,f+1.657,-2.314,d,3.209,.119,0x3f3830)
            B(x,f+3.321,.207,d,.412,1.336,0x4d4941)
            B(x,f+3.21,.529,d-.043,.082,.698,bronze2)
            B(x,f+2.985,-1.434,d-.073,.451,2.864,0x524333)
            for(let t of S){
               B(x+t*.164,f+1.292,.131,.055,1.079,.245,bronze2)
               B(x+t*d*.439,f+1.476,-.002,.067,2.974,.166,bronze)
            }
         }else{
            B(x,f+.467,-2.81,d-.207,.536,1.195,shop?cream:0x635346)
            B(x,f+2.021,-3.188,d-.677,2.339,.151,shop?0xd1a17d:0x866547)
            for(let m=0;m<4;m++)B(x,f+1.387+.355*m,-3.06,(d-1.156)*(.928+.127*cos(j+m)),.053,.156,cream)
            B(x,mid-.616,-1.877,.656,.116,1.114,light)
         }
         P(x,(f+mid)*.5,-.033,d-.062,h-.083,pane)
      }
   }
   function storefront(i){
      const a=contour[i],b=contour[(i+1)%contour.length]
      edge(a,b,W=>{
         const at=u=>localTop(a[0]+(b[0]-a[0])*(u/W+.5),a[1]+(b[1]-a[1])*(u/W+.5))
         if(mark1133){
            if(i===4)pianoHall(W,high,at)
            if(i===main)entrance1133(W,base+12.482,at)
            if(i===8)northPavilion(W,high,at)
         }else if(book){
            if(i===main)bookEntry(W,high,at)
            else galleryReturn(i,W,high,at)
         }else if(i===main&&mark1221)plazaLobby(W,high)
         else if(i===main)lobby(W,high,at)
         else mezzanine(i,W,high,at)
      })
   }
   phases(shell)
   if(book){
      phases(westSpine)
      for(let layer of layers)phases(function bookSetback(){plate(layer)})
   }else if(layers.length>5)phases(function mainShaft(){layers.slice(0,4).forEach(plate)},function stepBacks(){layers.slice(4).forEach(plate)})
   else phases(function upperPlates(){layers.forEach(plate)})
   if(far)return
   phases(plaza,function entrance(){storefront(main)})
   for(let i of returns)phases(function sideElevation(){storefront(i)})
   for(let i=0;i<contour.length;i++)if(service(i)){
      phases(function freightEntrance(){
         const a=contour[i],b=contour[(i+1)%contour.length]
         edge(a,b,W=>serviceWing(i,W,high,u=>localTop(a[0]+(b[0]-a[0])*(u/W+.5),a[1]+(b[1]-a[1])*(u/W+.5))))
      })
   }
 }
 function newsCourt(){
   const {x:r,n,s,w,nr,sr,wn,ws,arc,sw,nw,e,rev,street}=newsroom
   const H=grade(-704.57,-367.32),lobby=H+9.244,base=H-2.021,ceiling=H+7.299,
     cladding=0xc6bfb2,trim=0x6a6156,shadow=0x3c3734,bronzed=0x493a34,
     brass=0xaa9572,ivory=0xe6dfd2,pier=0xcbc4b9,pave=k.finish('granite'),
     letters=near?sixthLetters(k):()=>{}
   const sx=(arc+w)*.5,m=(rev+n)*.5
   function upper(){
      // Match the CityGML plates. The elevator rooms and loading wing
      // have their own stepped crowns below the long, narrow main shaft.
      const a=-384.154,q=-351.049
      tier([[wn,nr],[wn,q],[w,q],[w,s],[r,s],[r,n],[nw,n],[nw,nr]],lobby,H+31.9,9,cladding,false,1.906)
      tier([[wn,a],[wn,q],[w,q],[w,s],[r,s],[r,n],[w,n],[w,a]],H+31.9,H+57.9,9,cladding,false,1.906)
      tier(rect(w,n,r-w,s-n),H+57.9,H+181.2,9,cladding,false,1.92)
      const corner=[[ws,-361.46],[ws,-339.022],[arc,-339.022],[arc,q],[wn,q],[wn,-361.46]]
      tier(corner,lobby,H+19.4,5,cladding,false,2.262)
      tier(corner,H+19.4,H+28,5,cladding,false,2.262)
      tier(rect(-771.216,-356.23,4.224,5.17),H+28,H+61.7,5,cladding)
      tier(rect(-766.987,-355.4,6.571,3.882),H+28,H+53.8,5,cladding)
      tier(rect(-717.676,-374.244,26.277,13.408),H+181.2,H+186.4,5,cladding)
      // The south pavilion has two full-height rows of smoked glazing.
      tier([[sw,s],[sw,sr],[e,sr],[e,rev],[r,rev],[r,s]],lobby,H+19.4,9,cladding,false,2.612)
      if(far)return
      // Match the deep, uninterrupted fins and dark mechanical floor.
      for(const [x,z,a,W,idx]of [[r,(s+n)*.5,half,s-n,0],[(r+w)*.5,s,0,r-w,1],
         [(r+w)*.5,n,PI,r-w,2],[w,(s+n)*.5,-half,s-n,3]]){
         G(x,0,z,a,()=>{
            const N=idx%2?40:21,pitch=(W-.498)/N
            B(0,H+59.816,.053,W-.13,3.699,.149,shadow)
            B(0,H+180.819,.064,W-.094,.717,.153,0xb8aea0)
            for(let j=0;j<=N;j++){
               const x=(j-N*.5)*pitch,corner=!j||j===N
               const end=idx===1&&x>11.65||idx===0&&x< -15.563?H+19.423:lobby-.092
               const y=idx===3?H+57.926:idx===2&&x>4.143?H+31.91:end
               B(x,(y+H+181.2)*.5,.131,corner?.721:.571,H+181.2-y,.524,cladding)
               if(near&&idx!==3){
                  B(x,(y+H+51.898)*.5,.387,.414,H+51.826-y,.087,pier)
                  B(x,H+60.217,.427,.519,3.663,.064,0xbdb7ae)
               }
            }
         })
      }
      B(-704.557,H+186.52,-367.532,26.66,.254,13.768,0x787979)
      for(let j=0;j<5;j++){
         const u=-714.933+j*5.24
         B(u,H+186.823,-367.538,4.929,.53,11.023,0x8a908c)
         for(let t of S)colm(u,-367.521+t*2.739,H+187.083,H+187.326,1.813,shadow,10)
      }
   }
   function apron(){
      // Follow the survey slope so the north curb and the granite floor
      // at each end of the block meet without an invisible riser.
      const at=(x,z,h=.045)=>[x,grade(x,z)+h,z]
      for(let [l,u,a,b,n,m] of newsApron){
         const W=(u-l)/n,D=(b-a)/m
         for(let i=0;i<n;i++)for(let j=0;j<m;j++){
            const x=l+W*i,z=a+D*j
            face(at(x,z+D),at(x+W,z+D),at(x+W,z),at(x,z),pave,W,D)
         }
         if(!near||m===1)continue
         for(let i=1;i<n;i++)for(let j=0;j<m;j+=2){
            const x=l+i*W,z=a+j*D,U=min(b,z+2*D)
            face(at(x-.011,U,.062),at(x+.011,U,.062),at(x+.011,z,.062),at(x-.011,z,.062),trim)
         }
         for(let j=1;j<m;j++)for(let i=0;i<n;i+=2){
            const z=a+D*j,x=l+W*i,X=min(u,x+2*W)
            face(at(x,z+.012,.063),at(X,z+.012,.063),at(X,z-.012,.063),at(x,z-.012,.063),trim)
         }
      }
   }
   function line(u,v,W,y,dir=0){
      G(u,y,v,dir,()=>{
         B(0,0,.146,W,1.045,.467,0x212023)
         B(0,.554,.208,W,.06,.427,trim)
         B(0,-.539,.208,W+.034,.071,.426,trim)
         if(!near)return
         const n=max(1,round(W/14.851)),w=W/n
         for(let i=0;i<n;i++){
            const x=(i+.5-n/2)*w
            letters('ticker',x,.011,.391,w-.385,.782)
            if(i<n-1)B(x+w*.5,0,.386,.061,.971,.051,0x404045)
         }
      })
   }
   function portrait(x,y,z,W,h,i){
      const col=[0x18376c,0xa54322,0x66776e,0x8f6b61,0x3b5369,0xe8b36d]
      B(x,y,z,W,h,.127,shadow)
      P(x,y,z+.081,W-.087,h-.084,col[i%col.length])
      for(let j=0;j<7;j++)P(x+(j-3)*.118*W,y+.091*h*sin(.9*j+i),z+.091+.008*j,.146*W,(.29+.37*abs(sin(.451*j)))*h,col[(i+1+floor(j*.51))%col.length],0,0,.147*sin(.3*i-j))
   }
   function eastLobby(){
      const W=rev-n,north=13.76,front=W-north
      const y=grade(r,m)+.045
      G(r,0,rev-front*.5,half,()=>{
         const H=lobby-y
         B(0,y-.202,-2.6,front,.421,5.529,pave)
         B(0,lobby-.098,-2.54,front,.294,5.313,cladding)
         B(0,(base+lobby)*.5,-5.323,front+.082,lobby-base,.31,0x68564a)
         B(0,(lobby+base)*.5,-5.067,front-.149,lobby-base-.111,.283,0xac9a83)
         B(0,lobby+.006,.151,front,.538,.842,pier)
         for(let j=0;j<=8;j++){
            const u=(j-4)*(front-.595)/8
            B(u,(base+lobby)*.5,-.621,.623,lobby-base,1.842,pier)
            if(near){
               for(let s of S)B(u+s*.243,(lobby+base)*.5,.304,.067,lobby-base-.156,.06,0xddd7c8)
               for(let q=0;q<5;q++)B(u,y+.956+q*1.673,.318,.468,.021,.055,0x948f84)
            }
         }
         B(0,lobby+.752,.559,12.097,1.54,.262,0x2b2a28)
         letters('news',0,lobby+.754,.712,9.927,.984)
         if(!near)return
         portrait(.261,y+5.316,-4.801,16.91,6.16,1)
         B(0,y+.527,-4.287,8.764,.984,1.187,wood)
         B(0,y+1.046,-4.237,8.871,.109,1.199,bronzed)
         for(let j=-4;j<4;j++){
            const u=(j+.5)*(front-.595)/8,p=(front-.595)/8
            B(u,lobby-.257,-3.176,1.874,.055,.277,0xffedc4)
            P(u,y+(H+3.067)*.5,-1.538,p-.331,H-3.184,pane)
            B(u,y+3.083,-1.542,p-.138,.272,.253,trim)
            P(u,y+1.516,-1.569,p-.229,2.993,pane)
            B(u,y+1.51,-1.483,.096,3.111,.158,trim)
            if(j>=-2&&j<2){
               for(let s of S){
                  R(u+.135*s,y+.961,-1.369,u+.135*s,y+1.736,-1.369,.034,brass,7)
                  B(u+s*p*.206,y+.163,-1.509,p*.359,.261,.132,trim)
               }
            }
         }
      })
      const billboard=(x,z,a,W,nn,front)=>{
         G(x,0,z,a,()=>{
            const H=lobby-base,g=H+base-4.89
            B(0,(base+lobby)*.5,-1.253,W,H,1.951,0xccdadb)
            for(let j=0;j<=nn;j++){
               const u=(j-nn*.5)*(W-.606)/nn
               B(u,(base+lobby)*.5,-.018,.369,H,.593,cladding)
               if(j===nn)continue
               const x=u+(W-.606)*.5/nn,D=(W-.606)/nn-.38
               P(x,(g+lobby)*.5+.328,-.263,D,lobby-g-.718,pane)
               if(!near)continue
               if(j%4===1||front&&j===0){
                  B(x,g-2.083,-.181,D*.729,2.374,.167,0x1d3554)
                  P(x,g-2.976,-.084,D*.662,.198,0xa82816)
                  letters('studio',x,g-1.61,-.068,D*.56,.926)
                  letters('tv',x,g-2.343,-.069,D*.576,.622)
                  colm(x,-.103,g-3.756,g-3.359,.187,trim,8)
               }else{
                  P(x,g-2.316,-.234,D-.162,3.552,0xb9cac5)
                  for(let h=0;h<4;h++)P(x,g-3.514+h*.917,-.211,D-.16,.029,0x879896)
               }
            }
         })
         line(x,z,W+.185,lobby-4.88,a)
      }
      billboard(r,n+north*.5,half,north,4,true)
      billboard((r+nw)*.5,n,PI,r-nw,12,false)
      for(let i of S){
         const X=-655.602,Z=rev-front*.5+i*8.921,y=grade(X,Z)
         G(X,y,Z,half,()=>{
            B(0,.92,0,1.224,1.841,.358,0x33312e)
            letters('1211',0,1.459,.197,.913,.288)
            for(let i=0;i<4;i++)P(0,.426+.162*i,.189,.879-.205*abs(sin(.622*i)),.037,brass)
         })
      }
   }
   function wallStore(x,z,a,W,N,high=false,slatted=false){
      // Deep bronze reveals and two-storey vertical glass, continuous
      // in the south pavilion, separated by louvers in the service wing.
      G(x,0,z,a,()=>{
         const Y=lobby-.116,pitch=(W-.581)/N
         const u=(i)=>(i-N*.5)*pitch
         const D=high?1.632:1.109
         const left=-W*.5+.238,right=-left
         face([left,base,-D],[right,base,-D],[right,Y,-D],[left,Y,-D],panel,N,high?1:2,9,.441,.383)
         B(0,Y,-.589,W-.208,.314,1.702,pier)
         for(let i=0;i<=N;i++){
            const X=u(i),c=X+.5*pitch,bay=pitch-.167
            B(X,(base+Y)*.5,-D*.426,.417,Y-base,D+.209,pier)
            if(i===N)continue
            B(c,Y-1.018,-.193,bay,1.802,.273,0x667371)
            if(!near)continue
            if(slatted||high){
               for(let j=1;j<=7;j++)B(c+(j-4)*bay*.11,Y-1.025,-.008,.076,1.591,.156,0x92998f)
            }
            B(c,Y-2.049,-.116,bay,.262,.448,trim)
            const h=Y-2.207-base
            for(let s of S)B(c+s*(bay*.5-.193),base+h*.5,-.42,.118,h,.369,bronzed)
            if(!slatted){
               P(c,base+h*.5,-.331,bay-.417,h-.079,pane)
               B(c,base+h*.5,-.281,.094,h,.181,bronzed)
               const y=grade(x+c*cos(a),z-c*sin(a))
               B(c,y+.389,-.469,bay-.308,1.915,1.353,0xb5ada3)
               if(i%3===1){
                  B(c,y+3.469,-1.215,bay-.48,3.126,.192,shadow)
                  for(let j=0;j<5;j++)P(c,y+2.874+j*.366,-1.092,(bay-.658)*(.43+.41*abs(sin(.83*j))),.039,brass)
               }
            }else if(i%3!==0){
               B(c,base+h*.5,-.317,bay-.344,h,.247,shadow)
               for(let j=1;j<22;j++)B(c,base+h*j/22,-.137,bay-.42,.053,.163,trim)
            }
         }
      })
   }
   function studio(){
      wallStore((e+sw)*.5,sr,0,e-sw,14,true)
      wallStore(e,(rev+sr)*.5,half,sr-rev,4,true)
      wallStore((e+r)*.5,rev,PI,e-r,6,true)
      wallStore(sw,(s+sr)*.5,-half,sr-s,3)
   }
   function returns(){
      wallStore((sw+w)*.5,s,0,sw-w,14)
      wallStore(nw,(n+nr)*.5,half,n-nr,3)
      wallStore((w+nw)*.5,nr,PI,nw-w,9,false,true)
      wallStore((ws+arc)*.5,-339.022,0,arc-ws,9)
      wallStore((wn+arc)*.5,nr,PI,arc-wn,4)
      wallStore(ws,-353.259,-half,28.474,8,false,true)
      wallStore(wn,-381.987,-half,28.979,8,false,true)
      wallStore((ws+wn)*.5,-367.498,PI,wn-ws,3)
   }
   function passage(){
      const back=-351.057,center=(nr+back)*.5,L=back-nr,W=w-arc
      // Glazed bridges at both mouths and alternating coffers underneath.
      const span=(w-arc)/5
      B(sx,(ceiling+lobby)*.5,center,W,lobby-ceiling,L-.528,0x99958b)
      for(let side of S){
         const z=side>0?back:nr
         G(sx,0,z,side>0?0:PI,()=>{
            B(0,ceiling-.225,-.157,W-.059,.818,.481,cladding)
            B(0,ceiling+.77,-.177,W-.063,.659,.407,0x394443)
            B(0,lobby-.096,-.086,W-.023,.312,.319,silver)
            for(let j=-2;j<=2;j++){
               P(j*span,(ceiling+lobby)*.5,-.037,span-.023,lobby-ceiling-.231,pane)
               B((j-.5)*span,(ceiling+lobby)*.5,.024,.08,lobby-ceiling,.122,silver)
            }
            B(0,ceiling-.242,.115,5.439,.569,.183,dark)
            letters(side>0?'w48':'w47',0,ceiling-.234,.225,3.349,.394)
         })
      }
      for(let j=0;j<11;j++){
         const z=nr+(j+.5)*L/11
         B(sx,ceiling-.058,z,W,.122,L/11-.061,ivory)
         if(near){
            for(let i=-2;i<=2;i++)for(let t of S){
               const u=sx+i*2.172,v=z+t*.773
               B(u,ceiling-.137,v,.231,.063,.223,trim)
               B(u,ceiling-.174,v,.157,.041,.163,0xfff0cc)
            }
         }
      }
   }
   function arcadeFace(west){
      const x=west?arc:w,z=west?-339.022:s,angle=west?half:-half
      const W=z-nr,y=grade(x,(z+nr)*.5),high=ceiling-.243
      G(x,0,(z+nr)*.5,angle,()=>{
         const N=west?15:13,pitch=W/N
         B(0,(lobby+base)*.5,-4.879,W,lobby-base,.337,west?0xa89778:0x725943)
         B(0,y-.427,-2.274,W,.653,4.667,0xb0a593)
         B(0,high+.113,-2.269,W+.037,.141,4.765,0xe7dfcd)
         B(0,high+.956,-.143,W,1.917,.313,cladding)
         B(0,high-1.489,-.37,W-.121,.261,.892,trim)
         for(let j=0;j<N;j++){
            const u=(j+.5-.5*N)*pitch,retail=!west&&(j<4||j>=8)
            if(!j||j%4===3||j===N-1){
               const U=!j?u-pitch*.5+.169:u+pitch*.5-.176
               B(U,(high+base)*.5,.029,.332,high-base,.684,pier)
            }
            const back=retail?0xb59b74:west?0x625652:0x7a6049
            B(u,base+2.239,-4.356,pitch-.038,4.222,.486,back)
            B(u-pitch*.5,(high+base)*.5,-.164,.111,high-base,.246,trim)
            if(!near)continue
            P(u,(high+base)*.5,-.102,pitch-.065,high-base,pane)
            const p=y+.07
            B(u,p+3.709,-.127,pitch,.226,.39,0x404745)
            B(u,p+3.447,-1.852,pitch-.457,.069,.179,0xffebc6)
            if(retail){
               B(u,p+.529,-2.706,pitch-.089,1.114,1.223,0x926c48)
               B(u,p+1.09,-2.696,pitch-.039,.122,1.224,cream)
               B(u,p+2.609,-3.969,pitch-.153,1.271,.33,0x242d26)
               for(let h=0;h<6;h++)P(u,p+2.116+.156*h,-3.776,pitch*(.38+.321*abs(sin(h+j))),.047,white)
               for(let i of S)colm(u+i*.797,-2.453,p+2.353,p+3.826,.054,bronzed,6)
            }else if(j%3===1){
               B(u,p+1.059,-1.659,pitch-.355,2.267,.366,0x302f31)
               portrait(u,p+1.751,-1.323,pitch-.497,2.791,j+2)
            }else{
               for(let h=0;h<5;h++)B(u,p+.321+.586*h,-3.933,pitch-.189,.08,.672,bronzed)
               B(u,p+1.277,-2.773,.513,2.642,.518,cladding)
            }
            if(j%3===0){
               B(u,p+1.653,-.104,.095,3.548,.136,silver)
               for(let i of S)R(u+i*.17,p+1.036,.028,u+i*.17,p+1.832,.028,.034,silver,6)
            }
         }
         if(!west){
            for(let u of [-16.774,16.719]){
               B(u,y+4.474,-.005,9.323,1.492,.576,0x486f4d)
               letters('fresh',u,y+4.414,.303,5.512,.935)
               B(u+4.129,y+4.159,1.061,.176,1.826,1.764,ivory)
               for(let side of S)letters('bodega',u+4.129+side*.102,y+4.171,1.146,1.27,.51,side*half)
            }
         }
      })
      if(west){
         for(let [z,d]of [[-380.43,8.93],[-366.5,8.079]]){
            const y=grade(x,z)
            B(x+.706,y+.319,z,1.357,.662,d,trim)
            B(x+.707,y+.701,z,1.452,.128,d+.117,brass)
            for(let j=0;j<3;j++){
               const t=z+(j-1)*d*.317
               B(x+.277,y+1.143,t,.159,.814,d*.294,shadow)
               for(let h=0;h<5;h++)B(x+.857,y+.761,t+(h-2)*.248,1.128,.083,.205,wood)
            }
         }
      }
   }
   function counterSeats(){
      const bistro=window.CityBistro?.(k,'1211 · arcade'),garden=window.CityBotanical?.(k,{name:'1211 · arcade',seed:5504})
      for(let [x,z]of newsCafe){
         const h=grade(x,z)+.045
         bistro?.table(x,h,z,1.096,'meal')
         colm(x,z,h,h+.743,.041,trim,6)
         colm(x,z,h+.744,h+.772,.417,0xd9d6c8,10)
         const t=z-1.437
         B(x,h+.435,t,1.137,.835,.603,0xb2ada1)
         garden?.add('laurel',x,h+.849,t,1.047,.338)
      }
      bistro?.flush()
      garden?.flush()
   }
   function urns(){
      const garden=near?window.CityBotanical?.(k,{name:'1211 · urns',seed:74124}):null
      for(let [i,z]of newsUrns.entries()){
         const x=street,y=grade(x,z)+.016
         const c=i%4===1?0xc9c5bc:0xd7d3c8
         colm(x,z,y,y+.928,.568,c,near?14:9)
         colm(x,z,y+.862,y+1.031,.667,c,near?14:9)
         if(near){
            colm(x,z,y+.079,y+.161,.622,0xb2b2ae,13)
            colm(x,z,y+.714,y+.849,.601,0xbcbcba,14)
            colm(x,z,y+1.028,y+1.054,.558,shadow,12)
            garden?.add('laurel',x,y+.992,z,1.354,.756+.096*sin(z))
            if(fine)for(let s of S)garden?.add('laurel',x+.163*s,y+1.015,z-.226*s,.874,.517+.123*cos(i+s))
            if(i%3===1)garden?.add('annual',x+.353,y+1.053,z+.091,.553,.243,0xbb726b)
         }else colm(x,z,y+1.046,y+1.451,.526,0x465e39,8)
      }
      garden?.flush()
   }
   function island(){
      const garden=near?window.CityBotanical?.(k,{name:'1211 · plaza',seed:4528}):null
      for(let [x,z,W,D] of newsBeds){
         const y=grade(x,z)+.047
         B(x,y+.262,z,W-.121,.663,D-.108,trim)
         B(x,y+.618,z,W,.152,D,0x887565)
         B(x,y+.705,z,W-.62,.057,D-.612,0x4a3e34)
         for(let side of S){
            B(x,y+.244,z+side*(D*.5-.047),W-.181,.092,.077,0xa9917b)
            B(x+side*(W*.5-.063),y+.24,z,.086,.085,D-.163,0xa18c74)
         }
         if(!near){
            B(x,y+.987,z,W-.493,.569,D-.504,0x495f3f)
            continue
         }
         for(let i=-3;i<=3;i++){
            const X=x+i*1.271
            garden?.add('laurel',X,y+.673,z,1.443,.622+.224*sin(i-z))
            for(let j of S)garden?.add('annual',X,y+.711,z+.828*j,.668,.286+.075*cos(i),i%2?0xf0d6bc:0xcf6447)
         }
      }
      garden?.flush()
      for(let [i,[x,z]]of newsFlags.entries()){
         const y=grade(x,z),h=y+11.706
         colm(x,z,y,h,.064,silver,9)
         colm(x,z,y-.023,y+.253,.231,0x5d6161,10)
         colm(x,z,h,h+.103,.109,brass,9)
         if(!near)continue
         G(x,h-.326,z,-.709+i*.108,()=>{
            const n=10,point=(j,t)=>[j*.335+.055,-t*1.862-.038*j+.128*sin(.532*j+t*.826+i),.397*sin(.476*j+i*.742)*j/n]
            for(let j=0;j<n;j++)for(let [a,b,c]of [[0,.825,0xede9dc],[.825,.876,0x963029],[.876,1,0x293e61]]){
               const p=point(j,a),q=point(j+1,a),u=point(j,b),v=point(j+1,b)
               face(u,v,q,p,c)
               face(v,u,p,q,c)
            }
         })
      }
   }
   phases(upper)
   if(far)return
   phases(apron,eastLobby,studio,returns,passage,function arcadeWest(){arcadeFace(true)},
      function arcadeEast(){arcadeFace(false)},urns,island)
   if(near)phases(counterSeats)
 }
 function marshCourt(){
   const {x:cx,z:cz,w,d,top,north,south,east,outer,west,notch,arcade,walk,tread,landing}=M6,
     letters=near?sixthLetters(k):()=>{},ground=k.finish('granite'),brown=0x8a6d59,
     frame=0x273235,steel=0x8f928c,rail=0xbfc7c5,sepia=0x755e51,green=0x173d33,
     paving=k.finish('sandstone'),plant=k.finish('granite'),base=grade(cx,cz)
   const yAt=(x,z)=>marshFloor(k,min(z<notch?east:outer,max(west,x)),min(south,max(north,z)))
   function deck(){
     const pave=(x,u,z,v,h,H,mat=paving)=>{
       const p=(t,s,y)=>[t,typeof y==='function'?y(t):y,s]
       if(v<z){[z,v]=[v,z];[h,H]=[H,h]}
       face(p(x,v,H),p(u,v,H),p(u,z,h),p(x,z,h),mat,u-x,v-z)
     }
     function flight(n){
       const sign=n?1:-1,edge=n?north:south,count=n?8:2
       const pitch=count*tread,run=n?13.2:6.17
       const z=q=>edge+q*sign
       const level=(x,j)=>(j===count?top:top+(grade(x,edge)+.048-top)*(1-j/count))
       const begin=z(landing),last=z(landing+(count-1)*tread)
       const right=n?east:outer
       for(const [x,u]of [[west,arcade],[arcade,walk],[walk,right]]){
          const f=t=>level(t,0)
          pave(x,u,edge,begin,f,f)
          if(x!==arcade){
             pave(x,u,begin,z(landing+run),f,top)
             continue
          }
          for(let j=1;j<=count;j++){
             const t=z(landing+(j-1)*tread),end=z(landing+j*tread)
             const [a,b]=n?[u,x]:[x,u],at=(x,k)=>[x,level(x,k),t]
             face(at(a,j-1),at(b,j-1),at(b,j),at(a,j),ground,u-x,.143)
             if(j<count)pave(x,u,t,end,x=>level(x,j),x=>level(x,j))
             if(near){
                const p=(x,q)=>[x,level(x,j)+.015,z(landing+(j-1)*tread+q)]
                if(n)face(p(x,.071),p(u,.071),p(u,.026),p(x,.026),iron)
                if(!n)face(p(x,.026),p(u,.026),p(u,.071),p(x,.071),iron)
             }
          }
       }
       for(let x of easternSteps){
         const outerRail=x===easternSteps[0]||x===easternSteps[3]
         const reach=outerRail?run:pitch
         const first=.106,travel=reach+landing-.036
         const floor=q=>outerRail?level(x,0)+(top-level(x,0))*min(1,max(0,(q-landing)/run)):yAt(x,z(q))
         const a=level(x,0)+.911,b=top+.911
         R(x,a,z(first),x,a,z(landing),.029,rail,7)
         R(x,a,z(landing),x,b,z(reach+landing-.171),.029,rail,7)
         R(x,b,z(reach+landing-.171),x,b,z(travel),.029,rail,7)
         const seg=ceil(travel/1.439)
         for(let j=0;j<=seg;j++){
            const q=first+(travel-first)*j/seg
            const h=a+(b-a)*min(1,max(0,(q-landing)/(reach-.171)))
            R(x,floor(q)-.024,z(q),x,h,z(q),.026,rail,6)
         }
         if(!outerRail)continue
         // Granite cheek follows the steps on one side, the long ramp
         // on the other. The open edges end flush with the landing.
         for(let j=0;j<count;j++){
            const q=landing+j*tread,h=level(x,j+1)+.072,t=z(q+tread*.5)
            B(x,h-.588,t,.164,1.176,tread-.007,sepia)
         }
         B(x,top-.502,z(landing+(run+pitch)*.5),.154,1.148,run-pitch-.008,sepia)
       }
       return [last,z(landing+run)]
     }
     const [bn,rn]=flight(true),[bs,rs]=flight(false)
      // Sidewalk returns from Sixth to the public stair. Sample the
      // grade in short pieces to keep the sill and gallery in contact.
      function slabs(x,u,z,v,n,m,mat=ground){
         const dx=(u-x)/n,dz=(v-z)/m
         const h=q=>t=>grade(t,q)+.048
         for(let i=0;i<n;i++)for(let j=0;j<m;j++){
            const a=x+dx*i,t=z+dz*j
            pave(a,a+dx,t,t+dz,h(t),h(t+dz),mat)
         }
      }
      const {curbN,curbS,front}=M6
      slabs(front,-603.187,-235.636,-181.602,1,16)
      slabs(front,west,curbN,-235.636,16,1)
      slabs(front,west,-181.602,curbS,16,1)
      slabs(west,arcade,curbN,north,1,1,paving)
      slabs(west,arcade,south,curbS,1,1,paving)
     pave(arcade,walk,bn,bs,top,top)
     pave(west,arcade,rn,rs,top,top)
     pave(walk,east,rn,notch,top,top)
     pave(walk,outer,notch,rs,top,top)
     // Close the edge of the eastern terrace against the turn in the
     // neighboring property without extending into the shop portals.
     B((east+outer)*.5,top-.544,notch+.021,outer-east,1.057,.071,brown)
     B(east-.049,top-.736,(notch+north)*.5,.087,1.456,notch-north,brown)
     B(outer-.04,top-.377,(rs+notch)*.5,.065,.735,rs-notch,brown)
     for(let x of [-547.646,-539.21,-534.421,-527.983]){
        P(x,top+.015,(bs+bn)*.5,.086,bs-bn,sepia,0,-half)
     }
     for(let z=bn+.626;z<bs;z+=4.241)
        P(-537.73,top+.018,z,20.477,.029,0x927d6d,0,-half)
   }
   function plants(first,last){
      const rng=k.rng(7711+first)
      const garden=near&&window.CityBotanical?.(k,{name:'1166 · garden',seed:7717+first})
      for(let i=first;i<last;i++){
         const [x,z,w,l]=garden6[i],end=i<4,flat=i<=4
         const h=flat?.541:.758
         B(x,top+h/2,z,w-.134,h,l-.134,flat?brown:plant)
         B(x,top+h,z,w,.104,l,flat?sepia:0xccccc3)
         B(x,top+h+.059,z,w-.332,.025,l-.321,0x423020)
         for(let s of S){
            B(x+s*(w*.5-.089),top+h+.086,z,.182,.099,l-.036,flat?brown:0xb9b9ad)
            B(x,top+h+.086,z+s*(l*.5-.09),w-.386,.103,.174,flat?brown:0xb9b9ad)
            if(!flat){
               B(x,top+.178,z+s*(l*.5-.065),w-.069,.104,.084,steel)
               B(x+s*(w*.5-.065),top+.178,z,.086,.109,l-.04,steel)
               for(let a of S){
                  B(x+s*(w*.5-.16),top+.481,z+a*(l*.5-.087),.095,.478,.106,steel)
                  B(x+s*(w*.5-.088),top+.481,z+a*(l*.5-.161),.109,.478,.085,steel)
               }
            }
         }
         if(!near){
            B(x,top+h+.364,z,w-.29,.539,l-.366,0x47593c)
            continue
         }
         if(end){
            const dir=i<=1?-1:1
            for(let q=-1;q<=1;q++){
               const u=x+w*.327*q
               R(u,top+.279,z+dir*l*.395,u,top+.279,z+dir*(l*.5-.045),.105,steel,10)
               R(u,top+.279,z+dir*(l*.5-.05),u,top+.279,z+dir*(l*.5+.016),.077,0xe5d5a1,8)
            }
         }
         const m=ceil((w-.345)/1.191),n=ceil((l-.36)/1.351)
         for(let a=0;a<m;a++)for(let b=0;b<n;b++){
            const u=x+(w-.357)*((a+.5)/m-.5),v=z+(l-.356)*((b+.5)/n-.5)
            garden?.add('laurel',u,top+h+.062,v,min(1.566,w/m+.247),flat?.441+rng()*.52:.208+rng()*.162)
            if(fine&&(a===0||a===m-1)&&b%2){
               const left=a===0?-1:1
               garden?.add(i%3?'annual':'grass',u+.301*left,top+h+.081,v+.238,.621,.323+.264*rng(),i%2?0xe2b568:0xd6dbb7)
            }
         }
      }
      if(garden)garden.flush()
   }
   function trees(first,last){
      if(!near)return
      const leaf=new T.PlaneGeometry(),seed=k.rng(8191+first)
      const crown=(u,y,v,w,h,a,t)=>k.add(leaf,materials.green,M.makeRotationFromEuler(
         new T.Euler(t,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(u,y,v))
      function trunk(x,z,h,a,s){
         const start=top+.63,c=0x564638,dx=.187*cos(a),dz=.214*sin(a)
         R(x,start,z,x+dx,start+h*.518,z+dz,.132*s,c,7)
         R(x+dx,start+h*.475,z+dz,x+dx*.468,start+h*.872,z-dz*.463,.079*s,0x615042,6)
         const n=fine?8:5
         for(let i=0;i<n;i++){
            const t=a+i*2.399,r=h*(.161+.126*seed()),u=x+cos(t)*r,v=z+sin(t)*r
            const height=start+h*(.587+.348*seed()),Y=start+h*(.286+.042*(i%5))
            const b=x+(u-x)*.64,d=z+(v-z)*.759
            R(x+dx*.884,Y,z+dz*.884,b,height-.666,d,.047*s,c,5)
            R(b,height-.666,d,u,height+.324,v,.032*s,0x665846,4)
            crown(u,height,v,r*1.891,r*1.474,t,.173)
            crown(b,height-.055,d,r*1.991,r*1.681,t+1.079,.641)
            if(fine)crown(u-.478*cos(t),height+.317,v-.529*sin(t),r*1.817,r*1.762,t+1.99,1.186)
         }
         crown(x+dx,start+h,z+dz,.494*h,h*.297,a,.475)
         crown(x,start+h*.916,z,.474*h,h*.411,a+1.481,.923)
      }
      for(let i=first;i<last;i++){
         const [x,z,w,l,h]=garden6[i]
         if(i===4)for(let j=-1;j<=1;j++)trunk(x,z+j*8.692,h+.927*j,i+j,1.21)
         else if(i<4)for(let s of S)trunk(x+s*(w*.5-.93),z,h+.429*s,i+s,1.011)
         else trunk(x,z,h,i,.716)
      }
   }
   function benches(){
      if(!near)return
      const bistro=window.CityBistro?.(k,'1166 · plaza')
      for(let i=0;i<tables6.length;i++){
         const [x,z,a]=tables6[i]
         bistro?.table(x,top,z,a,'meal')
         if(!bistro){
            colm(x,z,top,top+.744,.049,green,7)
            for(let s of S)B(x+s*.677*cos(a),top+.459,z-s*.677*sin(a),.488,.041,.443,green,a)
         }
         colm(x,z,top+.733,top+.769,.413,0xd6c9b7,15)
         if(i%3===1){
            const u=x+.189*cos(a),v=z-.178*sin(a)
            colm(u,v,top+.766,top+.928,.046,0xede0cb,7)
            colm(u,v,top+.924,top+.947,.054,0x343538,7)
            B(x-.104,top+.782,z,.207,.027,.178,0xbc9b76,i)
         }
      }
      bistro?.flush()
      for(let [x,z]of bins6){
         colm(x,z,top+.036,top+.898,.241,0x172922,9)
         colm(x,z,top+.879,top+.998,.287,green,12)
         colm(x,z,top+.99,top+1.008,.166,0x11201e,9)
         for(let i=0;i<12;i++)B(x+.243*sin(i*PI/6),top+.471,z+.243*cos(i*PI/6),.066,.824,.042,green,i*PI/6)
      }
      for(let [x,z]of poles6){
         colm(x,z,top,top+4.239,.055,steel,7)
         colm(x,z,top+.039,top+.227,.146,0x595f5c,7)
         colm(x,z,top+4.119,top+4.633,.153,0xe8dcc2,8)
         colm(x,z,top+4.634,top+4.677,.223,steel,8)
         for(let i of S)R(x+i*.181,top+4.103,z,x+i*.181,top+4.652,z,.018,steel,5)
      }
   }
   function basin(){
      const [x,z,w,l]=fountain6,y=top+.492
      B(x,top+.193,z,w,.416,l,sepia)
      B(x,top+.404,z,w-.694,.069,l-.685,k.finish('glass'))
      for(let t of S){
         B(x+t*(w/2-.163),y-.069,z,.354,.179,l+.084,brown)
         B(x,y-.069,z+t*(l/2-.163),w-.417,.178,.348,brown)
      }
      // A dark abstract steel composition over the pool. All pieces are
      // independent folded blades, with their undersides clear of the lip.
      G(x,y,z,.12,()=>{
         for(let i=-1;i<=1;i++){
            const a=i*.572
            const p=i*.965,f=.897+.196*(1+i)
            B(p,f,-.094-i*.849,.598,2.12*f,.671,0x252a29,a,.247,.36*i)
            B(p+.116,1.233*f,.454-i*.849,.713,.453,1.497,0x272a2a,a,-.781,.22)
            B(p+.297,.837*f,-.682-i*.849,.739,.647,1.355,0x1d2323,a,.584,-.22)
         }
      })
   }
   const stair=top-base,head=stair+4.256,crownH=174.4
   const elevations=[[-w*.5,0,-half,d],[0,d*.5,0,w],[w*.5,0,half,d],[0,-d*.5,PI,w]]
   function glassTop(){
      G(cx,base,cz,M6.turn,()=>{
         for(let [x,z,a,breadth] of elevations)G(x,0,z,a,()=>{
            const lo=far?-1:head-.046,H=crownH-lo
            function strip(x1,x2,y,Y,n,m,j){
               face([x1,y,0],[x2,y,0],[x2,Y,0],[x1,Y,0],panel,n,m,4,.395,j)
            }
            strip(-breadth/2,breadth/2,lo,crownH,20,far?43:42,.914)
            if(far)return
            B(0,head+.345,.009,breadth,.774,.176,0x3d4948)
            B(0,crownH-.221,-.081,breadth,.471,.317,0x394340)
            for(let j=0;j<=20;j++){
               const u=(j/20-.5)*(breadth-.187),l=j%5===0
               if(!near&&!l)continue
               const L=near||l?H:min(28,H)
               B(u,lo+L*.5,.026,l?.292:.142,L-.031,l?.281:.169,l?0x485251:frame)
            }
            if(near)for(let j=1;j<13;j++){
               const h=lo+j*H/42
               B(0,h,.034,breadth-.14,.499,.117,0x394343)
            }
         })
         B(0,crownH-.298,0,w-.104,.593,d-.104,0x404948)
         B(-2.685,178.559,.111,18.152,8.382,21.866,0x5f655f)
         if(far)return
         B(-2.685,182.82,.111,18.443,.181,22.05,0x4e5758)
         for(let j=-2;j<=2;j++)G(-2.689,182.982,.11+j*4.087,0,()=>{
            B(0,.283,0,12.584,.599,3.732,0x808582)
            for(let s of S){
               colm(s*3,0,.592,.716,1.521,steel,10)
               colm(s*3,0,.694,.773,1.268,frame,9)
            }
         })
      })
   }
   function artWall(x,y,z,i){
      // Five original paintings visible from the garden. The short
      // standoff lets the dark reveals read between the backlit panels.
      G(x,y,z,0,()=>{
         const palette=[0x287c9d,0xbd5d33,0xd9ac48,0x6b6287,0x476578],c=palette[i%5]
         B(0,0,0,3.356,2.438,.133,0x453d35)
         P(0,.008,.073,3.279,2.329,0xeee6d5)
         P(0,0,.082,2.978,1.987,c)
         P(.736,-.221,.094,1.117,1.213,palette[(i+1)%5])
         for(let j=0;j<5;j++){
            const dy=sin(j+.617*i)*.594
            P(-.806+j*.162,dy,.104,.118,.779,j%2?0xf8d8a4:0x233838,0,0,.513)
         }
         P(.146,.218,.113,.816,.69,0xf6e3be,0,0,.261*(1+i))
         R(-.18,.159,.131,-.18,.159,.169,.233,0x3a5161,9)
      })
   }
   function lobby(direction){
      const [x,z,a,W]=elevations[direction],westFront=direction===0,parkFront=direction===2
      const long=westFront||parkFront,offset=parkFront?-4.444:0
      const Q=parkFront?W:westFront?W:w-4.436
      // Keep a covered, genuinely open lane under the east overhang.
      const slide=long?0:direction===1?-2.218:2.218
      const bottom=parkFront?stair:westFront?-.221:direction===1?-.075:-.451
      const width=Q-.067
      G(cx,base,cz,M6.turn,()=>G(x,0,z,a,()=>G(slide,0,offset,0,()=>{
         const measured=(v)=>grade(cx+x+cos(a)*(slide+v),cz+z-sin(a)*(slide+v))-base
         const sill=parkFront?bottom:min(measured(-width/2),measured(width/2))-.107
         B(0,head-.007,-2.232,width,.117,4.522,0xe3dfd2)
         B(0,sill-.077,-2.184,width,.177,4.381,0x6e6459)
         if(!near){
            B(0,(head+sill)*.5,-.219,width-.031,head-sill,.379,parkFront?0x9c9184:0x47585a)
            return
         }
         const span=width-4.692,n=long?18:16
         B(0,(head+sill)*.5,-4.369,span,head-sill,.373,parkFront?0xe0d2b8:0xada898)
         for(let s of S){
            const X=s*(width*.5-1.034)
            B(X,(head+sill)*.5,-1.944,2.078,head-sill,3.925,frame)
            B(X,(head+sill)*.5,.054,1.889,head-sill-.072,.117,0x48514f)
            B(s*(span*.5+.048),(head+sill)*.5,-2.198,.258,head-sill,4.472,0xc2bfb6)
         }
         const paneW=(span+.286)/n
         const high=head-.156
         for(let i=0;i<n;i++){
            const u=(i+.5-n/2)*paneW
            const enabled=westFront&&abs(u)<5.423
            if(!enabled)P(u,(high+sill)*.5,.017,paneW-.045,high-sill,pane)
            if(i%2===0)B(u,head-.124,-2.118,1.849,.044,.115,0xffedbe)
            B(u-paneW*.5,(high+sill)*.5,.017,.082,high-sill,.128,parkFront?steel:frame)
            B(u,high,.009,paneW,.211,.116,steel)
            if(!parkFront)B(u,sill+.382,.055,paneW-.061,.696,.093,0x3b4648)
         }
         if(westFront){
            const y=measured(0)+.119
            B(0,(head+sill)*.5,-5.672,14.28,head-sill,3.119,0xd4c9b6)
            B(0,y-.27,-.818,10.833,.511,2.043,0x918880)
            B(0,head-.732,.382,14.074,1.099,.953,0x394547)
            B(0,head-1.256,.936,14.289,.151,2.523,0x717978)
            B(0,head-1.159,2.182,14.352,.164,.129,0x354243)
            letters('1166',0,head-.733,.929,2.208,.727)
            for(let s of S)letters('six',s*3.543,head-.729,.932,3.971,.306)
            for(let i=-1;i<=1;i++){
               const x=i*3.513
               B(x,y+2.826,.099,3.379,.357,.472,frame)
               P(x,y+1.361,-.293,3.381,2.714,pane)
               for(let t of S){
                  const U=x+t*.821
                  B(U,y+1.364,.011,.084,2.774,.104,steel)
                  R(x+t*.139,y+1.296,.032,x+t*.139,y+2.028,.032,.033,rail,6)
               }
               colm(x,-.767,y+.033,y+2.812,.047,steel,6)
               colm(x,-.767,y+2.674,y+2.883,1.073,steel,14)
               G(x,y,-.767,.313+i*.277,()=>{
                  for(let a of [0,half]){
                     P(0,1.344,0,2.069,2.69,pane,a)
                     for(let s of S)B(s*1.034*cos(a),1.333,-s*1.034*sin(a),.058,2.699,.058,rail,a)
                  }
               })
            }
            letters('marsh',0,2.109,-4.049,6.177,.607)
            // Black café frontage, timber bar, menu strips and cups.
            B(-14.36,head-.581,.132,11.988,.959,.347,0x1c201e)
            letters('coffee',-14.36,head-.568,.329,5.19,.554)
            B(-14.334,y+2.066,-3.994,12.436,3.946,.23,0x382e25)
            B(-14.391,y+.546,-2.391,11.608,.982,.92,0x875e39)
            B(-14.392,y+1.079,-2.391,11.785,.11,.962,0x513d2f)
            for(let j=0;j<9;j++){
               const X=-19.426+j*1.266
               B(X,y+2.619,-3.779,1.184,.819,.139,0x191f1d)
               for(let i=0;i<5;i++)P(X,y+2.377+i*.118,-3.683,.756-.117*sin(i+.992*j),.034,0xd5c699)
               B(X,y+1.419,-2.477,.612,.559,.453,j%4===1?0x865438:0xc2bcad)
               colm(X,-3.032,y+1.413,head-.669,.023,iron,5)
               colm(X,-3.032,head-1.356,head-1.064,.147,0x897247,8)
            }
         }
         if(parkFront){
            B(0,stair+.009,-2.144,span,.124,4.441,0xd3c6ad)
            B(0,stair+1.841,-4.13,span,3.922,.171,0xf5e6cf)
            for(let j=-4;j<=4;j++){
               const X=j*5.32
               artWall(X,stair+1.935,-3.949,j+4)
               const v=X+2.538
               if(j===4)continue
               colm(v,-2.164,stair,head-.079,.304,0xf7efe1,10)
               colm(v,-2.164,head-.186,head-.069,.509,0xffedbb,14)
            }
            B(0,stair+.55,-1.578,6.933,1.091,.935,0xf6e9d1)
            B(0,stair+1.087,-1.565,7.067,.101,.979,0x313231)
         }else if(!westFront){
            for(let j=-4;j<=4;j++){
               const x=4.913*j
               colm(x,-.939,sill,head-.058,.259,0xcdc6b7,10)
               B(x,sill+1.79,-3.921,3.076,2.704,.445,j%3===0?0x5a5046:0x986d49)
               if(j%3===0)artWall(x,sill+2.318,-3.667,j+5)
            }
         }
      })))
   }
   function canopy(){
      // The arcade is continuous from street to street. Each column
      // reaches the same soffit as the two short tower returns.
      B(-550.961,base+head-.115,cz,4.429,.191,d+.017,0xd5cbb7)
      for(let j=0;j<8;j++){
         const x=-549.59,z=-232.63+j*6.843,y=yAt(x,z)
         colm(x,z,y-.031,base+head-.126,.279,steel,10)
         colm(x,z,y+.023,y+.237,.341,frame,10)
         colm(x,z,base+head-.382,base+head-.162,.407,0xd7cfbe,10)
         if(!near)continue
         B(x-.979,base+head-.233,z,1.439,.062,.123,0xffedc8)
         B(x-.971,base+head-.233,z+2.982,1.439,.062,.124,0xffedc8)
      }
      if(near)for(let s of S){
         const z=s>0?-181.887:-235.361,a=s>0?0:PI
         const x=-550.974,y=base+head-.694
         B(x,y,z,3.811,.931,.214,0x294b40)
         letters('pub',x,y+.156,z+s*.122,2.124,.268,a)
         letters(s>0?'east':'west',x,y-.183,z+s*.124,1.723,.18,a)
      }
   }
   phases(glassTop)
   if(far)return
   phases(deck,canopy,function sixthLobby(){lobby(0)},function eastGalleria(){lobby(2)},
      function northEnd(){lobby(3)},function southEnd(){lobby(1)},basin,
      function rearPlanting(){plants(0,5)},function tubs(){plants(5,garden6.length)})
   if(near)phases(benches,function sycamores(){trees(0,5)},function lindens(){trees(5,garden6.length)})
 }
 function streetLabel(id,x,y,z,w,h,a=0){
   if(!near)return
   const key='east'+id
   let g=memo.get(key)
   if(!g){
      const [u,v,W,H]=[
         [1,165,104,39],[108,165,149,18],[108,185,149,18],[260,166,78,37],
         [342,165,337,39],[2,206,109,38],[113,206,225,38],
         [343,206,85,38],[433,206,177,38],[613,206,66,38],
         [684,165,169,39],[857,165,164,39],
         [1,124,144,39],[147,124,59,39],[208,124,132,39],
         [342,124,155,39],[499,124,102,39],[603,124,78,39],[989,535,15,36],
         [343,84,250,37],[598,84,82,37],[684,84,31,37],[719,84,98,18],
         [822,84,56,37],[882,84,74,37],[960,84,61,37],[720,104,44,17],[772,104,42,17],
         [867,124,108,39],[979,124,42,39],[683,124,59,39],[744,124,59,39],[805,124,59,39],
         [683,206,52,39],[737,206,52,39],[791,206,125,39],[918,206,104,39],
         [1,247,130,39],[133,247,105,39],[240,247,100,39]
      ][id]
      g=new T.PlaneGeometry()
      const p=1-v/1024
      g.attributes.uv.array.set([u/1024,p,(u+W)/1024,p,u/1024,p-H/1024,(u+W)/1024,p-H/1024])
      memo.set(key,g)
   }
   k.add(g,materials.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 // The former Corn Exchange Bank at 1 East 42nd. A single carved
 // screen surrounds one large light and the two smaller side arches.
 function eastOne(w,base){
    const f=base+.018,W=w*.5,spring=6.361,high=14.735
    const arches=[[-4.271,3.061,1.021,.815],[0,spring,2.238,.911],[4.271,3.061,1.021,.815]]
    const cut=0xc7bca9,key=0xddd2bd,joints=0x897d70,lining=0x655b50,frame=0x86827a
    const trim=0xd1c9b8,dark=0x28272b
    function opening([x,y,r,depth]){
       const big=!x,n=big?21:13
       const pt=(t,d=0,z=0)=>[x+(r+d)*cos(PI*t),y+(r+d)*sin(PI*t),z]
       const z=-.723
       for(let i=0;i<n;i++){
          const a=pt(i/n),b=pt((i+1)/n)
          face(a,b,pt((i+1)/n,0,z),pt(i/n,0,z),cut)
          if(!near)continue
          const d=big?.031:.054,k=i===(n-1)*.5
          const t=(i+d*.5)/n,u=(i+1-d*.5)/n
          const v=k?.256:.098
          face(pt(t,0,v),pt(t,depth,v),pt(u,depth,v),pt(u,0,v),k?key:i%3===1?trim:cut)
          face(pt(t,0),pt(u,0),pt(u,0,v),pt(t,0,v),0xb7ab95)
          face(pt(t,depth,v),pt(u,depth,v),pt(u,depth,.032),pt(t,depth,.032),joints)
          if(k){
             B(x,y+r+depth*.496,v+.069,big?.316:.201,depth+.153,.211,big?joints:0x865b38)
             if(big)for(let j=-2;j<=2;j++)B(x+j*.063,y+r+.537,v+.226,.043,.561,.115,trim)
          }
       }
       for(let s of S)B(x+s*(r+.099),y*.5,-.392,.244,y+.049,.798,cut)
       B(x,(y+r)*.5,z-.372,r*2+.106,y+r+.427,.167,x>0?0xbdaf97:dark)
       if(!near)return
       arc(x,y,z,r-.04,r-.04,.074,frame,n)
       for(let s of S)B(x+s*(r-.048),y*.5,z,.091,y,.149,frame)
       B(x,.031,-.372,2*r,.141,.942,frame)
       if(x>0){
          B(x,3.016,-.954,r*2-.056,.065,.343,joints)
          return
       }
       P(x,(y+r)*.5,z-.087,r*2-.085,y+r-.034,pane)
       B(x,y,z+.046,r*2,.078,.103,frame)
       B(x,2.618,z+.061,r*2,.095,.114,trim)
       if(!big){
          for(let j=-3;j<=3;j++)B(x+j*.224,1.321,z+.023,.036,2.627,.064,frame)
          return
       }
       for(let i of S){
          B(i*.773,(y+r-.154)*.5,z+.063,.062,y+r-.16,.103,frame)
          B(i*1.719,1.284,z+.063,.062,2.599,.123,trim)
          B(i*2.856,1.493,.118,.908,.519,.121,0x957038)
          streetLabel(10,i*2.856,1.492,.193,.827,.408)
       }
       B(0,4.147,z+.064,2*r,.069,.137,frame)
       streetLabel(11,0,3.457,z+.089,2.426,.292)
       for(let s of S){
          const x=s*.869
          B(x,1.322,z+.09,.074,2.598,.112,trim)
          B(x+.183*s,1.284,z+.194,.046,.872,.094,trim)
          R(x,2.641,z+.04,x-s*.637,2.641,z+.568,.06,trim,6)
          R(x-s*.637,2.641,z+.568,x-s*.637,.092,z+.568,.058,trim,6)
       }
    }
    function facade(){
       const outer=[[-W,-.623],[W,-.623],[W,high],[-W,high]]
       const holes=arches.map(([x,y,r])=>{
          const p=[[x-r,-.364],[x+r,-.364]],n=x?13:21
          for(let i=0;i<=n;i++)p.push([x+r*cos(PI*i/n),y+r*sin(PI*i/n)])
          return p
       })
       const pts=[outer,...holes].flat(),g=new T.BufferGeometry()
       const [contour,...voids]=[outer,...holes].map(p=>p.map(([x,y])=>new T.Vector2(x,y)))
       g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([x,y])=>[x,y,0]),3))
       g.setAttribute('uv',new T.Float32BufferAttribute(pts.flatMap(([x,y])=>[x/3,y/3]),2))
       g.setIndex(T.ShapeUtils.triangulateShape(contour,voids).flat())
       g.computeVertexNormals()
       k.add(g,pale)
       B(0,high-.092,-3.891,w-.11,.168,7.891,cut)
       for(let arch of arches)opening(arch)
       if(!near)return
       // Joints stop at the reveals. Keep the point of each keystone
       // and the round vents clear of the courses.
       for(let i=0;i<18;i++){
          const y=.656+i*.541
          let l=-W
          function band(r){
             if(r>l+.036)B((l+r)*.5,y,.023,r-l,.023,.031,joints)
             for(let j=0;j<9;j++){
                const x=-W+.698*(i%2)+j*1.536
                if(x>l+.014&&x<r-.014)B(x,y+.261,.031,.016,.507,.025,joints)
             }
          }
          for(let [x,h,r,t]of arches){
             if(y>h+r+t)continue
             const d=y<=h?r:Math.sqrt(max(0,(r+t)**2-(y-h)**2))
             band(x-d)
             l=x+d
          }
          band(W)
       }
       for(let x of [-5.858,-2.859,2.866,5.833])B(x,.412,.042,abs(x)>4?.941:1.177,.779,.134,0x9f9c94)
    }
    function crown(){
       for(let s of S){
          const x=s*4.142,y=8.253
          B(x,y,.101,1.691,1.691,.201,0xaba28e)
          R(x,y,.181,x,y,.272,.575,lining,18)
          for(let i=0;i<18;i++){
             const a=i*tau/18
             B(x+.712*cos(a),y+.712*sin(a),.255,.172,.161,.129,i%2?trim:cut)
          }
          for(let j=-3;j<=3;j++)B(x,y+j*.125,.281,2*Math.sqrt(.293-.015625*j*j),.033,.084,0x837667)
       }
       for(let i of [-2,-1,0,1,2]){
          const x=i*(abs(i)===2?2.073:1.611),y=11.735
          B(x,y,.082,1.491,2.121,.196,lining)
          B(x,y,.173,1.325,1.939,.081,dark)
          P(x,y,.226,1.244,1.871,pane)
          B(x,y+.039,.265,1.321,.058,.089,frame)
          B(x,y-1.113,.226,1.644,.15,.461,joints)
       }
       B(0,12.889,.208,w-.056,.174,.444,cut)
       B(0,13.401,.129,w-.075,.996,.273,0xa99d8a)
       B(0,13.952,.302,w+.074,.153,.681,trim)
       B(0,14.335,.186,w-.071,.556,.396,0xa89d8a)
       B(0,14.642,.343,w+.074,.177,.683,key)
       const d=(w-.421)/11
       for(let i=-5;i<=5;i++){
          const x=i*d
          for(let j=-5;j<5;j++){
             const t=j*.2,u=t+.2
             R(x+d*.467*t,13.137+.541*t*t,.327,x+d*.467*u,13.137+.541*u*u,.327,.088,cut,4)
          }
          R(x-d*.5,13.633,.246,x-d*.5,13.633,.56,.192,trim,7)
          B(x,13.174,.51,.147,.197,.163,0xc9bba4)
       }
       for(let j=-23;j<=23;j++)B(j*.264,14.315,.463,.124,.214,.226,trim)
       const ledge=24.504
       B(0,ledge-.076,.433,w-.229,.276,.864,trim)
       B(0,ledge+.723,.561,w-.203,.149,.521,key)
       for(let j=-2;j<=2;j++)B(j*2.939,ledge-.507,.416,.41,.802,.632,joints)
       for(let j=-19;j<=19;j++)B(j*.307,ledge+.38,.538,.116,.684,.364,cut)
    }
    G(0,f,0,0,()=>{k.phases(facade);if(near)k.phases(crown)})
 }
 function dining(w,level,Mcd){
    // 18 and 20 East 42nd. Keep the envelope and its masonry. The
    // physical display rooms extend 5 m back from the pavement line.
    const f=level+.024,hw=w*.5,trim=0x26272a,plinth=0x4a4641,metal=0x88857d
    const door=0x545658,umber=0x684331,red=0xbf271f,cream=0xe1ddd2
    const H=Mcd?13.271:9.663,top=(Mcd?24.1:25.3)-.024
    const width=w-.48
    const glow=materials.sixthGlow||=new T.MeshBasicMaterial({color:0xfff8df,toneMapped:false})
    const staff=restaurantStaff[Mcd?1:0]
    const brushed=0xaeb6b4,nickel=0xd5d7c9,black=0x131618,steel=0x657174,bark=0x744329,
          oak=0xb77742,sugar=0xfff1d5,amber=0xe6ad55,charcoal=0x322b25,espresso=0x482717
    const stile=(x,y,z,W,h,d,c)=>k.section(x,y,z,W,h,d,c,19)
    const lip=(x,y,z,W,h,d,c)=>k.section(x,y,z,W,h,d,c,28)
    const disc=(x,y,z,r,color,n=8)=>R(x,y,z-.011,x,y,z,r,color,n)
    const plots=[
       [2,411,358,80],[365,411,122,80],[491,411,122,80],[616,411,121,80],
       [741,412,196,38],[742,456,77,29],[826,456,100,29],[942,412,79,36],[942,453,79,36]
    ]
    function plate(id,x,y,z,W,h,a=0){
       const tag='lunch'+id
       let g=memo.get(tag)
       if(!g){
          const [u,v,w,h]=plots[id]
          g=new T.PlaneGeometry()
          const t=g.attributes.uv
          for(let j=0;j<4;j++)t.setXY(j,(u+t.getX(j)*w)/1024,1-(v+h*(1-t.getY(j)))/1024)
          memo.set(tag,g)
       }
       k.add(g,materials.art,M.makeRotationY(a).scale(V.set(W,h,1)).setPosition(x,y,z))
    }
    function exterior(){
       B(0,H*.5-.281,-5.155,w-.079,H+1.484,.271,trim)
       B(0,-.328,-2.484,w-.023,.626,5.129,plinth)
       B(0,H-.116,-2.422,w-.017,.22,5.079,metal)
       for(const s of S){
          B(s*(hw-.164),H*.5-.191,-.711,.322,H+.707,1.501,trim)
          if(near)B(s*(hw-.096),1.674,-3.127,.156,3.428,3.681,charcoal)
       }
       B(0,.003,-.104,w-.042,.087,.363,steel)
       if(!near){
          B(0,H*.5,-.174,width,H,.136,Mcd?0x533425:0x3b413f)
          B(0,2.936,.089,width-.11,.356,.244,Mcd?red:trim)
          return
       }
       glowWall(0,1.671,-4.993,width,3.334,Mcd?1:3)
       glowWall(0,.004,-2.526,width,4.736,5,0,-half)
       B(0,3.31,-2.528,width-.048,.138,4.943,Mcd?cream:0x786450)
       for(const s of S){
          const x=s*(width*.5-.143)
          B(x,1.512,-.031,.212,3.521,.282,steel)
          stile(x-s*.073,1.511,.128,.032,3.208,.044,nickel)
          const t=s*(width*.25+.5)
          lip(t,.146,-.129,width*.5-1.081,.267,.371,trim)
          lip(t,.283,.026,width*.5-1.087,.042,.13,metal)
       }
       // The darker pair has narrow brass pivots, the wider storefront
       // uses satin aluminium slider rails and a pull on each leaf.
       const W=width*.5-.202,D=Mcd?1.081:1.008
       const frame=Mcd?0x4a4c4b:0x292828
       for(const side of S){
          const x=side*(W+D)*.5
          P(x,1.668,-.116,W-D-.045,2.789,pane)
          if(!Mcd)stile(x,1.642,-.091,.05,2.833,.131,frame)
          stile(side*D,1.493,-.071,.101,3.12,.249,frame)
          stile(side*(D-.046),1.508,.055,.018,3.008,.03,brushed)
          B(side*(D-.117),1.279,-.176,.096,2.579,.312,frame)
          B(side*.028,1.284,-.273,.049,2.561,.066,frame)
          const u=side*(D-.124)*.5
          P(u,1.302,-.287,D-.176,2.49,pane)
          lip(u,.151,-.235,D-.129,.159,.096,frame)
          lip(u,1.057,-.194,D-.132,.057,.081,brushed)
          lip(u,2.462,-.215,D-.154,.141,.179,frame)
          B(side*.185,1.156,-.087,.032,1.067,.043,nickel)
          for(let Y of [.664,1.641])B(side*.185,Y,-.162,.048,.052,.156,steel)
          if(fine){
             B(side*(D-.206),2.398,-.094,.25,.073,.123,metal)
             R(side*(D-.194),2.427,-.045,side*(D-.495),2.501,-.126,.013,steel,5)
             P(side*.263,1.517,-.232,.087,.204,Mcd?red:amber)
             for(let j=0;j<3;j++)P(side*.263,1.554-j*.04,-.221,.062,.015,cream)
             disc(side*(D-.119),1.176,-.009,.051,brushed)
          }
       }
       P(0,2.801,-.152,D*2-.116,.49,pane)
       lip(0,2.546,-.038,2*D+.181,.1,.228,frame)
       lip(0,3.069,-.013,width-.098,.134,.265,trim)
       lip(0,3.134,.082,width-.126,.034,.11,steel)
       lip(0,.052,-.104,2*D+.048,.044,.428,nickel)
       // Recessed downlights have a bright centre and a brass reflector.
       for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
          const X=i*1.013,Z=-.52-j*1.641
          colm(X,Z,3.177,3.252,.119,Mcd?steel:bark,7)
          colm(X,Z,3.161,3.181,.087,glow,7)
       }
       if(!Mcd){
          for(let i=-10;i<=10;i++)lip(0,3.191,-2.425+.22*i,width-.08,.115,.063,[umber,bark,oak][(i+10)%3])
       }
       k.night?.shop?.(0,2.089,.523,width,Mcd?0xffdfa6:0xffc58c,.664)
    }

    function till(x,y,z,dark=false){
       B(x,y+.033,z,.311,.066,.209,black)
       B(x,y+.128,z,.073,.142,.089,steel)
       B(x,y+.246,z,.393,.256,.067,dark?black:trim,0,-.142)
       P(x,y+.246,z+.041,.336,.199,dark?0x31414a:0x354b4c,0,-.142)
       P(x,y+.245,z+.054,.277,.026,cream,0,-.142)
       B(x+.249,y+.146,z+.031,.096,.157,.101,trim,0,-.247)
    }
    function service(){
       // The cashier works at the short return of the cold bar. Place the
       // register beside the reach envelope rather than under the hands.
       const [,staffX,staffZ]=staff
       const X=Mcd?.61:1.278,W=Mcd?4.674:2.589,Z=staffZ+.368
       B(X,.481,Z+.376,W,.949,.7,Mcd?bark:0x798586)
       lip(X,.152,Z+.735,W-.078,.172,.117,black)
       B(X,.977,Z+.392,W+.142,.106,.798,Mcd?0xf3eadb:nickel)
       lip(X,.914,Z+.771,W+.097,.032,.099,glow)
       lip(X,.824,Z+.741,W+.071,.099,.063,Mcd?umber:brushed)
       if(Mcd){
          for(let j=0;j<24;j++)stile(X+(j-11.5)*(W-.14)/24,.505,Z+.743,.145,.528,.053,
             [0x784225,0x9f5e30,0xaa693a,0x955b30,0xb76c36][(j*7)%5])
       }else{
          for(let j=-1;j<=1;j++){
             const u=X+j*.808
             P(u,.519,Z+.735,.787,.463,j===1?0x566061:0x9ca09d)
             for(let k=0;k<4;k++)P(u,.411+.055*k,Z+.741,.513,.019,steel)
          }
       }
       till(staffX-.549,1.032,Z+.38,Mcd)
       if(fine)for(let i=0;i<4;i++){
          const x=staffX+.462+.116*i
          const H=.243+.018*cos(i*1.427)
          colm(x,Z+.293,1.037,1.04+H,.049,Mcd?cream:0xeddfcd,7)
          colm(x,Z+.293,1.153,1.182,.053,Mcd?red:0x477354,7)
          for(let h=0;h<3;h++)colm(x,Z+.293,1.022+H-.031*h,1.037+H-.031*h,.055,white,7)
       }
       if(!Mcd)return
       // Pick-up bags, napkin dispenser and a brushed service hatch.
       for(let i=0;i<3;i++){
          const x=1.659+i*.292,z=Z+.323+i*.093,H=[.328,.248,.413][i]
          B(x,1.03+H*.5,z,.214,H,.189,0xb88351)
          B(x,1.027+H,z+.012,.226,.061,.204,0xcc9967)
          P(x,1.109+H*.21,z+.101,.15,.087,red)
          P(x,1.11+H*.21,z+.108,.102,.017,amber)
       }
       B(-1.306,1.252,Z+.41,.548,.459,.386,steel)
       lip(-1.306,1.27,Z+.592,.436,.12,.092,trim)
       B(-1.306,1.308,Z+.65,.315,.116,.065,white,0,.469)
    }

    function hotBar(){
       // The short end of a double-sided island faces 42nd Street.
       // Frosted well dividers support a pair of chrome guard rails.
       const X=-1.426,Z=-2.523
       B(X,.551,Z,1.328,.951,3.651,steel)
       B(X,.546,Z+.059,1.239,.863,3.628,brushed)
       lip(X,.971,Z+.028,1.522,.087,3.848,nickel)
       lip(X,.219,-.631,1.412,.229,.073,0x394342)
       for(let j=-2;j<=2;j++)stile(X+j*.27,.577,-.62,.229,.483,.044,j%2?brushed:0xbbc1ba)
       lip(X,.868,-.564,1.486,.044,.106,brushed)
       lip(X,.832,-.536,1.343,.024,.035,glow)
       for(const side of S){
          const x=X+side*.675
          for(const z of [-.759,-2.61,-4.189]){
             colm(x,z,1.009,1.579,.022,brushed,6)
             R(x,z< -1?1.557:1.543,z,X+side*.418,1.681,z,.026,nickel,7)
          }
          B(X+side*.445,1.658,Z,.043,.076,3.64,nickel)
          B(X+side*.423,1.604,Z,.086,.027,3.63,glow)
          const shelfX=X+side*.334
          for(let j=0;j<6;j++){
             const z=-.911-j*.564
             B(shelfX,1.013,z,.603,.061,.533,0x404639)
             const n=(j+2*side+7)%6,c=[0xdd9238,0xacca49,0xd64421,0x719442,0xf1b370,0xb84226][n]
             B(shelfX,1.039,z,.551,.061,.471,c)
             if(!fine&&j>1)continue
             for(let q=0;q<6;q++){
                const u=shelfX+(.17+.031*sin(j+q))*(q%3-1),v=z+(q<3?-.12:.112)
                k.section(u,1.084+.019*cos(q+j),v,.138,.085,.17,q%3?c:[0xfeb53f,0xa0b340,0xb23a1e][j%3],23,1.732*q,.186)
             }
          }
       }
       B(X,1.678,Z,1.04,.056,3.664,brushed)
       B(X,1.643,-.656,1.165,.143,.137,metal)
       lip(X,1.585,-.577,1.092,.024,.071,glow)
       for(let i=0;i<5;i++){
          const x=X+(i-2)*.191
          for(let h=0;h<(fine?5:3);h++)lip(x,1.724+h*.042,-.897,.177,.034,.356,h%2?0xc3cbc2:0xe6e4da)
       }
       // Deliberately leave a clear gap through the entrance. The kiosk
       // and its backlit header sit entirely behind the end pane.
       const a=-2.561
       B(a,.873,-.992,.635,1.661,.517,0x1b313f)
       lip(a,.561,-.711,.587,.163,.147,metal)
       P(a,1.289,-.725,.471,.386,black)
       P(a,1.289,-.718,.405,.289,0x487888)
       for(let i=0;i<3;i++)P(a,1.222+i*.056,-.709,.239,.026,0x93c6cd)
       B(a,.953,-.664,.528,.103,.217,brushed,0,-.25)
       B(a,1.842,-.992,.674,.312,.558,black)
       plate(7,a,1.841,-.702,.598,.269)
       plate(8,2.511,2.108,-.227,.785,.348)
       for(const s of S)stile(2.511+s*.296,2.41,-.245,.012,.333,.013,trim)
    }

    function pantry(){
       // Existing stock atlas under individual valances. The open band at
       // the centre leaves the warm rear wall readable between displays.
       for(const s of S){
          const x=s*1.94
          B(x,1.433,-4.647,1.794,2.77,.553,trim)
          sign(s<0?40:41,x,1.493,-4.358,1.713,2.32)
          for(let j=0;j<6;j++)lip(x,.511+j*.284,-4.321,1.734,.042,.143,brushed)
          B(x,2.691,-4.298,1.768,.041,.113,glow)
          for(const a of S)stile(x+a*.798,1.483,-4.32,.044,2.429,.083,metal)
       }
       for(let i=0;i<3;i++){
          lip(.046,1.011+.59*i,-4.712,1.886,.094,.387,umber)
          for(let j=-3;j<=3;j++){
             const x=.046+j*.228,H=.243+.047*cos(2.23*j+i)
             const y=1.064+.59*i
             B(x,y+H*.5,-4.649,.184,H,.161,[0xc99a51,0xb56128,0x9e5141,0x425c54][(i+j+4)%4])
             P(x,y+H*.61,-4.559,.127,.083,sugar)
          }
       }
       // Marquee at the head of the hot line, hung below a wood beam.
       for(const s of S)stile(s*1.641,2.987,-1.342,.034,.571,.039,metal)
       B(0,2.446,-1.478,3.978,.748,.223,espresso)
       plate(0,0,2.446,-1.351,3.948,.724)
       for(const s of S)lip(0,2.449+s*.367,-1.341,4.019,.061,.068,amber)
    }

    function quickService(){
       // A chilled pass, fluted wall cladding and the illuminated order
       // panels remain legible at normal eye height through the transom.
       for(let j=-5;j<=5;j++)stile(j*.504,1.431,-4.828,.481,2.816,.167,j%2?0xb08c60:0x946339)
       B(.075,1.256,-4.681,3.71,1.228,.226,0x3b4141)
       for(let j=0;j<3;j++){
          lip(.073,.861+j*.384,-4.492,3.533,.073,.259,brushed)
          lip(.073,.918+j*.384,-4.452,3.441,.022,.139,glow)
          for(let i=0;i<7;i++){
             const x=-1.36+i*.482
             B(x,1.051+j*.384,-4.514,.313,.188,.287,(i+j)%3?0xa67435:cream)
             P(x,1.053+j*.384,-4.358,.286,.044,red)
          }
       }
       for(let j=-1;j<=1;j++){
          const x=j*1.563
          B(x,2.465,-2.362,1.539,.91,.149,black)
          plate(j+2,x,2.461,-2.273,1.452,.823)
          B(x,2.791,-2.516,.094,.811,.102,steel)
          lip(x,2.015,-2.286,1.437,.03,.061,metal)
       }
       for(const s of S){
          const x=s>0?2.047:-1.442
          B(x,1.714,-2.128,.86,.253,.092,black)
          plate(s>0?6:5,x,1.714,-2.069,.827,.231)
          stile(x,1.929,-2.151,.021,.206,.027,black)
       }
       // The pair of freestanding kiosks turn slightly towards the queue.
       for(const s of S)G(s*(width*.5-.883),.011,-.863,s*-.218,()=>{
          B(0,.081,0,.653,.117,.476,trim)
          B(0,.58,0,.414,.963,.246,0xd4d3c7)
          B(0,1.473,0,.588,1.216,.208,0xcac7ba)
          B(0,1.484,.118,.536,1.152,.065,black)
          plate(s===1?3:1,0,1.693,.163,.484,.356)
          P(0,1.951,.158,.48,.125,red)
          for(let j=0;j<3;j++){
             P(0,1.397-j*.102,.153,.463,.077,j===2?0xd0d4ce:0xebe9dd)
             for(let i=-1;i<=1;i++)P(.133*i,1.397-j*.102,.164,.081,.045,[amber,oak,red][(i+j+2)%3])
          }
          P(0,1.063,.162,.381,.061,0x5d8655)
          B(.181,.834,.166,.142,.233,.105,trim,0,-.323)
          lip(.026,.672,.098,.186,.047,.114,black)
       })
    }

    function tabletime(){
       const frame=0x363632
       B(0,3.223,-.075,width,.317,.212,frame)
       B(0,4.513,.061,2.219,1.911,.502,trim)
       if(!near)return
       // A square clock mark sits in front of the second-floor glazing.
       // Loose, staggered battens follow the full-height front screen.
       streetLabel(5,0,4.511,.325,2.158,1.851)
       B(0,2.947,-.037,3.116,.288,.236,black)
       streetLabel(6,0,2.95,.092,2.899,.237)
       lip(0,3.341,.129,width-.113,.074,.334,metal)
       lip(0,3.379,.281,width-.168,.022,.092,nickel)
       for(const side of S){
          stile(side*1.111,4.519,.281,.056,1.926,.147,steel)
          lip(0,4.517+side*.948,.284,2.218,.054,.161,brushed)
       }
       const W=width*.25
       for(let j=0;j<4;j++){
          const x=(j-1.5)*W
          P(x,6.419,-.252,W-.056,6.065,pane)
          stile(x-W*.5,6.481,-.218,.074,6.017,.202,frame)
       }
       B(0,6.561,-4.731,width,.1,.228,bark)
       glowWall(0,6.577,-4.979,width,5.973,3)
       B(0,4.498,-2.769,width,.265,4.378,oak)
       lip(0,4.613,-.562,width,.08,.136,0xe4b679)
       for(let j=-3;j<=3;j++){
          const x=j*.818
          B(x,5.411,-1.912,.663,.072,.68,cream)
          colm(x,-1.912,4.602,5.38,.032,steel,5)
          B(x,5.059,-2.619,.766,.601,.447,0xb4733e)
          B(x,5.491,-2.718,.774,.661,.137,0xb37c46)
          colm(x,-1.563,7.047,9.54,.012,frame,5)
          colm(x,-1.563,6.847,7.084,.157,glow,7)
       }
       for(let i=-8;i<=8;i++){
          const x=.326*i
          let X=x
          for(let j=0;j<6;j++){
             const u=x+.148*sin(i*.561+j*.982)
             const a=atan2(X-u,.994),span=hypot(.994,u-X)
             k.section((u+X)*.5,3.901+.994*j,-.127,.044,span+.019,.098,
                [0x514c37,0x77755c,0x635940,0x88745b][(i+12)%4],19,0,0,a)
             X=u
          }
       }
    }
    function arches(x,y,z,w,h,a){
       G(x,y,z,a,()=>{
          const n=14
          for(const s of S)for(let j=0;j<n;j++){
             const pt=(i,inner,d=0)=>{
                const q=i*PI/n
                return [(s*.242+(.24-.066*inner)*cos(q))*w,h*((.957-inner*.151)*sin(q)-.487),d]
             }
             face(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),0xffc52c)
             if(!near)continue
             face(pt(j,0),pt(j,0,-.075),pt(j+1,0,-.075),pt(j+1,0),0xe69619)
             face(pt(j,1),pt(j+1,1),pt(j+1,1,-.076),pt(j,1,-.076),0xc88318)
          }
       })
    }
    function diningRoom(){
       const mid=3.109,head=H-.369
       B(0,head+.163,-.238,w-.094,.395,.595,trim)
       B(.216,2.959,.049,4.362,.447,.652,red)
       for(const s of S){
          B(s*(hw-.398),(head+mid)*.5,-.092,.334,head-mid,.449,cream)
          B(s*(hw-.583),1.576,-.068,.218,3.214,.176,0x676460)
       }
       for(const h of [mid+1.789,8.734,head-.113])B(0,h,-.044,width-.287,.284,.191,cream)
       if(!near)return
       plate(4,.216,2.961,.387,2.896,.394)
       lip(.216,3.213,.162,4.439,.069,.521,0x90271f)
       lip(.216,2.726,.189,4.239,.047,.384,glow)
       // Warm slatted transoms and turn-out booths at the two upper levels.
       for(const h of [mid+.128,8.83]){
          const v=h<5?1.592:1.042,base=h+v,Y=h<5?8.574:head-.391
          B(0,h+v*.5,-.265,width-.72,v,.268,0x51352a)
          for(let i=0;i<v/.111;i++)lip(0,h+.026+i*.111,-.079,width-.791,.061,.175,
             [bark,0x916147,0x785541][i%3])
          B(0,base-.089,-2.533,width,.216,4.714,cream)
          glowWall(0,(base+Y)*.5,-4.966,width-.144,Y-base,0)
          glowWall(0,base+.035,-2.489,width-.356,4.627,2,0,-half)
          for(let i=-1;i<=1;i++){
             const x=i*1.844
             B(x,base+.314,-1.683,1.486,.551,.547,0x845140)
             B(x,base+.762,-1.938,1.461,.744,.129,0xa7693d)
             colm(x,-1.143,base+.078,base+.782,.032,metal,5)
             B(x,base+.793,-1.133,1.127,.093,.633,cream)
             colm(x,-1.51,Y-1.111,Y-.019,.021,trim,5)
             colm(x,-1.51,Y-1.217,Y-1.067,.194,glow,8)
             stile(x-.925,(base+Y)*.5,-.12,.067,Y-base,.118,steel)
             P(x,(base+Y)*.5,-.172,1.829,Y-base-.029,pane)
             if(fine){
                colm(x+.294,-1.122,base+.836,base+1.023,.064,red,7)
                colm(x+.294,-1.122,base+1.022,base+1.041,.071,cream,7)
                B(x-.11,base+.872,-1.074,.32,.087,.179,0xbf9064)
             }
          }
       }
       B(-.849,8.776,.161,.374,8.1,.124,red)
       lip(.294,8.619,.254,2.721,.469,.156,cream)
       arches(0,4.054,.264,1.848,1.296,0)
       const x=-hw+.417
       B(x,4.419,1.111,.195,1.881,1.698,red)
       for(const Y of [3.877,5.068])B(x,Y,.238,.147,.176,.758,trim)
       for(const s of S)arches(x+s*.177,4.427,1.118,1.409,1.273,s*half)
    }
    function masonry(){
       const n=Mcd?3:4,clr=Mcd?0xb7a997:0xc5b59d,m=(top-H)/n
       const d=(w-.193)/3
       B(0,H+.094,.019,w-.074,.218,.302,clr)
       B(0,top-.095,.074,w-.097,.216,.566,clr)
       if(!near)return
       for(let j=0;j<=3;j++){
          const x=(j-1.5)*d
          B(x,(H+top)*.5,.014,(Mcd?.367:.577)*(j===0||j===3?.65:1),top-H,.282,clr)
       }
       for(let j=0;j<n;j++){
          const y=H+j*m,band=Mcd?.963:1.338
          B(0,y+band*.5,.087,w-.064,band,.231,clr)
          B(0,y+band-.068,.179,w-.117,.125,.147,Mcd?0x91785e:0x9e927d)
          for(let i=-1;i<=1;i++){
             const x=d*i,w=d-(Mcd?.321:.558),h=m-band-.067
             B(x,y+band+.5*h,.102,w,h,.132,0x2c3034)
             P(x,y+band+.5*h,.181,w-.125,h-.119,pane)
             B(x,y+band+.61*h,.214,w-.145,.049,.092,0x343336)
             B(x,y+band+.468*h,.207,.051,h-.095,.067,0x3c3933)
             if((j-i)%3===1)B(x,y+band+.846*h,.175,w-.197,.242*h,.038,0x826e5d)
          }
       }
    }
    G(0,f,0,0,()=>{
       phases(exterior,Mcd?diningRoom:tabletime,masonry)
       if(near){
          phases(service)
          if(Mcd)phases(quickService)
          else phases(hotBar,pantry)
       }
    })
}
 // Emigrant occupies the through lot. On E 43rd its glass faces a
 // planted forecourt with a separate entrance for 6 E 43 at the west.
 function savingsHall(base,h,back){
    const darkMetal=0x323030,satin=0xa4a6a3,frame=0x6d695e,bronze=0x68554a
    const tile=back?0xb39e87:0x85695d,metal=0x464341,w=back?29.269:24.532
    const f=grade(back?-232.249:-229.927,back?4.166:60.047)+.044
    const H=h-f,top=H-2.045,fin=base+26-f,d=back?8.413:6.537
    const glow=materials.sixthGlow||=new T.MeshBasicMaterial({color:0xfff8df,toneMapped:false})
    const start=-w*.5+.721,end=back?w*.5-6.04:w*.5-.721
    const run=end-start,mid=(start+end)*.5
    function envelope(){
       B(0,-.289,-d*.5,w-.073,.558,d-.018,0x7a776f)
       B(0,top+.114,-d*.5,w-.094,.206,d-.031,cream)
       B(0,top*.5,-d,w-.083,top+.392,.171,cream)
       B(0,(top+H)*.5,-.113,w-.048,H-top+.093,.393,tile)
       for(let x of [-w*.5+.351,w*.5-.357,end+.35]){
          if(!back&&x===end+.35)continue
          B(x,top*.5-.224,-.442,.685,top+.476,1.054,tile)
       }
       for(let s of S)B(s*(w*.5-.217),top*.5,-d*.5,.352,top+.091,d-.156,tile)
       B(mid,.021,-.161,run,.32,.384,darkMetal)
       if(!near){
          B(mid,top*.5,-.208,run,top,.262,0x445353)
          if(back)B(end+2.888,top*.5,-.066,5.371,top,.231,0x505150)
          return
       }
       streetLabel(4,mid,top+.781,.117,run*.811,.789)
       const count=back?29:24,p=w/count
       for(let j=1;j<count;j++){
          const x=(j-count*.5)*p
          B(x,(H+fin-.197)*.5,.198,.161,fin-H+.183,.521,bronze)
          B(x,(H+fin-.158)*.5,.464,.057,fin-H+.207,.063,0x998579)
       }
       for(let j=1;j<5;j++)B(0,H+(fin-H)*j/5,.138,w-.094,.127,.128,darkMetal)
       for(let j=-3;j<=3;j++){
          B(j*w/7,top-.167,-.373,.204,.099,.297,glow)
       }
    }
    function teller(){
       const pitch=run/7
       for(let j=-3;j<=3;j++){
          const x=mid+j*pitch
          glowWall(x,top*.497,-d+.136,pitch-.068,top-.246,back?1:0)
          glowWall(x,.013,-d*.5,pitch-.047,d-.249,2,0,-half)
          B(x,1.245,-d+1.556,pitch-.042,.119,1.069,cream)
          B(x,.699,-d+1.485,pitch-.063,1.068,.913,0x7e5b3e)
          B(x,1.519,-d+1.656,.438,.406,.18,darkMetal)
          B(x+.468,1.693,-d+1.959,.055,.823,.077,satin)
          B(x+.466,1.978,-d+1.955,.377,.371,.118,0x38493f)
          for(let i=0;i<3;i++){
             const z=-(i+.426)*d/3
             colm(x,z,top-.191,top-.081,.197,metal,8)
             colm(x,z,top-.226,top-.169,.146,glow,8)
          }
       }
       const x=mid+.947
       for(let side of S)B(x+side*3.59,top*.5+1.997,-3.741,.041,top-3.771,.041,satin)
       B(x,3.881,-3.73,7.573,1.117,.291,darkMetal)
       streetLabel(8,x+.416,3.874,-3.556,5.997,.778)
       for(let j=-1;j<=1;j++)B(x-3.086,3.868+j*.16,-3.564,1.04,.091,.067,glow)
    }
    function screens(){
       const n=12,pitch=run/n,entry=mid+.097
       B(mid,2.529,-.169,run,.109,.203,metal)
       for(let i=0;i<n;i++){
          const x=start+(i+.5)*pitch,high=top-2.578
          B(x-pitch*.5,top*.5,-.141,.059,top-.122,.109,satin)
          P(x,top-.5*high,-.193,pitch-.049,high-.071,pane)
          if(i>=4&&i<=7)continue
          P(x,1.284,-.171,pitch-.051,2.429,pane)
          if(back||i<3)continue
          B(x,1.33,-.436,pitch-.077,2.185,.144,0xdddacf)
          B(x,2.253,-.342,pitch-.078,.371,.062,0xb52721)
          B(x,.418,-.338,pitch-.081,.383,.065,0x283775)
          for(let j=-1;j<=1;j++)B(x,1.322+j*.143,-.328,pitch*(j?.29:.572),.04,.094,metal)
       }
       const r=2*pitch
       B(entry,2.741,.141,r*2,.327,.937,satin)
       streetLabel(4,entry,2.734,.633,r*1.766,.259)
       for(let j=-2;j<=2;j++){
          const x=entry+j*pitch
          B(x,1.247,.021,.084,2.509,.193,satin)
          if(j===2)continue
          P(x+pitch*.5,1.277,-.069,pitch-.068,2.412,pane)
          B(x+pitch*.5,.891,.133,pitch-.137,.071,.119,metal)
          B(x+pitch*.216,1.169,.161,.046,.993,.072,satin)
       }
       if(back)return
       B(start-.317,4.296,.559,.131,1.29,1.032,0x294b39)
       for(let s of S)streetLabel(9,start-.239+.156*(s-1)*.5,4.289,.565,.935,.476,s*half)
       const x=start+1.5*pitch
       B(x,2.937,-.204,pitch*2.973,.694,.148,0x315142)
       streetLabel(8,x,2.929,-.106,pitch*2.282,.488)
       for(let j=0;j<3;j++){
          const x=start+pitch*(j+.5)
          B(x,1.218,-.867,pitch-.384,2.358,.328,frame)
          B(x,1.494,-.656,pitch-.747,.721,.122,0x2c3842)
          B(x,1.023,-.515,pitch-.682,.109,.32,metal)
       }
    }
    function canopy(){
       const x=end+3.011
       B(x,top*.5,-.289,5.156,top,.528,metal)
       B(x,3.655,1.112,5.578,.973,2.469,satin)
       B(x,1.411,.334,4.071,3.091,1.406,frame)
       if(!near)return
       for(let i=-9;i<=9;i++)B(x+i*.266,(top+4.188)*.5,.073,.101,top-4.204,.202,darkMetal)
       B(x,1.508,1.063,3.88,2.929,.185,0x4c4740)
       glowWall(x,1.558,1.183,3.748,2.867,0)
       for(let i=-2;i<=2;i++)B(x+.955*i,1.593,1.29,.085,3.121,.153,satin)
       for(let i of [-1.5,-.5,.5,1.5])P(x+.952*i,1.563,1.227,.923,2.936,pane)
       for(let i of [.438,1.283,2.339])B(x,i,1.291,3.912,.136,.178,satin)
       for(let s of S)B(x+s*.126,1.303,1.416,.069,.873,.143,metal)
       B(x,3.152,1.432,4.883,.068,1.949,glow)
       for(let j=-4;j<=4;j++)B(x+.559*j,3.116,1.414,.043,.059,1.952,frame)
       const arc=a=>[x+2.79*a,2.355+.456*(1-a*a)]
       for(let j=0;j<12;j++){
          const [u,v]=arc(j/6-1),[U,V]=arc((j+1)/6-1)
          face([u,3.164,v],[U,3.164,V],[U,4.144,V],[u,4.144,v],satin)
          face([u,3.162,v],[u,3.162,2.28],[U,3.162,2.28],[U,3.162,V],metal)
       }
       streetLabel(7,x,3.637,2.853,1.611,.622)
       for(let s of S)streetLabel(7,x+s*2.807,3.645,1.232,1.531,.627,s*half)
    }
    G(0,f,0,0,()=>{
       k.phases(envelope)
       if(near)k.phases(teller,screens)
       if(back)k.phases(canopy)
    })
 }
 function savingsPlanters(){
    const garden=near?window.CityBotanical?.(k,{seed:26146,name:'6 E 43 · entrance beds'}):null
    for(let [x,z,w,d]of bankBeds){
       const y=grade(x,z)
       B(x,y+.093,z,w,.382,d,0x7a5545)
       B(x,y+.283,z,w-.179,.046,d-.177,0x45342b)
       if(!near)continue
       for(let s of S){
          B(x+s*(w*.5-.072),y+.294,z,.136,.048,d,0xa57866)
          B(x,y+.299,z+s*(d*.5-.07),w-.268,.043,.139,0xa57866)
          for(let i=-1;i<=1;i++){
             const u=x+i*w*.295,v=z+s*.419
             garden?.add(i?'grass':'laurel',u,y+.268,v,i?.968:1.274,i?.497:.914)
             if(i)garden?.add('annual',u+.121,y+.295,v,.578,.397,s>0?0xd99078:0xf3e7ce)
          }
       }
       garden?.add('laurel',x,y+.389,z,1.468,2.18)
    }
    garden?.flush()
 }
 // An independent sheet for the six main retail rooms at 330 Madison.
 // Commit the prepared map once, and reuse it after walking out of range.
 function madisonGraphics(){
   if(materials.madisonPrint)return
   const map=k.paintSteps(1024,1024,function* render(c){
     const random=k.rng(4220330),ivory='#f3efdc',navy='#182b4d',pine='#1c4135'
     const blue='#114681',red='#e62128',brass='#cfaa6c'
     const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
     function write(str,x,y,size,w,col='#fff',family='Arial',weight='bold'){
       c.font=weight+' '+size+'px '+family;c.textBaseline='middle';c.textAlign='center'
       c.fillStyle=col;c.fillText(str,x,y,w)
     }
     function oval(x,y,w,h,fill,a=0){
       c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
     }
     function arc(x,y,r,col,w=3){
       c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,3.869,5.575);c.stroke()
     }
     function gradient(x,y,w,h,top,bottom){
        const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom)
        box(x,y,w,h,g)
     }
     gradient(0,0,423,89,'#1673bc','#00366c')
     write('citibank',216,52,77,345,'#fff','Arial','normal');arc(129,51,44,'#ee313e',6)
     gradient(428,0,596,89,'#ed1c28','#bb121f')
     write('Santander',756,47,76,433,'#fff','Arial','normal')
     oval(509,58,32,13,'#fff')
     for(let i=0;i<3;i++)oval(498+i*11,39+(i===1?-7:6),6.8,22.7,'#fff',-.367)
     box(0,94,305,96,'#191b1d');write('E T O N',153,143,70,273,ivory,'Georgia','normal')
     box(311,94,433,96,pine);write('THE GRANOLA BAR',528,143,38,389,ivory,'Georgia')
     box(750,94,274,96,'#233648');write('BLUESTONE',887,130,33,244,ivory,'Georgia')
     write('L  A  N  E',887,165,20,210,ivory)
     box(0,195,426,85,pine);write('THE GRANOLA BAR',213,221,32,379,ivory,'Georgia')
     write('T A K E A W A Y',213,260,22,241,brass)
     box(431,195,193,85,red);write('ATM',526,238,49,148)
     box(630,195,168,85,blue);write('ATM',714,238,47,138)
     box(804,195,220,85,navy);write('CUSTOM MADE',914,239,21,192,ivory,'Georgia')
     yield
     // Window display panels sit behind the plate glass on freestanding bases.
     for(let j=0;j<2;j++){
       const x=j*249,t=j===1?red:blue
       gradient(x,286,244,306,j?'#ffdebb':'#c1e2f0',j?'#da5226':'#1b5090')
       oval(x+191,348,26,26,ivory)
       for(let n=0;n<2;n++)for(let i=0;i<13;i++){
          const X=x+i*18,h=386+56*random()+n*37,w=15+10*random()
          const col=(j?['#a94b42','#661c2a']:['#4984ac','#1e345d'])[n]
          box(X,h,w,518-h,col)
          if(i%3===0)box(X+5,h-23,4,26,col)
          for(let dy=h+5;dy<513;dy+=9)for(let dx=X+3;dx<X+w-3;dx+=6)
             if(random()>.479)box(dx,dy,3,5,ivory)
       }
       box(x,507,244,85,t)
       write(j?'Santander':'citibank',x+122,533,30,205,'#fff','Arial','normal')
       write(j?'Welcome':'Grand Central',x+121,568,19,211,'#fff')
       write('NEW YORK',x+81,318,18,142,j?'#7e241d':navy)
     }
     gradient(498,286,244,306,'#8da4b7','#475064')
     for(let i=0;i<96;i++)box(502+i*2.46,289,.84,296,i%4?'#cbe2f744':'#1b284955')
     oval(613,339,79,32,navy);oval(613,345,74,30,'#6d7e96')
     for(let s of S){
       c.fillStyle='#cbd7dd';c.beginPath();c.moveTo(613,367);c.lineTo(613+s*78,329)
       c.lineTo(613+s*67,367);c.lineTo(613+s*25,401);c.fill()
     }
     box(607,364,13,149,'#96afc4');for(let j=0;j<3;j++)oval(613,386+j*47,4,4,ivory)
     box(498,497,244,95,navy);write('E T O N',619,529,33,201,ivory,'Georgia')
     write('Signature Twill',619,567,17,210,ivory,'Georgia','italic')
     yield
     // Botanical wall covering. Ink stems and paired elliptical leaflets.
     c.save();c.beginPath();c.rect(747,286,277,306);c.clip()
     box(747,286,277,306,'#24382c')
     for(let i=0;i<18;i++){
       const a=2.398*i,u=751+random()*263,v=297+random()*279
       c.strokeStyle='#aea276';c.lineWidth=1.8;c.beginPath();c.moveTo(u,v);c.lineTo(u+114*sin(a),v+114*cos(a));c.stroke()
       for(let j=0;j<13;j++){
         const d=8.5*j,s=j%2?-1:1
         oval(u+d*sin(a)+s*7*cos(a),v+d*cos(a)-s*7*sin(a),6.12,18.31,
              ['#596f41','#a59d69','#447152','#788451'][i%4],-a+s*.562)
       }
     }
     c.restore()
     yield
     // Folded poplin stacked by hue with fitted collars and tissue inserts.
     box(0,598,342,426,'#262229')
     const colours=['#7a96a8','#91959e','#8b7780','#dfdecf','#b3bec9','#4c5362','#d6c3ae','#5d6f90']
     for(let j=0;j<5;j++){
       const y=608+j*83
       gradient(7,y,326,75,'#6b5646','#252225')
       for(let i=0;i<4;i++){
         const x=15+i*78
         for(let n=0;n<4;n++){
           const q=y+13*n+13,c0=colours[floor(8*random())]
           box(x,q,67,12,c0);box(x+2,q+9,61,3,'#2e2b2724')
           box(x+44,q,6,11,'#ffedd68f')
           if(n===0){oval(x+31,q,18,6,c0);oval(x+31,q-1,13,4,'#4c4f5c')}
         }
       }
       box(7,y+75,326,8,'#8c755c');box(7,y+3,326,2,'#ffd39c')
       yield
     }
     box(347,598,332,426,'#18302a')
     write('ALL DAY',514,638,41,274,ivory,'Georgia')
     for(let i=0;i<3;i++){
       const y=693+i*108
       write(['Breakfast','Lunch','Coffee'][i],514,y,23,266,brass,'Georgia','italic')
       for(let j=0;j<4;j++){
          const len=86+random()*118
          box(381,y+22+j*15,len,3.14,ivory)
          box(614,y+22+j*15,24,3,ivory)
       }
     }
     yield
     // Back bar of amber, dark green and clear bottles above the cocktail rail.
     box(685,598,339,426,'#392e1d')
     for(let j=0;j<4;j++){
       const y=604+j*103
       gradient(689,y,333,92,'#6d492a','#deb782')
       for(let i=0;i<16;i++){
         const x=696+i*20,h=29+27*random(),cc=['#4e5140','#8c4b2a','#302c26','#566654'][floor(4*random())]
         box(x+4,y+70-h,6,h,cc);box(x,y+91-h,14,h,cc)
         box(x+2,y+96-h,10,14,ivory);box(x+4,y+67-h,6,6,brass)
       }
       box(689,y+91,333,6,'#533d2b');box(689,y+97,333,2,'#ffdf9d')
       yield
     }
   },true)
   // k.paintSteps owns unfinished work. This hook also covers a cancelled
   // job between its final paint and adoption by the material cache.
   const release=()=>{
     if(materials.madisonPrint?.map===map||!map.image.width)return
     map.dispose()
     map.image.width=0
   }
   k.onStageCancel?.(release)
   phases(function finishedMadison(){
     if(materials.madisonPrint)return release()
     const m=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
     m.userData.noShadow=true
     materials.madisonPrint=m
     k.prepare?.queueTexture?.(map)
   })
 }
 // 330 Madison. Three tall entrance bays with a mirrored steel canopy
 // between the stone piers. The three street edges follow the BIN, so
 // the coffee counter and loading bays on 43rd descend with its grade.
 function madisonPavilion(h){
   const corners=[[-217.823,60.588],[-167.824,60.511],[-167.897,.084],[-217.895,.161]]
   const darkStone=0x25292b,shadow=0x17191c,metal=0x989f9f,frame=0x454a4d
   const oyster=0xd7c9b4,bronzed=0x705b45,ink=0x1b3158,oak=0x986e45
   const glow=materials.sixthGlow||=new T.MeshBasicMaterial({color:0xfff8df,toneMapped:false})
   const top=h-.756
   const label=streetLabel
   function granitePier(x,f,w){
      const low=f-.572,height=h-low,Y=(h+low)*.5
      B(x,Y,-.368,w,height,.863,darkStone)
      if(!near)return
      for(let s of S){
         B(x+s*(w*.5-.019),Y,.061,.024,height-.064,.018,frame)
         B(x+s*(w*.5-.026),Y,-.632,.076,height-.086,.463,0x373837)
      }
      for(let i=1;i<7;i++)B(x,low+height*i/7,.068,w-.067,.019,.026,0x393e40)
      B(x,f+.077,.052,w-.051,.411,.042,0x1d2124)
   }
   function entryPair(f,w,z=-.172){
      B(0,f+1.403,z-.734,w,2.732,.088,0x5e5342)
      B(0,f+2.777,z+.034,w,.127,.262,metal)
      B(0,f+.059,z,w,.117,.216,frame)
      for(let s of S){
         B(s*w*.479,f+1.388,z+.033,.069,2.724,.183,frame)
         B(s*.041,f+1.395,z+.042,.058,2.716,.197,metal)
         B(s*.183,f+1.374,z+.183,.039,1.616,.054,metal)
         B(s*w*.249,f+1.117,z+.132,w*.439,.053,.105,metal)
      }
   }
   function drum(f){
      const u=1.238
      colm(0,-1.505,f-.149,f+.057,u+.051,shadow,16)
      colm(0,-1.505,f+.017,f+2.842,.049,metal,7)
      colm(0,-1.505,f+2.744,f+2.931,u+.079,frame,16)
      for(let j=0;j<4;j++){
         const a=(j+.23)*half,x=u*cos(a),z=-1.505+u*sin(a)
         R(x,f+.031,z,x,f+2.792,z,.031,metal,5)
         R(x,f+1.155,z,0,f+1.155,-1.505,.035,frame,5)
         face([0,f+.075,-1.505],[x,f+.075,z],[x,f+2.663,z],[0,f+2.663,-1.505],pane)
      }
   }
   function reception(f,W){
      const t=top-f,w=W-.133,back=-11.141
      B(0,f-.181,-5.567,w,.346,11.159,darkStone)
      B(0,top-.091,-5.569,w,.162,11.163,0xd8d0c5)
      B(0,f+t*.5,back,w,t,.345,cream)
      for(let s of S){
         const x=s*(w*.5-.102)
         B(x,f+t*.5,-5.611,.207,t,11.139,oyster)
         if(!near)continue
         glowWall(x-s*.115,f+t*.497,-5.612,10.479,t-.341,0,-s*half)
         for(let j=1;j<7;j++)B(x-s*.133,f+t*j/7,-5.482,.048,.025,10.785,0x9b9283)
         for(let z of [-4.495,-8.973]){
            colm(s*4.557,z,f,top-.087,.354,0xf5f1e2,14)
            colm(s*4.557,z,f-.01,f+.155,.383,metal,14)
         }
      }
      if(!near)return
      for(let i=-3;i<=3;i++){
         const x=i*w/7
         glowWall(x,f+.012,-5.494,w/7-.037,10.704,5,0,-half)
         glowWall(x,f+t*.5,back+.2,w/7-.043,t-.189,0)
      }
      for(let j=0;j<5;j++){
         const z=-1.768-j*1.997
         B(0,top-.205,z,w-.094,.062,.263,frame)
         for(let i=-5;i<=5;i++)colm(i*1.65,z,top-.287,top-.234,.102,glow,6)
      }
      // Veins on paired stone slabs behind the polished reception desk.
      B(0,f+t*.5,-9.491,6.724,t,.361,pale)
      for(let i=-2;i<=2;i++)B(i*1.334,f+t*.5,-9.296,.018,t-.196,.045,0xb9b1a1)
      for(let i=0;i<14;i++){
         let x=(i%4-1.46)*1.184,y=f+.217+.503*i
         for(let j=0;j<6;j++){
            const U=x+.224+.258*cos(j*.729+i),Y=y+.182+.234*sin(i*.933+j)
            if(U<3.28&&Y<top-.136)R(x,y,-9.248,U,Y,-9.247,.017+.018*abs(cos(i+j)),j%3?0x847c7a:0xa78a65,4)
            x=U;y=Y
         }
      }
      B(0,f+1.951,-9.192,3.346,.481,.138,frame)
      B(0,f+1.945,-9.061,2.886,.326,.071,0xc1a787)
      B(0,f+.531,-7.318,5.485,1.044,1.248,pale)
      B(0,f+1.039,-7.318,5.564,.092,1.337,white)
      for(let i of S){
         B(i*1.425,f+1.309,-7.226,.629,.358,.102,frame)
         B(i*1.425,f+1.163,-7.231,.097,.222,.082,metal)
         B(i*6.369,f+.321,-6.119,1.554,.554,.894,0x957b65)
         B(i*6.357,f+.761,-6.433,1.549,.539,.216,0xc5a994)
      }
   }
   function officeDoor(cuts,f){
      const [a,b,c,d]=cuts.slice(3,7),mid=(b+c)*.5,W=d-a,awning=f+4.419
      G(mid,0,0,0,()=>{
         B(0,awning,-.149,W-.211,.132,2.532,frame)
         B(0,awning+.132,1.121,W-.476,.416,.134,metal)
         B(0,awning+.117,1.214,W-.573,.271,.061,0x636969)
         if(!near)return reception(f,W)
         label(1,0,awning+.105,1.274,6.943,.314)
         for(let j=-6;j<=6;j++)B(j*1.445,awning-.081,.904,.506,.032,.114,glow)
         for(let s of S){
            const x=s*2.466
            B(x,f+1.082,-2.185,.793,2.188,.185,bronzed)
            B(x,f+1.477,-2.038,.669,.613,.119,oyster)
            for(let j=0;j<4;j++)B(x,f+1.303+.117*j,-1.966,.49,.025,.042,frame)
         }
         k.phases(function marbleHall(){reception(f,W)})
      })
   }
   function lobbyDoor(j,w,f){
      const H=top-f
      B(0,f-.199,-.628,w,.362,1.368,shadow)
      if(!near){
         B(0,f+H*.5,-.371,w,H,.167,0x60584d)
         return
      }
      const sash=f+2.97
      B(0,sash,-.161,w,.12,.244,frame)
      B(0,top-.099,-1.534,w-.239,.09,2.689,oyster)
      B(0,top-.186,-.694,w-.793,.067,.132,glow)
      for(let y of [top-.59,top-2.661,f+4.622])B(0,y,-.223,w,.058,.147,frame)
      B(0,(top+sash)*.5,-.201,.056,top-sash,.149,frame)
      for(let s of S){
         B(s*w*.493,(top+f)*.5,-.179,.073,H,.146,frame)
         P(s*w*.249,(top+sash)*.5,-.276,w*.497,top-sash-.069,pane)
      }
      if(j===4){
         P(0,f+1.503,-.251,w,2.917,pane)
         const r=1.121
         for(let t of [-1.76,-1,0,1,1.76])B(t*r,f+1.467,-.214,.068,2.945,.174,metal)
         for(let s of S)B(s*.158,f+1.236,-.076,.047,1.298,.068,frame)
      }else{
         const side=j===3?-1:1
         G(-.381*side,0,0,0,()=>drum(f))
         P(w*side*.31,f+1.482,-.231,w*.357,2.928,pane)
         B(w*side*.198,f+1.452,-.219,.058,2.838,.133,metal)
      }
   }
   function bankCorner(f){
      const w=18.667,D=19.068,H=top-f
      B(0,f-.179,0,w,.318,D,shadow)
      B(0,top-.123,0,w,.179,D,cream)
      B(-w*.5,f+H*.5,0,.248,H,D,ink)
      B(0,f+H*.5,-D*.5,w,H,.201,frame)
      if(!near)return
      for(let j=-2;j<=2;j++){
         const x=j*3.588
         glowWall(x,f+H*.5,-D*.5+.143,3.551,H-.257,j%2?0:4)
         glowWall(x,f+.009,.011,3.559,D-.207,5,0,-half)
         for(let i=-2;i<=2;i++){
            const z=i*3.514
            B(x,top-.258,z,2.363,.099,.543,metal)
            B(x,top-.323,z,2.341,.046,.511,glow)
         }
      }
      for(let i=-1;i<=1;i++){
         const z=i*4.316,x=-8.95
         B(x,f+H*.5,z,.813,H-.161,3.878,0x233966)
         glowWall(x+.439,f+H*.5,z,3.739,H-.356,4,half)
         for(let j of S){
            B(x+.785,f+1.137,z+.86*j,1.319,2.027,1.485,frame)
            B(x+1.476,f+1.426,z+.86*j,.089,.699,1.346,oyster)
            B(x+1.533,f+1.414,z+.86*j,.038,.494,.847,ink)
            B(x+1.656,f+.974,z+.86*j,.348,.116,1.268,metal)
         }
      }
      for(let i=-1;i<=1;i++){
         const x=i*3.788
         B(x,f+.54,-1.692,3.471,1.102,1.247,ink)
         B(x,f+1.061,-1.692,3.591,.11,1.308,oyster)
         B(x,f+1.322,-1.613,.678,.378,.087,frame)
         B(x,f+1.237,-1.615,.094,.256,.181,frame)
         B(x+.787,f+1.491,-1.143,.289,.707,.098,metal)
         B(x+.787,f+1.51,-1.072,.217,.514,.061,0x23558e)
      }
   }
   function citi(j,w,f,side){
      const front=side===1?j:7-j,entry=front===0,H=top-f
      const v=f+3.536
      if(!near){
         B(0,(top+f)*.5,-.257,w,H,.226,0x172841)
         B(0,top-.973,-.126,w,1.279,.067,0x1d467a)
         return
      }
      // Each of the two corner entrances sits beneath one signed header.
      // Leave the upper band and waiting room transparent in the other bays.
      darkTrim(w,f,H,entry)
      for(let s of S)B(s*w*.453,f+H*.5,-.518,.149,H-.179,.228,0x193454)
      B(0,top-.873,-.611,w-.066,1.427,.18,0x17446c)
      glowWall(0,top-.822,-.498,w-.218,1.249,4)
      if(entry){
         lightbox(0,0,v+.525,-.185,w-.351,.952,0,ink)
         B(0,v+1.024,-.046,w-.103,.101,.37,metal)
         B(0,v+.017,-.042,w-.193,.046,.371,glow)
         displayPanel(7,-w*.376,f+1.712,-.179,.578,.279)
      }else if(front===1){
         campaign(9,side===0?-1.039:1.179,f,-1.256,1.432,side===0?.142:-.141)
         for(let i of S){
            B(i*.422,f+3.897,-2.766,.064,.033,3.417,glow)
            colm(i*.422,-1.126,f+3.905,top-.223,.016,metal,4)
         }
      }else{
         if(!side)campaign(9,1.577,f,-.834,1.139,.497)
         else displayPanel(7,.691,f+1.518,-.139,.635,.329)
         // Pair of waiting chairs, side table and reading material.
         const seat=side===0?0x466a88:0x4b5966
         for(let t of S)G(t*.924,f,-1.844,-t*.733,()=>{
            B(0,.103,0,.756,.153,.663,frame)
            B(0,.298,0,.846,.289,.776,seat)
            B(0,.651,-.335,.846,.682,.167,seat,0,-.084)
            for(let m of S)B(m*.385,.541,.056,.133,.312,.611,seat)
         })
         colm(0,-1.341,f+.031,f+.584,.071,frame,8)
         colm(0,-1.341,f+.542,f+.623,.466,oyster,16)
         B(.136,f+.644,-1.297,.252,.034,.328,ink,.227)
         B(.146,f+.667,-1.249,.226,.014,.306,cream,-.073)
         for(let t of S){
            B(t*1.633,f+3.664,-1.516,.113,.074,1.852,glow)
            colm(t*1.634,-1.516,f+3.699,top-.286,.019,metal,6)
         }
      }
   }
   // One batch for shop lettering, fitted shelving, menus and posters.
   const lightboxes=[
     [3,3,417,83],[431,3,590,83],[3,97,299,90],[314,97,427,90],[753,97,268,90],
     [3,198,420,79],[434,198,187,79],[633,198,162,79],[807,198,214,79],
     [3,289,238,300],[252,289,238,300],[501,289,238,300],[750,289,271,300],
     [3,601,336,420],[350,601,326,420],[688,601,333,420]
   ]
   function displayPanel(id,x,y,z,w,h,a=0){
      if(!near)return
      const key='madison'+id
      let g=memo.get(key)
      if(!g){
        const [u,v,W,H]=lightboxes[id],p=1-v/1024
        g=new T.PlaneGeometry()
        g.attributes.uv.array.set([u/1024,p,(u+W)/1024,p,u/1024,p-H/1024,(u+W)/1024,p-H/1024])
        memo.set(key,g)
      }
      k.add(g,materials.madisonPrint,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
   }
   function lightbox(id,x,y,z,w,h,a=0,m=metal){
      G(x,y,z,a,()=>{
         B(0,0,0,w+.12,h+.098,.171,m)
         displayPanel(id,0,0,.092,w,h)
         B(0,h*.5+.053,.029,w+.154,.032,.184,frame)
      })
   }
   const sphere=new T.SphereGeometry(1,8,5)
   function orb(x,y,z,w,h,d,c){
      k.add(sphere,c,M.makeScale(w,h,d).setPosition(x,y,z))
   }
   function campaign(id,x,f,z,w,a){
      const h=w*1.244
      B(x,f+.092,z,.894,.181,.517,bronzed,a)
      for(let s of S)colm(x+cos(a)*s*w*.315,z-sin(a)*s*w*.315,f+.091,f+.903,.029,metal,6)
      lightbox(id,x,f+.751+h*.5,z,w,h,a,frame)
   }
   function darkTrim(w,f,H,a=0){
      const black=0x1d2324
      B(0,f+.149,-.183,w,.343,.207,frame)
      B(0,f+3.373,-.179,w,.119,.208,metal)
      B(0,top-.813,-.207,w,.063,.142,frame)
      B(0,(top+f+3.374)*.5,-.207,.077,H-3.374,.117,frame)
      for(let s of S){
        P(s*w*.25,(top+f)*.5,-.272,w*.496,H-.157,pane)
        B(s*w*.488,(top+f)*.5,-.229,.072,H-.166,.255,metal)
        if(!a){
           B(s*.019,f+1.738,-.203,.031,3.167,.082,metal)
           continue
        }
        B(s*w*.227,f+1.623,-.107,.092,3.23,.32,frame)
        B(s*.033,f+1.661,-.164,.056,3.273,.246,black)
        B(s*.172,f+1.346,-.014,.042,1.451,.044,metal)
        for(let t of S)B(s*.171,f+1.346+t*.516,-.118,.054,.068,.209,metal)
        B(s*w*.126,f+.201,-.167,w*.186,.353,.166,metal)
      }
      if(a){
         B(0,f+3.179,-.152,w*.475,.159,.226,frame)
         B(0,f+.036,-.015,w*.468,.097,.357,metal)
      }
   }
   function redBank(j,w,f){
      const length=6.916,H=top-f,entry=j===1,signal=0xb61c2a
      B(0,(top+f)*.5,-length,w+.68,H,.259,0x655754)
      B(0,top-.115,-length*.5,w+.423,.221,length,white)
      B(0,f-.242,-length*.5,w+.618,.432,length,frame)
      if(!near){
         B(0,(top+f)*.5,-.253,w,H-.133,.112,0x49393a)
         B(0,top-1.093,-.176,w-.126,.924,.262,signal)
         return
      }
      darkTrim(w,f,H,entry)
      // Full-height granite piers frame a pair of red illuminated fascias.
      if(!entry)lightbox(1,0,top-1.419,-.129,w-.179,.744,0,signal)
      else{
         B(0,f+3.697,-.131,w-.163,.529,.213,frame)
         displayPanel(6,0,f+3.684,-.019,1.071,.443)
         B(0,f+3.995,.126,w-.066,.105,.891,metal)
      }
      for(let s of S){
         B(s*w*.563,(top+f)*.5,-length*.503,.227,H-.279,length-.332,smoke)
         B(s*w*.39,top-.296,-3.774,.103,.089,6.218,glow)
         B(s*w*.239,f+4.357,-2.013,.097,.078,3.342,glow)
         colm(s*w*.239,-.583,f+4.34,top-.202,.013,frame,4)
      }
      glowWall(0,f+H*.5,-length+.164,w+.484,H-.237,1)
      glowWall(0,f+.006,-length*.505,w+.526,length-.217,2,0,-half)
      B(0,f+H*.527,-length+.287,w+.421,.066,.142,signal)
      if(entry){
         // The lobby sight line leads to the red wall and reception.
         B(0,f+.576,-5.721,3.574,1.13,.863,signal)
         B(0,f+1.197,-5.721,3.701,.134,.934,cream)
         lightbox(1,0,f+3.481,-6.436,4.117,.713,0,signal)
         for(let s of S)B(s*.891,f+1.586,-5.472,.697,.476,.108,frame)
      }else{
         campaign(10,j===0?1.311:-1.376,f,-1.242,1.229,j===0?-.116:.151)
         for(let i=-1;i<=1;i++){
            const x=i*1.437
            B(x,f+1.486,-4.423,1.356,2.948,.852,0x76716d)
            B(x,f+1.426,-3.903,1.013,.886,.188,shadow)
            B(x,f+1.47,-3.797,.636,.467,.042,0x21558c)
            B(x,f+1.058,-3.719,.983,.074,.316,metal)
            B(x+.374,f+1.562,-3.771,.042,.171,.034,glow)
            B(x,f+2.331,-3.966,.872,.071,.088,glow)
         }
         lightbox(6,0,f+3.15,-4.236,1.361,.574,0,signal)
      }
   }
   function tailoring(j,w,f){
      const entry=j===4,H=top-f,D=5.588,graphite=0x26242a
      B(0,(top+f)*.5,-D,w+.43,H,.237,graphite)
      B(0,top-.138,-D*.5,w+.51,.159,D,cream)
      B(0,f-.171,-D*.5,w+.61,.291,D,oak)
      if(!near){
         B(0,(top+f)*.5,-.253,w,H-.128,.111,0x473f3f)
         return
      }
      darkTrim(w,f,H,entry)
      for(let s of S){
         B(s*w*.579,(top+f)*.5,-D*.51,.19,H-.239,D-.348,graphite)
         displayPanel(s===1?13:11,s*(w*.579-.104),f+2.041,-2.843,2.166,2.836,-s*half)
         B(s*(w*.579-.162),f+3.494,-2.843,.136,.07,2.343,glow)
         B(s*w*.417,f+3.976,-2.971,.071,.064,D-.641,glow)
         colm(s*w*.413,-.421,f+3.988,top-.142,.019,metal,5)
         B(s*w*.259,top-.329,-2.711,.221,.089,D-.343,glow)
      }
      B(0,f+4.117,-2.961,w+.36,.179,D-.453,0x553929)
      glowWall(0,f+.006,-D*.5,w+.613,D-.232,2,0,-half)
      glowWall(0,(top+f+4.169)*.5,-D+.164,w+.316,H-4.5,0)
      if(entry)lightbox(2,0,f+3.896,-.043,2.674,.778,0,graphite)
      else lightbox(2,0,top-1.872,-.364,3.553,.954,0,graphite)
      for(let i of S){
         displayPanel(13,i*1.221,f+1.942,-D+.148,2.374,3.648)
         B(i*1.265,f+.263,-4.813,2.47,.41,1.016,oak)
      }
      if(entry){
         lightbox(8,0,f+3.461,-4.673,2.317,.881,0,ink)
         B(0,f+.624,-3.874,3.821,.844,1.096,oak)
         B(0,f+1.077,-3.874,3.933,.095,1.192,oyster)
         for(let i=-2;i<=2;i++){
            B(i*.628,f+1.194,-3.824,.418,.196,.44,i%2?white:sky)
            B(i*.628,f+1.287,-3.74,.212,.064,.205,i%2?cream:metal)
         }
         campaign(11,-1.61,f,-.693,.943,.459)
         B(1.679,f+.841,-1.047,.888,1.539,.676,graphite)
         B(1.677,f+1.607,-1.06,.922,.071,.714,oak)
         for(let j of [0,1,2]){
            B(1.667,f+1.7+j*.117,-1.047,.518,.108,.538,[0x839ab1,0xbbb096,0xd7d5c9][j])
            B(1.748,f+1.703+j*.117,-.774,.067,.097,.023,cream)
         }
      }else{
         campaign(11,1.571,f,-1.129,1.047,-.184)
         const tailor=new T.LatheGeometry([[.174,.941],[.181,1.021],[.146,1.213],[.165,1.296],[.219,1.471],
            [.256,1.549],[.169,1.617],[.086,1.662]].map(([x,y])=>new T.Vector2(x,y)),12)
         for(let i=-1;i<=1;i++){
            const y=f+.131+.064*(i+1),shirt=[0x9eb9cc,0xf2ead9,0x364665][i+1]
            G(-.579+i*1.063,y,-.943-.171*cos(i*3.11),-.173*i,()=>{
               B(0,(f-y)*.5,0,.868,y-f+.042,.741,graphite)
               B(0,.047,0,.872,.026,.745,bronzed)
               const suit=i===1?0xc8bcab:0x2b313d
               for(let t of S){
                  R(t*.082,.987,0,t*.112,.213,.047,.096,suit,7)
                  B(t*.108,.154,.091,.159,.126,.281,0x332621)
                  R(t*.201,1.542,.021,t*.276,1.278,.027,.079,shirt,8)
                  R(t*.276,1.269,.032,t*.287,1.003,.075,.068,shirt,8)
                  colm(t*.287,.077,.952,1.048,.068,i===1?white:shirt,8)
                  R(t*.076,1.62,.077,t*.051,1.543,.145,.033,cream,5)
               }
               k.add(tailor,shirt,M.makeScale(1,1,.647))
               colm(0,0,1.641,1.696,.079,bronzed,8)
               colm(0,0,1.689,1.717,.086,bronzed,8)
               if(i===0)B(0,1.417,.142,.07,.364,.029,0x723634,0,.049)
               if(i===-1)B(.101,1.438,.124,.101,.107,.023,0x98b4c4)
            })
         }
      }
   }
   function cornerBistro(f){
      // Double-height return at 43rd. Both faces look into a continuous
      // dining room, where the bar faces the Madison Avenue sidewalk.
      const pine=0x183332,walnut=0x513526,seat=0x8b5434,brass=0xbb884b
      const H=top-f
      B(-6.322,f-.281,6.596,12.498,.512,12.986,oak)
      B(-6.322,top-.166,6.596,12.517,.293,12.996,oyster)
      B(-6.271,(top+f)*.5,12.979,12.376,H,.388,pine)
      B(-12.611,(top+f)*.5,6.529,.221,H,12.782,pine)
      if(!near)return
      for(let j=0;j<4;j++){
         const x=-10.739+j*2.934,z=1.878+j*3.052
         glowWall(x,f+.017,6.396,2.942,12.497,2,0,-half)
         glowWall(x,f+H*.51,12.721,2.956,H-.281,1,PI)
         displayPanel(12,x,f+2.515,12.666,2.92,4.164,PI)
         displayPanel(15,-12.472,f+2.856,z,3.017,3.346,half)
         for(let k=0;k<2;k++)B(x+k*.767,top-.377,6.469,.069,.051,12.414,glow)
      }
      B(-6.363,f+4.704,12.426,12.156,.221,.383,brass)
      B(-12.113,f+4.779,6.573,.967,.39,12.793,walnut)
      B(-9.136,f+.594,6.349,1.154,1.108,10.401,walnut)
      B(-9.127,f+1.151,6.337,1.263,.101,10.622,white)
      B(-8.522,f+1.087,6.341,.056,.083,10.419,brass)
      B(-8.418,f+.259,6.337,.054,.063,10.369,brass)
      lightbox(3,-5.377,f+5.961,12.409,5.361,1.084,PI,pine)
      for(let i=0;i<8;i++){
         const z=1.693+i*1.317
         colm(-7.973,z,f+.034,f+.724,.088,shadow,5)
         colm(-7.973,z,f+.031,f+.092,.219,metal,8)
         colm(-7.973,z,f+.697,f+.774,.274,seat,8)
         B(-7.744,f+.897,z,.111,.464,.444,seat,0,0,-.173)
         colm(-9.042,z,f+3.651,top-.311,.017,brass,4)
         orb(-9.042,f+3.291,z,.397,.381,.397,glow)
         colm(-9.042,z,f+3.637,f+3.733,.171,brass,7)
         B(-8.924,f+1.393,z,.124,.326,.148,i%2?pine:brass)
      }
      B(-3.711,f+.411,11.891,6.266,.643,.946,seat)
      B(-3.711,f+.943,12.288,6.311,.982,.264,seat,0,.069)
      B(-.882,f+.361,3.89,.777,.617,5.644,seat)
      B(-.604,f+.929,3.89,.253,1.029,5.648,seat)
      for(let [x,z,a] of [[-1.91,2.241,half],[-1.91,4.084,half],[-1.91,5.901,half],
        [-1.522,10.742,0],[-3.525,10.742,0],[-5.661,10.742,0]]){
         G(x,f,z,a,()=>{
            colm(0,0,.031,.728,.077,frame,6)
            colm(0,0,.694,.784,.556,white,12)
            colm(0,-.929,.112,.598,.103,walnut,7)
            colm(0,-.929,.518,.592,.344,seat,8)
            B(0,.776,-1.182,.529,.578,.136,walnut,0,-.071)
            for(let s of S){
               colm(.184*s,.214,.785,.983,.044,glow,6)
               colm(0,.198*s,.783,.828,.116,oyster,8)
            }
            colm(0,0,3.373,H-.313,.024,walnut,5)
            colm(0,0,3.197,3.467,.337,brass,10)
            orb(0,3.209,0,.311,.147,.311,glow)
         })
      }
   }
   function diningFront(j,w,f,side){
      const H=top-f,door=side===1&&j===7,front=door||side===2&&j===0
      B(0,f-.259,-.286,w,.557,.488,darkStone)
      if(!near){
         B(0,f+H*.5,-.224,w,H-.081,.13,0x515046)
         return
      }
      darkTrim(w,f,H,door)
      if(front){
         lightbox(3,0,f+4.032,-.129,w-.329,.926,0,0x20352b)
         for(let t of S)colm(t*1.808,-.139,f+4.451,top-.109,.021,bronzed,4)
      }else{
         B(0,f+3.441,-.457,w-.237,.078,.423,bronzed)
         B(0,f+3.417,-.241,w-.361,.037,.046,glow)
         if(side===2){
            campaign(14,-1.227,f,-1.153,.864,.131)
         }
      }
   }
   function coffeeFront(w,f,side){
      const take=side===2,D=5.367,H=top-f,green=take?0x234134:0x1b3347
      B(0,(top+f)*.5,-D,w+.188,H,.274,green)
      B(0,top-.107,-D*.5,w+.328,.132,D,oyster)
      B(0,f-.194,-D*.5,w+.346,.293,D,frame)
      if(!near){
         B(0,(top+f)*.5,-.226,w,H-.131,.146,green)
         return
      }
      darkTrim(w,f,H,1)
      for(let s of S){
         B(s*w*.571,(top+f)*.5,-D*.501,.215,H-.189,D-.326,frame)
         B(s*w*.216,top-.39,-2.293,.091,.081,3.976,glow)
         colm(s*w*.414,-1.776,f+2.533,top-.132,.022,bronzed,4)
         orb(s*w*.414,f+2.342,-1.776,.239,.218,.239,glow)
         colm(s*w*.414,-1.776,f+2.506,f+2.658,.102,bronzed,8)
      }
      glowWall(0,f+.011,-D*.511,w+.161,D-.199,5,0,-half)
      glowWall(0,f+H*.524,-D+.171,w+.053,H-.622,0)
      lightbox(take?5:4,0,f+3.885,-.149,take?3.94:2.817,take?.749:.967,0,green)
      displayPanel(14,-.831,f+2.511,-4.987,1.568,2.055)
      displayPanel(15,.965,f+2.542,-4.981,1.687,2.094)
      B(0,f+.682,-3.279,w-.297,1.134,1.036,oak)
      B(0,f+1.232,-3.267,w-.23,.093,1.217,white)
      B(-.556,f+1.556,-3.417,.944,.557,.419,metal)
      B(-.557,f+1.548,-3.235,.774,.324,.246,shadow)
      B(1.379,f+1.529,-3.189,.627,.495,.061,shadow,0,.117)
      B(1.399,f+1.316,-3.154,.145,.293,.196,metal)
      for(let i=0;i<4;i++){
         const x=.091+i*.237
         colm(x,-3.049,f+1.274,f+1.668+.115*sin(3.69*i),.091,white,7)
         colm(x,-3.049,f+1.461,f+1.493,.097,green,7)
      }
      B(-1.717,f+.461,-.825,.611,.858,.558,oak)
      B(-1.718,f+.893,-.824,.684,.086,.616,white)
      lightbox(14,-1.718,f+1.294,-.801,.462,.749,0,green)
   }
   function display(j,w,f,side){
      if(!side)return j<3?redBank(j,w,f):tailoring(j,w,f)
      if(side===1&&j===6||side===2&&j===2)return coffeeFront(w,f,side)
      if(side===1||j<2)return diningFront(j,w,f,side)
      const H=top-f
      if(j>=4){
         B(0,f+.5*H,-.663,w,H,.338,0x3e4041)
         B(0,f+4.881,-.169,w,.454,.675,frame)
         if(!near)return
         for(let a of S)B(a*w*.488,(f+top)*.5,-.337,.118,H,.606,metal)
         const count=Math.ceil((H-5.234)/.211)
         for(let i=0;i<count;i++)B(0,f+5.277+(H-5.374)*i/count,-.319,w-.128,.088,.326,darkStone)
         B(0,f+4.631,-.322,w*.846,.06,.308,glow)
         if(j!==5){
            B(0,f+2.301,-.306,w-.17,4.656,.14,0x969595)
            for(let i=1;i<28;i++)B(0,f+.167*i,-.213,w-.203,.023,.067,0x6b6a66)
            B(0,f+.104,-.222,w-.106,.276,.239,frame)
            for(let s of S)B(s*w*.424,f+.656,-.104,.341,1.741,.373,metal)
            return
         }
         B(0,f+2.26,-.327,w-.227,4.684,.185,0xbfa983)
         entryPair(f,2.184)
         return
      }
      // Lobby side entrance between the takeaway and loading bays.
      B(0,(top+f)*.5,-2.442,w+.071,H,.319,0x564832)
      B(0,f-.165,-1.201,w+.057,.279,2.403,frame)
      if(!near){
         B(0,(top+f)*.5,-.27,w,H-.106,.117,darkStone)
         return
      }
      darkTrim(w,f,H,1)
      glowWall(0,(top+f)*.5,-2.261,w+.04,H-.412,0)
      label(1,0,f+3.837,-.051,w-.38,.509)
      B(0,f+4.224,-1.249,w-.071,.138,2.372,frame)
      B(0,f+4.144,-.49,w-.442,.048,.094,glow)
   }
   function faceLine(side){
      const a=corners[side],b=corners[side+1]
      edge(a,b,W=>{
         const w=1.375,mid=side===1,s=mid?[0,4,8,12,16,21,25,29,33,37]:[0,4,8,12,16,20,24,28,32]
         const cuts=s.map(t=>(t/s.at(-1)-.5)*(W-w))
         const at=q=>grade(a[0]+(b[0]-a[0])*(q/W+.5),a[1]+(b[1]-a[1])*(q/W+.5))
         const doorY=at(0)+.023
         B(0,h-.379,-.236,W-.023,.775,.611,darkStone)
         if(near){
            B(0,h-.037,.076,W-.176,.081,.085,metal)
            B(0,top-.041,.059,W-.213,.085,.11,frame)
         }
         for(let i=0;i<cuts.length;i++){
            const x=cuts[i]
            granitePier(x,at(x),w)
         }
         if(mid)k.phases(function madisonDoors(){officeDoor(cuts,doorY)})
         function span(q,r){
            for(let j=q;j<r;j++){
               const x=(cuts[j]+cuts[j+1])*.5,w0=cuts[j+1]-cuts[j]-w+.051,f=at(x)+.036
               G(x,0,0,0,()=>{
                  if(mid&&j>=3&&j<=5)return lobbyDoor(j,w0,doorY)
                  if(mid&&j<3||!side&&j>4)return citi(j,w0,f,side)
                  display(j,w0,f,side)
               })
            }
         }
         k.phases(function shopSouth(){span(0,3)},function shopWall(){span(3,6)},function shopNorth(){span(6,s.length-1)})
      })
   }
   wall(-217.895,18.72,.161,-217.823,h,60.588,darkStone)
   if(near)phases(madisonGraphics)
   phases(function restaurant(){G(-167.897,0,.084,.00154,()=>cornerBistro(grade(-177.143,10.581)+.108))},
      function citiBank(){G(-177.302,0,50.882,0,()=>bankCorner(grade(-167.824,60.511)+.082))},
      function madison(){faceLine(1)},function east42(){faceLine(0)},function east43(){faceLine(2)})
 }
 // 315 Madison (former Heckscher Building). The lobby occupies a narrow
 // neck on East 42nd, opening between the restaurant and the optician.
 // Its hoistway runs behind the smaller rooms along Madison.
 function heckscher(f){
   const p=[[-101.979,90.759],[-140.693,90.721],[-143.024,93.06],
      [-143.063,120.792],[-102.004,120.826]],lintel=f+5.402,top=f+22.1
   const mull=0x302c27,umber=0x594635,satin=0xb59361,light=0xdaceb7,
      drip=0xb4a48d,base=0x64615e,uncut=0x9b9285,cloth=0xefe0c3
   cap(p,top)
   for(let i=3;i<=4;i++){
      const [x,z]=p[i],[u,v]=p[(i+1)%5]
      wall(x,f-.23,z,u,top,v,uncut)
   }
   function attic(w,n,corner){
      const W=w/n,sm=corner?1:2
      B(0,(top+lintel)/2,-.731,w,top-lintel,.932,pale)
      for(const [y,h,d,col] of [[5.518,.261,.445,light],[5.805,.323,.294,drip],
           [6.126,.344,.571,pale],[15.261,.215,.189,light],
           [19.713,.276,.214,drip],[20.075,.469,.494,pale],[20.386,.151,.712,light],
           [21.876,.5,.263,light]]){
         B(0,f+y,d*.5-.283,w-.019,h,d+.406,col)
      }
      B(0,f+21.055,-.126,w-.03,1.207,.351,umber)
      if(near)for(let i=0;i<n;i++){
         let x=(i+.5-n*.5)*W
         B(x,f+21.081,.076,W-.162,1.088,.295,drip)
         if(fine)for(let j=0;j<sm*4;j++){
            const u=x+((j+.5)/(sm*4)-.5)*W
            B(u,f+21.134,.261,.211,1.207,.228,light)
            B(u,f+19.837,.368,.187,.461,.219,light)
         }
      }
      for(let i=0;i<=n;i++){
         const x=(i-n*.5)*W,e=i===n||i===0,D=e?.044:.039
         const off=e?(i===n?-.5:.5):0
         for(let t=0;t<sm;t++){
            if(i===n)break
            const u=x+(t+.5)*W/sm,r=W/sm*.292,y=f+17.337
            B(u,y,-.221,2*r+.214,2.868,.298,mull)
            face([u-r,y-1.347,-.062],[u+r,y-1.347,-.062],[u+r,y+1.347,-.062],[u-r,y+1.347,-.062],panel,1,1,4,.488,.187+i*.211)
            if(near){
               B(u,y+.18,.052,r*2,.092,.189,umber)
               B(u,y-1.411,.09,r*2+.382,.18,.444,light)
            }
         }
         const beam=W*.329*(e?.5:1),u=x+off*beam
         B(u,f+10.726,D-.173,beam,8.967,.531,pale)
         for(let t=0;t<(e?1:2);t++){
            let X=x+(off||.5)*beam*(t===0?1:-1)
            if(!e)X=x+(t-.5)*beam
            if(near)B(X,f+10.732,.085,.119,8.921,.178,light)
         }
      }
      const r=W*.326
      for(let i=0;i<n;i++){
         const x=(i+.5-n*.5)*W
         // Bronze spandrels tie both storeys together behind each pier.
         B(x,f+10.681,-.162,2*r+.179,8.58,.379,mull)
         for(let j=0;j<2;j++){
            const y=f+8.379+j*4.62
            face([x-r,y-1.853,.043],[x+r,y-1.853,.043],[x+r,y+1.853,.043],[x-r,y+1.853,.043],panel,sm,1,7,.422,.247+.11*i)
            if(near)B(x,y+.074,.082,r*2,.108,.121,mull)
         }
         if(!near)continue
         for(let s=-1;s<=1;s+=sm===2?1:2)B(x+s*r,f+10.681,.063,.121,8.623,.166,mull)
         for(let s of S)B(x,f+10.689+s*.389,.093,2*r,.099,.143,umber)
         if(fine)for(let j=0;j<sm;j++){
            const u=x+(j+.5-sm*.5)*r*2/sm
            B(u,f+10.677,.074,r*2/sm-.307,.439,.067,0x56463a)
            B(u,f+10.673,.119,r*2/sm-.434,.332,.045,mull)
         }
      }
   }
   // The Heckscher corner. Bronze returns at each door, a deep awning
   // over the optician, a warm side entrance and three mitred gift bays.
   // All lengths are measured from the existing storefront datum.
   function displays(w,key,door){
      const food=key===12,office=key===13,optical=key===15,gifts=key===16,
         H=5.364,top=food?3.612:office?4.079:optical?3.727:3.806,
         depth=food?5.19:office?6.876:optical?3.141:1.804,
         side=w*.5-.204,D=office?1.122:1.039,
         L=door===null?-side:door-D,U=door===null?-side:door+D,
         bronze=0x654c32,black=0x1c1a19,brown=0x422e24,nickel=0xadafa3,
         paper=0xffefd1,sky=0x435368,oak=0xa86539,red=0x9b1524,
         frame=office?bronze:food?0x392f28:optical?0x28231e:0x222427,
         glint=office?0xe1c889:optical?0xb2afa4:food?0x9c866d:0x767a78
      const {section:Q}=k
      const lit=materials.warmInterior||=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
      lit.userData.noShadow=true
      const plane=new T.PlaneGeometry(),tint=new T.BufferAttribute(new Float32Array(12),3)
      plane.setAttribute('color',tint)
      const col=new T.Color(),rot=new T.Euler(0,0,0,'YXZ')
      // Four corners suffice for glazing kickers, fluorescent trays and
      // pools of warm light under the backlit displays.
      function wash(x,y,z,W,h,a,b=a,angle=0,tilt=0,roll=0){
         col.setHex(a);tint.setXYZ(0,col.r,col.g,col.b);tint.setXYZ(1,col.r,col.g,col.b)
         col.setHex(b);tint.setXYZ(2,col.r,col.g,col.b);tint.setXYZ(3,col.r,col.g,col.b)
         k.add(plane,lit,M.makeRotationFromEuler(rot.set(tilt,angle,roll)).scale(V.set(W,h,1)).setPosition(x,y,z))
      }
      function tag(i,x,y,z,W,h,a=0,t=0,r=0){
         const id='madison42-'+i
         let g=memo.get(id)
         if(!g){
            const [u,v,w,H]=shopRects[i]
            g=new T.PlaneGeometry()
            const t=g.attributes.uv
            for(let j=0;j<4;j++)t.setXY(j,(u+1.35+t.getX(j)*(w-2.7))/1024,
               1-(v+1.35+(1-t.getY(j))*(H-2.7))/1024)
            memo.set(id,g)
         }
         k.add(g,materials.art,M.makeRotationFromEuler(rot.set(t,a,r)).scale(V.set(W,h,1)).setPosition(x,y,z))
      }
      const rail=(x,y,z,W,h,d,m)=>Q(x,y,z,W,h,d,m,28)
      const stud=(x,y,z,W,h,d,m)=>Q(x,y,z,W,h,d,m,19)
      const foot=(x,y,z,W,d,m)=>P(x,y,z,W,d,m,0,-half)
      function pier(x,W,tall){
         const span=tall?H:top
         stud(x,span*.5,-.24,W,span,.602,light)
         Q(x,.302,-.136,W+.018,.72,.43,base,23)
         rail(x,.697,-.076,W+.019,.07,.312,drip)
         rail(x,span-.102,-.016,W+.042,.198,.314,drip)
         if(fine){
            P(x,.079,.085,W+.014,.068,mull)
            for(let j=1;j*1.071<span-.3;j++)P(x,j*1.071,.067,W-.008,.012,0x685e54)
            for(let s of S)P(x+s*(W*.5-.032),span*.5+.279,.068,.013,span-.989,cloth)
         }
      }
      function opening(a,b){
         if(b-a<.126)return
         const n=max(1,round((b-a)/(optical?1.622:food?2.151:1.338))),W=(b-a)/n,
            x=(a+b)*.5,sill=gifts?.438:optical?.291:office?.18:.233
         // Integral channel sill and stainless skirting at the street.
         Q(x,sill*.5-.048,-.173,b-a,sill+.088,.367,frame,20)
         P(x,sill*.39,.019,b-a-.018,sill*.43,office?satin:0x393838)
         rail(x,sill,-.075,b-a,.045,.242,glint)
         for(let i=0;i<n;i++){
            const u=a+i*W
            P(u+W*.5,(top+sill)*.5,-.116,W-.003,top-sill,pane)
            if(i){
               if(food&&(i===2||i===5))pier(u,.387,true)
               else{
                  stud(u,(top+sill)*.5,-.095,.077,top-sill,.20,frame)
                  P(u-.014,(top+sill)*.5,.013,.013,top-sill-.039,glint)
               }
            }
            if(fine){
               P(u+.043,1.377,-.107,.011,2.12,glint)
               P(u+W*.5,top-.176,-.097,W-.086,.02,0x847a69)
            }
         }
         if(food||optical){
            const y=food?.941:1.016
            P(x,y,-.102,b-a-.01,.032,office?gold:0xdad9c5)
            if(fine)P(x,y+.042,-.105,b-a-.012,.011,0xdad3be)
         }
      }
      function entrance(){
         const footW=2*D-.092
         G(door,0,0,0,()=>{
            // Recessed doors. The sill ends at the slab, outside the walk.
            Q(0,-.027,-.223,footW,.077,.523,base,20)
            rail(0,.018,-.104,footW,.025,.236,nickel)
            foot(0,.021,-.285,footW-.185,.267,black)
            if(fine)for(let j=0;j<4;j++)foot(0,.024,-.39+.061*j,footW-.25,.017,slates)
            P(0,(top+2.649)*.5,-.113,footW,top-2.651,pane)
            rail(0,2.597,-.239,footW,.119,.527,frame)
            P(0,2.553,.034,footW,.016,glint)
            if(office)for(let s of S)stud(s*.842,3.374,-.141,.035,1.391,.167,satin)
            const W=D-.042
            for(let s of S){
               const x=s*W*.5
               stud(s*D,top*.5,-.233,.105,top,.548,frame)
               P(s*(D-.027),top*.5,.049,.021,top-.019,glint)
               P(x,1.283,-.432,W-.012,2.501,pane)
               stud(s*.039,1.279,-.391,.075,2.514,.128,frame)
               stud(s*(W-.055),1.279,-.393,.103,2.509,.132,frame)
               rail(x,.138,-.38,W-.014,.219,.149,frame)
               P(x,.142,-.298,W-.068,.144,glint)
               rail(x,2.477,-.392,W-.013,.107,.131,frame)
               const Y=office?1.261:1.178,h=office?1.439:.781,r=s*.163,m=office?gold:nickel
               Q(r,Y,-.246,.041,h,.045,m,31)
               for(let a of S)Q(r,Y+a*(h*.5-.044),-.327,.045,.046,.173,m,31)
               if(fine){
                  for(let a of S)stud(s*(W-.054),1.378+a*.846,-.314,.044,.149,.046,nickel)
                  P(s*.038,1.342,-.316,.011,2.13,glint)
                  P(r-.012,Y,-.217,.008,h-.012,white)
               }
               if(!office)P(x,1.102,-.423,W-.157,.036,cream)
            }
            if(food){
               tag(11,.513,1.577,-.418,.441,.188)
               tag(0,-.511,1.574,-.418,.462,.134)
            }else if(gifts)tag(9,0,3.171,-.094,1.634,.441)
            else if(optical){
               streetLabel(15,.503,1.485,-.411,.676,.151)
               tag(7,-.532,1.634,-.409,.304,.435)
            }
         })
      }
      function shell(){
         // Side linings, floor and ceiling close off the old see-through
         // shop boxes. The souvenir room clips in at the two mitres.
         const cut=gifts?.785:0,W=w-.294
         const xyz=plane.attributes.position
         const clipRear=(a,b)=>{
            xyz.setX(a,cut/W-.5);xyz.setX(a+1,.5-cut/W)
            xyz.setX(b,-.5);xyz.setX(b+1,.5)
         }
         if(gifts)clipRear(0,2)
         wash(0,.006,-depth*.5,W,depth,0xa18060,0x392d26,0,-half)
         if(gifts)clipRear(2,0)
         wash(0,top+.007,-depth*.5,W,depth,food?0x5e4132:0xb29f89,0x514439,0,half)
         xyz.setX(2,-.5);xyz.setX(3,.5)
         for(let s of S){
            const x=s*(w*.5-.11)
            pier(x,.198,true)
            const a=half-atan2(cut,depth)
            wash(s*(side-cut*.5),top*.5,-depth*.5,hypot(depth,cut),top+.013,
                 office?0xe6bf89:0xbaa890,food?0x543830:0x574a3f,-s*a)
         }
         const back=side*2-cut*2
         wash(0,top*.5,-depth,back+.023,top+.018,food?0xbe9071:0xdec5a0,0x564236)
         opening(-side,L);opening(U,side)
         if(door!==null)entrance()
         for(let s of S)stud(s*side,top*.5,-.11,.054,top,.22,frame)
         rail(0,2.681,-.068,side*2,.094,.183,frame)
         P(0,2.713,.031,side*2-.021,.012,glint)
         rail(0,top-.009,-.107,side*2,.103,.316,frame)
         if(fine)P(0,top-.027,.059,side*2-.021,.023,glint)
      }
      function fascia(){
         const h=H-top,W=2*side
         Q(0,top+h*.5,-.32,W+.023,h,.731,food?0xe1dcd2:optical?0x4c2625:frame,24)
         if(food){
            // Porcelain panels between the standing stone piers.
            const run=[-side,-5.73,7.866,side]
            for(let i=1;i<run.length;i++){
               const x=(run[i-1]+run[i])*.5,span=run[i]-run[i-1]-.09
               rail(x,top+.089,.017,span,.16,.126,drip)
               if(fine)for(let j=1;j<3;j++)P(x+span*(j/3-.5),top+h*.5,.061,.012,h-.214,uncut)
            }
            Q(2.529,4.522,.093,4.831,1.392,.128,0xcac2b3,31)
            tag(0,2.529,4.522,.169,4.815,1.382)
         }else if(optical){
            const a=.938,reach=.981
            const y=4.295,d=.532
            Q(0,y,d,W+.092,1.237,.097,red,63,0,-a)
            // Straight stitched valance with a pale edge. The canvas
            // remains well above head height throughout its projection.
            Q(0,3.671,reach,W+.123,.573,.123,0xa40f25,31)
            tag(12,0,3.671,reach+.071,W+.114,.559)
            rail(0,3.382,reach,W+.14,.029,.128,cream)
            rail(0,4.71,.09,W+.137,.077,.23,mull)
            if(fine)for(let i=1;i<5;i++)P(W*(i/5-.5),y+.047,d+.035,.014,1.199,0x742429,0,-a)
            for(let s of S){
               Q(s*side,4.184,.554,.023,.063,1.302,mull,63,0,.65)
               stud(s*side,3.667,.31,.032,.516,.045,frame)
            }
         }else{
            const sw=gifts?min(W-.118,3.89):1.57
            rail(0,top+.047,.041,W+.081,.119,.298,frame)
            rail(0,H-.144,.041,W+.071,.093,.276,office?satin:mull)
            Q(0,top+h*.484,.082,sw+.055,h*.669,.128,office?satin:black,31)
            streetLabel(key,0,top+h*.484,.156,sw,h*.61)
            if(office)for(let s of S){
               Q(s*1.61,4.693,.092,.981,.938,.127,0x382e26,31)
               for(let j=-3;j<=3;j++)stud(s*1.61+j*.132,4.693,.157,.034,.843,.046,satin)
            }
         }
      }
      shell();fascia()
      if(optical){
         // Dispensing wall, under-shelf lamps, brass rails. The two
         // front vitrines are real stepped trays of frames, with a lit
         // campaign poster set back in the middle light.
         for(let j=0;j<4;j++){
            const x=-2.79+j*1.853
            Q(x,1.472,-2.988,1.793,2.859,.253,brown,19)
            wash(x,1.91,-2.852,1.721,1.758,0xffe5c1,0xb78252)
            Q(x,.479,-2.796,1.809,.914,.527,0x96633c,23)
            rail(x,.97,-2.717,1.83,.065,.711,satin)
            for(let i=0;i<3;i++){
               const y=1.318+i*.542
               tag(8,x,y,-2.814,1.646,.466)
               rail(x,y-.244,-2.704,1.686,.041,.316,cream)
               if(fine)wash(x,y+.238,-2.631,1.583,.021,0xffeace)
            }
            for(let s of S){
               stud(x+s*.845,1.909,-2.681,.039,1.832,.125,bronze)
               if(fine){
                  P(x+s*.416,.497,-2.518,.776,.747,0xb68156)
                  rail(x+s*.41,.729,-2.488,.318,.018,.078,cream)
               }
            }
         }
         Q(0,3.027,-2.806,7.42,.344,.658,brown,27)
         streetLabel(15,0,3.027,-2.461,3.357,.296)
         const rim=new T.BufferGeometry()
         rim.setAttribute('position',new T.Float32BufferAttribute([
            -.5,.419,0,-.41,-.225,0,-.212,-.5,0,.201,-.449,0,
            .437,-.176,0,.5,.407,0,.284,.5,0,-.293,.5,0
         ],3))
         rim.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7])
         function specs(x,y,z,v){
            const hue=[0x332b23,0x653b27,0x313139,0x564036][v%4]
            for(let s of S){
               const u=x+s*.049
               k.add(rim,hue,M.makeRotationZ(-s*.109).scale(V.set(.085,.066,1)).setPosition(u,y,z))
               if(fine){
                  k.add(rim,v%2?0x966249:0x384653,M.makeRotationZ(-s*.109)
                        .scale(V.set(.072,.053,1)).setPosition(u,y-.002,z+.003))
                  P(u-.013,y+.008,z+.006,.032,.008,0xb6b09b,0,0,.532)
                  stud(x+s*.086,y+.023,z-.074,.01,.011,.145,hue)
               }
            }
            P(x,y+.015,z+.003,.028,.011,hue)
            P(x,y+.028,z+.003,.186,.008,hue)
         }
         const W=(side-U)/3
         for(let i=0;i<3;i++){
            const x=U+W*(i+.5),post=i===1
            Q(x,.369,-.858,W-.075,.709,.936,0x896a43,23)
            P(x,.394,-.379,W-.148,.546,0xc6b18b)
            if(fine)for(let j=-5;j<=5;j++)P(x+.114*j,.398,-.37,.01,.515,0x8a7054)
            Q(x,.753,-.854,W-.046,.082,.969,cloth,23)
            wash(x,.769,-.361,W-.093,.024,0xfff2d9)
            for(let s of S){
               stud(x+s*(W*.5-.072),1.245,-.479,.021,.908,.031,satin)
               stud(x+s*(W*.5-.072),1.244,-1.172,.024,.918,.033,satin)
            }
            rail(x,1.712,-.809,W-.088,.033,.809,nickel)
            foot(x,1.734,-.816,W-.098,.704,pane)
            wash(x,1.685,-.41,W-.174,.018,0xffe8b3)
            if(post){
               for(let s of S)stud(x+s*.311,1.694,-1.036,.024,1.835,.031,satin)
               Q(x,1.946,-1.047,1.006,1.404,.072,bronze,31)
               tag(6,x,1.946,-.998,.962,1.354)
               tag(8,x,1.024,-.617,1.183,.385)
            }else{
               for(let j=0;j<3;j++){
                  const z=-.529-j*.239,y=.89+j*.208
                  Q(x,(.8+y)*.5,z,1.176-j*.096,y-.788,.216,0xe3d3b0,23)
                  wash(x,y-.041,z+.119,1.128-j*.095,.059,0xfff3d8,0xb6a787)
                  for(let t=-1;t<=1;t++){
                     const u=x+t*(.414-j*.034)
                     specs(u,y+.036,z+.057,i+j+t+2)
                     if(fine&&(t+j)%2===0)P(u-.057,y-.031,z+.126,.097,.036,white)
                  }
               }
               tag(i?6:7,x+.047,2.31,-1.923,.704,1.004)
               for(let s of S)stud(x+.047+s*.233,3.268,-1.938,.009,.929,.011,black)
            }
            rail(x,3.061,-.726,1.432,.067,.192,frame)
            for(let s of S){
               stud(x+s*.43,3.418,-.729,.016,.682,.022,frame)
               wash(x+s*.43,3.052,-.621,.294,.049,0xffefcc)
            }
         }
         Q(-3.377,1.689,-.69,.577,1.041,.077,bronze,31)
         tag(7,-3.377,1.689,-.64,.536,.989)
         stud(-3.378,.589,-.701,.054,1.166,.067,satin)
         rail(-3.378,.053,-.732,.451,.081,.477,bronze)
         if(fine){
            for(let j=0;j<4;j++)rail(0,3.614,-.421-j*.655,7.461,.085,.083,brown)
            // Short spots over each entrance leaf.
            for(let s of S)wash(door+s*.486,2.579,.041,.12,.034,0xffeed4)
         }
      }
      if(gifts){
         // On the corner, a rack of sweatshirts, a graduated postcard
         // spinner and folded souvenirs sit behind the glass, not on
         // the public walk. Recess the rear stock clear of the bevel.
         const through=door!==null,wide=w>4,W=w-2.022
         const colors=[0xece6cf,0x213455,0x9a2028]
         const hanger=(x,y,z,v)=>{
            const c=colors[v]
            Q(x,y,z,.424,.557,.076,c,31)
            for(let s of S){
               Q(x+s*.268,y+.133,z-.006,.16,.307,.072,c,31,0,0,.496*s)
               if(fine){
                  P(x+s*.32,y+.018,z+.036,.149,.027,v===1?red:white,0,0,.496*s)
                  P(x+s*.141,y+.318,z+.015,.313,.019,wood,0,0,-s*.228)
               }
            }
            stud(x,y+.363,z-.004,.021,.173,.016,satin)
            P(x,y+.256,z+.045,.154,.042,v===0?sky:cream)
            tag(v+3,x,y+.041,z+.054,.279,.282)
            P(x,y-.236,z+.045,.417,.024,v===0?drip:sky)
         }
         if(through){
            Q(0,1.604,-1.514,W+.019,3.182,.436,0x393331,19)
            tag(9,0,2.609,-1.284,W-.092,.453)
            sign(40,0,1.349,-1.279,W-.061,1.961)
            for(let s of S)stud(s*(W*.5-.066),1.322,-1.234,.076,2.042,.182,oak)
         }else{
            const n=wide?3:1,d=W/n
            for(let i=0;i<n;i++){
               const x=(i+.5-n*.5)*d
               sign(40+(i+1)%3,x,1.671,-1.783,d-.018,2.622)
               for(let j=0;j<5;j++)rail(x,.739+j*.442,-1.622,d-.026,.047,.324,j%2?oak:cream)
               stud(x-d*.5,1.629,-1.514,.052,2.715,.191,0x423529)
            }
            const qty=wide?5:3
            rail(0,2.863,-.869,w-1.08,.041,.043,nickel)
            for(let s of S)stud(s*(w*.5-.576),3.337,-.87,.031,.994,.034,nickel)
            for(let j=0;j<qty;j++){
               const x=(j+.5-qty*.5)*(wide?.792:.579)
               hanger(x,2.413,-.856-.035*(j%2),wide?(j+2)%3:(j+1)%3)
            }
            rail(0,3.221,-.77,w-1.018,.356,.278,black)
            tag(9,0,3.211,-.611,wide?2.064:1.621,.351)
            // Plank shelves, the blue-and-cream side wall and a few
            // stacks of individually folded T-shirts.
            const span=w-1.324
            Q(0,.656,-.763,span,.514,.606,0x634534,23)
            Q(0,.961,-.754,span+.054,.08,.683,oak,23)
            P(0,.699,-.449,span-.095,.31,0x2c3036)
            Q(0,.644,-.696,span-.209,.068,.531,drip,23)
            const piles=wide?6:4
            for(let j=0;j<piles;j++){
               const x=(j+.5-piles*.5)*span/(piles+.27)
               if(wide&&j===3)continue
               const count=2+((j*5+1)%3)
               for(let t=0;t<count;t++){
                  const y=1.042+t*.087,z=-.711+sin(t*3+j)*.036
                  Q(x,y,z,wide?.481:.346,.079,.322,colors[(j+t)%3],23)
                  if(fine){
                     P(x,y-.026,z+.176,wide?.452:.299,.014,t%2?base:nickel)
                     P(x-.081,y+.004,z+.185,.086,.052,t%2?paper:0xbe252a)
                  }
               }
               if(fine)tag(3+j%3,x,.713,-.423,.19,.187)
            }
            const racks=wide?[-1.22,.298,1.505]:[.176]
            for(let i=0;i<racks.length;i++){
               const u=racks[i]
               stud(u,1.412,-.814,.044,.858,.045,satin)
               for(let j=0;j<3;j++){
                  const y=1.469+j*.209,z=-.614-.093*j
                  Q(u,y,z,.597,.189,.05,brown,31)
                  tag(9,u,y,z+.041,.567,.17)
                  if(fine)rail(u,y-.071,z+.059,.599,.015,.02,glint)
               }
            }
            wash(0,2.994,-.498,span+.197,.043,0xffe9ba)
         }
      }
      if(office){
         // Bronze doors and black granite reveals below the retained
         // carved canopy. Building plaque and sprinkler plate face 42nd.
         Q(0,6.029,.316,w+.731,.345,.962,light,31)
         rail(0,5.816,.374,w+.458,.096,.685,drip)
         rail(0,6.177,.625,w+.777,.121,.485,cloth)
         for(let s of S){
            const x=s*(w*.5-.062)
            Q(x,5.135,.185,.489,1.383,.503,light,31)
            Q(x,5.628,.432,.768,.316,.524,light,31)
            Q(x,5.399,.391,.648,.138,.464,drip,31)
            if(fine)for(let j=-1;j<=1;j++)stud(x+j*.123,4.911,.435,.027,.743,.029,drip)
            const X=(side-.256)*s
            Q(X,2.006,-.073,.501,4.016,.231,0x252326,19)
            P(X,2.054,.051,.419,3.846,0x323036)
            stud(X-s*.237,2.014,.043,.024,3.952,.048,satin)
            Q(X,1.558,.053,.406,.24,.042,bronze,31)
            tag(13,X,1.558,.083,.387,.221)
            for(let j=0;j<4;j++){
               const z=-1.012-j*1.563,u=s*2.156
               Q(u,.302,z,.092,.605,1.538,base,23)
               Q(u,2.119,z,.126,1.268,.256,bronze,31)
               wash(u-s*.082,2.126,z,.176,1.078,0xffeed3,0xffdc9c,-s*half)
               wash(u-s*.034,2.126,z+.137,.091,1.081,0xffefdb,0xffdea0)
               if(fine){
                  for(let a of S)Q(u-s*.036,2.124+a*.579,z,.148,.054,.266,satin,31)
                  stud(s*2.216,2.261,z-.713,.021,3.381,.027,bronze)
               }
            }
            const u=-.481+s*.689
            Q(u,1.462,-6.579,1.347,2.927,.491,0x3c3734,19)
            for(let a of S){
               const X=u+a*.316
               stud(X,1.418,-6.301,.613,2.791,.091,nickel)
               wash(X,1.428,-6.245,.591,2.712,0xe3ddca,0x827b6a)
               P(X-.159,1.432,-6.234,.035,2.692,nickel)
            }
            wash(u,2.993,-6.311,.287,.073,0xffe6ac)
         }
         const tx=-side+.256
         tag(14,tx,.805,.072,.344,.213)
         for(let s of S){
            Q(tx+s*.087,.534,.039,.133,.136,.116,satin,31)
            R(tx+s*.087,.534,.096,tx+s*.087,.534,.133,.049,red,7)
         }
         // Slatted oak ceiling with two side washes, slate inlay floor.
         for(let j=0;j<(fine?24:12);j++){
            const x=(j+.5-(fine?12:6))*(fine?.178:.356)
            Q(x,3.94,-3.481,fine?.123:.289,.209,6.697,j%3===0?oak:umber,27)
         }
         for(let s of S){
            wash(s*1.526,3.814,-3.442,.095,5.936,0xffebc1,0xffffee,0,half)
            foot(s*1.413,.011,-3.483,.064,6.578,bronze)
         }
         foot(0,.012,-1.156,2.109,1.279,0x332923)
         if(fine)for(let j=0;j<8;j++)foot(0,.015,-.607-j*.145,2.015,.016,0x594631)
         Q(1.376,.562,-3.532,1.484,1.112,1.13,stone,23)
         Q(1.389,1.172,-3.562,1.634,.106,1.231,pale,31)
         Q(1.376,.567,-2.953,1.393,.942,.061,cream,19)
         tag(10,1.381,.661,-2.904,.696,.289)
         rail(1.394,.158,-2.918,1.465,.055,.058,satin)
         stud(1.073,1.318,-3.568,.071,.226,.08,black)
         Q(1.073,1.514,-3.561,.545,.349,.067,black,31)
         P(1.073,1.514,-3.519,.408,.251,gun)
         if(fine){
            // A small directory, intercom, lobby door mat and ceiling trim.
            Q(1.477,1.756,-6.648,1.09,1.699,.125,bronze,31)
            P(1.477,1.756,-6.561,.983,1.612,black)
            tag(10,1.476,2.301,-6.553,.81,.34)
            for(let j=0;j<11;j++)P(1.481,1.149+j*.083,-6.548,j%3?.521:.757,.029,satin)
            Q(1.788,1.333,-2.979,.156,.199,.076,gun,31)
            for(let j=0;j<3;j++)P(1.788,1.295+.04*j,-2.933,.086,.012,silver)
            wash(0,2.876,-.302,1.963,.042,0xfff5e4)
         }
      }
      if(food){
         // Pale brick, white tile and red banquettes behind a deep
         // bronze shopfront. Hang individual opal shades above each
         // counter and booth, with their underside visible from below.
         const paleTile=0xe1d8c2,wall=0xf0ead9,hide=0x872125
         const shade=new T.CylinderGeometry(.111,.197,.216,10,1,true)
         const dome=new T.CylinderGeometry(.187,.151,.088,10,1,true)
         const bulb=new T.CircleGeometry(.158,10)
         const colors=new T.BufferAttribute(new Float32Array(36),3)
         for(let i=0;i<12;i++)colors.setXYZ(i,1,.914,.712)
         bulb.setAttribute('color',colors)
         dome.setAttribute('color',new T.BufferAttribute(new Float32Array(dome.attributes.position.count*3),3))
         for(let i=0;i<dome.attributes.position.count;i++){
            const t=dome.attributes.position.getY(i)>0
            dome.attributes.color.setXYZ(i,t?.98:1,t?.709:.896,t?.443:.718)
         }
         function pendant(x,y,z){
            const h=3.523-y
            stud(x,y+h*.5,z,.017,h,.019,black)
            Q(x,y+.133,z,.094,.083,.092,bronze,27)
            k.add(shade,0xf4e4c8,M.makeTranslation(x,y,z),.394,.216,.394)
            if(fine)k.add(dome,lit,M.makeTranslation(x,y-.148,z))
            else wash(x,y-.145,z+.024,.282,.093,0xffeedb,0xffd691)
            k.add(bulb,lit,M.makeRotationX(half).setPosition(x,y-.197,z))
         }
         function cup(x,y,z,v){
            R(x,y,z,x,y+.157,z,.053,v?white:red,7)
            Q(x,y+.157,z,.123,.009,.113,white,23)
            if(fine){
               stud(x,y+.193,z,.006,.081,.007,red)
               P(x,y+.098,z+.058,.026,.043,v?red:paper)
            }
         }
         function order(x,y,z,n=0){
            const h=n?.19:.257,W=n?.226:.179
            Q(x,y+h*.5,z,W,h,.132,n?cloth:white,31)
            tag(0,x,y+h*.509,z+.073,W*.853,.061)
            if(fine){
               Q(x,y+h,z+.01,W-.007,.033,.123,0xb79169,23)
               P(x,y+h-.013,z+.077,W-.024,.014,n?brown:red)
               for(let s of S)P(x+s*(W*.5-.017),y+h*.5,z+.071,.009,h*.878,cream)
            }
         }
         // Ceiling slats across the frontage, full-height reveals and
         // a clerestory line above the glazing.
         for(let j=0;j<(fine?17:9);j++){
            const z=-.291-j*(fine?.277:.551)
            rail(0,3.552,z,w-.43,.128,fine?.157:.38,[oak,0x945f39,0x865333][j%3])
         }
         for(let x of [-9.027,-5.763,-2.397,.832,4.344,6.701,9.041]){
            const front=x<1
            pendant(x,front?2.646:2.385,front?-1.236:-1.713)
         }
         Q(0,3.154,-4.861,w-.411,.887,.528,0x5a3926,27)
         for(let j=0;j<4;j++){
            const x=-7.611+j*5.066
            wash(x,1.366,-5.149,5.049,2.701,0xffecc4,0x8f6849)
            if(fine){
               for(let i=0;i<14;i++)P(x,1.106+i*.111,-5.136,5.038,.008,0xad9481)
               for(let i=0;i<8;i++)P(x-2.149+i*.62,1.917,-5.137,.007,1.556,0xba9a7a)
               wash(x,2.698,-4.584,4.954,.024,0xffe8b9)
            }
         }
         // Service line with layered valance, menu screens, three POS
         // terminals, a pickup shelf and a hot rail behind.
         const x=-3.883
         Q(x,.517,-3.416,9.544,1.02,.929,paleTile,23)
         Q(x,1.061,-3.407,9.708,.116,1.092,stone,31)
         P(x,.583,-2.933,9.386,.739,wall)
         rail(x,.133,-2.903,9.516,.144,.146,base)
         rail(x,1.013,-2.86,9.668,.038,.047,satin)
         for(let j=0;j<7;j++)P(x,.28+j*.098,-2.924,9.399,.012,0x958872)
         if(fine)for(let j=0;j<35;j++)P(x+(j-17)*.263,.581,-2.919,.012,.701,0xb8a588)
         Q(x,.837,-4.853,9.777,1.551,.662,0x6f726b,23)
         Q(x,1.664,-4.787,9.852,.149,.831,nickel,31)
         for(let j=0;j<3;j++){
            const u=x+(j-1)*2.778
            Q(u,2.314,-4.451,2.744,.969,.159,black,31)
            if(j===0){
               tag(1,u-.784,2.314,-4.359,1.016,.87)
               tag(2,u+.549,2.314,-4.358,1.489,.866)
            }else tag(2,u,2.314,-4.358,2.634,.864)
            Q(u,1.173,-3.39,.376,.132,.217,black,23)
            Q(u,1.327,-3.381,.469,.301,.078,gun,31)
            wash(u,1.331,-3.331,.403,.247,0x7392aa,0x202e40)
            if(fine){
               P(u,1.387,-3.322,.359,.042,paper)
               for(let i=0;i<3;i++)P(u+.092*i-.119,1.279,-3.322,.083,.059,i?white:red)
               Q(u+.756,1.383,-3.696,.464,.52,.322,nickel,23)
               P(u+.756,1.439,-3.527,.416,.293,0x222429)
               wash(u+.756,1.577,-3.519,.36,.037,0xffeace)
               for(let i=0;i<3;i++)P(u+.61+.143*i,1.484,-3.517,.048,.15,silver)
            }
         }
         const p=.039
         Q(p,1.587,-3.684,1.381,.977,.099,0x533620,19)
         tag(11,p,1.847,-3.618,1.164,.392)
         rail(p,1.298,-3.452,1.424,.058,.662,oak)
         for(let i=0;i<4;i++)order(p-.441+i*.289,1.331,-3.313,i%2)
         // Window counter, stools, napkin caddies and drink cups.
         Q(-4.241,.992,-.779,10.746,.089,.531,oak,31)
         rail(-4.241,.953,-.489,10.651,.044,.035,0xc08a54)
         for(let j=0;j<7;j++){
            const u=-8.986+j*1.503
            Q(u,.478,-.823,.097,.94,.119,gun,19)
            Q(u,.431,-1.414,.079,.733,.081,bronze,19)
            Q(u,.073,-1.408,.362,.058,.384,base,23)
            Q(u,.749,-1.413,.381,.094,.394,hide,31)
            Q(u,.922,-1.596,.384,.291,.055,red,19)
            if(fine){
               rail(u,.264,-1.29,.246,.023,.022,glint)
               for(let s of S)stud(u+s*.112,.409,-1.356,.021,.688,.023,bronze)
               P(u,.924,-1.557,.333,.213,hide)
            }
            if(j%3===0)cup(u+.247,1.041,-.778,j)
            if(j%3===2)order(u-.129,1.041,-.707,j%2)
            if(j%3===1){
               Q(u-.274,1.142,-.727,.144,.206,.144,nickel,23)
               P(u-.274,1.156,-.643,.105,.135,paper)
               P(u-.274,1.201,-.637,.094,.022,brown)
            }
         }
         // The east end of the dining room uses full-width upholstered
         // bays, oak tables and high wall tiles. Keep the door sightline
         // to the service line free.
         for(let j=0;j<3;j++){
            const u=4.335+j*2.318
            Q(u,.741,-1.437,1.113,.086,1.217,oak,31)
            Q(u,.372,-1.411,.127,.731,.131,gun,19)
            Q(u,.057,-1.406,.616,.067,.626,base,23)
            Q(u,1.654,-4.997,2.226,1.92,.151,umber,31)
            if(j===1)tag(1,u,1.644,-4.909,2.114,1.821)
            else{
               tag(j?9:0,u,1.965,-4.912,2.077,.616)
               Q(u,1.063,-4.798,2.134,.97,.266,oak,19)
               if(fine)for(let i=0;i<11;i++)P(u+.19*(i-5),1.071,-4.655,.016,.891,wood)
            }
            for(let s of S){
               const a=u+s*.847
               Q(a,.246,-1.422,.524,.449,1.213,0x503226,19)
               Q(a,.496,-1.427,.585,.149,1.257,hide,31)
               Q(a+s*.214,.949,-1.422,.149,.851,1.224,red,31)
               P(a+s*.214,.943,-.805,.111,.766,hide)
               if(fine){
                  Q(a+s*.212,1.401,-1.414,.183,.047,1.242,satin,31)
                  for(let i=0;i<5;i++)P(a+s*.128,.963,-.939-.209*i,.014,.751,0x661b1b,-s*half)
               }
            }
            if(j!==1)cup(u+.271,.786,-1.333,j)
            if(j)order(u-.212,.786,-1.113,j%2)
            if(j===1){
               tag(1,u,1.892,-.627,.734,.671)
               Q(u,1.892,-.664,.777,.717,.043,bronze,31)
               for(let s of S)stud(u+s*.27,2.876,-.681,.011,1.253,.013,mull)
            }
         }
         // Two illuminated food cards in the front light, suspended
         // independently of the small door decals.
         for(let a of [-9.115,-2.442]){
            Q(a,1.884,-.356,.88,.777,.053,frame,31)
            tag(1,a,1.884,-.316,.832,.728)
            for(let s of S)stud(a+s*.336,2.928,-.367,.012,1.324,.017,frame)
         }
      }
   }
   function store(w,y,key,door=0){
      const bistro=key===14||key===18,mobile=key===17
      if(near&&!bistro&&!mobile)return G(0,y,0,0,()=>displays(w,key,door))
      // Keep the coarse storefront depths and the two Madison Avenue
      // tenants outside the corner unchanged.
      const H=lintel-y,h=H-.814,frame=mull,
         inner=key===13?6.876:key===16?1.981:key===12?5.19:bistro?3.716:2.993,
         bar=key===12?0xe1ddd2:bistro?0xdfddd1:mobile?0x972056:mull,
         sill=door===null?.225:0,side=w*.5-.192
      B(0,y-.273,-inner*.47,w,.511,inner,base)
      B(0,lintel-.097,-inner*.46,w,.204,inner,light)
      B(0,lintel-.498,-.327,w-.025,.996,.822,bar)
      for(let s of S){
         const x=s*(w*.5-.11)
         B(x,y+H*.474,-.203,.206,H+1.066,.551,light)
         B(x,y+.383,-.079,.258,1.773,.358,base)
      }
      if(!near){
         B(0,y+h*.5,-.196,w-.228,h+.416,.201,smoke)
         return
      }
      const tint=mobile?4:0,labelWidth=mobile?3.665:4.177
      if(key!==18)streetLabel(key,0,lintel-.518,.127,labelWidth,.868)
      B(0,lintel-.997,.062,w-.153,.14,.421,frame)
      B(0,lintel-.041,.141,w-.119,.098,.173,frame)
      const H0=H-1.036,L=door===null?-side:door-1.039,D=door===null?-side:door+1.039
      function glazing(l,r){
         if(r-l<.144)return
         const n=max(1,round((r-l)/1.748)),W=(r-l)/n
         for(let t=0;t<n;t++){
            const x=l+(t+.5)*W
            P(x,y+H0*.5,-.146,W-.03,H0,pane)
            B(x-W*.5,y+H0*.5,-.095,.064,H0,.151,mull)
            B(x,y+H0-.219,-.773,.418,.048,.147,0xfff8dc)
         }
         B((r+l)*.5,y+sill+.113,-.184,r-l,.278,.397,frame)
         if(sill)B((r+l)*.5,y-.042,-.142,r-l,.536,.319,base)
      }
      glazing(-side,L)
      glazing(D,side)
      B(0,y+2.694,-.076,2*side,.117,.199,frame)
      B(0,y+H0-.138,-.056,2*side,.103,.196,mull)
      if(door!==null){
         for(let s of S){
            B(door+s*1.033,y+H0*.5,-.246,.106,H0,.523,frame)
            P(door+s*.508,y+1.324,-.441,.993,2.633,pane)
            B(door+s*.04,y+1.329,-.39,.076,2.665,.125,frame)
            B(door+s*.518,y+.117,-.383,1.004,.215,.143,frame)
            B(door+s*.199,y+1.311,-.234,.038,.727,.044,silver)
            B(door+s*.495,y+2.639,-.256,1.009,.126,.468,frame)
         }
         P(door,y+(H0+2.747)*.5,-.14,2.007,H0-2.741,pane)
      }
      const n=max(1,round(w/3.372)),W=w/n
      for(let i=0;i<n;i++){
         const x=W*(i+.5-n*.5)
         if(bistro){
            const z=.052-inner
            glowWall(x,y+H*.5,-inner,W+.001,H,3)
            B(x,y+.741,z,W-.079,1.461,.103,umber)
            B(x,y+3.514,z,W-.074,.303,.241,wood)
            B(x,y+4.151,z,W-.08,1.133,.319,0x43352c)
            B(x-W*.5,y+1.946,z,.136,3.947,.393,mull)
            if((i===0||i===n-1)&&fine){
               sign(40+(i%3),x,y+1.923,z+.074,W-.381,2.98)
               B(x,y+.543,z+.39,W-.331,.97,.692,wood)
               B(x,y+1.044,z+.437,W-.3,.152,.731,satin)
            }
         }else glowWall(x,y+H*.5,-inner,W+.001,H,tint)
         glowWall(x,y+.007,-inner*.51,W,inner-.106,5,0,-half)
         B(x,y+H-.41,-inner*.257,W-.369,.093,.123,0xffefcf)
      }
      for(let s of S){
         const x=s*(w*.5-.063)
         B(x,y+H*.5,-inner*.552,.138,H,inner*.896,uncut)
      }
      if(bistro){
         const u=0,z=-2.48
         B(u,y+.504,z,w*.51,.994,.691,light)
         B(u,y+1.056,z,w*.514,.119,.748,umber)
         B(u,y+1.272,z-.117,w*.476,.314,.487,0x4b4942)
         for(let j=-1;j<=1;j++){
            B(u+1.218*j,y+1.376,z+.191,.437,.414,.087,gun)
            glowWall(u+1.218*j,y+1.377,z+.267,.344,.282,4)
         }
         B(0,y+3.996,-1.643,w-.161,.545,2.548,0xa2886b)
         B(0,y+3.871,-.39,w-.15,.251,.091,umber)
         if(fine)for(let j=0;j<5;j++)B(0,y+3.659,-.47-.447*j,w-.163,.164,.135,wood)
         for(let i=-1;i<=1;i++){
            const x=u+i*1.605
            B(x,y+2.224,z-.918,1.518,.91,.117,gun)
            glowWall(x,y+2.239,z-.847,1.433,.84,0)
            for(let j=0;j<4;j++)B(x-.177,y+2.481-j*.124,z-.81,.913,.04,.047,umber)
            B(x+.482,y+2.239,z-.791,.308,.421,.04,i?0xaa4631:jade)
         }
         const start=-w*.5+.513
         for(let i=0;i<5;i++){
            const x=start+i*1.284
            if(abs(x-door)<1.345)continue
            colm(x,-1.143,y+3.388,lintel-.187,.025,mull,5)
            colm(x,-1.143,y+2.933,y+3.403,.116,0xfff8d7,6)
            streetLabel(18,x,y+3.181,-1.008,.139,.318)
            if(fine){
               B(x,y+.675,-1.099,.734,.153,.485,0x9c6941)
               B(x,y+.349,-1.178,.103,.693,.097,gun)
               B(x+.231,y+.728,-1.497,.299,.311,.118,wood)
               B(x+.231,y+.462,-1.431,.334,.113,.381,wood)
            }
         }
      }else{
         const n=max(1,round((w-.43)/2.282)),W=(w-.431)/n
         for(let j=0;j<n;j++){
            const x=(j+.5-n*.5)*W
            B(x,y+1.562,-inner+.134,W-.058,2.848,.18,0xad3565)
            glowWall(x,y+1.652,-inner+.235,W-.207,2.597,1)
            const levels=fine?5:3
            for(let t=0;t<levels;t++){
               const h=y+.478+t*.448
               B(x,h,-inner+.377,W-.16,.068,.361,satin)
               if(fine)for(let j=0;j<4;j++){
                  const u=x+(j-1.5)*W*.211
                  const col=[0x294265,0xf5f1e9,0xa33431,0xf1bf60,0x222022][(t+j)%5]
                  B(u,h+.156,-inner+.473,.214,.252,.112,col)
               }
            }
            if(abs(x-door)>1.576||door===null){
               B(x,y+.511,-.818,W-.249,.975,.482,light)
               B(x,y+1.032,-.793,W-.142,.062,.555,cloth)
               for(let t=-1;t<=1;t++)B(x+t*W*.269,y+1.151,-.756,.234,.157,.151,t?mull:0xa14532)
            }
         }
      }
   }
   function shopBand(i,spans){
      const [a,b]=p[i],[u,v]=p[i+1]
      edge(p[i],p[i+1],w=>{
         let l=-w*.5
         for(let [r,key,d]of spans){
            if(r===null)r=w*.5
            const m=(l+r)*.5,t=.5+m/w,width=r-l,ground=grade(a+(u-a)*t,b+(v-b)*t)+.038
            G(m,0,0,0,()=>phases(function fitShop(){store(width,ground,key,d)}))
            l=r
         }
      })
   }
   phases(function cornice42(){edge(p[0],p[1],w=>attic(w,6,false))},
      function cutCorner(){edge(p[1],p[2],w=>attic(w,1,true))},
      function corniceMadison(){edge(p[2],p[3],w=>attic(w,4,false))},
      function retail42(){shopBand(0,[[1.531,12,2.072],[6.379,13,0],[14.293,15,-1.958],[null,16,null]])},
      function gifts(){shopBand(1,[[null,16,0]])},
      function retailMadison(){shopBand(2,[[-10.706,16,null],[-2.746,14,-.909],[7.246,18,-.991],[null,17,0]])})
 }
 // The original Lincoln Building, now One Grand Central Place. Keep the
 // carved portico and the 42nd Street bank line on the same arcade level.
 function lincolnPlace(end){
   const f=grade(lincolnX,lincolnZ)+.037,H=end-f,limestone=0xbda98f,trim=0xd3c2a7,
      rough=0x8f8270,dark=0x504131,edge=0x826b4c,bronzed=0x795126,satin=0xc19b57,
      umber=0x684b36,clay=0xb09771,alabaster=0xe5dfd0,metal=0x262629,ceiling=0xf3ddad,
      tile=k.finish('granite')
   function carved(){
      B(0,9.138,-.461,12.242,2.469,1.196,pale)
      B(0,H-.11,.047,12.56,.247,.797,trim)
      B(0,9.052,.115,10.543,1.811,.094,limestone)
      B(0,4.692,-.406,10.337,1.899,1.374,trim)
      B(0,5.575,.231,10.556,.214,.489,limestone)
      B(0,5.739,.317,10.681,.107,.462,trim)
      B(0,6.819,-1.023,10.432,2.446,.133,metal)
      B(0,7.989,.014,10.526,.174,.656,trim)
      P(0,6.889,-.319,10.223,2.427,pane)
      for(let s of S){
         const x=s*5.677
         B(x,5.849,-.213,1.172,7.939,.836,pale)
         B(x,.894,-.136,1.182,2.163,.843,tile)
         B(x,1.981,.221,1.2,.094,.159,trim)
         if(near){
            streetLabel(20,x,2.915,.249,1.115,.631)
            B(s*4.468,6.692,-.806,.043,2.295,.127,bronzed)
         }
         // Deep corner quarters between the transom and limestone rail.
         const pt=(t,r,d)=>[s*(4.419+cos(t)*r),7.236+sin(t)*r,d]
         for(let i=0;i<7;i++){
            let a=i*half/7,b=(i+1)*half/7
            if(s<0)[a,b]=[b,a]
            face(pt(a,.666,.291),pt(a,.849,.291),pt(b,.849,.291),pt(b,.666,.291),limestone)
            face(pt(a,.666,.291),pt(b,.666,.291),pt(b,.666,-.341),pt(a,.666,-.341),rough)
            face(pt(a,.838,.126),[5.229*s,8.171,.126],pt(b,.838,.126),pt(b,.838,.126),trim)
         }
      }
      B(0,2.836,-.449,.861,1.917,1.247,pale)
      B(0,.907,-.382,.87,2.111,1.363,tile)
      if(!near)return
      streetLabel(19,0,9.072,.198,10.069,1.213)
      streetLabel(21,0,2.743,.221,.467,.646)
      for(let i=0;i<8;i++){
         const x=(i-3.5)*1.294
         const w=(i===0||i===7)?.514:.941
         B(x,4.526,.292,w,.994,.106,clay)
         B(x,4.526,.347,w-.101,.887,.087,rough)
         B(x,4.526,.404,w-.153,.834,.055,trim)
         R(x,5.589,.479,x,5.589,.526,.083,edge,7)
         if(!fine||w<.529)continue
         R(x,4.524,.416,x,4.524,.508,.121,clay,8)
         for(let j=0;j<8;j++){
            const t=j*tau/8,d=cos(t),a=sin(t)
            R(x+.131*d,4.526+.131*a,.433,x+.321*d,4.526+.321*a,.461,.049,limestone,4)
         }
      }
      for(let j=-4;j<=4;j++){
         B(j*1.174,3.739,.034,.148,.026,.153,ceiling)
         if(j%2===1||j%2===-1){
            B(j*1.065,7.397,-.948,.469,.111,.061,0xf8dc81)
            B(j*1.064,7.293,-.941,.469,.054,.059,0xeaecd3)
         }
      }
   }
   function vestibule(){
      // Floor and collision end together at the stairs and door drums.
      B(0,-.207,-2.964,10.573,.414,6.184,tile)
      B(0,3.856,-3.392,10.837,.275,7.493,0x7a6849)
      for(let s of S){
         B(s*5.191,1.836,-3.473,.227,3.734,6.986,limestone)
         B(s*5.183,.881,-3.512,.281,1.981,7.031,tile)
      }
      B(0,1.742,-6.921,10.513,3.899,.127,dark)
      if(!near)return
      for(let j=0;j<5;j++){
         let x=(j-2)*2.051
         glowWall(x,1.793,-6.815,2.051,3.717,j<2?0:3)
         if(j>0)B(x-1.022,.011,-2.992,.008,.007,5.804,edge)
      }
      for(let i=0;i<=6;i++){
         const z=-.423-i*.835
         B(0,.007,z,10.128,.008,.009,edge)
         B(0,3.604,z,10.138,.134,.073,bronzed)
         if(i===6)break
         for(let j=-3;j<=3;j+=2){
            const x=j*1.277
            B(x,3.687,z-.431,.677,.087,.421,dark)
            glowWall(x,3.611,z-.432,.589,.348,1,0,half)
            if(fine)for(let s of S)B(x+s*.097,3.593,z-.43,.012,.021,.371,edge)
         }
      }
      for(let i=-5;i<=5;i++)B(i*.981,3.586,-3.01,.056,.081,5.839,satin)
      for(let s of S){
         glowWall(s*5.062,2.737,-3.071,5.671,1.74,0,-s*half)
         for(let j=0;j<4;j++)B(s*5.035,1.845,-.879-1.568*j,.062,3.627,.029,edge)
      }
      const x=-1.24
      B(x,1.861,-4.776,.711,3.696,2.607,pale)
      B(x,1.449,-3.435,.572,1.018,.117,bronzed)
      B(x,2.092,-3.409,.427,.164,.092,metal)
      // The rail at the head of the descending staircase is visible
      // from 42nd. Keep this separate from the terminal track system.
      B(-3.387,.099,-5.082,3.398,.148,1.792,ink)
      for(let z of [-4.243,-5.483]){
         for(let x of [-4.814,-3.318,-1.724])colm(x,z,.01,.981,.046,bronzed)
         R(-4.897,.939,z,-1.652,.939,z,.056,satin)
         R(-4.899,.393,z,-1.647,.393,z,.039,edge)
      }
      for(let s of S){
         B(-3.338+s*.977,1.938,-6.712,.366,.371,.041,metal)
         R(-3.359+s*1.222,.873,-4.331,-3.358+s*1.221,.114,-5.837,.047,satin)
      }
      B(-3.325,1.159,-6.537,3.498,2.383,.118,tile)
   }
   function drums(){
      const z=-5.651,r=.819
      B(2.17,3.181,z,5.75,.987,2.043,bronzed)
      B(2.17,3.049,z+.982,5.614,.514,.118,satin)
      B(2.17,2.746,z+.969,5.589,.081,.207,edge)
      for(let j=0;j<3;j++){
         const x=.366+j*1.842
         colm(x,z,.003,.056,r+.088,bronzed,16)
         colm(x,z,2.616,2.769,r+.082,satin,16)
         colm(x,z,.01,2.649,.061,satin)
         for(let i=0;i<4;i++){
            const t=(i+.251+j*.131)*half,u=x+r*cos(t),v=z+r*sin(t)
            colm(u,v,.031,2.633,.041,satin,5)
            R(x,1.056,z,u,1.056,v,.034,satin,6)
            R(x,.157,z,u,.157,v,.048,bronzed,5)
            P((x+u)*.5,1.364,(z+v)*.5,r-.048,2.514,pane,-t)
         }
         for(let s of S){
            const u=x+s*.527
            colm(u,z+.726,.031,2.631,.043,satin,6)
            if(!fine)continue
            for(let i=-1;i<2;i++){
               const a=s*half+i*.565
               P(x+.868*sin(a),1.319,z+.868*cos(a),.471,2.533,pane,a)
            }
         }
      }
      for(let x of [-.611,1.291,3.129,4.948])B(x,1.348,z+.918,.089,2.654,.129,bronzed)
      for(let j=-1;j<=1;j++){
         const x=2.318+j*1.938,h=j?3.03:2.889
         colm(x,-3.311,h+.211,3.651,.043,bronzed,5)
         colm(x,-3.311,h,h+.168,.278,satin,9)
         for(let i=0;i<7;i++){
            const a=i*tau/7,u=x+.262*cos(a),v=-3.311+.262*sin(a)
            colm(u,v,h-.102,h+.092,.053,ceiling,5)
            if(i>=4)streetLabel(18,u,h+.021,v+.05,.088,.156)
         }
      }
   }
   function planting(){
      const garden=near?window.CityBotanical?.(k,{seed:60300,name:'60 E 42 · portico'}):null
      for(const d of urns){
         const x=lincolnX+d,z=90.34,y=grade(x,z)+.003
         colm(x,z,y-.077,y+.668,.374,alabaster,14)
         colm(x,z,y+.619,y+.719,.421,white,14)
         colm(x,z,y+.702,y+.737,.368,dark,14)
         if(!near)continue
         colm(x,z,y+.124,y+.196,.403,trim,14)
         colm(x,z,y+.552,y+.591,.39,trim,14)
         garden?.add('laurel',x,y+.697,z,.56,1.022)
         garden?.add('grass',x,y+.699,z,.794,.365)
      }
      garden?.flush()
   }
   function windows(key,l,r,n,door){
      const coffee=key===22,chase=key===23,investment=key===24
      const w=r-l,x=(r+l)*.5,sash=coffee?4.069:4.527,lamp=coffee?1:chase?4:0
      const pier=coffee?.268:.667,U=(w-pier)/n
      B(x,-.316,-1.849,w,.574,3.725,tile)
      B(x,5.174,-.221,w-.019,1.544,.728,pale)
      B(x,9.318,-.258,w-.027,2.029,.681,pale)
      B(x,9.987,.146,w-.007,.154,.549,limestone)
      B(x,8.468,.109,w-.037,.297,.422,trim)
      B(x,5.893,.154,w-.067,.228,.477,trim)
      B(x,4.733,-1.922,w-.137,.318,3.487,rough)
      if(coffee){
         B(x,4.291,-.104,w,.562,.203,pale)
         streetLabel(22,x,5.041,.162,4.317,.524)
      }else streetLabel(key,x,5.114,.162,chase?3.029:investment?3.664:3.551,1.011)
      for(let j=0;j<=n;j++){
         const u=l+pier*.5+j*U,PW=j===0||j===n?pier:.587
         B(u,5.913,-.158,PW,8.374,.575,pale)
         B(u,.858,-.125,PW+.017,2.229,.642,tile)
         if(near){
            B(u,7.17,.122,PW*.857,2.532,.106,limestone)
            B(u,9.176,.163,PW+.126,.994,.151,rough)
            B(u,9.172,.246,PW-.069,.848,.093,trim)
            R(u,9.17,.303,u,9.17,.387,min(.201,PW*.295),clay,8)
         }
         if(j===n)break
         const t=u+U*.5,m=U-.551
         B(t,7.116,-.209,U-.179,2.548,.321,metal)
         face([t-m*.5,6.039,-.034],[t+m*.5,6.039,-.034],[t+m*.5,8.267,-.034],[t-m*.5,8.267,-.034],panel,2,1,4,.479,.207*j)
         if(!near){
            B(t,sash*.465,-.118,U-.085,sash+.653,.183,smoke)
            continue
         }
         B(t,7.203,.026,.089,2.421,.127,edge)
         B(t,7.066,.062,m,.073,.133,bronzed)
         B(t,5.999,.121,m+.292,.182,.394,limestone)
         B(t,2.86,-.03,m,.149,.193,metal)
         B(t,sash-.068,-.061,m,.134,.16,bronzed)
         B(t,2.296,-3.661,m+.451,4.681,.142,dark)
         glowWall(t,2.239,-3.592,U-.143,4.616,coffee?3:0)
         glowWall(t,.003,-1.84,m,3.586,5,0,-half)
         B(t,3.52,-3.447,U-.463,.208,.214,chase?0x2b5b94:investment?gun:umber)
         for(let s of S){
            B(t+s*m*.493,2.239,-.132,.109,4.559,.299,metal)
            B(t+s*U*.497,2.223,-1.92,.144,4.527,3.541,rough)
            if(coffee){
               colm(t+s*.821,-1.271,2.912,4.403,.018,bronzed,5)
               colm(t+s*.821,-1.271,2.754,2.97,.134,ceiling)
               streetLabel(18,t+s*.821,2.85,-1.097,.153,.168)
            }else{
               glowWall(t+s*.921,4.493,-1.444,.401,1.802,1,0,half)
               B(t+s*.924,2.113,-3.289,.867,1.104,.113,bronzed)
               glowWall(t+s*.924,2.133,-3.218,.795,.984,lamp)
            }
         }
         if(coffee){
            B(t,1.586,-3.202,U-.518,2.391,.16,wood)
            sign(41,t,1.591,-3.092,U-.731,2.338)
            B(t+.53,.553,-1.487,2.381,1.056,.849,clay)
            B(t+.53,1.089,-1.463,2.409,.084,.934,white)
            B(t+.473,1.422,-1.721,.818,.631,.521,silver)
            for(let j=0;j<4;j++)colm(t+.267+j*.186,-1.494,1.743,1.809,.067,white)
         }else{
            B(t+.628,.447,-1.946,1.571,.875,.606,investment?umber:trim)
            B(t+.636,.899,-1.921,1.648,.11,.657,edge)
            B(t+.858,1.171,-1.9,.552,.392,.082,metal)
            B(t-.795,.914,-2.037,.912,1.715,.324,investment?gun:bronzed)
            glowWall(t-.782,1.298,-1.846,.708,.463,lamp)
         }
         const isDoor=j===door
         if(isDoor){
            const a=coffee?t-.949:t,D=coffee?.596:1.042
            P(a,1.374,-.398,D*2,2.759,pane)
            B(a,2.764,-.27,D*2,.117,.437,metal)
            for(let s of S){
               B(a+s*D*.989,1.393,-.21,.11,2.868,.527,metal)
               B(a+s*.154,1.182,-.225,.038,.944,.061,satin)
               const d=s<0?a-D-(t-m*.5):t+m*.5-a-D
               if(d>.13)P(a+s*(D+d*.5),1.383,-.127,d,2.801,pane)
            }
            if(!coffee)B(t,1.395,-.31,.098,2.725,.176,metal)
         }else{
            B(t,.224,-.036,m,.585,.243,tile)
            B(t,1.64,-.064,.091,2.318,.171,metal)
            P(t,1.652,-.121,m,2.344,pane)
         }
         P(t,(sash+2.958)*.5,-.097,m,sash-2.893,pane)
      }
   }
   function madisonArcade(){
      // The 305 Madison entrance and Pera flank the same brass window.
      // Terrace tables sit inside the glass to keep the clear paving.
      const x=-143.071,z=128.242
      G(x,0,z,-half,()=>{
         const y=t=>grade(x,z+t)+.033
         const rise=y(5.042),main=y(0)
         for(let i=-1;i<=1;i++){
            const cx=i*5.019,W=i?4.804:5.174,F=y(cx),H=end-F
            B(cx,(end+F)*.5-.232,-1.942,W+.011,H+.749,.221,rough)
            if(i)B(cx,(end+F)*.5-.741,-.491,W,H+1.491,.653,pale)
            B(cx,end-.153,.033,W,.347,.429,trim)
            B(cx,end-1.524,-.262,W,2.656,.44,pale)
            const n=i?2:3
            for(let j=0;j<n;j++){
               const u=cx+(j+.5-n*.5)*1.398
               B(u,end-1.537,.006,1.147,2.341,.126,dark)
               P(u,end-1.543,.077,1.017,2.21,pane)
               B(u,end-1.824,.117,1.089,.059,.107,bronzed)
            }
         }
         for(let s of S){
            const u=5.078*s,F=y(u)
            for(let a of S){
               const t=u+1.887*a
               B(t,F+1.046,-.049,1.53,4.159,.353,pale)
               B(t,F+.203,.052,1.552,1.594,.289,tile)
               B(t,F+.961,.117,1.57,.102,.206,limestone)
            }
            B(u,F+2.414,-.086,2.342,4.892,.218,dark)
            B(u,F+.039,.05,2.439,.138,.412,rough)
            B(u,F+3.108,.091,2.965,.302,.445,pale)
            B(u,F+3.275,.22,3.001,.083,.391,trim)
            B(u,F+4.465,.027,2.957,2.412,.192,pale)
            B(u,F+6.06,-.018,4.876,2.277,.315,pale)
            if(!near)continue
            // Two shallow pointed mouldings around the circular rosette.
            for(let a of S){
               const point=(t,r)=>[u+a*(1.212+r)*(1-t*t),F+3.296+t*(1.77+r),.216]
               for(let j=0;j<8;j++){
                  let t=j/8,b=(j+1)/8
                  if(a<0)[t,b]=[b,t]
                  face(point(t,0),point(t,.148),point(b,.148),point(b,0),rough)
                  R(...point(t,.178),...point(b,.178),.066,trim,5)
               }
               const d=u+.543*a
               glowWall(d,F+1.508,.036,1.071,2.743,s>0?3:0)
               P(d,F+1.401,.106,1.029,2.633,pane)
               B(u+1.083*a,F+1.455,.154,.072,2.867,.096,bronzed)
               B(u+.042*a,F+1.446,.146,.048,2.862,.088,satin)
               B(u+.115*a,F+1.382,.229,.033,1.014,.034,satin)
               B(d,F+.238,.164,1.079,.274,.045,bronzed)
            }
            R(u,F+4.035,.128,u,F+4.035,.233,.44,clay,16)
            R(u,F+4.035,.222,u,F+4.035,.287,.34,limestone,15)
            if(fine)for(let j=0;j<14;j++){
               const a=tau*j/14
               R(u+.088*cos(a),F+4.035+.088*sin(a),.287,u+.327*cos(a),F+4.035+.327*sin(a),.32,.026,rough,4)
            }
            if(s>0){
               B(3.171,rise+1.473,.181,.661,.641,.166,satin)
               streetLabel(26,3.17,rise+1.496,.283,.522,.33)
            }
         }
         // A black fascia, openwork above the sign, brass-framed
         // sidelights and the warm rear wall of the brasserie.
         const h=end-main-3.206
         B(0,main-.339,-.577,5.237,1.169,1.493,bronzed)
         B(0,main+.274,-.351,5.396,.153,1.336,satin)
         B(0,main+h-.456,-.25,5.141,1.587,.387,ink)
         B(0,main+h-1.91,-.188,5.122,1.393,.397,metal)
         if(!near)return
         streetLabel(26,0,main+h-1.941,.067,1.899,.881)
         for(let i=-1;i<=1;i++){
            glowWall(i*1.671,main+2.151,-1.783,1.637,3.711,3)
            sign(40+(i===0?1:0),i*1.671,main+1.669,-1.619,1.623,2.324)
            colm(i*1.572,-.971,main+2.349,main+4.091,.021,edge)
            colm(i*1.572,-.971,main+2.248,main+2.581,.237,ceiling)
            streetLabel(18,i*1.572,main+2.421,-.721,.287,.143)
            B(i*1.618,main+.906,-.887,1.108,.093,.959,white)
            B(i*1.618,main+.604,-.888,.086,.633,.093,dark)
         }
         P(0,main+1.866,-.127,5.148,3.154,pane)
         for(let u of [-2.49,-1.291,1.312,2.494])B(u,main+2.923,.048,.081,5.36,.119,satin)
         for(let v of [.381,3.317,h-2.503,h-1.208,h+.08])B(0,main+v,.128,5.055,.087,.153,satin)
         if(fine)for(let j=-5;j<=5;j++){
            const u=j*.45
            for(let s of S)R(u-.219,main+h-.533+s*.432,.156,u+.217,main+h-.533-s*.432,.156,.024,satin,4)
         }
      })
   }
   function southFront(){
      // 41st Street is about 1.7 m higher at the curb. Follow the
      // stepped back lot and give each threshold its own surveyed grade.
      function bay(u,v,type){
         const w=v-u,x=(u+v)*.5,z=type===0?149.598:150.762,y=grade(x,z)+.024
         const cafe=type===2,lobby=type===3,loading=type===4,H=end-y
         const lintel=lobby?4.712:loading?4.403:3.895,r=w*.5
         G(x,y,z,0,()=>{
            B(0,lintel+.669,-.352,w-.041,1.544,.747,pale)
            B(0,lintel+.143,.077,w-.057,.204,.422,limestone)
            B(0,H-.153,.075,w-.021,.326,.501,trim)
            B(0,H-1.315,-.529,w-.032,2.383,.849,pale)
            const p=loading?.936:.462
            for(let s of S){
               B(s*(r-p*.5),H*.5-.213,-.135,p,H+.589,.435,pale)
               B(s*(r-p*.5),.331,-.036,p+.025,1.495,.296,tile)
            }
            const N=max(2,round(w/1.813)),W=(w-.537)/N
            for(let j=0;j<N;j++){
               const t=(j+.5-N*.5)*W
               B(t,H-1.516,-.009,W*.707,2.058,.279,dark)
               if(!near)continue
               P(t,H-1.528,.139,W*.63,1.952,pane)
               B(t,H-1.417,.179,W*.686,.063,.112,bronzed)
               B(t,H-2.616,.113,W*.807,.139,.356,limestone)
            }
            B(0,H-2.882,-.358,w-.078,.835,.671,pale)
            const L=w-2*p
            B(0,-.287,-1.385,w,.536,3.016,tile)
            B(0,lintel*.5,-2.64,w,lintel+.747,.312,metal)
            B(0,lintel+.022,-1.124,w-.107,.244,2.286,rough)
            if(!near){
               B(0,lintel*.456,-.236,L,lintel+.52,.27,loading?granite:glass)
               return
            }
            if(loading){
               B(0,lintel*.461,-.369,L,lintel+.39,.215,rough)
               for(let j=0;j<21;j++)B(0,.154+j*.196,-.229,L-.021,.168,.086,slates)
               B(0,.063,-.103,L,.117,.472,dark)
               for(let s of S){
                  const t=s*(r-.534)
                  B(t,1.167,.156,.279,.994,.226,bronzed)
                  for(let j=0;j<3;j++)B(t,1.409-.18*j,.283,.15,.126,.06,j===1?gold:0x793438)
               }
               return
            }
            if(lobby){
               B(0,lintel+.154,.661,w-.426,.186,1.897,metal)
               B(0,lintel+.319,1.573,w-.413,.462,.153,dark)
               streetLabel(19,0,lintel+.325,1.679,w-.643,.397)
               for(let j=-2;j<=2;j++)glowWall(j*1.066,lintel+.042,1.382,.189,.192,1,0,half)
            }
            const A=Math.max(2,round(L/1.743)),Q=L/A
            for(let j=0;j<A;j++){
               const x=(j+.5-A*.5)*Q
               glowWall(x,lintel*.499,-2.469,Q,lintel+.036,cafe?3:lobby?1:0)
               glowWall(x,.018,-1.34,Q,2.124,5,0,-half)
               if(cafe){
                  sign(40+j%2,x,1.693,-2.223,Q-.116,2.87)
                  B(x,.86,-1.333,.788,.083,.777,white)
                  B(x,.475,-1.339,.104,.765,.11,dark)
                  colm(x,-1.101,2.199,lintel-.06,.027,dark)
                  colm(x,-1.101,2.039,2.286,.146,ceiling)
                  streetLabel(18,x,2.142,-.949,.157,.204)
               }else{
                  B(x,1.312,-1.936,Q-.244,2.623,.124,lobby?bronzed:granite)
                  B(x,1.629,-1.822,Q*.56,.648,.087,lobby?clay:metal)
                  if(lobby)glowWall(x,1.635,-1.763,Q*.419,.513,1)
               }
               B(x-Q*.5,lintel*.484,-.061,.085,lintel,.127,bronzed)
               P(x,lintel*.48,-.131,Q-.042,lintel-.035,pane)
               if(!lobby&&type!==0)B(x,.313,-.026,Q,.813,.256,tile)
               else{
                  B(x,1.372,.061,.092,2.591,.062,satin)
                  B(x+.127,1.321,.103,.044,.787,.092,satin)
               }
            }
            B(0,2.715,.017,L,.114,.226,metal)
            B(0,lintel-.181,-.036,L,.129,.235,bronzed)
            if(cafe)streetLabel(27,0,2.93,-1.896,.677,.508)
         })
      }
      phases(function east41(){
         bay(-107.328,-101.821,0)
         bay(-101.821,-94.952,1)
         bay(-94.952,-87.197,1)
      },function dining41(){
         bay(-87.197,-80.951,2)
         bay(-80.951,-74.419,2)
         bay(-74.419,-68.703,2)
      },function freight41(){
         bay(-68.703,-61.535,3)
         bay(-61.535,-52.808,4)
      })
   }
   G(lincolnX,f,lincolnZ,PI,()=>{
      phases(carved,vestibule)
      if(near)phases(drums)
      phases(function blueBottle(){windows(22,-10.923,-6.253,1,0)},
         function chase(){windows(23,6.253,17.61,2,1)},
         function brokerage(){windows(24,17.61,31.876,3,1)},
         function firstRepublic(){windows(25,31.876,38.312,1,0)})
   })
   phases(planting,madisonArcade,southFront)
 }
 function east(){
   phases(function northAtFifth(){
   building(1035346,[-248.6,60.084,.00154],12.695,14.753,0,sand,[])
   building(1035347,[-229.92,60.042,0],24.455,9.134,4,cream,[],[[-232.306,4.165,PI,29.269,[]]])
   },function madison330(){
   building(1035348,[-192.823,60.567,0],49.978,9.411,4,silver,[])
   },function narrowShops(){
   building(1035341,[-241.52,91.259,PI],7.153,13.299,1,sand,[])
   building(1035340,[-234.565,91.259,PI],6.626,9.687,0,cream,[])
   },function fiftyEast(){
   building(1035336,[-121.342,90.713,PI],38.689,5.981,3,0x927c69,[])
   },function lincoln(){
   building(1035335,[-77.373,90.722,PI],49.215,10.327,1,sand,[],[[-143.071,128.242,-half,14.901],[-77.316,150.759,0,49.037],[-104.575,149.598,0,5.507]])
   },parkArcade)
 }
 function parkArcade(){
   const base=grade(-36,91)
   function tower(){
      // East 41st to 42nd spans nineteen double bays. Separate the
      // uninterrupted podium glass, two-storey loggias and rooftop
      // service floors from the recessed pairs on the upper stories.
      const w=-52.782,e=-21.056,n=90.804,s=150.8,step=(s-n)/19,
         a=n+step*3,b=s-step*3,m=11.698,p=4.052,c=m+p*2,d=m+p*19,
         f=m+p*21,h=m+p*24,top=110.499
      const paint=far?granite:k.finish('granite')
      function paneStrip(x,z,X,Z,y,Y,cols,rows,span=.357,id=-1){
         face([x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],panel,cols,rows,id,span,.176)
      }
      function parapet(){
         // Exact archive offsets, including the narrow southwest tab.
         const roof=[[-52.721,106.602],[-52.721,142.594],[-43.918,142.594],
            [-43.918,135.216],[-37.013,135.216],[-37.013,106.602]]
         for(let [ring,y,Y]of [[roof,top,114.176],[rect(-52.698,106.638,15.674,28.538),114.176,124.943]]){
            cap(ring,Y)
            for(let i=0;i<ring.length;i++){
               const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length]
               wall(x,y,z,X,Y,Z,paint)
            }
         }
         if(!near)return
         for(let j=0;j<5;j++){
            const z=109.811+j*5.61
            B(-36.968,119.368,z,.231,4.319,4.517,metal)
            for(let i=0;i<8;i++)B(-36.811,117.432+i*.532,z,.184,.242,4.605,rough)
         }
         B(-44.845,124.829,120.87,15.923,.239,28.71,dull)
      }
      function roofWalk(){
         const x=(w+e)*.5,z=(s+n)*.5,H=top+.417
         for(let r of S){
            B(x,H,z+r*29.884,e-w,.911,.257,paint)
            B(x+r*15.736,H,z,.253,.914,s-n,paint)
            if(!near)continue
            B(x,top+.887,z+r*29.884,e-w,.132,.349,silver)
            B(x+r*15.736,top+.886,z,.341,.105,s-n,silver)
            for(let i of [1.818,2.413]){
               if(r>0)B(e-i,top+.091,z,.061,.174,56.619,gun)
               B(x,top+.09,z+r*(30-i),27.692,.177,.069,gun)
            }
         }
         if(!near)return
         // Seams in the roof membrane and an access walk outside the
         // mechanical screen. Keep below the surveyed penthouse crest.
         B(-35.311,top+.052,120.921,2.711,.104,43.306,rough)
         B(-44.446,top+.047,103.221,15.54,.101,2.482,paint)
         for(let i=0;i<21;i++)B(-35.309,top+.115,100.892+i*1.964,2.711,.037,.026,dull)
         for(let i=0;i<18;i++)B(x,top+.019,94.137+3.166*i,e-w-.471,.051,.033,taupe)
      }
      function sides(){
         paneStrip(w,n,w,s,m,h,19,24)
         paneStrip(w,s,e,s,m,h,10,24,.438)
         paneStrip(e,s,e,n,m,c,19,2,.394,3)
         paneStrip(e,s,e,n,c,d,19,17)
         paneStrip(e,n,w,n,c,d,10,17,.416)
         paneStrip(e,s,e,b,d,f,3,2)
         paneStrip(e,a,e,n,d,f,3,2)
         paneStrip(e,s,e,n,f,h,19,3)
         paneStrip(e,n,w,n,f,h,10,3,.416)
         const ring=rect(w,n,e-w,s-n)
         for(let i=0;i<4;i++){
            const [x,z]=ring[i],[X,Z]=ring[(i+1)%4]
            wall(x,h,z,X,top,Z,paint)
         }
         cap(ring,top)
         if(!near)return
         for(let j=0;j<=19;j++){
            const z=n+step*j,full=j<=3||j>=16
            B(e+.024,(m+(full?h:d))*.5,z,.296,(full?h:d)-m,.429,paint)
            if(!full)B(e+.048,(f+h)*.5,z,.268,h-f,.421,paint)
            if(j<19)B(e+.126,m-.37,z+step*.5,.185,.113,step-.021,rough)
         }
         for(let y of [c,d,f,h])B(e+.176,y,120.802,.132,.238,59.989,paint)
      }
      function topLoggia(){
         for(let [x,z,X,Z,N]of [[e,n,w,n,4],[e,b,e,a,5]]){
            edge([x,z],[X,Z],()=>{
               const D=hypot(X-x,Z-z),y=(d+f)*.5,t=f-d
               B(0,d+.217,-2.518,D,.502,5.287,paint)
               B(0,f-.214,-2.531,D,.474,5.214,paint)
               B(0,y,-4.985,D,t,.314,rough)
               paneStrip(-D*.5,-4.802,D*.5,-4.802,d+.448,f-.419,N*3,2,.477,7)
               for(let sign of S)B(sign*(D*.5-.465),y,-2.524,.944,t,5.313,paint)
               for(let j=1;j<N;j++)B(D*(j/N-.5),y,-.316,.625,t,.967,paint)
               if(!near)return
               B(0,d+1.338,-.066,D,.104,.082,metal)
               P(0,d+.953,-.119,D,.923,pane)
            })
         }
      }
      function northLoggia(){
         // The renovated 5th/6th floor window ribbons terminate at a
         // planted corner terrace on the west end, above the subway.
         const x=-45.367,u=e-.769
         for(let j=0;j<2;j++){
            const y=m+p*j
            wall(u,y,n,x,y+.815,n,paint)
            paneStrip(u,n,x,n,y+.815,y+3.249,10,1,.477,9)
            wall(u,y+3.249,n,x,y+p,n,paint)
            for(let v of [.819,3.248])B((x+u)*.5,y+v,n-.031,u-x,.158,.182,metal)
         }
         wall(e,m,n,u,c,n,paint)
         B(w+.393,(m+c)*.5,n+2.978,.778,c-m,5.926,paint)
         B(x-.226,(m+c)*.5,n+2.913,.463,c-m,5.878,paint)
         B((w+x)*.5,c-.218,n+2.917,x-w,.46,5.91,paint)
         B((w+x)*.5,m+.146,n+2.913,x-w,.322,5.882,paint)
         paneStrip(x,n+5.738,w,n+5.738,m,c,3,2,.461,7)
         B(-49.101,m+.543,n+.493,6.484,.484,.747,rough)
         if(!near)return
         for(let j=1;j<10;j++)B(x+(u-x)*j/10,(m+c)*.5,n-.073,.064,c-m,.212,metal)
         B(-48.986,m+1.426,n+.792,6.39,.062,.079,silver)
         P(-48.967,m+.958,n+.806,6.248,.785,pane,PI)
         glowWall(-48.972,c-.478,n+2.818,5.979,.417,1,0,half)
      }
      G(0,base,0,0,()=>{
         if(far){
            tier(rect(w,n,e-w,s-n),-3,top,3,granite,false,3.167,27)
            parapet()
            return
         }
         phases(sides,parapet,roofWalk,topLoggia,northLoggia)
      })
   }
   if(far)return tower()
   const W=hallW,D=hallD,F=hallF,H=base+11.497-F,upper=terrace120-F,
      tile=k.finish('granite'),brass=k.finish('brass'),slate=k.finish('bluestone'),
      rough=0x736862,trim=0xddcaaa,taupe=0x968c85,linen=0xf3e7d1,leaf=0x355f41,dull=0x6b5c50,
      warm=0x9f8567,tan=0xbcab93,metal=0x453e3b,steel=0xb7b8af,gilt=0xb28c57
   function slab(x,z,w,d,y,h,m){B(x,y-h*.5,z,w,h,d,m)}
   function upperSteps(){
      const start=first120,d=stair120,r=riser120,U=W-start-6*d
      for(let j=0;j<7;j++){
         const x=start+j*d,w=j===6?U:d
         slab(x+w*.5,26.388,w,10.657,r*(j+1),r*(j+1)+.194,stone)
         if(near){
            B(x+.043,r*(j+1)-.021,26.38,.077,.048,10.598,trim)
            B(x+.017,r*(j+1)-.087,26.38,.02,.041,10.621,dull)
         }
      }
      for(let z of [21.213,25.879,29.451]){
         for(let i of (near?[0,3,6]:[0,6]))colm(start+.081+d*i,z,r*(i+.613),1.048+r*i,.039,brass,6)
         R(start-.102,.979,z,start+d*6.608,1.939,z,.048,brass,7)
         if(!near)continue
         R(start-.102,.63,z,start+d*6.608,1.59,z,.027,gilt,5)
      }
      B(11.356,1.227,21.112,6.647,.841,.313,tile)
      B(11.361,1.621,21.108,6.65,.088,.369,tan)
      B(11.331,1.156,30.599,6.516,.64,2.124,tile)
      B(11.329,1.488,30.601,6.514,.062,2.108,warm)
   }
   function island(){
      // Each course has a continuous nosing around both curved ends.
      const xc=7.677,a=6.868,b=17.157
      for(let j=0;j<3;j++){
         const r=step120[j],y=rise120*j,Y=y+rise120
         const n=near?12:6
         let pts=[[W,a-r],[xc,a-r]]
         for(let i=1;i<=n;i++){
            const t=i*half/n
            pts.push([xc-r*sin(t),a-r*cos(t)])
         }
         for(let i=0;i<=n;i++){
            const t=i*half/n
            pts.push([xc-r*cos(t),b+r*sin(t)])
         }
         pts.push([W,b+r])
         cap(pts,Y,stone)
         for(let i=0;i<pts.length-1;i++){
            const [x,z]=pts[i],[u,v]=pts[i+1]
            wall(x,y,z,u,Y,v,rough)
            if(!near)continue
            const d=(v-z)/hypot(v-z,x-u)*.012,e=(x-u)/hypot(v-z,x-u)*.012
            wall(x-d,Y-.044,z-e,u-d,Y,v-e,trim)
         }
      }
      for(let z of [10.179,14.669]){
         for(let j of [0,2])colm(5.493+j*.556,z,.127+.156*j,1.118+.186*j,.036,brass)
         R(5.151,1.017,z,6.838,1.592,z,.039,brass)
      }
   }
   function levels(){
      slab(W*.5,D*.5,W,D,0,.433,stone)
      if(near){
         for(let j=1;j<11;j++)B(j*W/11,.002,D*.5,.009,.003,D-.049,taupe)
         for(let j=1;j<24;j++)B(W*.5,.002,j*D/24,W-.016,.004,.009,taupe)
      }
      const x=-38.777-hallX,u=-34.687-hallX,z=95.964-hallZ,y=18.864-F
      face([x,y,z],[x,0,0],[u,0,0],[u,y,z],tile,4.09,-z)
      wall(x,y-.166,z,x,0,0,tile)
      wall(u,y-.172,0,u,0,z,tile)
      B(3.723,.006,.028,3.474,.016,.179,steel)
      const n=123.645-hallZ
      for(let i=0;i<=8;i++){
         const w=i?.32975:.438,x=i?W+.438+(i-1)*w:W,y=upper-drop120*i
         slab(x+w*.5,n,w,3.851,y,i?.383:1.713,tile)
         if(near){
            B(x+w-.036,y-.021,n,.061,.052,3.818,tan)
            B(x+w-.021,y-.112,n,.028,.039,3.829,dull)
         }
      }
      for(let s of S){
         const z=n+1.868*s
         B(W+1.511,.416,z,3.206,2.853,.237,tile)
         B(W+1.522,1.823,z,3.263,.132,.31,tan)
         R(W+.29,1.916,z-.145*s,W+3.071,.445,z-.145*s,.047,brass)
      }
   }
   function daylight(){
      // Bronze edging, anodized fins and closely paired glazing bars.
      // The tall opening on 42nd frames the south face of the terminal.
      B(W*.748,H*.5+1.418,0,W*.513,H-2.881,.493,tile)
      for(let j=0;j<3;j++)B(7.483+j*2.254,H*.5+1.536,.264,.021,H-3.043,.029,dull)
      B(W*.5,H-.638,.036,W,1.327,.437,tile)
      B(W*.5,3.144,0,W,.369,.385,steel)
      P(3.724,(H+2.072)*.5,-.073,7.132,H-4.474,pane,PI)
      for(let x of [.126,3.719,7.343]){
         B(x,H*.5+1.542,.033,.158,H-3.033,.312,steel)
         if(near)B(x,H*.5+1.53,.201,.036,H-3.061,.079,linen)
      }
      for(let j=1;j<4;j++)B(3.74,3.209+(H-4.424)*j/4,.046,7.182,.086,.221,steel)
      for(let [x,u]of [[.031,2.126],[5.366,7.321],[7.363,10.767],[10.798,14.714]]){
         P((x+u)*.5,1.474,-.033,u-x,3.015,pane,PI)
         B(x,1.519,.022,.117,3.103,.229,steel)
         B(u,1.521,.017,.101,3.101,.221,steel)
      }
      for(let s of S){
         const x=3.746+s*1.531
         B(x,1.468,.285,.122,2.975,.768,steel)
         P(x,1.488,.803,1.16,2.822,pane,-s*half)
         B(x,1.478,1.343,.107,2.913,.091,steel)
         B(x,1.214,.804,.097,.079,1.094,steel)
         B(x-.062*s,1.093,1.132,.058,.658,.037,metal)
      }
      B(3.752,2.931,.113,3.49,.228,1.596,steel)
      streetLabel(29,3.713,3.389,.269,.621,.279)
      streetLabel(28,3.73,3.219,-.256,3.169,.319,PI)
      B(W,(H+4.191)*.5,24.979,.482,H-4.191,7.889,tile)
      for(let s of S)B(W,1.783,24.979+2.817*s,.527,5.677,2.243,tile)
      for(let [a,b]of [[.002,10.452],[10.452,21.096],[28.961,D]]){
         const n=b-a>6?4:2,v=(b-a)/n
         let h0=a>28?1.439:.759
         B(W,h0*.5-.357,(a+b)*.5,.681,h0+.878,b-a,tile)
         for(let j=0;j<n;j++){
            const z=a+v*j
            B(W,H*.5,z,.383,H,.124,steel)
            P(W+.085,(H+h0)*.5,z+v*.5,v-.041,H-h0,pane,half)
            if(near){
               B(W-.199,H*.5,z,.067,H,.148,linen)
               B(W+.237,H*.5,z,.086,H,.068,metal)
               if(j&1)B(W+.331,H*.5,z+.164,.286,H,.133,steel)
            }
         }
         for(let j=0;j<5;j++)B(W,h0+(H-h0)*j/5,(a+b)*.5,.23,.097,b-a,steel)
      }
      G(W,upper,24.979,half,()=>{
         B(0,3.083,.114,4.873,.434,.771,steel)
         for(let s of S){
            B(s*1.633,1.439,-.184,.213,2.977,1.379,steel)
            P(s*1.637,1.383,-.883,1.113,2.826,pane,s*half)
            B(s*1.636,1.381,-1.421,.074,2.783,.082,steel)
            B(s*1.639,1.165,-.891,.087,.063,1.076,metal)
         }
         streetLabel(28,0,3.067,.542,3.631,.392)
         streetLabel(29,0,3.501,-.383,.648,.277,PI)
      })
   }
   function walls120(){
      const h=H-.092
      B(-.169,h*.5,D*.5,.347,h+.073,D,tile)
      B(W*.5,1.563,D,W,4.216,.372,tile)
      B(W*.5,6.931,D+2.989,W,9.781,.487,pale)
      P(W*.5,7.287,D-.058,W,7.651,pane,PI)
      for(let j=0;j<6;j++){
         const x=W*(j+.5)/6
         B(x,4.934,D+2.661,W/6-.194,2.548,.137,warm)
         if(near)glowWall(x,7.379,D+2.63,W/6-.191,5.909,j&1?3:0,PI)
         B(j*W/6,7.346,D-.108,.123,7.668,.309,steel)
         B(x,7.064,D-.112,W/6,.127,.204,steel)
      }
      for(let i=0;i<4;i++){
         const z=D*(i+.5)/4
         B(.062,4.076,z,.133,7.937,D/4-.071,stone)
         B(.217,1.091,z,.212,2.132,D/4-.11,tile)
         B(.147,9.616,z,.305,2.521,D/4-.143,pale)
         if(i===0)continue
         B(.284,2.52,z,.137,3.682,5.543,metal)
         for(let j=-1;j<=1;j++)B(.472,2.491,z+1.219*j,.149,3.552,.083,steel)
         if(!near)continue
         glowWall(.399,2.558,z,5.144,3.317,i===2?0:3,half)
         P(.456,2.418,z,5.357,3.518,pane,half)
         B(.49,4.209,z,.222,.107,5.385,metal)
         B(.534,.829,z,.341,.136,5.527,tan)
         for(let j=-2;j<2;j++){
            const v=z+1.22*(j+.5)
            B(.421,3.848,v,.037,.638,1.166,tan)
            for(let m=0;m<4;m++)B(.441,3.544+.161*m,v,.021,.021,1.152,dull)
            if(j!==-1&&i!==2)continue
            B(.435,1.228,v,.028,.653,.787,wood)
            B(.441,1.573,v,.027,.062,.854,taupe)
            for(let m=0;m<4;m++){
               const h=.311+(m*23+j*43+i*79+181)%9*.028
               B(.431,1.598+h*.5,v-.264+m*.173,.038,h,.133,[tan,metal,leaf,dull][(m+i)%4])
            }
         }
      }
      for(let z of [1.071,10.466,21.056,30.988]){
         colm(W-.375,z,-.037,H,.518,stone,near?14:7)
         colm(.261,z,-.037,H,.406,pale,near?14:7)
         B(W*.5,H-.341,z,W,.744,.672,pale)
      }
      if(!near)return
      for(let j=0;j<6;j++){
         const x=1.229+j*2.469
         B(x,H-.464,.339,.393,.129,.293,linen)
         glowWall(x,H-.951,.307,2.467,.696,0)
      }
   }
   function lightGrid(){
      slab(W*.5,D*.5,W,D,H+.291,.291,linen)
      for(let j=1;j<6;j++)B(j*W/6,H-.013,D*.5,.039,.04,D,metal)
      for(let i=0;i<=12;i++){
         const z=D*i/12
         B(W*.5,H-.012,z,W,.044,.029,metal)
         if(!near||i===12)continue
         for(let j=0;j<5;j++){
            const x=(j+.5)*W/5,d=z+D/24
            B(x,H-.061,d,.318,.093,.318,silver)
            glowWall(x,H-.111,d,.291,.288,1,0,half)
         }
      }
   }
   function arcade120(){
      // Square granite piers, dark soffit grille and recessed strips.
      slab(-36.91,120.764,31.737,60.027,base+11.756,.251,tile)
      for(const [x,z]of piers120){
         const y=grade(x,z),h=base+11.733-y
         B(x,y+h*.5-.182,z,1.069,h+.377,1.15,tile)
         B(x,y+.089,z,1.115,.518,1.196,granite)
         if(near)for(let i=1;i<6;i++)B(x,y+h*i/6,z,1.077,.024,1.161,metal)
      }
      B(-52.505,base+9.804,114.016,.726,3.754,38.962,tile)
      B(-21.439,base+9.804,122.663,.726,3.754,56.234,tile)
      B(-23.264,base+9.799,150.144,4.441,3.777,1.275,tile)
      B(-23.254,base+7.889,150.153,4.47,.131,1.341,rough)
      B(-36.964,base+9.754,91.487,31.417,3.731,1.32,tile)
      B(-36.964,base+7.897,91.449,31.521,.255,1.509,rough)
      B(-37.013,base+11.343,90.86,31.557,.116,.187,metal)
      slab(-36.903,94.8,31.633,7.61,base+7.989,.196,metal)
      slab(-23.307,124.642,4.511,52.243,base+7.988,.187,metal)
      if(!near)return
      for(let i=0;i<16;i++)B(-51.598+i*1.963,base+9.679,90.793,.036,3.201,.069,rough)
      for(let j=0;j<11;j++)B(-36.904,base+7.731,92.069+j*.591,31.26,.141,.083,dull)
      for(let i=0;i<47;i++){
         const x=-52.48+i*.677
         B(x,base+7.751,95.061,.054,.167,6.736,rough)
         if(i%4===0)glowWall(x,base+7.619,92.967,.121,.941,1,0,half)
      }
      for(let i=0;i<7;i++)B(-25.149+i*.492,base+7.758,124.528,.053,.137,51.961,dull)
      for(let j=0;j<86;j++){
         const z=98.931+j*.604
         B(-23.217,base+7.782,z,4.295,.102,.052,rough)
         if(j%5===1)glowWall(-22.738,base+7.568,z,.841,.091,1,0,half)
      }
   }
   function oldGallery(){
      // A recessed transit entrance and the old exhibition frontage
      // behind the uninterrupted north–south sight line.
      const x=-46.612,z=98.693,f=grade(x,z)+.04
      B(x,f+6.855,z+.367,12.525,9.191,.777,tile)
      B(x,f+1.222,z+.592,12.338,3.03,.811,metal)
      for(let j=0;j<5;j++){
         const u=x-4.832+j*2.414
         B(u-1.159,f+1.326,z+.063,.092,2.758,.306,steel)
         if(near)glowWall(u,f+1.327,z+.147,2.268,2.681,j<3?3:4,PI)
         P(u,f+1.388,z,2.237,2.583,pane,PI)
      }
      B(-44.107,f+2.668,z-.279,3.427,.433,.869,metal)
      sign(28,-44.106,f+2.671,z-.741,2.653,.314,PI)
      B(-44.093,f+1.089,z-.131,3.197,2.617,.253,ink)
      for(let s of S){
         const u=-44.106+s*1.502
         B(u,f+.588,z-.993,.154,1.015,1.876,steel)
         R(u,f+.124,z-.301,u,f+1.153,z-1.721,.058,dark)
      }
      if(near)for(let j=0;j<7;j++){
         const v=z-1.768+.212*j
         B(-44.116,f+.079,v,2.847,.196,.196,slate)
         B(-44.116,f+.191,v-.084,2.841,.035,.029,steel)
      }
   }
   function parkLobby(){
      // The arcade continues beside the private lobby to East 41st.
      // Keep that sight line open all the way to the corner piers.
      slab(-32.278,140.587,13.396,14.786,level41,.884,stone)
      slab(-32.179,140.635,13.104,14.916,base+11.617,3.174,tile)
      B(-32.454,base+4.074,133.831,13.86,8.937,.367,stone)
      B(-25.817,level41-.569,140.561,.483,1.389,19.993,tile)
      B(-25.606,base+4.411,130.465,.514,8.057,.416,tile)
      B(-26.192,base+5.637,149.232,1.182,12.001,3.098,tile)
      B(-39.502,base+5.777,149.723,1.038,11.656,2.085,tile)
      B(-32.412,base+10.093,149.636,13.747,2.99,2.263,tile)
      const low=level41+.085,H=base+8.524-low
      for(let i=0;i<7;i++){
         const z=130.432+i*2.471
         B(-25.59,low+.49*H,z,.317,H+.253,.137,steel)
         P(-25.629,low+H*.5,z+1.236,2.417,H,pane,half)
         for(let j=1;j<=2;j++)B(-25.556,low+H*j/3,z+1.228,.208,.092,2.462,steel)
      }
      if(!near)return
      for(let j=0;j<7;j++){
         B(-25.804,base+4.448,130.434+2.471*j,.239,8.174,.075,linen)
         B(-31.798,base+8.361,148.178+.393*j,13.281,.104,.059,rough)
      }
      B(-32.453,base+8.501,149.284,13.423,.164,2.924,metal)
      for(let j=0;j<26;j++)B(-38.797+.473*j,base+8.336,149.283,.043,.117,2.872,dull)
      for(let z of [148.101,150.552])glowWall(-32.889,base+8.294,z,12.149,.097,1,0,half)
      for(let i=0;i<4;i++){
         const x=-37.773+i*3.179
         B(x,base+4.322,134.058,3.043,8.182,.419,wood)
         glowWall(x,base+4.221,134.284,2.94,7.938,i===2?0:3)
         for(let j=0;j<8;j++)B(x-1.418+.398*j,base+4.348,134.311,.077,8.093,.102,0x8b6344)
      }
   }
   function lobbySteps(){
      function incline(a,b,l,r,f){
         const x=f(a,l),u=f(a,r),v=f(b,r),z=f(b,l)
         face([a,x,l],[a,u,r],[b,v,r],[b,z,l],stone,b-a,r-l)
         face([a,19.249,r],[b,19.249,r],[b,v,r],[a,u,r],tan,b-a,.592)
      }
      for(let i=0;i<4;i++){
         const u=-38.978+i*.63625
         incline(u,u+.63625,glass41,front41,(x,z)=>step41(x,z,true))
      }
      const a=-36.433,b=-28.971
      for(let j=0;j<3;j++){
         const z=front41-j*.438
         incline(a,b,z-.438,z,(x,v)=>step41(x,z-.211))
         if(near)R(a,step41(a,z-.211)-.021,z,b,step41(b,z-.211)-.021,z,.024,steel,4)
      }
      slab((a+b)*.5,(lip41+glass41)*.5,b-a,lip41-glass41,level41,.536,stone)
      slab(-27.864,149.333,2.214,2.753,level41,.816,tile)
      P(-28.888,level41+.547,149.502,2.398,1.077,pane,-half)
      P(-27.786,level41+.548,150.674,2.183,1.076,pane)
      for(let x of rails41){
         const y=step41(x,front41)
         B(x,y+.383,150.616,.043,.871,.048,steel)
         B(x,level41+.421,149.292,.049,.907,.043,steel)
         R(x,y+.804,150.789,x,level41+.823,149.288,.033,steel,6)
         R(x,level41+.823,149.29,x,level41+.823,148.602,.033,steel,6)
      }
      if(near)B(-32.626,level41+.007,148.599,6.627,.011,.859,metal)
   }
   function lobbyFront(){
      // Two cylindrical revolving drums, an accessible side leaf and
      // the suspended, illuminated address blade behind the glass.
      const z=147.908,y=level41,h=base+8.372-y
      P(-32.896,y+h*.5,z,12.273,h,pane)
      for(let j=0;j<7;j++){
         const x=-38.871+j*1.993
         B(x,y+h*.5,z-.076,.052,h,.284,steel)
         if(!near)continue
         P(x,y+h*.5,z-.294,.496,h,pane,half)
         for(let v of [2.935,5.227]){
            B(x,y+v,z+.013,.201,.077,.118,silver)
            B(x,y+v+.043,z+.043,.073,.151,.123,metal)
         }
      }
      for(let v of [2.935,5.227])B(-32.948,y+v,z-.138,12.091,.069,.149,steel)
      B(-29.901,y+4.863,z-.094,1.109,4.397,.104,0x1c242a)
      B(-29.897,y+6.874,z-.083,1.151,.081,.132,steel)
      for(let j=0;j<3;j++)streetLabel(30+j,-29.898,y+6.019-j*1.144,z-.021,1.039,1.119)
      if(!near)return
      for(let x of [-34.985,-32.822]){
         const t=z-.921
         colm(x,t,y+.012,y+.074,.951,metal,14)
         colm(x,t,y+2.684,y+2.789,.968,steel,14)
         colm(x,t,y+.037,y+2.744,.043,metal,6)
         for(let i=0;i<4;i++){
            const a=i*half+.572,u=x+.882*cos(a),v=t+.882*sin(a)
            B(u,y+1.394,v,.052,2.63,.053,metal)
            R(x,y+1.173,t,u,y+1.173,v,.026,metal,5)
            P((x+u)*.5,y+1.388,(t+v)*.5,.862,2.552,pane,-a)
         }
         for(let d of S){
            const u=x+d*.677
            B(u,y+1.413,t+.697,.061,2.663,.07,steel)
            for(let j=-1;j<2;j++){
               const a=d*half+j*.616
               P(x+.928*sin(a),y+1.414,t+.928*cos(a),.571,2.62,pane,a)
            }
         }
      }
      for(let x of [-38.186,-36.646,-35.955,-33.887,-31.851,-30.714]){
         B(x,y+1.408,z+.051,.068,2.779,.09,metal)
         B(x,y+2.756,z-.171,.211,.147,.638,steel)
      }
      B(-37.279,y+1.329,z+.161,.041,1.643,.067,steel)
   }
   function reception(){
      const y=level41,h=base+8.387
      for(let j=0;j<9;j++){
         const z=134.966+j*1.494
         B(-32.302,h-.064,z,11.763,.137,.154,linen)
         glowWall(-32.304,h-.165,z,10.61,.094,1,0,half)
      }
      B(-38.861,y+3.172,140.122,.269,6.95,13.113,stone)
      for(let j=0;j<3;j++)glowWall(-38.711,y+3.76,136.395+j*3.234,3.105,4.822,0,half)
      B(-32.651,y+.503,138.576,6.117,1.062,1.138,wood)
      B(-32.674,y+1.109,138.584,6.213,.137,1.297,stone)
      for(let j=0;j<33;j++)B(-35.601+.186*j,y+.562,139.126,.073,.941,.119,tan)
      for(let x of [-34.283,-31.126]){
         B(x,y+1.302,138.441,.117,.341,.103,metal)
         B(x,y+1.429,138.582,.834,.432,.084,iron)
         B(x,y+1.432,138.629,.767,.387,.037,0x1e292d)
      }
      for(let j=0;j<4;j++){
         const z=139.674+j*1.149
         B(-37.141,y+.497,z,1.803,.994,.272,linen)
         B(-37.145,y+1.012,z,1.812,.048,.231,metal)
         B(-36.816,y+1.068,z,.181,.071,.176,0x678f72)
      }
      for(let j=0;j<2;j++){
         const z=137.093+j*5.481
         B(-26.265,y+.269,z,1.019,.376,4.946,dull)
         B(-26.683,y+.423,z,.994,.274,4.974,tan)
         B(-26.173,y+.723,z,.287,.64,4.924,warm)
         colm(-27.778,z,y,y+.563,.047,steel,6)
         colm(-27.778,z,y+.522,y+.614,.467,linen,12)
      }
   }
   function south120(){
      // The service shutters and the banks of ventilation grilles
      // occupy the western end of the block beside the lobby.
      B(-45.924,base+5.483,141.073,13.737,12.286,17.494,tile)
      for(let j=0;j<2;j++){
         const x=-49.431+j*6.52,z=150.55,y=grade(x,z)
         G(x,y,z,0,()=>{
            B(0,5.19,-.376,6.516,11.817,.744,tile)
            B(0,2.056,.087,5.041,4.351,.143,iron)
            for(let s of S)B(s*2.894,4.7,.124,.726,10.803,.197,tile)
            for(let h of [5.573,8.353]){
               B(0,h,.112,5.074,2.058,.148,dark)
               if(near)for(let i=0;i<14;i++)B(0,h-.885+i*.138,.203,4.961,.053,.049,iron)
            }
            if(!near)return
            for(let i=0;i<20;i++)B(0,.053+i*.211,.184,4.923,.173,.052,gun)
            for(let s of S)colm(s*2.602,.481,-.076,.918,.075,steel,7)
         })
      }
   }
   function seating(row){
      for(let [x,z,a]of table120.slice(row,row+4)){
         const y=space120(x,z)-F
         if(!near){
            B(x,y+.736,z,.724,.077,.724,metal)
            B(x,y+.357,z,.105,.732,.109,iron)
            continue
         }
         colm(x,z,y+.709,y+.778,.456,metal,14)
         colm(x,z,y+.027,y+.728,.057,iron,6)
         colm(x,z,y-.008,y+.051,.264,gun,10)
         if(fine&&a>.411){
            colm(x+.128,z,y+.775,y+.894,.045,linen,7)
            colm(x+.128,z,y+.881,y+.902,.051,metal,7)
            B(x-.102,y+.791,z-.085,.184,.023,.129,a>.7?leaf:linen,.378)
         }
         for(let s of S){
            const t=a+(s>0?0:PI),u=x+.727*sin(t),v=z+.727*cos(t)
            G(u,y,v,t,()=>{
               const c=a>1?0x65544b:a<.5?0x4b4c46:0x363835
               B(0,.445,0,.491,.042,.443,c)
               B(0,.641,.227,.473,.391,.043,c,0,-.13)
               B(0,.828,.254,.432,.059,.055,c)
               for(let d of S){
                  const p=d*.203
                  R(p,.408,-.147,p,.027,-.218,.014,iron,5)
                  R(p,.406,.124,p,.028,.247,.014,iron,5)
                  R(p,.028,.233,p,.028,-.212,.015,metal,5)
               }
            })
         }
      }
   }
   function benches120(){
      for(let [x,z,w,d,y]of [[14.309,2.761,.748,3.474,0],[14.311,10.467,.806,8.999,rise120*3],
         [14.309,17.011,.733,3.371,rise120*3],[.41,19.539,.735,6.497,0],[10.784,.391,4.453,.724,0]]){
         B(x,y+.283,z,w*.738,.422,d*.866,tile)
         B(x,y+.472,z,w,.136,d,tan)
         if(!near)continue
         if(d>w)for(let j=0;j<7;j++)B(x+(j-3)*.089,y+.552,z,.075,.055,d-.092,0xbd9568)
         else for(let j=0;j<7;j++)B(x,y+.552,z+(j-3)*.09,w-.094,.055,.073,0xac8256)
      }
      B(2.449,.563,30.007,4.013,1.126,2.467,wood)
      B(2.451,1.134,29.958,4.127,.115,2.661,stone)
      B(2.419,2.974,29.959,4.384,.209,2.734,metal)
      if(!near)return
      glowWall(2.461,2.837,29.923,3.961,2.304,0,0,half)
      for(let i=0;i<24;i++)B(.569+i*.166,.579,28.771,.065,1.023,.082,tan)
      for(let i=0;i<3;i++)sign(40+i%2,1.114+1.356*i,1.852,30.963,1.309,1.946,PI)
      for(let s of S)colm(2.45+s*1.89,28.886,1.188,2.926,.038,brass,6)
      B(3.421,1.529,29.072,.912,.731,.446,silver)
      for(let j=0;j<4;j++)colm(3.151+j*.148,28.989,1.883,2.011,.052,linen,7)
      B(1.48,1.478,29.173,.692,.484,.181,iron)
      glowWall(1.475,1.496,29.059,.612,.403,4,PI)
      B(.397,5.618,23.281,.311,3.371,5.566,metal)
      for(let i=0;i<22;i++){
         const y=4.036+.151*i,z=23.281+1.153*sin(.34*i)
         B(.609,y,z,.201,.141,2.967,i%6<2?0x58a98a:i%6===2?0x7fbcaf:0x315882)
      }
   }
   function greenery(){
      const garden=near?window.CityBotanical?.(k,{seed:11221,name:'120 Park · pedestrian atrium'}):null
      let j=0
      for(let [x,z]of garden120){
         const y=space120(x,z)-F
         colm(x,z,y,y+.57,.459,tan,near?14:7)
         colm(x,z,y+.521,y+.663,.526,stone,near?14:7)
         if(!near)continue
         colm(x,z,y+.632,y+.681,.451,dull,12)
         garden?.add('perennial',x,y+.636,z,.981,.426)
         if(j++>1){
            garden?.add('perennial',x,y+.667,z,1.293,1.217,0xf8f6d9)
            continue
         }
         // Each fork meets an airborne spray. Only the low perennial
         // has a base of soil, confined to the lip of each planter.
         const U=x+.131*sin(j*3.88),V=z-.137*cos(j*3.88)
         R(x,y+.669,z,U,y+2.248,V,.087,wood,8)
         R(U,y+2.223,V,x,y+3.321,z,.061,dull,6)
         for(let i=0;i<5;i++){
            const a=i*2.397+j*3,c=cos(a),d=sin(a),h=y+2.506+i*.193
            const u=U+c*.431,v=V+d*.421,x1=x+c*.992,z1=z+d*.976
            R(U,y+1.617+.136*i,V,u,h-.344,v,.043,dull,6)
            R(u,h-.348,v,x1,h,z1,.031,wood,5)
            garden?.add('lilac',x1,h,z1,1.846,1.731,0xe2edd4,{yaw:a})
         }
         garden?.add('lilac',x,y+3.302,z,2.434,2.179,0xedfbe5,{yaw:j})
      }
      // The same planter batch supplies the loggia above 42nd.
      for(let j=0;j<7;j++)garden?.add('perennial',-51.839+j*.921-hallX,base+12.459-F,91.273-hallZ,1.173,j%2?.693:.951)
      garden?.flush()
   }
   function contacts(){
      // One soft, vertex-shaded contact batch for all the small legs,
      // planter bases, benches and the two landings.
      const p=[],c=[],idx=[]
      function shadow(x,z,y,w,d,a){
         const o=p.length/3
         p.push(x,y+.009,z);c.push(.018,.013,.009,a)
         for(let j=0;j<12;j++){
            const t=tau*j/12
            p.push(x+w*cos(t),y+.009,z+d*sin(t));c.push(.021,.017,.014,0)
            idx.push(o,o+1+(j+1)%12,o+1+j)
         }
      }
      for(let [x,z,t]of table120){
         const y=space120(x,z)-F
         shadow(x,z,y,.749,.766,.399)
         for(let s of S)shadow(x+s*.741*sin(t),z+s*.741*cos(t),y,.483,.438,.371)
      }
      for(let [x,z]of garden120)shadow(x,z,space120(x,z)-F,.871,.819,.672)
      for(let i=0;i<5;i++){
         shadow(1.161,17.076+i*1.304,0,.737,1.821,.261)
         shadow(W-.651,7.063+i*2.269,3*rise120,.861,2.469,.342)
         shadow(first120-.077,22.257+i*1.531,0,.639,2.084,.257)
         shadow(5.183,7.388+i*2.281,0,.612,2.097,.242)
      }
      shadow(2.457,28.692,0,4.132,1.812,.364)
      // The ceiling strip spills down the north reveal. Reflected
      // warmth reaches the lower aisle and the raised window tables.
      function pool(x,y,z,w,h,s,side=0){
         const o=p.length/3
         p.push(x,y,z);c.push(.937,.567,.269,s)
         for(let j=0;j<16;j++){
            const t=tau*j/16,u=w*cos(t),v=h*sin(t)
            if(side===1)p.push(x+u,y+v,z)
            else if(side===2)p.push(x,y+v,z-u)
            else p.push(x+u,y,z-v)
            c.push(.717,.371,.193,0)
            idx.push(o,o+1+j,o+1+(j+1)%16)
         }
      }
      for(let i=0;i<4;i++){
         pool(3.518,.008,4.355+i*6.923,3.446,i?5.581:4.241,.119)
         pool(8.362+i*1.83,H-2.336,.266,.886,2.837,.426,1)
      }
      for(let j=0;j<3;j++)pool(.147,5.391,4.842+j*6.237,3.417,2.24,.184,2)
      for(let j=0;j<2;j++)pool(10.793,3*rise120+.01,8.766+j*6.285,3.917,3.714,.178)
      pool(4.017,.011,28.334,3.96,3.296,.274)
      pool(12.621,upper+.01,25.213,2.016,4.053,.149)
      const geo=new T.BufferGeometry(),mat=materials.parkContact||=new T.MeshBasicMaterial({
         vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,4))
      geo.setIndex(idx)
      const mesh=new T.Mesh(geo,mat)
      mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false
      mesh.name='120 Park · contact';k.parent.add(mesh)
   }
   phases(tower,arcade120,oldGallery,parkLobby,south120,lobbySteps,lobbyFront)
   if(near)phases(reception)
   G(hallX,F,hallZ,0,()=>{
      phases(levels,island,upperSteps,daylight,walls120,lightGrid,
         function platformTables(){seating(0)},function floorTables(){seating(4)},
         benches120,greenery)
      if(near)phases(contacts)
   })
 }
 function curtain(low,high,y,Y,floors,sty=4,pitch=1.81,band=false){
   for(let j=0;j<low.length;j++){
     const a=low[j],b=low[(j+1)%low.length],d=high[j],c=high[(j+1)%low.length]
     const w=hypot(a[0]-b[0],a[1]-b[1]),n=max(1,round(w/pitch))
     if(w<.015&&hypot(c[0]-d[0],c[1]-d[1])<.015)continue
     face([a[0],y,a[1]],[b[0],y,b[1]],[c[0],Y,c[1]],[d[0],Y,d[1]],panel,n,floors,sty,.475,.913)
     if(!near||!band)continue
     const nx=(a[1]-b[1])/max(1,w),nz=(b[0]-a[0])/max(w,1)
     const at=(u,v,s)=>[u[0]+(v[0]-u[0])*s+nx*.088,y+(Y-y)*s,u[1]+(v[1]-u[1])*s+nz*.088]
     for(let l=0;l<floors;l++){
       const p=at(a,d,l/floors),q=at(b,c,l/floors)
       B((p[0]+q[0])/2,p[1],(p[2]+q[2])/2,hypot(q[0]-p[0],q[2]-p[2]),sty===6?.651:.14,.194,sty===6?cream:silver,atan2(p[2]-q[2],q[0]-p[0]))
     }
     R(...at(a,d,0),...at(a,d,1),.173,silver,4)
   }
 }
 function grace(){
   const y=grade(-508,60.3)
   G(-508.1,y,31.54,0,()=>{
     // The ribbon windows flank fixed vertical piers. Only the north
     // and south faces sweep outward. The side walls terminate in a
     // widening solid travertine return, including all of the first bay.
     const curve=h=>17.742+11.011*max(0,1-(h-7.27)/48.055)**3
     const pitch=3.968,sill=13.013,first=7.213,front=9.112,side=10.509
     const crown=sill+44*pitch
     const stops=[first,sill]
     for(const j of (far?[2,5,10,44]:[1,2,3,4,5,6,7,8,9,10,11,44]))stops.push(sill+j*pitch)
     for(let i=1;i<stops.length;i++){
       const a=stops[i-1],b=stops[i],p=curve(a),q=curve(b),n=i===1?1:round((b-a)/pitch)
       for(let s of S){
         const slope=atan2(s*(q-p),b-a),length=hypot(b-a,p-q)
         for(let j=-3;j<=3;j++){
           const x0=s*(j*front-4.237),x1=s*(j*front+4.237)
           face([x0,a,s*p],[x1,a,s*p],[x1,b,s*q],[x0,b,s*q],panel,6,n,i===1?9:8,.49,.613+.039*j)
         }
         for(let j=-3;j<=4;j++){
           const end=j===-3||j===4
           // Tuck alternate end posts inward so their splayed mitres never coincide.
           const x=(j-.5)*front+(end?Math.sign(j)*(i%2?.073:.067):0)
           B(x,(a+b)*.5,s*((p+q)*.5+.014),end?.827:.681,length+.014,.174,pale,0,slope)
           if(near&&i<7&&!end)B(x-.317,(a+b)*.5,s*((p+q)*.5+.103),.018,length-.035,.017,0x988d7b,0,slope)
         }
         // The west face looks straight down the public plaza.
         const x=s*32.362
         for(let j=-1;j<=1;j++){
           const u=-s*(j*side-4.87),v=-s*(j*side+4.87)
           face([x,a,u],[x,a,v],[x,b,v],[x,b,u],i===1?pale:panel,6,n,8,.49,.731+j*.065)
         }
         for(let j=-1;j<=2;j++){
           const z=(j-.5)*side
           B(s*32.334,(a+b)*.5,z,.19,b-a,.793,pale)
         }
         for(let r of S){
           const A=[x,a,r*16.012],D=[x,b,r*16.012],B0=[x,a,r*p],C=[x,b,r*q]
           if(s*r<0)face(A,B0,C,D,pale,p-16.012,b-a)
           else face(B0,A,D,C,pale,p-16.012,b-a)
           if(!near)continue
           for(let z=16.716;z<p-.213;z+=1.241){
              const top=z<q?b:a+(b-a)*(p-z)/max(.001,p-q)
              if(top-a>.13)B(s*32.384,(a+top)*.5,r*z,.021,top-a-.029,.012,0x9d9182)
           }
           B(s*32.384,a+.018,r*(16.253+p)*.5,.013,.017,p-16.289,0x9e978a)
         }
       }
     }
     B(0,(191.621+crown)*.5,0,64.813,191.621-crown,35.527,pale)
     B(0,192.4,0,64.99,1.617,35.733,white)
     B(4,194.059,-1,28,2.654,14.472,slates)
     B(0,6.84,0,64.73,.82,57.516,cream)
     if(far)B(0,2.64,-2,64.69,8.575,52.76,smoke)
     else{
       // Preserve the public 42nd Street side. Leave depth for the
       // parking lanes and loading dock behind the W 43rd streetwall.
       if(window.Landmarks?.graceHall)B(2.19,2.409,-3.279,60.31,8.627,23.866,smoke)
       else B(2.19,2.409,4.584,60.31,8.627,39.592,smoke)
       G(0,-1.42,-28.76,PI,()=>phases(function graceGarage(){
         const floorAt=(u,z=0)=>grade(-508.1-u,2.78-z)-y+1.42
         const light=0xfff4ce,red=0xb82922,zinc=0x737678,lip=0x41403e
         const stamps=[[343,163],[508,131],[641,159],[802,112],[916,69],[987,19],[1008,15]]
         const graphics=[]
         function plate(n,x,Y,z,w,h,a=0,r=0){
           if(!near)return
           let g=graphics[n]
           if(!g){
             const [s,d]=stamps[n]
             g=graphics[n]=new T.PlaneGeometry()
             const t=g.attributes.uv
             for(let j=0;j<4;j++)t.setXY(j,(s+1.4+t.getX(j)*(d-2.8))/1024,(451.7+t.getY(j)*37.6)/1024)
           }
           k.add(g,materials.art,M.makeRotationFromEuler(new T.Euler(r,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,Y,z))
         }
         // Service access lies behind the line of the sidewalk. The
         // forward end of each sill follows the sloping curb survey.
         function sill(x,w,d){
           const end=2.607,start=-d
           for(let i=0;i<4;i++){
             const a=x-w*.5+i*w*.25,b=a+w*.25
             const p=(u,z)=>[u,floorAt(u,z)+.033+min(z,0)*.009,z]
             face(p(a,end),p(b,end),p(b,0),p(a,0),stone)
             if(d)face(p(a,0),p(b,0),p(b,start),p(a,start),stone)
           }
         }
         const pier=(l,r,face=.04)=>{
           B((l+r)*.5,3.547,face-.875,r-l,8.685,1.75,pale)
           B((l+r)*.5,.027,face-.329,r-l+.041,.813,.739,0x585550)
           if(near)for(let h of [1.87,3.692,5.514,7.336])
             B((l+r)*.5,h,face+.006,r-l-.007,.024,.019,0xa49884)
         }
         B(-.014,6.41,-6.91,64.655,3.028,13.461,0x494640)
         B(-23.827,6.17,-.261,17.067,3.412,.609,pale)
         if(near)for(let j=0;j<8;j++)B(-31.5+j*2.036,6.184,.055,.021,3.256,.021,0xa69887)
         // Paired access records 145060 and 145061. Separate the
         // pedestrian-only lobby from the signed vehicle throats.
         const entry=-21.48,dock=-17.39,exit=-30.18
         pier(-32.336,-31.963)
         pier(-28.387,-23.334)
         pier(-15.346,-14.821)
         B(-19.345,4.474,-.924,8.015,.561,1.926,pale)
         B(-19.342,4.081,-.837,8.026,.198,1.726,cream)
         B(-19.475,1.928,-6.656,.202,5.115,11.334,0x393839)
         B(-19.472,1.939,-1.102,.268,4.59,.273,0x302c29)
         B(-19.468,.476,-1.051,.297,1.167,.322,white)
         B(-30.173,6.096,-.33,3.617,3.59,.776,0x4b5053)
         B(-30.172,5.978,.062,3.161,.211,.028,0x0c1112)
         B(-30.167,4.159,-.291,3.579,.87,.759,0x20272b)
         plate(0,entry,4.799,.064,3.21,.728)
         plate(1,exit,4.168,.106,3.143,.694)
         sill(entry,3.77,12.98);sill(dock,3.912,12.86);sill(exit,3.52,12.73)
         for(const [a,b] of [[-36.62,-31.94],[-28.42,-23.365],[-19.595,-19.346],[-15.434,-14.849]])sill(.5*(a+b),b-a,0)
         // Close the narrow service return beside 29 West 42nd.
         B(-32.325,3.573,-7.182,.137,8.692,12.899,0x595750)
         function ramp(x,w,entryLane){
           // A dark return and progressively closer pools of light
           // suggest the lower deck without exposing a false walk route.
           B(x,1.891,-12.712,w+.108,4.641,.324,0x1a1915)
           B(x,3.791,-7.423,w+.08,.341,11.699,0x82796a)
           for(let t of S){
             B(x+t*(w*.5+.064),1.697,-7.167,.174,4.834,11.773,0xb9ad92)
             B(x+t*(w*.5-.043),.278,-7.079,.139,.427,11.59,0x736953)
             if(!near)continue
             for(let j=0;j<5;j++){
               const z=-2.27-j*2.123,h=2.96-j*.184
               B(x+t*(w*.5-.051),h,z,.088,.158,.879,zinc)
               plate(5,x+t*(w*.5-.105),h,z,.754,.074,-t*half)
             }
           }
           if(!near)return
           for(let j=0;j<6;j++){
             const z=-1.81-j*1.847,h=3.421-.194*j
             B(x,h,z,2.464,.132,.164,slates)
             plate(5,x,h-.022,z+.089,2.338,.073)
             plate(5,x,h-.072,z,2.239,.119,0,half)
             if(fine)for(let t of S)R(x+t*.957,h+.045,z,x+t*.957,3.879,z,.013,zinc,4)
           }
           for(let t of S){
             const U=x+t*(w*.5-.239)
             B(U,.861,-1.289,.132,1.681,.13,0xe1a731)
             for(let j=0;j<3;j++)B(U,1.138+j*.17,-1.29,.14,.084,.14,ink)
             R(U,.148,-1.811,U,.148,-10.573,.041,sand,6)
           }
           B(x,2.838,-2.699,w-.18,.538,.134,iron)
           plate(entryLane?2:1,x,2.834,-2.619,w-.24,.471)
           B(x,1.871,-10.318,2.963,.368,.139,dark)
           if(entryLane)plate(3,x,1.864,-10.234,2.874,.324)
           // A shallow grated channel across each garage threshold.
           const y0=floorAt(x,.426)
           B(x,y0+.038,.426,w-.16,.048,.251,iron)
           if(fine)for(let i=-18;i<=18;i++)B(x+i*.0864,y0+.068,.426,.042,.011,.232,zinc)
         }
         ramp(entry,3.633,true);ramp(exit,3.389,false)
         // Service bay alongside the entrance. A rolled shutter,
         // bumper strips, flues and overhead ventilation grilles.
         B(dock,1.864,-5.465,4.046,4.378,.275,dark)
         B(dock+2.025,1.949,-6.92,.224,5.137,11.903,0x1b1e21)
         B(dock,4.123,-6.164,4.051,.614,9.815,0x484138)
         if(near){
           for(let j=0;j<23;j++)B(dock, .26+.145*j,-5.299,3.498,.113,.079,j%3===0?0x454343:0x3b3a39)
           for(let t of S)B(dock+t*1.653,.728,-4.878,.226,1.449,.928,0x191717)
           R(dock-.958,3.556,-1.821,dock-.958,3.556,-5.116,.202,zinc,9)
           for(let z of [-1.992,-3.519,-4.971])R(dock-.958,3.556,z,dock-.958,4.292,z,.051,iron,7)
           R(entry+.672,3.697,-1.237,entry+.672,3.697,-3.816,.184,rock,8)
           for(let j=0;j<4;j++){
             const x=-22.51+j*1.982
             B(x,3.976,-.945,.682,.021,.453,0x484744)
             B(x-.543,3.967,-.471,.123,.037,.125,zinc)
             plate(5,x-.543,3.945,-.471,.097,.092,0,half)
           }
           // Sign placed on the apron by the jamb, away from the
           // pedestrian path. The adjacent traffic drum has white bands.
           const U=-23.539,Y=floorAt(U,.56)+.022
           colm(U,.563,Y,Y+.049,.234,iron,12)
           colm(U,.563,Y+.041,Y+1.52,.027,dark)
           B(U,Y+1.082,.571,.52,.808,.042,red)
           plate(6,U,Y+1.089,.612,.496,.786)
           plate(2,U,Y+1.25,.623,.491,.139)
           plate(1,U,Y+.926,.624,.492,.142)
           for(let t of S){
             const h=Y+1.074+t*.147-.108
             B(U,h,.63,.197,.022,.013,white)
             for(let d of S)R(U+.097*t,h,.629,U+.028*t,h+d*.049,.629,.011,white,5)
           }
           const C=-23.964,J=floorAt(C,.703)
           colm(C,.703,J,J+.135,.245,iron,12)
           colm(C,.703,J+.103,J+.851,.187,0xe55619,11)
           for(let n=0;n<2;n++)colm(C,.703,J+.238+n*.309,J+.389+n*.309,.193,white,11)
           B(C,J+.88,.703,.204,.093,.134,0xe55619)
           B(-23.671,4.159,.264,.129,.192,.542,0xe5e4de)
           colm(-23.669,.511,3.985,4.126,.106,0x282d31,10)
         }
         // A continuous travertine grid turns the corner from
         // Grace Plaza. Preserve the raised setback terrace at its foot.
         const travertine=(l,r,base=-.349,top=7.866)=>{
           const w=r-l,h=top-base
           B((l+r)*.5,(base+top)*.5,-.689,w,h,1.306,pale)
           B((l+r)*.5,.073,-.176,w+.003,.586,.366,0x77716a)
           if(!near)return
           const n=round(w/1.862)
           for(let j=1;j<n;j++)B(l+w*j/n,(base+top)*.5,-.029,.024,h-.031,.021,0x998979)
           for(let j=1;j<7;j++)B((l+r)*.5,1.153*j,-.014,w-.016,.021,.027,0x9f917e)
         }
         travertine(-14.79,-6.39)
         travertine(4.52,14.657)
         travertine(18.264,32.317)
         B(9.636,2.993,-7.527,44.887,8.504,11.22,iron)
         function glazed(x,w,n,service){
           const Y=floorAt(x,0)
           B(x,6.394,-.718,w+.029,3.326,1.352,pale)
           B(x,4.668,-.735,w+.02,.211,1.439,slates)
           B(x,Y+.019,-.74,w,.074,1.656,granite)
           const span=w/n
           B(x,2.104,-1.586,w+.096,5.319,.241,0x302f24)
           if(!near)return
           for(let j=0;j<n;j++){
             const u=x+span*(j+.5-n*.5),door=service||abs(u-x)<span
             const z=door?-.793:-.176
             if(fine){
               B(u,3.883,-1.337,span-.114,.072,.249,0xe8d1a8)
               plate(5,u,3.85,-1.154,span-.252,.035)
             }
             if(door)B(u,Y+1.35,z-.196,span-.074,2.623,.147,0x181715)
             P(u,Y+1.416,z,span-.073,2.755,pane)
             P(u,(Y+7.387)*.5,-.163,span-.068,1.706,pane)
             B(u,Y+.129,z+.033,span-.061,.188,.13,bronze)
             B(u,Y+2.871,z+.041,span-.057,.152,.127,bronze)
             B(u,Y+2.861,-.493,span-.021,.087,.641,bronze2)
             B(u-span*.5,2.16,-.553,.074,4.913,.921,bronze)
             if(door){
               const U=u+(j<n*.5?1:-1)*(span*.5-.147)
               R(U,Y+.94,z+.077,U,Y+1.668,z+.077,.024,gold,7)
               for(let h of [1,1.61])R(U,Y+h,z+.092,U,Y+h,z-.034,.014,bronze2,5)
             }
           }
           B(x+w*.5,2.16,-.554,.068,4.918,.923,bronze)
           B(x,3.283,.192,w+.306,.146,1.361,0x64583e)
           B(x,3.266,.891,w+.251,.083,.045,bronze2)
           for(let t of S)R(x+t*w*.374,3.342,.756,x+t*w*.374,4.713,-.041,.031,bronze2,6)
         }
         glazed(-.938,10.831,6,false)
         glazed(16.462,3.554,2,true)
         // Negative reveals at the cladding turns, with a slim
         // continuous soffit below the curved curtain wall.
         B(8.827,7.813,-.013,46.886,.127,.198,sand)
         if(near){
           for(let x of [-11.143,9.33,25.964]){
             const w=4.494
             B(x,5.641,-.001,w,.916,.069,0x333431)
             for(let j=0;j<(fine?10:5);j++)B(x,5.246+j*(fine?.088:.184),.051,w-.096,.044,.078,zinc,0,.247)
             B(x,5.656,.082,.046,.866,.052,slates)
           }
         }
         // The setback along Sixth Avenue gives a second approach
         // to the building. The inset extends behind the travertine.
         G(32.424,0,-.02,half,()=>{
           const floorAt=(u,d=0)=>grade(-540.524-d,u+2.8)-y+1.42
           const U=18.048,h=floorAt(U),W=8.129
           function bay(l,r){
             const x=.5*(l+r),w=r-l
             B(x,3.412,-.27,w,8.945,.529,pale)
             const n=round(w/2.06)
             for(let j=0;j<n;j++){
               const a=l+(j+.5)*w/n,Y=floorAt(a)
               B(a,Y-.023,-.088,w/n-.017,.432,.258,0x655e54)
               if(near&&j)B(a-.5*w/n,4,.004,.022,7.674,.013,0x9f917f)
             }
             if(near)for(let j=1;j<=6;j++)
               B(x,j*1.153,.023,w-.037,.021,.013,0x998b79)
           }
           bay(0,U-W*.5);bay(U+W*.5,52.923)
           B(U,6.083,-.413,W+.012,3.616,.802,pale)
           B(U,4.253,-1.658,W+.016,.112,3.367,0xb9a282)
           B(U,h+.03,-1.469,W+.021,.114,3.012,stone)
           B(U,1.861,-3.75,W+.173,5.517,.262,0x254436)
           for(let t of S)B(U+t*(W*.5+.177),1.932,-1.811,.331,5.264,3.632,pale)
           if(!near)return
           // Bronze-wrapped doors, illuminated ceiling and brass
           // letters follow the Grace Plaza entrance photographs.
           // Individual dark metal letters are anchored to the stone.
           G(U,4.932,.046,0,()=>{
             const stroke=(x,a,X,b)=>{
               const w=hypot(X-x,b-a)
               B((X+x)*.5,(a+b)*.5,0,w+.009,.043,.055,0x201d1b,0,0,atan2(b-a,X-x))
             }
             for(let x of [-.941,.489]){
               for(let j=0;j<13;j++){
                 const t=.684+j*.371,T=t+.371
                 stroke(x+.198*cos(t),.207*sin(t),x+.198*cos(T),.207*sin(T))
               }
             }
             stroke(-.787,-.135,-.787,-.014)
             stroke(-.787,-.014,-.917,-.014)
             stroke(-.601,-.198,-.601,.199)
             stroke(-.6,.198,-.399,.198)
             stroke(-.398,.198,-.312,.116)
             stroke(-.312,.116,-.312,.072)
             stroke(-.312,.072,-.399,-.013)
             stroke(-.4,-.013,-.598,-.013)
             stroke(-.463,-.017,-.287,-.204)
             for(let t of S)stroke(t*.184,-.205,0,.209)
             stroke(-.121,-.068,.121,-.068)
             stroke(.786,-.202,.786,.202)
             for(let y of [-.199,0,.199])stroke(.785,y,y===0?1.025:1.064,y)
           })
           const pitch=W/6
           for(let j=-3;j<=3;j++)B(U+j*pitch,2.106,-.224,.057,4.164,.268,bronze)
           for(let j=0;j<6;j++){
             const x=U+(j-2.5)*pitch,main=j===2||j===3,d=main?-.559:-.19
             B(x,4.136,-1.276,.131,.046,1.715,light)
             plate(5,x,4.102,-1.276,.094,1.644,0,half)
             B(x,3.885,-2.72,pitch-.114,.212,.283,bronze2)
             plate(5,x,3.869,-2.552,pitch-.186,.153)
             B(x,2.783,-.315,pitch-.021,.091,.369,gold)
             P(x,3.489,-.133,pitch-.073,1.299,pane)
             P(x,1.556,d,pitch-.066,2.334,pane)
             B(x,h+.11,d+.095,pitch-.021,.179,.227,bronze)
             if(main){
               const t=j===2?1:-1
               B(x+t*(pitch*.5-.031),1.554,d+.047,.057,2.353,.104,bronze2)
               R(x+t*.468,1.124,d+.159,x+t*.468,2.086,d+.159,.019,gold,7)
             }else{
               B(x,1.151,-2.12,.493,1.741,.614,j%2?0x8d7651:0x496849)
             }
           }
         })
       }))
     }
     if(!far&&!window.Landmarks?.graceHall){
       for(let i=-4;i<=4;i++){
          let u=i*7.908
          B(u,2.853,28.199,1.044,8.089,1.109,stone)
          B(u,.226,28.191,1.087,.751,1.142,slates)
       }
       for(let j=0;j<30;j++)B((j-14.5)*2.037,6.342,27.414,.067,.11,3.144,bronze2)
       B(0,6.614,28.955,63.02,1.084,.186,stone)
       sign(20,0,6.587,29.07,14.672,.937)
     }
   })
   if(!far&&!window.Landmarks?.graceHall)for(let i=-1;i<=1;i++)shop(-508.1+i*21.53,57.892,0,21.515,6.115,i===-1?21:i===0?20:-1,iron,!i)
 }
 // One Bryant Park and Three Bryant Park, west of Sixth Avenue. Every
 // front is anchored to its recorded property line. Positive local Z
 // looks onto the sidewalk. Projecting steel and canopies clear the walk.
 function crossingCorner(ceiling,marketTop){
   const satin=0xaeb2af,edgeSteel=0x5b686b,lightSteel=0xd1d3cf,night=0x182125,
     onyx=0x302d2a,creamTile=0xc8b9a5,glassBlue=0x547e88
   const cornerX=-640.257,cornerZ=61.401
   const print=cornerStamp
   function side(x,z,a,w,fn){
      G(x,0,z,a,()=>fn(w,u=>grade(x+u*cos(a),z-u*sin(a))))
   }
   const front=(x,w,fn)=>side(x,cornerZ+.00582*(x-cornerX),-.00582,w,fn)
   const east=(z,w,fn)=>side(cornerX+.00615*(cornerZ-z),z,half-.00615,w,fn)
   const north=(x,w,fn)=>side(x,.252+.00581*(x+639.88),PI-.00581,w,fn)
   function postRow(){
     if(!near)return
     const ring=fine&&new T.CylinderGeometry(.159,.159,.085,9,1,true)
     for(let [cx,cz,dx,dz,n]of bollardRows)for(let j=0;j<n;j++){
        const x=cx+dx*j,z=cz+dz*j,y=grade(x,z)
        colm(x,z,y-.125,y+1.038,.142,satin,9)
        if(fine){
          // Open rings avoid the buried end caps of three stacked rods.
          k.add(ring,edgeSteel,M.makeTranslation(x,y+.058,z))
          k.add(ring,lightSteel,M.makeScale(.935,.886,.935).setPosition(x,y+.996,z))
        }
     }
   }
   // Perpendicular strips of carbonized bamboo and a four-line aluminum
   // edge. The ceiling continues from the sidewalk through the glass.
   function soffit(x,z,w,d,top,dim=false){
     B(x,top+.209,z,w,.442,d,dim?0x744525:0x876047)
     if(!near)return
     const n=ceil(w/3.82),p=ceil(d/6.12),dx=w/n,dz=d/p
     for(let i=0;i<n;i++)for(let j=0;j<p;j++)
        print('bamboo',x+(i+.5-n*.5)*dx,top-.029,z+(j+.5-p*.5)*dz,dx,dz,0,half)
   }
   function lip(w,Y){
     B(0,Y+.216,0,w,.474,.178,0x383d3b)
     if(!near)return
     for(let i=0;i<4;i++)B(0,Y+.035+i*.122,.096,w,.069,.072,satin)
   }
   function shadeFrames(){
     const y=ceiling-.45
     soffit(-660.5,58.17,55.88,17.98,y)
     soffit(-638.23,24.56,11.341,49.197,y)
     G(-660.5,0,67.165,0,()=>{
       lip(55.928,y)
       print('tower',10.14,y+1.04,.13,19.592,1.387)
       if(fine)for(let i=0;i<9;i++)B(.876+i*2.326,y+.683,-.116,.058,.647,.074,edgeSteel)
     })
     G(-632.543,0,33.495,half,()=>{
       lip(67.279,y)
       print('tower',-18.761,y+1.036,.124,19.663,1.361)
       print('one',24.778,y+1.012,.124,12.676,1.284)
       if(fine)for(let j=0;j<6;j++)B(19.055+j*2.109,y+.682,-.117,.061,.651,.079,edgeSteel)
     })
     if(!near)return
     for(let j=0;j<6;j++){
       const z=3.45+j*9.65
       B(-635.09,y-.103,z,3.177,.125,.612,satin)
       B(-635.09,y-.172,z,3.042,.026,.496,0xddebef)
     }
     // Deep south lobby. A solid core closes both visible returns even
     // on a glancing view along the two tall curtain walls.
     B(-657.23,ceiling-5.97,37.456,1.249,12.049,32.491,creamTile)
     B(-667.12,ceiling-6.21,52.818,22.71,12.426,.539,night)
     for(let i=0;i<5;i++){
       const z=24.974+6.018*i
       for(let j=0;j<3;j++)print('ashlar',-656.571,ceiling-2.559-3.956*j,z,6.02,3.96,half)
       if(!(i%2)){
         B(-656.515,ceiling-7.852,z,1.328,3.611,2.365,night)
         B(-655.806,ceiling-7.855,z,.117,3.423,2.132,0x746655)
       }
     }
     for(let j=0;j<3;j++)for(let i=0;i<3;i++)print('ashlar',-654.326+i*5.407,ceiling-2.523-j*3.59,25.526,5.409,3.602)
     // The plaza rises toward Sixth. The stone lobby floor follows
     // the lower vestibule landing and the threshold steps sit inside.
     const floorY=ceiling-12.015
     B(-649.229,floorY-1.294,41.485,17.312,2.378,38.144,0xac9885)
     B(-659.558,floorY-.092,41.485,38.009,.246,38.306,k.finish('limestone'))
     soffit(-650.218,24.543,12.598,49.105,y)
     for(let i=0;i<4;i++){
       B(-641.177-i*.425,20.162-i*.185,47.081,.502,.241,6.458,creamTile)
       B(-651.261,19.813-i*.122,60.911-i*.387,6.568,.162,.447,creamTile)
     }
     B(-647.228,ceiling-8.875,33.5,.937,6.379,14.861,cream)
     B(-647.228,ceiling-6.529,33.5,1.047,.739,14.918,0x80654b)
     B(-651.674,ceiling-5.27,41.661,6.852,.724,26.48,0xcfb792)
     for(let j=0;j<6;j++){
        const z=47.991-j*2.061
        B(-651.674,floorY+2.109,z,.973,4.261,.341,satin)
        B(-651.137,floorY+1.761,z,.104,3.552,.221,0x684734)
        B(-651.298,floorY+1.26,z-1.012,.576,2.76,.095,edgeSteel)
        B(-651.298,floorY+1.029,z-.922,.425,.081,1.887,satin)
        if(fine){
          B(-651.026,floorY+1.086,z-.928,.224,.048,1.754,0x48615c)
          B(-651.674,ceiling-5.658,z,5.614,.081,.108,0xffedd2)
        }
     }
     for(const [x,z] of [[-642.43,58.918],[-652.294,59.028],[-661.89,58.746],[-642.719,47.236],[-642.432,36.948],[-642.567,28.091],[-642.573,17.751],[-642.46,6.893]]){
       B(x,ceiling-6.381,z,1.173,11.981,1.074,lightSteel)
       B(x,ceiling-6.923,z,1.19,10.832,1.092,satin)
       B(x+.582,ceiling-6.449,z,.06,10.436,.086,edgeSteel)
     }
   }
   function drum(x,bottom,tiles=2){
     G(x,bottom,0,0,()=>{
       const w=2.785*tiles
       B(0,-.126,-1.242,w+.606,.306,2.861,granite)
       B(0,3.067,-1.254,w+.591,.384,2.664,edgeSteel)
       B(0,3.095,-.049,w+.681,.392,.364,lightSteel)
       B(0,3.293,-.337,w+.716,.146,.695,satin)
       B(0,2.864,.047,w+.509,.044,.21,0xffedbe)
       print('brushed',0,3.115,.158,w+.627,.328)
       for(const s of S){
         B(s*(w*.5+.151),1.355,-.149,.319,3.265,.577,satin)
         print('brushed',s*(w*.5+.151),1.438,.163,.262,2.833)
       }
       for(let j=0;j<tiles;j++)G((j+.5-tiles*.5)*2.785,0,-1.275,0,()=>{
         // Recessed glass revolving doors. Rim and baffles all sit
         // behind the sidewalk edge, leaving both approaches clear.
         const pt=t=>[1.263*sin(t),1.263*cos(t)]
         for(let sign of S){
           const a=sign*half
           for(let i=-2;i<2;i++){
             const p=a+i*.408,q=a+(i+1)*.408
             const [u,z]=pt(p),[v,r]=pt(q)
             face([u,.095,z],[v,.095,r],[v,2.748,r],[u,2.748,z],pane)
             if(i===-2||i===1){
               const [x,d]=pt(i===-2?p:q)
               B(x,1.398,d,.074,2.839,.085,satin)
             }
           }
           G(0,0,0,sign*.764+j*.53,()=>{
             P(0,1.439,0,2.482,2.551,pane)
             B(0,1.102,.019,2.472,.072,.122,satin)
             B(0,.091,0,2.508,.079,.094,satin)
             for(let t of S)B(t*1.21,1.46,0,.047,2.779,.06,edgeSteel)
           })
         }
         B(0,1.454,0,.128,2.859,.128,satin)
       })
     })
   }
   function lobbyFace(w,level,door,screen=false){
     const y=level(0),top=ceiling-.494
     if(!near){
        B(0,top-6.53,-.274,w,13.14,.533,glassBlue);return
     }
     const count=round(w/1.735),pitch=w/count
     // One unbroken clear sheet with horizontal tension fittings, except
     // for the revolving doors at grade.
     const vestibule=Number.isFinite(door),sill=top-13.084
     const lintel=vestibule?level(door)+3.268:sill
     P(0,(top+lintel)*.5,-.053,w,top-lintel,pane)
     if(vestibule)for(let s of S){
       const width=w*.5-s*door-3.072
       P(door+s*(3.072+width*.5),(lintel+sill)*.5,-.053,width,lintel-sill,pane)
     }
     for(let i=0;i<=count;i++){
       const u=-w*.5+i*pitch,low=abs(u-door)<3.057?lintel:level(u)-.764
       B(u,(top+low)*.5,.0,.074,top-low,.117,edgeSteel)
       if(fine)B(u+.013,(top+low)*.5,.058,.019,top-low,.012,satin)
       if(i===count)break
       const xx=u+pitch*.5
       if(!vestibule||abs(xx-door)>3.092)B(xx,level(xx)-.161,-.082,pitch+.001,.742,.223,onyx)
       if(fine&&!(i%3))for(let h=top-1.31;h>=max(y+2,low);h-=1.681)B(u,h,.067,.165,.127,.046,satin)
     }
     for(let j=0;j<5;j++){
       const h=top-1.31-1.681*j
       if(h<lintel)for(let s of S){
         const width=w*.5-s*door-3.072
         B(door+s*(3.072+width*.5),h,.043,width,.037,.066,edgeSteel)
       }else B(0,h,.043,w,.037,.066,edgeSteel)
     }
     if(screen){
       const [a,d]=screen
       for(let j=0;j<12;j++)B(a,top-.448-j*.585,.377,d,.052,.491,satin)
       for(const s of S)B(a+d*.5*s,top-3.656,.324,.06,6.873,.409,lightSteel)
     }
     if(Number.isFinite(door))drum(door,level(door)-.011)
   }
   // View through the west portion of the 42nd Street cable wall. The
   // two escalators climb west, to the left when seen from the street.
   // A second wall, the stone gallery, follows the back of the hall.
   // All fittings are inside the glass and above its podium slab.
   function southGallery(){
      const part=k.section?.plane===P?k.section:(x,y,z,w,h,d,c,m,a,b,r)=>B(x,y,z,w,h,d,c,a,b,r)
      const ivory=0xd7ceba,brass=0x998361,black=0x1b1b19,trim=0x4b4b48
      const bright=materials.southGlow||=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
      bright.userData.noShadow=true
      bright.name='One Bryant · diffused light'
      const color=new T.Color()
      function glow(x,y,z,w,h,c,flat=false){
         const p=x-w*.5,q=x+w*.5,j=y-(flat?0:h*.5),l=y+(flat?0:h*.5),v=z+(flat?h*.5:0),u=z-(flat?h*.5:0)
         color.set(c)
         face([p,j,v],[q,j,v],[q,l,u],[p,l,u],bright,1,1,color.r,color.g,color.b)
      }
      const floor=ceiling-11.946
      function gallery(){
         // The stone datum stays level while the exterior pavement falls
         // almost a metre to the west. Keep the plinth behind the mullions.
         part(-8.447,-.742,-4.197,27.742,1.477,8.03,0xab9a86,20)
         part(-9.207,-.397,-.307,26.191,.744,.229,edgeSteel,19)
         for(let i=0;i<3;i++)part(-11.914,-.196-i*.207,-.134,20.743,.036,.071,satin,28)
         for(let i=-8;i<=1;i++)P(i*2.478,.009,-4.08,.016,7.545,0x6c6456,0,-half)
         for(let i=1;i<=6;i++)P(-8.38,.016,-1.271*i,27.539,.014,0x837668,0,-half)
         part(-8.43,5.608,-8.114,27.824,11.986,.157,onyx,19)
         part(-22.243,5.673,-4.136,.188,11.965,7.857,0x876440,19)
         for(let j=0;j<5;j++){
            const u=-19.375+5.399*j
            for(let i=0;i<3;i++)print('ashlar',u,1.914+3.813*i,-8.017,5.436,3.815)
            if(j!==1)glow(u,.244,-7.978,5.275,.051,0xffdfa2)
         }
         part(-8.573,.096,-7.964,27.527,.226,.139,0x977854,28)
         for(let j=0;j<3;j++){
            const x=-17.933+6.709*j
            part(x,1.824,-7.893,2.559,3.689,.242,0x32261c,19)
            part(x,1.761,-7.682,2.22,3.488,.215,0x644531,19)
            for(let s of S){
               const X=x+s*.454
               part(X,1.496,-7.542,.893,2.938,.101,satin,19)
               print('brushed',X,1.506,-7.469,.849,2.872)
               part(x+s*1.019,1.517,-7.451,.085,3.041,.214,bronze2,19)
            }
            part(x,3.247,-7.521,1.97,.421,.098,0x433326,28)
            glow(x,3.244,-7.451,1.937,.348,0xffedce)
         }
         part(-12.451,11.483,-3.471,18.759,.324,6.45,0x805838,24)
         for(let j=-1;j<=1;j++)print('bamboo',-12.452+6.215*j,11.306,-3.455,6.228,6.421,0,half)
         part(-17.856,5.586,-6.731,10.569,.34,1.571,0x8b806f,31)
         part(-20.571,5.527,-3.026,3.214,.387,5.632,0x857968,31)
         part(-20.551,5.856,-.877,3.143,.426,.164,trim,31)
         P(-20.552,6.446,-.882,3.101,.953,pane)
         part(-20.555,6.921,-.858,3.16,.066,.121,satin,31)
         print('one',-20.54,5.851,-.762,2.638,.271)
      }
      function escalators(){
         const dX=9.379,rise=5.711,a=-atan2(rise,dX),L=hypot(dX,rise)
         const U=-14.265,z=-2.929,step=30
         // Each tread is level. The short contrasting nose and stepped
         // handrail make the incline read at low camera angles.
         part(U,2.663,z,L+.147,.458,3.613,0x1b1d1d,31,0,0,a)
         for(let side of S){
            const Z=z+side*.869
            for(let j=0;j<step;j++){
               const t=(j+.5)/step,u=U+(.5-t)*dX,y=rise*t
               part(u,y-.105,Z,dX/step+.009,.234,1.43,0x464743,21)
               if(fine||j%2===0)part(u+dX/step*.435,y+.002,Z,.041,.038,1.393,j%6?0xb2a894:0xd7ac59,21)
            }
            for(let end of S){
               const x=U+(dX*.5+.389)*end,y=end<0?rise:.026
               part(x,y-.052,Z,.788,.114,1.579,satin,31)
               part(x,y+.024,Z,1.018,.057,1.363,trim,31)
            }
         }
         for(let i=-1;i<=1;i++){
            const Z=z+1.713*i
            part(U,2.817,Z,L+.269,.531,.174,edgeSteel,31,0,0,a)
            part(U,3.144,Z,L+.152,.11,.208,satin,31,0,0,a)
            P(U,3.443,Z,L+.348,.752,pane,0,0,a)
            part(U,3.839,Z,L+.209,.098,.128,satin,31,0,0,a)
            part(U,3.951,Z,L+.166,.116,.166,black,31,0,0,a)
            for(let side of S){
               const u=U+side*(dX*.5+.369),h=side===1?.013:rise
               part(u,h+.203,Z,.839,.428,.18,edgeSteel,31)
               P(u,h+.634,Z,.901,.683,pane)
               part(u,h+1.067,Z,.875,.116,.166,black,31)
               for(let j=0;j<6;j++){
                  const A=PI*(j+.5)/6
                  part(u+side*(.427+.356*sin(A)),h+.712+.356*cos(A),Z,.208,.109,.165,black,31,0,0,-side*A)
               }
               if(fine){
                  part(u+side*.644,h+.311,Z,.191,.396,.241,satin,31)
                  glow(u+side*.641,h+.401,Z+.133,.103,.051,side<0?0xf39c7a:0x81e6aa)
               }
            }
         }
      }
      function gates(){
         const u=-6.531
         for(let j=0;j<4;j++){
            const z=-1.579-j*1.136
            part(u,.463,z,1.992,.864,.244,0x878682,31)
            part(u,.904,z,2.121,.125,.254,0x302f2c,31)
            print('brushed',u,.514,z+.132,1.933,.686)
            for(let s of S){
               part(u+.882*s,.917,z,.445,.068,.344,onyx,31)
               part(u+1.071*s,.463,z,.093,.945,.221,satin,31)
               glow(u+1.037*s,.853,z+.144,.089,.046,s<0?0x9bcc93:0x6485ba)
            }
            if(j<3){
               P(u,.623,z-.568,.862,.992,pane,half)
               part(u,1.126,z-.568,.035,.016,.966,0x6f857f,23)
            }
         }
         for(let s of S){
            part(-.343+s*1.97,.677,-4.947,.241,1.403,.255,brass,31)
            part(-.343+s*1.97,1.42,-4.947,.247,.116,.263,bronze,31)
         }
         // Ribbed stainless greeting station and the blue line of light
         // under the counter. Keep the queue in the deeper east hall.
         const u0=-.361,Z=-5.735
         part(u0,.583,Z,5.891,1.071,1.028,0x736c5e,31)
         part(u0,1.166,Z,6.044,.103,1.136,0xb89e79,31)
         const n=fine?44:22
         for(let j=0;j<n;j++){
            const u=u0+(j+.5-n*.5)*5.819/n
            part(u,.612,Z+.536,.048,.911,.049,j%3?satin:0x9a9b90,19)
         }
         glow(u0,1.101,Z+.602,5.941,.054,0xc9e5ff)
         for(let s of S){
            const X=u0+s*1.598
            part(X,1.47,Z,.078,.487,.122,edgeSteel,19)
            part(X,1.619,Z-.094,.804,.456,.091,night,31)
            P(X,1.622,Z-.024,.753,.414,0x38454b)
         }
         part(u0,1.452,Z-.123,1.944,.478,.126,0x574a39,31)
         print('one',u0,1.47,Z-.033,1.81,.215)
      }
      function canopy(){
         // Etched glass screen with black point fixings. The two faces
         // are lit separately to retain a visible lower lip at noon.
         const x=-2.147,Z=-5.992,y=6.462,w=13.392,h=2.827,d=3.612
         part(x,y,Z,w,h,d,0xb6b0a4,31)
         const front=Z+d*.5+.016,lo=y-h*.5-.019
         const n=12,m=3,p=w/n,q=d/m
         for(let j=0;j<n;j++){
            const u=x+(j+.5-n*.5)*p
            glow(u,y,front,p-.017,h-.028,j%3?0xece9db:0xeeeadd)
            for(let i=0;i<m;i++)glow(u,lo,Z+(i+.5-m*.5)*q,p-.016,q-.016,i===1?0xf2e7d4:0xe6ddc8,true)
            for(let i of [-1,0,1]){
               P(u,y+i*h*.37,front+.018,.079,.079,0x433f3a)
               P(u,lo-.023,Z+i*q,.075,.075,0x383634,0,half)
            }
            if(j%3===0||j===n-1){
               part(u,9.615,Z+1.227,.048,3.567,.047,satin,19)
               part(u,9.615,Z-1.271,.038,3.567,.038,edgeSteel,19)
            }
         }
         for(let s of S)part(x,lo-.035,Z+s*.601,w,.077,.147,0x413829,31)
         for(let j=0;j<8;j++)part(x+(j-3.5)*w/8,lo-.082,Z,.039,.043,.044,0xd7c57e,31)
      }
      G(0,floor,0,0,()=>phases(gallery,escalators,gates,canopy))
   }
   function lobbySouth(){
     front(-662.626,44.704,(w,lev)=>{
       lobbyFace(w,lev,11.39,[-10.685,22.99])
       if(near)southGallery()
     })
   }
   function lobbyEast(){
     east(41.257,40.249,(w,lev)=>lobbyFace(w,lev,-6.071))
     east(10.662,20.638,(w,lev)=>{
       lobbyFace(w,lev,NaN,[0,20.314])
       if(!near)return
       for(let j=0;j<4;j++){
         print('ashlar',-7.682+j*5.126,ceiling-5.912,-9.693,5.138,11.896)
         B(-7.682+j*5.126,ceiling-6.311,-7.017,1.115,12.588,1.157,lightSteel)
       }
       B(0,ceiling-12.802,-4.944,w,2.338,8.607,creamTile)
       // Urban Garden Room. Reflected lobby panes sit in front of the
       // shallow planted volume, away from the through sidewalk.
       for(let j=0;j<4;j++){
         const u=-6.712+j*4.641
         B(u,ceiling-11.388,-4.603,3.712,.722,3.612,slates)
         B(u,ceiling-11.525,-2.767,3.746,.236,.477,wood)
         colm(u,-4.603,ceiling-11.32,ceiling-5.828,.178,0x4b3b2d,6)
         for(let a=0;a<6;a++){
           const t=a*tau/6+j
           const x=u+1.244*cos(t),z=-4.521+1.524*sin(t),h=ceiling-6.633+.938*cos(a*3.511+j)
           R(u,ceiling-9.445,-4.603,x,h,z,.087,0x544532,5)
           foliage(x,ceiling-10.626,z,1.771,1.216,materials.green,t*1.19,.344)
           foliage(x,h,z,3.513,2.94,materials.green,t,0)
           foliage(x,h+.53,z,3.893,2.753,materials.green,t+.973,.83)
         }
       }
     })
   }
   // The upper tenant windows are set between the public room and the
   // office floors. Glazed door pairs and sills follow the curb below.
   function doors(u,y,span,metal){
     G(u,y,0,0,()=>{
       B(0,1.421,-.426,span,3.033,.113,night)
       B(0,2.942,-.019,span,.216,.845,metal)
       for(let i of S){
         B(i*(span-.13)*.5,1.413,-.176,.145,2.985,.627,metal)
         if(!near)continue
         P(i*span*.249,1.351,-.257,span*.449,2.789,pane)
         B(i*.051,1.421,-.219,.065,2.811,.134,metal)
         B(i*.21,1.306,-.108,.039,.969,.061,satin)
         B(i*span*.241,.104,-.215,span*.46,.156,.11,metal)
       }
       if(near)B(0,2.796,-.018,span-.236,.051,.312,0xf8e7c5)
     })
   }
   function frontage(w,level,name,metal,accent,door){
      const cap=ceiling-.17,top=level(0)+5.672,branch=name==='branch',food=!branch
      const depth=3.682,h=cap-top,count=round(w/2.198),pitch=w/count,back=level(0)-1.881
      B(0,(cap+back)*.5,-depth-.095,w,cap-back,.579,night)
      B(0,cap-.361,-1.794,w,.761,3.861,metal)
      B(0,top,-1.721,w,.993,3.849,metal)
      if(!near){
        B(0,(cap+back)*.5,-.165,w-.038,cap-back,.301,glassBlue)
        B(0,top-1.083,.085,w,.697,.431,metal)
        return
      }
      P(0,(cap+back)*.5,-.032,w,cap-back,pane)
      const n=ceil(w/6.25),p=w/n
      for(let i=0;i<n;i++){
        const u=(i+.5-n*.5)*p,v=level(u)-.489
        print(branch?'counter':i%2?'coffeeBar':'lounge',u,(top+v)*.5,-3.421,p+.005,top-v+.188)
        print(i%3?'lounge':'ashlar',u,top+h*.5,-3.416,p+.005,h+.166)
        B(u,top-1.118,-1.96,p*.808,.126,.502,accent)
        B(u,top-1.216,-1.96,p*.769,.041,.423,0xffecc4)
        if(abs(u-door)>3){
           B(u,v+.946,-1.242,p*.862,1.235,.611,branch?lightSteel:wood)
           B(u,v+1.64,-1.242,p*.898,.107,.713,branch?silver:creamTile)
           if(fine)for(let j of S){
             B(u+j*.882,v+1.958,-1.293,branch?.553:.328,branch?.363:.51,.147,branch?gun:bronze)
           }
        }
      }
      for(let j=0;j<=count;j++){
        const u=(j-count*.5)*pitch,y=level(u)
        if(!branch||j)B(u,(cap+y-.347)*.5,.019,.094,cap-y+.347,.136,metal)
        if(j%4===0||j===count)B(u,(cap+y-.221)*.5,-.643,.427,cap-y+.221,.965,edgeSteel)
        if(j===count)break
        const u1=u+pitch*.5,y1=level(u1)
        B(u1,y1-.107,-.451,pitch+.002,.638,1.084,onyx)
        if(fine)B(u1,y1+.249,-.01,pitch-.081,.117,.239,satin)
      }
      B(0,top+.135,.067,w-.033,.742,.246,edgeSteel)
      B(0,top-1.986,.059,w,.114,.137,metal)
      B(0,top+h*.46,.069,w,.098,.153,metal)
      if(fine)for(let j=0;j<7;j++){
        B(0,cap-.781-j*.42,.25,w,.079,.285,satin)
      }
      doors(door,level(door),2.58,metal)
      const breadth=branch?12.08:min(w-.061,10.05),rise=level(door)+3.86
      B(door,rise,.644,breadth,1.024,1.586,accent)
      B(door,rise+.546,.78,breadth+.078,.085,1.514,metal)
      print(name,door,rise,1.453,breadth-.281,.882)
      if(fine)for(let j of S){
        R(door+j*(breadth*.5-.808),rise+1.777,.106,door+j*(breadth*.5-.808),rise+.431,1.332,.034,satin,5)
      }
   }
   function fortyTwoTenants(){
     front(-743.103,32.18,(w,lev)=>frontage(w,lev,'tea',0x535151,0x4e3930,6.58))
     front(-705.995,42.019,(w,lev)=>frontage(w,lev,'branch',satin,0xe4e2d9,12.327))
     B(-759.572,23.735,58.069,.676,16.331,5.034,edgeSteel)
   }
   function upperStreet(){
     north(-755.662,8.49,(w,lev)=>frontage(w,lev,'lobster',gun,0x812b23,.322))
     north(-675.666,31.648,(w,lev)=>frontage(w,lev,'coffee',slates,jade,-3.252))
     north(-649.955,20.186,(w,lev)=>lobbyFace(w,lev,4.663,[0,19.98]))
     if(near){
       B(-656.973,ceiling-5.291,9.988,6.829,13.586,19.958,creamTile)
       B(-649.293,ceiling-5.951,12.112,18.715,12.371,.551,onyx)
       for(let j=0;j<4;j++)print('ashlar',-655.672+4.58*j,ceiling-5.768,11.767,4.591,11.96,PI)
     }
   }

   // Service doors west of the coffee shop. Their grilles sit behind
   // the same silver mullions as the high-level windows.
   function deliveries(){
     north(-708.344,33.694,(w,lev)=>{
       const h=ceiling-7.031
       B(0,ceiling-7.07,-1.175,w,14.45,2.01,edgeSteel)
       if(!near)return
       for(let i=-2;i<=2;i++){
          const u=i*6.673,y=lev(u)-.17
          B(u,(y+h)*.5,-.116,6.14,h-y,.157,night)
          B(u,y+2.307,-.002,5.556,4.921,.098,gun)
          B(u,h+.438,-.025,6.043,2.251,.288,satin)
          print('brushed',u,h+.438,.123,6.027,2.192)
          for(let j=0;j<13;j++)P(u,y+.308+j*.348,.056,5.522,.047,edgeSteel)
          if(i<2)B(u+3.337,(y+ceiling)*.5,.033,.373,ceiling-y,.286,satin)
       }
       for(let j=0;j<13;j++)B(0,ceiling-.21-j*.398,.127,w,.117,.313,satin)
     })
   }
   // The preserved Henry Miller frontage is on W 43rd. The 26.2 m
   // Georgian front is stepped into the wider curtain wall, with the
   // marquee over only the central three pairs of doors.
   function sondheim(){
     north(-738.314,26.2,(w,lev)=>{
       const h=lev(0),brick=k.finish('redbrick'),limestone=0xd7c4a8,mortar=0xb69477,
             cutout=0x271e1a
       B(0,h+6.078,-1.846,w,15.314,3.671,brick)
       B(0,h+12.576,.197,w+.012,.687,.542,limestone)
       B(0,h+12.978,.303,w+.073,.226,.81,cream)
       B(0,h+13.47,.012,w+.057,.261,.633,mortar)
       B(0,h+3.788,.116,w+.021,.227,.48,limestone)
       B(0,h+14.221,-.654,w,1.205,1.188,edgeSteel)
       B(0,h+3.92,1.616,12.624,.821,3.293,night)
       if(!near){
         B(0,h+1.65,.014,19.816,3.628,.121,onyx);return
       }
       B(0,h+3.471,1.616,12.497,.086,3.087,0xe9d7b2)
       B(0,h+4.311,1.716,12.672,.123,3.249,onyx)
       print('theatre',0,h+4.718,3.289,11.552,1.113)
       for(let i of S){
          B(i*6.206,h+4.414,1.617,.246,1.489,3.322,cutout)
          print(i===1?'bill1':'bill0',i*6.339,h+4.414,1.617,3.194,1.412,i*half)
          R(i*4.711,h+5.741,.189,i*4.711,h+4.312,3.215,.042,gun,5)
       }
       if(fine){
          for(let i=-21;i<=21;i++)P(i*.278,h+3.893,3.276,.093,.093,0xffe5be)
          for(let i=-4;i<=4;i++)B(i*1.321,h+3.413,1.616,.105,.05,2.763,0xf6e9cf)
          for(let i=-27;i<=27;i++)B(i*.473,h+12.806,.514,.246,.165,.209,limestone)
       }
       for(let i of S){
         const x=i*11.274
         B(x,h+1.413,.025,2.413,3.54,.118,cutout)
         arc(x,h+2.892,.109,1.214,.598,.098,mortar,9)
         B(x,h+6.155,.052,1.347,2.963,.196,cutout)
         arc(x,h+7.669,.156,.699,.795,.118,mortar,9)
         B(x,h+4.723,.277,1.921,.183,.833,limestone)
         B(x,h+5.031,.216,.532,.446,.539,limestone)
         colm(x,.279,h+5.127,h+5.754,.335,mortar,8)
         colm(x,.279,h+5.578,h+6.412,.494,limestone,8)
         colm(x,.279,h+6.416,h+6.68,.431,mortar,8)
         if(fine){
           R(x,h+10.377,-.027,x,h+10.377,.241,.682,limestone,14)
           R(x,h+10.377,.248,x,h+10.377,.295,.516,mortar,14)
           R(x,h+10.377,.295,x,h+10.377,.34,.266,cream,12)
         }
         if(i>0)print('stage',x,h+2.085,.123,1.82,.432)
         B(x,h+1.561,.109,.072,2.884,.108,onyx)
         B(i*10.063,h+3.207,.361,.256,.572,.312,bronze)
         B(i*10.063,h+3.209,.525,.198,.432,.208,0xffeccb)
       }
       function sash(u,h0,w,h1,double){
          const m=(h0+h1)*.5
          B(u,m,.021,w+.238,h1-h0+.23,.264,mortar)
          P(u,m,.164,w,h1-h0,glass)
          P(u,m,.174,w-.121,h1-h0-.125,pane)
          B(u,h0-.055,.13,w+.52,.173,.391,limestone)
          if(double){
             const v=w*.507
             arc(u,h1,.169,v,.94,.126,limestone,11)
             let curve=new T.CircleGeometry(1,12,0,PI)
             k.add(curve,glass,M.makeScale(v,.94,1).setPosition(u,h1,.166))
             for(let i=-1;i<=1;i++)P(u+i*w*.241,h1+.397,.19,.048,.79,limestone)
             P(u,h1+.391,.194,1.426,.051,limestone)
             P(u,h1+.718,.194,1.011,.051,limestone)
          }
          for(let j=-2;j<=2;j++)P(u+j*w*.241,m,.195,.047,h1-h0+.039,creamTile)
          for(let j=0;j<=4;j++)P(u,h0+(h1-h0)*j*.25,.198,w,.054,creamTile)
       }
       for(let j=-2;j<=2;j++){
         const u=j*3.817,y=lev(u)-.021
         const span=1.946,mid=(h+3.03+y)*.5,hs=h+3.043-y
         B(u,(h+3.168+y)*.5,.062,span+.433,hs+.39,.381,limestone)
         B(u,mid,.213,span,hs,.124,cutout)
         B(u,h+3.144,.224,span+.489,.324,.203,creamTile)
         for(let i of S){
            const a=u+i*.46
            P(a,mid+.341,.283,.749,1.337,glass)
            P(a,mid+.341,.297,.727,1.329,pane)
            P(a,mid-.771,.283,.674,.711,0x3d3028)
            B(u+i*.206,mid-.144,.341,.063,.52,.142,bronze2)
            if(fine)for(let l=-1;l<=1;l++)P(a,mid+.341+l*.373,.318,.787,.063,cutout)
         }
         if(j<2){
            const a=u+1.911
            B(a,mid+.05,.168,.972,1.376,.15,bronze2)
            print(j%2?'bill0':'bill1',a,mid+.05,.252,.912,1.315)
         }
         const l=j===0
         if(l)print('number',u,h+3.158,.345,1.812,.287)
         sash(u,h+4.597,1.588,h+6.245,false)
         B(u,h+6.577,.163,.286,.364,.25,limestone)
         if(abs(j)<2){
           sash(u,h+7.501,1.552,h+10.057,true)
           B(u,h+10.962,.184,.296,.419,.197,limestone)
         }else{
           arc(u,h+10.007,.059,.875,.924,.105,limestone,10)
           B(u,h+7.413,.098,2.059,.184,.415,limestone)
         }
       }
       for(let i of S){
         const u=i*7.911
         B(u,h+4.143,.403,3.164,.198,.964,limestone)
         B(u,h+5.179,.736,3.221,.084,.112,iron)
         for(let j=-8;j<=8;j++)P(u+j*.189,h+4.657,.797,.052,.995,iron)
       }
     })
   }

   // Anita’s Way is a public path under the block. Build its two walls
   // independently from the tower so no concealed box intersects the walk.
   const gateN=pathStart,gateS=57.187,gateZ=(gateN+gateS)*.5,span=arcadeE-arcadeW,
     pathD=gateS-gateN,overhead=25.247
   function arcadeFloor(){
     const gutter=k.finish('bluestone'),pavers=k.finish('granite')
     // Continue to the actual sidewalk surface. The surveyed lot extends
     // another 4 m south past the roof, with a recessed base underneath.
     const rows=near?34:8,n=near?8:2,dx=span/n,dz=(pathEnd-pathStart)/rows
     const pt=(i,j)=>{
       const z=pathStart+dz*j,flare=max(0,min(1,(z-57.167)/3.541))
       const x=arcadeW+i*dx+(i===0?-.692:i===n?.804:0)*flare
       return [x,galleryFloor(k,x,z),z]
     }
     let line=Array.from({length:n+1},(_,i)=>pt(i,0))
     for(let j=0;j<rows;j++){
       const next=line.map((_,i)=>pt(i,j+1))
       for(let i=0;i<n;i++){
         const dark=near&&(!i||i===n-1||!((j+2)%8))
         face(line[i],next[i],next[i+1],line[i+1],dark?gutter:pavers,dz,dx)
       }
       line=next
     }
     for(let side of S){
       const j=side>0?rows:0
       for(let i=0;i<n;i++){
         const v=side>0?i:n-i,a=pt(v,j),b=pt(v+side,j)
         face([a[0],a[1]-.114,a[2]],[b[0],b[1]-.114,b[2]],b,a,pavers,dx,.114)
       }
     }
   }
   function arcadeRoof(){
     soffit(arcadeX,gateZ,span+.191,pathD,overhead,true)
     B(arcadeX,overhead+2.411,gateZ,span+.419,4.064,pathD-.139,gun)
     for(let s of S){
       G(arcadeX,overhead,s>0?gateS:gateN,s>0?0:PI,()=>{
         B(0,3.811,.044,span+.266,7.473,.366,slates)
         B(0,.095,.238,span+.618,.201,.731,satin)
         B(0,7.546,.065,span+.374,.098,.538,satin)
         B(0,-.484,-.713,6.624,.977,.266,night)
         print('arcade',0,-.486,-.562,5.603,.848)
         if(!near)return
         for(let j=-3;j<=3;j++)B(j*1.446,3.863,.222,.061,7.295,.111,edgeSteel)
         for(let j=0;j<12;j++)B(0,.399+j*.624,.241,span+.312,.077,.101,silver)
         for(let j=-3;j<=3;j++)B(j*1.129,-.024,.525,.043,.164,1.953,gun)
         for(let j of S){
           B(j*4.594,-3.199,-.535,.237,12.318,1.274,0x853c2c)
           B(j*4.46,-4.755,-.217,.103,9.412,.15,silver)
         }
       })
     }
     if(!near)return
     for(let s of S){
       B(arcadeX+s*3.801,overhead-.222,gateZ,.192,.161,pathD-.25,bronze)
       for(let j=0;j<34;j++){
         const z=gateN+1.058+j*1.679
         B(arcadeX+s*3.805,overhead-.358,z,.219,.152,.274,0xffebc4)
       }
     }
   }
   function arcadeWalls(){
     for(let s of S)G(s>0?arcadeE:arcadeW,overhead,gateZ,-s*half,()=>{
       B(0,-4.995,-.817,pathD,10.051,1.562,0x573928)
       if(!near)return
       B(0,-2.234,.005,pathD-.331,4.51,.204,0x8a4a2c)
       B(0,-4.683,.076,pathD-.22,.187,.38,satin)
       B(0,-7.185,-.019,pathD-.312,4.855,.125,0x58514b)
       for(let j=0;j<19;j++)P(0,-.201-j*.23,.114,pathD-.331,.036,0x623b28)
       for(let j=-8;j<=8;j++){
         const u=j*3.347
         B(u,-7.155,.071,.092,4.822,.207,edgeSteel)
         if(!((j+8)%4)){
           B(u,-6.908,.262,.191,4.087,.136,night)
           B(u,-5.16,.362,.226,.569,.137,cream)
         }
       }
       if(s>0){
          for(let i=-1;i<=1;i++){
             const u=i*12.605-2.001
             B(u,-6.983,.164,9.765,3.131,.138,onyx)
             print(i?'mural':'bill1',u,-6.979,.245,9.633,3.021)
          }
          doors(19.721,-8.973,2.819,edgeSteel)
          print('stage',19.721,-5.456,.331,3.252,.611)
       }else{
          for(let i=-3;i<=3;i++){
            const u=i*6.337
            B(u,-7.154,.142,5.794,4.145,.084,onyx)
            print(i%2?'coffeeBar':'lounge',u,-7.124,.202,5.526,3.94)
            P(u,-7.158,.224,5.628,4.039,pane)
          }
          P(-25.167,-6.533,.18,4.358,1.134,night)
          print('station',-25.167,-6.542,.189,3.371,.76)
       }
     })
     if(near)for(let j of S){
       const z=gateZ+j*10.874
       B(arcadeX,overhead-1.801,z,4.587,.871,.148,night)
       for(let i of S){
         print(i>0?'43':'42',arcadeX,overhead-1.804,z+i*.089,4.399,.736,i>0?0:PI)
         B(arcadeX+1.802*i,overhead-.776,z,.044,1.559,.044,iron)
       }
     }
   }

   // 1095 Sixth. The clocks continue round the northwest return over
   // the watch-shop windows. The food market is further down Sixth.
   const porcelain=0xd7d5cd,steelLine=0x929d9c
   function caseDoor(u,y,w,automatic){
      const trim=automatic?satin:0x7e6956,rail=automatic?0x404d4e:0x443631
      G(u,y,0,0,()=>{
         B(0,-.071,-.951,w,.209,2.379,rail)
         B(0,.039,.138,w-.031,.031,.208,silver)
         B(0,.042,-1.636,w-.17,.027,2.746,0x2c2e2d)
         B(0,3.159,.041,w+.174,.212,.41,trim)
         B(0,3.024,.041,w-.13,.076,.237,rail)
         B(0,2.989,.116,w-.194,.04,.146,0xffedce)
         B(0,3.223,-1.884,w,.112,3.548,satin)
         for(let s of S){
            B(s*(w*.5-.046),1.555,.006,.143,3.212,.226,trim)
            B(s*.044,1.541,.038,.068,3.024,.151,rail)
            B(s*w*.245,.167,.041,w*.447,.236,.166,trim)
            B(s*w*.249,1.103,.039,w*.444,.057,.149,rail)
            B(s*w*.247,2.919,.039,w*.442,.082,.163,silver)
            B(s*w*.245,1.539,.031,w*.299,.034,.127,cream)
            B(s*w*.247,1.595,.032,w*.244,.014,.128,white)
            if(automatic){
               B(s*w*.241,1.519,.083,.088,3.006,.187,trim)
               B(s*w*.123,1.733,.074,.412,.131,.079,jade)
               print('market',s*w*.124,1.737,.122,.387,.099)
               B(s*(w*.5-.498),1.169,-1.219,.132,2.372,.149,steelLine)
               B(s*(w*.5-.497),1.171,-1.115,.082,2.266,.081,edgeSteel)
               B(s*(w*.5-.489),1.938,-1.059,.069,.073,.039,0xb6e4ca)
            }else{
               R(s*.221,.883,.219,s*.221,1.841,.219,.029,gold,8)
               for(let y of [1.011,1.696])R(s*.221,y,.077,s*.221,y,.213,.017,trim,7)
            }
         }
         if(automatic){
            // Framed inner lobby, warm strip lighting and a compact
            // magazine rack beyond the sensors. Close the bright
            // seam between the produce plinths and the recessed mat.
            B(0,-.062,-2.784,w+.157,.17,1.692,0x2c2c26)
            B(0,1.35,-3.694,w-.139,2.96,.109,0x4b3729)
            B(0,2.314,-3.591,w-.14,.547,.173,0x2b4937)
            B(0,2.624,-3.538,w-.087,.081,.257,wood)
            B(0,2.654,-3.497,w-.108,.035,.183,0xfff0bf)
            print('market',0,2.331,-3.471,2.924,.353)
            B(0,1.168,-3.457,1.824,1.749,.193,0x211e19)
            print('shelf0',0,1.243,-3.333,1.787,1.599)
            B(0,1.08,-3.252,.048,2.006,.091,wood)
            for(let s of S){
               const x=s*1.291
               B(x,1.187,-3.541,.564,1.805,.107,jade)
               print('produce',x,1.339,-3.442,.533,.713)
               B(x,.548,-3.211,.688,.918,.63,wood)
               B(x,1.037,-3.196,.7,.078,.689,cream)
               B(x,1.252,-3.085,.417,.361,.094,gun)
               B(x,1.247,-3.021,.397,.297,.046,0x648098)
               B(s*(w*.5-.241),2.977,-1.491,.146,.048,2.644,0xefd69e)
            }
            B(0,3.117,.276,.384,.132,.144,ink)
            B(0,3.118,.356,.165,.066,.024,night)
            B(0,3.312,.372,w+.331,.09,.943,iron)
            B(0,3.347,.793,w+.386,.133,.142,satin)
         }else{
            B(0,3.332,.166,w+.241,.047,.441,rail)
            B(0,3.271,.359,w+.267,.073,.075,gold)
         }
      })
   }
   function marketBoard(){
      // Match the collision to the two splayed pairs of legs. It stands
      // beneath the entry sign on the store side of the through path.
      const x=-639.684,z=137.906
      G(x,grade(x,z)+.026,z,half-.119,()=>{
         for(let s of S){
            for(let t of S)B(.308*t,.586,.131*s,.055,1.206,.053,wood,0,-s*.182)
            B(0,.672,.113*s,.541,.886,.041,0x553321,0,-s*.182)
            print(s>0?'weekend':'produce',0,.674,.139*s,.519,.809,s<0?PI:0,-.182)
            B(0,.239,.186*s,.631,.07,.061,wood,0,-s*.182)
         }
         B(0,1.151,0,.69,.067,.123,0xa77955)
         for(let t of S)R(t*.31,.418,-.153,t*.31,.418,.153,.017,edgeSteel,5)
      })
   }
   function jeweller(x,y,p,i,side){
      // Individual watch stands sit inside a shallow lit case. Leave
      // the centre of each return clear for the pair of doors.
      const burl=0x63422c,ivory=0xe9dbbf
      const W=p*.901
      B(x,y+.371,-1.061,W,.556,.879,burl)
      B(x,y+.516,-1.061,W+.034,.237,.907,creamTile)
      B(x,y+.888,-1.055,W-.094,.627,.781,0x8e745d)
      B(x,y+1.177,-1.046,W+.069,.069,.954,ivory)
      B(x,y+1.137,-.558,W-.057,.026,.037,0xffdeb1)
      B(x,y+.821,-.635,W-.156,.427,.138,0x4c382b)
      B(x,y+1.778,-1.413,W,.996,.087,0x5a4534)
      B(x,y+2.257,-1.079,W+.045,.089,.887,iron)
      B(x,y+2.201,-1.019,W-.076,.041,.609,0xffdeb7)
      for(let s of S)B(x+s*(W/2-.046),y+1.765,-1.367,.047,1.229,.056,gold)
      if(i%3===1){
         B(x,y+1.778,-1.349,1.071,.939,.079,bronze2)
         print('timepiece',x,y+1.779,-1.294,1.013,.907)
      }
      for(let j=-1;j<=1;j++){
         const a=x+j*.659,tag=j===0&&i%3!==1,h=tag?.289:.146
         const c=(i+j)&1?ivory:0x3b3531,m=i%2?bronze2:steelLine
         B(a,y+1.235,-.898,.473,.078,.444,c)
         B(a,y+1.269+h*.5,-.933,.229,h,.201,c,0,-.146)
         B(a,y+1.311+h,-.91,.292,.221,.162,tag?burl:ivory,0,-.259)
         B(a,y+1.307+h,-.815,.089,.206,.188,j%2?ink:m,0,-.346)
         B(a+.151,y+1.285,-.694,.108,.093,.034,white,0,-.31)
         if(fine){
            R(a,y+1.282+h,-.752,a,y+1.299+h,-.674,.066,m,10)
            R(a,y+1.299+h,-.68,a,y+1.302+h,-.662,.054,c===ivory?ink:cream,10)
         }
      }
      if(i%2){
         // Hanging campaign and narrow lamp immediately behind the case.
         const u=x+(side?-.42:.42)
         B(u,y+2.449,-2.428,1.417,1.634,.108,0x302f30)
         print('timepiece',u,y+2.44,-2.36,1.336,1.465)
         for(let t of S)R(u+t*.549,y+3.199,-2.437,u+t*.549,marketTop-6.973,-2.437,.011,gun,4)
      }
   }
   function marketCases(rail,level){
      // Timber produce crates, price rails and the back of a checkout.
      // A low-polygon fruit shape is baked with the shop instead of
      // creating a mesh or material for every piece of produce.
      const fruit=new T.IcosahedronGeometry(1,0),rand=k.rng(1095421)
      const berry=(x,y,z,w,h,d,c)=>k.add(fruit,c,M.makeScale(w,h,d).setPosition(x,y,z))
      for(let i of [2,3,4,7,8]){
         const p=59.5/23,u=(i-11)*p,y=level(u)+.151
         const left=i<7
         const pale=0xb38450,rich=0x755034,timber=0x54371f
         // Base, warm wood slats and two rows of wire-fronted crates.
         const w=i===7?1.567:2.144,v=i===7?-1.787:-1.538
         B(u,y+.371,v,w,.741,1.081,timber)
         B(u,y+.091,v+.506,w-.044,.141,.159,ink)
         for(let row=0;row<4;row++)
            B(u,y+.217+row*.139,v+.563,w-.061,.117,.083,row%2?pale:wood)
         B(u,y+.736,v,w+.056,.071,1.119,rich)
         for(let r=0;r<2;r++){
            const z=v+.271-r*.541,b=y+.764+r*.218
            B(u,b-.04,z,w,.117+r*.261,.516,0x362a21)
            B(u,b+.099,z+.258,w+.023,.147,.048,rich)
            B(u,b+.168,z+.271,w+.066,.031,.063,pale)
            for(let t of [-1,0,1])B(u+(w*.5-.019)*t,b+.143,z,.039,.241,.539,wood)
            for(let t of S){
               const x=u+t*w*.253,col=[
                  [0xd4a939,0xba8835,0xe3b35b],[0xb65738,0x9a3520,0xbf412d],
                  [0x8ba23d,0x75863c,0xaeb849],[0xc35e23,0xe4863a,0xf2a85b],
                  [0x516c3a,0x76944b,0x65833d],[0x952d37,0xa9463d,0x82323a]
               ][(i+r+2+t)%6]
               const count=fine?4:3
               for(let n=0;n<count;n++)for(let k=0;k<(fine?3:2);k++){
                  const a=x+w*.433*((n+.5)/count-.5)
                  const h=.103+.027*rand(),d=z+(k-1)*.146
                  berry(a,b+.167+.041*rand(),d,.104+.022*rand(),h,.113,col[floor(rand()*3)])
               }
               B(x,b+.133,z+.306,.256,.113,.02,jade,0,-.113)
               B(x,b+.139,z+.324,.173,.062,.011,white,0,-.113)
            }
         }
         if(i===3||i===8){
            const h=y+2.338
            B(u,h,v-.076,1.016,1.211,.106,iron)
            print('produce',u,h,v-.014,.903,1.142)
            for(let t of S)R(u+t*.409,h+.599,v-.077,u+t*.409,rail-.631,v-.077,.012,gun,5)
         }else{
            B(u,y+1.832,v-1.297,1.896,1.386,.376,timber)
            for(let j=0;j<3;j++){
               const base=y+1.27+j*.47
               B(u,base,v-1.12,1.938,.062,.411,pale)
               for(let n=0;n<(fine?8:4);n++){
                  const X=u+((n+.5)/(fine?8:4)-.5)*1.782
                  const shade=[0x4f8958,0xda913e,0xb64626,0x856342][(i+j+floor(n*.56))%4]
                  B(X,base+.215,v-1.046,.171,.357,.187,shade)
                  B(X,base+.221,v-.941,.119,.114,.017,cream)
               }
            }
         }
         if(i===4){
            B(u,rail-1.436,-2.264,.712,.473,.189,jade)
            print('market',u,rail-1.434,-2.159,.637,.154)
         }
      }
      let x=-13.684,y=level(x)
      for(let t of S){
         B(x+t*1.996,y+1.21,-2.937,.641,2.143,.626,jade)
         B(x+t*1.996,y+2.287,-2.937,.679,.126,.677,white)
         B(x+t*1.99,y+1.465,-2.574,.509,.619,.121,iron)
         B(x+t*1.99,y+1.453,-2.503,.44,.477,.036,0xdbe4d7)
         B(x+t*1.99,y+1.094,-2.393,.538,.047,.311,satin)
      }
   }
   function marketFront(w,level,avenue){
      const top=marketTop,rail=marketTop-6.275,clockStart=avenue?13.286:-22.797,
          clockEnd=avenue?w*.5:-4.892,n=round(w/2.58),p=w/n
      const corner=avenue?0:4*p,cx=-.5*corner,run=w-corner
      B(0,top-.802,-1.877,w,1.579,3.58,satin)
      B(cx,rail+.181,-1.874,run,1.501,3.849,porcelain)
      B(cx,rail-.658,-1.811,run,.141,3.667,steelLine)
      B(0,top-.217,-.01,w,.161,.172,lightSteel)
      // Stop the thin W 42nd rails inside the clock end cap.
      for(let d of [top-1.637,top-3.512,rail+.918,rail-.662])B(0,d,.061,avenue?w:w-.052,.089,.223,satin)
      const foot=level(0)-1.989
      if(!near){
         B(0,(foot+top)*.5,-.251,w-.036,top-foot,.366,glassBlue)
         B(0,rail+.11,.073,w,1.42,.063,porcelain)
         return
      }
      const axis=(clockStart+clockEnd)*.5,dist=clockEnd-clockStart
      const cuts=avenue?[[-13.668,4.537],[axis,2.893]]:[[axis,2.893]]
      const stretch=avenue?1:-1
      B(0,(foot+top)*.5,-4.538,w-7.317,top-foot,1.318,onyx)
      P(0,(foot+top)*.5,-.031,w,top-foot,pane)
      for(let i=0;i<n;i++){
        const u=(i+.5)*p-w*.5,y=level(u),corner=u*stretch>w*.5-7.483
        const shop=u>clockStart&&u<clockEnd
        if(!avenue&&i>=n-4){
          B(u-p*.5,(top+y)*.5,.039,.134,top-y+.997,.178,satin)
          continue
        }
        const solid=avenue?abs(u+3.278)<1.961||u< -25.38: u>9.581
        const mullion=i%2?steelLine:satin
        const gate=cuts.find(([x,w])=>abs(u-p*.5-x)<w/2+.028)
        const bottom=gate?level(gate[0])+3.159:y-.703
        B(u-p*.5,(top+bottom+.703)*.5,.034,.116,top-bottom+.703,.164,mullion)
        if(solid){
           B(u,(y+top-.088)*.5,-.281,p-.063,top-y+.081,.635,lightSteel)
           B(u,(y+rail-.79)*.5,-.001,p-.084,rail-y-.721,.186,porcelain)
           B(u,y-.014,-.004,p-.074,.39,.276,slates)
        }else{
           let l=u-p*.5,r=u+p*.5
           for(let [x,w]of cuts){
             if(u<x)r=min(r,x-w*.5)
             else l=max(l,x+w*.5)
           }
           if(r-l>.041){
              B((l+r)*.5,y-.232,-1.269,r-l-.009,.744,2.697,granite)
              B((l+r)*.5,y+.088,.047,r-l-.026,.177,.109,satin)
           }
           if(!corner||u*stretch<w*.5-3.79){
             print(shop?'lounge':i%2?'lounge':'coffeeBar',u,rail+2.734,-3.802,p+.004,3.751)
             print(shop?'coffeeBar':avenue&&u>0?'counter':'shelf'+(i%2),u,(y+rail-.523)*.5,-3.841,p+.004,rail-y+.221)
           }
           if(!shop&&avenue&&u<0){
             B(u,rail-1.08,-1.391,p*.715,.067,.362,0xffefda)
             if(fine&&i%3===1)print('market',u,rail+3.476,-1.253,p*.8,.473)
           }
           if(i%2===1&&fine){
             B(u,top-2.354,-1.668,.039,1.682,.039,onyx)
             colm(u,-1.668,top-3.29,top-2.934,.182,0xffebc6,6)
           }
        }
      }
      B(stretch*(w*.5-.27),top-5.514,-.209,.484,11.214,.523,satin)
      B(axis,rail+.086,.118,dist,1.686,.155,porcelain)
      B(axis,top-.968,.097,dist,1.261,.146,porcelain)
      for(let i=0;i<8;i++){
        const u=axis+(i-3.5)*(dist-4.896)/8+(i<4?-2.352:2.352)
        R(u,rail+.193,.196,u,rail+.193,.272,.62,edgeSteel,fine?22:12)
        R(u,rail+.193,.25,u,rail+.193,.298,.596,steelLine,fine?22:12)
        print('dial'+(avenue?i:i+8),u,rail+.049,.307,1.576,1.546)
      }
      print('watch',axis,rail+.094,.228,4.322,1.103)
      print('sales',axis-(avenue?4.18:0),top-.929,.193,7.572,1.265)
      if(avenue){
        print('three',axis+3.546,top-.974,.188,7.045,.802)
        B(6.883,rail-.698,-.257,12.69,.369,1.838,slates)
        print('salesSky',6.86,rail-2.744,-.82,12.528,6.383)
        doors(6.82,level(6.82),3.848,satin)
        const u=-13.668
        B(u,rail+.201,.172,17.611,1.882,.289,porcelain)
        print('market',u,rail+.222,.348,16.612,1.504)
        caseDoor(u,level(u),4.537,true)
        for(let s of S)B(u+8.563*s,rail+.192,.338,.031,1.663,.041,jade)
      }
      caseDoor(axis,level(axis),2.893,false)
      if(!avenue){
        const u=(w-corner)*.5,y=level(u)
        print('jewel',u-1.038,(y+top-.53)*.5,-2.372,corner-.17,top-y-.33)
        print('pandora',u,top-3.02,.127,5.447,1.531)
        B(u,y+3.548,.064,5.351,1.019,.355,porcelain)
        print('pandora',u,y+3.542,.257,4.967,1.019)
        doors(u,y,3.745,lightSteel)
        for(let i of S){
          const d=u+i*3.462
          B(d,y+.481,-.969,2.239,1.275,1.431,creamTile)
          B(d,y+1.155,-.969,2.288,.091,1.475,cream)
          B(d,y+1.449,-1.003,1.983,.434,.339,0xfaf8ef)
        }
      }
      phases(function clockWindows(){
         for(let i=0;i<n;i++){
            const u=(i+.5)*p-w*.5
            if(u<=clockStart||u>=clockEnd||abs(u-axis)<2.478||!avenue&&i===0)continue
            jeweller(u,level(u),p,i,avenue)
         }
      })
      if(avenue)phases(function produceDisplay(){marketCases(rail,level)})
   }
   function plazaReturn(){
      if(!near)return
      // The 110 W 42nd store turns the corner onto the public plaza.
      side(-685.889,121.091,-half,59.401,(w,lev)=>{
        const top=marketTop,y=lev(-24.1),a=-21.89
        P(0,top-6.069,.012,w,12.245,pane)
        print('jewel',a+.217,(y+top-.523)*.5,-2.599,12.905,top-y-.299)
        print('pandora',a,top-3.078,.113,5.579,1.423)
        B(0,top-.836,-1.874,w,1.581,3.655,satin)
        for(let m=0;m<23;m++){
          const x=(m-11.5)*w/23
          B(x,top-6.249,.028,.12,12.579,.132,satin)
          if(m===4)B(x-.176,y+.627,-1.093,4.357,1.332,.67,porcelain)
          if(m>7&&m%3===1){
             print(m%2?'counter':'lounge',x,top-7.941,-2.412,7.741,6.312)
             B(x,top-10.579,-1.871,6.649,.917,1.063,satin)
          }
        }
        for(let h of [1.749,3.728,5.819,7.789])B(0,top-h,.089,w,.116,.164,satin)
        B(6.318,top-3.811,-.367,41.013,4.013,.597,lightSteel)
        B(2.765,top-5.893,.59,17.933,.362,2.677,edgeSteel)
        B(2.765,top-5.586,.579,17.776,.182,2.55,lightSteel)
        print('three',2.765,top-4.693,.168,10.318,1.287)
        doors(2.765,deckY,4.821,satin)
      })
   }
   // Three Bryant Park's West 41st return. The glass and aluminium
   // grid turns both corners. The middle of this block is a service
   // frontage rather than another retail entrance.
   function marketDelivery(){
      const W=45.566,p=W/18,x=-663.076,z=150.802,a=-.00041
      const top=marketTop,rail=top-6.275,head=rail-.693
      if(!near){
         B(x,top-6.388,z-.188,W-.023,12.899,.286,edgeSteel)
         B(x,rail+.017,z-.063,W,1.377,.153,satin)
         for(let i=0;i<=18;i++)B(x+(i-9)*p,top-6.224,z-.037,.126,12.651,.211,steelLine)
         return
      }
      side(x,z,a,W,(w,lev)=>{
         const alloy=0x788184,red=0xb93428,amber=0xd7a740
         const axis=i=>(i-9)*p
         // Opaque backpan for the service cores. At the ends the surface
         // recedes to allow a view into the lobby or market case.
         B(0,top-6.446,-3.178,w-.067,13.333,.254,gun)
         B(0,top-.811,-.88,w-.044,1.542,1.694,satin)
         B(0,rail+.127,-.711,w-.05,1.453,1.231,lightSteel)
         B(0,head-.04,-1.493,w-.046,.129,2.871,edgeSteel)
         for(let t of [top-.209,top-1.637,top-3.512,rail+.918,head])
            B(0,t,.034,w-.089,.116,.157,satin)
         for(let i=0;i<18;i++){
            const x=axis(i+.5),d=top-rail-2.634
            if(i<4||i>=15){
               P(x,top-3.471,-.043,p-.064,3.668,pane)
               print(i<4?'lounge':i%2?'coffeeBar':'shelf1',x,top-3.474,-2.372,p-.05,3.739)
               B(x,top-2.006,-.932,p-.012,.119,1.732,cream)
               B(x,top-2.101,-.912,.721,.066,.133,0xffebc6)
            }else{
               B(x,top-3.471,-.169,p-.042,3.69,.162,night)
               for(let j=0;j<17;j++)
                  B(x,top-1.82-j*.207,-.073,p-.077,.104,.106,j%2?edgeSteel:alloy,0,.156)
               if(i%2)B(x,top-3.461,-.015,.037,d,.071,steelLine)
            }
            B(x,rail+.111,-.051,p-.084,1.398,.046,i%5?porcelain:satin)
         }
         for(let i=0;i<=18;i++){
            const u=axis(i),full=i!==11&&(i<=4||i>=10||i%2===0)
            const y=full?lev(u)-.371:head
            B(u,(top+y)*.5,-.032,i===0||i===18?.16:.109,top-y,.263,steelLine)
            B(u,(top+y)*.5,.104,.081,top-y-.062,.036,satin)
         }
         function freight(){
            // Three articulated roller shutters behind deep side returns.
            // Vary the vision panel band, toe plates and adjacent rails.
            const w=p*2
            for(let j=0;j<3;j++){
               let x=axis(5+j*2),y=lev(x),h=4.234-j*.052
               B(x,y+1.971,-.859,w-.496,5.012,.312,dark)
               B(x,y+h*.486,-.56,w-.744,h+.224,.153,j===1?0x515c5c:edgeSteel)
               B(x,y-.156,-.251,w-.649,.33,.679,granite)
               B(x,y+.116,-.406,w-.736,.155,.182,iron)
               B(x,y+.16,-.311,w-.771,.036,.021,silver)
               for(let i=0;i<36;i++){
                  let z=y+.278+i*(h-.42)/35
                  B(x,z,-.473,w-.787,.018,.051,i%6?alloy:steelLine,0,.207)
               }
               for(let d of S){
                  const u=x+d*(w*.5-.374)
                  B(u,(head+y-.327)*.5,-.647,.147,head-y+.367,1.284,edgeSteel)
                  B(u-d*.076,y+2.139,-.372,.073,4.217,.153,night)
                  B(u-d*.144,y+.427,-.162,.154,.983,.274,iron)
                  B(u-d*.161,y+.748,-.014,.137,.167,.053,0x262925)
                  B(u-d*.173,y+.763,.012,.108,.039,.026,amber)
               }
               for(let i=-1;i<=1;i++){
                  const u=x+i*1.052
                  B(u,y+1.936,-.413,.967,.409,.103,gun)
                  B(u,y+1.936,-.344,.916,.356,.066,dark)
                  P(u,y+1.933,-.301,.85,.307,pane)
               }
               B(x,y+h+.181,-.249,w-.719,.476,.668,iron)
               B(x,y+h+.244,-.019,w-.771,.248,.334,alloy)
               B(x,(head+y+h+.295)*.5,-.317,w-.498,head-y-h-.333,.537,satin)
               B(x,y+h-.049,-.289,2.889,.073,.151,0xfddfb3)
               if(!j){
                  B(x,head-.411,.088,w-.831,.721,.086,iron)
                  print('dock',x,head-.412,.139,w-1.081,.623)
               }
            }
            for(let i=0;i<=3;i++){
               const u=axis(4+i*2),y=lev(u)
               B(u,(head+y-.253)*.5,-.472,.592,head-y+.271,1.153,satin)
               B(u,y+.374,-.019,.624,1.094,.292,alloy)
               B(u,y+.948,.008,.628,.078,.313,steelLine)
               B(u,y+1.912,.121,.446,.417,.036,ink)
               print(i%2?'notice':'receipt',u,y+1.911,.149,.409,.36)
               B(u,head-.679,.096,.281,.361,.128,iron)
               B(u,head-.689,.188,.174,.22,.095,i%2?amber:red)
               if(i===1||i===2){
                  colm(u,.206,y-.121,y+1.131,.104,amber,9)
                  for(let t of [.216,.843])colm(u,.206,y+t,y+t+.086,.108,ink,9)
                  colm(u,.206,y+1.108,y+1.155,.107,edgeSteel,9)
               }
            }
            const u=axis(9),h=rail+.124
            B(u,h,.156,p*3.64,.853,.091,lightSteel)
            print('three',u,h,.21,p*3.442,.647)
         }
         function office(){
            // Brief glazed vestibule, recessed utility leaves and a
            // screened grille under the mechanical band.
            const x=axis(11),y=lev(x),h=head-y
            B(x,y-.189,-1.589,p*2-.197,.419,3.187,granite)
            B(x,y+h/2,-2.614,p*2-.319,h-.044,.31,gun)
            print('brushed',x,y+1.351,-2.446,p*2-.426,2.647)
            B(x,y+3.417,-1.283,p*2-.113,.147,2.357,alloy)
            B(x,y+3.316,-1.262,2.46,.074,.522,0xffe9c3)
            P(x,y+h/2,-.179,p*2-.109,h-.043,pane)
            B(x,y+2.879,-.012,p*2-.141,.432,.203,iron)
            print('service',x,y+2.874,.109,2.136,.408)
            B(x,y+3.184,.229,p*2-.233,.167,.986,edgeSteel)
            B(x,y+3.263,.644,p*2-.211,.081,.176,lightSteel)
            for(let d of S){
               const u=x+d*.511
               B(x+d*1.038,y+1.34,-.048,.133,2.777,.18,satin)
               B(x+d*.046,y+1.327,-.037,.079,2.693,.183,steelLine)
               B(u,y+.178,-.016,.919,.244,.152,gun)
               B(u,y+.98,-.049,.957,.103,.136,steelLine)
               B(x+d*.198,y+1.298,.144,.031,1.17,.058,edgeSteel)
               for(let t of S)B(x+d*.198,y+1.302+t*.474,.066,.058,.073,.187,satin)
               B(x+d*1.604,y+1.334,-1.938,.887,.719,.983,alloy)
               B(x+d*1.604,y+1.733,-1.938,.945,.087,1.015,creamTile)
            }
            const a=axis(13.5),w=p*3-.168,H=head-lev(a)
            B(a,head-H*.52,-.456,w,H*1.093,.613,satin)
            for(let j=0;j<3;j++){
               const x=a+(j-1)*p,t=lev(x)
               B(x,t+.256,-.114,p-.133,.875,.184,edgeSteel)
               if(j===1){
                  for(let d of S){
                     B(x+d*.518,t+1.357,-.077,1.016,2.771,.117,alloy)
                     B(x+d*.139,t+1.173,.041,.049,.672,.176,iron)
                     for(let h of [.367,2.195])B(x+.917*d,t+h,-.009,.113,.226,.062,silver)
                     B(x+d*.531,t+.132,.013,.922,.241,.075,steelLine)
                  }
                  B(x,t+2.751,-.011,2.114,.125,.196,gun)
               }else{
                  B(x,t+1.949,-.051,p-.356,2.613,.174,gun)
                  for(let i=0;i<29;i++)B(x,t+.738+i*.088,.024,p-.449,.039,.087,alloy,0,.192)
                  B(x,t+1.945,.069,.041,2.577,.055,edgeSteel)
               }
               B(x,t+3.921,-.088,p-.186,.963,.16,satin)
               B(x,t+3.427,-.048,p-.228,.079,.163,steelLine)
            }
            // Small red pipe fittings stand off the central panel.
            for(let d of S){
               let u=a+.307*d
               R(u,y+3.197,-.173,u,y+3.197,.135,.132,red,8)
               R(u,y+3.197,.128,u,y+3.197,.205,.092,bronze2,8)
            }
         }
         function returns(){
            for(let i of [0,1,2,3,15,16,17]){
               const x=axis(i+.5),y=lev(x),h=head-y
               const wall=i===0||i===17||i===3
               if(wall){
                  B(x,(head+y-.144)*.5,-.196,p-.107,h+.301,.403,satin)
                  B(x,y+.229,-.031,p-.132,.748,.197,alloy)
                  B(x,y+.602,-.013,p-.11,.071,.236,steelLine)
                  for(let j=0;j<3;j++)B(x,y+1.687+j*1.16,.01,p-.097,.028,.037,edgeSteel)
                  if(i===17){
                     B(x,y+2.516,.046,1.792,1.117,.104,porcelain)
                     print('market',x,y+2.537,.119,1.641,.322)
                  }
               }else{
                  B(x,y-.106,-1.486,p-.051,.358,3.025,granite)
                  B(x,y+.134,-.039,p-.027,.206,.184,satin)
                  P(x,y+h*.5,-.119,p-.068,h,pane)
                  print(i<4?'lounge':'shelf'+(i%2),x,y+h*.488,-2.482,p-.023,h*.983)
                  B(x,y+1.299,-1.038,p-.316,.642,.898,i<4?steelLine:wood)
                  B(x,y+1.661,-1.098,p-.294,.068,.961,white)
                  B(x,y+3.069,-.144,p-.061,.132,.179,steelLine)
                  B(x,head-.422,-.951,p*.61,.071,.351,0xffedd1)
                  if(i>4)for(let t=0;t<8;t++){
                     const u=x+(t-3.5)*.229
                     colm(u,-1.068,y+1.699,y+2.083,.091,[0xd3aa4b,jade,0xc57d49,cream][t%4],7)
                     colm(u,-1.068,y+2.062,y+2.177,.042,jade,6)
                  }
               }
            }
         }
         phases(freight,office,returns)
      })
   }
   function thirdBryant(){
      B(-663.238,marketTop-6.386,121.82,37.747,12.837,51.085,night)
      B(-663.069,marketTop-.087,121.062,45.419,.314,59.269,satin)
      if(near)B(-685.615,marketTop-6.443,107.695,.301,12.79,3.455,satin)
      else B(-685.688,marketTop-6.443,121.072,.301,12.79,59.373,slates)
      phases(marketDelivery,marketBoard,function marketAvenue(){
         side(-640.275,121.06,half,59.5,(w,lev)=>marketFront(w,lev,true))
      },function marketWest42(){
         side(-663.082,91.342,PI-.00155,45.595,(w,lev)=>marketFront(w,lev,false))
      })
   }
   function lobbyCore(){
      B(-706.312,22.386,29.512,101.079,15.35,45.44,night)
      B(-699.955,ceiling-.069,30.269,119.31,.179,60.814,slates)
      B(-654.704,ceiling-.203,45.824,28.911,.151,31.019,slates)
      B(-649.082,ceiling-6.044,22.286,17.397,12.802,.318,creamTile)
   }
   if(near&&!materials.corners)phases(function drawCornerPage(){
     if(!materials.corners)cornersPage(k,materials,phases)
   })
   phases(lobbyCore,postRow,shadeFrames,lobbySouth,lobbyEast,fortyTwoTenants,deliveries,
          upperStreet,sondheim,arcadeFloor,arcadeRoof,arcadeWalls,thirdBryant,plazaReturn)
 }
 function bank(){
   const base=grade(-659,60.77),ceiling=base+11.95
   G(0,base,0,0,()=>{
     const slab=[[arcadeE,-.408],[arcadeE,57.167],[-759.207,60.708],[-640.257,61.401],[-639.881,.253]]
     tier(slab,far?-7:11.95,45.064,10,sky,false,1.449)
     const lo=[[-714,1.3],[-714,58],[-686,60],[-640.64,60],[-640.52,59.721],[-641,.37],[-669,2.008]]
     const mid=[[-714,2],[-714,57.7],[-685,60],[-640.72,60],[-640.53,59.721],[-641,.37],[-672,2.008]]
     const hi=[[-703.41,12.83],[-705.816,50.475],[-691.326,56.383],[-673.3,56.718],[-646.528,23.17],[-646.5,.57],[-660.191,2.008]]
     curtain(lo,mid,45.064,104.54,12,10,1.487,true)
     curtain(mid,hi,104.54,271.266,35,10,1.481,true)
     cap(hi,271.241,sky)
     const top=hi.map(([x,z])=>[x,272.3+(z-24)*.574+8.65,z])
     for(let i=0;i<hi.length;i++){
       let j=(i+1)%hi.length,[x,z]=hi[i],[u,v]=hi[j]
       face([x,271.3,z],[u,271.3,v],top[j],top[i],panel,round(hypot(x-u,z-v)/2),5,7,.477,.767)
       if(!far)R(...top[i],...top[j],.276,silver,5)
     }
     colm(-662,22,271,312,1.096,white,7)
     colm(-662,22,312,343,.62,white,7)
     colm(-662,22,343,365.76,.369,white,7)
     colm(-688,28,271,290,.347,iron,6)
     if(!far){
       for(let t of S)for(let u of S)R(-662+5.183*t,271,22+4.416*u,-662,302,22,.229,silver,5)
     }
   })
   const y=grade(-641,95)
   tier(rect(-685.89,91.37,45.566,59.372),y+(far?-6:10.655),y+189.82,11,silver,true,1.433)
   B(-663.05,y+189.86,121.056,45.65,1.255,59.431,silver)
   B(-664.8,y+191.087,120.33,22.01,3.81,32.684,slates)
   if(!far)crossingCorner(ceiling,y+10.655)
 }
 function west(){
   phases(bank,grace,park,streetEdge,function optometry(){
     building(1034197,[-459.604,60.23,0],23.262,6.07,1,sand,[19])
   },function salmon(){
     building(1034198,[-419.072,60.216,.001136],58.944,12.62,0,sand,[])
   })
 }
 function streetEdge(){
   const x=-574.86,z=60.384,y=grade(x,z)
   tier(rect(-606.52,30.044,63.411,30.349),y+(far&&!window.Landmarks?.twoBryant?-5:8.393),y+55.3,7,sky,true,1.62)
   tier(rect(-596.319,31.695,53.113,17.083),y+55.3,y+62.23,7,glass)
   if(!far&&!window.Landmarks?.twoBryant){
     B(-574.331,y+4.16,43.711,59.771,9.672,27.31,gun)
     for(let j=-1;j<=1;j++)shop(x+j*21.115,z,0,21.107,8.11,j===0?22:-1,silver,!j)
     shop(-606.55,45.079,-half,30.379,8.11,22,silver,true)
     B(x,y+8.063,z,63.489,.89,.564,silver)
     for(let i=-10;i<=10;i++)B(x+i*2.987,y+4.11,z+.25,.149,8.14,.461,silver)
   }
   // The narrow flag strip between the cadastral and sidewalk edges
   // continues below all three buildings. At SUNY the archived outline
   // follows the projected canopy and drops most of its forecourt.
   if(!far){
     const graniteFlag=k.finish('granite'),concrete=k.finish('concrete')
     const apron=(x0,x1,z0,z1,n,mat)=>{
        const w=(x1-x0)/n
        for(let j=0;j<n;j++){
           const x=x0+(j+.5)*w
           B(x,21.786,(z0+z1)*.5,w,.263,z1-z0,mat)
           if(near&&j)B(x-w*.5,21.918,(z0+z1)*.5,.009,.004,z1-z0-.006,0x7c786f)
        }
     }
     apron(-471.281,-447.906,59.927,62.226,15,graniteFlag)
     apron(-447.906,-388.952,59.906,62.221,39,concrete)
     apron(-388.952,-323.693,59.888,62.243,43,concrete)
     for(let i=0;i<3;i++){
       apron(-466.613,-452.261,62.226+1.561*i,i===2?66.766:63.787+1.561*i,10,graniteFlag)
       if(near)B(-459.437,21.922,62.226+1.561*i,14.333,.004,.012,0x6d6660)
     }
   }
 }
 function vanderbilt(){
   const y=grade(-78,55)
   G(-110.16,y,29.817,0,()=>{
     // Fourth-floor cantilever. The lower cuts open the terminal sight line
     // and become alternating wide and narrow tapering wall facets.
     const foot=[[-32.57,-30.26],[-32.57,29.87],[-22,29.87],[1,25.473],[31.84,20.49],[31.84,1.43],[30.44,1.43],[30.44,-30.26]]
     const lo=[[-32.85,-30.26],[-32.85,29.829],[-22,29.829],[1,29.829],[32.841,29.829],[32.841,1.43],[32.428,1.43],[32.428,-30.26]]
     const mid=[[-32.85,-30.26],[-32.85,29.829],[-22,29.829],[1,29.829],[32.841,29.829],[32.841,1.43],[32.428,1.43],[32.428,-30.26]]
     const hi=[[-23.337,-20.241],[-23.337,19.088],[-17.984,19.088],[1,19.088],[21.742,19.088],[21.742,1.43],[21.168,1.43],[21.168,-20.241]]
     if(far)curtain(foot,foot,-4,11.681,2)
     else{
       const podium=near&&window.VanderbiltLobby&&window.VanderbiltPlaza
       const madison=podium&&window.VanderbiltLobby.madison
       if(madison){
          B(-12.04,3.623,-8.592,25.914,14.646,35.004,gun)
       }else if(podium){
          B(-15.313,4.361,-4.131,32.42,13.194,45.672,glass)
          B(-15.296,9.074,-1.253,32.482,4.27,43.268,gun)
       }else{
          B(-.8,4.361,-4.131,58.67,13.194,45.672,glass)
          B(-1.9,9.074,-1.253,59.771,4.27,43.268,gun)
       }
       for(let j=0;j<foot.length;j++){
         if(podium&&j<=6&&(j>=3||madison))continue
         const a=podium&&j===7?[.793,-30.26]:foot[j],b=foot[(j+1)%foot.length]
         edge(a,b,w=>{
           B(0,10.825,-.417,w,1.953,1.056,iron)
           if(w>1.8)B(0,10.853,.125,w-.216,.235,.167,bronze2)
           if(w<1.875){B(0,5.218,-.248,w,10.514,.481,iron);return}
           B(0,5.272,-3.32,w,11.555,.167,gun)
           if(!near){B(0,5.334,-.33,w,11.722,.628,sky);return}
           const n=max(1,round(w/2.385)),step=w/n,signs=[5,5,1,0,3,4,0,0],key=signs[j]
           for(let i=0;i<n;i++){
              const x=(i+.5-n*.5)*step,door=abs(x)<3.066&&w>9.102
              B(x-step*.5,5.049,.04,.133,11.377,.314,silver)
              if(i%4===0)B(x-step*.5,4.839,-1.761,.582,11.847,.617,cream)
              B(x,9.85,-1.313,step-.051,.276,3.392,wood)
              B(x,9.725,-1.788,.149,.124,2.63,bronze2)
              B(x,4.352,-1.76,step,.475,3.284,gun)
              B(x,4.608,.013,step,.116,.389,bronze2)
              P(x,7.142,-.046,step,5.264,pane)
              B(x,7.126,-.557,.063,5.064,.186,silver)
              B(x,7.393,-1.462,.127,.127,2.712,silver)
              if(door){
                 B(x,1.909,-.42,step,3.922,.088,glass)
                 for(let s of S){
                    let u=x+s*step*.241
                    P(u,1.989,-.362,step*.455,3.798,pane)
                    B(x+.06*s,1.925,-.314,.101,4.191,.083,bronze2)
                    B(x+.243*s,1.445,-.235,.048,1.161,.065,gold)
                    B(x+.454*step*s,2.103,-.092,.101,4.186,.727,bronze)
                 }
              }else{
                 P(x,2.056,-.046,step,4.111,pane)
                 sign(key===5?40:43,x,2.106,-2.771,step,4.193)
                 B(x,.123,-.031,step,.333,.239,silver)
                 B(x,1.13,-1.4,step,.794,.768,wood)
              }
           }
           if(w>7){
             const W=min(12.382,w*.849)
             B(0,4.393,.265,W,.957,.219,dark)
             sign(key,0,4.393,.391,W*.941,.786)
             B(0,4.916,.754,W+.528,.154,2.316,bronze)
             if(key===3){
               B(0,3.721,1.763,7.523,.947,.331,ink)
               sign(2,0,3.71,1.951,7.144,.691)
               for(let t of S)B(t*3.267,4.471,1.757,.091,.713,.096,silver)
             }
           }
         })
       }
     }
     for(let j=0;j<lo.length;j++){
       let a=foot[j],b=foot[(j+1)%foot.length],c=lo[(j+1)%lo.length],d=lo[j]
       const step=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/1.541))
       face([a[0],11.681,a[1]],[b[0],11.681,b[1]],[c[0],24.091,c[1]],[d[0],24.091,d[1]],panel,step,2,7,.468,.884)
       if(near&&j>=1&&j<=4){
          for(let i=0;i<step;i++){
             const f=i/step
             R(a[0]+f*(b[0]-a[0]),11.681,a[1]+f*(b[1]-a[1])+.103,d[0]+f*(c[0]-d[0]),24.094,d[1]+f*(c[1]-d[1])+.103,.081,silver,4)
          }
       }
     }
     curtain(lo,mid,24.091,50.871,5,6,1.548,true)
     curtain(mid,hi,50.871,303.64,50,6,1.536,true)
     cap(hi,303.628,slates)
     // Three-floor observatory. Glass projection boxes and exterior lifts.
     const deck=rect(-22.627,-19.854,43.642,38.361)
     const summit=near&&window.VanderbiltPlaza&&window.VanderbiltSummit&&window.VanderbiltAir&&window.VanderbiltApres
     const top=summit?319.041+window.VanderbiltPlaza.Y-y:334.724
     curtain(deck,deck,303.572,top,summit?3:5,7,1.567,true)
     cap(deck,top-(summit?.083:.007),silver)
     if(!summit)for(let t of S){
       const x=-6.299+2.047*t
       B(-23.649,327.709,-6.984+t*2.09,2.138,3.166,3.436,sky)
       B(-23.649,326.144,-6.984+t*2.09,2.172,.174,3.486,cream)
       B(x,351.33,11.222,3.583,38.214,.622,slates)
       B(x,351+t*7.113,12.834,3.547,3.164,2.873,sky)
       if(!far)for(let s of S)B(x+s*1.856,351.33,11.52,.31,38.414,.436,silver)
     }
     const peak=(x,z,w,d,Y,H,even)=>{
       const r=rect(x,z,w,d),u=rect(x+.8,z+.917,w-1.621,d-1.879)
       curtain(r,u,Y,H,round((H-Y)/4.433),even?7:6,1.349)
       cap(u,H,silver)
       if(far)return
       for(let j=0;j<4;j++){
         const a=u[j],b=u[(j+1)%4],f=r[j],g=r[(j+1)%4]
         let p=(a,b,s,t)=>[a[0]+(b[0]-a[0])*s+t,a[1]+(b[1]-a[1])*s]
         const n=ceil((H-Y)/12)
         for(let i=0;i<n;i++){
            let s=i/n,t=(i+1)/n,y=Y+s*(H-Y)
            let [x,z]=p(f,a,s,0),[w,v]=p(g,b,s,0)
            const scale=u=>u*1.016
            R(scale(x),y,scale(z),scale(w),y,scale(v),.223,even?silver:white,4)
            let h=Y+t*(H-Y)
            let [tx,tz]=p(f,a,t,0),[tw,tv]=p(g,b,t,0)
            R(scale(x),y,scale(z),scale(tw),h,scale(tv),.223,cream,4)
            R(scale(w),y,scale(v),scale(tx),h,scale(tz),.217,silver,4)
         }
         R(f[0],Y,f[1],a[0],H,a[1],.408,silver,5)
       }
     }
     if(summit)peak(-17.211,-18.774,36.924,27.438,338.021,344.88,true)
     else peak(-21.891,-19.062,42.02,32.02,334.712,344.88,true)
     peak(-20.98,-17.846,25.207,summit?26.411:28.661,344.834,369.013,true)
     peak(3.74,-16.028,15.399,26.348,344.831,357.899,false)
     peak(-17.769,-15.637,17.722,23.296,368.99,379.665,false)
     peak(-13.884,-13.72,11.413,17.829,379.62,392.475,true)
     peak(-11.919,-12.61,8.217,9.327,392.44,397.114,false)
     colm(-7.623,-7.913,396,404.843,1.053,silver)
     colm(-7.623,-7.913,404.8,416.658,.679,white)
     colm(-7.623,-7.913,416.61,427.043,.374,silver)
     k.night?.light(-7.623,427.043,-7.913,0xff4421,3.15,'beacon')
     if(!far)for(let j=0;j<6;j++){
       colm(-7.623,-7.913,397.5+j*3.284,397.847+j*3.284,j>2?.839:1.23,white)
     }
   })
   if(!far){
      const v=window.VanderbiltPlaza
      if(v&&near)G(-110.16,v.Y,29.817,0,()=>v.interior(k,b,lod))
      if(v)v.plaza(k,b,lod)
      else garden()
   }
 }
 function garden(){
   const Y=grade(-63,37)
   G(0,Y,0,0,()=>{
     B(-63.196,-.134,30.581,27.961,.324,59.951,0xb7b2a8)
     if(near)for(let i=1;i<19;i++){
       B(-63.08,.029,.746+i*3.143,27.454,.005,.039,granite)
       if(i<9)B(-76.532+i*3.127,.029,30.696,.053,.005,59.716,granite)
     }
     const rand=k.rng(302)
     for(let [x,z,r] of trees)G(x,0,z,0,()=>{
       const circle=(v,w,y,mat)=>k.add(new T.RingGeometry(v,w,near?42:16),mat,M.makeRotationX(-half).setPosition(0,y,0))
       colm(0,0,.028,.447,r,granite,near?26:10)
       colm(0,0,.442,.532,r+.055,sand,near?26:10)
       colm(0,0,.528,.557,r-.299,jade,near?24:9)
       if(near){
         circle(r+.084,r+.393,.034,granite)
         for(let i=0;i<7;i++)circle(r+.443+i*.377,r+.469+i*.377,.035,rock)
       }
       colm(0,0,.451,3.83,.187,wood,7)
       if(near)for(let j=0;j<12;j++){
          let t=j*tau/12,q=r-.573
          foliage(q*cos(t),.779,q*sin(t),1.471,.81,materials.green,half-t)
       }
       if(!near){foliage(0,5.326,0,7.315,5.894,materials.green);foliage(0,5.326,0,6.673,5.756,materials.green,half);return}
       colm(0,0,3.72,5.663,.123,wood,6)
       for(let j=0;j<7;j++)foliage(rand()*1.02-.5,5.96+rand()*.816,rand()*1.25-.67,4.234,3.925,materials.green,j*.612,(j%4)*.432)
       for(let j=0;j<10;j++){
         const t=tau*j/10,v=1.329+rand()*1.555,u=cos(t)*v,w=sin(t)*v,h=4.144+rand()*1.784
         R(0,2.761+rand()*.684,0,.448*u,h-.936,.448*w,.081,wood,5)
         R(.448*u,h-.936,.448*w,u,h,w,.054,wood,4)
         R(.448*u,h-.936,.448*w,.8*u,h+.665,.8*w,.034,wood,4)
         for(let i=0;i<(fine?5:3);i++){
           foliage(u*.888+rand()*.755-.36,h+rand()*.954,w*.892+rand()*.756-.366,3.746,3.443,materials.green,t+i*1.168,(i%3)*.394)
         }
       }
     })
     if(!near)return
     for(let s of [2.313,58.631])for(let x of [-73,-71.2,-69.4,-67.6,-58.2,-56.4,-54.6,-52.8]){
       colm(x,s,.023,.917,.124,silver,7)
       colm(x,s,.731,.782,.133,iron,7)
     }
     for(let x of [-71.776,-56.735]){
       B(x,1.342,54.118,1.202,2.677,.186,gun)
       sign(4,x,2.419,54.221,1.178,.177)
       sign(2,x,2.188,54.221,1.178,.172)
       sign(1,x,1.959,54.221,1.178,.167)
       B(x,1.074,54.215,.981,1.313,.047,cream)
       for(let j=-3;j<=3;j++)B(x+j*.122,1.108,54.249,.021,1.112,.013,bronze,.075)
       for(let j=-4;j<=4;j++)B(x,1.12+j*.11,54.254,.832,.032,.011,iron)
     }
   })
 }
 function refreshments(){
   const forest=0x244438,matcha=0x45604b,lead=0x263635,pewter=0x667472,zinc=0x858f89,
     linen=0xffedcd,teak=0x66412f,brass=0xbda171,cherry=0xa72a2d,amber=0xe7a622,heat=0xffc477
   const art=near&&(materials.kioskArt||kioskArt(k,phases)),atlas=new Map()
   if(near&&!materials.kioskArt)phases(function kioskSignsReady(){materials.kioskArt=art})
   function label(i,x,y,z,w,h,a=0,roll=0){
     if(!near)return
     let g=atlas.get(i)
     if(!g){
        g=new T.PlaneGeometry()
        const u=g.attributes.uv,[x0,y0,W,H]=i<16?[i%4*256,floor(i/4)*48,256,48]:i<21?[(i-16)*158,192,158,304]:i===21?[790,192,234,304]:[(i-22)*256,496,256,272]
        for(let j=0;j<4;j++)u.setXY(j,(x0+2+(W-4)*u.getX(j))/1024,1-(y0+2+(H-4)*(1-u.getY(j)))/768)
        atlas.set(i,g)
     }
     k.add(g,art,(roll?M.makeRotationZ(roll):M.makeRotationY(a)).scale(V.set(w,h,1)).setPosition(x,y,z))
   }
   const ao=(x,y,z,w,d)=>P(x,y,z,w,d,0x33241e,0,-half)

   // The two 42nd St stands have separate BINs, both assigned the 10.99 m
   // default survey height. Exhibit A of the October 2025 RFP shows the
   // west stand with one cooler and the longer east stand with two.
   function newsstand(x,z,east){
     const d=east?2.841:2.159,o=east?-.523:0
     G(x,grade(x,z)-grade(-567,94),z,0,()=>{
       B(0,.078,0,2*d-.403,.235,1.867,lead)
       B(0,1.468,-.134,2*d-.375,2.568,1.358,ink)
       B(0,1.618,-.885,2*d-.338,2.865,.124,lead)
       B(0,2.876,.006,2*d-.246,.216,1.974,lead)
       B(0,3.122,.023,2*d+.272,.083,2.174,gun)
       B(0,3.167,.018,2*d+.194,.021,2.134,pewter)
       for(let s of S){
          B(s*(d-.125),1.474,0,.226,2.583,1.428,pewter)
          B(s*(d-.065),.221,0,.135,.296,1.426,lead)
          B(s*(d-.121),2.765,.001,.334,.19,1.493,iron)
          for(let t of S)G(s*(d-.182),0,t*.773,t>0?s*.7854:PI-s*.7854,()=>{
             B(0,1.459,0,.365,2.893,.219,lead)
             B(0,1.468,.108,.291,1.98,.014,0x629a35)
             if(!near)return
             // Rotate only the printed lettering about its own face.
             label(4,0,1.575,.121,1.309,.245,0,-half)
             B(0,.288,.103,.318,.226,.026,ink)
             for(let i=0;i<4;i++)B(0,.209+i*.052,.122,.313,.008,.016,pewter)
             B(0,2.718,.117,.294,.17,.019,matcha)
          })
          if(!near)continue
          B(s*(d-.009),1.391,.096,.011,2.181,1.054,0x767d79)
          B(s*(d+.006),1.026,.438,.036,.227,.029,silver)
          label(12,s*(d+.05),2.633,0,1.198,.169,s*half)
       }
       // Cantilevered green glass canopy and folded service awning.
       B(0,2.913,.964,2*d-.464,.085,.545,0x417667,0,.522)
       B(0,3.047,1.19,2*d-.291,.052,.076,iron)
       const n=east?8:6,w=(2*d-.568)/n
       for(let j=0;j<=n;j++)B((j-n*.5)*w,2.912,.952,.048,.104,.589,iron,0,.522)
       B(o,2.411,1.199,2.319,.068,1.067,lead,0,.11)
       B(o,2.349,1.726,2.358,.041,.062,pewter)
       B(o,.557,.742,2.176,.738,.378,ink)
       B(o,.67,.967,2.14,.16,.548,lead,0,-.926)
       B(o,1.024,.846,2.222,.069,.206,iron)
       if(!near)return
       for(let j=-2;j<=2;j++)B(o+j*.433,2.355,1.203,.396,.021,.959,0x529072,0,.11)
       for(let j=-1;j<=1;j++)B(o+j*.69,2.371,.721,.281,.041,.069,linen)
       for(let j=-1;j<=1;j++){
         const u=o+j*.698
         label(21,u,1.742,.557,.687,1.398)
         B(u,1.137,.686,.697,.152,.121,lead)
         B(u,1.208,.706,.702,.039,.153,pewter)
       }
       // Shop stock above the till, coolers, open snack racks and street map.
       for(let s of S){
          const u=o+s*1.493
          B(o+1.113*s,1.369,.832,.078,2.214,.267,lead)
          B(u,1.413,.736,.714,2.11,.332,iron)
          B(u,2.305,.901,.652,.169,.026,east||s>0?linen:forest)
          if(east||s>0){
            label(21,u,1.342,.913,.573,1.626)
            P(u-.171,1.359,.934,.123,1.726,pane)
            for(let j=0;j<=5;j++)B(u,.535+.325*j,.924,.607,.023,.034,pewter)
            B(u-.246*s,1.284,.964,.021,.514,.026,silver)
          }else label(20,u,1.411,.925,.623,1.943)
          B(u,.316,.896,.608,.225,.062,ink)
          for(let j=0;j<=3;j++)B(u,.223+.056*j,.934,.602,.012,.015,pewter)
       }
       if(east){
          B(1.872,1.398,.749,1.087,2.401,.372,lead)
          label(20,1.864,1.484,.947,.974,1.986)
          P(2.287,1.484,.973,.131,1.991,pane)
       }
       label(12,0,2.246,-.966,1.861,.343,PI)
       B(0,1.452,-.964,2*d-.838,1.909,.049,pewter)
       for(let i=-1;i<=1;i++)B(i*(d*.603),1.464,-.996,.056,1.902,.029,lead)
       const color=[0xa94433,0xecbe68,0xe1ceac,0x89a68c,0x504766,0x658899,0xdb8738,0x677f4f]
       for(let n=0;n<4;n++){
         const y=.583+.095*n,v=1.133-.061*n
         for(let j=0;j<10;j++){
            const u=o+(j-4.5)*.205
            B(u,y,v,.198,.094,.087,color[(j*5+n*3+east)%8],0,-.262)
            if(fine)B(u,y+.008,v+.046,.146,.022,.008,linen)
         }
         B(o,y-.051,v+.036,2.113,.018,.044,pewter)
       }
       for(let i=0;i<8;i++){
         const u=o-.894+i*.252
         B(u,.311,.931,.228,.112,.097,color[(i+5)%8])
         B(u,2.134,.71,.215,.329,.101,color[(i+1)%8])
         if(fine){
           B(u,2.22,.775,.149,.092,.026,linen)
           B(u,2.102,.774,.17,.04,.018,heat)
         }
       }
     })
   }
   phases(function westStand(){newsstand(-580.251,85.685,false)},
          function eastStand(){newsstand(-353.664,85.729,true)})
   function cup(x,y,z,col,stack=1){
     const h=.113+(stack-1)*.014
     colm(x,z,y,y+h,.038,col,8)
     colm(x,z,y+.02,y+.074,.039,teak,8)
     for(let j=0;j<stack;j++)colm(x,z,y+h-j*.014-.006,y+h-j*.014,.042,linen,8)
   }
   function coffee(x,y,z,i){
     const body=i===2?0xe6e4d6:i===3?cherry:0x687174
     B(x,y+.147,z,.702,.277,.388,body)
     B(x,y+.342,z-.032,.729,.172,.416,body)
     B(x,y+.057,z+.214,.702,.076,.114,iron)
     B(x,y+.108,z+.19,.724,.018,.209,silver)
     P(x,y+.259,z+.198,.602,.211,0x21221f)
     B(x,y+.328,z+.149,.776,.127,.252,body)
     B(x,y+.41,z+.105,.766,.037,.366,zinc)
     if(i===2)label(11,x,y+.326,z+.28,.213,.057)
     if(!fine)return
     for(let q of S){
       colm(x+q*.164,z+.232,y+.192,y+.264,.047,iron)
       R(x+q*.164,y+.224,z+.247,x+q*.241,y+.22,z+.363,.018,ink,7)
       R(x+q*.307,y+.289,z+.239,x+q*.317,y+.148,z+.271,.008,silver,6)
       for(let j=-1;j<=1;j++)P(x+q*(.253+j*.034),y+.332,z+.28,.016,.027,j===1?heat:iron)
       cup(x+q*.242,y+.43,z-.012,white,5)
     }
     for(let j=-1;j<=1;j++){
       let u=x+.107*j
       colm(u,z,y+.43,y+.512,.046,cream,7);colm(u,z,y+.511,y+.519,.043,white,7)
     }
   }
   function register(x,y,z){
     B(x,y+.013,z,.274,.023,.204,ink)
     B(x,y+.112,z,.046,.224,.043,iron)
     G(x,y+.191,z+.013,0,()=>{
       B(0,0,0,.324,.211,.046,ink,0,-.308)
       B(0,.004,.025,.284,.172,.009,0x435b66,0,-.308)
       B(-.062,.033,.022,.112,.041,.007,sky,0,-.308)
       B(.055,.033,.022,.087,.041,.007,0x65ae8a,0,-.308)
       B(0,-.047,.049,.237,.017,.009,white,0,-.308)
     })
     B(x+.224,y+.041,z+.043,.089,.072,.13,ink,0,-.312)
     B(x+.224,y+.074,z+.047,.067,.008,.097,smoke,0,-.312)
   }
   function serve(i,w){
     const joe=i===2,toast=i===3,bread=i===0,waffle=i===1
     const t=joe?2.094:toast?2.633:2.65
     const color=bread?cherry:waffle?amber:joe?lead:teak
     const ya=joe?1.008:1.039
     // Open at full depth between the counter lip and back bar. Side
     // returns and a valance hide the wall joins from an oblique view.
     B(0,ya*.5,-.269,w+.044,ya,.537,toast?teak:forest)
     B(0,ya-.048,-.164,w+.161,.096,.862,joe?silver:toast?wood:0xb5a891)
     B(0,ya-.015,.252,w+.107,.028,.062,joe?cream:dark)
     B(0,.047,-1.319,w+.284,.049,2.268,0x4e4233)
     B(0,t-.058,-1.162,w+.248,.132,2.641,ink)
     B(0,t*.483,-2.37,w+.289,t,.084,teak)
     label(22+i,0,1.579,-2.32,w+.075,1.888)
     for(const s of S){
       B(s*(w/2+.055),t*.485,-1.186,.082,t,2.369,toast?0x8a7e65:0x433832)
       if(s<0)label(21,s*(w/2+.006),1.539,-1.48,1.227,1.325,-s*half)
       else {
         label(22+i,s*(w/2+.006),1.319,-1.336,1.736,.839,-s*half)
         B(w/2-.021,1.751,-1.331,.091,.041,1.711,wood)
         for(let n=0;n<6;n++)B(w/2-.016,1.91,-2.012+.277*n,.074,.248,.225,[teak,bronze,lead][(n+i)%3])
       }
       B(s*(w/2+.05),t*.5,.074,.144,t+.127,.236,lead)
       B(s*(w/2-.026),t*.513,.159,.049,t-.123,.077,color)
       B(s*(w/2+.034),ya+.014,.146,.118,.112,.291,bronze)
       if(fine)for(let v of [ya+.211,t-.205])P(s*(w/2+.048),v,.199,.036,.042,silver)
     }
     const light=t-.138
     B(0,light,-.54,w*.86,.048,.131,0xf5deb6)
     B(0,light-.026,-.502,w*.812,.018,.066,linen)
     B(0,.961,-2.071,w,.079,.521,0x756957)
     B(0,.494,-2.062,w,.876,.512,0x423c35)
     B(0,1.496,-2.181,w,.058,.301,wood)
     if(joe)coffee(-.76,ya,-.223,i)
     else if(waffle){
       // Double cast-iron presses and hinged, open waffle plate.
       for(let s of S){
         G(.346*s,1.011,-2.064,0,()=>{
           B(0,.074,0,.541,.137,.428,iron)
           B(0,.149,0,.478,.059,.37,silver)
           P(.172,.082,.221,.031,.024,heat)
           for(let k=0;k<2;k++)B(-.167+.073*k,.078,.223,.041,.053,.037,ink)
           if(s<0){
             B(0,.213,-.022,.451,.079,.371,gun)
             B(0,.222,.213,.211,.049,.146,ink)
           }else{
             B(0,.323,-.164,.443,.303,.073,gun,0,-.236)
             B(0,.33,-.119,.377,.256,.019,0x423120,0,-.236)
             for(let n=-3;n<4;n++)B(n*.048,.331,-.102,.016,.249,.015,pewter,0,-.236)
             for(let n=-2;n<3;n++)B(0,.331+n*.048,-.098-n*.012,.384,.017,.016,pewter)
           }
         })
       }
       if(fine)for(let s of S){
         R(s*.46,2.531,-1.801,s*.46,2.242,-1.801,.008,ink,5)
         k.add(new T.CylinderGeometry(.047,.113,.143,9),ink,M.makeTranslation(s*.46,2.208,-1.801))
         colm(s*.46,-1.801,2.124,2.136,.093,heat,9)
       }
     }
     else coffee(-.414,1.004,-2.071,i)
     if(!fine)return
     if(joe){
       for(let n=0;n<3;n++){
         const x=-1.341+n*.133
         colm(x,.058,ya,ya+.203,.057,silver)
         colm(x,.058,ya+.201,ya+.26,.048,ink)
         B(x-.038,ya+.245,.116,.078,.019,.071,iron)
       }
       B(.902,1.325,-.424,.716,.625,.088,ink)
       for(let n=0;n<3;n++){
         B(.898,ya+.183*n,-.244,.721,.036,.37,slates)
         for(let j=0;j<4;j++){
           let x=.617+j*.173
           B(x,ya+.183*n+.091,-.217,.145,.136,.144,[0x8f805e,0x926946,0x9c6436][n])
           P(x,ya+.183*n+.116,-.139,.092,.063,n===2?0x376b96:cream)
         }
       }
       P(.903,1.299,-.053,.696,.535,pane)
     }
     register(joe?.231:waffle?-.264:.274,ya,-.074)
     if(!joe)for(let j=0;j<4;j++){
        let x=(j-1.5)*.094+(joe?.947:-.586)
        if(j<2)cup(x,ya,-.301,white,4+j)
        else {
          colm(x,-.299,ya,ya+.22,.043,j===3?0xdc9328:0x613d29,7)
          colm(x,-.299,ya+.219,ya+.269,.021,white,7)
          P(x,ya+.123,-.25,.069,.075,cherry)
        }
     }
     for(let j=0;j<3;j++){
        let x=(waffle?-.59:-.122)+j*.118
        colm(x,-2.025,1.527,1.82,.052,0x8c6436,6)
        colm(x,-2.025,1.815,1.848,.048,ink,6)
        P(x,1.636,-1.97,.085,.093,cream)
     }
     // Folded napkins, kraft bags, flatware and the pickup cup.
     const right=waffle?.492:joe?.764:-.352
     B(right,ya+.109,-.124,.185,.215,.143,0xca9e66)
     B(right,ya+.213,-.122,.178,.013,.135,0x65432f)
     P(right,ya+.122,-.047,.132,.037,waffle?ink:forest)
     cup(right+.148,ya,.125,white)
     ao(right+.148,ya+.002,.125,.085,.079)
     B(-.091,ya+.018,.111,.196,.034,.142,0xddd1b8)
     P(-.091,ya+.021,.186,.189,.006,0x9e866a)
   }

   function display(i,x,w,menu=false){
     const trim=i===0?cherry:i===1?amber:teak
     B(x,1.81,-.395,w,1.646,.074,ink)
     B(x,1.032,-.106,w,.098,.623,pewter)
     if(menu){
       B(x,1.809,.024,w-.013,1.583,.124,trim)
       label(16+i,x,1.809,.091,w-.089,1.519)
       return
     }
     B(x,2.584,-.144,w,.044,.425,zinc)
     for(let s of S)B(x+s*(w/2-.023),1.808,-.092,.052,1.57,.566,lead)
     B(x,2.532,-.021,w-.09,.034,.074,heat)
     for(let j=0;j<4;j++){
       let y=1.101+j*.36
       B(x,y,-.069,w-.109,.034,.465,j%2?bronze2:wood)
       B(x,y+.024,.142,w-.132,.034,.022,brass)
       P(x-.126,y+.022,.16,.134,.056,white)
       P(x-.145,y+.019,.162,.07,.011,teak)
        const n=j===3?3:4
       for(let k=0;k<n;k++){
         let u=x+(k-(n-1)/2)*(w-.173)/n
         const crust=[0xc0884b,0xe9ac58,0xaf6731,0xd29a4c][(j+k)%4]
         if(i===3&&j<3){
           B(u,y+.061,-.087,.116,.062,.281,crust)
           B(u,y+.097,-.083,.12,.023,.287,j%2?0xb74839:0x788446)
           B(u,y+.127,-.081,.126,.046,.278,0xd7a45e,0,.08)
           B(u,y+.101,-.074,.136,.154,.108,linen)
         }else if(i===1&&j<3){
           B(u,y+.08,-.042,.146,.113,.252,crust,0,.156)
           B(u,y+.121,-.044,.144,.025,.249,cream,0,.156)
           if(fine)for(let b=-2;b<3;b++)B(u+b*.026,y+.106,.093,.013,.063,.018,crust)
         }else if(j===3){
           B(u,y+.136,-.052,.197,.226,.122,0xbc925d,0,0,.045*k)
           B(u,y+.25,-.051,.213,.022,.105,sand)
           P(u,y+.147,.024,.124,.076,trim)
         }else{
           R(u-.042,y+.099,-.21,u+.03,y+.077,.027,.077,crust,7)
           if(fine)for(let b=0;b<3;b++)B(u+b*.017-.028,y+.163-b*.006,-.163+b*.064,.119,.013,.021,j===1?teak:0xffd589,.163)
         }
       }
     }
     P(x,1.809,.174,w-.096,1.458,pane)
     if(i===1)label(9,x,2.313,.182,w-.114,.138)
   }
   function light(x,y,z){
     R(x,y,z,x,y+.132,z+.232,.019,ink,6)
     R(x,y+.132,z+.232,x,y+.092,z+.415,.018,ink,6)
     colm(x,z+.415,y-.035,y+.104,.038,iron)
     k.add(new T.CylinderGeometry(.054,.154,.094,10),lead,M.makeTranslation(x,y-.057,z+.415))
     colm(x,z+.415,y-.113,y-.106,.124,linen)
   }
   // Real chamfered footprints on Heiskell Plaza. Form a contiguous
   // clear aperture for the counter, then close the seven other sides.
   for(let [x,z,i] of [[-601.65,102.771,1],[-594.33,95.394,0]])G(x,0,z,.028,()=>phases(function bakery(){
     const color=i?amber:cherry,oct=r=>{
        const c=.638*r
        return [[-r,-c],[-r,c],[-c,r],[c,r],[r,c],[r,-c],[c,-r],[-c,-r]]
     }
     const ring=oct(3),eave=oct(3.498),rise=oct(1.128),peak=oct(.176)
     cap(peak,4.855,pewter)
     cap(eave,3.278,forest)
     for(let j=0;j<8;j++){
       let n=(j+1)%8,a=ring[j],d=ring[n],[u,v]=eave[j],[l,t]=eave[n],[e,f]=rise[j],[m,h]=rise[n],[c,o]=peak[j],[b,g]=peak[n]
       let wide=j%2===0,main=j===2
       if(!(near&&main))wall(a[0],-.061,a[1],d[0],3.306,d[1],jade)
       wall(u,2.919,v,l,3.355,t,i&&wide?0x674a3b:lead)
       face([u,3.355,v],[l,3.355,t],[m,4.137,h],[e,4.137,f],pewter)
       wall(e,4.137,f,m,4.542,h,iron)
       face([e,4.542,f],[m,4.542,h],[b,4.855,g],[c,4.855,o],slates)
       if(far)continue
       R(u,3.363,v,l,3.363,t,.055,zinc,5)
       R(u,3.363,v,e,4.146,f,.031,gun,5)
       R(e,4.542,f,m,4.542,h,.057,pewter,5)
       if(!near)continue
       for(let p of (wide?[.2,.4,.6,.8]:[.5]))R(u+(l-u)*p,3.358,v+(t-v)*p,e+(m-e)*p,4.143,f+(h-f)*p,.018,slates,4)
       for(let y of [4.207,4.301,4.395,4.489])R(e,y,f,m,y,h,.028,pewter,4)
       edge(eave[j],eave[n],w=>{
         B(0,2.934,.002,w,.054,.097,pewter)
         B(0,3.061,-.281,w-.261,.342,.531,lead)
         if(wide){
           const span=i?2.426:1.431
           B(0,3.125,.024,span+.074,.352,.047,i?0x593b2d:iron)
           label(i,0,3.125,.051,span,i?.335:.304)
         }else label(4,0,3.121,.014,w*.764,.233)
       })
       colm(a[0],a[1],0,3.075,.114,lead)
       edge(a,d,w=>{
         B(0,.159,.022,w,.223,.109,lead)
         B(0,.616,.023,w-.092,.681,.082,matcha)
         B(0,.647,.073,w-.192,.513,.041,forest)
         B(0,1.009,.072,w-.054,.121,.156,gun)
         B(0,2.814,.015,w,.331,.286,forest)
         if(wide)for(let u of [-1.348,0,1.348])label(i?15:13,u,.647,.105,u===0?1.593:.922,.286)
         else label(i?15:13,0,.647,.105,1.111,.29)
         if(main){
           serve(i,1.646)
           for(let s of S)display(i,s*1.374,.895,s<0)
           B(0,2.708,.189,1.311,.227,.111,lead)
           label(i?6:5,0,2.709,.25,1.212,.201)
           B(0,2.835,.271,1.342,.157,.186,iron,0,.288)
           for(let n=0;n<3;n++)B(0,2.794+n*.035,.359+n*.011,1.226,.017,.024,n%2?silver:pewter)
           for(let s of S){
             B(s*1.361,2.584,.163,1.018,.067,.122,color)
             B(s*1.826,1.813,.151,.064,1.614,.132,color)
           }
           for(let s of S)R(s*1.694,2.515,.085,s*1.694,2.939,.421,.034,zinc,6)
         }else if(wide){
           const occupied=j!==6
           B(0,1.832,.021,w-.118,1.549,.034,ink)
           for(let s of S){
             if(occupied)label(s>0?21:22+i,s*.928,1.838,.041,1.756,1.491)
             else P(s*.93,1.847,.047,1.746,1.477,matcha)
             P(s*.927,1.838,.067,1.758,1.486,pane)
             for(let t of S)B(s*.927+t*.426,1.838,.094,.035,1.525,.066,lead)
           }
           B(0,1.839,.104,.084,1.617,.132,lead)
           if(occupied){
             B(0,1.064,.194,w-.161,.077,.417,silver)
             label(i?8:10,0,2.781,.166,1.135,.193)
           }
         }else{
           if(j===1||j===3){
             label(j===1?16+i:21,0,1.823,.044,j===1?.852:1.163,1.431)
             if(j===3)P(0,1.821,.067,1.169,1.452,pane)
             for(let s of S)B(.613*s,1.812,.057,.046,1.496,.062,color)
           }else for(let k=0;k<7;k++)B(0,1.264+k*.187,.078,w-.179,.129,.082,lead,0,-.39)
         }
       })
     }
   }))
   // Coffee stand opposite 40th Street. Park side opens north.
   G(-561.79,0,216.46,PI,()=>phases(function coffeeBar(){
      B(0,.015,.616,4.43,.107,5.535,stone)
      B(0,2.471,0,3.658,.784,3.892,lead)
      B(0,2.852,0,3.752,.086,4.011,gun)
      if(!near){B(0,1.009,0,3.609,2.172,3.838,forest);return}
      G(0,0,1.919,0,()=>serve(2,2.879))
      for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
        let w=j%2?3.841:3.621,z=j%2?1.802:1.919
        if(j){
          B(0,1.034,z-.048,w,2.123,.085,forest)
          B(0,1.552,z+.021,w-.141,.996,.049,lead)
          if(j!==2){
            label(18,0,1.558,z+.059,.512,.942)
            for(let s of S){
               label(s>0?21:24,s*1.061,1.562,z+.053,1.441,.872)
               P(s*1.062,1.565,z+.07,1.445,.868,pane)
            }
          }
        }
        B(0,.527,z+.028,w,1.039,.083,lead)
        for(let n=0;n<7;n++)B(0,.149+.127*n,z+.107,w-.113,.072,.149,0x354943,0,.164)
        B(w/2-.034,1.412,z,.162,2.823,.161,gun)
        if(!j){
          for(let s of S)B(s*1.646,1.491,z,.279,1.193,.133,lead)
          B(0,2.209,z+.406,3.532,.093,1.023,forest,0,.124)
          for(let s of S)R(s*1.637,1.564,z+.064,s*1.637,2.165,z+.765,.026,zinc,6)
          for(let t of [-1,0,1])light(t*1.119,2.799,z+.063)
          label(2,0,2.526,z+.044,2.818,.367)
        }else label(j===2?2:11,0,2.496,z+.042,j===2?2.735:1.193,.314)
      })
   }))
   // The fountain stand and its south garden counterpart. Until there
   // is a confirmed south concession, show a neutral park map there.
   for(let [x,z,i] of [[-582.76,134.59,3],[-582.66,184.05,4]])G(x,0,z,i===3?0:PI,()=>phases(function fountainShop(){
     B(0,3.147,0,4.394,1.018,4.388,forest)
     B(0,3.639,0,4.686,.185,4.697,matcha)
     B(0,3.963,0,4.059,.491,4.065,lead)
     if(!near){B(0,1.292,0,4.311,2.729,4.31,forest);return}
     for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
       const store=!j&&i===3,axis=2.139
       B(0,3.513,axis,4.551,.088,.289,brass)
       B(0,3.409,axis,4.453,.083,.211,lead)
       B(0,2.695,axis,4.592,.148,.427,lead)
       B(0,.089,axis,4.296,.166,.207,iron)
       B(0,.488,axis,4.183,.633,.093,teak)
       B(0,.931,axis,4.247,.204,.169,lead)
       colm(2.023,axis-.117,.173,2.68,.215,matcha,10)
       colm(2.023,axis-.117,.066,.344,.271,lead)
       colm(2.023,axis-.117,2.442,2.654,.26,lead)
       if(fine)for(let n=0;n<6;n++){
         let t=n*.39-.271
         colm(2.023+.212*cos(t),axis-.117+.212*sin(t),.358,2.432,.016,forest,5)
       }
       if(store){
          G(0,0,axis,0,()=>serve(i,1.873))
          for(let s of S)G(s*1.405,0,axis,0,()=>display(i,0,.771,s<0))
          B(0,2.672,axis+.432,3.873,.086,1.036,forest,0,.249)
          B(0,2.438,axis+.911,3.866,.239,.079,forest)
          label(7,0,2.435,axis+.955,3.513,.201)
          label(3,0,3.182,axis+.073,2.344,.352)
          for(let s of S){
            R(1.656*s,1.924,axis+.149,1.656*s,2.549,axis+.807,.027,pewter,6)
            light(1.275*s,3.409,axis+.142)
          }
       }else{
          B(0,1.339,axis-.109,4.043,2.708,.152,forest)
          for(let n=-1;n<=1;n++){
            let u=1.154*n
            B(u,1.832,axis-.018,1.132,1.588,.081,lead)
            if(!n&&i===4&&j%2===0){
              B(u,1.831,axis+.047,.865,1.559,.116,bronze)
              label(20,u,1.835,axis+.116,.783,1.479)
            }else if(i===3&&j!==2){
              label(n===1?21:n?25:19,u,1.836,axis+.033,n?1.043:.752,1.455)
              P(u,1.823,axis+.055,1.059,1.484,pane)
            }else for(let k=0;k<6;k++)B(u,1.197+k*.245,axis+.072,1.063,.201,.097,matcha,0,-.273)
            B(u,.505,axis+.067,1.058,.503,.057,forest)
          }
          label(i===4?(!j?14:12):3,0,3.075,axis+.072,1.927,.334)
       }
       for(let n=-2;n<=2;n++){
         const y=4.07+.065*sin(n+j*1.25)
         foliage(.812*n,y,2.083,.997,.755,materials.green,n*.133,-.136)
         foliage(.812*n-.157,y+.136,1.913,1.289,.709,materials.green,n*.184+.55,-.722)
       }
     })
   }))
 }
 function park(){
   const Y=grade(-567,94)
   G(0,Y,0,0,()=>phases(refreshments,function pavilion(){
     // Bryant Park comfort station. The door is on the park path,
     // with an oculus and a low segmental pediment facing 42nd Street.
     // See SnowFire, Bryant Park Restroom 2023 front / side / back.
     G(-470.456,0,94.533,0,()=>{
        B(0,1.78,0,5.866,3.723,7.529,stone)
        B(0,3.466,0,6.177,.201,7.829,pale)
        B(0,3.615,0,6.262,.093,7.928,cream)
        B(0,3.847,0,6.042,.386,7.694,stone)
        if(far)return
        B(0,4.047,0,6.115,.067,7.773,pale)
        B(0,.396,0,6.028,.809,7.683,stone)
        B(0,.825,0,6.126,.089,7.756,cream)
        B(0,.91,0,6.047,.11,7.706,pale)
        for(let j=0;j<4;j++)G(0,0,0,j*half,()=>{
           const side=j%2,w=side?7.528:5.866,z=side?2.933:3.7645,entry=j===3
           G(0,0,z,0,()=>{
              if(entry){
                B(0,1.74,.118,2.524,3.411,.284,stone)
                B(0,1.416,.272,1.476,2.847,.041,iron)
                B(0,2.841,.34,1.789,.132,.229,pale)
                for(let s of S){
                  B(.822*s,1.379,.354,.155,2.804,.202,pale)
                  B(1.053*s,1.449,.295,.351,2.983,.128,stone)
                }
              }else if(!side){
                B(0,1.734,.089,2.73,3.484,.268,stone)
              }
              if(!near)return
              for(let y of [3.122,3.359])B(0,y,.027,w,.046,.07,y>3.3?sand:pale)
              for(let y of [3.689,3.946])B(0,y,.119,w+.164,.033,.054,sand)
              // Relief below the parapet. Rosettes and swag stones.
              for(let n of [-3,-2,-1,1,2,3]){
                if(abs(n)===3&&!side)continue
                let u=(side?.687:.716)+abs(n)*.867
                if(!side)u+=.092
                if(!entry&&side&&abs(n)===1)continue
                for(let k=-3;k<=3;k++){
                  const t=k*.369
                  P(Math.sign(n)*u+.394*sin(t),3.316-.368*cos(t),.054,.168,.094,0x877461,0,0,t)
                  P(Math.sign(n)*u+.394*sin(t),3.34-.368*cos(t),.06,.156,.086,0xbfab96,0,0,t)
                }
              }
              if(side&&!entry){
                for(let s of S){
                  B(1.332*s,2.956,.032,.671,.768,.086,iron)
                  P(1.332*s,2.96,.082,.591,.69,0x352f25)
                  for(let n=-2;n<=2;n++)B(1.332*s+n*.104,2.961,.106,.024,.698,.044,gun)
                }
                return
              }
              for(let s of S){
                B(s*1.044,3.097,.321,.338,.681,.218,stone)
                B(s*1.044,2.753,.341,.364,.082,.212,cream)
                for(let n=-1;n<=1;n++){
                  B(s*1.044+n*.085,3.072,.451,.047,.541,.042,sand)
                  B(s*1.044+n*.085,2.666,.392,.057,.119,.113,pale)
                }
              }
              B(0,3.5,.314,2.916,.122,.483,pale)
              const point=(i,r,h)=>[sin(i*.0812)*r,1.909+cos(i*.0812)*r,h]
              for(let i=-8;i<8;i++){
                const a=point(i,2.276,.529),b=point(i+1,2.276,.529)
                face(point(i,2.08,.529),point(i+1,2.08,.529),b,a,stone)
                face(a,b,point(i+1,2.276,.039),point(i,2.276,.039),pale)
                face(point(i,2.08,.293),point(i+1,2.08,.293),point(i+1,2.08,.529),point(i,2.08,.529),sand)
                const c=point(i,2.08,.293),d=point(i+1,2.08,.293)
                face([c[0],3.52,c[2]],[d[0],3.52,d[2]],d,c,stone)
              }
              if(entry){
                sign(39,0,3.12,.292,1.638,.241)
                for(let s of S){
                  B(s*.348,1.391,.314,.656,2.737,.05,0x425443)
                  B(s*.348,1.708,.344,.504,1.787,.028,bronze)
                  P(s*.348,1.707,.365,.434,1.717,0x9e8258)
                  P(s*.348,2.074,.367,.42,.752,0xb8a476)
                  P(s*.348,1.71,.373,.434,1.718,pane)
                  R(s*.133,.898,.41,s*.133,1.378,.41,.021,bronze2,6)
                  for(let y of [.91,1.351])R(s*.133,y,.347,s*.133,y,.427,.018,bronze2,6)
                }
              }else{
                k.add(new T.CircleGeometry(.839,28),ink,M.makeTranslation(0,1.921,.245))
                k.add(new T.CircleGeometry(.778,28),0x887459,M.makeTranslation(0,1.921,.252))
                for(let i=0;i<2;i++)B(0,1.921,.277,.041,1.58,.039,gun,0,0,half*i)
                for(let s of S)B(s*.33,1.921,.277,.037,1.416,.039,gun)
                const pt=(i,r,h)=>[cos(i*tau/28)*r,1.921+sin(i*tau/28)*r,h]
                for(let i=0;i<28;i++){
                  face(pt(i,.777,.255),pt(i,.777,.403),pt(i+1,.777,.403),pt(i+1,.777,.255),sand)
                  face(pt(i,.777,.403),pt(i,.926,.403),pt(i+1,.926,.403),pt(i+1,.777,.403),pale)
                  face(pt(i,.926,.403),pt(i,.926,.199),pt(i+1,.926,.199),pt(i+1,.926,.403),stone)
                }
                B(0,.965,.33,1.751,.142,.362,pale)
              }
           })
        })
     })
   },function readingRoom(){
     if(!near)return
     // Removable reading-room stations beside the avenue of trees.
     for(let x of [-533.41,-525.47,-517.334,-509.266,-501.15])G(x,.062,105.61,.251,()=>{
       colm(0,0,.737,.811,.528,jade)
       colm(0,0,-.042,3.16,.046,iron,5)
       colm(0,0,.008,.076,.341,iron)
       k.add(new T.ConeGeometry(1.737,.631,9),0xeeb332,M.makeTranslation(0,2.698,0))
       colm(0,0,2.286,2.381,1.737,0xffc037,9)
       for(let j=0;j<3;j++)G(0,0,0,tau*j/3,()=>{
         k.diningSeat?.(0,.892,PI,.475,.002,false)
         B(0,.451,.892,.438,.046,.422,jade)
         B(0,.747,1.098,.429,.259,.058,jade)
         for(let s of S){
           B(s*.181,.424,1.027,.039,.843,.052,iron,0,.191)
           B(s*.184,.212,.787,.039,.49,.056,iron,0,.127)
         }
       })
     })
     for(let x of [-531.6,-510.832])G(x,.056,108.092,PI,()=>{
       B(0,.779,0,2.141,1.621,.448,jade)
       sign(36,0,1.476,.236,1.992,.242)
       for(let i=0;i<4;i++)for(let j=-6;j<=6;j++){
         B(j*.148,.227+i*.31,.238,.126,.241,.106,[cream,sand,wood,gold][(i+j+6)%4])
       }
     })
   },function balustrade(){
     if(!near)return
     // 42nd Street balustrade. English ivy, clipped green and planted
     // urns appear together in Jusay's allée view, here in summer color.
     // https://bryantpark.org/the-park/horticulture
     const hedge=window.CityBotanical(k,{name:'Bryant rail',seed:1778})
     const topiary=k.rng(5611),urn=new T.LatheGeometry([
       [.214,0],[.214,.063],[.167,.077],[.113,.137],[.125,.221],
       [.223,.258],[.292,.359],[.379,.632],[.418,.657],[.42,.713],[.343,.713]
     ].map(([r,y])=>new T.Vector2(r,y)),fine?20:12)
     for(let [u,v] of [[-586,-551],[-544,-510],[-504,-479],[-463,-438]]){
       const w=v-u
       B(u+w*.5,.296,93.509,w,.549,1.02,stone)
       B(u+w*.5,.58,93.509,w+.186,.164,1.188,cream)
       B(u+w*.5,1.264,93.139,w,.059,.056,iron)
       B(u+w*.5,.667,93.495,w-2.4,.035,.768,0x433322)
       for(let i=0;i<=w;i++)B(u+i,.942,93.139,.054,.826,.061,iron)
       const n=Math.ceil((w-2.76)/.584)
       for(let i=0;i<n;i++){
         const x=u+1.38+i*(w-2.76)/(n-1),h=.976+.064*sin(.7*x)+.113*topiary()
         hedge.add('laurel',x,.677,93.493+.067*sin(7*x),.912+.117*topiary(),h)
       }
       for(const x of [u+.56,v-.56]){
         k.add(urn,cream,M.makeTranslation(x,.662,93.478))
         if(fine)for(let i=0;i<18;i++){
           const a=i*tau/18
           R(x+.252*cos(a),.981,93.478+.252*sin(a),x+.377*cos(a),1.282,93.478+.377*sin(a),.015,cream,4)
         }
         colm(x,93.478,1.334,1.351,.361,0x35291e,14)
         for(let i=0;i<5;i++){
           const a=tau*i/5
           hedge.add('annual',x+.188*cos(a),1.352,93.478+.188*sin(a),.371,.262+.147*topiary(),i===0?0xf6e7fa:0xb8a1de)
         }
       }
     }
     hedge.flush()
   }))
 }
 if(!far&&forecourts[name])phases(function frontageFlags(){layPavers(k,name)})
 G(X,0,Z,A,()=>{
  if(name==='fortySecond')west()
  if(name==='fortySecondEast')east()
  if(name==='bushTower')phases(bush)
  if(name==='marshCourt')phases(marshCourt)
  if(name==='newsCourt')phases(newsCourt)
  if(sixthSites[name])phases(sixthFronts)
  if(name==='plaza1221')phases(publicSteps)
  if(name==='oneVanderbilt')phases(vanderbilt)
 })
}
})()
