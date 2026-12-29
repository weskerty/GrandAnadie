// Madison Square Park and adjoining Broadway plazas. Original geometry and
// artwork in metres in Flatiron Building coordinates. See research/madisonSquare.md.
;(()=>{
const {PI,cos,sin,atan2,floor,round,min,max,abs,hypot,sqrt}=Math,tau=2*PI,S=[-1,1]
const X=-262.83263525,Z=-2260.40801852,A=.06274657314
const iron=0x25322c,black=0x282729,blue=0x394e55,onyx=0x393736,red=0x973529,
 bronze=0x455c51,copper=0x688270,gold=0xd2ab5c,khaki=0x978368,bronzed=0x715438,
 granite=0x93897d,gray=0x6c6760,light=0xe0d2bd,buff=0xc5ad90,pale=0xece1cb,
 bone=0xfff6da,slate=0x535559,pewter=0xb8b6ad,lime=0x76a832,wood=0x9e7151,
 soil=0x544437,leaf=0x44592c,pine=0x314738,board=0x20604f,sky=0x758e95
const beds=[
 null,
 [[19.6,-261.4],[17,-257.8],[16.9,-255.3],[17.8,-252.9],[39.9,-232.5],[46.1,-235],[45.9,-240.6],[48,-242.5],[52.5,-240.9],[52.6,-237.6],[54.4,-235.4],[57.4,-234.8],[60.4,-235.7],[74.5,-249.2],[80.7,-254],[82,-256.3],[82,-257.8],[80.6,-260.4],[76.1,-262.8],[67.6,-265.5],[56.9,-267.3],[48.2,-267.6],[37.3,-266.8],[25,-263.7]],
 [[85,-252.8],[62.7,-233.7],[62.1,-232],[63.6,-227.1],[65.4,-224.5],[67.6,-223.3],[80.4,-221.2],[89.6,-218.5],[95.9,-215.1],[99.2,-215.1],[101.9,-217.7],[102.7,-224.8],[102.2,-232.9],[99.9,-242.9],[97.8,-247.5],[92.2,-253.4],[90.2,-254.6],[88.3,-254.6]],
 [[93.4,-212.7],[86.7,-215.6],[81.7,-216.8],[67,-218.8],[65.1,-217.7],[63.7,-215.4],[64.1,-212.2],[75.2,-200],[83.4,-187],[85.5,-181.6],[86.6,-180.9],[88.6,-182.3],[100.3,-205],[100.1,-208.1],[98.9,-210.2]],
 [[81.7,-179.2],[78,-187.2],[73.2,-194.7],[60.6,-208.6],[58.3,-209],[54.4,-207.3],[50.4,-206.6],[42.2,-208.2],[40.1,-207],[37.6,-203.5],[32.4,-194.2],[28.6,-184.1],[25.9,-173.1],[26,-163.5],[27.9,-155.7],[31.8,-147.8],[38.1,-139.1],[47.5,-129.4],[50.5,-129.1],[58.9,-131],[65.2,-129.5],[72.1,-138.3],[76.7,-146.7],[81.7,-162.1],[83.1,-170.9]],
 [[85.9,-161.2],[81,-145.6],[75.1,-135.5],[68.7,-127.2],[71.8,-123.4],[73.5,-119.2],[88.2,-125.9],[93.4,-129.3],[95,-131.7],[94.9,-141.7],[92.3,-153.7],[88.1,-163.4],[86.8,-163.3]],
 [[47.7,-103.5],[47.7,-105.1],[44.4,-109.9],[41.7,-111],[41.1,-115.7],[43.3,-116.6],[45,-122.7],[44.4,-125.7],[34.1,-136.9],[25.9,-149.4],[24.7,-150.6],[23.6,-150.5],[21.1,-135.2],[18.4,-124.5],[18.2,-118.6],[20.9,-105.6],[22.9,-99.8],[28.7,-89.4],[33.3,-83.8],[36.3,-83.7],[39.7,-90.8]],
 [[73.9,-115],[72.9,-110.2],[70.7,-106.4],[74.1,-102.6],[71.2,-99.8],[67.6,-103.4],[64.2,-101.5],[60.4,-100.5],[56.6,-100.5],[52.4,-101.8],[51.2,-101],[45.3,-91.5],[41.7,-82.6],[41.4,-79.8],[42.1,-78.1],[45.9,-75.6],[53.3,-72.7],[64.6,-72],[70.5,-73.2],[77.5,-75.9],[82.7,-79.2],[87.1,-83.2],[86.7,-85.1],[78.2,-92.9],[80.8,-95.4],[85.6,-90.4],[88.2,-89.4],[91.7,-92.1],[96.4,-110.2],[95.5,-122.8],[93.1,-124.2],[90.7,-123.4],[82.1,-118.7],[73.9,-115.7]],
 null,
 null,
 [[34.5,-223.4],[36.4,-225.7],[36.7,-229.4],[25.5,-239.8],[15.1,-251],[11,-251.8],[7.6,-250.2],[0.9,-239.3],[-1.2,-233.2],[-2,-220.7],[-0.2,-213.2],[1.5,-212.1],[3.3,-212.2],[16.2,-218.1]]
]
const cache=new WeakMap()
// Hand-guided routes fitted to the stream's actual path widths, trunk and
// furniture clearances by qa/pathFit.cjs. Units in metres in the park frame.
const promenades=[
 [10.42,1.32,0.338,[[25,-244],[38,-232],[41,-220],[40,-211],[39,-210],[30,-195.75],[26.75,-186.25],[23.5,-176.25],[23.75,-172.5],[24.25,-170.75],[24,-168],[24.75,-164],[27.25,-150.5],[28,-149.75],[32.25,-144.5],[35.25,-138.25],[39,-135],[45.5,-128.75],[48,-126],[50,-115],[54,-108],[57,-106],[62.75,-99],[63.5,-97.25],[68,-93]]],
 [11.03,1.14,0.326,[[86.75,-255.25],[77,-249],[66.75,-238.25],[63.5,-236.25],[60.25,-233],[59.25,-230],[60,-221],[59,-213],[61,-211],[71.75,-200.75],[78,-193],[82.75,-183.75],[85.25,-174],[85.75,-169.25],[82.75,-156.5],[80.5,-151.25],[78.75,-148.25],[78.5,-144],[74.25,-139],[72,-133.75],[69.75,-131.75],[67.5,-129.25],[67.25,-127.5],[66,-126],[66,-116],[66,-109],[59,-107]]],
 [13.62,1.18,0.271,[[6,-211],[17,-216],[28,-219.5],[28.5,-220.25],[28.5,-221],[36.25,-221.75],[42,-224],[43.5,-225],[48,-232],[54,-232],[55,-229.25],[61.5,-223.25],[62.25,-223.25],[62.75,-223.75],[83.25,-218.5],[84,-219.25],[98.75,-213],[100,-213]]],
 [8.6,0.934,0.26,[[40,-217],[47,-213],[51,-212],[56.5,-214],[57,-214],[65,-207]]],
 [12.12,1.28,0.279,[[95,-126],[88.25,-124],[86.25,-122.25],[82.5,-121],[82,-121],[72.5,-117.5],[69,-117],[64,-123],[57,-125],[46.25,-125],[45.5,-128.75],[41.75,-132.25],[32,-142]]],
 [9.43,1.11,0.215,[[38,-81],[44.75,-93],[46.25,-94],[52,-94],[57.75,-97.5],[62,-97],[68,-91],[72,-90.25],[75.5,-87.25],[76,-86],[88,-85],[94.5,-93.5],[98.75,-108]]],
 [15.37,1.38,0.274,[[87,-176],[91.25,-159],[93.5,-153.75],[94.25,-151.25],[96.5,-146.5],[98,-132],[89.5,-123.75],[75,-118],[73,-116.5],[68,-111],[62,-104],[60.25,-100],[59,-99]]],
 [14.51,1.27,0.249,[[14,-254],[12.25,-254.25],[6.75,-251.5],[2,-245],[-2.25,-235.5],[-3,-224],[-2.75,-219.75],[-1.5,-212.75],[0.75,-211.5],[3,-210.75],[16.75,-215.75],[18,-217]]],
 [9.14,0.981,0.26,[[67,-111],[62.75,-100.75],[62.75,-98.25],[64,-97],[72.25,-91.5],[75,-88.75],[87,-88],[90.75,-88.75],[94.5,-93.5],[96.25,-99]]],
 [12.48,1.33,0.24,[[28.75,-77.5],[28.25,-85.25],[25,-90.5],[20.5,-95.25],[15.25,-111],[16,-128],[18,-130],[17.5,-132.75],[20.75,-138.5],[21.25,-142.25],[21.25,-142.75]]],
 [8.75,1.073,0.229,[[45.25,-129],[46.75,-123.25],[44.25,-104.75],[44.5,-97.75],[37.25,-76]]],
 [10.36,1.072,0.19,[[36,-233],[40,-231.25],[46,-232],[48,-234],[55,-232],[59.75,-231.25],[60,-231]]]
]
const origin=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
let offset=[0,0]
const fixed=[[58.6,-115.8,5.09],[50.55,-221.55,7.04],[48.65,-238.4,2.42],[33,-80,1.21],[104,-70,1.1],[-48.3,-188.4,2.781],[-37.8,-88,.4]]
// Seasonal Flatiron North installation. Movable chairs and yellow
// parasols on the Broadway apron. Colour and spacing after Partnership
// and Patch photographs of the summer seating arrangement.
// https://patch.com/new-york/new-york-city/report-mixed-use-flatiron-nomad-neighborhoods-thrive
const plazaPoles=[[-13.668,-65.54],[-13.667,-71.286],[-13.668,-77.032],[-13.667,-82.778],[-13.668,-88.524],[-13.668,-94.27],[2.436,-64.426],[1.196,-69.98]]
const dogrun=[[-9,-196],[-6,-201],[1,-202],[8,-199],[11.1,-191],[7,-166],[1,-156],[-5,-156],[-9,-162]]
// The screenings stop at the outer joint of the fountain walk. Chords
// average half a metre and follow the 7.536 m circle within 4 mm. This
// boundary serves both the top surface and the ground height sampler.
const apron=[[37.2,-111],
 [52.7852,-111],[53.1169,-110.6244],[53.4728,-110.2716],[53.8513,-109.9432],[54.2508,-109.6408],
 [54.6695,-109.3655],[55.1056,-109.1186],[55.5571,-108.9013],[56.0221,-108.7144],[56.4984,-108.5588],[56.984,-108.4352],
 [57.1,-108],[64,-103],[72,-102.9],[80.1,-95.2],[87.6,-84.2],[82.1,-78.6],[73.2,-74.9],[68.3,-74.6],[61.9,-80],[55.4,-90.4],[44.6,-94.1],[39.7,-98.1],[37.2,-107.3]]
// Round-trip the arc through the same float32 coordinates as ring()
// and the world mesh batch. A ray exactly on the 32 mm riser should
// find the same side of the joint as the walking surface.
for(let i=1;i<=11;i++){
 const [x,z]=origin(...apron[i].map(Math.fround)),u=Math.fround(x)-X,v=Math.fround(z)-Z
 apron[i]=[u*cos(A)-v*sin(A),u*sin(A)+v*cos(A)]
}
function walk(x,z){
 x+=offset[0];z+=offset[1]
 const entry=window.MadisonPaving?.walk?.(x,z)
 if(Number.isFinite(entry))return entry
 if(x>37&&x<88&&z> -112&&z< -74&&CityGeo.contains(apron,x,z))return .032
 const ramp=window.MadisonRun?.walk?.(x,z)
 if(Number.isFinite(ramp))return ramp
 if(x>-11&&x<18&&z>-206&&z<-140&&CityGeo.contains(window.MadisonRun?.footprint||dogrun,x,z))return .019
 return null
}
function block(x,z){
 x+=offset[0];z+=offset[1]
 if(window.MadisonMonuments?.block?.(x,z))return true
 if(x< -33&&x> -46&&window.CityEataly?.terraceBlock?.(x,z))return true
 if(window.MadisonEdgeBlock?.(x,z)||window.MadisonRun?.block?.(x,z)||window.MadisonCafe?.block?.(x,z)||window.MadisonFixtures?.block?.(x,z))return true
 if(x>68&&x<88&&z>-111&&z<-90){
   const [a,d]=CityGeo.rotate(x-78.04,z+100.84,.772)
   if(Math.abs(a)<4.98&&d> -5.06&&d<5.35)return true
 }
 if(abs(x+13.32)<3.11&&abs(z+103.9)<3){let u=x+13.32,v=z+103.9;if(abs(.956*u-.294*v)<2.51&&abs(.294*u+.956*v)<1.57)return true}
 for(let i=0;i<fixed.length;i++){
   if(i>=2&&i<=5&&window.MadisonMonuments?.block)continue
   const [u,v,r]=fixed[i]
   if((u-x)**2+(v-z)**2<r*r)return true
 }
 return false
}
const legends=[
 ['SHAKE   SHACK','#292f2d','#f2f6ec'],['B U R G E R S     •     S H A K E S     •     F R I E S','#1c2824','#e8f3ce'],
 ['ORDER   HERE','#192522','#bcd881'],['PICK   UP','#192522','#bcd881'],['M A D I S O N   S Q U A R E   P A R K','#1a4437','#e2e2c6'],
 ['CUCINA   &   MERCATO','#211e1b','#ecc576'],['EATALY    CAFFÈ','#231f1f','#fff7db'],
 ['EATALY    GELATO','#231f1f','#fff7db'],['FINE   ITALIAN   FOOD','#25211f','#e7c281'],['FINE   ITALIAN   WINE','#25211f','#e7c281'],
 ['2 0 0     F I F T H   A V E N U E','#211f1e','#e6c285'],['EATALY','#202122','#f6e8c7'],
 ['FIFTH  AVENUE  BUILDING','#264238','#dfbb78'],['THE    CLOCKTOWER','#261f1f','#e9d4ad'],
 ['FARRAGUT','#5b5952','#d9ccae'],['S E W A R D','#80776c','#f2e6ce'],['W O R T H','#827e79','#f9eee2'],
 ['EATALY    •    FLATIRON','#292421','#f5e7d7'],['MADISON  AVENUE','#1a422b','#f4e7dc'],['S E R R A','#294435','#f1e5c6']
]
const immediate=(...list)=>{for(const f of list)f()}
function materials(k,far,phases){
 const {T}=k,key=k.shared||k
 const stored=cache.get(key)
 if(stored?.done||far)return stored||{}
 // Keep the canvas and its rectangle directory local until the final
 // brush stroke. A cancelled job can then be thrown away at any point.
 const m={tile:new Map()}
 const atlas=k.tex(1024,1024,c=>{
  let r=k.rng(18909),fill=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  function tile(i,x,y,w,h,f){
   m.tile.set(i,[x,y,w,h]);c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();f(w,h);c.restore()
  }
  c.textAlign='center';c.textBaseline='middle'
  function heading([name,bg,text],i){tile(i,i%2*512,floor(i/2)*50,512,50,(w,h)=>{
   fill(0,0,w,h,bg);c.font=(i===0?'500 ':'bold ')+'39px '+([5,8,9,10,12,13,14,15,16,19].includes(i)?'Georgia':'Arial')
   if(!i){for(let dx of S)for(let h=0;h<3;h++)fill(256+dx*208-15,14+h*9,30,5,'#9ad747')}
   c.fillStyle=text;c.fillText(name,256,26,i===0?356:485)
  })}
  function shopArt(){
  for(let i=0;i<4;i++)tile(20+i,128*i,500,128,220,(w,h)=>{
    const g=c.createLinearGradient(0,0,14,217)
    g.addColorStop(0,['#71808b','#818b8c','#7a8785','#637f8c'][i]);g.addColorStop(.611,'#3e4a50');g.addColorStop(1,'#202324')
    fill(0,0,w,h,'#261e1a');fill(6,6,w-12,h-12,g)
    for(let x=8;x<122;x+=22){
      let y=42+r()*56
      fill(x,y,23,h-y-6,'#20222a86')
      for(let j=y+6;j<200;j+=22)fill(x+3,j,11,13,r()<.125?'#f8eabe77':'#171a1d74')
    }
    for(let j=0;j<3;j++){
      let x=j*42,d=i===1?77:j===2&&i===2?147:28+r()*84
      fill(x,5,42,d,i?'#aba79678':'#62666047')
      for(let y=7;y<d;y+=5)fill(x,y,42,1.7,'#181d2732')
      if(j>0){fill(x-3,4,6,212,'#292522');fill(x-3,4,1.5,212,'#96897c')}
    }
    for(let y of [7,53,119,208]){fill(3,y,122,5,'#2a2828');fill(3,y,122,1.3,'#b4a694')}
  })
  for(let i=0;i<2;i++)tile(24+i,512+i*256,500,256,220,(w,h)=>{
   fill(0,0,w,h,i?'#423324':'#3b3123')
   for(let j=0;j<4;j++){
    let y=44+j*50
    fill(0,y+24,256,7,'#b5844b');fill(0,y+32,256,2,'#332a25')
    for(let t=0;t<16;t++){
     let x=t*16+1
     if(i){
      let dye=['#355032','#784421','#881f23','#1f2c19','#84755c'][floor(r()*5)]
      fill(x,y-2,13,27,dye);fill(x+4,y-14,5,16,dye);fill(x+1,y+3,11,13,'#eadac1');fill(x+4,y-15,5,5,'#dbac66')
     }else{
      let dye=['#f6d056','#d48a30','#c7652e','#9a2a1f','#e2cc9a'][floor(r()*5)],h=18+17*r()
      fill(x,y+24-h,14,h,dye);fill(x+3,y+33-h,9,7,'#f8f2d6');fill(x+3,y+23-h,9,5,'#cba98a')
     }
    }
    fill(0,y+17,256,4,'#100d0c5d')
   }
   fill(9,6,238,5,'#fff5ce')
  })
  }
  const greens=[]
  for(let k=48;k<=138;k++)greens[k]='rgb('+round(k*.72)+','+k+','+round(k*.43)+')'
  let flower=0
  function rooftopFlowers(){
   const f=flower++
   tile(26+f,222*f,720,222,304,(w,h)=>{
    const leaf=(x,y,angle,a,b,col)=>{c.beginPath();c.fillStyle=col;c.ellipse(x,y,a,b,angle,0,tau);c.fill()}
    for(let t=0;t<92;t++){
      let y=37+r()*213,x=(r()-.5)*w*.96,X=w*.5+x,Y=h-y,dx=w*.5+x*.85
      c.strokeStyle=r()>.5?'#798139':'#435229';c.lineWidth=2;c.beginPath();c.moveTo(dx,h);c.lineTo(X,Y);c.stroke()
      for(let j=0;j<10;j++){
       let v=r(),xx=X*(1-v)+dx*v,yy=Y*(1-v)+h*v
       let k=round(48+r()*64+26*(1-v))
       leaf(xx,yy,r()*2.5-1.25,4+r()*6,9+r()*14,greens[k])
      }
      if(f&&t>60){
        const tint=f===1?['#dbb453','#ead771','#faf4d2']:['#e0cfdb','#bda5bb','#a882bb']
        for(let j=0;j<6;j++)leaf(X+cos(j*PI/3)*7,Y+sin(j*PI/3)*7,j*PI/3,5,4,tint[floor(r()*3)])
        leaf(X,Y,0,4.7,4.7,'#df9134')
      }
    }
  })
  }
  function dial(){tile(29,666,720,304,304,()=>{
   c.translate(152,152)
   function disc(r,f){c.fillStyle=f;c.beginPath();c.arc(0,0,r,0,tau);c.fill()}
   disc(150,'#282829');disc(142,'#edcd8c');disc(137,'#e9e4d7');disc(96,'#463d2e');disc(92,'#dad5be')
   for(let i=0;i<60;i++){
    c.rotate(PI/30)
    fill(-1,-135,2,6,'#392f27')
    if(i%5===4){
     c.font='bold 26px Georgia';c.fillStyle='#251f1c';c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][floor(i/5)],0,-112,48)
    }
   }
   c.rotate(-.927);fill(-6,-81,12,103,'#1b1b1c');c.rotate(1.973);fill(-5,-126,10,148,'#161719')
   disc(13,'#a98146')
  })}
  phases(function parkLegends(){legends.forEach(heading);shopArt()},
    function windowBoxes(){rooftopFlowers();rooftopFlowers()},
    function clockArt(){rooftopFlowers();dial()})
 })
 atlas.anisotropy=k.eco?2:4
 m.atlas=new T.MeshBasicMaterial({map:atlas,alphaTest:.5})
 m.atlas.userData.noShadow=true
 m.bloom=new T.MeshStandardMaterial({map:atlas,alphaTest:.4,side:T.DoubleSide,roughness:1})
 m.bloom.userData.noShadow=true
 m.glass=new T.MeshStandardMaterial({transparent:true,opacity:.34,color:0x7d948e,depthWrite:false,roughness:.24,metalness:.4})
 const gravel=k.tex(256,256,c=>{
  const r=k.rng(872)
  c.fillStyle='#b3a18b';c.fillRect(0,0,256,256)
  function gravelGrains(){
   for(let i=0;i<15360;i++){
     c.fillStyle=i%2?'#392e242e':'#f6e4c344'
     c.fillRect(r()*256,r()*256,.7+1.7*r(),.511+1.421*r())
   }
  }
  phases(gravelGrains)
 })
 gravel.wrapS=gravel.wrapT=T.RepeatWrapping;gravel.repeat.setScalar(.625)
 m.gravel=new T.MeshStandardMaterial({map:gravel})
 m.lawn=new T.MeshStandardMaterial({map:gravel,color:0x9cce54,roughness:.952})
 phases(function parkMaterials(){m.done=true;cache.set(key,m)})
 return m
}
function build(k,b,lod=0){
 const {T,box:B,group:G,rod:R}=k,near=lod===0,far=lod===2,fine=near&&!k.eco
 const phases=k.phases||immediate
 const m=materials(k,far,phases),rnd=k.rng(18361),pose=new T.Matrix4(),flat=new T.PlaneGeometry(),front=new T.BoxGeometry()
 const temp=new Map(),vec=new T.Vector3(),drop=(x,z)=>((k.height?.(...origin(x,z))??0)-(k.height?.(b.x,b.z)??0))
 front.setIndex(Array.from(front.index.array).slice(12,30))
 function cap(x,y,z,w,h,d,color){k.add(front,color,pose.makeScale(w,h,d).setPosition(x,y,z))}
 function card(x,y,z,w,h,color,angle=0,id){
   let geom=flat
   if(id!==undefined){
     if(!temp.has(id)){
       const [u,v,a,d]=m.tile.get(id),face=flat.clone(),uv=face.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(u+1.3+(a-2.6)*uv.getX(j))/1024,1-(v+1.3+(d-2.6)*(1-uv.getY(j)))/1024)
       temp.set(id,face)
     }
     geom=temp.get(id)
   }
   pose.makeRotationY(angle);pose.scale(vec.set(w,h,1)).setPosition(x,y,z);k.add(geom,color,pose)
 }
 const sign=(id,x,y,z,w,h,a=0)=>card(x,y,z,w,h,m.atlas,a,id)
 // k.add copies vertices and indices into its page immediately. The
 // arch voussoirs can reuse a single quad, even across stage yields.
 const quad=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(12),3)
 quad.setAttribute('position',positions);quad.setAttribute('uv',flat.attributes.uv)
 quad.setIndex([0,1,2,0,2,3])
 function face(a,d,f,g,color){
   positions.setXYZ(0,...a);positions.setXYZ(1,...d);positions.setXYZ(2,...f);positions.setXYZ(3,...g)
   quad.computeVertexNormals();k.add(quad,color)
 }
 function ring(p,y,h,c,tone,back=true){
   const q=new T.BufferGeometry()
   let idx=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse()
   q.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,z])=>[x,h,z]),3))
   q.setAttribute('uv',new T.Float32BufferAttribute(p.flat(),2));q.setIndex(idx);q.computeVertexNormals();k.add(q,tone)
   p.forEach(([x,z],j)=>{
     const [u,v]=p[(j+1)%p.length]
     if(back===true||back&&back(j))face([x,y,z],[u,y,v],[u,h,v],[x,h,z],c)
   })
 }
 function lathe(x,z,profile,n,c){
   let mesh=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
   k.add(mesh,c,pose.makeTranslation(x,0,z))
 }
 const column=(x,z,r,y,h,c,n=10)=>R(x,y,z,x,h,z,r,c,n)
 const seam=([x,z],[u,v],fn)=>G((x+u)/2,0,(z+v)/2,atan2(z-v,u-x),()=>fn(hypot(x-u,z-v)))
 function portal(w,id,index){
   let main=id===10||index===3&&id===5
   const d=w*.848,s=id===10?10:[8,9,8,5,8,9,8,9,8,9,8,9,8][index%13]
   B(0,3.266,-1.001,d,6.861,.26,bronzed)
   sign(24+index%2,0,1.922,-.811,d-.13,3.34)
   cap(0,5.132,-.233,d,2.791,.11,blue)
   cap(0,.039,-.278,d,.481,1.17,bronze)
   for(let t of S){
     B(t*d*.5,3.2,-.382,.174,6.7,1.047,iron)
     cap(t*d*.35,3.21,-.016,.081,6.47,.167,iron)
     cap(t*d*.169,3.21,.024,.126,6.48,.181,iron)
     if(main||index%4===1){
       cap(t*d*.078,1.54,-.463,d*.154,3.1,.056,blue)
       cap(t*.109,1.331,-.405,.041,.784,.064,gold)
     }
   }
   card(0,1.83,-.083,d-.061,3.091,m.glass)
   for(let y of [3.24,3.58,4.18,5.57,6.413])cap(0,y,.063,d,.109,.162,iron)
   sign(s,0,3.896,.186,d,.55)
   for(let t of S){
      B(t*d*.442,1.734,-.204,.054,2.942,.089,bronzed)
      cap(t*d*.234,1.34,-.213,d*.243,.37,.28,wood)
      for(let j=0;j<(fine?4:2);j++){
        let y=2.17+j*.299
        cap(t*d*.267,y,-.245,d*.318,.059,.184,khaki)
        cap(t*d*.267,y+.142,-.239,d*.318,.223,.137,j%2?bronzed:iron)
        if(fine)for(let v=0;v<5;v++)card(t*d*.267+(v-2)*.25,y+.126,-.156,.153,.085,v%2?gold:pale)
      }
   }
   if(main){
     // Recessed fanlight over the market doorway.
     for(let j=0;j<15;j++){
       const pt=(t,r,q)=>[r*cos(t*PI/15),4.195+sin(t*PI/15)*r*.893,q]
       face(pt(j,d*.426,.161),pt(j,d*.386,.158),pt(j+1,d*.386,.158),pt(j+1,d*.426,.161),j%2?bronzed:gold)
       if(j%2===0)R(0,4.195,.143,...pt(j,d*.395,.143),.039,bronzed,5)
     }
   }
   if(index%3!==0&&!main){
     B(0,3.23,.759,d,.085,1.498,black,0,.386)
     B(0,2.801,1.456,d,.327,.101,black)
     sign(index%2?6:7,0,2.792,1.515,d*.932,.293)
     for(let t of S)B(t*d*.477,2.771,.797,.037,.043,1.303,bronze)
   }else if(main){
     cap(0,3.292,.713,d,.109,1.533,bronzed)
     cap(0,3.271,1.467,d,.224,.146,iron)
     sign(id===10?10:11,0,3.261,1.55,d*.763,.242)
     for(let t of S)R(t*d*.416,4.482,.19,t*d*.416,3.35,1.378,.025,gold,6)
   }
 }
 function toy(){
   const p=[[-115.3,-101.3],[-76.7,-101.4],[-76.7,-83],[-109.3,-83],[-109.3,-79.9],[-115.9,-79.9],[-115.9,-61.2],[-43.1,-61.4],[-43.15,-102.6],[-50.4,-121.9],[-127.5,-121.8],[-127.5,-121.3],[-131.6,-121.3],[-131.5,-91.5],[-125.9,-91.6],[-126,-93.6],[-115.3,-93.6]]
   const market=near&&window.CityEataly
   ring(p,market?10.284:near?6.71:-.36,57.2,market?k.finish('limestone'):buff,gray)
   // The low block in the courtyard spans the marketplace. Leave its
   // lower floor open where the grocery counters pass under the glass.
   B(-96,market?13.436:9.92,-92.25,38.7,market?13.078:20.11,18.62,granite)
   B(-63.2,61.59,-91.9,15.4,9.02,22.4,khaki)
   B(-100.84,59.571,-74.1,16.25,4.75,12.9,pewter)
   B(-125,59.57,-109.2,12.96,4.77,12.6,khaki)
   B(-60.71,59.55,-105.8,21,4.88,5.89,gray)
   if(far)return
   if(market)phases(function toyRear(){
     walls(0,6);walls(10,p.length)
     B(-115.89,5.138,-86.75,.176,10.472,13.704,granite)
   },function fifthAvenueBuilding(){market.exterior(local)},toyRoof)
   else if(near)phases(function toyCourtyard(){walls(0,6)},
     function southCorner(){walls(6,7,0,6)},function toySouth(){walls(6,7,6)},
     function toyBroadway(){walls(7,8)},function northCorner(){walls(8,9)},
     function toyNorth(){walls(9,10,0,6)},function toyReturns(){walls(9,10,6);walls(10,p.length)},toyRoof)
   else walls(0,p.length)
   function walls(first,last,from=0,to=Infinity){
   for(let j=first;j<last;j++){
    let front=j===6||j===7||j===8||j===9
    seam(p[j],p[(j+1)%p.length],w=>{
     if(w<.08)return
     if(!front){
       if(market){
         if(j>=5&&j!==16)B(0,5.076,.01,w,10.495,.158,granite)
       }else if(near)B(0,3.143,.01,w,7,.158,granite)
       if(w<12)return
       for(let i=0;i<floor(w/3.16);i++)for(let t=0;t<8;t++)sign(22,(i+.5-floor(w/3.16)*.5)*3.16,24+t*4.21,.04,2,2.86)
       return
     }
     const n=[12,7,3,13][j-6],W=w/n
     const band=(y,h,d,c)=>cap(0,y,.058,w+.23,h,d,c)
     if(from===0){
     band(7.039,.699,.831,pale);band(14.43,.49,.694,light)
     band(43.817,.364,.653,khaki);band(51.57,.523,.672,light)
     band(56.03,.442,.984,buff);band(56.63,.779,1.342,light);band(57.16,.389,1.69,khaki)
     if(near)for(let h of [7.564,13.984,15.19,44.12,52.017,55.5])band(h,.172,1.065,light)
     }
     for(let i=from;i<min(n,to);i++){
       let x=(i+.5-n*.5)*W
       if(near){
         G(x,0,0,0,()=>portal(W,j===7&&i===2?10:5,i))
         for(let end of i?[-1]:[-1,1]){
            let u=x+end*W/2
            if(i===0&&end===1)u+=w-W
            B(u,3.22,-.178,W*.156,7.147,.962,buff)
            for(let [y,h,d] of [[.612,1.211,.88],[1.243,.131,1.072],[6.277,.41,1.04],[6.617,.251,1.212]])cap(u,y,.087,W*.19,h,d,light)
            for(let t=1;t<9;t++)card(u,1.231+t*.525,.312,W*.149,.034,khaki)
            cap(u,10.615,.049,.847,7.35,.584,light)
            cap(u,29.55,.035,.568,29.216,.27,buff)
            cap(u,47.778,.05,.721,7,.48,light)
         }
       }else sign(i%2+24,x,3.647,.08,W*.794,6.438)
       for(let f=0;f<12;f++){
         const y=f<2?8.924+3.563*f:16.963+(f-2)*3.999
         if(near)cap(x,y-1.436,.129,W*.813,.153,.427,light)
         for(let t of S){
           const u=x+t*W*.196
           sign(20+(i*3+f+(t<0?2:0))%4,u,y,.061,W*.344,f===0?2.446:2.759)
           if(fine&&f<2){
             cap(u,y,.086,.056,2.75,.122,bronze)
             cap(u,y+.163,.086,W*.344,.072,.129,bronze)
           }
         }
       }
       if(fine){
        for(let t=0;t<4;t++)cap(x+W*(t-1.5)/4,55.85,.327,.423,.58,.518,light)
        for(let t=0;t<9;t++){
          const arc=(j,r)=>[x+r*cos(j*PI/9),50.137+sin(j*PI/9)*r*.67,.263]
          face(arc(t,W*.383),arc(t+1,W*.383),arc(t+1,W*.417),arc(t,W*.417),light)
        }
       }
     }
    })
   }
   }
 }
 function toyRoof(){
   // Small rooftop ventilators and screened plant around the open courtyard.
   for(let [x,z,y,n] of [[-110,-112,57.2,5],[-88,-112,57.2,3],[-85,-73,57.2,3],[-64,-93,66.1,2],[-121,-100,57.2,2]]){
     for(let i=0;i<n;i++){
       let u=x+3.671*i
       B(u,y+1.033,z,3.09,2.063,4.289,pewter)
       B(u,y+2.08,z,3.273,.183,4.453,slate)
       for(let t of S){
         column(u,z+t,1.021,y+2.16,y+2.308,gray,9)
         card(u,y+1.083,z+t*2.155,2.708,1.43,slate,t<0?PI:0)
       }
     }
   }
   // SERRA's long glazed roof and vine-covered dining canopy.
   B(-49.4,57.451,-90.6,10.09,.431,27.794,granite)
   for(let s of S){
     B(-49.4+2.41*s,61.541,-90.6,5.125,.114,26.89,sky,0,0,-s*.283)
     for(let j=-6;j<=6;j++){
       B(-49.4+2.41*s,61.627,-90.6+j*2.214,5.125,.15,.116,pewter,0,0,-s*.283)
       B(-49.4+4.82*s,59.28,-90.6+j*2.214,.135,3.12,.135,pewter)
       B(-49.4+4.61*s,58.05,-90.6+j*2.214,.673,.86,2.181,leaf)
     }
   }
   sign(19,-49.36,60.462,-77.139,5.3,.564)
   for(let j=0;j<6;j++)B(-80-j*5.34,20.14,-92.1,.09,.4,17.77,blue)
   B(-94.63,20.02,-92.16,30.51,.185,15.78,sky)
   // Fifth Avenue sidewalk clock. Two opposing dials on a cast iron standard.
   if(near&&window.CityEataly?.sidewalkClock)window.CityEataly.sidewalkClock(local)
   else G(-37.8,0,-88,0,()=>{
    lathe(0,0,[[.46,0],[.465,.19],[.367,.26],[.304,1.292],[.406,1.419],[.161,1.57],[.158,3.8],[.39,3.97],[.29,4.22]],12,iron)
    for(let y of [.31,1.325,1.50,3.65,3.73,3.99])column(0,0,y<1.4?.374:y>3.94?.389:.197,y,y+.048,gold,12)
    R(0,4.956,-.192,0,4.956,.192,.952,iron,22)
    for(let s of S){
     sign(29,0,4.956,.201*s,1.791,1.791,s>0?0:PI)
     for(let j=0;j<10;j++)G(0,4.956,0,0,()=>B(.94*sin(tau*j/10),.94*cos(tau*j/10),s*.191,.08,.083,.043,gold))
    }
    B(0,5.942,0,1.594,.283,.338,iron);sign(12,0,5.954,.177,1.546,.224);sign(12,0,5.954,-.177,1.546,.224,PI)
    k.sphere(0,6.229,0,.157,.211,.158,gold)
   })
 }
 function clockTower(){
  // 75 by 85 foot plan. The taller elevations have four rows of
  // hooded dormers 4/3/2/1, the two shorter ones 3/2/1/1. See LPC 1530.
  G(151.4,drop(138.72,-111.59),-110.75,0,()=>{
   const limestone=0xdad4c5,quoin=0xc1b7a4,shadow=0x3e4243
   const clock=120.19,top=139.37
   const edition=!far&&window.EditionHotel
   if(edition)edition.shell(local,top,limestone)
   else B(0,(top-2)/2,0,25.76,top+2,21.763,limestone)
   B(0,145.514,0,21.18,12.871,17.314,shadow)
   B(0,153.234,0,24.014,3.913,20.088,limestone)
   B(0,162.256,0,20.451,14.489,16.812,pale)
   for(const [y,w,d,h,c] of [
     [20.69,26.09,22.036,.364,quoin],[132.195,26.434,22.241,.443,pewter],
     [139.157,26.507,22.536,.763,quoin],[151.49,25.275,21.417,.558,limestone],
     [155.155,25.793,21.973,.829,quoin],[169.06,21.405,17.749,.766,pewter],
     [170.067,20.856,17.336,.414,pale],[195.101,8.007,7.694,.46,pewter],
     [197.819,9.201,8.712,.687,limestone]])B(0,y,0,w,h,d,c)
   // Four sloping roof planes, independent joints, dormers and corner ribs.
   const y0=169.361,y1=195.23,high=y1-y0
   const rw=(i,h)=>(i%2?8.512:10.224)*(1-h)+h*(i%2?3.422:3.827)
   const roofFace=i=>G(0,0,0,i*PI/2,()=>{
     const point=(u,h,d=0)=>[u*rw(i,h),y0+high*h,rw(i+1,h)+d]
     face(point(-1,0),point(1,0),point(1,1),point(-1,1),0xc1b498)
     if(far)return
     R(...point(-1,0),...point(-1,1),.223,light,5)
     if(near)for(let j=1;j<13;j++){
       let t=j/13
       face(point(-1,t,.017),point(1,t,.017),point(1,t+.0028,.017),point(-1,t+.0028,.017),granite)
       const count=round(rw(i,t)*.649)
       for(let q=1;q<count;q++){
         const u=q/count*2-1
         face(point(u,t-.075,.022),point(u+.012,t-.075,.022),point(u+.012,t,.022),point(u,t,.022),quoin)
       }
     }
     for(let row=0;row<5;row++){
       const count=max(1,(i%2?3:4)-max(0,row-1)),t=.072+row*.179
       const [_,y,z]=point(0,t,.495)
       for(let j=0;j<count;j++){
          const x=(j+.5-count*.5)*3.728
          B(x,y,z-.464,1.826,2.177,1.063,pale)
          card(x,y,z+.091,1.12,1.707,blue)
          if(row){
            R(x,y+.942,z-1.16,x,y+.942,z+.139,.94,limestone,12)
            R(x,y+.942,z+.156,x,y+.942,z+.189,.543,shadow,10)
          }
          if(near)cap(x,y-.907,z+.152,2.029,.158,.269,quoin)
       }
     }
   })
   B(0,196.436,0,6.824,2.481,6.307,quoin)
   lathe(0,0,[[3.374,198],[3.455,203.884],[3.877,204.13],[3.622,204.756],[2.793,206.877],[1.276,208.139],[.883,208.444],[.848,210.991],[.235,211.62],[.076,213.36]],8,gold)
   if(!far){
     for(let i=0;i<8;i++){
       let a=PI*i/4,x=sin(a),z=cos(a)
       B(x*3.281,205.623,z*3.281,.749,.987,.267,0x925a1e,a)
     }
     lathe(0,0,[[3.763,198.074],[3.721,198.65],[2.941,198.89]],8,limestone)
     // The tall peristyle remains open between each of the eight piers.
     column(0,0,3.482,198.65,203.55,shadow,8)
     lathe(0,0,[[3.573,203.538],[4.018,203.82],[3.857,204.112]],8,limestone)
     for(let j=0;j<8;j++)G(0,0,0,PI*j/4,()=>B(0,201.118,3.751,.621,5.476,.462,pale))
   }
   const side=i=>G(0,0,0,i*PI/2,()=>{
     const w=i%2?21.763:25.76,z=(i%2?25.76:21.763)*.5
     const pitch=(w-2.23)/5,ww=pitch*.71
     if(!edition&&!far&&i>=2){
       // Extension of the gray granite plinth. The hotel faces 24th Street.
       const front=i===2,base=front?0:1.33
       B(0,.495,z,w-.04,2.04,.138,0x948e83)
       for(let j=-1;j<=1;j++){
         const x=j*w*.265,width=w*.213,lobby=front&&j===0,floor=lobby?0:base+.141
         const y=(floor+6.176)*.5,h=6.176-floor
         B(x,y,z+.083,width+.221,h+.222,.233,granite)
         sign(lobby?25:22+(j+1)%2,x,y,z+.219,width,h)
         for(let s of [-1,1])B(x+s*width*.499,y,z+.24,.102,h,.161,pewter)
         if(near){
           for(let s of [-1,1])B(x+s*width*.174,y,z+.235,.082,h,.133,pewter)
           B(x,4.241,z+.227,width,.105,.132,pewter)
           B(x,y,z+.291,width,h,.025,m.glass)
           if(lobby)for(let s of [-1,1]){
             B(x+s*.792,1.482,z+.341,1.493,2.974,.087,black)
             sign(20,x+s*.792,1.493,z+.393,1.315,2.603)
             B(x+s*.144,1.407,z+.491,.053,.677,.094,gold)
           }
         }
       }
       if(front){
         B(0,3.479,z+1.418,7.772,.431,2.953,black)
         sign(13,0,3.468,z+2.904,5.441,.407)
         for(let t of S)R(t*3.414,5.615,z+.223,t*3.414,3.669,z+2.768,.035,iron,5)
       }
     }
     if(!far)for(let floor=2;floor<=28;floor++){
       if(i===0&&floor<12||i===1&&floor<13||edition&&floor===2)continue
       const y=floor<6?8.069+(floor-2)*3.597:23.097+(floor-6)*4.852
       if(floor>=25&&floor<=27){
         for(let t of S){
           const x=t*w*.33
           sign(21+(floor%3),x,y,z+.062,2.857,2.653)
           card(x,y,z+.088,.143,2.765,pale)
         }
         continue
       }
       for(let j=-1;j<=1;j++){
         if(edition&&floor===23&&(i===3&&j>=0||i===0&&j===-1))continue
         const x=j*w*.271,width=w*.214,h=floor<6?2.446:2.907
         sign(20+(floor+i+j+1)%4,x,y,z+.07,width,h)
         for(let t of S)card(x+t*width*.169,y,z+.103,.146,h+.087,quoin)
         if(near&&floor<15)cap(x,y-h/2-.046,z+.118,width+.16,.124,.276,pewter)
       }
     }
     if(edition)edition.dial(local,z,clock)
     else {
     // Blue tiled rim around the 26½-foot dial. Keep the park's hand-painted clock face.
     R(0,clock,z-.015,0,clock,z+.244,4.465,0x428188,near?40:18)
     if(!far)sign(29,0,clock,z+.278,8.164,8.164)
     else R(0,clock,z+.258,0,clock,z+.294,4.036,pale,14)
     // Match the painted hands and hub at the atlas time. The metal
     // silhouette stays legible even when the numerals reach a low mip.
     for(const [a,h,d] of [[.927,2.31,.39],[-1.046,3.435,.465]]){
       B(-sin(a)*(h-.472)*.5,clock+cos(a)*(h-.472)*.5,z+d,.301,h+.472,.086,0x241f19,0,0,a)
     }
     if(!far)R(0,clock,z+.503,0,clock,z+.624,.323,bronzed,10)
     }
     if(!far){
       for(let j=0;j<10;j++){
         const x=(j-4.5)*pitch*.5
         sign(22,x,134.194,z+.071,1.149,2.298)
         sign(20,x+(j%2?-.248:.248),137.172,z+.071,1.117,2.225)
       }
       for(let t of S)cap(t*w*.406,77.27,z+.021,.174,111.79,.188,quoin)
     }
     const q=z-.393
     for(let j=-2;j<=2;j++){
       const x=j*pitch,r=ww*.5,cy=149.069
       B(x,139.998,q-.197,pitch+.013,1.271,.792,pewter)
       if(!far){
         sign(20+(j+2)%4,x,144.561,q-1.999,ww,8.073)
         for(let s of S)B(x+s*(ww*.5-.081),144.854,q-.601,.144,8.496,1.181,quoin)
         for(let a=0;a<10;a++){
           const arc=(l,r)=>[x+r*cos(PI*l/10),cy+r*sin(PI*l/10),q+.07]
           const A=arc(a,r),D=arc(a+1,r)
           face(A,[A[0],151.374,q+.07],[D[0],151.374,q+.07],D,limestone)
           if(near){
             face(A,D,[D[0],D[1],q-.921],[A[0],A[1],q-.921],buff)
             face(arc(a,r+.027),arc(a,r+.183),arc(a+1,r+.183),arc(a+1,r+.027),light)
           }
         }
         sign(23,x,153.293,q+.076,1.63,2.12)
         if(near)for(let r=-3;r<=3;r++)card(x+r*.397,140.18,q+.221,.121,.742,light)
       }
     }
     for(let j=-2.5;j<=2.51;j++)B(j*pitch,145.217,q-.612,pitch-ww+.071,11.874,1.346,limestone)
     B(0,155.717,q-.077,w-.376,.321,.58,pewter)
     if(!far)for(let t=0;t<4;t++){
       const n=i%2?2:3
       for(let j=0;j<n;j++){
         let x=(j+.5-n/2)*4.333,y=157.526+t*3.104,d=(i%2?10.226:8.408)
         sign(20+(j+t)%4,x,y,d+.067,2.988,2.365)
         card(x,y,d+.084,.144,2.424,quoin)
       }
     }
   })
   // Queue both face groups after all synchronous work on the crown,
   // preserving vertex and material order when the kit yields.
   if(far)for(let i=0;i<4;i++){roofFace(i);side(i)}
   else phases(...[0,1,2,3].map(i=>function clockDormers(){roofFace(i)}),
               ...[0,1,2,3].map(i=>function clockFace(){side(i)}))
  })
 }
 const greyPlanter=0x8c8376
 // Keep texture allocation synchronous so constructors can wire their
 // material uniforms. Order the CPU paint work before any geometry
 // consumes the image, even when a painter adds child stages of its own.
 const paintAtlas=(w,h,draw,cpu)=>k.tex(w,h,(ctx,W,H)=>phases(draw.bind(null,ctx,W,H)),cpu)
 const local={k,b,lod,near,far,fine,m,rnd,T,B,G,R,pose,flat,front,temp,vec,drop,sign,cap,card,face,ring,lathe,column,seam,fixed,origin,dogrun,apron,beds,plazaPoles,X,Z,A,greyPlanter,iron,black,blue,onyx,red,bronze,copper,gold,khaki,bronzed,granite,gray,light,buff,pale,bone,slate,pewter,lime,wood,soil,leaf,pine,board,sky}
 local.paintAtlas=paintAtlas;local.phases=phases
 const {shack}=window.MadisonShack(local)
 const {pools}=window.MadisonWater(local)
 const {monument,worth}=window.MadisonMonuments(local)
 const {table,publicPlaza,chairs,cafe}=window.MadisonCafe(local)
 const {furniture}=window.MadisonFixtures(local)
 const {planting}=window.MadisonGardens(local)
 const {dogs}=window.MadisonRun(local)
 G(X,0,Z,A,()=>{
   const parts=[toy,clockTower,shack,worth,cafe]
   if(!far)parts.push(function ground(){
     window.MadisonPaving?.entry?.(local)
     ring(apron,-.207,.032,khaki,window.MadisonPaving?.gravel?.(k)||m.gravel)
   },pools,dogs,function memorials(){
     monument(48.65,-238.4,.01,14);monument(33,-80,-.821,15);monument(104,-70,.87)
   },function gardenEdges(){window.MadisonEdges(local)},planting,publicPlaza)
   if(near)parts.push(chairs,furniture)
   phases(...parts)
 })
}
window.Landmarks||={}
window.Landmarks.madisonSquare={phased:true,phaseMid:true,label:'Madison Square Park',bins:['1016740','1015583','1016741'],north:29,lon:-73.9887004886,lat:40.7422471886,w:337,depth:289,h:213.36,
 maskTree(x,z){return window.MadisonTreeMask?.(x,z)||(x+229.22734376260587)**2+(z+2501.3894843717276)**2<10.89||(x+191.2)**2+(z+2368.5)**2<.148||(x+195.7)**2+(z+2362.8)**2<.148},
 park:{origin,promenades,turf:[-296,-2538,-148,-2321],
    grass(u,v){
      if(u< -12||u>110||v< -269||v> -65)return false
      if(v>-132&&u>32&&u<94)return false
      if(v>-207&&u<21)return false
      if((u-50.55)**2+(v+221.55)**2<7.62**2)return false
      return !Number.isFinite(walk(u-offset[0],v-offset[1]))
    },beds,fixed,apron,dogrun,angle:A,local:(x,z)=>CityGeo.rotate(x-X,z-Z,-A)},
 init(k,b){
    offset=CityGeo.rotate(b.x-X,b.z-Z,-A)
    // The store owns its doorway clearances and the rest of this lot
    // while its module is present. Legacy previews keep the footprint.
    this.ignoreBins=window.CityEataly?['1015583']:[]
    if(window.EditionHotel)this.ignoreBins.push('1016741')
    window.MadisonFixtures?.init?.(k,b)
    window.MadisonOrder?.init(offset)
 },walk,block,build,prepareView(group,eye,site){window.MadisonOrder?.draw(group,eye,site)}}
})()
