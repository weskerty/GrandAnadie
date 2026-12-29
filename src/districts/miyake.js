// The Hudson Street shop in its final week, December 2025. The titanium
// folds, lower showroom and merchandising are an architectural study.
// Public sources and registration are in research/miyake.md.
;(()=>{
'use strict'
const {sin,cos,abs,atan2,PI,hypot,max,min,floor,ceil,sqrt,round}=Math,H=PI*.5,P=[-1,1]
const cream=0xd9cfbe,pale=0xe7e1d5,iron=0x272726,steel=0x838584,ink=0x181b1b,ash=0x69584a,bronze=0x54423a,
  pewter=0x504b47,brick=0xbf593f,oxide=0x973b2e,clay=0xc87956,basalt=0x6e6b67,gray=0x9d9b96,
  satin=0xc4c2bd,ochre=0xb78758,maple=0xe5c28d,black=0x151619
const edge=7.67137,rear=-30.196,door=3.617,level=.505,deck=-.179,apron=1.875,returnX=8.769
const stair=-1.849,opening=1.147,start=-12.712,tread=.281,step=.167,count=21,foot=start-count*tread,lower=-count*step
const west=-26.881,left=-5.215,right=7.225
const materials=new WeakMap()
const upperWalls=[
   [left,-2.115,door-.833,-.112],[door+.833,-2.115,right,-.112],
   [2.243,-7.156,4.895,-3.409],[2.886,-12.228,4.971,-10.188],
   [6.347,-19.572,right,-5.283],[left,-10.785,-4.35,-3.375],
   [-2.523,-7.312,-1.131,-5.982],[.182,-10.226,1.419,-8.712],
   [left,-23.998,-4.373,-14.43],[.853,-22.333,2.668,-19.662],
   [4.654,-25.682,right,-22.661],[left,west,-3.373,-23.383],
   [-1.021,-25.597,2.905,-24.857]
]
const lowerWalls=[
   [left,-8.766,-4.446,-3.264],[right-.974,-12.226,right,-2.667],
   [2.315,-7.472,4.398,-4.611],[.846,-13.481,2.828,-11.864],
   [-2.721,-9.713,-1.174,-8.315],[left,-22.937,-4.24,-12.39],
   [right-.991,-22.132,right,-15.889],[1.888,-21.948,4.046,-18.806],
   [-.339,-25.391,2.766,-24.556],[left,west,-3.226,-24.247]
]
const clear=(x,z,walls)=>{
   for(const [a,b,c,d] of walls)if(x>a-.168&&x<c+.168&&z>b-.168&&z<d+.168)return false
   return true
}
const inside=(x,z)=>x>left&&x<right&&z>west&&z<.049
function place(b,grade,world,angle){
   const f=b.edges[3],r=f.a+angle,c=cos(r),s=sin(r),[X,Z]=world(f.x,f.z)
   const toLot=(u,v)=>[f.x+u*f.c+v*f.s,f.z-u*f.s+v*f.c]
   const street=(u,v)=>grade(...toLot(u,v))
   const aim=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
   let Y=5.701
   // Only the volume underneath this one building is open to the cellar.
   // The outside footway and glass vault retain their existing pavement.
   const fixed=n=>n.toFixed(6)
   window.IsseyOpening=worldPos=>'{vec2 ix=('+worldPos+')-vec2('+fixed(X)+','+fixed(Z)+');'+
     'vec2 isum=mat2('+[c,s,-s,c].map(fixed).join(',')+')*ix;'+
     'if(all(lessThan(abs(isum-vec2(1.,-13.55)),vec2(6.191,13.43))))discard;}'
   function init(k){
      Y=street(edge,0)+level
      const [x,z]=aim(door,0)
      ;(k.landmarkRetail??=[]).push({id:String(b.id),x,z,y:Y,ry:r,manual:true,landmark:true,
          title:'Issey Miyake · 2025',name:'Issey Miyake · 2025',label:'ISSEY MIYAKE · 2025',
          kind:'shop',num:119,street:'Hudson Street',seed:1191888,sign:0,j:119,gap:.182,h:5.678,head:3.658,
          w:(right-door)*2,lo:left-door,hi:right-door,depth:-west,
          walls:upperWalls.map(([a,b,c,d])=>[a-door,b,c-door,d]),
          staff:[{x:2.05-door,z:-25.983,ry:.014},{x:5.754-door,z:-8.981,ry:H,role:'browse'}]})
   }
   function walk(x,z,y,blocked=false){
      if(x< -31||x>4.535||z< -119||z> -100.61)return
      const u=(x-f.x)*f.c-(z-f.z)*f.s,v=(x-f.x)*f.s+(z-f.z)*f.c
      if(inside(u,v)){
         const d=abs(u-stair)
         if(d<opening&&v<start&&v>=foot){
            if(blocked)return d>opening-.276
            return Y-step*min(count,1+floor((start-v)/tread))
         }
         const downstairs=y<Y-.056
         if(!blocked)return downstairs?Y+lower:Y
         if(u<left+.186||u>right-.186||v<west+.21)return true
         if(v>-.386&&(downstairs||abs(u-door)>.657))return true
         if(d>opening-.276&&d<opening+.169&&v<start+.086&&v>foot-.167)return true
         if(downstairs&&d<opening+.185&&v>=start&&v<start+.225)return true
         if(!downstairs&&d<opening+.25&&v<foot+.061&&v>foot-.319)return true
         return !clear(u,v,downstairs?lowerWalls:upperWalls)
      }
      if(v<0&&u<edge+.11&&u>-edge-.058&&v>rear-.04){
         if(u< -5.58&&v>-.412){
            if(blocked)return v<-.111
            return Y+deck
         }
         return blocked?true:undefined
      }
      if(u< -edge-.037||u>9.682||v>3.367||v<rear-.006)return
      if(v>=-.002||u>=edge-.019&&v>=-3.019){
         const a=max(0,ceil((v-apron)/.284)),b=max(0,ceil((u-returnX)/.277))
         if(blocked){
            if(abs(u+edge-.086)<.149&&v<apron+1.404)return true
            if(u>edge-.173&&u<returnX+.164&&abs(v+3.019)<.175)return true
            if(v<.211&&abs(u-door)>.671&&u<edge+.203)return true
            if(u<edge+.184&&v<0)return true
            return false
         }
         if(v<.184&&abs(u-door)<.834)return Y
         return max(street(u,v)+.016,Y+deck-.159*max(a,b))
      }
      if(v< -21.157&&u<9.051){
         if(blocked)return abs(u-8.842)<.206||abs(v+21.265)<.203||abs(v-rear)<.213
         return Y-.116
      }
      if(blocked)return u<edge+.19
      if(u<9.056)return street(u,v)+.016
   }
   return {init,walk,block:(x,z,y)=>!!walk(x,z,y,true),build:(k,m,lod)=>build(k,m,lod,street,Y,f),aim}
}
window.Miyake={place}

// A single sheet for the four-sided iron castings, fitted flooring,
// engraved labels, timber slats, glass markings and lightbox graphics.
function palette(k){
   if(materials.has(k.shared))return materials.get(k.shared)
   const {T}=k,pieces={},r=k.rng(119254)
   const map=k.tex(1024,1024,c=>{
      const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
      const tile=(name,x,y,w,h,paint)=>{
         const g=new T.PlaneGeometry(),uv=g.attributes.uv
         for(let i=0;i<4;i++)uv.setXY(i,(x+2+(w-4)*uv.getX(i))/1024,1-(y+2+(h-4)*(1-uv.getY(i)))/1024)
         pieces[name]=g
         c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y)
         paint(w,h)
         c.restore()
      }
      const text=(str,x,y,font,fill,W)=>{c.fillStyle=fill;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,W)}
      const grad=(x,y,a,b,...list)=>{
         const p=c.createLinearGradient(x,y,a,b)
         list.forEach((q,i)=>p.addColorStop(i/(list.length-1),q));return p
      }
      tile('oak',0,0,512,512,(w,h)=>{
         rect(0,0,w,h,'#9c8769')
         for(let i=0;i<12;i++){
            const x=i*w/12,t=171+r()*36
            rect(x,.1,w/12-.51,h,'rgb('+(t+27)+','+t+','+(t-44)+')')
            rect(x,i*315%458,w/12,.776,'#82633d')
         }
         for(let i=0;i<674;i++){
            const x=w*r(),y=h*r()
            rect(x,y,.36+.841*r(),121*r(),i%2?'#59250923':'#fff8c933')
         }
         rect(0,0,w,h,grad(0,0,w,0,'#321b164e','#ffe69700','#fff9bc18','#37291b46'))
      })
      tile('light',512,0,512,256,(w,h)=>{
         rect(0,0,w,h,grad(0,0,405,193,'#1f4272','#4995cb','#6bb3ce','#77b1d3','#05264b'))
         for(let j=0;j<63;j++){
            const t=(j/62)*PI
            c.fillStyle=j%2?'#eda0ad':'#b6366b'
            c.beginPath();c.moveTo(217+30*cos(t),35+18*sin(t))
            c.bezierCurveTo(148+140*cos(t),68,262+140*sin(t*1.5),149,213+106*cos(t*.963),227+26*sin(t*1.57))
            c.lineTo(217+88*cos(t*.963),225+21*sin(t*1.57))
            c.bezierCurveTo(267+141*sin(t*1.5),149,151+140*cos(t),68,219+30*cos(t),35)
            c.fill()
         }
         text('ISSEY MIYAKE',w/2,220,'bold 21px Arial','#ffffff',322)
      })
      tile('label',512,256,512,96,(w,h)=>{
         rect(0,0,w,h,'#2b2d2b')
         text('ISSEY MIYAKE',w/2,h/2,'bold 54px Arial','#e9e6dd',471)
      })
      for(let i=0;i<3;i++)tile(['18','88','relief'][i],512+168*i,352,168,90,(w,h)=>{
         rect(0,0,w,h,'#984333')
         for(let j=0;j<4;j++){
            const x=27+38*j
            for(let n=0;n<8;n++){
               const a=PI*n/4
               c.fillStyle='#52241b';c.beginPath();c.ellipse(x+12*cos(a),45+16*sin(a),16,6,a,0,PI*2);c.fill()
               c.fillStyle='#c36849';c.beginPath();c.ellipse(x+13*cos(a)-1,44+15*sin(a),14,4,a,0,PI*2);c.fill()
            }
         }
         if(i===2)return
         c.beginPath();c.arc(84,45,39,0,PI*2);c.fillStyle='#692f27';c.fill()
         c.lineWidth=4;c.strokeStyle='#bf684f';c.stroke()
         text(i?'88':'18',84,47,'bold 55px Georgia','#f9eac9',60)
      })
      tile('address',512,442,224,70,(w,h)=>{
         rect(0,0,w,h,'#252929');text('117',w/2,h/2,'bold 57px Georgia','#e8c893',145)
      })
      tile('exit',736,442,288,70,(w,h)=>{
         rect(0,0,w,h,'#231714');text('EXIT',w/2,h/2,'bold 59px Arial','#ff4e3b',171)
      })
      tile('panel',0,512,256,512,(w,h)=>{
         rect(0,0,w,h,grad(0,0,w,0,'#261e19','#524841','#403c36','#2c2826'))
         for(let i=0;i<1758;i++){
            const x=r()*w,y=r()*h
            rect(x,y,.454+2.293*r(),23*r(),i%2?'#22181861':'#9f937c2a')
         }
         for(let f of [6,14,24]){
            c.lineWidth=5;c.strokeStyle=f===14?'#1f2019':'#735f4e'
            c.strokeRect(f,f,w-2*f,h-2*f)
         }
         for(let u of [0,1,2]){
            const Y=h*(u+.5)/3
            c.strokeStyle='#7c6854';c.lineWidth=4
            c.beginPath();c.moveTo(69,Y);c.lineTo(128,Y-53);c.lineTo(187,Y);c.lineTo(128,Y+53);c.closePath();c.stroke()
            for(let j=0;j<7;j++){
               const t=j*PI/7
               c.beginPath();c.ellipse(128,Y,25,5,t,0,2*PI);c.stroke()
            }
         }
      })
      tile('mortar',256,512,512,512,(w,h)=>{
         rect(0,0,w,h,'#e7e0cd')
         for(let i=0;i<1619;i++)rect(w*r(),h*r(),r()*4,r()*2,i%2?'#544d351f':'#fffef699')
         rect(0,0,w,h,grad(0,0,0,h,'#5e462c3a','#fde4b300','#fff4cf11','#65493b48'))
      })
      tile('slats',768,512,256,512,(w,h)=>{
         rect(0,0,w,h,'#45301d')
         for(let i=0;i<16;i++){
            const x=i*16
            rect(x,0,11,h,'#9b7143')
            rect(x+2,0,5,h,'#d6a565')
            rect(x+7,0,3,h,'#69442b')
         }
      })
   })
   const standard=(params)=>new T.MeshStandardMaterial(params)
   const sheet=standard({map,emissiveMap:map,emissive:0x594c39,roughness:.675,metalness:.116})
   const lit=new T.MeshBasicMaterial({map}),tube=new T.MeshBasicMaterial({color:0xffecc0})
   const clear=k.shared.walkRetail?.glass||new T.MeshBasicMaterial({color:0xa4c1df,opacity:.142,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
   const well=standard({color:0x8ab0ae,opacity:.286,transparent:true,side:T.DoubleSide,metalness:.231,roughness:.16,depthWrite:false,forceSinglePass:true})
   for(let mat of [lit,tube,clear,well])mat.userData.noShadow=true
   const decor=standard({vertexColors:true,metalness:.114,roughness:.54})
   const cube=new T.BoxGeometry()
   cube.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(cube.attributes.position.count*3),3))
   decor.name='Hudson · workshop fittings'
   sheet.customProgramCacheKey=()=>'Miyake gallery oak v1'
   sheet.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 imP=cameraPosition-(vViewPosition*mat3(viewMatrix));
         vec2 imV=imP.xz-vec2(-359.97030,601.82918);
         vec2 imU=mat2(-.433315,.901242,-.901242,-.433315)*imV;
         float imFl=step(.5,vMapUv.y)*(1.-step(.5,vMapUv.x));
         float imSide=smoothstep(.1,1.24,min(imU.x+5.215,7.225-imU.x));
         float imPatch=smoothstep(.28,.91,.5+.5*sin(1.683*imU.y+.08*imU.x)*cos(1.69*imU.x+.24));
         float imBeam=1.-smoothstep(.15,6.8,abs(imU.y));
         vec2 imDist=imU-vec2(4.4,-2.562);
         float imGlass=exp2(-.274*dot(imDist,imDist));
         float imAo=1.-smoothstep(.012,.881,length(max(abs(imU-vec2(3.55,-5.116))-vec2(1.234,.453),vec2(0.))));
         imAo+=1.-smoothstep(.025,.415,length(max(abs(imU-vec2(-1.871,-6.642))-vec2(.481,.452),vec2(0.))));
         imAo+=1.-smoothstep(.025,.429,length(max(abs(imU-vec2(.785,-9.435))-vec2(.471,.456),vec2(0.))));
         imAo+=1.-smoothstep(.025,.572,length(max(abs(imU-vec2(1.716,-20.6))-vec2(.613,.599),vec2(0.))));
         imAo*=step(4.92,imP.y);
         imAo+=1.-smoothstep(.016,.413,length(max(abs(imU-vec2(1.084,-25.183))-vec2(1.622,.369),vec2(0.))));
         imAo+=1.-smoothstep(.13,.794,length(max(abs(imU-vec2(-4.319,-25.644))-vec2(.75,1.19),vec2(0.))));
         float imLit=.619+.551*imSide+.165*imPatch+.547*imBeam+.536*imGlass;
         vec3 imFloor=outgoingLight*vec3(1.166,1.044,.891)*imLit*(1.-.58*imAo);
         outgoingLight=mix(outgoingLight,imFloor,imFl);
         float imWall=step(.25,vMapUv.x)*step(vMapUv.x,.75)*step(vMapUv.y,.5);
         outgoingLight*=mix(vec3(1.),vec3(1.42,1.29,1.015)*(.845+.312*imPatch+.22*imBeam),imWall);
         #include <opaque_fragment>`)
   }
   const titanium=standard({vertexColors:true,side:T.DoubleSide,roughness:.359,metalness:.48})
   titanium.name='Hudson · folded titanium'
   // Broad warm bands from the maple ceiling alternate with cool strips
   // from the daylight openings. Evaluate in world space for a stable
   // reflected environment as the camera walks under and around a fold.
   titanium.customProgramCacheKey=()=>'Miyake interior titanium v1'
   titanium.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 imR=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
         vec3 imL=vec3(dot(imR.xz,vec2(-.433315,-.901242)),imR.y,dot(imR.xz,vec2(.901242,-.433315)));
         float imSky=smoothstep(.26,.99,imL.z)*smoothstep(-.65,-.16,imL.y);
         float imGlow=smoothstep(.42,.59,imL.y)*(1.-smoothstep(.752,.95,imL.y));
         float imSoft=smoothstep(-.917,-.739,imL.y)*(1.-smoothstep(-.617,-.437,imL.y));
         float imVivid=sin(imL.y*15.84+imL.x*2.091+imL.z*1.923);
         float imEave=smoothstep(.729,.897,imVivid);
         float imLux=.478+.149*sin(7.513*imL.y+1.109*imL.x)+.151*imL.z+.235*imEave;
         vec3 imTint=mix(vec3(.446,.408,.364),vec3(.701,.617,.446),smoothstep(.025,.821,imL.y));
         imTint=mix(imTint,vec3(.776,.919,1.),imSky);
         imTint+=vec3(1.,.922,.787)*(.571*imGlow+.041*max(0.,sin(52.*imL.y)));
         imTint+=vec3(.995,.901,.745)*(.517*imSoft)+vec3(.733,.86,1.)*(.408*imSky);
         float imTrack=1.-smoothstep(.025,.242,abs(sin(imL.z*11.+imL.y*2.93)));
         imTint+=vec3(1.,.799,.498)*imTrack*.213;
         outgoingLight=outgoingLight*.319+diffuseColor.rgb*(.033+imTint*max(.049,imLux));
         #include <opaque_fragment>`)
   }
   const q={sheet,pieces,lit,tube,clear,well,titanium,decor,cube}
   materials.set(k.shared,q)
   return q
}

