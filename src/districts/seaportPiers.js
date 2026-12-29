// East River Waterfront Esplanade, Pier 11 and Pier 15.
;(()=>{
'use strict'
const {abs,hypot,cos,sin,atan2,max,min,PI:pi}=Math
const {project,inverse,rotate,theta,radians}=CityGeo
const [X,Z]=project(-74.0016,40.70555),A=theta+40.12*radians,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C]
const registry=window.Landmarks||={}
const both=[-1,1],tau=pi*2,clamp=t=>max(0,min(1,t))
const ink=0x212932,dark=0x323639,black=0x12191c,iron=0x45525a,steel=0x879096,silver=0xb2b9b9
const stone=0xa9a298,ash=0x65716f,white=0xe8e5da,plank=0x9b724c,cedar=0xbf9467,walnut=0x704e34
const orange=0xe36f25,rust=0xb5412b,navy=0x154263,aqua=0x248eb8,lime=0xcfeb5f
const cache=new WeakMap()
const signs=[
 'PIER 15','EAST RIVER  •  ESPLANADE','UPPER DECK   ↗','WATERMARK','SOUTH STREET   →',
 'WALL ST  /  PIER 11','RIVER FERRY','A','B','C','D','E','FERRY   TICKETS','WALL ST   /   PIER 11','EAST  RIVER','BOARDING','WATERFRONT','SHUTTLE','EXPRESS','UPTOWN','WALL STREET','WEST FERRY','SEAPORT','↖   STREET LEVEL'
]
function finishes(k,lod){
 const key=k.shared||k,m=cache.get(key)||{}
 if(m.ready)return m
 const {T}=k,r=k.rng(11015)
 if(!m.flat)m.flat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true})
 cache.set(key,m)
 if(lod===2)return m
 if(m.jobs){k.phases?k.phases(...m.jobs):m.jobs.forEach(fn=>fn());return m}
 const tile=(name,w,h,paint,a,b,props={})=>{
    const map=k.tex(w,h,paint,true)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.repeat.set(1/a,1/b)
    map.anisotropy=4
    const q=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.86,...props})
    q.name='East River · '+name
    return q
 }
 function grain(g,w,h,scale){
    const raw=g.getImageData(0,0,w,h),data=raw.data
    for(let i=0;i<data.length;i+=4){
       const u=scale*(r()+r()-.99)
       data[i]+=u;data[i+1]+=u;data[i+2]+=u
    }
    g.putImageData(raw,0,0)
 }
 const jobs=m.jobs=[
   function deckSurface(){
     if(m.deck)return
     m.deck=tile('ipe slats',512,512,g=>{
       g.fillStyle='#413327';g.fillRect(0,0,512,512)
       for(let i=0;i<24;i++){
         const y=i*512/24,w=512/24,x=r()*512
         for(const [a,b] of [[0,x],[x,512]]){
           const v=Math.floor(142+37*r())
           g.fillStyle='rgb('+v+','+(v-34)+','+(v-66)+')'
           g.fillRect(a,y,b-a-.95,w-1.2)
           g.fillStyle='#efd1aa';g.fillRect(a,y,b-a,.67)
           for(let j=0;j<32;j++){
              g.fillStyle=j%2?'#45241024':'#fff0cd28'
              g.fillRect(a+r()*(b-a),y+r()*(w-2),17+r()*96,.31+r()*.76)
           }
           for(const x of [a+3,b-3])for(const t of [3,w-5]){
              g.fillStyle='#644e3f';g.fillRect(x,y+t,1.57,1.57)
           }
         }
       }
       grain(g,512,512,22)
     },3.788,2.378,{roughness:.722})
   },
   function slabSurface(){
     if(m.slab)return
     m.slab=tile('hex pavers',512,512,g=>{
        const a=512/18,b=512/20
        g.fillStyle='#736f69';g.fillRect(0,0,512,512)
        for(let j=-2;j<=14;j++)for(let i=-1;i<=10;i++){
           const x=(1.5*j)*a,y=(2*i+(j&1))*b,v=162+18*r()
           g.beginPath()
           for(const [u,t] of [[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]])g.lineTo(x+u*(a-.45),y+t*(b-.354))
           g.closePath();g.fillStyle='rgb('+v+','+(v-4)+','+(v-10)+')';g.fill()
           g.lineWidth=.62;g.strokeStyle='#f2ebe021';g.stroke()
        }
        grain(g,512,512,22)
     },3.212,3.09)
     // Two tones of pale and granite-grey hexagons turn across the
     // promenade. Snap bands to the actual centers on the paving map.
     // The edge groove and drain slots live in the paving shader so
     // there are no thin, coplanar strips flashing at grazing angles.
     m.walk=m.slab.clone()
     m.walk.vertexColors=true
     m.walk.name='East River · promenade paving'
     m.walk.customProgramCacheKey=()=> 'east-river-paving'
     m.walk.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 erWalk;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          erWalk=vec3(uv.x,uv.y,color.r);
       `)
       s.fragmentShader='varying vec3 erWalk;\n'+s.fragmentShader.replace('#include <color_fragment>','').replace('#include <map_fragment>',`
          #include <map_fragment>
          vec2 coord=erWalk.xy;
          vec2 pitch=vec2(3.212/6.,3.09/10.);
          vec2 a=mod(coord+.5*pitch,pitch)-.5*pitch,b=mod(coord,pitch)-.5*pitch;
          vec2 cell=coord-(dot(a,a)<dot(b,b)?a:b);
          float value=sin(cell.x*.312+cell.y*.08)+.758*cos(cell.y*.872-cell.x*.277);
          float px=length(fwidth(coord));
          float nearPave=1.-smoothstep(.046,.218,px);
          float border=.327-.091*sin(cell.y*.483);
          float accent=mix(smoothstep(border-.37,border+.37,value),step(border,value),nearPave);
          float stain=.048*cos(coord.y*1.47+coord.x*.64)*sin(coord.x*.823-coord.y*1.46);
          float weather=.031*cos(coord.x*.382+coord.y*.409);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.638,.672,.702),accent)*(.941+stain+weather);
          float slot=abs(fract(coord.x*18.893)-.5);
          float dark=mix(.59,.333+.479*smoothstep(.17,.26,slot),1.-smoothstep(.009,.049,px));
          float dist=erWalk.z;
          float groove=1.-smoothstep(.049,.078+min(.16,px),abs(dist-.47));
          float rail=1.-smoothstep(.0,.561,dist);
          diffuseColor.rgb*=mix(1.,dark,groove)*(.987-.378*rail);
       `)
     }
   },
   function greenSurface(){
     if(m.green)return
     m.green=tile('berm turf',256,256,g=>{
        g.fillStyle='#778644';g.fillRect(0,0,256,256)
        for(let i=0;i<5800;i++){
           g.fillStyle=['#d8cb7488','#38461689','#81883a9c','#5352259c'][i%4]
           g.fillRect(r()*256,r()*256,.5+r()*1.5,1+r()*5)
        }
        grain(g,256,256,28)
     },2.134,2.134)
   },
   function wireSurface(){
     if(m.wire)return
     m.wire=tile('woven balustrade',128,128,g=>{
        g.fillStyle='#92a0a4'
        for(let i=0;i<128;i+=16){
           g.fillRect(i,0,1.54,128);g.fillRect(0,i,128,1.45)
        }
        g.fillStyle='#c7cccd'
        for(let i=0;i<128;i+=16)g.fillRect(0,i,128,.781)
     },.438,.522,{alphaTest:.46,roughness:.521})
     m.wire.userData.noShadow=true
   },
   function slattedSurface(){
     if(m.slatted)return
     m.slatted=tile('scarlet soffit',256,128,g=>{
        g.fillStyle='#611c14';g.fillRect(0,0,256,128)
        for(let j=0;j<8;j++){
          g.fillStyle=j%3?'#dc5838':'#cb4326';g.fillRect(0,j*16,256,10.1)
          g.fillStyle='#fb9b77';g.fillRect(0,j*16,256,2.3)
        }
     },2.27,1.18,{emissive:0x922614,emissiveIntensity:.31})
   },
   function glassSurface(){
     if(m.glass)return
     m.glass=tile('restaurant lighting',512,256,g=>{
        const gradient=g.createLinearGradient(0,0,0,256)
        for(let [d,c] of [[0,'#171d20'],[.27,'#4e4a41'],[.58,'#b68654'],[.59,'#43342b'],[1,'#191d1c']])gradient.addColorStop(d,c)
        g.fillStyle=gradient;g.fillRect(0,0,512,256)
        for(let i=0;i<7;i++){
           const x=i*79,t=66+17*sin(i)
           g.fillStyle='#24231f';g.fillRect(x,39,6,162);g.fillRect(x+37,0,2,t)
           g.fillStyle='#ffdb9f';g.fillRect(x+25,t,25,6)
           g.fillStyle='#66341f';g.fillRect(x+24,t-6,26,6)
           const d=g.createRadialGradient(x+37,t,1,x+37,t,45)
           d.addColorStop(0,'#ffd99ad0');d.addColorStop(1,'#fd9a2e00');g.fillStyle=d
           g.fillRect(x-8,t-45,90,90)
           for(let j=0;j<9;j++){
              const y=144-r()*17
              g.fillStyle=['#793e2d','#4c5538','#b59445','#3b392c'][j%4]
              g.fillRect(x+6+j*8,y,5,144-y)
              g.fillRect(x+7+j*8,y-3,3,6)
              g.fillStyle='#dbcb9b';g.fillRect(x+6+j*8,y+5,4,3)
           }
           g.fillStyle='#af7146';g.fillRect(x,149,79,4)
           g.fillStyle='#1d1a17';g.fillRect(x+14,173,8,51);g.fillRect(x+42,173,8,51)
           g.fillRect(x+8,170,49,5);g.fillRect(x+16,154,3,24)
        }
        const sky=g.createLinearGradient(0,20,5,256)
        sky.addColorStop(0,'#8da7ae9d');sky.addColorStop(.6,'#b8c2bb3d');sky.addColorStop(1,'#546475b7')
        g.fillStyle=sky;g.fillRect(0,0,512,256)
        grain(g,512,256,4)
     },7.241,3.978,{roughness:.314,metalness:.305,emissive:0x52382c,emissiveIntensity:.105})
   },
   function signSurface(){
     if(m.sign)return
     m.sign=tile('pier signs',512,1536,g=>{
       g.textAlign='center';g.textBaseline='middle'
       for(let i=0;i<signs.length;i++){
          const label=signs[i],y=i*64,letter=i>=7&&i<=11
          g.fillStyle=i<5||i===22||i===23?'#2e373a':letter?'#04557e':'#103550';g.fillRect(0,y,512,64)
          g.fillStyle=letter?'#d9f269':'#f6f5ed'
          g.font='bold '+(letter?55:43)+'px Arial'
          g.fillText(label,256,y+34,474)
          if(i>4&&i<22&&!letter){g.fillStyle='#22a9cd';g.fillRect(0,y+59,512,3)}
       }
     },1,1,{roughness:.623})
   },
   function publish(){m.ready=true;m.jobs=null}
 ]
 m.glow=new T.MeshStandardMaterial({color:0xffe9bd,emissive:0xffcc76,emissiveIntensity:.49})
 m.glow.userData.noShadow=true
 if(k.phases)k.phases(...jobs);else for(const fn of jobs)fn()
 return m
}
function tools(k,m,lod){
 const {T,box:B}=k,near=!lod,far=lod===2
 const unit=new T.Matrix4(),direction=new T.Vector3(),up=new T.Vector3(0,1,0)
 const cylinders={}
 function rod(x,y,z,u,v,w,r,c,n=5){
    const a=direction.set(u-x,v-y,w-z),l=a.length()
    if(l<.00001)return
    unit.makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,a.normalize()))
    unit.scale(a.set(r,l,r));unit.setPosition((x+u)*.5,(y+v)*.5,(z+w)*.5)
    k.add(cylinders[n]||=new T.CylinderGeometry(1,1,1,n,1,true),c,unit)
 }
 function surface(p,c,mat=m.flat,uv=[0,0,1,0,1,1,0,1]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex([0,1,2,0,2,3])
    if(mat.vertexColors){
       const v=Array.isArray(c)?null:new T.Color(c).toArray()
       g.setAttribute('color',new T.Float32BufferAttribute(v?[...v,...v,...v,...v]:c.flatMap(d=>[d,1,1]),3))
    }
    g.computeVertexNormals();k.add(g,mat)
 }
 function floor(x,z,u,v,y,c,mat){
    surface([[x,y,z],[x,y,v],[u,y,v],[u,y,z]],c,far?m.flat:mat,[x,z,x,v,u,v,u,z])
 }
 function label(i,x,y,z,w,h,a=0){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let j=0;j<4;j++){
       if(i>=7&&i<=11)uv.setX(j,.439+.122*uv.getX(j))
       uv.setY(j,1-(i+.96)/24+uv.getY(j)*(.92/24))
    }
    k.add(g,m.sign,unit.makeRotationY(a).setPosition(x,y,z))
 }
 function rail(x,y,z,u,v,w,cap=walnut,H=1.078,end=true){
    const l=hypot(u-x,w-z),n=Math.ceil(l/2.448)
    if(l<.24)return
    rod(x,y+H,z,u,v+H,w,far?.091:.053,cap,6)
    if(far)return
    if(near){
       surface([[x,y+.163,z],[u,v+.163,w],[u,v+H-.076,w],[x,y+H-.076,z]],
         steel,m.wire,[0,0,l,0,l,H-.239,0,H-.239])
       rod(x,y+.141,z,u,v+.141,w,.027,steel,4)
       rod(x,y+H-.069,z,u,v+H-.069,w,.024,silver,4)
    }
    for(let j=0;j<n+Number(end);j++){
       const t=j/n,a=x+t*(u-x),b=y+t*(v-y),d=z+t*(w-z)
       B(a,b+H*.5,d,.067,H,.067,steel)
       if(near&&j%2===0)B(a,b+.034,d,.114,.068,.114,iron)
    }
 }
 function step(...jobs){if(k.phases)k.phases(...jobs);else for(const f of jobs)f()}
 return {rod,surface,floor,label,rail,step,near,far}
}

// Pier 15. The glass pavilions leave a covered riverwalk on the north.
// Stair tops, landings and the opening between the two gardens share
// constants with the navigation surfaces to keep both levels continuous.
const H=1.496,U=6.704,apron=-114.745,street=-101.31,water=56.119,left=-12.531,right=12.42
const z0=-85.673,z1=27.567,u0=-8.744,u1=8.979
const slot=[-8.744,-35.841,-1.385,-4.21]
const lawn=[[-8.094,-76.14,-.832,-57.036],[-8.166,-52.431,-.785,-38.047],[-8.142,.766,-.742,18.331]]
const boxes=[[-8.535,-78.25,1.48,-38.016],[-8.423,-2.816,1.36,23.817]]
const upperTrees=[[-6.77,-74.41,5.11,1.981],[-3.56,-71.168,4.28,1.781],[-6.364,-68.16,5.12,1.92],[-2.01,-64.19,4.81,1.84]]
const gardenTrees=[[-7.911,-32.885,7.73,2.613],[-4.981,-26.094,8.11,2.508],[-7.241,-20.41,6.931,2.531],[-4.338,-14.383,7.76,2.309],[-7.79,-9.106,8.33,2.233]]
const p15columns=[]
for(let j=0;j<14;j++){
  const z=-83.983+j*8.427
  p15columns.push([7.017,z])
  if(z> -36&&z< -4)p15columns.push([-.282,z])
}
const stairs=[{x:3.428,w:6.178,a:-98.284,b:z0},{x:-10.491,w:3.494,a:-61.941,b:-74.552}]
const sunSeats=[]
for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(!(i===0&&j===4))sunSeats.push([-9.161+j*4.533,34.093+i*7.506])
const stools=Array.from({length:16},(_,j)=>-34.331+j*1.889)
const topLand=[left+.293,-77.468,u0,stairs[1].b]
const cloth=(x,z,p,s=0)=>x>p[0]-s&&x<p[2]+s&&z>p[1]-s&&z<p[3]+s
const dist=(x,z,a,b)=>(x-a)**2+(z-b)**2
const N=30,rise=(U-H)/N
function p15Stair(x,z){
  for(const s of stairs){
    const t=(z-s.a)/(s.b-s.a)
    if(t>=0&&t<=1&&abs(x-s.x)<s.w*.5)return H+rise*min(N,1+Math.floor(t*N))
  }
}
function onTop(x,z,eye){return eye>U+.635&&((x>=u0&&x<=u1&&z>=z0&&z<=z1&&!cloth(x,z,slot))||cloth(x,z,topLand,.002))}
function p15Floor(x,z,eye){
  if(x<left||x>right||z<apron||z>water)return
  const h=p15Stair(x,z)
  if(h!==undefined)return h
  if(onTop(x,z,eye)){
     if(x>.467&&x<6.35&&z>=-35.865&&z<=-4.217){
        const margin=min(x-.467,6.35-x,z+35.865,-4.217-z)
        return U+.148*min(3,1+Math.floor(margin/.396))
     }
     for(const l of lawn)if(cloth(x,z,l))return U+.119
     return U
  }
  return H
}
function p15Wall(x,z,eye){
  if(x<left-1||x>right+1||z<street||z>water+1)return false
  if(x<left+.322||x>right-.322||z>water-.322)return true
  for(const s of stairs){
    const t=(z-s.a)/(s.b-s.a),d=abs(x-s.x)
    if(d<s.w*.5+.23&&d>s.w*.5-.221&&t>=-.005&&t<=1.001)return true
    if(t>=0&&t<=1&&d<s.w*.5-.22)return false
  }
  if(eye>U+.626){
     if(!onTop(x,z,eye))return true
     if(x<u0+.24&&(z<topLand[1]+.24||z>topLand[3]+.002))return true
     if(z<z0+.231&&abs(x-stairs[0].x)>stairs[0].w*.5-.21)return true
     if(x>u1-.229||z>z1-.242||cloth(x,z,slot,.237))return true
     if(upperTrees.some(([a,b])=>dist(x,z,a,b)<.18))return true
     if(abs(x-2.428)<.672&&stools.some(b=>abs(z-b)<.474))return true
     return false
  }
  if(boxes.some(p=>cloth(x,z,p,.216)))return true
  if(cloth(x,z,[-8.613,-35.602,-2.71,-4.49],.212))return true
  if(p15columns.some(([a,b])=>dist(x,z,a,b)<.176))return true
  if((abs(x+10.418)<.262||abs(x+1.172)<.262)&&abs(abs(z+6.428)-2.823)<.262)return true
  if(sunSeats.some(([a,b])=>abs(x-a)<1.254&&abs(z-b)<1.219))return true
  return false
}
function seaLegs(k,f,x0,x1,z0,z1,y){
  const {box:B}=k,{rail,near,far,rod}=f
  B((x0+x1)*.5,y-.637,(z0+z1)*.5,x1-x0-.024,1.239,z1-z0-.03,0x5c5046)
  if(far)return
  for(const s of both){
    const x=s<0?x0:x1
    B(x,y-.232,(z0+z1)*.5,.19,.383,z1-z0,0x877a6c)
    B(x+s*.044,y-.763,(z0+z1)*.5,.194,.437,z1-z0,0x443e37)
    for(let z=z0+2.67;z<z1;z+=4.377){
       rod(x+s*.18,-1.71,z,x+s*.18,y+.063,z,near?.191:.215,0x493a2d,near?8:5)
       if(!near)continue
       B(x+s*.176,y+.04,z,.327,.161,.32,ash)
       for(const h of [y-.26,y-.77])B(x+s*.377,h,z,.076,.107,.313,dark)
    }
  }
  B((x0+x1)*.5,y-.166,z1,x1-x0,.303,.089,0x6a6258)
  for(let x=x0+.486;x<=x1;x+=2.9)rod(x,-1.61,z1+.139,x,y+.116,z1+.139,.18,0x514131,near?8:5)
}
function pavilion(k,m,f,b,index){
  const {box:B}=k,{near,far,rod,surface,label}=f
  const [l,a,r,d]=b,w=r-l,mid=(l+r)*.5,c=(a+d)*.5,zlen=d-a,h=U-H-.491
  B(mid,H+h*.5,c,w-.092,h,zlen-.085,far?0x506063:0x303940)
  if(far)return
  function wall(x,z,w,angle){
    k.group(x,H,z,angle,()=>{
       const n=Math.ceil(w/(near?2.065:5)),l=-w*.5,r=w*.5
       surface([[l,.272,0],[r,.272,0],[r,h,0],[l,h,0]],0,m.glass,[0,0,w,0,w,h-.298,0,h-.298])
       B(0,.165,0,w,.298,.132,dark)
       for(const y of [h-.147,3.028,.889])B(0,y,.061,w,.081,.074,ink)
       for(let j=0;j<=n;j++)B(l+j*w/n,h*.499,.076,.086,h,.132,black)
       if(!near)return
       for(let i=0;i<2;i++){
          const a=-.61+i*1.22
          B(a,1.52,.11,1.136,2.902,.043,iron)
          surface([[a-.508,.157,.149],[a+.508,.157,.149],[a+.508,2.91,.149],[a-.508,2.91,.149]],0,m.glass,[.092,.07,1.07,.07,1.07,2.83,.092,2.83])
          const t=a+(i?-.418:.418)
          rod(t,.913,.228,t,1.469,.228,.025,silver)
          for(const y of [.97,1.422])rod(t,y,.161,t,y,.228,.027,steel)
       }
       const sign=index?3:1
       B(0,3.456,.105,4.632,.663,.155,dark)
       label(sign,0,3.456,.19,4.56,.577,0)
    })
  }
  wall(mid,a,w,pi);wall(mid,d,w,0)
  wall(r,c,zlen,pi/2);wall(l,c,zlen,-pi/2)
}
function p15Deck(k,m,f){
  const {box:B}=k,{rail,floor,near,far}=f
  floor(left,apron,right,water,H,stone,m.slab)
  B((left+right)*.5,H-.361,(street+apron)*.5,right-left-.018,.702,street-apron-.008,stone)
  seaLegs(k,f,left,right,street,water,H)
  rail(left+.11,H,street,left+.11,H,water-.102)
  rail(right-.11,H,street,right-.11,H,water-.102)
  rail(left+.13,H,water-.104,right-.134,H,water-.104)
  if(far)return
  // Paving bands and a timber nib at the lower overlook.
  for(const x of [left+.279,right-.279])B(x,H+.056,(water+street)*.5,.34,.17,water-street-.013,ash)
  for(const [x,z] of p15columns){
    B(x,(H+U-.48)*.5,z,.31,U-H-.48,.311,ash)
    if(!near)continue
    B(x-.133,H+.045,z,.162,.091,.416,iron)
    B(x+.133,H+.045,z,.162,.091,.416,iron)
    B(x+.151,H+1.762,z,.021,3.449,.094,silver)
  }
  for(const [x,z] of sunSeats)k.group(x,H,z,0,()=>{
     B(0,.297,-.387,1.85,.113,1.17,walnut,0,-.117)
     B(0,.504,.547,1.85,.102,1.012,walnut,0,-.66)
     for(const side of both){
        B(side*.799,.173,-.688,.063,.347,.08,steel)
        B(side*.799,.33,.72,.063,.66,.08,steel)
     }
     if(!near)return
     for(let i=0;i<15;i++){
        const x=-.876+i*.125
        B(x,.369,-.387,.104,.046,1.185,i%3===0?0xc6a171:cedar,0,-.117)
        B(x,.583,.542,.104,.046,1.025,i%4===0?0xb68b5b:cedar,0,-.66)
     }
  })
}
function p15Roof(k,m,f){
  const {box:B}=k,{rail,floor,near,far}=f
  const a=slot[1],b=slot[3],u=slot[2]
  for(const [l,z,r,d] of [[u0,z0,u1,a],[u,a,u1,b],[u0,b,u1,z1],topLand]){
    B((l+r)*.5,U-.271,(z+d)*.5,r-l-.002,.508,d-z-.002,0x7b7f7c)
    floor(l,z,r,d,U,plank,m.deck)
    if(far)continue
    floor(l,z,r,d,U-.545,rust,m.slatted)
    if(near)for(let x=l+.18;x<r;x+=2.28)B(x,U-.585,(z+d)*.5,.049,.09,d-z,0xe35732)
  }
  function border(x,z,v,w){
    rail(x,U,z,v,U,w)
    const angle=-atan2(w-z,v-x),l=hypot(w-z,v-x)
    B((x+v)*.5,U-.263,(z+w)*.5,l,.507,.097,steel,angle)
    if(near){
       B((x+v)*.5,U-.496,(z+w)*.5,l,.035,.128,iron,angle)
       B((x+v)*.5,U-.023,(z+w)*.5,l,.042,.117,silver,angle)
    }
  }
  border(u1,z0,u1,z1);border(u1,z1,u0,z1)
  border(u0,z0,u0,topLand[1]);border(u0,topLand[3],u0,a)
  border(u0,b,u0,z1)
  border(u0,a,u,a);border(u,a,u,b);border(u,b,u0,b)
  border(topLand[0],topLand[1],u0,topLand[1]);border(topLand[0],topLand[1],topLand[0],topLand[3])
  border(u0,z0,stairs[0].x-stairs[0].w*.5,z0);border(stairs[0].x+stairs[0].w*.5,z0,u1,z0)
  for(const l of lawn){
     const [x,z,v,w]=l
     floor(x,z,v,w,U+.119,0x728638,m.green)
     B((x+v)*.5,U+.049,(z+w)*.5,v-x+.148,.119,w-z+.148,iron)
  }
  // The stepped wooden seats each have an open path along both long edges.
  for(let i=0;i<3;i++){
    const inset=.396*i,h=U+.148*(i+1)
    B(3.4085,h-.083,-20.041,5.883-2*inset,.154,31.648-2*inset,plank)
    floor(.467+inset,-35.865+inset,6.35-inset,-4.217-inset,h,0xb58856,m.deck)
  }
  if(far)return
  const stool=near?pierStool(k.T):null
  for(const z of stools){
    if(near)k.add(stool,0x45515b,new k.T.Matrix4().makeTranslation(2.428,U+.444,z))
    else B(2.428,U+.637,z,.832,.38,.544,iron)
  }
  for(const s of stairs){
    const side=s.x<0,aa=s.a,bb=s.b,inc=(bb-aa)/N
    const width=s.w,a=atan2(U-H,abs(bb-aa))
    B(s.x,(U+H)*.5-.216,(aa+bb)*.5,width,.221,hypot(bb-aa,U-H),steel,0,side?a:-a)
    for(let i=0;i<N;i++){
      const z=aa+inc*(i+.5),h=H+rise*(i+1)
      B(s.x,h-.146,z,width-.033,.292,abs(inc)+.001,side?0x887965:plank)
      if(!near)continue
      const edge=z-inc*.46
      B(s.x,h-.031,edge,width-.096,.076,.032,steel)
      if(i%3===0)B(s.x,h-.101,z-inc*.517,width-.154,.024,.029,m.glow)
    }
    for(const sign of both)rail(s.x+sign*width*.5,H,aa,s.x+sign*width*.5,U,bb,silver)
  }
  if(near){
     B(-4.747,U-.584,z0-.11,5.132,.712,.187,dark)
     f.label(0,-4.747,U-.584,z0-.214,4.531,.601,pi)
     B(-4.747,U-1.134,z0-.073,5.132,.37,.118,ink)
     f.label(2,-4.747,U-1.134,z0-.139,3.46,.303,pi)
  }
}

function tuft(k,x,y,z,scale,seed){
 const {T}=k,g=new T.BufferGeometry(),rnd=k.rng(seed),p=[],a=[],idx=[]
 for(let j=0;j<49;j++){
    const angle=rnd()*tau,dx=cos(angle),dz=sin(angle),w=scale*(.021+rnd()*.043)
    const d=scale*(.094+rnd()*.739),h=scale*(1.064-d/scale*.529)*(.816+rnd()*.363)
    const color=new T.Color(j%4===1?0xb4ac72:j%3===1?0x69743f:0x889153)
    const base=p.length/3
    for(let t=0;t<3;t++){
       const r=t===2?d:t===1?d*.531:d*.259
       const b=t===2?h:t===1?h*.735:0,c=t===2?w*.096:w
       for(const s of both){
          p.push(x+r*dx+s*dz*c,y+b,z+r*dz-s*dx*c)
          const tone=t===2?1.31:t===1?.936:.394
          a.push(tone*color.r,tone*color.g,tone*color.b)
       }
    }
    idx.push(base,base+1,base+2,base+1,base+3,base+2,base+2,base+3,base+4,base+3,base+5,base+4)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(a,3))
 g.setIndex(idx);g.computeVertexNormals()
 k.add(g,finishes(k,0).flat)
}
function gardens(k,m,f){
 const {box:B}=k,{near,far,rail,floor}=f
 const soil=H+.463
 B(-5.66,H+.181,-20.04,5.906,.45,31.112,ash)
 B(-5.66,H+.412,-20.04,5.579,.096,30.837,0x574333)
 for(const [x,z] of [[-7.43,-10.553],[-7.428,-23.41],[-4.82,-30.362]])B(x,soil+.22,z,1.139,.48,2.32,0x5d6433)
 if(far)return
 // The opening in the upper deck admits sun to a grove below.
 const planted=near&&k.world?.motion?.t?.planted
 const trees=upperTrees.map(([x,z,h,r],i)=>[x,U+.116,z,h,r,.122,1,i*1.78])
 trees.push(...gardenTrees.map(([x,z,h,r],i)=>[x,soil,z,h,r,.163,1,i*1.762]))
 if(planted)planted(trees,{name:'Pier 15'})
 else for(const [x,y,z,h,r] of trees){
   f.rod(x,y,z,x,y+h*.68,z,.107,0x534536)
   k.sphere(x,y+h*.689,z,r*.905,h*.318,r*.895,0x78864f)
 }
 if(near){
    for(let i=0;i<119;i++){
       const x=-7.91+(i%6)*.89+.233*cos(i*55),z=-34.85+i*.245
       tuft(k,x,soil,z,.661+.403*(1+sin(16*i)),4425+i)
    }
    for(let i=0;i<58;i++)tuft(k,-7.49+(i%6)*.957+.253*cos(35*i),U+.116,-75.386+i*.182,.638+.332*cos(i),224+i)
 }
}
function stage15(k,lod){
 const m=finishes(k,lod),f=tools(k,m,lod)
 f.step(function quay(){p15Deck(k,m,f)},function raisedWalk(){p15Roof(k,m,f)},
    function nearHouse(){pavilion(k,m,f,boxes[0],0)},function riverHouse(){pavilion(k,m,f,boxes[1],1)},
    function edgeDetail(){p15Fit(k,m,f)},function openGardens(){gardens(k,m,f)})
}
function newPier(label,bin,cx,cz,w,d,h,walk,block,build){
 const [lon,lat]=inverse(...spot(cx,cz))
 return {label,lon,lat,bins:[bin],ignoreBins:[bin],north:-40.12,w,depth:d,h,
   nearRange:228,midRange:574,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,
   walk(x,z,eye){return walk(x,z+cz,eye)},
   block(x,z,eye){return block(x,z+cz,eye)},
   build(k,b,lod=0){
     const [x,z]=spot(cx,0)
     k.group(x,0,z,A,()=>build(k,lod))
   }
 }
}
registry.pier15=newPier('East River Waterfront · Pier 15','1087583',-174.723,-22.591,27.201,159.52,13,p15Floor,p15Wall,stage15)
// Flattened double-lobed stools on the upper bleachers.
function pierStool(T){
 const p=[],idx=[],n=20
 const rings=[[0,.934],[.037,1],[.345,1],[.382,.976],[.398,.91],[.399,.006]]
 for(let i=0;i<rings.length;i++)for(let j=0;j<n;j++){
    const [h,s]=rings[i],a=tau*j/n,u=cos(a),v=sin(a),k=i*n+j,l=i*n+(j+1)%n
    p.push(.492*s*u,h,.334*s*v*(.715+u*u*.944)+.05*u)
    if(i)idx.push(k-n,k,l,l,l-n,k-n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
 return g
}
// The central garden is open to the sky. A narrow perforated canopy
// shelters the passage at its river end and frames the Wavertree masts.
function p15Fit(k,m,f){
 const {box:B}=k,{rod,rail,near,far}=f
 if(far)return
 const y=U-.708
 B(-5.434,y,-6.428,10.68,.165,5.838,iron)
 B(-5.434,y-.107,-6.428,10.583,.069,5.761,0x293849)
 for(const s of both){
    const z=-6.428+s*2.823
    B(-5.434,y-.123,z,10.689,.164,.122,steel)
    for(let x of [-10.418,-1.172])B(x,(y+H)*.5,z,.196,y-H,.196,ash)
 }
 for(const side of both){
    const x=-5.438+5.316*side
    B(x,y-.089,-6.428,.075,.189,5.789,steel)
 }
 if(!near)return
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)B(-9.406+i*1.191,y-.158,-8.427+j*1.325,.091,.039,.083,m.glow)
 for(const x of [-8.628,-2.703]){
    B(x,H+.385,-20.045,.185,.172,31.208,steel)
    B(x+(x< -6?-.098:.098),H+.297,-20.045,.023,.043,31.169,m.glow)
 }
 for(const x of [left+.135,right-.135])for(let z of [-74.1,-15.901,24.1,49.211])lifeRing(k,m,f,x,H,z,x>0?-pi*.5:pi*.5)
 for(let x of [3.118,5.098]){
    B(x,y+.227,-6.34,.136,.036,.123,m.glow)
 }
 // Nosing plates on the terrace steps and drainage slots at the turf.
 for(let i=0;i<3;i++)for(let s of both){
    const x=3.4085+s*(2.9415-.396*i)
    B(x,U+.113+.148*i,-20.041,.025,.053,31.647-i*.792,0x806143)
 }
 for(const [l,z,r,w] of lawn){
    B(r+.141,U+.016,(z+w)*.5,.082,.031,w-z,iron)
    B(r+.163,U+.038,(z+w)*.5,.02,.024,w-z,steel)
    B(l-.101,U+.017,(z+w)*.5,.05,.04,w-z,iron)
 }
 // Stainless stair stringers and a continuous line of recessed lighting.
 for(const s of stairs){
    const w=hypot(s.b-s.a,U-H)
    for(const sign of both){
       const x=s.x+.507*s.w*sign
       B(x,(U+H)*.5-.076,(s.a+s.b)*.5,.148,.409,w,silver,0,-Math.sign(s.b-s.a)*atan2(U-H,abs(s.b-s.a)))
       rod(x,H+.163,s.a,x,U+.163,s.b,.032,m.glow,4)
    }
 }
}
function lifeRing(k,m,f,x,y,z,a){
 const {T,box:B}=k
 k.group(x,y,z,a,()=>{
    B(0,.694,.101,.294,.547,.144,iron)
    B(0,.901,.228,.079,.221,.181,steel)
    const hoop=new T.TorusGeometry(.273,.073,6,20)
    k.add(hoop,orange,new T.Matrix4().makeTranslation(0,.739,.266))
    for(let i=0;i<4;i++){
      const a=i*pi/2+.393
      B(cos(a)*.273,.739+sin(a)*.273,.267,.143,.063,.158,white,0,0,a)
    }
 })
}
// Pier 11, Wall Street. The folding hangar door faces south. Steel and
// fiberglass shelters lead to the waiting room and on toward the slips.
const dock=1.381,farX=10.561,enter=-114.614,tail=29.493,neck=32.851,end=52.437
const cause=[3.279,6.552],p11x=-465.15,court=[.591,41.921]
const roofA=-75.31,roofB=-47.449,south=-3.377,north=7.412
const sloping=z=>dock+5.419+.06687*(z-roofA)
const gates=[
 [1,-83.45,7,14],[1,-23.623,8,18],[-1,-16.849,9,19],[-1,-58.173,10,21]
]
const shelterPlan=[
  [7.262,-113.721,-76.565,5.147], [7.421,-34.39,-28.416,5.04],
  [7.278,-22.415,17.248,5.344],[-6.688,-73.193,-39.284,4.045]
]
const p11Posts=[],p11Seats=[],p11Boxes=[]
for(const [x,z,w,d] of shelterPlan){
   const n=Math.ceil((w-z)/7.96)
   for(let i=0;i<=n;i++){
      const p=z+1.117+(w-z-2.234)*i/n
      p11Posts.push([x,p,d])
      if(i<n&&!(x<0&&i===2))p11Seats.push([x,p+.5*(w-z-2.234)/n])
   }
}
const desk=[-.49,-75.24,7.595,-71.197],family=[4.969,-52.476,10.211,-34.991]
const booths=[[.551,-77.678],[2.415,-77.678],[4.244,-77.678]]
p11Boxes.push(desk,family,[5.795,-71.223,north,-52.458],
 [south-.013,-75.31,south+.126,-69.26],[south,-55.348,south+.132,roofB],
 [south,roofA,-2.786,roofA+.22],[.188,roofB-.208,north,roofB+.023],
 [4.464,-83.064,4.836,-82.693])
for(const [x,z] of gates)p11Boxes.push(x>0?[farX-.547,z-1.492,farX+.175,z+1.492]:[-farX-.174,z-1.492,-farX+.547,z+1.492])
for(const [x,z] of booths)p11Boxes.push([x-.524,z-.356,x+.524,z+.358])
for(const [x,z] of p11Seats)p11Boxes.push([x-.507,z-1.394,x+.507,z+1.394])
for(let x of [3.728,4.557])for(let z of [-67.023,-61.117,-55.314])p11Boxes.push([x-.365,z-1.862,x+.365,z+1.862])
for(let z of [-109.227,-94.34,-77.434,-34.066,1.412,21.867])p11Boxes.push([-10.205,z-.224,-9.717,z+.224])
const island=[[-10.357,37.961],[.773,neck],[10.324,neck],[10.324,end],[-10.357,end]]
const apron11=(x,z)=>abs(x)<=farX&&z>=enter&&z<=tail
const walkBridge=(x,z)=>z>=tail-.256&&z<=neck+.28&&x>=cause[0]&&x<=cause[1]
function p11Floor(x,z){
   if(abs(x)>farX||z<enter||z>end)return
   if(apron11(x,z)||walkBridge(x,z)||CityGeo.contains(island,x,z))return dock
}
function p11Wall(x,z){
   if(abs(x)>farX+1.21||z<enter||z>end+.991)return false
   if(walkBridge(x,z))return x<cause[0]+.258||x>cause[1]-.258
   if(z>=tail-.245){
      if(z<neck+.227||!CityGeo.contains(island,x,z))return true
      const r=hypot(x-court[0],z-court[1])
      if(r<3.422||r>4.156&&r<5.423&&abs(x-court[0])>2.155)return true
      for(let i=0;i<island.length;i++)if(CityGeo.closest(island[i],island[(i+1)%island.length],x,z)[2]<.058)return true
      return false
   }
   if(abs(x)>farX-.304)return true
   if(p11Posts.some(([a,b])=>dist(x,z,a,b)<.119))return true
   return p11Boxes.some(p=>cloth(x,z,p,.179))
}
function dockBed(k,m,f){
  const {box:B}=k,{near,far,floor,rod,rail,surface}=f
  floor(-farX,enter,farX,tail,dock,stone,m.slab)
  seaLegs(k,f,-farX,farX,enter,tail,dock)
  const top=(v,w,h)=>surface([[-10.357,h,v],[-10.357,h,w],[10.324,h,w],[10.324,h,v]],stone,far?m.flat:m.slab,[-10.357,v,-10.357,w,10.324,w,10.324,v])
  top(37.961,end,dock)
  surface([[-10.357,dock,37.961],[10.324,dock,37.961],[10.324,dock,neck],[.773,dock,neck]],stone,far?m.flat:m.slab,[-10.357,37.961,10.324,37.961,10.324,neck,.773,neck])
  floor(cause[0],tail,cause[1],neck,dock,plank,m.deck)
  B(4.9155,dock-.282,(neck+tail)*.5,cause[1]-cause[0],.53,neck-tail,ash)
  B(0,dock-.813,45.148,20.581,1.596,14.476,0x6b5d53)
  for(let i=0;i<island.length;i++){
     const [x,z]=island[i],[u,v]=island[(i+1)%island.length]
     surface([[x,-.813,z],[u,-.813,v],[u,dock,v],[x,dock,z]],0x595250)
     if(i!==1)rail(x,dock,z,u,dock,v,steel)
  }
  for(const s of both){
    const a=s<0?cause[0]:cause[1]
    rail(a,dock,tail,a,dock,neck,steel)
    rail(farX*s,dock,tail,a,dock,tail,steel)
    rail(s<0?.773:10.324,dock,neck,a,dock,neck,steel)
    rail(s*farX,dock,enter,s*farX,dock,tail,steel)
    B((farX-.173)*s,dock+.023,(tail+enter)*.5,.278,.075,tail-enter,iron)
    if(far)continue
    for(let j=0;j<9;j++){
       const z=-108.444+j*15.96
       if(j%4===2&&near)lifeRing(k,m,f,s*farX,dock,z,s>0?-pi*.5:pi*.5)
       B((farX+.23)*s,dock-.449,z,.174,.783,.614,black)
       if(near)B((farX+.251)*s,dock-.423,z,.187,.326,.453,0x514942)
    }
  }
  if(!near)return
  for(let z of [-109.227,-94.34,-77.434,-34.066,1.412,21.867]){
    const x=-9.961
    rod(x,dock,z,x,7.643,z,.09,ink,8)
    rod(x,dock,z,x,2.33,z,.178,steel,8)
    let px=x,py=7.643
    for(let i=1;i<=7;i++){
       const a=i*pi/10.46,q=x+1.542*(1-cos(a)),h=7.643+1.542*sin(a)
       rod(px,py,z,q,h,z,.058,ink,6);px=q;py=h
    }
    B(px,py-.109,z,.493,.228,.311,iron)
    B(px,py-.234,z,.388,.056,.252,m.glow)
  }
}
function bench(k,m,f,x,y,z,len,side=1,back=true){
  const {box:B}=k
  k.group(x,y,z,side*pi*.5,()=>{
     B(0,.334,0,len,.171,.518,iron)
     for(let i of both){
        const a=i*(len*.5-.282)
        B(a,.214,0,.164,.427,.465,ink)
        B(a,.038,0,.261,.063,.626,steel)
     }
     if(f.near){
        for(let i=0;i<5;i++)B(0,.437,-.239+i*.114,len,.053,.09,i%2?plank:cedar)
        if(back){
           for(let i of both)B(i*(len*.5-.259),.676,-.279,.055,.664,.063,steel,-.024,-.195)
           for(let i=0;i<3;i++)B(0,.671+i*.122,-.226-i*.019,len,.093,.054,i===1?cedar:plank,0,-.161)
        }
     }
  })
}
function shelter(k,m,f,index){
  const {box:B}=k,{near,far,rod}=f
  const [x,a,b,d]=shelterPlan[index],mid=(a+b)*.5
  const length=b-a,Y=dock+3.374
  for(let s of both){
     B(x+s*d*.253,Y+.033,mid,d*.51,.112,length,0xc9cecb,0,0,s*.082)
     if(far)continue
     B(x+s*d*.5,Y+.05,mid,.122,.155,length,steel)
     B(x+s*d*.081,Y-.166,mid,.119,.325,length,ash)
  }
  if(far)return
  const n=Math.ceil(length/1.963)
  if(near)for(let j=0;j<=n;j++){
      const z=a+.079+j*(length-.157)/n
      for(let s of both)B(x+s*d*.244,Y-.045,z,d*.503,.104,.095,steel,0,0,s*.082)
      if(j%3===1)B(x-.587,Y-.208,z+.398,.126,.061,1.02,m.glow)
  }
  for(const [u,z] of p11Posts){
     if(u!==x||z<a||z>b)continue
     B(x,dock+1.632,z,.188,3.271,.237,ash,0,0,.013)
     if(near){
        B(x,dock+.067,z,.331,.137,.399,iron)
        B(x,dock+3.105,z,.483,.223,.296,silver)
        for(const s of both)rod(x,dock+2.413,z,x+s*d*.338,Y-.111,z,.06,steel,5)
     }
  }
  for(const [u,z] of p11Seats)if(u===x&&z>a&&z<b){
     for(const s of both)bench(k,m,f,x+s*.264,dock,z,2.796,s,false)
  }
}
function ferryWall(k,m,f){
  const {box:B}=k,{near,far,label,rod,surface}=f
  const mid=(roofA+roofB)*.5,w=north-south,l=roofB-roofA,c=(south+north)*.5
  const ang=atan2(sloping(roofB)-sloping(roofA),l)
  B(c,sloping(mid),mid,w+3.916,.221,l+6.868,0xa6aca9,0,-ang)
  if(far){
    B(c,(dock+sloping(mid))*.5,mid,w,sloping(mid)-dock,l,0x546069)
    return
  }
  const glass=m.window||=new k.T.MeshStandardMaterial({color:0x8daad0,roughness:.19,metalness:.344,transparent:true,opacity:.303,side:k.T.DoubleSide,depthWrite:false})
  glass.userData.noShadow=true
  const yext=sloping(mid)
  for(let s of both){
     B(c+s*(w*.5+1.831),yext-.049,mid,.179,.262,l+6.872,steel,0,-ang)
     B(c+s*(w*.5-.48),yext-.301,mid,.253,.467,l+6.411,iron,0,-ang)
     const z=mid+s*(l*.5+3.366)
     B(c,sloping(z)-.062,z,w+4.01,.288,.138,ash)
  }
  if(near){
     for(let i=0;i<51;i++)B(c-7.192+i*.289,yext+.12,mid,.029,.033,l+6.876,0x909fa0,0,-ang)
     for(let j=0;j<14;j++){
        const z=roofA-2.91+j*2.557
        B(c,sloping(z)-.234,z,w+3.498,.247,.135,steel)
        if(j%2===0)for(let x of [-3.737,.784,5.513])B(x,sloping(z)-.39,z,.142,.069,.844,m.glow)
     }
  }
  // West and east façades. Each has an open passage leading into the room.
  for(const s of both){
     const z=s===1?roofB:roofA,h=sloping(z)-dock-.581
     const a=s===1?.233:-.491
     const beam=(x,y,w,h)=>B(x,dock+y,z,w,h,.132,iron)
     beam(c,h-.063,w+.097,.166)
     beam(c,3.014,w,.166)
     for(let i=0;i<=6;i++)beam(south+i*w/6,(h+3.007)*.5,.064,h-3.007)
     beam(south,1.534,.126,3.11);beam(a,1.534,.164,3.11)
     B((a+north)*.5,dock+1.516,z,north-a,2.933,.079,glass)
     B(c,dock+(h+3)*.5,z,w,h-3,.083,glass)
     const n=6
     for(let j=1;j<=n;j++)beam(a+j*(north-a)/n,1.458,.082,2.936)
     B(-1.648,dock+3.332,z+s*.114,3.274,.521,.114,ink)
     label(6,-1.648,dock+3.332,z+s*.179,3.16,.476,s===1?0:pi)
  }
  const y=dock+4.91
  B(south-.041,y,mid,.273,.713,l+.482,0x98a3a5)
  for(const [a,b] of [[roofA,-69.251],[-55.343,roofB]]){
      B(south,dock+2.322,(a+b)*.5,.171,4.642,b-a,0x9ca6a8)
      B(south+.158,dock+1.555,(a+b)*.5,.191,3.11,b-a,0xd0ad68)
      if(!near)continue
      for(let z=a+.252;z<b;z+=.323)B(south-.099,dock+2.206,z,.036,4.402,.044,ash)
  }
  // A partially raised bifold door leaves a full-height passage on the pier side.
  const door=-62.297
  for(let s of both){
     const x=s<0?south-1.829:south-.606
     B(x,dock+4.003,door,.089,1.461,13.89,glass,0,0,s*1.001)
     B(x+.601,dock+4.003-s*.373,door,.117,.127,13.899,steel)
     for(let i=-4;i<=4;i++)B(x,dock+4.041,door+i*1.718,.126,1.516,.074,iron,0,0,s*1.001)
  }
  B(south-2.471,dock+3.586,door,.131,.155,13.963,iron)
  // Waiting room, glazed service annex and ticket windows.
  B(north-.71,dock+2.351,mid,1.399,4.654,l-.134,0xc1aa79)
  B(7.644,dock+1.767,-43.732,5.008,3.43,17.375,0x586970)
  B(7.644,dock+3.538,-43.732,5.267,.187,17.632,steel)
  B(3.553,dock+1.857,-73.21,7.954,3.731,3.974,0xdbcdad)
  for(let x of [3.728,4.557])for(let z of [-67.023,-61.117,-55.314])bench(k,m,f,x,dock,z,3.723,x<4?-1:1)
  if(near){
    B(5.857,dock+2.431,-61.948,.341,3.933,18.434,0xd9ac5d)
    for(let i=0;i<29;i++)B(5.663,dock+2.377,-70.697+i*.623,.052,3.729,.052,0xe5c380)
    for(let j=0;j<4;j++){
       const x=.534+j*1.731
       B(x,dock+1.746,-71.163,1.603,1.241,.073,ink)
       B(x,dock+1.746,-71.096,1.486,1.12,.074,0x516771)
       B(x,dock+1.169,-70.958,1.722,.113,.413,steel)
       B(x,dock+2.506,-71.135,1.649,.228,.076,navy)
       label(12,x,dock+2.506,-71.094,1.618,.211)
       B(x,dock+1.298,-70.981,.342,.138,.157,black)
    }
    for(let i=0;i<10;i++){
      const z=-50.118+i*1.52
      B(5.017,dock+1.987,z,.152,2.197,1.42,0x283943)
      B(4.916,dock+1.953,z,.064,1.94,1.261,0x566d72)
      B(4.858,dock+.919,z,.122,.092,1.523,steel)
    }
    for(let i=0;i<7;i++)B(6.116,dock+4.852,roofA+2.004+i*3.796,.154,.205,2.73,m.glow)
    surface([[north,dock+4.613,roofA],[north,dock+4.613,roofB],[north,sloping(roofB)-.327,roofB],[north,sloping(roofA)-.327,roofA]],steel)
  }
}

// Floating aprons and short steel gangways. These are visually gated.
// Passengers use the public pier's transfer point in eastLandings.js.
function slip(k,m,f,j){
  const {box:B}=k,{far,near,rod,rail,label}=f
  const [s,z,letter,route]=gates[j]
  const x=s>0?23.988:-20.228,h=.693,w=s>0?11.356:12.043
  const length=j===3?31.79:j===2?30.226:29.772
  const c=z+(j===0?6.446:j===1?2.713:j===2?3.452:0)
  const inside=x-s*w*.5,outside=x+s*w*.5
  B(x,h-.728,c,w,1.382,length,0x453633)
  B(x,h-.063,c,w+.105,.189,length+.048,0x88503d)
  B(x,h+.076,z,w-.423,.101,4.92,ash)
  // Short connector, pitched down toward the float.
  const ax=s*farX,bx=inside+s*.273
  B((ax+bx)*.5,(dock+h)*.5,z,hypot(ax-bx,dock-h),.238,2.352,ash,0,0,-s*atan2(dock-h,abs(ax-bx)))
  B(x-.351*s,h+.214,z,w-.896,.193,2.831,0xb79754)
  if(far)return
  for(let q of both){
    const v=z+q*1.115
    rail(ax,dock,v,bx,h,v,steel)
    for(let i=0;i<2;i++)B((ax+bx)*.5,(dock+h)*.5+.082,v+i*.069,hypot(ax-bx,dock-h),.066,.063,0xcaba81,0,0,-s*atan2(dock-h,abs(ax-bx)))
  }
  for(let q of both){
     const v=c+q*(length*.5-1.912)
     B(x,h+.091,v,w,.156,2.388,0x6d4b40)
     B(x,h+.224,v,w-.537,.114,.152,iron)
     for(let side of both){
       const p=x+side*(w*.5-.743)
       rod(p,-.79,v,p,3.094,v,.364,0x4e4740,near?11:6)
       if(near){
          B(p,h+.695,v,.751,.187,.747,steel)
          k.rod(p,2.996,v,p,3.157,v,.378,ash,10)
          B(p,3.276,v,.251,.252,.251,white)
       }
     }
     const m1=c+q*(length*.5-3.118)
     const m2=z+q*5.127
     B(outside,h+.039,(m1+m2)*.5,.404,1.129,abs(m1-m2),black)
     if(!near)continue
     for(let j=0;j<3;j++){
       const p=m1+(m2-m1)*(j+.443)/3
       B(outside+s*.167,h+.204,p,.572,1.264,1.381,0x222021)
       B(outside+s*.412,h+.281,p,.12,.933,.826,0x38332f)
     }
     B(outside-s*.625,h+.727,m2,.332,1.121,.355,ink)
     B(outside-s*.625,h+1.292,m2,.364,.148,.381,orange)
     const u=inside+s*1.394
     B(u,h+.742,v,.123,1.332,.117,steel)
     B(u,h+1.372,v,.301,.241,.156,q>0?0x287b54:0xc64a38)
  }
  if(!near)return
  for(let q of both){
    for(let n=0;n<=6;n++){
      const t=n/6,a=bx*t+ax*(1-t),y=dock*(1-t)+h*t
      rod(a,y,z+q*1.119,a,y+.924,z+q*1.119,.021,white)
    }
  }
  const a=(farX-.154)*s
  for(let q of both){
     B(a,dock+1.724,z+q*1.341,.122,3.434,.127,steel)
     B(a-s*.067,dock+.714,z+q*.624,.079,1.227,1.187,navy)
     B(a-s*.118,dock+.755,z+q*.624,.054,.104,1.185,aqua)
  }
  B(a,dock+2.837,z,.276,1.102,3.315,navy)
  label(route,a-s*.147,dock+2.993,z,2.911,.449,-s*pi*.5)
  label(15,a-s*.147,dock+2.536,z,2.07,.342,-s*pi*.5)
  for(let q of both){
     const t=z+1.445*q
     B(a-.421*s,dock+3.167,t,1.066,1.056,.101,navy)
     label(letter,a-.421*s,dock+3.167,t+.059*q,.936,.917,q>0?0:pi)
  }
  for(let i=-3;i<=3;i++)B(a-s*.433,dock+.012,z+.292*i,.33,.019,.204,0xe3b23b)
}
function machines(k,m,f){
  const {box:B}=k,{near,far,label,rod}=f
  if(far)return
  for(let [x,z] of booths){
     B(x,dock+.986,z,1.038,1.967,.728,0x36536b)
     B(x,dock+1.918,z-.019,1.061,.198,.816,navy)
     if(!near)continue
     label(12,x,dock+1.913,z-.444,1.026,.164,pi)
     B(x,dock+1.38,z-.354,.792,.838,.094,steel)
     B(x,dock+1.422,z-.401,.61,.446,.041,black)
     B(x,dock+1.416,z-.43,.567,.369,.023,0x1493c2)
     label(6,x,dock+1.47,z-.449,.488,.096,pi)
     B(x,dock+1.319,z-.447,.227,.059,.016,0xffbf47)
     B(x,dock+1.034,z-.489,.988,.168,.268,0x284256,0,.227)
     B(x+.027,dock+.776,z-.413,.427,.115,.125,black)
     B(x,dock+.22,z-.377,1.045,.224,.073,0x217d9f)
  }
  const x=4.65,z=-82.869
  B(x,dock+1.911,z,.32,3.826,.304,iron)
  B(x-1.487,dock+3.573,z,3.732,.579,.153,navy)
  B(x-1.487,dock+3.214,z,3.732,.138,.19,aqua)
  label(5,x-1.487,dock+3.573,z-.089,3.617,.525,pi)
  label(13,x-1.487,dock+3.573,z+.089,3.617,.525)
  // A route directory with color tabs, no departure times.
  if(!near)return
  B(6.118,dock+2.338,-35.018,3.379,1.514,.181,ink)
  B(6.118,dock+2.334,-34.902,3.284,1.417,.072,navy)
  for(let i=0;i<4;i++){
     const y=dock+2.824-i*.32
     B(4.818,y,-34.851,.173,.196,.062,[0xdfb63f,0x84b878,0xe69263,0x99bdf2][i])
     label([14,16,18,19][i],6.136,y,-34.839,2.08,.218)
  }
}
// At the river end a narrow footbridge crosses open water. The stepped
// ring and shallow basin give this little island a quiet center.
function reflectionCourt(k,m,f){
  const [x,z]=court,{box:B,rod:R}=k,{near,far,rod,rail}=f
  R(x,dock+.002,z,x,dock+.132,z,3.341,0x393a36,far?18:48)
  const green=m.pond||=new k.T.MeshStandardMaterial({color:0x355058,roughness:.168,metalness:.613})
  R(x,dock+.127,z,x,dock+.163,z,3.056,green,far?18:52)
  if(far)return
  for(let j=0;j<48;j++){
     const a=(j+.5)*tau/48,dx=sin(a),dz=cos(a)
     B(x+3.224*dx,dock+.171,z+3.224*dz,.429,.153,.322,j%4===1?0x939794:steel,a)
     if(j%6===1&&near){
        B(x+3.331*dx,dock+.366,z+3.331*dz,.058,.499,.081,ink,a)
        B(x+3.331*dx,dock+.671,z+3.331*dz,.163,.174,.163,steel,a)
     }
     if(abs(dx)<.485)continue
     B(x+4.869*dx,dock+.272,z+4.869*dz,.632,.406,.627,iron,a)
     if(!near)continue
     for(let i=0;i<5;i++){
       const r=4.619+i*.126
       B(x+r*dx,dock+.492,z+r*dz,.126*r,.066,.112,i%2?cedar:plank,a)
     }
     const r=5.168
     B(x+r*dx,dock+.681,z+r*dz,.076,.66,.126,steel,a)
     B(x+r*dx,dock+.927,z+r*dz,.676,.132,.097,plank,a)
  }
  if(!near)return
  const ring=new k.T.TorusGeometry(3.342,.043,5,60)
  k.add(ring,steel,new k.T.Matrix4().makeRotationX(pi*.5).setPosition(x,dock+.716,z))
}
function stage11(k,lod){
   const m=finishes(k,lod),f=tools(k,m,lod)
   f.step(function terminalApron(){dockBed(k,m,f)},function ferryTerminal(){ferryWall(k,m,f);machines(k,m,f)},
      function pierIsland(){reflectionCourt(k,m,f)})
   for(let i=0;i<4;i++)f.step(function ferryCanopy(){shelter(k,m,f,i)},function landing(){slip(k,m,f,i)})
}
registry.pier11=newPier('Wall Street · Pier 11','1087760',p11x,-31.195,69.11,172.42,11,p11Floor,p11Wall,stage11)
// Bulkhead traced against the water-clipped borough polygon. An independent
// row at every turn preserves narrow parts of the path underneath the FDR.

// A run of timber seats facing Brooklyn. All stations are measured along
// the surveyed quay so there is still a continuous clear walking lane.
const stoolSets=[
 [-388.82,6],[-371.31,4],[-342.368,6],[-315.521,5],[-286.69,6],[-247.27,6],[-214.501,4],[-143.412,5],[-117.381,4],
 [134.73,5],[154.63,6],[195.261,6],[212.416,6],[239.271,4],[275.106,5],[302.324,4],[326.557,4],[363.117,4],[386.882,5],
 [420.431,4],[456.493,6],[489.587,5],[533.442,4],[578.366,4],[621.824,5],[686.791,4]
]
function quayside(k,m,f,t,foot){
  if(f.far)return
  const {box:B,rod:R}=k,{near,rod}=f
  const {x,z,yaw,c,s,length,count}=t
  k.group(x,0,z,yaw,()=>{
     const floor=(i,d=0)=>foot(x+c*i-s*d,z+s*i+c*d)
     const h=floor(0)+1.1,run=atan2(floor(length*.5)-floor(-length*.5),length)
     B(0,h,-.119,length,.113,.485,0xa37c53,0,0,run)
     if(near){
        B(0,h+.064,-.124,length+.026,.022,.473,cedar,0,0,run)
        B(0,h-.078,-.302,length-.05,.041,.062,silver,0,0,run)
        B(0,h-.094,-.342,length-.114,.043,.024,m.glow,0,0,run)
     }
     for(let i=0;i<count;i++){
        const a=(i-(count-1)*.5)*.944,y=floor(a,-.812)
        const angle=.071*sin(i*7.2+x)+((i===1||i===4)?.174*cos(x):0)
        B(a,y+.303,-.827,.119,.757,.141,iron)
        if(near){
           B(a,y+.009,-.827,.238,.091,.295,dark)
           B(a,y+.228,-.593,.124,.071,.379,ash)
           B(a,y+.249,-.407,.404,.069,.115,steel)
           B(a,h-.181+a*run,-.144,.074,.229,.222,ash)
           R(a,y+.599,-.827,a,y+.672,-.827,.146,steel,9)
        }
        k.group(a,y,-.827,angle,()=>{
           if(!near){
              B(0,.709,0,.462,.079,.464,plank)
              B(0,.996,-.244,.476,.537,.082,cedar,0,-.181)
              return
           }
           for(let j=0;j<5;j++){
              B(0,.718,-.189+j*.097,.469,.057,.086,j===1?cedar:plank)
              B(0,.795+j*.101,-.218-j*.016,.477,.091,.059,j===3?plank:cedar,0,-.158)
           }
           for(const s of both){
              const u=s*.188
              B(u,.672,-.019,.047,.077,.49,steel)
              B(u,.938,-.289,.054,.589,.037,steel,0,-.158)
              for(const h of [.798,1.179])B(u,h,-.299-(h-.78)*.156,.031,.032,.046,dark)
           }
        })
     }
     if(near&&count>4){
        const a=length*.267,y=h+.088+a*run
        R(a,y-.014,-.172,a,y+.116,-.172,.043,white,10)
        R(a,y+.103,-.172,a,y+.129,-.172,.046,ink,10)
        rod(a,y+.007,-.172,a,y+.078,-.172,.044,walnut,10)
     }
  })
}
const gameSets=[[-376.94,19.35],[-348.386,18.683],[-261.73,18.905],[-230.214,19.821],
  [147.876,17.774],[187.688,18.762],[225.025,17.011],[309.926,15.129],[385.74,15.157],[466.67,14.084]]
function chess(k,m,f,t,foot){
  if(f.far)return
  const {box:B,rod:R}=k,{near}=f,{x,z,yaw}=t
  k.group(x,foot(x,z),z,yaw,()=>{
     B(0,.288,0,.218,.807,.297,ash)
     B(0,.027,0,.419,.088,.403,iron)
     B(0,.731,0,.942,.098,.891,0x62696d)
     for(const s of both){
        const u=s*.826
        B(u,.184,0,.236,.476,.558,iron)
        B(u,.399,0,.486,.089,.787,ash)
        if(near){
           for(let i=0;i<4;i++)B(u-.18+i*.118,.452,0,.104,.038,.792,i===1?plank:cedar)
           B(u,.038,0,.364,.114,.645,dark)
        }
     }
     if(!near)return
     B(0,.782,0,.716,.018,.716,0xcdbda3)
     for(let i=0;i<8;i++)for(let j=i&1;j<8;j+=2)B((i-3.5)*.085,.793,(j-3.5)*.085,.0847,.007,.0847,0x404649)
     if(cos(x)>.23)return
     for(const [i,j,n] of [[0,2,2],[1,5,1],[1,6,0],[3,6,0],[3,3,0],[4,5,0],[7,6,2],[6,4,1],[6,3,0],[5,0,0],[4,4,0]]){
        const u=(i-3.5)*.085,v=(j-3.5)*.085,h=.053+n*.018,c=i>3?0x1d1916:0xf0e3cb
        R(u,.794,v,u,.814,v,.029,c,8)
        R(u,.813,v,u,.788+h,v,.016,c,6)
        R(u,.787+h,v,u,.807+h,v,.021,c,6)
     }
  })
}
function stoneRim(k,m,f,len,wid,top){
  const {box:B}=k
  const l=len+.416,Z=wid*.5+.329
  B(0,top-.449,Z,l,.621,.785,0x4d514f)
  B(0,top-.156,Z,l+.051,.082,.814,0x626a68)
  if(f.far)return
  // The top of the dark granite plinth is itself a seat. Brushed steel
  // brackets run up behind each backrest and cover the cut timber ends.
  B(0,top-.284,Z+.403,l-.085,.049,.042,m.glow)
  B(0,top-.225,Z+.419,l-.039,.028,.049,black)
  const n=max(1,Math.floor(len/3.127))
  for(let i=0;i<n;i++){
     const a=(i-(n-1)*.5)*3.151
     if(abs(a)+1.28>len*.5)continue
     for(const s of both){
       const x=a+s*.651
       if(!f.near){
         B(x,top+.13,Z-.279,1.238,.47,.069,walnut,0,-.278)
         continue
       }
       for(let j=0;j<5;j++){
          B(x,top-.061,Z-.109+j*.104,1.249,.056,.089,(j+i)%3?plank:cedar)
          B(x,top+.025+j*.099,Z-.153-j*.041,1.249,.097,.058,(j+i)%2?plank:cedar,0,-.386)
       }
       for(const r of both){
          const u=x+r*.548
          B(u,top+.127,Z-.244,.046,.595,.057,steel,0,-.389)
          B(u,top-.09,Z+.079,.045,.062,.487,silver)
       }
     }
  }
}

const shorelines=[
 ['wallShore',[[-558,-116.65],[-532,-116.11],[-498,-115.21],[p11x-farX,enter]]],
 ['pier11Apron',[[p11x-farX,enter],[p11x+farX,enter]],true],
 ['maidenShore',[[p11x+farX,enter],[-406,-114.78],[-405.4,-99.342],[-357,-99.17],[-331,-99.68],[-322,-100.26],[-253,-99.57],[-174.723+left,street]]],
 ['pier15Apron',[[-174.723+left,apron],[-174.723+right,apron]],true],
 ['johnShore',[[-174.723+right,street],[-141,-101.257],[-105.864,-100.88]]],
 ['peckShore',[[102.047,-43.11],[102.32,-58.916],[104.298,-69.13],[108.04,-71.44],[108.71,-81.61],[119.265,-81.612],[120.14,-89.793],[159.5,-86.183],[182,-82.73],[217,-78.79],[245,-78.169],[248,-79.56],[253,-84.18],[259,-83.38],[286.112,-79.969]]],
 ['bridgeShore',[[286.112,-79.969],[286.74,-70.43],[291.472,-70.293],[292.48,-75.09],[308,-74.637],[315,-74.74],[333.5,-72.999],[342.5,-72.883],[350,-74.053],[359.5,-72.553],[366,-72.423],[370,-73.695],[400,-69.311],[406,-67.79],[441,-60.209],[506,-36.339]]],
 ['catherineShore',[[506,-36.339],[553.5,-10.361],[668.5,55.434],[712,78.162],[727,82.98],[745,92.252]]],
 ['marketShore',[[745,92.252],[774.5,114.63],[837.5,149.253],[896,179.935],[906.5,186.282],[913,190.056],[921,193.914],[940,204.246]]],
 ['pikeShore',[[940,204.246],[955,212.32],[995,236.526],[1041,260.974],[1088.5,287.821],[1141,319.814]]]
]
const shoreBeds=[[-386,12.86,3.79],[-363,18.44,3.94],[-327,18.418,4.34],[-299,16.314,3.719],[-239,18.161,3.808],[-207,11.623,3.721],
 [-128,12.334,3.935],[139,11.614,3.41],[174.35,11.168,3.66],[211,15.962,4.093],[233.86,8.883,3.864],[319,8.566,2.419],
 [376.414,9.363,2.144],[427.633,12.889,3.012],[474.583,9.761,2.537],[531.51,11.41,2.146],[589.17,9.46,2.35],[653.48,8.73,2.036]]

// Ken Smith's dog run under the viaduct. The striped hill, cut log,
// paddling dish and squirrel are modeled as objects, not floor decals.
// Keep both through lanes and the concrete shoes of the bents clear.
const penX=-349.862,penZ=-120.061,penL=15.134,penR=2.939
const penCenter=(x,z)=>[x-penX,z-penZ-(x-penX)*.006]
function penBlock(x,z){
  const [u,v]=penCenter(x,z)
  const d=hypot(max(0,abs(u)-penL),v)
  if(d<penR+.251&&d>penR-.251&&abs(u-(v>0?5.422:-10.328))>.914)return true
  if(d>penR)return false
  if(hypot((u+4.091)*.687,v-.106)<2.032)return true
  if(hypot(u-11.795,v-.891)<1.189||hypot(u-10.28,v-.06)<.33)return true
  if(hypot(u-3.162,v+.36)<.673||abs(u-4.848)<1.424&&abs(v+.384)<.617)return true
  if(abs(u+11.785)<1.29&&abs(v+.211)<.964||abs(u+14.978)<1.232&&abs(v+.496)<1.112)return true
  return abs(v+2.317)<.571&&(abs(u-9.284)<2.462||abs(u+3.16)<2.385)
}
const pack=[[-8.357,.652,-.504,.885],[7.856,.59,.314,1.039],[13.577,.33,.478,.594]]
function penPaint(k,m){
  if(m.rubber)return
  const {T}=k,rnd=k.rng(50451)
  const map=k.tex(1024,208,(ctx,W,H)=>{
     W=1024;H=208
     ctx.fillStyle='#99616a';ctx.fillRect(0,0,W,H)
     const raw=ctx.getImageData(0,0,W,H),pixels=raw.data
     for(let j=0;j<pixels.length;j+=4){
        const q=(rnd()+rnd()-.98)*26
        pixels[j]+=q;pixels[j+1]+=q;pixels[j+2]+=q
     }
     ctx.putImageData(raw,0,0)
     function shade(x,z,dx,dz,opacity,angle=0){
        ctx.save();ctx.translate(512+x*25.6,104+z*26);ctx.rotate(-angle);ctx.scale(dx*25.6,dz*26)
        const g=ctx.createRadialGradient(0,0,0,0,0,1)
        g.addColorStop(0,'#120b06');g.addColorStop(.6,'#110b0778');g.addColorStop(1,'#17090300')
        ctx.globalAlpha=opacity;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
     }
     for(let s of both)shade(0,s*2.89,29,.719,.462)
     shade(-4.09,.17,3.88,2.124,.62,.251)
     shade(4.622,-.375,2.33,.617,.78,-.122)
     shade(3.145,-.122,.845,.933,.48)
     shade(11.795,.95,1.678,1.565,.62)
     for(let x of [-14.92,-11.78])shade(x,-.391,1.881,1.433,.69)
     for(let x of [-3.16,9.284])shade(x,-2.317,3.912,.947,.719)
     shade(0,.83,1.531,1.529,.7)
     if(window.MadisonRun?.visitors)for(const [u,v,a,d] of pack)shade(u,v,d*.923,d*.367,.556,a)
  },true)
  map.anisotropy=4
  m.rubber=new T.MeshStandardMaterial({map,roughness:.914,side:T.DoubleSide})
  m.rubber.name='Wall Street · crumb rubber'
}
function penDeck(k,m,f,foot){
   const {box:B}=k,{rod,near,far,surface}=f
   const red=0x8e5d66,bar=0xacaeab,grey=0x6b6e70
   function pos(u,v,d=.074){const x=penX+u,z=penZ+v+u*.006;return [x,foot(x,z)+d,z]}
   const mid=pos(0,0)
   const pets=near?pack.map(([x,z,a,d])=>[penX+x,penZ+z,a,d]):[]
   function panel(a,b,open=false){
      const [x,y,z]=a,[u,h,w]=b,d=hypot(u-x,w-z)
      if(d<.01)return
      const [x0,y0,z0]=mid
      const uv=[mid,a,b,mid].flatMap(([x,,z])=>[.5+(x-penX)/40,.5-(z-penZ)/8])
      surface([mid,a,b,mid],red,near?m.rubber:m.flat,uv)
      // Interpolate paw contacts over the same triangle as the visible floor.
      for(const dog of pets)if(dog.length===4){
         const [X,Z]=dog,d=(x-x0)*(w-z0)-(z-z0)*(u-x0)
         const left=((X-x0)*(w-z0)-(Z-z0)*(u-x0))/d,right=((x-x0)*(Z-z0)-(z-z0)*(X-x0))/d
         if(left>=0&&right>=0&&left+right<=1)dog.push(y0+left*(y-y0)+right*(h-y0))
      }
      surface([a,b,[u,h-.245,w],[x,y-.245,z]],grey)
      if(far)return
      const H=1.311
      B(x,y+.628,z,.065,H+.076,.067,grey)
      if(open)return
      rod(x,y+H,z,u,h+H,w,.028,bar)
      B((x+u)*.5,(y+h)*.5+.118,(z+w)*.5,d,.192,.033,bar,-atan2(w-z,u-x))
      if(!near){
         surface([[x,y+.17,z],[u,h+.17,w],[u,h+H,w],[x,y+H,z]],bar)
         return
      }
      const n=Math.ceil(d/.089)
      for(let j=0;j<n;j++){
         const t=(j+.5)/n
         B(x+(u-x)*t,y+(h-y)*t+.742,z+(w-z)*t,.063,1.174,.049,0xe5e5df,-atan2(w-z,u-x))
      }
      rod(x,y+.252,z,u,h+.252,w,.017,silver)
      rod(x,y+1.156,z,u,h+1.156,w,.017,silver)
   }
   for(const s of both){
      const gate=s>0?5.422:-10.328
      for(const [a,b] of [[-penL,gate-1.177],[gate+1.177,penL]]){
         const n=Math.ceil((b-a)/1.688)
         for(let i=0;i<n;i++)panel(pos(a+(b-a)*i/n,s*penR),pos(a+(b-a)*(i+1)/n,s*penR))
      }
      panel(pos(gate-1.177,s*penR),pos(gate+1.177,s*penR),true)
      const end=a=>pos(s*(penL+penR*cos(a)),penR*sin(a))
      for(let j=-6;j<6;j++)panel(end(j*pi/12),end((j+1)*pi/12))
      if(!near)continue
      for(const t of both){
         const [x,y,z]=pos(gate+t*1.177,s*penR)
         B(x,y+.612,z,.137,1.487,.151,ash)
         B(x,y+1.372,z,.155,.082,.182,steel)
         B(x,y+.974,z,.211,.053,.134,dark)
      }
   }
   if(!near)return
   if(pets.every(d=>d.length===5))window.MadisonRun?.visitors?.(k,m,A,pets)
   // Short rails on top of the concrete ledges, including the bronze.
   for(const u of [-3.16,9.284]){
      const [x,y,z]=pos(u,-2.317)
      B(x,y+.186,z,4.492,.482,.673,0x515556)
      B(x,y+.423,z,4.507,.036,.692,ash)
      for(const s of both)B(x+s*2.226,y+.282,z,.038,.303,.724,iron)
   }
}
function penBronze(k,m,f,foot){
   if(!f.near)return
   const {sphere:S,rod:R,box:B}=k,{rod}=f
   const x=penX+9.284,z=penZ-2.261,stone=0x404137,glint=0x665e4c
   k.group(x,foot(x,z)+.516,z,.648,()=>{
      S(0,.454,0,.238,.413,.266,stone)
      S(0,.274,-.087,.286,.288,.286,stone)
      S(0,.803,.109,.227,.225,.213,0x47473b)
      S(0,.766,.255,.154,.119,.164,0x49483d)
      S(0,.791,.405,.054,.046,.048,black)
      for(let s of both){
         S(.166*s,.913,.09,.074,.116,.049,glint)
         S(.139*s,.857,.259,.033,.038,.037,black)
         S(.187*s,.241,.081,.15,.177,.173,stone)
         S(.181*s,.075,.218,.106,.068,.227,glint)
         R(.177*s,.586,.096,.069*s,.479,.311,.076,stone,8)
         S(.087*s,.489,.281,.073,.078,.095,glint)
      }
      S(0,.557,.332,.094,.127,.087,walnut)
      let i=0
      for(const [u,h,d,r] of [[0,.238,-.303,.159],[0,.332,-.454,.166],[-.044,.523,-.569,.191],[-.074,.71,-.608,.191],[-.069,.883,-.601,.194],[-.038,.995,-.493,.178],[0,1.042,-.376,.133]]){
        S(u,h,d,r,r*1.14,r,i++%2?0x474639:stone)
      }
   })
   // Bark ridges and irregular sawn ends make the play tree and log.
   const log=(a,b,r,seed)=>{
      const rnd=k.rng(seed),v=new k.T.Vector3(...b).sub(new k.T.Vector3(...a)),l=v.length()
      const axis=v.normalize(),u=new k.T.Vector3(0,0,1).cross(axis).normalize(),w=new k.T.Vector3().crossVectors(axis,u)
      R(...a,...b,r,0x775539,13)
      for(let i=0;i<19;i++){
         const t=tau*(i+.3*rnd())/19,d=r*(.94+.069*rnd()),l1=.073*rnd()
         const p=new k.T.Vector3(...a).addScaledVector(u,d*cos(t)).addScaledVector(w,d*sin(t))
         let q=p.clone().addScaledVector(axis,l1*l)
         for(let j=1;j<=3;j++){
            const h=p.clone().addScaledVector(axis,l*(j-.059)/3).addScaledVector(u,.042*(rnd()-.5))
            rod(...q.toArray(),...h.toArray(),r*.084,i%3?0x835e40:0x533622,4)
            q=h
         }
      }
      R(...b,...new k.T.Vector3(...b).addScaledVector(axis,.016).toArray(),r*.866,0xaa7d53,11)
   }
   const px=penX+3.162,pz=penZ-.342
   k.group(px,foot(px,pz)+.074,pz,0,()=>{
      log([0,-.111,0],[.04,2.41,-.014],.31,325)
      log([0,1.477,0],[-.574,2.06,.148],.164,407)
      log([.053,1.862,-.01],[.617,2.32,-.443],.165,608)
      log([.052,1.19,.07],[.397,1.656,.614],.133,628)
      log([.682,.227,-.164],[2.771,.239,.13],.224,643)
      log([1.855,.248,.059],[1.728,.536,.183],.11,721)
   })
}
function penPlay(k,m,f,foot){
  if(!f.near)return
  const {box:B,rod:R,sphere:S}=k,{rod,surface}=f
  const X=penX-4.091,Z=penZ+.081
  // Alternating tiles over the curved climbing mound.
  k.group(X,foot(X,Z)+.073,Z,.251,()=>{
    const point=(i,j)=>{
      const a=i*pi/16,b=j*pi/14
      return [2.612*cos(a),1.212*sin(a)*sin(b)-.053,1.673*sin(a)*cos(b)]
    }
    for(let i=0;i<16;i++)for(let j=0;j<14;j++){
      const p=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)]
      surface(p,j>=7?white:i%2?0x3c4040:white,j>=7?m.slab:m.flat,p.flatMap(([x,y,z])=>[1.802*x,1.797*z]))
    }
  })
  const ax=penX-11.785,az=penZ-.283
  k.group(ax,foot(ax,az)+.074,az,0,()=>{
     const arc=(a,t,z)=>[.921*cos(a),.79*sin(a)+t,z]
     for(let j=0;j<13;j++){
        const a=j*pi/13,b=(j+1)*pi/13
        for(let z of [-.526,.526])surface([arc(a,.289,z),arc(b,.289,z),arc(b,.071,z),arc(a,.071,z)],white)
        for(let h of [.071,.289])surface([arc(a,h,-.526),arc(b,h,-.526),arc(b,h,.526),arc(a,h,.526)],h>.1?white:ash)
     }
     const x=-3.193,z=-.286
     for(let u of both)B(x+u*.58,.391,z,.29,.769,1.726,ink)
     B(x,.787,z,1.781,.184,1.821,ink)
     for(let j=-5;j<=5;j++)B(x+j*.154,.952-.031*abs(j),z,.146,.261,1.771,0x253241)
     for(let j=1;j<6;j++)for(let u of both)B(x+u*.728,.123*j,z,.025,.019,1.722,ash)
  })
  const x=penX+11.795,z=penZ+.96
  k.group(x,foot(x,z)+.066,z,0,()=>{
     R(0,-.048,0,0,.095,0,1.053,0x554748,30)
     R(0,.095,0,0,.103,0,.954,0xd2c6b0,30)
     for(let t of [-.423,0,.423])for(let j=0;j<24;j++){
        const p=i=>[i*.063,.115,t+.081*sin(.466*i+t)]
        const v=(i,q)=>{const [x,y,z]=p(i);return [x,y,z+q]}
        surface([v(j-12,-.091),v(j-11,-.091),v(j-11,.091),v(j-12,.091)],0xece7d9)
     }
     R(-1.51,0,-.95,-1.51,.441,-.95,.072,steel,9)
     S(-1.51,.437,-.95,.193,.182,.191,0x2d763a)
     R(-1.51,.475,-.95,-1.51,.671,-.95,.061,silver,10)
     R(-1.51,.464,-.95,-1.373,.464,-.861,.068,ink,9)
  })
}


// The Look-Out sits over the water between the ferry apron and the
// dog-run gardens. A level edge on each step joins the two aisles.
const quay=p11x+farX,bay=(-406-quay)/12,lookL=quay+2*bay,lookR=quay+10*bay
const lookTop=1.048,lookStart=-112.842,lookStep=1.372,lookEnd=lookStart+5*lookStep
const approach=x=>x>lookL&&x<lookR
function lookoutHeight(x,z,q,h){
    if(z<=lookStart)return h+(lookTop-h)*clamp((z-q)/(lookStart-q))
    return lookTop-min(5,Math.ceil((z-lookStart)/lookStep))*.162
}
function lookout(k,m,f,q,foot){
   const {box:B}=k,{near,far,rail,surface,rod}=f
   const mid=(lookL+lookR)*.5,width=lookR-lookL
   for(let i=0;i<5;i++){
      const z=lookStart+i*lookStep,y=lookTop-.162*(i+1)
      B(mid,y-.242,z+lookStep*.5,width,.408,lookStep+.001,0x635b52)
      B(mid,y-.04,z+lookStep*.5,width,.074,lookStep-.005,0x999087)
      if(far)continue
      const count=8
      for(let j=0;j<count;j++){
         const length=width/count,x=lookL+(j+.5)*length
         B(x,y-.024,z+lookStep*.5,length-.022,.052,lookStep-.021,(i+j)%3?0xaaa297:0x9f998f)
      }
      B(mid,y-.036,z+lookStep-.019,width+.027,.082,.048,0xc2bfb6)
      B(mid,y-.114,z+lookStep-.008,width-.334,.034,.025,dark)
      if(!near)continue
      for(const d of [-.443,0,.443])for(const t of both){
         const x=mid+width*d
         B(x,y+.005,z+lookStep-.16+t*.031,1.573,.011,.027,0x625a55)
      }
   }
   B(mid,-.292,lookEnd-.277,width+.11,.918,.548,0x57463b)
   for(let x of [lookL,lookR]){
      const z=q(x),y=foot(x,z)
      rail(x,y,z,x,lookTop,lookStart,plank,1.069,false)
      rail(x,lookTop,lookStart,x,lookTop-.81,lookEnd,plank,1.078,x===lookR)
      B(x,.244,lookStart-.442,.196,1.538,.916,ash)
      if(!near)continue
      for(let j=0;j<5;j++)B(x,lookTop-.162*(j+1)-.039,lookStart+(j+.5)*lookStep,.186,.199,lookStep-.008,dark)
   }
   rail(lookL,.238,lookEnd,lookR,.238,lookEnd,steel,.967,false)
   if(far)return
   const segments=[[-12.776,4.017],[-6.526,5.446],[4.863,5.271],[11.152,4.841]]
   for(let j=0;j<segments.length;j++){
      const [u,length]=segments[j],x=mid+u,z=lookStart+.129+lookStep*(j%2?2:1),h=lookTop-(j%2?.486:.324)
      B(x,h+.124,z+.291,length,.284,.718,0x5c6161)
      B(x,h+.268,z+.291,length+.046,.045,.739,ash)
      if(!near)continue
      for(let i=0;i<6;i++)B(x,h+.313,z+i*.116,length,.056,.109,i%3?plank:cedar)
      B(x,h+.149,z+.653,length-.125,.036,.022,m.glow)
   }
   if(near){
     lifeRing(k,m,f,mid+.535,.238,lookEnd,pi)
     for(let i=0;i<8;i++)rod(lookL+(i+.5)*bay,-.692,lookEnd+.131,lookL+(i+.5)*bay,.249,lookEnd+.131,.156,0x473729,8)
   }
}
function lookoutWall(x,z){
    if(x<lookL+.268||x>lookR-.269||z>lookEnd-.321)return true
    const u=x-(lookL+lookR)*.5
    if(z>lookStart+1.234&&z<lookStart+2.38&&(abs(u+12.776)<2.211||abs(u-4.863)<2.829))return true
    return z>lookStart+2.602&&z<lookStart+3.75&&(abs(u+6.526)<2.936||abs(u-11.152)<2.609)
}

function shoreSite(nodes,transition){
 const drive=window.SeaportDrive
 const a=nodes[0][0],b=nodes.at(-1)[0],cx=(a+b)*.5,cz=(nodes[0][1]+nodes.at(-1)[1])*.5-9
 const [lon,lat]=inverse(...spot(cx,cz)),beds=[],cache={}
 const park=a<penX&&b>penX
 const land=x=>{
    const p=drive.axis(x,cache)
    return p.z+min(9.68,p.w-.457)*p.f
 }
 let terrain
 const shore=x=>{
    let i=1
    while(i<nodes.length-1&&nodes[i][0]<x)i++
    const [u,v]=nodes[i-1],[q,h]=nodes[i]
    return v+clamp((x-u)/(q-u))*(h-v)
 }
 const foot=(x,z)=>{
    const y=terrain(X+x*C+z*D,Z-x*D+z*C)+.066
    let d=0,t=0
    if(x< -429){d=max(0,abs(x-p11x)-farX);t=dock}
    else if(x> -209&&x< -146){d=max(0,-174.723+left-x,x+174.723-right);t=H}
    if(!t||d>6.113)return y
    const from=land(x),target=t===dock?enter:apron
    return y+(t-y)*clamp(1-d/6.113)*clamp((z-from)/(target-from))
 }
 const furnished=[],playing=[]
 if(!transition){
   for(const [x,count] of stoolSets)if(x>a&&x<b){
      const length=.944*count+.344,z=shore(x),yaw=-atan2(shore(x+length*.5)-shore(x-length*.5),length)
      furnished.push({x,z,yaw,c:cos(yaw),s:-sin(yaw),length,count})
   }
   for(const [x,d] of gameSets)if(x>a&&x<b){
      const p=drive.axis(x),z=p.z+d*p.f
      playing.push({x,z,yaw:-atan2(p.m,1),c:1/p.f,s:p.m/p.f})
   }
 }
 for(const [x,len,wid] of shoreBeds)if(x>a&&x<b){
    const p=drive.axis(x),z=p.z+(min(9.68,p.w-.457)+wid*.582+1.496)*p.f
    beds.push({x,z,len,wid,angle:-atan2(p.m,1),c:1/p.f,s:p.m/p.f})
 }
 const rows=[nodes[0]]
 for(let i=1;i<nodes.length;i++){
    const [x,z]=nodes[i-1],[u,v]=nodes[i],n=Math.ceil(hypot(u-x,v-z)/4.27)
    for(let j=1;j<=n;j++)rows.push([x+(u-x)*j/n,z+(v-z)*j/n])
 }
 function slab(k,m,f){
    const {near,far,rail,surface,rod}=f
    const section=([x,z],t)=>{
       const landward=land(x),v=landward+t*(z-landward)
       return [x,foot(x,v),v]
    }
    for(let i=1;i<rows.length;i++){
       const [x,z]=rows[i-1],[u,v]=rows[i],d=hypot(x-u,z-v),y=foot(x,z),h=foot(u,v)
       const n=far?1:near?4:2
       for(let j=0;j<n;j++){
         const p=[section(rows[i-1],j/n),section(rows[i-1],(j+1)/n),section(rows[i],(j+1)/n),section(rows[i],j/n)]
         const trim=!far&&!transition,offset=trim?p.map(([X,,Z])=>max(.51,(u-x)/d)*(shore(X)-Z)):stone
         surface(p,offset,far?m.flat:trim?m.walk:m.slab,p.flatMap(([x,,z])=>[x,z]))
       }
       if(transition)continue
       surface([[x,-.627,z],[u,-.627,v],[u,h,v],[x,y,z]],0x644e38)
       if(park&&approach((x+u)*.5)){
          const ramp=[[x,y,z],[x,lookTop,lookStart],[u,lookTop,lookStart],[u,h,v]]
          surface(ramp,stone,far?m.flat:m.slab,ramp.flatMap(([a,,b])=>[a,b]))
          continue
       }
       rail(x,y,z,u,h,v,0x956b49,1.078,i===rows.length-1)
       if(!far)rod(x,y+.04,z,u,h+.04,v,.095,0x74736f,5)
       if(near&&i%5===1){
          rod(x,-.517,z+.106,x,y+.089,z+.106,.122,0x4b433a,7)
          if(i%20===6&&b-a>45&&!furnished.some(t=>abs(t.x-x)<t.length*.5+.6))lifeRing(k,m,f,x,y,z,pi-atan2(v-z,u-x))
       }
    }
 }
 function bed(k,m,f,item,j){
    const {x,z,len,wid,angle,c,s}=item
    const {box:B}=k,{near,far}=f,y=foot(x,z),top=y+.608
    k.group(x,0,z,angle,()=>{
       B(0,top-.421,0,len,.812,wid,0x534e46)
       B(0,top-.036,0,len-.221,.096,wid-.218,0x5c4d31)
       for(const q of both){
          B(q*(len*.5-.084),top-.07,0,.173,.146,wid,ash)
          B(0,top-.064,q*(wid*.5-.078),len-.173,.163,.157,ash)
       }
       if(far)return
       stoneRim(k,m,f,len,wid,top)
       if(near)B(0,top-.219,-wid*.5-.008,len-.298,.041,.031,m.glow)
       const trees=[]
       for(let i=0;i<len/7.41;i++)trees.push([(i-(Math.ceil(len/7.41)-1)*.5)*5.43,top,0,5.626+.92*cos(i+x),2.17+.426*sin(x*.04),.149,1,x*1.86+i])
       if(near&&k.world?.motion?.t?.planted)k.world.motion.t.planted(trees,{name:'East River'})
       else for(const [a,y,v,h,r] of trees){
          f.rod(a,y,v,a,y+h*.72,v,.096,0x4b3826)
          k.sphere(a,y+h*.727,v,r,h*.317,r,0x64774a)
       }
       if(!near)return
       for(let i=0;i<len*1.94;i++){
          const u=-len*.5+.441+i*.492
          tuft(k,u,top,(i%3-1)*wid*.271,.663+.323*sin(i*53+x),6102+j*103+i)
       }
    })
 }
 return {bins:[],label:'East River Waterfront Esplanade',lon,lat,north:-40.12,
   w:b-a+6,depth:abs(nodes[0][1]-nodes.at(-1)[1])+39,h:10,
   absoluteY:true,phased:true,phaseMid:true,phaseFar:true,nearRange:204,midRange:486,
   init(k){terrain=k.height},
   walk(x,z,eye){
     x+=cx;z+=cz
     if(park&&approach(x)&&z>=shore(x)&&z<=lookEnd)return lookoutHeight(x,z,shore(x),foot(x,shore(x)))
     if(x<a||x>=b||z<land(x)||z>shore(x))return
     // Respect the two remaining small surveyed pavilions.
     if(cloth(x,z,[-275.43,-121.05,-260.31,-114.58])||cloth(x,z,[-160.54,-116.45,-144.22,-109.74]))return
     return foot(x,z)
   },
   block(x,z,eye){
      x+=cx;z+=cz
      if(park&&eye<7&&abs(x-penX)<19.311&&abs(z-penZ)<3.821&&penBlock(x,z))return true
      if(x<a||x>=b||z<land(x)-.2||eye>7)return false
      const q=shore(x)
      if(park&&approach(x)&&z>q-.334&&z<lookEnd+.383)return lookoutWall(x,z)
      if(!transition&&abs(z-q)<.294)return true
      if(z>q+1)return false
      if(cloth(x,z,[-275.43,-121.05,-260.31,-114.58])||cloth(x,z,[-160.54,-116.45,-144.22,-109.74]))return true
      for(const t of furnished){
         const u=(x-t.x)*t.c+(z-t.z)*t.s,v=(z-t.z)*t.c-(x-t.x)*t.s
         if(abs(u)<t.length*.5+.081&&v> -1.437&&v<.24)return true
      }
      for(const t of playing){
         const u=(x-t.x)*t.c+(z-t.z)*t.s,v=(z-t.z)*t.c-(x-t.x)*t.s
         if(abs(u)<1.257&&abs(v)<.643)return true
      }
      for(const t of beds){
         const u=(x-t.x)*t.c+(z-t.z)*t.s,v=(z-t.z)*t.c-(x-t.x)*t.s
         if(abs(u)<t.len*.5+.18&&v> -t.wid*.5-.19&&v<t.wid*.5+.864)return true
      }
      return false
   },
   build(k,q,lod=0){
      k.group(X,0,Z,A,()=>{
         const m=finishes(k,lod),f=tools(k,m,lod)
         f.step(function riverside(){slab(k,m,f)})
         if(park)f.step(function amphitheater(){lookout(k,m,f,shore,foot)})
         if(!f.far){
           for(let t of furnished)f.step(function barSeats(){quayside(k,m,f,t,foot)})
           for(let t of playing)f.step(function games(){chess(k,m,f,t,foot)})
           if(park)f.step(function rubber(){if(f.near)penPaint(k,m)},function petPark(){penDeck(k,m,f,foot)},function petArt(){penBronze(k,m,f,foot)},function petPlay(){penPlay(k,m,f,foot)})
         }
         for(let [j,t] of beds.entries())f.step(function landscape(){bed(k,m,f,t,j)})
      })
   }
 }
}
if(window.SeaportDrive)for(const [name,points,transition] of shorelines)registry[name]=shoreSite(points,transition)
window.Downtown?.bindPiers?.()
})()
