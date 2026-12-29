// Broadway Bridge over the Harlem River Ship Canal. Survey frame u right,
// s north, y up in metres. See research/broadwayBridge.md for references.
;(()=>{
'use strict'
const L=window.Landmarks||={},geo=CityGeo
const {PI,abs,min,max,hypot,cos,sin,atan2,floor,ceil,round}=Math
const A=atan2(23.6,107.9),C=cos(A),S=sin(A),cx=-2623.55,cz=-18229.325
const world=(u,s)=>[cx+C*u+S*s,cz+S*u-C*s]
const [lon,lat]=geo.inverse(cx,cz),north=(geo.theta+A)/geo.radians
const half=PI*.5,sides=[-1,1],R=46.3296,end=85.0392,run=92
const road=10.3632,inside=11.83,outer=inside+2.4384,axis=1.567
const H=9.353,top=H+6.952
const steel=0x899698,bright=0xabb5b4,edge=0x646e70,shade=0x475456,black=0x282d2e
const rust=0x714735,cement=0xaba496,curb=0xbbb6ac,resin=0x554238,light=0xe2dfcb,gold=0xeab53e
const red=0xb94028,forest=0x355345,amber=0xe39729
const approachPosts=[[-83.1,10.99],[-63.375,10.83],[64.168,11.26],[81.08,11.35]]
const clamp=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t
const cache=new WeakMap(),center=s=>axis+(s<0?1.905:.44)*clamp((abs(s)-55)/(run-55))**1.16
let land=()=>7.92
function railCut(x,z){return z< -18230&&z> -18312&&x>=-2970&&x<=-2457&&Math.abs(z-land.railAxis?.(x))<=12.5}
function deck(u,s){
 const d=abs(s)
 if(d<=R)return H
 // Tie the last pavement seam to the actual terrain across its full
 // width, including the crossfall at the Broadway intersections.
 const t=clamp((d-R)/(run-R)),e=s<0?-run:run
 return mix(H,land(cx+C*u+S*e,cz+S*u-C*e)+.029,t)
}
function locate(x,z){
 const a=x-cx,b=z-cz
 return [C*a+S*b,S*a-C*b]
}
function maskFurniture(x,z){
 if(railCut(x,z))return true
 if(abs(z-cz)>102||abs(x-cx)>48)return false
 const [u,s]=locate(x,z)
 return abs(s)<run-.2&&abs(u-center(s))<outer+.83
}
function vehicleGround(x,z){
 if(abs(z-cz)>102||abs(x-cx)>48)return
 const a=x-cx,b=z-cz,s=S*a-C*b,u=C*a+S*b
 if(abs(s)<=run&&abs(u-center(s))<outer+.37)return deck(u,s)
}
// Same surface IDs as CityGeometry. The car samples the open deck,
// not the canal or the rail cutting below either bridge approach.
function roadLevel(x,z){
 if(abs(z-cz)>102||abs(x-cx)>48)return
 const a=x-cx,b=z-cz,s=S*a-C*b,u=C*a+S*b
 if(abs(s)>run)return
 const edge=abs(u-center(s))
 if(edge>outer+.37)return
 if(edge>9&&block(u,-s,99))return null
 return edge<road-.168?-.145:0
}
function walk(u,z,eye){
 const s=-z
 if(abs(s)>run||abs(u-center(s))>outer+.019)return
 const y=deck(u,s)
 if(eye<y-.48)return
 return y-(abs(u-center(s))<road?.145:0)
}
function block(u,z,eye){
 const s=-z,d=abs(s),x=abs(u-center(s))
 if(d>run-.04||x>outer+1.4)return false
 const h=deck(u,s)
 if(eye<h-.48)return d>45&&d<55&&x<outer
 if(d<end&&x>outer-.273)return true
 if(d<59.5&&x>road-.168&&x<inside+.062)return true
 if(d>59.5&&d<end&&abs(x-10.79)<.469&&abs(d-70.6)<1.135)return true
 for(const [v,w] of approachPosts)if(abs(s-v)<.491&&abs(abs(u-route(v)[0])-w)<.464)return true
 return false
}
// Continuous 7th Avenue IRT alignment between the local platforms. The
// lifting section is straight. Tangents blend into the changing street grid.
const align=[
 [-727,123.4,-.27,13.98],[-570,77.028,-.281,14.725],[-447,44.22,-.277,15.622],
 [-388,27.15,-.297,16.102],[-328,15.41,-.051,16.423],[-225,13.35,-.026,17.124],
 [-135,9.134,-.11,16.991],[-59,axis,0,top],[59,axis,0,top],
 [111,5.379,.089,15.999],[176,8.42,.013,15.887],[232,8.574,-.012,15.607],[358,6.324,-.023,14.92]
]
function route(s){
 let i=1
 while(s>align[i][0]&&i<align.length-1)i++
 const [a,u,du,y]=align[i-1],[b,v,dv,Y]=align[i],t=clamp((s-a)/(b-a)),T=1-t
 return [u+(v-u)*t*t*(1+2*T)+(b-a)*t*T*(du*T-dv*t),mix(y,Y,t)]
}
// Follow the railway above Broadway, including the station platforms
// and just the portions with canopies. Alongside it the outer lanes and
// both bridge footways stay open to the sky.
function railRoof(u,s,platform){
 const [x,y]=route(s),d=abs(u-x)
 if(platform!=null&&abs(s-platform)<=80.6){
   if(d>=4.687&&d<=9.605&&s<=platform+80.6/6)return y+4.882
   if(d>=5.194&&d<=9.45)return y+1.318
 }
 if(d<=6.785)return y-(abs(s)<=R?.188:.272)
}
function palette(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k,rand=k.rng(6137)
 const repeat=(name,tint,W,left)=>{
   const tex=k.tex(512,512,c=>{
     c.fillStyle=tint;c.fillRect(0,0,512,512)
     for(let n=0;n<6600;n++){
       const x=rand()*512,z=rand()*512,u=rand()
       c.fillStyle=u<.48?'rgba(215,211,195,.134)':'rgba(17,19,19,.203)'
       c.fillRect(x,z,.3+rand()*4.1,.5+rand()*3.19)
     }
     if(left){
       // Expanded steel anti-slip panels in the moving road deck.
       c.lineWidth=2.3
       for(let i=-512;i<=1024;i+=16){
         for(let t of sides){
           c.strokeStyle='#393f43';c.beginPath();c.moveTo(i,0);c.lineTo(i+t*256,512);c.stroke()
           c.strokeStyle='#878a86';c.beginPath();c.moveTo(i+2,0);c.lineTo(i+2+t*256,512);c.stroke()
         }
       }
     }else{
       for(let j=0;j<178;j++){
         c.fillStyle=rand()>.5?'#4b3c2911':'#232b3113'
         c.fillRect(rand()*512,rand()*512,rand()*21,5+rand()*82)
       }
       c.fillStyle='#181a1e85';c.fillRect(0,0,3,512);c.fillRect(0,0,512,3)
     }
   })
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
   const m=new T.MeshStandardMaterial({map:tex,roughness:left?.736:.897,metalness:left?.163:.037,side:T.DoubleSide})
   m.name=name;m.userData.scale=W
   // One shared shader. Metric UVs remain continuous across deck spans.
   // Mottling is kept broad at a distance. Close up it resolves into
   // fine grit, iron staining, vehicle tracks and concrete joint grime.
   m.onBeforeCompile=shader=>{
     shader.uniforms.bbSize={value:new T.Vector2(W,W===1.537?1:0)}
     shader.fragmentShader='uniform vec2 bbSize;\n'+shader.fragmentShader
       .replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 deckPoint=vMapUv*bbSize.x-vec2(10.3632,46.3296);
         vec2 nav=abs(deckPoint);
         vec2 fp=fwidth(deckPoint);
         float widthPix=max(.0008,max(fp.x,fp.y));
         float fine=1.-smoothstep(.008,.103,widthPix);
         float salt=texture2D(map,deckPoint*vec2(.132,.039)+.202).r;
         float fleck=texture2D(map,deckPoint.yx*vec2(.509,.72)).g;
         float envelope=smoothstep(.07,.396,salt*.69+fleck*.31);
         float streak=abs(fract((nav.x-.342)/3.892)-.5)*3.892;
         float track=1.-smoothstep(.05,.42,abs(streak-.884));
         float lip=abs(nav.x-10.3632);
         float soil=1.-smoothstep(.022,1.2,lip);
         float wetted=max(soil,1.-smoothstep(.09,.706,abs(nav.x-14.26)));
         float rust=pow(abs(sin(deckPoint.y*1.424)),7.)*wetted;
         float seam=abs(fract(deckPoint.y*.243+.21)-.5)*4.115;
         float joint=1.-smoothstep(.007,.036+widthPix,seam);
         float scuff=bbSize.y>.5?(.83+.146*envelope-.18*wetted):
           (1.-.107*track-.38*soil+.052*envelope);
         diffuseColor.rgb*=vec3(scuff)*(1.-.21*joint*fine)*vec3(1.,1.-.165*rust,1.-.23*rust);
         diffuseColor.rgb+=.266*fine*(fleck-salt);
         diffuseColor.rgb=max(diffuseColor.rgb,vec3(.027));`)
       .replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         roughnessFactor=clamp(roughnessFactor+.047*envelope-.116*track*(1.-bbSize.y),.48,.94);`)
     k.weather?.bind(shader,'lift')
     k.night?.ground(shader)
   }
   m.customProgramCacheKey=()=>'BroadwayDeck1'
   return m
 }
 const sign=k.tex(1024,512,c=>{
   function plate(y,bg,text,sub){
    c.fillStyle=bg;c.fillRect(0,y,1024,128)
    c.fillStyle='#efebe0';c.textBaseline='middle';c.textAlign='left'
    c.font='bold 70px Arial';c.fillText(text,23,y+62,sub?618:y===384?972:765)
    if(sub){c.fillRect(665,y+26,3,76);c.font='bold 34px Arial';c.fillText(sub,712,y+66,277)}
   }
   plate(0,'#2a493c','BROADWAY BRIDGE','HARLEM RIVER')
   plate(128,'#111719','Marble Hill – 225 St')
   plate(256,'#111719','215 Street')
   for(const y of [192,320]){
     c.fillStyle='#e73332';c.beginPath();c.ellipse(905,y,89,51,0,0,2*PI);c.fill()
     c.fillStyle='white';c.textAlign='center';c.font='bold 81px Arial';c.fillText('1',905,y+3)
   }
   plate(384,'#242729','STOP HERE ON RED')
 })
 const m={road:repeat('Lift span · grid','#676d6c',1.64,true),fixed:repeat('Bridge approach','#64615e',3.15,false),
   flags:repeat('Footway','#a7a196',1.537,false),sign:new T.MeshStandardMaterial({map:sign,roughness:.73}),
   lamp:new T.MeshBasicMaterial({color:0xffe9bb}),stop:new T.MeshBasicMaterial({color:0xed4a28}),go:new T.MeshBasicMaterial({color:0x52d5ad})}
 cache.set(k,m);return m
}
function tools(k,lod){
 const {T}=k,near=!lod,mid=lod<2,M=mid?palette(k):{road:0x636568,fixed:0x5d5f63,flags:0xaaa79b,stop:red}
 const b=(u,y,s,w,h,d,m,ry,rx,rz)=>k.box(u,y,-s,w,h,d,m,ry,rx,rz)
 const r=(u,y,s,U,Y,V,t,m,n=6)=>k.rod(u,y,-s,U,Y,-V,t,m,n)
 const rotation=new T.Euler(),q=new T.Quaternion(),mat=new T.Matrix4(),scale=new T.Vector3(),point=new T.Vector3(),cube=new T.BoxGeometry()
 function beam(u,y,s,U,Y,V,w,h,m){
   const length=hypot(U-u,Y-y,s-V)
   if(length<.0001)return
   // A shortest-arc quaternion can invert a wide railway panel near
   // the -Z tangent. Yaw first, then pitch, keeping every sleeper level.
   q.setFromEuler(rotation.set(atan2(Y-y,hypot(U-u,s-V)),atan2(u-U,V-s),0,'YXZ'))
   k.add(cube,m,mat.compose(point.set((u+U)*.5,(y+Y)*.5,-(s+V)*.5),q,scale.set(w,h,length)))
 }
 const face=new T.PlaneGeometry()
 function sign(x,y,s,w,h,i,a=0){
   const uv=face.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,j%2?.997:.003,1-(i+(j>=2?.989:.011))*.25)
   mat.makeRotationY(a);mat.elements[0]*=w;mat.elements[2]*=w;mat.elements[5]*=h
   k.add(face,M.sign,mat.setPosition(x,y,-s))
 }
 const sheets=new Map()
 function surface(a,B,m,dy=0,minS=-run,maxS=run){
   let p=sheets.get(m)
   if(!p)sheets.set(m,p={xyz:[],uv:[],ind:[]})
   const count=ceil((maxS-minS)/(mid?2.65:7.1)),sz=m.userData?.scale||2
   let last=0
   for(let j=0;j<=count;j++){
     const s=mix(minS,maxS,j/count),x=center(s),n=p.xyz.length/3
     for(const u of [a,B]){
       p.xyz.push(x+u,deck(x+u,s)+dy,-s)
       p.uv.push((u+road)/sz,(s+R)/sz)
     }
     if(j)p.ind.push(last,last+1,n,n,last+1,n+1)
     last=n
   }
 }
 function close(){
   for(let [m,p] of sheets){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p.xyz,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2))
     g.setIndex(p.ind);g.computeVertexNormals();k.add(g,m);g.dispose()
   }
   face.dispose();cube.dispose()
 }
 return {k,b,r,beam,sign,surface,close,M,near,mid}
}

