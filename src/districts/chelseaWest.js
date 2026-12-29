'use strict'
// Chelsea west, Madison Square and the remaining west-side wharf parcels.
// Dimensions in metres. The local axes follow the street grid.
;(()=>{
const {sin,cos,PI,round,floor,max,min,abs,atan2,hypot}=Math
const half=PI/2,S=[-1,1],a=.062,c=cos(a),s=sin(a)
const world=(u,v)=>[u*c+v*s,v*c-u*s],local=(x,z)=>[x*c-z*s,z*c+x*s]
const clamp=(x,l,h)=>max(l,min(h,x)),Y=(x,y)=>(x+y)/2
const warm=0xd8c9ae,ivory=0xe5ddcb,stone=0xb4a696,marble=0xe4e0d5,smoke=0x435159,
      red=0xb13b32,terra=0x9b533c,brick=0x93442d,slate=0x495360,ink=0x242527,iron=0x373835,
      bronze=0x77543a,gold=0xc9a34e,brass=0x9d743f,steel=0x889191,zinc=0xb1b6b3,
      navy=0x223344,glass=0x3e5a6b,dark=0x202329,pine=0x204839,wood=0x542d22,wine=0x74212a
const hotel=1014130,pens=1014583,lunch=1015562,life=1016880,met=1088910,one=1088749,
      court=1016743,park=1017019,rose=1091575,port=1013043,javits=1067973,chapel=1083575
const halls=new Set([1067973,1089474,1083197,1090789])
const midtown=new Set([one,life,met,park,rose,1089831,1087769])
const kahn=1016921,vinoly=1090386
// One High Line, West 17–18 and Eleventh. The two survey contours are
// podium footprints. Above them, two ruled surfaces lean in opposite
// directions. The six corners on each ring and the inclinations are
// approximations from BIG's zoning / cut / ruled-corner diagrams and
// orthographic elevation. Match NYC surveyed heights (incl. headhouses).
// https://big.dk/projects/one-high-line-3358
// https://www.woodsbagot.com/projects/one-high-line/
// Photos by Laurian Ghinitoiu on BIG's site, notably the Little Island
// view, show six large punched bays on the main west face, narrow bays
// at the turning corners, infill bronze frames and pale stone screens.
const hudson=1089807,faena=1090682,highLineIDs=new Set([hudson,faena])
const wharf=1012253
// Pier 57. The city survey owns the shell, single collision footprint,
// lift calls and all floors. A phased companion below supplies detailed
// gardens, shade pavilion, public galleries and stair flights.
// https://www.melk.global/pier57
// https://hudsonriverpark.org/app/uploads/2020/03/Fully_Executed_First_Amendment_to_Lease_Pier_57.pdf#page=21
const marine=-2016.27,landing=-1490.05,pierA=.429,pc=cos(pierA),ps=sin(pierA)
const pierPoint=(u,v)=>[marine+u*pc+v*ps,landing-u*ps+v*pc]
const pierH=15.36,liftFloor=.081,liftU=101.464,liftV=5.32
const pavilionH=6.48,stairU=111.7,stairV=3.91,pierTread=.308,stairRun=15*pierTread
const outsideU=131.8,outsideStep=.3,outsideCount=36,outsideTop=outsideU-outsideStep*outsideCount
const stadiumRise=pavilionH/outsideCount
// Angled limestone curbs surround the west and east grass panels. Gaps
// and pinches line up with the headhouses seen in the 2024 orthophoto.
const gardens57=[
 [[4.49,-5.88],[7.58,-8.94],[10.41,-8.94],[10.41,-11.18],[22.02,-11.18],[26.14,-12.24],[27.74,-12.24],[27.74,-8.42],[44.55,-8.42],[45.81,-6.33],[38.95,-6.32],[33.91,-4.14],[29.87,-4.14],[25.57,-2.76],[17.37,-2.76],[11.91,-1.34],[8.11,-1.34],[4.49,-2.88]],
 [[4.72,4.01],[12.24,1.89],[18.04,-.44],[23.26,-.44],[24.94,-.35],[29.54,-2.97],[36.86,-2.97],[39.67,.17],[44.37,5.31],[44.37,6.23],[34.38,6.23],[32.56,7.73],[20.31,7.73],[17.74,10.03],[12.98,10.03],[10.89,8.21],[4.72,8.21]],
 [[135.98,-5.73],[142.46,-5.73],[147.85,-5.73],[157.46,-5.73],[159.97,-8.09],[168.41,-8.09],[171.98,-11.41],[174.84,-11.41],[174.84,-7.51],[178.89,-7.51],[178.89,-2.98],[173.36,-2.98],[173.36,.29],[184.28,4.78],[184.28,7.29],[170.36,7.29],[168.57,5.66],[164.26,5.66],[164.26,2.62],[158.84,2.62],[152.01,-1.93],[150.43,-5.52],[149.64,-5.34],[151.31,-1.29],[158.54,3.37],[163.8,3.37],[163.8,5.61],[136.67,5.61],[134.31,4.17],[134.31,-1.21]]
]
const shafts57=[[37.81,9.932,21.88],[146.82,9.963,21.83]]
const seats57=[4.15,13.79,20.16,33.08,52.18,65.14,91.004,107.3,129.57,139.61,155.54,175.26,188.083,194.284]
function pierPlan(rows){
 const row=rows?.get(String(wharf))
 if(!row||row[16]?.length)return
 const r=row.slice(),rect=(a,b,d)=>[[a,-d],[a,d],[b,d],[b,-d]].flatMap(t=>pierPoint(...t).map(v=>round(v*100)))
 r[16]=[[1536,r[10],[],0],[1932,rect(219,251,22.73),[],1536]]
 r[2]=7;r[3]=31;r[5]=6;r[6]=374
 rows.set(String(wharf),r)
}
// Standing height selects a flight at the same x,z. Six returns reach
// the park entrance. Each landing has its own cross aisle.
function pierFlights(u,v,h){
 if(u<110.54||u>115.41||v< -2.715||v>5.751)return
 const drop=pierH-liftFloor,up=drop/90,where=clamp((stairV-v)/pierTread,0,15)
 let best=Infinity,y
 for(let j=0;j<3;j++){
    const a=30*j+(u<112.975?Math.ceil(where):30-Math.floor(where))
    const q=liftFloor+up*a,d=abs(q-h)
    if(d<best){best=d;y=q}
 }
 return y
}
function stadiumFloor(u){
 return stadiumRise*clamp(Math.ceil((outsideU-u)/outsideStep),0,outsideCount)
}
function northStep57(u){
 return stadiumRise*clamp(Math.ceil((66.86-u)/outsideStep),0,outsideCount)
}
function lawnFloor57(u,v){
 if((u<3.25||u>46.675&&u<133.7||u>185.4)||abs(v)>14)return 0
 for(let i=u>100?2:0;i<(u>100?3:2);i++){
   const p=gardens57[i]
   if(!CityGeo.contains(p,u,v))continue
   // Continuous transition onto a low seat edge. The west beds meet
   // the existing path at the river end and rise approaching the east.
   if(i===2)return .103
   return .054+.00753*u
 }
 return 0
}
function pierAccess(k,b,site){
 if(b.members[telegraph])fifthClearance(b,site,curb186)
 if(b.members[novelty])fifthClearance(b,site,curb184)
 if(b.members[met])arcadeAccess(k,b,site)
 if(b.members[life]&&window.MadisonLife&&!k.originalPortals?.byBin(String(life)))site.ignoreBins.push(String(life))
 if(!b.members[wharf]||k.originalPortals?.byBin(String(wharf)))return
 const poly=b.members[wharf],base=k.height(b.x,b.z),grade=base+pierH
 site.ignoreBins.push(String(wharf))
 const [X,Z]=pierPoint(liftU,liftV)
 site.pierPath=points=>points.map(([u,v])=>{const [x,z]=pierPoint(u,v);return [x-b.x,z-b.z]})
 const stops={1:[base+liftFloor,'Living Room'],5:[grade,'Rooftop Park'],6:[grade+pavilionH,'Upper terrace']}
 site.lifts=[[1,5],[5,1],[1,6],[6,1],[5,6],[6,5]].map(([fromFloor,toFloor])=>{
   const x=X-b.x,z=Z-b.z,[y]=stops[fromFloor],[H,name]=stops[toFloor]
   return {x,z,y,pier:true,bank:'Pier 57',building:'Pier 57',duration:Math.abs(H-y)>9?5.8:4.4,r:1.073,
      name,landingLabel:stops[fromFloor][1],fromFloor,toFloor,to:{x,z,y:H,yaw:PI-pierA,pitch:-.054,fov:69}}
 })
 function xy(x,z){
   const u=x+b.x-marine,v=z+b.z-landing
   return [u*pc-v*ps,v*pc+u*ps]
 }
 site.walk=(x,z,y)=>{
   const [u,v]=xy(x,z)
   if(u<-.16||u>254.68||v< -18.21||v>61.25)return
   if(u>=110.54&&u<=115.41&&v>= -2.715&&v<=5.751&&y<grade+4.25){
      const q=pierFlights(u,v,y-base-1.655)
      if(q!=null)return base+q
   }
   if(y<grade-.2){
     if(inside57(u,v))return base+liftFloor
     if(u<205.94&&v>18.05&&v<23.55)return base+.043
     if(u<211.76&&v>18.05&&v<23.55||
        u>205.34&&u<211.76&&v>=23.55||
        u>=211.76&&v>55.62)return base+.053
     return
   }
   if(u>.3&&u<201.7&&abs(v)<17.6){
     if(u>=outsideTop&&u<outsideU+.01&&abs(v)<6.861){
       if(u<125.62&&y<grade+3.023)return grade
       return grade+stadiumFloor(u)
     }
     if(u>=56.06&&u<66.86&&v> -10.12&&v< -7.281)return grade+northStep57(u)
     if(u>52.11&&u<=outsideTop&&abs(v)<8.29&&y>grade+4.33)return grade+pavilionH
     if(u>52.11&&u<=56.06&&v> -10.12&&v< -7.281&&y>grade+4.33)return grade+pavilionH
     return grade+lawnFloor57(u,v)
   }
 }
 site.block=(x,z,y)=>{
   const [u,v]=xy(x,z),w=abs(v)
   if(u< -1||u>255.4||v< -59.6||v>62)return false
   if(y<grade+4.33&&u>110.23&&u<115.69&&v> -2.97&&v<5.72){
     if(u<=110.54||u>=115.41||v<=-2.715)return true
     if(abs(u-112.975)<.164&&v>-.879&&v<4.046)return true
     if(v>3.9&&y<grade-.2&&y>base+3.79)return v>5.571
     if(v>3.9&&y>=grade-.2&&u<112.975)return true
     if(v>3.9&&y<base+3.79&&u>112.975)return true
     return false
   }
   if(y<grade-.2){
     if(inside57(u,v))return blockInside57(u,v)
     if(v>18.03&&v<23.78&&u>-.24&&u<206.93){
       if(u<.421||v<18.659+(u*.00259)||v>22.64+.00259*u&&u<206.537)return true
     }
     if(u>205&&u<254.57&&v>23.24&&v<61.52){
       if(u<206.541||v>60.635&&u<250.735)return true
       if(u>211.163&&u<251.983&&v<56.247+.00824*(u-211))return true
       if(u>248.036&&u<250.73&&(v<57.067||v>60.124))return true
       if(u>237.53&&u<242.35&&v<57.677)return true
       if(u>209.85&&u<211.62&&v<25.293)return true
     }
     return CityGeo.contains(poly,x+b.x,z+b.z)
   }
   if(u< -1||u>204||w>19.5)return false
   if(u<1.1||u>199.5||w>15.85)return true
   if(u>=outsideTop&&u<=outsideU+.26&&w<7.08&&(u>=125.62||y>=grade+3.023)){
     if(u>outsideU)return w>6.681
     if(w>6.581)return true
     return w>1.106&&w<5.04
   }
   if(u>52.16&&u<67.02&&v> -10.376&&v< -7.314&&(u>56.06||y>=grade+4.333)){
     if(v< -9.91||v> -7.57&&u>55.881)return true
     return false
   }
   if(u>51.82&&u<121.21&&w<8.666&&y>=grade+4.333){
     if(u<52.88||u>120.746&&w>1.06&&w<5.161||w>7.408)return true
     if(u>81.48&&u<91.93&&w<3.71||u>108.6&&u<116.22&&w<3.961)return true
     if(u>99.24&&u<103.68&&v>.283&&v<4.345)return true
     return false
   }
   if(u>52.1&&u<81.86&&w<8.07||u>115.643&&u<121.08&&w<8.069)return true
   if(u>81.83&&u<92.037&&w<3.88)return true
   if(u>99.23&&u<103.72&&v>.338&&v<4.356)return true
   if(u>108.982&&u<115.86&&v> -3.714&&v<4.07)return true
   if(u>125.573&&u<131.566&&w<6.924)return true
   if(u>81.04&&u<115.79&&w>7.179&&w<8.124&&abs(u-101.464)>2.31)return true
   if(u>186.89&&u<199.34&&w<11.361)return true
   for(const [m,q,length] of shafts57)if(abs(u-m)<length*.5+.243&&abs(w-q)<2.307)return true
   if(u>70.036&&u<83.544&&abs(w-10.667)<1.027||
      u>87.65&&u<97.043&&abs(w-9.989)<1.021||
      u>106.29&&u<116.529&&abs(w-10.127)<1.018||
      u>52.782&&u<65.123&&abs(v-10.157)<1.031)return true
   if(w>14.544&&seats57.some(x=>abs(x-u)<2.12))return true
   return false
 }
}

// Keep the waterfront lettering in the same opaque batch as the frame,
// including the open spaces between the old Marine and Aviation letters.
function pierLetters(k,str,x,y,z,w,h,color){
 const strokes={M:'60428',A:'618 35',R:'60253 48',I:'02 17 68',
   N:'6082',E:'2068 35',V:'072',T:'02 17',O:'02860',P:'60253',C:'2068',
   '5':'203586','7':'027','&':'8401253675',
   'L':'068','U':'0682','H':'06 28 35','Y':'042 47','D':'601587','K':'06 238',
   'F':'602 35','X':'08 26','S':'203586','W':'06482','B':'601543 4876',
   '>':'058','<':'236','^':'48 46','↑':'317 15'}
 const step=w/str.length
 for(let i=0;i<str.length;i++){
   const lines=strokes[str[i]]
   if(!lines)continue
   const p=j=>[x+(i+.5-str.length/2)*step+(j%3-1)*.334*step,y+(1-floor(j/3))*h*.5]
   for(const seg of lines.split(' '))for(let j=1;j<seg.length;j++){
     let [a,b]=p(+seg[j-1]),[A,B]=p(+seg[j])
     k.box(Y(a,A),Y(b,B),z+j*.003,hypot(a-A,b-B)+.018,.096*h,.114,color,0,0,atan2(B-b,A-a))
   }
 }
}

// Living Room, concrete loading apron and Market 57. Only the public
// route enters the headhouse. Service and office entrances stay closed.
const apron57=111.7,marketV=8.535
// Kiosks arranged from Pier 57's January 2024 visitor map. The shop list
// changes over time. Fronts, counters and café seats are estimates.
// https://s3.amazonaws.com/ts-prod-assets.tripleseat.com/assets/067/412/368/P57_Map_Classroom_Market_Jan_2024_1_.pdf#page=2
const kiosks57=[
 [171.493,11.582,8.189,3.32,-1,'HARLEM HOPS',0xbb5732,'Brown ale|Pale ale|IPA|Ginger soda|Snacks|Flight'],
 [182.013,11.783,8.609,3.227,-1,'Sahadi’s',0xbb8849,'Mezze plates|Hummus|Falafel|Olives|Labneh|Mint tea'],
 [193.379,11.664,8.126,3.247,-1,'BIRD & BRANCH',0x7f9683,'Espresso|Flat white|Pour over|Cold brew|Tea|Cocoa'],
 [195.996,4.744,6.311,3.186,1,'THE GALLEY',0xd54523,'Lobster roll|Seafood|Crab cake|Fries|Slaw|Soda'],
 [189.041,4.731,6.127,3.123,1,'AMMI',0xc9693a,'Rice bowls|Dal|Chicken|Chaat|Naan|Chai'],
 [178.615,6.412,4.057,3.451,1,'Mijo',0xd46435,'Carnitas|Pastor|Tacos|Tostadas|Sides|Agua fresca'],
 [174.427,6.414,4.051,3.442,1,'NOM WAH',0x9c292c,'Dumplings|Siu mai|Pork bun|Rice roll|Noodles|Jasmine tea'],
 [174.423,-.711,4.043,3.446,-1,'BESSOU',0x83735c,'Karaage|Donburi|Noodles|Katsu|Salad|Matcha'],
 [178.614,-.702,4.064,3.452,-1,'LoLo’s',0x345bb7,'Fried fish|Jerk chicken|Coconut rice|Corn|Slaw|Plantains'],
 [173.057,-4.636,6.214,3.331,1,'Malai',0xd16e83,'Saffron|Rose|Mango|Coconut|Cardamom|Kulfi'],
 [179.514,-4.649,6.242,3.33,1,'LOCAL ROOTS',0x488969,'Boba tea|Milk tea|Fruit tea|Matcha|Fresh juice|Latte'],
 [173.066,-11.467,6.208,3.329,-1,'Zaab Zaab',0xbb3d38,'Larb|Som tum|Chicken|Noodles|Rice|Thai iced tea'],
 [179.499,-11.464,6.219,3.337,-1,'THE GOOD BATCH',0x738f84,'Cookies|Brownies|Soft serve|Ice cream|Buns|Coffee'],
 [192.763,-6.643,7.468,4.462,1,'MOTHERSHUCKERS',0x428599,'Oysters|Chowder|Clams|Shrimp|Crab|Lemonade'],
 [162.867,-7.078,7.227,3.815,1,'Due Madri',0xac6b52,'Sandwiches|Prosciutto|Mortadella|Salami|Olives|Wine'],
 [161.749,-.564,4.975,4.172,1,'GOOD TO GO',0x454943,'Market bowl|Soup|Salad|Cake|Tea|Coffee']
]
const service57=(u,v)=>{
 if(v>1.636&&v<6.694&&u>153.318&&u<164.723)return true
 if(v< -.177&&v> -4.711&&u>153.333&&u<158.622)return true
 for(let i=0;i<kiosks57.length;i++){
   const [x,z,w,d,t]=kiosks57[i],a=abs(u-x),b=(v-z)*t
   if(a<w/2+.169&&b> -d-.132&&b<.294)return true
   if((i<5||i===13)&&b>.274&&b<.992&&a<w*.342)return true
 }
 return false
}

function inside57(x,z){
 return x>29.993&&x<48.751&&z> -3.689&&z<14.83||
        x>48.18&&x<202.413&&z>4.08&&z<18.56||
        x>151.02&&x<202.413&&z> -14.763&&z<=4.08||
        x>=202.413&&x<254.12&&abs(z-marketV)<2.684||
        abs(x-apron57)<3.361&&z>17.41&&z<19.97
}
function blockInside57(x,z){
 if(x<48.772){
    if(x<=31.024||z<=-3.21||z>=14.429)return true
    if(x>47.832)return abs(z-7.994)>1.437
    if(x>34.32&&x<46.466&&abs(abs(z-7.217)-5.121)<.139)return true
    if(abs(z-7.217)<2.168&&(abs(x-38.418)<.94||abs(x-42.118)<.94))return true
    if(abs(z+.767)<1.619&&(abs(x-33.441)<1.48||abs(x-38.237)<1.48||abs(x-43.644)<1.48))return true
    return false
 }
 if(x>201.814&&abs(z-marketV)<2.714){
    if(x>251.824)return abs(z-marketV)>1.288&&x<253.87
    return abs(z-marketV)>2.427
 }
 if(z>17.255&&abs(x-apron57)<3.41)return abs(x-apron57)>1.571
 if(z>17.424+.00257*x||x<48.551||x>201.889||z< -14.399)return true
 if(x<=151.416&&z<4.39)return true
 if(abs(x-liftU)<2.203&&z<4.36)return true
 if(x>=151.23&&service57(x,z))return true
 if(x<151.23&&z>10.177){
    if(abs(z-10.714)<.472&&x<149){
       const j=floor(x*25/206.842)
       if((j>=6&&j<=11||j>=14&&j<=17)&&abs(x-(j+.507)*206.842/25)<(j<9?2.837:2.155))return true
    }
    if(x<74.26&&abs(z-13.471)<1.918&&abs(x-53.772-round((x-53.772)/8.274)*8.274)<2.144)return true
    if(x>=74.26&&abs(z-13.664)<1.291){
       for(const v of [78.618,86.867,95.072,119.979,128.221,136.483,144.815])if(abs(x-v)<2.221)return true
    }
 }
 if(abs(z-11.173)<.488){
    const j=round(x*25/206.842)
    if(j!==13&&j!==14&&j>=6&&j<=23&&abs(x-206.842*j/25)<.417)return true
 }
 return false
}
// Split the two original survey faces at the public glazing and the
// street entrance. Preserve every UV, normal and lighting attribute.
// Replace the roof cap by the same contour with an open stair well.
function pierCut(k,lot){
 const T=k.T,rows=k.parent.children
 const g=rows.find(m=>m.name==='Uptown elevations')?.geometry
 if(!g?.attributes.uv)return
 function cut(j,left,right,high){
    const {position:P,uv:U}=g.attributes
    const [x,z]=lot.shape[j],[X,Z]=lot.shape[j+1],w=hypot(x-X,z-Z)
    let v=0
    while(v<P.count&&hypot(P.getX(v)-x,P.getZ(v)-z)>.004)v+=4
    if(v>=P.count||abs(U.getX(v+1)-w)>.01)throw Error('Pier 57 bay not found')
    const e=q=>{const [a,b]=pierPoint(...q);return ((a-x)*(X-x)+(b-z)*(Z-z))/w}
    const l=e(left),r=e(right),h=(lot.base+high-P.getY(v))/(P.getY(v+2)-P.getY(v))
    const output=[]
    for(const [a,b,t] of [[0,l,0],[l,r,h],[r,w,0]])output.push([a/w,t],[b/w,t],[b/w,1],[a/w,1])
    const n=P.count
    for(const [key,attr] of Object.entries(g.attributes)){
       const d=attr.itemSize,A=attr.array,B=new Float32Array(A.length+8*d)
       B.set(A)
       for(let i=0;i<12;i++){
         const [a,b]=output[i],start=(i<4?v+i:n+i-4)*d
         for(let j=0;j<d;j++){
            const X=A[v*d+j],Y=A[(v+1)*d+j],Z=A[(v+3)*d+j]
            B[start+j]=X+a*(Y-X)+b*(Z-X)
         }
       }
       g.setAttribute(key,new T.BufferAttribute(B,d))
    }
    g.setIndex([...g.index.array,n,n+1,n+2,n,n+2,n+3,n+4,n+5,n+6,n+4,n+6,n+7])
 }
 cut(4,[49.54,18.1],[198.57,18.5],6.413)
 cut(8,[252.3,marketV+1.651],[252.3,marketV-1.651],3.972)
 const cap=rows.find(m=>m.name==='Uptown roof decks')?.geometry
 if(!cap?.index)return
 const P=cap.attributes.position,N=P.count
 const iv=[],uv=[],normal=[],color=[],y=lot.base+pierH
 const shape=lot.shape.map(([x,z])=>new T.Vector2(x,z))
 const hole=[[110.426,-2.889],[115.494,-2.889],[115.494,3.914],[110.426,3.914]].map(q=>new T.Vector2(...pierPoint(...q)))
 const tris=T.ShapeUtils.triangulateShape(shape,[hole]),pt=[]
 for(const {x,y:z} of shape.concat(hole)){
   pt.push(x,y,z);uv.push(x,z);normal.push(0,1,0);color.push(.319,.326,.313)
 }
 const old=cap.index.array
 for(let j=0;j<old.length;j+=3)if(abs(P.getY(old[j])-y)>.019)iv.push(old[j],old[j+1],old[j+2])
 for(const [a,b,c] of tris)iv.push(N+c,N+b,N+a)
 for(const [key,array] of Object.entries({position:pt,uv,normal,color})){
    const attr=cap.attributes[key]
    cap.setAttribute(key,new T.Float32BufferAttribute([...attr.array,...array],attr.itemSize))
 }
 cap.setIndex(iv)
}

function pierLobby(k,lot,near){
 pierCut(k,lot)
 const B=k.box,R=k.rod,G=k.group
 const warm=0xded7bf,ink=0x182029,al=0x838a86,st=0x4e655f,teal=0x316367
 const ivory=0xe8ebda,brass=0xb99662,orange=0xde5720,wall=0xb7b2a6
 function rail(x,z,L,ry){
    G(x,0,z,ry,()=>{
      const n=round(L/2.071)
      for(let j=0;j<=n;j++){
        const u=L*(j/n-.5)
        B(u,.632,0,.079,1.175,.085,al)
        if(near)B(u,.121,0,.159,.139,.133,st)
      }
      for(let j=1;j<=5;j++)B(0,.061+j*.214,0,L+.05,j===5?.088:.028,j===5?.097:.037,al)
    })
 }
 G(marine,lot.base,landing,pierA,()=>{
    // New apron over the sliver of water where the coast and building
    // follow different surveys. Each visible tip ends at a guardrail.
    B(230.332,-.189,58.42,48.711,.484,5.284,0x96958b)
    B(208.819,-.184,38.462,5.671,.474,34.77,0x9d978e)
    B(208.831,-.126,19.994,5.628,.351,2.987,0x999a91)
    B(209,-2.116,60.86,6.169,3.635,.321,0x706b60)
    B(231.013,-2.052,60.878,39.27,3.652,.269,0x6e726c)
    rail(228.363,60.886,44.594,0)
    rail(206.118,42.084,37.552,half)
    rail(.111,20.465,4.947,half)
    // Open industrial gate, brick base, lock bars and canopy lettering.
    G(249.861,0,58.596,half,()=>{
       for(let t of S){
          B(1.891*t,1.696,0,.197,3.361,.238,ink)
          B(t*1.896,.588,.248,.316,1.15,.24,0xb5b4ac)
          B(t*1.737,1.321,-1.646,.136,2.651,.144,ink)
          for(let j=0;j<9;j++)B(1.743*t,.209+j*.29,-.831,.089,.059,1.657,ink)
       }
       B(0,2.891,0,3.641,.465,.196,ink)
       B(0,3.319,0,3.713,.083,.152,ink)
       for(let j=-8;j<=8;j++)B(j*.197,3.205,.025,.053,.22,.117,ink,0,0,.426)
       pierLetters(k,'PIER 57',0,2.878,.137,1.871,.252,ivory)
    })
    B(231.261,1.44,56.521,39.373,2.912,.251,wall)
    B(231.18,.232,56.62,39.138,.38,.164,st)
    B(230.748,5.22,56.408,38.713,4.739,.342,0xc2b6a2)
    B(230.496,4.95,56.635,12,2.02,.118,0x963833)
    pierLetters(k,'CITY WINERY',230.496,4.921,56.731,10.833,.966,ivory)
    B(221.203,1.565,56.701,6.053,.712,.143,teal)
    pierLetters(k,'<< ROOFTOP PARK',221.203,1.573,56.82,5.557,.338,ivory)
    if(near)for(let j=0;j<4;j++){
       const x=238.121+j*1.22,z=57.131
       R(x,.055,z,x,.924,z,.346,0x74604a,12)
       for(let y of [.163,.43,.813])R(x,y,z,x,y+.034,z,.358,0x42443c,12)
    }
    B(210.735,1.731,24.913,1.343,3.405,.117,teal)
    pierLetters(k,'<<',210.703,2.077,25.031,1.126,.451,orange)
    pierLetters(k,'ROOF',210.703,1.663,25.031,1.106,.206,ivory)
 })
}
function pier57(k,lot,lod){
 const near=lod===0,far=lod===2,H=pierH,green=0x9ab6a1,tin=0x617e75,cap=0xc3d0be
 const B=k.box,G=k.group,P=k.plane,R=k.rod,light=0xe9ebde,dusk=0x3f5051,grate=0x526061
 const pewter=0x676f6f
 if(!far)pierLobby(k,lot,near)
 // Long cargo bays, canopy and the west end's streamlined horizontal
 // bands. The north/south offsets follow each survey edge independently.
 for(const j of [2,4]){
   edge(k,lot.shape,j,lot.base,w=>{
     const n=25,L=w/n
     if(j!==4||far)B(0,3.367,.20,w+.082,.56,.503,tin)
     else{
       B((49.563-w)*.5,3.367,.203,49.592,.56,.503,tin)
       B(198.617*.5,3.367,.203,w-198.615,.56,.503,tin)
       B(124.102-w*.5,3.901,.203,149.032,.132,.274,dusk)
     }
     B(0,7.49,.21,w+.04,2.02,.545,green)
     B(0,H-.922,.206,w+.05,1.925,.528,green)
     B(0,H-.038,.38,w+.066,.22,.268,cap)
     const rail=j===4?4.92:2.507
     if(j===4&&!far){
        const [x,z]=lot.shape[j],[X,Z]=lot.shape[j+1],[a,b]=pierPoint(apron57,18.49)
        const u=((a-x)*(X-x)+(b-z)*(Z-z))/w
        for(const [l,r] of [[-.021,u-1.924],[u+1.924,w+.021]])
          B((l+r-w)*.5,-.136,.193,r-l,.623,.5,tin)
     }else B(0,-.136,.193,w+.042,.623,.5,tin)
     B(0,j===4?-.1985:-.269,(rail-.055)*.5,w+.222,.483,rail+.353,0x93857b)
     B(0,.977,rail,w+.016,.108,.084,pewter)
     for(let u=0;u<=n;u++){
       const x=(u-n*.5)*L
       B(x,7.259,.173,.938,14.617,.534,green)
       B(x-.492,7.306,.047,.173,14.53,.38,dusk)
       if([6,7,17].includes(u)&&(j!==4||far)){
          B(x+L/2,7.311,.181,L-.718,14.471,.293,green)
          B(x+L/2,10.761,.373,.756,.361,.161,tin)
       }
       if(far)continue
       B(x,.452,rail+.004,.087,1.085,.085,pewter)
       B(x,-2.43,1.998,.67,4.157,.731,grate)
       if(u===n)continue
       B(x+L/2,.449,rail+.013,.066,1.061,.078,pewter)
       B(x+L/2,10.769,.079,L-.965,.162,.152,dusk)
       if(j!==4||u<6||u>=24)B(x+L/2,5.122,.082,L-.916,.103,.16,dusk)
       if(near){
          B(x+L/2,-2.33,1.99,.532,4.477,.549,grate)
          B(x+L/2,7.725,.49,.226,.703,.135,tin)
          B(x+L/2,7.241,.64,.102,.301,.384,0xdcdad1)
          B(x+L/2,7.031,.834,.421,.144,.343,tin)
       }
     }
     if(near)for(let m=1;m<=3;m++)B(0,m*.245,rail+.015,w,.029,.031,pewter)
   })
 }
 edge(k,lot.shape,3,lot.base,w=>{
   for(const s of S){
     B((w/2-1.88)*s,7.181,.23,4.364,14.884,.656,green)
     B((w/2-5.05)*s,11.326,.199,2.161,6.899,.537,green)
   }
   B(0,5.148,.358,w-.036,1.708,.791,green)
   B(0,8.651,.374,w-.14,1.058,.853,green)
   B(0,H-1.185,.215,w+.13,2.564,.561,green)
   B(0,H-.163,.299,w+.12,.378,.747,tin)
   B(0,9.436,.877,23.428,.106,.148,pewter)
   B(0,5.831,1.053,30.03,.298,2.153,dusk)
   B(0,-.241,1.422,w+2.142,.368,3.434,0x9a9890)
   for(let j=-6;j<=6;j++)B(j*1.964,11.154,.102,.263,4.155,.328,green)
   pierLetters(k,'MARINE & AVIATION',0,10.107,.992,23.231,1.142,light)
   pierLetters(k,'PIER 57',0,6.514,2.232,9.199,1.132,light)
 })
 // Setback inland headhouse. Narrow grooved brick central entrance
 // flanked by the horizontal steel strip windows of the warehouse.
 edge(k,lot.shape,8,lot.base,w=>{
   const biscuit=0xb29b81,base=0x837768
   for(let t of S){
     const L=(w-36)*.5,x=t*(18+L*.5)
     B(x,6.38,.109,L-.214,3.402,.331,biscuit)
     B(x,11.195,.103,L-.216,2.786,.323,biscuit)
     B(x,H-.728,.12,L-.213,1.579,.365,biscuit)
     for(let q=0;q<8;q++)B(x+(q-3.5)*L/8,7.722,.171,.716,15.4,.341,base)
   }
   B(0,7.878,.186,36,3.533,.57,biscuit)
   B(0,17.231,.17,36,4.156,.612,biscuit)
   B(0,6.044,.216,36,.463,.73,base)
   B(0,4.283,1.057,35.955,.36,2.518,dusk)
   for(let j=-5;j<=5;j++){
      B(j*3.483,12.197,.309,.974,8.523,.892,base)
      B(j*3.483,2.19,.026,.519,4.601,.332,grate)
      if(near)B(j*3.483,12.211,.696,.691,8.284,.223,0xbca993)
   }
   pierLetters(k,'MARINE & AVIATION PIER 57',0,17.643,.816,31.93,.998,light)
 })
}

const kit57=new WeakMap()
// The Discovery Tank's multi-panel wall and two touch tables face the
// lounge. This original illustration shows local species profiled by
// Hudson River Park's River Project. Surface motion and focus are local.
function discoveryMaterial(k){
 const T=k.T,r=k.rng(570735)
 const map=k.tex(1024,1024,g=>{
   const gradient=(a,b,c,d,colors)=>{
      const q=g.createLinearGradient(a,b,c,d)
      colors.forEach((s,i)=>q.addColorStop(i/(colors.length-1),s))
      return q
   }
   function oval(x,y,w,h,color,t=0){
      g.beginPath();g.ellipse(x,y,w,h,t,0,PI*2);g.fillStyle=color;g.fill()
   }
   function segment(p,c,d=1){
      g.beginPath();g.moveTo(...p[0])
      for(let i=1;i<p.length;i++)g.lineTo(...p[i])
      g.strokeStyle=c;g.lineWidth=d;g.stroke()
   }
   const ocean=gradient(0,0,0,468,['#60b7d0','#a9dcde','#4197b2','#156587','#0c4255','#345759','#6a8163'])
   k.phases(function tide(){
      g.save();g.beginPath();g.rect(0,0,1024,468);g.clip()
      g.fillStyle=ocean;g.fillRect(0,0,1024,468)
      for(let i=0;i<530;i++){
         const x=r()*1076,y=r()**2*317
         g.globalAlpha=.016+r()*.098;g.fillStyle=i%2?'#efffff':'#0a6799'
         g.fillRect(x,y,r()*244,1+r()*4)
      }
      for(let i=0;i<74;i++){
         const x=r()*1377
         g.globalAlpha=.061*r();segment([[x,0],[x-162,389]],'#defaff',8+r()*53)
      }
      for(let i=0;i<250;i++){
         const x=r()*1024
         g.globalAlpha=.31+r()*.69
         oval(x,423+r()*47,r()*87,r()*24,i%2?'#7f8e68':'#324f49',r()-.5)
      }
      g.restore()
   })
   for(let i=0;i<7;i++)k.phases(function reef(){
      const x=[56,216,345,541,681,758,936][i],w=[16,53,68,48,71,27,45][i]
      const top=i===1?117:-6,bottom=i===4?426:378+r()*68
      g.save()
      const color=gradient(x-w*.5,0,x+w*.5,0,['#1a3943','#243e47','#504940','#685c4b','#324444','#172e3a'])
      g.fillStyle=color;g.fillRect(x-w*.5,top,w,bottom-top)
      oval(x,top,w*.5,7,'#595a44')
      for(let j=0;j<38;j++){
         const a=x-w/2+r()*w,h=top+r()*(bottom-top)
         g.globalAlpha=.032+r()*.175
         segment([[a,h],[a+2,Math.min(bottom,h+114)]],j%2?'#24333c':'#c4b093',1+r()*2.6)
      }
      for(let j=0;j<w*5;j++){
         const dir=j%2?1:-1,v=top+r()*(bottom-top),u=x+dir*(w*(.29+.166*r())+r()*12)
         g.globalAlpha=.398+r()*.573
         const c=['#1b4961','#839887','#263c4a','#699f8f','#858560','#345865','#d9bb69','#28575c'][floor(r()*8)]
         oval(u,v,r()*5+.2,r()*8+.3,c,dir*(r()-.65))
      }
      for(let j=0;j<43;j++){
         const u=x+w*(r()-.5)*1.998,v=bottom+r()*23,c=j%2?'#53684a':'#9fb279'
         oval(u,v,2+r()*14,1+r()*7,c,r()*2)
      }
      for(let j=0;j<7;j++){
         const u=x+w*1.622*(r()-.5)
         g.globalAlpha=.877
         g.beginPath();g.moveTo(u,bottom)
         g.bezierCurveTo(u-12,bottom-13,u+15,bottom-27,u+6,bottom-60*r()-19)
         g.strokeStyle=j%2?'#9fc385':'#456551';g.lineWidth=2+r()*3;g.stroke()
      }
      g.restore()
   })
   function silver(x,y,t,small){
      g.save();g.translate(x,y);g.scale(t,t)
      g.fillStyle=small?'#658583':'#556957'
      g.beginPath();g.moveTo(-18,-6);g.lineTo(-30,-26);g.lineTo(-1,-18);g.lineTo(13,-29);g.lineTo(20,-8);g.fill()
      g.fillStyle='#80917d';g.beginPath();g.moveTo(38,0);g.lineTo(66,-19);g.lineTo(63,0);g.lineTo(65,19);g.fill()
      oval(-1,0,53,small?9:18,gradient(0,-17,0,17,['#29494a','#628087','#bbd6ce','#f0f4cc']))
      for(let i=0;i<(small?1:4);i++)segment([[-31,i*4-4],[14,i*4-3],[45,(i*4-5)*.4]],small?'#fbfff2':'#37534d',1.46)
      oval(-39,-3,4,4,'#e7e9ce');oval(-39,-3,2.7,2.7,'#122d3a')
      segment([[-53,3],[-37,4]],'#314145')
      g.restore()
   }
   k.phases(function school(){
      for(let j=0;j<15;j++)silver(287+r()*201,111+r()*112,.114+r()*.175,true)
      for(let j=0;j<108;j++){
         const x=13+r()*998,y=60+r()*332
         g.beginPath();g.arc(x,y,.8+r()*2,0,PI*2);g.lineWidth=.811;g.strokeStyle='#d6f4fa77';g.stroke()
      }
      // The opaque information cards and transparent animal sprites
      // occupy separate bands below the live aquarium illustration.
      const cards=[
        ['OYSTER TOADFISH','Opsanus tau','It hides under rock or timber','and waits for prey to pass.'],
        ['ATLANTIC SILVERSIDE','Menidia menidia','Its silvery sides help it hide','among a school of fish.'],
        ['BLUE CRAB','Callinectes sapidus','It eats shellfish and small fish','in brackish estuary water.'],
        ['STRIPED BASS','Morone saxatilis','Young bass use the lower','Hudson estuary as a nursery.']
      ]
      for(let i=0;i<4;i++){
        const x=i*256,[a,b,c,d]=cards[i]
        g.fillStyle='#0b2a40';g.fillRect(x,480,256,172)
        g.fillStyle='#78dfd3';g.fillRect(x+13,493,41,4)
        g.fillStyle='#f1f9f2';g.font='bold 20px Arial';g.fillText(a,x+13,525,230)
        g.font='italic 16px Georgia';g.fillStyle='#97dbdc';g.fillText(b,x+13,549,225)
        g.fillStyle='#e1f0f0';g.font='16px Arial';g.fillText(c,x+13,589,230);g.fillText(d,x+13,613,229)
        g.font='bold 10px Arial';g.fillStyle='#92d6ce';g.fillText('HUDSON RIVER  /  0'+(i+1),x+13,636)
      }
      silver(893,728,1.678,false)
      silver(366,722,1.098,true);silver(418,755,.988,true);silver(420,694,.86,true)
      oval(152,737,71,17,'#b6863b');oval(214,736,28,24,'#bf9049')
      oval(91,723,69,33,'#9c682d');oval(63,741,47,20,'#eeac59')
      for(let i=0;i<30;i++)oval(48+r()*81,716+r()*33,r()*6+.49,r()*4+.61,i%3?'#b8823d':'#6d4827')
      oval(58,710,13,12,'#ebc78b');oval(57,710,6,6,'#261f15')
      segment([[17,735],[37,741],[78,744]],'#624128',3)
      for(const t of S){
         for(let i=0;i<4;i++){
            const v=724+7*i
            segment([[640+31*t,v],[640+t*(73-i*7),v+5],[640+t*(98-i*11),v+16+i*5]],'#59b6cb',5)
         }
         segment([[640+35*t,719],[640+84*t,718],[640+99*t,692]],'#609ab4',11)
         oval(640+89*t,694,24,11,'#91bfcd',t*.395)
         segment([[640+t*84,692],[640+t*66,678]],'#ee8b54',8)
      }
      oval(640,727,66,31,gradient(637,693,643,745,['#adb873','#447468','#446a4f']))
      for(const t of S)oval(640+t*26,699,6,5,'#182734')
   })
 })
 const clock={value:0},focus={value:-1}
 const screen=new T.MeshBasicMaterial({map,toneMapped:false})
 screen.name='Pier 57 · Discovery Tank'
 screen.userData.noShadow=screen.userData.localOrigin=true
 screen.customProgramCacheKey=()=>'Pier57.waterlife.1'
 screen.onBeforeCompile=s=>{
    s.uniforms.riverTime=clock;s.uniforms.riverPick=focus
    s.fragmentShader=`
       uniform float riverTime,riverPick;
       vec2 tankUV(vec2 p){return vec2(p.x,1.-p.y);}
    `+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 p=vec2(vMapUv.x,1.-vMapUv.y);
       float t=riverTime;
       vec2 p0=p;
       p0.y+=.0019*sin(p.x*42.+t*1.4+p.y*17.)*(1.-p.y);
       vec3 c=texture2D(map,tankUV(vec2(.002+p0.x*.996,.002+p0.y*.449))).rgb;
       c*=1.+.076*sin(t+p0.x*98.+sin(p.y*29.+t))*(1.-p.y);
       for(int i=0;i<4;i++){
          float a=float(i),onSpot=1.-step(.25,abs(riverPick-a));
          float e=(i==1||i==3)?1.:0.;
          float cy=(i==0?.792:i==1?.332:i==2?.854:.491);
          vec2 anchor=vec2(.125+a*.25+sin(.31*t+6.*a)*(.011+.043*e),cy+.021*sin(.831*t+7.*a));
          vec2 k57=(p-anchor)/vec2(.152,.178)/(1.+.24*onSpot)+.5;
          k57.y+=sin(t*4.+k57.x*5.)*.025*k57.x;
          if(min(k57.x,k57.y)>.01&&max(k57.x,k57.y)<.99){
             vec4 animal=texture2D(map,tankUV(vec2((a+k57.x)*.25,.6494+.126*k57.y)));
             c=mix(c,animal.rgb,animal.a);
          }
       }
       if(riverPick>-.5){
          vec2 ap=(p-vec2(.126+riverPick*.25,(riverPick==1.||riverPick==3.)?.756:.322))/vec2(.243,.351)+.5;
          if(min(ap.x,ap.y)>.009&&max(ap.x,ap.y)<.991)c=texture2D(map,tankUV(vec2((riverPick+ap.x)*.25,.46875+.16796*ap.y))).rgb;
       }
       diffuseColor.rgb*=c*1.15;
    `)
 }
 return {screen,clock,focus}
}
function initPier(k){
 if(!k.animate||!k.shared||k.shared.activeDiscovery57)return
 k.shared.activeDiscovery57=true
 let site
 k.animate(function discoveryTank(time,dt){
    if(!site)site=k.world?.marks?.places.find(o=>o.name==='pier57')
    const display=site?.group?.userData?.discovery
    if(!display)return
    if(!site.group.visible||k.eye.y>11||k.flying||abs(k.eye.x+1977)>28||abs(k.eye.z+1502)>37){
       display.focus.value=-1;return
    }
    const x=k.eye.x-marine,z=k.eye.z-landing,u=x*pc-z*ps,v=x*ps+z*pc
    if(u<29.6||u>58.2||v< -5.78||v>18.4){display.focus.value=-1;return}
    display.clock.value=(display.clock.value+Math.min(dt,.062))%1280
    const zone=abs(v-7.217)<4.14&&(u<33.27||abs(u-38.418)<2.162||abs(u-42.118)<2.193)
    display.focus.value=zone?clamp(floor((11.357-v)/2.07),0,3):-1
 })
}

function pierKit(k){
 if(kit57.has(k.shared))return kit57.get(k.shared)
 const T=k.T,rng=k.rng(579001)
 const ink=new Uint8Array(192*192*4)
 for(let i=0;i<ink.length;i+=4){
   ink[i]=rng()*255;ink[i+1]=rng()*255;ink[i+2]=rng()*255;ink[i+3]=255
 }
 const grain=new T.DataTexture(ink,192,192)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.minFilter=T.LinearMipMapLinearFilter;grain.magFilter=T.LinearFilter;grain.generateMipmaps=true
 grain.needsUpdate=true
 const finish=new T.MeshStandardMaterial({map:grain,roughness:.822,side:T.DoubleSide})
 finish.name='Pier 57 · granite, ipe, lawn panels and slab'
 finish.customProgramCacheKey=()=>'Pier57.finish.1'
 finish.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 p57;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\np57=position;')
    s.fragmentShader='varying vec3 p57;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec3 p=p57-vec3(-2016.27,0.,-1490.05);
       vec2 q=vec2(${pc}*p.x-${ps}*p.z,${ps}*p.x+${pc}*p.z);
       vec2 t57=q+p.y*vec2(.223,.767);
       vec3 stria=texture2D(map,t57*1.084).rgb-.5;
       vec3 worn=texture2D(map,t57*.122).rgb-.5;
       vec3 panel=texture2D(map,t57*.0087).rgb-.5;
       float scale=1.+.29*stria.r+.163*worn.b+.106*panel.g;
       vec3 tone;
       if(vMapUv.x< -4.5){
          tone=vec3(.113,.18,.035)+panel.r*vec3(.041,.037,.028);
          scale*=1.+.423*worn.r+.44*stria.g+.132*panel.b+.038*cos(q.x*3.456);
       }else if(vMapUv.x< -3.5){
          tone=vec3(.456,.397,.335);
          scale*=.983+.121*worn.g+.113*panel.b;
          vec2 joints=abs(fract(q/vec2(8.274,4.376)+.5)-.5)/max(fwidth(q)*.17,vec2(.00015));
          scale-=.28*(1.-smoothstep(.03,.91,min(joints.x,joints.y)));
       }else if(vMapUv.x< -2.5){
          tone=vec3(.321,.314,.309);
          vec2 panel57=vec2(q.x/1.31,q.y/.917);
          vec2 tile=fract(panel57+.15),edge=min(tile,1.-tile);
          vec2 tol=max(fwidth(panel57),vec2(.000035));
          vec2 joint=smoothstep(vec2(.001),tol*.94+.0035,edge);
          float fade=1.-smoothstep(.018,.089,max(tol.x,tol.y));
          float lot=texture2D(map,(floor(panel57+.15)+.5)/192.,-1.).g-.5;
          scale*=1.+lot*.166-fade*.457*(1.-joint.x*joint.y);
       }else{
          vec2 board=q.yx+vec2(.033,1.)*p.y;
          float line=fract(board.y/.121),W=max(.017,fwidth(board.y/.121));
          float cut=1.-smoothstep(.004,W,min(line,1.-line));
          float fade=1.-smoothstep(.057,.41,W);
          tone=vec3(.237,.187,.151);
          scale*=1.+.259*(texture2D(map,board*vec2(.009,.311)).r-.5)
                     +.245*(texture2D(map,board*vec2(.044,1.154)).g-.5)
                     +.159*(texture2D(map,(floor(board/vec2(2.27,.121))+.5)/192.,-1.).g-.5)-.434*fade*cut;
       }
       diffuseColor.rgb*=tone*scale;
    `)
 }
 const glass=new T.MeshStandardMaterial({color:0x73999d,roughness:.193,metalness:.104,transparent:true,opacity:.185,depthWrite:false,side:T.DoubleSide})
 glass.userData.noShadow=true;glass.name='Pier 57 · clear safety glass'
 const mesh=new T.MeshStandardMaterial({color:0xcedbd5,roughness:.567,side:T.DoubleSide,alphaTest:.57,map:k.tex(128,128,g=>{
   g.strokeStyle='#535e65';g.lineWidth=1.53
   for(let i=-8;i<=8;i++){
      g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16+128,128);g.stroke()
      g.beginPath();g.moveTo(i*16+128,0);g.lineTo(i*16,128);g.stroke()
   }
 })})
 mesh.map.wrapS=mesh.map.wrapT=T.RepeatWrapping;mesh.map.repeat.set(8,2)
 mesh.name='Pier 57 · diamond guardrail net'
 mesh.userData.noShadow=true
 const names=['PIER 57','ROOFTOP PARK','PUBLIC ROOFTOP PARK ACCESS','LIVING ROOM','UPPER TERRACE','MARKET 57','PIER 57     ↑','←    MARKET 57','←   ROOFTOP PARK','←    LIVING ROOM','FLOOR   01','FLOOR   05','FLOOR   06','HUDSON RIVER PARK','CITY WINERY','WELCOME','EXIT','SEAHORSE','OYSTER','DAFFODIL','MARKET   57    ←','ROOFTOP PARK    →','LIVING ROOM    →','PLATFORM','DISCOVERY TANK','THE NEW YORK HARBOR','57','5','6','1','FIFTEENTH STREET','HISTORIC PIER 57']
 const labels=k.tex(1024,512,g=>{
    names.forEach((str,i)=>{
      const x=i%4*256,y=floor(i/4)*64,dark=i===16?'#b54832':i===0||i===5||i===23?'#df4b26':i===2||i===9||i===10||i===11||i===12?'#2b777d':'#24323b'
      g.fillStyle=dark;g.fillRect(x,y,256,64)
      g.fillStyle='#fff9e8'
      g.textAlign='center';g.textBaseline='middle'
      g.font='bold '+(str.length<6?46:str.length<13?31:25)+'px Arial'
      g.fillText(str,x+128,y+33,239)
      if(i===2){g.fillStyle='#ef6b47';g.fillRect(x+17,y+54,222,3)}
    })
 })
 const graphics=new T.MeshStandardMaterial({map:labels,emissiveMap:labels,emissive:0x494648,roughness:.665})
 graphics.name='Pier 57 · public direction signs'
 const sail=new T.MeshStandardMaterial({color:0xeceff0,emissive:0x87898b,roughness:.91,side:T.DoubleSide})
 sail.name='Pier 57 · tensioned roof sails'
 // Names, circular projection signs, menu boards and marker stripes
 // share one texture. Every card is drawn at most once per renderer.
 const vendors=k.tex(1024,1024,g=>{
    for(let j=0;j<4;j++)k.phases(function marketBoards(){
       for(let n=j*4;n<j*4+4;n++){
          const [,,,,,name,col,names]=kiosks57[n],ink='#'+col.toString(16).padStart(6,'0')
          const palette=n%3===0?'#faf6e3':n===8?'#ffce64':'#fbf6ee',dark=n%3===0?'#273039':'#172535'
          const x=n%4*256,y=floor(n/4)*256
          g.save();g.translate(x,y)
          const print=(str,u,v,size,c,max=242,font='Arial',align='center')=>{
             g.font='700 '+size+'px '+font;g.textBaseline='middle';g.textAlign=align;g.fillStyle=c;g.fillText(str,u,v,max)
          }
          g.fillStyle=n%3===0?palette:dark;g.fillRect(0,0,256,64)
          g.fillStyle=ink;g.fillRect(0,2,256,3);g.fillRect(0,58,256,3)
          print(name,128,34,name.length>10?31:41,n%3===0?ink:palette,239,n%3===1?'Georgia':'Arial')
          g.fillStyle=dark;g.fillRect(0,64,256,128)
          g.fillStyle=ink;g.fillRect(5,69,246,25)
          print(name,128,83,19,palette,221,'Georgia')
          for(const [i,v] of names.split('|').entries()){
            const u=14+(i%2)*121,t=110+floor(i/2)*28
            print(v,u,t,14,palette,103,'Arial','left')
            g.fillStyle='#838078';g.fillRect(u,t+11,98,1)
          }
          const circle=(u,v,r,c)=>{g.beginPath();g.arc(u,v,r,0,PI*2);g.fillStyle=c;g.fill()}
          circle(32,224,30,dark);circle(32,224,28,palette);circle(32,224,26,n%2===1?ink:dark)
          print(name.split(' ')[0].slice(0,4),32,221,18,palette,44,'Georgia')
          print('PIER 57',32,236,8,palette,40)
          g.fillStyle=ink;g.fillRect(64,192,192,64)
          for(let i=0;i<29;i++){
             g.fillStyle=i%2===0?'rgba(255,255,255,.13)':'rgba(30,35,35,.11)'
             g.fillRect(64+i*6.6,193,3.64,63)
          }
          if(n%4===2){
             g.fillStyle=palette;g.fillRect(66,192,189,62)
             for(let i=0;i<7;i++)for(let j=0;j<2;j++){
                const u=81+i*25.91,v=209+j*28
                g.save();g.translate(u,v);g.rotate(.785)
                g.fillStyle=ink;g.fillRect(-8,-8,16,16);g.fillStyle=palette;g.fillRect(-4,-4,8,8);g.restore()
             }
          }
          g.restore()
       }
    })
 })
 const market=new T.MeshStandardMaterial({map:vendors,emissiveMap:vendors,emissive:0x6b6964,alphaTest:.51,roughness:.827,side:T.FrontSide})
 market.name='Market 57 · deli menus and signs'

 const artwork=k.tex(1024,512,g=>{
    const r=k.rng(57117)
    k.phases(function entryPaint(){
       g.save();g.fillStyle='#235061';g.fillRect(0,0,256,256)
       for(let i=0;i<3;i++){
          const y=i*84
          g.beginPath();g.moveTo(0,y+89);g.lineTo(128,y-62);g.lineTo(256,y+89)
          g.lineTo(256,y+38);g.lineTo(128,y-113);g.lineTo(0,y+38);g.fillStyle='#69b1ab';g.fill()
       }
       g.fillStyle='#fbf8ef';g.textAlign='center';g.font='900 42px Arial'
       for(let i=0;i<3;i++)g.fillText(['ROOF','TOP','PARK'][i],128,61+i*72,192)
       g.restore()
       // The tide-blue media wall behind the lounge uses glass fins
       // over alternating bands of light, with a separate fish mural.
       g.save();g.beginPath();g.rect(256,0,768,256);g.clip()
       const sky=g.createLinearGradient(0,0,0,256)
       sky.addColorStop(0,'#1c566d');sky.addColorStop(.35,'#1b89b2');sky.addColorStop(.66,'#2473aa');sky.addColorStop(1,'#215476')
       g.fillStyle=sky;g.fillRect(256,0,768,256)
       for(let j=0;j<90;j++){
          const x=256+r()*768,y=70+r()*160
          g.globalAlpha=.026+r()*.06
          g.fillStyle=r()>.33?'#c0faff':'#001d2e'
          g.beginPath();g.ellipse(x,y,30+r()*155,3+r()*11,-.052+r()*.14,0,PI*2);g.fill()
       }
       for(let i=0;i<384;i++){
          g.globalAlpha=.036+r()*.237;g.fillStyle=i%2?'#c9ecff':'#071c32';g.fillRect(256+2*i,0,1.027,256)
       }
       g.restore()
    })
    k.phases(function fishWall(){
       g.save();g.translate(0,256);g.beginPath();g.rect(0,0,1024,256);g.clip()
       g.fillStyle='#293439';g.fillRect(0,0,1024,256)
       for(let j=0;j<6;j++){
          const u=39+j*192,v=97+48*sin(j*1.318),L=j%3===1?1.162:.81
          g.save();g.translate(u,v);g.scale(L,L);g.lineWidth=3
          g.strokeStyle=['#eabe46','#d8663a','#7cc2ba'][j%3]
          g.beginPath();g.moveTo(-75,0)
          g.bezierCurveTo(-45,-42,17,-27,63,-5);g.lineTo(96,-26);g.lineTo(86,0);g.lineTo(99,27);g.lineTo(63,6)
          g.bezierCurveTo(21,21,-45,37,-75,0);g.stroke()
          g.beginPath();g.arc(-51,-3,4,0,2*PI);g.stroke()
          g.beginPath();g.moveTo(-43,-17);g.quadraticCurveTo(-31,-5,-42,18);g.stroke()
          for(let x=-16;x<21;x+=15){
             g.beginPath();g.moveTo(x,-15);g.quadraticCurveTo(x+17,1,x,14);g.stroke()
          }
          g.restore()
       }
       g.restore()
    })
 })
 const art57=new T.MeshStandardMaterial({map:artwork,emissiveMap:artwork,emissive:0x898d93,roughness:.462,metalness:.084})
 art57.name='Pier 57 · chevrons and aquatic murals'
 graphics.userData.localOrigin=market.userData.localOrigin=art57.userData.localOrigin=true
 const data={finish,glass,mesh,graphics,sail,market,art57}
 k.phases(function retainPierMaps(){kit57.set(k.shared,data)})
 return data
}
function publicPier57(k,b,lod){
 const T=k.T,near=lod===0,far=lod===2,fine=near&&!k.eco,rng=k.rng(57001)
 const B=k.box,P=k.plane,R=k.rod,G=k.group,base=k.height(-1893.775,-1560.2)
 const mats=far?{}:pierKit(k),{finish,glass,mesh,graphics}=mats
 const mint=0x9bb6a7,reed=0x668074,grey=0x596066,black=0x20252a,stone=0xdfd9cf,fir=0x344330
 const board=far?0x8a7061:finish,grip=0xaab4b6
 const signPlane=new T.PlaneGeometry(),placement=new T.Matrix4(),scale=new T.Vector3()
 function label(i,x,y,z,w,h,ry=0){
    if(far)return
    const u=i%4*256,v=floor(i/4)*64
    for(let j=0;j<4;j++)signPlane.attributes.uv.setXY(j,(u+2+j%2*252)/1024,1-(v+2+(j<2?0:60))/512)
    k.add(signPlane,graphics,placement.makeRotationY(ry).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 function guest(x,z,yaw,y,seat=.46,role='view',turn=0){
    if(!near)return
    const s=k.frame().elements
    ;(k.parent.userData.diners??=[]).push([s[12]+s[0]*x+s[8]*z,s[14]+s[2]*x+s[10]*z,Math.atan2(s[8],s[10])+yaw,s[13]+y,seat,role==='diner',turn,role==='picnic',role,undefined,role==='picnic'])
 }
 function surface(loop,H,kind,holes=[]){
    const all=[loop,...holes].map(v=>v.map(([x,z])=>new T.Vector2(x,z)))
    const idx=T.ShapeUtils.triangulateShape(all[0],all.slice(1)).flat().reverse()
    const p=[],uv=[]
    for(const ring of all)for(const {x,y:z} of ring){
       p.push(x,typeof H==='function'?H(x,z):H,z);uv.push(-kind,0)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);k.add(g,far?kind===5?0x5e7a33:0x918b84:finish);g.dispose()
 }
 const rect=(a,z,b,v)=>[[a,z],[a,v],[b,v],[b,z]]
 function rail(x,z,X,Z,Y0,Y1=Y0,closed=true,col=grey){
    const n=Math.max(1,round(hypot(x-X,z-Z)/1.84))
    for(let i=0;i<=n;i++){
       const u=x+(X-x)*i/n,v=z+(Z-z)*i/n,y=Y0+(Y1-Y0)*i/n
       B(u,y+.539,v,.063,1.108,.061,col)
       if(fine)B(u,y+.064,v,.115,.089,.142,black)
    }
    R(x,Y0+1.105,z,X,Y1+1.105,Z,.043,col,5)
    if(near)for(let j=1;j<=5;j++)R(x,Y0+j*.178,z,X,Y1+j*.178,Z,.009,grip,4)
    if(closed&&!far&&Y0===Y1)P((x+X)/2,Y0+.575,(z+Z)/2,hypot(x-X,z-Z),1.004,glass,atan2(z-Z,X-x))
 }

 function lift(y,level){
   G(liftU,y,3.977,0,()=>{
      const dark=0x232a2e,steel=0x626b72
      B(0,1.537,-1.731,4.09,3.125,3.65,dark)
      B(0,2.598,.181,2.52,.55,.156,steel)
      B(0,.026,.21,2.421,.051,.222,grip)
      label(level===1?10:level===5?11:12,0,2.595,.273,1.933,.422)
      for(const t of S){
        B(.496*t,1.182,.148,.977,2.309,.084,0x798c8e)
        B(1.132*t,1.166,.157,.222,2.374,.201,grip)
        B(.977*t,1.159,.191,.039,2.281,.069,steel)
        B(1.473*t,1.299,.154,.256,.596,.087,steel)
        if(near){
          B(1.471*t,1.431,.214,.174,.233,.052,black)
          R(1.477*t,1.097,.189,1.477*t,1.097,.244,.052,0xffdfa3,8)
          B(.496*t,.163,.212,.966,.194,.036,grip)
          B(.022*t,1.117,.211,.018,2.156,.036,black)
          for(let i=0;i<3;i++)B(.477*t,.671+.391*i,.197,.802,.078,.009,0x859799,0,0,.423*t)
        }
      }
      B(0,2.316,.272,2.07,.058,.061,0xffedcb)
   })
 }
 function flight(j){
    const sign=j%2===0?1:-1,x=stairU+(sign<0?2.55:0),up=(pierH-liftFloor)/90
    const start=liftFloor+j*15*up,z0=stairV-(sign<0?stairRun:0),z1=z0-sign*stairRun
    for(let n=0;n<15;n++){
       const z=z0-sign*(n+.5)*pierTread,y=start+(n+1)*up
       B(x,y-.108,z,2.371,.216,pierTread-.0014,0x656a6d)
       B(x,y-.086,z+sign*(pierTread*.5+.0013),2.367,.167,.009,j===0?0x568f93:0x828688)
       if(!j)print57(.5,256-(n+1)*256/15,255,256/15,x,y-.093,z+pierTread*.5+.008,2.346,.151)
       if(near)B(x,y-.011,z+sign*(pierTread*.5+.0092),2.319,.032,.027,0xb3b9b6)
    }
    for(const t of S){
       const X=x+t*1.081
       R(X,start+.91,z0,X,start+up*15+.91,z1,.035,grip,7)
       for(let n=0;n<5;n++){
          const z=z0-(.725+n*3.371)*sign*pierTread,y=start+(.725+n*3.371)*up
          R(X,y-.02,z,X,y+.916,z,.024,steel,5)
       }
    }
    if(j===5)return
    const y=start+up*15,z=z1+(sign<0?.962:-1.046)
    B(112.973,y-.123,z,4.941,.246,sign<0?1.921:2.089,0x777b7d)
    if(near){
       B(112.977,y+2.228,z,2.134,.07,.316,0xffedca)
       const Z=sign<0?5.627:-2.719
       B(112.97,y+1.213,Z,4.947,2.411,.122,0xd5d0c7)
       B(112.938,y+1.459,Z+sign*.092,1.668,.535,.065,0x243842)
       label(j===4?1:6,112.938,y+1.459,Z+sign*.133,1.598,.478,sign>0?0:PI)
    }
 }
 function stairWell(){
   B(110.413,9.336,.493,.182,18.67,6.739,0xc4bbac)
   B(115.538,9.317,.464,.176,18.673,6.786,0xc9c3ba)
   B(112.968,9.361,-2.896,5.244,18.724,.173,0x978d81)
   B(112.948,9.143,5.837,5.237,12.26,.194,0xb9b8b3)
   B(112.975,9.447,1.603,.117,18.833,4.733,0xb5aca0)
   B(114.238,1.537,4.112,2.438,3.039,.286,0x847e76)
   B(111.739,pierH+1.615,4.129,2.54,3.227,.219,0x8e8b86)
   B(112.968,pierH+3.161,4.026,5.262,.418,.334,black)
   label(1,111.738,2.989,4.314,2.202,.445)
   label(3,114.247,pierH+3.151,4.203,2.386,.372)
   for(let i=0;i<6;i++)k.phases(function pierFlight(){flight(i)})
 }
 function stands(){
   const h=pavilionH,u=outsideU,a=outsideTop
   // Broad timber risers split into two seating banks and three stair
   // runs. Below the upper six rows a sheltered passage crosses the pier.
   if(far){
      B((a+u)/2,3.121,0,hypot(u-a,h),.239,13.77,board,0,0,-atan2(h,u-a))
      B(123.37,2.049,0,5.701,4.207,13.514,grey)
      return
   }
   for(const z of [-5.842,0,5.842]){
     const d=z===0?2.447:1.827
     for(let i=0;i<outsideCount;i++){
        const x=u-(i+.5)*outsideStep,y=(i+1)*stadiumRise
        B(x,y-.113,z,outsideStep-.0011,.226,d,board)
        if(near)B(x+.142,y-.016,z,.029,.034,d-.014,0x594e42)
     }
     if(z!==0)rail(a,z>0?6.791:-6.791,u,z>0?6.791:-6.791,h,.013,false)
   }
   for(const z of [-3.076,3.076]){
     for(let i=0;i<12;i++){
       const x=u-(i+.5)*.9,y=(i+1)*.54
       B(x,y-.282,z,.897,.564,3.666,board)
       if(near)for(let j=1;j<=3;j++)B(x+.451,y-j*.135,z,.011,.014,3.659,0x574f45)
       if(i%3===1)guest(x+.343,z+.48,y>.3?half:0,y-.541,.54,'view')
       if(i%5===3||z>0&&i===10)guest(x+.343,z-.811,half,y-.541,.54,'view')
     }
   }
   for(const t of S){
      const z=t*4.917
      R(a,h+.891,z,u,.898,z,.035,grey,6)
      for(let j=0;j<=12;j++)B(u-j*.9,j*.54+.43,z,.055,.962,.053,grey)
      R(a,h+.038,t*6.717,u,.071,t*6.717,.109,black,6)
      B(124.711,2.778,t*6.422,.286,5.39,.315,grey)
   }
   B(125.889,1.736,0,.251,3.491,13.554,grey)
   for(let j=0;j<4;j++)B(121.702+j*1.114,5.379-j*.672,0,.271,.33,13.417,black)
   for(let j=0;j<36;j++)B(123.569,3.679,-6.496+j*.37,5.302,.16,.128,0x6a6358,0,0,-.54)
   // Narrow stair up the north edge, with both railings in relief.
   B(54.34,h-.108,-8.736,3.488,.208,2.707,grey)
   for(let j=0;j<outsideCount;j++){
      const x=66.86-(j+.5)*outsideStep,y=(j+1)*stadiumRise
      B(x,y-.118,-8.752,.297,.236,2.524,0x656b6d)
      if(near)B(x+.144,y-.02,-8.752,.027,.044,2.569,grip)
   }
   for(const z of [-9.985,-7.478])rail(56.06,z,66.86,z,h,0,false)
   rail(52.526,-9.982,56.069,-9.982,h,h,false)
   rail(52.536,-9.965,52.536,-7.364,h,h,false)
 }

 function pavilion(){
   const h=pavilionH
   // The public hall is open through the center of the channel-glass
   // enclosure. Large end rooms are visible behind darker glazing.
   B(86.84,h-.132,0,68.33,.264,15.486,board)
   B(86.841,h-.338,0,68.351,.209,15.644,0x41504e)
   B(67.031,2.961,0,28.389,5.872,15.016,0x3e5256)
   B(118.221,2.961,0,5.212,5.874,15.023,0x334447)
   B(86.984,3.102,0,9.427,6.132,7.231,0x45433a)
   B(112.235,4.618,0,6.793,3.224,7.295,0x474948)
   B(86.712,h+1.223,-.044,9.952,2.52,7.047,0x949791)
   B(112.422,h+1.207,.123,6.959,2.539,7.319,0x888985)
   for(const t of S){
      const z=7.624*t
      B(86.768,4.756,z,67.311,2.768,.138,0x93b2ae)
      B(86.672,3.329,z+.073*t,67.51,.152,.215,black)
      if(far)continue
      B(86.773,5.918,z+.093*t,67.37,.118,.167,grey)
      for(let j=0;j<=49;j++){
         const x=52.929+j*1.382
         B(x,4.711,z+t*.091,.048,2.666,.056,0x6c8787)
         if(fine&&j<49)for(let i=1;i<4;i++)P(x+i*.345,4.711,z+t*.079,.023,2.665,0x719697,t<0?PI:0)
      }
      for(const [x,w,n] of [[66.96,28.019,15],[90.059,18.184,10],[111.975,16.404,9]]){
         P(x,1.652,z,w,3.283,glass)
         B(x,.118,z,w+.066,.206,.144,grey)
         for(let j=0;j<=n;j++)B(x+w*(j/n-.5),1.65,z+.021*t,.071,3.299,.102,black)
      }
      for(let j=0;j<11;j++){
         const x=54.31+j*6.372
         B(x,1.657,t*7.295,.244,3.341,.228,0x47524f)
         if(near)B(x,4.712,t*7.71,.071,2.709,.048,0x91a6a2)
      }
      const x=t>0?120.754:52.714
      B(x,4.709,0,.114,2.671,15.335,0x9cbdb7)
      B(x+t*.04,3.331,0,.198,.149,15.424,black)
      P(x+t*.118,1.683,0,15.31,3.236,glass,half)
      for(let j=-5;j<=5;j++)B(x+t*.132,1.642,j*1.479,.106,3.288,.072,black)
      for(let j=-28;j<=28;j++)P(x+t*.065,4.722,j*.264,.019,2.612,0x78948f,t*half)
      for(let j=0;j<4;j++)B(83.664+j*8.398,3.032,t*5.867,.205,6.087,.264,black)
      B(liftU,3.693,z+t*.111,4.46,.552,.221,0x26363a)
      label(t<0?8:1,liftU,3.695,z+t*.243,3.045,.464,t<0?PI:0)
      for(const p of S){
         B(liftU+p*2.232,1.644,z,.196,3.198,.318,black)
         B(liftU+p*2.192,1.591,z+.73*t,.116,3.189,1.383,grey)
         P(liftU+p*2.126,1.657,z+.72*t,1.232,2.928,glass,half)
         B(liftU+p*2.082,1.233,z+1.213*t,.071,.556,.052,grip)
      }
      if(t>0)rail(52.981,7.643,120.59,7.643,h,h,true,black)
      else rail(56.044,-7.55,120.58,-7.55,h,h,true,black)
      rail((t<0?52.882:120.56),-7.32,t<0?52.882:120.56,t<0?7.38:-6.664,h,h,true,black)
      for(let j=0;j<4;j++){
         const x=57.42+j*6.449
         B(x,h+.312,5.879*t,4.91,.247,.736,0x877264)
         B(x,h+.13,5.874*t,4.544,.284,.521,grey)
         if(j%2===1)guest(x+.722,t*5.867,t===-1?0:PI,h,.443)
      }
   }
   if(far)return
   for(const t of S)rail(120.654,t*1.27,120.654,t*4.835,h,h,true,black)
   rail(120.654,6.713,120.654,7.363,h,h,true,black)
   B(101.451,4.574,2.294,4.136,3.327,3.632,0x40414a)
   lift(0,5);lift(h,6)
   for(let j=0;j<4;j++){
     B(82.344+j*8.677,5.737,0,.349,.531,14.806,0x425152)
     if(near)B(83.306+j*8.677,5.717,0,.166,.101,12.78,0xfff6cf)
   }
   for(const t of S){
      const at=t<0?82.146:115.678
      B(at,1.532,0,.34,3.067,6.829,0x4c5454)
      label(8,at-t*.186,2.492,0,2.012,.468,-t*half)
      for(let i=0;i<5;i++)B(at-t*.184,1.447,(i-2)*.884,.106,2.813,.038,grip)
      if(t<0)B(101.462,h+1.532,.444,4.126,3.064,.127,0x404847)
      for(let i=0;i<6;i++)B(87.285+i*1.335,h+1.17,t*3.527,.063,2.276,.042,0xa5a594)
   }
 }
 function shade57(){
   const h=pavilionH,begin=55.481,end=119.09,length=end-begin
   const saddle=(u,v)=>h+5.061+.656*v*v+1.184*v*cos(u*PI)-.359*abs(sin(u*PI))
   const linen=0xdeddd4,div=near?9:5,N=5*div
   const g=new T.BufferGeometry(),p=[],idx=[]
   for(let i=0;i<=N;i++){
      const u=i/div,x=begin+length*i/N
      for(let j=0;j<=div;j++){
         const v=j/div*2-1,y=saddle(u,v),z=v*(7.322-.557*abs(sin(u*PI)))
         p.push(x,y,z)
         if(i===N||j===div)continue
         const a=i*(div+1)+j
         idx.push(a,a+1,a+div+1,a+div+1,a+1,a+div+2)
      }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
   k.add(g,far?linen:mats.sail)
   g.dispose()
   if(far)return
   if(near)for(let i=1;i<N;i+=2){
     for(let j=0;j<div;j++){
        const a=(i*(div+1)+j)*3
        R(p[a],p[a+1]-.017,p[a+2],p[a+3],p[a+4]-.017,p[a+5],.012,0x968f88,4)
     }
   }
   for(const t of S)for(let i=0;i<=5;i++){
      const x=begin+length*i/5,z=t*7.322,y=saddle(i,t)
      R(x,h+.031,t*6.457,x,y+.331,t*7.594,.087,grey,7)
      R(x,h+.042,t*7.272,x,y+.228,t*7.571,.024,grip,5)
      R(x,y,z,x,y+.211,t*7.608,.037,black,5)
      B(x,h+.117,t*6.451,.393,.164,.454,black)
      if(!near||i===5)continue
      for(let j=0;j<5;j++){
         const a=i+j/5,b=a+.2
         R(begin+length*a/5,saddle(a,t),t*(7.322-.557*abs(sin(a*PI))),begin+length*b/5,saddle(b,t),t*(7.322-.557*abs(sin(b*PI))),.024,grey,4)
      }
   }
 }

 function roofLandscape(){
   // The existing marine shell keeps its roof outside the perimeter
   // walk. A single fine-grain layer runs across the open plaza.
   surface(rect(.229,-17.384,200.207,17.384),.028,3,[rect(110.423,-2.884,115.491,3.912)])
   const garden=near?window.CityBotanical?.(k,{name:'Pier 57',seed:570139,fine}):null
   function curb(poly,height,w=.149){
      const a=[],idx=[],color=new T.Color()
      const edge=poly.map(([x,z],i)=>{
         const [X,Z]=poly[(i+1)%poly.length],L=hypot(X-x,Z-z)
         return [(Z-z)/L,(x-X)/L]
      })
      const orient=T.ShapeUtils.area(poly.map(([x,z])=>new T.Vector2(x,z)))<0?-1:1
      const path=poly.map(([x,z],i)=>{
         const [A,B]=edge[i],[C,D]=edge[(i+edge.length-1)%edge.length]
         const f=w*orient/max(.412,1+A*C+B*D),X=(A+C)*f,Z=(B+D)*f
         return (d,h)=>[x+d*X,height(x)+h,z+d*Z]
      })
      const corner=(p,i)=>i===0?p(-.424,.022):i===1?p(.776,.022):i===2?p(.831,-.036):i===3?p(.499,-.083):p(.491,.031-height(p(0,0)[0]))
      for(let i=0;i<poly.length;i++){
         const p=path[i],q=path[(i+1)%poly.length]
         for(let j=0;j<4;j++){
            const n=a.length/3
            a.push(...corner(p,j),...corner(q,j),...corner(q,j+1),...corner(p,j+1))
            if(orient>0)idx.push(n,n+1,n+2,n,n+2,n+3)
            else idx.push(n+2,n+1,n,n+3,n+2,n)
         }
         if(!near)continue
         const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],L=hypot(X-x,Z-z)
         if(L>2.01){
            for(let j=1;j<round(L/1.836);j++){
               const v=j/round(L/1.836),u=x+(X-x)*v,r=z+(Z-z)*v
               B(u,height(u)+.022,r,.008,.007,w*1.22,0x948f88,atan2(z-Z,X-x))
            }
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);k.add(g,stone);g.dispose()
   }
   const blooms=[0xdbac24,0xece5d7,0xb55c83,0x9477c3,0x7776a5,0xbc5241,0xc55a85]
   function border(x,z,w,d,y,n,palette){
      const color=blooms[palette%blooms.length]
      B(x,y+.033,z,w,.111,d,0x4a502f)
      if(!garden)return
      for(let j=0;j<n;j++){
         const a=x+w*((j+.421*rng())/n-.5),v=z+d*(rng()-.5)*.796,h=.319+.297*rng()
         garden.add(j%5===1?'grass':j%3===1?'annual':'perennial',a,y+.011,v,.527+.387*rng(),h,
           j%5===2?blooms[(palette+1)%blooms.length]:color)
      }
      for(let j=0;j<w/1.03;j++)garden.add(j%2?'laurel':'grass',x-w*.5+.413+j*1.001,y+.007,z,.918,.417+.132*rng(),color)
   }
   for(const [i,loop] of gardens57.entries()){
      const h=i===2?()=>.103:x=>.054+.00753*x
      surface(loop,h,5)
      if(!far)curb(loop,h,i<2?.274:.197)
   }
   if(!far){
      // A staggered set of circular daylight wells embedded in the turf.
      for(let j=0;j<6;j++)for(let i=0;i<10;i++){
         const x=136.718+2.492*i+(j%2)*.885,z=-4.501+j*1.81
         if(!CityGeo.contains(gardens57[2],x,z)||!CityGeo.contains(gardens57[2],x+.651,z-.471)||
             !CityGeo.contains(gardens57[2],x-.633,z+.473))continue
         R(x,.084,z,x,.128,z,.614,0x6d757b,near?18:9)
         R(x,.123,z,x,.137,z,.562,0xa6bfd6,near?18:9)
         if(fine)R(x,.134,z,x,.148,z,.512,0x9cb8cb,16)
      }
   }
   for(const t of S){
      for(const [x,z,w] of shafts57){
         const y=x>100?3.034:3.495
         B(x,y*.5,t*z,w,y,2.744,0x53606c)
         B(x,y-.049,t*z,w+.104,.128,2.862,0x707a7f)
         if(far)continue
         const n=round(w/3.124)
         for(let i=0;i<=n;i++){
            const a=x+w*(i/n-.5)
            B(a,y*.5,t*z,.235,y+.082,2.976,0x828789)
            if(near){
               B(a+.344,2.133,t*(z-1.41),.195,.197,.227,0x454846)
               B(a+.344,2.033,t*(z-1.422),.148,.047,.172,0xfff4e2)
            }
         }
         if(near){
            for(let i=1;i<6;i++)for(const p of S)B(x,i*.49,t*z+p*1.374,w-.04,.011,.015,0x354048)
            R(x-w*.475,.96,t*(z-1.646),x+w*.475,.96,t*(z-1.646),.026,grip,5)
         }
         border(x,z*t,w-.16,2.374,y+.024,round(w*1.983),t<0?2:0)
         border(x,t*(z-1.925),w-.113,.654,.117,round(w*1.246),t<0?4:2)
      }
      for(const [x,w,z,col] of [[76.776,13.876,10.667,1],[92.336,9.366,9.989,0],[111.416,10.299,10.127,2],...(t>0?[[58.946,12.517,10.157,3]]:[])]){
         if(far)continue
         const v=z*t,h=.454
         const loop=[[x-w*.5,v-.327],[x-w*.416,v-1.047],[x-.973,v-.798],[x+w*.311,v-1.117],[x+w*.5,v+.112],[x+w*.359,v+.976],[x-2.159,v+.874],[x-w*.455,v+.718]]
         surface(loop,h-.016,5);curb(loop,()=>h,.24)
         border(x,v,w*.707,1.003,h-.016,round(w*2.513),col)
      }
   }
   const ext=187.338
   B(192.732,1.736,0,10.639,3.451,21.417,0x495364)
   B(192.727,3.534,0,10.791,.181,21.655,0x777e81)
   if(!far){
     border(192.782,0,10.572,20.985,3.591,173,3)
     if(garden)for(let j=0;j<46;j++)garden.add('grass',187.692+rng()*9.964,3.59,rng()*20.02-10.01,1.454,.732+rng()*.378,0xe2e2d7)
     B(ext,1.908,0,.265,2.878,9.399,0x22282e)
     for(let j=-3;j<=3;j++)B(ext-.198,1.735,j*1.404,.163,2.299,.088,grip)
     B(ext-.091,2.891,0,.637,.421,8.899,grey)
     label(13,ext-.442,2.912,0,3.407,.33,-half)
     for(const p of S)for(let i=0;i<6;i++)B(ext-.047,1.697,p*(5.02+i*1.085),.041,3.33,.023,0x314249)
   }
   garden?.flush()
 }
 function lawnGuests(){
   if(!near)return
   const locations=[[13.986,-5.59,1.844,1],[18.381,4.675,-0.958,0],[20.569,-6.297,-0.481,0],[27.487,3.776,0.618,1],[32.471,-6.127,-1.438,1],[34.032,1.72,-0.451,0],[38.064,4.163,2.891,1],[162.696,-2.886,-1.779,1],[173.461,2.589,-1.54,1],[179.924,5.511,-1.58,0]]
   const colors=[0x834a3b,0x465c69,0x966641,0xc89441,0x447e79,0xc6a28b,0x61597b]
   for(const [j,[x,z,a,duo]] of locations.entries()){
      const w=duo?1.042:.681,d=.736,y=lawnFloor57(x,z),pitch=x<90?.00753:0
      G(x,y,z,a,()=>{
         const persons=duo?[-1,1]:[0]
         for(const p of persons){
            const u=.504*p,v=-.232+.101*p
            guest(u,v,-p*.28,.012+pitch*(u*cos(a)+v*sin(a)),.011,'picnic',-p*.522)
         }
         if(j===1||j===7)return
         const h=(u,v)=>.012+pitch*(u*cos(a)+v*sin(a))
         const p=[],c=[],idx=[],g=new T.BufferGeometry(),tint=new T.Color(colors[j%colors.length]),n=8
         for(let i=0;i<=n;i++)for(let t=0;t<=n;t++){
            const u=(2*i/n-1)*w+.012*sin(j+t),v=(2*t/n-1)*d+.013*cos(i+j*5)
            const wrinkle=sin(i*3.611+j)*cos(t*1.719+j),seam=t===1||t===n-1
            p.push(u,h(u,v)+.006*wrinkle,v)
            const f=.791+.15*wrinkle+(seam?.514:0)
            c.push(tint.r*f,tint.g*f,tint.b*f)
            if(i===n||t===n)continue
            const s=i*(n+1)+t
            idx.push(s,s+1,s+n+1,s+n+1,s+1,s+n+2)
         }
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setAttribute('color',new T.Float32BufferAttribute(c,3))
         g.setIndex(idx);k.add(g,k.pigments);g.dispose()
         const u=w*.764,v=d*.684,Y=h(u,v)
         kettle(u,Y,v,.132,.046,ivory)
         kettle(u,Y+.133,v,.019,.051,0x2a3032)
         B(-u,h(-u,v)+.014,v,.134,.039,.183,ivory,.416)
         B(-u,h(-u,v)+.037,v,.138,.009,.19,j%2?0x816551:0x537273,.416)
      })
   }
 }

 function ironwork(){
   for(const t of S){
      const outer=17.83*t,inner=16.72*t
      B(100,3.821,outer,197.931,.176,.143,reed)
      B(100,3.898,inner,197.943,.145,.134,mint)
      B(100,3.124,outer,197.929,.137,.149,reed)
      B(100,1.225,inner,198.195,.117,.119,grey)
      B(100,.136,inner,198.177,.094,.098,black)
      for(let j=0;j<32;j++){
         const x=1.12+j*6.374
         R(x,.063,inner-.503*t,x,3.948,outer,.123,reed,5)
         R(x,.038,inner-.34*t,x,3.963,inner,.076,mint,5)
         B(x,3.792,t*17.176,.127,.208,1.514,mint)
         if(far||j===31)continue
         R(x,3.127,outer,x+3.187,3.784,outer,.046,mint,4)
         R(x+3.187,3.784,outer,x+6.374,3.127,outer,.046,mint,4)
         B(x,.186,t*16.311,.448,.279,.693,0x798982)
         B(x,3.117,t*17.371,.428,.217,.236,0xd6d6bf)
         if(near){
           P(x+3.187,.667,inner,6.366,1.027,mesh)
           for(let m=0;m<3;m++)B(x+.336+2.121*m,.648,inner,.062,1.252,.093,grey)
           R(x+.18,.208,inner,x+6.42,3.83,outer,.011,grey,4)
           R(x+.11,3.83,outer,x+6.24,.208,inner,.011,grey,4)
           if(j%2===0)B(x,4.32,t*17.622,.075,.923,.079,grey)
           if(j%2===0)R(x,4.645,t*17.631,x,4.789,t*17.631,.124,0xdcdad1,7)
         }
      }
      if(!far)for(const [j,x] of seats57.entries()){
         const z=t*15.097
         B(x,.264,z,3.827,.413,.704,0x41403a)
         B(x,.457,z,4.097,.114,.813,board)
         if(near){
            for(let i=-3;i<=3;i++)B(x,.512,z+i*.101,4.073,.016,.011,0x493f37)
            for(let p of S)B(x+p*1.777,.279,z,.067,.43,.774,grey)
            if(j%4===1||j%4===2)guest(x-.36,z,t>0?0:PI,0,.518)
            if(j%4===2)guest(x+.337,z,t>0?0:PI,0,.518)
         }
      }
   }
   if(!far){
      rail(.754,-16.558,.754,16.521,.02,.02,false)
      rail(199.757,-16.546,199.757,16.658,.02,.02,false)
   }
 }

 function docks(){
   // Main sea-green load bays. A pair of open doors bisects the ground
   // glazing, with a clear aisle to the stair landing across the hall.
   const pitch=206.842/25
   for(let j=6;j<=23;j++){
      const x=(j+.5)*pitch,z=17.984+x*.00259
      G(x,0,z,-.00259,()=>{
         const center=j===13
         for(let i=-2;i<=2;i++){
            const u=i*1.464
            if(!center||abs(i)>1){
               P(u,1.976,0,1.479,3.723,glass)
               B(u-.716,1.94,.031,.076,3.706,.159,black)
            }
            P(u,5.109,0,1.461,2.473,glass)
            B(u-.716,5.114,0,.086,2.492,.153,black)
         }
         if(!center)B(0,2.654,.016,7.502,.111,.162,black)
         B(0,4.055,.027,7.532,.123,.191,black)
         if(center){
           for(const t of S){
              B(t*1.89,1.968,0,.492,3.941,.329,0x488879)
              B(t*1.826,.208,.012,.54,.328,.383,0x254844)
              B(t*1.735,1.379,.763,.11,2.727,1.427,black)
              P(t*1.649,1.422,.755,1.265,2.456,glass,half)
              B(t*1.585,1.23,1.226,.057,.831,.08,grip)
              label(2,t*2.87,1.951,.085,1.357,.361)
              label(16,t*1.114,3.192,-.14,.682,.263,PI)
           }
           B(0,3.348,0,3.671,1.043,.226,0x1d333c)
           label(1,0,3.398,.129,2.981,.584)
         }else if(j%3===0&&near){
           label(0,0,1.601,.029,.823,.278)
         }
      })
   }
   for(const [a,b] of [[48.267,109.991],[113.401,202.36]]){
      const x=(a+b)/2
      B(x,.3142,17.586+x*.00259,b-a,.463,.428,0x304144, -.00259)
      B(x,.5576,17.586+x*.00259,b-a,.066,.503,black,-.00259)
   }
 }
 function discovery(){
   const w=8.28,z=7.217,h=3.365,wallX=30.816,light=0xf3eee5
   const A=0xf1ede0,metal=0xaaaaa6,ink=0x232a31,smoke=0x8a9090
   // Classroom floor, marine glass dividers, display and touch tables.
   surface(rect(30.107,-3.669,48.188,14.836),liftFloor,4)
   B(39.136,4.366,5.575,18.117,.282,18.503,0xe2dacc)
   B(30.339,2.193,5.544,.274,4.273,18.587,0xe6e2d5)
   B(39.213,2.174,-3.552,17.995,4.231,.163,A)
   B(39.221,2.176,14.696,18.136,4.23,.161,A)
   B(48.197,2.176,1.279,.221,4.231,9.733,A)
   B(48.277,3.538,7.997,.248,1.415,3.677,A)
   for(const t of S){
      B(48.282,1.482,7.994+t*1.686,.216,2.862,.184,metal)
      P(47.679,1.532,7.994+t*1.698,1.213,2.743,glass)
      B(47.294,1.23,7.993+t*1.65,.057,.626,.073,smoke)
   }
   for(const v of [14.531,-3.407]){
      B(39.288,.198,v,17.509,.216,.087,0x767572)
      B(39.284,4.104,v,17.506,.122,.087,0x969388)
   }
   for(const v of [-2.16,1.264,11.911,13.469])B(30.526,2.084,v,.054,3.769,.023,0xc8bfad)
   label(24,48.456,3.047,8.041,2.774,.415,half)
   label(16,48.124,2.891,8.012,.829,.264,-half)
   B(wallX-.173,2.061,z,.293,h+.215,w+.184,ink)
   B(wallX-.033,2.061,z,.087,h+.109,w+.103,0x1c2729)
   if(!near)return
   const data=discoveryMaterial(k)
   k.parent.userData.discovery={clock:data.clock,focus:data.focus}
   P(wallX+.022,2.061,z,w,h,data.screen,half)
   for(let i=1;i<4;i++)B(wallX+.029,2.061,z+(i-2)*w/4,.012,h+.099,.009,0x1b323c)
   for(let i=1;i<3;i++)B(wallX+.03,2.061+(i-1.5)*h/3,z,.013,.009,w+.122,0x253a42)
   for(const x of [38.418,42.118]){
      B(x,.898,z,1.612,.203,4.061,A)
      B(x,.994,z,1.476,.059,3.859,ink)
      P(x,1.027,z,3.701,1.317,data.screen,half,-half)
      for(const t of S){
         B(x,.147,z+t*1.919,1.544,.128,.136,A)
         B(x,.886,z+t*1.906,1.593,.166,.184,light)
         for(const p of S)B(x+p*.721,.557,z+t*1.921,.147,.948,.143,A)
      }
      for(const t of S)B(x+t*.731,.245,z,.134,.146,3.877,0xd5d1c6)
      if(x>40)guest(x-.99,z-.831,half,liftFloor,0,'browse')
   }
   for(const t of S){
      const z0=z+t*5.121
      for(const x of [34.484,40.281,46.379])B(x,2.144,z0,.081,4.166,.083,metal)
      for(const x of [37.412,43.317]){
         B(x,4.133,z0,6.068,.149,.106,A)
         B(x,.147,z0,5.897,.154,.116,A)
         P(x,2.164,z0,5.919,3.887,glass)
         for(let i=0;i<9;i++){
            const u=x-2.263+i*.562,y=2.976-.171*i
            for(let j=0;j<4;j++)B(u+.143*j,y+.165*j,z0+.019,.241,.088,.015,0xb2d5ca,0,0,.273*(-1)**j)
         }
      }
   }
   for(let i=0;i<8;i++){
      const x=31.398+2.287*i
      B(x,4.214,5.665,.028,.032,17.83,0xc8c6be)
      for(let j=0;j<5;j++)kettle(x,4.174,-1.379+j*3.552,.048,.073,0xfff6d8)
   }
   for(const x of [33.441,38.237,43.644]){
      B(x,.924,-.767,2.671,.122,1.363,A)
      for(const m of S){
         B(x+1.132*m,.486,-.763,.093,.813,1.126,metal)
         for(const j of S){
            kettle(x+.747*j,.526,-.756+m*1.122,.078,.283,0x3e6392)
            kettle(x+.747*j,.078,-.756+m*1.122,.473,.077,0x293d64)
         }
      }
   }
 }

 function casework(){
   const z=marketV,night=0x1d2025,beam=0x313a3e,pipe=0x7c8288
   for(let j=0;j<13;j++){
      const x=203.896+j*3.811
      B(x,4.293,z,.133,.162,5.043,beam)
      if(near){
         B(x,4.297,z-1.772,.628,.065,.157,0x918a79)
         B(x,4.297,z+1.621,.762,.074,.131,0x999284)
         for(const t of S){
            const v=z+t*1.228
            B(x,4.771,v,.049,1.163,.053,grey)
            kettle(x,4.113,v,.174,.113,night)
            kettle(x,4.101,v,.016,.091,0xffe7ba)
         }
      }
   }
   for(const [v,y,r,c] of [[-1.542,4.645,.133,0xa63826],[-1.125,4.727,.153,0x949188],[.342,4.702,.154,0xa53f32],[.752,4.842,.105,0x8e9597],[1.632,4.559,.083,0x939686]])
      R(201.629,y,z+v,251.661,y,z+v,r,c,8)
   B(227.161,4.927,z-.477,49.219,.737,.684,0x575c5c)
   for(let i=0;i<25;i++)B(202.963+i*1.998,4.947,z-.478,.064,.792,.768,0x858989)
   for(const x of [229.787,247.78]){
      const off=x>240?0:-.47
      B(x,3.676,z, .167,.629,3.134,0x213f4a)
      label(x>240?5:8,x+.098,3.687,z+off,2.628,.541,half)
      label(16,x-.093,3.689,z,1.184,.397,-half)
      for(const t of S)B(x,4.341,z+t*1.167,.047,.952,.047,grey)
   }
   if(!near)return
   // The old winery frontage sits behind a long glowing bank of cases.
   for(let j=0;j<8;j++){
      const x=205.112+6.114*j,v=z+2.343
      for(const t of S){
         B(x+t*2.713,2.627,v,.086,2.357,.114,0x4a3d32)
         B(x+t*.83,2.55,v,.106,2.467,.107,0x654a2c)
      }
      for(let q=0;q<3;q++){
         B(x,1.776+.664*q,v,5.29,.061,.095,0x9f773e)
         B(x,1.731+.664*q,v-.038,5.124,.026,.024,0xffdfa1)
      }
      for(let q=0;q<18;q++){
         const X=x+(q%9-4)*.568,h=1.816+floor(q/9)*.664
         B(X,h+.131,v+.021,.112,.257,.069,q%3?0x655126:0x693b2d)
         B(X,h+.312,v+.023,.061,.113,.052,0x9b783a)
         P(X,h+.105,v-.018,.093,.089,ivory,PI)
      }
      for(let q=-1;q<=1;q++)B(x+q*1.432,1.162,z+2.207,.034,1.265,.105,0x958167)
   }
   // The right-hand mural is an abstract diagram of the riverfront.
   for(let j=0;j<3;j++){
      const x=210.132+16.112*j,v=z-2.519
      B(x,2.178,v,15.562,3.209,.046,0xc1bdb3)
      for(let i=0;i<11;i++){
         const u=x-6.991+i*1.397
         B(u,2.23,v+.029,.011,3.028,.016,0x9d9485)
         B(u,1.504+.272*sin(i*.627),v+.051,1.443,.081,.018,0x5a948a,0,0,.119*cos((i+.5)*.627))
         B(u,2.936+.211*cos(i*.77),v+.077,1.462,.053,.018,0xdb734b,0,0,-.122*sin((i+.5)*.77))
         for(let n=0;n<3;n++)B(u-.436+n*.38,2.203,v+.099,.025,.853+.18*sin(i),.014,0x938778,0,0,.315)
         if(i%4===0)R(u,2.242,v+.109,u,2.242,v+.139,.093,0x32758e,7)
      }
      B(x,1.69,v+.133,2.753,.494,.088,0x356569)
      label(j===0?7:j===1?21:13,x,1.69,v+.191,2.681,.448)
   }
   for(const x of [221.566,241.886]){
      const v=z-2.432
      B(x,1.196,v+.097,.54,.811,.181,0x9a3526)
      B(x,1.179,v+.199,.407,.641,.061,0x340e0c)
      kettle(x,.96,v+.261,.474,.117,0xdc4c38)
      B(x,1.443,v+.276,.159,.184,.119,0x818784)
      B(x,.904,v+.28,.381,.057,.274,0x75706b)
   }
   for(let j=0;j<5;j++){
      const x=208.882+j*9.034
      for(let i=0;i<3;i++)for(const t of S)B(x+i*.417,.094,z+.122*t,.086,.018,.325,0x3e4852,-t*.589)
      R(x+1.824,.085,z,x+1.824,.099,z,.446,j%2===0?0xca5939:0x377481,19)
      R(x+2.482,.086,z+.428,x+2.482,.102,z+.428,.347,0x4b9d93,17)
   }
 }

 function print57(U,V,W,H,x,y,z,w,h,a=0){
    for(let i=0;i<4;i++)signPlane.attributes.uv.setXY(i,(U+.44+i%2*(W-.88))/1024,1-(V+.44+(i<2?0:H-.88))/512)
    k.add(signPlane,mats.art57,placement.makeRotationY(a).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 function gallerySofa(x,z,a,c,occupied){
    G(x,0,z,a,()=>{
       const g=new T.BufferGeometry(),points=[],ind=[]
       const n=fine?14:9
       for(let j=0;j<=n;j++){
          const t=j/n*3.576-1.788,u=sin(t),v=-cos(t)
          const h=.608+.331*(1-(t/1.788)**2)
          for(const [scale,y] of [[.327,.172],[.511,.34],[.474,h-.073],[.441,h],[.376,h-.011],[.35,h-.064],[.316,.383]]){
             points.push(scale*u,y,scale*v)
          }
          for(let i=0;i<6&&j<n;i++){
             const q=7*j+i
             ind.push(q,q+1,q+7,q+7,q+1,q+8)
          }
       }
       for(const p of [0,n*7]){
          for(let i=1;i<6;i++)if(p)ind.push(p,p+i+1,p+i);else ind.push(p,p+i,p+i+1)
       }
       g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(ind);k.add(g,c);g.dispose()
       kettle(0,.153,0,.226,.378,c,12)
       k.sphere(0,.378,.041,.415,.083,.394,c)
       kettle(0,.006,0,.139,.226,black)
       if(occupied)guest(0,.077,.037,0,.455,'view',-.134)
    })
 }
 function roomChair(x,z,a,c,index){
    G(x,0,z,a,()=>{
       B(0,.456,0,.434,.052,.437,c)
       B(0,.863,-.201,.438,.084,.049,c)
       for(const t of S){
          B(.192*t,.456,-.197,.033,.869,.044,c)
          B(.192*t,.221,.196,.036,.436,.036,c)
       }
       if(fine)for(let i=-1;i<=1;i++)B(i*.094,.666,-.189,.039,.366,.039,c)
       if(index%4===0||index%7===2)guest(0,.054,.042,0,.473,'diner')
    })
 }
 function lounge(){
   const flowers=near?window.CityBotanical?.(k,{name:'Pier 57 · atrium planting',seed:14771,fine}):null
   print57(1,257,1022,254,48.438,3.129,13.819,8.051,2.681,half)
   G(0,liftFloor,0,0,()=>{
      for(let j=0;j<3;j++){
         const x=53.772+j*8.274,z=13.471
         B(x,.017,z,6.371,.028,4.863,j%2?0xa39a90:0xbcae9d)
         if(near){
            for(let i=0;i<13;i++)B(x-3.034+i*.509,.034,z,.013,.007,4.67,0xa3998c)
            for(const t of S)B(x,.036,z+t*2.292,6.031,.009,.057,0x928879)
            gallerySofa(x-1.388,z-.802,.914,j%2?0xc75933:0xdfd7bf,j!==0)
            gallerySofa(x-1.521,z+.689,2.213,0xb8ac98,j===2)
            gallerySofa(x+.747,z+1.421,3.462,0xc34523,j===1)
            gallerySofa(x+1.43,z+.31,-1.77,j%2?0xaaa396:0xad3532,j===0)
            if(j===1)gallerySofa(x+.756,z-1.296,-.486,0xe1c7a7,true)
            else{
               k.sphere(x+.361,.349,z-1.317,1.196,.381,.556,0xaf2229)
               k.sphere(x-.39,.535,z-1.557,.718,.39,.351,0xb2232c)
               k.sphere(x+1.122,.398,z-1.617,.569,.313,.362,0xad232c)
            }
         }
         kettle(x,.37,z,.081,.566,j%2?0xa97a45:0x363438,12)
         kettle(x,.052,z,.347,.081,grey)
         kettle(x,.041,z,.039,.362,black,10)
         if(near){
            B(x+.142,.467,z+.086,.223,.032,.31,ivory,.372)
            kettle(x-.287,.455,z,.168,.078,0xd1cebc,8)
            flowers?.add('laurel',x-.287,.576,z,.227,.179)
         }
      }
      for(let j=0;j<7;j++){
         const x=[78.618,86.867,95.072,119.979,128.221,136.483,144.815][j],z=13.664
         B(x,.789,z,4.279,.111,1.367,j%3?0xa16c44:0xc49861)
         for(const t of S){
            B(x+t*1.596,.394,z,.217,.744,1.101,black)
            if(near)for(let i=0;i<4;i++)roomChair(x+(i-1.5)*1.001,z-.983*t,t<0?PI:0,(j+i)%5===1?0x3d4850:0xc04427,i+j+t+2)
         }
         if(!near)continue
         for(let i=0;i<3;i++){
            const X=x+(i-1)*1.313,Z=z+sin(i*1.693)*.217
            if(i===1){
               kettle(X,.844,Z,.194,.147,0xd0ceb3)
               flowers?.add('laurel',X,1.008,Z,.401,.242)
            }else{
               kettle(X,.844,Z,.017,.153,0xe4e1dc)
               kettle(X,.859,Z,.116,.062,i===0?0xb59065:0xb3cecc)
               B(X-.338,.857,Z,.19,.028,.232,0x61616a,.153)
            }
         }
      }
      for(const j of [6,7,8,9,10,11,14,15,16,17]){
         const x=(j+.507)*206.842/25,z=10.714,w=j<9?5.477:4.117
         B(x,.286,z,w,.572,.693,0xd0c9bb)
         B(x,.581,z,w-.134,.048,.539,0x534633)
         if(!near)continue
         for(let q=0;q<w*4;q++)B(x-w*.5+.056+q*.243,.291,z-.356,.045,.539,.038,0xbdb7a9)
         for(let i=0;i<w/.392;i++){
            const u=x+(i+.633)*.392-w*.5,v=z+rng()*.258-.129
            flowers?.add(i%3===0?'grass':'laurel',u,.576,v,.572+rng()*.283,.399+.43*rng(),0xe6c178)
         }
      }
      for(const j of [6,8,11,14,17]){
         const x=(j+.228)*206.842/25,z=16.971
         kettle(x,0,z,.663,.312,0x4c4d47,8)
         flowers?.add('laurel',x,.624,z,1.24,1.517)
         flowers?.add('grass',x,.612,z,.931,.819)
      }
      flowers?.flush()
   })
 }

 function stallSign(i,type,x,y,z,w,h,ry=0){
    const [a,b,W,H]=[[0,0,256,64],[0,64,256,128],[0,192,64,64],[64,192,192,64]][type]
    const u=i%4*256+a,v=floor(i/4)*256+b
    for(let j=0;j<4;j++)signPlane.attributes.uv.setXY(j,(u+1.5+j%2*(W-3))/1024,1-(v+1.5+(j<2?0:H-3))/1024)
    k.add(signPlane,mats.market,placement.makeRotationY(ry).scale(scale.set(w,h,1)).setPosition(x,y,z))
 }
 function kettle(x,y,z,h,r,c,n=7){
    R(x,y,z,x,y+h,z,r,c,n)
 }
 function plankBottle(x,y,z,r,h,c){
    kettle(x,y,z,h*.695,r,c)
    kettle(x,y+h*.657,z,h*.32,r*.419,c,5)
    if(fine){
       kettle(x,y+h*.936,z,.031,r*.548,grip,5)
       P(x,y+h*.387,z+r*.953,r*1.448,h*.248,ivory)
    }
 }
 function stool(x,z,yaw,c=0xd23b26,index=0){
    G(x,0,z,yaw,()=>{
       B(0,.724,0,.416,.078,.427,0x313639)
       B(0,1.114,-.192,.443,.071,.072,c)
       for(const t of S){
          B(t*.171,.599,-.175,.052,1.117,.055,c)
          B(t*.173,.377,.173,.051,.657,.053,c)
          if(fine)B(t*.186,.249,0,.037,.033,.403,c)
       }
       B(0,.248,.191,.394,.046,.041,c)
       if(index%3===1)guest(0,.027,.046,0,.772,'diner')
    })
 }
 function marketStall(i){
   const [x,z,w,d,face,name,col]=kiosks57[i],a=w/2,n=round(w/1.541)
   const light=0xffdfae,counter=0x242932,purl=0x465056
   G(x,liftFloor,z,face<0?PI:0,()=>{
      // The bar, bottle shelf and projecting fascia share a common
      // facing frame. Food, bottles and staff stay behind the counter.
      B(0,.489,-.434,w-.046,.949,.881,i%3===2?0xd8d4c4:col)
      B(0,.117,-.041,w-.038,.176,.154,counter)
      B(0,1.017,-.417,w+.09,.124,1.143,counter)
      B(0,.431,-d+.387,w-.023,.829,.653,grey)
      B(0,.967,-d+.364,w-.023,.076,.739,grip)
      if(i>2)B(0,1.624,-d+.075,w-.029,3.167,.144,i%4?0x44464b:0x282d31)
      B(0,3.186,-.116,w+.082,.108,.139,black)
      B(0,2.467,-.129,w+.096,.082,.103,black)
      B(0,3.334,-d+.26,w,.158,.173,black)
      if(near){
         const m=round(w/2.12)
         for(let j=0;j<m;j++)stallSign(i,3,-a+w*(j+.5)/m,.571,.018,w/m-.023,.745)
      }
      for(const t of S){
         B(t*(a-.061),1.63,-.14,.103,3.208,.136,black)
         B(t*(a-.073),1.665,-d+.162,.113,3.288,.149,black)
         B(t*(a-.059),3.16,-d*.51,.096,.154,d-.154,black)
         B(t*(a-.081),.568,-d*.552,.159,1.137,d*.889,counter)
         if(i!==2&&near){
            B(t*(a-.168),1.684,-.471,.047,1.212,.041,grip)
            B(t*(a-.168),2.24,-.529,.119,.051,.838,black)
         }
      }
      stallSign(i,0,0,2.823,-.059,min(w*.522,3.179),.596)
      B(.781,1.354,-.406,.453,.418,.237,black,.12)
      B(.803,1.354,-.273,.324,.246,.021,0x486679,.12)
      if(!near)return
      guest(-.286,-1.419,.108,.003,0,'clerk')
      if(i===5||i===0||i===3||i===12)guest(1.307,-1.642,-.392,.003,0,'market')
      if(i===7||i===11||i===9||i===14)guest(-.447,.836,PI-.143,0,0,'order')
      if(i<5||i===13){
         const seats=round(w*.672)
         for(let j=0;j<seats;j++){
            const u=w*.665*((j+.5)/seats-.5)
            const beam=(x+u*face)/8.27368
            if(i<3&&abs(beam-round(beam))*8.27368<.637)continue
            stool(u,.709,PI,i%2===0?0xb95638:0xa04331,j+i*2)
         }
      }
      B(a-.41,3.043,.441,.062,.063,1.212,purl)
      B(a-.41,2.779,.911,.038,.501,.031,counter)
      stallSign(i,2,a-.409,2.428,.901,.817,.817,half)
      stallSign(i,2,a-.429,2.428,.901,.817,.817,-half)
      const dark=0x151e23
      for(let j=0;j<n;j++){
         const u=(j+.5)*w/n-a
         B(u,2.343,-.586,.029,.816,.033,dark)
         kettle(u,1.952,-.586,.143,.17,dark)
         kettle(u,1.939,-.586,.018,.148,light)
         const m=-d+.366
         if(i!==0&&i!==1&&i!==2)stallSign(i,1,u,2.055,m,1.359,.751)
         B(u,1.349,-d+.378,1.007,.685,.432,j%2?0x46505a:0x7f8585)
         B(u,1.313,-d+.594,.815,.357,.057,0x272d33)
         if(fine)for(let p=0;p<3;p++)B(u-.26+p*.256,1.558,-d+.611,.061,.044,.061,p===1?0xb25329:grip)
      }
      const items=fine?11:6
      for(let j=0;j<items;j++){
         const x=(j+1)*(w-.449)/(items+1)-a+.245
         if(abs(x-.811)<.344)continue
         const pos=j%3===0?-.587:-.259
         if((j+i)%3===0)plankBottle(x,1.077,pos,.053,.221+.113*rng(),j%2?0x675226:0xa54b2d)
         else {
            kettle(x,1.078,pos,.089+.176*rng(),.081,(j+i)%3===1?0xe7dcba:col)
            if(j%3===2)kettle(x,1.161,pos,.021,.097,ivory)
         }
      }
      if(i===0){
         const count=fine?46:24
         for(let j=0;j<count;j++)plankBottle(-a+.199+(w-.398)*j/(count-1),3.228,-.141,.051,.277,j%5===1?0x985921:0x523524)
         for(let j=0;j<6;j++){
            const u=-1.962+.222*j
            B(u,1.339,-.711,.054,.511,.055,grip)
            B(u,1.497,-.66,.057,.057,.218,grip)
            B(u,1.697,-.66,.081,.321,.081,j%2?col:black)
         }
      }
      if(i===1||i===10||i===3){
         B(-a*.467,1.418,-.411,a*.724,.657,.527,glass)
         B(-a*.467,1.756,-.411,a*.736,.038,.549,grip)
         for(let n=0;n<3;n++)B(-a*.467,1.134+.186*n,-.422,a*.697,.057,.461,n===1?0xb48b49:0x9c6842)
      }
   })
 }

 function marketTrim(){
   const hallMetal=0x283139,ceiling=0x40454a,torch=0xffe9bf
   // A dark exhibition kitchen fronts the west side of the market.
   B(158.986,1.802,1.766,11.176,3.493,.344,hallMetal)
   B(159.004,3.941,4.123,11.129,.936,4.864,hallMetal)
   B(158.977,3.313,6.341,11.347,.418,.281,0xe6d4ad)
   B(155.913,1.642,-2.396,4.96,3.191,4.221,0x42464c)
   B(156.102,2.608,-.199,1.552,.361,.143,0x1d252f)
   for(let i=-3;i<=3;i++){
      B(158.978+i*1.826,1.615,6.291,.082,3.161,.164,hallMetal)
      if(i===3)continue
      B(159.961+i*1.829,.781,2.617,1.851,1.375,.862,steel)
      B(159.964+i*1.827,1.44,2.651,1.849,.134,.983,ivory)
      B(159.959+i*1.82,2.417,2.241,1.793,.843,.44,grey)
   }
   P(159.163,1.674,6.341,11.143,3.04,glass)
   B(159.154,.656,4.982,9.369,1.061,.966,0x8d6349)
   B(159.143,1.214,5.082,9.509,.099,1.173,ivory)
   label(23,159.107,3.833,6.602,3.634,.639)
   if(!near)return
   const light=0xf7eedb
   // Long refrigeration trunks and a scatter of spherical paper lanterns.
   for(let j=0;j<8;j++){
      const x=154.116+j*6.265
      B(x,5.913,-3.853,.439,.893,20.763,0x475059)
      for(let q=0;q<3;q++)R(x+.648+.366*q,5.603,-13.941,x+.648+.366*q,5.603,6.541,.069,q===1?0xb13929:grey,6)
   }
   for(let j=0;j<4;j++){
     const z=-12.611+j*5.719
     B(176.727,5.404,z,49.926,.722,1.286,0x626871)
     for(let i=0;i<16;i++)B(152.527+i*3.207,5.418,z,.048,.789,1.315,0x858989)
   }
   for(let j=0;j<(fine?36:21);j++){
     const u=163.417+20*rng(),z=7.383+2.71*rng(),y=3.161+rng()*1.993,r=.096+.294*rng()
     B(u,Y(y,5.641),z,.014,5.641-y,.013,black)
     k.sphere(u,y,z,r,r*.971,r,light)
     B(u,y+r,z,r*.46,.051,r*.46,0x9c8d6a)
   }
   const flags=[0x206a7b,0xa11432,0x119e80,0xf0ac22,0xbe6046,0x1469af,0xb14092]
   for(let j=0;j<4;j++){
      const x=181.778+j*2.953,diagonal=j%2===0?1:-1
      let prior
      for(let i=0;i<=17;i++){
         const t=i/17,u=x+t*2.744*diagonal,v=t*8.236+4.432,y=5.388-.972*sin(t*PI)
         if(prior)R(...prior,u,y,v,.013,black,4)
         prior=[u,y,v]
         if(i<17){
            const a=atan2(2.744*diagonal,8.236)
            B(u,y-.184,v,.037,.351,.412,flags[(i+3*j)%flags.length],a,.283*cos(t*PI))
            if(fine)B(u,y-.391,v,.042,.083,.174,flags[(i+3*j)%flags.length],a,.283*cos(t*PI))
         }
      }
   }
   // Saffron-coloured garlands over the southeast counters.
   for(let i=0;i<(fine?13:6);i++){
      const z=5.173+.097*i
      for(let j=0;j<6;j++){
         const y=s=>5.337-(1.603-i*.032)*sin(s*PI/6)
         R(185.006+1.078*j,y(j),z,186.084+1.078*j,y(j+1),z,.059,i%2?0xe5a125:0xf0b734,4)
      }
   }
 }
 function market(){
   k.phases(marketTrim)
   for(let j=0;j<kiosks57.length;j+=2)k.phases(function foodCounters(){marketStall(j);marketStall(j+1)})
 }

 function entry(){
   const x=252.315
   G(x,0,marketV,half+.00832,()=>{
      B(0,3.699,.014,3.482,.682,.446,0x1b252d)
      B(0,3.388,-.037,3.563,.421,.407,0x354644)
      for(const t of S){
         B(t*1.529,1.636,.076,.189,3.273,.368,black)
         B(t*1.472,1.589,.837,.106,3.193,1.526,black)
         B(t*1.433,2.981,.838,.11,.124,1.542,grey)
         P(t*1.402,1.544,.785,1.411,2.913,glass,half)
         B(t*1.329,1.364,1.34,.089,.732,.051,grip)
         B(t*4.518,2.637,.316,1.893,.772,.125,0x2e3831)
         label(t<0?2:1,t*4.518,2.644,.388,1.777,.686)
      }
      label(0,0,3.677,.284,2.647,.603)
      label(16,0,3.524,-.292,1.001,.38,PI)
   })
   for(const t of S){
      B(227.398,2.972,marketV+t*2.681,50.157,5.977,.261,t<0?0x969386:0x2f393b)
      B(227.397,.276,marketV+t*2.502,50.162,.388,.186,0x475057)
   }
   B(227.238,5.704,marketV,50.294,.311,5.514,0x33393a)
   for(let j=0;j<8;j++){
      const X=205.112+6.114*j
      B(X,2.425,marketV+2.52,5.769,3.851,.121,0x17262e)
      B(X,1.051,marketV+2.385,5.834,1.073,.193,0x604939)
      B(X,3.877,marketV+2.384,5.883,.26,.162,0x544839)
      if(near)for(let i=-1;i<=1;i++){
         B(X+i*1.813,2.715,marketV+2.414,.077,2.421,.122,0x695c4d)
         P(X+i*1.813,2.727,marketV+2.297,1.774,2.199,glass)
      }
   }
   label(14,239.382,3.226,marketV+2.276,3.709,.481,PI)
   label(20,232.535,1.834,marketV-2.534,2.038,.481)
   label(21,219.694,1.996,marketV-2.538,3.214,.502)
   label(23,205.112,3.277,marketV+2.276,2.709,.591,PI)
 }
 function publicHall(){
   const y=liftFloor
   surface([[48.192,4.013],[151.071,4.013],[151.071,-14.823],[202.443,-14.823],[202.443,5.831],[252.507,5.831],[252.502,11.262],[202.443,11.262],[202.443,18.512],[48.192,18.139]],y,4)
   B(111.704,.0315,18.75,3.576,.083,.892,0x565e5c)
   B(197.842,-.41,11.421,107.361,.862,13.567,0x505758)
   B(96.188,-.438,11.411,96.198,.918,13.381,0x55585c)
   for(const [x,v,w,d] of [[78.435,11.124,60.693,14.521],[159.049,11.437,86.927,14.208],[176.72,-5.434,51.621,19.925]]){
      B(x,6.682,v,w,.476,d,0x3b4144)
   }
   B(112.226,6.7,12.228,7.008,.468,12.031,0x3b4144)
   B(48.288,3.278,13.872,.235,6.485,8.327,0x394249)
   B(48.286,5.404,6.757,.242,2.302,5.918,0x344047)
   B(150.995,3.396,-5.409,.196,6.656,19.479,0x3c484b)
   B(176.613,3.481,-14.671,51.469,6.875,.194,0x25333a)
   for(const [m,t] of [[-4.433,21.081],[14.66,7.286]])B(202.279,3.313,m,.251,6.603,t,0x414e52)
   for(const [a,b] of [[48.269,99.491],[103.408,110.28],[115.647,151.34]]){
      const x=Y(a,b)
      B(x,3.357,4.052,b-a,6.653,.291,0x303539)
      B(x,3.276,5.006,b-a,.213,2.278,0x8f705c)
      B(x,.254,4.241,b-a,.284,.143,0x2c3135)
      const n=round((b-a)/6.44)
      for(let j=0;j<n;j++){
         const m=a+(j+.5)*(b-a)/n
         B(m,1.74,4.223,(b-a)/n-.171,2.874,.051,0x365c6d)
         print57(257,1,766,254,m,1.743,4.256,(b-a)/n-.184,2.838)
         P(m,1.722,4.275,(b-a)/n-.224,2.772,glass)
      }
   }
   B(liftU,4.866,2.164,4.119,3.54,3.655,0x282f34)
   lift(y,1)
   label(3,86.271,3.356,6.165,3.129,.471)
   label(8,106.602,3.338,6.181,3.087,.484)
   label(17,78.359,2.552,4.288,2.226,.46)
   label(18,119.767,2.598,4.282,1.798,.46)
   label(19,64.673,2.544,4.274,1.861,.446)
   label(24,57.436,2.511,4.273,2.081,.455)
   for(let j=6;j<=23;j++){
      const x=206.842*j/25
      if(j===13||j===14)continue
      B(x,4.618,11.173,.489,3.676,.65,0x424d50)
      B(x,1.487,11.173,.492,2.817,.659,0xa95231)
      B(x,6.104,11.042,.303,.552,13.869,0x354346)
      B(x,2.824,11.167,.539,.166,.696,0x8e472c)
      if(near){
         B(x,2.047,10.778,.388,.569,.107,0x388695)
         for(let t of S)B(x,3.221,11.177+t*.279,.676,6.378,.091,0x514f4d)
         for(let n=0;n<2;n++)B(x,1.451,11.177+(n?.284:-.284),.697,2.728,.106,0xa65b3c)
      }
   }
   for(let i=0;i<4;i++)R(48.553,5.711,7.421+i*.429,201.969,5.711,7.421+i*.429,i===1?.142:.079,i===2?0xb43825:0x464b50,7)
   for(let j=0;j<51;j++){
     const x=49.066+3.014*j
     B(x,5.544,12.19,.078,.067,8.687,black)
     for(const z of [9.052,13.793,16.836])B(x,5.47,z,.179,.094,.187,0xffedd3)
   }
   B(171.197,4.261,2.913,22.131,1.466,.079,0x333b42)
   label(5,171.197,4.254,2.961,7.943,1.319)
 }

 G(marine,base,landing,pierA,()=>{
   if(!far){
     k.phases(docks,entry,casework,publicHall,stairWell,market,lounge,discovery)
   }
   G(0,pierH,0,0,()=>{
     k.phases(roofLandscape,lawnGuests,ironwork,pavilion,shade57,stands)
   })
   k.phases(()=>signPlane.dispose())
 })
}
window.Landmarks ||= {}
window.Landmarks.pier57={
 label:'Pier 57',lon:-74.01045560749714,lat:40.74356676441092,north:8.015224408670605,
 w:263,depth:126,h:34,bins:[],absoluteY:true,phased:true,phaseMid:true,phaseFar:true,
 nearRange:85,midRange:338,init:initPier,build:publicPier57
}
const no1=new Map()
function oneHighLine(rows){
 function tower(id,n,p,q,cols,cap){
   const prev=rows?.get(String(id))
   if(!prev||prev[16]?.length)return
   const podium=18.54,height=prev[1]*.01,top=height-(id===hudson?10.68:10.27)
   const pitch=(top-podium)/n
   const onSite=([x,z])=>world(x-1660,z-1896)
   const sections=Array.from({length:n+1},(_,j)=>p.map(([x,z],i)=>
     onSite([x+(q[i][0]-x)*j/n,z+(q[i][1]-z)*j/n])))
   const screen=cap.map(onSite)
   const rec=prev.slice()
   rec[16]=[[round(podium*100),prev[10],[],0]]
   rec[5]=5
   rows.set(String(id),rec)
   no1.set(id,{n,cols,podium,height,top,pitch,sections,screen})
 }
 tower(hudson,27,
    [[-46.53,-17.54],[-34.53,14.89],[-15.92,14.94],[2.17,-7.29],[-2.47,-19.5],[-29.73,-19.48]],
    [[-41.47,-3.78],[-29.47,28.65],[-7.34,20.44],[-11.74,8.43],[-21.95,-19.045],[-35.67,-12.35]],
    [6,4,5,4,5,3],[[-38.91,-3.97],[-28.27,24.96],[-10.85,18.52],[-22.87,-13.94]])
 tower(faena,19,
    [[20.66,12.45],[26.68,29.22],[60.95,29.22],[54.35,2.08],[48.46,-14.42],[14.67,-14.39]],
    [[8.39,-5.41],[14.41,11.36],[33.42,11.24],[54.59,-7.49],[48.58,-24.27],[26.8,-24.25]],
    [4,6,5,4,5,5],[[12.22,-5.33],[17.42,8.89],[32.46,8.89],[51.23,-8.21],[46.47,-21.77],[27.69,-21.77]])
 window.OneHighLine=no1
}
// 277 Fifth, southeast corner of E 30th. Retain the survey podium.
// The tower has perimeter columns, daylight on all sides and open
// double-height corners. Carve those into the plan, not painted panes.
// Storey placement, terrace size and railing details are estimates.
// https://vinoly.com/works/277-fifth-avenue/
// https://277fifthnomad.com/wp-content/uploads/277_5TH_FactSheet.pdf
const terraces=[[31,-1,1],[35,1,1],[39,1,-1],[43,-1,-1],[47,-1,1]]
const centre=[-120.67,-2850.7],halfW=11.39,halfD=10.16,podium=15.82
const level277=j=>podium+3.61*j
function terracePlan(s,t){
 const p=[]
 for(let [x,z] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
    if(x!==s||z!==t){p.push([x*halfW,z*halfD]);continue}
    const a=[x*(halfW-5.69),z*halfD],b=[x*halfW,z*(halfD-4.24)]
    p.push(x===z?a:b,[a[0],b[1]],x===z?b:a)
 }
 return p.flatMap(([x,z])=>world(x+centre[0],z+centre[1]).map(d=>round(d*100)))
}
// Several large parcels arrive with only a single nominal roof height.
// Add local skyline plates in memory without changing the survey files.
// The former Western Union uptown office faces both plaza approaches.
// NYC LPC, Ladies' Mile Historic District report, pp. 310–311. Storefront
// proportions follow the 2018 public-review drawings by Goldner, with
// today's Fifth Avenue entry and an interpretation of the smaller shops.
// See research/flatiron.md for sources and modelling assumptions.
const telegraph=1015566,novelty=1015565
const telegraphBlock=list=>list.some(o=>+o.id===telegraph||+o.id===novelty)
function telegraphSheet(k,phase,texture,raster){
 const {T}=k,rects=[],ivory='#efe6d5',brook='#41413e',sky='#14629a',blue='#1c4171',carmine='#b63529'
 const map=texture(1024,768,g=>{
   const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
   const dot=(x,y,r,c,v=r)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,v,0,0,2*PI);g.fill()}
   const line=(x,y,u,v,w,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
   const word=(s,x,y,h,w,c,font='Arial',weight=700)=>{
     g.font=weight+' '+h+'px '+font;g.textBaseline='middle';g.textAlign='center'
     g.fillStyle=c;g.fillText(s,x,y,w)
   }
   function panel(id,x,y,w,h,bg,draw){
     rects[id]=[x+1,y+1,w-2,h-2]
     g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);box(0,0,w,h,bg);draw(w,h);g.restore()
   }
   phase(function bankType(){
     panel(0,0,0,1024,78,brook,()=>{
       word('BANK OF AMERICA',461,43,72,866,'#22221e')
       word('BANK OF AMERICA',461,38,72,866,'#fdfbf2')
       // The two-color painted flag at the right of the fascia.
       for(let i=0;i<4;i++){
          const x=855+16*i
          line(x,42+6*i,x+50,21+6*i,7,i<2?'#5894cc':'#eee8db')
          line(x+53,20+6*i,x+82,33+6*i,7,'#ff6456')
       }
     })
     panel(1,0,78,384,66,'#342d27',()=>word('186 FIFTH AVE',192,35,45,346,ivory,'Georgia',400))
     panel(2,384,78,256,66,'#373b39',()=>word('ATM',128,34,47,220,ivory))
     panel(3,640,78,128,66,'#443e3b',()=>word('186',64,35,45,111,'#fff5e6'))
     panel(4,768,78,128,66,'#d4b395',()=>word('1883',64,36,48,110,'#6e3d2b','Georgia'))
     panel(5,896,78,128,66,blue,()=>{word('24 HOUR',64,18,21,110,ivory);word('ATM',64,43,28,110,ivory)})
     for(let i=0;i<3;i++)panel(6+i,i*128,144,128,240,i===1?'#e2ded2':i===2?blue:sky,()=>{
       const ic=i===1?blue:ivory
       line(11,17,118,17,3,i===1?carmine:ivory)
       word(['PLAN','HELLO','MAKE'][i],64,50,33,113,ic)
       word(['AHEAD','FLATIRON','IT YOURS'][i],64,78,23,113,ic)
       dot(65,142,41,i===1?'#dcb684':'#60a8ce')
       for(let j=-2;j<=2;j++){
          const X=63+j*11,Y=118+5*abs(j)
          box(X-4,Y,9,55-5*abs(j),j===-1?carmine:ic)
          for(let l=0;l<4;l++)box(X-1,Y+5+l*9,3,5,i===1?ivory:blue)
       }
       word('Bank of America',64,214,11,114,ic)
     })
     panel(9,384,144,128,240,'#273337',()=>{
       word('HOURS',64,26,26,107,ivory)
       for(let i=0;i<7;i++)word(['MON–FRI','9 am – 5 pm','SATURDAY','10 am – 2 pm','SUNDAY','Closed','ATM 24/7'][i],64,61+i*24,14,112,ivory)
       line(11,192,117,192,2,ivory)
     })
     panel(10,512,144,256,60,'#9b3022',()=>word('SHOE REPAIR',128,33,34,243,'#f9d675'))
     panel(11,512,204,256,60,'#205449',()=>word('CLEANERS',128,33,41,233,ivory))
     panel(12,512,264,256,60,'#243538',()=>word('LOCKSMITH',128,33,37,232,'#edc583'))
     panel(13,512,324,256,60,'#e1c783',()=>word('KEYS  •  LOCKS',128,32,31,222,'#402e25'))
     panel(14,768,144,256,76,'#eeeae3',()=>word('M I N I S O',128,41,48,225,'#cc2b33'))
     panel(15,768,220,256,52,'#d42a37',()=>word('HELLO  •  FLATIRON',128,28,23,225,'#fff1df'))
     panel(16,768,272,128,112,'#b6282f',()=>{word('MI',64,34,48,111,ivory);word('NISO',64,79,44,111,ivory)})
     panel(17,896,272,128,112,'#bc8262',()=>{
       for(let i=0;i<8;i++){
         const a=i*PI/4
         dot(64+29*cos(a),56+29*sin(a),13,'#77412a')
         dot(62+29*cos(a),54+29*sin(a),10,'#d2a07c')
       }
       dot(64,56,18,'#874734');dot(62,54,13,'#dda883')
     })
     raster(g)
   })
   // The stock patterns carry through to the rear of the two shops.
   // Painted in perspective. The frames, notices and displays sit forward
   // of this sheet, while CityTowerGlazing supplies the street reflection.
   for(let pass=0;pass<2;pass++)phase(function displayDepth(){
     if(pass)for(let j=2;j<4;j++)panel(18+j,256*j,384,256,384,'#322d26',()=>{
       const paint=j===3?'#f9e3cf':'#998065'
       const g0=g.createLinearGradient(0,0,0,384)
       for(let [f,c] of [[0,'#241e19'],[.19,paint],[.56,j===3?'#fff1cf':'#846449'],[.76,'#3c3731'],[1,'#948271']])g0.addColorStop(f,c)
       box(0,0,256,384,g0)
       for(let l=0;l<7;l++){
          const x=36*l-6
          line(128+(x-128)*1.49,0,x,81,1.3,'#846f5e')
          line(x,301,128+(x-128)*1.54,384,1.5,'#574b42')
          if(l%2===0)line(128+(x-128)*1.09,42,x,73,5,'#fff3d3')
       }
       {
          const r=k.rng(163+j),palette=['#ffc085','#dd6b65','#eed5c9','#f8eeae','#84cbbf','#c3c9ad','#d0b7dd']
          for(let l=0;l<6;l++){
            const y=97+39*l
            box(0,y-35,256,34,j===2?'#44372a':'#dac6b2')
            for(let i=0;i<18;i++){
              const h=16+r()*15,x=i*14.5,c=palette[floor(7*r())]
              box(x,y-h,12,h-1,c);box(x+2,y-11,8,4,'#faf2db')
              box(x+1,y-h-2,10,3,'#754d47')
            }
            box(0,y,256,5,'#eee0ca');box(0,y+5,256,3,'#583a34')
          }
          for(let i=0;i<4;i++)box(i*82,70,6,246,'#d3bb9e')
       }
       box(0,0,256,384,'rgba(29,35,40,.11)')
     })
     if(!pass){
        panel(22,6,393,244,44,'#55473c',()=>word('184 FIFTH AVE',122,23,27,234,ivory,'Georgia'))
        panel(23,0,440,175,275,'#224036',()=>{
           line(7,9,168,9,2,'#c0c2a0');line(7,266,168,266,2,'#c0c2a0')
           word('S&P',87,44,56,152,ivory,'Georgia')
           word('LUNCH',87,83,25,143,'#efc271')
           line(16,100,159,100,2,ivory)
           for(let [i,s] of ['PASTRAMI','ON RYE','TUNA MELT','MATZO BALL','SOUP'].entries())word(s,87,121+21*i,18,153,ivory,'Georgia',400)
           line(18,222,157,222,2,'#dbbc74');word('EGG CREAMS',87,244,18,148,'#efc271')
        })
        panel(24,176,440,212,275,'#544f48',()=>{
           for(let n=2;n<16;n+=4){
             g.lineWidth=1.6;g.strokeStyle=n%8===2?'#262925':'#86837b'
             g.strokeRect(n,n,212-2*n,275-2*n)
           }
           for(let j=0;j<11;j++)for(let i=0;i<8;i++){
              const x=28+22*i,y=27+22*j
              dot(x,y,9,'#96928a');dot(x+.7,y+.9,8,'#383b37')
              dot(x+.1,y-.3,6,((i+j)*3+i)%7?'#566663':'#674d45')
              dot(x-2,y-3,4,'#909b8f',2)
           }
        })
        panel(25,390,440,120,156,'#f1eae0',()=>{
           box(4,4,112,148,'#be3830');box(9,9,102,138,'#f4efe8')
           box(12,11,96,58,'#b7312c')
           word('NO',60,27,25,92,ivory);word('STANDING',60,53,17,93,ivory)
           word('ANYTIME',60,91,18,94,carmine)
           line(21,123,94,123,5,carmine)
           for(let s of [-1,1])line(21,123,36,123+s*9,5,carmine)
        })
        panel(26,390,598,120,117,'#bfc5c8',()=>{
           box(5,5,110,107,'#245a84');word('BIKE',60,30,25,102,ivory)
           for(let x of [31,88]){dot(x,84,18,ivory);dot(x,84,15,'#245a84')}
           line(31,84,43,61,3,ivory);line(43,61,59,84,3,ivory);line(31,84,59,84,3,ivory)
           line(59,84,80,58,3,ivory);line(80,58,88,84,3,ivory);line(43,61,80,58,3,ivory)
        })
        panel(27,0,718,175,49,'#edd7ad',()=>word('STOOPS',87,26,37,166,'#5a3324','Georgia'))
        panel(28,177,718,116,49,'#3d3937',()=>word('182',58,27,35,101,ivory,'Georgia'))
        panel(29,295,718,215,49,'#222f2a',()=>word('174 FIFTH',107,27,31,199,'#ebcc8a','Georgia'))
        panel(30,258,393,252,44,'#f8ead0',()=>word('SANDWICHES • SOUPS',126,23,22,244,'#a7271f'))
     }
     raster(g)
   })
 })
 const face=new T.MeshStandardMaterial({map,roughness:.49,emissiveMap:map,emissive:0x847762})
 const windowSheet=new T.MeshStandardMaterial({map,roughness:.23,emissiveMap:map,emissive:0x89765f})
 face.name='Fifth and 23rd lettering';windowSheet.name='Fifth and 23rd shop glass'
 window.CityTowerGlazing?.(k,windowSheet,[4,2,.498,.497],[.13,.176,.206,.174],1)
 const panel=new T.PlaneGeometry(),uv=panel.attributes.uv,M=new T.Matrix4(),V=new T.Vector3(),slope=new T.Matrix4()
 function print(index,x,y,z,w,h,yaw=0,rx=0){
   const [u,v,W,H]=rects[index]
   for(let i=0;i<4;i++)uv.setXY(i,(u+i%2*W)/1024,1-(v+(i>1?H:0))/768)
   k.add(panel,index===20||index===21?windowSheet:face,M.makeRotationY(yaw).multiply(slope.makeRotationX(rx)).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 print.light=new T.MeshBasicMaterial({color:0xffedc3})
 return print
}
// Cut only the corresponding boundary faces of the two display rooms.
// Preserve the shared skin's packing, floor IDs, custom UVs and normals.
// The shop doors remain closed. The cut provides depth when passing the
// windows without changing street collisions or adding a walkable shell.
function shopWindowCut(k,f,top){
 const layer=k.parent.getObjectByName('Uptown elevations')?.geometry
 if(!layer||f.room||f.upperOnly)return false
 const {position:p,style,uv,normal}=layer.attributes
 if(!style||!uv||!normal)return false
 const cut=[]
 for(let j=0;j<p.count;j++){
    if(style.getX(j)!==f.seed||style.getZ(j)!==2||style.getW(j)<top||uv.getY(j)>.02)continue
    if(normal.getZ(j)*cos(f.ry)+normal.getX(j)*sin(f.ry)<.999)continue
    cut.push(j)
 }
 if(cut.length!==2)return false
 for(let j of cut){p.setY(j,f.base+top);uv.setY(j,top)}
 return true
}
function bankHall(k,near,print){
 const {plane:P,box:B,section:D}=k,paper=0xf5e7cc,sand=0xd6c4a2,wall=0xbda57c
 const blue=0x124878,navy=0x163657,slate=0x343339,grain=0x945f38,trim=0x625341
 const lit=print.light,dim=0x918369,fine=near&&!k.eco
 const w=13.386,h=3.677,d=8.646
 P(w*.5,.063,-d*.5,w+.04,d+.057,0x938676,0,-PI*.5)
 P(w*.5,h,-d*.5,w+.038,d+.044,paper,0,PI*.5)
 B(w*.5,h*.5,-d+.127,w,h,.245,wall)
 B(w-.071,h*.5,-d*.5,.147,h,d+.011,wall)
 B(w*.5,1.642,-d+.327,w,.219,.16,blue)
 B(w*.5,.193,-d+.271,w,.255,.169,trim)
 for(let j=0;j<4;j++){
    const x=1.423+3.319*j
    B(x,3.571,-4.316,.072,.081,7.974,lit)
    B(x,3.613,-4.316,.152,.075,8.193,dim)
    B(x,3.496,-4.316,.029,.051,7.989,0x6c5742)
    if(near)for(let i=1;i<=5;i++)B(x,3.587,-i*1.42,3.216,.038,.047,trim)
 }
 for(let j=0;j<4;j++){
    const x=1.427+j*3.392
    B(x,1.83,-8.294,1.714,2.873,.107,0x6a4c38)
    print(6+j%3,x,1.845,-8.23,1.623,2.773)
 }
 B(8.817,1.768,-6.271,7.058,3.48,.248,blue)
 B(8.842,2.593,-6.113,6.834,.888,.187,navy)
 print(0,8.842,2.629,-6.004,5.678,.522)
 B(8.863,2.176,-6.014,6.928,.047,.113,lit)
 B(8.861,.607,-4.417,7.239,1.113,.628,grain)
 B(8.861,1.224,-4.383,7.437,.138,.832,sand)
 B(8.847,1.122,-4.082,7.297,.053,.107,lit)
 if(near){
    for(let i=0;i<53;i++)P(5.342+i*.135,.613,-4.095,.066,.863,i%4?0xb57644:0xab6636)
    for(let i=0;i<3;i++){
       const x=6.51+i*2.299
       B(x,1.456,-4.53,.073,.339,.173,slate)
       B(x,1.649,-4.492,.611,.426,.084,0x272722)
       P(x,1.693,-4.443,.039,.042,steel)
       B(x-.571,1.357,-4.261,.186,.094,.264,slate)
       P(x-.564,1.381,-4.122,.157,.041,0x739ab1)
       B(x+.603,1.464,-4.414,.309,.379,.043,navy)
       P(x+.603,1.494,-4.388,.216,.114,paper)
    }
 }
 // ATMs face Fifth from behind the vestibule. Their blue fascia
 // remains visible at an oblique angle through the double doors.
 k.group(4.633,0,-4.996,-PI*.5,()=>{
    B(0,1.636,-.427,4.635,3.231,.745,0x846043)
    B(0,2.586,-.016,4.609,.541,.173,blue)
    print(2,0,2.608,.081,1.46,.38)
    for(let j=-1;j<=1;j++){
       const x=1.477*j
       B(x,1.079,-.039,1.153,1.999,.389,slate)
       B(x,1.596,.161,.972,.592,.109,iron)
       P(x-.122,1.614,.226,.606,.484,0x4182b4)
       B(x,.949,.218,.785,.236,.21,0x232325)
       B(x,1.133,.198,.903,.166,.209,steel)
       if(near)B(x+.341,1.471,.217,.222,.061,.075,0x83c377)
    }
 })
 for(let i=0;i<3;i++){
    const x=2.433+i*4.667
    B(x,1.881,-1.968,.359,3.565,.366,paper)
    B(x,2.829,-1.968,.382,.668,.384,blue)
    B(x,.317,-1.968,.397,.447,.404,trim)
 }
 if(!near)return
 for(let i=0;i<10;i++)P(.567+i*1.365,.073,-4.255,.015,8.449,dim,0,-PI*.5)
 for(let i=0;i<7;i++)P(6.718,.076,-.103-i*1.367,13.235,.012,dim,0,-PI*.5)
 B(2.481,.561,-2.04,2.227,.979,.713,grain)
 B(2.461,1.089,-2.023,2.324,.114,.822,paper)
 B(2.928,1.371,-2.14,.639,.459,.092,slate,0,.12)
 print(5,1.927,1.347,-1.931,.441,.254)
 for(let j=0;j<3;j++)k.group(5.464+j*2.047,0,-1.091,PI,()=>{
    B(0,.509,0,.743,.212,.708,navy)
    B(0,.82,-.319,.73,.549,.137,blue,0,-.213)
    B(0,.347,0,.496,.398,.457,trim)
    if(fine)for(let s of S)B(.343*s,.66,.018,.129,.229,.642,blue)
 })
 for(let [x,z] of [[1.027,-.618],[.703,-7.71],[11.69,-1.515]]){
    B(x,.402,z,.442,.685,.461,0x725c4b)
    for(let i=-3;i<=3;i++){
       const side=i*.086,color=[0x66824f,0x4e6b34,0x637d41][(i+3)%3]
       B(x+side,1.19-.05*abs(i),z+.057*(i%3),.116,1.118,.054,color,0,i*.036,-i*.158)
    }
 }
 k.night?.light(2.617,2.608,-1.013,0xffdfaa,.79,'store')
}
function toyHall(k,near,print){
 const {box:B,plane:P}=k,paper=0xece2d1,red=0xbf3435,iv=0xd4c3a2,lit=print.light
 // Three rows at distinct depths. Stock colours continue to read when
 // the camera runs parallel to the patterned glass outside.
 B(1.113,1.71,-8.21,8.233,3.422,.183,iv)
 for(let s of S)B(1.101+4.023*s,1.691,-4.045,.107,3.398,8.27,paper)
 B(1.077,.048,-4.099,8.173,.096,8.342,iv)
 B(1.084,3.203,-4.096,8.198,.128,8.294,paper)
 B(1.071,2.715,-8.094,8.103,.648,.094,red)
 print(14,1.11,2.716,-8.04,3.674,.552)
 for(let j=-1;j<=1;j++){
    const x=1.081+j*2.866
    print(21,x,1.31,-8.056,2.671,2.428)
    B(x,3.099,-4.123,.168,.047,7.421,lit)
 }
 for(let s of S){
    const x=1.064+s*2.146
    for(let i=0;i<2;i++){
       const z=-2.29-2.634*i,h=1.657+i*.373
       B(x,.5*h,z,1.664,h,.731,paper)
       print(21,x,.5*h,z+.38,1.597,h-.072)
       B(x,h,z,1.761,.142,.794,red)
       if(!near)continue
       B(x,h+.473,z+.02,.046,.882,.048,steel)
       print(16,x,h+.702,z+.054,.632,.473)
       for(let j=0;j<4;j++)B(x,.394+j*.353,z+.418,1.682,.045,.128,paper)
    }
 }
 if(near){
   for(let j=0;j<5;j++){
      B(1.091,3.092,-.876-1.402*j,7.868,.062,.064,lit)
      B(1.105,.103,-.321-1.454*j,7.946,.011,.026,0x978674)
   }
   k.night?.light(1.113,2.786,-.911,0xffe0ba,1.081,'store')
 }
}
function telegraphStreet(k,edge,w,near,print,open){
 const {box:B,plane:P,section:D}=k,metal=0x494642,bar=0x574f49,copper=0x70645b,ash=0x938579
 const liner=0x201f20,iron=0x343435,shelf=0xc6b095,glass=k.finish('glass')
 const F=(...args)=>D(...args,28),J=(...args)=>D(...args,19)
 const A=edge?.421:.39,E=w*.5
 // A continuous bronze fascia steps back into frosted clerestories.
 if(open){
    B(0,4.701,.024,w-.009,2.141,.067,liner)
    if(edge){
       const tail=w-13.377
       B(E-tail*.5,1.822,.024,tail,3.65,.067,liner)
       k.group(-E,0,0,0,()=>bankHall(k,near,print))
    }
 }else B(0,2.883,.024,w-.009,5.776,.067,liner)
 F(0,5.754,.171,w+.24,.136,.291,ash)
 F(0,5.631,.108,w+.213,.091,.247,bar)
 F(0,3.807,.099,w+.174,.129,.274,metal)
 F(0,3.701,.127,w+.196,.054,.304,ash)
 F(0,.054,.122,w-.016,.105,.228,0x7d7064)
 if(edge)F(-E+6.736,.154,.123,13.473,.301,.221,0x776f66)
 else for(let s of S)F(s*(.5*E+.546),.155,.124,E-1.092,.304,.253,0x776f66)
 function jamb(x,d,principal){
   J(x,2.991,.157,d,5.429,.222,principal?metal:bar)
   if(!near)return
   J(x,2.972,.267,d*.628,5.247,.047,copper)
   for(const y of [.396,3.578,4.596,5.547])F(x,y,.186,d+.024,.137,.255,principal?ash:copper)
   P(x,2.046,.293,.018,2.981,ash)
 }
 function sign(x,d,i){
   const held=!edge?.134:0
   B(x,4.183,.139+held,d,.746,.165,metal)
   print(i,x,4.196,.232+held,d*.941,i===0?.55:.546)
   if(!near)return
   F(x,4.534,.178+held,d,.069,.201,copper)
   F(x,3.876,.192+held,d,.037,.158,liner)
   for(let j of S){
     J(x+j*(d/2-.045),4.193,.247+held,.079,.626,.083,bar)
     P(x+j*(d/2-.071),4.191,.295+held,.022,.567,ash)
   }
 }
 function door(x,d,kind){
   const entry=kind===0,leaf=(d-.093)/2
   if(entry&&open)B(x,3.307,.098,d,.677,.087,liner)
   else B(x,1.518,.087,d,2.916,.085,liner)
   F(x,2.967,.147,d+.093,.107,.158,metal)
   F(x,.119,.129,d+.042,.195,.235,bar)
   for(let i of S){
     const u=x+leaf*.5*i
     if(entry)P(u,1.518,.146,leaf-.015,2.861,open?k.finish('shopglass'):glass)
     else print(20,u,1.511,.144,leaf-.04,2.62)
     J(x+i*(d/2-.021),1.513,.148,.084,2.802,.14,bar)
     J(x+i*.037,1.499,.145,.07,2.751,.146,metal)
     if(near){
       F(u,.227,.169,leaf-.032,.087,.121,copper)
       F(u,2.802,.155,leaf-.023,.108,.158,metal)
       F(u,1.137,.184,leaf-.031,.041,.085,ash)
       const handle=x+i*.171
       B(handle,1.132,.253,.023,.704,.033,0x9f9c96)
       for(let y of [.843,1.425])B(handle,y,.212,.028,.057,.096,steel)
       for(let y of [.445,1.152,2.392])P(x+i*(d/2-.047),y,.224,.06,.101,zinc)
       P(u,1.883,.179,.099,.073,entry?0x2866a6:gold)
     }
   }
   if(entry){
      print(3,x,3.366,.229,.864,.317)
      if(near)print(9,x+leaf*.57,1.623,.197,.319,.53)
   }
 }
 function atm(x){
   B(x,1.611,.13,1.563,2.664,.162,iron)
   J(x,.934,.192,1.404,1.328,.134,metal)
   print(5,x,2.527,.226,1.061,.492)
   if(!near)return
   B(x,1.21,.214,1.146,1.159,.107,0x6e6f71)
   B(x-.126,1.393,.26,.651,.521,.062,ink)
   P(x-.126,1.39,.297,.541,.404,0x437da9)
   P(x-.126,1.548,.309,.527,.05,0x184873)
   for(let j=0;j<4;j++)P(x-.263+(.28*(j%2)),1.435-.11*floor(j/2),.309,.186,.056,0xe1f1ec)
   B(x+.378,1.192,.274,.214,.051,.079,ink)
   B(x+.39,1.317,.274,.127,.052,.071,0x77bb7d)
   B(x-.094,.837,.273,.611,.135,.08,ink)
   B(x-.094,.857,.294,.578,.036,.066,0x5f6265)
 }
 function glazing(x,d,p,e,shop=0){
   const n=p===1?3:p===0?2:1
   const pitch=d/n
   for(let j=0;j<n;j++){
      const X=x+(j+.5-n/2)*pitch
      if(!shop)P(X,1.984,.068,pitch,3.427,open?k.finish('shopglass'):glass)
      else print(20,X,1.977,.076,pitch-.021,3.364)
      if(j>0)J(X-pitch*.5,1.991,.14,.089,3.396,.143,bar)
      if(!near)continue
      if(!shop&&(j+e)%4===1){
         B(X,1.714,.133,.802,1.439,.062,bar)
         print(6+e%3,X,1.715,.175,.76,1.403)
         for(let q of S)P(X+q*.307,2.899,.125,.014,.932,steel)
      }
      if(shop){
         F(X,.703,.159,pitch-.127,.078,.173,shelf)
         F(X,1.579,.16,pitch-.109,.064,.186,shelf)
         for(let t=0;t<4;t++){
            const Y=1.02+.083*(t%2),u=X+pitch*(t-1.5)*.19
            B(u,Y,.156,.182,(Y-.746)*2,.126,t%2?0xab7852:0x716850)
            P(u,Y,.225,.157,.117,shelf)
         }
      }
      P(X,1.128,.087,pitch-.078,.037,0x9d9684)
      for(let i of S)P(X+i*(pitch/2-.083),1.976,.09,.017,3.21,0x968c7b)
   }
   F(x,3.028,.145,d,.077,.174,metal)
   F(x,.348,.157,d,.088,.243,ash)
   if(near){
      for(let j=0;j<n*2;j++)P(x-d*.5+(j+.5)*pitch*.5,3.33,.132,.026,.524,copper)
      for(let j=0;j<3;j++)P(x,2.832+j*.067,.121,d-.093,.016,copper)
   }
 }
 function top(x,d,e,vent){
   const n=max(1,round(d/.686)),pitch=d/n
   F(x,4.629,.129,d,.088,.189,copper)
   if(vent){
      if(near)for(let j=0;j<10;j++)P(x,4.727+j*.09,.128,d,.032,copper)
   }else{
      for(let j=0;j<n;j++){
         const X=x+(j+.5-n*.5)*pitch
         P(X,5.115,.074,pitch-.024,.899,(j+e)%7?glass:0x49575c)
         if(near){
            for(let h of [4.809,5.379])P(X,h,.091,pitch-.033,.049,copper)
            for(let s of S)P(X+s*.136,5.103,.099,.028,.568,copper)
         }
      }
   }
   if(near)for(let j=1;j<n;j++)J(x+(j-n*.5)*pitch,5.104,.141,.042,.96,.112,bar)
 }
 const U=-E+A,V=E-A
 if(!edge){
   const leaf=2.165,d=(V-U-leaf)*.5
   top(0,V-U,0,false);sign(0,V-U,0)
   for(let s of S){
     const x=s*(d+leaf)*.5
     glazing(x,d,1,s>0?1:3)
     jamb(s*leaf*.5,.196,true)
   }
   door(0,leaf,0)
 }else{
   // The low transoms and metal shoes stay continuous along West 23rd.
   const cuts=[U,U+4.284,U+8.626,U+13.041,U+15.251,U+17.414,U+20.779,U+25.259,V]
   for(let i=0;i<cuts.length-1;i++){
      const x=Y(cuts[i],cuts[i+1]),d=cuts[i+1]-cuts[i]
      if(i)jamb(cuts[i],i===5||i===6?.328:.221,true)
      top(x,d,i,i>=2)
      if(i<3){
         glazing(x,d,1,i+1)
         if(i===0||i===2)sign(x,d-.109,0)
         else F(x,4.198,.138,d-.073,.692,.162,metal)
      }else if(i===3){atm(x);sign(x,d-.08,2)}
      else if(i===5){
         door(x,2.451,1);sign(x,d-.256,1)
         B(x,3.147,.571,d+.08,.134,1.266,bar)
         if(near){
            F(x,3.101,1.197,d+.113,.072,.091,ash)
            for(let s of S)k.rod(x+s*1.393,3.166,1.178,x+s*1.388,3.988,.281,.013,bar,5)
            for(let j=-1;j<=1;j++)F(x+j*.725,3.081,.765,.473,.02,.276,ivory)
            B(x+1.363,1.416,.236,.153,.371,.068,brass)
            for(let j=0;j<5;j++)P(x+1.363,1.341+j*.039,.278,.086,.013,ink)
         }
      }else{
         const narrow=i===4
         if(!narrow)glazing(x-.883,d-1.766,0,i,1)
         door(narrow?x:x+d*.5-.916,narrow?1.761:1.593,2)
         sign(x,d-.19,narrow?10:i===6?11:12)
         if(i===7&&near)print(13,x-d*.257,2.39,.2,1.587,.304)
      }
   }
 }
 // Return the quoin around the outside arris without leaving a slot.
 if(edge){
   B(-E-.071,2.945,.079,.345,5.738,.319,0x994f34)
   B(-E-.113,.257,.129,.362,.514,.353,ash)
   F(-E-.074,3.622,.122,.4,.235,.413,stone)
 }
 // Corner pier includes raised brownstone bands at impost height.
 for(let s of S){
   const x=s*(E-A*.49)
   J(x,2.947,.131,A+.05,5.714,.297,0xa9674b)
   F(x,.272,.128,A+.106,.488,.374,ash)
   F(x,3.607,.119,A+.093,.199,.349,shelf)
   if(near){
     for(let i=0;i<13;i++)P(x,.523+i*.229,.288,A-.021,.016,0x784733)
     J(x,4.738,.223,A-.067,1.864,.148,0x94533c)
     print(17,x,4.984,.309,A-.072,.361)
   }
 }
}
// A shallow, windowed tympanum. The segmental heads and the two sizes
// of roof gable are batched with the adjoining masonry or glazed returns.
function telegraphFan(k,x,y,z,r,h,material,n){
 const {T}=k,p=[x,y,z],uv=[.5,0],f=[]
 for(let j=0;j<=n;j++){
    const a=PI*j/n
    p.push(x+r*cos(a),y+h*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
    if(j)f.push(0,j,j+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(f);k.add(g,material);g.dispose()
}
function telegraphFace(k,f,near){
 const {box:B,plane:P,section:D,rod:R}=k
 const {w,h,ground:g,seed,type}=f,edge=w>18
 const n=window.CityBays(type,w,seed,2),dx=w/n,dy=(h-g)/5
 const ochre=0xc9a583,cream=0xd8c3a4,rose=0xa9664b,brick=0x94462f,shade=0x673423,bar=0x583027
 const glass=k.finish('glass'),wall=k.finish('redbrick'),fine=near&&!k.eco
 const print=art(k,'telegraphSheet',telegraphSheet)
 const F=(...args)=>D(...args,28),J=(...args)=>D(...args,19)
 const mid=j=>dx*(2*j+1-n*.5),N=edge?6:2
 const slope=(x,y,X,Y,z,t,d,c)=>D((x+X)*.5,(y+Y)*.5,z,hypot(X-x,Y-y)+.02,t,d,c,28,0,0,atan2(Y-y,X-x))
 function arches(x,y,top,idx){
   const r=dx*.751,H=dy*(top?.721:.84),Y=y+H,arc=H*(top?.217:.42),b=Y-arc
   const l=top?cream:ochre
   P(x,(y+b)/2,.043,2*r,b-y,glass)
   telegraphFan(k,x,b,.043,r,arc,glass,10)
   for(let s of S){
      J(x+s*(r+.107),.5*(y+b),.129,.217,b-y+.027,.276,l)
      F(x+s*(r+.091),b-.013,.171,.331,.12,.28,cream)
      if(near){
         P(x+s*(r-.029),.5*(y+b),.093,.071,b-y,bar)
         F(x+s*(r+.077),b-.13,.167,.256,.071,.295,rose)
         J(x+s*(r+.166),.5*(y+b),.274,.044,b-y-.134,.048,ochre)
         F(x+s*(r+.102),y+.129,.163,.263,.212,.289,ochre)
      }
   }
   for(let i=0;i<10;i++){
      const a=i*PI*.1,u=a+PI*.1,H=arc+.089,W=r+.098
      slope(x+W*cos(a),b+H*sin(a),x+W*cos(u),b+H*sin(u),i%2?.125:.11,.215,.252,i%2?l:cream)
      if(near)slope(x+r*cos(a),b+arc*sin(a),x+r*cos(u),b+arc*sin(u),i%2?.126:.111,.058,.167,bar)
   }
   F(x,y-.026,.124,r*2+.537,.157,.323,l)
   F(x,b-.05,.119,r*2-.025,.107,.186,bar)
   if(!top)F(x,y+.513,.11,r*2-.09,.083,.13,bar)
   for(let i=-1;i<=1;i++){
      const ht=b+(i?.857:1)*arc-y
      J(x+i*r*.5,y+ht*.5,.081,i?.057:.091,ht,.107,bar)
   }
   F(x,Y+.062,.171,.271,.313,.292,cream)
   if(!near)return
   F(x,y-.143,.146,r*2+.378,.08,.261,shade)
   for(let i=-1;i<=1;i++)P(x+i*.769,y+.044,.282,.064,.084,brick)
   if(!top)for(let s of S)for(let i=1;i<3;i++){
      const a=i*PI/6
      slope(x,b,x+s*r*cos(a),b+arc*sin(a),.092,.043,.09,bar)
   }
   if(idx%3===1){
      J(x+.22*r,b-.474,.074,.905,.738,.064,0x725745)
      if(fine)for(let i=0;i<7;i++)P(x+.22*r,b-.201-i*.096,.112,.874,.021,0xa99580)
   }
 }
 function telegraphFloors(){
   for(let j of [0,4]){
      const y=g+j*dy,top=!!j
      P(0,y+.49*dy,.017,w-.027,.947*dy,wall)
      if(edge){
         const x=dx*(n-1)/2
         P(x,y+dy*.477,.044,dx*.578,dy*.636,glass)
         J(x,y+.472*dy,.067,.077,dy*.631,.083,bar)
         F(x,y+.477*dy,.076,dx*.59,.066,.091,bar)
         F(x,y+.155*dy,.137,dx*.709,.142,.263,cream)
      }
      for(let i=0;i<N;i++){
         const x=mid(i)
         arches(x,y+(top?.203:.343),top,i)
         if(top){
            F(x,y+dy-.372,.111,dx*2-.449,.534,.214,ochre)
            if(near){
               for(let t=-3;t<=3;t++)print(17,x+t*.546,y+dy-.384,.224,.501,.456)
               F(x,y+dy-.683,.106,dx*2-.274,.062,.256,cream)
            }
         }
      }
   }
   for(let j=1;j<4;j++){
      const y=g+dy*j,sill=y+.196*dy,head=y+.847*dy
      F(0,y+.092,.067,w+.143,j===1?.387:.129,.169,j===1?brick:rose)
      if(j===1){
         F(0,y-.058,.158,w+.298,.087,.311,ochre)
         F(0,y+.273,.119,w+.205,.11,.269,rose)
      }
      for(let i=0;i<N;i++){
         const x=mid(i),thin=j>1
         J(x,sill-.046+dy*.35,.076,thin?.251:.416,dy*.719,.169,thin?brick:ochre)
         F(x,sill-.036,.135,dx*1.723,.134,.292,cream)
         for(let s of S){
            const X=x+dx*.5*s
            F(X,head+.082,.109,dx*.61,.156,.229,j===1?rose:ochre)
            if(near){
               for(let q of S)J(X+q*dx*.251,.5*(head+sill),.079,.062,head-sill,.162,bar)
               P(X,head-.05,.041,dx*.456,.095,bar)
               P(X,.5*(head+sill),.049,dx*.473,.086,bar)
               if(fine&&j!==3)for(let t=0;t<4;t++){
                  F(X+dx*.286*s,sill+.316+t*.714,.121,.21,.167,.149,t%2?cream:ochre)
               }
            }
            if(j===1){
               F(X,head+.179,.148,.246,.229,.214,ochre)
               for(let q of S)slope(X,head+.237,X+q*dx*.316,head+.064,.132,.104,.169,cream)
            }
         }
         if(j===2){
            F(x,head+.104,.104,dx*1.48,.081,.213,rose)
            if(near){
               telegraphFan(k,x,head+.153,.083,dx*.426,.483,shade,8)
               for(let l=0;l<7;l++){
                  const a=l*PI/7,A=a+PI/7,r=dx*.408
                  slope(x+r*cos(a),head+.146+.452*sin(a),x+r*cos(A),head+.146+.452*sin(A),.162,.124,.166,rose)
               }
               print(17,x,head+.367,.189,.466,.374)
            }
         }
         if(near&&j===1)for(let l=-2;l<=2;l++)print(17,x+l*.68,y+.099,.191,.333,.213)
      }
   }
   for(let i=0;i<=N;i++){
      const end=i===0||!edge&&i===N,x=dx*(2*i-.5*n)+(i===0?.147:!edge&&i===N?-.151:0)
      const size=end?.348:.529
      J(x,g+dy-.02,.077,size,dy*2-.213,.215,brick)
      if(!end){
         F(x,g+dy+.233,.132,.615,.213,.321,rose)
         print(17,x,g+dy-.23,.207,.506,.541)
         J(x,g+4.399*dy,.093,.628,.723*dy,.211,cream)
         if(near)for(let j=1;j<=5;j++)print(17,x,g+dy*4+.545*j,.211,.501,.501)
      }
      if(near)for(let j=1;j<=3;j++){
         const y=g+(j+.639)*dy
         P(x,y,.209,.063,.42,0x593d31)
         P(x,y,.217,.297,.08,0x593d31)
         if(!end&&fine)for(let s of S)P(x+s*.1,y,.226,.041,.261,0x433732,0,0,-s*.492)
      }
   }
   for(let [y,d,height,t] of [[g-.025,.302,.135,ochre],[g+dy*4-.082,.281,.167,cream],[h-.121,.472,.237,cream],[h+.019,.55,.102,rose]]){
      B(0,y,.5*d-.04,w+d-.127,height,d,t)
      if(near)F(0,y-height*.5-.044,.089,w+.151,.078,d-.037,shade)
   }
   if(near)for(let i=0;i<n*3;i++)D(dx*(i+.5)/3-w/2,h-.282,.217,.199,.162,.307,ochre,27)
 }
 function escape(){
   // The old steel stair is on the southern bay of Fifth, above the shop.
   const x=mid(0),frame=0x332f2c,bar=0x403835,dark=0x1f2221,W=3.41
   let last=0
   for(let j=0;j<=5;j++){
      const y=g+j*dy+(j===0?.292:j===5?.338:.669)
      B(x,y,.731,W,.127,1.474,frame)
      B(x,y+.921,1.435,W,.055,.062,bar)
      F(x,y+.247,1.435,W,.034,.065,dark)
      for(let s of S){
         B(x+s*1.668,y+.493,1.435,.061,.921,.051,frame)
         B(x+s*1.667,y+.919,.719,.057,.054,1.462,bar)
         R(x+s*1.59,y-.822,.023,x+s*1.59,y-.051,1.353,.036,frame,4)
      }
      if(j){
         for(let q of S){
            const z=.849+.358*q
            slope(x-1.267,last+.017,x+1.269,y-.052,z,.124,.069,bar)
            slope(x-1.266,last+.774,x+1.27,y+.709,z,.033,.038,bar)
         }
         if(near)for(let m=1;m<19;m++){
            const u=m/19,X=x-1.267+2.536*u,Y=last+u*(y-last)
            B(X,Y,.851,.215,.034,.699,frame)
            if(!(m%3))J(X,Y+.357,1.209,.032,.73,.029,bar)
         }
      }
      if(near){
         for(let m=-9;m<=9;m++)J(x+m*.167,y+.469,1.443,.022,.833,.028,frame)
         for(let s of S)for(let i=0;i<7;i++)B(x+s*1.669,y+.473,.192+i*.181,.019,.851,.025,bar)
      }
      last=y
   }
   for(let s of S)B(x+s*.319,g+.136,1.516,.055,2.673,.043,frame)
   if(near)for(let j=0;j<10;j++)B(x,g+.025+(j-4.5)*.257,1.545,.691,.035,.036,frame)
 }
 function attic(){
   const length=.5*(edge?8.689:w),rise=31.723-h,t=atan2(rise,length),tile=0x443f40
   if(edge){
      const side=hypot(length,rise)
      for(let s of S){
         const z=-length+s*length*.5
         B(0,h+rise*.5-.129,z,w+.063,.194,side+.261,tile,0,s*t)
         if(near)for(let j=1;j<25;j++){
           const m=j/25
           P(0,h+rise*m+.042,-length+(1-m)*s*length,w,.035,0x554c47,0,s*t-PI*.5)
         }
      }
      B(0,h+rise-.013,-length,w+.195,.138,.239,0x635341)
      for(let i=0;i<6;i++){
         const x=mid(i),y=h+.045
         B(x,y+1.174,-1.337,2.664,2.39,2.873,wall)
         telegraphFan(k,x,y+2.369,.129,1.457,1.258,brick,2)
         for(let s of S){
            P(x+s*.526,y+1.093,.122,.808,1.877,glass)
            J(x+s*1.064,y+1.196,.124,.217,2.334,.228,rose)
            slope(x,y+3.643,x+1.553*s,y+2.29,.17,.181,.324,ochre)
            B(x+s*.758,y+2.918,-1.78,2.071,.107,3.853,slate,0,0,-s*.71)
         }
         F(x,y+2.107,.173,2.576,.162,.188,ochre)
         F(x,y+.173,.113,2.487,.148,.293,ochre)
         print(17,x,y+2.662,.146,.474,.487)
         if(near){
            J(x,y+1.144,.13,.103,1.928,.143,cream)
            P(x,y+1.149,.167,1.864,.078,bar)
            F(x,y+2.294,.163,2.739,.089,.217,rose)
         }
      }
      R(w*.5-2.401,h-.154,-3.42,w*.5-2.401,h+6.957,-3.42,.676,brick,8)
      for(let y of [h+6.577,h+6.992])R(w*.5-2.401,y,-3.42,w*.5-2.401,y+.17,-3.42,.782,rose,8)
   }else{
      telegraphFan(k,0,h-.009,.057,length,rise+.098,brick,2)
      for(let s of S){
         slope(0,h+rise+.127,s*(length+.222),h-.172,.145,.213,.382,ochre)
         if(near)slope(0,h+rise-.124,s*length,h-.368,.112,.079,.245,shade)
         const x=1.304*s
         B(x,h+1.176,.073,1.967,2.13,.191,ochre)
         for(let j of S)P(x+j*.423,h+1.182,.181,.733,1.863,glass)
         F(x,h+1.122,.193,1.803,.073,.059,bar)
         F(x,h+2.284,.111,2.196,.177,.337,rose)
      }
      print(4,0,h+2.857,.136,1.424,.602)
      B(0,h+rise+.261,.011,.198,.572,.328,rose)
   }
 }
 k.front(f,()=>{
   telegraphStreet(k,edge,w,near,print,shopWindowCut(k,f,3.688))
   telegraphFloors()
   if(!edge)escape()
   attic()
 })
}
// The neighbouring building at 184 has five lights across each floor.
// Model the tall jambs with the same five-bay rhythm as the survey skin,
// above an office entrance and the small gift store on the northern side.
function toyFront(k,f,near){
 const {w,h,ground:g}=f,E=w/2,d=w/5
 const {plane:P,box:B,section:D}=k
 const glass=k.finish('glass'),stone=0xd0c4b2,white=0xe4d9c9,slate=0x393431,bronze=0x796758,metal=0x93948f,red=0xca2835
 const print=art(k,'telegraphSheet',telegraphSheet),fine=near&&!k.eco
 const F=(...args)=>D(...args,28),J=(...args)=>D(...args,19)
 function upper(){
   // The intermediate survey plate bisects the front above the show
   // windows. Treat it as the first spandrel, not a second roof edge.
   const floors=f.upperOnly?6:1,dy=(h-g)/floors
   for(let s of S){
      J(s*(E-.271),(h+g)/2,.132,.544,h-g,.325,stone)
      if(near){
         J(s*(E-.318),(h+g)/2,.301,.142,h-g,.097,white)
         J(s*(E-.529),(h+g)/2,.177,.08,h-g,.172,bronze)
      }
   }
   for(let i=1;i<=4;i++)J((i-2.5)*d,(h+g)/2,.109,.127,h-g,.211,stone)
   for(let j=0;j<floors;j++){
      const y=g+dy*j,base=y+.207,span=dy-.807
      F(0,y+dy-.229,.096,w-1.023,.748,.218,stone)
      F(0,y+dy-.563,.129,w-1.041,.107,.287,white)
      F(0,y+dy-.05,.133,w-1.056,.076,.31,white)
      if(near)P(0,y+dy-.652,.141,w-1.045,.056,bronze)
      for(let l=0;l<5;l++){
         const x0=l===0?.558-E:(l-2.5)*d
         const x1=l===4?E-.558:(l-1.5)*d,x=Y(x0,x1),W=x1-x0
         const mid=base+.51*span,drop=(l*9+j*7)%13
         P(x,mid,.027,W-.004,span+.139,glass)
         F(x,mid,.076,W-.021,.091,.126,slate)
         if(near){
            for(let s of S)J(x+s*(W/2-.106),mid,.092,.093,span+.039,.135,bronze)
            F(x,y+dy-.718,.089,W-.049,.079,.107,slate)
            P(x,y+dy-.281,.217,W-.258,.287,0xa39484)
            P(x,y+dy-.276,.231,W-.334,.239,stone)
            J(x,y+dy-.286,.214,.193,.397,.093,white)
            if(!j||j===floors-1)J(x+.02,mid,.061,.054,span-.027,.058,bronze)
            if(drop<5){
               const shade=span*(.125+.081*drop)
               P(x,y+dy-.756-.5*shade,.051,W-.295,shade,drop%2?0x989280:0xa39e90)
               F(x,y+dy-.758-shade,.057,W-.286,.029,.051,bronze)
            }
         }
      }
   }
   if(f.upperOnly){
      F(0,h+.069,.122,w,.23,.384,stone)
      F(0,h+.168,.151,w,.122,.421,metal)
   }
 }
 function gift(){
   const shelf=0xeac294,pink=0xf6a69b,teal=0x63bbc1,cream=0xf5dcac,steel=0xb1aba3
   const offices=-4.103,x=1.067
   const open=shopWindowCut(k,f,3.208)
   if(open){
      B(0,4.501,.056,w-.051,2.654,.149,0x48413c)
      B(-4.259,1.657,.056,2.545,3.322,.149,slate)
      toyHall(k,near,print)
   }else B(0,2.916,.056,w-.051,5.822,.149,0x48413c)
   J(-E+.241,2.851,.112,.44,5.727,.354,stone)
   J(E-.256,2.867,.117,.49,5.715,.342,stone)
   J(-3.036,2.855,.163,.309,5.609,.293,stone)
   J(-5.009,2.793,.149,.197,5.504,.263,white)
   for(let y of [.101,3.219])F(0,y,.171,w-.05,.092,.25,stone)
   F(0,5.684,.151,w,.221,.483,white)
   F(0,5.498,.132,w,.121,.386,0xa79e8f)
   P(offices,2.147,.156,1.713,4.167,glass)
   F(offices,3.167,.241,1.813,.234,.171,slate)
   F(offices,.219,.212,1.783,.301,.185,bronze)
   if(near){
      for(let s of S)J(offices+s*.072,1.622,.179,.086,2.811,.143,bronze)
      B(offices+.199,1.235,.277,.034,.61,.061,steel)
      B(offices,3.476,.183,1.785,.381,.127,bronze)
      print(22,offices,3.482,.257,1.293,.25)
      B(offices-.925,1.323,.277,.146,.347,.109,brass)
   }
   // White lightbox, narrow campaign ribbon and two broad shop windows.
   const d=7.863
   B(x,3.681,.209,d,.921,.222,white)
   print(14,x,3.672,.331,3.961,.848)
   print(16,x-2.15,3.664,.334,.642,.647)
   F(x,3.25,.199,d,.062,.276,steel)
   P(x,4.758,.151,d,1.175,glass)
   for(let j=-2;j<=2;j++)J(x+j*d*.198,4.73,.191,.064,1.098,.107,metal)
   print(15,x,4.783,.253,d-.071,.587)
   for(let s of S){
      const u=x+s*2.441
      if(open)P(u,1.768,.343,2.815,2.887,k.finish('shopglass'))
      else print(21,u,1.768,.153,2.782,2.843)
      F(u,.218,.161,2.803,.361,.266,white)
      J(x+s*1.011,1.634,.215,.109,3.24,.17,metal)
      if(!near)continue
      F(u,2.893,.197,2.811,.083,.191,steel)
      F(u,.423,.227,2.829,.089,.196,metal)
      F(u,1.059,.21,2.718,.127,.241,white)
      F(u,1.623,.209,2.717,.093,.22,shelf)
      F(u,2.241,.182,2.719,.081,.158,white)
      print(15,u,1.055,.338,2.63,.118)
      for(let j=0;j<5;j++){
         const X=u+(j-2)*.487,H=.313+.097*((j*7+(s<0?3:0))%3)
         B(X,1.675+H*.5,.224,.382,H,.132,[pink,teal,cream,0xe19c82,shelf][j])
         P(X,1.832,.296,.226,.113,white)
         if(fine)P(X,1.967,.302,.101,.037,red)
      }
      const c=[0xe59881,0xf9cd7e,0xa7c3ab,0xd29bc7,0xe89195,0xe7ca86]
      // Felt toys, open gift trays and hang-tags, kept under the glass.
      for(let j=0;j<6;j++){
         const X=u+(j-2.5)*.396,C=c[(j+(s>0?2:0))%6]
         B(X,1.318,.239,.349,.368,.159,C)
         if(fine){
            B(X+.086,1.533,.217,.121,.074,.047,C)
            for(let t of S)P(X+t*.078,1.348,.326,.022,.029,slate)
            P(X,1.291,.326,.025,.034,white)
            B(X-.083,1.515,.219,.089,.065,.073,C)
         }
      }
      for(let i=0;i<8;i++){
         const X=u+(i-3.5)*.305,H=.093+(i%3)*.057
         B(X,.478+H,.228,.223,H*2,.116,[pink,white,shelf,red][i%4])
         if(fine)P(X,.478+H,.294,.037,H*2,white)
      }
      for(let i=0;i<3;i++)print(16,u+(i-1)*.696,2.581,.225,.376,.395)
      J(x+s*3.862,1.713,.213,.113,2.904,.143,metal)
      B(x+s*1.133,2.942,.3,.061,.089,.193,steel)
   }
   for(let s of S){
      const X=x+s*.469
      if(open)P(X,1.607,.158,.943,3.211,k.finish('shopglass'))
      else print(21,X,1.607,.166,.909,3.211)
      F(X,.207,.222,.894,.174,.163,metal)
      F(X,2.936,.189,.911,.103,.117,metal)
      J(x+s*.049,1.581,.212,.074,2.967,.156,metal)
      if(near){
         F(X,1.126,.214,.911,.045,.069,white)
         J(x+s*.18,1.279,.275,.033,.563,.055,steel)
         P(X,1.611,.199,.328,.164,s>0?white:red)
         B(x+s*.124,.095,.228,.201,.117,.139,steel)
      }
   }
 }
 k.front(f,()=>{
   if(!f.upperOnly)gift()
   upper()
 })
}
// The curb line, −35.55 m in the Flatiron frame, bounds a sidewalk
// that is almost seven metres wide. Keep the bus stop, curb stream,
// shopping lane and shop entrances open all the way from 23rd to 22nd.
const Fifth={a:.06274657314,x:-262.83263525,z:-2260.40801852}
function fifthPoint(u,v){
 const {a,x,z}=Fifth
 return [x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
}
// The first group belongs to 186. The rest are the adjacent block.
// width/depth below are the physical base dimensions in metres, excluding canopies.
const curb186=[['lamp',-36.532,-32.174,.464,.464],['urn',-36.512,-28.979,.988,1.418],['sign',-36.207,-22.662,.109,.109]]
const curb184=[['urn',-36.592,-18.535,.986,1.418],['bike',-36.529,-4.571,.432,1.716],
 ['tree',-36.593,-1.291,1.012,1.418],['sign',-36.258,5.783,.109,.109],['cycle',-36.474,11.711,.447,1.723],
 ['menu',-42.227,14.881,.595,.477],['urn',-36.62,18.131,.982,1.416],['tree',-36.592,26.614,1.014,1.417]]
function fifthClearance(b,site,items){
 for(const [id,u,v,w,d] of items){
   const [X,Z]=fifthPoint(u,v)
   ;(site.walls||=[]).push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const x=.5*w*i,z=.5*d*j
      return [X-b.x+x*cos(Fifth.a)+z*sin(Fifth.a),Z-b.z+z*cos(Fifth.a)-x*sin(Fifth.a)]
   }))
 }
}
function fifthCurb(k,items,near){
 const {T,box:B,plane:P,rod:R,sphere:ball}=k
 const print=art(k,'telegraphSheet',telegraphSheet),fine=near&&!k.eco
 const graphite=0x333637,spruce=0x283c38,ash=0x657069,alloy=0x9a9d95,copper=0x7a6451
 const garden=window.CityBotanical?.(k,{name:'Flatiron • Fifth Avenue planters',seed:items===curb186?18623:18423,fine,close:26})
 function twin(){
   // Type 24M, retained here as part of this historic interpretation.
   const cap=0x43534c,green=0x273832,glow=print.light
   function stem(x,a,b,r,c){R(x,a,0,x,b,0,r,c,near?10:6)}
   k.group(0,0,0,PI*.5,()=>{
      B(0,.071,0,.538,.142,.534,green)
      stem(0,.124,.292,.266,cap);stem(0,.289,1.154,.225,green)
      stem(0,1.151,1.272,.252,cap);stem(0,1.268,1.439,.189,green)
      stem(0,1.433,1.579,.163,cap);stem(0,1.507,7.517,.112,green)
      stem(0,6.584,6.883,.177,cap)
      stem(0,7.447,7.828,.164,cap);stem(0,7.824,8.174,.087,green)
      ball(0,8.202,0,.133,.172,.133,green)
      for(let s of S){
         const x=s*1.72
         R(0,7.521,0,x,7.521,0,.063,green,5)
         R(0,6.673,0,s*.961,7.508,0,.052,cap,5)
         R(0,7.374,0,s*1.424,7.374,0,.039,green,4)
         R(s*1.308,7.377,0,x,7.519,0,.046,green,4)
         stem(x,7.129,7.688,.066,green)
         stem(x,7.014,7.176,.159,cap)
         stem(x,6.921,7.024,.235,green)
         ball(x,6.765,0,.184,.225,.184,glow)
         stem(x,6.527,6.554,.062,cap)
         if(!near)continue
         for(let j=0;j<12;j++){
            const a=j*PI/6,X=s*(.343+.233*cos(a)),Y=7.052+.223*sin(a)
            R(X,Y,0,s*(.343+.233*cos(a+PI/6)),7.052+.223*sin(a+PI/6),0,.022,green,4)
         }
         for(let j=1;j<7;j++)B(s*j*.211,7.446,0,.058,.136,.039,cap)
         R(0,7.806,0,s*.961,7.556,0,.047,green,5)
         k.night?.light(x,6.783,0,0xffebbf,2.29,'street')
      }
      if(fine)for(let i=0;i<8;i++){
         const a=i*PI/4,x=cos(a),z=sin(a)
         R(x*.106,1.571,z*.106,x*.106,6.6,z*.106,.012,cap,4)
         R(x*.22,.323,z*.22,x*.22,1.111,z*.22,.022,cap,4)
      }
   })
 }
 function boxTree(index,tree){
   const h=.756
   B(0,.077,0,.897,.126,1.317,0x333936)
   B(0,.375,0,.987,.562,1.408,spruce)
   B(0,.641,0,1.018,.077,1.447,ash)
   B(0,.711,0,1.087,.102,1.487,graphite)
   B(0,.773,0,.949,.024,1.376,0x43352b)
   if(near)for(let s of S){
      B(s*.501,.389,0,.057,.452,1.289,0x48544d)
      for(let j of [-1,0,1])B(s*.531,.39,j*.416,.041,.386,.357,spruce)
      B(0,.38,s*.707,.889,.447,.047,0x4b5952)
      B(0,.372,s*.734,.786,.371,.033,0x35453e)
      B(0,.651,s*.723,.531,.072,.024,0x636d62)
      for(let q of S)B(s*.484,.393,.686*q,.062,.596,.064,graphite)
   }
   if(!garden)return
   if(tree){
      R(0,h,0,.083,2.592,.037,.058,0x5f513d,7)
      for(let i=0;i<5;i++){
         const a=2.399*i,Y=2.139+i*.091,X=.398*cos(a),Z=.433*sin(a)
         R(.06,1.518+.121*i,.025,X,Y,Z,.022,0x63573e,5)
         garden.add('azalea',X,Y-.127,Z,1.052,.972+.115*(i%2),i%3?0xe3ceac:0xe9c3c2)
      }
      garden.add('azalea',.08,2.473,.037,1.162,.966,0xf7d5c9)
   }else{
      garden.add(index%2?'hydrangea':'grass',0,.762,-.197,.892,.931,index%2?0xddb2b3:0xe8c58a)
      garden.add('laurel',.041,.752,.27,.728,.761,0xb3ce9f)
   }
   if(near)for(let i=0;i<6;i++){
      garden.add(i%2?'annual':'perennial',i<3?-.286:.286,.739,(i%3-1)*.469,.428,.369+.196*(i%2),[0xf2b08a,0xecc397,0xc09ebc][(i+index)%3])
   }
 }
 function meter(){
   R(0,.018,0,0,3.222,0,.04,ash,6)
   B(0,.053,0,.168,.104,.192,graphite)
   B(0,2.893,-.054,.462,.619,.041,alloy)
   print(25,0,2.893,-.081,.454,.608,PI)
   if(near){
      for(let j of S){
         B(0,2.901+j*.17,.003,.174,.048,.087,bronze)
         B(0,2.901+j*.17,-.085,.014,.014,.012,steel)
      }
      for(let j=1;j<20;j++)P(0,.298+j*.103,-.041,.031,.026,slate,PI)
      B(0,2.298,-.043,.462,.339,.043,steel)
      print(26,0,2.302,-.073,.431,.315,PI)
   }
 }
 function locked(direction){
   const r=.388,z=-.169
   for(let j=0;j<14;j++){
      const a=j*PI/7,A=a+PI/7
      R(-.157,.494+r*cos(a),z+r*sin(a),-.157,.494+r*cos(A),z+r*sin(A),.023,alloy,5)
   }
   B(-.157,.13,z,.077,.247,.077,ash)
   B(-.157,.034,z,.204,.064,.226,graphite)
   if(!window.CityBikes?.parked)return
   const name=near?'flatironFifthCycle':'flatironFifthCycleMid'
   const g=k.shared[name]??=window.CityBikes.parked(T,false,!near,false)
   const coat=new T.Color(direction?0x954328:0x2a4b55),p=g.attributes.paint,c=g.attributes.color
   for(let j=0;j<p.count;j++)if(p.getX(j))c.setXYZ(j,coat.r,coat.g,coat.b)
   k.add(g,k.pigments,new T.Matrix4().makeRotationY(direction?.071:PI-.073).setPosition(.069,.006,0))
   if(!near)return
   R(-.203,.391,-.214,.114,.511,-.13,.013,0xffc046,4)
   R(-.201,.391,-.214,.066,.61,.099,.012,0xffc046,4)
   if(direction){
      B(.102,.783,-.527,.415,.049,.41,graphite)
      B(.102,.912,-.527,.387,.267,.374,0x5c6258)
      B(.102,.943,-.527,.399,.049,.392,0x778178)
      B(.102,1.044,-.527,.426,.043,.408,graphite)
      P(.106,.88,-.719,.22,.054,0xb83c27,PI)
   }
 }
 function menu(){
   for(let s of S)k.group(0,0,0,s<0?PI:0,()=>{
      B(0,.657,.103,.603,.948,.052,wood,0,-.178)
      for(let q of S)B(q*.287,.558,.13,.057,1.122,.057,0x83543a,0,-.178)
      print(23,0,.671,.135,.525,.862,0,-.178)
      B(0,.177,.216,.55,.069,.054,0x804c32)
   })
   B(0,1.11,0,.643,.053,.089,bronze)
 }
 for(let i=0;i<items.length;i++){
   const [id,u,v]=items[i],[x,z]=fifthPoint(u,v)
   k.group(x,k.height(x,z),z,Fifth.a,()=>{
     if(id==='lamp')twin()
     else if(id==='urn'||id==='tree')boxTree(i,id==='tree')
     else if(id==='sign')meter()
     else if(id==='menu')menu()
     else locked(id==='cycle')
   })
 }
 garden?.flush()
 if(items===curb184&&near){
    // Cast-iron vault-light grates are inset into the sidewalk at the
    // four old lofts. Keep the original concrete visible at each door.
    for(let [u,v,L] of [[-41.901,-20.671,1.444],[-42.022,-12.211,1.194],
                     [-42.145,-8.657,1.47],[-42.009,-4.781,1.47],[-42.053,2.507,1.673],
                     [-42.088,7.256,1.521],[-42.102,11.851,1.644],[-42.082,23.127,1.861]]){
       const [x,z]=fifthPoint(u,v)
       k.group(x,k.height(x,z),z,Fifth.a,()=>{
          B(0,.002,0,.957,.022,L,0x5d5b53)
          print(24,0,.016,0,.887,L-.057,0,-PI*.5)
          for(let s of S)B(.483*s,.011,0,.029,.02,L+.006,0x66645d)
       })
    }
 }
}
// The 182 cast-iron front sits between two much taller lofts. Its warm
// clerestory extends over both the shop and the upper-floor vestibule.
function stoopsFront(k,f,near){
 const {box:B,plane:P}=k,{w,ground:g}=f
 const print=art(k,'telegraphSheet',telegraphSheet),timber=0x5b3928,ivory=0xe7d8b6,glass=k.finish('glass')
 k.front(f,()=>{
    const start=-w/2+.265,end=w/2-.273,store=start+1.91,u=Y(store,end)
    B(0,g/2,.058,w-.029,g,.146,0x432e26)
    B(0,g-.073,.159,w-.017,.133,.348,ivory)
    B(0,g-.183,.139,w-.011,.111,.293,0xb59b75)
    B(0,.153,.136,w-.038,.31,.271,0x867864)
    for(let x of [start,start+1.889,end]){
       B(x,(g-.064)*.5,.163,.329,g-.183,.318,timber)
       if(near){
          B(x,(g-.096)*.5,.315,.173,g-.318,.128,0x976441)
          B(x,.245,.214,.399,.396,.358,0x8d6745)
          B(x,g-.333,.208,.426,.208,.352,ivory)
       }
    }
    const a=start+.938
    P(a,1.518,.169,1.579,2.531,glass)
    B(a,3.113,.177,1.655,.636,.161,timber)
    print(28,a,3.16,.265,.917,.314)
    B(a,1.535,.199,.117,2.534,.183,timber)
    B(u,3.067,.172,end-store-.245,.721,.202,ivory)
    print(27,u,3.036,.286,3.397,.638)
    const gap=(end-store)/3
    for(let i=-1;i<=1;i++){
       const x=u+gap*i,W=gap-.162
       P(x,1.472,.157,W,2.465,glass)
       B(x,2.706,.212,W+.13,.071,.153,0x926038)
       for(let s of S)B(x+s*(W/2-.02),1.457,.154,.107,2.506,.179,timber)
       if(!near)continue
       B(x,2.267,.216,W-.054,.078,.162,timber)
       if(i){
          B(x,.713,.185,W,.919,.162,timber)
          B(x,.741,.267,W-.17,.651,.109,0x7d5035)
          B(x,.744,.312,W-.273,.544,.066,timber)
          for(let j=-2;j<=2;j++)P(x+j*.317,1.738,.169,.277,.844,j%2?0xbca47f:0xb09979)
       }else{
          B(x,.224,.191,W-.088,.115,.182,0x865031)
          B(x,1.255,.201,.077,2.057,.135,timber)
          for(let s of S){
             B(x+s*.124,1.146,.284,.027,.467,.041,brass)
             P(x+s*.333,1.452,.184,.213,.063,ivory)
          }
       }
       for(let j=-2;j<=2;j++)B(x+j*.304,2.483,.205,.038,.356,.047,0xa47952)
    }
    if(near){
       B(end+.001,3.325,.664,.073,.056,1.063,slate)
       B(end,2.876,.852,.116,.741,.826,timber)
       for(let s of S)print(27,end+s*.066,2.886,.844,.761,.213,s*half)
    }
 })
 if(near)window.CityUpper?.(k,f)
}
function lunchVestibule(k,f,p,h,near){
 const {box:B,plane:P}=k,print=art(k,'telegraphSheet',telegraphSheet)
 const left=p.offset+p.w*.5,right=f.w*.5,w=right-left
 const dark=0x273b32,stain=0x81593b,glass=k.finish('glass')
 const x=left+1.246
 // The public dining aperture is retained, including its actual door.
 // Return to a dark bronze lobby over the other half of the frontage.
 B(Y(left,right),h*.5,.224,w-.014,h,.089,dark)
 B(x,1.597,.271,1.862,3.117,.085,iron)
 P(x,1.69,.323,1.733,2.632,glass)
 print(29,x,3.518,.347,1.935,.362)
 B(x,3.867,.442,2.401,.09,.647,stain)
 B(x,2.92,.309,1.783,.083,.083,brass)
 B(x,1.579,.317,.094,2.947,.115,bronze)
 for(let s of S){
    B(x+s*.939,1.828,.304,.128,3.634,.141,bronze)
    if(near)B(x+s*.177,1.132,.371,.026,.642,.046,brass)
 }
 const a=x+1.111,u=Y(a,right),d=right-a
 B(u,.348,.266,d-.143,.616,.132,stain)
 B(u,3.267,.264,d-.129,.794,.11,ivory)
 print(30,u,3.276,.327,d-.391,.533)
 for(let i=0;i<3;i++){
    const X=a+(i+.5)*d/3,W=d/3
    print(20,X,1.741,.281,W-.092,2.18)
    B(X-W*.5,2.002,.298,.092,3.39,.156,dark)
    B(X,1.623,.303,W-.024,.069,.108,stain)
    if(near){
       for(let j=-2;j<=2;j++)P(X+j*.231,2.453,.309,.046,.676,0xc8af85)
       B(X,.671,.297,W-.014,.071,.186,brass)
    }
 }
 for(let i=0;i<6;i++){
    const X=left+(i+.5)*w/6
    P(X,h-.467,.288,w/6-.061,.813,glass)
 }
 B(u,3.853,.39,d+.044,.112,.434,stain)
 if(!near)return
 for(let s of S){
    const X=p.offset+s*(p.w*.5-.124)
    B(X,2.132,.204,.098,4.205,.082,0x45614d)
    B(X,.173,.213,.154,.271,.132,0x393534)
    B(X,3.317,.289,.058,.086,.237,slate)
    B(X,3.187,.39,.168,.225,.119,print.light)
 }
}
function upperPlans(){
 const rows=window.CityRows
 // The survey records three flat roof returns. Turn the two wide
 // footprints into pitched planes. Keep the measured western stair-head
 // and overall height, and represent the seventh floor as the attic.
 const wire=rows?.get(String(telegraph))?.slice()
 if(wire?.[16]?.length===3){
    const top=wire[16][2]
    // Survey interpolation counts the rear lift house as a tier. Eight
    // grid positions put six floors below the eaves, plus the gabled loft.
    wire[5]=8;wire[6]=582
    wire[16]=[[2694,wire[10],[],0],[top[0],top[1],top[2],2694]]
    rows.set(String(telegraph),wire)
 }
 oneHighLine(rows)
 pierPlan(rows)
 const condo=rows?.get(String(vinoly))?.slice()
 if(condo&&!condo[16]?.length){
   const square=terracePlan(),plates=[[round(podium*100),condo[10],[],0]]
   const add=(h,p)=>plates.push([round(h*100),p,[],plates.at(-1)[0]])
   for(let [j,x,z] of terraces){
     add(level277(j),square)
     add(level277(j+2),terracePlan(x,z))
   }
   add(level277(50),square)
   add(condo[1]*.01,[[-8.76,-7.55],[-8.76,7.55],[8.76,7.55],[8.76,-7.55]]
     .flatMap(([x,z])=>world(x+centre[0],z+centre[1]).map(d=>round(d*100))))
   condo[5]=55
   condo[16]=plates
   rows.set(String(vinoly),condo)
 }
 // 259 Fifth Avenue. The south lot line was tagged as blind, but the
 // designation report records metal sash there, unlike the east wall.
 // NYC LPC, Madison Square North, pp 96–97. Keep the measured roof stack.
 // https://s-media.nyc.gov/agencies/lpc/lp/2097.pdf#page=101
 const loft=rows?.get(String(kahn))?.slice()
 if(loft?.[11]?.[2]===-2){
   loft[11]=loft[11].slice()
   loft[11][2]=-1
   loft[5]=26
   rows.set(String(kahn),loft)
 }
 // The 16th St spur descends under the east wing of 10th Avenue.
 // A projection onto the sidewalk is not a floor-level column. Trim just
 // the three podium plates intersecting the existing elevated park.
 const bridge=rows?.get('1080359')?.slice()
 if(bridge?.[16]?.[3]?.[3]===1120){
   const contour=p=>{
      const verts=[]
      for(let i=0;i<p.length;i+=2)verts.push(local(p[i]*.01,p[i+1]*.01))
      const clip=-1525.31,out=[]
      for(let i=0;i<verts.length;i++){
         const [x,z]=verts[i],[X,Z]=verts[(i+1)%verts.length]
         if(x>=clip)out.push(x,z)
         if((X<clip)!==(x<clip))out.push(clip,z+(Z-z)*(clip-x)/(X-x))
      }
      const loop=[]
      for(let i=0;i<out.length;i+=2)loop.push(...world(out[i],out[i+1]).map(n=>round(n*100)))
      return loop
   }
   bridge[10]=contour(bridge[10])
   bridge[11]=[616,616,-1,555,-1,...Array(max(0,bridge[10].length/2-6)).fill(-2),437]
   bridge[16]=bridge[16].map(([h,p,v,l])=>[h===1120?1490:h,h<=1120?contour(p):p,v,l===1120?1490:l])
   rows.set('1080359',bridge)
 }
 const tower=rows?.get(String(hotel))?.slice()
 if(tower?.[16]?.at(-1)?.[0]===5380){
    tower[16]=tower[16].slice()
    tower[16][tower[16].length-1]=[4742,...tower[16].at(-1).slice(1)]
    rows.set(String(hotel),tower)
 }
 function set(id,elems){
   const key=String(id),previous=rows?.get(key)
   if(!previous||previous[16]?.length)return
   const copy=previous.slice(),tiers=[]
   let low=0
   for(const [h,u,v,w,D,r=0] of elems){
      const x=u-w/2,X=u+w/2,z=v-D/2,Z=v+D/2
      const loop=r?[[x+r,z],[x,z+r],[x,Z-r],[x+r,Z],[X-r,Z],[X,Z-r],[X,z+r],[X-r,z]]:[[x,z],[x,Z],[X,Z],[X,z]]
      const p=low?loop.flatMap(v=>world(...v).map(n=>round(n*100))):previous[10]
      tiers.push([round(h*100),p,[],round(low*100)])
      low=h
   }
   if(id===life&&window.MadisonLife)window.MadisonLife.wings(tiers)
   copy[16]=tiers;rows.set(key,copy)
 }
 set(life,[[18],[48.1,80.48,-2599.46,123.04,56.61,2.7],[54.76,80.48,-2599.46,119.62,53.19,3.415],
   [71.2,80.48,-2599.46,49.92,46.33,4.35],[124.26,80.48,-2599.46,44.09,41.717,4.93],
   [143.11,80.48,-2599.46,40.33,37.67,5.402],[154.09,80.48,-2599.46,33.76,33.76,8.064]])
 set(met,[[47.18],[72.64,80.56,-2442.601,122.48,54.64,6.33],[101.36,80.56,-2442.601,110.83,47.37,7.041],
    [115.24,80.56,-2442.601,102.29,41.39,7.819],[130.6,80.56,-2442.601,87.421,36.317,6.373],[134.72,80.56,-2442.601,47.97,25.612,5.97]])
 set(one,[[42.661],[55.641,94.19,-2365.16,91.872,44.15],[123.313,97.66,-2365.41,86.544,42.067],[132.412,97.66,-2365.41,86.234,41.847]])
 // Both office ground floors are fully authored and have no retail
 // routes. Skip the otherwise unused automatic shop sign paint jobs.
 for(const bin of window.MadisonLife?[one,met,life]:[one,met]){
   const row=rows?.get(String(bin))?.slice()
   if(row){row[11]=row[11].map(()=>-1);rows.set(String(bin),row)}
 }
 set(rose,[[25.412],[139.134,67.62,-2771.411,27.973,27.32],[181.71,67.62,-2771.411,25.591,24.711],[193.85,67.62,-2771.411,21.73,21.384]])
 set(1087769,[[15.344],[187.89,12.39,-2284.365,22.19,25.449],[190.38,12.39,-2284.365,20.97,23.882]])
 set(1089831,[[29.171],[87.641,100.68,-2255.168,20.914,16.202],[168.451,99.124,-2255.168,24.821,16.321],[237.45,98.668,-2255.168,27.214,17.542]])
 set(chapel,[[21.12],[36.76,-1413.62,-2124.18,9.749,9.786]])
}
// A single additional ground-level portal. West of the central lobby,
// the restaurant is set in the side bay within the recessed façade.
function portal(k,rec,row){
 if(+rec.id!==hotel)return
 const p=row[10],i=10,x0=p[i]*.01,z0=p[i+1]*.01,dx=p[i+2]*.01-x0,dz=p[i+3]*.01-z0
 const w=hypot(dx,dz),C=dx/w,S=-dz/w,edgeX=x0+dx*.5,edgeZ=z0+dz*.5,offset=-1.134
 const x=edgeX+offset*C,z=edgeZ-offset*S,y=max(k.height(x,z),k.height(x+.75*C,z-.75*S),k.height(x-.75*C,z+.75*S))+.012
 const shop={id:rec.id,edgeX,edgeZ,edgeW:w,s:S,c:C,ry:atan2(S,C),h:4.213,head:4.002,gap:0,offset,w:9.16,x,y,z,
    seed:hotel%65536,base:k.height(edgeX+.22*S,edgeZ+.22*C),depth:11.314,num:226,name:'El Quijote',title:'El Quijote',label:'EL QUIJOTE',
    street:'W  23 Street',address:'226 West 23rd Street',kind:'dining',sign:-1,j:17,n:1,slot:0}
 ;(k.landmarkRetail??=[]).push(shop)
 return shop
}
// West 14th, north side. Keep the modelled apartment portals and the
// tenant signs, even on the 5.06 m-wide bar. Interior layouts interpret
// storefront and counter photos, not measured lease lines or floor plans.
// https://www.donutpub.com/location/west-village/
// https://www.yelp.com/biz/the-donut-pub-new-york
// https://www.restaurantji.com/ny/new-york/flannerys-bar-/
// https://www.ediblearrangements.com/pages/cities/new-york-new-york
// https://nybeerdispensary.com/
const donut=1013731,flannery=1013730,fruit=1013723,dispensary=1078481
// Doorbank records require at least 5.80 m. Preserve adjacent apartment
// entries within those envelopes where the interior remains usable.
// Each narrower solution was checked against the curb and surveyed lot.
// The tighter pub and corner spa keep their full shop bays.
const flats14=new Set([flannery,1078717,1015551,1015547,1015549,1015513,1012331,1014791,1013579])
function apartmentEntry(p,id){
 if(abs(p.offset)<.001&&abs(p.edgeW-p.w-.36)<.003&&!p.stairs){
   p.w-=1.47;p.offset=id%2?-.735:.735
   p.x=p.edgeX+p.offset*p.c;p.z=p.edgeZ-p.offset*p.s
   if(id===1014791)p.gap=1.38
 }
}
function west14(p,id){
 const A=p.w/2,D=p.depth,market=id===fruit,bake=id===donut,irish=id===flannery
 const desk=market?-D+2.17:-D+.87
 const lip=-A+(irish?1.62:1.846),chair=lip+.332
 const parts=[],positions=[]
 const use=(name,x,z,w,d)=>{
   parts.push([name,x,z,w,d])
   positions.push([x-w*.5,z-d*.5,x+w*.5,z+d*.5])
 }
 use('rear',0,(-D+desk)*.5,p.w,desk+D)
 const sill=A-.965
 for(let s of S)use('window',s*(.903+sill*.5),-.479,sill,.768)
 if(market){
   for(let s of S){
     use('fruit',s*(A-.389),-4.343,.759,5.932)
     use('gifts',s*1.448,s<0?-3.38:-5.61,.825,1.635)
   }
   p.staff=[{x:-.461,z:desk-1.29,ry:.086},{x:-.555,z:desk+.516,ry:3.066,role:'order'},
            {x:1.487,z:-2.23,ry:1.37,role:'browse'}]
 }else{
   const end=desk+.087,start=-1.152
   use('bar',(lip-A)*.5,Y(end,start),lip+A,start-end)
   const count=irish?5:bake?7:6
   for(let j=0;j<count;j++)use('stool',chair,-3.347-j*(D-5.007)/(count-1),.422,.422)
   if(irish){
     // Keep the rear stretch open for the two dart boards.
     use('rail',A-.211,-3.245,.414,4.195)
     for(let j=0;j<3;j++)use('stool',A-.728,-1.824-j*1.273,.422,.422)
   }else if(bake){
     use('case',A-.418,-2.335,.804,2.44)
     use('rail',A-.251,-6.261,.475,4.584)
     for(let j=0;j<4;j++)use('stool',A-.791,-4.562-j*1.128,.422,.422)
   }else use('cold',A-.439,-4.747,.839,7.35)
   p.staff=[{x:-A+(irish?.672:.816),z:-2.523,ry:half},
     {x:lip+.396,z:-2.283,ry:-half,role:'order'},
     {x:chair,z:-3.347-2*(D-5.007)/(count-1),ry:-half,role:'seat',seat:.746}]
 }
 p.walls=positions
 p.fitOut=(k,p,near,kit)=>interior14(p,near,kit,parts,lip)
}
function interior14(p,near,kit,parts,lip){
 const {box:B,face:P,flat:F,pot:R,text:T,pool,quad:Q,register,cup,bottle,carton}=kit
 const A=p.w/2,D=p.depth,H=p.h,id=+p.id,bake=id===donut,market=id===fruit,irish=id===flannery,beer=id===dispensary,pub=irish||beer
 const W=0xffffff,cream=0xffebbd,cherry=0xae1d26,blue=0x294374,pink=0xed9294,oak=0x9b6039
 const tint=market?cherry:bake?blue:irish?0x4b2217:0x1d443d
 const trim=pub?wood:steel,wall=pub?0xc68b64:ivory,crown=bake?'THE DONUT PUB':p.label
 const palette=[0xeabc42,0xdf7e1f,0x739646,0xdb522b,0xebd371,0xc42e27,0x7f8f32]
 let seed=p.seed
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 if(!near){
   // Contact gradient and .3 m diner checkerboard. No coplanar floor
   // overlay at the threshold, even where the sidewalk slopes away.
   const n=3,m=bake?5:4
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const bright=(x,z)=>(x===0||x===n?.43:1.225)*(z===0?1.26:z===m?.5:1)
     F(-A+(i+.5)*2*A/n,0,-D*(j+.5)/m,2*A/n,D/m,pub?0xbf8556:W,bake?2:pub?1:3,
       [bright(i,j),bright(i+1,j),bright(i+1,j+1),bright(i,j+1)])
   }
   F(0,.006,-.553,1.335,.84,W,54)
   F(0,H,-D/2,2*A,D,pub?0x906a48:ivory,6,[.92,.92,.617,.617])
   for(let s of S){
     const angle=-s*half
     for(let i=0;i<5;i++)for(let j=0;j<2;j++)
       P(s*A,H*(j+.5)/2,-D*(i+.5)/5,D/5,H/2,wall,pub?4:bake?5:6,[.53,.53,.94,.94],angle)
     B(s*(A-.025),.098,-D/2,.06,.195,D,trim,0,1,17+(s<0?4:8))
     B(s*(A-.043),H-.092,-D/2,.096,.183,D,tint,7)
     B(s*A*.657,H-.044,-D*.444,.076,.078,D*.767,trim)
     for(let j=0;j<3;j++){
        const x=s*A*.657,z=-D*(.177+j*.272)
        if(pub){
          B(x,H-.352,z,.021,.644,.021,ink)
          R(x,H-.759,z,.218,.204,irish?brass:pine,9,.103,1.6,false)
          R(x,H-.786,z,.187,.029,cream,9,.212,5.4)
        }else F(x,H-.094,z,.254,.648,W,0,6)
     }
   }
   P(0,H/2,-D,2*A,H,wall,pub?7:5,.888)
   B(0,H-.54,-D+.187,2*A-.043,.569,.357,tint,7,1.266,49)
   T(crown,0,H-.53,-D+.373,A*1.712,.291,bake?0xff5a31:cream)
   F(0,H-.832,-D+.21,A*1.889,.114,cream,0,4.14)
   B(0,p.head-.109,-.163,.542,.204,.052,pine)
   T('EXIT',0,p.head-.113,-.196,.414,.128,ivory,PI)
   B(0,p.head+.5*(H-p.head),-.037,A*2,H-p.head,.097,tint)
 }
 // Individually glazed rings. Side profile faces either window or counter.
 function donutRing(x,y,z,n,axis=false){
   const icing=[0x78391d,0xf7dfb1,pink,0xde9243,0x412219,0xb86523][n%6]
   const outer=.071
   function point(i,r,h){
     const a=i*PI/4,u=cos(a)*r,v=sin(a)*r
     return axis?[x+h,y+v,z+u]:[x+u,y+v,z+h]
   }
   for(let i=0;i<8;i++){
      const a=point(i,outer,0),b=point(i+1,outer,0),c=point(i,.059,.024),d=point(i+1,.059,.024)
      Q(a,b,d,c,0xd78030,0,.96+.4*sin(i*.785))
      Q(c,d,point(i+1,.023,.021),point(i,.023,.021),icing,0,1.47+.29*sin(i*.785))
   }
 }
 function bunch(x,y,z,scale){
   R(x,y,z,.121*scale,.213*scale,tint,8,.157*scale,1.228,false)
   for(let i=0;i<10;i++){
     const u=2.4*i,d=.149*Math.sqrt(i/10),a=x+scale*cos(u)*d,b=z+scale*sin(u)*d
     const h=y+(.494-d*1.574)*scale
     B(a,Y(y+.185*scale,h),b,.013,h-y-.185*scale,.014,pine)
     R(a,h,b,.037*scale,.071*scale,palette[i%7],6,.058*scale,1.52,false)
     R(a,h+.071*scale,b,.058*scale,.035*scale,i%3?palette[i%7]:0x774329,6,.029*scale,1.65)
   }
   P(x,y+.125*scale,z+.161*scale,.135*scale,.083*scale,W,145,1.27)
 }
 function board(x,y,z){
   B(x,y,z,.684,.661,.076,wood,7)
   for(let j=0;j<20;j++){
      const a=j*PI/10,b=a+PI/10
      const point=(t,r)=>[x+r*cos(t),y+r*sin(t),z+.042]
      const wedge=(r,s,t)=>Q(point(a,r),point(b,r),point(b,s),point(a,s),t)
      wedge(.019,.168,j%2?ink:warm);wedge(.168,.193,j%2?red:pine)
      wedge(.193,.267,j%2?ink:warm);wedge(.267,.28,j%2?red:pine)
   }
   P(x,y,z+.047,.04,.04,cherry)
 }
 for(let [what,x,z,w,d] of parts){
   if(what==='rear'){
      const f=z+d/2
      if(!near){
         B(0,.487,z,w-.046,.972,d,trim,7,1,1)
         B(0,1.006,f-.314,w-.039,.078,.709,pub?oak:ivory,pub?1:165,1.19,31)
         if(irish){
           for(let s of S)board(s*1.06,1.73,-D+.113)
         }else if(beer){
           B(0,1.747,-D+.092,w-.477,1.147,.154,ink)
           for(let j=0;j<4;j++){
             const X=(j-1.5)*1.163
             P(X,1.694,-D+.174,1.117,.873,W,13,1.37)
             T(['LAGER','PILSNER','IPA','STOUT'][j],X,2.215,-D+.179,1.031,.119,cream)
           }
         }else{
           for(let s of S){
             P(s*A*.648,1.475,-D+.068,A*.665,1.889,W,bake?s<0?53:21:22,1.39)
             P(s*A*.214,1.774,-D+.071,A*.401,1.248,W,bake?s<0?9:8:23,1.531)
           }
         }
      }else if(market){
         register(-.613,1.048,f-.211,1)
         bunch(1.587,1.048,f-.323,1.263)
         bunch(2.216,1.048,f-.323,.788)
      }else for(let j=0;j<4;j++){
         if(pub)bottle(-.55+j*.31,1.045,f-.236,.286,[pine,wood,wine,oak][j],j,true)
         else cup(.362*j-.65,1.045,f-.217)
      }
   }
   if(what==='window'){
     const y=.752
     if(!near){
       B(x,.367,z,w-.03,.726,d,tint,7,1,31)
       B(x,y-.015,z,w,.03,d+.018,pub?oak:ivory,pub?1:165)
       if(bake){
          B(x,1.249,z-.232,w,.972,.056,ink)
          for(let j=0;j<3;j++){
             B(x,.79+j*.281,z,w,.037,d,steel,25)
             P(x,.797+j*.281,z+.391,w-.04,.015,cream,0,4)
          }
          B(x,1.728,z,w,.089,d,ink)
          T(x<0?'THE DONUT PUB':'OPEN 24 HOURS',x,1.929,z+.16,w*.941,.198,x<0?0xff493e:0x71c8fc)
       }else if(pub){
          T(irish?'FLANNERY\'S':'DRAFT BEER',x,1.498,z+.222,w*.809,.197,cream)
          B(x,.632,z,w,.092,.789,oak,1)
       }
     }else if(bake){
       for(let j=0;j<3;j++)for(let i=0;i<9;i++)
          donutRing(x+(i-4)*.202,.881+j*.281,z+.236,i+j*5)
     }else if(market){
       for(let i=-1;i<=1;i++)bunch(x+i*.534,y,z,i?1.094:1.542)
     }else if(beer){
       for(let j=0;j<8;j++)bottle(x+(j-3.5)*.18,y,z,.186+rand()*.214,[pine,wine,wood][j%3],j)
     }else kit.plant(x,y,z,1.077)
   }
   if(what==='rail'){
     if(!near){
       B(x,.994,z,w,.078,d,irish?wood:W,irish?1:165)
       for(let s of S)B(x,.488,z+s*(d*.5-.154),.144,.975,.109,steel,25)
       B(x+w*.5-.047,1.126,z,.076,.199,d,tint)
       for(let j=0;j<3;j++){
          const Z=z+(j-1)*d*.321
          B(A-.063,1.962,Z,.095,.848,.942,ink)
          P(A-.118,1.962,Z,.873,.787,W,bake?36+j:39-j,1.42,-half)
       }
     }else if(bake)cup(x,1.038,z)
     else bottle(x,1.038,z,.212,pine,0)
   }
   if(what==='bar'){
     const top=bake?1.023:1.072,sw=bake?.766:.673,u=lip-sw*.5
     if(!near){
       B(u,top*.481,z,sw-.106,top*.947,d,tint,7)
       B(u,top-.047,z,sw,.094,d+.047,bake?W:oak,bake?165:1,1.234)
       B(lip-.016,top-.116,z,.034,.041,d,pub?brass:steel,25)
       B(lip+.025,.193,z,.052,.042,d,brass)
       for(let j=0;j<6;j++){
          const Z=z+(j-2.5)*d/6,v=-A+.071
          const stock=bake?[21,53,21,9,21,53][j]:j%2?18:17
          P(v,1.515,Z,d/6-.011,1.745,W,stock,j%3===0?1.165:1.261,half)
          B(v,1.5,Z-d/12,.136,1.93,.047,trim,25)
          if(irish&&j===4){
             B(v+.074,1.961,Z,.132,.792,1.229,navy)
             T('SPURS',v+.15,1.961,Z,1.132,.221,W,half)
          }
       }
       for(let y of [.811,1.35,1.86,2.403])B(-A+.118,y,z,.214,.047,d,trim,25)
       B(-A+.157,2.371,z,.135,.041,d,cream,0,3.16)
       if(beer){
          B(-A+.16,1.612,z,.144,.612,4.064,ink,25)
          T('20 ROTATING DRAFTS',-A+.241,1.829,z,3.673,.143,cream,half)
       }
       pool(lip-.021,z,1.016,d+.203)
     }else{
       if(beer){
          for(let j=0;j<20;j++){
             const Z=z+(j-9.5)*.188
             B(-A+.311,1.583,Z,.166,.046,.061,steel)
             B(-A+.391,1.576,Z,.033,.214,.048,brass)
             B(-A+.391,1.709,Z,.048,.136,.068,[wood,pine,brass,wine][j%4])
          }
       }
       if(!bake)for(let j=0;j<5;j++)bottle(u,top,z-.352-j*.581,.221+.085*rand(),[wood,wine,pine][j%3],j)
       else for(let j=0;j<5;j++)cup(u,top,z+.639-j*.753)
       if(bake)for(let i=0;i<3;i++){
          const Z=z+d*(.278-i*.324)
          B(u+.102,top+.077,Z,.142,.154,.228,steel,25)
          B(u+.111,top+.154,Z,.153,.019,.237,zinc,25)
          B(u+.186,top+.076,Z,.034,.08,.137,ivory)
          R(u+.118,top+.154,Z+.064,.027,.117,W,6,.028,1.33)
       }
       register(u,top,-2.193,1)
     }
   }
   if(what==='stool'&&!near){
      pool(x,z,.887,.887)
      R(x,.004,z,.188,.047,steel,8,.128)
      R(x,.047,z,.046,.593,steel,6,.042,1.62,false)
      R(x,.624,z,.198,.042,zinc,10,.207,.988,false)
      R(x,.666,z,.207,.08,bake?blue:irish?wine:0x3c2e24,10,.195,1.226)
   }
   if(what==='fruit'||what==='cold'||what==='case'){
      const b=what==='case',s=x<0?-1:1,angle=-s*half,mid=x+s*w*.294,h=b?1.502:2.347
      if(!near){
         B(x,.187,z,w,.363,d,trim,7)
         B(mid,Y(.32,h),z,.071,h-.32,d,tint)
         for(let i=0,n=b?2:5;i<n;i++){
           const Z=z+d*((i+.5)/n-.5)
           const stock=b?21:market?(i%2?23:22):i%2?18:17
           P(mid-s*.041,Y(.354,h),Z,d/n-.009,h-.354,W,stock,1.449,angle)
           B(x,h*.5,Z-d/n*.5,w,h,.054,trim,25)
           if(beer)B(x-s*(w*.5+.044),1.103,Z-d/n*.5+.088,.031,.626,.025,steel,25)
         }
         B(x,h+.068,z,w,.116,d,trim,7)
         B(x-s*w*.37,h-.014,z,.118,.029,d,cream,0,4.73)
         for(let j=0;j<3;j++)B(x,.37+j*(h-.35)/3,z,w,.028,d,trim,25)
         T(b?'CRULLERS':market?s===-1?'GIFTS':'FRESH FRUIT':'COLD BEER',x-s*(w*.5+.01),h+.067,z,d*.756,.132,W,angle)
      }else if(b){
         for(let j=0;j<3;j++)for(let i=0;i<8;i++)donutRing(x-.294,.459+j*(h-.35)/3,z+(i-3.5)*.263,i+3*j,true)
       }else if(market){
         for(let j=0;j<3;j++)for(let i=0;i<9;i++){
           const Z=z+(i-4)*.621,c=palette[(i+j)%7]
           carton(x-s*.138,.386+j*(h-.35)/3,Z,.282,.203+.123*rand(),.241,j===1?c:W,(i+j+2)%12,angle)
         }
       }else for(let j=0;j<3;j++)for(let i=0;i<26;i++){
         const t=.133+rand()*.069,Z=z+(i-12.5)*.267,y=.385+j*(h-.35)/3
         R(x-.253,y,Z,.049,t,palette[(i+j)%7],6,.049,1.47)
         P(x-.306,y+t*.479,Z,.079,t*.663,W,136+(i+j)%4,1.322,-half)
      }
   }
   if(what==='gifts'){
      if(!near){
         B(x,.401,z,w-.057,.79,d-.115,tint,6)
         B(x,.816,z,w,.054,d,W,165)
         pool(x,z,w+.5,d+.38)
      }else for(let j=-1;j<2;j++)bunch(x,.846,z+j*.471,j===0?1.158:.86)
   }
 }
}
function enter(k,p){
 const id=+p.id
 if(flats14.has(id))apartmentEntry(p,id)
 if(id===donut||id===flannery||id===fruit||id===dispensary)return west14(p,id)
 if(![hotel,pens,lunch].includes(id))return
 const side=id===hotel?1.206:id===pens?1.373:1.012,A=p.w/2
 p.manual=true
 p.walls=[[-A,-p.depth,A,.79-p.depth],[-A,.758-p.depth,-side,-1.261],[side,.758-p.depth,A,-1.261]]
 p.staff=[{x:side-.337,z:-3.831,ry:-half,role:'browse'},{x:-side+.273,z:-5.371,ry:half,role:'order'}]
 if(id===lunch)p.title='S&P Lunch'
}

function art(k,key,draw,defer=false){
 return k.shared[key]||k.sharedSheets(key,draw,()=>k.shared[key],defer&&k.isStaging())
}
function details(k,defer=false){return art(k,'chelseaWestArt',streetArt,defer)}
function streetArt(k,phase,texture,raster){
 const T=k.T,M=new T.Matrix4(),A=new T.Matrix4()
 const names=['HOTEL CHELSEA','CHELSEA','EL QUIJOTE','TERUKO','222','H','O','T','E','L','EIGHTH AVENUE','111','GOOGLE','JAVITS CENTER','36','NEW YORK LIFE','ONE MADISON','11 MADISON','TWO PARK AVENUE','ROSE HILL','THE CITY OF NEW YORK','GRAMERCY TYPEWRITER CO.','SALES • SERVICE • REPAIRS','SINCE 1932','S&P LUNCH','SANDWICHES','SOUPS','EGG CREAMS','ESPRESSO','HOT COFFEE','BOTTLES','TAPAS','NEW YORK','35','MADISON AVENUE','1940','YALE','PEARL','HERITAGE','HUDSON YARDS','34','CAFÉ','LUNCH','BREAKFAST']
 names.push('IBM')
 const map=texture(768,1024,g=>{
    g.clearRect(0,0,768,1024)
    for(let start=0;start<names.length;start+=6)phase(function signs(){
      for(let i=start;i<min(start+6,names.length);i++){
         const str=names[i],x=i%3*256,y=floor(i/3)*64
         g.font=(i===1||i===2?'italic bold ':'bold ')+(str.length>14?28:str.length>6?37:51)+'px '+(i%3===0?'Georgia':'Arial')
         g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
         g.fillText(str,x+128,y+33,249)
      }
      raster(g)
    })
 })
 const type=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.333,roughness:.616,side:T.DoubleSide})
 const lit=new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.257,side:T.DoubleSide})
 const glyph=new T.PlaneGeometry(),tint=new T.Color(),uv=glyph.attributes.uv
 glyph.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 function text(label,x,y,z,w,h,ink=ivory,ry=0){
    let i=names.indexOf(label)
    if(i<0)return
    let W=label.length===1?.222:label.length===2?.365:label.length===3?.514:1
    tint.set(ink)
    for(let j=0;j<4;j++){
       const X=(i%3+.5+(j%2-.5)*W*.995)/3
       uv.setXY(j,X,1-(floor(i/3)+(j>1?.989:.011))/16)
       glyph.attributes.color.setXYZ(j,tint.r,tint.g,tint.b)
    }
    M.makeRotationY(ry);A.makeScale(w,h,1);M.multiply(A);M.setPosition(x,y,z);k.add(glyph,ink===0xf84d40||ink===0xff6648?lit:type,M)
 }
 const bars=texture(256,256,g=>{
    g.clearRect(0,0,256,256)
    const line=(x,y,X,Y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
    g.strokeStyle='#272829';g.lineWidth=7.5
    for(let x of [0,128,256])line(x,0,x,256)
    for(let y of [7,28,227,247])line(0,y,256,y)
    g.lineWidth=6.5
    for(let x of [64,192]){
       for(let i=0;i<8;i++){
          const a=i*PI/4
          g.beginPath();g.ellipse(x+25*cos(a),128+34*sin(a),29,12,a,0,2*PI);g.stroke()
       }
       for(let s of S){
          g.beginPath();g.arc(x+s*26,63,26,0,7);g.stroke()
          g.beginPath();g.arc(x+s*26,193,26,0,7);g.stroke()
       }
    }
 })
 bars.wrapS=T.RepeatWrapping;bars.repeat.x=.784
 const grille=new T.MeshStandardMaterial({map:bars,alphaTest:.23,side:T.DoubleSide,roughness:.554})
 const rose=new T.MeshBasicMaterial({color:0xff4435}),light=new T.MeshBasicMaterial({color:0xffdfa1})
 const field=texture(512,512,g=>{
    let rng=k.rng(1899)
    g.fillStyle='#986650';g.fillRect(0,0,512,512)
    for(let i=0;i<32;i++)for(let j=-1;j<11;j++){
       const x=(j+(i%2)*.5)*51.2,y=i*16
       g.fillStyle='hsl('+round(8+rng()*8)+', '+round(39+rng()*19)+'%, '+round(29+rng()*14)+'%)'
       g.fillRect(x,y,49.8,14.2)
       g.fillStyle='rgba(45,20,5,.21)';g.fillRect(x,y,49.8,1.5)
    }
    for(let first=0;first<16559;first+=1500)phase(function brickGrain(){
      for(let j=first;j<min(16559,first+1500);j++){g.fillStyle=rng()<.5?'#ffefce18':'#0a131a25';g.fillRect(rng()*512,rng()*512,1.5,1.4)}
      raster(g)
    })
 })
 field.wrapS=field.wrapT=T.RepeatWrapping;field.repeat.set(.414,.399)
 const fired=new T.MeshStandardMaterial({map:field,roughness:.87})
 const diag=(x,y,X,Y,z,r,t)=>k.box(Y0(x,X),Y0(y,Y),z,hypot(X-x,Y-y),r,r,t,0,0,atan2(Y-y,X-x))
 const Y0=(x,y)=>(x+y)*.5
 function arch(x,y,z,w,h,t,n=10){
    const r=w*.5,b=h-r,edge=.13
    k.plane(x,y+b*.5,z,w,b,smoke)
    for(let s of S)k.box(x+s*r,y+b*.5,z+.046,edge,b,.119,t)
    k.rod(x,y+b,z-.039,x,y+b,z+.01,r,smoke,18)
    for(let i=0;i<n;i++){
       const a=PI*i/n,d=a+PI/n
       diag(x+r*cos(a),y+b+r*sin(a),x+r*cos(d),y+b+r*sin(d),z+.05,edge,t)
    }
    for(let s of [-1,0,1])k.plane(x+s*r*.511,y+b*.5,z+.033,.061,b,bronze)
    k.box(x,y+b,z+.051,w,.103,.067,t)
 }
 function label(str,x,y,z,w,h,c,t=ivory){
    k.box(x,y,z,w,h,.07,c)
    text(str,x,y,z+.052,w*.934,h*.89,t)
 }
 let leaves
 function shadeLeaves(){
    if(leaves)return leaves
    const r=k.rng(1912),map=k.tex(128,128,g=>{
       g.clearRect(0,0,128,128)
       for(let i=0;i<454;i++){
          const t=i*2.399,d=52*r()**.56,x=64+d*cos(t),y=64+d*sin(t)
          g.fillStyle=['#5f7333','#405322','#869847','#52652e','#4b6624','#334522'][i%6]
          g.beginPath();g.ellipse(x,y,2+r()*6.136,2+r()*2.141,2*t,0,2*PI);g.fill()
       }
    })
    return leaves=new T.MeshStandardMaterial({map,roughness:.873,side:T.DoubleSide,alphaTest:.333})
 }
 return {get leaves(){return shadeLeaves()},text,label,grille,rose,light,fired,diag,arch}
}
const site=(k,u,v,y,angle,fn)=>k.group(world(u,v)[0],y,world(u,v)[1],a+angle,fn)
function edge(k,p,j,lo,fn){
 let [x,z]=p[j],[X,Z]=p[(j+1)%p.length]
 k.group(Y(x,X),lo,Y(z,Z),atan2(z-Z,X-x),()=>fn(hypot(x-X,z-Z)))
}

// Original pen-and-wash landscape. Repeated small framed panels show
// the two travellers and the windmills, lit only by the room.
function restaurantMural(k,phase,texture,raster){
 const T=k.T,map=texture(384,256,g=>{
    const r=k.rng(1930),dark='#482919'
    g.fillStyle='#edce91';g.fillRect(0,0,384,256)
    function ellipse(x,y,w,h,t,a=0){g.fillStyle=t;g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fill()}
    function line(x,y,X,Y,w,t=dark){g.strokeStyle=t;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
    ellipse(91,73,39,39,'#c34c27')
    for(let j=0;j<9;j++){
       const h=118+j*14
       g.fillStyle=['#b37850','#a35f31','#da9859'][j%3]
       g.beginPath();g.moveTo(0,256)
       for(let i=-1;i<27;i++)g.lineTo(i*16,h+sin(i*.337+j)*14+r()*10)
       g.lineTo(384,256);g.fill()
    }
    for(let j=0;j<2;j++){
       g.save();g.translate(309-j*69,101+j*12)
       if(j)g.scale(.5,.5)
       line(0,-12,0,51,36,'#f5dfaf')
       ellipse(0,-12,19,9,'#7f3420')
       line(0,28,0,51,10)
       for(let i=0;i<4;i++){
          g.save();g.rotate(.488+i*half)
          line(0,0,64,0,3)
          line(16,8,63,8,1.8)
          for(let q=16;q<64;q+=7)line(q,0,q,8,1.2)
          g.restore()
       }
       g.restore()
    }
    for(let j=0;j<2;j++){
       g.save();g.translate(152-97*j,170+j*24)
       if(j)g.scale(.578,.686)
       ellipse(0,0,39,15,dark)
       line(22,0,35,-28,13);ellipse(42,-29,15,7,dark,.59)
       for(let s of S){
          line(26*s,4,37*s,40,5);line(26*s,4,19*s,40,4)
       }
       ellipse(-6,-34,j?26:11,27,dark)
       ellipse(-5,-66,9,12,dark)
       ellipse(-5,-74,18,3,dark)
       line(-8,-39,18,-51,6)
       if(!j)line(5,-13,57,-136,3)
       g.restore()
    }
    for(let start=0;start<6866;start+=1200)phase(function glaze(){
      for(let j=start;j<min(6866,start+1200);j++){g.fillStyle=j%2?'#32120416':'#fff1ba24';g.fillRect(384*r(),256*r(),1.2,1.322)}
      raster(g)
    })
 })
 return new T.MeshStandardMaterial({map,roughness:.65})
}
function room(k,d){
 const id=+d.id
 if(![hotel,pens,lunch].includes(id))return false
 const {text,label,light,arch}=details(k),B=k.box,P=k.plane,R=k.rod,G=k.group
 const bar=id===hotel,shop=id===pens,D=d.depth,H=d.head,A=d.w/2,deep=bar?wood:shop?0x684931:0x174235
 const tint=bar?0xe0c796:shop?0xe0d9c6:0xe6e7d6,T=bar?wine:shop?0x7a7563:0x325746
 const rng=k.rng(id)
 G(d.x,d.y,d.z,d.ry,()=>{
    B(0,-.138,-D*.5+.044,d.w,.269,D+.208,stone)
    // Let the soffit nose meet the outer shop trim past the surveyed wall face.
    B(0,H-.056,-D*.5+.016,d.w,.16,D+.032,bar?0x987352:tint)
    B(0,H*.5,-D+.019,d.w,H,.096,deep)
    for(let i=0;i<12;i++)for(let j=0;j<17;j++){
       P(d.w*((i+.5)/12-.5),.003,-D*(j+.5)/17,d.w/12+.002,D/17+.002,
          bar?(i+j)%2?0xa66040:0xc18a65:shop?(j%2?0x836b57:0x876e57):(i+j)%2?0x44483e:0xe1dfc9,0,-half)
    }
    for(let s of S){
       B(s*(A-.054),H/2,-D/2+.007,.112,H,D+.014,tint)
       B(s*(A-.126),.759,-D/2,.061,1.522,D,deep)
       const w=A-.713
       B(s*(A-.103),H/2,.08,.178,H,.194,deep)
       B(s*(w/2+.684),.389,.068,w,.837,.138,deep)
       B(s*(w/2+.684),2.541,.074,w,.093,.152,ink)
       B(.665*s,1.337,.038,.096,2.736,.166,brass)
       B(.609*s,1.178,.151,.036,.642,.063,gold)
       for(let i=0;i<4;i++){
          const X=s*A*(bar?.327:.407),Z=-D*(i+.622)/4
          const L=bar?1.134:shop?.38:1.586
          R(X,H,Z,X,H-L,Z,.023,bronze,6)
          B(X,H-L,Z,.281,.097,.287,deep)
          k.sphere(X,H-L-.113,Z,.184,.181,.181,light)
          if(bar){
             B(0,H-.237,Z-.194,d.w,.232,.167,deep)
             for(let t of S)B(X+t*.143,H-L-.103,Z,.032,.347,.104,brass)
          }
       }
    }
    B(0,2.616,.073,d.w,.098,.171,deep)
    if(bar){
       for(let j=-2;j<=2;j++)arch(1.598*j,1.174,-D+.131,1.314,2.109,brass)
       label('EL QUIJOTE',0,2.479,-D+.349,4.237,.598,wine)
    }else label(shop?'GRAMERCY TYPEWRITER CO.':'S&P LUNCH',0,H*.727,-D+.175,d.w*.855,.559,deep,ivory)
    B(0,.507,-D+.344,d.w,.974,.594,deep)
    B(0,1.048,-D+.387,d.w,.084,.699,tint)
    if(shop){
       const color=[0x457470,0x32383a,0x9b3928,0x958663,0x397a84,0x372c22]
       // Tilted key banks, platen, escapement lever, paper and typebars.
       function machine(x,y,z,l){
          const t=color[l%color.length],C=ink
          B(x,y+.054,z,.471,.094,.426,t)
          B(x,y+.129,z-.093,.454,.136,.222,t)
          B(x,y+.121,z+.108,.417,.064,.184,C,0,.212)
          R(x-.262,y+.257,z-.11,x+.262,y+.257,z-.11,.045,C,8)
          B(x,y+.317,z-.138,.283,.203,.012,tint,0,-.156)
          B(x-.262,y+.278,z-.039,.018,.023,.177,brass)
          for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)P(x+i*.042-j*.002,y+.181-j*.013,z+.059+j*.051,.029,.034,l%3===0?metallic:tint,0,-half+.214)
          B(x,y+.147,z+.198,.192,.015,.015,tint)
          for(let i=-2;i<=2;i++)P(x,y+.361+i*.011,z-.088,.201-.011*i,.003,slate)
       }
       const metallic=0xa8b4b4
       for(let s of S)G(s*(A-.348),0,-D/2,-s*half,()=>{
          B(0,.436,1.027,5.267,.871,.639,deep)
          B(0,.907,1.062,5.336,.072,.731,0xad8754)
          for(let i=-3;i<=3;i++)machine(i*.711,.948,1.117,i+3+(s===1?2:0))
          for(let y of [1.272,1.871]){
             B(0,y,.096,5.642,.064,.522,wood)
             for(let i=-3;i<=3;i++)machine(i*.738,y+.033,.109,i+4+(y>1.5?1:0))
          }
          label(s<0?'SALES • SERVICE • REPAIRS':'SINCE 1932',0,2.511,.137,3.772,.266,ink)
       })
       for(let j=-2;j<=2;j++)machine(j*.692,1.091,-D+.397,j+3)
    }else{
       const run=D-1.914,X=bar?-2.325:-2.17,count=bar?7:6
       B(X,.52,-D*.536,.827,1.057,run,deep)
       B(X,1.074,-D*.536,1.004,.112,run+.061,tint)
       B(X+.507,.981,-D*.536,.064,.081,run+.063,gold)
       for(let i=0;i<count;i++){
          const z=-(2.054+i*(D-3.411)/(count-1)),x=X+.875
          R(x,.023,z,x,.765,z,.047,steel,8)
          R(x,.007,z,x,.064,z,.179,steel,10)
          R(x,.687,z,x,.776,z,.217,T,12)
          B(X+.203,1.244,z,.124,.211,.183,ivory)
          B(X+.227,1.369,z,.139,.033,.186,steel)
          for(let t of S)R(X+.172,1.13,z+t*.151,X+.172,1.287,z+t*.151,.036,t>0?red:gold,6)
       }
       if(bar)R(X+.571,.249,-D+.824,X+.571,.249,-1.623,.043,brass,6)
       G(-A+.176,0,-D/2,half,()=>{
          for(let j=0;j<3;j++){
             const y=1.117+j*.488
             B(0,y,.186,run,.068,.381,wood)
             for(let i=0;i<24;i++){
                const x=(i-11.5)*run/24,h=.148+rng()*.124
                B(x,y+.049+h*.5,.206,.131,h,.133,[bronze,pine,wine,slate][i%4])
                B(x,y+.087+h,.194,.068,.107,.069,glass)
                P(x,y+.146,.287,.094,.078,tint)
             }
          }
          for(let j=-1;j<=1;j++)label((bar?['TAPAS','BOTTLES','ESPRESSO']:['BREAKFAST','SANDWICHES','HOT COFFEE'])[j+1],j*run*.316,2.829,.226,run*.301,.503,deep)
       })
       const n=bar?5:4
       for(let j=0;j<n;j++){
          const z=-1.952-j*(D-3.468)/(n-1),x=bar?2.594:1.94
          B(x,.739,z,bar?1.653:.997,.088,1.174,tint)
          B(x,.367,z,.132,.716,.128,bronze)
          for(let s of S){
             B(x,.322,z+s*.761,bar?1.868:1.065,.514,.362,T)
             B(x,.727,z+s*.907,bar?1.84:1.024,.517,.116,T)
             R(x+.254*s,.787,z,x+.254*s,.827,z,.181,ivory,10)
          }
          G(A-.17,0,z,-half,()=>{
             label(j%2?bar?'EL QUIJOTE':'S&P LUNCH':bar?'TAPAS':'EGG CREAMS',0,2.566,.098,1.428,.32,T)
             B(0,1.918,.105,1.216,.881,.058,gold)
             B(0,1.918,.151,1.106,.796,.046,bar?0x93704a:0x6d8989)
             if(bar)P(0,1.918,.185,1.109,.795,art(k,'chelseaMural',restaurantMural))
             else for(let i=-3;i<=3;i++)P(.128*i,1.832,.184,.107,.268+.268*rng(),i%2?deep:ivory)
          })
       }
    }
 })
 return true
}

function hotelFront(k,b,near){
 const B=k.box,P=k.plane,G=k.group,{text,label,fired,grille,diag,light,arch}=details(k)
 const dy=3.5
 // The two long runs are recessed 1.5 m behind three projecting bays.
 for(let i of [1,3,5,7,19])edge(k,b.shape,i,b.base,w=>{
    const center=i===3,wide=i===1||i===5,n=wide?6:3
    const L=w/n
    P(0,23.107,.071,w,37.748,fired)
    B(0,41.471,.224,w+.071,.383,.536,terra)
    B(0,41.93,.354,w+.178,.328,.783,slate)
    B(0,6.861,.327,w+.031,.324,.674,brick)
    B(0,35.16,.216,w,.194,.427,terra)
    for(let q=0;q<10;q++){
       const y=7.1+q*dy
       for(let j=0;j<n;j++){
          const x=L*(j+.5-n*.5),width=L*.606,H=q>7?2.579:2.69
          P(x,y+1.603,.091,width,H,[0x374043,0x39393d,0x2e333a,0x47504e][(q*3+i+j)%4])
          if(near){
             for(let s of S)P(x+width*.5*s,y+1.587,.124,.095,H+.107,0x432e2c)
             P(x,y+1.617,.149,width,.097,slate)
             P(x,y+1.603,.15,.056,H,slate)
             if((q*3+i+j)%4===0)P(x,y+2.38,.142,width-.14,.728,0x958374)
             B(x,y+3.043,.172,width+.264,.189,.237,q===8?ivory:terra)
          }
       }
       if(wide||q===1||q===6){
          const W=w-.083
          B(0,y+.211,.841,W,.141,1.688,0x494544)
          B(0,y+1.238,1.632,W,.068,.112,ink)
          P(0,y+.763,1.63,W,.976,grille)
          for(let j=0;j<=n;j++)B(W*(j/n-.5),y+.713,1.611,.071,1.112,.074,iron)
          if(near)for(let j=0;j<=n;j++)B(W*(j/n-.5),y-.168,.578,.111,.134,1.373,ink,0,-.579)
       }
    }
    if(center){
       B(0,44.69,.206,5.535,5.744,.511,brick)
       for(let j of [-1,0,1])arch(1.452*j,42.371,.55,1.114,3.865,terra)
       B(0,47.31,.147,5.776,.231,.923,iron)
       // Black boxed vertical blade, red enamel borders and inset bulbs.
       for(let h of [6.616,11.08,15.283])B(0,h,1.882,.171,.158,3.751,iron)
       G(0,11.771,3.117,half,()=>{
          B(0,0,0,1.582,8.891,.304,0x242334)
          for(let s of S)G(0,0,0,s>0?0:PI,()=>{
             B(0,0,.17,1.539,8.691,.042,red)
             B(0,0,.202,1.354,8.478,.038,ink)
             for(let i=0;i<5;i++)text('HOTEL'[i],0,(2-i)*1.676,.234,1.139,1.611,0xf84d40)
             label('CHELSEA',0,-4.946,.137,3.623,1.327,ink,0xff6648)
             if(near)for(let j of S)for(let l=0;l<22;l++)P(j*.661,4.116-.392*l,.242,.061,.059,light)
          })
       })
    }
    if(!near)return
    if(i===5){
       const d=b.room,offset=d?.offset??-1.134,width=d?.w??9.16,H=d?.head??4
       // Keep the portal open. The upper masonry sheet begins above the
       // head on this bay, which carries the restaurant.
       label('EL QUIJOTE',offset,4.721,.386,width,.964,wine,0xffc46c)
       B(offset,4.013,1.224,width,.153,2.421,wine,0,.231)
       B(offset,3.709,2.378,width,.419,.126,wine)
       text('EL QUIJOTE',offset,3.738,2.473,width*.571,.453,warm)
       for(let s of S){
          let W=Y(w,-width)-s*offset
          let x=offset+s*Y(width,W)
          P(x,1.995,.092,W,4.329,wood)
          arch(x,.374,.237,W*.717,3.259,bronze)
       }
       return
    }
    P(0,2.167,.11,w,4.837,center?wood:ink)
    if(center){
       for(let j=-1;j<=1;j++){
          const x=1.894*j
          P(x,2.304,.204,1.742,4.095,smoke)
          for(let s of S)B(x+.842*s,2.143,.296,.097,4.479,.127,brass)
          B(x,2.871,.318,1.747,.091,.131,gold)
       }
       B(0,4.491,2.165,6.31,.4,4.36,ink)
       label('HOTEL CHELSEA',0,4.471,4.359,6.458,.632,ink,gold)
       for(let j=-2;j<=2;j++)for(let z of [1.171,2.804,3.961])B(j*1.146,4.26,z,.217,.091,.146,light)
       for(let s of S){
          B(s*2.862,5.613,2.19,.08,.082,4.701,iron,0,.48)
          B(s*3.282,1.218,.743,.22,2.614,.281,brass)
          B(s*3.282,2.386,.743,.447,.811,.408,light)
       }
    }else{
       for(let j=0;j<n;j++){
          let x=(j+.5-n/2)*L
          P(x,2.138,.189,L-.273,3.638,smoke)
          B(x,2.921,.207,L-.2,.097,.091,bronze)
          B(x,2.138,.226,.094,3.684,.078,bronze)
       }
       if(i===19)label('TERUKO',0,4.686,.361,w*.731,.732,ink)
    }
 })
}
function goldRoof(k,b,lod){
 const T=k.T,B=k.box,R=k.rod,far=lod===2
 const radius=18.226
 const cap=(r,q,y,Y,material)=>{
    const g=new T.CylinderGeometry(q,r,Y-y,8,1,false,PI/8)
    k.add(g,material,new T.Matrix4().makeTranslation(0,(y+Y)/2,0))
    g.dispose()
 }
 site(k,80.48,-2599.46,b.base,0,()=>{
   cap(radius+.42,radius+.231,153.991,155.16,stone)
   cap(radius-.14,radius-.56,155.16,159.36,bronze)
   cap(radius-.56,1.199,159.36,184.842,window.MadisonLife?.tile(k)||0xd7a52f)
   cap(1.199,.117,184.842,188.06,0xba8428)
   if(far)return
   for(let i=0;i<8;i++){
      const t=PI/8+i*PI/4
      R((radius-.56)*sin(t),159.36,(radius-.56)*cos(t),1.199*sin(t),184.842,1.199*cos(t),.106,0xf4c457,5)
      k.group(0,0,0,t-PI/8,()=>{
         B(0,157.149,16.532,13.477,4.133,.364,warm)
         for(let j=-4;j<=4;j++)B(j*1.491,157.164,16.779,.81,2.892,.122,bronze)
         B(0,159.191,16.897,13.58,.427,.721,ivory)
      })
   }
   if(!lod)for(let j=1;j<28;j++){
      const y=159.36+j*.891,r=radius-.56-(radius-1.759)*j*.891/25.482
      cap(r+.041,r-.033,y,y+.082,0xb6872f)
   }
 })
}
function courthouse(k,b,near){
 const B=k.box,R=k.rod,{label}=details(k)
 for(let i of [2,5]){
   const west=i===2
   edge(k,b.shape,i,b.base,w=>{
      const W=west?15.44:25.154,N=west?4:6,L=W/N
      const x=west?0:-3.691
      for(let j=0;j<N;j++){
         const X=x+L*(j+.5-N/2)
         R(X,.836,2.358,X,13.974,2.358,.709,marble,12)
         for(let h of [1.212,1.66,13.526])B(X,h,2.358,1.771,.409,1.771,ivory)
         if(near)for(let p=0;p<8;p++){
            const a=PI*p/4
            R(X+.656*sin(a),1.939,2.358+.656*cos(a),X+.656*sin(a),13.428,2.358+.656*cos(a),.076,stone,4)
         }
      }
      B(x,14.647,1.694,W,2.257,3.551,ivory)
      for(let y of [13.862,15.532])B(x,y,1.789,W+.623,.337,3.807,marble)
      if(!west){
         label('THE CITY OF NEW YORK',x,14.649,3.509,W*.717,.832,ivory,bronze)
         for(let s of S)B(x+s*W*.25,17.449,1.667,W*.54,.566,4.116,marble,0,0,-s*.237)
         for(let j=-5;j<=5;j++)B(x+j*1.738,16.286,2.478,1.751,3.354-abs(j)*.377,2.168,warm)
      }
   })
 }
}
// North Building. Use the survey west wall as the basis for the entire
// podium, including the walk mesh. The two Madison Avenue corners meet
// the park plateau. The two Park Avenue South corners are ~2 m lower.
const portico=(()=>{
  const x=-70.91,z=-2442.795,W=128.805,D=58.793,A=.063435,C=cos(A),S=sin(A)
  const point=(u,v)=>[x+u*C+v*S,z-u*S+v*C]
  function locate(X,Z){return [(X-x)*C-(Z-z)*S,(Z-z)*C+(X-x)*S]}
  const grade=(k,u,v)=>k.height(...point(Math.sign(u)*(W/2-1.28),Math.sign(v)*(D/2-1.28)))+.046
  return {x,z,W,D,A,point,locate,grade}
})()
// The city sidewalk footprint stops short of the wall by as much as
// 2.1 m at 11, and 6.8 m in the new 23rd Street lobby recess at 1.
// Keep the stones and the foot sampler on the same sloped profile.
const oneApron=[
 [14.92,-2372.35,16.26,-2334.22],[145.19,-2394.56,146.89,-2334.22],
 [41.6,-2394.96,145.19,-2394.21],[45.52,-2339.43,116.1,-2334.22],
 [14.92,-2334.22,146.89,-2332.187],
 [15.56,-2394.85,41.6,-2394.14],[15.56,-2394.14,16.181,-2372.35]
]
function porticoFloor(k,u,v){
 const {W,D,point,grade}=portico
 const dx=W/2-abs(u),dz=D/2-abs(v),gap=min(dx,dz)
 const h=k.height(...point(u,v))+.026
 if(dx>15||dz>15)return h
 const t=clamp(min((15-max(dx,dz))/2.45,1+gap/1.896),0,1)
 return h+(grade(k,u,v)-h)*t
}
function madisonApron(k,main,near){
 const {T}=k,g=new T.BufferGeometry(),p=[],tint=[],idx=[],color=new T.Color()
 const {W,D,point}=portico
 function slab(u,v,U,V){
    const pitch=near?1.447:4.31,n=Math.ceil((U-u)/pitch),m=Math.ceil((V-v)/pitch)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const start=p.length/3
      color.set([0xbdb4a4,0xb9b2a7,0xb4aea1,0xbfb8ac,0xbcb2a2][(i*2+j*3)%5])
      for(let [a,b] of [[i,j],[i,j+1],[i+1,j+1],[i+1,j]]){
        const x=u+a*(U-u)/n,z=v+b*(V-v)/m,[X,Z]=main?point(x,z):world(x,z)
        p.push(X,main?porticoFloor(k,x,z):k.height(X,Z)+.036,Z)
        tint.push(color.r,color.g,color.b)
      }
      idx.push(start,start+1,start+2,start+2,start+3,start)
    }
 }
 if(main){
   const w=W*.5,h=D*.5
   slab(-w-2.381,-h-1.96,-w,h+1.968)
   slab(w,-h-1.96,w+2.011,h+1.968)
   slab(-w,-h-1.96,w,-h)
   slab(-w,h,w,h+1.968)
 }else for(let r of oneApron)slab(...r)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 g.setIndex(idx);g.computeVertexNormals();k.add(g,k.pigments);g.dispose()
}
function arcadeAccess(k,b,site){
 const shape=b.members[met],{locate,grade,W,D}=portico
 if(!shape||k.originalPortals?.byBin(''+met))return
 site.ignoreBins.push(String(met))
 site.block=(x,z)=>{
   const X=x+b.x,Z=z+b.z,[u,v]=locate(X,Z),dx=W/2-abs(u),dz=D/2-abs(v)
   if(window.MadisonDining?.inside(u,v))return false
   if(dx>-.15&&dz>-.15&&dx<11.45&&dz<11.45)
     return dx<2.224&&dz<2.224||dx>9.951||dz>9.951
   return CityGeo.contains(shape,X,Z)
 }
 site.walk=(x,z)=>{
   const [u,v]=locate(x+b.x,z+b.z),dx=W/2-abs(u),dz=D/2-abs(v)
   if(window.MadisonDining?.inside(u,v))return
   if(dz< -1.96||dx<(u<0?-2.381:-2.011)){
     const [U,V]=local(x+b.x,z+b.z)
     if(V>=-2395&&V<=-2332.17&&U>=14.92&&U<=146.89)
       for(const [x0,z0,x1,z1] of oneApron)if(U>=x0&&U<=x1&&V>=z0&&V<=z1)return k.height(x+b.x,z+b.z)+.036
     return
   }
   if(dx>=0&&dz>=0){
     if(dx<=11.412&&dz<=11.412)return grade(k,u,v)
     return
   }
   return porticoFloor(k,u,v)
 }
}
// An opening at each of the four corners of 11 Madison. Keep the
// upper plates and optical wall shader. Raise only the podium faces
// above the springing and give the new glass its own consistent pitch.
function madisonWalls(k,b,lod){
 const layer=k.parent.children.find(m=>m.name==='Uptown elevations')?.geometry
 if(!layer)return
 const {position:p,normal:n,uv,profile,style,color}=layer.attributes
 const id=+b.id,seed=id%65536,large=id===met,arch=large?16.55:8.51
 const sky=new k.T.Color(0x587a8c),pale=new k.T.Color(0xe5dfcf)
 for(let i=0;i<p.count;i+=lod===2?1:4){
   if(lod===2){
     if(abs(n.getY(i))>.01)continue
     const south=portico.locate(p.getX(i),p.getZ(i))[1]>39
     if(south===large)continue
     const tint=!large&&p.getY(i)-b.base>41?sky:pale
     color.setXYZ(i,tint.r,tint.g,tint.b)
     continue
   }
   if(style.getX(i)!==seed)continue
   const top=p.getY(i+2),base=p.getY(i),foundation=base<b.base+2
   const glass=!large
   let bottom=foundation?b.base+arch:base,h=top-bottom
   const w=profile.getY(i),floors=max(1,round(h/(glass?4.303:large?3.702:4.261)))
   for(let j=0;j<4;j++){
      if(foundation&&j<2)p.setY(i+j,bottom)
      const x=i+j
      profile.setXYZW(x,glass?7:4,w,h,floors+1)
      style.setXYZW(x,glass?seed+1:seed,glass?31:22,2,0)
      uv.setXY(x,(j===1||j===2)?w:0,j<2?0:h)
   }
 }
}
// Exterior art shared by both blocks. The patterned limestone grilles,
// warm revolving doors and the loft-style glass are generated locally.
function madisonMaterials(k){
 const {T}=k
 if(k.shared.avenueCourt)return k.shared.avenueCourt
 const image=k.tex(256,512,c=>{
   const g=c.createLinearGradient(0,0,0,512)
   g.addColorStop(0,'#7492a2');g.addColorStop(.24,'#35414b')
   g.addColorStop(.284,'#15191c');g.addColorStop(.49,'#785d3f');g.addColorStop(.78,'#423938');g.addColorStop(1,'#17191c')
   c.fillStyle=g;c.fillRect(0,0,256,512)
   for(let i=0;i<6;i++){
      c.fillStyle='#e2b778';c.fillRect(14+i*42,171+(i%3)*7,31,4)
      c.fillStyle='#463627';c.fillRect(13+i*42,226,35,154)
      c.fillStyle='#b88b54';c.fillRect(15+i*42,267,8,67)
   }
   c.fillStyle='#181a20b0'
   for(let i=0;i<8;i++)c.fillRect(10+31*i,0,13,123)
   c.fillStyle='#191512';c.fillRect(0,0,4,512);c.fillRect(252,0,4,512)
   for(let y of [2,131,348,508])c.fillRect(0,y,256,4)
 })
 const lobby=new T.MeshStandardMaterial({map:image,roughness:.19,emissiveMap:image,emissive:0x887755,metalness:.16})
 window.CityTowerGlazing?.(k,lobby,[1,1,.485,.487],[.148,.207,.254,.267],1)
 const pattern=k.tex(256,256,c=>{
   c.strokeStyle='#ddd5bf';c.lineWidth=7
   for(let x=0;x<=256;x+=128)for(let y=0;y<=256;y+=128){
     for(let i=0;i<8;i++){
       const a=i*PI/4
       c.beginPath();c.ellipse(x+cos(a)*37,y+sin(a)*37,26,11,a,0,PI*2);c.stroke()
     }
     c.fillStyle='#ccc3ac';c.beginPath();c.arc(x,y,12,0,2*PI);c.fill()
   }
 })
 pattern.wrapT=pattern.wrapS=T.RepeatWrapping;pattern.repeat.set(.721,.721)
 const grill=new T.MeshStandardMaterial({map:pattern,alphaTest:.26,roughness:.817,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({color:0xffecd1})
 const film=new T.MeshStandardMaterial({transparent:true,opacity:.307,color:0x879ca6,metalness:.2,roughness:.164,depthWrite:false})
 film.userData.noShadow=true
 const brass=new T.MeshStandardMaterial({color:0xa06c41,emissive:0x6c411c,roughness:.45})
 return k.shared.avenueCourt={lobby,grill,light,film,brass}
}
function madisonOffice(k,b,lod){
 const {T,box:B,plane:P,rod:R,group:G}=k,near=lod===0,far=lod===2
 const main=+b.id===met
 madisonWalls(k,b,lod)
 if(far)return
 const m=madisonMaterials(k),{light,lobby,grill}=m
 const {text,leaves}=details(k)
 const pale=0xe1dbcb,tan=0xc6bbab,grout=0x94887d,stain=0x82766d,metal=0x3c3836,brz=0x8b7356
 const panel=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(12),3)
 panel.setAttribute('position',pos);panel.setIndex([0,1,2,0,2,3])
 function quad(a,b,c,d,m){
   for(let [i,p] of [a,b,c,d].entries())pos.setXYZ(i,...p)
   panel.computeVertexNormals();k.add(panel,m)
 }
 const work=[],queue=(fn)=>work.push(fn)
 queue(function sidewalkAprons(){madisonApron(k,main,near)})
 // Recessed barrel head. The two rectangular square corners above it
 // are cut as well so there is no disc through the limestone.
 function arch(x,cy,z,r,h,depth,solid=false){
    let n=near?20:12
    const arc=(i,w=r,d=0)=>[x+w*cos(PI*i/n),cy+w*sin(PI*i/n),z+d]
    for(let i=0;i<n;i++){
       const A=arc(i),D=arc(i+1)
       quad(A,[A[0],h,z],[D[0],h,z],D,pale)
       if(depth)quad(A,D,arc(i+1,r,-depth),arc(i,r,-depth),tan)
       if(solid==='fanlight'){
          // A full disc used to sit behind the opaque west bays.
          // The restaurant needs just the part above the transom.
          const c=arc(i,r,-depth-.016),d=arc(i+1,r,-depth-.016)
          quad([c[0],cy,c[2]],c,d,[d[0],cy,d[2]],0x293536)
       }
       quad(arc(i,r,.031),arc(i,r+.237,.031),arc(i+1,r+.237,.031),arc(i+1,r,.031),i%2?0xd4cabb:0xdad1bf)
       if(near){
          quad(arc(i,r+.261,.056),arc(i,r+.331,.056),arc(i+1,r+.331,.056),arc(i+1,r+.261,.056),ivory)
          const e=arc(i,r+.37,.038),f=arc(i+1,r+.37,.038)
          quad(e,[e[0],e[1]+.066,e[2]],[f[0],f[1]+.066,f[2]],f,tan)
       }
    }
    if(solid===true)R(x,cy,z-depth-.081,x,cy,z-depth+.016,r,0x293536,n)
 }
 function gate(x,z,width,height,entry){
   B(x,height/2,z-.277,width,height+.091,.424,metal)
   const nx=entry?6:4,spacing=width/nx
   for(let j=0;j<nx;j++){
      const u=x+(j+.5-nx/2)*spacing
      P(u,height*.5,z-.042,spacing-.036,height-.054,lobby)
      B(u-spacing*.5,height*.5,z+.015,.066,height,.122,brz)
   }
   B(x+width*.5,height*.5,z+.015,.094,height,.154,brz)
   if(!near)return
   for(let l=3.133;l<height-.27;l+=1.467)B(x,l,z+.059,width,.097,.158,metal)
   if(entry){
     const d=width*.311
     B(x,1.634,z+.102,d+.373,3.381,.173,steel)
     P(x,1.513,z+.201,d,3.026,lobby)
     for(let t of S){
       B(x+t*d*.496,1.562,z+.268,.117,3.126,.291,brz)
       B(x+t*.146,1.144,z+.377,.039,.645,.068,gold)
       B(x+t*d*.491,1.573,z+.518,.051,3.203,.074,zinc)
     }
     B(x,1.513,z+.251,.063,3.014,.133,zinc)
     B(x,.144,z+.261,d,.244,.162,brz)
     B(x,3.248,z+.328,d+.373,.362,.59,metal)
     B(x,3.053,z+.39,d-.187,.039,.275,light)
   }
 }
 const {x:X,z:Z,W,D,A,point,grade}=portico
 const span=6.453,r=4.393,cy=8.759,corner=span-r,limit=span+r
 function vault(){
   const n=near?12:8
   // Four triangular patches meet on the diagonals. Depth subdivisions
   // shorten towards each springing. The suspended lamp hangs at the boss.
   for(let t=0;t<4;t++)G(0,0,0,t*half,()=>{
     const roof=(a,v,s=0)=>[r*sin(a),cy+r*cos(a)-s,abs(r*sin(a))+(r-abs(r*sin(a)))*v]
     for(let i=0;i<n;i++){
       const a=PI*(i/n-.5),b=a+PI/n
       if(i===0||i===n-1){
         const x=roof(i===0?a:b,0),l=roof(i===0?b:a,0),h=roof(i===0?b:a,1)
         const mid=l.map((u,j)=>Y(u,h[j]))
         if(i===0)quad(x,l,mid,h,tan);else quad(x,h,mid,l,tan)
       }else quad(roof(a,0),roof(b,0),roof(b,1),roof(a,1),tan)
       if(!near||i===0||i===n-1)continue
       const m=max(1,round((1-abs(sin((a+b)/2)))*4))
       for(let j=0;j<m;j++){
          const inset=(s,d,t,color)=>{
            let u=(j+d)/m,v=(j+1-d)/m
            quad(roof(a+s,u,t),roof(b-s,u,t),roof(b-s,v,t),roof(a+s,v,t),color)
          }
          inset(.014,.048,.082,pale)
          inset(.033,.129,.166,0xb8ab99)
          inset(.047,.173,.206,0xd3cab9)
       }
     }
   })
   R(0,10.446,0,0,13.172,0,.062,metal,7)
   R(0,9.247,0,0,10.653,0,.434,light,8)
   for(let [y,t] of [[9.121,.279],[9.303,.536],[10.633,.561],[10.782,.382],[12.896,.719]])R(0,y-.076,0,0,y+.076,0,t,brz,8)
   if(near)for(let i=0;i<8;i++)B(.446*cos(i*PI/4),10.01,.446*sin(i*PI/4),.042,1.434,.047,metal)
 }
 function cornerFloor(s,t){
   const u=s*(W/2-span),v=t*(D/2-span)
   const y=grade(k,u,v)
   G(u,y,v,0,()=>{
     B(0,-.184,0,span*2,.363,span*2,0xc7b6a3)
     B(0,-.051,0,8.821,.103,8.821,0xb29784)
     B(0,-.042,0,8.209,.097,8.209,0xd5c5b4)
     if(near){
       for(let j=-3;j<=3;j++){
         P(j*1.288,.011,0,.023,8.147,0x827468,0,-half)
         P(0,.012,j*1.288,8.142,.021,0x827468,0,-half)
       }
       R(0,.013,0,0,.02,0,1.812,0xa28370,28)
       R(0,.021,0,0,.025,0,1.617,0xdbcab4,28)
       B(0,.026,0,1.935,.009,1.935,0xbaa38b,.785)
     }
     vault()
   })
 }
 function vestibule(x,z,y,h,sign,opening){
   G(x,y,z,0,()=>{
     arch(0,cy,0,r,h,corner)
     const q=r+corner*.5
     if(sign===1)B(sign*q,(h-1.6)/2,-corner*.5,corner,h+1.6,corner,pale)
     if(sign===1)B(sign*q,.222,-corner*.5,corner+.032,3.05,corner+.032,0x88837d)
     // The return of the west vault crosses the double doors under
     // the 24th Street arch. Cut both walls around the same opening.
     if(opening===2){
       B(-sign*q,(h+7.402)/2,-span,corner,h-7.402,span*2,pale)
       for(let side of S)B(-sign*q,2.901,-span+side*(span+3.456)/2,corner,9.002,span-3.456,pale)
     }else B(-sign*q,(h-1.6)/2,-span,corner,h+1.6,span*2,pale)
     B(-sign*q,.222,-corner*.5,corner+.032,3.05,corner+.032,0x88837d)
     // Full-depth return walls at the rear. The two different exits
     // on each corner are independent of the lobby doors.
     if(opening===1){
       B(0,(h+7.414)/2,-limit-.857,2*r,h-7.414,1.712,pale)
       for(let t of S)B(t*(r+3.456)/2,3.077,-limit-.857,r-3.456,8.674,1.712,pale)
     }else{
       B(0,(h-1.26)/2,-limit-.857,2*r,h+1.26,1.712,pale)
       gate(0,-limit+.412,6.912,7.414,true)
     }
     R(0,cy,-limit+.039,0,cy,-limit+.126,3.454,smoke,near?28:14)
     B(0,7.992,-limit+.224,7.88,1.173,.442,pale)
     if(sign>0)text('11 MADISON',0,8.07,-limit+.465,4.059,.789,bronze)
     else for(let j=-6;j<=6;j++){
        B(j*.514,7.99,-limit+.463,.294,.294,.089,tan,0,0,PI/4)
        if(near)B(j*.514,7.99,-limit+.504,.17,.17,.088,ivory,0,0,PI/4)
     }
     if(!near)return
     for(let t of S){
       const a=t*(r+.367)
       for(let j=0;j<4;j++){
          B(t*(r+.122+j*.107),5.166,.104,.068,6.756,.19,ivory)
          B(t*(r+.122+j*.107),5.28,.193,.048,6.47,.067,0xd0c4af)
       }
       for(let j=0;j<5;j++)B(a,8.507+j*.103,.094,.998,.052,.267,j%2?stain:pale)
       for(let j=0;j<6;j++)P(t*q,2.269+j*.945,.007,corner-.061,.022,0xb4ac9f)
       B(t*(r-.108),4.477,-limit+.176,.217,8.991,.276,tan)
       B(t*3.536,3.693,-limit+.32,.184,7.42,.322,pale)
       for(let j=0;j<3;j++)B(t*(3.564+.107*j),3.71,-limit+.511,.054,7.106,.113,stain)
       const u=t*3.956
       B(u,4.962,-limit+.387,.329,1.381,.574,brz)
       B(u,5.017,-limit+.632,.228,1.131,.352,light)
       for(let side of S)B(u+side*.105,5.017,-limit+.793,.031,1.171,.061,metal)
       B(t*(r-.311),.736,-limit+.472,.487,1.476,.806,stain)
     }
     for(let j=-4;j<=4;j++){
       const u=j*.695,h=Math.sqrt(max(0,3.455**2-u*u))
       B(u,cy+h*.5,-limit+.155,.078,h,.092,metal)
     }
     for(let j=1;j<4;j++){
       const q=Math.sqrt(3.455**2-(j*.879)**2)
       P(0,cy+j*.879,-limit+.228,q*2,.065,metal)
     }
   })
 }
 function front(i){
   const w=i%2?D:W,d=(i%2?W:D)*.5
   G(0,0,0,i*half,()=>{
     let h=b.base+16.55
     const gradeFor=u=>grade(k,u*cos(i*half)+d*sin(i*half),d*cos(i*half)-u*sin(i*half))
     for(let s of S){
       let x=s*(w*.5-span),y=gradeFor(x)
       vestibule(x,d,y,h-y,s,window.MadisonDining?(i===0&&s<0?1:i===3&&s>0?2:0):0)
     }
     const run=w-4*span
     const west=i===3,count=west?4:i===1?6:14,pitch=run/count
     for(let j=0;j<count;j++){
       const x=(j+.5-count*.5)*pitch
       let wx=portico.point(x*cos(i*half)+d*sin(i*half),d*cos(i*half)-x*sin(i*half))
       const y=k.height(...wx)+.028
       const entry=(i===0||i===1)&&j===count/2-1
       const dock=i===2&&j>2&&j<count-2
       const wide=pitch-(west?1.62:2.296)
       G(x,y,d,0,()=>{
         const roof=h-y
         const hall=west&&j>=1&&window.MadisonDining
         if(hall)B(0,(roof+8.533)/2,-1.522,pitch,roof-8.533,1.251,tan)
         else B(0,roof/2-.751,-1.522,pitch,roof+1.502,1.251,tan)
         for(let t of S){
            const seg=(pitch-wide)*.5,u=t*(wide+seg)*.5
            B(u,roof/2-.829,-.489,seg,roof+1.658,.981,pale)
            B(u,.137,-.352,seg+.035,3.038,.799,0x90877d)
            if(!near)continue
            for(let q=0;q<10;q++)P(u,1.718+q*1.198,.008,seg-.016,.018,0xbab0a2)
            B(t*(wide*.5-.026),5.589,-.168,.122,8.354,.423,ivory)
         }
         if(west){
            const rise=8.538
            arch(0,rise,.002,wide/2,roof,.548,hall?'fanlight':true)
            if(!hall)gate(0,-.493,wide,rise,false)
            B(0,.228,-.16,wide,2.813,.643,stain)
            P(0,7.743,-.146,wide-.122,3.552,grill)
            B(0,5.94,-.129,wide,.159,.617,ivory)
            B(0,1.583,-.161,wide,.181,.443,steel)
            if(near){
              for(let j of [-1,0,1])B(j*wide/3,3.71,-.254,.092,4.333,.166,brz)
              for(let j=0;j<4;j++)B(0,6.179+j*.716,-.162,wide,.043,.19,0xaaa08a)
            }
         }else{
            B(0,Y(10.513,roof),-.271,wide,roof-10.513,.623,pale)
            gate(0,-.45,wide,10.611,entry)
            if(!entry){
              B(0,.238,-.13,wide,dock?1.001:2.824,.563,stain)
              B(0,6.026,-.131,wide,.24,.617,pale)
              P(0,8.378,-.158,wide-.191,3.83,grill)
              if(dock){
                 P(0,2.894,-.067,wide,5.666,slate)
                 if(near)for(let j=1;j<=22;j++)P(0,.155+j*.241,-.039,wide,.031,steel)
              }
            }else text('11 MADISON',0,11.817,.081,wide,.686,bronze)
         }
       })
     }
     const level=47.18
     for(let j of [0,...S]){
       let center=j*(w*.5-6.153)
       if(j!==0){
         B(center,h-.216,d+.039,10.119,.293,.572,tan)
         for(let v=-2;v<=2;v++)B(center+v*1.877,h-.45,d+.119,.537,.752,.416,ivory)
       }
     }
     const n=i%2?7:16
     for(let j=1;j<n;j++){
       const u=w*(j/n-.5)
       B(u,b.base+31.768,d+.054,.536,30.911,.341,ivory)
       if(near)P(u,b.base+31.836,d+.229,.119,30.511,tan)
     }
     B(0,b.base+level-.192,d+.022,w,.472,.358,pale)
   })
 }
 if(main){
   for(let s of S)for(let t of S)queue(function madisonVault(){G(X,0,Z,A,()=>cornerFloor(s,t))})
   for(let i=0;i<4;i++)queue(function madisonFrontage(){G(X,0,Z,A,()=>front(i))})
 }else addOneMadison(k,b,near,m,text,leaves,queue)
 if(k.phases)k.phases(...work);else for(let fn of work)fn()
}
// One Madison Avenue. The center of the 23rd Street base is glazed
// from pavement to garden, between two limestone wings. The new tower
// is supported by a two-storey truss level on a planted setback.
function addOneMadison(k,b,near,m,text,leaves,queue){
 const {box:B,plane:P,group:G}=k,base=b.base
 const sill=0xb6ab98,pale=0xe1dccf,anodized=0x504d48,alum=0x73787b
 // Madison Avenue and 23rd Street have separate portals. The wavy
 // light in the IBM street lobby is visible through two stories of glass.
 function entrance(width,h,ibm,west){
   const halfW=width*.5,rim=west?1.13:ibm?1.285:.221
   const inside=width-2*rim,reach=west?1.61:.17
   const span=ibm?inside/3:inside/4,head=ibm?h*.696:4.338
   B(0,h*.5,-5.248,inside,h,.147,m.brass)
   B(0,-.287,-2.466,width,.677,5.18,sill)
   B(0,h-.327,-2.445,width,.65,5.123,pale)
   for(let s of S){
     B(s*(halfW-rim*.5),h*.5,-2.464,rim,h,5.286,pale)
     const x=s*span*(ibm?.5:1)
     B(x,h*.5,-reach,west?.83:.654,h-.195,west?.848:.357,anodized)
     if(near){
       P(x,h*.5,.081-reach+(west?.35:.111),west?.578:.476,h-.248,alum)
       for(let j=0;j<3;j++)
         B(s*(inside*.45-j*.224),h*.5,-4.942,.088,h,.336,wood)
       if(ibm&&s===1){
         B(halfW-.662,4.451,.285,.264,1.883,.241,anodized)
         P(halfW-.662,4.451,.42,.165,1.723,m.light)
       }
     }
   }
   P(0,h*.5,-reach+.039,inside,h-.15,m.film)
   B(0,head,-reach,inside,.712,.489,anodized)
   if(ibm){
      text('IBM',0,head,.1,2.154,.966,ivory)
      text('IBM',-halfW+.633,1.747,.195,.836,.411,anodized)
   }
   if(!near)return
   B(0,.176,-reach+.014,inside,.221,.154,anodized)
   B(0,3.122,-reach+.016,inside,.144,.113,anodized)
   for(let s of S){
     const x=s*(ibm?.327:.383)*inside,z=-reach+.087
     B(x,h*.5,z,.087,h-.752,.119,anodized)
     B(x-s*.189,1.341,z+.083,.048,1.22,.057,steel)
     for(let y of [.79,1.902])B(x-s*.091,y,z+.081,.204,.037,.055,steel)
   }
   if(!ibm)B(0,h*.5,-reach+.066,.115,h-.452,.116,anodized)
   B(0,.477,-4.583,inside*.53,.942,.701,anodized)
   B(0,1.012,-4.104,inside*.65,.964,.597,sill)
   B(0,1.531,-4.075,inside*.664,.087,.664,ivory)
   for(let j=-7;j<=7;j++){
      B(j*inside*.056,h*.5,-5.023,.104,h,.131,0xc59254)
      B(j*inside*.061,h-.751,-3.225,.063,.199,3.311,m.brass)
   }
   for(let j=0;j<3;j++)B(0,h-.871,-2.09-j*1.215,inside*.892,.047,.089,m.light)
   // Closed revolving doors with metal headers, sliding glass wings
   // and a narrow metal curb. All doors remain within the building lot.
   for(let x of ibm?[span]:[-span*.5,span*.5]){
     const r=ibm?1.48:1.14,z=-reach-r+.09
     k.rod(x,3.012,z,x,3.272,z,r+.112,anodized,28)
     k.rod(x,.043,z,x,.116,z,r+.084,alum,28)
     k.rod(x,.116,z,x,3.091,z,.062,steel,8)
     for(let j=0;j<4;j++)G(x,0,z,j*half+.45,()=>{
       B(0,1.579,r*.974,.052,2.938,.062,anodized)
       B(0,.192,r*.5,.074,.154,r,anodized)
       P(0,1.56,r*.5,r,2.824,m.film,half)
     })
     B(x,3.146,-reach,2*r+.269,.325,.415,anodized)
     for(let s of S)B(x+s*(r+.098),1.577,-reach,.092,3.072,.115,steel)
   }
   const wave=t=>[-inside*.454+inside*.908*t,ibm?3.993+.594*sin(t*PI*10):3.267+.348*sin(t*PI*6),-reach-1.146+.363*cos(PI*t*8)]
   const n=ibm?66:23
   for(let j=0;j<n;j++){
     const p=wave(j/n),q=wave((j+1)/n)
     if(ibm)k.rod(...p,...q,.035,m.light,5)
     else B(...p,.081,.881,.083,m.light)
     if(!ibm||j%6===0)B(p[0],(h+p[1])*.5,p[2],.021,h-p[1],.021,anodized)
   }
 }
 for(let i=0;i<b.shape.length;i++)queue(function oneMadisonStreet(){
   edge(k,b.shape,i,0,w=>{
     const [x,z]=b.shape[i],[X,Z]=b.shape[(i+1)%b.shape.length]
     const [u,v]=local(Y(x,X),Y(z,Z)),west=u<19,center=v>-2341&&w>60
     const ibm=u>19&&u<40&&v>-2336&&w>27
     const n=west?7:w<6?1:round(w/(center?5.867:4.958)),pitch=w/n
     const y=base+8.51,top=base+42.66
     if(w<7){
        B(0,base+3.66,0,w,9.864,.331,pale)
        return
     }
     B(0,y-.181,0,w-.104,.39,.465,center?anodized:pale)
     B(0,top-.412,0,w-.104,.849,.551,pale)
     const entry=west?-2*pitch:ibm?-1.5*pitch:0
     const at=t=>k.height(x+(X-x)*t,z+(Z-z)*t),ground=at(.5+entry/w)
     if(west||center||ibm){
       G(entry,ground,0,0,()=>entrance(pitch*(center?2:3),y-ground,ibm,west))
     }
     for(let j=0;j<n;j++){
        const g=(j+.5)/n,X0=(g-.5)*w
        const y0=at(g),h=y-y0
        const enter=(west||ibm)&&j<3||center&&(j===5||j===6)
        if(!center&&(!west||!enter)){
          // Narrow and wide vertical slots run the full height of
          // the existing limestone podium, interrupted only at the parapet.
          const reveal=ibm&&j===1?.364:.516
          for(let s of S){
            const inset=j===0&&s<0||j===n-1&&s>0?.034:0
            B(X0+s*(pitch*(.5-reveal*.25)-inset*.5),(top+y)*.5,.053,pitch*reveal*.5-inset,top-y,.362,pale)
            if(near)B(X0+s*pitch*(.5-reveal*.5),(top+y)*.5,.143,.061,top-y,.196,anodized)
          }
        }
        if(enter)continue
        B(X0,y0-.571,.013,pitch,1.147,.31,sill)
        B(X0,y0+h*.5,-.28,pitch,h+.071,.45,anodized)
        P(X0,y0+h*.5,-.042,pitch-.064,h,m.lobby)
        B(X0-pitch*.5,y0+h*.5,.046,center?.187:.564,h+.111,.463,center?anodized:pale)
        if(!center){
          if(near)B(X0-pitch*.5,y0+.378,.07,.606,.811,.501,sill)
        }
        if(near||center){
          B(X0,y0+3.428,.035,pitch,.147,.16,anodized)
          B(X0,y0+h*.5,.029,.078,h,.15,anodized)
          if(center)for(let s of S)P(X0+s*pitch*.25,y0+h*.5,.053,.071,h,alum)
        }
     }
     if(west||center){
       const h=ground+4.426,d=center?2.787:1.73,width=center?29.211:12.107
       B(entry,h,d*.5-.852,width,.336,d+1.785,anodized)
       text('ONE MADISON',entry,h+.017,d+.069,5.634,.396,ivory)
       if(near){
          B(entry,h+.123,d+.048,width,.055,.029,steel)
          for(let i=-3;i<=3;i++)B(entry+i*width*.126,h-.191,d*.641,width*.107,.057,.128,m.light)
          for(let s of S)k.rod(entry+s*width*.448,h-.018,d*.916,entry+s*width*.448,h+1.957,west?-1.58:.052,.041,steel,6)
       }
     }
   })
 })
 queue(function oneMadisonSetback(){
   site(k,97.66,-2365.41,base,0,()=>{
    for(let i=0;i<4;i++)G(0,0,0,i*half,()=>{
       const w=i%2?42.067:86.544,z=(i%2?86.544:42.067)*.5,n=i%2?7:14
       for(let j=0;j<=n;j++)B(w*(j/n-.5),89.468,z+.079,.119,67.667,.26,steel)
       for(let j=1;j<16;j++)P(0,55.64+j*(67.67/16),z+.088,w,.138,0x92a8b0)
       for(let y of [55.671,122.901,132.32])B(0,y,z-.053,w+.25,.511,.494,alum)
       for(let j=0;j<12;j++)P(0,123.563+j*.732,z+.018,w-.385,.242,slate)
    })
   })
   site(k,94.19,-2365.16,base,0,()=>{
     for(let i=0;i<4;i++)G(0,0,0,i*half,()=>{
       const w=i%2?44.15:91.872,z=(i%2?91.872:44.15)*.5,n=i%2?5:10
       B(0,55.407,z,w,.413,.486,anodized)
       for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5),a=w/n
         B(x,49.057,z+.211,.556,hypot(a,13.176),.584,anodized,0,0,(j%2?1:-1)*atan2(a,13.176))
       }
     })
   })
   // West garden and glazed pavilion clear the slot held by the clock tower.
   site(k,31.64,-2354.28,base+42.66,0,()=>{
     B(3.17,2.613,-2.457,16.267,5.168,15.462,slate)
     B(3.17,5.331,-2.457,17.961,.343,17.339,anodized)
     G(3.17,0,-2.457,0,()=>{
       for(let i=0;i<4;i++)G(0,0,0,i*half,()=>{
         const w=i%2?15.462:16.267,z=(i%2?16.267:15.462)*.5
         for(let j=-3;j<=3;j++){
           const x=j*w/7
           P(x,2.647,z+.033,w/7-.057,4.983,m.lobby)
           B(x-w/14,2.631,z+.079,.078,5.141,.14,anodized)
         }
       })
     })
     for(let s of S)B(s*14.684,.737,0,.255,1.477,35.604,steel)
     B(0,.737,17.88,29.646,1.477,.257,steel)
   })
   const r=k.rng(49316)
   const bed=(x,z,n,dx,dz)=>{
      site(k,x,z,base+42.66,0,()=>{
        B((n-1)*dx*.5,.427,(n-1)*dz*.5,abs(dx)*(n-1)+1.711,.891,abs(dz)*(n-1)+1.711,sill)
        for(let i=0;i<n;i++){
          let u=dx*i,v=dz*i,h=2.371+1.39*r(),w=h*.817
          B(u,1.722,v,.156,2.12,.157,wood)
          for(let t=0;t<3;t++)P(u,h,v,w*1.153,h*.965,leaves,t*1.0472,r()*.39-.13)
        }
      })
   }
   bed(19.454,-2368.07,11,0,2.833)
   bed(22.347,-2338.239,7,3.121,0)
   bed(48.77,-2341.53,18,3.859,0)
   bed(46.029,-2391.291,25,3.784,0)
 })
}
function east(k,b,lod){
 const id=+b.id,near=lod===0,B=k.box,P=k.plane
 if(id===met||id===one)return madisonOffice(k,b,lod)
 if(id===life){
    goldRoof(k,b,lod)
    if(window.MadisonLife)return window.MadisonLife.envelope(k,b,lod)
 }
 if(lod===2)return
 if(id===court)return courthouse(k,b,near)
 const st=id===life,F=id===park
 const Y0=id===life?18:F?5.4:id===rose?25.41:0
 if(!Y0)return
 const {label,arch,diag}=near?details(k):{}
 const strips=id===rose?[[25.412,139.134,67.62,-2771.411,27.973,27.32],[139.134,181.71,67.62,-2771.411,25.591,24.711],[181.71,193.85,67.62,-2771.411,21.73,21.384]]:
    id===life?[[18,48.1,80.48,-2599.46,123.04,56.61],[54.76,71.2,80.48,-2599.46,49.92,46.33],[71.2,124.26,80.48,-2599.46,44.09,41.717],[124.26,143.11,80.48,-2599.46,40.33,37.67]]:[]
 for(const [l,H,x,z,W,D] of strips)site(k,x,z,b.base,0,()=>{
   for(let i=0;i<4;i++)k.group(0,0,0,i*half,()=>{
      const w=(i%2?D:W)-(st?12:0),d=(i%2?W:D)/2,n=round(w/(st?3.496:2.728)),v=w/n
      for(let j=0;j<=n;j++){
         const X=v*(j-n*.5)
         if(st){
            B(X,Y(l,H),d+.184,.417,H-l,.53,ivory)
            if(l>117)B(X,H+.718,d+.216,.742,3.622,.913,warm)
         }else{
            B(X,Y(l,H),d+.144,.182,H-l,.323,bronze)
            P(X,Y(l,H),d+.314,.061,H-l,gold)
         }
      }
      B(0,H-.31,d+.173,w,.627,.612,st?stone:bronze)
      if(!st)for(let y=l+3.339;y<H;y+=3.339)P(0,y,d+.133,w,.219,bronze)
   })
 })
 const alt=[0xb5792b,0x395e70,0xb65529,0xc8b56e,0x55755b]
 for(let i=0;i<b.shape.length;i++)edge(k,b.shape,i,b.base,w=>{
    if(w<7.8)return
    const H=Y0,N=clamp(round(w/(F?4.661:5.753)),2,30),L=w/N
    for(let j=0;j<N;j++){
       const x=L*(j+.5-N/2)
       if(near&&st)arch(x,.437,.177,L*.711,id===life?7.921:10.727,warm)
       if(st)B(x-L*.476,H*.5,.209,.441,H+.35,.737,ivory)
       else B(x-L*.473,H*.5,.103,.286,H,.462,F?0xb68355:bronze)
       if(near&&F){
          for(let u=-2;u<=2;u++)B(x+u*.59,H-.619,.317,.512,.879,.318,alt[(j+u+6)%5],0,0,u%2*.217)
       }
    }
    B(0,H-.477,.318,w-.048,.532,.777,F?0xb38048:ivory)
    if(!near||w<14)return
    const title=id===life?'NEW YORK LIFE':F?'TWO PARK AVENUE':'ROSE HILL'
    const W=min(w*.571,st?14.313:10.194),head=st?6.488:4.613
    B(0,head*.5,.354,W,head,.722,st?bronze:smoke)
    for(let j=-1;j<=1;j++){
       const x=j*W*.294
       B(x,head*.465,.731,W*.263,head*.836,.073,glass)
       B(x,head*.461,.802,.119,head*.854,.124,bronze)
       for(let q of S)B(x+.213*q,1.447,.876,.061,.686,.141,gold)
       B(x,2.786,.812,W*.269,.136,.182,brass)
    }
    label(title,0,head-.121,.819,W+.621,.866,st?warm:ink,st?bronze:ivory)
    if(!st)for(let q of S)diag(q*W*.426,4.931,q*W*.133,4.031,.687,.072,brass)
 })
}