function build(k,m,lod,street,Y,f){
   const {box:B,group:G,plane:P0,rod:R,sphere:F,add,phases,T}=k,M=new T.Matrix4()
   const near=lod===0,mid=lod<2,fine=near&&!k.eco,r=k.rng(118819)
   const phase=(...jobs)=>{if(mid&&phases)phases(...jobs);else for(const run of jobs)run()}
   const addPlane=(x,y,z,w,h,material,angle=0)=>P0(x,y,z,w,h,material,0,angle)
   const icon=(j,x,y,z,w,h)=>add(m.icons[j],m.sheet,M.makeScale(w,h,1).setPosition(x,y,z))
   const wall=(x,y,z,w,h,tint)=>add(m.tint(tint),m.masonry,M.makeScale(w,h,1).setPosition(x,y,z),w,h)
   const fin=(x,z,y,h,d,c,n=6)=>R(x,y,z,x,y+h,z,d,c,n)
   let q,vault
   const rgb=new T.Color()
   function polished(x,y,z,w,h,d,c,a=0){
      const v=q.cube.attributes.color
      rgb.set(c)
      for(let i=0;i<v.count;i++)v.setXYZ(i,rgb.r,rgb.g,rgb.b)
      add(q.cube,q.decor,M.makeRotationY(a).scale(new T.Vector3(w,h,d)).setPosition(x,y,z))
   }
   function label(key,x,y,z,w,h,rx=0,lit=false){
      const patch=q.pieces[key]
      add(patch,lit?q.lit:q.sheet,M.makeRotationX(rx).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
   function pane(x,y,z,w,h){
      const g=m.plane.clone(),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,1,y+(i<2?1:-1)*h*.5)
      add(g,q.clear,M.makeScale(w,h,1).setPosition(x,y,z))
      g.dispose()
   }
   function stone(){
      const positions=[],colors=[],uv=[],indices=[],color=new T.Color()
      const vert=([x,y,z],c,v)=>{
         const i=positions.length/3
         positions.push(x,y,z);uv.push(x+z,y-z)
         color.set(c);colors.push(color.r*v,color.g*v,color.b*v)
         return i
      }
      function panel(a,b,c,d,tint=brick,s=1,t=s){
         const A=vert(a,tint,s),B=vert(b,tint,s),C=vert(c,tint,t),D=vert(d,tint,t)
         indices.push(A,B,D,D,B,C)
      }
      function rect(l,b,r,t,z=0,c=brick,a=.953,v=1){
         if(l<r&&b<t)panel([l,b,z],[r,b,z],[r,t,z],[l,t,z],c,a,v)
      }
      function surround(x,a,b,w,z,arch=false){
         const l=x-w*.5,r=x+w*.5
         panel([l,a,0],[l,a,z],[l,b,z],[l,b,0],oxide,.688,.857)
         panel([r,a,z],[r,a,0],[r,b,0],[r,b,z],oxide,.76,.573)
         panel([l,a,0],[r,a,0],[r,a,z],[l,a,z],oxide,.851,.615)
         if(!arch)panel([l,b,z],[r,b,z],[r,b,0],[l,b,0],oxide,.485,.67)
      }
      function flush(){
         if(!positions.length)return
         const g=new T.BufferGeometry()
         g.setIndex(indices)
         g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
         g.computeVertexNormals()
         add(g,m.masonry);g.dispose()
      }
      return {panel,rect,surround,flush}
   }
   G(f.x,Y,f.z,f.a,()=>{
      // Separate district stages so warm jumps never require the display
      // rails and sculptural sheets in the same geometry pass as the shell.
      const top=25.402
      const z=rear*.5
      B(0,top-.301,z,15.331,.52,-rear-.034,0x79766f)
      B(-3.541,top+.911,-21.731,3.446,2.606,5.194,0x887363)
      B(-3.541,top+2.263,-21.731,3.677,.11,5.339,steel)
      B(4.614,top+.514,-7.986,1.273,1.459,3.453,0xa4a09b)
      G(-edge,0,z,-H,()=>wall(0,11.835,0,-rear,27.13,0x965444))
      G(0,0,rear,PI,()=>wall(0,11.835,0,edge*2,27.13,0x9b513c))
      if(!mid){
         const face=(w,bays)=>add(m.tint(brick),m.distant,M.makeScale(w,26.817,1).setPosition(0,11.895,0),bays,6)
         face(edge*2,6);G(edge,0,z,H,()=>face(-rear,12))
         return
      }
      phase(function pressMetal(){q=palette(k)},
         function grillePlates(){vault=window.CityVaultLights?.(k)},
         function hudsonLofts(){elevation(edge*2,6,false)},
         function northMooreLofts(){G(edge,0,z,H,()=>elevation(-rear,12,true))},
         function fireStairs(){if(near)G(edge,0,z,H,()=>{ladder(-8.838);ladder(6.276)})},
         function doorways(){frontage()},
         function ironShutters(){sidewall()})
      if(near)phase(footway,showroom,mezzanine,sweep,folds,garments,lights)
   })

   function elevation(w,n,side){
      const pitch=w/n,skin=stone(),N=near?12:6
      for(let j=0;j<5;j++){
         const h=[5.339,8.877,13.307,16.643,20.169][j],top=[8.877,13.307,16.643,20.169,25.39][j]
         const a=h+[.432,.557,.396,.342,.75][j],height=[2.679,2.586,2.322,2.259,1.548][j],b=a+height
         const W=pitch*(side?.514:.54),r=W*.5,z=near?-.241:-.114
         let prev=-w*.5
         for(let i=0;i<n;i++){
            const x=(i+.5)*pitch-w*.5,l=x-r,t=x+r
            skin.rect(prev,h,l,top)
            skin.rect(l,h,t,a,0,brick,.959,.87)
            skin.surround(x,a,b,W,z,j===4)
            const pane=(i*7+j*3+(side?6:0))%12
            icon(pane,x,(a+b)*.5,z+.004,W+.006,height+.008)
            if(j===4){
               let A,C,E,U
               for(let step=0;step<=N;step++){
                  const angle=PI*(1-step/N),c=cos(angle),s=sin(angle),u=x+c*r,v=b+s*r
                  const p=[u,v,0],d=[u,v,z],e=[u,top,0],q=[x+c*(r+.177),b+s*(r+.177),.071]
                  if(step){
                     skin.panel(A,p,e,E,brick,.855,1.029)
                     skin.panel(C,d,p,A,oxide,.437,.71)
                     skin.panel([A[0],A[1],.072],[u,v,.072],q,U,clay,.722,.903)
                  }
                  A=p;C=d;E=e;U=q
               }
               icon((i*7+1)%12,x,b+r*.5,z-.023,W+.013,r+.067)
               B(x,b,z+.051,W,.101,.072,ink)
               if(near)B(x,b+r*.417,z+.042,.043,.828*r,.068,iron)
            }else skin.rect(l,b,t,top,0,brick,.786,1.021)
            if(near){
               B(x,(a+b)*.5,z+.036,.047,height,.048,0x373435)
               B(x,a+height*.513,z+.047,W,.058,.069,ink)
               B(x,a-.062,.022,W+.164,.139,.188,0x9f9990)
               if(j<4){
                  B(x,b+.17,.039,W+.209,.318,.228,0xb4aea5)
                  B(x,b+.324,.099,W+.244,.046,.169,0x968f81)
               }
               if(j===4){
                  label(i===2&&!side?'18':i===3&&!side?'88':'relief',x,a-.479,.083,W+.203,.611)
                  const xp=x+pitch*.5
                  if(i<n-1){
                     B(xp,b-.259,.059,pitch-W-.038,.475,.214,0x964530)
                     B(xp,b+.024,.104,pitch-W+.109,.127,.286,oxide)
                     label('relief',xp,b-.249,.186,pitch-W-.102,.408)
                  }
               }
            }
            prev=t
         }
         skin.rect(prev,h,w*.5,top)
      }
      skin.flush()
      for(let [y,h,z,d,c] of [[5.287,.203,.037,.318,iron],[5.454,.074,.141,.326,gray],[12.283,.219,.053,.247,gray],
           [12.543,.107,.091,.344,0xbab2a6],[13.114,.156,.083,.177,0x9f9489],[13.257,.102,.126,.261,cream],
           [23.389,.105,.084,.272,oxide],[23.534,.177,.111,.356,0x9b412f],
           [24.887,.414,.093,.366,oxide],[25.148,.176,.178,.486,basalt],[25.306,.143,.262,.657,steel]])
         B(0,y,z,w+(side?.14:.022),h,d,c)
      if(!near)return
      for(let i=0;i<n*3;i++){
         const x=w*((i+.5)/(3*n)-.5)
         for(let j=0;j<3;j++)B(x,24.019+.257*j,.096+.046*j,.269+.055*j,.229,.291+.093*j,j%2?oxide:0xa44831)
         B(x,25.731,.126,.021,.686,.027,iron)
      }
      B(0,25.886,.117,w,.038,.038,iron)
      B(0,25.984,.117,w,.033,.032,iron)
      if(!side)for(let u of P){
         const x=u*(w*.5-.241)
         B(x,25.478,.152,.693,.216,.616,basalt)
         for(let j=0;j<5;j++)B(x+u*j*.054,25.794+j*.067,.139,.09,.482-j*.043,.193,oxide,0,0,-u*.457)
      }
   }
   function ladder(x){
      const iron=0x4d3125
      for(let j=0;j<4;j++){
         const y=[5.681,9.402,13.678,17.014][j],top=[9.402,13.678,17.014,20.88][j],hand=j%2?1:-1
         for(let s of P){
            B(x,y-.053,.658+s*.562,3.587,.116,.076,iron)
            B(x+s*1.743,y-.049,.648,.057,.114,1.189,iron)
            R(x+s*1.582,y-.918,.019,x+s*1.582,y-.076,1.027,.029,iron,5)
            B(x+s*1.741,y+.501,1.199,.046,1.056,.048,iron)
         }
         for(let v of [.15,.53,1])B(x,y+v,1.224,3.507,.032,.04,iron)
         for(let i=0;i<=20;i++){
            const u=x-1.714+i*.172
            B(u,y+.508,1.205,.021,1.036,.026,iron)
            B(u,y-.008,.623,.081,.033,1.123,iron)
         }
         for(let z of [.413,1.032]){
            R(x-hand*1.246,y+.014,z,x+hand*1.253,top-.024,z,.036,iron,5)
            R(x-hand*1.246,y+.911,z,x+hand*1.253,top+.873,z,.023,iron,5)
         }
         for(let i=1;i<14;i++)B(x+hand*(i/14-.5)*2.496,y+(top-y)*i/14,.712,.167,.032,.612,iron)
      }
   }

   function castPier(x,w=.339){
      const y=(5.287+deck)*.5
      B(x,y,-.142,w,5.287-deck,.547,iron)
      if(!near)return
      for(let [h,b,d,w1,c] of [[-.062,.234,.238,.16,ink],[.093,.074,.196,.11,pewter],
         [.173,.096,.17,.046,iron],[.265,.088,.196,.083,pewter],[.671,.734,.184,.037,iron],
         [1.115,.157,.194,.06,pewter],[1.249,.092,.186,.046,iron],[1.351,.114,.167,.018,pewter],
         [3.724,.067,.175,.023,bronze],[3.806,.115,.197,.061,ink],[4.803,.071,.186,.031,pewter],
         [5.036,.373,.209,.096,pewter],[5.239,.089,.251,.14,iron]])
         B(x,h,d*.5+.045,w+w1,b,d+.114,c)
      label('panel',x,.673,.292,w+.016,.669)
      for(let j=0;j<(w>.5?7:4);j++){
         const n=w>.5?7:4,u=x+w*((j+.5)/n-.5)
         B(u,4.339,.155,.029,.884,.047,pewter)
         B(u,5.063,.31,.032,.278,.047,bronze,0,-.174)
      }
      for(let s of P){
         B(x+s*(w*.5-.043),2.533,.158,.022,2.122,.045,pewter)
         B(x,2.533+1.079*s,.167,w-.081,.023,.034,bronze)
      }
   }
   function grille(x,w){
      B(x,3.775,-.162,w,.124,.531,ink)
      if(near)pane(x,4.456,-.147,w,1.179)
      else B(x,4.496,-.22,w,1.225,.149,0xbfb394)
      if(!near)return
      for(let y of [3.861,5.073])B(x,y,.045,w,.041,.075,pewter)
      for(let s of P)B(x+s*w*.5,4.465,.049,.038,1.201,.064,bronze)
      const n=round(w/.205)
      const panel=(a,b,c,d)=>B(x+(a+c)*.5,(b+d)*.5,.042,.018,hypot(c-a,d-b)+.008,.019,iron,0,0,-atan2(c-a,d-b))
      // Wrought S bars turn back towards a paired scroll above eye level.
      for(let j=1;j<n;j++){
         const h=w*(j/n-.5)
         let a=h,b=3.874
         for(let i=1;i<=7;i++){
            const v=i/7
            const c=h+.034*sin(2*PI*v),d=b+1.187/7
            panel(a,b,c,d);a=c;b=d
         }
         if(fine&&j<n-1){
            a=h-.023;b=4.543
            for(let m=1;m<=8;m++){
               const t=m*.809,r=.084-m*.006
               const c=h+.058-r*cos(t),d=4.557+.112*sin(t)*r/.081
               panel(a,b,c,d);a=c;b=d
            }
         }
      }
   }
   function entry(x,w){
      // Recessed glass leaves open against brass-lined iron reveals.
      B(x,-.091,-.197,w+.024,.182,.783,basalt)
      B(x,.011,.111,w,.022,.087,satin)
      if(!near)return
      for(let s of P){
         B(x+s*.927,1.843,-.19,.061,3.656,.295,bronze)
         G(x+s*.896,0,-.648,s*H,()=>{
            pane(0,1.872,0,.968,3.592)
            for(let side of P){
               B(.456*side,1.852,.018,.037,3.631,.058,ink)
               B(0,1.86+1.815*side,.004,.952,.049,.059,satin)
               const z=side*.114
               fin(-s*.332,z,.477,2.734,.019,satin,8)
               for(let y of [.639,2.916])R(-s*.332,y,z,-s*.332,y,-z,.014,steel,6)
            }
         })
      }
      B(x,3.638,-.159,w,.104,.129,steel)
      for(let sign of P)B(x+sign*(w*.5-.078),1.798,-.056,.087,3.609,.207,bronze)
      label('label',x,3.779,.136,1.414,.121)
   }
   function display(x,w,how){
      const blank=how==='blind'
      grille(x,w)
      if(!near||blank)B(x,1.862,-.406,w,3.81,.15,blank?0xe5d7bf:0x887258)
      if(near&&blank)label('mortar',x,1.842,-.31,w,3.742)
      if(how==='door'){
         entry(x,w)
         return
      }
      B(x,-.092,-.128,w,.197,.626,pewter)
      if(!near)return
      pane(x,1.865,-.138,w,3.696)
      for(let s of P)B(x+s*(w*.5-.039),1.832,-.137,.053,3.691,.069,pewter)
      B(x,.043,-.118,w,.072,.106,satin)
      if(how==='screen'){
         B(x,1.372,-.782,1.903,1.15,.126,ink)
         label('light',x,1.372,-.708,1.842,1.092,0,true)
         B(x,.408,-.824,.081,.816,.098,iron)
         B(x,.049,-.824,1.312,.042,.413,iron)
      }
   }
   function frontage(){
      const cols=[-5.04,-2.57,-.098,2.379,4.855,7.33]
      B(0,5.088,-.102,edge*2-.034,.217,.433,pewter)
      for(let i=0;i<cols.length;i++){
         const x=cols[i],w=i===5?.664:.339
         castPier(x,w)
         if(!i)continue
         const l=cols[i-1]+.163,h=x-w*.479
         display((l+h)*.5,h-l,['','blind','blind','screen','door','window'][i])
      }
      // Residential lobby at 117 Hudson with a shallow inset.
      const x=-6.372
      castPier(-7.465,.399)
      grille(x,2.033)
      B(x,1.752,-.424,2.054,3.868,.127,iron)
      if(!near)return
      for(let j of P){
         const u=x+j*.456
         label('panel',u,.366,-.347,.848,.839)
         icon(j>0?7:3,u,1.965,-.344,.834,2.191)
         fin(x+j*.097,-.272,.641,1.029,.021,0xc5a074,7)
         B(x+j*.891,1.654,-.28,.083,3.446,.179,pewter)
      }
      label('address',x,3.369,-.323,.85,.266)
      // Shared blade at the northern return.
      G(7.606,1.315,.193,-.006,()=>{
         B(-.243,0,0,.573,.233,.107,iron)
         label('label',-.243,0,.061,.526,.138)
      })
   }
   function sidewall(){
      G(edge,0,0,H,()=>{
         // Returning window to North Moore Street, with the second
         // threshold closed behind the original two iron columns.
         castPier(.29,.566)
         display(1.583,2.19,'window')
         castPier(2.79,.434)
         if(near){
            for(let u of [1.511,1.657]){
               fin(u,.043,.365,3.565,.014,satin,7)
               for(let y of [.514,2.865])R(u,y,.047,u,y,-.124,.012,pewter,6)
            }
            label('label',1.593,.189,-.103,.854,.12)
         }
         const skin=stone()
         const a=3.019,b=21.157,top=5.331,pitch=(b-a)/7
         skin.rect(a,-1.245,b,top,-.298,oxide)
         for(let j=0;j<7;j++){
            const x=a+pitch*(j+.5),w=1.322
            const l=x-w*.5,h=x+w*.5
            skin.rect(x-pitch*.5,-1.246,l,top)
            skin.rect(h,-1.246,x+pitch*.5,top)
            skin.rect(l,4.569,h,top)
            skin.rect(l,-1.246,h,.721)
            skin.surround(x,.721,4.569,w,-.262)
            B(x,2.645,-.227,w,3.855,.09,0x59453c)
            B(x,.586,.047,w+.329,.271,.342,gray)
            B(x,4.767,.043,w+.296,.341,.283,gray)
            if(!near)continue
            for(let s of P){
               const u=x+s*.325
               label('panel',u,2.639,-.155,.61,3.711)
               B(x+s*.627,2.638,-.142,.058,3.72,.092,bronze)
               for(let v of [1.236,2.587,4.141]){
                  B(x+s*.445,v,-.106,.41,.054,.059,ink)
                  fin(x+s*.608,-.052,v-.07,.139,.022,pewter)
               }
            }
            B(x,-.153,-.017,w,.45,.138,0x8d5146)
            B(x,.743,.073,w+.363,.055,.394,0xb2afa7)
            B(x,2.633,-.14,.03,3.614,.048,iron)
         }
         skin.flush()
         const dx=(-rear-b)/3
         for(let j=0;j<3;j++){
            const x=b+dx*(j+.5)
            B(x,2.091,-.354,dx,6.359,.216,0x423b36)
            B(x-dx*.5,2.525,-.003,.338,5.415,.516,iron)
            if(!near)continue
            for(let i=0;i<19;i++)B(x,.091+.162*i,-.193,dx-.311,.148,.075,i%2?0x615954:0x5c5652)
            B(x,3.655,-.122,dx-.273,.894,.065,iron)
            label('panel',x,3.663,-.073,dx-.392,.808)
            R(x,5.123,.034,x,3.387,2.982,.029,iron,7)
         }
         B(-rear-.113,2.376,-.021,.299,5.727,.557,pewter)
         B((-rear+b)*.5,3.391,1.579,-rear-b+.596,.159,3.255,0x584844,0,.059)
         if(near){
            for(let j=0;j<17;j++){
               const x=b-.017+j*(-rear-b)/16
               B(x,3.457,1.591,.039,.122,3.271,steel,0,.059)
               B(x,3.229,1.571,.068,.114,3.217,iron,0,.059)
            }
            B((-rear+b)*.5,3.23,3.185,-rear-b+.635,.246,.149,pewter)
         }
      })
   }
   function footway(){
      // Four fitted patches span the short gap between the surveyed
      // ground at the curb and the restored apron of vault lights.
      const flag=(x,z,u,v,c)=>{
         const p=[]
         for(const [a,b] of [[x,z],[x,v],[u,v],[u,z]])p.push(a,street(a,b)-Y+.016,b)
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setIndex([0,1,3,3,1,2]);g.computeVertexNormals()
         add(g,c);g.dispose()
      }
      for(let i=0;i<10;i++){
         const x=-edge+(returnX+edge)*i/10,u=-edge+(returnX+edge)*(i+1)/10
         flag(x,1.681,u,3.367,i%2?0xa8a29b:0xa9a39c)
      }
      for(let j=0;j<17;j++){
         const z=rear+(3.367-rear)*j/17,v=rear+(3.367-rear)*(j+1)/17
         flag(returnX,z,9.682,v,j%2?0xaba59b:0xaba49a)
      }
      for(let j=0;j<11;j++){
         const z=rear+(-3.019-rear)*j/11,v=rear+(-3.019-rear)*(j+1)/11
         flag(edge,z,returnX,v,j%2?0xa79f96:0xa9a399)
      }
      B(0,-.763,-.428,edge*2-.046,1.172,.856,0x483d39)
      // The cast-iron apron turns the corner. Each lower riser dies into
      // the sloping sidewalk. The same run and rise drive walk().
      const w=edge+returnX
      B((returnX-edge)*.5,deck-.577,apron*.5,w,1.154,apron-.009,ink)
      for(let j=0;j<3;j++)vault?.run('pane',(returnX-edge)*.5,deck+.004,apron*(j+.5)/3,w-.098,.612,-H,13)
      B((returnX-edge)*.5,deck+.001,apron-.008,w,.023,.044,steel)
      B(-edge+.099,deck+.043,apron*.568,.151,.083,apron*1.135,pewter)
      const post=-edge+.092
      fin(post,.114,deck,.909,.027,iron,7)
      fin(post,apron-.057,deck,.914,.027,iron,7)
      fin(post,apron+1.324,deck-.762,.858,.027,iron,7)
      for(let y of [deck+.467,deck+.909]){
         R(post,y,.117,post,y,apron-.061,.024,pewter,7)
         R(post,y,apron-.061,post,y-.79,apron+1.323,.024,pewter,7)
      }
      for(let j=0;j<5;j++){
         const x=returnX+min(2,j)*.277,y=deck-.159*j,v=apron+j*.284
         const z=v+.142,m=(x-edge)*.5,w=x+edge
         B(m,y-.432,z,w,.546,.282,0x514d49)
         vault?.run('riser',m,y-.082,v+.006,w-.023,.144,0,12)
         vault?.run('tread',m,y-.152,z,w-.021,.273,-H,12)
         B(m,y-.149,v+.272,w-.011,.018,.033,pewter)
      }
      G(edge,0,0,H,()=>{
         B(1.507,deck-.459,.553,3.019,.918,1.096,ink)
         for(let z of [.277,.823])vault?.run('pane',1.509,deck+.004,z,2.973,.534,-H,3)
         for(let j=0;j<2;j++){
            const v=returnX-edge+j*.277,y=deck-.159*j,w=apron+3.019+j*.284,x=3.019-w*.5
            B(x,y-.422,v+.137,w,.526,.275,pewter)
            vault?.run('tread',x,y-.152,v+.14,w-.015,.262,-H,4)
            vault?.run('riser',x,y-.082,v+.006,w-.018,.144,0,4)
         }
         B(3.013,deck+.043,.536,.103,.082,1.144,bronze)
         // Loading gallery beyond the old shutters.
         const w=-rear-21.157,x=-rear-w*.5
         B(x,-.752,.585,w,1.271,1.179,0x554237)
         B(x,-.162,1.162,w+.032,.087,.131,pewter)
         for(let i=0;i<=6;i++){
            const u=21.231+(w-.151)*i/6
            fin(u,1.104,-.134,.967,.031,0x614d42,7)
            B(u,-.615,1.209,.107,.843,.082,iron)
         }
         for(let y of [.283,.834])R(x-w*.5,y,1.104,x+w*.5,y,1.104,.033,pewter,8)
      })
   }
   function planks(a,b,c,d,y,under=true){
      const width=c-a,length=d-b,n=max(1,round(width/2.341)),m=max(1,round(length/2.814))
      if(under)polished((a+c)*.5,y-.116,(b+d)*.5,width-.002,.211,length-.003,cream)
      for(let i=0;i<n;i++)for(let j=0;j<m;j++)
         label('oak',a+(i+.5)*width/n,y,b+(j+.5)*length/m,width/n,length/m,-H)
   }
   function showroom(){
      const x=(left+right)*.5,z=west*.5,w=right-left,d=-west
      B(x,5.081,z,w,.224,d,ash)
      B(left-.126,2.494,z,.254,5.109,d+.028,pale)
      B(x,2.476,west-.124,w+.012,5.211,.252,cream)
      B(right+.059,2.479,(west-3.019)*.5,.135,5.105,d-3.019,pale)
      B(left-.11,2.491,-.618,.174,5,1.231,pewter)
      for(let i=0;i<9;i++){
         const v=west+(i+.5)*d/9
         G(left+.008,0,v,H,()=>label('mortar',0,2.441,0,d/9,4.941))
         if(i<8)G(right-.017,0,v,-H,()=>label('mortar',0,2.434,0,d/9,4.922))
      }
      G(x,0,west+.009,0,()=>label('mortar',0,2.489,0,w,4.993))
      for(let [l,h] of [[left,-.235],[6.99,right]]){
         B((l+h)*.5,2.48,-.664,h-l,5.087,.169,pale)
         polished((l+h)*.5,2.49,-.815,h-l-.024,4.996,.116,0xe6dfd1)
      }
      // Projecting window piers repeat as plain white plaster inside.
      for(let u of [-.098,2.379,4.855])B(u,2.515,-.519,.386,5.165,.434,pale)
      planks(left,west,right,foot,0)
      planks(left,foot,stair-opening,start,0)
      planks(stair+opening,foot,right,start,0)
      planks(left,start,right,-2.127,0)
      const w1=w/10
      for(let i=0;i<10;i++){
         const a=left+w1*(i+.5)
         addPlane(a,-.001,-1.159,w1-.012,1.933,q.well,-H)
         B(a+w1*.5,-.083,-1.161,.014,.159,1.934,steel)
         B(a,-.167,-1.161,.049,.111,1.934,satin)
      }
      B(x,-.093,-.178,w,.182,.143,satin)
      B(x,-.074,-2.137,w,.141,.041,steel)
      B(door,.009,-.871,1.574,.012,1.418,0x222224)
      for(let i=0;i<15;i++)B(door,.016,-.229-i*.091,1.527,.006,.021,0x353635)
      // Light gallery recesses face the right-hand garments and books.
      for(let j=0;j<5;j++){
         const v=-4.084-(j+.5)*3.346
         polished(right-.042,2.116,v,.277,4.101,.283,cream)
         B(right-.266,4.369,v,.61,.182,3.296,pale)
         B(right-.566,4.332,v,.021,.143,3.117,q.tube)
      }
      for(let i=0;i<12;i++){
         const v=-1.192-i*2.064
         if(v> -16.96&&v< -6.4)continue
         B(left+.048,2.041,v,.197,4.121,.131,cream)
      }
      G(x,2.665,west+.13,0,()=>{
         label('label',0,0,0,2.692,.424)
         B(0,0,-.069,2.821,.502,.096,iron)
      })
      // The apartment lobby is separated from the historic showroom.
      B(-6.427,2.388,-7.481,2.143,5.409,13.107,ash)
   }
   function mezzanine(){
      const x=(left+right)*.5,z=west*.5,w=right-left,d=-west
      planks(left,west,right,-.101,lower)
      for(let side of P)B(side>0?right+.115:left-.104,lower*.5,z,.247,-lower,d+.09,cream)
      B(x,lower*.5,west-.13,w,-lower,.278,pale)
      label('mortar',x,lower*.5,west+.022,w,-lower)
      G(x,lower*.5,-.193,PI,()=>label('mortar',0,0,0,w,-lower))
      B(x,lower*.5,-.079,w,-lower,.167,pale)
      for(let j=0;j<8;j++){
         const v=-2.291-j*3.188
         for(let s of P)G(s<0?left+.032:right-.033,lower,v,-s*H,()=>label('mortar',0,1.622,0,3.166,3.218))
      }
      B(x,lower+2.158,west+.036,2.313,.43,.046,iron)
      label('label',x,lower+2.147,west+.073,2.241,.36)
      // Real cutout and shallow non-slip terrazzo treads. Solid stringers
      // and a continuous tubular handrail follow the walk mesh exactly.
      const run=start-foot,len=hypot(run,lower),tilt=atan2(-lower,run)
      for(let i=0;i<count;i++){
         const v=start-(i+.5)*tread,y=-(i+1)*step
         polished(stair,y-.092,v,opening*2-.023,.182,tread+.005,0xe6e1d9)
         B(stair,y+.001,v+.088,opening*2-.097,.008,.021,0x969586)
         B(stair,y+.002,v+.12,opening*2-.089,.008,.019,0x918b81)
      }
      B(stair,(lower-.405)*.5,(start+foot)*.5,2*opening-.029,.227,len,pale,0,-tilt)
      polished(stair,(lower-.224)*.5,start+.033,opening*2+.02,-lower-.224,.072,cream)
      label('mortar',stair,(lower-.225)*.5,start+.076,opening*2-.035,-lower-.224)
      label('label',stair,lower+1.604,start+.094,1.147,.179)
      polished(stair,-.074,start,opening*2,.166,.093,cream)
      for(let s of P){
         const u=stair+s*(opening-.146)
         R(u,.841,start+.103,u,lower+.848,foot+.094,.026,satin,9)
         R(u,lower+.848,foot+.095,u,lower+.848,foot-.232,.026,satin,8)
         R(u,.84,start+.102,u,.84,start+.382,.026,satin,8)
         for(let n=0;n<=7;n++){
            const v=start+.088-n*run/7,y=.856+lower*n/7
            R(u,y,v,u+s*.147,y-.117,v,.018,steel,6)
            fin(u+s*.097,v,y-.885,.833,.016,steel,5)
         }
         B(stair+s*(opening+.093),-.311,(start+foot)*.5,.073,.509,run,steel)
         const panel=new T.BufferGeometry(),x=stair+s*(opening-.061)
         panel.setAttribute('position',new T.Float32BufferAttribute([
            x,lower,start+.045, x,lower,foot, x,-.22,start+.045
         ],3))
         panel.setIndex(s>0?[0,1,2]:[0,2,1]);panel.computeVertexNormals()
         add(panel,cream);panel.dispose()
      }
      // A white wire-mesh balustrade guards the overlook on three sides.
      function guard(x,z,a,w){
         G(x,0,z,a,()=>{
            for(let y of [.075,.957])B(0,y,0,w,.045,.034,pale)
            const n=ceil(w/1.311)
            for(let j=0;j<=n;j++)B(w*(j/n-.5),.477,0,.041,.981,.037,satin)
            if(!fine)return
            for(let i=1;i<9;i++)B(0,.081+i*.094,0,w,.008,.011,gray)
            for(let j=1;j<w/.11;j++)B(-w*.5+j*.11,.491,-.008,.01,.81,.008,satin)
         })
      }
      for(let s of P)guard(stair+s*(opening+.047),(start+foot)*.5,H,run+.042)
      guard(stair,foot-.117,0,opening*2+.199)
   }
   // Cold-formed sheets span two splines. A central camber makes the
   // highlights move as one approaches the underside, with discrete
   // mitres only at the joints where separate panels meet.
   function bent(L,R,crown=.128,end=0,tint=0xc9c6bf,seams=0){
      const spline=p=>new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)))
      const a=spline(L),b=spline(R)
      const N=(L.length-1)*(fine?7:5),D=fine?6:4,n=seams||1
      const pos=[],col=[],idx=[],color=new T.Color(tint)
      const p=new T.Vector3(),p2=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),tangent=new T.Vector3()
      const m=max(3,ceil(N/n))
      for(let part=0;part<n;part++){
         const base=pos.length/3
         for(let i=0;i<=m;i++){
            const t=(part+i/m)/n
            a.getPoint(t,p);b.getPoint(t,p2)
            tangent.addVectors(a.getTangent(t),b.getTangent(t)).normalize()
            u.subVectors(p2,p).cross(tangent).normalize()
            for(let j=0;j<=D;j++){
               const s=j/D,crimp=1-abs(1-2*s)
               const curled=s*(1-s)*4*(crown+end*sin(PI*t*3))
               const rim=j===0||j===D
               const joint=(i===0&&part>0||i===m&&part<n-1)
               const C=(rim?.706:joint?.548:.964)*(part%2?1.021:.986)
               v.copy(p).lerp(p2,s).addScaledVector(u,curled+.067*crimp*sin(PI*t*4.27)-.014*Number(joint))
               pos.push(v.x,v.y,v.z)
               col.push(color.r*C,color.g*C,color.b*C)
               if(!i||!j)continue
               const h=base+(D+1)*i+j
               idx.push(h-D-2,h-D-1,h-1,h-1,h-D-1,h)
            }
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('color',new T.Float32BufferAttribute(col,3))
      g.setIndex(idx);g.computeVertexNormals();add(g,q.titanium);g.dispose()
   }
   function sweep(){
      // The broad central wave starts high over the glass entry and
      // splits above the folded column and the stairs.
      bent([[-1.33,4.541,-.935],[-1.93,3.64,-3.11],[-1.26,2.833,-5.477],[-.88,3.017,-7.803],[1.58,3.842,-11.031],[.53,3.483,-15.142],[-.46,4.479,-19.44]],
           [[.38,4.165,-.691],[.827,3.484,-3.867],[1.629,3.091,-5.679],[2.143,2.682,-7.854],[3.46,3.27,-11.218],[1.661,3.571,-14.567],[.31,4.014,-18.679]],
           .253,.193,0xd5cfc3,3)
      bent([[1.01,4.941,-2.891],[1.606,3.97,-4.581],[2.238,3.48,-6.111],[1.964,3.046,-8.177],[3.281,3.33,-9.343],[4.512,4.302,-12.716]],
           [[2.407,4.798,-2.501],[3.551,3.697,-4.39],[4.362,3.231,-6.634],[3.754,3.341,-8.793],[5.519,3.99,-9.865],[5.941,4.853,-11.573]],
           -.193,.123,0xbab7ae,2)
      bent([[-4.887,3.428,-1.38],[-3.125,3.104,-4.105],[-3.847,3.498,-6.123],[-3.816,3.171,-9.91],[-1.632,3.133,-11.99],[-2.01,4.248,-14.919]],
           [[-2.174,4.425,-1.691],[-1.717,3.053,-4.392],[-1.196,2.819,-6.45],[-2.397,3.649,-9.15],[.841,3.635,-11.823],[-.931,4.409,-14.759]],
           -.288,.172,0xb6b6b1,2)
      bent([[-4.615,4.269,-12.623],[-3.552,3.68,-15.675],[-3.16,3.108,-17.846],[-2.815,2.769,-20.92],[-3.491,3.628,-22.945],[-4.994,4.234,-25.856]],
           [[-2.67,4.557,-13.193],[-1.016,3.59,-15.739],[.582,3.275,-17.512],[1.124,2.922,-19.045],[-.093,3.269,-23.257],[-3.906,4.923,-26.533]],
           .361,.206,0xb9bab3,3)
      bent([[3.15,4.65,-14.274],[2.769,3.873,-15.861],[1.456,2.798,-20.22],[-.718,2.739,-22.965],[-1.371,3.837,-25.418]],
           [[4.326,4.416,-13.11],[5.225,3.727,-16.095],[4.841,3.164,-19.319],[2.278,3.513,-22.382],[.105,4.572,-24.683]],
           -.211,.249,0xd5cfc2,3)
      // Two origami-like pillars hold the lower folds clear of the aisles.
      function tower(x,z,h,r,a){
         const ring=[[-1.08,.91],[-.66,-.72],[.458,-.898],[1.02,.14],[.37,1.081]]
         const corner=i=>{
            const [u,v]=ring[i%ring.length]
            return [[0,1,0],[.653,1.034,.048],[1.299,.839,-.337],[2.271,.981,.257],[h,1.481,.634]].map(([y,w,t])=>{
               const c=cos(t+a),s=sin(t+a)
               return [x+r*(u*c+v*s)*w,y,z+r*(v*c-u*s)*w]
            })
         }
         for(let i=0;i<ring.length;i++)bent(corner(i),corner(i+1),i%2?.043:-.093,.064,0xc6c5bf,i%2?2:1)
      }
      tower(-1.871,-6.642,3.263,.537,.541)
      tower(.775,-9.435,3.019,.56,-.264)
      tower(1.716,-20.599,3.334,.762,-1.418)
   }
   function folds(){
      // Each descending wall balances enough irregularity to break
      // reflections with a continuous safety clearance for the hand.
      for(let s of P){
         const X=stair+s*(opening+.074)
         function wall(offset){
            return [0,.163,.31,.51,.699,.879,1].map((t,i)=>{
               const y=lower*t+offset
               return [X+s*(.074+.13*cos(3*i+.555*offset)),y,start-t*(start-foot)-.03]
            })
         }
         const rows=[-.303,.571,1.486,2.343,3.209]
         for(let j=1;j<rows.length;j++)
            bent(wall(rows[j-1]),wall(rows[j]),-.031+.027*j,.049,0xbfc1bd,3)
         const y=lower
         bent([[X,y+.016,foot],[X+s*.245,y+1.41,foot-.129],[X+s*.114,y+2.641,foot-.152],[X,y+3.247,foot]],
              [[X+s*.99,y+.047,foot-1.094],[X+s*1.258,y+.912,foot-1.446],[X+s*.628,y+2.308,foot-1.117],[X+s*.872,y+3.194,foot-.741]],
              .115,.117,0xcecec6,2)
      }
      const l=left+.318
      bent([[l,4.057,-2.781],[l+.037,2.789,-4.311],[l+.372,2.081,-6.02],[l+.24,1.315,-8.915],[l,.241,-9.232]],
           [[l+1.214,4.349,-5.193],[l+.523,3.167,-6.693],[l+.313,2.311,-7.468],[l+.216,1.742,-10.225],[l+.113,.137,-10.591]],
           .137,.119,0xaaa39a,2)
      // Secondary gallery soffit is a reflected continuation of the
      // sheet on the floor above, terminating at a triangular recess.
      for(let j=0;j<3;j++){
         const x=-.287+1.511*j
         bent([[x,-.312,-1.572],[x-.951,-.802,-4.256],[x-.465,-.543,-6.372],[x+.534,-.759,-9.72],[x+1.426,-.481,-12.311]],
              [[x+1.053,-.41,-2.432],[x+.221,-.515,-4.417],[x+1.026,-.844,-6.913],[x+1.452,-.554,-9.241],[x+2.118,-.394,-12.885]],
              .097,.137,0xc4c0b8,2)
      }
      bent([[-.141,-.361,-15.388],[-.128,-.948,-18.711],[.459,-.517,-21.831],[-2.781,-.543,-24.431]],
           [[2.661,-.871,-15.33],[1.332,-.611,-18.322],[2.314,-.92,-22.177],[-1.73,-.313,-25.647]],
           .157,.104,0xc7c2bf,2)
   }
   function garments(){
    const pos=[],color=[],index=[],tone=new T.Color(),r=k.rng(2078)
    function seams(x,y,z,a,dye,profile,N,fold=0){
       const first=pos.length/3,C=cos(a),S=sin(a)
       tone.set(dye)
       for(let j=0;j<profile.length;j++){
          const [h,w,d,X=0,Z=0,V=1]=profile[j]
          for(let i=0;i<N;i++){
             const t=(i+.5)*2*PI/N,c=cos(t),s=sin(t)
             const pleat=1+(i%2?fold:-fold)
             const u=c*w*pleat+X,v=s*d*pleat+Z
             pos.push(x+C*u+S*v,y+h,z+C*v-S*u)
             const l=V*(.967+.042*r()+fold*(i%2?1.66:-2.11))
             color.push(tone.r*l,tone.g*l,tone.b*l)
             if(!j)continue
             const l0=first+(j-1)*N+i,l1=first+(j-1)*N+(i+1)%N
             index.push(l0,l0+N,l1,l1,l0+N,l1+N)
          }
       }
       const end=first+N*(profile.length-1)
       for(let j=1;j<N-1;j++)index.push(first,first+j,first+j+1,end,end+j+1,end+j)
    }
    const dyes=[0xe2e1d6,0xeed154,0x253144,0x79415c,0x902442,0xca4634,0xdd9262,0x5c483b,
          0xf9d7b8,0x265547,0x72a24d,0x203866,0x889dbc,0x7c71a1,0x1b1c1f,0xa39c94]
    const metal=0xb6b9b0
    // Pleated single-piece dresses, with asymmetric shoulders and hemlines.
    function robe(x,y,z,a,dye,n,hero){
       const long=hero?1.221:n%3===0?1.046:n%3===1?.823:.646
       const w=hero?.25:.218,d=hero?.135:.069
       const flare=n%4
       const shape=[[-long,w*(1.151+flare*.103),d*1.29,.033,.02,.612],
          [-long+.037,w*(1.133+flare*.11),d*1.319,.034,.012,.998],
          [-long*.397,w*.762,d*.787,-.038,.019,1.059],
          [-.103,w*1.039,d*1.069,.017,.005],
          [.001,w,d*.776,0,0,.924],[.075,.097,.064,-.022,0,.978]]
       if(!hero&&!fine){shape.splice(1,1);shape.splice(-2,1)}
       seams(x,y,z,a,dye,shape,hero?(fine?36:22):fine?10:8,hero?.096:.067)
       if(!hero&&n%3)return
       for(let s of P){
          const h=n%3===0?.521:.217
          seams(x,y,z,a,dye,[[-h,.079,.096,s*.327,.018,.76],[-h+.075,.082,.103,s*.316,.022],
             [-.111,.106,.144,s*.255,.024],[-.032,.08,.086,s*.212,.021]],hero?12:6,.06)
       }
    }
    function dummy(x,y,z,a,colors,j){
       const [face,top,skirt]=colors
       G(x,y,z,a,()=>{
          F(-.018,1.689,.038,.105,.145,.106,face)
          F(-.018,1.669,.064,.091,.109,.093,face)
          fin(-.01,.012,1.47,.167,.068,face,8)
          for(let s of P){
             const u=s*.097,step=s*.061
             B(u,.067,step+.035,.085,.093,.196,face)
             F(u,.068,step+.116,.048,.049,.081,face)
             R(u,.091,step,u*1.36,.919,.014,.06,face,7)
             const c=j%2?-.05:.031
             const v=s*.331-.013
             R(.194*s,1.433,.017,v,1.16,c,.057,face,7)
             R(v,1.16,c,v*1.164,.846,c+.16,.047,face,7)
             F(v*1.162,.828,.141+c,.03,.073,.049,face)
          }
          B(0,.016,0,.558,.027,.468,0x9b9b93)
       })
       if(skirt){
          seams(x,y,z,a,skirt,[[.213,.231,.144,.017,0,.63],[.238,.241,.154],[.715,.212,.122],
              [1.076,.178,.117,0,0,.803]],fine?34:24,.087)
          seams(x,y,z,a,top,[[1.051,.187,.133],[1.218,.207,.113,-.016],[1.421,.238,.143],
             [1.511,.254,.115,.033],[1.565,.121,.115,-.027,0,.876]],fine?30:20,.056)
       }else robe(x,y+1.468,z,a,top,j,true)
    }
    dummy(5.649,.014,-.741,-.381,[0xadaca0,0xb7422c,0x56b542],1)
    dummy(6.674,.018,-.978,.309,[0xf7efe1,0xffffff],2)
    dummy(3.432,.019,-10.829,.262,[0xdcd6c3,0x613247,0x7a4461],3)
    dummy(4.424,.015,-11.071,.115,[0xcecaaf,0x141417],2)
    dummy(2.348,lower+.011,-12.811,.639,[0xf8e3c3,0xdb3669],4)
    dummy(1.383,lower+.018,-12.568,-.153,[0x8c7e70,0xd2b939,0x375677],5)
    function stacks(x,y,z,a,dye,amount=3){
       for(let j=0;j<amount;j++){
          const t=.056+.035*r(),u=x+r()*.038,v=z+r()*.027
          B(u,y+t*.5,v,.291,t,.327,dye,a+.097*r())
          B(u+.016,y+t-.009,v+.023,.292,.019,.276,dye,a)
          y+=t
       }
    }
    function rack(x,y,z,a,w,offset=0,heavy=false){
       G(x,y,z,a,()=>{
          R(-w*.5,1.692,0,w*.5,1.692,0,.022,metal,8)
          for(let s of P){
             const u=(w*.5-.063)*s
             fin(u,0,.088,1.599,.019,metal,7)
             B(u,.113,0,.047,.057,.714,metal)
             for(let i of P)R(u-.026,.064,i*.302,u+.026,.064,i*.302,.062,ink,8)
          }
          if(heavy){
             polished(0,.202,0,w+.163,.263,.923,0xa3a495)
             polished(0,.36,0,w+.197,.079,.937,satin)
             for(let i=-1;i<2;i++)stacks(i*.492,.401,.011,.033,dyes[(offset+i+6)%16],2)
          }
       })
       const n=round(w/(fine?.192:.299))
       for(let i=0;i<n;i++){
          const u=(i/(n-1)-.5)*(w-.393),X=x+cos(a)*u,Z=z-sin(a)*u
          const A=a+H-.16-.083*r(),j=(offset+i)%16
          robe(X,y+1.493,Z,A,dyes[j],j,false)
          if(fine||i%2===0){
             fin(X,Z,y+1.56,.146,.009,bronze,4)
             R(X-sin(a)*.189,y+1.463,Z-cos(a)*.189,X,y+1.6,Z,.011,steel,4)
             R(X+sin(a)*.189,y+1.463,Z+cos(a)*.189,X,y+1.6,Z,.011,steel,4)
          }
       }
    }
    rack(3.55,0,-5.116,0,2.327,14,true)
    rack(6.743,0,-7.181,H,3.126,1)
    rack(6.766,0,-15.754,H,2.768,8)
    rack(6.791,0,-18.341,H,1.867,12)
    rack(-4.792,0,-17.971,H,3.176,12)
    rack(-4.783,0,-21.663,H,3.389,5)
    rack(3.407,lower,-6.119,.116,1.835,4,true)
    rack(2.909,lower,-20.716,.13,1.76,6,true)
    rack(-4.696,lower,-15.707,H,2.822,1)
    rack(6.693,lower,-17.463,H,2.427,12)
    rack(6.621,lower,-10.422,H,2.91,2)
    function consoleBooks(x,y,z,a,n,offset){
       G(x,y,z,a,()=>{
          const w=n*.414+.194
          for(let j=0;j<3;j++){
             const t=.464+j*.616
             B(0,t,0,w,.048,.429,satin)
             for(let i=0;i<n;i++){
                if((j*n+i+offset)%7===3)continue
                stacks((i-(n-1)*.5)*.414,t+.024,.01,.033,dyes[(i+j*n+offset)%16],2+floor(r()*2))
             }
          }
          for(let j of P)fin((w*.5-.092)*j,-.172,0,1.949,.027,iron)
       })
    }
    consoleBooks(6.806,0,-11.6,-H,8,1)
    consoleBooks(-4.831,0,-8.055,H,6,12)
    consoleBooks(-4.793,lower,-5.211,H,6,2)
    consoleBooks(6.69,lower,-20.914,-H,4,8)
    for(let [x,y,z,offset] of [[5.936,0,-24.082,5],[-1.964,lower,-8.938,1]]){
       polished(x,y+.399,z,1.502,.789,.946,0x939184)
       B(x,y+.806,z,1.563,.043,.978,satin)
       for(let i=-1;i<=1;i++)stacks(x+i*.428,y+.828,z,.023,dyes[offset+i])
    }
    for(let [x,y,z,w] of [[.928,0,-25.226,3.924],[1.188,lower,-24.991,3.106]]){
       polished(x,y+.513,z,w,.978,.696,0x898b80)
       B(x,y+1.047,z,w+.044,.08,.754,0x3c3c37)
       for(let i=0;i<4;i++)B(x,y+.275+i*.238,z+.371,w-.041,.016,.041,steel)
       B(x+.324,y+1.166,z+.031,.123,.2,.108,iron)
       B(x+.324,y+1.338,z+.031,.508,.28,.038,ink,0,.243)
       B(x-.479,y+1.127,z+.174,.243,.091,.193,black)
       for(let j=0;j<2;j++){
          const u=x+.973+.271*j
          B(u,y+1.259,z,.239,.339,.153,pale)
          for(let s of P)fin(u+s*.064,z+.01,y+1.392,.147,.009,ink,5)
          R(u-.064,y+1.53,z+.01,u+.064,y+1.53,z+.01,.011,iron,5)
       }
    }
    for(let [x,y,z] of [[-4.46,0,-25.413],[-4.229,lower,-25.44]]){
       polished(x,y+1.432,z,1.872,2.854,2.448,cream)
       label('slats',x,y+1.354,z+1.238,1.716,2.422)
       B(x,y+2.72,z+1.266,.576,.168,.128,iron)
       label('exit',x,y+2.72,z+1.346,.51,.146,0,true)
    }
    const g=new T.BufferGeometry()
    g.setIndex(index)
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    g.computeVertexNormals()
    k.add(g,q.decor)
    g.dispose()
   }
   function lights(){
      const X=(right+left)*.5,W=right-left
      // The uncovered 1888 joists run across Hudson Street. Short
      // warm strip lights hang in the bays above the steel canopy.
      const n=fine?61:46
      for(let j=0;j<n;j++){
         const v=-.295-(j+.5)*26.42/n
         B(X,4.796,v,W-.032,.384,.151,j%4===0?0x83522c:0x98673c)
         B(X,4.609,v,W-.038,.028,.161,0xb78652)
         if(j%3===0){
            const r=j%2?.246:.388
            for(let i=0;i<4;i++){
               const u=X+W*((i+r)/4-.5)
               B(u,4.747,v+.193,1.864,.084,.127,pewter)
               B(u,4.685,v+.193,1.766,.063,.11,q.tube)
            }
         }
      }
      for(let u of [-4.461,-1.286,1.644,4.891]){
         B(u,4.623,-13.608,.068,.115,26.522,bronze)
         for(let j=0;j<14;j++){
            const v=-1.874-j*1.82
            fin(u,v,4.362,.214,.046,ink,6)
            fin(u,v,4.341,.044,.041,q.tube,6)
         }
      }
      for(let u of [-3.984,4.908]){
         for(let j=0;j<8;j++){
            const v=-2.916-j*2.997
            B(u,-.303,v,.147,.102,1.978,steel)
            B(u,-.369,v,.104,.033,1.861,q.tube)
         }
      }
      B(door,4.051,-.755,.579,.224,.107,iron)
      G(door,4.05,-.819,PI,()=>label('exit',0,0,0,.497,.158,0,true))
   }
}
})()