function roadway({b,r,beam,sign,surface,M,near,mid}){
 const y=H-.145
 surface(-road,road,M.road,-.145,-R,R)
 surface(-road,road,M.fixed,-.145,-run,-R)
 surface(-road,road,M.fixed,-.145,R,run)
 for(const side of sides){
   const left=side<0?-outer:road
   surface(left,left+outer-road,M.flags)
   const n=mid?32:13
   for(let i=0;i<n;i++){
     const a=(i/n*2-1)*R,c=((i+1)/n*2-1)*R
     if(!mid&&i%2)continue
     b(axis+side*11.094,y-.713,(a+c)*.5,.151,1.396,c-a+.02,edge)
   }
   for(const dir of sides){
    const steps=mid?19:7
    for(let i=0;i<steps;i++){
      const s=dir*(R+i*(run-R)/steps),t=dir*(R+(i+1)*(run-R)/steps)
      const a=center(s),d=center(t),x=a+side*outer,X=d+side*outer
      const A=deck(x,s),D=deck(X,t)
      const m=min(abs(s),abs(t))
      const depth=m<56?1.31:max(.058,1.31*(run-m)/(run-56))
      beam(x-side*.08,A-depth*.5-.06,s,X-side*.08,D-depth*.5-.06,t,.16,depth+.134,m<56?edge:cement)
      const u=side*road
      beam(a+u,A-.055,s,d+u,D-.055,t,.147,.177,curb)
      if(m>(dir>0?79:55)){
        // Retaining walls turn the approach ramp into the land.
        const h=max(.06,(run-m)*.142)
        beam(x-side*.191,A-h*.5-.214,s,X-side*.191,D-h*.5-.214,t,.309,h,cement)
      }
      if(!mid)continue
      if(m<85){
        const ua=side*(outer-.111)
        for(let z of [.347,1.127])beam(a+ua,A+z,s,d+ua,D+z,t,.074,.082,steel)
        b(a+ua,A+.598,s,.108,1.196,.108,steel)
        if(near)for(let j=1;j<=13;j++){
          const v=mix(s,t,j/14),U=center(v)+ua
          b(U,deck(U,v)+.716,v,.021,.805,.029,edge)
        }
      }
      if(m>58&&m<85){
        const X=side*.142
        beam(a+X,deck(a+X,s)-.138,s,d+X,deck(d+X,t)-.138,t,.107,.012,gold)
      }
    }
   }
   const U=axis+side*(outer-.14)
   b(U,H-.174,0,.244,.419,R*2,steel)
   b(U,H+.09,0,.257,.194,R*2,curb)
   b(axis+side*road,H-.062,0,.165,.187,R*2,curb)
   b(axis+side*10.688,H+.246,0,.471,.593,R*2,cement)
   b(axis+side*10.67,H+.572,0,.423,.093,R*2,curb)
   if(mid){
    const pitch=2*R/42
    for(let yy of [.317,.812,1.24])b(U,H+yy,0,.083,.067,R*2,steel)
    for(let j=0;j<=42;j++){
      const v=-R+j*pitch
      b(U,H+.706,v,.104,1.206,.099,edge)
      if(!near)continue
      b(U,H+.255,v,.194,.162,.196,edge)
      if(j<42)for(let q=1;q<14;q++)b(U,H+.771,v+q*pitch/14,.024,.914,.026,steel)
    }
    for(let x of [.112,9.93]){
      b(axis+side*x,y+.005,0,.137,.01,R*2,x<1?gold:light)
    }
    for(let v=-88;v<90;v+=8.25){
      // Parallel tyre lanes, a striped shoulder and broken traffic lines.
      for(let x of [3.921,7.694]){
       const u=side*x,s=min(88,v+(x>6?8.25:2.83))
       beam(center(v)+u,deck(center(v)+u,v)-.132,v,center(s)+u,deck(center(s)+u,s)-.132,s,.099,.013,light)
      }
    }
    for(let d of sides){
     let s=d*R
     b(axis+side*12.376,H+.006,s,3.857,.012,.194,black)
     b(axis+side*12.376,H+.015,s+.011,3.853,.015,.071,steel)
    }
   }
 }
 // Longitudinal stringers and transverse floor beams are visible to
 // anyone looking up from the water. Web of deepest floor beam at 7.05.
 b(axis,y-.332,0,28.143,.53,R*2,edge)
 for(let s of sides){
   b(axis,y+.006,s*R,20.676,.012,.128,black)
   b(axis,y+.017,s*(R+.021),20.657,.012,.046,steel)
 }
 if(mid){
   for(let j=-5;j<=5;j++)b(axis+j*1.942,y-.934,0,.164,.863,2*R,edge)
   for(let j=0;j<=16;j++){
     const s=R*(j/8-1)
     b(axis,8.008,s,22.694,1.793,.236,steel)
     b(axis,7.082,s,22.769,.115,.558,shade)
     if(near)for(let l of sides){
       b(axis+12.641*l,8.683,s,3.584,.467,.211,steel)
       beam(axis+10.697*l,7.524,s,axis+14.026*l,8.896,s,.23,.193,edge)
     }
   }
 }
}
function span({k,b,r,beam,sign,near,mid,M}){
 const width=11.072,n=12,h=top-.498,base=H+.192,pitch=R*2/n
 for(let d of sides){
   const x=axis+d*width
   b(x,base,0,.713,.694,2*R,steel)
   b(x,h,0,.713,.76,2*R,steel)
   if(mid)for(let v of [base,h])for(let t of sides)b(x,v+.353*t,0,.868,.098,2*R,bright)
   for(let j=0;j<n;j++){
     const s=-R+pitch*j,u=s+pitch,a=j%2?h:base,Y=j%2?base:h
     beam(x,a,s,x,Y,u,.448,.443,steel)
     if(mid){
      for(const l of sides)beam(x+.237*l,a,s,x+.237*l,Y,u,.077,.511,bright)
      if(near)for(let k=0;k<11;k++){
        const m=(k+.5)/11
        b(x+.242*d,mix(a,Y,m),mix(s,u,m),.055,.083,.079,shade)
      }
     }
   }
   for(let j=0;j<=n;j++){
     const s=-R+j*pitch
     b(x,(base+h)*.5,s,.252,h-base,.334,edge)
     if(mid){
       b(x,(base+h)*.5,s-.169,.384,h-base,.061,bright)
       for(const y of [base,h]){
        b(x,y,s,.964,1.067,1.218,steel)
        if(near)for(let a of [-.44,0,.44])for(let v of [-.315,.315]){
          b(x+d*.487,y+v,s+a,.052,.077,.073,shade)
          b(x-d*.487,y+v,s+a,.052,.077,.073,shade)
        }
       }
     }
   }
 }
 for(let i=0;i<=2*n;i++){
  if(!mid&&i%2)continue
  const s=R*(i/n-1)
  b(axis,top-.695,s,22.87,.984,.277,edge)
  if(mid){
    b(axis,top-1.195,s,22.996,.115,.596,steel)
    b(axis,top-.187,s,22.977,.069,.567,bright)
    if(i<2*n){
      beam(axis-10.72,top-.368,s,axis+10.72,top-.368,s+pitch/2,.109,.128,edge)
      if(near)beam(axis+10.72,top-.368,s,axis-10.72,top-.368,s+pitch/2,.109,.132,shade)
    }
    if(near&&i%2===0)for(let d of sides){
      b(axis+d*5.137,top-1.322,s,.876,.135,.249,black)
      b(axis+d*5.137,top-1.4,s,.761,.038,.192,M.lamp)
      k.night?.light(axis+d*5.137,top-1.495,-s,0xffe9bb,.84,'path')
    }
  }
 }
 if(mid)for(let d of sides){
   for(let X of [6.96,10.45])for(let j=0;j<2;j++)r(axis+d*X,top-1.362-j*.134,-R,axis+d*X,top-1.362-j*.134,R,.048,shade)
 }
}
function tower(k,t,d){
 const {b,r,beam,sign,mid,near,M}=t
 const s0=d*(R+.712),s1=d*(R+10.901),s2=d*(R+6.27),y0=7.994,T=47.979
 const u=axis,w=11.048
 b(u,2.879,d*(R+4.582),29.488,8.247,9.731,cement)
 b(u,7.032,d*(R+4.582),29.754,.559,9.961,curb)
 b(u,1.201,d*(R+4.582),29.811,.66,10.126,0x737169)
 if(mid)for(let j=-14;j<=14;j++){
   b(u+j,.594,d*(R-.657),.251,2.783,.271,resin)
   if(near)for(let m=0;m<2;m++)b(u+j,1.087+.42*m,d*(R-.806),.292,.072,.089,black)
 }
 const Y=[7.26,15.446,22.826,29.662,36.49,42.277,46.282]
 const foot=i=>mix(s1,s2,clamp((Y[i]-12)/(Y.at(-1)-12)))
 for(let side of sides){
   const x=u+side*w
   b(x,26.143,s0,1.06,37.817,1.021,steel)
   beam(x,Y[0],s1,x,Y.at(-1),s2,.989,1.049,steel)
   b(x,7.731,s0,1.41,1.022,1.462,shade)
   const axle=d*(R+3.059)
   for(let j=0;j<Y.length;j++){
      const s=foot(j)
      b(x,Y[j],(s0+s)*.5,1.153,.651,abs(s-s0)+.98,steel)
      if(!j)continue
      beam(x,Y[j-1],j%2?s0:foot(j-1),x,Y[j],j%2?s:s0,.521,.542,edge)
      if(!mid)continue
      beam(x,Y[j-1],j%2?foot(j-1):s0,x,Y[j],j%2?s0:s,.441,.374,steel)
      const yy=Y[j],a=foot(j-1)
      for(let v of [s0,s]){
         b(x,yy,v,1.229,1.353,1.367,bright)
         if(near)for(let k=-2;k<=2;k++)for(const sign of sides)b(x+side*.641,yy+sign*.527,v+k*.223,.077,.09,.079,shade)
      }
      if(j>1){
        const fingers=6
        for(let m=0;m<=fingers;m++){
          const v=mix(s0,s,m/fingers)
          b(x+side*.883,yy+.664,v,.052,1.225,.042,edge)
        }
        b(x+side*.754,yy+.199,(s+s0)/2,.791,.166,abs(s-s0)+.402,bright)
        b(x+side*.883,yy+1.218,(s+s0)/2,.069,.061,abs(s-s0)+.126,steel)
      }
   }
   // Twin sheaves at each corner, counterweight guides and parallel ropes.
   b(x,45.956,axle,1.816,1.027,6.882,edge)
   b(x,37.431,d*(R+5.542),1.483,8.462,1.398,shade)
   for(let j=0;j<9;j++)b(x,33.967+j*.872,d*(R+5.542),1.615,.184,1.561,steel)
   for(let side2 of sides){
     const X=x+side2*.426
     r(X-.216,45.549,axle,X+.216,45.549,axle,2.487,shade,mid?24:9)
     if(mid){
       r(X-.251,45.549,axle,X+.251,45.549,axle,2.298,steel,24)
       r(X-.298,45.549,axle,X+.298,45.549,axle,1.929,edge,24)
       r(X-.333,45.549,axle,X+.333,45.549,axle,.678,steel,14)
       for(let i=0;i<(near?12:4);i++){
         const x0=X+(i/(near?11:3)-.5)*.541
         b(x0,30.864,d*(R+.547),near?.035:.067,29.444,.048,black)
         b(x0,43.569,d*(R+5.552),near?.035:.067,4.136,.053,black)
       }
     }
   }
   if(mid){
     const U=x+side*.618
     b(U,31.23,s0,.189,29.76,.16,bright)
     b(U,31.23,s0+d*.291,.179,29.76,.149,black)
     if(near)for(let j=0;j<93;j++)b(U+.055*side,16.6+j*.311,s0+d*.162,.087,.036,.415,black)
   }
   b(x,48.09,axle,2.168,.173,6.77,steel)
   b(x,48.441,axle,.219,.493,.209,black)
   b(x,48.786,axle,.17,.198,.178,M.stop)
 }
 // High portals above the subway loading gauge.
 for(let j of [2,3,4,5,6]){
    const y=Y[j]
    if(j===3||j===5)continue
    b(u,y,s0,22.818,.712,.664,steel)
    if(mid)b(u,y,foot(j),22.727,.761,.588,edge)
    if(j>2)for(let side of sides){
      beam(u+side*w,Y[j-2],s0,u-side*w,y,s0,.418,.384,steel)
      if(mid){
        beam(u+side*w,Y[j-2],foot(j-2),u-side*w,y,foot(j),.326,.401,edge)
        b(u+side*10.539,y,s0,1.517,1.342,.853,bright)
      }
    }
 }
 const centre=d*(R+3.52)
 b(u,46.823,centre,19.848,.36,6.721,bright)
 b(u,45.384,centre,16.771,2.634,4.722,steel)
 if(mid){
   for(let side of sides){
     for(let j=0;j<21;j++){
        b(u+(j-10)*.746,45.401,centre+side*2.374,.633,1.667,.116,j%4?0x3c4e57:edge)
        if(near)b(u+(j-10)*.746,45.714,centre+side*2.449,.637,.063,.121,bright)
     }
     b(u,47.879,centre+side*3.259,20.684,.083,.072,steel)
     for(let j=-10;j<=10;j++)b(u+j,47.412,centre+side*3.259,.047,.893,.052,steel)
   }
   const z=d*(R+1.761)
   b(u,14.314,z,6.582,1.034,.177,shade)
   sign(u,14.314,z+d*.118,6.37,.82,0,d>0?PI:0)
   sign(u,14.314,z-d*.118,6.37,.82,0,d>0?0:PI)
 }
}

