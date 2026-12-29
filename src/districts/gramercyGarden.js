'use strict'
// Gramercy, looking north from Irving Place. The garden is private in
// real life. Here the gates open automatically for a virtual visit.
// Sources and placement uncertainties in research/gramercyGarden.md.
;(()=>{
const {PI:pi,sin,cos,sqrt,hypot,atan2,abs,min,max,ceil,floor,round}=Math
const half=pi*.5,tau=pi*2,sides=[-1,1]
const X=184.9524234368286,Z=-2134.037628783969,A=.0635,C=cos(A),S=sin(A)
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
const world=(x,z)=>[X+x*C+z*S,Z-x*S+z*C]
const phase=(k,...tasks)=>{if(k.phases)k.phases(...tasks);else for(let f of tasks)f()}
const range=(a,b,x)=>min(1,max(0,(x-a)/(b-a)))
const ease=(a,b,x)=>{const t=range(a,b,x);return t*t*(3-2*t)}
const gardens=new WeakMap(),palettes=new WeakMap()
const night=0x152323,cast=0x273034,edge=0x34413f,brass=0xb79457,patina=0x617d6b
const bronze=0x456258,para=0x2c5541
const portal=[
   [.816,28.909,0,2.448],[.816,-28.63,pi,2.448],
   [-61.305,.428,-half,1.708],[61.054,.428,half,1.708]
]

const rows=[
   // Long walks. The seats face the inner lawns.
   [-23.472,0,[-53,-43.6,-37.384,-31.464,-23.83,-18.06,-13.227,-10.016,-6.274,5.023,11.83,17.621,23.841,27.015,29.93,37.28,46.014]],
   [23.31,pi,[-53,-45.441,-39.439,-33.74,-30.891,-24.061,-17.138,-13.416,-9.777,6.015,9.139,14.512,17.184,26.841,32.963,38.074,45.612,51.381]],
   // Paired banks at the two narrower gates.
   [-1.757,0,[-49.94,-45.012,-40.17,-35.421,38.718,43.614,49.753]],
   [1.972,pi,[-49.713,-45.091,-40.417,-35.021,36.176,39.014,43.885,49.662]]
]
const bench=[]
for(let [z,yaw,row] of rows)for(let x of row){
   const Z=z>20?z+.018*x:abs(z)<4?z+(x>0?Math.sign(z)*.372:0):z+.005*x
   bench.push([x,Z,yaw])
}
for(let s of sides){
   const x=s<0?-57.131:56.156
   for(let z of (s<0?[-21.4,-10.014,-4.863,7.226,10.315,13.118]:[-20.117,-13.931,-8.226,5.987,17.641]))bench.push([x,z,-s*half])
   const w=s<0?-9.773:10.515
   for(let z of [-5.786,-1.487,1.344,5.713])bench.push([w+.021*z*z*s,z,-s*(half-.04*z)])
}
for(let s of sides){
   const left=s<0?[-28.117,-23.131,-17.91,-11.351,-5.743]:[-31.017,-25.841,-22.711,-16.713,-12.109,-6.972]
   for(let x of left){
      const v=1-(abs(x)/33)**2
      bench.push([x,s*(2.67+9.566*v),s>0?pi+.0146*x:-.016*x])
   }
   for(let x of (s<0?[5.442,12.153,17.58,22.181,25.217,28.771,32.812]:[9.794,12.231,16.387,20.483])){
      const v=1-(x/35.267)**2
      bench.push([x,s*(2.78+9.844*v),s>0?pi+.0148*x:-.014*x])
   }
}
const stations=[[-2.977,-23.623],[8.613,-23.468],[-51.899,-1.813],[-33.083,-2.118],[53.967,-3.011],
   [34.181,2.973],[-13.517,-7.128],[-8.222,7.313],[9.528,-8.286],[9.088,7.766]]


// The OTI/NYC footway faces are shared with the rest of the block. The
// perimeter sidewalk stays in the city batch and its curbs remain intact.
// Reuse exactly the surveyed topology, positions and normals inside.
function surface(k,c,o,uniforms){
   const {T}=k,g=o.geometry,{position:p,normal:n,surface:s}=g.attributes,I=g.index.array
   const keep=[],ids=[],pos=[],uv=[],N=[],map=new Map()
   let u=0
   function add(i){
      let t=map.get(i)
      if(t===undefined){
         t=u++;map.set(i,t)
         pos.push(p.getX(i),p.getY(i),p.getZ(i))
         N.push(n.getX(i),n.getY(i),n.getZ(i));uv.push(...local(p.getX(i),p.getZ(i)))
      }
      ids.push(t)
   }
   for(let j=0;j<I.length;j+=3){
      const i=I[j],m=I[j+1],t=I[j+2]
      if(s.getX(i)===1&&n.getY(i)>.91){
         const [x,z]=local((p.getX(i)+p.getX(m)+p.getX(t))/3,(p.getZ(i)+p.getZ(m)+p.getZ(t))/3)
         if(x> -61.304&&x<61.055&&z> -28.63&&z<28.91){
            add(i);add(m);add(t);continue
         }
      }
      keep.push(i,m,t)
   }
   if(!ids.length)return
   const slab=new T.BufferGeometry()
   for(const [name,data,size] of [['position',pos,3],['normal',N,3],['uv',uv,2]])slab.setAttribute(name,new T.Float32BufferAttribute(data,size))
   slab.setIndex(ids);slab.computeBoundingSphere()
   const mat=new T.MeshStandardMaterial({roughness:.935}),gravel=new T.Mesh(slab,mat)
   mat.userData.noShadow=true
   mat.defines={TERRAIN_DEPTH:1}
   mat.customProgramCacheKey=()=> 'gramercy-garden-walks-2'
   mat.onBeforeCompile=q=>{
      for(const key of ['cpSlab','cpNoise','cpAsphaltN'])q.uniforms[key]=uniforms[key]
      q.vertexShader='varying vec2 ggUV;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n ggUV=uv;')
      q.fragmentShader='varying vec2 ggUV; uniform sampler2D cpNoise,cpSlab,cpAsphaltN;\n'+q.fragmentShader
      .replace('#include <map_fragment>',`
         vec2 p=ggUV;
         vec4 cloud=texture2D(cpNoise,p/982.67);
         vec4 sand=texture2D(cpNoise,p/48.13);
         vec4 stone=texture2D(cpNoise,p/7.418-.4);
         vec4 grit=texture2D(cpNoise,p/1.493+.1);
         vec3 chips=texture2D(cpSlab,p*.641).rgb;
         vec2 N=texture2D(cpAsphaltN,p*1.813-.2).rg-.5;
         float wear=cloud.y-.51+.374*(sand.z-.5);
         vec2 q=abs(p-vec2(.616,.28));
         float d=length(q);
         float path=1.-smoothstep(.12,2.4,min(abs(d-7.1),min(q.x,q.y)));
         float ring=1.-smoothstep(5.25,6.08,d);
         float tint=.934+wear*.264+(sand.x-.5)*.186+path*.079-ring*.224;
         vec3 gravelColor=vec3(.391,.344,.298)*(.436+.593*stone.b+.571*(grit.y-.13)+.65*N.y);
         vec3 ground=gravelColor*tint+vec3(.114,.137,.159)*dot(chips,vec3(.613));
         vec2 edge=vec2(61.178,28.77)-abs(p-vec2(-.125,.14));
         if((q.x<2.991&&edge.y<1.69)||(q.y<2.171&&edge.x<1.18)){
            vec2 cob=edge.y<1.69?vec2(q.x,edge.y):vec2(q.y,edge.x);
            cob+=.0037*(sand.xy-.5);
            vec2 scale=edge.y<1.69?vec2(.242,.132):vec2(.848,.514);
            vec2 B=cob/scale;
            B.x+=.5*mod(floor(B.y),2.);
            vec2 cell=floor(B);
            float vary=texture2D(cpNoise,cell/256.,-6.).x;
            vec2 a=(.5-abs(fract(B)-.5))*scale;
            float seam=min(a.x,a.y)+.0032*(stone.x-.5);
            float px=min(.026,length(fwidth(p)));
            float joint=smoothstep(.0042-.44*px,.0113+.45*px,seam);
            vec3 block=vec3(.439,.401,.354)*(.716+.431*vary+.34*(stone.x-.5)+.33*N.x);
            ground=mix(vec3(.158,.135,.113),block+.066*chips,joint);
         }
         diffuseColor.rgb=max(ground,vec3(.025));
      `)
   }
   gravel.name='Gramercy · gravel and cobbles';gravel.matrixAutoUpdate=false
   gravel.receiveShadow=true;gravel.castShadow=false
   g.setIndex(keep);c.group.add(gravel)
   function release(){
      g.removeEventListener('dispose',release);gravel.removeFromParent();slab.dispose()
      if(k.retire)k.retire(mat);else mat.dispose()
   }
   g.addEventListener('dispose',release)
}

function palette(k){
   let m=palettes.get(k.shared)
   if(m)return m
   const {T}=k
   const castings=new T.MeshStandardMaterial({metalness:.16,roughness:.588})
   const glass=new T.MeshStandardMaterial({color:0xf6f3db,emissive:0xffe0ad,emissiveIntensity:.51,roughness:.51})
   const ink=k.tex(1024,512,g=>{
      phase(k,function marks(){
         const text=(s,x,y,n,w,c='#d6c394',b='bold')=>{
            g.textAlign='center';g.fillStyle=c;g.font=b+' '+n+'px Georgia'
            g.fillText(s,x,y,w)
         }
         text('E D W I N   B O O T H',512,98,86,941,'#69543e')
         text('1 8 3 3     —     1 8 9 3',512,177,54,750,'#755f48')
         text('E R E C T E D   B Y   T H E   P L A Y E R S',512,241,42,866,'#69563f')
         for(let i=0;i<4;i++){
            const x=256*i
            g.fillStyle=i===0?'#977138':'#22332c';g.fillRect(x,256,256,256)
            g.lineWidth=2;g.strokeStyle='#d3b271'
            g.strokeRect(x+11,267,234,234);g.strokeRect(x+16,272,224,224)
            const sets=[
               ['Please','CLOSE','THE GATE','after entering','or leaving'],
               ['GRAMERCY','PARK','•','PRIVATE','GARDEN'],
               ['GRAMERCY','PARK','•','FOUNDED','1831'],
               ['RUGGLES','FOUNTAIN','•','GRAMERCY','PARK']
            ]
            sets[i].forEach((s,j)=>text(s,x+128,311+j*39,[29,32,29,23,24][j],205,i===0?'#3a2c1d':'#e3ce9f'))
         }
      })
   })
   const paper=new T.MeshBasicMaterial({map:ink,transparent:false,alphaTest:.37})
   paper.userData.noShadow=true
   m={castings,paper,glass}
   phase(k,function finishes(){palettes.set(k.shared,m)})
   return m
}
function kit(k,lod,base){
   const {T}=k,near=lod===0,far=lod>1
   const m=far?{castings:k.finish('iron')}:palette(k)
   const p=window.CityKoreaWay.fixtures(k,{id:183101,name:'Gramercy · cast iron',geometry(form,T,near){
      if(form==='box')return new T.BoxGeometry()
      if(form==='panel')return panel(T,lod===0,near)
      if(form==='circle')return new T.TorusGeometry(.437,.062,3,near?11:8)
      if(form==='spike'){
         const g=new T.OctahedronGeometry(.5)
         g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));return g
      }
      if(form==='turn')return new T.CylinderGeometry(.214,.491,1,near?10:7)
      if(form==='vase')return new T.LatheGeometry([[0,-.5],[.328,-.5],[.33,-.422],[.163,-.318],[.167,-.169],[.262,-.093],[.392,.003],[.457,.174],[.416,.417],[.49,.481],[.497,.5],[0,.5]].map(v=>new T.Vector2(...v)),near?18:12)
      throw Error('Unknown casting '+form)
   }},m.castings)
   const state={k,bases:[],frame:k.frame().clone(),mat:new T.Matrix4(),a:new T.Matrix4(),b:new T.Matrix4(),leaves:[],last:[0,0,0,0]}
   if(near)gardens.set(k.parent,state)
   const stamp=new T.PlaneGeometry(),v=new T.Vector3(),sc=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(),M=new T.Matrix4()
   function plate(j,x,y,z,w,h,yaw=0){
      const uv=stamp.attributes.uv
      const a=j<0?0:j*.25,b=j<0?.5:0,W=j<0?1:.25
      for(let t=0;t<4;t++)uv.setXY(t,a+(t%2?W-.002:.002),b+(t<2?.496:.004))
      M.compose(v.set(x,y,z),q.setFromEuler(e.set(0,yaw,0)),sc.set(w,h,1))
      k.add(stamp,m.paper,M)
   }
   const geo=(g,x,y,z,w,h,d,c,yaw=0,rx=0,rz=0)=>{
      M.compose(v.set(x,y,z),q.setFromEuler(e.set(rx,yaw,rz,'YXZ')),sc.set(w,h,d))
      k.add(g,c,M);g.dispose()
   }
   return {k,m,p,state,T,B:k.box,P:k.plane,E:k.sphere,R:k.rod,G:k.group,near,far,eco:k.eco,lod,base,plate,geo,stamp}
}
function view(group,eye,site){
   const d=gardens.get(group)
   if(!d||!d.leaves.length)return
   const [x,z]=site.toLocal(eye.x,eye.z)
   for(let j=0;j<4;j++){
      const [X,Z,A,r]=portal[j]
      const dx=x-X,dz=z-Z
      const cross=dx*cos(A)-dz*sin(A),forward=dx*sin(A)+dz*cos(A)
      const a=ease(5.12,2.33,abs(forward+.81))*ease(r+2.31,r+.184,abs(cross))*ease(5.3,3.47,eye.y-d.bases[j])
      if(abs(d.last[j]-a)<.00009)continue
      d.last[j]=a
      for(let [i,s] of sides.entries()){
         const pivot=d.leaves[2*j+i]
         d.a.makeRotationY(-s*a*half)
         d.b.multiplyMatrices(pivot.mat,d.a)
         for(let item of pivot.parts){
            const {mesh,key,body}=item
            d.mat.multiplyMatrices(d.b,body)
            mesh.setMatrixAt(key,d.mat);mesh.instanceMatrix.needsUpdate=true
         }
      }
   }
}
function bind(a){
   const {k,state:d,T}=a
   for(let o of k.parent.children){
      if(o.userData.koreaShop!==183101)continue
      const tag=o.geometry.attributes.kwItem.array
      for(let j=0;j<o.count;j++){
         const group=tag[j*2+1]
         if(group<0)continue
         const body=new T.Matrix4(),pivot=d.leaves[group]
         o.getMatrixAt(j,body)
         body.premultiply(pivot.inv)
         pivot.parts.push({mesh:o,key:j,body})
      }
   }
}

