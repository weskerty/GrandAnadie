// Five high-rise corrections. See research/skylineTerraces.md.
// The material and podium helpers are shared with skylineTowers.js.
;(()=>{
'use strict'
const L=window.Landmarks||={},Q=Math.PI/2,S=[-1,1]
const {sin,cos,max,min,hypot,round}=Math
const silver=0xa7b4ba,white=0xd9dcda,dark=0x293239,steel=0x7c8e95,roof=0x64696b,
      gold=0xb39468,brass=0x886b4a,limestone=0xd9cbb3,slate=0x454e52
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
function register(name,bin,north,h,draw,walls){
 const phased=draw===william||draw===sutton
 L[name]={bins:[bin],north,h,phased,phaseMid:phased,phaseFar:phased,...(walls?{ignoreBins:[bin],walls}:{}),
   build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>draw(window.CityTowerKit(k,lod)))}
 }
}
// Profile rings are clockwise on plan (X to the right and Z down).
// Separate vertices retain sharp corners and consistent metric glazing.
function shell({T,k},lower,upper,base,top,skin,cap=roof,course){
 const arr=[],uv=[],idx=[]
 let xPhase=0
 function add(p,y,x){
   arr.push(p[0],y,p[1])
   const row=course===undefined?y:(course+(y===top?1:0))*skin.userData.towerPitch[1]
   uv.push(x,row)
 }
 for(let i=0;i<lower.length;i++){
   const j=(i+1)%lower.length,a=lower[i],b=lower[j],A=upper[i],B=upper[j]
   const length=hypot(a[0]-b[0],a[1]-b[1])
   if(length<.001)continue
   // The terrace moves one bay on each level. Project each straight face
   // onto the tower axes to keep verticals continuous around each turn.
   if(course!==undefined)xPhase=(a[0]*(b[0]-a[0])+a[1]*(b[1]-a[1]))/length
   const t=arr.length/3
   add(a,base,xPhase);add(A,top,xPhase);add(B,top,xPhase+length);add(b,base,xPhase+length)
   idx.push(t,t+1,t+2,t,t+2,t+3)
   xPhase+=length
 }
 function emit(points,uv,indices,m){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices);g.computeVertexNormals();k.add(g,m)
 }
 emit(arr,uv,idx,skin)
 const p=upper.map(v=>new T.Vector2(...v))
 const ids=T.ShapeUtils.triangulateShape(p,[]).flatMap(([a,b,c])=>[a,c,b])
 emit(upper.flatMap(([x,z])=>[x,top,z]),upper.flat(),ids,cap)
}
function spiral(K){
 const {B,R,G,near,mid,k,volume,entrance,T,skin}=K
 const r=k.rng(661036),leaf=new T.IcosahedronGeometry(1,0),matrix=new T.Matrix4()
 const foliage=[0x51703b,0x456038,0x657a43,0x647541,0x476137,0x596a3a]
 function shrub(x,y,z,w,h,d){
  const size=.81+.33*r()
  matrix.makeScale(w*size,h*size,d*size).setPosition(x,y,z)
  k.add(leaf,foliage[Math.floor(r()*6)],matrix)
 }
 // Conservatory lobby inside the line of structural columns.
 volume(.2,.55,87.8,47.92,-2.84,13.85,'plate',silver)
 volume(.03,.38,92.51,51.4,13.85,23.22,'steel',silver)
 entrance(44.13,0,Q,18.2,'THE SPIRAL',brass,9.31)
 entrance(-43.72,-3,-Q,18.2,'66 HUDSON BOULEVARD',silver,9.58)
 if(mid)for(const s of S){
   for(let i=-5;i<=5;i++)B(i*8.87,5.5,.43+s*24.82,.63,17.23,.71,steel)
   for(let i=-2;i<=2;i++)B(s*44.87,5.5,i*8.35,.66,17.13,.76,steel)
 }
 // Wind a continuous chain of real accessible-width cutouts around
 // the four faces. The next elevation inherits the previous setback.
 let x0=-46.12,x1=46.12,z0=-25.2,z1=25.94,y=23.22
 const count=[10,6,10,6,8,6,8,6],rise=(302.19-y)/60
 for(let side=0;side<count.length;side++){
   const j=side%4,n=count[side],setback=j%2?6.04:3.54
   const [a,b,c,d]=[[x0,z0,x1,z1],[-z1,x0,-z0,x1],[-x1,-z1,-x0,-z0],[z0,-x1,z1,-x0]][j]
   G(0,0,0,j*Q,()=>{
    for(let f=0;f<n;f++){
      const u=a+(c-a)*f/n,v=a+(c-a)*(f+1)/n,w=v-u,center=(u+v)*.5
      const ring=f===n-1?[[a,b],[c,b],[c,d-setback],[a,d-setback]]:
        [[a,b],[c,b],[c,d],[v,d],[v,d-setback],[a,d-setback]]
      shell(K,ring,ring,y,y+rise,skin('steel'),0x878a85,round((y-23.22)/rise))
      if(mid){
       B(center,y+.204,d-.58,w-.07,.43,1.058,0x767c77)
       B(center,y+.523,d-.065,w-.04,.847,.074,0x6e878b)
       B(center,y+1.395,d-.064,w-.04,.052,.106,silver)
       const count=near?7:4
       for(let i=0;i<count;i++)shrub(u+(i+.5)*w/count,y+.95,d-.81,w*.65/count,.54+r()*.66,.66)
       const tree=u+w*(.32+r()*.35)
       R(tree,y+.42,d-1.13,tree,y+2.04,d-1.13,.087,0x695746,5)
       shrub(tree,y+2.21,d-1.12,1.23,1.45,1.37)
       if(near){
        for(let i=0;i<4;i++)B(u+i*w/4,y+.72,d-.052,.052,1.33,.093,silver)
        B(center,y+.29,d-setback+.76,w*.39,.56,.84,0xb2936f)
        for(let i=0;i<5;i++)shrub(tree+(r()-.5)*1.35,y+1.75+r(),d-.71-r(),.64,.78,.85)
        B(v,y+rise*.5,d-setback*.5,.2,rise,setback*.027,silver)
       }
      }else B(center,y+.69,d-.63,w-.04,1.38,1.18,0x536b41)
      y+=rise
    }
   })
   if(j===0)z1-=setback
   if(j===1)x1-=setback
   if(j===2)z0+=setback
   if(j===3)x0+=setback
 }
 const w=x1-x0,d=z1-z0
 volume(0,.37,w-.31,d-.37,302.19,314.3,'crystal',silver)
 if(mid)for(let i=0;i<4;i++)G(0,0,.37,i*Q,()=>{
   const W=i%2?d:w,D=i%2?w:d
   for(let j=0;j<8;j++)B(0,302.78+j*1.47,D*.5-.046,W,.214,.223,steel)
   B(0,314.17,D*.5-.046,W,.241,.331,white)
 })
}
register('spiral','1090122',29.2,314.3,spiral,[rect(.2,.55,87.8,47.92)])
// Soft southwest and southeast shoulders, near-glass perimeter above
// the inclined lobby supports at 401 West 31st Street.
function west(K){
 const {B,R,near,mid,skin,entrance,volume}=K
 function ring(t){
  const rx=29.48-3.48*t,rz=21.74-.83*t,x=2.46*t,z=-.43*t
  const p=[],n=near?14:mid?8:5
  for(let j=0;j<4;j++){
    const r=(j<2?4.8:8.24)+1.31*t
    const X=x+(j===0||j===3?1:-1)*(rx-r),Z=z+(j<2?1:-1)*(rz-r)
    for(let i=0;i<=n;i++)p.push([X+r*cos(Q*(j+i/n)),Z+r*sin(Q*(j+i/n))])
  }
  return p
 }
 const lower=ring(0),upper=ring(1),crown=ring(1.01)
 volume(2,0,46.8,32.46,-2.46,15.22,'plate',silver)
 entrance(25.4,0,Q,19.73,'TWO MANHATTAN WEST',white,10)
 entrance(3,16.23,0,19.83,'401 WEST 31ST',steel,8.8)
 shell(K,lower,upper,15.18,274.54,skin('steel'))
 shell(K,upper,crown,274.54,285.0,skin('piano'),steel)
 if(mid){
  for(const s of S){
   for(let j=-1;j<=1;j++)R(j*17.34,-1.72,s*18.01,j*20.27,15.24,s*20.31,.74,white,10)
   for(let j=-1;j<=1;j++)R(s*26,-1.72,j*11.43,s*28.67,15.31,j*12.21,.64,white,10)
  }
  for(let i=0;i<lower.length;i++){
   const [x,z]=lower[i],[X,Z]=upper[i]
   R(x,15.16,z,X,274.59,Z,.074,silver,4)
   if(near){
    const j=(i+1)%lower.length
    R(x,15.21,z,lower[j][0],15.21,lower[j][1],.39,silver,6)
    R(X,274.64,Z,upper[j][0],274.64,upper[j][1],.22,steel,6)
   }
  }
 }
}
register('twoManhattanWest','1089694',29.2,285,west,[rect(2,0,46.8,32.46)])
// Offset slabs on the East River. Preserve the S-shaped plan at every LOD.
function square(K){
 const {B,G,skin,mid,near,plant,entrance,volume,glazedBox}=K
 for(const s of S)G(s*13.26,0,s*8.045,s===1?0:Math.PI,()=>{
  const H=258.16+s*.018
  volume(0,0,38.79,18.19,-1.42,8.41,'black',brass)
  volume(0,0,38.82,18.2,8.41,H-12.6,'crystal',steel,[30,76,18])
  volume(0,0,38.54,18.04,H-12.6,H,'plate',silver)
  entrance(2,9.1,0,12.6,'ONE MANHATTAN SQUARE',gold,5.92,'black')
  if(mid){
   for(const u of S){
    B(u*19.4,127,0,.188,237.6,18.16,0x586d78)
    for(let i=0;i<9;i++)glazedBox(u*19.55,127,i*2-8,.16,237.6,1.92,skin('crystal'),[1,76,1])
    for(let j=0;j<8;j++)B(0,246.49+j*1.48,u*9.08,38.53,.246,.176,silver)
    for(let i=-7;i<=7;i++)B(i*38.82/15,126.91,u*9.121,.126,236.9,.14,brass)
    for(let i=0;i<76;i+=near?1:2)B(0,8.52+i*(H-21.07)/76,u*9.13,38.85,.276,.149,0x8d7b66)
    if(near)for(let i=-4;i<=4;i++)B(i*4.37,3.93,u*9.14,.246,8.91,.243,brass)
   }
   for(let i=-2;i<=2;i++)B(i*7.27,254.3,9.19,.153,7.27,.149,white)
  }
 })
}
register('manhattanSquare','1089771',48.33,258.18,square)
// Window fields for stone towers. Arches invert in the last ten floors
// at 130 William. Sutton's bronze mullions remain aligned through the crown.
function panel(K,kind){
 const {T,k,cache}=K,key='terrace.'+kind
 if(cache[key])return cache[key]
 const stone=kind===0,wide=kind===2,dx=stone?2.58:wide?5.88:2.94,dy=stone?3.61:wide?7.14:3.57
 const r=k.rng(43059+kind)
 const map=k.tex(512,768,c=>{
   c.fillStyle=stone?'#d6c8b1':'#544d47';c.fillRect(0,0,512,768)
   // Keep the original seeded grain and paint order. A cold pane
   // previously submitted all 63,000 stone flecks in the same turn.
   for(let j=0;j<63000;j+=3000)k.phases(function mineral(){
    for(let i=j;i<j+3000;i++){
     c.fillStyle=r()<.5?'#ffffff17':'#2c221d24'
     c.fillRect(r()*512,r()*768,1+r()*2,1.62)
    }
   })
   k.phases(function arches(){
   for(let j=0;j<6;j++)for(let i=0;i<4;i++){
    c.save()
    c.translate(i*128,j*128)
    c.fillStyle=stone?'#917f6e':'#322e2a'
    c.fillRect(0,0,128,1.25);c.fillRect(0,0,1.12,128)
    c.fillStyle='rgba(0,0,0,'+(r()*.066)+')';c.fillRect(0,0,128,128)
    if(wide){c.translate(0,128);c.scale(1,-1)}
    c.beginPath()
    if(stone)c.rect(11,11,106,107)
    else{
     c.moveTo(11,118);c.lineTo(11,61)
     c.bezierCurveTo(11,29,36,8,64,8);c.bezierCurveTo(92,8,117,29,117,61)
     c.lineTo(117,118);c.closePath()
    }
    c.strokeStyle=stone?'#b2a28d':'#211f1e';c.lineWidth=11;c.stroke()
    c.strokeStyle=stone?'#604b39':'#a17a51';c.lineWidth=4;c.stroke();c.clip()
    const glass=c.createLinearGradient(0,0,35,125)
    glass.addColorStop(0,stone?'#243137':'#16212a')
    glass.addColorStop(1,stone?'#53616a':'#46565c')
    c.fillStyle=glass;c.fillRect(0,0,128,128)
    if(r()<.31){
      c.fillStyle=r()<.29?'#efc68577':'#c4cec646';c.fillRect(0,0,128,28+r()*70)
    }
    c.fillStyle='#121b2082';c.fillRect(8,6,12,114);c.fillRect(0,9,127,15)
    c.fillStyle=stone?'#473a2c':'#362e28';c.fillRect(62,0,4,128);c.fillRect(0,92,128,4)
    if(wide)for(let i=0;i<15;i++)c.fillRect(8+8*i,0,1,34)
    c.restore()
   }
   })
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1/(4*dx),1/(6*dy));map.anisotropy=4
 const film=new T.MeshStandardMaterial({map,roughness:.56})
 const coat=stone?[.118,.131,.136,.37]:[.082,.092,.109,.348]
 const material=window.CityTowerGlazing(k,film,[4,6,.402,.407],coat,2+kind)
 // Cancelled geometry must not publish a half-painted canvas.
 k.phases(function publishPanel(){cache[key]=material})
 return material
}
function sutton(K){
 const {B,R,G,mid,near,volume,plant,entrance}=K,finish=panel(K,0)
 volume(0,2.19,25.87,16.72,-1.45,13.15,finish,limestone)
 volume(.93,-8.44,17.91,4.44,-1.47,13.125,finish,limestone)
 entrance(.18,10.55,0,9.02,'SUTTON TOWER',brass,7.87,null)
 volume(0,.11,25.8,20.26,13.14,56.46,finish,limestone)
 volume(0,.39,23.22,19.66,56.46,233.35,finish,limestone,[9,49,9])
 volume(0,.43,22.47,18.8,233.35,243.18,finish,limestone)
 volume(0,.43,20.5,17.01,243.18,256.84,0x75695b,gold)
 for(let j=0;j<4;j++)G(0,0,.43,j*Q,()=>{
  const w=j%2?17.02:20.51,d=j%2?20.51:17.02
  const count=mid?12:6
  for(let i=0;i<=count;i++){
   const x=w*(i/count-.5),H=258.18-.61*Math.abs(2*x/w)
   B(x,(H+242.31)*.5,d*.5+.084,.389,H-242.31,.34,gold)
  }
  if(mid){
   const W=j%2?19.66:23.22,D=j%2?23.22:19.66
   for(const s of S)B(s*(W*.5-.27),144.9,D*.5-.036,.612,176.83,.18,limestone)
   for(let i=0;i<=9;i++)B(W*(i/9-.5),144.81,D*.5,.155,176.9,.179,0xbfaf96)
   if(near)for(let i=0;i<49;i++){
     B(0,56.67+3.61*i,D*.5,W,.21,.24,limestone)
     B(0,56.51+3.61*i,D*.5,W,.078,.14,brass)
   }
   for(let i=0;i<7;i++)B(0,244.01+i*1.93,d*.5+.08,w,.12,.075,brass)
  }
 })
}
register('suttonTower','1090365',29.25,258.18,sutton)
function william(K){
 const {B,G,mid,near,k,volume,plant,entrance,R}=K,stone=0x4f4841,tex=panel(K,1)
 // Two crossing frontages. William Street faces west. Fulton street
 // storefronts abut the smaller leg of the L-shaped footprint.
 volume(-2.32,12.04,29.35,22.48,-1.84,25.11,tex,stone)
 volume(4.18,-11.33,16.53,24.61,-1.96,25.07,tex,stone)
 entrance(-17,12.41,-Q,9.44,'130 WILLIAM',gold,7.69,null)
 volume(-2.32,12.04,29.4,22.44,25.11,199.99,tex,stone,[10,49,8])
 volume(-2.32,12.04,29.32,22.24,199.99,235.69,panel(K,2),stone,[5,5,4])
 plant(-2.32,12.04,20.9,14.5,235.69,8.15,slate)
 for(let j=0;j<4;j++)G(-2.32,0,12.04,j*Q,()=>{
   const w=j%2?22.24:29.32,d=j%2?29.32:22.24,n=j%2?4:5
   for(let i=0;i<=n;i++)B(w*(i/n-.5),240,d*.5-.32,.57,7.62,.65,stone)
   B(0,243.36,d*.5-.32,w,.812,.684,stone)
   if(!mid)return
   for(let i=0;i<5;i++){
     const y=200.14+i*7.14
     B(0,y,d*.5+.086,w,.34,.28,stone)
     B(0,y+1.32,d*.5+.463,w,.079,.03,brass)
     for(let m=0;m<=n;m++)B(w*(m/n-.5),y+3.45,d*.5+.152,.395,6.9,.32,stone)
     if(near)for(let m=0;m<36;m++)B(w*(m/36-.5),y+.65,d*.5+.459,.027,1.31,.04,brass)
   }
   if(near)for(let i=0;i<49;i++){
    B(0,25.23+3.57*i,d*.5+.088,w,.151,.25,stone)
   }
 })
 if(near)for(let j=0;j<5;j++){
   const z=3.83+j*4.15
   B(-17.11,3.4,z-2,.44,8.54,.49,stone)
   for(let i=0;i<10;i++){
     const a=Math.PI*i/10
     R(-17.13,6.7+2*sin(a),z+2*cos(a),-17.13,6.7+2*sin(a+Math.PI*.1),z+2*cos(a+Math.PI*.1),.179,brass,6)
   }
 }
}
register('william130','1090562',34.4,243.84,william,[rect(-2.32,12.04,29.35,22.48),rect(4.18,-11.33,16.53,24.61)])
})()

