// Egyptian Art and the Temple of Dendur. All local positions reference
// Hunt's centerline and the Great Hall floor. See research/metDendur.md.
;(()=>{
'use strict'
const {abs,min,max,cos,sin,hypot,sqrt,floor,ceil,atan2,PI}=Math,TAU=PI*2
const D=3.656,cx=130.33,gz=17.285,tz=5.237,lo=-10.88,ceiling=14.112
const sides=[-1,1],clamp=v=>max(0,min(v,1)),mix=(a,b,t)=>a+(b-a)*t
const gap=(x,v,r)=>abs(x-v)<r
const inside=(x,z,l,t,r,b)=>x>l&&x<r&&z>t&&z<b
const stage=.244,temple=.842,pylon=.51,poolY=-.436
const dais=(x,z)=>inside(x,z,119.347,-7.91,141.935,34.843)
const basin=(x,z)=>inside(x,z,116.741,15.873,144.583,42.916)
const water=(x,z)=>basin(x,z)&&!dais(x,z)
const entrance=68.794
const northDoor=130.318
const floorBox=[114.117,lo,146.943,49.52]
const wallZ=49.52
const eastGate=117.819
const shrine=x=>abs(x-cx)
const gallery=(x,z)=>inside(x,z,31.065,52.174,143.452,79.53)||
  inside(x,z,89.182,79.48,143.452,84.371)||inside(x,z,103.36,32.87,143.452,52.29)
// Split the original extrusion and the collision outline at the same
// vertices. The separated Fifth Avenue strip stays solid behind the rooms.
function cut(p,c=0){
 const start=p.findIndex(([x,z])=>gap(x-c,31.08,.004)&&gap(z,24.33,.004))
 const end=p.findIndex(([x,z])=>x-c>146&&x-c<148&&z> -11.2&&z< -10.98)
 const north=p.findIndex(([x,z])=>x-c>144&&z>51&&z<51.15)
 if(start<0||end<0||north<0||north>=start)throw Error('Met northern parting lines')
 const main=[...p.slice(start),...p.slice(0,end+1),[c+147.364,lo],[c+114.117,lo],[c+114.117,32.87],[c+103.36,32.87],[c+103.36,52.174],[c+31.08,52.174]]
 const east=[...p.slice(north,start),[c+31.08,79.53],[c+89.182,79.53],[c+89.182,84.371],[c+143.452,84.371],[c+143.452,50.912],[c+144.66,50.912]]
 return [main,east]
}
function owns(x,z,y){
 if(x<30.617||x>147.57||z<lo-.2||z>84.395)return false
 if(x<31.14&&y>10.109)return false
 if(x<31.1)return gap(z,entrance,1.165)
 return z<79.53||x>=89.18&&x<143.58
}
function walk(x,z){
 if(x<=31.18&&gap(z,entrance,1.26))return D
 if(z>49.5||x<114.12)return gallery(x,z)?D:null
 if(!inside(x,z,...floorBox))return null
 if(!dais(x,z)){
   if(z<15.53&&z>-.92&&x>118.69&&x<142.52)return D+.122
   return D
 }
 const a=shrine(x)
 if(a<3.636&&z>=tz-12.42&&z<=tz+.906)return D+mix(stage,temple,clamp((tz+.906-z)/1.216))
 if(a<2.174&&gap(z,gz,2.198))return D+mix(stage,pylon,clamp((2.198-abs(z-gz))/.638))
 return D+stage
}
function block(x,z,y){
 if(x<=31.38)return !gap(z,entrance,1.145)
 if(z>49.189||x<114.442){
   if(z>49.19&&z<49.809&&x>114.112&&!gap(x,eastGate,1.756)&&!gap(x,northDoor,1.531))return true
   if(x>143.231&&z>49.013||x<114.456&&z<32.917)return true
   return window.MetAncients?.block(x,z)??false
 }
 if(x<114.48||x>146.09||z<lo+.426)return true
 const a=shrine(x)
 if(water(x,z))return true
 if(x>116.525&&x<144.781&&z>15.651&&z<43.128&&!inside(x,z,119.529,-7.69,141.742,34.653))return true
 if(gap(z,43.951,.867)&&gap(a,2.061,.574))return true
 if(z> -9.126&&z< -6.55&&a<3.417)return true
 if(gap(z,gz,1.863)&&a<2.172)return a>.741
 const e=tz-z
 if(a<3.419&&e>-.169&&e<12.682){
   if(a>2.236)return !(gap(e,1.859,.579)&&a<3.475)
   if(e<.77&&a>.597)return true
   if(e>10.964&&e<=12.682)return true
   if((gap(e,3.813,.594)||gap(e,6.765,.575))&&a>.522)return true
 }
 if(gap(z,6.438,2.107)&&gap(x,122.536,1.123))return true
 return false
}
const atlas=[[0,0,760,280],[760,0,392,280],[1152,0,384,280],[0,280,320,448],[320,280,328,448],[648,280,456,448],[1104,280,304,448],[1408,280,128,448],[0,728,490,320],[490,728,408,320],[898,728,210,320],[1108,728,428,320],[0,1048,384,320],[384,1048,384,320],[768,1048,256,320],[1024,1048,256,320],[1280,1048,256,320]]
function frame(id,u,v,x=0,y=0,w=1,h=1){
 const [a,b,c,d]=atlas[id]
 return [(a+5+(c-10)*(x+w*u))/1536,1-(b+5+(d-10)*(y+h*(1-v)))/1368]
}
// Position, grain and contact shade are baked into the same batched mesh.
// The reflection sees a subset of these exact faces in the same draw pass.
function brush(k,m,mirror=false){
 const {T}=k,p=[],uv=[],colors=[],index=[]
 const tones=new Map()
 let ox=0,oy=0,oz=0,a0=0,s=0,c=1
 function group(x,y,z,a,draw){
   const saved=[ox,oy,oz,a0,s,c]
   ox+=x*c+z*s;oz+=z*c-x*s;oy+=y;a0+=a;c=cos(a0);s=sin(a0)
   draw()
   ;[ox,oy,oz,a0,s,c]=saved
 }
 function pt([x,y,z,u=0,v=0,t=1],tone){
   p.push(ox+x*c+z*s,oy+y,oz+z*c-x*s)
   uv.push(u,v)
   colors.push(tone.r*t,tone.g*t,tone.b*t)
 }
 function quad(col,a,b,d,e){
   const n=p.length/3
   let tone=tones.get(col)
   if(!tone){tone=new T.Color(col);tones.set(col,tone)}
   pt(a,tone);pt(b,tone);pt(d,tone);index.push(n,n+1,n+2)
   if(e){pt(e,tone);index.push(n,n+2,n+3)}
 }
 function panel(col,id,bl,br,tr,tl,u=0,v=0,w=1,h=1){
   const point=(p,a,b)=>[...p.slice(0,3),...frame(id,a,b,u,v,w,h),p[3]??1]
   quad(col,point(bl,0,0),point(br,1,0),point(tr,1,1),point(tl,0,1))
 }
 function box(x,y,z,w,h,d,col,yaw=0,rx=0,rz=0){
   const C=cos(yaw),S=sin(yaw),i=cos(rx),j=sin(rx),U=cos(rz),V=sin(rz)
   function v(X,Y,Z){
     const u=X*w*.5,v=Y*h*.5,r=Z*d*.5
     const a=u*U-v*V,b=u*V+v*U,e=r*i+b*j
     return [x+a*C+e*S,y+b*i-r*j,z+e*C-a*S]
   }
   const a=v(-1,-1,-1),b=v(1,-1,-1),q=v(1,-1,1),r=v(-1,-1,1)
   const A=v(-1,1,-1),B=v(1,1,-1),Q=v(1,1,1),R=v(-1,1,1)
   quad(col,r,q,Q,R);quad(col,b,a,A,B);quad(col,a,r,R,A)
   quad(col,q,b,B,Q);quad(col,A,R,Q,B);quad(col,a,b,q,r)
 }
 function turn(x,y,z,profile,col,n=12,cap=true){
   const v=(a,p)=>[x+(p[3]||0)+p[1]*cos(a),y+p[0],z+(p[4]||0)+(p[2]??p[1])*sin(a)]
   for(let j=0;j<n;j++){
     const a=TAU*j/n,b=TAU*(j+1)/n
     for(let i=1;i<profile.length;i++){
       const l=profile[i-1],r=profile[i]
       quad(col,v(a,l),v(a,r),v(b,r),v(b,l))
     }
     if(cap){
       const r=profile.at(-1),l=profile[0]
       quad(col,[x+(r[3]||0),y+r[0],z+(r[4]||0)],v(b,r),v(a,r))
       quad(col,[x+(l[3]||0),y+l[0],z+(l[4]||0)],v(a,l),v(b,l))
     }
   }
 }
 function orb(x,y,z,w,h,d,col,n=10){
   const p=[]
   for(let i=0;i<7;i++){
     const a=(i/6-.5)*PI,t=max(.005,cos(a))
     p.push([h*sin(a),t*w,t*d])
   }
   turn(x,y,z,p,col,n,false)
 }
 function bar(x,y,z,X,Y,Z,r,col){
   const d=hypot(X-x,Z-z),a=atan2(X-x,Z-z)
   box((x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,r,hypot(d,Y-y),col,a,-atan2(Y-y,d))
 }
 function done(){
   if(!index.length)return
   const g=new T.BufferGeometry()
   for(let [name,data,size] of [['position',p,3],['uv',uv,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
   // Bake the virtual faces below the pool. Their frustum bounds now
   // coincide with the virtual scene even when, for example, a tight
   // downward view catches only a reflection of the skylight.
   g.setIndex(index);g.computeVertexNormals()
   k.add(g,m,m.userData.dendurMirror?k.shared.Dendur.inverseY:null)
   if(mirror&&m.mirror)k.add(g,m.mirror,k.shared.Dendur.inverseY)
 }
 return {quad,panel,box,bar,turn,orb,group,done}
}
// A single red channel stores contact under the walls and cases, sampled
// in local metres so every floor, reveal and base course shares the falloff.
function contactAtlas(k){
 const T=k.T,W=1024,H=768,texels=new Uint8Array(W*H).fill(255)
 const bake=(x,z,w,d,strength=.56,reach=.649)=>{
   const u=(x-26)*8-.5,v=(z+11.5)*8-.5,r=w*4,t=d*4,a=8*reach
   const right=min(W-1,ceil(u+r+a)),end=min(H-1,ceil(v+t+a))
   for(let j=max(0,floor(v-t-a));j<=end;j++){
     const y=max(0,abs(j-v)-t)
     for(let i=max(0,floor(u-r-a));i<=right;i++){
       const X=max(0,abs(i-u)-r)
       const b=max(0,1-sqrt(X*X+y*y)/a)
       const q=i+W*j
       texels[q]=min(texels[q],255-255*strength*b*b)
     }
   }
 }
 for(let [x,z,w,d] of window.MetAncients?.bases||[])bake(x,z,w,d)
 for(let s of sides){
   bake(130.33+s*2.061,43.951,.886,1.188,.75,.66)
   bake(130.33+s*1.315,17.285,.923,3.544,.72,.69)
   bake(40.799,68.794+s*2.969,5.104,2.835,.73,1.454)
   bake(44.117,68.794+s*2.514,2.151,3.383,.66,1.011)
   bake(46.774,68.794+s*2.689,3.281,2.846,.67,.611)
 }
 bake(50.356,68.794,3.446,8.371,.64,1.174)
 bake(122.536,6.438,1.855,3.882,.73,.883)
 bake(130.33,-.702,7.183,12.718,.54,1.126)
 bake(130.33,17.285,4.311,4.182,.446,.782)
 bake(130.659,-10.725,32.541,.363,.67,1.417)
 bake(114.328,12.829,.28,47.73,.56,1.255)
 bake(146.612,19.31,.709,60.34,.54,.932)
 bake(115.338,49.52,1.666,.376)
 bake(123.893,49.52,8.756,.376)
 bake(137.444,49.52,10.715,.376)
 const map=new T.DataTexture(texels,W,H,T.RedFormat)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
function lighting(k){
 if(k.shared.Dendur)return k.shared.Dendur
 const {T}=k,fwd=k.frame().clone(),inv=fwd.clone().invert()
 const shadowMap=contactAtlas(k)
 const stoneMap=k.tex(48,48,c=>{
   const r=k.rng(771)
   for(let i=0;i<48;i++)for(let j=0;j<48;j++){
     const l=floor(166+r()*39)
     c.fillStyle='rgb('+l+','+(l-25)+','+(l-59)+')';c.fillRect(i,j,1,1)
   }
 },true)
 stoneMap.anisotropy=k.eco?2:6
 if(typeof Image!=='undefined'){
   const img=new Image()
   img.decoding='async'
   img.onload=()=>{stoneMap.image=img;stoneMap.needsUpdate=true}
   img.src='./data/met-dendur.webp'
 }
 function shade(kind,reflect=false){
   const art=kind==='art',pane=kind==='pane'
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:art?stoneMap:null,
     transparent:pane&&!reflect,depthWrite:!pane||reflect})
   mat.name='Gallery 131 '+kind+(reflect?' • water':'')
   mat.forceSinglePass=true
   mat.userData.noShadow=true
   mat.userData.dendurMirror=reflect
   if(reflect||kind==='art'||kind==='solid')mat.userData.metRoom=2
   mat.customProgramCacheKey=()=>mat.name
   mat.onBeforeCompile=q=>{
     q.uniforms.hallInverse={value:inv}
     q.uniforms.hallForward={value:fwd}
     q.uniforms.footShadow={value:shadowMap}
     if(reflect)q.uniforms.poolY={value:poolY}
     const shared='uniform mat4 hallInverse; varying vec3 vGallery; varying vec3 vFace;\n'+(reflect?'varying float virtualW; uniform float poolY;\n':'')
     q.vertexShader=shared+'uniform mat4 hallForward;\n'+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vGallery=(hallInverse*vec4(position,1.)).xyz;
       vFace=mat3(hallInverse)*normal;
     `)
     // A projective compression holds virtual geometry below the water,
     // safely above the terrain. A separate homogeneous factor preserves
     // surface correspondence while logarithmic depth sees compressed W.
     if(reflect)q.vertexShader=q.vertexShader.replace('#include <project_vertex>',`
       vec3 cam=(hallInverse*vec4(cameraPosition,1.)).xyz;
       vec3 virt=vGallery;
       vGallery.y=2.*poolY-vGallery.y;
       vFace.y=-vFace.y;
       float kappa=1.+max(.0,poolY-virt.y)*.832/max(.09,cam.y-poolY);
       vec4 mvPosition=viewMatrix*hallForward*vec4(cam+(virt-cam)/kappa,1.);
       gl_Position=projectionMatrix*mvPosition;
       virtualW=1./kappa;
       vGallery*=virtualW;
     `)
     const functions=`
       float dendurNoise(vec2 p){
         vec3 a=fract(vec3(p.xyx)*vec3(.1117,.1031,.1047));
         a+=dot(a,a.yzx+31.71);
         return fract((a.x+a.y)*a.z);
       }
       float dendurGrain(vec2 p){
         vec2 a=floor(p),f=fract(p);
         f=f*f*(3.-2.*f);
         return mix(mix(dendurNoise(a),dendurNoise(a+vec2(1.,0.)),f.x),
                    mix(dendurNoise(a+vec2(0.,1.)),dendurNoise(a+1.),f.x),f.y);
       }
       float dendurFrame(vec2 q,float w){
         vec2 h=abs(fract(q+.5)-.5);
         vec2 c=max(fwidth(q),vec2(.0001));
         vec2 s=1.-smoothstep(vec2(w),vec2(w)+c,h);
         s*=min(vec2(1.),vec2(1.8*w)/c);
         return max(s.x,s.y);
       }
       float contact(vec2 p,vec2 size,float spread){
         vec2 d=max(abs(p)-size,vec2(0.));
         return exp(-length(d)/spread);
       }
     `
     const mirrorHead=reflect?`
       if(cam.y<-.01||p.y<poolY+.003)discard;
       vec3 virt=vec3(p.x,2.*poolY-p.y,p.z);
       vec3 shore=mix(cam,virt,(cam.y-poolY)/max(.001,cam.y-virt.y));
       if(shore.z>42.916||shore.z<15.873||shore.x>144.583||shore.x<116.741)discard;
       if(shore.x>119.347&&shore.x<141.935&&shore.z<34.843)discard;
       cam.y=2.*poolY-cam.y;
     `:''
     const mirrorTail=reflect?`
       float angle=1.-clamp(abs(dir.y),.0,1.);
       float edge=min(min(abs(shore.x-116.741),abs(shore.x-144.583)),min(abs(shore.z-15.873),abs(shore.z-42.916)));
       float silt=.53+.47*smoothstep(.0,.44,edge);
       float ripple=.964+.036*sin(shore.x*18.+3.*sin(shore.y*56.+shore.z*12.));
       diffuseColor.rgb=silt*(vec3(.009,.018,.022)+diffuseColor.rgb*vec3(.494,.609,.647)*(.256+.551*angle)*ripple);
     `:''
     const paneCode=pane?`
       vec2 grid=vec2((p.z+10.88)*.32808,p.y*.427);
       float slat=dendurFrame(grid*vec2(5.,3.),.0157);
       float thick=dendurFrame(grid,.0088);
       vec2 cell=floor(grid*vec2(5.,3.));
       float rain=dendurNoise(cell);
       float horizon=smoothstep(.0,7.8,p.y+2.*sin(p.z*.67));
       float bloom=pow(1.-abs(dir.x),2.);
       vec3 outside=mix(vec3(.363,.501,.38),vec3(.963,1.154,1.201),horizon);
       float steel=max(slat*.79,thick);
       outside=mix(outside*(.974+.076*rain),vec3(.168,.192,.217),steel);
       diffuseColor.rgb=outside*(.91+.107*bloom);
       diffuseColor.a=clamp(.301+.373*horizon+.254*bloom+.644*steel,.1,1.);
       if(cam.x>147.56){
         diffuseColor.rgb=mix(vec3(.086,.121,.162),vec3(.39,.459,.524),horizon);
         diffuseColor.rgb*=1.-.491*steel;
         diffuseColor.a=.68+.313*steel;
       }
     `:''
     const tile=kind==='stone'?`
       vec2 qv=uv;
       vec2 layer=floor(qv/vec2(1.374,.724));
       float surface=dendurNoise(layer);
       float joint=dendurFrame(qv/vec2(1.374,.724),.0025);
       float marble=dendurGrain(qv*vec2(1.93,4.11))-.5;
       grain*=.843+.142*surface+.117*marble-.291*joint;
     `:''
     const floorCode=kind==='floor'?`
       float joint=dendurFrame(p.xz/vec2(1.296,.873),.0034);
       float slab=dendurNoise(floor(p.xz/vec2(1.296,.873)));
       float veins=dendurGrain(p.xz*2.173);
       float e=1.-clamp(abs(dir.y),.0,1.);
       vec2 r=p.xz-dir.xz*(5.981/max(.2,abs(dir.y)));
       float squareLight=1.-smoothstep(.081,.32,length(fract(r/vec2(4.71,3.771))-.5));
       float mask=smoothstep(115.,118.,p.x)*(1.-smoothstep(49.,50.,p.z));
       float glass=clamp((r.x-140.)*.32,.0,1.);
       float cross=dendurFrame(r*vec2(.36,.255),.025);
       vec3 glow=mix(vec3(.114,.081,.057)*squareLight,
                 vec3(.202,.244,.277)*glass*(1.-.311*cross),mask);
       float body=contact(p.xz-vec2(130.33,-1.),vec2(3.35,6.467),.713);
       float port=contact(p.xz-vec2(130.33,17.285),vec2(2.03,1.825),.481);
       float shadow=1.-.276*max(body,port);
       shadow*=1.-.153*contact(vec2(abs(p.x-130.33)-2.061,p.z-43.95),vec2(.437,.568),.248);
       float rim=min(abs(p.x-114.117),min(abs(p.z+10.88),abs(p.z-49.52)));
       grain*=.899+.117*slab+.103*(veins-.5)-.384*joint;
       light*=shadow*(.767+.233*smoothstep(.02,1.31,rim));
       bounce+=glow*(.126+.683*e*e)*shadow;
     `:''
     const engraving=art?`
       // Raking light over the Open Access photographs brings out recesses.
       float grainY=dot(diffuseColor.rgb,vec3(.232,.621,.147));
       float ledge=clamp(dFdx(grainY)*2.24-dFdy(grainY)*1.89,-.226,.231);
       grain*=1.+ledge;
     `:''
     q.fragmentShader=shared+'uniform sampler2D footShadow;\n'+functions+q.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 p=vGallery${reflect?'/max(.000001,virtualW)':''};
       vec3 cam=(hallInverse*vec4(cameraPosition,1.)).xyz;
       ${mirrorHead}
       vec3 dir=normalize(cam-p);
       vec3 face=normalize(vFace);
       if(dot(face,dir)<.0)face=-face;
       vec2 uv=abs(face.y)>.66?p.xz:vec2(abs(face.x)>.645?p.z:p.x,p.y);
       float bay=smoothstep(113.9,115.8,p.x)*(1.-smoothstep(49.2,50.4,p.z));
       float ambient=texture2D(footShadow,(p.xz-vec2(26.,-11.5))/vec2(128.,96.)).r;
       ambient=mix(ambient,1.,smoothstep(.035,.813,p.y));
       vec3 day=normalize(vec3(.831,.591,.247));
       float win=clamp(dot(face,day),.0,1.);
       float key=.346+.133*face.y+.36*win;
       float ribbon=smoothstep(136.,147.,p.x);
       float lamp=pow(max(.0,dot(face,normalize(vec3(-.433,.812,.389)))),2.);
       float torch=1.-smoothstep(.13,2.89,length(fract(uv/vec2(4.6,6.2))-.5)*5.4);
       float hall=.385+.176*face.y+.274*lamp+.137*torch;
       float light=mix(hall,key+.142*ribbon+.149*lamp,bay);
       float shoulder=.711+.289*smoothstep(.02,1.1,p.y);
       light*=mix(shoulder,1.,step(.78,face.y));
       // North light falls from the long glazed wall. Soft-edged shadows
       // under the terrace, porch and gate strengthen toward each bearing.
       float inGate=contact(p.xz-vec2(130.33,17.285),vec2(1.766,1.633),.136);
       float inTemple=contact(p.xz-vec2(130.33,-1.153),vec2(2.772,5.851),.257);
       float dark=max(inGate*(1.-smoothstep(.563,1.634,abs(p.x-130.33)))*.54,
                      inTemple*(.47+.163*smoothstep(.0,5.,5.237-p.z)));
       dark*=1.-smoothstep(4.911,5.811,p.y);
       float bodyShade=contact(p.xz-vec2(128.329,-1.864),vec2(4.282,6.167),1.57);
       float archShade=contact(p.xz-vec2(128.697,16.256),vec2(2.444,1.477),1.84);
       float wallShade=max(1.-smoothstep(114.117,120.74,p.x),smoothstep(10.241,14.097,p.y)*.388);
       float falloff=.317*max(bodyShade,archShade)*(1.-smoothstep(.31,1.751,p.y));
       light*=1.-max(dark,falloff);
       light*=1.-.47*wallShade*bay;
       float court=smoothstep(116.,119.,p.x)*(1.-smoothstep(143.,145.,p.x))*(1.-smoothstep(41.,43.,p.z));
       vec3 hue=mix(vec3(1.117,.991,.861),vec3(1.024,1.,.944),bay);
       hue=mix(hue,hue*vec3(1.139,.974,.835),court*(1.-step(8.342,p.y))*smoothstep(.419,.931,p.y));
       vec3 bounce=vec3(0.);
       float textureHz=fwidth(uv.x)+fwidth(uv.y);
       float grain=1.+(.186*dendurNoise(floor(uv*189.))-.093)*(1.-smoothstep(.004,.064,textureHz));
       grain+=.067*(dendurGrain(uv*vec2(8.4,27.7))-.5);
       ${tile}
       ${floorCode}
       ${engraving}
       diffuseColor.rgb=(diffuseColor.rgb*grain*light*hue+bounce)*ambient;
       ${paneCode}
       ${mirrorTail}
     `)
   }
   return mat
 }
 const m={}
 for(let key of ['solid','art','stone','floor','pane']){
   m[key]=shade(key)
   if(key!=='art'&&key!=='floor')m[key].mirror=shade(key,true)
 }
 m.bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 m.bright.userData.noShadow=true
 m.bright.userData.metRoom=2
 m.case=new T.MeshBasicMaterial({color:0xa4c6cb,transparent:true,depthWrite:false,opacity:.139,side:T.DoubleSide})
 m.case.forceSinglePass=true;m.case.userData.noShadow=true;m.case.userData.metRoom=2
 m.inverseY=new T.Matrix4().makeScale(1,-1,1).setPosition(0,2*poolY,0)
 return k.shared.Dendur=m
}
function shed(k){
 const {box,rod}=k
 const trim=0x938b80,metal=0xb4b0a6,gap=0x515d63
 // North light monitor. Reflect the strips and crosswalks visible on the
 // public city orthophoto. The glazed wall tapers into the edge gutter.
 box(103.726,14.762,19.01,20.629,5.36,61.63,0xbeb29e)
 box(118.047,18.011,19.138,49.242,.431,60.977,trim)
 box(118.107,17.712,-11.441,49.051,.874,.67,metal)
 box(118.107,17.712,49.632,49.051,.874,.67,metal)
 for(let side of sides)box(118.032+side*24.641,17.977,19.114,.338,.603,61.268,metal)
 for(let j=0;j<6;j++){
   const z=-5.828+j*10.002
   for(let s of sides){
     const x=118.18,a=s*.226
     box(x,18.804,z+s*2.328,47.931,.146,4.872,s<0?0x737f84:0x938d83,0,a)
     for(let i=-11;i<=11;i++)box(x+i*2.047,18.91,z+s*2.328,.067,.079,4.827,metal,0,a)
     for(let i=1;i<4;i++)box(x,19.449-i*.268,z+s*1.157*i,47.926,.07,.077,gap,0,a)
   }
   box(118.18,19.381,z,47.958,.126,.178,trim)
   box(118.18,18.326,z-4.971,47.92,.181,.521,0x938d86)
   for(let s of sides){
     const x=118.18+s*23.969
     const g=new k.T.BufferGeometry()
     g.setAttribute('position',new k.T.Float32BufferAttribute([x,18.21,z-4.742,x,19.337,z,x,18.21,z+4.742],3))
     g.setIndex(s===1?[0,1,2]:[0,2,1]);g.computeVertexNormals();k.add(g,trim)
   }
 }
}
function display(k,m,lod=0){
 const wall=0xcac0a9,alum=0xa9a89e,frame=0x8c918a,paving=0xbcb9ae,brass=0xa79a7e
 const stone=0xc3bbac,cornice=0xe2d7be
 const plane=(f,x,z,u,v,h,tone)=>f.quad(tone,[x,h,z],[x,h,v],[u,h,v],[u,h,z])
 function pavingSlabs(){
   const g=brush(k,m.floor),t=brush(k,m.stone,true)
   plane(g,114.118,lo,146.951,15.873,0,paving)
   plane(g,114.118,15.873,116.741,42.916,0,paving)
   plane(g,144.583,15.873,146.951,42.916,0,paving)
   plane(g,114.118,42.916,146.951,wallZ,0,paving)
   plane(g,119.347,-7.91,141.935,34.843,stage,0xd7ccb4)
   t.box(130.641,-.213,34.729,22.588,.865,.228,0xbebaae)
   for(let s of sides){
     const x=130.641+s*11.185
     t.box(x,-.219,13.404,.218,.851,42.612,0xbeb8ac)
     t.box(x,-.043,34.884,.236,.026,.063,frame)
     const edge=130.641+s*11.273
     t.box(edge,.2,13.452,.052,.083,42.782,0xccbd9e)
     const a=130.641+s*11.57
     g.box(a,.056,7.306,.559,.132,16.447,stone)
     if(s===1)for(let v of [116.741,144.583]){
       t.box(v,-.353,29.395,.137,.676,27.048,0xa7a59f)
     }
   }
   t.box(130.641,.195,34.836,22.587,.091,.041,0xc7ba9c)
   t.box(130.641,.196,-7.883,22.579,.092,.071,0xc7ba9c)
   for(let z of [15.873,42.916])t.box(130.682,-.356,z,27.825,.691,.131,0xafada8)
   g.box(130.641,.072,-7.865,22.588,.284,.117,paving)
   // The pedestal courses extend into the pool below the waterline.
   for(let z of [34.901,42.871])t.box(130.641,-.142,z,22.582,.073,.084,0x959087)
   for(let s of sides){
     const x=130.641+s*11.272
     t.box(x,-.141,25.139,.076,.072,19.484,0x979184)
     t.box(x,.173,25.154,.168,.098,19.526,0xd2cbbe)
   }
   for(let u of [116.622,144.704]){
     for(let j=0;j<14;j++)t.box(u,.241,15.57+j*2.133,.029,.494,.028,alum)
     t.box(u,.473,29.431,.021,.022,27.754,brass)
   }
   for(let j=0;j<14;j++)t.box(116.72+j*2.135,.225,43.036,.03,.46,.032,alum)
   t.box(130.57,.465,43.036,27.895,.025,.021,alum)
   g.done();t.done()
   const q=brush(k,m.bright)
   plane(q,116.63,15.763,144.71,43.019,-2.474,0x16272b)
   q.done()
 }
 function enclosing(){
   const h=brush(k,m.stone,true),metal=brush(k,m.solid,true)
   h.box(114.258,7,12.92,.214,14.1,47.76,wall)
   h.box(114.407,9.736,42.699,.568,8.731,13.673,wall)
   h.box(130.363,7.01,-10.71,32.543,14.191,.283,wall)
   for(let z of [-10.59,49.368]){
     const l=146.959,r=142.416
     const v=z<0?-1:1
     h.quad(wall,[r,0,z],[l,0,z],[r,ceiling,z])
     h.quad(wall,[r,ceiling,z+.352*v],[l,0,z+.352*v],[r,0,z+.352*v])
     h.quad(wall,[r,ceiling,z],[l,0,z],[l,0,z+.352*v],[r,ceiling,z+.352*v])
   }
   h.box(115.619,9.75,19.308,2.789,8.774,60.17,wall)
   h.box(115.68,5.289,19.415,2.853,.151,60.152,0xd3be9e)
   // East opening aligned with the paired Sakhmet sculptures. The
   // secondary entrance follows gallery 129 along the southern wall.
   let last=114.139
   for(let [center,width] of [[eastGate,3.876],[northDoor,3.583],[142.581,0]]){
     const left=center-width*.5,right=center+width*.5
     h.box((last+left)*.5,7.036,wallZ,left-last,14.221,.312,wall)
     if(width>0){
       h.box(center,9.052,wallZ,width,10.19,.312,wall)
       for(let s of sides){
         metal.box(center+s*(width*.5-.053),1.995,wallZ,.118,3.992,.38,brass)
         metal.box(center+s*(width*.5-.173),1.527,wallZ-.419,.051,3.043,.83,frame)
       }
       metal.box(center,3.964,wallZ,width,.128,.426,brass)
     }
     last=right
   }
   h.box(144.667,8.767,wallZ,4.613,10.708,.411,wall)
   // Underground footings never intersect a reflected line of sight.
   const base=brush(k,m.stone)
   base.box(146.79,-1.554,19.31,.817,4.094,60.711,0xa39883)
   base.box(130.49,-1.873,-10.891,32.942,3.789,.491,0xa39883)
   base.box(131.308,-1.862,49.875,32.216,3.664,1.292,0xaba08d)
   base.done()
   metal.box(114.399,.147,12.853,.094,.29,47.596,0x9a917f)
   metal.box(130.354,.147,-10.552,32.004,.29,.095,0x988d79)
   h.done();metal.done()
 }
 function rooflight(){
   const lit=brush(k,m.bright),rim=brush(k,m.solid,true)
   const width=25.731
   for(let j=0;j<19;j++){
     const z=-10.684+j*3.167
     for(let i=0;i<12;i++){
       const x=116.99+i*width/12,v=16+floor(5*(.5+.49*sin(61.17*i+3.1*j)))
       plane(lit,x,z,x+width/12,z+3.167,ceiling,0xafb5ae+v*0x010101)
     }
     rim.box(129.795,ceiling-.039,z,width,.104,j%3===1?.084:.045,0xd4d5c6)
     for(let i=1;i<=4;i++)rim.box(129.795,ceiling-.011,z+.634*i,width,.023,.019,0xd1d2c8)
   }
   for(let j=0;j<=36;j++){
     const x=116.964+j*width/36
     rim.box(x,ceiling-.041,19.35,j%3?.029:.078,.093,60.168,0xd4d4c8)
     if(j%6===0)for(let i=0;i<9;i+=2){
       const z=-8.98+i*6.267
       rim.box(x,ceiling-.168,z,.133,.247,.188,0x53524f)
       lit.box(x,ceiling-.297,z,.096,.021,.149,0xfff8dd)
     }
   }
   const reflected=brush(k,m.solid.mirror)
   plane(reflected,116.985,-10.789,142.719,49.499,ceiling+.063,0xf1f4ef)
   reflected.done();lit.done();rim.done()
 }
 function vitrage(){
   const window=brush(k,m.pane,true),bars=brush(k,m.solid,true)
   const a=146.913,b=142.416,z=-10.7,Z=49.495
   const x=t=>mix(a,b,t/ceiling)
   const p=(u,y)=>[x(y),y,u]
   window.quad(0xffffff,p(z,.263),p(Z,.263),p(Z,ceiling),p(z,ceiling))
   const slope=atan2(a-b,ceiling)
   for(let j=0;j<=20;j++){
     const v=mix(z,Z,j/20)
     bars.box((a+b)/2,ceiling*.5,v,.231,hypot(a-b,ceiling),.116,frame,0,0,slope)
     bars.box((a+b)/2-.132,ceiling*.5,v,.064,hypot(a-b,ceiling),.148,alum,0,0,slope)
   }
   for(let j=0;j<=6;j++){
     const y=ceiling*j/6
     bars.box(x(y),y,19.387,.179,.099,60.177,frame,0,0,slope)
   }
   bars.box(146.451,.304,19.381,.903,.607,60.212,0xc0b59f)
   bars.box(146.459,.641,19.381,.997,.074,60.163,0xe1d6c0)
   bars.box(142.536,14.118,19.381,.382,.556,60.434,0xcfc5ae)
   // A pale parapet and cap set off the oblique glass outside.
   bars.box(147.29,-.424,19.381,.434,.612,60.236,0xb6b09f)
   window.done();bars.done()
 }
 function accents(){
   const t=brush(k,m.solid)
   for(let j=0;j<14;j++){
     const z=-7.11+j*3.976
     t.box(115.719,5.19,z,.166,.063,.174,0x8c7e68)
   }
   t.done()
 }
 k.phases(pavingSlabs,enclosing,rooflight,vitrage,accents)
}
function dendur(k,m){
 const limestone=0xd7bc93,ochre=0xbd966a,honey=0xceaa80,light=0xedcfaa,shadow=0x8e6b4d
 const rng=k.rng(68154),tints=[0xdcc19e,0xcda886,0xd8b28d,0xdaa976,0xc9a982,0xc7a884,0xe1bd98]
 function stone(){return tints[floor(rng()*tints.length)]}
 function quarry(reflect=false){
   const g=brush(k,m.solid,reflect),art=brush(k,m.art)
   function block(x,y,z,w,h,d,id=-1,col=stone(),a=0,b=0,r=1,t=1){
     // A single inset face, four broken arrises and independent beds.
     const lo=x-w*.5,hi=x+w*.5,Y=y+h*.5,L=y-h*.5,Z=z-d
     const v=()=>min(.027,.203*min(w,h))*(.57+1.09*rng())
     const A=[lo+v(),L+v(),z],B=[hi-v(),L+v(),z+.003*rng()]
     const C=[hi-v(),Y-v(),z-.002*rng()],D=[lo+v(),Y-v(),z]
     const edge=z-v(),e=[lo,L,edge],f=[hi,L,edge],h0=[hi,Y,edge],i=[lo,Y,edge]
     const j=[lo,L,Z],l=[hi,L,Z],q=[hi,Y,Z],u=[lo,Y,Z]
     if(id<0)g.quad(col,A,B,C,D)
     else art.panel(col,id,A,B,C,D,a,b,r,t)
     if(id>=0)col=stone()
     g.quad(col,e,f,B,A);g.quad(col,f,h0,C,B)
     g.quad(col,h0,i,D,C);g.quad(col,i,e,A,D)
     g.quad(col,l,j,u,q);g.quad(col,j,e,i,u);g.quad(col,l,q,h0,f)
     g.quad(col,h0,q,u,i);g.quad(col,e,j,l,f)
   }
   function course(l,r,y,h,z,d,size,id=-1,a=0,b=0,w=1,t=1){
     let x=l
     for(let i=0;i<40&&x<r-.05;i++){
       const u=min(x+size*(.7+rng()*.555),r),v=u>r-.48?r:u
       const width=v-x
       const shade=0xffffff-0x010101*floor(23*rng())
       block((x+v)*.5,y,z+rng()*.019,width-.006,h-.004,d,id,id>=0?shade:stone(),a+w*(x-l)/(r-l),b,w*width/(r-l),t)
       x=v
     }
   }
   function group(x,y,z,a,f){g.group(x,y,z,a,()=>art.group(x,y,z,a,f))}
   function done(){g.done();art.done()}
   return {g,art,block,course,group,done}
 }
 function foundation(){
   const b=brush(k,m.stone,true)
   b.box(cx,.499,tz-6.307,7.168,.61,12.237,0xc1ad94)
   b.box(cx,.812,tz-6.245,7.268,.059,12.437,0xe1caa7)
   for(let j=0;j<4;j++){
     const h=stage+(temple-stage)*(j+1)/4
     b.box(cx,h-.086,tz+.813-.282*j,2.118,.172,.283,0xb5a28b)
   }
   b.box(cx,.378,gz,4.311,.246,3.109,0xd2c4ae)
   for(let v of sides)for(let i=0;i<2;i++)b.box(cx,.311+i*.132,gz+v*(2.037-i*.337),2.251,.132,.339,0xcec3ad)
   for(let d of sides){
     for(let j=0;j<5;j++){
       const z=tz-11.103+j*2.381
       b.box(cx+d*3.491,.534,z,.248,.581,2.366,0xb3a088)
     }
   }
   b.done()
 }
 function wall(side){
   const {g,course,group,done}=quarry(false)
   group(cx+side*3.194,temple,tz,side*PI*.5,()=>{
     // The long relief band wraps the actual side-wall depth. Its outer
     // surface tapers inwards, while the floor-line stays square.
     for(let j=0;j<10;j++){
       const Y=.229+j*.458,Z=-Y*.044,photo=(j>0&&j<=7)?(side>0?0:8):-1
       const p=side>0?0:-12.488
       const cut=(x,u,id)=>{
         const a=side>0?x:-u,b=side>0?u:-x
         course(a,b,Y,.458,Z,.792,1.477,id,(a-p)/12.488,(7-j)/7,(b-a)/12.488,1/7)
       }
       if(j<6){cut(0,1.103,-1);cut(2.639,12.488,photo)}
       else cut(0,12.488,photo)
     }
     // An unbroken dark seam lies behind individual courses.
     for(let [a,z] of [[0,1.103],[2.64,12.489]])g.box(side*(a+z)/2,2.216,-.557,z-a,4.432,.317,shadow)
     g.box(side*6.25,4.615,-.407,12.477,.157,.583,limestone)
     for(let i=0;i<9;i++){
       const x=side*(.691+i*1.387)
       g.box(x,4.772+rng()*.025,-.453,1.368,.236,.673,stone(),0,0,(rng()-.5)*.031)
     }
   })
   done()
 }
 function inner(){
   const {g,art,group,block,course,done}=quarry()
   group(cx,temple,tz,0,()=>{
     // Forward hall, offering room and sanctuary.
     for(let [i,z] of [-3.813,-6.765,-11.912].entries()){
       for(let d of sides){
         group(0,0,z+d*.437,d<0?PI:0,()=>{
           const r=i===2?0:.682
           for(let j=0;j<9;j++){
             const y=j*.49+.245
             const img=i===2&&d>0&&j>=1&&j<=6?5:-1
             if(j>=5||r===0)course(-2.571,2.571,y,.49,0,.435,1.42,img,0,(6-j)/6,1,1/6)
             else for(let s of sides)block(s*(r+2.572)/2,y,0,2.572-r,.485,.435,i===0?7:-1,i===0?0xfff5df:stone(),0,(5-j)/5,1,1/5)
           }
           if(i<2){
             for(let s of sides)g.box(s*.735,1.249,.032,.083,2.452,.082,light)
             g.box(0,2.511,.039,1.773,.143,.131,honey)
             g.box(0,2.649,.047,1.813,.138,.144,limestone)
           }
         })
       }
     }
     for(let s of sides){
       const x=s*2.278
       g.box(x,2.121,-7.004,.099,4.31,8.816,ochre)
       const id=s===1?4:8
       for(let j=0;j<3;j++){
         const a=-2.736-j*2.841,b=a-2.761
         art.panel(0xe9d5bf,id,[x-s*.061,.827,a],[x-s*.061,.827,b],[x-s*.061,3.52,b],[x-s*.061,3.52,a],.03,.032,.919,.932)
       }
     }
     g.box(0,4.329,-6.658,5.107,.412,10.514,honey)
     for(let j=0;j<10;j++)g.box(.021,4.675,-.709-j*1.232,5.555,.331,1.211,stone())
     g.box(0,4.491,-.538,5.111,.389,.816,shadow)
   })
   done()
 }
 function front(){
   const {g,block,course,group,done}=quarry(true)
   group(cx,temple,tz,0,()=>{
     for(let s of sides){
       for(let j=0;j<9;j++){
         const w=.926-(j*.027),x=s*(2.148+w*.5)
         block(x,.236+j*.471,.055-j*.016,w,.467,.569,j>0&&j<7?3:-1,j>0&&j<7?0xe6d8c4:stone(),.04,(6-j)/6,.832,1/6)
       }
     }
     // The northern screen survives, with a ledge and inscribed panel.
     for(let j=0;j<4;j++)block(1.729,.26+j*.471,.019,1.012,.463,.372,6,0xe3cba9,0,(3-j)*.25,1,.25)
     g.box(1.731,1.971,.011,1.238,.104,.441,honey)
     g.box(1.731,2.051,.059,1.277,.087,.473,limestone)
     course(-2.881,2.881,4.422,.387,.048,.713,1.678,0,.03,.016,.791,.161)
     g.box(0,4.652,-.311,5.801,.122,.824,light)
     // The temple's uppermost course has lost its even silhouette.
     for(let i=-4;i<=4;i++){
       const h=.123+rng()*.323
       g.box(.644*i,4.702+h*.5,-.241,.616,h,.61,stone(),0,0,(rng()-.5)*.168)
     }
   })
   done()
 }
 function stalk(side){
   const g=brush(k,m.solid),art=brush(k,m.art)
   const x=cx+side*1.126,z=tz-.196
   g.turn(x,temple,z,[[0,.346],[.066,.361],[.126,.319],[.173,.296]],honey,21)
   for(let i=0;i<6;i++){
     const a=.174+i*.523,b=a+.518,r=.292-i*.008,t=r-.006
     g.turn(x,temple,z,[[a,r-.009],[a+.012,r],[b-.014,t],[b,t-.014]],stone(),20,false)
     // Photo-derived portions of the actual inscribed column. Use small
     // tangent bands so the inscriptions retain their curvature.
     for(let j=-7;j<8;j++){
       const p=j*PI/16,q=(j+1)*PI/16
       const at=(v,y,R)=>[x+sin(v)*(R+.005),temple+y,z+cos(v)*(R+.005)]
       art.panel(0xfff7dd,7,at(p,a+.012,r),at(q,a+.012,r),at(q,b-.016,t),at(p,b-.016,t),(j+7)/15,(5-i)/6,1/15,.163)
     }
   }
   const profile=[[3.303,.236],[3.388,.281],[3.473,.286],[3.612,.354],[3.819,.517],[3.943,.538],[4.019,.487]]
   g.turn(x,temple,z,profile,limestone,28)
   for(let j=0;j<4;j++)g.turn(x,temple,z,[[3.28+.049*j,.273],[3.309+.049*j,.281]],honey,24,false)
   // Two successive rings of bound papyrus leaves at the capital.
   for(let tier=0;tier<2;tier++)for(let j=0;j<12;j++){
     const a=(j+tier*.5)*PI/6,st=3.442+.111*tier
     const pt=(v,y,r)=>[x+sin(v)*r,temple+y,z+cos(v)*r]
     const end=3.821+.129*tier
     const left=pt(a-.213,st+.108,.361+.065*tier),right=pt(a+.213,st+.108,.361+.065*tier)
     const mid=pt(a,st+.183,.454+.066*tier)
     const apex=pt(a,end,.591+.026*tier),bottom=pt(a,st,.302+.056*tier)
     g.quad(honey,left,bottom,mid);g.quad(limestone,right,mid,bottom)
     g.quad(light,left,mid,apex);g.quad(stone(),right,apex,mid)
     g.bar(...bottom,...mid,.021,light);g.bar(...mid,...apex,.016,light)
   }
   g.box(x,temple+4.091,z,.876,.184,.877,honey)
   g.box(x,temple+4.204,z,.719,.102,.756,limestone)
   g.done();art.done()
 }
 function disk(g,x,y,z,s){
   g.orb(x,y,z,.161*s,.156*s,.031*s,ochre,14)
   for(let d of sides){
     for(let i=0;i<11;i++){
       const u=.17+i*.078
       const h=.061+.061*sin(i*.29)
       g.quad(i%3?limestone:honey,
         [x+u*d*s,y+h*s,z],[x+(u+.073)*d*s,y+(h+.014)*s,z],
         [x+(u+.14)*d*s,y+(h-.119)*s,z+.018],[x+(u+.073)*d*s,y+(h-.152)*s,z+.021])
     }
   }
 }
 function gateway(){
   const {g,art,block,course,group,done}=quarry(true)
   for(let v of sides)group(cx,pylon,gz,v<0?PI:0,()=>{
     for(let s of sides){
       for(let j=0;j<10;j++){
         const y=.264+j*.531,v=y*.037,w=.889-v
         block(s*(.926+w*.5),y,1.664-v,w,.522,1.664-v,j>0&&j<9?(s<0?3:10):-1,j>0&&j<9?0xf5e9d6:stone(),0,(8-j)/8,1,1/8)
         // Weathered torus on the outer corner.
         if(j>1)g.turn(s*(1.794-v),0,1.639-v,[[y-.254,.041],[y+.26,.04]],honey,7,false)
       }
     }
     course(-1.623,1.623,5.573,.535,1.468,1.468,1.964,0,.063,.009,.656,.127)
     course(-1.627,1.627,6.042,.393,1.454,1.454,1.573)
     g.box(0,6.301,1.221,3.401,.111,.676,light)
     for(let j=0;j<6;j++){
       const t=j/6
       g.box(0,6.414+j*.086,1.407+.108*t*t,3.374+.386*t*t,.091,.389+.133*t*t,stone())
     }
     g.box(0,6.947,.834,3.917,.104,1.691,limestone)
     g.box(0,6.66,.742,3.279,.543,1.472,honey)
     disk(g,0,5.572,1.501,1.123)
   })
   done()
 }
 k.phases(foundation,function southWall(){wall(-1)},function northWall(){wall(1)},front,
   function southernPapyrus(){stalk(-1)},function northernPapyrus(){stalk(1)},inner,gateway)
}
function build(k,b){
 const m=lighting(k)
 k.phases(function chamber(){display(k,m)},function temple(){dendur(k,m)},
  function galleries(){window.MetAncients?.build(k,m,brush)})
}
window.MetDendur={owns,walk,block,cut,shed,build}
})()
