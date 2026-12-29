// McKim's Low Library and 116th St. Local +Z points to Butler.
// Campus dimensions, visitor route and assumptions in research/columbia.md.
;(()=>{
window.Landmarks ||= {}
const side=[-1,1],deck=5.21,entry=8.89,hall=9.48,plaza=1.58,landing=4.034
const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*sat(t)
const trees=[],lamps=[]
for(const s of side){
  for(let i=0;i<11;i++){
    const u=s*(17.8+i*9.57)
    trees.push([u,98.6],[u,111.6])
    lamps.push([u+s*4.3,100.2],[u+s*4.3,110])
  }
  for(const z of [-24,-12,7.1,16,27.4,41.53])if(s<0||z<27)trees.push([s*38.8,z])
  for(const x of [23.02,28.7,33.94])trees.push([x*s,s>0?37.12:33.85],[x*s,42.65])
  for(const x of [55.4,68.92,81.97,94.15,107.8]){
    trees.push([s*x,92.08])
    if(s<0&&x<97)trees.push([s*x,24.7],[s*x,41.76])
  }
  for(const z of [64.97,76.54])trees.push([s*46.43,z])
  for(const x of [31.44,40.87])lamps.push([s*x,61.84],[s*x,78.97])
}
const upperSteps=z=>z>54.22?mix(plaza,landing,(60.556-z)/6.336):mix(landing,deck,(50.963-z)/2.672)
let terrain=()=>0
function init(k,b){
 if(!k.height)return
 const C=Math.cos(b.ry),S=Math.sin(b.ry),y=k.height(b.x,b.z)
 terrain=(x,z)=>k.height(b.x+x*C+z*S,b.z+z*C-x*S)-y
}
// The centre stair is level across each flight. The side courts follow
// the avenues and the north walk rejoins the upper-campus plateau.
function grade(x,z){
 const f=z<60.556?upperSteps(z):mix(.03,plaza,(87.45-z)/6.9)
 const a=Math.abs(x),road=a>68?terrain(Math.sign(x)*120,z)+.066:.03
 // Extend the central bench to the rear of Kent and Dodge. Near
 // Broadway and Amsterdam it falls to meet the surveyed road line.
 const edge=mix(deck-.76*sat((z-44)/20),.03,(z-71.59)/15.86)
 const ramp=a>51&&z>44&&z<87.45?mix(f,edge,(a-51)/10):f
 const court=mix(ramp,ramp-.97*sat((87.45-z)/15.86),(a-68)/28)
 const y=mix(mix(court,road,(a-96)/24),mix(ramp,road,(a-68)/52),(z-71.59)/15.86)
 return z< -40?mix(y,terrain(x,-58)+.066+(a>97?(road-.066-terrain(Math.sign(x)*120,-58))*sat((a-97)/23):0),(-40-z)/18):y
}
function walk(x,z){
 const a=Math.abs(x)
 if(z< -58||z>120||a>120)return null
 if(a>=20.86&&a<49.78&&z>48.291&&z<60.636)return deck
 if(a<13.34&&z>29.75&&z<41.6)return mix(deck,entry,(41.6-z)/10.8)
 if(a<17.04&&z<30.81&&z> -16.12)return mix(entry,hall,(16.44-z)/1.76)
 return window.ColumbiaNorth?.walk(x,z)??grade(x,z)
}
function block(x,z){
 const a=Math.abs(x),v=Math.abs(z)
 if(a>120||z< -58||z>120)return false
 if(z>114&&window.ColumbiaSouth?.collegeBlock(x,z))return true
 if(a>113.54&&z>89.9&&z<120){
   const v=Math.abs(z-105.08)
   if(a<118.66&&Math.abs(v-4.17)<.246)return true
   if(Math.abs(a-118.145)<.671&&(v>7.539||Math.abs(v-4.38)<.664))return true
 }
 if(window.ColumbiaNorth?.block(x,z))return true
 if(a<30.12&&v<30.73){
   if(z>24.28&&a<13.25){
     if(Math.abs(z-29.25)<.88&&Math.abs((a%2.84)-1.42)<.84)return true
     return z<25.13&&a>1.47
   }
   if(z>15.01&&a<4.33)return z>23.42&&a>1.47||z<16.65&&a>3.92||z>17.74&&z<21.98&&a>3.97
   if(Math.max(a,v)<15.12&&a+v<22.88){
     if(a+v>17.95&&Math.abs(v-a)<5.04)return true
     if(Math.max(a,v)>11.66&&Math.min(a,v)>4.01&&Math.max(a,v)<12.26)return true
     if(Math.max(a,v)>12.02&&Math.min(a,v)>6.59)return true
     if(Math.abs(Math.max(a,v)-11.26)<.6&&Math.min(a,v)<6.91){
       const r=Math.min(a,v)
       return Math.abs(r-1.961)<.594||Math.abs(r-5.883)<.594
     }
     if(Math.abs(z-14.5)<.56&&Math.abs(a-3.82)<.62)return true
     if(Math.max(a,v)>14.54&&Math.min(a,v)>5.62)return true
     return false
   }
   return a<17.62||v<17.51||a+v<38.88
 }
 if(z>30.45&&z<41.87&&a>=13.14&&a<15.35)return true
 if(z>50.597&&z<54.4&&a<1.62)return true
 if(z>48.24&&z<61.04&&a>20.62&&a<49.97&&(z>59.46||a<21.19||a>49.45))return true
 if(z>60.78&&z<80.55&&a>19.49&&a<43.8){
   if(Math.hypot(a-22.88,z-70.92)<3.224)return true
   if(Math.abs(a-33.63)<1.838&&Math.abs(z-61.656)<.454)return true
 }
 if(z>80.31&&z<87.65&&a>49.69&&a<51.01)return true
 if(z>44.41&&z<47.24&&Math.abs(a-41.53)<1.43)return true
 for(const [X,Z] of trees)if(Math.abs(x-X)<.51&&Math.abs(z-Z)<.51)return true
 for(const [X,Z] of lamps)if(Math.abs(x-X)<.28&&Math.abs(z-Z)<.28)return true
 return false
}
window.Landmarks.columbia={
 bins:['1084472','1084471'],ignoreBins:['1084472'],north:29,
 lat:40.80822949470387,lon:-73.96183738311312,w:59.743,depth:60.973,h:46.22,
 label:'Columbia University · Low Memorial Library',init,walk,block,grade,phased:true,phaseMid:true,build(k,b,lod=0){
 const {T,group}=k,pi=Math.PI,tau=pi*2,{sin,cos,sqrt}=Math,near=!lod,far=lod===2
 const X=k.box,R=k.rod,L=k.sphere
 const phases=(...parts)=>{if(k.phases)k.phases(...parts);else for(const fn of parts)fn()}
 const cache=k.shared.columbia ||= {},rand=k.rng(1897)
 const chalk=0xeee9de,white=0xf8f4e9,mist=0xdbd5c9,
  base=0xb5a89a,bronze=0x584431,brown=0x6a3b1c,gold=0xd49945,brass=0xc59243,
  oak=0x834925
 const outer={}
 function fillMap(name,seed,grain,draw){
   if(cache[name])return cache[name]
   const rng=k.rng(seed)
   const tone=d=>{for(let i=0;i<d.length;i+=4){const v=(rng()-.5)*grain;d[i]+=v;d[i+1]+=v;d[i+2]+=v}}
   if(k.paintedSurface)return k.paintedSurface(cache,name,512,512,(c,w,h)=>draw(c,w,h,rng),tone)
   return texture(name,512,512,(c,w,h)=>{draw(c,w,h,rng);const img=c.getImageData(0,0,w,h);tone(img.data);c.putImageData(img,0,0)},{},true)
 }
 const wallMap=near?fillMap('marble',4236,16,(c,w,h,seed)=>{
   for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
     const x=(i+j%2/2)*128,y=64*j,t=207+seed()*19
     c.fillStyle='rgb('+t+','+(t-4)+','+(t-11)+')';c.fillRect(x,y,128,64)
     c.fillStyle='#665e534f';c.fillRect(x,y,128,1.1);c.fillRect(x,y,1.1,64)
     c.fillStyle='#ffffff88';c.fillRect(x,y+1,128,1)
     for(let l=0;l<12;l++){
       c.fillStyle='rgba(82,79,78,.021)';c.fillRect(x+seed()*118,y+seed()*60,7+seed()*29,seed()*62)
     }
   }
 }):mist
 if(near){wallMap.map.wrapS=wallMap.map.wrapT=T.RepeatWrapping;wallMap.map.repeat.set(.176,.176)}
 const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
 function finish(id,fragment){
   if(cache[id])return cache[id]
   const m=new T.MeshBasicMaterial({vertexColors:true})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'cu-'+id
   m.onBeforeCompile=q=>{
     q.uniforms.nyLocal={value:inv}
     const pre='uniform mat4 nyLocal;varying vec3 nyP;varying vec3 nyN;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       nyP=(nyLocal*modelMatrix*vec4(position,1.)).xyz;
       nyN=mat3(nyLocal*modelMatrix)*normal;
     `)
     q.fragmentShader=pre+`
       float h2(vec2 v){vec3 d=fract(vec3(v.xyx)*.1031);d+=dot(d,d.zyx+31.7);return fract((d.x+d.y)*d.z);}
       float n2(vec2 v){vec2 i=floor(v),d=fract(v);d=d*d*(3.-2.*d);return mix(mix(h2(i),h2(i+vec2(1,0)),d.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),d.x),d.y);}
       float pool(vec2 p){return 1./(1.+dot(p,p));}
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(nyN);
       vec3 eye=normalize(nyP-(nyLocal*vec4(cameraPosition,1.)).xyz);
       vec3 D=reflect(eye,N);
       vec3 p=nyP-vec3(0.,9.48,0.);
       float x=abs(p.x),z=abs(p.z);
       ${fragment}
       #include <opaque_fragment>
     `)
   }
   return cache[id]=m
 }

 const stone=finish('rotunda',`
   vec2 u=abs(N.y)>.71?p.xz:vec2(abs(N.x)>.71?p.z:p.x,p.y);
   vec2 s=u/vec2(1.24,.578);s.x+=.5*mod(floor(s.y),2.);
   vec2 e=abs(fract(s+.5)-.5);
   float v=.86+n2(u*3.)*.096+n2(u*34.)*.073+.071*h2(floor(s));
   float grout=1.-smoothstep(.0,.011,min(e.x*2.,e.y));
   float hi=max(x,z),lo=min(x,z);
   float beam=pool(vec2(lo*.18,(p.y-15.)*.23));
   float lumen=pool(vec2((hi-14.)*.8,(p.y-5.)*.56));
   vec3 bounced=vec3(.62,.51,.402)*(.87+.24*N.y+.082*N.z);
   bounced+=vec3(.55,.76,1.05)*(.76*beam+.58*smoothstep(7.,22.,p.y));
   bounced+=vec3(.93,.59,.292)*lumen;
   bounced+=vec3(.61,.43,.26)*float(z>15.)*pool(vec2((x-3.9)*.49,(p.y-4.1)*.48));
   float ao=.46+.54*smoothstep(.0,1.9,abs(p.y));
   ao*=.83+.17*smoothstep(.02,.5,abs(lo-6.961));
   outgoingLight*=bounced*(v-.197*grout)*ao*.79;
 `)
 const trim=finish('polished',`
   float n=n2(p.xz*3.+p.y*.92);
   float vein=smoothstep(.46,.5,n)-smoothstep(.5,.53,n);
   float polished=pow(clamp(.24+.8*max(.0,cos(8.*atan(D.x,D.z))),0.,1.),9.);
   float glow=pow(max(.0,D.y),1.7)*(.43+.57*cos(4.*atan(D.x,D.z)));
   vec3 shine=vec3(.44,.58,.81)*max(0.,glow);
   shine+=vec3(.16,.091,.038)*pow(max(0.,cos(16.*atan(D.x,D.z))),14.);
   outgoingLight*=vec3(.68,.52,.365)*(.81+.32*n)+vec3(.18,.28,.46)*smoothstep(5.,24.,p.y);
   outgoingLight+=shine*.46+.027*vein+vec3(.25,.21,.168)*polished*.31;
 `)
 const tile=finish('inlaid',`
   vec2 v=mat2(.7071,-.7071,.7071,.7071)*p.xz;
   float d=length(p.xz),r=max(x,z),t=min(x,z),a=atan(p.x,p.z);
   vec2 cell=v/.752,edge=abs(fract(cell+.5)-.5);
   float n=n2(v*1.7+n2(v*1.1)*.55);
   float vein=smoothstep(.45,.5,n)-smoothstep(.50,.54,n);
   vec3 light=vec3(.61,.508,.397),umber=vec3(.254,.122,.071),jade=vec3(.047,.056,.044);
   vec3 finish=mix(light,light*.83,mod(floor(cell.x)+floor(cell.y),2.));
   float m=max(r,(x+z)*.608);
   if(m>10.2||z>15.){
     vec2 loc=fract(p.xz/1.51)-.5;
     finish=mix(umber,light,smoothstep(.31,.325,length(loc)));
     if(max(abs(loc.x),abs(loc.y))>.459)finish=jade;
   }
   if(abs(m-10.)<.18||abs(m-9.52)<.05)finish=jade;
   if(abs(m-9.76)<.089)finish=umber;
   if(d<3.8){
     float spokes=.5+.5*cos(16.*a);
     if(d<2.99&&d>1.05)finish=mix(umber,light,smoothstep(0.,.022,d-1.46-1.3*spokes));
     if(abs(d-3.04)<.09||abs(d-3.66)<.094||abs(d-1.04)<.083)finish=jade;
     if(d<.98)finish=vec3(.45,.264,.071);
   }
   float shade=1.-.86*pool(vec2((r-11.26)*1.37,(mod(t,3.922)-1.961)*1.37));
   shade*=1.-.54*smoothstep(9.,15.,m);
   shade*=1.-.48*smoothstep(10.78,12.87,(x+z)*.707)*smoothstep(4.,7.,t);
   float v1=.885+.225*n+.097*h2(floor(cell))-.098*vein;
   v1*=.82+.18*smoothstep(.003,.013,min(edge.x,edge.y));
   vec2 ray=(15.*sign(D.xz)-p.xz)/(D.xz+.00001);
   vec3 hit=p+D*min(ray.x,ray.y);
   float lo=min(abs(hit.x),abs(hit.z))+.087*n;
   float glint=pool(vec2(lo*.28,(hit.y-16.)*.338));
   float mullion=.45+.55*smoothstep(.0,.22,abs(mod(lo+1.682,3.364)-1.682));
   float window=1.-smoothstep(5.85,7.65,length(vec2(lo,hit.y-15.2)));
   window*=smoothstep(14.1,15.6,hit.y)*mullion;
   float reflection=pool(vec2((mod(lo,3.922)-1.961)*2.4,(hit.y-4.)*.181));
   outgoingLight=finish*vec3(.68,.61,.519)*shade*v1*(1.-.5*reflection)+vec3(.38,.51,.62)*(glint*.34+window*.41);
 `)
 const glowing=cache.glight ||= new T.MeshBasicMaterial({vertexColors:true})
 glowing.userData.noShadow=true
 const lamp=new T.Color(3.9,2.39,1.16),sun=new T.Color(2.6,3.6,4.1)
 const V=T.Vector3, M=T.Matrix4, A=new V(),B=new V(),C=new V(),up=new V(0,1,0),m4=new M(),q=new T.Quaternion(),e=new T.Euler()
 const cube=new T.BoxGeometry(),pane=new T.PlaneGeometry(),bead=new T.SphereGeometry(1,7,4),cylinders={}
 const paint=new T.Color()
 function add(g,tint,mat,pose){
   if(mat.vertexColors){
     const n=g.attributes.position.count
     let attr=g.attributes.color
     if(!attr)g.setAttribute('color',attr=new T.BufferAttribute(new Float32Array(3*n),3))
     if(tint?.isColor)paint.copy(tint);else paint.setHex(tint)
     for(let j=0;j<n;j++)attr.setXYZ(j,paint.r,paint.g,paint.b)
   }
   k.add(g,mat===outer?tint:mat,pose)
 }
 function pose(x,y,z,w,h,d,ry,rx,rz){
   return m4.compose(A.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),C.set(w,h,d))
 }
 function box(x,y,z,w,h,d,c,m=stone,ry=0,rx=0,rz=0){
   add(cube,c,m,pose(x,y,z,w,h,d,ry,rx,rz))
 }
 function dot(x,y,z,w,h,d,c,m=trim){
   add(bead,c,m,pose(x,y,z,w,h,d,0,0,0))
 }
 function cylinder(n){return cylinders[n] ||= new T.CylinderGeometry(1,1,1,n)}
 function rod(x,y,z,X,Y,Z,r,c,m=trim,n=7){
   const len=B.set(X-x,Y-y,Z-z).length()
   if(len<.0001)return
   add(cylinder(n),c,m,m4.compose(A.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,B.normalize()),C.set(r,len,r)))
 }
 function face(x,y,z,w,h,m,ry=0,rx=0,c=0xffffff){
   add(pane,c,m,pose(x,y,z,w,h,1,ry,rx,0))
 }
 function mesh(p,idx,uv,tint,m=stone){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);add(g,tint,m)
 }
 function arch(x,y,z,w,h,r,d,col,m=stone,n=24,top=0){
   const p=[],idx=[]
   for(let i=0;i<=n;i++){
     const a=i*pi/n,x1=x+w*cos(a),y1=y+h*sin(a)
     p.push(x1,y1,z,top?x1:x+(w+r)*cos(a),top||y+(h+r)*sin(a),z,x1,y1,z-d)
     if(i){
       const j=i*3
       idx.push(j-3,j-2,j,j,j-2,j+1)
       if(d)idx.push(j-3,j,j-1,j,j+2,j-1)
     }
   }
   mesh(p,idx,[],col,m)
 }
 function arcDisk(x,y,z,w,h,c,m,n=20){
   add(new T.CircleGeometry(1,n),c,m,pose(x,y,z,w,h,1,0,0,0))
 }

 function texture(id,w,h,draw,opts={},std=false){
   if(cache[id])return cache[id]
   const t=k.tex(w,h,draw,id==='marble'||id==='walk'),m=std?new T.MeshStandardMaterial({map:t,...opts}):new T.MeshBasicMaterial({map:t,...opts})
   if(!std)m.userData.noShadow=true
   return cache[id]=m
 }
 function lathe(x,y,z,profile,c,m,n=16){
   add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),c,m,pose(x,y,z,1,1,1,0,0,0))
 }
 function text(c,msg,x,y,w,h,color,family='Georgia'){
   c.save();c.font='90px '+family;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
   c.translate(x,y);c.scale(w/(msg.length*81),h/67)
   for(let j=0;j<msg.length;j++)c.fillText(msg[j],81*(j-(msg.length-1)/2),0)
   c.restore()
 }

 const dusk=0x867a6b,silver=0xbcb8b1,umber=0x654634,blue=0x354c64,iron=0x22302f,
  bronzeDark=0x3f4944,green=0x438074,patina=0x5f8d80,plinth=0xbab3a8,ivory=0xe2dac9,
  gild=0xd7ac69,verd=0x2c3f3e
 const glass=near?k.mat(0x435564,.24,.25):blue
 function lettering(msg,x,y,z,w,h,ink='#332921',size=512){
   if(!near)return
   face(x,y,z,w,h,texture('cu'+msg,size,96,c=>{
     text(c,msg,size/2+.94,49,size*.97,61,'#f7efdba6')
     text(c,msg,size/2,47,size*.97,61,ink)
   },{alphaTest:.2},true))
 }
 function column(x,y,z,r,h,inside=false,dress=true){
   const mc=inside?trim:outer,c=inside?gild:chalk,shaft=inside?verd:mist
   if(!near){
     R(x,y,z,x,y+h,z,r,shaft,far?5:10)
     if(!far){X(x,y+h-.32,z,2.97*r,.64,2.39*r,c);X(x,y+.238,z,r*2.41,.48,r*2.41,c)}
     return
   }
   box(x,y+.089,z,2.45*r,.178,2.45*r,c,mc)
   lathe(x,y,z,[[1.19*r,.16],[1.24*r,.205],[1.2*r,.258],[1.03*r,.288],[.98*r,.332],[1.084*r,.401],[r,.464],[r,.515]],
     c,mc,18)
   if(inside||!dress)lathe(x,y,z,[[r,.495],[.937*r,h*.57],[.843*r,h-.663]],shaft,mc,24)
   else{
     // Tapered fluted shafts
     const p=[],idx=[],n=96
     for(let j=0;j<3;j++)for(let i=0;i<=n;i++){
        const a=tau*i/n,rad=r*[1,.953,.843][j]*(i%4===0?1:i%4===2?.955:.964)
        p.push(x+rad*sin(a),y+[.508,h*.46,h-.648][j],z+rad*cos(a))
        const o=j*(n+1)+i
        if(i&&j)idx.push(o-n-2,o-n-1,o,o-n-2,o,o-1)
     }
     mesh(p,idx,[],shaft,outer)
   }
   lathe(x,y+h,z,[[.87*r,-.677],[.982*r,-.626],[.9*r,-.556],[1.08*r,-.486],[1.165*r,-.393],[1.21*r,-.215]],c,mc,18)
   box(x,y+h-.124,z,3.31*r,.247,2.45*r,c,mc)
   for(const s of side){
     const a=x+s*1.216*r,b=y+h-.377
     rod(a,b,z-r*1.068,a,b,z+r*1.068,.453*r,c,mc,14)
     if(dress){
       arcDisk(a,b,z+1.092*r,.386*r,.386*r,inside?bronze:dusk,mc,14)
       let u=a,v=b
       for(let j=1;j<=19;j++){
         const t=j*tau*.083,f=j*.0226*r,px=a+s*f*cos(t),py=b+f*sin(t)
         rod(u,v,z+1.13*r,px,py,z+1.13*r,r*.074,c,mc,5)
         u=px;v=py
       }
     }
   }
 }
 function wallWindow(x,y,z,w,h){
   X(x,y,z+.012,w,h,.066,glass)
   if(!near)return
   for(const s of side){
      X(x+s*(w/2+.085),y,z+.079,.192,h+.33,.197,mist)
      X(x+s*(w/2-.038),y,z+.068,.076,h,.101,bronzeDark)
      X(x,y+s*(h/2+.088),z+.121,w+.54,.177,.31,mist)
   }
   X(x,y,z+.078,.054,h,.063,iron);X(x,y+.084,z+.078,w,.087,.066,iron)
   X(x,y+h*.264,z+.078,w,.048,.066,iron)
   if(rand()<.22)X(x,y-h/2+.363,z+.214,w*.73,.592,.441,0x847f74)
 }
 function rotundaShell(){
   const ap=18.58,wide=2*ap*Math.tan(pi/8),n=far?24:near?72:40
   const cap=[[16.1,29.78],[16.1,30.442],[15.82,30.64]]
   for(let i=0;i<=(near?15:far?5:9);i++){
      const a=(pi/2)*i/(near?15:far?5:9)
      cap.push([Math.max(.001,15.82*cos(a)),30.67+10.42*sin(a)])
   }
   lathe(0,deck,0,cap,0xa59e92,outer,n)
   if(near){
     for(let i=1;i<13;i++){
       const a=i*pi/30,y=deck+30.674+10.42*sin(a),r=15.84*cos(a)
       lathe(0,y,0,[[r+.012,-.032],[r,.032]],dusk,outer,n)
     }
     for(let i=0;i<32;i++)for(let j=0;j<8;j++){
       let a=i*tau/32,t=j*pi/16,b=t+pi/16
       R(15.85*sin(a)*cos(t),deck+30.671+10.42*sin(t),15.85*cos(a)*cos(t),
         15.85*sin(a)*cos(b),deck+30.671+10.42*sin(b),15.85*cos(a)*cos(b),.035,dusk,5)
     }
   }
   for(let i=0;i<8;i++)group(0,deck,0,i*pi/4,()=>{
      X(0,25,ap-.316,wide+.011,11,.654,wallMap)
      if(far)return
      X(0,30.08,ap,wide+.47,.61,.84,plinth)
      X(0,29.554,ap,wide+.31,.472,.636,mist)
      if(near){
        for(let j=-8;j<=8;j++)X(j*.895,29.06,ap+.167,.26,.548,.57,chalk)
        for(const s of side)X(s*(wide/2-.26),25.17,ap+.049,.491,8.96,.331,mist)
      }
      if(i%2)return
      const r=6.556,y=21.612
      add(new T.CircleGeometry(r,near?32:16,0,pi),blue,outer,pose(0,y,ap+.072,1,1,1,0,0,0))
      arch(0,y,ap+.263,r,r,.464,.227,mist,outer,near?32:15)
      for(let j=-6;j<=6;j++){
        const x=j*.973,h=sqrt(r*r-x*x)
        if(near||j%3===0)X(x,y+h/2,ap+.125,j%3?.068:.15,h,.091,iron)
        if(near&&j>0)X(0,y+x,ap+.122,h*2,.096,.094,bronzeDark)
      }
      X(0,y,ap+.256,14.51,.252,.628,base)
   })
   // Cap the flat shoulders around the dome
   const ring=new T.RingGeometry(14.7,ap/cos(pi/8),8,1,pi/8)
   add(ring,plinth,outer,pose(0,deck+30.453,0,1,1,1,0,-pi/2,0))
 }
 function exterior(){
   X(0,deck+1.797,0,34.81,3.636,60.91,wallMap)
   X(0,deck+1.798,0,59.97,3.63,34.26,wallMap)
   const wings=[0,1,2,3].map(i=>function lowExterior(){group(0,deck,0,i*pi/2,()=>{
     X(0,20.864,23.28,34.53,.552,13.53,mist)
     if(i){
       X(0,11.68,29.34,34.48,16.228,1.269,wallMap)
       if(!far){
         for(let j=-5;j<=5;j++)for(const y of [7.055,13.074,18.67])
           wallWindow(2.865*j,y,29.997,1.38,y>17?1.97:3.52)
         for(let j=-5.5;j<=5.5;j++)X(j*2.865,9,30.02,.974,10.797,.657,ivory)
       }
     }else{
       // A recessed wall behind ten Ionic columns
       if(near){
         for(const s of side){
           X(s*9.47,9.12,24.259,15.41,10.92,.61,wallMap)
           for(let j=1;j<=4;j++)for(const y of [6.901,12.16])
             wallWindow(s*j*2.84,y,24.563,1.83,3.961)
           X(15.97*s,9.14,27.108,2.63,10.95,5.685,wallMap)
           X(s*2.064,7.27,24.752,.429,7.36,.536,chalk)
           X(s*1.647,6.48,24.69,.192,5.73,.249,iron)
           X(1.544*s,5.873,23.83,.115,4.37,1.65,bronzeDark)
           X(1.601*s,5.84,23.804,.054,1.03,.096,gild)
         }
         X(0,11.259,24.31,3.85,6.43,.51,iron)
         X(0,9.533,24.563,3.043,2.726,.121,glass)
         X(0,11.16,24.956,5.52,.359,.96,chalk)
         X(0,11.46,24.944,5.09,.227,.921,mist)
         for(let j=-2;j<=2;j++)X(j*.577,9.55,24.631,.068,2.75,.129,iron)
         for(const s of side){
            X(2.88*s,4.99,24.692,.573,.38,.13,umber)
            X(2.88*s,5,24.76,.49,.303,.044,gild)
         }
         lettering('LOW MEMORIAL LIBRARY',0,11.152,25.447,3.91,.256)
       }else X(0,9.209,24.02,34.58,11,.9,base)
       for(let j=-4.5;j<=4.5;j++)column(j*2.84,3.68,29.25,.61,10.67)
       X(0,17.559,27.018,34.46,6.429,5.987,wallMap)
     }
     for(const s of side){
       X(s*17.07,11.805,23.38,.506,16.51,13.069,wallMap)
       if(!far)group(s*17.355,0,23.38,s*pi/2,()=>{
         for(const j of [-1,0,1])for(const y of [6.89,12.44,18.51])wallWindow(j*3.58,y,0,1.23,3.19)
       })
     }
     group(19.065,0,19.065,pi/4,()=>{
        X(0,10.364,0,6.61,20.68,.84,wallMap)
        if(!far)for(const y of [6.89,12.44,18.21])wallWindow(0,y,.45,2.12,3.36)
     })
     if(far)return
     for(const [y,h,d,col] of [[.36,.71,.3,plinth],[3.376,.136,.464,base],[3.573,.19,.592,ivory],
       [14.61,.56,.577,mist],[15.518,1.28,.26,ivory],[16.184,.198,.736,base],[16.679,.422,1.549,ivory],
       [17.048,.146,.84,mist],[20.501,.28,.842,base],[20.81,.39,1.126,ivory]]){
       if(i||y<4||y>14)X(0,y,30.076,34.78,h,d,col)
       if(near)for(const s of side)X(s*17.237,y,23.87,d,h,12.518,col)
     }
     if(near){
       for(let j=-31;j<=31;j++)X(.542*j,16.371,30.465,.188,.327,.553,mist)
       if(!i){
          const crest=texture('charter',1280,192,c=>{
            c.fillStyle='#dbd4c7';c.fillRect(0,0,1280,192)
            const lines=['KING’S COLLEGE FOUNDED IN THE PROVINCE OF NEW YORK','BY ROYAL CHARTER IN THE REIGN OF GEORGE II',
              'PERPETUATED AS COLUMBIA COLLEGE BY THE PEOPLE OF THE STATE OF NEW YORK',
              'WHEN THEY BECAME FREE AND INDEPENDENT  ·  MAINTAINED AND CHERISHED FROM GENERATION TO GENERATION',
              'FOR THE ADVANCEMENT OF THE PUBLIC GOOD AND THE GLORY OF ALMIGHTY GOD']
            lines.forEach((t,j)=>text(c,t,640,29+33*j,[804,634,953,1211,966][j],19,'#847768','Times New Roman'))
          },{},true)
          X(0,18.714,30.16,26.98,3.37,.118,mist)
          face(0,18.686,30.227,26.4,3.101,crest)
          lettering('THE  LIBRARY  OF  COLUMBIA  UNIVERSITY',0,15.534,30.216,19.557,.989,'#3e3026',1024)
          lettering('MDCCLIV',-12.29,15.534,30.216,1.46,.484)
          lettering('MDCCCXCVII',12.292,15.534,30.216,1.93,.484)
          for(const s of side)for(const x of [10.378,14.17]){
            R(s*x,15.56,30.149,s*x,15.56,30.34,.472,dusk,16)
            R(s*x,15.56,30.34,s*x,15.56,30.387,.373,chalk,16)
          }
          for(let j=-4;j<=4;j++)for(let q=0;q<2;q++){
            X(j*2.84,14.329,25.821+q*2.392,2.024,.104,1.409,base)
            X(j*2.84,14.272,25.821+q*2.392,1.623,.064,1.064,dusk)
          }
       }
     }
   })})
   phases(...wings,rotundaShell)
 }
 function drape(x,y,z,rings,c,m=outer,n=42,folds=7){
   const p=[],idx=[]
   rings.forEach(([h,dx,dz,w,d,f],j)=>{
     for(let i=0;i<=n;i++){
       const a=i*tau/n,v=f*(sin(a*folds-h*2)+.55*sin(a*(folds*2)+h*4))
       p.push(x+dx+(w+v)*sin(a),y+h,z+dz+(d+v)*cos(a))
       if(i&&j){const o=j*(n+1)+i;idx.push(o-n-2,o-n-1,o,o-n-2,o,o-1)}
     }
   })
   mesh(p,idx,[],c,m)
 }
 function almaMater(){
   function alloy(name,color,emissive){
     if(!near)return iron
     if(cache[name])return cache[name]
     const m=new T.MeshStandardMaterial({color,emissive,roughness:.37,metalness:.37})
     m.customProgramCacheKey=()=> 'cu-alloy'
     m.onBeforeCompile=q=>{
       q.uniforms.cuLocal={value:inv}
       q.vertexShader='uniform mat4 cuLocal;varying vec3 cuPos;\n'+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         cuPos=(cuLocal*modelMatrix*vec4(position,1.)).xyz;
       `)
       q.fragmentShader='varying vec3 cuPos;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 g=cuPos*vec3(71.,51.,65.);
         float rubbed=.6*sin(g.x+sin(g.y)*1.33)*sin(g.z+g.y*.77)+.4*sin(g.y*.53+g.x*.612)*cos(g.z*.33);
         float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
         outgoingLight+=vec3(.105,.16,.198)*(fres+.31*smoothstep(.51,.86,rubbed));
         outgoingLight*=.91+.16*rubbed;
         #include <opaque_fragment>
       `)
     }
     return cache[name]=m
   }
   const bronze=alloy('bronze',0x585e5b,0x1c2325),shadow=alloy('aged',0x363b38,0x13171a),
     highlight=alloy('edges',0x777c75,0x282d32)
   X(0,.158,0,3.18,.316,3.64,plinth)
   X(0,.747,0,2.36,1.018,2.721,wallMap)
   X(0,1.287,0,2.5,.122,2.844,mist)
   X(0,1.429,0,2.117,.187,2.538,bronze)
   lettering('ALMA MATER',0,.803,1.372,1.541,.291,'#272622')
   if(!near){
     X(0,2.231,0,1.572,1.473,1.48,bronze);L(0,3.274,0,.49,.553,.29,bronze)
     for(const s of side)R(0,3.206,0,s*1.21,3.68,.25,.181,bronze)
     L(0,3.861,0,.204,.276,.231,bronze)
     return
   }
   group(0,1.52,0,0,()=>{
      X(0,.102,.966,.79,.204,.381,shadow)
      X(0,.446,-.23,1.682,.915,1.091,shadow)
      X(0,1.151,-.695,1.736,1.068,.133,bronze)
      X(0,1.622,-.704,1.829,.143,.212,highlight)
      X(0,.477,-.705,1.851,.175,.289,bronze)
      X(0,1.03,-.781,1.47,.827,.039,shadow)
      for(let j=-5;j<=5;j++)X(j*.131,1.03,-.821,.042,.728,.041,bronze)
      for(const s of side){
        X(s*.818,.593,-.708,.202,1.044,.208,bronze)
        X(s*.825,.868,-.201,.188,.279,1.078,bronze)
        X(s*.826,.731,-.201,.209,.085,1.086,highlight)
        X(s*.837,.279,-.71,.245,.335,.264,bronze)
      }
      drape(0,0,0,[[.01,0,.24,.87,.722,.065],[.215,0,.204,.828,.737,.051],
        [.786,0,.125,.679,.674,.045],[1.085,0,.047,.644,.636,.053],
        [1.26,0,-.062,.565,.508,.054],[1.385,0,-.14,.399,.363,.041],
        [1.566,0,-.2,.422,.31,.019],[1.78,0,-.16,.505,.291,.018],
        [1.879,0,-.225,.462,.235,.018],[1.934,0,-.195,.119,.147,.009]],bronze,outer,60,10)
      R(0,1.815,-.156,0,2.108,-.132,.123,bronze,12)
      L(0,2.182,-.143,.194,.236,.196,shadow)
      L(0,2.137,-.066,.152,.21,.136,bronze)
      L(0,2.039,.034,.102,.079,.061,bronze)
      L(0,2.137,.068,.026,.069,.039,highlight)
      L(0,2.093,.078,.047,.012,.021,shadow)
      L(0,2.079,.077,.044,.008,.023,highlight)
      for(let j=0;j<5;j++){
        const h=1.811+j*.024
        R(-.237,h,-.011,0,h-.045,.137,.014,highlight,8)
        R(.237,h,-.011,0,h-.045,.137,.014,highlight,8)
      }
      for(const s of side){
         const x=s*.82
         // Sphinx-like supports, paired torches and claw feet
         X(x,.449,.421,.207,.682,.238,bronze)
         L(x,.228,.437,.134,.211,.134,shadow)
         for(let i=-1;i<=1;i++)L(x+i*.073,.083,.568,.048,.076,.117,highlight)
         lathe(x,.771,.433,[[.159,0],[.183,.111],[.093,.132],[.11,.227],[.17,.302],[.099,.327],[.111,.39],[.074,.471],[.007,.548]],bronze,outer,14)
         X(x,1.143,-.142,.189,.098,1.413,bronze)
         X(x,1.196,-.709,.232,.976,.149,bronze)
         // Two shins, folds cascading over the knees and the open volume
         const q=s>0?.182:0
         drape(0,0,0,[[.032,.18*s,.978-q,.179,.192,.013],[.176,.16*s,.863-q,.146,.209,.014],
           [.28,.193*s,.739-q,.183,.212,.029],[.653,.17*s,.699-q,.171,.206,.016],
           [1.084,.165*s,.673,.194,.185,.019],[1.236,.18*s,.545,.238,.206,.011],
           [1.276,.177*s,.453,.087,.161,.004]],bronze,outer,38)
         L(.179*s,.114,1.03-q,.111,.057,.17,highlight)
         X(.224*s,1.308,.417,.453,.118,.506,bronze,0,-.176,-s*.066)
         R(0,1.26,.654,s*.163,1.299,.654,.024,highlight,8)
         R(s*.163,1.299,.654,s*.436,1.28,.654,.024,highlight,8)
         X(.23*s,1.25,.417,.484,.027,.549,shadow,0,-.096,-s*.048)
         for(const p of [.025,.065,.091])X(.23*s,1.259+p,.684,.461,.007,.007,highlight,0,0,-s*.05)
         drape(.559*s,0,-.17,[[1.324,.082*s,-.036,.128,.151,.013],[1.429,.039*s,.017,.244,.202,.021],
           [1.663,.046*s,.043,.272,.242,.024],[1.821,0,0,.222,.263,.016],[1.907,-.048*s,0,.099,.18,.013],
           [1.922,-.065*s,0,.011,.052,.001]],bronze,outer,32)
         const wx=s>0?1.168:-.963,wy=s>0?2.082:2.185
         R(.683*s,1.706,-.107,s*.862,1.69,.096,.119,bronze,13)
         const qArm=new T.Quaternion(),U=B.set(wx-.862*s,wy-1.69,.303-.096),len=U.length()
         add(new T.CylinderGeometry(.054,.096,len,14),0,bronze,
           m4.compose(A.set((.862*s+wx)/2,(wy+1.69)/2,.1995),qArm.setFromUnitVectors(up,U.normalize()),C.set(1,1,1)))
         L(.862*s,1.69,.097,.119,.124,.124,bronze)
         L(wx,wy,.303,.092,.079,.065,highlight)
         L(wx,wy+.024,.325,.068,.072,.049,bronze)
         for(let i=0;i<4;i++)R(wx+(s<0?i*.032:.034),wy+i*.012,.31,wx+(s<0?.065+i*.023:.147),wy+.055+i*.018,.359,.014,bronze,7)
         L(s*.061,2.167,.068,.043,.012,.011,shadow)
         R(s*.011,2.194,.075,s*.117,2.196,.043,.013,highlight,6)
         R(s*.039,2.139,.064,s*.096,2.155,.041,.019,highlight,8)
         R(0,2.347,-.039,s*.168,2.232,.023,.038,highlight,9)
         R(s*.038,2.346,-.051,s*.196,2.218,.009,.029,bronze,9)
         for(let j=0;j<6;j++){
           const u=s*(.131+.056*sin(j*.61))
           L(u,2.166+j*.054,-.161+.021*j,.043,.074,.079,bronze)
           R(u,2.285+j*.039,-.069,u+s*.061,2.342+j*.042,-.115,.019,highlight,6)
         }
         R(s*.179,2.219,.027,0,2.372,-.04,.028,bronze,10)
      }
      R(-.76,1.193,.451,-1.058,2.664,.301,.024,highlight,9)
      L(-1.057,2.673,.301,.057,.09,.056,bronze)
      L(-1.074,2.756,.304,.022,.029,.021,highlight)
      // Tiny owl peeping from a fold
      L(-.459,.595,.724,.073,.127,.083,shadow)
      for(const s of side)L(-.459+s*.03,.646,.791,.017,.023,.018,highlight)
   })
 }
 function lampset(x,y,z,big=false){
   const h=big?3.21:3.54,t=big?green:iron
   if(big&&near){
     lathe(x,y,z,[[.425,0],[.426,.149],[.316,.19],[.292,.316],[.34,.421],[.29,.85],[.25,1.46],[.332,1.814],[.41,1.914],[.31,2.068],[.29,2.449],[.481,2.522],[.485,2.72],[.29,2.811],[.167,2.872]],t,outer,16)
     for(let i=0;i<8;i++){
       const a=i*pi/4,u=.366*sin(a),v=.366*cos(a)
       R(x+u,y+.174,z+v,x+u*.68,y+1.884,z+v*.68,.036,patina,6)
       L(x+u,y+2.169,z+v,.092,.136,.092,patina)
       L(x+u,y+2.9,z+v,.139,.159,.139,ivory)
     }
   }else{
     R(x,y,z,x,y+h-.29,z,.063,t,6)
     if(near){
       R(x,y,z,x,y+.791,z,.128,t,8)
       R(x,y+h-.38,z,x,y+h-.184,z,.164,t,8)
     }
   }
   if(near)L(x,y+h,z,.204,.243,.204,chalk)
   else X(x,y+h,z,.439,.416,.416,chalk)
 }
 function fountain(x){
   group(x,plaza,70.92,0,()=>{
     const basin=0xb98755,rim=0xd4aa75,lime=0x8c5c33,lip=0xc7904d
     const n=near?40:18
     // Pale circular walk, rust-coloured lip and the turned sandstone bowl.
     R(0,-.029,0,0,.071,0,4.023,0xd1bfaa,n)
     R(0,.069,0,0,.093,0,3.546,mist,n)
     R(0,.08,0,0,.148,0,3.157,base,n)
     lathe(0,.083,0,[[3.11,0],[3.11,.091],[2.989,.163],[3.023,.329],[3.112,.382],[3.118,.455],[3.071,.517],[2.891,.537],[2.814,.475],[2.817,.341]],basin,outer,n)
     lathe(0,.481,0,[[3.122,0],[3.119,.081],[3.056,.137],[2.91,.145],[2.816,.087],[2.788,.018]],rim,outer,n)
     lathe(0,.394,0,[[.662,0],[.691,.168],[.636,.256],[.578,.261],[.506,.34],[.469,.907],[.582,.98],[.583,1.097],
       [.914,1.231],[1.441,1.372],[1.652,1.492],[1.688,1.623],[1.671,1.687],[1.574,1.757],[.452,1.731],[.348,1.891],
       [.329,2.024],[.408,2.116],[.384,2.222],[.302,2.303],[.013,2.373]],lip,outer,n)
     L(0,2.537,0,.359,.284,.359,lime)
     R(0,2.787,0,0,2.884,0,.071,patina,10)
     R(0,2.867,0,0,2.891,0,.128,patina,10)
     if(!near){
       R(0,.406,0,0,.453,0,2.843,0x648a8d,20)
       return
     }
     for(let j=0;j<26;j++){
       const a=j*tau/26,u=sin(a),v=cos(a)
       L(1.553*u,1.913,1.553*v,.061,.094,.057,rim)
       L(.326*u,2.645,.326*v,.042,.112,.049,basin)
     }
     if(!cache.pool){
       const mat=new T.MeshBasicMaterial()
       mat.userData.noShadow=true
       mat.customProgramCacheKey=()=> 'cu-fountain-pool'
       mat.onBeforeCompile=s=>{
         s.uniforms.ct={value:0};if(k.time)s.uniforms.ct=k.time
         s.vertexShader='varying vec2 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=(uv-.5)*5.689;')
         s.fragmentShader='uniform float ct; varying vec2 cp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
           float d=length(cp),a=atan(cp.y,cp.x);
           float wave=sin(39.*d-6.34*ct+cos(a*7.)*.46)+.69*sin(16.*cp.y+ct*4.25)+.37*cos(23.*cp.x+ct*3.8);
           float ripple=sin(wave*3.91+cp.y*7.);
           float shade=smoothstep(.389,.955,d)*(1.-smoothstep(2.17,2.811,d));
           float foam=1.-smoothstep(.017,.211,abs(d-1.847+.041*wave));
           vec3 pool=mix(vec3(.088,.119,.094),vec3(.281,.464,.504),shade*(.563+.159*wave));
           outgoingLight=pool+vec3(.338,.417,.437)*foam*(.511+.423*ripple)+.402*pow(abs(ripple),49.)*shade;
           #include <opaque_fragment>
         `)
       }
       cache.pool=mat
       const cascade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})
       cascade.forceSinglePass=true;cascade.userData.noShadow=true
       cascade.customProgramCacheKey=()=> 'cu-fountain-flow'
       cascade.onBeforeCompile=s=>{
         s.uniforms.ct=k.time||{value:0}
         s.vertexShader='varying vec2 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=uv;')
         s.fragmentShader='uniform float ct; varying vec2 cp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
           float t=cp.y,edge=abs(fract(cp.x)*2.-1.),seed=floor(cp.x);
           float bead=sin((t-ct*.727)*27.37+seed*3.474);
           float mist=.571+.256*cos((t-ct*.911)*52.24+seed*47.4)+.166*bead;
           outgoingLight=mix(vec3(.38,.51,.59),vec3(.97,1.03,1.059),mist);
           diffuseColor.a=(1.-smoothstep(.23,1.,edge))*mist*(.488+.192*bead);
           #include <opaque_fragment>
         `)
       }
       cache.cascade=cascade
     }
     add(new T.CircleGeometry(2.845,n),white,cache.pool,pose(0,.451,0,1,1,1,0,-pi/2,0))
     const P=[],I=[],U=[]
     function jet(a,r,R,y,Y,H,w,j){
       const s=sin(a),c=cos(a)
       for(let i=0;i<=9;i++){
         const t=i/9,u=r+(R-r)*t,h=y+(Y-y)*t+4*t*(1-t)*H
         for(let q of [-1,1]){
           const d=w*q*(.62+t*.674),o=P.length/3
           P.push(s*u+c*d,h,c*u-s*d);U.push(j+(q>0?.99:.01),t)
           if(i&&q>0)I.push(o-3,o-2,o,o-3,o,o-1)
         }
       }
     }
     for(let j=0;j<51;j++){
       const a=j*tau/51
       jet(a,1.621,1.821+rand()*.17,2.139,.461,.408,.016+rand()*.016,j)
       if(j%4===0)jet(a,.053,.718+.406*rand(),2.871,2.143,.521+.287*rand(),.021,74+j)
     }
     mesh(P,I,U,white,cache.cascade)
   })
 }
 function campus(){
   if(far)return
   const turf=near?texture('turf',256,256,(c,w,h)=>{
     const r=k.rng(3422),img=c.createImageData(w,h),d=img.data
     for(let i=0;i<d.length;i+=4){
       const a=r()*51-24,z=i/4
       const light=5*Math.sin(Math.floor(z/w)*tau/128)+4*Math.cos(z*tau/32)
       d[i]=103+a+light;d[i+1]=128+a+light;d[i+2]=51+a*.719;d[i+3]=255
     }
     c.putImageData(img,0,0)
   },{},true):0x576d37
   if(near){
     turf.map.wrapS=turf.map.wrapT=T.RepeatWrapping
     turf.map.repeat.set(.239,.239)
   }
   const brick=fillMap('walk',2381,32,(c,w,h,r)=>{
     for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
       const x=(i+.5*(j%2))*32,y=j*16,t=112+r()*46
       c.fillStyle='rgb('+t+','+t*.582+','+t*.472+')';c.fillRect(x,y,32,16)
       c.fillStyle='#54342296';c.fillRect(x,y,.9,16);c.fillRect(x,y,32,.93)
       c.fillStyle='#cec6a75f';c.fillRect(x+1,y+1,31,.76)
     }
   })
   brick.map.wrapS=brick.map.wrapT=T.RepeatWrapping
   brick.map.repeat.set(.248,.248)
   function layer(lo,hi,rows,mat,dy=0,tint=0xffffff){
     // One shared triangulation at the surface boundaries. Finer strips
     // are restricted to the two returns where the cross grade changes.
     const nodes=[lo],p=[],idx=[],uv=[]
     for(let x=-118;x<120;x+=2)if(x>lo&&x<hi&&(Math.abs(x)>=50||rows[0]<-30))nodes.push(x)
     nodes.push(hi)
     for(let j=0;j<rows.length;j++)for(let i=0;i<nodes.length;i++){
       const x=nodes[i],z=rows[j],o=j*nodes.length+i,n=nodes.length
       p.push(x,grade(x,z)+dy,z);uv.push(x,z)
       if(i&&j)idx.push(o-n-1,o-1,o,o-n-1,o,o-n)
     }
     mesh(p,idx,uv,tint,mat)
   }
   function terrace(){
   const upper=[-58,-55,-52,-48,-44,-40,-34,-28,-22,-16,-10,-4,0,6,12,18,26,32,38,44,48.291,50.963,54.22,60.556,64,67.72,71.59,75,80.55,87.45]
   layer(-120,120,upper,near?wallMap:outer,-.014,0xb3b2a8)
   layer(-120,120,[87.45,91,93,96,98,101,104,107,109,112,115,118,120],brick)
   layer(-120,120,[101.32,104,107,108.66],near?wallMap:outer,.012,0xc9c7c4)
   for(const s of side){
     for(const z of [100.96,109.02])layer(-120,120,[z-.21,z+.21],near?wallMap:outer,.014,0xe9e3cf)
     for(const z of [97.86,112.12]){
       const a=s<0?-118:13,b=s<0?-13:118
       layer(a,b,[z-2.842,z,z+2.842],near?turf:outer,.054,0x526b38)
       for(const v of [-2.943,2.943])layer(a,b,[z+v-.102,z+v+.102],near?wallMap:outer,.049,0xb8ada3)
     }
     X(24*s,.043,92.99,38,.058,3.87,turf)
     if(!window.ColumbiaNorth)X(33.68*s,deck,16.07,4.695,.076,59.14,turf)
     X(26.871*s,deck,38.69,16.364,.084,14.83,turf)
     X(26.871*s,deck+.015,38.61,16.76,.043,.46,mist)
   }
   X(0,deck-.025,45.771,95.993,.066,4.955,brick)
   X(0,deck+.012,45.771,26.036,.041,4.981,wallMap)
   X(26.84,deck+.038,32.95,24.754,.04,4.164,brick)
   X(37.634,deck+.026,40.448,3.101,.04,11.001,brick)
   }
   function plazaSquares(){
   X(0,plaza-.041,70.557,99.32,.105,19.984,brick)
   // The Low Plaza key is two rows of five separate squares. Gaps in
   // the pale bands are left as brick, with no coplanar overlaps.
   const band=(x,z,w,d)=>X(x,plaza+.018,z,w,.024,d,wallMap)
   for(let i=-2;i<=2;i++){
     const x=i*9.109
     band(x-4.552,70.548,1.305,19.93)
     if(i===2)band(x+4.552,70.548,1.305,19.93)
     for(const z of [65.517,75.601]){
       for(const s of side){
         band(x+s*2.605,z,1.587,6.891)
         band(x,z+s*2.653,3.603,1.585)
       }
     }
     for(const z of [61.092,70.552,80.011])band(x,z,7.774,z===70.552?1.421:.946)
   }
   for(const s of side){
     X(s*34.868,deck+.036,53.813,26.914,.064,9.356,turf)
     X(s*35.038,deck+.052,49.016,27.583,.049,.237,chalk)
     for(const [u,v] of [[60.947,69.614],[72.11,80.143]]){
       const t=(u+v)*.5,d=v-u
       X(s*41.031,plaza+.024,t,15.76,.067,d,turf)
       X(s*29.326,plaza+.024,t,5.199,.067,d,turf)
       X(s*32.55,plaza+.02,t,1.2,.053,d,wallMap)
       for(let j=0;j<12;j++){
         const a=u+(j+.5)*d/12,h=Math.max(23.521,22.88+sqrt(Math.max(0,4.021**2-(a-70.92)**2)))
         const width=26.708-h
         if(width>0)X(s*(26.715-width*.5),plaza+.024,a,width,.067,d/12-.002,turf)
       }
     }
     band(s*36.33,70.804,25.142,1.371)
     X(s*33.661,plaza+.492,61.655,3.219,.157,.624,chalk)
     for(const q of side)X((33.661+q*1.081)*s,plaza+.238,61.655,.324,.441,.418,mist)
     if(near){
       for(const z of [61.134,69.621,72.16,79.939]){
         const start=Math.abs(z-70.9)>5?24.20:27.35
         for(const end of [31.77,48.91]){
           const a=end<32?start:33.26,N=Math.round((end-a)/2.21)
           for(let i=0;i<=N;i++){
             const x=s*(a+(end-a)*i/N)
             R(x,plaza+.063,z,x,plaza+.473,z,.018,iron,5)
           }
           R(s*a,plaza+.457,z,s*end,plaza+.457,z,.009,iron,4)
         }
       }
     }
   }
   }
   function flight(w,front,back,low,high,n){
     const d=(front-back)/n,dy=(high-low)/n
     for(let j=0;j<n;j++){
       const y=low+dy*(j+1),z=front-d*(j+.5)
       X(0,y-dy*.56,z,w,dy*1.12,d+.002,wallMap)
       if(near){
         X(0,y-.026,z+d*.5,w,.052,.049,mist)
         for(let i=-3;i<=3;i++)
           X((i+(j%2)*.5)*w/7.7,y+.0013,z,.009,.003,d,dusk)
       }
     }
   }
   function rises(){
   flight(99.51,87.45,80.55,.03,plaza,11)
   flight(41.72,60.556,54.22,plaza,landing,16)
   X(0,landing-.089,52.5915,41.716,.181,3.261,wallMap)
   flight(41.72,50.963,48.291,landing,deck,8)
   flight(26.49,41.6,30.8,deck,entry,24)
   X(0,entry-.123,27.509,26.463,.25,6.591,wallMap)
   }
   function sculpture(){group(-.179,landing,52.472,0,almaMater)}
   function upperCourt(s){
     X(s*50.342,plaza*.5,83.977,1.134,plaza,6.951,wallMap)
     X(s*35.313,plaza+1.782,54.278,28.93,3.61,11.941,wallMap)
     X(s*35.311,deck+.152,60.084,29.024,.329,1.272,plinth)
     X(s*35.311,deck+1.191,60.082,29.146,.182,1.36,mist)
     X(s*35.311,deck+.738,60.083,29.014,.891,1.091,wallMap)
     X(s*35.311,deck-.366,60.282,29.153,.259,.541,base)
     X(s*35.311,plaza+.256,60.282,29.158,.555,.556,base)
     for(let i=0;i<=5;i++){
       const x=s*(21.436+5.54*i)
       X(x,deck+.523,60.071,1.212,1.62,1.327,wallMap)
       X(x,deck+1.36,60.071,1.325,.18,1.454,chalk)
     }
     if(near){
       for(const x of [21.47,49.07]){
         R(s*x,deck+1.399,60.071,s*x,deck+1.729,60.071,.469,mist,14)
         L(s*x,deck+2.018,60.071,.513,.471,.511,chalk)
       }
       for(const [a,b] of [[48.291,50.963],[50.963,54.22],[54.22,60.556]]){
         const p=grade(20.16,a),q=grade(20.16,b)
         X(s*20.862,(p+q)*.5+.148,(a+b)*.5,.442,.324,Math.hypot(b-a,p-q),mist,0,Math.atan2(p-q,b-a))
       }
     }
     X(14.293*s,deck+2.331,36.23,2.279,4.703,11.479,wallMap)
     X(14.296*s,deck+4.745,36.254,2.417,.248,11.725,ivory)
     X(14.296*s,deck+4.38,36.251,2.391,.124,11.614,base)
     X(14.296*s,deck+.305,36.329,2.542,.619,11.606,plinth)
     lampset(14.33*s,deck+4.87,40.91,true)
     if(near){
       X(41.53*s,deck+.491,45.81,2.563,1.013,2.61,wallMap)
       R(41.53*s,deck+1,45.81,41.53*s,deck+19.441,45.81,.068,ivory,10)
       L(41.53*s,deck+19.49,45.81,.126,.126,.126,gold)
       const flag=texture(s<0?'usa':'collegeFlag',256,144,c=>{
         if(s<0){
           for(let j=0;j<13;j++){c.fillStyle=j%2?'#e9e8e2':'#a42628';c.fillRect(0,j*11.1,256,12)}
           c.fillStyle='#263c6b';c.fillRect(0,0,112,78)
           c.fillStyle='#fff';for(let j=0;j<9;j++)for(let t=0;t<(j%2?5:6);t++)c.fillRect(6+18*t+9*(j%2),5+j*8,3,3)
         }else{
           c.fillStyle='#88b4de';c.fillRect(0,0,256,144)
           text(c,'♛',128,69,112,84,'white','Segoe UI Symbol')
           text(c,'COLUMBIA',128,128,142,14,'white')
         }
       },{side:T.DoubleSide},true)
       const qs=[],us=[],js=[]
       for(let i=0;i<=18;i++)for(let n=0;n<2;n++){
         qs.push(41.53*s+i*.202,deck+19.32-n*2.1-i*.042,45.81+.181*sin(i*.814)); us.push(i/18,1-n)
         const o=i*2+n;if(i&&n)js.push(o-3,o-2,o,o-3,o,o-1)
       }
       mesh(qs,js,us,white,flag)
     }
   }
   phases(terrace,plazaSquares,rises,sculpture,
     ...side.map(s=>function jets(){fountain(s*22.88)}),
     ...side.map(s=>function flags(){upperCourt(s)}),
     function lanterns(){if(near)for(const [x,z] of lamps)lampset(x,grade(x,z)+.018,z)})
 }
 // College Walk's twin portals. Both leaves are swung completely
 // behind the standards so the centre walk remains open end to end.
 function gates(s){
   if(far)return
   const x=s*118.145,z=105.08
   group(x,grade(x,z),z,-s*pi/2,()=>{
     const ground=u=>grade(x,z+s*u)-grade(x,z)
     for(const v of side){
       const y=ground(v*4.38)
       const shaft=(p,h,width)=>{
         const low=ground(p)
         X(p,low+.46,0,width+.28,.96,width+.23,base)
         X(p,low+1.031,0,width+.338,.183,width+.311,wallMap)
         X(p,low+h*.5+.438,0,width,h-.883,width,wallMap)
         X(p,low+h-.122,0,width+.27,.217,width+.268,chalk)
         X(p,low+h-.451,0,width+.123,.141,width+.127,base)
         if(near){
           X(p,low+.27,0,width+.327,.103,width+.299,wallMap)
           X(p,low+h+.036,0,width+.152,.111,width+.15,mist)
           lathe(p,low+h+.074,0,[[.298,0],[.292,.134],[.209,.182],[.173,.296],[.256,.428],[.202,.509]],iron,outer,14)
           L(p,low+h+.774,0,.253,.381,.254,0xf9e0ab)
           R(p,low+h+1.113,0,p,low+h+1.24,0,.157,patina,9)
           L(p,low+h+1.261,0,.074,.104,.072,gold)
         }
       }
       shaft(4.38*v,4.388,.854)
       shaft(8.128*v,3.775,.751)
       shaft(14.681*v,2.846,.721)
       const a=ground(v*8.128),u=ground(v*14.681),tilt=Math.atan2((u-a)*v,6.553)
       X(11.419*v,(a+u)*.5+.299,0,6.395,.63,.507,base,0,0,tilt)
       X(11.419*v,(a+u)*.5+.661,0,6.395,.142,.628,wallMap,0,0,tilt)
       for(const h of [.883,2.421,2.738])X(11.416*v,(a+u)*.5+h,0,6.319,.07,.099,iron,0,0,tilt)
       for(let i=0;i<34;i++){
         const p=v*(8.571+i*.169),q=ground(p)
         X(p,q+1.816,0,.039,2.184,.039,iron)
         if(near&&i%2===0)L(p,q+2.936,0,.042,.112,.043,iron)
       }
       X(v*6.229,y+3.381,0,3.032,.122,.182,iron)
       for(let i=0;i<17;i++){
         const p=v*(4.857+i*.171)
         X(p,y+3.818,0,.036,.793,.047,iron)
       }
       X(v*6.229,y+4.175,0,3.024,.093,.142,iron)
       group(v*4.173,y,.401,0,()=>{
          const top=t=>3.785+1.032*t*t*(3-2*t)
          const n=near?24:15
          for(let i=0;i<=n;i++){
            const t=i/n,w=4.029*t,h=top(t)
            X(0,h*.5+.159,w,.044,h-.123,.044,iron)
            if(near&&i%2===0)L(0,h+.107,w,.061,.159,.061,iron)
            if(!i)continue
            for(const dh of [0,-.411])R(0,top((i-1)/n)+dh,4.029*(i-1)/n,0,h+dh,w,.039,iron,5)
          }
          for(const h of [.284,.638,1.219])X(0,h,2.012,.105,.075,4.098,iron)
          for(const w of [0,2.021,4.029]){
             const h=top(w/4.029)
             X(0,h*.5+.11,w,.122,h+.042,.121,iron)
             if(near)for(const v of [.582,1.314,h-.451])X(0,v,w,.176,.07,.164,0x886137)
          }
          if(near)for(let i=0;i<8;i++){
            const u=.252+i*.5
            const t=new T.TorusGeometry(.142,.019,4,11)
            add(t,iron,outer,pose(0,.461,u,1,1,1,pi/2,0,0))
          }
       })
     }
   })
 }
 function seatedStudents(){
   if(!near||!k.parent?.userData)return
   const m=k.frame().elements,a=Math.atan2(m[8],m[10])
   const list=k.parent.userData.diners??=[]
   function place(x,z,y,h,yaw,role,pair){
     list.push([m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,a+yaw,m[13]+y-h,h,false,pair?.186:0,pair,role])
   }
   // The feet span two risers. Keep both main walking lines free.
   for(const [x,i,pair] of [[-18.68,12,1],[-13.11,6,1],[-10.28,3,0],[-7.972,11,1],[-2.27,8,0],
      [2.91,4,1],[8.33,6,0],[12.247,13,1],[13.77,4,1],[18.497,8,0]]){
     const h=(landing-plaza)/16,y=plaza+h*(i+1),z=60.556-.396*(i+.425)
     place(x,z,y,h*2.29,.094,pair?null:'reader',!!pair)
     if(pair)place(x+.76,z,y,h*2.29,-.132,null,true)
   }
   for(let s of side)for(let i=0;i<2;i++){
     place(s*(33.37+i*.715),61.732,plaza+.572,.508,i?-.172:.089,null,true)
   }
 }
 function planting(){
   if(far)return
   const rows=[],r=k.rng(1910)
   for(const [x,z] of trees){
     const a=Math.abs(x),s=z>96?1:a<37?.72:.91
     const h=(11.85+r()*4.3)*s,radius=(4.33+1.41*r())*s
     rows.push([x,grade(x,z)+.032,z,h,radius,.36*s+r()*.294,z>96?1:r()<.64?6:2,r()*tau])
   }
   if(k.world?.motion?.t?.planted)k.world.motion.t.planted(rows,{name:'College Walk',far:!near})
 }
 function chapel(){
   if(!window.ColumbiaNorth)return
   const brick=near?k.finish('redbrick'):0x8d5243,tile=0x748370
   const cx=86.329,cz=-.394
   group(cx,deck,cz,-pi/2,()=>{
     // BIN 1084464. The apse faces Amsterdam and the porch faces
     // the little cross-campus walk opposite Earl Hall.
     function crossing(){
       X(0,5.233,-.127,16.151,15.541,33.815,brick)
       X(0,4.977,-.01,24.943,15.805,11.787,brick)
       X(0,-.819,-.114,16.38,2.63,34.06,plinth)
       X(0,-.731,-.037,25.12,2.598,11.973,plinth)
       R(0,-3.9,-16.538,0,11.23,-16.538,6.133,brick,far?12:28)
       lathe(0,0,-16.538,[[6.277,10.81],[6.441,11.042],[6.442,11.211],[.003,14.146]],tile,outer,far?12:28)
       R(0,12.39,0,0,23.253,0,7.725,brick,far?14:36)
       lathe(0,0,0,[[7.755,22.988],[8.011,23.174],[8.213,23.528],[8.213,23.712],[7.773,24.026],
         [6.611,24.961],[4.999,25.818],[2.994,26.544],[1.319,26.967],[.01,27.096]],tile,outer,far?14:36)
       R(0,26.712,0,0,28.947,0,.923,ivory,12)
       lathe(0,0,0,[[1.078,28.865],[1.137,29.086],[.835,29.321],[.322,29.792],[.017,29.864]],0xaa865f,outer,12)
       R(0,29.77,0,0,30.877,0,.059,green,6)
       R(-.27,30.566,0,.27,30.566,0,.07,green,6)
       for(let i=0;i<4;i++)group(0,0,0,i*pi/2,()=>{
         const w=i%2?5.898:7.871,d=i%2?12.593:16.87
         for(let s of side)X(s*w*.5,14.602,d*.5,Math.hypot(w,3.594)+.472,.27,d+.092,tile,0,0,-s*Math.atan(3.594/w))
       })
       if(far)return
       // Glazed ceramic courses catch the light on the shallow cap.
       if(near){
         const cap=[[7.773,24.026],[6.611,24.961],[4.999,25.818],[2.994,26.544],[1.319,26.967]]
         for(let j=1;j<cap.length;j++){
           const [r,h]=cap[j-1],[R,H]=cap[j]
           for(let i=0;i<4;i++){
             const a=r+(R-r)*i*.25,b=h+(H-h)*i*.25
             lathe(0,0,0,[[a-.017,b-.018],[a+.029,b+.013],[a-.12,b+.042]],i%2?0x536955:0x6b8064,outer,36)
           }
         }
       }
       for(let [r,y,h,c] of [[7.898,17.111,.327,ivory],[7.959,17.403,.085,plinth],[8.171,23.334,.173,ivory]])
         R(0,y,0,0,y+h,0,r,c,36)
       for(let i=0;i<16;i++)group(0,0,0,i*pi/8,()=>{
         const z=7.781
         X(0,20.241,z,1.311,2.637,.086,blue)
         arcDisk(0,21.529,z+.047,.658,.653,blue,outer,10)
         if(near){
           arch(0,21.526,z+.224,.662,.672,.192,.263,base,outer,10)
           X(0,20.481,z+.132,.073,3.114,.056,bronzeDark)
           X(0,21.028,z+.136,1.312,.061,.072,bronzeDark)
           for(const s of side)X(.758*s,20.249,z+.124,.165,2.628,.157,dusk)
           X(1.384,20.212,z+.011,.342,5.156,.239,0x995441)
           X(1.384,22.857,z+.126,.515,.301,.551,plinth)
           X(1.384,17.822,z+.129,.513,.293,.551,plinth)
           if(i%2===0){
             X(0,27.98,.928,.341,1.286,.059,blue)
             arcDisk(0,28.587,.972,.169,.169,blue,outer,7)
           }
         }
       })
     }
     function windows(x,y,z,w=1.3){
       const r=w*.5
       X(x,y,z,w,5.698,.207,glass)
       arcDisk(x,y+2.834,z+.122,r,r,blue,outer,14)
       arch(x,y+2.828,z+.268,r,r,.196,.181,mist,outer,14)
       for(let s of side)X(x+s*(r+.089),y,z+.181,.195,5.754,.178,ivory)
       X(x,y+.278,z+.164,.082,6.17,.066,bronzeDark)
       for(let i=-2;i<=2;i++)X(x,y+i*1.371,z+.182,w+.05,.067,.1,bronzeDark)
       X(x,y-3.015,z+.21,w+.682,.226,.435,mist)
     }
     function walls(){
       if(far)return
       for(let i=0;i<4;i++)group(0,0,0,i*pi/2,()=>{
         const w=i%2?5.788:7.804,z=i===0?16.803:i===2?17.103:12.492
         X(0,12.799,z,w*2,.322,.663,ivory)
         for(const s of side){
           X(s*w*.5,14.653,z,Math.hypot(w,3.542)+.507,.342,.809,mist,0,0,-s*Math.atan(3.542/w))
           X(s*(w-.113),11.021,z,.294,3.573,.594,mist)
         }
         mesh([-w,12.83,z+.142,w,12.83,z+.142,0,16.419,z+.142],[0,1,2],[],0x93513f,outer)
         arcDisk(0,13.984,z+.311,1.912,1.912,dusk,outer,24)
         arcDisk(0,13.984,z+.348,1.731,1.731,chalk,outer,24)
         arcDisk(0,13.984,z+.386,1.542,1.542,i?blue:0xe0d4c1,outer,24)
         R(0,16.274,z,0,17.239,z,.089,ivory,6)
         R(-.32,16.91,z,.32,16.91,z,.091,ivory,6)
         if(near&&i%2){
           X(0,10.193,z,w*2,.456,.794,mist)
           X(0,.463,z,w*2,.391,.794,base)
           for(const x of [-2.632,0,2.632])windows(x,5.133,z+.11)
           for(let x of [-13.999,-10.292,9.824,13.184])windows(x,5.151,8.121,1.837)
           for(let x of [-11.44,11.347])X(x,11.986,8.062,10.781,.447,.96,mist)
           for(let x of [-15.678,-7.766,7.797,15.587])X(x,6.331,8.172,.473,11.293,.533,brick)
         }
       })
       if(near)for(let i=-3;i<=3;i++)group(0,0,-16.538,pi+i*.415,()=>windows(0,5.181,6.173,1.16))
     }
     function porch(){
       // The deep loggia is open, the central chapel doors are shut.
       group(0,0,8.442,0,()=>{
         X(0,11.157,9.943,18.17,2.066,3.367,brick)
         for(const s of side)X(7.391*s,4.977,9.86,3.391,10.341,3.578,brick)
         if(far)return
         X(0,4.944,8.378,12.854,9.923,.141,0x784737)
         X(0,2.974,8.461,3.549,5.974,.056,0x191818)
         X(0,8.812,10.165,11.814,.319,4.291,wallMap)
         X(0,-.031,10.639,12.024,.247,4.483,mist)
         for(const s of side){
           X(1.982*s,3.169,8.511,.328,6.264,.307,mist)
           if(near){
             X(s*.85,2.969,8.539,1.63,5.66,.094,0x3b241e)
             for(const y of [.733,1.946,3.157,4.364,5.338]){
               X(s*.85,y,8.589,1.362,y>5?.744:1.04,.034,0x533528)
               X(s*.85,y,8.616,1.236,y>5?.631:.917,.028,0x36251c)
             }
             R(s*.24,.977,8.74,s*.24,1.765,8.74,.043,brass,8)
             X(s*7.411,4.991,11.714,2.462,6.797,.211,brick)
             X(s*7.441,.341,10,3.512,.69,3.611,plinth)
             X(s*7.404,8.73,11.787,3.323,.24,.373,mist)
             X(s*7.39,9.94,11.79,3.286,.185,.373,mist)
             for(const t of side)X(s*7.421+t*1.232,4.634,11.839,.141,7.963,.133,0x76392c)
             lathe(s*7.409,0,12.286,[[.681,0],[.737,.198],[.733,.286],[.601,.386],[.289,.513],[.219,1.593],[.113,1.737],[.085,2.142]],green,outer,9)
             L(s*7.409,2.196,12.286,.141,.174,.141,chalk)
             for(let j=0;j<4;j++)for(let i=0;i<2;i++)X(s*7.425+(j-1.5)*.496,10.949+i*.34,11.681,.155,.155,.153,mist,0,0,.786)
           }
           for(const j of [1.827,5.386])column(s*j,.031,11.746,.346,8.711,false,false)
         }
         X(0,6.28,8.534,4.49,.38,.384,mist)
         X(0,9.419,11.695,11.401,1.462,1.021,ivory)
         X(0,10.295,11.727,18.696,.352,1.196,mist)
         X(0,11.692,11.709,18.717,.268,1.11,mist)
         X(0,12.683,11.71,18.551,.167,1.047,base)
         lettering('PRO · ECCLESIA · DEI',0,9.46,12.217,9.3,.896)
         if(near){
           for(let j=-26;j<=26;j++)X(j*.34,12.119,11.764,.122,.883,.239,mist)
           for(let j of [-8.21,-5.67,0,5.67,8.21])X(j,12.204,11.747,.757,1.116,.779,mist)
         }
       })
     }
     phases(crossing,walls,porch)
   })
 }
 function lantern(x,y,z,len,scale=1){
   rod(x,y,z,x,y-len,z,.022,bronze,trim)
   const l=y-len-.46*scale,r=.271*scale
   rod(x,l-.425*scale,z,x,l+.426*scale,z,r,gild,glowing,10)
   for(const s of side)rod(x,l+s*.398*scale,z,x,l+s*.47*scale,z,r+.08*scale,bronze,trim,12)
   for(let i=0;i<8;i++){
     const X=x+r*1.01*sin(i*pi/4),Z=z+r*1.01*cos(i*pi/4)
     rod(X,l-.45*scale,Z,X,l+.45*scale,Z,.018*scale,bronze,trim,6)
   }
   dot(x,l-.52*scale,z,.072,.103,.072,gild,trim)
 }
 function oakDoor(x,y,z,w=2.37){
   box(x,y+1.925,z,w+.72,3.917,.216,ivory)
   box(x,y+3.972,z,w+.974,.32,.462,white)
   box(x,y+4.21,z,w+1.328,.223,.57,base)
   box(x,y+1.822,z+.132,w+.17,3.68,.087,umber,trim)
   for(const s of side){
     box(x+s*w*.25,y+1.787,z+.204,w*.48,3.569,.092,brown,trim)
     for(let j=0;j<3;j++){
       box(x+s*w*.25,y+.67+1.119*j,z+.269,w*.369,.908,.037,oak,trim)
       box(x+s*w*.25,y+.67+1.119*j,z+.292,w*.312,.788,.024,umber,trim)
     }
     rod(x+s*.156,y+.915,z+.324,x+s*.156,y+1.47,z+.324,.037,gold,trim,9)
     box(x+s*(w*.5+.171),y+1.919,z+.16,.223,3.897,.244,white)
   }
 }
 function vestibule(){
   box(0,entry-.111,20.395,9.312,.231,7.97,chalk,tile)
   box(0,entry+9.458,19.63,9.582,.278,9.438,ivory)
   for(let j=-1;j<=1;j++)for(let t=-1;t<=1;t++){
     box(3.012*j,entry+9.297,19.665+t*3.03,2.57,.104,2.67,green,trim)
     box(3.012*j,entry+9.253,19.665+t*3.03,2.432,.091,2.532,gild,trim)
     box(3.012*j,entry+9.215,19.665+t*3.03,2.313,.086,2.42,mist)
   }
   lantern(0,entry+9.17,19.73,2.61,1.29)
   for(const s of side){
     group(s*4.617,entry,19.859,-s*pi/2,()=>{
       box(0,4.669,0,9.631,9.533,.32,chalk)
       for(const v of side){
         box(4.031*v,4.416,.118,.72,8.971,.513,mist)
         box(4.031*v,8.626,.207,.967,.494,.62,gild,trim)
         box(4.031*v,.383,.207,.941,.757,.604,ivory)
         box(v*2.943,3.344,.223,1.233,4.738,.131,green,trim)
         box(v*2.943,3.344,.309,1.14,4.574,.123,plinth)
         arcDisk(v*2.943,4.512,.384,.482,.482,gild,trim)
         arcDisk(v*2.943,4.512,.389,.391,.391,bronze,trim)
         arcDisk(v*2.943,4.512,.394,.265,.265,brass,trim)
       }
       oakDoor(0,0,.246,2.77)
       for(const h of [.232,6.22,8.93])box(0,h,.21,8.851,.219,.487,ivory)
       for(let j=-17;j<=17;j++)box(j*.221,6.231,.464,.111,.128,.046,green,trim)
     })
     group(s*3.138,entry,23.817,pi,()=>{
        box(0,4.734,0,3.118,9.44,.34,mist)
        box(0,.657,.456,.659,1.292,.61,plinth)
        box(0,1.318,.456,.762,.127,.727,chalk)
        dot(0,1.581,.456,.284,.256,.191,bronzeDark,trim)
        dot(0,1.873,.456,.163,.233,.162,bronze,trim)
        dot(0,2.001,.411,.186,.153,.184,iron,trim)
        dot(0,1.851,.613,.023,.049,.039,gild,trim)
     })
   }
   box(0,entry+6.954,23.923,3.284,4.94,.281,verd,trim)
   for(let j=-2;j<=2;j++)for(let i=0;i<3;i++)box(j*.609,entry+5.114+i*1.203,23.746,.529,1.107,.05,0x7597ae,glowing)
   for(let i=0;i<4;i++)box(0,entry+(.59/4)*(i+.5),16.22-.44*i,8.59,.149,.442,ivory)
   for(const s of side)column(s*3.77,hall,14.533,.455,8.838,true)
   box(0,hall+7.789,15.477,8.92,2.01,.543,mist)
   for(let i=-4;i<=4;i++)box(i*.89,hall+7.798,15.784,.759,1.659,.037,0x9eb6bd,glowing)
 }
 function robed(x,y,z,s){
   group(x,y,z,s*.16,()=>{
     box(0,.149,0,.77,.282,.689,ivory)
     drape(0,0,0,[[.22,0,0,.286,.206,.021],[.424,.025,.009,.249,.222,.029],
       [1.223,-.03,.02,.206,.154,.021],[1.584,.02,.016,.265,.167,.021],
       [1.7,.019,0,.282,.166,.019],[1.83,.013,0,.098,.074,.011]],chalk,stone,28,7)
     dot(0,1.962,.04,.141,.19,.135,ivory,stone)
     dot(.01,2.063,-.011,.157,.141,.157,chalk,stone)
     dot(0,1.965,.18,.021,.045,.023,chalk,stone)
     rod(s*.176,1.667,.078,s*.293,1.392,.157,.081,ivory,stone)
     rod(s*.293,1.392,.157,-s*.084,1.683,.206,.067,white,stone)
   })
 }
 function archBay(i){
   const r=6.787,y=15.214,z=-11.277
   for(let j=-1.5;j<=1.5;j++)column(j*3.922,0,z,.504,8.84,true)
   for(const [a,t,d,c] of [[8.951,.273,.707,white],[9.32,.548,.342,base],[9.957,.713,.326,ivory],[10.389,.147,.413,dusk],
     [10.574,.216,.601,white],[10.779,.173,.714,ivory],[11.154,.71,.252,mist],[11.583,.199,.417,ivory]]){
     box(0,a,z,14.998,t,d+.571,c)
   }
   for(let j=-4;j<=4;j++){
     const x=j*1.523
     arcDisk(x,9.929,z+.475,.26,.26,plinth,stone)
     arcDisk(x,9.929,z+.486,.192,.192,white,stone)
     face(x,11.167,z+.431,1.186,.568,texture('gallery',152,64,c=>{
        c.fillStyle='#c5b9a6';c.fillRect(0,0,152,64)
        for(const X of [20,57,95,133])for(let n=0;n<8;n++){
          const a=n*pi/4
          c.fillStyle='#382e20';c.beginPath();c.ellipse(X+11*cos(a),32+13*sin(a),9.7,3.88,a,0,tau);c.fill()
        }
     }))
   }
   for(const s of side){
      box(7.678*s,4.49,-12.671,1.634,9.112,3.383,mist)
      box(s*6.847,13.264,-13.024,.491,3.307,3.602,brown,trim)
      for(let n=0;n<6;n++)box(s*6.588,11.913+n*.466,-13.134,.149,.053,3.311,oak,trim)
   }
   if(!i)for(let j=-1.5;j<=1.5;j++)robed(j*3.855,11.678,z-.084,Math.sign(j))
   arch(0,y,z,r,r,.61,4.28,ivory,stone,36,22.705)
   arch(0,y,z+.127,r,r,.172,.219,base,stone,36)
   arch(0,y,z+.238,r+.185,r+.185,.127,.177,white,stone,36)
   for(let j=0;j<22;j++){
      const a=pi*(j+.5)/22,v=cos(a),u=sin(a)
      for(let l=0;l<3;l++){
        const t=z-.773-l*1.247
        box((r-.021)*v,y+(r-.021)*u,t,.827,.033,1.012,0x5e544b,trim,0,0,a-pi/2)
        box((r-.047)*v,y+(r-.047)*u,t,.576,.025,.76,0x2f2b29,trim,0,0,a-pi/2)
        dot((r-.088)*v,y+(r-.088)*u,t,.106,.095,.111,gild,trim)
      }
   }
   // Bright semicircular clerestories and square leaded panes
   const window=texture('glass',192,192,c=>{
     c.fillStyle='#f2f7f9';c.fillRect(0,0,192,192)
     c.strokeStyle='#adb7bb';c.lineWidth=3;c.strokeRect(0,0,192,192)
     c.beginPath();c.moveTo(0,0);c.lineTo(192,192);c.moveTo(0,192);c.lineTo(192,0);c.stroke()
     c.lineWidth=5;c.beginPath();c.arc(96,96,37,0,tau);c.stroke()
   })
   window.map.wrapS=window.map.wrapT=T.RepeatWrapping;window.map.repeat.set(19,19)
   add(new T.CircleGeometry(r+.109,40,0,pi),white,window,pose(0,y,-15.401,1,1,1,0,0,0))
   for(let j=-7;j<=7;j++){
      const x=j*.841,h=sqrt(r*r-x*x)
      box(x,y+h*.5,-15.35,j%4?.05:.187,h,.193,bronzeDark,trim)
      if(j>0)box(0,y+x,-15.34,h*2,.053,.097,bronzeDark,trim)
   }
   box(0,14.718,-15.47,14.504,1.076,.343,ivory)
   for(let j=-4;j<=4;j++){
     const x=j*1.477
     box(x,12.553,-15.434,1.373,3.437,.344,umber,trim)
     for(let n=0;n<5;n++)box(x,11.453+n*.59,-15.244,1.323,.051,.215,oak,trim)
     for(let n=0;n<13;n++)box(x-.555+n*.091,12.272,-15.167,.078,.496,.054,[green,bronze,blue,oak,gild][n%5],trim)
   }
   // Ambulatory underneath the viewing gallery
   box(0,8.84,-13.614,15.714,.238,4.307,plinth)
   for(const s of side){
      box(s*5.89,4.525,-15.491,4.049,9.046,.49,ivory)
      box(s*5.89,4.813,-15.171,3.314,7.54,.193,0xba7953)
      box(s*5.89,4.813,-15.041,3.121,7.344,.084,0xd19468)
      lantern(s*4.881,8.727,-13.176,2.415,.93)
   }
   if(i!==2){
     box(0,4.447,-15.379,7.834,8.929,.364,chalk)
     oakDoor(0,0,-15.146,3.427)
     lantern(0,8.727,-13.194,1.773,1.137)
   }
   for(const s of side)for(let j=0;j<13;j++){
     const x=s*(4.19+j*.216)
     box(x,4.379,-11.927+.113*sin(j*1.7),.246,8.594,.108,[0xe3b972,0xcf984f,0xbb843b][j%3],trim)
   }
 }
 function rotunda(){
   group(0,hall,0,0,()=>{
     box(0,-.131,0,31.141,.277,29.36,chalk,tile)
     box(0,-.132,-14.971,17.431,.277,.605,chalk,tile)
     for(const s of side)box(s*5.932,-.132,14.971,3.861,.277,.605,chalk,tile)
     const seal=texture('seal',256,256,c=>{
       c.fillStyle='#78572e';c.beginPath();c.arc(128,128,124,0,tau);c.fill()
       for(const r of [88,96,118,124]){
         c.lineWidth=3;c.strokeStyle='#d1ad6c';c.beginPath();c.arc(128,128,r,0,tau);c.stroke()
       }
       text(c,'♛',128,127,105,111,'#dbb875','Segoe UI Symbol')
       const letters='COLUMBIA UNIVERSITY IN THE CITY OF NEW YORK · 1754 · '
       for(let i=0;i<letters.length;i++){
         c.save();c.translate(128,128);c.rotate(i*tau/letters.length)
         text(c,letters[i],0,-107,14,13,'#f7e6ab');c.restore()
       }
     },{alphaTest:.31})
     face(0,.018,0,1.946,1.946,seal,0,-pi/2)
     const bays=[0,1,2,3].map(i=>function rotundaQuarter(){group(0,0,0,i*pi/2,()=>{
       archBay(i)
       group(0,0,0,pi/4,()=>{
         const z=-13.023
         box(0,7.513,z-.385,6.512,15.131,.83,ivory)
         box(0,4.097,z-3.27,7.071,8.391,.364,base)
         box(0,2.463,z+.064,1.879,1.675,.155,bronzeDark,trim)
         for(let q=-4;q<=4;q++){
           box(q*.207,2.463,z+.155,.024,1.634,.072,bronze,trim)
           box(0,2.463+.177*q,z+.152,1.91,.033,.072,bronze,trim)
         }
         box(0,.561,z+.067,5.971,1.174,.168,plinth)
         for(let j=-4;j<=4;j++){
           box(j*.52,.654,z+.159,.459,.906,.028,bronze,trim)
           for(let t=0;t<7;t++)box(j*.52,.397+.092*t,z+.174,.291,.012,.011,gild,trim)
         }
         for(const s of side)box(2.901*s,7.433,z+.037,.198,14.87,.349,mist)
         for(const [y,h] of [[.24,.425],[1.312,.146],[14.32,.157],[15.024,.276],[15.232,.089]]){
            box(0,y,z+.075,6.42,h,.492,mist)
         }
         const title=['LAW','PHILOSOPHY','MEDICINE','THEOLOGY'][i]
         lettering(title,0,14.626,z+.164,3.433,.499,'#614927')
         const points=[],idx=[]
         for(let n=0;n<=18;n++)for(let j=0;j<=10;j++){
            const x=(n-9)*.413,t=j/10,depth=13.1-1.923*t*t
            points.push(x,15.035+7.756*t,-depth)
            const o=n*11+j
            if(j&&n)idx.push(o-12,o-1,o,o-12,o,o-11)
         }
         mesh(points,idx,[],mist,stone)
         for(const [r,d,c,m] of [[2.387,0,plinth,stone],[2.198,.027,bronze,trim],[2.01,.045,white,stone],[1.819,.068,gild,trim]]){
           add(new T.CircleGeometry(1,32),c,m,pose(0,19.449,-12.099+d,r,r,1,0,.269,0))
         }
       })
     })})
     phases(...bays,function innerDome(){
     // Circular ceiling over the four pendentives
     const profile=[[.001,32.14]]
     for(let j=1;j<=18;j++){
       const a=j*pi/36
       profile.push([11.119*sin(a),22.644+9.496*cos(a)])
     }
     lathe(0,0,0,profile,0x395a70,trim,72)
     lathe(0,0,0,[[11.133,22.894],[11.001,22.803],[10.872,22.637],[11.041,22.514],[10.968,22.393],[11.053,22.312],[11.302,22.22],[13.516,22.281]],mist,stone,72)
     lathe(0,0,0,[[11.072,22.761],[10.85,22.646],[10.865,22.589],[11.1,22.48]],gild,trim,72)
     for(let j=0;j<56;j++)for(let q=1;q<9;q++){
       const a=j*tau/56,t=q*pi/18,u=t+pi/18
       rod(11.09*sin(a)*sin(t),22.647+9.452*cos(t),11.09*cos(a)*sin(t),
         11.09*sin(a)*sin(u),22.647+9.452*cos(u),11.09*cos(a)*sin(u),.02,0x455865,trim,4)
     }
     for(let j=1;j<4;j++){
        const a=j*pi/8
        lathe(0,22.65+9.463*cos(a),0,[[11.106*sin(a),.025],[11.09*sin(a),0],[11.134*sin(a),-.051]],0x435c68,trim,72)
     }
     })
   })
 }
 group(b.x,0,b.z,b.ry,()=>{
    const parts=[campus,planting,seatedStudents,...side.map(s=>function entranceGate(){gates(s)}),exterior,chapel]
    if(near)parts.push(vestibule,rotunda)
    phases(...parts)
 })
}}
})()

