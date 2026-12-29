// West 53rd and the Abby Aldrich Rockefeller Sculpture Garden.
// Dimensions in metres, relative to each BIN group. See research/moma.md.
;(()=>{
'use strict'
const L=window.Landmarks||={},S=[-1,1],{abs,cos,sin,min,max,round,PI,hypot,atan2}=Math,Q=PI/2
const ink=0x20272b,black=0x111517,dark=0x454947,steel=0xa2a9aa,silver=0xd6d7cf,plaster=0xf6f4ed,
 marble=0xd1cec6,stone=0xaaa292,roof=0x69696a,seal=0x22333b,brass=0xb69965,bronze=0x665449,
 walnut=0x855b3b,oak=0xc39764,red=0xcd3625,leaf=0x455c36
function mark(name,ids,lon,lat,w,depth,h,model,extra={}){
 const bins=ids.map(String)
 L[name]={bins,north:28.6,lon,lat,w,depth,h,...extra,...(extra.block?{ignoreBins:bins}:{}),
   build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>model(tools(k,b,lod)))}
 }
}
// Paint the long enamel sign on the existing museum lettering page.
// The strokes narrow unevenly and curve outwards at the feet.
function metroLetter(c,xx,yy){
 const forms={
   M:[34,[1,50,6,3,16,32,27,2,31,50]],E:[25,[24,2,4,5,4,46,24,50],[5,25,19,23]],
   T:[27,[1,7,13,3,26,4],[13,5,13,38,16,50]],
   R:[29,[5,50,4,4],[4,5,15,3,23,9,24,16,20,22,6,26,15,27,25,49]],
   O:[28,[13,2,20,5,24,12,25,27,22,41,17,48,11,49,6,44,3,32,4,14,8,6,13,2]],
   P:[26,[6,50,4,4,13,2,21,8,23,18,19,24,5,27]],
   L:[24,[3,3,5,45,22,50]],I:[9,[4,2,5,49]],
   A:[29,[2,50,9,17,15,1,19,14,26,50],[8,29,22,30]],
   N:[28,[4,50,5,4,13,21,23,50,24,2]]
 }
 c.save();c.translate(xx+21,yy+9);c.strokeStyle='#243d31';c.fillStyle='#243d31'
 c.lineCap='round';c.lineJoin='round';c.lineWidth=4.63
 for(const letter of 'METROPOLITAIN'){
   const [w,...paths]=forms[letter]
   for(const q of paths){
     c.beginPath();c.moveTo(q[0],q[1])
     for(let j=2;j<q.length-2;j+=2)c.quadraticCurveTo(q[j],q[j+1],(q[j]+q[j+2])*.5,(q[j+1]+q[j+3])*.5)
     c.lineTo(q.at(-2),q.at(-1));c.stroke()
     if(q[1]>=46){c.beginPath();c.arc(q[0],q[1],3.4,0,2*PI);c.fill()}
   }
   c.translate(w+11.9,0)
 }
 c.restore()
}
function tools(k,b,lod){
 const d=window.CityTowerKit(k,lod),{T,B,G,P,R,skin,near,mid}=d
 const a=k.shared.moma||={},r=k.rng(+b.id),F=k.sphere
 const bright=a.bright||=new T.MeshBasicMaterial({color:0xfff3dd})
 const glass=a.glass||=new T.MeshStandardMaterial({color:0xb0d1d8,opacity:.19,transparent:true,depthWrite:false,
   roughness:.14,metalness:.28,side:T.DoubleSide,forceSinglePass:true})
 const M=new T.Matrix4(),V=T.Vector3
 function grade(x,z){
   if(!k.height)return 0
   return k.height(b.x+x*cos(b.ry)+z*sin(b.ry),b.z+z*cos(b.ry)-x*sin(b.ry))-k.height(b.x,b.z)
 }
 // One lettering atlas serves the whole cluster including the numbered doors.
 function type(txt,x,y,z,w,h,yaw=0,neg=false){
   if(!mid)return
   if(!a.letters){
    const signs=['MoMA','!MoMA','!SCULPTURE GARDEN','Tickets     /     Information','Sculpture Garden   →',
      'M U S E U M   T O W E R','!T H E   M U S E U M   O F   M O D E R N   A R T','THE MODERN',
      'EDUCATION   /   LIBRARY','Tickets','Members','31 WEST 52ND','MoMA Design Store','BACCARAT','51 W 52',
      '9 - 11','5','7','13','15','!Information','!Membership','!Design Store','!EXIT   /   West 54 Street','!Café',
      'Audio Guide','!Today at MoMA','!1   Galleries','!METROPOLITAIN','!Sculpture Garden','31 W 52','PARK']
    const map=k.tex(1024,1280,(c,W,H)=>{
      a.letters=new Map()
      signs.forEach((title,i)=>{
       const logo=i<2,hh=logo?193:71,yy=logo?0:193+Math.floor((i-2)/2)*hh,xx=(i%2)*512
       const txt=title.replace(/^!/,'')
       a.letters.set(title,[xx,yy,hh])
       if(txt==='METROPOLITAIN'){metroLetter(c,xx,yy);return}
       c.save()
       c.fillStyle=title.startsWith('!')?'#181a1b':'#f7f7ee'
       c.textAlign='center';c.textBaseline='middle';c.translate(xx+256,yy+hh*.53)
       c.font=logo?'900 198px Arial':'bold 65px Arial'
       c.scale((512-20)/c.measureText(txt).width,1);c.fillText(txt,0,0)
       c.restore()
      })
    })
    a.signage=new T.MeshBasicMaterial({alphaTest:.38,map})
   }
   const [u,v,hh]=a.letters.get((neg?'!':'')+txt)
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let i=0;i<4;i++)uv.setXY(i,(u+3+506*uv.getX(i))/1024,1-(v+3+(hh-6)*(1-uv.getY(i)))/1280)
   k.add(g,a.signage,M.makeRotationY(yaw).setPosition(x,y,z))
 }
 function screen(x,z,angle,w,lo,hi,n,clear=false,col=steel){
   G(x,0,z,angle,()=>{
     P(0,(lo+hi)/2,0,w,hi-lo,clear?(clear.isMaterial?clear:glass):skin('crystal'))
     if(!mid)return
     for(let i=0;i<=n;i++){
       let u=w*(i/n-.5)
       B(u,(lo+hi)/2,.021,.067,hi-lo,.119,col)
       if(near&&clear)for(let y of [lo+.4,hi-.36])B(u,y,.109,.155,.079,.095,silver)
     }
     for(let y of [lo,hi])B(0,y,.036,w,.122,.143,col)
   })
 }
 function span(x1,z1,x2,z2,y,h,t,col){
    B((x1+x2)/2,y,(z1+z2)/2,hypot(x2-x1,z2-z1),h,t,col,atan2(z1-z2,x2-x1))
 }
 function art(kind,x,y,z,w,h,yaw=0){
   if(!near)return
   if(!a.art)return k.sharedSheets('momaDesignArt',(k,phase,texture,raster)=>{
    const paint=k.rng(77204)
    const map=texture(1024,768,c=>{
      const palette=['#1d1c1d','#f3ad13','#bb4330','#044f7f','#fbede3','#51428d','#58a49e','#d97471']
      for(let j=0;j<6;j++)phase(function printPanel(){
       c.save();c.translate((j%3)*340,Math.floor(j/3)*384)
       c.beginPath();c.rect(0,0,340,384);c.clip()
       c.fillStyle=palette[(j+3)%8];c.fillRect(0,0,340,384)
       for(let i=0;i<18;i++){
        c.save();c.translate(paint()*340,paint()*384)
        c.fillStyle=palette[(i*3+j)%8]
        c.rotate((j%2?i*.13:0)+j*.133)
        if(j%3===0||paint()<.28){c.beginPath();c.arc(0,0,20+paint()*75,0,2*PI);c.fill()}
        else c.fillRect(-60,-60,8+paint()*115,26+paint()*158)
        c.restore()
       }
       for(let i=0;i<4700;i++){c.fillStyle=i%2?'#26252719':'#fcfff619';c.fillRect(paint()*340,paint()*384,1,2)}
       c.restore()
       raster(c)
      })
    })
    return new T.MeshStandardMaterial({map,roughness:.64,emissiveMap:map,emissive:0x887f78})
   },()=>{
     a.art=k.shared.momaDesignArt
     art(kind,x,y,z,w,h,yaw)
   })
   G(x,y,z,yaw,()=>{
    B(0,0,0,w+.08,h+.08,.084,ink)
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,((kind%3)*340+4+332*uv.getX(i))/1024,(1-Math.floor(kind/3)+.01+.98*uv.getY(i))/2)
    k.add(g,a.art,M.makeTranslation(0,0,.047))
    B(w*.5+.31,.3-h*.5,.01,.35,.20,.032,plaster)
    for(let j=0;j<3;j++)B(w*.5+.29,.35-h*.5-j*.026,.031,.19+j*.021,.008,.008,dark)
   })
 }
 function entry(x,z,yaw,w,lo,hi){
   G(x,lo,z,yaw,()=>{
    const h=hi-lo
    if(h>3.3)screen(0,0,0,w,3.23,h,round(w/1.8),true)
    for(let s of S){
      const l=(w-3.82)*.5
      if(l>.1)screen(s*(l*.5+1.91),0,0,l,0,3.23,max(1,round(l/1.7)),true)
      B(s*1.89,1.61,0,.09,3.22,.24,ink)
      if(near)for(let t of S){
        B(s*1.92,1.53,t*.137,.085,3.06,.057,steel)
        R(s*1.86,.78,t*.23,s*1.86,1.76,t*.23,.021,silver,7)
        for(let y of [.88,1.61])R(s*1.86,y,t*.23,s*1.9,y,t*.13,.023,steel,6)
      }
    }
    B(0,3.172,.013,4.1,.163,.27,steel)
    B(0,3.054,0,.228,.076,.193,black)
    B(0,.012,0,3.77,.024,.32,steel)
   })
 }
 Object.assign(d,{r,F,a,M,V,grade,art,entry,screen,span,type,bright,glass})
 return d
}
// Long view east across both pools. Keep the two paths through the
// north gate, the west gallery exit and both marble crossings continuous.
const pool=[[48.9,73.28,-32.697,-28.737,56.5],[76.876,91.506,-32.697,-28.737,81.437]]
const gardenBeds=[
 [40.482,44.837,-38.664,-34.173],[41.422,45.163,-25.368,-22.281],
 [49.027,54.779,-27.662,-23.456],[48.317,63.417,-41.63,-37.093],
 [52.443,55.114,-34.384,-33.382],[58.121,65.558,-34.311,-33.478],
 [61.523,68.887,-27.658,-23.211],[70.411,75.936,-41.221,-36.922],
 [73.381,76.736,-33.647,-27.344],[81.963,86.478,-27.74,-24.012],
 [84.867,90.331,-38.829,-34.526],[91.498,94.332,-26.013,-21.573],
 [40.223,62.149,-20.341,-19.243],[68.131,88.211,-20.387,-19.182]
]
// x, z, stem diameter, height, crown radius, tree family
const gardenPlants=[
 [41.778,-36.514,.211,8.807,3.367,1],[44.151,-37.296,.218,9.833,2.411,3],
 [43.116,-23.625,.17,8.121,2.701,1],[50.419,-25.913,.234,9.638,3.139,3],
 [52.835,-24.719,.173,8.023,2.903,3],[49.863,-38.761,.247,10.139,3.867,1],
 [55.821,-39.625,.326,14.141,4.926,1],[61.438,-39.024,.242,12.731,4.216,1],
 [63.923,-24.888,.167,8.589,3.111,3],[67.493,-25.942,.182,7.246,2.644,1],
 [72.89,-38.986,.169,7.813,2.659,1],[74.948,-31.482,.229,8.941,3.376,3],
 [74.652,-28.416,.194,7.336,2.797,3],[83.964,-25.337,.22,9.774,3.748,1],
 [86.237,-36.393,.317,11.967,4.74,1],[89.761,-37.13,.241,10.757,3.481,3],
 [92.982,-23.391,.153,7.192,2.447,3]]
const plinths=[[49.148,-33.66,2.174,1.439],[59.797,-25.294,2.523,2.477],[78.488,-38.367,2.941,2.296],
 [88.822,-25.779,2.127,2.612],[65.533,-39.518,1.742,1.999],[71.43,-23.328,1.938,1.836],[92.774,-30.377,1.886,1.897]]
const terrace=[[48.209,-23.183],[58.336,-22.351],[72.693,-26.686],[80.914,-36.628],[88.937,-22.66],[42.666,-32.319]]
const seats=[[43.423,-39.761,4.812],[53.996,-21.62,4.216],[60.193,-42.311,4.26],[77.056,-21.342,4.08],
 [82.285,-39.966,3.891],[90.443,-39.497,4.9],[62.144,-22.13,3.639]]
const wireSeats=[[55.143,-27.798,.276],[58.163,-27.63,-.184],[60.063,-27.62,.173],[62.656,-28.157,-.109],
 [53.581,-28.184,-.218],[63.467,-28.145,.207],[59.171,-33.092,3.149],[61.526,-33.082,3.435],
 [78.841,-27.756,-.127],[79.821,-27.829,.169],[80.443,-27.849,.049],[83.142,-33.6,3.294],[84.064,-33.59,3.011],
 [49.862,-36.534,.064],[50.673,-36.562,-.041],[51.563,-36.618,.176]]
const inside=(x,z,x0,x1,z0,z1,p=.22)=>x>x0-p&&x<x1+p&&z>z0-p&&z<z1+p
const inBox=(x,z,c,d,w,h)=>inside(x,z,c-w/2,c+w/2,d-h/2,d+h/2)
// The 53rd Street axis continues straight to 54th. The west half opens
// through the suspended stair, the atrium and a shop a level below grade.
// All clear widths, furniture and landings use the same local metres here.
const floors=[-4.341,.208,6.248,11.743,17.229,22.751,28.217]
const tops=[-.116,5.912,11.416,16.897,22.425,27.887,34.954]
const XI=-51.782,XW=-39.049,XR=15.584,XG=38.244
const ZS=15.947,ZE=12.994,ZN=-44.414,NW=-13.731,GN=-18.373
const shell=[XW,XR,ZN,ZS],projects=[XI,XW,NW,ZS],annex=[XR,XG,ZN,GN]
const atrium=[-3.279,13.213,-22.541,-4.136]
const store=[-30.594,-4.91,-1.591,15.774],well=[-30.572,-8.593,8.144,15.813]
const gateVoid=[-1.581,11.575,6.574,16.025]
const terrace6=[-29.901,-10.078,6.471,ZS]
const westDoorX=-38.681,westDoorW=1.594,westHead=12.459,westFoot=14.763,westLevel=-.794
const liftX=-25.341,liftZ=2.648,liftSide=-29.204,liftR=-21.548,liftWall=1.163
const labels=['Museum Store','Ticketing & Garden','Marron Atrium','Architecture & Design','Kravis Studio','Collection & Water Lilies','Terrace Café']
const arrival= [2.634,1.873,1.985,1.744,2.134,2.312,2.719]
const visits=floors.flatMap((y,f)=>floors.flatMap((height,g)=>g===f?[]:[{
  bank:'MoMA',building:'MoMA',x:liftX,z:liftZ,y,r:1.421,fromFloor:f,toFloor:g,
  name:labels[g],duration:1.72+.312*abs(g-f),landingLabel:'MoMA · '+labels[f],deckLabel:'MoMA · '+labels[f],
  to:{x:liftX,z:liftZ,y:height,yaw:arrival[g],pitch:g===2?.136:.017,fov:72}
}]))
const EYE=1.655
const blade={x:-33.497,w:2.322,z:6.882,t:12.696,end:15.794,s:1,a:1,b:5,n:18}
const blackStair={x:-7.018,w:2.137,z:-5.184,t:-10.638,end:-13.453,s:-1,a:5,b:6,n:17}
const esX=-9.478,esW=1.795,esA=-18.755,esB=-30.176,esSteps=34,esSpeed=.479
const esWell=[esX-esW,esX+esW,esB,esA]
const shopA=-17.452,shopB=well[1],shopZ=11.873,shopW=1.564,nShop=26
const guard=(x,z,a,b,c,d,e=0)=>x>=a-e&&x<=b+e&&z>=c-e&&z<=d+e
const has=(r,x,z,e=0)=>guard(x,z,r[0],r[1],r[2],r[3],e)
const fit=(t,a=0,b=1)=>min(max(t,a),b),sum=(a,b)=>.5*(a+b)
function levelOf(feet){
  if(feet< -2.311)return 0
  if(feet<3.235)return 1
  if(feet<8.822)return 2
  if(feet<14.421)return 3
  if(feet<19.92)return 4
  if(feet<25.469)return 5
  return 6
}
const corner=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2]
function carve(rects,hole){
  const [x,u,z,v]=hole
  return rects.flatMap(r=>{
    const [a,b,c,d]=r
    if(b<=x||a>=u||c>=v||d<=z)return [r]
    const q=[]
    if(a<x)q.push([a,x,c,d])
    if(b>u)q.push([u,b,c,d])
    if(c<z)q.push([max(a,x),min(b,u),c,z])
    if(d>v)q.push([max(a,x),min(b,u),v,d])
    return q
  })
}
const stairMask=s=>[s.x-s.w,s.x+s.w,min(s.z,s.end),max(s.z,s.end)]
const exhibits=Array.from({length:7},()=>({walls:[],openings:[],items:[],paint:[],rails:[]}))
function floorRects(f){
  if(!f)return [store]
  let rects=[shell]
  if(f<6)rects.push(projects,annex)
  if(f===1){
     rects=carve(rects,well)
     rects=carve(rects,[westDoorX-westDoorW,westDoorX+westDoorW,westHead,ZS+.019])
     rects=carve(rects,[-1.584,11.58,ZE,16.22])
  }
  if(f===2)rects=carve(rects,gateVoid)
  if(f>2)rects=carve(rects,atrium)
  if(f>=2&&f<=5){
     rects=carve(rects,esWell)
     rects=carve(rects,stairMask(blade))
  }
  if(f===5)rects=carve(rects,[XI-.025,-39.853,-.541,ZS+.013])
  if(f===6)rects=carve(rects,stairMask(blackStair))
  return rects
}
const decks=floors.map((y,f)=>floorRects(f))
// Partitions, doorways, rails and furniture double as walk boundaries.
// An opening [a,b,h] is an actual void in the partition headed at h.
function splitWall(f,axis,v,a,b,holes=[],finish=0,t=.185){
 const {walls,openings}=exhibits[f]
 let p=a
 for(let [i,j,h=3.17]of holes){
    if(i>p+.031)walls.push([axis,v,p,i,finish,t])
    openings.push([axis,v,i,j,finish,t,h])
    p=j
 }
 if(b>p+.031)walls.push([axis,v,p,b,finish,t])
}
const xWall=(f,...args)=>splitWall(f,0,...args)
const zWall=(f,...args)=>splitWall(f,1,...args)
const item=(f,kind,x,z,w,d,n=0,angle=0)=>exhibits[f].items.push([x,z,w,d,kind,n,angle])
const rail=(f,x,z,u,v,c=0)=>exhibits[f].rails.push([x,z,u,v,c])
const hang=(f,style,x,z,dir,w,h,y=1.641,frame=0)=>exhibits[f].paint.push([style,x,z,dir,w,h,y,frame])
function westLobby(){
 xWall(0,liftSide,store[2],liftWall)
 zWall(0,liftWall,liftSide,liftR)
 xWall(0,liftR,store[2],liftWall)
 for(let x of [-27.218,-22.886,-18.554,-14.222,-9.89]){
    item(0,'books',x,6.692,2.873,1.284,round(x*5))
 }
 for(let x of [-27.195,-21.455])item(0,'pedestal',x,11.441,2.266,2.426,round(x))
 item(0,'sales',-6.357,5.726,1.645,7.512)
 item(0,'shelves',-29.971,6.846,.713,10.319,1)
 item(0,'shelves',-14.677,-.877,12.159,.62,2,Q)
 for(let x of [-26.126,-19.759,-12.94])item(0,'books',x,14.741,4.731,.792,round(x*3))
 xWall(1,-35.922,NW,ZS,[[1.91,5.882,3.925]],1)
 zWall(1,-.765,XI,-35.922,[[-46.17,-41.298,4.17]],1)
 zWall(1,-3.39,-35.922,-19.46,[[-32.937,-30.011,3.582]],2)
 xWall(1,-19.46,-3.39,1.823,[],2)
 zWall(1,1.823,-19.46,-5.237,[],2)
 xWall(1,-5.237,-6.017,1.823,[],2)
 zWall(1,-6.017,-19.46,-5.237,[],2)
 item(1,'tickets',-12.298,2.538,12.219,1.429)
 item(1,'welcome',12.991,-5.342,2.03,8.78)
 item(1,'print',-45.711,-7.546,3.21,3.89,4)
 item(1,'seat',-41.867,5.14,2.904,.73)
 for(let x of [-26.956,-21.111,-15.267])item(1,'lounge',x,6.29,4.046,1.448)
 for(let z of [-22.477,-36.643])item(1,'column',-.766,z,.697,.697)
 for(let x of [-.857,10.777])for(let z of [8.181,-13.472,-26.623,-39.219])item(1,'column',x,z,.693,.693)
 item(1,'mobile',-3.772,-9.738,4.662,3.57,1)
 item(1,'bench',-3.145,-34.425,.758,4.721,0,Q)
 item(1,'bench',12.777,-16.772,.826,4.84,0,Q)
 zWall(1,-22.746,XR,XG,[[21.966,25.721]],0)
 zWall(1,-35.621,XR,XG,[[29.003,32.037]],3)
 item(1,'light',23.515,-39.862,3.621,2.803,15)
 item(1,'bench',34.967,-20.771,3.773,.746,0)
 item(1,'shelves',-37.473,-32.031,1.618,17.844,7)
 rail(1,well[0],well[2],well[1],well[2])
 rail(1,well[1],well[2],well[1],shopZ-shopW)
 rail(1,well[1],shopZ+shopW,well[1],well[3])
 rail(1,well[0],well[2],well[0],well[3])
}
function surrounds(){
 for(let f=1;f<=6;f++){
    xWall(f,liftSide,-2.628,liftWall,[],3)
    xWall(f,liftR,-2.628,liftWall,[],3)
    zWall(f,liftWall,liftSide,liftR,[],3)
    zWall(f,-2.628,liftSide,liftR,[],2)
    if(f===5){
       xWall(f,-35.956,NW,ZS,[[-10.79,-7.428,3.41],[1.774,5.92,3.831]],1)
    }else if(f>1&&f<5)xWall(f,-35.956,NW,ZS,[[1.774,5.92,3.831]],1)
    if(f<6)xWall(f,XR,ZN,GN,[[-32.366,-25.317,4.155]],1)
    if(f<6)xWall(f,-30.962,blade.z,ZS,[],4)
    if(f>2){
       const [a,b,c,d]=atrium
       rail(f,a,c,b,c)
       rail(f,b,c,b,d)
       rail(f,a,d,b,d)
       rail(f,a,c,a,d)
    }
    if(f===2){
       rail(f,gateVoid[0],gateVoid[2],gateVoid[1],gateVoid[2])
       for(let t=0;t<2;t++)rail(f,gateVoid[t],gateVoid[2],gateVoid[t],ZS)
    }
    if(f>1&&f<=5){
       for(let t=0;t<2;t++)rail(f,esWell[t],esB,esWell[t],esA,1)
       if(f===5)rail(f,esWell[0],esA,esWell[1],esA,1)
    }
    if(f===6){
       for(let t=0;t<2;t++)rail(6,blackStair.x+blackStair.w*(2*t-1),blackStair.z,blackStair.x+blackStair.w*(2*t-1),blackStair.end,1)
       rail(6,blackStair.x-blackStair.w,blackStair.end,blackStair.x+blackStair.w,blackStair.end,1)
    }
 }
}

const studio=[XI-.025,-39.853,-.541,ZS+.013]
const seats515=[-31.014,-26.623,-22.107]
const cafeSeats=[[ -27.77,9.013],[-23.969,9.013],[-20.184,9.013],[-16.398,9.013],[-12.612,9.013],
   [-27.771,13.967],[-23.969,13.967],[-20.184,13.967],[-16.398,13.967],[-12.612,13.967]]