// Openwork lantern posts formed from four uprights, filigree rails,
// finials and diamond braces. The boot castings sit on the curb piers.
function lantern(a,x,y,z,small=false){
   const {k,T,m,p,G,geo,near}=a,scale=small?.81:1
   G(x,y,z,0,()=>{
      const r=.378*scale
      p.pill(0,.051,0,r*.54,.091,r*.54,edge)
      p.pill(0,.127,0,r*.707,.076,r*.707,cast)
      if(near)p.pill(0,.18,0,r*.81,.036,r*.81,night)
      geo(new T.CylinderGeometry(r*.49,r*.309,.466,6),0,.404,0,1,1,1,m.glass)
      p.pill(0,.635,0,r*1.052,.046,r*1.052,cast)
      p.item('turn',0,.725,0,r*1.26,.165,r*1.26,night)
      if(!near)return
      for(let i=0;i<6;i++){
         const u=sin(i*pi/3),v=cos(i*pi/3)
         p.rod(r*u*.314,.176,r*v*.314,r*u*.514,.629,r*v*.514,.012,cast)
      }
      p.pill(0,.688,0,r*1.096,.017,r*1.096,edge)
      p.pill(0,.795,0,r*.525,.043,r*.525,edge)
      p.pill(0,.842,0,.047,.102,.047,cast)
      p.ball(0,.907,0,.073,.078,.073,cast)
      p.item('spike',0,.98,0,.051,.142,.051,cast)
   })
}
function gate(a,j){
   const {k,base,near,p,state,G,plate}=a
   const [x,z,yaw,r]=portal[j],y=base(x,z),large=j<2
   const pivot=large?1.769:1.153,post=large?.299:.234
   state.bases[j]=y
   G(x,y,z,yaw,()=>{
      for(let [i,s] of sides.entries()){
         const X=s*(pivot+post+.048)
         G(X,0,0,0,()=>{
            const w=post*2
            p.box(0,.024,0,w+.113,.21,w+.121,0x665347)
            p.box(0,.162,0,w+.043,.096,w+.054,cast)
            for(let t of sides)for(let u of sides)p.pill((post-.04)*u,1.201,(post-.04)*t,.059,2.142,.059,cast)
            for(let h of [.231,1.698,1.951,2.244])p.box(0,h,0,w+.018,.059,w+.016,night)
            p.pill(0,2.46,0,.073,.486,.073,edge)
            p.pill(0,2.654,0,.289,.095,.289,cast)
            lantern(a,0,2.701,0)
            if(!near)return
            for(let t=0;t<4;t++)G(0,0,0,t*half,()=>{
               const z=post-.035
               for(let i=-1;i<=1;i++){
                  const b=(post-.04)*i*.5
                  p.pill(b,.969,z,.032,1.429,.032,edge)
                  p.item('spike',b,.349,z,.081,.199,.067,cast)
               }
               for(let u of sides){
                  p.rod(u*(post-.042),.243,z,0,.56,z,.013,edge)
                  p.rod(u*(post-.042),1.688,z,0,1.395,z,.013,edge)
                  p.item('circle',u*.1,1.837,z,.199,.227,.156,cast)
                  p.rod(u*(post-.052),2.242,z,0,2.674,0,.026,edge)
                  p.ball(u*(post-.056),2.328,z,.11,.142,.11,cast)
                  p.item('spike',u*(post-.056),2.455,z,.061,.211,.061,edge)
               }
               p.item('circle',0,1.178,z+.009,.275,.438,.179,cast)
               p.item('circle',0,.74,z+.009,.275,.438,.179,cast)
               for(let t of [1.53,.405])p.item('circle',0,t,z+.002,.118,.143,.132,cast)
               p.ball(0,.956,z+.013,.051,.082,.062,brass)
               p.item('circle',0,2.108,z,.336,.235,.26,edge)
               if(t===0||t===2)p.ball(0,2.108,z,.247,.178,.064,cast)
            })
            // A raking stay on the garden side, and the small brass notice.
            p.rod(0,1.878,-post,0,-.068,-1.068,.036,cast)
            p.box(0,.01,-1.055,.149,.146,.185,night)
            p.box(0,1.538,post+.011,.393,.42,.052,brass)
            plate(s===1?1:2,0,1.538,post+.044,.383,.411)
            p.box(0,1.498,-post-.017,.354,.371,.036,brass)
            plate(0,0,1.498,-post-.042,.349,.363,pi)
         })
         // Near pairs rotate independently. All leaf pieces, including
         // chains, latches and ferrules, retain their local hinge transform.
         G(s*pivot,0,.009,0,()=>{
            const mat=k.frame().clone(),n=2*j+i
            if(near)state.leaves[n]={mat,inv:mat.clone().invert(),parts:[]}
            const g=(form,x,y,z,w,h,d,c,rz=0)=>p.item(form,-s*x,y,z,w,h,d,c,0,near?n:-1,0,0,s*rz)
            const W=pivot-.014,K=large?10:7
            const u=W/(K+1)
            for(let y of [.137,1.523,1.729])g('box',W*.5,y,0,W,.048,.067,cast)
            for(let d of [.019,W-.019])g('box',d,.963,0,.052,1.706,.067,night)
            for(let t=1;t<K+1;t++){
               const h=1.855+.112*sin(pi*t/(K+1))
               g('box',t*u,.902,0,.032,1.489,.035,cast)
               if(near){
                  g('cyl',t*u,1.749,0,.032,(h-1.642)*1.477,.032,cast)
                  g('bead',t*u,h-.066,0,.083,.082,.083,edge)
                  g('spike',t*u,h+.046,0,.094,.246,.082,cast)
                  g('circle',(t-.5)*u,1.625,0,.995*u,.18,.157,edge)
                  g('spike',(t-.5)*u,.247,0,.036,.211,.044,cast)
                  g('bead',t*u,1.67,.021,.05,.05,.035,edge)
               }
            }
            if(!near)return
            g('circle',W-.5*u,1.625,0,.986*u,.176,.16,cast)
            g('spike',W-.5*u,.235,0,.037,.213,.038,cast)
            for(let v of [.218,.946,1.678]){
               g('cyl',.021,v,-.017,.102,.124,.102,cast)
               g('cyl',.021,v+.056,-.017,.113,.035,.113,edge)
            }
            for(let v of [.282,1.476])g('box',W*.5,v,-.002,W,.027,.062,edge)
            for(let d of [.019,W-.019]){
               g('cyl',d,1.79,0,.038,.162,.038,cast)
               g('bead',d,1.878,0,.076,.097,.076,edge)
               g('spike',d,1.99,0,.092,.216,.081,cast)
            }
            g('box',W-.074,.976,0,.154,.253,.086,cast)
            for(let h of sides){
               g('box',W-.074,.973,h*.049,.12,.19,.013,brass)
               g('cyl',W-.077,1.003,h*.064,.037,.065,.035,night)
               g('bead',W-.082,1.031,h*.087,.054,.053,.045,brass)
               g('box',W-.168,1.013,h*.095,.172,.028,.037,brass)
            }
            g('cyl',W-.042,.462,-.059,.027,.883,.027,edge)
            for(let h of [.213,.68])g('box',W-.049,h,-.05,.092,.043,.072,cast)
         })
      }
   })
}

