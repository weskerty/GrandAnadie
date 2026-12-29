'use strict'
// Union Square Pavilion. BIN 1016108 reduced to its constituent bays,
// with the open-air Bocce USQ fit-out photographed by Gachot in 2018.
// This summer scene is intentionally historical. See research/unionPavilion.md.
;(()=>{
const L=window.Landmarks||={}
const {PI:pi,abs,hypot,cos,sin,atan2,min,max,round,floor,sqrt,exp}=Math
const half=pi/2,tau=2*pi,S=[-1,1],X=-.442,Z=-72.374,A=-.005697,F=.035
const RISE=.181,N=7,H=RISE*N,TREAD=.342,NOSE=-7.173,top=NOSE+TREAD*N
const plate=H+F,steps=(k,...f)=>{if(k.phases)k.phases(...f);else for(let q of f)q()}
const pale=0xded5c1,marble=0xd6cdba,ash=0xaaa08f,stone=0xbfb39e,bright=0xf3e8cf,brass=0xb29054,
  chalk=0xf6f3e5,leaf=0x427037,ochre=0xb8874a,iron=0x3e3c38,steel=0x849090,slate=0x302f35,
  oak=0x875737,walnut=0x443024,clay=0xa44432,copper=0x788073,black=0x181b1c,charcoal=0x222422,
  blue=0x266177,azur=0x1384a4,green=0xa7b7a2,linen=0xece3d0,teal=0x305767,glass=0xa7b4af,amber=0xffdc8b
const METAL=1,TIMBER=2,LAMP=3,GLASS=4,LINEN=5,LEAF=6,FOOD=7,POT=8,STRAW=9,STRIPE=10,SLAT=11,VELOUR=12,SIGN=13,AURA=14
const cache=new WeakMap(),events=new WeakMap(),scenes=new WeakMap()
const clamp=(l,h,t)=>min(h,max(l,t))
const inside=(x,z,a,b,w,d)=>abs(x-a)<w&&abs(z-b)<d
const toPark=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const local=(x,z)=>[(x-X)*cos(A)-(z-Z)*sin(A),(x-X)*sin(A)+(z-Z)*cos(A)]
const stair=z=>RISE*clamp(0,N,1+floor((z-NOSE)/TREAD))
function walk(x,z){
   if(x< -16.1||x>15.1||z< -80.2||z> -66.4)return null
   const [u,v]=local(x,z),w=abs(u)
   if(w<2.184&&v>=NOSE&&v<top)return F+stair(v)
   if(w<3.998&&v>=top&&v<4.961||w<10.826&&v> -3.491&&v<3.731)return plate
   return null
}
function attach(site){
   if(!site)return
   site.ignoreBins=Array.from(new Set([...(site.ignoreBins||[]),'1016108']))
}
const seats=[],patio=[],booths=[],tables=[],umbrellas=[]
const boxes=[],rounds=[]
const rect=(x,z,w,d)=>boxes.push([x,z,w,d]),circle=(x,z,r)=>rounds.push([x,z,r*r])
const chair=(x,z,yaw,y=H,stool=false)=>{
   seats.push({x,z,yaw,y,stool});circle(x,z,stool?.227:.264)
}
const table=(x,z,w,d,y,layout,pattern=0)=>{
   const j=tables.length
   tables.push({x,z,w,d,y,layout,pattern,j})
   rect(x,z,w*.5+.056,d*.5+.041)
}
const trayZ=-8.237,launch=-4.293,wall=-13.214,pitch=.769
const standX=launch+.662
const front=[4.248,6.336,8.424,10.512]
for(let s of S){
   rect(12.681*s,.179,1.969,4.441)
   rect(7.364*s,-3.198,3.456,.336)
   rect(7.364*s,3.405,3.459,.329)
   rect(3.016*s,-4.213,.974,.628)
   rect(2.893*s,4.237,1.011,.684)
   rect(2.411*s,-6.023,.329,1.139)
   rect(.813*s,-5.989,.097,1.354)
   rect(8.94*s,-8.993,5.719,.092)
   rect(14.624*s,-6.591,.117,2.449)
   rect(3.318*s,-5.713,.091,1.512)
   booths.push({x:-7.134,z:s>0?2.76:-2.569,s})
   rect(-7.134,s>0?2.76:-2.569,3.327,.313)
   for(let x of front)circle(s*x,-3.221,.213)
   for(let i=0;i<3;i++){
      const x=s*(4.908+2.792*i),z=-5.336
      table(x,z,1.045,.641,0,'terrace',i)
      for(let d of S)chair(x+.796*d,z,-d*half,0)
      umbrellas.push([x-.084*s,z+.061])
      if(s>0){
         const u=5.443+2.934*i
         if(i===1)continue
         table(u,-7.483,.911,.627,0,'terrace',i+1)
         for(let d of S)chair(u+.734*d,-7.497,-d*half,0)
      }
   }
   for(let i=0;i<4;i++){
      const x=-4.972-i*1.519,z=s>0?2.097:-1.928
      table(x,z,.967,.692,H,'banquette',i)
      chair(x,s>0?1.455:-1.259,s>0?0:pi)
   }
}
circle(7.711,-7.451,.347)
rect(-8.631,-8.22,4.817,.826)
rect(-8.687,-6.569,4.277,.254)
rect(0,3.611,3.53,.141)
rect(1.314,-3.514,.542,.387)
rect(6.682,1.294,2.888,.385)
rect(9.316,2.019,.341,.811)
rect(6.714,2.941,2.934,.423)
for(let i=0;i<7;i++)chair(4.386+.696*i,.561,0,H,true)
for(let i=0;i<3;i++){
   const x=4.921+1.974*i
   table(x,-2.199,1.031,.728,H,'east',i)
   for(let d of S)chair(x+.734*d,-2.206,-d*half)
}
circle(0,.337,1.151)
for(let j=0;j<8;j++){
   const a=(j+.5)*pi/4
   chair(1.331*sin(a),.337+1.331*cos(a),a+pi)
}
function block(x,z,eye){
   if(x< -14.996||x>14.996||z< -9.211||z>5.34||eye>11.611)return false
   const w=abs(x)
   if(w>2.16&&w<10.741&&z> -3.541&&z< -3.337)return true
   if(w<3.911&&z>=3.459&&z<=4.946)return true
   if(w>1.936&&w<2.432&&z>=-4.813&&z<=-3.554)return true
   for(let [u,v,W,D] of boxes)if(abs(x-u)<W&&abs(z-v)<D)return true
   for(let [u,v,r] of rounds)if((x-u)**2+(z-v)**2<r)return true
   return false
}

// A compact practice end on the west patio. Roll three balls, aiming
// with the view and timing the throw against the distance indicator.
const friction=.831,BALL=.076,targetX=wall+1.987
const body=(x,z,r,tint)=>({x,z,r,tint,u:0,v:0,yaw:0,turn:0,active:true})
function reset(d){
   d.turns=0;d.rolling=false
   d.bodies.length=0
   const goal=body(targetX+.576*sin(2.27*d.round),trayZ+.28*cos(1.84*d.round+.64),.057,0xfad52e)
   d.bodies.push(goal)
   for(let i=0;i<3;i++){
      const q=body(launch-.241,trayZ+.244*(i-1),BALL,[0xdc5333,0x2f7c90,0xba291e][i])
      q.active=false;d.bodies.push(q)
   }
   d.score=Infinity
}
function direction(d){
   const k=d.k,v=k.camera.getWorldDirection(d.v)
   const a=d.site.b.ry,c=cos(a),s=sin(a)
   const dx=c*v.x-s*v.z,dz=s*v.x+c*v.z
   d.angle=dx<-.272?clamp(-.281,.281,atan2(dz,-dx)):0
   d.range=6.638+2.663*sin((k.time?.value||0)*1.91)
}
function game(k){
   let d=events.get(k.shared)
   if(d)return d
   d={k,bodies:[],round:0,v:new k.T.Vector3(),menu:{label:'',trigger:()=>{
      if(!d.ready||d.rolling)return
      if(d.turns>=3){d.round++;reset(d);return}
      direction(d)
      const q=d.bodies[++d.turns],u=sqrt(2*friction*d.range)
      q.x=launch-.237;q.z=trayZ
      q.active=true;q.u=-u*cos(d.angle);q.v=u*sin(d.angle)
      d.rolling=true;d.last=k.time?.value||0
   }}}
   reset(d);events.set(k.shared,d)
   return d
}
function roll(d,time){
   if(!d.rolling)return
   let remaining=min(9,max(0,time-d.last))
   d.last=time
   while(remaining>1e-7){
      const dt=min(1/120,remaining)
      remaining-=dt
      let moving=false
      for(let q of d.bodies){
         if(!q.active)continue
         const v=hypot(q.u,q.v)
         if(v<.003){q.u=q.v=0;continue}
         const speed=max(0,v-friction*dt)
         const t=dt*.5*(1+speed/v)
         q.x+=q.u*t;q.z+=q.v*t
         q.yaw=atan2(q.v,-q.u);q.turn=(q.turn+v*t/q.r)%tau
         q.u*=speed/v;q.v*=speed/v
         if(q.x<wall+q.r){q.x=wall+q.r;q.u=abs(q.u)*.508}
         else if(q.x>launch-q.r){q.x=launch-q.r;q.u=-abs(q.u)*.508}
         if(q.z<trayZ-pitch+q.r){q.z=trayZ-pitch+q.r;q.v=abs(q.v)*.638}
         else if(q.z>trayZ+pitch-q.r){q.z=trayZ+pitch-q.r;q.v=-abs(q.v)*.638}
         moving=true
      }
      for(let i=0;i<d.bodies.length;i++)for(let j=i+1;j<d.bodies.length;j++){
         const a=d.bodies[i],b=d.bodies[j]
         if(!a.active||!b.active)continue
         const dx=b.x-a.x,dz=b.z-a.z,distance=hypot(dx,dz)
         if(distance>a.r+b.r||distance<1e-6)continue
         const nx=dx/distance,nz=dz/distance
         const closing=(a.u-b.u)*nx+(a.v-b.v)*nz
         const wa=a.r**3,wb=b.r**3,v=(a.r+b.r-distance)/(wa+wb)
         a.x-=nx*wb*v;a.z-=nz*wb*v;b.x+=nx*wa*v;b.z+=nz*wa*v
         if(closing<=0)continue
         const f=closing*1.667/(wa+wb)
         a.u-=nx*wb*f;a.v-=nz*wb*f;b.u+=nx*wa*f;b.v+=nz*wa*f
      }
      if(!moving){d.rolling=false;break}
   }
   const goal=d.bodies[0]
   d.score=Infinity
   for(let i=1;i<=d.turns;i++){
      const q=d.bodies[i]
      d.score=min(d.score,max(0,hypot(q.x-goal.x,q.z-goal.z)-q.r-goal.r))
   }
}
function ready(d,x,z,e){
   if(!d.site)d.site=d.k.world?.marks?.places?.find(o=>o.name==='unionPavilion')
   d.ready=!!d.site&&abs(e-d.site.Y-F-1.655)<.39&&hypot(x-standX,z-trayZ)<1.172
   return d.ready
}
function stop(k,x,z,eye){
   if(x< -25||x> -6||z< -1825||z> -1814)return null
   const d=game(k)
   if(!d.site)d.site=k.world?.marks?.places?.find(o=>o.name==='unionPavilion')
   if(!d.site||!ready(d,...d.site.toLocal(x,z),eye))return null
   roll(d,k.time?.value||0)
   direction(d)
   const n=d.turns
   d.menu.label=d.rolling?'Bocce • rolling…':n>=3?
       'Best gap '+round(d.score*100)+' cm · Play again':
       'Roll '+(n+1)+' / 3 · '+d.range.toFixed(1)+' m'+(n?' · Best '+round(d.score*100)+' cm':'')
   return d.menu
}
function newCourt(k,data,mat){
   const T=k.T,d=game(k),m=new T.Matrix4(),s=new T.Vector3(),q=new T.Quaternion(),p=new T.Vector3(),euler=new T.Euler()
   function batch(g,material,n,name){
      const mesh=new T.InstancedMesh(g,material,n)
      mesh.name=name;mesh.frustumCulled=false;mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      g.addEventListener('dispose',()=>mesh.dispose())
      k.parent.add(mesh);return mesh
   }
   const ball=batch(new T.SphereGeometry(1,16,10),mat.ball,4,'Bocce · pallino & throws')
   const spot=batch(new T.CircleGeometry(1,14),mat.dark,4,'Bocce · shadows')
   const aim=batch(new T.CircleGeometry(1,8),mat.guides,16,'Bocce · aiming points')
   for(let i=0;i<4;i++)ball.setColorAt(i,new T.Color(d.bodies[i].tint))
   const frame=k.frame().clone()
   function place(mesh,i,x,y,z,w,h,r,rz=0,yaw=0,pitch=-half){
      q.setFromEuler(euler.set(pitch,yaw,rz,'YXZ'))
      m.compose(p.set(x,y,z),q,s.set(w,h,r)).premultiply(frame)
      mesh.setMatrixAt(i,m)
   }
   data.draw=(x,z,e)=>{
      const on=(x+8.7)**2+(z-trayZ)**2<891
      spot.visible=ball.visible=on;aim.visible=false
      if(!on)return
      const active=ready(d,x,z,e)
      roll(d,k.time?.value||0)
      let n=0
      for(let i=0;i<4;i++){
         const a=d.bodies[i]
         const u=a.active?a.x:launch-.418-.181*(i-1),v=a.active?a.z:trayZ+.943
         const h=a.active?.118:.338
         place(ball,i,u,h+a.r,v,a.r,a.r,a.r,a.turn,a.yaw,.147)
         if(a.active)place(spot,n++,u,.126,v,a.r*1.196,a.r,1)
      }
      spot.count=n
      ball.instanceMatrix.needsUpdate=spot.instanceMatrix.needsUpdate=true
      if(!active||d.rolling||d.turns>=3)return
      direction(d)
      aim.visible=true
      let end=0
      for(let i=0;i<16;i++){
         const dist=d.range*(i+1)/16,u=launch-.237-dist*cos(d.angle),v=trayZ+dist*sin(d.angle)
         if(u<wall+.074||abs(v-trayZ)>.691)break
         const r=i===15?.079:.027
         place(aim,end++,u,.131,v,r,r,1)
      }
      aim.count=end;aim.instanceMatrix.needsUpdate=true
   }
}

function grain(k){
   if(typeof document==='undefined')return null
   const tex=k.tex(256,256,(c,w,h)=>{
      const data=c.createImageData(w,h),r=k.rng(73732)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
         const i=(x+y*w)*4
         data.data[i]=round(255*r())
         data.data[i+1]=round(128+64*sin(x*pi/16+sin(y*pi/32)*2)+31*cos(y*pi/8)+32*(r()-.5))
         data.data[i+2]=round(118+102*r())
         data.data[i+3]=255
      }
      c.putImageData(data,0,0)
   })
   tex.wrapS=tex.wrapT=k.T.RepeatWrapping
   tex.colorSpace=k.T.NoColorSpace
   return tex
}
function print(k){
   if(typeof document==='undefined')return null
   const map=k.tex(512,512,(c,W,H)=>{
      c.fillStyle='#fcfbf5';c.fillRect(0,0,W,H)
      c.textAlign='center';c.textBaseline='middle';c.fillStyle='#217389'
      c.font='bold 88px "Arial Black", Arial'
      for(let j=0;j<5;j++)c.fillText('BOCCE'[j],55,77+j*91,96)
      c.fillStyle='#223134';c.fillRect(114,0,398,96)
      c.fillStyle='#f7eee1';c.font='bold 66px "Trebuchet MS"'
      c.fillText('B O C C E',313,42,366)
      c.fillStyle='#334144';c.font='bold 34px Georgia'
      c.fillText('B O C C E    U S Q',313,146,347)
      c.font='bold 22px Arial';c.fillText('U N I O N   S Q U A R E     •     2 0 1 8',313,181,334)
      c.font='italic 27px Georgia'
      for(let [i,t] of ['Margherita','Cherry tomato  •  Basil','Wood fired pizza','Lemon spritz','Panzanella','Olive oil cake'].entries()){
         c.fillText(t,312,243+i*39,351)
      }
   })
   return map
}
function materials(k,b,Y){
   let m=cache.get(k.shared)
   if(m)return m
   const T=k.T,map=print(k),dust=grain(k),local=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,Y+F,b.z).invert()
   const wall=new T.MeshStandardMaterial({roughness:.843,color:0xd3cab9})
   const floorM=new T.MeshStandardMaterial({roughness:.673})
   const decor=new T.MeshStandardMaterial({roughness:.686})
   function setup(g,mode){
      g.uniforms.upDust={value:dust}
      g.uniforms.upLocal={value:local}
      const s=`
        uniform mat4 upLocal;
        uniform sampler2D upDust;
        varying vec3 upPos,upN;
        varying vec2 upUV;
        varying float upType;
      `
      g.vertexShader=s+(mode===2?'attribute vec2 kwItem;\n':'')+g.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         mat4 tx=upLocal*modelMatrix${mode===2?'*instanceMatrix':''};
         upPos=(tx*vec4(position,1.)).xyz;
         upN=normalize(mat3(tx)*normal);
         upUV=uv;upType=${mode===2?'kwItem.x':'0.'};
      `)
      const codes=[`
         vec3 n=abs(upN);
         vec2 p=n.y>.71?upPos.xz:n.x>.71?upPos.zy:upPos.xy;
         vec3 grain=texture2D(upDust,p*.717).rgb;
         float stain=texture2D(upDust,p*vec2(.031,.008)).g;
         float patina=.839+.191*grain.r+.109*grain.g;
         float base=1.-smoothstep(.14,1.229,upPos.y);
         float runs=smoothstep(.688,.981,stain);
         float recess=1.-smoothstep(.021,.319,abs(abs(upPos.z)-4.198));
         vec2 block=p*vec2(.771,1.561);
         block.x+=mod(floor(block.y),2.)*.5;
         vec2 gap=abs(fract(block)-.5);
         float line=smoothstep(.484,.5,max(gap.x,gap.y));
         float water=.117*(1.-smoothstep(.0,.111,abs(fract(upPos.y/2.633)-.084)));
         float edge=clamp(1.-max(fwidth(block.x),fwidth(block.y))*5.,0.,1.);
         diffuseColor.rgb*=patina*(1.-.24*runs-.087*recess-.284*base-water-.256*line*edge);
         diffuseColor.rgb-=vec3(.005,.016,.011)*base;
      `,`
         vec2 p=upPos.xz;
         vec2 f=abs(fract(p*vec2(1.182,1.142))-.5);
         float grout=smoothstep(.488,.5,max(f.x,f.y));
         float speck=texture2D(upDust,p*.427).r;
         float shade=.531+.384*speck-.23*grout;
         diffuseColor.rgb=vec3(.375,.349,.32)*shade;
         if(abs(p.x)<3.391&&abs(p.y-.174)<2.218){
            vec2 blocks=abs(fract(p*vec2(4.523,4.617))-.5);
            upGrid=(1.-smoothstep(.296,.428,max(blocks.x,blocks.y)))*(.316+.189*speck);
            diffuseColor.rgb=mix(vec3(.069,.071,.079),vec3(.704,.58,.419),upGrid);
         }
      `,`
         float kind=floor(upType+.5);
         vec2 p=upUV;
         vec3 grain=texture2D(upDust,p*vec2(.719,.696)).rgb;
         float spec=grain.r;
         float shade=.893+.156*spec;
         if(kind==2.||kind==11.){
            float grain2=texture2D(upDust,p*vec2(.118,1.918)).g;
            shade*=.828+.263*grain2+.129*sin(139.21*p.y+8.*grain2);
         }else if(kind==6.||kind==7.)shade*=.918+.199*grain.g;
         else if(kind==5.)shade*=.891+.106*sin(p.x*8.174)+.158*spec;
         else if(kind==10.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.063,.367,.456),step(p.y,.293));
         else if(kind==12.)shade*=.837+.234*spec;
         diffuseColor.rgb*=shade;
      `]
      g.fragmentShader=s+g.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float upGrid=0.;\n'+codes[mode])
      if(mode===1)g.fragmentShader=g.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.612,.426,.171)*upGrid;\n#include <opaque_fragment>')
      if(mode===2)g.fragmentShader=g.fragmentShader.replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         if(kind==1.||kind==4.)roughnessFactor=.197;
         if(kind==7.||kind==8.)roughnessFactor=.369;
      `).replace('#include <metalnessmap_fragment>',`
         #include <metalnessmap_fragment>
         if(kind==1.)metalnessFactor=.537;
      `).replace('#include <opaque_fragment>',`
         if(kind==3.||kind==14.)outgoingLight+=diffuseColor.rgb*(kind==3.?2.375:.548);
         if(kind==15.){
            vec3 direction=normalize(upPos-(upLocal*vec4(cameraPosition,1.)).xyz);
            vec3 ray=reflect(direction,normalize(upN));
            vec2 hit=upPos.zy+ray.zy*3.62/max(.115,abs(ray.x));
            vec2 fixture=vec2(mod(hit.x+.72,1.44)-.72,hit.y-4.642);
            float globe=1.-smoothstep(.021,.176,length(fixture));
            float daylight=smoothstep(.056,.65,-ray.z)*smoothstep(1.97,3.763,hit.y);
            float shutter=step(.66,fract(hit.x*.311))*(.5+.5*cos(hit.y*57.3));
            outgoingLight=vec3(.058,.063,.056)+vec3(.236,.287,.293)*daylight+.084*shutter+globe*vec3(1.91,1.448,.939);
         }
         if(kind==4.)outgoingLight+=vec3(.134,.153,.162)*smoothstep(.721,.968,grain.g);
         if(kind==7.)outgoingLight+=diffuseColor.rgb*.097;
         outgoingLight+=.069*diffuseColor.rgb;
         #include <opaque_fragment>`)
   }
   for(let [i,n] of [wall,floorM,decor].entries()){
      n.name='Bocce · '+['limestone','glass pavers','dining room'][i]
      n.customProgramCacheKey=()=> 'Union pavilion '+i
      n.onBeforeCompile=g=>setup(g,i)
   }
   const signs=new T.MeshStandardMaterial({map,roughness:.636,emissive:0xfffbe1,emissiveMap:map,emissiveIntensity:.297})
   const dark=new T.MeshBasicMaterial({color:0x2c2b24,depthWrite:false,transparent:true,opacity:.461})
   const guides=new T.MeshBasicMaterial({color:0xffefbf})
   const ball=new T.MeshStandardMaterial({roughness:.255})
   ball.customProgramCacheKey=()=> 'Bocce · scored resin'
   ball.onBeforeCompile=g=>{
      g.vertexShader='varying float upBand;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n upBand=position.y;')
      g.fragmentShader='varying float upBand;\n'+g.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         float stripe=1.-smoothstep(.021,.059,abs(abs(upBand)-.369));
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.759,.603),stripe*.966);`)
   }
   m={wall,floor:floorM,decor,signs,dark,guides,ball}
   cache.set(k.shared,m)
   return m
}

function geometry(name,T,near){
   if(name==='circle')return new T.CylinderGeometry(.5,.5,1,near?22:13)
   if(name==='spindle'){
      return new T.LatheGeometry([[.414,-.5],[.414,-.393],[.276,-.343],[.422,-.146],[.387,.046],[.214,.272],[.255,.389],[.472,.42],[.472,.5]].map(a=>new T.Vector2(...a)),near?7:5)
   }
   if(name==='round')return new T.TorusGeometry(.461,.041,5,near?23:12).rotateX(half)
   if(name==='leaf'){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([0,-.5,0,-.497,-.087,.226,0,.5,.42,.494,-.087,.167,0,.119,-.29],3))
      g.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,.43,.5,1,1,.43,.5,.674],2))
      g.setIndex([0,3,4,3,2,4,2,1,4,1,0,4,0,1,2,0,2,3]);g.computeVertexNormals()
      return g
   }
}
function kit(k,b,lod){
   const T=k.T,near=lod===0,far=lod>1,eco=k.eco
   const mat=far?{wall:k.finish('limestone'),floor:k.finish('concrete'),signs:0xb89567}:materials(k,b,k.height(b.x,b.z))
   const parts=near&&window.CityKoreaWay?.fixtures?.(k,{id:1016108,name:'Bocce USQ · summer 2018',geometry},mat.decor)
   const M=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion(),s=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3()
   const axis=new T.Vector3(0,1,0),label=new T.PlaneGeometry()
   function sign(t,x,y,z,w,h,yaw=0,rx=0,rz=0){
      const [u,p,W,H]=t===0?[0,0,109,512]:t===1?[115,0,395,96]:[115,109,396,396]
      const uv=label.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(u+(i%2===0?2:W-2))/512,1-(p+(i<2?3:H-3))/512)
      M.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,yaw,rz,'YXZ')),s.set(w,h,1))
      k.add(label,mat.signs,M)
   }
   function panel(points,m,flip=false){
      const g=new T.BufferGeometry(),idx=[],count=points.length
      for(let j=1;j<count-1;j++)idx.push(...(flip?[0,j+1,j]:[0,j,j+1]))
      g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
      g.setAttribute('uv',new T.Float32BufferAttribute([[0,0],[1,0],[1,1],[0,1]].slice(0,count).flat(),2))
      g.setIndex(idx);k.add(g,m);g.dispose()
   }
   function bar(x,y,z,X,Y,Z,r,c,t=METAL){
      d.set(X-x,Y-y,Z-z)
      const l=d.length()
      if(l<=1e-4)return
      if(near)parts.item('box',(x+X)*.5,(y+Y)*.5,(z+Z)*.5,2*r,l,2*r,c,t,-1,0,0,0,q.setFromUnitVectors(axis,d.normalize()))
      else k.rod(x,y,z,X,Y,Z,r,c,4)
   }
   function cylinder(x,z,y,h,rb,rt,c,n=near?14:8){
      const g=new T.CylinderGeometry(rt,rb,h,n).translate(x,y+h*.5,z)
      k.add(g,c);g.dispose()
   }
   const slab=(x,y,z,w,h,d)=>k.box(x,y,z,w,h,d,mat.wall)
   return {...parts,k,T,b,mat,near,far,eco,S,sign,panel,bar,cylinder,slab,B:k.box,G:k.group,P:k.plane,R:k.rod}
}

const spring=6.781,rad=2.053
function arch(a){
   const {T,B,P,k,slab,G,near,far,mat,cylinder,bar,sign}=a,w=3.986
   // Central mass. The opening is a true semicircle through the full
   // wall thickness. Daylight reaches the rear transom from both sides.
   for(let s of S){
      const z=s<0?-4.238:4.293,thick=s<0?1.062:1.227
      for(let x of S){
         slab(x*2.987,3.442,z,2.013,6.766,thick)
         B(x*2.977,.708,z,2.144,1.392,thick+.078,stone)
         B(x*2.975,5.492,z,2.162,.134,thick+.117,pale)
         B(x*2.984,5.654,z,2.258,.177,thick+.182,marble)
         B(x*2.997,6.487,z,2.374,.136,thick+.237,ash)
         B(x*2.981,6.694,z,2.498,.139,thick+.391,pale)
         B(x*2.984,6.804,z,2.591,.071,thick+.452,stone)
         if(s<0){
            B(x*3.183,3.57,-4.803,.762,2.987,.074,chalk)
            sign(0,x*3.183,3.57,-4.847,.681,2.843,pi)
         }
         if(far)continue
         // Paired Ionic shafts at each side of the staircase.
         const u=x*1.972,v=s<0?-4.781:4.917
         cylinder(u,v,H+.128,3.856,.247,.219,mat.wall)
         for(let [h,t,d] of [[.094,.107,.29],[.174,.071,.308],[.239,.061,.269],[4.012,.06,.24],[4.088,.099,.272]]){
            cylinder(u,v,H+h,t,d,d,marble)
         }
         B(u,H+4.204,v,.644,.123,.642,stone)
         if(near){
            for(let j of S){
               cylinder(u+j*.238,v,H+4.012,.141,.079,.076,ash)
               a.ball(u+j*.22,H+4.138,v+s*.259,.189,.184,.141,marble,POT)
               a.ball(u+j*.22,H+4.138,v+s*.327,.096,.091,.039,ash,POT)
            }
            for(let h of [1.284,1.364,5.331,5.771,6.341,6.582])B(x*2.983,h,z,2.113+.025*h,.044,thick+.109+.022*h,ash)
         }
      }
      const shape=new T.Shape()
      shape.moveTo(-w,spring);shape.lineTo(-rad,spring)
      const n=near?32:18
      for(let i=1;i<=n;i++){
         const t=pi-pi*i/n;shape.lineTo(rad*cos(t),spring+rad*sin(t))
      }
      shape.lineTo(w,spring);shape.lineTo(w,9.384);shape.lineTo(-w,9.384);shape.closePath()
      const g=new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:thick}).translate(0,0,z-thick*.5)
      k.add(g,mat.wall);g.dispose()
      const outside=z+s*(thick*.5+.034)
      const rim=(r,w,y,depth,col)=>{
         const h=new T.RingGeometry(r,r+w,n,1,0,pi)
         if(s<0)h.rotateY(pi)
         h.translate(0,spring+y,outside+s*depth)
         k.add(h,col);h.dispose()
      }
      rim(rad-.022,.237,0,0,stone)
      rim(rad+.053,.073,0,.009,pale)
      rim(rad+.267,.049,0,.016,ash)
      if(!far)B(0,spring+rad+.094,outside,.211,.489,.226,pale)
      if(near){
         for(let i=1;i<16;i++){
            const t=pi*i/16
            B((rad+.141)*cos(t),spring+(rad+.141)*sin(t),outside+s*.019,.291,.011,.021,ash,0,0,t)
         }
      }
   }
   // Tall barrel ceiling. Ribbed ring and lower lintel terminate each wing.
   const n=near?25:12
   for(let i=0;i<n;i++){
      const t=(i+.5)*pi/n
      B((rad+.055)*cos(t),spring+(rad+.055)*sin(t),.023,2*(rad+.197)*sin(pi/(2*n)),.146,7.592,mat.wall,0,0,t-half)
   }
   for(let s of S){
      slab(3.086*s,7.368,.068,1.794,3.812,7.382)
      B(2.127*s,5.431,.066,.491,.241,7.557,stone)
      B(2.181*s,5.618,.073,.721,.115,7.57,pale)
      B(2.193*s,6.729,.033,.365,.174,7.629,marble)
      if(near){
         B(2.063*s,5.282,-.018,.393,.053,7.598,ash)
         B(2.043*s,6.608,.034,.276,.068,7.626,stone)
      }
   }
}

function crown(a){
   const {T,k,B,panel,near,far,mat,G,R,bar}=a
   B(0,9.377,.059,8.178,.17,9.929,pale)
   B(0,9.463,.057,8.416,.139,10.128,copper)
   B(0,9.756,.044,9.073,.197,10.722,stone)
   B(0,9.853,.039,9.24,.078,10.876,0x52786c)
   for(let s of S){
      const v=[-4.681,9.871,5.503*s],u=[4.681,9.871,5.503*s],top=[0,11.272,.822*s]
      panel([v,u,top],s>0?0x8c3b29:0xb35337,s<0)
      const p=[s*4.681,9.871,5.503],q=[s*4.681,9.871,-5.503],r=[0,11.272,-.822],t=[0,11.272,.822]
      panel([p,q,r,t],s>0?0xb15238:0x8e3f2c,s<0)
      R(...v,...top,.126,0xb95737,7)
      R(...u,...top,.129,0xab4f35,7)
      if(!near)continue
      for(let i=-8;i<=8;i++)B(.493*i,9.602,s*5.003,.181,.213,.683,copper)
      for(let i=-9;i<=9;i++)B(s*4.258,9.611,.518*i,.607,.199,.166,0x788574)
      if(a.eco)continue
      const colors=[0x9e472d,0x974128,0xc25a3b,0x8f3c29,0xb95332],n=17
      for(let i=-n;i<=n;i++){
         const x=i*4.614/n,f=1-abs(x)/4.681
         bar(x,9.917,s*5.504,x,9.917+f*1.393,s*(5.504-4.681*f),.054,colors[abs(i+9)%5],POT)
      }
      for(let i=-20;i<=20;i++){
         const z=i*5.426/20,f=1-max(0,abs(z)-.822)/4.681
         bar(4.68*s,9.918,z,s*4.68*(1-f),9.918+f*1.391,z,.055,colors[abs(i+3)%5],POT)
      }
      for(let i=1;i<14;i++){
         const z=5.503-.334*i,x=4.681-.334*i,y=9.904+.0998*i
         B(0,y,z*s,x*2,.047,.051,0x994529)
         B(x*s,y,0,.053,.051,z*2,0x9c4729)
      }
   }
   R(0,11.338,.949,0,11.338,-.934,.132,0xb34c34,9)
   R(0,11.326,-.044,0,14.947,-.044,.039,steel,6)
   if(near)a.ball(0,14.938,-.044,.116,.121,.118,brass,METAL)
   for(let s of S){
      B(2.471*s,10.661,3.416,.912,1.533,.853,marble)
      B(2.471*s,11.415,3.416,1.023,.103,.991,pale)
      B(2.471*s,11.119,3.854,.533,.312,.033,iron)
   }
}
function wing(a,s){
   const {T,k,B,G,P,bar,panel,sign,mat,cylinder,slab,near,eco,far}=a
   // Stone end rooms retain the offset outlines of the footprint.
   const v=s>0?.224:.179,u=s*12.676,W=3.801
   slab(u,3.298,v,W,6.508,8.583)
   B(u,.611,v,W+.041,1.147,8.663,ash)
   B(u,1.191,v,W+.094,.163,8.71,pale)
   B(u,5.96,v,W+.104,.14,8.736,stone)
   B(u,6.498,v,W+.276,.141,8.917,marble)
   B(u,6.844,v,W+.449,.106,9.034,pale)
   B(u,6.701,v,W+.323,.264,8.927,stone)
   B(7.381*s,5.921,.113,6.867,.989,7.504,mat.wall)
   B(7.344*s,6.372,.114,6.889,.097,7.733,pale)
   B(7.349*s,6.479,.117,6.918,.143,7.826,ash)
   for(let t of S){
      const z=t<0?-3.211:3.413,gz=t<0?-3.621:3.853
      B(s*7.334,1.738,z,6.903,1.104,.394,stone)
      B(s*7.338,2.326,z,6.897,.122,.461,pale)
      B(s*7.337,2.219,z,6.923,.092,.456,ash)
      B(s*7.349,5.438,z,6.999,.104,.721,ash)
      B(s*7.363,5.573,z,7.131,.138,.747,pale)
      if(!far)for(let x of front){
         cylinder(s*x,z,2.286,2.983,.188,.166,mat.wall)
         B(s*x,5.328,z,.512,.189,.537,marble)
         if(near){
            cylinder(s*x,z,5.123,.115,.204,.201,pale)
            cylinder(s*x,z,2.387,.081,.241,.233,stone)
            for(let v of S){
               a.pill(s*x+.16*v,5.235,z+t*.218,.178,.107,.176,stone,POT,0,half)
               a.pill(s*x+.16*v,5.235,z+t*.287,.089,.031,.087,ash,POT,0,half)
            }
         }
      }
      // Apron over the balusters spans the three arches; impost blocks
      // at the end caps are set farther out than the wing balustrade.
      B(7.371*s,7.347,gz,6.889,.153,.442,pale)
      B(7.379*s,7.454,gz,6.894,.074,.49,stone)
      B(u,7.709,v+t*4.274,3.947,.143,.452,pale)
      for(let j=0;j<=3;j++){
         const x=s*(4.194+j*2.153)
         B(x,6.959,gz,.373,.898,.376,stone)
         B(x,7.454,gz,.513,.156,.494,pale)
         if(j===3||far)continue
         for(let i=1;i<=4;i++){
            const U=x+s*(.106+i*.379)
            if(near)a.item('spindle',U,6.915,gz,.219,.741,.218,pale,POT)
            else B(U,6.898,gz,.104,.744,.132,pale)
         }
      }
      B(u,6.986,v+t*4.33,3.859,.116,.473,stone)
      for(let x of [.97,-.97]){
         if(near)for(let i=-1;i<3;i++)a.item('spindle',u+x+.376*i-.181,7.33,v+t*4.282,.219,.66,.216,pale,POT)
         B(u+x*1.806,7.376,v+t*4.274,.421,.839,.491,marble)
      }
      if(near)for(let j=0;j<3;j++){
         B(s*(4.773+j*2.391),1.732,z+t*.211,2.241,.754,.031,marble)
      }
      const side=v+t*4.307
      B(u,3.922,side,1.346,2.476,.138,stone)
      B(u,3.917,side+t*.081,1.07,2.176,.052,slate)
      B(u,3.889,side+t*.113,.999,2.078,.045,teal)
      if(near){
         for(let i of S){
            B(u+i*.586,3.937,side+t*.147,.119,2.403,.142,pale)
            B(u,3.934+i*1.146,side+t*.13,1.439,.152,.153,marble)
         }
         for(let i=-4;i<=4;i++)for(let r of S){
            const h=i*.354
            let x=max(-.48,(-1.011-h)*.724),X=min(.48,(1.011-h)*.724)
            if(X-x>.064)bar(u+x*r,3.889+h+x/.724,side+t*(.169+.016*r),u+X*r,3.889+h+X/.724,side+t*(.169+.016*r),.012,iron,METAL)
         }
      }
   }
   B(s*14.522,7.678,v,.404,.143,8.411,pale)
   B(s*14.598,6.901,v,.384,.106,8.553,stone)
   if(near){
      for(let i=0;i<22;i++)a.item('spindle',s*14.447,7.281,v-3.857+i*.366,.206,.687,.198,marble,POT)
      for(let i=0;i<4;i++){
         B(s*(4.621+i*1.866),5.348,.106,.127,.157,6.932,stone)
      }
      for(let j=0;j<3;j++){
         const x=(front[j]+1.043)*s
         const z=-3.839
         B(x,4.371,z,1.692,.082,1.971,slate,0,-.891)
         B(x,3.603,-4.467,1.713,.187,.059,0x222129)
         if(j===1)sign(1,x,3.601,-4.505,.365,.101,pi)
         for(let y of S)bar(x+.792*y,5.012,-3.349,x+.792*y,3.566,-4.484,.014,black,METAL)
      }
      for(let i of S){
         B(10.761*s+i*.023,3.078,.292,.052,3.451,1.539,i===1?walnut:oak)
      }
      for(let i of S)B(10.682*s,3.034,.268+i*.873,.128,3.524,.142,oak)
      B(10.684*s,4.779,.29,.131,.137,1.888,walnut)
      B(10.61*s,2.489,.733,.127,.236,.067,brass)
   }
}

function foot(a){
   const {k,B,G,R,panel,near,mat,slab,bar,cylinder}=a
   B(0,.612,.112,21.733,1.197,6.935,stone)
   for(let s of S){
      B(0,.62,s<0?-4.036:4.167,7.943,1.203,s<0?1.497:1.286,ash)
   }
   B(0,H-.052,.119,21.694,.104,6.914,mat.floor)
   B(0,H-.045,-4.061,7.915,.09,1.438,mat.floor)
   B(0,H-.055,4.211,7.819,.11,1.248,mat.floor)
   for(let j=0;j<N;j++){
      const z=NOSE+(j+.5)*TREAD,y=RISE*(j+1)
      B(0,y*.5,z,4.083,y,TREAD-.0008,j%2?ash:0x9f958b)
      if(near){
         B(0,y-.047,z-.174,4.078,.042,.043,marble)
         B(0,y-.006,z-.127,4.074,.016,.043,0x837f79)
      }
   }
   for(let s of S){
      const u=.813*s
      slab(2.443*s,.623,-5.926,.794,1.211,2.309)
      B(2.431*s,1.244,-5.912,.898,.138,2.334,marble)
      if(!near)continue
      R(u,.944,NOSE-.176,u,.944+H,top+.021,.026,steel,8)
      for(let j of [0,3,6]){
         const z=NOSE+(j+.512)*TREAD
         R(u,.171*(j+1),z,u,.915+(j+.968)*RISE,z,.023,steel,7)
         cylinder(u,z,.181*(j+1),.027,.059,.054,steel,9)
      }
      R(u,H+.064,top+.014,u,H+.94,top+.014,.022,steel,8)
      for(let j of [0,2,4,6]){
         const z=NOSE+(j+.59)*TREAD
         a.item('cup',1.948*s,(j+1)*RISE+.132,z,.174,.273,.175,brass,METAL)
         a.pill(1.948*s,(j+1)*RISE+.269,z,.168,.024,.168,amber,LAMP)
      }
   }
   B(0,H+.451,3.683,5.148,.961,.226,green)
   B(0,H+.978,3.628,5.112,.11,.285,pale)
   if(!near)return
   function shutters(x,z,w,y,h){
      for(let s of S){
         B(x+s*w*.497,y,z,.072,h,.103,green)
         B(x,y+s*h*.496,z,w,.072,.103,green)
      }
      B(x,y,z,.064,h-.026,.107,green)
      const N=a.eco?12:20
      for(let j=0;j<N;j++){
         const top=y-h*.5+.079+j*(h-.127)/N
         a.box(x,top,z-.062,w-.101,h*.83/N,.042,shadeGreen(j),SLAT,0,-.316)
      }
   }
   const shadeGreen=i=>i%3===0?0x9fae96:i%3===1?0xa7b79c:0xabbca6
   for(let i=0;i<3;i++)shutters(-1.625+1.633*i,3.639,1.606,3.731,2.591)
   for(let s of S)for(let j=0;j<3;j++){
      const x=s*(front[j]+1.057)
      shutters(x,3.363,1.812,3.781,2.739)
   }
   for(let s of S){
      const x=s*3.056
      B(x,3.269,3.311,1.143,3.858,.742,green)
      for(let y of [2.244,3.997]){
         B(x,y,2.921,.933,1.554,.063,0x899886)
         B(x,y,2.875,.814,1.411,.041,green)
      }
   }
}

function patioDetails(a){
   const {T,k,B,G,R,bar,box,ball,pill,item,near,eco,panel,mat}=a
   // Low iron enclosure and strings of warm bulbs. Arch approach left
   // entirely open, as is the break beside the throwing line.
   for(let s of S){
      B(8.974*s,.381,-9.014,11.313,.669,.044,black)
      B(14.619*s,.408,-6.617,.072,.762,4.743,charcoal)
      B(3.318*s,.397,-5.699,.069,.727,2.829,charcoal)
      for(let i=0;i<6;i++){
         const x=(3.34+2.254*i)*s
         B(x,.416,-9.048,.081,.819,.096,iron)
      }
      if(near){
         for(let j=0;j<66;j++){
            const x=s*(3.438+j*.17)
            box(x,.401,-9.047,.076,.636,.028,0x3c3832,METAL)
            box(x,.49,-9.064,.013,.289,.011,steel,METAL)
         }
         for(let j=0;j<=4;j++){
            const x=s*(3.559+2.689*j)
            B(x,1.194,-6.068,.048,2.354,.046,black)
            if(j===4)continue
            const n=eco?5:8
            for(let i=0;i<n;i++){
               const t=i/n,v=(i+1)/n
               const x0=x+s*2.689*t,x1=x+s*2.689*v
               const y0=2.339-.319*sin(pi*t),y1=2.339-.319*sin(pi*v)
               bar(x0,y0,-6.078,x1,y1,-6.078,.008,black,METAL)
               if(i%2){
                  box(x0,y0-.038,-6.078,.034,.089,.029,black,METAL)
                  ball(x0,y0-.097,-6.078,.084,.108,.088,0xffc77f,LAMP)
               }
            }
         }
      }
   }
   for(let [x,z] of umbrellas){
      const n=near?10:6,r=1.044
      B(x,1.066,z,.052,2.116,.054,oak)
      for(let i=0;i<n;i++){
         const t=i*tau/n,q=(i+1)*tau/n
         const X=x+r*cos(t),Z=z+r*sin(t),u=x+r*cos(q),v=z+r*sin(q)
         const p=[X,2.214,Z],b=[x,2.531,z],c=[u,2.214,v]
         panel([p,b,c],i%2?0xc6e0e0:0xe8ebdc)
         panel([p,c,b],0x93acae)
         panel([p,c,[u,2.139,v],[X,2.139,Z]],azur)
         if(near)bar(x,2.486,z,X,2.198,Z,.008,steel,METAL)
      }
      if(near)ball(x,2.552,z,.116,.101,.114,brass,METAL)
   }
   const cx=(wall+launch)*.5,length=launch-wall
   B(cx,.061,trayZ,length,.114,pitch*2,0x367274)
   for(let s of S){
      B(cx,.162,trayZ+s*(pitch+.061),length+.301,.29,.114,walnut)
      B(cx,.316,trayZ+s*(pitch+.061),length+.279,.042,.146,oak)
   }
   for(let x of [wall,launch])B(x+(x===wall?-.06:.06),.144,trayZ,.123,.288,pitch*2,oak)
   B(launch-.603,.312,trayZ+.943,.614,.051,.156,oak)
   B(-8.687,.439,-6.576,8.429,.089,.477,0x97a181)
   for(let i=-2;i<=2;i++)B(-8.687+i*2.048,.217,-6.576,.076,.434,.385,black)
   if(near){
      for(let i=0;i<5;i++){
         const x=-5.037-1.782*i
         box(x,.132,trayZ+pitch*.839,.093,.012,.033,linen,LINEN)
      }
      for(let j=0;j<3;j++)box(-8.685,.481,-6.749+j*.182,8.371,.037,.139,0xb3bc91,TIMBER)
   }
}

function chairModel(a,q){
   const {G,box,ball,pill,item,bar,eco}=a
   const {x,z,y,yaw,stool}=q
   const h=stool?.709:.441,w=stool?.167:.179
   G(x,y,z,yaw,()=>{
      if(stool)box(0,h,0,.337,.047,.332,charcoal,METAL)
      else{
         pill(0,h,0,.428,.059,.436,black,TIMBER)
         pill(0,h+.029,0,.394,.038,.398,q.y===0?teal:0x13708a,VELOUR)
         for(let s of S)bar(w*s,h,-.154,.174*s,h+.303,-.203,.016,black,TIMBER)
         const n=eco?5:8
         for(let i=0;i<n;i++){
            const t=i*pi/n,u=(i+1)*pi/n
            bar(.174*cos(t),h+.297+.129*sin(t),-.204,.174*cos(u),h+.297+.129*sin(u),-.204,.014,black,TIMBER)
         }
         bar(-.153,h+.241,-.199,.153,h+.241,-.199,.015,black,TIMBER)
      }
      for(let s of S){
         for(let v of S)bar(w*.971*s,.015,w*v,w*.764*s,h-.013,w*.731*v,.016,black,METAL)
         bar(.145*s,.232,-.157,.148*s,.232,.157,.011,black,METAL)
         if(stool)box(0,.236,w*.881*s,w*1.873,.028,.031,black,METAL)
      }
   })
}
function pizza(a,x,y,z,r){
   const {pill,ball,box,item,eco}=a
   pill(x,y+.017,z,.352,.042,.354,0xb57737,FOOD)
   pill(x,y+.039,z,.302,.021,.303,0xa03521,FOOD)
   for(let j=0;j<(eco?6:11);j++){
      const t=j*2.39996,d=.035+.106*r()
      const c=j%3===0?0xfaefd2:j%3===1?0x4c2f24:0xde6633
      ball(x+cos(t)*d,y+.054,z+sin(t)*d,.059,.019,.063,c,FOOD,t)
      if(!eco&&j%2===0)item('leaf',x+cos(t+.87)*d,y+.062,z+sin(t+.87)*d,.032,.046,.031,leaf,LEAF,t,half)
   }
}
function settings(a,x,y,z,yaw,r,food=false){
   const {G,eco,box,pill,ball,item}=a
   G(x,y,z,yaw,()=>{
      const c=r()>.5?chalk:linen
      if(food)pizza(a,0,.009,0,r)
      else{
         pill(0,.017,0,.236,.024,.237,c,POT)
         pill(0,.031,0,.197,.008,.198,bright,POT)
         box(-.029,.049,.007,.067,.023,.143,chalk,LINEN,.186)
         box(-.028,.065,.014,.076,.007,.012,slate,LINEN,.186)
      }
      if(!eco){
         for(let s of S){
            box(.154*s,.01,.029,.009,.012,.133,steel,METAL)
            ball(.154*s,.011,.107,.023,.014,.056,steel,METAL)
         }
         const u=.183,v=.123
         if(r()>.37){
            pill(u,.011,v,.069,.012,.07,glass,GLASS)
            pill(u,.068,v,.009,.103,.009,glass,GLASS)
            item('cup',u,.136,v,.081,.095,.082,r()>.5?0xaa5725:0x83231f,GLASS)
         }else pill(u,.069,v,.079,.138,.076,0x8caaa8,GLASS)
      }
   })
}
function dining(a,t){
   const {box,pill,bar,near,eco,k,B,G}=a
   const {x,z,y,w,d,layout,j}=t,h=y+.759,r=k.rng(50183+j*227)
   if(!near)return
   const outside=layout==='terrace',side=outside||layout==='east'
   const c=outside?0x95724b:j%3===0?0xb08051:oak
   box(x,h-.034,z,w,.068,d,c,TIMBER)
   if(!outside&&j%3!==0)box(x,h+.004,z,w-.024,.012,d-.026,pale,POT)
   if(outside){
      bar(x,y+.097,z,x,h-.061,z,.052,black,METAL)
      for(let i of S)box(x,y+.056,z,.596,.052,.054,iron,METAL,i*.642)
   }else{
      pill(x,y+.041,z,.359,.076,.373,iron,METAL)
      pill(x,y+.36,z,.083,.664,.085,iron,METAL)
   }
   if(!eco||j%2===0){
      if(side){
         for(let s of S)settings(a,x+.284*s,h+.014,z,-s*half,r,j%4===0&&s===1)
      }else{
         for(let s of S)settings(a,x+.232*s,h+.013,z,z>0?pi:0,r,j%5===0&&s===1)
      }
      const u=x+(side?0:.033),v=z+(side?.206:-.223)
      pill(u,h+.068,v,.074,.122,.077,j%4===0?0x68844b:chalk,POT)
      if(!eco){
         for(let s of S)bar(u,h+.115,v,u+.054*s,h+.224,v,.007,leaf,LEAF)
         for(let s of S)a.item('leaf',u+.061*s,h+.219,v,.075,.089,.072,leaf,LEAF,-s,-.194,-s*.47)
      }
   }
}
function centre(a){
   if(!a.near)return
   const {box,pill,item,ball,bar,k,eco}=a
   const z=.337,h=H+.788,r=k.rng(971047)
   item('circle',0,h-.044,z,2.043,.088,2.047,0x6f4932,TIMBER)
   item('circle',0,h-.091,z,1.908,.052,1.912,walnut,TIMBER)
   item('circle',0,H+.367,z,.916,.733,.919,walnut,TIMBER)
   for(let i=0;i<8;i++){
      const t=pi*(i+.5)/4
      settings(a,.753*sin(t),h,z+.753*cos(t),t+pi,r,i===2||i===6)
   }
   for(let s of S){
      const x=.447*s
      item('cup',x,h+.056,z,.361,.114,.357,teal,POT)
      for(let i=0;i<6;i++){
         const t=i*2.39996
         ball(x+.082*sin(t),h+.129+(i%2)*.043,z+.118*cos(t),.096,.109,.097,i%2?0xe9b740:0x85a237,FOOD,t)
      }
   }
   item('circle',0,h+.327,z,.281,.648,.283,0xd1e0d9,GLASS)
   pill(0,h+.653,z,.302,.041,.303,glass,GLASS)
   for(let i=0;i<(eco?14:27);i++){
      const t=i*2.399963,d=.333+r()*.756
      const x=d*sin(t),Z=z+d*cos(t),Y=h+1.161+r()*.748
      bar(r()*.119-.071,h+.512,z,x*.443,Y-.466,z+(Z-z)*.531,.009,walnut,TIMBER)
      bar(x*.443,Y-.466,z+(Z-z)*.531,x,Y,Z,.007,walnut,TIMBER)
      for(let j=0;j<(eco?7:18);j++){
         const u=x+.55*(r()-.5),v=Z+.584*(r()-.5),w=Y+.524*(r()-.5)
         item('leaf',u,w,v,.096,.151,.067,[0x54792c,0x81a744,0x3a642a,0x43612a,0x5f882c][j%5],LEAF,t+j,.618-r()*1.166,.343)
         if(j%6===1)ball(u,w+.061,v,.047,.045,.046,linen,FOOD,t)
      }
   }
   for(let {x,z,s} of booths){
      box(x,H+.219,z,6.677,.389,.518,walnut,TIMBER)
      box(x,H+.442,z,6.687,.117,.577,blue,VELOUR)
      box(x,H+.756,z+.226*s,6.757,.624,.087,blue,VELOUR)
      box(x,H+1.11,z+.225*s,6.824,.063,.046,iron,METAL)
      if(!eco)for(let i=0;i<9;i++){
         const u=x-3.188+.795*i
         box(u,H+.759,z+.177*s,.019,.587,.021,teal,VELOUR)
      }
   }
   box(1.314,H+.548,-3.514,.962,1.071,.605,0x875433,TIMBER)
   box(1.314,H+1.109,-3.513,1.024,.06,.635,walnut,TIMBER)
   for(let i=0;i<12;i++)box(.859+i*.082,H+.536,-3.824,.022,1.023,.028,0x603f28,TIMBER)
   box(1.298,H+1.229,-3.443,.33,.199,.029,black,METAL,0,-.309)
   box(1.583,H+1.157,-3.571,.258,.031,.299,linen,LINEN)
   a.sign(2,1.583,H+1.178,-3.571,.242,.282,pi,-half)
}

function pantry(a){
   const {near,k,B,eco,box,pill,item,bar,ball}=a
   B(6.658,H+.51,1.289,5.667,1.014,.662,oak)
   B(6.663,H+1.029,1.276,5.829,.089,.809,pale)
   B(9.298,H+.511,2.089,.516,1.01,.979,walnut)
   B(6.727,H+.546,2.982,5.613,1.099,.622,walnut)
   if(!near)return
   // Door panels and beveled brass mirrors at the end of each dining wing.
   for(let s of S){
      const u=s*10.601
      for(let v of S){
         const Z=.29+v*.367
         box(u,H+1.716,Z,.078,3.356,.698,walnut,TIMBER)
         box(u-s*.049,H+1.684,Z,.033,2.958,.547,0x533024,TIMBER)
         box(u-s*.092,H+1.178,.292+v*.116,.034,.322,.068,brass,METAL)
         const x=u-s*.029,y=H+1.819,z=.155+v*1.966
         box(x,y,z,.044,1.321,.879,iron,15)
         const points=[[-.449,-.541],[-.322,-.671],[.322,-.671],[.449,-.541],[.449,.541],[.322,.671],[-.322,.671],[-.449,.541]]
         for(let i=0;i<8;i++){
            const [a,b]=points[i],[A,B]=points[(i+1)%8]
            bar(x-s*.054,y+b,z+a,x-s*.054,y+B,z+A,.043,brass,METAL)
            bar(x-s*.014,y+b*1.047,z+a*1.053,x-s*.014,y+B*1.047,z+A*1.053,.024,walnut,TIMBER)
         }
      }
   }
   const r=k.rng(59347)
   box(6.628,H+.122,.937,5.761,.179,.093,walnut,TIMBER)
   box(6.631,H+.937,.913,5.782,.081,.081,walnut,TIMBER)
   for(let i=0;i<9;i++){
      const x=4.115+i*.626
      box(x,H+.532,.944,.519,.66,.069,0xa36b43,TIMBER)
      box(x+.336,H+.543,.927,.052,.789,.067,walnut,TIMBER)
      if(i%3===0)pizza(a,x,H+1.075,1.244,r)
      else{
         for(let j=0;j<2;j++){
            const u=x+j*.134
            pill(u,H+1.087,1.162,.069,.014,.07,glass,GLASS)
            pill(u,H+1.146,1.162,.015,.107,.013,glass,GLASS)
            item('cup',u,H+1.236,1.163,.093,.098,.091,j?0xc67e32:0x829595,GLASS)
         }
      }
   }
   bar(3.861,H+.112,.696,9.473,H+.112,.696,.022,brass,METAL)
   for(let j=0;j<5;j++)bar(3.872+j*1.39,H+.112,.695,3.872+j*1.39,H+.102,.959,.018,brass,METAL)
   for(let l=0;l<3;l++){
      const z=2.642+l*.193,h=H+1.087+l*.149
      box(6.774,h,z,5.642,.097,.228,0x895a39,TIMBER)
      const n=eco?14:26
      for(let i=0;i<n;i++){
         const x=4.006+i*5.45/(n-1)+r()*.023
         const d=.081+r()*.047,b=.267+r()*.137,c=[0xaa6329,0x526441,0x65352b,0x365143,0x779693,0xb29351,0x384435,0x5c4336][(l*13+i)%8]
         item('bottle',x,h+.052+b*.5,z,d,b,d,c,GLASS)
         pill(x,h+.051+b*.331,z,d+.006,b*.217,d+.006,[linen,0xf2c06f,green,ash,0x96392b][(i+l)%5],LINEN)
         if(!eco)pill(x,h+.047+b,z,.047,.039,.048,i%2?brass:black,METAL)
      }
   }
   for(let j=0;j<9;j++){
      const x=4.142+j*.192,h=H+1.069,z=1.554
      pill(x,h+.104,z,.144,.208,.143,[0xf19125,0xa16438,0x938748,0x435738,0x774642][j%5],GLASS)
      pill(x,h+.214,z,.15,.042,.149,steel,METAL)
   }
   for(let i=0;i<3;i++){
      const x=8.088+i*.238,z=1.453
      pill(x,H+1.271,z,.064,.421,.061,steel,METAL)
      pill(x,H+1.454,z-.044,.086,.157,.084,brass,METAL,0,half)
      pill(x,H+1.55,z-.074,.051,.126,.048,walnut,TIMBER)
   }
}
function fixtures(a){
   const {k,B,near,eco,R,box,bar,item,pill,ball,mat}=a
   const h=5.969,z=-3.462
   R(0,h+.538,z,0,8.817,z,.017,black,6)
   if(!near)return
   function lantern(H,Z,w){
      const n=6
      for(let j=0;j<n;j++){
         const t=j*tau/n,u=(j+1)*tau/n,c=(t+u)*.5
         const x=w*sin(t),v=Z+w*cos(t),X=w*sin(u),V=Z+w*cos(u)
         box((x+X)*.5,H,(v+V)*.5,w-.018,w*1.366,.03,0xffe4a7,LAMP,c)
         bar(x,H-w*.714,v,x,H+w*.714,v,.018,iron,METAL)
         for(let s of S){
            bar(x,H+s*w*.692,v,X,H+s*w*.692,V,.022,iron,METAL)
            bar(x,H+s*w*.688,v,x*.379,H+s*w*1.157,Z+(v-Z)*.379,.017,iron,METAL)
         }
      }
      for(let s of S){
         a.item('cup',0,H+s*w*.887,Z,w*1.708,w*.449,w*1.71,0xf2d193,LAMP,0,s<0?0:pi)
         pill(0,H+s*w*1.131,Z,w*.658,w*.089,w*.656,iron,METAL)
      }
   }
   lantern(h,z,.542)
   lantern(6.194,2.612,.446)
   bar(0,6.698,2.612,0,8.81,2.612,.019,black,METAL)
   for(let s of S){
      for(let i=0;i<2;i++)for(let j of S){
         const x=s*(5.147+i*3.663),z=1.316*j,h=4.631
         bar(x,h,z,x,5.433,z,.019,iron,METAL)
         pill(x,h+.143,z,.113,.166,.112,brass,METAL)
         for(let k=0;k<(eco?4:6);k++){
            const t=k*tau/(eco?4:6)
            const u=x+.39*sin(t),v=z+.39*cos(t)
            bar(x,h+.171,z,u,h+.17,v,.018,black,METAL)
            bar(u,h+.192,v,u,h-.079,v,.012,black,METAL)
            ball(u,h-.147,v,.234,.246,.226,0xffe2a3,LAMP)
            pill(u,h-.042,v,.186,.067,.185,brass,METAL)
         }
         ball(x,h-.17,z,.247,.241,.245,0xffdf96,LAMP)
      }
      for(let j of S)for(let t of S){
         const x=s*(7.304+j*1.793),z=t*2.022
         box(x,5.167,z,1.776,.087,.159,steel,METAL)
         for(let i of S)bar(x+.617*i,5.127,z,x+.617*i,5.43,z,.009,steel,METAL)
      }
      if(!eco)for(let j of S){
         const x=s*9.074,z=2.84*j
         bar(x,4.967,z,x,5.44,z,.019,black,METAL)
         pill(x,4.951,z,.206,.102,.203,black,METAL,0,half)
         for(let i=0;i<12;i++){
            const t=i*pi/6,u=(i+1)*pi/6
            bar(x+.211*cos(t),4.951+.211*sin(t),z,x+.211*cos(u),4.951+.211*sin(u),z,.009,iron,METAL)
            bar(x+.04*cos(t),4.951+.04*sin(t),z,x+.211*cos(t),4.951+.211*sin(t),z,.004,iron,METAL)
         }
      }
      for(let j of S){
         const x=1.769*s,z=j*1.884
         B(x,5.23,z,.12,.098,1.314,steel)
      }
   }
}

function model(k,b,lod){
   const a=kit(k,b,lod),data={}
   if(a.near)scenes.set(k.parent,data)
   steps(k,function pavilionArch(){arch(a)},function pavilionRoof(){crown(a)},
      function westWing(){wing(a,-1)},function eastWing(){wing(a,1)},
      function entry(){foot(a)},function westPatio(){patioDetails(a)},
      function pavilionBar(){pantry(a)},function pendants(){fixtures(a)})
   if(!a.near)return
   for(let i=0;i<seats.length;i+=6)steps(k,function seatSection(){
      for(let j=i;j<min(i+6,seats.length);j++)chairModel(a,seats[j])
   })
   for(let i=0;i<tables.length;i+=3)steps(k,function placeSettings(){
      for(let j=i;j<min(i+3,tables.length);j++)dining(a,tables[j])
   })
   steps(k,function centrepiece(){centre(a)},function stock(){a.deliver()},function gameArea(){newCourt(k,data,a.mat)})
}
L.unionPavilion={
   label:'Union Square Pavilion · Bocce USQ (2018)',bins:[],lon:-73.9903291008273,lat:40.73587687951276,north:29,
   h:15,w:31,depth:19,phased:true,phaseMid:true,phaseFar:true,nearRange:114,midRange:235,
   init(k,b){
      const c=cos(b.ry),s=sin(b.ry)
      b.x+=X*c+Z*s;b.z+=Z*c-X*s;b.ry+=A
   },
   block,
   build(k,b,lod){k.group(b.x,F,b.z,b.ry,()=>model(k,b,lod))},
   prepareView(group,eye,site){
      const data=scenes.get(group)
      if(!data?.draw)return
      const [x,z]=site.toLocal(eye.x,eye.z)
      if(!data.props)data.props=group.children.filter(m=>m.userData.koreaShop===1016108)
      const show=x*x+z*z+(eye.y-site.Y)**2<2187
      for(let o of data.props)o.visible=show
      data.draw(x,z,eye.y)
   }
}
const people=[
   [1.298,-2.832,plate,pi,0,'register'],[6.27,2.076,plate,pi,0,'clerk'],
   [-6.491,-2.569,plate,0,.487,'diner'],[-8.01,2.76,plate,pi,.487,'diner']
]
for(let id of [0,1,4,5,7,10,11,18,19,22,26,29,33,34,38,43]){
   const q=seats[id]
   people.push([q.x,q.z,F+q.y,q.yaw,q.stool?.744:.486,'diner'])
}
window.UnionPavilion={active:true,attach,stop,walk,people}
if(L.union)attach(L.union)
})()