function halls(){
 for(let f of [2,3,4,5]){
    const tones=f===4?5:0
    xWall(f,-13.714,ZN,-23.026,[[-42.177,-38.863],[-34.117,-31.483]],1)
    if(f===5){
       zWall(5,-29.967,XW,-13.714,[[-34.749,-30.937],[-17.863,-14.623]],0)
       for(let x of seats515)item(5,'drum',x,-37.168,1.529,1.529)
       rail(5,-28.778,-43.472,-24.53,-43.472,2)
       rail(5,-33.874,-42.639,-28.778,-43.472,2)
       rail(5,-24.53,-43.472,-19.441,-42.639,2)
    }else{
       xWall(f,-26.031,ZN,-29.967,[[-42.242,-38.814],[-35.873,-32.384]],tones)
       zWall(f,-29.967,XW,-13.714,[[-34.833,-30.94],[-17.765,-14.672]],tones)
       item(f,f===4?'drum':'bench',-22.419,-36.012,3.288,.876,0)
       item(f,'print',-35.893,-35.267,2.129,2.103,3*f)
    }
    xWall(f,1.489,ZN,-22.914,[[-42.132,-38.699],[-30.272,-26.872]],0)
    zWall(f,-34.514,1.489,XR,[[4.121,7.023],[11.722,14.934]],0)
    zWall(f,-23.026,XW,-13.714,[[-34.933,-30.967],[-17.886,-14.626]],1)
    xWall(f,-23.281,-29.967,-23.026,[[-27.724,-25.297]],0)
    item(f,'bench',6.118,-24.882,3.651,.66)
    item(f,'case',-.363,-31.882,.863,3.213,f,Q)
    if(f===5){
       zWall(5,-43.668,6.818,10.287,[],1,1.446)
       item(f,'bench',8.387,-36.771,3.336,.658)
    }
    else item(f,'print',7.882,-37.062,2.023,2.338,f*3+1)
    zWall(f,-8.944,XW,-12.213,[[-34.655,-30.547],[-17.953,-14.671]],0)
    if(f!==2)xWall(f,-21.081,-23.026,-8.944,[[-17.853,-13.263]],tones)
    else item(2,'light',-23.326,-17.722,4.05,4.357,3)
    item(f,'seat',-28.626,-11.781,4.571,.788)
    item(f,'case',-36.992,-18.263,1.12,4.551,f*2,Q)
    item(f,'print',-18.297,-19.844,2.025,2.255,f+12)
    if(f===3||f===4)item(f,'case',-24.227,-18.962,4.333,1.7,5-f)
    if(f===4)item(f,'mobile',-15.297,-11.303,1.811,2.078,17)
    // A steel partition near the elevator bank frames the approach to
    // the central overlook. The long wall doubles as a graphic index.
    zWall(f,-2.688,-19.878,-4.431,[[-17.641,-14.575],[-8.861,-5.969]],3)
    xWall(f,-11.929,-2.688,ZS,[[1.624,5.981],[10.141,13.721]],f===3?5:0)
    if(f!==2)xWall(f,1.121,-2.086,ZS,[[1.674,5.919],[9.834,13.443]],0)
    if(f!==2)item(f,'bench',8.897,8.976,3.156,.731)
    if(f!==2)item(f,'print',-4.91,10.222,3.287,3.312,f+19)
    item(f,'bench',-16.283,6.952,3.741,.695)
    item(f,'print',-22.852,10.971,3.966,3.533,3*f+6)
    if(f<4){
       zWall(f,-.687,XI,-35.956,[[-46.772,-42.968]],1)
       item(f,'print',-45.833,-6.907,3.197,2.841,f*4+14)
       item(f,f===3?'case':'mobile',-43.563,8.624,4.777,2.775,3*f)
       item(f,'bench',-48.603,5.11,.712,3.891,0,Q)
    }else{
       zWall(f,studio[2],XI,-35.956,[],3)
       item(f,'light',-45.247,-8.619,2.747,2.819,2*f+1)
    }
    if(f===4){
       item(4,'studio',-45.211,6.413,6.238,7.342)
       item(4,'bench',-46.231,.649,5.81,.74)
    }
    if(f===5)rail(5,studio[1],studio[2],studio[1],ZS,1)
    // Garden-facing room and reading rail over West 54.
    zWall(f,-34.179,XR,XG,[[18.271,21.764],[29.121,33.272]],f===3?2:1)
    item(f,'bench',34.942,-22.615,3.797,.773)
    item(f,'bench',22.591,-22.615,3.797,.773)
    item(f,'print',25.623,-39.771,4.132,3.173,11*f)
    item(f,'bench',35.773,-39.137,.739,4.416,0,Q)
    item(f,f===3?'case':'light',28.393,-26.688,2.756,2.412,f)
 }
 item(2,'atrium',4.135,-13.688,6.077,6.124)
 item(2,'bench',10.224,-8.032,3.772,.727)
 item(2,'bench',2.112,-19.623,3.316,.761)
}
function topTerrace(){
 for(let u of [terrace6[0],terrace6[1]])xWall(6,u,terrace6[2],ZS,[],2)
 zWall(6,terrace6[2],terrace6[0],terrace6[1],[[-26.984,-24.187],[-15.381,-12.586]],7)
 xWall(6,-13.821,ZN,-.289,[[-41.95,-38.831],[-32.337,-28.946],[-18.402,-14.567],[-7.471,-4.231]])
 zWall(6,-23.592,XW,-13.821,[[-34.644,-30.991],[-17.712,-14.863]])
 zWall(6,-7.311,XW,-13.821,[[-34.692,-30.933],[-17.721,-14.987]],2)
 zWall(6,-.659,-20.183,-2.747,[[-17.777,-14.131],[-10.416,-6.113]],3)
 item(6,'mobile',-27.144,-34.479,7.622,7.471,9)
 item(6,'bench',-17.153,-25.716,3.821,.754)
 item(6,'print',-22.832,-16.183,5.776,5.207,22)
 item(6,'bar',-36.112,6.92,3.133,14.842)
 item(6,'banquette',11.819,6.236,2.899,15.443)
 item(6,'buffet',-17.041,1.076,5.835,1.727)
 for(let [x,z]of cafeSeats)item(6,'cafe',x,z,2.226,1.464,0)
 for(let z of [1.568,6.097,10.624,14.121]){
    for(let x of [-6.709,-2.607,2.803,6.942])item(6,'cafe',x,z,2.147,1.383,1)
 }
 for(let x of [-8.857,4.338])item(6,'light',x,-32.278,3.72,3.331,22)
}
westLobby();surrounds();halls();topTerrace()

// Painting rectangles in the single compressed Commons material, real
// dimensions from each accession, and dates for the wall captions.
const galleryPlates=[
 [8,8,2032,320,"Water Lilies","Claude Monet","1914–26",12.76,2,80220],
 [8,344,576,462,"The Starry Night","Vincent van Gogh","1889",0.921,0.737,79802],
 [600,344,394,462,"Portrait of Joseph Roulin","Vincent van Gogh","1889",0.552,0.644,79105],
 [1010,344,716,462,"The Sleeping Gypsy","Henri Rousseau","1897",2.007,1.295,80172],
 [8,822,450,450,"The Park","Gustav Klimt","1910 or earlier",1.104,1.104,78411],
 [474,822,406,450,"Agapanthus","Claude Monet","1914–26",1.784,1.982,79922],
 [896,822,580,450,"The Japanese Footbridge","Claude Monet","1920–22",1.153,0.895,79254],
 [1492,822,450,450,"White on White","Kazimir Malevich","1918",0.794,0.794,80385]
]
// Directions follow the four wall normals starting at the street.
const artDirs=[0,Q,PI,-Q]
function arrange(){
 for(let f of [2,3,4,5,6]){
   if(f<5){
     for(let i=0;i<3;i++)hang(f,8+(f*4+i)%24,-36.832+i*4.186,ZN+.174,0,2.877,2.738,1.775)
     hang(f,8+(f*5+1)%24,-18.828,ZN+.172,0,8.14,3.194,2.082)
   }
   if(f<6){
     if(f!==5){
       for(let i=0;i<3;i++)hang(f,8+(f*3+12+i)%24,-10.344+i*4.172,ZN+.172,0,2.725,2.84,1.771)
       hang(f,8+(f+10)%24,7.627,ZN+.172,0,6.338,3.189,1.986)
     }
     hang(f,8+(f+1)%24,1.347,-32.166,3,2.816,2.532)
     hang(f,8+(f*2+10)%24,8.739,-34.375,0,4.18,2.655)
     hang(f,8+(f+7)%24,-27.668,-29.822,0,2.535,2.364)
     hang(f,8+(f*3+10)%24,-26.732,-9.085,2,4.886,3.159,1.991)
     hang(f,8+(f*2+5)%24,XW+.182,-17.493,1,4.478,3.212,2.046)
     hang(f,8+(f*5+7)%24,-11.67,-2.836,2,3.156,2.419)
     hang(f,8+(f+16)%24,-17.029,ZS-.194,2,7.227,3.336,2.046)
     if(f!==2){
        for(let i=0;i<3;i++)hang(f,8+(f*4+7+i)%24,3.61+i*4.006,ZS-.194,2,2.488,2.518)
        hang(f,8+(f*2+11)%24,-11.761,8.079,1,2.913,2.537)
     }
     for(let j=0;j<4;j++)hang(f,8+(f*4+j)%24,18.892+5.538*j,ZN+.194,0,3.164,2.224)
     hang(f,8+(f+4)%24,24.746,-34.021,0,4.189,2.424)
   }
   if(f<4){
      hang(f,8+(f+8)%24,-44.714,NW+.183,0,5.276,3.66,2.231)
      hang(f,8+(f+4)%24,XI+.185,6.336,1,7.311,3.144,1.931)
   }
 }
 for(let j=0;j<3;j++)hang(1,8+j,XI+.182,-10.256+3.65*j,1,2.268,2.461)
 hang(1,12,-49.011,-.614,0,4.045,3.781,2.318)
 hang(1,20,-38.464,-.614,0,3.477,3.376,2.188)
 hang(1,16,-3.817,ZN+.178,0,5.277,3.45,2.237)
 hang(1,28,XR-.174,-13.271,3,3.314,2.727,1.738)
 hang(1,13,-29.323,ZN+.178,0,10.722,3.148,2.213)
 hang(6,26,-24.122,ZN+.177,0,14.459,3.493,2.188)
 hang(6,15,XW+.184,-19.865,1,5.37,4.217,2.523)
 hang(6,23,-5.371,ZN+.179,0,6.724,3.54,2.216)
 function loan(id,x,z,dir,y,frame){
    const [, , , , , , , w,h]=galleryPlates[id]
    hang(5,id,x,z,dir,w,h,y,frame)
 }
 loan(0,-26.654,ZN+.179,0,1.637,0)
 loan(1,8.548,-42.859,0,1.536,1)
 loan(2,4.319,ZN+.198,0,1.51,2)
 loan(3,-3.076,ZN+.186,0,1.518,3)
 loan(4,-10.464,ZN+.178,0,1.548,2)
 loan(5,-28.373,-30.145,2,1.606,0)
 loan(6,-21.763,-30.137,2,1.549,2)
 loan(7,-26.867,-23.191,2,1.538,0)
}
arrange()

const cordons=exhibits.map(({walls,rails,items},f)=>{
 const common=[]
 for(let [axis,v,a,b,k,t]of walls){
    const lo=v-t*.5,hi=v+t*.5
    common.push(axis?[a,b,lo,hi]:[lo,hi,a,b])
 }
 for(let [x,z,u,v]of rails)common.push([min(x,u)-.059,max(x,u)+.059,min(z,v)-.059,max(z,v)+.059])
 for(let [x,z,w,d,kind]of items){
    if(kind!=='column')common.push(corner(x,z,w,d))
    else common.push(corner(x,z,w*.789,d*.789))
 }
 common.push([liftSide,liftR,f? -2.637:store[2],liftWall])
 if(f===1)common.push([-19.478,-5.211,-6.031,1.843])
 if(f===5)common.push([-33.894,-19.417,ZN,-43.51])
 return common
})
const lane=(a,b,q)=>q>a&&q<b
const nearMain=(x,w=1.65)=>abs(x-5)<w
const shopDoor=(x,w=1.04)=>abs(x+6.717)<w
const nearEntry=(x,z)=>nearMain(x,6.443)&&z>=ZE-.2&&z<17.924
const nearShop=(x,z)=>shopDoor(x,1.87)&&z>=ZS-.214&&z<17.924
const lowerY=(x,z)=>{
 if(abs(x-westDoorX)<westDoorW&&z>=westHead&&z<ZS+.398){
    const step=min(6,Math.floor((z-westHead)*6/(westFoot-westHead)))
    return floors[1]+(westLevel-floors[1])*step/6
 }
 if(nearEntry(x,z))return max(.026,.208-.071*max(0,z-ZE))
 if(nearShop(x,z))return max(.032,.208-.099*max(0,z-ZS))
 if(z<ZN+.01&&z>ZN-1.54&&nearMain(x,2.451))return .208-.115*(ZN-z)
 if(x>66.473&&x<71.509&&z< -43.862&&z> -45.723)return .208-.099*(-43.862-z)
}
function fanFlight(p,x,z,feet){
 const u=(x-p.x)*p.s,d=(z-p.z)*p.s,D=(p.end-p.z)*p.s
 if(d<0||d>D||abs(u)>p.w+.144)return null
 const t=fit((z-p.z)/(p.t-p.z))
 if(abs(u)>p.w-.156||t<1.039&&abs(u)<.207&&d<(p.t-p.z)*p.s+.138||d>D-.171)return NaN
 const k=t>=1?1:u>0?(1+Math.floor(t*p.n))/p.n:2-Math.floor(t*p.n)/p.n
 for(let j=p.a;j<p.b;j++){
   const y=floors[j]+(floors[j+1]-floors[j])*k*.5
   if(abs(y-feet)<.828)return y
 }
 return NaN
}
function escalator(x,z,feet){
 if(z<esB||z>esA||abs(x-esX)>esW+.171)return null
 if(abs(x-esX)>esW-.188||abs(x-esX)<.238)return NaN
 const t=fit((z-esA)/(esB-esA))
 for(let j=1;j<5;j++){
   const y=floors[j]+(floors[j+1]-floors[j])*t
   if(abs(y-feet)<.833)return y
 }
 return NaN
}
function bookFlight(x,z,feet){
 if(!has(well,x,z,.02))return null
 if(x>=shopA&&x<shopB+.041&&abs(z-shopZ)<shopW+.117){
    if(abs(z-shopZ)>shopW-.126)return NaN
    let y=floors[0]+(floors[1]-floors[0])*Math.min(nShop,1+Math.floor(nShop*(x-shopA)/(shopB-shopA)))/nShop
    return abs(y-feet)<.89?y:NaN
 }
 return feet> -2.236?NaN:null
}
function gardenBlocked(x,z){
 if(z< -43.96)return false
 if(inside(x,z,38.24,96.62,-43.68,-43.16)&&abs(x-69)>2.36)return true
 if(inBox(x,z,66.51,-42.26,.12,2.34)||inBox(x,z,71.49,-42.26,.12,2.34))return true
 if(z> -18.927||x>95.72)return true
 for(let r of gardenBeds)if(has(r,x,z,.102))return true
 for(let [a,b]of wireSeats)if(hypot(x-a,z-b)<.45)return true
 for(let u of [39.252,51.183,63.114,75.045,86.976])if(hypot(x-u,z+20.178)<.322)return true
 if(x>95.519&&z> -33.14&&z< -25.465)return true
 if(x>94.159&&(z> -18.908||z< -42.711))return true
 for(let [a,b]of terrace)if(hypot(x-a,z-b)<1.177)return true
 for(let q of plinths)if(inBox(x,z,...q))return true
 for(let [a,b,w]of seats)if(inBox(x,z,a,b,w,.62))return true
 for(let [a,b,c,d,e]of pool)if(inside(x,z,a,b,c,d,.09)&&abs(x-e)>.91)return true
 return false
}
function land(x,z,feet,f){
 if(f<=1&&has(well,x,z,.025)){
    const h=bookFlight(x,z,feet)
    if(h!==null)return h
 }
 if(f>0&&f<=5){
    const e=escalator(x,z,feet)
    if(e!==null)return e
    const y=fanFlight(blade,x,z,feet)
    if(y!==null)return y
 }
 if(f>=5){
    const y=fanFlight(blackStair,x,z,feet)
    if(y!==null)return y
 }
 return floors[f]
}
function museumWalk(x,z,eye=1.863){
 if(x<XI-.4||x>96.598||z< -46||z>18)return
 const feet=eye-EYE,f=levelOf(feet)
 if(f===1){
    const step=lowerY(x,z)
    if(step!==undefined)return step
    if(guard(x,z,XG-.04,96.459,-43.892,-18.167)){
       for(let [a,b,c,d,e]of pool){
          if(abs(x-e)<1.014&&z>c-.266&&z<d+.266)return .328
       }
       return floors[1]
    }
 }
 if(!f&&!has(store,x,z,.04))return
 if(!has(shell,x,z,.141)&&!has(projects,x,z,.161)&&!has(annex,x,z,.135))return
 const y=land(x,z,feet,f)
 if(Number.isFinite(y))return y
}
function museumBlock(x,z,eye=1.863){
 if(x<XI-.352||x>134.7||z< -45.921||z>19.6)return false
 const feet=eye-EYE,f=levelOf(feet)
 if(x>XG+.225){
    if(x>96.234)return guard(x,z,96.297,134.533,-43.516,-13.633,.223)
    if(z< -18.166)return gardenBlocked(x,z)
    return guard(x,z,XG-.08,92.29,-18.171,16.946,.202)||guard(x,z,92.193,96.456,-18.171,-13.581,.184)
 }
 if(x>XR+.108&&z>GN+.196)return guard(x,z,XR,XG+.24,GN,16.132,.175)
 if(f===1){
    if(nearEntry(x,z)&&z>=ZE-.63&&z<ZE+.361)return !nearMain(x,1.628)
    if(z>=westHead-.14&&z<=ZS+.252&&abs(abs(x-westDoorX)-westDoorW)<.242)return true
    if(z>=ZE-.221&&z<ZS+.254&&abs(x-5)<6.864&&abs(x-5)>6.343)return true
    if(z>ZS-.277&&z<ZS+.276&&x>XI&&x<XR){
       if(nearMain(x,6.211)||abs(x-westDoorX)<1.094)return false
       return !shopDoor(x,1.018)
    }
    if(z>ZN-.274&&z<ZN+.352&&x>XW-.117&&x<XR)return !nearMain(x)
    if(abs(x-XG)<.302&&z<GN&&z>ZN)return abs(z+29)>1.601
 }
 if(f===1&&nearEntry(x,z)&&z>=ZE)return false
 if(f===1&&nearShop(x,z)&&z>ZS)return false
 if(!has(shell,x,z,.169)&&!has(projects,x,z,.181)&&!has(annex,x,z,.143))return false
 if(!f&&!has(store,x,z,-.202))return true
 if(f===6&&(has(projects,x,z,.267)||has(annex,x,z,.296)))return true
 if(z<ZN+.329||x<XI+.326||z>ZS-.22||x<XW+.287&&z<NW+.333)return true
 if(x>XR-.39&&z>GN-.365||x>XG-.267)return true
 if(f===2&&has(gateVoid,x,z,.16)||f>2&&has(atrium,x,z,.13)||f===5&&has(studio,x,z,.121))return true
 if(!Number.isFinite(land(x,z,feet,f)))return true
 if(f===6&&has(terrace6,x,z,0)&&z>ZS-.412)return true
 for(let r of cordons[f])if(has(r,x,z,.159))return true
 return false
}
function drive(k,b){
 if(k.preview||k.shared.momaBelt)return
 const C=cos(b.ry),S=sin(b.ry),origin=k.height(b.x,b.z)+EYE
 k.shared.momaBelt=true
 ;(k.escalators||=[]).push(function rideMuseumEscalator(x,z,y,dt,translate){
   const dx=x-b.x,dz=z-b.z
   if(dx*dx+dz*dz>1300||y<origin-.222||y>origin+23.451)return false
   const u=dx*C-dz*S-esX,v=dx*S+dz*C
   if(abs(u)<.198||abs(u)>esW-.175)return false
   const up=u>0
   if(up?v>esA||v<esB-.318:v>esA+.318||v<esB)return false
   const t=fit((v-esA)/(esB-esA))
   for(let f=1;f<5;f++){
      if(abs(y-origin-floors[f]-t*(floors[f+1]-floors[f]))>.393)continue
      const step=(up?-1:1)*esSpeed*min(dt,.126)
      translate(S*step,C*step);return true
   }
   return false
 })
}
window.MoMAOpening=world=>`{
 vec2 mmD=(${world})+vec2(632.200034,4710.036691);
 if(abs(mmD.x)<33.&&abs(mmD.y)<20.){
    vec2 mmQ=mat2(.997570,.0696714,-.0696714,.997570)*mmD;
    if(mmQ.x>-30.722&&mmQ.x< -4.768&&mmQ.y> -1.724&&mmQ.y<15.822)discard;
 }
}`

