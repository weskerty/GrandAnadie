'use strict'
// West Street. Local +X follows each bridge from the river toward
// Manhattan. Distances and elevations are metres in the city survey.
;(()=>{
const L=window.Landmarks||={}
const {sin,cos,atan2,sqrt,hypot,abs,min,max,floor,ceil,PI:pi}=Math
const half=pi*.5,tau=pi*2,S=[-1,1],mix=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t))
const metal=0x878d8b,iron=0x606766,alloy=0xadb0ab,white=0xd6d5cd,cream=0xe3e1d7
const snow=0xe4e5df,gray=0x8d908b,stone=0xa5a29a,silver=0xc0c4be,slate=0x3a4142
const rust=0x846452,bronze=0x565249,shade=0x202726,ash=0x595c57,beige=0xbfb7a5
const dims=[
 ['tribecaBridge','Tribeca Bridge',-549.86,1014.04,-475.94,1012.86,10.411,2.078],
 ['libertyBridge','South Bridge · Liberty Street',-298.73,1727.87,-202.52,1709.614,10.987,3.196],
 ['douglassBridge','Robert R. Douglass Bridge',-161.806,2071.32,-101.912,2033.46,8.998,2.159]
]
// Each straight flight starts at the high end. The pause in the rise at
// the middle of the Douglass Bridge steps is a real horizontal landing.
function flight(x,z,a,wide,n,run,flat,high,low,kind=0){
 const c=cos(a),s=sin(a),length=n*run+flat,m=floor(n/2)
 const point=(u,t)=>[x+u*c+t*s,z-u*s+t*c]
 const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c]
 const dist=j=>j*run+(j>=m?flat:0)
 function height(t){
   const f=t-m*run
   const r=t-min(flat,max(f,0))
   return high-(high-low)*max(0,min(n,floor((r-.00002)/run)+1))/n
 }
 return {x,z,a,c,s,wide,n,run,flat,high,low,kind,length,point,local,dist,height}
}
function spiral(){
 // The 208 West Street footprint contains the circular notch that
 // clears the fan. The stair departs obliquely through the notch and
 // finishes with a short tangent apron facing the college courts.
 const x=77.835,z=7.032,R=5.62,w=1.546,n=44,rest=1.692,len=15.664
 const a=-.396,b=a+len/R,c=cos(b),s=sin(b)
 const ar=flight(x,0,half-b,w,n,(len-rest)/n,rest,10.411,3.138,2)
 ar.point=(u,t)=>{
    const q=a+min(len,t)/R,f=max(0,t-len)
    return [x+(R+u)*sin(q)+f*c,z-(R+u)*cos(q)+f*s]
 }
 ar.local=(X,Z)=>{
    const U=X-x,V=Z-z,q=atan2(U,-V),t=q< -1.15?q+tau:q
    if(t>b&&t<b+1.533)return [U*s-V*c-R,len+U*c+V*s]
    return [hypot(U,V)-R,R*(t-a)]
 }
 return ar
}
const fan=[[73.493,-1.989],[74.111,.287],[75.071,.421],[76.264,3.273],[73.299,2.023]]
function fanOffset(u,z){
   function side(j){
      const [a,v]=fan[j],[b,w]=fan[j+1]
      return ((b-a)*(z-v)-(w-v)*(u-a))/hypot(b-a,w-v)
   }
   return min(max(side(0),side(1)),side(3))
}
const equipment=[
 // x, z, door outward yaw, ground elevation, landing, depth to entry
 [[-2.133,-6.296,0,3.024,'Stuyvesant High School',2.93],
  [72.041,6.354,pi,3.388,'Chambers Street',2.987]],
 [[4.386,0,half,4.151,'West Street',1.17]],
 [[.013,-5.751,0,2.553,'West Thames Street',2.223],
  [74.735,-.278,-half,2.269,'Joseph P. Ward Street',2.44]]
]
function install(i,row){
 const [key,label,x,z,X,Z,H,w]=row,d=hypot(X-x,Z-z),A=atan2(z-Z,X-x)
 const c=cos(A),s=sin(A),halfD=d*.5,world=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
 const [lon,lat]=CityGeo.inverse((x+X)*.5,(z+Z)*.5),north=(CityGeo.theta-A)/CityGeo.radians
 const left=i===0?-6.626:i===1?5.754:-1.764,right=i===0?73.886:i===1?d+.932:d+.338
 const halfDeck=w-.18
 const terrain=(x,z)=>context.height?.(x,z)||0
 const Y=(u,v)=>terrain(...world(u,v))
 const context={i,key,label,H,w,d,A,world,Y,left,right,halfD}
 const boxes=[],lifts=[],runs=[]
 const liftName=i===1?'Brookfield Place':label
 for(const [u,v,a,base,name,depth] of equipment[i]){
   const x=u-halfD,r=.944,c=cos(a),s=sin(a)
   const local=(U,V)=>[(U-u)*c-(V-v)*s,(U-u)*s+(V-v)*c]
   const at=(p,t)=>[u+c*p+s*t,v-s*p+c*t]
   const e={u,v,a,base,name,depth,local,at,H,now:{value:base},ride:null}
   boxes.push(e)
   const levels=[[1,base,name],[2,H,i===1?'South Bridge':'Bridge deck']]
   for(const [n,y,landingLabel] of levels){
     const [toFloor,D,dest]=levels[n===1?1:0]
     const call={x,z:v,y,r,name:dest,building:liftName,fromFloor:n,toFloor,landingLabel,
       duration:i===1?4.187:4.854,to:{x,z:v,y:D,yaw:pi-a,pitch:-.042,fov:67}}
     if(i===1)call.cabin='brookfield'
     else Object.assign(call,{openAir:true,glassCabin:true,turns:0,
       progress(t){e.ride=call;e.now.value=mix(y,D,t)},
       leave(arrived){e.ride=null;e.now.value=arrived?D:y}
     })
     lifts.push(call)
   }
 }
 if(i===0){
    const y=6.721
    runs.push(flight(1.744,2.042,0,1.087,22,.316,0,H,y),
              flight(-.827,8.994,pi,1.087,22,.316,0,y,3.068,1),spiral())
 }else if(i===2){
    runs.push(flight(.369,2.113,-.169,1.806,37,.32,1.352,H,2.682),
              flight(69.225,-2.113,pi-.261,1.753,39,.309,1.419,H,2.192))
 }
 Object.assign(context,{boxes,runs})
 function walk(x,z,view){
   const u=x+halfD,y=view-1.655
   if(u< -10||u>d+15||z< -25||z>24)return null
   for(const b of boxes){
      if(abs(u-b.u)>5.49||abs(z-b.v)>5.49)continue
      const [p,t]=b.local(u,z)
      if(abs(p)>1.456||t< -1.433||t>1.427+b.depth+.113)continue
      if(y>H-1.186)return H
      if(t<1.952||i===1)return b.base
   }
   if(i===1&&y<H-2.28&&u>=2.984&&u<=18.528&&abs(z)<3.24){
      if(u<=15.538)return 4.151
      if(abs(z)<1.365)return 4.151-(u-15.538)*.079
   }
   if(i===0&&u> -1.946&&u<2.875&&z>=8.967&&z<11.258){
      if(y>4.988)return 6.721
   }
   for(const o of runs){
      const [p,t]=o.local(u,z)
      if(t<-.014||t>o.length+.019||abs(p)>o.wide+.016)continue
      const q=o.height(t)
      if(y>q-1.13&&y<q+1.247)return q
   }
   if(i===0&&y>H-.948&&u>73.263&&u<76.302&&z> -1.999&&z<3.29&&fanOffset(u,z)>=-.017)return H
   if(y>H-1.121&&u>=left-.007&&u<=right+.079&&abs(z)<=w+.05)return H
   // Aprons bridge the small difference between the oblique treads
   // and the straight edges of the deck and flush out the public gates.
   if(i===2){
     if(y>H-.944&&(abs(u-.327)<1.944&&z>1.58&&z<2.526||
        abs(u-69.21)<1.996&&z< -1.52&&z> -2.648))return H
     if(abs(u-74.675)<1.575&&abs(z+.284)<1.722)return 2.269
   }
   return foot(context,u,z,y)
 }
 function block(x,z,view){
   const u=x+halfD,y=view-1.655,upper=y>H-1.091
   if(u< -10||u>d+16||z< -29||z>25||y>H+4.1)return false
   for(const b of boxes){
     if(abs(u-b.u)>6||abs(z-b.v)>6)continue
     const [p,t]=b.local(u,z),width=abs(p)
     if(width<1.598&&t> -1.512&&t<1.514){
        if(width>1.159||t< -1.139||t>1.147&&width>.699)return true
     }
     if(upper&&t>1.38&&t<1.427+b.depth-.177&&width<1.55&&width>1.093)return true
   }
   if(i===1&&!upper&&u>=2.783&&u<=15.75&&abs(z)<3.58){
     if(u<3.12||abs(z)>2.955||u>15.218&&abs(z)>1.251)return true
   }
   if(i===0&&u> -2.186&&u<3.109&&z>8.982&&z<11.531){
     if(y>4.911&&(z>10.991||u< -1.724||u>2.646))return true
   }
   for(const o of runs){
      const [p,t]=o.local(u,z)
      if(t<.053||t>o.length+.182||abs(p)>o.wide+.288)continue
      const h=o.height(t)
      if(y<h-2.843)continue
      if(y<h-1.067)return true
      if(y<h+1.286){
        if(abs(p)>o.wide-.181)return true
        if(o.kind===2&&abs(p)<.153&&t>.385&&t<o.length-.28)return true
      }
   }
   if(!upper)return supports(context,u,z,y)
   if(i===0&&u>73.207&&u<76.383&&z> -2.103&&z<3.442){
      const [p,t]=runs[2].local(u,z)
      if(t<.066)return fanOffset(u,z)<.187
      if(abs(p)<1.547)return false
   }
   if(u<left-.28||u>right+.38||abs(z)>w+.411)return false
   if(i===0&&u<left+.274)return true
   if(i===0&&u>right-.16&&abs(z)>1.655)return true
   if(i===2&&u<left+.152)return true
   if(i===2&&u>right-.091&&abs(z+.278)>1.143)return true
   if(i===1&&u<6.016&&abs(z)>1.201)return true
   if(abs(z)<halfDeck)return false
   if(i===0){
      if(z<0&&abs(u+2.133)<1.107)return false
      if(z>0&&(abs(u-1.744)<.896||abs(u-72.041)<1.113))return false
   }else if(i===1){
      if(u>d-.659)return false
   }else{
      if(z<0&&abs(u-.013)<1.098)return false
      if(z>0&&abs(u-.367)<1.56||z<0&&abs(u-69.225)<1.496)return false
   }
   return true
 }
 const site=L[key]={
   label,lon,lat,north,h:H+11.61,w:d+26,depth:59,bins:[],absoluteY:true,
   init(k){
      context.height=k.height
      if(i===1||!k.animate)return
      k.animate(function bridgeLift(){
         const eye=k.eye
         if(abs(eye.x-x)>118||abs(eye.z-z)>79)return
         for(const b of boxes){
            if(b.ride)continue
            const [X,Z]=world(b.u,b.v)
            if(abs(eye.x-X)>6.914||abs(eye.z-Z)>6.914)continue
            b.now.value=eye.y>H-.81?H:b.base
         }
      })
   },
   bridge:{d,halfD,H,runs,world},walk,block,lifts,
   build(k,b,lod){buildBridge(k,b,lod,context)},
   nearRange:91,midRange:337,phased:true,phaseMid:true,phaseFar:true
 }
 if(i===2)site.maskTree=(x,z)=>abs(x+128.91)<.01&&abs(z-2050.68)<.01
}

