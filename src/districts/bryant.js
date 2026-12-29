// Summer in Bryant Park. Invoked inside the library's local frame.
// +X runs north toward 42nd Street. +Z runs east toward Fifth Avenue.
;(()=>{
const {cos,sin,PI,sqrt,abs}=Math,TAU=PI*2,S=[-1,1]
const iron=0x183b31,fern=0x2c5843,black=0x171e1d,linen=0xe7dac0,
 ivory=0xf9efd8,plum=0x783239,teal=0x125150,
 oak=0x925b39,bark=0x4a3025,slate=0x74767a,sand=0xbead92
const chairs=[],picnic=[],flowers=[],obstacles=[],games=[],borders=[],ivies=[]
// Leave groups in conversational pairs around the edges, with blankets
// facing the stage in the middle. The two crossing paths, east-west
// centre lane, north alleys and all the fountain routes stay open.
const fields=[
 [-6.33,-138.22,.281],[7.45,-127.39,-.313],[-18.15,-111.42,.526],
 [21.13,-141.61,.253],[5.71,-97.7,-.199],[-23.37,-128.88,.137],
 [-5.99,-117.11,-.435],[6.88,-142.67,-.033],[4.56,-114.81,.713],
 [-5.28,-99.16,.541],[-17.52,-149.88,-.843],[10.6,-107.34,-.222],
 [-20.47,-97.09,1.14],[-6,-123.07,.332],[5.72,-134.51,-.474],
 [22.17,-124.64,-1.264],[-15.07,-91.13,.512],[22.48,-106.67,-.991],
 [-19.1,-135.81,.624],[-5.08,-156.95,.193],[17.86,-91.57,-.339],
 [4.02,-90.43,-.264],[-18.91,-119.41,.22],[22.64,-153.27,-.941],
 [11.64,-153.65,.511],[-19.26,-142.98,-1.004],[4.82,-104.81,-.118],
 // Loose rows beside the broad, unoccupied north and middle crossings.
 [-4.83,-144.92,-.69],[7.27,-139.57,.516],[-18.17,-154.03,.219],
 [3.43,-154.09,.547],[-15.58,-141.54,1.533],[4.65,-121.08,-.611],
 [-6.715,-131.58,.578],[3.817,-111.14,.014],[-3.452,-92.293,.194],
 [-29.4,-153.671,-.577],[21.958,-132.83,-.361],[26.72,-103.522,-.727]
]
const lawnTables=[
 [-24.11,-151.22,-.32],[-21.83,-153.9,.371],[-27.34,-123.24,.736],
 [-26.55,-111.36,.44],[-27.91,-93.84,1.75],[-24.46,-89.71,-.39],
 [24.96,-135.87,.411],[26.18,-130.27,-1.17],[28.71,-136.15,1.03],
 [27.81,-90.14,-.31],[26.19,-93.31,.164],[22.16,-149.94,-1.3],
 [24.41,-114.68,-.601],[28.52,-110.41,.727],[27.08,-155.49,.463]
]
const lounge=[
 [-26.1,-144.84,1.874],[-25.21,-145.47,1.421],[-24.41,-140.71,-.443],
 [-25.56,-141.26,1.06],[-24.79,-91.87,2.56],[-16.22,-117.3,.549],
 [25.47,-141.83,-.512],[24.91,-142.76,-.185],[20.35,-119.11,-.45],
 [26.61,-119.73,-1.04],[27.36,-120.43,-.833],[25.91,-123.71,-1.877],
 [-17.41,-126.71,.718],[-16.23,-126.38,-.832],[20.7,-115.02,.411],
 [17.96,-148.6,.114],[-17.61,-159.62,.248],[-18.45,-159.81,.406],
 [-23.29,-116.08,1.58],[-23.26,-115.01,1.198],[-23.01,-110.62,.344],
 [-7.52,-86.74,-.258],[7.18,-86.88,.312],[-29.63,-138.13,-1.057],
 [25.92,-161.23,-.71],[25.02,-161.49,-.171],[17.74,-133.9,-1.229],
 [3.598,-145.811,.649],[4.555,-146.26,-.329],[5.806,-145.743,-.822],
 [-4.354,-148.789,1.181],[-5.313,-148.378,.429],[8.811,-150.814,-.391],
 [9.603,-150.313,-.269],[10.615,-149.77,-.977],[-7.294,-142.784,1.453],
 [-7.482,-141.861,2.197],[2.786,-141.52,.753],[3.661,-140.77,-.568],
 [-3.136,-135.165,-.116],[-4.175,-135.056,.503],[-5.311,-136.21,.861],
 [9.728,-132.693,-1.048],[10.531,-131.93,-.375],[-14.472,-146.01,.818],
 [-13.671,-146.436,-.364],[18.73,-137.14,1.215],[20.022,-137.196,-.211],
 [3.388,-126.713,-.534],[2.88,-127.763,.116],[4.052,-129.118,-.695],
 [-5.688,-111.619,-.41],[-7.173,-110.55,.353],[10.733,-116.551,-.194],
 [11.697,-116.376,-.316],[-23.647,-157.348,.742],[-22.796,-157.515,.44],
 [14.128,-99.781,.516],[15.442,-101.621,-.244],[14.284,-102.011,.63],
 [26.34,-150.71,-.82],[27.12,-150.224,-1.567],[27.61,-149.36,-2.113]
]
const belongings=[
 [3,-1,0],[7,-1,2],[17,-1,3],[24,1,1],[27,-1,2],[29,1,3],[31,-1,0],[36,-1,1],
 [38,1,3],[39,1,2],[42,-1,0],[44,-1,3],[46,-1,1],[49,-1,3],[51,1,0],[57,-1,2],[60,-1,1]
].map(([j,s,kind])=>{
  const [x,z,t]=lounge[j]
  return [x+s*.496*cos(t)-.03*sin(t),z-s*.496*sin(t)-.03*cos(t),t+j*.316,kind]
})
const visitors=[
 [-7.251,-127.498,.91,2],[8.91,-136.26,1.193,3],[-16.243,-137.485,-.279,2],
 [22.713,-110.618,-.5,2],[7.847,-102.316,1.178,2],[-6.701,-162.081,-.463,3],
 [-23.41,-101.044,-.442,2]
].map(([x,z,yaw,size])=>({x,z,y:.063,yaw,size}))
const mark=(x,z,w,d)=>obstacles.push([x,z,w*.5+.17,d*.5+.17])
// Sixth Avenue. Keep a generous central throat for the two approaches
// around the pool. The 3.2 m break in each side lines up with the tree bays.
const avenue=-207.18,corners=[[8.957,29.861],[33.147,45.098]],pier=8.313,lantern=-202.22
const rails=[]
for(const s of S){
 for(const [a,b] of corners){
   const u=s*(a+b)*.5
   rails.push([u,avenue,b-a,0])
   mark(u,avenue,b-a+.016,1.204)
 }
 const x=pier*s
 rails.push([x,-204.728,3.626,-PI/2])
 mark(x,-204.728,1.204,3.626)
 mark(x,avenue,1.393,1.387)
 mark(x,lantern,1.224,1.431)
}
for(const s of S){
 for(const x of [7.961,13.6,18.1,22.4]){
   const z=x<8?-191.23+s*.294:-192.4+1.38*Math.sin(x*s)
   chairs.push([s*x,z,x*.37,x<20]);mark(s*x,z,1.83,1.51)
 }
 for(const x of [11.3,17.6,24.1,29.6]){
   const z=-180.6+s*.82
   chairs.push([s*x,z,x*.32,false]);mark(s*x,z,1.92,1.62)
 }
 for(let row=0;row<3;row++)for(let j=0;j<4;j++){
   const x=s*(8.44+j*.684+.044*row),z=-80.41-row*1.122
   picnic.push([x,z,.073*Math.sin(x*13+z)])
 }
 for(let row=0;row<3;row++)mark(s*9.46,-80.41-row*1.122,2.65,.572)
 // Leave a 3.9 m aisle on each of the six existing crosswalk axes.
 // The central lawn runs directly to the seating promenade. Both
 // perennial borders are just behind its café seats, under the planes.
 for(let j=0;j<5;j++){
   const z=-81.15-(j+.5)*15.906,l=15.906-3.9
   // The 40th Street walk bends around the carousel at x=-53.66.
   // On the north, leave the Reading Room umbrella seats and the
   // shelves in fortySecond.js clear up to x=54.97.
   const inset=s<0&&j===3?1.23:s>0&&j>=1&&j<=3?1.53:0
   ivies.push([s*(55.81+inset*.5),z,l,4.516-inset])
   if(s<0&&j===3)continue // carousel
   const w=s>0&&j===2?1.72:2.24 // chess kiosk
   const x=s*(41.69+w*.5)
   borders.push([x,z,w,l,s,j])
   // A second drift of ivy closes the seam between the flower border
   // and the plane roots. The northeast one ends at the chess tables.
   const cutoff=s>0&&j===2?l/2+z+122.052:0
   const edge=41.69+w,span=(s>0&&j===1?45.181:45.874)-edge
   ivies.push([s*(edge+.5*span),z-cutoff*.5,l-cutoff,span,s])
   mark(x,z,w,l)
 }
 for(const z of [-197,-177.8]){
   for(const x of [32.3,41.2])flowers.push([x*s,z,PI/2,6.9])
 }
}
for(const z of [-117.7,-114.4,-110,-106.6]){
 games.push([46.16,z])
 mark(46.16,z,1.12,2.08)
}
for(const [x,z] of lawnTables)mark(x,z,1.838,1.82)
for(const [x,z] of lounge)mark(x,z,.417,.397)
for(const [x,z,t,l] of flowers)mark(x,z,t?l:1.29,t?1.29:l)
mark(44.53,-119.33,.59,1.69)
mark(-51.62,-130.29,1.47,1.46)
mark(0,-69.76,14.84,6.17)
for(const s of S)mark(s*7.95,-71.64,1.08,1.92)
// On 42nd Street the shaded walk between the English ivy and the urns
// has loose groups of movable chairs along both edges. Keep the middle
// clear for the walking route and leave each transverse path open.
// https://bryantpark.org/the-park/horticulture
const verge=[],lanterns=[]
for(const s of S){
 // The lawn lamps stand just behind the kerb, clear of the gravel
 // promenade as well as the six crossing axes.
 for(let j=0;j<8;j++){
   const z=-80.43-j*11.953+(j%4===0?1.94:0)
   lanterns.push([33.38*s,z,.0525])
   mark(33.38*s,z,.406,.406)
 }
 for(let j=0;j<5;j++){
   const z=-81.15-(j+.5)*15.906
   const lampZ=z+(j&1?2.349:-2.417)
   lanterns.push([58.542*s,lampZ,.0665])
   mark(58.542*s,lampZ,.406,.406)
   for(const edge of S){
     const chair=(u,v,a,role='reader')=>{
       const x=s*(u+.127*sin(z+v)),q=z+v
       verge.push([x,q,a,role]);mark(x,q,.453,.438)
     }
     const table=(u,v,a)=>{
       const x=s*u,q=z+v
       verge.push([x,q,PI/2+a,'table']);mark(x,q,1.029,2.06)
     }
     const inner=edge<0
     const u=inner?59.952:63.755
     const a=-s*edge*PI/2
     const flip=(j+(inner?1:0))%2?1:-1
     if(s<0&&!inner&&j%2===1)continue
     if((s>0||j!==3)&&(inner||j%2===0))table(u,.178+flip*3.064,.166*cos(z))
     // Turn the two chairs slightly toward one another, with room to
     // lean and to pass around both the folded seats and the table bases.
     const center=-flip*1.396+.373*cos(.81*z)
     const d=.665+.172*sin(z)
     chair(u,center-d,a+s*edge*.434,'pair')
     chair(u-.061,center+d,a-s*edge*.544,'pair')
     if((inner||j%2===1)&&s>0)chair(u+.069,-flip*4.496,a+sin(z)*.529)
   }
 }
}
// Tulip-shaped receptacles near a few busy entrances. Keep the three
// streams together at the rail. Single bins mark the mouths of the paths.
const tulips=[]
for(const [x,z] of [[64.327,-135.338],[64.305,-103.065],[-64.169,-137.369]]){
 for(let i=0;i<3;i++)tulips.push([x,z+(i-1)*.763,i])
}
for(const [x,z] of [[58.672,-116.06],[58.694,-153.158],[-58.649,-89.65],[-58.675,-150.56]])tulips.push([x,z,0])
for(const [x,z] of tulips)mark(x,z,.599,.599)
// Accessible openings in the 42nd Street promenade. The rows of
// clipped shrubs and the street balustrade break opposite one another.
const rail42=65.162,bed42=62.782
const courts42=[[-42.31,-30.47],[-28.36,-17.758],[-15.648,-8.39],
 [2.872,10.842],[12.956,23.156],[25.266,36.484]]
const pier42=[courts42[2][1]-.48,courts42[3][0]+.48]
const lamps42=[42.3,53.72,64.483]
// Trunks supplied by the NYC street-tree layer, in library coordinates.
// Match the cutouts to the trees without adding a second set of trunks.
const pits42=[
 [66.704,-128.598,0.635],
 [66.895,-123.335,0.508],
 [66.949,-110.958,0.457],
 [67.574,-104.796,0.508],
 [67.926,-99.243,0.406],
 [67.658,-92.266,0.66],
 [67.114,-51.23,0.584],
 [67.067,-59.9,0.483],
 [66.8,-71.109,0.584],
 [66.325,-33.404,0.196],
 [66.548,63.991,0.381],
 [66.394,60.064,0.508]
]
// Share mulch levels with the planted trees, including the small gap
// where stone edging stops beside a pedestrian crossing.
function planeBed(x,z){
 for(const bed of ivies)if(abs(x-bed[0])<bed[3]*.5-.09&&abs(z-bed[1])<bed[2]*.5-.109)return bed
 return null
}
function block(x,z){
 if(z>=-43.88){
   if(x<bed42-1.104||x>rail42+.392||z>65)return false
   if(abs(x-rail42)<.345&&lamps42.some(a=>abs(z-a)<.29))return true
   if(abs(x-bed42)>=1.076&&abs(x-rail42)>=.38)return false
   return courts42.some(([a,b])=>z>=a-.136&&z<=b+.136)
 }
 if(z< -210)return false
 if((window.BryantFountain?.block(x,z)??Math.hypot(x+.42,z+182.82)<5.12)||Math.hypot(x+45.9,z+134.95)<4.1)return true
 const nearby=fixtures(x,z)
 if(nearby)for(const [u,v,w,d] of nearby)if(abs(x-u)<w&&abs(z-v)<d)return true
 return false
}
// The public field uses the same surveyed turf and real blade pool as the
// other parks. Only its finish is local. One 384 × 512 mask records the
// low-angle shade under the allées and the compressed grass under picnics.
// There is no overlay polygon to flicker against the cut surface.
function lawn(k,mat){
 if(!mat||mat.userData.bryantSward)return
 const cover=k.tex(384,512,(c,w,h)=>{
   c.fillStyle='#fff';c.fillRect(0,0,w,h)
   c.translate(w/2,h/2);c.scale(w/65.53,h/91.44);c.translate(0,121.71)
   const blur=c.createRadialGradient(0,0,0,0,0,1)
   blur.addColorStop(0,'#000');blur.addColorStop(.59,'#0008');blur.addColorStop(1,'#0000')
   c.fillStyle=blur
   const patch=(x,z,sx,sz,a,d)=>{
     c.save();c.translate(x,z);if(a)c.rotate(-a);c.scale(sx,sz)
     c.globalAlpha=d;c.fillRect(-1,-1,2,2);c.restore()
   }
   const r=k.rng(803471)
   for(const s of S){
     // The crown of a London plane admits small pools of sunlight.
     for(let j=0;j<10;j++){
       const x=s*(35.42+r()*1.76),z=-164.64+j*9.47+r()*1.57
       patch(x,z,9+r()*4,7+r()*3.6,.14,.519)
       for(let i=0;i<24;i++)patch(x-s*r()*9,z+(r()-.5)*11,.79+r()*1.98,1.82+r()*1.98,r()*PI,.11+r()*.21)
     }
     for(let j=0;j<4;j++)patch(s*(9.84+j*8.29),-74.838,7,6.7,0,.465)
   }
   for(const [x,z,a] of belongings)patch(x,z,.419,.364,a,.766)
   for(const [x,z,a] of picnic.concat(lounge)){
     patch(x,z,.663,.618,a,.428)
     patch(x+.263*sin(a),z+.263*cos(a),.344,.441,a,.226)
   }
   for(const [x,z,a] of lawnTables)patch(x,z,1.572,.984,a,.33)
   for(let i=0;i<fields.length;i++){
     const [x,z,a]=fields[i]
     patch(x,z,i%3===2?1.17:1.649,1.38,a,.741)
   }
 },true)
 if(k.T.NoColorSpace!=null)cover.colorSpace=k.T.NoColorSpace
 const base=mat.onBeforeCompile,program=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>program+'-bryant-rye'
 mat.onBeforeCompile=function(shader,renderer){
   base.call(this,shader,renderer)
   shader.uniforms.bpShade={value:cover}
   shader.fragmentShader='uniform sampler2D bpShade;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     // The field here is planted in a deep-green rye/fescue/bluegrass mix.
     // Flattened streaks catch warm light along the axis of the previous cut.
     vec2 bp=uv/ctFrame.zw*vec2(.5,-.5)+.5;
     float ao=texture2D(bpShade,bp).r;
     float lateral=uv.x+.13*sin(.447*uv.y);
     float velvet=clamp(1.43*sin(lateral*1.164),-1.,1.);
     float mower=1.+.066*velvet*(1.-smoothstep(.27,1.6,fwidth(lateral)));
     float dry=texture2D(ctNoise,(uv*.364+19.76)/256.).g;
     float sun=texture2D(ctNoise,(uv*.093+71.5)/256.).b;
     vec3 summer=mix(vec3(.463,.703,.569),vec3(.838,.957,.703),dry*.584+sun*.416);
     if(!bank){
       diffuseColor.rgb*=summer*mower*mix(vec3(.34,.42,.49),vec3(1.),ao);
       diffuseColor.r+=smoothstep(.79,.997,dry)*.026;
     }
   `)
 }
 mat.userData.bryantSward=true
}
function paving(k,cache){
 const pavingOverride=window.MadisonPaving?.court?.(k);if(pavingOverride)return pavingOverride
 if(cache.parkStone)return cache.parkStone
 const T=k.T,r=k.rng(1963)
 const t=k.tex(512,512,c=>{
   const D=c.createImageData(512,512),p=D.data
   for(let i=0;i<p.length;i+=4){
     const v=165+r()*40-(r()<.095?29:0);p[i]=v+5;p[i+1]=v;p[i+2]=v-8;p[i+3]=255
   }
   c.putImageData(D,0,0)
   for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
     const x=i*128+j%2*64,y=j*512/6
     c.fillStyle='rgba(58,52,46,'+(.036+r()*.144)+')';c.fillRect(x,y,128,512/6)
     c.strokeStyle='#554d40a1';c.lineWidth=1.56;c.strokeRect(x,y,128,512/6)
     c.strokeStyle='#faf6dd87';c.lineWidth=1;c.strokeRect(x+1,y+1,126,512/6-2)
   }
 })
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.214,.214)
 return cache.parkStone=new T.MeshStandardMaterial({map:t,roughness:.86})
}

// A fluted bronze standard with six frosted panels, raised seams
// and an urn finial. See the footpath photograph near the end of
// https://forgotten-ny.com/2012/09/bryant-park/
function standard(k,x,y,z,open=false){
 const {T}=k
 const parts=k.shared.bryantStandard??=make()
 function make(){
   const parts=[]
   function band(profile,c,n=8,flute=false){
     const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
     if(flute){
       const p=g.attributes.position
       for(let i=0;i<p.count;i++)if(Math.floor(i/profile.length)&1){
          p.setX(i,p.getX(i)*.852);p.setZ(i,p.getZ(i)*.852)
       }
       g.computeVertexNormals()
     }
     parts.push([g,c])
   }
   const bronze=0x253730,wear=0x495549
   band([[.171,.165],[.169,.227],[.145,.281],[.109,.681],[.129,.727],[.124,.773],[.067,.872]],bronze)
   band([[.143,.255],[.167,.269],[.176,.301],[.149,.328]],wear)
   band([[.064,.854],[.049,2.711]],0x29382f,k.eco?8:16,!k.eco)
   band([[.054,2.693],[.091,2.716],[.094,2.777],[.118,2.843],[.211,2.894],[.213,2.954],[.167,2.971]],bronze)
   band([[.163,2.938],[.179,3.338],[.189,3.454]],0xb7c3bb,6)
   band([[.167,3.429],[.228,3.45],[.229,3.511],[.157,3.552],[.044,3.621],[.032,3.677],[.066,3.746],[0,3.813]],bronze)
   return parts
 }
 const m=new T.Matrix4().makeTranslation(x,y,z)
 for(const [g,c] of parts)k.add(g,c,m)
 k.box(x,y+.093,z,.368,.195,.368,0x2f4037)
 k.box(x,y+.031,z,.401,.063,.401,0x4b5147)
 if(!k.eco){
   for(let j=0;j<6;j++){
     const a=TAU*j/6,u=sin(a),v=cos(a)
     // In Bryant Park both ends of the little ribs are buried in
     // the six-sided collars. Leave those caps off the local assembly.
     if(open)k.section(x+.1795*u,y+3.2195,z+.1795*v,.01839,.53768,.01839,0x283830,51,a,.05024)
     else k.rod(x+.166*u,y+2.951,z+.166*v,x+.193*u,y+3.488,z+.193*v,.013,0x283830,4)
   }
 }
}
function build(k,{cache,face,mesh,lathe,texture,outer,dot,glowing,lamp,treeAO,foliage,paving,set,bistro}){
 const {T,rod:R,box:B,group:G}=k
 const col=(x,z,y,h,r,c,n=8)=>R(x,y,z,x,h,z,r,c,n)
 const ao=(x,z,w,d=w,y=.097)=>face(x,y,z,w,d,treeAO,0,-PI/2)
 const shape=(x,y,z,p,c,n)=>lathe(x,y,z,p,c,outer,n)
 // One shared sheet for the seasonal banner, truss wraps, speaker grille,
 // speaker marker, table lettering and cotton totes by the loose chairs.
 const labels=texture('parkLettering',1024,768,c=>{
   const hue=['#ffd554','#f88179','#87cce2','#f6ecda','#00968c','#efab3b']
   const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
   const title=(str,x,y,size,span,ink='#fff6da',family='Arial')=>{
      c.save();c.translate(x,y);c.font='bold '+size+'px '+family
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(str,0,0,span);c.restore()
   }
   const leaf=(x,y,r,a,k)=>{
      c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0)
      c.bezierCurveTo(-r*.54,r*.28,-r*.38,r*.77,0,r)
      c.bezierCurveTo(r*.39,r*.77,r*.48,r*.3,0,0)
      c.fillStyle=hue[k%hue.length];c.fill();c.restore()
   }
   const ornament=(x,y,r,k)=>{
      for(let j=0;j<7;j++)leaf(x,y,r,TAU*j/7+.26*k,k+(j%2))
      c.beginPath();c.arc(x,y,r*.238,0,TAU);c.fillStyle=hue[(k+3)%6];c.fill()
   }
   for(const [i,line] of [[1,'B R Y A N T   P A R K'],[3,'C H E S S']]){
     const y=i*128,gr=c.createLinearGradient(0,y,0,y+128)
     gr.addColorStop(0,'#226052');gr.addColorStop(1,'#0c322a')
     rect(0,y,1024,128,gr)
     c.lineWidth=3;c.strokeStyle='#e2b977';c.strokeRect(7,y+6.5,1010,115)
     c.lineWidth=1;c.strokeRect(13,y+12,998,104)
     title(line,512,y+68,78,880,'#fff0bd','Georgia')
     for(const x of [45,979])ornament(x,y+64,18,5)
   }
   // The hinged stage fascia reads as one long canvas even at lawn level.
   rect(0,0,1024,128,'#04575f');rect(0,9,1024,111,'#063643')
   for(const t of S){
      for(let j=0;j<3;j++)ornament(512+t*(471-j*39),65+(j%2?37:-19),[36,19,29][j],j+(t>0?3:1))
      for(let j=0;j<2;j++)leaf(512+t*(471-j*39),89,24,-t*.96,j+2)
   }
   title('BRYANT PARK',243,65,45,202,'#ffc84b')
   title('PICNIC PERFORMANCES',621,65,66,511,'#fff4db')
   for(let x=11;x<1024;x+=59)for(let y of [6,122]){
      rect(x-1,y-1,3,3,'#bdaf8b');rect(x,y,1,1,'#33281c')
   }
   rect(0,256,1024,128,'#efa548');rect(0,512,1024,128,'#025866')
   for(let j=0;j<12;j++){
      const x=48+84*j
      ornament(x,317+sin(j*1.69)*14,34+8*cos(j),j%6)
      if(j<3||j>=9)ornament(x,572+7*cos(j),32+11*sin(j),j%6)
   }
   title('PICNIC  PERFORMANCES',512,581,66,509)
   rect(0,640,248,128,'#22282d')
   c.fillStyle='#080b0d';for(let x=0;x<248;x+=4)for(let y=641;y<768;y+=4)c.fillRect(x,y,2,2)
   rect(104,747,35,9,'#d7ccc0')
   for(let i=0;i<3;i++){
      const x=249+201*i
      rect(x,640,201,128,['#c6ae84','#c08b7f','#9baf9d'][i])
      const ink=['#564432','#602f2f','#254339'][i]
      rect(x+8,647,185,114,ink)
      title(['BRYANT','NEW YORK','LIBRARY'][i],x+101,697,56,171,'#e8dbc0','Georgia')
      title(['•   PARK   •','MANHATTAN','BOOKS'][i],x+101,737,24,157,'#d5c8a7','Georgia')
   }
   rect(852,640,172,128,'#ede3c9')
   for(let j=0;j<2;j++)for(let n=0;n<21;n++){
      if(n===11)continue
      const x=857+j*81,y=652+5*n
      rect(x,y,n===10?38:67,1.64,n%3?'#705f50':'#a49780')
   }
 })
 function print(x,y,z,w,h,ry,u,v,du,dv,turn=0,pitch=0){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(u+uv.getX(j)*du)/1024,1-(v+(1-uv.getY(j))*dv)/768)
   if(turn)g.rotateZ(turn)
   if(pitch)g.rotateX(pitch)
   k.add(g,labels,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
 }
 function sign(i,x,y,z,w,h,ry=0){
   print(x,y,z,w,h,ry,1,i*128+1,1022,126)
 }
 function paintedGravel(){
   const oldGravel=texture('parkGravel',256,256,c=>{
     const r=k.rng(1909)
     const D=c.createImageData(256,256),p=D.data
     for(let i=0;i<p.length;i+=4){
       const v=145+61*r()-(r()<.105?56:0)
       p[i]=v+11;p[i+1]=v;p[i+2]=v-19;p[i+3]=255
     }
     c.putImageData(D,0,0)
   },{},true)
   oldGravel.map.wrapS=oldGravel.map.wrapT=T.RepeatWrapping;oldGravel.map.repeat.set(.44,.44)
   return oldGravel
 }
 function surface(){
   // Granular exposed gravel in the alleys and the shaded games clearing.
   const gravel=window.MadisonPaving?.bryant?.(k)||paintedGravel()
   for(const s of S){
     B(36.92*s,.041,-121.71,7.59,.023,91.44,gravel)
     B(49.67*s,.041,-121.71,5.72,.023,91.44,gravel)
     for(const z of [-171.19,-72.61])B(20.31*s,.041,z,24.74,.023,6.11,gravel)
   }
   B(45.86,.07,-112.41,6.12,.04,18.44,gravel)
   B(-46.17,.072,-134.68,12.42,.04,14.64,gravel)
 }
 let mulch
 function mulchBed(){
   // Preserve pedestrian clearances, including seating and chess.
   // Layer shrubs with lower perennial and annual drifts in the allées.
   // https://bryantpark.org/the-park/horticulture
   mulch=texture('alléeMulch',256,256,c=>{
     const random=k.rng(87653)
     c.fillStyle='#4b3826';c.fillRect(0,0,256,256)
     const colors=['#37281d','#634937','#897157','#473628','#2e1c13','#4f412a']
     for(let j=0;j<4800;j++){
       const a=random()*PI,x=random()*256,y=random()*256,l=.6+random()*6.7
       c.strokeStyle=colors[j%6];c.lineWidth=.76+random()*1.92
       c.beginPath();c.moveTo(x,y);c.lineTo(x+l*cos(a),y+l*sin(a));c.stroke()
     }
   },{},true)
   mulch.map.wrapS=mulch.map.wrapT=T.RepeatWrapping;mulch.map.repeat.set(1.31,1.31)
 }

 // Both the paving and planting continue to the Fifth Avenue return.
 // The main public path runs outside the stone rail. There is a second
 // level walk between the lower grille windows and the garden.
 function paving42(){
   const grey=0x696965
   for(const [x,w,c] of [[59.763,.243,slate],[59.942,.082,sand],[65.589,.216,grey],[69.001,.222,slate]]){
     B(x,.039,12.997,w,.05,114.21,c)
   }
   B(69.001,.035,-127.135,.222,.051,165.606,slate)
   for(const [a,b] of courts42){
     for(const z of [a-.218,b+.218])B(62.771,.044,z,5.293,.041,.094,grey)
   }
   // Worn perimeter of the iron tree pits. The low plates lie below
   // the radial trunk flares. The surrounding paving stays walkable.
   for(const [x,z,d] of pits42){
     const w=.442+.263*d,h=z< -44.3?.038:.046
     B(x,h,z,w*2,.034,1.578,mulch)
     for(const t of S){
       B(x+t*w,h+.017,z,.063,.055,1.714,black)
       B(x,h+.017,z+t*.826,w*2-.065,.055,.064,black)
       B(x+t*(w-.044),h+.012,z,.031,.041,1.573,slate)
       B(x,h+.012,z+t*.729,w*2-.11,.042,.054,0x584b3d)
     }
     ao(x,z,2.026,2.788,h+.052)
   }
 }
 function balustrade42(){
   // The first and last rings are entirely buried in the solid sill
   // and coping. Retain the points spanning the actual exposed neck.
   const lathed=cache.railing42??=new T.LatheGeometry(
     [[.126,.319],[.081,.374],[.132,.487],[.064,.681],[.135,.759]]
       .map(p=>new T.Vector2(...p)),k.eco?4:6)
   const ivory=0xdecfc1,pale=0xd0c3b1,x=rail42,m=new T.Matrix4()
   for(const [a,b] of courts42){
     const z=(a+b)*.5,l=b-a-1.203
     k.section(x,.173,z,.429,.272,l+.058,pale,7)
     k.section(x,.314,z,.401,.088,l+.057,sand,7)
     k.section(x,.837,z,.353,.171,l+.069,pale,11)
     k.section(x,.949,z,.458,.074,l+.038,ivory,15)
     const n=Math.round(l/.405)
     for(let j=0;j<n;j++){
       k.add(lathed,j%4?pale:0xc8bbaa,m.makeTranslation(x,0,z+((j+.5)/n-.5)*l))
     }
     for(const v of [a+.31,b-.31]){
       k.section(x,.545,v,.499,1.031,.62,pale,51)
       B(x,.166,v,.548,.226,.678,sand)
       B(x,.979,v,.541,.076,.671,ivory)
       B(x,1.083,v,.592,.108,.693,pale)
       for(const t of S)k.section(x+.245*t,.615,v,.04,.51,.336,sand,t>0?61:62)
     }
   }
 }
 function garden42(){
   const rng=k.rng(4182),x=bed42
   for(const [i,[a,b]] of courts42.entries()){
     const start=i===3?a+1.039:a,end=i===2?b-1.039:b
     const z=(start+end)/2,l=end-start
     k.section(x,.069,z,1.753,.112,l,mulch,4)
     for(const t of S){
       B(x+t*.916,.102,z,.082,.111,l+.161,sand)
       B(x,.102,z+t*(l*.5+.04),1.739,.11,.083,sand)
       B(x+t*.864,.256,z,.031,.036,l,black)
       B(x,.255,z+t*l*.5,1.692,.034,.029,black)
       const n=Math.round(l/1.18)
       for(let j=0;j<=n;j++){
         const v=(start+.071)+(l-.142)*j/n
         k.section(x+t*.863,.215,v,.038,.239,.039,black,55)
         if(j===n)continue
         const p=start+(j+.51+t*.061)*l/n
         garden.add('laurel',x+t*.449+.036*sin(j*4.47),.121,p,.745+.149*rng(),.442+.188*rng())
         if((i+j*2+t)%4===0)garden.add('grass',x+.049*t,.123,p+.374,.426,.284+rng()*.161)
       }
     }
   }
 }
 function standards42(){
   // Bronze urn lamps on a pair of square plinths mark the side doorway.
   for(const z of pier42){
     const x=bed42
     B(x,.568,z,1.401,1.051,.848,0xdacbb9)
     B(x,.194,z,1.533,.221,.919,0xb8a695)
     B(x,1.131,z,1.494,.151,.933,0xe1d4c2)
     shape(x,1.176,z,[[.398,0],[.421,.121],[.283,.213],[.264,.487],[.358,.711],[.251,.796],[.147,1.435],[.345,1.579],[.299,1.728]],0x33453a,10)
     for(const t of S){
       R(x+t*.166,1.719,z,x+t*.452,2.167,z,.066,iron,6)
       R(x+t*.452,2.167,z,x+t*.136,2.476,z,.071,iron,6)
     }
     dot(x,3.144,z,.304,.388,.304,0xe9dfc6,outer)
     shape(x,3.496,z,[[.159,0],[.164,.038],[.049,.111],[0,.146]],black,8)
   }
   for(const z of lamps42){
     standard(k,rail42,.046,z,true)
   }
 }
 const bedsRng=k.rng(40079)
 let garden
 function allées(){
   garden=window.CityBotanical(k,{name:'Bryant',seed:7251})
   const bloom=k.rng(2193),peach=[0xc85455,0xe58588,0xffdfa2,0xffede0,0xbd4683]
   const violet=[0xaa77bc,0xd1ad69,0xe6ccba,0xe69498,0xd1b68e]
   // The printed stage is open at the rear. Floral planters frame the piano.
   G(0,.066,-69.76,PI,()=>{
     for(const s of S)for(const u of [3.838,5.593]){
       const x=s*u
       B(x,1.165,2.737,1.36,.353,.486,iron)
       B(x,1.323,2.737,1.395,.065,.522,fern)
       B(x,1.352,2.737,1.219,.03,.421,0x4c352e)
       for(let n=0;n<6;n++){
         const y=1.323,h=.365+.093*sin(n+u)
         garden.add(n%2?'annual':'grass',x+(n-2.5)*.208,y,2.739+(n%2?-.076:.071),.581,h,n%2?peach[n%5]:violet[n%5])
       }
     }
   })
   // The bed work is scheduled separately to keep the park responsive.
   for(let [index,[x,z,t,l]] of flowers.entries())G(x,.094,z,t,()=>{
     k.section(0,.052,0,1.264,.121,l-.058,mulch,4)
     for(const s of S){
       k.section(.646*s,.036,0,.038,.207,l,iron,55)
       k.section(0,.036,s*(l-.035)/2,1.282,.207,.035,iron,55)
     }
     for(let j=0;j<9;j++){
       const swath=Math.floor(j/3)+index,zz=(j-4)*(l-1.13)/8
       const shrub=swath%4===1?'hydrangea':'laurel'
       garden.add(shrub,.036*cos(j*1.78),.113,zz,.776+.087*bloom(),.619+.339*bloom(),
         swath%3?0xf3e7cf:0xe6abb3)
     }
     const n=Math.ceil(l/.357)
     for(let j=0;j<n;j++)for(let side of S){
       const drift=Math.floor((j+side)/5)+index+2,grass=drift%3===0
       const zz=(j/(n-1)-.5)*(l-.68)+.041*(bloom()-.5)
       garden.add(grass?'grass':'annual',side*(.377+.017*bloom()),.113,zz,.378,
         (grass?.355:.297)+.16*bloom(),(grass?violet:peach)[drift%5])
     }
   })
   // Color drifts: airy flower spikes and broad herbaceous leaves
   // front a quieter band of laurel, with isolated hydrangea swells.
   // Heights and summer palette are interpretive, intervals follow
   // the paved cross paths. Keep the tallest tier below seated sightlines.
   for(const [x,z,w,l,s,index] of borders){
     k.section(x,.076,z,w-.145,.092,l-.13,mulch,4)
     for(const a of S){
       B(x+(w/2-.04)*a,.095,z,.08,.098,l+.014,0x898475)
       B(x,.095,z+(l/2-.036)*a,w-.162,.098,.072,0x898475)
     }
     for(let row=0;row<3;row++){
       const n=row===1?15:row===0?31:22
       for(let j=0;j<n;j++){
         const d=row===1?.628:.394
         const p=z+(j/(n-1)-.5)*(l-2*d)+(bedsRng()-.5)*.088
         const u=x+s*((row-1)*(w*.5-.376)+(bedsRng()-.5)*.074)
         const phase=(p+7*index+4*s)*1.31
         const swell=.5+.5*sin(.693*phase+cos(.336*p))
         if(row===1){
           const group=sin(.82*phase)>.18
           const c=swell<.49?0xddd9a3:s>0?0xedb8ca:0xe7e5d7
           garden.add(group?'hydrangea':'laurel',u,.122,p,.92+.15*bedsRng(),.59+.291*swell+.082*bedsRng(),c)
         }else{
           const drift=Math.floor(12+swell*4+index+s)%5
           const grass=(row===0?sin(phase+.125*index)>.29:sin(.48*phase)>.07)
           if(row&& !grass){
             garden.add('laurel',u,.122,p,.581,.43+.119*swell)
           }else garden.add(grass?'grass':'annual',u,.122,p,.437+.079*bedsRng(),
             (grass?.458:.343)+.115*swell+.073*bedsRng(),(grass?violet:peach)[drift])
         }
       }
     }
   }
 }
 function parterres(){
   // Shaded English ivy parterres. Paint attached, lobed leaves around
   // a loose stem network, then fold short sprays over the dark understory.
   // https://bryantpark.org/the-park/horticulture (Allée, Angelito Jusay)
   // Four little sprays share one texture. Exposed leaves have lighter
   // edges. Burgundy petioles and a dark crease sit under each blade.
   const ivy=texture('planeIvy',512,512,c=>{
     const r=k.rng(2395)
     const shape=new Path2D('M0 .12 Q-.14 .35 -.45 .37 L-.38 .072 Q-.57 .04 -.689 -.185 Q-.447 -.16 -.244 -.272 Q-.096 -.493 0 -.758 Q.145 -.466 .21 -.28 L.66 -.187 Q.51 .029 .379 .073 L.444 .36 Q.145 .312 0 .12 Z')
     const half=new Path2D('M0 .12 Q-.14 .35 -.45 .37 L-.38 .072 Q-.57 .04 -.689 -.185 Q-.447 -.16 -.244 -.272 Q-.096 -.493 0 -.758 Z')
     const vein=new Path2D('M0 .174L0 -.624M0 .084L.518 -.134M0 .077L-.54 -.137M.025 .055L.328 .246M-.013 .056L-.317 .226M0 -.181L.149 -.318M0 -.28L-.123 -.347')
     const palette=['#3f5c31','#587d45','#487338','#638333','#7f9948','#344f2a','#536f29','#728f49','#547431']
     for(let n=0;n<4;n++){
       c.save();c.translate((n&1)*256+128,(n>>1)*256+128)
       c.beginPath();c.rect(-123,-123,246,246);c.clip()
       for(let p=0;p<15;p++){
         const a=p*2.3999+r()*.608
         let x=0,y=0
         const length=11.15+4.72*r()
         for(let i=0;i<7;i++){
           const s=(i&1)?1:-1
           const t=a+.188*sin(5*n+i*1.271+3*p)
           const q=t+s*(.632+.337*r())
           c.beginPath();c.moveTo(x,y)
           x+=length*cos(t);y+=length*sin(t)
           c.lineTo(x,y);c.lineTo(x+7*cos(q),y+7*sin(q))
           c.strokeStyle=i>4?'#846a35':'#635332';c.lineWidth=1.204;c.stroke()
           c.save();c.translate(x+8*cos(q),y+8*sin(q));c.rotate(q+PI/2)
           const d=18.31+13*r()+(n&1)*2.38
           c.scale(d*(.873+r()*.251),d)
           c.save();c.translate(.088,.108);c.fillStyle='rgba(10,21,8,.53)';c.fill(shape);c.restore()
           c.fillStyle=palette[(Math.floor(r()*palette.length)+n)%palette.length];c.fill(shape)
           c.fillStyle=q>0?'rgba(222,238,169,.135)':'rgba(20,28,11,.22)';c.fill(half)
           c.lineWidth=.025;c.strokeStyle='rgba(151,173,89,.46)';c.stroke(shape)
           c.lineWidth=.021;c.strokeStyle='rgba(230,246,172,.62)';c.stroke(vein)
           c.restore()
         }
       }
       c.restore()
     }
   },{alphaTest:.345,roughness:.786,vertexColors:true,side:T.DoubleSide},true)
   ivy.name='Bryant · English ivy'
   ivy.userData.noShadow=true
   const rng=k.rng(27288)
   // Build four beds per turn. Long north and south rows share one
   // material batch, but do not need a single large vertex scratchpad.
   const runs=[]
   for(let j=0;j<ivies.length;j+=4)runs.push(function ivyBeds(){drift(j,j+4)})
   phases(...runs,function plantings(){garden.flush()})
   function drift(first,last){
     const pos=[],uv=[],indices=[],norm=[],rgb=[]
     function spray(p,q,r,h,a,light,drop){
       const start=pos.length/3,kind=Math.floor(rng()*4)
       const u=(kind&1)*.5,v=(kind>>1)*.5
       const hue=rng()-.5,vx=.328*(rng()-.5),vz=.309*(rng()-.5)
       const R=light*(1.078+.277*hue),G=light*(1.067+.081*hue),B=light*(1.034-.293*hue)
       pos.push(p+r*vx,.135+h,q+r*vz);uv.push(.25+u,.25+v);norm.push(-vx,1,-vz)
       rgb.push(R*1.23,G*1.21,B*1.18)
       for(let t=0;t<4;t++){
         const dx=cos(a+t*PI/2),dz=sin(a+t*PI/2)
         const edge=.16+.428*rng(),dawn=.535+.409*edge
         const y=.135+h*edge-drop*(.2+.8*Math.abs(dx))
         pos.push(p+r*dx,y,q+r*dz)
         norm.push(.55*dx,.843,.55*dz)
         rgb.push(R*dawn,G*dawn,B*dawn)
         uv.push(u+(t===1||t===2?.499:.001),v+(t>=2?.499:.001))
         indices.push(start,start+1+(t+1)%4,start+1+t)
       }
     }
     for(let [x,z,l,w,inner] of ivies.slice(first,last)){
       // Preserve the existing low coping. The perennial border on the
       // inner side already has an edge, so share it to avoid a double seam.
       k.section(x,.075,z,w-.074,.123,l-.142,mulch,4)
       for(const a of S){
         if(!inner||a===inner)B(x+w*.5*a,.094,z,.069,.104,l,0x868275)
         B(x,.094,z+(l/2-.035)*a,w-.056,.105,.07,0x868275)
       }
       const nx=Math.ceil(w*(k.eco?2.13:2.71)),nz=Math.ceil(l*(k.eco?1.993:2.76))
       for(let u=0;u<nx;u++)for(let v=0;v<nz;v++){
         const p=x+(u/(nx-1)-.5)*(w-.697)+.082*(rng()-.5)
         const q=z+(v/(nz-1)-.5)*(l-.994)+.117*(rng()-.5)
         const a=TAU*rng(),r=(k.eco?.409:.356)+.104*rng()
         const close=u===0||u===nx-1
         const rise=.109+.087*rng()+.032*sin(p*5.97+q*.729)+.023*cos(q*1.76-p*1.97)
         const h=rise*(close?.815:1)
         const light=.941+.229*rng()+.123*cos(1.31*p-2.314*q)+.094*sin(q*1.737)
         spray(p,q,r,h,a,light,close?.037:0)
         if(!k.eco&&(close? v%3===0:rng()<.092)){
           // Thin runners rise through the lower leaves and curl over
           // the long edge, away from the crosswalks.
           const toward=u===0?-1:u===nx-1?1:0
           spray(p+.199*toward,q+.057,.185+.067*rng(),h+.066,a+.69,light*1.126,.059)
         }
       }
     }
     const cover=new T.BufferGeometry()
     cover.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     cover.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
     cover.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     cover.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     cover.setIndex(indices);k.add(cover,ivy)
   }
 }
 // The petals and top ring have different finishes. Narrow folded
 // ribbons leave the dark liner visible between the curved metal strips.
 // https://bryantpark.org/blog/tulip-shaped-trash-cans-arrive-in-bryant-park
 // https://www.yankodesign.com/2011/02/18/beautifully-disposed-trash/
 function receptacles(){
   const petals=texture('tulipRibs',512,512,c=>{
     const colors=['#779c37','#8ba744','#7c993a','#63bd43','#69cd3e','#2471ae','#2873b9','#799c39']
     for(let i=0;i<8;i++){
       c.save();c.translate(i*64,0)
       c.beginPath();c.moveTo(3,507);c.lineTo(3,47)
       c.bezierCurveTo(3,-8,61,-8,61,47);c.lineTo(61,507);c.closePath()
       c.fillStyle=colors[i];c.fill()
       c.lineWidth=1.93;c.strokeStyle='rgba(255,255,198,.29)';c.stroke()
       if(i===1||i===3||i===5){
         c.globalCompositeOperation='destination-out'
         c.beginPath();c.arc(32,43,22.21,0,TAU);c.fill()
         if(i===5)for(let j=0;j<12;j++){
           c.beginPath();c.arc(34,92+33*j,9.88+j%2*2.21,0,TAU);c.fill()
           if(j%2===0){
             c.beginPath();c.arc(14,101+33*j,4.471,0,TAU);c.fill()
           }
         }
         if(i===3)for(let j=0;j<3;j++)c.fillRect(9+j*20,81,6.391,381)
       }else if(i===2||i===4||i===6){
         c.translate(32,152);c.rotate(-PI/2)
         c.font='bold 18px Arial';c.fillStyle='#e9efcb';c.textAlign='center';c.textBaseline='middle'
         c.fillText(i===2?'B R Y A N T   P A R K':i===4?'P A P E R':'B O T T L E S   &   C A N S',0,0,251)
       }
       c.restore()
     }
   },{alphaTest:.39,vertexColors:true,side:T.DoubleSide,roughness:.513,metalness:.183},true)
   petals.name='Bryant · tulip bins'
   const pos=[],uv=[],norm=[],rgb=[],idx=[]
   const rings=[[.187,.012,-.43],[.247,.191,-.24],[.284,.433,-.09],[.292,.671,.052],[.274,.925,.112]]
   for(const [x,z,type] of tulips){
     const turf=abs(x)<60,y=turf?.089:.038
     if(turf)B(x,.078,z,.747,.022,.777,0x69665f)
     ao(x,z,.773,.804,y+.008)
     shape(x,y,z,[[.186,0],[.186,.049],[.162,.086],[.214,.733],[.218,.841],[.207,.863],[.161,.861],[.158,.802],[.002,.71]],0x262b2b,12)
     shape(x,y,z,[[.218,.812],[.234,.839],[.231,.866],[.213,.879],[.151,.87],[.149,.846]],type===1?0x204932:type===2?0x1b3949:0x36432a,12)
     for(let j=0;j<14;j++){
       const start=pos.length/3,a=TAU*j/14+Math.sign(x)*1.59+.073*sin(z),u=sin(a),v=cos(a)
       const raised=j%2===0
       const cell=type===0?raised?j%4===0?2:1:j%3===0?7:0:type===1?raised?3:4:raised?5:6
       for(let t=0;t<rings.length;t++){
         const [r,h,ny]=rings[t]
         const tone=.687+.38*h+.097*cos(j*1.73)
         for(const s of S){
           const w=s*r*.216
           pos.push(x+u*r+v*w,y+h+(raised&&t===4?.064:0),z+v*r-u*w)
           uv.push((cell+.5+s*.479)/8,.014+h*1.052)
           norm.push(u+v*s*.139,ny,v-u*s*.139)
           const light=tone*(1+s*.099)
           rgb.push(light,light,light)
         }
         const b=start+t*2
         if(t)idx.push(b-2,b-1,b+1,b-2,b+1,b)
       }
     }
   }
   const ribs=new T.BufferGeometry()
   for(const [name,list,n] of [['position',pos,3],['uv',uv,2],['normal',norm,3],['color',rgb,3]])
     ribs.setAttribute(name,new T.Float32BufferAttribute(list,n))
   ribs.setIndex(idx)
   k.add(ribs,petals)
 }
 function summerWalks(){
   for(const [x,z,y] of lanterns){
     standard(k,x,y,z,true)
     ao(x,z,.971,.994,y+.006)
   }
   if(!bistro)return
   for(const [x,z,a,kind] of verge){
     const table=kind==='table',talk=kind==='pair'
     ao(x,z,table?1.88:.939,table?2.693:.996,.045)
     if(!table){
       bistro.place(x,.038,z,a,talk?'audience':'reading',talk?.765:.91,talk,.066*cos(z))
       continue
     }
     const guests=bistro.table(x,.038,z,a,'meal')
     if(!guests||k.eco)continue
     G(x,.781,z,a,()=>{
       B(.031,.015,-.079,.163,.032,.228,linen,.196)
       B(.031,.036,-.079,.172,.011,.236,z< -121?teal:plum,.196)
       for(let j=0;j<guests;j++){
         const dx=j?.197:-.212,dz=j?.143:.057
         col(dx,dz,0,.117,.04,linen,7)
         col(dx,dz,.033,.082,.042,oak,7)
         col(dx,dz,.116,.13,.044,0x443932,7)
       }
     })
   }
 }
 // The Grill's fine, round sprays overlap into crowns and shadowed hips.
 // Reserve Lowell's narrow atlas strips for the flowers, at pot scale.
 function planting(seed,draw){
   const petals=cache.lowellBoxwood
   if(!petals||!foliage)return
   const rnd=k.rng(seed),batches=[foliage,petals].map(mat=>({mat,p:[],uv:[],n:[],color:[],ix:[]}))
   function spray(x,y,z,a,r,h,lean,t=0,light=1){
     const {p,uv,n,color,ix}=batches[t>0?1:0]
     const i=p.length/3,u=sin(a),v=cos(a),twist=(t>0?.035:.087)*(rnd()-.5)
     const flip=rnd()<.5?1:-1,turn=t===0&&rnd()<.5
     // The crowns lie nearly flat. Side light comes from the outside of
     // the hedge. Darker roots keep the planting grounded in the mulch.
     const crown=t===0&&h<.2,f=crown?.08:.66,g=crown?.981:.733
     for(const [s,d] of [[-1,0],[1,0],[1,1],[-1,1]]){
       const l=light*(crown?.959:d?1.081:.459)*(1+.067*s)
       p.push(x+d*u*lean+s*r*v,y+d*(h+s*twist),z+d*v*lean-s*r*u)
       const q=.5+.5*s*flip
       if(t)uv.push((t+.5+.496*s*flip)*.25,.003+d*.994)
       else uv.push(turn?d:q,turn?q:d)
       n.push(u*f+s*v*.163,g,v*f-s*u*.163)
       color.push(l*(t?.986:.817),l,l*(t?1:1.146))
     }
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   draw(spray,rnd)
   for(const {mat,p,uv,n,color,ix} of batches){
     if(!ix.length)continue
     const g=new T.BufferGeometry()
     for(const [name,a,w] of [['position',p,3],['uv',uv,2],['color',color,3],['normal',n,3]])
       g.setAttribute(name,new T.Float32BufferAttribute(a,w))
     g.setIndex(ix);k.add(g,mat)
   }
 }
 function hedge(w,seed){
   planting(seed,(spray,rnd)=>{
     const N=Math.ceil((w-.94)/.397)
     for(let j=0;j<=N;j++){
       const end=j===0||j===N
       const x=(j/N-.5)*(w-1.002)+(end?0:.057*(rnd()-.5))
       const wave=sin(.95*x+seed)+.48*cos(2.91*x+seed)
       const h=.636+.071*wave+.082*rnd(),shade=.824+.198*rnd()
       for(const d of S){
         const a=d>0?0:PI
         spray(x,.655,.204*d,a+.373*(rnd()-.5),.327+.064*rnd(),h+.083*(rnd()-.5),-.091-.043*rnd(),0,shade)
         if(rnd()<.18&&!end)continue
         const type=sin(1.27*x+seed+.68*d)>.18?3:2
         spray(x+.186*(rnd()-.5),.656,d*(.246+.031*rnd()),a+.48*(rnd()-.5),
           .091+.026*rnd(),.383+.091*rnd()+.042*wave,.043+.019*rnd(),type,.951+.17*rnd())
       }
       spray(x,.655+h*.742,.239,.219*(rnd()-.5),.353+.031*rnd(),.132*rnd()-.068,-.486,0,shade)
       // Turn the planting through both ends, then interrupt the long
       // aisles with offset branches pointing along the bed.
       if(end||j%3===1){
         const s=j===0?-1:j===N?1:j%2?1:-1
         spray(x+s*.277,.656,0,s*PI/2+.208*(rnd()-.5),.313+.022*rnd(),h*.903,-.121,0,shade)
         if(end)spray(x+.334*s,.656,.031,s*PI/2,.107,.379,.051,seed%2?3:2)
       }
     }
   })
 }
 function northMargin(){
   if(!window.Landmarks?.fortySecond)return
   // 42nd Street's independent frontage supplies the stonework and boxes.
   // Fit to its four bays. Do not extend the fence across any opening.
   const spans=[[-192.737,-157.737],[-150.737,-116.737],[-110.737,-85.737],[-69.737,-44.737]]
   for(const [i,[a,b]] of spans.entries()){
     const w=b-a,z=(a+b)*.5
     k.section(65.845,.441,z,.062,.077,w-.02,0x9b9383,9)
     k.section(65.852,.115,z,.077,.146,w-.031,0xb5ad99,5)
     for(let t=a+1.297;t<b-.67;t+=1.532)
       k.section(65.836,.296,t,.024,.218,.014,0x948974,1)
     // The three inner transverse gates have urns at both ends. Leave
     // their own blooms visible above the shorter annuals on the apron.
     G(65.529,0,z,PI/2,()=>planting(361+i,(spray,rnd)=>{
       const m=Math.round((w-2.46)/.424)
       for(let j=0;j<m;j++){
         const x=(j+.5)*.424-(m*.424)*.5,t=sin(x+3*i)
         if(t<-.162&&j>7&&j<m-8)continue
         spray(x,.683,.028,.53*(rnd()-.5),.092+.024*rnd(),.27+.139*rnd(),.056,t>.54?3:2)
         if(j%2===1)spray(x-.117,.682,-.087,.103,.288,.293+.113*rnd(),-.041,0,.879)
       }
     }))
   }
 }
 // Share the fountain's granite finish with the rusticated boundary.
 // Keep the raked joints dark under the protruding lip and at the toe.
 function masonry(w){
   const m=k.shared.lowellDetail?.pink||cache.lowellStoneGrain
   const p=[],ix=[],color=[]
   function course(a,b,y,z,h,d,f,g){
     for(const t of S){
       const i=p.length/3
       p.push(t*a,y,t*z,t*b,y,t*z,t*b,h,t*d,t*a,h,t*d)
       ix.push(i,i+1,i+2,i,i+2,i+3)
       for(const tone of [f,f,g,g])color.push(tone,.96*tone,.913*tone)
     }
   }
   const a=w*.5
   course(-a,a,.023,.549,.119,.549,.484,.684)
   course(-a,a,.119,.549,.153,.513,.88,1.043)
   course(-a,a,.153,.513,.17,.513,.892,.621)
   course(-a,a,.17,.513,.17,.481,.611,.799)
   course(-a,a,.17,.481,.487,.481,.421,.416)
   const n=Math.round(w/1.62)
   for(let i=0;i<n;i++){
     const l=-a+w*i/n,r=l+w/n,g=.911+.074*sin(i*5.7+w)
     course(l+.007,r-.007,.17,.493,.472,.493,g,g*.954)
     course(l+.007,r-.007,.472,.493,.499,.522,g*.728,g*.653)
   }
   course(-a,a,.499,.522,.534,.592,.712,.855)
   course(-a,a,.534,.592,.633,.592,.968,1.018)
   course(-a,a,.633,.592,.659,.557,1.131,1.063)
   course(-a,a,.659,.557,.659,.404,1.028,.926)
   course(-a,a,.659,.404,.648,.404,.833,.692)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,m)
   k.section(0,.332,0,w-.004,.637,.886,mulch,7)
   for(const t of S){
     const x=(a-.016)*t
     k.section(x,.314,0,.042,.554,.997,sand,3)
     k.section(x,.589,0,.074,.139,1.154,0xc7bbab,55)
   }
 }
 function ironwork(w){
   const n=Math.ceil((w-.342)/1.524),pitch=(w-.342)/n
   const railing=0x343c38
   for(const y of [.724,1.192])k.section(0,y,-.424,w-.324,.051,.064,railing,60)
   for(let j=0;j<=n;j++){
     const x=pitch*(j-.5*n)
     k.section(x,.954,-.424,.063,.627,.076,0x26342e,55)
     if(!k.eco)k.section(x,1.118,-.424,.096,.067,.102,0x45524c,63)
     if(j<n)for(let i=1;i<5;i++)
       k.section(x+pitch*i/5,.955,-.424,.031,.438,.034,0x242f2d,51)
   }
 }
 function vases(s){
   const x=s*pier
   B(x,.411,avenue,1.306,.749,1.304,0xb0a492)
   k.section(x,.15,avenue,1.393,.227,1.387,0xaa9c8a,55)
   B(x,.782,avenue,1.354,.156,1.314,0xcac0ac)
   shape(x,.847,avenue,[[.305,0],[.293,.085],[.147,.146],[.181,.221],[.398,.316],
     [.509,.537],[.546,.554],[.541,.623],[.461,.629],[.436,.559]],0xcbbfab,k.eco?10:16)
   col(x,avenue,1.404,1.432,.454,0x514133,12)
   G(x,1.429,avenue,0,()=>planting(8812+s,(spray,rnd)=>{
     for(let i=0;i<18;i++){
       const a=TAU*i/18
       spray(.303*sin(a),.004,.303*cos(a),a,.106,.301+.106*rnd(),.092,i%5===0?3:2)
       if(i%3===0)spray(.178*sin(a),.012,.178*cos(a),a,.267,.562+.112*rnd(),-.11,0,.927)
     }
     spray(0,.464,.224,0,.262,.041,-.462)
   }))
   B(x,.379,lantern,1.102,.692,1.414,0xb3a796)
   k.section(x,.148,lantern,1.211,.222,1.407,0x9f9382,55)
   B(x,.753,lantern,1.224,.159,1.431,0xc6baa6)
   standard(k,x,.83,lantern,true)
 }
 function threshold(){
   // The park slab is only 38 mm above the adjoining pavement. Preserve
   // that datum at the curb and on the two clear runs around the fountain.
   const m=k.shared.lowellDetail?.pink||cache.lowellStoneGrain
   for(let s of S){
     for(let j=0;j<4;j++){
       const a=(15+j*11.63)*s
       for(let z of [-204,-195]){
         const w=1.964
         k.section(a,.041,z,w,.021,w,mulch,4)
         for(let d of S){
           k.section(a+d*w*.5,.049,z,.087,.031,w+.087,0x62635d,4+(d>0?1:2))
           k.section(a,.046,z+d*w*.5,w-.087,.037,.087,0x65665f,4+(d>0?16:32))
         }
       }
     }
     for(let j=0;j<11;j++){
       const z=-209.88+(j+.5)*1.703
       k.section(5.318*s,.043,z,.366,.021,1.684,m,7)
     }
     k.section(5.53*s,.045,-200.515,.048,.018,18.739,0x716759,4)
   }
   for(let z of [-209.599,-207.219,-202.238]){
     const w=5.111
     k.section(0,.038,z,2*w,.018,.538,0x7f766e,4)
     for(let i=-5;i<=5;i++)k.section(i*2*w/11,.043,z,2*w/11-.013,.019,.472,m,52)
   }
 }
 function gateways(){
   // Summer beds at the head of the Sixth Avenue approach. Each group
   // shares a rail, a planted trough and the same clearance envelope.
   for(const [i,[x,z,w,a]] of rails.entries())G(x,0,z,a,()=>phases(function bay(){
     masonry(w)
     ironwork(w)
     hedge(w,571+i)
     ao(0,0,w*1.317,2.521,.046)
   }))
   phases(function plinths(){for(const s of S)vases(s)})
 }
 // The fountain terrace has green branded valances. Tension at the
 // eight rib tips leaves a small scallop between the corners of each bay.
 function parasol(x,z){
   const positions=[],index=[],colors=[],tc=new T.Color()
   function panel(a,b,c,d,tint){
     const i=positions.length/3
     tc.set(tint)
     for(const p of [a,b,c,d]){
       positions.push(...p);colors.push(tc.r,tc.g,tc.b)
     }
     index.push(i,i+1,i+2,i,i+2,i+3)
   }
   const trim=0x22614c,shade=0x143c33,angle=(sin(x)-.49)*.366
   const point=(a,d,y)=>[d*sin(a),y,d*cos(a)]
   col(x,z,.785,2.935,.027,0x4e5244,6)
   G(x,0,z,angle,()=>{
     for(let i=0;i<8;i++){
       const a=(2*i-1)*PI/8,b=i*PI/4,c=(2*i+1)*PI/8
       const A=point(a,1.577,2.362),C=point(c,1.577,2.362),B=point(b,1.437,2.319)
       const L=point(a,.113,2.879),R=point(c,.113,2.879),M=point(b,.105,2.868)
       const l=point(a,1.568,2.171),r=point(c,1.568,2.171),m=point(b,1.44,2.138)
       panel(A,B,M,L,i%3?trim:0x21604a)
       panel(B,C,R,M,i%2?0x266951:0x276451)
       panel(L,M,B,A,shade);panel(M,R,C,B,shade)
       panel(l,m,B,A,trim);panel(m,r,C,B,trim)
       panel(A,B,m,l,shade);panel(B,C,r,m,shade)
       // A thin spreader ends inside the hem. Face the lettering outwards.
       G(0,0,0,a,()=>k.section(0,2.586,.796,.022,.024,1.642,0xb5ab8a,15,0,.313))
       if(i%2===0)G(0,0,0,b,()=>print(0,2.237,1.468,.883,.105,0,62,147,900,91))
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
     g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     g.setIndex(index);g.computeVertexNormals()
     k.add(g,k.pigments)
     shape(0,0,0,[[.121,2.836],[.122,2.892],[.016,2.936]],shade,8)
   })
 }
 function fountain(){window.BryantFountain.build(k,{treeAO,face,texture})}
 function carousel(){window.BryantCarousel.build(k,{treeAO,face,texture})}
 function gamesRoom(){
   // Green café furniture on the fountain terrace.
   for(const [x,z,t,shade] of chairs){
     ao(x,z,3.41,2.822,.049)
     set(x,z,t)
     if(shade)parasol(x,z)
   }
   // Summer chess tables face the yellow-umbrella reading room. Draw boards
   // from squares in one map so no tiny coplanar checks appear in the distance.
   const board=texture('gamesBoard',256,256,c=>{
     c.fillStyle='#533925';c.fillRect(0,0,256,256)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       c.fillStyle=(i+j)%2?'#704230':'#e3c29b';c.fillRect(i*30+8,j*30+8,30,30)
     }
   },{},true)
   for(const [x,z] of games){
     ao(x,z,2.32,3.62,.105)
     set(x,z,PI/2,'chess')
     face(x,.835,z,.576,.576,board,0,-PI/2)
     for(const s of S)for(let i=0;i<8;i++){
       const tint=s===1?linen:0x301b12
       const u=x+(i-3.5)*.0675,v=z+3.5*.0675*s
       const h=[.074,.081,.096,.107,.112,.096,.081,.074][i]
       if(i===0||i===7)col(u,v,.835,.862,.023,tint,6)
       else shape(u,.835,v,[[.024,0],[.026,.017],[.011,.063],[.023,h],[.002,h+.01]],tint,6)
       const pawn=z+(.16875-((i+(s>0?1:0))%5===3?.135:0))*s
       shape(u,.835,pawn,[[.02,0],[.022,.011],[.01,.034],[.017,.045],[.003,.061]],tint,5)
     }
   }
   G(44.53,.107,-119.33,PI/2,()=>{
     B(0,.615,0,1.631,1.203,.56,iron)
     for(const s of S)sign(3,0,.932,.289*s,1.52,.361,s<0?PI:0)
     B(0,1.24,0,1.73,.074,.612,fern)
     for(let i=0;i<3;i++)B(.28,1.324+.045*i,0,.548,.042,.396,i%2?bark:oak,.09*i)
   })
 }
 // Bags and books rest on the unoccupied side of a chair. Keep every
 // handle on the lawn so there is no new collider along the aisle.
 function readingThings(){
   const shape=new T.BoxGeometry(1,1,1,4,1)
   const attr=shape.getAttribute('position')
   for(let i=0;i<attr.count;i++){
     const x=attr.getX(i),y=attr.getY(i),z=attr.getZ(i)
     attr.setXYZ(i,x*(y>0?.389:.343),y<0?0:.316+.018*cos(x*PI*2),z*(.189+.041*cos(x*PI*2))+(y>0?.019:0))
   }
   shape.computeVertexNormals()
   for(const [x,z,t,kind] of belongings)G(x,.065,z,t,()=>{
     if(kind===3){
       // Paperback open to its centre spread and a stainless bottle.
       const cover=x<0?plum:teal
       B(0,.014,0,.249,.021,.19,cover)
       B(0,.03,0,.244,.019,.182,ivory)
       print(0,.043,0,.244,.182,0,856,641,164,122,0,-PI/2)
       B(0,.041,0,.006,.009,.18,sand)
       col(.009,.172,0,.175,.043,slate,9)
       col(.009,.172,.058,.176,.044,teal,9)
       col(.009,.172,.175,.194,.036,slate,9)
       col(.009,.172,.193,.24,.027,iron,9)
     }else{
       const tag=[0xc9b287,0xcb8d79,0xbac6b2][kind],edge=[0x856d4d,0x84483e,0x526859][kind]
       k.add(shape,tag)
       // The folded mouth, straps, gusset seams and visible book spine.
       B(0,.327,.018,.315,.013,.165,0x433933)
       B(-.036,.323,.019,.206,.123,.04,edge,.109,0,.113)
       B(-.034,.383,.019,.195,.01,.028,linen,.109,0,.113)
       for(const s of S){
          print(0,.156,s*.131+.009,.218,.121,s<0?PI:0,252+201*kind,642,195,123)
          const q=t=>[.091*cos(t),.309+.176*sin(t),s*.092+.016+.023*sin(t)]
          for(let i=0;i<7;i++)R(...q(PI*i/7),...q(PI*(i+1)/7),.011,edge,4)
          for(let d of S)B(d*.09,.291,s*.112+.015,.024,.076,.012,edge)
       }
     }
   })
   shape.dispose()
 }
 function stage(){
   // Removable picnic performance platform. Open truss and low rear rail keep
   // the Bryant monument and library legible through the summer installation.
   G(0,.066,-69.76,PI,()=>{
     B(0,.493,0,14.67,.911,6.073,black)
     B(0,.96,0,14.796,.064,6.143,slate)
     for(let i=-2;i<=2;i++){
       B(i*2.891,.527,3.054,2.882,.812,.043,iron)
       sign(i===0?4:1,i*2.891,.537,3.08,2.808,.45)
     }
     for(const s of S){
       const x=6.995*s
       for(let i=0;i<4;i++){
         const z=i>1?-2.464:2.462
         col(x+(i%2-.5)*.379,z,.964,5.448,.042,slate,5)
         for(let j=0;j<8&&i%2;j++)R(x+(j%2-.5)*.377,.985+j*.55,z,x-(j%2-.5)*.377,1.535+j*.55,z,.025,slate,4)
       }
       for(let j=0;j<4;j++){
         B(7.927*s,.419+.571*j,1.883,1.067,.552,1.076,black)
         B(7.927*s,.419+.571*j,2.428,.994,.476,.023,0x303032)
         print(7.927*s,.419+.571*j,2.447,.972,.446,0,2,641,242,125)
         for(const d of S)B(7.927*s+d*.508,.419+.571*j,2.426,.034,.523,.047,slate)
       }
       R(x,5.35,-2.574,x,5.35,2.572,.055,slate,5)
       for(let i=0;i<3;i++){
         B(6.367*s,4.782-.461*i,2.243,.754,.441,.534,black)
         B(6.367*s,4.782-.461*i,2.514,.693,.392,.026,0x313333)
         print(6.367*s,4.782-.461*i,2.533,.684,.353,0,2,641,242,125)
       }
       col(1.962*s,1.891,1,2.453,.017,black)
       col(1.962*s,1.891,1,1.044,.189,black,8)
       R(1.962*s,2.407,1.92,1.72*s,2.52,1.66,.034,black,6)
     }
     for(const h of [5.012,5.431])for(const z of [-2.47,2.47])R(-7.19,h,z,7.19,h,z,.049,slate,6)
     for(let j=0;j<23;j++){
       const x=-7.19+j*.625
       R(x,5.014+(.418*(j%2)),2.47,x+.625,5.432-(.418*(j%2)),2.47,.022,slate,5)
       if(j%2){
         col(x,2.39,4.714,5.022,.08,black)
         R(x,4.85,2.383,x,4.592,2.23,.14,black,7)
         R(x,4.604,2.235,x,4.579,2.221,.116,0xe0cc93,7)
       }
     }
     // Tensioned banner with sleeve, tied side panels and visible rear
     // bracing. Both stands stop inside the existing fenced footprint.
     sign(0,0,5.612,2.64,14.364,1.357)
     B(0,5.612,2.603,14.39,1.379,.057,iron)
     for(const x of [-7.117,-3.58,3.58,7.117]){
       R(x,5.32,2.467,x,6.271,2.467,.035,slate,6)
       R(x,6.213,2.468,x,5.354,1.416,.031,slate,5)
     }
     R(-7.181,6.231,2.462,7.181,6.231,2.462,.049,slate,6)
     for(const s of S){
       const x=7.044*s
       B(x,3.036,2.562,.503,3.538,.041,iron)
       print(x,3.031,2.591,3.532,.482,0,4,258,1016,123,s*PI/2)
       for(let j=0;j<6;j++)B(x,1.362+.679*j,2.463,.643,.025,.058,slate)
       for(let j=0;j<3;j++)B(s*(4.756+j*.107),1.029,1.673,.049,.051,1.513,black,0,0,0)
       for(let j=0;j<2;j++){
         const u=s*(.69+j*1.314)
         B(u,1.144,2.529,.933,.247,.539,0x292d30,0,-.286)
         B(u,1.257,2.436,.853,.037,.414,0x121518,0,-.286)
       }
       R(s*6.262,4.959,2.31,s*6.262,5.325,2.359,.029,black,5)
     }
     // A small grand piano, bench and music stands ready for sound check.
     G(-3.37,.992,-.57,.481,()=>{
       B(0,.802,0,1.583,.295,1.589,black)
       B(0,.7,.858,1.553,.214,.383,black)
       B(0,.83,.892,1.443,.04,.226,ivory)
       for(let j=-18;j<=18;j++)if((j+20)%7!==2&&(j+20)%7!==6)B(j*.038,.867,.837,.02,.032,.139,black)
       for(const s of S)col(s*.543,.552,0,.693,.05,black,6)
       col(0,-.62,0,.693,.05,black,6)
       B(0,1.248,0,1.69,.074,1.629,black,0,-.377)
       R(.612,.918,.511,.646,1.49,.622,.021,black,5)
       B(0,.418,1.513,.684,.114,.374,black)
       for(const s of S)B(s*.259,.21,1.516,.06,.423,.28,black)
     })
     for(let i=0;i<4;i++){
       const x=.627+1.22*i
       col(x,-.537,1,2.166,.021,black,6)
       B(x,2.179,-.536,.536,.369,.043,black,0,-.32)
       for(let j=0;j<3;j++)R(x,1.211,-.537,x+.243*sin(j*2.1),1,-.537+.243*cos(j*2.1),.017,black,4)
     }
   })
   // Slatted steel folding chairs. The scene kit batches the legs, seats
   // and tabletops once per park. The same transform registers occupants.
   for(const [x,z,t] of lawnTables){
     const busy=bistro?bistro.table(x,.064,z,t,'meal'):set(x,z,t)
     ao(x,z,2.27,1.83,.07)
     if(busy)G(x,.808,z,t,()=>{
       const cover=(Math.round(x*100)&1)?plum:teal
       if(Math.abs(x)>26){
         B(.109,.013,-.092,.233,.019,.283,linen,.147)
         B(.109,.026,-.092,.241,.006,.287,cover,.147)
       }else{
         B(.093,.025,-.101,.235,.045,.177,oak,-.134)
         B(.093,.052,-.101,.241,.011,.181,0xd1aa7d,-.134)
       }
       for(let j=0;j<busy;j++){
         const dx=j?.206:-.196,dz=j?.154:.083
         col(dx,dz,.002,.129,.041,j?ivory:linen,7)
         col(dx,dz,.024,.088,.0427,cover,7)
         col(dx,dz,.129,.143,.045,ivory,7)
       }
     })
   }
   for(const [x,z,t] of [...picnic,...lounge]){
     if(bistro){
       const onStageSide=z> -84
       bistro.place(x,.064,z,t,'audience',onStageSide?.31:.72,false,.11*sin(x*z))
       ao(x,z,.89,.93,.068)
     }else G(x,.08,z,t,()=>{
       B(0,.445,0,.448,.04,.382,fern)
       for(const s of S){
         B(.188*s,.257,0,.022,.618,.024,iron,0,.724)
         B(.188*s,.257,0,.022,.618,.024,iron,0,-.724)
         B(.188*s,.681,-.183,.023,.484,.022,iron,0,-.122)
       }
       B(0,.809,-.209,.426,.196,.036,fern)
     })
   }
 }

 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 phases(surface,mulchBed,paving42,balustrade42,standards42,allées,garden42,parterres,fountain,northMargin,threshold,gateways,carousel,gamesRoom,stage,readingThings,summerWalks,receptacles)
}
// Several hundred compact objects and picnic rectangles share a narrow
// local grid. Avoid a full sweep per walk sample and per tuft of grass.
const tile=x=>Math.floor(x*.25)
function groupByArea(list,blankets){
 const bins=new Map()
 for(const item of list){
   const [x,z,w,d]=item,a=blankets?2:w,b=blankets?2:d
   for(let i=tile(x-a);i<=tile(x+a);i++)for(let j=tile(z-b);j<=tile(z+b);j++){
     const id=i*128+j
     if(!bins.has(id))bins.set(id,[])
     bins.get(id).push(item)
   }
 }
 return (x,z)=>bins.get(tile(x)*128+tile(z))
}
const fixtures=groupByArea(obstacles)
const patches=groupByArea(fields.map(([x,z,a],i)=>[x,z,cos(a),sin(a),i%3===2?.83:1.216,.998+.036*(i%4)]).concat(
  belongings.map(([x,z,a])=>[x,z,cos(a),sin(a),.213,.235])),true)
function covers(x,z){
 const nearby=patches(x,z)
 if(!nearby)return false
 for(const [u,v,c,s,w,d] of nearby){
   const a=x-u,b=z-v
   if(abs(a*c-b*s)<w&&abs(b*c+a*s)<d)return true
 }
 return false
}
window.BryantPark={build,block,paving,fields,lawnTables,lounge,covers,planeBed,standard,visitors,lawn}
})()
