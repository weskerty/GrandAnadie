// Madison Square Park. Original fixture profiles, in metres in the park frame.
// Curled arms and circle-over-arch frames after the 1939 World's Fair pattern
// https://gardens.si.edu/collections/explore/object/hac_1988.022
// https://www.mas.org/wp-content/uploads/2023/04/madison-square-park-in-fall-featured-sm.jpg
// Paired compactors installed in 2023, replacing the earlier flared baskets.
// https://madisonsquarepark.org/community/news/2024/04/waste-reduction-in-madison-square-park/
;(()=>{
const {sin,cos,PI,hypot,abs,max,min}=Math,cache=new WeakMap()
const benches=[
 [17.398,-121.294,-1.66],
 [21.067,-102.545,-1.284],
 [26.168,-92.452,-1.071],
 [31.34,-85.04,-0.79],
 [19.676,-132.339,-1.821],
 [32.726,-196.615,-2.083],
 [28.269,-185.485,-1.915],
 [25.243,-174.11,-1.646],
 [28.591,-152.31,-1.088],
 [36.925,-139.399,-0.864],
 [70,-134,0.922],
 [76.974,-145.59,1.172],
 [81.563,-159.091,1.307],
 [83.739,-173.068,1.662],
 [79,-187,2.13],
 [68.296,-201.576,2.323],
 [69.816,-129.717,-2.237],
 [81.683,-149.993,-1.876],
 [94.814,-145.403,1.789],
 [88.915,-215.436,2.768],
 [68.499,-206.605,-0.807],
 [78.394,-248.047,-2.434],
 [30.023,-236.338,2.408],
 [18.955,-247.759,2.304],
 [15.186,-217.05,0.404],
 [46.797,-268.204,-3.093],
 [59.337,-267.679,3.016],
 [18.341,-251.281,-0.742],
 [74.971,-248.749,0.776],
 [81.193,-220.272,-0.288],
 [26.384,-220.455,0.244],
 [49.852,-73.135,-0.333],
 [55.843,-71.525,-0.106],
 [84.2,-79.533,0.686],
 [85.267,-123.508,0.497]
]
// The paths here correspond to the s=1 triangles in the city's ground pack.
// Offsets below handle the non-path lamps (gravel terrace, grass and curb).
const lamps=[
 [38,-108,0,0.032],
 [44,-128,0,0],
 [50,-128.35,0,0],
 [66,-129,0,0],
 [59,-101,0,0.032],
 [65,-102,0,0.032],
 [27,-145,0,-0.173],
 [30,-187,0,-0.173],
 [80,-148,0,0],
 [87,-189,0,-0.173],
 [37,-216,0,-0.173],
 [64,-220,0,0],
 [54,-234,0,0],
 [28,-224,0,-0.173],
 [15,-246,0,-0.173],
 [43,-263,0,-0.173],
 [73,-261,0,-0.173],
 [106,-231,0,0],
 [101,-156,0,-0.173],
 [99,-126,0,0],
 [85,-75,0,-0.173],
 [39,-77,0,0],
 [24,-89,0,0],
 [3,-150,0,-0.173],
 [-40,-160,0,0.007]
]
const bins=[
 [40.61,-130.558,2.379],
 [72.367,-120.566,-1.286],
 [34.901,-219.097,-3.022],
 [13.08,-252.345,2.914],
 [79.556,-76.286,0.521],
 [80.241,-184.466,1.969],
 [30.067,-144.346,2.094],
 [95.458,-153.126,-1.302]
]
const seats=[],bounds=[]
for(const [source,w,d] of [[benches,1.22,.338],[lamps,.218,0],[bins,.666,.374]]){
 for(const [x,z,a] of source)bounds.push([x,z,cos(a),sin(a),w,d])
}
// Input in the original park frame after the landmark offset is applied.
function block(x,z,margin=.16){
 if(x< -42||x>111||z< -272||z> -67)return false
 for(let i=0;i<bounds.length;i++){
   let b=bounds[i],u=x-b[0],v=z-b[1]
   if(abs(u)>1.62+margin||abs(v)>1.62+margin)continue
   if(!b[5]){if(u*u+v*v<(b[4]+margin)**2)return true;continue}
   let X=max(0,abs(u*b[2]-v*b[3])-b[4]),Z=max(0,abs(u*b[3]+v*b[2])-b[5])
   if(X*X+Z*Z<=margin*margin)return true
 }
 return false
}
function init(k,b){
 const {origin}=window.Landmarks.madisonSquare.park,H=k.height?.(b.x,b.z)??0
 seats.length=0
 for(const [x,z,a] of benches){
   let y=(k.height?.(...origin(x,z))??H)-H+.454
   for(let u of [-.683,0,.683])seats.push([x+cos(a)*u+.024*sin(a),z-sin(a)*u+.024*cos(a),a,y])
 }
}

// One atlas per renderer. There is no pixel readback. Each board is cut from
// a different strip, with exposed ends, knots, sun bleaching and a pair of
// grime bands where the fasteners and castings sit.
function finish(k){
 const {T}=k,r=k.rng(32093)
 const map=k.tex(1024,512,c=>{
   c.fillStyle='#ffffff';c.fillRect(0,0,1024,512)
   for(let i=0;i<10;i++){
     let y=32*i
     c.save();c.beginPath();c.rect(0,y,1024,32);c.clip()
     c.fillStyle=['#b08c68','#ae8761','#ad8769','#b09470','#c29b76','#9b7352','#a88061','#b58a61','#aa825c','#b88d68'][i]
     c.fillRect(0,y,1024,32)
     for(let j=0;j<215;j++){
       let x=r()*1160-160,h=y+r()*33,w=12+r()**2*496
       c.strokeStyle=j%3?'rgba(59,28,12,.22)':'rgba(255,238,205,.35)'
       c.lineWidth=.25+r()**4*1.35;c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+w*.2,h+r()*4-2,x+w*.76,h+r()*3-1.5,x+w,h+r()*3-1.5);c.stroke()
     }
     for(let j=0;j<3;j++){
       c.save();c.translate(r()*1024,y+r()*32);c.scale(3+r(),.82)
       for(let a=1;a<10;a+=1.6){c.beginPath();c.arc(0,0,a,0,2*PI);c.strokeStyle='rgba(55,31,17,'+(.43/a)+')';c.stroke()}
       c.restore()
     }
     for(let j=0;j<2;j++){
       let x=90+844*j,g=c.createLinearGradient(x-27,0,x+27,0)
       g.addColorStop(0,'#260f0000');g.addColorStop(.5,'#311c0e4f');g.addColorStop(1,'#28150000')
       c.fillStyle=g;c.fillRect(x-36,y,72,32)
     }
     for(let j=0;j<28;j++){
       c.fillStyle='rgba(246,227,194,.37)';c.fillRect(r()*1024,y+2+r()*28,r()*29,.9)
     }
     c.restore()
   }
   // Recessed hopper decals and the front access panels.
   for(let i=0;i<2;i++){
     c.save();c.translate(216*i,328)
     c.fillStyle=i?'#246399':'#272f2f';c.fillRect(0,0,208,178)
     c.fillStyle='#f0efe2';c.textAlign='center';c.font='bold 34px Arial'
     c.fillText(i?'RECYCLE':'TRASH',104,38)
     c.fillRect(16,49,176,1.5)
     c.lineWidth=3;c.strokeStyle='#f7f4da';c.lineJoin='round'
     if(i){
       c.strokeRect(38,83,27,28);c.strokeRect(40,78,23,5)
       c.beginPath();c.moveTo(88,110);c.lineTo(88,84);c.lineTo(93,75);c.lineTo(93,67);c.lineTo(105,67);c.lineTo(105,75);c.lineTo(110,84);c.lineTo(110,110);c.closePath();c.stroke()
       c.strokeRect(130,76,35,35);c.strokeRect(139,84,17,9);c.fillRect(139,100,17,2)
     }else{
       c.beginPath();c.moveTo(84,74);c.lineTo(122,74);c.lineTo(117,111);c.lineTo(89,111);c.closePath();c.stroke()
       c.fillRect(81,67,44,4);c.fillRect(98,62,10,7)
       for(let j=0;j<3;j++)c.fillRect(95+7*j,80,2,25)
     }
     c.font='bold 12px Arial';c.fillText(i?'CANS   BOTTLES   PAPER':'NON-RECYCLABLES',104,135)
     c.font='11px Arial';c.fillText('MADISON SQUARE PARK',104,165)
     c.restore()
   }
   c.fillStyle='#162032';c.fillRect(436,330,216,170)
   c.fillStyle='#687d88';for(let j=0;j<=6;j++)c.fillRect(437+j*35,330,1.4,170)
   for(let j=0;j<=12;j++)c.fillRect(436,331+j*14,216,1)
   let g=c.createRadialGradient(741,415,1,742,416,98)
   g.addColorStop(0,'#fffce2');g.addColorStop(.46,'#ffe4ac');g.addColorStop(1,'#9c805a')
   c.fillStyle=g;c.fillRect(660,325,160,182)
   // Represent the Conservancy's plaque program without inventing donors.
   // https://madisonsquarepark.org/community/news/2022/04/meet-associate-board-member-minsun-yoo/
   c.fillStyle='#493f2b';c.fillRect(828,325,192,53)
   c.strokeStyle='#b59a61';c.lineWidth=1.6;c.strokeRect(832,329,184,45)
   c.fillStyle='#dfbb73';c.textAlign='center'
   c.font='bold 15px Georgia';c.fillText('MADISON SQUARE',924,350)
   c.font='bold 14px Georgia';c.fillText('P  A  R  K',924,367)
   for(let i of [840,1008]){
     c.beginPath();c.arc(i,352,3.7,0,2*PI);c.fill()
     c.fillStyle='#594d31';c.fillRect(i-2.6,351.2,5.2,1.41);c.fillStyle='#dfbb73'
   }
 })
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.668,metalness:.089})
 mat.name='Madison • oiled oak and park iron'
 return mat
}

