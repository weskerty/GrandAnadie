// Madison Square Park café and Flatiron North. Local +z is a sitter's gaze.
// Geometry and printed items drawn here. Visual cues from park seating in
// https://www.corner.inc/place/8587 and the NYC Flatiron plaza reference
// https://patch.com/new-york/new-york-city/report-mixed-use-flatiron-nomad-neighborhoods-thrive
// Folding chair form after https://www.fermob.com/us/chaise-bistro-chaise-metal.html
// Seasonal container finish and the gelato window are inspired by
// https://www.eataly.com/us_en/stores/nyc-flatiron/news/flatiron-kiosk
;(()=>{
const {PI,cos,sin,round}=Math,S=[-1,1]
const parasols=[[-13.668,-65.54],[-13.667,-71.286],[-13.668,-77.032],[-13.667,-82.778],[-13.668,-88.524],[-13.668,-94.27],[2.436,-64.426],[1.196,-69.98]]
const tables=[],seats=[],obstacles=[]
// South plaza, local to the Flatiron footprint. Keep the original park
// chair indices stable for the shared seating and path systems.
const southSeats=[],southTables=[],deck=.013
const southPoles=[[-1.84,-30.33],[4.89,-30.65],[1.2,-24.23],[3.88,-17.61],[7.71,-10.82],[11.96,-5.68],[14.76,.12]]
const containers=[[-3.91,-33.02],[-1.46,-33.38],[4.03,-33.29],[6.83,-33.27],[8.57,-32.68],[9.69,-29.91],
 [10.69,-26.59],[11.98,-23.35],[13.14,-19.86],[14.34,-16.57],[15.72,-13.24],[16.83,-9.76],
 [17.92,-6.2],[18.51,-2.68],[18.52,.67],[18.09,3.91],[17.19,5.87]]
// Three timber benches stand between individual tubs. The central break
// beside the café and the entire outer footway stay open.
const southBenches=[[12.535,-21.631,-1.226],[14.991,-14.867,-1.183],[18.409,-1.011,-1.565]]
const southSkin=[[-5.73,-34.92],[8.76,-34.92],[10.65,-32.09],[20.321,-7.31],[20.48,4.12],[18.516,7.951],[13.791,7.951]]
const plate=[9.49,-20.231,-1.173]
const gelateria=[-13.32,-103.9,.298]
const northSkin=[[-19.384,-117.407],[-12.875,-117.407],[-8.913,-108.91],[-6.18,-101.31],
      [-4.932,-97.1],[5.33,-61.39],[5.149,-60.57],[-18.173,-60.47],
      [-19.125,-61.132],[-19.54,-84.37],[-19.69,-91.384]]
function barista(t){
   const [u,v,a]=gelateria,x=.469*t,z=.706*t
   return {x:u+x*cos(a)+z*sin(a),z:v+z*cos(a)-x*sin(a),yaw:t<0?a+PI:a,y:.157,setback:.417}
}
const sand=[[42.68,-106.58],[46,-105],[51,-99],[47,-100.4],[52.1,-105.4],[41.9,-102.2],[45.7,-96.5],[43,-98.6],[49.6,-103.8],[53.8,-101.5],[54.3,-97.4],[55.4,-93.7],[58.2,-95.5],[63.3,-91.4],[66.08,-88.42],[70.2,-88.4],[63.5,-86.6],[64,-83.06],[72.3,-82.9],[69.8,-85.1],[73.6,-86.1],[75.9,-81.9],[77.8,-79],[71.6,-78.9],[74.9,-77.2],[68.68,-78.06]]
// Clear of the paths, trunk collars and service approaches. Coordinates
// refer to the same gravel apron as sand. Retain stable pair seeds in the
// adjoining South Plaza when extending the court.
const court=[[60.85,-94.12,1.52],[62.06,-89.17,-.57],[56.75,-100.75,.79],
 [66.93,-82.17,1.76],[70,-81.07,2.71],[57.44,-92.16,1.403],[66.49,-85.98,-.81],
 [51.65,-96.67,2.16],[58.82,-88.94,.225],[74.34,-84.37,.76]]
const north=[[39,-220],[62,-225],[45,-211],[61,-216],[42,-226],[55,-211],[57,-230]]
const plaza=[[-7.68,-91],[-6,-81],[-7,-76],[-5,-71],[-1,-64],[-6,-63],[-43,-167],[-46,-172],[-42,-177],[-51,-178]]
const festoon=[[42,-110],[47,-94.825],[55,-108.871],[54,-93.321],[57,-100.355],[81,-79.89],[64,-99],[62,-95],[76,-75.66],[59,-92.61]]
const pots=[[-15,-60],[-7,-60],[0,-62],[-16.667,-72],[-16.667,-82.7],[-15,-97],[-14,-111],[-46,-164],[-41,-165],[-56,-177]]
// North apron perimeter. Coordinates in the local survey frame. These
// breaks keep the two braided footpaths, newsstand, signals and painted
// lane clear. The two narrow islands at either end of the crossing are
// intentionally left unplanted. See research/flatiron.md.
const northEdge=[
 // Fifth Avenue. The gap between 95 and 86 is the newsstand.
 [-20.046,-111.33,3],[-20.088,-109.71,0],[-20.025,-105.61,5],
 [-19.994,-101.84,4],[-20.016,-98.4,1],[-19.984,-95.53,0],
 [-19.945,-84.023,2],[-19.861,-78.283,1],[-19.77,-72.352,0],
 [-19.692,-66.31,3],[-19.638,-64.85,5],[-19.6,-62.99,4],
 // Broadway. The east curb follows the old skew to Fifth.
 [-7.65,-106.03,1],[-6.55,-102.91,0],[-5.65,-99.9,4],
 [-4.71,-96.55,1],[-3.89,-93.73,5],[-3.04,-90.78,3],
 [-1.73,-86.02,2],[-.12,-81.48,0],[1,-77.74,1],
 [2.23,-73.99,4],[3.45,-69.725,0],[4.64,-65.42,5],[5.81,-61.051,2]
]
const rng=i=>{const f=sin(252.415+i*66.396)*73.887;return f-Math.floor(f)}
function place(x,z,y,a,south=false){
 const i=south?tables.length+southTables.length:tables.length
 const seatId=south?i-court.length:i
 if(a===undefined)a=PI*rng(seatId*12.234)
 const pair=[]
 for(let s of S){
    const k=seatId*2+(s+1)/2,u=(rng(k*41)-.5)*.096,v=s*(.607+rng(k*.31)*.133),r=(s>0?PI:0)+(rng(k)-.5)*.251
    pair.push([u,v,r])
    const row=[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a),a+r,y+.444]
    if(south){
      southSeats.push(row)
      obstacles.push([row[0],row[1],.327])
    }
    else seats.push(row)
 }
 obstacles.push([x,z,.447])
 const record={x,z,y,a,i,pair,south}
 if(south)southTables.push(record)
 else tables.push(record)
}
for(let [x,z] of sand)place(x,z,.032)
for(let [x,z] of north)place(x,z,0)
for(let [x,z] of parasols){
 obstacles.push([x,z,.141])
 for(let s of S)place(x+s*.906,z+s*.327,x<0?.041:.007,.076+s*.313)
}
for(let [x,z] of plaza)place(x,z,.007)
for(let [x,z,a] of court)place(x,z,.032,a)
for(let [x,z] of southPoles){
 obstacles.push([x,z,.159])
 for(const s of S)place(x+s*.998,z-s*.26,deck,-.05+s*.212,true)
}
for(let [x,z] of [[6.97,-26.79],[3.13,-20.81],[11.34,-13.53],[15.32,-6.09],[15.86,3.661]])place(x,z,deck,undefined,true)
for(let [x,z] of containers)obstacles.push([x,z,.712])
for(const [x,z,a] of southBenches)for(let j=-2;j<=2;j++)obstacles.push([x+.296*j*cos(a),z-.296*j*sin(a),.334])
for(let [x,z] of festoon)obstacles.push([x,z,.154])
for(let [x,z] of pots)obstacles.push([x,z,.61])
for(let [x,z,t] of northEdge)obstacles.push([x,z,t===4?.668:.704])
// A small grid keeps the hot movement path independent of the number of
// tables. A player can step close to a chair without catching on its legs.
const bins=new Map()
for(let [x,z,r] of obstacles){
 for(let i=Math.floor((x-r)/4);i<=Math.floor((x+r)/4);i++)
 for(let j=Math.floor((z-r)/4);j<=Math.floor((z+r)/4);j++){
   const key=i*100+j
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push([x,z,r*r])
 }
}
const block=(x,z)=>{
 if(x< -57||x>83||z< -232||z>7)return false
 if(z> -59){
   if(x< -6||x>21)return false
   if(z>-25&&z< -15){
     const [X,Z,A]=plate,u=(x-X)*cos(A)-(z-Z)*sin(A),v=(x-X)*sin(A)+(z-Z)*cos(A)
     if(Math.abs(u)<3.119&&v> -1.392&&v<(Math.abs(u)<2.269?1.664:1.389))return true
   }
 }
 const b=bins.get(Math.floor(x/4)*100+Math.floor(z/4))
 if(b)for(let j=0;j<b.length;j++){
    const p=b[j]
    if((p[0]-x)**2+(p[1]-z)**2<p[2])return true
 }
 return false
}
window.MadisonCafe=function({k,paintAtlas=k.tex,phases=(...steps)=>steps.forEach(f=>f()),near,far,fine,m,rnd,T,B,G,R,pose,flat,vec,sign,card,face,ring,lathe,column,
   greyPlanter,iron,black,onyx,bronze,bronzed,light,buff,pale,bone,slate,pewter,wood,soil,leaf,sky}){
 const {floor,round,abs,hypot}=Math,tau=2*PI
 const pack=(points,ids,uv)=>{
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ids)
   g.computeVertexNormals()
   return g
 }
 function supplies(){
   if(m.cafe)return m.cafe
   // All paper, menu cards, printed order slips and sewn side labels
   // fit in a single small rectangular texture.
   const sheets=paintAtlas(512,768,function printedMenus(c){
     const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     const ink='#35473d',wheat='#fff2cf'
     const word=(x,y,label,size,w,col=ink,style='bold')=>{
       c.textAlign='center';c.textBaseline='middle';c.font=style+' '+size+'px Arial'
       c.fillStyle=col;c.fillText(label,x,y,w)
     }
     const text=(x,y,a,b)=>{word(x+56,y,a,11,104);word(x+127,y,b,11,23)}
     box(0,0,512,512,'#f2efe5')
     word(77,17,'MADISON SQUARE',16,146)
     word(77,42,'Order 102',21,132)
     box(8,59,136,2,ink)
     text(7,77,'BEEF BURGER','1')
     text(7,94,'CRINKLE FRIES','1')
     text(7,111,'LEMONADE','1')
     box(8,127,136,1,ink)
     for(let i=0;i<47;i++)box(12+i*2.74,145,1+(i%3)*.461,23,'#302e29')
     word(76,184,'THANK YOU',14,128)
     box(159,0,199,196,'#fcf7e9')
     for(let y=8;y<195;y+=24)for(let x=167;x<350;x+=26){
        c.fillStyle='#749869'
        c.beginPath();c.arc(x,y,5.5,PI,2*PI);c.fill()
        box(x-5.6,y+1,11.2,2,'#749869');box(x-4.8,y+4,9.6,1.5,'#749869')
     }
     box(361,0,151,196,ink);word(436,36,'PICK UP',24,132,wheat)
     word(436,93,'102',65,126,wheat)
     word(436,155,'TABLE',21,120,wheat)
     for(let j=0;j<2;j++){
       const x=256*j
       box(x,200,256,312,j?'#322524':'#8c2720')
       for(let i=0;i<4;i++)box(x+8,208+289*(i%2),240,2,wheat)
       word(x+128,234,j?'ESPRESSO':'GELATO',34,209,wheat)
       const labels=j?['Caffè','Cappuccino','Caffè latte','Americano','Caffè freddo','Cioccolato']:['Pistacchio','Vaniglia','Stracciatella','Nocciola','Cioccolato','Fragola']
       labels.forEach((n,i)=>{
          word(x+103,282+30*i,n,18,133,wheat,'normal')
          word(x+206,282+30*i,(3+i%3)+'.50',16,47,wheat)
       })
       word(x+127,477,'E A T A L Y',16,174,wheat)
     }
     const rand=k.rng(54171)
     for(let i=0;i<5;i++){
       const Y=512+i*51
       const g=c.createLinearGradient(0,Y,0,Y+51)
       g.addColorStop(0,'#f1b467');g.addColorStop(.4,'#97643f');g.addColorStop(1,'#321b11')
       box(0,Y,512,51,g)
       let x=3
       for(let j=0;j<35;j++){
         const height=22+4*(j%4),w=11+rand()*5
         const color=['#723c23','#b77d49','#9a2420','#353c28','#d39347','#ccb179'][floor((j+i*4)/5)%6]
         box(x-1,Y+41-height,w+1,height+4,'#472516')
         box(x,Y+42-height,w,height,color)
         if(j<14)box(x+w*.312,Y+35-height,w*.379,8,color)
         box(x+1,Y+45-height,w-2,2,wheat)
         box(x+2,Y+52-height,w-4,9,'#efe0be')
         box(x+3,Y+54-height,w-6,1,'#85473e')
         box(x+4,Y+57-height,w-8,2,ink)
         x+=w+2
       }
       box(0,Y+42,512,5,'#432516')
       box(0,Y+47,512,3,'#ffe494')
     }
   })
   const print=new T.MeshStandardMaterial({map:sheets,roughness:.662,side:T.DoubleSide})
   const lit=new T.MeshBasicMaterial({color:0xffefd6,toneMapped:false})
   lit.userData.noShadow=true
   const ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:k.tex(96,96,c=>{
     const g=c.createRadialGradient(48,48,0,48,48,48)
     g.addColorStop(0,'#1c1914cf');g.addColorStop(.29,'#18160e90');g.addColorStop(.51,'#1b18125b');g.addColorStop(.8,'#15181219');g.addColorStop(1,'#1d170e00')
     c.fillStyle=g;c.fillRect(0,0,96,96)
   }),opacity:.748})
   ao.userData.noShadow=true
   const paper=[[0,0,153,195],[160,1,197,194],[362,0,149,196],[0,201,256,310],[256,201,256,310],[0,512,512,256]].map(([x,y,w,h])=>{
      const g=flat.clone(),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(x+1+(w-2)*uv.getX(i))/512,1-(y+1+(h-2)*(1-uv.getY(i)))/768)
      return g
   })
   const fabric=new T.MeshStandardMaterial({map:paintAtlas(256,256,function parasolWeave(c){
      const rand=k.rng(520821)
      const g=c.createLinearGradient(0,0,256,0)
      g.addColorStop(0,'#c58828');g.addColorStop(.023,'#ffca45');g.addColorStop(.277,'#f9c21d')
      g.addColorStop(.67,'#fabc18');g.addColorStop(.977,'#efac15');g.addColorStop(1,'#da9623')
      c.fillStyle=g;c.fillRect(0,0,256,256)
      for(let j=0;j<1803;j++){
        c.fillStyle=j%2===0?'#ffe28a2c':'#975b1431'
        c.fillRect(rand()*256,rand()*256,.69,.69)
      }
      for(let x of [4,251])for(let j=0;j<62;j++){
         c.fillStyle='#9d6c39';c.fillRect(x,j*4,.791,2.12)
         c.fillStyle='#ffe774';c.fillRect(x+1,j*4,.83,2.04)
      }
   }),side:T.DoubleSide,roughness:.902,emissive:0x7f4209,emissiveIntensity:.397})
   const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.496,metalness:.093,side:T.DoubleSide})
   const grass=paintAtlas(128,256,function cafeTurf(c){
     c.fillStyle='#586834';c.fillRect(0,0,128,256)
     let r=k.rng(52801)
     for(let i=0;i<6600;i++){
       c.fillStyle=['#acc86b','#92ae43','#749646','#839832','#9fba50','#a4c353','#607239','#414d25'][i%8]
       c.fillRect(128*r(),256*r(),.711+r()*.932,.819+r()*5.3)
     }
   })
   grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(.982,.496)
   const turf=new T.MeshStandardMaterial({map:grass,roughness:.934})
   const ready={paper,print,lit,ao,fabric,paint,turf}
   phases(function cafeMaterials(){m.cafe=ready})
   return ready
 }
 const assets=!far&&supplies()
 function graphic(i,x,y,z,w,h,a=0,p=0,r=0){
    pose.makeRotationFromEuler(new T.Euler(p,a,r,'YXZ')).scale(vec.set(w,h,1)).setPosition(x,y,z)
    k.add(assets.paper[i],assets.print,pose)
 }
 const shadow=(x,z,y,w,h)=>k.plane(x,y,z,w,h,assets.ao,0,-PI/2)
 // Local mesh builder for reusable folded sheet furniture. Vertex tints
 // distinguish edge rolls, shaded undersides, enamel and hardware.
 function model(fn){
   const p=[],c=[],idx=[],rgb=new T.Color()
   function plate(a,b,d,e,col,gain=1){
      const base=p.length/3
      p.push(...a,...b,...d,...e)
      rgb.set(col).multiplyScalar(gain)
      for(let j=0;j<4;j++)c.push(rgb.r,rgb.g,rgb.b)
      idx.push(base,base+1,base+2,base,base+2,base+3)
   }
   function tube(x,y,z,u,v,a,r,col,sides=3){
      const dir=new T.Vector3(u-x,v-y,a-z).normalize()
      const side=new T.Vector3(1,0,0)
      if(abs(dir.x)>.92)side.set(0,0,1)
      side.cross(dir).normalize()
      const e=dir.clone().cross(side),base=p.length/3
      rgb.set(col)
      for(let i=0;i<sides;i++){
        const angle=tau*(i+.5)/sides,A=r*cos(angle),D=r*sin(angle)
        const X=A*side.x+D*e.x,Y=A*side.y+D*e.y,Z=A*side.z+D*e.z
        p.push(x+X,y+Y,z+Z,u+X,v+Y,a+Z)
        const l=base+i*2,h=base+(i+1)%sides*2
        c.push(rgb.r*.73,rgb.g*.73,rgb.b*.73,rgb.r,rgb.g,rgb.b)
        idx.push(l,h,h+1,l,h+1,l+1)
      }
   }
   function spin(x,z,profile,sides,col){
     let base=p.length/3
     for(let i=0;i<profile.length;i++){
       const [r,y,gain=1]=profile[i]
       rgb.set(col).multiplyScalar(gain)
       if(r<.0011){
         p.push(x,y,z);c.push(rgb.r,rgb.g,rgb.b)
         for(let j=0;j<sides;j++){
             const a=base+(i?-sides:1),l=a+j,h=a+(j+1)%sides
             if(i)idx.push(l,h,base);else idx.push(base,h,l)
         }
         base++;continue
       }
       for(let j=0;j<sides;j++){
         const a=j*tau/sides,l=base+j,h=base+(j+1)%sides
         p.push(x+r*sin(a),y,z+r*cos(a));c.push(rgb.r,rgb.g,rgb.b)
         if(i&&profile[i-1][0]>.001)idx.push(l-sides,h-sides,h,l-sides,h,l)
       }
       base+=sides
     }
   }
   fn({plate,tube,spin})
   const g=pack(p,idx)
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   return g
 }
 const cache=new Map()
 const add=(tag,fn,x=0,y=0,z=0,angle=0)=>{
   if(!cache.has(tag))cache.set(tag,model(fn))
   k.add(cache.get(tag),assets.paint,pose.makeRotationY(angle).setPosition(x,y,z))
 }
 function chair(tint){
   return ({tube,plate})=>{
      // Bent sheet slats and tubular X-frames. The low point of the
      // pressed pan and occupied seat reference are both at 444 mm.
      for(let j=0;j<5;j++){
        const z=(j-2)*.079,y=.444+.00144*(j-2)**2
        const edge=(x,t,h=0)=>[x,y+h,z+t*.034]
        plate(edge(-.206,1),edge(.206,1),edge(.206,-1),edge(-.206,-1),tint,1.1+.056*sin(j*4))
        if(fine||j===4)plate(edge(-.206,1,-.011),edge(.206,1,-.011),edge(.206,1),edge(-.206,1),tint,.677)
        if(fine||!j)plate(edge(.206,-1,-.011),edge(-.206,-1,-.011),edge(-.206,-1),edge(.206,-1),tint,.671)
      }
      for(let j=0;j<2;j++){
         const Y=.696+.098*j
         const f=(x,t,d=0)=>[x,Y+.042*t,-.224+.034*(x/.211)**2-.137*(Y+.042*t-.696)+d]
         for(let i=-2;i<2;i++){
            const l=i*.1055,h=l+.1055
            plate(f(l,-1),f(h,-1),f(h,1),f(l,1),tint)
            if(fine)plate(f(l,1),f(h,1),f(h,1,-.009),f(l,1,-.009),tint,1.23)
         }
      }
      for(let s of S){
         const x=.178*s
         tube(x,.007,.189,x,.427,-.162,.0182,tint,4)
         tube(x,.427,-.162,x,.826,-.211,.0182,tint,4)
         tube(x+s*.014,.005,-.194,x+s*.014,.431,.143,.017,tint,4)
         tube(x,.428,-.172,x,.428,.171,.016,tint)
         if(fine){
            tube(x,.212,.015,x+s*.032,.212,.015,.017,pewter,4)
            tube(x,.007,.194,x,.051,.151,.022,0x161918)
            tube(x+s*.014,.005,-.194,x+s*.014,.046,-.162,.021,0x161918)
         }
      }
      if(!fine)return
      tube(-.19,.111,-.11,.19,.111,-.11,.009,tint)
      tube(-.18,.091,.12,.18,.091,.12,.009,tint)
   }
 }
 function stand(tint){
   return ({tube,spin})=>{
     const n=fine?18:11
     spin(0,0,[[.001,.732,.71],[.362,.732,.69],[.362,.758,.93],[.354,.763,1.069],[0,.763,1]],n,tint)
     for(let t of S){
        tube(.167*t,.003,-.211,.167*t,.718,.178,.019,tint)
        tube(.142*t,.003,.217,.142*t,.718,-.183,.019,tint)
        tube(.142*t,.72,-.223,.142*t,.72,.22,.021,tint)
        tube(-.167,.089,.165*t,.167,.089,.165*t,.012,tint)
        if(fine)tube(.127*t,.357,0,.181*t,.357,0,.021,pewter,5)
     }
   }
 }
 // The Madison Square gravel court mixes two kinds of folding tables.
 // Slightly rolled slat edges and the long underframe read against the
 // pale gravel. All chair pivots, cup and tray heights remain unchanged.
 function slatted(tint,long){
   return ({plate,tube,spin})=>{
     const w=long?.544:.353,d=.339,pan=.763,H=.735
     const count=long?14:9
     const unit=2*w/count
     for(let i=0;i<count;i++){
       const a=-w+i*unit+.0019,b=a+unit-.0038
       const tone=1.048+.038*sin(17*i)+.016*cos(i*5)
       const front=[a,pan,d-.003],end=[b,pan,d-.003],back=[a,pan,-d+.003],rear=[b,pan,-d+.003]
       plate(front,end,rear,back,tint,tone)
       for(const s of S){
         const u=d*s
         plate([a,H,u],[b,H,u],[b,pan-.003,u],[a,pan-.003,u],tint,.84+.053*sin(i))
         if(fine){
           plate([a,pan-.003,u],[b,pan-.003,u],[b,pan,u-.003*s],[a,pan,u-.003*s],tint,tone*1.2)
           const f=s>0?b:a
           plate([f,pan,-d],[f,pan,d],[f,H,d],[f,H,-d],tint,.735)
         }
       }
       if(fine&&i%4===1){
         // Pinpoint breaks at the leading edge of handled leaves.
         const x=a+.017+.008*cos(i*5)
         plate([x,pan-.006,d+.0004],[x+.009,pan-.005,d+.0004],[x+.011,pan-.003,d+.0004],[x-.002,pan-.003,d+.0004],0xb4b6a1,.78)
       }
     }
     const wide=long?.383:.233
     for(const s of S){
       const x=wide*s
       tube(-w+.059,.723,.223*s,w-.059,.723,.223*s,.0155,tint,fine?6:4)
       tube(x,.007,-.244,x,.712,.214,.014,tint,fine?7:4)
       tube(x+.028*s,.007,.246,x+.028*s,.712,-.211,.014,tint,fine?7:4)
       tube(x,.717,-.224,x,.717,.227,.019,tint,4)
       tube(-wide,.108,.186*s,wide,.108,.186*s,.008,tint,4)
       if(!fine)continue
       tube(x-.019*s,.383,.002,x+.049*s,.383,.002,.014,pewter,6)
       const ox=x+.028*s
       tube(x,.007,-.244,x,.043,-.222,.017,0x242926,6)
       tube(ox,.007,.246,ox,.043,.224,.017,0x242926,6)
       // End-grain caps and keeper on each hinged leg.
       tube(x-.014,.703,.197,x+.036,.703,.197,.012,pewter,6)
       plate([x-.017,.711,.18],[x+.018,.711,.18],[x+.018,.732,.24],[x-.017,.732,.24],tint,.56)
     }
   }
 }
 // The casters have their own contacts as well as the larger pool of
 // occlusion underneath the furniture. These planes share the existing
 // contact draw, without adding a light or a second shadow pass.
 function feet(u,v,yaw,x0,x1,z0,z1){
   for(const s of S)for(const t of S){
     const x=s*(t===1?x1:x0),z=t===1?z1:z0
     shadow(u+x*cos(yaw)+z*sin(yaw),v+z*cos(yaw)-x*sin(yaw),.007,.148,.133)
   }
 }
 function tray(variant){
   return ({tube,spin,plate})=>{
     const kraft=0xb98b56,fries=0xe8a82e,lettuce=0x558639
     const p=(s,t,v)=>[s*(.154+.019*v),.003+v*.04,t*(.106+.017*v)]
     plate(p(-1,1,0),p(1,1,0),p(1,-1,0),p(-1,-1,0),kraft)
     for(let s of S){
       plate(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),kraft)
       plate(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),kraft,.831)
     }
     // Brioche, crinkled lettuce, a dark edge under the cheese.
     spin(-.071,0,[[.053,.007,.65],[.063,.021],[.061,.033]],10,0xdd913b)
     spin(-.071,0,[[.061,.032],[.065,.042],[.06,.053]],9,0x613824)
     spin(-.071,0,[[.062,.05],[.071,.057],[.061,.066]],9,lettuce)
     spin(-.071,0,[[.058,.063,.74],[.062,.072,1.163],[.052,.089,1.024],[.029,.099,.914],[0,.101,.836]],12,0xe6a248)
     plate([-.142,.056,.023],[-.048,.055,.071],[.001,.054,-.027],[-.101,.054,-.073],0xffb220)
     for(let j=0;j<19;j++){
        const x=.063+.034*sin(j*4.14+variant),z=-.071+j%5*.034,ang=j*.677+variant
        const y=.014+floor(j*.2)*.011,u=.036*cos(ang),v=.03*sin(ang)
        tube(x-u,y,z-v,x+u,y+.012,z+v,.008,j%2?fries:0xffcc56,4)
     }
     for(let j=0;j<7;j++){
        const x=-.072+.033*sin(j*3.56),z=.023*cos(j*2.175)
        tube(x,.097,z,x+.007,.098,z-.003,.0026,bone)
     }
   }
 }
 function cup(cold){
    return ({tube,spin})=>{
       spin(0,0,[[.033,.002,.74],[.044,.13,1.176]],9,bone)
       spin(0,0,[[.037,.041],[.041,.086]],9,cold?0x68a853:0xab784a)
       spin(0,0,[[.046,.127],[.046,.136],[.037,.148],[0,.148]],9,cold?light:0x2b2726)
       if(cold)tube(0,.148,0,.007,.23,.009,.0034,0x426c39,5)
    }
 }
 // The two chairs at each table share the stable seating draw used
 // in city/seating.js. Keep the empty pairs clear of unattended meals.
 // occupancy() is shared with the visitor tray placement.
 function table(rec){
   const {x,z,y,a,i,pair}=rec,gravel=y===.032,park=i<33||gravel
   const panel=gravel&&i%4!==0,long=panel&&[1,7,11,15,21,59,62,65].includes(i)
   const color=park?[0x346b51,0x24705b,0x526e49,0x26654d,0x4e794b,0x285d4e][i%6]:[0x2c302c,0x3b3b36,0x36403d][i%3]
   G(x,y,z,a,()=>{
     shadow(0,0,.005,long?1.974:1.467,1.787)
     if(panel)add((long?'slat-xl':'slat')+color,slatted(color,long))
     else add(color,stand(color))
     if(fine&&gravel){
       const frame=long?.383:.233
       if(panel)feet(0,0,0,frame,frame+.028,-.244,.246)
       else feet(0,0,0,.167,.142,-.211,.217)
     }
     for(let [u,v,r] of pair){
        add('c'+color,chair(color),u,0,v,r)
        shadow(u,v,.006,.854,.863)
        if(fine&&gravel)feet(u,v,r,.192,.178,-.194,.189)
     }
     const diners=occupancy(i)
     if(!diners)return
     if(fine){
       const cold=gravel,withFood=cold&&(i%3===0||i===7||i===16),withCup=withFood||i%4!==0
       if(withFood){
          const u=-.028,v=i%2?.067:-.056
          add('meal'+i%4,tray(i%4),u,.764,v)
          shadow(u,v,.765,.517,.374)
          graphic(1,u,.771,v,.306,.211,0,-PI/2)
          shadow(u-.071,v,.772,.166,.17)
       }
       if(withCup){
          let x=i%2?.21:-.165,z=i%2?-.157:.189
          shadow(x,z,.765,.187,.165)
          add(cold?'cup':'coffee',cup(cold),x,.764,z)
          if(i%4!==3){
            const a=.254+(.529*rng(i)-.27)
            const px=i%2?-.131:.132,pz=i%2?-.167:.182
            B(px,.766,pz,.122,.004,.131,pale,a)
            graphic(0,px,.77,pz,.079,.119,a-.351,-PI/2)
          }
       }
       if(!gravel&&i>26&&i%3===1){
          // A dark handset left face up by the folded napkin.
          const v=i%2?.157:-.141
          B(.012,.77,v,.076,.013,.147,0x38383b,.217)
          B(.012,.778,v,.069,.004,.132,0x202c34,.217)
          B(.031,.781,v+.019,.036,.002,.009,sky,.217)
       }
       if(i===9||i===15||i===18){
          B(.231,.776,.006,.081,.023,.073,onyx,.27)
          graphic(2,.231,.79,.006,.068,.063,.27,-PI/2)
       }
     }else if(i%3===0)add('coffee',cup(false),.13,.763,.071)
   })
 }
 function canopy(x,z,y,index,fabric=assets.fabric){
   G(x,y,z,.181*cos(.61*index),()=>{
      column(0,0,.394,.003,.088,0xa69c86,12)
      column(0,0,.094,.089,.161,black,8)
      column(0,0,.034,.144,2.979,bronzed,7)
      // A stitched eight-gore canopy. Model a slight catenary at the
      // binding, front and back of the air vent, and the folded valance.
      const p=[],uv=[],ids=[]
      const panel=(a,b,r,h,q,Y,c,d)=>{
        const n=near?4:1,base=p.length/3
        for(let i=0;i<=n;i++){
          const f=i/n,l=sin(f*PI),u=cos(a)*(1-f)+cos(b)*f,v=sin(a)*(1-f)+sin(b)*f
          p.push(u*r,h-l*c,v*r,u*q,Y-l*d,v*q)
          uv.push(f,0,f,1)
          const j=base+2*i
          if(i)ids.push(j-2,j-1,j,j,j-1,j+1)
        }
      }
      for(let i=0;i<8;i++){
        const a=i*PI/4,b=a+PI/4
        panel(a,b,1.873,2.247,1.884,2.37,.091,.044)
        panel(a,b,1.884,2.37,.527,2.809,.044,.014)
        panel(a,b,.587,2.84,.039,3.01,.017,0)
        if(near){
          R(0,2.876,0,1.871*cos(a),2.345,1.871*sin(a),.012,bronzed,4)
          R(0,2.209,0,.764*cos(a),2.661,.764*sin(a),.011,bronzed,4)
          if(fine)R(.548*cos(a),2.795,.548*sin(a),.56*cos(a),2.844,.56*sin(a),.012,slate,4)
        }
      }
      k.add(pack(p,ids,uv),fabric)
      if(near){
        column(0,0,.061,3.002,3.056,bronzed,6)
        column(0,0,.073,2.136,2.254,black,7)
        B(.051,1.243,.045,.082,.193,.083,bronze)
        R(.08,1.257,.024,.153,1.197,.029,.018,black,5)
        R(.157,1.195,.029,.155,1.195,.119,.019,bronzed,5)
        shadow(0,0,.005,1.624,1.775)
      }
   })
 }
 // Flatiron South combines the partnership's movable chairs and blue
 // parasols with the Plate kiosk on the long edge of Broadway.
 // The staged planter pass can request its second sign before the first
 // sign's painter commits. Reuse the in-flight sheet within this build.
 let labels=m.plazaLabels
 function placards(){
   if(labels)return labels
   const atlas=paintAtlas(512,512,function handLettered(c){
      const ink='#1e2823',paper='#fff4dd',saffron='#ffc833'
      const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      const word=(text,x,y,px,w,color=paper,weight=600,font='Arial')=>{
         c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
         c.font=weight+' '+px+'px '+font;c.fillText(text,x,y,w)
      }
      rect(0,0,512,512,ink)
      word('FLATIRON',147,42,49,269,paper,700,'Georgia')
      word('P L A T E',394,43,38,198,'#f4d388')
      rect(15,73,482,2,paper)
      word('ORDER',125,105,30,176)
      word('PICK UP',387,105,30,187)
      rect(0,130,247,382,paper)
      const list=[['COFFEE','Americano','Espresso','Macchiato','Café Latte','Cappuccino'],
       ['KITCHEN','Croissant','Bagel','Sandwiches','Salads','Panini'],['DRINKS','Fresh juice','Smoothies','Lemonade','Beer & wine']]
      list.forEach((row,i)=>{
        const y=156+i*123
        rect(11,y-16,224,22,ink)
        word(row[0],121,y-4,17,196)
        for(let j=1;j<row.length;j++){
           word(row[j],113,y+j*18,15,195,ink,500)
           rect(14,y+3+j*18,33-.67*j,1,'#af9363')
           rect(197,y+3+j*18,33-.67*j,1,'#af9363')
        }
      })
      rect(248,130,264,207,saffron)
      word('FLATIRON',380,187,53,232,ink,900)
      word('NOMAD',380,264,64,227,ink,900)
      word('BROADWAY',380,373,28,222)
      word('COFFEE     •     TEA',380,428,24,229)
      word('BEER     •     WINE',380,483,24,229)
   })
   const signs=new T.MeshStandardMaterial({map:atlas,roughness:.635,emissiveMap:atlas,emissive:0x615a4d})
   const ready=[[0,0,512,79],[0,81,252,46],[259,81,251,46],[2,131,244,377],[251,134,258,199],[252,341,258,166]].map(([x,y,w,h])=>{
      const q=flat.clone(),uv=q.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(x+w*uv.getX(i))/512,1-(y+h*(1-uv.getY(i)))/512)
      return q
   })
   const result={signs,ready}
   phases(function finishMenu(){m.plazaLabels=result})
   return labels=result
 }
 function foodStand(){
   const [x,z,a]=plate
   const oak=0x714331,edge=0x57493a,door=0x312923,metal=0x949892
   const {signs,ready}=placards()
   const print=(i,x,y,z,w,h,a=0)=>k.add(ready[i],signs,pose.makeRotationY(a).scale(vec.set(w,h,1)).setPosition(x,y,z))
   G(x,deck,z,a,()=>{
      shadow(0,.07,.005,8.131,4.818)
      B(0,.103,0,5.832,.206,2.289,black)
      B(0,.593,0,5.91,.887,2.443,oak)
      B(0,1.681,-1.158,5.91,1.603,.135,door)
      B(0,2.668,0,5.957,.499,2.444,edge)
      B(0,2.925,0,6.117,.083,2.574,metal)
      B(0,2.983,0,6.117,.079,2.57,black)
      B(0,2.213,0,5.97,.482,2.477,0x332b24)
      for(const t of S){
         B(2.572*t,1.69,0,.76,1.758,2.465,door)
         B(2.152*t,1.647,1.217,.126,1.327,.172,metal)
         print(5,t*2.966,1.746,0,1.718,1.029,t*PI/2)
      }
      B(0,2.463,1.201,4.554,.104,1.122,door)
      B(0,1.047,1.318,4.57,.095,.371,metal)
      B(0,1.006,1.329,4.584,.055,.412,black)
      B(0,2.768,1.253,3.414,.462,.103,iron)
      print(0,0,2.767,1.314,3.41,.459)
      print(0,0,2.616,-1.241,3.076,.472,PI)
      print(3,2.551,1.759,1.245,.637,1.281)
      print(3,-2.551,1.759,1.245,.637,1.281)
      B(0,2.424,1.921,4.634,.084,1.369,0x384037,0,.104)
      B(0,2.333,2.591,4.658,.095,.119,metal)
      if(!near)return
      for(const t of S){
         R(2.167*t,1.794,1.258,2.167*t,2.322,2.557,.023,metal,6)
         R(2.167*t,2.485,1.211,2.167*t,2.322,2.557,.026,metal,6)
         B(t*.964,1.887,1.139,1.302,.261,.194,black)
         print(t<0?1:2,t*.964,1.886,1.247,1.286,.244)
         B(t*1.815,2.039,1.367,.216,.049,.173,assets.lit)
         for(let j=0;j<4;j++)B(t*2.976,.499+j*.37,-.742,.051,.056,.741,edge)
      }
      // Wood returns, cabinet tracks, grilles and compact roof condenser.
      for(let t of S)for(let i=0;i<24;i++){
         const u=-2.846+.246*i
         B(u,t>0?.581:1.258,t*1.236,.218,t>0?.812:2.148,.058,[0x754635,0x805340,0x875e47,0x724937][(i*11+i*i)%4])
      }
      B(-1.227,3.213,-.25,1.912,.467,1.187,0x6f746f)
      B(-1.227,3.479,-.25,1.99,.094,1.26,metal)
      for(let i=0;i<5;i++)B(-1.227,3.076+i*.067,.359,1.657,.034,.058,black)
      B(.931,3.138,-.181,1.05,.38,.78,slate)
      R(.935,3.291,-.181,.935,3.493,-.181,.266,metal,9)
      // Backlit bakery rack, cup stacks, till and espresso station.
      graphic(5,0,1.51,-.293,4.016,1.089)
      B(0,1.881,.648,3.99,.063,.127,assets.lit)
      B(-1.386,1.312,.77,.83,.514,.631,metal)
      for(let i=0;i<4;i++)B(-1.379,1.287+i*.046,1.093,.602,.024,.042,black)
      for(let i=0;i<6;i++){
         const u=-1.69+i*.117
         column(u,.723,.048,1.553,1.753-.02*(i%3),bone,7)
      }
      B(-.811,1.22,1.151,.189,.337,.159,black)
      B(-.811,1.338,1.242,.363,.222,.091,slate,0,-.3)
      B(-.811,1.344,1.289,.326,.191,.024,sky,0,-.3)
      B(1.224,1.153,.897,1.318,.206,.612,metal)
      for(let i=0;i<2;i++){
         const y=1.233+i*.216
         B(1.221,y,.913,1.242,.028,.49,wood)
         B(1.221,y+.019,1.171,1.253,.043,.024,bone)
         for(let j=0;j<5;j++){
            const x=.725+.246*j
            B(x,y+.085,.923,.183,.116,.273,j%3?0xcc8838:0x89603e,.09*j)
            B(x,y+.091,1.143,.141,.061,.025,pale)
         }
      }
      B(1.221,1.695,.873,1.289,.042,.654,metal)
      for(let t of S)B(1.221+.637*t,1.452,1.108,.032,.462,.044,metal)
      for(let i=0;i<4;i++)add('coffee',cup(false),-.311+.147*i,1.091,1.318)
   })
 }
 function containerGarden(garden,stone){
   const r=k.rng(24861)
   for(let [i,[x,z]] of containers.entries()){
     shadow(x,z,deck+.004,2.094,2.055)
     if(i===1||i===2){
       // Partnership-yellow planter faces at the 23rd Street opening.
       B(x,.08,z,.962,.147,.931,black)
       B(x,.398,z,1.085,.602,.987,0xf1af25)
       B(x,.708,z,1.146,.041,1.046,0xf8bb2a)
       B(x,.734,z,1.039,.034,.962,soil)
       const {ready,signs}=placards()
       for(let t of S)k.add(ready[4],signs,pose.makeRotationY(t>0?0:PI).scale(vec.set(.996,.578,1)).setPosition(x,.403,z+t*.499))
     }else{
        lathe(x,z,[[.394,deck],[.408,.058],[.447,.086],[.468,.174],[.581,.588],[.611,.639],[.617,.684],[.599,.708],[.552,.708],[.54,.636]],near?14:7,stone)
       column(x,z,.561,.644,.669,soil,near?12:7)
        if(fine)lathe(x,z,[[.572,.571],[.593,.599],[.611,.623]],14,pewter)
     }
      const h=i===1||i===2?.754:.654
      if(garden){
         const fresh=[0xf5b98c,0xe9856e,0xf0dfbe,0xc76f98,0xf6b163,0xdfded6]
         const spread=i===4||i===9||i===14
         const center=i%3===1?'hydrangea':i%3===2?'laurel':'grass'
         if(spread){
             const H=i===14?.958:1.154
             const dx=.109*cos(i*1.32),dz=.079*sin(i*2.24)
             R(x,h-.031,z,x+dx,h+H,z+dz,.045,0x685443,7)
             for(let j=0;j<3;j++){
                const u=.267*cos(j*2.097+i),v=.269*sin(j*2.097+i)
                R(x+dx*.69,h+H*.609,z+dz*.696,x+u,h+H+.132,z+v,.017,0x584635,5)
                garden.add('azalea',x+u,h+H+.069,z+v,.719,.812+.176*sin(i+j),fresh[(i+2)%6])
             }
             garden.add('azalea',x+dx,h+H+.27,z+dz,.929,.97,0xf8d4b7)
         }else{
             garden.add(center,x,h-.044,z,1.047,center==='grass'?.958:.753+.147*sin(i*1.07),
                center==='hydrangea'?fresh[i%6]:center==='grass'?0xd5c381:0xd3df9e)
         }
         const count=near?(fine?6:4):3
         for(let j=0;j<count;j++){
            const a=j*tau/count+i*.475,q=.329+.055*r()
            const kind=j%3===0?'annual':j%3===1?'perennial':'grass'
            garden.add(kind,x+q*cos(a),h-.041,z+q*sin(a),.47,.385+.203*r(),
                kind==='grass'?0xddc283:fresh[(i*7+j)%6])
         }
      }
      const n=garden?(fine?3:0):near?11:3
     for(let j=0;j<n;j++){
        const a=tau*j/n,H=.335+r()*.354,d=r()*.383
        card(x+d*cos(a),.666+H*.477,z+d*sin(a),.431+r()*.442,H,m.bloom,a+.314,26+(i+j)%3)
        if(fine&&j%2===1){
           const X=x+cos(a)*.41,Z=z+sin(a)*.41,y=.817+r()*.257
           R(x,.662,z,X,y,Z,.009,leaf,3)
           for(let t of S){
              const p=[X-.061,y,Z+.041*t],b=[X+.015,y+.035,Z+.053*t],c=[X+.087,y,Z-.044*t],d=[X+.022,y-.044,Z-.053*t]
              face(p,b,c,d,[0xc95235,0xfbda77,0xf5dddb][(i+j)%3])
           }
        }
     }
   }
 }
 function plazaSurface(){
   const detailed=window.MadisonPaving?.flatiron?.(k)
   if(detailed)return detailed
   if(m.plazaSkin)return m.plazaSkin
   // Keep the fine aggregate in the visible walking surface, with broader
   // colour variations in the binder and narrow seams between pours.
   const skin=m.gravel.clone()
   skin.name='Flatiron • temporary plaza aggregate'
   skin.roughness=.964
   skin.customProgramCacheKey=()=>'MSP applied plaza'
   skin.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 grid=vMapUv*1.6;
       grid.x-=.424*grid.y;
       vec2 field=grid/vec2(3.517,4.979);
       vec2 seam=abs(fract(field+.5)-.5)*vec2(3.517,4.979);
       float worn=texture2D(map,vMapUv*.038).r-.437;
       float fine=texture2D(map,vMapUv*.16).g-.35;
       float varied=fract(dot(floor(field+.5),vec2(.473,.2567)));
       float joint=1.-smoothstep(.003,.013+min(.175,length(fwidth(grid))),min(seam.x,seam.y));
       diffuseColor.rgb*=vec3(1.076,1.088,1.091)*clamp(.971+1.176*worn+.533*fine+.081*varied-.314*joint,.637,1.27);
     `)
   }
   return m.plazaSkin=skin
 }
 function plazaBench(index,x,z,a){
   const bar=0x263132,dull=0x475454
   G(x,deck,z,a,()=>{
     shadow(0,0,.006,2.619,1.337)
     if(index===2&&near&&k.frame&&k.parent?.userData){
        const seats=k.parent.userData.diners??=[],q=k.frame().elements
        const u=.197,v=-.002
        seats.push([q[12]+q[0]*u+q[8]*v,q[14]+q[2]*u+q[10]*v,
          Math.atan2(q[8],q[10])-.09,q[13],.463,false,.12,false])
     }
     if(!near){
         B(0,.433,0,1.612,.059,.49,wood)
         B(0,.713,-.261,1.612,.396,.063,wood,0,-.13)
     }else{
        const colors=[0xa57649,0xb58053,0x926744,0x9f754e,0xc89164,0xaf8357]
        for(let j=0;j<6;j++){
           const v=.084*(j-2.5)
           B(0,.438+.134*v*v,v,1.612,.046,.079,colors[(index+j*5)%6])
           if(j<5)B(0,.566+.081*j,-.242-.013*j,1.612,.075,.043,colors[(index+j)%6],0,-.159)
        }
        R(-.63,.168,-.146,.63,.168,-.146,.027,bar,5)
        B(.19,.889,-.267,.323,.046,.018,0x4e493d,0,-.159)
        B(.19,.889,-.255,.173,.011,.007,0xb49c63,0,-.159)
     }
     for(let t of S){
        const u=t*.61
        B(u,.393,0,.062,.064,.521,bar)
        R(u,.051,.203,u,.398,.159,.035,bar,6)
        R(u,.041,-.178,u,.894,-.318,.036,bar,6)
        if(near){
           for(let j of S)B(u,.026,.19*j,.126,.052,.112,dull)
           R(u,.439,.143,u,.637,.143,.021,bar,5)
           R(u,.639,.145,u,.642,-.297,.023,bar,5)
           B(u,.661,.021,.071,.035,.319,wood)
           if(fine)for(let j of [0,2,4]){
              B(u,.567+.081*j,-.216-.013*j,.014,.014,.009,dull,0,-.159)
           }
        }
     }
   })
 }
 function southFabric(){
    if(m.southBlue)return m.southBlue
    const cloth=paintAtlas(256,256,function clothPanels(g){
       const r=k.rng(230518)
       const hue=g.createLinearGradient(0,0,256,0)
       for(let [p,c] of [[0,'#255374'],[.029,'#397cad'],[.21,'#4286b8'],
        [.45,'#3979ad'],[.71,'#35709e'],[.984,'#2d5c8c'],[1,'#274d70']])hue.addColorStop(p,c)
       g.fillStyle=hue;g.fillRect(0,0,256,256)
       const age=g.createLinearGradient(0,0,0,256)
       age.addColorStop(0,'#13234069');age.addColorStop(.074,'#cee8ee23')
       age.addColorStop(.73,'#afd8e618');age.addColorStop(.98,'#0e203042');age.addColorStop(1,'#0615256f')
       g.fillStyle=age;g.fillRect(0,0,256,256)
       for(let i=0;i<2274;i++){
          g.fillStyle=i%2?'#b4dce727':'#2127374e'
          g.fillRect(r()*256,r()*256,.491+r(),.34+r())
       }
       for(let a of [3,249]){
          g.fillStyle='#bddbea59';g.fillRect(a,0,2,256)
          for(let i=0;i<63;i++){
            g.fillStyle='#e4f6ff86';g.fillRect(a+.21,i*4,.93,2.38)
            g.fillStyle='#0b314c87';g.fillRect(a+2,i*4,1.07,3.28)
          }
       }
       g.fillStyle='#d4e4ecce';g.fillRect(0,249,256,3)
    })
    const blue=new T.MeshStandardMaterial({map:cloth,roughness:.897,side:T.DoubleSide,emissive:0x08325a,emissiveIntensity:.317})
    blue.name='Flatiron South • stitched parasol'
    phases(function bluePanels(){m.southBlue=blue})
    return blue
 }
 function southernApron(){
   // The temporary plaza is an applied gravel/epoxy skin. Stop it before
   // the sidewalk joints on the west and the through route along the curb.
   ring(southSkin,.007,deck,greyPlanter,plazaSurface())
   if(near){
     for(let [x,z] of [[5.7,-27.871],[12.78,-15.871],[14.29,-3.201]]){
       column(x,z,.276,deck-.002,deck+.011,0x363739,18)
       column(x,z,.239,deck+.01,deck+.014,0x696966,18)
       for(let i=-3;i<=3;i++)B(x,deck+.016,z+.048*i,.401-.026*abs(i),.005,.024,0x2e2e2c)
     }
   }
   for(let i=0;i<southBenches.length;i++)plazaBench(i,...southBenches[i])
   const blue=southFabric()
   for(let i=0;i<southPoles.length;i++){
     const [x,z]=southPoles[i]
     canopy(x,z,deck,i+8,blue)
   }
   if(near)for(const row of southTables)table(row)
 }
 // Individual flags use a single hand-drawn chart. Two curved pages
 // per print give each face a readable name on both approaches.
 function pennants(){
   if(m.localPennants)return m.localPennants
   const sheet=paintAtlas(768,512,function districtArtwork(g){
     const palettes=[['#ffc335','#2b3937','#fffae6'],['#21605b','#ffdb60','#ececd9'],['#be4a31','#2c2625','#f7ebd7']]
     for(let j=0;j<3;j++){
       const [cloth,ink,paper]=palettes[j]
       g.save();g.translate(j*256,0)
       g.fillStyle=cloth;g.fillRect(0,0,256,512)
       const line=(text,y,size,color=ink,font='Arial',weight=800)=>{
          g.fillStyle=color;g.font=weight+' '+size+'px '+font
          g.textAlign='center';g.fillText(text,128,y,223)
       }
       line('B R O A D W A Y',43,18,j?paper:ink)
       line(j===2?'MADISON':'FLATIRON',105,55,j?paper:ink)
       line(j===0?'DISTRICT':j===1?'NOMAD':'SQUARE',151,48,j===1?ink:paper)
       g.fillStyle=ink;g.fillRect(17,165,222,2)
       if(j!==2){
         // Tapered, rounded shaft, alternating brick and carved bands.
         g.beginPath();g.moveTo(33,402);g.lineTo(41,237);g.lineTo(157,188)
         g.quadraticCurveTo(169,184,183,196);g.lineTo(214,232)
         g.lineTo(223,402);g.closePath();g.fillStyle=paper;g.fill()
         for(let t=0;t<16;t++){
           const f=t/16,h=242+159*f,y=195+206*f
           const left=40-7*f,right=214+9*f
           g.strokeStyle=ink;g.lineWidth=t===1||t===13?4:1
           g.beginPath();g.moveTo(left-3,h)
           g.lineTo(161,y);g.quadraticCurveTo(169,y-4+4*f,180,y+1)
           g.lineTo(right+3,h-5);g.stroke()
           for(let i=0;i<12;i++){
             const u=i/12,x=left+u*(161-left)
             g.fillStyle=ink;g.fillRect(x+3,h+(y-h)*(u+.05)+2,4.96,6+u*2)
           }
           g.fillRect(166,y+2,8,8)
           for(let i=0;i<4;i++){
             const u=i/4
             g.fillRect(182+(right-180)*u,y+(h-5-y)*(u+.072)+3,4,6.4)
           }
         }
       }else{
         g.fillStyle=ink;g.fillRect(51,267,144,140)
         g.fillStyle=paper;g.fillRect(63,222,126,181)
         g.beginPath();g.moveTo(57,226);g.lineTo(126,175);g.lineTo(196,226);g.fill()
         g.fillStyle=ink;g.beginPath();g.arc(126,291,51,0,tau);g.fill()
         g.strokeStyle=cloth;g.lineWidth=5
         g.beginPath();g.moveTo(144,273);g.lineTo(126,291);g.lineTo(92,277);g.stroke()
         for(let b=0;b<9;b++)g.fillRect(74+b*12,355,6,49)
       }
       g.fillStyle=ink;g.fillRect(17,402,222,4)
       line(j===0?'FIFTH AVENUE':j===1?'BROADWAY':'MADISON SQ',451,28,j?paper:ink)
       line('2 3   •   2 4   •   2 5',484,17,j?paper:ink)
       const rib=g.createLinearGradient(0,0,256,0)
       rib.addColorStop(0,'#08142456');rib.addColorStop(.056,'#faf7e55d')
       rib.addColorStop(.32,'#7733110c');rib.addColorStop(.87,'#1f000022')
       rib.addColorStop(.96,'#fffbe316');rib.addColorStop(1,'#29152141')
       g.fillStyle=rib;g.fillRect(0,0,256,512)
       g.restore()
     }
   })
   sheet.anisotropy=4
   const mat=new T.MeshStandardMaterial({map:sheet,roughness:.921,emissive:0x665332,emissiveMap:sheet,emissiveIntensity:.43})
   mat.name='Flatiron Plaza • seasonal pennants'
   phases(function printedPennants(){m.localPennants=mat})
   return mat
 }
 function banner(x,z,id,ink){
   const angle=id===2?.35:-.193
   G(x,0,z,angle,()=>{
     const pole=0x303c37,band=0x828986
     column(0,0,.058,.645,5.52,pole,9)
     column(0,0,.094,.702,1.309,pole,8)
     column(0,0,.083,5.48,5.568,band,8)
     if(near)column(0,0,.144,.662,.781,black,8)
     for(let y of [3.225,5.363]){
       column(0,0,.082,y-.055,y+.055,band,8)
       R(.053,y,0,1.173,y,0,.022,band,6)
       if(fine){
         R(1.135,y,0,1.186,y,0,.036,pole,7)
         for(let i of [.145,1.036])R(i,y,0,i,y+(y<4?.076:-.076),0,.008,iron,5)
       }
     }
     const p=[],idx=[],uv=[]
     const nx=near?5:2,ny=near?7:3
     for(const side of S){
       const start=p.length/3
       for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
         const u=i/nx,v=j/ny,t=sin(v*PI),d=start+j*(nx+1)+i
         const flex=.119*sin(.61+u*2.3+v*4+id)*t*(.22+.78*u)
         p.push(.104+1.002*u,3.252+2.084*v-.028*sin(PI*u),flex+side*.002)
         uv.push((id*256+2+252*(side===1?u:1-u))/768,(2+508*v)/512)
         if(i<nx&&j<ny){
           const q=d+nx+1
           if(side===1)idx.push(d,d+1,q+1,q+1,q,d)
           else idx.push(d,q+1,d+1,d,q,q+1)
         }
       }
     }
     k.add(pack(p,idx,uv),ink)
   })
 }
 // Wet-cast concrete with a recessed foot, bands of darkened aggregate
 // and three tooling lines. The side is wrapped in the lathe's UVs.
 function stoneFinish(){
   if(m.streetStone)return m.streetStone
   const map=paintAtlas(384,192,function mottledCast(g){
     const r=k.rng(245235)
     const wash=g.createLinearGradient(0,192,0,0)
     for(const [n,color] of [[0,'#5c594d'],[.14,'#756c5f'],[.22,'#a8a194'],[.3,'#afa99f'],
           [.46,'#b8b4ac'],[.73,'#cac3b8'],[.84,'#d7d2c6'],[.88,'#948d83'],[1,'#494439']])wash.addColorStop(n,color)
     g.fillStyle=wash;g.fillRect(0,0,384,192)
     for(let i=0;i<67;i++){
        g.fillStyle=i%4?'#3a31240b':'#f5efe314'
        g.fillRect(384*r(),30+103*r(),2+13*r(),41+67*r())
     }
     for(let i=0;i<4270;i++){
        g.fillStyle=['#51463969','#fffcf85c','#76655641','#55483535'][i%4]
        g.fillRect(384*r(),192*r(),.31+2.02*r(),.52+1.42*r())
     }
     for(let y of [58,87,116]){
        g.fillStyle='#53483984';g.fillRect(0,y,384,1.26)
        g.fillStyle='#ffffff4c';g.fillRect(0,y+1.31,384,1.31)
     }
   })
   const stone=new T.MeshStandardMaterial({map,roughness:.912})
   stone.name='Flatiron • cast aggregate'
   phases(function potFinish(){m.streetStone=stone})
   return stone
 }
 function slab(x,z,a,size){
   // Low, squared granite blocks with dressed tops, bevels, and a
   // dark contact line under the slightly narrower plinth.
   G(x,.008,z,a,()=>{
      B(0,.059,0,size-.164,.109,.512,0x746d65)
      B(0,.245,0,size,.297,.617,0x958f87)
      B(0,.398,0,size-.059,.037,.601,0xb4ab9e)
      if(near){
        for(const s of S){
          B(.306*size*s,.259,.307,.098,.061,.015,0x797672)
          B(0,.326,s*.303,size-.008,.034,.025,0x827b72)
        }
        shadow(0,0,.004,2.64,1.296)
      }
   })
 }
 function streetPots(){
   const print=pennants(),stone=stoneFinish()
   const garden=window.CityBotanical?.(k,{name:'Flatiron • curb gardens',seed:245937,fine,close:18})
   const colors=[0xfde2be,0xef8a63,0xf1d8e7,0xf0b342,0xf2e6c0,0xa485c1,0xf2869a]
   const leafTints=[0xabc49c,0xc9e2a6,0xdfdcad]
   const r=k.rng(65332)
   function plant(i,x,z,t){
     const a=i<12?-1.55:-1.856
     if(t===4){slab(x,z,a,i===14?1.355:1.239);return}
     const h=i%2===0?.731:.775,n=near?16:9
     lathe(x,z,[[.401,.006],[.416,.068],[.501,.093],[.518,.174],[.531,.259],
             [.557,.39],[.596,.547],[.632,h-.079],[.628,h-.029],[.601,h],[.545,h],[.534,h-.103]],n,stone)
     column(x,z,.541,h-.109,h-.069,soil,n)
     if(near)shadow(x,z,.013,2.357,2.288)
     if(t===3)banner(x,z,i===0?0:i===9?2:1,print)
     const y=h-.075,c=colors[i%colors.length]
     if(!garden)return
     if(t===1){
       // Three-stem ornamental shrubs in the taller tubs.
       const rise=1.025+.313*r(),lean=.221*(r()-.5),bark=0x62503d
       R(x,y,z,x+lean,y+rise,z,.049,bark,7)
       for(let j=0;j<4;j++){
         const b=a+j*2.214,D=.271+r()*.211
         const u=x+lean+D*sin(b),v=z+D*cos(b),H=rise+.076+.513*r(),Y=y+H
         R(x+lean*.48,y+rise*.48,z,u,Y,v,.027,j%2?bark:0x725538,5)
         if(!near&&j%2)continue
         // Only the cluster at pavement level gets a root collar.
         // Above the branching point the scion needs a clear underside.
         garden.add('azalea',u,Y-.037,v,near?1.052:1.36,.946+.328*r(),j===1?0xeebdb3:0xf5cfdb)
       }
       R(x+lean,y+rise-.071,z,x+lean-.073,y+rise+.621,z+.06,.023,bark,5)
       garden.add('azalea',x+lean-.073,y+rise+.583,z+.06,.938,.892,0xffe6d5)
     }else if(t===2){
       garden.add('grass',x,y-.031,z,1.001,1.159,0xddce8e)
     }else if(t===5){
       garden.add('laurel',x,y,z,1.015,.767,leafTints[i%3])
       if(near)garden.add('azalea',x+.064,y+.479,z,.763,.629,0xf3ddae)
     }else if(t===0){
       garden.add('hydrangea',x,y,z,1.053,.903,c)
     }
     const count=near?(fine?7:5):3
     for(let j=0;j<count;j++){
       const b=j*tau/count+i*.391,d=.314+.031*r()
       const h=.224+.189*r(),kind=j%3===0?'perennial':j%3===1?'annual':'grass'
       garden.add(kind,x+d*cos(b),y-.023,z+d*sin(b),near?.356:.418,h*(kind==='grass'?1.4:1),
         kind==='grass'?0xe8d095:colors[(i+j)%colors.length])
     }
   }
   const passes=[]
   for(let i=0;i<northEdge.length;i+=5)passes.push(function edgeGroup(){
     for(let j=i;j<Math.min(i+5,northEdge.length);j++)plant(j,...northEdge[j])
   })
   phases(...passes,function southernTubs(){containerGarden(garden,stone)},function edgePlanting(){garden?.flush()})
 }
 function publicPlaza(){
   // Leave the masonry kerb, signal bases and north landing visible.
   ring(northSkin,.007,.009,greyPlanter,plazaSurface())
   ring([[-15.574,-96.31],[-11.76,-96.31],[-11.76,-63.364],[-15.574,-63.364]],.004,.041,bronzed,assets.turf)
   if(near){
      for(let u of [-15.57,-11.765])B(u,.036,-79.837,.044,.035,32.946,0x474935)
      for(let t=1;t<=5;t++)B(-13.662,.043,-96.31+t*5.493,3.733,.005,.014,0x576435)
   }
   for(let i=0;i<parasols.length;i++){
      const [x,z]=parasols[i]
      canopy(x,z,i<6?.041:.007,i)
   }
   if(near)for(let i=33;i<49;i++)table(tables[i])
   phases(streetPots,southernApron,foodStand)
 }
 function lights(){
   for(let j=0;j<festoon.length;j++){
      const [x,z]=festoon[j],H=4.292+.147*sin(j*2)
      column(x,z,.046,.006,H+.06,iron,6)
      if(fine){
        column(x,z,.091,.033,.244,bronze,7)
        column(x,z,.064,H-.076,H+.056,black,6)
        B(x+.063,1.012,z,.152,.254,.171,slate)
        B(x+.145,1.024,z,.017,.209,.137,bronze)
        B(x+.158,1.017,z,.021,.064,.104,buff)
        B(x+.052,(H+1.124)*.5,z,.016,H-1.117,.016,black)
      }
   }
   const pos=i=>{
     if(i<10)return [...festoon[i],4.292+.147*sin(i*2)]
     // Move the east eye to the second fascia seam so the suspended
     // wire clears the trunk. See the two eyelets in madisonShack.
     const u=i===10?-5.91:1.698
     return [78.04+u*cos(.772)-6.24*sin(.772),-100.84+u*sin(.772)+6.24*cos(.772),3.59]
   }
   const g=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(.022,.022,.072,5,1,true),wire=new T.CylinderGeometry(1,1,1,4,1,true)
   const q=new T.Quaternion(),up=new T.Vector3(0,1,0)
   for(let [j,h,sag] of [[0,1,.728],[1,2,.927],[2,3,.624],[3,4,.436],[4,5,.851],[5,6,.89],[7,8,.82],[8,9,.82],[6,10,.372],[5,11,.553]]){
      const [x,z,y]=pos(j),[u,v,w]=pos(h),n=round(hypot(x-u,z-v)/(fine?.936:1.729))
      const at=t=>[x+(u-x)*t,y+(w-y)*t-4*sag*t*(1-t),z+(v-z)*t]
      for(let i=0;i<n;i++){
        const [a,b,c]=at(i/n),[d,e,f]=at((i+1)/n)
        const len=vec.set(d-a,e-b,f-c).length()
        q.setFromUnitVectors(up,vec.normalize())
        k.add(wire,black,pose.makeRotationFromQuaternion(q).scale(vec.set(.011,len+.002,.011)).setPosition((a+d)/2,(b+e)/2,(c+f)/2))
        if(!i)continue
        k.add(cyl,black,pose.makeTranslation(a,b-.034,c))
        k.add(g,assets.lit,pose.makeScale(.041,.055,.041).setPosition(a,b-.109,c))
      }
   }
 }
 function chairs(){
   // Keep furniture stamping in small ordered groups for a cold jump.
   const batches=[]
   for(let start=0;start<tables.length;start+=12)batches.push(function foldingFurniture(){
     for(let i=start;i<Math.min(start+12,tables.length);i++)if(i<33||i>=49)table(tables[i])
   })
   phases(...batches,lights)
 }
 function kioskPanel(){
   if(m.gelateria)return m.gelateria
   const sheet=paintAtlas(768,640,function redPanels(g){
     const timber='#f8e6c2',milk='#fff8e5',red='#b73120',shade='#7f1f14'
     const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
     const word=(txt,x,y,px,w,c=milk,font='Arial',weight='bold')=>{
        g.font=weight+' '+px+'px '+font;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y,w)
     }
     rect(0,0,768,640,red)
     const rnd=k.rng(6053)
     // Vinyl lettering on the crimson fascia. Narrow corrugations
     // reappear toward the return at the equipment door.
     const wash=g.createLinearGradient(0,0,0,102)
     wash.addColorStop(0,'#7c1c15');wash.addColorStop(.11,'#c73226')
     wash.addColorStop(.65,'#c13425');wash.addColorStop(.96,'#8e2216')
     rect(0,0,768,101,wash)
     word('EATALY',215,54,76,341,'#8f2417')
     word('EATALY',213,51,76,341)
     rect(378,24,2,56,timber)
     word('GELATO  •  CAFFÈ',560,40,30,314)
     word('F L A T I R O N   P L A Z A',560,72,18,311,timber)
     // Side illustration. Hand-drawn cones and scoops on thin rays.
     g.save();g.beginPath();g.rect(0,104,512,535);g.clip()
     rect(0,104,512,536,'#b32f21')
     for(let j=0;j<30;j++){
        const a=j*tau/30
        g.fillStyle='#da5534';g.beginPath();g.moveTo(256,390)
        g.arc(256,390,538,a,a+.084);g.fill()
     }
     g.strokeStyle=timber;g.lineWidth=3;g.strokeRect(14,117,484,506)
     rect(39,137,434,47,red)
     word('E A T A L Y',256,162,30,369)
     word('Gelato',251,239,118,438,'#72291c','Georgia','italic bold')
     word('Gelato',246,233,118,438,milk,'Georgia','italic bold')
     word('F AT T O    A    M A N O',252,313,24,363)
     for(const [dx,r,color,sh] of [[158,-.32,'#9eac69','#435832'],[363,.32,'#fcaf98','#b0472e'],[261,.01,'#f6e2af','#cc8753']]){
        g.save();g.translate(dx,449);g.rotate(r)
        g.fillStyle='#e8a450';g.beginPath();g.moveTo(-55,-5);g.lineTo(55,-5);g.lineTo(0,151);g.fill()
        g.save();g.clip()
        g.strokeStyle='#a75c2a';g.lineWidth=3
        for(let i=-6;i<=9;i++)for(const s of S){
          g.beginPath();g.moveTo(s*(-94),i*19);g.lineTo(s*94,i*19+176);g.stroke()
        }
        g.restore()
        const disc=(x,y,d,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,d,0,tau);g.fill()}
        disc(0,-26,59,sh);disc(0,-34,57,color)
        for(let i=-2;i<=2;i++)disc(i*24,-5-3*rnd(),14+rnd()*3,color)
        for(let i=0;i<60;i++){
           const a=rnd()*tau,r=rnd()*45
           disc(r*cos(a),-34+sin(a)*r,1.8+rnd()*2.5,i%5===0?milk:sh)
        }
        g.restore()
     }
     rect(49,564,415,49,shade)
     word('PISTACCHIO   •   FRAGOLA   •   CREMA',256,588,19,385,timber)
     g.restore()
     for(let i=0;i<13;i++){
       const x=512
       rect(x,106+i*12,256,6,i%2?'#b2261c':'#c33426')
     }
     word('ORDINA',639,168,42,213)
     word('ORDER HERE',639,213,23,211,timber)
     rect(514,262,254,147,shade)
     word('RITIRA',639,312,42,213)
     word('PICK UP',639,362,23,211,timber)
     rect(513,411,255,230,'#faf1dc')
     word('FLATIRON',639,459,33,221,shade)
     word('NEW YORK',639,502,21,221,'#774226')
     rect(542,527,195,2,'#d3965d')
     word('C A F F È',639,560,24,214,shade)
     word('TO GO',639,601,27,207,'#61311a')
   })
   sheet.anisotropy=4
   const mat=new T.MeshStandardMaterial({map:sheet,roughness:.454,metalness:.052,emissiveMap:sheet,emissive:0x7e6653,emissiveIntensity:.655})
   const panels=[[0,0,768,101],[0,104,512,536],[512,106,256,151],[514,262,254,147],[513,411,255,229]].map(([x,y,w,h])=>{
      const g=flat.clone(),uv=g.attributes.uv
      for(let i=0;i<4;i++)uv.setXY(i,(x+1.5+(w-3)*uv.getX(i))/768,1-(y+1.5+(h-3)*(1-uv.getY(i)))/640)
      return g
   })
   mat.name='Flatiron Plaza • gelateria'
   const panel={mat,panels}
   phases(function gelatoVinyl(){m.gelateria=panel})
   return panel
 }
 function cafe(){
   const panels=far?null:kioskPanel()
   const decal=(id,x,y,z,w,h,a=0)=>{
     k.add(panels.panels[id],panels.mat,pose.makeRotationY(a).scale(vec.set(w,h,1)).setPosition(x,y,z))
   }
   G(gelateria[0],.007,gelateria[1],gelateria[2],()=>{
     const enamel=0xbc3825,deep=0x8e2018,lip=0x671d17,alloy=0x918a80
     if(far){B(0,1.418,0,4.967,2.836,3.104,enamel);return}
     // Both service counters fit behind the collision envelope. The
     // centre wall is a shared cold store between the two workstations.
     B(0,.075,0,4.967,.15,3.104,enamel)
     B(0,.541,0,4.701,.819,.667,lip)
     B(0,1.662,0,4.739,1.538,.291,0x3a211b)
     B(0,2.661,0,4.967,.537,3.104,deep)
     B(0,3.016,0,5.178,.609,3.396,enamel)
     B(0,3.321,0,5.228,.043,3.426,lip)
     B(0,3.358,0,4.991,.044,3.245,alloy)
     for(const t of S)phases(function cafeFront(){
       G(0,0,0,t>0?0:PI,()=>{
         B(0,2.689,1.73,5.114,.061,.133,lip)
         decal(0,0,3.016,1.704,5.053,.581)
         B(0,.566,1.309,4.967,.86,.486,enamel)
         B(0,1.021,1.331,4.799,.094,.586,wood)
         B(0,1.078,1.337,4.805,.024,.601,0xd9d0b9)
         B(0,2.559,1.941,4.824,.115,1.081,enamel,0,.102)
         B(0,2.479,2.457,4.854,.161,.067,deep)
         for(const s of S){
           B(2.383*s,1.302,1.49,.182,2.598,.23,deep)
           R(2.186*s,2.47,2.398,2.186*s,1.957,1.617,.021,pewter,5)
         }
         B(2.443,1.361,0,.191,2.706,3.172,enamel)
         B(2.541,1.524,0,.067,2.214,2.209,lip)
         decal(1,2.58,1.529,0,2.13,2.128,PI*.5)
         graphic(5,-.319,1.772,.151,3.775,1.263)
         B(1.839,1.725,.176,.757,1.277,.047,0x39251c)
         if(!near)return
         B(0,.096,1.57,4.989,.108,.079,lip)
         B(0,.046,1.55,4.99,.061,.036,black)
         for(let i=-9;i<=9;i++){
           const x=i*.234
           B(x,.545,1.576,.113,.79,.061,deep)
           B(x+.045,.537,1.61,.019,.771,.012,0xd14b35)
         }
         for(let s of S){
           B(2.523,1.33,s*1.497,.107,2.704,.139,deep)
           B(2.548,1.309,s*1.324,.048,2.514,.066,pewter)
           for(let y of [.371,1.311,2.325]){
              B(2.594,y,s*1.422,.059,.094,.285,alloy)
              B(2.634,y,s*1.308,.028,.051,.054,pewter)
           }
         }
         B(0,2.441,2.294,4.357,.037,.123,assets.lit)
         B(0,2.394,.558,3.22,.03,.164,assets.lit)
         // Open aperture with a full metre of parallax, bracketed shelves,
         // warm edge lights, and three irregular stacks of small cups.
         for(let j=-2;j<=2;j++){
            B(-.319+j*.935,1.774,.232,.037,1.24,.146,bronzed)
            B(-.321,1.665+j*.258,.249,3.768,.04,.216,wood)
            B(-.321,1.664+j*.258,.364,3.764,.014,.016,0xe6c398)
         }
         for(let j=0;j<2;j++){
           if(!j)B(1.59,1.962,1.108,1.112,.816,.073,0x38241f)
           graphic(3+j,1.323+j*.536,1.96,1.151,.501,.766)
           R(1.161+.902*j,2.357,1.138,1.161+.902*j,2.449,1.138,.012,black,4)
         }
         for(const s of S){
           const x=.092+s*1.006
           B(x,2.299,2.329,.747,.269,.032,lip)
           decal(s===1?2:3,x,2.299,2.348,.726,.247)
         }
         B(-.538,1.192,1.258,3.015,.208,.43,alloy)
         B(.468,1.281,1.076,.935,.03,.144,0x817d79)
         B(-.538,1.442,1.495,2.996,.373,.018,m.glass,0,-.235)
         B(-.538,1.631,1.451,3.012,.041,.076,pewter)
         B(-.538,1.612,1.236,2.996,.016,.394,m.glass)
         B(-.538,1.588,1.425,2.946,.018,.027,assets.lit)
         B(-.538,1.281,1.482,3.011,.041,.053,pewter)
         for(const q of [-2.032,-1.031,-.036,.963]){
           B(q,1.454,1.496,.023,.379,.029,pewter,0,-.235)
           B(q,1.621,1.232,.023,.037,.411,pewter)
         }
         G(0,0,-.534,0,()=>phases(gelato,coffee))
         if(fine)phases(pastryCase)
       })
     })
   })
   if(!near)return
   // The ten pots consume one shared random sequence. Preserve both
   // their order and the parent plaza frame across the work slices.
   for(let i=0;i<pots.length;i+=2)phases(function cafePots(){
     pot(...pots[i])
     if(pots[i+1])pot(...pots[i+1])
   })
 }
 function pastryCase(){
   // Machine, knock box, cup towers and the back line below the till.
   const inox=0xb1aba1,brown=0x43241e
   B(1.773,1.437,.619,.853,.587,.562,brown)
   B(1.773,1.646,.733,.837,.263,.441,inox)
   B(1.773,1.59,.973,.774,.048,.041,black)
   B(1.773,1.197,.749,.802,.088,.462,slate)
   for(let i=0;i<3;i++){
     const x=1.53+.253*i
     column(x,.949,.04,1.448,1.588,inox,6)
     R(x,1.481,.959,x-.081,1.482,1.051,.018,black,5)
   }
   for(let j=0;j<4;j++){
     const x=-1.904+.223*j
     column(x,.778,.067,1.078,1.741+.061*j,0xc39052,8)
     for(let i=0;i<6;i++)column(x,.778,.076,1.489+.061*j+i*.05,1.494+.061*j+i*.05,0x956435,8)
   }
   for(let i=0;i<7;i++){
     const x=-1.281+i*.239,h=1.872+.189*rng(42+i)
     B(x,h-.172,.371,.167,.334,.193,i%2?0xdfbe77:0xc73b2e)
     B(x,h,.379,.16,.019,.161,0x67382a)
     B(x,h-.148,.474,.121,.124,.012,bone)
     B(x,h-.159,.482,.073,.023,.01,i%2?0x87513a:0x893e3f)
   }
   for(let i=0;i<3;i++){
      const x=-1.977+i*.327
      column(x,1.121,.079,1.625,1.784,i===1?0xc13228:bone,7)
      for(let j=0;j<7;j++)column(x,1.121,.086,1.772+j*.012,1.778+j*.012,i===1?bone:0x963b26,7)
   }
 }
 function gelato(){
   for(let i=0;i<9;i++){
      const x=-1.869+i*.333
      B(x,1.338,1.831,.319,.076,.279,pewter)
      const c=[0x7e4331,0xe49a8c,0x9baf6f,0xebcc99,0xc05147,bone][i%6]
      B(x,1.39,1.829,.291,.058,.254,c)
      if(fine){
        for(let a=-1;a<=1;a++)for(let j=0;j<3;j++){
           const u=x+a*.087-.022+.038*rng(i+j),v=1.752+j*.071
           add('scoop'+c,({spin})=>spin(0,0,[[.062,0],[.057,.036],[0,.058]],6,c),u,1.406+.018*rng(i+a+j),v)
        }
      }
      B(x,1.478,1.807,.082,.121,.027,bone,0,-.423)
   }
 }
 function coffee(){
   for(let i=0;i<4;i++){
      const x=1.153+.268*i,y=1.346+.067*i
      column(x,1.794,.071,1.126,y,i%2?light:bone,7)
      for(let j=0;j<=4;j++)column(x,1.794,.076,y-.02*j,y-.02*j+.006,0xbe7158,7)
      column(x,1.794,.063,y+.002,y+.004,0x4b3830,7)
   }
   B(.641,1.282,1.776,.398,.296,.113,black,0,.237)
   B(.641,1.279,1.852,.336,.231,.046,sky,0,.237)
 }
 function pot(x,z){
   lathe(x,z,[[.512,.015],[.555,.091],[.682,.727],[.702,.781],[.667,.797],[.645,.694]],14,greyPlanter)
   column(x,z,.648,.682,.717,soil,10)
   if(fine)for(let i=0;i<4;i++){
      const y=.21+i*.139
      lathe(x,z,[[.586+.028*i,y],[.593+.028*i,y+.024],[.588+.028*i,y+.036]],14,0xa49d93)
   }
   // Break up the edges of the planter instead of crossing two large
   // leaf cards exactly on the centre line. Keep stems rooted in the soil.
   const n=fine?12:6,t=rnd()>.5?27:28
   for(let i=0;i<n;i++){
      const a=tau*i/n,w=.505+rnd()*.244,d=.196+.267*rnd()
      let H=.321+rnd()*.396
      card(x+d*cos(a),.71+H*.5,z+d*sin(a),w,H,m.bloom,-a+.36*sin(3*a),i%3?t:26)
      if(fine){
         const X=x+d*cos(a+.31),Z=z+d*sin(a+.31),h=.999+rnd()*.441
         R(x+.162*cos(a),.695,z+.162*sin(a),X,h,Z,.012,leaf,3)
         for(let j=0;j<3;j++){
            const a=j*2.094+i
            const p=[X,h,Z],q=[X+.066*cos(a),h+.043,Z+.066*sin(a)]
            const e=[X+.044*cos(a+.531),h+.047,Z+.044*sin(a+.531)]
            const o=[X+.049*cos(a+1.168),h+.057,Z+.049*sin(a+1.168)]
            face(p,o,e,q,[0xf1a428,0xd95229,0xf5dc72][i%3])
         }
      }
   }
   for(let i=0;i<3;i++){
      const a=tau*i/3+.543
      if(z>=-97){
         // The Flatiron sightline crosses the 23rd St containers at eye
         // level. Stagger the stems around a triangle to avoid a vertical
         // depth seam through the three central sprays.
         card(x+.142*cos(a),1.169+i*.021,z+.142*sin(a),.531,.949,m.bloom,PI/2-a,26+i)
      }else card(x,1.169,z,.622,.949,m.bloom,PI*i/3,26+i)
   }
 }
 return {table,publicPlaza,chairs,cafe}
}
 function occupancy(i){
   const [x,z]=i<tables.length?seats[i*2]:southSeats[(i-tables.length)*2],{imul}=Math
   let n=imul(round(x*100),19349663)^imul(round(z*100),73856093)
   n=imul(n^(n>>>16),0x7feb352d);n=imul(n^(n>>>15),0x846ca68b)
   n=(n^(n>>>16))>>>0
   if(n%100>=(i<26?67:59))return 0
   return (n>>>10)%9<6?3:1+((n>>>8)&1)
 }
Object.assign(window.MadisonCafe,{seats,block,tables,parasols,southSeats,southTables,southSkin,northSkin,containers,occupied:occupancy,northEdge,gelato:barista(-1),gelatoBack:barista(1)})
})()
