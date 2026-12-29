'use strict'
// 190 Street, Washington Heights. The two MTA entrance points are linked
// by one continuous public route. Ground elevations stay in city datum.
;(()=>{
const F=window.CityFortTryon
if(!F)return
const {frame,lerp,ramp,curve,surface,faces,skin,vault,tools}=F
const {PI,abs,min,max,hypot,sqrt,sin,cos,atan2,floor,round,ceil}=Math
const half=PI/2,tau=2*PI,D=[-1,1]
const H=frame(150.221,177.871,-.151),T=frame(2.754,-3.81,.31217573317176195)
const ry=CityGeo.theta-19*CityGeo.radians+H.a
const local=(X,Z)=>H.at(...F.local(X,Z)),world=(x,z)=>F.world(...H.to(x,z))
const [X0,Z0]=world(0,0),[lon,lat]=CityGeo.inverse(X0,Z0)
let ground
const base=(x,z)=>ground(...world(x,z)),hill=(u,v)=>base(...T.to(u,v))
const U=61.123,M=33.855,P=29.919,C=-22.21,N=-33.89,S=N+201.168
const west=-7.705,east=6.42,south=9.111,door=4.831
const liftsAt=[-1.541,1.846,5.233]
const column=[-2.127,3.773]
const gate=107.233,under=3.876
const stair=[[-5.814,-3.191,64.734,63.585,7],[-2.091,.621,63.585,62.272,8],[1.558,3.992,62.272,U,7]]
const slope=x=>x<-5.814?64.734:x< -2.091?lerp(64.734,63.585,ramp(x,-5.814,-3.191)):
  x<1.558?lerp(63.585,62.272,ramp(x,-2.091,.621)):lerp(62.272,U,ramp(x,1.558,3.992))
const top=(x,z)=>lerp(base(x,z)+.046,64.734,ramp(x,-8.861,-5.814))
const stairAt=(x,z)=>x< -5.814?top(x,z):slope(x)
const tunnel=u=>lerp(M,32.926,ramp(u,under,gate))
const apron=(u,v)=>lerp(tunnel(gate),hill(u,v)+.043,ramp(u,gate,111.516))
const benchZ=[-22.581,21.176,63.956,106.736,149.516]
const railZ=-5.674,landingHalf=2.622,run=8.442,flight=3.546
const runAt=d=>M-1.968*(ramp(d,0,flight)+ramp(d,run-flight,run))
const flightX=6.188,insideRail=5.143,outsideRail=7.233
const ticket=-5.131
const lifts=liftsAt.flatMap(z=>[M,U].map((y,i)=>({
 building:'190 Street',landingLabel:i?'Fort Washington Avenue':'Bennett Avenue & trains',cabin:'fortWashington',x:-1.642,z,y,r:1.447,
 fromFloor:i+1,toFloor:2-i,name:i?'Bennett Avenue & trains':'Fort Washington Avenue',duration:4.727,
 to:{x:-1.342,z,y:i?M:U,yaw:i?.694:2.166,pitch:.017,fov:68}
})))
// Only beneath the station walls, the three flights of stairs, and the
// final rock lip of the Bennett portal. There is no cut over the train.
const mat=a=>'mat2('+[cos(a),sin(a),-sin(a),cos(a)].map(t=>t.toFixed(9)).join(',')+')'
window.FortWashingtonOpening=point=>'{ vec2 fw='+mat(ry)+'*(('+point+')-vec2('+X0.toFixed(6)+','+Z0.toFixed(6)+'));'+
 'if(fw.x> -6.1&&fw.x<7.4&&fw.y> -8.1&&fw.y<24.8){'+
 'if((fw.x> -2.999&&fw.x<6.281&&fw.y> -7.536&&fw.y<9.067)'+
 '||(fw.x>3.126&&fw.x<6.677&&fw.y>8.812&&fw.y<22.722)'+
 '||(fw.x> -5.718&&fw.x<6.677&&fw.y>20.501&&fw.y<24.557))discard;}'+
 'if(fw.x>87.&&fw.x<110.){vec2 tv='+mat(T.a)+'*(fw-vec2(2.754,-3.81));'+
 'if(tv.x>91.31&&tv.x<107.321&&abs(tv.y)<2.207)discard;}}'
const maskEntrance=(x,z,name)=>name==='190 St'&&abs(x+3384.15)<1.13&&abs(z+15800.38)<1.13
function maskTree(X,Z){
 const [x,z]=local(X,Z)
 if(x> -8.062&&x<7.693&&z> -10.979&&z<14.728||
   x> -8.77&&x<7.37&&z>19.789&&z<25.255||x>2.835&&x<7.255&&z>14&&z<20)return true
 if(x<84)return false
 const [u,v]=T.at(x,z)
 return u>91&&u<111.531&&abs(v)<5.69
}
function clearPlanting(clear){
 clear(...world(-.327,2.15),7.9,13.179,ry)
 clear(...world(-.92,22.54),8.052,2.481,ry)
 clear(...world(4.918,17.312),2.392,3.713,ry)
 clear(...world(...T.to(100.442,0)),11.186,6.388,ry+T.a)
}
function upper(x,z){
 if(x< -10.163||x>7.118||z< -7.446||z>24.759)return null
 if(z>=20.431&&z<=24.651&&x<6.775)return stairAt(x,z)
 if(x>3.013&&x<6.775&&z>8.618&&z<20.566)return U
 if(x> -2.862&&x<6.227&&z<9.255)return U
 return null
}
function platform(x,z,y){
 const dx=abs(x-C),d=abs(z-railZ)-landingHalf
 if(z<N||z>S||dx>7.64)return null
 if(d<=0&&y>M-.811)return M
 if(dx<3.648)return null
 if(dx>insideRail-.087&&dx<outsideRail+.087&&d>=0&&d<=run)return runAt(d)
 return P
}
function lower(x,z,y){
 if(x<C-7.7||x>113||z<N-19.2||z>S+.1)return null
 if(x<=C+7.63)return platform(x,z,y)
 if(z< -3.052&&z> -8.302&&x<2.8)return M
 if(x> -2.881&&x<6.111&&z<7.976&&z> -7.078)return M
 const [u,v]=T.at(x,z)
 if(u<1.551||abs(v)>2.124||u>111.516)return null
 return u<=gate?tunnel(u):apron(u,v)
}
function walk(x,z,eye){
 if(eye===-1||eye===-2)return lower(x,z,eye===-1?M:P)
 const y=eye-1.655
 if(y>46.8)return upper(x,z)
 const v=lower(x,z,y)
 if(v===null||abs(v-y)>1.463)return null
 return v
}
function topBlock(x,z){
 if(x< -11.472||x>7.541||z< -11.71||z>25.386)return false
 if(x< -7.901&&x> -8.989&&z>8.254&&z<19.173)return true
 if(z>14.683){
   if(x< -9.13)return abs(x+9.836)<.266&&abs(z-20.308)<.273
   if(x>6.276&&x<7.354)return z<25.081
   if(z>24.196)return z<25.181&&x<6.801
   if(z>20.883)return false
   return x<3.367&&x> -8.961&&z>19.92||x>2.768&&x<3.644
 }
 if(z>8.442){
   if(x>3.566&&x<6.11){
      if(z<9.542)return abs(x-door)>.791
      if(z>13.804)return abs(x-door)>1.051
      return false
   }
   return x> -3.647&&x<6.927&&z<9.361||x>1.572&&x<7.147
 }
 if(x< -3.401)return x> -8.145&&z> -8.013&&z<6.937
 if(x> -2.384&&x<5.809&&z> -6.813){
   return abs(x-2.046)<.511&&column.some(d=>abs(z-d)<.511)
 }
 return x<7.205&&z> -10.377-.162*x
}
function platformBlock(x,z,y){
 const dx=abs(x-C),d=abs(z-railZ)-landingHalf
 if(x>C+7.619||dx>8.12||z<N-.3||z>S+.34)return false
 if(d<=0&&y>M-.841){
   if(x<C-7.314)return true
   return d>-.224&&(dx<insideRail+.241||dx>outsideRail-.241)
 }
 if(dx<3.958||dx>7.242||z<N+.352||z>S-.352)return true
 if(dx>insideRail-.263&&d<run+.093){
   if(dx<insideRail+.263||dx>outsideRail-.263)return true
   if(d<-.069&&y<M-.881)return true
   return y<runAt(d)-.681
 }
 if(dx>6.301&&benchZ.some(a=>abs(z-a)<2.013))return true
 return false
}
function lowBlock(x,z,y){
 if(x<C+7.62)return platformBlock(x,z,y)
 if(z< -3.052&&x< -2.805){
   if(z< -8.007||z> -3.318)return true
   if(x> -14.289&&x< -11.967&&z< -6.511)return true
   if(abs(x+8.672)<.876&&abs(z-ticket)>.779)return true
   return false
 }
 if(x<=5.585&&x> -2.805){
   if(z>7.49||z< -6.787&&x>2.665||z< -8.011||x< -2.383&&z> -3.311)return true
   if(abs(x-2.046)<.486&&column.some(t=>abs(z-t)<.486))return true
   return false
 }
 if(x<6.132&&z> -3.091&&z<7.7)return x>5.638
 const [u,v]=T.at(x,z)
 if(u>106.806&&u<107.966&&abs(v)>.621)return true
 if(u>=107.96&&u<112)return abs(v)>1.98
 return u<2.207||abs(v)>1.754
}
function block(x,z,eye){
 if(z>N-17&&z<S+1&&x>C-8.4&&x<114.21){
    const y=eye-1.655
    if(y<40&&x<84&&y<base(x,z)-1.31)return lowBlock(x,z,y)
    if(x>84){
      const [u,v]=T.at(x,z)
      if(u>90.57&&u<107.95&&abs(v)<6.732){
        if(abs(y-tunnel(u))<1.57&&abs(v)<2.233)return lowBlock(x,z,y)
        return u>92.691&&abs(v)<2.697+.267*(u-92.691)
      }
      if(u<=90.57&&abs(v)<2.586&&abs(y-tunnel(u))<1.49)return lowBlock(x,z,y)
      return false
    }
    return topBlock(x,z)
 }
 return false
}

const iron=0x273338,gateGreen=0x234841,brass=0xb59862,fenceGreen=0x416860
const steel=0x9e9e93,pale=0xdedbd2,black=0x111619,grille=0x292225
function lattice(k,x,y,z,w,h,lod){
 const {box:B}=k
 B(x,y+h*.5,z,w,h,.186,0x1a191a)
 for(let d of D)B(x+d*(w*.5-.051),y+h*.5,z+.109,.094,h,.084,grille)
 B(x,y+h*.5,z+.128,.081,h,.073,grille)
 B(x,y+h-.355,z+.119,w,.081,.097,grille)
 B(x,y+.193,z+.134,w,.301,.042,0x36282a)
 if(lod)return
 for(let d of D){
   const x0=x+w*.497*d
   for(let i=.148;i<w+h;i+=.241){
     const u=max(0,i-h),v=min(i,w)
     if(v-u<.06)continue
     const a=x0-d*u,b=x0-d*v,f=y+i-u,g=y+i-v
     B((a+b)*.5,(f+g)*.5,z+.123+d*.013,hypot(a-b,g-f),.019,.024,d<0?0x5c4a43:0x433536,0,0,d*.785398)
   }
   for(let q of [.634,1.76])B(x0-d*.236,y+q,z+.177,.463,.055,.025,grille)
 }
}
function panes(k,x,y,z,w,h,lod){
 const {box:B}=k
 B(x,y,z,w+.158,h+.17,.236,0x8f8c81)
 B(x,y,z+.071,w+.049,h+.063,.128,0x1f2625)
 B(x,y,z+.128,w,h,.028,0x243a41)
 if(lod)return
 for(let i=0;i<=4;i++)B(x+w*(i/4-.5),y,z+.171,.046,h,.07,gateGreen)
 for(let i=0;i<=6;i++)B(x,y+h*(i/6-.5),z+.154,w,.042,.067,gateGreen)
 B(x,y-h*.5-.112,z+.067,w+.404,.19,.456,0xbab6aa)
}
function stationHouse(k,m,lod){
 const {box:B,rod:R,group:G}=k
 const b={...m,stone:m.block}
 // The stone building rises a half storey above the low iron gates on
 // Fort Washington. Three arched bays face the avenue and three the bluff.
 B(-5.278,64.295,-.526,3.972,7.937,13.785,m.block)
 B(-5.434,68.292,-.533,4.789,.222,14.261,m.cap)
 B(-5.438,68.155,-.536,4.61,.116,14.129,0x796e65)
 for(let i=0;i<3;i++){
   const z=-5.18+i*4.645
   G(-7.485,0,z,-half,()=>{
     const y=63.46+.196*i
     vault(k,b,{l:-2.32,r:2.32,d:.226,radius:1.517,spring:y+2.847,rise:.444,top:68.206,base:61.43,lod})
     lattice(k,0,y-.265,.003,3.045,3.606,lod)
     B(0,y-.199,.097,3.905,.284,.487,m.cap)
     B(2.291,65.242,.029,.487,5.78,.704,m.block)
     B(2.291,68.203,.033,.655,.241,.867,m.cap)
   })
 }
 B(-7.571,65.256,-7.479,.712,5.744,.429,m.block)
 B(1.571,69.516,-.373,9.932,3.182,18.922,m.block)
 B(1.571,71.093,-.373,10.197,.211,19.171,m.cap)
 B(1.571,70.86,-.373,10.024,.283,19.076,0x897f74)
 B(1.571,71.25,-.373,10.461,.108,19.367,0x474341)
 B(-3.073,64.112,.212,.612,8.741,17.766,m.block)
 B(6.306,64.376,-.479,.5,8.191,19.232,m.block)
 B(1.507,64.197,-8.521,9.706,8.102,2.64,m.block)
 B(-.583,64.346,south-.209,5.642,8.288,.464,m.block)
 B(4.636,66.021,11.597,3.745,3.494,5.971,m.block)
 B(4.669,67.782,11.754,4.009,.186,5.782,m.cap)
 B(.816,66.654,9.153,.715,4.474,.413,m.block)
 B(-.487,64.282,9.143,5.79,8.623,.263,m.block)
 B(-.59,68.644,9.151,6.083,.172,.389,m.cap)
 // A shallow porch on the former north entry, paired lights in each side.
 G(-.76,0,-9.948,PI,()=>{
   B(0,65.867,-.232,10.17,5.062,.458,m.block)
   B(0,68.375,-.211,10.397,.205,.685,m.cap)
   for(let x of [-3.212,0,3.212]){
      if(x===0){
        lattice(k,x,63.051,.017,2.19,3.919,lod)
        vault(k,b,{x,l:-1.602,r:1.602,d:.226,radius:1.114,spring:66.254,rise:.467,top:68.279,base:61.037,lod})
      }else{
        B(x,65.059,-.237,3.176,6.68,.541,m.block)
        for(let d of D){
          panes(k,x+.556*d,65.181,.11,.736,2.317,lod)
          if(!lod)for(let a of D)B(x+.556*d+a*.257,66.636,.147,.665,.173,.417,m.cap,0,0,-a*.519)
        }
      }
      B(x+1.516,65.142,.143,.473,6.52,.585,m.block)
      B(x+1.516,68.438,.141,.62,.187,.744,m.cap)
   }
 })
 // Hipped slate roof, weathering strips on the hips, eaves and ridge.
 const cx=1.571,cz=-.373,w=5.308,d=9.706,r=4.379,e=71.291,h=74.151
 const slate=k.finish?.('slate')||m.stone
 faces(k,slate,q=>{
   const V=(x,y,z)=>[cx+x,y,cz+z,x+z,y*1.96,.896]
   for(let sign of D){
     const a=V(sign*w,e,-sign*d),b=V(sign*w,e,sign*d),c=V(-sign*w,e,sign*d)
     const X=V(0,h,-sign*r),Z=V(0,h,sign*r)
     q(a,X,Z,b);q(b,Z,c)
   }
 })
 B(cx,h+.012,cz,.134,.107,r*2+.1,0x5a605e)
 for(let a of D)for(let t of D)R(cx+a*w,e,cz+t*d,cx,h,cz+t*r,.073,0x656664,6)
 if(lod>1)return
 for(let s of D){
    G(cx+s*4.992,0,cz,s*half,()=>{
      for(let n of [-1,0,1])for(let i of D){
        const x=5.621*n+i*.831
        panes(k,x,69.318,.039,.876,1.779,lod)
        if(s>0)panes(k,x,65.625,.066,.934,2.381,lod)
      }
      for(let j=-9;j<=9;j+=.943)B(j,70.881,.106,.113,.224,.266,0x908d82)
    })
    G(cx,0,cz+9.456*s,s<0?PI:0,()=>{
      for(let x of [-3.027,-.792,1.452,3.659])panes(k,x,69.484,.007,.971,1.654,lod)
      B(0,68.326,.093,10.147,.197,.17,0xa29e93)
    })
 }
 if(lod)return
 for(let s of D){
   const z=cz+s*9.525
   R(-3.311,68.019,z,-3.311,71.12,z,.068,gateGreen,7)
   R(6.621,61.039,z,6.621,71.12,z,.062,gateGreen,7)
   for(let j=1;j<13;j++){
     const t=j/13,y=lerp(e,h,t)+.031,a=w*(1-t),b=lerp(d,r,t)
     B(cx+s*a,y,cz,.046,.021,2*b,0x414344)
     B(cx,y,cz+s*b,a*2-.031,.021,.046,0x494948)
   }
 }
}
function fence(k,x,z,x1,z1,h,h1,rise,lod){
 const {box:B}=k,a=atan2(z-z1,x1-x),d=hypot(x1-x,z1-z),n=max(1,round(d/1.192))
 const bend=atan2(h1-h,d)
 k.group(x,0,z,a,()=>{
   for(let i=0;i<=n;i++)B(i*d/n,lerp(h,h1,i/n)+rise*.5,0,.059,rise+.083,.063,fenceGreen)
   for(let y of [.085,rise-.053])B(d*.5,(h+h1)*.5+y,0,hypot(d,h-h1),.048,.054,fenceGreen,0,0,bend)
   if(!lod){
     const count=ceil(d/.14)
     for(let i=1;i<count;i++)B(i*d/count,lerp(h,h1,i/count)+rise*.5,0,.019,rise-.058,.023,gateGreen)
   }
 })
}
function signpost(k,m,lod,g){
 const {box:B,rod:R,sphere:L}=k,x=-9.836,z=20.308,y=base(x,z)
 R(x,y-.283,z,x,y+3.697,z,.063,gateGreen,9)
 R(x,y-.151,z,x,y+.33,z,.178,gateGreen)
 R(x,y+.33,z,x,y+.746,z,.114,gateGreen)
 B(x,y+2.874,z,1.01,.448,.344,gateGreen)
 R(x,y+3.419,z,x,y+3.57,z,.158,gateGreen)
 L(x,y+3.748,z,.197,.219,.197,0x1e7852)
 L(x,y+3.631,z,.18,.117,.18,0xe3f1cb)
 if(lod)return
 for(let s of D){
   B(x,y+2.874,z+s*.182,.922,.374,.026,0x24221c)
   g.print('SUBWAY',x,y+2.873,z+s*.198,.856,.242,s>0?0:PI)
   B(x+s*.322,y+3.182,z,.043,.281,.041,gateGreen,0,0,-s*.601)
 }
 for(let w of [.319,.433,.701,2.623,3.114,3.438])R(x,y+w-.026,z,x,y+w+.023,z,.156,gateGreen)
}

// Individual leaves are folded along their midrib. A few of the shoots
// hang over the coping and curl around the arch rather than a flat plane.
function ivy(k,m,lod){
 if(lod===2)return
 const {T}=k,a=k.shared.INDivy||=(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.841}))
 a.name='190 St · climbing ivy'
 const r=k.rng(2716)
 const sun=[[.039,.102,.026],[.071,.119,.051],[.093,.159,.064],[.051,.113,.018],[.167,.198,.081]]
 const dark=[[.021,.057,.022],[.026,.049,.018],[.032,.071,.03]]
 const points=[]
 function vine(x,y,z,n,w,h,a,spread=.392){
   const left=cos(a),up=-sin(a),front=sin(a),side=cos(a)
   for(let i=0;i<n;i++){
      const start=r(),length=.19+(1-sin(start*PI)*.314)*r(),u=(start-.5)*w
      const X=x+u*left,Z=z+u*up,L=Math.ceil(length*h/.168)
      let prev=null
      for(let j=0;j<L;j++){
         const t=j/L
         const dz=.055+.182*(1-t)+.105*sin(t*4.85+i)
         const d=spread*sin(t*3.681+i*2.135)
         const p=[X+left*d+front*dz,y-h*length*t,Z+up*d+side*dz]
         if(!lod&&prev&&i%4===2)k.rod(...prev,...p,.014,0x534d33,4)
         prev=p
         for(let k=0;k<(lod?1:5);k++){
            const u=(r()-.5)*.47,q=.14*r(),v=(r()-.5)*.268
            const list=k?sun:dark
            const color=list[floor(r()*list.length)]
            points.push([p[0]+u*left+q*front,p[1]+v,p[2]+u*up+q*side,a+(r()-.5)*2.641,(k?.069:.151)+.105*r()+(lod?.049:0),color])
         }
      }
   }
 }
 vine(1.374,67.397,14.427,31,4.416,3.181,0)
 vine(4.324,67.861,14.678,13,3.941,1.477,0)
 vine(-2.322,68.635,9.301,16,2.916,3.221,0)
 vine(-3.421,70.873,6.194,23,5.447,3.382,-half)
 vine(3.118,63.101,17.169,9,4.146,.72,half)
 vine(6.579,62.62,17.311,10,4.722,.784,-half)
 faces(k,a,q=>{
    for(let [x,y,z,ang,h,c] of points){
       const ax=cos(ang),az=-sin(ang),nx=-az,nz=ax
       const t=(r()-.5)*1.771
       const V=(u,v,d,m)=>{
          const b=(u*cos(t)+v*sin(t))*h
          return [x+ax*b+nx*d*h,y+h*(v*cos(t)-u*sin(t)),z+az*b+nz*d*h,0,0,c.map(q=>q*m)]
       }
       const root=V(0,.22,-.066,1.269),tip=V(0,-.964,.398,.741)
       q(root,V(-.561,-.316,.063,.911),tip)
       q(root,tip,V(.531,-.313,.082,1.164))
    }
 })
}
function entrance(k,m,lod,TG,g){
 const {box:B,rod:R}=k
 const arch={...m,stone:m.block}
 const z1=20.582,z2=24.488
 const first=[[ -10.162,z1],[-5.814,z1],[-5.814,z2],[-10.162,z2]]
 surface(k,m.cap,first,top,.901,[-8.861,-7.224])
 const rail=[[-8.911,top(-8.911,22.22)],[-5.814,64.734]]
 for(let j=0;j<3;j++){
    const [a,b,y,h,n]=stair[j]
    const run=(b-a)/n,rise=(y-h)/n
    for(let i=0;i<n;i++){
       const x=a+run*(i+.5),q=y-(i+.5)*rise
       B(x,q-.163,22.536,run-.003,.326,3.944,m.cap)
       if(!lod){
          B(x+run*.5-.023,q+.004,22.536,.047,.012,3.906,0xb7ae98)
          B(x+run*.5+.003,q-.078,22.536,.007,.089,3.906,0x8d8b82)
       }
    }
    const v=stair[j+1]?.[0]||6.731
    B((b+v)*.5,h-.197,22.535,v-b-.007,.394,3.967,m.cap)
    rail.push([b,h],[v,h])
 }
 for(let s of D){
    const z=22.54+s*2.125,x1=s<0?3.381:6.936,x0=-8.871
    const top=x=>max(base(x,z)+.249,slope(x)+.741)
    for(let x=x0;x<x1-.005;){
       const a=min(x1,x+1.933),y=top(x),h=top(a)
       const run=hypot(a-x,h-y),theta=atan2(h-y,a-x)
       faces(k,m.block,q=>{
         const p=(t,b,s)=>[t,b,z+s*.212,t,b,b<60.6?.413:.982]
         for(let sign of D)q(p(x,y,sign),p(a,h,sign),p(a,60.001,sign),p(x,60.001,sign))
         if(x===x0)q(p(x,y,1),p(x,y,-1),p(x,60.001,-1),p(x,60.001,1))
         if(a===x1)q(p(a,h,-1),p(a,h,1),p(a,60.001,1),p(a,60.001,-1))
       })
       B((x+a)*.5,(y+h)*.5,z,run-.003,.179,.54,m.cap,0,0,theta)
       fence(k,x,z,a,z,y+.089,h+.089,1.497,lod)
       x=a
    }
    const ze=22.54+s*1.818
    for(let j=1;j<rail.length;j++){
       let [x,y]=rail[j-1],[a,b]=rail[j]
       if(s<0&&a>3.43)continue
       R(x,y+.91,ze,a,b+.91,ze,.037,steel,7)
       R(x,y-.06,ze,x,y+.907,ze,.035,steel,7)
       if(!lod){
         R(x,y+.569,ze,x,y+.579,ze+s*.136,.025,steel)
         R(x,y+.079,ze,x,y+.035,ze,.064,steel)
       }
    }
 }
 // The low masonry below the metal fences stays continuous below the
 // outer verge. The stair floor turns through ninety degrees at its foot.
 B(4.906,U-.213,17.409,3.729,.422,6.302,m.cap)
 if(!lod)for(let z=14.761;z<20.57;z+=.438)B(4.931,U+.002,z,3.326,.012,.014,0x817e70)
 B(4.811,U-.202,11.744,3.873,.396,5.117,m.cap)
 B(3.172,61.602,17.265,.387,2.886,6.261,m.block)
 B(3.172,63.071,17.265,.523,.148,6.287,m.cap)
 B(6.692,61.413,19.361,.421,2.763,10.034,m.block)
 B(6.692,62.793,19.361,.527,.142,10.103,m.cap)
 fence(k,3.174,14.222,3.174,20.26,63.136,63.136,1.877,lod)
 fence(k,6.692,14.33,6.692,24.452,62.856,62.856,1.96,lod)
 B(1.078,63.868,14.148,4.299,6.801,.517,m.block)
 B(1.071,67.294,14.152,4.432,.211,.636,m.cap)
 B(1.815,64.38,11.686,.423,5.973,4.572,m.block)
 B(3.069,62.921,11.667,.468,3.797,5.067,m.block)
 B(6.466,62.875,11.653,.433,3.728,5.117,m.block)
 vault(k,arch,{x:door,z:14.224,l:-1.844,r:1.823,d:.228,radius:1.293,spring:U+2.281,rise:.461,base:60.074,top:65.679,lod})
 B(door,U+3.254,14.573,2.586,.354,.143,0x161a21)
 B(door,U+3.448,14.566,2.593,.026,.182,pale)
 if(!lod){
   g.print('190 Street Subway Station   A',door,U+3.249,14.651,2.451,.257)
   B(door+1.61,U+1.658,14.485,.251,.312,.038,black)
   g.print('190',door+1.61,U+1.66,14.51,.193,.117)
   for(let x of [3.681,5.979]){
     B(x,U+2.864,14.486,.046,.157,.113,iron)
     B(x,U+3.662,14.418,.059,.376,.653,iron,-.056,.333)
   }
   for(let i=0;i<3;i++)B(door,U+.009,14.888+.199*i,2.782,.014,.191,0xe9b934)
 }
 signpost(k,m,lod,g)
 // Low stepped wall next to the top landing and Corbin Circle.
 const p=[[-8.516,18.953],[-8.316,13.739],[-8.256,8.493],[-7.136,7.158],[-5.229,7.046]]
 TG.wall(p,base,.453,.919)
 fence(k,-8.516,18.953,-8.256,8.493,base(-8.516,18.953)+.953,base(-8.256,8.493)+.953,1.317,lod)
}
function portal(k,m,lod,g){
 const {box:B,rod:R,group:G}=k
 const gateMetal=0x136372,Y=tunnel(gate)
 G(T.x,0,T.z,T.a,()=>{
   const slopes=[]
   const rock=k.world?.parkland?.schist||m.stone
   const r=k.rng(60231)
   // This lens of outcrop covers only the last 16 m of passage that
   // would protrude above the coarse terrain. Living rock around the arch.
   const rings=[]
   for(let j=0;j<=16;j++){
      const a=89.37+j*1.109
      const p=[]
      for(let n=-14;n<=14;n++){
        const v=n*.649+(r()-.5)*.39,u=a+(r()-.5)*.579
        const y=hill(u,v),center=1-curve(abs(v),3.493,8.373)
        const h=lerp(y-.376,max(y+.03,Y+4.27)+.46+.803*r(),center*curve(a,89.816,95.267))
        const c=.083+.098*r()
        p.push([u,h,v,u-v*.571,v+h,rock===m.stone?.879:[1.11*c,c,c*.954]])
      }
      rings.push(p)
   }
   faces(k,rock,q=>{
     for(let j=1;j<rings.length;j++)for(let i=1;i<rings[j].length;i++){
        const a=rings[j-1][i-1],b=rings[j-1][i],c=rings[j][i],d=rings[j][i-1]
        q(a,b,c);q(a,c,d)
     }
     const last=rings.at(-1)
     const below=p=>[p[0]-.061,hill(p[0],p[2])-.461,p[2],p[3],p[4]-1,p[5]]
     for(let i=1;i<last.length;i++){
        const a=last[i-1],b=last[i]
        const low=p=>abs(p[2])<=3.622?[p[0],Y+3.774,p[2],p[3],p[4]-.53,p[5]]:below(p)
        q(a,b,low(b),low(a))
     }
   })
   const arch={...m,stone:m.stone}
   G(gate-.279,0,0,half,()=>{
     vault(k,arch,{x:0,z:0,l:-4.299,r:4.299,d:.391,radius:2.552,spring:Y+2.33,rise:1.222,base:Y-1.595,top:Y+4.353,lod})
     B(0,Y+3.289,-.071,5.243,2.073,.111,0xd5dbd6)
     B(0,Y-.098,.011,4.77,.196,.578,m.cap)
     B(0,Y+2.148,.127,5.181,.282,.277,gateMetal)
     B(0,Y+2.305,.283,2.498,.316,.079,black)
     if(!lod){
       g.print('190 Street Subway Station   A',0,Y+2.301,.329,2.357,.198)
       for(let n=-2;n<=2;n++)B(n*.809,Y+2.871,-.075,.058,1.239,.064,0xb9bfb9)
       for(let i=0;i<8;i++)B(0,Y+2.516+i*.102,-.074,2.411,.044,.073,0x919895)
       for(let s of D){
         B(s*.972,Y+3.721,.411,.243,.113,.228,iron)
         B(s*.972,Y+3.651,.421,.167,.045,.164,0xffe4a8)
       }
     }
     for(let s of D)for(let i=0;i<3;i++){
       const open=!i,w=.824
       G(s*(i?.414+.839*i:.84),Y,open?.074:.143,open?s*1.591:0,()=>{
          const x=open?-s*.406:0
          B(x,1.097,0,w,2.163,.108,gateMetal)
          if(lod)return
          B(x,1.34,.059,.447,.642,.036,0x253436)
          B(x,1.336,-.061,.447,.642,.031,0x253436)
          for(let d of D){
            B(x+d*.241,1.338,.094,.037,.694,.054,0x314847)
            B(x,1.338+d*.344,.095,.513,.038,.061,0x314847)
            B(x,1.002,d*.096,.621,.069,.058,steel)
          }
          R(x+s*.283,.813,.114,x+s*.283,1.239,.114,.022,steel)
          B(x,.209,.062,.707,.294,.039,0x2f7379)
       })
     }
   })
   const apronP=[[gate,-2.608],[111.516,-2.608],[111.516,2.608],[gate,2.608]]
   surface(k,m.cap,apronP,apron,.88,[108.265,109.596,110.592])
   if(!lod){
      for(let s of D)B(gate+.282,Y+.014,s*2.196,.706,.319,.481,m.stone)
      for(let v of [-1.617,0,1.617]){
         const a=gate+.448,b=111.515
         R(a,apron(a,v)+.004,v,b,apron(b,v)+.006,v,.007,0x665f59,4)
      }
   }
 })
}