function mesh(T){return window.CityBenches.mesh(T)}

const iron=0x343e39,rim=0x505b55,shadow=0x1b211f,steel=0x938e7c,white=0xffffff
function bench(T,fine){
 const {v,join,box,quad,tube,turn,finish}=mesh(T)
 const half=1.203,bolt=.992
 // (y,z,angle) of each 86 x 42 mm board. Water runs off the shallow
 // hollow of the seat, then down the turned front edge. Independent back rake.
 const rows=[
   [.425,-.166,.082],[.427,-.072,-.005],[.433,.022,-.092],[.438,.116,.012],[.427,.21,.223],
   [.499,-.223,1.44],[.592,-.234,1.44],[.685,-.254,1.35],[.777,-.278,1.27],[.866,-.309,1.19]
 ]
 rows.forEach(([Y,Z,a],j)=>{
   const c=cos(a),s=sin(a),p=(x,y,z)=>[x,Y+y*c-z*s,Z+y*s+z*c]
   const section=fine?[[.021,.039],[.021,-.039],[.017,-.043],[-.017,-.043],[-.021,-.039],[-.021,.039],[-.017,.043],[.017,.043]]:[[.021,.043],[.021,-.043],[-.021,-.043],[-.021,.043]]
   let verts=section.length
   for(let i=0;i<verts;i++){
     let [y,z]=section[i],[u,h]=section[(i+1)%verts],t=i===0?1:fine&&i%2?1.24:i===verts/2?.57:.77
     quad(p(-half,y,z),p(half,y,z),p(half,u,h),p(-half,u,h),white,t,[1,j*32+2,1022,28])
   }
   for(const sign of [-1,1]){
     let x=sign*half
     // End grain on the visible plank cross sections.
     const e=section.map(([y,z])=>v(...p(x,y,z),sign,0,0,white,.73,518+z*660,j*32+16-y*513))
     if(sign>0)e.reverse()
     for(let i=1;i<verts-1;i++)join(e[0],e[i],e[i+1],e[0])
     if(!fine)continue
     // Round-headed carriage bolts, including a dull washer edge.
     const b=sign*bolt
     for(let i=0;i<6;i++){
       let t=i*PI/3,r=sin(t),u=cos(t)
       let h=v(...p(b+.0128*u,.0219,.0128*r),0,c,s,0x65533b,.68)
       v(...p(b+.0075*u,.0265,.0075*r),0,c,s,steel,.99+u*.3)
       let k=i===5?h-10:h+2
       join(h,h+1,k+1,k)
       if(i===5)join(h-9,h-3,h-5,h-7),join(h-9,h+1,h-1,h-3)
     }
   }
 })
 for(let side of [-1,1]){
   let x=side*1.228,n=fine?22:12
   let loop=[],arch=[]
   for(let i=0;i<=n;i++){
     const t=i*2*PI/n
     loop.push([.457+cos(t)*.241,-.009+sin(t)*.254,1+.42*max(0,cos(t))**2])
     if(!(i%2))arch.push([.021+.217*sin(t/2),-.006+.275*cos(t/2),1.19-.37*sin(t/2)])
   }
   tube(x,loop,.028,.02,iron,fine?8:4)
   tube(x,arch,.024,.021,iron,fine?6:4)
   for(let q of [-1,1]){
     let z=q*.275-.006
     box(x,.008,z,.077,.029,.098,shadow)
     if(fine){
       box(x,.029,z,.065,.017,.076,rim)
       for(let u of [-1,1])turn(x,z+u*.037,[[.009,.021],[.009,.027],[.001,.03]],5,steel)
     }
   }
   let rail=[[.386,.238],[.396,.111],[.388,-.077],[.386,-.207],[.404,-.243],[.518,-.257],[.643,-.276],[.755,-.302],[.88,-.348]]
   if(fine)tube(side*bolt,rail,.024,.021,iron,6)
   tube(x,rail,.021,.021,iron,fine?6:4)
   if(fine)for(let [y,z] of [[.384,.202],[.385,-.19],[.647,-.274]])box(side*1.11,y,z,.242,.032,.03,iron)
 }
 return finish()
}

