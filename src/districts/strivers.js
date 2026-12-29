// D. H. King houses, Harlem. Local +X is east, +Z is downtown.
;(()=>{
'use strict'
const {PI:pi,abs,min,max,sin,cos,hypot,floor,atan2}=Math,S=[-1,1],H=pi/2
const ink=0x222226,iron=0x212323,bronze=0x775442,limestone=0xc8b89e,brownstone=0x976e5e,terra=0xaa7752,
      chalk=0xe2d6c0,ash=0x84786e,roof=0x655f5a,doorwood=0x48271a,sand=0xc39b6c,red=0x9d4939
// Street lots ordered west to east following the survey frontages.
const rows=[
 [[1060347,265,13.44],[1060348,263,13.44],[1060349,261,13.33],[1060350,259,13.44],[1060351,257,13.13],[1060352,255,13.53],[1060389,253,13.87],[1060353,251,13.58],[1060354,249,13.4],[1060355,247,13.53],[1060390,245,13.18],[1060356,243,13.48],[1060357,241,13.38],[1075490,239,13.51],[1060358,237,13.08],[1060359,235,13.87],[1060360,233,13.88],[1060391,231,13.83],[1060361,229,13.36],[1060362,227,13.29],[1060363,225,14.31],[1060392,223,13.89],[1060364,221,13.2],[1060365,219,12.77],[1060366,217,13.94],[1060393,215,13.94],[1076703,213,13.94],[1060367,211,13.63],[1060368,209,13.63],[1060394,207,13.02],[1060369,205,13.02],[1060370,203,12.92]],
 [[1060321,270,13.57],[1060320,268,3.89],[1060319,266,13.72],[1060318,264,13.3],[1060345,262,3.88],[1060317,260,13.3],[1060316,258,13.29],[1060344,256,3.85],[1084573,254,3.53],[1060314,252,13.29],[1060313,250,13.28],[1060343,248,13.41],[1060312,246,13.47],[1060311,244,13.72],[1060342,242,13.79],[1060310,240,13.75],[1060309,238,13.45],[1060341,236,13.75],[1060308,234,13.79],[1060307,232,13.81],[1060340,230,13.55],[1060306,228,13.56],[1060305,226,13.81],[1060304,224,13.99],[1060339,222,13.63],[1060303,220,13.6],[1060302,218,12.46],[1060338,216,12.46],[1060301,214,12.81],[1060300,212,13.02],[1060337,210,13.02],[1060299,208,13.33],[1060298,206,13.33],[1060336,204,13.02],[1060297,202,12.72]],
 [[1060265,271,13.56],[1060266,269,13.41],[1060267,267,13.41],[1060268,265,13.41],[1060323,263,13.46],[1060269,261,13.68],[1060270,259,13.54],[1060324,257,13.69],[1060271,255,13.72],[1060272,253,13.42],[1060325,251,13.33],[1060273,249,13.72],[1060274,247,13.3],[1060275,245,13.43],[1060326,243,13.42],[1060276,241,13.41],[1060277,239,13.43],[1060327,237,13.47],[1060278,235,13.3],[1060279,233,13.4],[1060328,231,13.67],[1060280,229,13.45],[1060281,227,3.77],[1060329,225,13.66],[1060282,223,13.66],[1060283,221,13.26],[1060284,219,13.05],[1060330,217,13.05],[1060285,215,13.05],[1060286,213,13.05],[1060331,211,13.05],[1060287,209,13.05],[1060288,207,13.05],[1060332,205,12.74],[1060289,203,12.44]],
 [[1060246,250,12.91],[1060245,248,12.77],[1060244,246,13.05],[1060243,244,13.04],[1060242,242,12.75],[1060241,240,12.76],[1060256,238,13.09],[1060240,236,13.4],[1060239,234,13.28],[1060238,232,13.11],[1060237,230,12.85],[1060236,228,12.83],[1060235,226,13.15],[1060255,224,13.15],[1060234,222,13.15],[1060233,220,12.54],[1060232,218,12.52],[1060231,216,12.55],[1060230,214,12.91],[1060229,212,13.18],[1060254,210,13.05],[1060228,208,12.98],[1060227,206,12.8],[1060226,204,5.18],[1060225,202,12.84]]
]
const garages=[1086983,1086984,1086995,1086504,1086985,1089574,1086986,1086987,1086996,1086988,1089136,1086990,1086505,1086991,1086997,1086992,1086993,1086998,1089134,1089135,1086994,1086999,1089565,1089564,1089573,1086975,1086974,1089571,1089572,1089563,1089570,1089562,1089561,1086973,1086981,1089560,1086980,1089559,1089558,1086979,1089557,1089569,1089556,1089555,1089548,1086968,1086976,1086969,1086970,1089566,1089549,1086977,1089550,1086978,1089567,1089552,1089553,1089568,1086971,1089554,1086972,1089546,1089545,1089544,1089543,1089133,1089132]
const avenue=[[1060346,2610,13.67],[1060371,2386,13.06],[1060322,2598,16.25],[1060296,2378,15.97],[1060293,2370,16.29],[1060335,2374,16.29],[1060295,2376,16.28],[1060294,2372,16.29],[1060264,2590,16.05],[1060290,2360,15.98],[1060334,2366,16.29],[1060291,2364,16.29],[1060333,2362,16.29],[1060292,2368,15.98],[1060224,2354,12.59],[1060222,2350,13.19],[1060223,2352,13.24]]

const bins=[...rows.flat().map(a=>a[0]),...avenue.map(a=>a[0]),...garages].map(String)
const gates=[[-49.49,-51,7.48,0,0],[42.85,-51.17,6.91,0,0],[-49.58,-27.64,7.45,pi,0],[42.63,-27.66,7.51,pi,12],[-49.55,27.58,7.42,0,6],[42.452,27.843,7.17,0,0],[-49.541,51.28,6.76,pi,0],[42.877,51.267,7.61,pi,0],[-118.54,.296,7.55,-H,0],[117.563,.032,7.67,H,0]]
const gateOpen=new Set([2,3,4,5])
const palette=[
 [0x8f583f,0x995d40,0x99553e,0x96523e,0xa06245],
 [0xc79652,0xca9a5e,0xcda86a,0xc99955],
 [0xd7a35b,0xc99c59,0xc69148,0xce9952],
 [0x9d4235,0xa24e3d,0x904130,0x934338]
]
const matRow=[0x956f62,0xcebc9f,0xd6c3a6,0x916851]
const paint=[0x4c2717,0x69422b,0x432a1f,0x6b3022,0x1d3932,0x262831,0x8a5a3a,0x1a2721]
const ends=[[249,247,219,217],[252,250,220,218],[253,251,221,219],[242,240,216,214]]
const rowFront=[-51.26,-27.88,28.1,51.26]
const flip=[1,-1,1,-1]
// The city sidewalk stops at the lot line on both north fronts. Bridge
// the private setback and the public slabs before the toe of the stairs.
const walks=[[-105.46,93.22,-51.33,-47.22],[-105.82,93.58,27.31,33.485]]
const flagY=.009
function local(x,z,ox,oz,a){return [(x-ox)*cos(a)-(z-oz)*sin(a),(x-ox)*sin(a)+(z-oz)*cos(a)]}
function extents(p){
 const x=p.map(t=>t[0]),z=p.map(t=>t[1])
 return [min(...x),min(...z),max(...x),max(...z)]
}
function plan(b){
 const polys=Object.fromEntries(Object.entries(b.members).map(([key,ring])=>[key,ring.map(([x,z])=>local(x,z,b.x,b.z,b.ry))]))
 const houses=[]
 for(const [row,lots] of rows.entries())for(const [i,[bin,no,H]] of lots.entries()){
    const p=polys[bin];if(!p?.length)continue
    const sign=flip[row],z=extents(p)[sign===1?3:1]
    const edge=p.filter(a=>abs(a[1]-z)<.19).sort((a,b)=>sign*(a[0]-b[0]))
    const [x1,z1]=edge[0],[x2,z2]=edge.at(-1),x=(x1+x2)/2,Z=(z1+z2)*.5,w=hypot(x2-x1,z2-z1)
    const yaw=-atan2(z2-z1,x2-x1),h=H<10?(row===3?12.94:13.42):H
    // Mirror pairs around the breaks for the carriage gates.
    const i0=x>42?ends[row][3]:x> -49?ends[row][1]:lots[0][1]
    const parity=((i0-no)/2)%2
    const s=row===0?(i%2?1:-1):(parity?-sign:sign)
    const landing=row===0?.429:row===3?1.506:1.682
    const flight=row===0?1.423:row===3?3.397:3.611
    const width=row===0?1.639:row===3?2.01:1.697
    const entry=s*(w/2-width*.5-(row===0?.337:.062))
    houses.push({p,row,bin,no,h,w,x,z:Z,yaw,s,entry,landing,flight,width,end:ends[row].includes(no)})
 }
 for(let o of houses)if(o.row===3)o.shared=houses.some(q=>q!==o&&q.row===o.row&&q.s===-o.s&&abs((o.x-o.entry)-(q.x-q.entry))<2.31)
 const yards=[]
 const held=garages.filter(id=>polys[id]).map(id=>extents(polys[id]))
 for(const o of houses){
    const {x,w,row}=o,[a,d,u,v]=extents(o.p),s=flip[row]
    const z=[-74.4,-3.35,3.38,75.04][row],back=s>0?d:v
    if((back-z)*s<3.12)continue
    if(held.some(([X,Z,U,V])=>U>x-w*.41&&X<x+w*.41&&V>z-1.69&&Z<z+1.69))continue
    yards.push({x,z,w:w-.112,back,row,s})
 }
 return {polys,houses,yards}
}
let layout
function init(k,b){
   layout=plan(b)
   // Only the avenue shop has an interior. Give its shell a private cut
   // scope so the clipper never scans the 127 residential elevations.
   const shop={phased:true,walk,block,build:(kit,lot)=>lot.facade()}
   if(window.CityDoorCut?.(k,b,shop,[1060371])?.length){
      this.ignoreBins=shop.ignoreBins
      this.walk=shop.walk;this.block=shop.block
      this.build=(kit,lot,lod)=>build(kit,lot,lod,shop)
   }
}
function approach(x,z,collision){
 if(!layout||abs(x)>120||abs(z)>80)return collision?false:null
 if(collision)for(let [i,[u,v,w,yaw]] of gates.entries()){
   if(abs(x-u)>4.35||abs(z-v)>4.35)continue
   const [a,d]=local(x,z,u,v,yaw)
   if(gateOpen.has(i)){
      const limit=(w*.26-.391)+d*.107
      if(abs(a)<w*.26-.513&&d<.214&&d>-.26*w&&abs(abs(a)-limit)<.144)return true
      if(abs(a)<w*.26-.437)continue
   }
   if(abs(a)<w/2+.021&&abs(d)<(abs(abs(a)-w*.259)<.524?.56:.18))return true
 }
 if(collision&&(abs(z)<4||abs(z)>74))for(let q of layout.yards)if(abs(x-q.x)<q.w*.5&&abs(z-q.z)<.146)return true
 const apron=!collision&&walks.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)?flagY:null
 if(abs(abs(z)-39.53)>13.19||abs(abs(z)-39.53)<6.99||x>94||x< -106)return collision?false:apron
 for(const o of layout.houses){
   if(abs(x-o.x)>o.w*.5+.1||abs(z-o.z)>3.81)continue
   const [a,d]=local(x,z,o.x,o.z,o.yaw)
   if(abs(a)>o.w*.5+.01||d<-.013||d>max(o.flight+.153,2.12))continue
   if(abs(a-o.entry)<o.width*.5-.072&&d<=o.flight+.15)return collision?false:max(apron??0,o.landing*min(1,max(0,(o.flight-d)/(o.flight-.872))))
   if(collision&&(d<o.flight+.037&&abs(a-o.entry)<o.width*.5+.03||abs(a-o.entry)>=o.width*.5+.03&&d<2.071))return true
 }
 return collision?false:apron
}
const walk=(x,z)=>approach(x,z,false),block=(x,z)=>approach(x,z,true)
function phases(k,...steps){
 if(k.phases)k.phases(...steps)
 else for(const phase of steps)phase()
}
function materials(k,near){
 // Painting belongs to this build until the last stripe has completed.
 // A cancelled near model must not leave a partially drawn atlas behind.
 const T=k.T,m={...k.shared.strivers}
 const tex=(key,w,h,f,extra={})=>{
    if(m[key])return m[key]
    const map=k.tex(w,h,g=>{
       const part=()=>f(g,w,h)
       Object.defineProperty(part,'name',{value:'Strivers '+key})
       phases(k,part)
    },true)
    return m[key]=new T.MeshStandardMaterial({roughness:.77,map,...extra})
 }
 const loop=(g,x,y,r,fill)=>{
    g.beginPath();g.arc(x,y,r,0,2*pi)
    if(fill){g.fillStyle=fill;g.fill()}else g.stroke()
 }
 const pane=(g,x,y,W,H,paint)=>{
    g.save();g.translate(x,y)
    const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    paint(fill)
    g.restore()
 }
 tex('glass',768,640,(g,w,h)=>{
    const rnd=k.rng(1893)
    for(let j=0;j<20;j++)pane(g,j%5*152,floor(j/5)*160,152,160,fill=>{
       const i=j%5,p=j>=15?'#ded3b8':j>=10?'#302720':j>=5?'#324543':'#272623'
       const sky=g.createLinearGradient(0,12,19,159)
       sky.addColorStop(0,'#97acb5');sky.addColorStop(.44,'#505d66');sky.addColorStop(1,'#232427')
       fill(0,0,152,160,sky)
       for(let t=0;t<6;t++){
          const a=32*t,b=52+rnd()*56
          fill(a,b,32,160-b,'#27171761')
          for(let q=0;q<3;q++)fill(a+9,b+5+17*q,11,11,'#a68b6856')
       }
       if(i===3||i===1){
          const v=21+floor(rnd()*78)
          fill(0,0,152,v,'#bbb194c7')
          for(let y=6;y<v;y+=4)fill(0,y,152,1,'#231e1c74')
       }
       if(i===4||i===2){
          for(let t=0;t<8;t++)fill(t*3,0,4,156,'#d9d3b531')
          for(let t=0;t<8;t++)fill(125+t*3,0,4,156,'#c6c3ad49')
       }
       for(let q=0;q<67;q++){
          const x=10+rnd()*142,y=43+89*rnd()
          loop(g,x,y,rnd()*12,q%2?'#39503128':'#29352221')
       }
       if(i===0||i===3)fill(75,0,4,160,p)
       if(j<5){fill(0,41,152,3,p);fill(0,119,152,3,p)}
       fill(0,76,152,7,p)
       for(let [c,t] of [['#151210',11],[p,8],['#47392f',3]]){
          for(let x of [0,152-t])fill(x,0,t,160,c)
          for(let y of [0,160-t])fill(0,y,152,t,c)
       }
       fill(10,11,3,134,'#b4b9ad58');fill(8,8,134,5,'#00000035')
    })
 },{roughness:.36})
 if(!near){phases(k,function cacheWindows(){(k.shared.strivers??={}).glass=m.glass});return m}
 const mason=tex('brick',512,512,(g,w,h)=>{
    const rnd=k.rng(1975),d=g.createImageData(w,h)
    const vals=Array.from({length:24*61},()=>rnd()**2*46)
    for(let start=0;start<w;start+=64)phases(k,function masonry(){
     for(let i=start;i<start+64;i++){
       const drip=cos(i*.061)*6+9*rnd()
       for(let j=0;j<h;j++){
         const v=j/h*61,u=i/w*24+.5*(floor(v)%2),grout=min(v%1*8.39,u%1*21.34)
         const base=grout<.7?178:grout<1.16?253:246-vals[floor(v)*24+floor(u)%24]
         const f=base+(rnd()-.5)*27-drip*(.63+sin(j*.01227)*.37),q=4*(j*w+i)
         d.data[q]=d.data[q+1]=d.data[q+2]=f;d.data[q+3]=255
       }
     }
     if(start+64>=w)g.putImageData(d,0,0)
    })
 },{vertexColors:true})
 mason.map.wrapS=mason.map.wrapT=T.RepeatWrapping
 const carved=tex('trim',512,512,g=>{
    const rnd=k.rng(1892)
    for(let j=0;j<4;j++)phases(k,function relief(){pane(g,0,j*128,512,128,fill=>{
       fill(0,0,512,128,'#dcdcd9')
       for(let i=0;i<4300;i++)fill(rnd()*512,rnd()*128,.6+rnd()*3,.4+rnd()*4,i%2?'#0000001d':'#fffef125')
       if(!j){
          for(let x=0;x<512;x+=32){fill(x,16,28,92,'#6f6b66');fill(x+2,18,24,81,'#fffffa')}
       }else if(j===1){
          for(let i=0;i<4;i++){
             const x=i*128
             for(let a of [-1,1]){
                g.beginPath();g.moveTo(x,14+a*4);g.bezierCurveTo(x+31,107+a*4,x+97,107+a*4,x+128,14+a*4)
                g.strokeStyle=a>0?'#918573':'#fffef2';g.lineWidth=9;g.stroke()
             }
             for(let u=0;u<24;u++)loop(g,x+u*5.35,16+70*sin(pi*u/24),5,u%3?'#b7afa0':'#eae4d9')
          }
       }else if(j===2){
          for(let i=0;i<8;i++){
             const x=i*64
             for(let y of [26,97])fill(x,y,64,6,'#968e81')
             fill(x+7,27,50,22,'#faf9f6');fill(x+13,41,38,53,'#fffefd');fill(x+3,78,58,19,'#ece7d9')
          }
       }else{
          {
            const x=64
            loop(g,x,64,59,'#705a45');loop(g,x-2,61,56,'#ebdaba');loop(g,x-2,61,49,'#80644b')
            for(let t=0;t<12;t++)loop(g,x+cos(t*pi/6)*29,64+sin(t*pi/6)*29,12,t%2?'#c1a47d':'#e2cead')
            loop(g,x,64,19,'#efddb7')
          }
          // The rosette occupies the first 128 texels. Use the remaining
          // strip for transom glass, and the meander on the impost blocks.
          const sky=g.createLinearGradient(0,3,0,127)
          sky.addColorStop(0,'#929892');sky.addColorStop(.36,'#586364')
          sky.addColorStop(.76,'#27282a');sky.addColorStop(1,'#413632')
          fill(128,0,256,128,sky)
          for(let j=0;j<14;j++){
             const u=128+j*18,v=43+rnd()*38
             fill(u,v,18,128-v,'#221e20aa')
             for(let t=0;t<4;t++)fill(u+5,v+6+t*17,7,11,'#b59f8a33')
          }
          for(let r of [121,116,106,44,36]){
             g.strokeStyle='#2c241c';g.lineWidth=r>38?5:3
             loop(g,256,127,r)
             g.strokeStyle='#c1a476';g.lineWidth=1.7
             loop(g,256,126,r-2)
          }
          for(let j=0;j<12;j++)loop(g,256+cos((j+.5)*pi/12)*98,127-sin((j+.5)*pi/12)*98,4,'#b4976d')
          fill(384,0,128,128,'#b5aaa0')
          for(let y of [11,66])for(let i=0;i<3;i++){
             const l=384+42*i
             for(let v of [3,0]){
                g.lineWidth=7;g.strokeStyle=v?'#786e64':'#fffbf4'
                g.beginPath();g.moveTo(l,y+v+41);g.lineTo(l,y+v+4);g.lineTo(l+32,y+v+4)
                g.lineTo(l+32,y+v+29);g.lineTo(l+15,y+v+29);g.lineTo(l+15,y+v+17)
                g.stroke()
             }
          }
       }
    })})
 },{vertexColors:true})
 carved.map.wrapS=T.RepeatWrapping
 const bars=tex('bars',512,768,g=>{
   for(let j=0;j<3;j++)pane(g,0,j*256,512,256,fill=>{
      g.strokeStyle='#1a1a1a';g.lineCap='round'
      for(let x=0;x<512;x+=128){
         for(let a of [0,64])fill(x+a,0,6,256,'#212122')
         if(j===2)continue
         g.lineWidth=5.6
         for(let y of [29,225]){
            for(let t of [16,48,80,112])loop(g,x+t,y,13)
         }
         const y1=j?131:89
         for(let t of S){
            g.beginPath();g.moveTo(x+64,32);g.bezierCurveTo(x+64+t*64,77,x+64+t*27,120,x+64+t*25,128)
            g.bezierCurveTo(x+64+t*16,157,x+64+t*77,177,x+64,218)
            g.stroke()
            for(let q of S)loop(g,x+64+t*(j?18:43),y1+q*(j?42:8),j?14:9)
         }
         loop(g,x+64,129,18)
      }
      for(let y of [1,46,206,251])fill(0,y,512,5,'#171718')
   })
 },{alphaTest:.347,side:T.DoubleSide})
 bars.map.wrapS=T.RepeatWrapping
 tex('door',1024,512,g=>{
    for(let j=0;j<8;j++)pane(g,j*128,0,128,512,fill=>{
       const wood='#'+paint[j].toString(16)
       const dr=k.rng(18470+j)
       fill(0,0,128,512,wood)
       for(let i=0;i<2;i++){
          const x=8+i*59
          for(let [y,h] of [[12,52],[73,232],[321,146],[473,25]]){
             fill(x,y,54,h,'#1d1714')
             fill(x+2,y+2,48,h-4,'#ad8455')
             fill(x+3,y+3,47,h-5,wood)
             if(y===73||!j&&y===12){
                const a=g.createLinearGradient(0,83,23,212)
                a.addColorStop(0,'#7b7e79');a.addColorStop(.88,'#16222a')
                fill(x+7,y+12,39,h-22,a)
                g.lineWidth=1.4;g.strokeStyle='#332514'
                for(let n=0;n<6;n++)loop(g,x+26,y+32+29*n,15)
                fill(x+24,y+11,4,h-21,'#182020')
             }else fill(x+9,y+14,35,max(2,h-31),'#00000027')
          }
       }
       for(let i=0;i<615;i++)fill(dr()*128,dr()*512,.5+1.1*dr(),3+dr()*63,i%2?'#ffd79712':'#160e131a')
       fill(11,498,108,9,'#896544')
       fill(128*.5-1,66,2,446,'#160c07')
       for(let x of [7,65])for(let y of [66,310,467]){
          fill(x,y,55,4,'#120b0657');fill(x,y+4,55,1.4,'#f2dbb440')
       }
    })
 })
 tex('type',1024,640,(g,w,h)=>{
    g.textAlign='center'
    for(let j=0;j<80;j++){
       const x=j%10*102+51,y=floor(j/10)*58
       g.fillStyle='#2e211c';g.fillRect(x-51,y,102,58)
       g.font='bold 40px Georgia';g.fillStyle='#e9ce91';g.fillText(String(j+200),x,y+42)
    }
    pane(g,0,467,1024,173,fill=>{
       fill(0,0,1024,173,'#c6bca4')
       g.font='bold 57px Arial';g.fillStyle='#282326';g.fillText('PRIVATE ROAD',256,77)
       g.font='31px Arial';g.fillText('W A L K   Y O U R   H O R S E S',256,125,442)
       for(let j=0;j<2;j++){
          let x=640+j*256
          g.font='bold 26px Georgia';g.fillText('GATE NUMBER',x,56)
          g.font='bold 76px Georgia';g.fillText(j?'12':'6',x,132)
       }
    })
 })
 tex('foliage',768,512,(g,w,h)=>{
    const rnd=k.rng(245)
    for(let i=0;i<6;i++)phases(k,function shrubs(){pane(g,i%3*256,floor(i/3)*256,256,256,()=>{
       g.save();g.beginPath();g.rect(0,0,256,256);g.clip()
       for(let t=0;t<900;t++){
          const r=Math.sqrt(rnd()),a=rnd()*pi*2,x=127+r*cos(a)*122,y=143+r*sin(a)*104
          if(i>2&&y>214)continue
          g.save();g.translate(x,y);g.rotate(a+rnd()*3)
          const col=19+floor(rnd()*44+max(0,(162-y))*.317)
          g.fillStyle='rgb('+floor(col*.74)+','+col+','+floor(col*.36)+')'
          g.beginPath();g.ellipse(0,0,6+rnd()*8,3+rnd()*3,0,0,2*pi);g.fill()
          g.restore()
       }
       if(i>=3)for(let a=0;a<41;a++){
         const x=rnd()*207+23,y=61+rnd()*95
         for(let j=0;j<5;j++)loop(g,x+cos(j*1.26)*6,y+sin(j*1.26)*6,5,['#a8243a','#da5d7c','#ece4b4'][i-3])
         loop(g,x,y,3,'#f5c980')
       }
       g.restore()
    })})
 },{side:T.DoubleSide,alphaTest:.45})
 const timber=tex('timber',384,256,g=>{
    const rnd=k.rng(1911)
    for(let i=0;i<24;i++){
       const x=i*16
       let grey=floor(149+rnd()*83)
       g.fillStyle='rgb('+grey+','+grey+','+grey+')';g.fillRect(x,0,16,256)
       g.fillStyle='#29201c';g.fillRect(x,0,1.6,256)
       for(let j=0;j<42;j++){
          g.fillStyle=j%2?'#eeeeee20':'#201d231f'
          g.fillRect(x+2+rnd()*13,rnd()*207,.47+rnd(),28+rnd()*79)
       }
       for(let y of [23,118,226])loop(g,x+8,y,1.8,'#242424')
    }
 },{side:T.DoubleSide,vertexColors:true})
 timber.map.wrapS=T.RepeatWrapping
 m.contact??=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:k.tex(8,64,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h)
    ;[.62,.32,.11,.035,0].forEach((a,i)=>grad.addColorStop(i/4,'rgba(29,21,17,'+a+')'))
    g.fillStyle=grad;g.fillRect(0,0,w,h)
 })})
 m.light??=new T.MeshBasicMaterial({color:0xffd28b})
 phases(k,function cacheMaterials(){k.shared.strivers=m})
 return m
}
function build(k,b,lod=0,shop=null){
 const {T,group:G,plane:P,box:B,rod:R}=k,near=lod===0,far=lod===2
 const data=plan(b),m=far?{}:materials(k,near),rnd=k.rng(246),tint=new T.Color()
 let dressed
 if(near)phases(k,function cutStone(){dressed=window.UptownDetail(k)})
 let houseKey=0
 const shaded=(color,f)=>tint.setHex(color).multiplyScalar(f).getHex()
 // k.add copies the attributes immediately. Reuse one patch per layer
 // for the many narrow lintel faces and sloped rail panels.
 const crest=new T.CircleGeometry(.5,8)
 const fan=new T.CircleGeometry(.599,14,0,pi).scale(1,.936,1)
 const stamp=new T.Matrix4()
 const jewel=new T.OctahedronGeometry(1)
 for(const g of [crest,fan]){
    const uv=g.attributes.uv
    for(let j=0;j<uv.count;j++)uv.setXY(j,g===crest?.014+.222*uv.getX(j):.254+.49*uv.getX(j),
                                            g===crest?.014+.223*uv.getY(j):.004+(uv.getY(j)-.5)*.478)
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(uv.count*3),3))
 }
 const patches=Array.from({length:3},(_,i)=>{
    const g=new T.BufferGeometry();g.setIndex([0,1,2,0,2,3])
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(12),3))
    if(i)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(8),2))
    if(i===2)g.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
    return g
 })
 function quad(points,c,u=0,v=0,U=1,V=1,color){
    const g=patches[color?2:c?.isMaterial?1:0],{position,uv,color:col}=g.attributes
    if(color)tint.setHex(color)
    for(let i=0;i<4;i++){
       position.setXYZ(i,...points[i])
       if(uv)uv.setXY(i,(i===1||i===2)?U:u,i<2?v:V)
       if(col)col.setXYZ(i,tint.r,tint.g,tint.b)
    }
    g.computeVertexNormals()
    k.add(g,c)
 }
 function panel(x,y,z,w,h,c,u,v,U,V,color){
    quad([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],c,u,v,U,V,color)
 }
 function ledge(x,y,z,w,h,d,c){
    P(x,y,z,w,h,c)
    P(x,y+h*.5,z-d*.5,w,d,c,0,-H)
    P(x,y-h*.5,z-d*.5,w,d,c,0,H)
    for(let s of S)P(x+s*w/2,y,z-d*.5,d,h,c,s*H)
 }
 function trim(x,y,z,w,h,c,index,count){
    if(index===3){
       const a=crest.attributes.color
       tint.setHex(c)
       for(let j=0;j<a.count;j++)a.setXYZ(j,tint.r,tint.g,tint.b)
       k.add(crest,m.trim,stamp.makeScale(w,h,1).setPosition(x,y,z))
       return
    }
    panel(x,y,z,w,h,m.trim,0,.75-index*.25+.003,count,1-index*.25-.003,c)
 }
 function fence(x,y,z,w,h,index=0){
    panel(x,y,z,w,h,m.bars,0,(2-index)/3+.002,max(1,Math.round(w/.73)),(3-index)/3-.002)
 }
 function leaf(x,y,z,w,h,floral=false){
    const n=floor(rnd()*3)+(floral?3:0),u=(n%3)/3,v=n>=3?0:.5
    panel(x,y,z,w,h,m.foliage,u+.002,v+.003,u+.331,v+.497)
 }
 function pane(x,y,z,w,h,i){
    const n=i*5+floor(rnd()*5),u=n%5*152/768,v=1-(floor(n/5)+1)/4
    panel(x,y,z,w,h,m.glass,u+.002,v+.002,u+150/768,v+.246)
 }
 function arch(x,y,z,w,h,border,c){
    const xy=(q,t)=>[x+cos(q*pi/10)*(w/2+t),y+sin(q*pi/10)*(h+t),z]
    for(let j=0;j<10;j++)quad([xy(j,border),xy(j+1,border),xy(j+1,0),xy(j,0)],c)
 }
 function crown(x,y,z,w,c){
    quad([[x-w*.51,y,z],[x+w*.51,y,z],[x+w*.637,y+.262,z],[x-w*.637,y+.262,z]],c)
    quad([[x-.082,y-.035,z+.023],[x+.082,y-.035,z+.023],[x+.136,y+.416,z+.023],[x-.136,y+.416,z+.023]],shaded(c,1.12))
 }
 function surface(p,h,c,flat=0){
    const [x,z,X,Z]=extents(p)
    if(!near){B((x+X)*.5,h*.5,(z+Z)*.5,X-x,h,Z-z,c);return}
    k.add(new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-H).translate(0,h,0),flat?roof:shaded(0x847f75,.61+rnd()*.57))
    const area=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
    for(let j=0;j<p.length;j++){
       const a=p[j],d=p[(j+1)%p.length]
       const dx=d[0]-a[0],dz=d[1]-a[1],w=hypot(dx,dz)
       if(w<.005)continue
       G((a[0]+d[0])/2,0,(a[1]+d[1])/2,-atan2(dz,dx)+(area>0?pi:0),()=>{
          panel(0,h*.5-.111,0,w,h+.222,m.brick,0,0,w/4.82,h/4.82,c)
       })
    }
 }
 function balcony(x,y,width,d,c){
    ledge(x,y-.041,d,width,.131,d,c)
    fence(x,y+.456,d-.011,width,.851,0)
    for(let s of S){
       const X=x+s*(width*.5-.056)
       G(X,0,d/2,s*H,()=>fence(0,y+.44,0,d,.861,1))
       B(X,y+.409,d,.049,.938,.06,iron)
       if(!k.eco){
          dressed.block(X,y-.166,d-.043,.127,.118,d-.112,c)
          const D=d-.175
          for(let t of S){
             const A=X+t*.064
             quad([[A,y-.202,D],[A,y-.396,.075],[A,y-.198,.075],[A,y-.202,D]],shaded(c,t<0?.57:.72))
          }
          quad([[X-.064,y-.395,.075],[X+.064,y-.395,.075],[X+.064,y-.202,D],[X-.064,y-.202,D]],c)
       }else P(X,y-.176,d-.16,.136,.369,c)
    }
    B(x,y+.885,d,width,.061,.056,iron)
 }
 function sash(x,y,w,h,row,type=0){
    const c=matRow[row],Z=.091,top=y+h/2,lo=y-h/2
    if(!near){pane(x,y,Z,w,h,row===0?1:row===3?0:1);return}
    const k0=houseKey+Math.round(x*31+y*127)
    dressed.boxwood(x,y,Z,w,h,k0,row===3?0x332521:0x242625)
    dressed.block(x,lo-.039,.159,w+.219,.094,.139,c,false)
    if(y<5.1){
       for(let s of S)P(x+s*(w*.5+.012),y,.098,.089,h+.064,shaded(c,.63),H*s)
       if(type!==3&&k0%6===1){
          dressed.block(x,lo+.078,.323,w*.826,.156,.178,0x5e4936)
          leaf(x,lo+.197,.262,w*.931,.413,true)
       }
    }
    if(type===2){
       for(let s of S)P(x+s*(w*.5+.062),y,.119,.135,h+.168,c)
       ledge(x,top+.114,.205,w+.423,.213,.168,c)
       return
    }
    if(row===3){
       for(let s of S)P(x+s*(w*.5+.047),y,.118,.119,h+.158,c)
       crown(x,top+.012,.135,w+.173,c)
    }else if(type===0)crown(x,top-.008,.148,w+.025,c)
    else P(x,top+.093,.144,w+.168,.17,c)
    if(type===3)fence(x,y-.073,.189,w,h-.188,2)
 }
 // A fanlight over a recessed double leaf. Individual terra-cotta
 // voussoirs wrap back into the soffit, visible when ascending a stoop.
 function fanlight(x,y,c,no){
    fan.attributes.color.array.fill(no%3?.81:1.26)
    k.add(fan,m.trim,stamp.makeTranslation(x,y,.135))
    const ring=(i,r,z)=>[x+cos(pi*i/11)*(.582+r),y+sin(pi*i/11)*(.538+r),z]
    if(!k.eco)for(let i=0;i<11;i++){
       const z=.22+(i%2)*.013
       quad([ring(i,.143,z),ring(i+1,.143,z),ring(i+1,0,z),ring(i,0,z)],shaded(c,[.95,1.09,1,.85][i%4]))
       quad([ring(i,0,z),ring(i+1,0,z),ring(i+1,0,.121),ring(i,0,.121)],shaded(c,.57))
       quad([ring(i,.143,.013),ring(i+1,.143,.013),ring(i+1,.143,z),ring(i,.143,z)],c)
    }
    else arch(x,y,.211,1.164,.538,.143,c)
    dressed.radial(x,y+.012,.152,.553,.513,no%3?0x8d7855:0x45362e,6)
    dressed.block(x,y+.665,.283,.149,.429,.139,c)
    if(!k.eco){
       dressed.block(x,y+.79,.318,.189,.069,.085,c)
       dressed.face(x,y+.624,.294,.097,.214,shaded(c,.64))
       P(x,y+.637,.298,.057,.171,c)
    }
    P(x,y-.022,.159,1.204,.067,bronze)
    for(let a of S){
       const X=x+a*.649
       dressed.block(X,y,.255,.286,.151,.22,c)
       panel(X,y,.261,.244,.1,m.trim,.756,.128,.997,.239,c)
    }
 }
 function joinery(x,y,h,c,no){
    const bright=shaded(c,1.73),dark=shaded(c,.48),brass=no%5?0xb68849:0xa2a59f
    const bar=(u,v,d,w,t,c)=>P(x+u,y+v*h,d,w,t*h,c)
    for(let s of S){
       const X=s*.267
       if(no%4===1||no%5===0){
          dressed.glass(x+X,y+h*.632,.098,.358,.414*h,no*17+s,false)
          bar(X,.633,.107,.019,.422,c)
       }
       // Worn bevel and narrow lipping below the tall glass.
       bar(X,.231,.099,.424,.255,dark)
       bar(X,.226,.104,.411,.245,bright)
       bar(X,.227,.108,.377,.229,c)
       bar(X,.367,.112,.447,.012,bright)
       bar(X,.855,.114,.45,.008,dark)
       bar(X,.384,.119,.445,.017,c)
       if(!k.eco)B(x+X,y+.373*h,.113,.456,.025,.053,c)
    }
    if(!k.eco){
       B(x,y+.43*h,.114,.043,h*.846,.044,c)
       B(x,y+.864*h,.118,1.094,.042,.054,dark)
       P(x-.004,y+.443*h,.138,.012,h*.821,bright)
    }
    const hinge=no%3===0?-1:1
    const X=x+hinge*.123
    P(X,y+1.088,.124,.078,.308,brass)
    P(X,y+1.091,.129,.057,.286,0x624a2f)
    if(!k.eco){
       B(X,y+1.09,.204,.036,.235,.035,brass)
       for(let a of S)B(X,y+1.09+.094*a,.164,.031,.031,.09,bronze)
    }else P(X,y+1.09,.132,.031,.248,brass)
    P(x-.257*hinge,y+.719,.131,.286,.071,brass)
    P(x-.257*hinge,y+.713,.136,.234,.026,ink)
    if(no%3!==0)P(x,y+.064,.138,1.055,.092,0x967342)
 }
 function frontDoor(o){
    const {no,w,entry:x,row,landing:y}=o,c=matRow[row],Z=.183
    const arched=row===2||row===1||no===233&&row===0
    const h=row===0?2.581:row===3?2.873:2.418
    if(!near){P(x,y+h*.5,.168,1.302,h,doorwood);return}
    const u=floor(rnd()*8)/8
    panel(x,y+h*.5,.093,1.161,h,m.door,u+.001,.002,u+.124,.998)
    joinery(x,y,h,paint[u*8],no)
    for(let s of S){
       dressed.face(x+s*.625,y+h*.5,Z,.133,h+.053,c)
       P(x+s*.562,y+h*.5,.121,.126,h,shaded(c,.49),-s*H)
       P(x+s*.69,y+h*.5,.092,.182,h,c,s*H)
       P(x+s*.594,y+h*.5,Z+.006,.017,h-.061,shaded(c,.61))
       if(!k.eco)for(let j=1;j<7;j++)P(x+s*.643,y+j*h/7,Z+.008,.084,.009,shaded(c,.376))
    }
    if(arched)fanlight(x,y+h,c,no)
    else crown(x,y+h,.212,1.374,c)
    const N=no-200,X=N%10*102/1024,V=1-(floor(N/10)+1)*58/640
    panel(x,y+h-.196,.154,.383,.19,m.type,X+.002,V+.003,X+.098,V+.087)
    if(arched){
       for(let s of S)dressed.block(x+s*.621,y+.097,.241,.197,.209,.179,c)
    }
    // Sidelight housing, bell and narrow glazed panel in the original leaf.
    P(x+o.s*.637,y+1.124,.207,.085,.244,iron)
    for(let i=0;i<=1;i++)P(x+o.s*.637,y+1.176-i*.105,.212,.059,.024,0xbba473)
    const X1=x-o.s*.83
    B(X1,y+1.994,.175,.149,.284,.181,iron)
    P(X1,y+1.981,.276,.097,.184,m.light)
    if(!k.eco){
       dressed.block(X1,y+2.115,.295,.182,.037,.243,iron)
       P(X1,y+1.981,.281,.012,.19,bronze)
       P(X1,y+1.997,.282,.104,.011,bronze)
    }
    if(row===0&&no===233){
       P(0,1.539,.273,w-.318,3.051,ink)
       for(let j=-1;j<=1;j++){
          P(j*1.732,1.332,.306,1.525,2.524,ink)
          for(let s of S)B(j*1.732+s*.785,1.461,.393,.203,2.919,.411,c)
       }
       panel(-1.701,1.419,.352,1.329,2.384,m.door,.375,.011,.499,.993)
       arch(0,2.523,.625,1.367,.527,.173,c)
       for(let t of S)P(t*1.757,2.819,.611,1.786,.509,c)
       P(0,3.181,.613,w,.284,c)
       pane(1.726,1.691,.349,1.11,1.793,1)
       panel(-.027,1.367,.347,1.311,2.329,m.door,.001,.011,.124,.992)
    }else if(row===0){
       ledge(x,y+h+.344,.603,1.746,.114,.612,iron)
       for(let s of S)P(x+s*.655,y+h+.189,.315,.633,.037,ink,H,0,-.45)
    }
 }
 function stoop(o){
    const {entry:x,width:w,flight:d,landing:h,row,s}=o,c=matRow[row],depth=d-.872,n=row===0?3:row===3?9:10
    if(!near){B(x,h*.417,d*.5,w,h*.16,d*1.087,c,0,.48);return}
    const rise=h/n,run=depth/n
    dressed.block(x,h-.104,.872,w,.208,.872,c)
    P(x,h*.446,.904,w,.884*h,shaded(c,.69))
    for(let j=0;j<n;j++){
       const z=d-run*j,y=(j+1)*rise
       dressed.step(x,y,z,w,rise,run,c,j+o.no,j===0?.374:0)
    }
    for(let a of S){
       const X=x+a*(w*.5-.043)
       const connected=row===3&&a===s&&o.shared
       // Oblique wrought scrollwork follows the slope, with exposed sandstone side wall.
       const ord=v=>a>0?v:v.reverse()
       // The sloping cheek reaches past the square tread ends. Without
       // this return each step is visibly hollow from the side.
       const u=x+a*(w*.5+.019),v=x+a*(w*.5-.051)
       quad(ord([[u,-.173,d+.026],[u,-.173,.868],[u,h+rise,.868],[u,rise,d+.026]]),shaded(c,.724))
       quad(ord([[u,rise,d+.026],[u,h+rise,.868],[v,h+rise,.868],[v,rise,d+.026]]),shaded(c,1.142))
       quad(ord([[v,-.104,d+.026],[u,-.104,d+.026],[u,rise,d+.026],[v,rise,d+.026]]),c)
       if(connected)continue
       quad([[X,.173,d],[X,h+.174,.87],[X,h+.951,.87],[X,.947,d]],m.bars,0,.334,max(1,n/2),.666)
       G(X,0,.448,H,()=>fence(0,h+.521,0,.918,.907,0))
       for(let [z,y] of [[d,.505],[.879,h+.492]]){
          B(X,y,z,.059,1.027,.066,iron)
          dressed.block(X,y+.488,z+.058,.109,.057,.116,iron)
          if(z===d){
             dressed.block(X,y-.406,z+.084,.161,.26,.172,0x292524)
             dressed.block(X,y-.235,z+.073,.119,.092,.144,0x383531)
             if(!k.eco){
                P(X,y+.031,z+.035,.021,.491,0x48403a)
                dressed.block(X,y+.304,z+.046,.091,.042,.091,0x453d35)
                k.add(jewel,0x36302b,stamp.makeScale(.077,.128,.077).setPosition(X,y+.591,z))
             }
          }
       }
       R(X,.963,d,X,h+.963,.872,.042,iron,k.eco?4:6)
       P(X,h+.967,.441,.898,.071,iron,H)
       if(!k.eco){
          // Polished top strip catches the light over the cast balusters.
          P(X,h+.999,.47,.049,.853,0x46413b,0,-H)
          P(X,h*.5+1.006,(d+.872)*.5,.036,hypot(depth,h),0x49413c,0,atan2(-depth,h))
          const count=row===0?1:4
          for(let j=1;j<count;j++){
             const q=j/count
             P(X,h*q+.56,d-q*depth,.024,.798,0x28292a)
          }
       }
    }
 }
 function garden(o){
    const {w,entry:x,row,s,width:dw}=o
    const span=w-dw-.342,X=-s*(dw*.5+.11),d=1.949
    B(X,.099,1.013,span,.302,d,0x413c2a)
    dressed.block(X,.138,2.026,span+.021,.266,.175,matRow[row])
    P(X,.193,2.031,span,.032,0x685447)
    fence(X,.634,d,span,1.081,row===0?1:2)
    for(let t of S){
       const A=X+t*span/2
       G(A+t*.009,0,d*.5,H,()=>fence(0,.597,0,d,1.021,2))
       P(A,.649,d+.017,.061,1.174,ink)
    }
    P(X,1.162,d+.018,span,.055,ink)
    for(let j=0;j<4;j++){
       const A=X+(j-1.5)*span*.228,Y=.392+.182*rnd(),D=.623+rnd()*.725,W=span*.476,ht=.661+.747*rnd()
       G(A,Y,D,rnd()*.616-.308,()=>{
          leaf(0,0,0,W,ht,j%3===0)
          G(0,0,0,H,()=>leaf(0,0,0,W*.833,ht,false))
       })
    }
    if(o.no%5<2&&row!==0){
       const A=x-s*(dw*.5+.099)
       B(A,o.landing+.125,.988,.33,.327,.352,terra)
       leaf(A,o.landing+.484,.997,.713,.615,true)
    }
    quad([[-w/2,.022,d+1.969],[w/2,.022,d+1.969],[w/2,.022,0],[-w/2,.022,0]],m.contact,0,0,1,1)
 }
 function home(o){
    const {w,h,row,x,z,yaw,s,end,entry,landing,bin,no}=o,c=matRow[row],classic=row===1||row===2
    const a=palette[row],material=a[(no+row)%a.length]
    surface(o.p,h,material)
    houseKey=bin
    G(x,0,z,yaw,()=>{
       const base=row===0?3.319:landing-.052
       if(near)dressed.face(0,base/2-.129,.048,w,base+.258,c,.583,1.13)
       else P(0,base/2,.048,w,base,c)
       if(near){
          ledge(0,base-.045,.156,w,.157,.137,c)
          if(row===0)for(let i=0;i<9;i++)P(0,.266+i*.354,.082,w,.021,0x583f33)
          if(end)for(let j=0;j<19;j++){
             const A=(no===ends[row][0]||no===ends[row][2]?1:-1)*flip[row]
             P(A*(w/2-.154),base+.276+(h-base-.5)*j/19,.077,j%2?.291:.433,.368,c)
          }
       }
       frontDoor(o);stoop(o)
       if(near)garden(o)
       if(classic){
          const win=-s*w*.201
          sash(win,3.477,1.651,2.38,row,3)
          if(near){
             balcony(win,2.256,1.786,.629,c)
             if(no%5===1||no%6===0){dressed.block(win,3.021,.796,1.379,.199,.273,0x53372b);leaf(win,3.111,.738,1.62,.512,true)}
             pane(win,.875,.094,1.2,1.069,1);fence(win,.877,.125,1.189,1.039,2)
          }
          if(end){
             for(let j=-1;j<=1;j++)sash(j*1.094,7.489,j===0?1.165:.767,1.864,row,2)
             if(near){
                ledge(0,8.64,.234,3.622,.179,.21,c)
                arch(0,8.734,.126,1.862,.736,.134,c)
                trim(0,9.082,.174,.461,.452,c,3,.25)
             }
          }else{
             sash(win,7.447,1.691,1.811,row,2)
             sash(entry*.869,7.449,1.061,1.809,row,0)
             if(near){
                arch(win,8.58,.155,1.334,.445,.102,c)
                trim(win,8.819,.169,.469,.479,c,3,.25)
             }
          }
          for(let t of S)sash(t*w*.246,h-2.372,1.116,1.543,row)
       }else if(row===0){
          for(let i=0;i<2;i++)sash(-s*(w*.262-i*w*.259),1.699,.918,1.687,row,3)
          sash(0,4.869,1.489,2.559,row,2)
          for(let s of S){
             sash(s*w*.308,4.927,.684,1.649,row,1)
             sash(s*w*.22,8.582,1.087,1.767,row,2)
             sash(s*w*.22,11.39,1.071,1.473,row,0)
          }
          if(near){
             balcony(0,3.482,1.852,.848,c)
             if(no%4===1){dressed.block(0,4.271,.974,1.438,.168,.217,0x423c36);leaf(0,4.422,.891,1.707,.56,true)}
             ledge(0,7.476,.121,w,.097,.113,c)
             if(end)arch(0,6.342,.217,1.842,.514,.164,c)
             else trim(0,6.789,.217,.573,.574,c,3,.25)
          }
       }else{
          for(let j=0;j<2;j++){
             const A=-s*(w*.325-j*w*.279)
             sash(A,3.49,1.168,2.243,row,0)
             if(near){pane(A,.794,.093,1.036,.846,1);fence(A,.794,.159,1.048,.819,2)}
          }
          for(let j=-1;j<=1;j++){
             sash(j*w*.314,7.15,1.132,1.831,row,0)
             sash(j*w*.314,10.486,1.119,1.504,row,0)
          }
          if(near)ledge(0,9.602,.161,w,.126,.142,c)
       }
       if(!near)return
       const cap=classic?limestone:row===3?brownstone:0x583d31
       ledge(0,h-.317,.377,w+.011,.247,.448,cap)
       trim(0,h-.578,.202,w,.247,cap,0,4)
       trim(0,h-.847,.118,w,.296,c,1,1)
       if(classic){
          trim(0,h+.131,.078,w,.529,limestone,2,2)
          P(0,h+.421,.111,w,.081,limestone)
       }
       B(0,h+.072,-.056,w,.14,.226,cap)
       B(.337*s,h+.274,-8.211,1.119,.578,1.34,ash)
       B(.337*s,h+.581,-8.211,1.286,.083,1.512,roof)
       if(no%3===1)B(-s*w*.423,h+.784,-11,.649,1.616,.967,material)
       B(w/2-.063,h+.142,-7.67,.144,.299,15.12,ash)
    })
 }
 function perimeter(p,fn){
    const area=p.reduce((a,[x,z],i)=>a+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0)
    for(let i=0;i<p.length;i++){
       const a=p[i],d=p[(i+1)%p.length],dx=d[0]-a[0],dz=d[1]-a[1],w=hypot(dx,dz)
       if(w<1.34)continue
       const x=(a[0]+d[0])*.5,z=(a[1]+d[1])*.5,yaw=-atan2(dz,dx)+(area>0?pi:0)
       G(x,0,z,yaw,()=>fn(w,sin(yaw),cos(yaw),x,z))
    }
 }
 function back(o){
    const {p,row,h,end,no}=o,c=matRow[row]
    perimeter(p,(w,X,Z,x,z)=>{
       const rear=Z*flip[row]<-.94,side=abs(X)>.94&&end
       if(!rear&&!side||w<1.911)return
       const n=side?max(1,floor(w/4)):max(1,Math.round(w/2.37)),d=w/n
       for(let j=0;j<n;j++){
          const x=d*(j+.5-n/2)
          for(let l=0;l<4;l++){
             let y=(l+.5)*h/4
             if(side&&l===0)continue
             if(near&&l===0&&j===0&&rear)panel(x,1.279,.033,1.017,2.39,m.door,0,0,.123,1)
             else{
                pane(x,y,.028,min(d*.659,1.124),l?1.579:1.38,1)
                if(near)P(x,y-.841,.061,1.24,.114,c)
             }
          }
       }
       if(!near)return
       B(0,h+.052,-.011,w,.21,.31,c)
       if(w>3.7){
          B(-w/2+.131,h*.487,.078,.061,h*.978,.086,ash)
          if(rear&&no%4===0){
             B(0,3.342,.58,w-.129,.197,1.191,bronze)
             fence(0,3.947,1.162,w-.171,1.013,1)
             for(let s of S)B(s*(w/2-.144),1.691,1.031,.087,3.391,.119,iron)
          }
       }
       if(side){
          P(0,.952,.023,w,1.997,c)
          P(0,2.038,.079,w,.176,limestone)
          if(w>4.92)for(let j=0;j<7;j++){
             const x=(j-3)*w*.102,h=1.49+rnd()*2.74
             P(x,h*.283,.107,.121,h*.693,bronze)
             leaf(x,h*.386,.133,2.421,h)
             leaf(x-.208,.489,.144,2.064,1.509)
          }
          P(0,h-.183,.128,w,.283,c)
       }
    })
 }
 function edge(bin,no,h){
    const p=data.polys[bin];if(!p)return
    const [x,z,X,Z]=extents(p),west=x<0
    const row=z<-39?0:z<0?1:z<40?2:3,c=matRow[row],n=row===1||row===2?5:4
    surface(p,h,palette[row][1])
    if(far)return
    perimeter(p,(w,nx,nz,u,v)=>{
       if(w<3.623||abs(nx)>.95&&nx*(west?-1:1)<0)return
       const shop=abs(nx)>.95||w>10&&nz*flip[row]>.97&&row===0
       const count=max(2,Math.round(w/2.397)),dx=w/count,dh=(h-3.681)/(n-1)
       for(let j=0;j<count;j++){
          const x=(j+.5-count/2)*dx
          for(let i=1;i<n;i++){
             const y=3.401+dh*(i-.5)
             pane(x,y,.056,min(dx*.65,1.231),1.674,1)
             if(near){
                P(x,y-.882,.086,1.371,.126,c)
                if(i+1===n)crown(x,y+.849,.096,1.121,c)
             }
          }
          if(shop){
             pane(x,1.44,.121,dx-.176,2.711,2)
             if(near){
                B(x-dx/2+.074,1.631,.135,.137,3.291,.277,c)
                B(x,2.817,.183,dx,.119,.347,iron)
             }
          }else if(j===floor(count/2)){
             if(near){
                panel(x,1.561,.074,1.521,2.867,m.door,.249,.003,.374,.999)
                ledge(x,3.078,.373,1.878,.206,.422,c)
                for(let s of S)P(x+s*.851,1.518,.112,.172,2.963,c)
                B(x,.077,.451,1.834,.172,.912,limestone)
             }
          }else pane(x,1.815,.107,1.296,1.918,0)
       }
       P(0,3.294,.094,w,.686,shop?0x39322e:c)
       if(near){
          ledge(0,h-.137,.302,w,.323,.467,c)
          trim(0,h-.463,.177,w,.298,c,1,Math.round(w/5.6))
          if(shop){
             B(0,3.466,.323,w,.437,.981,no%2?0x245242:0x472525,0,.184)
             P(0,.299,.122,w,.317,stoneTone)
          }
       }
    })
 }
 const stoneTone=0x8c8072
 function garage(bin){
    const p=data.polys[bin];if(!p)return
    const [x,z,X,Z]=extents(p),h=2.691+(bin%7)*.171,c=[0x854f37,0x995538,0xaa8455,0x94613e][bin%4]
    surface(p,h,c,true)
    if(!near)return
    const reverse=(z+Z)/2<-35||(z+Z)/2>0&&(z+Z)/2<35
    perimeter(p,(w,nx,nz)=>{
       if(nz*(reverse?-1:1)<.9||w<2.04)return
       const W=min(4.02,w-.364),col=[0x514737,0x69553f,0x435244,0x6a695f,0xab9980][bin%5]
       P(0,1.204,.037,W,2.459,col)
       for(let j=0;j<6;j++)P(0,.277+j*.347,.044,W-.104,.028,iron)
       for(let t of S)P(W*.51*t,1.204,.079,.114,2.557,ink)
       B(0,2.494,.113,W+.244,.213,.253,limestone)
       B(0,h+.051,.014,w+.042,.121,.297,ash)
       if(bin%2)for(let j=-1;j<2;j++)P(W*j*.3,2.143,.069,W*.242,.214,ink)
    })
 }
 function gate([x,z,w,yaw,id],n){
    const d=w*.26,g=d-.391,c=n<2||n===6||n===7?brownstone:limestone
    const ajar=gateOpen.has(n)
    G(x,0,z,yaw,()=>{
       for(let s of S){
          const X=d*s
          B(X,1.768,0,.772,3.523,.889,c)
          B(X,3.627,0,.952,.219,1.042,shaded(c,.68))
          const a=w/2-d-.389
          if(!near)continue
          B(X,.091,.027,.887,.488,.983,c)
          B(X,3.446,0,.883,.147,1.003,c)
          for(let j=0;j<9;j++)P(X,.389+j*.337,.456,.773,.034,0x504237)
          if(id){
             panel(X,1.92,.468,.718,.274,m.type,.002,.001,.497,.269)
             let u=id===6?.5:.75
             panel(X,3.245,.469,.452,.264,m.type,u+.002,.001,u+.246,.269)
          }
          fence(s*(d+a*.5+.389),1.672,0,a,3.238,1)
          for(let j=0;j<3;j++)B(s*(d+.382+j*a*.5),1.672,0,.062,3.416,.078,iron)
          // The open leaf projects inward alongside the passage.
          G(g*s,0,0,ajar?-s*H*.932:0,()=>{
             const X=-s*g*.5
             fence(X,1.591,0,g,3.116,1)
             B(X,3.132,.028,g,.077,.074,iron)
             B(X,.159,.039,g,.092,.071,iron)
             for(let t of [0,1])B(-t*s*g,1.622,.029,.067,3.253,.094,iron)
             arch(X,3.143,.028,g*.821,.182,.037,iron)
             if(!ajar)B(-g*s,.967,.066,.141,.381,.112,bronze)
          })
       }
    })
 }
 function yards(){
    for(const q of data.yards)phases(k,function courtyard(){
       const {x,z,w,row,s,back}=q
       G(x,0,z,s>0?pi:0,()=>{
          const h=1.683+rnd()*.652,color=[0x704732,0x515449,0x673b2d,0x8b5c38][floor(4*rnd())]
          panel(0,h/2-.071,.028,w,h+.201,m.timber,0,0,w*.433,1,color)
          B(0,h+.061,.031,w,.084,.142,iron)
          P(0,.441,.056,w,.054,ink)
          for(let s of S)B(s*(w/2-.045),h/2,.032,.081,h+.183,.143,brownstone)
          for(let i=0;i<3;i++){
             let X=(i-1)*w*.294,Y=h+.277+rnd()*.891,Z=-1-rnd(),Hh=1.511+rnd()*2.871
             G(X,Y,Z,rnd()-.5,()=>{
                leaf(0,0,0,2.482,Hh)
                G(0,0,0,H,()=>leaf(0,0,0,2.413,Hh))
             })
          }
          if(x>0)leaf(w*.353,1.24,.118,w*.331,h+.358)
          const depth=abs(z-back)
          G(w*.5,0,-depth/2,H,()=>panel(0,.911,0,depth,1.863,m.timber,0,0,depth*.42,1,brownstone))
       })
    })
 }
 function forecourt([l,r,a,v]){
    const n=Math.round((r-l)/1.575),m=Math.round((v-a)/1.476)
    const dx=(r-l)/n,dz=(v-a)/m
    B((l+r)*.5,flagY-.112,(a+v)*.5,r-l,.212,v-a,near?0x625e56:0xb3aca1)
    if(!near)return
    for(let i=0;i<n;i+=25)phases(k,function paving(){
       for(let j=i;j<min(i+25,n);j++)for(let t=0;t<m;t++){
          const x=l+dx*(j+.5),z=a+dz*(t+1)
          const col=[0xb7b1a8,0xbdb7ad,0xb9b1a4,0xb5b2ac,0xb8b1a4][(j*17+t*7+j*t)%5]
          dressed.top(x,flagY,z,dx-.012,dz-.013,col)
       }
    })
 }
 G(b.x,0,b.z,b.ry,()=>{
    const count=near?1:far?32:6
    for(let j=0;j<data.houses.length;j+=count)phases(k,function townhouse(){
       for(let o of data.houses.slice(j,j+count)){
          if(far)surface(o.p,o.h,palette[o.row][0])
          else{home(o);back(o)}
       }
    })
    for(let e of avenue){
       if(near&&shop&&e[0]===1060371)continue
       phases(k,function corner(){edge(...e)})
    }
    if(!far){
       for(let j=0;j<garages.length;j+=9)phases(k,function mews(){garages.slice(j,j+9).forEach(garage)})
       phases(k,function ironGates(){gates.forEach(gate)})
       if(near)yards()
       for(let bounds of walks)phases(k,function flaggedWalk(){forecourt(bounds)})
    }
 })
 if(near&&shop)phases(k,function avenueEntrance(){
    // The cut operates on absolute world coordinates under the original
    // terrain frame, while edge() uses the row's rotated survey frame.
    const lot=avenue.find(e=>e[0]===1060371)
    shop.build(k,{...b,facade:()=>G(b.x,0,b.z,b.ry,()=>edge(...lot))},0)
 })
}
window.Landmarks||={}
window.Landmarks.strivers={bins,lon:-73.9435324,lat:40.8181596,north:29,w:240,depth:160,h:17,init,walk,block,build,phased:true,phaseMid:true}
})()

