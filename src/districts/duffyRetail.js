// Bow Tie Building, Broadway between West 44th and West 45th.
// Reference measurements and scope in research/bow-tie.md. One site
// frame serves the stair, doors, lift stops and transparent facades.
'use strict'
;(function stores(){
 if(!window.BroadwayParcels){window.BroadwayStores=stores;return}
 delete window.BroadwayStores
 const {PI,sin,cos,tan,round,floor,ceil,atan2,hypot,abs,min,max,sqrt}=Math
 const H=PI*.5,TAU=PI*2,S=[-1,1],clamp=(x,a=0,b=1)=>min(b,max(a,x))
 const {site,register,curtain,shirt,folded,boot}=window.BroadwayParcels
 const parcel=site('bowtie','Bow Tie Building',-969.243814,-4016.545213,.062520576,
   [1022624],37.644,[[77.093,0],[77.084,30.676],[66.342,30.676],[66.332,60.859],
    [16.393,60.859],[8.367,51.07],[.516,3.15],[2.926,0]])
 // x along 45th toward Sixth Avenue, z toward 44th. For Broadway
 // displays u increases south along the frontage and v into the store.
 const tilt=.162398233,cs=cos(tilt),sn=sin(tilt),ratio=tan(tilt),angle=tilt-H
 const along=(u,v=0)=>[sn*u+cs*v,cs*u-sn*v]
 const inside=(x,z)=>x*cs-z*sn
 const side=(x,z)=>x*sn+z*cs
 const nw=[.516,3.15],ne=[2.926,0],middle=[1.721,1.575]
 const corner=atan2(3.15,2.41),cutAngle=corner-PI
 const cornerDepth=(x,z)=>cos(corner)*(z-1.575)+sin(corner)*(x-1.721)
 const cornerSide=(x,z)=>sin(corner)*(z-1.575)-cos(corner)*(x-1.721)
 const sw=[8.367,51.07],se=[16.393,60.859]
 const diagonal=atan2(-9.789,8.026)
 const diag=(x,z)=>(x-12.38)*cos(diagonal)-(z-55.9645)*sin(diagonal)
 const setback=(x,z)=>-(x-12.38)*sin(diagonal)-(z-55.9645)*cos(diagonal)
 const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const footprint=(x,z,X,Z,w,d)=>abs(x-X)<w&&abs(z-Z)<d
 const arc=(x,y,z,r,a=0,b=TAU,n=18)=>Array.from({length:n+1},(_,i)=>{
   const q=a+(b-a)*i/n
   return [x+r*sin(q),y,z+r*cos(q)]
 })
 const black=0x141419,ink=0x23252c,smoke=0x323338,steel=0x929695,silver=0xc4c6c8,
   chrome=0xcdd0d6,glass=0x6593a5,grey=0x777b7d,white=0xfcf7ef,ivory=0xeae4db,
   amber=0xffae2d,lemon=0xffc110,yellow=0xffc500,red=0xdf262a,brick=0x99483a,
   chestnut=0x67372b,oak=0xc49463,beech=0xe7c7a1,walnut=0x4f3428,green=0x07624a,
   navy=0x0a2144,jeans=0x235f92,blue=0x0843af,glow=0xffefcf,light=0xfff7ec
 const westEnd=51.751,macEnd=13.942,giftEnd=34.211,mainDepth=31.614
 const westWall=macEnd*cs,northWall=westWall-.083
 // Additional shop plans.
 // The glass corner. Both switchback flights use the same runs and
 // landing coordinates as their stringers and guard rails. Level 2 is
 // also reached from the long stair behind the perforated steel screen.
 const ground=.049,decks=[ground,5.181,9.831],macRoof=15.322
 const stairA=9.893,stairB=14.653,stairEnd=16.425
 const stairN=1.719,stairS=3.425,stairW=1.509,stairMid=(stairN+stairS)*.5
 const northSide=stairN-stairW*.5,southSide=stairS+stairW*.5
 const directA=6.718,directB=15.844,directZ=12.247,directW=1.826
 const liftX=17.977,liftZ=3.216,sideEntry=7.492
 const dLayer=y=>y<4.273?0:y<9.161?1:2
 const flight=(n,r)=>decks[n]+(decks[n+1]-decks[n])*clamp(r)
 const macRise=(x,z)=>{
   const p=.5*clamp((x-stairA)/(stairB-stairA))
   return z<stairMid?1-p:p
 }
 function onYellow(x,z){
   return x>stairA-.052&&x<stairEnd+.131&&z>northSide-.21&&z<southSide+.21
 }
 function onEast(x,z){
   return x>directA-.017&&x<directB+.035&&abs(z-directZ)<.5*directW+.216
 }
 function macLevel(x,z,y){
   if(onYellow(x,z)){
     const r=macRise(x,z),a=flight(0,r),b=flight(1,r)
     return y<1.655+.5*(a+b)?a:b
   }
   const n=dLayer(y)
   if(n!==2&&onEast(x,z))return flight(0,(x-directA)/(directB-directA))
   return decks[n]
 }
 const kiosks=[[5.926,2.374],[5.926,3.471],[5.926,4.568],
   [6.273,8.028],[6.273,9.124],[9.784,6.839],[9.784,7.931],[9.784,9.023],[9.784,10.115]]
 // Each table layout is used for geometry, the footprint and diners.
 // The long table dimensions refer to the surface along the x axis.
 const tables=[[],[],[]],chairs=[[],[],[]],people=[]
 function customer(x,z,y,a,seat=.471,role='diner'){people.push([x,z,y,a,seat,role])}
 function diner(n,x,z,w,count,a=0,type=0){
   const c=cos(a),s=sin(a),idx=tables[n].length,roundTop=type===1
   const half=roundTop?.557:count===1?.281:.411
   const table=[x,z,w,half*2,a,type,idx]
   tables[n].push(table)
   for(let i=0;i<count;i++){
     let u=((i>>1)-(count*.25-.5))*.691,v=i%2?.691:-.691,angle=i%2?0:PI
     if(roundTop){
       angle=i*H+.421
       u=.789*sin(angle);v=.789*cos(angle)
     }
     const X=x+u*c+v*s,Z=z+v*c-u*s,A=a+angle
     const occupied=(idx*7+i*13+n*5)%17<4||n===1&&idx===0&&i<3
     chairs[n].push([X,Z,A,type,occupied])
     if(occupied)customer(X,Z,decks[n],A+PI)
   }
 }
 // Four small tables around the service aisle, with two more by the
 // rear stair. Upstairs the seats wrap around both street windows.
 for(let i=0;i<3;i++)diner(0,17.227+i*1.497,12.136,.773,2)
 for(let i=0;i<2;i++)diner(0,12.119+2.298*i,9.687,.801,2,H)
 diner(0,19.927,2.113,.841,2)
 for(let n of [1,2]){
   if(n===1){
     diner(n,2.259,2.099,1.119,4,0,1)
     for(let i=0;i<2;i++)diner(n,5.371+i*2.239,1.169,.831,2,H)
     for(let i=0;i<9;i++){
       const [x,z]=along(4.491+i*.991,1.236),a=angle+PI
       chairs[n].push([x,z,a,3,i%4===1])
       if(i%4===1)customer(x,z,decks[n],a+PI,.627)
     }
     diner(n,5.126,5.439,1.434,4)
     diner(n,5.612,9.393,1.398,4)
   }else{
     // Mezzanine railing overlooks the two-storey dining room.
     for(let i=0;i<3;i++)diner(n,6.849,4.024+3.363*i,1.413,4,H)
     diner(n,9.073,11.926,1.422,4)
   }
   for(let i=0;i<3;i++)diner(n,11.407+2.779*i,7.367,1.421,4)
   for(let i=0;i<4;i++){
     const x=20.721+i*2.645
     diner(n,x,1.667,1.595,4,0,2)
     diner(n,x,7.619,1.509,4)
     diner(n,x,12.199,1.624,4,0,2)
   }
 }
 // Service crew at the pickup counters.
 for(let z of [4.958,7.268,9.134])customer(22.318,z,ground,-H,0,'desk')
 function roomObstacle(n,x,z){
   for(let [u,v,w,d,a,type] of tables[n]){
     if(abs(x-u)>2.5||abs(z-v)>2.5)continue
     const c=cos(a),s=sin(a),X=x-u,Z=z-v
     if(type===1?X*X+Z*Z<.659:
         abs(X*c-Z*s)<w*.5+.173&&abs(Z*c+X*s)<d*.5+.176)return true
   }
   for(let chair of chairs[n]){
     const dx=x-chair[0],dz=z-chair[1]
     if(dx*dx+dz*dz<.206)return true
   }
   return false
 }
 function macBlock(x,z,y){
   const n=dLayer(y),d=cornerDepth(x,z)
   if(!n&&d<1.357)return abs(cornerSide(x,z))>.871
   if(x>31.209||z>northWall-.284)return true
   if(!n&&z<1.412&&abs(x-sideEntry)<.972)return false
   if(!n&&z<1.412&&abs(x-sideEntry)<1.386)return true
   if(onYellow(x,z)){
     if(z<northSide+.173||z>southSide-.173||x>stairEnd-.204)return true
     if(x<stairB+.122&&abs(z-stairMid)<.244)return true
     if(x<stairA+.164&&(z<stairMid?n===0:n===2))return true
     return false
   }
   if(n!==2&&onEast(x,z)){
     if(abs(z-directZ)>directW*.5-.201)return true
     if(x<directA+.173&&n===1||x>directB-.211&&n===0)return true
     return false
   }
   if(n===2){
     if(x<5.342||z<2.598&&x<8.038)return true
   }else if(inside(x,z)<.319||n===1&&inside(x,z)<.875&&z>3.981)return true
   if(z<.281)return true
   if(x>stairA-.211&&x<stairEnd+.318&&z<northSide)return true
   if(footprint(x,z,liftX,1.371,1.381,1.395))return true
   if(!n){
     if(x>20.987)return true
     for(let [u,v]of kiosks)if(footprint(x,z,u,v,.393,.529))return true
     if(footprint(x,z,16.821,9.443,.638,.483))return true
   }
   return roomObstacle(n,x,z)
 }
 // Lift entries face into the dining room on all three public levels.
 const seats=chairs.map(a=>a.length)
 parcel.init=(k,b,p)=>{
   movingSteps(k)
   const [sx,sz]=parcel.project([32.227,23.619])
   ;(window.RiseNY||={}).seat={site:parcel.name,name:'RiseNY',
     x:sx,z:sz,eye:1.291,yaw:PI+b.ry-parcel.angle,pitch:.25,fov:84,
     gate:[...parcel.project([32.227,22.44]),ground]}
   const [x,z]=parcel.project([liftX,liftZ]),title='McDonald’s • 1528 Broadway'
   const names=['45th Street • Ordering','Times Square dining room','Dining mezzanine']
   const lifts=p.lifts=[]
   for(let i=0;i<decks.length;i++)for(let j=0;j<decks.length;j++){
     if(i===j)continue
     const y=decks[i],h=decks[j],landingLabel=names[i]
     lifts.push({x,z,y,r:1.054,bank:title,building:title,fromFloor:i+1,toFloor:j+1,
       name:names[j],landingLabel,deckLabel:landingLabel,duration:2.586+abs(h-y)*.139,
       to:{x,z,y:h,yaw:3.982+b.ry-parcel.angle,pitch:.041,fov:69}})
   }
   p.spectators=people.map(([x,z,h,a,y,role])=>[...parcel.project([x,z]),h,a+parcel.angle-b.ry,y,role])
 }
 // All entry checks use facade-normal depth. In particular, neither
 // chamfer of the city footprint is treated as a rectangular obstacle.
 const door45=[7.492,35.678,40.547,56.438,70.817]
 const gateGifts=[18.719,29.265],gateNavy=42.804
 const giftEdge=along(giftEnd)[1],navyEdge=along(westEnd)[1]
 const groundLimit=(y,d)=>ground-.239*clamp(-d/1.213)
 const building=(x,z)=>x<77.091&&x>(z>51.07?8.367+.81987*(z-51.07):ratio*z)
   &&(x<66.342||z<30.677)&&z<60.861&&z>0&&cornerDepth(x,z)>0
 parcel.walk=(x,z,y)=>{
   if(x< -1.301||z< -1.423||x>77.205||z>62.271)return null
   if(building(x,z))return shopFloor(x,z,y)
   if(z<0&&x>2.816&&x<76.987)return ground*clamp(1+z)
   if(x<3.285&&z<3.566){
     const d=cornerDepth(x,z)
     if(abs(cornerSide(x,z))<1.468&&d> -2.157)return ground*clamp(1+d)
   }
   if(z>nw[1]&&z<sw[1]&&inside(x,z)> -1.212)return groundLimit(y,inside(x,z))
   if(x>sw[0]-.417&&x<se[0]&&z>50.791&&setback(x,z)> -1.212)return groundLimit(y,setback(x,z))
   if(z>60.859&&x>se[0]&&x<66.345&&z<62.072)return groundLimit(y,60.859-z)
   return null
 }
 parcel.block=(x,z,y)=>{
   if(!building(x,z))return false
   return salesBlock(x,z,y)
 }
 parcel.visible=(x,z,y)=>{
   // Inside the fitted walls a room cannot see through the stock room
   // into a neighboring tenancy. Keep the exterior batch and both sides
   // of the open passage to the film, omitting concealed departments.
   if(y>.148&&z>.596&&inside(x,z)>.713&&cornerDepth(x,z)>.422){
     if(z<northWall-.343){
       if(y<14.677&&x<24.021)return 2
       if(y>4.613&&y<14.677&&x<31.242)return 2
       if(y<4.293&&x>24.51&&x<38.147)return 96
       if(y<3.937&&x>38.721&&x<76.713)return 32
     }
     if(z>northWall+.173&&z<giftEdge-.239){
       if(y<4.136&&x<25.561)return 4
       if(y<11.937&&x>26.224&&x<38.229&&z<33.381)return 96
     }
     if(z>giftEdge+.321&&z<navyEdge-.321&&x<33.783&&y<14.651)return 8
     if(z>navyEdge+.302&&z<60.604&&setback(x,z)>.751&&x<46.571&&y<9.811)return 16
   }
   const mac=y<20&&x> -56&&x<46&&z> -54&&z<54
   const gift=y<12&&x> -40&&x<51&&z> -4&&z<57
   const navy=y<24&&x> -68&&x<56&&z> -17&&z<87
   const gap=y<12&&x> -27&&x<69&&z>26&&z<91
   const street=y<16&&x>12&&x<103&&z> -34&&z<20
   const venue=y<15&&x>24&&x<39&&z> -7.346&&z<34.323
   return (mac?2:0)|(gift?4:0)|(navy?8:0)|(gap?16:0)|(street?32:0)|(venue?64:0)
 }
 parcel.distant=k=>{
   k.box(39.374,7.738,15.263,75.195,15.49,30.469,0x6e5e59)
   k.box(37.939,8.23,40.952,56.704,16.571,20.618,0x3d475c)
   k.box(41.361,8.104,55.69,49.84,16.374,10.441,0x0b4599)
   k.box(4.714,26.351,19.937,38.079,22.297,1.815,0xc5332c,angle)
   k.box(8.43,25.966,44.444,13.782,18.167,1.912,0xaeb3b8,angle)
   k.box(13.165,25.819,55.277,12.865,17.845,1.551,0xe9d5b9,diagonal)
   k.box(29.233,25.314,59.452,26.401,18.412,1.86,0x6384af)
 }
 parcel.routes=[
   [[[1.743,1.598],[2.943,2.87],[4.864,5.726],[7.588,5.752],[11.103,5.752],[18.804,5.629],[20.387,6.011]],12.714,.949,.089,ground],
   [[[7.485,.138],[7.48,3.351],[7.562,6.069],[7.662,9.997]],8.115,.883,.074,ground],
   [[[8.667,1.821],[8.676,4.861],[10.441,5.165],[20.156,5.158],[28.793,5.158]],13.771,.926,.113,decks[1]],
   [[[8.797,3.533],[8.778,4.767],[12.019,5.316],[19.442,5.147],[28.722,5.152]],15.836,.812,.106,decks[2]]
 ]
 // The food, campaign, kiosk and store graphics are original artwork.
 // A single atlas is shared by all the floor and exterior batches.
 const W=1536,D=1024,cards={units:[0,0,W,D],burger:[0,0,768,448],
   city:[768,0,256,448],beach:[1024,0,256,448],poster:[1280,0,256,448],
   menu:[0,448,256,256],order:[256,448,256,256],coffee:[512,448,256,256],
   denim:[768,448,256,256],gap:[1024,448,256,256],rise:[1280,448,256,256]}
 const words=[
   ['mac','McDonald’s'],['now','Order Here'],['pickup','Pick Up'],['welcome','Welcome'],
   ['two','2'],['three','3'],['food','Breakfast'],['mug','McCafé'],['exit','EXIT'],['street','45th  Street'],
   ['navy','OLD NAVY'],['jeans','DENIM'],['new','NEW YORK'],['kids','KIDS'],['style','WOMEN'],
   ['men','MEN'],['gifts','GIFTS'],['luggage','SOUVENIRS'],['cityNY','I    N Y'],['subway','TIMES SQ'],
   ['star','STARBUCKS'],['wal','Duane Reade'],['beauty','Beauty'],['pharmacy','Pharmacy'],
   ['donut','I’m donut ?'],['tickets','TICKETS'],['riseNY','RISE NY'],['service','DELIVERIES'],
   ['phone','CITY  EDITION'],['first','1']
 ]
 words.forEach(([key],i)=>cards[key]=[256*(i%6),704+64*floor(i/6),256,64])
 function illustrations(k,ready){
   if(k.shared.bowImages)return ready()
   const ads=window.Landmarks?.timesPlaza
   ads?.primeCampaigns?.(k)
   let c,tex
   const rng=k.rng(15281514),white='#fffcf8',yellow='#ffba0a',red='#d92222',navy='#0d1d42',ink='#17191b',blue='#0c4ca0'
   function card(id,fn,split=false){
     const [x,y,w,h]=cards[id]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn(w,h)
     if(split)k.phases(function endCard(){c.restore()})
     else c.restore()
   }
   function ramp(x,y,X,Y,...tones){
     const g=c.createLinearGradient(x,y,X,Y)
     tones.forEach((s,i)=>g.addColorStop(i/(tones.length-1),s))
     return g
   }
   const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,v,a=0)=>{
     c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=v;c.fill()
   }
   const patch=(points,v)=>{
     c.beginPath();c.moveTo(...points[0]);for(let q of points.slice(1))c.lineTo(...q)
     c.closePath();c.fillStyle=v;c.fill()
   }
   function line(x,y,X,Y,r,v){
     c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=v;c.stroke()
   }
   function letters(str,x,y,w,h,v,font='Georgia',weight='bold'){
     c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
     c.scale(w/max(.1,c.measureText(str).width),1)
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
     c.fillText(str,0,h*.027);c.restore()
   }
   function shade(x,y,r,...cols){
     const g=c.createRadialGradient(x,y,0,x,y,r)
     cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
     return g
   }
   function sandwich(x,y,s){
     c.save();c.translate(x,y);c.scale(s,s)
     // A bent stack of buns, sauce, onions, cheese and crisp leaf edges.
     oval(0,125,146,18,'#6114025e')
     oval(0,118,145,16,'#732104b0')
     oval(0,96,143,27,ramp(0,74,0,122,'#d47919','#ffb33b','#dc7418','#af470b'))
     rect(-143,72,286,22,ramp(-143,73,143,76,'#b3560d','#fcad42','#ed8117'))
     for(let layer=1;layer>=0;layer--){
       const h=layer?52:-6
       c.save();c.translate(0,h)
       for(let i=0;i<23;i++){
         const x=138*cos(i*TAU/23)
         oval(x,21+rng()*8,18,8,ramp(x,16,x,37,'#759013','#d4d752','#7c9001'),rng()*.94-.47)
       }
       oval(-1,20,141,9,'#fcd28a')
       oval(0,0,147,23,ramp(0,-14,0,21,'#6e300e','#7f330c','#592005','#421004'))
       for(let i=0;i<284;i++){
         const x=rng()*291-145,y=(rng()-.5)*36*sqrt(max(0,1-(x/148)**2))
         oval(x,y,1+rng()*7,1+rng()*3,rng()<.45?'#df752235':'#18040777',rng()-.5)
       }
       patch([[-153,-20],[-22,-32],[151,-19],[117,-14],[65,6],[14,-12],[-101,-3]],'#f49201')
       patch([[-148,-22],[-50,-36],[151,-21],[72,-8],[0,-14],[-78,-7]],'#ffc626')
       if(layer){
         oval(0,-29,145,17,ramp(0,-42,0,-13,'#a54813','#ffc15c','#be6114'))
       }else{
         for(let i=0;i<13;i++)oval(-133+22*i,-27+rng()*7,18,8,'#f99e55')
         oval(0,-36,138,17,'#7d4316')
       }
       c.restore()
     }
     c.beginPath();c.moveTo(-148,-39);c.bezierCurveTo(-151,-149,147,-158,148,-42)
     c.bezierCurveTo(132,-19,-126,-14,-148,-39)
     c.fillStyle=shade(-37,-112,149,'#ffd080','#f6a638','#da6510','#9a3303');c.fill()
     c.save();c.clip()
     for(let i=0;i<691;i++){
       const X=-149+rng()*298,Y=-132+rng()*109
       if(i<93){
         const a=rng()*2-.8
         oval(X+1,Y+2,5.51,2.3,'#a6551188',a)
         oval(X,Y,4.89,1.96,'#ffe5a2',a)
         oval(X-1,Y-.39,3.72,.91,'#fff8cf',a)
       }else oval(X,Y,1.13+rng()*1.97,.732+rng()*1.31,rng()>.5?'#ffe6b127':'#99430027')
     }
     c.restore();c.restore()
   }
   function arch(x,y,r){
     c.save();c.translate(x,y);c.scale(r,r)
     c.beginPath()
     for(let d of S){
       c.moveTo(0,67);c.bezierCurveTo(0,-35,54*d,-35,54*d,76)
     }
     c.lineWidth=12;c.strokeStyle=yellow;c.stroke();c.restore()
   }
   function hero(){
     card('burger',(w,h)=>{
       rect(0,0,w,h,shade(283,180,628,'#fffefb','#f8f4e9','#efdbb8'))
       for(let x of [369,393,418,443,472,495]){
         const y=357-.088*x
         oval(x,y,76,11,'#9d573139')
       }
       c.save();c.translate(521,184);c.rotate(.142)
       for(let j=0;j<16;j++){
         const x=(j%8)*16.353-54,v=-97+rng()*57
         c.save();c.translate(x,-1);c.rotate(x*.004+rng()*.23-.111)
         rect(-9,v,16,129,ramp(-9,v,8,v,'#d88414','#ffd35a','#ffc93a','#d96b07'))
         rect(-8,v,14,3,'#ffde86')
         c.restore()
       }
       patch([[-85,-8],[-9,14],[82,-9],[63,128],[-61,128]],ramp(-78,0,91,0,'#a7130a','#ed3023','#d21f0e','#8c0a04'))
       arch(2,38,.656);c.restore()
       sandwich(286,207,1.319)
       arch(688,31,.746)
       letters('An  icon  in  the  city.',388,404,366,39,'#402015','Arial',700)
     })
   }
   function campaign(){
     for(let i of [0,1])card(i?'beach':'city',(w,h)=>{
       const sky=i?'#6e9fd3':'#b62e40',fabric=i?'#f3e8d2':'#222f53',skin=i?'#b46945':'#f0ba87'
       rect(0,0,w,h,ramp(0,0,w,h,sky,i?'#b8d2da':'#c94831'))
       for(let j=0;j<8;j++){
         const x=j*38,y=183+rng()*111
         rect(x,y,39,h-y,i?'#3275aa':'#f8b367')
         for(let q=0;q<6;q++)rect(x+11,y+8+17*q,17,7,i?'#32618b':'#9c4e3f')
       }
       c.save();c.translate(113,149);c.rotate(i?.137:-.144)
       oval(24,226,116,164,fabric,.081)
       oval(-68,177,42,123,fabric,.129)
       oval(106,162,39,118,fabric,-.231)
       rect(-15,25,52,65,skin)
       patch([[-43,70],[12,108],[57,70],[64,144],[-33,151]],white)
       patch([[-42,61],[-9,78],[9,187],[-61,95]],i?'#d3c09b':'#485989')
       patch([[53,62],[24,84],[14,191],[81,94]],i?'#d3c09b':'#485989')
       line(14,166,26,315,3,i?'#d3b795':'#686d83')
       for(let y of [182,227,273])oval(16+(y-182)*.143,y,4,4,white)
       for(let s of S){
         rect(61*s-16,176,42,33,fabric)
         line(61*s-22,183,61*s+24,183,2,white)
       }
       oval(10,-11,58,65,'#35202b')
       oval(13,7,47,60,ramp(-32,-17,53,26,skin,i?'#dc8868':'#ffe1c6',skin))
       oval(-34,6,9,14,skin)
       oval(5,-38,52,23,'#332127',-.124)
       if(!i){
         for(let j=0;j<8;j++)oval(-39+11*j,-37+17*sin(PI*j/5),19,19,'#34242b')
       }
       for(let s of S){
         oval(17+s*22,2,21,16,'#141425')
         oval(16+s*22,0,17,12,ramp(0,-8,0,13,'#644156','#2b2141'))
         line(12+s*22,-8,1+s*22,4,2,'#eec5bf')
       }
       line(9,1,20,1,3,'#151b1b')
       oval(18,33,13,4,i?'#a7412f':'#cc3747')
       c.restore()
       letters(i?'C O A S T':'C I T Y',127,48,209,43,white,'Arial')
       letters(i?'SUMMER  EDITION':'N E W   Y O R K',129,403,211,22,white,'Arial')
     })
     card('poster',(w,h)=>{
       rect(0,0,w,h,'#fbe8cb')
       oval(128,102,100,99,'#db3428')
       for(let j=0;j<15;j++){
         const y=118+rng()*156
         rect(18*j,y,18.5,321-y,j%2?navy:'#35628c')
         for(let k=0;k<7;k++)if(y+k*19<294)rect(j*18+5,y+k*19+6,5,8,k%3?yellow:white)
       }
       rect(119,101,4,97,navy);rect(104,135,36,143,navy);rect(111,119,22,137,navy)
       letters('NEW',128,271,223,78,white,'Arial')
       letters('YORK',128,358,223,89,navy,'Arial')
       letters('Travel edition',128,420,163,25,red)
     })
   }
   function counters(){
     card('menu',(w,h)=>{
       rect(0,0,w,h,'#231e1c')
       letters('Breakfast    •   All Day',125,22,207,22,white,'Arial')
       for(let i=0;i<6;i++)k.phases(function menuItem(){
         const x=49+78*(i%3),y=91+109*(i>>1)
         sandwich(x,y-9,.199)
         letters(['Double','Classic','Single','Crispy','Cheese','Deluxe'][i],x,y+27,57,12,white,'Arial')
         letters((3.95+i*.596).toFixed(2),x,y+41,32,13,yellow,'Arial')
       })
     },true)
   }
   function kiosk(){
     card('order',(w,h)=>{
       rect(0,0,w,h,'#f7f4ec')
       rect(0,0,256,39,'#263942')
       letters('Order Here',117,21,177,21,white,'Arial')
       arch(229,9,.194)
       rect(21,61,97,108,'#f0dfc2');rect(131,61,102,108,'#f6d691')
       sandwich(71,111,.285)
       oval(178,139,35,8,'#eec080')
       for(let i=0;i<6;i++)rect(160+i*7.5,81+rng()*20,6,41,yellow)
       rect(154,108,53,41,red);arch(181,117,.298)
       letters('Sandwiches',71,154,81,10,ink,'Arial')
       letters('Fries',178,154,41,10,ink,'Arial')
       rect(33,187,184,44,'#126241')
       letters('START',123,210,97,21,white,'Arial')
     })
     card('coffee',(w,h)=>{
       rect(0,0,w,h,ramp(0,0,w,h,'#3d7564','#082c26'))
       letters('Cold   Brew',124,35,203,31,white)
       oval(143,210,79,19,'#002016')
       patch([[73,87],[186,87],[173,204],[89,204]],ramp(71,103,180,104,'#7f5229','#ffd795','#ca7b4a','#77351e'))
       oval(131,204,42,8,'#96532d')
       for(let j=0;j<22;j++)oval(89+77*rng(),94+23*rng(),12,9,'#a26226dd')
       oval(129,84,58,19,'#ffe1b7')
       oval(128,86,48,12,'#9c5e2d')
       oval(128,82,39,9,'#d9a062')
       for(let i=0;i<8;i++)line(103+i*7,81,125,88,1.9,white)
     })
   }
   function fabrics(){
     card('denim',(w,h)=>{
       rect(0,0,w,h,navy)
       for(let i=0;i<150;i++)line(i*3-120,0,i*3+25,256,1,'#1d345e')
       for(let d of S){
         for(let x=0;x<22;x++)rect(12+x*11,d<0?14:240,7,2,'#cf9f63')
       }
       letters('DENIM',128,82,213,79,white,'Arial')
       letters('FOR ALL',128,154,211,63,white,'Arial')
       letters('EST.   1994',128,211,117,18,'#acd1e3','Arial')
     })
     card('gap',(w,h)=>{
       rect(0,0,w,h,'#081636')
       letters('G A P',128,135,208,161,white,'Times New Roman',400)
     })
     card('rise',(w,h)=>{
       rect(0,0,w,h,ramp(4,10,w,h,'#08429d','#7d4ec1'))
       patch([[-1,275],[183,151],[186,42],[191,153],[272,109],[264,211]],'#e998ff')
       patch([[13,218],[195,98],[201,71],[213,93],[248,111],[215,107],[198,139],[193,111]],white)
       letters('RiseNY',121,63,189,53,white,'Arial')
       letters('Soar   over   the   city',125,219,187,21,white,'Arial')
     })
   }
   function type(){
     for(const [key,text] of words)k.phases(function lettering(){
       card(key,(w,h)=>{
         rect(0,0,w,h,'#000000')
         const serif=key==='donut'||key==='mug'
         const thin=key==='street'||key==='beauty'
         letters(text,w*.5,h*.5,w-(text.length<2?189:17),text.length>12?39:51,
            white,serif?'Georgia':'Arial',thin?400:key==='mug'?'italic':700)
       })
     })
   }
   function posters(){
     ads?.onCampaign?.(k,tex,()=>{
       for(const id of ['burger','city','beach'])ads.campaign(k,c,id,...cards[id])
       arch(137,35,.641)
     })
   }
   k.phases(function atlas(){tex=k.tex(W,D,p=>{c=p})},hero,campaign,counters,kiosk,fabrics,type,posters,
     function ambient(){shadows(k)},function panels(){
       if(!k.shared.bowStreet)k.sharedSheets('bowStreet',streetAtlas,()=>{})
     },
     function finish(){
       if(k.shared.bowImages){tex.dispose();return}
       tex.name='Bow Tie Building • Signs, menu and original campaigns'
       tex.anisotropy=4;tex.needsUpdate=true;k.shared.bowImages=tex
     },ready)
 }
 // Local positions stay in metres after the meshes are baked into city
 // coordinates. Pane reflection approximates the opposing video wall
 // and hotel grid. The transmitted view uses the real rooms behind it.
 function coating(k,id,clear,frame){
   const key='bowTieFinish'+id+(clear?'Clear':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T,m=k.shared[key]=new T.ShaderMaterial({
     side:T.DoubleSide,transparent:clear,depthWrite:!clear,vertexColors:true,fog:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock:k.time||{value:0},
       local:{value:frame.clone().invert()},room:{value:id},art:{value:k.shared.bowImages},ao:{value:k.shared.bowShadow},city:{value:k.shared.bowStreet}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       uniform mat4 local;
       uniform float clock;
       varying vec3 p,n,paint,world;
       varying vec2 tag;
       void main(){
         mat4 model=modelMatrix;
         paint=color;
         #ifdef USE_INSTANCING
           model=model*instanceMatrix;
         #endif
         #ifdef USE_INSTANCING_COLOR
           paint*=instanceColor;
         #endif
         vec4 P=model*vec4(position,1.);
         n=normalize(mat3(local)*mat3(model)*normal);
         p=(local*P).xyz;tag=uv;
         if(tag.x>=32.&&tag.x<34.){
           bool south=p.z>46.;
           float start=south?21.444:14.161,run=south?9.654:11.74;
           float pitch=run/(south?28.:34.),rise=south?5.43:6.724;
           float stepX=pitch*fract(clock*.577/pitch)*(tag.x<33.?1.:-1.);
           float dx=clamp(p.x+stepX,start,start+run)-p.x;
           float dy=stepX*rise/run;
           p.xy+=vec2(dx,dy);
           P.xyz+=vec3(.9980462*dx,dy,-.06247985*dx);
         }
         world=P.xyz;
         vec4 mvPosition=viewMatrix*P;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       uniform float clock,room;
       uniform mat4 local;
       uniform sampler2D art,ao,city;
       varying vec3 p,n,paint,world;
       varying vec2 tag;
       float seed(vec2 a){
         vec3 q=fract(a.xyx*vec3(.103,.129,.157));
         q+=dot(q,q.yzx+29.182);
         return fract((q.x+q.y)*q.z);
       }
       float grain(vec2 v){
         vec2 i=floor(v),q=fract(v);q=q*q*(3.-2.*q);
         return mix(mix(seed(i),seed(i+vec2(1.,0.)),q.x),mix(seed(i+vec2(0.,1.)),seed(i+1.),q.x),q.y);
       }
       float spot(float x){return 1./(1.+x*x);}
       float sine(float x){return .5+.5*cos(x);}
       vec2 grid(vec2 a){return abs(fract(a+.5)-.5);}
       float seams(vec2 xy,float size){
         vec2 q=grid(xy);
         float e=max(.0005,.461*length(fwidth(xy)));
         return (1.-smoothstep(size-e,size+e,min(q.x,q.y)))*(1.-smoothstep(.076,.241,e));
       }
       vec3 vista(vec3 R){
         vec3 hit=p+R*49.;
         vec2 q=vec2(.359*hit.z+.311*hit.x,.316*hit.y);
         vec2 edge=grid(q);
         vec3 sky=mix(vec3(.761,.857,.967),vec3(.217,.33,.587),max(0.,R.y));
         float roof=39.+95.*seed(vec2(floor(q.x*.181),4.));
         float bay=smoothstep(.052,.069,min(edge.x,edge.y));
         vec3 frame=vec3(.441,.396,.347)*(.63+.12*sine(13.1*q.x));
         vec3 pane=vec3(.161,.211,.299)*(.593+.79*seed(floor(q)));
         vec3 city=mix(frame,pane,bay);
         vec2 led=vec2(hit.z-.19*hit.x,hit.y);
         float pos=mod(led.x,46.);
         float sign=smoothstep(.3,.5,pos)*(1.-smoothstep(44.,45.,pos))*
           smoothstep(4.7,5.14,led.y)*(1.-smoothstep(19.5,20.,led.y));
         float stripe=smoothstep(.55,.68,sine(.177*led.x+clock*.223+.149*led.y));
         vec3 tint=mix(vec3(.173,.241,.722),vec3(1.,.223,.073),stripe);
         tint+=.52*smoothstep(.694,.971,sine(1.41*pos+.706*led.y-.286*clock));
         city=mix(city,tint,sign);
         city=mix(city,sky,smoothstep(roof,roof+1.,hit.y));
         return mix(vec3(.168,.188,.231),city,smoothstep(-.5,.15,hit.y));
       }
       vec3 broadcast(vec2 uv){
         vec2 q=(uv*vec2(1536.,1024.)-vec2(0.,576.))/vec2(768.,448.);
         float tick=mod(clock,21.);
         vec2 t=q-.5;
         vec2 z=t*(.942+.052*cos(tick*.66))+.5;
         vec3 base=texture2D(art,vec2(z.x*.496+.002,.566+z.y*.427)).rgb;
         float wipe=smoothstep(7.,8.,tick+q.x*.8)*(1.-smoothstep(14.,15.,tick-q.y*.73));
         vec3 alt=mix(vec3(.681,.018,.009),vec3(.972,.053,.013),smoothstep(.19,.89,q.y));
         vec2 o=vec2(t.x*1.714,t.y-.018*sin(tick*3.11+t.x*4.8));
         vec2 p=vec2((abs(o.x)-.166)/.164,(o.y+.214)/.488);
         float arch=length(p);
         float dist=abs(arch-1.);
         float border=smoothstep(-.004,.005,p.y)*(1.-smoothstep(.167,.193,dist));
         alt=mix(alt,vec3(1.324,.714,.021),border);
         float gleam=spot((mod(q.x+q.y*.21-clock*.31,2.714)-1.21)*14.);
         vec3 col=mix(base,alt,wipe)+gleam*.144;
         float band=sine((q.y*302.+clock*2.15)*6.28);
         return col*(1.419+.076*band);
       }
       void main(){
         #include <logdepthbuf_fragment>
         float kind=floor(tag.x),alpha=1.;
         vec2 uv=vec2(fract(tag.x),tag.y);
         vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 V=normalize(mat3(local)*(cameraPosition-world)),R=reflect(-V,N);
         float fres=pow(max(0.,1.-abs(dot(N,V))),3.);
         vec3 base=paint,A=abs(N);
         vec2 plane=A.y>.657?p.xz:vec2(A.x>A.z?p.z:p.x,p.y);
         float fleck=grain(plane*38.091);
         float wall=p.x*.98684-p.z*.16169;
         float entry=min(max(0.,wall),min(abs(p.z),abs(60.859-p.z)));
         vec3 front=vec3(.598,.738,.942),warm=vec3(1.,.741,.462);
         vec3 white=vec3(.952,.957,1.);
         float fade=spot(entry*.338);
         float diffuse=max(0.,dot(N,normalize(vec3(-.535,.613,-.451))));
         float high=spot((p.y-2.154)*.177);
         float level=room==1.?(p.y<5.133?.049:p.y<9.788?5.181:9.831):.049;
         float y=p.y-level;
         vec2 lamp=grid((p.xz-vec2(.607,1.088))/vec2(2.437,2.136));
         float lit=spot(3.41*length(lamp));
         vec3 light;
         if(room<.5){
           light=mix(vec3(.168,.186,.261),front,.31+.412*max(0.,N.y));
           light+=vec3(.729,.597,.452)*diffuse;
           light+=warm*.256*spot((p.y-4.627)*.515)*fade;
           light+=vec3(.053,.109,.236)*spot((p.y-8.644)*.533)*abs(N.x);
         }else{
           light=mix(vec3(.218,.201,.223),white,.119+.118*N.y);
           light+=warm*(.226+.552*lit)*(.617+.253*N.y);
           light+=front*fade*(.498+.136*high);
           light+=warm*.209*spot((y-2.537)*.543);
           light*=.72+.28*smoothstep(.037,.426,y);
           if(room==1.){
             float yellow=spot((p.x-12.718)*.396)*spot((p.z-2.98)*.742);
             light+=vec3(.364,.159,.012)*yellow;
           }
         }
         if(room==6.){
           float height=spot((p.y-1.761)*.318);
           float lateral=spot((abs(p.x-32.227)-3.17)*2.11);
           vec3 hall=vec3(.219,.241,.283)+warm*(.281+.612*height*lateral);
           hall+=warm*.353*spot((p.x-32.227)*1.197)*spot((p.z-15.273)*1.152);
           hall+=vec3(.077,.148,.301)*sine(.81*p.x+.68*p.z+.23*clock);
           float blue=.188+.145*sine(clock*.142);
           vec3 dark=vec3(.044,.053,.091)+vec3(blue*.62,blue,blue*1.38)*
             (.244+.74*max(0.,N.z+.42*N.y))*(.81+.582*height);
           light=mix(hall,dark,smoothstep(17.321,18.667,p.z));
         }
         vec3 col=base*light*(.947+.106*fleck);
         if(kind==1.||kind==7.||kind==8.){
           vec3 tint=vista(R);
           float shine=step(.681,sine(R.y*12.143+.327));
           if(kind==1.){
             float grainA=grain(vec2(.611*plane.x,plane.y*174.));
             col=mix(col,tint*(.66+.34*base),.264+.361*fres);
             col+=base*(.052+.151*shine)*(.611+.606*grainA);
           }else if(kind==7.)col+=tint*(.039+.218*fres)+.034*shine;
           else col+=tint*(.041+.343*fres)+warm*.093*shine;
         }else if(kind==2.)col=base*(2.14+.441*fleck);
         else if(kind==3.||kind==21.||kind==34.){
           vec2 tiles=plane*(kind==3.?vec2(.831,.601):kind==34.?vec2(3.,4.):vec2(.536,.417));
           float tint=seed(floor(tiles));
           float lean=grain(plane*3.716);
           col*=.792+.144*tint+.114*lean+.115*fleck-.348*seams(tiles,.004);
           col+=front*(.019+.116*fres);
           if(room==1.&&y>1.133&&y<3.479&&p.y>5.&&p.y<9.7){
             float rim=max(spot(abs(wall-.86)*2.446),spot(abs(p.z-.585)*2.143));
             col+=warm*rim*.516*spot((p.y-7.294)*4.539);
           }
         }else if(kind==4.){
           vec2 tile=plane*1.091;
           float spotA=seed(floor(plane*211.12));
           float gloss=.106+.174*fres;
           col*=.855+.193*spotA+.142*grain(tile*2.115)-.327*seams(tile,.0042);
           col+=vista(R)*gloss*fade;
           vec2 glint=grid((p.xz+R.xz*3.843)/vec2(2.235,2.416));
           col+=warm*.279*spot(length(glint)*16.)*(.475+fres);
           if(room==1.){
             if(abs(y)<.065){
               vec2 v=vec2(p.x/64.,1.-(p.z+15.*step(3.,p.y)+15.*step(8.,p.y))/48.);
               col*=.036+.964*texture2D(ao,v).r;
             }
             float aisle=spot((p.z-3.411)*1.096)+spot((p.z-8.924)*1.317);
             float row=spot((p.x-5.937)*2.871)+spot((p.x-9.838)*2.741);
             col*=1.-.178*clamp(aisle*row,0.,1.);
           }else col*=texture2D(ao,vec2(.5+p.x/160.,1.-p.z/64.)).r;
         }else if(kind==5.||kind==25.||kind==35.){
           vec2 p1=kind==25.?plane.yx:plane;
           float grainA=grain(p1*vec2(3.,33.));
           float streak=grain(p1*vec2(1.382,181.));
           col*=.674+.251*grainA+.341*streak;
           col+=warm*(.017+.115*fres);
           if(kind==35.)col*=texture2D(ao,vec2(.5+p.x/160.,1.-p.z/64.)).r;
         }else if(kind==6.){
           col*=.777+.277*fleck+.127*grain(plane*193.578);
           col+=base*.141*fres;
         }else if(kind==9.||kind==31.){
           vec3 shine=vista(R);
           float dirt=grain(plane*vec2(4.,1.017));
           float stripe=.167*spot((R.y-.271)*8.)+.091*spot((R.y+.553)*18.);
           col=mix(shine,base,.219)+front*stripe;
           alpha=kind==31.?(.047+.221*fres):(.131+.469*fres+.043*dirt);
           if(kind==9.&&room<.5)alpha+=.032*spot((p.y-2.521)*.737);
         }else if(kind>=36.&&kind<45.){
           vec2 t=vec2(uv.x,1.-uv.y);
           vec2 origin=vec2(.0),area=vec2(576.,768.);
           if(kind>=37.&&kind<=40.){
             origin=vec2(576.+224.*mod(kind-37.,2.),256.*floor((kind-37.)*.5));
             area=vec2(224.,256.);
           }else if(kind>=41.){
             origin=vec2(576.,512.+64.*(kind-41.));area=vec2(448.,64.);
           }
           vec2 z=(origin+vec2(2.1)+t*(area-4.2))/vec2(1024.,768.);
           vec3 img=texture2D(city,vec2(z.x,1.-z.y)).rgb;
           if(kind==36.)col=img*(.49+.83*light)*(.871+.301*fleck);
           else if(kind<=38.)col=img*(.423+light*.687);
           else if(kind<=40.)col=img*1.367;
           else{
             if(img.r<.19)discard;
             col=kind==41.?vec3(1.411,.079,.028):vec3(1.87,1.69,1.326);
           }
         }else if(kind==45.||kind==46.||kind==47.){
           float a=atan(p.x-32.227,max(.01,p.y-1.654))*3.292;
           if(kind==45.){
             // Guastavino herringbone. Every fourth diagonal returns to
             // the starting orientation and each pair shares its glaze.
             vec2 t=vec2(a,p.z)*7.836;
             t=mat2(.707107,.707107,-.707107,.707107)*t;
             vec2 iv=floor(t),r=fract(t);
             float j=mod(iv.x-iv.y,4.);
             vec2 f=j<2.?vec2(r.x+j,r.y):vec2(r.y+3.-j,r.x);
             vec2 k=min(f,vec2(2.,1.)-f);
             float edge=smoothstep(.011,.058,min(k.x,k.y));
             vec2 cell=j<2.?iv-vec2(j,0.):iv-vec2(0.,3.-j);
             col*=.27+.798*edge*(.801+.287*seed(cell));
             col+=warm*fres*.081;
           }else if(kind==46.){
             float line=smoothstep(.34,.384,abs(fract(a*3.6)-.5));
             col=mix(col,vec3(.571,.613,.535),line*.638);
             col*=1.-seams(vec2(a*7.2,p.z*6.7),.016)*.579;
           }else col=vec3(.461,.375,.317)+.296*cos(a*1.149+vec3(.2,2.,3.96)+clock*.181);
         }else if(kind==10.||kind==11.||kind==15.){
           vec3 img=texture2D(art,uv).rgb;
           col=kind==10.?img*light:kind==15.?broadcast(uv):img*1.498;
           if(kind!=10.){
             float pixel=sine(plane.x*316.41)*sine(plane.y*274.244);
             float detail=1.-smoothstep(.002,.024,length(fwidth(plane)));
             col*=1.-.201*pixel*detail;
             col+=.028*front*(.602+fres);
           }
         }else if(kind==12.||kind==13.||kind==14.||kind==22.){
           float a=texture2D(art,uv).r;
           if(a<.24)discard;
           vec3 ink=kind==12.?white*1.859:kind==13.?vec3(1.742,.734,.014):
               kind==22.?vec3(.018,.087,.211):vec3(.008,.007,.013);
           col=ink*(.71+.291*a);
         }else if(kind==16.){
           float ridge=seams(plane*vec2(1.818,.167),.021);
           float wash=sine((p.y-5.187)*1.728);
           col=base*(.885+.622*wash+.287*sine(plane.x*.33)-.461*ridge);
           col+=vec3(.017,.134,.381)*spot((p.y-5.19)*1.141)+vista(R)*(.041+.143*fres);
         }else if(kind==17.){
           vec2 b=plane*vec2(4.921,13.881);
           b.x+=.5*mod(floor(b.y),2.);
           float tone=.721+.449*seed(floor(b));
           col=mix(col*tone,vec3(.219,.201,.176),seams(b,.039)*.748);
         }else if(kind==18.||kind==26.){
           vec3 shine=vista(R);
           vec2 xy=plane*vec2(.814,.628);
           col=mix(base*.479,shine,.537+.317*fres);
           col+=warm*.199*step(.76,seed(floor(xy)))*(.324+.575*high);
           col*=1.-.239*seams(xy,.01);
         }else if(kind==19.||kind==24.){
           vec2 xy=plane*(kind==24.?25.172:33.274);
           float q=length(grid(xy));
           float d=smoothstep(.181,.267,q),u=smoothstep(.267,.731,length(fwidth(xy)));
           if(kind==24.&&d<.498&&u<.76)discard;
           col*=mix(.331+.669*d,.83,u);
           col*=1.-.311*seams(plane*vec2(.561,.877),.005);
         }else if(kind==32.||kind==33.){
           float rib=sine(p.z*431.11);
           col=base*light*(.583+.477*rib+.421*A.y);
           col+=white*.082*spot((R.y-.66)*18.);
         }else if(kind==20.||kind==28.){
           float q=grain(plane*vec2(4.17,138.61));
           col*=.593+.528*q;
         }else if(kind==29.)col=base*(.48+.219*fleck);
         else if(kind==30.)col=base*(1.317+.248*sine(dot(p,vec3(1.,0.,1.))*.815+clock*.781));
         gl_FragColor=vec4(clamp(col,vec3(.0),vec3(5.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name='Bow Tie Building • '+['street','restaurant','gift shop','Old Navy','Gap','45th Street','RiseNY'][id]+(clear?' glass':'')
   m.userData.eastBroadway=id;m.userData.noShadow=id!==0||clear
   if(clear)m.forceSinglePass=true
   return m
 }
 parcel.atlas=illustrations
 parcel.config={cards,width:W,height:D,material:coating,windows:curtain}
 function perimeter(t){
   const {k,B,G,P,R,image,edge,plate,sheet,near}=t
   const {hull}=parcel
   function roof(){
     plate(hull,15.39,0x626364,21)
     plate(hull,15.164,0x423f3d,7)
     for(let j=0;j<hull.length;j++){
       const a=hull[j],b=hull[(j+1)%hull.length]
       edge(...a,...b,w=>{
         B(0,15.42,0,w+.043,.69,.288,ink,7)
         B(0,15.788,0,w+.059,.071,.372,grey,1)
         B(0,-.471,0,w+.014,.971,.174,smoke,21)
       })
     }
     for(let i of [0,1,2]){
       const p=hull[i],q=hull[i+1]
       sheet(p,q,-.886,15.124,0x784a36,17)
       edge(...p,...q,w=>{
         for(let j=0,m=ceil(w/7.131);j<m;j++){
           const x=w*((j+.5)/m-.5)
           B(x,7.681,-.048,.372,15.021,.419,brick,17)
           if(near)R(x+.594,.045,-.179,x+.59,15.312,-.181,.082,grey,1,6)
         }
       })
     }
     // Back wall of house and stock rooms. It closes the service side
     // without filling the street shops or crossing their entrances.
     B(57.724,7.512,20.556,38.129,15.279,.473,ink,3)
     B(52.884,7.549,35.995,.421,15.18,30.938,ink,3)
     B(64.524,7.498,45.731,1.941,15.297,29.896,0x524b43,3)
     B(35.643,7.476,51.192,20.321,15.248,.452,ink,3)
   }
   function housings(){
     for(let [x,z,w,d,h]of [[48.45,11.211,17.476,10.17,3.296],[59.173,34.837,9.327,13.641,3.179],
       [47.021,45.378,10.239,7.129,2.969],[21.066,42.836,4.627,12.583,2.431],
       [65.797,18.113,9.136,6.613,2.781],[20.394,8.45,5.819,7.221,2.681]]){
       B(x,15.367+h*.5,z,w,h,d,0x999794,3)
       B(x,15.441+h,z,w+.173,.221,d+.204,steel,1)
       B(x,15.581+h,z,w-.314,.097,d-.381,0x676361,21)
       for(let s of S){
         B(x,15.237+h,z+s*d*.503,w+.097,.337,.181,ink,7)
         B(x+s*w*.502,15.238+h,z,.192,.339,d+.057,grey,7)
       }
       if(!near)continue
       for(let j=-1;j<=1;j++){
         const u=x+w*.281*j
         R(u,15.646+h,z,u,15.853+h,z,.861,smoke,7,12)
         R(u,15.807+h,z,u,15.876+h,z,.72,black,24,12)
         for(let i=-3;i<=3;i++)B(u,15.918+h,z+.163*i,1.389,.045,.057,steel,1)
       }
       B(x-w*.5+.997,16.551,z+d*.501,1.236,2.181,.161,smoke,7)
       B(x-w*.5+.513,16.622,z+d*.501+.114,.091,.437,.062,chrome,1)
     }
     for(let j=0;j<6;j++){
       const [x,z]=along(4.349+7.674*j,7.946)
       G(x,0,z,angle,()=>{
         B(0,15.921,-.723,3.198,1.031,4.036,grey,7)
         B(0,16.452,-.733,3.348,.159,4.136,silver,1)
         B(0,15.923,1.321,2.985,.888,.116,black,24)
         if(near){
           for(let d of S)B(.802*d,15.943,1.422,.071,1.031,.202,silver,1)
           for(let i=-3;i<=3;i++)B(0,15.956+i*.106,1.427,3.178,.038,.094,grey,7,0,-.416)
           for(let i=0;i<3;i++)R(1.578+i*.177,15.739,-1.774,1.572+i*.177,15.739,1.553,.056,steel,1,6)
         }
       })
     }
   }
   k.phases(roof,housings)
 }
 function spectaculars(t){
   const {k,B,G,P,R,image,edge,trim,near}=t
   function frame(w,h,y,key,f=11,deep=.641){
     const bottom=y-h*.5
     B(0,y,-deep*.5,w+.096,h+.117,deep,ink,7)
     image(key,0,y,.041,w,h,0,f)
     trim(0,y,.015,w+.114,h+.121,black,7,.081,.073)
     // Variable depth support frames extend to the roof surface. The
     // broad wall presents a photographed side view from West 45th.
     const n=ceil(w/3.71),step=w/n
     for(let i=0;i<=n;i++){
       const x=w*(i/n-.5),mid=bottom+h*.5
       B(x,mid-.211,-deep-.212,.329,h+.33,.517,ink,7)
       R(x,15.372,-6.331,x,y+h*.4,-deep-.231,.119,ink,7,6)
       B(x,15.538,-3.413,.391,.309,6.074,grey,1)
       if(i===n||!near)continue
       B(x+step*.5,mid,-deep-.427,step,.207,.187,smoke,7)
       for(let j=0;j<4;j++){
         const v=bottom+h*j*.25
         B(x+step*.5,v,-deep-.637,step+.079,.134,.299,steel,1)
         B(x+step*.5,v+.194,-deep-1.019,step+.199,.087,.879,smoke,7)
         R(x+.062,v,-deep-.348,x+step-.063,v+h*.25,-deep-.349,.067,grey,1,5)
         R(x+step-.073,v,-deep-.407,x+.071,v+h*.25,-deep-.409,.06,grey,1,5)
         R(x,v+.73,-deep-1.407,x+step+.041,v+.73,-deep-1.407,.027,steel,1,5)
         R(x,v+.18,-deep-1.371,x,v+.876,-deep-1.374,.033,steel,1,5)
       }
     }
     for(let s of S){
       const x=s*(w*.5+.026)
       B(x,y,-deep*.474,.126,h+.189,deep+.162,0x313038,7)
       B(x-s*.154,bottom-.097,-.161,.246,.147,.516,steel,1)
     }
   }
   function burger(){
     // Daktronics gives 73 ft x 125 ft for the main McDonald's board.
     // It rises above the restaurant and crosses the next tenant.
     const [x,z]=along(19.262,-.302)
     G(x,0,z,angle,()=>frame(38.1,22.25,26.892,'burger',15,.746))
   }
   function banners(){
     const [x,z]=along(45.565,-.369)
     G(x,0,z,angle,()=>frame(12.319,18.917,25.363,'city',10))
     G(12.198,0,56.197,diagonal,()=>frame(12.457,18.942,25.311,'beach',10))
     for(let i=0;i<2;i++){
       const x=23.135+13.412*i
       G(x,0,61.202,0,()=>frame(13.204,18.964,25.338,i?'city':'poster',10))
     }
     // Spotlights are below the vinyl only. The digital wall is self-lit.
     for(let [x,z,a,n]of [[...along(45.553),angle,6],[12.388,55.969,diagonal,6],[29.56,60.859,0,14]]){
       G(x,0,z,a,()=>{
         for(let j=0;j<n;j++){
           const u=(j-(n-1)*.5)*1.943
           B(u,15.927,1.081,.081,.117,2.384,black,7)
           B(u,16.056,2.189,.471,.236,.304,smoke,1,0,-.713)
           if(near)B(u,16.146,2.099,.401,.181,.071,light,2,0,-.713)
         }
       })
     }
   }
   k.phases(burger,banners)
 }
 function glassHouse(t){
   const {k,B,G,P,O,R,trim,image,sheet,edge,plate,pipe,join,near}=t
   function arches(x,y,z,w,h,a=0){
     // Extruded oval strokes. The lit returns read from upstairs, too.
     G(x,y,z,a,()=>{
       for(let s of S){
         const side=(r,d)=>Array.from({length:23},(_,i)=>{
           const angle=PI*(i/22-.5)
           return [s*(w*.245+r*w*.211*sin(angle)),h*(-.414+.871*r*cos(angle)),d]
         })
         const a=side(1.078,.117),b=side(.803,.117),c=side(1.078,.006),d=side(.803,.006)
         join(a,b,lemon,30);join(b,d,amber,8);join(c,d,lemon,8);join(a,c,yellow,8)
         for(let j of [0,22])join([a[j],b[j]],[c[j],d[j]],amber,8)
       }
     })
   }
   function portal(w){
     const h=4.542
     for(let s of S){
       const span=w*.5-1.084
       B(s*1.081,1.431,-.017,.151,2.896,.264,steel,1)
       B(s*1.177,1.441,.113,.041,2.821,.035,silver,1)
       if(span>.01){
         P(s*(1.079+span*.5),h*.5,.017,span,h-.109,glass,9)
         B(s*(1.079+span*.5),.109,.043,span,.196,.109,steel,1)
       }
       if(near)G(s*1.034,.017,-.046,s*.057,()=>{
         B(0,1.37,-.031,.078,2.718,.077,chrome,1)
         for(let y of [.148,2.676])B(0,y,-.527,.083,.124,1.073,chrome,1)
         P(-s*.051,1.393,-.527,.965,2.514,glass,31,H)
         B(-s*.076,1.363,-.917,.047,2.741,.059,steel,1)
         R(-s*.148,.747,-.854,-s*.148,1.469,-.854,.027,steel,1,6)
         for(let y of [.714,1.421])R(0,y,-.844,-s*.146,y,-.844,.029,steel,1,6)
       })
     }
     B(0,2.816,.014,2.232,.216,.409,smoke,1)
     B(0,2.931,.082,2.39,.081,.511,silver,1)
     P(0,3.734,.013,2.139,1.548,glass,9)
     B(0,3.022,.381,2.369,.041,.79,steel,1)
     B(0,2.987,.711,2.126,.038,.088,glow,2)
     arches(0,3.754,.185,1.726,1.448)
     B(0,-.047,.486,2.555,.133,1.211,steel,21)
     B(0,.027,.412,2.398,.029,1.152,black,28)
     B(0,2.474,-.257,.652,.279,.107,ink,7)
     B(0,2.474,-.306,.631,.261,.027,red,8)
     image('exit',0,2.477,-.332,.563,.214,PI,12)
   }
   function bay(w,low,high,n,upper=false){
     const h=high-low,y=low+h*.5,s=w/n
     for(let j=0;j<n;j++){
       const x=s*(j-(n-1)*.5)
       P(x,y,0,s-.028,h-.033,glass,near?9:26)
       B(x-s*.5,y,.018,.043,h+.019,.057,steel,1)
       if(!near)continue
       P(x-s*.5,y,-.169,.339,h-.041,glass,31,H)
       for(let d of S){
         const v=y+d*(h*.5-.174)
         R(x-s*.5+.083,v,-.076,x-s*.5+.083,v,.06,.039,steel,1,6)
         B(x-s*.5,v,-.122,.227,.067,.142,chrome,1)
       }
     }
     B(w*.5,y,.011,.054,h+.037,.062,silver,1)
     B(0,low,.016,w+.029,upper?.063:.116,.193,steel,1)
     B(0,high,.018,w+.019,.111,.208,silver,1)
     if(upper&&near){
       B(0,low+.082,-.116,w-.039,.034,.062,glow,2)
       B(0,high-.083,-.072,w-.042,.027,.049,ink,7)
     }
   }
   function cornerGlass(){
     edge(...ne,...nw,portal)
     const west=along(macEnd-.024)
     edge(...nw,...west,w=>bay(w,.104,4.549,5))
     edge(10.478,0,sideEntry+1.376,0,w=>bay(w,.104,4.514,1))
     edge(sideEntry+1.376,0,sideEntry-1.376,0,portal)
     edge(sideEntry-1.376,0,...ne,w=>bay(w,.104,4.557,2))
     // Cantilevered corner over the ground-level chamfer.
     const front=along(-.438,-.297),end=along(macEnd,-.297)
     const slab=[front,end,west,nw,ne,[10.492,0],[10.492,front[1]]]
     plate(slab,4.496,steel,1)
     plate(slab,4.849,ink,7)
     for(let [p,q]of [[front,end],[[10.497,front[1]],front]])edge(...p,...q,w=>{
       B(0,4.638,-.061,w+.062,.321,.292,steel,1)
       B(0,4.802,-.016,w+.053,.037,.261,chrome,1)
       B(0,4.964,-.042,w+.066,.366,.206,0x647d87,26)
       B(0,5.217,-.07,w+.019,.212,.111,0x546873,26)
       bay(w,5.351,11.107,round(w/2.262),true)
       bay(w,11.176,14.999,round(w/2.262),true)
       B(0,15.094,-.024,w+.066,.211,.279,steel,1)
       B(0,15.277,-.029,w+.051,.093,.347,smoke,7)
       for(let s of S){
         B(s*(w*.5-.019),10.026,-.018,.092,10.286,.186,silver,1)
       }
       arches(w*.227,13.526,.182,3.347,3.232)
       if(near){
         B(w*.227,13.511,.006,3.493,.044,.168,steel,1)
         for(let d of S)B(w*.227+d*1.488,12.571,.117,.043,.062,.346,steel,1)
       }
     })
     B(10.441,9.891,front[1]*.5,.168,10.562,-front[1],steel,1)
     B(.715,4.701,.743,1.048,.037,.923,steel,1,cutAngle)
     for(let j=0;j<3;j++){
       const x=.618+.689*j
       R(x,4.471,.341,x,4.528,.341,.081,light,2,7)
     }
   }
   function office(){
     const lo=10.512,hi=24.241,mid=(lo+hi)*.5
     G(mid,0,0,PI,()=>{
       const w=hi-lo
       B(0,8.874,-.129,w,12.581,.369,0x7b473d,17)
       B(0,4.826,-.048,w-.053,3.872,.568,0x454448,7)
       B(0,6.719,.198,w+.057,.219,.462,steel,1)
       B(0,2.761,.213,w+.044,.249,.547,ink,7)
       image('mac',0,4.271,.279,8.116,1.534,0,12)
       for(let i=-2;i<=2;i++){
         const x=i*2.694
         B(x,9.445,.107,2.461,4.144,.251,0x4c3932,7)
         P(x,9.461,.261,2.313,3.989,glass,18)
         B(x,11.536,.154,2.536,.249,.471,0x69483c,17)
         B(x,7.393,.182,2.516,.199,.489,0x96887a,21)
         B(x,9.644,.299,2.351,.057,.079,ink,7)
         if(near)for(let j=-1;j<=1;j++)B(x+.581*j,9.451,.287,.057,4.01,.123,black,7)
         bayAt(x)
       }
       function bayAt(x){
         B(x,1.364,.012,2.655,2.792,.098,glass,9)
         B(x+1.313,1.32,.021,.092,2.718,.221,ink,7)
         B(x,.124,.012,2.695,.276,.193,steel,1)
       }
       for(let i=-3;i<=3;i++){
         const x=i*1.871
         B(x,13.444,.103,1.338,1.569,.181,ink,7)
         P(x,13.451,.218,1.214,1.416,glass,18)
         B(x,12.671,.144,1.417,.181,.307,grey,21)
         B(x,13.386,.218,1.223,.069,.071,black,7)
       }
     })
   }
   k.phases(cornerGlass,office)
 }
 function diningShell(t){
   const {k,B,P,G,R,O,plate,edge,sheet,image,trim,near}=t
   const nwTop=along(-.299,-.184),west=along(macEnd-.049)
   const border=[[24.246,0],[24.246,northWall],west,nw,ne]
   const upstairs=[[mainDepth,0],[mainDepth,northWall],west,
     along(macEnd-.04,-.216),nwTop,[10.448,nwTop[1]],[10.448,0]]
   const balcony=[[mainDepth,0],[mainDepth,northWall],[5.134,northWall],[5.134,2.356],[7.837,2.356],[7.837,0]]
   const hole=rect(stairA-.078,northSide-.047,stairEnd+.119,southSide+.076)
   const direct=rect(directA-.041,directZ-directW*.5-.026,directB+.081,directZ+directW*.5+.038)
   function level(n){
     const shape=n===2?balcony:n===1?upstairs:border,y=decks[n]
     const holes=n===0?[]:n===1?[hole,direct]:[hole]
     plate(shape,y,0xb4aea2,4,holes)
     if(n){
       plate(shape,y-.556,0xcca97b,19,holes)
       for(let ring of [shape,...holes])for(let j=0;j<ring.length;j++)
         sheet(ring[j],ring[(j+1)%ring.length],y-.558,y,steel,1)
     }
   }
   function decksAndWalls(){
     for(let n=0;n<3;n++)level(n)
     plate(upstairs,14.981,0xccae83,19)
     B(16.896,9.841,northWall-.041,29.159,10.693,.218,0x9c876e,25)
     B(13.283,2.237,northWall-.041,21.934,4.521,.218,0x9c876e,25)
     B(mainDepth-.077,9.812,northWall*.5,.263,10.623,northWall,0xb1a698,3)
     B(22.838,10.184,.214,17.543,9.951,.359,0x95826e,25)
     B(19.106,2.416,.197,10.131,4.992,.294,0x95826e,25)
     for(let n=0;n<3;n++){
       const y=decks[n]
       B(n?15.067:12.336,y+.101,northWall-.193,n?28.821:22.174,.211,.144,ink,7)
       if(n)B(mainDepth-.243,y+.111,northWall*.5,.191,.199,northWall,black,7)
       for(let x of [11.917,16.581,19.813,25.114,30.895]){
         if(n||x<24.137)B(x,y+2.137,northWall-.206,.367,4.288,.241,ivory,3)
       }
     }
     // The upper floor stops short of both windows. The low glass lip
     // and stair opening leave the full two-level view of Times Square.
     for(let [a,b] of [[[5.134,northWall-.189],[5.134,2.356]],
       [[5.134,2.356],[7.837,2.356]],[[7.837,2.356],[7.837,.14]]]){
       edge(...a,...b,w=>{
         const y=decks[2]
         B(0,y-.102,0,w+.071,.279,.172,black,7)
         B(0,y+.554,.009,w,1.147,.024,glass,31)
         B(0,y+1.122,.044,w+.033,.066,.078,chrome,1)
         for(let s of S)B(s*(.5*w-.051),y+.526,.022,.061,1.134,.071,steel,1)
       })
     }
   }
   function corners(){
     const panes=[[[10.317,-.081],[-.261,-.081]],[along(.028,-.057),along(13.581,-.057)]]
     for(let [j,[a,b]]of panes.entries())edge(...a,...b,w=>{
       for(let x of (j?[-3.112,.547,4.426]:[-3.001,2.118])){
         B(x,10.064,-.243,.663,9.747,.673,0xaaa599,3)
         B(x,5.382,-.242,.673,.442,.702,0x807d77,3)
         B(x,14.878,-.237,.731,.218,.791,white,3)
         if(!near)continue
         // Folded red wall lamps with a separate halo plate.
         B(x,7.518,-.643,.209,.674,.131,black,7)
         R(x,7.863,-.677,x,7.863,-.882,.026,black,7,6)
         R(x,7.868,-.849,x,7.326,-.852,.029,black,7,6)
         R(x,7.298,-.782,x,7.298,-.794,.273,red,8,16)
         R(x,7.298,-.772,x,7.298,-.782,.163,amber,2,12)
         O(x,7.306,-.832,.062,.063,.082,black,7,0,0,0,7)
       }
       B(0,14.764,-.669,w,.369,1.163,ivory,3)
       B(0,14.588,-1.014,w-.024,.026,.138,black,7)
       B(0,14.576,-.804,w-.087,.018,.058,white,2)
     })
     const [x,z]=along(8.612,.496)
     G(x,decks[1],z,angle,()=>{
       B(0,.886,0,9.073,.077,.546,0xa09382,3)
       B(0,.839,.243,9.071,.061,.051,silver,1)
       for(let i=0;i<4;i++){
         B((i-1.5)*2.746,.423,.015,.079,.859,.425,smoke,7)
       }
     })
   }
   function tracks(){
     for(let n=0;n<3;n++){
       const y=n===2?14.817:decks[n+1]-.674,first=n===2?5.971:1.643
       for(let z of [1.983,5.449,7.894,10.673,12.738]){
         let left=z<4?18.937:first
         if(!n&&z>11)left=16.527
         if(!n&&z>6&&z<11)left=2.775
         const end=n?30.893:20.524
         if(end<left)continue
         B((left+end)*.5,y,z,end-left,.084,.091,ink,7)
         let m=ceil((end-left)*.5)
         for(let i=0;i<m;i++){
           const x=left+(i+.5)*(end-left)/m
           B(x,y-.048,z,.111,.158,.084,smoke,7)
           R(x,y-.101,z,x-.043,y-.237,z+.059,.051,ink,7,6)
           R(x-.041,y-.232,z+.052,x-.045,y-.251,z+.064,.044,light,2,6)
         }
       }
     }
   }
   k.phases(decksAndWalls,corners)
   if(near)k.phases(tracks)
 }
 function restaurantStairs(t){
   const {k,B,G,R,P,image,join,pipe,trim,near}=t
   function run(x,X,z,h,H,w,n,feature){
     const r=H-h,d=X-x,m=(x+X)*.5,y=(h+H)*.5,len=hypot(r,d)
     const a=atan2(r,abs(d))*Math.sign(d),c=feature?yellow:0x26272c
     B(m,y-.156,z,len+.052,.253,w+.082,c,feature?8:7,0,0,a)
     if(near)for(let i=0;i<n;i++){
       const x0=x+d*(i+.5)/n,h0=h+r*i/n,v=r/n
       B(x0,h0+v*.5-.031,z,abs(d/n)+.014,v+.072,w,0xa5a098,4)
       B(x0-.422*d/n,h0+v+.016,z,.049,.028,w-.057,white,3)
     }
     for(let s of S){
       const u=z+s*(w*.5+.013)
       const A=[[x,h-.217,u],[X,H-.217,u]],B1=[[x,h+1.027,u],[X,H+1.027,u]]
       for(let side of S){
         const lip=path=>path.map(([x,y,z])=>[x,y,z+side*.054])
         join(lip(A),lip(B1),c,feature?8:7)
       }
       B(m,y+1.017,u,len+.061,.067,.153,c,feature?8:7,0,0,a)
       B(m,y-.196,u,len+.106,.111,.128,c,feature?8:7,0,0,a)
       for(let [x0,h0] of [[x,h],[X,H]])B(x0,h0+.414,u,.049,1.261,.116,c,feature?8:7)
       if(near){
         B(m,y+.839,u-s*.096,len+.106,.058,.067,steel,1,0,0,a)
         B(m,y+.767,u-s*.069,len-.049,.021,.032,light,2,0,0,a)
         for(let i=0;i<=4;i++){
           const tx=x+d*i/4,ty=h+r*i/4+.813
           B(tx,ty,u-s*.063,.041,.052,.139,chrome,1)
         }
       }
     }
   }
   function yellowFlight(n){
     const h=decks[n],u=decks[n+1],m=(h+u)*.5
     const x=(stairB+stairEnd)*.5,w=stairEnd-stairB,d=southSide-northSide
     run(stairA,stairB,stairS,h,m,stairW,15,true)
     run(stairB,stairA,stairN,m,u,stairW,15,true)
     B(x,m-.153,stairMid,w+.024,.285,d+.071,yellow,8)
     B(x,m-.011,stairMid,w+.026,.031,d-.049,0xafa699,4)
     B(stairEnd,m+.394,stairMid,.156,1.293,d+.152,yellow,8)
     B(stairEnd-.147,m+.819,stairMid,.049,.061,d-.189,silver,1)
     for(let s of S){
       const z=stairMid+s*.5*d
       B(x,m+.406,z,w+.124,1.249,.138,yellow,8)
       B(x,m+.831,z-s*.093,w-.023,.056,.063,steel,1)
     }
     for(let z of [northSide-.05,southSide+.076]){
       B((stairA+stairEnd)*.5,u+.502,z,stairEnd-stairA+.103,1.043,.097,glass,31)
       B((stairA+stairEnd)*.5,u+1.053,z,stairEnd-stairA+.136,.057,.104,chrome,1)
     }
     B(stairEnd+.108,u+.502,stairMid,.071,1.062,d+.157,glass,31)
     B(stairEnd+.112,u+1.054,stairMid,.113,.065,d+.174,silver,1)
   }
   function main(){
     yellowFlight(0);yellowFlight(1)
     for(let [n,z] of [[0,stairN],[2,stairS]]){
       const y=decks[n],w=stairEnd-stairA,x=(stairEnd+stairA)*.5
       B(x,y+.641,z,w,1.29,stairW-.024,yellow,8)
       B(stairA-.037,y+1.063,z,.051,.044,stairW-.049,steel,1)
       image(n?'three':'two',stairA-.057,y+.692,z,.933,.678,-H,14)
     }
   }
   function direct(){
     const y=decks[1],x=(directA+directB)*.5,w=directB-directA
     run(directA,directB,directZ,ground,y,directW,29,false)
     const z=directZ-directW*.5-.139
     B(x,y*.5,z,w+.096,y,.041,black,24)
     for(let i=0;i<=7;i++)B(directA+i*w/7,y*.5,z-.036,.078,y,.113,ink,7)
     B(x,2.487,z-.026,w+.131,.089,.118,smoke,7)
     B(x,y+.507,z,w+.118,1.067,.069,glass,31)
     B(x,y+1.061,z,w+.187,.077,.091,chrome,1)
     B(directA-.064,y+.533,directZ,.043,1.067,directW+.181,glass,31)
     B(directA-.059,y+1.067,directZ,.071,.063,directW+.217,steel,1)
     B(directB+.043,1.396,directZ,.146,2.796,directW+.076,0xa89074,25)
   }
   function lift(){
     for(let [n,y] of decks.entries())G(liftX,y,liftZ-.727,0,()=>{
       B(0,2.18,-1.178,2.752,4.421,2.364,0xc6beb0,3)
       B(0,1.246,-.019,1.865,2.54,.17,ink,7)
       trim(0,1.281,.058,1.822,2.573,silver,1,.096,.098)
       for(let s of S)B(.404*s,1.251,.088,.794,2.429,.079,steel,1)
       B(.997,1.205,.037,.147,.351,.081,chrome,1)
       P(.997,1.246,.089,.064,.061,glow,2)
       B(0,2.857,.034,.523,.311,.118,ink,7)
       image(['first','two','three'][n],0,2.857,.107,.417,.204,0,12)
       B(0,3.092,.089,2.478,.041,.193,light,2)
     })
   }
   k.phases(main,direct,lift)
 }
 function ordering(t){
   const {B,P,G,R,O,k,near,image,trim,profile}=t
   function orderStations(){
     for(let [x,z]of kiosks)G(x,ground,z,-H,()=>{
       B(0,.041,0,.521,.083,.384,steel,1)
       for(let s of S)R(s*.114,.06,0,s*.114,2.157,0,.023,chrome,1,6)
       B(0,1.286,0,.546,1.221,.202,ivory,3)
       B(0,1.274,0,.443,1.143,.214,ink,7)
       for(let s of S)G(0,0,s*.114,s<0?PI:0,()=>{
         image('order',0,1.422,.017,.401,.782,0,11)
         B(0,1.944,-.044,.571,.072,.159,ink,7)
         image('now',0,1.946,.046,.492,.058,0,12)
         B(.045,.898,.046,.37,.229,.084,white,3)
         B(-.086,.939,.117,.135,.201,.097,black,7,0,-.224)
         P(-.085,.941,.178,.096,.108,0x427f85,2,0,-.224)
         B(.104,.954,.094,.119,.031,.018,black,7)
         P(.116,.917,.105,.073,.012,0x56d697,2)
       })
       B(0,2.026,.017,.061,.962,.067,steel,1)
       B(0,2.405,.022,.077,.694,.077,white,2)
     })
   }
   function kitchen(){
     G(21.398,ground,7.318,-H,()=>{
       B(0,.457,-.041,7.939,.912,.773,0xc9ac8b,25)
       B(0,.921,.016,8.027,.127,.958,white,3)
       B(0,.842,.371,7.79,.038,.075,light,2)
       B(0,.079,.349,7.917,.153,.079,smoke,7)
       for(let j=-8;j<=8;j++)B(j*.46,.451,.353,.018,.683,.029,0x836342,5)
       B(0,3.884,.065,8.025,1.656,.724,oak,19)
       B(0,3.051,.084,8.126,.234,.784,black,7)
       B(0,3.028,.483,7.976,.076,.103,glow,2)
       B(0,2.132,-2.223,8.268,4.373,.128,0x696461,34)
       for(let j=-2;j<=2;j++){
         const x=1.521*j
         B(x,2.49,-1.114,1.485,1.077,.134,black,7,0,-.093)
         image(j===2?'coffee':j===0?'burger':j===-2?'order':'menu',x,2.493,-1.028,1.428,1.009,0,11,-.093)
       }
       for(let s of S){
         const x=s*2.239
         B(x,3.617,.474,2.123,.598,.127,ink,7)
         image(s<0?'now':'pickup',x,3.617,.555,1.839,.381,0,12)
         B(x,1.048,.047,.471,.111,.389,smoke,7)
         B(x,1.309,.084,.452,.306,.11,black,7,0,-.229)
         image('order',x,1.307,.148,.409,.247,0,11,-.229)
         P(x,1.109,.243,.188,.087,0x1c5665,2)
         B(x+.411,1.067,.329,.162,.194,.131,smoke,7)
       }
       // Three stainless dumbwaiter shutters at the back of the pass.
       for(let j=-1;j<=1;j++){
         const x=j*1.963
         B(x,1.039,-2.133,1.781,2.191,.181,smoke,7)
         B(x,1.35,-2.015,1.654,1.424,.103,steel,1)
         B(x,.833,-1.931,1.811,.132,.299,chrome,1)
         for(let u=0;u<11;u++)B(x,.941+u*.097,-1.939,1.571,.03,.047,grey,7)
         B(x,2.171,-2.003,.317,.199,.161,ink,7)
         image(['first','two','three'][j+1],x,2.179,-1.887,.303,.141,0,13)
       }
       for(let s of S){
         B(s*4.343,2.251,-.884,.687,4.574,2.742,0xbcad97,25)
         B(s*4.337,2.209,.517,.112,.919,.133,ink,7)
         R(s*4.33,1.967,.561,s*4.33,1.966,.697,.251,red,8,14)
         O(s*4.349,1.961,.712,.094,.089,.066,black,7)
       }
     })
     B(22.477,2.366,2.871,4.516,4.78,.214,beech,25)
     B(22.933,2.373,11.739,4.141,4.846,.244,0x99785a,25)
     B(21.486,2.307,1.432,.174,4.82,2.819,0x8c714f,25)
     B(21.048,2.317,12.847,.231,4.722,2.072,oak,25)
     G(16.821,ground,9.443,-H,()=>{
       B(0,.627,0,.771,1.257,.965,beech,25)
       B(0,1.267,0,.824,.056,.996,smoke,7)
       B(0,1.101,.473,.591,.178,.074,black,7)
       B(0,1.312,-.374,.661,.133,.106,white,3)
       B(.016,1.351,.014,.463,.146,.209,steel,1)
       B(.017,1.477,.017,.32,.193,.131,ivory,6)
     })
   }
   k.phases(orderStations,kitchen)
 }
 function restaurantSeats(t,n){
   const {B,R,O,G,k,profile,near,image,pipe,join,arc}=t
   const y=decks[n]
   function tablesAndService(){
     for(let [x,z,w,d,a,type,idx]of tables[n])G(x,y,z,a,()=>{
       const round=type===1
       R(0,.011,0,0,.054,0,.26,smoke,7,9)
       R(0,.023,0,0,.733,0,.047,black,7,6)
       if(round)R(0,.732,0,0,.786,0,w*.5,0xc3bcb0,3,16)
       else{
         B(0,.725,0,w-.041,.049,d-.041,ink,7)
         B(0,.758,0,w,.053,d,type===2?oak:0xb3aca4,type===2?5:3)
       }
       if(!near||idx%5===3) return
       const q=idx%2?1:-1
       B(q*.057,.799,.062,.488,.018,.336,idx%2?red:ink,8,0)
       B(q*.042,.814,.067,.419,.011,.291,0xf0dfb9,3)
       // Paper cup, ridged lid and a cardboard fries sleeve.
       const u=q*.189,z=.119
       R(u,.822,z,u,1.016,z,.061,white,3,8)
       R(u,.873,z,u,.989,z,.066,idx%4?red:yellow,8,8)
       R(u,1.013,z,u,1.039,z,.072,white,3,8)
       R(u,1.038,z,u+.019,1.162,z+.01,.008,red,8,5)
       B(-q*.081,.882,.102,.121,.124,.081,red,8,0,0,.113)
       B(-q*.081,.887,.147,.061,.047,.012,lemon,8)
       for(let j=-2;j<=2;j++)B(-q*.086+j*.021,.963,.101,.014,.071+.036*sin(j*8.4),.016,0xe3a442,5,0,0,-j*.14)
       O(.039,.874,-.045,.104,.046,.084,0xe3982f,6,0,0,0,7)
       R(.039,.841,-.045,.039,.874,-.045,.097,0x83381f,5,7)
     })
     if(!n)return
     for(let i=0;i<4;i++){
       const x=20.721+i*2.645
       for(let s of S){
         const z=s>0?13.279:.551
         B(x,y+.448,z,1.943,.917,.149,0x3e3b35,6)
         B(x,y+.946,z,1.983,.113,.207,oak,5)
         R(x+.842,y+.967,z,x+.842,y+1.444,z,.024,ink,7,5)
         R(x+.846,y+1.433,z,x-.564,y+1.433,z,.023,0xbd8b56,1,5)
         B(x+.128,y+1.404,z,1.347,.033,.037,glow,2)
       }
     }
   }
   function row(start,end){
     for(let i=start;i<end;i++){
       const [x,z,a,type,occupied]=chairs[n][i],h=type===3?.627:.471
       const c=type===2?0x504640:type===3?0x252328:i%7===0?0xc8743a:0x353332
       G(x,y,z,a,()=>{
         B(0,h-.047,0,.484,.085,.463,c,6)
         B(0,h-.093,0,.427,.037,.429,black,7)
         const legs=type===3?.201:.172
         for(let s of S)for(let d of S){
           const v=s*legs,f=d*legs
           R(v*1.164,.017,f*1.193,v,h-.065,f,.017,type===3?0xb17d48:black,type===3?1:7,4)
         }
         if(type===3){
           for(let d of S)B(.201*d,.239,0,.02,.02,.429,steel,1)
         }
         // Curved shell flares away from the seat at the shoulder.
         const line=(x,d,y)=>Array.from({length:7},(_,j)=>{
           const a=(j-3)*.361
           return [x*sin(a),y,d+.101*cos(a)]
         })
         const bottom=line(.272,.139,h-.023),top=line(.296,.179,h+(type===3?.198:.437))
         join(bottom,top,c,6)
         if(!occupied&&near){
           join(top,top.map(([x,y,z])=>[x,y-.019,z+.027]),c,6)
           join(bottom.map(([x,y,z])=>[x,y-.012,z+.019]),top.map(([x,y,z])=>[x,y-.019,z+.027]),c,6)
         }
       })
     }
   }
   k.phases(tablesAndService,...Array.from({length:ceil(chairs[n].length/19)},(_,i)=>
     function seating(){row(19*i,min(19*i+19,chairs[n].length))}))
 }
 // Ambient contact beneath the chairs, posts, counters and display
 // islands. The three restaurant floors occupy separate metre grids.
 // Other stores use the 80 x 64 map at right. All data lives in memory.
 function shadows(k){
   if(k.shared.bowShadow)return
   const tex=k.tex(1024,768,c=>{
     c.fillStyle='#fff';c.fillRect(0,0,1024,768)
     const shade=c.createRadialGradient(0,0,0,0,0,1)
     shade.addColorStop(0,'#000');shade.addColorStop(.39,'rgba(0,0,0,.64)')
     shade.addColorStop(.71,'rgba(0,0,0,.17)');shade.addColorStop(1,'rgba(0,0,0,0)')
     function shadow(x,z,w,d,opacity=.31,a=0){
       c.save();c.translate(x,z);c.rotate(-a);c.scale(w,d)
       c.fillStyle=shade;c.globalAlpha=opacity;c.fillRect(-1,-1,2,2)
       c.restore()
     }
     for(let i=0;i<3;i++){
       c.save();c.translate(0,240*i);c.scale(16,16)
       c.beginPath();c.rect(0,0,32,15);c.clip()
       for(let [x,z,w,d,a]of tables[i]){
         shadow(x+.078,z+.061,w*.941,d*1.486,.141,a)
         shadow(x,z,.449,.449,.377)
       }
       for(let [x,z,a,type,full]of chairs[i]){
         const leg=type===3?.231:.202
         shadow(x+.03,z+.046,.613,.562,full?.318:.197,a)
         for(let d of S)for(let s of S)shadow(
           x+leg*(s*cos(a)+d*sin(a)),z+leg*(d*cos(a)-s*sin(a)),.092,.096,.392)
       }
       if(!i){
         for(let [x,z]of kiosks){
           shadow(x+.219,z+.052,.967,.871,.231)
           shadow(x,z,.471,.533,.479)
         }
         for(let j=0;j<13;j++)shadow(21.007,3.743+j*.581,1.042,.891,.173)
         shadow(16.814,9.403,1.219,.918,.358)
       }
       for(let j=0;j<9;j++)shadow(10.141+.733*j,4.073,.923,.746,.167)
       shadow(liftX,2.474,2.441,.901,.249)
       if(i===1){
         for(let [x,z]of [[.347,3.533],[1.086,7.124],[1.769,11.027],[3.036,.14],[8.017,.14]])
           shadow(x,z,.964,1.134,.296)
       }
       c.restore()
     }
     c.save();c.translate(512,0);c.scale(6.4,12)
     for(let [x,z,w,d,a,v]of shopShade)shadow(x,z,w,d,v,a)
     c.restore()
   })
   tex.name='Bow Tie Building • floor contact';tex.anisotropy=2
   k.shared.bowShadow=tex
 }
 const shopShade=[]
 // The two stores share a street frontage but have different upper
 // levels. Four escalator lanes connect them to their own sales floors.
 const navyFlight={a:14.161,b:25.901,z:39.402,y:6.773,treads:34}
 const gapFlight={a:21.444,b:31.098,z:53.404,y:5.479,treads:28}
 const transport=[navyFlight,gapFlight],speed=.577,halfRun=1.629
 const entry44=30.918,navyEnd=34.117,gapEnd=46.881,giftDepth=25.943
 const grade=(f,x)=>ground+(f.y-ground)*clamp((x-f.a)/(f.b-f.a))
 const riding=(f,x,z)=>x>f.a-.089&&x<f.b+.092&&abs(z-f.z)<halfRun+.218
 const macRegion=(x,z,y)=>z<northWall&&x<(y>4.28?mainDepth:24.217)
 const blockFlight=(f,x,z,y)=>{
   const d=abs(z-f.z),upper=y>1.655+f.y*.5
   if(d>.5+.5*halfRun+.075||d<.235)return true
   return (upper&&x<f.a+.184)||(!upper&&x>f.b-.163)
 }
 function movingSteps(k){
   if(k.preview||!k.shared||k.shared.bowSteps)return
   k.shared.bowSteps=true
   const c=cos(parcel.angle),s=sin(parcel.angle)
   ;(k.escalators||=[]).push(function flagship(x,z,eye,dt,translate){
     const dx=x-parcel.X,dz=z-parcel.Z,h=eye-parcel.base-1.655
     if(dx<9||dx>41||dz<28||dz>61||h<-.177||h>7.017)return false
     const u=dx*c-dz*s,v=dx*s+dz*c
     const f=v<46?navyFlight:gapFlight,d=abs(v-f.z)
     if(u<f.a-.183||u>f.b+.194||d<.219||d>halfRun-.194||abs(grade(f,u)-h)>.316)return false
     const step=(v<f.z?1:-1)*speed*min(.119,dt)
     translate(step*c,-step*s)
     return true
   })
 }
 // Fixtures are shared with collision and soft contact shading.
 const cases=[[],[],[],[],[],[]]
 function island(zone,x,z,w,d,kind,style=0,a=0,h=ground){
   cases[zone].push({x,z,w,d,kind,style,a,h})
   if(h===ground)shopShade.push([x,z,w*.671+.214,d*.701+.183,a,.353])
 }
 const islandAt=(zone,x,z,n)=>{
   for(let p of cases[zone]){
     if((p.h>1)!==n)continue
     const u=x-p.x,v=z-p.z,c=cos(p.a),s=sin(p.a)
     if(abs(u*c-v*s)<p.w*.5+.237&&abs(v*c+u*s)<p.d*.5+.246)return true
   }
   return false
 }
 for(let i=0;i<4;i++){
   const x=8.337+4.212*i
   for(let j=0;j<3;j++){
     const z=16.004+7.216*j
     island(2,x+(j===2?2.194:0),z,2.647,1.189,['luggage','caps','tops','gifts'][(i+j)%4],i+j)
   }
 }
 island(2,24.272,26.812,1.134,5.231,'cash',2)
 customer(25.524,26.775,ground,-H,0,'desk')
 for(let [x,z,w,d,key,i]of [
   [10.748,35.532,2.571,1.493,'rail',0],[16.624,35.631,3.431,1.122,'stack',5],
   [22.789,35.684,3.121,1.071,'rail',4],[29.148,35.686,2.973,1.133,'rail',3],
   [10.859,46.214,2.342,1.097,'forms',1],[15.691,46.325,3.188,1.164,'stack',0],
   [21.435,46.227,2.759,1.317,'rail',0],[27.731,46.183,3.321,1.196,'rail',3],
   [9.242,49.293,1.643,1.932,'forms',4],[17.174,49.603,3.281,1.117,'rail',5],
   [23.661,49.561,3.238,1.137,'stack',6],[30.742,49.543,3.174,1.131,'rail',2],
   [31.821,41.488,1.152,5.979,'cash',1]])island(3,x,z,w,d,key,i)
 customer(33.111,41.382,ground,-H,0,'desk')
 for(let i=0;i<4;i++){
   const x=14.161+5.373*i
   island(3,x,35.847,3.016,1.138,i%2?'stack':'rail',i,0,navyFlight.y)
   island(3,x,46.172,2.936,1.191,i%2?'rail':'stack',5-i,0,navyFlight.y)
   island(3,x,49.352,2.764,1.226,'rail',i+1,0,navyFlight.y)
 }
 for(let [x,z,w,d,key,i]of [
   [15.585,52.823,2.619,1.321,'forms',2],[18.641,58.712,2.437,1.198,'stack',5],
   [23.562,58.731,3.276,1.21,'rail',0],[27.566,58.734,2.716,1.119,'stack',4],
   [34.661,53.331,2.829,1.054,'rail',2],[36.998,58.742,2.911,1.128,'forms',4],
   [40.511,53.332,3.129,1.151,'rail',7],[42.626,58.722,3.169,1.107,'stack',5],
   [45.001,55.912,.992,4.019,'cash',2]])island(4,x,z,w,d,key,i)
 customer(45.879,55.965,ground,-H,0,'desk')
 for(let i=0;i<5;i++){
   island(4,22.438+5.087*i,58.692,2.967,1.217,i%2?'rail':'stack',i+2,0,gapFlight.y)
   if(i>2)island(4,22.239+5.109*i,53.478,3.139,1.111,'rail',i,0,gapFlight.y)
 }
 function shopFloor(x,z,y){
   if(macRegion(x,z,y))return macLevel(x,z,y)
   const f=z>navyEdge?gapFlight:z>giftEdge?navyFlight:null
   if(!f)return ground
   if(riding(f,x,z))return grade(f,x)
   return y>1.655+f.y*.5?f.y:ground
 }
 function salesBlock(x,z,y){
   if(macRegion(x,z,y))return macBlock(x,z,y)
   if(z<northWall)return west45Block(x,z,y)
   if(z<giftEdge&&x>giftDepth)return venueBlock(x,z,y)
   if(z<giftEdge){
     if(x>giftDepth-.586||z<northWall+.839||z>giftEdge-.614)return true
     const d=inside(x,z),u=side(x,z)
     if(d<1.691)return abs(u-gateGifts[0])>1.162&&abs(u-gateGifts[1])>1.163
     return islandAt(2,x,z,false)
   }
   const gap=z>navyEdge,f=gap?gapFlight:navyFlight,upper=y>1.655+f.y*.5
   if(riding(f,x,z))return blockFlight(f,x,z,y)
   if(abs(x-(upper?f.b:f.a))<1.023){
     const d=abs(z-f.z)
     if(d<.218||abs(d-halfRun)<.224)return true
   }
   if(z>navyEdge-.617&&z<navyEdge+.863)return true
   if(!gap){
     if(z<giftEdge+.853||x>navyEnd-.574)return true
     if(upper){
       if(x<12.051)return true
       if(x>f.a-.322&&x<f.b-.116&&abs(z-f.z)<halfRun+.337)return true
     }else if(inside(x,z)<1.574)return abs(side(x,z)-gateNavy)>1.524
     return islandAt(3,x,z,upper)
   }
   if(x>gapEnd-.575||x<8.669)return true
   if(upper){
     if(x<19.627||z>60.168)return true
     if(x>f.a-.312&&x<f.b-.104&&abs(z-f.z)<halfRun+.337)return true
   }else{
     if(setback(x,z)<1.579)return abs(diag(x,z))>1.622
     if(z>59.342)return abs(x-entry44)>1.376
   }
   return islandAt(4,x,z,upper)
 }
 parcel.routes.push(
   [[along(gateGifts[0],.042),along(gateGifts[0],3.735),[9.358,19.617],[20.625,19.612]],12.718,.887,.113,ground],
   [[along(gateGifts[1],.041),along(gateGifts[1],3.936),[9.073,26.86],[22.729,26.881]],12.391,.978,.112,ground],
   [[along(gateNavy,.073),along(gateNavy,3.607),[12.647,43.238],[27.954,43.271],[29.487,41.861]],11.643,.882,.123,ground],
   [[[13.104,43.867],[26.782,43.894],[27.31,42.93],[27.316,38.186]],16.871,.799,.095,navyFlight.y],
   [[[12.593,55.893],[15.172,55.795],[18.857,55.849],[35.851,56.293],[42.869,56.145]],13.57,.897,.131,ground],
   [[[21.027,56.184],[32.518,56.334],[42.763,56.211]],15.943,.965,.129,gapFlight.y]
 )
 // Escalator steps move by one tread per shader cycle. Occupants
 // receive the same horizontal motion in movingSteps on the CPU.
 function banks(t,f){
   const {G,B,R,P,join,plate,sheet,pipe,near}=t
   const {a,b,z,y,treads}=f,w=b-a,h=y-ground,m=(a+b)*.5,dy=h/treads,dx=w/treads
   const length=hypot(w,h),pitch=atan2(h,w)
   B(m,ground+h*.5-.307,z,length+.273,.448,halfRun*2+.156,steel,1,0,0,pitch)
   for(let s of S){
     const v=z+s*.821,kind=s<0?32:33
     for(let j=s<0?-1:0;j<treads+(s>0?1:0);j++){
       const x=a+(j+.5)*dx,u=ground+dy*(j+.5)
       B(x,u-.104,v,dx+.004,.211,1.408,0x575b5e,kind)
       B(x-.458*dx,u+.008,v,.027,.011,1.399,0xfbcb22,kind)
     }
     for(let [x,d,base] of [[a,-1,ground],[b,1,y]]){
       B(x+.409*d,base+.023,v,.899,.059,1.482,steel,7)
       B(x+.088*d,base+.069,v,.053,.015,1.384,yellow,8)
       for(let p of S){
         B(x+.414*d,base+.074,v+.656*p,.029,.021,.141,smoke,1)
       }
       if(near){
         const flip=s===d
         B(x+.622*d,base+.301,v+.713*s,.103,.459,.071,steel,1)
         R(x+.669*d,base+.389,v+.707*s,x+.681*d,base+.389,v+.707*s,.067,flip?0x2de5b1:red,2,9)
       }
     }
   }
   for(let j=-1;j<=1;j++){
     const u=z+halfRun*j
     B(m,ground+h*.5+.047,u,length,.267,.145,smoke,7,0,0,pitch)
     B(m,ground+h*.5+.517,u,length,.824,.059,glass,31,0,0,pitch)
     B(m,ground+h*.5+.972,u,length,.088,.135,silver,1,0,0,pitch)
     B(m,ground+h*.5+1.044,u,length,.074,.117,ink,7,0,0,pitch)
     B(m,ground+h*.5+.175,u,length,.045,.149,light,2,0,0,pitch)
     for(let [x,d,Y]of [[a,-1,ground],[b,1,y]]){
       B(x+d*.257,Y+.482,u,.539,.912,.066,glass,31)
       B(x+d*.246,Y+.971,u,.554,.087,.144,chrome,1)
       B(x+d*.259,Y+1.039,u,.564,.074,.133,black,7)
       const p=[]
       for(let i=0;i<11;i++){
         const q=PI*i/10
         p.push([x+d*(.512+.32*sin(q)),Y+.725+.314*cos(q),u])
       }
       pipe(p,.047,black,7,6)
       B(x+ .562*d,Y+.249,u,.331,.512,.175,smoke,7)
     }
   }
   // The glass balustrades fence the entire upper opening. The two
   // high ends stay open so both directions can be used from the deck.
   for(let s of S){
     const v=z+s*(halfRun+.193)
     B(m,y-.107,v,w+.141,.378,.139,ink,7)
     B(m,y+.541,v,w+.041,1.118,.067,glass,31)
     B(m,y+1.117,v,w+.089,.069,.099,chrome,1)
     for(let j=0;j<6;j++)B(a+.027+j*(w-.054)/5,y+.549,v,.062,1.143,.063,steel,1)
   }
   B(a-.091,y+.533,z,.079,1.104,halfRun*2+.334,glass,31)
   B(a-.096,y+1.125,z,.091,.059,halfRun*2+.371,chrome,1)
   B(a-.117,y-.122,z,.224,.376,halfRun*2+.478,steel,1)
 }
 function stockFloor(t,zone){
   const {k,B,R,plate,sheet,image,edge,G,P,trim,near}=t
   const gift=zone===2,gap=zone===4,f=gap?gapFlight:navyFlight
   const side=gift?giftDepth:gap?gapEnd:navyEnd
   const front=gift?northWall:gap?navyEdge:giftEdge,end=gift?giftEdge:gap?60.859:navyEdge
   const start=gift?front*ratio:gap?sw[0]:front*ratio,finish=gap?se[0]:end*ratio
   const outline=[[start,front],[side,front],[side,end],[finish,end]]
   const ledge=gap?19.411:11.807,high=gift?4.281:gap?10.186:14.924
   const mid=(front+end)*.5,span=end-front
   const floorMat=gift?0x938a83:gap?0xdbc7aa:0x987954
   function pads(){
     plate(outline,ground,floorMat,gift?4:35)
     plate(outline,high,gift?0x413e46:ivory,7)
     B(side-.065,high*.5,mid,.172,high+.123,span+.076,ivory,3)
     if(!gap){
       const length=side-finish
       B(side-length*.5,high*.5,end-.071,length,high+.016,.156,gift?0xe5ddce:navy,3)
     }
     B(side-(side-start)*.5,high*.5,front+.094,side-start,high+.041,.146,gift?0xb9b4a6:white,3)
     B(side-.222,.147,mid,.184,.288,span,ink,7)
     if(gift)return
     const edge=rect(ledge,front+.047,side-.031,end-.107)
     const hole=rect(f.a-.093,f.z-halfRun-.087,f.b+.126,f.z+halfRun+.093)
     plate(edge,f.y,floorMat,35,[hole])
     plate(edge,f.y-.522,white,3,[hole])
     for(let ring of [edge,hole])for(let j=0;j<4;j++)sheet(ring[j],ring[(j+1)%4],f.y-.519,f.y,steel,1)
     B(ledge-.058,f.y-.203,mid,.196,.514,span-.082,white,3)
     B(ledge-.171,f.y-.329,mid,.029,.094,span-.184,light,2)
     P(ledge,f.y+.546,mid,span-.188,1.106,glass,31,H)
     B(ledge-.016,f.y+1.11,mid,.087,.063,span-.085,chrome,1)
     for(let j=0,m=ceil(span/2.114);j<=m;j++)
       B(ledge,f.y+.527,front+.152+j*(span-.282)/m,.059,1.114,.059,steel,1)
     if(!gap)for(let y of [f.y,ground])for(let j=-1;j<=1;j++){
       const a=mid+4.236*j
       image(j===0?'city':'beach',side-.178,y+4.367,a,2.163,3.298,-H,10)
     }
     if(near)banks(t,f)
   }
   function lights(){
     const heights=gift?[high-.201]:[f.y-.741,high-.341]
     for(let [r,y]of heights.entries()){
       const upper=r===1
       const rows=gap?4:gift?6:5
       for(let i=0;i<rows;i++){
         const z=front+.177+span*(i+.5)/rows
         if(!upper&&!gift&&abs(z-f.z)<halfRun+.189)continue
         const left=gift?z*ratio+.782:upper?(gap?14.421:z*ratio+.881):ledge+.967
         const w=side-left-.373,x=left+w*.5
         B(x,y,z,w,.082,.091,gift?black:steel,7)
         if(!near)continue
         const m=round(w/1.804)
         for(let j=0;j<m;j++){
           const u=left+(j+.5)*w/m
           B(u,y-.076,z,.112,.131,.077,smoke,7)
           R(u,y-.103,z,u-.098,y-.241,z-.089,.071,gift?black:white,7,6)
           R(u-.091,y-.237,z-.087,u-.111,y-.259,z-.097,.067,light,2,6)
         }
       }
     }
   }
   function backing(){
     if(!near)return
     const decks=gift?[ground]:[ground,f.y]
     for(let [l,y]of decks.entries()){
       const n=gift?6:gap?5:5
       const startX=gift?4.261:gap?(l?19.973:10.211):l?12.279:6.774
       const step=(side-startX)/n
       for(let i=0;i<n;i++){
         const x=startX+(i+.5)*step,d=front+.257
         B(x,y+1.291,d,step-.093,2.678,.172,gift?ink:ivory,7)
         B(x,y+2.768,d+.091,step-.172,.164,.638,gift?red:navy,7)
         image(gift?'cityNY':i%3===0?'jeans':i%3===1?'men':'style',x,y+2.767,d+.427,step*.439,.119,0,12)
         B(x,y+2.633,d+.336,step-.366,.046,.041,glow,2)
         for(let j=0;j<4;j++){
           B(x,y+.293+j*.538,d+.117,step-.194,.052,.511,gift?steel:oak,gift?1:5)
           for(let q=-1;q<=1;q++){
             const u=x+q*step*.268,a=y+.534+j*.538
             B(u,a,d+.168,.221*step,.421,.293,stock[(i*2+q+j+14)%stock.length],6)
             for(let r=-1;r<=1;r++)B(u,a+.103*r,d+.327,.213*step,.016,.022,grey,6)
           }
         }
       }
     }
   }
   k.phases(pads,lights,backing)
 }
 // Folded cloth and curved sleeves are expensive to tessellate. A rail
 // carries the same cuts in a few sizes and colors. Record each cut once
 // in local space, then let the city batcher place it on all three floors.
 function garment(t,key,x,y,z,a,make){
   const {T,k,G,opaque}=t
   const cache=k.shared.bowCuts||=new Map()
   let cut=cache.get(key)
   if(!cut){
     cut=[]
     let frame=new T.Matrix4()
     const marker={
       T,frame:()=>frame,
       group(x,y,z,a,draw){
         const saved=frame,m=new T.Matrix4().makeRotationY(a)
         m.setPosition(x,y,z);frame=saved.clone().multiply(m)
         draw();frame=saved
       },
       add(g,m,tr){
         cut.push([g,tr?frame.clone().multiply(tr):frame.clone()])
       }
     }
     const config={...parcel.config,material:()=>opaque,windows:()=>null}
     make(window.BroadwayMeshes(marker,0,config)(0))
     cache.set(key,cut)
   }
   G(x,y,z,a,()=>{for(let [g,m]of cut)k.add(g,opaque,m)})
 }
 const stock=[0xb42a34,0x22395f,0xe3ddd1,0xd3ad86,0x273129,0x65819a,0xba6641,0x616372]
 function form(t,x,y,z,a,i){
   const {B,G,R,O,join}=t
   const cream=0xd9d3c7,pants=[0x204464,0x707887,0x3d3641,0x755b48][i%4]
   G(x,y,z,a,()=>{
     const ring=(x,y,z,w,d)=>arc(x,y,z,1,0,TAU,8).map(([u,v,q])=>[x+(u-x)*w,v,z+(q-z)*d])
     B(0,.019,0,.683,.04,.583,steel,1)
     for(let s of S){
       const bx=s*.174,foot=s*.073
       const leg=ring(bx,.138,foot,.061,.069),knee=ring(s*.12,.49,.041,.081,.084),hips=ring(s*.084,.973,0,.11,.133)
       join(leg,knee,pants,6);join(knee,hips,pants,6)
       G(bx,.042,foot+.061,-H+s*.103,()=>boot(t,0,0,0,pants,s))
       const hand=i%2===0&&s<0
       const px=s*.325,py=1.123,pz=.023
       R(s*.232,1.369,0,px,py,pz,.056,cream,6,6)
       R(px,py,pz,hand?s*.16:s*.342,hand?1.211:.843,.154,.039,cream,6,6)
       O(hand?s*.171:s*.336,hand?1.225:.789,.147,.049,.086,.049,cream,6,0,0,hand?.714:.091,6)
     }
     R(0,1.378,0,0,1.588,0,.071,cream,6,7)
     O(0,1.673,.033,.107,.154,.109,cream,6,.153,0,0,8)
     if(i%3===1){
       O(0,1.782,.012,.122,.071,.127,navy,6,0,0,0,7)
       O(0,1.765,.117,.109,.017,.113,navy,6,0,0,0,7)
     }
     shirt(t,0,1.231,0,i,0,false,'body')
   })
 }
 function merchandise(t,p,zone){
   const {B,G,O,R,P,image,trim,join,pipe}=t
   const {x,z,h,w,d,kind,style:i,a}=p
   const c=zone===4?white:zone===2?smoke:navy
   function frame(){
     B(0,.076,0,w-.046,.142,d-.027,ink,7)
     B(0,.164,0,w,.069,d,zone===2?steel:oak,zone===2?1:5)
     for(let s of S)for(let d0 of S)B(.467*s*w,.516,.451*d*d0,.048,.783,.051,smoke,7)
     B(0,.876,0,w+.022,.069,d+.024,zone===2?steel:oak,zone===2?1:5)
   }
   function souvenirs(){
     frame()
     const gift=kind==='gifts',cap=kind==='caps'
     B(0,1.413,-.468,w-.074,1.026,.086,navy,7)
     image('new',0,1.684,-.401,w*.848,.312,0,12)
     for(let j=0;j<6;j++)for(let row=0;row<2;row++){
       const x=w*((j+.5)/6-.5),z=-.138+.393*row,y=.938+(1-row)*.189
       if(row===0)B(x,1.014,z,.417,.201,.354,black,7)
       const color=stock[(i+j+row)%8]
       if(cap){
         O(x,y+.049,z,.151,.091,.133,color,6,0,0,0,7)
         O(x,y+.008,z+.115,.142,.019,.123,color,6,0,.056,0,7)
         image('new',x,y+.081,z+.136,.119,.034,0,12)
       }else if(gift&&j%2===row){
         R(x,y+.012,z,x,y+.181,z,.097,white,3,8)
         R(x,y+.183,z,x,y+.194,z,.076,0x84868a,3,8)
         image('gifts',x,y+.103,z+.103,.129,.049,0,14)
         const loop=[]
         for(let k=0;k<6;k++)loop.push([x+.079+.071*sin(k*PI/5),y+.109+.057*cos(k*PI/5),z])
         pipe(loop,.014,white,3,4)
       }else{
         B(x,y+.019,z,.283,.038,.231,smoke,7)
         for(let s of S)B(x+.093*s,y+.109,z,.086,.172,.111,s>0?steel:brick,s>0?1:17)
         B(x,y+.18,z,.104,.309,.121,0x8e8180,3)
         B(x,y+.324,z,.071,.104,.069,steel,1)
         R(x,y+.359,z,x,y+.481,z,.011,white,7,4)
       }
     }
     for(let j=0;j<6;j++){
       const x=(j-2.5)*.417
       B(x,.511,0,.333,.586,.997,stock[(i+j)%8],6)
       B(x,.581,.503,.218,.271,.011,white,3)
       image('poster',x,.578,.516,.196,.257,0,10)
     }
   }
   function cases(){
     frame()
     for(let j=0;j<5;j++){
       const x=w*((j+.5)/5-.5),color=stock[(j+i)%8]
       for(let n=0;n<2;n++)G(x,.247+.702*n,.028,0,()=>{
         const h=n?.746:.548
         B(0,h*.5,0,.412,h,.479,color,8)
         B(0,h*.5,.173,.41,h*.988,.021,black,7)
         for(let q=-2;q<=2;q++)B(.068*q,h*.471,.238,.033,h*.724,.042,color,8)
         B(0,h+.028,0,.169,.074,.047,black,7)
         if(n){
           for(let s of S)R(s*.092,h,-.119,s*.092,h+.253,-.119,.013,silver,1,5)
           B(0,h+.253,-.119,.218,.041,.033,black,7)
         }
         for(let s of S)B(.153*s,.026,.167,.051,.093,.067,ink,7)
       })
     }
   }
   function rail(){
     const len=w-.209
     B(0,.081,0,w,.094,d-.024,zone===2?steel:beech,zone===2?1:5)
     R(-.5*len,1.517,.01,.5*len,1.517,.01,.039,chrome,1,6)
     for(let s of S){
       B(.5*len*s,.797,.016,.064,1.479,.076,smoke,7)
       B(.5*len*s,.116,.016,.139,.053,d,steel,1)
     }
     for(let j=0;j<7;j++){
       const u=len*((j+.5)/7-.5),color=i+floor(j/3)
       garment(t,'rail'+(color%8),u,1.039,.011,.927,g=>shirt(g,0,0,0,color,0,false,'rail'))
       if(zone===2&&j%2===0)G(u,1.093,.011,.927,()=>image('new',0,.034,.072,.272,.071,0,12))
     }
     B(0,1.676,.036,.418,.301,.058,c,7)
     image(zone===2?'gifts':i%2?'style':'men',0,1.685,.073,.342,.096,0,12)
   }
   function stacks(){
     frame()
     for(let j=-2;j<=2;j++){
       const x=j*w*.181
       B(x,.413,0,w*.166,.369,d*.772,stock[(j+i+10)%8],6)
       for(let s of S){
         B(x,.979,.239*s,w*.168,.124,.383,stock[(j+i+8)%8],6)
         folded(t,x,1.037,.241*s,i+j+(s<0?1:0),w*.163,.399,s>0?0:PI)
       }
     }
     B(.162,1.353,0,.611,.479,.059,white,3)
     image('denim',.162,1.353,.037,.587,.459,0,10)
   }
   function register(){
     B(0,.533,0,w,1.062,d,c,7)
     B(0,1.077,0,w+.123,.071,d+.218,white,3)
     for(let i=-1;i<=1;i++){
       const z=d*.311*i
       B(0,1.216,z,.123,.241,.156,black,7)
       B(0,1.405,z,.066,.331,.485,smoke,7,0,0,-.142)
       P(-.046,1.411,z,.447,.285,0x516575,2,-H)
       B(-.317,1.177,z+.396,.151,.129,.097,steel,1)
       B(.077,1.233,z-.427,.349,.243,.322,oak,5)
     }
   }
   G(x,h,z,a,()=>{
     if(kind==='cash')register()
     else if(kind==='tops'||kind==='rail')rail()
     else if(kind==='stack')stacks()
     else if(kind==='luggage')cases()
     else if(kind==='forms'){
       B(0,.119,0,w,.24,d,white,3)
       for(let s of S)garment(t,'dressed'+(i+s+2),.211*s*w,.235,.036,s*.176+angle,
         g=>form(g,0,0,0,0,i+s+2))
     }else souvenirs()
   })
 }
 function stockRoom(t,zone){
   const list=cases[zone]
   t.k.phases(...Array.from({length:ceil(list.length/2)},(_,i)=>function fixtures(){
     for(let j=2*i;j<min(2*i+2,list.length);j++)merchandise(t,list[j],zone)
   }))
 }
 // Recessed entrances, metal thresholds, perimeter glass and opened
 // leaves are placed from the same centerlines as the route checks.
 function storefront(t,w,doors,y,finish,step=.238,head=3.381){
   const {G,B,P,R,image,near}=t
   function fixed(a,b){
     const n=ceil((b-a)/2.139)
     if(n<1||b-a<.08)return
     for(let i=0;i<n;i++){
       const s=(b-a)/n,x=a+s*(i+.5)
       P(x,y*.5,.031,s-.017,y-.056,glass,near?9:26)
       B(x-s*.5,y*.5,.033,.074,y,.198,finish,1)
       B(x,.116,.032,s-.019,.216,.243,steel,1)
       B(x,head,.039,s-.019,.104,.156,finish,1)
       if(near){
         B(x-s*.5+.028,y*.5,.142,.017,y-.068,.036,chrome,1)
         P(x-s*.5,y*.5,-.12,.238,y-.084,glass,31,H)
       }
     }
     B(b,y*.5,.034,.063,y,.196,finish,1)
   }
   let cursor=-w*.5
   for(let [x,width]of doors){
     fixed(cursor,x-width*.5)
     G(x,0,0,0,()=>{
       B(0,head-.097,.002,width+.081,.221,.319,finish,1)
       B(0,head-.161,.241,width+.127,.086,.671,steel,1)
       B(0,head-.217,.447,width-.113,.048,.069,glow,2)
       P(0,(head+y)*.5,.031,width,y-head,glass,near?9:26)
       for(let s of S){
         const x=s*width*.5
         B(x,head*.5,.021,.143,head,.301,finish,1)
         if(near){
           P(x-.051*s,head*.5-.072,-.728,1.418,head-.251,glass,31,H)
           B(x-.061*s,head*.5-.081,-1.443,.071,head-.193,.079,finish,1)
           for(let y of [.256,head-.197])B(x-.067*s,y,-.711,.071,.113,1.449,finish,1)
           R(x-.139*s,.916,-1.248,x-.139*s,1.771,-1.248,.029,chrome,1,6)
           B(x-.177*s,1.318,-.736,.056,.056,1.126,chrome,1)
         }
       }
       const a=atan2(step,1.213),d=hypot(step,1.213)
       B(0,ground-step*.5-.048,.603,width+.116,.096,d,grey,3,0,a)
       B(0,ground-step*.5+.006,.608,width-.203,.021,d-.082,black,28,0,a)
       B(0,.044,-.776,width-.205,.024,1.466,ink,28)
       B(0,head-.296,-.159,.671,.241,.079,red,7)
       image('exit',0,head-.296,-.207,.528,.147,PI,12)
     })
     cursor=x+width*.5
   }
   fixed(cursor,w*.5)
   B(0,y+.023,-.01,w+.037,.161,.276,finish,1)
 }
 function souvenirFront(t){
   const {k,B,G,P,R,O,join,image,trim,pipe,near}=t
   const w=giftEnd-macEnd,u=(giftEnd+macEnd)*.5,[x,z]=along(u)
   function entrance(){
     storefront(t,w-.23,gateGifts.map(s=>[s-u,2.966]),3.879,smoke)
     for(let s of S)B(w*.5*s,2.118,.041,.177,4.237,.323,black,7)
     B(0,4.306,.097,w-.049,.936,.59,0x152440,7)
     B(0,3.844,.301,w-.037,.086,.269,silver,1)
     B(0,4.826,.233,w+.017,.121,.314,red,8)
     image('luggage',0,4.307,.42,5.313,.486,0,12)
     for(let offset of gateGifts){
       const x=offset-u
       image('gifts',x,4.312,.428,2.617,.631,0,13)
       B(x,3.728,.368,2.89,.048,.144,light,2)
       if(near)for(let i of S){
         B(x+1.942*i,1.541,-.479,.413,1.904,.192,smoke,7)
         B(x+1.941*i,2.558,-.442,.529,.164,.219,navy,8)
       }
     }
   }
   function heart(){
     const point=(s,r,z)=>Array.from({length:45},(_,i)=>{
       const a=i*PI/44,X=sin(a),Y=cos(a)
       return [1.932*s*r*X**3,r*.129*(13*Y-5*cos(a*2)-2*cos(a*3)-cos(a*4)),z]
     })
     for(let s of S){
       const face=point(s,1,.271),back=point(s,1,.048)
       join(face,face.map(([x,y,z])=>[.031*s,-.086,z]),red,30)
       join(face,back,0xa91927,8)
       if(near){
         pipe(point(s,.944,.294),.048,0xff5458,2,5)
         pipe(point(s,.876,.294),.026,red,2,5)
       }
     }
   }
   function sign(){
     B(0,10.039,-.161,w-.018,10.444,.573,ink,7)
     B(0,9.951,.164,w-.267,9.946,.103,0x12182d,24)
     B(0,9.84,.359,w-1.377,8.214,.277,0x0c1c39,7)
     trim(0,9.827,.571,w-1.539,8.044,white,2,.092,.058)
     trim(0,9.834,.579,w-1.872,7.673,red,2,.061,.052)
     G(-3.741,10.966,.511,0,heart)
     for(let [x,y,w,h]of [[-7.071,10.857,.977,3.826],[-7.084,12.615,2.462,.49],[-7.068,9.117,2.466,.512]]){
       B(x,y,.643,w,h,.218,white,2)
     }
     image('new',3.313,10.786,.607,8.916,3.998,0,12)
     image('gifts',.051,7.421,.622,9.751,1.741,0,13)
     if(near)for(let i=0;i<48;i++){
       const x=(i-23.5)*.387
       for(let s of S)B(x,9.837+s*4.51,.259,.073,.084,.058,glow,2)
     }
     for(let s of S){
       B((w*.5-.207)*s,9.773,.226,.299,10.811,.609,grey,1)
       B((w*.5-.207)*s,9.771,.594,.048,10.648,.052,light,2)
     }
   }
   G(x,0,z,angle,()=>k.phases(entrance,sign))
 }
 function oldNavy(t,shop){
   const {k,B,P,G,R,O,image,join,trim,near}=t
   const u=(giftEnd+westEnd)*.5,w=westEnd-giftEnd,[x,z]=along(u)
   function front(){
     storefront(t,w,[[gateNavy-u,3.776]],4.724,steel)
     B(0,5.059,-.144,w,.692,.478,smoke,7)
     B(0,4.753,.168,w+.026,.078,.344,chrome,1)
     B(0,5.436,.094,w-.071,.127,.347,light,2)
     image('navy',gateNavy-u,5.117,.117,4.461,.498,0,12)
     for(let i=-4;i<=4;i++){
       const x=i*w/9
       for(let [h,H]of [[5.504,9.884],[9.937,15.082]]){
         P(x,(h+H)*.5,.016,w/9-.044,H-h,glass,near?9:26)
         B(x+w/18,(h+H)*.5,.031,.067,H-h+.098,.108,steel,1)
         if(near)P(x+w/18,(h+H)*.5,-.159,.354,H-h-.081,glass,31,PI*.5)
       }
       if(near){
         B(x,9.902,.046,w/9,.069,.189,steel,1)
         for(let y of [5.631,9.762,10.043,14.941])for(let s of S)
           R(x+w/18+.096*s,y,-.106,x+w/18+.096*s,y,.118,.043,chrome,1,6)
       }
     }
     for(let s of S){
       B(s*(w*.5-.148),7.487,-.023,.191,15.077,.389,silver,1)
       B(s*(w*.5-.139),7.556,.261,.108,15.014,.097,white,2)
     }
     B(0,15.011,.189,w-.251,.142,.216,white,2)
   }
   function logo(){
     const inner=(r,z)=>Array.from({length:51},(_,i)=>{
       const a=i*TAU/50
       return [6.423*r*cos(a),10.016+2.02*r*sin(a),z]
     })
     join(inner(1,.431),inner(1,.106),0x121d36,7)
     join(inner(1,.431),inner(.007,.431),0x09173a,7)
     image('navy',.062,10.051,.478,9.937,1.628,0,12)
     for(let s of S)R(4.638*s,8.653,.056,4.638*s,11.274,.065,.036,ink,7,6)
   }
   function flags(){
     const {G,B,O,R,image}=shop
     // Suspended translucent disks in the double-height entry window.
     for(let j=-4;j<=4;j++){
       if(abs(j)<2)continue
       const x=j*1.741
       R(x,3.031,-.846,x,14.733,-.846,.009,steel,1,4)
       if(near)for(let r=0;r<6;r++){
         const y=3.051+r*2.097,c=r<2?blue:r>3?red:ivory
         R(x,y,-.918,x,y,-.839,.576,c,8,14)
         R(x,y,-.839,x,y,-.812,.471,c,30,14)
       }
     }
     for(let s of S){
       const x=4.671*s
       B(x,.269,-.771,3.014,.471,1.263,white,3)
       if(near)for(let j=-1;j<=1;j++)form(shop,x+j*.792,.516,-.699,j*.187,4+j+s)
     }
   }
   G(x,0,z,angle,()=>k.phases(front,logo,flags))
 }
 function gapFront(t,shop){
   const {B,G,R,P,k,image,trim,near,edge}=t
   function cobalt(w,a){
     B(0,9.591,.077,w-.026,11.689,.512,blue,16)
     for(let y of [3.852,7.638,11.781,15.281]){
       B(0,y,.371,w+.053,.134,.306,steel,1)
       B(0,y-.106,.224,w-.067,.071,.083,0x366bff,2)
     }
     if(near){
       const n=round(w/.782)
       for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5)
         B(x,9.593,.339,.037,11.432,.072,0x3568c2,16)
       }
     }
     const width=a?7.197:8.568
     B(0,9.558,.603,width+.037,6.488,.318,navy,7)
     trim(0,9.552,.753,width+.047,6.468,0xdceaff,2,.084,.089)
     image('gap',0,9.558,.816,width-.119,6.293,0,11)
   }
   function diagonalDoor(){
     edge(...sw,...se,w=>{
       storefront(t,w,[[0,3.942]],3.699,silver)
       cobalt(w,true)
       B(0,3.673,.211,w+.163,.147,.477,light,2)
       for(let s of S){
         const {B,image}=shop
         B(4.039*s,.286,-.694,3.647,.482,1.121,ivory,3)
         if(near)for(let j=-1;j<=1;j++)form(shop,4.096*s+j*.937,.536,-.679,j*.149,4+j+s)
         B(s*2.428,1.878,-.051,.764,3.211,.187,white,3)
         image(s>0?'beach':'city',s*2.428,1.878,.071,.675,2.957,0,11)
       }
     })
   }
   function south(){
     const w=gapEnd-se[0],center=se[0]+w*.5
     G(center,0,60.859,0,()=>{
       storefront(t,w,[[entry44-center,3.471]],3.702,chrome)
       cobalt(w,false)
       for(let s of S){
         const run=entry44-center+s*8.374
         const {B,image}=shop
         B(run,.183,-.784,11.781,.411,1.347,ivory,3)
         for(let j=-3;j<=3;j++){
           const x=run+1.61*j
           if(abs(x)>w*.5-.715)continue
           if((j+s)%3===1){
             B(x,1.789,-.071,1.421,2.954,.108,ink,7)
             image(s>0?'beach':'city',x,1.826,.014,1.351,2.865,0,11)
           }else if(near)form(shop,x,.411,-.71,-.151*j,iSeed(j,s))
         }
       }
     })
   }
   const iSeed=(j,s)=>j+s+6
   k.phases(diagonalDoor,south)
 }
 // Supplemental 45th Street paintings and merchandiser shelf strips.
 // Drawn into the atlas at startup, including an original interpretation
 // of Liberty made of stained-glass rays and weathered copper planes.
 function streetAtlas(k,phase,texture,raster){
   const rng=k.rng(160154),navy='#102042',ink='#15161a',white='#fdf5e8',blue='#274567'
   const tex=texture(1024,768,c=>{
     function fill(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
     function line(x,y,X,Y,r,v){
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=r;c.strokeStyle=v;c.stroke()
     }
     function path(points,v,outline=null,r=1){
       c.beginPath();c.moveTo(...points[0])
       for(let pair of points.slice(1))c.lineTo(...pair)
       c.closePath();c.fillStyle=v;c.fill()
       if(outline){c.strokeStyle=outline;c.lineWidth=r;c.stroke()}
     }
     function text(s,x,y,w,h,v,font='Arial',weight='bold'){
       c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
       c.scale(w/max(1,c.measureText(s).width),1);c.textAlign='center'
       c.textBaseline='middle';c.fillStyle=v;c.fillText(s,0,h*.031);c.restore()
     }
     phase(function mosaic(){
       c.save();c.beginPath();c.rect(0,0,576,768);c.clip()
       const bands=['#923125','#be3924','#dd4c1b','#ea741f','#ebac36','#dc9528','#ffc43b','#a83b2c',
         '#982742','#591f38','#1c3c5a','#236275','#132b53','#268ca0']
       fill(0,0,576,768,navy)
       const rays=42
       const radial=(i,r)=>{
         const a=TAU*i/rays
         return [345+cos(a)*r,348+sin(a)*r]
       }
       for(let j=0;j<rays;j++){
         let dist=72+rng()*33
         const q=j%7
         while(dist<696){
           const d=dist+24+rng()*116
           const color=bands[floor(q+7*rng())]
           path([radial(j,dist),radial(j+1,dist),radial(j+1,d),radial(j,d)],color,ink,2.8)
           dist=d
         }
       }
       const patina=['#113846','#165867','#16717c','#268994','#51a69e','#66b8b2','#91c4b4','#aec8a2']
       const copper=(pts,i,r=1)=>path(pts,patina[i],patina[0],r)
       // Shoulders, mantle, individual crown spikes and profile.
       copper([[202,768],[255,558],[294,455],[431,407],[555,477],[576,576],[576,768]],1,4)
       for(let i=0;i<10;i++){
         const x=213+36*i
         copper([[x,768],[310+11*i,465],[331+12*i,442],[x+51,768]],1+(i%5),3)
       }
       copper([[304,444],[351,467],[489,332],[528,487],[371,585],[308,546]],2)
       copper([[467,273],[522,315],[575,601],[483,544],[437,384]],1,3)
       copper([[503,332],[551,522],[493,451],[472,351]],4)
       for(let j=-3;j<=3;j++){
         const a=j*.454-.139
         const point=(r,q)=>[357+r*sin(a+q),313-r*cos(a+q)]
         copper([point(141,-.168),point(342,0),point(139,.174)],j%2?5:3,3)
         copper([point(141,.036),point(331,.002),point(139,.177)],1,1)
       }
       copper([[181,274],[213,171],[302,141],[397,154],[492,225],[512,295],[469,327],[226,324]],2,3)
       for(let j=0;j<10;j++){
         const a=-1.36+.283*j
         const arch=(a,r)=>[351+r*sin(a),303-.727*r*cos(a)]
         copper([arch(a,118),arch(a,180),arch(a+.273,180),arch(a+.273,118)],j<4?6:4)
         copper([arch(a+.041,129),arch(a+.072,164),arch(a+.205,164),arch(a+.236,129)],0,1)
       }
       copper([[216,283],[273,232],[378,236],[455,284],[453,375],[424,438],[352,516],[296,507],[246,453],[216,383]],4,4)
       copper([[298,265],[373,237],[449,283],[450,388],[400,479],[352,511],[301,458],[311,369]],2)
       copper([[226,285],[291,309],[281,358],[217,344]],5)
       copper([[209,346],[267,358],[230,393],[222,376]],6)
       copper([[250,394],[283,374],[294,435],[255,443]],5)
       copper([[317,379],[385,352],[416,385],[365,421],[325,409]],4)
       copper([[312,286],[340,271],[438,307],[399,333],[322,321]],5)
       copper([[274,341],[282,387],[268,405],[301,416],[331,401],[308,341]],3,2)
       copper([[279,339],[255,392],[276,405],[303,399]],7)
       copper([[258,401],[287,399],[292,408],[267,408]],0)
       copper([[222,322],[260,310],[287,331],[277,339],[256,329],[227,331]],1,2)
       copper([[309,338],[339,320],[394,327],[356,341],[331,337]],0,3)
       copper([[231,342],[262,346],[246,351]],7)
       copper([[326,349],[371,342],[348,359]],6)
       copper([[337,345],[353,344],[346,353],[338,352]],0)
       copper([[268,439],[293,427],[302,431],[316,429],[337,443],[311,453],[281,449]],1)
       copper([[277,440],[302,441],[321,443],[303,448]],6)
       copper([[280,458],[331,458],[350,479],[310,498],[287,486]],5)
       copper([[448,284],[474,279],[488,319],[475,376],[446,384]],3,2)
       for(let i=0;i<1159;i++){
         let x=floor(rng()*38)*15.3,y=floor(rng()*51)*15.3
         if((x-338)**2/218**2+(y-374)**2/277**2<1){
           fill(x,y,14.12,14.61,rng()<.48?'#111a3022':'#e0f4fb20')
         }
       }
       c.restore()
     })
     for(let group of [0,1])phase(function shelving(){
       const x=576+224*group
       fill(x,0,224,256,group?'#b6c5c7':'#34445c')
       const tints=group?['#70b4e2','#fff0e1','#7bbe80','#164285','#ffa133','#c55a76']:
          ['#334068','#e6dead','#37709e','#296c90','#82504a','#f4ddbd']
       for(let row=0;row<5;row++){
         const y=row*50.4
         const n=group?11:4
         for(let j=0;j<n;j++){
           const w=216/n,u=x+4+j*w
           let c=tints[floor(rng()*6)]
           if(group){
             const h=23+rng()*15
             fill(u+1,y+43-h,w-1,h,c)
             fill(u+3,y+49-h,w-7,h*.439,white)
             fill(u+4,y+53-h,w-10,2,ink)
             fill(u+3,y+39,w-6,1.3,navy)
             if(j%3===1)fill(u+6,y+39-h,w-12,5,navy)
           }else for(let i=0;i<4;i++){
             fill(u+1,y+3+i*10,w-2,9,c)
             fill(u+4,y+4+i*10,w-14,2,'#fffffe44')
             if(i===1)fill(u+w*.63,y+14,9,6,'#e7c9a2')
           }
         }
         fill(x+2,y+44,221,5,white)
         fill(x+2,y+49,221,1.5,'#282229')
       }
     })
     phase(function cafe(){
       fill(576,256,224,256,'#1b342a')
       text('COFFEE',681,282,151,23,white,'Georgia')
       for(let [i,n]of ['Brewed coffee','Cold brew','Espresso','Caffè latte','Cappuccino','Mocha','Matcha','Hot chocolate'].entries()){
         text(n,657,311+i*24,109,14,white)
         text((3.25+i*.21).toFixed(2),754,311+i*24,37,13,'#e2b37e')
         line(598,324+i*24,774,324+i*24,.8,'#71847c')
       }
     })
     phase(function timetable(){
       fill(800,256,224,256,'#071829')
       text('CITY   HALL',909,288,172,25,'#f8b045')
       for(let j=0;j<5;j++){
         fill(810,323+j*34,204,1.7,'#c89057')
         text(['Lexington Ave','Park Avenue','Grand Central','Union Square','Brooklyn Bridge'][j],
           887,343+j*34,103,13,white)
         text((2+j*2)+' min',980,343+j*34,41,14,'#e2d5ab')
       }
       fill(576,512,448,256,'#000000')
       text('by Walgreens',798,543,420,49,white,'Georgia','italic bold')
       text('RiseNY',799,607,411,53,white)
       text('CITY  HALL',794,667,411,53,white,'Georgia')
       text('DOWNTOWN   •   1904',797,729,421,39,white)
       raster(c)
     })
   })
   tex.name='Bow Tie Building • 45th Street and shelf patterns'
   tex.anisotropy=4
   return tex
 }
 // West 45th, from the entrance of RiseNY toward Sixth Avenue.
 const westEdges=[24.233,38.478,53.664,64.329,77.073]
 const streetDepth=13.411,rideX=32.227,rideScreen=26.674
 const rideRows=[]
 const supportRows=[]
 for(let j=0;j<3;j++){
   const z=[20.623,23.619,25.788][j]
   const row=[]
   for(let i=-3;i<=3;i++){
     if(j!==1&&!i)continue
     const x=rideX+i*1.118+(j===0?Math.sign(i)*.559:0)
     const own=j===1&&!i,full=!own&&(j===0&&abs(i)===2||j===1&&i===-2||j===2&&abs(i)===3)
     row.push([x,z,own])
     if(full)customer(x,z,ground,0,.502,'spectator')
     shopShade.push([x,z,.673,.836,0,.406])
   }
   rideRows.push(row)
 }
 for(let [x,z,a]of [[28.576,8.924,PI],[30.548,8.914,PI],[51.892,9.489,-H],
   [58.435,9.987,PI],[61.142,9.834,PI],[74.913,6.713,-H],[74.917,10.027,-H]])
   customer(x,z,ground,a,0,'desk')
 for(let i=0;i<3;i++){
   const x=42.141+3.059*i
   for(let z of [4.151,9.079]){
     supportRows.push([x,z,.98,3.426])
     shopShade.push([x,z,.903,2.349,0,.319])
   }
 }
 for(let i=0;i<3;i++){
   const z=4.723+2.734*i
   for(let s of S)if(i!==1||s<0)customer(66.646,z+s*.708,ground,s>0?PI:0,.469)
   shopShade.push([66.646,z,1.21,1.426,0,.338])
 }
 function venueBlock(x,z,y){
   if(x<26.284||x>38.157||z>27.142)return true
   if(z<17.257){
     if(x<28.678||x>35.74)return true
     if(abs(x-rideX)>(z<14.238?1.416:z>14.289&&z<17.165?2.258:2.651))return true
   }
   if(z>17.257&&z<18.718&&abs(x-rideX)>1.238)return true
   for(let row of rideRows){
     if(abs(z-row[0][1]+.393)<.514&&abs(abs(x-rideX)-4.694)<.485)return true
     if(abs(z-row[0][1])>.722)continue
     for(let [u]of row)if(abs(x-u)<.669)return true
   }
   return false
 }
 function west45Block(x,z,y){
   if(z>=13.081)return venueBlock(x,z,y)
   if(x<westEdges[0]+.364||x>westEdges[4]-.326)return true
   let q=x<westEdges[1]?0:x<westEdges[2]?1:x<westEdges[3]?2:3
   if(z<1.632)return abs(x-door45[q+1])>(q===0?1.117:q===2?.968:1.012)
   if(x<westEdges[q]+.343||x>westEdges[q+1]-.343)return true
   if(q===0){
     if(z>10.612)return abs(x-rideX)>1.519
     if(z>7.436&&x<(z<9.808?32.72:30.741))return true
     if(z>2.513&&z<6.082&&x<27.544)return true
     if(z>3.176&&z<8.668&&x>37.518)return true
     return false
   }
   if(z>12.764)return true
   if(q===1){
     if(x<39.422||x>52.911)return true
     if(x>50.188&&z>6.273)return true
     for(let [u,v,w,d]of supportRows)if(footprint(x,z,u,v,w*.5+.214,d*.5+.19))return true
   }else if(q===2){
     if(x<54.631||x>63.517||z>8.072)return true
     if(footprint(x,z,61.816,3.631,.857,1.237))return true
   }else{
     if(x>72.972&&z>3.416)return true
     if(x<65.61||z>12.21)return true
     if(x<67.581&&z>3.375&&z<11.532)return true
   }
   return false
 }
 parcel.routes.push(
   [[[35.661,.109],[35.672,5.117],[34.912,6.684],[29.922,6.623]],11.322,.881,.079,ground],
   [[[40.553,.129],[40.537,11.724],[43.656,11.672],[43.587,1.871]],13.369,.887,.086,ground],
   [[[56.442,.094],[56.416,6.711],[60.714,6.691],[62.371,7.034]],13.628,.761,.099,ground],
   [[[70.818,.137],[70.822,4.528],[71.621,6.291],[71.715,11.171]],8.813,.888,.141,ground]
 )
 function landmarkTorch(t){
   const {k,B,R,O,G,P,join,band,hoop,pipe,profile,near}=t
   const aqua=0x72aba8,patina=0x497775,foam=0x95c8bd
   const n=near?24:12
   const disk=(y,r,h,c)=>R(0,y,0,0,y+h,0,r,c,1,n)
   const section=(a,b,h,y,c)=>join(arc(0,h,0,a,0,TAU,n),arc(0,y,0,b,0,TAU,n),c,1)
   function body(){
     disk(0,.691,.249,patina)
     section(.621,.403,.217,1.017,aqua)
     disk(.413,.689,.194,foam)
     disk(.671,.473,3.932,aqua)
     disk(3.924,.609,.179,patina)
     section(.462,.742,4.093,4.604,foam)
     disk(4.572,.763,.224,patina)
     // Broad bowl and the open viewing gallery below the flame.
     section(.689,1.493,4.778,5.284,aqua)
     disk(5.221,1.527,.159,foam)
     disk(5.367,1.42,.159,0x477371)
     disk(5.486,1.351,.146,patina)
     section(1.281,.641,5.528,6.291,foam)
     disk(6.264,.718,.213,aqua)
     for(let i=0;i<n;i++){
       const a=i*TAU/n,s=sin(a),c=cos(a)
       R(s*.777,4.746,c*.777,s*1.47,5.229,c*1.47,.046,patina,1,5)
       R(s*1.416,5.471,c*1.416,s*1.418,6.181,c*1.418,.029,foam,1,5)
       if(near){
         R(s*.434,.668,c*.434,s*.443,3.871,c*.443,.059,foam,1,4)
         const b=a+TAU/n
         R(s*1.416,5.521,c*1.416,sin(b)*1.416,5.967,cos(b)*1.416,.019,foam,1,4)
       }
     }
     hoop(0,6.138,0,1.412,.046,foam,1,n)
     if(near)hoop(0,5.697,0,1.412,.023,patina,1,n)
     // Curved forearm, palm and individual knuckles around the stem.
     O(.756,1.079,-.186,.488,1.676,.417,aqua,1,0,-.121,.186,9)
     O(.542,2.624,-.111,.587,.919,.462,foam,1,0,-.221,.371,9)
     for(let i=0;i<4;i++){
       const y=2.137+i*.232
       R(.765,y-.188,.172,.107,y+.212,.531,.164,foam,1,7)
       O(.096,y+.212,.491,.209,.163,.179,aqua,1,0,0,-.123,6)
     }
     R(.876,2.121,.327,.179,3.28,.404,.199,foam,1,7)
     O(.172,3.281,.403,.204,.214,.168,foam,1)
   }
   function fire(){
     for(let j=-2;j<=2;j++){
       const r=.696-.074*abs(j),h=6.399,width=j===0?1.776:1.212
       const rings=[]
       for(let i=0;i<6;i++){
         const u=i/5,q=sin(PI*(.173+.817*u))**.71
         const x=.192*j+u*u*.594+.236*sin(3*u+j)
         rings.push(arc(x,h+width*u,.139*j,r*q,0,TAU,9))
       }
       for(let i=1;i<6;i++)join(rings[i-1],rings[i],j%2===0?amber:0xff9f18,30)
     }
   }
   G(36.146,4.503,-.913,PI,()=>k.phases(body,fire))
 }
 function theatreFront(t){
   const {k,B,R,P,G,O,join,image,edge,plate,trim,pipe,near}=t
   const hi=westEdges[1],lo=westEdges[0],mural=27.359,mid=(mural+hi)*.5,width=hi-mural
   function doors(){
     // Facing south from the Lyceum the entrance is on the left.
     const start=33.606,widthAtDoor=hi-start,center=(start+hi)*.5
     G(center,0,0,PI,()=>{
       storefront(t,widthAtDoor,[[center-door45[1],2.861]],3.778,silver,.047,2.833)
       B(0,3.421,.177,widthAtDoor+.028,.601,.228,0x23417f,7)
       image('tickets',-.417,3.416,.309,2.485,.347,0,12)
       B(-widthAtDoor*.5+.187,1.732,.028,.226,3.628,.241,silver,1)
       image('rise',1.784,1.781,.177,.828,1.479,0,11)
     })
     B(30.441,1.949,.049,6.29,4.051,.288,navy,7)
     image('units',30.447,1.931,-.117,6.242,3.951,PI,36)
     B(mid,9.63,.083,width,11.49,.437,ink,7)
     image('units',mid,9.617,-.168,width-.038,11.516,PI,36)
     // Brushed metallic eyebrow with a continuous tapered return.
     const x=mid,z=-1.476,w=width+.147
     B(x,4.219,z*.5,w,.659,-z*1.766,0xd3d5d2,1)
     B(x,3.908,z*.5,w-.124,.087,-z*1.714,0x564733,1)
     B(x,4.52,-2.049,w,.071,.086,white,1)
     B(x,3.948,-2.061,w,.048,.048,glow,2)
     for(let i=0;i<15;i++){
       const u=x+(i-7)*.738
       R(u,3.848,-1.633,u,3.913,-1.633,.062,glow,2,6)
       if(near)R(u,3.834,-.691,u,3.899,-.691,.054,glow,2,6)
     }
     B(29.335,4.861,-1.421,3.211,.791,.213,0xe34414,8)
     image('units',29.341,4.87,-1.562,3.036,.669,PI,42)
   }
   function eastBlade(){
     B(25.726,7.563,.226,3.16,15.199,.533,0x97513b,17)
     for(let y of [5.268,9.487,13.811]){
       B(25.738,y,-.057,2.163,1.552,.099,smoke,7)
       P(25.733,y,-.121,2.016,1.417,glass,18,PI)
       B(25.738,y,-.137,.073,1.473,.062,smoke,7)
       B(25.734,y-.809,-.176,2.286,.139,.29,grey,3)
     }
     B(25.818,5.916,-.558,3.058,2.001,1.231,ink,7)
     B(25.861,5.931,-1.192,2.968,1.151,.089,0xee4811,30)
     image('units',25.869,5.932,-1.253,2.697,.682,PI,42)
     B(25.765,2.866,-.377,2.597,.169,.973,steel,1)
     B(25.787,1.241,-.091,1.877,2.798,.19,smoke,7)
     P(25.776,1.392,-.205,1.676,2.259,glass,18,PI)
     B(25.768,1.282,-.245,.079,2.627,.114,steel,1)
     B(25.769,.118,-.212,1.876,.242,.196,steel,1)
     if(near)for(let s of S)R(25.75+.121*s,.952,-.317,25.75+.121*s,1.427,-.317,.023,chrome,1,5)
   }
   k.phases(doors,eastBlade,function torch(){landmarkTorch(t)})
 }
 function serviceWing(t){
   const {k,B,G,P,R,image,trim,near}=t
   const w=66.323-gapEnd
   G(gapEnd+.5*w,0,60.859,0,()=>{
     B(0,7.528,-.208,w,15.348,.471,0x884a39,17)
     B(0,3.714,.034,w,7.991,.418,0x605c58,21)
     for(let i=0;i<3;i++){
       const x=(i-1)*6.187
       B(x,2.417,.261,5.459,5.129,.346,ink,7)
       B(x,2.159,.492,4.993,4.791,.133,0x7e7b72,1)
       B(x,4.813,.426,5.747,.409,.591,steel,1)
       B(x,5.378,.433,3.023,.537,.128,black,7)
       image('service',x,5.391,.523,2.581,.291,0,12)
       if(near)for(let j=0;j<21;j++)B(x,.273+j*.197,.592,4.986,.021,.072,ink,7)
       for(let s of S){
         const u=x+s*2.691
         B(u,2.316,.469,.198,4.821,.353,ink,7)
         B(u,5.081,.438,.246,.49,.211,s<0?red:glow,2)
       }
     }
     for(let j=-3;j<=3;j++){
       const x=2.649*j
       B(x,10.188,.092,2.332,3.079,.147,ink,7)
       P(x,10.199,.181,2.108,2.934,glass,18)
       B(x,10.188,.231,.078,2.991,.087,smoke,7)
       B(x,10.188,.222,2.192,.061,.101,smoke,7)
       B(x,8.522,.214,2.489,.237,.342,grey,3)
     }
     B(0,13.174,.269,w,.217,.463,grey,3)
     B(0,13.428,.161,w,.293,.433,steel,1)
     for(let s of S)R((w*.5-.257)*s,0,.344,(w*.5-.257)*s,13.349,.344,.119,grey,1,6)
   })
 }
 function northShops(t){
   const {k,B,G,P,R,O,trim,pipe,image,join,near}=t
   const frame=(i,fn)=>{
     const x=westEdges[i],w=westEdges[i+1]-x,c=x+w*.5
     G(c,0,0,PI,()=>fn(w,c-door45[i+1]))
   }
   function pharmacy(w,x){
     storefront(t,w,[[x,2.738]],3.69,ivory,.047,2.814)
     B(0,9.496,-.144,w,11.664,.335,0x8d4a3a,17)
     B(0,5.529,.07,w-.541,3.548,.346,0x888a8d,3)
     trim(0,5.512,.278,w-.388,3.716,white,3,.314,.471)
     B(0,3.679,.149,w-.321,.256,.543,grey,1)
     for(let i=-2;i<=2;i++)B(0,5.561+.583*i,.259,w-.817,.032,.041,0x5f676b,7)
     B(-.427,5.982,.378,8.739,1.331,.218,0x707579,3)
     image('wal',-.486,6.041,.513,8.464,1.261,0,12)
     image('units',.213,4.874,.391,5.738,.882,0,41)
     for(let u of [-w*.5+.313,w*.5-.398,x-1.579]){
       B(u,1.747,.129,.414,3.751,.384,ivory,3)
       if(near)for(let j=-2;j<=2;j++)B(u+.068*j,1.748,.331,.011,3.697,.06,grey,1)
     }
     B(-w*.5+1.064,1.774,.084,1.344,3.768,.241,ivory,3)
     B(-w*.5+1.059,3.201,.259,.939,.819,.091,red,8)
     image('wal',-w*.5+1.059,3.212,.331,.889,.281,0,12)
     B(-w*.5+1.071,.223,.217,1.298,.224,.211,blue,7)
     if(near)for(let j=-3;j<=3;j++){
       const u=j*1.894
       B(u,3.782,.512,.724,.115,.236,steel,1)
       R(u,3.693,.562,u,3.761,.561,.088,glow,2,6)
     }
   }
   function bakery(w,x){
     storefront(t,w,[[x,2.512]],3.576,white,.047,2.386)
     B(0,9.451,-.049,w-.083,11.827,.413,0xedece5,3)
     B(0,9.411,.261,w-.313,11.653,.293,0xe6e6df,0)
     B(0,3.687,.201,w-.019,.149,.913,ivory,3)
     B(0,3.592,.604,w-.191,.084,.097,white,1)
     for(let s of S)B((w*.5-.171)*s,1.757,.251,.396,3.785,.529,white,3)
     B(-w*.5+1.654,1.807,.09,3.372,3.534,.422,0xccc9bf,3)
     B(-w*.5+1.675,1.362,.349,1.239,2.928,.186,ivory,3)
     trim(-w*.5+1.669,1.377,.458,1.271,2.934,steel,1,.051,.062)
     B(x,2.872,.087,2.952,.683,.187,0x6c6660,7)
     image('donut',x,2.836,.201,2.677,.396,0,13)
     // The monochrome question mark casts a long, offset metal return.
     const line=(u,v,z)=>[.538+.391*u,9.688+.391*v,z]
     const hook=[[-1.531,1.033],[-1.299,1.721],[-.764,2.114],[.053,2.245],[.853,2.083],
       [1.318,1.651],[1.393,.981],[1.113,.432],[.372,-.188],[.113,-.832]]
     for(let [z,r,v]of [[.449,.198,0x828586],[.616,.193,white]]){
       const coords=hook.map(([x,y])=>line(x,y,z))
       pipe(coords,r,v,3,7)
       for(let [x,y]of hook)O(...line(x,y,z),r,r,r,v,3,0,0,0,6)
       O(...line(.146,-2.038,z),.206,.209,.184,v,3)
     }
   }
   function roaster(w,x){
     storefront(t,w,[[x,2.782]],3.691,ink,.047,2.833)
     B(0,9.464,-.019,w,11.847,.381,brick,17)
     B(0,4.401,.218,w-.199,1.368,.516,0x19231d,7)
     image('star',-.431,4.403,.506,8.857,.772,0,12)
     B(0,5.177,.263,w-.148,.254,.824,steel,1)
     for(let i=-2;i<=2;i++){
       const x=i*2.467
       B(x,7.287,.158,2.119,3.541,.239,smoke,7)
       P(x,7.291,.298,1.969,3.439,glass,18)
       for(let j=-1;j<=1;j++)B(x+j*.497,7.334,.341,.046,3.403,.083,ink,7)
       B(x,7.509,.341,2.024,.061,.076,ink,7)
       B(x,9.098,.228,2.327,.14,.519,grey,3)
       if(near){
         B(x,3.653,.377,.164,.318,.496,ink,7)
         R(x,3.482,.568,x,3.501,.568,.063,light,2,5)
       }
     }
     const u=w*.5-.648
     B(u,5.043,.896,.133,.133,1.519,ink,7)
     R(u-.149,5.915,1.592,u+.143,5.915,1.592,.94,smoke,7,22)
     for(let s of S)G(u+.158*s,5.915,1.592,H*s,()=>{
       R(0,0,0,0,0,.061,.891,white,2,22)
       R(0,0,.061,0,0,.088,.786,green,8,22)
       for(let d of S){
         O(.101*d,0,.107,.129,.391,.039,white,2,0,0,-.421,9)
         R(-.373*d,-.241,.114,-.479*d,.214,.106,.028,white,2,5)
       }
     })
   }
   k.phases(function drug(){frame(1,pharmacy)},function donut(){frame(2,bakery)},
     function cafe(){frame(3,roaster)})
 }
 function sideSpaces(t){
   const {k,B,R,G,P,plate,sheet,trim,image,near}=t
   function room(i){
     const x=westEdges[i],X=westEdges[i+1],w=X-x,u=(x+X)*.5
     const color=[0x272842,0xc1c5c6,0xb6afa4,0x7c5841][i],ceiling=i===2?4.071:4.524
     const wall=i===0?navy:i===3?0x6d533f:white
     B(u,ground-.056,streetDepth*.5,w-.034,.112,streetDepth,color,i===3?35:4)
     B(u,ceiling+.073,streetDepth*.5,w-.039,.156,streetDepth,i<2?smoke:ivory,3)
     B(x+.038,ceiling*.5,streetDepth*.5,.124,ceiling,streetDepth+.033,wall,i===3?5:3)
     if(i!==0)B(u,ceiling*.5,streetDepth-.019,w,ceiling,.126,wall,i===3?25:3)
     if(i===3)B(X-.131,ceiling*.5,streetDepth*.5,.171,ceiling,streetDepth,wall,25)
     if(i===2)return
     for(let j=-2;j<=2;j++){
       const v=u+j*w*.181
       B(v,ceiling-.081,6.615,.091,.097,12.801,ink,7)
       if(i===1){
         B(v,ceiling-.153,6.819,.145,.068,12.344,white,2)
       }else if(near){
         for(let n=0;n<6;n++){
           const z=1.192+n*2.117
           R(v,ceiling-.138,z,v,ceiling-.359,z+.121,.078,ink,7,6)
           R(v,ceiling-.353,z+.122,v,ceiling-.399,z+.143,.063,glow,2,6)
         }
       }
     }
   }
   function drugstore(){
     const x=42.157
     B(50.831,.558,9.687,.942,1.035,5.93,smoke,7)
     B(50.948,1.107,9.708,1.246,.147,6.118,white,3)
     B(51.972,2.343,12.461,2.87,4.763,1.322,white,3)
     B(51.463,3.561,9.657,.174,.769,4.591,ivory,3)
     image('pharmacy',51.342,3.56,9.661,4.341,.51,-H,22)
     for(let [x,z,w,d]of supportRows){
       B(x,.981,z,w,1.866,d,ivory,3)
       B(x,.182,z,w+.071,.309,d+.053,smoke,7)
       B(x,1.957,z,w+.097,.127,d+.106,grey,1)
       for(let s of S){
         image('units',x+s*(w*.5+.026),1.129,z,d-.064,1.524,s*H,38)
         image('units',x,1.092,z+s*(.5*d+.019),w-.024,1.441,s>0?0:PI,38)
         B(x,2.11,z+s*(.5*d-.041),w,.251,.138,s>0?blue:red,7)
         image(s<0?'beauty':'wal',x,2.114,z+s*(d*.5+.047),w*.817,.136,s>0?0:PI,12)
         if(near)for(let j=0;j<=4;j++)B(x+s*w*.5,.368+j*.303,z,.114,.029,d+.027,silver,1)
       }
     }
     for(let s of S){
       const x=46.038+s*7.146
       B(x,1.475,7.019,.371,2.991,10.977,ivory,3)
       for(let j=0;j<5;j++){
         const z=2.711+2.149*j
         image('units',x-s*.211,1.551,z,2.112,2.418,-s*H,38)
         B(x-s*.207,2.911,z,.339,.223,2.109,navy,7)
         image(j%2?'pharmacy':'beauty',x-s*.401,2.914,z,1.479,.158,-s*H,12)
       }
     }
     B(45.343,3.439,13.141,12.416,1.161,.206,ivory,3)
     image('wal',45.427,3.439,12.981,6.327,.703,PI,22)
     for(let j=0;j<5;j++)image('units',40.494+2.334*j,1.489,13.214,2.297,2.616,PI,38)
   }
   k.phases(...[0,1,2,3].map(i=>function shell(){room(i)}),drugstore)
 }
 function donutShop(t){
   const {k,B,R,G,O,P,pipe,image,profile,band,near}=t
   const stone=0x837e77,linen=0xebe4da
   function counter(){
     // Island carved from a single irregular mass. Small projecting
     // blocks retain the broken edge under the polished granite top.
     B(58.396,.491,8.913,8.393,.907,1.329,stone,21)
     B(58.433,1.006,8.876,8.473,.132,1.422,0xa29e92,3)
     for(let i=0;i<26;i++){
       const x=54.473+i*.314
       B(x,.497+.038*sin(i),8.26,.387,.823+.121*sin(4.76*i),.127+.21*sin(i*1.33)**2,stone,21,.121*cos(i*2.21))
     }
     B(58.316,.134,8.172,8.241,.089,.139,glow,2)
     B(61.81,.436,3.631,1.147,.841,1.914,stone,21)
     B(61.814,.917,3.631,1.209,.156,1.946,white,3)
     B(61.811,1.242,3.541,.758,.492,.164,smoke,7,0,-.146)
     image('donut',61.816,1.259,3.431,.649,.117,PI,12)
     B(55.174,1.219,8.469,.621,.324,.209,ink,7)
     image('donut',55.176,1.224,8.342,.529,.101,PI,12)
     for(let i=0;i<3;i++){
       const x=55.55+3.181*i
       B(x,.987,12.694,3.108,1.879,.917,steel,1)
       B(x,1.253,12.21,2.891,.746,.123,ink,7)
       B(x,1.324,12.097,2.717,.518,.021,glass,9)
       B(x,2.074,12.618,3.013,.229,1.227,silver,1)
       B(x,3.34,12.679,2.842,.819,1.348,smoke,1)
       if(near)for(let j=0;j<8;j++)B(x+(j-3.5)*.329,3.338,11.981,.099,.628,.059,ink,7)
     }
   }
   function pastry(){
     const c=[0xb77837,0x714231,0xff9c86,0x9ba356,0xd6af71,0xd5c4a6]
     for(let i=0;i<6;i++){
       const x=56.196+1.019*i
       B(x,1.112,8.468,.958,.072,.503,linen,3)
       B(x,1.269,8.849,.933,.351,.292,linen,3)
       for(let j=0;j<5;j++){
         const u=x+(j-(j<3?1:3.5))*.283,z=j<3?8.441:8.879,y=j<3?1.203:1.483
         O(u,y,z,.123,.085,.116,c[0],5,0,0,0,8)
         O(u,y+.041,z,.113,.062,.109,c[i],6,0,0,0,8)
         if(j<3&&i%2===1)O(u,y+.093,z,.031,.016,.034,0x713b22,7,0,0,0,6)
         else if(i===2||i===4)O(u,y+.11,z,.041,.039,.026,red,8,0,0,.164,6)
       }
       B(x,1.157,8.122,.23,.119,.031,white,3,0,-.201)
       image('donut',x,1.16,8.093,.191,.044,PI,14)
     }
     for(let i=0;i<4;i++){
       const x=61.802+(i%2-.5)*.349,z=3.991+(i>>1)*.264
       B(x,1.04,z,.327,.117,.246,beech,3)
       for(let s of S)O(x+s*.073,1.114,z,.062,.056,.059,c[i],6,0,0,0,6)
     }
   }
   function room(){
     for(let i=0;i<9;i++){
       const x=54.251+i*1.193
       B(x,4.032,6.65,.084,.129,13.153,walnut,5)
       if(i===8)continue
       for(let j=0;j<6;j++){
         const z=1.228+j*2.157
         B(x+.596,4.046,z,1.128,.053,2.054,0xffd89b,30)
       }
     }
     for(let j=0;j<=6;j++)B(59.053,4.003,.14+j*2.16,10.517,.137,.091,walnut,5)
     for(let s of S){
       const x=58.973+s*4.929
       for(let j=0;j<4;j++){
         const y=.579+.663*j
         B(x,y,5.211,.58,.081,5.059,grey,1)
         B(x-s*.226,y-.049,5.211,.083,.029,4.995,light,2)
         if(near)for(let i=0;i<5;i++){
           const z=3.165+1.049*i
           B(x,y+.267,z,.193,.461,.414,j%2?0xefe1bf:white,6)
           B(x-s*.106,y+.309,z,.053,.387,.389,0xedddb8,6)
           image('donut',x-s*.148,y+.316,z,.347,.091,-s*H,14)
           for(let d of S)R(x,y+.449,z+d*.091,x,y+.533,z+d*.093,.008,ink,7,4)
           R(x,y+.529,z-.093,x,y+.529,z+.095,.008,ink,7,4)
         }
       }
     }
   }
   k.phases(counter,pastry,room)
 }
 function coffeeHouse(t){
   const {B,O,P,R,G,profile,trim,image,k,near}=t
   function bar(){
     B(73.738,.533,8.018,1.114,1.053,8.764,0x564438,25)
     B(73.759,1.121,8.068,1.282,.121,8.991,0xd6c8ac,3)
     B(73.116,.972,8.051,.097,.059,8.731,glow,2)
     B(73.161,.227,8.06,.067,.374,8.847,green,8)
     for(let i=0;i<3;i++){
       const z=4.868+2.64*i
       B(73.757,1.367,z,.581,.416,.691,ink,7)
       B(73.607,1.521,z,.103,.297,.437,steel,1,0,0,-.161)
       image('units',73.539,1.539,z,.381,.261,-H,39)
       B(76.419,2.801,z,.31,2.043,2.43,ink,7)
       image(i?'units':'coffee',76.241,2.794,z,2.313,1.881,-H,i?39:11)
       B(76.269,.57,z,1.142,1.117,2.629,walnut,5)
       B(76.211,1.193,z,1.182,.126,2.637,steel,1)
       for(let j=0;j<5;j++){
         const u=z+(j-2)*.478
         R(75.988,1.243,u,75.988,1.626,u,.186,steel,1,7)
         R(75.976,1.622,u,75.976,1.674,u,.191,black,7,7)
       }
       for(let j=0;j<3;j++){
         const v=z+.547+j*.121
         R(73.359,1.172,v,73.359,1.322,v,.057,ivory,3,8)
         R(73.359,1.27,v,73.359,1.331,v,.061,green,8,8)
         R(73.359,1.327,v,73.359,1.341,v,.063,black,7,8)
       }
     }
     B(70.621,2.114,13.103,12.172,4.336,.191,green,25)
     B(70.537,.481,12.742,11.938,.939,.821,oak,5)
     B(70.542,.912,12.606,11.902,.132,.88,walnut,5)
     image('star',70.674,2.66,12.941,7.837,.792,PI,12)
     image('coffee',64.583,2.483,6.716,2.633,2.594,H,11)
   }
   function seating(){
     for(let i=0;i<3;i++){
       const x=66.646,z=4.723+2.734*i
       R(x,.081,z,x,.161,z,.331,black,7,10)
       R(x,.14,z,x,.782,z,.049,ink,7,6)
       R(x,.751,z,x,.82,z,.541,beech,5,14)
       for(let s of S){
         const u=z+s*.708
         B(x,.471,u,.493,.119,.529,0x62432c,6)
         B(x,.748,u+.24*s,.483,.584,.079,0x74442e,6,0,.089*s)
         for(let h of S)for(let j of S)
           R(x+.186*h,.082,u+.194*j,x+.159*h,.43,u+.163*j,.021,black,7,4)
       }
       profile(x+.096,.819,z+.249,.074,.176,.074,white,3,8,4)
       R(x+.097,.989,z+.249,x+.097,1.017,z+.249,.079,black,7,7)
       B(x-.083,.862,z-.143,.317,.081,.234,ivory,3)
       O(x-.082,.942,z-.103,.118,.065,.089,0xab631e,5)
       R(x,2.679,z,x,4.557,z,.017,black,7,5)
       profile(x,2.423,z,.349,.307,.35,0x86694e,1,10,5)
       O(x,2.501,z,.129,.146,.124,light,2)
     }
   }
   k.phases(bar,seating)
 }
 // RiseNY • a short, open route links the lobby, skyline exhibit,
 // historic station and film room. The actual galleries are larger.
 function lobby(t){
   const {k,B,G,P,R,O,trim,image,pipe,band,hoop,join,near}=t
   const tile=0x235344,green=0x477757,red=0xec4017,tan=0xb88843
   function admission(){
     B(38.381,2.284,6.742,.115,4.497,13.543,navy,7)
     B(27.402,2.265,10.809,6.353,4.528,.213,0x0f204c,6)
     B(27.438,2.978,10.389,5.793,2.303,.878,navy,8)
     B(27.436,2.968,9.898,5.877,2.271,.218,red,30)
     image('units',27.437,3.059,9.778,5.166,1.071,PI,42)
     B(28.454,.541,7.984,7.737,1.059,.749,blue,7)
     B(28.475,1.099,7.957,7.881,.158,.911,ivory,3)
     B(28.479,.168,7.591,7.731,.127,.083,0x08254a,7)
     B(28.471,.961,7.572,7.753,.036,.064,0xffb658,2)
     for(let i=0;i<6;i++){
       const x=25.146+1.331*i
       B(x,.552,7.592,.041,.771,.076,chrome,1)
       if(i===1||i===4)image('tickets',x+.023,.606,7.523,1.101,.177,PI,12)
     }
     for(let x of [26.243,28.546,30.586]){
       B(x,1.244,8.021,.397,.212,.097,ink,7)
       B(x,1.409,8.137,.461,.296,.096,smoke,7,0,-.156)
       B(x+.393,1.213,7.74,.174,.136,.097,black,7,0,.324)
       image('rise',x-.497,1.389,7.821,.249,.347,PI,11)
       B(x-.497,1.378,7.855,.246,.394,.046,silver,1)
     }
     // A recessed slot and surround to the right of the ticket entrance.
     B(30.357,2.116,.331,5.965,4.173,.19,ink,7)
     image('units',30.447,2.117,.449,5.729,3.803,0,36)
     B(25.811,2.073,.494,3.216,4.295,.131,blue,7)
     image('units',25.822,2.337,.573,2.634,.463,0,42)
     B(25.819,1.111,.572,2.311,.079,.129,0x4b9eda,2)
     for(let j=0;j<3;j++){
       const z=4.124+1.757*j
       B(38.096,1.889,z,.476,2.887,1.726,ink,7)
       image(j===0?'poster':j===1?'rise':'units',37.832,1.977,z,1.482,2.352,-H,j===2?40:11)
       B(37.832,.521,z,.326,.183,1.751,tan,1)
       B(37.82,3.289,z,.414,.107,1.748,tan,1)
     }
   }
   // Miniature model gallery in the style of the white architecture
   // exhibit. Five distinct profiles, including stepped crowns.
   function models(){
     const pale=0xeaddc6,lit=0xffedbf,dusk=0xb29f89
     B(25.772,.358,4.316,2.939,.693,3.112,ink,7)
     B(25.774,.704,4.309,2.947,.088,3.156,smoke,7)
     B(27.219,.581,4.311,.081,.03,3.146,0xffad5a,2)
     B(24.436,2.069,4.495,.189,4.311,5.318,0x10152f,6)
     image('new',24.566,3.432,4.536,4.338,.521,H,12)
     for(let j=0;j<5;j++){
       const z=3.04+.627*j,x=26.482-.212*abs(2-j)
       B(x,.746,z,.818,.071,.583,pale,3)
       B(27.072,.777,z,.179,.023,.319,navy,7,0,0,-.211)
       B(27.084,.797,z,.097,.013,.173,white,1,0,0,-.211)
       const layer=(y,h,u,v=u,c=pale,f=3)=>B(x,y+.5*h,z,u,h,v,c,f)
       const crown=(y,h,a,b)=>join(arc(x,y,z,a,0,TAU,9),arc(x,y+h,z,b,0,TAU,9),lit,3)
       const pole=(y,h,r=.017)=>R(x,y,z,x,y+h,z,r,pale,3,5)
       layer(.772,.137,.454,.469);layer(.909,.431,.385,.394)
       if(j===0){
         layer(1.331,.217,.328);layer(1.551,.106,.302)
         crown(1.627,.366,.226,.003);pole(1.992,.097)
         R(x+.153,1.462,z,x+.207,1.462,z,.079,dusk,3,9)
         R(x+.203,1.462,z,x+.223,1.462,z,.061,lit,2,9)
       }else if(j===1){
         layer(1.329,.505,.286);layer(1.821,.235,.219)
         crown(2.055,.411,.168,.021)
         for(let s of S)for(let d of S){
           B(x+s*.144,1.904,z+d*.146,.05,.353,.059,lit,3)
           R(x+s*.147,2.081,z+d*.147,x+s*.147,2.163,z+d*.147,.013,pale,3,4)
         }
       }else if(j===2){
         layer(1.33,.889,.275,.286)
         for(let i=0;i<5;i++)layer(2.163+i*.072,.08,.269-.035*i)
         pole(2.532,.283,.053);pole(2.797,.267)
       }else if(j===3){
         layer(1.331,.713,.244)
         for(let i=0;i<6;i++)crown(2.031+i*.086,.101,.177-.021*i,.136-.021*i)
         pole(2.533,.281)
       }else{
         layer(.832,1.814,.276,.291,lit,3)
         pole(2.627,.433,.026)
         for(let s of S)for(let i=0;i<2;i++){
           const X=x+(i?1:-1)*.173
           R(X,.829,z+.179*s,x+(i?1:-1)*.07,2.633,z+.058*s,.014,dusk,3,4)
         }
       }
       if(j===2||j===3)for(let i=-2;i<=2;i++){
         B(x+.138,1.667,z+i*.051,.018,.631,.023,dusk,3)
       }
       for(let i=-2;i<=2;i++)B(x+.196,1.113,z+i*.071,.016,.339,.032,dusk,3)
     }
   }
   function wayOut(){
     // Offset portal, so the walk from tickets to the vaulted entrance
     // stays open around the desk.
     B(36.207,2.291,10.836,4.217,4.579,.207,navy,6)
     B(36.224,2.206,10.616,3.263,3.781,.264,ink,7)
     image('rise',36.205,2.216,10.455,3.093,3.533,PI,11)
     G(rideX,0,10.671,PI,()=>{
       B(0,3.956,-.104,4.192,1.188,.289,tile,34)
       B(0,3.956,.073,3.639,.738,.142,ink,7)
       image('units',0,3.946,.161,3.197,.439,0,44)
       B(0,3.461,.047,4.171,.117,.312,ivory,3)
       for(let s of S){
         B(s*1.836,2.193,-1.243,.246,4.421,2.671,tile,34)
         B(s*1.874,1.773,.075,.334,3.381,.318,tile,34)
         B(s*1.879,.249,.119,.391,.497,.383,0x0f2220,1)
         B(s*1.885,1.419,.111,.372,.117,.349,ivory,3)
         B(s*1.879,3.191,.088,.364,.232,.372,green,34)
         B(s*1.886,2.428,.311,.081,.342,.251,tan,1)
         O(s*1.883,2.481,.462,.141,.144,.141,0xffc784,2)
         B(s*1.691,1.415,-1.273,.056,.138,2.331,ivory,3)
       }
       B(0,3.551,-1.283,3.533,.327,2.557,0x283e36,34)
       for(let x of [-1.369,0,1.369])B(x,3.338,-1.242,.039,.05,2.438,glow,2)
     })
   }
   k.phases(admission,models,wayOut)
 }
 function cityHall(t){
   const {k,B,P,G,R,O,image,trim,pipe,join,near}=t
   const jade=0x224635,ceramic=0xf0dbc3,bronze=0x997444,tile=0xa85d3e
   const spring=1.654,f=rideX
   const vault=(z,r=3.294,n=32)=>Array.from({length:n+1},(_,i)=>{
     const a=PI*i/n-H
     return [f+r*sin(a),spring+r*cos(a),z]
   })
   function chamber(){
     B(f,ground-.112,23.387,12.287,.224,19.952,0x635453,4)
     B(f,3.584,13.501,3.666,.336,.876,0x213931,34)
     for(let s of S){
       B(f+1.824*s,1.699,13.508,.178,3.467,.909,jade,34)
       B(f+2.568*s,2.431,13.924,1.859,4.963,.175,tile,17)
       B(f+3.351*s,.816,15.662,.134,1.691,3.757,tile,17)
       B(f+3.282*s,.287,15.647,.082,.137,3.551,jade,34)
       B(f+3.281*s,spring,15.648,.077,.181,3.537,ceramic,34)
       B(f+3.271*s,1.518,15.644,.069,.072,3.523,bronze,1)
       B(f+2.478*s,2.367,17.471,2.041,4.902,.204,tile,17)
       B(f+2.528*s,.287,17.332,1.958,.119,.131,jade,34)
       B(f+2.422*s,spring,17.348,1.974,.162,.106,ceramic,34)
       B(f+2.424*s,1.514,17.363,1.957,.072,.097,bronze,1)
     }
     B(f,4.151,13.937,3.299,1.697,.181,tile,17)
     B(f,4.081,17.511,3.331,1.954,.22,tile,17)
     join(vault(13.958),vault(17.446),ceramic,45)
     for(let z of [14.013,15.71,17.381]){
       join(vault(z-.069,3.197),vault(z+.069,3.197),jade,46)
       for(let s of S){
         join(vault(z+s*.069,3.184),vault(z+s*.069,3.334),jade,46)
         B(f+3.227*s,.796,z,.083,1.812,.214,jade,34)
         B(f+3.186*s,.196,z,.188,.279,.269,ceramic,34)
         B(f+3.207*s,1.601,z,.217,.124,.222,ceramic,34)
       }
       join(vault(z-.021,3.181),vault(z+.021,3.181),amber,47)
     }
   }
   function mosaics(){
     for(let s of S){
       const x=f+2.447*s
       B(x,2.053,17.257,1.538,.553,.129,jade,34)
       trim(x,2.051,17.173,1.501,.51,bronze,1,.04,.041)
       image('units',x,2.049,17.161,1.321,.269,PI,43)
       R(x,2.572,17.337,x,2.572,17.009,.034,bronze,1)
       R(x,2.549,17.013,x,2.699,17.013,.111,jade,1)
       O(x,2.742,17.013,.156,.19,.156,0xffc881,2)
       // Arched recesses run down both sides of the small station.
       G(f+3.136*s,.021,15.668,-H*s,()=>{
         const arc=(r,z)=>Array.from({length:21},(_,i)=>{
           const a=PI*i/20-H
           return [r*sin(a),1.531+1.018*cos(a),z]
         })
         join(arc(1.354,.072),arc(1.354,-.374),jade,34)
         pipe(arc(1.397,.082),.084,jade,34,5)
         pipe(arc(1.47,.084),.032,bronze,1,5)
         B(0,1.337,.078,2.603,1.451,.092,tile,17)
         B(0,1.479,.129,2.638,.127,.058,ceramic,34)
         B(0,1.789,.127,1.813,.357,.048,jade,34)
         image('units',0,1.795,.162,1.649,.207,0,43)
         for(let x of [-1.36,1.36])B(x,.789,.086,.182,1.565,.131,jade,34)
         // Slatted station bench with swept iron supports.
         for(let j=0;j<4;j++){
           B(0,.477,.236+j*.111,2.356,.061,.099,0x774525,5)
           B(0,.625+j*.109,.213-.014*j,2.356,.095,.061,0x683e24,5,0,-.116)
         }
         for(let x of [-1.072,0,1.072]){
           B(x,.263,.453,.087,.42,.134,ink,7)
           B(x,.438,.431,.068,.061,.468,smoke,7)
           R(x,.349,.219,x,.961,.129,.038,smoke,7,5)
           pipe([[x,.429,.651],[x,.691,.592],[x,.704,.231]],.031,ink,7,5)
         }
       })
     }
     B(f,3.749,17.266,3.106,.782,.129,jade,34)
     trim(f,3.743,17.183,3.077,.718,bronze,1,.051,.044)
     image('units',f,3.761,17.173,2.746,.447,PI,43)
     B(f,3.61,14.124,2.774,.497,.147,jade,34)
     image('units',f,3.609,14.214,2.647,.369,0,44)
     // Fluted bronze pendant.
     R(f,4.331,15.677,f,4.887,15.677,.033,bronze,1)
     R(f,4.223,15.677,f,4.434,15.677,.207,bronze,1,12)
     O(f,4.113,15.677,.274,.222,.274,0xffdb95,2)
   }
   function boarding(){
     B(f,3.266,17.841,3.281,.257,.967,jade,34)
     for(let s of S){
       B(f+s*1.484,1.602,17.914,.118,3.234,1.197,jade,34)
       B(f+s*1.467,1.474,17.345,.131,3.093,.146,bronze,1)
       B(f+s*1.397,2.891,17.969,.04,.079,1.129,amber,2)
       B(f+s*1.418,.182,17.923,.063,.069,1.177,0x02a8f6,2)
       B(f+s*1.411,1.489,18.153,.05,2.872,.151,smoke,7)
     }
   }
   k.phases(chamber,mosaics,boarding)
 }
 function rideTheatre(t){
   const {k,B,G,P,R,O,image,trim,pipe,join,band,hoop,near}=t
   const f=rideX,z=rideScreen,arcEnd=1.392,wall=0x101322
   function volume(){
     B(f,6.121,33.137,12.349,12.301,.319,wall,6)
     B(f,12.129,25.726,12.323,.323,15.271,wall,6)
     B(f,7.579,18.332,3.352,9.009,.321,wall,6)
     B(f,3.358,18.544,1.178,.371,.173,0xaa291d,8)
     image('exit',f,3.358,18.646,.692,.268,0,12)
     B(f,3.201,18.211,3.018,.117,.687,black,7)
     for(let s of S){
       const x=f+s*6.107
       B(x,6.129,25.734,.203,12.349,15.196,wall,6)
       B(f+3.851*s,5.979,18.332,4.825,12.134,.321,wall,6)
       B(f+4.612*s,3.821,18.551,1.79,1.026,.189,0x272539,7)
       image('units',f+4.613*s,3.819,18.671,1.527,.393,0,42)
       for(let i=0;i<6;i++){
         const u=19.252+1.452*i
         B(x-.117*s,3.41,u,.168,6.981,1.384,0x111522,6)
         B(x-.208*s,.183,u,.058,.044,1.211,0x1791eb,2)
         if(i%2===0){
           B(x-.231*s,5.028,u,.123,.932,.668,black,7)
           B(x-.298*s,5.029,u,.072,.836,.586,smoke,19)
         }
       }
       B(x-.184*s,7.417,23.061,.214,.274,9.746,ink,7)
       B(x-.081*s,.167,23.42,.264,.273,10.185,ink,7)
     }
     band(f,.042,z,5.993,11.917,wall,6,42,-arcEnd-.067,arcEnd+.067)
     for(let y of [.121,10.902])hoop(f,y,z,5.879,.083,ink,7,32,-arcEnd,arcEnd)
     for(let s of S){
       const a=arcEnd*s,x=f+5.865*sin(a),u=z+5.865*cos(a)
       R(x,.037,u,x,11.237,u,.149,black,7)
       R(x-.066*s,.241,u-.157,x-.066*s,1.923,u-.157,.02,0x3392e4,2,5)
     }
   }
   function row(n){
     const row=rideRows[n],u=row[0][1]
     for(let s of S){
       B(f+s*4.688,3.914,u-.394,.286,7.774,.413,smoke,7)
       B(f+s*4.699,.181,u-.391,.627,.279,.626,black,7)
       B(f+s*4.699,1.587,u-.393,.322,.824,.473,black,6)
       B(f+s*4.692,1.421,u-.644,.08,.387,.044,0x2871ce,2)
       R(f+s*4.686,5.811,u-.359,f+s*4.686,7.734,u-1.976,.071,steel,1,5)
     }
     B(f,7.665,u-.467,9.741,.221,.332,ink,7)
     B(f,7.812,u-1.966,9.741,.171,.217,black,7)
     for(let [x,z,own]of row){
       const fabric=own?0xad3928:0x173864
       B(x,.302,z-.214,.494,.509,.397,ink,7)
       B(x,.871,z-.313,.842,.793,.181,black,6,0,-.104)
       B(x,.91,z-.229,.684,.773,.134,fabric,6,0,-.104)
       B(x,1.318,z-.346,.468,.232,.206,fabric,6,0,-.071)
       B(x,.433,z+.007,.806,.205,.662,black,6)
       B(x,.492,z+.037,.721,.119,.644,fabric,6,0,.058)
       B(x,.939,z-.436,.571,.299,.037,ink,7,0,-.108)
       B(x,1.149,z-.469,.311,.044,.03,own?amber:0x4e7abb,2)
       for(let s of S){
         const u=x+.418*s
         R(u,.189,z+.094,u,.733,z+.13,.067,ink,7,5)
         B(u,.728,z+.011,.137,.137,.553,black,6)
         R(u,.776,z-.19,u,1.308,z-.309,.037,steel,1,5)
         B(u,.711,z+.305,.091,.025,.049,own?amber:0x108bc7,2)
         R(u,.52,z-.314,u,.218,z-.531,.044,grey,1,5)
       }
     }
   }
   k.phases(volume,...[0,1,2].map(j=>function seats(){row(j)}),
     function screen(){flightScreen(t,arcEnd)})
 }
 // Original illustration in motion. The projection is a ray traversal
 // through a second, stylized grid, not a recording or a second renderer.
 // Only pixels on the curved surface evaluate the traversal. A hard cap
 // per ray and distance haze bound the work even on the horizon.
 function flightScreen(t,arcEnd){
   const {k,T,join}=t
   let m=k.shared.bowFly
   if(!m){
     m=k.shared.bowFly=new T.ShaderMaterial({
       side:T.DoubleSide,uniforms:{clock:k.time||{value:0}},
       vertexShader:`
         #include <common>
         #include <logdepthbuf_pars_vertex>
         varying vec2 st;
         void main(){
           st=uv;
           gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
           #include <logdepthbuf_vertex>
         }`,
       fragmentShader:`
         #include <common>
         #include <logdepthbuf_pars_fragment>
         uniform float clock;
         varying vec2 st;
         float h(vec2 p){
           vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
           q+=dot(q,q.yzx+19.19);
           return fract((q.x+q.y)*q.z);
         }
         float noise2(vec2 p){
           vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
           return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),
             mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);
         }
         float sq(float v){return v*v;}
         float bell(float v){return 1./(1.+v*v);}
         mat2 rotate(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
         // x is distance, y is the visible face axis. z seeds the
         // architectural materials and w is the cornice elevation.
         vec4 boxHit(vec4 hit,vec3 ro,vec3 inv,vec3 center,vec3 size,float seed){
           vec3 a=(center-ro)*inv,b=size*abs(inv);
           vec3 nearP=a-b,farP=a+b;
           float u=max(max(nearP.x,nearP.z),nearP.y);
           float v=min(min(farP.x,farP.z),farP.y);
           if(u>0.&&u<v&&u<hit.x){
             float j=u==nearP.y?2.:u==nearP.x?1.:3.;
             hit=vec4(u,j,seed,center.y+size.y);
           }
           return hit;
         }
         float island(float z){
           return min(6.88,(z+14.)*.421+.67)-max(0.,z-28.)*.214;
         }
         vec3 lightSky(vec3 ray,vec3 sun,float day,float warm){
           float y=max(0.,ray.y);
           vec3 haze=mix(vec3(.068,.112,.227),vec3(.699,.779,.911),day);
           haze+=warm*vec3(.551,.073,.011);
           vec3 high=mix(vec3(.006,.018,.064),vec3(.051,.263,.619),day);
           vec3 base=mix(haze,high,smoothstep(-.076,.841,y));
           float glow=max(0.,dot(sun,ray));
           base+=vec3(.637,.353,.122)*warm*pow(glow,16.);
           base+=vec3(2.4,1.41,.733)*day*pow(glow,112.);
           base+=vec3(3.47,2.86,1.86)*day*smoothstep(.99941,.99972,glow);
           return base;
         }
         void main(){
           #include <logdepthbuf_fragment>
           float phase=fract(clock/72.);
           float day=1.-smoothstep(.449,.814,phase);
           float warm=bell((phase-.581)*8.);
           float z=-18.+55.*phase;
           float x=-1.179+1.38*sin(z*.212);
           float altitude=3.916-1.027*cos((z-9.)*.269)+.91*cos(z*.417);
           altitude=max(2.832,altitude+1.44*smoothstep(11.,23.,z));
           vec3 ro=vec3(x,altitude,z);
           vec2 screen=vec2((.5-st.x)*2.412,(st.y-.511)*1.465);
           screen=rotate(.123*cos(z*.293))*screen;
           screen.y-=.048+.138*smoothstep(7.,23.,z);
           vec3 rd=normalize(vec3(sin(screen.x),screen.y,cos(screen.x)));
           rd.xz=rotate(.181*sin(z*.261)-.076)*rd.xz;
           vec3 sun=normalize(vec3(.343+.136*sin(6.28*phase),.027+.276*day,1.));
           vec3 sky=lightSky(rd,sun,day,warm);
           if(rd.y>.027){
             vec2 cloud=rd.xz/(rd.y+.126)+vec2(0.,.023*clock);
             float w=noise2(cloud*vec2(1.94,6.88))+.42*noise2(cloud*vec2(6.,17.));
             float clouds=smoothstep(.661,1.181,w)*smoothstep(.03,.26,rd.y);
             sky=mix(sky,vec3(.794,.767,.759),clouds*day*.638);
             vec2 star=rd.xy*553.;
             sky+=vec3(.92,.931,1.)*smoothstep(.997,1.,h(floor(star)))*(1.-day);
           }
           vec3 inv=(step(vec3(0.),rd)*2.-1.)/max(abs(rd),vec3(.00001));
           float ground=rd.y<-.0001?-ro.y*inv.y:90.;
           vec4 hit=vec4(min(ground,24.),ground<24.?4.:0.,0.,0.);
           // The harbor, a faceted downtown crown, then the stepped
           // rooftop and broadcast mast of the Empire State Building.
           if(z< -9.){
             hit=boxHit(hit,ro,inv,vec3(.5,1.828,-9.5),vec3(.362,1.828,.362),1.71);
             hit=boxHit(hit,ro,inv,vec3(.5,3.747,-9.5),vec3(.227,.113,.227),1.68);
             hit=boxHit(hit,ro,inv,vec3(.5,4.172,-9.5),vec3(.027,.484,.027),2.03);
           }
           if(z<9.&&z> -14.){
             hit=boxHit(hit,ro,inv,vec3(-1.5,.588,8.5),vec3(.434,.588,.423),1.28);
             hit=boxHit(hit,ro,inv,vec3(-1.5,1.92,8.5),vec3(.297,1.041,.336),1.25);
             hit=boxHit(hit,ro,inv,vec3(-1.5,3.024,8.5),vec3(.251,.128,.281),1.29);
             hit=boxHit(hit,ro,inv,vec3(-1.5,3.214,8.5),vec3(.187,.113,.207),1.28);
             hit=boxHit(hit,ro,inv,vec3(-1.5,3.338,8.5),vec3(.119,.073,.118),2.91);
             hit=boxHit(hit,ro,inv,vec3(-1.5,3.55,8.5),vec3(.061,.227,.063),2.92);
             hit=boxHit(hit,ro,inv,vec3(-1.5,3.951,8.5),vec3(.024,.341,.024),2.93);
           }
           if(z<17.&&z> -8.){
             hit=boxHit(hit,ro,inv,vec3(1.5,1.218,13.5),vec3(.263,1.218,.281),1.24);
             for(int i=0;i<5;i++){
               float v=float(i);
               hit=boxHit(hit,ro,inv,vec3(1.5,2.453+.122*v,13.5),
                 vec3(.246-.042*v,.086,.246-.042*v),2.84);
             }
             hit=boxHit(hit,ro,inv,vec3(1.5,3.093,13.5),vec3(.016,.226,.016),2.88);
             hit=boxHit(hit,ro,inv,vec3(1.5,1.813,16.5),vec3(.126,1.813,.126),1.41);
             hit=boxHit(hit,ro,inv,vec3(-2.5,1.98,17.5),vec3(.129,1.98,.156),1.67);
           }
           // Amanatides–Woo traversal. The waterfront, park and major
           // landmarks occupy known cells; no procedural tower may
           // appear on top of them.
           vec2 cell=floor(ro.xz),stepD=sign(rd.xz);
           vec2 delta=abs(inv.xz),next=(cell+step(vec2(0.),rd.xz)-ro.xz)*inv.xz;
           float t=0.;
           for(int i=0;i<24;i++){
             if(t>hit.x||ro.y+rd.y*t<0.)break;
             vec2 c=cell+.5;
             bool park=abs(c.x)<2.&&c.y>=19.&&c.y<30.;
             bool land=c.y> -14.&&abs(c.x)<island(c.y);
             bool shore=c.y> -12.&&abs(c.x)>max(6.81,island(c.y)+3.118);
             bool tower=(c.x==1.5&&(c.y==13.5||c.y==16.5))||
                      (c.x== -2.5&&c.y==17.5)||(c.x== -1.5&&c.y==8.5)||(c.x==.5&&c.y== -9.5);
             if((land||shore)&&!tower&&!park){
               float a=h(cell),b=h(cell.yx+3.547);
               float density=bell((c.y+8.)*.256)+bell((c.y-13.)*.213);
               float skyline=.179+.631*a+1.724*sq(b)*density;
               if(c.y>17.&&c.y<31.)skyline+=.716*h(cell-47.1);
               if(shore)skyline*=.461;
               vec2 w=vec2(.314+.087*b,.258+.151*a);
               hit=boxHit(hit,ro,inv,vec3(c.x,.5*skyline,c.y),vec3(w.x,.5*skyline,w.y),b);
             }
             bool side=next.x<next.y;
             t=side?next.x:next.y;
             if(side){next.x+=delta.x;cell.x+=stepD.x;}
             else{next.y+=delta.y;cell.y+=stepD.y;}
           }
           vec3 p=ro+rd*hit.x;
           vec3 col=sky;
           float fog=1.-exp(-.00231*hit.x*hit.x);
           float night=1.-day;
           vec3 lamp=vec3(1.718,.813,.243);
           if(hit.y==4.){
             bool shore=p.z> -12.&&abs(p.x)>max(6.81,island(p.z)+3.118);
             bool river=!shore&&(abs(p.x)>=island(p.z)||p.z< -14.);
             bool park=abs(p.x)<2.&&p.z>=19.&&p.z<30.;
             if(river){
               vec2 r=p.xz*vec2(9.17,63.11);
               float ripple=noise2(r+vec2(clock*.317,clock*2.326));
               vec3 v=reflect(rd,normalize(vec3(.137*(ripple-.5),1.,.317*(ripple-.5))));
               float sheen=pow(max(0.,dot(sun,v)),87.);
               col=vec3(.026,.149,.241)*(.583+.811*ripple)*(.112+.91*day);
               col+=lightSky(v,sun,day,warm)*.314+lamp*sheen*.517;
               float bridge=abs(p.z+.231*p.x+7.4);
               bridge=min(bridge,abs(p.z-.193*p.x-2.73));
               bridge=min(bridge,abs(p.z+.294*p.x-15.4));
               if(p.x>0.&&bridge<.122){
                 col=vec3(.083,.077,.074)*(.12+day);
                 col+=lamp*(.411+night)*step(.069,bridge)*step(.54,fract(p.x*4.3));
               }
             }else if(park){
               float g=noise2(p.xz*21.)*.49+noise2(p.xz*3.9)*.51;
               vec2 q=p.xz+vec2(g*.246-.117,g*.176-.073);
               float parkNorth=length((q-vec2(.124,25.36))*vec2(.88,1.135));
               float pond=length((q-vec2(-.741,21.819))*vec2(2.311,1.963));
               float path=abs(p.x-.793*sin(p.z*1.476));
               path=min(path,abs(p.x+1.201*cos(p.z*.513)));
               path=min(path,abs(abs(p.x+.311*cos(p.z*1.711))-1.476));
               path=min(path,abs(parkNorth-1.022));
               path=min(path,abs(pond-1.06)*.467);
               float field=length((q-vec2(-.761,28.491))*vec2(1.87,1.153));
               float lawn=length((q-vec2(.697,22.334))*vec2(1.617,1.381));
               float lawnArea=1.-smoothstep(.771,1.,min(lawn,field));
               col=mix(vec3(.022,.089,.026),vec3(.116,.237,.031),g);
               col*=.767+.634*noise2(p.xz*59.583);
               col=mix(col,vec3(.171,.298,.064),lawnArea*.78);
               if(path<.039)col=vec3(.596,.53,.394);
               if(parkNorth<.761+.264*g||pond<.693+.317*g)col=vec3(.043,.188,.267);
               col*=.094+1.144*day;
               col+=lamp*.521*night*step(path,.055)*step(.742,h(floor(p.xz*9.)));
             }else{
               vec2 road=abs(fract(p.xz+.5)-.5);
               float r=min(road.x,road.y);
               float lane=road.x<road.y?p.z:p.x;
               float way=abs(fract(2.*lane+.623*clock)-.5);
               col=vec3(.234,.226,.212)*(.104+.85*day);
               if(r<.083){
                 col=vec3(.088,.087,.089)*(.15+day);
                 col+=vec3(.39,.301,.19)*step(r,.013)*step(.32,way);
                 float line=bell((r-.061)*117.)*step(.27,way);
                 col+=lamp*(.625+night)*line;
                 col+=vec3(.487,.155,.019)*night*bell(r*16.);
               }
             }
           }else if(hit.y>0.){
             float a=hit.z;
             float id=fract(a);
             bool east=hit.y==1.;
             vec2 wall=vec2(east?p.z:p.x,p.y);
             vec2 window=wall*vec2(id>.529?31.:22.,23.);
             float shade=east?(rd.x>0.?.517:1.18):.743;
             vec3 material=mix(vec3(.611,.479,.328),vec3(.121,.273,.419),smoothstep(.38,.556,id));
             float m=1.-smoothstep(5.,18.,hit.x);
             vec2 edge=abs(fract(window)-.5);
             float pane=1.-smoothstep(.31,.454,max(edge.x,edge.y));
             float row=h(vec2(floor(window.y),a));
             float open=h(floor(window)+vec2(417.*a,29.*row));
             float lampOn=step(.881-.287*night,open)*step(.167,row);
             vec3 glass=mix(vec3(.016,.047,.094),vec3(.261,.477,.619),.211+.437*row+.23*open);
             float crown=step(hit.w-.086,p.y);
             col=mix(material,glass,(.416+.457*m)*pane);
             col*=shade*(day+.053)*(.672+.329*min(1.,p.y/1.5));
             col+=lamp*(.077+night)*lampOn*pane*(.327+.673*m);
             col+=night*vec3(.137,.271,.471)*crown;
             if(a>2.)col+=mix(vec3(.973,.791,.59),vec3(1.45,.116,.057),step(2.9,a))*(.51+night);
             if(hit.y==2.){
               vec2 uv=fract(p.xz)-.5;
               vec2 roof=abs(uv),c=floor(p.xz);
               vec2 size=vec2(.314+.087*a,.258+.151*h(c));
               vec2 parapet=abs(size-roof);
               float layer=step(min(parapet.x,parapet.y),.026);
               vec2 hvac=(uv+vec2(.068-.234*id,.052))*(1.+.874*h(c+8.041));
               if(h(c-.71)<.341)hvac=hvac.yx;
               vec2 box=abs(hvac);
               float enclosure=step(box.x,.152)*step(box.y,.094);
               float vents=step(length(vec2(abs(hvac.x)-.072,hvac.y)),.047);
               float shadeZone=step(abs(hvac.x+.036),.166)*step(abs(hvac.y+.034),.108);
               vec3 gravel=mix(vec3(.066,.087,.106),vec3(.318,.245,.199),h(c-.7));
               col=gravel*(.756+.453*h(floor(p.xz*23.)));
               col=mix(col,vec3(.441,.457,.464),.68*layer);
               col*=1.-.57*shadeZone;
               col=mix(col,vec3(.241,.263,.288)+.231*id,enclosure);
               col*=1.-.171*step(.378,fract(roof.x*7.42))*(1.-enclosure);
               float tank=length(uv-vec2(.18,-.188));
               if(id>.416&&tank<.067)col=vec3(.212,.178,.137)*(.627+tank*9.);
               if(id<.226&&box.x<.092&&box.y<.176)col=vec3(.196,.347,.367);
               col*=1.-.75*vents;
               col*=1.151*day+.048;
               col+=lamp*layer*.076*night;
             }
           }
           vec3 horizon=lightSky(vec3(rd.x,.014,rd.z),sun,day,warm);
           if(hit.y>0.)col=mix(col,min(sky,vec3(.719,.791,.824)),fog*.813);
           if(hit.y==0.&&rd.y<.054){
             float p=rd.x*62.;
             float back=.058*h(vec2(floor(p),17.441))-.071;
             float front=back-.061-.187*h(vec2(floor(p*.56),2.36));
             vec3 haze=mix(vec3(.024,.038,.068),vec3(.414,.497,.615),day);
             col=mix(col,mix(horizon,haze,.289),1.-smoothstep(back-.009,back+.006,rd.y));
             col=mix(col,haze,(1.-smoothstep(front-.012,front+.001,rd.y))*.433);
           }
           // A brief flare joins the last frame over the park to the
           // next pass over the harbor.
           float flare=bell((phase-.5)*65.-32.5)+bell(phase*65.);
           col=mix(col,vec3(1.17,1.13,1.04),flare);
           col*=1.241-.321*dot(st-.5,st-.5);
           gl_FragColor=vec4(max(col,vec3(.001)),1.);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
         }`
     })
     m.name='RiseNY • From the harbor to the park'
     m.userData.noShadow=true;m.userData.eastBroadway=6
   }
   const path=y=>arc(rideX,y,rideScreen,5.822,-arcEnd,arcEnd,43)
   join(path(.125),path(10.899),m)
 }
 // Rear walls stay within their fitted shelving. On the mezzanines a
 // second run of lit departments is visible over the balcony handrails.
 function shelfWalls(t,zone){
   const {k,B,G,image,trim}=t
   const gift=zone===2,gap=zone===4
   const lo=gift?northWall:gap?navyEdge:giftEdge
   const hi=gift?giftEdge:gap?60.859:navyEdge
   const side=gift?giftDepth:gap?gapEnd:navyEnd
   const decks=gift?[ground]:[ground,gap?gapFlight.y:navyFlight.y]
   const color=gift?red:gap?0x043284:navy
   function checkout(y,n){
     const span=hi-lo-.914
     G(side-.152,y,(hi+lo)*.5,-H,()=>{
       const center=gift?3.121:gap?-.186:-1.128
       const width=gift?6.347:gap?5.667:6.767
       const high=gift?3.606:gap?4.117:5.533
       B(center,high*.5,.063,width,high,.093,gift?0x182a51:oak,gift?7:25)
       B(center,2.668,.137,width-.291,1.109,.054,color,7)
       image(gift?'luggage':gap?'new':'navy',center,2.715,.191,width*.749,.537,0,12)
       B(center,2.063,.168,width-.245,.038,.073,glow,2)
       B(center,3.286,.182,width-.245,.038,.078,glow,2)
       if(!gift){
         B(center,1.623,.145,width-.398,.557,.061,ivory,3)
         image(n?'jeans':'welcome',center,1.619,.192,width*.426,.307,0,22)
       }
       for(let s of S){
         const a=s<0?-span*.5:center+width*.5+.163,b=s>0?span*.5:center-width*.5-.162
         if(b-a<.271)continue
         const count=ceil((b-a)/2.421),len=(b-a)/count
         for(let j=0;j<count;j++){
           const u=a+(j+.5)*len
           B(u,high*.5,.047,len-.051,high,.079,ink,7)
           const key=gift?(j%2?'poster':'units'):j%3===2?'denim':j%3===1?'city':'beach'
           image(key,u,high*.5,.102,len-.148,high-.268,0,key==='units'?36:10)
           B(u,high-.089,.148,len-.194,.032,.063,light,2)
         }
       }
     })
   }
   function endcap(y,n){
     if(gap&&!n)return
     const a=gap?19.894:gift?6.536:n?12.277:9.291,b=side-.717,size=b-a
     const count=gift?7:8,w=size/count
     G((a+b)*.5,y,hi-(gap?.224:.148),PI,()=>{
       for(let i=0;i<count;i++){
         const x=((i+.5)/count-.5)*size
         B(x,1.417,.044,w-.033,2.783,.083,gift?ink:beech,gift?7:25)
         B(x,.191,.128,w-.094,.251,.192,smoke,7)
         B(x,2.661,.146,w-.077,.342,.183,color,7)
         const key=gift?i%3===0?'gifts':i%3===1?'new':'luggage':i%4===0?'style':i%4===1?'kids':i%4===2?'men':'jeans'
         image(key,x,2.672,.26,w*.631,.191,0,12)
         B(x,2.456,.207,w-.112,.029,.077,glow,2)
         if(i%3===1){
           const key=gift?'poster':i>2?'beach':'city'
           image(key,x,1.398,.108,w-.113,2.087,0,10)
         }else{
           image('units',x,1.402,.115,w-.112,2.154,0,37)
           for(let i=0;i<5;i++)B(x,.403+i*.421,.142,w-.097,.027,.162,gift?steel:oak,gift?1:5)
         }
       }
       if(gap){
         B(0,3.582,.033,size,1.486,.172,navy,7)
         for(let i=-2;i<=2;i++){
           const u=i*size*.198
           B(u,3.604,.148,size*.191,1.217,.046,0x06325f,7)
           image(i%2?'jeans':'gap',u,3.603,.197,i%2?2.967:1.36,i%2?.674:1.142,0,i%2?12:10)
         }
         B(0,4.313,.169,size-.139,.077,.052,glow,2)
         return
       }
       if(gift)return
       for(let i=-2;i<=2;i++){
         const x=i*size*.198
         B(x,4.441,.084,size*.191,2.896,.068,ivory,3)
         image(i===0?'denim':i<0?'city':'beach',x,4.426,.155,size*.183,2.756,0,10)
       }
     })
   }
   function heads(y,n){
     const center=(lo+hi)*.5
     if(gift){
       for(let i=0;i<3;i++){
         G(13.461,y,center+5.869*(i-1),-H,()=>{
           B(0,2.912,0,2.977,.667,.081,navy,7)
           B(0,2.664,.051,2.911,.076,.038,red,8)
           for(let s of S){
             B(s*1.182,3.674,0,.021,1.074,.027,smoke,7)
             image(i===0?'luggage':i===1?'gifts':'new',0,2.937,.057*s,2.387,.272,s<0?PI:0,12)
           }
         })
       }
       return
     }
     const start=gap?(n?19.724:10.179):n?12.164:7.991
     const size=side-start-.381
     G(start+size*.5,y,lo+.239,0,()=>{
       const mid=gap?3.59:4.437,height=gap?.906:2.639
       B(0,mid,.038,size-.092,height,.097,gap?0x043384:0xd3cabd,gap?7:3)
       for(let j=-2;j<=2;j++){
         const x=size*.185*j
         const key=j===-2?'men':j===-1?'style':j===0?'jeans':j===1?'kids':'new'
         image(key,x,mid,.111,size*.14,gap?.384:.698,0,gap?12:22)
         if(j!==2)B(x+.092*size,mid,.086,.048,height*.701,.076,gap?white:navy,7)
       }
       B(0,mid-.5*height,.102,size-.22,.061,.091,light,2)
       if(!n||gap)return
       for(let i=-3;i<=3;i++){
         const u=i*size*.141
         B(u,6.519,.139,size*.129,.989,.092,navy,7)
         image(i===0?'navy':'phone',u,6.517,.206,size*.116,.316,0,12)
       }
     })
   }
   for(let [i,y]of decks.entries())k.phases(
     function registerWall(){checkout(y,i)},function shelf(){endcap(y,i)},
     function department(){heads(y,i)})
 }
 function venue(zone,lot,lod){
   const base=zone(0),m=lod?base:zone(1),{k}=base
   k.phases(function frame(){perimeter(base)},function signs(){spectaculars(base)},
      function glass(){glassHouse(base)},function restaurant(){diningShell(m)})
   for(let j=2;j<=4;j++){
     const store=lod?base:zone(j)
     k.phases(function layout(){stockFloor(store,j)})
     if(!lod)k.phases(function fixtures(){stockRoom(store,j)},function rear(){shelfWalls(store,j)})
   }
   k.phases(function gifts(){souvenirFront(base)},
     function navy(){oldNavy(base,lod?base:zone(3))},function gap(){gapFront(base,lod?base:zone(4))})
   k.phases(function north(){northShops(base)},function mural(){theatreFront(base)},
     function south(){serviceWing(base)})
   if(lod)return
   const street=zone(5)
   k.phases(function side(){sideSpaces(street)},function baking(){donutShop(street)},
     function coffee(){coffeeHouse(street)})
   const hall=zone(6)
   k.phases(function admission(){lobby(street)},function platform(){cityHall(hall)},function projection(){rideTheatre(hall)})
   k.phases(function stairs(){restaurantStairs(m)},function service(){ordering(m)},
      ...[0,1,2].map(n=>function dining(){restaurantSeats(m,n)}))
 }
 register(parcel,venue)
})()
