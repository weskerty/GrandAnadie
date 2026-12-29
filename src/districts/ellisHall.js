// Ellis Island National Museum of Immigration.
// See research/ellisHall.md. +X is east, +Z faces the arriving ferry.
// The three public floors share the origin of the existing central facade.
;(()=>{
'use strict'
const {PI:pi,abs,cos,sin,atan2,hypot,min,max,sqrt,acos,asin,floor,ceil}=Math
const both=[-1,1],tau=pi*2
const dx=1.76,dz=1.18,bag=.087,registry=5.491,balcony=10.893
const W=27.956,D=17.492,N=8.618,Z=9.351,pierEndX=22.218
const openX=21.816,openZ=7.411
const liftsX=26.157,liftsZ=-5.612
const stops=[[1,bag,'Baggage Room'],[2,registry,'Registry Room'],[3,balcony,'Balcony']]
const lifts=stops.flatMap(([i,y,label])=>stops.filter(([j])=>i!==j).map(([j,h,title])=>({
   bank:'Ellis Island',building:'Ellis Island',x:dx+liftsX,z:dz+liftsZ,y,r:1.314,
   fromFloor:i,toFloor:j,name:title,duration:1.92+.419*abs(j-i),
   landingLabel:'Ellis Island · '+label,deckLabel:'Ellis Island · '+label,
   to:{x:dx+liftsX,z:dz+liftsZ,y:h,yaw:j===1?-1.913:-1.852,pitch:j===1?-.072:.087,fov:69}
})))
const bays=[-13.36,0,13.36],posts=[-pierEndX,-18.23,-8.817,-4.589,4.589,8.817,18.23,pierEndX]
const piers=posts.flatMap(x=>[[x,Z],[x,-Z]]).concat([[-pierEndX,-3.117],[-pierEndX,3.117]])
const lowerPosts=[-22.25,-16.694,-11.129,-5.565,5.565,11.129,16.694,22.25].flatMap(x=>[-11.356,-3.788,3.788,11.356].map(z=>[x,z]))
const cases=[
   [0,-.136,7.735,4.437],[-13.113,13.293,9.451,1.756],[12.478,13.264,8.246,1.741],
   [-16.429,-12.619,7.337,1.921],[15.352,-12.619,8.456,1.921],
   [0,-13.278,8.461,2.137],[-13.31,-.921,4.764,2.03]
]
const benches=[]
for(let s of both)for(let x of [-13.483,0,13.483])for(let t of both)benches.push([x+1.947*t,s*8.024,3.719,.609])
const lecterns=[[-5.522,8.037],[9.277,6.641],[18.093,-7.62],[-21.211,5.569],[-11.71,-7.628]]
// The east ascent has 36 treads, split by a broad landing.
// A second ascent behind the north balcony transoms leads to the gallery.
const stair=(x,z,w,lo,hi,steps,tread,landing)=>{
  const length=steps*tread+landing,end=x+length
  return {x,z,w,lo,hi,steps,tread,landing,length,end,half:steps*tread/2,rise:(hi-lo)/steps}
}
const east=stair(12.492,0,3.212,bag,registry,36,.279,1.678)
const side=stair(-19.883,-12.573,2.417,registry,balcony,34,.289,1.577)
const west=stair(-39.671,0,6.384,bag,registry,36,.277,1.609)
const wx=-43.763,wz=8.428,cut=16.518,slot=-16.371
const clamp=t=>max(0,min(1,t))
function rise(a,x){
 const u=x-a.x,t=u<=a.half?u:u<=a.half+a.landing?a.half:u-a.landing
 return a.lo+a.rise*max(0,min(a.steps,ceil(t/a.tread)))
}
const within=(x,z,q,r=.226)=>abs(x-q[0])<q[2]*.5+r&&abs(z-q[1])<q[3]*.5+r
const narthex=(x,z)=>x< -W&&x>wx-.624&&abs(z)<wz+.24
function walk(x,z,eye=1.655){
 const v=abs(z)
 if(x< -W){
   if(narthex(x,z))return v<west.w*.5?rise(west,x):bag
   return
 }
 if(x>W||v>D){
    if(abs(x)<.923&&z>D&&z<18.211)return bag
    return
 }
 // Admit entry from either end of a flight without confusing the
 // ceiling above its foot with the stair below.
 if(x>=side.x&&x<=side.end&&abs(z-side.z)<side.w*.5&&eye>registry+.47&&
     (x>slot||eye<balcony+.329))return rise(side,x)
 if(eye>balcony+.341)return balcony
 if(x>=east.x&&x<=east.end&&v<east.w*.5&&(x>cut||eye<registry+.327))return rise(east,x)
 return eye>registry+.327?registry:bag
}
function block(x,z,eye=1.655){
 const u=abs(x),v=abs(z)
 if(u<.842&&z>D-.419&&z<18.238&&eye<registry)return false
 if(x< -W+.365&&v<wz+.242){
    if(eye>balcony+.34||x<wx+.214||v>wz-.24||x> -W-.204&&v<3.491&&eye<registry+.224)return true
    if(x<west.x-.266)return false
    if(v<west.w*.5+.279){
       // Three parallel channels down to the landing.
       return abs(v-west.w/6)<.223||v>west.w*.5-.257
    }
    if(eye>registry+.269||x> -W-.18&&v<3.791)return true
    return false
 }
 if(x< -W+.256||x>W-.281||v>D-.289)return true
 const upper=eye>balcony+.341,main=eye>registry+.327
 const run=abs(z-side.z)
 if(upper){
    if(u<openX+.232&&v<openZ+.232)return true
    if(v>N-.264){
       if(z>0)return true
       if(x<side.end-.13||x> -4.69||z<side.z-side.w*.5+.255||z> -N-.281&&abs(x+6.677)>.859){
          if(x<slot-.268||x>=side.end-.13||run>side.w*.5-.225)return true
       }
    }
 }
 if(main){
    if(x>side.x-.198&&x<side.end+.179&&run<side.w*.5+.212){
       if(abs(run-side.w*.5)<.219)return true
       if(!upper&&x>side.end-.424&&eye<balcony-.328)return true
    }
    if(upper)return false
    for(const [p,q] of piers)if(abs(x-p)<.671&&abs(z-q)<.691)return true
    for(const q of benches)if(within(x,z,q))return true
    for(const [p,q] of lecterns)if(abs(x-p)<.573&&abs(z-q)<.526)return true
    if(x>cut-.236&&x<east.end+.216&&v<east.w*.5+.218){
      if(abs(v-east.w*.5)<.243||x<cut+.224)return true
    }
    return false
 }
 for(const [p,q] of lowerPosts)if(abs(x-p)<.561&&abs(z-q)<.57)return true
 for(const q of cases)if(within(x,z,q))return true
 if(x>east.x-.225&&x<east.end+.251&&v<east.w*.5+.254){
    if(abs(v-east.w*.5)<.229||x>east.end-.337)return true
 }
 if(x< -W+.251&&v<wz)return true
 return false
}


const cream=0xe7ddc9,china=0xf8f6ed,chalk=0xcbb99e,shade=0x7e7266,sienna=0xa85438
const iron=0x353d42,patina=0x47584d,bronze=0x996439,gilt=0xce9c5a,steel=0x848885,silver=0xbec5c4
const lamp=0xffe4b1,black=0x191d1e,plinth=0x863d2a,wood=0x674325,mahogany=0x482b19,ochre=0xaa7747
const radius=N,axis=registry+17.069-radius
const coated=new Set([bronze,gilt,silver,steel,iron,patina])
const lightSource=`
  float saturate01(float v){return clamp(v,0.,1.);}
  float hz(float v,float span){return v-span*floor(v/span+.5);}
  float rect(vec2 p,vec2 w,float s){
     vec2 d=abs(p)-w;
     return 1.-smoothstep(-s,s,max(d.x,d.y));
  }
  float fixture(vec3 d){return 1./(.43+dot(d,d));}
  vec3 bounce(vec3 p,vec3 n){
     vec2 a=abs(p.xz);
     float tall=smoothstep(4.1,6.7,p.y);
     float up=smoothstep(10.6,14.2,p.y);
     float high=smoothstep(16.8,22.71,p.y);
     float side=max(0.,(mix(17.49,8.62,up)-a.y));
     float end=max(0.,27.96-a.x);
     float wall=min(side,end);
     float x=abs(hz(p.x,13.36));
     float window=rect(vec2(x,p.x),vec2(4.15,17.8),1.492);
     float pane=window*(.216+.784*(1.-smoothstep(.04,9.46,side)));
     float daylight=.232+pane*.757+.279*(1.-smoothstep(.4,9.3,end))*tall;
     float cosine=.754+.277*n.y+.188*abs(n.z)+.167*max(n.x,0.);
     float y=abs(p.y-5.491);
     float floorShade=.467+.533*smoothstep(-.023,.425,min(y,min(abs(p.y-.087),abs(p.y-10.893))));
     float stall=1.-smoothstep(-.06,1.167,wall);
     float occlusion=floorShade*(1.-.32*stall)*(.737+.263*smoothstep(.052,1.446,abs(p.y-10.442)));
     vec3 amber=vec3(1.049,.738,.443),ice=vec3(.772,.88,1.);
     vec3 base=mix(vec3(.447,.385,.315),vec3(.377,.334,.283),tall);
     base+=ice*daylight*(.52+.62*tall);
     float ceiling=1.-smoothstep(.67,3.44,abs(p.y-15.83));
     float rose=1.-smoothstep(.36,4.82,abs(a.y-8.28));
     float down=fixture(vec3(hz(p.x,5.565),p.y-3.65,hz(p.z,7.576)));
     float gallery=fixture(vec3(x,p.y-9.,a.y-13.22));
     float crown=fixture(vec3(x,p.y-17.036,p.z));
     float bracket=fixture(vec3(6.68-x,p.y-13.128,a.y-8.42));
     float bulbs=rose*(1.-smoothstep(.042,1.117,abs(p.y-10.651)));
     base+=amber*mix(1.775*down+fixture(vec3((p.x-1.267)*.31,p.y-2.541,p.z-14.819)),1.35*gallery+1.7*bracket+3.6*crown+.589*bulbs,tall);
     base+=amber*(.046+.23*ceiling*rose+.113*up);
     return base*cosine*occlusion*(1.-.27*high);
  }
  float pattern(vec2 p){
     vec2 v=fract(p*vec2(17.197,14.937));
     v+=dot(v,v.yx+27.743);
     return fract(v.x*v.y);
  }
`
function roomKit(k){
 const {T}=k,m=k.shared.ellisInside??={},world=k.frame().clone(),inverse=world.clone().invert()
 const G=k.group,I=new T.Matrix4(),up=new T.Vector3(0,1,0),v=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion(),angles=new T.Euler()
 function program(name,text,uniforms={},vc=false){
    const material=new T.ShaderMaterial({
       name:'Ellis · '+name,side:T.DoubleSide,vertexColors:vc,
       uniforms:{room:{value:inverse},...uniforms},
       vertexShader:`
         uniform mat4 room;
         varying vec3 P,N,V,C;
         varying vec2 U;
         #include <common>
         #include <logdepthbuf_pars_vertex>
         void main(){
            P=(room*vec4(position,1.)).xyz;
            V=(room*vec4(cameraPosition,1.)).xyz-P;
            N=mat3(room)*normal;
            U=uv;
            #ifdef USE_COLOR
              C=color;
            #else
              C=vec3(1.);
            #endif
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            #include <logdepthbuf_vertex>
         }`,
       fragmentShader:`
         varying vec3 P,N,V,C;
         varying vec2 U;
         #include <common>
         #include <logdepthbuf_pars_fragment>
       `+lightSource+text+`
         void main(){
            #include <logdepthbuf_fragment>
            gl_FragColor=vec4(max(vec3(0.),paint()),1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
         }`
    })
    material.userData.noShadow=true
    return material
 }
 if(!m.trim)m.trim=program('bronze, ceramic and wood',`
   vec3 paint(){
      vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
      float emit=step(1.5,C.b),metal=step(1.5,C.r),grain=step(1.5,C.g);
      vec3 color=C-2.*vec3(metal,grain,emit);
      float env=pow(abs(r.z),8.)+.332*pow(abs(r.x),13.);
      float sheen=.375+.331*cos(11.*r.x+7.*r.z+3.*r.y)+.18*sin(6.*r.z+5.81*r.y);
      float fres=1.-abs(dot(n,v));
      float beam=pow(max(0.,dot(r,normalize(vec3(.45,.33,-.58)))),14.);
      vec3 sky=vec3(.793,.88,1.)*env*(.37+.49*sheen);
      sky+=vec3(.729,.374,.161)*(.33+.31*sheen)*smoothstep(-.97,.24,r.y)+beam*.541;
      vec3 light=bounce(P,n);
      float along=abs(n.y)>.8?P.z:P.y;
      float pore=.052*sin(461.*along+4.716*sin(P.x*4.53+P.z*4.11))+ .068*cos(91.*along+sin(P.x*6.234));
      float near=1.-smoothstep(.002,.047,fwidth(along));
      color*=1.+grain*pore*near;
      vec3 matte=light*color*(.882-.356*metal);
      vec3 polish=mix(vec3(.011,.012,.013),sqrt(color+.022)*.527,metal);
      vec3 finish=matte+sky*polish+fres*fres*vec3(.032,.027,.025)*(.46+metal);
      return mix(finish,vec3(2.842,1.522,.593)*(.893+.268*n.y),emit);
   }`,{},true)
 const cache=new Map(),tone=new T.Color()
 function tint(g,c){
    const n=g.attributes.position.count,a=new Float32Array(n*3)
    tone.set(c)
    if(coated.has(c))tone.r+=2
    if(c===lamp)tone.b+=2
    if(c===wood||c===mahogany||c===ochre)tone.g+=2
    for(let i=0;i<n;i++)tone.toArray(a,3*i)
    g.setAttribute('color',new T.BufferAttribute(a,3));return g
 }
 function shape(c,j=0){
    const key=c+(j+1)*16777216
    if(!cache.has(key)){
       const g=j<0?new T.SphereGeometry(1,9,7):j?new T.CylinderGeometry(1,1,1,j):new T.BoxGeometry()
       cache.set(key,tint(g,c))
    }
    return cache.get(key)
 }
 function pose(x,y,z,w,h,d,a=0,b=0,t=0){return I.compose(v.set(x,y,z),q.setFromEuler(angles.set(b,a,t,'YXZ')),s.set(w,h,d))}
 function B(x,y,z,w,h,d,c,a=0,b=0,t=0){
    if(c?.isMaterial){k.box(x,y,z,w,h,d,c,a,b,t);return}
    k.add(shape(c),m.trim,pose(x,y,z,w,h,d,a,b,t))
 }
 function R(x,y,z,u,h,t,r,c,n=6){
    const len=v.set(u-x,h-y,t-z).length()
    if(len<.00001)return
    q.setFromUnitVectors(up,v.normalize())
    k.add(shape(c,n),m.trim,I.compose(v.set((u+x)*.5,(h+y)*.5,(t+z)*.5),q,s.set(r,len,r)))
 }
 function S(x,y,z,w,h,d,c){k.add(shape(c,-1),m.trim,pose(x,y,z,w,h,d))}
 function turned(x,y,z,path,c,n=14){
    const g=new T.LatheGeometry(path.map(([h,r])=>new T.Vector2(r,h)),n)
    k.add(tint(g,c),m.trim,I.makeTranslation(x,y,z))
 }
 const face=new T.PlaneGeometry(),uv=face.attributes.uv
 function P(x,y,z,w,h,mat,a=0,b=0,u=0,v=0,X=1,Y=1){
    uv.setXY(0,u,Y);uv.setXY(1,X,Y);uv.setXY(2,u,v);uv.setXY(3,X,v)
    k.add(face,mat,pose(x,y,z,w,h,1,a,b))
 }
 function plane(p,uv,idx,mat,normals){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx)
    if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    else g.computeVertexNormals()
    k.add(g,mat?.isMaterial?mat:m.trim,undefined)
 }
 function deck(x,z,u,t,y,mat){P((x+u)*.5,y,(z+t)*.5,u-x,t-z,mat,0,-pi/2,x,-t,u,-z)}
 function phase(...steps){if(k.phases)k.phases(...steps);else for(const fn of steps)fn()}
 return {k,T,m,G,B,R,S,P,deck,turned,tint,plane,program,phase,world}
}


function quarryMaps(L){
 const {k,m,T}=L
 if(m.tile)return
 const rnd=k.rng(1818)
 // Pigment in red, two low-frequency glaze slopes in green and blue.
 // A common herringbone layout underlies both ceramic finishes.
 const tile=k.tex(512,512,g=>{
    g.fillStyle='rgb(26,128,128)';g.fillRect(0,0,512,512)
    const pitch=32
    for(let y=-1;y<16;y++)for(let x=-1;x<16;x++){
       const p=(x-y+20)%4
       if(p!==0&&p!==3)continue
       const u=x*pitch+.34,v=y*pitch+.34,w=(p===0?2:1)*pitch-.65,h=(p===0?1:2)*pitch-.65
       const a=101+(rnd()+rnd())*42,b=77+rnd()*102,c=77+rnd()*102
       const shade=(r,s,t)=>'rgb('+r+','+s+','+t+')'
       const grad=g.createLinearGradient(u,v,u+w,v+h)
       grad.addColorStop(0,shade(a+12,b+8,c+21));grad.addColorStop(.61,shade(a,b,c));grad.addColorStop(1,shade(a-11,b-22,c-14))
       g.fillStyle=grad;g.fillRect(u,v,w,h)
       g.fillStyle=shade(a*.84,54,c);g.fillRect(u,v,.64,h)
       g.fillStyle=shade(a*1.058,b,213);g.fillRect(u,v,w,.62)
       for(let t=0;t<11;t++){
          g.fillStyle=shade(a+26*rnd()-14,b+17*rnd()-9,c)
          g.fillRect(u+rnd()*(w-4),v+rnd()*(h-3),1.2+rnd()*3,.45+rnd())
       }
    }
 },true)
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.colorSpace=T.NoColorSpace;tile.anisotropy=8
 m.tile=tile
}
function stoneMaps(L){
 const {k,T,m}=L
 if(m.dust)return
 const r=k.rng(1900),dust=k.tex(256,256,(g,w,h)=>{
    const data=g.createImageData(w,h),p=data.data
    for(let j=0;j<p.length;j+=4){
       p[j]=(r()+r())*127.5;p[j+1]=r()*255;p[j+2]=r()*255;p[j+3]=255
    }
    g.putImageData(data,0,0)
 },true)
 dust.wrapS=dust.wrapT=T.RepeatWrapping;dust.colorSpace=T.NoColorSpace
 m.dust=dust
}
function finishes(L){
 const {m,program}=L
 if(m.dado)return
 const tiles={quarry:{value:m.tile},dust:{value:m.dust}}
 m.vault=program('1918 Guastavino tile',`
   uniform sampler2D quarry,dust;
   vec3 paint(){
      vec2 c=mat2(.7071,.7071,-.7071,.7071)*U;
      vec3 sampleTile=texture2D(quarry,c/2.221).rgb;
      float grit=texture2D(dust,U/1.117).r-.5;
      float stripe=1.-smoothstep(.147,.256,abs(abs(hz(P.x,13.36))-4.958));
      stripe*=step(abs(P.x),19.);
      vec2 d=abs(fract(U*vec2(4.,4.))-.5);
      float line=smoothstep(.419,.495,max(d.x,d.y));
      float edge=abs(abs(hz(P.x,13.36))-4.966);
      float mortar=1.-smoothstep(.223,.308,edge);
      float exposure=mix(sampleTile.r,.51-.25*line,stripe);
      exposure*=1.-.223*max(.0,mortar-stripe);
      vec3 tile=mix(vec3(.044,.032,.025),vec3(.711,.653,.566),exposure);
      vec3 v=normalize(V),n=normalize(N);
      vec3 r=reflect(-v,n+vec3(sampleTile.g-.5,grit,sampleTile.b-.5)*.103);
      float top=1.-smoothstep(14.,21.74,P.y);
      float end=smoothstep(21.67,27.74,abs(P.x));
      float flank=smoothstep(6.277,8.65,abs(P.z));
      float cross=1.-smoothstep(2.282,6.144,abs(hz(P.x,13.36)));
      vec3 light=mix(vec3(.323,.286,.269),vec3(1.55,1.41,1.248),top*flank*cross);
      light+=vec3(.131,.117,.099)*(1.-end);
      light*=1.+.216*grit+.13*cos(P.x*.529);
      float shine=pow(max(.0,r.y),14.)+.6*pow(abs(r.z),14.)+.46*pow(abs(r.x),27.);
      return tile*light+vec3(.027,.021,.014)*shine;
   }`,tiles)
 m.dado=program('glazed wall tiles and Caen-stone stucco',`
   uniform sampler2D dust;
   vec3 paint(){
      vec3 n=normalize(N),v=normalize(V);
      vec2 uv=vec2(abs(n.z)>.5?P.x:P.z,P.y);
      float h=P.y>=10.6?P.y-10.893:P.y-5.491;
      float stucco=smoothstep(1.643,1.655,h);
      vec2 pitch=mix(vec2(.155,.077),vec2(1.253,.544),stucco);
      vec2 p=uv/pitch;
      p.x+=floor(p.y)*.5;
      vec2 seam=(.5-abs(fract(p)-.5))*pitch;
      float fade=1.-smoothstep(.014,.132,length(fwidth(uv)));
      float line=1.-smoothstep(.00071,.00221+clamp(length(fwidth(uv)),.0001,.017),min(seam.x,seam.y));
      vec2 shift=texture2D(dust,uv/1.481).rg-.5;
      float random=(pattern(floor(p))-.5)*fade;
      vec3 ceramic=vec3(.786,.781,.723)*(.93-.249*line*fade+.093*random);
      vec3 stone=vec3(.521,.407,.304)*(.92+.087*random+.21*shift.x+.11*shift.y+.694*line*fade);
      vec3 color=mix(ceramic,stone,stucco);
      vec3 r=reflect(-v,n+.039*vec3(shift.x,random,shift.y));
      float glint=pow(abs(r.z),21.)+.663*pow(abs(r.x),21.)+.228*pow(1.-abs(dot(n,v)),4.);
      return color*bounce(P,n)+vec3(.082,.095,.102)*glint*(1.-.84*stucco);
   }`,tiles)
 m.flags=program('wool bunting',`
   vec3 paint(){
      float red=step(.5,fract(U.x*6.5+.5));
      vec3 color=mix(vec3(.86,.811,.727),vec3(.482,.037,.027),red);
      if(U.x<7./13.&&U.y>.604){
         vec2 grid=vec2(U.x*13./7.*9.,(U.y-.604)*11./.396);
         vec2 row=floor(grid);
         vec2 a=fract(grid)-.5;
         float angle=atan(a.x,a.y);
         float radius=.164+.098*cos(angle*5.);
         float star=(1.-smoothstep(radius-.028,radius+.019,length(a)))*(1.-mod(row.x+row.y,2.));
         color=mix(vec3(.018,.038,.099),vec3(.884,.863,.78),star);
      }
      vec3 n=normalize(N);
      float wave=.884+.119*sin(24.*U.x+U.y*1.4);
      return color*(.59+.34*abs(n.z)+.21*n.y)*wave;
   }`)
 m.hex=program('1908 hexagonal gallery paving',`
   uniform sampler2D dust;
   vec3 paint(){
      vec2 pitch=vec2(.164,.09469);
      vec2 a=mod(P.xz+pitch*.5,pitch)-.5*pitch,b=mod(P.xz,pitch)-.5*pitch;
      vec2 c=abs(dot(a,a)<dot(b,b)?a:b);
      float d=max(c.y,dot(c,vec2(.866025,.5)));
      float px=length(fwidth(P.xz));
      float line=smoothstep(.043,.048,d)*(1.-smoothstep(.007,.112,px));
      float r=texture2D(dust,P.xz/1.134).r;
      float edge=min(abs(abs(P.z)-7.43),abs(abs(P.x)-21.798));
      vec3 ceramic=vec3(.661,.621,.555)*(.908+.146*r-.354*line);
      return ceramic*bounce(P,vec3(0.,1.,0.))*(.81+.19*smoothstep(.01,.281,edge));
   }`,tiles)
 m.entry=program('baggage room terrazzo',`
   uniform sampler2D dust;
   vec3 paint(){
      vec2 d=abs(fract(P.xz/.789)-.5);
      float px=min(.121,length(fwidth(P.xz)));
      float joint=1.-smoothstep(.001,.0018+px,min(d.x,d.y));
      vec3 r=texture2D(dust,P.xz/1.745).rgb;
      float grain=.94+.233*(r.r-.5)+.096*(r.g-.5);
      float tonal=.045*sin(P.x*.873+P.z*.388);
      vec3 color=vec3(.276,.239,.211)*(grain+tonal-.312*joint);
      vec3 light=bounce(P+vec3(0.,.83,0.),vec3(0.,1.,0.));
      float shadow=rect(P.xz+vec2(0.,.14),vec2(4.284,2.67),.759);
      float col=length(vec2(hz(P.x,5.565),hz(P.z-3.788,7.576)));
      float ao=1.-.468*shadow-.36*(1.-smoothstep(.241,1.169,col))*step(2.,abs(P.x));
      vec3 v=normalize(V);
      float gloss=pow(1.-max(0.,v.y),2.24);
      vec2 travel=-v.xz/max(.016,abs(v.z));
      vec2 approach=P.xz+travel*(17.48+sign(v.z)*P.z);
      float window=rect(vec2(hz(approach.x,13.36),approach.x),vec2(4.33,17.44),.731);
      window*=1.-smoothstep(3.24,6.7,(17.48+sign(v.z)*P.z)*v.y/max(.011,abs(v.z)));
      return ao*color*light+vec3(.041,.052,.071)*gloss*window;
   }`,tiles)
}


// Reflect the hall analytically in the quarry-tile glaze. Trace to the
// first wall, then account for piers, balcony lights and suspended flags.
// The visitors use the same live projection as the Oculus floor.
function glazing(L){
 const {m,program}=L
 if(m.clay)return
 m.clay=program('Ludowici floor',`
   uniform sampler2D quarry,dust;
   float pierX(float x){
      vec4 a=abs(abs(x)-vec4(4.589,8.817,18.23,22.218));
      return min(min(a.x,a.y),min(a.z,a.w));
   }
   float key(float a,float sigma){
      return 1.-smoothstep(.369-sigma,.369+sigma,a);
   }
   float arch(vec2 p,float width,float stem,float blur){
      return (1.-smoothstep(width-blur,width+blur,length(vec2(p.x,max(p.y-stem,0.)))))*smoothstep(-blur,blur,p.y);
   }
   float sash(vec2 p,vec2 span,float d){
      vec2 a=abs(fract(p/span)-.5)*span;
      float bar=min(a.x,a.y);
      return .52+.48*smoothstep(.044,.081+d,bar);
   }
   vec3 hallMirror(vec3 p,vec3 v,vec2 wave){
      vec3 r=reflect(-v,normalize(vec3(wave.x,1.,wave.y)));
      vec2 d=r.xz/max(.001,length(r.xz));
      float slope=max(.001,r.y)/max(.001,length(r.xz));
      vec2 inv=1./max(abs(d),vec2(.0003));
      vec2 t=(vec2(27.951,17.492)-p.xz*sign(d))*inv;
      float run=min(t.x,t.y);
      float end=step(t.x,t.y);
      vec2 hit=p.xz+d*run;
      float u=mix(hit.x,hit.y,end);
      float high=run*slope;
      float blur=.029+.0069*run+.132*abs(wave.y);
      float bay=hz(u,13.36);
      vec3 stone=mix(vec3(.189,.132,.083),vec3(.099,.079,.055),smoothstep(1.8,2.6,high));
      float lit=arch(vec2(bay,high-.157),3.964,1.03,blur);
      lit*=rect(vec2(u,high),vec2(17.61,4.569),blur)*(1.-end);
      float fan=arch(vec2(hit.y,high-8.611),5.208,0.,blur)*end;
      vec3 reflection=stone+vec3(.857,1.035,1.141)*(lit*sash(vec2(bay,high),vec2(.623,.531),blur)+1.24*fan*sash(vec2(u,high),vec2(1.104,.989),blur));
      float light=rect(vec2(hz(u,13.36),high-3.968),vec2(.721,.441),blur);
      reflection+=vec3(1.52,.811,.303)*light*.48;
      // A reflected ray meets the inner balustrade before the wall.
      vec2 frame=(vec2(21.814,7.411)-p.xz*sign(d))*inv;
      float gate=min(frame.x,frame.y);
      vec2 rim=p.xz+d*gate;
      float y=gate*slope;
      float s=mix(rim.x,rim.y,step(frame.x,frame.y));
      float fascia=rect(vec2(y-5.21,s),vec2(.294,22.41),blur)*step(.0,gate);
      float rail=rect(vec2(y-5.97,s),vec2(.517,22.31),blur)*step(.0,gate);
      vec3 band=vec3(.258,.234,.216)+vec3(1.74,.976,.385)*(1.-smoothstep(.043,.198+blur,length(vec2(hz(s,.773),y-5.262))));
      reflection=mix(reflection,band,fascia);
      reflection=mix(reflection,vec3(.06,.048,.039),rail*.524);
      reflection=mix(reflection,vec3(.08,.057,.048),smoothstep(13.,24.,high));
      // The side openings alternate with paired piers.
      vec2 post=(vec2(22.218,9.351)-p.xz*sign(d))*inv;
      float row=post.y;
      float px=pierX(p.x+d.x*row);
      float col=key(px,.046+.011*abs(row))*step(.0,row)*step(row,run)*(1.-smoothstep(4.49,5.04,row*slope));
      float py=abs(abs(p.y-5.491)+row*slope);
      vec3 column=mix(vec3(.351,.324,.29),vec3(.151,.107,.075),smoothstep(1.477,1.78,py));
      column=mix(vec3(.114,.032,.018),column,smoothstep(.101,.25,py));
      reflection=mix(reflection,column,col);
      float cross=abs(p.z+d.y*post.x);
      float gap=min(abs(cross-3.117),abs(cross-9.351));
      float endPost=key(gap,.088+.008*abs(post.x))*step(.0,post.x)*step(post.x,run)*step(d.x,0.)*(1.-smoothstep(4.74,5.11,post.x*slope));
      reflection=mix(reflection,vec3(.234,.197,.173),endPost);
      // Red and ivory stripes between the gallery piers.
      float fp=(4.837-p.z*sign(d.y))*inv.y;
      float fx=p.x+d.x*fp;
      float cloth=rect(vec2(fx+1.131,fp*slope-4.414),vec2(1.062,2.414),blur+.164)*step(.0,fp);
      reflection=mix(reflection,mix(vec3(.229,.041,.039),vec3(.332,.257,.198),.5+.5*sin(29.*fx)),cloth*.548);
      return reflection;
   }
   vec3 paint(){
      vec2 a=abs(P.xz);
      vec2 c=mat2(.70710678,.70710678,-.70710678,.70710678)*P.xz;
      vec3 tile=texture2D(quarry,c/2.284).rgb;
      vec3 dust1=texture2D(dust,P.xz/1.312).rgb-.5;
      vec2 glaze=texture2D(dust,P.xz/48.711).rg-.5;
      float joint=smoothstep(.142,.37,tile.r);
      float grit=.95+.16*dust1.r+.032*dust1.g;
      vec3 terracotta=vec3(.332,.076,.038)*(.262+tile.r*.94)*grit;
      terracotta=mix(vec3(.087,.060,.046),terracotta,joint);
      float bay=abs(hz(P.x,13.36));
      float row=pierX(P.x),side=abs(a.y-9.351);
      float distanceToPier=min(length(vec2(row,side)),length(vec2(P.x+22.218,abs(a.y-3.117))));
      float post=1.-smoothstep(.31,1.51,distanceToPier);
      float bench=(1.-smoothstep(.21,.899,abs(a.y-8.024)))*(1.-smoothstep(3.661,4.41,bay));
      float perimeter=min(27.96-a.x,17.49-a.y);
      float cover=1.-smoothstep(1.24,5.125,abs(a.y-9.72));
      float shade=(1.-.649*post)*(1.-.697*bench)*(1.-.187*cover)*(.537+.463*smoothstep(.091,2.31,perimeter));
      float pane=(1.-smoothstep(1.536,5.43,bay))*(1.-smoothstep(16.72,20.468,a.x));
      vec3 light=vec3(.53,.433,.382)+vec3(.075,.084,.106)*smoothstep(.0,7.411,7.411-a.y);
      light+=vec3(.574,.698,.879)*pane*smoothstep(.0,17.49,a.y);
      light+=vec3(.211,.119,.088)*(1.-smoothstep(.5,6.89,length(vec2(bay,P.z))));
      float beam=rect(vec2(hz(P.x-.463*(P.z+17.49),13.36),P.z+8.421),vec2(3.563,6.024),1.661);
      beam*=1.-smoothstep(15.,20.,abs(P.x-.463*(P.z+17.49)));
      light+=vec3(.347,.309,.251)*beam;
      vec3 v=normalize(V);
      float gloss=(.063+.559*pow(1.-clamp(v.y,0.,1.),3.71))*(.438+.56*joint)*(.943+.17*tile.r);
      vec3 env=hallMirror(P,v,(tile.gb-.5)*.043+glaze*.014+dust1.gb*.013);
      return mix(light*terracotta*shade,env,gloss*.879);
   }`,{quarry:{value:m.tile},dust:{value:m.dust}})
 m.window=program('steel sash and daylight',`
   uniform sampler2D dust;
   vec3 paint(){
      vec2 cell=floor(U*vec2(7.,11.));
      float delta=pattern(cell)*.231;
      vec2 a=U+normalize(V).xz*.019;
      float y=a.y;
      float canopy=.27+.044*sin(a.x*15.931)+.033*sin(a.x*47.841)+.042*sin(a.x*106.061)+.07*sin(P.x*.713);
      vec3 trees=mix(vec3(.321,.389,.172),vec3(.667,.724,.472),pattern(floor(a*129.)));
      vec3 clouds=mix(vec3(1.771,1.766,1.52),vec3(1.417,1.848,2.18),y);
      float coarse=.496*texture2D(dust,U/14.221).r;
      vec3 color=mix(trees,clouds+coarse,smoothstep(canopy-.029,canopy+.078,y));
      if(P.y>12.)color=mix(vec3(1.91,2.03,2.12),clouds,.529);
      return color*(.909+delta);
   }`,{dust:{value:m.dust}})
}


// The main cylinder and each transverse vault meet along the circle
// intersection. Arc-length UVs turn at the groin instead of stretching.
function ceiling(L){
 const {T,plane,m}=L,r=4.574,segments=36
 const profile=[]
 let end=-W
 const fill=x=>{
    const start=end,count=max(1,ceil((x-start)/.92))
    for(let j=0;j<count;j++)profile.push([start+(x-start)*j/count,pi*.5])
 }
 for(const h of bays){
    fill(h-r)
    const a=[],u=[],n=[],indices=[]
    for(let i=0;i<=segments;i++){
       const t=pi*i/segments,x=h-r*cos(t),y=r*sin(t),angle=acos(y/radius),d=radius*sin(angle)
       profile.push([x,angle])
       for(let s of both){
         const j=a.length/3
         a.push(x,axis+y,s*d,x,axis+y,s*(N+.017))
         u.push(r*t,s*d,r*t,s*(N+.017))
         n.push(cos(t),-sin(t),0,cos(t),-sin(t),0)
         if(i)indices.push(j-4,j-3,j,j,j-3,j+1)
       }
    }
    plane(a,u,indices,m.vault,n);end=h+r
 }
 fill(W);profile.push([W,pi*.5])
 const p=[],uv=[],n=[],idx=[],rings=52
 for(let j=0;j<profile.length;j++){
    const [x,a]=profile[j]
    for(let i=0;i<=rings;i++){
       const q=p.length/3,t=(2*i/rings-1)*a
       p.push(x,axis+radius*cos(t),radius*sin(t))
       uv.push(x,radius*t);n.push(0,-cos(t),-sin(t))
       if(i&&j)idx.push(q-rings-2,q-rings-1,q,q-rings-2,q,q-1)
    }
 }
 plane(p,uv,idx,m.vault,n)
}
function ribs(L){
 const {B,R}=L
 for(const center of bays)for(const s of both){
    const x=center+s*4.884
    for(let i=0;i<38;i++){
       const a=-pi*.5+i*pi/38,b=a+pi/38
       const run=r=>[axis+r*cos((a+b)*.5),r*sin((a+b)*.5)]
       const [h,d]=run(radius-.061)
       B(x,h,d,.329,.134,.719,i%3===0?0xb1a68f:0xc4b9a1,0,(a+b)*.5)
       R(x-s*.18,axis+(N-.071)*cos(a),(N-.071)*sin(a),x-s*.18,axis+(N-.071)*cos(b),(N-.071)*sin(b),.034,shade,5)
    }
 }
}
function arched(L,x,y,z,r,stem,number,entry=false,facade=false){
 const {B,R,P,plane,m}=L,spring=y+stem
 const threshold=entry?3.45:0
 const fill=(u,h,v,d)=>{
    P(x+(u+v)*.5,(h+d)*.5,z,v-u,d-h,m.window,0,0,.5+u/(2*r),(h-y)/(stem+r),.5+v/(2*r),(d-y)/(stem+r))
 }
 if(facade){
    const top=registry-.653
    if(entry){
      fill(-r,y,-1.024,top);fill(1.024,y,r,top);fill(-1.024,threshold,1.024,top)
    }else fill(-r,y,r,top)
    for(let j=0;j<=number;j++){
       const u=r*(2*j/number-1),lo=entry&&abs(u)<1.027?threshold:y
       B(x+u,(lo+top)*.5,z+.042,j%2?.067:.098,top-lo,.085,iron)
    }
    for(let i=0;i<7;i++){
       const h=y+(top-y)*i/6
       if(entry&&h<threshold){
          for(let q of both)B(x+q*(r+1.027)*.5,h,z+.067,r-1.027,.054,.089,iron)
       }else B(x,h,z+.069,r*2,.087,.113,iron)
    }
    if(entry)B(x,threshold,z+.142,2.211,.176,.271,bronze)
    return
 }
 if(stem>.01){
    if(entry){
      fill(-r,y,-1.024,spring);fill(1.024,y,r,spring)
      if(spring>threshold)fill(-1.024,threshold,1.024,spring)
    }else fill(-r,y,r,spring)
 }
 const a=[x,spring,z],uv=[.5,stem/(r+stem)],idx=[]
 for(let j=0;j<=32;j++){
    const t=j*pi/32,u=r*cos(t),v=r*sin(t)
    a.push(x+u,spring+v,z);uv.push(.5+u/(2*r),(stem+v)/(r+stem))
    if(j)idx.push(0,j,j+1)
    if(j<32){
       const b=t+pi/32,mid=(t+b)*.5
       B(x+(r+.143)*cos(mid),spring+(r+.143)*sin(mid),z+.079,(r+.25)*pi/32,.256,.227,cream,0,0,mid-pi/2)
       R(x+u,spring+v,z+.062,x+r*cos(b),spring+r*sin(b),z+.062,.089,iron,6)
       if(!facade){
          R(x+(r+.322)*cos(t),spring+(r+.322)*sin(t),z+.075,x+(r+.322)*cos(b),spring+(r+.322)*sin(b),z+.075,.055,chalk,6)
       }
    }
 }
 plane(a,uv,idx,m.window)
 for(let s of both){
    if(stem>.02){
       B(x+s*r,y+stem*.5,z+.041,.146,stem,.148,iron)
       B(x+s*(r+.148),y+stem*.5,z+.064,.182,stem,.196,cream)
    }
    if(entry)B(x+s*1.023,threshold*.5,z+.115,.118,threshold,.246,iron)
 }
 if(!entry)B(x,y,z+.103,r*2+.409,.126,.337,cream)
 if(entry)B(x,threshold,z+.116,2.229,.147,.232,bronze)
 for(let i=1;i<number;i++){
    const u=r*(2*i/number-1),high=spring+sqrt(max(0,r*r-u*u))
    const lo=entry&&abs(u)<1.08?threshold:y
    const w=i%2?.041:.093
    B(x+u,(high+lo)*.5,z+.039,w,high-lo,.105,iron)
    if(i%2===0)B(x+u+.031,(high+lo)*.5,z+.094,.021,high-lo,.024,steel)
 }
 const rows=facade?9:8
 for(let j=0;j<rows;j++){
    const h=y+(stem+r)*j/rows,w=sqrt(max(.0,r*r-max(0,h-spring)**2))
    if(entry&&h<threshold){
       for(let s of both)B(x+s*(w+1.025)*.5,h,z+.067,w-1.025,.041,.09,iron)
       continue
    }
    B(x,h,z+.067,w*2,j%3?.044:.093,.095,iron)
 }
 if(!facade&&stem>.34){
    // The lowest center leaf is opaque, with a glazed transom.
    B(x,y+1.262,z+.139,1.642,2.47,.133,iron)
    B(x,y+1.412,z+.217,1.44,2.014,.048,0x687375)
    for(let i=0;i<4;i++)B(x,y+.386+i*.629,z+.263,1.503,.061,.095,iron)
    B(x,y+1.274,z+.261,.073,2.279,.094,iron)
    for(let s of both)B(x+s*.127,y+1.061,z+.329,.136,.047,.053,gilt)
 }
}
function sideWall(L,s){
 const {G,B,R,P,m}=L
 // Always face local +Z toward the room.
 G(0,0,s*D,s===-1?0:pi,()=>{
    const floor=registry-.081
    B(0,(balcony+floor)*.5,-.142,2*W,balcony-floor,.217,m.dado)
    for(const x of bays)arched(L,x,registry+.174,.019,3.942,.859,12)
    for(const u of [-24.746,-7.195,7.195,24.746]){
       B(u,registry+.543,.161,2.497,.917,.231,0x766f61)
       for(let i=0;i<21;i++)B(u+(i-10)*.107,registry+.551,.309,.062,.894,.144,steel)
       B(u,registry+.997,.184,2.518,.061,.473,shade)
       B(u,registry+.623,.021,2.127,.776,.038,iron)
    }
    B(0,registry+.095,.04,2*W,.181,.118,plinth)
    B(0,registry+1.647,.012,2*W,.073,.096,chalk)
    B(0,balcony-.644,.079,2*W,.27,.253,cream)
    B(0,balcony-.508,.166,2*W,.104,.297,shade)
    const entry=s===1
    if(entry)for(let q of both){
       B(q*(W+1.017)*.5,registry*.5,-.163,W-1.017,registry,.213,cream)
       B(q*1.025,1.802,.097,.146,3.646,.369,iron)
       B(q*1.033,1.811,-.388,.132,3.68,.633,bronze)
       B(q*(W+1.026)*.5,.177,.018,W-1.026,.189,.083,plinth)
    }
    else B(0,registry*.5,-.163,W*2,registry,.213,cream)
    for(const x of bays)arched(L,x,.186,.017,4.246,3.405,14,entry&&x===0,true)
    for(let i of both)B(23.271*i,2.602,.049,9.231,4.948,.16,cream)
 })
}

function balconySide(L,s){
 const {B,R,P,G,m}=L
 G(0,0,s*N,s>0?pi:0,()=>{
   const door=s<0?-6.677:null,wall=(a,b)=>{
      const top=axis+.04,h=top-balcony
      B((a+b)*.5,balcony+h*.5,-.157,b-a,h,.248,m.dado)
      B((a+b)*.5,balcony+.123,.021,b-a,.238,.097,shade)
      B((a+b)*.5,balcony+1.641,.019,b-a,.061,.055,cream)
   }
   if(door!==null){
     wall(-W,door-1.077);wall(door+1.077,W)
     B(door,axis-.244,-.141,2.174,.496,.25,m.dado)
   }else wall(-W,W)
   for(const x of [-20.043,-6.677,6.677,20.043]){
      const blocked=door!==x
      if(blocked){
         B(x,balcony+1.207,.054,1.091,2.417,.11,cream)
         B(x,balcony+1.51,.117,.813,.911,.075,iron)
         B(x,balcony+1.511,.168,.652,.79,.047,0x53605e)
         B(x+.34,balcony+1.036,.212,.176,.042,.082,bronze)
      }
      for(let side of both)B(x+side*(blocked?.566:1.056),balcony+1.442,.082,.103,2.886,.132,china)
      B(x,balcony+2.467,.082,blocked?1.197:2.191,.135,.131,china)
      B(x,balcony+2.684,.059,blocked?1.084:2.007,.342,.111,iron)
      for(let u of [-1,0,1])B(x+u*(blocked?.394:.75),balcony+2.683,.16,.037,.373,.048,cream)
   }
   for(const x of bays){
      for(let i=-3;i<=3;i++){
          const u=x+i*1.067
          B(u,balcony+1.892,.063,1.048,.689,.13,cream)
          B(u,balcony+1.89,.139,.91,.521,.04,0x374346)
          B(u,balcony+1.891,.167,.044,.496,.053,steel)
          B(u+.223,balcony+1.891,.169,.031,.496,.051,steel)
      }
      arched(L,x,axis,.022,4.553,0,11)
   }
   for(const [y,h,d] of [[-.241,.113,.228],[-.147,.091,.311],[-.055,.106,.407]])B(0,axis+y,d*.5-.051,2*W,h,d,chalk)
   B(0,axis-.309,.082,2*W,.034,.183,shade)
   for(const x of [-18.53,-8.231,8.231,18.53]){
      B(x,balcony+1.812,.112,.193,.349,.114,bronze)
      for(let t of both){
        R(x,balcony+1.821,.113,x+.166*t,balcony+1.967,.289,.029,gilt,7)
        R(x+t*.168,balcony+1.928,.284,x+t*.168,balcony+2.017,.284,.091,bronze,7)
        L.S(x+.168*t,balcony+2.097,.289,.12,.133,.113,lamp)
      }
   }
 })
}
function elevator(L,y){
 const {B,P,G,m}=L
 G(W-.041,y,liftsZ,-pi*.5,()=>{
    B(0,1.271,.08,2.574,2.558,.151,shade)
    B(0,1.188,.167,1.812,2.386,.116,black)
    for(const s of both){
       B(s*.438,1.156,.235,.854,2.283,.093,steel)
       B(s*.882,1.183,.297,.071,2.387,.117,silver)
       B(s*.388,1.938,.291,.633,.009,.037,iron)
       B(s*.374,.084,.291,.727,.121,.043,iron)
    }
    B(0,2.368,.266,1.833,.081,.101,silver)
    B(0,2.423,.315,1.738,.048,.075,lamp)
    B(.996,1.184,.222,.142,.416,.083,iron)
    for(let j of both)L.R(.996,1.188+j*.072,.26,.996,1.188+j*.072,.308,.041,j===1?lamp:silver,9)
    L.label(10,0,2.728,.156,2.284,.334)
    L.label(y===bag?11:y===registry?12:13,-1.117,1.71,.19,.226,.294)
 })
}
function ends(L,s){
 const {B,R,m,G}=L
 const angle=s<0?pi*.5:-pi*.5
 G(s*W,0,0,angle,()=>{
   const wall=(a,b,y,h,mat)=>B((a+b)*.5,(y+h)*.5,-.123,b-a,h-y,.174,mat)
   if(s>0)wall(-D,D,bag,balcony,cream)
   else{
     wall(-D,-8.42,bag,registry,cream);wall(8.42,D,bag,registry,cream)
     wall(-3.497,3.497,bag,registry,cream)
     wall(-D,-3.231,registry,balcony,m.dado);wall(3.231,D,registry,balcony,m.dado)
     wall(-3.231,3.231,registry+3.871,balcony,m.dado)
     for(const t of both){
        B(3.184*t,registry+1.818,.053,.21,3.657,.32,chalk)
        B(3.173*t,registry+3.229,.107,.331,.16,.354,cream)
        B(t*3.176,registry+.148,.088,.421,.294,.406,shade)
        B(5.904*t,3.316,.132,2.317,.541,.123,iron)
        for(let j of both)B(5.904*t+j*.888,4.151,.118,.031,1.34,.042,steel)
        L.label(6,5.904*t,3.321,.207,2.196,.452)
     }
     // Broad segmental arch above the three separate descending lanes.
     let prev
     for(let i=0;i<=24;i++){
       const x=(i/12-1)*3.196,h=registry+3.967-.081*x*x
       if(prev){
          const l=hypot(x-prev[0],h-prev[1])
          B((x+prev[0])*.5,(h+prev[1])*.5,.134,l+.008,.155,.389,cream,0,0,atan2(h-prev[1],x-prev[0]))
       }
       B(x,((registry+4.112)+h)*.5,-.03,.272,registry+4.159-h,.188,chalk)
       prev=[x,h]
     }
   }
   wall(-N,N,balcony,axis+radius+.046,m.dado)
   B(0,axis-.143,.053,N*2,.218,.183,shade)
   arched(L,0,axis,.134,5.163,0,13)
   if(s<0){
      B(0,balcony+1.294,.085,1.368,2.658,.22,cream)
      B(0,balcony+1.788,.243,1.091,.901,.079,iron)
      L.label(7,0,registry+4.401,.151,4.211,.389)
   }else L.label(5,0,registry+3.682,.12,3.942,.592)
   for(const t of both){
      const x=t*10.305
      B(x,registry+2.032,.041,2.443,4.013,.147,chalk)
      B(x,registry+1.617,.135,2.212,3.228,.124,iron)
      B(x,registry+1.806,.214,1.992,2.426,.041,0x54605f)
      for(const u of both)B(x+u*.105,registry+1.414,.26,.08,.568,.091,gilt)
   }
 })
 if(s>0)for(const y of [bag,registry,balcony])elevator(L,y)
}
function rails(L){
 const {B,R,G}=L
 function run(w){
    B(0,balcony-.212,.013,w,.427,.211,0xa9a493)
    for(let y of [-.426,-.366,-.121,-.056])B(0,balcony+y,.116,w,.046,.096,y<-.36?chalk:cream)
    B(0,balcony+.104,.067,w,.067,.065,steel)
    B(0,balcony+.929,.062,w,.054,.064,steel)
    B(0,balcony+1.016,.061,w,.098,.108,mahogany)
    const n=ceil(w/1.484)
    for(let j=0;j<n;j++){
       const u=-w*.5+w*j/n
       B(u,balcony+.529,.058,.066,1.049,.078,steel)
       for(let i=1;i<8;i++){
         const x=u+w*i/(n*8)
         B(x,balcony+.511,.071,.019,.804,.024,steel)
         if(i%2===0)B(x,balcony+.819,.071,.052,.058,.049,silver)
       }
    }
    const lamps=ceil(w/.773)
    for(let j=0;j<lamps;j++){
      const x=w*((j+.5)/lamps-.5)
      B(x,balcony-.238,.136,.16,.144,.09,bronze)
      R(x,balcony-.241,.164,x,balcony-.241,.221,.069,lamp,8)
      B(x,balcony-.518,-.192,.113,.288,.562,cream)
      B(x,balcony-.615,-.244,.104,.231,.207,chalk,0,-.477)
    }
 }
 for(const s of both){
    G(0,0,s*openZ,s>0?pi:0,()=>run(openX*2))
    G(s*openX,0,0,-s*pi*.5,()=>run(openZ*2))
 }
}
function postsAndBeams(L){
 const {B,m}=L,h=balcony-registry-.316
 for(const [x,z] of piers){
    B(x,registry+h*.5-.012,z,.819,h+.024,.858,m.dado)
    B(x,registry+.103,z,.906,.248,.936,plinth)
    B(x,registry+1.662,z,.841,.052,.869,china)
    B(x,registry+h-.387,z,.904,.217,.928,chalk)
    B(x,registry+h-.232,z,1.06,.089,1.118,cream)
    B(x,registry+h-.107,z,1.173,.176,1.219,cream)
 }
 for(const [x,z] of lowerPosts){
    // Embed the baggage-level pier tops in the concrete slab. A cap
    // reaching the finish surface z-fights the glazed tiles upstairs.
    B(x,(registry-.065)*.5,z,.612,registry-.065,.584,cream)
    B(x,.186,z,.691,.212,.676,plinth)
    B(x,registry-.574,z,.731,.183,.738,chalk)
    B(x,registry-.425,z,.832,.114,.839,cream)
 }
 for(const s of both){
    B(0,balcony-.556,s*Z,2*W,.442,.633,cream)
    B(0,registry-.429,s*11.356,2*W,.264,.681,cream)
    B(0,registry-.469,s*3.788,2*W,.341,.594,cream)
    B(s*pierEndX,balcony-.54,0,.613,.413,2*Z,cream)
    for(const x of posts){
        if(s===-1&&x< -6&&x> -20)continue
        B(x,balcony-.494,s*(Z+D)*.5,.363,.346,D-Z,cream)
    }
 }
}

function decks(L){
 const {B,m,deck}=L
 deck(wx,-wz,-W,wz,bag,m.entry)
 deck(-W,-D,W,D,bag,m.entry)
 deck(-1.041,D,1.041,18.718,bag,m.entry)
 function plate(a,b,c,d,y,material){
    deck(a,b,c,d,y,material)
    B((a+c)*.5,y-.163,(b+d)*.5,c-a-.002,.302,d-b-.002,cream)
 }
 // Leave the center open over the stair, with two equal side routes.
 for(let s of both){
    const z=s>0?east.w*.5:-D,t=s>0?D:-east.w*.5
    plate(-W,z,W,t,registry,m.clay)
 }
 plate(-W,-east.w*.5,cut,east.w*.5,registry,m.clay)
 plate(east.end,-east.w*.5,W,east.w*.5,registry,m.clay)
 const inner=(a,b,c,d)=>plate(a,b,c,d,balcony,m.hex)
 inner(-W,-openZ,-openX,openZ);inner(openX,-openZ,W,openZ)
 inner(-W,openZ,W,D)
 inner(-W,-D,W,side.z-side.w*.5)
 inner(-W,side.z+side.w*.5,W,-openZ)
 inner(-W,side.z-side.w*.5,slot,side.z+side.w*.5)
 inner(side.end,side.z-side.w*.5,W,side.z+side.w*.5)
}
function hand(L,a,b,y,z,h=.951,angle=0){
 const {R,B,G}=L,len=b-a
 G(a,y,z,angle,()=>{
    R(0,h,0,len,h,0,.044,wood,7)
    B(len*.5,h-.072,0,len,.061,.052,steel)
    B(len*.5,.123,0,len,.047,.033,iron)
    const n=ceil(len/.167)
    for(let i=0;i<=n;i++){
       const x=len*i/n,d=i%8===0?.063:.024
       B(x,h*.5,0,d,h,d,steel)
    }
 })
}
function flight(L,t,triple=false){
  const {B,R}=L
  const {x,z,w,rise,half,lo,hi,end,tread,steps,landing}=t
  const outline=triple?[-1,-1/3,1/3,1]:both
  for(let i=0;i<steps;i++){
     const u=x+i*tread+(i>=steps/2?landing:0),y=lo+(i+1)*rise,c=u+tread*.5
     const h=y-lo
     B(c,lo+h*.5-.036,z,tread+.001,h+.021,w,0x898278)
     B(c-.009,y-.024,z,tread+.018,.044,w-.018,i%4?0xb3aa99:0xa59c8f)
     B(u-.012,y-.019,z,.033,.038,w+.006,0xc8c2b2)
     for(const d of [.051,.081])B(u+d,y+.002,z,.013,.007,w-.086,0x554638)
     if(i%2===0)for(const s of outline){
        const a=z+s*w*.5
        B(c,y+.414,a,.027,.867,.026,iron)
        if(i%6===0){
           B(c,y+.431,a,.064,.881,.062,steel)
           B(c,y+.109,a,.098,.182,.096,bronze)
        }
     }
  }
  B(x+half+landing*.5,(lo+hi)*.5-.057,z,landing,.103,w,0xaea89a)
  B(x+half+landing*.5,(lo+hi)*.25+lo*.5-.06,z,landing,(hi-lo)*.5-.081,w-.012,shade)
  for(let s of outline){
     const v=z+s*w*.5,j=s===1||s===-1
     for(let i=0;i<2;i++){
        const p=x+i*(half+landing),y=lo+i*(hi-lo)*.5,q=p+half
        for(const d of [.12,.873,.947])R(p,y+d,v,q,y+d+(hi-lo)*.5,v,d===.947?.049:.026,d===.947?wood:steel,7)
        if(j){
           const angle=atan2((hi-lo)*.5,half)
           B(p+half*.5,y+(hi-lo)*.25+.066,v,hypot(half,(hi-lo)*.5),.265,.097,shade,0,0,angle)
        }
     }
     hand(L,x+half,x+half+landing,(lo+hi)*.5,v,.948)
     for(const u of [x,end]){
        const h=u===x?lo:hi
        B(u,h+.507,v,.104,1.043,.102,bronze)
        B(u,h+.103,v,.171,.209,.171,shade)
        B(u,h+.986,v,.12,.041,.122,gilt)
     }
  }
}
function ascent(L,t){
 const {B,R,G}=L
 flight(L,t)
 const edge=t===side?slot:cut
 G(edge,t.hi,t.z,-pi*.5,()=>hand(L,-t.w*.5,t.w*.5,0,0))
 for(const s of both)hand(L,edge,t.end,t.hi,t.z+s*t.w*.5)
 // The closed stringers under each flight provide visible boundaries.
 for(const s of both){
    const z=t.z+s*(t.w*.5-.066)
    for(let i=0;i<2;i++){
       const x=t.x+t.half*.5+i*(t.half+t.landing),y=t.lo+(t.hi-t.lo)*(.25+i*.5)
       B(x,y-.107,z,hypot(t.half,(t.hi-t.lo)*.5),.172,.187,iron,0,0,atan2((t.hi-t.lo)*.5,t.half))
    }
 }
}
function wing(L){
 const {B,G,R,P,m}=L
 const span=-W-wx,x=wx+span*.5
 for(const s of both){
    B(x,registry*.5,s*(wz+.076),span,registry,.148,cream)
    B(x,.178,s*(wz-.016),span,.179,.061,plinth)
    B(x,registry+.014,s*5.889,span,.35,5.373,cream)
    B(x,registry+2.649,s*3.308,span,5.321,.176,m.dado)
    B(west.x+west.length*.5,registry*.5,s*(west.w*.5+.026),west.length,registry,.153,m.dado)
    B(west.x+west.length*.5,.151,s*(west.w*.5+.129),west.length,.201,.091,plinth)
    for(let j=0;j<5;j++){
       const u=-30.22-2.953*j
       B(u,registry-.691,5.963*s,.817,.088,.156,lamp)
       B(u,registry-.422,5.963*s,.032,.566,.036,bronze)
       if(j%2===0){
          G(u,0,s*8.248,s<0?0:pi,()=>{
             B(0,1.581,0,2.286,1.627,.202,mahogany)
             L.label(17+j*.5,0,1.588,.133,2.103,1.422)
          })
       }
    }
 }
 B(wx,balcony*.5,0,.168,balcony,wz*2,cream)
 B(x,balcony-.324,0,span,.514,wz*2,cream)
 flight(L,west,true)
 // Mark the historical lane names discreetly in the stair hall.
 G(-29.306,registry,0,pi*.5,()=>{
   for(let j=-1;j<=1;j++){
      B(j*2.128,3.141,0,2.046,.48,.073,mahogany)
      L.label(15+j,j*2.128,3.141,.046,1.984,.383)
      for(const s of both)B(j*2.128+s*.791,4.031,0,.021,1.347,.024,bronze)
   }
 })
 for(let i=0;i<3;i++){
    const x=-30.53-i*4.207,h=registry+4.172-i*1.3
    R(x,balcony-.526,0,x,h,0,.034,bronze)
    L.S(x,h,0,.223,.207,.223,lamp)
 }
}
function galleryStair(L){
 const {B,m}=L
 ascent(L,side)
 for(let x of [slot-.131,-4.271])B(x,balcony+1.595,-11.506,.148,3.641,5.807,m.dado)
 B(-10.421,balcony+1.613,-14.316,12.433,3.67,.172,m.dado)
 B(-10.421,balcony+3.393,-11.551,12.436,.264,5.81,cream)
 for(let x of [-8.73,-13.362]){
    B(x,balcony+3.251,-12.011,.973,.076,.223,lamp)
    B(x,balcony+3.281,-12.011,1.163,.073,.296,bronze)
 }
 B(-18.931,registry+2.11,side.z+side.w*.5+.074,2.268,.481,.081,iron)
 for(let j of both)B(-18.931+j*.878,registry+3.741,side.z+side.w*.5+.069,.041,3.133,.039,steel)
 L.label(8,-18.931,registry+2.11,side.z+side.w*.5+.126,2.144,.398)
 L.label(9,-6.677,balcony+2.641,-8.379,1.739,.302)
}

function lettering(L){
 const {k,m,T}=L
 if(!m.cards){
    const font='Arial',white='#edece8',navy='#17375a',cream='#e0d9c6',red='#87362e',ink='#1c2024'
    const sheet=k.tex(1024,1536,g=>{
       const text=(s,x,y,size,c=white,max=489,bold=700,align='center')=>{
          g.font=bold+' '+size+'px '+font;g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y,max)
       }
       const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
       const labels=[
          ['NATIONAL MUSEUM OF IMMIGRATION',navy],['AUDIO TOURS',navy],['INFORMATION',navy],
          ['↑   Registry Room   •   2',navy],['THE BAGGAGE ROOM',ink],
          ['↓   Baggage Room',navy],['←   Main Entrance',navy],['STAIRS OF SEPARATION',ink],
          ['↗   Balcony   •   3',navy],['↓   Registry Room',navy],['↕   Elevator',navy],['1',ink],['2',ink],['3',ink],
          ['NEW YORK',ink],['FURTHER INSPECTION',ink],['NEW JERSEY',ink]
       ]
       const pages=[
          ['AN ARRIVAL','Most travelers left their luggage','here before climbing the stairs.','A claim ticket linked each bag','to its owner.'],
          ['THE GREAT HALL','In this room inspectors reviewed','passenger lists and asked each','arrival questions about their','journey and destination.'],
          ['THREE ROUTES','The north and south stairs led','to the ferry docks. The center','stair was for people held for','further inspection.'],
          ['A NEW CEILING','A deep barrel vault spans the hall.','The Guastavino tiles overhead','and the red floor tiles below','were installed in 1918.'],
          ['THE REGISTRY ROOM','This floor was once divided','into waiting areas. Here people','met the inspectors who decided','whether they could enter.'],
          ['THE BALCONY','From this level, look for the','three brass chandeliers and','the herringbone pattern of','the vaulted ceiling.'],
          ['THE PASSENGER LIST','Steamship companies kept lists','of passengers traveling to the','United States. Inspectors used','them in the Registry Room.']
       ]
       for(let i=0;i<24;i++){
          g.save();g.translate(i%2*512,floor(i/2)*128)
          if(i<17){
             const [title,c]=labels[i]
             box(0,0,512,128,c);box(0,121,512,3,'#a59c87')
             if(i===0){text('Ellis Island',15,28,31,white,465,400,'left');text(title,256,83,38)}
             else if(i>=11&&i<=13){text(title,256,65,103,cream)}
             else text(title,256,65,i===4||i>13?42:53,white,456)
          }else{
             const [title,...info]=pages[i-17]
             box(0,0,512,128,'#3e454a');box(0,0,512,6,red)
             box(0,0,137,128,'#868378');box(11,10,111,109,'#bdab91')
             box(15,15,104,99,'#433d37')
             for(let j=0;j<3;j++){
                const x=j*30+24
                box(x,47,23,58,'#aa9680')
                g.beginPath();g.arc(x+11.5,48,11.5,0,tau);g.fill()
                box(x+3,52,17,42,'#4f473c');box(x+10,52,2,42,cream);box(x+3,71,17,2,cream)
             }
             text(title,148,23,23,white,349,700,'left')
             for(let j=0;j<4;j++)text(info[j],148,52+18*j,17,white,351,400,'left')
          }
          g.restore()
       }
    },true)
    m.cards=L.program('museum labels',`
      uniform sampler2D page;
      vec3 paint(){
         vec3 a=texture2D(page,U).rgb;
         return a*(.699+.167*bounce(P,normalize(N)));
      }`,{page:{value:sheet}})
 }
 L.label=(i,x,y,z,w,h,a=0,b=0)=>{
    const top=1-floor(i/2)/12,left=(i%2)*.5
    const n=i>=11&&i<=13?.178:.003
    L.P(x,y,z,w,h,m.cards,a,b,left+n,top-.0815,left+.5-n,top-.0018)
 }
}
function hanging(L,x,h,z,n=3,size=1){
 const {B,R,S,turned}=L
 const roof=n>4?axis+radius-.105:h+1.116
 R(x,h+.096*size,z,x,roof,z,.023*size,bronze,7)
 turned(x,h,z,[[-.071,.011],[-.017,.211],[.056,.274],[.107,.154],[.224,.069],[.406,.057],[.421,.123],[.497,.013]].map(([a,b])=>[a*size,b*size]),gilt,12)
 S(x,h-.066*size,z,.24*size,.168*size,.241*size,lamp)
 for(let j=0;j<n;j++){
    const a=tau*j/n,w=n>4?.559:.434,u=x+w*size*cos(a),v=z+w*size*sin(a)
    R(x,h+.177*size,z,u,h+.057*size,v,.031*size,bronze)
    R(u,h+.044*size,v,u,h+.139*size,v,.051*size,gilt)
    R(u,h+.116*size,v,u,h+.154*size,v,.152*size,bronze,8)
    S(u,h+.219*size,v,.138*size,.151*size,.138*size,lamp)
    if(n<4)continue
    R(u,h+.058*size,v,x,h+.797*size,z,.013*size,bronze)
    R(u,h+.226*size,v,u,h+.237*size,v,.143*size,gilt,9)
    R(u,h+.374*size,v,u,h+.429*size,v,.031*size,gilt)
 }
 if(n<4)return
 for(let j=0;j<6;j++){
    const a=tau*j/6
    R(x,h+.8*size,z,x+.174*cos(a)*size,h+size,z+.174*sin(a)*size,.017*size,bronze)
    R(x+.174*cos(a)*size,h+size,z+.174*sin(a)*size,x,h+1.365*size,z,.019*size,bronze)
 }
 S(x,roof,z,.137,.064,.137,bronze)
}
function flags(L,s){
 const {B,R,plane,m}=L,x=-.812,h=balcony+1.32
 const start=[x,h,s*7.352],end=[x,h+1.167,s*4.427]
 R(...start,...end,.044,gilt,8)
 B(x,h-.671,s*7.347,.177,1.612,.179,bronze)
 L.S(x,h+1.167,s*4.427,.083,.091,.083,gilt)
 const p=[],uv=[],idx=[]
 for(let i=0;i<=31;i++){
    const a=i/31
    for(let j=0;j<=16;j++){
       const t=j/16,v=t*(.56+.44*t)
       const u=s*(4.517+(1-a)*2.73+(.589-1.553*(1-a))*v)
       const y=h+.031+a*1.061-5.431*t-.126*sin(pi*a)*v
       const q=x+(.033+.196*v)*sin(21*a+1.13*t+s*.36)-.569*v+.322*sin(pi*t)
       const n=p.length/3
       p.push(q,y,u);uv.push(1-a,1-t)
       if(i&&j)idx.push(n-18,n-17,n,n-18,n,n-1)
    }
 }
 plane(p,uv,idx,m.flags)
}
function registryObjects(L){
 const {B,R,G,m,label}=L
 for(const [x,z,len] of benches){
    G(x,registry,z,z>0?pi:0,()=>{
       for(let j=0;j<6;j++)B(0,.418,.089*j-.219,len,.061,.081,j===0||j===4?wood:mahogany)
       for(let j=0;j<3;j++)B(0,.672+j*.181,-.222-j*.034,len,.087,.064,j===2?wood:mahogany,0,-.182)
       for(const s of [-1,0,1]){
          const u=(len*.5-.156)*s
          B(u,.386,.01,.085,.089,.532,wood)
          B(u,.509,-.239,.083,1.057,.096,mahogany,0,-.128)
          B(u,.199,.186,.079,.398,.081,wood)
          B(u,.049,.021,.132,.076,.617,mahogany)
          B(u,.701,.022,.081,.054,.563,wood)
          B(u,.578,.217,.048,.259,.056,mahogany)
       }
       for(const s of both)R(s*(len*.5-.251),.394,.272,s*(len*.5-.251),.411,.273,.023,bronze)
    })
 }
 for(let [i,[x,z]] of lecterns.entries()){
    const a=z<0?0:pi
    G(x,registry,z,a,()=>{
       B(0,.036,0,.733,.064,.47,iron)
       for(const t of both)B(t*.241,.493,0,.064,.962,.071,steel)
       B(0,.983,0,.921,.077,.628,iron,0,.341)
       label(18+i,0,1.021,.015,.896,.596,0,-pi*.5+.341)
    })
 }
 for(const t of both)flags(L,t)
 for(const x of bays){
   hanging(L,x,axis+2.296,0,8,1.667)
   for(let t of both)hanging(L,x,registry+3.988,13.227*t,4,1.116)
 }
 for(let s of both)for(let z of [-5.976,0,5.976])if(s<0||z!==0)hanging(L,s*25.024,registry+3.883,z,3,1.08)
}