function discardGalleryMap(page){
 page.dispose()
 // These unpublished canvases can outlive a cancelled decode until GC.
 page.image.width=0
}
function inkMap(k,a){
 if(a.assets){
    // The GPU copies can retire during a long trip. Rewarm the shared
    // pages during construction, before the custom uniforms first draw.
    k.prepare?.queueTexture?.(a.assets.wood)
    k.prepare?.queueTexture?.(a.assets.atlas)
    return
 }
 const {T}=k
 // Decode the loan sheet while the seven gallery light fields are built.
 // HTMLImageElement.decode() can still leave a second full WebP decode
 // for the first WebGL draw. The Blob decoder returns rasterized pixels.
 const controller=typeof AbortController==='function'?new AbortController():null
 const image=typeof Image!=='undefined'?loanSheet():null
 async function loanSheet(){
    const url='./data/moma-art.webp'
    if(typeof createImageBitmap==='function'&&typeof fetch==='function'){
       try{
          const response=await fetch(url,{signal:controller?.signal})
          if(response.ok){
             const blob=await response.blob()
             if(controller?.signal.aborted)return null
             return await createImageBitmap(blob)
          }
       }catch{}
    }
    if(controller?.signal.aborted)return null
    return new Promise(resolve=>{
       const img=new Image()
       img.decoding='async'
       img.onload=()=>resolve(img)
       img.onerror=()=>resolve(null)
       img.src=url
    })
 }
 const rng=k.rng(424270)
 const noise=k.tex(256,256,(g,w,h)=>{
   const img=g.createImageData(w,h),data=img.data
   for(let j=0;j<256;j+=32)k.phases(function oakFibres(){
      for(let y=j;y<j+32;y++)for(let x=0;x<256;x++){
         const i=(x+y*w)*4,p=x*PI/128,q=y*PI/128
         const t=sin(p*.0+q+p*2),r=sin(p*46+4*cos(p*9)+.976*t+1.88*sin(q+sin(6*p)))
         data[i]=round(125.44+188*(rng()-.5)+58*(rng()-.5))
         data[i+1]=round(134+71*r+17*sin(p*89+t)+31*cos(p*14-q*2))
         data[i+2]=round(126+61*sin(p*3+2*cos(6*q)+sin(p*7+q))+22*cos(q*2-3*p)+24*rng())
         data[i+3]=255
      }
   })
   k.phases(function fibres(){g.putImageData(img,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace
 const atlas=k.tex(64,40,(g,w,h)=>{
   g.fillStyle='#85807b';g.fillRect(0,0,w,h)
 },true)
 atlas.anisotropy=6
 const wood=k.tex(1920,640,(g,w,h)=>{
   g.fillStyle='#ebe8e2';g.fillRect(0,0,w,h)
   // A plan-space light field keeps ambient contact at the feet of walls,
   // seats, display cases and posts independent of the city’s shadow cascade.
   for(let f=0;f<7;f++)k.phases(function floorLight(){
      g.save()
      g.translate((f%4)*480,Math.floor(f/4)*320)
      g.beginPath();g.rect(0,0,480,320);g.clip()
      g.translate(270,232);g.scale(5,5)
      const stamp=(x,z,w,h,color)=>{
         if(w<=0||h<=0)return
         g.save();g.translate(x,z);g.scale(w,h)
         const gr=g.createRadialGradient(0,0,0,0,0,1)
         gr.addColorStop(0,color);gr.addColorStop(1,'#7e776900')
         g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore()
      }
      function shadow(x,z,w,d,strength=.183){
         const horizontal=w>d,len=max(w,d),count=min(30,1+Math.ceil(len/1.8))
         const L=(len/count)*1.397,D=max(.881,min(w,d)*.812)
         for(let j=0;j<count;j++){
            const a=len*((j+.5)/count-.5)
            stamp(x+(horizontal?a:0),z+(horizontal?0:a),horizontal?L:D,horizontal?D:L,'rgba(24,19,12,'+strength+')')
         }
         g.fillStyle='rgba(26,23,19,'+(strength*.816)+')'
         g.fillRect(x-.5*w-.104,z-.5*d-.112,w+.208,d+.224)
      }
      for(let [a,b,c,d]of (f?[shell,projects,annex]:[store])){
         for(let x of [a,b])shadow(x,sum(c,d),.3,d-c,.34)
         for(let z of [c,d])shadow(sum(a,b),z,b-a,.3,.341)
      }
      for(let r of cordons[f])shadow(sum(r[0],r[1]),sum(r[2],r[3]),r[1]-r[0],r[3]-r[2],.377)
      for(let [x,z,w,d,kind]of exhibits[f].items){
         stamp(x+.323,z+.191,w*.82+.41,d*.826+.424,'#3e30229b')
         if(kind==='bench'||kind==='seat'||kind==='lounge')for(let s of S)for(let a of S)stamp(x+w*.36*s,z+d*.36*a,.594,.584,'#140d08dc')
      }
      for(let [id,x,z,dir,w,h]of exhibits[f].paint){
         const l=artDirs[dir],s=sin(l),c=cos(l)
         stamp(x+s*1.461,z+c*1.461,abs(c)*w*.496+2.128,abs(s)*w*.496+2.128,'#fff4db87')
      }
      if(f===1)for(let z of [ZS,ZN])stamp(5,z,9.046,9.657,'#eff5ffff')
      g.restore()
   })
 })
 wood.colorSpace=T.NoColorSpace
 // The private canvases have no owner if a jump interrupts painting.
 // Once cached, their decoder and pixels belong to all later visits.
 k.onStageCancel?.(()=>{
    if(a.assets?.atlas===atlas)return
    controller?.abort()
    image?.then(sheet=>sheet?.close?.())
    discardGalleryMap(noise);discardGalleryMap(atlas);discardGalleryMap(wood)
 })
 k.phases(function readyLight(){
    atlas.needsUpdate=true;noise.needsUpdate=true;wood.needsUpdate=true
    a.assets={noise,atlas,wood}
    k.prepare?.queueTexture?.(wood)
    if(image)image.then(sheet=>{
       if(!sheet)return
       try{
          if(a.assets?.atlas!==atlas)return
          // A slow connection can leave the 64 × 40 fallback on the
          // device. Release that immutable allocation before resizing.
          if(k.renderer?.properties?.get(atlas)?.__webglTexture)atlas.dispose()
          const page=atlas.image,brush=page.getContext('2d')
          page.width=sheet.width;page.height=sheet.height
          brush.drawImage(sheet,0,0)
          atlas.needsUpdate=true
          k.prepare?.queueTexture?.(atlas)
       }finally{sheet.close?.()}
    })
 })
}
function modernPrints(k,a){
 if(a.artPieces){k.prepare?.queueTexture?.(a.artPieces);return}
 const paper=k.tex(1536,1024,(c,w,h)=>{
   const random=k.rng(880280),jitter=a=>a*(random()-.5)
   const colors=['#1f2032','#e07c1d','#15648a','#d54122','#dcb12f','#e6d7ad','#2a5b63','#14171b','#f1ede4',
      '#d79f8b','#654d70','#202557','#508571','#e84e56','#693835','#8a9f9a','#4d7595','#eec051']
   for(let i=0;i<24;i++)k.phases(function studioPrint(){
      const paint=j=>colors[(j*5+i*7)%colors.length]
      function ellipse(x,y,w,h,color,a=0){
         c.beginPath();c.ellipse(x,y,w,h,a,0,2*PI);c.fillStyle=color;c.fill()
      }
      function line(x,y,u,v,col,w=1){
         c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
      }
      function ink(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      const tx=i%6,ty=Math.floor(i/6)
      c.save();c.translate(tx*256,ty*256)
      c.beginPath();c.rect(0,0,256,256);c.clip()
      const ground=paint(6),family=i%6
      ink(0,0,256,256,ground)
      if(family===0){
         // Imaginary city elevations. Lamplight in the scattered windows.
         const sky=c.createLinearGradient(0,10,0,236)
         sky.addColorStop(0,paint(2));sky.addColorStop(1,paint(9))
         ink(0,0,256,256,sky)
         for(let n=0;n<49;n++){
            let x=random()*256,y=33+random()*122+n*1.725,w=8+random()*33
            ink(x,y,w,256,paint(n%3+11))
            ink(x,y,w*.31,256,paint(n%3+7))
            for(let y1=y+6;y1<257;y1+=4.6)if(random()<.728)ink(x+5,y1,w-5,2.51,random()<.78?'#0e20264d':'#fff7cbbe')
         }
      }else if(family===1){
         for(let j=0;j<16;j++){
            const x=128+jitter(218),y=128+jitter(262),u=random()*105,v=random()*93
            c.save();c.translate(x,y);c.rotate(jitter(4))
            c.fillStyle=paint(j%5)
            c.beginPath();c.moveTo(-u,-v)
            c.bezierCurveTo(2*u,-v*.546,-u*1.363,v*.87,u*.4,v*1.228)
            c.quadraticCurveTo(-u*.46,v*1.763,-u,-v);c.fill();c.restore()
         }
         for(let j=0;j<29;j++)ellipse(random()*256,random()*256,4.7,.97,paint(j%3+2),j*.629)
      }else if(family===2){
         let count=17+ty*5
         c.save();c.translate(128,128);c.rotate(.084*ty)
         for(let j=-count;j<=count;j++){
            const t=128*j/count
            c.beginPath();c.moveTo(t-16,-148);c.bezierCurveTo(t+66,-62,t-41,53,t+12,148)
            c.lineWidth=1.63+1.51*sin(j*.622);c.strokeStyle=paint(3);c.stroke()
         }
         c.restore()
         ellipse(127,128,68,73,paint(5))
         for(let j=0;j<36;j++)line(80+j*2.85,93+jitter(19),133+j*2.73,177+jitter(20),paint(4),1.46)
      }else if(family===3){
         ink(0,0,256,256,'#f5eedc')
         for(let layer=0;layer<5;layer++){
            c.globalAlpha=.753
            c.beginPath();c.moveTo(random()*244,random()*276)
            for(let j=0;j<33;j++){
               const u=random()*240+7,v=128+jitter(244)
               c.bezierCurveTo(u+jitter(119),v+jitter(199),u+jitter(84),v-jitter(55),u,v)
            }
            c.lineWidth=2.1+random()*8.23;c.strokeStyle=paint(layer)
            c.stroke()
         }
         for(let j=0;j<244;j++)ellipse(random()*256,random()*256,.7+random()*2,.61+random()*2,paint(j%5))
      }else if(family===4){
         for(let j=0;j<149;j++){
            const x=random()*256,y=128+jitter(265),v=5+random()*48
            c.globalAlpha=.121+.345*random()
            for(let t=0;t<8;t++)line(x+jitter(8),y+jitter(5),x+v+jitter(14),y+v*.736+jitter(4),paint((y/64)|0),.47+random()*4.355)
         }
      }else{
         ink(0,0,256,256,paint(4))
         for(let j=0;j<5;j++)for(let t=0;t<4;t++){
            const x=j*50.2+27.2,y=35+t*61.42
            ink(x-23,y-29,46,58,paint(t+j))
            for(let b=0;b<2;b++)ellipse(x,y-b*3,17-b*9,20-b*12,paint(b+j+2*t),i*.521+b+j)
            line(x-21,y+25,x+21,y+25,paint(7),2)
         }
      }
      c.globalAlpha=.133
      for(let j=0;j<516;j++)ink(256*random(),256*random(),j%3?1.37:4.37,.32+random(),j%2?'#17100c':'#fff7ed')
      c.restore()
   })
 })
 k.onStageCancel?.(()=>{if(a.artPieces!==paper)discardGalleryMap(paper)})
 k.phases(function printsReady(){
    paper.needsUpdate=true
    a.artPieces=paper
    k.prepare?.queueTexture?.(paper)
 })
}
const museumShader=`
uniform sampler2D mmNoise;
uniform sampler2D mmLight;
uniform sampler2D mmLoans;
uniform sampler2D mmPrints;
float mmHash(vec2 uv){
   vec3 a=fract(uv.xyx*vec3(.1237,.1043,.1103));
   a+=dot(a,a.yxz+14.77);
   return fract((a.x+a.z)*a.y);
}
float mmSeam(vec2 q,float w){
   vec2 t=fwidth(q)+.00001;
   vec2 g=1.-smoothstep(vec2(w*.61),t*.74+w,abs(fract(q+.5)-.5));
   g*=1.-smoothstep(vec2(.086),vec2(.42),t);
   return max(g.x,g.y);
}
float mmSpot(vec2 p){return exp(-dot(p,p));}
vec3 mmSurface(vec3 pigment){
   vec3 p=vMM,normal=normalize(vMMN+vec3(.00001));
   if(!gl_FrontFacing)normal=-normal;
   float mat=floor(pigment.r*.5);
   pigment.r-=mat*2.;
   float f=mmLevel.x,ground=mmLevel.y,H=mmLevel.z;
   float y=p.y-ground;
   vec2 uv=vMMU;
   vec2 q=abs(normal.y)>.663?p.xz:vec2(abs(normal.x)<abs(normal.z)?p.x:p.z,p.y);
   vec3 eye=mmBasis*(cameraPosition-mmOrigin);
   vec3 d=normalize(eye-p),r=reflect(-d,normal);
   float edge=1.-clamp(dot(d,normal),0.,1.);
   float fleck=texture2D(mmNoise,q*.761).x;
   float shade=texture2D(mmNoise,q*.1127).z;
   vec2 cell=vec2(mod(f,4.),floor(f*.25));
   vec2 uvLight=vec2((p.x+54.)/96.,(p.z+46.4)/64.);
   vec2 at=(cell+clamp(uvLight,vec2(.003),vec2(.997)))*vec2(.25,.5);
   vec3 room=texture2D(mmLight,vec2(at.x,1.-at.y)).rgb;
   float width=length(fwidth(q));
   float close=1.-smoothstep(.001,.084,width);
   float ao=clamp(.341+room.g*.755,.15,1.);
   float floorFade=1.-smoothstep(-.061,.628,y);
   float contact=mix(1.,.508+.476*ao,floorFade);
   float spot=pow(max(0.,cos((q.x-1.227)*1.763)),2.);
   float cone=mmSpot(vec2(1.31*(y-1.82)*.344,0.));
   float indirect=.654+.069*normal.x-.052*normal.z+.087*normal.y;
   float bounce=clamp(1.-abs(normal.y),.0,1.);
   float lobby=1.-smoothstep(.014,4.556,abs(p.z-14.867));
   float daylight=.86*mmSpot((p.xz-vec2(5.,13.))/vec2(7.,6.))+
      .64*mmSpot((p.xz-vec2(5.,-44.))/vec2(8.,6.4))+
      .59*mmSpot((p.xz-vec2(38.,-27.))/vec2(7.,13.));
   vec3 illumination=vec3(1.034,1.,.949);
   if(f<1.5)illumination+=vec3(.162,.278,.467)*daylight;
   if(f>1.5&&p.x>15.)illumination+=vec3(.153,.238,.347)*daylight;
   if(f>1.5&&p.z< -2.&&p.z> -24.&&p.x> -5.&&p.x<14.)illumination*=vec3(1.056,1.074,1.119);
   bool studio=f>=3.5&&f<5.5&&p.x< -36.11&&p.z>-.422;
   if(studio)illumination=vec3(.385,.401,.44);
   bool pond=f==5.&&p.x< -13.67&&p.z< -29.888;
   if(pond)illumination=vec3(.965,.982,.998);
   if(mat<.5){
      return pigment*illumination*(.428+.723*indirect)*contact*(.96+.071*fleck);
   }
   if(mat<2.5||mat>18.5&&mat<19.5){
      vec3 base=pigment;
      float polish=.31;
      if(mat<1.5){
         vec2 t=q/vec2(3.175,.2032);
         t.x+=mmHash(vec2(floor(t.y),floor(f)))*2.;
         float plank=mmHash(floor(t));
         vec2 g=vec2(q.y*1.231+plank,q.x*.181+plank);
         float oak=texture2D(mmNoise,g).g;
         float tint=.783+.182*plank+.176*oak+.035*shade;
         base*=tint*(.961+.088*fleck)*(1.-.291*mmSeam(t,.006));
         base.b*=.928+.078*plank;
         polish=.351;
      }else if(mat<2.5){
         vec2 t=q/vec2(1.94,.967);
         float plate=mmHash(floor(t));
         float grain=texture2D(mmNoise,q*vec2(.077,.391)).g;
         base*=.78+.208*plate+.139*grain+.074*shade+.033*fleck;
         base*=1.-.318*mmSeam(t,.0018);
         polish=.681;
      }else{
         base*=.767+.777*texture2D(mmNoise,q*1.318).r;
         base+=vec3(.011)*smoothstep(.844,.861,fleck)*close;
         polish=.773;
      }
      float h=max(.4,H-p.y);
      vec2 t=p.xz+r.xz*h/max(.118,r.y);
      float shine=mmSpot((fract(t/vec2(3.54,3.531)+.5)-.5)*vec2(10.1,6.113))*
         (1.-smoothstep(.047,1.661,length(fwidth(t))));
      float sill=smoothstep(.171,.621,abs(r.z))*(1.-smoothstep(2.,13.2,15.6-p.z));
      float pane=1.-.613*mmSeam(vec2(t.x*.39,t.y*.136),.017);
      float rail=exp(-pow(abs(fract(t.x/3.461)-.5)*32.,2.));
      float track=(.022*rail+shine*.138)*(.37+.63*edge);
      vec3 mirror=vec3(.249,.312,.349)*pane*sill*(.214+.773*edge);
      if(f>4.5&&f<5.5&&p.z< -30.&&r.z<-.1){
         vec2 hit=p.xy+r.xy*(-44.171-p.z)/r.z;
         vec2 a=(hit-vec2(-26.654,24.388))/vec2(12.76,2.);
         if(max(abs(a.x),abs(a.y))<.5){
            vec2 uv=vec2(.5,.86875)+a*vec2(.99,.25);
            vec3 image=texture2D(mmLoans,uv,4.2).rgb;
            mirror+=mix(image,vec3(.066,.1,.123),.518)*(.34+.58*edge);
         }
      }
      vec3 c=base*illumination*(.288+room*.644)*(.878+.122*ao)*(.894+.194*shade);
      return c+polish*(mirror+vec3(1.,.92,.838)*track)*ao;
   }
   if(mat<3.5){
      float wash=.063*cos(q.x*1.721)*cos(q.y*2.144);
      float cavity=.943-.08*mmSeam(q/vec2(2.42,2.418),.0019);
      return pigment*illumination*(.743+.057*shade+wash)*(.923+.063*fleck)*cavity;
   }
   if(mat<4.5){
      float lamp=.561+.113*min(1.,H-p.y)+.187*cone+.158*spot*cone;
      float header=.78+.175*smoothstep(.0,.341,H-p.y);
      float tint=.927+.062*shade+.048*fleck;
      return pigment*illumination*lamp*(.518+.68*indirect)*tint*contact*header;
   }
   if(mat<6.5){
      vec2 t=q/vec2(mat<5.5?.983:1.528,mat<5.5?2.938:1.347);
      float leaf=mmHash(floor(t));
      vec2 fibers=q*vec2(.637,.122)+leaf;
      float g=texture2D(mmNoise,fibers).g;
      float tooth=.682+.231*leaf+.274*g+.067*shade+.096*fleck;
      float glaze=.033*pow(max(0.,dot(r,normalize(vec3(.14,.71,.524)))),9.);
      return pigment*(tooth*(1.-.433*mmSeam(t,.0027))*(.417+.681*indirect)*contact)*illumination+glaze;
   }
   if(mat<8.5){
      float edgeLight=pow(max(.001,1.-abs(r.y-.435)),3.);
      vec2 t=vec2(atan(r.x,r.z)*1.55,r.y*2.27);
      float glass=.328+.287*smoothstep(-.4,.738,r.y)+.163*cos(r.y*9.35);
      float seal=1.-.553*mmSeam(t,.021);
      float streak=texture2D(mmNoise,p.xy*vec2(.016,.827)).g;
      vec3 pane=mix(vec3(.51,.434,.36),vec3(.668,.765,.814),smoothstep(.036,.786,r.y));
      float strip=mmSpot(vec2(.0,20.*(r.y-.49)));
      vec3 refl=pane*glass*(.819+.213*seal+.074*streak);
      return ((mat<7.5?pigment*refl*1.78:mix(pigment,refl,.127+.196*edge))+
         (.083*edgeLight+.176*strip+.077*edge)*vec3(1.,.998,.937))*contact;
   }
   if(mat<9.5)return pigment*2.396;
   if(mat<10.5)return pigment*(1.+3.48*pow(clamp(1.-abs(uv.y-.5)*2.,0.,1.),2.));
   if(mat<11.5){
      float line=texture2D(mmNoise,q*vec2(.286,.266)).b;
      return pigment*illumination*(.751+.291*line+.135*fleck)*(.681+.412*indirect)+.053*edge;
   }
   if(mat<12.5){
      return pigment*illumination*(.487+.488*indirect)*(.833+.139*fleck+.165*shade)*contact;
   }
   if(mat<14.5){
      vec3 image=mat<13.5?texture2D(mmLoans,uv).rgb:texture2D(mmPrints,uv).rgb;
      float surface=1.+close*.047*(sin(q.y*1641.731)*cos(q.x*1856.341));
      return image*vec3(1.037,1.012,.982)*(.902+.123*cone+.037*spot+.077*fleck)*surface;
   }
   if(mat<15.5)return pigment*(.643+.349*indirect)*(.732+.53*fleck)*contact;
   if(mat<16.5)return pigment*(.981+.064*shade)*(.685+.537*indirect)*contact;
   if(mat<17.5){
      float groove=.78+.221*close*cos(p.x*975.);
      float front=1.-smoothstep(.009,.027,abs(uv.y));
      vec3 base=mix(pigment*(.33+.247*normal.y)*groove,vec3(.467,.257,.021),front);
      return base+.018*edge;
   }
   return pigment*illumination*(.457+.611*indirect)*contact*(.777+.424*fleck);
}
`
function coatings(d){
 const {T,k,a}=d
 if(a.finishes)return
 const basis=new T.Matrix3().set(.99756999546,0,-.0696714013,0,1,0,.0696714013,0,.99756999546)
 const origin=new T.Vector3(-632.200034,20.59,-4710.036691)
 const seconds={value:0}
 if(k.animate)k.animate(t=>{seconds.value=t%1000})
 const fragment='uniform vec3 mmLevel,mmOrigin;uniform mat3 mmBasis;uniform float mmSeconds;varying vec3 vMM,vMMN;varying vec2 vMMU;\n'
 function layer(f,detail){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.userData.noShadow=true
   if(detail)m.userData.moDeck=detail===2?8:f+1
   m.customProgramCacheKey=()=>'museum.reflect.3'
   m.onBeforeCompile=s=>{
      const {noise,atlas,wood}=a.assets
      Object.assign(s.uniforms,{mmOrigin:{value:origin},mmBasis:{value:basis},mmNoise:{value:noise},
         mmLoans:{value:atlas},mmPrints:{value:a.artPieces},mmLight:{value:wood},mmSeconds:seconds,
         mmLevel:{value:new T.Vector3(f,floors[f],tops[f])}})
      s.vertexShader=fragment+s.vertexShader.replace('#include <project_vertex>',`
         vMM=mmBasis*((modelMatrix*vec4(position,1.)).xyz-mmOrigin);
         vMMN=mmBasis*mat3(modelMatrix)*normal;
         vMMU=uv;
         if(abs(floor(color.r*.5)-17.)<.1){
            float signMove=vMM.x>-9.478?1.:-1.;
            float shift=fract(mmSeconds*1.4259702)*signMove;
            float delta=-shift*.33591176;
            vec3 motion=vec3(0.,shift*((mmLevel.z-mmLevel.y+.33)/34.),delta);
            vMM+=motion;
            transformed+=motion*mmBasis;
         }
         #include <project_vertex>`)
      s.fragmentShader=fragment+museumShader+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=mmSurface(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return m
 }
 function text(f){
   const m=new T.MeshBasicMaterial({map:a.inscriptions,alphaTest:.265,vertexColors:true})
   m.userData.noShadow=true;m.userData.moDeck=f+1
   return m
 }
 a.finishes=floors.map((y,f)=>({frame:layer(f,false),objects:layer(f,true),letter:text(f)}))
 a.finishes[2].installation=layer(2,2)
 a.guard=new T.MeshBasicMaterial({color:0x86aeba,side:T.DoubleSide,transparent:true,opacity:.137,depthWrite:false,forceSinglePass:true})
 a.guard.userData.noShadow=true
}

const lingo=[
 'MoMA','Tickets','Information','Membership','Galleries    ↑','Sculpture Garden   →','West 54 Street   ↑','West 53 Street   ↑',
 'Museum Store','MoMA Design Store','The Museum of Modern Art','Projects','The David Geffen Wing','The Modern','Ticketing & Garden','Marron Atrium',
 'Architecture & Design','Kravis Studio','Collection & Water Lilies','Terrace Café','Escalators   ↑','Elevators   →','↑   Collection','Galleries    →',
 'Collection  1880–1950','Collection  1950–1980','Collection  1980–Now','Sculpture Garden','Film  /  Theaters','New York','Open daily','Books  and  Editions',
 'The Abby Aldrich Rockefeller Sculpture Garden','Garden overlook','The Studio','Design and the City','Modern  /  Contemporary','Art and Architecture','Art in Motion','The Donald and Catherine Marron Atrium',
 '0','1','2','3','4','5','6','501','515','Lobby','Garden   ↑','New  /  Editions','To the Terrace   →','The Collection','Please keep a little distance','Floor',
 'The Carroll and Milton Petrie Terrace Café','Coffee  /  Pastries','Lunch  /  Drinks','Please order here'
]
function typography(k,a){
 if(a.inscriptions){k.prepare?.queueTexture?.(a.inscriptions);return}
 const params=new Map()
 const map=k.tex(1536,1280,(c,w,h)=>{
   c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffffff'
   for(let l=0;l<lingo.length;l+=10)k.phases(function directionType(){
      for(let i=l;i<min(l+10,lingo.length);i++){
         const str=lingo[i],x=(i%3)*512,y=Math.floor(i/3)*48
         c.save()
         c.font=i===0?'900 54px Arial':'bold 41px Arial'
         let width=min(494,c.measureText(str).width)
         c.fillText(str,x+8,y+25,494)
         params.set(str,[x+5,y+1,width+6,46])
         c.restore()
      }
   })
   k.phases(function labels(){
      for(let i=0;i<galleryPlates.length;i++){
         const row=galleryPlates[i],[title,artist,date]=row.slice(4,7)
         const x=i%4*384,y=960+Math.floor(i/4)*156
         c.font='bold 31px Arial';c.fillText(artist,x+11,y+26,365)
         c.font='italic 28px Georgia';c.fillText(title,x+11,y+63,365)
         c.font='22px Arial';c.fillText(date+'    •    Oil on canvas',x+11,y+98,365)
         c.font='17px Arial';c.fillText('The Museum of Modern Art, New York',x+11,y+132,365)
         params.set(i,[x+3,y+1,378,151])
      }
   })
 })
 map.anisotropy=8
 k.onStageCancel?.(()=>{if(a.inscriptions!==map)discardGalleryMap(map)})
 k.phases(function signage(){
    map.needsUpdate=true
    a.inscriptions=map;a.locations=params
    k.prepare?.queueTexture?.(map)
 })
}
const plasterWhite=[0xf5f4f0,4],snow=[0xebebe9,4],ecru=[0xeceadd,11],tileWhite=[0xe4e0d1,11]
const oakSkin=[0xc09e7b,1],paleOak=[0xd4b696,1],slate=[0x696c68,2],whiteCeiling=[0xf7f6f0,3]
const walnutSkin=[0xb78054,5],birdMaple=[0x9a8977,6],greyMaple=[0x827b70,6],nickel=[0xbfc5c8,7]
const blued=[0x505559,7],blackGlass=[0x12191f,8],lamp=[0xfff7e0,9],exitLamp=[0x6eff79,9]
const plush=[0x202126,15],jet=[0x131619,16],iris=[0x43474a,16],soft=[0xa39e8e,18]
const ashFloor=[0x413938,19],tread=[0x777777,17]
const surfaces=[plasterWhite,snow,walnutSkin,jet,birdMaple,[0xd73924,4],blackGlass]
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,10,7)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint
 function use(f,detail=true){
    layer=a.finishes[f];paint=detail===2?layer.installation:detail?layer.objects:layer.frame
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.moColor===col&&g.moFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.moColor=col;g.moFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    if(!cylinders.has(n))cylinders.set(n,new T.CylinderGeometry(1,1,1,n))
    mat.compose(at.set(sum(x,X),sum(y,Y),sum(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(n),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    const [u,v,L,H]=a.locations.get(t)
    image(x,y,z,w,h,u/1536,v/1280,(u+L)/1536,(v+H)/1280,s,ry,rx,layer.letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(sum(x,u),y,sum(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(sum(x,X),sum(y,Y),sum(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 return {G,k,T,a,use,B:box,R:rod,O:orb,text,image,panel,slab,add,form,mat,incline}
}
// The canopy and the garden glazing share the skyline's roof field.
// Reflected rays near the pools first intersect the four enclosing walls.
const museumExterior=`
uniform float mcMode;
uniform float mcTime;
varying vec3 mcPoint;
varying vec3 mcNormal;
const mat3 mcField=mat3(.997570,0.,.0696714,0.,1.,0.,-.0696714,0.,.997570);
float mcEdge(vec2 p,float w){
   vec2 fw=min(fwidth(p),vec2(.29));
   vec2 t=(1.-smoothstep(vec2(w),fw+w+.0001,abs(fract(p+.5)-.5)))*(1.-smoothstep(vec2(.061),vec2(.26),fw));
   return max(t.x,t.y);
}
float mcSoft(vec2 v){return exp(-dot(v,v));}
float mcLeaves(vec2 q){
   vec2 u=floor(q);vec2 a=fract(q);
   a=a*a*(3.-2.*a);
   return mix(mix(tgRand(u),tgRand(u+vec2(1.,0.)),a.x),
      mix(tgRand(u+vec2(0.,1.)),tgRand(u+1.),a.x),a.y);
}
vec3 mcCourtyard(vec3 p,vec3 d){
   float x=(d.x>0.?96.18:38.42);
   float z=(d.z>0.?-18.23:-43.241);
   float a=(x-p.x)/(d.x+.000001),b=(z-p.z)/(d.z+.000001);
   vec3 q=p+min(a,b)*d;
   bool crossWall=a<b;
   bool north=!crossWall&&d.z<0.;
   float h=north?5.167:crossWall?27.24:36.;
   vec2 c=vec2(crossWall?q.z:q.x,q.y);
   vec2 grid=c/vec2(crossWall?1.954:2.167,crossWall?5.467:7.663);
   float ribs=mcEdge(grid,.027);
   float detail=tgRand(floor(grid));
   vec3 pane=mix(vec3(.049,.059,.058),vec3(.263,.314,.317),detail);
   vec3 field=north?vec3(.381,.397,.397):pane*(1.-.517*ribs);
   if(q.y>h){
      vec3 atmosphere=vec3(.572,.69,.817);
      #ifdef NY_SKY_AVAILABLE
       atmosphere=nySky(d*mcField,atmosphere,4.);
      #endif
      float line=(north?16.:26.)+45.*tgRand(vec2(floor(c.x/16.),7.));
      field=q.y>line?atmosphere:vec3(.307,.253,.208)*(1.-.713*mcEdge(c/vec2(2.87,3.426),.125));
   }
   // Green reflections at the two planting bands. Break the silhouette
   // with small leaves and carry some sky and glass between branches.
   float edgeZ=d.z>0.?-23.2:-38.18;
   float edgeX=d.x>0.?86.82:50.13;
   float t=(edgeZ-p.z)/(d.z+.000001);
   float t2=(edgeX-p.x)/(d.x+.000001);
   bool stand=t2>0.&&t2<t&&abs(p.z+t2*d.z+30.7)>.37;
   if(stand)t=t2;
   vec3 f=p+d*t;
   vec2 u=vec2(stand?f.z:f.x,f.y);
   float fleck=mcLeaves(u*6.)+.5*mcLeaves(u*17.);
   float cover=.76+.47*cos(.93*u.x)+.41*cos(1.51*u.x);
   float canopy=cover+.43*fleck-abs(f.y-6.5)*.227;
   if(stand)canopy-=1.03;
   if(t>0.&&t<min(a,b)&&f.y>1.19){
      vec3 leaf=vec3(.041,.092,.039)*(.37+.831*fleck);
      field=mix(field,leaf,smoothstep(.226,.427,canopy));
   }
   return field;
}
vec3 mcShimmer(vec3 p,vec3 v){
   vec2 uv=p.xz;
   float t=mcTime;
   vec2 slope=vec2(0.);
   float ripple=0.;
   if(p.x>74.){
      for(int j=0;j<2;j++){
         vec2 dv=uv-vec2(87.822,-30.751+(float(j)-.5)*1.124);
         float l=length(dv);
         float radius=max(.017,l);
         float wave=sin(39.*radius-8.76*t+float(j));
         slope+=.039*wave*dv/(radius*(radius+.343));
         ripple+=.088*(wave*.5+.5)/(radius+.74);
      }
   }
   float wind=sin(.463*t+uv.x*.892)+2.61*mcLeaves(uv*.677+t*.14);
   float windY=mcLeaves(uv*1.17+vec2(t*.313,.217*t));
   slope.x+=.021*cos(dot(uv,vec2(9.85,6.348))+t*1.347+windY*4.873)+.021*sin(uv.y*16.7+t*.823+wind);
   slope.y+=.046*sin(dot(uv,vec2(3.76,-13.1))-.934*t+wind*2.56)+.024*sin(uv.x*8.14-t*1.613+wind);
   float crest=mcLeaves(uv*vec2(7.,23.)+vec2(.41,.873)*t)-.5;
   slope+=vec2(.058,-.069)*crest+vec2(.049,.035)*(windY-.5);
   vec3 n=normalize(vec3(slope.x,1.,slope.y));
   vec3 r=reflect(-v,n);
   float f=pow(clamp(1.-dot(v,n),0.,1.),3.);
   vec3 upper=mcCourtyard(p,r);
   float seam=mcEdge((p.xz+.093*v.xz+.041*slope)/vec2(1.452,.772),.009);
   float light=.25+.75*smoothstep(54.,82.,p.x);
   vec3 basin=vec3(.016,.036,.027)*(.681+.383*light+.266*crest)*(1.-.431*seam);
   vec3 water=mix(basin,upper*(.52+.276*light),.164+.701*f);
   float glint=pow(max(.001,dot(r,normalize(vec3(.537,.714,-.196)))),29.);
   return water+vec3(.361,.425,.48)*ripple+vec3(.34,.347,.386)*glint;
}
vec4 mcFinish(vec3 base){
   vec4 result=vec4(base,1.);
   vec3 p=mcField*(mcPoint+vec3(632.200034,-20.59,4710.036691));
   vec3 view=normalize(cameraPosition-mcPoint);
   vec3 normalW=normalize(mcNormal);
   if(!gl_FrontFacing)normalW=-normalW;
   vec3 v=mcField*view,n=mcField*normalW;
   float side=1.-abs(dot(v,n));
   float fresnel=side*side*side;
   vec2 spread=vec2(length(fwidth(mcPoint)),length(fwidth(view)));
   vec2 plane=abs(n.y)>.618?p.xz:vec2(abs(n.z)>.512?p.x:p.z,p.y);
   if(mcMode==3.)result.rgb=mcShimmer(p,v);
   else{
   vec2 pane=plane/vec2(2.273,4.817);
   float panel=tgRand(floor(pane));
   vec3 nd=normalize(normalW+vec3(.0011*(panel-.5),.0021*sin(plane.x*3.37),.0014*(panel-.5)));
   vec3 r=reflect(-view,nd);
   vec3 skyline=tgVista(mcPoint,normalW,r,.824,.072,spread);
   if(mcMode==0.){
      vec2 panels=(plane+vec2(31.081,1.816))/vec2(1.54,2.768);
      float month=tgRand(floor(panels));
      float line=mcEdge(panels,.0031);
      float shine=clamp(.057+.23*fresnel,.0,.48);
      vec3 satin=vec3(.016,.021,.024)*(.324+.546*month+.141*sin(plane.x*.29));
      result.rgb=(satin+shine*skyline*vec3(.416,.57,.682))*(1.-.76*line)+.147*base;
   }
   else if(mcMode==1.){
      vec3 steel=vec3(.524,.54,.563);
      float brushed=mcLeaves(plane*vec2(4.,174.))*.027;
      float rim=.217-.18*abs(n.y);
      float depth=smoothstep(12.16,20.861,p.z);
      float bounce=mcSoft(vec2((p.x-5.)*.166,(p.z-15.34)*.486));
      vec3 reflected=steel*(.31+.062*brushed+.29*depth)+.31*skyline+.13*base;
      if(n.y<-.5&&p.y<5.){
         reflected*=.153+.147*fresnel;
         reflected+=vec3(1.276,.658,.236)*bounce*(.44+.71*pow(max(0.,dot(v,normalize(vec3(.0,-.28,.84)))),14.));
      }
      if(n.y<-.5&&p.y>7.)reflected+=vec3(.108,.146,.213);
      result.rgb=reflected+rim*vec3(1.,.921,.812);
   }
   else if(mcMode==2.){
      vec2 pos=plane-vec2(-43.642,.167);
      vec3 q=mcField*r;
      float vertical=abs(n.z)>.656?1.:0.;
      if(vertical>.5)pos.x-=.617;
      vec2 size=vertical>.5?vec2(2.159,3.864):vec2(1.941,4.8);
      vec2 along=pos/size;
      vec2 cell=floor(along),f=fract(along)-.5;
      float lamp=tgRand(cell+4.);
      float recess=.083+lamp*.83;
      vec2 room=f+vec2((vertical>.5?q.x:q.z)*.32,q.y*.414)*recess;
      float net=mcEdge(room+vec2(.5,.538),.013);
      float curtain=step(.78,lamp)*smoothstep(-.08,.243,f.y);
      float glass=mcEdge(along,.009);
      float light=mcSoft(vec2(room.x*4.71,(room.y-.231)*59.93));
      vec3 inner=vec3(.111,.098,.081)*(.31+.537*lamp)*(1.-.722*net);
      inner+=vec3(.658,.507,.367)*light+vec3(.2,.192,.162)*curtain;
      float depth=smoothstep(0.,3.,p.y)*smoothstep(-.1,.1,q.y);
      vec3 environment=skyline*vec3(.768,.928,.958);
      if(p.y<19.&&p.x>38.1&&p.z< -17.)environment=mix(vec3(.166,.212,.223),environment,.716);
      result.rgb=(mix(inner,environment,.292+.475*fresnel)+vec3(.009,.013,.013))*(1.-.59*glass)+.033*base;
   }
   else{
   bool interior=p.z>10.?v.z<.0:v.x<0.;
   float tinted=p.z>10.?1.:1.32;
   float seeThrough=interior?.087:.169*tinted;
   result.a=mix(seeThrough,.736,sqrt(max(.0,fresnel)));
   vec3 reflection=skyline*vec3(.652,.812,.917);
   if(p.z< -17.&&p.x>36.1&&!interior){
      vec3 hit=mcCourtyard(p+vec3(.48,0.,0.),mcField*r);
      reflection=mix(reflection,hit,.431);
   }
   result.rgb=reflection+base*.087;
   }
   }
   return result;
}
`
function museumSkins(d){
 const {k,T,a}=d
 if(a.outer)return a.outer
 const outer=[]
 for(let i=0;i<5;i++){
    const clear=i===4
    const m=new T.MeshStandardMaterial({color:i===0?0x161b1e:i===1?0xbcbcb7:i===2?0x334a50:0x617379,
       roughness:.43,metalness:.26,transparent:clear,depthWrite:!clear,side:clear?T.DoubleSide:T.FrontSide,forceSinglePass:clear})
    if(clear||i===3)m.userData.noShadow=true
    m.customProgramCacheKey=()=>'museum.courtyard.2'
    m.onBeforeCompile=s=>{
       const fields='varying vec3 mcPoint;varying vec3 mcNormal;\n'
       s.vertexShader=fields+s.vertexShader.replace('#include <project_vertex>',`
         mcPoint=(modelMatrix*vec4(position,1.)).xyz;
         mcNormal=mat3(modelMatrix)*normal;
         #include <project_vertex>`)
       s.uniforms.mcTime=k.time||{value:0};s.uniforms.mcMode={value:i}
       s.fragmentShader=museumExterior+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec4 finishMC=mcFinish(outgoingLight);
          outgoingLight=finishMC.rgb;
          diffuseColor.a=finishMC.a;
          #include <opaque_fragment>`)
       window.CityTowerGlazing.environment(k,s)
    }
    outer.push(m)
 }
 a.outer=outer
 return outer
}
function facade(d){
 const {B,R,P,G,volume,k,mid,near,skin,screen,entry,bright,type,a,T}=d
 const [shellBlack,brushed,mirror,water,laminate]=near?museumSkins(d):[0x151b20,steel]
 if(!near){
    volume(-27.4,-29.27,24.55,30.51,-3,35.61,'steel')
    volume(-33.51,1.106,36.974,29.968,-3,31.479,ink)
    volume(.174,-13.66,31.388,59.568,-4,35.92,shellBlack)
    volume(27,-31.486,22.55,26.033,-1,32.847,'plate')
    if(!mid)return
    screen(-43.987,16.147,0,15.671,-.285,27.943,7,false)
    screen(-33.476,16.179,0,4.927,-.298,28.101,2,false)
    screen(-16.583,16.168,0,27.807,-.113,5.923,9,false)
    screen(5,16.166,0,12.795,-.31,8.767,7,false)
 }else{
    // Exterior walls have actual thickness. Close the east wing against
    // Museum Tower. Keep west glass, the doors and the garden end open.
    const hx=(x,u,z,h,t)=>B(sum(x,u),h*.5-.277,z,u-x,h+.555,.221,t)
    const hz=(x,z,v,h,t)=>B(x,h*.5-.28,sum(z,v),.223,h+.562,v-z,t)
    hz(-51.976,NW,ZS,32.36,skin('steel'))
    hx(XI-.24,XW-.067,-13.917,32.41,skin('steel'))
    hz(-39.216,ZN,-13.841,35.723,skin('steel'))
    hz(15.776,GN+.009,ZS,35.817,shellBlack)
    hx(15.705,XG+.077,-18.217,32.749,skin('plate'))
    hx(XW-.21,-1.496,-44.612,35.711,skin('steel'))
    hx(11.486,XG+.151,-44.617,32.775,skin('plate'))
    B(4.998,20.841,-44.621,13.199,29.617,.244,skin('steel'))
    B(26.844,30.326,-31.378,23.149,4.937,26.657,skin('plate'))
    B(-45.713,30.318,1.167,12.81,4.213,30.134,shellBlack)
    B(-11.979,35.527,-19.028,55.716,.794,51.29,roof)
    B(-34.831,35.529,11.373,9.801,.797,9.735,roof)
    B(2.901,35.528,11.373,25.858,.795,9.742,roof)
    // A deep setback over the 53rd Street terrace.
    for(let x of [-29.98,-9.998])B(x,31.682,11.36,.335,7.071,9.822,shellBlack)
    B(-45.753,32.424,1.12,12.723,.19,30.168,roof)
    B(26.943,32.768,-31.423,22.998,.171,26.585,roof)
    // Solid dark panels on the original Taniguchi building.
    B(-16.357,17.13,16.036,29.431,22.286,.167,shellBlack)
    B(6.976,18.598,16.043,17.705,19.096,.159,shellBlack)
    B(13.764,4.344,16.043,4.628,9.705,.158,shellBlack)
    B(-3.217,2.795,16.044,3.346,6.431,.163,shellBlack)
    B(-34.774,31.623,16.173,10.373,6.861,.182,shellBlack)
    B(2.807,31.628,16.201,26.377,6.949,.179,shellBlack)
    // A daylight gallery, blade stair and street-facing bookshop.
    function frontGlass(x,u,z,y,Y,n,interlayer=false){
       P(sum(x,u),sum(y,Y),z,u-x,Y-y,laminate)
       for(let j=0;j<=n;j++){
          const v=x+(u-x)*j/n
          B(v,sum(y,Y),z-.024,.046,Y-y,.079,ink)
          if(j>0&&j<n){
             B(v,sum(y,Y),z-.183,.055,Y-y,.284,d.glass)
             for(let t of [y+.196,Y-.196])B(v,t,z+.014,.144,.085,.095,steel)
          }
       }
       for(let t of [y,Y])B(sum(x,u),t,z+.046,u-x,.081,.169,dark)
    }
    for(let [y,Y,n]of [[-.481,5.947,6],[6.277,11.455,5],[11.806,16.914,5],[17.274,27.912,5]]){
       if(y<1){
          frontGlass(-51.872,-36.021,15.943,westLevel+3.297,Y,n,true)
          frontGlass(-51.872,westDoorX-westDoorW,15.943,y,westLevel+3.289,5,true)
          frontGlass(westDoorX+westDoorW,-36.021,15.943,y,westLevel+3.289,1,true)
          B(-46.176,-.427,15.869,11.601,1.227,.177,ink)
          B(-36.491,-.379,15.877,1.138,1.105,.161,ink)
       }else frontGlass(-51.872,-36.021,15.943,y,Y,n,true)
       B(-43.943,Y+.158,15.961,15.893,.314,.184,ink)
    }
    frontGlass(-35.96,-30.96,15.956,.017,28.034,2)
    for(let x of [-35.989,-30.918])B(x,14.096,16.012,.136,28.038,.204,black)
    frontGlass(-30.861,-8.648,15.945,-.236,5.978,8)
    screen(5,-44.519,PI,12.873,3.292,6.228,6,true)
    for(let s of S)screen(5+s*4.111,-44.517,PI,4.584,-.371,3.271,3,true)
    B(5,3.19,-44.519,4.006,.158,.263,steel)
    for(let i=0;i<5;i++){
       const y0=floors[i+1],Y=tops[i+1]
       if(i===0)entry(38.282,-29,Q,12.719,y0,Y)
       else screen(38.272,-31.365,Q,25.789,y0,Y,11,laminate,ink)
       B(38.378,Y+.171,-31.458,.276,.373,26.083,ink)
    }
    for(let [z,Z]of [[ZN,-35.344],[-22.662,GN]])screen(38.268,sum(z,Z),Q,Z-z,-.336,5.911,4,true,ink)
    for(let x of [-4.852,-8.592])B(x,2.883,15.976,.116,6.122,.247,ink)
    screen(-6.697,15.958,0,3.732,3.178,5.937,2,true,ink)
    for(let s of S)screen(-6.713+s*1.593,15.959,0,.651,-.314,3.151,1,true,ink)
    B(-6.703,3.117,15.974,2.646,.101,.186,dark)
    // Front steel and glass strip to the retail floor, with a top-hung
    // fascia dividing the street and ground-level lounge.
    B(-19.591,.031,15.967,22.391,.38,.166,black)
    B(-29.559,15.573,16.183,.297,19.429,.548,shellBlack)
    const g=new T.PlaneGeometry(6.336,2.454),uv=g.attributes.uv
    B(-6.709,4.307,15.969,3.573,1.172,.049,shellBlack)
    type('MoMA',-6.724,4.331,16.012,2.306,.778)
    for(let i=0;i<4;i++)uv.setXY(i,(3+506*uv.getX(i))/1024,1-(3+187*(1-uv.getY(i)))/1280)
    k.add(g,a.signage,new T.Matrix4().makeRotationZ(-Q).setPosition(-29.402,20.617,16.482))
 }
 if(!near)type('MoMA',-20.743,16.82,16.233,10.822,4.094)
 B(5,4.587,16.964,12.841,.108,7.956,brushed)
 B(5,4.552,20.947,12.862,.129,.029,brushed)
 if(!near)return
 // Seamless reflected entrances with double-height returns behind the canopy.
 for(let q of S){
    const x=5+q*6.526
    B(x,4.34,14.591,.24,9.201,3.289,brushed)
    for(let z of [13.167,14.663,15.987])B(x-q*.117,4.363,z,.034,8.882,.019,seal)
    for(let y of [1.178,3.104,4.547,6.511])B(x-q*.117,y,14.587,.037,.02,3.193,seal)
 }
 B(5,8.837,14.551,12.993,.221,3.45,brushed)
 for(let i=0;i<8;i++)B(-1.354+1.817*i,8.727,14.564,.019,.026,3.171,ink)
 B(5,10.075,13.017,13.04,2.46,.257,ink)
 screen(5,ZE,0,12.81,3.319,8.73,7,laminate,ink)
 B(5,3.276,13.061,12.782,.147,.264,steel)
 for(let s of S){
    screen(5+s*5.212,ZE,0,2.409,.171,3.289,1,true,ink)
    const x=5+s*3.146
    G(x,.212,ZE-.266,0,()=>{
       R(0,0,0,0,2.904,0,.046,steel,9)
       for(let [y,h,r]of [[.018,.045,1.26],[2.893,.126,1.303],[2.979,.166,1.288]])
          R(0,y-h*.5,0,0,y+h*.5,0,r,y<.06?dark:steel,24)
       for(let t=0;t<3;t++)G(0,0,0,2.094*t+.17*s,()=>{
          B(.631,1.399,0,1.217,2.689,.027,d.glass)
          B(1.232,1.423,0,.046,2.791,.057,steel)
          for(let y of [.141,.941,2.729])B(.631,y,0,1.197,.041,.054,steel)
       })
       for(let q of S){
          for(let j=-2;j<=2;j++)G(0,0,0,q*Q+j*.259,()=>{
             B(0,1.428,1.252,.33,2.866,.032,d.glass)
             B(.161,1.426,1.241,.023,2.852,.046,dark)
          })
       }
    })
    B(5+s*1.81,1.648,ZE,.079,3.061,.173,ink)
    B(5+s*1.93,1.539,ZE-.407,.056,2.994,.995,d.glass)
    R(5+s*1.728,.851,ZE+.125,5+s*1.728,1.535,ZE+.125,.023,steel,7)
 }
 B(4.981,.083,ZE,3.583,.244,.243,steel)
 for(let z of [13.263,17.861])for(let j=0;j<7;j++)B(-.392+j*1.796,4.503,z,.078,.04,.072,bright)
 for(let y of [2.83,5.447,8.137,10.898,13.723,16.536,19.23,22.041,24.794]){
    B(-33.47,y,15.991,4.917,.034,.09,blued[0])
 }
 for(let i=0;i<13;i++)B(-51.455+1.291*i,27.784,15.768,.036,.131,.223,bright)
 B(5,3.111,ZE,3.853,.166,.259,0x303233)
 B(5,3.121,ZE+.161,.169,.034,.049,red)
}

function floorCase(d,H,f){
 const {G,B,R,use,panel,slab,a}=H
 const y=floors[f],h=tops[f]-y
 use(f,false)
 for(let r of decks[f]){
    const material=f===0||f===1&&r[0]<1?slate:f===4&&r[0]<-37?ashFloor:f===2||f===5?oakSkin:paleOak
    if(f===6){
       const outside=carve([r],terrace6)
       for(let q of outside)panel(q,y-.125,.25,material)
    }else panel(r,y-.122,.244,material)
 }
 if(f===6)panel(terrace6,y-.121,.242,tileWhite)
 const ceiling=f===0?carve([store],well):f===6?carve(carve([shell],terrace6),atrium):
       f===5?[...decks[6],annex,projects]:decks[f+1]
 for(let t of ceiling)panel(t,tops[f]+.038,.076,f===4&&t[0]< -37.89?jet:whiteCeiling)
 // The separate ceiling over the store opening is the street soffit.
 if(f===1){
    westPortal(H)
    B(5.012,10.086,12.916,12.984,2.776,.092,whiteCeiling)
    B(5,4.443,13.298,10.883,.035,.041,lamp)
    B(5,4.438,20.744,11.938,.022,.047,nickel)
    const ramp=(x,w,z,Z,Y)=>{
       const base=.208,low=Y,ang=atan2(base-low,Z-z)
       B(x,(base+low)*.5-.091,(z+Z)*.5,w,.182,hypot(base-low,Z-z),slate,0,ang)
    }
    ramp(5,12.826,ZE,15.571,.027)
    B(5,-.066,16.752,12.826,.186,2.389,slate)
    ramp(-6.729,3.84,ZS,17.877,.031)
    B(5,-.029,-45.131,4.774,.288,1.466,slate,0,-.115)
    B(69,.011,-44.752,4.912,.221,1.922,ecru,0,-.099)
 }
 function wall(axis,v,a1,b1,kind=0,t=.187,header=0){
    const w=b1-a1
    G(axis?sum(a1,b1):v,y,axis?v:sum(a1,b1),axis?0:-Q,()=>{
       if(kind===7){
          B(0,(h+header)*.5,0,w,h-header,.04,a.guard)
          for(let s of S)B(s*(w/2-.03),h*.5,0,.06,h,.094,blued)
          if(header)B(0,header+.016,.003,w+.09,.075,t+.103,nickel)
          for(let j=1;j<w/2.944;j++)B(-w/2+j*2.944,(h+header)*.5,0,.039,h-header,.063,blued)
          B(0,h-.068,.001,w,.134,.166,jet)
          return
       }
       const surf=surfaces[kind]
       B(0,(h+header)*.5+.005,0,w,h-header+.01,t,surf)
       if(!header){
          B(0,.044,0,w-.004,.081,t+.016,kind===3?0x151618:0xb2ada4)
          B(0,.097,0,w-.006,.009,t+.018,0x676866)
       }else{
          const metal=f>=2?jet:nickel
          B(0,header+.016,.003,w+.09,.075,t+.103,metal)
          for(let s of S){
             B(s*(w*.5-.025),header*.5,.001,.073,header-.02,t+.096,metal)
             B(s*(w*.5-.046),header*.5,.003,.023,header-.026,t+.126,nickel)
          }
          if(f>1&&w>3.17)B(0,header-.029,.008,w-.19,.013,.071,lamp)
       }
    })
 }
 for(let v of exhibits[f].walls)wall(...v)
 for(let v of exhibits[f].openings)wall(...v)
 if(f===0){
    wall(0,store[0],store[2],store[3],2)
    wall(0,store[1],store[2],store[3],2)
    wall(1,store[2],store[0],store[1],1)
    wall(1,store[3],store[0],store[1],1)
 }else{
    // Opaque backing within the outer cladding. Leave the blade
    // landing, east court windows, retail strip and lobby portal open.
    if(f===1){
       wall(1,ZN,XW,-1.451)
       wall(1,ZN,11.502,XG)
       wall(1,ZS,-4.837,-1.615,3)
       wall(1,ZS,11.621,XR,3)
       for(let x of [-1.581,11.561])wall(0,x,ZE,ZS,3)
    }else wall(1,ZN,XW,f<6?XG:XR)
    wall(0,XW,ZN,f===6?ZS:NW,0)
    if(f<6){
       wall(0,XR,GN,ZS,f===1?2:1)
       wall(1,GN,XR,XG,3)
       wall(0,XI,NW,ZS,f===4||f===5?3:0)
       wall(1,NW,XI,XW)
       if(f===2){
          wall(1,ZS,-30.963,-1.618,1)
          wall(1,ZS,11.61,XR,1)
       }
       if(f>2)wall(1,ZS,-30.967,XR,f===4?5:0)
    }else{
       wall(0,XR,ZN,ZS,3)
       wall(1,ZS,XW,terrace6[0],2)
       wall(1,ZS,terrace6[1],XR,3)
    }
 }
 // Tall and short panes share straight steel caps. The low barrier at
 // the Monet triptych has fine cord and spun bases instead of glass.
 function glassRail(x,z,X,Z,c=0){
    const w=hypot(X-x,Z-z),h=c===2?.272:1.137,n=Math.ceil(w/(c===2?3.33:1.997))
    G(sum(x,X),y,sum(z,Z),atan2(z-Z,X-x),()=>{
       if(c===2){
          B(0,h,0,w,.008,.009,jet)
          for(let j=0;j<=n;j++){
             const u=w*(j/n-.5)
             R(u,.005,0,u,h+.016,0,.009,nickel,7)
             R(u,.002,0,u,.029,0,.095,nickel,11)
          }
          return
       }
       B(0,.572,0,w,1.107,.026,a.guard)
       B(0,.048,0,w,.082,.079,c===1?blued:nickel)
       B(0,h,0,w,.037,.041,nickel)
       for(let j=0;j<=n;j++){
          const x=w*(j/n-.5)
          B(x,.579,0,.011,1.104,.034,0x7b9696)
          for(let t of S)B(x+t*.119,.133,0,.047,.047,.046,blued)
       }
    })
 }
 for(let v of exhibits[f].rails)glassRail(...v)
 if(f===6)glassRail(terrace6[0],ZS-.184,terrace6[1],ZS-.184)
 if(f>2){
    for(let [x,z,u,v]of [[atrium[0],atrium[2],atrium[1],atrium[2]],[atrium[1],atrium[2],atrium[1],atrium[3]],
      [atrium[1],atrium[3],atrium[0],atrium[3]],[atrium[0],atrium[3],atrium[0],atrium[2]]]){
       const w=hypot(u-x,v-z)
       G(sum(x,u),y,sum(z,v),atan2(z-v,u-x),()=>{
          B(0,-.144,0,w+.079,.321,.094,plasterWhite)
          B(0,-.327,-.063,w-.144,.039,.057,lamp)
       })
    }
 }
 if(f===6){
    const [l,r,t,b]=atrium
    B(sum(l,r),34.993,sum(t,b),r-l+.78,.113,b-t+.61,whiteCeiling)
    B(sum(l,r),34.85,sum(t,b),r-l-.876,.119,b-t-.883,[0xdef0ff,9])
    for(let j=0;j<10;j++)B(l+.45+(r-l-.9)*j/9,34.602,sum(t,b),.123,.587,b-t-.761,snow)
    for(let j=0;j<7;j++)B(sum(l,r),34.588,t+.47+(b-t-.94)*j/6,r-l-.67,.446,.126,snow)
 }
}

function westPortal(H){
 const {B,R,a,use,text}=H
 use(1,false)
 const x=westDoorX,w=westDoorW,z=westHead,Z=westFoot,q=westLevel
 // A short interior flight takes up the difference between the level
 // gallery slab and the downhill end of the sampled street terrain.
 B(x,q-.122,sum(Z,ZS+.397),w*2,.244,ZS+.397-Z,slate)
 const h=(floors[1]-q)/6,dz=(Z-z)/6
 for(let j=0;j<6;j++){
    const y=floors[1]-j*h,t=z+(j+.5)*dz
    B(x,y-.112,t,2*w,.224,dz,slate)
    B(x,y-.012,t+dz*.462,w*2-.025,.026,.026,nickel)
    B(x,y-.017,t+dz*.33,w*2-.186,.038,.055,iris)
 }
 for(let s of S){
    const u=x+s*w
    B(u-.014*s,q+.041,sum(z,ZS),.048,2.281,ZS-z,a.guard)
    B(u-.014*s,q+1.128,sum(z,ZS),.048,.039,ZS-z,nickel)
    B(u-.014*s,.19,sum(z,ZS),.048,.083,ZS-z,nickel)
    R(u-.153*s,floors[1]+1.007,z,u-.153*s,q+1.007,Z,.032,nickel,9)
    for(let j=0;j<3;j++)R(u,q+.12,z+(j+.23)*.767,u-.152*s,floors[1]+1.008-(j+.23)*h*2,z+(j+.23)*.767,.014,blued,5)
    B(x+s*1.414,q+1.497,ZS-.042,.112,2.973,.134,jet)
    B(x+s*1.36,q+1.473,ZS-.594,.041,2.916,1.215,a.guard)
    R(x+s*1.281,q+.926,ZS-.846,x+s*1.281,q+1.593,ZS-.846,.025,blued,7)
    for(let y of [.047,2.856])B(x+s*1.366,q+y,ZS-.586,.067,.076,1.196,jet)
 }
 B(x,q+2.954,ZS-.043,w*2+.031,.159,.144,jet)
 B(x,q+3.146,ZS+.024,w*2-.012,.342,.071,jet)
 text('Projects',x,q+3.151,ZS+.073,1.232,.239,0,plaster)
 text('West 53 Street   ↑',x,q+3.151,ZS-.121,1.677,.219,PI,plaster)
 B(x,q+.006,ZS-.421,2.421,.018,.711,iris)
}
function switchback(H,p,f){
 const {B,R,use,a,slab,incline}=H
 use(f,false)
 const {x,w,z,t,end,s,n}=p,y=floors[f],rise=(floors[f+1]-y)*.5,Y=y+rise
 const thickness=p===blade?.163:.141,metal=p===blade?nickel:jet
 const run=(t-z)/n,riser=rise/n,mid=sum(z,t),l=abs(t-z)
 // Each pair of flights shares a roof-hung steel spine. The last
 // stair turns away from 53rd Street into the visitor café.
 B(x,Y-thickness*.5,sum(t,end),2*w,thickness,abs(end-t),metal)
 B(x,Y-.013,sum(t,end),2*w-.018,.068,abs(end-t)-.011,paleOak)
 if(p===blade){
    B(x,Y,mid,.152,rise*2+.031,l+.113,metal)
    for(let i=0;i<=5;i++)B(x,Y,z+(t-z)*i/5,.171,rise*2-.209,.033,blued)
    for(let u of S){
       const a=x+u*(w+.121)
       B(a,Y,mid,.205,rise*2+.013,l+.082,birdMaple)
       B(a,Y,sum(t,end),.197,rise*2+.017,abs(end-t)+.044,birdMaple)
       for(let j=0;j<4;j++)B(a-.107*u,Y,z+(end-z)*j/4,.019,rise*2,.012,0x4b4844)
    }
 }else{
    B(x,Y,mid,.126,2*rise-.027,l+.012,jet)
    B(x,Y-.111,end,2*w+.055,.22,.172,jet)
 }
 for(let side of S){
    const cx=x+side*s*w*.5
    const start=side>0?z:t,dz=side*run,y0=side>0?y:Y,y1=y0+rise,stop=start+dz*n
    incline(cx,y0-.079,start,cx,y1-.079,stop,w-.112,.176,metal)
    for(let i=0;i<n;i++){
       const u=start+dz*(i+.5),h=y0+riser*(i+1)
       B(cx,h-riser*.543,u,w-.129,riser*1.086,abs(dz),paleOak)
       B(cx,h-.015,u-dz*.465,w-.133,.031,.024,0xa79272)
       B(cx,h-.037,u-dz*.508,w-.215,.007,.008,0x5a5041)
    }
    for(let j of S){
       const px=cx+j*(w*.5-.018)
       const px1=cx+j*(w*.5-.142)
       slab([px,y0-.116,start],[px,y1-.116,stop],[px,y1+1.125,stop],[px,y0+1.125,start],a.guard)
       R(px,y0+1.128,start,px,y1+1.128,stop,.012,0x5b7472,5)
       R(px1,y0+1.021,start,px1,y1+1.021,stop,.029,nickel,9)
       for(let i=0;i<n;i+=3){
          const u=start+(i+.53)*dz,l=y0+(i+.53)*riser
          R(px-.052,l+.016,u,px+.052,l+.016,u,.035,blued,7)
          B(px-j*.033,l+.227,u,.027,.103,.068,lamp)
          if(i%6===0)R(px,l+.936,u,px1,l+1.022,u,.014,nickel,6)
       }
    }
    if(p!==blade){
       const px=x+side*w
       B(px,Y+.521,sum(t,end),.031,1.117,abs(t-end),a.guard)
       B(px,Y+1.093,sum(t,end),.032,.039,abs(t-end),nickel)
    }
 }
 if(p!==blade){
    B(x,Y+.536,end,2*w,1.09,.032,a.guard)
    R(x-w,Y+1.091,end,x+w,Y+1.091,end,.023,nickel)
 }
 // Fill in the three level edges where no tread leaves a landing.
 function stop(x1,x2,y){
    B(sum(x1,x2),y+.568,p.z-.03*s,abs(x2-x1),1.133,.027,a.guard)
    R(x1,y+1.139,p.z-.03*s,x2,y+1.139,p.z-.03*s,.017,nickel)
    B(sum(x1,x2),y+.067,p.z-.03*s,abs(x2-x1),.124,.093,metal)
 }
 if(f===p.a)stop(x,x-w*s,y)
 if(f===p.b-1)stop(x,x+w*s,y+2*rise)
}
function escalatorPair(H,f){
 const {B,R,slab,use,a,incline}=H
 use(f,false)
 const y=floors[f],Y=floors[f+1],dz=(esB-esA)/esSteps,dy=(Y-y)/esSteps
 const w=esW
 incline(esX,y-.21,esA,esX,Y-.21,esB,w*2-.012,.357,blued)
 for(let j of [-1,0,1]){
    const x=esX+j*w
    incline(x,y+.06,esA,x,Y+.06,esB,.176,.29,nickel)
    incline(x,y+1.095,esA,x,Y+1.095,esB,.128,.115,jet)
    incline(x,y+.977,esA,x,Y+.977,esB,.072,.129,nickel)
    slab([x,y+.13,esA],[x,Y+.13,esB],[x,Y+1.023,esB],[x,y+1.023,esA],a.guard)
    for(let t=0;t<2;t++){
       const h=t?Y:y,z=t?esB:esA,k=t?-1:1
       B(x,h+.563,z+k*.366,.039,.974,.746,a.guard)
       B(x,h+1.094,z+k*.372,.128,.1,.759,jet)
       B(x,h+.981,z+k*.375,.083,.135,.773,nickel)
       B(x,h+.112,z+k*.432,.193,.204,1.052,iris)
       B(x,h+.305,z+k*.779,.152,.528,.191,blued)
       R(x,h+.342,z+k*.88,x,h+.342,z+k*.897,.049,j*k>=0?exitLamp:[0xe13620,9],8)
       for(let b=0;b<4;b++){
          const point=r=>[x,h+.809+.282*cos(r*PI/4),z+k*(.747+.285*sin(r*PI/4))]
          R(...point(b),...point(b+1),.052,jet,6)
       }
    }
 }
 for(let side of S){
    const x=esX+side*w*.5
    for(let j=0;j<esSteps;j++){
       const z=esA+dz*(.5+j),h=y+dy*(.5+j)
       B(x,h-dy*.528,z,w-.204,1.056*dy,abs(dz),tread)
    }
    for(let j=0;j<2;j++){
       const h=j?Y:y,z=j?esB:esA,k=j?-1:1
       B(x,h+.023,z+.51*k,w-.164,.046,1.083,nickel)
       for(let i=-3;i<=3;i++)B(x,h+.052,z+k*(.526+.151*i),w-.227,.014,.01,blued)
       B(x,h+.052,z+.186*k,w-.216,.015,.041,0xd7b039)
    }
 }
 if(f===1){
    B(esX,Y*.5,esB+.131,2*w+.012,Y-.393,.149,iris)
    for(let x of [esX-w,esX+w]){
       slab([x,y,esA-.662],[x,y,esB],[x,Y-.243,esB],[x,y+.016,esA-.662],blued)
    }
 }
}
function retailSteps(H){
 const {use,G,R,B,a,slab,incline}=H
 use(0,false)
 const t=(shopB-shopA)/nShop,y=floors[0],Y=floors[1],h=(Y-y)/nShop
 const center=sum(shopA,shopB)
 incline(shopA,y-.092,shopZ,shopB,Y-.092,shopZ,2*shopW,.207,jet)
 for(let i=0;i<nShop;i++){
    const x=shopA+t*(i+.5),v=y+h*(i+1)
    B(x,v-h*.525,shopZ,t,h*1.05,shopW*2-.091,paleOak)
    B(x-t*.437,v-.017,shopZ,.055,.033,shopW*2-.226,0x987555)
 }
 for(let s of S){
    const z=shopZ+shopW*s
    slab([shopA,y-.132,z],[shopB,Y-.132,z],[shopB,Y+1.09,z],[shopA,y+1.09,z],a.guard)
    incline(shopA,y-.031,z,shopB,Y-.031,z,.066,.291,jet)
    R(shopA,y+1.094,z,shopB,Y+1.094,z,.014,0x567976)
    R(shopA,y+1.007,z-s*.134,shopB,Y+1.007,z-s*.134,.026,nickel,7)
    for(let j=0;j<7;j++){
       const x=shopA+t*(j*4+.824),u=y+h*(j*4+.824)
       R(x,u+.892,z,x,u+1.008,z-.123*s,.017,nickel,5)
       B(x,u+.184,z,.064,.061,.081,lamp)
    }
 }
 B(shopB-.224,y+2.019,shopZ,.393,4.079,2*shopW-.097,jet)
 for(let i=0;i<14;i++)B(shopB-.422,y+1.913,shopZ+(i-6.5)*.209,.062,3.694,.027,nickel)
}
function bank(H,f){
 const {B,R,G,use,text}=H
 use(f,true)
 G(liftX,floors[f],liftWall+.103,0,()=>{
    B(0,1.948,0,7.568,3.894,.066,birdMaple)
    for(let s of S){
       G(s*1.702,0,.048,0,()=>{
          B(0,1.348,0,2.091,2.693,.119,jet)
          for(let a of S){
             B(a*.477,1.289,.074,.938,2.547,.044,nickel)
             B(a*1.041,1.346,.048,.078,2.683,.135,blued)
             B(a*.929,1.261,.117,.048,2.476,.034,0x737778)
          }
          B(0,.011,.161,2.098,.022,.319,nickel)
          B(0,2.831,.027,.621,.202,.063,jet)
          text(String(f),0,2.832,.068,.076,.15,0,0xfbfdff)
          for(let t of S)B(.227*t,2.832,.068,.048,.041,.022,t===s?lamp:iris)
       })
    }
    B(0,1.11,.047,.149,.47,.049,blued)
    for(let s of S)R(0,1.116+.088*s,.086,0,1.116+.088*s,.099,.043,s<0?nickel:lamp,9)
    text(String(f),3.176,1.782,.068,.482,.846)
    text(labels[f],0,3.457,.06,min(5.916,labels[f].length*.187),.333)
 })
}

function pictures(H,f){
 const {B,G,use,text,image,R}=H
 use(f)
 const y=floors[f],h=tops[f]-y
 const rows=exhibits[f].paint
 for(let [id,x,z,dir,w,t,center,frame]of rows){
   const isLoan=id<8,bracket=frame?.117:.024
   G(x,y+center,z,artDirs[dir],()=>{
      const backing=frame?0x5d4833:0x463e38
      if(id!==0)B(0,-.006,-.036,w+bracket*2,t+bracket*2,.071,backing)
      if(id!==0)B(0,-.01,-.019,w+bracket*2+.011,t+bracket*2+.024,.021,0x7b746b)
      if(isLoan){
         const [u,v,W,L]=galleryPlates[id]
         if(id===0){
            // An inward lean at each join follows the treatment of
            // the three 4.248 m canvases rather than a single wide slab.
            const theta=.162,half=2.124,ct=cos(theta),st=sin(theta)
            for(let j=0;j<3;j++){
               const side=j-1
               const left=j===0?0:j===1?.3324:.6751,right=j===0?.3324:j===1?.6751:1
               const x=side*(half*(1+ct)+.008)
               G(x,0,side?st*half:0,-theta*side,()=>{
                  if(side){
                     const dw=4.993,shift=side*(dw*.5-half)
                     B(shift,h*.5-center,-.18,dw,h-.018,.186,snow)
                     B(shift,.047-center,-.088,dw-.02,.087,.011,0xb0aca2)
                     const edge=side*(dw-half-.128)
                     B(edge,h*.5-center,-.557,.198,h-.027,.852,snow)
                     if(side<0){
                        B(-half-.365,1.29-center,-.048,.363,.195,.044,0xe9e8e2)
                        text(id,-half-.365,1.29-center,-.021,.319,.126)
                     }
                  }
                  B(0,0,-.029,4.254,2.008,.086,0x564a3b)
                  image(0,0,.018,4.248,2,(u+W*left+2)/2048,(v+3)/1280,(u+W*right-2)/2048,(v+L-3)/1280,[0xffffff,13])
               })
            }
         }else image(0,0,.006,w,t,(u+1)/2048,(v+1)/1280,(u+W-1)/2048,(v+L-1)/1280,[0xffffff,13])
      }else{
         const n=(id-8)%24,u=(n%6)*256,v=Math.floor(n/6)*256
         image(0,0,.006,w,t,(u+3)/1536,(v+3)/1024,(u+253)/1536,(v+253)/1024,[0xffffff,14])
      }
      if(frame){
         const outer=frame===2?0x9b7955:0xaf824d
         const lines=[[.006,.013,.013,0x482815],[.018,.024,.014,0xeec88a],[.031,.018,.014,0x75512e],
           [.057,.016,.042,outer],[.081,.034,.013,0xcc9f62],[.093,.017,.014,0x694a2c],[.107,.036,.017,0xdfaf6e],[.121,.014,.008,0x372820]]
         for(let [r,d,v,col]of lines)for(let s of S){
            B(0,s*(t/2+r),d*.5,w+2*r+v,v,d+.004,[col,7])
            B(s*(w/2+r),0,d*.5,v,t+2*r-v,d+.003,[col,7])
         }
         if(frame===1){
            for(let s of S)for(let j=-18;j<=18;j++){
               B(.027*j,s*(t*.5+.052),.027,.021,.032,.018,[j%2?0xbd934e:0x957144,7],0,0,.63*s)
               B(s*(w*.5+.052),.022*j,.027,.026,.016,.018,[j%2?0xbd934e:0x957144,7],0,0,-.63*s)
            }
         }
      }
      const left=id===1||id===0||id===6,px=(left?-1:1)*(w*.5+bracket+.356),py=1.29-center
      if(id!==0)B(px,py,-.049,.363,.195,.03,0xe9e8e2)
      if(isLoan&&id!==0)text(id,px,py,-.031,.319,.126)
      else if(!isLoan){
         B(px-.049,py+.038,-.029,.19,.011,.014,0x2a2e2d)
         for(let j=0;j<3;j++)B(px-.015-j*.017,py+.011-j*.022,-.027,.254-j*.034,.005,.009,0x646451)
      }
      // A row of small wall washers sits in front of each work.
      const n=max(1,round(w/2.84))
      for(let i=0;i<n;i++){
         const cx=w*((i+.5)/n-.5),py=h-center-.221
         B(cx,py+.14,1.264,.106,.18,.141,iris)
         R(cx,py+.072,1.286,cx,py-.131,1.177,.088,0xb4b5b0,6)
         R(cx,py-.131,1.177,cx,py-.159,1.161,.071,lamp,6)
      }
   })
 }
 // Room numbers are aligned with the gallery portals, with black metal
 // jambs wide enough to read from the next room.
 if(f===5){
    text('501',1.846,y+2.03,-38.266,.408,.238,Q)
    text('515',-14.052,y+2.182,-38.176,.453,.238,-Q)
    text('Collection  1880–1950',7.122,y+2.441,-34.69,2.967,.281,PI)
 }
}
function lighting(H,f){
 const {G,B,R,use}=H
 const y=tops[f]
 use(f)
 if(f===1){
    // Open walnut acoustic grid over the well, visible from the shop.
    B(-19.792,y-.051,10.502,22.103,.098,10.676,jet)
    for(let j=0;j<44;j++)B(-30.608+.5*j,y-.228,10.659,.057,.296,10.415,walnutSkin)
    for(let j=0;j<21;j++)B(-19.779,y-.234,5.712+.5*j,21.996,.288,.055,walnutSkin)
    for(let j=0;j<9;j++)for(let i=0;i<4;i++){
       const x=-30.365+2.504*j,z=6.451+2.478*i
       R(x,y-.263,z,x,y-.219,z,.096,lamp,8)
    }
    B(-12.211,y-.068,3.493,14.675,.139,4.23,walnutSkin)
    for(let i=0;i<9;i++)B(-18.75+i*1.632,y-.158,3.412,.094,.045,.088,lamp)
    for(let j=0;j<7;j++)for(let i=0;i<4;i++)B(1.83+2.443*i,11.399,7.182+.816*j,.116,.044,.114,lamp)
 }
 const planes=f===0?carve([store],well):f===6?carve(carve([shell],terrace6),atrium):
    f===5?[...decks[6],annex,projects]:decks[f+1]
 for(let [l,r,n,s]of planes){
    let w=r-l,d=s-n
    if(w<.391||d<.431)continue
    let nx=max(1,round(w/(f===1?2.895:4.883))),nz=max(1,round(d/4.374))
    for(let i=0;i<nx;i++){
       const x=l+w*(i+.5)/nx
       if(f!==1){
          B(x,y-.022,sum(n,s),.037,.044,d-.132,f===0?ink:0x777c7c)
          if(d>4.9)for(let j=0;j<nz;j++)B(x,y-.056,n+(j+.5)*d/nz,.069,.045,.379,0xb5b7b7)
       }
       for(let j=0;j<nz;j++){
          const z=n+(j+.5)*d/nz
          if(f===1&&(x< -8&&z>5.012))continue
          const p=f===1?.034:.118
          if(f===1){
             B(x,y-.009,z,.161,.027,.161,0x544d44)
             B(x,y-p,z,.127,.039,.127,lamp)
          }else{
             B(x,y-p,z,.113,.133,.124,0xbcbab3)
             B(x,y-p-.082,z,.079,.041,.092,lamp)
          }
       }
    }
 }
}
function loungeBench(H,w,d,kind){
 const {B,R}=H
 const granite=kind==='seat'?jet:[0x292621,15]
 B(0,.387,0,w-.014,.137,d-.012,granite)
 B(0,.321,0,w+.023,.047,d+.018,jet)
 B(0,.455,0,w-.046,.043,d-.059,[0x383330,15])
 for(let s of S){
    B(s*w*.348,.208,0,.106,.28,d*.684,blued)
    B(s*w*.348,.049,0,.379,.098,d*.788,jet)
 }
 if(kind==='lounge'){
    B(0,.634,-d*.439,w-.027,.537,.216,plush,0,-.143)
    B(0,.848,-d*.447,w-.048,.144,.233,plush,0,-.143)
    for(let i=-2;i<=2;i++)B(i*.772,.516,.083,.759,.147,.873,plush)
 }
}
function vitrine(H,w,d,n){
 const {B,R,a,T,mat,add}=H
 const model=n===3||n===4||n===6
 B(0,.424,0,w-.113,.82,d-.114,plasterWhite)
 B(0,.071,0,w-.213,.143,d-.268,jet)
 B(0,.839,0,w,.056,d,ecru)
 B(0,1.339,0,w-.02,.949,d-.02,a.guard)
 for(let s of S){
   B(s*(w/2-.013),1.818,0,.019,.018,d,nickel)
   B(0,1.818,s*(d/2-.014),w,.019,.021,nickel)
   for(let t of S)B(s*(w/2-.013),1.341,t*(d/2-.015),.018,.952,.018,nickel)
 }
 let seed=H.k.rng(n*1337)
 if(model){
    for(let i=-7;i<=7;i++){
       const x=w*i*.056,v=.056+.486*seed()
       B(x,.878+v*.5,-.117,w*.046,v,.231,0xe4d9c4)
       B(x,.88+v*.5,.131,w*.046,v*.781,.077,0x8d7c67)
    }
 }else{
    for(let i=-2;i<=2;i++){
       const x=w*i*.176
       B(x,.88,0,w*.157,.02,.366,ink)
       B(x,.896,0,w*.141,.014,.329,ecru)
       for(let j=-2;j<=2;j++)B(x-.056*seed(),.906,j*.038,.149+seed()*.156,.005,.019,0x455034)
    }
 }
 B(w*.369,.676,d*.5-.036,.341,.209,.056,snow)
 for(let j=0;j<4;j++)B(w*.369,.721-j*.026,d*.5-.002,.199+j*.014,.011,.018,dark)
}
function freestanding(H,w,d,n){
 const {B,R,O,T,mat,add}=H
 const kind=n%4
 B(0,.111,0,w,.222,d,plasterWhite)
 B(0,.193,0,w+.019,.062,d+.017,tileWhite)
 if(kind===0){
    const points=[]
    for(let i=0;i<58;i++){
       const a=2*PI*i/58,r=.277-.112*cos(3*a)
       points.push(new T.Vector3(w*r*sin(2*a),1.613+1.184*sin(3*a+.422),d*r*cos(2*a)))
    }
    const tube=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),78,.113,7,true)
    add(tube,n%3?nickel:[0xa47635,7],mat.identity())
    R(0,.21,0,0,1.531,0,.078,blued)
 }else if(kind===1){
    for(let j=-4;j<=4;j++){
       const y=1.753+.837*sin(j*.744+n)
       B(j*w*.084,.244+y*.5,.036*j,.103,y,d*.571,j%2?[0x6a361d,7]:[0xa45b34,5],.19*j+n,.039,.114*sin(n+j*.321))
    }
 }else if(kind===2){
    const seed=H.k.rng(504+n)
    for(let j=0;j<21;j++){
       const x=seed()*.512*w-w*.252,z=seed()*d*.39-d*.201,h=seed()*2.166+.422
       R(x,.218,z,x,h,z,.017,0x2c231e,4)
       O(x,h,z,.133+seed()*.094,.141+seed()*.131,.149+seed()*.079,j%2?blued:[0xc0762c,7])
    }
 }else{
    for(let i=0;i<16;i++){
       const t=i*.121
       B(.017*i,.306+.157*i,.06*sin(i),w*.64,.152,d*.411,i%3?[0xd1a667,5]:0xf4ddb8,t,.005,.008)
    }
 }
}
function lampSculpture(H,w,d,n,suspended=false,height=4.956){
 const {B,R,G,T,add,mat}=H
 if(!suspended){
    R(0,.001,0,0,.139,0,.76,blued,16)
    R(0,.143,0,0,3.56,0,.046,jet,7)
 }
 const col=[0xd18c24,0x515367,0xab1f25,0xf1eee1,0x173753,0xe5571b]
 for(let i=0;i<8;i++){
    const t=(n*.19+i*.737),x=w*.351*cos(t),z=d*.321*sin(t)
    const y=3.386-.298*i
    if(suspended)R(x,y,z,x,height,z,.009,blued,4)
    else R(0,y-.286,0,x,y,z,.017,blued,5)
    const points=[[0,-.234],[.193,-.292],[.593,.206],[-.213,.137],[-.331,.079]]
    const g=new T.ShapeGeometry(new T.Shape(points.map(q=>new T.Vector2(...q))))
    H.form(x,y,z,.815,.853,1,t,.568*i,.143*i)
    add(g,col[(i+n)%col.length])
    B(x,y,z,.067,.064,.121,lamp,t+.218)
 }
}
function objectAt(H,f,row){
 const {B,R,G,O,a}=H
 const [x,z,W,D,kind,n,angle]=row
 const [w,d]=angle===Q?[D,W]:[W,D]
 const ht=f===1&&kind==='column'&&z>6.575?tops[2]-floors[f]:tops[f]-floors[f]
 H.use(f)
 G(x,floors[f],z,angle,()=>{
    switch(kind){
       case 'column':
          R(0,.012,0,0,ht+.035,0,.334,plasterWhite,18)
          R(0,.002,0,0,.139,0,.348,nickel,18)
          R(0,ht-.098,0,0,ht+.04,0,.351,ecru,18)
          return
       case 'bench':case 'seat':case 'lounge':loungeBench(H,w,d,kind);return
       case 'case':vitrine(H,w,d,n);return
       case 'print':freestanding(H,w,d,n);return
       case 'light':case 'mobile':lampSculpture(H,w,d,n,kind==='mobile',ht);return
       case 'drum':
          R(0,.01,0,0,.09,0,min(.712,w*.385),jet,24)
          R(0,.079,0,0,.441,0,min(.766,w*.5),plush,32)
          R(0,.442,0,0,.468,0,min(.751,w*.496),0x272523,32)
          return
       case 'atrium':H.use(2,2);atriumArt(H);return
       case 'studio':studioArt(H);return
       case 'tickets':case 'welcome':frontDesk(H,kind,w,d);return
       case 'books':case 'pedestal':case 'shelves':case 'sales':retail(H,w,d,n,kind);return
       case 'cafe':case 'banquette':case 'bar':case 'buffet':breakfast(H,w,d,n,kind);return
    }
 })
}
// The Marron Atrium wraps a tall, mostly solid white volume. View slots
// alternate with long bridge openings so the installation changes as one
// moves between the floors.
function atriumFaces(H,f){
 const {G,B,use}=H
 if(f<3)return
 use(f,false)
 const [l,u,n,s]=atrium,y=floors[f],h=tops[f]-y
 const wall=(x,z,X,Z,open,w,lo,hi)=>{
    const D=hypot(X-x,Z-z)
    G(sum(x,X),y,sum(z,Z),atan2(z-Z,X-x),()=>{
       if(!w)B(0,h*.5,0,D,h+.041,.216,plasterWhite)
       else{
          const a=(D-w)*.5+open,b=(D-w)*.5-open
          if(a>.08)B(a*.5-D*.5,h*.5,0,a,h+.039,.216,plasterWhite)
          if(b>.08)B(D*.5-b*.5,h*.5,0,b,h+.041,.216,plasterWhite)
          if(lo)B(open,lo*.5-.011,0,w,lo+.028,.216,snow)
          B(open,sum(hi,h),0,w,h-hi+.023,.216,plasterWhite)
          B(open,hi-.027,0,w,.068,.244,nickel)
       }
    })
 }
 wall(l,n,l,s,f===5?.44:1.1,f===4?0:f===5?7.846:4.811,.821,3.694)
 wall(u,n,u,s,-2.18,f===6?0:3.962,1.126,3.813)
 wall(l,n,u,n,1.894,f===4?7.774:f===6?0:5.711,.134,3.771)
 if(f===3||f===6)wall(l,s,u,s,-.928,f===3?10.586:5.331,0,3.661)
}
function atriumArt(H){
 const {R,O,B,G,T,k,mat,add}=H
 const shade=[0x7e6d5b,7],gold=[0xd9a345,7],ice=[0x72929a,7]
 const ring=new T.TorusGeometry(1,.036,5,28)
 R(0,.031,0,0,.181,0,2.837,jet,42)
 R(0,.182,0,0,.213,0,2.801,blued,42)
 for(let j=0;j<19;j++){
    const a=2*PI*j/19,x=2.034*cos(a),z=1.961*sin(a)
    const y=2.231+.798*sin(2*a)
    R(x,.224,z,1.07*x,y,1.07*z,.024,nickel,6)
    O(x,.253,z,.123,.063,.123,gold)
    G(x*1.068,y,z*1.068,1.471-a,()=>{
       B(0,0,0,.404,.846,.062,j%3===1?gold:j%2?ice:nickel,0,.339,.14*cos(a))
       B(.023,.222,.077,.218,.028,.036,lamp,0,.339)
    })
 }
 // Original installation for this model. Each strand has its own anchor
 // at the skylight and holds a sequence of polished, tilted metal hoops.
 const top=34.446-floors[2]
 for(let j=0;j<11;j++){
    const a=2*PI*j/11,x=2.325*cos(a),z=2.301*sin(a)
    const base=3.412+1.606*(1+sin(a))
    R(x,base,z,x,top,z,.009,blued,4)
    for(let t=0;t<5;t++){
       const h=base+4.206*t,u=.493+.133*sin(2.73*t+j*.951)
       H.form(x,h,z,u,u,u,a-1.399,.386+t*.275,.019*j)
       add(ring,t%2?(j%2?gold:nickel):ice)
       O(x,h,z,.102,.163,.098,t%2?shade:gold)
    }
 }
 for(let i=0;i<16;i++){
    const t=i/15,a=t*PI*2.31,h=3+18.244*t
    const r=1.314*(1-.391*cos(a))
    H.form(0,h,0,r,r,r,a,.79+t*.621,.513*sin(a))
    add(ring,i%2?gold:nickel)
 }
 R(0,.183,0,0,top,0,.026,nickel)
}
function studioArt(H){
 const {G,B,R,O,add,T,mat}=H
 B(0,.139,0,6.119,.278,7.229,jet)
 B(0,.294,0,6.034,.033,7.19,blued)
 for(let s of S)for(let a of S){
    B(2.91*s,6.966,3.448*a,.077,7.761,.079,jet)
    B(2.91*s,9.554,0,.077,.091,6.949,0x66625b)
    B(0,9.536,3.448*a,5.84,.076,.079,0x6f706d)
 }
 for(let j=0;j<23;j++){
    const a=j*2.399,b=2.372*sin(a),c=2.451*cos(a),y=4.675+3.47*sin(a*.223)
    R(b,y,c,b,10.584,c,.008,blued,4)
    const r=.17+.373*(.5+.5*cos(j*4.734))
    O(b,y,c,r,r,r,j%3?nickel:[0xdbad57,7])
    B(b,y-.177,c,.526,.054,.712,j%4===0?[0x8ac3dc,9]:[0xd9611b,9],a,.331,a)
 }
 for(let t of S){
    for(let j=0;j<10;j++)B(t*3.014,.26,j*.685-3.181,.049,.019,.474,lamp)
 }
}
function frontDesk(H,kind,w,d){
 const {B,R,G,text}=H
 const ticket=kind==='tickets',l=ticket?w:d,depth=ticket?d:w
 G(0,0,0,ticket?0:-Q,()=>{
    B(0,.178,0,l-.213,.341,depth-.422,jet)
    B(0,.677,0,l-.086,.722,depth-.108,jet)
    B(0,1.024,0,l,.097,depth,blued)
    B(0,.323,depth*.5-.135,l-.317,.029,.079,lamp)
    for(let i=0;i<(ticket?5:4);i++){
       const x=l*((i+.5)/(ticket?5:4)-.5)
       B(x,1.218,0,.083,.343,.092,jet)
       B(x,1.433,-.127,.626,.417,.055,jet,0,-.19)
       B(x,1.428,-.092,.568,.362,.027,[0x26343e,8],0,-.19)
       B(x+.561,1.169,.287,.113,.212,.107,jet)
       B(x+.561,1.263,.351,.23,.08,.147,iris,0,-.311)
       B(x-.532,1.148,.369,.412,.139,.328,0xf8f1dd)
       B(x-.532,1.233,.363,.428,.033,.342,i%2?0x1b1d1d:0xc33626)
       if(ticket)B(x-.134,1.117,.607,.579,.053,.063,ecru)
    }
    if(ticket){
       B(0,2.767,-.548,11.968,1.026,.061,jet)
       for(let i=0;i<6;i++){
          const x=(i-2.5)*1.914
          B(x,2.746,-.502,1.879,.763,.051,[0x1e2e3e,8])
          text(['Membership','Tickets','Tickets','Information','Galleries    ↑','MoMA'][i],x,2.851,-.459,i===5?.79:1.121,.165,0,0xffffff)
          for(let j=0;j<2;j++)B(x-.076,2.671-j*.066,-.467,1.016-j*.246,.012,.054,0x9caeaf)
       }
    }else{
       B(0,2.518,-.624,7.744,.731,.182,jet)
       text('Information',0,2.53,-.512,2.944,.398,0,0xffffff)
       for(let s of S)R(s*3.216,2.841,-.646,s*3.216,5.693,-.646,.016,nickel,5)
    }
 })
}

function retail(H,w,d,n,kind){
 const {G,B,R,O,text,image,k}=H
 const rng=k.rng(n*5617+w*131)
 const book=[0x693336,0x143754,0xe8debe,0xefece2,0x20211d,0x122932,0x96a696,0xdcb24b,0xab4228,0xa3a8b5]
 const color=j=>book[abs(j)%book.length]
 function cover(i,x,y,z,width,height,horizontal=false){
    const p=(i%7+7)%7+1,[u,v,U,V]=galleryPlates[p]
    image(x,y,z,width,height,(u+1)/2048,(v+1)/1280,(u+U-1)/2048,(v+V-1)/1280,[0xffffff,13],0,horizontal?-Q:0)
 }
 if(kind==='books'){
    B(0,.357,0,w-.231,.712,d-.161,walnutSkin)
    B(0,.093,0,w-.116,.183,d-.079,jet)
    B(0,.758,0,w,.099,d,snow)
    const m=round(w/.471)
    for(let j=0;j<m;j++){
       const x=w*((j+.5)/m-.5)
       for(let t of S){
          const y=.13+rng()*.25
          const v=d*.233*t,l=min(.431,d*.434),q=.287+.104*rng()
          B(x,.808+y*.5,v,q,y,l,ecru)
          for(let s of [-1,1])B(x,.807+y*(s>0?.973:.636),v,q+.012,.022,l+.019,color(n+j*t))
          cover(n+j*t,x,.833+y,v,q-.047,l-.075,true)
          if(t>0)B(x,.741,d*.5+.014,.116,.053,.018,0x343638)
       }
    }
    return
 }
 if(kind==='pedestal'){
    B(0,.423,0,w-.111,.846,d-.11,ecru)
    B(0,.857,0,w,.106,d,snow)
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const x=(i-1)*.668,z=(j-1)*.706,y=.914
       R(x,y,z,x,y+.041,z,.169,jet)
       R(x,y+.031,z,x,y+.48,z,.017,blued,5)
       O(x,y+.479,z,.182,.192,.182,i===j?[0xffc370,9]:[0xffedc5,9])
       R(x,y+.31,z,x,y+.368,z,.189,0x927f68,9)
    }
    return
 }
 if(kind==='sales'){
    B(0,.529,0,w-.051,1.044,d-.087,jet)
    B(0,1.055,0,w,.104,d,oakSkin)
    for(let j=-1;j<=1;j++){
       B(0,1.177,j*2.043,.085,.309,.092,iris)
       B(-.1,1.376,j*2.043,.064,.39,.672,jet,0,0,.191)
       B(-.151,1.369,j*2.043,.033,.343,.602,0x434e56,0,0,.191)
       B(-.447,1.187,j*2.043+.648,.215,.16,.293,ink)
    }
    return
 }
 const bays=max(1,round(d/1.916))
 B(w*.21,1.782,0,w*.533,3.536,d,oakSkin)
 for(let i=0;i<=bays;i++)B(0,1.768,(i/bays-.5)*d,w,3.543,.057,0xccaf84)
 for(let j=0;j<=5;j++){
    B(0,.208+j*.624,0,w+.071,.049,d,0xd3b284)
    if(j<5)B(-.5*w,.781+j*.624,0,.024,.06,d-.19,lamp)
 }
 for(let i=0;i<bays;i++){
    const v=d*((i+.5)/bays-.5)
    for(let j=0;j<5;j++){
       const h=.232+j*.624
       if((i+j)%3===0){
          for(let t of S){
             const z=v+t*.417
             R(-.111,h,z,-.111,h+.263,z,.139,color(i+j),7)
             R(-.111,h+.212,z,-.111,h+.352,z,.087,ecru,6)
          }
       }else{
          const length=d/bays-.063
          for(let a=0;a<8;a++){
             const z=v+length*((a+.5)/8-.5),b=.268+.182*rng()
             B(-.13,h+b*.5,z,.327,b,length*.112,color(i*j+a+n))
             if((a+j)%4===0)B(-.296,h+.117,z,.021,.046,.128,ecru)
          }
       }
    }
 }
}
function breakfast(H,w,d,n,kind){
 const {B,R,G,O,text}=H
 if(kind==='cafe'){
    const frame=n?jet:blued,top=n?walnutSkin:ecru
    R(0,.032,0,0,.071,0,.263,jet,9)
    R(0,.061,0,0,.739,0,.041,frame,6)
    B(0,.764,0,.899,.058,.881,top)
    for(let s of S){
       G(s*.731,0,0,-s*Q,()=>{
          B(0,.468,0,.443,.053,.417,n?0xcaa677:jet)
          B(0,.753,-.214,.443,.222,.047,n?0xb4906d:jet,0,-.062)
          for(let t of S){
             B(.193*t,.234,.163,.029,.471,.029,frame)
             B(.194*t,.411,-.186,.024,.833,.028,frame,0,-.063)
          }
       })
       R(s*.247,.794,s*.133,s*.247,.821,s*.133,.118,plasterWhite,8)
       R(s*.244,.826,s*.136,s*.244,.913,s*.136,.057,0xf3edea,8)
       R(s*.244,.915,s*.136,s*.244,.921,s*.136,.046,0x48301f,8)
    }
    B(.039,.801,.244,.155,.016,.263,0xe0d6bf)
    R(0,.798,0,0,.974,0,.043,blackGlass,6)
    R(0,.96,0,0,1.113,0,.017,0x387f54,4)
    O(0,1.137,0,.081,.072,.083,0xe8bf86)
 }else if(kind==='bar'){
    B(0,.501,0,w-.071,1,d-.085,ashFloor)
    B(0,1.034,0,w,.116,d,jet)
    B(-w*.427,1.726,0,.374,3.431,d,walnutSkin)
    for(let j=0;j<18;j++){
       const z=.753*(j-8.5)
       B(.143,1.173,z,.436,.167,.614,ecru)
       B(.127,1.474,z,.659,.345,.699,H.a.guard)
       for(let i=-1;i<=1;i++)O(.244,1.267,z+.163*i,.124,.066,.063,j%2?0xa86c45:0xe3ab67)
    }
    G(-.919,2.712,0,Q,()=>{
       for(let [i,t]of ['Coffee  /  Pastries','Lunch  /  Drinks','Please order here'].entries()){
          B(3.585*(i-1),0,0,3.194,1.162,.054,jet)
          text(t,3.585*(i-1),.266,.056,2.27,.223,0,plaster)
          for(let j=0;j<4;j++)B(3.585*(i-1)-.079,.03-j*.119,.044,2.133-j*.089,.034,.018,marble)
       }
    })
 }else if(kind==='buffet'){
    B(0,.468,0,w,.946,d,iris)
    B(0,.986,0,w+.077,.089,d+.089,plasterWhite)
    for(let i=-3;i<=3;i++){
       R(i*.663,1.03,0,i*.663,1.241,0,.175,ecru,8)
       O(i*.679,1.371,0,.188,.224,.203,0x5e8151)
    }
 }else{
    B(.829,.398,0,1.114,.804,d,plush)
    B(.481,.539,0,.629,.147,d,[0x6d5145,15])
    for(let i=-3;i<=3;i++){
       B(-.621,.758,i*1.982,1.141,.079,1.305,paleOak)
       B(-.622,.381,i*1.982,.154,.754,.141,jet)
       B(-.484,.841,i*1.982,.421,.05,.242,plasterWhite)
    }
 }
}
function museumTower(d){
 const {B,G,P,R,k,volume,screen,type,mid,near,skin,bright}=d
 volume(-5,-17,19,24,35.92,41.88,roof)
 // Museum Tower and its folded darker spandrels.
 volume(27.11,-.987,22.46,34.286,-1,37.4,'piano')
 volume(27.12,-.94,22.28,33.76,37.4,160.91,'steel')
 volume(25.39,-.949,18.93,33.76,160.91,167.72,'steel')
 volume(23.68,-.945,15.46,33.76,167.72,177.04,'steel')
 volume(23.16,-.46,9.539,8.777,177.04,179.91,roof)
 // East wing, former Goodwin–Stone facade and education pavilion.
 volume(58.016,-.742,39.326,34.79,-.913,8.3,marble)
 volume(58.016,3.39,39.326,26.528,8.3,14.406,marble)
 volume(58.016,4.535,39.326,24.23,14.4,26.894,marble)
 volume(58.016,3.213,39.326,14.677,26.89,30.109,marble)
 volume(43.26,2.131,9.42,12.608,30.103,32.97,marble)
 volume(84.934,-.729,14.473,34.81,-.87,30.16,'plate')
 volume(64.73,2.04,21.23,7.22,30.1,31.361,roof)
 volume(115.436,-28.62,37.936,29.63,-1.71,25.295,'bands')
 volume(121.78,-29.749,25.185,19.383,25.29,33.71,'bands')
 volume(121.78,-21.539,25.161,3.234,33.71,36.53,steel)
 B(94.288,14.376,-15.72,4.22,32.17,4.286,steel)
 if(!mid)return
 mechanical(d,-5,-17,41.88,18.9,23.9)
 mechanical(d,23.16,-.46,179.91,9.42,8.55,2)
 mechanical(d,64.73,2.04,31.361,21.13,7.02)
 mechanical(d,121.78,-29.749,33.71,25.097,19.267)
 mechanical(d,-28.013,-29.178,35.61,22.437,29.26)
 for(let s of S){
   for(let y=37.44;y<160.9;y+=near?3.04:12.17){
      B(27.12,y,-.94+s*16.92,22.39,.231,.152,steel)
      B(27.12+s*11.148,y,-.94,.138,.231,33.91,steel)
   }
   for(let j=0;j<8;j++)B(17.33+j*2.8,99.179,-.94+s*16.98,.216,123.56,.196,steel)
   for(let j=0;j<11;j++)B(27.12+s*11.212,99.179,-16.25+3.055*j,.183,123.56,.233,steel)
 }
 screen(27.419,16.225,0,21.411,-.77,7.561,11,false,steel)
 B(28.31,4.286,16.949,9.57,.48,1.49,dark)
 type('M U S E U M   T O W E R',28.22,4.35,17.714,6.231,.426)
 screen(58.03,16.749,0,39.25,-.863,5.872,17,false,steel)
 screen(84.97,16.766,0,14.4,-.84,6.68,8,false,ink)
 B(56.18,5.97,17.261,36.178,.197,1.25,steel)
 for(let y of [8.44,13.737,19.062,24.414]){
   screen(57.738,16.688,0,33.717,y,y+2.606,20,false,steel)
   B(57.695,y-.071,16.797,33.932,.143,.281,steel)
 }
 for(let j=0;j<13;j++)B(39.151+3.065*j,18.527,16.684,.056,24.857,.086,stone)
 B(55.869,6.888,16.929,29.781,1.39,.339,marble)
 type('T H E   M U S E U M   O F   M O D E R N   A R T',55.89,6.898,17.115,26.381,.679,0,true)
 type('THE MODERN',84.98,4.135,16.98,8.32,.569)
 type('MoMA',83.112,23.896,16.867,7.392,2.689)
 screen(115.48,-43.521,PI,37.79,-.579,8.51,13,false,ink)
 type('EDUCATION   /   LIBRARY',113.17,4.18,-43.738,11.966,.555,PI)
 if(near)for(let i=0;i<10;i++)B(78.565+i*1.442,3.313,17.171,.11,6.834,.822,ink)
}

function wayfinding(H,f){
 const {B,R,G,text,use}=H
 use(f)
 const y=floors[f],h=tops[f]-y
 function sign(x,z,i,title,width=4.146,height=.759,tall=3.316){
    G(x,y+tall,z,artDirs[i],()=>{
       B(0,0,0,width,height,.073,jet)
       text(title,0,.004,.047,width*.813,height*.561,0,0xf3efe7)
       const verso=title==='Galleries    ↑'?'West 53 Street   ↑':title==='West 54 Street   ↑'?'Lobby':title
       text(verso,0,.004,-.047,width*.813,height*.561,PI,0xf3efe7)
       for(let t of S)R(t*width*.391,height*.5,0,t*width*.391,h-tall,0,.012,blued,4)
    })
 }
 if(!f){
    sign(-25.63,4.827,0,'Books  and  Editions',4.377,.539,3.053)
    text('Museum Store',-13.17,y+3.681,-1.449,4.516,.476)
    text('MoMA',-24.765,y+3.115,15.563,5.111,2.113,PI)
    return
 }
 if(f===1){
    sign(5.047,-3.644,0,'Galleries    ↑')
    sign(4.916,-23.386,0,'Sculpture Garden   →',5.11)
    sign(4.912,-35.997,0,'West 54 Street   ↑')
    sign(-11.884,-12.939,0,'Escalators   ↑',4.126)
    sign(-3.144,4.313,1,'Tickets',2.617)
    sign(-4.479,12.825,1,'Museum Store',3.741,.676)
    sign(-20.093,4.431,1,'Elevators   →',3.178,.529)
    text('West 53 Street   ↑',5,2.906,12.862,2.582,.226,PI)
    for(let s of S){
       text('The Museum of Modern Art',5+s*6.37,1.861,14.623,1.727,.163,-s*Q)
       text('West 53 Street   ↑',5+s*6.37,1.674,14.623,1.321,.133,-s*Q)
    }
    text('The Abby Aldrich Rockefeller Sculpture Garden',23.274,y+3.846,-35.501,7.159,.337,0,plaster)
    text('Sculpture Garden',12.786,y+3.734,15.809,2.033,.179,PI,plaster)
    return
 }
 if(f<6)sign(-32.048,2.847,3,'Galleries    →',2.837,.531)
 if(f<6)sign(-16.451,3.588,1,'Elevators   →',3.373,.573)
 if(f<=5){
    const title=['','','Collection  1980–Now','Architecture & Design','Collection  1950–1980','Collection  1880–1950'][f]
    text('Garden overlook',25.557,y+3.479,-34.038,3.766,.326)
    sign(-6.733,-33.664,2,title,5.434,.632)
 }
 if(f===2)text('The Donald and Catherine Marron Atrium',XR-.123,y+3.322,-11.428,8.263,.385,-Q)
 if(f===4)text('Kravis Studio',-35.842,y+2.355,7.911,2.875,.317,Q)
 if(f===5)sign(-6.767,-3.677,0,'To the Terrace   →',3.706,.653)
 if(f===6){
    sign(-18.367,5.371,2,'The Carroll and Milton Petrie Terrace Café',7.443,.647)
    text('Terrace Café',1.015,y+3.845,15.831,4.521,.671,PI,plaster)
 }
}
function prepareMuseum(group,eye,site){
 if(site.current!==0)return
 const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
 const f=levelOf(y-EYE)
 const entry=x> -53&&x<16.6&&z> -45&&z<16.7
 const sky=entry&&z<3.016&&z> -34.986&&x> -20.079&&y>4.206
 const south=z>14.793&&z<85&&x> -126&&x<68.241
 const looking=x>=15.4&&x<104.225&&z> -57.892&&z< -16.719
 const shaft=entry&&x< -29.374&&z> -3.267
 let mask=0
 for(let i=0;i<7;i++){
    const floor=floors[i]
    const indoors=entry&&(abs(i-f)<=1||sky&&i>=2||shaft&&i>0)
    const window=south&&(i<2&&y<15||abs(y-floor)<12.264||x< -10&&abs(y-floor)<25.969)||
       looking&&i>=1&&i<=5&&abs(y-floor)<13.387
    const back=z<= -43&&z> -99.796&&abs(x)<55.336&&i===1&&y<18.216
    if(indoors||window||back||i===6&&y>23.417||i===1&&y<6&&looking)mask|=1<<i
 }
 // The suspended artwork is wholly above the public passage. Do not
 // submit its strands and rings to the street or garden camera.
 if(entry&&y>5.474&&(sky||f===2||z> -31.087&&x> -13.434)||south&&y>6.12&&x<24)mask|=128
 if(group.moPublic===mask)return
 group.moPublic=mask
 for(let o of group.children){
    const bit=o.material?.userData?.moDeck
    if(bit)o.visible=!!(mask&(1<<(bit-1)))
 }
}
function museum(d){
 const {k,near,mid,a}=d
 k.phases(function podium(){museumTower(d)})
 if(!near){
    k.phases(function cladding(){facade(d)})
    if(mid)k.phases(function gardenMid(){garden(d)})
    return
 }
 const H=drawing(d)
 k.phases(function lightFields(){inkMap(k,a)},function art(){modernPrints(k,a)},function legends(){typography(k,a)},
    function finishes(){coatings(d)},function museumGlass(){facade(d)},function bronzeGarden(){garden(d)})
 for(let f=0;f<=6;f++){
    k.phases(function envelope(){floorCase(d,H,f);atriumFaces(H,f)},function doors(){bank(H,f);wayfinding(H,f)})
    if(!f)k.phases(function retailStair(){retailSteps(H)})
    if(f>0&&f<5)k.phases(function bladeStair(){switchback(H,blade,f)},function theaterRise(){escalatorPair(H,f)})
    if(f===5)k.phases(function terraceStair(){switchback(H,blackStair,f)})
    k.phases(function galleryLight(){lighting(H,f)},function curation(){pictures(H,f)})
    const items=exhibits[f].items
    for(let i=0;i<items.length;i+=5)k.phases(function furnishings(){
       for(let j=i;j<min(i+5,items.length);j++)objectAt(H,f,items[j])
    })
 }
}
function paving(d){
 const {a,T,k}=d
 if(!a.paving){
   const map=k.tex(768,512,(c,w,h)=>{
     const r=k.rng(735),m=96,n=64
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const g=round(185+r()*24)
      c.fillStyle='rgb('+g+','+(g+1)+','+(g-3)+')';c.fillRect(i*m,j*n,m,n)
      c.fillStyle='#303c407b';c.fillRect(i*m,j*n,m,.93);c.fillRect(i*m,j*n,.94,n)
      c.fillStyle='#eeeedd';c.fillRect(i*m+1,j*n+1,m-1,.67)
      for(let u=0;u<18;u++){
       c.strokeStyle=u%2?'#8e8a8019':'#ffffff28';c.lineWidth=.4+r()*2
       const y=j*n+r()*n
       c.beginPath();c.moveTo(i*m,y);c.bezierCurveTo(i*m+12,y+15*r(),i*m+72,y-26*r(),i*m+m,y-8*r());c.stroke()
      }
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/(1.3716*8),1/(.762*8))
   a.paving=new T.MeshStandardMaterial({map,roughness:.58})
 }
 return a.paving
}
function installation(d,j,x,z,base){
 const {near,mid,B,F,R,T,k,G,V,M,a}=d
 if(!mid)return
 G(x,base,z,j*.942,()=>{
  const copper=a.copper||=k.mat(0x547269,.31,.53)
  const blackened=0x43342b
  if(j===0){
    // A split bronze, original to this interpretation of the garden.
    for(let sign of S){
       const shell=[]
       for(let i=0;i<=16;i++){
          const t=i/16
          const x=sign*(.181+.366*sin(t*PI)+.189*sign*cos(t*3.232))
          const z=.346*cos(t*PI*1.747+sign*.512),y=3.318*t
          shell.push(new V(x,y,z))
       }
       const metal=a.sail||=k.mat(0x514334,.362,.373)
       k.add(new T.TubeGeometry(new T.CatmullRomCurve3(shell),near?28:10,.201,near?8:4),metal)
       F(sign*.396,1.667,.131*sign,.231,1.469,.332,metal)
       R(.163*sign,.01,.051*sign,.163*sign,.176,.051*sign,.073,bronze,6)
    }
  }else if(j===4||j===7){
    for(let i=0;i<5;i++){
      const h=1.6+1.84*abs(sin(i*.81+j))
      B((i-2)*.38,h/2,.16*sin(i*2),.164,h,1.05,i%2?bronze:blackened,.3*sin(i),.12,.111)
    }
  }else if(j===2||j===3||j===8){
    const p=[]
    for(let i=0;i<48;i++){
     const t=PI*i/24
     p.push(new V((1+.49*sin(t*3))*sin(2*t),1.8+1.31*cos(2*t),.63*sin(3*t)))
    }
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p,true),near?72:22,.196,near?9:4,true),j===3?blackened:copper)
    for(let i of S)R(i*.3,0,0,i*.54,.54,.175,.071,bronze,6)
  }else if(j===5||j===1){
   R(0,0,0,0,3.14,0,.062,ink)
   for(let i=0;i<8;i++){
     const phi=i*1.87,x=1.55*sin(phi),z=1.55*cos(phi),y=3.44-i*.287
     R(0,y-.43,0,x,y,z,.032,ink,5)
     B(x,y,z,.91,.057,.545,i%2?ink:red,phi,.43,.119)
   }
  }else{
    for(let i=0;i<5;i++)F(.27*cos(i),.53+i*.625,.27*sin(i),.81-i*.066,.55,.61,copper)
  }
 })
}
function sculpture(d){
 const {B,near}=d
 for(let i=0;i<plinths.length;i++){
  const [x,z,w,t]=plinths[i],h=.08+(i%3)*.124
  B(x,.214+h/2,z,w,h,t,marble)
  B(x,.22,z,w+.061,.03,t+.061,dark)
  installation(d,i,x,z,.206+h)
  if(near)B(x+w/2-.28,.25+h,z+t/2-.16,.31,.028,.193,bronze,0,.21)
 }
}

function gardenMarble(d){
 const {k,a,T}=d
 const tile=paving(d)
 if(a.gardenMarble)return a.gardenMarble
 const ambient=k.tex(768,384,(c,w,h)=>{
    c.fillStyle='#fbfbfb';c.fillRect(0,0,w,h)
    c.scale(w/60,h/28);c.translate(-37,44)
    function soft(x,z,r,q,color){
       c.save();c.translate(x,z);c.scale(r,q)
       const gr=c.createRadialGradient(0,0,0,0,0,1)
       gr.addColorStop(0,color);gr.addColorStop(1,'#24231900')
       c.fillStyle=gr;c.fillRect(-1,-1,2,2);c.restore()
    }
    function line(x,z,X,Z,r=.891){
       const len=hypot(X-x,Z-z),n=1+Math.floor(len/1.164)
       for(let i=0;i<n;i++){
          const u=(i+.5)/n
          soft(x+(X-x)*u,z+(Z-z)*u,abs(X-x)>.03?1.54:r,abs(Z-z)>.03?1.54:r,'#15130c43')
       }
    }
    for(let [x,X,z,Z]of [...gardenBeds,...pool,[38.29,96.28,-43.21,-18.47]]){
       for(const u of [x,X])line(u,z,u,Z)
       for(const v of [z,Z])line(x,v,X,v)
    }
    for(const [x,z,w,d]of plinths)soft(x+.29,z-.182,w,d,'#2b2117c2')
    for(const [x,z,w]of seats)soft(x+.11,z-.113,w*.917,.781,'#42392be4')
    for(const [x,z]of terrace)soft(x,z,1.713,.935,'#332f26c6')
    for(const [x,z]of wireSeats)soft(x,z,.476,.51,'#271507ab')
    for(const [x,z,,,r]of gardenPlants)soft(x,z,r*1.362,r*1.527,'#4e553f35')
 })
 ambient.colorSpace=T.NoColorSpace
 const m=tile.clone()
 m.map.anisotropy=6
 m.customProgramCacheKey=()=>'moma.avermont.1'
 m.onBeforeCompile=s=>{
    s.uniforms.mmGardenLight={value:ambient}
    const vary='varying vec2 vMMLoc;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
       vec2 mmXZ=(modelMatrix*vec4(position,1.)).xz+vec2(632.200034,4710.036691);
       vec2 pMM=mat2(.997570,.0696714,-.0696714,.997570)*mmXZ;
       vMMLoc=(pMM+vec2(-37.,44.))/vec2(60.,28.);
       #include <project_vertex>`)
    s.fragmentShader='uniform sampler2D mmGardenLight;\n'+vary+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 fieldMM=texture2D(mmGardenLight,vec2(vMMLoc.x,1.-vMMLoc.y)).rgb;
       outgoingLight*=vec3(1.031,1.,.96)*(.213+fieldMM*.839);
       #include <opaque_fragment>`)
 }
 a.gardenMarble=m
 return m
}
function pools(d){
 const {B,k,near,T,a,R,F}=d
 const tile=near?gardenMarble(d):paving(d)
 let slabs=[[38.271,96.432,-44,-18.031]]
 const water=near?museumSkins(d)[3]:0x3d5754
 for(const [x,X,z,Z,bridge] of pool){
   const u=sum(x,X),v=sum(z,Z),w=X-x,t=Z-z
   slabs=carve(slabs,[x,X,z,Z])
   B(u,.087,v,w+.033,.088,t+.036,water)
   B(bridge,.268,v,2.036,.119,t+.537,marble)
   for(let s of S){
      B(u,.097,v+s*(t+.112)*.5,w+.149,.242,.119,stone)
      B(u+s*(w+.1)*.5,.094,v,.109,.248,t,stone)
      B(u,.209,v+s*(t+.149)*.5,w+.198,.031,.151,marble)
      B(u+s*(w+.149)*.5,.209,v,.151,.031,t,marble)
      B(bridge+.997*s,.259,v,.05,.121,t+.518,silver)
   }
 }
 for(let [x,X,z,Z]of slabs)B(sum(x,X),-.0475,sum(z,Z),X-x,.511,Z-z,tile)
 if(!near)return
 const seed=k.rng(928),foam=a.foam||=k.mat(0xabc1c5,.197,.156)
 for(let sign of S){
    const x=87.822,z=-30.751+sign*.562
    R(x,.132,z,x,.187,z,.087,bronze,10)
    const G=new T.IcosahedronGeometry(1,0),M=new T.Matrix4()
    for(let i=0;i<19;i++){
       const t=i*2.377,r=.035+seed()*.068,H=.112+seed()*.23
       const X=x+r*cos(t),Z=z+r*sin(t)
       R(X,.141,Z,X+.034*cos(t),.138+H,Z+.048*sin(t),.009+seed()*.01,foam,4)
       for(let j=0;j<3;j++){
          const width=.012+seed()*.026,y=.144+H*(1.15-j*.477)
          const U=x+r*(1.271+j*.971)*cos(t),V=z+r*(1.33+j*1.084)*sin(t)
          k.add(G,foam,M.makeScale(width,.026,width).setPosition(U,y,V))
       }
    }
 }
}
function foliage(d){
 const {B,k,T,a,R,near,F}=d
 const seed=k.rng(8304)
 const soil=a.soil||=k.mat(0x392d1c,.98)
 for(let [x,X,z,Z]of gardenBeds){
    const u=sum(x,X),v=sum(z,Z),w=X-x,h=Z-z
    B(u,.219,v,w,.047,h,soil)
    if(near){
       for(let s of S){
          B(u,.221,v+s*h*.5,w+.019,.071,.027,bronze)
          B(u+s*w*.5,.222,v,.033,.073,h+.026,bronze)
       }
    }
 }
 const grove=gardenPlants.map(([x,z,d,h,r,type])=>[x,.229,z,h,r,d,type,seed()*2*PI])
 if(near&&k.world?.motion?.t?.planted){
    k.world.motion.t.planted(grove,{name:'MoMA court'})
 }else{
    for(let [x,y,z,h,r]of grove){
       R(x,.232,z,x+.043,h*.764,z-.066,.107,0x61564a,6)
       F(x,h*.703,z,r*.82,h*.37,r*.771,0x425932)
    }
 }
 if(!near||!window.CityBotanical){
    for(let [x,X,z,Z]of gardenBeds)B(sum(x,X),.363,sum(z,Z),X-x-.061,.252,Z-z-.054,0x486134)
    return
 }
 const bed=window.CityBotanical(k,{seed:337,name:'MoMA court'})
 for(let [i,[x,X,z,Z]]of gardenBeds.entries()){
    const dx=X-x,dz=Z-z,n=max(1,round(dx/1.372)),m=max(1,round(dz/1.319))
    for(let j=0;j<n;j++)for(let a=0;a<m;a++){
       const u=x+dx*(j+.5)/n,v=z+dz*(a+.5)/m
       const low=i<12,kind=low?'laurel':i===12&&j%7===2?'hydrangea':'laurel'
       const w=dx/n,h=dz/m
       bed.add(kind,u,.248,v,w*1.13,.218+.111*seed()+(low?.037:.341),0xdcdcc7,{aspect:h/w,yaw:0})
       if(low&&a===0&&i!==4&&i!==5&&seed()<.677){
           bed.add('perennial',u+.156,.324,v-.223,.584,.361+seed()*.213,i%2?0xf8ecd9:0xdb5342)
       }
    }
 }
 bed.flush()
}
function pendulous(d){
 const {k,T,a,B,P,R,near}=d
 if(!near)return
 if(!a.beech){
    const rng=k.rng(413)
    const map=k.tex(240,384,(c,w,h)=>{
       c.lineCap='round'
       const twig=(x,y,X,Y,width)=>{
          c.beginPath();c.strokeStyle='#534730';c.lineWidth=width
          c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5+4,(y+Y)*.5,X,Y);c.stroke()
       }
       for(let j=0;j<16;j++){
          const ang=-1.431+j*.198,x=115+69*sin(ang),y=248+83*cos(ang)+24*rng()
          twig(118,0,x,y,1.24)
          const scale=.46+.609*rng()
          for(let i=0;i<39;i++){
             const p=i/39,t=2*i+j,s=i%2?1:-1
             const X=118+(x-118)*p+4*sin(t),Y=p*y
             const dx=s*(3+17*scale*rng()),dy=6+11*rng()
             twig(X,Y,X+dx,Y+dy,.83)
             const r=rng()
             c.save();c.translate(X+dx,Y+dy);c.rotate(-.98*s+.62*rng())
             c.scale(scale,scale)
             c.fillStyle=r>.82?'#8daa65':r>.56?'#657e35':r>.35?'#416327':r>.12?'#345523':'#263d19'
             c.beginPath();c.moveTo(0,-6);c.quadraticCurveTo(-8,2,0,9);c.quadraticCurveTo(8,2,0,-6);c.fill()
             c.strokeStyle='#acca903a';c.beginPath();c.moveTo(0,-4);c.lineTo(0,8);c.stroke()
             c.restore()
          }
       }
    })
    map.anisotropy=4
    const m=new T.MeshLambertMaterial({map,alphaTest:.38,side:T.DoubleSide,emissiveMap:map,emissive:0x616b52})
    m.userData.noShadow=true
    a.beech=m
 }
 const seed=k.rng(306)
 for(let [x,z,D,h,r]of gardenPlants){
    if(!(x>=73&&x<=75.214||x>86&&x<90||x>50&&x<53))continue
    const low=x>=73&&x<=75.214
    for(let j=0;j<(low?29:19);j++){
       const yaw=j*2.385+seed()*.291,s=sin(yaw),c=cos(yaw),t=r*(.431+seed()*.496)
       const u=x+t*s,v=z+t*c,Y=h*(.613+.222*seed())
       const end=low?1.428+1.311*seed():2.828+2.111*seed()
       const span=max(1.282,Y-end)
       R(x+.127,h*.433,z-.031,u-.227*s,Y+.077,v-.227*c,.022,0x524538,4)
       R(u-.227*s,Y+.077,v-.227*c,u,Y-.893,v,.012,0x524538,4)
       for(let side of S){
          const length=span*(.654+.373*seed())
          P(u+.141*s,Y-length*.5,v+.193*c,.813+.918*seed(),length,a.beech,yaw+side*.663,.316*seed(),.287*(seed()-.491))
       }
    }
 }
}
function wireChair(d,x,z,yaw){
 const {G,R,B}=d
 G(x,.21,z,yaw,()=>{
    const graphite=0x4c4b47
    for(let s of S){
       R(s*.209,.021,-.198,s*.227,.436,.118,.011,graphite,5)
       R(s*.219,.021,.199,s*.218,.418,-.179,.011,graphite,5)
       R(s*.224,.425,.151,s*.266,.806,.294,.011,graphite,5)
    }
    for(let j=-4;j<=4;j++){
       const x=.055*j,v=.034*(j*j/16)
       R(x,.392+v,-.217,x,.378+v,.098,.006,graphite,4)
       R(x,.378+v,.098,x*1.13,.467+v,.191,.006,graphite,4)
       R(x*1.13,.467+v,.191,x*1.18,.828-.039*j*j/16,.277,.006,graphite,4)
    }
    for(let j=0;j<=6;j++){
       const y=j===0?.392:.425+(j-1)*.077,z=j===0?-.217:.168+(j-1)*.024
       R(-.254,y,z,.254,y,z,.007,graphite,5)
    }
    for(let s of S)R(s*.246,.395,-.217,s*.259,.431,.176,.01,graphite,5)
 })
}
function gardenTables(d){
 const {B,G,P,R,T,F,k,near,mid,screen,entry,type,bright,glass,a,r}=d
 for(let [x,z,w] of seats){
  B(x,.61,z,w,.17,.623,marble)
  for(let t of S)B(x+t*w*.316,.371,z,.26,.312,.427,stone)
 }
 if(near)for(let [x,z] of terrace){
   R(x,.22,z,x,.963,z,.046,steel,6)
   R(x,.939,z,x,1.004,z,.541,marble,16)
   R(x,.219,z,x,.273,z,.294,ink,11)
   for(let t of S)G(x+t*.915,.217,z,t*1.56+r()*.545,()=>{
      for(let j of [-1,1]){
        for(let u of S)R(j*.237,0,u*.239,j*.189,.454,u*.174,.017,steel,5)
        R(j*.189,.423,.178,j*.215,.865,.239,.019,steel,5)
      }
      for(let i=0;i<8;i++)B(0,.454,-.216+i*.055,.489,.032,.04,steel)
      for(let i=0;i<4;i++)B(0,.636+.066*i,.189+i*.013,.454,.037,.03,steel)
   })
 }
 if(near)for(let p of wireSeats)wireChair(d,...p)
}
// Gray stone faces the garden. Ribbed aluminium panels and inset
// security louvers face 54th. Both skins terminate at the same jambs.
function gardenScreen(d){
 const {B,P,k,T,near,a}=d
 if(near&&!a.ribs){
    const map=k.tex(256,96,c=>{
      // Horizontal highlight changes across one extrusion. Keep the fine
      // section in a mipmapped strip rather than a forest of thin boxes.
      for(let i=0;i<16;i++){
        const x=i*16,bar=c.createLinearGradient(x,0,x+16,0)
        for(let [s,col] of [[0,'#545959'],[.205,'#63696b'],[.313,'#c7c7bf'],[.42,'#d3d6d4'],[.788,'#a0a4a4'],[.872,'#777a7b'],[1,'#545959']])
          bar.addColorStop(s,col)
        c.fillStyle=bar;c.fillRect(x,0,16,96)
      }
      const shade=c.createLinearGradient(0,0,0,96)
      for(let [s,col] of [[0,'#0f13186c'],[.045,'#0e111414'],[.278,'#d3ddea0c'],[.873,'#57514808'],[1,'#251e1a75']])
        shade.addColorStop(s,col)
      c.fillStyle=shade;c.fillRect(0,0,256,96)
    })
    map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/1.375,1/4.286);map.anisotropy=4
    a.ribs=new T.MeshStandardMaterial({map,metalness:.21,roughness:.479})
 }
 const beam=k.section?.plane===P?k.section:(x,y,z,w,h,t,m)=>B(x,y,z,w,h,t,m)
 for(const [lo,hi,s] of [[38.21,66.45,-1],[71.55,96.46,1]]){
   const x=(lo+hi)/2,w=hi-lo
   B(x,1.975,-43.433,w,4.878,.49,0xa1a4a3)
   B(x,4.438,-43.433,w+.081,.128,.617,steel)
   if(!near)continue
   P(x,2.266,-43.699,w,4.286,a.ribs,PI)
   P(x,2.276,-43.166,w,4.304,paving(d))
   beam(x,.204,-43.688,w,.232,.111,0x787875,44)
   const n=round(w/2.742)
   for(let j=1;j<n;j++)
     beam(lo+w*j/n,2.282,-43.696,.026,4.192,.036,0x4f5556,35)
   const u=x+s*(w*.5-1.742)
   B(u,2.294,-43.714,3.411,4.086,.048,ink)
   for(let j=0;j<33;j++)
     beam(u,.327+j*.122,-43.751,3.295,.069,.054,0x858889,44)
   for(let t of S)beam(u+t*1.671,2.286,-43.77,.063,4.155,.086,dark,35)
 }
}
function gate(d){
 const {B,R,near,type}=d
 gardenScreen(d)
 for(let s of S){
   B(69+s*2.59,2.289,-43.48,.164,4.422,.71,ink)
   for(let j=0;j<10;j++)B(69+s*2.492,1.851,-43.41+.247*j,.053,3.339,.054,steel)
   for(let y of [.354,3.501])B(69+s*2.492,y,-42.289,.079,.077,2.34,ink)
 }
 type('MoMA',64.039,2.14,-43.761,2.861,1.07,PI,true)
 type('SCULPTURE GARDEN',62.42,1.22,-43.765,5.58,.39,PI,true)
 if(near){
    B(69,.245,-43.18,5.073,.106,.671,stone)
    for(let s of S){
       for(let i=0;i<16;i++)B(69+s*2.49,2.057,-43.332+.141*i,.044,3.409,.021,bronze)
       R(69+s*2.417,1.025,-41.584,69+s*2.417,1.687,-41.584,.031,brass,7)
    }
 }
}
// Hector Guimard's c. 1900 Métropolitain entrance. The two feet stand
// inside the teaching pavilion's service strip. Only the high light
// brackets project towards the pool, leaving the existing walk open.
function metroEntrance(d){
 const {k,T,G,B,P,R,type,near,mid}=d
 if(!mid)return
 const patina=0x477262,ridge=0x5c8470,shade=0x223d32
 // Variable-section castings. Keep the shallow, flattened foot and grow
 // to a high forward cantilever inside the 813 mm envelope.
 function casting(nodes,tint,n=7){
    const pts=[],tri=[]
    for(let i=0;i<nodes.length;i++){
      const [x,y,z,r,stretch=1]=nodes[i]
      const a=nodes[max(0,i-1)],b=nodes[min(nodes.length-1,i+1)]
      const u=b[0]-a[0],v=b[1]-a[1],t=b[2]-a[2]
      const w=max(.00001,hypot(u,v)),h=hypot(w,t)
      for(let j=0;j<n;j++){
        const phi=2*PI*j/n,c=r*cos(phi),f=r*sin(phi)*stretch
        pts.push(x+c*v/w+f*u*t/(w*h),y-c*u/w+f*v*t/(w*h),z-f*w/h)
        if(i){
          const U=n*(i-1)+j,V=n*(i-1)+(j+1)%n
          tri.push(U,V,U+n,V,V+n,U+n)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(tri)
    geo.computeVertexNormals();k.add(geo,tint)
 }
 G(95.636,.217,-29.912,-Q,()=>{
    const enamel=0xe6d6ac
    B(0,2.983,.176,3.566,.531,.105,shade)
    B(0,2.986,.231,3.471,.456,.057,enamel)
    type('METROPOLITAIN',0,2.978,.274,3.351,.478,0,true)
    if(!near){
      for(const s of S){
        R(s*2.077,0,0,s*2.077,3.514,0,.104,patina,6)
        B(1.934*s,2.986,.086,.362,.096,.34,shade)
        R(s*2.077,3.475,0,s*2.512,4.09,.536,.068,patina,6)
        B(s*2.514,3.931,.535,.218,.291,.217,0xc3642a)
      }
      return
    }
    for(const s of S)k.phases(function metroStanchion(){
      const x=2.077*s
      const cast=(points,color,n)=>casting(points.map(([u,...rest])=>[u*s,...rest]),color,n)
      B(x,.057,.007,.496,.093,.219,shade)
      B(x,.126,.011,.447,.071,.194,patina)
      cast([[2.077,.159,.006,.201,.443],[2.077,.238,.006,.205,.47],
        [2.077,.316,.006,.157,.581],[2.077,.497,.009,.13,.635],
        [2.066,.806,.013,.108,.765],[2.05,1.458,.013,.084,.883],
        [2.049,1.906,.021,.081],[2.051,2.21,.027,.092],
        [2.055,2.388,.033,.133],[2.068,2.581,.045,.162],
        [2.092,2.766,.063,.152],[2.154,3.022,.072,.122],[2.188,3.207,.093,.101],
        [2.226,3.451,.132,.078],[2.272,3.693,.188,.064],
        [2.339,3.944,.29,.053],[2.394,4.053,.361,.05],
        [2.454,4.103,.454,.052],[2.499,4.087,.522,.073],[2.531,4.008,.55,.092]],patina,10)
      // Raised flutes branch at the shoulder and rejoin the stem.
      for(const t of S)cast([[2.077+.148*t,.192,.072,.019],[2.079+.088*t,.486,.077,.024],
        [2.063+.053*t,.94,.081,.019],[2.048+.039*t,1.868,.091,.013],
        [2.051+.043*t,2.196,.098,.015],[2.065+.104*t,2.435,.131,.022],
        [2.081+.107*t,2.612,.149,.028],[2.103+.08*t,2.827,.181,.019],
        [2.15+.063*t,3.024,.153,.012]],t>0?ridge:shade,5)
      cast([[2.064,2.317,.091,.039],[2.019,2.521,.166,.051],
        [1.917,2.657,.224,.054],[1.797,2.711,.237,.047],[1.621,2.719,.227,.032],
        [1.383,2.714,.231,.017],[1.144,2.758,.231,.009]],patina,6)
      cast([[2.017,2.781,.135,.048],[1.892,2.828,.15,.034],
        [1.823,2.947,.168,.027],[1.821,3.122,.173,.037],
        [1.766,3.248,.188,.054],[1.62,3.317,.191,.041],[1.302,3.327,.198,.028],
        [1.011,3.281,.205,.019],[.723,3.249,.205,.013]],ridge,7)
      cast([[2.175,3.062,.123,.04],[2.133,3.256,.126,.038],
        [2.01,3.362,.149,.031],[1.867,3.377,.171,.031],
        [1.721,3.322,.181,.027],[1.68,3.267,.186,.019]],patina,6)
      cast([[2.018,2.648,.052,.049],[1.793,2.834,.143,.055],
        [1.599,2.965,.165,.047]],shade,6)
      // Amber glass drops with a flared metal calyx and bud at the top.
      cast([[2.529,3.652,.54,.012],[2.528,3.719,.54,.067],[2.526,3.831,.54,.103],
        [2.525,3.956,.54,.112],[2.525,4.006,.54,.082]],0xd36b27,10)
      cast([[2.526,3.929,.539,.127],[2.526,3.987,.526,.154],
        [2.516,4.053,.51,.11],[2.487,4.097,.477,.047],
        [2.459,4.136,.436,.022],[2.441,4.24,.416,.002]],shade,10)
      for(let i=0;i<3;i++){
        const t=(i-1)*.93
        cast([[2.53+.112*sin(t),3.863,.54+.109*cos(t),.006],
          [2.53+.158*sin(t),3.956,.541+.139*cos(t),.024],
          [2.499+.072*sin(t),4.032,.534+.096*cos(t),.031],
          [2.481,4.112,.48,.005]],ridge,5)
      }
    })
 })
}
function educationCourt(d){
 const {B,G,P,R,T,F,k,near,mid,screen,entry,type,bright,glass,a,r}=d
 const pane=near?museumSkins(d)[2]:d.skin('crystal')
 // The deep teaching-wing reveal projects over a full-height curtain wall.
 const aluminum=0x5c605e,paint=0x535a5a
 screen(96.241,-30.811,-Q,24.376,.21,24.402,12,pane,steel)
 for(let z of [-43.149,-18.466]){
    B(95.541,12.873,z,2.224,25.611,.561,aluminum)
    B(94.413,12.602,z,.079,25.448,.606,steel)
    B(94.332,4.385,z,.128,8.212,.728,stone)
 }
 B(94.821,25.289,-30.813,4.263,.625,25.39,paint)
 B(95.664,24.688,-30.819,2.149,.556,24.616,paint)
 B(92.666,25.511,-30.831,.144,.153,25.477,silver)
 for(let j=0;j<=5;j++){
    const y=.31+4.808*j
    B(96.092,y,-30.82,.364,.225,24.356,aluminum)
    B(95.971,y-.09,-30.82,.185,.061,24.402,silver)
 }
 for(let z of [-41.218,-35.026,-27.014,-21.023]){
    B(96.024,12.286,z,.129,24.075,.063,silver)
    B(95.913,7.708,z,.083,14.821,.105,aluminum)
 }
 if(near){
    B(95.923,2.389,-29.317,.173,4.577,7.324,paint)
    screen(95.785,-29.291,-Q,7.191,.219,4.47,4,pane,ink)
    B(95.188,4.648,-29.31,1.331,.139,7.928,aluminum)
    for(let z of [-30.864,-30.697,-27.199,-27.072])R(95.606,.953,z,95.606,1.741,z,.023,steel,7)
    for(let z of [-42.013,-38.966,-35.981,-32.977,-29.983,-26.939,-23.974,-20.984])
       B(94.213,24.943,z,.194,.079,.26,bright)
 }
 // The south gallery canopy and the overlooking glazing of the 1939 wing.
 screen(65.25,-18.393,PI,53.8,.223,7.848,25,pane,ink)
 for(let x of [41.5,75,88])B(x,4.015,-18.803,.27,7.616,.331,steel)
 B(65.339,7.993,-19.291,54.04,.325,2.337,marble)
 B(65.339,7.912,-20.481,54.081,.129,.073,silver)
 screen(58.039,-9.901,PI,39.19,8.423,14.183,17,pane,steel)
 screen(58.039,-7.639,PI,39.21,14.533,26.51,17,pane,steel)
 for(let y of [14.333,19.938,25.293])B(58.022,y,-7.792,39.25,.132,.532,silver)
 for(let x of [39.12,50.78,64.12,76.901])B(x,11.111,-17.73,.217,5.67,.229,steel)
 for(let x of [39.252,51.183,63.114,75.045,86.976])R(x,.219,-20.178,x,7.805,-20.178,.086,steel,9)
 B(65.54,8.293,-18.372,53.101,.295,.573,steel)
 B(65.29,8.868,-18.627,53.261,.832,.061,glass)
 for(let j=0;j<22;j++)B(39.411+j*2.456,8.864,-18.684,.061,.876,.073,silver)
 B(65.371,9.297,-18.671,53.441,.078,.083,steel)
 if(near){
    for(let i=0;i<18;i++)B(40.25+i*2.93,7.797,-19.97,1.57,.044,.11,bright)
    for(let j=0;j<8;j++){
       const x=42.317+j*4.511
       B(x,8.534,-17.234,2.441,.473,.746,marble)
       F(x-.521,8.836,-17.221,.712,.273,.538,0x465337)
       F(x+.577,8.913,-17.265,.737,.347,.501,0x53653c)
    }
    type('THE MODERN',83.663,3.293,-18.547,6.142,.591,PI)
    B(83.731,3.273,-18.449,6.919,.812,.079,black)
 }
 // The upper blade extends over a small portion of the first terrace.
 B(39.659,32.547,-31.422,3.197,.472,26.582,aluminum)
 B(41.299,32.601,-31.43,.076,.332,26.625,silver)
 B(39.662,31.877,-44.19,3.166,1.226,.077,steel)
 if(near)for(let j=0;j<9;j++)B(40.651,32.284,-43.47+3*j,.191,.049,.157,bright)
}
function garden(d){
 const {k}=d
 k.phases(function teachingWing(){educationCourt(d)},function marbleCourt(){pools(d)},
    function sculptureGrove(){foliage(d)},function weepingBeeches(){pendulous(d)},
    function gardenGate(){gate(d)},function gardenTablesAndChairs(){gardenTables(d)},function summerGarden(){sculpture(d)},
    function metroArch(){metroEntrance(d)})
}
// Mechanical blocks, fan guards and coping. These fit inside the recorded
// stepped roof line and use the same pigment batch as the stone facades.
function mechanical(d,x,z,y,w,h,n=3){
 const {B,R,near,mid,G}=d
 if(!mid)return
 G(x,y,z,0,()=>{
   for(let s of S){
     B(s*(w/2-.12),.27,0,.184,.56,h,stone)
     B(0,.271,s*(h/2-.119),w-.08,.577,.194,steel)
   }
   const l=min(10,w*.77),u=min(4,h*.47)
   B(0,.595,0,l,1.211,u,steel)
   B(0,1.243,0,l+.13,.104,u+.128,0xb2b8b5)
   if(!near)return
   for(let i=0;i<n;i++){
     const px=(i-(n-1)*.5)*l/n,v=min(.927,l/n*.355,u*.369)
     R(px,1.262,0,px,1.33,0,v,ink,12)
     for(let j=-3;j<=3;j++)B(px,1.355,j*v*.23,v*1.39,.029,.052,steel)
     R(px,1.333,0,px,1.417,0,v*.193,dark,7)
   }
   for(let j=0;j<6;j++)for(let s of S)B(0,.164+j*.153,s*(u/2+.011),l-.325,.055,.025,dark)
   for(let j=0;j<3;j++)B(-w*.23+j*.42,.172,h*.34,.231,.268,h*.252,silver)
 })
}
// 31 West 52nd. The 53rd Street bays include 44 West 53rd.
const storeY=.47
function designFloor(x,z){
 if(abs(x+10)<2.063&&z< -27.133&&z> -28.818)return storeY-.127*( -27.133-z)
 if(inside(x,z,-20,0,-27.141,-15.21,0))return storeY
}
function storeBlock(x,z){
 if(!inside(x,z,-28,41,-27,27.82))return false
 if(inside(x,z,-25.54,15.37,-26.92,26.93)||inside(x,z,-28,27.98,-22.39,24.29)||
    inside(x,z,15.3,41,.51,24.37)){
   const u=-10-x,v=-27-z
   if(abs(u)>9.91||v< -11.84)return true
   if(v>-.26&&abs(u)>1.63)return true
   if(abs(u)>9.16||v< -11.29)return true
   for(let t of S)for(let e of [-2.81,-6.43,-9.35])
    if(inBox(u,v,t*5.44,e,5.34,1.39))return true
 }
 return false
}
// West 52nd lobby has a separate southern glass line. Keep the sill and
// column toes on the existing occupied edge, with the sales floor on 53rd
// untouched. The reveal continues above the canopy for four storeys.
function lobby52(d){
 const {k,T,M,B,G,P,R,skin,glazedBox,near,grade,bright,glass,type}=d
 const beam=k.section?.plane===P?k.section:(x,y,z,w,h,t,m,f,a,b,r)=>B(x,y,z,w,h,t,m,a,b,r)
 const cover=near&&window.CityShops?.coverGlass?.(k)||glass
 const koral=0xc5a898,cut=0xb6998b,polished=0xab8676,rose=0xa98275,alum=0x575557
 const centers=[-24.47,-19.031,-13.592,-8.153,-2.714,2.725,13.603]
 const middle=8.164,glaze=26.826,head=19.48
 // Large cut stones taper from square plinths into octagonal shafts.
 // Model the chamfer with flat facets so light breaks along every arris.
 const sections=new Map()
 function cutBlock(x,y,z,ht,m,r0,t0,r1=r0,t1=t0){
   const key=[r0,t0,r1,t1].join('/')
   let g=sections.get(key)
   if(!g){
     const ring=(r,t,y)=>[[-t,y,r],[t,y,r],[r,y,t],[r,y,-t],[t,y,-r],[-t,y,-r],[-r,y,-t],[-r,y,t]]
     const a=ring(r0,t0,0),b=ring(r1,t1,1),pos=[]
     for(let i=0;i<8;i++){
       const j=(i+1)%8
       pos.push(...a[i],...a[j],...b[i],...b[i],...a[j],...b[j])
     }
     g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
     g.computeVertexNormals()
     sections.set(key,g)
   }
   k.add(g,m,M.makeScale(1,ht,1).setPosition(x,y,z))
 }
 k.phases(function curtain52(){
   // Return the south face behind the granite between grade and the
   // fourth-floor spandrel. Above, glazed courses follow the exact sills.
   glazedBox(-4.96,12.821,24.367,41.09,12.98,.242,'black',[25,4,1])
   B(-4.968,19.399,25.606,41.163,.358,2.89,rose)
   B(-4.949,6.336,25.517,41.071,.453,2.632,ink)
   for(let j=0;j<4;j++){
     const y=6.622+3.184*j
     beam(-4.969,y,24.574,41.05,.106,.264,black,28)
   }
   for(const x of centers){
     const lo=grade(x,26.81),z=25.915
     if(!near){B(x,(lo+head)*.5,z,1.307,head-lo+.162,1.406,koral);continue}
     cutBlock(x,lo-.162,z,.288,bronze,.948,.912)
     cutBlock(x,lo+.126,z,.276,cut,.971,.936)
     cutBlock(x,lo+.402,z,.547,polished,.971,.936,.729,.323)
     cutBlock(x,lo+.949,z,.057,bronze,.729,.323,.691,.308)
     const length=17.97-lo,unit=length/9
     for(let i=0;i<9;i++){
       cutBlock(x,lo+1.006+i*unit,z,unit-.016,i%3?0xc1a493:koral,.691,.308)
       cutBlock(x,lo+.99+(i+1)*unit,z,.016,bronze,.691,.308)
     }
     cutBlock(x,18.976,z,.435,cut,.691,.308,.953,.889)
   }
   if(near)for(let i=0;i<=25;i++)
     beam(-25.424+i*1.637,12.926,24.567,.071,12.731,.265,bronze,19)
   // Short eastern setback over the garage. Nest the upper lights in
   // their own returns so no glazing floats past the end of the stone.
   for(let i=0;i<3;i++){
     const x=17.594+i*3.761
     glazedBox(x,61.129,24.309,2.561,102.66,.343,'black',[1,27,1])
     if(near)for(const t of S)beam(x+t*1.296,61.129,24.387,.057,102.66,.238,bronze,19)
   }
   if(near)for(let j=0;j<26;j++)
     beam(21.681,14.35+j*3.752,24.424,12.092,1.007,.274,rose,31)
   beam(21.498,9.665,24.385,12.512,.381,.383,polished,31)
   if(near)for(let j=0;j<3;j++)for(let i=0;i<6;i++){
     const c=[0xa58273,0xae8879,0xaa8576,0xaf897a][(i*7+j*3)%4]
     beam(16.411+2.059*i,6.153+1.331*j,24.243,2.047,1.315,.175,c,31)
   }
 })
 k.phases(function lobbyEnvelope(){
   // The Gioia floor and the dark wood backing sit well behind the
   // entrance. Closed returns prevent a long oblique sightline through it.
   B(-5.018,2.453,18.061,41.093,7.176,.465,walnut)
   B(-25.414,2.349,22.502,.251,7.596,8.814,cut)
   B(15.21,2.413,22.536,.249,7.614,8.762,polished)
   B(-5.004,5.954,22.489,41.048,.373,8.904,0x594132)
   for(let j=0;j<6;j++){
     const x=(centers[j]+centers[j+1])*.5,span=centers[j+1]-centers[j]
     const lo=grade(x,glaze)+.07,isEntry=j===5
     B(x,lo-.383,22.498,span,.766,8.77,j%2?0xd3cbc0:0xcac2bb)
     const y0=isEntry?3.28:lo
     P(x,(5.784+y0)*.5,glaze,span,5.784-y0,cover)
     if(!isEntry)beam(x,lo+.038,26.855,span,.137,.182,alum,28)
     beam(x,3.297,26.865,span,.119,.171,ink,28)
     beam(x,5.704,26.85,span,.217,.253,black,28)
     const n=isEntry?6:3
     for(let i=0;i<n;i++){
       const u=x+span*(i/n-.5)
       beam(u,(y0+5.731)*.5,26.852,.058,5.731-y0,.152,black,19)
       if(near)beam(u,(y0+5.731)*.5,26.935,.018,5.731-y0,.028,alum,19)
     }
     if(!isEntry){
       k.night?.shop?.(x,lo+2.64,26.915,span,0xffd4a1,.47)
       if(near){
         for(let i=0;i<6;i++){
           const u=x+(i-2.5)*span/6
           beam(u,2.978,18.342,span/6-.019,5.658,.077,[0x784227,0x915335,0x844730][(j+i)%3],19)
           if(i%3===0)beam(u,5.514,18.657,.074,.042,.461,bright,28)
         }
         beam(x,lo+.365,18.424,span,.73,.239,0x544137,28)
         for(let t of S){
           const u=x+span*.283*t
           B(u,1.427,19.777,1.357,2.738,.636,bronze)
           P(u,1.461,20.117,1.211,2.598,t<0?0xa39f94:0xbbb2a5)
           B(u,1.455,20.137,.022,2.543,.031,alum)
           B(u,2.944,20.012,.228,.06,.118,bright)
         }
       }
     }
   }
   // Upright casing on the two slab returns.
   for(const [x,w] of [[-24.992,1.079],[14.473,1.749]])
     B(x,2.463,26.73,w,7.314,.324,ink)
   for(const [x,t] of [[-25.091,-1],[14.788,1]]) {
     B(x,3.023,25.662,.879,6.407,2.298,polished)
     if(near)for(let j=0;j<4;j++)
       B(x+t*.451,.891+j*1.46,25.552,.046,1.449,2.363,koral)
   }
 })
 k.phases(function entrance52(){
   const lo=grade(middle,glaze)+.07
   // A paired revolving drum with one accessible door in the centre.
   // Roll the front skin around the drum ends so its radius remains
   // behind the same street line as the straight panes.
   for(const t of S){
     const x=middle+t*2.624
     const u=middle+t*4.643
     P(u,(3.27+lo)*.5,glaze,1.608,3.27-lo,cover)
     B(u,lo+.061,26.853,1.617,.122,.16,steel)
     B(middle+t*3.827,(3.27+lo)*.5,26.836,.096,3.27-lo,.191,steel)
     B(middle+t*1.42,(3.27+lo)*.5,26.83,.112,3.27-lo,.181,steel)
     P(middle+t*.681,(3.254+lo)*.5,glaze,1.361,3.254-lo,cover)
     B(middle+t*.043,(3.241+lo)*.5,26.85,.066,3.241-lo,.114,steel)
     B(middle+t*.685,lo+.088,26.832,1.352,.169,.171,steel)
     if(near) {
       R(middle+t*.178,lo+.802,26.968,middle+t*.178,lo+1.626,26.968,.022,steel,7)
       for(const h of [.868,1.534])B(middle+t*.178,lo+h,26.897,.048,.055,.155,steel)
     }
     G(x,lo,25.658,0,()=>{
       const h=3.199-lo
       for(const [y,height,r,col] of [[h-.154,.214,1.224,steel],[h-.298,.063,1.173,black],[.019,.037,1.171,dark]])
         R(0,y-height*.5,0,0,y+height*.5,0,r,col,near?28:12)
       R(0,.022,0,0,h-.247,0,.059,alum,8)
       if(near){
         for(let i=0;i<4;i++)G(0,0,0,.421*t+i*Q,()=>{
           P(.6,h*.438,0,1.106,h-.387,glass)
           beam(1.132,h*.439,0,.045,h-.354,.064,steel,51)
           for(const y of [.112,.959,h-.386])B(.582,y,0,1.107,.041,.069,steel)
         })
         for(const s of S){
           for(let i=-2;i<=2;i++)G(0,0,0,s*Q+i*.267,()=>{
             P(0,h*.437,1.166,.315,h-.364,cover)
             if(!i||abs(i)===2)B(.155,h*.443,1.142,.021,h-.336,.047,alum)
           })
         }
       }
     })
     P(x,(lo+3.237)*.5,26.78,2.35,3.237-lo,cover)
     k.night?.shop?.(x,lo+2.38,26.824,4.99,0xffd2a3,.755)
   }
   B(middle,3.153,26.821,10.893,.143,.271,alum)
   B(middle,3.628,27.623,11.594,.614,2.546,black)
   beam(middle,3.659,28.89,11.642,.573,.094,ink,31)
   type('31 W 52',middle,3.649,28.97,2.31,.416)
   if(!near)return
   beam(middle,3.949,27.638,11.667,.074,2.633,steel,31)
   beam(middle,3.318,28.943,11.61,.047,.069,steel,31)
   for(let i=0;i<11;i++){
     const x=middle+(i-5)*1.042
     B(x,3.302,27.684,.097,.045,1.628,bright)
     if(i===0||i===10||i===3||i===7){
       R(x,3.971,28.481,x,5.671,26.941,.029,alum,6)
       R(x,3.937,28.535,x,4.237,28.24,.047,steel,8)
     }
   }
   // Slatted ceiling, timber panels, lift vestibule and check-in desk.
   B(middle,2.868,18.414,10.88,5.732,.147,0x85452c)
   for(let j=-10;j<=10;j++)
     beam(middle+j*.514,2.911,18.492,.499,5.748,.059,j%2?0x995b3d:0x915437,19)
   for(let i=-4;i<=4;i++){
     const x=middle+i*.392
     B(x,.816,22.306,.367,1.134,.745,alum)
     beam(x,.848,22.702,.361,.995,.059,i%2?0xbeb6a8:marble,31)
   }
   B(middle,1.409,22.324,3.824,.12,.983,plaster)
   B(middle,.41,22.713,3.409,.064,.049,bright)
   for(const t of S){
     B(middle+t*.738,1.571,22.233,.065,.34,.122,alum)
     B(middle+t*.738,1.798,22.263,.643,.396,.055,ink,0,.17)
     B(middle+t*3.612,2.021,18.827,2.142,3.788,.741,bronze)
     for(const s of S)B(middle+t*3.612+s*.484,1.798,19.191,.947,3.273,.163,0xb4afa4)
     B(middle+t*3.612,3.656,19.211,.409,.064,.04,bright)
   }
 })
 if(near)k.phases(function lightSlots(){
   for(let i=0;i<104;i++){
     const x=-25.172+.388*i
     beam(x,5.687,22.579,.113,.188,8.246,0x9c6d4c,11)
     if(i%3===2)beam(x+.195,5.736,22.432,.069,.082,7.685,bright,11)
   }
   // Indoor planter bowls. Open, folded blades keep sky and reflected
   // street visible between the leaves without adding alpha cards.
   const random=k.rng(3152)
   for(const u of [-20.19,-8.178,-1.718,13.102]){
     const lo=grade(u,26.713)+.082
     R(u,lo,25.204,u,lo+.632,25.204,.41,alum,14)
     R(u,lo+.627,25.204,u,lo+.691,25.204,.444,bronze,14)
     R(u,lo+.691,25.204,u,lo+.713,25.204,.391,0x33241f,14)
     for(let i=0;i<29;i++){
       const a=2.4*i,l=.621+random()*.763,b=.181+random()*.511,c=[0x536039,0x354427,0x5f663c,0x65774a][i%4]
       const x=u+.482*b*sin(a),z=25.204+.482*b*cos(a),t=Math.atan(b/l)
       beam(x,lo+.659+l*.5,z,.043+random()*.076,l,.019,c,48,a,t)
       beam(x+.465*b*sin(a),lo+.659+l,z+.465*b*cos(a),.081,.202,.018,c,48,a,t+.69)
     }
   }
   // Marble panels at the side banks and a shaded bronze spandrel.
   for(let j=0;j<5;j++){
     const x=(centers[j]+centers[j+1])*.5,lo=grade(x,glaze)+.09
     G(x,lo,23.161,0,()=>{
       for(const t of S){
         B(t*1.476,.19,0,.786,.379,1.796,0x4e382f)
         B(t*1.476,.424,0,.806,.095,1.772,0xb38b69)
         B(t*1.781,.61,0,.174,.344,1.788,0x80604e)
       }
       B(0,.266,0,.714,.524,1.254,ink)
       B(0,.527,0,.815,.043,1.377,stone)
       B(0,.571,.073,.283,.037,.338,plaster,.237)
     })
   }
 })
 k.phases(function parking52(){
   // The smaller setback bay on the east is the through-building garage
   // entrance. Its steel shutter is closed inside the existing footprint.
   B(-26.63,2.877,20.831,2.477,7.544,6.553,rose)
   B(21.526,2.948,20.832,12.736,7.427,6.568,polished)
   for(const [x,w] of [[-26.691,2.413],[26.126,3.341]]){
     beam(x,2.738,24.167,w-.296,4.669,.137,black,27)
     if(near)for(let i=0;i<37;i++)
       beam(x,.524+i*.122,24.244,w-.463,.061,.093,alum,29)
   }
   const x=19.956,y=grade(x,24.26)
   B(x,y+2.249,24.157,7.974,4.596,.121,black)
   B(x,y+4.21,24.238,8.201,.921,.198,ink)
   type('PARK',x,y+4.217,24.383,2.146,.46)
   for(const s of S){
     B(x+s*3.891,y+1.883,24.263,.202,3.967,.186,bronze)
     B(x+s*2.67,y+4.219,24.339,.431,.151,.043,s<0?0x338261:0x9b3424)
     if(near){
       B(x+s*3.732,y+.745,24.289,.167,1.598,.127,0xc8882c)
       for(let i=0;i<3;i++)B(x+s*3.732,y+.422+i*.349,24.353,.165,.141,.036,black)
     }
   }
   B(x,y+3.629,24.23,7.638,.142,.134,0xc9933a)
   if(near){
     for(let j=0;j<33;j++)beam(x,y+.041+j*.107,24.241,7.357,.078,.052,j%5?0x565557:0x686466,28)
     for(let i=-6;i<=6;i++)beam(x+.559*i,y+1.779,24.279,.041,3.466,.042,alum,19)
     for(let j=0;j<22;j++)P(x+(j-10.5)*.329,y+3.627,24.314,.112,.161,black,0,0,-.453)
   }
 })
}
function designStore(d){
 const {k,B,G,P,R,F,screen,type,near,mid,skin,volume,entry,bright,r,art}=d
 const pink=0xa98275,deep=0x704c47
 mechanical(d,.014,1.8,127.92,47.372,36.54,4)
 volume(-.036,.684,55.57,47.072,6.43,118.66,pink)
 volume(-4.92,-.02,41.09,53.617,mid?19.413:6.41,113.11,pink)
 if(mid)B(-4.92,12.958,-1.432,41.09,13.071,50.794,pink)
 volume(.014,1.8,47.61,36.78,118.65,127.92,deep)
 volume(34.563,12.388,12.83,23.59,-.8,70.88,'bands')
 B(-.018,2.647,mid?3.05:6.253,55.781,7.91,mid?29.464:35.87,deep)
 B(11.718,2.67,-19.146,22.796,7.97,15.6,deep)
 B(-24.083,2.67,-18.412,7.731,7.991,12.627,pink)
 if(!mid){B(-9.9,2.927,-19,21.19,7.015,15.9,ink);return}
 for(let t of S){
  for(let j=0;j<11;j++)d.glazedBox(-23.576+j*3.731,t<0?61.129:66.206,t*26.871,2.472,t<0?102.66:92.506,.233,'black',[1,t<0?27:25,1])
  B(t*27.859,60.34,.662,.247,105.21,41.782,skin('black'))
  for(let j=0;j<13;j++)B(t*28.023,60.74,-20.13+j*3.45,.49,106.76,.759,pink)
  if(near)for(let j=t<0?0:2;j<26;j++)B(-4.998,14.35+j*3.752,t*27.021,41.439,1.007,.341,pink)
 }
 for(let i=0;i<4;i++){
   const x=1.059+4.553*i
   R(x,.041,-27.291,x,16.6,-27.291,.561,pink,12)
   B(x,.721,-27.294,1.52,1.24,1.521,deep)
   B(x,16.632,-27.29,1.62,.331,1.531,pink)
 }
 screen(8.386,-27.061,PI,14.1,.161,14.7,8,false,ink)
 type('31 WEST 52ND',8.017,5.691,-27.229,7.805,.678,PI)
 k.phases(function designEntrance(){G(-10,storeY,-27,PI,()=>{
   B(0,-.391,-5.97,20.1,.782,12.21,paving(d))
   // A shallow stone apron reconciles the surveyed street pitch and
   // this deliberately level retail floor without a floating threshold.
   B(0,-.182,.984,4.131,.156,1.696,stone,0,.12632)
   B(0,-.326,.953,4.137,.23,1.673,marble,0,.12632)
   for(let s of S){
      B(5.983*s,-.217,.429,7.782,.172,.72,stone)
      B(5.988*s,-.284,.792,7.722,.14,.038,steel)
      B(1.877*s,-.103,1.031,.043,.032,1.631,ink,0,.12632)
   }
   B(0,5.626,-6,20.476,.394,12.27,plaster)
   B(0,2.689,-11.91,20.337,5.464,.223,plaster)
   for(let s of S)B(s*10,2.695,-5.989,.212,5.52,12.082,plaster)
   entry(0,0,0,19.89,0,4.302)
   B(0,4.912,.091,20.31,1.307,.321,black)
   type('MoMA Design Store',0,4.916,.265,9.84,.928)
   if(!near)return
   type('MoMA',0,3.382,-11.754,5.14,1.849,0,true)
   B(0,.028,-1.466,3.82,.026,2.867,dark)
   const swatches=[red,0x4873b2,0x0a675b,0xe5a823,0xefbdac,plaster,black]
   for(let s of S)k.phases(function bookcases(){
    for(let v of [-2.81,-6.43,-9.35]){
      let u=s*5.44
      B(u,.445,v,5.18,.857,1.277,marble)
      B(u,.929,v,5.34,.117,1.39,plaster)
      for(let i=0;i<9;i++){
        const x=u-2.12+.534*i,c=swatches[Math.floor(r()*7)]
        if(i%3===0){
          R(x,.99,v,x,1.411,v,.033,ink,6)
          F(x,1.481,v,.221,.153,.221,c)
          B(x,1.001,v,.29,.036,.281,ink)
          R(x,1.358,v,x,1.382,v,.147,brass,12)
        }else if(i%3===1){
          for(let j=0;j<4;j++)B(x,1.019+j*.065,v,.411,.061,.51,swatches[(i+j)%7],.237*r())
        }else R(x,.983,v,x,1.198+r()*.283,v,.168,c,9)
        B(x,1.012,v+.52,.177,.033,.098,plaster,0,.391)
        for(let j=0;j<2;j++)B(x,1.041-j*.009,v+.496+j*.021,.129-j*.023,.007,.009,ink,0,.391)
      }
    }
    for(let y of [.437,1,1.58,2.147,2.688]){
      B(s*9.54,y,-6,.638,.067,11.403,oak)
      for(let j=0;j<31;j++)B(s*9.58,y+.194,-.773-j*.336,.241,.183+r()*.282,.295,
        swatches[Math.floor(r()*7)])
    }
    art(s>0?4:0,6.33*s,2.479,-11.73,3.124,3.17)
   })
   k.phases(function storeLamps(){
    for(let i=0;i<9;i++)B(-8.4+i*2.1,5.394,-6,.117,.056,11.3,bright)
    for(let u of [-7.67,-5.68,-3.98,3.98,5.68,7.67]){
      R(u,2.291,-2.8,u,5.362,-2.8,.021,ink,5)
      R(u,2.118,-2.8,u,2.525,-2.8,.095,brass,6)
      F(u,2.084,-2.8,.343,.241,.343,bright)
    }
    B(0,.739,-11.618,8.65,1.478,.459,oak)
    for(let i=0;i<36;i++){
       const x=-3.93+i*.223,h=.406+r()*.241
       B(x,1.474+h*.5,-11.483,.176,h,.288,swatches[i%7])
       B(x,1.437+h,-11.318,.12,.036,.014,plaster)
    }
   })
 })
 })
 k.phases(function south52(){lobby52(d)})
}
function baccarat(d){
 const {B,G,P,R,near,mid,volume,type,screen,skin,bright,r}=d
 mechanical(d,-1.05,.83,185.382,32.331,13.113,4)
 volume(.018,.111,52.26,21.12,-1.14,15.99,'black')
 volume(-5.499,.212,41.44,22.17,15.99,53.037,'plate')
 volume(-1.05,4.836,32.578,21.578,16.976,181.56,'crystal')
 volume(-1.05,.83,32.502,13.353,181.55,185.382,steel)
 if(!mid)return
 for(let s of S){
   B(-1.05+s*16.35,117.38,4.909,.466,128.38,21.829,steel)
   for(let j=0;j<9;j++)B(-1.05+s*16.624,117.4,-4.653+j*2.361,.09,128.369,1.63,seal)
   for(let i=0;i<21;i++)B(-17.261+i*1.621,117.425,4.832+s*10.886,.079,128.751,.179,silver)
   if(near)for(let y=53;y<178;y+=3.45)B(-1.051,y,4.84+s*10.858,32.674,.177,.134,steel)
 }
 for(let x of [-20.71,-8.322,5.84,19.301]){
  const w=x===5.84?12.82:10.31
  B(x,3.58,-12.466,w,8.29,4.041,ink)
  screen(x,-14.509,PI,w,-.126,7.842,6,false,steel)
  if(near)for(let t of S){
    B(x+t*1.443,1.773,-14.593,.088,3.365,.074,bronze)
    B(x+t*.276,1.537,-14.702,.046,1.042,.054,brass)
  }
 }
 B(-18.649,3.866,-15.351,11.87,.522,3.302,bronze)
 B(-18.61,4.657,-14.664,10.26,1.385,.261,black)
 type('BACCARAT',-18.623,4.688,-14.832,5.319,.736,PI)
 for(let j=0;j<9;j++)B(-23.882+j*1.296,3.598,-16.149,.839,.053,.169,bright)
 B(-5.824,11.788,-11.345,40.571,7.684,.421,seal)
 for(let j=0;j<89;j++){
   const x=-25.919+j*.455
   B(x,11.819,-11.784,.337,7.63,.334,j%3?silver:steel,.785)
   if(near)B(x,11.55,-12.085,.047,5.124+1.76*r(),.061,bright)
 }
 B(-5.741,7.847,-12.18,41.47,.339,2.189,silver)
 B(-5.772,15.91,-11.982,41.44,.349,1.961,steel)
}
function blackRock(d){
 const {B,G,R,volume,screen,skin,type,mid,near,bright}=d
 const graphite=0x303035
 mechanical(d,-.52,.57,151.79,37.311,26.04,4)
 volume(-.499,.101,47.301,37.031,-2.1,149.69,'black',graphite)
 volume(-.52,.57,37.615,26.281,149.68,151.79,roof)
 for(let side=0;side<4;side++)G(-.499,0,.101,side*Q,()=>{
   const w=side%2?37.22:47.403,z=side%2?23.76:18.619,n=side%2?10:13
   if(mid)screen(0,z,0,w,-1.05,9.58,n*2,false,black)
   for(let j=0;j<=n;j++){
    const x=w*(j/n-.5)
    B(x,74.399,z+.271,1.321,150.123,1.321,graphite,.785398)
    if(near){
      for(let t of S)B(x+t*.643,74.37,z+.539,.532,150.091,.056,0x47484a,t*.786)
      B(x,4.584,z+1.236,.023,8.431,.044,steel)
    }
   }
   if(!mid)return
   for(let y=9.65;y<149;y+=near?3.85:15.4)B(0,y,z+.086,w,.183,.17,black)
   B(0,149.45,z+.23,w+.544,.816,.628,graphite)
   if(side%2===0){
      B(0,4.641,z+1.756,10.335,.371,4.47,ink)
      type('51 W 52',0,4.651,z+4.016,3.331,.369)
      for(let x of [-3.29,0,3.29]){
        B(x,2.11,z+.641,3.127,4.786,.803,seal)
        for(let t of S)B(x+t*1.377,2.12,z+1.12,.088,4.161,.134,steel)
        B(x,4.395,z+3.097,2.15,.073,.115,bright)
      }
   }
 })
}
function mansions(d){
 const {B,G,R,P,F,k,mid,near,grade,skin,type,bright,span}=d
 const bone=0xd6c8af,ivory=0xe5d9c0,frame=0x55483e,slate=0x434b4d
 for(const [num,x0,x1,D,Z,H] of [
  [15,-21.92,-14.37,18.21,12.892,20.05],[13,-14.35,-6.63,18.23,12.878,24.82],
  [9,-6.58,8.42,25.868,13.014,24.771],[7,8.51,16.273,30.022,14.194,22.177],[5,16.335,23.81,27.563,14.21,25.767]
 ]){
  const x=(x0+x1)*.5,w=x1-x0,f=grade(x,Z)+.15,base=num===9?0x8c5440:num===5?0xbca780:bone
  const twin=num>11,n=num===9?5:3,step=w/n,stories=num===15?4:5,rise=(H-5.1)/(stories-1)
  G(x,f,Z,0,()=>{
   B(0,1.62,-D/2,w,6.95,D,bone)
   B(0,(H+5.054)*.5,-D/2,w,H-5.06,D,base)
   B(0,H+.216,-D*.5,w-.142,.469,D-.121,slate)
   if(!mid)return
   for(let j=0;j<9;j++)B(0,.4+j*.511,.032,w-.04,.466,.125,bone)
   for(let y of [4.885,5.176,H-.48,H-.027])B(0,y,.113,w+.08,.226,.529,ivory)
   B(0,H-.233,.093,w+.073,.19,.33,stone)
   if(near)for(let j=0;j<round(w/.347);j++)B(-w*.5+.151+j*.347,H-.739,.165,.178,.261,.271,bone)
   for(let i=0;i<n;i++){
    const u=step*(i+.5-n/2),door=i===Math.floor(n/2)
    for(let j=0;j<stories;j++){
      const y=j===0?2.293:5.114+(j-.5)*rise,ww=step*(j===0&&door?.744:.576),h=j===0?3.97:min(rise*.697,j===1?3.522:2.53)
      const bow=twin&&(j===2||j===3),shift=bow?(i===1?.846:.541):0
      G(u,y,shift,bow?(i-1)*.193:0,()=>{
        if(bow)B(0,0,-.477,step+.04,rise-.024,.944,bone)
        B(0,0,.072,ww+.232,h+.251,.161,stone)
        B(0,0,.164,ww+.091,h+.089,.093,frame)
        B(0,0,.222,ww,h,.061,j===0&&door?walnut:seal)
        B(0,h*.5+.161,.155,ww+.44,.179,.377,ivory)
        B(0,-h*.5-.106,.188,ww+.445,.158,.416,bone)
        if(!near)return
        for(let t of S)B(t*(ww*.5+.111),0,.163,.147,h+.214,.189,ivory)
        if(j===0&&door){
          B(0,0,.273,.096,h,.041,ink)
          for(let t of S){
           R(t*(ww*.5+.221),-2,.435,t*(ww*.5+.221),1.896,.435,.126,bone,9)
           for(let y of [-1.29,.272])B(t*.24*ww,y,.291,.388*ww,1.11,.077,bronze)
           B(t*.11,-.692,.37,.049,.493,.071,brass)
           B(t*(ww*.5+.391),.525,.559,.227,.514,.224,bright)
          }
          B(0,1.42,.302,ww,.763,.177,ink)
          type(num===9?'9 - 11':String(num),0,1.425,.41,.711,.377)
        }else{
          for(let k=0;k<3;k++)B(0,h*(k-1)*.25,.268,ww,.039,.051,steel)
          for(let s of S)B(ww*.169*s,0,.262,.039,h,.039,steel)
          if(j===1){
            const lo=-h/2-.051
            B(0,lo,.418,ww+.588,.212,.817,ivory)
            for(let u of [-1,0,1])B(u*ww*.409,lo-.226,.315,.168,.359,.394,stone)
            for(let q=0;q<10;q++)B((q-4.5)*(ww+.421)/9,lo+.545,.753,.034,.92,.034,ink)
            for(let k of [.211,.924])B(0,lo+k,.753,ww+.507,.061,.064,ink)
          }
        }
        if(j===1&&num!==9||j===0&&num===7){
          for(let u=0;u<11;u++){
            const a=(u+.5)*PI/11
            B(cos(a)*(ww*.47+.181),h*.5+.156+sin(a)*.603,.234,.223,.235,.271,ivory,0,0,a-Q)
          }
        }
      })
    }
   }
   if(near){
    for(let j=0;j<3;j++)B(0,.025+j*.067,.763-.249*j,step+.19,.107,.324,stone)
    for(let s of S){
      for(let j=0;j<4;j++)B(s*(w/2-.144),5.5+j*3.067,.066,.287,2.98,.188,ivory)
      B(s*w*.36,H+.896,-D*.798,.693,1.96,.888,base)
    }
   }
  })
 }
}
mark('moma',[1087646,1034537,1081127,1081128,1081130],-73.97762,40.76144,269,90,180,museum,{
 label:'Museum of Modern Art',block:museumBlock,walk:museumWalk,phased:true,phaseMid:true,
 init:drive,lifts:visits,prepareView:prepareMuseum,
 maskTree(x,z){const [u,v]=CityGeo.rotate(x+632.200034,z+4710.036691,-.06972789)
    return inside(u,v,-15,96,-44.6,16.1,0)||inside(u,v,-9,20,15,22,0)||inside(u,v,62,72,-49,-42,0)}
})
mark('west53Mansions',[1034795,1034796,1034797,1034798,1034799],-73.976196184,40.761638967,47,36,27,mansions)
mark('baccarat',[1089376],-73.977347029,40.760824091,53,34,185.4,baccarat)
mark('blackRock',[1081406],-73.978778323,40.761253937,51,41,151.8,blackRock)
mark('designStore53',[1071418],-73.978009305,40.760934807,83,57,128,designStore,{
 label:'MoMA Design Store',phased:true,phaseMid:true,block:storeBlock,walk:designFloor
})
})()