function panel(T,near,fine){
   const g=new T.BufferGeometry(),pos=[],idx=[]
   const K=near?16:6
   for(let i=1;i<=K;i++){
      const x=i/(K+1)-.5,w=near?.0058:.009,d=near?.014:.02
      const j=pos.length/3
      for(let y of [.167,1.747])for(let [u,v] of [[-w,-d],[-w,d],[w,d],[w,-d]])pos.push(x+u,y,v)
      for(let n=0;n<4;n++){
         const a=j+n,b=j+(n+1)%4
         idx.push(a,b,b+4,a,b+4,a+4)
      }
      if(!near)continue
      pos.push(x,1.695,0)
      for(let [u,v] of [[-.016,0],[0,.037],[.016,0],[0,-.037]])pos.push(x+u,1.775,v)
      pos.push(x,1.898,0)
      for(let n=0;n<4;n++){
         const a=j+n+9,b=j+(n+1)%4+9
         idx.push(a,b,j+13,b,a,j+8)
      }
      if(fine){
         const q=pos.length/3
         pos.push(x,1.679,.027,x+.012,1.624,.028,x,1.571,.027,x-.012,1.624,.028,x,1.622,.046)
         for(let n=0;n<4;n++)idx.push(q+(n+1)%4,q+n,q+4)
      }
   }
   g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
   return g
}
function fencing(a,[x,z,X,Z],j){
   const {base,k,p,G,B,P,near,far,eco}=a
   const dx=X-x,dz=Z-z,L=hypot(dx,dz)
   const n=ceil(L/(far?6.718:2.617)),w=L/n,ry=atan2(-dz,dx)
   let left=base(x,z)
   for(let i=0;i<n;i++){
      const m=(i+.5)/n,t=(i+1)/n
      const right=base(x+t*dx,z+t*dz),offset=(right-left)*.5
      const slope=atan2(right-left,w),y=(left+right)*.5
      G(x+m*dx,y,z+m*dz,ry,()=>{
         if(far){
            B(0,.021,0,w,.332,.244,0x705848,0,0,slope)
            P(0,.747,0,w,.827,night,0,0,slope)
            return
         }
         p.box(0,-.054,0,w-.007,.395,.242,0x795e4d,0,0,0,slope)
         p.box(0,.15,0,w-.008,.058,.264,0x88725e,0,0,0,slope)
         p.box(-w*.5,1.007-offset,0,.085,1.719,.078,cast)
         p.box(0,.278,0,w,.046,.058,cast,0,0,0,slope)
         p.box(0,1.664,0,w,.055,.066,cast,0,0,0,slope)
         p.item('panel',0,0,0,w,1,1,edge,0,-1,0,0,slope)
         if(!near)return
         p.box(0,1.45,0,w,.036,.056,cast,0,0,0,slope)
         p.pill(-w*.5,.229-offset,0,.154,.132,.152,night)
         p.pill(-w*.5,1.81-offset,0,.117,.073,.117,night)
         p.ball(-w*.5,1.894-offset,0,.123,.155,.123,cast)
         p.item('spike',-w*.5,2.013-offset,0,.073,.165,.075,edge)
         if(!i||i%6!==3||i>n-3)return
         p.pill(-w*.5,2.172-offset,0,.063,.724,.063,cast)
         lantern(a,-w*.5,2.469-offset,0,true)
      })
      left=right
   }
}

