// Astor Library / The Public, Cooper Square and the Astor Place plazas.
// Survey tiers in centimetres, in the same frame as streamed city blocks.
;(()=>{
'use strict'
const tiers={
 1008774: [
   [0,8.7,[31731,-105307,31735,-106066,30569,-106073,30570,-106591,30292,-106595,30293,-106480,29739,-106480,29737,-106077,28716,-106083,28688,-100156,30023,-100150,30021,-99854,30798,-99849,30795,-99333,33387,-99322,33254,-100113,32344,-100121,32357,-102680,31919,-102682,31928,-104355,32342,-104352,32346,-105302,31932,-105305]],
   [8.7,25.8,[31928,-104355,31932,-105305,31731,-105307,31735,-106066,30569,-106073,30570,-106591,30292,-106595,30293,-106480,29739,-106480,29737,-106077,28716,-106083,28688,-100156,30023,-100150,31908,-100190,31898,-101554,32352,-101559,32357,-102680,31919,-102682]],
 ],
 1008775: [
   [0,25.4,[28730,-108532,28722,-106946,30989,-106938,30999,-108521,28784,-108531]],
   [25.4,27.9,[29801,-108107,29794,-107223,30499,-107218,30502,-107711,30594,-107710,30597,-108102]],
 ],
 1008788: [
   [0,32.51,[35370,-114398,34600,-114125,36460,-109594,38985,-109787,38647,-115620,37587,-115244,37476,-115557,35241,-114765]],
 ],
 1087152: [
   [0,9.5,[28782,-110136,29419,-110142,29414,-109726,29428,-109641,29466,-109564,29523,-109503,29595,-109458,29678,-109436,30517,-109444,30559,-109456,30638,-109503,30702,-109566,30759,-109688,30763,-109778,31085,-110038,32005,-110377,31937,-110641,32043,-110803,32036,-110957,31904,-111134,31833,-111331,32419,-111540,31908,-112984,28771,-111801]],
   [9.5,55.7,[29421,-110292,29418,-109685,29443,-109599,29523,-109503,29595,-109458,29678,-109436,30517,-109444,30601,-109475,30702,-109566,30759,-109688,30763,-109778,31085,-110038,32005,-110377,31937,-110641,32043,-110803,32036,-110957,31904,-111134,31833,-111331,31814,-111756,31790,-111867,31710,-112016,31588,-112133,31486,-112184,31322,-112220,31208,-112212,31050,-112154,30725,-111925,30417,-111778,30087,-111683,29634,-111633,29526,-111593,29430,-111534,29349,-111451,29290,-111355,29253,-111244,29242,-111132,29256,-111018,29368,-110663]],
   [55.7,63.4,[29421,-110292,29418,-109685,29443,-109599,29523,-109503,29595,-109458,29678,-109436,30517,-109444,30601,-109475,30702,-109566,30759,-109688,30763,-109778,31085,-110038,32005,-110377,31937,-110641,31409,-111983,29606,-111325,29597,-110293]],
   [63.4,71.3,[29606,-111325,29595,-110070,30002,-110066,29999,-109438,30517,-109444,30601,-109475,30673,-109533,30724,-109606,30759,-109688,30763,-109778,31085,-110038,32005,-110377,31937,-110641,31409,-111983]],
   [71.3,82.2,[30012,-111309,29999,-109438,30517,-109444,30601,-109475,30673,-109533,30745,-109648,30763,-109778,30726,-109870,30718,-109967,30737,-110062,30782,-110149,30885,-110248,31186,-110378,31305,-110469,31338,-110519,31390,-110624,31418,-110740,31406,-110917,31336,-111078,31260,-111168,31164,-111239,31057,-111287,31001,-111301]],
   [82.2,87.3,[30012,-111309,29999,-109438,30517,-109444,30601,-109475,30673,-109533,30745,-109648,30763,-109778,30726,-109870,30718,-109967,30737,-110062,30782,-110149,30885,-110248,31186,-110378,31305,-110469,31338,-110519,31390,-110624,31418,-110740,31406,-110917,31336,-111078,31260,-111168,31164,-111239,31057,-111287,31001,-111301]],
 ],
 1089443: [
   [0,21.1,[31152,-122809,33401,-117282,35127,-117384,38286,-120641,38146,-123186,35685,-123045]],
   [21.1,56.9,[35127,-117384,35685,-123045,31152,-122809,33401,-117282]],
   [56.9,60.9,[34298,-119474,32940,-122900,31152,-122809,33401,-117282,35127,-117384]],
   [60.9,62.5,[32761,-118855,34298,-119474,32940,-122900,31152,-122809]],
 ],
 1006642: [
   [0,29.6,[45195,-108259,42213,-108074,42549,-102623,45535,-102808,45323,-106220]],
   [29.6,37.3,[44958,-107612,42249,-107443,42549,-102623,45257,-102792]],
 ],
}
const {abs,min,max,cos,sin,hypot,atan2,PI:pi}=Math,H=pi*.5
const shapes={}
for(const [id,steps] of Object.entries(tiers))shapes[id]=steps.map(([lo,hi,a])=>({
 lo,hi,p:Array.from({length:a.length*.5},(_,i)=>[a[i*2]*.01,a[i*2+1]*.01])
}))
const feature=(id,i=0)=>shapes[id][i].p
function run(a,b){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,w=hypot(dx,dz),c=dx/w,s=-dz/w
 return {w,c,s,x:x+dx/2,z:z+dz/2,ry:atan2(s,c)}
}
function offset(f,u,v){return [f.x+f.c*u+f.s*v,f.z-f.s*u+f.c*v]}
function local(f,x,z){return [(x-f.x)*f.c-(z-f.z)*f.s,(x-f.x)*f.s+(z-f.z)*f.c]}
const face=(p,i)=>run(p[i],p[(i+1)%p.length])
const lib=feature(1008774),entry=face(lib,8),ox=330,oz=-1115
const street=12.78,platform=13.802,door='1008774',riser=.146,landing=2.09,stair=landing+6*.379
const room={id:door,manual:true,landmark:true,kind:'theatre',j:31,seed:1008774%65536,sign:0,
 title:'The Public Theater',label:'The Public Theater',name:'The Public Theater',street:'Lafayette Street',num:425,
 x:entry.x,z:entry.z,y:platform,w:18.92,base:street,ry:entry.ry,s:entry.s,c:entry.c,h:7.61,head:4.94,gap:0,depth:14.56,
 walls:[[-9.46,-11.7,-7.73,-3.06],[7.23,-11.7,9.46,-3.03],
   [-9.46,-14.56,-2.4,-12.73],[2.4,-14.56,9.46,-12.73],[-2.41,-14.56,2.41,-14.31],
   [-6.47,-10.97,-3.94,-8.96],[3.94,-10.97,6.47,-8.96]],
 staff:[{x:-8.353,z:-5.26,ry:H,y:0},{x:-8.353,z:-8.593,ry:H,y:0},{x:8.371,z:-7.12,ry:-H,y:0},
    {x:-6.883,z:-8.113,ry:-1.807,y:0,role:'order'},{x:6.093,z:-5.829,ry:1.277,y:0,role:'browse'},
    {x:3.624,z:-8.242,ry:2.471,y:0,role:'browse'}]}
for(let s of [-1,1])for(let z of [-3.42,-11.47])room.walls.push([s*6.78-.41,z-.41,s*6.78+.41,z+.41])
// The MTA point is on the western curb. Set the enclosure two metres
// into the island, on the long axis of the street rather than the curb normal.
const kiosk={x:296.25,z:-1178.61,ry:-.071,c:cos(-.071),s:sin(-.071)}
const walls=[]
function wall(poly){walls.push(poly.map(([x,z])=>[x-ox,z-oz]))}
wall([...lib.slice(0,9),offset(entry,-9.46,0),offset(entry,-9.46,-14.56),offset(entry,9.46,-14.56),offset(entry,9.46,0),...lib.slice(9)])
const stairFront=3.127,tread=.298,drop=.164,steps=19,subEnd=stairFront-steps*tread
let stairY=12.468
const stairAt=z=>stairY-min(steps,max(0,Math.ceil((stairFront-z)/tread)))*drop
// Survey turf polygon in Ground 1_-8 is actually the paved subway plaza.
// Retain the city's rolled corners, grate positions and bicycle stands.
const island=[[314.52,-1169.63],[313.9,-1167.82],[313.39,-1167.26],[311.87,-1166.38],[309.41,-1165.95],[297.28,-1165.21],[294.94,-1165.22],[292.88,-1165.56],[292.4,-1165.85],[292.16,-1166.54],[292.1,-1169.08],[293.14,-1190.42],[290.66,-1224.8],[291.07,-1226.46],[292.16,-1228.26],[293.49,-1229.41],[294.32,-1229.8],[296.17,-1229.71],[297.05,-1229.18],[297.72,-1228.48],[314.55,-1171.58]]
// Excise the same stair throat in both terrain sheets, with 28 mm
// overlap under the threshold. Keep the rest of Lafayette intact.
window.AstorOpening=world=>`{
  vec2 aDelta=(${world})-vec2(296.25,-1178.61);
  if(max(abs(aDelta.x),abs(aDelta.y))<4.24){
    vec2 shaft=mat2(.99748056,-.07094036,.07094036,.99748056)*aDelta;
    if(abs(shaft.x)<1.363&&shaft.y<3.178&&shaft.y>-4.037)discard;
  }
}`
for(let s of [-1,1])wall([[1.141,-4.17],[1.557,-4.17],[1.557,4.15],[1.141,4.15]].map(([x,z])=>offset(kiosk,x*s,z)))
wall([[-1.56,-4.18],[1.56,-4.18],[1.56,-3.69],[-1.56,-3.69]].map(([x,z])=>offset(kiosk,x,z)))
const cube=[301.89,-1149.14]
const bankRow=[[307.404,-1130.299],[301.79,-1128.182],[296.175,-1126.065],[290.561,-1123.948]]
for(let [x,z] of bankRow)wall(Array.from({length:8},(_,i)=>[x+.412*cos(i*pi/4),z+.412*sin(i*pi/4)]))
// The complete swept radius is 2.00 m. Keep every rotating corner
// clear of a stationary visitor, even while walking along a tangent.
wall(Array.from({length:24},(_,i)=>[cube[0]+2.096*cos(i*pi/12),cube[1]+2.096*sin(i*pi/12)]))
const mounts=new WeakMap(),bodies=new WeakMap()
function cubeRig(k){
   let d=mounts.get(k.shared||k)
   if(d)return d
   const coat=new k.T.MeshStandardMaterial({vertexColors:true,roughness:.547,metalness:.337})
   if(typeof document!=='undefined'){
      const r=k.rng(7146)
      coat.map=k.tex(128,128,c=>{
         c.fillStyle='#ebebeb';c.fillRect(0,0,128,128)
         for(let i=0;i<8051;i++){
            c.fillStyle=i%4?'#554f4b16':'#ffffff7f'
            c.fillRect(r()*128,r()*128,.4+r()*1.6,r()*1.82)
         }
      })
      coat.map.wrapS=coat.map.wrapT=k.T.RepeatWrapping
      coat.map.repeat.set(2.19,2.19)
   }
   coat.name='Astor Place · Alamo'
   k.inMotion?.(coat)
   d={k,coat,at:-20,angle:0,speed:0,base:0,impulse:0,turn:1,force:1,shadow:0}
   d.menu={label:'',trigger:()=>{
      const now=k.time.value
      if(now-d.at<.317)return
      coast(d,now)
      d.base=d.angle
      d.impulse=d.speed=min(1.92,max(-1.92,d.speed+d.turn*d.force))
      d.at=now
   }}
   mounts.set(k.shared||k,d)
   return d
}
// Integrate bearing drag plus a small constant rolling resistance.
// Analytic travel means the phase survives streaming and map pauses.
// A second push adds to (or brakes) the current angular momentum.
function coast(d,t){
   if(!d.impulse)return
   const drag=.142,loss=.081/drag,initial=abs(d.impulse),sign=Math.sign(d.impulse)
   const end=Math.log1p(initial/loss)/drag,elapsed=max(0,min(end,t-d.at)),v=Math.exp(-drag*elapsed)
   d.angle=d.base+sign*((initial+loss)*(1-v)/drag-loss*elapsed)
   d.speed=sign*max(0,(initial+loss)*v-loss)
   if(elapsed>=end){d.speed=0;d.impulse=0}
}
function shove(k,x,z,y){
   const dx=x-cube[0],dz=z-cube[1],dist=hypot(dx,dz)
   if(dist>3.674||dist<2||abs(y-k.height(x,z)-1.655)>.54)return null
   // Aim a little off center to select the direction of the shove.
   // Facing directly into the steel keeps the previous direction.
   const yaw=-k.camera.rotation.y,u=sin(yaw),v=-cos(yaw)
   if(dx*u+dz*v>-.696*dist)return null
   const d=cubeRig(k),arm=(dz*u-dx*v)/dist
   if(abs(arm)>.083)d.turn=Math.sign(arm)
   d.force=.947+.41*abs(arm)
   d.menu.label=d.turn>0?'Push the Cube right':'Push the Cube left'
   return d.menu
}
function turnCube(group,eye){
   const m=bodies.get(group)
   if(!m)return
   const {d}=m
   coast(d,d.k.time.value)
   const a=d.angle
   if(m.drawn===a)return
   const [x,z]=cube,c=cos(a),s=sin(a)
   // Only the steel shell and its ridges rotate. The bearing plate and
   // anchors belong to the plaza. The matrix pivots in world metres.
   if(!m.parts)m.parts=group.children.filter(o=>o.material===d.coat)
   for(let part of m.parts){
      part.matrix.makeRotationY(a).setPosition(x-c*x-s*z,0,z+s*x-c*z)
      part.matrixWorldNeedsUpdate=true
   }
   m.drawn=a
   if((abs(a-d.shadow)>.143||!d.speed&&d.shadow!==a)&&abs(x-eye.x)<50&&abs(z-eye.z)<50){
      d.k.shadowDirty=true;d.shadow=a
   }
}
window.AstorCube={cube,mounts,bodies,stop:shove}
const planters=[[289.31,-1138.08,-.272],[315.37,-1142.01,.247]]
for(let [x,z,a] of planters)wall([[-.811,-1.923],[.811,-1.923],[.811,1.923],[-.811,1.923]].map(([u,v])=>offset({x,z,c:cos(a),s:sin(a)},u,v)))
const orchard={x:306.81,z:-1182.42,c:cos(-.309),s:sin(-.309)}
wall(Array.from({length:22},(_,j)=>offset(orchard,1.942*cos(pi*j/11),2.317*sin(pi*j/11))))
// Keep a 3.6 m clear radius at the Alamo and a longitudinal walking
// aisle from Lafayette to the tree row. Kiosk coordinates are approximate.
const stance=(x,z,ry)=>({x,z,ry,c:cos(ry),s:sin(ry)})
const plate=stance(315.236,-1135.173,-2.791)
const foot=[[-2.437,1.179],[2.437,1.179],[2.437,-.981],[1.876,-1.483],[-1.394,-1.483],[-2.437,-.572]]
wall(foot.map(([x,z])=>offset(plate,x,z)))
const harvest=[
 // Center, orientation of the two seats, parasol, and occupation.
 [295.411,-1143.123,.224,1,2],[296.639,-1139.734,1.221,0,1],
 [294.127,-1136.648,-.179,1,0],[297.414,-1134.471,.71,0,2],
 [306.284,-1141.147,1.163,0,1],[309.938,-1140.146,.729,1,2],
 [306.313,-1136.498,-.41,1,0],[310.128,-1134.332,1.087,0,2],
 [314.896,-1146.179,.27,1,1]
].map(([x,z,a,sun,guests])=>({...stance(x,z,a),sun,guests}))
for(const t of harvest){
  wall([[-1.193,-.327],[1.239,-.331],[1.242,.442],[-1.223,.331]].map(([x,z])=>offset(t,x,z)))
}
const timber=stance(308.868,-1146.953,.184)
wall(Array.from({length:26},(_,i)=>offset(timber,1.993*cos(i*pi/13),2.372*sin(i*pi/13))))
function hosts(k,site){
 const at=(x,z,yaw,role,bar)=>{
   const [u,v]=offset(plate,x,z)
   const y=bar?(k.height?.(plate.x,plate.z)??12.35)+.058:(k.height?.(u,v)??12.35)+.024
   return {x:u-ox,z:v-oz,y,yaw:plate.ry+yaw,role}
 }
 site.exteriorVendors=[{...at(.116,.564,0,'register',true),apron:'canvas',counter:1.081,reach:.369}]
 site.exteriorGuests=[
    at(.616,1.827,pi+.386,'order'),at(1.788,1.948,pi-.069,'browse'),at(-.709,2.438,pi-.108,'coffee'),
    at(-2.05,1.882,pi-.235,'browse'),at(-1.349,3.452,pi+.211,'phone')
 ]
}
function walk(a,b){
 if(a>-37&&a< -30&&b> -69&&b< -58){
   const [u,v]=local(kiosk,a+ox,b+oz)
   if(abs(u)<1.302&&v> -3.89&&v<=4.313)return stairAt(v)
 }
 if(a< -49||a> -27||b<73||b>95)return null
 const [x,z]=local(entry,a+ox,b+oz)
 if(z<=.012&&z>=-14.56&&abs(x)<9.46)return platform
 if(z>=-.023&&z<stair&&abs(x)<8.81)return platform-max(0,Math.ceil((z-landing)/.379))*riser
 return null
}
function block(a,b){
 if(a< -49||a> -27||b<73||b>95)return false
 const [x,z]=local(entry,a+ox,b+oz)
 if(z>stair+.148||z< -14.58||abs(x)>9.64)return false
 if(z>0&&abs(x)<8.902&&abs(x)>8.64)return true
 if(z>.23)return z>landing-.11&&abs(abs(x)-1.138)<.137
 if(z>-.28)return abs(x)>.985
 if(abs(x)>9.241||z< -14.26)return true
 for(let [l,t,r,d] of room.walls)if(x>l-.177&&x<r+.177&&z>t-.177&&z<d+.177)return true
 return false
}
const L=window.Landmarks||={}
L.astorPlace={label:'Astor Place',north:32.595113819782924,lon:-73.99095446995086,lat:40.729500599648546,
 maskTree(x,z){return x>288&&x<310&&z< -1121&&z> -1133&&bankRow.some(([u,v])=>(u-x)**2+(v-z)**2<4)},
 w:210,depth:250,h:101,absoluteY:true,bins:Object.keys(tiers),ignoreBins:[door],walls,walk,block,phased:true,phaseMid:true,
 init(k){
   stairY=(k.height?.(...offset(kiosk,0,4.19))??12.413)+.065
   hosts(k,this)
   ;(k.landmarkRetail??=[]).push(room)
 },prepareView:turnCube,build}
const brick=0x973f2b,brown=0x785243,pink=0xad7c62,cream=0xf0dfbb,rose=0x95634b,dusk=0x382c29,ink=0x181b21,
 iron=0x252d32,steel=0x727777,patina=0x365c53,brass=0xb59056,red=0xb52826,wood=0x704537,chrome=0xbec2bf,stone=0xb6a594
const cache=new WeakMap()
function islandStone(k,m){
 if(m.island)return
 const r=k.rng(1436)
 function linework(c){
   c.fillStyle='#665f59';c.fillRect(0,0,512,512)
   for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
     const x=i*128+j%2*64,y=j*32
     const g=c.createLinearGradient(x,y,x+112,y+31)
     const shade=129+Math.floor(r()*31),warm=r()>.28?3:10
     g.addColorStop(0,'rgb('+(shade+warm)+','+shade+','+(shade-5)+')')
     g.addColorStop(1,'rgb('+shade+','+(shade-5)+','+(shade-10)+')')
     c.fillStyle=g;c.fillRect(x+1,y+1,126.6,30.8)
     c.fillStyle='#e9d9c758';c.fillRect(x+1,y+1,126,.85)
     c.fillStyle='#3b2c1f59';c.fillRect(x+2,y+30.8,126,.94)
   }
   for(let j=0;j<1000;j++){
     c.fillStyle=j%2?'#2119150c':'#faf5ec0c'
     c.beginPath();c.arc(r()*512,r()*512,r()*12+.7,0,2*pi);c.fill()
   }
 }
 function grain(data){
   for(let i=0;i<data.length;i+=4){
     const dx=(r()+r()-1)*44
     data[i]+=dx;data[i+1]+=dx;data[i+2]+=dx
   }
 }
 if(k.paintedSurface){
   const mat=k.paintedSurface(m,'island',512,512,linework,grain,.83)
   mat.map.wrapS=mat.map.wrapT=k.T.RepeatWrapping
   return
 }
 const t=k.tex(512,512,c=>{
   linework(c)
   const d=c.getImageData(0,0,512,512)
   grain(d.data)
   c.putImageData(d,0,0)
 },true)
 t.wrapS=t.wrapT=k.T.RepeatWrapping;t.anisotropy=4
 m.island=new k.T.MeshStandardMaterial({map:t,roughness:.83})
}
// Paint once for the folded café, the bistro menus and the Cooper stonework.
// The signs, food illustrations and linework are original to this model.
const scraps={
 rust:[0,0,512,512], neon:[512,0,512,144], plate:[512,144,512,96],
 menu:[512,240,256,470], letter:[768,240,128,162], mud:[896,240,128,162],
 drink:[768,402,256,308], market:[512,710,512,194], bronze:[512,904,512,120],
 stonework:[0,512,512,512],panels:[0,1024,512,256],
 motto:[512,1024,512,76],cooper:[512,1100,512,84],flag:[512,1184,512,96]
}
function astorCabinet(k,m,phases){
 if(m.cabinet)return
 const {T}=k,r=k.rng(498113)
 let c,map
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const oval=(x,y,u,v,col)=>{c.beginPath();c.fillStyle=col;c.ellipse(x,y,u,v,0,0,2*pi);c.fill()}
 function text(s,x,y,w,h,col,font='Arial',align='center'){
   c.textAlign=align;c.textBaseline='middle';c.font='900 '+h+'px '+font
   c.fillStyle=col;c.fillText(s,x,y,w)
 }
 function card(name,f){
   const [x,y,w,h]=scraps[name]
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   f(w,h)
   c.restore()
 }
 function oxide(){
   if(m.cabinet)return
   map=k.tex(1024,1280,g=>{
      c=g
      card('rust',(w,h)=>{
        const bg=c.createLinearGradient(0,0,117,h)
        bg.addColorStop(0,'#713726');bg.addColorStop(.24,'#a7532c')
        bg.addColorStop(.71,'#86432d');bg.addColorStop(1,'#57322d')
        fill(0,0,w,h,bg)
        for(let i=0;i<3200;i++){
          const x=(w+64)*r()-32,y=(h+106)*r()-53,u=.17+r()**2*14,v=19+93*r()
          oval(x,y,u,v,r()<.62?'#ab764211':'#360f130f')
        }
        for(let i=0;i<8919;i++)fill(r()*w,r()*h,r()*2.5,.2+r()*4,r()<.53?'#fde2ad30':'#3107143c')
        for(let j=0;j<5;j++){
          const x=3+j*101
          fill(x,0,1.2,h,'#2d15159b');fill(x+1.2,0,1.7,h,'#f8be7d4d')
          for(let y of [9,262,501]){
            oval(x+7,y+1,2.5,2.7,'#3e251d');oval(x+7,y,1.7,1.5,'#cb8b63')
          }
        }
      })
   })
 }
 function cafeGraphics(){
   if(!c)return
   const dark='#232022',ivory='#fff0d0',orange='#ea541f',ink='#35221c'
   card('neon',(w,h)=>{
     const bg=c.createLinearGradient(0,0,0,h)
     bg.addColorStop(0,'#593023');bg.addColorStop(.7,'#942f18');bg.addColorStop(1,'#53231f');fill(0,0,w,h,bg)
     c.shadowColor='#ff5118';c.shadowBlur=16
     c.textAlign='center';c.textBaseline='middle';c.font='900 114px Arial'
     c.lineWidth=9;c.strokeStyle='#ff5522';c.strokeText('C A F E',256,68,461)
     c.shadowBlur=5;c.lineWidth=4;c.strokeStyle='#ffebc8';c.strokeText('C A F E',256,68,461)
     c.shadowBlur=0
   })
   card('plate',(w,h)=>{
     fill(0,0,w,h,'#46271d')
     for(let x=8;x<w;x+=6)fill(x,5,1,h-10,'#27181540')
     text('ASTOR PLATE',256,53,465,67,ivory)
   })
   card('menu',(w,h)=>{
     fill(0,0,w,h,'#e3dfcf');fill(4,4,w-8,h-8,'#fff9e2')
     text('astor plate',128,37,211,39,ink,'Georgia')
     text('8TH AND COOPER SQUARE',128,68,223,13,orange)
     let y=99
     for(const [sub,items] of [
       ['COFFEE',[['Espresso',3],['Cappuccino',5],['Iced latte',6]]],
       ['BREAKFAST',[['Everything bagel',6],['Egg and cheese',7],['Avocado toast',9]]],
       ['FRESH JUICE',[['Orange',5],['Green apple',6],['Beet and ginger',7]]]
     ]){
        fill(16,y-15,w-32,25,ink);text(sub,128,y-1,175,15,ivory);y+=26
        for(let [s,p] of items){
          text(s,19,y,168,17,dark,'Arial','left')
          text(p+'.00',236,y,44,15,orange,'Arial','right')
          y+=22
        }
        y+=19
     }
     text('OPEN DAILY   7AM   –   8PM',128,443,230,15,ink)
   })
   card('letter',(w,h)=>{
      fill(0,0,w,h,'#f4f1dc')
      text('NYC',18,16,68,14,dark,'Arial','left')
      text('A',64,73,103,131,'#15518e')
      text('RESTAURANT GRADE',64,137,113,11,dark)
      fill(13,149,102,1,dark)
   })
   card('mud',(w,h)=>{
      fill(0,0,w,h,orange);oval(64,72,53,53,ink)
      text('MUD',64,73,88,36,ivory)
      text('COFFEE',64,141,112,19,ivory)
   })
   card('drink',(w,h)=>{
      fill(0,0,w,h,'#9cd0d1')
      text('ICED',128,38,212,46,ink)
      text('COFFEE',128,82,213,52,ink)
      const a=c.createLinearGradient(0,124,0,259)
      a.addColorStop(0,'#744223');a.addColorStop(.5,'#b5783d');a.addColorStop(1,'#e8c486')
      fill(88,128,80,134,ivory);fill(93,126,70,132,a)
      for(let j=0;j<12;j++)fill(93+r()*55,123+r()*73,11,12,'#fff1c667')
      fill(138,98,8,52,orange);fill(82,122,92,8,ivory)
      oval(129,199,31,31,orange);text('MUD',129,199,49,19,ivory)
      text('ASTOR  PLATE',128,286,212,22,ink)
   })
   card('market',(w,h)=>{
      fill(0,0,w,h,'#e6d9b8')
      fill(12,12,w-24,h-24,'#502318')
      text('ASTOR PLACE',256,61,421,65,ivory,'Georgia')
      text('M A N H A T T A N',256,134,411,39,'#efab5d')
   })
   card('bronze',(w,h)=>{
      fill(0,0,w,h,'#212322')
      for(let j=0;j<2;j++){
        fill(9,8+j*102,494,2,'#917657')
        fill(8+j*494,8,2,103,'#917657')
      }
      text('ALAMO',256,47,454,55,'#e4c998','Georgia')
      text('TONY ROSENTHAL   ·   1967',256,89,456,24,'#c3a982')
   })
 }
 function stoneGraphics(){
   if(!c)return
   const cream='#f5dfb4',rust='#74412f'
   card('motto',(w,h)=>{
      fill(0,0,w,h,'#723924')
      for(let i=0;i<2596;i++)fill(r()*w,r()*h,2,1,r()<.47?'#ffefa023':'#00081329')
      fill(2,5,w-4,1.9,'#af7953');fill(3,h-6,w-6,1.8,'#3f251c')
      text('TO  SCIENCE  AND  ART',257,37,467,44,'#321d12','Georgia')
      text('TO  SCIENCE  AND  ART',256,35,467,44,'#d6a077','Georgia')
   })
   card('cooper',(w,h)=>{
      fill(0,0,w,h,'#643725')
      for(let i=0;i<2481;i++)fill(r()*w,r()*h,2,1,r()<.43?'#f3d19427':'#1e0a0522')
      for(let j=0;j<2;j++){
         fill(3,5+j*71,w-6,3,j?'#482214':'#b48257')
      }
      text('COOPER UNION',257,47,477,56,'#231311','Georgia')
      text('COOPER UNION',256,44,477,56,'#d8ad7e','Georgia')
   })
   card('panels',(w,h)=>{
      const color=['#ededbd','#ad201c','#29445b','#e0b11a']
      for(let j=0;j<4;j++){
         c.save();c.translate(128*j,0)
         const base=color[j],a=j===0?'#292320':'#fff8df'
         fill(0,0,128,h,base)
         text('COOPER',64,22,111,26,a)
         text('UNION',64,47,112,27,a)
         c.save();c.translate(64,129)
         for(let i=0;i<15;i++){
           c.rotate(.145+j*.051)
           c.strokeStyle=i%3?'#141a22':a;c.lineWidth=1.6;c.strokeRect(-26,-36,52,72)
         }
         c.restore()
         text(['STUDIO','LECTURE','OPEN','SCHOOL'][j],64,203,113,25,a)
         text(['WORKS','SERIES','HOUSE','OF ART'][j],64,227,114,23,a)
         c.restore()
      }
   })
   card('flag',(w,h)=>{
      for(let j=0;j<13;j++)fill(0,j*h/13,w,h/13+.3,j%2?'#f7f3d8':'#b82825')
      fill(0,0,w*.405,h*7/13,'#343f65')
      for(let i=0;i<9;i++)for(let j=0;j<6-(i%2);j++)oval((j+.5+i%2*.5)*w*.0675,(i+.5)*h*7/117,2.34,2.34,'#f5efd9')
   })
 }
 function courses(){
   if(!c)return
   card('stonework',(w,h)=>{
      fill(0,0,w,h,'#614337')
      for(let i=0;i<12;i++)for(let j=-1;j<4;j++){
         const x=j*128+(i%2)*64,y=i*512/12
         const v=Math.floor(12*r())-5
         fill(x+.6,y+.77,127,42,'rgb('+(153+v)+','+(105+v)+','+(85+v)+')')
         fill(x+.6,y+1.4,127,1.1,'#ffdd9c4a')
         fill(x+124,y+1.1,2,41,'#50333521')
      }
      for(let i=0;i<2630;i++)fill(r()*512,r()*512,r()*2.2,4+r()*31,i%3?'#85574219':'#41282113')
      const d=c.getImageData(0,512,512,512)
      for(let a=d.data,i=0;i<a.length;i+=4){
        let t=(r()+r()-1)*41
        a[i]+=t;a[i+1]+=t;a[i+2]+=t
      }
      c.putImageData(d,0,512)
   })
   map.needsUpdate=true
   map.anisotropy=4
   m.cabinet=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.719,emissiveMap:map,emissive:0x25211b})
   m.cabinet.name='Astor Place · Plate and stone'
   const shade=k.tex(96,96,g=>{
      const a=g.createRadialGradient(48,48,2,48,48,48)
      a.addColorStop(0,'#170e0baa');a.addColorStop(.62,'#21150e51');a.addColorStop(1,'#23170f00')
      g.fillStyle=a;g.fillRect(0,0,96,96)
   })
   m.pool=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 }
 phases(oxide,cafeGraphics,stoneGraphics,courses)
}
function surfaces(k,close,phases){
 const {T}=k,R=k.rng(30401)
 let m=cache.get(k.shared)
 if(!m){
   m={glass:k.finish('glass'),lit:cream,white:cream,ash:k.finish('redbrick'),low:ink,metal:chrome,black:0x203143,teal:0x458e99,stair:stone,warm:cream,net:0xa4abad}
   if(typeof document!=='undefined')shells(k,m)
   m.skyline={...m}
   cache.set(k.shared,m)
 }
 if(!close)return m.skyline
 if(m.sign||typeof document==='undefined')return m
 // Retain the ready skyline when a near build is cancelled. The near
 // materials use one stream from theater lettering through terrazzo.
 m={...m}
 const atlas=[
  ['THE PUBLIC','#faf4dc','#16151a'],['PUBLIC THEATER','#17171a','#f2db34'],['JOE’S PUB','#faf2d6','#c62628'],
  ['425  LAFAYETTE','#eee0c4','#252225'],['BOX OFFICE','#232221','#faf6ed'],['LOBBY BAR','#292929','#faf6ed'],
  ['THE  PUBLIC','#faf2de','#c21f23'],['SHIVA THEATER','#292626','#fffbea'],['NEWMAN THEATER','#272422','#fffbee'],
  ['ANSPACHER THEATER','#272422','#fffbee'],['MARTINSON HALL','#272422','#fffbee'],['EXIT','#ebf8dd','#0b5136'],
  ['COOPER UNION','#d8bc8a','#322923'],['THE GREAT HALL','#f4edd9','#342e29'],['ASTOR PLACE','#eae5c7','#204238'],
  ['SUBWAY','#f3e8ba','#253e36'],['51  ASTOR PLACE','#eeeee9','#151a20'],['SHAKE SHACK','#e7f2cb','#202b25'],
  ['41 COOPER SQUARE','#252a2d','#bac0c4'],['445 LAFAYETTE','#f7f0dd','#20242a'],['439  LAFAYETTE','#eee3d2','#3b3430'],
  ['Astor Place','#ffffeb','#20221f'],['CHOPT','#49d2bf','#1f3131'],['CVS pharmacy','#ff4343','#181e25'],
  ['C H A S E','#fcf6f1','#102b40'],['NOW   AT   THE   PUBLIC','#e6ddb6','#1e1c1d'],['SUBWAY   •   6','#f1f3e7','#16191b'],
  ['B O X    O F F I C E','#f9f2cd','#171519'],['ENTRANCE   /   UPTOWN','#ece3c7','#203c38'],['P E T E R   C O O P E R','#ddbc7f','#41332f']
 ]
 const basic=(color,extra={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...extra})
 let glyphs
 phases(wayfinding,interiorFinishes)
 return m
 function wayfinding(){
   glyphs=k.tex(1536,1536,c=>{
     c.textAlign='center';c.textBaseline='middle'
     const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
     phases(...[0,10,20].map(start=>function streetSigns(){
       for(let j=start;j<start+10;j++)sign(atlas[j],j)
     }))
     function sign([title,fg,bg],j){
       const x=j%3*512,y=Math.floor(j/3)*96
       rect(x,y,512,96,bg)
       if(j===24){
         c.font='bold 74px Arial';c.fillStyle=fg;c.fillText(title,x+211,y+53,349)
         c.beginPath()
         for(let j=0;j<8;j++){const a=(j+.5)*pi/4;c.lineTo(x+443+cos(a)*42,y+48+sin(a)*42)}
         c.fillStyle='#137ee9';c.fill();rect(x+426,y+30,34,34,bg)
         return
       }
       if(j===21||j===26){
         c.fillStyle='#181c1d';c.fillRect(x,y,512,96)
         c.fillStyle='#f1ece3';c.fillRect(x+5,y+6,502,3)
         c.font='bold 48px Arial';c.fillText(j===21?'Astor Place':'Uptown & The Bronx',x+211,y+54,389)
         c.beginPath();c.arc(x+459,y+53,34,0,2*pi);c.fillStyle='#078944';c.fill()
         c.fillStyle='#fff';c.font='bold 49px Arial';c.fillText('6',x+459,y+55)
         return
       }
       if(j===28){
         c.font='bold 46px Georgia';c.fillStyle='#ece1be'
         c.fillText('E N T R A N C E',x+256,y+27,408)
         c.font='bold 36px Georgia';c.fillText('U P T O W N',x+256,y+72,338)
         return
       }
       if(j===23||j===22){
         c.font='900 81px Arial';c.fillStyle=fg
         if(j===23){
           c.fillText('CVS',x+101,y+50,162)
           c.font='bold 65px Arial';c.fillText('pharmacy',x+342,y+51,299)
         }else c.fillText('C H O P T',x+256,y+52,463)
         return
       }
       c.fillStyle=fg;c.font=(j===12||j===13||j===14||j===15||j===20?'bold 65px Georgia':'900 72px Arial')
       c.fillText(title,x+256,y+52,482)
     }
     phases(...[0,2,4].map(first=>function theaterPosters(){
       for(let j=first;j<first+2;j++)poster(j)
     }))
     function poster(j){
       const x=j*256,red='#cf2724',yellow='#e6d13b',paper='#e5dfd0',black='#1e1a1c'
       c.save();c.translate(x,960);c.beginPath();c.rect(0,0,256,576);c.clip()
       const bg=[red,black,paper,black,yellow,red][j],fg=[black,paper,black,paper,black,paper][j]
       rect(0,0,256,576,bg)
       c.fillStyle=fg;c.font='900 26px Arial';c.fillText('THE  PUBLIC',128,34,214)
       if(j===0||j===5){
         c.save();c.translate(127,302);c.rotate(-H);c.font='900 138px Arial';c.fillText(j?'THEATER':'PUBLIC',0,7,461);c.restore()
         rect(28,51,201,6,fg)
       }else{
         c.save();c.translate(130,246);c.rotate(j*.292)
         for(let i=0;i<22;i++){
           c.rotate(pi/11);rect(32,0,124,12,j===3?yellow:red)
         }
         c.restore()
         c.fillStyle=fg;c.font='900 41px Arial'
         c.fillText(['','N E W','S T A G E','JOE’S','PUBLIC'][j],128,441,217)
         c.fillText(['','W O R K','/ NYC','P U B','TALKS'][j],128,481,216)
         rect(18,521,220,3,fg)
         c.font='bold 16px Arial';c.fillText('425  LAFAYETTE  STREET',128,545,217)
       }
       for(let i=0;i<4000;i++)rect(R()*256,R()*576,1.3,1.3,R()<.5?'#10101023':'#ffffff21')
       c.restore()
     }
   })
 }
 function interiorFinishes(){
   glyphs.needsUpdate=true
   m.sign=basic(0xffffff,{map:glyphs})
   m.lit=basic(0xffeeb2)
   m.white=basic(0xeee8da)
   m.warm=basic(0xc3864c)
   m.low=basic(0x232020)
   m.stair=k.finish('concrete')
   m.veil=new T.MeshStandardMaterial({color:0x63919b,transparent:true,opacity:.244,metalness:.36,roughness:.28,side:T.DoubleSide,depthWrite:false})
   interiorSurfaces(k,m,basic,R)
   cache.set(k.shared,m)
 }
}
function shells(k,m){
 const T=k.T,R=k.rng(47912)
 // Recessed dark room strips, daylight strips, rooftop reflections and
 // differently pitched venetian blinds on each of the three tower shells.
 function curtain(base,width,height,office){
   const map=k.tex(768,768,g=>{
     const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
     fill(0,0,768,768,base)
     for(let i=0;i<8;i++)for(let j=0;j<6;j++){
       const x=i*96,y=j*128
       const q=g.createLinearGradient(x,y,x+64,y+124)
       const roll=R()
       q.addColorStop(0,roll>.71?'#6a7c7d':base);q.addColorStop(.48,base);q.addColorStop(1,roll>.32?'#132534':'#52636a')
       fill(x+1,y+1,94,126,q)
       if(R()>.59){
         const l=14+R()*96
         fill(x+3,y+3,90,l,office?'#c9c4ac59':'#dce0cc6c')
         for(let t=0;t<l;t+=4)fill(x+3,y+3+t,90,1,'#0a1d282a')
       }
       if(R()>.54)fill(x+3,y+89,90,18,'#16182043')
       if(R()>.64)fill(x+8,y+15,64,1.82,'#fff6d782')
       fill(x,y,2,128,'#07111ecc');fill(x+2,y,1,128,'#d9e6eb66')
       fill(x,y+97,96,2,'#0b161cbe');fill(x,y+100,96,27,'#1b293875')
       fill(x,y,96,2,'#0c141ccc');fill(x,y+2,96,1,'#d0e8ea8a')
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/width,1/height)
   const shell=new T.MeshStandardMaterial({map,color:0xf2f8fd,roughness:.24,metalness:.24,side:T.DoubleSide})
   shell.customProgramCacheKey=()=> 'Astor facade'
   shell.onBeforeCompile=q=>{
     q.vertexShader='varying vec3 astView,astN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nastView=position-cameraPosition;astN=normal;')
     q.fragmentShader='varying vec3 astView,astN;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eye=normalize(astView),N=normalize(astN),r=reflect(eye,N);
       float fres=pow(clamp(1.-abs(dot(eye,N)),0.,1.),2.);
       vec3 sky=mix(vec3(.46,.59,.72),vec3(.117,.322,.491),smoothstep(.04,.72,r.y));
       float low=smoothstep(-.05,.29,r.y-.125*sin(r.x*8.+r.z*6.));
       outgoingLight+=sky*(.055+.229*low+.37*fres);
       #include <opaque_fragment>
     `)
   }
   return shell
 }
 m.black=curtain('#182430',12.5,25.75,true)
 m.teal=curtain('#406a73',11.07,23.1,false)
}
function interiorSurfaces(k,m,basic,R){
 const T=k.T
 const foil=k.tex(256,256,g=>{
   g.fillStyle='#c3c5c4';g.fillRect(0,0,256,256)
   for(let x=0;x<256;x+=8)for(let y=0;y<256;y+=7){
     g.fillStyle='#454c51';g.beginPath();g.arc(x+(y%2)*4,y,2,0,pi*2);g.fill()
   }
   for(let x=0;x<256;x+=8)g.fillStyle='#f9f9ff28',g.fillRect(x,0,2,256)
 })
 foil.wrapS=foil.wrapT=T.RepeatWrapping
 m.net=new T.MeshStandardMaterial({color:0xf3f6f5,map:foil,roughness:.407,metalness:.32,side:T.DoubleSide})
 m.metal=new T.MeshStandardMaterial({color:0xb4b8b9,roughness:.34,metalness:.39})
 // Black terrazzo. A simple reflection of the luminous wayfinding bars
 // and bar follows the camera in the same local coordinates as the shell.
 const tiles=k.tex(384,384,g=>{
   g.fillStyle='#24252a';g.fillRect(0,0,384,384)
   for(let j=0;j<9631;j++){
     g.fillStyle=R()>.5?'#eddcb72c':'#0606115a'
     g.fillRect(384*R(),384*R(),2.27*R(),2.64*R())
   }
   for(let i=0;i<4;i++){
     g.fillStyle='#0a0a12';g.fillRect(96*i,0,.731,384);g.fillRect(0,96*i,384,.771)
   }
 })
 tiles.wrapS=tiles.wrapT=T.RepeatWrapping
 tiles.repeat.set(.211,.211)
 m.floor=basic(0xffffff,{map:tiles})
 m.floor.customProgramCacheKey=()=> 'Astor lobby'
 m.floor.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 aptPoint;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naptPoint=position;')
   q.fragmentShader='varying vec3 aptPoint;\n'+q.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 tile=vec2(aptPoint.z+1031.195,aptPoint.x-287.02);
    vec3 eye=normalize(aptPoint-cameraPosition);
    vec2 delta=eye.zx/max(.08,abs(eye.y));
    vec2 ceiling=tile+delta*4.8;
    float bars=(1.-smoothstep(.064,.46,abs(fract(ceiling.x/1.298+.5)-.5)))
        *(1.-smoothstep(3.9,5.12,abs(ceiling.x)))*(1.-smoothstep(1.81,2.74,abs(ceiling.y-6.14)));
    vec2 kiosks=tile+delta*1.849;
    float side=(1.-smoothstep(.12,.97,abs(abs(kiosks.x)-7.36)))*(1.-smoothstep(3.04,4.41,abs(kiosks.y-7.4)));
    float back=(1.-smoothstep(.64,2.81,abs(kiosks.y-12.1)))*(1.-smoothstep(.11,.5,abs(fract(kiosks.x*.53)-.5)));
    float lobby=(1.-smoothstep(.81,2.36,abs(kiosks.x)))*(1.-smoothstep(-.05,3.6,kiosks.y));
    float variation=diffuseColor.g*12.+.712;
    diffuseColor.rgb+=variation*(vec3(.134,.117,.106)*bars+vec3(.174,.153,.137)*side+vec3(.197,.058,.028)*back+vec3(.227,.231,.226)*lobby);
   `)
 }
 return m
}
// Small mixed plantings. Branches, leaf pairs, catkins and flowers are
// painted onto a transparent tile, then curved outwards from each crown.
function perennials(k){
 const {T}=k,R=k.rng(665124)
 if(typeof document==='undefined')return 0x587435
 const tex=k.tex(512,512,g=>{
   const stroke=(ax,ay,bx,by,w,c)=>{
     g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by)
     g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   const oval=(x,y,r,h,a,c)=>{
     g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,a,0,2*pi);g.fill()
   }
   function leaf(x,y,a,r,h,tone){
     g.save();g.translate(x,y);g.rotate(a)
     g.beginPath();g.moveTo(0,.7)
     g.bezierCurveTo(-r,-.14*h,-r*.83,-.71*h,0,-h)
     g.bezierCurveTo(r*.85,-.8*h,r*1.02,-.17*h,0,.7)
     const ramp=g.createLinearGradient(-r,0,r,0)
     ramp.addColorStop(0,'hsl('+tone+' 34% 15%)')
     ramp.addColorStop(.47,'hsl('+tone+' 42% 28%)')
     ramp.addColorStop(.55,'hsl('+tone+' 42% 46%)')
     ramp.addColorStop(1,'hsl('+tone+' 56% 56%)')
     g.fillStyle=ramp;g.fill()
     stroke(0,0,0,-h,.91,'#e0de8966')
     for(let j=0;j<4;j++)for(let s of [-1,1])stroke(0,-(.167+j*.157)*h,s*r*.459,-(.289+j*.173)*h,.69,'#d0dd7c77')
     g.restore()
   }
   for(let i=0;i<4;i++){
     g.save();g.translate(i%2*256,Math.floor(i/2)*256)
     g.beginPath();g.rect(3,3,250,250);g.clip()
     for(let j=0;j<8;j++){
       const x=113+R()*30,y=255,u=40+R()*176,v=37+R()*91,n=9+Math.floor(3*R())
       stroke(x,y,u,v,2.233,'#647446')
       for(let q=1;q<n;q++){
         const t=q/n,xx=x+(u-x)*t,yy=y+(v-y)*t,a=(q%2?1:-1)
         leaf(xx,yy,a*(.53+R()*.83),6+R()*8,12+R()*28,[88,96,71,109][i]+R()*16)
       }
       leaf(u,v,R()-.5,11,26,87)
       if(i===2||i===3&&j<4){
         for(let p=0;p<11;p++){
           const a=p/11*pi*2,size=8+R()*3
           oval(u+sin(a)*size,v+cos(a)*size,3.71,9.74,-a,i===2?'#eeb233':'#c77fbb')
         }
         oval(u,v,6.4,5.2,0,'#5f3720');oval(u+1,v-2,4.4,2.6,0,'#98602b')
       }
     }
     g.restore()
   }
 })
 const mat=new T.MeshStandardMaterial({map:tex,alphaTest:.336,side:T.DoubleSide,roughness:.866})
 mat.userData.noShadow=true
 return mat
}
function build(k,b,lod=0){
 const {T,group:G,box:B,plane:P,rod:R,sphere:S}=k,close=!lod,far=lod===2
 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 const m=far?{ash:brick,black:0x29333c,teal:0x49666c}:surfaces(k,close,phases)
 const grade=(x,z)=>k.height?.(x,z)??12.35,rng=k.rng(20261118)
 const tone=(a)=>a[Math.floor(rng()*a.length)]
 const mx=new T.Matrix4(),sheet=new T.PlaneGeometry(),uv=sheet.attributes.uv
 function label(i,x,y,z,w,h,ry=0,rx=0,rz=0){
   if(!m.sign||far)return
   const poster=i>=30,u=poster?(i-30)*256:i%3*512,v=poster?960:Math.floor(i/3)*96
   const sw=poster?256:512,sh=poster?576:96
   for(let r=0;r<4;r++)uv.setXY(r,(u+(r%2?sw-3:3))/1536,1-(v+(r>1?sh-3:3))/1536)
   mx.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(sheet,m.sign,mx)
 }
 function poly(points,idx,mat,tex){
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(tex||new Float32Array(points.length*2/3),2))
   g.setIndex(idx);k.add(g,mat)
 }
 // The Cooper skin alone has thousands of folded panels. The kit copies
 // each one synchronously, so only one scratch quad is needed.
 const patch=new T.BufferGeometry()
 patch.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(12),3))
 patch.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
 patch.setIndex([0,1,2,0,2,3])
 function quad(a,b,c,d,col){
   const p=patch.attributes.position.array
   p.set(a,0);p.set(b,3);p.set(c,6);p.set(d,9)
   patch.computeVertexNormals()
   k.add(patch,col)
 }
 function roof(p,h,col){
   const pts=p.map(([x,z])=>new T.Vector2(x,z)),faces=T.ShapeUtils.triangulateShape(pts,[])
   const positions=p.flatMap(([x,z])=>[x,h,z])
   poly(positions,faces.flatMap(([i,j,k])=>[i,k,j]),col,p.flat())
 }
 function wrap(p,fn){
   for(let i=0;i<p.length;i++){
     const f=face(p,i)
     G(f.x,0,f.z,f.ry,()=>fn(f.w,i,f))
   }
 }
 // Local roof-color.bin observations. Use one measured OTI 2024 swatch per BIN.
 const paint={1008774:0x9a9996,1008775:0x7d7978,1008788:0x9f9794,1087152:0x756e6f,1089443:0xafada7,1006642:0x94908d}
 function deck(p,y,h,col,skip=-1){
   wrap(p,(w,i)=>{if(i!==skip)P(0,(y+h)*.5,0,w,h-y,col)})
   roof(p,h,paint[p===feature(1008775)?1008775:p===feature(1008788)?1008788:1008774])
 }
 function service(){
   if(far)return
   // Parapet shadows and service equipment are interpretive. Keep all
   // bases on the upper plate of each stepped survey outline.
   for(const [id,index,y] of [[1008774,1,33.37],[1008775,0,37.509],[1006642,1,49.41],[1089443,3,74.68],[1087152,5,99.72]]){
     wrap(feature(id,index),(w,i)=>{
       if(w<2.1||id===1008774&&i===10)return
       B(0,y+.195,-.121,w-.012,.406,.212,steel)
       if(close)B(0,y+.409,-.123,w-.009,.049,.267,chrome)
     })
   }
   for(const [x,y,z,ry,ct,d] of [
     [311,33.37,-1015,.005,3,4],[299,33.37,-1055,.005,2,2.9],
     [301,40.45,-1078,.005,2,3],[370,42.44,-1121,.221,3,4.4],
     [303.7,99.72,-1106,-.01,2,3.1],[323.95,74.68,-1216,.386,3,4.46],
     [362,33.28,-1210,.065,2,3.85],[433,49.41,-1063,-.061,4,4.23],
     [444.8,49.41,-1041,-.061,2,3.17]
   ])G(x,y,z,ry,()=>{
     const w=ct*2.323
     B(0,.122,0,w+.39,.262,d+.47,iron)
     B(0,.877,0,w,1.284,d,steel)
     B(0,1.536,0,w+.162,.069,d+.211,chrome)
     B(.43,.491,d*.5+1.313,.955,.693,2.72,chrome)
     if(close){
       for(let i=0;i<ct;i++){
         const X=(i+.5)*2.323-w/2
         R(X,1.561,.374,X,1.724,.374,.899,iron,12)
         R(X,1.694,.374,X,1.766,.374,.244,steel,7)
         for(let j=0;j<4;j++)B(X,1.716+j*.004,.374,1.741,.034,.074,steel,j*pi/4)
         P(X,.874,d*.5+.016,2.039,.774,iron)
       }
       for(let i=0;i<3;i++)B(0,.644+i*.226,d*.5+.032,w-.192,.076,.077,chrome)
     }
   })
   // Penthouse outline on Lafayette, and the stage roof over the central range.
   deck(feature(1008775,1),37.494,40.45,steel)
   G(entry.x,street,entry.z,entry.ry,()=>B(0,25.71,-8.784,19.782,.093,17.591,paint[1008774]))
 }
 function arc(x,y,z,r,w,col,count=12,start=0,end=pi){
   const pts=[],idx=[]
   for(let i=0;i<=count;i++){
     const a=start+(end-start)*i/count,c=cos(a),s=sin(a),j=2*i
     pts.push(x+c*r,y+s*r,z,x+c*(r+w),y+s*(r+w),z)
     if(i)idx.push(j-2,j-1,j+1,j-2,j+1,j)
   }
   poly(pts,idx,col)
 }
 function rounded(x,y,z,r,col){
   const pts=[x,y,z],idx=[],uv=[r,0]
   for(let i=0;i<=12;i++){
     const a=pi*i/12,c=r*cos(a),s=r*sin(a)
     pts.push(x+c,y+s,z);uv.push(r+c,s)
     if(i)idx.push(0,i,i+1)
   }
   poly(pts,idx,col,uv)
 }
 function arch(x,sill,z,w,h,mat,split=1,pane=m.glass){
   const r=w*.5,y=sill+h-r,t=y-sill
   if(pane){
     P(x,sill+t/2,z,w,t,pane)
     rounded(x,y,z,r,pane)
   }
   if(!close)return
   arc(x,y,z+.069,r,.134,mat)
   arc(x,y,z+.091,r+.099,.069,mat===rose?pink:brown)
   for(let s of [-1,1]){
     B(x+s*(r+.042),sill+t*.5,z+.017,.102,t,.149,mat)
     B(x+s*(r+.036),y,z+.053,.269,.126,.234,mat)
     if(split===2){
       const xx=x+s*w*.215
       arc(xx,y-.172,z+.039,r*.419,.06,mat,7)
       P(xx,sill+(t-.178)*.5,z+.035,.039,t-.178,iron)
     }
   }
   if(split){
     B(x,sill+t*.5,z+.019,split===2?.101:.049,t,.072,split===2?mat:iron)
     B(x,y-.037,z+.032,w,.073,.054,mat)
     P(x,sill+t*.491,z+.049,w,.043,iron)
   }
   B(x,sill-.027,z+.018,w+.31,.117,.233,mat)
   if(h>2.55)B(x,y+r+.067,z+.077,.196,.204,.124,mat)
 }
 function doorSet(x,y,z,w,h,dark=false){
   B(x,y+h/2,z,w+.08,h,.059,dusk)
   P(x,y+h/2,z+.034,w-.068,h-.043,dark?m.low:m.glass)
   for(let i=-1;i<2;i++)B(x+i*w*.495,y+h/2,z+.063,.064,h,.054,iron)
   if(close)for(let s of [-1,1]){
     B(x+s*.094,y+1.12,z+.125,.034,.564,.039,brass)
     B(x+s*w*.25,y+.123,z+.072,w*.474,.193,.052,steel)
   }
 }
 function plaque(i,x,y,z,w,h,a=0){
   G(x,y,z,a,()=>{
     B(0,0,0,w+.074,h+.074,.057,iron)
     label(i,0,0,.035,w,h)
   })
 }
 function publicLibrary(){
   const top=feature(1008774,1),f=entry
   deck(lib,11.07,21.47,rose,8)
   deck(top,21.47,33.37,m.ash,10)
   // The rear roof tapers back to the stage house. Use the exact front
   // edge of the original library for the three regular five-bay ranges.
   G(f.x,street,f.z,f.ry,()=>{
     const w=f.w,pitch=w/3
     if(far){
       P(0,10.25,0,w,20.76,brick)
       B(0,23.074,-8.751,pitch,5.075,17.502,brick)
       return
     }
     const rise=platform-street
     phases(...[-1,0,1].map(n=>function theaterRange(){
       const dx=n*pitch
       const top=n===0?25.681:20.59
       const skin=n===0?.114:.053
       if(n===0){
         B(0,23.119,-8.799,pitch-.072,5.104,17.57,m.ash)
         // The ground and upper wall are separated around the vestibule.
         B(0,6.473,-.119,pitch,1.334,.25,rose)
         B(0,5.21,-.228,9.363,1.458,.114,brown)
       }else B(dx,3.1,-.146,pitch-.01,8.04,.317,brown)
       // Rusticated sandstone base with real recesses only at the three
       // middle doors. All other arched bays retain the masonry backing.
       if(n===0)for(let s of [-1,1])B(s*7.243,2.91,-.186,5.259,8.191,.401,brown)
       B(dx,13.635,-.162,pitch-.007,13.91,.326,m.ash)
       for(let a=0;a<(close?13:1);a++){
         const Y=.075+a*.535
         if(!n){
           for(let s of [-1,1])B(s*7.208,Y,.029,5.26,.489,.074,brown)
         }else B(dx,Y,.029,pitch-.026,.489,.073,brown)
       }
       for(let u of [-7.358,-3.049,0,3.049,7.358]){
         const x=dx+u,door=n===0&&abs(u)<4
         const cell=abs(u)<4
         if(!door){
           arch(x,1.01,.109,cell?2.295:2.186,4.845,rose,1)
           if(close)for(let s of [-1,1])P(x+s*.452,2.914,.173,.037,3.622,brass)
         }else{
           arch(x,1.025,.108,2.648,4.85,pink,0,null)
           if(u!==0)doorSet(x,rise,-.091,2.595,3.433,true)
           else{
             B(x,4.682,-.095,2.808,.411,.31,iron)
             label(3,0,4.694,.069,2.239,.289)
             if(close)for(let s of [-1,1]){
               B(s*1.214,2.704,-.806,.138,3.329,1.497,iron)
               B(s*1.139,2.156,-.413,.051,.697,.058,brass)
             }
           }
           rounded(x,4.551,-.055,1.36,m.warm)
           if(close){
             for(let r=1;r<6;r++)R(x,4.552,.006,x+cos(r*pi/6)*1.327,4.552+sin(r*pi/6)*1.327,.006,.026,iron,5)
             B(x,4.5,.029,2.746,.143,.143,iron)
             for(let t of [-1,1]){
               const xx=x+t*1.511
               B(xx,3.056,.011,.366,4.263,.672,dusk)
               R(xx,1.152,.371,xx,4.507,.371,.152,tone([rose,pink]),9)
               B(xx,4.465,.229,.522,.193,.853,pink)
             }
           }
         }
         arch(x,8.174,.117,cell?2.373:2.166,4.815,rose,2)
         arch(x,14.874,.119,cell?1.733:1.925,3.608,brown,1)
         if(!n)arch(x,21.484,.126,cell?1.727:1.876,2.567,brown,1)
       }
       for(let [y,h,d,col] of [[6.891,.382,.607,brown],[7.211,.217,.82,pink],[7.927,.131,.494,pink],[14.145,.206,.416,brown],[top-.61,.179,.439,brown],[top-.204,.315,.877,brown],[top+.022,.156,1.058,pink]]){
         B(dx,y,.023,pitch-(d>1.05?.035:.007),h,d,col)
       }
       for(let s of [-1,1]){
         B(dx+s*(pitch/2-.346),13.66,.092,.427,12.657,.378,brick)
         B(dx+s*(pitch/2-.327),top+.356,.099,.823,.572,.838,brown)
         if(close)S(dx+s*(pitch/2-.328),top+.821,.093,.272,.407,.272,pink)
       }
       if(close){
         for(let j=0;j<28;j++)B(dx+((j+.5)/28-.5)*pitch,top-.687,.242,.186,.484,.415,brown)
         for(let s of [-1,1])for(let x of [4.82,9.137])R(dx+s*x,.124,.147,dx+s*x,6.751,.147,.068,iron,6)
       }
     }),theaterSteps)
     function theaterSteps(){
       for(let s of [-1,1]){
         G(13.911*s,13.272,1.802,-s*1.1,()=>{
           B(0,0,0,3.249,8.088,.092,red)
           label(s>0?35:30,0,0,.053,3.156,7.958)
           label(s>0?30:35,0,0,-.053,3.156,7.958,pi)
         })
         if(close)for(let y of [9.20,17.38])R(14.63*s,y,.019,13.09*s,y,3.381,.051,steel,6)
       }
       // Seven broad low risers and a central pair of brushed handrails.
       for(let i=0;i<=6;i++){
         const d=i?.379:landing,z=i?landing+(i-.5)*.379:landing/2
         const top=rise-riser*i
         B(0,top-.791,z,17.62,1.582,d,m.stair)
         B(0,top-.042,z+d*.5-.012,17.613,.063,.039,0xb4aaa0)
         if(close)for(let j=-5;j<=5;j++)P(j*1.512,top+.003,z,.009,d-.004,steel,0,-H)
       }
       for(let s of [-1,1]){
         for(let xx of [1.138,8.771]){
           const x=s*xx
           R(x,rise+.877,1.877,x,.982,stair+.091,.036,chrome,7)
           for(let i of [0,3,6])R(x,rise-i*riser,1.923+i*.379,x,rise+.866-i*riser,1.923+i*.379,.031,steel,6)
         }
         if(close){
           for(let j=0;j<3;j++)plaque(31+(j+(s>0?2:0))%4,s*(13.781+j*1.37),1.618,.386,1.172,2.259)
           B(s*8.769,1.2,1.03,.101,1.478,2.024,iron)
           R(s*8.77,2.027,.166,s*8.77,2.027,1.985,.042,chrome)
         }
       }
       B(0,7.401,2.467,pitch-.369,.095,4.82,m.veil||steel)
       for(let i=-5;i<=5;i++)B(i*1.875,7.306,2.458,.087,.177,4.831,iron)
       B(0,7.313,4.891,pitch-.32,.133,.094,steel)
       if(close){
         for(let j=0;j<4;j++)B(0,7.46,1.249+j*1.161,pitch-.411,.024,.035,steel)
         for(let x of [-9.36,-5.62,5.62,9.36])R(x,8.673,.047,x,7.508,4.792,.032,steel,5)
         for(let s of [-1,1])R(s*7.897,7.33,4.732,s*7.897,7.895,4.732,.064,iron)
       }
       label(0,0,7.987,4.776,8.09,1.071)
       if(close)G(0,rise,0,0,()=>phases(lobby))
       else B(0,2.944,-1.938,10.1,4.019,.211,m.low)
     }
   })
 }
 function lobby(){
   // Lacquered ticket windows, amber glass mezzanine sides, oval stools
   // and glowing theater wayfinding bars beneath the original white shell.
   const floor=0x24242a,white=0xeee7dc,blue=0x273039
   B(0,-.104,-7.278,18.92,.208,14.556,floor)
   P(0,.003,-7.279,18.91,14.549,m.floor||floor,0,-H)
   B(0,7.526,-7.274,18.926,.15,14.558,0xebe6de)
   B(0,3.663,-14.51,18.937,7.57,.105,white)
   B(0,5.345,-.567,18.843,4.371,.095,white)
   B(0,.006,-.186,2.179,.014,.644,brass)
   G(0,0,-.644,pi,()=>{
     for(let i=-2;i<=2;i++){
       const x=i*3.432
       if(i)doorSet(x,0,.027,2.591,2.976)
       rounded(x,3.193,.027,1.246,m.warm)
       arc(x,3.193,.039,1.249,.135,cream)
       for(let j=1;j<6;j++)R(x,3.194,.062,x+1.234*cos(j*pi/6),3.194+1.234*sin(j*pi/6),.066,.022,iron,5)
       B(x,3.153,.08,2.823,.114,.097,iron)
     }
     B(0,4.939,.087,18.624,.164,.151,cream)
     label(0,0,5.992,.116,6.017,.892)
   })

   for(let s of [-1,1]){
     B(s*9.413,3.722,-7.292,.108,7.482,14.525,m.white)
     B(s*5.275,1.658,-.547,8.242,3.697,.134,0xf0e7df)
     B(s*5.827,1.558,-13.525,6.814,3.147,1.569,blue)
     for(let j=0;j<3;j++)plaque(31+(j+(s<0?1:0))%4,s*(3.824+j*1.832),1.63,-12.697,1.433,2.335)
     for(let j=0;j<3;j++){
       const v=-3.128-j*4.288
       G(s*9.345,0,v,-s*H,()=>{
         arch(0,4.071,.086,2.46,2.97,cream,1,m.glass)
       })
     }
     B(s*8.324,3.475,-7.213,2.28,.487,12.635,blue)
     B(s*8.324,3.743,-7.213,2.276,.089,12.619,m.white)
     B(s*7.247,4.301,-7.214,.053,1.097,12.59,0xba3b16)
     for(let n=0;n<4;n++){
       const zz=-2.943-n*2.513
       B(s*7.178,4.341,zz,.043,.521,1.618,0xbe4a21)
       P(s*7.151,4.587,zz,1.444,.021,brass,-s*H)
     }
     B(s*7.212,4.873,-7.218,.078,.057,12.646,ink)
     for(let j=0;j<7;j++){
       B(s*7.205,4.318,-1.008-2.071*j,.034,1.084,.049,iron)
       B(s*7.896,3.224,-1.054-2.026*j,.194,.067,.198,m.lit)
     }
     for(let z of [-3.42,-11.47]){
       const x=s*6.78
       R(x,.017,z,x,7.24,z,.308,m.white,13)
       for(let [y,r,t] of [[.155,.428,.31],[.371,.379,.121],[6.51,.358,.126],[6.823,.467,.405],[7.138,.576,.246]])R(x,y-t*.5,z,x,y+t*.5,z,r,white,13)
       for(let j=0;j<10;j++){
         const a=j*pi*.2
         B(x+.33*sin(a),6.745,z+.33*cos(a),.107,.297,.342,cream,a,.369)
       }
     }
     // Both counters close against the side wall. Leave the middle aisle
     // open from the central leaf through to the rear orientation board.
     const x=s*(s<0?7.983:7.529)
     B(x,.541,-7.359,.519,1.082,8.587,s<0?blue:0xb49c7c)
     B(x,1.098,-7.357,.643,.102,8.622,white)
     B(x-s*.299,.924,-7.354,.028,.083,8.421,m.lit)
     if(s<0){
       for(let i=0;i<4;i++){
         const z=-4.285-i*2.044
         G(x+.279,.514,z,H,()=>{
           for(let n=0;n<4;n++)label(31+(i+n)%4,(n-1.5)*.431,0,0,.404,.74)
         })
         B(x-.303,1.53,z,.163,.481,.507,ink)
         P(x-.194,1.531,z,.398,.289,m.warm,H)
         B(x,2.786,z,.054,.809,1.85,iron)
         for(let n=0;n<4;n++)label(31+(i+n+1)%4,x+.036,2.783,z+(n-1.5)*.436,.415,.74,H)
         B(x-.047,1.191,z,.269,.084,.831,m.stair)
         B(x-.061,1.349,z+.246,.159,.277,.169,ink)
         P(x+.022,1.363,z+.246,.128,.156,m.warm,H)
         if(i<3)B(x-.07,1.89,z-1.04,.448,1.449,.022,m.veil||steel)
       }
     }else{
       B(8.94,1.501,-7.242,.738,2.881,8.3,wood)
       for(let j=0;j<3;j++){
         B(8.471,1.169+j*.626,-7.24,.291,.063,8.309,brass)
         for(let i=0;i<21;i++){
           const x=8.435,z=-3.494-i*.374,y=1.204+j*.626
           R(x,y,z,x,y+.328,z,.071,tone([0x435736,0x734822,0x275139,0x50231b]),5)
           R(x,y+.32,z,x,y+.437,z,.033,0x35352c,5)
           P(x-.068,y+.165,z,.104,.152,cream,-H)
         }
       }
     }
     plaque(s<0?4:5,x-s*.329,3.126,-7.463,3.087,.485,-s*H)
     for(let [u,v] of [[4.531,-9.551],[5.821,-10.208]]){
       S(s*u,.331,v,.487,.382,.476,0xcb4026)
     }
     const xx=5.224*s
     R(xx,.012,-9.83,xx,.676,-9.83,.043,steel,6)
     R(xx,.69,-9.83,xx,.758,-9.83,.344,m.white,13)
     for(let [y,w] of [[7.293,.453],[7.215,.234],[7.129,.155]]){
       B(s*6.759,y,-7.313,w,.087,14.193,m.white)
       B(0,y,-7.24+s*6.863,13.39,.087,w,m.white)
     }
   }
   B(0,3.463,-13.577,18.399,.448,1.761,0x30333d)
   doorSet(0,0,-14.237,3.792,2.661,true)
   plaque(11,0,2.884,-14.072,.868,.322)
   label(6,0,5.179,-14.332,6.107,1.291)
   for(let s of [-1,1]){
     B(s*5.059,5.481,-14.398,.157,3.594,.081,cream)
     B(s*3.552,5.493,-14.229,.053,2.471,.152,brass)
     B(s*3.566,5.472,-14.226,.261,1.154,.322,m.lit)
     B(s*3.711,6.743,-14.239,5.883,.153,.252,cream)
   }
   label(25,0,1.384,-14.124,2.744,.612)
   for(let i=-3;i<=3;i++){
     const x=i*1.298,y=4.718+abs(i)*.151
     G(x,y,-6.143,i*.074,()=>{
       for(let z of [-1.791,1.791])R(0,0,z,0,7.381-y,z,.013,ink,5)
       B(0,0,0,.423,.266,4.296,m.white)
       label(7+(i+3)%4,0,-.138,0,4.052,.356,0,H,H)
       for(let j of [-1,1])label(7+(i+3)%4,j*.216,0,0,4.096,.232,j*H)
     })
   }
   B(0,3.011,-.693,.847,.308,.092,iron)
   label(11,0,3.011,-.751,.791,.274,pi)
 }
 function stoneHall(){
   const id=1008788,p=feature(id),Y=12.35
   const east=close&&window.CityEastVillage?.(k)
   deck(p,10.65,Y+28.12,brown)
   G(0,Y,0,0,()=>phases(...p.map((_,i)=>function stoneElevation(){
     const f=face(p,i)
     G(f.x,0,f.z,f.ry,()=>stoneBays(f.w,i,f))
   })))
   function dressed(w){
      // Continuous courses carry from parapet to rusticated areaway.
      const n=Math.ceil(w/5.023)
      for(let i=0;i<n;i++){
         const pitch=w/n,x=(i+.5)*pitch-w*.5
         for(let j=0;j<6;j++)swatch('stonework',x,2.05+j*4.678,.009,pitch,4.678,0,0,0,[.036*(i%2),0,.954,1])
      }
      B(0,.247,.033,w-.055,.457,.204,0x694739)
      B(0,.499,.067,w-.069,.083,.31,pink)
      for(let y of [3.797,11.617,17.767,24.153,27.517]){
         B(0,y,.264,w-.073,.11,.391,0x764635)
         B(0,y+.047,.364,w-.08,.073,.319,0xbf8663)
      }
   }
   function fan(x,y,z,r,w,count,extra=false){
      // Individual radial joints, keystone and wrought fanlights.
      for(let i=0;i<count;i++){
         const a=pi*i/count,b=pi*(i+1)/count
         const t=i===count>>1
         arc(x,y,z+(t?.041:0),r,w+(t?.121:0),t?0xc08f75:i%2?0x976149:0x9d674f,2,a+.011,b-.011)
      }
      if(extra)for(let i=1;i<6;i++){
         const a=pi*i/6
         R(x,y,z-.034,x+cos(a)*r,y+sin(a)*r,z-.034,.019,0x332a29,5)
      }
   }
   function archLight(x,h,z,w,d,seed){
      // A dim interior can be seen beyond the layered frames and the
      // ceiling reflections, including at very shallow viewing angles.
      const y=h+d*.5
      if(east?.shopPane(x,y,z,w,d,{x,w,h:d,office:true,seed})){
         P(x,y,z+.022,w,d,m.veil)
      }else P(x,y,z,w,d,m.glass)
   }
   function casework(x,y,z,w,h,i){
      B(x,y,z,w+.131,h+.174,.168,0x372520)
      B(x,y,z+.093,w+.08,h+.09,.038,brass)
      swatch('panels',x,y,z+.128,w,h,0,0,0,[(i%4)*.25,0,.25,1])
      B(x,y+h*.5+.124,z+.119,w+.223,.11,.391,0x342720)
      B(x,y+h*.5+.073,z+.182,w+.034,.031,.109,m.lit)
   }
   function utilityDoor(x,z,w,yaw=0){
      G(x,0,z,yaw,()=>{
        B(0,1.655,.061,w+.123,3.255,.123,0x492e21)
        for(let s of [-1,1]){
           const X=s*w*.248
           archLight(X,.543,.152,w*.435,1.866,712+s)
           B(X,.328,.106,w*.483,.427,.167,0x503426)
           B(X,.239,.191,w*.419,.154,.037,brass)
           B(X,2.476,.122,w*.484,.197,.149,0x69442b)
           B(X,2.87,.124,w*.441,.612,.091,0x31211c)
           for(let j of [-1,1])P(X+j*w*.089,2.86,.187,w*.152,.416,m.glass)
           B(X,1.041,.188,w*.443,.061,.089,0x573528)
           R(.142*s,.912,.263,.142*s,1.554,.263,.03,brass,6)
        }
        B(0,1.439,.177,.074,2.587,.124,0x46271a)
        B(0,3.315,.17,w+.315,.167,.411,pink)
        B(0,.103,.316,w+.322,.153,.514,0x786359)
      })
   }
   function lodge(x,w,j,central){
      // The 8th Street face is a raised colonnade. The Great Hall
      // side keeps a separate ground-level center entrance.
      const r=w*.5,jump=4.082+7.179-r
      fan(x,jump,.443,r,.148,13,true)
      fan(x,12.616+10.413-r,.442,r,.179,13)
      arc(x,jump,.407,.474,.046,brass,14)
      for(const t of [-1,1]){
         B(x+t*w*.484,6.821,.337,.129,5.436,.194,dusk)
         B(x+t*w*.413,7.031,.373,.073,5.691,.134,brown)
      }
      archLight(x,4.271,.318,w-.143,jump-4.364,643+j)
      B(x,7.951,.421,w-.087,.117,.227,0x402a22)
      B(x,jump-.059,.449,w-.04,.117,.126,brown)
      B(x,5.533,.427,w-.067,.097,.209,0x42332b)
      for(let i=-1;i<=1;i++){
         B(x+i*.622,6.088,.424,.079,3.775,.112,0x412e24)
         B(x+i*.841,8.741,.416,.061,1.461,.098,0x502d20)
      }
      // Deep balcony slab and individual black balusters.
      B(x,4.076,.626,w+.351,.21,.845,rose)
      B(x,4.186,.916,w+.322,.091,.354,0xc18e71)
      B(x,5.242,.862,w+.267,.084,.094,iron)
      B(x,4.391,.861,w+.321,.062,.074,0x241d1c)
      for(let n=-8;n<=8;n++)B(x+n*(w+.127)/16,4.812,.866,.038,.931,.052,0x302822)
      if(j===2||central&&(j===1||j===3)){
         utilityDoor(x,.138,w*.663)
      }else{
         const width=w*.694
         archLight(x,.522,.138,width,2.576,522+j)
         for(let t of [-1,1]){
            B(x+t*(width*.5+.023),1.789,.214,.107,2.712,.194,0x463428)
            B(x+t*(width*.5+.125),1.786,.139,.112,2.911,.372,pink)
         }
         B(x,3.184,.144,width+.559,.184,.381,rose)
         B(x,3.281,.149,width+.694,.089,.413,pink)
         for(let u=-3;u<=3;u++)P(x+.282*u,1.781,.279,.041,2.549,0x251c16)
         if(j===0||j===4)casework(x-(j===4&&central?.312:0),1.829,.324,.933,1.88,central?(j===0?1:2):(j===0?0:3))
      }
   }
   function capital(x,y,z,tall){
      const accent=0xb68066,C=tall?.733:1
      // Turned neck bands and a flared impost.
      for(let j=0;j<3;j++){
         const h=y-(j?j*.156+.091:.126)*C,r=(.432-j*.056)*C
         R(x,h-.074*C,z,x,h+.061*C,z,r,j===1?pink:accent,10)
      }
      B(x,y+.11*C,z,1.044*C,.136*C,.977*C,pink)
      B(x,y+.223*C,z,1.087*C,.093*C,1.026*C,rose)
      for(let s of [-1,1]){
         B(x+s*.301*C,y-.241*C,z+.227*C,.151*C,.357*C,.16*C,pink,0,0,-s*.381)
         R(x+s*.376*C,y-.157*C,z+.273*C,x+s*.376*C,y-.157*C,z+.389*C,.099*C,0x815142,8)
      }
   }
   function brackets(x,width,j,west){
      const r=width*.5
      fan(x,3.535-r,.261,r,.149,9,true)
      arc(x,10.72-r,.224,r+.127,.075,0x834d38,12)
      R(x,9.773,.213,x,10.543,.213,.022,0x35241e,5)
      archLight(x,.536,.143,width-.093,2.958-r,j+892)
      for(let s of [-1,1]){
        const X=x+s*(r+.117)
        B(X,1.303,.191,.141,1.69,.232,rose)
        B(X,2.489,.207,.267,.118,.273,pink)
        B(x+s*(r+.186),5.021,.191,.144,1.126,.25,rose)
        P(x+s*width*.263,8.113,.211,.047,4.129,0x342522)
        P(x+s*width*.246,17.124,.216,.052,8.441,0x4b372b)
      }
      B(x,5.021,.071,width+.17,.807,.094,0x704938)
      B(x,5.027,.122,width-.187,.602,.044,rose)
      for(let y of [6.864,13.881,16.266])P(x,y,.221,width,.051,0x3b241a)
      if((j+2)%5===0)casework(x,1.697,.37,.765,1.489,j+1)
      else{
         B(x,1.369,.319,width+.328,.073,.069,iron)
         B(x,.57,.321,width+.317,.08,.09,iron)
         for(let n=-4;n<=4;n++)B(x+n*(width+.175)/8,.985,.321,.037,.91,.047,iron)
      }
   }
   function pediment(x,foot,half,rise,z){
      poly([x-half,foot,z,x+half,foot,z,x,foot+rise,z],[0,1,2],0x98624b)
      B(x,foot,z+.04,2*half+.39,.313,.621,pink)
      const a=atan2(rise,half)
      for(let s of [-1,1]){
         const len=hypot(half,rise)+.236
         B(x+s*half*.5,foot+rise*.5,z+.013,len,.333,.484,pink,0,0,-s*a)
         B(x+s*half*.5,foot+rise*.5-.239,z+.063,len-.246,.107,.352,brown,0,0,-s*a)
      }
      const radius=min(1.009,rise*.361)
      rounded(x,foot+.23,z+.129,radius,0x573326)
      arc(x,foot+.23,z+.154,radius,.16,pink)
      for(let q=-2;q<=2;q++){
         const u=q*radius*.332,h=radius*Math.sqrt(1-(u/radius)**2)
         B(x+u,foot+.23+h*.5,z+.189,.066,h,.113,0x40241b)
      }
   }
   function flag(){
      R(363.97,43,-1152.57,363.97,51.284,-1152.57,.047,steel,8)
      R(363.97,51.217,-1152.57,363.97,51.351,-1152.57,.079,brass,7)
      const g=new T.BufferGeometry(),points=[],uv=[],idx=[]
      for(let i=0;i<=13;i++)for(let j=0;j<3;j++){
        const f=i/13,d=j*.5,Z=f*(.355*sin(8*f+d*.7)+.474)
        points.push(363.97+3.191*f,51.143-1.81*d-.394*f+.17*sin(6*f)*f,-1152.57+Z)
        uv.push((513+509*f)/1024,1-(1186+91*d)/1280)
        if(i>0&&j>0){
           const a=i*3+j
           idx.push(a-4,a,a-3,a-4,a-1,a)
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx);g.computeVertexNormals()
      if(m.cabinet)k.add(g,m.cabinet)
      g.dispose()
   }
   phases(hallRoof)
   function stoneBays(w,i,f){
     if(w<5)return
     const big=i===1||i===3, front=i===2||i===6
     const central=i===6
     if(close)dressed(w)
     if(far){B(0,27.987,.08,w,.486,.429,rose);return}
     const bands=[[.655,.178,.302],[3.995,.359,.464],[11.796,.441,.512],[17.947,.259,.346],[24.383,.376,.683],[27.781,.471,.939],[28.31,.206,1.142]]
     for(let [y,h,d] of bands)if(big||!close||y>.8)B(0,y,.113,w-.024,h,d,rose)
     if(!front&&!big){
       for(let j of [6.274,13.314,19.513,25.116]){
         const width=min(3.709,w*.671)
         B(0,j+1.142,.129,width+.344,2.795,.231,pink)
         P(0,j+1.142,.257,width,2.519,m.glass)
         for(let s of [-1,1])P(s*width*.18,j+1.144,.271,.081,2.524,brown)
       }
       if(close){
          utilityDoor(0,.111,2.32)
          for(let s of [-1,1]){
            casework(s*w*.351,1.882,.247,1.049,1.814,i+(s<0?0:1))
            const u=s*(w*.5-.213)
            B(u,14.317,.178,.417,27.896,.399,rose)
            B(u,1.466,.225,.582,2.917,.629,0x945f4b)
          }
       }else doorSet(0,0,.147,2.052,3.163)
       return
     }
     const n=front?5:Math.round(w/3.391),pitch=w/n
     const span=close?(front?2:4):n
     phases(...Array.from({length:Math.ceil(n/span)},(_,q)=>function archedBays(){
       for(let j=q*span;j<min(n,q*span+span);j++)opening(j)
     }),entablature)
     function opening(j){
       const x=(j-(n-1)*.5)*pitch,v=front?.308:.096
       const width=pitch*(front?.757:.609)
       if(front){
         arch(x,4.082,v,width,7.179,rose,0,m.low)
         arch(x,12.616,v,width,10.413,pink,2)
         B(x,17.944,.4,width,.511,.38,brown)
         if(close){
           for(let t of [0,1])for(let q of [-1,1])P(x+q*.48,14.856+5.341*t,.344,.062,4.191,brown)
           lodge(x,width,j,central)
         }else if(j===2&&!central)doorSet(x,0,.177,2.65,3.456)
         else P(x,1.733,.16,width*.72,2.682,m.glass)
         if(close){
           for(let s of [-1,1]){
             P(x+s*.52,26.105,.152,.94,1.741,m.glass)
             P(x+s*.52,26.363,.169,.938,.056,brown)
           }
           B(x,25.173,.142,2.241,.124,.397,pink)
           B(x,27.071,.122,2.286,.174,.325,rose)
         }
       }else{
         arch(x,.417,.123,width,3.118,pink,1)
         arch(x,5.656,v,width,5.064,rose,1)
         arch(x,12.742,v,width,9.888,rose,1)
         B(x,17.976,.174,width+.037,.834,.16,rose)
         if(close){
           brackets(x,width,j,i===1)
           B(x,17.856,.295,width-.181,.461,.115,brown)
           P(x,20.499,.184,.071,4.032,iron)
           P(x,20.674,.208,width,.071,iron)
           P(x,9.921,.187,width,.043,iron)
           P(x,25.967,.019,width,1.82,m.glass)
           P(x,25.968,.059,.054,1.834,brown)
         }
       }
     }
     function entablature(){
       for(let j=0;j<=n;j++){
         const x=(j/n-.5)*w
         if(j===0||j===n||big&&(j%3===0||j===n-1)){
           B(x,14.089,.167,.477,27.683,.422,rose)
           for(let y of [4.19,11.837,17.97,24.193])B(x,y,.273,.753,.279,.487,pink)
         }
         if(front){
           for(let [lo,hi,r] of [[4.13,9.62,.274],[12.03,21.166,.191]]){
             R(x,lo,.549,x,hi,.549,r,rose,close?10:5)
             if(close){
                capital(x,hi,.549,lo>6)
                B(x,lo,.549,r*2.74,.316,r*2.74,pink)
                R(x,lo+.077,.549,x,lo+.266,.549,r+.087,brown,10)
             }
           }
         }
       }
       if(close&&big){
         for(let j=0;j<Math.floor(w/.89);j++)B((j+.5)*.89-w*.5,27.339,.271,.221,.526,.473,pink)
         for(let j=0;j<2;j++){
           const xx=(j?1:-1)*w*.205
           pediment(xx,28.117,7.16,3.354,.169)
         }
       }
       if(front){
         B(0,30.101,-3.468,w-.423,4.463,6.979,brown)
         if(close)for(let j=-1;j<2;j++){
           P(j*4.898,30.687,.047,2.437,1.609,m.glass)
           B(j*4.898,30.687,.074,.134,1.623,.097,pink)
           B(j*4.898,29.803,.108,2.747,.171,.332,pink)
         }
         if(central){
            if(close){
               B(0,11.961,.477,11.743,1.01,.135,0x704b3f)
               swatch('cooper',0,11.955,.558,11.536,.906)
               B(0,11.362,.421,11.937,.132,.398,pink)
               B(0,12.524,.433,11.917,.183,.411,pink)
               B(0,24.442,.467,12.102,.867,.154,brown)
               swatch('motto',0,24.416,.553,11.859,.721)
               for(let j=-11;j<=11;j++)B(j*.996,27.297,.369,.287,.618,.434,pink)
            }else plaque(12,0,11.902,.537,7.815,.638)
         }
         else{
           plaque(13,0,3.672,.471,4.377,.469)
           B(0,27.908,.139,4.012,3.794,.561,rose)
           arc(0,28.593,.462,1.961,.293,pink)
           for(let r of [1.394,1.164])arc(0,28.687,.532,r-.158,.159,brass,27,0,2*pi)
           arc(0,28.687,.548,.003,1.021,m.white,27,0,2*pi)
           B(.221,28.895,.573,.646,.098,.072,ink,0,0,.777)
           B(-.282,28.35,.578,1.013,.074,.059,ink,0,0,.873)
           if(close)for(let a=0;a<12;a++)B(.931*sin(a*pi/6),28.687+.931*cos(a*pi/6),.561,.047,.147,.034,ink,0,0,-a*pi/6)
         }
       }
     }
   }
   function hallRoof(){
     B(370,41.454,-1122,16.381,1.971,21.676,steel,.221)
     if(close)flag()
   }
 }
 function offices(id,layer){
   const m51=id===1089443,sculpt=id===1006642
   if(sculpt&&!far&&layer===undefined){
     phases(...shapes[id].map((_,i)=>function cooperTier(){offices(id,i)}))
     return
   }
   const base=m51?12.18:sculpt?12.11:12.42
   const shell=m51?m.black:m.teal
   const depth=close&&k.shared?.shopDepth
   // The glass residential tower sits on a square-cut, two-storey
   // commercial podium. The three sides of the branch meet continuously at
   // the corners. Keep the ceiling and the teller wall behind real glass.
   function branch(i,f,h1){
      const {w}=f,north=i===22,east=i===21
      const y=12.226,blue=0x0046a3,white=0xe9e1cf,pitch=w/(north?21:10)
      const signX=north?-8.239:east?3.477:-4.816,sky=h1-y
      const panel=0xdcdcd1,D=north?3.301:2.063
      G(0,y,0,0,()=>{
         P(0,(sky+3.9)*.5,.002,w,sky-3.874,m.teal)
         B(0,sky-.792,.027,w-.007,1.587,.279,panel)
         for(let j=0;j<3;j++)P(0,sky-.143-j*.623,.17,w-.008,.017,0x8c908d)
         for(let j=-4;j<=4;j++)P(j*pitch*2,sky-.791,.176,.019,1.527,steel)
         for(let q of [sky-1.636,sky-.062,4.146])B(0,q,.145,w-.011,.106,.196,chrome)
         for(let j=0;j<=(north?21:10);j++){
           const x=(j-(north?10.5:5))*pitch
           B(x,(sky-1.66+4.127)*.5,.104,.053,sky-5.768,.25,steel)
           if(close)B(x+.027,5.678,.237,.018,3.057,.044,chrome)
         }
         const xs=north?[.7,-.3]:east?[1,0]:[0,1]
         const width=w-(xs[0]+xs[1])*3.42,cx=(xs[0]-xs[1])*1.71
         if(!close){
            P(0,1.713,.006,w,4.857,m.teal)
         }else{
            if(north){
               // Single slab through both corner returns.
               B(0,-.407,-2.286,w-.051,1.095,4.677,steel)
               B(0,3.963,-1.739,w-.08,.222,3.628,0xb3ab99)
            }else{
               const x=east?-1.867:1.759
               B(x,-.44,-1.182,w-3.73,1.122,2.404,steel)
               B(x,3.935,-1.13,w-3.73,.227,2.362,0xaeab9e)
            }
            m.limestone||=new T.MeshStandardMaterial({color:0xd7cab8,roughness:.68,metalness:.046})
            B(cx,1.766,-D-.137,width+.129,4.632,.237,m.limestone)
            B(cx,2.891,-D+.043,width-.104,.331,.122,blue)
            for(let j=0;j<(north?7:3);j++){
               const X=cx+((j+.5)/(north?7:3)-.5)*width
               B(X,3.804,-1.119,2.083,.036,.106,m.lit)
               if(j===0||j===2||!north){
                 B(X,1.235,-D+.139,1.583,2.216,.311,0x474d50)
                 B(X,1.204,-D+.342,.866,.752,.13,chrome)
                 B(X,1.343,-D+.422,.592,.358,.062,0x133564)
                 B(X,1.498,-D+.454,.524,.032,.017,m.lit)
                 for(let t=0;t<4;t++)P(X-.048,1.436-t*.037,-D+.458,.378-.035*t,.013,m.white)
                 B(X,.937,-D+.592,1.074,.066,.594,steel)
                 B(X,2.122,-D+.304,1.574,.233,.109,blue)
                 label(24,X,2.112,-D+.372,1.124,.172)
               }else if(j===4||j===6){
                 B(X,1.539,-D+.14,2.792,1.932,.223,0x132a3b)
                 for(let q=0;q<16;q++){
                    const y=.448+.379*sin(q*.978+j)
                    B(X+(q-7.5)*.151,1.12+y*.49,-D+.28,.131,y,.016,q%4===2?0x287691:0x7d928c)
                 }
                 B(X,.439,-D+.656,2.813,.493,.926,0x31455d)
                 for(let s of [-1,1])B(X+s*.727,.703,-D+.663,1.311,.137,.803,0x426978)
               }else{
                 B(X,.561,-D+.662,2.053,.872,.842,0x775540)
                 B(X,1.017,-D+.68,2.117,.077,.971,chrome)
                 B(X,1.246,-D+.718,.049,.443,.048,iron)
                 B(X,1.589,-D+.682,.703,.461,.063,iron,0,.099)
                 B(X,2.178,-D+.023,.734,.684,.069,0x34587e)
                 B(X-.56,1.104,-D+.779,.276,.077,.274,white)
                 B(X+.541,.624,-D+1.673,.512,.107,.507,blue)
                 B(X+.541,.947,-D+1.908,.504,.564,.093,0x223752)
                 R(X+.541,.143,-D+1.673,X+.541,.583,-D+1.673,.047,steel,7)
                 R(X+.541,.132,-D+1.673,X+.541,.187,-D+1.673,.239,iron,9)
               }
            }
            if(!north){
              const X=(east?1:-1)*(w*.5-4.02)
              B(X,1.848,-1.842,.247,4.124,3.664,panel)
            }
            P(0,2.027,.074,w-.039,3.825,m.veil)
         }
         B(0,3.847,.082,w-.016,.322,.297,0x4b6573)
         B(0,.196,.087,w-.028,.174,.292,steel)
         const portal=north?-4*pitch:0
         for(let j=0;j<=(north?21:10);j++){
           const x=(j-(north?10.5:5))*pitch
           B(x,1.944,.154,.069,3.805,.21,chrome)
           if(j%4===0&&j>0&&j<(north?21:10)){
              B(x,2.04,-.339,.486,3.891,.629,panel)
              P(x,2.239,.179,.531,.814,0x11589a)
              P(x,2.396,.193,.392,.021,white)
           }
         }
         B(0,3.133,.151,w-.08,.075,.226,steel)
         B(0,1.143,.152,w-.082,.027,.036,white)
         if(north){
            B(portal,2.889,.259,pitch*2.117,.264,.141,chrome)
            B(portal,.193,.256,pitch*2.073,.147,.397,steel)
            for(let s of [-1,1]){
              B(portal+s*.779,1.543,.251,.062,2.632,.104,steel)
              B(portal+s*.102,1.303,.324,.041,.586,.069,iron)
            }
         }
         B(signX,3.502,.234,3.879,.675,.188,0x102b40)
         label(24,signX,3.502,.337,3.838,.638)
         if(!north){
           const X=(east?-1:1)*(w*.5-2.824)
           B(X,4.571,.173,5.561,9.524,.449,panel)
           for(let q=0;q<11;q++)P(X,.76+q*.768,.402,5.567,.021,0x93908a)
           for(let q of [-1,1])P(X+q*.914,4.717,.405,.021,9.118,0x93908a)
           doorSet(X,.224,.435,2.467,2.952,true)
           B(X,3.641,.827,3.739,.179,1.573,steel)
           if(!east)plaque(19,X,3.377,.54,2.411,.247)
           else for(let q=0;q<6;q++)B(X,5.051+q*.129,.431,2.636,.080,.152,steel)
         }
      })
   }
   // Fourth Avenue. Follow the run of the slanted surveyed wall. Keep the
   // glass on this face in one plane, with a shared room across each seam.
   function fourth(w,height,f){
     const count=14,pitch=w/count
     const pane=new T.PlaneGeometry(),a=new T.Matrix4()
     pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
     const rooms=[[0,3,11],[3,7,8],[7,11,0],[11,14,0]].map(([a,b,j])=>({
       x:((a+b)/2-7)*pitch,w:pitch*(b-a),j,h:4.011,seed:id+a*137
     }))
     for(let j=0;j<count;j++){
       const x=(j-6.5)*pitch,room=rooms[j<3?0:j<7?1:j<11?2:3]
       const y=grade(...offset(f,x,.44))
       if(depth?.userData?.encode){
         depth.userData.encode(pane,x,0,room.h,pitch,0,room)
         k.add(pane,depth,a.makeScale(pitch,room.h,1).setPosition(x,height+2.209,.164))
       }
       B(x,height+4.331,.198,pitch-.016,.232,.174,ink)
       B(x,height+3.138,.201,pitch-.023,.055,.096,iron)
       B(x,(height+y)*.5+.031,.189,pitch-.014,height-y+.692,.206,steel)
       B(x,height+.355,.231,pitch-.049,.054,.174,chrome)
       for(let s of [-1,1]){
         B(x+s*(pitch*.5-.022),height+2.245,.211,.038,4.252,.138,iron)
         if(j!==1&&j!==12)B(x+s*pitch/6,height+2.243,.218,.042,4.208,.101,iron)
       }
       if(j===1||j===12){
         const drug=j===12
         B(x,y+1.631,.222,3.322,3.264,.189,ink)
         doorSet(x,y+.041,.347,2.985,3.003)
         if(depth?.userData?.encode){
           // Carry the same interior across each automatic sliding leaf.
           // The dark edge behind the moving glass reads as a rubber seal.
           for(let s of [-1,1]){
             const u=x+s*.74
             depth.userData.encode(pane,u,.119,2.796,1.374,0,room)
             k.add(pane,depth,a.makeScale(1.374,2.677,1).setPosition(u,y+1.619,.389))
             B(x+s*.044,y+1.494,.416,.026,2.91,.041,chrome)
           }
         }
         B(x,y+.058,.352,3.246,.122,.469,chrome)
         B(x,y+2.993,.423,3.112,.198,.151,steel)
         B(x,y+3.062,.529,.413,.086,.118,ink)
         for(let s of [-1,1]){
           B(x+s*1.551,y+1.519,.373,.11,2.981,.15,chrome)
           B(x+s*1.061,y+1.241,.433,.257,.137,.01,drug?red:cream)
           B(x+s*.78,y+1.061,.432,1.394,.061,.014,chrome)
         }
         const z=height+3.681
         plaque(drug?23:22,x,z,.318,drug?4.86:3.127,drug?.666:.607)
         for(let s of [-1,1]){
           B(x+s*1.951,height+4.452,.661,.048,.066,.837,steel)
           B(x+s*1.951,height+4.372,.819,.899,.059,.164,m.lit)
         }
         B(x,height+4.418,.682,5.564,.091,1.013,iron)
         B(x,height+4.394,1.212,5.611,.087,.067,chrome)
       }else if(j===6||j===3){
         B(x,y+1.625,.282,pitch-.011,3.282,.132,iron)
         for(let q=0;q<14;q++)B(x+(q-6.5)*pitch/14,y+1.663,.386,.106,2.979,.101,steel)
       }else if(j===7||j===10||j===13){
         // Opaque illuminated strips above the retail shelving.
         B(x,height+2.508,.246,pitch-.132,.133,.101,red)
         B(x,height+2.423,.226,pitch-.121,.033,.111,m.lit)
       }
     }
   }
   function storefrontGlazing(i,height,w){
     if(!depth?.userData?.encode||sculpt||w<8)return
     const fast=m51&&i===2
     if(!fast&&!(m51&&i===1||id===1087152&&i===21))return
     // Street-level reflective glazing onto recessed counter / gallery.
     // Stop panels before the canopy columns and leave the doors exposed.
     const bay=Math.min(fast?13.056:7.011,w*.5-2.91)
     if(bay<1)return
     const pane=new T.PlaneGeometry()
     pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
     const a=new T.Matrix4(),h=3.921
     for(let s of [-1,1]){
       const x=s*(2.761+bay*.5)
       depth.userData.encode(pane,x,0,h,bay,0,{x,w:bay,h,j:fast?11:8,seed:id+i+s})
       k.add(pane,depth,a.makeScale(bay,h,1).setPosition(x,height+2.166,.115))
       for(let q=0,n=Math.max(1,Math.ceil(bay/1.917));q<=n;q++)
         B(x+(q/n-.5)*bay,height+2.137,.132,.049,h+.119,.095,iron)
       B(x,height+4.22,.169,bay,.229,.144,iron)
       B(x,height+.128,.173,bay,.205,.154,iron)
       if(fast)B(x,height+3.894,.447,bay,.127,.811,ink)
     }
   }
   for(let [l,{p,lo,hi}] of shapes[id].entries()){
     if(layer!==undefined&&l!==layer)continue
     if(far&&id===1087152){
       const positions=[]
       for(let i=0;i<p.length;i++){
         const f=face(p,i)
         if(positions.length&&f.w<2&&i%2)continue
         positions.push(p[i])
       }
       p=positions
     }
     const h0=base+(lo||-1.67),h1=base+hi,d=h1-h0
     const mtl=sculpt?m.black:shell
     wrap(p,(w,i,f)=>{
       const ground=l===0,back=m51&&(i===4||i===5)
       if(!far&&id===1087152&&ground&&i>=21){branch(i,f,h1);return}
       const pale=m51&&(l===0&&(i===2||i===3)||l===1&&i===0)
       P(0,(h0+h1)/2,0,w,d,mtl)
       if(far)return
       if(!sculpt&&w>.79){
         const top=pale?chrome:iron
         B(0,h1-.081,.046,w-.005,.211,.109,top)
         const ct=Math.max(1,Math.round(w/(m51?1.568:1.442)))
         if(close&&(!ground||!sculpt)){
           const sill=m51&&ground&&i===0?grade(f.x,f.z)+4.512:h0
           for(let j=0;j<ct;j++){
             const x=((j+.5)/ct-.5)*w
             if(m51&&j%2===0||!m51&&w>2||pale)B(x,(sill+h1)*.5,id===1087152?.09:.065,pale?.092:.051,h1-sill-.053,pale?.371:.149,pale?m.metal:iron)
           }
         }
         if(!m51){
           for(let y=h1-3.833;y>h0+.46;y-=3.833)P(0,y,.049,w-.004,.179,steel)
           if(close&&w<2.8&&w>.41)B(-w*.498,(h0+h1)*.5,.039,.049,d-.017,.106,iron)
         }
         if(pale&&close)for(let y=h1-4.257;y>h0+.47;y-=4.257)B(0,y,.133,w-.007,.133,.257,chrome)
       }
       if(!ground||w<3.1)return
       const height=grade(f.x,f.z)
       if(sculpt)B(0,height+1.941,.013,w-.05,4.646,.106,m.glass)
       if(!sculpt){
         B(0,height+4.764,.163,w-.115,.438,.353,m51?ink:chrome)
         if(m51&&close&&i===0){fourth(w,height,f);return}
         B(0,height-.123,.136,w-.027,.632,.283,steel)
         if(close)for(let j=0;j<Math.floor(w/4.101);j++){
           const x=((j+.5)/Math.floor(w/4.101)-.5)*w
           B(x,height+2.238,.113,.095,4.449,.206,iron)
           B(x,height+4.401,.159,.073,.034,.124,m.lit)
         }
       }
       if(m51&&i===1||!sculpt&&!m51&&i===21||sculpt&&i===1||m51&&i===2){
         storefrontGlazing(i,height,w)
         const aw=m51&&i===2?7.128:6.04
         B(0,height+3.96,.776,aw,.198,1.574,ink)
         doorSet(0,height,.257,2.859,3.069)
         if(!sculpt)plaque(m51?i===1?16:17:19,0,height+3.534,.421,4.444,.523)
         if(close)for(let s of [-1,1]){
           B(s*2.743,height+1.852,.368,.157,3.877,.399,steel)
           P(s*1.868,height+2.093,.298,.572,1.394,m.warm)
           P(s*1.63,height+3.85,.874,1.726,.229,m.lit,0,H)
         }
       }
     })
     roof(p,h1,paint[id])
     if(sculpt)G(0,base,0,0,()=>{
       if(far)return wrap(p,screen)
       phases(...p.map((_,i)=>function foldedScreen(){
         const f=face(p,i)
         G(f.x,0,f.z,f.ry,()=>screen(f.w,i))
       }))
     })
     function screen(w,i){
       const origin=lo||4.839
       if(w<2)return
       if(far){
         P(0,(origin+hi)*.5,.163,w,hi-origin,0x9b9d9a)
         return
       }
       // Silver flyscreen. At the west front it peels away from the
       // glazed core and opens into a widening zigzag at the south end.
       const aperture=!l&&i===1
       const nz=aperture?(close?41:20):Math.max(2,Math.round(w/(close?1.481:3.246)))
       const ny=aperture?(close?12:6):Math.max(1,Math.round((hi-origin)/(close?2.18:4.08)))
       const L=close?13:6,W=close?16:8,M=close?28:14,N=close?31:15,V=close?4:2
       const slit=(u,v)=>aperture&&(u>=L&&u<W&&v>=V||u>=W&&u<M&&v===V||u>=M&&u<N&&v>=V&&v<ny*.69)
       const point=(j,q,ext=0)=>{
         const u=j/nz,v=q/ny
         let x=(u-.5)*w,y=origin+(hi-origin)*v,z=.297
         if(aperture){
           // Keep shared vertices between neighboring panels. Bend the
           // seams toward a diagonal slot, following the folded skin.
           const a=Math.max(0,1-abs(j-L)/L),b=Math.max(0,1-abs(j-M)/(nz-M))
           const seam=.401-.219*max(0,min(1,(j-W)/(M-W)))
           const top=.039*.5*ny/6
           const level=q<=V?q/V*seam:seam+top+(1-seam-top)*(q-V-1)/(ny-V-1)
           x+=a*(.4-level)*5.01-b*max(0,level-.17)*1.43
           y=origin+(hi-origin)*level+max(0,.41-u)*max(0,.38-level)*14.3
           z+=a*min(1,level*2.34)*2.38+b*max(0,1-abs(level-.271)*2.16)*1.31
         }
         return [x,y,z+ext]
       }
       for(let u=0;u<nz;u++)for(let v=0;v<ny;v++){
         if(slit(u,v))continue
         const bk=close&&rng()<.023,lit=close&&rng()<.065
         const e=bk?.079:.0
         const a=point(u,v,e),b=point(u+1,v,e),c=point(u+1,v+1,e),d=point(u,v+1,e)
         quad(a,b,c,d,lit?m.metal:m.net)
         const reveal=(A,B)=>{
            const back=P=>[P[0],P[1],.035]
            quad(A,B,back(B),back(A),m.black)

         }
         if(slit(u-1,v))reveal(a,d)
         if(slit(u+1,v))reveal(b,c)
         if(slit(u,v-1)||!v&&aperture)reveal(a,b)
         if(slit(u,v+1))reveal(c,d)
         if(close){
           const tin=([x,y,z],h)=>[x,y+h,z+.006]
           quad(tin(a,0),tin(b,0),tin(b,.019),tin(a,.019),0x7a7d7e)
           quad([a[0]+.024,a[1],a[2]+.009],[d[0]+.024,d[1],d[2]+.009],tin(d,0),tin(a,0),0x757976)
           if(bk)quad(a,b,[b[0],b[1]+.083,b[2]+.031],[a[0],a[1]+.083,a[2]+.031],iron)
         }
       }
       if(close&&!l){
         for(let n=0;n<Math.round(w/12);n++){
           const x=((n+.5)/Math.round(w/12)-.5)*w
           if(abs(x)<3&&i===1)continue
           for(let s of [-1,1])R(x,.034,.259,x+s*2.238,5.344,.374,.173,m.metal,7)
         }
         if(i===1)plaque(18,8.974,5.482,.98,6.4,.599)
       }
     }
   }
   if(m51&&!far)G(0,base,0,0,()=>{
     B(346.14,59.376,-1211.663,6.84,4.912,13.125,iron,.061)
     B(345.944,61.961,-1211.702,7.119,.249,13.349,steel,.061)
     R(346.71,61.8,-1208.68,346.71,65.069,-1208.68,.063,steel,6)
   })
 }
 function lafayette(){
   const p=feature(1008775),f=face(p,0),y=12.549
   deck(p,y-1.384,y+24.96,m.ash)
   G(f.x,y,f.z,f.ry,()=>{
     if(far)return
     for(let n=0;n<5;n++){
       const x=(n-2)*3.025
       for(let j=0;j<5;j++){
         const a=5.815+j*3.791
         B(x,a+1.261,.079,2.108,2.801,.157,iron)
         P(x,a+1.257,.166,1.969,2.64,m.glass)
         B(x,a-.176,.149,2.283,.16,.366,rose)
         if(close){
           P(x,a+1.302,.182,1.996,.049,iron)
           for(let s of [-1,1])P(x+s*.41,a+1.291,.189,.049,2.659,iron)
         }
       }
       B(x,2.204,.071,2.755,4.717,.132,dusk)
       if(n===2)doorSet(x,0,.199,2.381,3.529)
       else P(x,2.108,.154,2.529,3.731,m.glass)
       if(close)for(let s of [-1,1])B(x+s*1.426,2.37,.222,.161,4.78,.272,iron)
     }
     for(let Y of [4.527,5.096,23.984,24.88])B(0,Y,.227,15.837,.274,.588,brown)
     plaque(20,0,4.203,.367,4.075,.396)
     if(close)for(let j=0;j<28;j++)B((j-13.5)*.559,24.436,.346,.198,.569,.532,rose)
   })
 }
 function subwayIsland(){
   const throat=[[-1.36,-4.035],[1.36,-4.035],[1.36,3.178],[-1.36,3.178]].map(([x,z])=>offset(kiosk,x,z))
   const rings=[island,throat].map(path=>path.map(([x,z])=>new T.Vector2(x,z)))
   const all=island.concat(throat),faces=T.ShapeUtils.triangulateShape(rings[0],[rings[1]])
   // Clip against exactly the same terrain cells as the underlying city
   // pavement, so the apron follows the grade to both crossings.
   const xyz=[],ids=[],tc=[],gradeGrid=k.height?.polygon
   function emit(points){
     let n=xyz.length/3
     for(let i=0;i<points.length;i++){
       const [x,z]=points[i]
       xyz.push(x,grade(x,z)+.025,z)
       tc.push((.997*x+.071*z)/2.697,(.997*z-.071*x)/2.697)
       if(i>1)ids.push(n,n+i-1,n+i)
     }
   }
   for(let [a,b,c] of faces){
     let p=[all[a],all[c],all[b]]
     if(gradeGrid)gradeGrid(p,emit)
     else emit(p)
   }
   poly(xyz,ids,close?m.island:0x968e85,tc)
   if(!close)return
   // Preserve the existing tree survey and five racks. Low steel-edged
   // openings expose the tree roots without displacing any foot traffic.
   const grate=0x45403b
   for(const [x,z] of [[293.65,-1211.03],[296.47,-1208.5],[294.1,-1206.23],[295.16,-1203.59],[295.45,-1194.93],[296.76,-1191.16],[297.77,-1188.29],[301.79,-1206.7],[294.75,-1215.34],[304.96,-1200.37],[294.9,-1223.65],[295.89,-1219.98]]){
     G(x,grade(x,z),z,-.071,()=>{
       const r=x>300?.607:.783
       R(0,.015,0,0,.05,0,r,grate,18)
       R(0,.049,0,0,.059,0,r-.068,0x564334,18)
       for(let j=0;j<14;j++){
         const a=j*pi/7,s=sin(a),c=cos(a)
         R(s*(r-.043),.059,c*(r-.043),s*.293,.059,c*.293,.017,iron,4)
       }
     })
   }
   // Elliptical steel-bordered planting with a ribbon of slatted seats.
   const x=306.81,z=-1182.42
   G(x,grade(x,z),z,-.309,()=>{
     const pt=(a,r=0)=>[(1.31+r)*cos(a),(1.873+r)*sin(a)]
     const edge=Array.from({length:36},(_,j)=>pt(j*pi/18))
     roof(edge,.342,0x352e24)
     wrap(edge,w=>B(0,.19,0,w+.024,.359,.09,iron))
     for(let s of [-1,1]){
       for(let j=-8;j<8;j++){
         const a=(j+.5)*.137+(s<0?pi:0)
         const [u,v]=pt(a,.348),w=hypot(1.68*sin(a),2.221*cos(a))*.131
         G(u,.476,v,-a,()=>{
            B(0,0,0,.517,.063,w,tone([0x976647,0x936348,0xa07854,0x85583b]))
            B(-.017,-.062,0,.097,.076,w+.017,iron)
            if(j%3===0)B(0,-.245,0,.091,.406,.073,iron)
         })
       }
     }
     const green=m.plants??=perennials(k),points=[],indices=[],tx=[]
     for(let j=0;j<140;j++){
       const a=rng()*2*pi,r=.07+.916*Math.sqrt(rng()),[u,v]=pt(a)
       for(let t=0;t<4;t++){
         const q=t*1.57+j,d=.121+rng()*.183,h=.24+rng()*.452,dx=sin(q)*d,dz=cos(q)*d
         const first=points.length/3,bx=(t%2)*.5,bz=(j%2)*.5
         for(let p of [0,.53,1])for(let e of [-1,1]){
           points.push(u*r+dx*p*p+dz*e*.34,.333+h*p-.109*p*p,v*r+dz*p*p-dx*e*.34)
           tx.push(bx+.25+e*.244,bz+.013+p*.476)
         }
         for(let v of [first,first+2])indices.push(v,v+1,v+3,v,v+3,v+2)
       }
     }
     poly(points,indices,green,tx)
   })
 }
 function alamo(){
   // DOT conservation dimensions, March 2023. The six faces frame a
   // recessed circular opening split by the stepped seams of four plates.
   const [x,z]=cube
   G(x,grade(x,z),z,.278,()=>{
     B(0,.094,0,2.451,.165,2.451,0x29292a)
     B(0,.191,0,2.437,.032,2.437,0x3b3c3f)
     R(0,.178,0,0,.397,0,.206,iron,12)
     for(let s of [-1,1])for(let t of [-1,1])R(s*1.111,.206,t*1.11,s*1.111,.221,t*1.11,.036,steel,6)
     contact(0,.038,0,4.631,4.629)
     if(close)for(let i=0;i<4;i++){
        G(0,0,0,i*H,()=>{
           B(.004,.053,1.242,.853,.086,.081,0x2d2926)
           swatch('bronze',.002,.11,1.259,.79,.16,0,-.468)
        })
     }
     const rotation=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,1,1).normalize(),new T.Vector3(0,1,0)))
     rotation.setPosition(0,2.405,0)
     const d=cubeRig(k),tint=new T.Color()
     if(k.parent)bodies.set(k.parent,{d,drawn:0,parts:null})
     function panel(g,tone,pose){
        const attr=g.attributes
        if(!attr.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(attr.position.count*3),3))
        tint.set(tone)
        // Distinct burnished bevels and protected recesses survive a turn.
        const c=attr.color,n=attr.normal
        for(let i=0;i<c.count;i++){
           const a=abs(n.getX(i)),b=abs(n.getY(i)),v=abs(n.getZ(i))
           const f=a+b+v>1.29?1.81:n.getZ(i)<-.9?.847:1
           c.setXYZ(i,tint.r*f,tint.g*f,tint.b*f)
        }
        k.add(g,d.coat,pose)
     }
     const block=new T.BoxGeometry()
     panel(block,0x1b1e22,rotation.clone().scale(new T.Vector3(2.189,2.189,2.189)))
     if(!close)return
     // A shared quadrant is reused twenty-four times. Its inner circular
     // wall is real geometry, visible even at grazing angles.
     const shape=new T.Shape()
     shape.moveTo(.009,1.195);shape.lineTo(1.195,1.195);shape.lineTo(1.195,.009);shape.lineTo(.296,.009)
     for(let i=1;i<13;i++)shape.lineTo(.009+.287*cos(i*H/12),.009+.287*sin(i*H/12))
     shape.closePath()
     const g=new T.ExtrudeGeometry(shape,{depth:.135,bevelEnabled:true,bevelThickness:.007,bevelSize:.005,bevelSegments:1})
     for(let [rx,ry] of [[0,0],[0,H],[0,pi],[0,-H],[H,0],[-H,0]]){
       const norm=rotation.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0)))
       for(let n=0;n<4;n++){
         const q=norm.clone().multiply(new T.Matrix4().makeRotationZ(H*n))
         const pos=(x,y,z)=>q.clone().multiply(new T.Matrix4().makeTranslation(x,y,z))
          // A different setback on each axis tucks the rear edge of a
          // quadrant beneath its neighbor instead of doubling the steel.
          const edge=rx?.991:abs(ry)===H?1.006:1
          panel(g,n%2?0x404046:0x37373b,pos(0,0,n%2?1.077:1.024).scale(new T.Vector3(edge,edge,1)))
         if(n%2){
            panel(block,0x1d1f22,pos(.749,1.216,1.175).scale(new T.Vector3(.94,.028,.098)))
            panel(block,0x37373b,pos(.357,.549,1.222).scale(new T.Vector3(.012,.573,.009)))
         }
       }
     }
   })
 }
 function irt(){
   const ironBlue=0x355854,glaze=0x50766c,lintel=0x223939,cap=0x769185
   const back=-4.017,front=4.025,lantern=1.256
   G(kiosk.x,stairY,kiosk.z,kiosk.ry,()=>{
     // 19 short nosed steps and an enclosed landing underneath the
     // surveyed plaza. No claim to a model of the platform beyond it.
     const low=-steps*drop
     B(0,-.073,3.721,2.764,.146,1.188,m.stair)
     for(let j=0;j<steps;j++){
       const z=stairFront-j*tread,h=-j*drop
       B(0,h-drop-.084,z-tread*.5,2.664,.168,tread+.0001,close?m.stair:steel)
       if(close){
         B(0,h-.015,z+.024,2.61,.029,.051,0x9c9b92)
         B(0,h+.001,z+.061,2.605,.006,.016,j===0||j===steps-1?0xcfa238:0x3c4040)
       }
     }
     B(0,low-.124,(subEnd-4.126)*.5,2.683,.247,4.126+subEnd,steel)
     B(0,low*.5-.024,back+.052,2.714,-low+.268,.236,0x292e32)
     for(let s of [-1,1])B(s*1.369,low*.5-.002,-.42,.154,-low+.221,7.285,0xbbaf99)
     if(close){
       for(let s of [-1,1]){
         B(s*1.28,-.619,-.382,.063,.139,7.119,0x255546)
         B(s*1.283,-.784,-.383,.049,.04,7.128,0xb57932)
         for(let n=0;n<21;n++)B(s*1.288,-1.594,3.019-n*.337,.018,3.085,.009,0x857968)
         for(let n=0;n<13;n++)B(s*1.284,-.19-.232*n,-.406,.011,.01,7.002,0x8b877e)
         R(s*1.149,.912,3.721,s*1.149,.912,stairFront,.041,chrome,8)
         R(s*1.149,.912,stairFront,s*1.149,.912+low,subEnd,.041,chrome,8)
         R(s*1.149,.912+low,subEnd,s*1.149,.912+low,subEnd-.453,.041,chrome,8)
         for(let j=0;j<=steps;j+=4){
            let z=stairFront-j*tread,y=.882-j*drop
            R(s*1.149,y,z,s*1.149,y-.104,z,.025,steel,6)
            R(s*1.149,y-.104,z,s*1.361,y-.104,z,.025,steel,6)
         }
       }
       // Return wall, slatted steel gate and a warm light over the landing.
       B(0,low+1.232,-3.809,2.386,2.454,.133,ink)
       for(let n=-12;n<=12;n++)B(n*.089,low+1.165,-3.717,.032,2.299,.068,iron)
       for(let z of [.126,.857,2.21])B(0,low+z,-3.675,2.424,.069,.08,steel)
       B(0,low+2.559,-3.667,2.508,.398,.182,ink)
       label(26,0,low+2.557,-3.568,2.289,.336)
       B(0,-.25,-3.683,1.858,.062,.286,m.lit)
     }
     B(0,.473,back,2.782,1.016,.194,ironBlue)
     B(0,.983,back,2.934,.086,.23,glaze)
     B(0,.096,back,2.987,.161,.213,cap)
     const eave=z=>z<lantern?1.893+.161*(z-back):2.75
     for(let s of [-1,1]){
       const x=s*1.418
       B(x,.473,0,.194,1.037,8.163,ironBlue)
       B(x,.087,.019,.313,.169,8.296,cap)
       B(x,.993,0,.231,.122,8.137,glaze)
       B(x,.937,.003,.252,.031,8.154,lintel)
       B(x,.209,0,.233,.031,8.161,glaze)
       for(let z of [back,-1.37,lantern,front]){
          let h=z===front||z===lantern?3.252:eave(z)+.095
          B(x,h*.5,z,.152,h,.16,ironBlue)
          B(x,1.002,z,.201,.13,.227,glaze)
          B(x,h-.078,z,.224,.156,.232,glaze)
          if(close){
            for(let k=-1;k<=1;k++)B(s*1.511,h*.499,z+.042*k,.026,h-.397,.021,cap)
            B(x,.241,z,.246,.219,.203,ironBlue)
            if(z<lantern){
              R(x,h,z,x,h+.114,z,.041,glaze,6)
              S(x,h+.126,z,.061,.11,.064,ironBlue)
            }else{
              B(x,h-.185,z,.239,.139,.22,lintel)
              B(x,h-.247,z,.195,.066,.208,cap)
            }
          }
       }
       for(let j=0;j<9;j++){
         const a=j<6?back+j*(lantern-back)/6:lantern+(j-6)*(front-lantern)/3
         const b=j<6?a+(lantern-back)/6:a+(front-lantern)/3
         const p=(a+b)*.5,N=b-a
         if(close){
           B(s*1.522,.568,p,.054,.618,N-.136,lintel)
           B(s*1.555,.569,p,.032,.566,N-.187,glaze)
           B(s*1.574,.569,p,.019,.499,N-.256,ironBlue)
           if(j%3!==0)B(x,(eave(a)+.99)*.5,a,.081,eave(a)-.93,.071,0x2b3b39)
           if(j===7){
             B(s*1.588,.577,p,.014,.379,N-.249,ink)
             label(21,s*1.599,.576,p,N-.285,.296,s*H)
           }
         }
       }
       for(let [z,q] of [[back,lantern],[lantern,front]]){
          const Y=eave(z),V=q===lantern?1.893+.161*(q-back):2.75
          R(x,Y,z,x,V,q,.069,ironBlue,6)
          R(s*1.467,Y+.034,z,s*1.467,V+.034,q,.042,glaze,5)
          if(close)quad([x,1.043,z],[x,Y,z],[x,V,q],[x,1.043,q],m.veil)
       }
       // The enamel UPTOWN legend belongs on the two sides of the head.
       B(x,2.999,(front+lantern)/2,.127,.466,front-lantern,ironBlue)
       label(28,s*1.49,2.989,(front+lantern)/2,2.198,.39,s*H)
       B(x,3.255,(front+lantern)/2,.266,.132,3.026,glaze)
       B(x,3.167,(front+lantern)/2,.241,.041,3.068,lintel)
       if(close){
         for(let i=0;i<14;i++)B(s*1.563,3.242,1.378+i*.193,.047,.063,.068,cap)
         for(let i=0;i<7;i++)B(s*1.495,2.814,1.488+i*.393,.031,.041,.109,glaze)
       }
     }
     // Glazed rear gable and two sloped skylight planes. The ends of
     // each rafter land directly on the central ridge or the outer cornice.
     if(close){
       quad([-1.415,1.01,back],[1.415,1.01,back],[1.415,1.894,back],[-1.415,1.894,back],m.veil)
       poly([-1.415,1.894,back,1.415,1.894,back,0,2.315,back],[0,1,2],m.veil)
       for(let j=-2;j<=2;j++){
          B(.53*j,1.576,back,.074,1.17-abs(j)*.22,.089,iron)
          B(.53*j,.577,back-.111,.445,.535,.041,lintel)
          B(.53*j,.577,back-.137,.399,.482,.023,glaze)
       }
     }
     for(let s of [-1,1]){
        const h=z=>1.893+.161*(z-back)
        quad([1.424*s,h(back),back],[0,h(back)+.423,back],[0,h(lantern)+.423,lantern],[1.424*s,h(lantern),lantern],m.veil||glaze)
        R(0,h(back)+.432,back,1.47*s,h(back),back,.073,ironBlue,6)
        for(let n=0;n<=6;n++){
           let z=back+(lantern-back)*n/6
           R(1.426*s,h(z),z,0,h(z)+.427,z,.048,n%3===0?ironBlue:steel,5)
        }
     }
     R(0,2.322,back,0,3.164,lantern,.068,glaze,6)
     B(0,3.245,front,3.129,.181,.201,ironBlue)
     B(0,3.112,front,2.914,.071,.228,glaze)
     B(0,2.967,front,2.739,.315,.114,lintel)
     label(15,0,2.981,front+.061,2.119,.255)
     B(0,2.718,front,2.907,.113,.153,ironBlue)
     // Cast iron barrel, with raised scale courses and a ridge cap.
     const barrel=(i,z,r=0)=>[(1.535+r)*cos(i*pi/16),3.315+(.881+r)*sin(i*pi/16),z]
     for(let i=0;i<16;i++){
       let a=barrel(i,front+.105),b=barrel(i+1,front+.105),p=barrel(i,lantern-.118),q=barrel(i+1,lantern-.118)
       quad(a,p,q,b,i%2?ironBlue:0x3d6057)
       poly([0,3.311,a[2],...a,...b],[0,1,2],ironBlue)
       poly([0,3.311,p[2],...p,...q],[0,2,1],glaze)
       for(let [v,u] of [[a,b],[p,q]])R(...v,...u,.043,glaze,5)
       if(close){
         R(...barrel(i,front+.156,-.116),...barrel(i+1,front+.156,-.116),.018,cap,4)
         for(let j=0;j<11;j++){
           const z=lantern+.036+j*.245+(i%2?.106:0)
           const a=barrel(i+.16,z,.017),b=barrel(i+.84,z,.017),p=barrel(i+.48,z-.098,.033),q=barrel(i+.48,z+.098,.033)
           quad(p,b,q,a,glaze)
         }
       }
     }
     B(0,4.204,2.654,.106,.091,3.125,ironBlue)
     if(close)for(let j=-7;j<=7;j++){
       R(j*.189,3.247,front+.096,j*.189,3.247,front+.128,.035,glaze,7)
       R(j*.189,3.247,front+.127,j*.189,3.247,front+.144,.014,cap,6)
     }
     for(let z of [lantern-.062,front+.059])S(0,4.258,z,.083,.147,.084,glaze)
     // Shallow peaked glazed awning. The two side scrolls are clear of
     // the lettering and above the walking envelope.
     for(let s of [-1,1]){
        const edge=(a,z)=>[1.523*a*s,2.641-.209*a-.101*(z-front),z]
        quad(edge(0,front),edge(1,front),edge(1,5.415),edge(0,5.415),m.veil||glaze)
        for(let n=0;n<=3;n++)R(...edge(n/3,front),...edge(n/3,5.415),.035,ironBlue,5)
        R(...edge(0,5.415),...edge(1,5.415),.057,glaze,6)
        R(s*1.408,2.195,front+.03,s*1.408,2.382,5.12,.033,ironBlue,6)
        if(close)for(let i=0;i<15;i++){
           const pt=j=>[s*1.407,2.358+(.166-j*.009)*sin(j*.48),4.319+(.166-j*.009)*cos(j*.48)]
           R(...pt(i),...pt(i+1),.018,glaze,4)
        }
     }
     if(close){
       B(0,3.316,2.538,2.805,.088,2.72,0x213831)
       B(0,3.245,2.66,1.874,.063,.207,m.lit)
       B(0,2.316,-2.161,1.384,.052,.131,m.lit)
       label(14,0,.53,-3.914,1.915,.323)
     }
   })
 }
 // Lettering planes and pre-baked cabinet finishes share a single batch.
 const turn=new T.Euler(),size=new T.Vector3(),darkPool=new T.PlaneGeometry()
 function swatch(name,x,y,z,w,h,a=0,rx=0,rz=0,cut){
   if(!m.cabinet||!close)return
   const [U,V,L,D]=scraps[name],[ox,oy,dx,dy]=cut||[0,0,1,1]
   for(let i=0;i<4;i++)uv.setXY(i,(U+ox*L+(i%2?dx*L-2:2))/1024,1-(V+oy*D+(i>1?dy*D-2:2))/1280)
   mx.makeRotationFromEuler(turn.set(rx,a,rz,'YXZ')).scale(size.set(w,h,1)).setPosition(x,y,z)
   k.add(sheet,m.cabinet,mx)
 }
 function contact(x,y,z,w,d){
   if(!m.pool||!close)return
   k.add(darkPool,m.pool,mx.makeRotationX(-H).scale(size.set(w,d,1)).setPosition(x,y,z))
 }
 // Four seats around arcs on the long planter. Visitors use the same
 // ground height and direction as their individual wooden slats.
 function guest(x,z,yaw,h,pair=false,look=0){
   if(!close||!k.parent)return
   G(x,0,z,yaw,()=>{
     const a=k.frame().elements
     ;(k.parent.userData.diners??=[]).push([a[12],a[14],atan2(a[8],a[10]),a[13],h,pair,look,pair])
   })
 }
 function table(t,n){
   const red=[0xc53020,0xd13321,0xab241e,0xd54129][n%4],trim=0x741b13
   const base=grade(t.x,t.z)+.023
   G(t.x,base,t.z,t.ry,()=>{
     const bar=(x,y,z,X,Y,Z,r=.015,c=red)=>R(x,y,z,X,Y,Z,r,c,5)
     // Fold-flat French bistro tables with two interlocked supports.
     R(0,.723,0,0,.774,0,.431,red,close?18:8)
     if(close){
       contact(0,.014,0,3.07,1.712)
       R(0,.716,0,0,.733,0,.416,trim,15)
       for(let s of [-1,1]){
          bar(-.284,.019,-.227*s,.277,.727,-.177*s,.025)
          bar(.284,.019,-.254*s,-.277,.727,-.206*s,.025)
          bar(s*.29,.026,-.245,s*.29,.026,.267,.018,trim)
          bar(s*.267,.696,-.228,s*.267,.696,.223,.019)
       }
       bar(0,.391,-.29,0,.391,.29,.021,trim)
     }else B(0,.367,0,.09,.739,.11,trim)
     const a0=[-.091,.112,.056,.175,-.126,.132,-.067,.091,.136][n]
     for(let s of [-1,1]){
       const v=s>0?.119:-.033,A=-s*H+a0
       G(s*.827,0,v,A,()=>{
         if(!close){
           B(0,.433,0,.424,.059,.418,red)
           B(0,.706,-.197,.419,.38,.056,red)
           return
         }
         // Curved seat strips, back rest and rubber-capped crossing feet.
         for(let i=-2;i<=2;i++){
            const h=.423+.0044*i*i
            B(0,h,.081*i,.449,.038,.067,red,0,-i*.088)
         }
         for(let i=0;i<2;i++){
            const z=-.217-i*.023
            B(0,.691+i*.108,z,.263,.072,.023,red,0,-.172)
            for(let p of [-1,1])B(.174*p,.691+i*.108,z+.011,.112,.073,.023,red,-p*.212,-.172)
         }
         for(let p of [-1,1]){
            const x=.188*p
            bar(x,.025,.202,x,.417,-.164,.018)
            bar(x*.841,.031,-.216,x*.841,.411,.172,.018)
            bar(x,.394,-.154,x,.821,-.237,.017)
            bar(x,.383,-.167,x,.396,.197,.014)
            bar(.157*p,.024,-.215,.157*p,.052,-.189,.024,iron)
            bar(x,.018,.202,x,.051,.172,.023,iron)
         }
         for(let d of [-1,1])bar(-.177,.094,d*.144,.177,.094,d*.144,.014)
         const seat=t.guests===2||t.guests&&(s<0)===(n%2===0)
         if(!seat)return
         guest(0,0,0,.445,t.guests===2,-a0+s*.095)
       })
       if(!close||s>0&&t.guests<2||!t.guests)continue
       const X=.246*s,Z=.064*n%.14-.04
       if(n%3===1&&s<0){
          R(X,.775,Z,X,.79,Z,.109,cream,10)
          R(X,.787,Z,X,.836,Z,.086,0xb47b3c,8)
          R(X,.829,Z,X,.849,Z,.081,0xefe1ca,8)
          R(X,.842,Z,X,.884,Z,.083,0xd5934c,8)
       }else{
          R(X,.777,Z,X,.901,Z,.052,0xe67323,7)
          R(X,.89,Z,X,.912,Z,.058,m.white,8)
          R(X,.902,Z,X,.927,Z,.051,ink,8)
          swatch('mud',X,.834,Z+.055,.069,.088)
       }
     }
     if(!t.sun)return
     const pitch=[0,.232,.374,.179][n%4],cloth=[0xd8ccb3,0xefe5d4,0xe9dfc5,0xe5ddc9]
     R(0,.039,0,0,2.863,0,.025,iron,8)
     R(0,.021,0,0,.119,0,.315,iron,12)
     G(0,0,0,pitch,()=>{
       const p=(i,r,y)=>[r*cos(i*pi/4),y,r*sin(i*pi/4)]
       for(let i=0;i<8;i++){
         const a=p(i,1.368,2.24),b=p(i+1,1.368,2.24)
         const u=p(i,.677,2.483),v=p(i+1,.677,2.483)
         const e=p(i,.038,2.806),f=p(i+1,.038,2.806)
         const col=cloth[(i+n)%4]
         quad(b,a,u,v,col);quad(v,u,e,f,col)
         quad(b,p(i+1,1.368,2.091),p(i,1.368,2.091),a,cloth[(i+n+1)%4])
         if(close){
           quad(a,b,p(i+1,.672,2.463),p(i,.672,2.463),0xc9bca2)
           quad(p(i,.672,2.463),p(i+1,.672,2.463),f,e,0xdaceb6)
           quad(p(i,1.358,2.099),p(i+1,1.358,2.099),b,a,0xcfc2ab)
           R(0,2.811,0,...u,.013,chrome,4)
           R(...u,...a,.016,0x6b604b,5)
           R(0,2.064,0,...u,.012,steel,5)
         }
       }
       if(close)R(0,2.791,0,0,2.847,0,.054,iron,8)
     })
   })
 }
 function cafe(){
   const steelRed=0x87391e,seam=0x401f14,black=0x1e1c1a,elm=0x966240,dull=0xaf9a83,white=0xece4d7
   G(plate.x,grade(plate.x,plate.z)+.023,plate.z,plate.ry,()=>{
      // The rear folds into two angled returns to leave a clear strip
      // along the branch façade. The public side faces the Cube.
      roof(foot,.034,black);roof(foot,2.571,seam)
      wrap(foot,(w,i)=>{
         B(0,.117,0,w+.017,.218,.139,black)
         B(0,2.864,0,w+.093,.655,.143,steelRed)
         B(0,3.202,0,w+.171,.117,.226,seam)
         B(0,2.559,0,w+.14,.091,.279,seam)
         if(i)B(0,1.366,0,w+.063,2.385,.117,steelRed)
         if(!close)return
         if(i){
            swatch('rust',0,1.394,.072,w-.021,2.294)
            swatch('rust',0,2.842,.095,w-.017,.602)
            if(w>1.72){
               swatch('neon',0,2.872,.124,1.38,.46)
               swatch(i===3?'market':'drink',0,1.626,.086,i===3?2.21:.923,i===3?.817:1.313)
               for(let x of [-.5,.5])B(x,.641,.094,.097,.489,.059,seam)
               if(i===3)for(let p=0;p<8;p++)B(0,.431+p*.088,.102,1.236,.052,.059,seam,0,-.372)
            }
         }
         B(-w*.5+.041,1.375,.072,.082,2.452,.109,seam)
      })
      roof(foot,3.208,steel)
      B(-.614,3.316,-.254,1.011,.317,.83,steel)
      B(.06,.575,1.005,4.78,.934,.291,steelRed)
      B(.01,1.07,1.113,4.851,.091,.337,chrome)
      B(0,1.792,-.629,4.267,1.884,.338,black)
      if(!close)return
      phases(function hatch(){
        contact(0,.016,0,6.65,3.716)
        for(let j=0;j<7;j++)B(-.62,3.237+.036*j,.182,.854,.015,.063,iron)
        for(let j=0;j<3;j++)B(.467+.408*j,3.257,-.657,.179,.163,.471,steel)
        for(let j=0;j<2;j++){
           swatch('rust',(j-.5)*2.38,.59,1.169,2.364,.779,0,0,0,[0,0,1,.711])
           swatch('rust',(j-.5)*2.4,2.873,1.263,2.396,.513,0,0,0,[0,.274,1,.448])
        }
        swatch('neon',0,2.891,1.282,1.596,.498)
        B(0,2.408,1.035,4.326,.201,.337,black)
        swatch('plate',.066,2.421,1.217,2.172,.212)
        for(let x of [-2.381,-1.39,1.489,2.378]){
           B(x,1.834,1.096,.097,1.519,.298,seam)
           B(x,1.857,1.246,.027,1.447,.043,elm)
        }
        for(let a of [-1,1]){
           B(a*1.921,1.783,1.031,.853,1.365,.289,steelRed)
           swatch('rust',a*1.919,1.782,1.188,.832,1.362)
        }
        swatch('menu',-1.911,1.824,1.206,.68,1.183)
        swatch('mud',1.979,2.04,1.218,.43,.507)
        swatch('letter',1.946,1.457,1.207,.287,.363)
        B(.014,1.07,.969,2.713,.091,.381,chrome)
        B(.031,2.289,.917,2.719,.044,.174,m.lit)
        B(.046,2.491,1.441,3.113,.073,.744,steelRed,0,.088)
        for(let a of [-1,1]){
           R(a*1.487,2.99,1.236,a*1.483,2.487,1.761,.017,iron,6)
           B(.382*a,.571,1.194,.052,.856,.047,seam)
        }
        for(let j=0;j<3;j++){
           const x=.928*(j-1)
           B(x,.617,1.181,.79,.044,.064,dull)
        }
        // The register stops short of the cashier's right-hand target.
        B(.511,1.137,1.116,.21,.058,.195,black)
        B(.511,1.257,1.124,.293,.207,.049,ink,0,-.297)
        swatch('mud',.51,1.27,1.158,.172,.147,0,-.297)
        B(-.574,1.317,-.399,3.244,.627,.173,elm)
        B(-.241,2.108,-.421,3.731,.051,.231,elm)
        for(let i=0;i<19;i++){
           const x=-1.878+.182*i
           R(x,2.147,-.395,x,2.316,-.395,.063,i%3?cream:wood,6)
           R(x,2.297,-.395,x,2.331,-.395,.067,i%2?ink:iron,6)
        }
        for(let i=0;i<2;i++)swatch('menu',.95-i*2.031,1.761,-.422,.49,.713)
        if(k.night)k.night.light?.(0,2.497,1.432,0xffae69,.72,'globe')
      },function bakery(){
        const silver=0xc1beb2,chestnut=0xa75b23
        B(-.853,1.169,1.052,.896,.132,.43,iron)
        for(let s of [-1,1]){
           B(-.867+s*.439,1.434,1.224,.025,.453,.045,silver)
           B(-.867+s*.438,1.433,.828,.026,.439,.047,silver)
        }
        B(-.864,1.679,1.025,.919,.058,.444,dull)
        if(m.veil)P(-.864,1.436,1.227,.858,.417,m.veil)
        B(-.869,1.654,1.199,.856,.02,.036,m.lit)
        for(let i=0;i<2;i++){
           const y=1.246+i*.195
           B(-.859,y,1.04,.864,.029,.366,silver)
           for(let j=0;j<4;j++){
              const x=-1.172+.201*j
              R(x,y+.017,1.032,x,y+.096,1.032,.079,i?chestnut:0xf1c45b,8)
              R(x,y+.091,1.032,x,y+.121,1.032,.065,i?0xedab40:white,7)
              R(x,y+.119,1.032,x,y+.14,1.032,.034,i?wood:0xaf2022,7)
           }
        }
        // A stack of take-away cups on the counter, and the grinder.
        for(let i=0;i<3;i++){
           const x=1.037+i*.142
           for(let j=0;j<5+i;j++){
              const h=1.117+j*.042
              R(x,h,.918,x,h+.056,.918,.06,0xec6923,7)
              R(x,h+.041,.918,x,h+.052,.918,.066,white,7)
           }
        }
        B(.931,1.307,.481,.437,.369,.343,silver)
        B(.933,1.476,.541,.481,.057,.371,black)
        R(.93,1.51,.473,.93,1.679,.473,.159,wood,9)
        R(.93,1.672,.473,.93,1.697,.473,.169,black,9)
        for(let a of [-1,1])R(.942+a*.119,1.251,.649,.942+a*.119,1.251,.711,.045,iron,6)
        swatch('drink',1.7,.619,1.185,.512,.683)
      })
   })
 }
 // Elliptical fields of porous granite meet the existing broad concrete
 // flags. Clip every band on the same grade grid as the sidewalks and
 // leave a continuous concrete crossing between the two fields.
 function squareInlays(){
   if(!close)return
   const trim=0x807469
   const patch=(x,z,rx,rz,theta,scale)=>{
      const f=stance(x,z,theta),N=56,grid=k.height?.polygon
      const pt=(i,d)=>offset(f,(rx-d)*cos(2*pi*i/N),(rz-d)*sin(2*pi*i/N))
      function field(d,w,tint){
         const points=[],indices=[],uv=[]
         function emit(poly){
            if(poly.length<3)return
            const m=points.length/3
            for(let i=0;i<poly.length;i++){
               const [u,v]=poly[i]
               const [U,V]=local(f,u,v)
               points.push(u,grade(u,v)+.022,v)
               uv.push(U/scale,V/scale)
               if(i>1)indices.push(m,m+i-1,m+i)
            }
         }
         for(let i=0;i<N;i++){
            const p=[pt(i+1,d),pt(i,d)]
            if(w)p.push(pt(i,d+w),pt(i+1,d+w))
            else p.push([x,z])
            if(grid)grid(p,emit)
            else emit(p)
         }
         poly(points,indices,tint,uv)
      }
      field(0,.066,trim)
      field(.066,.23,0xb2a494)
      field(.296,.04,0x746a63)
      field(.336,0,m.island)
      for(let i=0;i<N;i++){
         const [u,v]=pt(i,.073),[a,b]=pt(i,.289)
         R(u,grade(u,v)+.022,v,a,grade(a,b)+.022,b,.006,0x685e56,4)
      }
   }
   patch(302.048,-1149.254,9.441,4.11,-.022,2.537)
   patch(303.429,-1138.719,13.432,5.32,.037,3.201)
 }
 function ribbon(){
   const a=timber
   G(a.x,grade(a.x,a.z)+.023,a.z,a.ry,()=>{
     // The tapered rail and backless seat meet over a dark metal skirt.
     const pt=(a,r=0)=>[(1.335+r)*cos(a),(1.864+r)*sin(a)]
     const edge=Array.from({length:36},(_,i)=>pt(-i*pi/18))
     roof(edge,.332,0x362817)
     wrap(edge,w=>B(0,.131,0,w+.021,.443,.092,iron))
     for(let i=0;i<42;i++){
       const u=i*2*pi/42,[x,z]=pt(u,.339)
       const w=hypot(1.674*sin(u),2.203*cos(u))*.145
       G(x,.446,z,-u,()=>{
         const color=[0x88523a,0x9d6a42,0x835031,0x9c653a,0x9b6241][i%5]
         B(0,0,0,.571,.071,w,color)
         if(close){
            B(-.088,-.092,0,.127,.114,w+.028,iron)
            if(i%4===0)B(0,-.259,0,.11,.415,.133,iron)
         }
       })
       if(i===16||i===23||i===1)guest(x,z,H-u,.481)
     }
     if(!close)return
     contact(0,.014,0,4.941,5.536)
     const green=m.plants??=perennials(k),points=[],tri=[],uv=[]
     const r=k.rng(8707)
     for(let i=0;i<126;i++){
       const [u,v]=pt(r()*2*pi),d=.06+.873*Math.sqrt(r()),h=.21+r()*.463
       for(let t=0;t<3;t++){
         const a=(t+i*.396)*2*pi/3,w=.156+r()*.077,m=i%4
         const first=points.length/3,c=cos(a),s=sin(a)
         for(let p of [0,.53,1])for(let e of [-1,1]){
            points.push(u*d+p*p*w*c+e*w*s*.486,.322+h*p-.091*p*p,v*d+p*p*w*s-e*w*c*.486)
            uv.push(m%2*.5+.25+e*.241,Math.floor(m/2)*.5+.011+p*.478)
         }
         for(let j of [first,first+2])tri.push(j,j+1,j+3,j,j+3,j+2)
       }
     }
     poly(points,tri,green,uv)
   })
 }
 function plaza(){
   if(far)return
   if(close){
      phases(function islandPavers(){islandStone(k,m)})
      // The café cabinet was prepared before the first stone elevation.
   }
   phases(subwayIsland,alamo,irt,plantedBasins,squareInlays,ribbon,cafe,
      ...harvest.map((t,n)=>function bistroSet(){table(t,n)}))
 }
 function plantedBasins(){
   if(close){
     // Shallow planted basins on the former diagonal roadbed, north of
     // 445 Lafayette. The existing mapped street trees remain untouched.
     m.plants??=perennials(k)
     for(let [x,z,a] of planters){
       G(x,grade(x,z),z,a,()=>{
         B(0,.08,0,1.356,.391,3.674,iron)
         B(0,.261,0,1.503,.396,3.746,m.stair)
         B(0,.457,0,1.332,.047,3.559,0x322a1e)
         for(let s of [-1,1]){
           B(s*.706,.459,0,.134,.092,3.79,0xa79786)
           B(0,.452,s*1.824,1.278,.103,.152,0xa89483)
           for(let j of [-1,1])P(s*.756,.242,j*.887,.011,.318,steel,s*H)
         }
         const pt=[],index=[],uv=[],blades=[],tri=[]
         function sprig(u,v,l,w,d,A,i){
           const c=cos(A),s=sin(A),start=pt.length/3
           for(let j=0;j<3;j++){
             const t=j*.5,r=d*t*t
             for(let side of [-1,1]){
               pt.push(u+c*r-s*w*side,.438+l*t-.09*d*t*t,v+s*r+c*w*side)
               uv.push(i%2*.5+.25+side*.243,Math.floor(i/2)*.5+.006+t*.488)
             }
             if(j){
               const x=start+(j-1)*2
               index.push(x,x+1,x+3,x,x+3,x+2)
             }
           }
         }
         for(let j=0;j<53;j++){
           const u=(rng()-.5)*1.179,v=(rng()-.5)*3.327,shade=rng()<.29?2+Math.floor(rng()*2):Math.floor(rng()*2)
           for(let h=0;h<4;h++){
             const a=(h+rng())*H,l=.311+rng()*.269+shade*.027
             sprig(u,v,l,.162+rng()*.092,.141+rng()*.19,a,h<2?shade:rng()>.5?0:1)
           }
         }
         poly(pt,index,m.plants,uv)
         for(let c of [0x7c883d,0xb1a94c,0x4c682b,0x899355]){
           blades.length=0;tri.length=0
           for(let j=0;j<13;j++){
             const x=(rng()-.5)*1.216,z=(rng()-.5)*3.461
             for(let n=0;n<11;n++){
               const a=pi*2*rng(),r=.09+.29*rng(),w=.011+.007*rng(),i=blades.length/3
               const h=.439+rng()*.506,X=r*cos(a),Z=r*sin(a)
               for(let t of [0,.54])for(let s of [-1,1]){
                 blades.push(x+X*t*t+s*w*sin(a),.447+t*h,z+Z*t*t-s*w*cos(a))
               }
               blades.push(x+X,.438+h-r*.574,z+Z)
               tri.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)
             }
           }
           poly(blades,tri,c)
         }
       })
     }
   }
 }
 function forecourt(){
   if(far)return
   const planes=[]
   for(let [j,[x,z]] of bankRow.entries()){
      const y=grade(x,z)
      planes.push([x,y,z,7.56+.41*sin(j*3.81),2.55+.29*sin(j*6.1),.301,6,1.738*j])
      if(close)G(x,y,z,.361,()=>{
        B(0,-.037,0,1.728,.142,1.728,0x5c5955)
        B(0,.019,0,1.61,.051,1.61,0x383637)
        for(let s of [-1,1])for(let q=0;q<14;q++)B((q-6.5)*.11,.046,s*.469,.043,.019,.615,iron)
        for(let a of [-1,1])for(let b of [-1,1]){
           R(.256*a,.038,.256*b,.256*a,.669,.256*b,.027,iron,6)
           if(b>0)for(let t of [.246,.608])R(.256*a,t,.256*b,.256*a,t,-.256*b,.017,steel,5)
           if(a>0)for(let t of [.248,.611])R(.256*a,t,.256*b,-.256*a,t,.256*b,.016,steel,5)
        }
      })
   }
   k.world?.motion?.t?.planted?.(planes,{name:'Astor Place'})
 }
 if(close)astorCabinet(k,m,phases)
 phases(forecourt,publicLibrary,lafayette,stoneHall,
   function glassTower(){offices(1087152)},
   function fiftyOneAstor(){offices(1089443)},
   function cooperSquare(){offices(1006642)},
   service,plaza)
}
})()