// The original ground grid predates two of these approaches. Keep the
// rebuilt toe of each stair separate from the street on the far side.
const supportsAt=[
 [[4.659,-2.194,.646],[4.659,2.194,.646],[69.752,-2.181,.616],[70.419,2.181,.616]],
 [[24.147,0,1.867],[64.482,0,1.902]],
 [[1.384,0,.697],[39.853,0,1.318],[68.588,0,.704]]
]
function supports(ctx,u,z,y){
 for(let [x,v,r] of supportsAt[ctx.i]){
   if(ctx.i===1){
     if(abs(u-x)<r*.56&&abs(z)<2.91)return true
   }else if((x-u)**2+(v-z)**2<r*r)return true
 }
 return false
}
function foot(ctx,u,z,y){
 const {i,runs,H,boxes}=ctx
 if(i===1||y>H-2.5)return null
 for(const o of runs){
   if(o.low>5)continue
   const [p,t]=o.local(u,z)
   if(abs(p)<o.wide+.233&&t>o.length-.133&&t<o.length+1.958)return o.low-(i===2?max(0,t-o.length-.814)*.05171:0)
 }
 for(let b of boxes){
    const [p,t]=b.local(u,z)
    if(t>=-1.583&&t<=3.172&&abs(p)<1.685)return b.base
 }
 return null
}
const cache=new WeakMap()
function atelier(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k,r=k.rng(600837)
 const glass=(col,alpha,shine=.212)=>{
    const m=new T.MeshStandardMaterial({color:col,transparent:true,opacity:alpha,roughness:shine,
      metalness:.067,depthWrite:false,side:T.DoubleSide})
    m.forceSinglePass=true
    m.userData.noShadow=true
    return m
 }
 const clear=glass(0x90c4d4,.149),frost=glass(0xabcad0,.37),pearl=glass(0xd4e0dd,.452,.393)
 const lamps=new T.MeshBasicMaterial({color:0xfff2c8,toneMapped:false})
 lamps.userData.noShadow=true
 const page=(n,w,d,col,rough,base)=>{
    const tex=k.tex(512,512,g=>{
      g.fillStyle=base;g.fillRect(0,0,512,512)
      const sx=512/w,sy=512/d
      for(let j=0;j<d;j++)for(let i=0;i<w;i++){
         const x=i*sx,y=j*sy,t=floor(r()*15)-7
         g.fillStyle='rgb('+col.map(v=>v+t).join(',')+')';g.fillRect(x+.59,y+.716,sx-1.088,sy-1.511)
         g.fillStyle='#ffffff3a';g.fillRect(x+1,y+.632,sx-1.577,.793)
         g.fillStyle='#14151025';g.fillRect(x+.479,y+.927,.791,sy-1.74)
         if(n===0){
            for(let q of [8,sx-8]){
              g.fillStyle='#251b17af'
              for(let dy of [.262,.752]){g.beginPath();g.arc(x+q,y+sy*dy,1.344,0,tau);g.fill()}
            }
         }
      }
      for(let i=0;i<5;i++)k.phases(function weatherSeams(){
         const wood=n===0
         for(let j=0;j<1975;j++){
            const x=r()*512,y=r()*512,a=wood?r()**2*76+.848:.617+r()**2*2.393
            g.fillStyle=r()>.4?(wood?'#35221718':'#2323291a'):(wood?'#f5dfbc31':'#f3efed27')
            g.fillRect(x,y,a,.616+r()*1.195)
         }
      })
    })
    tex.wrapT=tex.wrapS=T.RepeatWrapping;tex.anisotropy=k.eco?2:4
    const material=new T.MeshStandardMaterial({map:tex,roughness:rough,metalness:n===1?.128:.019,side:T.DoubleSide})
    material.name=['Tribeca · silvered decking','Liberty · polished basalt','Douglass · concrete planks'][n]
    return material
 }
 const floors=[page(0,1,19,[152,145,126],.719,'#443829'),page(1,6,6,[82,82,81],.231,'#272a28'),page(2,5,2,[170,167,153],.76,'#625e56')]
 const font=k.tex(1024,512,g=>{
   const rows=[
     ['STUYVESANT HIGH SCHOOL','#758582'],['TRIBECA BRIDGE','#515956'],
     ['Welcome to   Brookfield Place','#252b34'],['LIBERTY PARK       /       WORLD TRADE CENTER    →','#252b34'],
     ['Robert R. Douglass Bridge','#414543'],['WEST THAMES STREET','#363c41'],
     ['CHAMBERS STREET','#3c4449'],['JOSEPH P. WARD STREET','#343c43'],
     ['ELEVATOR     ↑','#3c4141'],['WEST STREET     ↓','#2c3434'],
     ['BATTERY PARK CITY    →','#214d43'],['WEST STREET  •  MANHATTAN','#38504f'],
     ['ELEVATOR     ↓','#42474a'],['BRIDGE     ↑','#47616a'],
     ['200  LIBERTY  STREET','#5a4739'],['SHOPPING   /   DINING   /   EVENTS     →','#252b34']
   ]
   for(let [j,[word,back]] of rows.entries()){
      const x=j%2*512,y=floor(j/2)*64
      g.fillStyle=back;g.fillRect(x,y,512,64)
      g.fillStyle='#f4f1e9'
      g.textAlign='center';g.textBaseline='middle'
      g.font=(j===0?'500 ':j===2?'400 ':'600 ')+(j===0?28:j===2?30:31)+'px Arial'
      g.fillText(word,x+256,y+33,468)
      g.fillStyle='#232b3262';g.fillRect(x+4,y+58,504,2)
   }
 })
 const sign=new T.MeshStandardMaterial({map:font,roughness:.529,emissive:0x212424,emissiveMap:font})
 const wire=k.tex(128,128,g=>{
    g.strokeStyle='#b2b7b1';g.lineWidth=1.589
    for(let i=-4;i<=8;i++)for(let d of S){
       g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32+d*128,128);g.stroke()
    }
 })
 wire.wrapS=wire.wrapT=T.RepeatWrapping
 const mesh=new T.MeshStandardMaterial({map:wire,side:T.DoubleSide,alphaTest:.235,roughness:.58})
 mesh.userData.noShadow=true
 const set={clear,frost,pearl,lamps,floors,sign,mesh}
 cache.set(k,set)
 return set
}
function buildBridge(k,b,lod,site){
 const {T,rod:R,box:B,group:G}=k,{i,H,d,w,world,halfD,Y,left,right}=site,near=!lod,far=lod===2
 const m=atelier(k),fine=near&&!k.eco
 function quad(p,material,uv,reverse=false){
    const q=new T.BufferGeometry()
    q.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
    q.setAttribute('uv',new T.Float32BufferAttribute(uv||[0,0,1,0,1,1,0,1],2))
    q.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3])
    q.computeVertexNormals()
    k.add(q,material);q.dispose()
 }
 const up=(a,b,y,l,r,mat,uv)=>quad([[a,y,l],[a,y,r],[b,y,r],[b,y,l]],mat,uv)
 const pane=(x,X,y,h,z,mat)=>quad([[x,y,z],[X,y,z],[X,y+h,z],[x,y+h,z]],mat)
 const plate=new T.PlaneGeometry(),matrix=new T.Matrix4(),v3=new T.Vector3()
 function label(id,x,y,z,l,h,yaw=0){
    const X=512*(id%2),Y=64*floor(id/2)
    for(let j=0;j<4;j++)plate.attributes.uv.setXY(j,(X+2+508*(j%2))/1024,1-(Y+1+(j<2?0:62))/512)
    k.add(plate,m.sign,matrix.makeRotationY(yaw).scale(v3.set(l,h,1)).setPosition(x,y,z))
 }
 function beam(a,b,width,height,material,extend=0){
    const x=b[0]-a[0],z=b[2]-a[2],y=b[1]-a[1],l=hypot(x,z)
    if(l<.0002&&abs(y)<.0002)return
    B(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,width,height,hypot(l,y)+extend,material,atan2(x,z),-atan2(y,l))
 }
 function Hdeck(a,X,Z,V,floor=H){
    const len=X-a,span=V-Z
    B((a+X)*.5,floor-.273,(Z+V)*.5,len,.533,span,i===1?ash:iron)
    const n=i===1?.232:.357
    const uv=i===0?[0,a*.334,1,a*.334,1,X*.334,0,X*.334]:[a*n,0,a*n,span*n,X*n,span*n,X*n,0]
    up(a,X,floor,Z,V,m.floors[i],uv)
 }
 const t={k,T,m,site,R,B,G,up,pane,quad,Hdeck,beam,label,near,far,fine}
 function deck(){
    Hdeck(left,i===1?d-.719:right,-w,w)
    const X=i===1?d-.719:right
    for(let e of S){
       B((left+X)*.5,H-.258,e*(w+.007),X-left,.492,.116,i===1?silver:metal)
       if(!far)B((left+X)*.5,H-.157,e*(w+.078),X-left,.046,.031,cream)
    }
    if(i===1){
       // Cut against the oblique west retaining wall of Liberty Park.
       const tangent=.17283
       const v=z=>d+tangent*z
       quad([[X-.081,H-.002,-w],[X-.081,H-.002,w],[v(w)+.45,H+.008,w],[v(-w)+.45,H+.008,-w]],ash)
       B(d-.38,H-.29,0,.755,.547,w*2,ash)
    }
    for(let [u,z,r] of supportsAt[i]){
       const ground=Y(u,z),height=H-ground
       if(i===1){
          B(u,ground+height*.5-.375,z,1.703,height-.128,5.426,0xa4a095)
          B(u,H-.811,z,2.764,.584,6.15,gray)
          if(near)for(let e of S)for(let y=.511;y<height-.804;y+=.956)B(u,ground+y,e*2.717,1.708,.018,.037,0x797871)
       }else if(i===0){
          R(u,ground-.254,z,u,H-.287,z,r-.146,gray,near?12:7)
          R(u,H-.888,z,u,H-.615,z,r+.017,silver,near?12:7)
          if(near)for(let y=.178;y<height-.634;y+=1.568)R(u,ground+y,z,u,ground+y+.039,z,r-.132,iron,10)
       }else{
          const center=u>20&&u<60
          B(u,ground+.702,z,center?2.259:1.174,2.112,center?1.969:1.123,gray)
          for(let e of S)beam([u,ground+1.295,z+.458*e],[u,H-.517,z+e*1.928],center?.896:.418,.49,metal)
          if(center)for(let e of S)B(u,H-.638,e*1.841,2.032,.223,.783,ash)
       }
    }
 }
 G(b.x,0,b.z,b.ry,()=>G(-halfD,0,0,0,()=>{
    k.phases(deck)
    if(i===0)tribeca(t)
    if(i===1)liberty(t)
    if(i===2)douglass(t)
    for(let j=0;j<site.runs.length;j++)k.phases(function publicStair(){stair(t,site.runs[j])})
    for(const b of site.boxes)k.phases(function glassTower(){lift(t,b)})
    k.phases(function releasePages(){plate.dispose()})
 }))
}