const paths=[
 [[[-9.734,22.5],[4.891,22.5],[4.891,12.149],[4.891,7.717],[1.943,6.294],[-1.229,5.242]],21.4,'walk',1.078,.117,64.875],
 [[[4.825,21.394],[4.825,11.579],[4.825,5.213],[4.514,.071],[1.948,-.227],[-1.326,1.846]],19.714,'walk',1.127,.139,U],
 [[[-1.623,-1.564],[.554,-4.667],T.to(under,0),T.to(52,0),T.to(106.24,0)],27.65,'walk',1.351,.327,M],
 [[T.to(106.764,0),T.to(32,0),T.to(under,0),[1.404,ticket],[-13.641,ticket],[C+flightX,ticket]],34.41,'walk',1.239,.173,M],
 [[[C+flightX,railZ],[C-flightX,railZ],[C-flightX,.157],[C-flightX,6.811],[C-5.227,10.661],[C-5.227,42.348]],24.05,'walk',1.263,.131,M],
 [[[C+flightX,railZ],[C+flightX,-17.995],[C+4.577,-19.977]],21.011,'walk',1.326,.124,M],
 [[[C+4.577,-19.977],[C+4.577,29.477]],28.511,'walk',1.326,.124,P],
 [[[C+5.346,27],[C+5.2,159]],36.377,'walk',1.344,.246,P],
 [[[C-5.311,138],[C-5.018,12.685]],36.377,'walk',1.344,.234,P]
]
// These two visitor cues keep the bridge and trackside routes disjoint.
for(const row of paths)if(row[5]<40)row[5]=row[5]===M?-1:-2
const A=window.CityFortWashington={U,M,P,C,N,S,H,T,west,east,south,door,under,gate,tunnel,runAt,stair,flight,
  railZ,landingHalf,run,flightX,insideRail,outsideRail,benchZ,column,liftsAt,apron,paths,walk,block,world,local}
