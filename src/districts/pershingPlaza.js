// The two pedestrian plazas beside the Park Avenue Viaduct as completed in
// May 2025. Centre on the bridge, 121.27 m south and .37 m east of GCT.
;(()=>{
'use strict'
const {PI,abs,sin,cos,max,min,floor,hypot,atan2}=Math,tau=2*PI,half=PI/2,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862
const granite=0x928d83,river=0xa19c92,stone=0xc8c2b5,brass=0xc19455,oak=0xa26738,deep=0x232722,
  linen=0xffefd2,metal=0x514d45,tin=0xa5a5a0,iron=0x383831,jade=0x203a32,vermilion=0xbf3321,
  chrome=0xc7c7be,dark=0x211e1a,bark=0x625542,leaf=0x577432
const L=window.Landmarks||={}
const clip=x=>max(0,min(1,x))
// The front edge at 42nd is 1.5 m in front of the former curb.
// Keep a real opening for the city's five warning panels and their
// side slopes. A short bevel rises the last 4 cm to the granite.
const front=-36.064,top=front+1.83,landing=top+.615,throat=4.58
function lip(x,z){
   if(z<front||z>=landing||abs(x)>throat)return .041
   if(z>=top)return .0038+.0372*(z-top)/(landing-top)
   return -.1415*clip(min((top-z)/1.7,(4.435-abs(x))/.745))
}
// Shared geometry, walking and contact shadows all use this layout. Keep
// both through routes and the mouths of both terrace ramps unobstructed.
const round=[],chairs=[],stands=[],beds=[],grove=[],awnings=[]
const counters=[],bounds=[],bistro=[]
function table(x,z,phase,setback=false){
   const d=setback?.573:.62
   ;(setback?bistro:round).push([x,z,phase])
   for(const t of S)chairs.push([x+sin(phase)*d*t,z+cos(phase)*d*t,phase+(t>0?PI:0),setback])
}
for(let i=0;i<13;i++){
   const z=-26.48+i*4.333
   table(i%3===1?-15.245:-13.974,z,.124+sin(i*1.296)*.749)
}
for(let j=0;j<6;j++){
   const z=-22.01+j*8.281
   for(let i=0;i<3;i++)table(i===1?11.954:13.265,z+2.657*(i-1),.083+sin(j*5.555+i)*.659)
}
for(let j=0;j<5;j++)grove.push([13.304,-26.517+j*8.281,.952+j%2*.095])
// Keep the central cross-aisle clear and place the fifth well by 41st.
grove[4][1]=23.515
for(let j=0;j<11;j++){
   const z=-13.94+j*2.926
   if(j===5)continue
   for(const x of [-6.068,-8.982])table(x,z,0,true)
   awnings.push([-8.98,z,j<6?0:1])
}
for(let j=0;j<9;j++)beds.push([-10.084,-14.63+j*3.75,.585,3.478,0])
for(const s of S){
   const z=s>0?17.41:-15.99
   for(let i=0;i<4;i++)beds.push([-5.971-.322*sin(i*1.029),z+s*(1.164+i*3.028),1.349,2.994,1])
   for(let j=0;j<3;j++)stands.push([s>0?-10.481:-10.503,z+s*(3.551+j*3.171),.641])
}
for(const [x,z,r] of [[13.05,28.14,.681],[11.743,-28.29,.629],[-13.654,-29.997,.727],[-14.771,28.732,.692]])stands.push([x,z,r])
const terrace=-.011
function platform(x,z,base){
   if(x< -10.41||x> -4.887||z< -23.757||z>24.896)return null
   if(z< -16.047||z>17.41){
      if(x< -9.678||x> -7.69)return null
      const f=z<0?(z+23.757)/7.71:(24.896-z)/7.486
      return base+max(.011,terrace-base)*f
   }
   return terrace
}
const circle=(x,z,r)=>bounds.push([x,z,r*r])
for(const [x,z] of round.concat(bistro))circle(x,z,.486)
for(const [x,z] of chairs)circle(x,z,.346)
for(const [x,z,r] of stands)circle(x,z,r+.082)
for(const [x,z] of grove)circle(x,z,.228)
for(const s of S){
   const z=s<0?-34.754:32.429
   for(let j=0;j<17;j++)counters.push([j<4?[.643,1.507,2.417,3.961][j]:.883+j*.972,z])
   for(const x of [-.643,-1.507,-2.417,-3.961])counters.push([x,z])
   for(let j=0;j<10;j++)counters.push([-5.251-j*1.054,z+.048])
}
for(let i=0;i<19;i++)counters.push([15.761,-31.801+i*3.421])
for(const [x,z] of counters)circle(x,z,.183)
function blocked(x,z){
   if(z< -35.21||z>33.27||x< -17.129||x>16.96)return false
   if(window.PershingCafe&&x> -5.292&&x<5.292&&z> -30.039&&z<28.731)return window.PershingCafe.block(x,z)
   if(x> -10.611&&x< -4.901&&z> -16.217&&z<17.57){
      if(x< -9.558||(z< -15.573||z>16.963)&&(x< -9.442||x> -7.91))return true
   }
   if(x> -9.892&&x< -4.994&&((z> -27.981&&z< -15.713)||(z<29.517&&z>17.126))){
      if(x> -7.926||x< -9.442&&abs(z)<(z>0?24.885:23.796))return true
   }
   // A single broad phase before checking the small seats.
   if(x> -4.902&&x<9.211&&abs(z)<31.3)return false
   for(let j=0;j<bounds.length;j++){
      const q=bounds[j],v=z-q[1]
      if(v*v<q[2]&&(x-q[0])**2+v*v<q[2])return true
   }
   return false
}
const ot=window.PershingPlaza=L.pershingPlaza={
 label:'Pershing Square Plaza',lon:-73.977930793796,lat:40.751770140308,north:29,w:42,depth:72,h:11,
 bins:[],nearRange:126,midRange:367,phased:true,phaseMid:true,
 init(k,b){
   const h=k.height||(()=>0),Y=h(X,Z),c=cos(b.ry),s=sin(b.ry)
   this.offset=Y-h(b.x,b.z)
   this.grade=(x,z)=>h(b.x+x*c+z*s,b.z-x*s+z*c)-Y+lip(x,z)
 },
 walk(x,z){
   if(z<front||z>33.751||x< -17.753||x>16.937)return null
   const base=this.grade(x,z)
   if(window.PershingCafe&&abs(x)<5.248&&z>=-30.825&&z<=28.278)return (window.PershingCafe.walk(x,z,base)??base)+this.offset
   return (platform(x,z,base)??base)+this.offset
 },
 block:blocked,round,chairs,bistro,
 build(k,b,lod){
   if(lod>1)return
   const y=this.offset,g=this.grade
   k.group(b.x,y,b.z,b.ry,()=>{
      const shared=k.shared.pershing||={}
      shared.inv ||= new k.T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(X,Z)||0,b.z).invert()
      const phase=k.phases||((f)=>f())
      phase(function squareArt(){
         if(!lod&&!shared.art){
            const sheet=artwork(k)
            phase(function finishedGarden(){shared.art=sheet})
         }
         shared.occlusion ||= shadow(k)
      })
      phase(function graniteSquare(){
         const kit=window.PlazaLobby.kit(k,b,shared,0,shared.art,paint)
         build(k,b,lod,kit,g,phase,shared)
      })
      if(window.PershingCafe)phase(function centralCafe(){
         window.PershingCafe.build(k,b,shared,g,lod,phase)
      })
   })
 }
}


function artwork(k){
   return k.paintSteps(1024,1024,function* plazaSheets(c){
      const r=k.rng(5172)
      c.fillStyle='#e6e1d2';c.fillRect(0,0,256,368)
      c.fillStyle='#36524a';c.fillRect(3,3,250,81)
      c.fillStyle='#f7f3e2';c.textAlign='center';c.font='bold 22px Georgia'
      c.fillText('Pershing Square',128,36,219)
      c.font='17px Arial';c.fillText('PUBLIC   PLAZA',128,64)
      c.fillStyle='#2e332b';c.font='bold 14px Arial';c.fillText('Welcome to East Midtown',128,119)
      c.font='12px Arial'
      for(const [j,line] of ['Open daily','Please keep the path clear','Seating is free for everyone','No smoking or open flames','Help keep our plaza clean'].entries())c.fillText(line,128,157+j*21)
      for(let i=0;i<4;i++){
         const x=38+i*60
         c.lineWidth=3;c.strokeStyle='#9a4931'
         c.beginPath();c.arc(x,287,17,0,tau);c.moveTo(x-12,275);c.lineTo(x+12,299);c.stroke()
         c.fillStyle='#332d2a';c.font='bold 14px Georgia';c.fillText(['P','S','B','F'][i],x,292)
      }
      c.fillStyle='#254235';c.fillRect(0,333,256,36);c.fillStyle='#fff';c.font='bold 13px Arial'
      c.fillText('Grand Central Partnership',128,354)
      // Menus and a raised emerald dedication plate.
      c.fillStyle='#20352c';c.fillRect(259,0,508,141);c.strokeStyle='#928572';c.lineWidth=2;c.strokeRect(264,6,498,129)
      c.fillStyle='#dfc999';c.textAlign='center';c.font='23px Georgia';c.fillText('P A R K   A V E N U E',513,54)
      c.font='bold 34px Georgia';c.fillText('V I A D U C T',513,101)
      c.fillStyle='#efe8d8';c.fillRect(260,148,244,332);c.fillStyle='#922d1e';c.font='bold 24px Georgia';c.fillText('PERSHING',382,190)
      c.font='bold 15px Georgia';c.fillText('S Q U A R E',382,212)
      c.fillStyle='#24211f'
      c.font='12px Arial'
      const lines=['BREAKFAST','Buttermilk pancakes','Toast & preserves','Brioche French toast','Eggs Benedict','Granola & fresh berries','LUNCH','House salad','Smoked salmon','Soup of the day','Grilled cheese','CAFÉ','Filter coffee','Cappuccino','Orange juice']
      for(const [j,name] of lines.entries()){
         c.textAlign='left'
         const section=j===0||j===6||j===11
         c.font=section?'bold 12px Georgia':'11px Arial'
         c.fillStyle=section?'#922d1e':'#37332d'
         c.fillText(name,278,238+j*14,169)
         if(!section)c.fillText(String([0,18,8,22,19,13,0,14,22,12,17,0,5,6,8][j]),464,238+j*14)
         else c.fillRect(274,242+j*14,213,1)
      }
      c.fillStyle='#473832';c.textAlign='center';c.font='bold 10px Georgia';c.fillText('90 EAST 42ND STREET',382,466,186)
      yield
      const blade=(x,y,d,a,hue,sat,lit)=>{
         c.save();c.translate(x,y);c.rotate(a);c.fillStyle='hsl('+hue+','+sat+'%,'+lit+'%)'
         c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-d*.29,-d*.3,-d*.29,-d*.71,0,-d)
         c.bezierCurveTo(d*.29,-d*.71,d*.29,-d*.3,0,0);c.fill()
         c.strokeStyle='#e8ebad52';c.lineWidth=.56;c.beginPath();c.moveTo(0,0);c.lineTo(0,-d*.88);c.stroke();c.restore()
      }
      // Low flower fan and fresh honeylocust spray. Use transparent edges
      // between leaves so the street is visible through the canopy.
      for(let i=0;i<143;i++){
         const x=636+(r()-.5)*121,a=(x-636)*.008+r()*.769-.361
         blade(x,494,37+r()*59,a,76+r()*38,23+r()*27,8+r()*22)
      }
      for(let i=0;i<37;i++){
         const x=636+(r()-.5)*184,y=344+r()*95
         c.strokeStyle='#436124';c.lineWidth=1.82;c.beginPath();c.moveTo(636+(x-636)*.782,487);c.lineTo(x,y);c.stroke()
         for(let j=0;j<7;j++)blade(x,y+7,13+4*r(),tau*j/7,79+r()*15,51,21+r()*13)
         for(let j=0;j<9;j++)blade(x,y,7+6*r(),tau*j/9,355+r()*12,54+r()*19,34+r()*15)
         c.fillStyle='#cc8a2d';c.beginPath();c.arc(x,y,2.4,0,tau);c.fill()
      }
      yield
      // Two broad sprays cut against the sky with transparent margins,
      // plus a lower border of nodding white blooms and cool green leaves.
      for(let form=0;form<2;form++){
         const X=256+form*512,Y=826
         for(let i=0;i<9;i++){
            const a=(i-4)*.257+(r()-.5)*.174
            const U=X+sin(a)*(116+68*r()),V=Y-cos(a)*(151+106*r())
            c.strokeStyle='#64553c';c.lineWidth=2.19;c.beginPath();c.moveTo(X,Y);c.lineTo(U,V);c.stroke()
            for(let j=0;j<12;j++){
               const s=.18+.072*j,u=X+(U-X)*s,v=Y+(V-Y)*s
               const t=a+(j%2?1:-1)*(.632+r()*.357),d=(54+r()*49)*(1.241-.648*s)
               const dx=sin(t)*d,dz=-cos(t)*d
               c.strokeStyle='#5d5d36';c.lineWidth=1.03;c.beginPath();c.moveTo(u,v);c.lineTo(u+dx,v+dz);c.stroke()
               for(let l=0;l<12;l++){
                  const k=.114+l*.076,m=t+(l%2?1:-1)*(.762+r()*.47)
                  blade(u+dx*k,v+dz*k,(10+r()*7)*(1.019-.262*k),m,72+r()*35,29+r()*22,15+r()*28)
               }
            }
            if(i%3===0)yield
         }
      }
      for(let i=0;i<2;i++){
         const x=129+i*256
         for(let j=0;j<186;j++){
            const u=x+(r()-.5)*143,v=1006-r()*99,t=(u-x)*.011+(r()-.5)*2.188
            blade(u,v,26+r()*29,t,74+r()*39,37+r()*18,11+r()*23)
         }
         if(i)for(let j=0;j<23;j++){
            const u=x+(r()-.5)*197,v=877+r()*76,t=r()*tau
            for(let l=0;l<7;l++)blade(u,v,5+4*r(),t+l*tau/7,55+r()*18,26,68+r()*21)
         }
         yield
      }
      c.fillStyle='#395445';c.fillRect(523,846,497,89)
      c.strokeStyle='#d8af71';c.lineWidth=3;c.strokeRect(529,852,485,76)
      c.fillStyle='#fce3b5';c.font='bold 41px Georgia';c.textAlign='center';c.fillText('PERSHING SQUARE',772,904,455)
      c.fillStyle='#a53925';c.fillRect(523,944,497,76)
      c.fillStyle='#fef0cb';c.font='bold 32px Georgia';c.fillText('AMERICAN   BISTRO',772,994,452)
      // A fan of long ornamental grass blades.
      for(let i=0;i<65;i++){
         const x=901+(r()-.5)*74,t=(x-901)*1.231+(r()-.5)*58
         c.strokeStyle='hsl('+(63+36*r())+',33%,'+(14+r()*23)+'%)'
         c.lineWidth=.67+r()*3.41;c.beginPath();c.moveTo(x,503);c.quadraticCurveTo(x+t*.377,299+r()*128,x+t,316+r()*128);c.stroke()
      }
   },true)
}
function shadow(k){
   const map=k.tex(512,1024,c=>{
      c.fillStyle='white';c.fillRect(0,0,512,1024)
      c.translate(256,512);c.scale(512/36,512/36)
      const wash=c.createRadialGradient(0,0,0,0,0,1)
      wash.addColorStop(0,'#000d');wash.addColorStop(.32,'#100e0b77');wash.addColorStop(1,'#25231d00')
      c.fillStyle=wash
      function pool(x,z,a,b=a,strength=1){
         c.save();c.translate(x,z);c.scale(a,b);c.globalAlpha=strength;c.fillRect(-1,-1,2,2);c.restore()
      }
      for(const [x,z] of round.concat(bistro)){pool(x,z,1.272,1.163,.779);pool(x,z,.459,.456,.964)}
      for(const [x,z,a] of chairs){
         pool(x,z,.645,.534,.823)
         for(let u of S)for(let v of S){
            pool(x+.198*cos(a)*u+.213*sin(a)*v,z-.198*sin(a)*u+.213*cos(a)*v,.126,.122,.858)
         }
      }
      for(const [x,z] of awnings)pool(x,z,2.358,2.399,.712)
      for(const [x,z,r] of stands){pool(x,z,r*1.73,r*1.73,.997);pool(x,z,r*.963)}
      for(const [x,z] of counters)pool(x,z,.443,.412,.811)
      const r=k.rng(214339)
      for(const [x,z] of grove.concat(stands)){
         pool(x,z,.893);pool(x,z,2.371,2.557,.356)
         for(let q=0;q<63;q++){
            const a=tau*r(),d=1.979*r()
            pool(x+d*sin(a)+.389,z+d*cos(a)-.512,.324+r()*.644,.344+r()*.61,.067+r()*.154)
         }
      }
      for(let j=-26;j<=26;j+=2.673){pool(-10.238,j,1.624,4.196,.628);pool(-5.028,j,1.197,4.132,.73)}
   })
   if(k.T.NoColorSpace!=null)map.colorSpace=k.T.NoColorSpace
   return map
}
const shader=`
float psRand(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1019,.1073,.1031));
   v+=dot(v,v.zyx+31.31);return fract((v.x+v.y)*v.z);
}
float psDither(vec2 p){
   vec2 t=fract(p),q=floor(p);t=t*t*(3.-2.*t);
   return mix(mix(psRand(q),psRand(q+vec2(1,0)),t.x),mix(psRand(q+vec2(0,1)),psRand(q+vec2(1)),t.x),t.y);
}
vec3 psGneiss(vec3 p,vec3 dye){
   vec2 q=mat2(.70710678,.70710678,-.70710678,.70710678)*p.xz/.176;
   float d=mod(floor(q.x)+floor(q.y),4.);
   if(d>=2.)q=q.yx;
   q=vec2(q.x+floor(q.y),q.y)*vec2(.5,1.);
   if(d>=2.)q.x-=1.;
   vec2 v=min(fract(q),1.-fract(q))*vec2(2.,1.);
   float edge=min(v.x,v.y);
   float grit=psRand(floor(q));
   float dirt=psDither(p.xz*4.76)+psDither(p.xz*1.21)*.97;
   vec2 aa=fwidth(q);
   float crisp=1.-smoothstep(.107,.563,max(aa.x,aa.y));
   float joint=1.-smoothstep(.003,.016+min(.078,fwidth(edge)),edge);
   float lip=smoothstep(.004,.019,edge)*(1.-smoothstep(.017,.053,edge));
   float g=.958+(grit-.5)*.287*crisp+dirt*.105-.109;
   g*=1.+(.084*lip-.413*joint)*crisp;
   g+=.158*(psRand(floor(p.xz*233.))-.5)*crisp;
   vec2 stamp=p.xz*vec2(4.71,5.019);
   float speck=psRand(floor(stamp));
   float bleed=1.-smoothstep(.032,.118,length(fract(stamp)-.5));
   g*=1.-bleed*step(.969,speck)*(.431+.196*speck);
   g*=.921+.123*psDither(p.xz*vec2(.44,.289));
   float track=abs(abs(p.x)-5.21);
   float side=abs(p.x-14.887);
   float street=abs(p.z+.82);
   if(min(track,side)<.127||abs(street-32.411)<.147)g*=.714;
   float border=mix(.568,1.,smoothstep(.034,.386,track));
   return dye*g*border;
}
`
function paint(k,b,set,room,map){
   const key=map?'psAtlas':'psShell'
   if(set[key])return set[key]
   const {T}=k
   const m=new T.MeshStandardMaterial({vertexColors:!map,map:map||null,roughness:.732,side:T.DoubleSide,alphaTest:map?.396:0})
   m.userData.localOrigin=true
   m.customProgramCacheKey=()=>map?'pershing-ink-3':'pershing-stone-2'
   if(map)m.onBeforeCompile=s=>{
      const vars='varying vec3 peLeaf; varying float peGarden;\n'
      s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         peLeaf=position;
         peGarden=step(uv.y,.501)+step(.503,uv.x)*step(.505,uv.y)*step(uv.y,.716);
         peGarden*=1.-step(.513,uv.x)*step(uv.y,.171);
         #ifdef USE_INSTANCING
           peLeaf=mat3(instanceMatrix)*position;
           peGarden*=.883+.288*fract(dot(instanceMatrix[3].xz,vec2(.4712,.6241)));
         #endif
      `)
      s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         if(peGarden>.57)diffuseColor.rgb*=peGarden*(.714+.383*smoothstep(-.483,.495,peLeaf.y));
      `).replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         if(peGarden>.57){
            vec3 influence=normalize(vec3(peLeaf.x*.844,.681+peLeaf.y*.224,peLeaf.z*.872));
            normal=normalize(normal*.214+mat3(viewMatrix)*influence*.86);
         }
      `)
   }
   else m.onBeforeCompile=s=>{
      s.uniforms.psFrame={value:set.inv}
      s.uniforms.psOcclusion={value:set.occlusion}
      const vars='varying vec3 psLocal;varying vec3 psNormal;varying float psClass;\n'
      s.vertexShader='uniform mat4 psFrame;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 psObject=psFrame*modelMatrix;
        #ifdef USE_INSTANCING
          psObject=psObject*instanceMatrix;
        #endif
        psLocal=(psObject*vec4(position,1.)).xyz;
        psNormal=mat3(psObject)*normal;psClass=uv.x;
      `)
      s.fragmentShader='uniform mat4 psFrame;uniform sampler2D psOcclusion;\n'+vars+shader+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(psClass>.5&&psClass<1.5){
          diffuseColor.rgb=psGneiss(psLocal,diffuseColor.rgb)*texture2D(psOcclusion,vec2(psLocal.x/36.+.5,.5-psLocal.z/72.)).r;
        }else if(psClass>1.5&&psClass<2.5){
          vec2 st=vec2(psLocal.x+psLocal.z*.021,psLocal.z);
          diffuseColor.rgb*=.912+.148*psDither(st*vec2(53.,2.7))+.059*psRand(floor(st*180.));
        }else if(psClass>2.5&&psClass<3.5){
          float stitch=cos(length(psLocal.xz)*57.);
          float wear=psDither(psLocal.xz*6.843);
          float hem=1.-smoothstep(.004,.017,abs(psLocal.y-2.193));
          diffuseColor.rgb*=.847+.041*stitch+.086*psRand(floor(psLocal.xz*243.))+.116*wear-.147*hem;
        }else if(psClass>3.5&&psClass<4.5){
          vec3 view=normalize((psFrame*vec4(cameraPosition,1.)).xyz-psLocal);
          float fr=1.-abs(dot(view,normalize(psNormal)));
          diffuseColor.rgb*=.825+.22*psRand(floor(psLocal.xz*107.))+fr*fr*.51;
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(psClass>3.5)roughnessFactor=.316;
      `)
   }
   return set[key]=m
}


function build(k,b,lod,H,g,phase,set){
   const {T,B,F,R,G,panel,sphere,strip,frame,lathe,instances}=H
   const near=lod===0,r=k.rng(152025),floorAt=(x,z)=>platform(x,z,g(x,z))??g(x,z)
   // Match the sampled cross slope, especially at the low point of Park
   // Avenue East. Curbs around the two plazas return to the city roadway.
   function area(l,a,q,c,f,step,tint,all=false){
      const verts=[],uv=[],idx=[],rgb=[]
      const samples=(x,y,extra)=>{
         const n=Math.ceil((y-x)/step),v=[]
         for(let j=0;j<=n;j++)v.push(x+(y-x)*j/n)
         if(!all){
            for(const e of extra){
               const i=v.findIndex(t=>abs(e-t)<.024)
               if(i<0)v.push(e);else v[i]=e
            }
            v.sort((a,b)=>a-b)
         }
         return v
      }
      const xs=samples(l,q,[-throat,-3.69,-2.214,-.738,.738,2.214,3.69,throat])
      const zs=samples(a,c,[top,landing])
      const n=xs.length-1,m=zs.length-1
      const C=new T.Color(tint)
      for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
         const x=xs[j],z=zs[i],id=i*(n+1)+j
         const y=!all&&z<top&&abs(x)<=throat?f(x,z)+.041-lip(x,z):f(x,z)
         verts.push(x,y,z);rgb.push(C.r,C.g,C.b);uv.push(1,1)
         if(i&&j&&(all||z>top||x<=-throat||x>throat))idx.push(id-n-2,id-1,id,id-n-2,id,id-n-1)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(idx);geo.computeVertexNormals();k.add(geo,H.paint)
      for(const s of S){
         const x=s<0?l:q
         for(let j=0;j<n;j++){
           const X=xs[j],Q=xs[j+1],inlet=!all&&s<0&&X>=-throat&&Q<=throat
           const z=s>0?c:inlet?top:a
           const Y=verts[3*((s>0?m:inlet?zs.indexOf(top):0)*(n+1)+j)+1]
           const V=verts[3*((s>0?m:inlet?zs.indexOf(top):0)*(n+1)+j+1)+1]
           F([X,Y,z],[Q,V,z],[Q,all?g(Q,z)-.09:V-.375,z],[X,all?g(X,z)-.09:Y-.375,z],granite)
         }
         for(let j=0;j<m;j++){
           const A=zs[j],Q=zs[j+1],Y=f(x,A),V=f(x,Q)
           F([x,Y,A],[x,V,Q],[x,all?g(x,Q)-.09:V-.236,Q],[x,all?g(x,A)-.09:Y-.236,A],river)
           if(!all&&Q<=top){
              const side=s*throat,i=3*(j*(n+1)+xs.indexOf(side))+1
              const u=verts[i],v=verts[i+3*(n+1)]
              F([side,u,A],[side,v,Q],[side,v-.224,Q],[side,u-.224,A],granite)
           }
         }
      }
   }
   phase(function crossSlope(){area(-17.753,front,16.937,33.751,g,near?1.128:4.032,0xb8b3a9)})
   phase(function patioBed(){area(-10.41,-16.047,-4.887,17.41,()=>terrace,3.3,0xa8a194,true)})
   for(const s of S)phase(function terraceRamp(){
      const z=s<0?-16.047:17.41,lo=s<0?-23.757:24.896
      // Stop the ramp cheeks just short of the terrace skirt to avoid
      // opposite polygons on the same plane.
      area(-9.678,s<0?lo:z+.003,-7.69,s<0?z-.003:lo,floorAt,1.232,0xb8b1a4,true)
      for(const x of [-9.652,-7.718]){
         let p
         for(let j=0;j<=6;j++){
            const a=z+(lo-z)*j/6,y=floorAt(x,a)+.941
            if(near&&j%2===0)R(x,y-.945,a,x,y,a,.024,tin,4,7)
            if(p){
               R(...p,x,y,a,.027,chrome,4,near?8:4)
               if(near)R(p[0],p[1]-.321,p[2],x,y-.321,a,.018,tin,4,6)
            }
            p=[x,y,a]
         }
         if(near)for(const t of S){
            const q=t<0?z:lo,y=floorAt(x,q)+.934
            R(x,y,q,x,y,q+t*s*.177,.028,chrome,4)
            R(x,y,q+t*s*.177,x,y-.181,q+t*s*.177,.028,tin,4)
         }
      }
   })
   for(const [x,z,w,d,a] of beds)phase(function flowerBed(){
      const y=a?g(x,z):terrace
      B(x,y+(a?.058:.186),z,w,a?.34:.442,d,a?granite:jade)
      B(x,y+(a?.231:.41),z,w*.938,.036,d*.984,dark)
      if(!a)for(const s of S)B(x+s*(w*.5-.01),y+.394,z,.04,.079,d+.021,oak,2)
      if(near){
         const bank=(a?.221:.412)+y
         for(let i=-5;i<=5;i++){
            const X=x+(r()-.5)*w*.413,Z=z+i*d*.083,H=.421+r()*.141
            panel(X,bank+.177,Z,.619,H,[516,314,244,188],-half+r()*.724-.362)
            panel(x+(r()-.5)*w*.533,bank+.166,Z,.619,H*1.122,[779,287,237,219],-half+r()*1.479-.691)
            if(a)panel(X+.203,bank+.141,Z-.037,.617,H,[261,842,246,171],r()*1.922)
            const dx=a?.458:.216
            for(let t of S)F([x+t*.024,bank-.037,Z-.223],[x+t*.046,bank-.053,Z+.257],
              [x+t*dx,bank+.296,Z+.226],[x+t*(dx+.123),bank+.128,Z-.236],[(i%3?3:258),842,247,171])
         }
         if(!a){
            for(let t of S){
               B(x+t*.288,y+.176,z,.032,.344,d-.032,0x34463e)
               B(x+t*.301,y+.344,z,.041,.028,d-.053,brass,4)
               for(let i=-2;i<=2;i++)B(x+t*.304,y+.174,z+i*d*.212,.048,.329,.026,0x182b24)
            }
         }
      }
   })
   // Benches wrap around both rain gardens on the viaduct side of the
   // ramps. Their curved concrete bases follow the local pavement.
   for(const s of S)phase(function curvedSeat(){
      const z0=s<0?-16.407:17.767,n=near?29:10,L=s<0?10.65:11.011
      const point=t=>{
         let a=t*PI,x=-6.565-.284*sin(a*2)-.712*sin(a),z=z0+s*t*L
         return [x,g(x,z),z]
      }
      let prev=point(0)
      for(let i=1;i<=n;i++){
         const next=point(i/n),[x,y,z]=prev,[X,Y,Q]=next
         F([x-.288,y-.039,z],[X-.288,Y-.039,Q],[X-.288,Y+.387,Q],[x-.288,y+.387,z],river)
         F([x+.288,y-.039,z],[X+.288,Y-.039,Q],[X+.288,Y+.387,Q],[x+.288,y+.387,z],granite)
         F([x-.288,y+.387,z],[X-.288,Y+.387,Q],[X+.288,Y+.387,Q],[x+.288,y+.387,z],stone)
         if(i===1||i===n){
            const [u,v,w]=i===1?prev:next
            F([u-.288,v-.033,w],[u+.288,v-.033,w],[u+.288,v+.389,w],[u-.288,v+.389,w],granite)
         }
         if(near){
            for(const u of [-.271,-.137,0,.137,.271]){
               F([x+u-.06,y+.452,z],[X+u-.06,Y+.452,Q],[X+u+.06,Y+.452,Q],[x+u+.06,y+.452,z],u?oak:0x94522f,2)
               F([x+u-.06,y+.388,z],[X+u-.06,Y+.388,Q],[X+u-.06,Y+.452,Q],[x+u-.06,y+.452,z],0x895130,2)
            }
            if(i%4===0){
               R(x+.218,y+.341,z,x+.218,y+.695,z,.023,iron,4)
               R(x-.285,y+.42,z,x-.285,y+.668,z,.023,iron,4)
               R(x-.285,y+.668,z,x+.218,y+.695,z,.028,iron,4)
            }
         }
         prev=next
      }
   })
   phase(function securityPosts(){
      if(!near)return
      instances('Pershing · bollards',counters.map(([x,z])=>[x,g(x,z),z,0]),({lathe})=>{
         lathe(0,0,0,[[.119,-.034],[.121,.021],[.095,.039],[.094,.727],[.088,.746],[.09,.913],[.081,.926],[0,.953]],metal,4,10)
         lathe(0,0,0,[[.096,.754],[.096,.826],[.091,.837]],tin,4,10)
      })
      for(const s of S){
         const z=s<0?-33.718:31.521
         for(const x of [-13.607,11.262]){
            const y=g(x,z)
            G(x,y,z,s<0?PI:0,()=>{
               for(const t of S){
                  B(0,.487,t*.113,.614,.917,.025,iron,0,0,t*.212)
                  R(t*.294,.98,0,t*.294,0,.216,.021,metal,4)
                  R(t*.294,.98,0,t*.294,0,-.216,.021,metal,4)
               }
               G(0,.491,0,0,()=>{
                  for(const t of S)F([-t*.277,-.394,t*.212],[t*.277,-.394,t*.212],[t*.277,.394,t*.046],[-t*.277,.394,t*.046],[1,1,253,364])
               })
            })
         }
      }
      for(const [x,z] of [[-11.261,-31.172],[-10.157,29.913],[9.186,27.018],[9.254,-26.141]]){
         const y=g(x,z)
         lathe(x,y,z,[[.241,-.06],[.271,.074],[.296,.865],[.335,.887],[.328,.974],[.261,1.032],[.142,1.033],[.142,.873],[0,.867]],jade,4,15)
         for(let j=0;j<16;j++){
            const a=j*PI/8
            R(x+.267*sin(a),y+.126,z+.267*cos(a),x+.302*sin(a),y+.855,z+.302*cos(a),.012,0x396054,0,4)
         }
      }
   })
   phase(function greens(){greenery(k,H,g,near,r,phase)})
   phase(function linenAndShade(){umbrellas(H,near)})
   if(!near)return
   phase(function cafeTables(){bistroTables(H,g)})
}


function greenery(k,H,g,near,r,phase){
   const {G,R,F,B,lathe,panel,instances}=H
   const sprays=[]
   for(const [x,z,scale] of grove)phase(function streetTree(){
      const y=g(x,z)
      B(x,y+.008,z,1.222,.03,1.281,metal)
      if(near)for(let i=0;i<17;i++){
         for(const s of S)B(x+s*.379,y+.027,z-.56+i*.07,.419,.014,.031,0x77776e)
      }
      R(x,y-.012,z,x+.046,y+3.03*scale,z,.093,bark,2,8,.065)
      R(x+.046,y+3.03*scale,z,x+.19,y+4.253*scale,z+.164,.067,bark,2,6,.021)
      for(let j=0;j<9;j++){
         const a=j*2.399+r()*.514,d=(.732+r()*.536)*scale
         const X=x+d*sin(a),D=z+d*cos(a),h=y+(2.41+j*.217)*scale
         R(x+.035,h-.775,z,X,h,D,.038,bark,0,5,.019)
         R(X,h,D,X+.197*sin(a),h+.766,D+.22*cos(a),.024,bark,0,4,.011)
         if(near){
            for(let i=0;i<4;i++){
               const b=a+i*2.17,t=.594+r()*.789,u=h+t*.475
               const X0=X+.418*sin(b),Z0=D+.412*cos(b)
               R(X+.063*sin(a),h+.177,D+.061*cos(a),X0,u,Z0,.017,0x62523e,2,4,.004)
               sprays.push([X0,u+.408,Z0,b,1.013+t*.381,.84+.397*t,.944+t*.371])
            }
         }else panel(X,h+.618,D,1.774,1.629,0x6c913b,a)
      }
      if(near)for(let i=0;i<11;i++)sprays.push([x+.494*sin(i*2.11),y+(4.297+.389*sin(i*1.201))*scale,z+.441*cos(i*2.374),i*1.837,1.527,1.681,1.471])
   })
   for(const [x,z,R0] of stands)phase(function treePot(){
      const y=g(x,z)
      lathe(x,y,z,[[R0*.42,-.036],[R0*.486,.083],[R0*.72,.158],[R0*.883,.279],[R0,.522],[R0*.993,.617],[R0-.047,.628],[R0-.068,.499],[0,.5]],0x777473,4,near?16:8)
      if(!near)return
      lathe(x,y,z,[[R0-.072,.505],[R0-.091,.542],[.071,.554]],0x2b281d,2,18)
      for(let j=0;j<19;j++){
         const a=j*2.399,u=x+.307*sin(a),v=z+.307*cos(a)
         panel(u,y+.742,v,.533+r()*.182,.449+r()*.133,j%3?[518,314,244,188]:[777,286,239,219],a)
         G(x,y,z,a,()=>{
            F([-.217,.533,.212],[.195,.516,.21],[.234,.716,R0+.06],[-.186,.662,R0+.041],j%3?[3,842,248,171]:[259,842,249,171])
         })
      }
      R(x,y+.467,z,x-.133,y+2.418,z+.053,.062,bark,2,7,.038)
      R(x-.133,y+2.418,z+.053,x-.032,y+3.036,z+.126,.038,bark,2,5,.009)
      for(let j=0;j<8;j++){
         const a=j*2.399+(r()-.5)*.452,h=y+1.568+j*.196,d=.276+r()*.232
         const X=x+d*cos(a),Z=z+d*sin(a)
         R(x-.074,h-.481,z+.036,X,h,Z,.021,bark,2,5,.012)
         for(let q=0;q<3;q++){
            const t=a+q*1.669,b=.183+r()*.109,u=X+b*cos(t),v=Z+b*sin(t),H=h+.255+r()*.193
            R(X,h,Z,u,H,v,.012,bark,2,4,.004)
            sprays.push([u,H+.191,v,t,.467+r()*.218,.546+r()*.249,.483+r()*.23])
         }
      }
      sprays.push([x,y+3.374,z,r()*tau,.734,.821,.726])
   })
   // Branchlets bend away from the supporting twig. Fold in both axes so
   // their undersides remain visible when walking past a pot at arm’s length.
   if(near)phase(function locusts(){instances('Pershing · honeylocust sprays',sprays,({F})=>{
      for(let j=0;j<3;j++){
         const a=2.095*j+.227,c=cos(a),s=sin(a),rise=[.876,.594,.36][j]
         const page=j===1?516:3
         function point(i,k){
            const u=i-1,v=k*.5
            const x=(.484+.219*v)*u+.164*v
            const y=-.337+v*rise+.132*sin(v*PI)-.099*u*u
            const z=.326*u*u+v*(1.058-rise)+.181*sin(v*PI)
            return [x*c+z*s,y,z*c-x*s]
         }
         for(let i=0;i<2;i++)for(let k=0;k<2;k++)
            F(point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),[page+251*i,516+156*(1-k),251,156])
      }
   })})
}
function umbrellas(H,near){
   const {B,F,R,panel,instances}=H
   const poses=awnings.map(([x,z,key],j)=>[x,terrace,z,j*.143,1,1,1,key?0xcd392d:0xfff5df])
   instances('Pershing · summer umbrellas',poses,({R,F})=>{
      for(let i=0;i<8;i++){
         const a=i*PI/4,b=a+PI/4,q=a+PI/8
         const dot=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
         const A=dot(a,.108,2.757),B=dot(b,.108,2.757),E=dot(a,1.362,2.237),D=dot(b,1.362,2.237)
         const U=dot(a,.711,2.542),V=dot(b,.711,2.542),W=dot(q,.679,2.489)
         F(A,U,W,null,0xf7f4e8,3)
         F(A,W,V,B,0xebe7da,3)
         F(U,E,W,null,0xf9f5e9,3)
         F(E,D,V,W,0xfffdf8,3)
         if(near){
            F(E,[E[0],E[1]-.168,E[2]],[D[0],D[1]-.168,D[2]],D,0xeae0d3,3)
            R(E[0],E[1]-.167,E[2],D[0],D[1]-.167,D[2],.009,0x7c5840,0,4)
            R(A[0],A[1]+.005,A[2],U[0],U[1]+.006,U[2],.005,0xe3cda8,3,3)
            R(U[0],U[1]+.005,U[2],E[0],E[1]+.004,E[2],.005,0xc6af83,3,3)
            R(0,2.711,0,E[0],E[1]-.031,E[2],.011,0xb3a791,0,4)
            R(0,2.082,0,U[0],U[1]-.073,U[2],.013,0xb5ac9f,0,4)
         }
      }
      R(0,2.744,0,0,2.825,0,.114,0xeee3ce,3,8,.022)
   })
   for(const [j,[x,z]] of awnings.entries()){
      R(x,terrace+.762,z,x,2.873,z,.026,oak,2)
      if(near){
         R(x,2.011,z,x,2.168,z,.042,brass,4)
         for(let m of [0,2,4,6]){
            const t=j*.143+PI/8+PI*m/4
            const art=m%4?[524,945,494,72]:[524,847,494,86]
            panel(x+sin(t)*1.271,terrace+2.155,z+cos(t)*1.271,.744,.128,art,t)
         }
      }
   }
}
function bistroTables(H,g){
   const {B,F,G,R,instances}=H
   const poses=round.map(([x,z,a])=>[x,g(x,z),z,a])
   for(const [x,z,a] of bistro)poses.push([x,terrace,z,a])
   instances('Pershing · public tables and terrace',poses,({lathe,R})=>{
      lathe(0,0,0,[[.294,-.046],[.292,.031],[.24,.043],[.1,.05],[.072,.123],[.055,.169],[.055,.694],[.101,.709],[.173,.724],[0,.729]],iron,4,10)
      R(0,.722,0,0,.759,0,.364,tin,4,16)
      R(0,.757,0,0,.771,0,.342,0xc5bca8,4,16)
   })
   const seats=chairs.map(([x,z,a,t])=>[x,t?terrace:g(x,z),z,a+sin(z*11.37)*.067])
   instances('Pershing · slatted bistro chairs',seats,({B,R})=>{
      for(const s of S){
         const u=s*.192
         R(u,-.029,-.216,u,.436,.156,.014,iron,4,5)
         R(u,-.029,.213,u,.44,-.161,.014,metal,4,5)
         R(u,.424,-.138,u,.804,-.218,.015,iron,4,5)
         R(u,.424,-.199,u,.424,.18,.015,iron,4,5)
         R(-.201,.026,s*.197,.201,.026,s*.197,.017,iron,4,5)
      }
      for(let j=-2;j<=2;j++)B(0,.446+j*j*.0023,j*.082,.421,.024,.071,0x775643,2)
      for(let j=0;j<3;j++)B(0,.616+j*.081,-.184-j*.017,.427,.065,.031,0x725641,2,0,-.148)
   })
   // The occupied tables match the fixed diner seats. Leave the middle
   // clear of plates where an umbrella pole passes through the tabletop.
   const paper=0xf1e5ca,china=0xeee6df,tea=0x512618
   const used=new Set([0,1,3,7,8,12,13,14,17,19])
   const pair=new Set([0,1,8,12,13])
   const chinaPos=[],orange=[],hot=[],plates=[],pastry=[],extras=[]
   const visit=(x,y,z,a)=>[x,y,z,a]
   for(let [i,[x,z]] of bistro.entries()){
      const y=terrace+.772
      chinaPos.push(visit(x,y,z,0))
      const active=used.has(i)
      for(let s of S){
         const a=s>0?0:PI
         if(active&&(s<0||pair.has(i))){
            const d=visit(x+s*.015,y,z+s*.172,a)
            if((i+3*s+12)%3)pastry.push(d)
            else plates.push(d)
            const cup=visit(x+s*.154,y,z+s*.071,a)
            ;((i+s)%2?hot:orange).push(cup)
         }else if(s<0||i%4===0){
            const pose=visit(x+s*.069,y+.028,z+s*.174,a)
            extras.push(pose)
         }
      }
   }
   instances('Pershing · patio tables',chinaPos,({B,R,lathe})=>{
      for(const s of S){
         lathe(.015*s,.004,s*.172,[[.088,0],[.127,.011],[.132,.018],[.126,.022],[.09,.013],[0,.013]],china,0,12)
         B(-s*.156,.012,s*.173,.041,.012,.164,linen)
         B(-s*.156,.019,s*.172,.012,.007,.151,tin,4)
         B(-s*.174,.021,s*.171,.011,.005,.15,tin,4)
         for(let j=-1;j<=1;j++)B(-s*.173+j*.004,.022,s*.112,.003,.006,.029,chrome,4)
         lathe(s*.225,.002,s*.116,[[.028,.0],[.027,.079],[.033,.126],[.031,.13],[.027,.128],[.023,.052]],0x91acac,4,8)
      }
   })
   instances('Pershing · fresh orange',orange,({R,lathe})=>{
      lathe(0,.004,0,[[.027,0],[.037,.122],[.033,.13],[0,.128]],0xe78319,0,9)
      R(0,.132,0,.009,.196,-.009,.004,linen,0,4)
   })
   instances('Pershing · coffee',hot,({R,lathe})=>{
      R(0,.002,0,0,.008,0,.059,china,0,11)
      lathe(0,.009,0,[[.026,0],[.039,.018],[.047,.067],[.044,.072],[.04,.069],[.038,.052]],china,0,11)
      R(0,.064,0,0,.071,0,.039,tea,0,11)
      for(let i=0;i<6;i++){
         const u=PI*i/6,v=PI*(i+1)/6
         R(-.038-.024*sin(u),.048+.021*cos(u),0,-.038-.024*sin(v),.048+.021*cos(v),0,.005,china,0,4)
      }
   })
   instances('Pershing · pancakes and berries',pastry,({B,R})=>{
      for(let j=0;j<3;j++)R(0,.018+j*.012,0,0,.031+j*.012,0,.072-j*.003,j%2?0xb96b2d:0xd5904a,0,10)
      B(.01,.059,-.004,.032,.008,.019,0xffdd7b,.173)
      for(let j=0;j<7;j++){
         const t=j*.476,x=.082*sin(t),z=.08*cos(t)
         R(x,.021,z,x+.002,.038,z,.011,j%2?0x343449:0xba2730,0,6,.008)
      }
   })
   instances('Pershing · eggs and toast',plates,({R,B})=>{
      B(-.024,.033,.009,.104,.024,.09,0xbe7031,.216)
      B(-.023,.046,.01,.096,.009,.079,0xe8ba7f,.218)
      for(let s of S){
         const x=.012+s*.031
         R(x,.055,.016,x,.061,.016,.036,china,0,9)
         R(x,.062,.016,x,.073,.016,.017,0xffb228,0,8)
      }
   })
   instances('Pershing · folded napkins',extras,({B})=>{
      B(0,.001,0,.053,.014,.129,0xb03a2d,.146)
      B(.005,.008,-.002,.036,.01,.124,0x963426,.146)
      B(.003,.016,.012,.057,.005,.019,0xe2c8a4,.163)
   })
   for(const j of [0,2,3,5,8,9,14,18,25,27]){
      const [x,z]=round[j],y=g(x,z)+.773
      R(x+.144,y,z,x+.144,y+.112,z,.034,j%2?linen:0x377069,0,7,.041)
      R(x+.144,y+.112,z,x+.144,y+.123,z,.041,dark,0,7)
      B(x-.135,y+.002,z+.082,.107,.012,.185,j%3?0x696965:0x242423,4,j*.331)
      if(j%2){
         B(x-.096,y+.008,z-.126,.118,.014,.169,paper,0,.164)
         B(x-.088,y+.019,z-.101,.09,.004,.059,0x488894,0,.162)
      }
   }
}
})()

