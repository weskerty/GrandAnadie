// Eight Spruce Street. See research/spruceStreet.md.
;(()=>{
'use strict'
// Local +X follows Beekman Street to the east. Positive Z faces
// Beekman, negative Z faces Spruce. The base outline is BIN 1087485.
const {PI:pi,sin,cos,atan2,abs,min,max,hypot,floor,round,sqrt}=Math
const tau=2*pi,half=pi*.5,both=[-1,1]
const X=396,Z=1292,angle=-.32627,C=cos(angle),S=sin(angle)
const world=(u,v)=>[X+u*C+v*S,Z-u*S+v*C]
const local=(x,z)=>[(x-X)*C-(z-Z)*S,(x-X)*S+(z-Z)*C]
const height=(k,u,v)=>(k.height||(()=>0))(...world(u,v))
const base=k=>(k.height||(()=>0))(395.36,1291.85)
const lights=0xcac6b8,steel=0x9ba2a4,rail=0x737980,slate=0x4a555e,black=0x232934
const brass=0x9b7d52,bark=0x665548,tan=0xa96f4e,brick=0xbd7549,sand=0xc88b5a,tile=0xa9a39c
const glass=0x3a4c58,deep=0x1b2830,trim=0x5e6a6f
const sat=x=>max(0,min(1,x))
const mix=(a,b,t)=>a+t*(b-a)
const ease=t=>sat(t)**2*(3-2*sat(t))
const corners=[[-23.166,-29.776],[-25.101,20.602],[-23.843,20.577],[-23.838,25.179],[35.867,25.162],[34.784,19.247],[20.955,-29.703]]
const edge=(a,b,i)=>{
   const x=b[0]-a[0],z=b[1]-a[1],w=hypot(x,z),c=x/w,s=-z/w
   return {x:a[0],z:a[1],a:atan2(-z,x),w,c,s,i,at:(u,v=0)=>[a[0]+u*c+v*s,a[1]-u*s+v*c]}
}
// Four sections of the T-shaped plan. Preserve the different wing lengths
// at the terraces on levels 24, 40 and 52.
// y0, y1, floors, rear left and right, neck left and right, north face,
// west and east shoulder setbacks, south face.
const levels=[
   [26.1,84.8,17,-23.62,29.167,-7.239,10.51,-23.401,1.811,.343,17.902],
   [84.8,138.8,16,-20.837,23.563,-7.239,10.51,-23.401,1.811,.343,17.902],
   [138.8,175.7,12,-16.531,20.754,-7.169,10.449,-21.662,2.013,.431,17.902],
   [175.7,256.5,25,-16.531,16.73,-5.613,8.633,-16.799,2.033,2.548,17.902]
]
const tiers=levels.map(([y,Y,n,l,r,u,v,a,b,c,d],i)=>{
   const p=[[l,d],[r,d],[r,c],[v,c],[v,a],[u,a],[u,b],[l,b]]
   const p0=levels.slice(0,i).reduce((t,q)=>t+q[2],7)
   return {p,y,Y,n,i,rise:(Y-y)/n,p0,edges:p.map((q,j)=>edge(q,p[(j+1)%p.length],j))}
})
// The flat wall at Beekman remains planar. All seven other sides have
// distinct groups of fixed-height glazing, separated by folded metal
// piers. Keep the narrow slit windows and the wider two- and three-light
// bays as separate modules. Each row has new plan coordinates.
function groups(t,f){
   const {i,w}=f
   if(!i)return [2,2,1,2,2,2,2,1,2,2,2,2,2].slice(0,[13,11,9,8][t.i])
   if(i===1)return t.i<2?[2,1,2,2,1]:[2,1,2,3]
   if(i===2)return [[2,2,1,2,1],[2,1,2,1],[2,2,1],[1,2]][t.i]
   if(i===3)return t.i<3?[1,2,2,1,2,3]:[1,2,2,2,2]
   if(i===4)return t.i===3?[2,2,1,2]:[2,2,2,1,2]
   if(i===5)return t.i<3?[2,1,2,2,1,3]:[2,1,2,2,2]
   if(i===6)return t.i<2?(t.i?[2,1,2]:[1,2,1,2]):[2,2]
   return t.i===3?[2,1,2,2]:[2,2,1,2]
}
function circuit(t,f,lod){
   const {w,i}=f,arr=groups(t,f),plain=i===0
   const blocks=[]
   for(let j=0;j<=arr.length;j++){
      const end=j===arr.length||j===0,blade=!plain&&!end&&(i+2*j)%4<=1
      const weight=end?.739:plain?.911:blade?1.481:1.068
      const n=plain||end?1:lod===0?(blade?5:4):lod===1?2:1
      for(let q=0;q<n;q++)blocks.push({j,n,q,blade,end,size:weight/n})
      if(!end)for(let q=0;q<arr[j];q++)blocks.push({j,n:arr[j],q,pane:true,size:arr[j]===1?1.164:1.412})
   }
   const scale=w/blocks.reduce((a,b)=>a+b.size,0)
   let width=0
   for(let b of blocks){b.s=width;b.w=b.size*scale;width+=b.w}
   return blocks
}
// Contemporary accounts distinguish planar double glazing from two
// kinds of folded stainless steel. The small movements at each floor
// shift the bay windows, while the curved column and sloping rain screen
// between them read continuously up the tower.
function rowShape(t,f,blocks,j){
   const p=t.p0+j,w=f.w,i=f.i,a=1.37*i+bias[i],q=p*.314
   const ramp=t.i===0?.253+.747*ease((j+.2)/5):1
   const strength=(i===2||i===6?.877:1)*ramp
   const twist=(q,z)=>{
      const a=z*tau/8
      if(!z||z===1)return [0,0]
      const amp=.642*ramp
      return [amp*sin(.792*q+a*2.26),amp*cos(.662*q+a*3.18)]
   }
   const start=twist(q,i),finish=twist(q,(i+1)%8)
   function place(u,d){
      const k=u/w,dx=mix(start[0],finish[0],k),dz=mix(start[1],finish[1],k)
      return [u+f.c*dx-f.s*dz,d+f.s*dx+f.c*dz]
   }
   function line(u){
      if(!i||u<.0001||u>w-.0001)return [u,0]
      const window=ease(min(u,w-u)*.56)
      const x=window*strength
      const sway=.492*sin(a+.666*u+.297*q)+.321*cos(q*1.213+u*.45-.633*a)+.215*sin(u*.286-q*.876+a)
      const h=sin(.887*u-1.103*q+.457*a)
      const fold=sin(.442*u+.639*q+a)
      const belly=.284+.971*h+.638*fold+.242*sin(1.411*u+q*.746+a)+.188*sin(q*1.974+.524*u)
      return [u+.761*sway*x,belly*x]
   }
   const profile=[]
   for(let b of blocks){
      let [u,v]=line(b.s)
      if(!b.pane&&!b.end){
         const [x,d]=line(b.s-b.q*b.w),[X,D]=line(b.s+(b.n-b.q)*b.w)
         const frac=b.q/b.n
         const crest=b.blade?
            (frac<=.4?frac*2.5:(1-frac)/.6):
            4*frac*(1-frac)
         const lip=(b.blade?1.104:.773)+.438*sin(.829*q+b.j*2.916+a)+.181*cos(.67*q+1.114*a)
         u=mix(x,X,frac)
         v=mix(d,D,frac)+strength*crest*lip
      }
      profile.push(place(u,v))
   }
   profile.push(place(w,0))
   return profile
}
const bias=[0,.369,1.572,-.946,2.872,.142,-.257,1.971]
function envelope(k){
   const {T,shared}=k
   if(shared.spruceCurtain)return shared.spruceCurtain
   const m=new T.MeshStandardMaterial({vertexColors:true,metalness:.308,roughness:.292})
   m.name='Eight Spruce · brushed stainless rain screen'
   m.customProgramCacheKey=()=>'Eight Spruce folded curtain 2'
   m.onBeforeCompile=shader=>{
      const sky=k.daylight?.uniforms
      shader.uniforms.spSunAxis=sky?.nySunDir||{value:new T.Vector3(-.395,1.18,.84).normalize()}
      shader.uniforms.spDirect=sky?.nyDirect||{value:1}
      const declarations='varying vec3 spPosition,spNormal,spKey; varying vec2 spUv;\n'
      shader.vertexShader=declarations+shader.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         spPosition=(modelMatrix*vec4(position,1.)).xyz;
         spNormal=mat3(modelMatrix)*normal;
         spKey=color;
         spUv=uv;
      `)
      shader.fragmentShader=declarations+`
         uniform vec3 spSunAxis;
         uniform float spDirect;
         float spHash(vec2 xy){
            vec3 s=fract(xy.xyx*vec3(.1163,.1327,.1862));
            s+=dot(s,s.yzx+11.369);
            return fract((s.x+s.y)*s.z);
         }
         float spCut(float d,float w,float f){return 1.-smoothstep(w-f,w+f,d);}
      `+shader.fragmentShader.replace('#include <color_fragment>',`
         vec3 spN=normalize(spNormal);
         vec3 spV=normalize(cameraPosition-spPosition);
         vec3 spX=vec3(spN.z,0.,-spN.x);
         float spFace=max(.015,dot(spV,spN));
         float spGrazing=pow(1.-clamp(spFace,0.,1.),4.);
         float spCategory=floor(spKey.r+.5);
         vec2 spA=clamp(fwidth(spUv)*.437,.003,.273);
         vec2 spCell=fract(spUv);
         vec2 spEdge=min(spCell,1.-spCell);
         float spRange=distance(cameraPosition,spPosition);
         float spAA=1.-smoothstep(.122,.679,length(spA));
         float spWindow=spCategory==6.?1.:1.-step(.5,spCategory);
         if(spCategory==4.)spWindow=smoothstep(.113-spA.y,.113+spA.y,spEdge.y);
         float spSeed=floor(spKey.g+.5);
         float spLevel=spCategory==6.?spKey.b:floor(spKey.b+.5);
         vec2 spBlock=vec2(spSeed,floor(spUv.y)+spLevel);
         float spQuiet=spHash(spBlock);
         float spInterior=spHash(spBlock+vec2(.13,71.76));
         float spHeat=spHash(spBlock+165.3);
         float spSeam=spCut(spEdge.y,.008,spA.y+.001);
         float spUpright=spCut(spEdge.x,.011,spA.x+.001);
         float spPost=spCut(spEdge.x,.027,spA.x+.001);
         float spBar=spCut(spEdge.y,.021,spA.y+.001);
         float spMullion=max(spBar,spPost);
         float spFrost=spCut(abs(spCell.x-.057),.009,spA.x);
         vec3 spRay=reflect(-spV,normalize(spN+spX*((spQuiet-.5)*.027+.029*(spCell.x-.5))));
         vec3 spSky=mix(vec3(.509,.684,.86),vec3(.147,.319,.576),smoothstep(.011,.604,spRay.y));
         float spLift=smoothstep(23.,218.,spPosition.y);
         vec3 spHorizon=mix(vec3(.094,.119,.147),vec3(.311,.38,.458),spLift);
         vec3 spSurround=mix(spHorizon,spSky,smoothstep(-.217,.162,spRay.y));
         vec2 spSlope=vec2(-dot(spV,spX),-spV.y)/max(.137,spFace);
         #ifdef CITY_INTERIOR
            spSurround=nxOutside(spSurround);
            spSky=nxOutside(spSky);
         #endif
         #ifdef CITY_LOCAL_GLASS
           if(spRange<194.&&(spCategory<2.5||spCategory==6.))
              spSurround=mirrorVista(spPosition,spN,spSlope,spSurround,spSky,mix(.561,.877,spWindow));
         #endif
         vec2 spInside=spCell+vec2(.242,.136)*spSlope;
         float spBlind=smoothstep(.485+.397*spInterior-spA.y,.495+.397*spInterior+spA.y,spInside.y);
         float spShade=max(0.,.467-spQuiet)*.714;
         float spCurtain=spCut(min(spInside.x,1.-spInside.x),spShade,.004+spA.x);
         float spDrape=.86+.137*sin(33.571*spInside.x);
         vec3 spRoom=mix(vec3(.02,.027,.036),vec3(.116,.133,.159),spInterior);
         spRoom=mix(spRoom,vec3(.451,.39,.307)*spDrape,spCurtain*.407*step(.17,spShade)*spAA);
         spRoom=mix(spRoom,vec3(.395,.363,.319),step(.862,spHeat)*.64*spBlind*spAA);
         vec3 spReflect=spSurround*vec3(.753,.872,1.04);
         vec3 spPane=mix(spRoom,spReflect,.367+.326*spGrazing);
         float spReveal=spCut(spEdge.y,.094,.063+spA.y);
         spPane*=.917-.296*spReveal*spAA;
         spPane*=.833+.311*spQuiet;
         spPane=mix(spPane,vec3(.28,.298,.323),spMullion*spAA);
         spPane+=.067*spAA*spFrost;
         vec3 spWarm=vec3(0.);
         if(spCategory==6.){
            // A shallow optical reveal behind each pair of entrance
            // lights. Both leaves share the same room-space projection.
            vec2 o=vec2((spUv.x-.5)*(spKey.b-.125)+.5*spKey.g*spKey.b,
                         .3115+2.329*spUv.y);
            vec2 toPlane=(sign(spSlope)*vec2(2.173,1.51)-o+vec2(0.,1.51))/
                          (spSlope+vec2(.000036));
            float d=min(4.014,min(toPlane.x,toPlane.y));
            vec2 h=o+d*spSlope;
            bool upper=h.y>3.;
            bool wall=abs(h.x)>2.168;
            vec2 wallUv=vec2(wall?d:h.x,h.y);
            vec2 join=abs(fract(wallUv*vec2(1.086,.798))-.5);
            float chip=spCut(min(join.x,join.y),.009,.011);
            vec3 lobby=mix(vec3(.28,.185,.108),vec3(.361,.244,.122),spQuiet);
            if(!wall)lobby*=.31+.763*smoothstep(.86,1.152,h.y);
            lobby*=.843+.129*sin(71.416*wallUv.x)-chip*.289;
            if(upper||h.y<.019){
               vec2 cell=abs(fract(vec2(h.x*.558+.5,d*.569))-.5);
               float lamp=1.-smoothstep(.044,.079,length(cell));
               float penumbra=1.-smoothstep(.051,.286,length(cell));
               lobby=upper?vec3(.356,.294,.209)+vec3(1.7,1.22,.811)*lamp:
                           vec3(.171,.126,.101)*(.87+.2*penumbra);
               if(!upper&&max(cell.x,cell.y)>.485)lobby*=.67;
               spWarm=vec3(.98,.721,.419)*(upper?lamp+penumbra*.131:penumbra*.091);
            }else{
               float alcove=1.-smoothstep(.62,1.383,abs(h.x));
               if(!wall)lobby=mix(lobby,vec3(.06,.038,.023),alcove*.784);
               spWarm+=lobby*(.109+.37*smoothstep(1.676,3.,h.y));
            }
            spPane=mix(lobby,spReflect,.316+.487*spGrazing);
            spWarm*=1.-spGrazing;
            float etched=spCut(abs(spCell.y-.491),.008,spA.y);
            spPane+=.165*etched;
         }
         float spGrain=.006*sin(301.047*spPosition.y+151.12*spPosition.x);
         float spBrushed=.958+.051*spQuiet+spGrain*(1.-smoothstep(8.,22.,spRange));
         float spGlint=spDirect*pow(max(0.,dot(spRay,spSunAxis)),23.);
         float spShine=pow(max(0.,abs(dot(normalize(vec2(spRay.x+.0001,spRay.z)),vec2(.497,.867)))),14.);
         float spBand=.389*spShine*(.216+.784*smoothstep(-.117,.174,spRay.y));
         spBand+=.147*spGrazing+.124*spLift;
         #ifdef CITY_INTERIOR
            spBand*=1.-.94*nxCycle.y;
         #endif
         float spJoint=max(spSeam,spUpright);
         if(spCategory==1.)spJoint=max(spJoint,.69*spCut(abs(spCell.y-.5),.004,spA.y));
         float spSkyCap=smoothstep(-.047,.339,spRay.y);
         vec3 spMetal=mix(vec3(.529,.539,.552),spSurround*.956+.157,.489);
         spMetal*=.767+.233*spSkyCap;
         float spSun=spDirect*pow(max(0.,dot(normalize(spRay.xz+vec2(.0001)),normalize(spSunAxis.xz+vec2(.0001)))),17.);
         spMetal*=spBrushed*(1.-spAA*spJoint*.537);
         if(spCategory==3.)spMetal=vec3(.101,.112,.128);
         diffuseColor.rgb=mix(spMetal,spPane,spWindow);
         vec3 spLight=mix((spSurround*.169+spGlint*.832+spBand*.881)*(1.-spJoint*.619*spAA),
                          spReflect*(.137+.164*spGrazing)*(1.-spMullion*spAA),spWindow);
         if(spCategory==3.)spLight=vec3(.014);
         else spLight+=vec3(.239,.194,.143)*spSun*spSkyCap*(1.-spWindow)+spWarm;
         #ifdef CITY_INTERIOR
            if(nxCycle.x>.0&&spWindow>.0&&spCategory!=6.){
               // A nearby pane includes its floor in the seed. The coarse
               // mesh stores only the floor at the base of a folded strip.
               vec2 suite=spUv+vec2(spSeed-37.*spLevel,spLevel);
               vec3 bulb=nxTenancy(suite,817.,.036,spA*2.288);
               float fabric=.338*spCurtain*step(.17,spShade)+.254*step(.862,spHeat)*spBlind;
               float visible=(1.-spMullion*spAA)*(1.-fabric*spAA)*(1.-.48*spGrazing);
               vec3 bounce=mix(vec3(.684),spRoom+vec3(.588,.544,.507),spAA);
               spLight+=bulb*bounce*visible*spWindow;
            }
         #endif
      `).replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         roughnessFactor=mix(.337,.184,spWindow);
      `).replace('#include <metalnessmap_fragment>',`
         #include <metalnessmap_fragment>
         metalnessFactor=mix(.413,.152,spWindow);
      `).replace('#include <opaque_fragment>',`
         outgoingLight+=spLight;
         #include <opaque_fragment>
      `)
      window.CityLocalGlass?.(k,shader,true)
      k.night?.emission(shader)
   }
   return shared.spruceCurtain=m
}
function skin(k,m){
   const p=[],uv=[],col=[],ix=[],roll=[]
   function panel(a,b,c,d,y,Y,kind,id,s,u=0,U=1,v=0,V=1,shade=null){
      // a,b are left/right on the lower edge. c,d run in the same
      // order along the top edge. Identical heights make a return.
      const i=p.length/3
      p.push(a[0],y,a[1],b[0],y,b[1],d[0],Y,d[1],c[0],Y,c[1])
      uv.push(u,v,U,v,U,V,u,V)
      for(let j=0;j<4;j++)col.push(kind,id,s)
      ix.push(i,i+1,i+2,i,i+2,i+3)
      if(shade)roll.push([i,shade])
   }
   function flush(){
      if(!ix.length)return
      const g=new k.T.BufferGeometry()
      g.setAttribute('position',new k.T.Float32BufferAttribute(p,3))
      g.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2))
      g.setAttribute('color',new k.T.Float32BufferAttribute(col,3))
      g.setIndex(ix)
      if(roll.length){
         g.computeVertexNormals()
         const a=g.attributes.normal,v=new k.T.Vector3()
         for(const [i,[l,r]] of roll){
            for(let j=0;j<4;j++){
               const point=j===1||j===2?r:l,p=i+j
               v.set(mix(a.getX(p),point[0],.816),a.getY(p),mix(a.getZ(p),point[1],.816)).normalize()
               a.setXYZ(p,v.x,v.y,v.z)
            }
         }
      }
      k.add(g,m)
   }
   return {panel,flush}
}
function wing(k,m,t,f,blocks,lod,start,end){
   const {panel,flush}=skin(k,m)
   const identity=t.i*1561+f.i*179
   // The steel flutes subdivide differently at each distance. Address
   // lights by window group and leaf, independently of those divisions.
   const key=(b,i)=>identity+(b.pane?4*b.j+b.q:i)
   if(lod===2){
      // At a distance retain the crests and use an analytical vertical
      // grid. Coarser horizontal bands reduce geometry over the harbor.
      const count=4
      let a=rowShape(t,f,blocks,start)
      for(let j=start;j<end;j+=count){
         const r=min(end,j+count),b=rowShape(t,f,blocks,min(r,t.n-1))
         for(let [i,o] of blocks.entries()){
            panel(a[i],a[i+1],b[i],b[i+1],t.y+t.rise*j,t.y+t.rise*r,
               o.pane?4:5,key(o,i),t.p0,0,1,j,r)
         }
         a=b
      }
      flush();return
   }
   // Only the steel spans move between floor centrelines. The IGUs
   // remain flat and vertical, and the outer ridges can flow past them.
   const bend=(a,b)=>a.map((p,i)=>{
      if(blocks[i]?.pane||blocks[i-1]?.pane)return p
      return [mix(p[0],b[i][0],.357),mix(p[1],b[i][1],.357)]
   })
   function normal(a,i,prev){
      const l=max(0,i-1),r=min(a.length-1,i+1),end=l===i||r===i
      const crease=blocks[i]?.blade&&blocks[i].q===2
      const u=end||crease?(prev?i:l):l,v=end||crease?(prev?r:i):r
      const x=a[v][0]-a[u][0],z=a[v][1]-a[u][1],d=hypot(x,z)||1
      return [-z/d,x/d]
   }
   const depth=lod?0:.154
   let a=rowShape(t,f,blocks,start)
   let lower=bend(a,start?rowShape(t,f,blocks,start-1):a)
   for(let j=start;j<end;j++){
      const next=j+1<t.n?rowShape(t,f,blocks,j+1):a
      const upper=bend(a,next),beyond=bend(next,a)
      const y=t.y+t.rise*j,Y=y+t.rise
      const low=y+.439,high=Y-.467
      for(let [i,b] of blocks.entries()){
         const l=a[i],r=a[i+1],id=key(b,i)+j*37,s=t.p0+j
         const u=b.pane?0:b.q/b.n,U=b.pane?1:(b.q+1)/b.n
         if(!j)panel(l,r,l,r,y,low,2,id,s,u,U,.5,1)
         if(b.pane&&depth){
            const L=[l[0],l[1]-depth],R=[r[0],r[1]-depth]
            panel(L,R,L,R,low,high,0,id,s)
            if(!b.q)panel(l,L,l,L,low,high,3,id,s)
            if(b.q===b.n-1)panel(R,r,R,r,low,high,3,id,s)
            panel(l,r,L,R,low,low,3,id,s)
            panel(L,R,l,r,high,high,3,id,s)
         }else{
            const smooth=b.pane?null:[normal(a,i,true),normal(a,i+1,false)]
            panel(lower[i],lower[i+1],upper[i],upper[i+1],low,high,b.pane?0:1,id,s,u,U,0,1,smooth)
         }
         const last=j===t.n-1
         panel(upper[i],upper[i+1],beyond[i],beyond[i+1],high,last?Y:Y+.439,2,id,s,u,U,0,last?.5:1,
            [normal(a,i,true),normal(a,i+1,false)])
      }
      a=next;lower=beyond
   }
   flush()
}
function slab(k,p,y,mat,down=false){
   const {T}=k
   const ring=p.filter(([x,z],i)=>{
      const [a,b]=p[(i+p.length-1)%p.length],[u,v]=p[(i+1)%p.length]
      return abs((x-a)*(v-b)-(z-b)*(u-a))>.000041
   })
   const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
   const g=new T.ShapeGeometry(shape)
   if(down){
      const a=g.index.array
      for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+2];a[i+2]=t}
      const n=g.attributes.normal
      for(let i=0;i<n.count;i++)n.setZ(i,-1)
   }
   k.add(g,mat,new T.Matrix4().makeRotationX(-half).setPosition(0,y,0))
}
function perimeter(t,lod,high){
   const ring=[]
   for(let f of t.edges){
      const blocks=circuit(t,f,lod)
      const shape=rowShape(t,f,blocks,high?t.n-1:0)
      for(let q of shape.slice(0,-1))ring.push(f.at(...q))
   }
   return ring
}
function tower(k,lod,stage){
   const m=envelope(k)
   for(let t of tiers){
      for(let f of t.edges){
         const blocks=circuit(t,f,lod)
         const stride=lod?t.n:blocks.length>27?6:12
         for(let i=0;i<t.n;i+=stride)stage(function spruceFolds(){
            k.group(f.x,0,f.z,f.a,()=>wing(k,m,t,f,blocks,lod,i,min(i+stride,t.n)))
         })
      }
      stage(function spruceRoof(){
         slab(k,perimeter(t,lod,true),t.Y,t.i===3?0x878682:0x999695)
         if(lod<2)slab(k,perimeter(t,lod,false),t.y,0x746f68,true)
      })
   }
}
// Short roof housings, two round lids, ventilation fans and the
// diagonal davit follow the 2024 municipal orthophoto.
function roof(k,lod){
   const {T,box:B,group:G,rod:R,plane:P}=k
   const near=lod===0
   G(0,256.5,0,0,()=>{
      B(3.26,2.214,5.1,10.686,4.542,9.37,slate)
      B(3.26,4.52,5.1,10.809,.136,9.478,steel)
      B(2.012,1.779,-.274,5.696,3.614,1.576,rail)
      B(6.722,5.519,6.121,3.713,2.048,7.241,trim)
      B(6.722,6.626,6.121,3.877,.174,7.424,steel)
      if(lod===2)return
      const pipe=new T.CylinderGeometry(.08,2.473,.873,18)
      for(let x of [2.074,7.512]){
         R(x,-.023,14.606,x,3.895,14.606,2.377,0x876c54,18)
         k.add(pipe,0xad7957,new T.Matrix4().makeTranslation(x,4.314,14.606))
         for(let h of [.282,1.296,2.46,3.808])R(x,h,14.606,x,h+.074,14.606,2.411,trim,18)
         if(near){
            R(x,4.701,14.606,x,4.865,14.606,.217,steel,8)
            for(let j=0;j<12;j++){
               const t=j*tau/12,u=x+2.48*cos(t),v=14.606+2.48*sin(t)
               R(u,3.899,v,x,4.739,14.606,.017,brass,5)
            }
         }
      }
      B(1.212,.889,-8.021,6.482,1.814,15.381,rail)
      for(let z of [-12.977,-8.021,-3.064]){
         R(1.303,1.693,z,1.303,2.064,z,2.173,steel,20)
         R(1.303,2.048,z,1.303,2.079,z,1.993,black,20)
         if(near){
            for(let i=0;i<7;i++)G(1.303,2.157,z,i*tau/7,()=>B(1.075,0,.176,1.474,.064,.642,0x8f9494,.134,.276))
            R(1.303,2.073,z,1.303,2.428,z,.45,trim,10)
         }
      }
      for(let i=0;i<7;i++){
         const x=-13.916+1.493*i
         B(x,.519,15.183,1.032,1.096,2.379,steel)
         B(x,1.103,15.183,.964,.062,2.282,trim)
      }
      for(let z of [2.417,4.729,7.325])B(-2.144,2.153,z,.189,3.559,1.756,black)
      for(let z of [12.16,12.602])R(-11.83,.275,z,-1.021,.275,z,.147,steel,6)
      B(-6.079,1.027,10.348,2.314,2.092,1.532,trim)
      B(-6.079,2.761,10.348,1.042,1.509,1.152,lights)
      G(-6.079,3.311,10.348,-.532,()=>{
         B(-3.061,0,0,9.272,.352,.363,lights)
         B(.772,.436,0,1.157,.573,1.056,steel)
         B(-7.476,-.294,0,.582,.468,.562,slate)
         for(let s of both)R(0,.581,s*.203,-7.461,.036,s*.211,.033,rail)
      })
      if(near){
         for(let s of both)R(8.514,5.931,4.919+s*1.297,8.514,8.441,4.919+s*1.297,.052,steel)
         for(let j=0;j<11;j++)B(2.162,.467+j*.326,9.886,3.742,.051,.275,steel)
      }
   })
}
function terraces(k,lod,stage){
   if(lod===2)return
   for(const t of tiers)stage(function skyTerrace(){
      const p=perimeter(t,lod,true)
      const inside=t.i<3?perimeter(tiers[t.i+1],lod,false):null
      const {rod:R,box:B}=k
      for(let [i,a] of p.entries()){
         const f=edge(a,p[(i+1)%p.length],i)
         if(f.w<.039)continue
         const [x,z]=f.at(f.w*.5,-.049)
         if(inside&&CityGeo.contains(inside,x,z))continue
         B(x,t.Y+.032,z,f.w+.028,.092,.168,0xa5a5a3,f.a)
         if(!lod&&inside&&f.w>1.342){
            const [u,v]=f.at(f.w*.5,-.539)
            if(CityGeo.contains(inside,u,v)||!CityGeo.contains(p,u,v))continue
            B(x,t.Y+1.051,z,f.w+.041,.047,.054,steel,f.a)
            for(let u of [.019,f.w-.019]){
               const [X,Z]=f.at(u,-.049)
               R(X,t.Y+.063,Z,X,t.Y+1.083,Z,.023,steel,5)
            }
         }
      }
   })
}
const ceiling=6.459
const ground=[[-15.896,-29.763],[-15.896,25.173],...corners.slice(4)]
const schoolEdge=ground.map((p,i)=>edge(p,ground[(i+1)%ground.length],i))
const shoulder=corners.map((p,i)=>edge(p,corners[(i+1)%corners.length],i))
const piers=[-28.732,-20.149,-11.468,-2.853,5.774,14.391,23.501].map(z=>[-22.382-.033*(z+29.776),z])
function surfaces(k,stage){
   const {T,shared}=k
   if(shared.spruceBase)return shared.spruceBase
   const m={skin:envelope(k)}
   function map(id,w,h,draw,span,d,n){
      let seed=2871
      function grain(a){
         for(let i=0;i<a.length;i+=4){
            seed=Math.imul(seed,1664525)+1013904223|0
            const v=n*((seed>>>24)+(seed>>>15&255)-255)/255
            a[i]+=v;a[i+1]+=v;a[i+2]+=v
         }
      }
      const paper=k.paintedSurface?k.paintedSurface(shared,'spruce'+id,w,h,draw,grain):
         new T.MeshStandardMaterial({map:k.tex(w,h,draw),roughness:.861})
      paper.map.wrapS=paper.map.wrapT=T.RepeatWrapping;paper.map.repeat.set(1/span,1/d)
      return paper
   }
   const clay=k.rng(2007)
   m.brick=map('Brick',336,384,(c,w,h)=>{
      c.fillStyle='#bda385';c.fillRect(0,0,w,h)
      for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
         const u=i*21+j%2*10.5,v=j*8,shade=round(clay()*31-13)
         const tint=round(clay()*18-9)
         c.fillStyle='rgb('+[186+shade,109+shade+tint,63+.769*shade+tint]+')'
         c.fillRect(u+.436,v+.325,20.263,7.193)
         c.fillStyle='#4f270e81';c.fillRect(u+.5,v+.214,20.235,.471)
         c.fillStyle='#f8d0a573';c.fillRect(u+.316,v+7.284,20.339,.527)
      }
   },3.428,3.575,27)
   const step=k.rng(931)
   m.plaza=map('Plaza',480,480,(c,w,h)=>{
      c.fillStyle='#625e5a';c.fillRect(0,0,w,h)
      for(let i=0;i<20;i++)for(let j=-1;j<5;j++){
         const x=i*24,y=j*96+i%3*32,v=135+round(44*step())
         c.fillStyle='rgb('+[v+4,v,v-2]+')';c.fillRect(x+.43,y+.542,23.147,94.839)
         c.fillStyle='#ede2d053';c.fillRect(x+.44,y+1.121,22.49,.816)
         c.fillRect(x+.585,y+1.121,.628,93.726)
      }
   },4.663,4.663,25)
   m.wood=map('Ipe',192,384,(c,w,h)=>{
      c.fillStyle='#674834';c.fillRect(0,0,w,h)
      for(let j=0;j<16;j++){
         const q=round(step()*31)
         c.fillStyle='rgb('+[132+q,78+q,41+q]+')'
         c.fillRect(0,j*24+.526,w,22.826)
         for(let i=0;i<36;i++){
            c.fillStyle=i%2?'#2e210e3e':'#efd9b321'
            c.fillRect(step()*w,j*24+.816+21*step(),113*step(),.852)
         }
      }
   },1.974,1.385,18)
   stage(function spruceGraphics(){
      m.opal=new T.MeshStandardMaterial({color:0xe5d5bd,emissive:0xffdfbb,emissiveIntensity:1.744})
      m.satin=new T.MeshStandardMaterial({color:0x9e9d95,metalness:.429,roughness:.328})
      m.bronze=new T.MeshStandardMaterial({color:0x705240,metalness:.398,roughness:.429})
      const sign=(text,w,h,font,bg,fg)=>{
         const tex=k.tex(w,h,(c,w,h)=>{
            c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font=font
            c.textAlign='center';c.textBaseline='middle';c.fillText(text,w*.5,h*.51,w*.945)
         })
         return new T.MeshStandardMaterial({map:tex,roughness:.533})
      }
      m.school=sign('SPRUCE STREET SCHOOL',544,64,'bold 36px Arial','#45505a','#ede8dd')
      m.name=sign('8   S P R U C E',432,68,'34px Arial','#473b35','#f9edda')
      m.number=sign('8',112,152,'115px Georgia','#473b35','#e1d9c6')
      m.drop=sign('NO   STANDING',256,64,'bold 29px Arial','#822a21','#ffe9d0')
      m.fins=map('Intake',224,112,(c,w,h)=>{
         c.fillStyle='#474c4f';c.fillRect(0,0,w,h)
         for(let j=0;j<14;j++){
            c.fillStyle='#222527';c.fillRect(0,j*8,w,3.81)
            c.fillStyle='#687173';c.fillRect(0,j*8+4.15,w,1.04)
         }
      },1.447,.784,7)
   })
   stage(function spruceSurfacesReady(){shared.spruceBase=m})
   return m
}
function schoolBays(k,f,m,lod){
   const {w,i}=f,{box:B}=k,near=!lod,n=[6,0,0,8,1,6,6][i]
   if(!n){B(w*.5,16.278,-.246,w,19.652,.495,m.brick);return}
   const pitch=w/n,span=pitch-1.235,rise=(26.1-ceiling)/4
   B(w*.5,16.283,-.437,w,19.641,.557,m.brick)
   B(w*.5,ceiling+.316,-.116,w,.643,.243,m.brick)
   B(w*.5,26.063,.006,w,.108,.241,rail)
   for(let j=0;j<=n;j++){
      const u=j*pitch+(j===0?.3:j===n?-.3:0),d=j===0||j===n?.606:1.212
      B(u,16.275,-.062,d,19.631,.228,m.brick)
   }
   const panes=skin(k,m.skin)
   for(let j=0;j<n;j++){
      const x=(j+.5)*pitch
      const flank=i===5&&(j===1||j===4)||i===3&&j===3
      for(let r=0;r<4;r++){
         const y=ceiling+r*rise,v=y+.812,H=rise-1.285
         const darkBay=flank&&r===3||i===3&&j===7
         const count=span>5.44?4:3
         B(x,y+rise-.382,-.069,span+.058,.3,.184,m.brick)
         B(x,y+.291,-.093,span+.039,1.046,.229,m.brick)
         const sill=v+.084
         B(x,sill,-.012,span+.13,.171,.357,slate)
         B(x,v+H+.022,-.029,span+.087,.134,.29,trim)
         if(darkBay){
            k.plane(x,v+H*.5,-.09,span,H,m.fins)
            continue
         }
         for(let q=0;q<count;q++){
            const a=x+span*(q/count-.5),b=a+span/count
            panes.panel([a,-.129],[b,-.129],[a,-.129],[b,-.129],v,v+H,0,111*i+j*17+q*7,r)
         }
         if(!near)continue
         B(x,v+.615,-.092,span,.097,.119,slate)
         for(let q=0;q<=count;q++){
            const a=x+span*(q/count-.5)
            B(a,v+H*.5,-.093,.069,H+.081,.109,trim)
            if(q<count&&q%2===0)B(a+span/count*.5,v+.312,-.068,.037,.568,.071,rail)
         }
         if((r+2*j+i)%6===3)k.plane(x+span*(.5/count-.5),v+.325,-.046,span/count-.11,.354,m.fins)
      }
   }
   panes.flush()
}
function shopFloor(k,f,m,lod,Y){
   const {box:B,rod:R,plane:P}=k,{w,i}=f,near=!lod
   const n=[6,7,1,6,5][i],pitch=w/n
   const portals=skin(k,m.skin)
   const groundAt=u=>height(k,...f.at(u,.034))-Y
   B(w*.5,1.941,-.412,w,9.032,.459,i?m.brick:deep)
   B(w*.5,ceiling-.122,-.146,w,.262,.344,i?m.brick:slate)
   for(let j=0;j<=n;j++){
      const x=j*pitch+(j===0?.282:j===n?-.282:0),g=groundAt(x)
      B(x,(ceiling+g)*.5-.196,-.056,j===0||j===n?.569:1.127,ceiling-g+.386,.164,i?m.brick:0x665d56)
      B(x,g+.147,.012,j===0||j===n?.583:1.146,.557,.173,i?0x8a7770:slate)
   }
   for(let j=0;j<n;j++){
      const x=(j+.5)*pitch,u=pitch-1.173,g=groundAt(x),entry=i===0&&j===2,school=i===3&&j===3
      const gate=i===1&&j===4||i===1&&j===5
      const door=entry||school||i===4&&j===1||i===0&&j===4
      const q=g+(door?-.128:.567),top=ceiling-.261,H=top-q
      if(gate){
         B(x,g+2.267,-.038,u,4.743,.146,slate)
         P(x,g+2.29,.047,u-.176,4.543,m.fins)
         continue
      }
      if(i===1&&j===1||i===2||i===3&&j===5){
         B(x,(g+top)*.5,-.069,u,top-g,.24,m.brick)
         P(x,g+2.462,.071,u-.628,3.19,m.fins)
         continue
      }
      const cols=u>6.932?5:4
      for(let a=0;a<cols;a++){
         const l=x+u*(a/cols-.5),r=l+u/cols
         portals.panel([l,-.115],[r,-.115],[l,-.115],[r,-.115],q,top,0,i*171+j*13+a+8847,j)
      }
      if(!near)continue
      if(!door)B(x,g+.363,-.061,u+.063,.532,.245,slate)
      for(let a=0;a<=cols;a++)B(x+u*(a/cols-.5),q+H*.5,-.051,.067,H,.167,m.satin)
      B(x,g+2.807,-.047,u,.086,.167,m.satin)
      if(!door)continue
      const frame=entry?m.bronze:m.satin
      const leaf=school?1.124:1.003
      B(x,g+1.378,-.014,leaf*2.093,2.808,.104,black)
      for(let t of both){
         const u=x+t*leaf*.5
         B(u,g+1.364,.039,leaf-.014,2.721,.083,frame)
         const left=[u-leaf*.5+.0625,.093],right=[u+leaf*.5-.0625,.093]
         portals.panel(left,right,left,right,g+.3115,g+2.6405,6,t,leaf)
         B(u,g+.137,.094,leaf-.122,.277,.032,rail)
         R(x+t*.117,g+.861,.138,x+t*.117,g+1.824,.138,.023,lights)
         for(let y of [.961,1.737])R(x+t*.117,g+y,.085,x+t*.117,g+y,.142,.019,steel)
      }
      if(entry||school){
         for(let t of both){
            B(x+t*1.293,g+1.43,.087,.042,2.803,.133,frame)
            B(x+t*1.305,g+2.482,.15,.114,.394,.029,m.opal)
            k.night?.light(x+t*1.305,g+2.482,.233,0xffd6aa,.841,'lantern')
            B(x+t*1.305,g+2.682,.15,.132,.027,.046,frame)
         }
         B(x,g+3.339,.209,u+.368,.154,school?.821:.589,frame)
         B(x,g+3.148,.092,u-.022,.326,.197,entry?0x473b35:slate)
         P(x,g+3.159,.201,entry?1.769:3.148,.283,entry?m.name:m.school)
      }
      if(entry)P(x+u*.5+.303,g+2.24,.052,.57,.778,m.number)
   }
   portals.flush()
}
// Both entries are outdoor routes. The west passage continues below
// the school between real columns, rather than stopping at the BIN.
const grade=.026
const paving=[
   [[-41.942,-29.938],[-40.136,-2.357],[-40.575,5.253],[-45.421,5.413],
    [-44.941,25.537],[-15.731,25.367],[-15.733,-29.935]],
   [[20.527,-29.912],[34.614,19.271],[35.754,25.433],[49.064,25.668],
    [49.244,-7.873],[47.957,-7.891],[46.033,-14.857],[39.065,-14.917],[39.169,-29.912]]
]
const inCourt=(u,v)=>u< -15.73?CityGeo.contains(paving[0],u,v):u>20.52&&CityGeo.contains(paving[1],u,v)
const inRange=(x,z)=>x>=337&&x<=456&&z>=1247&&z<=1334
function walk(k,x,z){
   if(inRange(x,z)&&inCourt(...local(x,z)))return k.height(x,z)+grade
   return null
}
function pave(k,p,m,Y,lift=grade,uv=(u,v)=>[u*.811+.585*v,v*.811-.585*u]){
   const {T}=k,P=[],U=[],I=[]
   const shape=p.map(([x,z])=>new T.Vector2(x,z))
   const tri=T.ShapeUtils.triangulateShape(shape,[])
   const h=k.height||(()=>0)
   function emit(a){
      const i=P.length/3
      for(const [x,z] of a){
         const [u,v]=local(x,z)
         P.push(u,h(x,z)-Y+lift,v);U.push(...uv(u,v))
      }
      for(let j=2;j<a.length;j++)I.push(i,i+j,i+j-1)
   }
   for(const abc of tri){
      const face=abc.map(i=>world(...p[i]))
      if(h.polygon)h.polygon(face,emit)
      else emit(face)
   }
   if(!I.length)return
   const g=new T.BufferGeometry()
   g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   k.add(g,m)
}
function lobby(k,m,lod,Y){
   const {box:B,rod:R,plane:P}=k
   for(const [x,z] of piers){
      const g=height(k,x,z)-Y+grade
      B(x,(g+ceiling)*.5-.101,z,1.355,ceiling-g+.202,1.712,m.brick)
      B(x,g+.015,z,1.381,.292,1.737,0x7d6d61)
      if(!lod)B(x,g+.159,z,1.403,.046,1.753,rail)
   }
   if(lod)return
   for(let i=0;i<12;i++){
      const z=-27.525+i*4.578
      B(-19.037,ceiling-.008,z-2.208,6.441,.018,.019,0x706967)
      for(let x of [-20.647,-17.411]){
         R(x,ceiling-.027,z,x,ceiling+.015,z,.1,brass,8)
         R(x,ceiling-.039,z,x,ceiling-.024,z,.076,m.opal,8)
         k.night?.light(x,ceiling-.132,z,0xffdeb1,.74,'wash')
      }
   }
   for(let z of [-17.872,10.862]){
      for(let i=0;i<16;i++){
         const x=-21.117+.262*i,g=height(k,x,z)-Y+grade
         const a=atan2(height(k,x+.131,z)-height(k,x-.131,z),.262)
         B(x,g+.012,z,.261,.105,.281,i%2?0x252524:0xd9a231,0,0,a)
         for(let s of both)B(x,g+.01,z+s*.183,.26,.053,.14,i%2?black:0xe6aa31,0,.389*s,a)
      }
   }
   for(let z of [-27.14,2.056,13.611,22.292]){
      const x=-16.784,g=height(k,x,z)-Y+grade
      R(x,g-.088,z,x,g+1.064,z,.089,m.satin,10)
      R(x,g+.932,z,x,g+.968,z,.093,slate,10)
      R(x,g+1.057,z,x,g+1.081,z,.082,lights,10)
   }
   for(let [i,v] of [[1,-1],[4,1]]){
      const [x,z]=piers[i],g=height(k,x,z)-Y+grade
      P(x+.692,g+2.237,z,.616,.159,m.drop,half)
      B(x+.678,g+2.236,z,.015,.19,.649,m.satin)
      B(x+.27,g+.954,z+v*.887,.653,.12,.118,trim)
   }
}
function podium(k,lod,stage,Y){
   stage(function spruceCeiling(){
      slab(k,corners,26.1,0x999894)
      if(lod!==2)slab(k,corners,ceiling,0xb6ada1,true)
   })
   if(lod===2){
      for(let f of shoulder){
         const [x,z]=f.at(f.w*.5)
         k.plane(x,11.813,z,f.w,28.581,0xb67751,f.a)
      }
      return null
   }
   const m=surfaces(k,stage)
   for(const f of shoulder)stage(function sprucePodium(){
      k.group(f.x,0,f.z,f.a,()=>schoolBays(k,f,m,lod))
   })
   for(const f of schoolEdge)stage(function spruceLowerWalls(){
      k.group(f.x,0,f.z,f.a,()=>shopFloor(k,f,m,lod,Y))
   })
   stage(function spruceLobby(){lobby(k,m,lod,Y)})
   for(let p of paving)stage(function spruceAsphalt(){pave(k,p,m.plaza,Y)})
   return m
}
// Beekman Plaza. Keep two clear promenades flanking the long garden
// island. The Spruce Street School side has its own splayed forecourt.
const gardens=[
   [-33.976,-17.125,2.496,13.742],[-33.976,-2.487,2.496,8.661],
   [-33.976,13.742,2.496,13.637],[-25.411,-18.353,2.351,13.149],
   [-25.977,-4.862,2.781,6.989],[-26.286,10.863,2.848,14.229],
   [-40.814,15.731,3.117,11.826]
]
// length, facing side. Side zero is a two-person timber recliner.
const seats=[
   [-32.373,-20.189,3.471,1],[-32.373,-15.928,3.47,1],
   [-35.594,-12.673,2.412,-1],[-35.594,-3.817,3.32,-1],
   [-32.373,-1.872,2.71,1],[-32.272,9.812,3.622,1],
   [-35.594,11.778,3.52,-1],[-32.373,14.261,3.42,1],
   [-35.594,17.662,3.182,-1],[-39.211,-19.885,3.882,1],
   [-39.211,-11.048,2.914,1],[-39.211,-3.117,2.461,1],
   [-38.839,14.743,3.42,1],[-26.969,-16.291,3.547,-1],
   [-27.717,-3.627,2.714,-1],[-28.074,14.066,3.736,-1],
   [-31.981,3.772,2.148,0],[-37.728,6.925,2.148,0]
]
const groves=[
   [-33.719,-18.092,7.871,2.797,.187,4],[-34.116,-11.716,5.272,1.96,.131,6],
   [-33.775,-3.212,6.638,2.44,.167,3],[-34.087,9.346,7.452,2.641,.186,6],
   [-33.731,17.99,6.631,2.614,.181,3],[-25.906,-18.417,5.273,1.599,.172,4],
   [-26.671,-5.948,6.903,1.812,.16,3],[-26.581,12.101,4.864,1.731,.127,6],
   [-41.007,18.127,8.062,3.277,.217,4],[-41.649,11.336,6.922,2.462,.183,6]
]
const grates=[
   [-37.644,-14.851,6.351,2.214,.186,6],[-37.947,-1.428,6.637,2.04,.165,3],
   [-37.361,18.414,5.829,2.179,.142,3],[-28.237,-20.23,7.119,2.37,.18,3],
   [-28.483,2.593,5.923,1.961,.145,3],[-28.355,18.924,6.87,2.41,.185,6]
]
const lamps=[
   [-32.457,-17.959],[-32.419,-4.454],[-35.631,-19.261],[-35.632,1.395],
   [-35.641,14.487],[-32.428,17.713],[-27.967,8.371],[-26.984,-14.172],
   [34.212,-17.613],[42.372,4.771],[45.613,18.381]
]
const rails=[]
for(let i=0;i<11;i++)rails.push([34.597+i*.308,-22.268+i*2.716])
for(let i=0;i<6;i++)rails.push([22.839+i*1.973,-27.58])
const cans=[[-32.339,-11.576],[-35.841,8.422],[-28.211,16.497],[-39.099,-5.122],[41.892,18.391]]
const obstacles=[]
function obstruction(data,radius=.092){
   for(let [x,z,w,d] of data)obstacles.push([x,z,w*.5+radius,d*.5+radius])
}
obstruction(gardens)
obstruction(seats.map(([x,z,w,side])=>[x,z,side?.63:1.13,w]))
obstruction(piers.map(([x,z])=>[x,z,1.36,1.737]))
obstruction([...grates,...lamps,...rails,...[-27.14,2.056,13.611,22.292].map(z=>[-16.784,z])].map(([x,z])=>[x,z,.186,.185]),.139)
obstruction(cans.map(([x,z])=>[x,z,.57,.574]))
function block(x,z){
   if(!inRange(x,z))return false
   const [u,v]=local(x,z)
   if(v< -30.174||v>25.592)return false
   if(CityGeo.contains(ground,u,v))return true
   for(const [a,b,w,d] of obstacles)if(abs(u-a)<w&&abs(v-b)<d)return true
   return false
}
function slope(k,x,z,w,d){
   return [0,atan2(height(k,x,z-d*.5)-height(k,x,z+d*.5),d),
      atan2(height(k,x+w*.5,z)-height(k,x-w*.5,z),w)]
}
function streetKit(k,m,lod,Y){
   const {rod:R,box:B}=k
   for(const [x,z] of rails){
      const y=height(k,x,z)-Y+grade
      R(x,y-.093,z,x,y+1.058,z,.107,m.satin,lod?6:12)
      if(!lod){
         R(x,y-.031,z,x,y+.065,z,.124,rail,10)
         R(x,y+1.053,z,x,y+1.069,z,.103,lights,12)
      }
   }
   for(const [x,z] of lamps){
      const y=height(k,x,z)-Y+grade,h=x>0?4.251:3.184
      R(x,y-.083,z,x,y+h,z,.051,m.satin,7)
      B(x,y+h-.052,z+.194,.216,.112,.47,rail)
      if(lod)continue
      B(x,y+h-.123,z+.213,.163,.037,.347,m.opal)
      k.night?.light(x,y+h-.171,z+.213,0xffe9c8,.798,'path')
      B(x,y+.046,z,.179,.138,.179,steel)
      B(x,y+h-.014,z+.2,.203,.073,.43,m.satin)
      R(x,y+h-.297,z,x,y+h-.019,z+.367,.017,steel,5)
   }
   for(const [x,z] of cans){
      const y=height(k,x,z)-Y+grade
      R(x,y-.014,z,x,y+.924,z,.278,m.satin,12)
      if(lod)continue
      R(x,y+.918,z,x,y+.955,z,.287,slate,12)
      R(x,y+.94,z,x,y+.97,z,.208,black,12)
      R(x,y-.011,z,x,y+.087,z,.283,slate,12)
      for(let j=0;j<16;j++){
         const a=tau*j/16,u=x+.277*sin(a),v=z+.277*cos(a)
         B(u,y+.53,v,.009,.606,.012,trim,a)
      }
   }
   for(const [x,z] of grates){
      const y=height(k,x,z)-Y+grade+.013
      B(x,y,z,1.231,.016,1.232,0x824a34,...slope(k,x,z,1.231,1.232))
      if(lod)continue
      R(x,y-.025,z,x,y+.041,z,.164,bark,10)
      for(let t=-7;t<=7;t++){
         const u=x+t*.076
         B(u,height(k,u,z)-Y+grade+.026,z,.031,.013,1.141,0x41291f,...slope(k,u,z,.093,1.141))
      }
   }
}
function seat(k,m,q,Y,lod){
   const {box:B,rod:R}=k
   const [x,z,w,side]=q,y=height(k,x,z)-Y+grade
   if(!side){
      B(x,y+.202,z,1.072,.446,w,m.wood)
      B(x,y+.523,z+.427,1.071,.165,.731,m.wood,0,-.312)
      B(x,y+.55,z+.919,1.072,.213,.38,m.wood,0,.334)
      if(!lod)for(let j=-3;j<=3;j++)B(x+j*.146,y+.425,z-.504,.006,.009,1.122,bark)
      return
   }
   k.group(x,y,z,half*side,()=>{
      B(0,.42,0,w,.072,.54,m.wood)
      B(0,.705,-.31,w,.397,.074,m.wood,0,-.236)
      for(const a of both){
         const u=(w*.5-.068)*a
         B(u,.181,0,.105,.466,.526,m.satin)
         B(u,.661,-.336,.098,.51,.092,m.satin,0,-.236)
      }
      if(lod)return
      for(let j=-1;j<=1;j++){
         B(0,.459,j*.134,w-.017,.01,.006,0x542e1c)
         B(0,.695+j*.101,-.261-j*.023,w-.011,.008,.022,bark,0,-.236)
      }
      if(w>3.412)B(0,.189,0,.068,.389,.393,steel)
      for(let a of both){
         const u=(w*.5-.066)*a
         B(u,.621,-.006,.081,.042,.564,steel)
         R(u,.424,.192,u,.603,.192,.023,steel)
      }
   })
}
// Low planting, shaded stems, glossy upper leaves and the open
// aggregate under each shrub use a single alpha-tested cutout map.
function understory(k,m){
   const {T}=k
   const sprig=k.tex(128,128,(c,w,h)=>{
      const rng=k.rng(2171)
      for(let j=0;j<34;j++){
         const x=64+(rng()-.5)*81,u=rng()*.77+.199
         const a=1-u,v=122-108*u,y=v+(x-64)**2*.035
         const t=.063*cos(.5*j)
         c.strokeStyle='#665742';c.lineWidth=1.314
         c.beginPath();c.moveTo(64,126);c.quadraticCurveTo(64+3*t,71+34*a,x,y);c.stroke()
         for(let n=0;n<5;n++){
            const r=1-.187*n,b=64+(x-64)*r,V=126-(126-y)*r
            const q=(n%2?-1:1)*(.47+.921*rng()),length=6.428+rng()*7.17
            c.save();c.translate(b,V);c.rotate(q)
            c.fillStyle=['#cac7ad','#e4e2cb','#e4e2cd','#f5f4e1','#b4c193'][floor(rng()*5)]
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-length*.31,.3,-length)
            c.quadraticCurveTo(-6,-length*.417,0,0);c.fill()
            c.strokeStyle='#879164';c.lineWidth=.882
            c.beginPath();c.moveTo(0,0);c.lineTo(.36,-length*.823);c.stroke()
            c.restore()
         }
      }
   })
   m.sprigs=new T.MeshStandardMaterial({map:sprig,emissive:0x0f1806,vertexColors:true,alphaTest:.331,roughness:.814,side:T.DoubleSide})
}
function bed(k,m,b,Y,lod,index){
   const {T,box:B}=k
   const [x,z,w,d]=b
   const h=(u,v)=>height(k,u,v)-Y+grade
   const y=h(x,z),a=slope(k,x,z,w,d)
   B(x,y+.154,z,w,.57,d,0x8a8278,...a)
   B(x,y+.437,z,w-.207,.052,d-.211,0x51473b,...a)
   for(const t of both){
      const u=x+t*(w*.5-.055),v=z+t*(d*.5-.055)
      B(u,h(u,z)+.456,z,.113,.065,d+.011,tile,...a)
      B(x,h(x,v)+.456,v,w-.113,.065,.11,tile,...a)
   }
   if(lod)return
   for(let i=1,n=round(d/2.164);i<n;i++){
      const v=z-d*.5+i*d/n
      B(x,h(x,v)+.191,v,w+.006,.482,.013,0x695e54,...a)
   }
   const P=[],N=[],U=[],C=[],I=[],color=new T.Color(),dice=k.rng(index*4633+1973)
   for(let v=z-.5*d+.515;v<z+.5*d-.19;v+=.49+.291*dice()){
      for(let u=x-.5*w+.426;u<x+.5*w-.288;u+=.454+.274*dice()){
         const Y=h(u,v)+.432,H=.223+.426*dice()
         const grass=dice()<.37,tip=grass?.264:H
         color.setHex([0x9ea855,0x62773b,0x416533,0x648a36,0x586632,0xb6bd75][floor(dice()*6)])
         for(let j=0;j<(grass?5:11);j++){
            const t=2.38*j+.475*dice(),s=sin(t),c=cos(t)
            const r=.316*dice(),W=.21+.271*dice(),y=Y+tip*(.842+.491*dice())
            const xi=u+r*c,zi=v+r*s,i=P.length/3
            P.push(u,Y,v,xi-.5*W*s,y-.1,zi+.5*W*c,xi,y+.096,zi,xi+.5*W*s,y-.116,zi-.5*W*c)
            U.push(.5,0,1,.5,.5,1,0,.5)
            for(let a of [.657,1.027,1.37,.961]){
               N.push(c*.869,.565,s*.869)
               C.push(color.r*a,color.g*a,color.b*a)
            }
            I.push(i,i+1,i+2,i,i+2,i+3)
         }
      }
   }
   const g=new T.BufferGeometry()
   g.setIndex(I)
   for(let [a,n] of [['position',P],['color',C],['normal',N]])g.setAttribute(a,new T.Float32BufferAttribute(n,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   k.add(g,m.sprigs)
}
function plaza(k,m,lod,stage,Y){
   if(!m)return
   stage(function spruceFurniture(){streetKit(k,m,lod,Y)})
   stage(function spruceSeats(){
      for(let q of seats)seat(k,m,q,Y,lod)
   })
   if(!lod)stage(function spruceSprigs(){
      if(!m.sprigs)understory(k,m)
   })
   for(const [i,b] of gardens.entries())stage(function spruceGarden(){bed(k,m,b,Y,lod,i)})
   stage(function spruceCanopies(){
      const planted=k.world?.motion?.t?.planted
      if(planted){
         const rows=[...groves,...grates].map(([x,z,h,r,d,s],i)=>
            [x,height(k,x,z)-Y+grade+(i<groves.length?.401:0),z,h,r,d,s,2.693*i])
         planted(rows,{name:'Beekman Plaza',far:!!lod})
      }
   })
}
function model(k,lod=0){
   const stage=k.phases||((...steps)=>steps.forEach(f=>f()))
   const Y=base(k)
   k.group(X,Y,Z,angle,()=>{
      tower(k,lod,stage)
      terraces(k,lod,stage)
      const m=podium(k,lod,stage,Y)
      plaza(k,m,lod,stage,Y)
      stage(function spruceFans(){roof(k,lod)})
   })
}
window.SpruceStreet={build:model,world,local,walk,block}
})()