function terminal(k,b,lod){
 const B=k.box,P=k.plane
 if(lod===2)return
 for(let i of [0,1,2,4])edge(k,b.shape,i,b.base,w=>{
   const long=i%2===0&&i!==4,count=long?36:9,L=w/count,t=0xb99875
   for(let j=0;j<count;j++){
      const x=L*(j+.5-count*.5)
      B(x-L*.48,25.45,.271,.698,51.348,.779,t)
      if(j%3===0)B(x-L*.468,14.718,.57,1.032,30.876,.622,0x8e795c)
      if(lod!==0)continue
      for(let q=0;q<4;q++){
         const y=8.131+q*4.238
         P(x,y,.139,L*.804,3.382,smoke)
         for(let l=-2;l<=2;l++)P(x+l*L*.157,y,.179,.082,3.459,iron)
         P(x,y+.492,.197,L*.836,.076,steel)
      }
      B(x,3.017,.241,L-.733,6.046,.429,0x504d4a)
      if(!long||j%4===2){
         for(let s of S)P(x+s*L*.216,2.986,.469,L*.399,4.343,0x44606e)
         B(x,3.47,.561,L-.827,.086,.132,brass)
      }else for(let l=0;l<8;l++)P(x,1.487+l*.431,.481,L-.917,.038,steel)
   }
   for(let y of [6.068,27.519,30.213,48.161,52.557])B(0,y,.371,w,.361,.719,stone)
   if(!long&&lod===0){
       const {text,label}=details(k)
      B(0,5.341,1.332,18.941,.376,3.34,ink)
      label(i===4?'111':'GOOGLE',0,5.314,3.05,5.54,.917,ink,ivory)
      if(i===4)text('EIGHTH AVENUE',0,6.907,.922,12.376,.963,bronze)
   }
 })
}
function hall(k,b,lod){
 const B=k.box,P=k.plane,near=lod===0
 const main=+b.id===javits
 if(main){
    // Acres of sedum broken down into fire breaks and a grid of service
    // lanes. Beds stop before the higher exhibition and lobby roofs.
    for(let [u,v,n,m] of [[-2078,-3494,10,5],[-2023,-3521,7,1],[-2048,-3356,5,1],
         [-2078,-3270,8,2],[-2047,-3297,5,1],[-1913,-3243,1,1]]){
       const dx=u===-1913?27.2:u===-2078&&m===2?19.86:u===-2078?19.22:19.389,dz=m===5?21.108:24.593
       site(k,u,v,b.base+21.804,0,()=>{
          if(lod===2){
             P(dx*n*.5,0,dz*m*.5,dx*n,dz*m,0x647340,0,-half)
             return
          }
          const colors=[0x6f7347,0x6c7444,0x606c3e,0x737c51,0x798651]
          for(let j=0;j<n;j++)for(let i=0;i<m;i++){
             let x=dx*(j+.5),z=dz*(i+.5)
             P(x,.025,z,dx-.632,dz-.657,colors[(3*j+i)%5],0,-half)
             if((i+j)%3===0){
                B(x,1.028,z,3.121,1.957,5.562,zinc)
                for(let t of S)B(x,2.073,z+1.217*t,2.133,.162,1.827,smoke)
             }
             if(!near)continue
             for(let t of S)P(x+dx*.246*t,.048,z,.193,dz-.649,0x898855,0,-half)
          }
       })
    }
 }
 if(lod===2)return
 // The faceted 11th Avenue elevation fronts the central Crystal Palace.
 if(main){
    const {label,diag}=details(k)
    site(k,-1856.49,-3315.523,b.base,half,()=>{
       B(0,20.535,.314,78.866,41.172,.873,0x344653)
       for(let j=0;j<16;j++){
          const x=(j-7.5)*4.92
          for(let l=0;l<10;l++){
             const y=2.184+4.071*l
             P(x,y,.782,4.848,4.012,[0x435766,0x344a54,0x5b7280,0x4c6368][(j*l+j+l)%4])
             if(near){
                B(x+2.427,y,.858,.076,4.141,.108,0x213743)
                P(x,y,.891,.059,4,iron)
                if(l>=2&&(j+l)%2)diag(x-2.379,y-1.97,x+2.404,y+1.979,.931,.068,steel)
             }
          }
       }
       for(let j=-8;j<=8;j+=2)B(j*4.924,20.442,.902,.334,40.837,.42,iron)
       for(let j=0;j<11;j++)B(0,j*4.071,.908,79.12,.197,.364,0x1e2c34)
       B(0,6.087,3.103,70.414,.579,5.773,ink)
       label('JAVITS CENTER',0,9.952,1.012,26.622,2.728,ink,ivory)
       if(near)for(let i=-5;i<=5;i++){
          let x=i*5.436
          B(x,3.049,5.283,.38,6.11,.389,slate)
          B(x,2.132,1.141,4.649,4.724,.403,iron)
          for(let u of S)P(x+u*1.083,2.127,1.384,2.006,3.975,glass)
          B(x,2.608,1.423,4.293,.141,.166,steel)
       }
    })
    site(k,-1899.83,-3315.49,b.base,0,()=>{
       for(let i=0;i<4;i++)k.group(0,0,0,i*half,()=>{
          P(0,48.587,15.953,31.483,15.092,glass)
          for(let j=-6;j<=6;j++)B(j*2.578,48.52,16.049,.123,15.329,.136,ink)
          for(let y of [41.452,45.11,48.983,52.308,56.11])B(0,y,16.032,31.932,.118,.194,ink)
       })
    })
 }
 const top=b.base+b.h,deck=b.roof
 if(!deck)return
 for(let i=0;i<deck.length;i++)edge(k,deck,i,top,w=>{
    if(w<9)return
    B(0,.193,0,w,.51,.381,steel)
 })
}
function seminary(k,b,lod){
 if(lod===2)return
 closeGarden(k,b,lod)
 const B=k.box,{arch}=details(k)
 site(k,-1403.54,-2135.66,b.base,0,()=>{
    for(let j=0;j<4;j++)k.group(0,0,0,j*half,()=>{
       const D=j%2?3.453:3.781,W=j%2?7.561:6.922
       B(0,29.132,D,W,17.811,.395,brick)
       for(let q=-1;q<=1;q++)arch(q*1.748,26.431,D+.279,1.411,7.18,stone)
       for(let q of S)B(q*(W*.5-.273),30.801,D+.253,.577,18.242,.522,terra)
       for(let i=-3;i<=3;i++)B(i*W*.126,38.556,D,.498,1.312,.573,terra)
       B(0,37.934,D+.091,W+.241,.492,.661,stone)
    })
 })
}
const grassCount=11023
function seminaryLawn(k,phase,texture,raster){
 const T=k.T,r=k.rng(1891)
 const map=texture(256,256,g=>{
   g.fillStyle='#687241';g.fillRect(0,0,256,256)
   for(let first=0;first<grassCount;first+=1250)phase(function grass(){
     for(let j=first;j<min(grassCount,first+1250);j++){
       g.fillStyle=['#1d391c55','#ccc0576a','#76974469','#d8bc4f22'][j%4]
       g.fillRect(r()*256,r()*256,.9+r()*1.7,1+r()*2.11)
     }
     raster(g)
   })
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return new T.MeshStandardMaterial({map,roughness:.941})
}
// Garden surfaces follow the elevation grid, including the rather
// pronounced slope at the east end of the 20th Street frontage.
function closeGarden(k,b,lod){
 const T=k.T,B=k.box,R=k.rod,P=k.plane
 const mat=details(k),r=k.rng(1891),near=!lod
 const turf=art(k,'chelseaLawn',seminaryLawn)
 // The original close tree layout followed four samples for each blade.
 // Start at the same place when the lawn is already cached.
 for(let i=0;i<4*grassCount;i++)r()
 const patch=(x,z,W,D,h,t)=>{
    let M=max(2,Math.ceil(W/1.7)),N=max(2,Math.ceil(D/1.7)),g=new T.PlaneGeometry(W,D,M,N)
    const a=g.attributes.position,uv=g.attributes.uv
    for(let i=0;i<a.count;i++){
       let u=a.getX(i),v=-a.getY(i),[X,Z]=world(x+u,z+v)
       a.setXYZ(i,X,k.height(X,Z)+h,Z)
       uv.setXY(i,u*.427,v*.427)
    }
    g.computeVertexNormals()
    k.add(g,t,new T.Matrix4());g.dispose()
 }
 for(let s of S){
   patch(-1413.6+11.565*s,-2102.32,19.665,20.581,.061,turf)
   patch(-1413.6+15.384*s,-2121.45,12.81,12.491,.061,turf)
   for(let q of [-2094,-2108,-2119])for(let l of [0,1]){
      let u=-1413.6+s*((l?18.767:6.296)+(q===-2119&&!l?5.92:0)),v=q+r()*2.365
      const base=k.height(...world(u,v))
      site(k,u,v,base,0,()=>{
         const h=4.663+r()*3.84
         R(0,0,0,.12,h,0,.184,0x584639,7)
         for(let j=0;j<6;j++){
            const x=cos(j*2.397)*1.551,z=sin(j*2.397)*1.621,t=h*.796+j*.543
            R(.078,h*.578,0,x,t,z,.069,0x564434,5)
            // Lower detail keeps the first three clusters. Consume the
            // rest in seed order so the next trunk never moves.
            for(let i=0;i<14;i++){
               const X=x+(r()-.5)*2.577,Z=z+(r()-.5)*2.577,y=t+(r()-.5)*2.344
               const w=near?1.838:3.062
               for(let j=0;j<2;j++){
                  const yaw=2*r()+j*half,tilt=r()-.5
                  if(near||i<3)P(X,y,Z,w,w*.881,mat.leaves,yaw,tilt)
               }
            }
         }
      })
   }
   if(!near)continue
   for(let v of [-2094.74,-2100.41,-2107.56]){
      const u=-1413.6+2.247*s
      site(k,u,v,k.height(...world(u,v)),half*-s,()=>{
         for(let j=-2;j<=2;j++){
            B(0,.512,j*.092,2.326,.063,.073,0x6c4a33)
            B(0,.834+j*.114,-.281,2.326,.088,.051,0x835436)
         }
         for(let s of S){
            B(.824*s,.43,-.23,.052,1.342,.079,iron)
            B(.824*s,.254,.194,.053,.684,.091,iron)
            B(.824*s,.713,.006,.051,.068,.55,iron)
         }
      })
   }
 }
 site(k,-1413.54,-2114.77,b.base,0,()=>{
    const {arch}=mat
    B(0,10.53,.149,11.319,21.361,.511,brick)
    for(let s of S)B(s*5.35,9.917,.529,.782,20.556,.85,terra)
    B(0,1.451,.457,4.647,3.956,.338,wood)
    for(let s of S)B(.043*s,1.921,.726,.138,3.637,.157,bronze)
    for(let j=-1;j<=1;j++)arch(j*2.997,7.891,.66,2.372,9.619,warm)
    for(let h of [4.853,6.716,18.247,20.97])B(0,h,.492,11.423,.259,.844,warm)
    for(let j=-4;j<=4;j++)B(j*1.257,21.638,.427,.711,1.25,.778,terra)
 })
}
// Keep the original shop opening and let the city shader supply distant
// window variation. The following detail layer uses the same bay count.
// Buchman & Kahn, 1928–29. LPC describes five groups on Fifth and nine
// on 29th, with abstract blue, red and beige terra cotta. Group the
// underlying sash on its actual shader grid. Relief motifs are original.
function fifthLoft(k,f,near){
 const {w,h,ground:g,floors}=f,n=window.CityBays(f.type,w,f.seed,2)
 const N=w>40?9:5,pitch=w/n,step=(h-g)/(floors-1)
 const E=w/2,B=k.box,P=k.plane,clay=0x92583a,blue=0x28475c,sand=0xc6a579
 if(!(step>1)||n<N)return
 k.front(f,()=>{
   const cut=i=>(round(i*n/N)-n*.5)*pitch
   B(0,g+.087,.214,w-.036,.331,.519,sand)
   B(0,h-.037,.121,w-.055,.184,.313,clay)
   for(let i=0;i<=N;i++){
     const x=clamp(cut(i),-E+.328,E-.328),length=h-g-.13
     B(x,g+length/2+.112,.157,.635,length,.483,clay)
     if(!near)continue
     for(let s of S)B(x+s*.248,g+length/2+.107,.421,.089,length,.077,sand)
     B(x,h-1.113,.417,.376,2.167,.103,sand)
     P(x,h-.921,.475,.233,1.67,blue)
     P(x,h-.997,.481,.109,1.092,terra)
   }
   for(let j=1;j<floors-1;j++){
     const y=g+j*step,band=step*.227
     for(let i=0;i<N;i++){
       const a=cut(i),b=cut(i+1),W=b-a-.665,x=(a+b)*.5
       P(x,y,.112,W,band,clay)
       P(x,y+.026,.129,W-.112,band*.71,blue)
       if(!near)continue
       B(x,y+step*.162,.119,W+.033,.12,.381,sand)
       for(let s of S){
         P(x+s*W*.283,y+.023,.149,W*.35,.136,sand)
         P(x+s*W*.282,y+.031,.158,.23,.382,terra)
         P(x+s*.144,y+.024,.169,.114,band*.674,sand,0,0,-s*.65)
       }
       P(x,y+.028,.176,.226,.226,terra,0,0,.7854)
     }
   }
 })
}
function custom(k,f,near){
 const id=+f.id
 if(id===wharf&&!f.room)return true
 if(id===telegraph&&!f.room&&!f.upperOnly){telegraphFace(k,f,near);return true}
 if(id===novelty&&!f.room&&f.w>10.95&&f.w<11.26){toyFront(k,f,near);return true}
 if(id===1015564&&!f.room&&!f.upperOnly){stoopsFront(k,f,near);return true}
 if(no1.has(id)&&!f.room){
   const {h,w,ground:g}=f
   if(w<3.12)return true
   const B=k.box
   k.front(f,()=>{
     const lobby=id===hudson&&w>27&&w<31
     const narrow=w>45&&w<49||id===faena&&w>50
     const n=round(w/(narrow?1.75:5.38)),width=w/n
     const stone=0xddd6c8,pale=0xe2dccf,brass=0x897261
     for(let j=0;j<=n;j++){
       const u=width*(j-n*.5),v=width*(j+.5-n*.5)
       // Pale travertine returns around the tall entrance.
       const d=narrow?.21:j===0||j===n?.477:.891
       B(u,h*.5,.106,d,h+.011,.318,j%3?stone:pale)
       if(!near||j===n)continue
       B(v,1.919,.093,width-d+.12,.046,.115,0x685341)
       if(!narrow){
         for(let sign of S){
           B(v+sign*width*.302,g*.5,.129,.056,g,.146,brass)
           B(v+sign*width*.223,(g+h)*.5,.061,.047,h-g,.134,brass)
         }
       }
     }
     for(let j=0;j<=4;j++){
       const y=g+(h-g)*j/4
       B(0,y-(j===4?.15:.044),.112,w-.05,j===4?.43:narrow?.24:.568,.324,stone)
       if(near)B(0,y-(j===4?.382:narrow?.198:.371),.171,w-.08,.065,.135,0x4f4135)
     }
     B(0,.137,.091,w-.038,.195,.214,0x8a8278)
     if(lobby){
       const v=n%2?0:width*.5,d=width-.88
       B(v,3.993,.97,d+.47,.152,2.28,0x584932)
       B(v,3.89,.971,d+.40,.064,2.121,0xc7bbaa)
       if(near){
         for(let j=-12;j<=12;j++)B(v+j*d/24,3.838,.971,.046,.097,2.117,0x8b755d)
         for(let j of S){
           B(v+j*(d/2-.04),2.017,.246,.073,3.912,.225,brass)
           B(v+j*.177,1.317,.318,.031,1.032,.044,gold)
           B(v+j*.76,1.721,.24,.059,3.33,.106,0x53483b)
           B(v+j*.76,3.41,.24,1.512,.088,.106,0x53483b)
           B(v+j*.76,.177,.24,1.512,.20,.106,0x53483b)
           B(v+j*.057,1.721,.24,.077,3.33,.106,0x53483b)
         }
       }
     }
   })
   return true
 }
 if(id===kahn&&!f.upperOnly){
   CityShops(k,f)
   fifthLoft(k,f,near)
   return true
 }
 if(id===hotel)return true
 if(id===pens&&f.room||id===lunch&&f.room){
    k.front(f,()=>{
       const p=f.room,{text,label}=details(k),type=id===pens
       const h=p.head+p.y-f.base
       for(let s of S){
          const w=(f.w-p.w)/2-s*p.offset
          if(w>.153)k.box(p.offset+s*(p.w+w)/2,h/2,.112,w,h+.637,.284,type?0x365451:ivory)
       }
       if(!type)lunchVestibule(k,f,p,h,near)
       label(type?'GRAMERCY TYPEWRITER CO.':'S&P LUNCH',p.offset,h+.302,.244,p.w,.593,type?pine:ivory,type?warm:red)
       k.box(p.offset,h-.115,.777,p.w,.112,1.267,type?pine:0x426b54,0,.237)
       if(!type)for(let j=-5;j<=5;j++)k.box(p.offset+j*p.w/11,h-.037,.777,p.w/24,.068,1.267,ivory,0,.237)
    })
    if(near)window.CityUpper?.(k,f)
    return true
 }
 if(halls.has(id)||id===port||id===court||id===life||id===met||id===one||id===park||id===rose)return true
 return false
}
function dress(k,f,near){
 const {w,h,floors,seed,type,year,style,ground,upperOnly,skipCrown,room}=f,B=k.box,P=k.plane
 if(w<2.56||h<2.84||w>156)return
 const old=year&&year<1955||type<=4,loft=type===4||type===6,coastal=f.x<-1600
 const deco=old&&(year>=1926||/Deco|Moderne/.test(style))
 const revival=/Classic|Beaux|Italian|Georgian/.test(style)
 const report=window.CityStyle?.verified?.(f.id,w,2,f.ry)
 const n=clamp(report?.n||window.CityBays(type,w,seed,2),1,54),L=w/n
 const t=old?(revival?ivory:[stone,warm,terra,steel,0xb5927b][seed%5]):steel
 k.front(f,()=>{
    if(!skipCrown){
       // Project beyond the inherited 400 mm crown and stagger the
       // undersides relative to the office and residential cornices.
       B(0,h-.184,.201,w-.032,.329,.423,t)
       if(old&&near){
          // Leave a shadow joint at inherited window heads and cornice rims.
          const pitch=(h-ground)/max(1,report?.levels||floors-1),office=type===4&&!report
          const head=pitch*([.14,.153,.136,.125,report?.125:.17,.178,.16,.075,.16,.22][type]||.17)
          const rim=office?head*.8:clamp(head-.036,.275,.557)
          const offset=d=>min(abs(d-head),abs(d-rim),abs(d-head-(office?.015:0)))<.005?.012:0
          B(0,h-.418+offset(.4715),.177,w-.032,.107,.409,coastal?ink:bronze)
          if(!upperOnly&&w<38&&h>9){
             B(0,h-.558+offset(.6075),.174,w,.099,.475,t)
             for(let i=0;i<=n;i++)B((w-.233)*(i/n-.5),h-.582,.263,.179,.311,.396,t)
          }
       }
    }
    if(upperOnly||!near||h-ground<3.41)return
    const rise=h-ground
    if(deco||loft&&old){
       const count=min(n,28)
       for(let j=0;j<=count;j++){
          const x=(w-.453)*(j/count-.5)
          P(x,ground+rise/2,.206,.187,rise-.524,t)
          if(j%3===0){
             // Keep the return clear of the paired CityOffices jambs.
             let width=.261,capital=.436
             if(type===4&&!report){
                width=.243
                const jamb=L*.43-.024
                const u=abs(x+w/2-round((x+w/2)/L)*L)
                for(const d of [.009,jamb*.325,jamb*.37,jamb*.5]){
                   if(min(abs(abs(u-.1215)-d),abs(u+.1215-d))<.005)width=.261
                   if(min(abs(abs(u-.218)-d),abs(u+.218-d))<.005)capital=.411
                }
             }
             B(x,ground+rise/2,.206,width,rise-.327,.347,t)
             if(deco&&!skipCrown)B(x,h-.939,.296,capital,1.556,.383,ivory)
          }
       }
       if(floors>6)B(0,h-rise/max(2,floors-1)-.355,.247,w,.21,.612,t)
    }
    if(w>5.527&&w<15.261&&h>8&&old&&floors<=7){
       for(let q of S){
          B(q*(w/2-.132),h*.477,.181,.084,h*.942,.13,seed%2?iron:bronze)
          for(let j=2;j<h-1;j+=3.394)P(q*(w/2-.132),j,.256,.156,.092,zinc)
       }
       if(/Tudor|Gothic/.test(style))for(let i=0;i<n;i++){
          const x=L*(i+.5-n/2)
          B(x,h+.173,.127,.467,.478,.283,t)
       }
    }
 })
}
// Keep a continuous optical surface in the existing wall draw. The
// travertine structure floats one brick-depth in front, broken into
// sill bands and leaning columns following the displacement per floor.
function sweptTower(k,lot,tower,lod){
 const T=k.T,{n,podium,pitch,height,top,sections,screen,cols}=tower
 const x=+lot.id===hudson,near=!lod,far=lod===2,y0=lot.base
 const layer=!far&&k.parent.children.find(v=>v.name==='Uptown elevations')?.geometry
 const attr={position:[],normal:[],uv:[],style:[],profile:[]},idx=[]
 const stone=[],tint=[],faces=[],col=new T.Color()
 const travertine=[0xe3dfd1,0xe6e0d3,0xd9d1c3,0xe0d9cc,0xdfd9cd]
 const seed=x?10334:11502
 function quad(a,b,c,d,m){
   const i=stone.length/3
   stone.push(...a,...b,...c,...d)
   col.set(m)
   for(let j=0;j<4;j++)tint.push(col.r,col.g,col.b)
   faces.push(i,i+1,i+3,i+3,i+1,i+2)
 }
 const point=([a,b],y)=>[a,y0+y,b]
 const cap=(ring,y,m)=>{
   const start=stone.length/3
   col.set(m)
   for(const p of ring){stone.push(...point(p,y));tint.push(col.r,col.g,col.b)}
   for(let i=1;i<ring.length-1;i++)faces.push(start,start+i,start+i+1)
 }
 for(let side=0;side<6;side++){
   const bays=cols[side],next=(side+1)%6
   for(let j=0;j<n;j++){
     const L=sections[j][side],R=sections[j][next],l=sections[j+1][side],r=sections[j+1][next]
     const dx=(R[0]-L[0]+r[0]-l[0])*.5,dz=(R[1]-L[1]+r[1]-l[1])*.5,w=hypot(dx,dz)
     const nx=-dz/w,nz=dx/w,y=podium+j*pitch
     const slope=((L[0]-l[0]+R[0]-r[0])*nx+(L[1]-l[1]+R[1]-r[1])*nz)*.5/pitch
     const inv=1/hypot(1,slope)
     const mix=(a,b,t)=>a+(b-a)*t
     function P(u,v,d){
       return [mix(mix(L[0],R[0],u),mix(l[0],r[0],u),v)+d*nx,y0+y+v*pitch,
               mix(mix(L[1],R[1],u),mix(l[1],r[1],u),v)+d*nz]
     }
     function band(u,U,v,V,d,m){
       quad(P(u,v,d),P(U,v,d),P(U,V,d),P(u,V,d),m)
     }
     if(layer){
       const a=attr.position.length/3,width=1.55*bays*(1+(seed%7-3)*.022)*3
       for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
          attr.position.push(...P(u,v,0));attr.normal.push(inv*nx,inv*slope,inv*nz)
          attr.uv.push(width*u,pitch*(j+v))
          attr.profile.push(7,width,n*pitch,n+1)
          attr.style.push(seed,28,2,0)
       }
       idx.push(a,a+1,a+3,a+3,a+1,a+2)
     }else band(0,1,0,1,0,0x3f5261)
     const sill=j===n-1?.103:.125,lintel=j===n-1?.851:.886
     const t=(j+side*3)%5,front=.202
     band(-.003,1.003,0,sill,front,travertine[t])
     band(-.003,1.003,lintel,1,front,travertine[(t+2)%5])
     // Tie the sloped jambs to the glass and close the darker
     // head reveal. At great height the projected reveal is subpixel.
     if(near||j<3){
       quad(P(0,sill,front),P(1,sill,front),P(1,sill,-.02),P(0,sill,-.02),0x8f8275)
       quad(P(0,lintel,-.025),P(1,lintel,-.025),P(1,lintel,front),P(0,lintel,front),0x685c50)
     }
     for(let h=0;h<=bays;h++){
       const u=h/bays,W=.101/bays,a=h===0?-.003:u-W,b=h===bays?1.003:u+W
       band(a,b,sill,lintel,front,travertine[(h+side+j)%5])
       if(near&&j<9){
          quad(P(a,sill,-.015),P(a,sill,front),P(a,lintel,front),P(a,lintel,-.015),0x6e6052)
          quad(P(b,sill,front),P(b,sill,-.015),P(b,lintel,-.015),P(b,lintel,front),0x978879)
       }
       if(h<bays&&near&&j<6)band(b,b+.059/w,sill,lintel,.126,0x513f32)
     }
   }
 }
 cap(sections[n],top,0x807c75)
 cap(screen,height,0x817e77)
 for(let i=0;i<screen.length;i++){
    const a=screen[i],b=screen[(i+1)%screen.length]
    const N=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/2.07))
    const pos=u=>[a[0]+(b[0]-a[0])*u/N,a[1]+(b[1]-a[1])*u/N]
    for(let q=0;q<N;q++){
       const p=pos(q),P=pos(q+1)
       quad(point(p,top-.01),point(P,top-.01),point(P,height),point(p,height),travertine[(q*3+i)%5])
    }
    const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz)
    const yaw=atan2(-dz,dx)
    k.box(Y(a[0],b[0]),height+y0+.052,Y(a[1],b[1]),L+.066,.187,.32,0x887e73,yaw)
    if(near)for(let t=1;t<N;t++){
       const [x,z]=pos(t)
       k.box(x,Y(height,top)+y0,z,.05,height-top,.051,0x998f84,yaw)
    }
 }
 const flat=new T.BufferGeometry()
 flat.setAttribute('position',new T.Float32BufferAttribute(stone,3))
 flat.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 flat.setIndex(faces)
 k.add(flat,k.pigments);flat.dispose()
 if(layer){
   const base=layer.attributes.position.count
   for(const key in attr){
     const A=layer.attributes[key],src=A.array,dst=new Float32Array(src.length+attr[key].length)
     dst.set(src);dst.set(attr[key],src.length)
     layer.setAttribute(key,new T.BufferAttribute(dst,A.itemSize))
   }
   layer.setIndex([...layer.index.array,...idx.map(v=>v+base)])
   layer.computeBoundingSphere()
 }
}
function after(k,lots,near,lod){
 for(let b of lots){
    const id=+b.id
    if(id===wharf){pier57(k,b,lod);continue}
    if(id===telegraph){if(lod<2)fifthCurb(k,curb186,near);continue}
    if(id===novelty&&lod<2)fifthCurb(k,curb184,near)
    if(no1.has(id)){sweptTower(k,b,no1.get(id),lod);continue}
    if(id===vinoly&&lod!==2){
       const B=k.box,cobalt=0x323d4b
       site(k,...centre,b.base,0,()=>{
          for(let [s,d] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
             // Projecting indigo concrete returns are continuous except at
             // balconies. All four glazed elevations remain view dependent.
             let low=podium+.021
             const shaft=high=>{
               const rise=high-low,mid=Y(low,high)
               B(s*(halfW-.273),mid,d*halfD,.662,rise,.345,cobalt)
               B(s*halfW,mid,d*(halfD-.334),.333,rise,.649,cobalt)
               if(near)B(s*(halfW-.584),mid,d*(halfD+.179),.067,rise,.043,steel)
             }
             for(let [j,x,z] of terraces)if(x===s&&z===d){
               shaft(level277(j))
               low=level277(j+2)
             }
             shaft(level277(50))
             const rise=level277(50)-podium,mid=podium+rise*.5
             B(s*(halfW-5.77),mid,d*halfD,.357,rise,.273,cobalt)
             B(s*halfW,mid,d*(halfD-4.32),.351,rise,.359,cobalt)
          }
          for(let [j,s,d] of terraces){
             const y=level277(j),x=s*(halfW-2.844),z=d*(halfD-2.12)
             B(x,y+7.114,z,5.697,.327,4.25,0x978c7e)
             B(x,y+7.013,d*halfD,5.702,.397,.237,cobalt)
             B(s*halfW,y+7.021,z,.227,.413,4.238,cobalt)
             B(x,y+1.124,d*(halfD-.066),5.718,.079,.093,steel)
             B(s*(halfW-.066),y+1.126,z,.101,.086,4.283,steel)
             for(let i=0;i<=4;i++)B(x+i*s*1.382-s*2.76,y+.576,d*(halfD-.069),.062,1.127,.071,steel)
             for(let i=0;i<3;i++)B(s*(halfW-.063),y+.571,z+(i-1.5)*d*1.39,.067,1.125,.081,steel)
             B(x,y+.278,z,1.784,.517,.719,0x766353)
             B(x,y+.694,z-d*.46,2.035,.718,.377,0x697243)
          }
          for(let s of S){
             B(0,level277(50)-.072,s*halfD,halfW*2+.207,.315,.404,cobalt)
             B(s*halfW,level277(50)-.084,0,.373,.334,halfD*2,cobalt)
             B(-12.814,podium+.419,s*6.351,1.437,.86,5.117,0x495143)
             B(-12.821,podium+.967,s*6.351,1.322,.363,5.017,0x61713c)
          }
       })
       continue
    }
    if(id===1080359&&lod!==2){
       site(k,-1530.093,-1820.889,b.base+14.91,0,()=>{
          k.box(0,0,0,10.016,.139,31.445,iron)
          for(let j=-3;j<=3;j++){
             k.box(0,-.097,j*4.616,10.145,.263,.353,steel)
             if(near)k.box(-2.97,-.217,j*4.616,1.221,.091,.156,details(k).light)
          }
       })
    }
    if(id===hotel){
       const T=k.T
       site(k,-838.846,-2299.016,b.base,0,()=>{
          const geom=new T.CylinderGeometry(.716,4.449,5.678,4,1,false,PI/4)
          k.add(geom,slate,new T.Matrix4().makeScale(.926,1,1.105).setPosition(0,50.18,0))
          geom.dispose()
          k.box(0,47.312,0,6.017,.277,7.192,iron)
          k.rod(0,52.942,0,0,54.041,0,.13,bronze,6)
          if(lod<2)for(let s of S)for(let t of S)k.rod(2.907*s,47.4,3.469*t,.476*s,53.006,.559*t,.062,steel,5)
       })
       if(lod<2)hotelFront(k,b,near)
       continue
    }
    if(midtown.has(id)||id===court){east(k,b,lod);continue}
    if(halls.has(id)){hall(k,b,lod);continue}
    if(id===port){terminal(k,b,lod);continue}
    if(id===chapel){seminary(k,b,lod);continue}
    if(!b.roof||b.h<35||lod===2)continue
    for(let i=0;i<b.roof.length;i++){
       const [x,z]=b.roof[i],[X,Z]=b.roof[(i+1)%b.roof.length],w=hypot(x-X,z-Z)
       if(w<12.964)continue
       k.box(Y(x,X),b.base+b.h-.146,Y(z,Z),w-.036,.373,.403,b.type===7?steel:stone,atan2(z-Z,X-x))
    }
 }
}
// Only blocks with a signed middle distance frontage need the city shop
// pages. A hall, tower or port can require just the local paint instead.
const signedBlock=list=>list.some(o=>+o.id===kahn||+o.id===met||+o.id===one||+o.id===life&&window.MadisonLife)
function paintedBlock(list,near){
 return list.some(({id})=>{
   const bin=+id
   return bin===javits||bin===hotel||bin===chapel||bin===court||bin===met||bin===one||
          near&&(bin===port||bin===rose||bin===park||bin===life&&!window.MadisonLife||
            bin===1080359||bin===pens||bin===lunch)
 })
}
const opts={ids:window.CityRowIds?.chelseaWest,prefix:'chelseaWest',label:'Chelsea and Madison Square',
 get excludeBins(){
    const ids=window.Midriver?.exclude(window.ChelseaPiers?.ids)??window.ChelseaPiers?.ids
    return window.UnionEdges?.exclude(ids)??ids
 },
 // The Kahn block retains the signed shopfronts at middle distance.
 // Prime their shared sheets before the first front uses them.
 phaseFronts:list=>!list.some(o=>+o.id===wharf),
 phaseMid:list=>signedBlock(list)||paintedBlock(list,false)||telegraphBlock(list),prepareMid:signedBlock,
 phasePrepare(k,near,list){
   if(!near&&signedBlock(list))window.CityOfficeLobby?.prepare?.(k)
   if(!k.shared.telegraphSheet&&telegraphBlock(list))art(k,'telegraphSheet',telegraphSheet,true)
   if(!k.shared.chelseaWestArt&&paintedBlock(list,near))details(k,true)
   if(!k.shared.chelseaLawn&&list.some(o=>+o.id===chapel))art(k,'chelseaLawn',seminaryLawn,true)
   if(near&&!k.shared.chelseaMural&&list.some(o=>+o.id===hotel))art(k,'chelseaMural',restaurantMural,true)
 },
 nearRange(k,b){
 if(b.members[met])return k.eco?70:127
 if(b.members[life]&&window.MadisonLife)return k.eco?79:133
 if(b.members['1080359']){
   const p=k.cityRows.get('1080359')[10],cut=[]
   for(let j=0;j<p.length;j+=2)cut.push([p[j]*.01,p[j+1]*.01])
   b.members['1080359']=cut
 }
 return k.eco?45:74
},midRange:(k,b)=>b.members[met]||b.members[life]&&window.MadisonLife?(k.eco?427:635):k.eco?229:331,portal,enter,dress,custom,room,after,dedicatedRoof:new Set([...highLineIDs,wharf,one,telegraph]),access:pierAccess}
if(opts.ids?.length){
 upperPlans()
 if(window.CitySurvey)window.CitySurvey.register(opts)
 else (window.registerSurveys??=[]).push(opts)
}
})()