function fixed(k,t,dir){
 const {b,r,beam,sign,M,near,mid}=t
 // Fixed side spans, operating rooms, lamp poles and barrier arms.
 for(let m of sides){
   const X=m*10.796
   for(const s of [56,70.6,84.65]){
     const u=center(s*dir)+X,v=s*dir,y=deck(u,v)
     b(u,y-.793,v,.454,2.395,.734,edge)
     if(!mid)continue
     if(s===70.6){
       b(u,y+.832,v,.564,1.754,.747,amber)
       b(u,y+3.867,v,.103,6.293,.11,light)
       for(let i=0;i<7;i++)b(u,y+2.624+i*.61,v,.13,.278,.129,red)
       b(u,y+1.63,v,.582,.216,.779,black)
       b(u,y+3.013,v-.751,.206,5.981,.167,steel)
       b(u,y+3.981,v-.788,1.016,.518,.275,black)
       for(let i of sides)r(u+.259*i,y+3.965,v-1.01,u+.259*i,y+3.965,v-.571,.134,0x5e2724,12)
       b(u,y+3.327,v-.749,1.046,.535,.108,light)
       for(let i of sides)sign(u,y+3.32,v-.749-.091*i,.989,.454,3,i===1?0:PI)
     }
   }
   if(!mid)continue
   for(let s of [8.975,35.46,62.384,81.311]){
     const v=dir*s,u=center(v)+m*(outer-.097),y=deck(u,v)
     b(u,y+3.277,v,.13,6.618,.128,edge)
     b(u,y+.72,v,.211,1.501,.207,edge)
     b(u-m*.599,y+6.597,v,1.323,.089,.074,steel)
     b(u-m*1.006,y+6.521,v,.572,.112,.329,shade)
     b(u-m*1.006,y+6.452,v,.423,.048,.277,M.lamp)
     k.night?.light(u-m*1.006,y+6.352,-v,0xffe1b2,.89,'highway')
   }
 }
 // The keeper's cabins stand beyond the footway.
 const x=axis-dir*16.104,s=dir*50.776
 b(x,H-1.141,s,4.208,.798,6.494,shade)
 b(x,H+1.209,s,3.864,3.74,5.76,steel)
 b(x,H+3.191,s,4.166,.275,6.116,bright)
 if(mid){
   for(let sign of sides){
     b(x+sign*1.95,H+1.88,s,.078,1.446,5.633,0x344652)
     b(x,H+1.881,s+sign*2.899,3.863,1.443,.078,0x3c535c)
     for(let j=-3;j<=3;j++)b(x+sign*1.991,H+1.856,s+j*.912,.087,1.57,.066,bright)
     for(let j=-2;j<=2;j++)b(x+.859*j,H+1.856,s+sign*2.942,.067,1.57,.087,bright)
     beam(x-dir*1.671,H-1.513,s+sign*2.41,x+dir*2.377,4.735,s+sign*2.41,.219,.239,edge)
   }
   b(x,H+3.687,s,1.232,.801,2.332,0xb9bcb9)
   b(x+.788,H+5.519,s+1.956,.056,4.612,.058,steel)
 }
}
function tracks(t,from,to,isBridge){
 const {b,r,beam,near,mid}=t
 const n=ceil((to-from)/(mid?6.25:18.97))
 for(let j=0;j<n;j++){
   const a=mix(from,to,j/n),d=mix(from,to,(j+1)/n)
   const [x,y]=route(a),[X,Y]=route(d)
   const path=(u,z,w,h,m)=>beam(x+u,y+z,a,X+u,Y+z,d,w,h,m)
   if(!isBridge||abs((a+d)/2)>R)path(0,-.884,13.562,1.224,shade)
   else path(0,-.495,13.396,.614,edge)
   for(let side of sides){
     path(6.703*side,-.316,.115,.604,bright)
     path(6.76*side,.731,.064,.068,steel)
     if(!mid)continue
     path(6.741*side,.33,.049,.066,steel)
     path(5.99*side,-.202,1.312,.129,steel)
     if(abs((a+d)/2)>R)path(6.77*side,-1.461,.153,.127,bright)
     const n=near?3:1
     for(let k=0;k<n;k++){
       const u=k/n
       b(mix(x,X,u)+side*6.73,mix(y,Y,u)+.252,mix(a,d,u),.047,1.083,.059,steel)
     }
   }
   if(!mid)continue
   for(let side of [-1,0,1]){
     const u=side*3.847
     for(let k of sides){
       path(u+.748*k,.047,.09,.148,edge)
       if(near)path(u+.748*k,.124,.108,.036,0xd2ccba)
       if(!isBridge||abs((a+d)/2)>R)path(u+.855*k,-1.39,.341,.416,steel)
     }
     path(u+(side===1?-1:1)*1.178,.188,.211,.117,0x6d665d)
   }
   const ties=ceil((d-a)/(near?.631:1.213))
   for(let i=0;i<ties;i++){
     const u=(i+.5)/ties
     b(mix(x,X,u),mix(y,Y,u)-.095,mix(a,d,u),11.12,.178,.215,i%4===0?resin:0x42342a,atan2(x-X,d-a))
   }
 }
}
// Columns land along the median strip or just beyond the wheels.
function bents(t,points){
 const {b,beam,near,mid}=t
 for(let [s,left,right=left] of points){
   const [u,Y]=route(s),y=Y-2.026,middle=u+(right-left)*.5
   b(middle,y,s,left+right+.825,.768,.796,steel)
   for(let side of sides){
      const U=side<0?u-left:u+right
      const ground=abs(s)<run?deck(U,s)-.324:land(...world(U,s))-.335
      b(U,(y+ground)/2,s,.468,y-ground,.504,edge)
      if(mid){
        for(let a of sides)b(U+.235*a,(y+ground)/2,s,.072,y-ground,.641,steel)
        b(U,ground+.638,s,.817,1.289,.876,cement)
        b(U,y-.503,s,.784,.419,.991,steel)
        beam(U,y-1.985,s,U-side*2.159,y-.291,s,.321,.292,edge)
        if(near)for(let j=0;j<4;j++)b(U,y-1.195-1.116*j,s,.587,.074,.694,bright)
      }
   }
   if(mid)b(middle,y-.422,s,left+right+1.212,.081,1.06,bright)
 }
}
// Replace only the six ground openings on these two elevated stations.
function maskEntrance(x,z,name){
 if(name!=='215 St'&&name!=='Marble Hill-225 St')return false
 const [u,s]=locate(x,z)
 return name==='215 St'?abs(s+565)<60&&abs(u-75)<37:abs(s-118)<44&&abs(u)<39
}
// Each row is a sidewalk foot, lateral offset from the rail center and
// uphill direction. Use one straight tangent per stair, including the
// small rotation of the Tenth Avenue grid relative to the bridge.
const entrances=[[106,-15.28,1],[136,17.62,-1],[-588,-12.2,-1],[-583,12.2,-1],[-543,-12.2,1],[-538,12.2,1]].map(([s,w,d])=>{
 const u=route(s)[0]+w,a=atan2(u-route(s+10*d)[0]-w,10*d)
 const point=(x,v)=>[u+x*cos(a)-v*sin(a),s+x*sin(a)+v*cos(a)]
 return {u,s,a,w,point}
})
function access(k,t,E,name){
 if(!t.mid)return
 const {u,s,a,w,point}=E,{b,beam,near,sign,M}=t
 const y=land(...world(u,s)),lev=route(point(0,10)[1])[1]-2.07-y
 const pitch=.288,n=round(lev/.177),height=lev/n,len=pitch*n
 const [x,v]=point(0,len+1.05),end=route(v)[0]+Math.sign(w)*8.71
 const width=abs(x-end)+1.32,mid=(x+end+Math.sign(w)*1.32)/2
 // Enclosed landing runs across the curb lane to the station house.
 b(mid,y+lev-.221,v,width,.476,2.444,forest)
 b(mid,y+lev+2.396,v,width,.193,2.477,0x7e4836)
 for(let d of sides){
   b(mid,y+lev+.423,v+1.114*d,width,.888,.154,forest)
   b(mid,y+lev+1.567,v+1.114*d,width,1.384,.088,0x465759)
   if(near)for(let i=1;i<width;i++)b(mid-width*.5+i,y+lev+1.576,v+1.178*d,.076,1.451,.063,forest)
 }
 b(end,y+lev+1.594,v,2.36,3.63,2.662,forest)
 k.group(u,y,-s,a,()=>{
   const green=0x264638
   beam(0,-.223,0,0,lev-.223,len,1.903,.342,green)
   beam(0,2.68,0,0,lev+2.68,len,2.226,.162,0x744736)
   if(near)for(let j=-3;j<=3;j++){
     const w=.341*j
     beam(w,2.78,0,w,lev+2.78,len,.032,.036,0x573128)
   }
   for(let d of sides){
     const X=.926*d
     beam(X,.34,0,X,lev+.34,len,.096,1.012,forest)
     beam(X,1.059,0,X,lev+1.059,len,.065,.071,steel)
     beam(X,2.583,0,X,lev+2.583,len,.105,.208,green)
     if(near){
       beam(d*1.102,2.612,0,d*1.102,lev+2.612,len,.081,.148,0x55332a)
       beam(d*.804,.947,0,d*.804,lev+.947,len,.052,.062,bright)
       for(let i=1;i<6;i++){
         const V=len*i/6
         b(d*.85,lev*i/6+.927,V,.146,.044,.05,forest)
       }
     }
     for(let i=0;i<6;i++){
       b(X,lev*i/6+1.193,len*i/6,.088,2.719,.098,green)
       if(near)b(X,lev*i/6+1.687,len*i/6,.132,.172,.155,forest)
     }
     b(X,1.121,0,.14,2.798,.147,green)
     b(X,.217,0,.268,.748,.241,forest)
   }
   if(near)for(let j=0;j<n;j++){
     b(0,height*(j+.5),pitch*(j+.5),1.797,height,pitch,cement)
     b(0,height*(j+1)+.006,pitch*j+.021,1.794,.014,.045,j%10?edge:gold)
   }
   b(0,2.301,0,2.102,.51,.146,black)
   sign(0,2.301,-.078,2.054,.334,name)
   if(near)b(0,2.045,.126,1.37,.061,.096,M.lamp)
 })
}
function station(t,centre,name){
 const {b,r,beam,sign,mid,near,M}=t
 const start=centre-80.6,end=centre+80.6,n=24
 for(const d of sides){
   for(let i=0;i<n;i++){
     const a=mix(start,end,i/n),e=mix(start,end,(i+1)/n),[x,y]=route(a),[X,Y]=route(e)
     const canopy=i<14,winding=atan2(x-X,e-a)
     const path=(u,z,w,h,m)=>beam(x+d*u,y+z,a,X+d*u,Y+z,e,w,h,m)
     path(7.318,.824,4.177,.816,edge)
     path(7.318,1.209,4.247,.217,cement)
     path(5.388,1.329,.372,.039,gold)
     if(!canopy){
       path(9.303,2.536,.098,.095,steel)
       if(mid)for(let v=0;v<9;v++)b(mix(x,X,v/9)+9.303*d,mix(y,Y,v/9)+1.943,mix(a,e,v/9),.041,1.21,.048,steel)
       continue
     }
     path(9.32,2.569,.171,2.764,0xb7ad94)
     path(7.146,4.722,4.918,.32,0x7d4236)
     path(4.764,4.618,.133,.387,0x88483a)
     b(x+d*8.339,y+2.966,a,.167,3.404,.164,forest)
     if(!mid)continue
     path(7.156,4.451,4.361,.142,forest)
     path(9.197,2.037,.076,.071,forest)
     path(9.197,3.048,.074,.078,forest)
     b(x+d*7.197,y+4.283,a,4.691,.169,.172,forest,winding)
     b(x+d*6.133,y+4.274,a+2.148,.149,.064,2.781,M.lamp,winding)
     t.k.night?.light(x+d*6.133,y+4.166,-a-2.148,0xffe9c4,.73,'canopy')
     if(i%3===0){
       b(x+d*8.319,y+2.934,a,.18,.682,4.813,black,winding)
       sign(x+d*8.211,y+2.935,a,4.587,.573,name,winding-d*half)
       b(x+d*7.991,y+1.729,a+2.24,.533,.177,2.763,resin,winding)
     }
   }
   const z=centre-26,[x,Y]=route(z)
   b(x+d*7.613,Y+.196,z,5.289,2.745,11.623,forest)
   b(x+d*10.32,Y+.698,z,.162,1.516,11.026,0x6b7b78)
   if(mid)for(let i=-6;i<=6;i++)b(x+d*10.422,Y+.649,z+i*.886,.126,1.721,.071,forest)
 }
}
function overpass(k,b,lod){
 const t=tools(k,lod)
 k.group(cx,0,cz,-A,()=>{
    roadway(t);span(t)
    for(let d of sides){tower(k,t,d);fixed(k,t,d)}
    tracks(t,-run,run,true)
    bents(t,approachPosts)
    t.close()
 })
 if(lod<2&&k.time)train(k,lod)
}
L.broadwayBridge={label:'Broadway Bridge',lon,lat,north,w:52,depth:2*run,h:49,bins:[],absoluteY:true,nearRange:203,midRange:784,
 init(k){land=k.height||land},walk,block,vehicleGround,roadLevel,railCut,
 rainDeck(u,z){return railRoof(u,-z)??walk(u,z,99)},
 footSurface(u,z,y){
   const h=walk(u,z,y)
   if(h==null||abs(h+1.655-y)>1.04)return
   if(abs(u-center(-z))>=road)return 'concrete'
   return abs(z)<=R?'metal':'road'
 },maskTree:maskFurniture,maskFurniture,maskEntrance,locate,world,deck,route,build:overpass}
