// Henry Hudson Bridge. World XZ in city metres, local u east transverse,
// s north along the crossing. Authoring sources and assumptions
// NYC OTI Orthos 2024 MapServer, NYCDOT centerlines (NYC Open Data)
// www.mta.info/document/116141   west cantilever, 10 ft clear path
// future.mta.info/documents/20-YearNeedsAssessment_BridgesandTunnels.pdf
// Structural Identification of Constructed Systems, Appendix B, p.184
// 256 m plate girders, 15 m between columns, 18 m viaduct panels,
// 44 m central clearance. Approaches follow rendered relief. Individual
// plate sizes, lane widths and the Bronx landing are approximated.
;(()=>{
'use strict'
const {abs,cos,sin,hypot,max,min,atan2,ceil,floor}=Math
const geo=CityGeo,[X,Z]=[-3673,-18065],A=.284,C=cos(A),S=sin(A)
const [lon,lat]=geo.inverse(X,Z),north=(geo.theta+A)/geo.radians
const world=(u,s)=>[X+C*u+S*s,Z+S*u-C*s]
const locate=(x,z)=>[C*(x-X)+S*(z-Z),S*(x-X)-C*(z-Z)]
const S0=-312,N0=634,gate=-231.16,landing=506,mid=61,length=256.032,lower=50.48,gap=5.96
const west=-5.51,east=9.49,path=3.048,ped=west-path/2-.192
const clamp=t=>min(1,max(t,0)),mix=(a,b,t)=>a+t*(b-a)
function line(s,p){
  if(s<=p[0][0])return p[0][1]
  // The local rain grid samples this profile across each metre of the
  // crossing. Only unpack the segment that contains this station.
  for(let i=1;i<p.length;i++){
    const b=p[i]
    if(s<=b[0]){
      const a=p[i-1]
      return mix(a[1],b[1],(s-a[0])/(b[0]-a[0]))
    }
  }
  return p[p.length-1][1]
}
let land=()=>0
const floorAt=(u,s)=>land(X+C*u+S*s,Z+S*u-C*s)
// Road centrelines diverge before each approach reaches ground level.
const lowerRoute=[[-312,-29.62],[-277,-22.81],[-246,-15.3],[-220,-10.75],[-206,-7.09],[-183,-2.29],[-162,-.51],[-136,0],[215,0],[259,-1.1],[290,-4.02],[338,-10.21],[368,-12.31],[398,-12.53],[435,-14.7],[478,-18.6],[538,-24.3],[587,-29.6],[634,-31.3]]
const topRoute=[[-312,1.03],[-244,-1.15],[-199,-.58],[-152,0],[189,0],[256,1.42],[328,5.96],[367,7.8],[398,6.1],[435,2],[478,-2.5],[538,-8.2],[587,-13.5],[634,-15.2]]
const pathRoute=[[-231.16,-19.6],[-222.14,-20.16],[-202,-16.48],[-183,-10.12],[-162,-7.86],[-136,ped],[212,ped],[259,ped-1.1],[290,ped-4.02],[338,ped-10.21],[368,ped-12.31],[398,ped-12.53],[435,ped-14.7],[477,ped-18.53],[480,-26.28],[484,-27.29],[489,-29.26],[493,-32.39],[497,-36.46],[500,-41.65],[503,-47.41],[506,-54.11]]
const walkAt=s=>line(s,pathRoute)
const route=(s,top=false)=>line(s,top?topRoute:lowerRoute)
const south=[[-312,45.19],[-280,44.18],[-252,43.22],[-220,41.8],[-201,41.82],[-164,43.88],[-68,49.72],[-36,lower],[217,lower],[278,49.86],[339,49.77],[388,50.9],[415,52.78],[487,54.65],[567,55.6],[616,56.17],[634,55.47]]
const topHeights=[[-312,51.66],[-263,51.17],[-220,50.69],[-177,50.698],[-121,52.74],[-68,55.68],[-36,lower+gap],[217,lower+gap],[269,55.86],[352,54.04],[415,53.83],[487,54.67],[567,55.62],[616,56.18],[634,55.48]]
function deck(u,s,top=false){
   const h=line(s,top?topHeights:south)
   if(s< -235)return max(floorAt(u,s)+.026,mix(h,floorAt(u,S0)+.026,clamp((-235-s)/77)))
   return h
}
function pathHeight(u,s){
   if(s< -186){
      const t=clamp((s-gate)/(-186-gate))
      const origin=floorAt(u-walkAt(s)+walkAt(gate),gate)+.043
      return mix(origin,line(-186,south)+.125,t)
   }
   if(s>477)return line(477,south)+.125-.078*(s-477)
   return line(s,south)+.125
}
// North of the mapped shoreline the horizon uses a coarser DEM lattice.
const bronx=[
 [0,0,0,0],[48,44,33,0],[54,52,0,0],[55,52,41,0],[53,50,0,0]
]
function bed(u,s){
 if(s<111)return floorAt(u,s)
 const [X,Z]=world(u,s),a=X/142,b=Z/142,x=floor(a),z=floor(b),i=x+27,j=z+131
 if(i<0||i>3||j<0||j>2)return 0
 const v=a-x,w=b-z
 return max(.4,bronx[i][j]*(1-max(v,w))+bronx[i+1][j+1]*min(v,w)+(v>w?(v-w)*bronx[i+1][j]:(w-v)*bronx[i][j+1]))
}
function crossing(u,s){return abs(s-(u<4.04?-97.5+.56*u:-95.26+.014*(u-4.04)))<2.55}
function maskTrail(x,z){
   if(x< -3765||x> -3625||z> -17848||z< -18190)return false
   const [u,s]=locate(x,z)
   return s> -210&&s<119&&abs(u)<=10.8&&!crossing(u,s)
}
function maskFurniture(x,z){
   if(x< -3825||x> -3500||z> -17740||z< -18708)return false
   const [u,s]=locate(x,z)
   if(s<S0||s>N0||crossing(u,s))return false
   return abs(u-route(s))<=7.4||abs(u-route(s,true)-2)<=8.44||s>gate-2&&s<landing+3&&abs(u-walkAt(s))<=2.07
}
function maskTree(x,z){
   if(x< -3825||x> -3500||z> -17726||z< -18708)return false
   const [u,s]=locate(x,z)
   if(s<S0-6||s>N0+3)return false
   return abs(u-route(s))<11.26||abs(u-route(s,true)-2)<11.81
}
const arm=[[436,route(436,true)+east],[462,route(462,true)+east],[473,9.78],[481,12.72],[489,18.89],[498,32.52],[504,50.26],[512,61.4],[521,68.72]]
const exitPoint=(s,d)=>[line(s,arm)+d*min(2.06,.004+max(0,s-436)*.041),deck(0,min(s,464),true)-max(0,s-466)*.0176]
function vehicleGround(x,z){
   const [u,s]=locate(x,z)
   if(s<S0||s>N0)return
   if(abs(u-route(s)-.54)<5.74)return deck(u,s)+.145
   if(abs(u-route(s,true)-2.01)<7.22)return deck(u,s,true)+.145
}
function walk(u,z,eye){
   const s=abs(z+S0)<.001?S0:abs(z+landing)<.001?landing:abs(z+N0)<.001?N0:-z
   if(s<S0||s>N0||u< -57)return
   if(s>=436&&s<=521&&u>route(s,true)+east){
      const [r,y]=exitPoint(s,4.63)
      if(u>=line(s,arm)-.01&&u<r&&eye>y-.57)return y
   }
   if(s>=gate-.0001&&s<=landing&&abs(u-walkAt(s))<path/2+.151){
      const y=pathHeight(u,s)
      if(eye>y-.59)return y
   }
   if(abs(u-route(s,true)-1.99)<7.51){
      const y=deck(u,s,true)
      if(eye>y-.57)return y
   }
   if(abs(u-route(s)-.77)<5.999){
      const y=deck(u,s)
      if(eye>y-.53)return y
   }
}
function block(u,z,eye){
   const s=-z
   if(s<S0||s>N0||u< -57||u>21)return false
   if(s>=gate+.571&&s<landing-.52&&abs(u-walkAt(s))<path/2+.241&&abs(eye-pathHeight(u,s)-1.655)<.86)
      return abs(u-walkAt(s))>path/2-.164
   if(s>S0+1&&s<N0-1){
      if(s>=436&&s<=468&&u>route(s,true)+1.99)return false
      if(abs(u-route(s,true)-1.99)<7.76&&abs(eye-deck(u,s,true)-1.655)<1.14)return abs(u-route(s,true)-1.99)>6.73
      if(abs(u-route(s)-.77)<6.33&&abs(eye-deck(u,s)-1.655)<1.09)return abs(u-route(s)-.77)>5.68
   }
   return false
}
const pearl=0x91a6ad,steel=0x738a95,deep=0x465862,chrome=0xc3c8c5,black=0x273338,steelDark=0x536a73
const white=0xecece2,gold=0xe7bd56,rock=0x8d8a82,concrete=0xb7b3a8
const sides=[-1,1]
function palette(k){
 const state=k.shared
 if(state.henryHudson)return state.henryHudson
 const {T}=k,rand=k.rng(19361212)
 function stone(light,scale){
   const map=k.tex(256,256,c=>{
      c.fillStyle=light?'#b5b2aa':'#545458';c.fillRect(0,0,256,256)
      for(let i=0;i<12500;i++){
         c.fillStyle=i%2?'#211c1840':'#eee6dd35';c.fillRect(rand()*256,rand()*256,.5+rand()*1.72,.48+rand()*1.73)
      }
      c.fillStyle=light?'#544d48a6':'#171c2033';c.fillRect(0,0,256,1.53)
      for(let j=0;j<24;j++){
         c.fillStyle=light?'#91847523':'#29272427';c.fillRect(rand()*256,0,rand()*4,256)
      }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.repeat.set(1/scale,1/scale)
   const m=new T.MeshStandardMaterial({map,roughness:.81,bumpMap:map,bumpScale:.003,side:T.DoubleSide})
   const kind=light?'walk':'road'
   m.customProgramCacheKey=()=>'henry-hudson-'+kind
   m.onBeforeCompile=s=>{
      k.weather?.bind(s,kind)
      k.night?.ground(s)
   }
   return m
 }
 const label=new T.MeshStandardMaterial({map:k.tex(768,384,c=>{
   for(let i=0;i<4;i++){
      c.save();c.translate((i%2)*384,(i>>1)*192)
      c.fillStyle='#225e4c';c.fillRect(0,0,384,192)
      c.strokeStyle='#e3e5d9';c.lineWidth=4;c.strokeRect(7,7,370,178)
      c.fillStyle='#f5f3df';c.textAlign='center'
      const lines=[['HENRY HUDSON','BRIDGE','BIKE  /  PED PATH'],['MANHATTAN','Henry Hudson Pkwy','SOUTH    ↓'],['BRONX','Henry Hudson Pkwy','NORTH    ↓'],['KAPPOCK ST','Service Rd','↖    EXIT']][i]
      for(let j=0;j<3;j++){
        c.font='bold '+[32,36,24][j]+'px Arial';c.fillText(lines[j],192,[53,109,156][j],333)
      }
      c.restore()
   }
 })})
 const mesh=k.tex(128,128,c=>{
    c.strokeStyle='#65707b';c.lineWidth=3.2
    for(let x=-128;x<=256;x+=32)for(let d of [-1,1]){
       c.beginPath();c.moveTo(x,0);c.lineTo(x+d*128,128);c.stroke()
    }
 })
 mesh.wrapS=mesh.wrapT=T.RepeatWrapping;mesh.anisotropy=4
 const wire=new T.MeshBasicMaterial({map:mesh,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.46})
 wire.forceSinglePass=true;wire.userData.noShadow=true
 return state.henryHudson={path:stone(true,2.438),road:stone(false,3.42),label,wire}
}
function build(k,b,lod=0){
 const near=!lod,fine=near&&!k.eco,midDetail=lod<2
 const {T}=k,random=k.rng(193709)
 const M=midDetail?palette(k):{road:0x57595b,path:0xadaaa1}
 const box=(u,y,s,w,h,l,m,a=0,tilt=0)=>k.box(u,y,-s,w,h,l,m,-a,tilt)
 const rod=(u,y,s,x,h,t,r,m,n=6)=>k.rod(u,y,-s,x,h,-t,r,m,n)
 const face=new T.PlaneGeometry()
 const cube=new T.BoxGeometry(),Q=new T.Quaternion(),scale=new T.Vector3(),point=new T.Vector3(),euler=new T.Euler(),pose=new T.Matrix4()
 function beam(u,y,s,x,h,t,w,d,m){
   const span=hypot(x-u,h-y,t-s)
   if(span<.0001)return
   const a=atan2(x-u,t-s),pitch=atan2(h-y,hypot(t-s,x-u))
   Q.setFromEuler(euler.set(pitch,-a,0,'YXZ'))
   pose.compose(point.set((u+x)*.5,(y+h)*.5,-(s+t)*.5),Q,scale.set(w,d,span))
   k.add(cube,m,pose)
 }
 // Reuse the quad and let the kit copy each face into the frame batch.
 function quad(a,b,c,d,m,uv){
    const p=face.attributes.position
    for(let [i,t] of [[0,a],[1,b],[2,d],[3,c]])p.setXYZ(i,t[0],t[1],-t[2])
    face.attributes.uv.array.set(uv||[0,1,1,1,0,0,1,0])
    face.computeVertexNormals();k.add(face,m)
 }
 function sign(u,y,s,w,h,i,northbound){
    if(!near)return
    const U=i%2*.5,V=.5-(i>>1)*.5
    const l=northbound?1:-1
    box(u,y,s,w+.064,h+.057,.136,steelDark)
    const v=s-.073*l
    quad([u-l*w/2,y+h/2,v],[u+l*w/2,y+h/2,v],[u+l*w/2,y-h/2,v],[u-l*w/2,y-h/2,v],M.label,[U,V+.5,U+.5,V+.5,U,V,U+.5,V])
 }
 function panel(s,t,at,l,r,m,drop=0){
    const point=(u,S)=>{const [x,y]=at(S,u);return [x,y+drop,S]}
    const p=point(l,s),q=point(r,s),P=point(l,t),Q=point(r,t)
    quad(P,Q,q,p,m,[l,t,r,t,l,s,r,s])
 }
 function shell(s,t,at,l,r,h,m=steel){
    const a=at(s,l),b=at(s,r),c=at(t,l),d=at(t,r)
    quad([a[0],a[1]-h,s],[b[0],b[1]-h,s],[d[0],d[1]-h,t],[c[0],c[1]-h,t],deep)
    quad([a[0],a[1]-h,s],[c[0],c[1]-h,t],[...c,t],[...a,s],m)
    quad([d[0],d[1]-h,t],[b[0],b[1]-h,s],[...b,s],[...d,t],m)
 }
 const roadFn=top=>(s,d)=>{const u=route(s,top)+d;return [u,deck(u,s,top)]}
 const foot=(s,d)=>{const u=walkAt(s)+d;return [u,pathHeight(u,s)]}
 function linear(s,t,at,d,y,w,h,m){
    const [u,v]=at(s,d),[U,V]=at(t,d)
    beam(u,v+y,s,U,V+y,t,w,h,m)
 }
 function arch(){
    const segments=near?88:midDetail?48:24
    const base=s=>44.15-33.04*((s-mid)/(length*.5))**2
    for(let u of [west,east]){
       for(let j=0;j<segments;j++){
           const s=mid+length*(j/segments-.5),t=s+length/segments,h=base(s),H=base(t)
           beam(u,h+2.113,s,u,H+2.113,t,1.363,4.24,steel)
           if(!midDetail)continue
           for(let y of [.019,4.19])beam(u,h+y,s,u,H+y,t,1.602,.203,pearl)
           if(near){
              for(let d of [-1,1]){
                box(u+d*.742,h+2.12,s,.133,4.133,.129,j%4?pearl:steelDark)
                if(fine)for(let y of [.55,2.12,3.68])box(u+d*.823,h+y,s,.032,.134,.179,deep)
              }
           }
       }
    }
    for(let j=0;j<=20;j++){
       const step=length/20,s=mid+(j-10)*step,h=base(s)
       const bottom=deck(0,s)-1.341
       if(midDetail){
          box(1.99,h+.55,s,14.81,.68,.428,deep)
          if(j<20){
             beam(west,h+.57,s,east,base(s+step)+.57,s+step,.312,.394,steelDark)
             beam(east,h+.57,s,west,base(s+step)+.57,s+step,.312,.394,steelDark)
          }
       }
       if(bottom<h+4.66)continue
       for(let u of [west,east]){
          box(u,(bottom+h+4.112)*.5,s,.718,bottom-h-4.022,.716,pearl)
          if(!midDetail)continue
          box(u,h+4.216,s,1.31,.62,1.525,steelDark)
          box(u,bottom-.237,s,1.179,.942,1.174,steel)
          if(near)box(u+(u<0?-.365:.365),(bottom+h+4.11)*.5,s,.074,bottom-h-4.047,.84,pearl)
       }
       if(midDetail&&abs(j-10)>4){
          const tiers=ceil((bottom-h-4.112)/10.227)
          for(let l=0;l<tiers;l++){
             const a=mix(h+4.119,bottom,l/tiers),b=mix(h+4.119,bottom,(l+1)/tiers)
             beam(west,a,s,east,b,s,.291,.302,steel)
             beam(east,a,s,west,b,s,.291,.302,steel)
             box(1.99,b,s,15,.326,.372,steelDark)
          }
       }
    }
 }
 function piers(){
    for(let d of sides){
       for(let j=0;j<7;j++){
          const center=mid+d*(length/2+4.04+j*18.31)+(d<0?(j===1?1.44:j===2?-1.5:0):0)
          const top=deck(0,center)-.881
          const tower=j===0
          const lo=top-5.7
          for(let x of [west,east]){
             const footY=bed(x,center)-.991
             const H=max(footY+1.3,tower?13.16:footY+3.026)
             if(footY>lo)continue
             box(x,(H+footY)/2,center,tower?5.2:3.87,H-footY,tower?13.25:5.4,rock)
             if(midDetail)box(x,H-.4,center,tower?5.66:4.36,.83,tower?13.924:5.61,concrete)
             const step=tower?4.05:1.29
             for(let q of sides){
                const s=center+step*q
                box(x,(top+H)/2,s,1.267,top-H,1.231,steel)
                if(midDetail)box(x,H+.36,s,1.812,.704,1.821,steelDark)
             }
             if(midDetail&&tower){
                for(let i=0;i<4;i++){
                   const a=mix(H,top,i/4),b=mix(H,top,(i+1)/4)
                   for(let q of sides)beam(x,a,center+step*q,x,b,center-step*q,.446,.413,pearl)
                   box(x,b,center,.85,.753,step*2,deep)
                }
             }
          }
          if(!midDetail)continue
          box(1.99,top-.212,center,16.621,.869,tower?9.22:4.32,steel)
          const h=max(floorAt(west,center),floorAt(east,center))+2.11
          if(h<lo)for(let i=0;i<3;i++){
             const a=mix(h,top,i/3),b=mix(h,top,(i+1)/3)
             for(let x of [west,east])beam(x,a,center,3.98-x,b,center,.329,.371,steelDark)
             box(1.99,b,center,15.33,.424,.499,steel)
          }
       }
    }
 }
 function road(top){
    const at=roadFn(top),l=top?west:-5.231,r=top?east:6.741
    const edges=top?[l+.167,r-.167]:[l+.147,r-.147]
    const breaks=[S0,-235,...(top?[436,468]:[]),...(top?topHeights:south).slice(1,-1).map(a=>a[0]),...(top?topRoute:lowerRoute).map(a=>a[0]),N0].sort((a,b)=>a-b)
    for(let j=0;j<breaks.length-1;j++){
       const a=breaks[j],b=breaks[j+1],n=ceil((b-a)/(near?6:midDetail?14:34))
       for(let i=0;i<n;i++){
          const s=mix(a,b,i/n),t=mix(a,b,(i+1)/n)
          panel(s,t,at,l,r,M.road)
          shell(s,t,at,l,r,top?.992:1.19,steelDark)
          if(!midDetail)continue
          for(let u of edges){
             if(top&&u>0&&s>435&&s<468)continue
             linear(s,t,at,u,.397,.357,.82,concrete)
             if(near)linear(s,t,at,u,.824,.254,.069,chrome)
             linear(s,t,at,u+(u<0?.68:-.66),.023,.124,.013,(u<0)===top?gold:white)
             if(fine){
               linear(s,t,at,u,.079,.616,.174,rock)
               linear(s,t,at,u,-.532,.394,.757,steel)
             }
          }
       }
    }
    if(!midDetail)return
    const midLane=top?1.99:.755
    for(let s=S0+2;s<N0-4;s+=9.11){
       for(let t of sides)linear(s,s+3.184,at,midLane+t*1.737,.023,.112,.014,white)
       if(s> -262&&s<331){
          const x=route(s,top)+midLane
          box(x,deck(x,s,top)-.884,s,r-l+.472,.736,.339,steel)
          if(top&&s> -158&&s<229){
             for(let u of [west,east]){
                const y=deck(0,s),h=deck(0,s,true)
                box(u,(h+y-.437)/2,s,.494,h-y-.32,.552,pearl)
                for(let dir of sides){
                   beam(u,h-.936,s+dir*2.322,u,h-2.631,s,.289,.35,steel)
                   if(fine)box(u+dir*.242,(h+y-.438)/2,s,.086,h-y-.346,.654,steel)
                }
             }
          }
       }
    }
    if(!top)return
    for(let s=-306;s<=610;s+=36.44){
       for(let d of sides){
          if(d===1&&s>435&&s<478)continue
          const u=route(s,true)+1.99+7.31*d,y=deck(u,s,true)
          const h=y+8.8
          const x=u-d*2.51
          rod(u,y+.836,s,u,h-.51,s,.086,black,7)
          rod(u,h-.52,s,x,h,s,.063,steelDark)
          box(x,h,s,.93,.156,.342,steel)
          k.night?.light(x,h-.183,-s,0xffe1b2,1.03,'highway')
          if(near){
             box(x,h-.078,s,.763,.057,.294,white)
             rod(u,y+.814,s,u,y+1.374,s,.133,deep)
             rod(u,h-1.168,s,u-d*1.56,h-.232,s,.043,black)
          }
       }
    }
 }
 function pathDeck(){
    const intervals=[gate,-222.14,-202,-186,-183,-162,-136,-68,-36,212,217,259,278,290,338,339,368,388,398,415,435,477]
    const left=-path*.5-.052,right=path*.5+.052
    for(let j=1;j<intervals.length;j++){
       const a=intervals[j-1],b=intervals[j]
       const n=ceil((b-a)/(near?5.5:midDetail?13:32))
       for(let i=0;i<n;i++){
          const s=mix(a,b,i/n),t=mix(a,b,(i+1)/n)
          panel(s,t,foot,left,right,M.path)
          shell(s,t,foot,left,right,.428,pearl)
          linear(s,t,foot,left,.734,.068,.086,steelDark)
          if(!midDetail)continue
          linear(s,t,foot,right,.429,.264,.822,concrete)
          linear(s,t,foot,right,.876,.131,.097,chrome)
          linear(s,t,foot,left,.086,.191,.215,steel)
          linear(s,t,foot,left,-.491,.341,.372,steelDark)
          for(let x of [left,right])linear(s,t,foot,x,1.335,.085,.099,chrome)
          if(near)for(let h of [1.12,.386])linear(s,t,foot,left,h,.039,.043,steel)
          if(!near)continue
          for(let x of [left,right]){
             const start=x>0?.914:.189
             const [u,y]=foot(s,x),[U,Y]=foot(t,x)
             quad([u,y+1.317,s],[U,Y+1.317,t],[U,Y+start,t],[u,y+start,s],M.wire,[s*2.723,3.46,t*2.723,3.46,s*2.723,start*2.6,t*2.723,start*2.6])
          }
          const center=foot(s,0)[0],y=pathHeight(center,s)
          beam(center-1.46,y-.467,s,center+3.19,y-.467,s,.315,.342,steel)
          beam(center-1.38,y-.531,s,center+1.38,y-1.16,s,.147,.196,pearl)
          for(let d of [-.935,.935])linear(s,t,foot,d,-.531,.263,.315,steel)
          if(s> -195&&s<350&&i%2===0)linear(s+.042,t-.326,foot,0,.011,.064,.008,0xd1b75b)
       }
    }
    if(!near)return
    for(let s=gate+.343,i=0;s<476.93;s+=2.296,i++){
       for(let x of [left,right]){
          const [u,y]=foot(s,x)
          box(u,y+(x>0?1.063:.73),s,.085,x>0?.56:1.289,.099,steelDark)
          box(u,y+(x>0?.872:.19),s,.159,.125,.188,deep)
          if(fine&&x<0&&i%3===0)box(u+.044,y+1.098,s,.047,.089,.118,0xdaa24a)
       }
       if(i%16===2||i%16===6){
          const [u,y]=foot(s,right)
          box(u,y+1.98,s,.101,3.34,.115,steel)
          box(u-.286,y+3.692,s,.656,.114,.239,deep)
          box(u-.327,y+3.62,s,.551,.043,.183,white)
          k.night?.light(u-.327,y+3.522,-s,0xffe1b2,.75,'path')
       }
    }
    for(let s of [-222.1]){
       const [u,y]=foot(s,left)
       box(u,y+1.659,s,.121,3.33,.144,steelDark)
       sign(u+.449,y+2.925,s,1.313,.661,s<0?0:3,s<0)
    }
 }
 function abutments(){
    if(!midDetail)return
    for(let s of [-306.42,-299.17,342.72]){
       for(let top of [true,false]){
          const u=route(s,top)+(top?1.99:.76)
          const y=deck(u,s,top),span=top?14.62:11.63
          if(!top&&s>0)continue
          for(let d of sides){
             const x=u+d*span*.5
             box(x,y+3.28,s,.417,6.86,.549,chrome)
             box(x,y+6.583,s,1.011,.238,2.031,steelDark)
             box(x,y+.709,s,.632,1.631,.989,rock)
          }
          if(s>0){sign(u,y+5.66,s,4.34,1.95,2,true)}
          else if(!top&&s< -304)sign(u,y+5.717,s,4.184,1.893,1,false)
          for(let h of [6,6.84])box(u,y+h,s,span+.824,.232,.313,pearl)
          for(let i=0;i<14;i++){
             const l=u-span*.5+i*span/14
             beam(l,y+(i%2?6:6.84),s,l+span/14,y+(i%2?6.84:6),s,.119,.112,steel)
          }
          if(near)for(let i=-3;i<=3;i++){
             box(u+i*1.51,y+5.84,s,.321,.517,.329,black)
             box(u+i*1.51,y+5.814,s+(top?-.173:.173),.206,.129,.028,steelDark)
          }
       }
    }
    for(let s of [-282,-256,-233,-210,-189,-163,232,250,272,290,307,325,344,361,380,399]){
       const y=deck(0,s,true)-1.13
       const x=route(s,true)+1.99
       box(x,y,s,15.327,1.286,1.828,rock)
       for(let d of sides){
          const q=d<0?(x-1.5>route(s)+6.741?x-.4:min(x-7.15,walkAt(s)-2.49)):x+7.12
          const h=bed(q,s)-1.74
          if(h>=y)continue
          box(q,(y+h)*.5,s,1.201,y-h,1.294,concrete)
          if(d<0&&q<x-7.18)box((x-7.15+q)/2,y,s,x-7.15-q+1.37,1.284,1.816,rock)
       }
    }
 }
 // Kappock Street service road. The borough ends at the channel,
 // so tie this approach to the visible relief lattice on the Bronx side.
 function serviceRoad(){
    // The southbound lane runs back toward the bridge alongside the sidewalk.
    const seg=[477,480,484,489,493,497,500,503,506]
    const at=(s,d)=>[walkAt(s)+(d<=1.61?d:1.61+(d-1.61)*clamp((s-477)/12)),pathHeight(0,s)]
    for(let i=0;i<seg.length-1;i++){
       const s=seg[i],t=seg[i+1]
       panel(s,t,at,-1.62,1.61,M.path)
       panel(s,t,at,1.61,5.61,M.road,-.128)
       shell(s,t,at,-1.62,5.61,1.781,rock)
       if(midDetail){
          linear(s,t,at,1.61,-.071,.176,.17,concrete)
          linear(s,t,at,-1.63,.41,.15,.87,concrete)
          linear(s,t,at,5.59,.312,.26,.919,rock)
          linear(s,t,at,1.93,-.11,.078,.02,white)
          linear(s,t,at,5.12,-.113,.103,.02,gold)
       }
    }
    if(midDetail){
       const u=walkAt(483)-1.58,y=pathHeight(u,483)
       box(u,y+1.69,483,.099,3.294,.116,steelDark)
       sign(u+.36,y+2.95,483,1.632,.787,3,true)
       for(let s of [-220,-207,-191,319,338,360,381,400]){
          const u=walkAt(s),y=pathHeight(u,s)-.56,h=bed(u,s)-1.09
          if(h>y)continue
          box(u,(y+h)*.5,s,.869,y-h,1.061,steel)
          box(u,y,s,3.391,.402,.857,pearl)
       }
       for(let s of [-280,-258,-235,-213,-196,315,333,352,371,390]){
          const u=route(s)+.755,y=deck(u,s)-1.243
          box(u,y,s,12.13,.78,1.435,steelDark)
          for(let q of [u-4.8,u+4.8]){
            const h=bed(q,s)-1.01
            if(y>h)box(q,(y+h)*.5,s,.937,y-h,1.147,steel)
          }
       }
    }
    // Northbound Kappock exit arcs away from the main carriageway.
    for(let i=0;i<arm.length-1;i++){
       const [s]=arm[i],[t]=arm[i+1]
       const E=exitPoint
       panel(s,t,E,0,4.63,M.road)
       shell(s,t,E,0,4.63,1,concrete)
       if(midDetail){
          for(let a of [0,4.61])if(a||i>1)linear(s,t,E,a,.34,.343,.739,rock)
          linear(s,t,E,4.11,.01,.114,.01,white)
       }
    }
    if(!near)return
    const grove=[]
    for(let i=0;i<19;i++){
      const s=145+random()*165,u=(i%2?-1:1)*(22+random()*29)
      const y=bed(u,s)
      if(y>3)grove.push([u,y-.33,-s,8+random()*9,3.69+random()*3.66,.464,3,i])
    }
    for(let s=337;s<=584;s+=18.6){
       const u=route(s,true)+18.48+random()*4.61
       if(s>424&&s<516)continue
       const y=bed(u,s)
       grove.push([u,y-.34,-s,8+random()*8,3.15+random()*2.6,.413,3,s])
    }
    k.world?.motion?.t?.planted?.(grove,{name:'Spuyten Duyvil'})
 }
 k.group(X,0,Z,-A,()=>{
    arch();piers();road(false);road(true);pathDeck();abutments();serviceRoad()
 })
 face.dispose();cube.dispose()
 if(midDetail)traffic(k,lod)
}
function traffic(k,lod){
 const {T}=k,box=k.box,B=k.rod,full=!lod
 const car=k.inGroup('Hudson Parkway cars',()=>{
    box(0,.631,0,1.846,.614,4.525,0xe4e5e9)
    box(0,1.122,.105,1.683,.523,2.486,0x455764)
    box(0,1.397,.122,1.654,.088,2.449,0xe9e9ec)
    box(0,.98,-1.302,1.605,.663,.469,0x546979,0,-.889)
    for(let d of sides){
       box(.652*d,.676,-2.269,.463,.174,.047,white)
       box(.664*d,.727,2.269,.413,.153,.051,0xc42a22)
       if(full){
         box(.841*d,1.117,.194,.052,.51,.122,black)
         box(.932*d,1.094,-.965,.249,.137,.206,0xa3b0b1)
       }
    }
    if(full){
       box(0,.622,-2.259,.782,.307,.047,black)
       box(0,.608,2.266,.387,.166,.025,white)
    }
    for(let s of [-1.47,1.49]){
       if(full){
          B(-.956,.349,s,.956,.349,s,.346,0x25282c,10)
          B(-.967,.349,s,.967,.349,s,.222,steel,9)
       }else box(0,.265,s,1.88,.521,.611,black)
    }
 })
 const page=car.children[0],g=page.geometry,n=42,mesh=new T.InstancedMesh(g,page.material,n)
 car.removeFromParent()
 mesh.name='Henry Hudson Parkway';mesh.castShadow=full;mesh.receiveShadow=true
 mesh.position.set(X,0,Z);mesh.rotation.y=-A
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,49,-161),494)
 const mat=new T.Matrix4(),pos=new T.Vector3(),angle=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),rand=k.rng(762)
 const cars=Array.from({length:n},(_,i)=>{
   const lane=i%3,top=i%2===1
   mesh.setColorAt(i,new T.Color([0xfafaff,0x6d7383,0x526073,0xb57670,0x6190a2,0xd6d0ce,0xf4f5f2,0x4d5055][floor(rand()*8)]))
   return [top,(top?1.99:.755)+(lane-1)*3.47,(top?1:-1)*(19+(top?1-lane:lane-1)*1.95),floor(i/6)*135+(i%6)*53+rand()*74,.938+rand()*.179]
 })
 let last=-1
 function move(){
   const time=k.time.value
   if(time===last)return
   last=time
   for(let i=0;i<n;i++){
     const [top,c,v,offset,stretch]=cars[i],d=top?1:-1
     const s=S0+(((time*v+offset)%(N0-S0)+(N0-S0))%(N0-S0)),t=s+d*1.95
     const u=route(s,top)+c,U=route(t,top)+c,y=deck(u,s,top),Y=deck(U,t,top)
     const f=max(.001,min(1,(s-S0)/13,(N0-s)/13))
     angle.setFromEuler(euler.set(atan2(Y-y,hypot(t-s,U-u)),atan2(u-U,t-s),0,'YXZ'))
     mat.compose(pos.set(u,y+.021,-s),angle,scale.set(f,f*stretch,f*stretch))
     mesh.setMatrixAt(i,mat)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
 g.addEventListener('dispose',()=>mesh.dispose())
 mesh.onBeforeRender=mesh.onBeforeShadow=move;move();k.parent.add(mesh)
}
const L=window.Landmarks||={}
L.henryHudson={label:'Henry Hudson Bridge',lon,lat,north,w:120,depth:1270,h:68,bins:[],absoluteY:true,nearRange:156,midRange:775,
  rainDeck:(u,z)=>walk(u,z,99),
  init(k){land=k.height||land},walk,block,vehicleGround,maskTree,maskFurniture,maskTrail,locate,world,route,deck,pathHeight,walkAt,gate,landing,build,
  aisles:[pathRoute.map(([s,u])=>[u,-s])]}
})()