function lamp(T,fine){
 const {quad,tube,turn,finish}=mesh(T),N=fine?14:7
 // Bell plinth, beaded rings around the fluted foot, tapering standard.
 turn(0,0,fine?[[.207,-.054,.38],[.207,.031,.53],[.198,.05],[.172,.055],[.173,.076,1.35],
    [.193,.088],[.191,.122],[.16,.142],[.144,.173],[.127,.267],[.117,.644],
    [.153,.659,1.27],[.154,.682],[.124,.69,.43],[.142,.72],[.14,.754],[.12,.778],[.091,.828],
    [.081,.88],[.091,.894,1.4],[.091,.924],[.075,.932],[.057,3.247],[.078,3.258],
    [.081,3.297,1.26],[.064,3.303],[.123,3.419],[.151,3.457],[.141,3.47,.58],[.156,3.49],
    [.209,3.515],[.211,3.55,1.5],[.185,3.566],[.01,3.569]]:[[.205,-.054],[.202,.12],[.136,.19],[.126,.66],[.151,.73],[.081,.858],[.058,3.26],[.123,3.42],[.204,3.51],[.185,3.568]],N,iron)
 if(fine){
   for(let i=0;i<N;i++){
     let a=(i+.5)*PI*2/N,x=sin(a),z=cos(a)
     let f=(w,y,t)=>[x*w+z*t,y,z*w-x*t]
     for(let s of [-1,1]){
       let q=[f(.13,.202,-.012*s),f(.148,.202,0),f(.124,.641,0),f(.11,.641,-.012*s)]
       if(s<0)q.reverse()
       quad(...q,iron,s===1?1.43:.77)
     }
   }
   for(let i=0;i<4;i++){
     let a=i*PI*.5+PI*.25
     turn(.184*sin(a),.184*cos(a),[[.012,.054],[.012,.065],[.003,.068]],6,steel)
   }
 }
 // Six glass panes. The warm gradient reads as a diffuser in daytime.
 function at(a,r,y){return [sin(a)*r,y,cos(a)*r]}
 for(let i=0;i<6;i++){
   const a=i*PI/3,b=a+PI/3
   quad(at(a,.174,3.565),at(b,.174,3.565),at(b,.309,4.076),at(a,.309,4.076),white,i%2?1.11:1.43,[663,330,154,171])
   for(let s of [-1,1]){
     let p=[at(a-s*.075,.168,3.562),at(a,.196,3.562),at(a,.33,4.077),at(a-s*.046,.304,4.077)]
     if(s<0)p.reverse()
     quad(...p,iron)
   }
 }
 turn(0,0,fine?[[.018,4.073],[.322,4.072],[.339,4.086,1.4],[.339,4.107],[.296,4.114,.62],[.3,4.147],[.34,4.15],[.337,4.17,1.38],[.259,4.198],[.133,4.284],[.079,4.299]]:[[.317,4.071],[.337,4.157],[.095,4.286],[.069,4.373],[.006,4.526]],6,iron)
 if(fine)turn(0,0,[[.09,4.273],[.106,4.304,1.3],[.083,4.338],[.038,4.349],[.038,4.38],[.062,4.414],[.048,4.463],[.006,4.526]],8,iron)
 return finish()
}
function station(T,fine){
 const {box,turn,finish}=mesh(T)
 for(let i=0;i<2;i++){
   let x=i*.66-.33,panel=i?0x336c88:0x424b46
   if(!fine){box(x,.622,0,.643,1.265,.611,0x3e4644);box(x,.511,.313,.53,.455,.025,white,[i*216+1,329,206,176]);box(x,.92,.314,.47,.182,.028,shadow);continue}
   box(x,.025,0,.598,.078,.554,shadow)
   box(x,.645,0,.643,1.188,.611,0x404745)
   box(x,.41,.316,.563,.68,.032,shadow)
   box(x,.44,.336,.535,.591,.023,panel)
   box(x,.478,.353,.489,.414,.014,white,[i*216+1,329,206,176])
   box(x,.903,.31,.53,.221,.032,shadow)
   box(x,.92,.331,.459,.156,.018,0x1d2421)
   box(x,.811,.35,.506,.049,.046,rim)
   box(x,1.086,.319,.53,.105,.044,panel)
   box(x,1.087,.344,.322,.083,.012,white,[i*216+2,330,204,43])
   box(x,1.24,0,.63,.053,.597,rim)
   box(x,1.273,0,.548,.023,.525,white,undefined,[437,332,211,164])
   box(x,.071,.365,.21,.038,.186,0x666b62)
   if(fine){
     for(let s of [-1,1]){
       box(x+s*.296,.642,.304,.038,1.145,.054,rim)
       box(x+s*.164,.938,.37,.031,.036,.084,steel)
       box(x+s*.181,.933,.406,.022,.046,.034,shadow)
       for(let y of [.211,.713])box(x+s*.274,y,.339,.024,.073,.02,steel)
     }
     box(x,.943,.409,.353,.026,.032,steel)
     box(x+.196,.188,.354,.028,.038,.021,steel)
     for(let j=0;j<4;j++)box(x,.093,.4-j*.024,.202,.009,.009,iron)
     for(let j=0;j<3;j++)box(x-.212+.024*j,1.081,.345,.014,.014,.016,[0x557857,0x916950,0xce9e53][j])
   }
 }
 return finish()
}