// Leaf sprays are drawn independently from the hedges and railings.
// Every cell has a different branch silhouette and shading response.
function sprays(k){
   const {T}=k,m=palette(k)
   if(m.garden)return m.garden
   const map=k.tex(1024,1024,g=>{
      for(let id=0;id<16;id++)phase(k,function nursery(){
         const r=k.rng(id*5021+40311)
         g.save();g.translate(256*(id%4),256*floor(id/4))
         g.beginPath();g.rect(4,4,248,248);g.clip()
         const blade=(x,y,w,h,a,c)=>{
            g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
         }
         const hues=[
            [73,108,43],[74,105,63],[73,87,42],[113,63,52],
            [92,125,47],[96,117,58],[57,94,56],[53,88,33],
            [89,115,60],[83,119,69],[88,108,46],[146,153,72],
            [117,52,59],[91,131,59],[61,92,56],[65,98,56]
         ]
         const hex=(u,v,w,q)=>'rgb('+floor(u*q)+','+floor(v*q)+','+floor(w*q)+')'
         const tint=(a)=>hex(...hues[id],a)
         const bloom=(id>3&&id<12)||id===13
         const spiky=id===14||id===11,rose=id===4||id===5
         const canopy=id>=12&&id!==14
         const paint=[[],[],[],[],[239,224,198],[249,194,178],[211,86,103],[213,218,189],
            [206,182,234],[240,178,74],[243,89,78],[248,236,137],[],[229,184,185],[],[]]
         const core=canopy?123:143
         if(!spiky){
            for(let i=0;i<621;i++){
               const f=i*2.399,v=94*sqrt((i+.245)/622)
               const l=3.1+r()*4.397
               blade(128+sin(f)*v,core+cos(f)*v,l,2.28+r()*2.856,r()*pi,tint(.312+r()*.409))
            }
         }
         const heads=[]
         for(let i=0;i<(spiky?95:179);i++){
            const len=sqrt(r())*.936,b=i*2.396
            const x=128+sin(b)*len*109,y=core+cos(b)*len*112
            const ox=128+(x-128)*.613,oy=canopy?core+(y-core)*.58:223+(y-223)*.529
            const start=atan2(y-oy,x-ox),color=.593+.428*(1-y/272)+.511*r()
            g.lineWidth=1.07;g.strokeStyle=spiky?tint(color*.81):canopy?'#665238':'#576638'
            g.beginPath();g.moveTo(ox,oy);g.quadraticCurveTo((x+ox)*.5-.72,(y+oy)*.5-8,x,y);g.stroke()
            const L=spiky?3:id===3?14:10
            for(let j=0;j<L;j++){
               const t=(j+r())/L
               const u=ox*(1-t)+x*t,v=oy*(1-t)+y*t,ang=start+(j%2?1:-1)*(.453+r()*.787)
               const scale=(spiky?15:2.64+r()*4.98)*(id===3?.617:.953)
               const span=spiky?1.662:(1.375+r()*1.874)*(id===3?.727:1)
               const shade=color*(.548+t*.547+r()*.323)
               const X=u+.736*scale*cos(ang),Y=v+.736*scale*sin(ang)
               blade(X,Y,scale,span,ang,tint(shade))
               if(j%4===1)blade(X,Y+.32,scale*.9,.593,ang,tint(shade*1.284))
            }
            if(bloom&&y<163&&r()<(canopy?.712:.341))heads.push([x,y])
         }
         for(let [x,y] of heads){
            const hue=paint[id],d=rose?9.318:id===7?14.57:id===13?6.07:8.13
            const n=id===7?17:rose?11:6
            blade(x,y+1.73,d*.845,.661*d,0,hex(...hue,.66))
            for(let j=0;j<n;j++){
               const A=j*2.399,f=d*sqrt((n-j)/n)
               const u=x+f*sin(A)*.738,v=y+f*cos(A)*.681
               const shade=.947+r()*.277+.111*sin(A)
               blade(u,v,d*.484,d*(rose?.337:.29),A+.117,hex(...hue,shade))
            }
            blade(x,y,2.216,2.211,0,rose?'#dcaa70':'#eeb454')
         }
         g.restore()
      })
   })
   map.anisotropy=3
   const leaves=new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.473,roughness:.937})
   leaves.name='Gramercy · late spring, rose beds and boxwood'
   leaves.onBeforeCompile=q=>{
      q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
         normal=normalize(normal*faceDirection+vec3(.0,.082,.0));
      `)
   }
   m.garden=leaves
   return leaves
}
function planting(a,seed){
   const {T,k,base,near,eco}=a
   const cover=sprays(k),r=k.rng(seed),P=[],N=[],UV=[],I=[],C=[]
   function leaf(id,x,y,z,w,h,ang,tilt,vivid){
      const c=cos(ang),s=sin(ang),u=cos(tilt),v=sin(tilt),j=P.length/3
      const a=id%4*.25+.125,b=.875-floor(id/4)*.25
      const bend=.073+.135*r()
      for(let i of sides)for(let t=-1;t<=1;t++){
         const level=t===0?.19:.0,height=i*.5*h*(1-(t*t)*.065+level*.469),bow=level*bend*w*4
         const rise=height*u-bow*v,radial=height*v+bow*u
         P.push(x+c*t*.5*w+s*radial,y+rise,z-s*t*.5*w+c*radial)
         N.push(s*.537+.183*c*t,.798+.137*i,c*.537-.183*s*t)
         UV.push(a+t*.123,b+i*.123)
         const l=vivid*(.928+.283*i+(t===0?.047:0))
         C.push(l,.987*l,.935*l)
      }
      I.push(j,j+1,j+4,j,j+4,j+3,j+1,j+2,j+5,j+1,j+5,j+4)
   }
   function bunch(id,x,z,w,h,offset=-.159,level=1){
      const y=base(x,z)+offset,angle=r()*tau,count=near?(eco?3:5):2
      const t=.962+.173*r()
      for(let j=0;j<count;j++){
         const u=angle+j*tau/count
         const d=w*(.112+.124*r())
         leaf(id,x+sin(u)*d,y+h*(.386+.125*r()),z+cos(u)*d,w*(1.213+.48*r()),h*(1.095+r()*.235),u,-.093-r()*.497,t*(.973+.327*r())*level)
      }
      if(near)leaf(id,x,y+h*.658,z,w*1.391,w*1.037,angle-.746,-.841-.515*r(),t*level)
   }
   function finish(){
      if(!I.length)return
      const g=new T.BufferGeometry()
      for(let [id,a,n] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3]])g.setAttribute(id,new T.Float32BufferAttribute(a,n))
      g.setIndex(I);k.add(g,cover);g.dispose()
   }
   return {bunch,leaf,r,finish}
}

// Clipped barberry hedge with a rounded profile. A continuous leaf
// skin hides the gaps between sprays from ground level and from above.
function barberry(a){
   const {T,k,m,base}=a
   if(!m.barberry){
      const map=k.tex(384,384,g=>{
         const r=k.rng(482)
         g.fillStyle='#344125';g.fillRect(0,0,384,384)
         for(let h=0;h<5;h++)phase(k,function copperLeaves(){
            for(let i=0;i<1124;i++){
               const x=384*r(),y=384*r(),u=3+r()*6,v=2.511+r()*3.61,t=tau*r(),scarlet=r()>.34
               const l=.43+.184*h+.261*r()
               const c='rgb('+[scarlet?86:64,scarlet?48:83,scarlet?39:42].map(c=>floor(c*l)).join(',')+')'
               const paint=(x,y)=>{
                  g.beginPath();g.ellipse(x,y,u,v,t,0,tau);g.fillStyle=c;g.fill()
                  if(i%4===0){
                     g.beginPath();g.ellipse(x+1.6,y+1.25,u*.75,.533,t,0,tau)
                     g.fillStyle='#b79d6a';g.fill()
                  }
               }
               paint(x,y)
               if(x<11||x>373)paint(x+(x<11?384:-384),y)
               if(y<11||y>373)paint(x,y+(y<11?384:-384))
            }
         })
      })
      map.wrapS=map.wrapT=T.RepeatWrapping
      m.barberry=new T.MeshStandardMaterial({map,roughness:.967,side:T.DoubleSide,vertexColors:true})
   }
   const g=new T.BufferGeometry(),P=[],I=[],N=[],UV=[],c=[]
   const r=k.rng(6241),K=a.eco?96:171,F=a.eco?7:9
   const dr=4.313
   for(let i=0;i<=K;i++){
      const t=i/K*tau,X=.618+sin(t)*dr,Z=.28+cos(t)*dr*.971,y=base(X,Z)
      for(let j=0;j<=F;j++){
         const u=pi*(1.13*j/F-.066),f=cos(u),s=sin(u)
         const d=.493*f+.083*(r()-.5),h=.533*s+.093*r()
         P.push(X+d*sin(t),y+.009+h,Z+d*cos(t));N.push(f*sin(t),s,f*cos(t))
         UV.push(i/K*31,(1-j/F)*1.972)
         const l=.594+.298*r()+.421*s
         c.push(l,l*.998,l*.935)
         if(i<K&&j<F){
            const x=(F+1)*i+j,u=x+F+1
            I.push(x,u,x+1,x+1,u,u+1)
         }
      }
   }
   for(let j=0;j<(F+1)*3;j++){
      P[K*(F+1)*3+j]=P[j];N[K*(F+1)*3+j]=N[j];c[K*(F+1)*3+j]=c[j]
   }
   for(const [n,q,d] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',c,3]])g.setAttribute(n,new T.Float32BufferAttribute(q,d))
   g.setIndex(I);k.add(g,m.barberry);g.dispose()
}
// Smaller, individual clusters of petal geometry survive close inspection.
// Each six-lobed flower has a raised warm centre and asymmetrical tilt.
function climbers(a){
   const {T,k,base}=a
   const g=new T.BufferGeometry(),P=[],N=[],UV=[],I=[],C=[],r=k.rng(49)
   for(let i=0;i<(a.eco?196:379);i++){
      const t=tau*r(),d=2.183+1.048*r(),x=.618+d*sin(t),z=.28+d*cos(t)
      const Y=base(x,z),y=Y+.873+.649*r()+.133*cos(7*t)
      const A=r()*tau,c=cos(A),s=sin(A),h=.219+.701*r(),f=sqrt(1-h*h)
      const radius=.036+r()*.026,tint=.683+.624*r(),pink=r()<.443
      const u0=x-.151*sin(t),v0=z-.151*cos(t)
      const j0=P.length/3
      for(let i=0;i<=4;i++){
         const b=i*.25,m=1-b,dx=.0036*c,dz=.0036*s
         const X=x*m+u0*b+m*b*.129,Z=z*m+v0*b-m*b*.168,H=y*m+(Y-.122)*b
         for(let q of sides){
            P.push(X+q*dx,H,Z+q*dz);N.push(-s,.161,c);C.push(.043,.082,.023);UV.push(0,0)
         }
         if(i){
            const u=P.length/3-4
            I.push(u,u+1,u+2,u+2,u+1,u+3)
         }
      }
      for(let i=1;i<=3;i++){
         const j=P.length/3,u=j0+2*i,x=P[3*u],y=P[3*u+1],z=P[3*u+2]
         const a=A+2.39*i,v=sin(a),w=cos(a)
         for(let [d,h,r] of [[.042,.056,-.027],[.129,.041,0],[.047,.029,.036]]){
            P.push(x+v*d+r*w,y+h,z+w*d-r*v);N.push(.43*v,.937,.41*w);C.push(.057,.139,.022);UV.push(0,0)
         }
         I.push(u,j,j+1,u,j+1,j+2)
      }
      const j=P.length/3
      P.push(x,y,z);N.push(f*s,h,f*c);C.push(.831,.519,.241);UV.push(0,0)
      for(let n=0;n<12;n++){
         const angle=n*pi/6,u=sin(angle),v=cos(angle),d=(n%2?.552:1)*radius
         const axial=radius*(n%2?.241:.481)
         P.push(x+c*u*d-s*v*h*d+s*f*axial,y+f*v*d+h*axial,z-s*u*d-c*v*h*d+c*f*axial)
         N.push(f*s-.222*u*c,h-.21*v,f*c+.244*u*s)
         const l=(n%2?.657:.938)*tint
         C.push(l,pink?.683*l:.914*l,pink?.46*l:.723*l);UV.push(u,v)
         I.push(j,j+1+(n+1)%12,j+n+1)
      }
   }
   for(const [n,q,d] of [['position',P,3],['normal',N,3],['uv',UV,2],['color',C,3]])g.setAttribute(n,new T.Float32BufferAttribute(q,d))
   g.setIndex(I)
   const f=a.m.petals||(a.m.petals=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.94}))
   k.add(g,f);g.dispose()
}

function borders(a,j){
   const {near}=a
   const {bunch,r,finish}=planting(a,48501+j*801)
   const s=j%2===0?-1:1
   const lo=j<2?-56:-23.43,hi=j<2?55:24.163,step=near?1.343:2.174
   const length=hi-lo
   for(let i=0;i<=length/step;i++){
      let t=lo+i*step
      if(abs(t-(j<2?.816:.428))<(j<2?5.071:3.668))continue
      const lift=j<2?26.728+.388*sin(t*.126):59.536+.177*cos(t*.239)
      const x=j<2?t:lift*s,z=j<2?lift*s:t
      const d=1.031+.561*r(),h=.971+1.014*r()
      bunch(i%6?i%3:7,x,z,d*(near?1:1.354),h)
      if(!near)continue
      const u=j<2?x+r()*.821:x-s*1.099
      const v=j<2?z-s*1.177:z+r()*.821
      bunch([2,8,14,11,6,1,5,14,0][floor(r()*9)],u,v,.426+.311*r(),.43+r()*.533)
      if(i%4===1)bunch(r()<.51?7:6,x-.542+r(),z-.531+r(),.817,.779,.293)
   }
   finish()
}
function formal(a,j){
   const {near}=a
   const {bunch,r,finish}=planting(a,5523+j*189)
   function run(x,z,X,Z,d,h,w,id=0){
      const L=ceil(hypot(X-x,Z-z)/d)
      for(let i=0;i<=L;i++){
         const t=i/L
         const u=x+(X-x)*t,v=z+(Z-z)*t
         bunch(id,u,v,w*(.966+.09*r()),h*(.95+.128*r()))
      }
   }
   if(j===0){
      // Barberry outside the four rose quadrants around the Booth plinth.
      if(!near)for(let i=0;i<31;i++){
         const t=tau*i/(near?56:31)
         bunch(3,.618+4.411*sin(t),.28+4.251*cos(t),near?.56:.799,.701+r()*.046)
      }
      for(let quadrant=0;quadrant<4;quadrant++)for(let i=0;i<7;i++){
         let d=i%2?2.227:2.86
         const t=half*(quadrant+(i+.5)/7)
         const x=.618+sin(t)*d,z=.28+cos(t)*d,h=1.264+r()*.422
         bunch(quadrant%2?1:2,x,z,.68,h*.77,-.163,.867)
         if(near)bunch(14,x+.179,z+.277,.34,.461)
      }
   }else if(j<3){
      const s=j===1?-1:1
      // Axial boxwood walks with warm and chalk white roses behind.
      const x=s>0?5.417:-3.129
      for(let t of sides){
         run(x,t*13.84,x,t*19.878,.61,.642,.469)
         run(x+.151*s,t*20.13,x+3.943*s,t*20.13,.68,.657,.447)
         run(x+.151*s,t*13.331,x+3.421*s,t*13.331,.64,.657,.434)
         for(let i=0;i<15;i++){
            const z=t*(13.797+i*.403)
            bunch(i%3?6:5,x+s*(1.096+r()*.77),z,.478,.647+r()*.505)
            if(near)bunch(i%4?10:9,x+s*(1.915+r()*.259),z+.195,.313,.539+r()*.182)
         }
         if(near)for(let i=0;i<16;i++){
            const u=s*(10.69+r()*9.2)
            bunch([14,14,1,2][i%4],u,(13.511+r()*5.969)*t,.518,.628)
         }
      }
   }else if(j===3){
      for(let s of sides){
         // The curving side beds stop short of each fountain.
         for(let i=0;i<41;i++){
            const t=pi*(i/40-.5)
            const x=(s<0?-16.722:16.911)+s*sin(t)*5.193
            const z=.271+cos(t)*(s<0?5.839:4.831)
            bunch(i%4?0:1,x,z,.591,.899+.084*r())
            bunch(i%5?0:1,x,.37-z,.561,.871+.081*r())
         }
         for(let t of sides){
            if(s<0)run(-22.34,t*4.39,-29.031,t*2.193,.612,.924,.627)
            else run(17.669,t*4.758,22.146,t*3.611,.621,.764,.587)
         }
         for(let i=0;i<23;i++){
            const t=pi*(i/22-.5)
            const x=(s<0?-10.04:10.519)+s*1.741*(1-cos(t))
            const z=.179+sin(t)*6.069
            bunch(i%8?0:1,x,z,.521,.791+.047*r())
         }
      }
   }else{
      // Trained hedge, grasses and summer borders, clear of gravel.
      for(let s of sides){
         const side=j===4?-1:1
         run(side*8.158,s*20.107,side*47.592,s*19.777,.784,.811,.532)
         run(side*53.19,s*4.273,side*53.371,s*16.419,.743,.871,.58)
         run(side*34.083,s*2.863,side*48.797,s*2.917,.794,.931,.593)
      }
   }
   finish()
}
// A few smaller Japanese maples and flowering trees below the existing
// measured mature canopy. Trunks taper into forked, uneven leaders.
function gardenTree(a,[x,z,H,id],seed){
   const {p,base,near}=a
   const {bunch,r,finish}=planting(a,seed)
   const y=base(x,z)-.178
   const oak=id===15,w=H*(oak?.026:.018)
   const color=id===12?0x503b32:0x72624c
   p.rod(x,y-.068,z,x+.143,y+H*.449,z+.033,w,color)
   for(let i=0;i<(near?8:4);i++){
      const t=2.399*i+.424*r()
      const d=(.157+.122*r())*H
      const u=x+sin(t)*d,v=z+cos(t)*d,U=H*(.547+.246*r())
      const mid=x+(u-x)*.473,mz=z+(v-z)*.543
      p.rod(x+.093,y+H*(.305+r()*.102),z+.012,mid,y+U*.733,mz,w*.617,color)
      p.rod(mid,y+U*.733,mz,u,y+U,v,w*.312,color)
      bunch(id,u,v,H*.206,H*.343,y+U-H*.169-base(u,v))
      if(near)for(let j=0;j<2;j++){
         const d=t+1.445*(j===1?1:-1)
         const a=u+sin(d)*H*.128,b=v+cos(d)*H*.128,h=y+U+H*(.174*r()-.014)
         p.rod(u,y+U,v,a,h,b,w*.145,color)
         bunch(id,a,b,H*(.094+.072*r()),H*.169,h-H*.117-base(a,b))
      }
   }
   bunch(id,x+.206,z-.404,H*.229,H*.391,H*.682)
   for(let i=0;i<7;i++){
      const t=i*2.399
      bunch(i%3===1?7:0,x+.973*sin(t),z+.919*cos(t),.644,.792+.342*r())
   }
   finish()
}
const saplings=[
   [-19.613,-2.635,4.541,12],[-19.057,2.773,4.776,12],
   [11.759,-4.486,5.112,13],[-11.672,3.694,4.614,13],
   [-12.741,-4.601,5.052,15],[19.274,1.092,5.942,15],
   [-7.464,16.941,6.427,15],[7.931,17.062,6.826,15],
   [-6.292,-16.341,6.155,15],[8.526,-16.789,6.443,15],
   [46.421,8.681,4.218,13],[-38.437,-6.247,4.715,13],
   [-40.571,3.312,6.031,15],[39.776,-6.547,4.712,15]
]

function seat(a,n,points=bench){
   const {p,G,base,eco}=a,[x,z,yaw]=points[n]
   const t=(n*37+18)%91
   const style=t<29?1:t<79?2:t<89?3:4
   const y=base(x,z),color=[0,0x326044,0x43725a,0x518069,0x28664e][style],iron=style===3?0x26342d:0x214e3d
   G(x,y,z,yaw,()=>{
      const count=style===2?7:style===3?3:2,slats=style===2?5:3
      const width=style===2?1.836:1.918
      for(let j=0;j<slats;j++)p.box(0,.414,(j+.5)*.498/slats-.249,width,.041,.498/slats-.014,color)
      for(let j=0;j<count;j++){
         const gap=style===1?.255:style===3?.171:style===4?.162:.072
         const ht=.548+gap*j
         p.box(0,ht,-.247-.183*(ht-.486),width,.021+gap*(style===1?.531:.547),.046,color,0,0,-.179)
      }
      if(n%3!==2)p.box(.072,.548+(count-1)*(style===1?.255:style===3?.171:style===4?.162:.072),-.226-.183*(count===7?.49:count===2?.32:.382),.219,.044,.019,brass,0,0,-.179)
      p.box(0,.211,-.076,1.513,.035,.043,iron)
      for(let s of sides){
         const x=s*.746
         p.box(x,.368,-.004,.056,.056,.61,iron)
         p.box(x,.625,-.298,.038,style===4?.42:.708,.041,iron,0,0,-.193)
         for(let v of sides){
            const z=.169*v
            p.box(x,.161,z,.047,.467,.051,iron,0,0,style===2?.246*v:-.384*v)
            p.box(x,-.033,.223*v,.081,.044,.142,cast)
         }
         if(style===1){
            p.item('circle',x,.512,.034,.469,.286,.272,iron,0,-1,half)
            p.box(x,.654,-.002,.069,.031,.244,iron)
         }else if(style===2){
            p.box(x,.617,.026,.064,.039,.467,iron,0,0,-.025)
            p.box(x,.48,.209,.039,.294,.044,iron,0,0,.183)
         }else if(style===3){
            p.box(x,.202,0,.047,.352,.04,iron,0,0,.876)
         }
         if(!eco&&n%2===0){
            p.box(x,.439,.067,.018,.009,.019,0x828c7c)
            p.box(x,.547,-.229,.017,.017,.014,0x878e83)
         }
      }
   })
}
function basket(a,[x,z]){
   const {G,p,base}=a
   G(x,base(x,z),z,0,()=>{
      p.pill(0,.387,0,.514,.786,.514,night)
      for(let [h,d] of [[.052,.571],[.745,.575],[.856,.646]])p.pill(0,h,0,d,.054,d,para)
      p.pill(0,.886,0,.538,.016,.538,0x192624)
      for(let j=0;j<18;j++){
         const t=j*tau/18
         p.box(.272*sin(t),.413,.272*cos(t),.034,.798,.036,para,0,t,.037)
      }
   })
}
function shed(a){
   const {k,T,base,G,R,B,p,P,near,far,geo}=a
   const x=25.198,z=.116,y=base(x,z)
   const wall=0x333d34,trim=0x22291f,roof=0x59574c
   G(x,y,z,0,()=>{
      B(0,1.131,0,3.373,2.53,6.523,wall)
      for(let s of sides){
         B(.922*s,3.021,0,2.381,.113,6.958,roof,0,0,-s*.614)
         if(far)continue
         for(let j=0;j<8;j++){
            p.box(0,2.415+j*.149,s*3.237,3.396-j*.402,.186,.057,wall)
         }
         p.box(0,.037,s*3.271,3.423,.214,.08,trim)
         for(let v of sides){
            p.box(s*1.687,1.206,v*3.259,.093,2.38,.104,trim)
            p.box(v*.896,3.037,s*3.451,2.227,.094,.066,trim,0,0,0,-v*.614)
         }
         p.box(1.698*s,.024,0,.088,.134,6.427,trim)
         if(!near)continue
         for(let i=0;i<18;i++){
            const xx=(i-8.5)*.183,h=3.492-abs(xx)*.677
            p.box(xx,h*.5,s*3.272,.027,h,.023,trim)
         }
         for(let i=0;i<29;i++){
            const u=(i-14)*.221
            p.box(s*1.691,1.212,u,.024,2.324,.021,trim)
         }
         for(let i=0;i<11;i++)p.box(s*.966,3.086,(i-5)*.646,2.327,.042,.055,0x44483c,0,0,0,-s*.614)
         // Double door, bracing, eaves and strap hinges.
         p.box(1.736,1.143,.592*s,.056,2.168,1.164,wall)
         for(let h of [.118,2.171])p.box(1.781,h,.591*s,.052,.109,1.208,trim)
         for(let i of [1.168,.054])p.box(1.78,1.138,s*i,.051,2.102,.084,trim)
         p.box(1.785,1.131,.573*s,.063,2.274,.074,trim,0,0,s*.466,0)
         for(let h of [.412,1.831])p.box(1.803,h,.989*s,.028,.067,.404,night)
         p.box(1.802,1.043,.072*s,.049,.102,.088,brass)
         G(1.694,1.211,s*1.983,half,()=>{
            p.box(0,.119,0,1.04,.763,.084,trim)
            for(let i of sides)for(let j of sides)p.box(i*.237,.126+j*.176,.05,.428,.295,.04,0x425053)
            p.box(0,-.424,.133,1.204,.261,.272,wall)
            p.box(0,-.274,.138,1.253,.05,.297,trim)
            p.box(0,.53,.051,1.186,.075,.182,roof)
         })
      }
      if(!near)return
      p.box(0,3.746,0,.141,.103,6.975,roof)
   })
   if(!near)return
   const f=planting(a,18961)
   for(let j of sides)for(let i=0;i<9;i++)f.bunch(i%2?0:10,27.082,z+j*1.983+(i-4)*.133,.149,.331,.824)
   f.finish()
}

const fountain=[-30.214,.284]
function ruggles(a){
   const {B,R,G,T,m,p,k,near,far,base,geo,plate}=a
   const pale=0xd7c9af,stone=0xcdbda6,wash=0x9d947e
   const [x,z]=fountain
   G(x,base(x,z),z,-half,()=>{
      B(0,.078,0,1.469,.459,1.169,wash)
      B(0,.391,0,1.404,.19,1.137,stone)
      B(0,.612,-.119,1.247,.251,.899,pale)
      B(0,.828,-.119,1.008,.194,.793,stone)
      B(0,1.587,-.131,.879,1.365,.697,pale)
      B(0,2.305,-.131,1.008,.124,.791,stone)
      B(0,2.414,-.113,1.092,.108,.884,pale)
      if(far)return
      const n=near?36:16
      const pts=[[1.877,-.211],[1.877,.256],[1.912,.27],[1.912,.374],[1.888,.415],[1.645,.415],[1.621,.386],[1.621,.269],[1.65,.254],[1.65,.021]]
      geo(new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n,-half,pi),0,0,.33,1,1,1,stone)
      for(let s of sides){
         const q=[0,0]
         for(let i=0;i<9;i++){
            const theta=i/8*half,u=s*(1.661-.772*cos(theta)),v=.309-.412*sin(theta)
            if(i)B((u+q[0])*.5,.109,(v+q[1])*.5,hypot(u-q[0],v-q[1])+.02,.432,.195,pale,atan2(q[1]-v,u-q[0]))
            q[0]=u;q[1]=v
         }
         B(s*1.763,.104,.093,.235,.512,.487,stone)
      }
      B(0,.663,.468,.462,.421,.241,stone)
      B(0,1.224,.229,.641,.385,.044,bronze)
      geo(new T.CylinderGeometry(.328,.328,.058,n),0,1.859,.241,1,1,1,bronze,0,half)
      if(!a.m.ripple){
         const water=m.ripple=new T.MeshStandardMaterial({roughness:.241,metalness:.142,color:0x95b7a5,side:T.DoubleSide})
         water.customProgramCacheKey=()=> 'gramercy-ruggles-2'
         water.onBeforeCompile=q=>{
            q.uniforms.ggNow=k.time||{value:0}
            q.vertexShader='varying vec2 jet;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n jet=uv;')
            q.fragmentShader='varying vec2 jet;uniform float ggNow;\n'+q.fragmentShader.replace('#include <map_fragment>',`
              vec2 w=jet-.5;
              float d=length(w-vec2(.0,.21));
              float a=sin(d*136.-ggNow*6.2),b=sin(2.17*a+36.*w.x+ggNow+sin(w.y*12.));
              float crest=pow(max(0.,a-.02),4.)*(.86+.14*b)*exp(-4.1*d);
              diffuseColor.rgb*=.74+.21*b+.15*a;
              diffuseColor.rgb+=vec3(.45,.54,.547)*crest;
            `)
         }
      }
      const sea=new T.CircleGeometry(1.656,n,pi,pi)
      geo(sea,0,.228,.322,1,1,1,m.ripple,0,-half)
      p.pill(0,.706,.614,.116,.083,.113,bronze,0,0,half)
      let U=.643,V=.697
      for(let j=1;j<=8;j++){
         const t=j/8,u=.643+.367*t,v=.697-.478*t*t
         R(0,V,U,0,v,u,.019-.004*t,m.glass,6);U=u;V=v
      }
      p.ball(0,.229,1.008,.186,.046,.175,0xd3e6de)
      for(let i=0;i<21;i++)p.ball(.106*sin(i*2.39),.233+.058*sin(i*.577)**2,1.008+.075*cos(i*2.39),.021,.03,.019,0xcbe7d9)
      if(!near)return
      plate(3,0,1.226,.258,.628,.38)
      p.item('circle',0,1.859,.274,.656,.656,.237,patina)
      p.ball(-.014,1.919,.278,.214,.278,.093,0x537160)
      p.ball(-.035,1.979,.282,.235,.161,.106,bronze)
      p.ball(.053,1.914,.331,.049,.016,.019,0x243a31)
      p.ball(.062,1.901,.31,.092,.029,.031,0x665d42)
      for(let i=0;i<12;i++)p.ball(.108*sin(.666*i)-.032,1.98+.059*cos(.666*i),.314,.046,.049,.028,bronze)
      p.ball(.089,1.877,.292,.046,.071,.046,patina)
      p.ball(-.018,1.742,.286,.169,.205,.093,patina)
      p.ball(-.052,1.705,.279,.376,.135,.092,bronze)
      for(let s of sides){
         p.item('circle',s*.344,2.555,.233,.152,.146,.297,stone)
         p.ball(s*.346,2.553,.239,.091,.08,.064,wash)
         B(s*.151,2.533,-.108,.357,.135,.655,stone,0,0,-.224*s)
         p.item('circle',s*.104,2.577,.209,.146,.121,.322,wash)
         if(s===1)p.ball(.001,2.581,.188,.103,.138,.141,pale)
         p.ball(s*.048,.741,.612,.043,.048,.028,patina)
      }
      p.ball(0,.76,.599,.162,.218,.047,bronze)
      p.ball(0,.681,.668,.112,.042,.058,night)
   })
}
function booth(a){
   const {k,B,R,G,T,p,near,far,lod,base,geo,plate}=a
   const tan=0xb49d76,light=0xbba883,sand=0xa08865
   const black=0x345148,dark=0x294439,tarnish=0x608775,mid=0x496956
   const x=.618,z=.28,y=base(x,z)
   G(x,y,z,0,()=>{
      for(let [h,w,d,l,c] of [[.053,2.586,2.214,.589,sand],[.406,2.329,2.031,.143,tan],[.558,2.173,1.875,.192,light],
         [.733,1.932,1.693,.204,sand],[1.415,1.734,1.417,1.208,tan],[2.062,1.816,1.508,.127,light],
         [2.161,1.747,1.406,.092,bronze],[2.244,1.609,1.305,.099,black]])B(0,h,0,w,l,d,c)
      if(far){
         B(0,3.414,0,.588,2.141,.438,black)
         B(0,4.658,.114,.314,.398,.327,bronze);return
      }
      if(near){
         plate(-1,0,1.585,.717,1.451,.483)
         for(let s of sides)p.box(s*.819,1.381,.709,.039,1.012,.026,sand)
      }
      // The X frame behind Booth is the curule chair visible from
      // Lexington, with the cloak cascading over the upholstered seat.
      for(let s of sides){
         for(let u of sides){
            const z=-.294+u*.165
            let x=.536*s
            for(let i=0;i<8;i++){
               const h=i/8,t=(i+1)/8
               const X=.536*s*cos(pi*t)
               R(x,2.283+h*1.171,z,X,2.283+t*1.171,z,.046,mid,7)
               x=X
            }
            p.ball(.526*s,3.468,z,.119,.126,.119,mid)
         }
         p.box(s*.538,3.484,-.322,.081,.068,.411,black)
         R(.499*s,3.496,-.447,.424*s,3.485,-.524,.041,black,7)
      }
      p.ball(0,2.927,-.337,.947,.228,.492,mid)
      // Cross sections of the gathered cloak, shoulders, tunic and legs.
      function drape(rings,tint,ribs=0){
         const g=new T.BufferGeometry(),N=near?32:12,pts=[],uv=[],index=[]
         for(let [i,[x,y,z,w,d,v=0]] of rings.entries()){
            for(let j=0;j<N;j++){
               const t=tau*j/N,wrinkle=1+v*(sin(ribs*t+.346*i)+.316*sin(5*t-.153*i))
               const h=ribs?.014*sin(ribs*t+i*.094):0
               pts.push(x+w*sin(t)*wrinkle,y+h,z+d*cos(t)*wrinkle);uv.push(j/N,i/rings.length)
               if(i){
                  const a=(i-1)*N+j,b=(i-1)*N+(j+1)%N
                  index.push(a,b,a+N,b,b+N,a+N)
               }
            }
         }
         g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         g.setIndex(index);g.computeVertexNormals();k.add(g,tint);g.dispose()
      }
      for(let s of sides){
         const x=.143*s,z=.159+s*.063
         p.ball(x,2.344,z+.139,.179,.131,.353,bronze,0,.112*s)
         drape([[x,2.322,z,.079,.095],[x,2.456,z,.058,.074],[x+.037*s,2.694,z,.082,.094],
            [x+.035*s,2.833,z,.104,.099],[x,3.006,z+.059,.087,.107],[x,3.163,.163,.111,.119],[x,3.43,.113,.14,.14]],mid)
      }
      drape([[.0,2.278,-.397,.479,.157,.17],[.0,2.474,-.357,.397,.133,.162],
         [-.018,2.846,-.378,.359,.146,.143],[.018,3.016,-.306,.421,.154,.073],
         [.037,3.314,-.174,.327,.128,.148],[.046,3.79,-.089,.312,.121,.116],
         [.031,4.149,-.042,.301,.152,.139],[.022,4.346,.094,.265,.108,.093]],black,7)
      drape([[0,3.079,.112,.307,.226,.078],[0,3.212,.117,.282,.198,.054],[0,3.61,.091,.234,.186,.092],
         [.016,3.701,.075,.242,.171,.096],[0,3.779,.09,.224,.172,.137],[0,4.059,.089,.301,.194,.082],
         [0,4.243,.064,.329,.209,.039],[.008,4.324,.056,.277,.188,.055],[0,4.384,.068,.198,.147,.139]],bronze,9)
      p.ball(.012,3.719,.087,.516,.082,.436,dark)
      p.ball(.032,4.372,.077,.241,.273,.227,mid)
      // Looking toward Irving. Right hand behind on the chair, left
      // against the breast, head inclined and turned toward his left.
      function arm(x,y,z,X,Y,Z,r,c){
         p.rod(x,y,z,X,Y,Z,r,c);p.ball(X,Y,Z,2*r,2*r,2*r,c)
      }
      arm(-.219,4.221,.051,-.387,4.057,.056,.118,bronze)
      arm(-.387,4.057,.056,-.446,3.807,-.035,.108,bronze)
      arm(-.446,3.807,-.035,-.534,3.541,-.184,.082,mid)
      p.ball(-.537,3.499,-.19,.146,.135,.155,tarnish)
      arm(.217,4.212,.059,.378,4.053,.121,.117,bronze)
      arm(.378,4.053,.121,.415,3.887,.269,.094,mid)
      arm(.415,3.887,.269,.164,4.011,.32,.082,mid)
      p.ball(.105,4.096,.318,.159,.218,.089,tarnish,0,0,0,.721)
      p.ball(.015,4.583,.143,.338,.428,.368,mid,0,.113,.17)
      p.ball(.015,4.69,.068,.386,.323,.423,dark)
      p.ball(.061,4.491,.267,.17,.172,.149,bronze)
      if(!near)return
      for(let s of sides){
         p.ball(.165*s+.016,4.56,.131,.077,.143,.084,mid)
         p.ball(s*.086+.036,4.592,.307,.112,.028,.04,dark,0,0,0,-s*.153)
         p.ball(s*.075+.036,4.562,.307,.06,.021,.023,black)
         p.rod(0,4.158,.319,s*.187,4.331,.157,.022,tarnish)
      }
      p.ball(.063,4.53,.335,.058,.104,.073,tarnish,0,.05,.036)
      p.ball(.061,4.455,.333,.102,.019,.023,black)
      p.ball(.056,4.408,.303,.117,.059,.068,mid)
      const r=k.rng(23182)
      for(let i=0;i<26;i++){
         const t=i*2.398,radius=i<19?.172:.117
         p.ball(.017+radius*sin(t),4.728+(i<19?.086*r():.09),.082+.962*radius*cos(t),.073+.047*r(),.086+.077*r(),.119,i%3?black:mid,0,t,r()*.894)
      }
      for(let i=0;i<4;i++){
         p.ball(-.595+i*.031,3.449,-.114,.026,.108,.033,patina,0,.246,-.33)
         p.ball(.031+i*.031,4.141-i*.016,.365,.027,.104,.023,patina,0,.126,0,.744)
         R(-.23+.041*i,4.269,.216,.054,4.007-.031*i,.314,.013,black,7)
      }
      p.ball(-.036,3.701,.317,.113,.105,.041,mid)
      p.rod(-.11,3.708,.268,-.159,3.337,.326,.022,dark)
      p.ball(-.167,3.334,.329,.13,.179,.056,black)
   })
}

function build(k,lod,base,fence){
   const a=kit(k,lod,base)
   phase(k,...fence.map((part,j)=>function railRun(){fencing(a,part,j)}))
   if(!a.far){
      phase(k,...portal.map((g,i)=>function ironwork(){gate(a,i)}))
      phase(k,...[0,1,2,3].map(j=>function bordersOfGarden(){borders(a,j)}))
      phase(k,...[0,1,2,3,4,5].map(j=>function beds(){formal(a,j)}))
      phase(k,...saplings.map((t,j)=>function canopy(){gardenTree(a,t,11027+j*15)}))
   }
   phase(k,function trustees(){shed(a)},function memorial(){booth(a)},function west(){ruggles(a)})
   if(a.near){
      phase(k,function barberryHedge(){barberry(a)},function rosePetals(){climbers(a)})
      for(let i=0;i<bench.length;i+=10)phase(k,function seats(){
         for(let j=i;j<min(bench.length,i+10);j++)seat(a,j)
      })
      phase(k,function bins(){for(let t of stations)basket(a,t)})
   }
   phase(k,a.p.deliver,function leafRotations(){if(a.near)bind(a);a.stamp.dispose()})
}
function block(x,z,y){
   if(abs(x)>63||abs(z)>31)return false
   if(abs(x-25.198)<1.835&&abs(z-.116)<3.384)return true
   const u=fountain[0]-x,v=z-fountain[1]
   if(u>=.211?(u-.325)**2+v*v<4.133:u>-.714&&abs(v)<(u>-.121?1.793:.876))return true
   if(abs(z)>25.91||abs(x)>57.51){
      for(let [i,[X,Z,A,r]] of portal.entries()){
         const d=(x-X)*cos(A)-(z-Z)*sin(A),s=(x-X)*sin(A)+(z-Z)*cos(A)
         if(s>.413||s< -2.08)continue
         const w=i<2?1.769:1.153
         if(s>-.38&&abs(d)>w-.135&&abs(d)<r+.181)return true
         if(s> -w-.137&&abs(abs(d)-w)<.139)return true
      }
   }
   return false
}
window.GramercyGarden={build,view,surface,block,bench,stations,portal,saplings,fountain,world,local,gardens,planting,panel,lantern,basket,seat}
})()