function stair(t,p){
 const {T,k,m,B,R,quad,beam,site,near,fine,far}=t
 const {n,wide,high,low,length,point,dist,kind}=p,island=site.i===2,bent=kind===2
 const color=island?0xb6bdc1:0xa8a69c,rail=island?0xbdbdb5:0x999c95
 const rise=(high-low)/n
 function at(u,v,h){const [x,z]=point(u,v);return [x,h,z]}
 const top=(a,b,y,mat,u=wide,v=-u)=>quad([at(v,a,y),at(v,b,y),at(u,b,y),at(u,a,y)],mat)
 const edge=(a,b,h,H,mat,u=wide,v=-u)=>quad([at(v,a,h),at(u,a,h),at(u,b,H),at(v,b,H)],mat)
 if(!far)for(let j=0;j<n;j++){
    const a=dist(j),b=dist(j+1),Y=high-(j+1)*rise
    top(a,b,Y,color)
    edge(a,a,Y,Y+rise,island?0x959892:0x73766f)
    if(near){
       top(b-.056,b-.012,Y+.005,island?ash:0xc6c6bc,wide-.132)
       if(island)top(a+.017,a+.058,Y+.004,m.lamps,wide-.232)
       for(let d of S){
          const u=d*(wide-.038)
          // Folded sheet closing the sawtooth edge of each tread.
          quad([at(u,a,Y),at(u,b,Y),at(u,b,Y-.47-rise),at(u,a,Y-.47)],gray,null,d<0)
       }
    }
 }
 const count=bent?20:island?14:9
 for(let j=0;j<count;j++){
    const a=length*j/count,b=length*(j+1)/count
    const h=p.height(a+.075),H=p.height(b-.075)
    if(far)top(a,b,(h+H)*.5,stone)
    edge(a,b,h-.438,H-.438,iron,-wide)
    for(let s of S){
       const u=s*wide,x=at(u,a,h-.272),y=at(u,b,H-.272)
       beam(x,y,bent?.213:.121,.439,metal,.036)
       if(near)beam(at(u,a,h-.421),at(u,b,H-.421),.164,.029,ash,.027)
       if(island){
         const y0=site.Y(x[0],x[2])-.308,y1=site.Y(y[0],y[2])-.308
         quad([x,y,[y[0],y1,y[2]],[x[0],y0,x[2]]],slate,null,s<0)
         if(near){
            for(let i=0;i<4;i++){
               const t=i*.25,q=mix(a,b,t),top=mix(h,H,t)-.277
               const base=mix(y0,y1,t)
               beam(at(u+s*.034,q,base),at(u+s*.034,q,max(top,base+.007)),.053,.043,0x4c5050)
            }
         }
       }
       if(!far){
          const z=s*(wide-.076)
          R(...at(z,a,h+1.024),...at(z,b,H+1.024),.045,rail,near?8:5)
          if(!j||j%2===0||bent)R(...at(z,a,h-.136),...at(z,a,h+1.024),.047,metal,6)
          if(j===count-1)R(...at(z,b,H-.137),...at(z,b,H+1.028),.047,metal,6)
          if(near){
             const U=z-s*.134
             for(let off of island?[.122,.876]:[.174,.409,.658,.857]){
                beam(at(z,a,h+off),at(z,b,H+off),.033,island?.043:.059,alloy,.008)
             }
             R(...at(U,a,h+.833),...at(U,b,H+.833),.027,rail,7)
             if(j%2===0)R(...at(U,a,h+.804),...at(z,a,h+.747),.018,iron,5)
             if(island){
                quad([at(z,a,h+.121),at(z,b,H+.121),at(z,b,H+.894),at(z,a,h+.894)],m.mesh,[0,0,(b-a)*4,0,(b-a)*4,3.79,0,3.79])
                if(fine)beam(at(z,a,h+.979),at(z,b,H+.979),.031,.018,m.lamps)
             }
          }
       }
    }
    if(bent&&!far){
       R(...at(0,a,h+.916),...at(0,b,H+.916),.048,alloy,near?9:5)
       if(j%2===0)R(...at(0,a,h-.121),...at(0,a,h+.904),.044,metal,6)
       if(j===count-1)R(...at(0,b,H-.07),...at(0,b,H+.899),.044,metal,6)
    }
 }
 if(low<5){
    const [x,z]=point(0,length)
    // The arc tangent points toward +X at the top of the fan stair.
    const yaw=p.a
    const P=point(0,length+.937)
    if(island){
       const land=(u,t,y)=>at(u,length+t,low+y),w=wide+.176
       for(let [a,b,h,H] of [[-.068,.814,0,0],[.814,1.955,0,-.059]]){
          quad([land(-w,a,h),land(-w,b,H),land(w,b,H),land(w,a,h)],color)
          for(let side of S)quad([land(side*w,a,h),land(side*w,b,H),land(side*w,b,H-.41),land(side*w,a,h-.41)],metal,null,side<0)
       }
       quad([land(-w,1.954,-.059),land(w,1.954,-.059),land(w,1.954,-.469),land(-w,1.954,-.469)],stone,null,true)
    }else B(P[0],low-.199,P[1],wide*2+.417,.394,2.03,color,yaw)
    if(near)for(let j=0;j<5;j++){
       const u=(j-2)*.141
       const X=x+sin(yaw)*(.673+u),Z=z+cos(yaw)*(.673+u)
       B(X,low+.003-(island?max(0,u-.141)*.05171:0),Z,wide*2-.21,.009,.031,island?silver:0x6c6e67,yaw)
    }
 }
}
function lift(t,e){
 const {k,T,m,B,R,G,beam,label,near,far,site}=t
 const {base,v,u,a,depth,H}=e
 const top=H-base,crossing=site.i===1,chambers=site.i===0
 const ironwork=chambers?0x828982:crossing?0x8c8273:0xb0b3ad
 G(u,base,v,a,()=>{
    // Shaft glazing and the covered link into the open span.
    if(!crossing)B(0,-.202,.777,3.326,.394,4.739,alloy)
    if(!crossing){
       for(let d of S){
          B(d*1.43,(top+3.527)*.5,0,.037,top+3.421,2.828,far?metal:m.frost)
          for(let q of S)B(d*1.449,(top+3.534)*.5,q*1.398,.123,top+3.535,.124,ironwork)
          if(!far)B(d*1.463,(top+3.572)*.5,0,.104,top+3.572,.086,ironwork)
       }
       B(0,(top+3.555)*.5,-1.431,2.872,top+3.457,.035,far?metal:m.pearl)
       B(0,top+3.635,0,3.048,.185,3.057,alloy)
       B(0,(top+2.421)*.5,1.351,2.816,top-2.422,.037,far?metal:m.frost)
       B(0,top+3.026,1.351,2.816,1.168,.037,far?metal:m.pearl)
       for(let side of S){
          B(side*1.302,(top+2.297)*.5,-.991,.063,top+2.227,.083,ash)
          if(chambers){
             B(side*1.507,.391,0,.154,1.081,3.063,0x9c9c91)
             B(side*1.507,.945,0,.14,.066,3.09,beige)
          }
       }
       if(!far){
          const count=chambers?6:4
          for(let j=0;j<=count;j++){
             const y=(top+3.614)*j/count
             for(let d of S){
                B(d*1.48,y,0,.074,.067,2.913,ironwork)
                if(d<0||y>2.432&&(y<top||y>top+2.411))B(0,y,d*1.439,2.917,.065,.08,ironwork)
                if(chambers&&j<count){
                   const rise=(top+3.614)/count
                   R(d*1.466,y,-1.353,d*1.466,y+rise,1.353,.033,iron,6)
                   if(near)R(d*1.469,y,1.352,d*1.469,y+rise,-1.354,.032,metal,5)
                }
             }
          }
          if(near){
             for(let y of [top+3.318,top+3.381,top+3.444,top+3.507])B(0,y,1.427,2.661,.032,.105,slate)
             B(0,top+3.16,-.558,1.408,.664,.974,metal)
             for(let x of [-.558,-.514,.519,.564])R(x,.09,-1.047,x,top+3.383,-1.047,.017,slate,6)
          }
       }
       B(0,top-.164,1.365+depth*.5,2.694,.321,depth+.158,alloy)
       for(let side of S){
          B(side*1.304,top+.128,1.346+depth*.5,.117,.247,depth+.121,ironwork)
          B(side*1.304,top+2.442,1.346+depth*.5,.115,.221,depth+.119,ironwork)
          B(side*1.309,top+1.292,1.321+depth,.109,2.461,.086,ironwork)
          if(near){
             B(side*1.304,top+1.333,1.346+depth*.5,.029,2.188,depth+.085,m.pearl)
             B(side*1.218,top+.877,1.346+depth*.5,.068,.062,depth+.047,alloy)
          }
       }
       B(0,top+2.631,1.312+depth*.5,2.793,.128,depth+.219,ironwork)
       if(near)B(0,top+2.548,1.344+depth*.5,1.049,.056,depth*.739,m.lamps)
    }
    for(let y of [0,top]){
       for(let d of S){
          B(d*1.197,y+1.222,1.379,.393,2.444,.13,ironwork)
          B(d*.902,y+1.121,1.337,.117,2.256,.133,metal)
          B(d*.788,y+1.118,1.281,.101,2.197,.063,slate)
          B(d*1.078,y+1.113,1.449,.258,2.211,.061,silver)
       }
       B(0,y+2.386,1.369,2.71,.302,.193,ironwork)
       B(0,y+.014,1.347,1.65,.035,.192,metal)
       if(near){
          B(.987,y+1.127,1.495,.138,.292,.039,ash)
          R(.987,y+1.123,1.521,.987,y+1.123,1.541,.049,m.lamps,10)
          B(0,y+2.384,1.473,1.212,.231,.019,slate)
          label(y?12:8,0,y+2.387,1.489,1.153,.206)
          for(let j=0;j<3;j++)B(0,y+.035,1.302+j*.061,1.43,.008,.014,slate)
       }
    }
    if(crossing){
       for(const y of [0,top]){
          B(0,y+1.269,-1.334,2.777,2.636,.182,bronze)
          B(0,y+2.593,-.023,2.911,.136,2.772,ash)
          if(y)B(0,y-.175,.014,2.79,.35,2.756,slate)
          for(const s of S){
             B(s*1.317,y+1.311,.029,.156,2.687,2.757,0x8e8273)
             if(near)B(s*1.192,y+.803,.018,.075,.063,2.541,alloy)
          }
          if(near){
             B(0,y+2.489,-.053,1.478,.085,1.429,m.lamps)
             B(0,y+.803,-1.133,2.369,.069,.069,alloy)
             for(let j=-2;j<=2;j++)B(j*.479,y+1.27,-1.213,.442,2.364,.051,0x9d9484)
          }
       }
       return
    }
    if(far)return
    // The player and carriage use one lift progress value. The shader
    // shifts only this shaft's floor, handrails, lintel and ceiling.
    const car=new T.MeshStandardMaterial({color:0xa3aba9,roughness:.39,metalness:.476})
    car.name=site.label+' · moving cabin '+u;car.userData.noShadow=true
    car.customProgramCacheKey=()=>'westStreetCab1'
    car.onBeforeCompile=shader=>{
      shader.uniforms.liftY=e.now
      shader.vertexShader='uniform float liftY;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n transformed.y+=liftY;')
    }
    // Positions are relative to world zero for the animated contact plane.
    B(0,-base-.09,-.04,2.553,.169,2.617,car)
    B(0,-base+2.353,-.04,2.563,.16,2.606,car)
    for(let side of S){
       B(side*1.18,-base+.823,-.081,.063,.056,2.369,car)
       B(side*1.245,-base+.238,-.031,.049,.492,2.561,car)
       for(let sign of S)B(side*1.228,-base+1.136,sign*1.213,.099,2.283,.105,car)
    }
    B(0,-base+.835,-1.181,2.358,.073,.066,car)
    B(0,-base+.247,-1.269,2.474,.518,.079,car)
 })
}

