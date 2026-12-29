// Delancey at the Bowery. Add this script to the city district list, then
// in EastRiverSouth.custom(k,f,near) before its default storefront dispatch,
//     if(window.BoweryBallroom?.front(k,f,near))return true
// CitySurvey keeps both roofs, the 10.30 m / 15.50 m stepped venue shell,
// all side walls and the original footprints. No music or interiors.
// The 6 Delancey portal is BIN 1005699, street edge 1. BIN 1077635 edge 8
// is the easterly half of 10–12 Delancey. Leave the Lancey and corner
// premises alone, as Essex already builds 1077631 and 1005673.
//
// References checked against the city survey and the station approach
// https://mercuryeastpresents.com/boweryballroom/venue-info/
// https://www.untappedcities.com/bowery-ballroom-shoe-store-nyc/
// https://www.timeout.com/newyork/music/bowery-ballroom
// https://www.nychinatown.org/storefronts/delancey/6delancey.html
// https://www.lanceynyc.com/
// https://www.apartmenthomeliving.com/apartment-finder/10-12-Delancey-St-New-York-NY-10002-1936547
// Tracery, hardware, finishes and fitted notices are interpretations.
// The paper graphics are original. The secondary retail bay is neutral.
//
// CPU checks used the actual CitySurvey fronts, relief.bin and the
// Bowery station headhouse. Both entrances have no portal in portals.bin.
// Eye (696.08, -142.62), yaw 1.00, pitch .27 sees the engraving, main
// fanlight, octagon, awnings and notices. From (708.10, -128.30) the
// headhouse sign legitimately hides part of the west valance.
// At pedestrian height, the furthest fitting projects .372 m. At
// least 4.47 m is open between these details and the headhouse rail.
// Thirty vertical threshold probes found 95–128 mm of exposed step.
// The 3.6 mm all-face proximity pass reports zero hits on either LOD.
// Sync, staged and cancelled/retried geometry are byte-equivalent.
// Two combined fronts occupy 8,084 near / 1,896 mid triangles and five
// packed meshes in isolation. Only the 768 x 512 print page is custom.
;(()=>{
'use strict'
const {PI,hypot,abs,sin,cos,atan2}=Math,TWO=2*PI,S=[-1,1]
const shadow=0x282622,ink=0x15191a,iron=0x262927,flax=0xd6c8ad,
 zinc=0x676b65,soot=0x534e44,cream=0xe5d6b9,gray=0x9d9585,brass=0xa57c47,
 pewter=0x797465,bronze=0x614933,brick=0x855340,green=0x33534b
// A single small print sheet, using the same map-only material as the
// other street banners. No canvas readback or per-frame work.
const printCells=[
 [0,0,522,69],[0,69,522,45],[0,114,522,47],
 [522,0,246,77],[522,77,246,45],[522,122,246,39],
 [448,164,320,197],[448,361,320,151]
]
for(let i=0;i<8;i++)printCells.push([(i%4)*112,164+(i>3?174:0),112,174])
function printStock(k){
 const cache=k.shared
 if(cache.boweryPress)return cache.boweryPress
 const map=k.tex(768,512,c=>{
   const paint=(x,y,w,h,shade)=>{c.fillStyle=shade;c.fillRect(x,y,w,h)}
   const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TWO);c.fill()}
   function fill(text,x,y,w,px,color,font='Arial',weight='bold'){
     c.fillStyle=color;c.font=weight+' '+px+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y,w)
   }
   function line(x,y,u,v,width,color){
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   function fade(x,y,X,Y,...shades){
     const grad=c.createLinearGradient(x,y,X,Y)
     shades.forEach((a,i)=>grad.addColorStop(i/(shades.length-1),a))
     return grad
   }
   for(let i=0;i<printCells.length;i++){
     const [x,y,w,h]=printCells[i],R=k.rng(3288+751*i)
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
     if(!i){
       paint(0,0,w,h,fade(0,0,0,h,'#837767','#cabda8','#bdb29c','#b4a48b'))
       for(let j=0;j<259;j++)paint(w*R(),h*R(),.8+R()*2.1,.56+R()*1.4,j%2?'#62452619':'#fff5d333')
       const letters='T R E E - M A R K    S H O E S'
       fill(letters,261,39,481,37,'#ffeecc','Georgia')
       fill(letters,260,37,481,37,'#534c41','Georgia')
       fill(letters,261,36,481,37,'#81725d','Georgia')
     }else if(i<=2){
       paint(0,0,w,h,fade(0,0,0,h,'#101313','#292925','#161719'))
       fill(i===1?'B O W E R Y B A L L R O O M . C O M':'B O W E R Y   B A L L R O O M',
         w*.5,h*.52,w*.818,25,'#f5e9d2',i===1?'Arial':'Georgia')
       for(let j=0;j<7;j++)paint(j*(w-10)/6+3,0,2,h,'#eee5d212')
     }else if(i===3){
       paint(0,0,w,h,'#292823')
       c.lineWidth=2;c.strokeStyle='#c0a56c';c.strokeRect(7,7,w-14,h-14)
       fill('6   D E L A N C E Y   S T',w*.5,29,202,19,'#d9c5a1','Georgia')
       fill('B O W E R Y    B A L L R O O M',w*.5,53,201,15,'#f3dac1')
     }else if(i===4){
       paint(0,0,w,h,'#263332')
       fill('1 0   •   1 2    D E L A N C E Y',w*.5,24,w*.829,23,'#d5ccaa','Georgia')
     }else if(i===5){
       paint(0,0,w,h,'#9b2a1a')
       fill('E X I T     O N L Y',w*.5,21,182,27,'#fff7e6')
     }else if(i===6){
       // Rubbed bottom rail and worn, painted-over chalk on the roller.
       paint(0,0,w,h,fade(0,0,0,h,'#282e2c','#6b726d','#525752','#303236'))
       for(let j=0;j<166;j++){
         const X=R()*w
         paint(X,191,1+R()*6,-(R()**2)*68,j%2?'#271a1636':'#c4b49b27')
       }
       for(let j=0;j<3;j++){
         c.save();c.translate(17+j*105,117+R()*39);c.rotate(-.24+j*.162)
         c.beginPath();c.moveTo(0,-9)
         for(let n=0;n<8;n++){
           const x=10*n
           c.bezierCurveTo(x+7,-20-58*R(),x+19,30*R(),x+10,-14*R())
         }
         c.bezierCurveTo(149,-41,-51,17,69,7)
         c.strokeStyle='#1c202390';c.lineWidth=4;c.stroke()
         c.strokeStyle=j===1?'#b2825b9c':'#d1cfbfa8';c.lineWidth=1.62;c.stroke()
         c.restore()
       }
       for(let j=0;j<35;j++){
         const y=j*5.83
         paint(0,y,w,1.2,'#0c1316a0')
         paint(0,y+1.4,w,.64,'#ebd7be87')
       }
       paint(0,0,w,h,fade(0,0,w,0,'#171819a0','#d8c7aa09','#ffffff07','#11141869'))
     }else if(i===7){
       // A muted weathered metal service door and inspection notices.
       paint(0,0,w,h,fade(0,0,w,0,'#102020','#253631','#403d36','#172320'))
       for(let j=0;j<32;j++){
         const W=5+R()*23,H=3+R()*14,X=R()*w,Y=R()*h
         c.save();c.translate(X,Y);c.rotate(-.26+R()*.55)
         paint(0,0,W,H,['#221b18','#9f4e3d','#cfbd98','#929995','#a6844b'][j%5])
         paint(1,1,W-2,H*.24,'#f0e4c183');paint(3,H*.6,W*.5,.97,'#26251ea0')
         c.restore()
       }
     }else{
       const j=i-8,bg=['#162432','#dee2cb','#b44027','#efe3d0','#60304c','#ecb03e','#274736','#26212b'][j],
         tint=['#bf5733','#193b42','#efe3bd','#292423','#db9685','#623924','#a3bba0','#e07656'][j],
         type=[3,1,5].includes(j)?'#1c2320':'#f6e8c9'
       paint(0,0,w,h,bg)
       if(j%4===0){
         // Offset letterpress halftone and acoustic waves.
         for(let n=0;n<51;n++){
           const y=67+sin(n*.18)*14
           line(5+n*2,y+6*R(),5+n*2,117+11*sin(n*.36),1.6,tint)
         }
         disk(56,89,23,bg);disk(56,89,17,tint);disk(56,89,3,bg)
       }else if(j%4===1){
         for(let n=0;n<5;n++){
           const x=n*23-4,y=66+R()*19
           paint(x,y,21,129-y,tint)
           for(let b=0;b<5;b++)for(let m=0;m<3;m++)paint(x+4+m*5,y+6+b*8,2.4,4,R()<.35?bg:'#dbab64')
           line(x+5,y,x+5,y-10,1,tint)
         }
         for(const n of [0,1,2,3])line(0,95+n*8,97,55+n*8,.8,bg)
         disk(82,57,11,tint)
       }else if(j%4===2){
         for(let n=0;n<14;n++){
           c.save();c.translate(55,91);c.rotate(n*.19)
           c.strokeStyle=tint;c.lineWidth=1.25
           c.beginPath();c.ellipse(3,0,10+n,42,0,0,TWO);c.stroke();c.restore()
         }
         disk(57,91,9,tint)
       }else{
         for(let n=0;n<9;n++){
           disk(55+n*.88,86+n,39-n*3,n%2?bg:tint)
         }
         for(let m=0;m<5;m++)paint(16+m*7,52+m*7,44,2,bg)
       }
       const title=['THE BOWERY','DELANCEY','LIVE','LOWER EAST','BOWERY','NEW YORK','STAGE','THE HALL'][j]
       fill(title,56,25,94,j%3?22:29,type,j%2?'Georgia':'Arial')
       fill(['BALLROOM','NEW YORK CITY','AT THE BOWERY','SIDE','BALLROOM','LOWER EAST SIDE','ON DELANCEY','6 DELANCEY ST'][j],56,42,92,9,type)
       paint(11,135,91,1.8,tint)
       fill(['NEW YORK CITY','B O W E R Y','6 DELANCEY','B A L L R O O M'][j%4],56,145,90,8,type)
       for(let n=0;n<3;n++)paint(16,153+n*2.6,53+27*R(),1,type)
       for(let n=0;n<76;n++)paint(R()*w,R()*h,.7+R()*1.5,.7,'#fff4d530')
       c.lineWidth=1;c.strokeStyle='#fff0ba72';c.strokeRect(5,5,w-10,h-10)
     }
     c.restore()
   }
 })
 const mat=new k.T.MeshStandardMaterial({map,roughness:.86,emissive:0x0c0a08})
 mat.name='Delancey | printed stock'
 cache.boweryPress=mat
 return mat
}
function build(k,f,near,ballroom){
 const {T,plane:face}=k
 // Past the street detail tier, retain each profile and project only
 // thin backed trims onto their precise outer faces. The arch, all
 // overhanging elements, metal escape and cornice keep depth.
 const box=near?k.section:(x,y,z,w,h,d,m,mask,ry,rx,rz)=>{
   if((mask&16)&&d<.195&&z<.39&&!rx&&!ry)
     face(x,y,z+d*.5,w,h,m,0,0,rz)
   else k.section(x,y,z,w,h,d,m,mask,ry,rx,rz)
 }
 const c=cos(f.ry),s=sin(f.ry)
 const level=(x,z=.254)=>k.height(f.x+x*c+z*s,f.z-x*s+z*c)-f.base
 const W=f.w-.034,A=W*.5,H=f.h
 const limestone=k.finish('limestone'),glass=k.finish('glass')
 const paper=printStock(k),stock=new T.PlaneGeometry(),M=new T.Matrix4()
 function print(id,x,y,z,w,h,roll=0){
   const [u,v,U,V]=printCells[id],uv=stock.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+2.42+(i%2?U-4.84:0))/768,1-(v+2.42+(i>1?V-4.84:0))/512)
   k.add(stock,paper,M.makeRotationZ(roll).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 const scale=new T.Vector3()
 function strip(x,y,X,Y,z,width,depth,m,mask=28){
   box((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y),width,depth,m,mask,0,0,atan2(Y-y,X-x))
 }
 // Polygons form the stone reveals, fanlight, and actual glass in both
 // octagons. Only visible sides of the mouldings have returns.
 function metalwork(){
   const groups=new Map()
   function facet(m,...points){
     let q=groups.get(m)
     if(!q){q={p:[],u:[],index:[]};groups.set(m,q)}
     const o=q.p.length/3
     for(let i=0;i<points.length;i++){
       const p=points[i]
       q.p.push(...p);q.u.push(p[0],p[1])
       if(i>1)q.index.push(o,o+i-1,o+i)
     }
   }
   function band(x,y,z,r,t,m,n,a=0,length=PI,reach=0,seam=0){
     const step=length/n
     for(let j=0;j<n;j++){
       const A=a+j*step+seam,B=a+(j+1)*step-seam
       const p=(theta,d,h=z)=>[x+d*cos(theta),y+d*sin(theta),h]
       const l=p(A,r),u=p(B,r),o=p(A,r+t),q=p(B,r+t)
       if(r>.0001)facet(m,l,o,q,u)
       else facet(m,l,o,q)
       if(reach>0&&(near||reach>.115)){
         facet(m,q,o,p(A,r+t,z-reach),p(B,r+t,z-reach))
         if(r>.0001)facet(m,l,u,p(B,r,z-reach),p(A,r,z-reach))
       }
     }
   }
   function finish(){
     for(const [m,q] of groups){
       const geom=new T.BufferGeometry()
       geom.setAttribute('position',new T.Float32BufferAttribute(q.p,3))
       geom.setAttribute('uv',new T.Float32BufferAttribute(q.u,2))
       geom.setIndex(q.index)
       k.add(geom,m)
     }
   }
   return {facet,band,finish}
 }
 function upper(){
   // Panel joints stop at the projecting belt above the shopfront.
   // The rear ballroom loft is higher than this shallow front block.
   const C=H-.36
   box(0,H*.5-.172,.076,W,H+.345,.103,limestone,31)
   for(const x of S){
     box(x*(A-.248),(H+4.39)*.5,.135,.456,H-4.39,.153,gray,19)
     box(x*(A-.258),(H+4.382)*.5,.189,.337,H-4.383,.163,limestone,19)
     box(x*2.513,5.599,.167,.317,2.356,.159,limestone,19)
     box(x*2.495,6.693,.192,.486,.196,.259,flax,31)
     box(x*2.499,6.535,.153,.445,.086,.209,gray,31)
   }
   const pitch=(C-4.65)/10.5
   for(let i=0;i<=10;i++){
     const y=4.65+i*pitch
     face(0,y,.141,W-.062,.016,0x7d7366)
     if(!near)continue
     for(let j=-3;j<=3;j++){
       const x=(j+(i%2?-.31:.16))*1.467
       face(x,y+.5*pitch,.144,.013,pitch-.015,0x907f70)
     }
     for(const x of S)face(x*(A-.258),y,.277,.329,.014,soot)
   }
   for(const [y,depth,h,m] of [[.066,.325,.149,limestone],[-.111,.275,.176,flax],[-.238,.207,.083,soot],[-1.031,.237,.158,gray]]){
     const d=depth+.077
     box(0,C+y,d*.5+.069,W+.016,h,d,m,31)
   }
   box(0,H-.047,.141,W+.023,.123,.541,gray,31)
   box(0,H+.048,.139,W+.029,.059,.573,pewter,31)
   box(0,C-.65,.228,6.861,.852,.207,0xa0927a,31)
   print(0,0,C-.659,.357,6.499,.823)
   for(const d of S){
     box(d*3.396,C-.653,.283,.263,.774,.213,limestone,31)
     box(d*4.515,C-.649,.146,1.942,.493,.08,0xad9f89,31)
     box(d*4.506,C-.636,.192,1.765,.353,.106,limestone,31)
   }
   if(!near)return
   for(let i=-19;i<=19;i++)box(.302*i,C-.221,.299,.139,.156,.125,0xb8aa93,27)
   for(const d of S){
     for(const X of [2.784,A-.246]){
       const x=d*X
       box(x,8.629,.204,.331,.122,.103,gray,31)
       box(x,8.793,.192,.147,.239,.135,flax,31)
     }
     for(let i=0;i<7;i++)face(d*(3.858+i*.211),C-.71,.254,.022,.193,0x998b77)
   }
 }
 function fanlight(){
   const {facet,band,finish}=metalwork()
   const Y=6.314,R=2.113,base=4.462,n=near?24:16
   // Solid dark reveals behind the archivolt. The bottom and the fan
   // of glass meet without running coplanar rectangles behind the arch.
   face(0,(Y+base)*.5,.166,R*2,Y-base,glass)
   band(0,Y,.166,0,R,glass,n)
   band(0,Y,.223,R-.038,.497,0x534b3e,n,0,PI,.084)
   band(0,Y,.284,R+.066,.335,limestone,near?19:13,0,PI,0,.0031)
   band(0,Y,.342,R+.356,.118,0xb2a58f,n,0,PI,.118)
   band(0,Y,.316,R+.014,.097,flax,n,0,PI,.089)
   band(0,Y,.291,R-.101,.123,iron,n,0,PI,.074)
   for(const d of S){
     box(d*(R-.038),(base+Y)*.5,.238,.134,Y-base,.114,iron,19)
     box(d*(R+.142),(base+Y)*.5,.258,.197,Y-base,.166,limestone,19)
     box(d*(R+.344),(base+Y)*.5,.233,.084,Y-base,.113,gray,19)
     box(d*(R+.195),Y-.037,.289,.502,.133,.209,flax,31)
     box(d*(R+.195),Y-.147,.241,.444,.062,.216,gray,31)
   }
   facet(0xc3b79f,[-.148,Y+2.058,.381],[.148,Y+2.058,.381],[.286,Y+2.641,.381],[-.286,Y+2.641,.381])
   box(0,Y+2.678,.289,.622,.112,.241,limestone,31)
   box(0,Y+2.326,.366,.213,.459,.104,flax,31)
   // Iron spokes, wired glass and the small central grille.
   for(let j=-3;j<=3;j++){
     const x=j*.521
     box(x,(base+Y)*.5,.215,j%2?.037:.076,Y-base,.066,iron,19)
   }
   box(0,Y,.276,4.216,.119,.171,iron,28)
   box(0,base+.443,.231,4.159,.059,.124,iron,28)
   const rays=near?12:8
   for(let j=1;j<rays;j++){
     const a=j*PI/rays,X=cos(a),v=sin(a)
     strip(X*.414,Y+v*.414,X*2.065,Y+v*2.065,.212,j%2?.032:.047,.061,iron)
   }
   band(0,Y,.257,.379,.093,iron,n)
   band(0,Y,.269,1.545,.064,iron,n)
   if(near){
     band(0,Y,.27,1.86,.042,iron,n)
     band(0,Y,.327,R-.021,.024,pewter,n)
     for(let j=0;j<12;j++){
       const d=(j+.5)*PI/12
       band(1.732*cos(d),Y+1.732*sin(d),.285,.118,.022,iron,9,0,TWO)
     }
     for(let j=-8;j<=8;j++){
       const x=j*.232
       band(x,Y-.23,.274,.072,.021,iron,8,0,TWO)
       box(x,Y-.204,.241,.021,.369,.042,iron,19)
     }
     for(const y of [Y-.395,Y-.06])box(0,y,.275,4.138,.033,.061,iron,28)
     for(let i=-2;i<=2;i++)box(i*.11,Y+.174,.271,.015,.273,.038,iron,19)
   }
   // Eight-sided swing lights, set back inside a paired stone frame.
   for(const d of S){
     const x=d*4.109,y=6.832,n=8,a=PI/8
     band(x,y,.231,0,.824,glass,n,a,TWO)
     band(x,y,.273,.799,.226,0x585243,n,a,TWO,.068)
     band(x,y,.344,.835,.131,limestone,n,a,TWO,.101)
     band(x,y,.322,.738,.092,iron,n,a,TWO)
     box(x,y,.267,.054,1.402,.067,iron,19)
     box(x,y,.284,1.442,.042,.063,iron,28)
     box(x,y-.992,.186,1.542,.103,.265,flax,31)
     if(!near)continue
     band(x,y,.373,.939,.059,0xc2b39d,n,a,TWO,.078)
     band(x,y,.328,.122,.047,iron,n,a,TWO)
     for(let j=0;j<4;j++){
       const t=PI/4+j*PI/2
       strip(x+.097*cos(t),y+.097*sin(t),x+.753*cos(t),y+.753*sin(t),.258,.026,.039,iron)
     }
     for(const s of S){
       box(x+s*.513,y-1.157,.188,.191,.227,.186,gray,31)
       box(x+s*.513,y-1.091,.256,.224,.184,.134,limestone,31)
       box(x+s*.51,y+1.059,.192,.261,.328,.173,flax,31)
       box(x+s*.51,y+1.105,.238,.197,.104,.143,0x927d61,31)
     }
     box(x,y+1.291,.172,1.929,.138,.219,limestone,31)
     box(x,y+1.387,.173,2.087,.078,.254,gray,31)
     for(let j=-2;j<=2;j++)face(x+j*.167,y+1.094,.219,.067,.193,0x897c66)
   }
   finish()
 }
 // A shallow shopfront, tucked close to the surveyed street plane.
 // Only the eaves extend more than 38 centimetres onto the sidewalk.
 function entrance(){
   box(0,2.097,.121,W-.041,4.713,.069,ink,31)
   for(const d of S){
     // The four pier shoes and both thresholds follow the actual terrain.
     for(const j of [0,1]){
       const X=d*(j?A-.225:2.515),y=level(X)
       box(X,(y+4.425)*.5,.197,j?.416:.535,4.471-y,.159,limestone,19)
       box(X,y+.239,.227,j?.441:.577,.579,.204,pewter,23)
       box(X,y+.566,.231,j?.458:.594,.081,.215,gray,31)
       box(X,3.859,.209,j?.463:.617,.211,.216,gray,31)
       if(near){
         for(let i=0;i<5;i++)face(X,.986+i*.591,.285,j?.418:.53,.013,0x8f8475)
         for(const s of S)box(X+s*.127,2.122,.259,.038,2.818,.069,0xc8b8a2,19)
         box(X,3.682,.268,.287,.129,.131,0xb6a78f,31)
       }
     }
     const x=d*.552,y=level(x)
     box(x,(2.639+y)*.5,.193,1.094,2.684-y,.071,iron,19)
     face(x,(2.514+y+.371)*.5,.237,.942,2.143-y,glass)
     box(x,y+.039,.217,1.076,.117,.194,gray,31)
     box(x,y+.259,.226,1.031,.341,.077,0x363531,19)
     box(x,y+1.047,.246,1.031,.09,.071,ink,31)
     for(const sign of S)box(x+sign*.502,(y+2.636)*.5,.24,.068,2.663-y,.076,iron,19)
     // Pasted sheets are inset from both the meeting stile and the bar.
     print(d<0?8:10,x+.146*d,y+1.65,.247,.541,.842,d*.018)
     if(near){
       box(x,y+.106,.262,.987,.019,.042,zinc,28)
       box(x,y+.388,.261,.997,.027,.039,zinc,28)
       box(x,2.522,.254,.934,.078,.068,0x202123,28)
       print(d<0?13:9,x+.148*d,y+.699,.246,.328,.46,d*.026)
       const X=x-d*.391
       box(X,y+1.241,.349,.038,.696,.045,brass,63)
       for(const h of [.938,1.539])box(X,y+h,.293,.061,.057,.119,bronze,31)
       for(const h of [.199,2.213])box(x+d*.519,y+h,.279,.034,.164,.036,pewter,19)
       box(x,2.602,.26,.467,.069,.093,zinc,31)
       strip(x-.173,2.608,x+.036,2.526,.314,.022,.042,iron)
     }
     const a=d*1.688,g=level(a)
     box(a,(2.986+g)*.5,.192,1.051,3.084-g,.073,ink,19)
     face(a,(2.889+g+.412)*.5,.239,.997,2.477-g,glass)
     box(a,g+.187,.194,1.077,.443,.107,shadow,31)
     box(a,g+.442,.228,1.079,.075,.126,zinc,31)
     print(d<0?11:14,a,1.817,.256,.829,1.317)
     if(near){
       box(a,1.129,.247,.978,.039,.088,ink,28)
       box(a,2.494,.248,.976,.031,.086,ink,28)
       print(d<0?15:13,a+d*.127,.788,.267,.342,.501,d*.029)
       for(const X of [a-.411,a+.411])for(const h of [1.229,2.411]){
         face(X,h,.266,.055,.101,0xb1a894,0,0,d*.102)
       }
     }
   }
   box(0,2.685,.226,2.31,.116,.169,ink,31)
   face(0,2.987,.211,2.233,.493,glass)
   print(3,0,2.978,.226,1.358,.397)
   box(0,3.284,.217,4.493,.156,.183,iron,31)
   box(0,3.861,.163,4.479,1.008,.116,0x302d28,31)
   for(let j=-3;j<=3;j++){
     face(j*.61,3.853,.236,.567,.822,glass)
     if(near){
       box(j*.61+.296,3.856,.247,.049,.871,.088,iron,19)
       box(j*.61,3.509,.269,.582,.031,.061,zinc,28)
     }
   }
   box(0,4.398,.195,W-.066,.165,.247,limestone,31)
   box(0,4.526,.212,W-.024,.103,.32,flax,31)
   if(near){
     for(const d of S){
       box(d*2.196,1.91,.261,.065,2.781,.113,iron,19)
       box(d*2.131,2.754,.303,.133,.182,.103,0x494035,31)
       face(d*2.131,2.779,.364,.079,.037,cream)
     }
     box(-1.136,1.475,.272,.132,.351,.109,zinc,31)
     face(-1.136,1.465,.337,.092,.274,ink)
     for(let j=0;j<4;j++)for(let i=0;i<3;i++)face(-1.162+i*.026,1.488-j*.035,.345,.017,.022,flax)
   }
 }
 function bays(){
   const {facet,finish}=metalwork()
   for(const d of S){
     const x=d*4.218,y=level(x),w=2.775
     box(x,(y+3.364)*.5,.174,w,3.505-y,.084,iron,31)
     if(d===-1){
       box(x,y+.149,.209,w+.054,.391,.148,soot,23)
       box(x,y+.367,.219,w+.043,.069,.179,zinc,31)
     }
     // Arched stone showroom above black metal door banks. The west
     // case is a packed grid of artist prints. The eastern pair exits.
     if(d===-1){
       face(x,1.771,.24,w-.031,2.691,glass)
       box(x,1.775,.246,2.544,2.307,.061,ink,31)
       for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
         const X=x+.766*i,Y=1.217+j*1.107
         print(8+[7,2,5,6,3,0][(i+1)*2+j],X,Y,.291,.721,1.052,(i*2+j-1)*.004)
         if(near){
           face(X-.268,Y+.487,.302,.084,.034,0xd3cba8,0,0,.207)
           face(X+.286,Y-.493,.302,.078,.032,0xb7b19a,0,0,-.107)
         }
       }
       for(let s of S)box(x+1.224*s,1.772,.307,.083,2.326,.075,zinc,19)
       for(const h of [.626,1.769,2.914])box(x,h,.283,2.507,.045,.102,iron,28)
     }else{
       for(const u of S){
         const a=x+u*.553,v=level(a)
         box(a,(v+2.82)*.5,.228,1.091,2.864-v,.082,iron,19)
         face(a,1.707,.277,.955,2.091,glass)
         box(a,v+.316,.27,1.007,.57,.045,0x292b26,19)
         box(a,v+1.164,.312,.995,.106,.058,iron,31)
         box(a,v+.06,.291,1.076,.118,.118,gray,31)
         print(5,a,1.52,.286,.58,.098)
         if(near){
           for(const t of S)box(a+t*.486,1.671,.292,.051,2.233,.051,ink,19)
           box(a,2.206,.291,.95,.034,.051,iron,28)
           box(a-u*.377,v+1.256,.339,.036,.541,.055,zinc,31)
           box(a,v+.537,.309,.994,.026,.061,pewter,28)
         }
       }
     }
     for(const q of S){
       box(x+q*1.35,1.784,.224,.096,2.776,.175,ink,19)
       box(x+q*1.335,3.284,.273,.039,.449,.181,iron,31)
     }
     box(x,3.301,.262,2.752,.423,.151,iron,31)
     // Tensioned black canvas over a shallow frame. Folded triangular
     // ends and the seam at the drip edge are visible down the block.
     const a=x-1.418,b=x+1.418,z=.309,Z=1.228,V=3.278,T=3.915
     facet(0x1e2021,[a,V,Z],[b,V,Z],[b,T,z],[a,T,z])
     facet(ink,[a,T,z],[b,T,z],[b,V,Z],[a,V,Z])
     facet(0x212323,[a,V,z],[a,V,Z],[a,T,z])
     facet(0x212323,[b,T,z],[b,V,Z],[b,V,z])
     box(x,V-.104,Z-.031,2.838,.253,.064,ink,31)
     print(d<0?2:1,x,V-.107,Z+.011,2.782,.228)
     box(x,T,.245,2.927,.119,.224,pewter,31)
     if(!near)continue
     box(x,V-.233,Z-.019,2.827,.02,.067,zinc,28)
     for(const s of S){
       box(x+1.31*s,V-.036,.791,.028,.037,.792,iron,31)
       strip(x+s*1.31,V-.246,x+s*1.31,V-.028,.405,.029,.447,iron)
     }
     for(let i=-2;i<=2;i++){
       const a=x+i*.565
       facet(0x323433,[a-.008,V+.006,Z+.006],[a+.008,V+.006,Z+.006],[a+.008,T+.006,z+.006],[a-.008,T+.006,z+.006])
     }
     box(x,3.204,.421,1.317,.067,.2,0x797567,31)
     box(x,3.163,.442,1.221,.031,.155,0xede3c8,31)
   }
   finish()
 }
 function tenement(){
   // The adjacent six-storey front climbs another five centimetres to
   // the east. Retain the measured roof height and the irregular back.
   const body=k.finish('redbrick')
   box(0,H*.5-.085,.053,W,H+.213,.079,body,31)
   const top=H-.511
   for(const [y,d,t,col] of [[3.837,.276,.187,soot],[4.013,.357,.133,gray],[top-.465,.157,.224,brick],[top-.31,.24,.094,soot],[top,.249,.517,green],[top+.29,.331,.093,0x4c655d],[H-.076,.238,.185,0x394f48]]){
     box(0,y,d*.5+.046,W+.011,t,d,col,31)
   }
   if(near)for(let i=-5;i<=5;i++){
     const x=.529*i
     box(x,top-.103,.283,.179,.384,.192,0x374a41,27)
     box(x,top-.157,.339,.211,.128,.183,0x607366,31)
   }
   const pitch=(H-4.936)/5
   for(let j=0;j<5;j++){
     const y=4.612+j*pitch
     for(let i=-1;i<=1;i++){
       const x=i*1.833
       box(x,y+1.148,.106,1.143,2.287,.064,0x402e26,19)
       face(x,y+1.109,.15,.943,2.083,glass)
       box(x,y-.019,.166,1.26,.154,.224,gray,31)
       box(x,y+2.331,.122,1.22,.156,.139,0x9e745c,31)
       box(x,y+1.184,.173,.95,.069,.084,0xc6bfac,19)
       if(!near)continue
       for(const d of S){
         box(x+d*.497,y+1.151,.168,.072,2.183,.082,0xd4cdbf,19)
         box(x,y+1.151+d*1.03,.174,.959,.069,.079,cream,28)
       }
       if((j+i*5+17)%4===0){
         const drop=.38+((i+j+1)%3)*.233
         face(x,y+2.13-drop*.5,.163,.876,drop,0xaa9a87)
         face(x,y+2.125-drop,.172,.878,.046,flax)
       }
       if((i===1&&(j===1||j===4))||(i===-1&&j===2)){
         box(x,y+.324,.363,.745,.447,.428,0xbab5a9,31)
         face(x+.072,y+.34,.586,.496,.318,0x57574e)
         for(let t=0;t<6;t++)face(x+.072,y+.207+t*.054,.594,.473,.018,0xaaab9d)
       }
     }
   }
 }
 function stairs(){
   const pitch=(H-4.936)/5
   // Oxidised green landings and open stairs. These are overhead on
   // the wall, leaving all of the pedestrian passage unchanged.
   for(let j=0;j<5;j++){
     const y=4.406+j*pitch,x=-.79
     box(x,y,.72,3.733,.079,1.188,green,31)
     box(x,y-.033,1.311,3.813,.151,.107,0x254038,31)
     box(x,y+.946,1.327,3.8,.052,.069,green,31)
     for(const d of S){
       box(x+d*1.867,y+.489,1.321,.055,1.059,.064,green,31)
       box(x+d*1.861,y+.943,.748,.053,.054,1.157,green,31)
     }
     if(j<4){
       const a=x-1.244,b=x+1.218
       strip(a,y+.021,b,y+pitch,.933,.121,near?.083:.536,green,31)
       strip(a,y+.643,b,y+pitch+.626,.962,.052,.046,green,31)
       if(near){
         strip(a,y+.026,b,y+pitch,.443,.122,.055,green)
         for(let i=0;i<13;i++){
           const t=(i+.5)/13
           box(a+(b-a)*t,y+pitch*t+.023,.694,.237,.051,.509,0x365d52,28)
           if(i%3===0)box(a+(b-a)*t,y+pitch*t+.315,.943,.028,.685,.029,green,19)
         }
       }
     }
     if(!near)continue
     for(let i=-8;i<=8;i++)box(x+.206*i,y+.454,1.321,.023,.943,.024,green,19)
     for(const d of S){
       box(x+1.59*d,y-.226,.195,.087,.476,.192,0x374d42,31)
       box(x+1.59*d,y-.258,.697,.052,.052,1.107,0x375548,31,0,-.369)
       for(let m=0;m<4;m++)box(x+1.86*d,y+.456,.363+m*.239,.026,.944,.028,green,19)
     }
     box(x,y+.276,1.337,3.746,.033,.035,green,28)
   }
   if(near){
     for(const d of S)box(-2.302+d*.24,3.938,1.39,.044,3.182,.047,green,31)
     for(let i=0;i<9;i++)box(-2.302,2.441+.346*i,1.379,.502,.041,.039,green,31)
   }
 }
 function residential(){
   box(0,1.871,.119,W-.042,4.026,.087,shadow,31)
   const x=-.694,w=4.074
   print(6,x,1.564,.186,w,3.168)
   const y=level(x)
   box(x,y+.042,.218,w+.148,.146,.166,pewter,31)
   box(x,3.399,.218,w+.08,.492,.181,green,31)
   print(4,x,3.411,.322,2.855,.446)
   const X=2.078,g=level(X)
   box(X,1.646,.179,1.337,3.424,.082,green,19)
   face(X,1.673,.234,1.093,1.769,glass)
   face(X,2.95,.225,1.106,.566,glass)
   box(X,g+.33,.194,1.117,.663,.131,0x36413a,19)
   box(X,g+.048,.242,1.287,.125,.218,gray,31)
   box(X,2.636,.222,1.309,.085,.117,green,31)
   if(near){
     print(7,X,g+.332,.269,.93,.479)
     box(X,1.287,.247,1.079,.062,.06,iron,31)
     box(X+.424,1.253,.315,.028,.483,.041,pewter,31)
     for(const h of [1.037,1.462])box(X+.419,h,.275,.047,.053,.103,brass,31)
     box(X-.682,1.462,.33,.148,.388,.064,zinc,31)
     face(X-.682,1.475,.37,.131,.224,ink)
     for(let j=0;j<4;j++)face(X-.675,1.42+j*.039,.377,.074,.02,flax)
     box(x,3.11,.236,w+.161,.124,.228,iron,31)
     for(let j=0;j<17;j++)face(x,.115+j*.168,.193,w,.013,0x60605c)
     for(const d of S)box(x+1.661*d,y+.143,.214,.158,.077,.063,iron,31)
   }
   for(let X of [-2.873,1.396,2.868]){
     const b=level(X)
     box(X,(3.81+b)*.5,.219,.181,3.887-b,.193,green,19)
     box(X,b+.164,.233,.203,.421,.204,soot,31)
     if(near)box(X+.054,1.924,.305,.016,3.101,.044,0x748575,19)
   }
 }
 if(ballroom)k.phases(upper,fanlight,entrance,bays)
 else k.phases(tenement,stairs,residential)
}
function front(k,f,near){
 const ballroom=+f.id===1005699
 if(!ballroom&&+f.id!==1077635)return false
 if(f.room||f.upperOnly||abs(f.ry-.197)>.014)return false
 if(abs(f.x-(ballroom?704.355:719.21))>.25||abs(f.z-(ballroom?-147.95:-150.905))>.25)return false
 k.front(f,()=>build(k,f,near,ballroom))
 return true
}
window.BoweryBallroom={front}
})()
