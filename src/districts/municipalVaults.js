// Dinkins Municipal Building · Chambers Street and Centre Street.
// Historical sources and site fit in research/municipalVaults.md.
;(()=>{
'use strict'
const {sin,cos,abs,max,min,hypot,atan2,sqrt,ceil,floor,round,PI:pi}=Math
const both=[-1,1],tau=pi*2,H=pi*.5
const floorY=.052,nearX=-11.213,farX=27.092,front=-26.942,wingX=-6.173
const pier=6.498,side=9.62,sideRadius=2.083,span=5.391
const frontZ=[6.524,12.798,18.524,24.247,29.958]
const archX=Array.from({length:7},(_,j)=>nearX+.549+j*(farX-nearX-1.261)/6)
const cache='municipal.interior'
const symbols={
   manhattan:[0,0,1100,135],north:[0,135,1100,135],south:[0,270,1100,135],
   date:[1100,0,436,133],date2:[1100,135,436,133],dinkins:[1100,270,436,133],
   sub:[0,405,958,146],station:[0,551,958,214],lower:[0,765,958,126],
   upper:[0,891,958,114],fare:[0,1005,647,163],crest:[966,405,562,583],
   floor:[0,1173,384,359],tile:[384,1173,538,354],grate:[968,1001,553,519]
}
const atlasSize=1536
function lettering(k,stage){
   const T=k.T,canvas=document.createElement('canvas')
   canvas.width=canvas.height=atlasSize
   const c=canvas.getContext('2d')
   const map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=k.eco?2:4
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const border=(x,y,w,h,col,l=2)=>{c.strokeStyle=col;c.lineWidth=l;c.strokeRect(x,y,w,h)}
   const oval=(x,y,u,v,col,rot=0)=>{c.beginPath();c.ellipse(x,y,u,v,rot,0,tau);c.fillStyle=col;c.fill()}
   const path=(points,fill,stroke,l=3)=>{
      c.beginPath();c.moveTo(...points[0])
      for(let p of points.slice(1))p.length===6?c.bezierCurveTo(...p):c.lineTo(...p)
      if(fill){c.closePath();c.fillStyle=fill;c.fill()}
      if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
   }
   function text(v,x,y,w,h,col,serif=false){
      c.textAlign='center';c.textBaseline='middle';c.font=(serif?'':'bold ')+h+'px '+(serif?'Georgia':'Arial')
      c.fillStyle=col;c.fillText(v,x,y,w)
   }
   function panel(key,draw){
      const [x,y,w,h]=symbols[key]
      stage(function civicLetters(){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
      })
   }
   for(let [key,line] of [['manhattan','M A N H A T T A N'],['north','N E W   A M S T E R D A M'],['south','N E W   Y O R K'],['date','M D C X X I V'],['date2','M C M X I V']]){
      panel(key,(w,h)=>{
         rect(0,0,w,h,'#cec6b8')
         const n=w<600?88:111
         text(line,w*.5+1,h*.578,w-42,n,'#fff7e4',true)
         text(line,w*.5-2,h*.554,w-42,n,'#5c5549',true)
         text(line,w*.5-2,h*.559,w-52,n-3,'#847969',true)
      })
   }
   const base='#0d1519',brass='#d9b17b',chalk='#faf8ec'
   panel('dinkins',(w,h)=>{
      rect(0,0,w,h,'#41342c');border(6,6,w-12,h-12,'#997649',3)
      text('DAVID  N.  DINKINS',w*.5,52,w-36,38,'#e9d1a2',true)
      text('MUNICIPAL  BUILDING',w*.5,95,w-31,33,'#dfbf91',true)
   })
   panel('sub',(w,h)=>{
      rect(0,0,w,h,'#22292a');border(8,7,w-16,h-14,'#856939',2)
      text('S V B W A Y   E N T R A N C E',w*.5+3,85,w-48,99,'#110f0b',true)
      text('S V B W A Y   E N T R A N C E',w*.5,82,w-48,99,brass,true)
   })
   function subwayCircle(x,y,v){
      rect(x-40,y-41,80,82,'#25525b')
      text(v,x+1,y+4,64,62,chalk)
   }
   panel('station',(w,h)=>{
      rect(0,0,w,h,base);rect(13,12,w-26,6,chalk)
      text('Chambers Street Station',w*.5,69,w-42,81,chalk)
      ;['J','Z','4','5','6'].forEach((v,i)=>subwayCircle(64+i*96,151,v))
      text('Brooklyn Bridge',701,134,375,38,chalk)
      text('City Hall',621,178,229,38,chalk)
   })
   panel('upper',(w,h)=>{
      rect(0,0,w,h,base);rect(12,8,w-24,5,chalk)
      rect(20,29,147,66,'#932327');text('Exit',94,64,115,52,chalk)
      text('Centre St and Chambers St',547,67,701,55,chalk)
   })
   panel('lower',(w,h)=>{
      rect(0,0,w,h,base);rect(15,9,w-30,5,chalk)
      text('Chambers St',214,73,372,62,chalk)
      ;['J','Z','4','5','6'].forEach((v,i)=>subwayCircle(487+i*96,71,v))
   })
   panel('fare',(w,h)=>{
      rect(0,0,w,h,'#02182c');rect(17,7,w-34,4,'#f0b92b')
      text('Tickets',171,95,225,68,chalk)
      text('Subway',471,95,231,66,'#e8b952')
   })
   panel('crest',(w,h)=>{
      const m='#b4a893',r='#ede6d4',b='#6a6053'
      rect(0,0,w,h,'#c1b39e')
      c.translate(w*.5,214)
      for(let s of both){
         c.save();c.scale(s,1)
         path([[0,-126],[52,-176,106,-143,192,-181],[202,-67,109,-22,9,-31]],m,b,7)
         for(let j=0;j<11;j++)path([[23+j*14,-107-j*4],[31+j*11,-62,10+j*12,-51,9+j*11,-42]],null,r,5)
         for(let j=0;j<8;j++){
            oval(169+38*cos(j*.437),161-j*37,19,45,m,.8)
            oval(173+38*cos(j*.437),163-j*37,11,38,r,1.156)
         }
         oval(49,-103,49,22,b,-.15)
         c.restore()
      }
      oval(0,-81,36,67,m);oval(9,-143,28,25,r)
      path([[-136,-16],[136,-16],[129,131],[0,209],[-129,131]],r,b,7)
      for(let i=0;i<4;i++){
         c.save();c.translate(0,76);c.rotate(i*H+.71)
         path([[-4,0],[-16,-97],[13,-81],[18,-9]],'#8a7960',b,3);c.restore()
      }
      oval(0,76,15,14,r)
      text('MANHATTAN',0,273,369,49,b,true)
   })
   panel('grate',(w,h)=>{
      rect(0,0,w,h,'#151916')
      for(let j=0;j<=19;j++){
         rect(28*j,0,5,h,'#40413b');rect(28*j,0,2,h,'#727168')
         rect(0,j*28,w,5,'#34352f');rect(0,j*28,w,2,'#50514c')
      }
      for(let j=0;j<4;j++)border(6+j*6,5+j*6,w-12-j*12,h-10-j*12,j%2?'#635e4e':'#312d27',7)
   })
   panel('floor',(w,h)=>{
      rect(0,0,w,h,'#9f9481')
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
         const x=38+i*61.5,y=36+j*57.6
         oval(x+3,y+3,18,18,'#d2c7af');oval(x,y,18,18,'#312e26');oval(x,y+2,13,13,'#565954')
      }
      border(4,3,w-8,h-6,'#635c4f',7)
   })
   panel('tile',(w,h)=>{
      rect(0,0,w,h,'#dec49e')
      for(let j=0;j<10;j++)for(let i=0;i<15;i++)rect(i*36,j*36,33,33,(i+j)%3?'#d0bb99':'#c4ad88')
      border(21,21,w-42,h-42,'#545854',17)
      border(34,34,w-68,h-68,'#b87954',6)
      for(let j=0;j<4;j++){
         c.save();c.translate(w*.5,h*.5);c.rotate(j*H)
         path([[0,0],[-56,-96],[0,-72],[56,-96]],'#6a7376','#764a31',6)
         oval(0,-95,23,11,'#a96846');c.restore()
      }
      oval(w*.5,h*.5,29,29,'#bc8f61')
   })
   stage(function municipalAtlas(){map.needsUpdate=true})
   return map
}
// One local coordinate system keeps the brass, floor lattice, lime
// deposits and moving highlights aligned through LOD and map rotation.
function rock(k,stage){
   const T=k.T,N=192,c=document.createElement('canvas')
   c.width=c.height=N
   const g=c.getContext('2d',{willReadFrequently:true}),map=new T.CanvasTexture(c)
   map.wrapS=map.wrapT=T.RepeatWrapping
   const random=k.rng(1914)
   const field=[6,12,48,96].map(n=>[n,Float32Array.from({length:n*n},()=>random()-.5)])
   const read=(i,u,v)=>{
      const [n,d]=field[i],x=u*n/N,z=v*n/N,a=floor(x),b=floor(z),s=x-a,t=z-b
      const A=(a+n)%n,B=(a+1+n)%n,C=(b+n)%n,D=(b+1+n)%n
      return (1-t)*((1-s)*d[A+C*n]+s*d[B+C*n])+t*((1-s)*d[A+D*n]+s*d[B+D*n])
   }
   for(let q=0;q<N;q+=12)stage(function granitePigment(){
      const line=g.createImageData(N,12),v=line.data
      for(let y=q,j=0;y<q+12;y++)for(let x=0;x<N;x++,j+=4){
         const a=read(0,x,y),b=read(1,x+7*a,y-22*a),r=read(2,x,y),d=read(3,x,y),u=random()-.5
         v[j]=128+117*a+87*b+64*r+47*d+91*u
         v[j+1]=128+72*b+91*r+64*d+123*u
         v[j+2]=128+37*r+46*d+158*u
         v[j+3]=255
      }
      g.putImageData(line,0,q)
   })
   stage(function tintReady(){map.needsUpdate=true})
   return map
}
function finish(k,stage){
   if(k.shared[cache])return k.shared[cache]
   const T=k.T,tint=rock(k,stage),map=lettering(k,stage),local=k.frame().clone().invert()
   function mix(color,kind=0,roughness=.68,metalness=0,texture=null){
      const mat=new T.MeshStandardMaterial({color,roughness,metalness,map:texture,side:T.DoubleSide})
      mat.userData.localOrigin=true
      if(kind===4||kind===9||kind===10||kind===12)mat.userData.noShadow=true
      mat.customProgramCacheKey=()=>'Municipal • stone, white bond and station 1'
      mat.onBeforeCompile=s=>{
         s.uniforms.mvFrame={value:local}
         s.uniforms.mvGrain={value:tint}
         s.uniforms.mvType={value:kind}
         const head='uniform mat4 mvFrame; varying vec3 mvP; varying vec3 mvN; varying vec2 mvUv;\n'
         s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            mvP=(mvFrame*modelMatrix*vec4(position,1.)).xyz;
            mvN=mat3(mvFrame)*normal;
            mvUv=uv;
         `)
         s.fragmentShader=head+`
            uniform sampler2D mvGrain;
            uniform float mvType;
            float mvFog(float x,float a,float b){return 1.-smoothstep(a,b,x);}
            float mvHash(vec2 a){
               vec3 p=fract(a.xxy*vec3(.1431,.1357,.1457));
               p+=dot(p,p.yzx+27.46);
               return fract((p.x+p.y)*p.z);
            }
            float mvJoint(vec2 v,vec2 width){
               vec2 p=abs(fract(v+.5)-.5),f=max(fwidth(v),vec2(.0004));
               vec2 q=smoothstep(width-.362*f,width+.572*f,p);
               return (1.-q.x*q.y)*mvFog(max(f.x,f.y),.08,.56);
            }
            vec2 mvAxis(vec3 p,vec3 n){
               return abs(n.y)>.639?p.xz:vec2(abs(n.x)>abs(n.z)+.021?p.z:p.x,p.y);
            }
            vec3 mvBrick(vec2 p,float cross){
               vec2 diag=mat2(.7071,-.7071,.7071,.7071)*p;
               vec2 t=diag/.127,cell=floor(t);
               float group=mod(cell.x+cell.y,4.);
               vec2 axis=group<1.5?vec2(1.,0.):vec2(0.,1.);
               cell-=mod(group,2.)*axis;
               vec2 uv=(t-cell)/(vec2(1.)+axis);
               vec2 edge=fwidth(t)/(vec2(1.)+axis);
               vec2 joint=smoothstep(vec2(.014)-.343*edge,vec2(.014)+.481*max(edge,vec2(.0004)),.5-abs(uv-.5));
               float g=(1.-joint.x*joint.y)*mvFog(max(edge.x,edge.y),.24,.917);
               float q=mvHash(cell);
               vec3 paver=mix(vec3(.206,.084,.056),vec3(.433,.192,.123),q);
               float border=mvJoint(diag/(1.618+cross*.358),vec2(.056));
               return mix(paver*(1.-.382*g),vec3(.504,.453,.368),border);
            }
            vec3 mvColor(vec3 base){
               vec3 p=mvP,n=normalize(mvN+vec3(.000004));
               vec2 a=mvAxis(p,n);
               vec3 grain=texture2D(mvGrain,.307*a).rgb;
               vec3 grit=texture2D(mvGrain,1.093*a).rgb;
               float fade=1.-smoothstep(.01,.763,p.y);
               float weather=1.-.211*fade*(.615+grain.r);
               float kind=mvType;
               vec3 col=base;
               if(kind<2.5){
                  vec2 scale=kind>1.5?vec2(1.384,.768):vec2(1.677,.827);
                  vec2 p=a/scale;
                  p.x+=.5*mod(floor(p.y),2.);
                  float seam=mvJoint(p,vec2(.0034,.0077));
                  float ash=mvHash(floor(p));
                  float rust=mvFog(abs(grain.r-.191),.018,.119);
                  float q=.81+.147*grain.r+.193*grit.g+.137*grit.b;
                  col*=q*weather;
                  col*=1.-.137*rust;
                  if(kind>.5)col*=(.889+.189*ash)*(1.-seam*.341);
               }
               if(kind>2.5&&kind<3.5){
                  float tar=mvFog(abs(grain.g-.246),.016,.143);
                  col*=weather*(.691+.216*grain.r+.264*grit.g+.137*grit.b-.081*tar);
               }
               if(kind>3.5&&kind<4.5){
                  vec2 q=mvUv/vec2(.248,.139);
                  q.x+=.5*mod(floor(q.y),2.);
                  float grout=mvJoint(q,vec2(.016,.027));
                  float chalk=mvHash(floor(q));
                  col*=vec3(.872,.865,.798)+chalk*vec3(.152,.167,.212);
                  col*=(1.-.751*grout)*(.879+.199*grain.g);
               }
               if(kind>4.5&&kind<5.5){
                  vec2 q=p.xz-vec2(-18.91,0.);
                  col=mvBrick(q,step(32.55,p.z))*(.76+.283*grain.g+.136*grit.b);
                  float f=mvJoint(q/3.256,vec2(.0019));
                  col*=1.-.257*f;
               }
               if(kind>5.5&&kind<6.5){
                  vec2 q=p.xz/vec2(.278,.136);
                  q.x+=.5*mod(floor(q.y),2.);
                  float g=mvJoint(q,vec2(.016,.028)),v=mvHash(floor(q));
                  col*=(.699+.472*v+.163*grit.g)*(1.-.358*g);
               }
               if(kind>6.5&&kind<7.5){
                  vec2 q=p.xz/vec2(.441,.447);
                  col*=.824+.177*mvHash(floor(q))+.091*grit.g-.344*mvJoint(q,vec2(.009));
               }
               if(kind>8.5&&kind<9.5){
                  vec2 q=a/.133;
                  col*=.864+.192*mvHash(floor(q))+.07*grit.g-.441*mvJoint(q,vec2(.027));
               }
               if(kind>10.5&&kind<11.5)col*=.691+.411*grain.r+.211*grit.b;
               return col;
            }
            vec3 mvLight(vec3 result,vec3 base){
               vec3 eye=normalize((mvFrame*vec4(cameraPosition,1.)).xyz-mvP);
               vec3 n=normalize(mvN+vec3(.000003)),p=mvP;
               vec3 refl=reflect(-eye,n);
               float fres=pow(1.-min(1.,abs(dot(n,eye))),3.);
               vec2 q=p.xz-vec2(-14.5644,46.4561);
               float dist=min(p.x+11.221,27.044-p.x);
               float gate=mvFog(abs(p.z),11.82,12.851)*smoothstep(-1.5,8.23,dist);
               float court=mvFog(abs(p.x+19.856),6.681,12.343)*mvFog(abs(p.z),29.,33.);
               float arcade=mvFog(max(abs(q.x),abs(q.y)),11.716,13.835);
               float room=arcade*smoothstep(.081,1.226,-p.y);
               float reveal=mvFog(abs(abs(p.z)-5.389),.051,.693)*mvFog(p.y,.066,1.052);
               float edge=mvFog(abs(abs(p.z)-9.616),1.063,2.131);
               float wall=mvFog(abs(dist),.486,3.214)*mvFog(abs(p.z),11.721,14.188);
               float foot=mvFog(abs(p.y-.227),.038,.641);
               vec3 dim=result*(1.-.393*gate-.231*arcade-.143*foot-.153*reveal);
               float brow=mvFog(p.y,5.419,8.118)*mvFog(abs(q.x),10.211,13.527)*mvFog(abs(q.y),9.997,13.227);
               dim*=1.-.376*brow;
               float toe=mvFog(abs(abs(p.z)-6.501),1.216,1.948)*mvFog(abs(p.y-.126),.011,.972);
               float bay=mvFog(abs(fract((p.x+10.664)/6.175+.5)-.5),.13,.277);
               dim*=1.-.426*toe*bay*gate;
               float wash=smoothstep(7.614,12.274,p.y)*gate;
               float tile=mvFog(abs(mvType-4.),.1,.2);
               float sconce=mvFog(abs(abs(p.z)-6.673),.23,1.923)*mvFog(abs(p.y-4.829),.357,2.561)*wall;
               float street=mvFog(abs(p.x+26.146),.93,6.784);
               dim+=base*vec3(1.,.856,.629)*(.116*wash+.109*sconce+.061*wall+.063*court);
               dim+=base*vec3(.761,.859,.996)*(.058*arcade+.089*street+.086*tile);
               float crown=mvFog(abs(p.y-6.5),.346,2.573);
               float grout=mvFog(abs(fract((q.y+8.328)/8.324)-.5),.143,.498);
               dim+=base*vec3(.107,.092,.077)*crown*tile*grout;
               if(room>.0){
                  float lamps=mvFog(abs(fract((q.x+.748)/4.953)-.5),.065,.456);
                  float contact=smoothstep(.0,.312,p.y+3.647);
                  float edgeFade=mvFog(abs(abs(q.y)-7.746),.152,1.431);
                  float face=mvFog(abs(q.x),.216,2.241);
                  float stripe=mvFog(abs(abs(q.x)-1.089),.083,.571);
                  float conduit=mvFog(abs(abs(q.y)-4.018),1.881,3.212);
                  vec3 indoor=base*vec3(.971,.876,.68)*(.367+.143*lamps+.162*abs(n.y)+.152*face-.114*edgeFade)*(.691+.309*contact);
                  indoor+=base*vec3(.136,.122,.092)*stripe*conduit;
                  if(mvType>10.5&&mvType<11.5){
                     float lamp=mvFog(abs(refl.z+.513*refl.x-.137),.045,.293);
                     indoor+=vec3(.441,.412,.383)*lamp;
                  }
                  dim=mix(dim,indoor,room);
               }
               if(mvType>10.5&&mvType<11.5){
                  float flash=mvFog(abs(refl.x+.431*refl.y+.71*refl.z),.018,.378);
                  dim+=vec3(.27,.226,.194)*flash*(.357+.811*fres);
               }
               if(mvType>11.5)dim=base*vec3(1.217,1.145,1.034);
               return dim;
            }
         `+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            diffuseColor.rgb=mvColor(diffuseColor.rgb);
         `).replace('#include <opaque_fragment>',`
            outgoingLight=mvLight(outgoingLight,diffuseColor.rgb);
            #include <opaque_fragment>
         `)
      }
      return mat
   }
   const a={
      limestone:mix(0xeee7d8),cap:mix(0xfff4dc),trim:mix(0xd3c9bb),shade:mix(0xb7ab9a),
      ashlar:mix(0xdad3c8,1),wall:mix(0xe7e1d6,2),granite:mix(0x989289,3),base:mix(0xb5aa9b,3),
      bond:mix(0xe7ddc7,4,.47),tile:mix(0xf2f0e7,4,.391),inlay:mix(0xfaf4e9,5),
      brick:mix(0xa86042,6),paver:mix(0xbeb2a0,7),black:mix(0x151817,8,.36,.235),
      iron:mix(0x303533,11,.47,.48),copper:mix(0x4e857b,11,.468,.339),brass:mix(0x98734c,11,.371,.527),
      white:mix(0xefe5d1,9,.31),screen:mix(0xffffff,10,.729,0,map),lit:mix(0xffffff,12,.521,0,map),
      stainless:mix(0xadb4b4,11,.214,.644),etched:mix(0x8e7859,10,.612),yellow:mix(0xeda424,8),
      dark:mix(0x544b3d,3),red:mix(0xb34028,8),gold:mix(0xe3c386,11,.399,.325),oak:mix(0x734f32,3,.39,.162)
   }
   a.lamp=new T.MeshStandardMaterial({color:0xfff9dc,emissive:0xfff0dd,emissiveIntensity:.798,roughness:.262})
   a.lamp.userData.noShadow=true
   const fade=k.tex(64,64,c=>{
      const g=c.createRadialGradient(32,32,1,32,32,32)
      g.addColorStop(0,'#17110eea');g.addColorStop(.323,'#17130e8c');g.addColorStop(1,'#18110d00')
      c.fillStyle=g;c.fillRect(0,0,64,64)
   })
   a.shadow=new T.MeshBasicMaterial({transparent:true,map:fade,side:T.DoubleSide,opacity:.65,depthWrite:false,forceSinglePass:true})
   a.shadow.userData.noShadow=true
   stage(function publishFinishes(){k.shared[cache]=a})
   return a
}
function atelier(site,m,stage){
   const {k,T,box:B,plane:P,rod:R,group:G,lathe,hi,mid,form,line}=site
   const plane=new T.PlaneGeometry(1,1),uv=plane.attributes.uv
   const transform=new T.Matrix4(),size=new T.Vector3()
   const sphere=new T.SphereGeometry(1,k.eco?6:10,k.eco?4:6),chip=new T.IcosahedronGeometry(1,0)
   const hoopG=new T.TorusGeometry(1,.103,4,k.eco?10:16)
   const orb=(x,y,z,w,h,d,c,roll=0,flat=false)=>k.add(flat?chip:sphere,c,transform.makeRotationZ(roll).scale(size.set(w,h,d)).setPosition(x,y,z))
   const hoop=(x,y,z,r,c,h=r,flat=false)=>k.add(hoopG,c,transform.makeRotationX(flat?H:0).scale(size.set(r,h,r)).setPosition(x,y,z))
   const tag=(key,x,y,z,w,h,rot=0,slope=0,mat=m.screen)=>{
      const [u,v,a,b]=symbols[key],l=(u+2)/atlasSize,r=(u+a-2)/atlasSize,L=1-(v+2)/atlasSize,r0=1-(v+b-2)/atlasSize
      uv.setXY(0,l,L);uv.setXY(1,r,L);uv.setXY(2,l,r0);uv.setXY(3,r,r0)
      k.add(plane,mat,transform.makeRotationFromEuler(new T.Euler(slope,rot,0,'YXZ')).scale(size.set(w,h,1)).setPosition(x,y,z))
   }
   const strip=(x,y,z,w,h,r,d,c)=>{
      for(let s of both){
         B(x+s*w*.5,y,z,r,h+r,d,c)
         B(x,y+s*h*.5,z,w-r,r,d,c)
      }
   }
   const contact=(x,y,z,w,d)=>P(x,y,z,w,d,m.shadow,0,-H)
   function net(n,r,surface,col){
      const p=[],uv=[],index=[]
      for(let j=0,h=0;j<=r;j++)for(let i=0;i<=n;i++,h++){
         const u=i/n,v=j/r,[x,y,z,U=u,V=v]=surface(u,v,i,j)
         p.push(x,y,z);uv.push(U,V)
         if(i&&j)index.push(h-n-2,h-n-1,h,h-n-2,h,h-1)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(index);k.add(g,col)
   }
   function arc(x,y,z,r,h,t,d,c,n=mid?18:9,a=0,b=pi){
      const at=(u,w)=>[x+(r+w)*cos(a+u*(b-a)),y+(h+w)*sin(a+u*(b-a))]
      net(n,1,(u,v)=>[...at(u,t*(.5-v)),z+d*.5],c)
      if(d>.001){
         net(n,1,(u,v)=>[...at(u,t*(v-.5)),z-d*.5],c)
         for(let s of both)net(n,1,(u,v)=>[...at(u,t*s*.5),z+d*(v-.5)],c)
      }
   }
   function arch(x,y,z,r,h,H,c,n=mid?16:9){
      net(n,1,(u,v)=>[x+r*cos(u*pi),H*v+(1-v)*(y+h*sin(u*pi)),z],c)
   }
   function fan(x,y,z,r,h,c,n=16){
      net(n,1,(u,v)=>[x+r*cos(u*pi),y+v*h*sin(u*pi),z],c)
   }
   function key(x,y,z,w,h,c=m.limestone){
      B(x,y,z,w,h,w*.557,c)
      B(x,y+h*.296,z+w*.037,w*1.227,h*.169,w*.678,m.cap)
      B(x,y-h*.41,z+w*.023,w*.851,h*.157,w*.63,m.trim)
      if(hi){
         for(let j=-2;j<=2;j++)B(x+j*w*.148,y,z+w*.291,w*.092,h*.593,.096,m.trim,0,.129,j*.038)
         for(let s of both)orb(x+s*w*.341,y+h*.177,z+w*.341,.098,.133,.083,m.cap,s*.167,true)
      }
   }
   function grate(x,y,z,w,h){
      tag('grate',x,y,z,w,h)
      strip(x,y,z+.037,w+.067,h+.063,.079,.125,m.trim)
      for(let j=-2;j<=2;j++)B(x+j*w*.176,y,z+.067,.023,h,.047,m.iron)
   }
   const f={site,k,T,m,B,P,R,G,net,arc,arch,fan,key,grate,strip,contact,tag,hoop,orb,lathe,mid,hi,line,stage,eco:!!k.eco}
   f.pillar=(...a)=>pillar(f,...a)
   f.light=(...a)=>light(f,...a)
   f.sash=(...a)=>sash(f,...a)
   return f
}
function light(f,x,y,z,scale=1){
   const {B,G,R,orb,lathe,hoop,m,hi}=f
   G(x,y,z,0,()=>{
      const r=.324*scale,d=.713*scale
      B(0,.501*scale,0,r*1.47,.868*scale,.153,m.copper)
      R(0,.437*scale,0,0,.507*scale,d,.074,m.copper,7)
      R(0,.48*scale,d,0,.247*scale,d,.091,m.copper,8)
      orb(0,0,d,r,1.093*r,r,m.lamp)
      lathe(0,d,[[.274*scale,r*.467],[.319*scale,r*.731],[.385*scale,r*.713],[.457*scale,r*.317],[.501*scale,r*.223]],m.copper,10)
      if(!hi)return
      R(0,-.312*scale,d,0,-.418*scale,d,.031,m.brass,6)
      R(0,.151*scale,.083,0,.38*scale,d*.625,.059,m.copper,5)
      G(0,0,0,H,()=>{
         hoop(-d*.593,.721*scale,0,r*.79,m.copper)
         orb(-d*.584,.721*scale,.017,r*.253,r*.276,r*.226,m.copper,0,true)
         for(let i=0;i<6;i++){
            const t=.853+i*.454
            B(-d*.581+r*cos(t),.718*scale+r*sin(t),0,r*.268,r*.527,.071,m.copper,0,0,t-H)
         }
      })
      for(let s of both){
         orb(r*.559*s,.227*scale,.083,r*.181,r*.536,r*.237,m.copper,-s*.379,true)
         orb(r*.392*s,.652*scale,.091,r*.247,r*.544,r*.277,m.copper,s*.39,true)
      }
   })
}
function pillar(f,x,z,h=16.193,r=.899,wall=false){
   const {B,G,R,net,lathe,orb,strip,contact,hoop,m,hi,mid,eco}=f
   const top=h-r*1.906
   G(x,0,z,0,()=>{
      B(0,.387,0,r*2.973,.789,r*2.913,m.ashlar)
      B(0,.859,0,r*2.912,.175,r*2.859,m.trim)
      B(0,1.073,0,r*2.671,.282,r*2.652,m.limestone)
      B(0,1.211,0,r*2.804,.1,r*2.79,m.cap)
      if(!hi){
         R(0,1.215,0,0,h-.659,0,r,m.wall,mid?12:8)
         B(0,h-.499,0,r*2.598,.991,r*2.457,m.trim)
         return
      }
      lathe(0,0,[[1.246,r*1.361],[1.347,r*1.294],[1.389,r*1.166],[1.473,r*1.238],[1.548,r*1.189],[1.604,r*1.018],[1.693,r*1.046]],m.limestone,20)
      lathe(0,0,[[1.633,r*1.003],[h*.427,r*.981],[top,r*.897],[top+.081,r*.904]],m.wall,24)
      lathe(0,0,[[top-.076,r*.907],[top,r*.99],[top+.133,r*.963],[top+.268,r*.893],[h-.318,r*1.207],[h-.237,r*1.31]],m.trim,16)
      const count=eco?8:12
      for(let i=0;i<count;i++){
         const a=tau*i/count
         if(wall&&cos(a)<-.475)continue
         G(0,0,0,a,()=>{
            for(let n=0;n<2;n++){
               const y=top+.111+n*.472*r,w=r*.456
               net(2,4,(u,v)=>{
                  const t=(u*2-1)*w*(.19+.309*sin(v*pi))
                  return [t,y+r*.921*v-.311*r*(v**6),r*(.918+.126*n+.237*v+.116*v**6)-.37*abs(t)]
               },n?m.limestone:m.cap)
               if(!eco)B(0,y+r*.319,r*(1.053+.121*n),.039,.722*r,.043,m.trim,0,.314)
            }
         })
      }
      for(let n=0;n<4;n++)G(0,0,0,H*n,()=>{
         for(let s of both){
            hoop(s*r*1.118,h-.419,r*1.189,r*.226,m.limestone)
            orb(s*r*1.118,h-.422,r*1.213,r*.151,r*.148,r*.143,m.trim,0,true)
            B(s*r*.871,h-.633,r*1.178,.101,.681,.133,m.cap,0,0,-s*.816)
         }
         orb(0,h-.455,r*1.199,.241,.199,.183,m.trim,0,true)
      })
      B(0,h-.117,0,r*2.791,.251,r*2.787,m.limestone)
      B(0,h+.064,0,r*2.989,.141,r*2.973,m.cap)
      contact(0,.069,0,5.909,5.688)
   })
}
function sash(f,x,y,z,w,h,twin=false){
   const {B,P,R,G,net,orb,strip,m,site,hi,mid}=f
   if(!mid){P(x,y,z,w,h,site.m.glass);return}
   B(x,y,z-.081,w+.177,h+.199,.208,m.shade)
   P(x,y,z+.039,w,h,site.m.glass)
   strip(x,y,z+.078,w,h,.107,.174,m.trim)
   B(x,y-h*.5-.136,z+.154,w+.376,.159,.387,m.cap)
   if(!hi)return
   strip(x,y,z+.109,w-.131,h-.123,.053,.157,m.iron)
   B(x,y+h*.122,z+.122,w-.171,.08,.088,m.iron)
   B(x,y,z+.122,twin?.324:.065,h-.148,.168,twin?m.ashlar:m.iron)
   if(twin)for(let s of both)B(x+w*.25*s,y,z+.106,.046,h-.127,.071,m.iron)
}
function courtFloor(f){
   const {B,P,G,R,tag,strip,contact,m,hi,mid}=f
   function panel(x,z,X,Z,mat){
      B((x+X)*.5,floorY-.171,(z+Z)*.5,X-x,.342,Z-z,mat)
   }
   panel(-29.337,-59.419,front,59.661,m.ashlar)
   panel(front,-32.51,nearX,32.51,m.inlay)
   panel(nearX,-12.413,farX,12.413,m.brick)
   for(let s of both){
      const a=s*12.413,b=s*24.217
      panel(nearX,min(a,b),wingX,max(a,b),m.inlay)
      B((nearX+farX)*.5,.061,4.826*s,farX-nearX,.018,.437,m.trim)
      B((nearX+farX)*.5,.063,4.439*s,farX-nearX,.022,.069,m.shade)
      B((nearX+farX)*.5,.059,side*s,farX-nearX,.014,3.907,m.paver)
      B((front+nearX)*.5,.059,31.783*s,nearX-front,.013,.27,m.trim)
   }
   if(!hi)return
   for(let j=1;j<=5;j++)for(let s of both){
      const x=archX[j]
      tag('floor',x,.073,4.856*s,.324,.324,0,-H)
   }
   for(let j=-5;j<=5;j++){
      const z=j*5.498
      G(-18.873,.001,z,0,()=>{
         if(j%2===0){
            for(let i=0;i<3;i++)B(0,.056+.003*i,0,3.433-i*.442,.004,5.292-i*.427,i===1?m.brick:m.trim)
            B(0,.066,0,2.773,.005,2.772,m.brick,pi*.25)
            B(0,.069,0,2.146,.005,2.144,m.granite,pi*.25)
         }else{
            tag('floor',0,.071,0,.681,.639,0,-H)
         }
         for(let s of both){
            if(j%2===0)tag('floor',3.277*s,.066,0,.646,.639,0,-H)
            else tag('floor',6.361*s,.071,0,.633,.637,0,-H)
         }
      })
   }
}
function shield(f,x,y,z,s=1){
   const {B,P,G,orb,arc,fan,tag,strip,net,m,hi}=f
   G(x,y,z,0,()=>{
      B(0,.012,0,1.112*s,1.307*s,.219,m.trim)
      tag('crest',0,.016,.124,1.068*s,1.263*s)
      B(0,.719*s,.087,1.421*s,.171*s,.326,m.cap)
      B(0,.569*s,.041,1.247*s,.092*s,.314,m.limestone)
      arc(0,-.116*s,.057,.531*s,-.611*s,.122*s,.251,m.cap,10)
      if(hi)for(let t of both){
         B(.531*t*s,.186*s,.043,.116*s,.66*s,.259,m.limestone)
         orb(.511*t*s,.409*s,.134,.074*s,.087*s,.061*s,m.shade,0,true)
      }
   })
}
// Shallow civic allegories. Staggered carving and draped silhouettes
// catch side light on the spandrels without copying an existing panel.
function stoneFigure(f,x,y,z,h,col,gesture=0,reverse=1,wing=false){
   const {B,G,R,net,line,orb,hoop,m,eco}=f
   G(x,y,z,0,()=>{
      const s=reverse
      net(eco?6:12,7,(u,v)=>{
         const a=tau*u,w=h*(.107+.045*abs(v-.539)+.117*(1-v)**4)
         const r=w*(1+.117*sin(a*7+v*.48))
         return [s*(r*sin(a)-h*.079*sin(pi*v)),h*(.04+.739*v),.027+r*.523*cos(a)]
      },col)
      for(let i=-2;i<=2;i++)line(i*h*.046,.102*h,(i*.031-.064)*h,.641*h,.13,.033,m.trim,.058)
      orb(-s*h*.019,h*.786,.015,h*.146,h*.107,h*.089,col,.127,true)
      R(0,h*.768,0,.014*s*h,h*.883,.016,h*.047,m.shade,7)
      orb(.025*s*h,h*.896,.018,.077*h,.101*h,.067*h,col,s*.147)
      orb(.005*s*h,h*.919,.007,.092*h,.093*h,.064*h,m.trim,.25*s,true)
      orb(.098*s*h,h*.888,.048,h*.016,h*.037,h*.024,m.limestone,.174*s,true)
      for(let a of both){
         const u=a*s*h,v=a>0?gesture*.159:0
         R(u*.089,h*.763,.027,u*.181,(.526+v)*h,.093,.046*h,col,6)
         R(u*.181,(.526+v)*h,.093,u*.293,(.628+v*1.56)*h,.123,.039*h,m.limestone,6)
         orb(.298*u,(.639+1.549*v)*h,.122,.047*h,.038*h,.025*h,m.cap,.313,true)
         if(wing)for(let i=0;i<6;i++){
            const y=(.676+.053*i)*h
            line(.116*u,y-.134*h,.412*u,y,.031,.074*h,i%2?m.limestone:m.trim,.091)
         }
      }
   })
}
function allegory(f,s){
   const {B,G,net,R,orb,hoop,strip,tag,m,hi,plate}=f
   const x=side*s
   B(x,11.364,.223,3.999,2.548,.386,m.shade)
   strip(x,11.355,.416,3.891,2.444,.162,.193,m.trim)
   strip(x,11.362,.492,3.676,2.237,.079,.144,m.limestone)
   for(let j=-2;j<=2;j++){
      const h=1.957-.152*((j+2)%2)
      stoneFigure(f,x+j*.694,10.342,.519,h,j===0?m.cap:m.limestone,s*(j%2===0?.622:-.226),j<=0?1:-1)
   }
   R(x,14.514,.163,x,14.514,.303,1.369,m.shade,24)
   R(x,14.514,.309,x,14.514,.363,1.182,m.trim,24)
   hoop(x,14.514,.371,1.276,m.limestone)
   stoneFigure(f,x-.165*s,13.669,.481,1.752,m.cap,.81,s,true)
   orb(x+.519*s,14.816,.587,.224,.231,.139,m.trim)
   stoneFigure(f,s*4.707,13.898,.291,1.846,m.limestone,.043,-s,true)
}
function headwall(f,x,r,h,H,d,front=true){
   const {B,G,R,net,arc,arch,fan,key,m,hi,mid}=f
   const n=hi?24:mid?14:7
   arch(x,h,0,r,r,H,m.limestone,n)
   arch(x,h,-d,r,r,H,m.trim,n)
   net(n,1,(u,v)=>[x+r*cos(pi*u),h+r*sin(pi*u),-d*v],m.trim)
   if(!mid)return
   arc(x,h,.049,r+.084,r+.078,.209,.311,m.trim,n)
   arc(x,h,.147,r+.292,r+.293,.172,.29,m.cap,n)
   if(!hi)return
   key(x,h+r+.154,.262,r>4?.707:.471,r>4?.878:.554)
   for(let s of both){
      const u=x+(r+.175)*s
      B(u,h-.084,.085,.457,.266,.388,m.trim)
      B(u,h+.064,.137,.571,.087,.483,m.cap)
   }
   if(front)arc(x,h,-d+.04,r+.117,r+.11,.23,.247,m.limestone,n)
}
function frontGate(f){
   const {B,G,P,R,tag,net,orb,arc,hoop,strip,pillar,light,m,stage,hi,mid}=f
   G(front,0,0,-H,()=>{
      const H=16.206,spanW=65.017
      B(0,16.357,-.042,spanW,.297,2.23,m.trim)
      B(0,17.451,-.024,spanW,1.922,2.108,m.ashlar)
      B(0,18.477,-.031,spanW,.237,2.331,m.limestone)
      B(0,18.705,-.045,spanW,.229,2.687,m.cap)
      if(mid){
         B(0,19.077,-.037,spanW,.537,2.439,m.limestone)
         tag('manhattan',0,17.436,1.043,10.152,1.267)
         for(let s of both){
            tag(s<0?'north':'south',18.532*s,17.446,1.049,9.881,1.131)
            tag(s<0?'date':'date2',27.143*s,17.45,1.047,3.862,1.157)
            for(let x of frontZ)shield(f,s*x,17.383,1.191)
         }
      }
      for(let s of both){
         B(s*6.463,8.117,-.372,2.209,16.241,1.357,m.wall)
         B(s*12.271,8.128,-.369,1.461,16.267,1.342,m.wall)
         for(let [i,r] of frontZ.entries())if(i>1){
            const w=i===4?5.11:5.727
            B(s*(r-2.872),16.072,-.181,w,.399,1.794,m.ashlar)
         }
         if(hi){
            B(s*6.467,.584,-.104,2.334,1.172,2.147,m.ashlar)
            B(s*12.677,.545,-.089,2.143,1.086,2.138,m.ashlar)
         }
      }
      if(hi){
         for(let s of both)for(let j=0;j<5;j++){
            const x=s*(14.141+j*3.871)
            B(x,18.463,-.311,3.928,.319,2.294,m.trim)
         }
      }
      stage(function gateArch(){
         G(0,0,.329,0,()=>{
            headwall(f,0,5.398,10.579,H,1.353)
            for(let s of both)headwall(f,s*side,2.059,7.102,H,1.341)
         })
      })
      for(let s of both){
         if(hi)stage(function portalFigure(){G(0,0,.337,0,()=>allegory(f,s))})
         for(let [j,u] of frontZ.entries())stage(function screenPier(){
            pillar(u*s,.641,16.108,j<2?.934:.889,j<2)
         })
      }
   })
}
function innerEntrance(f,x,z,a){
   const {B,G,R,P,net,strip,orb,tag,fan,arc,key,sash,light,contact,m,hi,mid,site}=f
   G(x,0,z,a,()=>{
      const w=5.046,r=1.833,h=6.311
      B(0,8.629,-.162,w,17.417,.294,m.wall)
      fan(0,h,.068,r,r,site.m.glass)
      B(0,.112,.076,4.118,.23,.543,m.granite)
      B(0,.198,.264,4.36,.134,.426,m.dark)
      P(0,h*.5,.062,2*r,h,site.m.glass)
      B(0,.431,.101,2*r,.532,.106,m.brass)
      B(0,3.571,.116,2*r,.293,.157,m.iron)
      arc(0,h,.137,1.931,1.938,.187,.243,m.limestone)
      if(mid){
         key(0,h+r+.143,.231,.497,.614)
         strip(0,h*.5,.176,2*r,h,.15,.227,m.brass)
         arc(0,h,.146,r,r,.131,.152,m.brass)
         for(let i=1;i<8;i++)R(0,h,.243,r*cos(i*pi/8),h+r*sin(i*pi/8),.243,.023,m.brass,5)
         for(let s of both){
            B(s*.933,1.863,.146,1.699,2.887,.136,m.iron)
            P(s*.933,2.157,.229,1.417,2.037,site.m.glass)
            B(.119*s,1.544,.314,.074,.519,.082,m.limestone)
            B(.158*s,h*.482,.226,.113,h*.968,.082,m.brass)
            for(let i=0;i<2;i++)B(s*(.48+.671*i),4.96,.133,.063,2.458,.101,m.brass)
            if(hi){
               light(2.311*s,4.833,.143,.926)
               tag('dinkins',s*2.284,1.669,.097,.884,.271)
            }
         }
         sash(0,10.788,.034,3.313,2.476,true)
         sash(0,14.366,.023,3.581,2.618,true)
         B(0,12.566,.073,4.018,.253,.295,m.trim)
         B(0,8.861,.046,4.467,.241,.317,m.limestone)
      }
   })
}
function arcadePanel(f,s,i){
   const {B,G,R,orb,slot,net,arc,arch,key,light,m,hi,mid}=f
   const x=archX[i],z=pier*s
   B(x,5.007,z,1.371,10.117,2.261,m.ashlar)
   B(x,.434,z,1.613,.867,2.536,m.granite)
   B(x,.993,z,1.534,.266,2.489,m.trim)
   B(x,5.271,z,1.534,.251,2.432,m.limestone)
   B(x,9.641,z,1.658,.533,2.698,m.trim)
   if(hi){
      B(x,9.329,z,1.589,.107,2.597,m.cap)
      B(x,5.113,z,1.589,.093,2.492,m.trim)
      for(let j of both)G(x,0,z+s*j*1.144,j*s>0?0:pi,()=>{
         B(0,3.194,.016,1.193,3.853,.072,m.wall)
         B(0,.566,.094,1.179,.417,.166,m.base)
         if(i%2)light(0,3.747,.065,.789)
      })
   }
   if(i===archX.length-1)return
   const d=archX[i+1]-x,r=(d-1.362)*.5,H=5.312
   G(x+d*.5,0,z,0,()=>{
      B(0,8.704,0,r*2,2.426,2.251,m.wall)
      for(let j of both){
         arch(0,H,j*1.134,r,1.959,7.675,m.ashlar)
         if(mid)arc(0,H,j*1.176,r+.101,2.053,.197,.171,m.limestone)
      }
      net(15,1,(u,v)=>[r*cos(pi*u),H+1.969*sin(pi*u),2.263*(v-.5)],m.trim)
   })
}
function courtVault(f,x,r,h,large=false){
   const {B,G,R,P,net,arc,arch,m,hi,mid,eco}=f
   const D=farX-nearX
   const point=(a,b,w=0)=>[x+(r-w)*cos(a),h+(r-w)*sin(a),-b]
   net(large?32:19,3,(u,v)=>[...point(u*pi,v*D),r*u*pi,D*v],m.wall)
   if(!mid)return
   for(let s of both){
      const z=x+s*r
      B(z,h-.243,-D*.5,.454,.467,D,m.limestone)
      B(z,h-.429,-D*.5,.562,.133,D,m.trim)
      B(z,h-.001,-D*.5,.606,.167,D,m.cap)
      if(hi)for(let j=0;j<6;j++){
         const t=-(j+.5)*D/6
         B(z-.279*s,h+.043,t,.104,.107,3.193,m.lamp)
         B(z-.244*s,h-.062,t,.197,.085,3.415,m.trim)
      }
   }
   if(hi&&large){
      // Molded openings recede into a common continuous soffit. The edge
      // coordinates are shared by adjacent panels through the whole turn.
      const count=10,rows=14,a=pi/count,d=D/rows
      for(let j=0;j<count;j++)f.stage(function coffers(){
         for(let i=0;i<rows;i++){
            const v=j*a,w=i*d
            function rect(t,offset,c){
               const u=t/r
               net(3,1,(p,q)=>point(v+u+p*(a-u*2),w+t+q*(d-2*t),offset),c)
            }
            function ledge(t,T,v0,V,c){
               for(let s of both){
                  net(3,1,(u,p)=>{
                     const l=t+(T-t)*p,Q=s>0?d-l:l
                     return point(v+l/r+u*(a-l*2/r),w+Q,v0+(V-v0)*p)
                  },c)
                  net(1,1,(u,p)=>{
                     const l=t+(T-t)*p,Q=s>0?a-l/r:l/r
                     return point(v+Q,w+l+u*(d-l*2),v0+(V-v0)*p)
                  },c)
               }
            }
            rect(.093,.031,m.shade)
            ledge(.101,.164,.068,.214,m.trim)
            ledge(.164,.239,.214,.224,m.cap)
            ledge(.239,.317,.224,.072,m.shade)
            rect(.331,.075,m.trim)
            if(!eco)ledge(.374,.419,.101,.151,m.limestone)
         }
      })
      f.stage(function vaultTrim(){
         for(let j=0;j<count;j++){
            const t=a*j
            R(...point(t,0,.111),...point(t,D,.111),.083,m.cap,6)
         }
         for(let i=0;i<rows;i++)arc(x,h,-d*i-.019,r-.085,r-.085,.157,.141,m.limestone,24)
      })
   }else{
      for(let i=0;i<=6;i++)arc(x,h,-.207-(D-.414)*i/6,r-.067,r-.067,.194,.314,m.trim,14)
   }
}
function tunnel(f){
   const {B,G,R,net,arc,arch,key,tag,light,stage,hi,mid,m,site}=f
   const D=farX-nearX
   B((nearX+farX)*.5,16.678,0,D,2.087,24.397,m.ashlar)
   for(let s of both){
      B((nearX+farX)*.5,12.815,s*pier,D,6.214,2.246,m.ashlar)
      B((nearX+farX)*.5,13.145,s*side,D,5.649,4.371,m.wall)
      B((nearX+farX)*.5,8.888,s*11.989,D,17.798,.641,m.ashlar)
      B((nearX+farX)*.5,.479,s*11.613,D,.886,.231,m.granite)
   }
   for(let s of both)for(let j=0;j<7;j++)stage(function carriageArch(){arcadePanel(f,s,j)})
   for(let s of both)G(s<0?nearX:farX,0,0,s*H,()=>{
      stage(function passageMouth(){
         const h=9.914
         headwall(f,0,span,h,16.419,.103,false)
         for(let j of both){
            const x=side*j
            headwall(f,x,sideRadius,8.144,10.797,.127,false)
            B(j*pier,8.187,.016,2.296,16.438,.254,m.wall)
            B(j*pier,1.073,.111,2.535,2.204,.413,m.ashlar)
            B(j*pier,.459,.13,2.671,.919,.479,m.base)
            B(j*pier,2.164,.199,2.604,.16,.616,m.trim)
            B(j*pier,2.37,.149,2.582,.178,.546,m.limestone)
            B(j*pier,2.505,.139,2.457,.077,.333,m.cap)
            B(j*11.968,8.116,.011,.538,16.336,.235,m.trim)
            B(j*pier,14.956,.03,2.467,.777,.384,m.trim)
            B(j*pier,15.358,.164,2.731,.177,.537,m.limestone)
            if(mid){
               light(j*pier,4.828,.172)
               f.sash(x,12.417,.062,2.571,2.732,true)
               if(hi)shield(f,x,15.297,.177,.922)
            }
         }
         B(0,16.418,.129,24.497,.247,.621,m.trim)
         B(0,16.707,.066,24.579,.374,.474,m.limestone)
         B(0,17.034,.155,24.642,.266,.621,m.cap)
         if(mid)shield(f,0,16.907,.337,.919)
      })
   })
   G(nearX,0,0,-H,()=>{
      stage(function carriageVault(){courtVault(f,0,span,9.914,true)})
      for(let s of both)stage(function sidePassage(){courtVault(f,s*side,sideRadius,8.144)})
   })
}
function flank(f,s){
   const {B,G,P,R,sash,pillar,light,stage,orb,strip,arc,key,m,hi,mid,site}=f
   B(10.328,8.844,s*18.194,33.073,17.732,12.169,m.ashlar)
   B(-8.972,16.958,s*18.23,5.493,1.777,12.171,m.wall)
   B(-8.422,8.787,s*24.112,4.837,17.683,.304,m.wall)
   for(let z of [13.397,22.917])stage(function innerPier(){pillar(-10.743,z*s,16.023,.797)})
   stage(function interiorDoors(){innerEntrance(f,wingX,s*18.221,-H)})
   for(let a of both)stage(function adjacentBays(){
      const z=s*(18.221+a*4.38)
      G(wingX,0,z,-H,()=>{
         B(0,8.416,0,3.654,17.037,.156,m.wall)
         B(0,.619,.118,3.713,1.249,.347,m.base)
         if(mid){
            for(let j=0;j<3;j++)sash(0,4.08+j*4.964,.112,2.173,3.26,j>0)
            if(hi)f.grate(0,1.655,.144,1.217,.622)
         }
      })
   })
   stage(function upperSides(){
      if(hi)for(let j=0;j<3;j++)G(-8.998,0,(14.137+j*4.023)*s,0,()=>{
         B(0,15.963,0,5.133,.362,.283,m.trim)
         B(.028,15.869,0,3.991,.14,.357,m.limestone)
      })
      G(farX,0,s*18.229,H,()=>{
         for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)sash(i*3.967,3.706+j*4.927,-.158,2.033,3.093)
         B(0,.755,-.033,12.087,1.53,.491,m.granite)
         B(0,1.562,.029,12.032,.158,.586,m.limestone)
      })
   })
}
function plainWall(f,i,L,count){
   const {B,G,P,site,sash,light,orb,stage,grate,tag,m,hi,mid,pillar}=f
   if(!mid){site.rows(0,.027,0,L,17.712,count,3);return}
   B(0,8.813,-.291,L,17.73,.513,m.wall)
   B(0,.57,.182,L,1.133,.552,m.ashlar)
   B(0,1.239,.206,L,.237,.596,m.base)
   B(0,16.949,.216,L,1.529,.639,m.ashlar)
   if(L<3)return
   const spacing=L/count
   for(let j=0;j<count;j++)stage(function streetBay(){
      const x=spacing*(j+.5-count*.5)
      for(let n=0;n<3;n++)sash(x,4.371+4.779*n,0,min(3.331,.582*spacing),2.961,n>0)
      if(hi)grate(x,1.713,.017,.721,.603)
   })
   if([6,7,8].includes(i))for(let j=0;j<=count;j++)stage(function facadePier(){
      const x=(L-1.978)*(j/count-.5)
      pillar(x,.113,16.257,.789,true)
   })
}
function frontage(f,outline){
   const {site:{edge},stage,mid,hi,m,B,G,pillar}=f
   for(let i of [1,2,4,5,6,7,8,9,11]){
      edge(...outline[i],...outline[(i+1)%outline.length],L=>{
         if(i===9||i===11){
            stage(function obliqueEntrance(){
               B(0,8.862,-.275,L,17.853,.511,m.wall)
               innerEntrance(f,0,.125,0)
            })
            for(let s of both)stage(function obliquePier(){pillar(s*3.419,.329,16.219,.775,true)})
         }else stage(function plainElevation(){plainWall(f,i,L,[3,7,2,5,2,7,3,5,2,2,10,2,2,5][i])})
      })
   }
   stage(function frontEntablature(){frontGate(f)})
}
const oldBlock=window.Landmarks?.municipal?.block
function walk(x,z,y){
   if(x< -29.337||x>farX||abs(z)>59.661)return null
   if(window.MunicipalArcade.region(x,z))return window.MunicipalArcade.walk(x,z,y)
   if(x<=front)return z< -59.419?null:floorY
   const u=abs(z)
   if(u<=12.413||x<=nearX&&u<=32.51||x<=wingX&&u<=24.217)return floorY
   return null
}
function block(x,z,y){
   const u=abs(z)
   if(x< -29.465||x>27.712||u>60.646)return false
   if(window.MunicipalArcade.region(x,z))return window.MunicipalArcade.block(x,z,y)
   if(x> -26.184&&x< -25.417&&(abs(u-6.467)<1.409||abs(u-12.677)<1.341))return true
   if(abs(x+27.583)<1.597){
      for(const l of frontZ)if(abs(u-l)<1.582)return true
   }
   if(z< -31.027&&z> -34.093&&x> -27.412&&x< -16.213){
      for(let j=0;j<3;j++)if(abs(x-(-26.011+j*4.156))<1.408)return true
      if(z< -31.789)return true
   }
   if(z>30.544&&z<32.212){
      if(abs(x+25.782)<1.586||abs(x+27.038)<.745&&z>31.916)return true
      if(x> -19.392&&z>31.638)return true
   }
   if(z< -31.948&&x< -25.006){
      if(x> -27.81&&u<59.399)return true
      for(let j=0;j<6;j++)if(abs(x+27.113)<1.399&&abs(u-(33.649+j*4.892))<1.416)return true
   }
   if(x<front-.196)return false
   if(u<=12.496){
      if(x< -11.774){
         return x> -12.197&&u>11.304
      }
      if(u<4.943||abs(u-side)<1.593)return false
      if(u>10)return true
      if(x<nearX+.597||x>farX-.585)return true
      for(let a of archX)if(abs(x-a)<1.079)return true
      return false
   }
   if(x< -8.493&&x> -18.441&&u>22.568&&u<33.628){
      const a=-.587*(x+10.69)+.809*(u-24.12)
      const d=-.809*(x+10.69)-.587*(u-24.12)
      if(abs(d-.329)<1.448&&abs(abs(a-5.183)-3.419)<1.442)return true
   }
   if(x<wingX&&u<24.168){
      if(x>wingX-.689||u>23.659&&x> -11.157)return true
      if(abs(x+10.743)<1.416&&(abs(u-13.397)<1.414||abs(u-22.917)<1.414))return true
      return false
   }
   if(x< -6.267&&u>22.998&&u<32.614){
      const a=-.587*(x+10.69)+.809*(u-24.12)
      const d=-.809*(x+10.69)-.587*(u-24.12)
      if(a>-.167&&a<10.527){
         if(d<.726)return true
      }
      if(z< -32.157&&x< -16.117)return true
      if(z>32.039&&x< -17.181)return window.MunicipalArcade.block(x,z,y)
   }
   return !!oldBlock?.(x,z,y)
}
function build(site,outline,stage){
   const f=atelier(site,finish(site.k,stage),stage)
   stage(function courtPaving(){courtFloor(f)},
         function gatePanels(){frontage(f,outline)},
         function railTunnels(){tunnel(f)})
   for(let s of both)stage(function archShoulder(){flank(f,s)})
   stage(function archedLoggia(){window.MunicipalArcade.build(f,stage)})
}
window.MunicipalVaults={build,walk,block,headwall,shield,plan:{floorY,nearX,farX,front,wingX,archX,frontZ}}
})()
