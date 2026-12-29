'use strict'
// Apollo neighbors on 125th. West to east: the game store, Ballers,
// Portabella and the copper-clad Jimmy Jazz at 239. See research/apollo.md.
;(()=>{
const site=window.Landmarks?.apollo,tools=(...a)=>window.ApolloHouse.tools(...a)
if(!site)return
const {PI,sin,cos,abs,max,min,floor,sqrt,hypot}=Math,D=[-1,1],tau=2*PI,r90=PI*.5
const ink=0x171a1e,black=0x0e1015,pewter=0x4d5053,steel=0x9ca3a5,grey=0x827c76,
 sandstone=0xc4b592,linen=0xede4d6,white=0xfffaf6,copper=0xb16a4e,deep=0x72412e,
 red=0xd4202d,ruby=0x9e1b25,blue=0x315eb4,green=0x3d8e51,gold=0xf2b24f,oak=0xb48663
const bodies=[red,blue,green,0x9c424e,0x703f6a,0x3d92ab,0xe1944e,0x5e5f74,0x62736a]
const sat=n=>max(0,min(1,n))

// GameStop is in NYC's shop survey. Supply the room in the original
// door's own coordinate system, keeping city glazing and the threshold.
function games(p){
 const D=p.depth,A=p.w*.5
 const zones=[[0,-D+1.674,4.388,.756],[-1.268,-4.301,.536,2.789],
               [1.347,-3.817,.85,2.316],[A-.537,-6.404,1.061,1.33],
               [-A+.482,-6.122,.838,1.814]]
 p.walls=zones.map(([x,z,w,d])=>[x-w*.5,z-d*.5,x+w*.5,z+d*.5])
 p.walls.push([-A,-D,-A+.459,-.111],[A-.466,-D,A,-.14],[-A,-D,A,-D+.517])
 p.staff=[{x:-.886,z:-D+.951,ry:.166},{x:A-1.122,z:-1.918,ry:1.448,role:'browse'}]
 p.fitOut=(k,p,near,kit)=>gameRoom(k,p,zones,near,kit)
}
function gameRoom(k,p,zones,near,kit){
 const {box:B,face:F,flat:R,pool:shade,text:T,pot:V,pane,register}=kit
 const H=p.h,A=p.w*.5,L=p.depth
 const section=['PRE-OWNED','NEW GAMES','ACCESSORIES','TRADE IN','COLLECTIBLES','HANDHELD']
 const {add,end}=labels(k)
 const commit=()=>k.group(p.x,p.y,p.z,p.ry,end)
 if(!near){
   for(let j=0;j<5;j++){
     const z=-L*(j+.5)/5
     const light=i=>i===0?1.42:i===5?.837:1.017
     R(0,0,z,p.w,L*.2,0x817f81,3,[light(j),light(j),light(j+1),light(j+1)])
     R(0,H,z,p.w,L*.2,0xdddcd9,6,.839)
     for(let s of D){
       const a=-s*r90
       F(s*A,H*.5,z,L*.2,H,pewter,5,[.427,.427,.974,.974],a)
       F(s*(A-.176),2.778,z,L*.2,.423,red,0,1.443,a)
       B(s*(A-.18),2.526,z,.311,.073,L*.2,ink)
       B(s*(A-.203),2.994,z,.364,.071,L*.2,black)
       R(s*1.58,H-.03,z,.432,1.074,white,0,4.78)
     }
   }
   R(0,.008,-.659,1.54,1.124,white,54)
   F(0,H*.5,-L,p.w,H,pewter,5)
   for(let z of [-.892,-3.838,-6.81,-8.493])R(0,H-.04,z,.316,1.132,white,0,3.81)
   B(0,2.446,-L+.124,p.w,.743,.246,black)
   T('GAME',-.692,2.494,-L+.26,1.377,.367,white)
   T('STOP',.672,2.494,-L+.26,1.39,.367,red)
   B(0,2.104,-L+.199,p.w,.046,.216,red,0,2.74)
   F(0,1.042,-L+.065,p.w-.043,1.951,pewter,7,.741)
   for(let t of D)add(t<0?'free':'member',t*1.547,1.663,-L+.107,2.66,.48,0,1.319)
   B(0,2.625,-.113,.614,.26,.132,0x185a28)
   T('EXIT',0,2.625,-.187,.464,.149,white,PI)
   for(let s of D){
     const a=-s*r90
     for(let j=0;j<5;j++){
       const z=-.921-j*1.9,col=bodies[(j+(s+1)*4)%9]
       const x=s*(A-.177)
       B(x,1.169,z,.342,2.28,1.886,ink)
       F(x-s*.182,1.257,z,1.869,1.884,black,0,.904,a)
       for(let h=0;h<6;h++){
         const y=.421+h*.333
         B(x-s*.036,y-.161,z,.453,.031,1.881,h<3?pewter:ink)
         for(let u=0;u<9;u++){
           if((u*33+j*5+h*23)%19===7)continue
           const n=(u*7+j*43+h*17+s+1)%16
           add(n,x-s*.246,y,z+(u-4)*.207,.192,.301,a,1.107)
         }
       }
       for(let y of [.232,.977,1.592,2.339])B(x-s*.033,y,z,.412,.043,1.884,grey)
       B(x-s*.038,2.399,z,.419,.133,1.876,col)
       T(section[(s>0?j:j+2)%6],x-s*.089,2.746,z,1.664,.184,white,a)
       B(x,.126,z,.489,.234,1.882,black)
     }
   }
   // Checkout with two glass accessory bays and a card reader.
   const [x,z,w,d]=zones[0]
   B(x,.081,z,w,.162,d,black)
   B(x,.568,z-.153,w,.896,d-.305,pewter)
   B(x,1.045,z,w+.067,.096,d+.083,black)
   B(x,.924,z+.369,w,.106,.03,red)
   T('TRADE IN',0,.481,z+.399,1.201,.191,white)
   for(let s of D){
     B(s*.798,.563,z+.163,.103,.866,.429,ink)
     B(s*2.143,.566,z+.143,.098,.885,.473,ink)
     B(s*1.473,.573,z+.22,1.257,.039,.316,steel,25)
     F(s*1.474,.563,z+.389,1.294,.793,white,0,1,0,pane)
     register(s*1.15,1.094,z-.051,1)
   }
   B(0,.486,z+.32,1.577,.698,.139,red)
   shade(0,z,w+.547,1.45)
   for(let [x,z,w,d] of zones.slice(1,3)){
     B(x,.056,z,w+.063,.11,d+.161,black)
     B(x,.727,z,w,1.291,d,pewter)
     B(x,1.386,z,w+.089,.066,d+.061,steel,25)
     B(x,1.524,z,.081,.313,d,blue)
     for(let s of D){
       F(x+s*(w*.5+.01),.738,z,d-.053,1.211,ink,0,.972,s*r90)
       add(x<0?5:7,x,.733,z+s*(d*.5+.011),w-.025,.916,s<0?PI:0,1.237)
       T(x<0?'PRE-OWNED':'NEW',x+s*.059,1.536,z,d*.777,.218,white,s*r90)
     }
     shade(x,z,w+.534,d+.632)
   }
   // Demo monitors and tethered controller pedestals on the two walls.
   for(let [x,z,w,d] of zones.slice(3)){
     let s=Math.sign(x),a=-s*r90
     B(x,.511,z,w,1.005,d,ink)
     B(x,1.027,z,w+.028,.076,d+.053,s<0?blue:red)
     B(x+s*.02,1.706,z,.139,.918,1.318,black)
     add(s<0?'screen0':'screen1',x-s*.077,1.709,z,1.235,.831,a,2.014)
     B(x+s*.137,1.427,z,.129,1.212,.235,black)
   }
   commit()
   return
 }
 // Device curves and printed fantasy cases stream only near the entrance.
 for(let [x,z,w,d] of zones.slice(3)){
   let s=Math.sign(x)
   for(let t of D){
     const a=x-s*.259,b=z+t*.251
     B(a,1.122,b,.118,.074,.212,steel)
     B(a-s*.058,1.128,b-.075,.133,.065,.071,ink)
     B(a-s*.058,1.128,b+.075,.133,.065,.071,ink)
     for(let i of D)V(a-.012*s,1.158,b+i*.066,.025,.024,black,7,.02)
     for(let i=-1;i<=1;i++)V(a+s*.041,1.16,b+.089+i*.014,.006,.008,bodies[i+1],5)
   }
   B(x-s*.159,1.084,z,.338,.041,.028,black)
 }
 const [u,v]=zones[0]
 for(let s of D){
   for(let j=0;j<4;j++){
     for(let y of [.351,.734])B(s*(1.021+j*.303),y,v+.259,.227,.287,.111,bodies[(j*2+(y>.51?1:0))%9])
   }
   B(s*.563,1.134,v+.224,.219,.061,.212,pewter)
   F(s*.563,1.154,v+.338,.164,.053,0x4caea7,0,1.69)
 }
 for(let [x,z,w,d] of zones.slice(1,3)){
   for(let t of D)for(let j=0;j<3;j++){
      const y=.424+j*.337,X=x+t*(w*.5+.031),a=t*r90
      B(X,y-.156,z,.056,.021,d-.031,steel)
      let n=floor((d-.132)/.185)
      for(let i=0;i<n;i++){
        const Z=z+.184*(i-(n-1)*.5)
        if((i*7+j*9)%16===7)continue
        let c=(i*3+5*j+(i>>1)+(x>0?2:4)+(t<0?1:0))%9
        F(X+t*.026,y,Z,.173,.258,bodies[c],0,1.186,a)
        add((c+j*3+i*7)%16,X+t*.032,y,Z,.159,.223,a,1.143)
      }
   }
 }
 commit()
}

// 239 W 125th. This frame starts at the center of the sidewalk entry.
// +Z faces 125th, the service rooms are at the far north end of the lot.
const X0=28.636,Z0=30.081,street=.043,upper=4.873,A=7.916,depth=30.217
const stair={u:-2.711,v:-5.741,left:-7.181,right:-1.413,start:-14.286,w:1.321}
const step=1.61,eps=.184
const edge=j=>stair.start-stair.w*j
const fixtures=[
 // x, z, width, depth, display, level (0 downstairs, 1 upstairs)
 [-4.772,-1.223,4.269,1.417,'window',0],[4.772,-1.223,4.269,1.417,'window',0],
 [-3.273,-5.717,1.425,2.255,'table',0],[3.753,-5.819,1.571,2.447,'table',0],
 [-5.852,-10.981,2.921,5.964,'service',0],[5.984,-7.713,2.342,6.716,'exit',0],
 [-2.661,-10.301,.741,2.769,'rack',0],[2.363,-10.063,.743,3.732,'rack',0],
 [4.653,-13.764,2.819,.877,'shoes',0],[4.469,-17.677,2.894,1.126,'shoes',0],
 [-4.362,-21.963,1.05,3.361,'rack',0],[.112,-21.746,1.189,3.36,'table',0],
 [4.963,-21.635,.823,3.571,'rack',0],[.974,-25.064,5.483,.942,'cash',0],
 [-3.753,-4.129,3.115,.771,'shoes',1],[3.832,-4.229,3.145,.769,'shoes',1],
 [-2.559,-8.965,1.432,2.965,'table',1],[2.795,-9.139,.862,3.357,'rack',1],
 [5.984,-7.713,2.342,6.716,'exit',1],[-5.821,-10.967,2.839,6.389,'service',1],
 [4.662,-14.678,2.733,1.172,'table',1],[4.661,-18.767,2.799,.878,'shoes',1],
 [-3.668,-22.377,1.299,2.937,'table',1],[.141,-23.737,.834,4.53,'rack',1],
 [4.175,-23.213,.837,3.145,'rack',1]
]
const within=(x,z)=>abs(x)<A+.059&&z>=-depth-.065&&z<=.379
const landing=(x,z)=>x>=stair.left&&x<=stair.right&&z>=edge(3)&&z<=edge(0)
const center=j=>edge(j+.5)
const baseFloor=(x,z)=>{
 const m=(stair.u-x)/(stair.u-stair.v),f=sat(m)
 return street+step*(z>=edge(1)?f:z>=edge(2)?2-f:2+f)
}
function floorAt(x,z,y){
 if(!within(x,z))return null
 return landing(x,z)?baseFloor(x,z):y>upper*.5?upper:street
}
function stop(x,z,h){
 const {left,right,u,v}=stair
 if(x<left+eps||z>edge(0)-eps||z<edge(3)+eps&&x>v-eps)return true
 if(z>edge(1)-eps&&z<edge(1)+eps&&x>v-eps)return true
 if(z>edge(2)-eps&&z<edge(2)+eps&&x<u+eps)return true
 if(x>right-eps&&z<edge(1)+eps)return true
 return false
}
function closed(x,z,y){
 if(!within(x,z))return false
 const top=y>upper*.5
 if(z>.004&&!top)return false
 if(landing(x,z))return stop(x,z,y)
 if(abs(x)>7.121||z<-27.134||top&&z>-.679)return true
 if(!top&&z> -3.067&&abs(x)>1.164)return true
 if(z<edge(0)+.174&&z>edge(3)-.181&&x<stair.right+.172){
   if(z<edge(3)&&top&&x<stair.v-eps&&x>stair.left+eps)return false
   if(x>stair.right&&!top&&z<edge(0)-eps&&z>edge(1)+eps)return false
   return true
 }
 for(const [a,b,w,d,kind,i] of fixtures)if(i===+top&&abs(x-a)<w*.5+eps+(kind==='service'||kind==='exit'?.194:0)&&abs(z-b)<d*.5+eps)return true
 return false
}
const lists=new WeakMap()
function show(group,eye,o){
 let rooms=lists.get(group)
 if(!rooms){
   rooms=[[],[],[]]
   for(let m of group.children){
      let index=m.material?.userData?.on125
      if(index)rooms[index-1].push(m)
   }
   lists.set(group,rooms)
 }
 let [u,v]=o.toLocal(eye.x,eye.z)
 const x=u-X0,z=v-Z0,h=eye.y-o.Y,inside=abs(x)<8.142&&z<.376&&z> -30.5&&h<10.11
 const streetView=abs(x)<26.312&&z>-.398&&z<49.136&&h<14.304
 const besideStair=x<2.923&&z< -8.214&&z> -23.446
 const visible=[streetView||inside&&(h<5.642||besideStair),inside&&(h>4.372||besideStair),inside||streetView&&z<28.71]
 for(let j=0;j<3;j++)for(let m of rooms[j])m.visible=visible[j]
}
function prepare(o){
 const {walk,block,prepareView}=window.ApolloHouse
 if(!o.ignoreBins?.includes('1058656'))o.ignoreBins=[...o.ignoreBins,'1058656']
 o.walk=(x,z,h=1.655)=>x>20.58?floorAt(x-X0,z-Z0,h-1.655):walk(x,z,h)
 o.block=(x,z,h=1.655)=>x>20.58?closed(x-X0,z-Z0,h-1.655):block(x,z,h)
 o.prepareView=(...args)=>{prepareView(...args);show(...args)}
}

// One 1024x512 atlas. Covers are original local graphics. Large wall
// banks use the same artwork as the jewel cases beside the front door.
function artwork(k){
 const mats=k.shared.apolloRetail||={}
 if(mats.atlas)return mats
 const T=k.T
 const cells=mats.cells={}
 const atlas=mats.atlas=k.tex(1024,512,c=>{
   function draw(key,x,y,w,h,fn){
     cells[key]=[(x+1.75)/1024,1-(y+h-1.75)/512,(w-3.5)/1024,(h-3.5)/512]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn();c.restore()
   }
   const fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
   const circle=(x,y,r,t)=>{c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   function font(s,x,y,w,size,col,f='Arial',weight=800){
     c.textAlign='center';c.fillStyle=col;c.font=weight+' '+size+'px '+f;c.fillText(s,x,y,w)
   }
   const titles=['LAP 8','VORTEX','FLIGHT','NIGHT SKY','SOCCER','ASCENT','DIVE','RALLY','PIXEL',
    'ENCORE','CASTLE','LAUNCH','UPTOWN','SIGNAL','ROVERS','FROST']
   const rnd=k.rng(251704)
   for(let j=0;j<16;j++)draw(j,j%8*96,floor(j/8)*112,96,112,()=>{
     const a=['#f1603c','#1bcde3','#faab43','#d13240','#68d563','#f6832e','#53acd5','#e6453c'][j%8]
     const b=['#501839','#112556','#acc1bb','#262342'][j%4]
     const grad=c.createLinearGradient(44,0,68,111)
     grad.addColorStop(.0,b);grad.addColorStop(.53,a);grad.addColorStop(1,'#131729')
     fill(0,0,96,112,'#080914');fill(3,4,90,105,grad)
     const day=j%4
     if(day===1){
       for(let i=0;i<10;i++)circle(41+i,47+i,34-i*3,i%2?'#0819358a':'#f9e4d979')
     }else{
       circle(29+j*2,40,12+j%6,'#fff6cc')
       for(let d=0;d<3;d++){
         const g=c.createLinearGradient(0,60,0,94)
         g.addColorStop(0,['#624e6d','#273451','#182037'][d]);g.addColorStop(1,'#141622')
         c.beginPath();c.moveTo(3,104)
         for(let i=0;i<=12;i++){
           const h=34+29*rnd()+d*13,x=i*7.5+3
           if(day===0){c.lineTo(x,h);c.lineTo(x+7.5,h)}
           else c.lineTo(x,h)
         }
         c.lineTo(93,108);c.closePath();c.fillStyle=g;c.fill()
       }
       for(let i=0;i<24;i++)fill(5+81*rnd(),62+25*rnd(),1.2+rnd()*2,1.7,'#ffdb8394')
     }
     fill(4,4,88,11,['#184fbb','#148348','#d12031'][j%3])
     font('DIGITAL   +   DISC',50,12,63,8,'#ffffff')
     font(titles[j],47,34,79,18,'#20202a')
     font(titles[j],47,33,79,18,'#fff4e9')
     fill(8,92,9,11,'#fff');fill(21,96,45,4,'#ffffff6a');fill(71,96,17,3,'#ffffff82')
     fill(3,16,2,91,'#ffffff54')
   })
   for(let j=0;j<2;j++)draw('screen'+j,768,j*112,256,112,()=>{
     const grad=c.createLinearGradient(0,0,0,112)
     grad.addColorStop(0,j?'#2b222c':'#122048')
     grad.addColorStop(.64,j?'#ffa740':'#49bdfa')
     grad.addColorStop(1,'#391e46');fill(0,0,256,112,grad)
     circle(155,38,24,'#fff4e9')
     for(let i=0;i<29;i++){
       const h=rnd()*28
       fill(i*9,69-h,10,38+h,'#26253d');fill(i*9+3,74-h,3,7,'#fcba66')
     }
     font(j?'ASCENT':'RALLY',128,51,189,42,'#18293f');font(j?'ASCENT':'RALLY',128,49,189,42,'#fffcea')
     font('PRESS  START',128,76,99,13,'#fae2c9')
     fill(46,82,168,2,'#f1decb')
   })
   const labels=[
    ['game','GameStop','#191819','#fffaf5'],['ball','BALLERS','#202124','#efebdc'],
    ['suit','PORTABELLA','#181821','#f7f5ed'],['sale','SALE  50%','#9f231f','#fff'],
    ['denim','DENIM  /  APPAREL','#2d3540','#d2d5d3'],['street','STREETWEAR','#29221f','#fff'],
    ['shoe','FOOTWEAR','#1c2424','#f2d8ac'],['jazz','JIMMY JAZZ','#151719','#fff'],
    ['cash','CHECKOUT','#1a1a1b','#f1dfc1'],['new','NEW ARRIVALS','#27262a','#f1eee5'],
    ['up','UPSTAIRS','#1f2021','#fff'],['down','125  STREET','#2b3036','#fff'],
    ['free','BUY  SELL  TRADE','#b32125','#fff3e5'],['member','MEMBERS','#1a1a1b','#ffe3a5'],
    ['tailor','MENSWEAR','#181821','#fff5de'],['exit','EXIT','#873427','#fff']
   ]
   labels.forEach(([key,msg,bg,fg],i)=>draw(key,i%2*512,224+36*floor(i/2),512,36,()=>{
     fill(0,0,512,36,bg)
     c.save();c.translate(256,0)
     c.scale(key==='suit'?2.06:key==='game'?2.47:key==='free'?1.243:1.543,1)
     if(key==='game'){
       font('Game',-36,29,87,32,fg);font('Stop',47,29,74,32,'#ef1d2d')
     }else font(msg,0,29,252,31,fg,key==='suit'?'Georgia':'Arial',key==='suit'?600:800)
     c.restore()
   }))
 })
 atlas.colorSpace=T.SRGBColorSpace
 mats.art=new T.MeshBasicMaterial({map:atlas,vertexColors:true,side:T.DoubleSide})
 mats.art.name='125th · painted lettering and cases'
 mats.art.userData.noShadow=true
 return mats
}
function labels(k){
 const {art,cells}=artwork(k),T=k.T
 const pos=[],uv=[],faces=[],tint=[]
 function add(key,x,y,z,w,h,angle=0,gain=1){
   const [u,v,du,dv]=cells[key],x0=cos(angle)*w*.5,z0=sin(angle)*w*.5,i=pos.length/3
   for(let a of [-1,1])for(let t of [-1,1]){
     pos.push(x+t*x0,y+a*.5*h,z-t*z0);uv.push(t>0?u+du:u,a>0?v+dv:v)
     const g=gain*(a<0?.803:1.006)
     tint.push(g,g*.987,g*.976)
   }
   faces.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 function end(){
   if(!pos.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   g.setIndex(faces)
   k.add(g,art)
 }
 return {add,end}
}

const WALL=1,FLOOR=2,CHROME=3,LAMP=4,MAPLE=5,KNIT=6,LEATHER=7,MESH=8,MAT=9
function boutique(k,id){
 const mats=artwork(k),T=k.T,key='store'+id
 const frame=k.frame().clone()
 if(!mats[key]){
   const inv=frame.clone().invert()
   const m=mats[key]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.name='239 West · '+id
   m.userData.on125=id;m.userData.noShadow=true
   m.customProgramCacheKey=()=>'Harlem 239.1'
   m.onBeforeCompile=s=>{
     const vars='uniform mat4 jjInv;varying vec3 jjP;varying vec3 jjN;varying vec2 jjTex;\n'
     s.uniforms.jjInv={value:inv}
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       jjP=(jjInv*modelMatrix*vec4(position,1.)).xyz;
       jjN=normalize(mat3(jjInv*modelMatrix)*normal);
       jjTex=uv;
     `)
     s.fragmentShader=vars+`
       float jjRand(vec2 v){
         vec3 p=fract(v.xyx*vec3(.141,.171,.1309));
         p+=dot(p,p.xzy+34.53);
         return fract((p.x+p.z)*p.y);
       }
       float jjEdge(float p,float w){
         float g=clamp(.64*fwidth(p),.001,.048);
         return 1.-smoothstep(w-g,w+g,abs(p));
       }
       vec3 jjShade(vec3 color){
         vec3 p=jjP,n=normalize(jjN);
         if(!gl_FrontFacing)n=-n;
         float f=jjTex.x,g=jjTex.y;
         if(f>3.5&&f<4.5)return color*g;
         vec3 eye=(jjInv*vec4(cameraPosition,1.)).xyz;
         vec3 v=normalize(eye-p);
         vec3 r=reflect(-v,n);
         float wire=pow(1.-clamp(dot(n,v),0.,1.),2.);
         float hi=step(4.615,p.y);
         vec3 d=vec3(mod(.143-p.x,3.071)-1.5355,4.214+4.327*hi-p.y,mod(-.361-p.z,2.833)-1.4165);
         float dist=dot(d,d);
         float lamp=(.428+.572*max(.0,dot(n,normalize(d))))/(1.+dist/10.196);
         float win=(1.-smoothstep(.0,10.,-p.z))*(.281+.719*max(.0,n.z));
         float edge=smoothstep(6.013,7.538,abs(p.x));
         float ambient=.539+.772*lamp+.340*win+.124*edge;
         ambient*=.612+.388*smoothstep(.07,1.769,p.y-4.873*hi);
         ambient*=1.-.346*smoothstep(23.75,27.66,-p.z);
         vec2 uv=abs(n.y)>.647?p.xz:vec2(abs(n.x)>.583?p.z:p.x,p.y);
         float fine=1.-smoothstep(.004,.047,length(fwidth(uv)));
         float grain=jjRand(floor(uv*277.))-.5;
         vec3 glow=vec3(.0);
         if(f<1.5){
           color*=.982+.174*fine*grain;
         }else if(f<2.5){
           vec2 q=uv/.841,o=fract(q)-.5;
           color*=1.+.105*(jjRand(floor(q))-.5)+.287*grain*fine;
           color*=1.-.431*max(jjEdge(o.x,.002),jjEdge(o.y,.002));
           float dist=max(.0,6.183-abs(p.x));
           float shade=.94-.311*(1.-smoothstep(.0,.613,dist));
           if(n.y>.731){
             vec2 u=p.xz+(4.061*r.xz)/max(.14,r.y);
             float shelf=smoothstep(5.62,7.96,abs(u.x));
             vec2 beam=mod(u-vec2(.143,-.361),vec2(3.071,2.833))-vec2(1.5355,1.4165);
             float shine=(1.-smoothstep(.0,.59,length(beam)));
             glow+=vec3(.851,.781,.694)*(.071+wire*.216)*(.194*shelf+.461*shine);
           }
           ambient*=shade;
         }else if(f<3.5){
           color*=.731+1.073*wire+2.164*pow(abs(dot(r,normalize(vec3(-.31,.846,.363)))),13.);
         }else if(f<5.5){
           float a=jjRand(floor(uv*vec2(97.,3.31)))-.5;
           color*=.96+.227*a+.197*fine*grain;
         }else if(f<6.5){
           color*=.761+.388*wire+.213*fine*grain+.079*fine*sin(uv.x*651.);
         }else if(f<7.5){
           color*=.932+.082*grain*fine+.48*pow(abs(r.y),8.);
         }else if(f<8.5){
           vec2 q=fract(uv*vec2(21.57,32.8))-.5;
           float w=1.-smoothstep(.133,.312,length(q));
           color*=.911-.724*w*fine;
         }else{
           color*=.865+.409*grain*fine+.173*fine*sin(uv.x*511.);
         }
         vec3 tint=mix(vec3(1.031,.946,.831),vec3(.88,.936,1.),win);
         return color*tint*(ambient*g)+glow+vec3(.0021,.0016,.0013);
       }
     `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=jjShade(diffuseColor.rgb);')
   }
 }
 const g=tools(k,frame,id,{paint:mats[key]})
 return g
}

// Public stair in the west bay. Three straight flights fit within the
// two landings, with a separate aperture in the upper slab.
function runStair(g){
 const {X,R}=g,{left,right,u,v,w}=stair
 const dx=(u-v)/9
 function ledge(x,z,X,Z,h,H){
   const n=Math.ceil(hypot(X-x,Z-z)/.824)
   for(let i=0;i<=n;i++){
     const f=i/n,U=x+f*(X-x),V=z+f*(Z-z),y=h+f*(H-h)
     R(U,y-.043,V,U,y+1.019,V,.026,pewter,CHROME,6)
   }
   R(x,h+1.052,z,X,H+1.052,Z,.036,steel,CHROME,7)
   R(x,h+.377,z,X,H+.377,Z,.022,pewter,CHROME,6)
 }
 for(let j=0;j<3;j++){
   const first=j%2===0,h=street+j*step
   for(let i=0;i<9;i++){
     const x=u-(i+.5)*dx,y=h+step*(first?(i+.5)/9:1-(i+.5)/9)
     X(x,y*.5,center(j),dx+.0008,y,w-.002,0x716256,MAPLE)
     X(x,y-.024,center(j),dx-.002,.048,w-.019,0xb89374,MAPLE)
     X(x+(first?1:-1)*dx*.459,y-.017,center(j),.045,.052,w-.012,0xc5bba8,CHROME)
   }
   const y=h+step
   X(first?(left+v)*.5:(right+u)*.5,y*.5,center(j),first?v-left:right-u,y,w,0xb18a68,MAPLE)
   if(j===0)X((right+u)*.5,street-.072,center(j),right-u,.144,w,0x88837c,FLOOR)
   else X(first?(right+u)*.5:(left+v)*.5,h*.5,center(j),first?right-u:v-left,h,w,0xb38b67,MAPLE)
   for(let t of D){
     const z=center(j)+t*(w*.5-.074)
     ledge(first?u:v,z,first?v:u,z,h,y)
   }
 }
 X(left-.113,upper*.5+1.72,center(1),.22,upper+3.743,w*3+.21,0x6a5446,MAPLE)
 X((left+right)*.5,upper*.5,edge(0)+.044,right-left,.982*upper,.089,0x826045,MAPLE)
 X((v+right)*.5,upper*.5,edge(3)-.046,right-v,upper,.093,0x826045,MAPLE)
 X(right+.046,upper*.5,edge(2),.093,upper,2*w,0x352a27,MESH)
 ledge(left+.117,edge(0),right,edge(0),upper,upper)
 ledge(right,edge(0),right,edge(3),upper,upper)
 ledge(right,edge(3),v,edge(3),upper,upper)
 ledge(left+.166,center(0),left+.166,edge(2),street+step,street+step)
 ledge(left+.166,edge(2)-.064,v,edge(2)-.064,upper,upper)
 ledge(right-.161,edge(1)-.07,right-.161,edge(3)+.07,street+step*2,street+step*2)
}
// The street window and its three-sided recess share the same protective
// glazing as the main theater's doors. Leave both sets of doors open.
function threshold(g,mirror){
 const {X,k}=g
 X(0,.019,-1.533,3.087,.068,3.089,0x2a2b2d,MAT)
 for(let s of D){
   const x=s*4.635
   k.box(x,1.867,-.084,5.876,3.696,.059,mirror)
   for(let j of [-1,0,1]){
     X(x+j*1.96,3.509,-.264,1.827,.046,.51,0xfff4dc,LAMP,3.015)
     X(x+(j+.5)*1.955,1.926,-.098,.071,3.878,.133,ink,CHROME)
   }
   X(s*7.496,1.882,-.105,.472,3.97,.46,black,CHROME)
   X(s*1.671,1.919,-.076,.28,3.888,.233,black,CHROME)
   X(x,.094,-.093,6.019,.246,.204,black,CHROME)
   X(x,3.757,-.081,6.084,.281,.21,black,CHROME)
   X(x,.261,-1.194,5.811,.353,2.248,0x3a3836,MAPLE)
   X(x,.445,-1.194,5.888,.043,2.248,0x8b8580,CHROME)
   k.box(s*1.449,1.794,-1.544,.041,3.643,2.911,mirror)
   k.box(s*4.511,1.839,-2.973,6.028,3.664,.036,mirror)
   for(let j of [-1,0,1])X(s*(4.517+j*1.978),1.904,-2.968,.077,3.774,.12,black,CHROME)
   for(let z of [-.243,-1.362,-2.901])X(s*1.463,1.842,z,.125,3.64,.091,ink,CHROME)
   for(let y of [.13,2.962]){
     X(s*1.436,y,-.792,.116,.105,1.309,ink,CHROME)
     X(s*1.411,y,-2.057,.092,.084,1.317,black,CHROME)
   }
   X(s*1.329,1.118,-2.059,.189,.051,1.072,steel,CHROME)
 }
 X(0,3.266,-1.424,3.027,.496,.224,black,CHROME)
 X(0,3.868,-1.499,15.594,.233,3.36,black,CHROME)
 for(let z of [-.49,-1.372,-2.516])X(0,3.722,z,.357,.106,.262,white,LAMP,3.633)
}
function core(g){
 const {X}=g,{right,left}=stair
 X(0,-.136,-15.087,15.627,.358,30.211,0x92887f,FLOOR)
 // The top of the mezzanine slab is the upper sales floor. Its
 // underside stays above the 15-foot clear height of the lower level.
 const slab=(x,X1,z,Z)=>X((x+X1)*.5,upper-.122,(z+Z)*.5,X1-x,.244,z-Z,0x9b8879,FLOOR)
 slab(-7.698,7.697,-.186,edge(0))
 slab(-7.698,7.697,edge(3),-27.719)
 slab(-7.698,left,edge(0),edge(3))
 slab(right,7.697,edge(0),edge(3))
 X(0,8.607,-13.843,15.436,.226,27.383,0x2a2b2b)
 for(let s of D)X(s*7.673,4.296,-13.846,.199,8.624,27.578,0x4d4641)
 X(0,4.363,-27.602,15.493,8.711,.277,0x665445,MAPLE)
 X(0,6.65,-.203,15.569,3.684,.196,ink,MESH)
}
function lights(g,h){
 const {X,R}=g,top=h>1,high=top?8.344:4.351
 for(let j=1;j<5;j++){
   const x=(j-2)*3.071-1.392
   if(!top&&x<stair.right&&x>stair.left){
     X(x,high,-7.431,.07,.11,13.692,ink,CHROME)
     X(x,high,-22.714,.07,.11,8.906,ink,CHROME)
   }else X(x,high,-13.807,.07,.11,26.461,ink,CHROME)
   for(let i=0;i<9;i++){
     const z=-1.777-i*2.833
     if(!top&&landing(x,z))continue
     R(x,high-.074,z,x,high-.352,z,.101,ink,CHROME,7)
     R(x,high-.362,z,x,high-.384,z,.089,i%3?0xfff5e5:0xe1eeff,LAMP,7,4.43)
   }
 }
 for(let s of D){
   for(let j=0;j<6;j++){
     if(s<0&&j===3||s<0&&j===2||s>0&&j===1)continue
     const z=-5.148-3.771*j
     X(s*7.517,h+1.548,z,.147,3.014,3.714,0x493930,MAPLE)
     X(s*7.448,h+1.78,z,.048,2.474,3.49,ink,MESH)
     X(s*7.352,h+3.031,z,.409,.083,3.64,steel,CHROME)
     X(s*7.29,h+2.961,z,.231,.045,3.449,0xfff2da,LAMP,2.184)
     for(let i=0;i<4;i++){
       const y=h+.661+i*.547
       X(s*7.366,y,z,.421,.051,3.456,0xada395,MAPLE)
     }
   }
 }
}

const denim=[0x253547,0x466581,0x34363c,0x8e9290,0x956d47,0x1c212a]
const cloth=[0x9c4147,0xd7cebf,0xb1987a,0x4e734c,0x343d59,0x363534,0x954b2d,0x513e70]
const shoes=[0x4264ac,0x3c3131,0xad363e,0x857655,0xb9b6ae,0xe0dcd7,0x2a2d36,0xb28c4a,0x67917c]
function sneaker(g,x,y,z,a,c,detail=false){
 const {mesh,X}=g
 g.group(x,y,z,a,()=>{
   // A sprung toe, stepped heel and narrow instep. A loft through
   // five sections makes a pair read in silhouette on wall shelving.
   const p=[],foot=[],b=[],sole=[]
   for(let [u,d,h,w] of [[-.168,.008,.117,.043],[-.099,.002,.154,.058],
      [-.032,.004,.121,.048],[.082,0,.078,.069],[.167,.016,.058,.049]]){
     const n=p.length/3
     p.push(u,d+.024,-w,u,h,-w*.619,u,h,w*.619,u,d+.024,w)
     b.push(u,d,-w-.003,u,d+.027,-w-.003,u,d+.027,w+.003,u,d,w+.003)
     if(n)for(let j=0;j<4;j++){
       let a=n+j,q=n+(j+1)%4
       if(j!==3)foot.push(a-4,a,q,q,q-4,a-4)
       if(j!==1)sole.push(a-4,a,q,q,q-4,a-4)
     }
   }
   foot.push(0,1,2,0,2,3,16,17,18,16,18,19)
   sole.push(0,1,2,0,2,3,16,17,18,16,18,19)
   mesh(p,foot,c,LEATHER);mesh(b,sole,linen,LEATHER)
   if(detail){
     X(-.101,.151,0,.086,.014,.064,ink,MESH)
     X(.012,.095,.053,.136,.022,.019,linen,LEATHER,1,0,0,-.254)
     for(let i=0;i<3;i++)X(-.035+.032*i,.122-i*.011,0,.013,.011,.092,linen,KNIT)
   }
 })
}
function clothing(g,x,y,z,c,p){
 const {X,R,L}=g
 g.group(x,y,z,0,()=>{
   const {lathe}=g
   R(0,.039,0,0,.957,0,.024,steel,CHROME,6)
   X(0,.027,.026,.517,.056,.378,ink,CHROME)
   for(let t of D){
     R(t*.13,.14,.048,t*.11,.513,t*.026,.074,p,KNIT,8)
     R(t*.113,.488,t*.017,t*.089,.927,.013,.108,p,KNIT,8)
     R(t*.217,1.409,0,t*.298,1.118,.009,.07,c,KNIT)
     R(t*.298,1.136,.007,t*.276,.873,.103,.047,steel,CHROME,7)
     L(t*.277,.845,.108,.043,.091,.047,0xbead94,LEATHER)
     sneaker(g,t*.136,.055,.046,-r90+t*.172,c)
   }
   lathe(0,0,0,[[.169,.862],[.198,.886],[.181,1.089],[.213,1.251],
     [.231,1.361],[.202,1.434],[.119,1.517],[.093,1.516]],c,KNIT,10)
   X(0,1.273,.196,.266,.223,.042,ink,KNIT)
   for(let i of D)X(0,1.273+i*.052,.221,.182,.022,.008,white,KNIT)
   R(0,1.486,0,0,1.592,0,.064,steel,CHROME,8)
   L(0,1.693,.018,.107,.137,.118,0xbcb5a6,LEATHER)
   L(0,1.749,.024,.126,.107,.137,p,KNIT)
   X(0,1.764,.145,.177,.028,.157,p,KNIT)
 })
}
function contact(g,x,y,z,w,d){
 // Feather the contact term into the adjacent floor using the same
 // terrazzo shader, including its grout and reflected light.
 const {T,k}=g,a=.234,b=.51
 const p=[],u=[],c=[],indices=[],color=new T.Color(0x92887f)
 for(let [id,off,ao] of [[0,-.038,.186],[1,a,.614],[2,b,1]]){
   const W=w*.5+off,D=d*.5+off,r=off*.793+.026
   for(let [X,Z] of [[-W+r,-D],[W-r,-D],[W,-D+r],[W,D-r],[W-r,D],[-W+r,D],[-W,D-r],[-W,-D+r]]){
     p.push(x+X,y+.017-id*.004,z+Z);u.push(FLOOR,ao);c.push(color.r,color.g,color.b)
   }
   if(id)for(let j=0;j<8;j++){
     const a=id*8+j,t=id*8+(j+1)%8
     indices.push(a-8,a,t,t,t-8,a-8)
   }
 }
 for(let j=2;j<8;j++)indices.push(0,j-1,j)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(u,2));geo.setIndex(indices)
 k.add(geo,k.shared.apolloRetail['store'+g.room])
}
function shoppers(k){
 const m=k.frame().elements,arr=k.parent.userData.diners??=[]
 const positions=[[-.634,-26.121,-.027,street,'register'],[2.451,-26.219,-.151,street,'register'],
    [6.647,-15.94,1.532,street,'browse'],[-4.774,-5.38,1.63,street,'browse'],
    [-1.226,-9.021,-1.508,upper,'browse'],[3.624,-21.471,2.809,upper,'browse']]
 for(let [x,z,a,h,role] of positions){
   arr.push([m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,
     Math.atan2(m[8],m[10])+a,m[13]+h,0,false,0,false,role])
 }
}
function displays(g,n){
 const {X,R,mesh}=g,h=n?upper:street
 const {add,end}=labels(g.k)
 let j=0
 for(let [x,z,w,d,use,i] of fixtures){
   if(n!==i)continue
   const v=j++
   if(use!=='window')contact(g,x,h,z,w,d)
   if(use==='window'){
     for(let t of [-1,0,1])clothing(g,x+t*1.292,h+.427,z,cloth[(v*2+t+5)%8],denim[(v*2+t+3)%6])
     if(x<0){
       X(x+1.829,h+1.774,z+.798,.662,1.143,.043,red,LAMP,1.528)
       add('sale',x+1.828,h+1.768,z+.836,.647,.373,0,1.56)
     }
     continue
   }
   if(use==='service'||use==='exit'){
     const t=Math.sign(x)
     X(x,h+1.863,z,w,3.791,d,0x795e48,MAPLE)
     X(x-t*w*.466,h+1.547,z,.209,2.879,d-.224,ink,MESH)
     X(x-t*(w*.5+.031),h+1.837,z,.118,2.018,d-.417,0x1d1f20)
     add(n?'denim':'street',x-t*(w*.5+.121),h+2.417,z,2.771,.374,-t*r90,1.343)
     X(x-t*(w*.5+.107),h+.736,z,.111,.096,d-.228,steel,CHROME)
     for(let j=0;j<4;j++)for(let t0 of D){
       const a=x-t*(w*.5+.126),b=z+t0*(.334+j*.553),c=cloth[(v+j+(t0+1))%8]
       X(a,h+1.163,b,.058,.714,.381,c,KNIT)
       R(a,h+1.434,b-.234,a,h+1.511,b+.227,.092,c,KNIT,6)
       X(a-.049*t,h+1.203,b,.039,.219,.389,linen,KNIT)
       X(a-.068*t,h+1.413,b,.047,.028,.207,black,KNIT)
     }
     X(x,h+1.208,z+d*.5,w*.712,2.473,.089,black,CHROME)
     X(x,h+1.183,z+d*.5+.048,w*.621,2.359,.029,pewter,MESH)
     X(x,h+1.094,z+d*.5+.079,w*.54,.091,.062,steel,CHROME)
     if(use==='exit')add('exit',x,h+2.64,z+d*.5+.064,.757,.183,0,2.624)
     continue
   }
   if(use==='table'){
     X(x,h+.092,z,w,.183,d,ink,CHROME)
     X(x,h+.494,z,w-.17,.715,d-.18,oak,MAPLE)
     X(x,h+.868,z,w,.082,d,0xe4c39b,MAPLE)
     for(let a of [-1,0,1])for(let t of D){
       const u=x+t*.317,r=z+d*a*.327
       for(let i=0;i<3;i++)X(u+.007*sin(v*i),h+.945+i*.064,r,.424,.063,.523,cloth[(v+a*2+i+t+8)%8],KNIT,1,i*.016)
       X(u,h+1.112,r,.101,.014,.509,linen,KNIT)
     }
     continue
   }
   if(use==='cash'){
     X(x,h+.549,z,w,1.073,d,oak,MAPLE)
     X(x,h+1.084,z,w+.053,.061,d+.029,ink,CHROME)
     add('cash',x,h+.689,z+d*.5+.026,2.19,.331)
     add('jazz',x,h+2.953,z-2.341,5.213,.692,0,1.267)
     for(let t of D){
       X(x+t*1.561,h+1.319,z,.489,.311,.083,black,MESH,1,0,.099)
       X(x+t*1.561,h+1.187,z,.134,.208,.12,pewter,CHROME)
       X(x+t*1.361,h+1.165,z+.343,.179,.068,.189,steel,CHROME)
     }
     continue
   }
   if(use==='shoes'){
     X(x,h+.091,z,w,.185,d,ink,CHROME)
     for(let t of D)X(x+t*(w*.5-.084),h+.769,z,.058,1.412,d-.023,steel,CHROME)
     for(let i=0;i<3;i++){
       const y=h+.268+i*.531
       X(x,y,z,w,.052,d,0xd8bb94,MAPLE)
       for(let u=0;u<4;u++)sneaker(g,x+(u-1.5)*.571,y+.029,z+.179,.214*u,shoes[(i+u*2+v)%9],u===1)
     }
     continue
   }
   X(x,h+.082,z,w,.108,d,ink,CHROME)
   R(x,h+1.689,z-d*.482,x,h+1.689,z+d*.482,.024,steel,CHROME)
   for(let t of D)R(x,h+.126,z+t*d*.472,x,h+1.691,z+t*d*.472,.034,steel,CHROME,6)
   for(let i=0;i<d/.172-1;i++){
     let u=x+.027*sin(4*i+v),Z=z-d*.5+.174+i*.172
     let c=cloth[(floor(i*.269)+v)%8],y=h+1.53
     const p=[]
     for(let t of D)p.push(u-.301,y-.059,Z+t*.046,u-.159,y+.071,Z+t*.071,
        u+.158,y+.07,Z+t*.068,u+.31,y-.064,Z+t*.043,
        u+.254,y-.781,Z+t*.056,u-.251,y-.793,Z+t*.056)
     let q=[]
     for(let j=0;j<6;j++){
       let a=(j+1)%6
       q.push(j,a,a+6,a+6,j+6,j)
     }
     q.push(0,1,2,0,2,3,0,3,4,0,4,5,6,7,8,6,8,9,6,9,10,6,10,11)
     mesh(p,q,c,KNIT,.937+.047*sin(i*4.47+v))
     X(u,y+.097,Z,.032,.116,.044,pewter,CHROME)
   }
 }
 // Keep window signs off the walls when the room vanishes with distance.
 for(let t of D){
   add(n?'denim':'shoe',t*7.314,h+3.346,-16.453,3.081,.427,-t*r90,1.239)
   for(let j=0;j<6;j++){
     if(t<0&&j===3||t<0&&j===2||t>0&&j===1)continue
     const z=-5.148-3.771*j
     for(let i=0;i<4;i++)for(let a=0;a<4;a++){
       const x=t*7.317,y=h+.689+i*.547,Z=z+(a-1.5)*.761
       if(!n&&j!==4)sneaker(g,x,y,Z,-t*r90-.242+sin(j*3.26)*.091,shoes[(j+i+a*2+t+9)%9],false)
       else{
         X(x,y+.094,Z,.302,.183,.49,denim[(i+a+j)%6],KNIT)
         X(x-t*.163,y+.095,Z,.029,.093,.349,cloth[(i+a+j)%8],KNIT)
       }
     }
   }
 }
 end()
}

function sign(k,h,z,near){
 const paths={
  J:[[[-.451,-.213],[-.396,-.402],[-.236,-.466],[.156,-.466],[.297,-.386],[.356,-.271],[.356,.46]]],
  I:[[[0,-.454],[0,.452]]],
  M:[[[-.44,-.449],[-.438,.461],[0,-.106],[.441,.458],[.441,-.448]]],
  Y:[[[-.442,.466],[.0,-.037],[.443,.467]],[[0,-.039],[0,-.47]]],
  A:[[[-.432,-.475],[0,.467],[.435,-.474]],[[-.276,-.203],[.284,-.203]]],
  Z:[[[-.413,.441],[.394,.441],[-.387,-.444],[.429,-.444]]]
 }
 let x=-6.167
 for(let ch of 'JIMMY JAZZ'){
   const w=ch==='I'?.538:ch===' '? .413:ch==='M'?1.574:1.345
   if(ch!==' ')for(let path of paths[ch]){
     const W=ch==='I'?1:(w-.212)
     for(let j=1;j<path.length;j++){
       let [a,b]=path[j-1],[u,v]=path[j]
       const X=x+w*.5+(a+u)*.5*W,Y=h+(b+v)*.483
       const dx=(u-a)*W,dy=(v-b)*.966,d=hypot(dx,dy),turn=Math.atan2(-dx,dy)
       if(near)k.box(X,Y-.036,z-.101,.211,d+.131,.236,0x543825,0,0,turn)
       k.box(X,Y,z+.031,.171,d+.103,.076,white,0,0,turn)
     }
   }
   x+=w
 }
}
function copperPanel(k,near){
 const {box:B,rod:R}=k,W=15.438,w=W/10,H=6.319,h=H/12
 const c=[0xb77150,0xad674c,0xa35b40,0xb96542,0xae6545,0xbe785a]
 const p=[],I=[]
 const quad=(a,b,c,d)=>{
   const i=p.length/3
   p.push(...a,...b,...c,...d)
   I.push(i,i+1,i+2,i+2,i+3,i)
 }
 for(let j=0;j<12;j++){
    const y=3.829+j*h
    for(let i=0;i<10;i++){
      if(j>=4&&j<=6&&i>0&&i<9)continue
      const x=(i-4.5)*w
      const L=x-w*.491,U=x+w*.491
      B(x,y+h*.51,-.065,w-.015,h-.009,.108,c[(j*3+i)%6])
      if(!near)continue
      // Folded plates alternate in relief. The shallow lower return
      // catches sunlight while the copper front shades the narrow reveal.
      const V=y+.017,Y=y+h-.006,P=.026,Q=.268
      quad([L,V,P],[x,V+.127,Q],[x,Y,Q],[L,Y-.105,P])
      quad([x,V+.127,Q],[U,V,P],[U,Y-.105,P],[x,Y,Q])
      quad([L,Y-.105,P],[x,Y,Q],[x,Y,.008],[L,Y,.008])
      quad([x,Y,Q],[U,Y-.105,P],[U,Y,.008],[x,Y,.008])
    }
 }
 if(near){
   const g=new k.T.BufferGeometry()
   g.setAttribute('position',new k.T.Float32BufferAttribute(p,3));g.setIndex(I)
   k.add(g,copper)
 }
 B(0,6.717,-.106,12.567,1.699,.118,black)
 B(0,3.849,.051,15.571,.133,.389,ink)
 B(0,10.151,.021,15.576,.107,.247,copper)
 sign(k,4.857,.448,near)
 if(!near)return
 for(let j=0;j<6;j++){
   const x=4.873-j*1.948
   B(x,7.943,.206,.221,.226,.236,ink)
   R(x,7.918,.236,x,7.693,1.251,.041,black,6)
   B(x,7.653,1.266,.406,.164,.33,ink)
   B(x,7.569,1.248,.284,.033,.201,0xd2c7ac)
 }
 for(let i of D){
   R(i*6.144,6.796,.361,i*6.064,6.635,.384,.045,ink,7)
   for(let j=0;j<3;j++){
      let x=i*(1.51+j*1.548)
      B(x,6.935,.011,.111,.178,.113,ink)
   }
 }
}
function shell(k,lod,old){
 const {box:B}=k
 if(lod===0){
   B(0,5.045,-28.866,15.789,10.161,2.782,ink)
   for(let s of D)B(s*7.797,4.801,-15.088,.203,10.651,30.112,old.plaster)
   B(0,9.526,-13.853,15.729,1.203,27.683,grey)
   B(0,7.163,-.274,15.759,5.991,.318,ink)
 }else B(0,4.579,-15.152,15.796,11.012,30.19,lod===1?old.plaster:0xab6a4c)
 old.cap(0,-15.162,10.118,15.808,30.152,0x999490)
 if(lod>=2)return
 copperPanel(k,!lod)
 old.panel('glass1',0,6.713,-.028,12.352,1.527,old.glass)
 for(let j=-3;j<=3;j++)B(j*1.534,6.726,-.006,.039,1.529,.067,ink)
 for(let t of D)B(0,6.725+t*.772,-.009,12.433,.089,.113,black)
 if(lod){
    B(0,1.929,.114,15.532,3.811,.152,black)
    for(let j=0;j<6;j++)old.panel('display'+j%2,(j-2.5)*2.476,1.803,.197,2.387,3.24,old.shops)
 }else{
    for(let j=0;j<4;j++)old.roofUnit(j*3.176-5.619,-21.476,10.24,1.973,3.475,1.047)
    for(let j=0;j<2;j++)B(j*4.546-.126,10.396,-9.378,1.553,.301,9.476,steel)
 }
}

function row(k,lod,old){
 const {box:B}=k,{cap,shop,panel,windowBay,roofUnit,buff,sign,mirror,led}=old
 B(9.174,7.295,19.662,22.776,16.391,20.928,buff)
 B(16.284,7.295,4.521,8.609,16.391,9.264,buff)
 cap(9.171,19.663,15.516,22.779,20.922,0xe2ded4)
 cap(16.289,4.507,15.511,8.604,9.239,0xd8d4c2)
 if(lod>=2)return
 const {add,end}=labels(k)
 B(9.169,9.838,30.182,22.776,11.294,.164,0xded0b5)
 for(let j=0;j<9;j++){
   const x=9.176+(j-4)*2.493
   for(let i=0;i<3;i++){
     const y=5.926+3.579*i
     windowBay(x,y,30.306,1.098,i===2?2.189:2.447,(j+i*2)%4)
     if(!lod){
       for(let t of D)B(x+t*.571,y,30.406,.072,i===2?2.166:2.448,.191,ink)
       B(x,y+(i===2?1.129:1.277),30.341,1.292,.149,.223,0x98876f)
       if((j+i*3)%4===1){
         B(x,y-.814,30.582,.901,.442,.433,0xaaa9a3)
         B(x,y-.806,30.832,.777,.354,.078,0x534e49)
         for(let v=-3;v<=3;v++)B(x,y-.806+v*.047,30.891,.778,.017,.039,steel)
       }
     }
   }
 }
 B(1.57,7.084,30.617,7.307,.812,.218,0x324a72)
 panel('phone',1.57,7.084,30.738,7.106,.729,sign)
 for(let [h,b,d,c] of [[4.336,.127,.484,grey],[7.734,.181,.406,sandstone],[7.923,.126,.488,linen],
      [11.246,.131,.41,sandstone],[14.749,.212,.426,black],[14.931,.128,.614,pewter],
      [15.186,.316,.466,ink],[15.472,.141,.678,black]])B(9.166,h,30.339,22.789,b,d,c)
 if(!lod)for(let i=-24;i<=24;i++)B(9.168+i*.454,15.199,30.569,.183,.311,.173,pewter)
 const p=[[1.416,7.114,'game'],[8.078,6.139,'ball'],[15.922,9.392,'suit']]
 for(let [i,[x,w,id]] of p.entries()){
   const h=i===0?4.221:4.248
   shop(x,30.414,w,i===0?'game':'style',i+4,h,ink,false)
   add(id,x,3.771,30.532,w-.151,.839,0,1.173)
   if(lod===0){
     B(x,4.216,30.469,w,.072,.233,pewter)
     B(x,3.331,30.472,w,.069,.163,black)
     for(let t of D)B(x+t*(w*.5-.039),2.181,30.426,.122,4.334,.163,black)
     roofUnit(x,24.252,15.598,2.408,3.244,1.248)
     if(i===2){
       add('tailor',x,7.41,30.701,8.933,.481)
       for(let j=-1;j<=1;j++){
         const u=x+j*3.019
         B(u,5.768,30.557,2.785,2.655,.139,0x352d30)
         panel('display'+Math.abs(j),u,5.713,30.641,2.561,2.352,old.shops)
         for(let t of D)B(u+t*1.424,5.862,30.636,.062,2.583,.081,ink)
       }
       B(x+3.698,4.329,30.89,.046,1.381,.788,black)
       B(x+3.713,4.956,31.541,.187,1.099,1.313,0xb87738)
       for(let t of D)add('suit',x+3.713+t*.111,4.951,31.546,1.117,.284,t*r90,1.225)
     }
   }
 }
 end()
}
function neighbors(k,b,lod,old){
 const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(let fn of jobs)fn()}
 phases(function ballers(){row(k,lod,old)},function jazzStore(){
   k.group(X0,0,Z0,0,()=>{
     phases(function cladding(){shell(k,lod,old)})
     if(lod)return
     shoppers(k)
     const body=boutique(k,0),low=boutique(k,1),high=boutique(k,2),staircase=boutique(k,3)
     phases(function sales(){core(body)},function door(){threshold(body,old.mirror)},
       function ascent(){runStair(staircase)},
       function tracks(){lights(low,street);lights(high,upper)},
       function sneakers(){displays(low,0)},function apparel(){displays(high,1)})
   })
 })
}
const ap=(x,z)=>[X0+x,Z0+z]
const lowerPath=[[0,-.133],[0,-3.453],[.309,-7.804],[-.279,-12.991],[-.516,-14.928]]
const stairPath=[[-.517,center(0)],[-2.711,center(0)],[-5.741,center(0)],[-6.513,center(0)],
     [-6.513,center(1)],[-5.741,center(1)],[-2.711,center(1)],[-2.069,center(1)],
     [-2.069,center(2)],[-2.711,center(2)],[-5.741,center(2)],[-6.496,center(2)],[-6.492,-19.576]]
const upperPath=[[-6.492,-19.576],[-2.217,-19.587],[.687,-19.283],[.422,-14.692],
 [1.163,-11.174],[.313,-5.973],[.211,-2.766]]
const paths=[
 [lowerPath,street,'Doors'],[stairPath,street,'Flights'],[upperPath,upper,'Upper'],
 [[[-.517,center(0)],[.471,-17.783],[1.892,-20.614],[2.346,-23.559]],street,'Checkout']
]
if(window.ApolloHouse?.routes)for(let i of [0,2,3]){
  const [path,h]=paths[i]
  window.ApolloHouse.routes.push([path.map(q=>ap(...q)),12.236,'walk',i===2?.806:.927,.177,h+1.655])
}
window.ApolloRetail={games,prepare,neighbors,paths,fixtures,ap,street,upper,floorAt,closed,X0,Z0}
})()