window.Landmarks.fortWashington={
 label:'190 Street · Fort Washington Avenue',bins:[1089189],ignoreBins:[1089189],lon,lat,north:19-H.a/CityGeo.radians,
 absoluteY:true,w:102,depth:152,h:74.32,phased:true,phaseMid:true,phaseFar:true,keepFar:true,nearRange:113,midRange:336,
 lifts,walk,block,maskTree,maskEntrance,clearPlanting,
 prepareView:window.IND190?.prepareView,
 init(k){ground=k.height},
 build(k,b,lod=0){
   const m=window.CityFortBillings?.palette?.(k,lod,true)||skin(k)
   m.block||=m.stone
   const TG=tools(k,m,lod)
   k.group(b.x,0,b.z,b.ry,()=>{
     const g=lod?null:{print:window.IND190.signs(k,0)}
     k.phases(function headhouse(){stationHouse(k,m,lod)},function fortStairs(){entrance(k,m,lod,TG,g)},
              function rocks(){portal(k,m,lod,g)},function vines(){ivy(k,m,lod)})
     if(!lod)window.IND190.build(k,A)
     else{
        k.box(door,U+1.531,9.163,2.746,3.119,.231,0x283633)
        k.group(T.x,0,T.z,T.a,()=>k.box(gate-.311,tunnel(gate)+1.327,0,.18,2.77,4.971,0x17444c))
     }
   })
 }
}
})()
