// Harlem Meer, summer. The pool and public terrace occupy different floors
// of the same site. The uphill lawn meets the top deck behind the pavilion.
;(()=>{
'use strict'
const {PI,cos,sin,abs,hypot,min,max,floor,ceil,sqrt,atan2}=Math,TAU=PI*2
const lon=-73.95462913310807,lat=40.79630692570134,X=-1084,Z=-9018,A=-.31,C=cos(A),S=sin(A)
const world=(x,z)=>[X+x*C+z*S,Z+z*C-x*S],local=(x,z)=>[(x-X)*C-(z-Z)*S,(z-Z)*C+(x-X)*S]
const sides=[-1,1],clamp=v=>max(0,min(v,1)),lerp=(a,b,t)=>a+(b-a)*t
const cx=1.31,cz=-.42,U=18.288,V=43.434,P=23.188,Q=48.81
const deck=8.072,pool=7.922,roof=12.456,under=roof-.483
const front=z=>cx+P*sqrt(max(0,1-((z-cz)/Q)**2)),rear=z=>front(z)+13.903
const outer=x=>cz-Q*sqrt(max(0,1-((x-cx)/P)**2))
const upper=z=>front(z)-2.2
const ellipse=(a,w=P,d=Q)=>[cx+cos(a)*w,cz+sin(a)*d]
const benchZ=[-32,-22,-13.2,0,9.642,14.524,21.08,29.576,35.61]
const turf=typeof location!=='undefined'&&new URLSearchParams(location.search).get('davis')==='turf'
const steps=[
 // Center, bottom z, top z, width, treads, bottom, top.
 [12.76,-52.22,-47.415,4.15,11,null,deck],
 [20.447,-44.604,-36,3.18,25,deck,roof],
 [19.031,47.441,38,3.18,26,null,roof]
]
let terrain=()=>7.48
const ground=(x,z)=>terrain(...world(x,z))
function init(k){
 if(!k.height)return
 terrain=k.height
 const f=terrain.field
 if(!f||f.D!==16)return
 // The survey grid cuts diagonally through the outdoor rink.
 // Only touch nodes whose support misses the streets and shoreline.
 const nodes=[
   [-1120,-9008,-8992],[-1104,-9024,-8992],[-1088,-9024,-8976],
   [-1072,-9024,-8976],[-1056,-9040,-9008]
 ]
 for(let [x,a,b] of nodes)for(let z=a;z<=b;z+=16){
   const i=(x-f.X)/16,j=(z-f.Z)/16
   if(Number.isInteger(i)&&Number.isInteger(j)&&i>0&&j>0&&i<f.W&&j<f.H)
     f.values[j*f.W+i]=x===-1072&&z===-8992?713:748
 }
}
function maskTree(X,Z){
 if(X< -1133||X> -1022||Z< -9097||Z> -8942)return false
 const [x,z]=local(X,Z)
 return hypot((x-cx)/(P+.38),(z-cz)/(Q+.35))<1||
   x>9.464&&x<24.17&&z> -54.51&&z< -32||
   x>15.56&&x<22.44&&z>35&&z<50||
   z> -37&&z<39&&x>front(z)-2&&x<rear(z)+.537
}
const northFoot=(z)=>lerp(10.06,12.76,clamp((z+61.62)/9.4))
const northLanding=(x,z)=>x>10.685&&x<22.53&&z>=-47.415&&z<=-36
const stairBottom=s=>s[5]??ground(s[0],s[1])+.16
const stairAt=(s,i)=>lerp(stairBottom(s),s[6],i/s[4])
const stairHeight=(s,z)=>stairAt(s,ceil(clamp((z-s[1])/(s[2]-s[1]))*s[4]-.00001))
const foot=(s,x,z)=>ground(x,z)+.062+clamp(1-abs(s[1]-z)/2.745)*(stairBottom(s)-ground(x,z)-.062)
const approach=x=>-46.017+2.487*clamp((x-22.53)/12.37)**1.312
const apron=(x,z)=>lerp(deck,ground(x,z)+.074,clamp((x-22.53)/4.81))
const bend=[
 [19.031,51.24],[18.761,52.432],[16.31,53.456],[12.63,54.497],[7.61,54.556],[3.94,54.482],
 [-2.4,54.083],[-8.2,51.169],[-13.659,46.287],[-18.37,39.282],[-22.24,30.442],
 [-25.373,18.52],[-27.01,7.526],[-27.136,-5.128],[-25.291,-17.969],[-22.46,-29.785],
 [-18.116,-40.186],[-14.71,-45.661],[-10.311,-50.34],[-4.702,-54.134],[2.764,-56.223],[10.219,-58.35]
]
function smooth(p,step){
 const out=[]
 for(let i=1;i<p.length;i++){
   const l=p[max(i-2,0)],a=p[i-1],b=p[i],r=p[min(i+1,p.length-1)]
   const count=ceil(hypot(a[0]-b[0],a[1]-b[1])/step)
   for(let j=0;j<count;j++){
     const u=j/count,v=u*u
     const q=n=>a[n]+.5*u*((b[n]-l[n])+u*(2*l[n]-5*a[n]+4*b[n]-r[n])+v*(3*(a[n]-b[n])+r[n]-l[n]))
     out.push([q(0),q(1)])
   }
 }
 out.push(p.at(-1))
 return out
}
const trace=smooth(bend,1.778)
const trail=trace.map(([x,z],i)=>{
 const [u,v]=trace[max(0,i-1)],[a,b]=trace[min(i+1,trace.length-1)],d=hypot(a-u,b-v)
 return [x,z,(b-v)/d,(u-a)/d]
})
// Curving public walk on piles at the south shore of the Meer. Keep the
// original asphalt connection behind it open. Each end tapers into that
// walk's grade, which falls by nearly a metre between the two landings.
const marshBend=[
 [-46.628,-64.14],[-44.762,-65.16],[-41.94,-67.68],[-38.246,-70.158],
 [-34.127,-71.24],[-28.1,-71.57],[-20,-72.8],[-12,-73.4],
 [-6,-73.9],[-.3,-73.21],[3.83,-71.6],[6.5,-69.6],[8.41,-67.206]
]
const causeway=smooth(marshBend,1.956)
let distance=0
const spans=causeway.map(([x,z],i)=>{
 const [u,v]=causeway[max(0,i-1)],[a,b]=causeway[min(i+1,causeway.length-1)]
 const L=hypot(a-u,b-v),span=hypot(x-u,z-v)
 if(i)distance+=span
 return {x,z,n:(b-v)/L,l:(u-a)/L,s:distance,du:x-u,dv:z-v,span}
})
const marshDeck=(x,z,s)=>{
 const end=min(s,distance-s)
 const y=4.064+.0361*min(s,12.34)+.0352*max(0,s-distance+12.76)
 return end<4.1?lerp(ground(x,z)+.046,y,clamp(end/4.1)):y
}
function marshAt(x,z,rail){
 for(let j=1;j<spans.length;j++){
   const {x:a,z:b,du,dv,s,span}=spans[j],u=x-a,v=z-b
   if(u< -3.89)break
   if(u>3.89||abs(v)>3.89)continue
   const t=(u*du+v*dv)/span
   if(t>.197||t< -span-.197||j===1&&t< -span-.01||j===spans.length-1&&t>.01)continue
   const d=abs(u*dv-v*du)/span
   if(d>=1.82)continue
   if(rail){
     if(d>1.379&&d<1.774&&s+t>spans[1].s-.158&&s+t<spans.at(-2).s+.158)return true
   }else if(d<1.622)return marshDeck(x,z,s+t)
 }
 return rail?false:null
}
function marshClearance(X,Z,r){
 if(X< -1115||X> -1051||Z< -9102||Z> -9073)return false
 const [x,z]=local(X,Z)
 for(let j=1;j<spans.length;j++){
   const {x:a,z:b,du,dv,span}=spans[j],u=x-a,v=z-b
   if(u< -4.85)break
   if(u>4.85||abs(v)>4.85)continue
   const t=clamp(-(u*du+v*dv)/(span*span))
   if((u+du*t)**2+(v+dv*t)**2<(1.732+r)**2)return true
 }
 return false
}
function clearPlanting(clear){
 const rect=(x,z,w,d,yaw=0)=>clear(...world(x,z),w,d,A+yaw)
 // Preserve the grass outside the oval and in the clearings between
 // paths. The roof, landings and arcaded pavilion have their own beds.
 for(let [w,d] of [[23.82,14.8],[22.46,24.29],[20.66,31.62],[18.42,37.03],[15.96,41.58],[12.87,45.06],[9.78,47.61],[6.77,49.1]])rect(cx,cz,w,d)
 rect(28.41,.99,10.39,37.49)
 rect(16.43,-42.18,6.48,6.134)
 rect(28.828,-44.758,7.18,1.57,-.199)
 rect(11.486,-54.198,2.394,8.16,.22)
 rect(19.037,44.118,2.184,7.66)
 for(const path of [bend,marshBend])for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i]
   rect((x+u)*.5,(z+v)*.5,path===bend?1.764:1.996,hypot(x-u,z-v)*.5+.346,atan2(u-x,v-z))
 }
}
// Only the two to eight nearby segments matter on this 175 m walk.
const cells=[]
for(let i=1;i<trace.length;i++){
 const [a,b]=trace[i-1],[x,z]=trace[i],d=x-a,l=z-b
 const segment={a,b,d,l,length2:d*d+l*l}
 for(let u=floor((min(a,x)-1.49)/8);u<=floor((max(a,x)+1.49)/8);u++)
   for(let v=floor((min(b,z)-1.49)/8);v<=floor((max(b,z)+1.49)/8);v++)
     (cells[32*(u+8)+v+12]??=[]).push(segment)
}
function ringFoot(x,z){
 if(x>21||x< -28.81||z< -60.13||z>56.33||z> -44.5&&z<42&&x> -13.34)return null
 const local=cells[32*(floor(x/8)+8)+floor(z/8)+12]
 if(local)for(let i=0;i<local.length;i++){
   const {a,b,d,l,length2}=local[i]
   const p=clamp(((x-a)*d+(z-b)*l)/length2)
   if((x-a-p*d)**2+(z-b-p*l)**2<1.49**2)return ground(x,z)-.071
 }
 return null
}
function walk(x,z,y){
 if(z< -61.62&&z> -76.21&&x> -48.6&&x<10.58)return marshAt(x,z,false)
 if(x>=22.53&&x<=35.617&&abs(z-approach(x))<.996)return apron(x,z)
 if(x< -23.4)return ringFoot(x,z)
 if(x>39.12||z< -61.62||z>56.33)return null
 for(const s of steps){
   if(abs(x-s[0])<=s[3]*.5&&z>=min(s[1],s[2])&&z<=max(s[1],s[2]))return stairHeight(s,z)
 }
 if(z< -52.219&&abs(x-northFoot(z))<2.11)return foot(steps[0],x,z)
 if(z>47.44&&z<=51.24&&abs(x-19.031)<1.59)return foot(steps[2],x,z)
 if(northLanding(x,z))return deck
 if(z>=-36&&z<=38){
   const d=x-front(z)
   if(d>=-2.2&&d<=13.903){
     if(y>roof+.457||y===undefined&&d>2.334)return roof
     if(d>=0&&d<=2.602&&z>=-25.837&&z<=8.039)return deck
   }
 }
 if(hypot((x-cx)/P,(z-cz)/Q)<=1)return deck
 return ringFoot(x,z)
}
const entrance=z=>abs(z+17.502)<1.28||abs(z+5.133)<1.275||abs(z-4.778)<1.08
function block(x,z,y){
 if(z< -61.62&&z> -76.21&&x> -48.6&&x<10.58)return marshAt(x,z,true)
 if(x< -23.4||x>39.12||z< -53.16||z>49.25)return false
 for(const s of steps)if(abs(x-s[0])<s[3]*.5+.206&&z>=min(s[1],s[2])&&z<=max(s[1],s[2]))
   return abs(x-s[0])>s[3]*.5-.215
 if(northLanding(x,z)){
   return z< -47.188&&x>14.62||x>22.283&&abs(z+46.017)>.861||x<10.873&&z<outer(10.69)||z> -36.177&&x>front(-36)-.105
 }
 if(z>=-36&&z<=38){
   const d=x-front(z)
   if(d>=-2.53&&d<=14.12){
     if(y>roof+.457||y===undefined&&d>2.334){
       if(d< -1.991||d>13.713)return true
       if((z< -35.824&&abs(x-20.447)>1.403)||(z>37.824&&abs(x-19.031)>1.403))return true
       return false
     }
     if(d>=-.196){
       if(z< -25.615||z>7.819||d>2.355)return true
       if(d<.236&&!entrance(z))return true
     }
     if(abs(d+.585)<.461&&benchZ.some(v=>abs(z-v)<1.256))return true
     return false
   }
 }
 if(!turf&&hypot((x-cx)/(U+.123),(z-cz)/(V+.162))<=1)return true
 if(x>=10.685&&x<=22.53&&z>=-47.47&&z<=-35.95)return false
 const r=hypot((x-cx)/P,(z-cz)/Q)
 if(r>.992&&r<1.009)return true
 return false
}
// Each strip creates indexed panels with shared longitudinal seam positions.
// Colors in vertex channel 0 supply contact shadows at the outer stonework.
// Recycle the temporary indexed strips. k.add immediately copies each
// range into its own batch, so no temporary array is held by a mesh.
let scratch
function faces(k,m,fn){
 const {T}=k,s=scratch||{
   p:new Float32Array(3072),u:new Float32Array(2048),c:new Float32Array(3072),
   normal:new Float32Array(3072),I:new Uint16Array(1536),g:new T.BufferGeometry()
 }
 scratch=null
 const {p,u,c,I,normal,g}=s
 let n=0,j=0
 function submit(){
   if(!j)return
   g.setAttribute('position',new T.BufferAttribute(p.subarray(0,n*3),3))
   g.setAttribute('uv',new T.BufferAttribute(u.subarray(0,n*2),2))
   g.setAttribute('color',new T.BufferAttribute(c.subarray(0,n*3),3))
   g.setAttribute('normal',new T.BufferAttribute(normal.subarray(0,n*3),3))
   g.setIndex(new T.BufferAttribute(I.subarray(0,j),1))
   g.computeVertexNormals()
   k.add(g,m)
   n=j=0
 }
 function add(v){
   const a=n*3,b=n++*2
   p[a]=v[0];p[a+1]=v[1];p[a+2]=v[2]
   u[b]=v[3]??v[0];u[b+1]=v[4]??v[2]
   c[a]=c[a+1]=c[a+2]=v[5]??1
 }
 function face(a,b,d,e){
   if(n+4>1024)submit()
   I[j++]=n;I[j++]=n+1;I[j++]=n+2
   if(e){I[j++]=n;I[j++]=n+2;I[j++]=n+3}
   add(a);add(b);add(d);if(e)add(e)
 }
 try{fn(face);submit()}finally{scratch=s}
}
function summer(k,m){
 const {T}=k,wind=k.world?.water?.rippleTexture
 m.water=new T.MeshStandardMaterial({color:0x42bfc9,roughness:.184,metalness:.024,side:T.DoubleSide})
 m.water.userData.noShadow=true
 m.water.onBeforeCompile=s=>{
   s.uniforms.meerClock=k.time||{value:0}
   if(wind)s.uniforms.meerWind={value:wind}
   s.vertexShader='varying vec2 meerLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n meerLocal=uv;')
   s.fragmentShader='uniform float meerClock;varying vec2 meerLocal;\n'+(wind?'#define MEER_WIND\nuniform sampler2D meerWind;\n':'')+s.fragmentShader.replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     vec2 p=meerLocal;
     float t=meerClock*.795;
     vec2 basin=(p-vec2(1.31,-.42))/vec2(18.288,43.434);
     float reach=1.-length(basin);
     float edge=smoothstep(.0,.03,reach);
     float shallow=smoothstep(.172,1.02,basin.y);
     #ifdef MEER_WIND
       // The same small filtered wind field as the rest of the park.
       // Slow cross-currents shear short, bright swimming-pool ripples.
       vec4 roll=texture2D(meerWind,p*.037+t*vec2(.006,.001))-.5;
       vec4 rip=texture2D(meerWind,p.yx*vec2(.231,.068)+roll.ba*.061+t*vec2(.048,-.013),-.36)-.5;
       vec4 fleck=texture2D(meerWind,p*vec2(.288,.431)-roll.ab*.079+t*vec2(-.037,.094),-.14)-.5;
       vec2 w=(.091*rip.gr+.079*fleck.rg+.043*roll.rg)*(.856+.578*roll.b+.233*rip.b);
       vec2 current=roll.ba+.38*rip.ba;
     #else
       vec2 current=vec2(sin(p.y*.87+t),sin(p.x*1.26-t))*.298;
       vec2 w=(vec2(sin(6.*p.x+3.1*p.y+t),cos(p.x*3.2+p.y*7.84-t))+current)*.011;
     #endif
     w*=.337+.663*edge;
     vec3 wave=normalize(vec3(w.x,1.,w.y));
     normal=normalize(mat3(viewMatrix)*wave);
     vec3 ray=normalize((vec4(-normalize(vViewPosition),0.)*viewMatrix).xyz);
     vec3 mirrored=reflect(ray,wave);
     float graze=1.-clamp(dot(-ray,wave),.0,1.);
     float f=.022+.969*pow(graze,4.35);
     vec2 a=p+w*(1.49-1.21*shallow);
     float caustic=sin(8.31*a.x+9.4*a.y+2.*t+4.5*current.x)+cos(8.5*a.y-4.65*a.x-t+4.3*current.y);
     caustic=pow(max(0.,1.-abs(caustic)),4.);
     float falloff=1.-smoothstep(3.,24.,length(vViewPosition));
     vec2 line=abs(fract(a*5.)-.5);
     float tiles=smoothstep(.414,.499,max(line.x,line.y));
     float shelf=shallow*smoothstep(.36,.46,abs(fract((reach+w.x*.34)*16.3)-.5));
     vec3 bed=mix(vec3(.007,.204,.302),vec3(.058,.497,.586),clamp(.25+shallow+.63*(1.-edge),.0,1.));
     bed=mix(bed,vec3(.613,.807,.793),shallow*.36);
     bed=mix(vec3(.012,.103,.147),bed,.44+.56*edge);
     bed*=1.+falloff*(caustic*.359-tiles*.108-shelf*.157)+.113*current.x;
     // Intersect the reflected ray with the elliptical retaining
     // wall in local metres. The gallery, edge and far tree line stay
     // attached to the bank as you walk. No second scene render.
     vec2 d=mat2(.95233357,-.30505864,.30505864,.95233357)*mirrored.xz;
     vec2 outerSize=vec2(23.188,48.81);
     vec2 q=(p-vec2(1.31,-.42))/outerSize,u=d/outerSize;
     float aa=dot(u,u),bb=dot(u,q);
     float distanceToBank=(sqrt(max(.0,bb*bb+aa*(1.-dot(q,q))))-bb)/max(.00000002,aa);
     vec2 hit=p+distanceToBank*d;
     float y=distanceToBank*mirrored.y;
     float gallery=smoothstep(1.42,2.77,hit.x)*(1.-smoothstep(36.62,37.62,abs(hit.y-1.)));
     float mount=sin(.166*hit.x+.08*hit.y)+.38*cos(.493*hit.y-.38*hit.x);
     float treeline=7.9+3.4*mount+1.19*current.y;
     vec3 leaves=mix(vec3(.052,.094,.031),vec3(.154,.203,.096),clamp(.52+.336*mount+current.x,.0,1.));
     vec3 sky=vec3(.474,.693,.882);
     #ifdef NY_SKY_AVAILABLE
       sky=nySky(mirrored,sky,3.13);
     #endif
     vec3 shore=mix(leaves,sky,smoothstep(treeline-1.47,treeline+2.17,y));
     float post=1.-smoothstep(.021,.068,abs(fract(hit.y*.731)-.5));
     vec3 wall=mix(vec3(.043,.071,.083),vec3(.142,.215,.238),clamp(.47+.41*mount+.32*post+current.x,.0,1.));
     wall=mix(wall,vec3(.278,.156,.076),smoothstep(3.64,4.18,y));
     shore=mix(shore,wall,gallery*(1.-smoothstep(4.38,4.79,y)));
     float lip=1.-smoothstep(.036,.294,y);
     shore=mix(shore,vec3(.452,.492,.439),lip);
     diffuseColor.rgb=bed*(1.-.944*f);
     totalEmissiveRadiance+=shore*(.009+.763*f)+bed*.044;
   `)
   k.skyProbe?.(s)
 }
 m.water.customProgramCacheKey=()=>wind?'meer-gottesman-ripples':'meer-gottesman'
}
function materials(k,lod){
 const {T}=k,m={},r=k.rng(27988)
 const schedule=[function foundations(){
   const matte=(color,roughness=.82)=>new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide,roughness})
   m.metal=matte(0x8a8983,.46)
   m.wood=matte(0xab7241,.65)
   m.plaster=matte(0xb4afa2)
   m.grass=matte(0x82933c)
   m.glass=new T.MeshStandardMaterial({color:0x829eab,roughness:.213,metalness:.34,transparent:true,opacity:.375,side:T.DoubleSide,depthWrite:false})
   m.glass.userData.noShadow=true
   if(!turf)summer(k,m)
 }]
 function tile(name,size,period,base,paint,noise=.12){
   schedule.push(function texture(){
     const map=k.tex(size,size,(c,w,h)=>{
       c.fillStyle=base;c.fillRect(0,0,w,h);paint(c,w,h)
       c.globalAlpha=noise
       const chip=document.createElement('canvas');chip.width=chip.height=96
       const b=chip.getContext('2d',{willReadFrequently:true}),d=b.createImageData(96,96)
       for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=255*r();d.data[i+3]=255}
       b.putImageData(d,0,0);c.fillStyle=c.createPattern(chip,'repeat');c.fillRect(0,0,w,h);c.globalAlpha=1
     },true)
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.repeat.setScalar(1/period)
     m[name]=new T.MeshStandardMaterial({map,bumpMap:k.eco?null:map,bumpScale:.051,roughness:.89,vertexColors:true,side:T.DoubleSide})
   })
 }
 tile('stone',384,4.841,'#888478',(c,w,h)=>{
   const palette=['#d8cec0','#d1cabb','#dfd6c6','#d6cfc3','#d8d1c7','#e0d8ca']
   for(let z=0;z<4;z++)for(let x=0;x<4;x++){
     c.fillStyle=palette[floor(6*r())];c.fillRect(x*96+.6,z*96+.6,94.8,94.8)
     c.fillStyle='#fff7eb95';c.fillRect(x*96+.8,z*96+.8,94.4,1)
     c.fillRect(x*96+.8,z*96+.8,1,94.2)
     for(let j=0;j<94;j++){
       c.fillStyle=j%2?'#a7957029':'#fffdf434'
       c.fillRect(x*96+95*r(),z*96+95*r(),r()*4.5,.85+r()*1.4)
     }
   }
 })
 tile('rock',384,3.94,'#5b574f',(c,w,h)=>{
   const palette=['#979289','#83807c','#aaa49a','#a49d89','#79756d','#9f9684','#8f897d']
   for(let j=0;j<13;j++){
     const y=h*j/13,d=h/13,t=4+(j%3),a=w/t
     for(let i=-1;i<t;i++){
       const x=(i+(j%2)*.48)*a
       c.fillStyle=palette[floor(r()*7)];c.fillRect(x+1,y+1,a-1.76,d-1.5)
       c.fillStyle='#cfcdc0b5';c.fillRect(x+1,y+.8,a-2,1.31)
       for(let q=0;q<34;q++){
         c.fillStyle=q%3?'#433e3426':'#e6d8ac33'
         c.fillRect(x+r()*a,y+r()*d,r()*12,1.3*r()+.75)
       }
     }
   }
 },.227)
 tile('slat',384,2.81,'#422e23',(c,w,h)=>{
   for(let i=0;i<18;i++){
     const x=w*i/18,a=w/18
     c.fillStyle=['#98623b','#9c714a','#b7865a','#ad794b'][floor(r()*4)]
     c.fillRect(x+.81,0,a-1.62,h)
     for(let j=0;j<40;j++){
       c.fillStyle=j%3?'#6741223a':'#eec49b4f'
       c.fillRect(x+r()*a,r()*h,.31+r(),28+r()*120)
     }
   }
 })
 tile('path',256,1.842,'#817c73',(c,w,h)=>{
   for(let i=0;i<2453;i++){
     c.fillStyle=i%2?'#51463b4b':'#ccc4b773';c.fillRect(r()*w,r()*h,.43+r()*1.81,.72+r()*1.46)
   }
 },.256)
 tile('meadow',384,4.41,'#849847',(c,w,h)=>{
   for(let i=0;i<3054;i++){
     c.fillStyle=['#adb45b8c','#c4aa5577','#7f8e4d91','#4057238d','#72af554e'][floor(r()*5)]
     c.fillRect(w*r(),h*r(),r()*7.6+.79,2+r()*6)
   }
 },.183)
 schedule.push(function grating(){
   // Opaque mipmapped coverage. Only a single texture is needed for the
   // steel web, with light catching the tops of the bearing bars.
   const map=k.tex(384,384,(c,w,h)=>{
     c.fillStyle='#505759';c.fillRect(0,0,w,h)
     for(let i=0;i<16;i++){
       const y=i*24
       c.fillStyle='#282d31';c.fillRect(0,y+3.6,w,6.8)
       c.fillStyle='#adada2';c.fillRect(0,y,w,3.6)
       c.fillStyle='#d8d6c6';c.fillRect(0,y,w,1.21)
     }
     for(let i=0;i<64;i++){
       const x=6*i
       c.fillStyle='#303638';c.fillRect(x+2.8,0,1.346,h)
       c.fillStyle=i%3?'#a8aaa5':'#999e99';c.fillRect(x,0,2.8,h)
       c.fillStyle='#e8e7d9';c.fillRect(x,0,1.19,h)
     }
     for(let i=0;i<2;i++){
       c.fillStyle='#4c5359';c.fillRect(0,i*(h-4),w,4)
       c.fillStyle='#b3b4aa';c.fillRect(0,i*(h-4)+.43,w,2.07)
     }
     // Rounded washers sit in small dark recesses along the galvanized
     // tie plates. Paint the outline at full scale, then mip the whole
     // face to keep the closely spaced bars stable under a moving eye.
     for(let i=0;i<3;i++){
       const x=i*(w-7)*.5
       c.fillStyle='#acaea5';c.fillRect(x,0,7,h)
       c.fillStyle='#5f6666';c.fillRect(x,0,1,h)
       c.fillStyle='#d9d9d3';c.fillRect(x+1,0,1,h)
       for(let j=0;j<4;j++){
         const y=j*96+27
         c.fillStyle='#464a47';c.beginPath();c.arc(x+3.81,y+.64,2.699,0,TAU);c.fill()
         c.fillStyle='#dbd9c9';c.beginPath();c.arc(x+3.34,y,2.169,0,TAU);c.fill()
         c.fillStyle='#666964';c.fillRect(x+2.31,y-.716,2.239,1.717)
       }
     }
     const stain=k.rng(70121900)
     for(let j=0;j<179;j++){
       const x=6*floor(stain()*64),y=stain()*h
       c.fillStyle=stain()<.463?'#d6d5c759':'#5947354e'
       c.fillRect(x,y,2.839,2+stain()*19)
     }
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping
   m.grid=new T.MeshStandardMaterial({map,color:0xe7e8e6,roughness:.638,metalness:.119,vertexColors:true,side:T.DoubleSide})
   m.iron=new T.MeshStandardMaterial({color:0x454d50,metalness:.219,roughness:.482,vertexColors:true,side:T.DoubleSide})
   m.iron.userData.meerEdge=true
 })
 schedule.push(function tilework(){
   // Glazed ceramic tile and raised lettering on the north entry wall.
   const map=k.tex(768,384,(c,w,h)=>{
     const dye=['#1d5144','#245d4d','#225747','#2b604d','#1c4b41','#295b49']
     c.fillStyle='#102d28';c.fillRect(0,0,w,h)
     for(let j=0;j<12;j++)for(let i=0;i<48;i++){
       const x=i*16,y=j*32
       c.fillStyle=dye[floor(r()*6)];c.fillRect(x+.48,y+.56,15.06,30.98)
       c.fillStyle='#79ae8d45';c.fillRect(x+.58,y+.74,1,29.1);c.fillRect(x+1.39,y+.76,13.8,.96)
     }
     c.textAlign='center';c.textBaseline='middle'
     for(const [label,font,y] of [['THE DAVIS CENTER','600 43px Arial',133],['AT THE HARLEM MEER','500 22px Arial',177]]){
       c.font=font;c.fillStyle='#17362f';c.fillText(label,w/2+1.2,y+2.5)
       c.fillStyle='#f6f5e7';c.fillText(label,w/2,y)
     }
   },true)
   m.ceramic=new T.MeshStandardMaterial({map,bumpMap:k.eco?null:map,bumpScale:.032,roughness:.36,vertexColors:true,side:T.DoubleSide})
 })
 schedule.push(function mesh(){
   const map=k.tex(128,128,(c,w,h)=>{
     c.strokeStyle='#232625';c.lineWidth=1.45
     for(let i=-4;i<=8;i++){
       c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+128,128);c.stroke()
       c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32-128,128);c.stroke()
     }
   },true)
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(3.772)
   // Premultiplied coverage keeps oblique chain-link sections stable.
   m.mesh=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,opacity:.827,depthWrite:false})
   m.mesh.forceSinglePass=true
   const grate=k.tex(256,64,(c,w,h)=>{
     c.fillStyle='#aaa79a';c.fillRect(0,0,w,h)
     for(let j=0;j<11;j++){
       const x=w*j/11
       c.fillStyle='#e7e2d9';c.fillRect(x,0,21.8,64)
       c.fillStyle='#666965';c.fillRect(x+6.2,6.1,8.5,21);c.fillRect(x+6.2,35.1,8.5,21)
     }
   },true)
   grate.wrapS=grate.wrapT=T.RepeatWrapping
   m.grate=new T.MeshStandardMaterial({map:grate,roughness:.826,side:T.DoubleSide})
   m.mesh.userData.noShadow=true
   k.shared.davis=m
 })
 k.phases(...schedule)
 return m
}
function layout(k,m,lod){
 const {box,group,rod}=k,near=lod===0,far=lod===2,thin=lod||k.eco
 const metal=0x343d40,copper=0x846443,steel=0xaab2ae,sand=0xd0cbbc,oak=0xa67349
 const n=far?44:thin?96:168
 const line=(count,a,b,fn=(x=>x))=>Array.from({length:count+1},(_,j)=>fn(lerp(a,b,j/count),j))
 const at=(x,y,z,t=1)=>[x,y,z,x,z,t]
 function ribbon(mat,path,low,high){
   faces(k,mat,q=>{
     let total=0
     for(let i=1;i<path.length;i++){
       const [x,z]=path[i-1],[u,v]=path[i],d=total+hypot(x-u,z-v)
       const p=(x,z,t,y)=>[x,typeof y==='function'?y(x,z):y,z,t,typeof y==='function'?y(x,z):y,y===low?.64:.955]
       q(p(x,z,total,low),p(u,v,d,low),p(u,v,d,high),p(x,z,total,high))
       total=d
     }
   })
 }
 function band(mat,times,from,to){
   faces(k,mat,q=>{
     for(let i=1;i<times.length;i++)q(from(times[i-1]),from(times[i]),to(times[i]),to(times[i-1]))
   })
 }
 function rail(path,y,h=1.064,fill=true,w=.029){
   const yAt=(x,z)=>typeof y==='function'?y(x,z):y
   for(let j=0;j<path.length;j++){
     const [x,z]=path[j],a=yAt(x,z)
     if(j){
       const [u,v]=path[j-1],b=yAt(u,v)
       rod(x,a+h,z,u,b+h,v,w,metal,5)
       if(near)rod(x,a+.086,z,u,b+.086,v,w*.698,metal,4)
     }
     if(near||j%2===0||j===path.length-1)box(x,a+h*.5,z,.041,h,.047,metal)
   }
   if(near&&fill)ribbon(m.mesh,path,(x,z)=>yAt(x,z)+.084,(x,z)=>yAt(x,z)+h)
 }
 function basin(){
   const ring=[...line(n,0,TAU),TAU-Math.acos((10.685-cx)/P),TAU+Math.asin((-36-cz)/Q)].sort((a,b)=>a-b),base=turf?deck:pool
   const outer=ring.map(t=>ellipse(t))
   const atlas=(t,y,a=0,d=0,c=1)=>at(cx+(U+a)*cos(t),y,cz+(V+d)*sin(t),c)
   faces(k,turf?m.meadow:m.water,q=>{
     for(let j=1;j<ring.length;j++)q([cx,base,cz,cx,cz],atlas(ring[j],base),atlas(ring[j-1],base))
   })
   const inset=near?.458:0
   band(m.stone,ring,t=>atlas(t,deck,inset,inset),t=>atlas(t,deck,P-U,Q-V,.789))
   ribbon(m.rock,outer,(x,z)=>min(deck-.061,ground(x,z)-.36),deck-.071)
   ribbon(m.plaster,outer,deck-.071,deck)
   if(!turf)band(m.plaster,ring,t=>atlas(t,pool-.028,0,0,.69),t=>atlas(t,deck))
   if(!near)return
   band(m.plaster,ring,t=>atlas(t,deck),t=>atlas(t,deck,.177,.177))
   faces(k,m.grate,q=>{
     let s=0
     for(let i=1;i<ring.length;i++){
       const a=ring[i-1],b=ring[i]
       const l=atlas(a,deck,.177,.177),r=atlas(b,deck,.177,.177)
       const u=atlas(a,deck,.396,.396),v=atlas(b,deck,.396,.396)
       const d=s+hypot(l[0]-r[0],l[2]-r[2])*1.753
       l[3]=u[3]=s;r[3]=v[3]=d
       l[4]=r[4]=0;u[4]=v[4]=1
       q(l,r,v,u);s=d
     }
   })
   band(m.plaster,ring,t=>atlas(t,deck,.396,.396),t=>atlas(t,deck,inset,inset))
 }
 function enclosure(){
   const a=Math.asin((38-cz)/Q),b=TAU-Math.acos((10.685-cx)/P)
   const ring=line(near?103:49,a,b,t=>ellipse(t,P-.069,Q-.071))
   rail(ring,deck,1.824,true,.032)
   // Crowd control at the north entrance and service landing.
   rail([[10.691,-47.407],[10.691,outer(10.691)+.265]],deck,1.781)
   rail([[14.832,-47.406],[16.771,-47.406],[18.635,-47.406],[20.812,-47.406],[22.479,-47.406],[22.479,-47.09]],deck,1.066)
   rail([[22.479,-44.944],[22.479,-42.952],[22.479,-40.462],[22.479,-38.291],[22.479,-36]],deck,1.066)
   if(!near)return
   k.phases(function lakeside(){chairs(0,18)},function courtside(){chairs(18,39)})
 }
 function stairs(){
   for(let [j,s] of steps.entries()){
     const [x,a,b,w,N]=s,L=(b-a)/N,y=stairBottom(s),t=stairAt(s,N)
     if(near)for(let i=1;i<=N;i++){
       const z=a+L*(i-.5),h=stairAt(s,i)
       box(x,h-.113,z,w,.226,abs(L),sand)
       box(x,h-.046,z-.498*L,w-.1,.048,.011,0x7d7971)
       if(i%3===1)box(x,h+.004,z-.412*L,w-.043,.009,.035,steel)
     }
     for(let d of sides){
       const l=x+w*.5*d
       if(near){
         rod(l,y+.962,a,l,t+.962,b,.033,steel)
         for(let i=0;i<=N;i+=5)box(l,stairAt(s,i)+.452,a+L*i,.046,.977,.051,steel)
       }
       const path=line(13,a,b,z=>[l+d*.057,z])
       ribbon(m.rock,path,(x,z)=>min(y-.4,ground(x,z)-.34),(x,z)=>lerp(y,t,(z-a)/(b-a))+.048)
     }
     if(!near)band(m.stone,[a,b],z=>[x-w/2,lerp(y,t,(z-a)/(b-a)),z],z=>[x+w/2,lerp(y,t,(z-a)/(b-a)),z])
     if(j!==1){
       const path=line(17,a,j===0?-61.62:51.24),p=(z,d)=>{
         const u=(j===0?northFoot(z):x)+w*d*.5
         return [u,foot(s,u,z),z]
       }
       band(m.stone,path,z=>p(z,-1),z=>p(z,1))
     }
   }
   const end=-47.415,edge=x=>min(-36,outer(x))
   const lip=[10.685,...line(n,0,TAU).filter(a=>a>TAU-Math.acos((10.685-cx)/P)&&a<TAU+Math.asin((-36-cz)/Q)).map(a=>cx+P*cos(a)),front(-36),22.53]
   band(m.stone,lip,x=>[x,deck,end],x=>[x,deck,edge(x)])
   ribbon(m.rock,[[10.685,edge(10.685)],[10.685,end],[14.843,end],[22.53,end],[22.53,-36]],(x,z)=>min(deck-.038,ground(x,z)-.339),deck)
 }
 function roofline(){
   const times=line(near?74:37,-36,38)
   const path=(f,d=0)=>times.map(z=>[f(z)+d,z])
   const pt=(f,d=0,y=roof,t=1)=>z=>at(f(z)+d,y,z,t)
   // The guard follows the entire cantilever. The planted zone bulges
   // towards the tips and pulls back at the center of the terrace.
   const garden=z=>front(z)+3.402+1.074*cos(z*.139)
   band(m.stone,times,pt(upper),pt(garden,0,roof,.785))
   band(m.meadow,times,pt(garden,0,roof+.089),pt(rear,0,roof+.381))
   ribbon(m.rock,path(garden),roof-.016,roof+.091)
   ribbon(m.rock,path(rear),(x,z)=>ground(x,z)-.36,roof+.381)
   ribbon(m.metal,path(upper),under,roof)
   ribbon(m.slat,path(upper,.014),under-.021,under+.066)
   for(let z of [-36,38]){
     const a=upper(z),b=rear(z)
     ribbon(m.rock,[[front(z),z],[b,z]],(x,z)=>min(deck-.26,ground(x,z)-.31),roof)
     ribbon(m.metal,[[a,z],[front(z),z]],under,roof)
     faces(k,m.meadow,q=>q([garden(z),roof,z],[b,roof,z],[b,roof+.381,z],[garden(z),roof+.089,z]))
     const t=steps[z>0?2:1],l=t[0]-1.59,r=t[0]+1.59
     rail(line(2,a,l,x=>[x,z]),roof)
     rail(line(6,r,b,x=>[x,z]),roof)
   }
   rail(line(near?44:25,-36,38,z=>[upper(z)+.068,z]),roof)
   rail(line(near?39:19,-36,38,z=>[rear(z)-.09,z]),roof+.371)
   band(m.slat,times,pt(upper,0,under,.934),pt(front,3.28,under,.632))
   if(!near)return
   // Applied hour indices on the north masonry. Every hand
   // stands clear of the stone to cast its own shadow in oblique light.
   const X=24.416,Y=10.351,Z=-36.079
   for(let i=0;i<12;i++){
     const a=i*PI/6,x=X-sin(a)*.728,y=Y+cos(a)*.728
     box(x,y,Z+.032,i%3?.039:.056,i%3?.129:.181,.06,0x212c2c,0,0,a)
   }
   for(const [angle,len,w,offset] of [[-.9425,.431,.061,0],[1.257,.59,.041,-.032]]){
     box(X-sin(angle)*len*.397,Y+cos(angle)*len*.397,Z+offset,w,len*1.209,.024,0x172322,0,0,angle)
   }
   rod(X,Y,Z+.061,X,Y,Z-.059,.074,metal,18)
   rod(X,Y,Z-.049,X,Y,Z-.074,.031,copper,12)
   // Douglas fir ribs turn with the glazed curtain rather than running
   // parallel along the full length of the curved facade.
   for(let i=1;i<times.length;i++){
     const a=times[i-1],z=times[i],x=front(z)
     for(let [u,v] of [[upper(z)+.113,x-.129],[x+.122,x+(z<8&&z> -25.8?2.434:.18)]]){
       if(v-u<.251)continue
       box((u+v)/2,under-.064,z,v-u,.113,.068,i%3?0xa47349:0xb07d56)
       if(u>x){
         const start=front(a)+.182,ang=-atan2(z-a,v-start)
         box((v+start)/2,under-.045,(a+z)/2,hypot(v-start,z-a),.077,.046,0x936340,ang)
       }
     }
   }
   // Narrow leading edge, fascia shadow gap and lights in the wood soffit.
   for(let j=1;j<times.length;j++){
     const a=times[j-1],b=times[j]
     rod(upper(a)-.011,roof-.047,a,upper(b)-.011,roof-.047,b,.041,steel,5)
     const z=(a+b)*.5
     if(j%3===1){
       box(front(z)-1.21,under-.015,z,.18,.016,.19,metal)
       box(front(z)-1.21,under-.026,z,.135,.012,.146,0xe9cf9f)
     }
   }
 }
 function curtain(){
   // A real walk-through frontage at the public seating gallery.
   const times=line(near?54:27,-36,38)
   const cuts=[-29.148,-25.837,-18.97,-16.034,-6.619,-3.647,3.531,6.025,8.039]
   const cells=[...times.filter(z=>!entrance(z)&&cuts.every(v=>abs(z-v)>.407)),...cuts].sort((a,b)=>a-b)
   const inset=z=>z> -25.836&&z<8.038?2.602:.261
   const depth=(f,y)=>z=>[front(z)+f,y,z]
   const H=under-deck
   ribbon(m.rock,line(24,-25.837,8.039,z=>[front(z)+2.602,z]),deck-.071,under+.017)
   for(const z of [-25.837,8.039])ribbon(m.rock,[[front(z),z],[front(z)+2.602,z]],deck-.071,under)
   band(m.stone,line(51,-25.837,8.039),depth(-.065,deck+.012),depth(2.602,deck+.012))
   function glazing(start,end){
   for(let j=start;j<end;j++){
     const a=cells[j-1],b=cells[j],z=(a+b)*.5,d=inset(z)
     const X=front(a),Y=front(b),x=(X+Y)*.5,L=hypot(X-Y,b-a),theta=atan2(Y-X,b-a)
     const passage=entrance(z)&&z> -25.837&&z<8.039
     const inside=d>2,edge=z>9&&z<15||z>27.23||z< -29.4
     if(z< -29.38){
       const p=(x,v,h,c)=>[x-.022,deck+h,v,(v+36)/6.852,h/H,c]
       faces(k,m.ceramic,q=>{
         q(p(X,a,0,.569),p(X,a,H,1),p(Y,b,H,1),p(Y,b,0,.569))
       })
       continue
     }
     if(!inside)ribbon(edge?m.rock:m.metal,[[X+d,a],[Y+d,b]],deck-.089,under+.024)
     if(near){
       box(X,deck+H*.5,a,.137,H,.07,metal,theta)
       box(X-.076,deck+H*.5,a,.024,H-.054,.051,steel,theta)
       for(let h of [H-.064,2.937,...(passage?[]:[.044])])box(x,deck+h,z,.114,.082,L+.031,metal,theta)
       if(!passage&&inside&&L>.88)box(x,deck+.94,z,.061,.038,L,steel,theta)
     }
     if(edge&&near&&!inside){
       for(let t=0;t<8;t++)box(lerp(X,Y,t/8)+.083,deck+H*.5,lerp(a,b,t/8),.153,H-.054,.091,
         [0x2d4a36,0x596443,0x2f4b3d,0x53624a][(j+t)%4],theta)
     }else{
       const lo=deck+(passage?2.937:0)
       if(inside)ribbon(m.glass,[[X,a],[Y,b]],lo,under)
       else{
         const color=0x2d424c+0x020202*((j*5)%6)
         box(x+.121,deck+H*.5,z,.095,H,L+.01,color,theta)
       }
       if(passage&&near){
         group(X,deck,a,theta,()=>{
           box(0,1.453,.034,.149,2.903,.084,metal)
           box(-.083,1.236,.068,.043,.645,.033,steel)
           box(0,1.453,L,.149,2.903,.084,metal)
           box(-.083,1.236,L-.035,.043,.645,.033,steel)
         })
       }
     }
   }
   }
   function furniture(){
   if(!near)return
   for(let z of [-24.81,-20.67,-14.68,-11.31,-8.25,-2.185,1.65,7.13]){
     // Wall benches, light timber slats and trapezoid supports.
     const x=front(z)+2.137,a=atan2(front(z+.51)-front(z-.51),1.02)
     group(x,deck+.01,z,a,()=>{
       for(let i=-2;i<=2;i++)box(.116*i,.474,0,.108,.057,1.96,oak)
       for(let v of [-.769,.769])box(.041,.246,v,.455,.444,.055,metal)
       box(.261,1.489,0,.037,.827,.533,0x2f543e)
       for(let i=0;i<3;i++)box(.233,1.59-.076*i,0,.017,.024,.357,0xd3d6c3)
     })
   }
   for(let z of benchZ){
     const x=front(z)-.565,a=atan2(front(z+.54)-front(z-.54),1.08)
     group(x,deck,z,a,()=>{
       for(let j=-2;j<=2;j++)box(.108*j,.481,0,.092,.063,2.316,oak)
       for(let v of [-.85,.85])box(0,.242,v,.463,.444,.081,metal)
     })
     const [u,v]=world(x-.146,z)
     ;(k.parent.userData.diners??=[]).push([u,v,A+a-PI*.5,deck,.49,false,0,false])
   }
   }
   const split=floor(cells.length*.5)
   k.phases(function northWall(){glazing(1,split)},function southWall(){glazing(split,cells.length)},furniture)
 }
 function chairs(start,end){
   const pale=0xe1e3d8
   for(let i=start;i<end;i++){
     if(i===7||i===21||i===31||i===38)continue
     const a=PI-1.127+i*.051,x=cx+(P-.981)*cos(a),z=cz+(Q-1.168)*sin(a)
     const yaw=atan2(-cos(a)/P,-sin(a)/Q)
     group(x,deck,z,yaw,()=>{
       box(0,.44,0,.552,.057,.488,pale)
       for(let s of sides){
         box(s*.227,.223,.197,.061,.432,.06,pale,.0,-.13,-s*.038)
         box(s*.227,.21,-.187,.061,.452,.064,pale,.0,.185,-s*.038)
         box(s*.254,.612,-.031,.059,.059,.456,pale)
         box(s*.243,.506,.142,.05,.165,.05,pale)
       }
       box(0,.515,-.219,.505,.162,.052,pale,0,-.15)
       for(let j=-2;j<=2;j++)box(.101*j,.718,-.247,.073,.282,.067,pale,0,-.142)
       box(0,.838,-.259,.511,.083,.069,pale,0,-.146)
     })
     if(i%3===0){
       const [u,w]=world(x,z)
       ;(k.parent.userData.diners??=[]).push([u,w,yaw+A,deck,.462,false,0,false])
     }
   }
 }
 // A single smooth bend per handrail. The end collars meet the deck,
 // avoiding overlapping cylinder faces halfway down the wet leg.
 function handrail(){
   if(k.shared.davisHandrail)return k.shared.davisHandrail
   const {T}=k,g=new T.BufferGeometry(),p=[],n=[],I=[],N=8
   function ring(y,z,ny,nz){
     const q=p.length/3
     for(let j=0;j<N;j++){
       const a=j*TAU/N,x=cos(a),u=sin(a)*ny,v=sin(a)*nz
       p.push(x*.027,y+u*.027,z+v*.027)
       n.push(x,u,v)
       if(!q)continue
       const i=q+j,l=q+(j+1)%N
       I.push(i-N,i,l,i-N,l,l-N)
     }
   }
   ring(-.151,.449,0,1)
   for(let i=0;i<=12;i++){
     const a=PI*i/12,y=.244*sin(a),z=.393*cos(a)
     const ny=.393*sin(a),nz=.244*cos(a),d=hypot(ny,nz)
     ring(.661+y,.056+z,ny/d,nz/d)
   }
   ring(.019,-.337,0,-1)
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setIndex(I)
   return k.shared.davisHandrail=g
 }
 function equipment(){
   if(turf)return
   k.phases(function eastGuards(){guards([1.091,2.319])},
     function westGuards(){guards([3.642,5.295])},ladders)
 }
 function guards(angles){
   for(let a of angles){
     const x=cx+(U+1.084)*cos(a),z=cz+(V+1.13)*sin(a)
     const yaw=atan2(-cos(a)/U,-sin(a)/V)
     group(x,deck,z,yaw,()=>{
       const red=0xd34421,white=0xe4e5db
       box(0,1.416,-.049,.624,.083,.599,red)
       box(0,1.657,-.331,.586,.48,.066,red,0,-.157)
       box(0,.954,.284,.631,.073,.372,red)
       for(let s of sides){
         rod(.279*s,.057,-.351,.243*s,1.461,-.26,.035,steel,6)
         rod(.279*s,.057,.343,.243*s,1.461,.17,.035,steel,6)
       }
       if(!near)return
       for(let s of sides){
         for(let v of [-1,1])rod(.285*s,.064,v*.347,.285*s,.064,v*.347+.056,.064,metal,6)
         rod(.28*s,1.435,.157,.28*s,1.634,.157,.027,steel,5)
         rod(.28*s,1.634,.157,.28*s,1.634,-.343,.027,steel,5)
       }
       for(let j=0;j<4;j++)box(0,.19+.236*j,-.34+j*.013,.554,.061,.126,red)
       // High-visibility rescue tube, flotation handle and shade ribs.
       box(.32,1.017,-.037,.118,1.088,.154,red,0,.074)
       box(.382,1.091,-.037,.009,.104,.15,white)
       box(.384,1.091,-.037,.009,.244,.07,white)
       box(-.315,1.588,-.263,.033,2.58,.032,steel)
       const fabric=k.shared.davisCanopy??=new k.T.MeshLambertMaterial({color:0xf87209,side:k.T.DoubleSide,vertexColors:true})
       const pt=(i,r,y,c)=>[r*cos(i*TAU/8)-.22,y,r*sin(i*TAU/8)-.169,0,0,c]
       faces(k,fabric,q=>{
         for(let i=0;i<8;i++){
           q(pt(0,0,3.056,1.11),pt(i,.593,2.946,.95),pt(i+1,.593,2.946,.95))
           q(pt(i,.593,2.946,.95),pt(i,.948,2.792,.834),pt(i+1,.948,2.792,.768),pt(i+1,.593,2.946,.95))
           rod(-.22,3.023,-.169,...pt(i,.948,2.786,.9).slice(0,3),.008,steel,4)
         }
       })
       const [u,v]=world(x,z)
       ;(k.parent.userData.diners??=[]).push([u,v,yaw+A,deck+.958,.486,false,0,false])
     })
   }
 }
 function ladders(){
   if(!near)return
   const tube=handrail()
   for(let a of [.118,1.712,2.867,4.315,5.893]){
     const [x,z]=ellipse(a,U+.007,V+.007),yaw=atan2(-cos(a)/U,-sin(a)/V)
     group(x,deck,z,yaw,()=>{
       for(let s of sides){
         const u=.361*s
         group(u,0,0,0,()=>k.add(tube,steel))
         rod(u,.006,-.337,u,.046,-.337,.084,steel,9)
       }
       box(0,-.047,.46,.754,.052,.181,steel)
     })
   }
 }
 function circulation(){
   const xs=line(21,22.53,35.617)
   const pt=(x,d)=>{
     const z=approach(x)+d*.993
     return [x,apron(x,z),z]
   }
   for(let side of sides){
     band(m.stone,xs,x=>pt(x,side<0?side:0),x=>pt(x,side<0?0:side))
     ribbon(m.rock,xs.map(x=>[x,approach(x)+side*.993]),(x,z)=>ground(x,z)-.249,apron)
   }
   if(near){
     const bar=xs.filter((_,j)=>j%3===0)
     rail(bar.map(x=>[x,approach(x)-.947]),apron,.964,false,.025)
     for(let j=0;j<2;j++){
       const x=22.601,z=approach(x)+(j?1:-1)*1.059
       box(x,deck+.616,z,.128,1.232,.123,metal)
       box(x,deck+1.003,z,.146,.104,.125,steel)
     }
   }
   const trailAt=(i,d)=>{const [x,z,n,l]=trail[i],a=x+d*n,b=z+d*l;return [a,ground(a,b)-.071,b]}
   const path=trail.map((_,i)=>i)
   // Lower than the visitor-center paving. Small chamfered earth shoulders
   // settle the serpentine course into the natural fall of the slope.
   if(near){
     const edge=d=>i=>{
       const [x,y,z]=trailAt(i,d)
       return [x,y-(abs(d)>1.49?.168:0),z,x,z,abs(d)>1.49?.59:.876]
     }
     for(let d of [-1.51,-1.43,-.804,0,.804,1.43]){
       const e=d===-1.51?-1.43:d===-1.43?-.804:d===-.804?0:d===0?.804:d===.804?1.43:1.51
       band(d===-1.51||d===1.43?m.rock:m.path,path,edge(d),edge(e))
     }
   }else band(m.path,path,i=>trailAt(i,-1.49),i=>trailAt(i,1.49))
 }
 function promenade(){
   const last=spans.length-1
   const pt=(i,d,h=0,lit=1)=>{
     const {x,z,n,l,s}=spans[i],u=x+n*d,v=z+l*d
     return [u,marshDeck(u,v,s)+h,v,d/1.618,s/1.618,lit]
   }
   const path=spans.map((_,i)=>i)
   if(near){
     const cross=[-1.618,-1.382,-.54,.54,1.382,1.618]
     const tint=(d,j)=>(abs(d)>1.52?.417:abs(d)>1?.812:1)*(.962+.042*sin(.812*j+d)+.031*cos(j*3.477-d))
     for(let i=1;i<cross.length;i++){
       const a=cross[i-1],b=cross[i]
       band(m.grid,path,j=>pt(j,a,0,tint(a,j)),j=>pt(j,b,0,tint(b,j)))
     }
     band(m.iron,path,i=>pt(i,1.618,-.145,.35),i=>pt(i,-1.618,-.145,.35))
   }else band(m.iron,path,i=>pt(i,-1.618),i=>pt(i,1.618))
   for(const j of [0,last]){
     faces(k,m.iron,q=>q(pt(j,-1.618),pt(j,1.618),pt(j,1.618,-.17,.52),pt(j,-1.618,-.17,.52)))
   }
   for(const side of sides){
     const d=1.569*side
     // The galvanized deck rests on a timber fascia. Use a single
     // lengthwise slat for each bay. The guard cap follows the same
     // station normals as the uprights so the mitres close on bends.
     const outer=i=>pt(i,side*1.618,near?-.026:-.146,.36)
     band(m.iron,path,outer,i=>pt(i,side*1.618,.006))
     const post=i=>pt(i,d)
     if(near)faces(k,m.slat,quad=>{
       // Lateral offset, height, grain coordinate and ambient exposure.
       const shape=[[-.042,1.058,-.018,.521],[-.034,1.051,.011,.394],
          [.034,1.051,-.011,.394],[.042,1.058,.018,.521],
          [.042,1.103,.059,.797],[.033,1.113,.044,1.087],
          [-.033,1.113,-.044,1.087],[-.042,1.103,-.059,.797]]
       const plank=2.81/18
       for(let i=1;i<=last;i++){
         const j=(5*i+(side>0?2:11))%18,offset=(j+.5)*plank
         const wet=.793+.127*cos(.853*i+side)
         function fascia(n,lower){
           const p=pt(n,side*1.618,lower?-.146:-.026)
           p[3]=offset+(lower?-.057:.057);p[4]=spans[n].s
           p[5]=wet*(lower?.387:.822)
           return p
         }
         quad(fascia(i-1,true),fascia(i,true),fascia(i,false),fascia(i-1,false))
         if(i<2||i===last)continue
         const grip=(n,a,end)=>{
           const {x,z,l,n:u,s}=spans[n],[r,h,t,shade]=shape[a]
           const y=marshDeck(x+u*d,z+l*d,s)
           return [x+u*(d+r),y+h,z+l*(d+r),offset+(end?r:t),
             end?h:s*1.382+.31*i,shade*(.913+.088*sin(i*2.569))]
         }
         for(let a=0;a<8;a++){
           const b=(a+1)%8
           quad(grip(i-1,a),grip(i,a),grip(i,b),grip(i-1,b))
         }
         if(i===2||i===last-1){
           const edge=i===2?1:i
           for(let a=1;a<7;a++)quad(grip(edge,0,true),grip(edge,a,true),grip(edge,a+1,true))
         }
       }
     })
     for(let i=1;i<last;i++){
       const {n,l}=spans[i],angle=atan2(-l,n),[x,y,z]=post(i)
       if(near&&i%3===1&&i>3&&i<last-3){
         const [a,,b]=pt(i,side*1.334)
         box(a,(y+3.488)*.5,b,.134,y-3.488,.158,m.iron,angle)
         box(a,y-.208,b,.454,.127,.169,m.iron,angle)
       }
       if(near||i%2)box(x,y+.516,z,.061,1.102,.054,m.iron,angle)
       if(near&&i!==1){
         box(x,y+.041,z,.098,.082,.103,m.iron,angle)
         if(i%3===0||i===last-1)box(x,y+1.044,z,.077,.026,.091,m.iron,angle)
       }
     }
     const rail=path.slice(1,-1)
     band(m.iron,rail,i=>pt(i,d,.011,.49),i=>pt(i,d,near?.122:.146))
     if(near){
       for(let j=0;j<6;j++){
         const y=.213+j*.144
         band(m.iron,rail,i=>pt(i,d,y,.826),i=>pt(i,d,y+.011,1.297))
       }
     }else band(m.iron,rail,i=>pt(i,d,1.03),i=>pt(i,d,1.113))
   }
 }
 function rushes(){
   if(!near)return
   const r=k.rng(719)
   // Preserve RNG order while limiting the amount of blade geometry
   // assembled in a single cold visit.
   const count=thin?36:79,stages=[]
   for(let i=0;i<count;i+=20){
     const first=i,last=min(i+20,count)
     stages.push(function bankRushes(){tufts(first,last)})
   }
   k.phases(...stages)
   function tufts(first,last){
     faces(k,m.grass,q=>{
       for(let i=first;i<last;i++){
         const j=6+floor(r()*28),{x,z,n,l}=spans[j]
         const side=i%2&&!(j>14&&j<24)||j>29?1:-1
         const d=side*(2.117+r()*(side===1?1.09:.312)),s=(r()-.5)*1.731
         const a=x+n*d-l*s,b=z+l*d+n*s,h=ground(a,b)-.231
         const H=.834+r()*.767
         if(i%3===1){
           const v=a+n*.079,w=b+l*.079
           rod(a,h,b,v,h+H,w,.0122,0x808942,4)
           rod(v-.002,h+H-.048,w,v+.006,h+H+.174,w,.028,0x593b29,5)
         }
         for(let k=0;k<(thin?7:12);k++){
           const phi=r()*TAU,X=cos(phi),Z=sin(phi),y=H*(.476+.464*r())
           const width=.011+r()*.014,flex=.091+r()*.185
           const p=(v,j,t,w)=>[a+X*v+Z*t,h+y*j,b+Z*v-X*t,0,0,w]
           const f=p(.072+flex*.315,.682,width*.674,.813),g=p(.072+flex*.315,.682,-width*.674,.813)
           q(p(.035,0,width,.235),p(.035,0,-width,.235),g,f)
           q(f,g,p(flex+.099,1,0,.91+r()*.79))
         }
       }
     })
   }
 }
 function planting(){
   if(!near||!window.CityBotanical)return
   const g=CityBotanical(k,{name:'Davis meadow',seed:1993}),r=k.rng(7461)
   const flowers=[0x7a6598,0xb17845,0xede2af,0xe1a844,0x9a9c4a]
   for(let i=0;i<(thin?326:593);i++){
     const z=-35.3+72.65*r(),a=front(z)+4.183+1.074*cos(z*.139),v=r()
     const x=lerp(a,rear(z)-.65,v),y=roof+.092+v*.282
     const h=1.18+r()*.97,w=h*(1.01+r()*.45)
     const lane=cos(z*.481+x*.736)+sin(x*.471-z*.27)
     if(lane<-.211)g.add('grass',x,y,z,w,h*(.266+r()*.243),0xd4bc76,{foliage:lane<-.976?'gold':'silver'})
     else if(lane>1.293)g.add('laurel',x,y,z,h,h*(.544+r()*.318))
     else g.add('perennial',x,y,z,w,h*(.34+r()*.262),flowers[floor(r()*5)])
   }
   for(let i=0;i<(thin?177:331);i++){
     const a=2.32+r()*2.769,d=2.658+r()*3.18
     const [x,z]=ellipse(a,P+d,Q+d),h=1.26+r()*.92
     if(trace.some(([u,v])=>(x-u)**2+(z-v)**2<6.22))continue
     g.add(i%3===0?'grass':i%4===0?'oakleaf':'laurel',x,ground(x,z)-.192,z,h,h*(.382+r()*.42))
   }
   // Mixed rush beds, interrupted by open water at the overlook. They
   // share the same species batches as the roof meadow.
   for(let j=5;j<35;j++)for(const side of sides){
     if(side===1&&j>14&&j<23)continue
     if(side===-1&&j>30)continue
     const {x,z,n,l}=spans[j]
     for(let i=0;i<(thin?1:3);i++){
       const d=side*(2.423+r()*(side===1?1.65:.36)),offset=(r()-.5)*1.613
       const u=x+n*d-l*offset,v=z+l*d+n*offset,h=.577+r()*.769
       g.add(i===2&&side===-1?'perennial':'grass',u,ground(u,v)-.226,v,1.087+r()*.56,h,
          i===2?0xd6ac5c:0xa39a49,{foliage:r()<.137?'gold':undefined,aspect:.694+r()*.273})
     }
   }
   for(let i=0;i<(thin?52:111);i++){
     const [u,v,n,l]=trail[9+floor((trail.length-18)*r())]
     const d=2.889+2.772*r(),x=u+d*n,z=v+d*l
     if(z>50||cos(x*.33-z*.21)<-.162||x>2.1&&z< -44.7)continue
     const w=1.66+.914*r()
     g.add(i%3===1?'laurel':i%3===2?'oakleaf':'grass',x,ground(x,z)-.229,z,w,w*(.256+r()*.246))
   }
   g.flush()
 }
 function distant(){
   // Preserve the same plan from flight. The warm soffit line and edge
   // shadow read all the way down the long glass wall.
   const times=line(22,-36,38)
   const mid=z=>[front(z),deck,z]
   const up=z=>[upper(z),roof,z]
   const lawn=z=>[front(z)+3.5,roof,z]
   band(0xb6b3a8,times,up,lawn)
   band(0x758637,times,lawn,z=>[rear(z),roof+.36,z])
   band(0x33464a,times,mid,z=>[front(z),roof,z])
   band(0x7f7a6e,times,z=>[rear(z),ground(rear(z),z)-.41,z],z=>[rear(z),roof+.36,z])
   for(let z of [-36,38])box((rear(z)+front(z))/2,(deck+roof)/2,z,13.91,roof-deck,.248,0x847f74)
   const ring=line(n,0,TAU)
   faces(k,turf?0x67924b:0x47bccf,q=>{
     for(let j=1;j<=n;j++){
       const p=t=>[cx+U*cos(t),pool,cz+V*sin(t)]
       q([cx,pool,cz],p(ring[j]),p(ring[j-1]))
     }
   })
   band(0xc8c1b6,ring,a=>[cx+U*cos(a),pool,cz+V*sin(a)],a=>[cx+P*cos(a),deck,cz+Q*sin(a)])
   band(0x817d74,ring,a=>[cx+P*cos(a),deck,cz+Q*sin(a)],a=>[cx+P*cos(a),deck-2.27,cz+Q*sin(a)])
 }
 if(far){distant();return}
 k.phases(basin,enclosure,stairs,circulation,roofline,curtain,equipment,promenade,rushes,planting)
}
const stroll=(a,b,n,d)=>Array.from({length:n+1},(_,i)=>ellipse(lerp(a,b,i/n),U+d,V+d))
const routes=[
 [[10.472,-60.88],[12.76,-52.71],[12.76,-44.45],...stroll(-.982,1.033,43,2.33)],
 stroll(-1.067,-5.182,83,2.33)
]
function build(k,b,lod=0){
 k.group(b.x,0,b.z,b.ry,()=>{
   const m=lod===2?null:k.shared.davis||materials(k,lod)
   k.phases(function davis(){layout(k,m,lod)})
 })
}
window.Landmarks||={}
window.Landmarks.davisCenter={lon,lat,north:(CityGeo.theta-A)/CityGeo.radians,w:94,depth:137,h:18,
 nearRange:126,midRange:442,absoluteY:true,phased:true,phaseMid:true,phaseFar:true,
 init,maskTree,clearPlanting,marshClearance,world,local,walk,block,build,routes,trace,causeway,
 forecourt:Array.from({length:28},(_,i)=>{const x=lerp(22.53,35.22,i/27);return [x,approach(x)]})}
})()