function tribeca(t){
 const {k,m,B,R,G,site,up,pane,quad,beam,Hdeck,label,far,near,fine}=t
 const {H,w,left,right}=site,frame=0x939e9a
 function corridor(){
    const length=right-left,mid=(right+left)*.5
    if(!far){
       for(let d of S){
          B(mid,H+.009,d*.094,length-.062,.018,.177,slate)
          B(mid,H-.557,d*1.767,length-.024,.142,.172,iron)
          B(mid,H-.861,d*2.421,length-.024,.247,.239,silver)
       }
       B(mid,H+2.762,0,length-.08,.218,.417,slate)
       B(mid,H+2.926,0,length-.052,.156,.934,frame)
    }
    for(let d of S){
       // The glazing stops at the school lift, the return stair and
       // the eastern elevator. Opaque banks alternate with clear views.
       const walls=d<0?[[left,-3.422],[-.845,right]]:
         [[left,.574],[2.912,70.763],[73.302,right]]
       const z=d*(w-.043)
       for(let [a,b] of walls){
          const x=(a+b)*.5,len=b-a
          B(x,H+.072,z,len,.151,.092,frame)
          B(x,H+2.407,z,len,.287,.236,frame)
          if(far)continue
          const cut=3.72,q=max(a,cut),r=min(70.811,b)
          if(q<r)pane(q,r,H+.144,2.171,z,m.clear)
          if(a<q)pane(a,min(q,b),H+.144,2.164,z,m.frost)
          if(b>r&&r>q)pane(r,b,H+.144,2.164,z,m.frost)
          for(let i=0;i<=6;i++)B(x,H+.171+i*.346,z-.061*d,len,.052,.089,metal)
          B(x,H+.953,z-.172*d,len,.049,.058,alloy)
       }
       const z0=d*.261,z1=d*1.928
       if(far)B(mid,H+2.718,d*1.061,length,.15,1.83,alloy,0,d*.173)
       else{
          quad([[left,H+2.974,z0],[right,H+2.974,z0],[right,H+2.531,z1],[left,H+2.531,z1]],m.pearl)
          B(mid,H+2.463,d*2.094,length,.287,.129,alloy)
       }
    }
    if(near){
       // Steel entrance leaves at the school end. The public route
       // links the two towers without admitting visitors to the school.
       B(left-.091,H+1.293,0,.176,2.623,4.223,iron)
       for(let j=0;j<4;j++){
          const q=(j-1.5)*.981
          B(left+.033,H+1.163,q,.091,2.231,.967,frame)
          for(let h of [.81,1.691])B(left+.086,H+h,q,.041,.578,.749,0x30494b)
          B(left+.091,H+1.149,q+.392,.067,.48,.054,alloy)
       }
       label(0,left+.081,H+2.433,0,3.677,.308,half)
       for(let side of S){
          const x=68.89,z=side*1.493
          R(x,H+.014,z,x,H+.886,z,.229,0x4a5551,12)
          R(x,H+.788,z,x,H+.958,z,.24,0x303c37,12)
          R(x,H+.958,z,x,H+1.014,z,.197,shade,12)
          B(x,H+.851,z-side*.188,.312,.118,.094,shade)
          B(x,H+.401,z,.443,.214,.134,iron)
       }
    }
    const count=near?33:far?0:18
    for(let j=0;j<count;j++){
       const a=left+(j+.5)*length/count
       for(let d of S){
          const z=d*(w-.092)
          if(!(d<0&&abs(a+2.133)<1.393||d>0&&(abs(a-1.744)<1.337||abs(a-72.041)<1.322))){
             B(a,H+1.236,z,.119,2.425,.147,metal)
             if(near)B(a,H+.947,z-.147*d,.128,.054,.251,alloy)
          }
          beam([a,H+2.926,.214*d],[a,H+2.493,1.941*d],.14,.138,frame)
          if(near){
             B(a,H+2.634,.054*d,1.943,.039,.05,m.lamps)
             B(a,H+2.611,.158*d,1.968,.081,.033,0x6b6d63)
             B(a,H+2.674,.215*d,.082,.207,.133,alloy)
          }
       }
       B(a,H-.739,0,.187,.209,5.198,ash)
       if(near)B(a,H-.841,0,.317,.049,5.119,silver)
    }
 }
 function truss(){
    const a=4.133,b=69.88,panels=19,step=(b-a)/panels
    function arch(t,z){
       const u=a+t*(b-a),x=2*t-1
       return [u,H+2.669+7.051*(1-x*x),z]
    }
    for(let e of S){
       const z=2.811*e,heel=t=>[a+t*(b-a),H-.652,z]
       B((a+b)*.5,H-.647,z,b-a+.365,.337,.324,snow)
       B((a+b)*.5,H-.458,z,b-a+.39,.078,.399,alloy)
       for(let j=0;j<panels;j++){
          const p=j/panels,q=(j+1)/panels,u=arch(p,z),v=arch(q,z)
          beam(u,v,.342,.453,white,.076)
          if(!far){
             const h=heel(p),H1=heel(q)
             if(j===0)beam(h,u,.311,.308,cream)
             if(j===panels-1)beam(H1,v,.311,.306,cream)
             beam(j%2?u:h,j%2?H1:v,.239,.247,snow,.062)
             beam([u[0],u[1]+.233,z],[v[0],v[1]+.233,z],.408,.065,silver,.068)
             if(e<0){
                if(j%2===0)beam(u,[u[0],u[1],-z],.177,.177,white)
                beam([u[0],u[1],z*(j%2?1:-1)],[v[0],v[1],z*(j%2?-1:1)],.143,.138,snow)
             }
             if(near){
                B(u[0],u[1],z+e*.179,.458,.371,.067,alloy)
                R(u[0],u[1],z+e*.209,u[0],u[1],z+e*.252,.093,iron,8)
                if(j%2===0){
                   B(h[0],h[1]+.171,z,.638,.538,.387,white)
                   for(let x of S)for(let y of S){
                      const X=h[0]+x*.229,Y=h[1]+.173+y*.127
                      R(X,Y,z+.18*e,X,Y,z+.231*e,.036,rust,5)
                   }
                }
             }
          }else if(j%2===0)beam(heel(p),v,.248,.245,white)
       }
    }
 }
 function landing(){
    Hdeck(-1.93,2.863,8.975,11.26,6.721)
    const pt=(i,h=0)=>[fan[i][0],H+h,fan[i][1]]
    quad([pt(1,-.004),pt(4,-.012),pt(3,-.004),pt(2,-.003)],alloy)
    const mid=pt(0,-.009).map((v,j)=>mix(v,pt(4,-.012)[j],.496))
    quad([pt(1,-.004),pt(0,-.009),mid,pt(4,-.012)],alloy)
    for(let j of [0,1,3]){
       for(let h of [.126,.387,.702,1.063])beam(pt(j,h),pt(j+1,h),.057,.058,alloy)
       beam(pt(j,-.248),pt(j+1,-.248),.119,.515,metal)
       for(let u of [j,j+1])if(j===3||u!==1||j===0)R(...pt(u,-.128),...pt(u,1.042),.052,metal,6)
    }
    for(let [x,z,X,Z] of [[-1.927,8.929,-1.927,11.182],[-1.927,11.182,2.817,11.182],[2.817,11.182,2.817,8.929]]){
       for(let y of [.193,.542,1.032])beam([x,6.721+y,z],[X,6.721+y,Z],.064,.064,silver)
       R(x,6.632,z,x,7.743,z,.056,alloy,7)
    }
    for(let e of S){
       B(.463+e*2.133,4.777,10.987,.311,4.014,.326,stone)
       if(e<0)R(73.286,H-.649,-1.813,73.286,H+2.431,-1.813,.103,metal,8)
    }
    if(near){
       B(.43,8.018,10.783,4.728,.217,.492,0x8e9490)
       B(.43,7.878,10.668,2.47,.067,.296,m.lamps)
       for(let j=0;j<8;j++)B(-2.603,4.635+j*.263,7.897,.138,.182,6.872,gray)
       for(let d of S)R(71.16,H+.116,d*1.389,71.16,H+2.553,d*1.389,.036,metal,6)
    }
 }
 k.phases(corridor,truss,landing)
}

