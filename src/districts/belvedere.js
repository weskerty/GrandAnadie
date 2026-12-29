// Vista Rock and the Great Lawn. Metric plan aligned with Central Park.
// Local origin at the south bank of Turtle Pond. Elevations are absolute.
;(()=>{
 const {PI,sin,cos,atan2,hypot,abs,floor,ceil,min,max,sqrt}=Math
 const tau=PI*2,X=-1060,Z=-6800,A=CityGeo.theta-29*CityGeo.radians,C=cos(A),S=sin(A)
 const bins=['1083837','1088650','1088627','1083817','1083829']
 const inside=(x,z,l,r,b,t)=>x>l&&x<r&&z>b&&z<t
 const clamp=(t,l=0,h=1)=>min(h,max(l,t))
 const worldPoint=(x,z)=>[X+C*x+S*z,Z+C*z-S*x]
 const local=(x,z)=>[(x-X)*C-(z-Z)*S,(z-Z)*C+(x-X)*S]
 const lawn=(u,v)=>abs((u-42)/103)**2.35+abs((v+272)/146)**2.35<1
 function clear(x,z){
   return inside(x,z,-59,-10,-5,33)||inside(x,z,-95,-39,-100,-32)||inside(x,z,-19,-10,-82,-63)||inside(x,z,-41,-31,32,37)||inside(x,z,-36,-11,-61,-29)||lawn(x,z)||inService(x,z,.421)||atPlinth(x,z,.644)||
      inside(x,z,-118,-102,1,11)&&((x-bx)**2+(z-bz)**2<18.6||(x+116)**2+(z-8.62)**2<2.74)
 }
 const casts=[[-72.446,-100.969,.57,.52],[-65.66,-100.923,.867,.597]]
 function atPlinth(x,z,pad){
   if(!inside(x,z,-74,-64,-102.4,-99.5))return false
   return casts.some(([u,v,w,d])=>abs(x-u)<w+pad&&abs(z-v)<d+pad)
 }
 function maskTree(x,z){
   if(x<X-225||x>X+188||z>Z+54||z<Z-460)return false
   return clear(...local(x,z))
 }
 function maskFurniture(x,z){
   if(x<X-225||x>X+188||z>Z+54||z<Z-460)return false
   const [u,v]=local(x,z)
   return clear(u,v)||inside(u,v,-151,-54,-24,31)
 }
 // Fill gaps between the mapped path polygons. The stone steps and
 // timber deck are separate, walkable surfaces, not mapped footpaths.
 const paths=[
   [[-64.2,16],[-68,16],[-73,15],[-76,14],[-78.4,12],[-79,8],[-83,6],[-88,4],[-93,1],[-97.3,0]],
   [[-68,16],[-68,21],[-59,26],[-49,29],[-46,33],[-36.6,34],[-31,33],[-26,31],[-21,33]],
   [[-91,-47.5],[-81,-47.5],[-69,-48],[-61,-50],[-51.7,-51.17]],
   [[-94,-46],[-93,-56],[-92,-64],[-93,-74],[-92,-84],[-93,-93],[-93,-100],[-91,-105]],
   [[-93,-62],[-108,-60],[-112,-60]],
   [[-60,16],[-65,10],[-66,5],[-70,.4],[-77,-3.65],[-84,-2.3],[-90,-1],[-97.3,0]],
   [[-14,-82],[-11,-90],[-7,-100]]
 ]
 const beds=[
   [[-120,22],[-120,20],[-119,18],[-119.2,16],[-121,14.6],[-125,15.5],[-127,15],[-129,13],[-128,9],[-126,6],[-124,4],[-122,3.4],[-120,4.3],[-120,6],[-121,9],[-120,11],[-118,13],[-114,14.4],[-111.7,14.2],[-111,12.55],[-112,10],[-112,8],[-111,6]],
   [[-141,6],[-138,13],[-137,18],[-134,20],[-131,20],[-123,22],[-116,24]],
   [[-98,0],[-99,6],[-102,14],[-107,21],[-117,27],[-127,31]],
   [[-105,-5],[-108,-3],[-113,-3],[-121,-2],[-128,1],[-132,6],[-134,10]]
 ]
 function segment(x,z,a,b){
   const d=b[0]-a[0],e=b[1]-a[1],u=x-a[0],v=z-a[1],t=clamp((d*u+e*v)/(d*d+e*e))
   return (u-t*d)**2+(v-t*e)**2
 }
 const deck=39.62,roof=45.24,crest=49.36
 // Lower and upper creases of the schist. North is towards the pond.
 // The same ledges define the foot of the terrain collision polygon.
 const ledges=[
   [-59.18,13.11,-51.78,13.22,36.32],[-57.92,7.23,-51.8,7.69,37.52],
   [-59.3,1.36,-51.75,1.56,38.11],[-56.25,-3.27,-51.43,1.77,38.44],
   [-53,-4.75,-48.18,1.62,37.86],[-49.23,-6.42,-45.74,1.66,37.43],
   [-44.7,-5.12,-42.21,1.54,37.61],[-41.86,-4.04,-39.9,1.68,38.59],
   [-39.41,-4.72,-39.8,6.93,38.43],[-36.44,-3.26,-39.53,8.92,38.05],
   [-33.59,-2.93,-34.6,8.99,37.32],[-32.34,-1.52,-34.65,12.15,36.86],
   [-29.02,-2.74,-31.15,12.26,37.34],[-26,-1.44,-28.35,12.24,36.51],
   [-24.09,-3.13,-24.36,12.29,36.07],[-20.38,-4.55,-20.87,12.48,37.13],
   [-16.97,-2.82,-17.28,12.42,37.93],[-13.35,.76,-17.24,15.41,38.32],
   [-12.55,4.81,-17.16,17.61,36.61],[-10.2,12.49,-17.26,19.84,37.24],
   [-11.4,22.08,-17.1,21.97,36.69],[-20.02,26.6,-21.4,22.08,36.09],
   [-30.15,25.22,-30.22,21.57,37.13],[-32.47,23.06,-32.56,21.5,36.8]
 ]
 const talus=ledges.map(p=>p.slice(0,2)).concat([[-32.63,14.1]])

 let terrain=()=>0
 const grade=(x,z)=>terrain(x*C+z*S+X,z*C-x*S+Z)
 let steps
 const flight=(x,z,dx,dz,length,width,N,from,to)=>({x,z,dx,dz,length,width,N,from,to})
 function init(k){
   terrain=k.height||(()=>0)
   steps=[
     flight(-36.55,34.3,0,-1,12.5,6.9,32,grade(-36.55,34.3)+.03,deck),
     flight(-64.2,16,1,0,12.2,3.22,32,grade(-64.2,16)+.052,deck),
     flight(-29.14,20.53,1,0,9.36,1.81,32,deck,roof)
   ]
 }
 const stepY=(f,i)=>f.from+(f.to-f.from)*clamp(i/f.N)
 const plateau=(x,z)=>inside(x,z,-52,-16.9,11.83,21.8)||inside(x,z,-52,-39.65,1.42,12.5)||inside(x,z,-52,-34.5,8.8,16.8)||inside(x,z,-44,-30,12.02,22.23)
 const apronD=39.71,apronW=2.241+(44-apronD)*.831,apronR=hypot(apronD,apronW)
 const apron=t=>{
   const q=max(0,abs(t)-apronW),r=apronR-.108*min(11.75,q)
   return sqrt(r*r-t*t)
 }
 const arcade=(x,z)=>{
   const u=x+55.65,v=z+62.25,d=u*cos(3.984)+v*sin(3.984)
   if(d<25||d>53.84)return null
   const lateral=u*sin(3.984)-v*cos(3.984),q=abs(lateral)
   if(d>=apronD)return q<2.241+max(0,44-d)*.831?[d,q]:null
   if(lateral< -21.55||lateral>14.2||u*u+v*v<34.6**2)return null
   return q<=apronW||d<apron(lateral)?[d,q]:null
 }
 const birdwalk=(x,z)=>inside(x,z,-16.64,-11.44,-69.72,-64.77)||inside(x,z,-15.17,-12.88,-82.3,-68)
 const bridge=z=>30.57-.15*clamp((-z-70)/12.3)
 // The Stover overlook faces west across the Swedish Cottage. The
 // bluestone fan sinks into the hillside at the ends of its five steps.
 const bx=-106.9,bz=6,bSpan=1.469,bR=2.216,bRise=.127,bRun=.338,bCount=5
 const benchY=()=>grade(bx+2.24,bz)+.044
 function overlook(x,z){
   const u=x-bx,v=z-bz,r=hypot(u,v)
   if(r<=bR)return benchY()
   if(r>bR+bRun*bCount||abs(atan2(v,u))<bSpan)return null
   return max(grade(x,z)-.173,benchY()-ceil((r-bR)/bRun)*bRise)
 }
 function walk(x,z,y){
   if(!steps||!inside(x,z,-115,0,-107,38))return null
   if(birdwalk(x,z))return bridge(z)
   if(abs(x-bx)<4&&abs(z-bz)<4)return overlook(x,z)
   if(arcade(x,z))return grade(x,z)+.047
   for(const f of steps){
     const u=x-f.x,v=z-f.z,p=u*f.dx+v*f.dz
     if(p>=0&&p<=f.length+.02&&abs(v*f.dx-u*f.dz)<f.width*.5)return stepY(f,1+floor(p*f.N/f.length))
   }
   if(plateau(x,z)){
     if(x>-30.61&&y>roof+.58)return roof
     return deck
   }
   // Flare the west approach to the full 3.22 m stair width.
   if(x>=-68&&x< -64.2&&abs(z-16)<.966+(x+68)*.644/3.8)return grade(x,z)+.041
   for(const p of paths)for(let i=1;i<p.length;i++)if(segment(x,z,p[i-1],p[i])<.926)return grade(x,z)+.022
   return null
 }
 const bowl=(x,z)=>{
   const u=x+55.65,v=z+62.25,r=hypot(u,v),a=atan2(v,u)
   return r<35&&r>12.5&&(a< -1.16||a>2.82)
 }
 // Plan of the three Delacorte support buildings. Use the same
 // rotation on the footpaths, tree plots and exterior envelopes.
 const serviceBuildings=[
   [-100.47,-78.72,9.28,18.18,.01,6.43],
   [-74,-39.33,19.55,7.25,.21,4.32],
   [-69.1,-35.04,6.3,3.34,.21,3.24]
 ].map(([x,z,w,d,a,h])=>({x,z,w,d,a,h,c:cos(a),s:sin(a)}))
 function inService(x,z,pad){
   if(!inside(x,z,-106,-63,-89,-32))return false
   for(const b of serviceBuildings){
     const u=x-b.x,v=z-b.z
     if(abs(u*b.c-v*b.s)<b.w*.5+pad&&abs(u*b.s+v*b.c)<b.d*.5+pad)return true
   }
   return false
 }
 function block(x,z,y){
   if(!inside(x,z,-170,160,-430,35))return false
   if(bowl(x,z)||inService(x,z,.143)||atPlinth(x,z,.113))return true
   if(hypot(x+55.65,z+62.25)<9.39)return true
   if(z>-90&&z< -40){
     const a=x+55.65,b=z+62.25
     if(abs(.671*a-.742*b)<8.83&&.742*a+.671*b>.1&&.742*a+.671*b<5.62)return true
   }
   const rail=arcade(x,z)
   if(rail&&rail[0]>43.53&&rail[0]<52.97&&rail[1]>2.126)return true
   if(birdwalk(x,z))return x< -16.33||x> -11.75||z> -65.04||(z< -69.42&&(x< -14.92||x> -13.12))
   if(x>bx-.25&&x<bx+3.416&&abs(z-bz)<3.416){
     const u=x-bx,v=z-bz,r=hypot(u,v)
     if(r>1.997&&r<3.314&&abs(atan2(v,u))<bSpan+.046)return true
   }
   if(x< -115&&x> -117&&hypot(x+116,z-8.62)<.69)return true
   if(x< -66||x> -9||z< -14)return false
   for(const f of steps||[]){
     const u=x-f.x,v=z-f.z,p=u*f.dx+v*f.dz,q=abs(v*f.dx-u*f.dz)
     if(p>=0&&p<=f.length&&q<f.width*.5+.21){
       if(f.from===deck&&y<deck+2.37&&p>2.45)return true
       return q>f.width*.5-.195&&p>.25&&p<f.length-.12
     }
   }
   if(plateau(x,z)){
     if(x< -51.56&&abs(z-16)>1.36||x> -17.34||z<1.93)return true
     if(z>21.43&&(x< -39.76||x> -33.38))return true
     if(x> -40.06&&z<9.17||x> -34.96&&z<12.26)return true
     if(x> -30.92){
       if(y>roof+.56){
         if(x< -30.1||z<12.63||z>21.73||x> -17.9||z>19.49&&x> -29.23&&x< -20.09)return true
         if(x>-23.86&&abs(z-15.173)<.361)return true
         if(abs(x+23.65)<.4&&z>15.15&&abs(z-17.17)>.973)return true
         return false
       }
       if(x< -30.04&&abs(z-14.95)>1.03&&abs(z-18.1)>1)return true
       if(z<12.65||x> -17.96||z>21.83)return true
     }
     return false
   }
   return CityGeo.contains(talus,x,z)||inside(x,z,-52.49,-16.49,10.9,22.32)||inside(x,z,-53,-38.9,-1,15)||inside(x,z,-39,-19,-1.8,12.1)
 }
 // Skin several hundred separate mouldings, flower drifts and rails from
 // a single page of temporary vertices. k.add copies its input before it
 // returns. A nested skin gets a separate page for the duration of its call.
 let scratch
 // Each temporary page is tightly packed and indexed. Accumulate area
 // weighted normals directly on Float32 arrays while they are still hot.
 function surfaceNormals(p,i,N,count,total){
   N.fill(0,0,count*3)
   for(let j=0;j<total;j+=3){
     const a=i[j]*3,b=i[j+1]*3,c=i[j+2]*3
     const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
     const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
     const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u
     N[a]+=X;N[b]+=X;N[c]+=X
     N[a+1]+=Y;N[b+1]+=Y;N[c+1]+=Y
     N[a+2]+=Z;N[b+2]+=Z;N[c+2]+=Z
   }
   for(let j=0;j<count*3;j+=3){
     const x=N[j],y=N[j+1],z=N[j+2],factor=1/(sqrt(x*x+y*y+z*z)||1)
     N[j]=x*factor;N[j+1]=y*factor;N[j+2]=z*factor
   }
 }
 function sheets(k,mat,fn){
   const {T}=k,s=scratch||{
     p:new Float32Array(6144),u:new Float32Array(4096),
     normal:new Float32Array(6144),c:new Float32Array(6144),i:new Uint16Array(3072),
     t:new T.Color(),g:new T.BufferGeometry()
   }
   scratch=null
   const {p,u,c,i,t,g}=s
   let n=0,j=0,previous=-1
   function submit(){
     if(!j)return
     g.setAttribute('position',new T.BufferAttribute(p.subarray(0,3*n),3))
     g.setAttribute('uv',new T.BufferAttribute(u.subarray(0,2*n),2))
     g.setAttribute('color',new T.BufferAttribute(c.subarray(0,3*n),3))
     g.setIndex(new T.BufferAttribute(i.subarray(0,j),1))
     g.setAttribute('normal',new T.BufferAttribute(s.normal.subarray(0,3*n),3))
     surfaceNormals(p,i,s.normal,n,j);k.add(g,mat)
     n=j=0
   }
   function push(a){
     const h=n*3,b=n++*2
     p[h]=a[0];p[h+1]=a[1];p[h+2]=a[2]
     u[b]=a[3]??a[0];u[b+1]=a[4]??a[2]
     c[h]=t.r;c[h+1]=t.g;c[h+2]=t.b
     if(a.length===8){c[h]*=a[5];c[h+1]*=a[6];c[h+2]*=a[7]}
   }
   function face(a,b,d,e,tint=0xffffff){
     if(n+4>2048)submit()
     if(tint!==previous){t.setHex(tint);previous=tint}
     i[j++]=n;i[j++]=n+1;i[j++]=n+2
     if(e){i[j++]=n;i[j++]=n+2;i[j++]=n+3}
     push(a);push(b);push(d);if(e)push(e)
   }
   try{fn(face);submit()}finally{scratch=s}
 }
 function materials(k){
   const {T}=k,R=k.rng(187241)
   // Each canvas is painted offscreen. Delay publishing the common bank
   // until every surface is finished, even on a cancelled rapid fly-by.
   const paint=(...f)=>k.phases(...f)
   // Tile one neutral grain layer over all six surfaces. No GPU readback
   // or full-resolution per-pixel passes on camera jumps.
   const grit=document.createElement('canvas');grit.width=160;grit.height=160
   const G=grit.getContext('2d',{willReadFrequently:true})
   paint(function stipple(){
     const p=G.createImageData(160,160),a=p.data
     let state=19331
     for(let i=0;i<a.length;i+=4){
       state=(Math.imul(state,1664525)+1013904223)>>>0
       const v=((state>>>24)+(state&255))*.5
       a[i]=a[i+1]=a[i+2]=v;a[i+3]=255
     }
     G.putImageData(p,0,0)
   })
   function painted(w,h,draw,grain){
     const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
     const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     paint(function layer(){
       const g=canvas.getContext('2d',{willReadFrequently:true})
       draw(g,w,h)
       if(grain){
         g.globalAlpha=.151;g.fillStyle=g.createPattern(grit,'repeat');g.fillRect(0,0,w,h)
       }
       map.needsUpdate=true
     })
     return map
   }
   function material(w,h,scaleX,scaleY,draw,bump){
     const m=new T.MeshStandardMaterial({map:painted(w,h,draw,true),roughness:.856})
     const {map}=m
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(scaleX,scaleY)
     m.side=T.DoubleSide;m.vertexColors=true
     if(bump&&!k.eco){m.bumpMap=map;m.bumpScale=bump}
     return m
   }
   function rgb(n,b=0){return 'rgb('+[n+b,n+b*.68,n-b*.43].map(Math.floor).join(',')+')'}
   // Local schist has a fine horizontal split, pale bedding planes and
   // washed quartz. Image-space grain sits underneath the block faces.
   function variegate(g,w,h,seed,coarse=8){
     const tex=document.createElement('canvas')
     tex.width=96;tex.height=96
     const ctx=tex.getContext('2d',{willReadFrequently:true}),p=ctx.createImageData(96,96),pixels=p.data
     let val=seed
     for(let i=0;i<pixels.length;i+=4){
       val=(Math.imul(val,1664525)+1013904223)>>>0
       const c=val>>>24
       pixels[i]=pixels[i+1]=pixels[i+2]=c;pixels[i+3]=255
     }
     ctx.putImageData(p,0,0)
     g.save()
     for(let n of [coarse,coarse*3,80]){
       g.globalAlpha=n===80?.093:.095
       g.drawImage(tex,0,0,n,n,0,0,w,h)
     }
     g.restore()
   }
   const veneer=material(768,512,1/5.4,1/3.52,(g,w,h)=>{
     const R=k.rng(87421)
     g.fillStyle='#aca598';g.fillRect(0,0,w,h)
     const beds=[0,31,66,110,139,176,213,244,280,311,353,381,413,441,482,h]
     for(let j=1;j<beds.length;j++){
       const y=beds[j-1],v=beds[j]-y
       for(let x=-R()*109;x<w;){
         const d=53+R()*98,L=96+R()*62+(R()<.117?29:0),t=R()*28-7
         const u=x+1.1,b=d-2
         const col=l=>'rgb('+[l+3+t*.61,l+1+t*.32,l-t*.23].map(floor).join(',')+')'
         g.fillStyle=col(L);g.fillRect(u,y+1,b,v-2)
         for(let k=0;k<15;k++){
           const z=u+R()*(b*.82),h=y+2+R()*(v-6),len=min(9+R()*74,u+b-z)
           g.fillStyle=col(L+(R()-.5)*32)
           g.fillRect(z,h,len,.55+2.51*R())
         }
         // Flaked faces catch the sun under a light mortar lip.
         g.fillStyle='#29262198';g.fillRect(u,y+v-3.45,b,2.46)
         g.fillStyle='#2b292548';g.fillRect(u,y+1,2,v-4)
         g.fillStyle='#f5ede2bf';g.fillRect(u+2,y+1,b-4,1.57)
         const x0=u+5+R()*(b-10)
         if(R()<.286){
           g.beginPath();g.moveTo(x0,y+2)
           for(let k=1;k<5;k++)g.lineTo(x0+R()*8-k,y+v*k*.24)
           g.lineWidth=.82;g.strokeStyle='#31282079';g.stroke()
         }
         g.fillStyle='#312e2b62'
         for(let i=0;i<9;i++)g.fillRect(u+2+R()*(b-11),i%2?y+1:y+v-4,.8+R()*7,.8+R()*2.2)
         x+=d
       }
     }
     variegate(g,w,h,1073)
   },.061)
   // Pale quartz strings and darker runnels survive the masonry mip
   // levels at Turtle Pond. Cross the repeating tile in world space so
   // the same vertical stain never runs down every bay.
   veneer.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 vistaPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vistaPosition=position-vec3(-1060.,39.62,-6800.);
     `)
     s.fragmentShader='varying vec3 vistaPosition;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec3 v=vistaPosition;
       float u=dot(v.xz,vec2(.952,.833));
       vec3 split=texture2D(map,vec2(u*.069+v.y*.033,v.y*.087)).rgb;
       float run=texture2D(map,vec2(u*.221-.062*v.y,v.y*.028+.321)).r;
       float stain=clamp(.45-run+split.b*.698,.06,.711);
       float damp=(1.-smoothstep(-7.,.4,v.y))*(.371+stain*.851);
       diffuseColor.rgb*=mix(vec3(1.05,1.039,1.015),vec3(.67,.66,.613),damp);
       diffuseColor.rgb*=clamp(.751+split*.736+run*.429,.6,1.274);
       diffuseColor.rgb*=1.-.213*stain*(1.-smoothstep(.071,.88,abs(v.y+.289)));
     `)
   }
   veneer.customProgramCacheKey=()=> 'vistaSchist1'
   // Silver granite trim and an ashlar-paved court. Keep the mineral
   // shading gentle across the diagonal seams and the two arch reveals.
   const trim=material(384,384,.625,.625,(g,w,h)=>{
     const R=k.rng(78112)
     g.fillStyle='#c2bfb6';g.fillRect(0,0,w,h)
     for(let i=0;i<1584;i++){
       const l=147+floor(R()*76)
       g.fillStyle=rgb(l,3)
       g.fillRect(w*R(),h*R(),.31+R()*4.8,.48+R()*1.89)
     }
     variegate(g,w,h,287111,14)
   },.029)
   // A continuous, checked bluestone pavement follows the restored
   // terrace design across the four separately fitted court blocks.
   const slab=material(512,512,1/4.88,1/4.88,(g,w,h)=>{
     const r=k.rng(57123)
     g.fillStyle='#656563';g.fillRect(0,0,w,h)
     for(let j=0;j<8;j++)for(let i=0;i<8;i++){
       const x=i*64,y=j*64,a=(i+j)%2,L=floor((a?138:128)+r()*17)
       g.fillStyle='rgb('+[L-3+5*a,L+1,L+4-5*a].join(',')+')'
       g.fillRect(x+.8,y+.8,62.6,62.6)
       g.fillStyle='#f6f4e84a';g.fillRect(x+1,y+1,62,1.23);g.fillRect(x+1,y+1,1.33,62)
       g.fillStyle='#2d302d4f';g.fillRect(x+1,y+62,62,1.08);g.fillRect(x+62,y+1,1.08,62)
       for(let n=0;n<13;n++){
         const X=x+2+r()*52,Y=y+2+r()*58
         g.fillStyle=n%3?'#dad8c216':'#1728291c'
         g.fillRect(X,Y,.69+r()*min(17,x+62-X),.38+r()*1.63)
       }
       for(let n=0;n<2;n++){
         g.fillStyle='#4a484566';g.fillRect(x+1+r()*58,y+(n?62:0),r()*5,r()*2.36)
       }
     }
     variegate(g,w,h,81394,18)
   },.021)
   // Individually cut, reclaimed redwood from city water towers.
   const wood=material(384,512,.414,.276,(g,w,h)=>{
     const R=k.rng(6523),palette=['#975942','#8d5f47','#996e51','#946249','#875945','#86513c','#986448','#aa7857']
     g.fillStyle='#31231c';g.fillRect(0,0,w,h)
     for(let i=0;i<16;i++){
       const x=i*24
       g.fillStyle=palette[floor(8*R())];g.fillRect(x+1.09,0,22.23,h)
       g.fillStyle='#e2b488a3';g.fillRect(x+1.22,0,1.06,h)
       g.fillStyle='#27170d82';g.fillRect(x+22.11,0,1.17,h)
       for(let j=0;j<52;j++){
         const X=x+1.84+R()*20.6,Y=R()*h,l=21+R()**2*308
         g.fillStyle=R()<.534?'#30160038':'#eedac924'
         g.fillRect(X,Y,.213+R()*1.041,l)
         if(Y+l>h)g.fillRect(X,0,.79,Y+l-h)
       }
       for(let j=0;j<5;j++){
         g.strokeStyle='#31190337';g.lineWidth=.517+.814*R()
         const X=x+5+R()*14,Y=38+R()*412,d=2+R()*1.22
         g.beginPath();g.ellipse(X,Y,d,d*(1.66+R()*2.5),.057,0,tau);g.stroke()
       }
     }
     variegate(g,w,h,5621,6)
   },.047)
   const shingle=material(384,384,.49,.47,(g,w,h)=>{
     const R=k.rng(60833)
     g.fillStyle='#313638';g.fillRect(0,0,w,h)
     for(let j=0;j<10;j++)for(let i=0;i<13;i++){
       const l=floor(63+R()*24)
       g.fillStyle='rgb('+l+','+(l+8)+','+(l+9)+')';g.fillRect(i*32-(j%2)*16,j*h/10,31,36)
     }
   },.025)
   // Schist foliation wraps across a little over four metres. A common
   // contour field bends both the darker splits and the quartz ribbons.
   const grain=material(512,512,.2367,.264,(g,w,h)=>{
     g.fillStyle='#837f76';g.fillRect(0,0,w,h)
     variegate(g,w,h,9365,6)
   },.086)
   // Resolve the long weathered seams in local metres. The existing
   // projection gives every fold grain. This second layer continues the
   // pale quartz vein across a break in the face's texture coordinates.
   grain.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 vistaStone;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vistaStone=position-vec3(-1060.,30.215,-6800.);
     `)
     s.fragmentShader='varying vec3 vistaStone;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       {
         float run=dot(vistaStone.xz,vec2(.865,-.508));
         float lift=vistaStone.y;
         vec2 p=vec2(run*.187,lift*.312+.094*run);
         float fold=.431*sin(run*.672+.188*lift)+.17*cos(run*1.421-.54*lift);
         float speck=texture2D(map,p+vec2(.033*lift,.14*fold)).g;
         float bed=lift*.897+.237*run+fold+(speck-.213)*.75;
         float grain=smoothstep(.041,.419,speck);
         float bank=smoothstep(.4,2.33,lift);
         float fissure=abs(fract(.433*bed+.056*run)-.5);
         float aa=min(.131,.44*fwidth(fissure));
         float dark=1.-smoothstep(.007,.031+aa,fissure);
         float quartz=1.-smoothstep(.019,.062+aa,abs(fract(1.11*bed-.116*run)-.5));
         float iron=.9+.082*sin(1.329*bed)+.092*cos(2.17*run+bed*.76);
         diffuseColor.rgb*=vec3(1.061,1.,.998)*iron*(.69+.659*grain)*
           (1.-.427*dark)*(.76+bank*.371);
         diffuseColor.rgb+=vec3(.069,.059,.046)*quartz*(1.-dark)*(.41+.59*bank);
       }
     `)
   }
   grain.customProgramCacheKey=()=> 'vistaRifts1'
   const rockSeed=k.rng(6371)
   for(let pass=0;pass<9;pass++)paint(function strata(){
     const g=grain.map.image.getContext('2d',{willReadFrequently:true}),r=rockSeed
     const line=(p,y,tone,depth,alpha)=>{
       g.lineWidth=depth;g.strokeStyle=tone;g.globalAlpha=alpha
       for(let k=y<54?-1:0;k<=(y>458?1:0);k++){
         g.beginPath()
         for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]-512*k)
         g.stroke()
       }
     }
     for(let i=0;i<31;i++){
       const y=r()*512,phase=y*tau/512,d=r()**3
       const p=[]
       for(let j=0;j<=32;j++){
         const a=j*tau/32
         const Y=y+11.04*sin(phase+a)+6.1*cos(2*a-3*phase)+2.1*sin(5*a+4*phase)
         p.push(j*16,Y+1.71*cos(7*a+2*phase)+.81*(r()-.5))
       }
       if(!pass)line(p,y,r()>.5?'#554a38':'#b4b6ae',2.74+14.72*r(),.195+.183*r())
       else{
         line(p,y,r()>.45?'#32312c':'#dddac8',.23+1.79*d,.116+.195*r())
         if(!(i%29)){
           g.save();g.translate(0,1.19)
           line(p,y,'#e1dcc2',.637+2.4*d,.44)
           g.restore()
         }
       }
     }
     g.globalAlpha=1
     if(pass===8)grain.map.needsUpdate=true
   })
   for(let pass=0;pass<4;pass++)paint(function mica(){
     const g=grain.map.image.getContext('2d',{willReadFrequently:true}),r=rockSeed
     for(let j=0;j<304;j++){
       const x=512*r(),y=512*r(),d=.78+74*r()**3
       g.fillStyle=r()<.017?'#dfdfca':rgb(63+122*r(),9*r()-3)
       g.globalAlpha=.346+.51*r()
       const slope=.53*cos((2*x-y)*tau/512)+.214*sin(1.1*y)
       g.beginPath()
       for(let u=x+d>512?-512:0;u<1;u+=512){
         g.moveTo(x+u,y);g.lineTo(x+u+.46*d,y+slope*d*.29-.42)
         g.lineTo(x+u+d,y+d*slope);g.lineTo(x+u+.29*d,y+slope*d*.23+.596+2.47*r())
       }
       g.fill()
     }
     g.globalAlpha=1
     if(pass===3)grain.map.needsUpdate=true
   })
   const pigment=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   const glass=new T.MeshStandardMaterial({color:0x647276,metalness:.082,roughness:.139,transparent:true,opacity:.323,depthWrite:false,side:T.DoubleSide})
   const signage=(w,h,draw)=>new T.MeshLambertMaterial({map:painted(w,h,draw,false),side:T.DoubleSide})
   const marquee=signage(2048,90,(g,w,h)=>{
     g.textAlign='center';g.font='900 70px Arial';g.fillStyle='#fffbf3'
     g.shadowColor='#161719';g.shadowOffsetX=2.8;g.shadowOffsetY=3.6;g.shadowBlur=2.4
     g.fillText('FREE SHAKESPEARE IN THE PARK   DELACORTE THEATER',w/2,70,w-48)
   })
   marquee.alphaTest=.38;marquee.emissiveMap=marquee.map;marquee.emissive.setHex(0x8a826f)
   const sign=signage(512,512,(g,w)=>{
     const h=320
     g.fillStyle='#31281f';g.fillRect(0,0,w,h);g.strokeStyle='#b99765'
     for(let a of [6,15]){g.lineWidth=a===6?3:1;g.strokeRect(a,a,w-2*a,h-2*a)}
     g.textAlign='center';g.fillStyle='#e5cc96';g.font='38px Georgia';g.fillText('B E L V E D E R E',256,80)
     g.font='23px Georgia';g.fillText('V I S T A   R O C K',256,126)
     g.font='small-caps 21px Georgia'
     g.fillText('Central Park',256,173)
     g.fillText('Calvert Vaux  ·  Jacob Wrey Mould',256,201)
     g.fillText('M D C C C L X X I I',256,266)
     g.fillRect(162,226,188,1.5)
     for(let x of [29,w-29])for(let y of [26,h-26]){
       g.beginPath();g.arc(x,y,4.3,0,tau);g.fill()
     }
     // Cut granite inscription. Dates cross-checked with the Conservancy.
     g.fillStyle='#aca89f';g.fillRect(0,320,w,192)
     g.globalAlpha=.214;g.fillStyle=g.createPattern(grit,'repeat');g.fillRect(0,320,w,192)
     g.globalAlpha=1
     const cut=(size,text,y)=>{
       g.font=size+'px Georgia'
       g.fillStyle='#e1dac7';g.fillText(text,169+.553,y+.967,321)
       g.fillStyle='#25231f';g.fillText(text,169,y,321)
     }
     cut(24,'1861    CHARLES B. STOVER    1929',359)
     cut(23,'Founder of Outdoor Playgrounds',391)
     cut(22,'Who devoted his life to Public Service',421)
     cut(20,'In Grateful Recognition',452)
     cut(22,'1 9 3 6',483)
     // A horizontal bronze dial. The hour lines are projected at
     // the site's latitude and XII is aligned with true north.
     g.save();g.translate(425,417)
     g.fillStyle='#34443e';g.fillRect(-87,-96,174,192)
     g.fillStyle='#788674';g.globalAlpha=.266;g.fillRect(-87,-96,174,192)
     g.fillStyle=g.createPattern(grit,'repeat');g.fillRect(-87,-96,174,192);g.globalAlpha=1
     g.strokeStyle='#c6a76b';g.fillStyle='#d4b777';g.lineWidth=1.7
     for(let r of [24,58,78]){
       g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
     }
     g.font='bold 12px Georgia'
     const hour=['IV','V','VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI','VII','VIII']
     for(let j=-32;j<=32;j++){
       const H=PI*j/48,D=atan2(.6532*sin(H),cos(H))
       g.save();g.rotate(D)
       g.fillRect(j%4?-.54:-.89,j%4?-59:-58,j%4?1.08:1.78,j%4?4:34)
       if(!(j%4))g.fillText(hour[8+j/4],0,-64)
       g.restore()
     }
     for(let j=0;j<8;j++){
       g.rotate(PI/4);g.beginPath()
       g.moveTo(0,-22);g.lineTo(-4,2);g.lineTo(4,2);g.fill()
     }
     g.restore()
   })
   const guide=signage(768,384,(g,w,h)=>{
     g.fillStyle='#f1ead4';g.fillRect(0,0,w,h)
     g.fillStyle='#254737';g.fillRect(0,0,w,87)
     g.fillStyle='#efe9d4';g.font='48px Georgia';g.fillText('Belvedere Castle',21,58)
     g.font='22px Arial';g.fillText('C E N T R A L   P A R K',510,52)
     g.fillStyle='#284638';g.font='33px Georgia';g.fillText('Vista Rock',24,147)
     g.font='21px Arial'
     for(const [i,name] of ['Turtle Pond','Shakespeare Garden','The Great Lawn','Delacorte Theater'].entries())g.fillText((i+1)+'   '+name,24,200+40*i)
     g.fillStyle='#a4b07b';g.fillRect(316,109,430,254)
     function oval(x,y,a,b,c){
       g.beginPath();g.fillStyle=c;g.ellipse(x,y,a,b,0,0,tau);g.fill()
     }
     for(let i=0;i<178;i++)oval(316+430*R(),109+254*R(),8,7,'#617347')
     oval(546,174,112,67,'#d8cbaa');oval(546,174,104,60,'#9cb56c')
     oval(553,288,116,35,'#497b88');oval(426,271,34,29,'#6e5748')
     for(const [i,pt] of [[565,282],[368,323],[544,163],[425,271]].entries()){
       oval(...pt,16,16,'#253c35');g.fillStyle='#ffffff';g.fillText(i+1,pt[0]-6,pt[1]+7)
     }
   })
   const flag=signage(256,144,(g,w,h)=>{
     for(let i=0;i<13;i++){g.fillStyle=i%2?'#efecdc':'#b62d33';g.fillRect(0,h*i/13,w,h/13+1)}
     g.fillStyle='#293d65';g.fillRect(0,0,98,78);g.fillStyle='#efecdc'
     for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)g.fillRect(6+j*16+i%2*8,5+i*8,3,3)
   })
   // The union stays at the staff. A traveling ripple strengthens
   // toward the fly end and follows the existing daylight weather.
   window.CityParkland?.flagWind?.(k,flag,true)
   const tickets=signage(768,384,(g,w)=>{
     const h=256
     // Two panels in one strip, each aligned to an entrance bay.
     const R=k.rng(829)
     for(let i=0;i<2;i++){
       g.save();g.translate(i*w*.5,0)
       g.fillStyle='#211e18';g.fillRect(0,0,384,h)
       g.fillStyle=i?'#574439':'#3a403d';g.fillRect(5,47,374,202)
       for(let j=0;j<43;j++){
         const x=5+j*8.65
         g.fillStyle=['#bf9075','#97745a','#846348','#af8968'][floor(4*R())]
         g.fillRect(x,48,7.45,202)
       }
       for(let j=0;j<3;j++){
         const x=15+120*j
         g.fillStyle='#362d28';g.fillRect(x,63,113,i?116:185)
         const v=g.createLinearGradient(0,69,0,179)
         v.addColorStop(0,'#273331');v.addColorStop(.246,'#485251');v.addColorStop(.536,'#84918b');v.addColorStop(.722,'#37433e');v.addColorStop(1,'#273032')
         g.fillStyle=v;g.fillRect(x+4,69,105,i?105:176)
         g.fillStyle='#ffe0ac';g.fillRect(x+16,73,69,3)
         g.fillStyle='#ffefd86d';g.fillRect(x+10,83,48,2)
         for(let l=0;l<25;l++){
           const a=R()*87
           g.fillStyle=['#9fac8743','#676d523d','#b2b18a2d'][l%3]
           g.fillRect(x+6+a,85+R()*58,5+R()*15,2+R()*14)
         }
         if(i){
           g.fillStyle='#c9562b';g.fillRect(x+18,104,41,58)
           g.fillStyle='#fdf1d1';g.fillRect(x+20,107,37,44)
           g.fillStyle='#4f584c'
           for(let k=0;k<6;k++)g.fillRect(x+24,111+k*6,27,1.5)
           g.fillStyle='#e3c276';g.fillRect(x+74,142,26,16)
         }else{
           g.fillStyle='#c2b69e';g.fillRect(x+7,158,97,7)
           g.fillStyle='#1c201f';g.fillRect(x+55,69,3,180)
         }
       }
       g.textAlign='center';g.fillStyle='#fff3d6';g.font='bold 30px Arial'
       g.fillText(i?'B O X   O F F I C E':'E N T R A N C E',192,34)
       g.restore()
     }
   })
   tickets.emissiveMap=tickets.map;tickets.emissive.setHex(0x898c7a)
   // Keep the entrance and ticket signs in the upper two thirds.
   // Five narrow, broken tree reflections back the clear glass above.
   paint(function gardenGlass(){
     const g=tickets.map.image.getContext('2d',{willReadFrequently:true}),R=k.rng(7163)
     const f=g.createLinearGradient(0,256,0,384)
     f.addColorStop(0,'#101815');f.addColorStop(.213,'#2a3733')
     f.addColorStop(.531,'#434d49');f.addColorStop(.81,'#222719');f.addColorStop(1,'#141919')
     g.fillStyle=f;g.fillRect(0,256,768,128)
     for(let j=0;j<16;j++){
       const x=R()*768,y=294+R()*24,w=R()*36+32,u=30*(R()-.5)
       g.strokeStyle='#08100883';g.lineWidth=1+R()*3
       g.beginPath();g.moveTo(x-u,384);g.lineTo(x,y);g.lineTo(x+u*.2,y-5);g.stroke()
       for(let n=0;n<46;n++){
         const a=R()*tau,s=.32+.68*R(),r=.84+R()*4.37
         g.fillStyle=['#0d1c1377','#1117168e','#535a4051','#9aa16d43'][n%4]
         g.beginPath();g.arc(x+w*cos(a)*s,max(265,y+19*sin(a)*s),r,0,tau);g.fill()
       }
     }
     for(let i=0;i<6;i++){
       const x=i*128
       g.fillStyle='#b8bfab25';g.fillRect(x+41,342,72,5)
       g.fillStyle='#08070436';g.fillRect(x,256,18,128)
       if(i%2){
         g.fillStyle='#ffd89131';g.fillRect(x+25,270,71,4)
       }
     }
     g.globalAlpha=.136;g.fillStyle=g.createPattern(grit,'repeat')
     g.fillRect(0,256,768,128);g.globalAlpha=1
     // Two labelled bronze plates share the right edge of the strip.
     for(let i=0;i<2;i++){
       const y=256+i*64
       g.fillStyle='#252019';g.fillRect(640,y,128,64)
       g.strokeStyle='#776b4e';g.lineWidth=1;g.strokeRect(644,y+5,120,54)
       g.textAlign='center';g.fillStyle='#c9b280'
       g.font='bold 15px Georgia';g.fillText(i?'THE TEMPEST':'ROMEO AND JULIET',704,y+30,110)
       g.font='10px Georgia';g.fillText('MILTON HEBALD   1977',704,y+47,111)
     }
     tickets.map.needsUpdate=true
   })
   // A bed can have thousands of small blossoms. Preserve the original
   // draw order and random stream, but paint at most ten stems per
   // upload slice while the atlas is being prepared.
   const bloomSheet=sections(1024,256,18,(g,batch)=>{
     const i=floor(batch/3),part=batch%3,w=1024
     const palette=['#d2a3f0','#f9f0cb','#f8c655','#b04d76','#f2a455','#c4d793']
     const oval=(u,v,a,b,t,col)=>{
       g.fillStyle=col;g.beginPath();g.ellipse(u,v,a,b,t,0,tau);g.fill()
     }
     g.translate(w*(i+.5)/6,248)
     for(let j=floor(part*29/3);j<floor((part+1)*29/3);j++){
       const s=2*R()-1,d=s*54,h=64+R()*(1-abs(s)*.55)*148
       g.strokeStyle='#4b6327';g.lineWidth=1.71;g.beginPath();g.moveTo(s*22,8);g.lineTo(d,-h);g.stroke()
       for(let l=0;l<18;l++){
         const a=l/20,t=.6+R()*.71,dir=l%2?1:-1
         const col=['#4f6524','#778439','#334c24','#40562b','#88a042','#939f49'][floor((R()*.77+a*.23)*6)]
         oval(d*a+s*(1-a)*22+dir*9*t,-a*h-4,11*t,3.6*t,-dir*(R()*.67+.132),col)
       }
       if(i===5||j%3===2)continue
       const n=i===0?9:1
       for(let b=0;b<n;b++){
         const x=d+(n>1?(b%2-.5)*6:0),y=-h-(n>1?b*2.83:0),r=2.6+R()*3
         for(let k=0;k<5;k++){
           const a=tau*k/5
           oval(x+cos(a)*r*.72,y+sin(a)*r*.72,r*.9,r*.56,a,palette[i])
         }
         oval(x,y,r*.44,r*.47,.1,i===2?'#78402a':'#efd987')
       }
     }
   })
   const bloom=new T.MeshLambertMaterial({map:bloomSheet,side:T.DoubleSide})
   bloom.emissiveMap=bloom.map;bloom.emissive.setHex(0x737358)
   bloom.alphaTest=.38;bloom.vertexColors=true;bloom.userData.noShadow=true
   const path=material(384,384,.32,.32,(g,w,h)=>{
     const R=k.rng(70823)
     g.fillStyle='#bc9f77';g.fillRect(0,0,w,h)
     for(let i=0;i<3520;i++){
       const s=.2+1.7*R()
       g.fillStyle=['#d3c1a2','#b79569','#96704c','#decaa1'][floor(R()*4)]
       g.fillRect(w*R(),h*R(),s*1.5,s)
     }
     variegate(g,w,h,718654,9)
   },.021)
   path.userData.noShadow=slab.userData.noShadow=true
   // The viewing platform and Turtle Island share the court's staged
   // upload. Paint the long grain lengthwise, independent of the beam's
   // world orientation. Eight separate samples keep the walks varied.
   function sections(w,h,n,draw){
     const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
     const map=new T.CanvasTexture(canvas)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     for(let i=0;i<n;i++)paint(function pondTexture(){
       const c=canvas.getContext('2d',{willReadFrequently:true})
       c.save();draw(c,i,k.rng(34581+991*i));c.restore()
       if(i===n-1)map.needsUpdate=true
     })
     return map
   }
   const plank=sections(512,256,8,(g,i,r)=>{
     g.translate(0,32*i);g.beginPath();g.rect(0,0,512,32);g.clip()
     g.fillStyle=['#b79d82','#ad947c','#b1a08a','#b59f89','#a2896f','#a38b76','#967f68','#99846e'][i]
     g.fillRect(0,0,512,32)
     const cx=48+421*r(),cy=6+20*r(),bend=1.4+r()*4.7
     for(let j=0;j<173;j++){
       const x=r()*624-112,y=32*r(),len=19+r()*288
       g.strokeStyle=r()<.43?'#fff6d9':'#311f1b'
       g.globalAlpha=.048+r()*.174;g.lineWidth=.21+r()*.94
       const t=bend*Math.exp(-.018*(y-cy)**2)*Math.sign(y-cy)
       g.beginPath();g.moveTo(x,y)
       for(let k=1;k<=12;k++){
         const X=x+k*len/12
         g.lineTo(X,y+t*Math.exp(-.0007*(X-cx)**2)+.54*sin(X*.034+y*.28)+.36*r())
       }
       g.stroke()
     }
     g.globalAlpha=1
     for(let j=0;j<4;j++){
       g.beginPath();g.ellipse(cx,cy,2.3+2.4*j,.78+.703*j,.057,0,tau)
       if(j===0){g.fillStyle='#4a3425b3';g.fill()}
       g.strokeStyle=j%2?'#57342878':'#ffe8bb6d';g.lineWidth=.71;g.stroke()
     }
     for(const x of [0,512]){
       const d=x===0?1:-1,w=7+17*r()
       const shade=g.createLinearGradient(x,0,x+d*w,0)
       shade.addColorStop(0,'#221a13a4');shade.addColorStop(1,'#3c291400')
       g.fillStyle=shade;g.fillRect(x,0,d*w,32)
       for(let j=0;j<3;j++){
         const y=r()*32
         g.fillStyle='#382515a8';g.beginPath();g.moveTo(x,y)
         g.lineTo(x+d*(6+45*r()),y+.9);g.lineTo(x,y+.34+r());g.fill()
       }
     }
     g.fillStyle='#fff6e368';g.fillRect(0,2,512,1)
     g.fillStyle='#34231368';g.fillRect(0,29,512,1.3)
     g.globalAlpha=.108;g.fillStyle=g.createPattern(grit,'repeat');g.fillRect(0,0,512,32)
     g.globalAlpha=1
     if(i<4)for(const x of [.039,.26,.5,.74,.961])for(const y of [8.8,23.2]){
       const u=512*x+r()*1.5,v=y+r()-.5
       g.fillStyle='#432e22';g.beginPath();g.arc(u,v,1.3,0,tau);g.fill()
       g.fillStyle='#b2a68c';g.fillRect(u-.94,v-.84,1.58,.91)
     }
   })
   const board=new T.MeshStandardMaterial({map:plank,roughness:.863,vertexColors:true,side:T.DoubleSide})
   if(!k.eco){board.bumpMap=plank;board.bumpScale=.014}
   // Reeds, cattails and pickerelweed on the sheltered edge. The stems
   // taper from the root and open the silhouette between flower spikes.
   const sedge=sections(768,256,6,(g,i,r)=>{
     g.beginPath();g.rect(128*i+2,3,124,252);g.clip()
     g.translate(i*128+64,254)
     if(i===4){
       // Trailing ivy. On the wall the root is up on a joint and the
       // leaf clusters hang toward the pond.
       for(let j=0;j<11;j++){
         let x=24*r()-12,y=-3,a=(j-5)*.46
         const n=7+floor(6*r())
         for(let f=0;f<n;f++){
           const X=x+2.32*a+(r()-.5)*15,Y=y-13-9*r()
           g.strokeStyle='#605737';g.lineWidth=1.12
           g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
           for(let m of [-1,1]){
             const h=4.8+r()*6.3,w=.69*h
             g.save();g.translate(X,Y);g.rotate(m*(.457+.9*r()))
             g.fillStyle=['#426535','#74934a','#67883e','#83a352','#456239'][floor(5*r())]
             g.beginPath();g.moveTo(0,1);g.lineTo(-w*1.27,-.73*h);g.lineTo(-w*.69,-.777*h)
             g.lineTo(-w,-1.46*h);g.lineTo(-w*.412,-1.171*h);g.lineTo(0,-2.269*h)
             g.lineTo(w*.394,-1.29*h);g.lineTo(w,-1.568*h);g.lineTo(w*.712,-.791*h)
             g.lineTo(w*1.162,-.944*h);g.closePath();g.fill()
             g.lineWidth=.716;g.strokeStyle='#a7bc6e';g.beginPath();g.moveTo(0,0);g.lineTo(0,-1.764*h);g.stroke()
             g.restore()
           }
           x=X;y=Y
         }
       }
       return
     }
     if(i===5){
       // Fern fronds alternate broad lower leaflets and slender tips.
       for(let j=0;j<9;j++){
         const a=(j-4)*.227,x=14*r()-7,d=57*a,h=88+84*r()+34*(1-abs(a))
         const curve=t=>[x+d*t,-h*t+abs(a)*h*t*t*.545]
         g.strokeStyle='#829148';g.lineWidth=1.95;g.beginPath()
         for(let j=0;j<=15;j++)g.lineTo(...curve(j/15))
         g.stroke()
         for(let k=2;k<16;k++)for(let s of [-1,1]){
           const t=(k+r()*.515)/16,[u,v]=curve(t),w=2.16+11.1*sin(t*PI)
           const dx=s*w,dy=-6.6+dx*1.041*a
           g.fillStyle=['#61813e','#718c3c','#7b9a4b','#849e47','#9aac5c'][floor(r()*5)]
           g.beginPath();g.moveTo(u,v+1.71)
           g.quadraticCurveTo(u+.58*dx,v+dy*.63+6.17,u+dx,v+dy)
           g.quadraticCurveTo(u+.28*dx,v+dy*.43-5.4,u,v-.241);g.fill()
         }
       }
       return
     }
     const stems=i===1?81:i===3?31:61
     for(let j=0;j<stems;j++){
       const a=r()*2-1,u=(r()-.5)*24,x=a*58,y=-(102+137*r())*(1-.47*abs(a))
       const w=i===1?.72+r()*.93:.915+2.1*r(),bend=x*.7+.07*y*(r()-.5)
       const key=floor(5*r()),tip=['#90a049','#a3b956','#a0ae64','#bfd37c','#7f994d'][key]
       const col=g.createLinearGradient(u,0,x,y)
       col.addColorStop(0,'#374027');col.addColorStop(.47,i===3?'#3a6c37':'#536a2c')
       col.addColorStop(1,tip);g.fillStyle=col
       g.beginPath();g.moveTo(u-w,2)
       g.quadraticCurveTo(bend-w,y*.899-abs(x)*.74,x,y)
       g.quadraticCurveTo(bend+w,y*.899-abs(x)*.68,u+w,2);g.fill()
       if(i===3){
         const w=4.1+r()*8.5,t=.4*a+.33*r()-.164
         g.save();g.translate(x,y+8);g.rotate(t)
         g.fillStyle=key<2?'#4c803e':key===2?'#648e36':'#78a650'
         g.beginPath();g.moveTo(0,-w*2.28);g.bezierCurveTo(-w*2,-w*.3,-w,9,0,0)
         g.bezierCurveTo(w,9,2*w,-w*.3,0,-w*2.28);g.fill()
         g.strokeStyle='#e0e99099';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,-2*w);g.stroke()
         g.restore()
       }
     }
     if(i<2)return
     for(let j=0;j<(i===2?2:3);j++){
       const x=(j-(i===2?.5:1))*29+12*r()-6,y=-204-26*r()
       g.lineWidth=2;g.strokeStyle='#999644';g.beginPath();g.moveTo(x*.35,0);g.lineTo(x,y-17);g.stroke()
       if(i===2){
         g.lineCap='round';g.lineWidth=4.5;g.strokeStyle='#6f4421'
         g.beginPath();g.moveTo(x,y-10);g.lineTo(x*.927,y+13);g.stroke()
       }else for(let h=0;h<20;h++){
         g.fillStyle=h%3===1?'#bab4ef':'#866fa8'
         g.beginPath();g.ellipse(x+4*(r()-.5),y-h,3.12-h*.09,1.91,.18,0,tau);g.fill()
       }
     }
   })
   const reeds=new T.MeshLambertMaterial({map:sedge,side:T.DoubleSide,vertexColors:true,alphaTest:.38,
     emissiveMap:sedge,emissive:0x525d3d})
   reeds.userData.noShadow=true
   reeds.alphaToCoverage=!k.eco
   if(!k.eco)reeds.userData.poolMirror=new T.MeshBasicMaterial({
     map:sedge,side:T.DoubleSide,alphaTest:.219,toneMapped:false,vertexColors:true,color:0xa9b381})
   board.userData.pondTimber=true
   if(!k.eco)veneer.userData.poolMirror=new T.MeshBasicMaterial({
     map:veneer.map,side:T.DoubleSide,toneMapped:false,vertexColors:true,color:0xbbb8b4})
   if(!k.eco)grain.userData.poolMirror=new T.MeshBasicMaterial({
     map:grain.map,side:T.DoubleSide,alphaTest:.219,toneMapped:false,vertexColors:true})
   const bank={board,reeds,guide,bloom,path,veneer,slab,wood,shingle,grain,pigment,glass,marquee,sign,flag,tickets,trim}
   paint(function publishBelvedere(){k.shared.belStone=bank})
   return bank
 }
 function build(k,b,lod=0){
   const {box,group,rod,sphere,plane,T}=k,near=lod===0,far=lod===2,fine=near&&!k.eco,R=k.rng(49972)
   const M=far?{pigment:k.shared.belSilhouette||=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})}:k.shared.belStone||materials(k)
   const stone=far?0x847c70:M.veneer,slate=far?0x474d4e:M.shingle,wood=0x6b4125,ivory=0xd7cba9,cap=0xb4ab95,bronze=0x373d36,green=0x3c5644
   const skin=(mat,draw)=>sheets(k,mat||M.pigment,draw)
   function cyl(x,y,z,r,u,h,m,n=10){
     const g=new T.CylinderGeometry(u,r,h,n),uv=g.attributes.uv
     if(m?.map)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r*tau,uv.getY(i)*h)
     k.add(g,m,new T.Matrix4().makeTranslation(x,y+h/2,z))
   }
   function beam(a,b,r,col){
     const [x,y,z]=a,[u,v,w]=b,len=hypot(x-u,y-v,z-w)
     box((x+u)/2,(y+v)/2,(z+w)/2,r,r,len,col,atan2(u-x,w-z),-Math.asin((v-y)/len))
   }
   function tent(x,y,z,w,d,a,h,m){
     skin(m,q=>{
       const ring=(t,Y)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*(w*.5-t),Y,z+v*(d*.5-t),u*w*.5,0])
       const L=ring(0,y),H=ring(min(w,d)*.5-a,y+h)
       for(let i=0;i<4;i++){
         const j=(i+1)%4,s=i%2?d:w
         L[i][3]=0;L[j][3]=s;H[i][3]=(s-hypot(H[i][0]-H[j][0],H[i][2]-H[j][2]))*.5;H[j][3]=s-H[i][3];H[i][4]=H[j][4]=h*1.36
         q(L[i],L[j],H[j],H[i])
         if(!far)beam(L[i],H[i],.083,cap)
       }
       q(...H)
     })
     box(x,y-.085,z,w+.075,.17,d+.075,wood)
   }
   function pavilion(x,z,y,w,d,h){
     const lower=y===deck,H=y+h,stain=0x6e4330,oat=0xe8d4ad
     // Restored cream posts stand on stone shoes. Keep the north row
     // along the existing parapet and the open court clear for visitors.
     const support=(u,v,plinth)=>{
       const width=plinth?.208:.173
       box(u,y+h*.5,v,width,h,width,lower?oat:wood)
       if(far)return
       box(u,y+.27,v,.37,.54,.37,cap)
       box(u,H-.713,v,.351,.109,.341,ivory)
       if(near){
         box(u,H-.837,v,.277,.144,.293,0xb18a5d)
         box(u,y+.591,v,.288,.123,.294,ivory)
       }
     }
     for(const s of [-1,1])for(const t of [-1,1]){
       const u=x+s*(w/2-.39),v=z+t*(d/2-.39)
       support(u,v,true)
       if(far)continue
       for(let j of [0,1]){
         const low=lower?1.538:1.161
         beam([u,H-low,v],[u-j*s*1.032,H-.517,v-(1-j)*t*1.032],.137,lower?ivory:wood)
       }
     }
     if(lower&&!far)for(let i=1;i<6;i++){
       support(x+(w-.78)*(i/6-.5),z-d*.5+.39,false)
     }
     if(!far)for(const side of [-1,1])for(const j of [0,1]){
       const cross=1-j,L=(j?w:d)-.78,m=(j?d:w)*.5-.39
       const U=x+cross*side*m,V=z+j*side*m
       const p=(a,b,s)=>[U+j*a+cross*side*s,H+b,V+cross*a+j*side*s]
       const count=j?6:3
       const B=lower?-.741:-.477
       box(U,H+(B-.118)*.5,V,j?L+.15:.149,-B-.118,j?.149:L+.15,stain)
       if(near)skin(M.pigment,q=>{
         // Ivory X's in recessed dark oak frames. On the upper shelter
         // there is only a thin cornice under the shallow eaves.
         for(const s of [-1,1]){
           const f=(l,b,r,t,o,c)=>q(p(l,b,s*o),p(r,b,s*o),p(r,t,s*o),p(l,t,s*o),c)
           f(-L*.5,-.243,L*.5,-.186,.094,oat)
           f(-L*.5,B,L*.5,B+.056,.094,oat)
           if(!lower)continue
           for(let i=0;i<count*3;i++){
             const a=L*(i/(count*3)-.5),b=a+L/(count*3)
             f(a+.04,B+.081,b-.04,-.278,.082,0x34251d)
             f(a-.021,B+.064,a+.027,-.243,.084,ivory)
             const l=a+.096,r=b-.096
             q(p(l,B+.102,s*.088),p(l,B+.168,s*.088),
               p(r,-.295,s*.088),p(r,-.361,s*.088),0xb99463)
             q(p(l,-.306,s*.094),p(l,-.372,s*.094),
               p(r,B+.097,s*.094),p(r,B+.163,s*.094),oat)
           }
         }
         if(lower){
           // Scalloped fretwork below the eaves. The suspended brackets
           // stop above head height where there is no foundation post.
           for(let i=0;i<count;i++){
             const a=i*L/count-L*.5,b=(i+1)*L/count-L*.5
             const arch=(t,o,dy)=>p(a+(b-a)*t,B-.091-.62*(1-sqrt(4*t*(1-t)))+dy,o)
             for(let n=0;n<6;n++){
               const t=n/6,u=(n+1)/6
               for(const o of [-.046,.046])q(arch(t,o,0),arch(u,o,0),arch(u,o,.106),arch(t,o,.106),ivory)
               q(arch(t,-.046,0),arch(t,.046,0),arch(u,.046,0),arch(u,-.046,0),0xb8966f)
             }
             if(i&&!(side<0&&j)){
               const [u,h,v]=p(a,B-.322,0)
               baluster(q,u,h,v,.121,.704,.121,oat)
               box(u,h-.28,v,.17,.102,.17,stain)
             }
           }
         }
       })
     }
     const rise=lower?1.976:1.289
     tent(x,H,z,w+.491,d+.496,.338,rise,M.shingle)
     if(!far){
       box(x,H-.022,z,w+.693,.104,d+.677,ivory)
       box(x,H+rise+.039,z,w-d+.894,.105,.817,0x565957)
       if(near)for(const s of [-1,1]){
         const u=x+s*((w-d)*.5+.352)
         rod(u,H+rise,z,u,H+rise+.421,z,.032,bronze,5)
       }
     }
   }
   // The moulding steps in towards the glass. A shallow trefoil picks up
   // the shoulder of each opening. Keep both west doors walkable and the
   // sill of the pond windows high enough to read from the water.
   function portal(x,y,z,ry,w,h,r,rise,type=0){
     group(x,y,z,ry,()=>{
       const west=ry===-PI/2,front=west&&y===deck,N=near?(west?20:14):7,f=.215
       const foot=type?0:(y===deck?.753:.578),u0=west?z:ry? -x:x
       const course=(u,v,s)=>[u,v,s,u+u0,v+y-deck]
       const pt=(a,d,s)=>course(cos(a)*d,rise+sin(a)*(d-(front?.058:.013)*(1-sin(a)**6)),s)
       const ashlar=(u,v,b,t,q)=>{
         for(let s of [f,-f])q(course(u,b,s),course(v,b,s),course(v,t,s),course(u,t,s))
       }
       skin(M.veneer,q=>{
         ashlar(-w*.5,-r,0,h,q);ashlar(r,w*.5,0,h,q)
         if(foot)ashlar(-r,r,0,foot,q)
         for(let j=0;j<N;j++){
           const a=PI*j/N,b=a+PI/N
           for(let s of [f,-f])q(pt(a,r,s),pt(b,r,s),course(cos(b)*r,h,s),course(cos(a)*r,h,s))
         }
       })
       const rim=front?.403:.307
       skin(M.trim,q=>{
         const cast=(a,b)=>{
           const profile=near?[
             [r,-f,0xd6d3cc],[r,.129,0xa49f95],[r+.042,.183,0xb7b5ae],
             [r+.049,.252,0xe3e2de],[r+.138,.29,0xfffefa],
             [r+.146,.221,0xc0beb7],[r+rim-.076,.352,0xe7e3da],
             [r+rim,.351,0xffffff],[r+rim,.207,0xaea99c]
           ]:[[r,-f],[r,.284,0xbbb6ad],[r+rim,.284,0xf3ece0]]
           if(!west&&near)profile.splice(2,2)
           for(let i=1;i<profile.length;i++){
             const [v,s,c]=profile[i],[u,t]=profile[i-1]
             q(a(u,t),b(u,t),b(v,s),a(v,s),c)
           }
         }
         for(let i=0;i<N;i++){
           const A=i*PI/N,B=A+PI/N
           cast((d,s)=>pt(A,d,s),(d,s)=>pt(B,d,s))
           if(near&&west&&i%2===0){
             const P=t=>pt(A+t,r+rim,.354),Q=t=>pt(A+t,r+.184,.25)
             q(P(0),Q(0),Q(.01),P(.008),0x827e73)
           }
         }
         for(let i of [-1,1])cast((d,s)=>course(i*d,foot,s),(d,s)=>course(i*d,rise,s))
       })
       for(const s of [-1,1])if(near){
         const x=s*(r+rim*.48)
         box(x,rise-.034,.296,rim+.042,.094,.182,M.trim)
         box(x,foot+.119,.261,rim+.068,.238,.218,M.trim)
         if(front)box(x,foot+.255,.26,rim+.106,.066,.272,M.trim)
       }
       if(foot){
         box(0,foot-.083,.017,r*2+2*rim,.166,.798,M.trim)
         if(near)box(0,foot-.184,.271,r*2+2*rim+.21,.044,.172,0x726b60)
       }
       if(near&&y===roof&&ry===PI){
         // Twin round-headed lights on the square lookout. Each reveal
         // runs back into the window, including the shared centre stone.
         skin(M.trim,q=>{
           const R=.399,dx=.455
           for(const side of [-1,1]){
             const at=(i,d,z)=>course(side*dx+cos(PI*i/9)*d,rise+sin(PI*i/9)*d,z)
             for(let i=0;i<9;i++){
               q(at(i,R,.172),at(i+1,R,.172),at(i+1,R,-.012),at(i,R,-.012),0x777776)
               q(at(i,R,.176),at(i,R+.079,.176),at(i+1,R+.079,.176),at(i+1,R,.176),0xf9ecd1)
               const hood=j=>{
                 const x=side*dx+cos(PI*j/9)*(R+.079)
                 return course(x,rise+sqrt(max(0,r*r-x*x)),.122)
               }
               q(at(i,R+.069,.123),hood(i),hood(i+1),at(i+1,R+.069,.123),0xccc2a7)
             }
           }
         })
         box(0,(rise+foot)*.5,.116,.119,rise-foot,.196,M.trim)
         box(0,rise-.027,.144,.258,.112,.209,M.trim)
       }
       const open=front?rise-.142:type?rise:foot
       if(foot||front){
         skin(M.glass,q=>{
           q([-r,open,0],[r,open,0],[r,rise,0],[-r,rise,0])
           for(let i=0;i<N;i++)q([0,rise,0],pt(i*PI/N,r,0),pt((i+1)*PI/N,r,0))
         })
         if(near){
           const iron=0x303332
           box(0,rise,.041,r*2+.015,.071,.075,iron)
           for(let s of [-1,1])box(s*(r-.033),.5*(rise+foot),.022,.064,rise-foot,.089,iron)
           const span=y===deck?2:1
           for(let i=1-span;i<span;i++){
             const t=Math.acos(i/span),[x,T]=pt(t,r,0)
             box(x,(open+T)*.5,.034,.036,T-open,.066,iron)
           }
           // A continuous iron return around the glass. Each segment
           // shares its cut line with the next, with no exposed end cap.
           skin(M.pigment,q=>{
             for(let i=1;i<=N;i++){
               const a=(i-1)*PI/N,b=i*PI/N
               const v=[[-.001,.067],[-.054,.067],[-.054,.015],[-.001,.015]]
               for(let j=1;j<4;j++){
                 const [x,y]=v[j-1],[u,w]=v[j]
                 q(pt(a,r+x,y),pt(b,r+x,y),pt(b,r+u,w),pt(a,r+u,w),iron)
               }
             }
           })
           if(front){
             // A pair of iron roses over each open door. The lattice below
             // turns with the open leaves, leaving a clear route through.
             skin(M.pigment,q=>{
               function ring(x,y,r,w,n){
                 const at=(i,d)=>[x+cos(tau*i/n)*d,y+sin(tau*i/n)*d,.102]
                 for(let i=0;i<n;i++)q(at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w),iron)
               }
               ring(0,rise+.698,.281,.052,12)
               for(const s of [-1,1]){
                 ring(s*.554,rise+.356,.287,.051,12)
                 ring(s*.554,rise+.356,.124,.033,8)
                 q([s*.363,open,.111],[s*.409,open,.111],[s*.569,rise+.381,.111],
                   [s*.528,rise+.387,.111],iron)
               }
             })
             box(0,open,.041,2*r,.071,.067,iron)
             for(let s of [-1,1])group(s*(r-.064),0,0,s*1.486,()=>{
               const H=open-.036,D=r-.114
               for(let t of [0,1])box(-s*t*D,H*.5,0,.066,H,.076,iron)
               for(let t of [.082,.898,H-.048])box(-s*D*.5,t,0,D,.105,.055,iron)
               box(-s*D*.5,.448,0,D,.718,.041,0x2d3432)
               box(-s*D*.5,(H+.868)*.5,0,D,H-.868,.013,M.glass)
               skin(M.pigment,q=>{
                 for(const f of [-1,1]){
                   const a=f<0?.089:D-.089,b=D-a
                   const strip=t=>-s*(t?b:a)
                   q([strip(0)-.021,.926,.022],[strip(0)+.021,.926,.022],
                     [strip(1)+.021,H-.067,.022],[strip(1)-.021,H-.067,.022],iron)
                   q([strip(0)-.013,.926,-.021],[strip(0)+.013,.926,-.021],
                     [strip(1)+.013,H-.067,-.021],[strip(1)-.013,H-.067,-.021],iron)
                 }
               })
               box(-s*D*.5,.917,.037,D,.044,.022,0xa78b5b)
               box(-s*D*.905,1.166,.096,.046,.38,.044,0xa0895b)
             })
           }else{
             // Clear panes, with a narrow bronze glazing bead.
             for(let h of [foot+.038,rise-.043])box(0,h,.069,2*r-.109,.028,.024,0x69563c)
           }
         }
       }
     })
   }
   // Socket ends meet the coping or crossbar. Leave those mating
   // faces out. All four exposed sides remain fully shaded.
   function baluster(q,x,y,z,w,h,d,tint){
     const a=x-w*.5,b=x+w*.5,l=z-d*.5,r=z+d*.5,j=y-h*.5,t=y+h*.5
     const foot=[[a,j,l],[a,j,r],[b,j,r],[b,j,l]]
     for(let i=0;i<4;i++){
       const u=foot[i],v=foot[(i+1)%4]
       const p=(a,b)=>[a[0],b,a[2],a[0]+a[2],b]
       q(p(u,j),p(v,j),p(v,t),p(u,t),tint)
     }
   }
   function parapet(x,z,y,w,ry,height=.98,lace=false){
     group(x,y,z,ry,()=>{
       if(far){box(0,height*.5,0,w,height,.47,0x958a79);return}
       if(lace){
         box(0,.21,0,w,.42,.38,stone)
         const n=ceil(w/(near?.48:1.16))
         skin(M.trim,q=>{
           const H=height-.51
           for(let i=0;i<n;i++)baluster(q,(i+.5)*w/n-w*.5,.386+H*.5,0,.17,H,.26,0xebe1c9)
         })
       }else box(0,height*.46,0,w,height*.92,.46,stone)
       box(0,height-.084,0,w+.033,.168,.574,cap)
       if(near)box(0,height-.195,0,w+.01,.052,.51,0x948b7a)
     })
   }
   function stairs(f){
     const {x,z,width:w,length:L,N,from,to,dx,dz}=f
     group(x,from,z,atan2(dx,dz),()=>{
       const a=L/N,h=to-from
       const n=near?N:1
       if(near){
         // Replace the two overlapping boxes per step with continuous
         // risers and flush, pale nosings. The cheek walls hide the sides
         // of the exterior flights. The interior return remains exposed.
         skin(M.trim,q=>{
           const l=-w*.5,r=w*.5
           const edge=(z,y)=>[[l,y,z,l,z+y],[r,y,z,r,z+y]]
           const strip=(a,b,c)=>q(a[0],a[1],b[1],b[0],c)
           for(let j=0;j<n;j++){
             const y=(j+1)*h/N,z=j*a,Y=y-h/N
             strip(edge(z,Y),edge(z,y-.056),0xb2a897)
             strip(edge(z,y-.056),edge(z-.022,y-.056),0x998675)
             strip(edge(z-.022,y-.056),edge(z-.022,y),0xe5d8c1)
             strip(edge(z-.022,y),edge(z+.082,y),0xfff3d6)
             strip(edge(z+.082,y),edge(z+a,y),j%3?0xbeb7a9:0xc8c3b8)
             if(from===deck)for(const x of [l,r]){
               const p=(h,t)=>[x,h,t,t,h]
               q(p(y,z),p(y,z+a),p(y-.174,z+a),p(Y-.179,z),0xaba08e)
             }
           }
         })
       }
       const l=hypot(L,h),r=-atan2(h,L)
       box(0,h*.5-(near?.292:.125),L*.5,w,.286,l,0x766e61,0,r)
       for(const s of [-1,1]){
         const v=s*(w*.5-.074)
         if(from!==deck){
           box(v,h*.5+.234,L*.5,.375,.916,l,stone,0,r)
           box(v,h*.5+.731,L*.5,.444,.14,l,cap,0,r)
         }
         if(near){
           const posts=ceil(L/1.45)
           skin(M.pigment,q=>{
             for(let i=0;i<=posts;i++)baluster(q,v,h*i/posts+.521,L*i/posts,.062,1.12,.064,bronze)
           })
           rod(v,1.066,0,v,1.066+h,L,.042,bronze,6)
           if(from===deck)rod(v,.65,0,v,.65+h,L,.028,bronze,5)
         }
       }
     })
   }
   // Broad striations run down from the stone piers. A lopsided, stepped
   // cross section and differing joint widths break up the rock silhouette.
   function schist(x,y,z){
     // The water leaves a dark mineral stain at its edge. Green lichen
     // fills occasional fissures while dry quartz takes on a silvery cast.
     const u=x+.61*z,v=y+.37*z-x*.319
     const layer=.389*sin(u*1.13+.72*y)+.518*cos(.861*v-.535*z)+.266*sin(v*3.17+u*.77)
     const wet=clamp((30.644+.18*layer-y)*1.81)
     const green=clamp((layer-.54)*.995)
     const value=(1.174+.224*sin(u*.704-v*.24)+.171*layer)*(1-.478*wet)
     return [x,y,z,u,v,value*(1-.287*green-.137*wet),value*(1+.044*green),value*(1-.43*green-.21*wet)]
   }
   // The lip of a projecting slab can be almost edge-on in the
   // north elevation. Project along the largest component of its normal
   // to keep the surface grain at metre scale on the side and top too.
   function mapPoint(p,side,top){
     const a=side&&!top?p[2]:p[0],b=top?p[2]:p[1]
     p[3]=a+.142*b;p[4]=b-.267*a
   }
   function facet(q,a,b,c,tint,X,Y,Z){
     const top=Y>max(X,Z),side=X>Z
     mapPoint(a,side,top);mapPoint(b,side,top);mapPoint(c,side,top)
     q(a,b,c,null,tint)
   }
   function splitFace(q,a,b,c,d,tint){
     const x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2]
     const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
     const U=d[0]-a[0],V=d[1]-a[1],W=d[2]-a[2]
     const l=abs(y*w-z*v),m=abs(z*u-x*w),n=abs(x*v-y*u),L=abs(y*W-z*V),M=abs(z*U-x*W),N=abs(x*V-y*U)
     const X=l+L,Y=m+M,Z=n+N,top=Y>max(X,Z),side=X>Z
     // A folded edge needs separate mappings at the crease.
     if((top?m:side?l:n)<.42*max(l,m,n)||(top?M:side?L:N)<.42*max(L,M,N)){
       facet(q,a,b,c,tint,l,m,n)
       facet(q,a,c,d,tint,L,M,N)
     }else{
       mapPoint(a,side,top);mapPoint(b,side,top)
       mapPoint(c,side,top);mapPoint(d,side,top)
       q(a,b,c,d,tint)
     }
   }
   // Major breaks on the north elevation of Vista Rock. For each point
   // on the existing toe, specify how much the cap projects toward the
   // pond and how high it meets the plinth. The east face has a lower
   // apron, while the western shoulder breaks into two towering slabs.
   const strata=[
     [.026,.13],[.062,.24],[.145,.19],[.203,.23],[.34,.67],[.368,1.02],
     [.277,1.16],[.072,.32],[.157,.334],[.244,.77],[.285,1.09],
     [.381,1.144],[.202,.39],[.182,.22],[.064,.27],[.023,.01],
     [.122,.157],[.146,.327],[.206,.12],[.154,.24],[.111,.321],
     [.116,.224],[.178,.171],[.126,.308]
   ]
   function rockAt(i,t,j){
     const a=ledges[i],b=ledges[i+1]
     const at=n=>a[n]+(b[n]-a[n])*t
     const x=at(0),z=at(1),u=at(2),v=at(3)
     const s=strata[i],r=strata[i+1],Y=min(39.181,at(4)+s[1]+(r[1]-s[1])*t)
     const w=i+t,B=sin(PI*j)
     const plane=s[0]+(r[0]-s[0])*t
     // Diagonal fissures at the two major folds, with short mineral
     // splits on their lips. Avoid repeating a sinusoid on every buttress.
     const fault=(d,spread)=>max(0,1-abs(w-d)/spread)
     const joint=fault(7.36-1.569*j,.42)+.929*fault(9.52-1.166*j,.36)+
       .681*fault(13.61-.893*j,.43)+.75*fault(15.49+.274*j,.37)
     const lift=clamp(j/.318)*clamp((1-j)/.24)
     const grain=.278*sin(w*8.25+j*2.1)+.173*cos(17.6*w-1.31*j)+.14*sin(18.7*j+w*.69)
     // Rise to the lip of a steep face, then turn back toward the foot
     // of the wall. Vary the angle of individual planes. The shallow
     // apron to the east leaves more of the original masonry exposed.
     const west=clamp((w-1.091)/2.68)*clamp((15.757-w)/4.41)
     const breakAt=.752+.109*plane+.041*sin(1.08*w)
     const lip=clamp((j-breakAt)/(1-breakAt))
     const shear=clamp((j-.167)/.127)-clamp((j-.778)/.145)
     const outward=.303-.413*plane+.064*grain
     const drop=outward*clamp(j/breakAt)+(1-outward)*lip
     const east=clamp(j-.021*B+lift*(.086*grain+.118*joint))
     const face=drop+shear*(.149*joint-.047-.072*plane)
     const f=clamp(east+(face-east)*west)
     const p=x+(u-x)*f+B*(.305*sin(3.61*j+.588*w)+.47*grain)
     const q=z+(v-z)*f+B*(.24*sin(4.129*j+2.91*w)+.307*grain)
     const high=Y-.736*clamp((w-12)/3)
     const steep=j+west*.858*(min(.94,j/breakAt)-j)*clamp(8*(1-j))
     const y=29.47+(high-29.47)*steep+B*(.57*grain+.267*cos(w*1.217)-.54*joint)
     const out=schist(p,y,q)
     const wash=(1-.65*joint*lift)*(1.+.092*cos(7.45*w-2.91*j))
     out[5]*=wash;out[6]*=wash;out[7]*=wash
     return out
   }
   function cliff(){
     const heights=far?[0,.55,1]:near?[0,.14,.22,.34,.42,.48,.617,.73,.809,.877,.94,1]:[0,.34,.45,.77,1]
     const n=near?5:far?1:2
     skin(M.grain,q=>{
       let old
       for(let i=0;i<ledges.length-1;i++){
         for(let j=i?1:0;j<=n;j++){
           const points=heights.map(h=>rockAt(i,j/n,h))
           if(old)for(let h=1;h<heights.length;h++){
             const band=.13*sin(i*.43+.12*j)+heights[h]
             const c=far?0x79736a:h===1?0x8e826d:band<.34?0xbbb3a4:band<.73?0xccc1b9:0xd5cac2
             splitFace(q,old[h-1],points[h-1],points[h],old[h],c)
           }
           old=points
         }
       }
     })
   }
   // Build broken bedding planes out of the same schist surface as the
   // wall. Each projecting lip returns into the rock on all four sides.
   function cliffFeet(){
     if(far)return
     const RR=k.rng(271136)
     for(let pass=0;pass<(near?3:1);pass++)k.phases(function outcrops(){
       skin(M.grain,q=>{
         for(let j=0;j<(near?29:13);j++){
           const i=floor(RR()*(ledges.length-1)),t=RR()
           const [a,b]=ledges[i],[c,d]=ledges[i+1],len=hypot(c-a,d-b)
           const nx=(d-b)/len,nz=(a-c)/len
           const base=j%3?.101+RR()*.215:.345+RR()*.49
           const width=(.47+1.31*RR())/len,height=.041+.091*RR(),depth=.12+.42*RR()
           const dip=(.039+.021*RR())*min(1,width)
           const tone=[0x868173,0xa09e94,0xbab8ad,0xd5d1bf,0xc1bfac][j%5]
           let old
           for(let l=0;l<=4;l++){
             const f=.5*l-1,w=clamp(i+t+width*f,.004,ledges.length-1.002)
             const u=floor(w),v=w-u,h=base+dip*f+.024*(RR()-.5)
             const face=l===0||l===4?-.35:depth*(.81+RR()*.3)
             const point=(k,p)=>{
               const [x,y,z]=rockAt(u,v,clamp(h+height*k,.001,.986))
               const X=x+nx*p,Z=z+nz*p
               return schist(X,y,Z)
             }
             const row=[point(-1,-.39),point(-.72,face*.53),point(.45,face),
               point(.72,face*.94),point(1,-.44)]
             if(old)for(let n=1;n<row.length;n++)
               splitFace(q,old[n-1],row[n-1],row[n],old[n],n===4?0xdcd8c6:n===3?0xc8bfb0:n===1?0x6e675b:tone)
             old=row
           }
         }
       })
     })
     // A few fractured toes reach into the water below the large face.
     // Flat breaks on the top catch highlights. Their returns taper into
     // the submerged part of each stone instead of floating on the lake.
     skin(M.grain,q=>{
       const seed=k.rng(635714)
       function block(x,z,w,d,h,phi,lean){
         const n=near?8:5,a=cos(phi),b=sin(phi)
         const edge=Array.from({length:n},()=>.831+.293*seed())
         const top=Array.from({length:n},()=>.77+.225*seed())
         const row=j=>edge.map((f,i)=>{
           const u=f*sin(i*tau/n),v=f*cos(i*tau/n)
           const k=j===0?.809:j===1?1:.674
           const dx=w*k*u+lean*j*.51,dz=d*k*v+.21*j
           const y=j===0?29.384:30.+h*(j===1?.39-.137*u:top[i]-.21*u+.055*v)
           return schist(x+dx*a-dz*b,y,z+dx*b+dz*a)
         })
         const base=row(0),middle=row(1),cap=row(2)
         const peak=schist(x+lean,30.+h,z+.4)
         for(let i=0;i<n;i++){
           const t=(i+1)%n
           splitFace(q,base[i],base[t],middle[t],middle[i],0x9d9a81)
           splitFace(q,middle[i],middle[t],cap[t],cap[i],i%3?0xcac3b5:0x9a8f82)
           facet(q,cap[i],cap[t],peak,0xe7ded1,0,1,0)
         }
       }
       block(-19.72,-4.43,1.813,1.055,1.97,.499,-.32)
       block(-23.55,-3.83,1.307,.778,1.221,-.31,.34)
       block(-27.78,-3.14,2.134,1.322,2.551,-.14,-.56)
       block(-33.13,-3.276,2.353,1.741,3.177,-.67,.823)
       block(-39.61,-5.06,2.788,1.634,2.285,.348,.374)
       if(near){
         block(-16.41,-2.83,1.712,1.133,1.325,-.441,-.102)
         block(-26.47,-2.334,1.129,.842,1.229,.378,.211)
         block(-30.96,-3.427,1.866,1.017,1.842,.673,-.414)
         block(-35.19,-3.847,1.154,1.278,1.735,.621,-.358)
         block(-41.83,-4.372,1.722,1.463,1.413,.654,-.116)
         block(-48.428,-6.118,2.329,1.444,1.391,.772,.45)
       }
     })
     // Grasses collect in broad wet seams and at the less exposed ends.
     // Thin cascades of ivy interrupt the bare face below the masonry.
     skin(M.reeds,q=>{
       for(let i=0;i<ledges.length-1;i++){
         const count=i<4||i>16||i>7&&i<11?27:10
         for(let j=0;j<(near?count:count*.23);j++){
           const low=RR()<.57,h=low?.104+.134*RR():.289+.61*RR()
           const [x,y,z]=rockAt(i,RR(),h)
           const d=(low?.566: .435)+(.42+RR())*(i<4||i>16?1.14:.64)
           const c=[0xe0de9e,0xbcc78a,0x9cad74,0xc2d595][j%4]
           if(!low&&j%3){
             const a=RR()*PI,w=.439*d,dx=w*cos(a),dz=w*sin(a)
             q([x-dx,y,z-dz,.669,.023],[x+dx,y,z+dz,.831,.023],
               [x+dx*.514,y-d,z+dz-.41,.831,.991],[x-dx*.514,y-d,z-dz-.41,.669,.991],c)
           }else tuft(q,RR,x,y-.168,z,d,.589*d,low?j%2:3,c)
         }
       }
     })
     if(!near)return
     // Two small green banks break the line of the bluff. Plant the
     // margins and leave a passage across the grass behind each one.
     const soil=k.rng(83314)
     k.phases(function talus(){
       const ledge=(x,z,w,d,a)=>{
         const n=7,low=[],top=[],h=grade(x,z)-.135,cap=h+.086+.13*d
         for(let i=0;i<n;i++){
           const t=(i+.346*soil())*tau/n,l=w*cos(t),b=d*sin(t)
           const u=(l*cos(a)+b*sin(a))*(.742+.512*soil()),v=(b*cos(a)-l*sin(a))*(.791+.394*soil())
           const U=x+u,V=z+v
           low.push(schist(U,grade(U,V)-.264,V))
           top.push(schist(x+u*.698,cap+.089*soil()+l*.057,z+v*.757))
         }
         const lid=schist(x+.117,cap+.099,z-.05)
         skin(M.grain,q=>{
           for(let i=0;i<n;i++){
             const j=(i+1)%n
             splitFace(q,low[i],low[j],top[j],top[i],i%2?0xa9a18f:0x958a7f)
           }
           for(let p of [...top,lid]){p[3]=p[0]+.142*p[2];p[4]=p[2]-.267*p[0]}
           for(let i=0;i<n;i++)q(lid,top[(i+1)%n],top[i],null,0xe1d5c1)
         })
       }
       for(let [x,z,w,d,r] of [[-37.7,-18.3,.87,.46,.49],[-37.95,-16.4,1.01,.56,1.46],
         [-38.37,-13.9,1.193,.528,1.28],[-36.13,-12.26,1.31,.541,.162],[-34.32,-11.93,.902,.67,-.204],
         [-33.15,-10.22,1.34,.757,-1.36],[-33.49,-7.81,1.05,.73,-1.48],[-33.59,-5.77,.989,.587,-1.422],
         [-31.83,-1.3,.931,.5,-.357],[-26.72,-3.21,1.217,.793,-.013],[-23.48,-2.486,1.22,.552,.358],
         [-20.829,-2.13,.843,.41,.238],[-18.04,-3.416,1.164,.567,.632],[-15.27,-5.52,1.189,.55,.63],
         [-12.269,-8.31,1.314,.721,.576],[-9.51,-9.77,1.173,.762,.39],[-7.788,-9.637,.842,.628,-.747]]){
         ledge(x,z,w,d,r)
         if(fine)ledge(x+w*.943*cos(r),z-w*.943*sin(r),.467*w,.69*d,r-.483)
       }
     })
     const patches=[
       [-39.41,-17.07,1.13,2.35],[-39.2,-13.53,1.141,2.62],[-37.49,-11.367,1.92,.679],
       [-34.23,-10.662,.827,1.77],[-34.91,-7.93,1.106,2.677],[-35.39,-3.38,2.514,.882],
       [-39.04,-4.27,2.14,.841],[-43,-5.097,2.69,1.08],[-47.3,-5.736,2.036,1.102],
       [-17.598,-2.596,1.418,.721],[-15.721,-3.523,1.961,.87],[-12.14,-6.14,2.17,.909],
       [-9.84,-8.58,1.66,.675],[-8.07,-7.428,1.1,.67],[-13.262,.263,1.63,.722]
     ]
     for(let i=0;i<patches.length;i+=5)k.phases(function ferns(){
       skin(M.reeds,q=>{
         for(let j=i;j<i+5;j++){
           const [x,z,w,d]=patches[j]
           for(let n=0;n<(fine?21:13);n++){
             const a=tau*soil(),v=soil()**.614,u=x+w*v*cos(a),t=z+d*v*sin(a)
             const l=.33+.511*soil()+.345*(1-v)
             tuft(q,soil,u,grade(u,t)-.195,t,l,l*(.604+.545*soil()),n%4===0?3:n%3===1?0:5,
                 [0xd2daa1,0xd9e4c3,0xffebba,0xb8d092][n%4],n%3!==0)
           }
         }
       })
     })
   }
   function turret(x,z){
     const n=near?20:far?8:12
     const tower=(r,R,from,h,m)=>cyl(x,deck+from,z,r,R,h,m,n)
     // Rounded stair tower with its flared campanile roof. The lookout
     // on its north side is lower and carries a separate slate canopy.
     tower(1.754,1.718,-.45,13.48,stone)
     tower(1.72,1.828,13,2.66,stone)
     tower(1.97,.89,15.65,3.14,slate)
     tower(.93,.76,18.77,.202,far?cap:M.trim)
     rod(x,deck+18.78,z,x,deck+23.34,z,.045,bronze,6)
     if(far)return
     for(let y of [1.28,5.92,10.24,12.82])tower(1.846,1.822,y,.22,M.trim)
     tower(1.73,1.98,15.517,.247,M.trim)
     tower(1.78,1.836,13.18,.27,M.trim)
     if(near){
       tower(1.924,1.885,15.813,.134,0x66635e)
       tower(.948,.973,18.636,.166,M.trim)
       tower(.837,.898,18.989,.126,0x675c4c)
     }
     for(let i=0;i<6;i++){
       const a=tau*i/6,dx=sin(a),dz=cos(a)
       group(x+1.749*dx,deck+14.465,z+1.749*dz,a,()=>{
         if(!near){box(0,-.07,.073,1.032,1.251,.083,0x343b38);return}
         // Circular glazed windows, stone archivolts and the triangular
         // stone hoods set into the facets of the roof.
         skin(M.trim,q=>{
           const pt=(a,r,f)=>[r*cos(a),r*sin(a)-.082,f,r*cos(a),r*sin(a)]
           for(let j=0;j<16;j++){
             const A=tau*j/16,B=A+tau/16
             q(pt(A,.502,.188),pt(B,.502,.188),pt(B,.74,.188),pt(A,.74,.188))
             q(pt(A,.504,.19),pt(B,.504,.19),pt(B,.504,.083),pt(A,.504,.083),0xa6a499)
             q(pt(A,.736,.193),pt(B,.736,.193),pt(B,.736,-.22),pt(A,.736,-.22),0xc5c6c0)
           }
           q([-.75,.685,.19],[.75,.685,.19],[0,2.303,-.214],null)
         })
         skin(M.pigment,q=>{
           const p=a=>[cos(a)*.511,sin(a)*.511-.082,.102]
           for(let j=0;j<16;j++)q(p(j*tau/16),p((j+1)*tau/16),[0,-.082,.096],null,0x364545)
         })
         for(let s of [-1,1]){
           box(s*.827,-.062,-.08,.171,2.23,.312,M.trim)
           beam([s*.799,.676,.229],[0,2.363,-.203],.122,M.trim)
         }
         box(0,.732,.126,1.667,.139,.264,M.trim)
         box(0,-.858,.171,1.49,.116,.28,M.trim)
         for(let a of [0,1.57])box(0,-.084,.112,.034,1.013,.033,0xa59b7b,0,0,a)
       })
       if(near)beam([x+dx*1.984,deck+15.727,z+dz*1.984],[x+dx*.911,deck+18.748,z+dz*.911],.065,0x676861)
     }
     if(near)for(let j of [2.85,7.8,11.476])for(let i=0;i<4;i++){
       const a=tau*i/4
       box(x+1.744*sin(a),deck+j,z+1.744*cos(a),.344,1.22,.053,0x211f1b,a)
     }
     skin(M.flag,q=>{
       const p=(t,v)=>[x-1.36*t,deck+23.23-v*1.438-.31*t+.103*sin(t*10+v*.54),z+.328*sin(7*t)-2.219*t,t,1-v]
       for(let i=0;i<12;i++)q(p(i/12,0),p(i/12,1),p((i+1)/12,1),p((i+1)/12,0))
     })
   }
   function bartizan(x,z,last){
     const corner=(r,u,y,h,m)=>cyl(x,deck+y,z,r,u,h,m,8)
     corner(.378,.742,3.132,1.121,M.trim)
     corner(.792,.797,4.202,2.018,stone)
     corner(.836,.829,6.198,.279,M.trim)
     if(!near)return
     corner(.867,.92,4.323,.262,M.trim)
     corner(.916,.803,4.585,.132,0x716e67)
     corner(.836,.922,6.117,.161,0xb7b2a6)
     corner(.897,.854,5.588,.101,M.trim)
     corner(.824,.857,5.449,.155,M.trim)
     corner(.808,.816,4.806,.262,M.trim)
     corner(.348,.387,3.083,.188,M.trim)
     for(let i=0;i<6;i++){
       const a=i*PI/3
       rod(x+.362*cos(a),deck+3.308,z+.362*sin(a),x+.743*cos(a),deck+4.237,z+.743*sin(a),.058,0xbdb3a4,5)
     }
     // Chamfered plinths taper to paired engaged shafts. Leave the landing
     // outside the western doors clear through to the foot of the stairs.
     box(x,deck+.648,z,.738,1.29,last?.684:.57,M.veneer)
     for(let j of [0,1]){
       const u=x-.222,v=z+(j?1:-1)*.108
       cyl(u,deck+1.265,v,.096,.084,1.976,M.trim,8)
       cyl(u,deck+3.126,v,.101,.132,.248,M.trim,8)
     }
     for(let [y,w,d,h] of [[.15,.937,.704,.302],[1.32,.772,.663,.173],[1.46,.612,.582,.102]])box(x,deck+y,z,w,h,d,M.trim)
   }
   function sideLight(){
     // Recessed grille next to the plaque on the western return. Its
     // screen is closed against the stone, distinct from the two doors.
     group(-30.652,deck,21.548,-PI*.5,()=>{
       const iron=0x242721,dark=0x1a1e1b
       const R=.444,y=1.983
       const arc=(i,r,z)=>[r*cos(i*PI/14),y+r*sin(i*PI/14),z]
       skin(M.pigment,q=>{
         q([-R,.047,.016],[R,.047,.016],[R,y,.016],[-R,y,.016],dark)
         for(let n=0;n<14;n++)q([0,y,.02],arc(n,R,.02),arc(n+1,R,.02),null,dark)
         for(let i=-2;i<=2;i++){
           const x=i*.156,h=y+sqrt(R*R-x*x)
           q([x-.018,.126,.058],[x+.018,.126,.058],[x+.018,h,.058],[x-.018,h,.058],0x505045)
         }
         for(let y of [.452,1.018,1.963]){
           q([-R,y,.068],[R,y,.068],[R,y+.039,.068],[-R,y+.039,.068],iron)
         }
       })
       skin(M.trim,q=>{
         for(let i=0;i<14;i++){
           q(arc(i,R,.027),arc(i+1,R,.027),arc(i+1,R,.156),arc(i,R,.156),0xa8a298)
           q(arc(i,R,.156),arc(i+1,R,.156),arc(i+1,R+.149,.155),arc(i,R+.149,.155),i%3?0xe6e0cd:0xc8c3b9)
           q(arc(i,R+.149,.155),arc(i+1,R+.149,.155),arc(i+1,R+.149,-.064),arc(i,R+.149,-.064),0xd6cab5)
         }
       })
       for(const s of [-1,1]){
         box(s*.515,.995,.06,.152,1.989,.187,M.trim)
         box(s*.514,1.968,.104,.189,.096,.226,M.trim)
       }
       box(0,.039,.089,1.22,.073,.294,M.trim)
     })
   }
   function courtFall(){
     // Wind-gathered beech and oak leaves stay along coping feet,
     // with a scattering beside the sill. Keep the steps clear.
     const rand=k.rng(640712)
     skin(M.pigment,q=>{
       for(let j=0;j<(k.eco?26:59);j++){
         const t=rand(),d=.349+rand()**2*1.275
         let x,z
         if(j%3===0){x=-49.83+t*8.31;z=21.57-d}
         else if(j%3===1){x=-39.019+5.477*t;z=x< -34.76?9.017+d:12.06+d}
         else{x=-31.126-d;z=12.705+t*8.863}
         const a=rand()*tau,r=.026+.052*rand(),w=.024+.008*rand()
         const p=(u,v,h)=>[x+u*r*cos(a)-v*w*sin(a),deck+h,z+v*w*cos(a)+u*r*sin(a)]
         const c=[0x785b3c,0x9c8446,0xa38755,0x897640,0xc89e62,0x6e6838][j%6]
         q(p(-1,0,.01),p(-.127,-1,.008),p(.906,0,.019),p(.079,0,.013),c)
         q(p(.079,0,.013),p(.906,0,.019),p(-.131,.9,.017),p(-1,0,.01),c)
       }
     })
   }
   function castle(){
     const block=(l,r,n,s,right=s)=>{
       box((l+r)*.5,deck-4.53,(n+s)*.5,r-l,8.92,s-n,stone)
       if(far)box((l+r)*.5,deck-.075,(n+s)*.5,r-l,.15,s-n,cap)
       else skin(M.slab,q=>{
         const top=(x,z)=>[x,deck,z,x+52,z-1.42]
         q(top(l,s),top(r,s),top(r,n),top(l,n))
         // Only the outer perimeter needs a vertical face.
         const rim=(x,z,u,v)=>q([x,deck-.07,z,x+z,0],[u,deck-.07,v,u+v,0],
           [u,deck,v,u+v,.07],[x,deck,z,x+z,.07],0xcfcbbe)
         rim(l,n,r,n);rim(r,s,l,s);rim(r,n,r,right)
         if(l===-52)rim(l,s,l,n)
         if(l===-30.61)rim(l,s,l,21.8)
       })
     }
     block(-52,-39.65,1.42,21.8,8.8)
     block(-39.65,-34.49,8.8,21.8,11.83)
     block(-34.49,-30.61,11.83,21.8,12.03)
     block(-30.61,-16.93,12.03,22.27)
     parapet(-45.86,1.65,deck,12.27,0)
     parapet(-51.8,7.91,deck,12.8,PI/2)
     parapet(-51.8,19.57,deck,4.32,PI/2)
     parapet(-39.85,5.14,deck,7.46,PI/2)
     parapet(-37.02,9.02,deck,5.66,0)
     parapet(-34.7,10.53,deck,3.26,PI/2)
     parapet(-32.57,12.04,deck,4.68,0)
     parapet(-45.95,21.57,deck,12.05,0)
     parapet(-31.87,21.57,deck,2.58,0)
     k.phases(function courtCanopy(){
       pavilion(-45.9,4.81,deck,11.22,5.98,3.828)
     })
     group(-50.31,deck,3.19,0,()=>k.phases(function courtSpire(){
       // The 2019 reconstruction restored a second, ventilated lantern
       // above the four-faced timber lookout. It stands clear of the ridge.
       const h=6.377,m=0x754733,o=0xe4c596
       for(const x of [-1.21,1.21])for(const z of [-1.18,1.18])box(x,h*.5,z,.211,h,.209,ivory)
       box(0,4.43,0,2.83,.37,2.82,m)
       tent(0,h,0,3.349,3.349,.824,1.816,M.shingle)
       box(0,8.703,0,1.581,1.071,1.581,far?wood:0x47312a)
       tent(0,9.251,0,2.127,2.127,.067,1.55,M.shingle)
       if(!far){
         box(0,h-.106,0,3.381,.131,3.381,ivory)
         box(0,8.231,0,1.761,.096,1.761,ivory)
         box(0,9.185,0,2.166,.137,2.166,ivory)
         for(let i=0;i<4;i++)group(0,0,0,i*PI*.5,()=>{
           box(0,5.534,1.21,2.69,.123,.16,ivory)
           box(0,h-.297,1.21,2.69,.331,.154,m)
           if(near)skin(M.pigment,q=>{
             // Balustrade, gable and the pale clock-like disk in its hood.
             for(let j=-5;j<=5;j++)baluster(q,j*.19,5.01,1.21,.072,.948,.076,o)
             q([-.839,h,1.673],[.839,h,1.673],[0,h+1.448,1.027],null,ivory)
             q([-.681,h+.047,1.668],[.681,h+.047,1.668],[0,h+1.262,1.127],null,m)
             for(const s of [-1,1]){
               beam([s*.886,h-.044,1.697],[0,h+1.523,1.016],.093,0x4f3d30)
               baluster(q,.771*s,8.687,.791,.079,.921,.077,o)
             }
             const medallion=a=>[.289*cos(a),h+.481+.289*sin(a),1.497-.125*sin(a)]
             for(let j=0;j<10;j++)q(medallion(j*PI*.2),medallion((j+1)*PI*.2),[0,h+.481,1.513],null,ivory)
             for(let j=-1;j<=1;j++){
               const vent=a=>[j*.457+.169*cos(a),8.72+.29*sin(a),.796]
               for(let l=0;l<8;l++)q(vent(l*PI*.25),vent((l+1)*PI*.25),[j*.457,8.72,.807],null,o)
             }
           })
         })
         rod(0,10.747,0,0,11.416,0,.041,bronze,5)
         cyl(0,11.006,0,.116,.046,.162,bronze,6)
       }
     }))
     k.phases(function courtStairs(){
       stairs(steps[0]);stairs(steps[1])
     })
     const top=roof-deck
     if(far){
       box(-24,deck+top*.5,17.17,13.3,top,10.14,stone)
       box(-20.7,roof+2.03,18.48,6.25,4.04,6.45,stone)
     }else{
       // West court, two open arches. North and south windows overlook
       // the pond and the Ramble. The stair runs up the south side.
       box(-30.4,deck+top/2,12.705,.43,top,1.34,stone)
       box(-30.4,deck+top/2,20.93,.43,top,2.51,stone)
       box(-17.175,deck+top/2,17.126,.456,top,10.24,stone)
       for(let z of [12.73,20.367])k.phases(function oriels(){
         bartizan(-30.632,z,z>18)
       })
       if(near){
         // Continuous belt courses and the shadow just under the string.
         for(let [v,d,h,m] of [[4.717,.139,.11,0x59534d],[4.82,.156,.115,M.trim],[5.028,.234,.128,M.trim]]){
           box(-30.602,deck+v,17.15,d,h,10.238,m)
           for(let z of [12.042,22.25])box(-23.773,deck+v,z,13.67,h,d,m)
         }
         for(let z of [12.841,20.529])box(-30.379,deck+1.474,z,.412,2.812,.86,stone)
       }
       box(-23.8,roof-.18,15.862,13.62,.36,7.41,stone)
       box(-29.92,roof-.181,20.81,1.4,.362,2.55,stone)
       box(-18.56,roof-.181,20.81,3.2,.362,2.55,stone)
       box(-24.67,roof-.18,21.91,9.42,.36,.523,stone)
       k.phases(function upperDoors(){
         stairs(steps[2])
         portal(-22.07,roof,15.173,PI,3.13,crest-roof,.962,2.092)
         portal(-18.94,roof,15.173,PI,3.13,crest-roof,.962,2.092)
         portal(-23.65,roof,17.172,-PI*.5,3.767,crest-roof,1.122,2.083,1)
       })
       box(-17.24,(roof+crest)*.5,18.6,.454,crest-roof,6.68,stone)
       box(-20.49,(roof+crest)*.5,22.03,6.88,crest-roof,.43,stone)
       box(-23.65,crest-.473,20.55,.435,.946,3.06,stone)
       box(-20.46,crest-.183,18.6,6.97,.36,7.38,stone)
       if(near){
         // Interpretive exhibit on the east wall, well clear of the turns.
         box(-17.516,deck+1.632,16.16,.224,2.114,4.122,wood)
         plane(-17.636,deck+1.636,16.16,3.87,1.924,M.guide,-PI/2)
         box(-17.696,deck+.555,16.16,.63,.117,4.232,0x67462a)
         box(-17.74,deck+2.76,16.16,.726,.146,4.284,0x835d39)
         for(let i=0;i<6;i++){
           box(-17.767,deck+.637,14.82+.22*i,.237,.071,.169,i%2?0x73754a:ivory)
           box(-17.917,deck+2.671,14.84+.531*i,.131,.028,.141,0xffe9c5)
         }
         // Keep the return path from the top clear of the stairwell.
         for(let i=0;i<9;i++)box(-29.129+i*1.11,roof+.51,19.479,.058,1.032,.063,bronze)
         for(let h of [.536,1.024])box(-24.68,roof+h,19.479,8.969,.071,.071,bronze)
         for(let v of [12.066,22.246])box(-23.8,roof-.46,v,13.64,.17,.32,cap)
         for(let z of [13.16,19.69])box(-30.65,deck+1.23,z,.14,2.45,.279,cap)
         for(let z of [12.54,21.63])box(-24.68,deck+.31,z,10,.51,.23,0x6c6051)
         for(let j=0;j<8;j++)box(-29.86+1.68*j,roof-.478,15.98,.093,.306,7.32,wood)
         for(let u of [-25.66,-21.93]){
           rod(u,roof-.422,16,u,roof-.97,16,.023,bronze,6)
           cyl(u,roof-1.126,16,.147,.108,.271,0xf8dd91,8)
         }
         box(-30.837,deck+.62,20.345,.443,1.19,1.173,stone)
         box(-30.805,deck+1.147,20.345,.573,.114,1.214,M.trim)
         box(-31.082,deck+.683,20.345,.068,.678,1.115,bronze)
         k.phases(sideLight,courtFall)
         group(-31.123,deck+.683,20.345,-PI/2,()=>skin(M.sign,q=>{
           q([-.534,-.31,0,0,.377],[.534,-.31,0,1,.377],[.534,.31,0,1,1],[-.534,.31,0,0,1])
         }))
       }
     }
     parapet(-30.38,17.15,roof,9.8,PI/2,1.01,true)
     parapet(-24,12.208,roof,13.27,0,1.01,true)
     parapet(-27.04,22,roof,7.12,0,1.01,true)
     parapet(-20.61,14.99,crest,6.8,0,.866,true)
     parapet(-23.8,18.43,crest,6.64,PI/2,.866,true)
     parapet(-20.67,22.02,crest,6.96,0,.866,true)
     k.phases(function overlook(){
       pavilion(-20.916,17.665,crest,5.632,5.218,2.686)
     })
     if(!far)for(const a of [-1,1]){
       const x=-36.55+a*3.74,z=21.29
       box(x,deck+.365,z,.91,.73,.91,stone)
       box(x,deck+.766,z,1.043,.117,1.113,cap)
       // Fluted iron standards at the head of the climb. Expose the
       // frosted panes between dark ribs, with a lipped top and finial.
       const tone=0x302e25
       cyl(x,deck+.8,z,.147,.066,1.854,tone,8)
       if(near){
         cyl(x,deck+.836,z,.191,.131,.069,tone,8)
         cyl(x,deck+1.113,z,.139,.125,.074,0x65614d,8)
         cyl(x,deck+2.362,z,.093,.099,.091,tone,8)
         cyl(x,deck+2.484,z,.119,.164,.077,tone,8)
         skin(M.pigment,q=>{
           const a=(i,r,h)=>[x+r*cos(i*PI/4),deck+h,z+r*sin(i*PI/4)]
           for(let i=0;i<8;i++){
             const p=i+.073,t=i+.927
             q(a(i,.142,2.559),a(p,.142,2.559),a(p,.216,2.969),a(i,.216,2.969),tone)
             q(a(p,.142,2.559),a(t,.142,2.559),a(t,.216,2.969),a(p,.216,2.969),
               [0xcfc7a8,0xdbd4bc,0xece3d0,0xe0ddcf,0xcfc7ae,0xc7bfa6,0xd3cead,0xccc5ad][i])
             q(a(t,.142,2.559),a(i+1,.142,2.559),a(i+1,.216,2.969),a(t,.216,2.969),tone)
           }
         })
         cyl(x,deck+2.965,z,.219,.248,.078,tone,8)
         cyl(x,deck+3.037,z,.251,.126,.084,0x444334,8)
         cyl(x,deck+3.116,z,.129,.047,.041,tone,8)
         cyl(x,deck+3.152,z,.052,.011,.119,tone,6)
       }else{
         cyl(x,deck+2.57,z,.135,.225,.422,0xeadab1,6)
         cyl(x,deck+2.983,z,.276,.078,.13,bronze,6)
       }
     }
     k.phases(function lantern(){turret(-16.74,21.36)})
     if(!far){
       k.phases(function westDoors(){
         for(let z of [14.95,18.10])portal(-30.4,deck,z,-PI/2,3.15,top,1.16,2.61,1)
       })
       for(let j=0;j<4;j++)k.phases(function windowBay(){
         portal(-28.82+j*3.34,deck,12.257,PI,3.34,top,1.034,2.733)
         portal(-28.82+j*3.34,deck,22.037,0,3.34,top,1.009,2.633)
       })
     }
   }
   // Retain the outboard profile and shadows of each rail and reveal.
   // The mating faces of a mortised joint are inside the adjoining trim.
   function panel(q,x,y,z,w,h,color,back,ends=0){
     const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5
     const A=[l,b,z],B=[r,b,z],D=[l,t,z],F=[r,t,z]
     q(A,B,F,D,color)
     if(back==null)return
     if(ends>=0){
       q(D,F,[r,t,back],[l,t,back],color)
       q(B,A,[l,b,back],[r,b,back],color)
     }
     if(ends<=0){
       q(A,D,[l,t,back],[l,b,back],color)
       q(F,B,[r,b,back],[r,t,back],color)
     }
   }
   function pane(q,x,y,z,w,h,cell){
     const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5
     const u=(cell%5+.016)/6,v=(cell%5+.984)/6
     q([l,b,z,u,.009],[r,b,z,v,.009],[r,t,z,v,.322],[l,t,z,u,.322])
   }
   // Cast figures use smooth rings instead of dozens of intersection
   // spheres. A common stone material carries the greenish bronze patina.
   function bronzeGroup(magic){
     const P=[],I=[],U=[],C=[],V=T.Vector3,ref=new V(),A=new V(),B=new V(),D=new V()
     const R=k.rng(magic?84113:71243),n=near?10:5
     function cast(rows,count,pleat=0,axis=false){
       if(!near)count=max(4,floor(count*.495))
       if(axis)ref.set(0,0,1)
       for(let j=0;j<rows.length;j++){
         const [x,y,z,w,d=w,hue=1]=rows[j],idx=P.length/3
         if(axis){
           const a=rows[max(0,j-1)],b=rows[min(rows.length-1,j+1)]
           D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
           if(abs(ref.dot(D))>.962)ref.set(1,0,0)
           A.crossVectors(D,ref).normalize();B.crossVectors(A,D).normalize()
           ref.copy(B)
         }else{A.set(1,0,0);B.set(0,0,1)}
         for(let i=0;i<count;i++){
           const t=tau*i/count,fold=1+pleat*(i%2?.75:-.87)+.052*(R()-.5)
           const a=w*cos(t)*fold,b=d*sin(t)*fold
           const X=x+a*A.x+b*B.x,Y=y+a*A.y+b*B.y,Z=z+a*A.z+b*B.z
           const l=(.8+.224*R()+.673*fold)*hue,p=sqrt(max(0,Y))*.034
           if(!w&&i){
             I.push(idx-count+i,idx,idx-count+(i+1)%count)
             continue
           }
           P.push(X,Y,Z);U.push(X+Z*.473,Y-Z*.521)
           C.push((.117+p)*l,(.134+p*1.07)*l,(.097+p*.88)*l)
           if(j){
             const t=idx+i,u=idx+(i+1)%count
             I.push(t-count,t,u-count)
             if(w)I.push(u-count,t,u)
           }
         }
         if(w&&(j===rows.length-1||!j&&axis))for(let i=1;i<count-1;i++){
           if(j)I.push(idx,idx+i+1,idx+i)
           else I.push(idx,idx+i,idx+i+1)
         }
       }
     }
     const limb=rows=>cast(rows,6,.073,true)
     function head(x,y,z,s,a,hair){
       const u=cos(a),v=sin(a)
       const pt=(t,X,Z,l,b)=>[x+s*(u*X-v*Z),y+s*t,z+s*(u*Z+v*X),s*l,s*l,b]
       cast([pt(-.244,0,-.059,.089,.87),pt(-.149,0,.013,.069,.75),pt(-.135,0,.042,.093,1.07),
         pt(-.018,0,.007,.129,1),pt(.045,0,.002,.12,.78),pt(.062,0,0,.131,1.13),
         pt(.134,0,-.027,.128,.874),pt(.179,0,-.025,.086,.948),pt(.195,0,-.039,0,.93)],n)
       cast([pt(-.04,0,.133,.009,.88),pt(-.023,0,.143,.03,1.23),pt(.041,0,.124,.012,1.14)],5)
       if(hair)cast([pt(-.349,0,-.173,.012,.85),pt(-.171,0,-.136,.106,.74),pt(.043,0,-.076,.122,.82),pt(.154,0,-.052,.097,.91)],8,.175)
     }
     const g=new T.BufferGeometry()
     if(magic){
       // A billowing cloak and a raised wand over a smaller, huddled form.
       cast([[-.34,.004,-.067,.474,.364,.52],[-.39,.112,-.053,.517,.392,.71],
         [-.413,.468,-.036,.447,.331],[-.361,.957,0,.334,.244],[-.308,1.261,.066,.272,.197],
         [-.233,1.577,.052,.364,.183],[-.179,1.748,.023,.324,.193],[-.193,1.839,.01,.127,.126]],12,.183)
       cast([[-.224,1.215,.241,.014],[-.257,1.499,.257,.125],[-.205,1.701,.191,.161],
         [-.184,1.931,.099,.108]],7,.193)
       limb([[-.454,1.617,0,.182],[-.718,1.704,.044,.144],[-.804,1.917,.031,.119],[-.857,2.121,.16,.073],
         [-.82,2.241,.235,.053],[-.781,2.3,.27,.014]])
       limb([[.036,1.671,.029,.149],[.331,1.518,-.144,.159],[.631,1.403,-.137,.137],[.674,1.261,.034,.103],[.51,1.162,.201,.064]])
       limb([[-.979,1.94,.063,.019],[-.862,2.209,.225,.021],[-.679,2.672,.464,.011]])
       head(-.179,1.933,.086,1.069,-.346,true)
       cast([[.325,.008,.036,.34,.273,.66],[.308,.144,.079,.351,.287,.76],[.24,.599,.082,.259,.189],
         [.317,.888,.101,.197,.158],[.344,1.073,.063,.149,.123],[.297,1.283,.075,.236,.116],[.248,1.384,.066,.106,.093]],10,.146)
       limb([[.486,1.271,.095,.091],[.42,.976,.11,.078],[.204,1.129,.226,.072],[.068,1.314,.243,.048]])
       head(.231,1.549,.11,.871,-.818,true)
     }else{
       // The second group faces inward. Offset silhouettes of cloak,
       // tunic and long gown are legible from either direction of travel.
       for(let s of [-1,1])cast([[-.32+s*.137,.004,s*.105,.115,.148],[-.287+s*.156,.098,s*.109,.076,.146],
         [-.286+s*.158,.218,s*.113,.058],[-.288+s*.094,.579,s*.069,.099],[-.226+s*.084,.956,s*.081,.135]],6)
       cast([[-.24,.728,0,.272,.265],[-.246,.894,.011,.24,.226],[-.229,1.121,0,.176,.157],
         [-.207,1.194,0,.168,.153],[-.188,1.485,-.008,.214,.218],[-.19,1.612,0,.203,.257],[-.156,1.721,.013,.093,.101]],10,.113)
       cast([[-.567,.567,-.139,.174,.216,.76],[-.426,.94,-.141,.198,.188],[-.405,1.428,-.089,.104,.214],
         [-.272,1.641,-.052,.191,.225]],8,.181)
       head(-.118,1.846,.048,1.04,1.23,false)
       cast([[.279,.009,.015,.327,.269,.519],[.272,.123,0,.318,.276,.76],[.226,.432,-.021,.245,.23],
         [.235,.802,-.043,.191,.203],[.219,1.034,-.018,.197,.19],[.196,1.246,0,.134,.141],
         [.203,1.449,.017,.171,.207],[.183,1.553,.043,.098,.104]],12,.147)
       head(.129,1.707,.082,.921,-1.279,true)
       limb([[-.236,1.581,.192,.112],[-.087,1.268,.296,.103],[.14,1.138,.234,.074],[.334,1.102,.136,.082],[.386,1.162,.025,.016]])
       limb([[-.217,1.536,-.16,.122],[-.081,1.415,-.266,.106],[.287,1.304,-.175,.071],[.348,1.265,-.104,.052]])
       limb([[.191,1.433,.176,.092],[-.037,1.538,.283,.076],[-.259,1.71,.168,.062],[-.311,1.739,.079,.019]])
       limb([[.178,1.452,-.145,.096],[.037,1.531,-.266,.08],[-.285,1.613,-.191,.078],[-.374,1.557,-.092,.038]])
     }
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     g.setIndex(I);g.computeVertexNormals()
     k.add(g,M.trim);g.dispose()
   }
   function theater(){
     const x=-55.65,z=-62.25,a=2.824,b=5.111,base=31.32,wall=39.04
     const pos=(t,r,y,u=0,v=0)=>[x+r*cos(t),y,z+r*sin(t),u,v]
     const span=far?14:near?92:28
     // Inner stage and terraced fan follow the measured outer arc.
     skin(M.pigment,q=>{
       for(let j=0;j<span;j++){
         const t=a+(b-a)*j/span,u=a+(b-a)*(j+1)/span
         const stretch=(r,y,v,Y,col)=>q(pos(t,r,y),pos(u,r,y),pos(u,v,Y),pos(t,v,Y),col)
         stretch(13,31.1,34.74,38.61,0x3a4042)
         stretch(32.45,38.32,34.88,38.32,0x3e4440)
         stretch(34.67,38.34,34.9,wall,0x42352b)
         stretch(13,31.13,13,29.9,0x353833)
         stretch(34.25,30.31,34.25,wall,0x4f382c)
         if(!far){
           stretch(34.75,34.26,37.94,34.34,0x985433)
           stretch(34.833,wall,35.691,wall+.053,0x6d6053)
           stretch(35.691,wall+.053,35.691,wall-.109,0x41332c)
           stretch(37.97,34.37,37.97,34.15,0x392923)
           stretch(34.48,30.2,34.48,34.22,j%8<4?0x625445:0x795b44)
         }else stretch(34.82,33.76,34.82,39.03,0x97603a)
       }
       if(far)for(let t of [a,b]){
         q(pos(t,13,30.21),pos(t,13,31.27),pos(t,34.83,38.94),pos(t,34.83,30.21),0x63432d)
       }
     })
     if(!far){
       for(let t of [a,b]){
         const side=t===a?-1:1
         group(x,0,z,-t,()=>{
           // The perimeter cladding returns down the stepped ends of
           // the seating bowl. Set the end grain beneath a steel rail.
           const H=r=>31.27+(r-13)*.351
           skin(M.wood,q=>{
             const p=(r,h)=>[r,h,0,r,h]
             q(p(12.93,29.86),p(12.93,H(12.93)),p(34.86,H(34.86)),p(34.86,29.86),0xd8c2aa)
             q(p(34.86,34.17),p(34.86,H(34.86)),p(35.516,39.044),p(35,34.17),0xb29d8a)
           })
           if(near){
             skin(M.pigment,q=>{
               for(let j=0;j<9;j++){
                 const r=13.072+2.683*j,h=H(r)+.731
                 panel(q,r,(h+29.917)*.5,side*.055,.102,h-29.917,0x4b4941,-side*.025,-1)
               }
               const z=side*.069
               panel(q,27.863,31.79,z,2.11,3.27,0x303330,0)
               for(let s of [-1,1]){
                 panel(q,27.863+s*.47,31.745,z*1.24,.902,3.028,0x494b40)
                 panel(q,27.863+s*.473,31.684,z*2.16,.759,.121,0x877e68,z,1)
               }
               panel(q,27.863,33.544,z*4.7,2.341,.124,0x6d604e,0)
             })
             for(let j of [.083,.753])beam([12.998,H(12.998)+j,.027*side],[34.682,H(34.682)+j,.027*side],.071,bronze)
           }
         })
       }
       for(let i=0;i<casts.length;i++)k.phases(function castGroup(){
         const [X,Z,w,d]=casts[i],Y=grade(X,Z)-.067
         group(X,Y,Z,PI,()=>{
           box(0,.242,0,2*w,.971,2*d,M.trim)
           box(0,.764,0,2*w+.072,.11,2*d+.073,M.trim)
           box(0,.836,0,1.893*w,.051,1.74*d,0x49473c)
           if(near)skin(M.tickets,q=>{
             const top=.33-i/6,low=top-.16,l=.621*w
             q([-l,.277,d+.016,.835,low],[l,.277,d+.016,.999,low],
               [l,.549,d+.016,.999,top],[-l,.549,d+.016,.835,top])
           })
           group(0,.855,0,i?.194:-.094,()=>bronzeGroup(i===1))
         })
       })
       for(let start=0;start<20;start+=5)k.phases(function houseRows(){
         skin(M.pigment,q=>{
         for(let j=start;j<start+5;j++){
           const y=31.48+.337*j,r=13.34+j*.96
           for(let s=0;s<8;s++){
             const start=a+s*(b-a)/8+.020,end=a+(s+1)*(b-a)/8-.020
             const count=near?floor((end-start)*r/.472):1
             for(let l=0;l<count;l++){
               const t=start+(end-start)*l/count,u=start+(end-start)*(l+.954)/count
               const pale=[0x4b5e5a,0x485e5e,0x425552,0x50615c,0x36484a][floor(R()*5)]
               q(pos(t,r,y+.38),pos(t,r+.44,y+.38),pos(u,r+.44,y+.38),pos(u,r,y+.38),pale)
               q(pos(t,r+.44,y+.38),pos(t,r+.52,y+.811),pos(u,r+.52,y+.811),pos(u,r+.44,y+.38),pale)
             }
           }
         }
         })
       })
       skin(M.wood,q=>{
         for(let j=0;j<span;j++){
           const t=a+(b-a)*j/span,u=a+(b-a)*(j+1)/span
           q(pos(t,35,34.2,t*35,0),pos(u,35,34.2,u*35,0),pos(u,35.489,wall,u*35,4.84),pos(t,35.489,wall,t*35,4.84))
         }
       })
       skin(M.marquee,q=>{
         for(let j=0;j<22;j++){
           const t=3.602+.693*j/22,u=t+.693/22
           q(pos(t,37.93,34.33,1-j/22,0),pos(u,37.93,34.33,1-(j+1)/22,0),pos(u,37.93,35.33,1-(j+1)/22,1),pos(t,37.93,35.33,1-j/22,1))
         }
       })
       if(near)k.phases(function entrance(){
         const rr=k.rng(61885),arc=3.984
         // Rotating exposed fins wrap the outer wall. The inner and
         // bottom faces of each rib remain buried in the timber skin.
         skin(M.pigment,q=>{
           const edge=[0xab9278,0xbfa487,0xc1a681,0xa79078]
           for(let j=0;j<=243;j++){
             const t=a+j*(b-a)/243,w=.0355+rr()*.0465,c=edge[floor(rr()*4)]
             const h=(rr()-.5)*.134,s=sin(t),u=cos(t)
             const P=(l,top,r)=>{
               const x0=l*w+(top?-h:h)
               return [x+(r+(top?.489:0))*u+x0*s,top?39.012:34.226,z+(r+(top?.489:0))*s-x0*u]
             }
             const L=P(-1,0,35.1265),R=P(1,0,35.1265),T=P(1,1,35.1265),U=P(-1,1,35.1265)
             const V=P(-1,1,34.954),W=P(1,1,34.954)
             q(L,R,T,U,c)
             q(L,U,V,P(-1,0,34.954),0x96775e)
             q(R,T,W,P(1,0,34.954),0x806754)
             q(U,T,W,V,0xd2b996)
           }
         })
         for(let j=-8;j<=8;j++){
           const t=arc+j*.128,[U,Y,V]=pos(t,34.72,30.533),ticket=abs(j)===1||abs(j)===3
           group(U,Y,V,PI*.5-t,()=>{
             const r=ticket?.501:.001,d=r+.498
             if(abs(j)<5){
               skin(M.tickets,q=>{
                 q([-2.204,.013,.049,r,.337],[2.204,.013,.049,d,.337],[2.204,3.269,.049,d,1],[-2.204,3.269,.049,r,1])
               })
               for(let c of [-1,1]){
                 const rail=2.192*c
                 box(rail,1.855,.144,.113,3.783,.173,0x57433d)
                 box(rail,3.284,.251,.197,.131,.463,0x76695c)
               }
               for(let c of [-1.978,-.723,.723,1.978]){
                 const xx=ticket?.859:1.43
                 box(c,xx+.047,.074,.084,ticket?1.73:2.81,.128,0x3c382e)
               }
               if(ticket){
                 box(0,.986,.224,4.083,.147,.536,0x574c42)
                 box(0,1.071,.224,4.088,.053,.543,0xb9aea0)
                 for(let l of [-1,0,1])box(l*1.344,1.138,.199,.349,.132,.183,0x292821)
               }else{
                 for(let l of [-1.446,0,1.446])box(l,1.192,.176,1.225,.06,.152,0x887e72)
               }
               box(0,2.681,.14,4.382,.053,.239,0xab9378)
               if(j&&abs(j)<=3){
                 const X=U+1.753*cos(t),Z=V+1.753*sin(t)
                 ;(k.parent.userData.diners??=[]).push([...worldPoint(X,Z),A+PI*1.5-t,grade(X,Z)+.047,0,false,0,false,null])
               }
             }else{
               box(0,.98,.017,3.734,1.954,.183,M.wood)
               box(0,2.059,.042,3.963,.267,.296,0x5c4c3b)
             }
             box(-2.24,1.677,2.77,.108,3.896,.14,0x343533)
             box(-2.24,3.558,1.46,.131,.155,3.34,0x46332a)
             if(abs(j)<6)for(let n=-2;n<=2;n++){
               box(n*.794,3.642,1.518,.754,.098,3.08,[0xb68557,0xba8759,0xac7950][(n+2)%3])
               if(n%2)box(n*.794,3.579,1.757,.259,.047,.203,0xffdf9c)
             }
           })
         }
         const approach=t=>[x+cos(arc)*t,z+sin(arc)*t]
         const edge=(t,u)=>{const [a,b]=approach(t);return [a+sin(arc)*u,b-cos(arc)*u]}
         const point=(t,u,h)=>{const [x,z]=edge(t,u);return [x,grade(x,z)+h,z]}
         skin(M.path,q=>{
           for(let j=3;j<12;j++){
             const d=35+1.57*j,D=d+1.57,w=2.241+max(0,44-d)*.831,W=2.241+max(0,44-D)*.831
             ground(q,[edge(d,-w),edge(d,w),edge(D,W),edge(D,-W)],.047,0xb2b2b0)
             for(let s of [-1,1]){
               q(point(d,w*s,.045),point(D,W*s,.045),point(D,(W+.038)*s,-.223),point(d,(w+.038)*s,-.223),0x897f69)
             }
           }
         })
         // Join the central path to a curved concrete apron under the
         // canopied ticket windows. The bronze plinths remain in grass.
         skin(M.trim,q=>{
           const segments=[-21.55,-18.25,-15,-11.9,-8.83,-apronW,0,apronW,8.84,11.6,14.2]
           for(let i=1;i<segments.length;i++){
             const t=segments[i-1],u=segments[i],l=sqrt(34.41**2-t*t),r=sqrt(34.41**2-u*u)
             const a=abs(t)<=apronW?apronD:apron(t),b=abs(u)<=apronW?apronD:apron(u)
             ground(q,[edge(l,t),edge(r,u),edge(b,u),edge(a,t)],.047,i%2?0xbebab1:0xc4c0b4)
             if(abs(t)>apronW||abs(u)>apronW){
               const h=(d,u,y)=>[...point(d,u,y),u,y]
               q(h(a,t,.047),h(b,u,.047),h(b,u,-.21),h(a,t,-.21),0x867d71)
             }
             if(i===1||i===segments.length-1){
               const t=segments[i===1?0:i],a=sqrt(34.41**2-t*t),b=apron(t)
               const h=(d,y)=>[...point(d,t,y),d,y]
               q(h(a,.047),h(b,.047),h(b,-.21),h(a,-.21),0x8b8173)
             }
           }
         })
         for(let s of [-1,1]){
           for(let i=0;i<5;i++){
             const t=43.64+1.846*i,d=2.237*s
             beam(point(t,d,-.22),point(t,d,1.054),.068,0x22342a)
             for(let y of [.26,.889])beam(point(t,d,y),point(t+1.846,d,y),.056,0x2e3931)
           }
           beam(point(52.87,2.237*s,-.241),point(52.87,2.237*s,1.051),.064,0x22342a)
         }
         skin(M.bloom,q=>{
           for(let j=0;j<148;j++){
             const s=j%2?1:-1,t=42+rr()*10.64,d=s*(2.831+rr()*3.28)
             const [x,y,z]=point(t,d,-.239),h=.725+rr()*.561,a=PI*rr()
             const n=rr()<.867?5:1
             for(let i=0;i<2;i++){
               const u=h*.687*cos(a+i*1.57),v=h*.687*sin(a+i*1.57)
               q([x-u,y,z-v,(n+.005)/6,0],[x+u,y,z+v,(n+.995)/6,0],[x+u,y+h,z+v,(n+.995)/6,1],[x-u,y+h,z-v,(n+.005)/6,1],0xbabb7d)
             }
           }
         })
       })
     }
     k.phases(function stage(){
     group(x,base,z,.836,()=>{
       if(!far)cyl(0,-1.57,0,9.28,9.28,2.24,M.wood,near?48:20)
       box(0,.06,2.52,17.4,1.21,5.37,0x514737)
       box(0,1.64,5.039,17.6,2.4,.75,far?0x3e4340:M.wood)
       box(0,3.38,5.08,16.6,1.22,.59,0x35312d)
       if(!far)for(let x=-8;x<=8;x+=2){
         box(x,2,4.53,.26,4,.56,0x756449)
         box(x,1.756,5.476,.178,3.376,.161,bronze)
         if(near&&x<8)beam([x,.72,5.476],[x+2,2.83,5.476],.118,bronze)
       }
       if(near)for(let s of [-1,1]){
         for(let u of [0,1,2,3])box(s*9.46,1.24,-5.7+u*2,.68,2.071,.882,0x242927)
         for(let t of [-1,1])cyl(10.74*s,0,1.21*t,.061,.061,5.72,bronze,6)
         box(s*10.74,5.71,0,.168,.24,3.77,bronze)
       }
     })
     for(const t of [a+.021,a+.51,a+.942,b-.942,b-.51,b-.021]){
       const [X,Y,Z]=pos(t,32,38)
       group(X,Y,Z,1.57-t,()=>{
         const top=8.9
         if(!near){box(0,4,0,.68,9,.68,0x464644);box(0,7,-.447,1.75,1.26,.467,bronze);return}
         for(let x of [-.68,.68])for(let z of [-.65,.65])box(x,4.04,z,.124,9.58,.136,bronze)
         for(let i=0;i<5;i++){
           box(0,i*1.81,0,1.56,.11,1.49,bronze)
           if(near)for(let s of [-1,1])beam([s*.67,i*1.81,-.63],[-s*.67,(i+1)*1.81,-.63],.068,bronze)
         }
         box(0,top,0,2.36,.135,1.86,bronze)
         for(let j of [-1,1])for(let i of [-1,0,1]){
           box(.69*i,7+j*.352,-.777,.54,.54,.821,0x2d3030,.08,.47)
           if(near)box(.69*i,6.82+j*.352,-1.17,.387,.377,.066,0x77796a,.08,.47)
         }
       })
     }
     for(let [index,f] of serviceBuildings.entries())k.phases(function stageHouse(){
       const {x,z,w,d,a,h}=f,y=grade(x,z)
       group(x,y,z,a,()=>{
         box(0,h*.5-.655,0,w,h+1.1,d,far?wood:M.wood)
         box(0,h,0,w+.41,.343,d+.53,0x4a463e)
         if(far)return
         // The crew annexes have staggered roof lines, ventilation and
         // loading doors. The narrow southern wing has one double opening.
         const faces=[
           [[[-1.78,1.37],[0],false],[[-4.82,5.61],[-5.59,0,5.59],false],[[0],[0],false],[[],[-5.3,0,5.3],true]],
           [[[-5.9],[-1.9],true],[[],[0],true],[[4.52,-5.61],[.055],false],[[],[0],false]],
           [[[0],[],false],[[],[],false],[[],[],false],[[],[],false]]
         ][index]
         if(near){
           box(0,h+.192,0,w+.475,.086,d+.592,0x777868)
           if(index<2){
             const l=index?4.15:-2.26
             box(l,h+.415,0,1.83,.393,1.356,0x696962)
             box(l,h+.641,0,1.99,.082,1.468,0x93928a)
           }
         }
         for(let [n,[entries,lights,blind]] of faces.entries()){
           if(index===2&&n===2)continue
           const t=n*PI/2,L=n%2?d:w,m=(n%2?w:d)*.5,x0=m*sin(t),z0=m*cos(t)
           const foot=(X,Z=0)=>grade(x+x0*f.c+z0*f.s+X*cos(a+t)+Z*sin(a+t),z+z0*f.c-x0*f.s-X*sin(a+t)+Z*cos(a+t))-y
           group(x0,0,z0,t,()=>{
             const U=L*.5,iron=0x2e3634,rim=0x594f40
             if(near){
               skin(M.trim,q=>{
                 const H=foot(-U)+.177,J=foot(U)+.177
                 q([-U,-1.119,.033,-U,-1.119],[U,-1.119,.033,U,-1.119],[U,J,.033,U,J],[-U,H,.033,-U,H],0x979287)
               })
               if(!n||n===2){
                 const l=U-.316
                 box(l,(h-.858)*.5,.092,.104,h+.412,.11,0x524d41)
                 box(l,h-.29,.092,.192,.208,.205,0x454235)
                 for(let H of [.467,h-1.07])box(l,H,.097,.138,.049,.132,0x756952)
               }
             }
             if(near&&entries.length)skin(M.slab,q=>{
               for(let u of entries){
                 const l=u-1.214,r=u+1.214,D=n===1||n===2?2.166:1.553
                 const pt=(v,s,H=.038)=>[v,foot(v,s)+H-.173,s]
                 const a=pt(l,.122),b=pt(r,.122),c=pt(r,D),d=pt(l,D)
                 q(a,b,c,d,0xcec0ab)
                 for(const [f,g] of [[b,c],[c,d],[d,a]]){
                   const E=p=>[p[0],p[1]-.114,p[2],p[0]+p[2],p[1]-.114]
                   q(E(f),E(g),[...g,g[0]+g[2],g[1]],[...f,f[0]+f[2],f[1]],0x8a8477)
                 }
               }
             })
             if(near)skin(M.reeds,q=>{
               const r=k.rng(1227+index*11+n),count=index===2?5:L>12?17:9
               for(let j=0;j<(fine?count:ceil(count*.65));j++){
                 const u=L*(r()-.5),v=.193+.789*r()
                 if(entries.some(t=>abs(t-u)<1.68)||index===1&&!n&&u>-.123)continue
                 const h=.427+r()*.571
                 tuft(q,r,u,foot(u,v)-.189,v,h,h*(.61+.34*r()),r()<.79?5:3,
                   [0xe5e7bf,0xd2d99c,0xcbd49a][j%3],j%4!==0)
               }
             })
             skin(M.pigment,q=>{
               if(near){
                 for(let s of [-1,1])panel(q,(U-.04)*s,(h-.953)*.5,.066,.098,h+.647,rim,-.034,-1)
                 const N=ceil(L/3.75)
                 for(let i=1;i<N;i++)panel(q,L*(i/N-.5),h*.5,.047,.047,h-.29,0x654833,-.022,-1)
               }
               for(let u of entries){
                 const H=foot(u),Y=H+1.114
                 panel(q,u,Y,.093,2.19,2.794,iron,.007)
                 if(!near)continue
                 for(let s of [-1,1]){
                   const c=u+s*.508
                   panel(q,c,Y-.091,.118,.987,2.482,0x485046)
                   panel(q,u+s*.137,Y-.044,.188,.048,.462,0xadab90,.108,-1)
                   panel(q,c,Y-.974,.125,.93,.221,0x666862)
                 }
                 panel(q,u,Y+1.432,.337,2.323,.093,0x676257,.007)
                 panel(q,u,Y+1.671,.091,.334,.188,0x34342c,.009)
                 panel(q,u,Y+1.654,.106,.284,.11,0xcfbd94)
                 panel(q,u,H-.089,.201,2.213,.179,0x737062,.039)
               }
               const H=h-(index?.996:1.568)
               for(let u of lights){
                 const W=L>8?3.739:2.728
                 panel(q,u,H,.086,W,1.141,0x28312e,.008)
                 if(!near)continue
                 if(blind){
                   for(let j=0;j<8;j++){
                     const Y=H-.484+.127*j,P=u-W*.5+.096,Q=u+W*.5-.096
                     q([P,Y,.139],[Q,Y,.139],[Q,Y+.101,.09],[P,Y+.101,.09],0x565b50)
                   }
                 }
                 panel(q,u,H-.583,.192,W+.087,.073,0x696151,.011)
               }
             })
             if(near&&(!blind&&lights.length||entries.length))skin(M.tickets,q=>{
               for(let u of entries)for(let s of [-1,1])pane(q,u+s*.508,foot(u)+1.546,.123,.583,.536,(2+s+n)%6)
               if(!blind)for(let u of lights){
                 const l=((L>8?3.739:2.728)-.134)/4
                 for(let i=0;i<4;i++)pane(q,u+(i-1.5)*l,h-(index?.996:1.568),.096,l-.056,.973,(i+n)%6)
               }
             })
             if(near&&(!blind&&lights.length||entries.length))skin(M.glass,q=>{
               for(let u of entries)for(let s of [-1,1])panel(q,u+s*.508,foot(u)+1.546,.135,.546,.493)
               if(!blind)for(let u of lights)panel(q,u,h-(index?.996:1.568),.112,(L>8?3.739:2.728)-.153,.977)
             })
           })
         }
       })
     })
     })
   }
   // Partition at every elevation grid triangle so trails, clay and lines
   // stay on the ground even at the joins between survey cells.
   function ground(q,P,h,col){
     const pts=P.map(([x,z])=>[X+C*x+S*z,Z+C*z-S*x])
     function emit(poly){
       const p=poly.map(([u,v])=>{
         const [x,z]=local(u,v)
         return [x,terrain(u,v)+h,z]
       })
       for(let i=2;i<p.length;i++)q(p[0],p[i-1],p[i],null,col)
     }
     if(terrain.polygon)terrain.polygon(pts,emit);else emit(pts)
   }
   function gardens(){
     if(far)return
     const rand=k.rng(299411),oak=0x69503a
     skin(M.path,q=>{
       for(const [n,line] of paths.entries()){
         let edge
         for(let j=0;j<line.length;j++){
           const [x,z]=line[j],a=line[max(0,j-1)],b=line[min(j+1,line.length-1)]
           const w=n===0&&j===0?1.61:.966
           const d=atan2(b[1]-a[1],b[0]-a[0]),t=[x+w*sin(d),z-w*cos(d)],u=[2*x-t[0],2*z-t[1]]
           if(edge){
             ground(q,[edge[0],edge[1],u,t],n===0&&j===1?.041:.017+.002*n,0xefdfc9)
             for(const [p,r] of [[edge[0],t],[edge[1],u]]){
               const P=[p[0],grade(...p)-.205,p[1]],R=[r[0],grade(...r)-.205,r[1]]
               q(P,R,[r[0],R[1]+.226,r[1]],[p[0],P[1]+.226,p[1]],0xb5aaa0)
             }
           }
           edge=[t,u]
         }
       }
     })
     // Six radial courses of polished granite. The inscription occupies
     // the centre of the canted back, cut into the seat's actual surface.
     const y=benchY(),N=near?36:18,A=i=>bSpan*(2*i/N-1)
     const P=(r,a,h)=>[bx+r*cos(a),y+h,bz+r*sin(a)]
     const R=h=>2.678+.137*(h-.487)
     const profile=[[2.209,-.77],[2.209,.352],[2.125,.352],[2.105,.383],[2.105,.456],
       [2.132,.487],[R(.487),.487],[R(1.204),1.204],[2.739,1.204],[2.716,1.231],
       [2.716,1.328],[2.743,1.351],[3.117,1.351],[3.14,1.328],[3.14,1.204],[3.047,1.204],[3.047,-.79]]
     const low=N/2-4,high=N/2+4,zone=(h,a)=>P(R(h),a,h)
     skin(M.trim,q=>{
       const col=[0xd8d4cb,0xd0cfc9,0xd2ceca,0xd2ceca,0xd7d3cf,0xccc8c6]
       for(let i=0;i<N;i++){
         const a=A(i),b=A(i+1),c=col[floor(6*i/N)]
         const course=(r,h,s,v,t=a,u=b,tone=c)=>{
           const point=(w,l,H)=>{
             const p=P(w,l,H)
             if(h!==v)p.push(l*2.7,H)
             return p
           }
           q(point(r,t,h),point(r,u,h),point(s,u,v),point(s,t,v),tone)
         }
         for(let j=1;j<profile.length;j++){
           const [r,h]=profile[j-1],[s,v]=profile[j]
           if(near&&j===7&&i>=low&&i<high){
             course(r,h,R(.539),.539);course(R(1.152),1.152,s,v)
           }else if(near&&i&&i%6===0){
             course(r,h,s,v,a,a+.0039,0x827e72)
             course(r,h,s,v,a+.0039,b)
           }else course(r,h,s,v)
         }
       }
       for(const t of [-bSpan,bSpan]){
         const p=(r,h)=>[...P(r,t,h),r,h],cap=(r,s,h,a,b,v)=>q(p(r,h),p(s,h),p(b,v),p(a,v),0xc3c0bb)
         cap(2.209,3.047,-.77,2.209,3.047,.352)
         cap(2.125,3.047,.352,2.105,3.047,.383)
         cap(2.105,3.047,.383,2.105,3.047,.456)
         cap(2.105,3.047,.456,2.132,3.047,.487)
         cap(R(.487),3.047,.487,R(1.204),3.047,1.204)
         cap(2.739,3.14,1.204,2.716,3.14,1.231)
         cap(2.716,3.14,1.231,2.716,3.14,1.328)
         cap(2.716,3.14,1.328,2.743,3.117,1.351)
       }
     })
     if(near)skin(M.sign,q=>{
       const p=(i,h,v)=>[...zone(h,A(i)),.004+.65*(i-low)/(high-low),v]
       for(let i=low;i<high;i++)q(p(i,.539,.003),p(i+1,.539,.003),p(i+1,1.152,.371),p(i,1.152,.371))
     })
     skin(M.slab,q=>{
       const c=[bx,y,bz],B=i=>bSpan+(tau-2*bSpan)*i/N
       for(let i=0;i<N;i++){
         q(c,P(bR,A(i+1),0),P(bR,A(i),0),null,0xc2bcb3)
         const a=B(i),b=B(i+1)
         q(c,P(bR,b,0),P(bR,a,0),null,0xd8d4c8)
         for(let j=0;j<=bCount;j++){
           const r=bR+bRun*j,h=-bRise*j,l=j===bCount?-.93:h-bRise
           const side=(t,H)=>[...P(r,t,H),t*r,H]
           q(side(a,l),side(b,l),side(b,h),side(a,h),0xa19f95)
           if(j===bCount)continue
           q(P(r,a,l),P(r,b,l),P(r+bRun,b,l),P(r+bRun,a,l),j%2?0xebe2cc:0xe2dccc)
           if((i===0||i===N-1)&&r+bRun>3.047){
             const f=i?b:a,p=(R,h)=>[...P(R,f,h),R,h]
             q(p(max(3.047,r),l),p(r+bRun,l),p(r+bRun,-.93),p(max(3.047,r),-.93),0xb7afa5)
           }
         }
       }
     })
     if(near){
       // Sundial and rustic log seats among perennial drifts.
       const dx=-116,dz=8.62,Y=grade(dx,dz)-.16
       skin(M.trim,q=>{
         // Metric profile, with sunk toe, mouldings and a separate dial.
         const H=[[.619,-.21],[.644,.011],[.644,.123],[.594,.187],[.493,.187],
           [.465,.213],[.431,.31],[.401,.321],[.384,.363],[.343,.363],[.277,.938],
           [.284,.974],[.337,.984],[.345,1.025],[.394,1.025],[.467,1.119],[.467,1.155],
           [.453,1.178],[.314,1.178]]
         const N=fine?28:18
         for(let i=0;i<N;i++){
           const u=tau*i/N,v=tau*(i+1)/N
           for(let j=1;j<H.length;j++){
             const [r,a]=H[j-1],[s,b]=H[j],flat=a===b
             const point=(t,w,h)=>flat?[dx+w*cos(t),Y+h,dz+w*sin(t)]:[dx+w*cos(t),Y+h,dz+w*sin(t),t*(s+r)*.5,h]
             q(point(u,r,a),point(v,r,a),point(v,s,b),point(u,s,b),j<3?0xbcbab1:j%5===2?0xcccbc4:0xe7e0d3)
           }
         }
       })
       cyl(dx,Y+1.174,dz,.423,.423,.02,bronze,24)
       // A polar style rises at latitude 40.78 degrees above the dial.
       group(dx,Y+1.207,dz,29*CityGeo.radians,()=>{
         skin(M.sign,q=>{
           const p=t=>[.407*sin(t),0,-.407*cos(t),(425+81*sin(t))/512,(95+81*cos(t))/512]
           for(let j=0;j<20;j++)q([0,0,0,425/512,95/512],p(j*tau/20),p((j+1)*tau/20),null)
         })
         skin(M.pigment,q=>{
           const A=[-.014,.008,.092],B=[-.014,.008,-.224],D=[-.014,.281,-.224]
           const E=[.014,.008,.092],F=[.014,.008,-.224],H=[.014,.281,-.224]
           q(A,B,D,null,0x495747);q(E,F,H,null,0x596452)
           q(A,D,H,E,0xb9a675);q(D,H,F,B,0x847953)
         })
         box(0,.009,-.064,.068,.016,.348,bronze)
         for(let t of [-.211,.08])cyl(0,.016,t,.017,.017,.016,cap,8)
       })
       for(let [x,z,a] of [[-88,1.3,-.22],[-76,16.73,2.82],[-121,1.17,.05],[-125,18,3.12],[-93,-31,-2.07]]){
         group(x,grade(x,z)-.11,z,a,()=>{
           for(let j of [-1,1]){
             box(.79*j,.18,0,.136,.595,.463,oak)
             box(.79*j,.462,-.184,.092,1.11,.09,oak,0,-.137)
           }
           for(let i=0;i<4;i++)box(0,.43,.127*(i-1.5),2.125,.066,.114,0x997553)
           for(let i=0;i<3;i++)box(0,.686+.113*i,-.28-.012*i,2.125,.087,.058,0x8d6849)
         })
       }
     }
     k.phases(planting,dock)
   }
   function planting(){
     const rand=k.rng(299411),oak=0x69503a
     // Twin rustic rails follow the slope. Each drift uses its own
     // seeded flower palette and bends along the trail tangent.
     const plot=[...beds,paths[0],paths[5]],tufts=[]
     for(const [i,p] of plot.entries())k.phases(function plantBed(){
       const tile=i<2?.98:i<4?2.32:1.57
       for(let j=1;j<p.length;j++){
         const [x,z]=p[j-1],[u,v]=p[j],d=hypot(u-x,v-z),n=ceil(d/2.75)
         const A=(u-x)/d,B=(v-z)/d
         for(const s of [-1,1]){
           const pt=(t,b)=>[x+t*A-b*B*s,z+t*B+b*A*s]
           if(near&&((i===4&&s===1)||(i===0&&s===-1)||(i===1&&s===1))){
             // Both adjoining rails land on the same bisected corner.
             const corner=t=>{
               const a=p[max(0,t-1)],b=p[min(p.length-1,t+1)]
               const u=b[0]-a[0],v=b[1]-a[1],m=s*(tile-.116)/hypot(u,v)
               return [p[t][0]-v*m,p[t][1]+u*m]
             }
             const [L,T]=corner(j-1),[R,V]=corner(j)
             const foot=(t,y)=>{
               const x=L+(R-L)*t/d,z=T+(V-T)*t/d
               return [x,grade(x,z)+y,z]
             }
             if(j===p.length-1)beam(foot(d,-.26),foot(d,.704),.091,oak)
             for(let m=0;m<n;m++){
               const e=m*d/n,f=e+d/n
               beam(foot(e,-.26),foot(e,.704),.091,oak)
               for(const y of [.252,.618])beam(foot(e,y),foot(f,y+.02),.064,0x927050)
               if(fine)beam(foot(e,m%2?.28:.594),foot(f,m%2?.594:.28),.042,oak)
             }
           }
           const flower=floor(rand()*5)
           for(let m=0;m<ceil(d*3.8);m++){
             const [a,b]=pt(rand()*d,tile+rand()*1.61)
             if(x> -65||paths.some(p=>p.some((a0,i)=>i&&segment(a,b,p[i-1],a0)<1.55)))continue
             if((a-bx)**2+(b-bz)**2<17.123||(a+116)**2+(b-8.62)**2<1.03)continue
             if(beds.slice(0,3).some((p,k)=>p.some((a0,i)=>i&&segment(a,b,p[i-1],a0)<(k===2?3.88:.88))))continue
             tufts.push([a,b,grade(a,b)-.194,.57+rand()*.65,rand()<.61?flower:5,rand()*tau])
           }
         }
       }
     })
     for(let s=0;s<3;s++)k.phases(function flowerDrifts(){
     skin(M.bloom,q=>{
       for(let j=s*(near?1:9);j<tufts.length;j+=near?3:27){
         const [x,z,y,h,n,a]=tufts[j],w=h*(near?.44:.77)
         const c=[0xffffeb,0xe7f2d6,0xc4bcba,0xd7ddcc][j%4]
         for(let i=0;i<(fine?3:2);i++){
           const t=a+i*(fine?.998:1.51),u=cos(t)*w,v=sin(t)*w
           const P=(s,r)=>[x+u*s+r*.06,y+r*h,z+v*s+r*.07,(n+(s>0?.994:.006))/6,r]
           q(P(-1,0),P(1,0),P(1,1),P(-1,1),c)
         }
       }
     })
     })
     if(fine)for(let s=0;s<3;s++)k.phases(function hostas(){
       skin(M.pigment,q=>{
       for(let j=2+4*s;j<tufts.length;j+=12){
         const [x,z,y,h,n,a]=tufts[j]
         for(let i=0;i<8;i++){
           const t=a+i*2.399,l=.13+.29*rand(),u=l*cos(t),v=l*sin(t),H=h*(.2+.23*rand())
           const A=[x,y,z],B=[x+u*.5-v*.16,y+H,z+v*.5+u*.16],D=[x+u*.5+v*.16,y+H,z+v*.5-u*.16],C=[x+u,y+H*.49,z+v]
           q(A,B,C,D,i%2?0x55753b:0x698547)
         }
       }
     })
     })
   }
   // Sample one strip of the plank atlas from joint to joint. The grain
   // follows each member, including the sloping rails and vertical posts.
   function timber(q,a,b,w,h,row,col,chamfer=0){
     const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
     const span=hypot(x,z),len=hypot(span,y)
     const u=span?-z/span:1,v=span?x/span:0,d=chamfer
     function p(t,j,l,r){
       const dx=a[0]+x*t+u*j-v*y*l/len
       const dz=a[2]+z*t+v*j+u*y*l/len
       return [dx,a[1]+y*t+span*l/len,dz,.006+t*.988,1-(row+.06+r*.88)/8]
     }
     w*=.5;h*=.5
     const ring=d?[[-w,-h],[-w,h-d],[-w+d,h],[w-d,h],[w,h-d],[w,-h]]:[[-w,-h],[-w,h],[w,h],[w,-h]]
     for(let i=0;i<ring.length;i++){
       const [j,l]=ring[i],[m,n]=ring[(i+1)%ring.length]
       q(p(0,j,l,0),p(0,m,n,1),p(1,m,n,1),p(1,j,l,0),l===h&&n===h?col:0xddd6c9)
     }
     for(const t of [0,1]){
       q(p(t,-w,-h,0),p(t,w,-h,0),p(t,w,h-d,1),p(t,-w,h-d,1),col)
       if(d)q(p(t,-w,h-d,1),p(t,w,h-d,1),p(t,w-d,h,.95),p(t,-w+d,h,.95),col)
     }
   }
   const outline=[[-15.06,-82.15,-15.06,-69.59],[-12.99,-82.15,-12.99,-69.59],[-15.06,-69.59,-16.49,-69.59],[-12.99,-69.59,-11.59,-69.59],[-16.49,-69.59,-16.49,-64.92],[-11.59,-69.59,-11.59,-64.92],[-16.49,-64.92,-11.59,-64.92]]
   function dock(){
     for(const [start,end,x,w] of [[-82.3,-69.72,-14.025,2.29],[-69.72,-64.77,-14.04,5.2]]){
       const n=near?ceil((end-start)/.154):2,d=(end-start)/n
       for(let base=0;base<n;base+=28)k.phases(function planks(){
         const rand=k.rng(1471+base)
         skin(M.board,q=>{
           for(let i=base;i<min(n,base+28);i++){
             const z=start+d*(i+.5),y=bridge(z)-.084
             if(!near){box(x,y,z,w,.168,d-.003,0x897560,0,start< -70?-.012:0);continue}
             const row=floor(4*rand()),tint=[0xf8f8f8,0xf1ece3,0xe6e6e6,0xf0f2ef][floor(rand()*4)]
             timber(q,[x-w/2,y,z],[x+w/2,y,z],d-.004,.168,row,tint)
           }
           if(base||!near)return
           for(const sign of [-1,1]){
             const j=x+(w*.5-.119)*sign
             timber(q,[j,bridge(start)-.227,start],[j,bridge(end)-.227,end],.156,.18,5,0xb2a691)
           }
         })
       })
     }
     k.phases(railings)
     if(near)k.phases(wetlands,driftwood,lilies)
   }
   function railings(){
     const posts=new Set(),rr=k.rng(235176)
     const bolt=fine?new T.CircleGeometry(.023,6):null
     const face=new T.Matrix4()
     skin(M.board,q=>{
       for(const [x,z,u,v] of outline){
         const n=ceil(hypot(x-u,z-v)/1.84)
         for(let i=0;i<=n;i++){
           const a=x+(u-x)*i/n,b=z+(v-z)*i/n
           const id=Math.round(a*1000)+'/'+Math.round(b*1000)
           if(posts.has(id))continue
           posts.add(id)
           const Y=bridge(b)
           if(near){
             timber(q,[a,Y-.564,b],[a,Y+1.041,b],.159,.159,4+floor(4*rr()),0xb9aca0)
             box(a,Y+1.049,b,.149,.017,.149,0x86725e)
             // Recessed heads on the aisle side, with a smaller bright rim.
             const dx=x===u?Math.sign(-14.025-a):0,dz=dx?0:Math.sign(-67-b)
             if(fine)for(const h of [.408,.952]){
               const t=Y+h
               // Flush six-sided carriage head. Its shank sits in timber.
               face.makeRotationY(atan2(dx,dz)).setPosition(a+dx*.083,t,b+dz*.083)
               k.add(bolt,0x584b3f,face)
             }
           }else box(a,Y+.17,b,.157,1.77,.157,0x614e3a)
         }
         for(const y of [.404,.954]){
           const a=[x,bridge(z)+y,z],b=[u,bridge(v)+y,v]
           if(near)timber(q,a,b,y<.5?.118:.147,y<.5?.114:.119,4+floor(4*rr()),0xfff8ed,.009)
           else beam(a,b,.126,0x897560)
         }
         if(near)for(const y of [.193,.572,.692,.812])beam([x,bridge(z)+y,z],[u,bridge(v)+y,v],.013,0x494842)
       }
     })
   }
   function lilies(){
     const rr=k.rng(6645)
     skin(M.pigment,q=>{
       for(let j=0;j<57;j++){
         const x=-10.88+rr()*3.08,z=-66.41+rr()*3.69,r=.054+rr()*.106
         const y=30.222+rr()*.014,az=rr()*tau
         const p=(t,rise=0)=>[x+r*cos(t),y+rise+.011*sin(t*2),z+r*sin(t)]
         const col=[0x628040,0x81984d,0x54803d,0x719355,0x5b7941][j%5]
         for(let i=0;i<10;i++){
           const a=az+.57*i
           q([x,y-.009,z],p(a),p(a+.57),null,i===3||i===6?0x778f41:col)
         }
         if(j%9||!fine)continue
         for(let i=0;i<9;i++){
           const a=tau*i/9,d=[x,y+.01,z]
           q(d,[x+.03*cos(a-.55),y+.02,z+.03*sin(a-.55)],
             [x+.056*cos(a),y+.034+.012*rr(),z+.056*sin(a)],
             [x+.03*cos(a+.55),y+.02,z+.03*sin(a+.55)],i%2?0xe6ddb5:0xfff9dc)
         }
         q([x-.012,y+.033,z-.009],[x+.018,y+.042,z-.011],[x,y+.039,z+.013],null,0xf8bf43)
       }
     })
   }
   // The survey puts the water several metres in front of the western
   // rail. Put the basking log in that channel, with its low end awash.
   function driftwood(){
     const at=t=>[-18.02+2.788*t,30.158+.117*t+.012*sin(9*t),-62.23-.624*t+.157*sin(t*PI)+.016*sin(t*11)]
     const r=t=>.137-.034*t+.011*sin(23*t)+.007*cos(36*t)
     skin(M.board,q=>{
       const bark=[0x725f49,0x9e825e,0xba9f77,0xab8e69,0x876d4e,0x604c39]
       const ring=(t,j,v)=>{
         j%=15
         const [x,y,z]=at(t),a=tau*j/15+.131*sin(11*t),d=r(t)*(1+.121*sin(j*13.6+t*8))
         const u=t===1?.028*cos(12*j):t===0?.022*sin(7*j):0
         return [x+d*.213*cos(a)+u,y+d*sin(a),z+d*cos(a),.026+.946*t,v]
       }
       for(let i=0;i<18;i++)for(let j=0;j<15;j++){
         const row=4+j%4,v=1-(row+.11)/8,w=1-(row+.89)/8
         const col=j>8?0x483f31:bark[(j+floor(i*.21))%6]
         q(ring(i/18,j,v),ring((i+1)/18,j,v),ring((i+1)/18,j+1,w),ring(i/18,j+1,w),col)
       }
       for(let j=0;j<15;j++)q([...at(1),.8,.073],ring(1,j,.11),ring(1,j+1,.07),null,0xc6a277)
     })
     skin(M.pigment,q=>{
       for(let i=0;i<26;i++){
         const t=.031+i*.036,[x,y,z]=at(t),a=i*4.2,d=r(t)-.009
         if(t>.388&&t<.53||t>.704&&t<.82)continue
         const Y=y+d*sin(a),Z=z+d*cos(a)
         const col=i%4?0x674d2e:0x989149
         q([x-.027,Y,Z],[x+.016,Y+.014,Z-.021],
           [x+.139,Y+.009,Z-.022],[x+.149,Y-.01,Z-.026],col)
       }
       for(const [t,a,s] of [[.448,2.49,1],[.761,.93,.81]]){
         const [x,y,z]=at(t),co=cos(a),si=sin(a),base=y+r(t)-.014
         const p=(j,h,l)=>[x+s*(j*co+l*si),base+h*s,z+s*(l*co-j*si)]
         const shell=(i,j)=>{
           const a=tau*i/14,w=[.93,1,.89,.48][j],h=[.003,.022,.052,.088][j]
           return p(.108*w*cos(a),h,.149*w*sin(a))
         }
         for(let i=0;i<14;i++){
           const n=i+1
           q(shell(i,0),shell(i,1),shell(n,1),shell(n,0),i%2?0x9f8646:0xb29953)
           q(shell(i,1),shell(i,2),shell(n,2),shell(n,1),i%3?0x434329:0x383324)
           q(shell(i,2),shell(i,3),shell(n,3),shell(n,2),i%2?0x535337:0x5f5c3d)
           q(shell(i,3),shell(n,3),p(0,.098,0),null,i%4?0x686239:0x574f31)
         }
         for(let d of [-1,1])for(let f of [-1,1]){
           const a=p(.058*d,.024,.069*f),b=p(.107*d,.011,.079*f),c=p(.109*d,-.016,.127*f)
           rod(...a,...b,.024,0x49492b,6);rod(...b,...c,.016,0x353d29,5)
           if(fine)rod(...p(.096*d,.027,.074*f),...p(.116*d,-.008,.121*f),.004,0xaa9556,4)
         }
         rod(...p(0,.024,.096),...p(0,.071,.181),.025,0x4a562c,8)
         const head=(j,i)=>{
           const a=i*tau/8,d=[.026,.036,.023,.006][j]
           return p(d*cos(a),.064+.008*j+.87*d*sin(a),.161+j*.026)
         }
         for(let j=0;j<3;j++)for(let i=0;i<8;i++)
           q(head(j,i),head(j,i+1),head(j+1,i+1),head(j+1,i),i>4?0xaca464:0x576338)
         for(const d of [-1,1]){
           rod(...p(.027*d,.076,.161),...p(.035*d,.084,.186),.009,0xaf4326,5)
           rod(...p(.029*d,.089,.192),...p(.032*d,.091,.199),.006,0x232525,5)
           rod(...p(.021*d,.048,.153),...p(.027*d,.063,.204),.004,0xd4bd77,4)
         }
       }
     })
     rod(...at(.856),-15.716,30.443,-62.431,.047,0x553b28,6)
     rod(-15.716,30.432,-62.431,-15.577,30.519,-62.342,.022,0x4c3a2c,5)
     rod(...at(.214),-17.36,30.438,-62.48,.036,0x584329,7)
     rod(-17.36,30.438,-62.48,-17.51,30.496,-62.602,.016,0x765d3d,5)
     rod(...at(.931),-15.267,30.327,-62.43,.026,0x463925,7)
   }
   function tuft(q,r,x,y,z,h,w,cell,color,full=true){
     const a=tau*r(),dx=(r()-.5)*h*.42,dz=(r()-.5)*h*.35
     for(let i=0;i<(full?2:1);i++){
       const u=w*cos(a+i*1.47),v=w*sin(a+i*1.47)
       const U=(cell+.012)/6,V=(cell+.988)/6
       const f=.778+.286*r()
       q([x-.79*u,y,z-.79*v,U,.018],[x+.79*u,y,z+.79*v,V,.018],
         [x+u+dx,y+h*f,z+v+dz+.093*h,V,.99],[x-u+dx,y+h,z-v+dz-.117*h,U,.99],color)
     }
   }
   function wetlands(){
     const r=k.rng(8471)
     skin(M.reeds,q=>{
       // Leave the dry approach, both handrails and the water in front
       // of the platform open. Rushes grow taller on the flanking banks.
       const beds=[[-18.25,-67.94,2.08,2.56],[-16.6,-71.53,1.23,3.27],
         [-16.36,-76.64,1.1,1.81],[-19.63,-64.82,2.02,1.56],
         [-11.73,-71.37,1.06,2.06],[-10.24,-74.95,2,1.53],[-9.66,-68.21,1.72,.96],
         [-6.35,-69.26,2.31,1.33],[-21.61,-63.99,3.14,1.25],
         [-20.58,-67.85,2.87,2.36],[-19.31,-72.51,3.29,1.6],[-8.24,-71.77,2.51,1.46],[-5.82,-72.98,2.57,1.44]]
       for(let i=0;i<(fine?81:43);i++){
         const t=r(),x=-21+3.94*t,z=-63.04-1.16*t-r()*.89
         const h=.186+.319*r()
         tuft(q,r,x,grade(x,z)-.104,z,h,h*.666,i%2,i%3?0xcac97b:0xeddf9e,false)
       }
       for(const [u,v,w,d] of beds)for(let i=0;i<(fine?26:12);i++){
         const a=tau*r(),l=sqrt(r()),x=u+w*cos(a)*l,z=v+d*sin(a)*l
         const side=z< -70?(x< -14.03?-15.42-x:x+12.64):(x< -14.03?-16.88-x:x+11.16)
         if(side<.17)continue
         const h=(.441+.787*r())*(1.02-.392*l)
         tuft(q,r,x,grade(x,z)-.17,z,h,min(side-.03,h*(.38+r()*.334)),i%7===0?2:i%3===0?3:i%2,
           [0xe6d388,0xd3d3ac,0xc9dfa2,0xf7eaca][i%4])
       }
     })
   }
   // Curving Turtle Island and the shallow rush beds on its edge are
   // intentionally low, so the Vista Rock skyline remains legible.
   function island(){
     if(far)return
     const rr=k.rng(973126)
     const edge=[[-20.39,-55.35],[-27.26,-49.09],[-29.15,-48.98],[-31.96,-48.4],[-35.29,-46.59],[-36.95,-43.82],[-38.23,-39.71],[-37.98,-32.77],[-35.81,-28.15],[-32.51,-24.94],[-28.64,-24.59],[-24.08,-26.38],[-20.68,-29.62],[-16.82,-33.51],[-13.57,-38.5],[-12.42,-42.36],[-12.14,-48.17],[-9.84,-51.28],[-8.52,-56.01],[-9.82,-58.25],[-11.8,-58.96],[-16.11,-58.85],[-18.94,-57.01]]
     const inside=(a,b)=>CityGeo.contains(edge,a,b)
     const tones=[0xe8e2b8,0xe0d89e,0xd0ddad,0xdddcb5,0xf8e7b1,0xb1c496]
     // Large, irregular clumps of low rushes follow the waterline.
     // Thin openings keep the island legible below Vista Rock.
     for(let pass=0;pass<(near?4:1);pass++)k.phases(function reedBed(){
       skin(M.reeds,q=>{
         for(let j=0;j<(near?427:398);j++){
           const x=-38.1+30*rr(),z=-59.16+34.8*rr()
           if(!inside(x,z))continue
           const l=.45*sin(.431*x-.15*z)+.38*cos(.521*z+.2*x)+.25*sin(1.31*x+.872*z)
           if(l<-.57&&rr()<.65)continue
           const h=(near?1.05:1.52)*(.413+.69*rr()+.367*l)
           const w=h*(.56+.444*rr())
           const cell=l>.29?(rr()>.679?2:0):l<-.16?(rr()>.33?1:3):rr()>.81?3:1
           tuft(q,rr,x,grade(x,z)-.145,z,h,w,l<-.12&&j%3===1?5:cell,tones[floor(rr()*tones.length)])
         }
       })
     })
     if(near)k.phases(function pondReeds(){
       skin(M.reeds,q=>{
         for(let i=0;i<edge.length;i++){
           const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length]
           for(let j=0;j<(fine?24:15);j++){
             const t=rr(),p=x+(u-x)*t+rr()-.5,d=z+(v-z)*t+rr()-.5
             const y=grade(p,d)-.173,h=.375+rr()*.613
             tuft(q,rr,p,y,d,h,h*(rr()*.31+.33),j%8===0?3:(j+i)%3,tones[floor(rr()*tones.length)],j%2===0)
           }
         }
       })
     })
   }
   function cottage(){
     const x=-165.31,z=16.12,y=grade(x,z)-.072
     const timber=0x623b27,trim=0x89573b,dark=0x422b1d
     group(x,y,z,-.222,()=>{
       // The east and west classroom blocks have perpendicular ridges.
       function wing(cx,cz,w,d,yaw){
         group(cx,0,cz,yaw,()=>{
           const tall=4.65,r=w*.5+.69,h=3.69
           box(0,1.78,0,w,5.72,d,timber)
           box(0,-.06,0,w+.16,1.16,d+.14,stone)
           skin(M.pigment,q=>{
             for(let s of [-1,1])q([-w*.5,tall,d*.5*s],[0,tall+h,d*.5*s],[w*.5,tall,d*.5*s],null,timber)
           })
           const len=hypot(h,r)
           for(let s of [-1,1]){
             box(r*.5*s,tall+h*.5,0,len+.15,.266,d+1.52,slate,0,0,-s*atan2(h,r))
             if(far)continue
             box(s*r,tall,0,.229,.305,d+1.62,dark)
             for(let a of [-1,1])beam([r*s,tall-.033,(d*.5+.788)*a],[0,tall+h+.026,(d*.5+.788)*a],.238,trim)
           }
           if(far)return
           for(let side of [-1,1]){
             for(let j=0;j<2;j++){
               const L=j?d:w,F=(j?w:d)*.5
               // Split the eight faces at the outer transformed frame.
               // Each includes six separate fanlights and the log trim.
               group(j?F*side:0,0,j?0:F*side,(j?PI*.5:0)+(side===1?0:PI),()=>k.phases(function siding(){
                 if(near)skin(M.wood,q=>{
                   for(let n=0;n<18;n++){
                     const y=.617+.222*n,z=n%2?.0855:.0915,l=L*.5+.119
                     const tone=[0xdcc1ad,0xb89f8c,0xe4c5ad,0xcfb19b][n%4]
                     const P=(s,t,u=z)=>{
                       const X=l*s,Y=y+t*.096
                       return [X,Y,u,(n+.5+t*(.434+2.24*(u-z)))/6.624,X+1.32*n+u-z]
                     }
                     const A=P(-1,-1),B=P(1,-1),D=P(-1,1),F=P(1,1)
                     q(A,B,F,D,tone)
                     q(B,A,P(-1,-1,-.066),P(1,-1,-.066),0x89695a)
                     q(D,F,P(1,1,-.066),P(-1,1,-.066),0xe4caac)
                     for(let s of [-1,1]){
                       const x=l*s
                       q([x,y-.096,-.066,-.066,y-.096],[x,y-.096,z,z,y-.096],[x,y+.096,z,z,y+.096],[x,y+.096,-.066,-.066,y+.096],tone)
                     }
                   }
                 })
                 for(let a of [-1,1]){
                   box(a*(L/2-.245),2.641,.089,.291,4.38,.229,dark)
                   if(j||!near)continue
                   beam([a*(L*.5-.55),4.232,.177],[a*(L*.5-.55),5.07,.815],.137,trim)
                 }
                 skin(M.pigment,q=>{
                   for(let n of [-1,1])for(let i of [-1,0,1]){
                     const u=L*.234*n+i*1.208
                     if(!near){box(u,2.24,.122,.95,2.29,.097,0x344044);continue}
                     for(let a of [-1,1])panel(q,u+.534*a,2.24,.213,.114,2.36,dark,.078,-1)
                     for(let n=0;n<6;n++)panel(q,u,1.101+.454*n,.218,.976,.052,trim,.158,1)
                     panel(q,u,2.24,.228,.042,2.33,trim,.163,-1)
                     panel(q,u,1.034,.353,1.118,.13,trim,.04)
                     const p=(t,r,v)=>[u+r*cos(t),3.363+r*sin(t),v]
                     for(let j=0;j<7;j++){
                       const a=j*PI/7,b=(j+1)*PI/7
                       q(p(a,.49,.203),p(b,.49,.203),p(b,.579,.203),p(a,.579,.203),trim)
                       q(p(a,.49,.182),p(b,.49,.182),p(0,0,.182),null,0x37413e)
                     }
                   }
                 })
                 if(near)skin(M.tickets,q=>{
                   for(let n of [-1,1])for(let i of [-1,0,1])pane(q,L*.234*n+i*1.208,2.245,.167,.971,2.314,n===1?i+4:i+1)
                 })
                 if(near)skin(M.glass,q=>{
                   for(let n of [-1,1])for(let i of [-1,0,1])panel(q,L*.234*n+i*1.208,2.233,.181,.968,2.254)
                 })
               }))
             }
           }
         })
       }
       wing(5.37,.32,11.23,14.1,0)
       wing(-5.54,-.14,11.76,10.52,PI*.5)
       for(let t of [-5.76,4.28]){
         box(t,7.754,-.79,1.08,3.1,.954,0x86422d)
         box(t,9.311,-.79,1.33,.27,1.19,0x5f3826)
       }
       if(!far){
         box(10.997,1.57,.302,.34,3.01,1.81,dark)
         box(11.14,1.61,.302,.12,2.562,1.51,trim)
         box(11.03,3.26,.302,1.614,.152,2.574,slate,0,0,-.24)
       }
     })
   }
   k.group(X,0,Z,A,()=>k.phases(cliff,cliffFeet,castle,theater,gardens,island,cottage))
 }
 window.Landmarks||={}
 window.Landmarks.belvedere={label:'Belvedere Castle',bins:[...bins,'1083824'],ignoreBins:[...bins,'1083824'],
   // Split the parties between the lookout, lower court and the little
   // dock. The two visitor floors share a footprint and use absolute Y.
   exteriorGuests:[
     [-50.914,10.822,deck,-1.63,'view'],[-50.916,11.753,deck,-1.2,'coffee'],
     [-47.646,3.026,deck,-3.032,'view'],[-46.698,3.052,deck,2.99,'phone'],
     [-40.778,4.376,deck,1.43,'view'],[-40.747,5.431,deck,1.775,'view'],
     [-37.865,9.904,deck,-2.91,'phone'],[-32.491,12.917,deck,3.11,'view'],
     [-27.68,13.097,roof,-2.81,'view'],[-26.637,13.096,roof,3.048,'view'],
     [-22.987,13.086,roof,2.89,'phone'],[-19.103,13.083,roof,2.95,'view'],
     [-15.694,-66.797,bridge(-66.797),-1.407,'view'],
     [-12.471,-67.841,bridge(-67.841),1.592,'phone']
   ].map(([x,z,y,yaw,role])=>({x,z,y,yaw,role})),
   exteriorGroups:[
     {x:-41.719,z:11.538,y:deck,yaw:.47,size:3},
     {x:-47.927,z:13.173,y:deck,yaw:-.069,size:2}
   ],
   // Preserve the cottage collision while prior manifests are still cached.
   walls:[[[-174.4,8],[-177.1,19.9],[-169.9,21.6],[-170,22.3],[-156.7,25.4],[-153.3,10.8],[-162.7,8.6],[-163.2,10.5],[-165.6,9.9]]],
   lon:-73.96854988459982,lat:40.77936848202818,north:29,w:350,depth:545,h:63,phased:true,phaseMid:true,phaseFar:true,absoluteY:true,walk,block,maskTree,maskFurniture,init,build}
})()