function fixtures({k,T,drop,fine,origin}){
 function furniture(){
   // Only near detail calls this function. The weak cache keeps the atlas
   // and reusable prototypes, never a scene or a previous instance set.
   const key=k.shared||k,group=k.parent
   let model=cache.get(key)
   if(!model){model={mat:finish(k)};cache.set(key,model)}
   const pose=new T.Matrix4(),frame=k.frame(),sets=[],dynamic=fine&&k.animate&&k.eye
   function populate(name,make,list){
     const poses=list.map(([x,z,a,h=0])=>{
       const [X,Z]=origin(x,z),y=h+drop(x,z)
       return {X,Z,Y:y+frame.elements[13],matrix:pose.makeRotationY(a).setPosition(x,y,z).clone(),close:false}
     })
     function batch(full){
       const id=name+(full?'':' lite')
       const g=model[id]??=make(T,full)
       const mesh=new T.InstancedMesh(g,model.mat,list.length)
       mesh.name='MSP • '+id
       mesh.matrixAutoUpdate=false;mesh.matrix.copy(frame)
       mesh.castShadow=mesh.receiveShadow=true
       poses.forEach((p,i)=>mesh.setMatrixAt(i,p.matrix))
       mesh.computeBoundingSphere()
       // The city's landmark eviction disposes geometry. Also retire the
       // instance matrix's GPU storage, which Three tracks independently.
       const clear=()=>{g.removeEventListener('dispose',clear);mesh.dispose()}
       g.addEventListener('dispose',clear);group.add(mesh)
       return mesh
     }
     if(dynamic)sets.push({poses,near:batch(true),far:batch(false)})
     else batch(fine)
   }
   populate('park benches',bench,benches)
   populate('lanterns',lamp,lamps)
   populate('waste stations',station,bins)
   // Small bronze plates recessed into selected upper back boards.
   if(fine){
     if(!model.plate){
       let g=mesh(T)
       g.box(0,0,0,.241,.064,.005,white,[829,326,190,51])
       model.plate=g.finish()
     }
     const tilt=new T.Matrix4().makeRotationX(1.27-PI/2)
     tilt.setPosition(0,.777+.023*cos(1.27),-.278+.023*sin(1.27))
     for(let i of [2,6,7,10,14,20,23,25,29,32]){
       let [x,z,a]=benches[i]
       k.add(model.plate,model.mat,pose.makeRotationY(a).setPosition(x,drop(x,z),z).multiply(tilt))
     }
   }
   if(!dynamic)return
   // The park spans several blocks. Switch the complete fixture, never
   // overlap the two models. Repack only if a distance band changes.
   let X=Infinity,Y=Infinity,Z=Infinity
   function update(){
     if(!group.visible)return
     const {x,y,z}=k.eye
     if((x-X)**2+(z-Z)**2+(y-Y)**2<.64)return
     const first=X===Infinity
     X=x;Y=y;Z=z
     for(let {poses,near,far} of sets){
       let dirty=first
       for(let p of poses){
         let close=(x-p.X)**2+(z-p.Z)**2+(y-p.Y)**2<(p.close?22:19)**2
         if(close!==p.close){dirty=true;p.close=close}
       }
       if(!dirty)continue
       near.count=far.count=0
       for(let p of poses){
         const mesh=p.close?near:far
         mesh.setMatrixAt(mesh.count++,p.matrix)
       }
       near.instanceMatrix.needsUpdate=far.instanceMatrix.needsUpdate=true
     }
   }
   const g=sets[0].near.geometry
   const remove=()=>{
     g.removeEventListener('dispose',remove)
     const index=k.animations?.indexOf(update)??-1
     if(index>=0)k.animations.splice(index,1)
   }
   g.addEventListener('dispose',remove)
   k.animate(update);update()
 }
 return {furniture}
}

window.MadisonFixtures=Object.assign(fixtures,{init,block,seats,benches,lamps,bins})
})()