function liberty(t){
 const {k,m,B,R,site,Hdeck,quad,pane,beam,label,far,near,fine}=t
 const {H,w,left,d}=site,right=d-1.132,cols=18
 const run=right-left,step=run/cols,bay=step-.993
 const surface=0xd8d9d5,lining=0xedede7,mullion=0x616966,gasket=0x353c3d
 function shell(){
    const x=(left+right)*.5
    B(x,H+4.441,0,run+.17,.442,6.556,white)
    if(!far)B(x,H+4.204,0,run-.006,.048,5.783,lining)
    for(const e of S){
       const z=e*w
       B(x,H+.072,z,run,.857,.346,surface)
       B(x,H+4.125,z,run,.96,.368,surface)
       B(x,H+4.667,z,run+.061,.116,.413,alloy)
       B(x,H+4.763,z,run+.094,.064,.249,metal)
       B(x,H-.414,z,run+.09,.164,.394,iron)
       if(!far){
          B(x,H+.194,z-e*.208,run-.025,.423,.207,lining)
          B(x,H+3.976,z-e*.218,run-.024,.458,.253,lining)
          B(x,H+4.132,z-e*.402,run-.036,.164,.144,ash)
          B(x,H+.033,z-e*.378,run-.137,.059,.181,stone)
          if(near)for(let j=0;j<3;j++)B(x,H+4.077+j*.051,z-e*.482,run-.047,.021,.026,white)
       }
    }
    if(!far){
       for(let j=0;j<cols;j++){
          const u=left+step*(j+.5)
          for(let e of S){
             const v=e*1.337
             if(near)R(u,H+4.179,v,u,H+4.159,v,.09,mullion,9)
             R(u,H+4.15,v,u,H+4.173,v,.067,m.lamps,8)
          }
          B(u,H-.666,0,.25,.254,6.289,iron)
       }
    }
 }
 function panels(e){
    const z=w*e
    for(let j=0;j<=cols;j++){
       const u=left+step*j,b=step-bay
       B(u,H+2.072,z,b,3.178,.338,surface)
       if(far)continue
       B(u,H+2.079,z-e*.297,b+.243,4.158,.311,lining)
       B(u,H+.059,z-e*.476,b+.257,.127,.073,surface)
       const v=z-e*.512
       if(near&&j>0&&j<cols){
          R(u,H+2.627,v,u,H+2.627,v-e*.048,.211,gray,14)
          R(u,H+2.627,v-e*.03,u,H+2.627,v-e*.081,.194,m.lamps,14)
          for(let y of [.49,1.593,2.661,3.657])B(u,H+y,z+e*.174,b-.023,.012,.033,stone)
          B(u,H+2.18,z+e*.186,.012,4.813,.037,gray)
       }
       if(j===cols)continue
       const a=u+b*.5,vv=z-e*.03
       pane(a,a+bay,H+.488,3.174,vv,m.clear)
       const mid=a+bay*.5
       // Deep reveals and the three-by-three metal casements.
       for(let n=0;n<=3;n++){
          const U=a+n*bay/3
          B(U,H+2.077,z+.026*e,.092,3.237,.166,mullion)
          if(near){
             B(U,H+2.079,z-.086*e,.049,3.029,.082,gasket)
             B(U,H+2.106,z+.133*e,.039,3.185,.083,silver)
             for(let y of [.018,4.132])B(U,H+y,z+.19*e,.015,.81,.031,stone)
          }
          const y=.512+1.038*n
          B(mid,H+y,z,.091+bay,.094,.166,mullion)
          if(near){
             B(mid,H+y-.029,z-e*.119,bay-.052,.021,.116,gasket)
             B(mid,H+y+.027,z+e*.106,bay-.065,.048,.079,alloy)
          }
       }
       B(mid,H+.483,z-e*.282,bay-.19,.085,.373,lining,.0,-.239*e)
       B(mid,H+3.691,z-e*.271,bay-.211,.098,.379,surface)
    }
 }
 function tower(){
    const low=4.151
    Hdeck(2.978,15.482,-3.212,3.212,low)
    const toe=(u,z,y=0)=>[u,low-max(0,u-15.538)*.079+y,z]
    quad([toe(15.46,-1.386),toe(15.46,1.386),toe(18.528,1.386),toe(18.528,-1.386)],stone)
    for(let e of S){
       beam(toe(15.555,1.369*e,-.084),toe(18.528,1.369*e,-.084),.151,.29,gray)
       if(near)beam(toe(15.637,1.229*e,.007),toe(18.478,1.229*e,.007),.032,.014,alloy)
    }
    B(3.011,low+1.947,0,.185,4.078,6.56,bronze)
    B(9.105,low+4.961,0,12.749,2.936,6.479,stone)
    B(9.231,low+3.421,0,12.613,.158,6.382,0xbeb9ac)
    B(4.186,H+3.508,0,2.667,1.996,2.778,surface)
    if(!far)B(15.47,low+.028,.016,.426,.066,2.627,alloy)
    if(near)B(right-.527,H+2.648,0,.188,.117,5.762,iron)
    for(let e of S){
       const z=e*3.157
       B(9.205,low+.29,z,12.641,.727,.192,ash)
       B(9.208,low+3.207,z,12.633,.39,.191,0x7d7265)
       B(4.301,H+2.114,e*1.929,2.85,4.376,1.533,white)
       B(4.245,H+2.234,e*2.894,2.743,4.532,.413,surface)
       B(4.368,H-.279,e*2.172,2.794,.593,1.753,ash)
       if(!far){
          pane(3.214,15.457,low+.645,2.369,z,m.frost)
          for(let j=0;j<8;j++){
             const x=3.241+1.731*j
             B(x,low+1.837,z,.128,2.453,.218,bronze)
             if(near)B(x,low+1.158,z-.179*e,.114,1.916,.17,0xa99b85)
          }
          B(8.231,low+3.298,e*1.717,9.622,.073,.118,m.lamps)
          B(15.429,low+1.503,2.329*e,.237,3.105,1.78,bronze)
          B(15.567,low+1.634,2.301*e,.069,2.583,1.596,0x4c585a)
          B(15.44,low+1.14,e*1.336,.353,2.398,.118,alloy)
          B(5.779,H+1.291,e*2.131,.19,2.548,1.419,0x77766e)
          B(5.889,H+1.273,e*2.153,.108,2.374,1.199,0x526368)
          B(5.951,H+1.113,e*1.663,.067,.493,.053,alloy)
       }
    }
    B(15.52,low+4.438,0,.329,3.94,6.707,white)
    if(near){
       B(15.739,low+2.891,0,.187,.589,6.746,0x624f43)
       label(14,15.842,low+2.948,0,4.259,.467,half)
       label(9,15.287,low+2.834,0,2.477,.351,-half)
       for(let x of [8.266,right-5.524]){
          for(let e of S)R(x,H+4.152,e*1.683,x,H+3.608,e*1.683,.042,iron,7)
          B(x,H+3.289,0,.125,.623,5.147,0x292f37)
          label(3,x-.073,H+3.291,0,5.08,.553,-half)
          label(2,x+.074,H+3.41,-1.296,2.392,.31,half)
          label(15,x+.074,H+3.279,.994,2.497,.211,half)
       }
    }
    for(let e of S){
       const x=right+.647+e*.525
       B(x,H+1.068,e*3.087,1.391,2.172,.138,silver)
       B(x,H+2.194,e*3.087,1.41,.092,.166,metal)
       if(near){
          B(right-.527,H+1.923,2.275*e,.219,3.901,.127,alloy)
          R(right-.557,H+2.794,e*1.762,right-.557,H+4.139,e*1.762,.046,iron,7)
       }
    }
 }
 k.phases(shell,()=>panels(-1),()=>panels(1),tower)
}
function douglass(t){
 const {k,m,B,R,site,up,quad,beam,label,far,near,fine}=t
 const {H,w,left,right,d,runs}=site
 const mid=(left+right)*.5,span=right-left
 const steel=0xa7afae,wall=0x858b8b,weathered=0x7c8481
 function canopy(){
    B(mid,H+3.287,0,span+.381,.177,.427,steel)
    if(!far){
       B(mid,H+3.159,0,span+.283,.107,.193,wall)
       B(mid,H-.628,0,span+.038,.228,.433,steel)
    }
    for(let e of S){
       const edge=2.656*e
       if(far)B(mid,H+3.718,edge*.5,span+.391,.133,2.689,alloy,0,-e*.243)
       else{
          quad([[left-.141,H+3.442,e*.035],[right+.141,H+3.442,e*.035],
             [right+.141,H+4.067,edge],[left-.141,H+4.067,edge]],m.frost)
          B(mid,H+3.974,edge,span+.329,.197,.115,metal)
          B(mid,H+4.093,edge,span+.331,.064,.143,alloy)
          if(near){
             B(mid,H+3.192,e*.34,span+.061,.092,.151,silver)
             B(mid,H+3.192,e*.219,span+.114,.049,.057,metal)
             B(mid,H+3.093,e*.066,span-.129,.026,.043,m.lamps)
             B(mid,H-.673,1.002*e,span-.061,.176,.174,iron)
          }
       }
    }
 }
 function spanRibs(a,b,n){
    const len=b-a
    const V=(x,e,y)=>[x,H+y,2.263*e]
    const arch=(t,side,e)=>V(mix(a,b,t),e,1.381+side*1.396*sin(pi*t))
    for(let j=0;j<=n;j++){
       if(j===n&&a<2)continue
       const p=j/n,q=(j+1)/n,x=mix(a,b,p)
       for(let e of S){
          const z=2.187*e
          B(x,H+1.464,z,.163,3.549,.168,steel)
          if(!far){
             // Dogleg canopy supports, face flanges, then exposed
             // stainless tie rods between their feet and elbows.
             beam([x,H+3.203,z],[x,H+3.526,e*1.396],.167,.163,steel,.067)
             beam([x,H+3.524,e*1.396],[x,H+3.763,e*1.502],.153,.168,steel)
             beam([x,H+3.184,e*.179],[x,H+3.856,e*2.632],.204,.193,steel,.077)
             beam([x,H+3.183,e*.227],[x,H+3.185,e*.479],.216,.222,wall)
             if(near){
                B(x,H+1.465,z-.096*e,.214,3.561,.047,alloy)
                B(x,H+1.465,z+.093*e,.204,3.559,.035,alloy)
                B(x,H+3.157,z,.251,.198,.176,silver)
                beam([x,H+3.311,e*.21],[x,H+3.934,e*2.612],.276,.067,wall,.134)
                beam([x,H+3.45,e*.233],[x,H+4.079,e*2.625],.086,.078,alloy)
                B(x,H-.164,z,.289,.493,.274,silver)
             }
          }
          if(j===n)continue
          for(let s of S){
             const A=arch(p,s,e),D=arch(q,s,e)
             beam(A,D,.227,.254,steel,.057)
             if(far)continue
             if(near){
                const C=[x,A[1],A[2]+.154*e]
                B(C[0],C[1],C[2],.345,.219,.061,alloy)
                for(let k of S)for(let l of S){
                   const Y=A[1]+l*.062,U=x+k*.096
                   R(U,Y,C[2]+e*.019,U,Y,C[2]+e*.063,.022,bronze,5)
                }
                const y=s*.146
                beam([x,A[1]+y,A[2]],[D[0],D[1]+y,D[2]],.258,.035,silver,.022)
             }
             const C=V(x,e,s>0?2.947:.069),F=V(mix(a,b,q),e,s>0?.069:2.947)
             R(...C,...F,.021,wall,5)
             if(fine){
                const P=C.map((v,i)=>mix(v,F[i],.116))
                R(...C,...P,.043,iron,7)
             }
          }
       }
       if(!far){
          B(x,H-.484,0,.163,.322,4.253,metal)
          if(j<n&&near)for(const e of S)beam([x,H-.61,e*1.889],[mix(a,b,q),H-.61,-e*1.889],.107,.096,weathered)
       }
    }
 }
 function mesh(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)
    const P=(t,h)=>[a[0]+t*dx,H+h,a[1]+t*dz]
    if(!far){
       const count=ceil(len/2.683)
       for(let j=0;j<=count;j++){
          const q=j/count
          R(...P(q,.008),...P(q,1.111),.036,wall,6)
       }
       R(...P(0,1.116),...P(1,1.116),.043,alloy,near?8:5)
       if(near){
          quad([P(0,.09),P(1,.09),P(1,1.035),P(0,1.035)],m.mesh,[0,0,len*4.129,0,len*4.129,3.901,0,3.901])
          beam(P(0,.143),P(1,.143),.034,.058,steel)
          beam(P(0,1.048),P(1,1.048),.053,.038,wall)
       }
    }
    beam(P(0,.061),P(1,.061),.143,.114,steel)
 }
 function landings(){
    mesh([left,2.014],[left,-2.014])
    mesh([left,-2.014],[-1.242,-2.014])
    mesh([1.266,-2.014],[67.441,-2.014])
    mesh([left,2.014],[-1.383,2.014])
    mesh([2.167,2.014],[right,2.014])
    mesh([right,2.014],[right,.969])
    mesh([right,-1.501],[right,-2.014])
    for(let [j,p] of runs.entries()){
       const [a,b]=p.point(-p.wide,0),[c,d]=p.point(p.wide,0),z=j?-1.53:1.581
       quad([[a,H-.006,z],[a,H+.001,b],[c,H+.001,d],[c,H-.006,z]],steel,null,!!j)
       const x=j?69.307:.367
       if(!far){
          B(x,H+2.819,j?-2.069:2.069,3.058,.487,.115,slate)
          for(let s of S)B(x+s*1.214,H+3.245,j?-2.069:2.069,.057,.459,.065,weathered)
          label(j?7:5,x,H+2.816,j?-2.001:2.001,2.998,.436,j?0:pi)
          label(4,x,H+2.816,j?-2.138:2.138,2.998,.437,j?pi:0)
       }
    }
    for(const x of [1.384,39.853,68.588])for(const e of S){
       R(x,H+1.381,2.212*e,x,H+1.381,2.49*e,.221,gray,near?12:8)
       if(near){
          R(x,H+1.381,2.476*e,x,H+1.381,2.53*e,.128,iron,10)
          R(x,H+1.381,2.518*e,x,H+1.381,2.552*e,.084,alloy,9)
          for(let j=0;j<6;j++){
             const p=tau*j/6,u=x+.159*sin(p),v=H+1.381+.159*cos(p)
             R(u,v,e*2.484,u,v,e*2.516,.026,bronze,5)
          }
       }
    }
 }
 k.phases(canopy,()=>spanRibs(1.384,39.853,15),()=>spanRibs(39.853,68.588,11),landings)
}
for(let i=0;i<dims.length;i++)install(i,dims[i])
})()