for(const [name,start,end,platform,supports] of [
 ['marbleHillEl',run,358,188,[[103,14.5,11.5],[121,14.25,15.25],[143,14.75,16.25],[167,14.75,10.25],[191,15,14.5],[211,15.25,14.25],[233,16,14],[253,16,14],[276,16,14.25],[301,15.75,14.75],[322,16.75,14.75],[349,10.25,14.75]]],
 ['inwoodEl',-727,-run,-566,[[-101,10.75,13.75],[-123,12.75,15.5],[-147,14.25,16.75],[-172,15,15.25],[-191,15,10.25],[-215,14.75,15],[-238,14.75,14.5],[-259,14.25,14.5],[-282,14.25,10.25],[-305,13.75,14.25],[-325,14.25,13.75],[-347,16.25,11.75],[-377,10,10.25],[-395,14.5,10.25],[-417,10.75,10.25],[-440,10.25,10.25],[-462,10.25,10.5],[-487,9.75,10.25],[-502,10.25,10.25],[-527,10.25,10.25],[-549,10.25,10.25],[-576,10.25,10.25],[-593,10.25,10.5],[-613,10.25,10.5],[-636,10.25,10.25],[-656,10.25,10.25],[-680,10.25,10.25],[-699,10.25,10.25],[-718,11,10.25]]]
]){
 const [lon,lat]=geo.inverse(...world(name==='inwoodEl'?62:8,(start+end)*.5))
 const originU=name==='inwoodEl'?62:8,originS=(start+end)*.5,walls=[]
 for(let [s,l,h] of supports)for(let width of [-l,h]){
   const x=route(s)[0]+width-originU,z=originS-s
   walls.push([[-.432,-.451],[.432,-.451],[.432,.451],[-.432,.451]].map(([a,b])=>[x+a,z+b]))
 }
 const flights=entrances.filter(e=>e.s>start&&e.s<end)
 for(const e of flights)walls.push([[-.99,0],[.99,0],[.99,4.117],[-.99,4.117]].map(pair=>{
   const [x,v]=e.point(...pair)
   return [x-originU,originS-v]
 }))
 L[name]={bins:[],lon,lat,north,walls,flights,absoluteY:true,w:name==='inwoodEl'?159:43,depth:end-start,h:21,nearRange:119,midRange:548,
   rainDeck(u,z){return railRoof(originU+u,originS-z,platform)},
   build(k,b,lod){
    const t=tools(k,lod)
    k.group(cx,0,cz,-A,()=>{
      tracks(t,start,end,false);bents(t,supports);station(t,platform,platform>0?1:2)
      for(const e of flights)access(k,t,e,platform>0?1:2)
      t.close()
    })
   }
 }
}