function baggage(L){
 const {B,R,P,G,m,label}=L
 const paints=[0x8f5732,0x644c30,0x533b2a,0x443933,0x54402d,0x7b653e,0x8c673a,0x4f5145]
 const rnd=L.k.rng(1942)
 const trunk=(x,y,z,w,h,d,a)=>{
    G(x,y,z,a,()=>{
       const c=paints[floor(rnd()*paints.length)],band=rnd()>.49?mahogany:wood
       B(0,h*.443,0,w,h*.884,d,c)
       B(0,h*.86,0,w+.013,h*.259,d+.018,c)
       B(0,h*.742,0,w+.031,.014,d+.034,band)
       for(const t of both){
          B(w*.267*t,h*.501,0,.034,h+.014,d+.051,band)
          for(const s of both){
             const u=(w*.5-.032)*s
             B(u,h*.066,t*d*.5,.075,.051,.032,bronze)
             B(u,h*.93,t*d*.5,.075,.056,.046,bronze)
             B(u,h*.5,t*d*.5,.029,h*.91,.024,band)
             B(w*.267*s,h*.714,t*(d*.5+.029),.047,.066,.02,gilt)
             B(s*.086,h*.5,t*(d*.5+.029),.047,.073,.014,bronze)
          }
          B(0,h*.53,t*(d*.5+.052),.187,.028,.038,mahogany)
          if(w>.73)B(-.107,h*.34,t*(d*.5+.022),.083,.112,.016,cream,0,0,.294)
       }
    })
 }
 B(0,.197,-.136,7.735,.263,4.437,iron)
 B(0,.337,-.136,7.731,.046,4.433,0x424648)
 for(let s of both){
    B(0,.241,-.136+s*2.216,7.723,.082,.033,steel)
    B(s*3.858,.241,-.136,.044,.081,4.386,steel)
 }
 // Old flat hand trucks with iron wheels under the trunks.
 for(let i of [-1,0,1]){
    const x=i*2.362,z=i===0?-.122:-.408
    G(x,.367,z,i*.071,()=>{
      B(0,.506,0,1.661,.172,2.354,wood)
      for(let s of both){
        B(s*.694,.493,0,.093,.267,2.427,mahogany)
        for(let t of both){
           const d=t*.818
           R(s*.492,.224,d,s*.683,.224,d,.211,black,13)
           R(s*.667,.224,d,s*.704,.224,d,.167,steel,11)
           R(s*.691,.224,d,s*.722,.224,d,.069,bronze,8)
           B(s*.731,1.106,t*1.216,.077,1.276,.093,mahogany)
        }
        for(let h of [.788,1.254,1.727])B(0,h,s*1.218,1.517,.078,.057,wood)
      }
      for(let j=0;j<3;j++)for(let t of both){
        let y=.606
        const pile=1+floor(rnd()*3)
        for(let r=0;r<pile;r++){
           const h=.271+rnd()*.235
           trunk(t*.393,y,(j-1)*.691,.653+rnd()*.095,h,.522+rnd()*.09,.148*(rnd()-.5))
           y+=h+.013
        }
      }
    })
 }
 for(let j=0;j<7;j++)trunk((j-3)*.977,.373,1.644,.858,.281+rnd()*.332,.569,.073*sin(j*3.91))
 const amber=0x9d6840
 for(const [i,[x,z,w,d]] of cases.entries()){
    if(!i)continue
    B(x,.544,z,w,.934,d,0x44382e)
    B(x,.679,z,w+.014,.642,d+.011,i===2?0x284664:amber)
    B(x,1.019,z,w+.114,.107,d+.16,0xc7b699)
    B(x,.212,z,w+.012,.151,d+.012,iron)
    for(let side of both){
       G(x,0,z,side<0?pi:0,()=>{
          label(i===1?2:i===2?1:17+i,0,.647,d*.5+.031,min(2.732,w-.281),.49)
          if(i<=2&&side<0)for(let j of [-1,0,1]){
             const u=w*j*.294
             B(u,1.34,0,.047,.544,.058,steel)
             B(u,1.114,0,.232,.035,.187,steel)
             B(u,1.544,0,.452,.309,.069,iron,0,-.176)
             B(u,1.544,.043,.397,.259,.018,0x436170,0,-.176)
          }
       })
    }
    if(i>2){
       const n=floor(w/1.486)
       for(let j=0;j<n;j++)trunk((j-(n-1)*.5)*1.395+x,1.086,z,.894+rnd()*.282,.524+rnd()*.091,.712,.442*(rnd()-.5))
    }
 }
 for(const z of [-7.538,7.538,0]){
    for(const x of [-19.48,-8.353,2.783,13.914,22.252]){
       if(!z&&x>10)continue
       hanging(L,x,3.933,z,3,.941)
    }
 }
 // Suspended orientation board and hanging stair direction panels.
 B(0,3.683,10.132,8.162,1.412,.095,iron)
 label(0,0,3.688,10.194,8.102,1.353)
 for(let s of both)B(s*3.774,4.78,10.121,.044,1.159,.048,steel)
 B(0,3.329,2.195,3.221,.512,.061,black)
 label(4,0,3.346,2.237,3.181,.452)
 for(let s of both)B(s*1.461,4.363,2.198,.021,1.801,.03,iron)
 G(12.341,0,0,-pi*.5,()=>{
    B(0,3.958,0,3.614,.681,.079,iron)
    label(3,0,3.967,.051,3.569,.632)
    for(let s of both)B(s*1.558,4.747,0,.037,.937,.042,steel)
 })
}
function prepareView(group,eye,site){
 const data=group.userData
 if(data.ellisStart==null||data.ellisEnd==null)return
 const [a,b]=site.toLocal(eye.x,eye.z),x=a-dx,z=b-dz,y=eye.y-site.Y
 const visible=x>-45&&x<29&&z> -18.6&&z<20.96&&y<axis+radius+.114
 const threshold=z>=18.034&&z<67.983&&abs(x)<min(15.224,1.14+(z-18)*.384)&&y<5.44
 const upper=visible&&y>2.823
 const show=visible||threshold
 const status=Number(show)+Number(upper)
 if(status===data.ellisVisible)return
 data.ellisVisible=status
 for(let i=data.ellisStart;i<data.ellisEnd;i++)group.children[i].visible=i>=data.upperStart?upper:show
}
function build(k,b){
 const L=roomKit(k),{phase,world}=L
 phase(
   function tileMap(){quarryMaps(L)},function slag(){stoneMaps(L)},
   function interiorLight(){finishes(L);glazing(L);lettering(L)},
   function startRoom(){k.flush();k.parent.userData.ellisStart=k.parent.children.length},
   function plates(){decks(L);postsAndBeams(L)},
   function south(){sideWall(L,1)},function north(){sideWall(L,-1)},
   function eastWing(){ends(L,1)},function westWing(){ends(L,-1)},
   function openStair(){ascent(L,east)},function separation(){wing(L)},
   function luggage(){baggage(L)},
   function enterRegistry(){k.flush();k.parent.userData.upperStart=k.parent.children.length},
   function northGallery(){balconySide(L,-1)},function southGallery(){balconySide(L,1)},
   function barrel(){ceiling(L)},function courses(){ribs(L)},
   function balconyRails(){rails(L)},function upstairs(){galleryStair(L)},
   function furniture(){registryObjects(L)},
   function reflected(){
      const [x,y,z]=world.elements.slice(12,15)
      window.OculusHall?.visitorReflections?.(k,{aisle:'ellis',floor:y+registry,title:'Registry Room',gloss:.942,x,z,range:36})
   },
   function finishRoom(){k.flush();k.parent.userData.ellisEnd=k.parent.children.length}
 )
}
window.EllisHall={walk,block,lifts,narthex,prepareView,build}
})()
