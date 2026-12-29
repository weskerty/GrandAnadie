'use strict'
// A continuous Floor 1 route under the Roosevelt Rotunda and through
// Biodiversity. Dimensions use the same local museum frame as Ocean Life.
;(()=>{
const {PI,abs,sin,cos,sqrt,pow,hypot,ceil,round,max,min,floor,atan2}=Math
const half=PI*.5,tau=PI*2,D=[-1,1],mix=(a,b,t)=>a+(b-a)*t
const CX=-28.741,BX=-28.529,BZ=83.0785
const bio=[-50.238,73.415,-6.82,92.742]
const memorial=[1.811,75.79,38.389,96.21]
const lobby=[24.15,62.1,37.64,67.85]
const grey=0xaca795,black=0x16191d,rail=0x2f3335,ink=0x181c1e,flax=0xe2d1ad,
  cream=0xe7dfce,brass=0xa58349,linen=0xf2eee3,gold=0xffdfa1,marble=0xc0b6a4,flint=0x837f76,
  navy=0x1d2f32,coal=0x22211e,soil=0x3d3029,wood=0x845331,beech=0xb27445
const arches=[6.209,13.154,20.1,27.046,33.991]
const rainforest=[[ -49.573,73.431,-32.441,77.045],[-49.498,79.534,-32.489,81.181],[-49.938,77.045,-47.816,79.534]]
const islands=[[-43.124,85.742,6.914,2.115],[-17.812,85.819,7.417,2.019],[-16.883,77.201,8.093,2.401]]
const routes=[
 [[26.164,65.266],[25.731,68.363],[25.608,78.951],[25.028,81.624],[24.132,82.328],[21.159,82.946],[10.816,82.467],[6.721,82.834],[2.885,82.186],[-3.768,82.575],[-11.849,82.787],[-17.602,82.384]],
 [[34.912,79.418],[35.471,86.821],[34.518,88.531],[27.971,88.867],[21.283,88.156],[17.231,88.618],[9.289,88.293],[5.664,88.743],[4.449,86.227],[4.887,84.437]],
 [[-49.011,85.771],[-47.486,88.812],[-40.522,88.767],[-34.017,89.098],[-27.451,88.549],[-17.216,88.633],[-12.037,88.151],[-9.347,85.853],[-9.104,83.424]],
 [[-46.351,78.334],[-39.821,78.234],[-34.088,78.439],[-30.711,78.174],[-29.713,80.511],[-30.036,83.158],[-31.009,85.629],[-29.054,87.584]],
 [[-45.013,83.221],[-35.841,83.099],[-31.128,82.724],[-25.873,82.145],[-23.397,80.552],[-22.542,77.685],[-22.399,75.172],[-15.716,75.091],[-10.338,75.622]]
]
const edge=(x,z,[l,t,r,b],pad=.215)=>x<l+pad||z<t+pad||x>r-pad||z>b-pad
function block(id,x,z){
 if(id===7){
   if(z>67.507&&abs(x-25.7)<1.327)return false
   return edge(x,z,lobby,.317)
 }
 if(id===5){
   if(z<76.103&&abs(x-25.7)<1.327||x<2.152&&abs(z-82.879)<2.311)return false
   if(edge(x,z,memorial,.306))return true
   if(z>93.446&&abs(x-20.1)>3.675||z<78.492&&(x<17.03||x>28.869))return true
   if(abs(x-20.1)<1.981&&abs(z-91.282)<.591)return true
   if(abs(x-20.1)<3.42&&abs(z-76.633)<1.049)return true
   for(let u of arches)if(abs(x-u)<.711&&abs(abs(z-86)-4.899)<.736)return true
   return false
 }
 if(id===3){
   if(z<73.719&&abs(x-CX)<2.061||x> -7.132&&abs(z-82.879)<2.311)return false
   if(edge(x,z,bio,.29)||z>90.804)return true
   for(let [l,t,r,b] of rainforest)if(x>l-.219&&x<r+.219&&z>t-.226&&z<b+.233)return true
   if(x< -49.262&&z<81.238)return true
   for(let [u,v,w,d] of islands)if(abs(x-u)<w*.5+.202&&abs(z-v)<d*.5+.215)return true
 }
 return false
}
// Floor/ceiling end at the room boundaries. Portal sides have a full
// jamb and return instead of placing another wall across the threshold.
function chamber(g,S,bounds,h,c,floor,ceiling,doors={}){
 const {X,group,face}=g
 const [l,t,r,b]=bounds
 const w=r-l,d=b-t,x=(l+r)*.5,z=(t+b)*.5
 face([l,0,b],[r,0,b],[r,0,t],[l,0,t],floor,S.TILE)
 face([l,h,t],[r,h,t],[r,h,b],[l,h,b],ceiling,S.PLASTER)
 const cream=c===marble
 for(let [i,u,v,span,yaw] of [[0,x,t,w,0],[1,r,z,d,-half],[2,x,b,w,PI],[3,l,z,d,half]]){
   const gap=doors[i]
   if(gap===true)continue
   const u0=gap?(i%2?v:u):0
   const p=gap?(gap[0]-u0)*((i===2||i===3)?-1:1):0
   group(u,0,v,yaw,()=>{
     function wall(a,b){
       const len=b-a;if(len<=.001)return
       const x=(a+b)*.5
       X(x,h*.5,0-.071,len,h,.142,c,S.ARCH)
       X(x,.109,.016,len,.218,.049,cream?flint:ink,S.TILE)
       X(x,.251,.011,len,.051,.041,cream?grey:coal,S.TILE)
       X(x,h-.237,.037,len,.193,.117,cream?flax:rail,S.ARCH)
     }
     if(!gap)return wall(-span*.5,span*.5)
     const [,size,key,e=3.322]=gap
     wall(-span*.5,p-size*.5);wall(p+size*.5,span*.5)
     X(p,(h+e)*.5,-.061,size,h-e,.145,c,S.ARCH)
     for(let j of D){
       X(p+j*(size*.5+.068),e*.5,.049,.179,e,.198,cream?flax:rail,S.ARCH)
       X(p+j*(size*.5+.102),e*.5,.159,.031,e,.041,brass,S.BRASS)
     }
     X(p,e+.302,.104,size+.318,.642,.167,ink,S.IRON)
     g.panel(key,p,e+.3,.194,min(2.617,size-.203),.556)
   })
 }
}
function corridor(g,S,x,z,w,d,yaw=0,bright=false){
 const {group,X,R}=g
 group(x,0,z,yaw,()=>{
   const h=3.712
   chamber(g,S,[-w*.5,-d*.5,w*.5,d*.5],h,bright?marble:navy,bright?grey:0x695e50,bright?cream:ink,{0:true,2:true})
   for(let i of D){
     X((w*.5-.041)*i,1.189,0,.083,.082,d,brass,S.BRASS)
     X((w*.5-.079)*i,h-.317,0,.163,.219,d,bright?flax:black,S.ARCH)
     X((w*.5-.167)*i,h-.329,0,.023,.038,d,0xfee2b6,S.LED,1.479)
     for(let j=0;j<3;j++){
       const u=d*(j-1)/3
       X((w*.5-.037)*i,.691,u,.047,.786,d*.32,bright?flax:0x523d2d,bright?S.TILE:S.WOOD)
     }
   }
   for(let i=0;i<4;i++){
     const u=d*(i-1.5)*.25
     X(0,h-.133,u,w-.416,.31,.21,bright?flax:rail,S.ARCH)
     for(let s of D){
       R(.238*w*s,h-.358,u,.238*w*s,h-.264,u,.119,black,S.IRON)
       R(.238*w*s,h-.366,u,.238*w*s,h-.36,u,.087,0xffecce,S.LED,8,2.79)
     }
   }
 })
}
function east(g,S){
 const {X,R}=g
 chamber(g,S,lobby,4.421,marble,0xb5a58d,flax,{2:[25.7,3.1,41]})
 corridor(g,S,25.7,71.82,3.1,7.94,0,true)
 S.liftDoors(g,31.614,0,62.102,40,true)
 for(let i=0;i<=4;i++){
   const x=25.213+2.795*i
   X(x,4.281,64.942,.282,.314,5.59,cream,S.ARCH)
   for(let s of D)R(x,4.129,64.967+s*1.187,x,4.085,64.967+s*1.187,.118,linen,S.GLOW,9,2.743)
 }
 for(let [x,n] of [[26.189,33],[35.248,36]]){
    X(x,1.762,62.193,2.634,1.339,.103,flint,S.IRON)
    X(x,1.762,62.267,2.576,1.272,.067,ink,S.RAIL)
    g.panel(n,x,1.989,62.306,2.521,.586)
    for(let i=0;i<6;i++)X(x+.122*sin(i*1.327),1.288+.071*i,62.307,2.176-.4*abs(sin(i*1.327)),.016,.01,marble,S.TILE)
 }
}

// Compact in-memory paintings. These are generated scene by scene, using
// separate foreground models to produce parallax in the cases.
function artwork(k){
 if(k.shared.amnhNature)return k.shared.amnhNature
 const {T}=k,atlas=k.tex(1024,1024,()=>{})
 const c=atlas.image.getContext('2d')
 const poly=(color,...rows)=>{
   c.fillStyle=color;c.beginPath()
   for(let [x,y] of rows)c.lineTo(x,y)
   c.closePath();c.fill()
 }
 const ellipse=(x,y,w,h,col)=>{
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 const stroke=(x,y,a,b,w,col)=>{
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 const scene=n=>{
   const r=k.rng(77329+n*291)
   const river=n===3,marine=n===4,hills=n===1,woods=n===5||n===2
   c.save();c.translate((n%2)*512,floor(n/2)*256)
   c.beginPath();c.rect(0,0,512,256);c.clip()
   const sky=c.createLinearGradient(0,0,0,256)
   sky.addColorStop(0,marine?'#12687e':river?'#9f725e':hills?'#537eaa':woods?'#718e96':'#658995')
   sky.addColorStop(.57,marine?'#51a9b4':river?'#ffba75':hills?'#ffdbb1':woods?'#d9ddbc':'#ebd6b7')
   sky.addColorStop(1,marine?'#0d3348':hills?'#a37a45':river?'#815b3a':woods?'#3d532c':'#354b4a')
   c.fillStyle=sky;c.fillRect(0,0,512,256)
   if(river)ellipse(296,101,15,15,'#ffe2a3')
   if(!marine)for(let j=0;j<40;j++)ellipse(r()*512,30+r()*81,9+r()*83,1+r()*7,'rgba(255,239,216,.077)')
   for(let i=0;i<5;i++){
      const p=[[-4,266]]
      const dark=river?['#a06956','#975b41','#7a5040','#664132','#452b2a']:
        hills?['#8e7c75','#866244','#9d6e49','#bc8d61','#c5a565']:
        woods?['#89968e','#687d75','#627252','#505d42','#36392d']:
        marine?['#338492','#21616d','#254957','#325c62','#394c40']:
        ['#838787','#637277','#586862','#4d5b4f','#3c4536']
      for(let x=-4;x<=520;x+=4){
        const h=17*sin(x*.026+i*.783)+6*cos(x*.048+i)+9*sin(x*.0123+i*.798)
        const y=128+18*i+5*r()+(hills?9*round(h*.163):h)
        p.push([x,y])
        if(woods||river)ellipse(x,y,1+r()*9,r()*12,dark[i])
      }
      poly(dark[i],...p,[520,266])
   }
   if(!marine&&!hills&&!woods){
      for(let j=0;j<65;j++){
        const x=9+r()*381,y=139+r()*29,w=3+9*r(),h=4+r()*11
        c.fillStyle=r()>.5?'#8a6e57':'#d7b894';c.fillRect(x,y,w,h)
        poly('#733e2e',[x-1,y],[x+w*.5,y-5],[x+w+1,y])
        c.fillStyle='#453932';c.fillRect(x+1,y+1,1.4,2.3)
      }
      stroke(54,166,54,100,4,'#645644')
      poly('#483d34',[50,111],[54,89],[58,111])
   }
   if(!marine&&!hills){
     const water=c.createLinearGradient(0,164,0,256)
     water.addColorStop(0,river?'#db9f6a':'#7c999f');water.addColorStop(1,river?'#644033':'#374e50')
     const riverX=y=>244+75*sin(y*.083),riverW=y=>river?(y-149)*2.68:371
     for(let y=164;y<256;y++){
        const x=riverX(y),w=riverW(y)
        c.fillStyle=water;c.fillRect(x-w,y,w*2,1)
        c.fillStyle='rgba(255,241,196,.169)'
        for(let j=0;j<3;j++)c.fillRect(x+(r()*2-1)*w,y,r()*32,.82)
     }
     if(!river&&!woods)for(let [x,y,h] of [[342,182,91],[253,178,31],[114,201,75],[399,169,42]]){
       stroke(x,y,x,y-h,1.6,'#614937')
       poly('#3a2a23',[x-h*.431,y-6],[x+h*.41,y-6],[x+h*.29,y+3],[x-h*.236,y+3])
       for(let j=0;j<3;j++){
         const v=y-h*(.873-.253*j),w=h*(.117+.054*j)
         poly('#e6d3b0',[x-w,v],[x+w,v],[x+w*.92,v+h*.221],[x-w*1.19,v+h*.22])
       }
     }
   }
   if(marine){
     for(let i=0;i<26;i++){
        const x=r()*484,y=r()*204,w=7+r()*32
        const col=r()>.6?'#d1a53c':'#19425b'
        ellipse(x,y,w*.593,w*.239,col)
        poly(col,[x-w*.4,y],[x-w*.838,y+w*.316],[x-w*.818,y-w*.299])
        ellipse(x+w*.404,y,1.3,1.3,'#c3c081')
     }
   }
   if(woods||river){
     for(let j=0;j<25;j++){
        const x=j%2?427+117*r():r()*117-21,y=175+r()*123,w=r()*13+2
        const a=x+(r()-.5)*57,b=-11+r()*86
        stroke(x,y,a,b,w,woods?'#493a26':'#443027')
        for(let i=0;i<31;i++){
           const X=a+r()*114-63,Y=b+r()*146-52
           stroke(a,b,X,Y,w*.143,'#45341e')
           ellipse(X,Y,r()*28,3+7*r(),woods?['#1d3219','#364c26','#677933','#304222'][i%4]:['#3e3830','#3a2e2c','#4e382e'][i%3])
        }
     }
   }
   c.fillStyle='rgba(46,27,12,.088)'
   for(let i=0;i<1950;i++)c.fillRect(r()*512,r()*256,r()*2+.5,r()*1.7)
   c.restore()
 }
 const medallion=()=>{
   c.save();c.translate(128,896)
   ellipse(0,0,128,128,'#a9764a')
   for(let [r,t] of [[124,'#443930'],[121,'#d2a062'],[119,'#78523c'],[99,'#b78d5d'],[97,'#4c3626'],[94,'#9e754d']])ellipse(0,0,r,r,t)
   c.fillStyle='#dec58e';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px Georgia'
   const name='THEODORE ROOSEVELT NATIONAL PARK    •    NORTH DAKOTA   •   '
   for(let [i,s] of [...name].entries()){
      c.save();c.rotate(tau*i/name.length-1.537);c.fillText(s,0,-108,11);c.restore()
   }
   for(let j=0;j<4;j++){
     c.save();c.translate(j%2?-39:29,j<2?-29+j*7:21+j*3);c.scale(j===1?1.08:.82,1)
     const color='#473021'
     ellipse(-3,0,28,14,color);ellipse(8,-8,17,13,color)
     ellipse(18,.5,13,14,color);ellipse(27,6,12,10,color)
     for(let x of [-26,-19,9,16])stroke(x,1,x+3,23,4,color)
     poly('#d0ad79',[23,1],[19,-7],[21,-10],[22,-5],[26,-2])
     c.restore()
   }
   c.restore()
   for(let i=0;i<3;i++){
     c.save();c.translate(256+256*i,768)
     c.fillStyle=['#e8debe','#c5d7dc','#4a5f56'][i];c.fillRect(0,0,256,256)
     const col=i===2?'#ecdeb4':'#33433c'
     c.fillStyle=col;c.font="bold 21px Georgia";c.fillText(['Forest canopy','Marine life','River basin'][i],17,31)
     c.fillRect(16,44,223,2)
     for(let j=0;j<3;j++){
        const y=85+j*63
        ellipse(47,y,23,23,['#9b744a','#4f684d','#5391a5'][j])
        ellipse(47,y,15,15,['#d2bf81','#b3c788','#75b9c5'][j])
        poly(col,[29,y+1],[47,y-9],[62,y-7],[46,y+11])
        c.fillStyle=col;c.font='13px Georgia'
        c.fillText([['Sun','Leaves','Shade'],['Surface','Reef','Depths'],['Rain','Canopy','Current']][i][j],83,y-7)
        for(let a=0;a<4;a++)c.fillRect(83,y+2+a*4,135-24*sin(j*4+a),1.17)
     }
     c.restore()
   }
 }
 const materials={}
 function picture(g,level,n,x,y,z,w,h,yaw=0,pitch=0){
   if(!materials[level]){
      const m=materials[level]=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide,fog:false})
      m.userData={amnhOcean:level,noShadow:true,localOrigin:true}
      m.name='AMNH · illuminated panels '+level
      m.color.setRGB(.947,.95,.94)
   }
   const a=n<6?(n%2)*512:(n-6)*256,b=n<6?floor(n/2)*256:768,W=n<6?512:256
   const geo=n===6?new T.CircleGeometry(1,52):new T.PlaneGeometry(1,1)
   const uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,(a+2+uv.getX(i)*(W-4))/1024,1-(b+2+252*(1-uv.getY(i)))/1024)
   const size=n===6?.5:1
   k.add(geo,materials[level],new T.Matrix4().compose(
     new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')),new T.Vector3(w*size,h*size,1)))
 }
 k.phases(...Array.from({length:6},(_,i)=>function conservationArt(){scene(i)}),
    function floorMedallion(){medallion();atlas.needsUpdate=true;atlas.anisotropy=8;k.shared.amnhNature=picture})
 return picture
}

function memorialRoom(g,S,picture){
 const {X,R,group,lathe}=g
 chamber(g,S,memorial,5.19,marble,0x9c988c,cream,{0:[25.7,3.1,36],3:[82.879,5.21,34]})
 const area=[3.55,8.264,13.157,18.318,23.831,29.617,35.85]
 for(let x of area){
   X(x,4.966,86,.371,.457,20.369,flax,S.ARCH)
   X(x,4.739,86,.384,.059,20.273,flint,S.TILE)
   for(let s of [-1,0,1]){
     const z=86+s*6.361
     R(x,4.76,z,x,4.38,z,.035,brass,S.BRASS)
     R(x,4.455,z,x,4.331,z,.399,brass,S.BRASS,10)
     R(x,4.341,z,x,4.16,z,.337,0xffebc8,S.LED,12,1.831)
     R(x,4.176,z,x,4.137,z,.348,brass,S.BRASS,12)
   }
 }
 for(let s of D){
   const z=86+s*4.899
   X(20.1,4.703,z,36.327,.533,.946,marble,S.ARCH)
   X(20.1,4.421,z,36.463,.057,1.019,flint,S.TILE)
   X(20.1,4.352,z,36.373,.081,.846,flax,S.ARCH)
   X(20.1,.001,z,36.127,.004,1.129,0x494741,S.TILE)
   for(let a of D)X(20.1,.003,z+.521*a,35.918,.004,.036,brass,S.BRASS)
   for(let x of arches){
     X(x,.217,z,1.042,.431,1.051,0x686861,S.TILE)
     X(x,.495,z,.995,.139,.988,flax,S.ARCH)
     lathe(x,.569,z,[[.475,0],[.489,.05],[.379,.12],[.412,.166],[.382,.194],[.348,3.248],[.402,3.284],[.423,3.354],[.498,3.566]],0xd3c7ae,S.ARCH,12)
     X(x,4.193,z,1.057,.159,1.025,flax,S.ARCH)
     X(x,4.278,z,1.129,.067,1.105,grey,S.TILE)
   }
 }
 // Conservation medallion set flush into the public side of the bench.
 picture(g,S.MEMORIAL,6,20.1,.009,87.417,4.62,4.62,0,-half)
 group(20.1,0,91.282,0,()=>{
   for(let x of [-1.5,0,1.5]){
      X(x,.22,0,.137,.451,.554,0x513f2b,S.BRASS)
      X(x,.729,.235,.079,.649,.053,0x624832,S.BRASS)
   }
   for(let j=0;j<6;j++)X(0,.456,j*.096-.237,3.546,.061,.085,wood,S.WOOD)
   for(let j=0;j<5;j++)X(0,.636+j*.091,.179,3.548,.082,.051,wood,S.WOOD)
 })
 X(20.1,1.498,76.498,6.339,2.988,1.213,ink,S.WOOD)
 X(20.1,1.85,77.126,6.011,1.812,.084,0x5d6f70,S.GLASS)
 g.panel(35,20.1,2.338,77.183,3.425,.698)
 X(20.1,1.528,77.168,5.703,.013,.019,gold,S.LED)
 for(let j=0;j<4;j++){
   const x=18.001+j*1.395
   X(x,1.528,77.19,.039,.174,.026,cream,S.LED)
   g.panel(44+j,x,1.253,77.199,1.28,.303)
 }
}
function story(g,S,picture,n){
 const {X,R,group,L}=g
 const zSide=n<2?-1:1,x=[9.812,33.567,10.237,29.743][n],z=zSide===1?95.899:76.088
 const w=[11.874,7.823,11.417,10.937][n]
 group(x,0,z,n<2?0:PI,()=>{
    X(0,1.947,.791,w,3.893,1.569,black,S.WOOD)
    X(0,1.834,1.556,w-.497,2.777,.101,ink,S.IRON)
    picture(g,S.MEMORIAL,n,0,1.962,1.614,w-.819,2.434)
    for(let s of D){
      X((w*.5-.281)*s,1.931,1.663,.57,3.853,.366,0x48362f,S.WOOD)
      X((w*.5-.503)*s,1.931,1.871,.041,3.79,.062,brass,S.BRASS)
    }
    X(0,.358,1.748,w-.961,.721,.492,wood,S.WOOD)
    X(0,.773,1.806,w-1.05,.114,.488,flint,S.ARCH)
    X(0,3.655,1.696,w-.792,.897,.325,0x534439,S.WOOD)
    X(0,3.214,1.698,w-.968,.033,.201,0xffefc1,S.LED,1.623)
    X(0,3.382,1.857,w-.978,.014,.029,brass,S.BRASS)
    g.panel(44+n,0,3.694,1.877,3.01,.566)
    for(let s of D){
       R(s*(w*.5-.796),.763,1.928,s*(w*.5-.796),1.142,1.958,.036,brass,S.BRASS)
       X(s*(w*.5-1.211),1.155,1.964,.941,.368,.054,black,S.IRON,1,0,-.632)
       g.panel(44+n,s*(w*.5-1.211),1.182,1.998,.897,.335,0,-.632)
    }
    for(let i=0;i<19;i++){
       const x=(w-1.745)*(i/18-.5),y=.832+.044*sin(i*1.77)
       L(x,y,1.796,.194+.094*cos(i*.614),.058+.061*(i%5===2),.131,0x65513a,S.CASE)
    }
    if(n===1){
       // Bison bull and calf with shoulder humps, beards and horn pairs.
       for(let [u,m,d] of [[-.211,1,1],[1.603,.61,-1],[-1.473,.728,1]]){
          group(u,.922,1.861,d<0?PI:0,()=>{
            L(0,.518*m,0,.643*m,.342*m,.17*m,0x744026,S.WOOD,1.448)
            L(.327*m,.619*m,0,.346*m,.382*m,.208*m,0x422b20,S.WOOD,1.828)
            L(.613*m,.474*m,0,.21*m,.273*m,.149*m,0x38261f,S.WOOD,2.123)
            L(.719*m,.367*m,0,.14*m,.088*m,.084*m,ink,S.CASE,1.853)
            L(.588*m,.267*m,0,.087*m,.181*m,.104*m,0x2b1a17,S.WOOD)
            for(let s of D){
               R(.586*m,.576*m,s*.117*m,.558*m,.782*m,s*.194*m,.026*m,flax,S.CASE,5,1.824)
               L(.691*m,.537*m,.133*m*s,.019*m,.018*m,.022*m,ink,S.CASE)
               for(let a of [-.382,.311])
                  R(a*m,.361*m,s*.103*m,(a+s*.042)*m,.009*m,s*.088*m,.052*m,0x3f3023,S.WOOD,5,1.672)
            }
          })
       }
    }else if(n!==0){
       for(let s of D)for(let j=0;j<5;j++){
          const x=s*(w*.5-1.17-.371*j),h=1.567+.415*cos(2.329*j+s)
          R(x,.871,1.765,x-.075,h+.134,1.766,.034,0x3f281c,S.WOOD,5)
          L(x-.047,h+.174,1.754,.239,.41,.135,n===3?0x56442e:0x3e502c,S.CASE)
       }
    }else{
       for(let i=0;i<2;i++){
         const x=i?-2.115:1.884
         L(x,.966,1.773,1.011,.092,.125,0x67452d,S.WOOD)
         R(x-.739,.938,1.806,x-.946,1.152,1.828,.081,wood,S.WOOD)
       }
    }
 })
}

function hall(g,S,picture){
 const {X,R}=g
 chamber(g,S,bio,6.458,navy,0x796659,ink,{0:[CX,4.558,41,3.321],1:[82.879,5.21,42]})
 X(BX,5.897,74.314,43.257,.773,1.749,rail,S.LINER)
 X(BX,5.821,91.96,43.287,1.012,1.443,rail,S.LINER)
 // A transverse grid of dark, suspended tracks and aimed tungsten spots.
 for(let i=0;i<11;i++){
   const x=BX+(i-5)*4.084
   X(x,6.235,BZ,.207,.421,18.624,rail,S.LINER)
   for(let j=0;j<5;j++){
      const z=75.93+3.613*j
      R(x,6.058,z,x,5.858,z,.027,rail,S.IRON,4)
      X(x,5.751,z,.206,.273,.223,black,S.IRON,1,0,-.14)
      X(x,5.607,z+.022,.163,.031,.169,0xffdbb0,S.LED,2.659,0,-.14)
   }
 }
 for(let j=0;j<5;j++)X(BX,5.944,75.93+3.613*j,42.71,.088,.111,rail,S.IRON)
 for(let [i,[x,z,w,d]] of islands.entries()){
   X(x,.183,z,w-.128,.364,d-.088,black,S.IRON)
   X(x,.411,z,w,.123,d,beech,S.WOOD,1.642)
   X(x,.514,z,w-.274,.094,d-.349,soil,S.WOOD)
   X(x,3.919,z,w+.067,.118,d+.047,ink,S.IRON)
   X(x,3.838,z,w-.283,.053,d-.223,0xb7a588,S.GLOW)
   for(let s of D){
      g.pane?.(x,2.152,z+s*(d*.5-.057),w-.1,3.354,s<0?PI:0)
      g.pane?.(x+s*(w*.5-.057),2.152,z,d-.1,3.354,s*half)
      for(let a of D)R(x+(w*.5-.046)*s,.476,z+(d*.5-.046)*a,x+(w*.5-.046)*s,3.879,z+(d*.5-.046)*a,.019,grey,S.IRON,5)
      X(x,3.779,z+s*(d*.5-.098),w-.159,.087,.139,flint,S.IRON)
      X(x,3.741,z+s*(d*.5-.196),w-.189,.026,.039,0xffedc7,S.LED,1.722)
      const u=x+s*w*.404
      R(u,.434,z+s*(d*.5-.073),u,1.094,z+s*(d*.5-.073),.03,flint,S.IRON,5)
      X(u,1.109,z+s*(d*.5-.094),.785,.521,.04,0xb4a892,S.TILE,1,s===1?0:PI,-.599)
      picture(g,S.BIODIVERSITY,(i%2)+7,u,1.128,z+s*(d*.5-.062),.611,.487,s===1?0:PI,-.599)
   }
 }
 X(-17.012,2.791,73.539,15.383,4.773,.251,ink,S.RAIL)
 picture(g,S.BIODIVERSITY,5,-17.012,2.601,73.677,14.142,3.274)
 g.panel(46,-16.981,4.724,73.708,3.689,.752)
 for(let [x,y,z,id,a,w] of [[CX,5.136,73.614,41,0,5.217],[-49.998,4.49,85.744,34,half,4.121],[-40.788,4.734,81.241,38,0,4.043]]){
   X(x,y,z,w+.192,1.029,.089,coal,S.IRON,1,a)
   g.panel(id,x+sin(a)*.056,y,z+cos(a)*.056,w,.913,a)
 }
}
// The lit taxonomy wall wraps a display rail, ceramic mounts, audio-
// visual screens, a continuous low desk, and specimens at real depths.
function spectrum(g,S,picture,b,start,end){
 const {X,R}=g,n=16,w=2.454
 if(start===0){
   g.pane?.(BX,3.177,91.423,w*n,3.947,PI)
   X(BX,2.92,92.598,w*n+.261,5.27,.254,rail,S.IRON)
   X(BX,.424,91.906,w*n+.147,.847,1.141,0x332920,S.WOOD)
   X(BX,5.182,92.013,w*n+.202,.322,1.227,ink,S.IRON)
   X(BX,5.401,91.943,5.779,.823,.382,rail,S.IRON)
   g.panel(37,BX,5.403,91.738,5.626,.765,PI)
   for(let j=0;j<9;j++)X(BX,.977+j*.478,92.069,w*n,.012,.015,0x785943,S.IRON)
 }
 const r=b.r
 for(let i=start;i<end;i++){
   const x=BX+(i-7.5)*w
   X(x,2.91,92.408,w-.041,4.42,.098,0xfff5e7,S.LED,.694+.136*r())
   for(let s of D){
     X(x+s*(w*.5-.019),2.908,92.152,.029,4.457,.368,0x503d32,S.IRON)
     R(x+s*.577,.831,91.614,x+s*.577,1.119,91.394,.024,brass,S.BRASS,4)
   }
   X(x,1.043,91.314,w-.017,.684,.044,0xa98f71,S.WOOD,1,PI,-.962)
   X(x,1.083,91.279,w-.103,.613,.032,0xd2c9a3,S.CANVAS,1,PI,-.962)
   picture(g,S.BIODIVERSITY,7+i%3,x-.436,1.104,91.259,.839,.594,PI,-.962)
   picture(g,S.BIODIVERSITY,i%3===0?4:5,x+.507,1.107,91.258,.876,.453,PI,-.962)
   const monitor=i%3===1
   if(monitor){
      X(x,2.96,92.061,1.81,1.53,.157,0x312e2b,S.IRON)
      picture(g,S.BIODIVERSITY,i%2===1?4:5,x,3.154,91.978,1.649,.951,PI)
      g.panel(i%2?47:43,x,2.453,91.976,1.561,.323,PI)
   }
   for(let j=0;j<7;j++){
      if(monitor&&j>1&&j<5)continue
      const u=x+.524*cos(j*2.8+i*.941),v=1.566+j*.499+.082*r(),z=91.758+r()*.207
      const k=(i*17+j*7)%11
      if(k>7&&j>1){
         const color=[0xc99159,0x67452f,0xc07b30,0x6b8171,0x456776,0x984530][(i+j)%6]
         AmnhReefs.fish(b,u,v,z,.522+r()*.584,.192*sin(j),PI*.126*(j%2?8:1),color,k===10?'angel':'tuna')
      }else if(k===6){
         AmnhReefs.bird(b,u,v,z,.543+.292*r(),PI*(i%2))
      }else if(k===5){
         // Logarithmic shell spiral with a flared aperture.
         const a=(r()+.8)*.127,p=[]
         for(let t=0;t<=24;t++){
            const theta=t*.496,h=a*pow(.894,24-t)
            p.push([u+cos(theta)*h,v+sin(theta)*h,z-.244*h,.472*h])
         }
         b.shell(p,0xcc986f,5,.962,1,(x,c,j)=>j%5===3?0x765746:0xd6a675)
      }else if(k===4||k===7){
         for(let l=0;l<5;l++){
            const h=tau*l/5+r()*.18,r0=.175+r()*.106
            b.taper([u,v,z],[u+cos(h)*r0,v+sin(h)*r0,z-.049*r()],.065,.006,0xb74f24,4,.916)
         }
      }else{
         const s=.622+r()*.583
         const color=[0xd68721,0x3770ba,0x7a3f29,0xd4c0a1,0x9b7c27,0x7d4c1a][(i+j)%6]
         b.group(u,v,z,s,.454*sin(j),0,()=>{
            b.taper([0,-.09,0],[0,.11,-.022],.024,.013,ink,4)
            for(let d of D){
               if(k<2){
                 b.plate(color,[[0,0,0],[.067*d,.136,0],[.234*d,.177,-.056],[.207*d,.06,-.061],[.163*d,-.012,-.047],[.149*d,-.145,-.013],[.039*d,-.123,0]])
                 b.plate(0x35291c,[[.039*d,.04,-.017],[.213*d,.143,-.091],[.167*d,.046,-.071]])
                 b.plate(0xd4b991,[[.107*d,.076,-.073],[.171*d,.106,-.097],[.177*d,.08,-.083]])
               }else{
                 b.oval(.034*d,-.031,-.019,.032,.103,.028,color,4)
                 for(let a=-1;a<2;a++)b.taper([0,a*.057,0],[d*.134,a*.102,-.04],.009,.003,coal,3)
               }
               b.taper([0,.08,-.02],[.066*d,.161,-.026],.006,.002,coal,3)
            }
         })
      }
      X(u+.334,v-.074,92.042,.165,.052,.009,0xa89876,S.TILE)
   }
 }
}

function forest(g,S,picture,b,index){
 const {X,R}=g,{shell,taper,plate,r}=b
 const colors=[0x2e4d24,0x3c592a,0x446130,0x557234,0x243514,0x667d33,0x345132,0x315034]
 function leaf(x,y,z,a,m,up,c,l=1){
   const s=sin(a),d=cos(a),bend=-m*.263
   const j=[x+.46*d*m,y+up*.529+.037,z+.46*s*m]
   const end=[x+d*m,y+up+bend,z+s*m]
   for(let u of D)plate(c,[[x,y,z],[j[0]+.142*s*m*u,j[1]-.049,j[2]-.142*d*m*u],end,j],l*(1+.123*u))
 }
 function vine(x,y,z,theta){
   const path=[]
   for(let j=0;j<=9;j++){
      const t=j/9,a=x+.113*sin(theta+t*4.0321),h=y-t*(y-1.531),d=z+.111*cos(theta+t*4.743)
      path.push([a,h,d,.012+r()*.039])
      leaf(a,h,d,theta+j*2,.177+r()*.463,.058,colors[floor(r()*8)])
   }
   shell(path,0x51341f,4,.812,2)
 }
 if(index===0){
    for(let [l,t,u,d] of rainforest){
       X((l+u)*.5,.211,(t+d)*.5,u-l,.417,d-t,soil,S.LINER)
       X((l+u)*.5,5.962,(t+d)*.5,u-l,1.081,d-t,0x283425,S.LINER)
    }
    X(-40.313,.014,78.29,14.926,.028,2.516,wood,S.DECK)
    for(let [x,z,w,yaw] of [[-40.516,76.927,14.331,0],[-40.154,79.659,14.563,PI],[-40.275,81.111,16.015,0],[-47.866,78.258,2.642,half]]){
      g.group(x,0,z,yaw,()=>{
        const n=ceil(w/2.32)
        for(let j=0;j<=n;j++){
           const u=w*(j/n-.5)
           R(u,.16,0,u,1.014,0,.03,rail,S.IRON,5)
           if(j===n)continue
           const q=u+w/n*.5
           X(q,1.031,.026,w/n-.036,.455,.036,flax,S.CANVAS,1,0,-.835)
           picture(g,S.BIODIVERSITY,(j%2?7:9),q+.331,1.052,.046,.609,.428,0,-.835)
           g.panel(43,q-.317,1.052,.046,.663,.221,0,-.835)
        }
        R(-w*.5,.83,.085,w*.5,.83,.085,.026,flint,S.IRON,5)
      })
    }
    for(let [x,z,w,yaw] of [[-40.899,73.497,17.339,0],[-50.142,77.288,7.613,half]]){
      picture(g,S.BIODIVERSITY,5,x,2.957,z,w,5.517,yaw)
    }
    for(let y of [3.985,4.338,5.218]){
       R(-47.841,y,75.738,-41.076,y+.249,80.543,.089,soil,S.WOOD,6)
    }
 }
 for(let i=0;i<4;i++){
   const j=i+4*index,length=j<12
   const u=(j%12+r()*.594)/12
   const x=-48.892+u*16.543,z=length?74.417+r()*1.972:80.004+r()*.6
   const rad=(length?.153:.141)+(j%3===0?.281:.117)*r(),h=6.148
   const top=x+.811*(r()-.5)
   const c=[0x493523,0x493c2d,0x725b46,0x674935][j%4]
   shell([[x-.067,.19,z,rad*1.89],[x,.683,z,rad*1.23],[x+.117,2.211,z+.107,rad],
     [mix(x,top,.67),4.591,z-.147,rad*.773],[top,h,z+.161,rad*.647]],c,7,1,2,(_,n,i)=>n>.443?0x80694e:i===0?0x332314:c)
   for(let a=0;a<4;a++){
      const theta=tau*.25*a,dx=cos(theta),dz=sin(theta)
      const X=x+.719*dx,Z=z+.483*dz
      plate(c,[[x+dx*rad,.427,z+dz*rad],[X,.432,Z],[x+dx*rad*.723,1.883,z+dz*rad*.723],[x-dz*.176,.787,z+dx*.176]])
      const w=.998+.538*r(),y=3.639+r()
      taper([x,y-.293,z],[x+w*dx,y+.635,z+.86*dz],rad*.566,.031,c,5,.794,2)
      if(a===1||a===3)vine(x+dx*.3,5.677,z+.473*dz,theta)
   }
   const leafCount=b.eco?48:87
   for(let j=0;j<leafCount;j++){
      const a=r()*tau,m=.207+r()*(j<13?.467:.662),t=r()
      const y=t<.4?.532+1.659*r():3.619+1.841*r()
      const A=x+cos(a)*1.111*r(),B=z+sin(a)*1.041*r()
      leaf(A,y,B,a,m,r()*.529,colors[floor(r()*8)],.662+r()*.608)
   }
   for(let j=0;j<4;j++){
      const a=r()*tau,y=1.185+r(),u=x+cos(a)*.479,v=z+sin(a)*.38
      taper([x,.349,z],[u,y,v],.028,.007,0x476234,3)
      for(let i=0;i<9;i++)leaf(u,y,v,a+.943*i,.226+.316*r(),.234*r(),colors[(i+j)%8],1.012+r()*.711)
   }
   if(j%4===0)AmnhReefs.bird(b,x+.561,2.73,z+.301,.716,.201*j)
 }
}

// Mounted mammal groups have their own topology and markings. The tiger
// coat follows each section of the flank and wraps around the tail.
function tiger(b,x,z,angle){
 const {group,shell,taper,plate,oval,r}=b
 const coat=0xc47a3b,char=0x211e1b,white=0xf3e3bf
 group(x,.562,z,1.269,0,angle,()=>{
   const body=[[-.964,.773,0,.112,.097],[-.829,.791,0,.257,.184],[-.616,.813,.012,.278,.201],[-.441,.765,.019,.227,.197],
     [-.171,.731,.021,.235,.213],[.068,.73,.018,.284,.263],[.297,.791,.01,.29,.211],[.469,.828,0,.249,.217],[.595,.824,0,.162,.129]]
   shell(body,coat,14,1.04,2,(x,c)=>c<-.49?white:c<-.191?0xe2a963:coat)
   const surface=(j,t,a,s)=>{
     const u=body[j],v=body[j+1],x=i=>mix(u[i],v[i],t)
     const slope=atan2(v[1]-u[1],v[0]-u[0])*.562
     return [x(0)-sin(slope)*cos(a)*x(3),x(1)+cos(a)*x(3)*1.023,x(2)+s*sin(a)*x(4)*1.021]
   }
   const face=[ [.404,.895,0,.146,.163],[.537,.914,0,.196,.187],[.667,.885,0,.208,.188],[.736,.853,0,.181,.153],
     [.822,.827,0,.14,.125],[.894,.822,0,.083,.087]]
   shell(face,coat,13,.953,2,(x,c)=>c<-.245?white:coat)
   for(let s of D){
     for(let j=0;j<body.length-1;j++)for(let l=0;l<(j===2?2:3);l++){
        const a=.071+r()*.627,d=.738+r()*1.029,u=(l+.481)/3
        let p=u
        for(let i=0;i<6;i++){
           const t=i/6,n=a+d*t,m=n+d/6,w=.106*(1-t)+.04
           const h=u+.14*sin(3.18*t+j)
           plate(char,[surface(j,p-w,n,s),surface(j,p+w,n,s),surface(j,h+w*.7,m,s),surface(j,h-w*.7,m,s)])
           p=h
        }
     }
     const v=.108*s
     shell([[-.687,.812,.104*s,.159],[-.672,.625,.133*s,.157],[-.552,.393,.139*s,.103],
       [-.713+v,.231,.149*s,.063],[-.682+v,.066,.157*s,.046]],coat,8,.98,2,(x,c,i)=>i===4||c<-.581?white:coat)
     shell([[.237,.874,.144*s,.092],[.257,.638,.208*s,.127],[.3,.403,.226*s,.096],[.332+v,.201,.227*s,.061],[.363+v,.061,.234*s,.054]],coat,8,1,2,(x,c,i)=>i===4?white:coat)
     for(let [u,w] of [[-.62+v,.157],[.419+v,.234]]){
        oval(u,.059,w*s,.107,.056,.072,white,7)
        for(let a=-1;a<=1;a++)oval(u+.073,.045,(w+.039*a)*s,.043,.033,.024,0xcfae7d,5)
     }
     for(let j=0;j<5;j++){
        const h=.719-j*.079,x=.224+j*.022
        plate(char,[[x-.061,h,.304*s],[x+.026,h-.046,.34*s],[x+.091,h-.025,.314*s],[x+.024,h-.022,.341*s]])
     }
     oval(.533,1.051,s*.139,.058,.088,.064,char,8)
     oval(.566,1.064,s*.149,.041,.049,.049,white,7)
     oval(.754,.897,s*.134,.052,.046,.031,char,8)
     oval(.778,.902,s*.15,.022,.021,.016,0xc1a468,7)
     oval(.79,.904,s*.159,.012,.016,.009,char,6)
     oval(.799,.909,s*.163,.006,.006,.006,white,4)
     oval(.832,.783,.063*s,.076,.056,.067,white,8)
     for(let j=0;j<3;j++){
        const a=.552+j*.058
        plate(char,[[a,1.066,.075*s],[a+.039,1.036,.129*s],[a-.023,.905,.193*s],[a-.026,1.021,.145*s]])
        plate(char,[[a-.019,.844,.185*s],[a+.038,.777,.169*s],[a+.103,.811,.171*s],[a+.024,.836,.184*s]])
     }
     for(let j=0;j<6;j++)taper([.846,.785-j*.004,.117*s],[.887+r()*.095,.759+r()*.064,.173*s+r()*.055*s],.0023,.0006,white,3)
   }
   oval(.894,.827,0,.037,.042,.069,char,7)
   oval(.819,.739,0,.071,.021,.088,char,7)
   oval(.81,.709,0,.082,.032,.103,white,8)
   const tail=[]
   for(let i=0;i<=21;i++){
      const t=i/21
      tail.push([-.86-.289*sin(t*3.22)-.461*t,.897-.67*sin(t*2.091),.258*sin(t*3.144),.054-.025*t])
   }
   shell(tail,coat,7,1,2,(x,c,j)=>j%3===1||j>=20?char:coat)
 })
}
function panda(b,x,z){
 const {shell,oval,group}=b
 const white=0xe4dcc5,fur=0x252425
 group(x,.562,z,1.397,0,-.803,()=>{
    shell([[-.35,.413,0,.18],[-.169,.445,0,.407,.316],[.081,.448,0,.42,.31],[.204,.484,0,.348,.287],[.307,.46,0,.213,.237]],white,11,1,2,(x,c,i)=>i===3?fur:white)
    oval(.033,.736,0,.323,.227,.342,fur,11,1,2)
    oval(.169,.953,0,.285,.264,.302,white,11,1,2)
    for(let s of D){
       shell([[-.113,.273,.192*s,.188],[.165,.141,.331*s,.113],[.389,.094,.287*s,.091]],fur,8,1,2)
       shell([[.092,.767,.216*s,.127],[.233,.597,.298*s,.113],[.34,.342,.243*s,.087]],fur,8,1,2)
       oval(.377,.355,.231*s,.106,.08,.081,fur,7)
       oval(.128,1.143,.211*s,.091,.103,.081,fur,8)
       oval(.383,.964,.146*s,.071,.117,.069,fur,7)
       oval(.422,.98,.131*s,.022,.023,.025,0x080805,6)
       oval(.439,.988,.131*s,.007,.007,.009,white,5)
    }
    oval(.426,.893,0,.108,.084,.112,white,9)
    oval(.517,.918,0,.033,.027,.051,fur,7)
 })
}
function elephant(b,x,z){
 const {shell,oval,group,plate,taper}=b
 const hide=0x927b65,shadow=0x5d4b3f,ivory=0xe4c999
 group(x,.556,z,.966,0,.054,()=>{
   shell([[-1.671,1.532,0,.247],[-1.44,1.506,0,.718,.534],[-.91,1.571,0,.924,.687],[-.34,1.637,0,.907,.722],
     [.416,1.681,0,.957,.672],[.926,1.758,0,.734,.494],[1.24,1.773,0,.342]],hide,13,.944,2)
   oval(1.299,1.896,0,.608,.704,.57,hide,13,1.011,2)
   for(let s of D){
      const u=s*.472
      for(let x of [-1.031,.633]){
         shell([[x,1.542,u,.368],[x+.031,1.13,u,.297],[x-.109,.622,u,.193],[x+.029*s,.143,u,.22],[x+.044*s,.014,u,.235]],hide,9,.951,2)
         for(let i=-1;i<2;i++)oval(x+.15,.068,u+.119*i,.107,.057,.074,0xb09b82,6)
      }
      const ear=[[1.568,2.234,.429*s],[1.254,2.644,.671*s],[.823,2.741,.756*s],[.51,2.313,.861*s],[.702,1.713,.873*s],[1.116,1.217,.656*s],[1.306,1.67,.467*s]]
      for(let i=1;i<ear.length;i++)plate(hide,[ear[i-1],ear[i],[1.123,2.153,.923*s]],.818+.08*i,2)
      oval(1.679,1.877,.415*s,.047,.038,.041,0x15120e,6)
      shell([[1.661,1.36,.313*s,.094],[1.994,1.164,.361*s,.081],[2.359,1.179,.403*s,.051],[2.673,1.371,.493*s,.012]],ivory,7)
   }
   shell([[1.557,1.921,0,.339],[1.75,1.683,0,.293],[1.816,1.226,.016,.193],[2.048,.721,.063,.123],
     [2.318,.348,.122,.087],[2.589,.328,.194,.08],[2.729,.515,.247,.057]],hide,10,.976,2)
   taper([-1.586,1.877,0],[-1.798,.447,.156],.057,.021,shadow,6)
   oval(-1.809,.414,.153,.054,.127,.049,shadow,6)
 })
}
function exhibits(b,i){
 const [x,z]=islands[i]
 if(i===0){
   tiger(b,x+1.374,z-.113,.144)
   panda(b,x-1.806,z-.238)
 }else if(i===1)elephant(b,x-.421,z)
 else{
    AmnhReefs.polarBear(b,x+1.324,1.564,z-.162,3.031,.115)
    AmnhReefs.seal(b,x-1.738,.912,z+.023,2.292,'lion',-.206)
 }
 if(i!==1)for(let j=0;j<4;j++){
    const u=x+(j-1.5)*1.431,y=3.211-.316*cos(j*2.1)
    AmnhReefs.bird(b,u,y,z,.765+.238*sin(j),j%2?PI-.221:.057)
    b.taper([u,y,z],[u,3.942,z],.002,.002,flint,3)
 }
}

function specimen(k,S,j){
 const {T}=k
 let m=k.shared.amnhTerrestrial
 if(!m){
    m=k.shared.amnhTerrestrial=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})
    m.userData={noShadow:true,localOrigin:true,amnhOcean:S.BIODIVERSITY}
    m.name='AMNH · biodiversity specimens'
    const local=k.frame().clone().invert()
    m.customProgramCacheKey=()=>'AMNH specimens 3'
    m.onBeforeCompile=s=>{
       const u='uniform mat4 amnhFirst; varying vec3 spN,spP; varying vec2 spUV;\n'
       s.uniforms.amnhFirst={value:local}
       s.vertexShader=u+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          spP=(amnhFirst*modelMatrix*vec4(position,1.)).xyz;
          spN=normalize(mat3(amnhFirst*modelMatrix)*normal);
          spUV=uv;`)
       s.fragmentShader=u+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 N=normalize(spN)*(gl_FrontFacing?1.:-1.);
          vec3 V=normalize((amnhFirst*vec4(cameraPosition,1.)).xyz-spP);
          vec3 L=normalize(vec3(.39,1.,-.287));
          float nv=clamp(dot(N,V),0.,1.);
          float shear=dot(N,L);
          float wool=smoothstep(1.414,1.67,spUV.x);
          float rim=pow(1.-nv,3.);
          float shine=pow(max(0.,dot(N,normalize(V+L))),31.);
          vec3 seed=fract(floor(spP*vec3(384.,197.,351.))*.13257);
          seed+=dot(seed,seed.yzx+33.33);
          float fuzz=fract((seed.x+seed.y)*seed.z)-.5;
          float detail=1.-smoothstep(.003,.067,length(fwidth(spP)));
          vec3 key=vec3(1.28,.963,.62)*(.11+.882*max(0.,shear));
          vec3 light=vec3(.174,.19,.206)+key+vec3(.116,.189,.232)*max(0.,-shear);
          float caseFoot=smoothstep(.541,.783,spP.y);
          float forest=(1.-smoothstep(-32.43,-31.44,spP.x))*(1.-smoothstep(81.094,81.861,spP.z));
          float crown=.5+.5*sin(6.693*spP.x+2.125*sin(5.913*spP.z)+.62*sin(1.831*spP.y));
          float dotGlow=smoothstep(.617,.913,crown-.114*cos(spP.y*4.58+spP.x*5.046));
          float dark=mix(.61,1.,caseFoot)*mix(1.,.381+dotGlow*.83,forest);
          vec3 wash=mix(vec3(1.),vec3(.749,1.,.838),forest);
          light*=dark*wash;
          bool tig=spP.x> -43.781&&spP.x< -40.32&&abs(spP.z-85.638)<.538&&spP.y<2.174;
          if(tig){
            vec3 lamp=normalize(vec3(-41.07,3.582,84.815)-spP);
            float key=max(.0,dot(lamp,N));
            float dorsal=smoothstep(.827,1.671,spP.y);
            float coat=sin(spP.y*782.+2.34*sin(spP.x*135.)+.28*sin(spP.z*158.)+fuzz*2.345);
            diffuseColor.rgb*=.914+.104*coat*wool*detail+.11*fuzz*detail;
            light*=vec3(.811,.684,.499)*(.781+.219*dorsal);
            light+=vec3(1.184,.934,.617)*key*(.833-.312*wool);
            light+=vec3(.113,.137,.163)*(1.-dorsal);
            rim*=.41;
          }
          float patina=(.997+.277*fuzz*detail*wool);
          diffuseColor.rgb=diffuseColor.rgb*light*patina+rim*(.021+.062*wool)+(.048-.031*wool)*shine;
       `)
    }
 }
 return AmnhReefs.sculpt(k,m,j*491+93)
}
function build(k,map,S){
 const picture=artwork(k)
 k.group(0,S.M,0,0,()=>{
    const bio=S.room(k,S.BIODIVERSITY,map),mem=S.room(k,S.MEMORIAL,map),lobby=S.room(k,S.LOBBY,map)
    const jobs=[function halls(){
       corridor(S.room(k,S.WEST,map),S,CX,67.6835,4.558,11.463)
       corridor(S.room(k,S.SOUTH,map),S,-2.5045,82.879,5.21,8.631,half)
    },function eastLobby(){east(lobby,S)},function memorialPortico(){memorialRoom(mem,S,picture)}]
    for(let i=0;i<4;i++)jobs.push(function conservationCases(){story(mem,S,picture,i)})
    jobs.push(function biodiversityHall(){hall(bio,S,picture)})
    if(window.AmnhReefs){
      for(let i=0;i<16;i+=4)jobs.push(function spectrumCases(){
         const b=specimen(k,S,70+i)
         spectrum(bio,S,picture,b,i,i+4);b.finish()
      })
      for(let i=0;i<6;i++)jobs.push(function rainforestWalk(){
         const b=specimen(k,S,6+i)
         forest(bio,S,picture,b,i);b.finish()
      })
      for(let i=0;i<3;i++)jobs.push(function endangeredSpecies(){
         const b=specimen(k,S,40+i)
         exhibits(b,i);b.finish()
      })
    }
    k.phases(...jobs)
 })
}
window.AmnhFirst={build,block,routes}
})()