// Two 10-car trains on the outer tracks. Each is a single instanced mesh.
// Cars follow the chord between their trucks and climb with the rails.
function train(k,lod){
 const {T}=k,B=k.box,R=k.rod,near=!lod
 const hull=0xb3b7b4,strip=0x727c80,pane=0x25383d,warm=0x977853
 const car=k.inGroup('IRT · rolling stock',()=>{
  B(0,1.834,0,2.564,2.474,15.166,hull)
  B(0,3.246,0,2.424,.395,15.281,0x8a9093)
  B(0,.574,0,1.643,.606,11.164,shade)
  B(0,3.505,0,1.543,.263,14.819,0x969c9f)
  for(let d of sides){
   B(0,.649,d*5.012,2.362,.736,2.798,black)
   B(0,.744,d*7.524,2.538,.319,.232,black)
   B(0,1.977,d*7.602,2.293,1.685,.069,black)
   B(0,1.992,d*7.665,.686,2.04,.091,hull)
   B(0,2.336,d*7.73,.493,.651,.063,pane)
   B(d*1.296,1.625,0,.042,.781,15.133,strip)
   for(let j of [-5.242,0,5.242]){
     B(d*1.315,1.893,j,.066,2.118,1.373,hull)
     B(d*1.358,1.823,j,.026,2.08,.034,black)
     for(let a of sides)B(d*1.363,2.221,j+.331*a,.043,.693,.424,pane)
   }
   for(let j of [-6.673,-3.525,-1.837,1.837,3.525,6.673]){
     B(d*1.332,2.298,j,.061,.831,1.319,pane)
     if(!near)continue
     B(d*1.375,2.61,j,.021,.054,1.269,0xd5bc94)
     B(d*1.37,2.187,j,.027,.038,1.321,strip)
   }
   for(let a of sides){
     B(a*.777,2.224,d*7.639,.651,.838,.056,pane)
     B(a*.929,1.317,d*7.666,.268,.169,.093,0xede2be)
   }
   if(near){
     for(let n=0;n<4;n++)B(d*1.324,.923+n*.091,0,.034,.023,14.898,strip)
     for(let a of sides)for(let j of [4.072,5.911])R(.519*d,.459,a*j,.902*d,.459,a*j,.361,black,10)
     B(d*1.366,2.948,-2.52,.051,.299,2.187,black)
     B(d*1.408,2.96,-2.47,.041,.055,1.552,0xe9c787)
   }
   R(-.764,2.382,7.663*d,-.764,2.382,7.748*d,.255,0xc52c22,15)
   B(-.764,2.383,d*7.752,.071,.323,.052,light)
  }
 })
 const page=car.children[0],g=page.geometry,n=20,mesh=new T.InstancedMesh(g,page.material,n)
 car.removeFromParent()
 mesh.name='Broadway • IRT 1';mesh.castShadow=near;mesh.receiveShadow=true
 mesh.position.set(cx,0,cz);mesh.rotation.y=-A
 mesh.boundingSphere=new T.Sphere(new T.Vector3(42,16,175),590)
 const mat=new T.Matrix4(),pos=new T.Vector3(),angle=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3()
 let last=-1
 function move(){
   const time=k.time.value
   if(time===last)return
   last=time
   for(let i=0;i<n;i++){
     const d=i<10?1:-1
     // Dwell at the two side platforms. Ease in and out of each station.
     const sec=(time+(d>0?67:31))%133
     const endpoint=t=>t*t*(3-2*t)
     const y=sec<13?mix(-814,-566,endpoint(sec/13)):
       sec<25?-566:sec<88?mix(-566,188,endpoint((sec-25)/63)):
       sec<102?188:mix(188,473,endpoint((sec-102)/31))
     const center=d>0?y:-378-y
     const s=center+d*(4.5-i%10)*15.574
     const [x,h]=route(s),[a,b]=route(s-5.01),[X,Y]=route(s+5.01)
     const f=clamp(min(s+719,350-s)/17)
     pos.set(x+d*3.845,h+.136,-s)
     angle.setFromEuler(euler.set(atan2(d*(Y-b),hypot(10.02,X-a)),atan2(d*(a-X),d*10.02),0,'YXZ'))
     mat.compose(pos,angle,scale.set(f,f,f))
     mesh.setMatrixAt(i,mat)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
 move();mesh.onBeforeRender=move;mesh.onBeforeShadow=move
 g.addEventListener('dispose',()=>mesh.dispose())
 k.parent.add(mesh)
}
})()
