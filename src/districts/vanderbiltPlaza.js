// Five honeylocusts and the interlocking granite pavement between the
// tower and Grand Central. Coordinates are centred on the KPF tower.
// office, transit and upper levels share this single frame.
;(()=>{
'use strict'
const {PI,abs,max,min,sin,cos,sqrt,round,floor,hypot}=Math,Q=PI/2,S=[-1,1],tau=2*PI
const X=-191.63638529557,Z=-3875.65883839675,A=.0627465731392,C=cos(A),D=sin(A)
const white=0xf5f1e5,granite=0x748083,rock=0xa2aaa9,marble=0xd5d1c2,iron=0x252725,brass=0xaa874d,
  bronze=0x6b5844,bark=0x66503c,earth=0x28241c,leaf=0x42632e,pearl=0xdad8cf,cream=0xefe7d7
const world=(x,z)=>[X+C*x+D*z,Z-D*x+C*z]
const gardens=[[46.478,-22.563,3.107],[47.199,-11.783,3.253],[47.726,-.843,3.337],[47.604,10.075,3.214],[47.242,20.818,3.187]]
const tables=[[40.913,-19.286],[49.949,-17.485],[43.177,-15.751],[45.317,-6.041],[42.145,-4.926],
  [49.62,4.827],[41.361,5.342],[46.617,15.557],[40.889,16.917],[49.014,26.458],[42.105,25.028]]
const moveable=[],benches=[],posts=[],obstacles=[]
const add=(x,z,r)=>obstacles.push([x,z,r*r])
for(const [i,[x,z,r]] of gardens.entries()){
   add(x,z,r+.048)
   for(const a of [.823,1.78,2.537,4.174,5.912]){
      const t=a+.271*sin(i*.584+a)
      benches.push([x+sin(t)*(r-.214),z+cos(t)*(r-.214),t])
   }
}
for(const [i,[x,z]] of tables.entries()){
   add(x,z,.437)
   const a=i*1.227-.171
   for(let j=0;j<(i%4===1?3:2);j++){
      const t=j===2?a+Q:a+j*PI
      const u=x+.646*sin(t),v=z+.646*cos(t)
      moveable.push([u,v,t+PI+cos(i*2.341)*.067]);add(u,v,.287)
   }
}
for(let i=0;i<42;i++){
   const z=-28.13+i*1.36
   if(abs(z+3.65)<1.887||abs(z+18.81)<1.41||abs(z-16.331)<1.32)continue
   posts.push([53.579,z])
}
for(const s of S)for(let j=0;j<15;j++){
   const x=33.447+j*1.339
   if(j===3||j===6||j===7||j===13)continue
   posts.push([x,s*28.672])
}
for(const [x,z] of posts)add(x,z,.188)
const frameCache=new WeakMap()
const V=window.VanderbiltPlaza={
 X,Z,A,world,gardens,moveable,benches,tables,
 init(site,k,b){
    const [du,dv]=CityGeo.rotate(X-b.x,Z-b.z,-A)
    const Y=(k.height?.(X+37*C,Z-37*D)??18.9)+.032
    const local=(x,z,y=0,yaw=0,pitch=0,fov=66)=>({x:x+du,z:z+dv,y:y+Y,yaw,pitch,fov})
    Object.assign(this,{du,dv,Y,local})
    // Reading the post cases at each entrance, waiting to the side of
    // the revolving doors and looking across to the terminal. Keep the
    // crossing between the benches and the circulation routes clear.
    site.exteriorGuests=[
       [33.128,11.48,-1.633,'browse'],[33.678,10.868,-1.246,'view'],
       [33.047,16.087,-1.738,'phone'],[36.821,9.896,1.331,'coffee'],
       [32.494,-12.707,-.653,'phone'],[33.124,-13.219,-.293,'view'],
       [32.025,-20.492,-1.519,'browse'],[35.397,-24.995,2.41,'coffee'],
       [45.114,25.742,1.514,'view'],[44.884,26.537,1.978,'view'],
       [-27.133,30.877,2.886,'browse'],[-23.743,31.587,.642,'phone'],
       [-14.447,29.489,-2.644,'view'],[-7.853,28.312,2.639,'browse'],
       [-1.621,27.466,.593,'coffee'],[-33.645,20.268,1.465,'view']
    ].map(([x,z,yaw,role])=>({x:x+du,z:z+dv,y:x<0?(k.height?.(X+x*C+z*D,Z-x*D+z*C)??Y):Y,yaw,role}))
    site.phased=site.phaseMid=true
    site.walk=(u,v,h)=>{
       const x=u-du,z=v-dv,y=h-Y
       if(x>62||x< -36||z>35||z< -33)return null
       if(y>290&&window.VanderbiltSummit){
          const q=window.VanderbiltSummit.walk(x,z,y)
          if(q!=null)return q+Y
       }
       if(window.VanderbiltLobby){
          const q=window.VanderbiltLobby.walk(x,z,y)
          if(q!=null)return q+Y
       }
       if(x>32.798&&x<60.951&&z> -29.214&&z<30.689)return Y
       return null
    }
    site.block=(u,v,h)=>{
       const x=u-du,z=v-dv,y=h-Y
       if(x>62||x< -36||z>35||z< -33)return false
       if(y>290&&window.VanderbiltSummit)return window.VanderbiltSummit.block(x,z,y)
       if(window.VanderbiltLobby&&window.VanderbiltLobby.block(x,z,y))return true
       if(x<32.213||x>54.158||abs(z)>29.1)return false
       for(let i=0;i<obstacles.length;i++){
          const a=obstacles[i],d=z-a[1]
          if(d*d<a[2]&&d*d+(x-a[0])**2<a[2])return true
       }
       return false
    }
    if(window.VanderbiltLobby)site.walls=[]
    if(window.VanderbiltPassage&&window.VanderbiltLobby)window.VanderbiltPassage.init(k,this)
    if(window.VanderbiltSummit){
       window.VanderbiltSummit.init(k,this)
       site.rainRoof=(u,v)=>{
          const h=window.VanderbiltSummit.rainRoof(u-du,v-dv)
          return h==null?null:h+Y
       }
    }
    site.lifts=window.VanderbiltSummit?.lifts(local)||[]
    site.prepareView=prepareView
 },
 plaza(k,b,lod){
    const phase=k.phases||((f)=>f())
    k.group(-110.16,this.Y,29.817,0,()=>{
       const set=shared(k,b)
       if(lod===0&&!set.green){
          let canvas
          for(let j=0;j<8;j++)phase(function locustFoliage(){
             canvas ||= k.tex(1024,1024,()=>{},true)
             const c=canvas.image.getContext('2d')
             if(j<6)summer(k,c,j)
             else groundCover(k,c,j-6)
             if(j===7){canvas.needsUpdate=true;set.green=canvas}
          })
       }
       phase(function graniteSetts(){
          paving(k,set,lod===0)
          const H=window.PlazaLobby.kit(k,b,set,0,set.green,outdoor)
          millwork(H,lod)
          if(lod===0){
             phase(function floweringPerennials(){perennials(H,k.rng(23062))})
             phase(function plazaLocusts(){canopies(H,k.rng(193034))})
             phase(function whiteChairs(){furniture(H)})
          }
       })
    })
 },
 interior(k,b,lod){
    const set=shared(k,b)
    if(window.VanderbiltLobby&&lod===0)window.VanderbiltLobby.build(k,b,set)
    if(window.VanderbiltSummit&&lod===0)window.VanderbiltSummit.build(k,b,set)
 },
 shared,
 prepareView
}
function shared(k,b){
   const set=k.shared.oneVanderbilt||={}
   set.inv ||= new k.T.Matrix4().makeRotationY(A).setPosition(X,V.Y,Z).invert()
   return set
}
function prepareView(group,eye,site){
   let rows=frameCache.get(group)
   if(!rows){
      rows=Array.from({length:16},()=>[])
      group.traverse(o=>{const id=o.material?.userData?.vanderbilt
         if(id!=null&&rows[id])rows[id].push(o)
      })
      frameCache.set(group,rows)
   }
   const [a,d]=site.toLocal(eye.x,eye.z),x=a-V.du,z=d-V.dv,y=eye.y-V.Y
   window.VanderbiltLobby?.prepareView?.(rows,x,y,z)
   window.VanderbiltSummit?.prepareView?.(rows,x,y,z)
}
// The two types of setts are arranged in a square field, cut by broad
// intersecting pale concentric bands centred on each planting island.
function paving(k,set,near){
   const {T}=k
   const base=window.PlazaLobby.kit(k,{},set,0,null,outdoor)
   base.B(46.861,-.182,.729,28.152,.323,59.918,granite)
   const paint=set.pavers ||= (()=>{
      const m=new T.MeshStandardMaterial({roughness:.792,side:T.DoubleSide})
      m.userData.localOrigin=true
      m.customProgramCacheKey=()=> 'vanderbilt-concentric-3'
      const ao=k.tex(512,1024,c=>{
         c.fillStyle='white';c.fillRect(0,0,512,1024)
         c.translate(0,512);c.scale(16,16);c.translate(-31,0)
         const brush=c.createRadialGradient(0,0,0,0,0,1)
         brush.addColorStop(0,'#000f');brush.addColorStop(.29,'#15161573');brush.addColorStop(1,'#2c2a2300')
         function wash(x,z,r,a=.833){
            c.save();c.translate(x,z);c.scale(r,r);c.fillStyle=brush;c.globalAlpha=a
            c.fillRect(-1,-1,2,2);c.restore()
         }
         const r0=k.rng(3821)
         for(const [x,z,r] of gardens){
            wash(x,z,r+4.614,.971)
            // Dappled cool occlusion at the edge of the trees. This field
            // also modulates granite albedo where visitors cross the plaza.
            for(let j=0;j<102;j++){
               const a=tau*r0(),d=sqrt(r0())*(r+1.319)
               wash(x+d*sin(a)+.824,z+d*cos(a)-.612,.562+r0()*.837,.148+r0()*.135)
            }
            const g=c.createRadialGradient(x,z,r-.161,x,z,r+.325)
            g.addColorStop(0,'#161412e7');g.addColorStop(.55,'#15131044');g.addColorStop(1,'#12100c00')
            c.fillStyle=g;c.fillRect(x-r-.365,z-r-.365,2*r+.731,2*r+.731)
         }
         for(const [x,z] of posts){
            wash(x,z,.498);wash(x,z,.284,.938)
         }
         for(const [x,z] of tables)wash(x,z,1.196,.964)
         for(const [x,z] of moveable){
            wash(x,z,.712,.927)
            wash(x+.147,z-.085,.316,.473)
            wash(x-.154,z+.161,.308,.529)
         }
      })
      if(T.NoColorSpace!=null)ao.colorSpace=T.NoColorSpace
      m.onBeforeCompile=s=>{
         s.uniforms.vpAO={value:ao}
         s.uniforms.vpFrame={value:set.inv}
         const v='varying vec2 vp;\n'
         s.vertexShader=v+'uniform mat4 vpFrame;\n'+s.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vp=(vpFrame*modelMatrix*vec4(position,1.)).xz;
         `)
         s.fragmentShader=v+`
           uniform sampler2D vpAO;
           float vpHash(vec2 p){
              vec3 v=fract(vec3(p.xyx)*vec3(.1071,.1031,.0917));v+=dot(v,v.zyx+31.37);return fract((v.x+v.y)*v.z);
           }
           float vpRings(vec2 p,vec2 o,float radius){
              float d=length(p-o);
              float r=abs(fract((d-radius-.218)/1.687+.5)-.5)*1.687;
              return max(r,max(d-17.004,radius-d));
           }
         `+s.fragmentShader.replace('#include <color_fragment>',`
           {
           float rings=1.;
           ®RINGS
           float aa=min(.182,fwidth(rings)*.483);
           float white=1.-smoothstep(.067-aa,.078+aa,rings);
           vec2 page=mat2(.707107,-.707107,.707107,.707107)*(vp-vec2(46.,1.))/.138;
           vec2 edge=abs(fract(page)-.5),fw=clamp(fwidth(page),.001,.437);
           float joint=smoothstep(.475-fw.x,.506+fw.x,edge.x)+smoothstep(.475-fw.y,.506+fw.y,edge.y);
           float repeat=vpHash(floor(page));
           float grit=vpHash(floor(vp*329.));
           float marks=vpHash(floor(vp*3.838));
           float salt=vpHash(floor(vp*111.));
           float pock=step(.941,salt)*step(.897,grit);
           float v=1.+.372*(repeat-.5)+.219*(grit-.5)+.066*(marks-.5)-.328*joint-.23*pock;
           float a=texture2D(vpAO,vec2((vp.x-31.)/32.,.5-vp.y/64.)).r;
           vec3 slab=mix(vec3(.195,.188,.175),vec3(.256,.253,.246),marks);
           diffuseColor.rgb=mix(slab,vec3(.512,.497,.452),white)*v*a;
           }
         `.replace('®RINGS',gardens.map(([x,z,r])=>'rings=min(rings,vpRings(vp,vec2('+x+','+z+'),'+r+'));').join('\n')))
         k.weather?.bind(s,'stone')
         k.night?.ground(s)
      }
      return m
   })()
   k.add(new T.PlaneGeometry(28.153,59.923),paint,new T.Matrix4().makeRotationX(-Q).setPosition(46.867,0,.739))
}
function outdoor(k,b,set,room,map){
   const key=map?'ovBark':'ovRock'
   if(set[key])return set[key]
   const T=k.T,m=new T.MeshStandardMaterial({map:map||null,vertexColors:!map,alphaTest:map?.468:0,side:T.DoubleSide,roughness:map?.858:.616})
   m.userData.localOrigin=true
   if(map){
      m.customProgramCacheKey=()=> 'ov-honeylocust-3'
      m.onBeforeCompile=s=>{
         s.uniforms.vpFrame={value:set.inv}
         const vars='varying vec3 ovFrond; varying vec3 ovLeaf;\n'
         s.vertexShader=vars+'uniform mat4 vpFrame;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            mat4 vpF=vpFrame*modelMatrix;
            #ifdef USE_INSTANCING
              vpF=vpF*instanceMatrix;
            #endif
            ovFrond=(vpF*vec4(position,1.)).xyz;
            ovLeaf=mat3(vpF)*position;
         `)
         s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            // Diffuse underside, darker leaf bases and sunlit crown. Avoid
            // lighting the whole quad from one normal on edge-on clumps.
            float high=smoothstep(3.52,9.26,ovFrond.y);
            float crown=step(2.003,ovFrond.y);
            float floorShade=.651+.315*smoothstep(.48,1.149,ovFrond.y);
            float occlusion=mix(floorShade,.625+high*.492,crown);
            diffuseColor.rgb*=occlusion*(.934+.157*smoothstep(-.463,.481,ovLeaf.y));
         `).replace('#include <normal_fragment_begin>',`
            #include <normal_fragment_begin>
            vec3 facing=normalize(ovLeaf*vec3(.652,.29,.652)+vec3(.073,.645,.012));
            vec3 leafN=mat3(viewMatrix)*facing;
            normal=normalize(normal*.217+leafN*.827);
         `)
      }
   }else{
      m.customProgramCacheKey=()=> 'ov-stone-grain-2'
      m.onBeforeCompile=s=>{
         const vars='varying vec3 ovSoil;\n'
         s.uniforms.vpFrame={value:set.inv}
         s.vertexShader=vars+'uniform mat4 vpFrame;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            mat4 vpObject=modelMatrix;
            #ifdef USE_INSTANCING
              vpObject=vpObject*instanceMatrix;
            #endif
            ovSoil=(vpFrame*vpObject*vec4(position,1.)).xyz;
         `)
         s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 ovJitter=floor(vec2(ovSoil.x+ovSoil.y*.618,ovSoil.z+ovSoil.y*.987)*248.);
            vec3 ovSalt=fract(ovJitter.xyx*vec3(.1031,.113,.137));
            ovSalt+=dot(ovSalt,ovSalt.zyx+33.);
            float grain=fract((ovSalt.x+ovSalt.y)*ovSalt.z);
            if(ovSoil.x>43.31&&ovSoil.x<51.12&&ovSoil.y<.443){
               int bed=int(clamp(floor((ovSoil.z+28.011)/10.854),0.,4.));
               vec3 core[5];
               core[0]=vec3(46.478,-22.563,3.107);core[1]=vec3(47.199,-11.783,3.253);
               core[2]=vec3(47.726,-.843,3.337);core[3]=vec3(47.604,10.075,3.214);
               core[4]=vec3(47.242,20.818,3.187);
               vec2 q=ovSoil.xz-core[bed].xy;
               float edge=core[bed].z-length(q);
               if(edge>-.05&&edge<.55&&ovSoil.y>.102){
                  float part=atan(q.y,q.x)*1.59154943;
                  float joint=abs(fract(part+.5)-.5);
                  float divide=1.-smoothstep(.001,.004+min(.011,fwidth(part)*.68),joint);
                  diffuseColor.rgb*=.722+.279*smoothstep(.19,.374,ovSoil.y);
                  diffuseColor.rgb*=.891+.191*grain-.389*divide;
               }
            }
            diffuseColor.rgb*=.929+.142*grain;
         `)
      }
   }
   return set[key]=m
}


function summer(k,c,index){
   const r=k.rng(1002304+1651*index)
   {
      const hsl=(h,s,l)=>'hsl('+h+','+s+'%,'+l+'%)'
      const blade=(x,y,t,r,hue,lit,ratio=.432)=>{
         c.save();c.translate(x,y);c.rotate(t)
         c.fillStyle=hsl(hue,31+lit*.21,lit)
         c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*ratio,-r*.23,r*ratio,-r*.61,0,-r)
         c.bezierCurveTo(-r*ratio,-r*.58,-r*ratio,-r*.27,0,0);c.fill()
         c.fillStyle='#eaffb423';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(r*ratio,-r*.23,r*ratio,-r*.61,0,-r);c.fill()
         c.restore()
      }
      function twig(x,y,X,Y){
         c.strokeStyle='#715531';c.lineWidth=.846
         c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
         const a=Math.atan2(X-x,y-Y)
         for(let j=0;j<13;j++){
            const t=.086+.914*j/12,u=x+(X-x)*t,v=y+(Y-y)*t,b=j%2?1:-1
            const h=65+r()*35,l=(1.322-.486*t)*(9+r()*7)
            blade(u,v,a+b*(.433+r()*.881),l,h,13+r()*26,.359)
         }
      }
      if(index<2){
         const j=index,x=256+j*512,y=378
         c.save();c.beginPath();c.rect(j*512,0,512,384);c.clip()
         const limbs=8+j*2
         for(let i=0;i<limbs;i++){
            const t=(i/(limbs-1)-.5)*2.074+(r()-.5)*.263
            const X=x+sin(t)*(114+r()*51),Y=y-cos(t)*(193+r()*75)
            c.strokeStyle='#574329';c.lineWidth=2.15;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
            for(let l=0;l<12;l++){
               const f=.12+l*.079,u=x+(X-x)*f,v=y+(Y-y)*f,a=t+(l%2?1:-1)*(.713+r()*.351)
               const d=(55+r()*42)*(1.238-.641*f)
               twig(u,v,u+sin(a)*d,v-cos(a)*d)
            }
         }
         c.restore()
      }
      // Four sprays. Preserve transparent margins around the leaf tips so
      // none of the grazing views sees an atlas cut across a plant.
      if(index>=2){
         const j=index-2,l=256*j,x=l+128
         c.save();c.beginPath();c.rect(l,390,256,370);c.clip()
         for(let i=0;i<327;i++){
            const a=(r()-.5)*2.47,u=x+(r()-.5)*136,v=732-r()*172,d=21+r()*37
            blade(u,v,a,d,79+36*r(),10+21*r(),.362)
         }
         for(let i=0;i<32;i++){
            const X=x+(r()-.5)*171,Y=459+r()*132
            c.strokeStyle='#385425';c.lineWidth=2.1;c.beginPath();c.moveTo(x+(X-x)*.825,704);c.lineTo(X,Y);c.stroke()
            const hue=[282,237,62,338][j]
            for(let a=0;a<6;a++)blade(X,Y,a*PI/3,13+r()*7,81+30*r(),22+17*r(),.71)
            if(i%4!==0&&j!==2||i%3===0&&j===2){
               for(let p=0;p<7;p++){
                  const t=p*tau/7
                  c.beginPath();c.fillStyle=hsl(hue+7*r(),53+16*r(),(j===2?85:64)+13*r());c.arc(X+5*sin(t),Y+5*cos(t),3+r()*3.5,0,tau);c.fill()
               }
               c.fillStyle='#eeb149';c.beginPath();c.arc(X,Y,3.1,0,tau);c.fill()
            }
         }
         c.restore()
      }
   }
}
function groundCover(k,c,form){
   const r=k.rng(877135+form*311)
   c.save();c.translate(form*512,776);c.beginPath();c.rect(0,0,512,240);c.clip()
   // Work outwards from the crown. Each stem splits into paired leaves
   // with a warm vein, a shaded side, and a very fine highlight.
   function leaf(x,y,a,d,w,lit){
      c.save();c.translate(x,y);c.rotate(a)
      const hue=form?82+r()*25:71+r()*32,sat=29+r()*21
      c.fillStyle='hsl('+hue+','+sat+'%,'+lit+'%)'
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-.21*d,-.62*w,-.69*d,.06*w,-d)
      c.bezierCurveTo(.81*w,-.64*d,.93*w,-.28*d,0,0);c.fill()
      c.fillStyle='rgba(198,221,122,.174)'
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.93*w,-.28*d,.81*w,-.64*d,.06*w,-d);c.fill()
      c.strokeStyle='#d2d78074';c.lineWidth=.77;c.beginPath();c.moveTo(0,0);c.lineTo(.039*w,-.78*d);c.stroke()
      c.restore()
   }
   for(let j=0;j<39;j++){
      const q=(j-19)/19,t=q*1.214+(r()-.5)*.253
      const first=246+(r()-.5)*87,last=258+q*151+(r()-.5)*26
      const top=42+r()*78+abs(q)*27,rise=227-top
      c.strokeStyle=['#47552b','#506723','#647633','#294024'][j%4];c.lineWidth=1.6+r()
      c.beginPath();c.moveTo(first,222);c.quadraticCurveTo((first+last)*.5,155,last,top);c.stroke()
      for(let l=0;l<11;l++){
         const p=(l+.53)/11,x=first+(last-first)*p,y=220-rise*p
         const a=t*.48+(l%2?-1:1)*(.721+r()*.663)
         leaf(x,y,a,17+r()*26,9+r()*10,12+r()*17+p*6)
      }
      leaf(last,top,t*.61,21+r()*15,10+r()*7,25+r()*8)
      if(form&&j%7===2)for(let m=0;m<5;m++){
         c.fillStyle=m===2?'#e0b957':'#fefff0'
         c.beginPath();c.arc(last+5*cos(m*1.61),top+5*sin(m*1.61),3+r()*2,0,tau);c.fill()
      }
   }
   c.restore()
}
function millwork(H,lod){
   const {B,R,lathe,instances}=H
   for(const [x,z,r] of gardens){
      // Turned seat with a low shadow joint, softly polished lip and
      // bronze drainage slots on a second dark, recessed ring.
      lathe(x,0,z,[[r-.376,-.037],[r-.342,.041],[r-.287,.078],[r-.163,.116],[r-.093,.162],
         [r-.036,.225],[r-.017,.272],[r-.031,.341],[r-.095,.389],[r-.172,.417],[r-.396,.423],[r-.49,.394],
         [r-.515,.326],[r-.534,.213]],marble,0,lod?22:56)
      lathe(x,0,z,[[r-.111,.005],[r+.081,.005],[r+.068,.022],[r+.026,.037],[r-.153,.048]],bronze,0,lod?22:56)
      lathe(x,0,z,[[r-.459,.324],[r-.51,.409],[r-.821,.497],[r-1.17,.563],[.348,.74],[.041,.732]],lod?leaf:0x27321a,0,lod?18:41)
      if(lod)R(x,.371,z,x,6.288,z,.174,bark,0,6,.073)
   }
   if(lod)return
   instances('Vanderbilt · protective bollards',posts.map(([x,z])=>[x,.003,z,0]),({lathe})=>{
      lathe(0,0,0,[[.172,-.023],[.17,.091],[.151,.104],[.151,.914],[.138,.931],[.133,.936],[0,.938]],bronze,0,12)
      lathe(0,0,0,[[.136,.937],[.14,.948],[.12,.966],[.058,.977],[0,.979]],brass,0,12)
   })
   for(let x of [38.113,39.328])for(let z of [-28.559,28.568]){
      // A pair of unobtrusive bronze sign pylons at each approach.
      B(x,.972,z,.059,1.981,.104,bronze)
      B(x,1.968,z,.108,.063,.151,brass)
   }
   for(let z of [-28.556,28.573]){
      B(38.731,1.448,z,1.159,.857,.081,iron)
      for(const s of S){
         B(38.731,1.448+.424*s,z,1.181,.029,.107,brass)
         B(38.731+.573*s,1.448,z,.023,.822,.106,bronze)
      }
   }
}
function perennials(H,r){
   const {instances}=H
   const beds=[[],[],[],[]],crowns=[],leaves=[]
   for(const [i,[x,z,R]] of gardens.entries()){
      const curl=a=>sin(a*4.72+i*1.134)*.076+sin(a*8.756-i*.439)*.043
      // Arching hostas sit just inside the seat reveal and occasionally
      // reach over it. Their curved tips break up the perfect lathed rim.
      for(let j=0;j<93;j++){
         const theta=tau*(j+.439*r())/93,d=R-.633-r()*.166,s=.801+r()*.41
         const x0=x+d*sin(theta),z0=z+d*cos(theta),v=.471+.029*sin(j*.814)
         const tone=[0x3d4b28,0x4c622f,0x565e28,0x3c5821,0x294820,0x3d5d2c][(j+i)%6]
         if(j%3!==1)leaves.push([x0,v-.034,z0,theta+r()*.36,s,s*.913+curl(theta),s,tone])
         const h=v+.047+.035*sin(theta*7.63)
         crowns.push([x0,h,z0,theta,s,s*(.836+r()*.376),s])
         if(j%2===0)crowns.push([x0-.253*sin(theta),v+.126,z0-.253*cos(theta),theta+.842,s,.837*s,s])
      }
      for(let j=0;j<147;j++){
         const d=sqrt((j+.5)/147)*(R-.891),a=2.39996*j+.07*r()
         const q=1.132+r()*.419+curl(a)*1.24
         const u=x+d*sin(a),v=z+d*cos(a),h=.772-.461*(d/R)**2
         const slot=d>R-1.354?2:i%2?(j%5===1?3:0):(j%4===1?2:1)
         beds[slot].push([u,h+.079*q,v,a,.829*q,.653*q,.881*q])
      }
   }
   instances('Vanderbilt · border sprays',crowns,({F,panel})=>{
      const a=[3,778,506,237],b=[515,778,506,237]
      F([-.331,-.083,.013],[.383,-.129,.033],[.356,.259,.342],[-.302,.168,.289],a)
      F([-.313,-.091,.105],[.364,-.103,.118],[.351,.067,.324],[-.387,.017,.414],b)
      F([-.317,-.121,.161],[.356,-.146,-.153],[.357,.263,-.141],[-.277,.331,.192],b)
      F([-.371,-.111,-.121],[.362,-.127,.143],[.372,.264,.199],[-.367,.213,-.077],a)
   })
   instances('Vanderbilt · hostas',leaves,({F})=>{
      for(let j=0;j<8;j++){
         const t=j<5?-.294+(j-2)*.71:(j-6)*1.078
         const d=.233+.043*cos(j*1.414),h=.217+.063*sin(j*2.63)
         const p=(s,y,w=0)=>[d*s*sin(t)+w*cos(t),h*y,d*s*cos(t)-w*sin(t)]
         const base=[0,0,0],left=p(.445,.784,-.041),right=p(.445,.797,.043),spine=p(.461,.889,.005)
         const L=p(.797,.868,-.036),R=p(.797,.869,.034),m=p(.796,1.003,.004)
         const tip=p(1.079,j<5?.647:1.096)
         F(base,left,spine,null,0x9cab79)
         F(base,spine,right,null,0xc3d2a4)
         F(left,L,m,spine,0xc4ce94)
         F(spine,m,R,right,0xe5eabc)
         F(L,tip,m,null,0xe2e9b7)
         F(m,tip,R,null,0xf9ffee)
      }
   })
   beds.forEach((list,i)=>{
      instances('Vanderbilt · flowering perennial '+i,list,({F,panel})=>{
         const a=[i*256+2,404,251,343]
         panel(0,.037,0,.634,.608,a)
         panel(0,.045,.013,.64,.614,a,1.193)
         F([-.281,-.195,-.177],[.264,-.193,-.174],[.246,.293,.178],[-.314,.246,.201],a)
      })
   })
}
function canopies(H,r){
   const {R,instances}=H
   const clouds=[[],[]]
   for(const [i,[x,z,rad]] of gardens.entries()){
      const d=sin(z*14.19)*.241,F=1.-i*.018
      R(x,.616,z,x+.046,3.414,z+d,.161,bark,0,9,.107)
      R(x+.046,3.414,z+d,x-.14,5.498,z+.371,.109,0x664b38,0,7,.073)
      R(x-.14,5.498,z+.371,x+.241,7.243*F,z+.261,.071,bark,0,6,.031)
      for(let j=0;j<15;j++){
         const a=j*2.399+r()*.847,p=2.735+j*.219
         const X=x+.991*sin(a),Z=z+.924*cos(a),h=p+.606+r()*.583
         const dist=1.93+r()*1.214
         R(x+.041,p,z+.041,X,h,Z,.069,bark,0,6,.043)
         for(let l=0;l<2;l++){
            const t=a+(l?-.385:.422)
            const u=x+dist*sin(t),v=z+dist*cos(t),y=h+.611+r()*.739
            R(X,h,Z,u,y,v,.044,bark,0,5,.012)
            for(let q=0;q<3;q++){
               const theta=t+.911-q*1.274,b=.921+r()*.847,m=y+.322+r()*.589
               const U=u+sin(theta)*.512,V=v+cos(theta)*.476
               R(u,y,v,U,m,V,.014,bark,0,4,.006)
               clouds[(j+l+q)%2].push([U,m+.633,V,theta,1.364*b,.994*b,1.298*b])
            }
         }
      }
      for(let j=0;j<14;j++){
         const a=j*2.4,p=1.943+r()*.513
         clouds[j%2].push([x+sin(a),7.688+cos(z)+sin(a)*.711,z+cos(a),a,p,p*.84,p])
      }
   }
   for(let i=0;i<2;i++)instances('Vanderbilt · honeylocusts '+i,clouds[i],({panel,F})=>{
      const q=[i*512+2,1,508,379]
      panel(0,-.022,0,1.632,1.287,q,.024)
      panel(.063,0,-.059,1.589,1.303,q,1.193)
      F([-.605,-.346,-.155],[.659,-.251,-.237],[.706,.321,.601],[-.414,.399,.589],q)
      F([-.58,-.36,.304],[.527,-.162,.814],[.569,.339,-.475],[-.524,.355,-.608],q)
   })
}
function furniture(H){
   const {instances,B,R,G,lathe}=H
   instances('Vanderbilt · white folding chairs',moveable.map(a=>[a[0],0,a[1],a[2]]),({B,R})=>{
      for(const s of S){
         const x=.184*s
         R(x,.013,-.221,x,.423,.181,.013,pearl,0,5)
         R(x,.013,.204,x,.438,-.169,.014,white,0,5)
         R(x,.414,-.154,x,.827,-.232,.013,pearl,0,5)
         R(-.195,.034,.204*s,.195,.034,.204*s,.014,white,0,5)
      }
      for(let j=-2;j<=2;j++)B(0,.445+.002*j*j,j*.079,.406,.023,.068,white)
      for(let j=0;j<3;j++)B(0,.646+j*.076,-.206-j*.017,.417,.053,.025,white,0,0,-.185)
   })
   // Occupied seats at the white tables use the same fixed positions as
   // the crowd system. Keep the trays close to the centre, away from hands.
   const paper=0xe9ddc6,kraft=0xad7849,red=0x96452b
   function cup(x,z,c){
      R(x,.001,z,x,.004,z,.049,0x908474,0,8)
      lathe(x,0,z,[[.031,.004],[.042,.127],[.039,.132]],paper,0,9)
      lathe(x,0,z,[[.035,.037],[.041,.097],[.039,.102]],c,0,9)
      lathe(x,0,z,[[.044,.126],[.044,.133],[.04,.137],[.038,.144],[0,.144]],iron,0,9)
      B(x,.144,z+.032,.019,.006,.007,0x121414)
   }
   function bottle(x,z){
      R(x,.001,z,x,.004,z,.046,0x78827f,0,9)
      lathe(x,0,z,[[.031,.003],[.035,.019],[.035,.162],[.017,.201],[.017,.221]],0x72b7c9,0,9)
      lathe(x,0,z,[[.037,.061],[.037,.135]],0x236381,0,9)
      lathe(x,0,z,[[.038,.086],[.038,.103]],0xd9d1c3,0,9)
      lathe(x,0,z,[[.019,.218],[.019,.237],[0,.237]],0xaed9e8,0,9)
   }
   function carton(){
      B(0,.004,0,.177,.006,.142,0xb2a387)
      B(0,.034,0,.167,.058,.134,kraft)
      B(0,.071,0,.179,.019,.143,0xd3ad76)
      B(.043,.083,0,.048,.004,.144,red)
      B(.043,.059,.073,.047,.047,.004,red)
      B(-.034,.083,0,.071,.004,.059,paper)
      for(let i=-1;i<=1;i++)B(-.034,.087,i*.013,.048,.002,.006,iron)
   }
   function journal(){
      B(0,.007,0,.146,.012,.201,0x49423d)
      B(0,.017,0,.141,.008,.197,paper)
      for(let i=0;i<11;i++)B(.004,.022,.081-i*.013,.099-(i%3)*.009,.002,.002,0x99958e)
      B(.015,.023,-.082,.113,.003,.018,0x363d40)
      R(-.083,.007,.063,-.097,.007,-.075,.006,0x935c2f,0,5)
   }
   for(let [j,theta] of [[1,5.72],[2,5.42],[3,.417],[4,4.671],[5,4.437],[6,.914],[7,2.082],[8,.287],[10,2.66]]){
      const [x,z]=tables[j]
      G(x,.77,z,theta,()=>{
         if(j%4===1)bottle(-.146,.047)
         else cup(-.162,.064,j===6||j===3?0x1a5c49:j===8?red:kraft)
         if(j===2||j===10)cup(.187,-.037,0x1d4a6b)
         if(j===1||j===3||j===7||j===10)carton()
         if(j===6||j===8)G(.058,0,-.04,.14,journal)
         if(j===4||j===10)bottle(.106,.166)
         if(j===2||j===5){
            B(.024,.005,.061,.079,.01,.158,0x262b2d,.138)
            B(.024,.011,.061,.071,.003,.148,0x476574,.138)
         }
      })
   }
   instances('Vanderbilt · white folding tables',tables.map(([x,z],j)=>[x,0,z,j*2.389]),({B,R,lathe})=>{
      R(0,.741,0,0,.77,0,.352,white,0,16)
      for(const s of S){
         R(s*.184,0,-.214,s*.092,.742,.212,.016,pearl,0,6)
         R(s*.116,0,.222,s*.151,.742,-.237,.016,white,0,6)
         R(-.197,.021,s*.209,.197,.021,s*.209,.018,white,0,5)
      }
   })
}
})()

