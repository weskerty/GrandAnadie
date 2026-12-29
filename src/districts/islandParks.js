// Harbor, East River and park architecture in the city projection.
// Survey interpretation and known limitations in research/islandParks.md.
;(()=>{
const {sin,cos,atan2,PI,abs,hypot,min,max,sqrt,round,floor,ceil}=Math,H=PI/2,tau=2*PI,S=[-1,1]
const {rotate,bbox,inverse,closest,contains}=CityGeo
const L=window.Landmarks||={}
// 110th Street, midway between Fifth and Lenox. The origin is the
// centre of the opening at the inside edge of the public sidewalk.
const exonerated={
 x:-896.988053,z:-9293.702067,a:.062746573,
 limits:[-10.681,9.371],signs:[[-4.525,3.669,-.396],[3.952,3.21,.431]]
}
const yard=[[485,3624],[497,3582],[615,3495],[720,3442],[838,3410],[942,3425],[1042,3473],[1114,3561],[1139,3672],[1138,3789],[1092,3855],[1014,3864],[908,3883],[808,3841],[605,3798],[522,3744]],south=[[496,3731],[583,3790],[610,3842],[904,3922],[964,3976],[946,4043],[876,4085],[760,4412],[539,4482],[530,4620],[483,4638],[428,4573],[422,4510],[468,4079]]
const white=0xf0ecde,cream=0xd9ccb3,steel=0x696e71,black=0x232c30,shutter=0x243c34,brick=0x964f3a,ochre=0xcfad74,
 sand=0x9b694b,iron=0x36434a,soot=0x1b2426,glass=0x354e5c,slate=0x4b4e52,green=0x275c47,copper=0x638f80,brass=0xb28c45,
 blue=0x2256af,stone=0x9b9385,granite=0xbfb8aa,terra=0xbc6544,timber=0x765644,pea=0x73814c
const pt=(X,Z,yaw,x,z)=>[X+x*cos(yaw)+z*sin(yaw),Z-x*sin(yaw)+z*cos(yaw)]
const local=(X,Z,yaw,x,z)=>rotate(x-X,z-Z,-yaw)
const clamp=(a,l=0,r=1)=>min(r,max(l,a))
const rect=(w,d)=>[[-w,-d],[-w,d],[w,d],[w,-d]]
const J=26*PI/180,F=-16.4*PI/180,C=-.085,A=-.017
const rowNames=['CASTLE WILLIAMS','FORT JAY','LIGGETT HALL','NOLAN PARK','COLONELS ROW','SOISSONS LANDING','GOVERNORS ISLAND','ICAHN STADIUM','RANDALL’S ISLAND PARK','WARDS MEADOW FIELDS','FOUR FREEDOMS PARK','CORNELL TECH','SOUTHPOINT PARK','THE OCTAGON','HARLEM MEER','BOATHOUSE','TAVERN ON THE GREEN','NORTH MEADOW','CENTRAL PARK','THE HILLS','GOVERNORS','I S L A N D']
// The two surveyed footprints in the inlet are gantries, with a clear
// public passage through each one. Local positive Z points toward land.
const slips=[[765.435,3385.38,.3415,21.5,7.31,21],[786.005,3379.77,-.0602,25.2,7.655,20]]
const routes={
 jay:[J,827.4,3593.9],liggett:[F,745,3870],williams:[C,500.36,3608.13],icahn:[A,1174,-10062],freedoms:[-.069,1236.914,-4530]
}
// BIN followed by roof height in decimetres, as measured in the block pack.
const register=[
 ['hills','The Hills and Picnic Point',630,4290,520,820,10,[1086268,66,1086270,43,1086271,76,1086276,67,1086277,46,1086279,99,1086280,32,1086281,88,1086282,76,1086283,43,1086284,77,1086286,82,1086288,40,1086289,45,1086291,65,1086292,87,1086293,83,1086294,84,1086295,84,1086296,81,1086297,81,1086321,45,1086337,24]],
 ['spa','Andes Road and the historic hospital',574,3692.5,196,421,21,[1086331,180,1086339,145,1086340,146,1086393,85,1086422,29,1086423,201,1086424,104,1086425,104,1086426,108,1086427,39,1086429,126,1086430,181,1086433,23,1086434,31]],
 ['liggett','Liggett Hall',745,3870,335,252,25,[1086341,245]],
 ['soissons','Soissons Landing',903,3423.5,468,241,33,[1086355,23,1086357,81,1086387,87,1086388,111,1086390,23,1086410,110,1086411,104,1086412,107,1086413,70,1086414,23,1086415,68,1086416,133,1086417,84,1086418,166,1086419,91,1086432,110,1086435,102,1086436,75,1089249,329,1089250,162,1089251,162,1089621,34]],
 ['nolan','Nolan Park',1046,3789,314,494,17,[1086343,107,1086345,143,1086347,87,1086349,99,1086350,166,1086351,69,1086352,64,1086353,30,1086354,29,1086356,60,1086368,123,1086369,134,1086371,103,1086372,105,1086373,104,1086374,106,1086375,100,1086376,113,1086377,138,1086379,64,1086380,116,1086381,122,1086382,116,1086383,123,1086384,123,1086385,116,1086386,120,1086389,90,1086391,23,1086392,41,1088366,58,1089998,61,1090985,166,1090986,166,1090987,166,1090988,166,1090989,166,1090990,166,1090991,166,1090992,166,1090993,166,1090994,166,1090995,166,1090996,166,1090997,166,1090998,166,1086342,142,1086344,106]],
 ['colonels','Colonels Row',794,3680,680,588,14,[1086358,127,1086360,121,1086361,125,1086362,131,1086363,126,1086365,133,1086366,120,1086367,98,1089604,34,1089605,31]],
 ['jay','Fort Jay',827.4,3593.9,164,160,12,[1086394,58,1086395,111,1086396,23,1086397,56,1086398,23,1086399,108,1086400,43,1086401,23,1086402,23,1086403,99,1086404,23,1086405,23,1086406,33,1086407,113,1086408,23,1086409,23,1087619,23]],
 ['williams','Castle Williams',500.36,3608.13,77,77,15,[1086428,149]],
 ['ellisWards','Ellis Island hospital pavilions',-1417.5,4041,247,478,27,[1089253,55,1089254,37,1089256,58,1089257,34,1089258,104,1090052,265,1090368,265,1090369,162,1090370,162,1090371,162,1090372,162,1090373,162]],
 ['octagon','The Octagon and Coler',1327,-7062,202,534,39,[1040750,347,1085553,91,1086085,381,1089272,46,1089279,43,1089280,31,1089281,37]],
 ['motorgate','Motorgate and Eastwood',1330.5,-6496.5,195,461,57,[1077365,569,1083204,440,1083205,100,1083206,564,1083208,564,1083211,216,1083213,57,1083217,566,1088295,34,1089263,107,1089268,31,1089269,64,1089274,46]],
 ['riverwalk','Riverwalk',1288,-5592,196,470,93,[1083198,104,1086203,451,1086204,463,1087189,555,1087292,561,1087314,588,1087315,579,1088859,594,1088860,930,1089264,220,1089266,98,1089270,87,1089982,43,1090009,649]],
 ['mainStreet','Main Street, Roosevelt Island',1314.5,-6082,227,470,56,[1083200,154,1083201,118,1083202,320,1083203,44,1083214,34,1083215,82,1083216,541,1084695,543,1084696,149,1084698,131,1084699,320,1084702,543,1084704,512,1084706,36,1084707,552,1084848,157,1087293,526,1089340,336,1089341,543,1089348,505]],
 ['cornell','Cornell Tech',1277,-5127,250,508,87,[1088294,61,1089262,131,1089275,116,1089538,869,1089785,323,1090298,244,1090299,238,1090300,116,1090301,701]],
 ['freedoms','Southpoint and Four Freedoms Park',1240,-4572,166,469,60,[1089271,101,1089349,594,1090045,112]],
 ['icahn','Icahn Stadium',1174,-10062,219,374,19,[1085645,185]],
 ['wards','Wards Island waterfront',1167,-9485.5,448,499,81,[1085876,809,1088078,149,1088080,92,1088081,88,1088082,668,1088083,622,1088084,131,1088085,152,1088186,52,1088231,40,1088232,58,1088233,37,1088255,45,1088303,457,1089089,45,1089534,27,1090044,37,1090513,45,1090779,76,1090846,45]],
 ['meadow','Wards Meadow Fields',1178,-9009.5,478,301,13,[1085877,55,1088065,67,1088087,128,1088088,37,1088089,37,1088090,34,1088229,42,1088287,64,1089753,34,1089754,34]],
 ['harlemFields','Harlem River Fields',1084.5,-10607,853,432,21,[1085917,88,1085918,113,1085919,98,1085921,76,1085922,109,1088066,34,1088067,61,1088069,91,1088070,52,1088187,40,1088188,171,1088191,127,1088193,61,1088195,201,1088196,122,1088197,88,1088246,61,1088247,34,1088248,37,1088251,64,1088254,27,1088266,59,1088267,50,1090037,33,1090038,51,1090039,55,1090041,33]],
 ['sunken','Sunken Meadow',1734.5,-10231.5,427,313,27,[1085920,125,1088007,46,1088008,58,1088009,98,1088010,174,1088011,204,1088012,58,1088013,76,1088014,104,1088016,67,1088017,36,1088018,31,1088019,91,1088020,61,1088021,168,1088056,268,1088242,32,1088257,34,1089614,40,1089644,40,1090023,43,1090024,43,1090025,45,1090026,42,1090775,98,1091601,122]],
 ['waterWorks','Wards Island treatment works',1634,-9757.5,502,721,24,[1088022,43,1088024,40,1088025,46,1088026,67,1088027,84,1088029,146,1088030,134,1088031,67,1088032,46,1088033,46,1088039,140,1088040,54,1088041,34,1088042,46,1088043,52,1088044,113,1088046,92,1088047,152,1088049,49,1088050,49,1088051,46,1088052,85,1088053,91,1088054,98,1088055,49,1088057,49,1088058,131,1088059,61,1088060,46,1088062,70,1088063,43,1088064,232,1088234,52,1088238,63,1088239,40,1088258,24,1089367,46,1089368,46,1089369,43,1089375,66,1089639,34,1089647,37,1089995,31,1089997,31,1090505,34,1090768,55,1090964,37,1090965,37,1090970,43,1090971,27]],
 ['eastFields','East River Fields',1419,-9291,938,356,18,[1088023,52,1088028,98,1088034,64,1088035,46,1088036,128,1088037,37,1088038,55,1088061,46,1088072,122,1088073,85,1088074,174,1088075,149,1088076,67,1088077,73,1088091,40,1088092,37,1088226,43,1088227,34,1088236,46,1089372,34,1089373,24,1089755,40,1090042,39,1090043,33,1090774,52,1090903,45]],
 ['dairyOuter','Lower Central Park',-940,-5516,786,472,11,[1083806,24,1083823,61,1083826,82,1083835,46,1085773,106,1088623,64,1090011,33,1090013,45,1090014,32,1090015,55]],
 ['sheep','East Green and the Pond',-848.5,-5991.5,541,279,11,[1083807,55,1083815,104,1083827,73]],
 ['meer','Harlem Meer',-1108,-9042.5,722,419,18,[1083808,173,1088622,31,1088629,33,1089392,31,1090021,44,1091761,55]],
 ['ramble','The Ramble',-966.5,-6592.5,763,445,8,[1083814,64,1083816,42,1087579,61,1088625,24,1088628,43]],
 ['metFields','Great Lawn edges',-921.5,-7317,539,114,6,[1083819,40,1083838,55,1089494,55,1089496,49]],
 ['northMeadow','North Meadow',-965,-8249.5,492,451,7,[1083821,64,1083840,58,1090907,37]],
]
const pass=new Set([1086428,1086341,1086394,1086395,1085645,1089349,1090045,1089392,1083826,1089250,1089251])
const star=[[44,3],[44,23],[54,30],[62,62],[30,54],[23,44],[-23,44],[-30,54],[-62,62],[-54,30],[-44,23],[-44,-23],[-54,-30],[-62,-62],[-30,-54],[-23,-44],[23,-44],[30,-54],[62,-62],[54,-30],[44,-23],[44,-3]]
const step=(u,n)=>ceil(clamp(u)*n)/n
const standY=(u,v)=>{
 const aisle=abs(abs(v)%12-6)<.791&&abs(v)<49
 const t=max(0,u-59)*22/19
 return min(8.36,aisle ? .19*ceil(max(0,(u-59)*44/19+1)) : .38*ceil(t))
}
// Four Freedoms Park has a raised, tapering lawn and a separate pair of
// low river walks. The city terrain smooths across the retaining walls.
// Use one longitudinal profile for paving, pedestrian grade and root seats.
// The origins, vertical fit and departures are in research/freedoms.md.
const FDR=(()=>{
 const X=1236.613,Z=-4529.272,yaw=-.0663,c=cos(yaw),s=sin(yaw),ft=.3048
 const world=(u,v)=>[X+c*u+s*v,Z-s*u+c*v],local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const foot=-13.87,start=foot+32*ft,step=32*ft/24,base=4.185,top=base+12*ft
 const landing=106.9,fore=111.31,throat=158.96,stone=161.575,room=36*ft,tip=stone+2*room
 const plane=3.578,landingY=4.654,entry=-44.48
 const wide=v=>24.074-.1463*v
 const taper=v=>34.927-.199*v
 const rim=v=>v<fore?taper(v):taper(fore)-.14*(v-fore)
 const island=v=>v<foot?min(taper(foot),34.8+max(0,v+24)*.293):v<stone?rim(v):room
 const promenade=v=>base+(landingY-base)*clamp((v-foot)/(landing-foot))
 const high=v=>top+(landingY-top)*clamp(v/landing)
 const lower=v=>landingY+(plane-landingY)*clamp((v-fore)/(throat-fore))
 const stair=v=>base+max(0,min(24,1+floor((v-foot)/step)))*.5*ft
 const grass=v=>16.19-.143*v
 const threshold=177.681
 function gate(x,v,h){
   if(v>=-24)return base-.035*min(1,(foot-v)/(24+foot))
   const span=clamp((v-entry)/(-24-entry)),y=h(...world(x,entry))-.045
   // Pull the deck above the blurred corner of the old sidewalk. The
   // river-side apron tapers into the original approach in the last bay.
   return y+((base-.035)-y)*span
 }
 function floorAt(u,v,h){
   const x=abs(u)
   if(v<entry||v>tip||x>island(v))return null
   if(v<foot)return gate(u,v,h)
   if(v<landing){
      if(x>wide(v))return promenade(v)
      if(v<start)return stair(v)
      return high(v)+(v>=0&&v<=104.47&&x<grass(v)?.024:0)
   }
   if(v<throat)return lower(v)
   if(v<threshold)return plane
   return plane-.5*ft*min(6,1+Math.floor((v-threshold)/.676))
 }
 const locs=[]
 for(const sign of S){
   for(const inner of [0,1]){
     // Two full rows along each flank. The short rows on either side
     // of the forecourt terminate early to open the axial sightline.
     for(let i=0;i<(inner?23:24);i++){
        const v=1.268+i*4.502
        locs.push([sign*(22.416-.1463*v-inner*4.572),v,0])
     }
     for(let i=0;i<(inner?5:8);i++){
        const v=114.426+i*4.509
        locs.push([sign*(rim(v)-2.439-inner*4.572),v,1])
     }
   }
 }
 for(let i=-2;i<=2;i++)locs.push([i*9.144,-31.633,2])
 const maskTree=(x,z)=>x>1210&&x<1263&&z> -4525&&z< -4431
 function blocked(u,v){
   if(v<entry-.46||v>tip+.26||abs(u)>39)return false
   const x=abs(u)
   // Actual copings and riser cheeks, with a crossing at the foot of
   // the lawn. Keep the central steps and both flat return walks open.
   if(v>=foot-.38&&v<start+.15&&x>15.1&&x<taper(v)-4.11)return true
   if(v>=start&&v<landing+.061&&x>wide(v)-.47&&x<taper(v)-4.11)return true
   if(v>=-23.92&&v<stone&&abs(x-island(v)+.211)<.416)return true
   if(v>=stone-.13&&v<=tip+.12){
     if(x>room-6*ft-.138&&x<=room+.16)return true
     if(v<stone+6*ft+.14&&x>room-18*ft-.11)return true
   }
   if(v>stone+3.747&&v<stone+14.939&&abs(x-6.851)<.574)return true
   if(x<6*ft+.161&&v>stone-2.87&&v<stone+1.137)return true
   if(v>tip-.493&&v<=tip+.162&&x<room)return true
   if(v>-39.52&&v<-23.72&&abs(x-24.52)<.493)return true
   if(v>-39.54&&v<-38.92&&x<24.99)return true
   for(const [a,b,type] of locs){
      if(abs(v-b)>.54)continue
      if(hypot(a-u,b-v)<(type===2?.45:.32))return true
   }
   return false
 }
 return {X,Z,yaw,ft,foot,start,step,base,top,landing,fore,throat,stone,room,tip,plane,landingY,entry,threshold,
   wide,taper,rim,island,promenade,high,lower,stair,grass,gate,floorAt,blocked,maskTree,world,local,locs}
})()
function route(key,x,z,h){
 const [yaw,X,Z]=routes[key], [u,v]=local(X,Z,yaw,x,z)
 const base=h(X,Z)
 if(key==='williams'){
   if(hypot(u,v)<19.4||u>=0&&u<39.4&&abs(v)<2.27)return base+.044
 }else if(key==='liggett'){
   if(abs(u-1.72)<5.28&&abs(v)<17.82)return base+.059
 }else if(key==='jay'){
   if(abs(u)<26.42&&abs(v)<25.56)return base+.06
   if(u>25&&u<67&&abs(v-.52)<2.64)return base+.06
 }else if(key==='icahn'){
   if(u>56.4&&u<79&&abs(v)<54){
     return h(...pt(X,Z,yaw,56.4,v))+.066+standY(u,v)
   }
 }else if(key==='freedoms'){
   return FDR.floorAt(...FDR.local(x,z),h)
 }
 return null
}
for(let [key,label,X,Z,w,depth,h,meta] of register){
 const [lon,lat]=inverse(X,Z)
 const bins=[],ignoreBins=[],heights={}
 for(let i=0;i<meta.length;i+=2){
   const n=meta[i]
   if(n===1083826&&window.FriedsamCarousel)continue
   if(n===1088623&&window.Landmarks?.heckscher)continue
   if(n===1087579&&window.Landmarks?.kerbs)continue
   bins.push(String(n));heights[n]=max(2.19,meta[i+1]*.1)
   if(pass.has(n))ignoreBins.push(String(n))
 }
 const walls=[]
 const site=L['isle'+key[0].toUpperCase()+key.slice(1)]={label,bins,ignoreBins,walls,north:CityGeo.theta/CityGeo.radians,absoluteY:true,
  lon,lat,w,depth,h,nearRange:154,midRange:545,phased:true,phaseMid:true,
  build(k,b,lod=0){
    const job=district(k,b,lod,key,heights)
    function islandsSlice(){
      const until=performance.now()+1.32
      do{
        if(job.next().done)return
      }while(lod===2||!k.phases||performance.now()<until)
      k.phases(islandsSlice)
    }
    islandsSlice()
  }}
 if(key==='meer'){
   site.exonerated=exonerated
   const inside=(u,v)=>{const [x,z]=pt(-1084,-9018,-.31,u,v);return [x-X,z-Z]}
   // Bench backs follow the two tangents of the surveyed walk. All
   // feet and light bases are in the grass between the path and shore.
   site.pathSeats=[[-35.82,-13.14,.036],[-33.524,-12.39,.036],
     [-24.918,-10.193,.3348],[-22.561,-10.146,.3348],
     [-16.644,-10.044,.3388],[-14.297,-10.009,.3388]]
     .map(([x,z,yaw])=>[...pt(-905,-9234,.3548,x,z),yaw,1.976])
   site.pathLights=[[-41,-15.025],[-27.81,-10.889],[-11.56,-10.142]]
     .map(([x,z])=>pt(-905,-9234,.3548,x,z))
   const chairs=site.pathSeats.map(([x,z,yaw,w])=>[x-X,z-Z,cos(yaw),sin(yaw),w*.5+.062])
   for(let [x,z] of [[-4.428,11],[-.378,31.262]])site.pathLights.push(pt(exonerated.x,exonerated.z,exonerated.a,x,z))
   const lights=site.pathLights.map(([x,z])=>[x-X,z-Z])
   // Defer until the individual site scripts have registered their levels.
   site.init=()=>{
     if(!L.davisCenter&&!walls.length)walls.push([[21,-31],[42,-31],[42,33],[21,33]].map(([x,z])=>inside(x,z)))
     if(!L.danaCenter){
       // The survey footprint stays solid. Measure out from the north
       // gable, so the opposite balcony begins at t = -24.073. The
       // north steps stop short of the walking lane by the Meer.
       const c=cos(.3548),s=sin(.3548)
       site.walk=(u,v)=>{
         const dx=u+X+905,dz=v+Z+9234
         if(abs(dx)>16||abs(dz)>16)return
         const a=abs(c*dx-s*dz-.86),t=-s*dx-c*dz-11.425
         if(t>=-25.563&&t<=-24.061&&a<=6.015)return 4.895
         if(t<-.012||t>1.65)return
         if(t<=.91&&a<=6.015)return 4.895
         if(a<=1.8)return t<=1.28?4.786:4.677
       }
       site.block=(u,v)=>{
         const dx=u+X+905,dz=v+Z+9234
         if(dz< -54&&dz> -61&&abs(dx-8)<13){
           const {x,z,a,limits,signs}=exonerated
           const [p,q]=local(x,z,a,u+X,v+Z)
           if(q>-.192&&q<.849&&p>limits[0]&&p<limits[1]&&abs(p)>3.187)return true
           if(abs(abs(p)-3.749)<.821&&q>-.514&&q<1.174)return true
           for(let [u,v,b] of signs){
             const i=p-u,j=q-v
             if(abs(i*cos(b)-j*sin(b))<.539&&abs(i*sin(b)+j*cos(b))<.263)return true
           }
         }
         if(dx< -12&&dx> -45&&dz> -7&&dz<2){
           if(site.benchGroup)for(const [x,z,c,s,w] of chairs){
             const a=u-x,b=v-z
             if(abs(a*c-b*s)<w&&abs(a*s+b*c+.04)<.368)return true
           }
         }
         if(dz> -55&&dz<2&&abs(dx)<48){
           for(const [x,z] of lights)if((u-x)**2+(v-z)**2<.238**2)return true
         }
         if(abs(dx)>16||abs(dz)>16)return false
         const a=abs(c*dx-s*dz-.86),t=-s*dx-c*dz-11.425
         if(t< -24.073)return a<6.084&&t> -25.624&&(a>5.735||t< -25.264)
         return a<6.084&&t>=0&&t<.971&&(a>5.735||a>1.677&&t>.612)
       }
     }
   }
 }
 if(key==='soissons'){
   for(let [x,z,a] of slips){
     for(let s of S)walls.push(rect(1.619,2.14).map(([u,v])=>pt(x-X,z-Z,a,u+5.57*s,v)))
   }
   site.init=k=>{
     const e=k.height||(()=>0)
     site.walk=(u,v)=>{
       for(let [x,z,a,d] of slips){
         const [p,q]=local(x,z,a,u+X,v+Z)
         if(abs(p)<3.91&&q>=-1.74&&q<=d)return e(u+X,v+Z)-.061
       }
       return null
     }
   }
 }
 if(!routes[key])continue
 const [yaw,ox,oz]=routes[key]
 const wall=p=>walls.push(p.map(([x,z])=>pt(ox-X,oz-Z,yaw,x,z)))
 const bounds=(x,z,W,D)=>wall(rect(W/2,D/2).map(([a,b])=>[x+a,z+b]))
 site.init=k=>{const ground=k.height||(()=>0);site.walk=(x,z)=>route(key,x+X,z+Z,ground)}
 if(key==='williams'){
   site.block=(x,z)=>{
     let [u,v]=rotate(x,z,-C),r=hypot(u,v)
     return r>=18.81&&r<30.85&&(u<0||abs(v)>2.27)
   }
   for(let s of S)bounds(33.8,4.18*s,8.44,3.84)
 }else if(key==='jay'){
   bounds(31.8,-11.98,10.26,20.04);bounds(31.8,13.58,10.26,21.07)
   for(let s of S)bounds(41.13,.53+3.94*s,6.95,2.96)
   for(let i=1;i<star.length;i++){
     let p=star[i-1],q=star[i]
     wall([p,q,q.map(v=>v*.97),p.map(v=>v*.97)])
   }
 }else if(key==='liggett'){
   bounds(-69.43,-1.41,131.61,14.32);bounds(73.34,-.9,132.75,14.85)
   for(let q of [[-143.08,35.99,17.17,95.98],[146.35,36.82,15.73,95.76],[86.3,47.6,16.98,74.54],[-19.24,10.8,25.3,10.25],[20.91,9.4,23,7.6],[-6.1,1.46,4.89,30.35],[9,1.46,4.19,30.35]])bounds(...q)
 }else if(key==='icahn'){
   bounds(83.51,0,9.4,108)
   for(let s of S)bounds(69,54.3*s,20,.55)
 }else if(key==='freedoms'){
   site.garden=FDR
   site.maskTree=FDR.maskTree
   site.block=(x,z)=>FDR.blocked(...FDR.local(x+X,z+Z))
   // Leave the hospital ruin open to views. Keep the fragile masonry solid.
   site.ignoreBins=site.ignoreBins.filter(i=>i!=='1090045')
 }
}
// Brick courses, layered sashes and weathered masonry in one shared atlas.
// Each tile is a single structural bay. Label plates occupy a separate draw.
// One painter for all islands. The registration which first needs it
// can unload before it finishes. Other active districts continue the
// same deterministic work and never see a partially painted material.
const painters=new WeakMap()
function* fabrics(k){
 const {T}=k,r=k.rng(461)
 let ctx
 const atlas=k.tex(1024,1024,c=>ctx=c,true)
 {
   for(let i=0;i<16;i++){
    ctx.save();ctx.translate((i%4)*256,(i>>2)*256);ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip()
    function paint(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    const base=['#995240','#b0795d','#d2a965','#bbad99','#68808d','#824831','#d3c7ad','#694941','#89533e','#86755f','#615344','#aa765d','#83503c','#c9b59c','#78909b','#686457'][i]
    paint(0,0,256,256,base)
    const step=[7,7,11,21,22,7,26,7,19,26,7,24,7,24,42,9][i]
    for(let a=0;a<256;a+=step){
      if(a===16*step){ctx.getImageData(0,0,1,1);yield}
      for(let j=-1;j<256/(step*2.8);j++){
        const x=(j+(a/step%2)*.5)*step*2.8
        paint(x,a,step*2.8,step,r()<.46?'rgba(255,208,153,'+(.126*r())+')':'rgba(20,10,3,'+(.2*r())+')')
        if(i!==2)paint(x,a,.86,step,'#463e383c')
      }
      paint(0,a,256,i===2?1.94:.92,i===2?'#2e221e70':'#eaceaa50')
      if(i===2)paint(0,a+2,256,.85,'#fcdcb1b3')
    }
    for(let n=0;n<780;n++)paint(256*r(),256*r(),1+r()*10,1+r()*2,r()<.5?'#2a251616':'#efe4c912')
    if(i<8){
      const modern=i===4||i===6,w=[86,106,87,127,247,129,194,101][i]
      const x=(256-w)/2,y=modern?16:i===3?50:37,h=modern?209:i===3?162:170
      if(i===0||i===2)for(let side of [-1,1]){
        const l=128+side*(w*.5+26)-18
        paint(l,y,36,h,'#26382b')
        for(let a=5;a<h;a+=5)paint(l+4,y+a,28,2,'#536251')
      }
      const trim=modern?'#bcc5c3':i===5?'#a78f79':'#ede3cd'
      paint(x-7,y-6,w+19,h+19,'#23160877')
      paint(x-5,y-7,w+10,h+13,trim)
      paint(x,y,w,h,'#282925')
      const glass=ctx.createLinearGradient(0,y,91,y+h)
      glass.addColorStop(0,modern?'#486979':'#5b6a73');glass.addColorStop(1,modern?'#283941':'#243035')
      paint(x+5,y+6,w-9,h-10,glass)
      if(i===1||i===2||i===6)paint(x+6,y+6,w-12,h*(i===2?.17:.44),'#baae9384')
      for(let j=1;j<(modern?4:3);j++)paint(x+j*w/(modern?4:3)-1,y,modern?4:2.6,h,trim)
      for(let j=1;j<(modern?2:6);j++)paint(x,y+h*j/(modern?2:6)-1,w,modern||j===3?5:2,trim)
      paint(x-8,y+h+4,w+16,7,trim)
      if(!modern)paint(x-8,y-13,w+16,9,i===7?'#a4775a':'#d4b995')
    }else if(i===15){
      for(let j=0;j<256;j+=8)paint(0,j,256,3,'#282624')
    }
    ctx.restore()
    ctx.getImageData(0,0,1,1)
    yield
   }
 }
 atlas.anisotropy=2
 const walls=new T.MeshLambertMaterial({map:atlas,vertexColors:true,side:T.DoubleSide})
 walls.onBeforeCompile=p=>{
   k.night?.rooms(p)
   const sheet='flat varying float islandRoom;\n'
   p.vertexShader=sheet+p.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     islandRoom=floor(1.83*dot(position.xz,normal.xz)+.5);
   `)
   p.fragmentShader=sheet+p.fragmentShader.replace('#include <map_fragment>',`
    vec2 uv = vMapUv;
    float code=floor(uv.x*.0078125);
    vec2 cell=vec2(mod(code,4.),3.-floor(code*.25));
    vec2 uvTile=.25*(cell+vec2(.008)+.984*fract(uv));
    vec4 bay=textureGrad(map,uvTile,.246*dFdx(uv),.246*dFdy(uv));
    diffuseColor.rgb*=bay.rgb;
   `).replace('#include <opaque_fragment>',`
    #ifdef CITY_INTERIOR
      if(nxCycle.x>.0&&code<7.5){
         // Glazing in the eight painted Roosevelt Island window cells.
         float w=code==0.?86.:code==1.?106.:code==2.?87.:code==3.?127.:
                 code==4.?247.:code==5.?129.:code==6.?194.:101.;
         bool modern=code==4.||code==6.;
         float h=modern?209.:code==3.?162.:170.;
         float top=modern?16.:code==3.?50.:37.;
         vec2 pixel=fwidth(uv),area=(vec2(w,h)-vec2(9.,10.))/251.904;
         vec2 centre=vec2(.502,1.-(top+.5*h+1.-2.048)/251.904);
         vec2 openArea=nxOpening(uv+.5-centre,area,pixel);
         vec3 view=normalize(vViewPosition);
         vec3 room=nxRecess(vec3(uv,32768.+islandRoom),
                normal*mat3(viewMatrix),view*mat3(viewMatrix),.035,.79*(1.-abs(dot(normal,view))),pixel);
         // Integrate the thin metal bars even when the atlas has blurred
         // to a single colour. Broad bays have four lights and a transom.
         vec2 split=modern?vec2(4.,2.):vec2(3.,6.);
         vec2 unit=split/vec2(w,h);
         vec2 st=(fract(uv)*251.904+2.048-vec2(128.-.5*w,256.-top-h))*unit;
         vec2 frame=nxOpening(st,1.-unit*(modern?vec2(4.4,5.2):vec2(2.6,2.4)),pixel*251.904*unit);
         float rail=1.-.646*smoothstep(.203,.486,bay.r)*(1.-smoothstep(.13,.56,length(pixel)));
         outgoingLight+=room*rail*(.986*openArea.x*openArea.y*frame.x*frame.y);
      }
    #endif
    #include <opaque_fragment>
   `)
 }
 walls.customProgramCacheKey=()=> 'island facades 1'
 let c
 const label=k.tex(1024,1024,p=>c=p,true)
 for(let i=0;i<rowNames.length;i++){
    const name=rowNames[i]
    const x=(i%2)*512,y=(i>>1)*90
    c.fillStyle=i>=20?'#8b3330':i<2?'#392e25':i===7?'#215059':i===10?'#474641':'#20483d';c.fillRect(x,y,512,90)
    c.strokeStyle='#d3c7a0';c.lineWidth=1.7;c.strokeRect(x+6,y+6,500,78)
    c.font=i>=20?'bold 64px Arial':i<3?'bold 42px Georgia':'bold 35px Arial'
    c.textAlign='center';c.fillStyle='#faf7e8';c.fillText(name,x+256,y+(i>=20?67:58),467)
    if(i%4===0||i===rowNames.length-1){c.getImageData(0,0,1,1);yield}
 }
 const labels=new T.MeshLambertMaterial({map:label})
 // Metric noise for grasses, clay, rails and coarse stone. Reuse the
 // existing three colour channels to hold separate grain frequencies.
 const g=k.tex(256,256,p=>c=p,true)
 {
    const d=c.createImageData(256,256),m=d.data
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      if(!i&&!(j%8))yield
      const o=4*(j*256+i),x=tau*i/256,y=tau*j/256
      const patch=sin(7*x+2*y+.934*cos(y*5))+cos(3*y-x+.8*sin(x*5))+sin(6*y-2*x+cos(8*x-2*y))
      const noise=sin(13*x+11*y+patch)+cos(9*y+17*x+patch)+2*r()-1
      m[o]=87+109*r()+24*noise
      m[o+1]=138+38*patch+13*noise
      m[o+2]=52+189*r()
      m[o+3]=255
    }
    c.putImageData(d,0,0)
 }
 g.colorSpace=T.NoColorSpace;g.wrapS=g.wrapT=T.RepeatWrapping;g.anisotropy=4
 const surface=new T.MeshLambertMaterial({vertexColors:true})
 // Keep centre interpolation for the close, layered pitch lines.
 surface.onBeforeCompile=p=>{
   p.uniforms.grain={value:g}
   p.vertexShader='varying vec2 fPlan;\n'+p.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n fPlan=position.xz;')
   p.fragmentShader='varying vec2 fPlan;uniform sampler2D grain;\n'+p.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 speck=texture2D(grain,fPlan*.357).rgb-.53;
     vec3 moss=texture2D(grain,fPlan*.0432).rgb-.53;
     float lawn=step(diffuseColor.r*1.22,diffuseColor.g)*step(diffuseColor.b,diffuseColor.r);
     float damp=dot(speck,vec3(.397,.099,.339))+dot(moss,vec3(.17,.176,.117));
     diffuseColor.rgb*=mix(vec3(.89+damp*.59),vec3(.805,.824,.74)+damp*vec3(.936,.742,.602),lawn);
   `)
 }
 surface.customProgramCacheKey=()=> 'island lawns 2'
 const roofing=k.tex(192,192,p=>c=p,true)
 {
   const d=c.createImageData(192,192)
   for(let i=0,t=0;i<192;i++)for(let j=0;j<192;j++){
     if(!j&&!(i%16))yield
     const v=139+r()*23+4*cos(i*.065+j*.049)-((i%64===0||j%32===0)?29:0)+3*sin(floor(i/32)+floor(j/64))
     d.data[t++]=v;d.data[t++]=v;d.data[t++]=v;d.data[t++]=255
   }
   c.putImageData(d,0,0)
 }
 roofing.wrapS=roofing.wrapT=T.RepeatWrapping
 const roofSheet=new T.MeshLambertMaterial({map:roofing,vertexColors:true,side:T.DoubleSide})
 return k.shared.isleArt={walls,labels,surface,roofSheet,grain:g}
}
// Hip roof plans use the same origin as the longest survey edge, with
// (0,0) at the minimum corner in that frame. These principal ridges and
// cross wings were fitted against the city's 2024 orthos (metres, peak
// fraction, optional hip run). Porches retain the underlying low roof.
const wings={
 1086416:[[0,21.92,36.2,35.3,1,.18],[2.1,0,17.7,28.7,.91,.4]],
 1086343:[[0,4,14.3,27.1,.97],[38.6,4.1,53,30.9,1],[10.8,5,42.4,10.7,.52],[17.8,2.4,34.7,10.3,.77],[22.2,0,30.7,6.3,.58]],
 1086342:[[0,0,12.7,26.3,.88],[77.6,.4,90.3,26.1,.9],[6,9.82,84.2,25.31,1],[39.6,9.8,51,17.77,.73]],
 1086344:[[6.8,0,42,22.4,1,4.4],[0,4.4,11,17.9,.69],[38,3.1,49.2,19.4,.75]],
 1086368:[[0,17.86,44.2,27.7,.71,.3],[0,6.2,6.4,23,.6],[28.1,3.4,44.2,20.64,.98],[16.15,2.8,28,28.2,1,.26],[17.3,.02,26.9,12.3,.88]],
 1090052:[[0,0,27.4,10.18,.74],[0,38.8,27.4,48.6,.735],[9.51,14.25,27.4,34.39,1,5.18],[20.1,1.4,26.32,16,.49],[20.1,32,26.32,47.6,.475]],
 1090368:[[3.2,16.3,12.5,36,.62],[19.4,16.3,28.8,36,.64],[3,23,28.9,36.1,.81],
   [31.9,4.8,42,35.4,.75],[70.4,4.8,80.6,35.4,.75],[45.1,19,67.3,35.1,1,5.64],
   [36.6,25.5,75,34.12,.52],[101.8,6.7,121.8,25,.89,5.1]],
 1090370:[[2.4,0,16,20.9,1],[0,7.8,7.4,13.48,.49]],
 1083200:[[1.5,3.45,36.28,13.65,1,.25],[7.25,2.01,32.5,14.97,.91,.31]],
 1083815:[[0,0,13.78,15.38,1],[10,4.62,30.3,14.4,.55]]
}
// Find the largest remaining rectangle in a low resolution occupancy
// grid, then extend it through its parent wing to create true valleys.
// The grid only proposes hips. It never defines the edge of a roof.
function suggestWings(poly,w,d){
 const scale=24/max(w,d),W=max(6,ceil(w*scale)),D=max(6,ceil(d*scale))
 const dx=w/W,dz=d/D,inside=new Uint8Array(W*D),heights=new Uint8Array(W)
 for(let j=0;j<D;j++)for(let i=0;i<W;i++)inside[j*W+i]=contains(poly,(i+.5)*dx,(j+.5)*dz)
 const open=inside.slice(),out=[]
 for(let k=0;k<6;k++){
   let best=0,x,z,X,Z
   heights.fill(0)
   for(let j=0;j<D;j++)for(let i=0;i<W;i++){
     const h=heights[i]=open[j*W+i]?heights[i]+1:0
     let low=h
     for(let l=i;l>=0&&low;l--){
       low=min(low,heights[l])
       const a=low*(i-l+1)
       if(a>best){x=l;z=j-low+1;X=i+1;Z=j+1;best=a}
     }
   }
   if(!best||k&&best*dx*dz<max(4,w*d*.018))break
   for(let j=z;j<Z;j++)open.fill(0,j*W+x,j*W+X)
   if(k&&min((X-x)*dx,(Z-z)*dz)<1.54)continue
   const testX=i=>{for(let j=z;j<Z;j++)if(!inside[j*W+i])return false;return true}
   const testZ=j=>{for(let i=x;i<X;i++)if(!inside[j*W+i])return false;return true}
   while(x>0&&testX(x-1))x--
   while(X<W&&testX(X))X++
   while(z>0&&testZ(z-1))z--
   while(Z<D&&testZ(Z))Z++
   out.push([x*dx,z*dz,X*dx,Z*dz])
 }
 const r=max(1,...out.map(([x,z,X,Z])=>min(X-x,Z-z)))
 return out.map(([x,z,X,Z],i)=>[x,z,X,Z,min(1,min(X-x,Z-z)/r*.87+.13)*(1-.003*i)])
}
const roofCache=new Map()
function fittedRoof(id,p,tris,w,d,pitch){
 if(roofCache.has(id))return roofCache.get(id)
 const plan=wings[id]||suggestWings(p,w,d)
 const planes=plan.map(([x,z,X,Z,r,run])=>{
    const h=pitch*r,k=run||.489*min(X-x,Z-z)
    const a=h/(X-x>Z-z?k:(X-x)*.5),b=h/(Z-z>X-x?k:(Z-z)*.5)
    return [[a,0,-a*x],[-a,0,a*X],[0,b,-b*z],[0,-b,b*Z]]
 })
 const value=([a,b,c],[x,z])=>a*x+b*z+c
 const diff=([a,b,c],[u,v,t])=>[a-u,b-v,c-t]
 const point=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 function height(q){
   let h=0
   for(const set of planes)h=max(h,min(...set.map(line=>value(line,q))))
   return h
 }
 function cut(poly,plane){
    const out=[]
    let a=poly.at(-1),u=value(plane,a)
    for(const b of poly){
      const v=value(plane,b)
      if((v>=0)!==(u>=0))out.push(point(a,b,u/(u-v)))
      if(v>=0)out.push(b)
      a=b;u=v
    }
    return out
 }
 const positions=[],uv=[],facets=[],caps=[]
 const add=(q,h,s)=>{positions.push(q[0],h,q[1]);uv.push(...s)}
 for(const set of planes)for(const plane of set){
    // Clip each face to each exact footprint triangle. Intersecting wings
    // meet at their upper envelope; no face can cross a re-entrant corner.
    const bounds=[plane,...set.filter(b=>b!==plane).map(b=>diff(b,plane))]
    facets.push(...bounds)
    const vert=q=>{
      const h=value(plane,q),t=plane[0]?q[1]:q[0],run=plane[0]||plane[1]
      add(q,h,[t*.235,h*hypot(1,1/run)*.39])
    }
    for(const tri of tris){
       let poly=[p[tri[0]],p[tri[1]],p[tri[2]]]
       for(const bound of bounds){
         poly=cut(poly,bound)
         if(poly.length<3)break
       }
       if(poly.length<3)continue
       for(let j=2;j<poly.length;j++){
         const a=poly[0],b=poly[j-1],c=poly[j]
         if(abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))<.000001)continue
         vert(a);vert(c);vert(b)
       }
    }
 }
 // Close vertical cuts at a dormer cheek, chamfered bay or small jog.
 // All junctions are shared by the two neighbouring side panels.
 for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],length=hypot(a[0]-b[0],a[1]-b[1])
    const ts=[0,1]
    for(const line of facets){
       const u=value(line,a),v=value(line,b)
       if((u>0)!==(v>0))ts.push(u/(u-v))
    }
    ts.sort((a,b)=>a-b)
    for(let j=1;j<ts.length;j++){
       const u=ts[j-1],v=ts[j]
       if((v-u)*length<.0001)continue
       const left=point(a,b,u),right=point(a,b,v),lo=max(0,height(left)),hi=max(0,height(right))
       if(max(lo,hi)<.001)continue
       const q=(x,h,t)=>add(x,h,[t*length*.235,h*.39])
       if(hi>.0001){q(left,0,u);q(right,0,v);q(right,hi,v)}
       if(lo>.0001){q(left,0,u);q(right,hi,v);q(left,lo,u)}
    }
 }
 // Ridge caps and chimney locations must themselves have a bearing surface.
 for(let [x,z,X,Z,r] of plan){
    const a=(x+X)/2,b=(z+Z)/2,wide=X-x>Z-z,range=abs((X-x)-(Z-z))*.5
    const pt=t=>[a+(wide?t:0),b+(wide?0:t)]
    if(range>.25){
      const n=ceil(range*4),level=pitch*r
      let start
      for(let i=0;i<=n;i++){
        const q=pt((2*i/n-1)*range),visible=contains(p,...q)&&abs(height(q)-level)<.025
        if(visible&&start==null)start=i
        if(start!=null&&(!visible||i===n)){
           const end=visible?i:i-1
           if(end>start)caps.push([pt((2*start/n-1)*range),pt((2*end/n-1)*range),level])
           start=null
        }
      }
    }
 }
 const pots=[]
 for(let [x,z,X,Z,r] of plan){
   if(min(X-x,Z-z)<6||r<.74)continue
   const wide=X-x>Z-z,d=.235*max(X-x,Z-z)
   for(const t of [1,-1]){
     const a=(x+X)*.5+(wide?t*d:.48),b=(z+Z)*.5+(wide?.48:t*d)
     if(!rect(.61,.65).every(([u,v])=>contains(p,a+u,b+v)))continue
     if(pots.some(([u,v])=>hypot(u-a,v-b)<6))continue
     const y=height([a,b])
     if(y>.39*pitch)pots.push([a,b,y])
     if(pots.length>=3||max(X-x,Z-z)<26)break
   }
   if(pots.length>=3)break
 }
 const attics=[]
 if(id===1090052){
   // The central Ellis hospital pavilion has paired rows of small
   // projecting dormers. Their bases follow the red clay slopes.
   pots.length=0
   for(const x of [12.44,24.62])for(const z of [18.66,24.31,29.99])
     attics.push([x,z,height([x,z]),x>18?H:-H])
   for(const z of [2.51,46.21])for(let x of [5.52,13.68,21.88])
     attics.push([x,z,height([x,z]),z>24?0:PI])
 }
 const mesh={positions:new Float32Array(positions),uv:new Float32Array(uv),caps,pots,attics}
 roofCache.set(id,mesh)
 return mesh
}
// Use the existing island grain atlas for gravel, split granite and
// cobblestone joints. The pattern lives in the park axes, in metres.
function freedomStone(k,art){
 if(!art)return k.pigments
 if(art.fdr)return art.fdr
 const T=k.T,m=art.fdr=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.name='Four Freedoms · North Carolina granite'
 m.customProgramCacheKey=()=> 'freedoms-paving-1'
 m.onBeforeCompile=s=>{
   s.uniforms.fdrNoise={value:art.grain}
   s.vertexShader='attribute float paving; varying vec3 fdrPoint; varying float fdrType;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n fdrPoint=position; fdrType=paving;')
   s.fragmentShader='varying vec3 fdrPoint; varying float fdrType; uniform sampler2D fdrNoise;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=fdrPoint.xz+fdrPoint.y*vec2(.596,.884);
     vec3 chip=texture2D(fdrNoise,p*.496).rgb-.53;
     vec3 fleck=texture2D(fdrNoise,p*.0917).rgb-.53;
     float relief=.902+.157*fleck.g+.14*fleck.r+.174*chip.r+.167*chip.b;
     vec2 size=fwidth(fdrPoint.xz);
     if(fdrType>3.5){
       // Loose fill in the planting wells and granite riprap.
       relief+=.47*chip.r+.318*chip.g+.21*fleck.g;
     }else if(fdrType<.5){
       // The long dimension of the paving slab runs east to west.
       vec2 cell=vec2(1.8288,.9144);
       vec2 edge=abs(fract(fdrPoint.xz/cell+.5)-.5)*cell;
       vec2 mask=1.-smoothstep(.002*cell,.003*cell+size*.75+.0001,edge);
       vec2 fade=1.-smoothstep(.003*cell,.059*cell,size);
       relief*=1.-.52*max(mask.x*fade.x,mask.y*fade.y);
     }else if(fdrType<1.5){
       relief+=.347*chip.g+.414*chip.b+.288*fleck.b+.204*fleck.r;
       // Local contact on exposed screenings, even when the sun is low
       // enough that all four rows cast shadows in the same direction.
       float v=fdrPoint.z;
       if(v>-.35&&v<106.6){
         float a=abs(fdrPoint.x)-22.416+.1463*v;
         float b=mod(v+.983,4.502)-2.251;
         float dx=v>103.?abs(a):min(abs(a),abs(a+4.572));
         float d=dx*dx+b*b;
         float toe=1.-smoothstep(.0,.47,abs(a-1.07));
         float dim=.41*(1.-smoothstep(.027,1.194,d))+.229*(1.-smoothstep(.13,6.95,d));
         relief*=1.-.277*toe-dim;
       }
       float lane=abs(fdrPoint.x)-(.166*abs(114.-fdrPoint.z)+3.12);
       float track=1.-smoothstep(.22,.818,abs(abs(lane)-.744));
       relief*=.973+.057*track;
     }else if(fdrType<2.5){
       // Four-inch setts, with the mortar averaged out well before
       // a single block becomes the size of a pixel.
       vec2 cell=fdrPoint.xz/.1016;
       vec2 footprint=size/.1016;
       float lod=1.-smoothstep(.095,.89,max(footprint.x,footprint.y));
       vec2 line=abs(fract(cell+.5+chip.r*.038)-.5);
       vec2 seam=1.-smoothstep(vec2(.038),vec2(.077)+.6*footprint,line);
       vec3 block=textureLod(fdrNoise,(floor(cell)+.5)/256.,0.).rbg-.52;
       relief*=.79+lod*(.46*block.g+.216*block.b+.173-.771*max(seam.x,seam.y));
       relief+=.26*fleck.g+.22*fleck.b;
     }else{
       relief=.971+chip.g*.174+fleck.r*.107+chip.r*.133;
     }
     diffuseColor.rgb*=max(.17,relief);
   `)
 }
 return m
}
function freedomMesh(k,art,name,far=false,limit=4096){
 const T=k.T,P=new Float32Array(3*limit),N=new Int8Array(3*limit),C=new Uint8Array(3*limit)
 const I=limit>65535?new Uint32Array(limit*1.5):new Uint16Array(limit*1.5),F=new Uint8Array(limit)
 const M=new T.Vector3(),U=new T.Vector3(),colors=new Map()
 let count=0,index=0,nx,ny,nz,R,G,B,style
 function add(p){
   const j=count*3
   P[j]=p[0];P[j+1]=p[1];P[j+2]=p[2]
   N[j]=nx;N[j+1]=ny;N[j+2]=nz
   C[j]=R;C[j+1]=G;C[j+2]=B
   F[count++]=style
 }
 function face(a,b,c,d,color,kind=3,light=1){
   let tone=colors.get(color)
   if(!tone){tone=new T.Color(color);colors.set(color,tone)}
   const j=count
   M.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   U.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])
   M.cross(U).normalize()
   // Far, single-sided island paint needs upward-facing deck caps.
   const flip=far&&M.y<-.01
   const h=flip?-127:127
   nx=round(M.x*h);ny=round(M.y*h);nz=round(M.z*h)
   R=round(tone.r*255*light);G=round(tone.g*255*light);B=round(tone.b*255*light);style=kind
   add(a);add(b);add(c)
   I[index++]=j;I[index++]=j+(flip?2:1);I[index++]=j+(flip?1:2)
   if(d){add(d);I[index++]=j;I[index++]=j+(flip?3:2);I[index++]=j+(flip?2:3)}
 }
 function flush(){
   if(!count)return
   if(count>limit||index>I.length)throw Error('Four Freedoms '+name+' mesh capacity '+count+'/'+limit)
   const g=new T.BufferGeometry()
   for(const [n,a,w] of [['position',P,3],['normal',N,3],['color',C,3],['paving',F,1]])
     g.setAttribute(n,new T.BufferAttribute(a.subarray(0,w*count),w,n==='normal'||n==='color'))
   g.setIndex(new T.BufferAttribute(I.subarray(0,index),1))
   g.boundingSphere=name==='Room'?new T.Sphere(new T.Vector3(0,3,171),19):new T.Sphere(new T.Vector3(0,4,68),131)
   const m=new T.Mesh(g,freedomStone(k,art))
   m.name='Four Freedoms · '+name
   m.matrix.makeRotationY(FDR.yaw).setPosition(FDR.X,0,FDR.Z)
   m.matrixAutoUpdate=false;m.receiveShadow=true;m.castShadow=!far&&!k.eco&&(name==='decks'||name==='Room')
   k.parent.add(m)
 }
 return {face,flush}
}
function freedomDecks(k,art,lod,h){
 const {ft,foot,start,step,base,top,landing,fore,throat,stone,room,tip,plane,landingY,entry,threshold,
  wide,taper,rim,island,promenade,high,lower,stair,grass,gate}=FDR
 const {face,flush}=freedomMesh(k,art,'decks',lod===2)
 const grey=0xc7c6c0,limestone=0xcfc8ba,cap=0xe6e5e1,dark=0x888881,wall=0xd5d5cf
 const at=(x,v,y)=>[x,y,v]
 function panel(u,x,v,U,X,V,y,Y,c=grey,type=0){
   face(at(u,v,y),at(U,V,Y),at(X,V,Y),at(x,v,y),c,type)
 }
 function span(v,V,u,U,y,Y,c,type){panel(-u,u,v,-U,U,V,y,Y,c,type)}
 function end(u,x,v,y,z,color=wall){face(at(u,v,z),at(x,v,z),at(x,v,y),at(u,v,y),color)}
 function side(u,v,x,V,y,Y,z,Z,color=wall,type=3){
   face(at(u,v,y),at(x,V,Y),at(x,V,Z),at(u,v,z),color,type)
 }
 // Copings are true cross sections. Give the shadow line under the
 // overhang its own facet instead of adding a decal over the path.
 function rail(u,v,x,V,y,Y,w,t){
   const a=t-.095,b=t-.073
   for(const sign of S){
     const r=sign*(w/2-.021),R=sign*w/2
     side(u+r,v,x+r,V,y,Y,y+a,Y+a,wall)
     side(u+r,v,x+r,V,y+a,Y+a,y+b,Y+b,dark)
     side(u+R,v,x+R,V,y+b,Y+b,y+t,Y+t,cap)
   }
   panel(u-w/2,u+w/2,v,x-w/2,x+w/2,V,y+t,Y+t,cap,3)
   if(v===foot||v===-24||v<-25)end(u-w/2,u+w/2,v,y,y+t)
   if(V===stone||V===landing||t===.764||t===.682)end(x+w/2,x-w/2,V,Y,Y+t)
 }
 // North entrance transition. The last straight row of the approach
 // is above the survey stair's foot in the coarse city elevation grid.
 const width=island(entry)
 for(let i=-18;i<18;i++){
   const a=i*width/18,b=(i+1)*width/18
   face(at(a,entry,gate(a,entry,h)),at(a,-24,base-.035),at(b,-24,base-.035),at(b,entry,gate(b,entry,h)),limestone,1)
 }
 span(-24,foot,width,taper(foot),base-.035,base,grey,0)
 for(const sign of S){
   rail(24.52*sign,-39.17,24.52*sign,-23.75,gate(24.52*sign,-39.17,h),gate(24.52*sign,-23.75,h),.478,.682)
   side(width*sign,entry,width*sign,-24,gate(width*sign,entry,h),base-.035,0,0,grey)
   side(width*sign,-24,taper(foot)*sign,foot,base-.035,base,0,0,grey)
 }
 for(let i=-12;i<12;i++){
   const u=24.52*i/12,x=24.52*(i+1)/12
   const a=gate(u,-39.17,h),b=gate(x,-39.17,h)
   k.box((u+x)*.5,.5*(a+b)+.335,-39.17,hypot(x-u,b-a)+.003,.676,.464,wall,0,0,atan2(b-a,x-u))
 }
 // Monumental flight. Twenty-four six-inch risers, in alternating
 // stone courses, rise to the axial vista from the top landing.
 for(let i=0;i<24;i++){
   const v=foot+i*step,y=stair(v+.01)
   end(-15.24,15.24,v,y-.5*ft,y-.02,i%2?0xbdbdbb:0xbabbb9)
   end(-15.24,15.24,v,y-.02,y,cap)
   span(v,v+step,15.24,15.24,y,y,i%2?0xd7d7d3:0xdddedb,3)
 }
 span(start,0,wide(start),wide(0),top,top,grey,0)
 const tipGarden=104.47
 for(const s of S){
   const a=s*15.24
   panel(a,s*wide(foot),foot,a,s*wide(start),start,base,top,0xc8c9c3)
   rail(s*15.569,foot,s*15.569,start,base,top,.624,.764)
   panel(s*grass(0),s*wide(0),0,s*grass(tipGarden),s*wide(tipGarden),tipGarden,top,high(tipGarden),limestone,1)
   // The light border is level with the top of the turf.
   const x=s*grass(0),X=s*grass(tipGarden)
   panel(x,x+.168*s,0,X,X+.168*s,tipGarden,top+.03,high(tipGarden)+.03,cap,3)
 }
 span(tipGarden,landing,wide(tipGarden),wide(landing),high(tipGarden),landingY,limestone,1)
 // Shared, scanned cut grass uses world-space positions after the kit
 // frame transform. The clipped blades follow the same grade and stop
 // just inside the two converging stone edges. All units are metres.
 const grassMat=art&&window.CityLawnFinish?.(k,'Four Freedoms',0,tipGarden*.5,2*grass(0),tipGarden,
    (u,v)=>high(v)+.024,(u,v)=>abs(u)>grass(v)-.172,null,.143)
 if(grassMat){
   const g=new k.T.BufferGeometry(),p=[-grass(0),top+.024,0,-grass(tipGarden),high(tipGarden)+.024,tipGarden,
        grass(tipGarden),high(tipGarden)+.024,tipGarden,grass(0),top+.024,0]
   g.setAttribute('position',new k.T.Float32BufferAttribute(p,3))
   g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals()
   k.add(g,grassMat);g.dispose()
 }else span(0,tipGarden,grass(0),grass(tipGarden),top+.024,high(tipGarden)+.024,0x789c46,3)
 // The two low promenades meet the Garden at the cross-axis.
 for(const s of S){
   function edges(v,V,y,Y){
     const a=s*rim(v),A=s*rim(V),b=a-s*4.42,B=A-s*4.42
     const p=promenade(v),P=promenade(V),g=s*wide(v),G=s*wide(V)
     panel(b,a,v,B,A,V,p,P,limestone,1)
     // Triangular battered face below the tree allée.
     face(at(g,v,y),at(G,V,Y),at(B,V,P),at(b,v,p),0xb9b9b3,0)
     rail(g-s*.279,v,G-s*.279,V,y,Y,.56,.837)
     rail(a-s*.195,v,A-s*.195,V,p,P,.386,.414)
     side(a,v,A,V,p,P,-.46,-.46,grey)
   }
   edges(foot,start,base,top)
   edges(start,0,top,top)
   edges(0,landing,top,landingY)
   rail(s*(width-.195),-24,s*(taper(foot)-.195),foot,base-.035,base,.386,.414)
   for(const [v,V] of [[landing,fore],[fore,throat],[throat,stone]]){
     const a=rim(v)*s,A=rim(V)*s,y=lower(v),Y=lower(V)
     rail(a-s*.275,v,A-s*.275,V,y,Y,.551,.804)
     side(a,v,A,V,y,Y,-.46,-.46)
   }
 }
 span(landing,fore,rim(landing),rim(fore),landingY,landingY,grey,0)
 span(fore,throat,rim(fore),rim(throat),landingY,plane,0xa8a7a3,2)
 span(throat,stone,rim(throat),rim(stone),plane,plane,0x9d9c96,2)
 // Room, southern stair and landing at water's edge.
 span(stone,threshold,room,room,plane,plane,0xe0dfdc,0)
 for(let i=0;i<6;i++){
   const z=threshold+i*.676,y=plane-(i+1)*ft*.5
   end(-room,room,z,y,y+ft*.5)
   span(z,i===5?tip:z+.676,room,room,y,y,0xc2c3be,3)
 }
 for(let s of S){
   end(s*room,s*rim(stone),stone,-.46,plane)
   side(s*room,stone,s*room,tip,plane,plane,-.46,-.46,grey)
 }
 end(room,-room,tip,-.46,plane-3*ft)
 flush()
}
function* freedomPlanting(k,art,lod,h){
 const {locs,floorAt}=FDR,r=k.rng(1964),growth=k.rng(1921)
 const linden=[],beech=[]
 const {face,flush}=freedomMesh(k,art,'tree wells',false,lod?4:k.eco?23200:41000)
 let counter=0
 for(const [x,z,zone] of locs){
   if(!lod&&++counter%9===0)yield
   const copper=zone===2,angle=growth()*tau,R=copper?2.821:.349+.211*r()
   const y=floorAt(x,z,h)
   const H=copper?11.19+1.184*growth():8.19+1.174*growth()
   const radius=copper?4.66+.98*growth():3.598+.399*growth()
   const stem=copper?.463+.056*growth():.301+.071*growth()
   ;(copper?beech:linden).push([x,y+.018,z,H,radius,stem,copper?39:8,angle])
   if(lod)continue
   const n=copper?28:13,base=copper?0x52602e:0x796045
   const ring=[]
   const p=(phi,d,u)=>{
     const X=x+d*cos(phi),Z=z+d*sin(phi)
     return [X,floorAt(X,Z,h)+u,Z]
   }
   for(let i=0;i<n;i++){
     const theta=angle+tau*i/n
     const outer=R*(copper?1.:.82+.32*r())
     ring.push([p(theta,R*(copper?.18:.338),.062),p(theta,outer,.017),
       p(theta,outer*(1.012+(copper?.03:.116)*r()),.006)])
   }
   for(let i=0;i<n;i++){
     const [a,b,c]=ring[i],[A,B,C]=ring[(i+1)%n]
     face(a,A,[x,y+.051,z],null,0x493e2b,4,.65)
     face(a,b,B,A,base,4,.764+.481*r())
     face(b,c,C,B,copper?0x676849:0x96816b,4,.828+.257*r())
   }
   for(let j=0;j<(k.eco?7:copper?76:41);j++){
     const a=tau*r(),d=R*(.309+r()*1.344)
     const X=x+d*cos(a),Z=z+d*sin(a),Y=floorAt(X,Z,h)+max(.009,.074-.068*d/R)
     const b=r()*tau,l=.052+r()*.085,w=.014+r()*.035,c=cos(b),s=sin(b)
     const dx=c*l*.5,dz=s*l*.5,dy=.01+.021*r()
     face([X-dx,Y,Z-dz],[X-s*w,Y+dy,Z+c*w],[X+dx,Y+.014,Z+dz],
       [X+s*w,Y+.003,Z-c*w],j%4?0x977248:0xc2975f,4,.68+r()*.51)
   }
 }
 flush()
 const planted=k.world?.motion?.t?.planted
 if(!planted)return
 k.group(FDR.X,0,FDR.Z,FDR.yaw,()=>{
   planted(linden,{name:'Four Freedoms · littleleaf linden',far:!!lod})
   planted(beech,{name:'Four Freedoms · copper beech',far:!!lod,copper:true})
 })
}
function freedomRoom(k,art,lod){
 const {ft,stone,room,plane}=FDR,T=k.T
 const {face,flush}=freedomMesh(k,art,'Room',lod===2)
 const B=(x,y,v,w,t,d,p)=>{
   const a=x-w/2,b=x+w/2,u=v-d/2,V=v+d/2,q=y-t/2,Q=y+t/2
   const A=[a,q,u],C=[b,q,V],D=[a,q,V],E=[b,q,u]
   const R=[a,Q,u],S=[b,Q,u],U=[b,Q,V],W=[a,Q,V]
   face(A,R,S,E,p);face(D,C,U,W,p)
   face(A,D,W,R,p);face(E,S,U,C,p);face(R,W,U,S,p)
 }
 const base=plane-.024,height=12*ft,depth=6*ft
 const chip=[0xd7d8d4,0xdfe0dc,0xdadbd6,0xe0e1df,0xd8d9d5],mortar=0xb1b4b2
 const joint=.0254
 // 28 monoliths, including the returns on both sides of the portal.
 // Each gap looks through to the water, with a full-height shadow edge.
 for(const s of S){
   for(let j=0;j<11;j++){
     const x=s*(room-depth*.5),z=stone+depth*(j+1.5)
     B(x,base+.5*height,z,depth,height,depth-joint,chip[(j+2)%5])
     if(!lod){
       B(x,base-.455,z,depth-.063,.921,depth-joint,mortar)
       B(x-s*(depth*.5-.069),base+.456,z,.181,.927,depth-joint,0xced2ce)
     }
   }
   for(let i=0;i<3;i++){
     const x=s*(room-depth*(i+.5))
     B(x,base+.5*height,stone+depth*.5,depth-joint,height,depth-joint,chip[i])
   }
   // Long granite garden seats in the centre of the Room.
   for(let i=0;i<6;i++){
     const z=stone+4.816+depth*i
     B(6.851*s,plane+.203,z,.832,.406,depth-.016,0xcececa)
     B(6.851*s,plane+.432,z,.928,.107,depth-.013,0xe0e1da)
   }
 }
 const front=stone-2.744,back=stone+.9144
 B(0,base+.173,(front+back)*.5,depth*2,.346,back-front,mortar)
 B(0,base+height*.5+.173,back-.91,depth*2,height-.346,1.82,chip[3])
 for(const s of S){
   B(s*1.373,base+height*.5+.173,front+.91,.911,height-.346,1.82,chip[2])
 }
 B(0,base+.839,front+.91,1.83,.998,1.82,chip[1])
 flush()
 if(lod===2)return
 // Restrained bronze relief in the recessed north face.
 const oxid=0x475951,warm=0x5a685d,patina=0x667666
 const O=front+1.009
 const G=new T.BufferGeometry(),P=[],I=[],colors=[],tone=new T.Color(),N=26
 const bands=[
   [1.629,.141,.203,-.153],[1.672,.233,.282,-.14],[1.824,.32,.34,-.09],
   [1.968,.372,.365,-.067],[2.108,.404,.379,-.052],[2.276,.438,.404,-.036],
   [2.431,.444,.397,-.025],[2.574,.458,.446,-.027],[2.737,.474,.464,-.011],
   [2.888,.449,.462,-.004],[3.035,.422,.425,.017],[3.152,.325,.37,.048],
   [3.216,.198,.282,.064],[3.248,.064,.118,.085],[3.253,.004,.006,.087]
 ]
 for(let i=0;i<bands.length;i++){
   const [y,x,z,off]=bands[i]
   for(let j=0;j<N;j++){
     const a=tau*j/N,m=sin(a),v=cos(a),bone=abs(m)
     const f=max(0,v),g=(a,b,w)=>Math.exp(-((a-b)**2)/w)
     const cheek=.045*g(y,2.288,.019)*g(bone,.49,.074)
     const mouth=.042*g(y,1.985,.012)*g(bone,.1,.148)
     const orbit=.056*g(y,2.445,.007)*g(bone,.43,.041)
     const pore=.012*sin(j*31+i*17)*f
     const hair=i>=11?.021*sin(j*5+i*.3):0
     P.push(m*x+.015*sin(y*3),base+y,O+off-z*v+f*(orbit-mouth-cheek+pore-hair))
     tone.set(i===6&&f>.48?0x2c3633:i>=11?warm:i<2?oxid:patina)
     tone.multiplyScalar(.868+.145*cos(j*37+i*41)+.146*f)
     colors.push(tone.r,tone.g,tone.b)
     if(i){
       const b=N*(i-1),u=b+j,w=b+(j+1)%N
       I.push(u,u+N,w,w,u+N,w+N)
     }
   }
 }
 G.setAttribute('position',new T.Float32BufferAttribute(P,3))
 G.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 G.setIndex(I);G.computeVertexNormals()
 if(!art.bronze)art.bronze=new T.MeshStandardMaterial({roughness:.395,metalness:.183,vertexColors:true,side:T.DoubleSide})
 k.add(G,art.bronze);G.dispose()
 const sphere=(x,y,z,w,b,d,color)=>k.sphere(x,base+y,O+z,w,b,d,color)
 sphere(0,2.33,-.471,.077,.203,.105,patina)
 sphere(0,2.172,-.532,.084,.071,.095,0x49554b)
 sphere(0,2.016,-.467,.16,.024,.03,oxid)
 sphere(0,1.969,-.479,.141,.026,.034,0x4a574a)
 sphere(0,1.809,-.401,.194,.115,.068,warm)
 sphere(0,2.471,.48,.256,.247,.578,0x353c39)
 for(let s of S){
   sphere(.455*s,2.333,-.047,.073,.182,.093,0x49584f)
   sphere(.197*s,2.434,-.362,.091,.034,.035,oxid)
   sphere(.186*s,2.546,-.439,.168,.034,.047,warm)
   sphere(.071*s,2.151,-.471,.059,.042,.063,oxid)
 }
 if(lod)return
 // Two engravings on one shared atlas. The reverse uses the names
 // of the four freedoms and the dedication date as a short inscription.
 const paper=k.paintedSurface(art,'freedomText',512,618,(g,w,h)=>{
   g.fillStyle='#ccd1cc';g.fillRect(0,0,w,h)
   g.fillStyle='#828982';g.fillRect(255,0,1,512)
   function line(a,y,size){
     g.font=size+'px Georgia';g.textAlign='center'
     g.fillStyle='#f9f7ef';g.fillText(a,256,y+1.1,447)
     g.fillStyle='#262d28';g.fillText(a,256,y,447)
   }
   line('THE FOUR FREEDOMS',94,21)
   for(const [i,t] of ['OF SPEECH AND EXPRESSION','TO WORSHIP','FROM WANT','FROM FEAR'].entries()){
      line('FREEDOM '+t,172+i*51,15)
   }
   line('FRANKLIN D. ROOSEVELT',408,13)
   line('JANUARY 6, 1941',432,12)
   line('F R A N K L I N   D E L A N O   R O O S E V E L T',559,17)
   line('1 8 8 2       –       1 9 4 5',592,14)
 },(pixels,y)=>{
   const r=k.rng(4231+y)
   for(let i=0;i<pixels.length;i+=4){
     const grain=(r()-.491)*43
     for(let a=0;a<3;a++)pixels[i+a]+=grain
   }
 })
 const planeMesh=new T.PlaneGeometry(1,1)
 function engraving(y,z,w,h,ry,v,V){
    const a=planeMesh.attributes.uv
    for(let j=0;j<4;j++)a.setY(j,1-((j<2?v:V)/618))
    const pose=new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(w,h,1)).setPosition(0,base+y,z)
    k.add(planeMesh,paper,pose)
 }
 engraving(.831,front-.009,1.799,.458,PI,515,616)
 engraving(.5*height+.173,back+.011,2*depth-.017,height-.363,0,1,509)
 planeMesh.dispose()
}
function* freedomBank(k,art,lod,h){
 const {foot,landing,throat,world,promenade,lower,island,gate}=FDR,r=k.rng(754112)
 // Outer edge of the packed shoreline at the two ends of each run.
 // Continue below the visible waterline. The old relief grid is up to
 // 1.6 m high at the granite toe along this narrow island.
 const widths=[[-39,48.9,54.3],[-8,50.4,52],[10,51,49],[35,47.3,44.1],
   [80,40.9,32.6],[140,23.91,27.26],[149,23.8,26.99],[156,22.49,23.63],[161.56,15,15]]
 const n=lod===2?3:lod||k.eco?10:17,scale=lod===2?8:lod||k.eco?2.23:.963
 const strips=widths.reduce((s,p,i)=>i?s+ceil((p[0]-widths[i-1][0])/scale):0,0)
 const vertices=6*strips*(lod===2?2*(n+1):4+6*(n-1))
 const {face,flush}=freedomMesh(k,art,'revetment',lod===2,vertices)
 const rock=[0x65645e,0x716963,0x666360,0x736f68,0x8d887c,0x5c6260,0x535960,0x4c4b48]
 for(const s of S){
   let old
   for(let i=1;i<widths.length;i++){
     const a=widths[i-1],b=widths[i],ix=s>0?2:1,rows=ceil((b[0]-a[0])/scale)
     for(let j=i===1?0:1;j<=rows;j++){
       if(j%8===0&&lod!==2)yield
       const f=j/rows,v=a[0]+(b[0]-a[0])*f,W=a[ix]+(b[ix]-a[ix])*f
       const u=island(v),p=v<foot?gate(s*u,v,h):v<landing?promenade(v):lower(v)
       const line=[]
       for(let a=0;a<=n;a++){
          const ratio=a===0?0:a===n?1:(a+.825*(r()-.5))/n
          const x=min(u+(W-u)*ratio,W),z=v+(a&&a<n&&j&&j<rows?.743*(r()-.5)*scale:0)
          const y=max(p-.092-p*.912*ratio,h(...world(s*x,z))-.055)
          line.push([x*s,y+(a?.139+.22*r():0),z])
       }
       line.push([(W+1.21)*s,-.417,v])
       if(old)for(let t=0;t<=n;t++){
         const [a,b,c,d]=[old[t],line[t],line[t+1],old[t+1]]
         if(t===n||!t||lod===2||lod===1&&r()<.617){
           face(a,b,c,null,rock[floor(r()*7)],4,.73+r()*.36)
           face(a,c,d,null,rock[floor(r()*7)],4,.75+r()*.37)
           continue
         }
         const X=.25*(a[0]+b[0]+c[0]+d[0]),Y=.25*(a[1]+b[1]+c[1]+d[1]),Z=.25*(a[2]+b[2]+c[2]+d[2])
         const q=.062+.229*r(),toe=r()<.48
         const e=toe?a:d,f=toe?c:b
         const m=[.59*X+.41*e[0],.59*Y+.41*e[1]+q,.59*Z+.41*e[2]]
         const o=[.66*X+.34*f[0],.66*Y+.34*f[1]+q+.112*(r()-.5),.66*Z+.34*f[2]]
         const tone=rock[floor(8*r())],other=rock[floor(8*r())]
         const a1=toe?a:d,b1=toe?b:a,c1=toe?c:b,d1=toe?d:c
         face(a1,b1,m,null,tone,4,.842)
         face(b1,o,m,null,tone,4,1.06)
         face(b1,c1,o,null,other,4,.975)
         face(c1,d1,o,null,other,4,.765)
         face(d1,m,o,null,other,4,.967)
         face(d1,a1,m,null,tone,4,.841)
       }
       old=line
     }
   }
 }
 flush()
}
function* freedomGarden(k,art,lod,h){
 const draw=fn=>k.group(FDR.X,0,FDR.Z,FDR.yaw,()=>fn(k,art,lod,h))
 draw(freedomDecks)
 if(lod!==2)yield
 yield* freedomPlanting(k,art,lod,h)
 if(lod!==2)yield
 draw(freedomRoom)
 if(lod!==2)yield
 yield* freedomBank(k,art,lod,h)
}
function* district(k,b,lod,key,heights){
 const {T,box,rod,plane,group}=k,near=lod===0,far=lod===2,detail=near&&!k.eco
 if(!far&&!k.shared.isleArt){
   if(!painters.has(k))painters.set(k,fabrics(k))
   try{
     while(!k.shared.isleArt&&!painters.get(k).next().done)yield
   }catch(error){painters.delete(k);throw error}
   painters.delete(k)
   yield
 }
 const art=far?null:k.shared.isleArt,h=k.height||(()=>0)
 const panel=new T.BufferGeometry(),P=new T.Float32BufferAttribute(new Float32Array(12),3),U=new T.Float32BufferAttribute(new Float32Array(8),2),B=new T.Float32BufferAttribute(new Float32Array(12),3)
 panel.setAttribute('position',P);panel.setAttribute('uv',U);panel.setAttribute('color',B)
 panel.setIndex([0,1,2,0,2,3])
 const W=[0x975341,0xb2795e,0xcca968,0xbdab91,0x68808d,0x924d35,0xb4af9e,0x784936,0x8d5947,0x8e806b,0x64554a,0xa07560,0x84513e,0xb8ab91,0x758d98,0x5f5d54]
 const panelV=new T.Vector3()
 function quad(p,q,r,s,style,u=1,v=1,light=1){
   const sign=style<0&&style>=-rowNames.length&&u===0
   if(sign&&!art)return
   const idx=-style-1,off=sign?(idx%2)*.5:128*style,top=sign?1-floor(idx/2)*90/1024:0
   let j=0
   for(let [x,y,z]of[p,q,r,s]){
     P.setXYZ(j,x,y,z)
     U.setXY(j,sign?off+(j===1||j===2?.499:.001):off+(j===1||j===2?u-.0009:.0009),sign?top-(j<2?89:1)/1024:j<2?.0009:v-.0009)
     const t=light*(j<2?.752:1)
     B.setXYZ(j++,t,t,t)
   }
   panel.computeVertexNormals()
   k.add(panel,sign?art.labels:far?W[style]:art.walls)
 }
 function sign(x,y,z,width,i,angle=0,r=5.69){
   if(far)return
   group(x,y,z,angle,()=>{
     const a=width*.5,t=a/r
     box(0,0,-.044,width+.027,2*t+.025,.084,iron)
     quad([-a,-t,.004],[a,-t,.004],[a,t,.004],[-a,t,.004],-1-i,0)
   })
 }
 function flag(x,z,i,w=2.65,angle=0){
   if(far)return
   const y=h(x,z)
   group(x,y,z,angle,()=>{
     for(let s of S)box(s*w*.407,.846,0,.081,2.41,.081,black)
     sign(0,1.829,.127,w,i)
   })
 }
 function arch(x,y,z,a,rise,t,depth,m,n=15){
   for(let j=0;j<n;j++){
     const u=PI*(j+.5)/n,X=a*cos(u),Y=rise*sin(u)
     const l=hypot(a*sin(u),rise*cos(u))*2*sin(PI*.5/n)
     box(x+X,y+Y,z,l+.044,t,depth,j===floor(n/2)&&near?cream:m,0,0,atan2(-rise*cos(u),a*sin(u)))
   }
 }
 function vault(yawX,y,z,a,b,depth,style=12,n=20){
   // A real open barrel intrados with solid triangular spandrels.
   const t0=z-depth*.5,t1=z+depth*.5,cap=y+b+.078
   for(let i=0;i<n;i++){
     let l=i*PI/n,r=(i+1)*PI/n,x0=yawX+a*cos(l),x1=yawX+a*cos(r),y0=y+b*sin(l),y1=y+b*sin(r)
     quad([x1,y1,t0],[x0,y0,t0],[x0,y0,t1],[x1,y1,t1],style,1,max(1,round(depth/3)),.59)
     for(let v of [t0,t1])quad([x1,y1,v],[x0,y0,v],[x0,cap,v],[x1,cap,v],style,1,max(1,round((cap-y0)/3)))
   }
 }
 function cone(x,y,z,r,R,height,n,m){
   const g=new T.CylinderGeometry(R,r,height,n)
   k.add(g,m,new T.Matrix4().makeTranslation(x,y+height*.5,z));g.dispose()
 }
 function roof(x,y,z,w,d,yaw,rise,m=slate,hip=true){
   group(x,y,z,yaw,()=>{
     const a=w*.5+.14,r=d*.5+.22,hi=hip?min(a-.15,r*.946):0
     const verts=[[-a,0,-r],[a,0,-r],[a,0,r],[-a,0,r],[-a+hi,rise,0],[a-hi,rise,0]]
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute([0,4,5,0,5,1,2,5,4,2,4,3,0,3,4,1,5,2].flatMap(j=>verts[j]),3))
     k.add(g,m)
     if(!far){
       // The eave can project in front of stepped footprints. Include
       // an inward-facing underside to close all four roof planes.
       g.setIndex(Array.from({length:18},(_,i)=>17-i))
       g.computeVertexNormals()
       k.add(g,0x544e48)
       box(0,rise+.01,0,w-2*hi+.44,.124,.17,m)
       for(let s of S){
         box(0,-.084,r*s,2*a+.068,.182,.134,m)
         box(a*s,-.084,0,.103,.182,2*r,m)
         if(hip)for(let t of S)rod(s*(a-hi),rise,0,s*a,0,r*t,.083,m,4)
       }
     }
     g.dispose()
   })
 }
 function walkway(poly,style=3,offset=-.165){
   const road=k.shared.cityAssets?.road
   if(!road)return
   const points=[],normal=[],uv=[],surface=[],I=[]
   function draw(v){
     const j=points.length/3
     for(let [x,z] of v){
       points.push(x,h(x,z)+offset,z);uv.push(x,z);surface.push(style);normal.push(0,1,0)
     }
     for(let i=1;i<v.length-1;i++)I.push(j,j+i+1,j+i)
   }
   for(let f of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])){
     const poly3=f.map(j=>poly[j])
     if(!h.polygon||!poly3.some(([x,z])=>h(x,z))&&key==='colonels')draw(poly3)
     else h.polygon(poly3,draw)
   }
   const g=new T.BufferGeometry()
   for(let [name,a,n]of[['position',points,3],['normal',normal,3],['uv',uv,2],['surface',surface,1]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
   g.setIndex(I)
   const m=new T.Mesh(g,road.userData?.forSurface?.(style)||road);m.name='Island · survey lawn';m.receiveShadow=true;m.matrixAutoUpdate=false;k.parent.add(m)
 }
 function strip(x,z,X,Z,width,c,off=.038,d=.074){
   const line=(p,q)=>{
    let a=h(...p),e=h(...q),len=hypot(q[1]-p[1],q[0]-p[0])
    if(len<.009)return
    box((p[0]+q[0])/2,(a+e-d)/2+off,(p[1]+q[1])/2,hypot(len,e-a)+.013,d,width,c,-atan2(q[1]-p[1],q[0]-p[0]),0,atan2(e-a,len))
   }
   if(h.line)h.line([x,z],[X,Z],line);else line([x,z],[X,Z])
 }
 function bench(x,z,yaw){
   if(!near)return
   group(x,h(x,z),z,yaw,()=>{
     for(let s of S){
       box(s*.71,.094,0,.075,.834,.457,iron)
       box(s*.71,.631,-.224,.067,.556,.059,iron)
     }
     for(let j=0;j<4;j++)box(0,.473,.184-j*.117,1.832,.043,.108,timber)
     for(let j=0;j<3;j++)box(0,.599+.118*j,-.19,1.832,.103,.054,timber)
   })
 }
 function lantern(x,z){
   if(!near)return
   let y=h(x,z)
   rod(x,y-.24,z,x,y+3.48,z,.061,iron,6);rod(x,y-.24,z,x,y+.63,z,.107,iron,6)
   cone(x,y+3.36,z,.153,.295,.476,6,cream);cone(x,y+3.836,z,.323,.025,.247,6,iron)
 }
 // Octagonal tunnel ventilation shaft. The four deeply louvred faces
 // alternate with paired incised slots. The upper coping steps inward
 // above a sloped shoulder, leaving the top of the shafts open.
 function ventShaft(x,z,y,yaw,height){
   const r=18.83,neck=16.68,d=height-5.22,n=height-4.28,c=height-1.36,tan=2*(sqrt(2)-1)
   if(!far&&!art.stonePanels){
     const map=k.tex(512,512,g=>{
       g.fillStyle='#979798';g.fillRect(0,0,512,512)
       for(let i=0;i<12;i++)for(let j=0;j<25;j++){
         const x=round(i*512/12),y=round(j*512/25),q=round(199+sin(22*i+7*j)*4.5)
         g.fillStyle=`rgb(${q+4},${q+3},${q})`
         g.fillRect(x,y,round((i+1)*512/12)-x-.7,round((j+1)*512/25)-y-.6)
       }
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     art.stonePanels=new T.MeshLambertMaterial({map})
   }
   group(x,y,z,yaw,()=>{
     for(let j=0;j<8;j++)group(0,0,0,j*PI/4,()=>{
       const skin=(h0,h1,r0,r1)=>{
         const a=r0*tan*.5,b=r1*tan*.5
         const points=[[-a,h0,r0],[a,h0,r0],[b,h1,r1],[-b,h1,r1]]
         let q=0
         for(let [u,v,w] of points){
           P.setXYZ(q,u,v,w);U.setXY(q,.5+u/(r*tan),v/d);q++
         }
         panel.computeVertexNormals()
         k.add(panel,far?0xcccac6:art.stonePanels)
       }
       skin(-.45,d,r,r);skin(d,n,r,neck);skin(n,c+.01,neck,neck)
       // The blank bay and outer panels project ahead of the vent slits.
       const wide=j%2===0,w=wide?1.21:.71
       for(const u of wide?[-2.95,-.98,.98,2.95]:[-3.22,3.22]){
          box(u,15.72,r+.014,w,20.94,.063,soot)
          if(far)continue
          for(const s of S)box(u+s*(w+.077)/2,15.76,r+.087,.11,21.11,.19,0xd0cecb)
          if(wide){
            for(let h of [11.21,17.55,23.65])box(u,h,r+.096,w+.12,1.04,.21,0xc6c4bf)
            if(near)for(let i=0;i<53;i++)box(u,5.59+.39*i,r+.068,w,.067,.071,steel)
          }else for(let s of S)rod(u+s*.29,25.09,r+.067,u-s*.29,26.09,r+.067,.032,granite,4)
       }
       box(0,-.135,r+.11,r*tan,.88,.27,stone)
       box(0,c+.24,neck-.12,neck*tan,.53,.33,granite)
       if(!far){
          for(let i=-9;i<=9;i++)box(i*.717,c+.69,neck-.11,.301,1.35,.414,0xd4d1ca)
          if(wide){
            if(j===2||j===6)box(0,1.879,r+.018,1.96,3.315,.15,0x75888a)
            else for(let u of [-2.95,-.98,.98,2.95])box(u,1.976,r+.035,1.22,3.58,.094,iron)
          }else box(0,2.77,r+.086,5.52,1.74,.216,0xc7c2b9)
       }
       // Dark opening behind the crenellations.
       const a=neck*tan*.5
       P.setXYZ(0,-a,c-.202,neck);P.setXYZ(1,a,c-.202,neck)
       P.setXYZ(2,0,c-.202,0);P.setXYZ(3,-.001,c-.202,0)
       panel.computeVertexNormals();k.add(panel,soot)
     })
     for(let s of S){
       box(s*6.35,c-.074,0,.411,.29,29.47,granite)
       box(0,c-.074,s*6.69,29.28,.29,.419,granite)
       box(s*11.19,c-.081,0,9.56,.284,.404,cream)
       if(!far){
         for(let i of [9.59,12.73,15.76])box(s*i,c-.066,0,.335,.355,13.44,stone)
         for(let v of S){
           box(s*3.21,c-.17,v*10.12,5.83,.55,6.05,steel)
           box(s*3.22,c-.097,v*2.39,4.77,.48,4.42,slate)
         }
       }
     }
     box(0,c+.034,0,.317,.416,31,granite)
   })
 }
 // Interior court wings, brick housing rows, labs, landmark pavilions and
 // power structures share the same contour mesher. The survey outline
 // defines every wall segment, footing and roof cap, including small jogs.
 // The contagious disease group is one very long footprint. Treat
 // its narrow connecting spine as a covered way, not a bed ward with
 // the height of the tallest roof on the island. Dimensions below are
 // in the same local survey frame as the main immigration building.
 function* isolationWards(){
   const [mx,mz]=CityGeo.project(-74.039532,40.699133)
   const angle=(CityGeo.theta-44.4*CityGeo.radians)
   const blocks=[
     [-150.9,270.82,12.08,12.16,8.27],[-129.19,278.8,10.63,25.35,5.92],
     [-100.53,279.42,10.98,25.32,5.91],[-63.45,286.92,30.11,13.94,8.92],
     [-26.65,281.04,10.91,25.24,5.89],[1.84,281.57,10.92,25.11,5.97],
     [-144.65,317.51,29.81,14.49,8.96],[-115.86,311.42,10.77,25.08,5.93],
     [-87.53,312.31,10.85,25.41,6.12],[-64.11,307.75,9.31,12.66,6.28],
     [-41.82,313.09,10.69,25.33,5.96],[-13.31,313.91,10.83,25.26,5.98],
     [-146.03,223.55,13.35,32.75,9.14]
   ]
   for(const [i,[x,z,w,d,top]] of blocks.entries()){
      const [a,c]=pt(mx,mz,angle,x,z),t=angle-.022
      const tile=[0xaa593e,0x974c39,0xad5e42,0x92503e][i%4]
      group(a,0,c,t,()=>{
         // A recessed ventilation course and a slightly protruding hip
         // keep the long ward roofs distinct from the low glazed links.
         const eave=top+.37
         for(let side=0;side<4;side++)group(0,0,0,side*H,()=>{
            const width=side%2?d:w,v=(side%2?w:d)*.5,n=max(3,round(width/3.32))
            quad([-width*.5,4.18,v],[width*.5,4.18,v],[width*.5,eave,v],[-width*.5,eave,v],top>8?5:12,n,1,.97)
            if(far)return
            box(0,eave-.157,v,width+.175,.216,.342,granite)
            if(near)for(let j=0;j<n;j++){
               const u=(j+.5-n*.5)*width/n
               const span=min(1.623,width/n*.56)
               if(top>8){
                  box(u,5.017,v+.097,span+.22,.117,.233,stone)
                  box(u,eave-.558,v+.091,span+.331,.171,.232,0xb28867)
               }else{
                  box(u,5.121,v+.023,span+.14,.724,.135,granite)
                  plane(u,5.121,v+.104,span,.593,i%3?0x353839:0x605643)
                  plane(u,5.121,v+.111,.037,.584,stone)
               }
            }
         })
         roof(0,eave,0,max(w,d),min(w,d),w>d?0:H,top>8?3.76:2.63,tile)
         if(!near)return
         for(let j of S){
             const u=w>d?j*w*.266:0,v=w>d?0:j*d*.269
             const high=eave+(top>8?3.821:2.71)
             box(u,high-.216,v,.916,2.147,.971,brick)
             box(u,high+.873,v,1.112,.162,1.143,0x95846b)
             box(u,high+.992,v,.787,.122,.809,soot)
         }
      })
      if(!far)yield
   }
 }
 function lot(id,poly,height){
   if(!poly||poly.length<3)return
   if((key==='metFields'||key==='ramble')&&L.greatLawn?.shops?.(k,id,poly,lod))return
   // Keep both comfort station solids here. The formal garden supplies
   // the stepped plinths, facades and low roofs beside its raised terrace.
   if(key==='meer'&&id===1083808)return
   if(key==='meer'&&L.conservatoryGarden&&(id===1088622||id===1088629))return
   const ellis=key==='ellisWards'
   // The survey maximum is common to several linked structures. The
   // Georgian pavilions have three tall occupied floors and a tiled attic.
   if(ellis)height=({1090369:4.033,1090373:4.19,1090052:19.09,1090368:18.97,1090371:13.22,1090372:13.14})[id]??height
   const [l,t,R,B]=bbox(poly),x=(l+R)*.5,z=(t+B)*.5
   const base=h(x,z),p=poly.map(v=>v.slice())
   if(p.reduce((q,[a,c],j)=>{let [b,d]=p[(j+1)%p.length];return q+a*d-c*b},0)>0)p.reverse()
   const contour=()=>p.map(([x,z],i)=>{const [a,b]=p[(i+1)%p.length]
     return {x,z,a,b,len:hypot(a-x,b-z),yaw:-atan2(b-z,a-x)}})
   let edges=contour()
   const lead=edges.reduce((u,v)=>u.len>v.len?u:v)
   const raw=p.map(([a,b])=>local(x,z,lead.yaw,a,b))
   const [u,v,f,q]=bbox(raw),w=f-u,d=q-v
   const [X,Z]=pt(x,z,lead.yaw,(u+f)/2,(v+q)/2)
   if(id===1089249)return ventShaft(X,Z,base,lead.yaw,height)
   if(id===1086343){
     // The city polygon includes a lower service court. Trace its stepped
     // back edge into the one-storey portion only, leaving the U open.
     const start=raw.findIndex(([a,b])=>abs(a-u-24.5)<.15&&abs(b-v-27.1)<.15)
     if(start>0&&start+2<raw.length&&abs(raw[start+2][0]-u-38.7)<.16){
       const wing=[[14.23,27.08],[14.23,10.41],[38.59,10.41]].map(([a,b])=>[a+u,b+v])
       const rc=wing.map(([a,b])=>pt(x,z,lead.yaw,a,b))
       const court=[rc[0],...p.slice(start,start+3),rc[2],rc[1]]
       const y=base+3.41
       for(let j=0;j<3;j++){
         const [a,b]=court[j],[c,d]=court[j+1],len=hypot(a-c,b-d)
         quad([a,base-.42,b],[c,base-.42,d],[c,y,d],[a,y,b],1,max(1,round(len/3.2)),1,.82)
         box((a+c)/2,y+.083,(b+d)/2,len+.024,.237,.232,stone,-atan2(d-b,c-a))
       }
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(court.flatMap(([a,b])=>[a,y,b]),3))
       g.setIndex(T.ShapeUtils.triangulateShape(court.map(a=>new T.Vector2(...a)),[]).flatMap(([a,b,c])=>[a,c,b]))
       k.add(g,0x918278);g.dispose()
       p.splice(start,2,...rc);raw.splice(start,2,...wing);edges=contour()
       if(!far){
         const [a,b]=pt(x,z,lead.yaw,u+26.4,v+12.99)
         group(a,y,b,lead.yaw,()=>{
           box(0,.198,0,20.86,.423,4.29,steel)
           box(0,.447,0,21.13,.127,4.55,0xb5a796)
           for(let j of S)box(j*6.28,.849,.083,2.385,.703,1.94,granite)
         })
       }
     }
   }
   const small=height<4.05&&!ellis
   const gov=z>3000&&x>0,rand=x>500&&z< -8500,rose=x>1000&&z> -7500&&z< -4300
   const park=x<0&&z<0
   const cottage=(key==='nolan'&&x<1151&&z<3851||key==='colonels')&&height>6
   const brown=key==='colonels'||key==='ellisWards'||key==='jay'
   const house=gov&&!small&&height>6&&!['hills'].includes(key)
   const historic=house||park||key==='ellisWards'||[1083200,1083198,1089271].includes(id)
   const broad=key==='motorgate'&&id===1083211
   const mech=key==='waterWorks'||small||key==='hills'&&height<6.5
   const glassBox=key==='cornell'&&z>-5260||key==='riverwalk'&&height>30
   const shade=ellis?(id===1090368||id===1090052||id===1090373||id===1090369?5:0):mech?id%2?11:9:cottage&&!brown?2:brown?0:historic?park?5:1:broad?6:glassBox?4:rand?id%3===1?1:3:rose&&height>20?(id%2?5:6):3
   const cap=historic?(park?green:brown?slate:id%2?0x615750:0x624740):mech?0x968f84:0xb3b2ac
   const tile=key==='ellisWards'?0xb5674b:gov?[0x525660,0x696460,0x424345,0x625956][id%4]:cap
   const area=abs(p.reduce((s,[x,z],i)=>s+x*p[(i+1)%p.length][1]-z*p[(i+1)%p.length][0],0))*.5
   const archway=![1083808,1085773].includes(id)&&(wings[id]||area>w*d*.602&&max(w,d)<127)&&historic&&!small&&min(w,d)>4
   const pitch=archway?min(height*.27,min(w,d)*.26,4.66):0
   const canopy=id===1090299?2.52:0
   const y=base+height-pitch-canopy,F=max(1,round((height-pitch-canopy)/(ellis?4.62:rand||historic?3.7:3.12)))
   const topMat=cottage?cream:brown?granite:mech?steel:historic?cream:iron
   const start=height>.2?base-.26:base
   for(let {x:a,z:c,a:b,b:e,len:L,yaw} of edges){
     if(L<.003)continue
     const mid=(a+b)*.5,midZ=(c+e)*.5
     const low=min(start,h(a,c)-.31,h(b,e)-.31)
     let style=L<1.72?historic?12:13:shade
     let bays=max(1,round(L/(shade===4?4.12:historic?3.27:3.44)))
     if(mech&&L>9&&!small&&id%3!==0)style=3
     quad([a,low,c],[b,low,e],[b,y,e],[a,y,c],style,bays,F,1-.063*(id%3))
     if(far||L<1.56)continue
     const front=abs(L-lead.len)<.003&&a===lead.x&&c===lead.z
     const doorway=front&&L>2.56&&height>2.4&&!mech
     group(mid,0,midZ,yaw,()=>{
       if(L>2.85&&(near||L>9)){
         box(0,y-.104,0,L+.13,.218,.292,topMat)
         if(near)box(0,base+.25,0,L+.031,.571,.142,mech?steel:stone)
       }
       if(!near||L<3.18)return
       if(ellis&&height>9&&L>4.68){
          box(0,base+.626,.051,L+.074,.176,.292,granite)
          box(0,y-.404,.12,L+.078,.161,.314,0xb6a685)
          box(0,y-.613,.128,L+.057,.12,.247,0x8d6e5c)
          for(let t of S){
             const u=t*(L*.5-.272)
             box(u,(y+base)*.5,.075,.303,y-base-.66,.171,0x864434)
             if(detail&&L>7)for(let j=0;j<F;j++)
                box(u,base+(j+.815)*(y-base)/F,.139,.444,.225,.141,0xab8367)
          }
          for(let j=0;j<bays;j++){
             const u=(j+.5-bays*.5)*L/bays
             const width=L/bays*(shade===5?.5:.358)
             for(let f=0;f<F;f++){
                if(doorway&&f===0&&abs(u)<1.477)continue
                const dy=(y-low)/F,lintel=low+dy*(f+.867)
                box(u,lintel,.066,width+.288,.198,.178,0xbba482)
                if(detail){
                   plane(u,lintel+.035,.163,.231,.239,cream)
                   const seal=sin(u*4321.16+f*22.611+id)
                   // Boarded and slatted openings retain traces of the
                   // old sash without making the hospital look occupied.
                   if(seal>.56){
                      const H=dy*.609
                      plane(u,lintel-H*.5-.11,.057,width*.94,H,seal>.9?0x514b40:0x434844)
                      for(let q of S)plane(u,lintel-H*(.5+.318*q)-.11,.069,width*.92,.067,0x82735a)
                   }
                }
             }
          }
       }
       if(height>12&&!historic&&L>8){
         const nz=min(11,max(2,round(L/(broad?5.5:7.7))))
         for(let j=0;j<=nz;j++)box((j/nz-.5)*L,(base+y)/2,0,.176,y-base,.256,broad||glassBox?granite:stone)
         for(let j=1;j<F;j+=broad?1:3)box(0,y-(y-base)*j/F,0,L+.03,.147,.245,topMat)
       }else if(historic&&L>4.5&&height>4.5){
         box(.12-L*.5,(base+y)*.5,.06,.126,y-base,.095,steel)
         box(0,y-.32,0,L,.073,.175,topMat)
         if(L<34&&detail)for(let j=0;j<bays;j++)for(let n=0;n<F;n++){
           const mid=(j+.5-bays*.5)*L/bays
           if(doorway&&n===0&&abs(mid)<1.22)continue
           box(mid,y-(y-low)*(n+.83)/F,.069,min(1.94,L/bays*.473),.089,.177,topMat)
         }
       }
       if(!doorway)return
       const y0=h(mid,midZ),dw=min(L*.64,mech?3.22:1.52),dh=min(y-y0-.38,2.68)
       if(dh<1.8)return
       box(0,y0+dh*.5,.132,dw+.36,dh+.215,.142,topMat)
       box(0,y0+dh*.5,.218,dw,dh,.066,historic?shutter:glass)
       for(let j of S){
         box(j*dw*.241,y0+dh*.652,.257,dw*.398,dh*.535,.037,glass)
         if(detail)box(j*.082,y0+.99,.298,.034,.344,.051,brass)
       }
       box(0,y0+dh+.177,.163,dw+.62,.123,.523,cream)
       if(cottage||key==='ellisWards'){
         const pw=min(L-1.03,9.73)
         box(0,y0+.087,.653,pw,.186,1.504,stone)
         box(0,y0+2.94,.671,pw+.32,.174,1.901,slate,0,.112)
         for(let s of S){
           for(let n of [1.03,pw*.465])box(n*s,y0+1.48,1.363,.151,2.927,.151,white)
           if(detail&&pw>4.3){
             box(s*(pw*.455+1.026)/2,y0+1.058,1.341,pw*.465-1,.085,.097,cream)
             for(let a=1.22;a<pw*.465;a+=.26)box(s*a,y0+.606,1.34,.046,.817,.05,cream)
           }
         }
       }else if(height>10&&L>5)box(0,y0+dh+.264,.79,dw+1.22,.182,1.62,topMat)
     })
   }
   const v2=p.map(a=>new T.Vector2(...a)),tris=T.ShapeUtils.triangulateShape(v2,[])
   if(tris.length){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([a,c])=>[a,y,c]),3))
     g.setIndex(tris.flatMap(([a,b,c])=>[a,c,b]))
     if(gov&&pitch<=0&&!far&&art){
       const uvs=p.flatMap(([a,c])=>local(X,Z,lead.yaw,a,c).map(v=>v*.118))
       g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
       const colors=p.flatMap(()=>[.914,.844,.791])
       g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
       k.add(g,art.roofSheet)
     }else k.add(g,cap)
     g.dispose()
   }
   if(pitch>0){
     const poly=raw.map(([a,b])=>[a-u,b-v])
     const {positions,uv,caps,pots,attics}=fittedRoof(id,poly,tris,w,d,pitch)
     const [a,c]=pt(x,z,lead.yaw,u,v)
     group(a,y,c,lead.yaw,()=>{
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.BufferAttribute(positions,3))
        if(far)k.add(g,tile)
        else{
           g.setAttribute('uv',new T.BufferAttribute(uv,2))
           const tone=new T.Color(tile).multiplyScalar(3.02),colors=new Float32Array(positions.length)
           for(let i=0;i<colors.length;i+=3)tone.toArray(colors,i)
           g.setAttribute('color',new T.BufferAttribute(colors,3))
           k.add(g,art.roofSheet)
        }
        g.dispose()
        if(far)return
        for(const [[x0,z0],[x1,z1],level]of caps)
          rod(x0,level,z0,x1,level,z1,.074,tile,5)
        for(const [xx,zz,level,angle]of attics)group(xx,level,zz,angle,()=>{
          box(0,-.135,0,1.195,1.624,1.742,0xddd2bd)
          box(0,.156,.888,.772,.832,.079,glass)
          box(0,.735,0,1.368,.164,1.91,0x91a092)
          if(near){
             box(0,.135,.935,.059,.822,.046,white)
             box(0,.136,.937,.771,.051,.053,white)
          }
        })
        if(height>7)for(const [xx,zz,level]of pots){
          box(xx,level-.19,zz,.673,1.997,.767,brick)
          box(xx,level+.849,zz,.812,.112,.931,stone)
          if(near)for(const s of S)box(xx,level+.978,zz+s*.188,.268,.162,.284,soot)
        }
     })
   }else if(!far&&min(w,d)>4&&id!==1090299){
     if(gov&&near){
       for(let {x:a,z:b,len:L,yaw} of edges)if(L>2.48){
          const [u,v]=pt(a,b,yaw,L*.5,-.093)
          box(u,y+.171,v,L+.065,.341,.181,0x8b8377,yaw)
          box(u,y+.365,v,L+.083,.087,.246,0x6e6d65,yaw)
       }
       if(w>15&&d>13){
         const step=max(6.89,w/9)
         for(let u=-w*.5+4;u<w*.5-2;u+=step)for(let v=-d*.5+4;v<d*.5-2;v+=10.74){
           const [a,c]=pt(X,Z,lead.yaw,u,v)
           if(!contains(p,a,c)||!rect(2.76,2.43).every(([i,j])=>contains(p,...pt(a,c,lead.yaw,i,j))))continue
           if(hypot(a-x,c-z)<7.19)continue
           const q=sin(34*u+.7843*v+id)
           if(q<-.21)continue
           group(a,y,c,lead.yaw,()=>{
             if(q>.65){
               box(0,.306,0,3.727,.614,2.924,0x706e60)
               box(0,.679,0,3.866,.137,3.064,0xb9b9b2)
               for(let j of S)cone(j*.893,.748,0,.711,.622,.103,8,iron)
             }else{
               box(0,.134,0,2.155,.279,1.075,0x655e55)
               box(0,.306,0,2.356,.098,1.282,0x687780,0,-.133)
             }
           })
         }
       }
     }
     // The centre of the bounding box can fall on a narrow connecting
     // corridor. Require a bearing area under the whole plant enclosure.
     if(contains(p,x,z)&&rect(min(w*.105,3.5)+.15,min(3.5,d*.12)+.15)
          .every(([u,v])=>contains(p,...pt(x,z,lead.yaw,u,v)))){
       const boxH=height>24?2.37:.84
       box(x,y+boxH*.5,z,min(w*.21,7),boxH,min(7,d*.24),steel,lead.yaw)
       box(x,y+boxH+.094,z,min(w*.21,7)+.16,.168,min(7,d*.24)+.16,granite,lead.yaw)
       if(near)for(let s of S)cone(x+s*min(1.16,w*.06),y+boxH+.17,z,.39,.4,.093,8,iron)
     }
   }
   if(id===1090299){
     // Cornell Tech photovoltaic canopy follows the surveyed taper. The
     // old 40 × 99 m solar field overshot the two narrow ends by 13 m.
     const solar=new T.BufferGeometry()
     solar.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([a,c])=>[a,y+canopy,c]),3))
     solar.setIndex(tris.flatMap(([a,b,c])=>[a,c,b]))
     if(!far){
       if(!art.pv){
          const map=k.tex(256,256,g=>{
             g.fillStyle='#8b98a2';g.fillRect(0,0,256,256)
             for(let i=0;i<4;i++)for(let j=0;j<8;j++){
                g.fillStyle=['#303d53','#263447','#344459','#263648'][(i*7+j)%4]
                g.fillRect(i*64+1,j*32+1,62,30)
                g.fillStyle='#657183'
                for(let t=1;t<8;t++)g.fillRect(i*64+t*8,j*32+1,.47,30)
             }
          })
          map.wrapS=map.wrapT=T.RepeatWrapping
          art.pv=new T.MeshStandardMaterial({map,roughness:.37,metalness:.21,side:T.DoubleSide})
       }
       solar.setAttribute('uv',new T.Float32BufferAttribute(raw.flatMap(([a,b])=>[a*.13,b*.13]),2))
       k.add(solar,art.pv)
     }else k.add(solar,0x29384a)
     solar.dispose()
     for(const {x:a,z:c,a:b,b:e,len:L,yaw} of edges){
       if(L<.01)continue
       box((a+b)/2,y+canopy-.18,(c+e)/2,L+.028,.372,.155,black,yaw)
       const n=max(1,ceil(L/7))
       for(let i=0;i<n;i++){
         const [xx,zz]=pt(a,c,yaw,L*(i+.5)/n,-.065)
         box(xx,y+1.086,zz,.254,2.192,.254,steel,yaw)
       }
     }
   }
 }
 function castle(){
   const X=500.36,Z=3608.13,y=h(X,Z),half=PI/32
   group(X,y,Z,C,()=>{
     cone(0,-.13,0,19.23,19.23,.174,48,0x958a78)
     const n=32
     function ringWall(x0,x1,z,y0,y1,style,inside){
       let a=inside?x1:x0,b=inside?x0:x1
       quad([a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z],style,max(1,round(abs(a-b)/4)),max(1,round((y1-y0)/2.61)))
     }
     for(let i=0;i<n;i++){
       const a=i*tau/n
       group(0,0,0,H+a,()=>{
         const o=30.63,r=18.87,dx=o*Math.tan(half),dz=r*Math.tan(half),gate=i===0
         if(!gate){
          ringWall(-dx,dx,o,-.35,14.36,8,false)
          ringWall(-dz,dz,r,-.35,14.36,i%4===2?13:12,true)
         }else{
          ringWall(-dx,dx,o,4.17,14.36,8,false)
          ringWall(-dz,dz,r,4.17,14.36,12,true)
          for(let s of S)box(s*2.59,2,24.37,.583,4.33,11.9,sand)
         }
         quad([-dx,14.36,o],[dx,14.36,o],[dz,14.36,r],[-dz,14.36,r],15,1,3)
         box(0,14.54,o,2*dx+.06,.62,.62,stone)
         if(far)return
         for(let Y of [4.76,9.39,13.84])box(0,Y,o,2*dx+.063,.182,.324,Y===13.84?granite:0x7d4330)
         for(let j=0;j<3;j++){
           if(!j&&gate)continue
           const cy=2.21+4.47*j
           box(0,cy,o+.105,1.736,1.83,.309,0x78402d)
           box(0,cy,o+.265,1.426,1.47,.024,0x171d1d)
           box(0,cy-.795,o+.254,1.711,.138,.254,stone)
           const w=j===0?1.51:2.26
           box(0,cy-.37,r-.086,w+.38,2.39,.143,granite)
           box(0,cy-.37,r-.18,w,2.23,.15,black)
           if(near){
             for(let u of S)box(u*w*.495,cy-.37,r-.279,.072,2.24,.12,iron)
             for(let t=0;t<7;t++)box(w*(t-3)/7,cy-.37,r-.295,.043,2.24,.039,steel)
             for(let t of S)box(0,cy-.37+.39*t,r-.292,w,.062,.048,steel)
             if(detail)for(let k=-3;k<=3;k++)box(.169*k,cy,o+.291,.04,1.49,.062,iron)
           }
         }
         if(!gate){
          box(0,4.47,r-.402,2*dz+.17,.239,1.08,granite)
          box(0,9.19,r-.365,2*dz+.17,.239,.92,granite)
         }
       })
     }
     for(let i of [-2,9,17,24]){
       const a=i*tau/n
       cone(18.1*cos(a),-.1,-18.1*sin(a),1.185,1.154,14.98,near?16:8,brick)
     }
     if(!far){
       for(let i=0;i<16;i++)group(0,0,0,i*tau/16,()=>{
         box(10.75,.052,0,14.9,.014,.048,0x837965)
         for(let j=0;j<3;j++)group(0,0,0,j*tau/48,()=>{
           box(16.39,.063,0,.184,.024,2.159,granite)
           box(4.96,.061,0,.087,.018,.653,0x82785e)
         })
       })
       // West stair, upper gallery posts, courtyard wall lights and drain lines.
       group(-16,.044,0,H,()=>{
         for(let i=0;i<24;i++){
           box(-4.7+i*.314,.089+.18*i,-.55,.316,.181,1.119,iron)
           if(i%2===0)box(-4.7+i*.314,.645+.18*i,.004,.052,1.016,.044,iron)
         }
         for(let s of S)rod(-4.7,1.19,s*.54-.55,2.91,5.563,s*.54-.55,.048,iron,5)
       })
       for(let i=1;i<16;i++)group(0,0,0,H+i*tau/16,()=>{
         box(1.79,6.621,18.57,.098,13.273,.136,iron)
         if(i%2===1){
           box(-1.594,2.711,18.264,.286,.39,.26,cream)
           box(-1.594,2.994,18.264,.38,.181,.333,iron)
         }
       })
       group(0,0,0,H,()=>{
         for(let side of S){
           box(side*3.284,2.77,33.238,1.863,5.824,10.73,0x93543b)
           box(side*3.284,5.82,33.238,2.143,.261,10.973,granite)
           box(side*2.587,1.361,38.616,.522,2.81,.243,cream)
           quad([side*4.192,-.33,38.615],[side*2.833,-.33,38.615],[side*2.833,5.802,38.615],[side*4.192,5.802,38.615],8,1,3,.927)
           if(near){
             for(let i=0;i<7;i++)box(side*2.594,.151+i*.392,38.703,.557,.38,.135,i%3?granite:cream)
             box(side*2.584,2.829,38.728,.748,.187,.313,stone)
             box(side*3.544,2.548,38.734,.229,.337,.276,iron)
             box(side*3.544,2.835,38.824,.273,.39,.221,cream)
             box(side*3.544,3.069,38.823,.326,.131,.283,iron)
           }
         }
         box(0,5.195,33.235,6.32,1.36,10.72,0x88523d)
         vault(0,2.695,34.597,2.302,1.65,8.153,8,16)
         arch(0,2.74,38.73,2.573,1.79,.463,.347,granite,13)
         sign(0,5.281,38.871,3.92,0)
         box(0,-.23,29.391,4.82,.548,20.368,stone)
       })
       for(let i=0;i<5;i++)rod(-1,.058,-1+i*.11,-1,1.36,-1+i*.11,.043,iron,6)
       cone(-1,.044,0,1.87,1.74,.37,16,granite)
       cone(-1,.413,0,1.698,1.73,.094,16,iron)
       for(let i of S){
         box(-9,.42,i*7.52,3.59,.149,.79,timber)
         for(let s of S)box(-9+s*1.34,.224,i*7.52,.141,.438,.65,iron)
       }
     }
   })
   if(!far){
     strip(537.34,3611.32,545,3612.08,4.72,stone,.023,.473)
     for(let i=1;i<9;i++)strip(537.77+i*.789,3609.17+i*.085,537.53+i*.789,3613.72+i*.085,.024,0x716451,.037)
   }
 }
 function hallBlock(x,z,w,d,yaw,height,pitch,kind,omit=false){
   group(x,0,z,yaw,()=>{
     const a=w/2,b=d/2,t=height-pitch
     for(let [yaw,l,r]of[[0,a,b],[PI,a,b],[H,b,a],[-H,b,a]]){
       group(0,0,0,yaw,()=>{
         if(!omit||yaw===0||yaw===PI)quad([-l,-.26,r],[l,-.26,r],[l,t,r],[-l,t,r],kind,max(1,round(l*.55)),max(1,round(t/3.9)))
         if(far)return
         box(0,.367,r,2*l+.082,1.026,.119,stone)
         box(0,t-.185,r,l*2+.37,.385,.447,cream)
         for(let j=1;j<round(t/3.93);j++)box(0,t*j/round(t/3.93),r,l*2,.137,.15,granite)
         if(near&&l>11)for(let j=-l+.39;j<l;j+=11.8){
           box(j,t*.5,r,.122,t,.121,iron)
           box(j,t-.66,r,.323,.224,.171,cream)
         }
       })
     }
     roof(0,t,0,w,d,0,pitch,slate)
     if(!far)for(let j=-a+5.48;j<a-2;j+=13.95){
       box(j,t+pitch*.78,0,.914,pitch*.53+1.33,.85,brick)
       box(j,height+.685,0,1.063,.117,1.02,stone)
     }
   })
 }
 function fort(){
   const X=827.4,Z=3593.9,y=h(X,Z)
   group(X,y,Z,J,()=>{
    for(let i=1;i<star.length;i++){
      let [x,z]=star[i-1],[u,v]=star[i],l=hypot(x-u,z-v)
      group((x+u)/2,0,(z+v)/2,-atan2(v-z,u-x),()=>{
        box(0,1.766,0,l+1.34,4.45,1.84,0x68645b)
        quad([-l*.5,-.38,-.926],[l*.5,-.38,-.926],[l*.5,3.82,-.926],[-l*.5,3.82,-.926],9,round(l/4),1)
        box(0,4.39,0,l+1.21,1.16,1.55,brick)
        box(0,5.028,0,l+1.37,.124,1.68,pea)
        if(!far)box(0,3.77,0,l+1.61,.218,1.992,granite)
      })
    }
    for(let s of S){
      hallBlock(.55,.67+31.39*s,58.35,10.39,0,10.34,2.699,1)
      hallBlock(31.84,.543+12.97*s,20.874,10.13,H,10.41,2.744,1)
    }
    hallBlock(-30.411,.55,60.773,10.333,H,10.55,2.876,1)
    box(0,.005,0,52.591,.11,51.129,0x949266)
    box(0,.063,.5,52.48,.018,4.107,0xa69679)
    box(.2,.065,0,4.34,.021,51.66,0xa69679)
    box(45.894,-.04,.545,42.28,.2,4.958,0x998e7a)
    group(0,0,.55,H,()=>{
      for(let s of S){
        box(3.853*s,3.72,42.05,3.38,7.869,5.28,sand)
        box(4.72*s,3.94,44.758,.668,7.388,.472,0x89573b)
        box(2.472*s,1.371,44.731,.65,2.913,.535,0x865633)
      }
      box(0,6.142,42,11.08,3.038,5.49,sand)
      box(0,7.765,42,11.867,.511,6.286,0x845035)
      box(0,8.078,42,12.433,.239,6.658,brick)
      box(0,6.366,33.25,5.65,4.608,12.44,brick)
      if(far)return
      vault(0,2.754,35.477,2.188,1.346,18.41,8,16)
      arch(0,2.813,44.823,2.443,1.773,.48,.573,0x74422f)
      arch(0,3.577,44.829,3.741,3.06,.216,.371,0x865439)
      for(let side of S){
        for(let l=0;l<9;l++)box(side*(.651+.159*l),8.437+.127*l,42,.441,.553,.51,sand,0,0,side*.68)
        for(let a=0;a<5;a++)rod(.23*side,8.133,42.34,side*(.84+.37*a),9.061-.15*a,42.1,.084,brass,6)
        for(let j=0;j<=8;j++)box(side*2.31,.495,45+j*2.65,.073,1.24,.073,black)
        for(let j of [.49,.77,1.075])box(side*2.31,j,55.57,.069,.066,21.271,iron)
      }
      cone(0,8.061,43.875,.705,.341,1.572,9,sand)
      for(let a of [-1,1]){
        for(let i=0;i<7;i++)box(a*(.421+i*.172),9.066+i*.12,43.782,.236,1.213,.26,0x925435,0,0,-.645*a)
        for(let j=0;j<8;j++)box(a*4.715,.691+j*.906,45.011,.771,.13,.084,sand)
      }
      k.sphere(0,9.63,43.816,.348,.32,.354,sand)
      for(let j=0;j<38;j++)box(0,.068,45+j*.555,4.523,.019,.047,0x6e675d)
      for(let s of S)for(let j=0;j<38;j++)box(s*2.29,.543,45.31+j*.552,.039,.942,.037,black)
      for(let a of S)quad([a*2.244,.01,44.812],[a*4.472,.01,44.812],[a*4.472,6.71,44.812],[a*2.244,6.71,44.812],8,1,2,.91)
      sign(0,5.456,45.03,2.731,1)
    })
    if(!far){
      for(let i=0;i<4;i++)group(0,0,0,i*H,()=>{
        for(let z of [5.62,16.71,-7.385,-17.95]){
          box(z,1.474,25.352,1.381,2.772,.183,shutter)
          box(z,1.843,25.232,1.049,.77,.052,glass)
          box(z,.188,24.858,1.789,.313,.851,granite)
        }
        box(0,3.595,24.226,45.7,.367,2.6,cream)
        box(0,6.942,24.226,45.7,.231,2.6,cream)
        for(let j=-7;j<=7;j++)box(j*3.021,.155+3.351,23.099,.173,7.17,.173,white)
        for(let j of [4.701,4.194])box(0,j,23.111,42.66,.078,.078,white)
        if(detail)for(let j=-110;j<=110;j++)box(j*.192,4.206,23.104,.039,.975,.039,cream)
      })
      rod(6,.04,5,6,16.4,5,.059,white,8)
      for(let j=0;j<13;j++)box(7.5,16.1-.128*j,5,2.99,.128,.035,j%2?white:0xa2292a)
      box(6.607,15.711,5.01,1.25,.907,.06,0x2e405e)
    }
   })
 }
 function liggett(){
   group(745,h(745,3870),3870,F,()=>{
     for(let s of S){
       hallBlock(1.8+73.328*s,-1,136.28,15.71,0,21.76,6.16,5)
       hallBlock(1.8+145.22*s,36.17,95.3,17.37,H,21.25,5.673,5)
       if(!far)for(let x of [46,86,116,143])hallBlock(1.8+s*x,6.35,10.37,12.73,0,19.7,4.899,5)
     }
     hallBlock(86.11,48.5,73.01,17.16,H,21.24,5.74,5)
     group(1.8,0,0,0,()=>{
       box(0,-.064,0,11.1,.246,35.5,stone)
       box(0,14.37,0,18.66,4.921,15.816,brick)
       if(!far)vault(0,6.278,1.817,4.879,5.739,32.994,12,23)
       roof(0,16.688,0,18.77,16.24,0,5.5,slate)
       for(let z of [-12.34,15.96])group(0,0,z,z<0?PI:0,()=>{
         for(let s of S){
           box(s*7.641,6.67,0,5.426,13.86,4.716,brick)
           box(s*7.641,.436,0,5.643,1.168,5.086,granite)
           box(s*7.64,6.283,2.44,5.72,.316,.467,cream)
           if(!far)for(let j=0;j<13;j++)for(let side of S)
             box(s*7.641+side*2.233,.815+j*.912,2.401,.883,.456,.167,cream)
         }
         box(0,13.312,0,20.682,2.69,4.733,brick)
         box(0,14.76,0,21.267,.44,5.054,cream)
         if(!far){
           for(let j=0;j<21;j++){
             const a=(j+.5)*PI/21
             box(5.725*cos(a),6.269+6.039*sin(a),2.527,.863,j%2===0?1.512:1.137,.427,j%2?0x984834:0xdabaab,0,0,atan2(-6.039*cos(a),5.725*sin(a)))
           }
           for(let s of S){
             quad([s*4.927,-.28,2.379],[s*10.32,-.28,2.379],[s*10.32,13.946,2.379],[s*4.927,13.946,2.379],12,2,4)
             box(s*9.907,6.92,2.46,.518,13.971,.53,brick)
             box(s*9.907,13.815,2.536,.986,.471,.83,stone)
             for(let j=0;j<9;j++)box(s*(j+.38),14.084,2.447,.258,.28,.251,cream)
           }
           box(0,14.463,2.471,20.893,.151,.338,granite)
           for(let i=0;i<12;i++)box(0,15+i*.27,0,19.623*(1-i/12),.272,4.785,brick)
           for(let s of S)box(s*5.07,16.775,0,10.94,.47,5.28,cream,0,0,-s*.321)
         }
       })
       for(let s of S)box(s*5.117,5.756,0,.595,11.925,30.842,brick)
       cone(0,21,0,2.119,2.119,4.682,8,white)
       cone(0,25.682,0,2.356,.686,1.93,8,cream)
       if(!far){
         for(let j=0;j<8;j++)group(0,0,0,j*PI/4,()=>{
           for(let l=0;l<12;l++)box(0,22.345+l*.201,2.036,1.164,.104,.109,stone)
         })
         rod(0,27.61,0,0,29.61,0,.052,brass,6)
         sign(0,13.354,-14.816,4.26,2,PI)
         for(let s of S)for(let j=-2;j<=2;j++){
           box(s*4.559,4.812,1.73+j*6.109,.392,.82,.46,stone)
           box(s*4.559,5.247,1.73+j*6.109,.46,.19,.58,iron)
         }
       }
     })
   })
 }
 // Consecutive surfaces on slopes share the survey's triangles. Preserve
 // the road profile along the flat track and at both ends of the fields.
 const vertices=[],normals=[],tints=[],indices=[],pigment=new T.Color()
 function patch(poly,off,color){
   pigment.set(color)
   function cell(p){
     if(p.length<3)return
     const base=vertices.length/3,first=p[0],q=p[1],r=p[2]
     const forward=(q[0]-first[0])*(r[1]-first[1])<(q[1]-first[1])*(r[0]-first[0])
     for(let [x,z]of p){
       vertices.push(x,h(x,z)+off,z);tints.push(pigment.r,pigment.g,pigment.b);normals.push(0,1,0)
     }
     for(let j=1;j<p.length-1;j++)indices.push(base,base+j+(forward?0:1),base+j+(forward?1:0))
   }
   if(h.polygon)h.polygon(poly,cell);else cell(poly)
 }
 function flush(){
   if(!indices.length)return
   const g=new T.BufferGeometry()
   for(let [s,p] of [['position',vertices],['color',tints],['normal',normals]])g.setAttribute(s,new T.Float32BufferAttribute(p,3))
   g.setIndex(indices)
   const m=new T.Mesh(g,art?.surface||k.pigments);m.name='Island · fields';m.matrixAutoUpdate=false;m.receiveShadow=true;k.parent.add(m)
 }
 function lamps(x,z,yaw,height=24){
   const y=h(x,z)
   group(x,y,z,yaw,()=>{
     cone(0,-.4,0,.245,.151,height,7,steel)
     box(0,height-.183,0,3.688,1.389,.31,iron,0,.38)
     if(!far)for(let j=0;j<6;j++)for(let i of S){
       box((j-2.5)*.601,height-.183+.31*i,.182-.102*i,.503,.47,.159,cream,0,.38)
     }
   })
 }
 function goal(x,z,a,w){
   const y=h(x,z)+.063
   group(x,y,z,a,()=>{
     for(let s of S){
       box(w*s,1.191,0,.095,2.478,.095,white)
       rod(w*s,0,-1.85,w*s,2.317,-.36,.048,steel,5)
       rod(w*s,2.317,-.36,w*s,2.317,0,.048,steel,5)
     }
     box(0,2.411,0,2*w,.089,.091,white)
     if(detail){
       for(let j=-w;j<w;j+=.275)rod(j,.141,-1.721,j,2.309,-.33,.009,cream,3)
       for(let j=0;j<10;j++)box(0,.146+.221*j,-1.72+.141*j,2*w,.018,.013,cream)
     }
   })
 }
 function track(X,Z,yaw){
   const loc=(u,v)=>pt(X,Z,yaw,u,v)
   const mark=(u,v,w,d,c,off)=>patch(rect(w*.5,d*.5).map(([a,b])=>loc(u+a,v+b)),off,c)
   const radius=36.48,L=42.29,width=1.22,run=0x337694
   function arc(inner,outer,c,off){
     const n=far?12:near?38:24
     for(let s of S){
       mark(s*(inner+outer)/2,0,outer-inner,L*2,c,off)
       const a=(i,r)=>loc(s*r*cos(PI*i/n),s*(L+r*sin(PI*i/n)))
       for(let j=0;j<n;j++)patch([a(j,inner),a(j,outer),a(j+1,outer),a(j+1,inner)],off,c)
     }
   }
   arc(radius,radius+8*width,run,.036)
   arc(.06,radius,0x568344,.033)
   mark(0,0,.154,L*2,0x527b45,.035)
   for(let j=0;j<12;j++)mark(0,(j-5.5)*8.18,65,8.18,j%2?0x577d43:0x508047,.051)
   if(far)return
   for(let i=0;i<=8;i+=near?1:4)arc(radius+i*width-.032,radius+i*width+.032,0xe5e2cd,.063)
   const W=32.47
   for(let s of S){
     mark(s*W,0,.15,98,white,.066);mark(0,s*49,2*W,.15,white,.066)
     {
       mark(0,s*32.5,40.3,.156,white,.066)
       for(let q of S)mark(q*20.15,s*40.73,.158,16.53,white,.066)
       goal(...loc(0,s*49),yaw+(s>0?PI:0),3.658)
     }
   }
   mark(0,0,2*W,.16,white,.068)
   for(let i=0;i<42;i++){
     let p=a=>loc(9.15*cos(a),9.15*sin(a))
     strip(...p(i*tau/42),...p((i+1)*tau/42),.171,white,.073)
   }
 }
 // Little Hell Gate salt marsh and its outlet. The 74 vertices are from
 // the same Manhattan shoreline as sources/surfaces.cjs, simplified at
 // .26 m. Vegetation and rock locations are an interpretation of RIPA's
 // waterfront photos. Stay on the river side of the actual top of bank.
 function tidalInlet(){
   if(far||!k.ponds?.bankMaterial)return
   const path=[[1079.46,-9696.12],[1086.94,-9703.99],[1132.64,-9714.34],[1183.12,-9745.02],[1216.49,-9763.48],[1237.9,-9770.05],[1258.05,-9777.53],[1269.65,-9785.11],[1278.1,-9795.42],[1275.31,-9806.32],[1268.57,-9816.34],[1263.09,-9821.7],[1257.59,-9829.78],[1255.64,-9839.78],[1250.14,-9847.86],[1236.72,-9858.73],[1225.77,-9869.46],[1220.96,-9875.93],[1215.24,-9884.89],[1204.77,-9883.66],[1190.34,-9879.56],[1180.97,-9877.67],[1177.66,-9879.65],[1179.22,-9885.76],[1197.02,-9894.74],[1208.32,-9897.86],[1222.12,-9910.43],[1234.84,-9916.16],[1246.09,-9918.74],[1249.6,-9920.81],[1248.07,-9924.27],[1243.66,-9926.91],[1203.52,-9901.63],[1181.7,-9895.2],[1168.02,-9885.11],[1161.34,-9878.46],[1169.73,-9871.2],[1176.57,-9870.11],[1180.77,-9873.14],[1187.1,-9874.45],[1203.69,-9870.37],[1215.78,-9857.29],[1230.12,-9832.69],[1232.5,-9816.14],[1233.39,-9805.12],[1230.43,-9797.57],[1221.37,-9790.28],[1211.17,-9786.48],[1202.31,-9782.18],[1196.98,-9778.77],[1189.26,-9775.89],[1186.71,-9771.87],[1181.38,-9768.46],[1175.43,-9766.02],[1171.44,-9762.1],[1169.49,-9756.08],[1160.61,-9750.74],[1154.38,-9746.07],[1146.08,-9738.54],[1139.26,-9735.92],[1136.09,-9737.05],[1131.25,-9741.9],[1129.33,-9747.53],[1130.55,-9782.23],[1129.63,-9796.43],[1131.01,-9834.6],[1134.37,-9843.11],[1133.02,-9860.44],[1081.6,-9836.49],[1059.29,-9840.15],[1028.65,-9846.23],[987.96,-9897.91],[981.12,-9909.76],[978.37,-9916.03]]
   const mat=k.ponds.bankMaterial(),P=[],U=[],L=[],I=[],edge=[]
   let seed=18591
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const sea=-.42,sparse=k.eco||!near
   function put(x,y,z,x0=-.5,y0=0,u=0,v=0){
     P.push(x,y,z);U.push(u,v);L.push(x0,y0)
   }
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,len=hypot(dx,dz)
     const n=ceil(len/(sparse?3.1:1.93)),nx=dz/len,nz=-dx/len
     for(let j=0;j<n;j++){
       const f=j/n,X=x+f*dx,Z=z+f*dz
       edge.push({x:X,z:Z,nx,nz,segment:i+74,crest:h(X,Z)-.089})
     }
     if(i===path.length-1)edge.push({x:a,z:b,nx,nz,segment:i+74,crest:h(a,b)-.089})
   }
   for(let i=0;i<edge.length;i++){
     const a=edge[i],b=i?edge[i-1]:a
     const {x,z,nx,nz,crest,segment}=a
     const t=max(.97,1+nx*b.nx+nz*b.nz)
     const xx=(nx+b.nx)/t,zz=(nz+b.nz)/t
     const col=.54*sin(x*.397+z*.151)+.23*sin(z*1.42-x*.68)+.227*cos(x*.071-z*.862)
     const high=max(.24,crest-sea)
     const marsh=segment>83&&segment<138
     const width=marsh?min(2.15,.65+high*.623+.376*col):min(2.81,.46+high*.83+.16*col)
     a.width=width;a.marsh=marsh;a.col=col;a.start=P.length/3
     put(x-xx*.113,crest-.27,z-zz*.113,-.5,.05)
     put(x+xx*.133,crest+.092+.076*col,z+zz*.133,-.5,.146)
     put(x+xx*width*.488,crest-.67*high,z+zz*width*.488,-.5,.367)
     put(x+xx*width,sea+.031+.096*col,z+zz*width,-.5,.797)
     put(x+xx*(width+.313),sea-.42,z+zz*(width+.313),-.5,1)
     if(i)for(let j=0;j<4;j++){
       const q=a.start+j,r=b.start+j
       I.push(q,r,q+1,r,r+1,q+1)
     }
   }
   // The exposed reach is lined with tilted angular rock. Small groups
   // sit lower on the wet apron with a common dark algae band at datum.
   function rock(x,y,z,nx,nz,r){
     const first=P.length/3,tone=-2-rand(),n=5,angle=rand()*.84
     for(let j=0;j<n;j++){
       const q=tau/n*(j+.35*rand())+angle
       const dx=r*(.747+.542*rand())*cos(q),dz=r*(.873+.591*rand())*sin(q)
       const cap=.47+.412*rand(),rise=r*(.142+.553*rand())-.31*dx
       put(x+dx*nx+dz*nz,y-r*.69,z+dx*nz-dz*nx,tone,y-r*.69-sea)
       put(x+cap*(dx*nx+dz*nz),y+rise,z+cap*(dx*nz-dz*nx),tone,rise+y-sea)
     }
     put(x,y+.625*r,z,tone,y+.625*r-sea)
     for(let j=0;j<n;j++){
       const a=first+2*j,b=first+2*((j+1)%n)
       I.push(a,b,a+1,a+1,b,b+1,a+1,b+1,first+2*n)
     }
   }
   for(let i=1;i<edge.length;i++){
     const a=edge[i-1],b=edge[i]
     const {nx,nz,col,marsh}=a,len=hypot(a.x-b.x,a.z-b.z)
     const count=ceil(len*(sparse?.7:1.39))
     for(let j=0;j<count;j++){
       const f=(j+.11+.761*rand())/count,w=a.width+(b.width-a.width)*f
       const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,crest=a.crest+(b.crest-a.crest)*f
       if(!marsh||col<-.42&&rand()<.31){
         const r=.328+.476*rand(),t=.238+.684*rand()
         const off=w*t,y=sea+(crest-sea)*max(.0,t<.488?1-.67*t/.488:.33*(1-t)/.512)
         rock(x+nx*off,y,z+nz*off,nx,nz,r)
         if(!marsh&&!sparse&&rand()>.37)rock(x+nx*w,sea+.147,z+nz*w,nx,nz,.239+.383*rand())
       }
       if(!marsh&&rand()<.659||marsh&&col<-.69&&rand()<.712)continue
       const high=marsh?.9+.56*rand()+.43*col:.56+.46*rand()
       const n=marsh&&!sparse?3:1
       for(let t=0;t<n;t++){
         const fraction=(t+.33+.48*rand())/n,off=.121+.844*w*fraction
         const X=x+nx*off,Z=z+nz*off
         const size=high*(.774+.319*rand()),type=rand()<.56?1:rand()<.73?3:2
         const y=sea+(crest-sea)*max(.0,fraction<.488?1-.67*fraction/.488:.33*(1-fraction)/.512)-.19
         for(let u=0;u<2;u++){
           const start=P.length/3,angle=1.57*u+.41*rand(),radius=size*.499+.18
           const dx=radius*cos(angle),dz=radius*sin(angle),color=2.7+.48*rand()
           for(let [side,q] of [[-1,0],[1,0],[1,1],[-1,1]]){
             const rise=q*size*(1+.111*side)
             put(X+dx*side+q*dz*.21,y+rise,Z+dz*side-q*dx*.21,color,rise,
               .5*(type%2+.5+side*.48),.5*(1-(type>>1)+.025+.95*q))
           }
           I.push(start,start+1,start+2,start,start+2,start+3)
         }
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   g.setAttribute('leaf',new T.Float32BufferAttribute(L,2));g.setIndex(I);g.computeBoundingSphere()
   const m=new T.Mesh(g,mat)
   m.matrixAutoUpdate=false;m.receiveShadow=true
   m.name='Little Hell Gate / cordgrass and riprap'
   k.parent.add(m)
 }
 function stadium(){
   tidalInlet()
   const x=1174,z=-10062
   track(x,z,A)
   const Y=h(x,z)
   group(x,Y,z,A,()=>{
     box(83.59,5.2,0,9.5,12.07,108.42,stone)
     box(83.62,11.41,0,10.153,.69,108.927,slate)
     if(!far){
       quad([88.52,1,54],[88.52,1,-54],[88.52,11.21,-54],[88.52,11.21,54],6,26,3)
       for(let i=0;i<=12;i++)box(89,5.176,(i-6)*8.979,1.28,12.071,.383,cream)
       sign(89.92,7.37,0,12.695,7,H)
     }
     for(let j=0;j<22;j++){
       const v=59+(j+.5)*19/22,top=(j+1)*.38+.066
       box(v,top/2-.259,0,.87,top+.518,108,granite)
       if(far)continue
       // Half-treads in eight aisles span the seat risers.
       if(near)for(let a=0;a<8;a++)box(v-19*3/88,top-.285,(a-3.5)*12,.432,.19,1.582,stone)
       for(let a=0;a<9;a++){
         const z=(a-4)*12
         box(v+.11,top+.299,z,.459,.076,10.351,0x245bab)
         box(v+.32,top+.467,z,.096,.47,10.351,j%5?0x266dc2:0x255a96)
         if(detail)for(let i=-8;i<=8;i++)box(v+.26,top+.513,z+i*.612,.169,.403,.047,0x194985)
       }
     }
     for(let s of S)box(69,4.19,s*54.16,20,8.7,.409,stone)
     box(69.52,18.73,0,28.97,.527,112.5,green,0,0,-.066)
     box(69.52,19.048,0,29,.154,112.7,0xc0c7c3,0,0,-.066)
     for(let j=0;j<=12;j++){
       const m=(j-6)*9.128
       box(79,12.8,m,.434,11.4,.437,green)
       if(far)continue
       box(69.38,17.918,m,27.947,.477,.373,green,0,0,-.066)
       rod(79,20.554,m,55.25,19.652,m,.055,steel,4)
       rod(78.92,16.92,m,65.23,18.284,m,.079,green,5)
     }
     if(far)return
     sign(54.734,20.652,0,19.865,7,-H,9.31)
     for(let j=-6;j<=6;j++)box(56.8,.678,j*8.9,.134,1.64,.134,steel)
     box(56.8,1.394,0,.088,.086,108.54,steel)
     for(let s of S){
       box(50,2.69,s*48,2.465,.215,7.247,copper)
       for(let q of S)box(50,1.352,s*48+q*3.2,.123,2.735,.123,iron)
     }
   })
   for(let s of S)for(let t of S)lamps(...pt(x,z,A,s*51.44,t*63.22),-H*s)
   flag(1271,-9994,8,3.86,H);flag(1131,-10148,7,3.41,PI)
 }

 if(!far){
   const pitches={
     icahn:[[1192.7,-10202.3,1.5543,61.3,109.9]],
     wards:[[1373.8,-9634,-0.0125,59.2,91.6],[1389.1,-9550.1,4.6957,59.5,91.6]],
     meadow:[[1118.9,-8802.6,-3.0933,59.5,91.6],[1114.1,-8903.1,3.1894,59.4,91.3],[1018.4,-8934.8,1.6173,59.5,91.4],[1041.7,-8827.4,3.1964,67.3,109.9],[1194.7,-8811.1,0.0443,61.4,94.8],[1279.1,-8829,-1.5186,60.1,92.4]],
     eastFields:[[1536,-9044.3,-0.4886,67.2,109.7],[1809.2,-9188.6,2.739,64.5,98.1],[1574.4,-8888,-0.4932,59.1,91.4],[1708,-8939.9,-0.4909,67,109.8],[1656.7,-8862.2,1.0789,59.3,91.5],[1610,-8969.5,4.2224,67.1,109.7]]
   }
   for(let [x,z,a,W,D] of pitches[key]||[]){
     yield
     const loc=(u,v)=>pt(x,z,a,u,v)
     const mark=(u,v,w,d,c,o)=>patch(rect(w*.5,d*.5).map(([p,q])=>loc(u+p,v+q)),o,c)
     const stripe= D/12
     for(let i=0;i<12;i++)mark(0,(i-5.5)*stripe,W+.13,stripe,i%2?0x71a268:0x67995e,.082)
     const w=W*.5,d=D*.5
     const edge=0xe5e8d1
     mark(0,0,W,.158,edge,.107)
     for(let s of S){
       mark(w*s,0,.16,D,edge,.107)
       mark(0,d*s,W,.16,edge,.107)
       goal(...loc(0,s*(d-.14)),a+(s>0?PI:0),3.658)
       if(near)for(let [u,v]of [[20.15,16.5],[9.16,5.5]]){
         mark(0,s*(d-v),2*u,.156,edge,.107)
         for(let t of S)mark(t*u,s*(d-v*.5),.146,v,edge,.107)
       }
     }
     if(near)for(let i=0;i<30;i++){
       let p=(j,r)=>loc(r*cos(j*tau/30),r*sin(j*tau/30))
       patch([p(i,9.22),p(i+1,9.22),p(i+1,9.06),p(i,9.06)],.089,edge)
     }
   }
 }
 if(near){
   const seats={
     colonels:[[662.25,3688,PI],[675.75,3674.25,PI],[759.75,3779.75,PI],[831.5,3829.75,H]],
     nolan:[[1078,3598.25,H],[1054,3679.5,0]],
     soissons:[[779,3442.5,PI]],wards:[[979,-9399.25,PI]]
   }
   for(let [x,z,a] of seats[key]||[]){
     bench(x,z,a)
     if(key!=='hills')lantern(...pt(x,z,a,1.537,-.45))
   }
 }
 function* ruin(){
   const x=1241.27,z=-4611.17,y=h(x,z)
   const seed=k.rng(7439)
   const origin=fn=>group(x,y,z,-.084,fn)
   function wall(x,z,w,a,floors){
     const n=round(w/3.419),d=w/n
     group(x,0,z,a,()=>{
       for(let i=0;i<n;i++){
         const L=-w*.5+i*d,W=max(.33,(d-1.32)*.5),top=floors*3.5+.473
         for(let s of S){
           const u=L+.5*d+(d-W)*s*.5
           const H=top-seed()*.543
           quad([u-W*.5,-1.5,0],[u+W*.5,-1.5,0],[u+W*.5,H,0],[u-W*.5,H,0],9,1,3,.791+seed()*.15)
           if(!far)box(u,H*.5-.71,-.244,W,H+1.44,.419,0x625e52)
           if(near&&seed()>.66){
             const a=seed()*H*.69,b=seed()*1.99+.496
             rod(u,-.22,.121,u-.129,a+b,.196,.049,0x454031,4)
             for(let i=0;i<6;i++){
               const f=i/5,c=i%2?0x4a5c31:0x556a35
               cone(u+.31*sin(i*4),a-.34+f*b,.181,.113+seed()*.172,.214+seed()*.178,.216+seed()*.543,6,c)
             }
           }
         }
         for(let j=0;j<floors;j++){
           const o=j*3.5
           box(L+d*.5,o+.19,-.212,d,j?.883:1.1,.662,0x777362)
           if(!far)box(L+d*.5,o+.64,.116,d+.025,.097,.151,granite)
           if(near&&j===floors-1){
             arch(L+d*.5,o+2.341,.127,.788,.781,.235,.223,stone,6)
           }
         }
         box(L+d*.5,top-.316,-.184,d,.384,.63,stone)
         if(i%3===0&&!far)box(L+d*.5,top+.206,-.143,d*.71,.696,.57,0x75694f)
       }
     })
   }
   // Let the active survey stream between walls. Reopen the same matrix
   // so a scheduler pause never leaves the district's local frame applied.
   for(let s of S){
     origin(()=>wall(0,26.255*s,32.17,s<0?PI:0,3))
     if(!far)yield
     origin(()=>wall(-2.27+s*6.83,0,34,H*s,3))
     if(!far)yield
     origin(()=>{
       for(let t of S)wall(16.12*t,21.48*s,10.14,H*t,3)
       if(!far){
         for(let i=-3;i<=3;i++)box(i*4.4,10.716,s*21.121,.14,.164,10.123,iron)
         for(let t of S){
           box(t*10.29-1.16,10.542,s*16.536,t>0?11.45:7.446,.823,.62,0x756d5c)
           box(t*10.29-1.16,10.807,s*16.222,t>0?11.45:7.446,.128,.106,iron)
         }
         box(0,10.739,s*16.159,30,.16,.159,iron)
         for(let t of [-15.72,-9.23,4.75,15.716])box(t,4.91,s*16.639,.816,11.72,.79,0x625e52)
       }
       box(-2.27+s*6.83,10.834,0,.146,.128,33.97,iron)
     })
     if(!far)yield
   }
   origin(()=>{
     for(let j=-2;j<=2;j++)box(-2.27,10.836,6.02*j,13.6,.183,.154,iron)
     if(far)return
     for(let i=0;i<25;i++)cone(-7.51+seed()*9.55,.211,seed()*45-22,.39+seed()*2.36,.7,.55+seed()*1.72,7,seed()>.5?0x596b3a:0x526345)
   })
   walkway([[1215,-4652],[1272,-4652],[1267,-4576],[1210,-4577]])
 }
 function tavern(){
    group(-1274,h(-1274,-5719),-5719,.28,()=>{
      roof(-19.411,10.627,4.421,30.85,12.511,H,3.496,0x575953)
      roof(11.446,10.667,-17.653,32.74,8.178,0,2.392,0x6b5751)
      roof(11.223,10.664,26.911,19.53,8.35,0,2.184,0x5e5652)
      cone(-4.7,10.574,-16.54,5.517,.224,6.351,12,slate)
      if(far)return
      sign(-26.361,4.29,6.4,6.7,16,-H)
      for(let j=0;j<=10;j++){
        const x=3.268+j*2.196
        box(x,2.647,-13.606,2.138,4.45,.232,0x587277)
        box(x-1.061,2.747,-13.474,.133,5.061,.141,iron)
        box(x,4.586,-12.023,2.197,.121,3.504,cream,0,.353)
        box(x,3.958,-10.455,2.197,.197,.111,cream)
      }
    })
    for(let i=0;i<6;i++){
      const [x,z]=pt(-1274,-5719,.28,6+i%3*4.911,1+floor(i/3)*7.058)
      group(x,h(x,z),z,.28,()=>{
         cone(0,.776,0,.736,.73,.096,12,cream)
         cone(0,0,0,.261,.144,.777,6,iron)
         cone(0,2.15,0,1.822,.031,.63,9,i%2?0xf0e9d9:0xaca27b)
         rod(0,.815,0,0,2.762,0,.034,iron,5)
         for(let j=0;j<4&&near;j++)group(0,0,0,j*H,()=>{
           box(0,.461,1.135,.493,.08,.466,timber)
           box(0,.78,1.331,.491,.421,.081,timber)
           for(let s of S)box(s*.166,.193,1.186,.046,.492,.152,iron)
         })
      })
    }
 }
 function davis(){
   // The multipurpose field is shown in its turf season. Preserve the
   // published outdoor oval and glass-fronted, grass-roofed east pavilion.
   const X=-1084,Z=-9018,Y=-.31,loc=(x,z)=>pt(X,Z,Y,x,z)
   const ellipse=(i,t)=>loc((17.51+t)*cos(i*tau/42),(40.511+t)*sin(i*tau/42))
   for(let j=0;j<42;j++){
     const a=ellipse(j,0),b=ellipse(j+1,0),c=ellipse(j+1,3.723),d=ellipse(j,3.723)
     patch([[X,Z],a,b],.089,0x518354)
     patch([a,b,c,d],.093,0xd2b898)
     if(!far)strip(...a,...b,.208,0xa9ac95,.109)
   }
   const n=near?26:13
   for(let j=0;j<n;j++){
     const z0=-31+64*j/n,z1=z0+64/n
     const x0=21.788+.898*sin(z0*.078),x1=21.788+.898*sin(z1*.078)
     const a=loc(x0,z0),b=loc(x1,z1),c=loc(41,z1),d=loc(41,z0)
     const ya=h(...a),yb=h(...b)
     const t=ya+4.356,u=yb+4.356
     const l=[a[0],t,a[1]],r=[b[0],u,b[1]],s=[c[0],h(...c)+2.891,c[1]],q=[d[0],h(...d)+2.891,d[1]]
     quad([a[0],ya-.644,a[1]],[b[0],yb-.644,b[1]],r,l,4,near?1:2,1)
     // Green roof and continuous perimeter fascia.
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute([...l,...r,...s,...q],3))
     geo.setIndex([0,1,2,0,2,3]);k.add(geo,0x697d40);geo.dispose()
     if(j===0)quad([a[0],ya-.81,a[1]],[d[0],h(...d)-.71,d[1]],q,l,9,4,1)
     if(j===n-1)quad([b[0],yb-.81,b[1]],[c[0],h(...c)-.71,c[1]],s,r,9,4,1)
     quad([c[0],h(...c)-.87,c[1]],[d[0],h(...d)-.87,d[1]],q,s,9,1,1)
     if(far)continue
     rod(...l,...r,.201,cream,5)
     box(a[0],ya+2.03,a[1],.161,4.7,.151,iron,Y)
     if(near){
       rod(l[0],l[1]+.901,l[2],r[0],r[1]+.901,r[2],.038,iron,4)
       box(l[0],l[1]+.397,l[2],.059,.991,.056,iron)
     }
   }
   for(let i of [-1,1])for(let j=0;j<3;j++)bench(...loc(i*13,-36+34*j),Y-i*H)
   if(near)for(let s of S)for(let v of [-24,21])lamps(...loc(s*21,v),Y-s*H,11.3)
 }
 function* danaFinish(){
   if(k.shared.danaFinish)return k.shared.danaFinish
   // A single clamped atlas. The short brick and slate courses stop at
   // the mitres so the near walls use the same shader as an island roof.
   let c
   const map=k.tex(1024,512,p=>c=p,true),r=k.rng(1083808)
   const ink=(x,y,w,d,v)=>{c.fillStyle=v;c.fillRect(x,y,w,d)}
   ink(0,0,256,256,'#303536')
   ink(256,0,256,256,'#bf9071')
   for(let side=0;side<2;side++){
     c.save();c.translate(256*side,0);c.beginPath();c.rect(0,0,256,256);c.clip()
     const n=side?36:21,w=side?256/13:256/14,d=256/n
     const row=side?['#984f38','#a35a43','#9f4f3f','#b36248','#994738','#af5940','#a05749']:
       ['#555960','#565b61','#5b6167','#5a6169','#4e555b','#58575c','#63656a']
     for(let i=0;i<n;i++){
       for(let j=-1;j<256/w;j++){
         const x=w*(j+.5*(i%2)),y=i*d
         ink(x,y,w-(side?.84:.53),d-(side?.84:.71),row[floor(r()*7)])
         ink(x,y,w-.62,1.13,side?'#29141146':'#21282b99')
         ink(x+1.12,y+d-1.62,w*(.3+.61*r()),.67,'#edd4bc4a')
         for(let a=0;a<2;a++)ink(x+w*r(),y+r()*d,w*r()*.48,.91,r()<.5?'#28191631':'#f2d4b327')
       }
       if(i%7===6){c.getImageData(0,0,1,1);yield}
     }
     c.restore()
   }
   ink(0,256,512,256,'#182820')
   // Deep green sash and pane divisions. The lower lights pick up a
   // mottled dark treeline beneath the silvery sky.
   for(let door=0;door<2;door++){
     const x=112*door,y=259,d=door?123:194
     const glass=c.createLinearGradient(x,y,x+36,y+d)
     glass.addColorStop(0,'#293739');glass.addColorStop(.17,'#647f86')
     glass.addColorStop(.62,'#354d53');glass.addColorStop(1,'#182224')
     ink(x,256,112,201,door?'#254537':'#152723')
     ink(x+5,y+4,102,d-9,glass)
     for(let i=5;i<107;i+=2){
       const t=y+d*(.32+.2*sin(i*.045)+.082*r())
       ink(x+i,t,2,y+d-t-5,'#1d292793')
     }
     for(let j=0;j<2;j++)for(let i=0;i<(door?4:6);i++){
       const a=x+5+51*j,b=y+4+i*(d-9)/(door?4:6)
       ink(a,b,51,(d-9)/(door?4:6),r()<.5?'#d3edf610':'#111e241f')
       ink(a,b,51,2,'#859082');ink(a,b,2,(d-9)/(door?4:6),'#6f8774')
     }
     if(door)for(let j=0;j<2;j++){
       const a=x+9+49*j
       ink(a,389,44,59,'#142921');ink(a+2,392,41,56,'#557058');ink(a+5,394,35,50,'#284936')
     }
   }
   ink(224,256,64,200,'#335a44')
   for(let j=0;j<2;j++)for(let i=0;i<18;i++){
     const y=263+j*94+i*4.71
     ink(231,y,50,3.71,'#132b20');ink(231,y+2,50,1.88,'#476347')
   }
   ink(288,256,112,200,'#38593e')
   for(let i=0;i<8;i++){
     const x=288+14*i
     ink(x,256,2.1,200,'#1a2c22');ink(x+2,256,1.24,200,'#638366')
     for(let t=0;t<32;t++)ink(x+1+12*r(),256+200*r(),.84,24*r(),r()<.5?'#121e1727':'#ffd79214')
   }
   const wet=c.createLinearGradient(0,256,0,456)
   wet.addColorStop(0,'#514637');wet.addColorStop(.23,'#9a8f7d')
   wet.addColorStop(.62,'#817a69');wet.addColorStop(.77,'#515239');wet.addColorStop(.84,'#2a3124')
   ink(400,256,112,200,wet)
   for(let i=0;i<344;i++)ink(401+r()*110,256+200*r(),4*r(),9*r(),r()<.5?'#2a251633':'#efe4c926')
   for(let i=0;i<5;i++)ink(400,256+40*i,112,2,'#342b20a1')
   yield
   ink(0,456,512,56,'#173227')
   c.fillStyle='#f4d8a3';c.font='bold 28px Georgia';c.textAlign='center'
   c.fillText('DANA DISCOVERY CENTER',256,493,484)
   for(let y of [462,505])ink(7,y,498,1.34,'#d2b075')
   const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
   // Right half of the Discovery Center atlas. Use the same filtered
   // texture for the gate, without a new shader, draw or download.
   c.save();c.translate(512,0)
   ink(0,0,512,312,'#9d7357')
   for(let y=0;y<312;y+=52){
     for(let j=0;j<1063;j++){
       const x=r()*512,v=y+52*r(),size=.73+3.37*r()
       ink(x,v,size,.72+.87*r(),r()<.513?'#572c1b34':'#ecceb654')
     }
     for(let j=0;j<21;j++){
       const x=r()*512,v=y+52*r()
       ink(x,v,18+r()*87,.73+.87*r(),r()<.5?'#6b442729':'#ffce9629')
     }
     yield
   }
   // The inset has a one-inch tooled border and five-inch Roman capitals.
   // A thin dark side and pale lower lip simulate the bevel of each cut.
   ink(2,2,508,66,'#c89973bc')
   ink(4,4,504,62,'#714a36ca')
   ink(6,7,500,59,'#a07d605b')
   ink(8,8,496,56,'#ba9573b1')
   for(let i=0;i<1737;i++){
     ink(9+r()*493,9+52*r(),.597+r()*2.47,.793+r(),i%2?'#68472b3d':'#faf0cd48')
   }
   c.save()
   c.font='38px "Times New Roman",Georgia,serif';c.textAlign='left';c.textBaseline='alphabetic'
   const title='GATE OF THE EXONERATED',width=c.measureText(title).width
   const scale=466/(width+2.55*(title.length-1))
   c.translate(23,48.5);c.scale(scale,1)
   for(let [dx,dy,color] of [[.867,1.97,'#ffdfbb'],[.377,-.42,'#4d301f'],[0,.418,'#35251e']]){
     let x=dx;c.fillStyle=color
     for(let ch of title){
       c.fillText(ch,x,dy)
       x+=c.measureText(ch).width+2.55
     }
   }
   c.restore();yield
   // Course joints travel across the exposed wall and each pier return.
   for(let j=0;j<4;j++){
     const y=76+58*j
     ink(1,y,510,56,j%2?'#5e362626':'#ce9b7842')
     ink(0,y,512,2.96,'#593e2b');ink(0,y+3,512,.83,'#f0ca9b')
     for(let i=0;i<3;i++){
       const x=26+191*i+68*(j%2)+46*r()
       ink(x,y,2.78,59,'#644530')
       ink(x+3,y+3,.91,55,'#e1c19c')
     }
     for(let i=0;i<54;i++){
       const x=r()*512,w=r()*6
       ink(x,y+4,w,w*r()*6,i%3?'#5b34271c':'#edccb923')
     }
     ink(0,y+55,512,2.27,'#372a281f')
   }
   yield
   // Pale brick threshold at the change from sidewalk to park path.
   ink(164,312,348,200,'#817e70')
   for(let i=0;i<12;i++)for(let j=-1;j<10;j++){
     const x=166+j*36+(i%2)*18,y=314+i*17
     ink(x,y,34.8,15.894,['#ccbca5','#cabba0','#c5b297','#baa98f','#d8c7a9'][floor(r()*5)])
     ink(x+.93,y+1.14,31,.7,'#fff2d1a6')
     for(let l=0;l<10;l++)ink(x+33*r(),y+15*r(),.678+2.16*r(),.846+r(),'#66593d36')
   }
   for(let i=0;i<2;i++){
     c.save();c.translate(80,314+i*99)
     ink(-80,0,160,99,'#173e33')
     c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e4'
     c.font='bold 12px Arial';c.fillText(i?'Harlem Meer':'CENTRAL PARK',0,17)
     ink(-63,30,126,.84,'#cfcc9c')
     c.font='11px Arial'
     c.fillText(i?'Dana Discovery Center':'Gate of the Exonerated',0,47,148)
     c.font='10px Arial';c.fillStyle='#e3e6c2'
     c.fillText(i?'Harlem Meer Walk':'East 110th Street',0,66,133)
     ink(-11,80,22,1.2,'#e5d59e')
     c.restore()
   }
   c.restore()
   yield
   mat.name='Dana · slate, joinery and masonry'
   mat.userData.poolMirror=new T.MeshBasicMaterial({map,side:T.DoubleSide,
     vertexColors:true,alphaTest:.219,toneMapped:false})
   return k.shared.danaFinish=mat
 }
 function* northGate(m){
   if(far)return
   const {x:X,z:Z,a,limits,signs}=exonerated,ground=(x,z)=>h(...pt(X,Z,a,x,z))
   const frame=fn=>group(X,0,Z,a,fn)
   const stone=[515,79,505,226],legend=[515,3,506,64],brick=[682,316,337,193]
   const ink=(a,b,c,d,uv,lo=1,hi=lo)=>{
     let i=0
     for(const [x,y,z,u=i===1||i===2?1:0,w=i<2?0:1,weather=0] of [a,b,c,d]){
       const t=lo+(hi-lo)*w
       P.setXYZ(i,x,y,z);U.setXY(i,(uv[0]+uv[2]*u)/1024,1-(uv[1]+uv[3]*(1-w))/512)
       B.setXYZ(i++,t*(1-.57*weather),t*(1-.26*weather),t*(1+.169*weather))
     }
     panel.computeVertexNormals()
     k.add(panel,m)
   }
   // Ends of the two retained perimeter runs on either side of the
   // surveyed 6.1 m opening. Rise through four staggered courses to a
   // projecting coping and slightly taller piers with pyramidal caps.
   for(let i=0;i<2;i++){
     const s=S[i],edge=limits[i],x=s*3.749,z=.297,v=i?-.036:.065,jamb=x+s*.521
     frame(()=>{
       const y=ground(x,z)
       const front=(u,w,t,glaze=0)=>[u,ground(u,z)+w,v+glaze,t,(w+.172)/1.044,max(0,(abs(u)-7.329)/(abs(edge)-7.329))]
       const a0=min(jamb,edge),a1=max(jamb,edge)
       function wall(l,r,lo,hi){
         const L=(l-a0)/(a1-a0),R=(r-a0)/(a1-a0)
         ink(front(r,lo,R),front(l,lo,L),front(l,hi,L),front(r,hi,R),stone,.466+.472*(lo+.172),.534+.466*(hi+.172))
       }
       // Recess the honed cutting into the west return. Its four
       // bevels join the surrounding sandstone courses.
       if(i===0){
         const l=-7.091,r=-4.627,t=.829,b=.503
         wall(a0,-7.329,-.172,.872);wall(-7.329,l,-.172,.872);wall(r,a1,-.172,.872)
         wall(l,r,-.172,b);wall(l,r,t,.872)
         const p=(x,h,d)=>[x,ground(x,z)+h,v+d]
         ink(p(r,b,.018),p(l,b,.018),p(l,t,.018),p(r,t,.018),legend,.843,.973)
         ink(p(r,b,0),p(l,b,0),p(l,b,.018),p(r,b,.018),stone,.926,.733)
         ink(p(l,t,0),p(r,t,0),p(r,t,.018),p(l,t,.018),stone,.462,.304)
         for(const x of [l,r])ink(p(x,b,0),p(x,t,0),p(x,t,.018),p(x,b,.018),stone,.391,.483)
       }else{
         wall(a0,7.329,-.172,.872);wall(7.329,a1,-.172,.872)
       }
       ink(front(a0,-.172,0,.557),front(a1,-.172,1,.557),front(a1,.872,1,.557),front(a0,.872,0,.557),stone,.29,.747)
       const N=near?round((a1-a0)/1.22):1
       for(let j=0;j<N;j++){
         const width=(a1-a0)/N,u=a0+width*(j+.5),t=ground(u,z)
         box(u,t+.926,v+.277,width-.006,.116,.666,abs(u)>8.28?0x7b756f:j%2?0x927460:0xa6876e)
         if(near)box(u,t+.994,v+.277,width-.009,.036,.606,abs(u)>8.28?0x918b7f:j%3?0xb19783:0xa98d74)
       }
       box(x,y-.038,z,1.251,.376,1.254,0x76533e)
       box(x,y+.182,z,1.196,.075,1.21,0xab886c)
       for(let j=0;j<4;j++)group(x,y,z,j*H,()=>{
         const q=.546
         ink([q,.205,-q],[-q,.205,-q],[-q,1.195,-q],[q,1.195,-q],stone,.634,1.123)
         if(near){
           ink([.656,1.367,-.656],[-.656,1.367,-.656],[-.132,1.541,-.132],[.132,1.541,-.132],stone,.98,1.37)
           for(let k=0;k<3;k++)box(0,.45+k*.247,-.549,1.097,.014,.013,0x68412f)
         }
       })
       box(x,y+1.217,z,1.211,.089,1.209,0x845f46)
       box(x,y+1.307,z,1.313,.122,1.314,0xae8c70)
       if(near)box(x,y+1.563,z,.276,.062,.28,0xa58166)
     })
     yield
   }
   if(!near)return
   frame(()=>{
     for(const [i,[x,z,b]] of signs.entries())group(x,ground(x,z)-.173,z,b,()=>{
       for(let s of S)box(s*.418,.839,.04,.061,1.712,.057,0x1f4037)
       box(0,1.389,.01,.824,.516,.08,0x1b362f)
       ink([.398,1.149,-.043],[-.398,1.149,-.043],[-.398,1.629,-.043],[.398,1.629,-.043],[514,315+i*99,156,96])
     })
     // The grade and taper both follow the existing asphalt. The
     // paving band ends before the street trees and inside the verge.
     const spans=[[-.269,-3.044,3.001],[1.69,-2.991,2.81],[3.743,-3.041,2.55]]
     for(let i=1;i<spans.length;i++){
       const [z,l,r]=spans[i-1],[v,a,b]=spans[i]
       const at=(x,z,u,t)=>[x,ground(x,z)+.019,z,u,t]
       ink(at(r,z,0,0),at(l,z,1,0),at(a,v,1,1),at(b,v,0,1),brick,.839,.891)
     }
   })
   yield
 }
 function* discovery(){
   // BIN 1083808 is a cross, with a narrower low ridge intersecting
   // the north-south ridge. Dimensions in the footprint's own frame.
   const m=far?null:yield* danaFinish(),frame=fn=>group(-905,4.895,-9234,.3548,fn)
   yield* northGate(m)
   const wood=0x284536,leaf=0x3a654b,red=0x8a402e,honey=0xc69562,och=0xb69362
   const x0=.86,z0=-.369,ridge=8.794,low=7.946
   const roofing=[2,2,252,252],wall=[258,2,252,252],sash=[2,258,108,196],door=[114,258,108,196]
   const blind=[226,258,60,196],boarding=[290,258,108,196],foot=[402,258,108,196],name=[2,458,508,52]
   const face=(a,b,d,e,t,co=1,hi=co)=>{
     let i=0
     for(let v of [a,b,d,e]){
       const [x,y,z,u=i===1||i===2?1:0,w=i<2?0:1]=v
       P.setXYZ(i,x,y,z);U.setXY(i,(t[0]+u*t[2])/1024,1-(t[1]+(1-w)*t[3])/512)
       const c=co+(hi-co)*w
       B.setXYZ(i++,c,c,c)
     }
     panel.computeVertexNormals()
     k.add(panel,m||(t===wall?brick:t===boarding?green:t===foot?iron:slate))
   }
   function flat(x,y,z,w,d,t,q=1,hi=q){
     const u=x-w*.5,v=y-d*.5
     face([u,v,z],[u+w,v,z],[u+w,v+d,z],[u,v+d,z],t,q,hi)
   }
   function roofPlanes(len,half,peak,pitch){
     const cols=far?1:ceil(len/3.41),rows=far?1:ceil(half/3)
     const eave=peak-half*pitch
     const offset=peak===ridge?z0-.899:x0-.297,gap=peak===ridge?5.35:6.883
     for(let s of S){
       for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
         // Lay the courses up from the eaves. Reverse the direction
         // along the ridge on one side to keep both normals upward.
         const z=(.5-i/cols)*len*s,d=z-len/cols*s
         const a=(1-j/rows)*half,c=a-half/rows,y=peak-a*pitch,w=peak-c*pitch
         const shade=.946+.069*sin(i*15+j*13)
         face([a*s,y,z],[a*s,y,d],[c*s,w,d],[c*s,w,z],roofing,shade)
       }
       if(!far){
         for(let t of S){
           // Stop both fascia runs at the reentrant valleys. A strip of
           // dark boarding closes the eave behind the exposed rafter ends.
           const z1=offset+t*gap,z2=t*len*.5,z=(z1+z2)*.5,w=abs(z2-z1)
           box(half*s,eave-.129,z,.148,.245,w+.056,wood)
           box((half+.067)*s,eave-.043,z,.061,.097,w+.009,0x587065)
           if(near)box((half-.345)*s,eave+.108,z,.894,.116,w,0x4b3e31,0,0,-s*atan2(pitch,1))
         }
       }
     }
     if(!far)box(0,peak+.011,0,.224,.139,len+.094,0x48564f)
   }
   frame(()=>{
     group(x0,0,.899,0,()=>roofPlanes(27.028,6.888,ridge,.626))
     group(.297,0,z0,H,()=>roofPlanes(20.783,5.381,low,.65))
   })
   if(!far)yield
   function masonry(w,cap){
     const cols=far?1:ceil(w/3.53)
     for(let i=0;i<cols;i++){
       const x=w*((i+.5)/cols-.5),l=w/cols,t=.977+.041*sin(i*3.8)
       flat(x,-.652,0,l,1.672,foot,.45,.89)
       flat(x,1.676,0,l,2.984,wall,.752*t,1.049*t)
       flat(x,(3.168+cap)*.5,0,l,cap-3.168,[258,254-(cap-3.168)*84,252,(cap-3.168)*84],.953*t,.472*t)
     }
     if(!far){
       box(0,.176,.018,w+.014,.142,.2,0x948573)
       box(0,cap-.316,.035,w+.018,.331,.189,wood)
       if(near)box(0,cap-.416,.089,w-.01,.09,.173,0x6f4b32)
     }
   }
   function windowSet(x,w=1.038,entry=false){
     const y=entry?.041:.869,t=3.171,h=t-y,c=t-h/2
     const count=entry||w>1.64?2:1
     for(let s of S){
       const X=x+s*(w/2+.043)
       if(near)box(X,c,.081,.101,h+.197,.142,wood)
       if(!entry){
         const a=x+s*(w/2+.339)
         flat(a,c,.079,.462,h+.065,blind,s>0?.94:.82)
         if(near){
           box(a+s*.209,c,.085,.061,h+.073,.081,wood)
           if(detail)for(let t of S)plane(a-.169*s,c+t*h*.39,.108,.105,.041,soot)
         }
       }
     }
     for(let i=0;i<count;i++){
       const u=x+w*((i+.5)/count-.5)
       flat(u,c,.049,w/count,h,entry?door:sash,.9+.132*sin(22*x+3*i),entry?.71:.89)
       if(near){
         box(u,t-h*(entry?.377:.502),.064,w/count-.024,.065,.064,wood)
         if(count>1&&i)box(x,c,.063,.091,h+.025,.071,wood)
         if(entry){
           const g=x+(i?1:-1)*.164
           rod(g,.958,.136,g,1.326,.136,.021,brass)
           for(let p of [.958,1.326])box(g,p,.102,.051,.063,.091,brass)
         }
       }
     }
     if(near){
       box(x,t+.087,.074,w+.271,.159,.186,leaf)
       box(x,t+.201,.046,w+.334,.085,.207,red)
       box(x,y-.041,.068,w+.263,.121,.202,entry?timber:granite)
       if(detail&&!entry)for(let i=-3;i<=3;i++){
         plane(x+w*.127*i,t+.196,.164,w*.117,.163,i%2?0x904331:0x9a4934,0,0,-.047*i)
       }
     }
   }
   // The eight short faces close only the parts outside the crossing.
   const flanks=[]
   for(let s of S){
     for(let [a,b] of [[-11.425,-5.046],[4.307,12.648]])flanks.push([x0+s*6.196,(a+b)*.5,s*H,b-a,ridge-.626*6.196,round((b-a)/3)])
     for(let [a,b] of [[-9.093,-5.336],[7.056,9.687]])flanks.push([(a+b)*.5,z0+s*4.677,s>0?0:PI,b-a,low-.65*4.677,1])
   }
   for(let [x,z,a,w,t,n] of flanks){
     frame(()=>group(x,0,z,a,()=>{
       masonry(w,t)
       if(!far)for(let i=0;i<n;i++)windowSet(w*((i+.5)/n-.5),1.097)
       if(near&&w>5){
         const a=(x>x0?1:-1)*(z<z0?1:-1)*(w*.5-.184)
         rod(a,.26,.141,a,t-.622,.141,.07,0x47514a)
         rod(a,t-.624,.141,a,t-.557,.664,.072,0x47514a)
         for(let y of [.326,2.217,4.02])box(a,y,.143,.163,.047,.148,0x324239)
       }
       if(near)for(let i=0;i<round(w/.644);i++){
         const u=w*((i+.5)/round(w/.644)-.5)
         box(u,t-.393,.32,.098,.139,.781,0x493422,0,.547)
       }
     }))
     if(near)yield
   }
   function gable(half,peak,pitch,depth,main){
     const cap=peak-pitch*half
     masonry(half*2,cap)
     // Move the green gable out over the porch. Close the soffit and
     // both returns, leaving the actual arch openings clear underneath.
     const front=depth-.184,lo=cap-.496
     for(let s of S)group(s*half,0,front*.5,H*s,()=>flat(0,(cap+lo)*.5,0,front,cap-lo,boarding,.594))
     const n=far?1:main?6:5
     for(let s of S)for(let i=0;i<n;i++){
       const x=half*s*i/n,u=half*s*(i+1)/n
       const a=[x,lo,front],b=[u,lo,front]
       const c=[u,peak-abs(u)*pitch,front,1,(peak-abs(u)*pitch-lo)/(peak-lo)]
       const d=[x,peak-abs(x)*pitch,front,0,(peak-abs(x)*pitch-lo)/(peak-lo)]
       if(s>0)face(a,b,c,d,boarding,.989,.55)
       else face([u,lo,front],[x,lo,front],[x,d[1],front,1,d[4]],[u,c[1],front,0,c[4]],boarding,.976,.565)
     }
     if(far)return
     const e=main?6.888:5.381,w=hypot(1,pitch)*e,t=atan2(pitch,1)
     box(0,lo-.079,front*.5,half*2+.046,.178,front+.022,wood)
     box(0,lo-.131,front,half*2+.171,.163,.136,red)
     for(let s of S){
       const X=s*e*.5,Y=peak-e*pitch*.5
       box(X,Y-.122,depth-.069,w+.054,.267,.233,red,0,0,-s*t)
       if(near){
         box(X,Y-.081,depth+.045,w+.146,.077,.087,honey,0,0,-s*t)
         box(X,Y-.308,depth-.074,w-.279,.112,.187,wood,0,0,-s*t)
         for(let j=1;j<7;j++){
           const x=half*j/7,y=peak-pitch*x-.293
           box(s*x,(lo+y)*.5,front+.013,.067,y-lo,.057,leaf)
         }
       }
       if(detail)for(let j=0;j<10;j++){
         const x=e*(j+.495)/10
         box(x*s,peak-pitch*x-.286,depth+.015,.073,.172,.101,0x703422,0,0,-s*t)
       }
     }
     const y=main?6.142:5.925,r=main?.755:.623
     const ring=(rad,z,mat)=>rod(0,y,front+z-.098,0,y,front+z,rad,mat,near?(rad>r*.56?24:10):10)
     ring(1.139*r,.064,red);ring(r,.113,honey);ring(.9*r,.125,0x223037)
     if(near){
       ring(.319*r,.147,leaf)
       for(let j=0;j<8;j++){
         const a=j*PI/4
         box(.571*r*cos(a),y+.571*r*sin(a),front+.146,r*.677,.038,.049,och,0,0,a)
       }
       ring(.235*r,.174,glass)
       box(0,peak-.586,depth+.048,.141,1.169,.139,red)
       cone(0,peak-1.345,depth+.047,.029,.137,.242,6,wood)
       for(let s of S){
         box(s*half*.622,lo+.618,front+.072,.131,1.254,.142,red)
         if(detail)box(s*half*.719,lo+.499,front+.097,1.58,.097,.105,red,0,0,-s*.647)
       }
     }
     if(main){
       windowSet(0,1.967,true)
       for(let s of S)for(let x of [2.78,4.842])windowSet(x*s,.944)
     }else{
       windowSet(0,2.212)
       for(let s of S)windowSet(3.064*s)
     }
   }
   // The major supports share the atlas with the masonry. The lake
   // capture can then retain the open arcade in one existing draw.
   let plank,pose
   function post(x,y,z,w,t,d,q=.82){
     if(!plank){
       pose=new T.Matrix4()
       plank=new T.BoxGeometry()
       const uv=plank.attributes.uv
       for(let i=0;i<uv.count;i++)uv.setXY(i,(316+13*uv.getX(i))/512,1-(455-194*uv.getY(i))/512)
       plank.setAttribute('color',new T.BufferAttribute(new Float32Array(uv.count*3),3))
     }
     plank.attributes.color.array.fill(q)
     k.add(plank,m,pose.makeScale(w,t,d).setPosition(x,y,z))
   }
   function porch(north){
     const depth=north?.91:1.49,v=depth-.13
     post(0,-.123,depth*.5,12.03,.23,depth,.58)
     for(let i=0;i<(near?8:1);i++){
       const d=depth/(near?8:1)
       box(0,-.022,(i+.5)*d,12.036,.044,d-.005,i%3?0x87694b:0x816446)
     }
     if(north){
       box(0,-.435,.438,12.009,.462,.881,0x8e8171)
       for(let i=0;i<2;i++){
         const y=-.109*(i+1),z=1.095+.37*i
         box(0,y-.196,z,3.56,.317,.364,0x7f766a)
         box(0,y-.033,z,3.6,.066,.372,granite)
       }
       flat(0,3.916,v+.166,3.504,.362,name,1.143)
       box(0,3.913,v+.081,3.638,.431,.151,wood)
     }
     const posts=[-5.91,-3.77,-1.85,1.85,3.77,5.91]
     for(let [i,x] of posts.entries()){
       if(!north){
         post(x,-.752,v,.29,1.391,.304,.346)
         if(near)box(x,-.859,v,.317,.259,.333,0x303120)
       }
       post(x,2.123,v,.172,4.288,.174)
       if(near){
         for(let y of [.155,3.226,3.911])box(x,y,v,.243,.154,.239,leaf)
         box(x,.507,v,.208,.619,.202,0x254031)
         if(detail)for(let y of [.821,3.121,3.336])box(x,y,v,.23,.041,.237,och)
       }
       if(!i)continue
       const a=posts[i-1],u=(x+a)/2,w=x-a
       if(near){
         for(let j=0;j<9;j++){
           const t=PI*(j+.5)/9,a=w*.5
           const len=hypot(a*sin(t),.612*cos(t))*2*sin(PI/18)
           box(u+a*cos(t),3.278+.612*sin(t),v,len+.027,.142,.163,wood,0,0,atan2(-.612*cos(t),a*sin(t)))
         }
         if(detail)for(let s of S)box(u+s*w*.377,3.533,v+.033,.812,.097,.134,wood,0,0,-s*.788)
       }
       if(!north||i!==3){
         post(u,1.015,v,w-.057,.089,.134,1.053)
         if(near){
           box(u,.202,v,w-.059,.088,.105,wood)
           const n=round(w/(detail?.153:.224))
           for(let j=1;j<n;j++){
             const p=a+w*j/n
             box(p,.592,v,.052,.782,.054,j%2?leaf:wood)
             if(detail&&j%2===0)box(p,.741,v,.081,.128,.078,leaf)
           }
         }
       }
     }
     if(near)for(let s of S){
       box(5.91*s,1.015,v*.484,.13,.089,v-.053,wood)
       for(let i=1;i<round(v/.167);i++)box(s*5.91,.516,v*i/round(v/.167),.056,.967,.057,wood)
       box(1.422*s,2.316,.197,.168,.388,.183,0xb4945c)
       for(let y of [2.094,2.531])box(1.422*s,y,.197,.236,.073,.249,0x202921)
       if(detail)for(let t of S)box(1.422*s+t*.071,2.317,.282,.018,.383,.021,soot)
     }
   }
   for(let [x,z,a,d,main] of [[x0,-11.425,PI,1.19,true],[x0,12.648,0,1.765,true],[-9.093,z0,-H,1.001,false],[9.687,z0,H,1.001,false]]){
     const end=fn=>frame(()=>group(x,0,z,a,fn))
     end(()=>gable(main?6.196:4.677,main?ridge:low,main?.626:.65,d,main))
     if(near)yield
     if(main&&!far){
       end(()=>porch(a===PI))
       if(near)yield
     }
   }
   plank?.dispose()
   frame(()=>group(x0,0,z0,0,()=>{
     cone(0,7.788,0,1.31,1.31,1.187,8,wood)
     cone(0,8.898,0,1.449,1.423,.286,8,red)
     cone(0,9.156,0,1.216,1.216,1.694,8,leaf)
     cone(0,10.812,0,1.391,1.482,.253,8,red)
     cone(0,11.064,0,1.565,.155,2.608,8,0x628376)
     if(far)return
     for(let i=0;i<8;i++)group(0,0,0,PI*(i+.5)/4,()=>{
       flat(0,9.987,1.137,.751,1.428,blind)
       if(near){
         box(.427,9.982,1.112,.094,1.687,.139,wood)
         rod(.599,11.066,1.451,.046,13.659,.108,.023,0x456557,4)
         box(0,10.744,1.133,.859,.085,.144,honey)
       }
     })
     rod(0,13.608,0,0,14.99,0,.031,iron)
     if(near){
       cone(0,13.591,0,.174,.093,.342,8,brass)
       rod(-.694,14.502,0,.689,14.502,0,.024,iron)
       for(let s of S)rod(.631,14.502,0,.359,14.502+s*.125,0,.025,iron,4)
       box(-.471,14.499,0,.326,.227,.038,0x45442d)
     }
   }))
   // Plant only the dry pockets between the short exterior walls and
   // the survey walk. The south and west masonry meet open water.
   if(near&&window.CityBotanical){
     const r=k.rng(924011),bed=window.CityBotanical(k,{name:'Meer · shoreline plants',seed:10838,fine:false})
     const beds=[[8.08,-9.99,-5.573,1],[10.699,-4.853,4.095,1],[8.138,4.994,11.154,1],[-6.355,-10.102,-5.641,-1]]
     for(let [x,start,end,s] of beds){
       frame(()=>{
         const soil=(x,z)=>h(...pt(-905,-9234,.3548,x,z))-4.895-.173
         const row=(z,i)=>{
           const d=.656+.223*sin(1.92*z)+.086*sin(7.14*z)-(!i?.391:0)
           const p=x-.776*s,q=x+d*s
           return [[p,soil(p,z)+.052,z],[q,soil(q,z)+.036,z]]
         }
         const count=ceil((end-start)/.377)
         let prev=row(start,0)
         for(let i=1;i<=count;i++){
           const next=row(start+(end-start)*i/count,i===count?0:i)
           const [a,b]=s<0?prev:[prev[1],prev[0]],[d,c]=s<0?next:[next[1],next[0]]
           face(a,b,c,d,foot,.21,.247)
           prev=next
         }
         const span=end-start,n=round(span/.867)
         for(let i=0;i<n;i++){
           const z=start+span*(i+.5)/n,u=x+s*(r()*.301-.181)
           const size=.649+r()*.428
           bed.add('laurel',u,soil(u,z)+.019,z,size,size*(.621+r()*.467),0xefe6c9)
           if(i%3===1&&k.eco)continue
           const v=x+s*(.468+.156*r()),a=z+(r()-.5)*.366
           bed.add('grass',v,soil(v,a)+.015,a,.417+r()*.362,.322+r()*.447,0xf8daa3)
         }
       })
       yield
     }
     bed.flush()
   }
   if(near&&k.world&&window.CityBenches?.use){
     const group=k.parent,site=L.isleMeer
     // A cancelled phased build never enters the scene. Register with
     // the existing distance-culling pool only on the actual handoff.
     group.addEventListener('added',()=>{
       const seats=CityBenches.use(k)
       if(!seats)return
       for(let i=0;i<site.pathSeats.length;i++){
         const [x,z,a,w]=site.pathSeats[i]
         // The north end lies past the generic Midtown park bounds.
         // This seed family keeps the seven-board green H-frame.
         seats.trail(group,x,z,cos(a),sin(a),w,-.173,124+15*i)
       }
       site.benchGroup=group
       group.addEventListener('removed',function release(){
         seats.release(group,'a')
         if(site.benchGroup===group)site.benchGroup=null
         group.removeEventListener('removed',release)
       })
     })
     const visitors=group.userData.diners??=[]
     for(let [i,u,talk] of [[1,.09,false],[4,-.376,true],[4,.376,true]]){
       const [x,z,a]=site.pathSeats[i],side=u<0?1:-1
       visitors.push([x+u*cos(a),z-u*sin(a),a+side*(talk?.145:.084),
         h(x,z)-.173,.509,false,talk?.46*side:0,talk])
     }
   }
   if(!L.davisCenter)flag(-1095,-9073,14,3.388,PI)
 }
 function octagon(){
   group(1332.33,h(1332.33,-6973.26),-6973.26,-.024,()=>{
     cone(0,37.912,0,13.872,13.812,.764,8,cream)
     cone(0,38.673,0,13.761,5.312,6.019,8,slate)
     cone(0,44.679,0,5.312,4.456,1.316,16,glass)
     if(!far)for(let i=0;i<8;i++)group(0,0,0,i*PI/4,()=>{
       box(0,37.199,12.578,10.705,.531,.226,granite)
       for(let j=-1;j<=1;j++){
         box(3.186*j,32.986,12.684,1.283,3.147,.209,glass)
         box(3.186*j,31.359,12.802,1.681,.173,.136,cream)
       }
     })
   })
 }

 function* hilltop(){
   // Outlook Hill. The paved hairpin follows the city sidewalk returns.
   // The western arc overlooks the Statue across the harbor. Keep the
   // corners of this lookout below eye level for the long sightlines.
   const r=k.rng(36024)
   const outer=[[472,4408],[469.82,4410.25],[468.54,4412.51],[467.88,4415.33],[467.35,4418.44],[466.17,4421],[463.42,4424.49],[461.41,4428.43],[460.41,4432.29],[460.62,4436.66],[462.25,4438.23],[466.85,4438.12],[471.49,4436.22],[477.23,4433],[482.40,4429.82],[486,4427],[490.62,4421.68],[493.56,4417.75],[494.32,4415.81],[493.8,4413.65],[492.36,4412.4],[490,4411.77],[487.42,4411.69],[483.47,4412.36],[479.68,4413.43],[474.14,4415.94]]
   const inner=[[474,4418],[477.93,4430.06],[480.35,4428.68],[484.87,4425.36],[490.3,4418.81],[491.78,4416.72],[491.24,4414.76],[490.22,4414.22],[487.1,4414.02],[482.23,4415.04],[477.66,4416.58]]
   const asphalt=0x88857f
   const p=outer.slice(3).concat([[473.13,4414.99],[472.63,4412.75]])
   const vec=a=>a.map(([u,v])=>new T.Vector2(u,v))
   const all=p.concat(inner)
   for(let f of T.ShapeUtils.triangulateShape(vec(p),[vec(inner)]))patch(f.map(i=>all[i]),.022,asphalt)
   if(far)return
   function edge(P,closed=false){
     const end=closed?P.length:P.length-1
     for(let j=0;j<end;j++){
       let [x,z]=P[j],[X,Z]=P[(j+1)%P.length]
       strip(x,z,X,Z,.316,0xd8d4c8,.146,.455)
       if(near)strip(x,z,X,Z,.263,0xe6dfce,.162,.047)
       if(!closed&&j===11)box(x,h(x,z)+.46,z,.074,.92,.077,iron)
       if(closed||j<2||j>23||j===11||j===12)continue
       const n=ceil(hypot(X-x,Z-z)/2.42),a=-atan2(Z-z,X-x)
       const top=j<=12?.935:.739
       for(let i=0;i<n;i++){
         const t=i/n,u=x+t*(X-x),v=z+t*(Z-z),y=h(u,v)
         const second=[u+(X-x)/n,v+(Z-z)/n],s=h(...second)
         const rise=j===12?.935-.196*t:top
         const next=j===12?.935-.196*(i+1)/n:top
         box(u,y+rise*.5,v,.074,rise,.077,iron,a)
         rod(u,y+rise,v,second[0],s+next,second[1],.042,iron,5)
         if(near)for(let b of [.204,.389,.574]){
           rod(u,y+b+.069,v,second[0],s+b+.069,second[1],.0084,steel,3)
         }
       }
     }
   }
   edge(outer);edge(inner,true)
   // A short slatted seat on the inside of the hairpin.
   if(near)for(let n=0;n<11;n++){
     const t=.047+n*.085,X=482.46+4.69*t,Z=4415.67-.93*t,y=h(X,Z)
     for(let q=0;q<5;q++)box(X+.022*q,y+.447,Z+.103*q,.394,.07,.091,0x986540,.195)
     if(n%3===0)box(X+.055,y+.116,Z+.254,.085,.65,.479,iron,.195)
     box(X+.055,y+.378,Z+.216,.423,.114,.316,0x554137,.195)
   }
   // The granite scramble is assembled out of chipped, repurposed sea wall
   // blocks. Avoid the accessible path and keep the stones seated in grade.
   for(let j=0;j<29;j++){
     const X=469+.16*j+2.56*sin(j*.164),Z=4438.62+j*.642
     const angle=.21*cos(j*.164)
     for(let i=0;i<3;i++){
       const x=X+(i-1)*1.314+.132*r(),z=Z-(i-1)*angle+.21*r()
       box(x,h(x,z)-.349,z,1.31,.862+r()*.12,.832+.122*r(),[0x9f9991,0x86827e,0xa79889,0x847e77][~~(r()*4)],angle,r()*.077-.03,r()*.129-.059)
     }
   }
   if(!window.HarborPlants)return
   if(window.HarborPlants.warm)yield* window.HarborPlants.warm(k)
   // Horizontal runs in metres, with a planted verge inset from every
   // sidewalk and road in the local planimetric layer. Each band is two m.
   const runs=[[537,551],[545,551],[],[498,508],[478,523],[462,533],[448,540],[443,547],[443,551],[443,494,544,551],[443,485],[443,480,520,524],[443,475,495,543],[443,470,488,551],[443,465,482,551],[443,461,477,551],[443,457,473,551],[443,454,468,551],[443,452,464,467,511,551],[443,451,531,551],[443,451,536,551],[443,451,467,511,537,551],[443,512,538,551],[443,502,538,551],[443,496,538,551],[443,491,514,551],[443,487,505,551],[443,482,499,551],[443,479,494,551],[443,476,490,551],[443,473,486,546],[443,470,483,541],[443,468,479,537],[443,467,477,482,494,534],[443,466,475,476,496,531],[443,466,496,528,548,551],[443,466,482,489,496,526,544,551],[443,465,477,487,495,524,541,551],[443,463,477,486,494,521,538,551],[443,462,478,484,492,519,535,550],[443,461,479,482,491,517,532,549],[443,460,489,516,530,548],[443,459,487,514,528,547],[443,459,484,512,526,543],[443,459,481,511,524,541],[443,459,478,510,522,540],[443,459,474,508,521,539],[443,460,470,507,519,538],[443,505,518,522,530,537],[443,504,516,521,531,536],[443,503,515,520,531,535],[443,502,514,519,531,534,540,541,550,551],[443,499,512,518,524,525,530,533,539,540,550,551],[443,497,510,517,523,525,530,532,538,540,549,551],[443,493,509,516,522,525,530,531,537,540,549,551],[443,489,507,515,521,524,529,530,536,540,549,551],[443,485,505,514,520,524,529,530,536,539,549,551],[443,481,503,513,519,523,528,529,535,539,548,551],[443,476,500,511,518,523,534,539,548,551],[443,470,497,510,517,522,533,539,548,551],[443,461,494,508,515,522,533,539,548,551],[491,506,514,522,532,539,548,551],[487,505,512,522,531,539,548,551],[483,503,510,522,531,539,548,551],[477,501,509,523,530,539,548,551],[470,499,507,524,529,539,548,551],[457,496,505,524,529,538,548,551],[444,494,503,524,528,538,548,551],[443,490,500,524,528,538,547,551],[443,487,498,523,528,537,547,551],[443,482,495,523,528,536,546,551],[443,478,491,523,528,536,546,551],[443,472,487,523,528,535,545,551],[443,468,482,522,527,534,544,551],[443,464,477,522,527,533,544,551],[443,462,472,521,526,532,543,551],[443,460,468,521,526,531,542,551],[443,458,466,520,526,530,541,551]]
   const {spray,flush}=window.HarborPlants(k,lod,42314)
   const shrubs=[0x8f9c43,0x798f49,0x789a57,0x9fb465,0x93ad5a]
   const reeds=[0xced581,0xd8c477,0xc4c584,0xb7be6a,0xa8b461]
   for(let i=0;i<runs.length;i++){
     if(!(i%3))yield
     const row=runs[i]
     for(let j=0;j<row.length;j+=2){
       const z=4345+i*2
       for(let t=row[j]+r();t<row[j+1];){
         const x=t,v=z+r()*1.82-.91,d=hypot(x-489,v-4412)
         t+=near?(d<14?(k.eco?.44:.231):d<29?.839:d<48?1.793:2.961):4.862
         if(x<446||x>535||d>72)continue
         if(v>4436&&v<4459&&abs(x-469-.25*(v-4439))<5.07)continue
         if(hypot(x-489,v-4412)<1.35||x>481&&x<489&&v>4414&&v<4416.53)continue
         const p=sin(x*.33+sin(v*.28))+sin(v*.39+cos(x*.43))+sin((x+v)*.179)
         const y=h(x,v)-.198,phi=r()*tau
         const lee=x>496||v<4392||v>4434
         const tall=p>.66||d>18&&(lee||p>-.347)
         const region=d<14?1:d<29?1.39:1.96
         const high=(tall?.791:.568)*(r()*.8+.74)*(d>19&&lee?1.68:1)
         let choice=tall?3:p< -1.822?5:p<-.7?6:4
         if(r()<.101&&d<18)choice=p>.046?7:5
         const count=near?(d<14?4:d<32?3:3):2
         let color=choice===5||choice===7?0xe8dfab:(tall?shrubs:reeds)[floor(r()*5)]
         for(let n=0;n<count;n++){
            const a=phi+2.4*n
            const X=x+.206*sin(a),Z=v+.189*cos(a)
            const l=high*(.73+r()*.56),spread=min(l*1.48,(tall?1.49:1.099)*region)
            const shape=n===1&&tall?0:choice
            spray(shape,X,h(X,Z)-.209,Z,spread*(.929+r()*.269),l,a,l*(.249+r()*.527),color,n?1.09:.802)
         }
         if(tall&&d>8.4){
           const w=high*.941
           spray(3,x-w*.39*sin(phi),y+high*.54,v-w*.39*cos(phi),w,high*.196,phi,w,color,.98)
         }
         if(near&&d<22&&r()<.621){
           const g=.52+r()*.345
           spray(4,x,y,v,.91,g,phi+.226,.143,0xc8ba72)
         }
       }
     }
   }
   flush()
 }
 // Ferry slips. Historic red lattice towers, sheave enclosure, chain
 // counterweights, fender piles and the paired signs facing the harbor.
 function landing(){
   const red=0xa44236,rust=0x763c31,face=0x98362b,rail=0x465252
   for(let [x,z,a,d,w,label] of slips){
     const Y=h(x,z),loc=(u,v)=>pt(x,z,a,u,v)
     const inner=4.143
     group(x,Y,z,a,()=>{
       box(0,14.436,0,w*2,2.806,4.424,face)
       box(0,15.911,0,2*w+.427,.247,4.889,rust)
       box(0,13.114,0,2*w+.31,.334,4.647,rust)
       if(!far)sign(0,14.521,-2.296,2*w-.474,label,PI,5.94)
       for(let s of S){
         const u=(inner+w)*.5*s
         box(u,-.454,0,w-inner+.498,1.426,4.728,stone)
         for(let v of S)for(let i of [inner,w-.184]){
           box(i*s,6.761,v*1.953,.354,13.226,.32,red)
           if(near){
             box(i*s,.688,v*1.953,.643,.813,.637,rust)
             box(i*s,12.589,v*1.953,.679,.856,.563,red)
           }
         }
         if(far)continue
         for(let i=0;i<4;i++){
           const y=.779+i*3.033
           for(let t of S){
             box(u,y,t*1.955,w-inner+.164,.214,.228,rust)
             for(let j of S){
               rod(u+1.396*j,y,t*1.955,u-1.396*j,y+3.033,t*1.955,.125,red,4)
               rod(u+1.406*t,y,1.973*j,u+1.406*t,y+3.033,-1.973*j,.137,red,4)
             }
           }
         }
         box(u,10.425,0,w-inner-.841,3.86,2.54,steel)
         for(let t of S){
           rod((inner-.39)*s,.12,1.395*t,(inner-.39)*s,13.22,1.395*t,.061,rail,5)
           box((inner-.14)*s,12.682,t*1.381,.846,.886,.37,red)
         }
         for(let i=0;i<3;i++){
           const X=(7.82+i*.779)*s
           rod(X,-3.118,-2.657,X,1.734,-2.657,.391,0x514035,8)
           rod(X,1.723,-2.657,X,1.882,-2.657,.398,granite,8)
           box(X,.19,-3.015,.593,.468,.368,iron)
         }
         if(near){
           for(let i=0;i<4;i++)box((w+.038)*s,14.557,-1.282+i*.852,.068,1.696,.671,glass)
           for(let i=0;i<19;i++)box((-w+.441+i*(2*w-.882)/18),14.389,2.228,.059,2.435,.116,rust)
         }
       }
     })
     patch([loc(-3.91,-1.7),loc(3.91,-1.7),loc(3.91,d),loc(-3.91,d)],-.061,0x75736c)
     for(let s of S){
       strip(...loc(s*3.97,-1.78),...loc(s*3.97,d),.337,red,.206,.558)
       if(!far){
         strip(...loc(s*3.87,-1.573),...loc(s*3.87,d),.117,cream,1.136,.086)
         strip(...loc(s*3.89,-1.572),...loc(s*3.89,d),.072,iron,.653,.083)
         strip(...loc(s*2.136,-1.445),...loc(s*2.136,d),.143,0xe6b951,-.034)
         for(let i=0;i<15;i++){
           const [X,Z]=loc(3.888*s,d*i/14)
           box(X,h(X,Z)+.593,Z,.091,1.12,.096,rail,a)
         }
       }
     }
     if(!far)for(let i=0;i<4;i++)strip(...loc(-3.87,i*5.33),...loc(3.87,i*5.33),.091,rail,-.036)
   }
 }
 function arrival(){
    flag(790.71,3406.14,5,4.29,PI)
    if(far)return
    const X=759.57,Z=3426.376,a=.326,Y=h(X,Z)
    const loc=(u,v)=>pt(X,Z,a,u,v)
    // Waiting-area interpretation in the gap off the road. Sun screens
    // leave the approach to both ferry bascules entirely unobstructed.
    for(let j of [-1,1]){
      const x=j*4.12
      for(let q of S)for(let t of S){
        const [u,v]=loc(x+q*3.807,t*2.366)
        const y=Y+3.798+.342*q*t
        rod(u,h(u,v)-.27,v,u,y,v,.07,iron,6)
        if(t>0){
           const [m,n]=loc(x+q*3.807,-2.366)
           rod(u,y,v,m,Y+3.798-.342*q,n,.043,iron,5)
        }
      }
      group(X,Y,Z,a,()=>{
        const points=[]
        for(let i=0;i<=6;i++)for(let n=0;n<=6;n++){
           const u=i/3-1,v=n/3-1
           points.push(x+3.814*u,3.798+.342*u*v-.317*(1-u*u)*(1-v*v),2.366*v)
        }
        const g=new T.BufferGeometry(),idx=[]
        for(let i=0;i<6;i++)for(let n=0;n<6;n++){
            const b=7*i+n
            idx.push(b,b+1,b+8,b,b+8,b+7)
        }
        g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(idx)
        k.add(g,0xd7cba8);g.setIndex(idx.reverse());g.computeVertexNormals();k.add(g,0xc6b68f);g.dispose()
      })
      for(let t of S)bench(...loc(x+t*1.478,1.223),a+PI)
    }
    if(window.HarborPlants){
      for(let [x,z]of [[773.42,3427.4],[768,3432.5],[760.8,3435.4],[750,3434.74],[742.61,3436.89],[741.96,3428.8],[736.58,3420.7]]){
         group(x,h(x,z)-.19,z,0,()=>{
           const tree=window.HarborPlants(k,lod,~~(x*363))
           tree.tree(0,0,.814);tree.flush()
         })
      }
    }
    for(let [x,z]of [[785,3402.36],[756.3,3412.84],[776,3426.35],[792.48,3414.92]])lantern(x,z)
 }
 if(key==='jay')fort()
 else if(key==='williams')castle()
 else if(key==='liggett')liggett()
 else if(key==='icahn')stadium()
 else {
   for(let [n,p]of Object.entries(b.members))if(!pass.has(+n)){
     lot(+n,p,heights[n])
     if(!far)yield
   }
   if(key==='ellisWards')yield* isolationWards()
   if(key==='meer'&&!L.davisCenter)davis()
   if(key==='meer'&&!L.danaCenter)yield* discovery()
   if(key==='dairyOuter')tavern()
   if(key==='octagon')octagon()
   if(key==='hills'){walkway(south);yield* hilltop();flag(551,4382,19,3)}
   if(key==='colonels'){walkway(yard);flag(679,3696,4,3.13,-.542)}
   if(key==='nolan')flag(1020,3603,3,3.144,H)
   if(key==='soissons'){
     landing()
     if(!far&&window.HarborPlants?.warm)yield* window.HarborPlants.warm(k)
     arrival();flag(814,3476,6,3.76)
   }
   if(key==='cornell'){flag(1259,-5166,11);walkway([[1196,-5084],[1333,-5114],[1324,-4972],[1308,-4784],[1292,-4662],[1197,-4694],[1169,-4811],[1190,-4987]])}
   if(key==='octagon')flag(1291,-6875,13)
   if(key==='freedoms'){
     yield* freedomGarden(k,art,lod,h)
     if(!far)yield
     flag(1209,-4647,12)
     yield* ruin()
   }
   if(key==='meadow')flag(1131,-8964,9,3.52,PI)
   if(key==='northMeadow')flag(-1167,-8027,17,2.47)
 }
 flush()
 panel.dispose()
}
})()
