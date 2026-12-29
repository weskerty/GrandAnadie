// 44th & 45th Streets. A May 2025 repertory, see research/theatres.md.
// Local frame shared with 42nd Street. Distances in metres.
;(()=>{
const {sin,cos,abs,hypot,atan2,PI,round,floor,ceil,max,min}=Math,half=PI/2,tau=PI*2,S=[-1,1]
const X=-83.56285855,Z=-3912.32478862,A=.06274657314
const spot=(x,z)=>[X+x*cos(A)+z*sin(A),Z-x*sin(A)+z*cos(A)]
const cream=0xe3d8bd,white=0xffefca,sand=0xbaaa8c,bronze=0x725c3c,brass=0xbc944b,
 iron=0x293033,gun=0x394246,gold=0xe7b867,silver=0x969f9d,dark=0x1a2125,
 smoke=0x375062,rock=0x8e8982,granite=0x797571,ink=0x151b1e,sky=0x748e9b,jade=0x204839,
 red=0x9f221f,clay=0x815343,ochre=0xb18353,slate=0x465052,glass=0x3b5261,wood=0x8c5d3f
const venue=[
 // theatre, show, short caption, hue, text, accent
 ['SHUBERT','HELL’S KITCHEN','THE   ALICIA   KEYS   MUSICAL','#17417b','#fff5de','#ffae29'],
 ['BOOTH','JOHN PROCTOR|IS THE VILLAIN','A   NEW   PLAY   BY   KIMBERLY   BELFLOWER','#1d1a22','#fffde3','#fe5638'],
 ['MAJESTIC','GYPSY','A   MUSICAL   FABLE','#991e31','#fff0ab','#f04e62'],
 ['BROADHURST','BOOP!','THE    MUSICAL','#ef2244','#fff8ee','#242431'],
 ['ST. JAMES','SUNSET BLVD.','ANDREW   LLOYD   WEBBER’S','#111117','#f8f7f4','#ef3b38'],
 ['HAYES','PURPOSE','A    PLAY    BY    BRANDEN    JACOBS-JENKINS','#fff1db','#11110c','#b04429'],
 ['SCHOENFELD','BUENA VISTA|SOCIAL CLUB','THE    MUSICAL','#c5431d','#ffe7bb','#2792a4'],
 ['JACOBS','THE OUTSIDERS','A   NEW   MUSICAL','#a74e21','#ffecba','#361919'],
 ['GOLDEN','OPERATION|MINCEMEAT','A   NEW   MUSICAL','#fec734','#181a21','#f8edd1'],
 ['MUSIC BOX','THE PICTURE OF|DORIAN GRAY','OSCAR    WILDE’S','#282224','#e4dab7','#ac8856'],
 ['IMPERIAL','SMASH','THE    MUSICAL','#10204c','#ffe8c8','#ec3749'],
 ['MARQUIS','STRANGER THINGS','THE   FIRST   SHADOW','#1b1115','#f7463c','#e4c4a8']
]
const misc=['SHUBERT  ALLEY','ONE   SHUBERT   ALLEY','BOX OFFICE','STAGE DOOR','EXIT','TICKETS','LOBBY','Sardi’s','BOWL','ROW NYC','MARRIOTT  MARQUIS','THE  VIEW','TIMES  SQUARE','W  44 ST','W  45 ST','BROADWAY','RESTAURANT','COCKTAILS','LUCKY STRIKE','BOX OFFICE HOURS','JUNIOR’S','THEATRE  SHOP','FOOD   •   ARCADE','ORCHESTRA','COFFEE   •   DESSERTS','THEATRE DISTRICT','PRIVATE STREET','PLAYBILL','CHEESECAKES','HOTEL','BOWLING','216   WEST   44','CITY KITCHEN','THE  TIMES  BUILDING','TAKE   OUT','WILL CALL','MAY   2025','TUE  –  SAT     8 PM','SAT  –  SUN     2 PM','NEW  YORK','BROADWAY  GIFTS','MARQUIS  THEATRE']
const L=window.Landmarks||={}
// BIN, front centre, width, yaw, height, masonry, doorway centre, pairs.
const facades=[
  [1080842,-1031.652,-98.482,27.784,0,22.4,'whitebrick',.763,6],
  [1080841,-1031.489,-159.419,27.944,PI,15.3,'whitebrick',-.763,6],
  [1024712,-1103.43,-98.404,42.752,0,18.942,'yellowbrick',-6.756,6],
  [1024713,-1066.721,-98.461,30.186,0,14.077,'buffbrick',5.513,5],
  [1024709,-1090.487,-80.014,37.206,PI,23.1,'redbrick',-4.43,5],
  [1024708,-1059.924,-78.611,23.639,PI,13.3,'redbrick',-7.269,3],
  [1024715,-1065.31,-159.417,26.763,PI,14.7,'buffbrick',-4.621,5],
  [1024716,-1092.235,-159.406,26.967,PI,12.043,'yellowbrick',5.821,6],
  [1024717,-1115.337,-159.431,18.764,PI,15.68,'yellowbrick',0,4],
  [1024726,-1063.868,-177.807,29.876,0,14.541,'limestone',6.449,5],
  [1024725,-1082.023,-177.782,6.124,0,12.6,'brownbrick',0,2]
]
function openings(w,doorStart,count,simple=false){
   const n=round(w/1.959),W=w/n
   let booth=-1,distance=Infinity
   if(!simple&&n>=6){
     for(let j=1;j<n-1;j++){
       const delta=(j+.5-n*.5)*W-doorStart
       if(abs(delta)>count*W*.505&&abs(delta)<distance){
         distance=abs(delta);booth=j
       }
     }
   }
   return {n,W,booth,u:(booth+.5-n*.5)*W}
}
const showroom=[[1080841,1080842,1024712,1024713,1024715,1024716,1024717,1024707,1024708,1024709,1024725,1024726],[1024711,1024727,1088760]]
if(L.marriottMarquis)showroom[1]=[1024711,1088760]
for(let i=0;i<2;i++)L[i?'theatreTowers':'theatres']={
 phased:true,phaseMid:true,
 label:i?'Broadway hotels':'Shubert Alley',bins:showroom[i].map(String),combine:true,north:29,absoluteY:true,h:i?176:44,
 init(k,b){
  const [u,v]=CityGeo.rotate(b.x-X,b.z-Z,-A)
  if(i){
     const y=k.height?.(...spot(-1020.31,-78.221))??15.58
     this.exteriorVendors=[{x:-1023.322-u,z:-75.725-v,y:y-.049,yaw:PI,
       counter:1.028,reach:.371,indoor:true}]
     const X=dinerX,Z=bayZ(X),street=(k.height?.(...spot(X,Z))??15.5)+.143
     const at=(a,d)=>({
        x:X-u+a*cos(pressAngle)+d*sin(pressAngle),
        z:Z-v-a*sin(pressAngle)+d*cos(pressAngle),y:street+.017
     })
     for(let s of S)this.exteriorVendors.push({...at(s*2.434,-2.769),yaw:pressAngle,
        counter:1.016,reach:.371,indoor:true,apron:'red'})
     this.exteriorGuests=[
        {...at(-1.722,-1.19),yaw:PI+pressAngle,role:'order'},
        {...at(2.013,-1.207),yaw:PI+pressAngle,role:'order'},
        {...at(-3.861,-.764),yaw:PI-.556,role:'phone'},
        {...at(3.861,-.764),yaw:PI+.819,role:'coffee'}
     ]
     return
  }
  this.ticketWindows=new Map()
  this.exteriorVendors=[]
  for(let i of [0,1,2,3,6,8]){
    const [id,x,z,w,a,,,offset,n]=facades[i]
    const {booth,u:dx,W}=openings(w,offset,n)
    if(booth<0)continue
    const center=x+dx*cos(a),y=k.height?.(...spot(center,z))??15.72
    const grid=round(w/1.959)
    let left=center,right=center,bottom=y,top=y
    for(let j=0;j<grid;j++){
      const t=(j+.5-.5*grid)*W
      if(abs(t-offset)>=n*W*.505)continue
      const xr=x+t*cos(a),base=k.height?.(...spot(xr,z))??15.72
      left=min(left,xr);right=max(right,xr);bottom=min(bottom,base);top=max(top,base)
    }
    this.ticketWindows.set(id,{left:left-W*.456,right:right+W*.456,z,bottom,top})
    this.exteriorVendors.push({x:center-u,z:z-v+.014*cos(a),y,yaw:a,counter:1.086,reach:.373,clerk:true,indoor:true})
  }
  this.walls=[[[-1004.43,-154.32],[-999.72,-154.32],[-999.72,-101.71],[-1004.43,-101.71]].map(([x,z])=>[x-u,z-v])]
  this.block=(a,d)=>abs(a+u+1005.961)<.678&&[-138.47,-127.31,-117.81].some(z=>hypot(a+u+1005.961,d+v-z)<.678)
  this.walk=(a,d)=>{
    const x=a+u,z=d+v
    if(z< -159.583||z> -98.278||x< -1015.434||x> -1004.376)return null
    return (k.height?.(...spot(x,z))||0)+.027
  }
 },
 build(k,b,lod=0){block(k,b,lod,i)}
}
const survey={
 1024707:[[15.5,-1048.1,-80,-1048.1,-49.4,-1028,-49.5,-1028,-80.1],
  [35.3,-1031.5,-77.7,-1031.5,-80,-1048.1,-80,-1048.1,-55.3,-1031.5,-55.3],
  [38.4,-1031.5,-77.7,-1048.1,-77.7,-1048.1,-55.3,-1031.5,-55.3],
  [43.6,-1043,-75.5,-1048.1,-75.5,-1048.1,-66.6,-1042.9,-66.6]],
 1024708:[[13.3,-1071.8,-64.5,-1065.5,-64.5,-1065.5,-49.4,-1048.1,-49.4,-1048.1,-78.6,-1071.8,-78.5],
  [16.9,-1065.5,-64.5,-1065.5,-78.5,-1071.8,-78.5,-1071.8,-64.5]],
 1024709:[[23.1,-1109.2,-52.6,-1080.9,-52.6,-1080.9,-55.5,-1071.8,-55.5,-1071.8,-80,-1109.3,-79.9],
  [25.1,-1103.2,-73.8,-1109.3,-73.8,-1109.2,-58.8,-1103.2,-58.8],
  [25.1,-1086.4,-55.5,-1086.4,-52.6,-1080.9,-52.6,-1080.9,-55.5,-1071.8,-55.5,-1071.8,-59.1,-1081.6,-59.1,-1081.6,-55.5],
  [25.1,-1085,-77,-1085,-73.2,-1081.2,-73.2,-1081.2,-77],
  [28,-1085,-77,-1085,-73.2,-1081.2,-73.2,-1081.2,-77]],
 1024711:[[61.9,-1142.9,-146.7,-1124.8,-146.6,-1124.8,-159.4,-1155.2,-159.4,-1155.3,-98.4,-1125.2,-98.5,-1124.9,-111.1,-1142.6,-111.2,-1142.5,-119.8,-1124.7,-119.6,-1124.6,-124.6,-1124.8,-124.6,-1124.8,-136.6,-1129.9,-136.6,-1130.9,-137.3,-1130.9,-137.9,-1143,-138],
  [73.7,-1154.2,-136.5,-1155.2,-136.5,-1155.2,-121.5,-1152.8,-121.5,-1152.8,-101.3,-1147.2,-101.3,-1147.2,-100,-1134.9,-100,-1134.9,-101.1,-1125.2,-101.1,-1124.9,-111.1,-1142.6,-111.2,-1142.5,-119.8,-1124.7,-119.6,-1124.6,-124.6,-1124.8,-124.6,-1124.8,-136.6,-1129.9,-136.6,-1130.9,-137.3,-1130.9,-137.9,-1143,-138,-1142.9,-146.7,-1124.8,-146.6,-1124.8,-156.5,-1152.7,-156.5,-1152.8,-136.5],
  [84.8,-1154.2,-136.5,-1155.2,-136.5,-1155.2,-121.5,-1143.2,-121.5,-1143.2,-119.8,-1131.1,-119.7,-1131,-129.3,-1129.1,-129.3,-1129.1,-125.7,-1124.8,-125.7,-1124.8,-136.6,-1129.9,-136.6,-1130.9,-137.3,-1130.9,-137.9,-1143,-138,-1143,-136.5],
  [92.8,-1152.6,-123.2,-1143.2,-123.1,-1143.2,-124.4,-1142.1,-124.4,-1142,-133.8,-1143.1,-133.8,-1143.1,-134.9,-1152.6,-134.9,-1152.6,-133.7,-1153.8,-133.7,-1153.9,-124.2,-1152.6,-124.2]],
 1024712:[[23.1,-1095,-102.3,-1081.9,-102.3,-1081.9,-124.6,-1124.6,-124.6,-1125.3,-98.5,-1095.1,-98.5],
  [26.6,-1090.5,-115.4,-1090.5,-107.6,-1086.4,-107.6,-1086.4,-115.4]],
 1024713:[[14,-1081.9,-98.4,-1051.7,-98.5,-1050.3,-99.3,-1049.7,-100.2,-1049.7,-128.9,-1081.9,-128.9],
  [19.4,-1070.6,-124.1,-1070.6,-128.9,-1081.9,-128.9,-1081.9,-98.4,-1068.4,-98.4,-1068.4,-101.8,-1070.5,-101.8,-1070.5,-105,-1071.7,-106.1,-1071.7,-122.9],
  [22,-1070.6,-124.1,-1070.6,-128.9,-1081.9,-128.9,-1081.9,-102.3,-1072.1,-102.3,-1072.1,-101.8,-1070.5,-101.8,-1070.5,-105,-1071.7,-106.1,-1071.7,-122.9]],
 1024715:[[14.7,-1050.6,-158.7,-1051.9,-159.4,-1078.9,-159.4,-1078.8,-128.9,-1049.7,-128.9,-1049.7,-157.4],
  [18.7,-1068.2,-156,-1068.2,-159.4,-1078.9,-159.4,-1078.8,-128.9,-1068.8,-128.9,-1068.8,-134,-1069.7,-135.9,-1069.7,-152.2,-1068.8,-153.4,-1068.8,-155.9],
  [24.6,-1076.7,-147.6,-1076.7,-139.6,-1072.2,-139.6,-1072.2,-147.6]],
 1024716:[[19.6,-1091.1,-155.7,-1105.9,-155.7,-1108.6,-142.7,-1107.2,-129.5,-1100.4,-129.4,-1100.4,-129.9,-1089.5,-129.9,-1089.5,-132.3,-1078.8,-132.3,-1078.8,-159.4,-1091.1,-159.4],
  [21.2,-1089.5,-134.5,-1089.5,-132.3,-1078.8,-132.3,-1078.8,-155.3,-1089.3,-155.3,-1089.3,-151.3,-1088.7,-150.5,-1088.8,-135.6],
  [24.5,-1085.7,-146.7,-1085.7,-139.1,-1082,-139.1,-1082,-146.7]],
 1024717:[[15.7,-1110.8,-138.1,-1108.6,-142.8,-1105.9,-155.7,-1105.9,-159.4,-1124.8,-159.4,-1124.8,-124.6,-1108.1,-124.6],
  [21.1,-1110.8,-138.1,-1124.8,-139.2,-1124.8,-131,-1109.1,-129.4],
  [24.4,-1121,-136.3,-1121.3,-132.7,-1114.6,-132.2,-1114.3,-135.8]],
 1024725:[[12.6,-1094.3,-238.8,-1094.3,-208.3,-1085.1,-208.3,-1085.1,-177.8,-1078.8,-177.9,-1078.8,-208.3,-1060.2,-208.3,-1060.2,-238.8,-1072.5,-238.8],
  [18.1,-1085.1,-208.3,-1060.2,-208.3,-1060.2,-238.8,-1094.3,-238.8,-1094.3,-208.3],
  [21,-1072.5,-215.4,-1072.5,-208.3,-1060.2,-208.3,-1060.2,-238.8,-1072.5,-238.8,-1072.5,-232.5,-1072,-232.4,-1072,-215.4],
  [21,-1089.7,-214.7,-1094.3,-214.7,-1094.3,-208.3,-1089.7,-208.3]],
 1024726:[[14.5,-1078.8,-205.3,-1078.9,-177.8,-1048.9,-177.8,-1048.9,-205.3,-1069.5,-205.3],
  [21.4,-1069.4,-200.2,-1069.5,-205.3,-1078.8,-205.3,-1078.9,-182.5,-1069,-182.5,-1069,-200.2],
  [24.7,-1076.2,-196.6,-1077,-195.4,-1076.9,-189.6,-1076.2,-188.8,-1071.9,-188.9,-1071,-189.6,-1071,-195.6,-1072,-196.7]],
 1024727:[[32.1,-933,-225.2,-933,-237.5,-1019.2,-237.5,-1019.2,-224.4,-1026.2,-224.4,-1026.2,-208.3,-1048.9,-208.3,-1048.9,-192,-1036.2,-192,-1036.2,-179.3,-1031.5,-179.3,-1031.5,-178,-928.8,-178,-928.8,-180,-924.3,-180,-924.3,-192.1,-936.4,-192.1,-936.4,-197.7,-933.9,-197.4,-931.4,-197.6,-929.8,-198.1,-928.3,-198.8,-926.3,-200.2,-924.7,-202.1,-923.5,-204.3,-922.8,-206.7,-922.7,-209.2,-923.2,-211.7,-923.8,-213.2,-925.1,-215.3,-926.9,-217.1,-929,-218.4,-931.4,-219.2,-933.9,-219.4,-936.3,-219.1,-936.3,-225.2],
  [64,-1023.3,-192,-1036.2,-192,-1036.2,-179.3,-1031.5,-179.3,-1031.5,-178,-928.8,-178,-928.8,-180,-924.3,-180,-924.3,-192.1,-942.2,-192.1,-942.6,-225.2,-933,-225.2,-933,-237.5,-1019.2,-237.5,-1019.2,-224.4,-1014.8,-224.4,-1014.7,-214.7,-1022.1,-214.7,-1022.1,-201.9,-1014.7,-201.9,-1014.7,-192],
  [150.6,-1023.3,-192,-1036.2,-192,-1036.2,-179.3,-1031.5,-179.3,-1031.5,-178,-928.8,-178,-928.8,-180,-924.3,-180,-924.3,-192.1,-971.5,-192.1,-971.7,-225,-933,-225.2,-933,-237.5,-1019.2,-237.5,-1019.2,-224.4,-1014.8,-224.4,-1014.7,-214.7,-1022.1,-214.7,-1022.1,-201.9,-1014.7,-201.9,-1014.7,-192],
  [155.2,-1014.8,-227.5,-1014.7,-214.7,-1022.1,-214.7,-1022.1,-201.9,-1014.7,-201.9,-1014.6,-189.3,-1006.1,-189.3,-1006.1,-190.9,-971.5,-191.1,-971.7,-225.6,-1006.2,-225.6,-1006.2,-227.5],
  [168.3,-971.7,-225.6,-1006.2,-225.6,-1006.1,-190.9,-971.5,-191.1],
  [175.9,-998.2,-217.7,-999.5,-216.9,-1001,-215.5,-1002.2,-213.9,-1003.2,-211.6,-1003.7,-209.1,-1003.7,-207.6,-1003.3,-205.6,-1002.6,-203.7,-1001.5,-202,-1000.2,-200.5,-998.5,-199.3,-996.7,-198.4,-994.7,-197.9,-992.7,-197.8,-990.7,-198.1,-988.3,-199,-986.6,-200.1,-985.1,-201.5,-983.9,-203.1,-982.9,-205.5,-982.6,-207.5,-982.6,-209.5,-983,-211.5,-983.7,-213.4,-984.9,-215.1,-986.7,-216.8,-987.9,-217.7,-990.3,-218.6,-992.3,-219,-994.3,-218.9,-996.3,-218.5]],
 1080841:[[15.3,-1045.6,-142.2,-1045.6,-131.8,-1015.3,-131.8,-1015.3,-157.8,-1016.3,-158.8,-1017.5,-159.4,-1045.6,-159.4],
  [21,-1040,-142.2,-1045.6,-142.2,-1045.6,-131.8,-1015.3,-131.8,-1015.3,-143.7,-1024.8,-143.7,-1024.8,-143.3,-1025.1,-142.6,-1025.8,-142.1,-1026.5,-141.9,-1040,-141.9]],
 1080842:[[15.2,-1045.5,-127.4,-1049.7,-127.4,-1049.7,-122.2,-1045.6,-122.2,-1045.6,-98.5,-1017.7,-98.5,-1015.8,-99.4,-1015.3,-100.6,-1015.3,-131.8,-1045.6,-131.8],
  [22.4,-1045.6,-131.8,-1045.6,-98.5,-1017.7,-98.5,-1015.8,-99.4,-1015.3,-100.6,-1015.3,-131.8],
  [25.9,-1035.3,-120.5,-1035.3,-116.4,-1031.1,-116.4,-1031.1,-120.5],
  [25.9,-1043.5,-122.2,-1045.6,-122.2,-1045.6,-117.5,-1043.6,-117.5]],
 1088760:[[44.2,-1028,-49.5,-1028,-41.4,-1070.8,-41.3,-1070.7,-18.8,-987,-19,-987,-46.4,-974.4,-46.4,-974.4,-78.3,-993.8,-78.3,-993.8,-80,-994,-80.1,-1012.5,-80.1,-1012.5,-78.2,-1028,-78.2],
  [54.3,-974.4,-76,-1028,-76,-1028,-41.4,-1070.8,-41.3,-1070.7,-18.8,-987,-19,-987,-46.4,-974.4,-46.4],
  [67.6,-1014.2,-39.5,-1070.8,-39.4,-1070.7,-25.9,-1025.4,-26,-1025.4,-23.9,-1011.1,-23.9,-1011.1,-26,-987,-26,-987,-39.6,-1005.6,-39.5,-1005.6,-49.3,-1011.8,-49.3,-1011.8,-42.8,-1014.2,-42.8],
  [67.6,-987.8,-64.2,-1012.4,-64.3,-1012.5,-53.5,-987.9,-53.3],
  [77,-1014.2,-39.5,-1070.8,-39.4,-1070.7,-25.9,-1025.4,-26,-1025.4,-23.9,-1011.1,-23.9,-1011.1,-26,-987,-26,-987,-39.6],
  [79.5,-1025.4,-37.7,-1025.4,-23.9,-1011.1,-23.9,-1011.1,-37.7],
  [96.2,-1024.2,-36.6,-1024.2,-25,-1012.2,-25,-1012.2,-36.6]]
}
// Estimated services on the measured horizontal plates. Candidate centres
// were tested against all higher plates with 2.52/3.75/5.9 m setbacks.
// [local x, local z, surveyed height, clearance group].
const roofPlant={
 1024707:[[-1037,-60,38.4,1],[-1036,-72,38.4,1]],
 1024708:[[-1059,-61,13.3,2],[-1056,-72,13.3,2],[-1052,-54,13.3,1]],
 1024709:[[-1090,-66,23.1,2],[-1079,-66,23.1,2],[-1097,-73,23.1,2],[-1097,-59,23.1,2]],
 1024711:[[-1144,-107,73.7,1],[-1144,-151,73.7,1],[-1146,-129,92.8,1]],
 1024712:[[-1114,-111,23.1,2],[-1103,-111,23.1,2],[-1091,-120,23.1,1],[-1119,-120,23.1,1]],
 1024713:[[-1057,-107,14,2],[-1056,-119,14,2]],
 1024715:[[-1056,-141,14.7,2],[-1057,-151,14.7,2],[-1064,-133,14.7,1],[-1065,-146,14.7,1]],
 1024716:[[-1100,-147,19.6,2],[-1099,-137,19.6,2]],
 1024717:[[-1116,-153,15.7,2],[-1115,-143,15.7,1]],
 1024725:[[-1079,-221,18.1,2],[-1080,-231,18.1,2]],
 1024726:[[-1056,-185,14.5,2],[-1055,-197,14.5,2],[-1063,-192,14.5,2]],
 1024727:[[-958,-209,64,2],[-960,-186,150.6,2],[-959,-219,64,2],[-1021,-186,150.6,2]],
 1080841:[[-1022,-150,15.3,2],[-1033,-150,15.3,2],[-1025,-137,21,1]],
 1080842:[[-1025,-115,22.4,2],[-1024,-105,22.4,2],[-1035,-105,22.4,2],[-1025,-125,22.4,2]],
 1088760:[[-1034,-32,77,2],[-1058,-33,77,2]]
}
// The two neighbouring groups often approach together. They share the
// same paint cursor, including after one of the groups cancels, so each
// tile draws exactly once and in the original seeded order.
function materials(k){
 if(k.shared.theatreSigns)return k.shared.theatreSigns
 const task=k.shared.theatrePaint??=playbills(k)
 if(k.phases)k.phases(task.paint)
 else task.paint()
 return task.value
}
function playbills(k){
 const T=k.T,rand=k.rng(1728),tiles=new Map(),jobs=[]
 const atlas=k.tex(2048,2048,c=>{
   const black='#191719',amber='#e6b667',bulb='#fff7cf'
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const txt=(s,x,y,w,pt,col,font='bold 1px Georgia')=>{
     c.font=font.replace('1px',pt+'px');c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   function tile(key,x,y,w,h,draw){
     tiles.set(key,[x,y,w,h])
     jobs.push(()=>{
       c.save();c.translate(x,y)
       c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
     })
   }
   c.textAlign='center';c.textBaseline='middle'
   // Twelve original miniature playbills. Each window composes a cut-paper
   // image with lettering, with crops for the secondary poster cases.
   const gro='900 1px Arial',rom='bold 1px Georgia'
   function path(col,points,pt=0){
     c.beginPath()
     for(let p of points){
       if(p.length===6)c.bezierCurveTo(...p)
       else c.lineTo(...p)
     }
     if(pt){c.strokeStyle=col;c.lineWidth=pt;c.stroke()}
     else {c.fillStyle=col;c.fill()}
   }
   function light(x,y,r,col){
      let g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
      fill(x-r,y-r,2*r,2*r,g)
   }
   const oval=(x,y,rx,ry,a,col)=>{
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fill()
   }
   const metal=(x,w)=>{
      let g=c.createLinearGradient(x,0,x+w,0)
      for(let [p,col] of [[0,'#7e431e'],[.28,'#fff8c1'],[.49,'#e2a249'],[.83,'#a96820'],[1,'#ffe195']])g.addColorStop(p,col)
      return g
   }
   function marqueeSky(y,w,h,scale=1){
     const ivory='#fff6d7'
     for(let i=0;i<2;i++)for(let x=-7;x<w;){
       const width=(10+rand()*19)*scale
       const top=y-h*(.11+.65*rand()+abs(x/w-.5)*.4)*(i?.68:1)
       const col=i?'#07153b':'#224b9b'
       fill(x,top,width+1,y-top,col)
       if(rand()>.57){
         fill(x+3,top-4,width-7,5,col)
         if(rand()>.5)fill(x+width*.5,top-15,1,13,col)
       }
       for(let v=top+3;v<y-3;v+=6)for(let u=x+2;u<x+width-2;u+=4*scale)if(rand()>.51)
         fill(u,v,1.7,2.6,rand()>.7?'#ffb633':i?'#567eba':'#b1e5ff')
       x+=width
     }
     for(let t of S){
       c.save();c.translate(w*.5,y);c.scale(t,1)
       // Piano keys recede along the edge of the street.
       const proj=j=>1/(1+j*.272),v=j=>proj(j)*w*.68
       for(let j=0;j<19;j++){
         let a=v(j),b=v(j+1)
         path(ivory,[[a,a*.26],[b+.9,b*.26+.47],[b+5,b*.04+1.1],[a+4,a*.04]])
         if(![2,6].includes(j%7)){
           const m=v(j+.79),n=v(j+1.31)
           path('#01091c',[[m,m*.177],[n,n*.177],[n+5,n*.03],[m+5,m*.03]])
         }
       }
       c.restore()
     }
   }
   function posterArt(i,lines,sub,bg,fg,accent,font,theatre){
     const noct='#100d19',ivory='#fff5d0',wine='#9d1334',fire='#ed3035'
     fill(0,0,256,384,bg)
     switch(i){
       case 0:
         gradient(0,0,256,384,'#060e40','#0b68cc')
         light(119,213,124,'#c1daff')
         for(let x=0;x<40;x++)dot(rand()*256,30+rand()*178,.45+rand()*.89,'#c8ecff9b')
         marqueeSky(261,256,98)
         c.save();c.translate(127,108);c.rotate(-.093)
         txt('HELL’S',2,-20,226,75,'#060f32',gro);txt('KITCHEN',2,42,230,77,'#071136',gro)
         txt('HELL’S',-2,-25,226,75,'#ffdf30',gro);txt('KITCHEN',-2,37,230,77,'#ffce17',gro)
         c.restore()
         txt('A   B R O A D W A Y   S T O R Y',129,189,202,10,ivory,gro)
         break
       case 1:
         fill(0,0,256,384,'#acc2bf')
         c.save();c.translate(126,198);c.rotate(.061)
         for(let j=0;j<3;j++){
           c.rotate(-.065);fill(-117,-138,237,285,j===2?'#fff7e7':j?'#a8a5a2':'#572426')
         }
         for(let j=0;j<17;j++)fill(-116,-122+j*16,235,1,'#92b4bd')
         fill(-95,-136,1,281,'#d6625b')
         for(let j=0;j<13;j++)dot(-108,-119+j*20,3,black)
         c.rotate(-.108)
         for(let [word,y] of [['JOHN',-79],['PROCTOR',-29],['IS THE',19],['VILLAIN',63]])
            txt(word,4,y,188,47,y>0?'#dd142f':'#221e20',gro)
         path('#c21924',[[-91,76],[156,60,143,82,-89,93],[-141,93,69,76,91,90]],5)
         c.restore();break
       case 2:
         gradient(0,0,256,384,'#300821','#c51a3c')
         for(let j=-5;j<=5;j++){
           const x=128+j*26
           path('#620b24',[[128+j*11,0],[x-10,200],[x-25,359],[x,351],[x+2,217],[128+j*15,0]])
           path('#fc66763e',[[128+j*12,0],[x-9,200],[x-19,359],[x-12,355],[x-5,215],[128+j*17,0]])
         }
         for(let t of S)path('#ffc37349',[[128+t*125,8],[174,342],[34,359]])
         light(131,214,118,'#ffb66fbf')
         fill(125,230,6,127,metal(125,6))
         c.save();c.translate(128,222);c.rotate(-.26)
         // Vintage ribbon microphone and shock mount.
         path('#f2ca7b',[[-37,-9],[-38,68,34,69,37,-9]],6)
         for(let s of S)dot(s*36,-9,6,black)
         for(let j=-1;j<=1;j+=2)oval(0,j*13,29,27,0,metal(-29,58))
         fill(-29,-14,58,28,metal(-29,58))
         for(let j=-5;j<=5;j++)for(let s of S)fill(s*3,j*6-2,s*(24-j*j*.51),4,noct)
         c.restore()
         for(let t of S)for(let j=0;j<15;j++)dot(127+t*117,65+j*18,2,'#fff6c2')
         txt('GYPSY',128,105,226,86,'#3f0116',font);txt('GYPSY',128,101,226,86,'#ffe69f',font)
         txt('A   M U S I C A L   F A B L E',128,305,213,11,ivory,gro)
         break
       case 3:
       case 4:{
         let pop=i===3
         gradient(0,0,256,384,pop?'#f81932':'#141017',pop?'#83112a':'#46323b')
         if(pop)for(let v=29;v<363;v+=12)for(let x=5;x<256;x+=12)dot(x+v%2,v,2.3,'#ffc73d54')
         path(pop?'#ffda6ab3':'#ddd8d86a',[[146,234],[0,102],[0,346],[157,261]])
         c.save();c.translate(154,211);c.rotate(pop?-.28:.17)
         for(let t of S){
           let x=t*37,col=pop?ivory:'#9d9ba1'
           dot(x,-3,37,noct);dot(x,-3,34,col)
           for(let j=0;j<5;j++)dot(x+19*sin(tau*j/5),-3+19*cos(tau*j/5),10,noct)
           dot(x,-3,4,noct);fill(t*5,76,t*18,68,noct)
         }
         fill(-53,30,111,64,noct);fill(-92,45,44,25,noct);fill(-95,36,11,43,noct)
         fill(-49,35,101,1.5,ivory);fill(-44,43,86,41,pop?fire:'#3f3437')
         txt(pop?'★':'35  MM',0,65,68,22,ivory,gro);c.restore()
         light(76,254,39,'#fff0c583')
         txt(lines[0],131,104,235,pop?89:81,noct,font);txt(lines[0],127,100,235,pop?89:81,ivory,font)
         if(!pop)fill(12,145,228,6,fire)
         break
       }
       case 5:
         gradient(0,0,256,384,'#ffefca','#af592c')
         for(let j=0;j<7;j++)for(let i=0;i<3;i++){
           const x=29+29*j,y=147+i*54
           fill(x,y,25,50,['#2b4662','#553434','#ffac4d','#8d6054','#c87640'][(i+j*3)%5])
           path('#fff5bb88',[[x,y],[x+21,y],[x+22,y+48]])
         }
         for(let t of S)fill(128+t*105,137,8,176,noct)
         fill(16,137,223,7,noct);fill(16,306,223,7,noct)
         txt(lines[0],128,96,238,68,noct,font)
         break
       case 6:{
         fill(0,0,256,384,'#164a57')
         for(let j=-7;j<=7;j++)path('#cc521f',[[128,229],[128+406*sin(j*.45),229+406*cos(j*.45)],[128+406*sin(j*.45+.24),229+406*cos(j*.45+.24)]])
         dot(126,228,73,'#ffc440')
         c.save();c.translate(117,233);c.rotate(-.43)
         path(noct,[[-111,-8],[39,-8],[44,-12,78,-13,93,-53],[93,50],[79,13,39,8,24,9],[-111,9]])
         oval(93,0,8,52,0,'#e6a352')
         path(noct,[[-49,4],[-90,6,-84,48,-48,48],[35,48],[73,48,70,9,46,7]],9)
         for(let j=0;j<3;j++){fill(-39+j*19,-32,9,66,noct);fill(-44+j*19,-33,18,6,noct)}
         c.restore();fill(0,53,256,85,'#d5471d')
         for(let j=0;j<2;j++)txt(lines[j],128,76+39*j,232,44,'#fff1bf',rom)
         break
       }
       case 7:
         gradient(0,0,256,384,'#411915','#ecac54');dot(128,183,54,'#ffe391')
         for(let x=0;x<256;x+=6){let v=198+rand()*38;fill(x,v,7,384-v,'#2d2027')}
         for(let j=0;j<16;j++){
           const w=119/(1+j*.22)
           fill(128-w,217+w,w*2,1+w/23,'#825641')
         }
         for(let t of S)path('#edbf80',[[128+t*119,374],[128,212],[128+t*109,374]])
         for(let j=0;j<6;j++){
           const h=141/(1+j*.38),x=129-h,y=218+h*.26
           fill(x,y-h*.81,1.4+h*.038,h,noct);fill(x-.12*h,y-h*.74,h*.29,h*.045,noct)
           path(noct,[[x,y-h*.74],[129,218]],1.2)
         }
         txt('THE',128,64,117,22,ivory,gro);txt('OUTSIDERS',128,109,238,72,ivory,gro);break
       case 8:
         fill(27,103,189,211,'#7b4127')
         c.save();c.translate(121,224);c.rotate(-.14)
         fill(-88,-108,178,201,'#fff5cd')
         for(let j=0;j<21;j++)fill(-71,-83+j*8,87+rand()*60,3,j%4===1?noct:'#ba9168')
         c.rotate(-.16);fill(-91,-14,194,44,fire);txt('TOP  SECRET',6,8,181,33,ivory,gro);c.restore()
         for(let j=0;j<2;j++){
           fill(16,52+j*39,224,38,noct);txt(lines[j],128,73+j*39,211,40,ivory,gro)
         }
         break
       case 9:
         light(125,194,133,'#ca6a38')
         for(let j=0;j<5;j++)oval(128,226,75-j*3,101-j*3,0,j%2?noct:metal(50,151))
         oval(128,226,59,85,0,'#394637')
         for(let j=0;j<41;j++)dot(128+68*sin(j*tau/41),226+93*cos(j*tau/41),2.2,ivory)
         path('#efd7a561',[[81,247],[161,164],[176,181],[90,272]])
         path('#fff7d9',[[124,313],[116,257],[133,241],[104,212],[146,201],[125,179],[135,141]],1.6)
         path('#fff7d9',[[134,243],[151,244],[181,264]],1.1)
         for(let j=0;j<2;j++)txt(lines[j],128,69+j*36,232,j?46:22,ivory,rom)
         break
       case 10:
         for(let j=0;j<5;j++){
           c.save();c.translate(128,226);c.rotate(tau*j/5)
           path('#fc3943',[[0,-111],[62,31],[-61,32]])
           for(let s of S)for(let n=0;n<10;n++)dot(n*s*3.3,-98+8*n,2.6,ivory)
           c.restore()
         }
         dot(128,226,41,'#77152c');dot(128,226,35,'#bd1738')
         txt('NYC',128,228,65,36,ivory,gro);txt('SMASH',128,93,226,76,ivory,font);break
       case 11:
         gradient(0,0,256,342,'#0f0b12','#740e21');light(129,181,102,'#f6271c')
         for(let t of S){
           for(let x=0;x<255;x+=6){
             let h=(14+rand()*81)*(abs(x-128)+16)/140
             path(noct,[[x-16,219],[x,219-h*t],[x+13,219]])
           }
           for(let j=0;j<6;j++){
             const pt=[[139,183]]
             for(let k=0;k<9;k++)pt.push([139+rand()*54*t+k*5*t,183+rand()*73+k*8])
             path('#ff8d60a0',pt,.8)
           }
         }
         txt('STRANGER',128,78,233,48,fire,rom);txt('THINGS',128,118,205,47,fire,rom);break
     }
     gradient(0,304,256,80,'#120f1600','#160f15')
     fill(0,0,256,34,'#120f16')
     txt(theatre+'    •    NYC',128,18,226,13,ivory,gro)
     fill(0,33,256,1.4,amber)
     txt(sub,128,348,221,13,'#fff7d2',gro)
     txt('B   R   O   A   D   W   A   Y',128,369,207,10,'#e1d1ba',rom)
     // Light fleck and ink irregularities are fixed at atlas creation.
     for(let j=0;j<367;j++)fill(rand()*256,31+rand()*298,1,1.5,j%2?'#100e1d26':'#fff4c536')
   }
   venue.forEach(([theatre,title,sub,bg,fg,accent],i)=>{
     let font=i===0||i===1||i===4||i===7||i===8?'900 1px Arial':i===2||i===3?'italic bold 1px Georgia':'bold 1px Georgia'
     let lines=title.split('|')
     tile('bill'+i,i%4*512,floor(i/4)*128,512,128,(w,h)=>{
       fill(0,0,w,h,black);fill(2,2,w-4,h-4,bg)
       fill(11,13,490,2,fg);fill(11,111,490,2,fg)
       for(let t=0;t<45;t++)for(let y of [7,121])dot(10+11.18*t,y,2.97,bulb)
       if(!i){
          const grad=c.createLinearGradient(0,14,0,114)
          grad.addColorStop(0,'#143b7b');grad.addColorStop(1,'#3172af')
          fill(7,14,498,97,grad)
          for(let x=8;x<505;x+=8){
            const y=104-38*rand()
            fill(x,y,9,111-y,'#112652')
            for(let t=y+2;t<109;t+=4)if(rand()>.48)fill(x+2,t,1.5,2,'#ffc754')
          }
          txt('REMEMBER   WHERE   DREAMS   BEGIN',256,25,436,16,bulb,'bold 1px Arial')
          txt('HELL’S KITCHEN',257,63,466,61,'#0e1d3b',font)
          txt('HELL’S KITCHEN',255,60,466,61,'#ffcf44',font)
          txt('A NEW MUSICAL ON BROADWAY',256,101,390,16,bulb,'bold 1px Arial')
       }else{
          txt(title.replace('|',' '),256,55,476,72,fg,font)
          txt(sub,256,96,442,21,fg,'bold 1px Arial')
       }
     })
     tile('poster'+i,i%8*256,384+floor(i/8)*384,256,384,()=>{
       posterArt(i,lines,sub,bg,fg,accent,font,theatre)
     })
     tile('blade'+i,i*128,1152,128,512,(w,h)=>{
       const deck=['#151619','#8e2425','#1b1919','#1c202a','#650f18','#343930','#9b2933','#225eaa','#e9daa4','#171819','#8a2430','#1f1614'][i]
       const bulbInk=i===8?'#4b2519':i===7?'#fff8df':'#ffe1a5'
       fill(0,0,w,h,'#211f21');fill(5,4,118,504,deck)
       c.strokeStyle=i===7?'#75a3cd':i===8?'#745a2d':'#b59062';c.lineWidth=2;c.strokeRect(8,9,112,494)
       if([1,3,4,6].includes(i))for(let x of [6,122])for(let y=9;y<508;y+=9.8)dot(x,y,2,bulb)
       let v=theatre.replaceAll(' ','')
       for(let j=0;j<v.length;j++){
         const y=19+(j+.5)*(476/v.length),sz=min(87,500/v.length)
         txt(v[j],67,y+1.8,90,sz,'#18171c',gro)
         txt(v[j],64,y,90,sz,bulbInk,gro)
       }
     })
   })
   for(let j=0;j<misc.length;j++)tile(j,j%8*256,1664+floor(j/8)*50,256,50,(w,h)=>{
      if(j===7){
        // Narrow oxblood valance, with its own slanted, ivory shop script.
        fill(0,0,w,h,'#761b32')
        c.save();c.translate(127,26);c.scale(1.89,1)
        txt(misc[j],.8,1.5,115,42,'#301720','italic bold 1px Georgia')
        txt(misc[j],0,.1,115,42,'#ffefd9','italic bold 1px Georgia')
        path('#e8be95',[[-61,16],[-37,19,14,14,51,18]],1.5)
        c.restore();return
      }
      if(j===16){
        gradient(0,0,w,h,'#452527','#261e1d')
        txt('S A R D I ’ S',74,15,122,18,bulb,rom)
        fill(12,26,124,1.5,amber)
        txt('R E S T A U R A N T',74,37,123,13,bulb)
        fill(148,0,108,h,'#761b32')
        txt('234   W',201,25,85,32,'#f7dcd7','1px Georgia')
        return
      }
      if(j===17){
        // Six separate glass letters, then two narrow paper menus.
        fill(0,0,w,h,'#16281f')
        for(let i=0;i<6;i++){
           const x=i*34+17,t="SARDIS"[i]
           light(x,24,24,'#2bcb7b')
           c.font='40px Arial';c.lineWidth=3;c.strokeStyle='#42f495'
           c.strokeText(t,x,26,25)
           txt(t,x,25,25,40,'#daffe7','1px Arial')
           if(i===5)path(bulb,[[x-13,12],[x-10,4]],2.6)
        }
        for(let i=0;i<2;i++){
           const x=204+i*26
           fill(x,0,26,50,i?'#ecd7a3':'#efe6cc')
           fill(x+4,3,17,2,'#7b1818')
           for(let y of [8,21,34]){
              fill(x+8,y,9,1.7,'#7d5532')
              for(let j=1;j<5;j++){
                fill(x+4,y+j*2,12+j%2*3,.94,'#75593b')
                fill(x+20,y+j*2,2,.92,'#442d18')
              }
           }
        }
        return
      }
      if(j===29){
         fill(0,0,188,h,'#24221c')
         txt('Cocktails',91,26,165,43,'#fff0d3','italic bold 1px Georgia')
         for(let i=0;i<2;i++){
            const x=188+i*34
            gradient(x,0,34,50,'#211845','#8566ef')
            dot(x+17,23,12,i?'#ff5050':'#ffb040')
            for(let j=-2;j<=2;j++)fill(x+3,21+j*3,29,1,'#33152f')
            path('#231838',[[x,27],[x+13,35],[x+23,25],[x+33,29],[x+33,50],[x,50]])
            for(let j=0;j<5;j++)path(i?'#9545c4':'#66befa',[[x+16,31],[x+j*8,48]],1)
         }
         return
      }
      if(j===8){
        fill(0,0,w,h,'#151029')
        for(let n=0;n<4;n++){
          light(32+64*n,24,31,'#932347')
          txt('BOWL'[n],32+64*n,27,54,43,'#9f172b',gro)
          txt('BOWL'[n],32+64*n,25,52,43,'#ff5145',gro)
        }
        return
      }
      if(j===18){
        gradient(0,0,w,h,'#492162','#da1955')
        for(let n=0;n<31;n++)path('#ffe79629',[[128,53],[n*11-27,0],[n*11-21,0]])
        txt('Lucky Strike',130,26,216,41,'#83121f','italic bold 1px Georgia')
        txt('Lucky Strike',128,23,214,41,'#fff4c7','italic bold 1px Georgia')
        return
      }
      if(j===22){
        fill(0,0,w,h,'#8f2127')
        for(let n=0;n<27;n++)for(let y of [5,45])dot(5+9.45*n,y,2,bulb)
        txt('FOOD    •    ARCADE',128,25,223,29,bulb,gro)
        return
      }
      const s=misc[j],r=[7,16,17,20,24,28,34].includes(j),avenue=j===13||j===14
      fill(0,0,w,h,r?'#8b201c':avenue?'#174c3c':'#1c2022')
      fill(1,2,254,1,amber);fill(1,47,254,1,amber)
      txt(s,128,26,242,j===7||j===20?46:32,r?'#ffe0a5':'#f9f2d8',j===7||j===20?'italic bold 1px Georgia':'bold 1px Arial')
   })
   // The last row after the forty-second shop sign has enough space for
   // a miniature nighttime skyline, the little model labels and the
   // blackened metal numbers over the former exhibit entrance.
   tile('ferrySky',512,1914,1024,50,()=>{
      const rng=k.rng(3447)
      gradient(0,0,1024,50,'#0e1d39','#c25533')
      for(let j=0;j<117;j++){
         const x=rng()*1022,y=2+rng()*25
         fill(x,y,1.244,.968,'#f6d9b4')
      }
      for(let j=0;j<140;j++) {
         const x=j*7.455-2,h=5+rng()*rng()*35,y=50-h
         fill(x,y,7.9,h,'#252739')
         if(rng()<.236)fill(x+4,y-3,.941,4,'#222333')
         for(let b=y+2;b<51;b+=2.348)for(let a=0;a<2;a++){
            if(rng()<.517)fill(x+2+a*3,b,1.577,1.417,rng()<.57?'#c68a64':'#e9cf98')
         }
      }
   })
   tile('modelTag',1536,1914,256,50,()=>{
      fill(0,0,256,50,'#182530')
      txt('M  A  N  H  A  T  T  A  N',128,17,223,16,'#ffeecc',rom)
      fill(47,28,162,1,'#887962')
      txt('N  E  W     Y  O  R  K',128,38,114,9,'#e7c088')
   })
   tile('houseNo',1792,1914,256,50,()=>{
      gradient(0,0,256,50,'#302a26','#1c1b1a')
      for(let s of S){
         const x=128+s*85
         for(let t of [-2,0,2])fill(x-34,25+t*1.871,71,1,'#ba9054')
      }
      txt('216',128,27,86,42,'#0b0c0b',rom)
      txt('216',127,25,86,42,'#ffe0ab',rom)
   })
   for(let j=0;j<12;j++)tile('name'+j,j%6*340,1965+floor(j/6)*41,340,41,()=>{
      fill(0,0,340,41,j===1||j===2?'#7e1d18':'#231e19')
      txt(venue[j][0]+'  THEATRE',170,21,328,33,bulb)
   })
   tiles.set('arcade0',[1468,1814,34,50]);tiles.set('arcade1',[1502,1814,34,50])
   tiles.set(29,[1280,1814,188,50])
   tiles.set('plaque',[0,1764,147,50]);tiles.set('number',[148,1764,107,50])
   for(let i=0;i<6;i++)tiles.set('mint'+i,[256+i*34,1764,34,50])
   for(let i=0;i<2;i++)tiles.set('list'+i,[460+i*26,1764,26,50])
   // One printed ticket lobby, a second lit entrance and a box office.
   // Fill the unused area below poster 12 in the original sheet.
   const gradient=(x,y,w,h,a,b)=>{
      const g=c.createLinearGradient(x,y,x,y+h)
      g.addColorStop(0,a);g.addColorStop(1,b);fill(x,y,w,h,g)
   }
   const flare=(x,y,R)=>{
      const g=c.createRadialGradient(x,y,0,x,y,R)
      g.addColorStop(0,'#fff3cbbf');g.addColorStop(1,'#ffbd6300')
      fill(x-R,y-R,2*R,2*R,g)
   }
   tile('counter',1024,768,256,384,(w,h)=>{
      gradient(0,0,w,h,'#e2b976','#3c2015')
      for(let j=0;j<9;j++)fill(28*j,1,2,h,'#351c18a8')
      fill(36,59,184,128,'#542d1e');fill(41,64,174,118,'#e6c68f');fill(44,67,168,112,'#211e1f')
      txt('TICKETS',128,88,133,25,bulb)
      fill(60,107,136,2,amber)
      for(let i=0;i<4;i++){
         fill(64,119+i*14,58+rand()*28,4,'#b69476');fill(162,119+i*14,29,4,amber)
      }
      fill(0,308,w,76,'#321f1a');fill(3,335,w,6,'#70422a')
      for(let side of S){
         const x=128+side*81
         fill(x-36,242,72,49,'#28272a');fill(x-31,246,62,39,'#373940')
         fill(x-5,289,10,24,black);fill(x-25,309,50,4,black)
         for(let j=0;j<4;j++)fill(x-35,346+j*4,74,3,j%2?'#d6ad70':'#ffedc5')
         flare(x,30,66);dot(x,28,10,bulb)
      }
   })
   for(let alt=0;alt<2;alt++)tile(alt?'door2':'lobby',alt?1280:1536,768,alt?256:512,384,(w,h)=>{
      c.scale(w/256,1)
      gradient(0,0,256,h,alt?'#b28c52':'#b34d31','#160e10')
      for(let j=0;j<12;j++){
         const x=22*j-6
         fill(x,16,1,314,'#150c1168')
         fill(x+2,260,18,45,'#eabc6035')
      }
      for(let j=0;j<3;j++){
         const x=49+j*79
         fill(x-35,101,70,196,'#391d14');fill(x-31,104,62,189,amber)
         fill(x-29,106,58,185,alt?'#29312b':'#3a1413')
         fill(x-25,110,50,112,'#e9b66538')
         for(let t=0;t<8;t++)fill(x-24+t*6,110,2,111,'#f0c49116')
         if(j!==1){
           fill(x-22,130,44,64,black);fill(x-20,132,40,60,alt?'#65402c':'#641f1f')
           dot(x,157,15,amber);dot(x,157,11,'#702229')
           for(let n=0;n<3;n++)fill(x-15,177+n*4,31,2,amber)
         }else{
           fill(x-24,119,48,164,'#170e0e')
           for(let n=0;n<11;n++)fill(x-24,222+n*5,48,2,'#d39b5f')
           fill(x-18,133,36,14,'#9d2d24');txt('EXIT',x,141,30,11,bulb,'bold 1px Arial')
         }
      }
      gradient(0,296,256,90,alt?'#6b5646':'#7c3421','#1d1617')
      for(let j=0;j<14;j++)fill(0,298+j*j*.43,256,1,'#d6a66755')
      for(let x of [28,128,228]){
         fill(x-1,0,2,52,amber);flare(x,50,58)
         for(let j=-2;j<=2;j++){
           fill(x+j*7-1,45,2,24-j*j*4,amber)
           dot(x+j*7,66-j*j*4,j?4:7,bulb)
         }
         fill(x-21,42,42,4,amber);fill(x-16,46,32,3,'#fff4dc')
      }
      gradient(0,364,256,20,'#230e0c00','#170d0c')
   })
   // Stretch each foyer across adjacent pairs of doors, with a separate
   // storefront crop for the start of the next bay.
   for(let i=0;i<3;i++)tiles.set('foyer'+i,[1536+i*170,768,170,384])
   for(let i=0;i<2;i++)tiles.set('foyer'+(i+3),[1280+i*128,768,128,384])
   tile('times',512,1915,278,48,()=>{
     fill(0,0,278,48,'#152020');fill(3,2,272,44,amber);fill(5,4,268,40,'#1c2023')
     txt('MATINEE   •   EVENING',139,24,250,19,bulb,'bold 1px Arial')
   })
   tile('access',798,1915,124,48,()=>{
     fill(0,0,124,48,'#163d63');txt('ACCESS',62,24,106,22,'#ffffff','bold 1px Arial')
   })
   // Fictional sketches in Sardi’s. Pack the narrow remaining sign row.
   for(let i=0;i<10;i++)tile('sketch'+i,928+i*110,1915,108,48,()=>{
     c.scale(1,.3333)
     const ink=i%2?'#2c1f1a':'#482426'
     fill(0,0,108,144,'#401e0f');fill(5,6,98,132,'#805720')
     gradient(7,8,94,128,['#967453','#725748','#afa07f'][i%3],['#be9d75','#c7a77d','#d1b794'][i%3])
     const coat=['#2b3238','#7a362a','#3d4553','#844e42','#3b302b'][i%5]
     path(coat,[[14,123],[22,103],[35,95],[43,81],[68,86],[86,100],[93,125]])
     path('#e8c687',[[37,91],[51,101],[67,89],[56,115],[47,114]])
     const line=(path,width=2)=>{
       c.strokeStyle=ink;c.lineWidth=width;c.beginPath()
       for(let [x,y] of path)c.lineTo(x,y)
       c.stroke()
     }
     c.save();c.translate(54,60);c.rotate((i%3-1)*.26)
     if(i%2)c.scale(-1,1)
     const w=18+i%5*2,jaw=i%3?10:16
     c.beginPath();c.moveTo(-w,-6)
     c.bezierCurveTo(-w-7,-54,w+1,-52,w+1,-10)
     c.bezierCurveTo(w+6,2,w*.5,10,jaw,24)
     c.bezierCurveTo(jaw-6,36,-w,21,-w,-6)
     c.fillStyle=['#d99865','#bf8468','#945940','#f0b481','#ebad96'][i%5]
     c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke()
     c.fillStyle=ink;c.beginPath();c.moveTo(-w-2,1)
     c.bezierCurveTo(-w-15,-32,-w+12,-41,0,-40)
     c.bezierCurveTo(18,-46,33,-28,17,-18)
     c.bezierCurveTo(3,-18,-14,-29,-w-2,1);c.fill()
     if(i%3===0)for(let j=0;j<7;j++)dot(-w-3,-24+7*j,8-j*.387,ink)
     if(i%2)line([[-w+2,-16],[-12,-14],[-7,-15]],3)
     line([[5,-14],[16,-16],[19,-14]],2)
     for(let t of [-8,12]){
       line([[t-4,-5],[t,-8],[t+6,-6]])
       dot(t+2,-5,1.76,ink)
       if(i%4===1){c.strokeStyle=ink;c.lineWidth=1.7;c.beginPath();c.arc(t,-4,9,0,tau);c.stroke()}
     }
     line([[3,-6],[10,5],[1,6]],1.7)
     if(i%4===2)line([[-4,10],[4,8],[13,11]],4)
     line([[-7,11],[-3,14],[9,14],[14,11]],2.2)
     line([[-6,12],[2,19],[11,15]])
     c.restore()
     line([[18,110],[22,100],[39,90],[43,79]],2)
     line([[65,85],[81,94],[91,109]],2)
     line([[39,90],[42,107],[52,97],[65,111],[67,92]])
     if(i%2)for(let j=0;j<4;j++)line([[42,95+j*3],[60,100+j*2]])
     for(let j=0;j<3;j++)line([[23+j*4,124],[32+j*6,112+j*4],[40+j*4,123],[64+j*4,117],[80,119]],1.3)
   })
   // Reserve the free quadrant for the two original horizontal campaigns
   // and four repeatable sections of the Herts sgraffito. The latter use
   // the same sheet, under diffuse lighting instead of the lightbox shader.
   tile('shubertShow',1536,1152,512,152,(w,h)=>{
     gradient(0,0,w,h,'#070d44','#095593')
     light(256,118,215,'#329bf3a0');light(193,133,72,'#ffae438c')
     marqueeSky(131,w,75,.89)
     for(let j=0;j<2;j++)path('#cedaff2b',[[j*512,16],[j*512+118-j*236,0],[169+j*123,140]])
     c.save();c.translate(256,73);c.rotate(-.033)
     txt('THE    ALICIA    KEYS    MUSICAL',0,-47,274,17,'#f8eedc',gro)
     for(let j=5;j>=0;j--)txt('HELL’S KITCHEN',j,j,462,78,j?'#071232':'#ffdb21',gro)
     txt('B R O A D W A Y     •     N E W   Y O R K',0,52,257,13,'#f2fafc',gro)
     c.restore()
   })
   tile('gypsyShow',1702,1502,346,162,(w,h)=>{
     gradient(0,0,w,h,'#1c0619','#5e031b')
     light(193,92,129,'#e32240')
     for(let i=0;i<30;i++)path('#f45c6539',[[171,142],[16*i-49,0],[16*i-36,0]])
     for(let s of S)path('#ffca7938',[[174+s*156,0],[176+s*45,162],[173-s*101,162]])
     // Fan of individually drawn ostrich plumes behind the microphone.
     for(let j=-7;j<=7;j++){
       c.save();c.translate(170,145);c.scale(1.54,1);c.rotate(.215*j)
       const length=98+23*cos(j*.24)
       for(let t of S)for(let q=0;q<12;q++){
         let y=-length+8+q*4.2,r=14-q*.86
         path(q%3?'#ffac6e':'#f85d63',[[0,y+25],[t*r,y+11,r*t*.73,y+3,r*t*.11,y]],2.5)
       }
       path('#ffdd89',[[0,0],[0,-length]],1.5);c.restore()
     }
     c.save();c.translate(177,75);c.scale(1.47,1);c.rotate(.231)
     fill(-5,28,10,82,metal(-5,10))
     path(metal(-35,70),[[-35,-12],[-36,68,36,68,35,-12]],7)
     oval(0,0,27,41,0,'#211622');oval(0,-3,24,36,0,metal(-26,52))
     for(let j=-4;j<=4;j++)for(let s of S)fill(3*s,j*6-3,s*(20-j*j*.422),3.8,'#271918')
     for(let s of S)dot(s*35,-9,5,'#fff3c4')
     c.restore()
     for(let j=0;j<74;j++)dot(rand()*w,rand()*h,.48+rand()*1.5,'#ffdd9984')
     gradient(0,126,w,36,'#25051900','#270516')
     txt('A   M U S I C A L   F A B L E',173,144,299,16,bulb,gro)
   })
   const ivory='#e5dbca',chalk='#cac1b2',slate='#4b4851',sand='#97918a'
   const reliefBase=(w,h,base=slate)=>{
      gradient(0,0,w,h,'#292834',base)
      for(let j of [3,7]){
        c.strokeStyle=j===3?chalk:sand;c.lineWidth=j===3?3:1.5;c.strokeRect(j,j,w-j*2,h-j*2)
      }
   }
   function scroll(x,y,s,r=0){
      c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)
      path(ivory,[[-48,31],[-53,1,-20,-33,12,-32],[56,-30,62,30,17,29],[-11,28,-12,-10,10,-11],[21,-15,31,2,17,8]],2.7)
      for(let j=0;j<10;j++){
        let a=j*.558-2.78
        oval(11+26*cos(a),26*sin(a),3.1,9.7,a-.417,j%3?chalk:sand)
      }
      dot(14,7,6,chalk);dot(15,7,3,slate)
      for(let j=0;j<5;j++){
        let Y=23-j*8
        oval(-32+j*4,Y,4,12,1.03-j*.05,chalk);oval(-44+j*6,Y-8,3.2,9,-.5,sand)
      }
      c.restore()
   }
   function rosette(x,y,r){
      c.save();c.translate(x,y)
      for(let i=0;i<9;i++){
        c.rotate(tau/9)
        oval(0,r*.5,r*.19,r*.506,.07,ivory)
        oval(0,r*.42,r*.083,r*.35,.13,sand)
      }
      dot(0,0,r*.28,slate);dot(0,0,r*.16,ivory);c.restore()
   }
   tile('scroll',1702,1436,346,66,(w,h)=>{
     reliefBase(w,h)
     for(let i=0;i<5;i++){
       c.save();c.translate(35+i*69,33);c.scale(1,i%2?-1:1)
       scroll(0,0,.58);rosette(30,8,11);c.restore()
     }
   })
   tile('etch',1896,1304,152,132,(w,h)=>{
     reliefBase(w,h,'#948675')
     for(let t of S)for(let s of S)scroll(76+t*39,66+s*33,.48,.55*s*t)
     dot(76,66,42,chalk);dot(76,66,39,slate);dot(76,66,37,sand)
     rosette(76,66,35)
   })
   tile('crest',1536,1436,166,228,(w,h)=>{
     reliefBase(w,h)
     for(let s of S){
       c.save();c.translate(83,114);c.scale(s,1)
       scroll(33,84,.7,.13);scroll(41,-84,.62,2.78)
       for(let i=-1;i<2;i++)scroll(60,i*50,.44,i*.55)
       for(let j=0;j<3;j++){
          let q=j*4
          path(j===1?sand:ivory,[[0,-80+q],[33,-80+q],[52-q,-63],[52-q,56],[28,80-q],[0,80-q]],3.2)
       }
       path(chalk,[[0,-45],[41,-19,42,33,0,40]],2)
       path(ivory,[[0,-2],[27,14,35,-14,41,-19],[39,15,9,28,0,19]])
       path(ivory,[[0,26],[21,33,3,47,16,49],[3,47,0,53,0,57]])
       c.restore()
     }
     rosette(83,85,19);rosette(83,176,9)
     fill(63,105,40,4,ivory);fill(69,135,28,5,ivory);fill(75,141,16,13,chalk);fill(67,152,32,4,ivory)
   })
   tile('relief',1536,1304,360,132,(w,h)=>{
     reliefBase(w,h)
     for(let t of S){
       c.save();c.translate(180,66);c.scale(t,1)
       scroll(91,18,1.04,-.24);scroll(125,-28,.67,.25)
       scroll(44,-27,.44,-.14);rosette(149,22,17)
       path(chalk,[[7,-59],[28,-49],[48,-50],[29,-40],[29,35],[9,43],[0,51]],3.1)
       path(ivory,[[36,43],[52,24,50,11,38,-1],[54,-11,53,-19,55,-27],[75,-6,50,41,36,43]])
       fill(18,-38,7,69,ivory);fill(16,25,12,9,sand);fill(13,-39,17,5,chalk)
       c.restore()
     }
     oval(180,61,18,37,0,ivory);oval(180,61,15,34,0,sand);oval(180,61,14,30,0,chalk)
     rosette(180,17,13)
   })
 })
 const lights=k.tex(128,128,c=>{
   c.fillStyle='#412e22';c.fillRect(0,0,128,128)
   for(let x of [32,96])for(let y of [32,96]){
     let g=c.createRadialGradient(x,y,0,x,y,31)
     g.addColorStop(0,'#ffffff');g.addColorStop(.27,'#fff5db');g.addColorStop(.31,'#f6ba57');g.addColorStop(.42,'#b57432');g.addColorStop(1,'#4c301e')
     c.fillStyle=g;c.fillRect(x-32,y-32,64,64)
   }
 })
 lights.wrapS=lights.wrapT=T.RepeatWrapping
 const art=new T.MeshBasicMaterial({map:atlas,toneMapped:false}),lamp=new T.MeshBasicMaterial({map:lights,toneMapped:false})
 art.userData.noShadow=lamp.userData.noShadow=true
 const mural=new T.MeshStandardMaterial({map:atlas,roughness:.87,bumpMap:atlas,bumpScale:.0014})
 // The entry canopies have polished metal panels with individual recessed
 // tungsten fixtures. The dense chains of bulbs belong on the outside rims.
 const soffitMap=k.tex(256,256,c=>{
    const rng=k.rng(24108)
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
    function pool(x,y,r,col){
      let g=c.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
      rect(x-r,y-r,r*2,r*2,g)
    }
    rect(0,0,256,256,'#423127')
    for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=128){
      let g=c.createLinearGradient(x,0,x+64,0)
      g.addColorStop(0,'#49342a');g.addColorStop(.37,'#5b4534');g.addColorStop(.92,'#473833');g.addColorStop(1,'#51473b')
      rect(x+1,y+1,62,126,g)
      rect(x+1,y+2,62,1,'#927559');rect(x+1,y+1,1,125,'#78634a')
      rect(x,y,64,1,'#211b18');rect(x,y,1,128,'#211a13')
      for(let j=0;j<14;j++)rect(x+rng()*62,y+2,1.2,122,j%2?'#fff9c90a':'#12151713')
    }
    for(let x of [32,160])for(let y of [64,192]){
      pool(x,y,52,'#f5aa5388');pool(x+40,y,21,'#efb16c3b')
      let g=c.createRadialGradient(x,y,0,x,y,12)
      for(let [f,col] of [[0,'#fffdea'],[.6,'#ffffec'],[.68,'#f5c674'],[.8,'#372111'],[.93,'#231916'],[1,'#cc935500']])g.addColorStop(f,col)
      rect(x-12,y-12,24,24,g);pool(x,y,26,'#ffc05445')
    }
 })
 soffitMap.wrapS=soffitMap.wrapT=T.RepeatWrapping
 const soffit=new T.MeshBasicMaterial({map:soffitMap,toneMapped:false})
 soffit.userData.noShadow=true
 const flagMap=k.tex(512,512,c=>jobs.push(()=>{
   const rng=k.rng(11277)
   const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   rect(0,0,512,512,'#95918d')
   for(let j=0;j<4;j++)for(let f=0;f<3;f++){
     const x=128*j,y=512*f/3
     const g=c.createLinearGradient(x,y,x+76,y+153),t=146+rng()*15|0
     g.addColorStop(0,'rgb('+(t+4)+','+(t+1)+','+(t-2)+')')
     g.addColorStop(1,'rgb('+(t-4)+','+(t-5)+','+(t-7)+')')
     rect(x,y,128,171,g)
     rect(x,y,128,.82,'#635a54');rect(x,y,.64,171,'#6a6159')
     rect(x+1.2,y+.9,126.4,.62,'#ddcfc2');rect(x+1,y+1,.55,169,'#d2c6b8')
   }
   for(let j=0;j<3100;j++)rect(rng()*512,rng()*512,.37+rng()*1.4,.41+rng(),j%3?'#62574b5c':'#d6c8ac88')
   for(let j=0;j<37;j++){
      const x=rng()*512,y=rng()*512,r=rng()*17+.4
      const g=c.createRadialGradient(x,y,.23,x,y,r)
      g.addColorStop(0,j%3?'#55473543':'#bda77e5b');g.addColorStop(1,'#69625900')
      rect(x-r,y-r,2*r,2*r,g)
   }
 }))
 flagMap.wrapS=flagMap.wrapT=T.RepeatWrapping
 const paving=new T.MeshStandardMaterial({map:flagMap,bumpMap:flagMap,bumpScale:.0021,roughness:.755})
 const boxGlass=new T.MeshStandardMaterial({color:0xb7cbc9,roughness:.17,metalness:.16,transparent:true,opacity:.159,depthWrite:false})
 boxGlass.userData.noShadow=true
 const shade=new T.MeshBasicMaterial({color:0xffe8bc,toneMapped:false})
 shade.userData.noShadow=true
 const value={art,tiles,lamp,mural,soffit,paving,boxGlass,shade}
 let cursor=0
 function paint(){
    if(cursor===jobs.length&&k.shared.theatreSigns)return
    const end=k.phases?min(cursor+(cursor<36?4:9),jobs.length):jobs.length
    while(cursor<end)jobs[cursor++]()
    if(cursor<jobs.length){k.phases(paint);return}
    k.shared.theatreSigns=value
    delete k.shared.theatrePaint
 }
 return {value,paint}
}
// The block steps back after its historic fourteen bays, with a lower
// two-bay return beside the Paramount. The street drops over one metre.
const pressEdge=-1070.633,pressAngle=.00168
const bayWidth=i=>i<14?5.969:6.244
const bayX=i=>pressEdge+min(i,14)*5.969+max(0,i-14)*6.244+.5*bayWidth(i)
const bayZ=x=>-18.794-(x-pressEdge)*pressAngle
const dinerX=(bayX(5)+bayX(6))*.5
function pressSheet(k){
   if(k.shared.press43)return k.shared.press43
   const {T}=k,tiles=new Map()
   const map=k.tex(512,512,c=>{
      const rand=k.rng(31238)
      const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
      const point=(x,y,w,h,col,a=0)=>{
         c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
      }
      function rule(x,y,w,h,a,b){
         const g=c.createLinearGradient(x,y,x,y+h)
         g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
      }
      function line(p,col,width){
         c.strokeStyle=col;c.beginPath();c.lineWidth=width
         for(let u of p)if(u.length===2)c.lineTo(...u);else c.bezierCurveTo(...u)
         c.stroke()
      }
      const words=(s,x,y,w,pt,col,f='bold *px Arial')=>{
         c.font=f.replace('*',pt);c.fillStyle=col;c.fillText(s,x,y,w)
      }
      const panel=(key,x,y,w,h,fn)=>{
         tiles.set(key,[x,y,w,h])
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         fn(w,h);c.restore()
      }
      c.textBaseline='middle';c.textAlign='center'
      const white='#fff8e5',tan='#deb875',navy='#18212a',ox='#ae1e20',black='#14161b',ss='#b5aea1',frost='#e7dfd3',shadow='#605950'
      // Paired heraldic animals & shields above the limestone entry.
      function supporters(color){
         point(128,74,32,46,color)
         for(let s of S){
            c.save();c.translate(128,0);c.scale(s,1)
            point(71,88,27,13,color,-.413)
            line([[63,83],[73,65,55,52,63,37],[66,31,55,22,48,28]],color,13)
            line([[64,54],[43,65],[24,49]],color,8)
            line([[66,72],[47,78],[21,76]],color,7)
            line([[80,84],[110,105],[79,110]],color,8)
            line([[62,89],[60,112],[32,110]],color,7)
            line([[86,86],[135,67,85,23,103,21],[112,18,116,29,108,32]],color,5)
            for(let j=0;j<7;j++)point(72+j*3.1,56-j*3.37,5-j*.17,22-j*1.138,color,.844)
            point(50,26,11,9,color,.29)
            point(47,22,6,13,color,-.375)
            point(38,29,12,4,color,-.221)
            c.restore()
         }
      }
      panel('gargoyle',0,0,256,128,()=>{
         rule(0,0,256,128,'#423f3b','#938878')
         c.save();c.translate(1,6);supporters('#3a3836');c.restore()
         supporters(frost)
         c.save();c.translate(0,2);supporters(ss);c.restore()
         point(128,73,27,41,shadow);point(128,72,25,39,frost)
         point(128,73,23,36,'#c3baaa')
         for(let s of S){
            point(128+s*51,25,3,2,shadow)
            for(let i=0;i<5;i++){
              const x=128+(72+2.431*i)*s
              line([[x,63-i*3],[x+11*s,46-i*3]],shadow,1.6)
            }
         }
      })
      panel('cap',256,0,128,128,()=>{
         rule(0,0,128,128,ss,shadow)
         for(let j=0;j<2;j++)for(let i=0;i<5;i++){
            const x=13+25*i,y=36+j*49
            point(x,y+8,14,29,shadow);point(x,y,12,27,ss)
            for(let t of S)for(let n=0;n<4;n++)point(x+t*5,y-9+6*n,2,9,t===1?frost:'#716a61',t*.71)
            point(x,y-15,7,6,frost);point(x,y-14,4,4,shadow)
         }
         for(let i=0;i<6;i++)rect(0,105+i*4,128,4,i%2?shadow:ss)
      })
      panel('grille',384,0,128,128,()=>{
         rule(0,0,128,128,'#41332a','#28231f')
         for(let i=0;i<10;i++)rect(i*13,0,4,128,'#605341')
         for(let i=0;i<6;i++)rect(0,i*22,128,2,'#a09270')
      })
      panel('press',0,128,384,65,()=>{
         rule(0,0,384,65,'#352a21',black)
         words('229    WEST    43RD',192,27,342,31,white,'bold *px Georgia')
         words('N  E  W     Y  O  R  K',192,51,201,12,tan)
      })
      panel('clock',384,128,128,65,()=>{
         rect(0,0,128,65,black);words('229',64,26,88,32,ss,'bold *px Georgia')
         words('T I M E S    B U I L D I N G',64,48,116,10,tan)
      })
      panel('tacos',0,193,512,94,()=>{
         rect(0,0,512,94,'#fffef8')
         words('LOS TACOS No. 1',256,35,484,57,black,'900 *px Arial Black')
         for(let i=0;i<4;i++){
            const x=88+i*113
            words(['ASADA','POLLO','ADOBADA','NOPAL'][i],x,75,93,18,black,'italic bold *px Arial')
            if(i<3)for(let j=0;j<4;j++){
               const a=j*PI/4
               line([[x+56+sin(a)*6,75+cos(a)*6],[x+56-sin(a)*6,75-cos(a)*6]],ox,1.3)
            }
         }
      })
      panel('menu',0,287,256,114,()=>{
         rect(0,0,256,114,'#e4d8ba')
         for(let i=0;i<3;i++){
            const x=i*83+45
            words(['TACOS','QUESADILLAS','BEBIDAS'][i],x,13,74,13,ox)
            for(let j=0;j<6;j++){
               const y=28+j*14
               words((i===2?['AGUA','JAMAICA','HORCHATA','TAMARINDO','LIMÓN','CAFÉ']:['ADOBADA','ASADA','POLLO','NOPAL','CON TODO','SALSA'])[j],
                 x-9,y,53,8.5,black)
               rect(x+19,y,9+6*rand(),2,black)
            }
         }
      })
      panel('parking',256,287,128,114,()=>{
         rect(0,0,128,114,'#11141b');words('P',64,43,89,79,'#f13d2f','900 *px Arial')
         words('P A R K',64,94,115,22,white)
      })
      panel('tile',384,287,128,114,()=>{
         rect(0,0,128,114,'#93877b')
         for(let i=0;i<6;i++)for(let j=0;j<5;j++)
           rect(i*21.333+1,j*22.8+1,20.1,21.6,['#ede7d7','#ede5dc','#ebe2ce'][(i+j*j)%3])
      })
      panel('flag',0,401,256,50,()=>{
         rect(0,0,256,50,ox);words('LOS  TACOS  NO. 1',128,26,224,24,white)
      })
      panel('door',256,401,256,50,()=>{
         rect(0,0,256,50,navy);words('ENTRANCE    229',128,26,212,22,white)
      })
      panel('stamp',0,451,256,61,()=>{
         rule(0,0,256,61,'#372e21','#1d1814')
         words('THE TIMES BUILDING',128,29,232,24,white,'bold *px Georgia')
      })
      panel('west',256,451,128,61,()=>{
         rect(0,0,128,61,ox);words('EXIT',62,22,84,31,white);words('DO NOT ENTER',63,45,111,12,white)
      })
      panel('open',384,451,128,61,()=>{
         rect(0,0,128,61,black);words('24   HOURS',64,21,111,18,white);words('PARKING',64,42,111,18,tan)
      })
   },true)
   map.anisotropy=4
   const art=new T.MeshBasicMaterial({map,toneMapped:false}),cast=new T.MeshStandardMaterial({map,roughness:.914,bumpMap:map,bumpScale:.009})
   cast.name='Times Annex • stonework';art.name='Times Annex • lettering';art.userData.noShadow=true
   return k.shared.press43={art,cast,tiles}
}
function block(k,b,lod,big){
 const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 const m=far?null:materials(k)
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const stone=k.finish('ashlar'),pale=k.finish('limestone'),yellow=k.finish('yellowbrick'),brick=k.finish('brownbrick'),redbrick=k.finish('redbrick'),buff=k.finish('buffbrick'),plaster=k.finish('cream'),pane=k.finish('shopglass'),mirror=k.finish('glass')
 const memo=new Map(),M=new T.Matrix4(),V=new T.Vector3(),plane=new T.PlaneGeometry(),lip=new T.BoxGeometry()
 lip.setIndex(Array.from(lip.index.array).slice(12,30))
 const ribbon=(x,y,z,w,h,d,c)=>k.add(lip,c,M.makeScale(w,h,d).setPosition(x,y,z),w,h,d)
 function image(i,x,y,z,w,h,a=0){
   if(far)return
   let g=memo.get(i)
   if(!g){
     let [l,t,w,h]=m.tiles.get(i)
     const pad=typeof i==='string'&&i.startsWith('lanes')?.028:1.32
     g=plane.clone()
     const uv=g.attributes.uv
     for(let n=0;n<4;n++)uv.setXY(n,(l+pad+(w-pad*2)*uv.getX(n))/2048,1-(t+1.32+(h-2.64)*(1-uv.getY(n)))/2048)
     memo.set(i,g)
   }
   const relief=i==='scroll'||i==='etch'||i==='crest'||i==='relief'||i===7||i==='number'
   k.add(g,relief?m.mural:m.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function bulbs(x,y,z,w,h,n,q,a=0,pitch=0){
   if(!near)return
   M.makeRotationFromEuler(new T.Euler(pitch,a,0,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z)
   if(pitch&&h>1.47)k.add(plane,m.soffit,M,Math.round(w/.966)*.5,Math.round(h/.91)*.5)
   else k.add(plane,m.lamp,M,n/2,q/2)
 }
 const col=(x,z,y,Y,r,c,n=7)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 const geom=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',points);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,material){
   points.array.set([...a,...b,...c,...d])
   const w=hypot(a[0]-b[0],a[2]-b[2]),h=c[1]-b[1]
   uv.array.set([0,0,w,0,w,h,0,h])
   geom.computeVertexNormals()
   k.add(geom,material)
 }
 function arch(x,y,z,w,h,t,c,n=12){
   const pt=(j,d)=>[x+(w+d)*cos(PI*j/n),y+(h+d)*sin(PI*j/n),z]
   for(let i=0;i<n;i++)face(pt(i,0),pt(i,t),pt(i+1,t),pt(i+1,0),i%2?c:cream)
 }
 function rooftop(id){
    if(far)return
    const runs=roofPlant[id]||[]
    for(let j=0;j<runs.length;j++){
      const [x,z,h,size]=runs[j],key=id+j*13,mode=key%4
      G(x,h,z,key%2?half:0,()=>{
        const painted=[0x998e80,0xaaa59f,0x9c9d9a,0x919089,0x8b938d][key%5]
        const w=1.612+size*.624,d=1.44+.23*size
        P(0,.027,0,w+.74,d+.91,0x42454a,0,-half)
        if(mode===1){
          // North-light skylight with raised flashing and glazing bars.
          B(0,.191,0,w,.39,d,slate)
          for(let s of S){
             B(0,.507,s*d*.25,w-.092,.078,d*.56,0x6f8990,0,s*.378)
             if(fine)for(let a of [-1,0,1])B(a*w*.401,.55,s*d*.25,.045,.052,d*.56,granite,0,s*.378)
          }
          return
        }
        B(0,.112,0,w+.212,.261,d+.161,gun)
        B(0,.706,0,w,.939,d,painted)
        if(!near)return
        B(0,1.203,0,w+.084,.087,d+.081,silver)
        for(let s of S)P(0,.736,s*(d*.5+.013),w*.816,.51,slate,s>0?0:PI)
        if(mode===0){
          for(let s of S)col(s*w*.226,0,1.22,1.353,.335+size*.069,gun,8)
        }else{
          for(let u of [-.26,0,.26])P(w*u,1.261,0,w*.174,d*.765,slate,0,-half)
        }
        if(size&&mode===2){
          const length=1.586*size
          B(.143,.611,(length+d)*.5,.773,.531,length+.043,silver)
          B(.143,.43,length+d*.5,.814,.839,.673,granite)
        }
      })
    }
 }
 function envelope(id,y,c,detail){
    const p=b.members[id]?.map(([u,v])=>CityGeo.rotate(u-X,v-Z,-A))
    if(!p)return
    const layers=survey[id]
    let lower=-3,last=0
    const base=p.reverse().flat()
    const low={1024712:18.944,1024716:12.041,1024711:14.931,1088760:26.76,1080841:7.11,1080842:9.08,1024727:7.45}[id]
    G(0,y,0,0,()=>{
      rooftop(id)
      for(let [H,...ring] of low?[[low,...base],...layers]:layers){
        if(id===1088760&&H===96.2)continue
        if(H>last){lower=last||-3;last=H}
        const P=[]
        for(let j=0;j<ring.length;j+=2)P.push([ring[j],ring[j+1]])
        // Decimetre rounding of the two upper brick plates both included
        // the last 10 cm at the Schoenfeld/Jacobs party wall.
        if(id===1024716&&H===19.6)for(let point of P)
           if(point[0]===-1078.8&&point[1]===-159.4)point[0]=-1078.906
        const roof=new T.BufferGeometry()
        roof.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(([u,v])=>[u,H,v]),3))
        roof.setIndex(T.ShapeUtils.triangulateShape(P.map(([u,v])=>new T.Vector2(u,v)),[]).flat().reverse())
        roof.computeVertexNormals()
        const deck=k.shared.cityAssets?.roof
        if(deck&&!far){
          const tone=new T.Color([0x79746f,0x88857d,0x76797a,0x76716d,0x6f7072][(id+floor(H))%5])
          roof.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap(([u,v])=>spot(u,v)),2))
          roof.setAttribute('color',new T.Float32BufferAttribute(P.flatMap(()=>[tone.r,tone.g,tone.b]),3))
        }
        k.add(roof,!far&&deck?deck:slate)
        for(let j=0;j<P.length;j++){
          let [x,z]=P[j],[u,v]=P[(j+1)%P.length],w=hypot(u-x,v-z)
          if(w<.006)continue
          const outer=id===1024727&&lower<32.01&&(x> -952&&u> -952)
          if(outer&&H>9&&!far)continue
          // The club dining rooms occupy both storeys behind the stepped
          // stonework. Their common opening leaves the measured party walls.
          const ticket=near&&lower<0&&(id===1024707?
            {left:-1047.878,right:-1028.241,z:-80.051,base:-.707,lintel:9.423}:
            id===1088760&&z> -19.11?{left:-1070.551,right:-974.674,z:-18.912,base:-1.692,lintel:7.707}:
            id===1088760&&z< -79.9?{left:-1012.262,right:-994.042,z:-80.087,base:-.351,lintel:4.812}:
            id===1088760&&x> -994.14?{left:-993.68,right:-974.537,z:-78.283,base:-.833,lintel:4.957}:
            id===1088760?{left:-1027.837,right:-1012.751,z:-78.226,base:-.67,lintel:5.242}:
            L.theatres.ticketWindows?.get(id))
          if(ticket&&abs(z-ticket.z)<.107&&abs(v-ticket.z)<.107&&abs(u-x)>.037&&
             ticket.right>min(x,u)&&ticket.left<max(x,u)){
            // Keep the measured facade and upper plates, cutting just the
            // storefront. Some openings straddle a footprint vertex.
            const start=u>x?max(x,ticket.left):min(x,ticket.right)
            const end=u>x?min(u,ticket.right):max(u,ticket.left)
            const Z0=z+(start-x)*(v-z)/(u-x),Z1=z+(end-x)*(v-z)/(u-x)
            const lintel=ticket.lintel??(ticket.top-y+3.071),base=ticket.base??(ticket.bottom-y+.411)
            if(abs(start-x)>.001)face([x,lower,z],[start,lower,Z0],[start,H,Z0],[x,H,z],c)
            if(abs(u-end)>.001)face([end,lower,Z1],[u,lower,v],[u,H,v],[end,H,Z1],c)
            face([start,lower,Z0],[end,lower,Z1],[end,base,Z1],[start,base,Z0],c)
            face([start,lintel,Z0],[end,lintel,Z1],[end,H,Z1],[start,H,Z0],c)
          }else face([x,lower,z],[u,lower,v],[u,H,v],[x,H,z],c)
          if(far)continue
          if(w>2.45&&(near||detail))edge([x,z],[u,v],len=>{
            B(0,H-.062,.027,len-.041,.169,.264,rock)
            if(detail)detail(w,lower,H,(x+u)*.5,(z+v)*.5,(u-x)/w)
          })
        }
      }
    })
 }
 function rail(w,x,y,z,mat=iron){
    ribbon(x,y,z,w,.127,.086,mat)
    ribbon(x,y+.773,z,w,.097,.087,mat)
    if(!near)return
    const N=ceil(w/(fine?.177:.348))
    for(let j=0;j<=N;j++)B(x+w*(j/N-.5),y+.423,z,j%6?.029:.056,.799,.049,mat)
 }
 function poster(i,x,y,z,w,h,a=0){
   G(x,y,z,a,()=>{
      B(0,0,0,w+.147,h+.145,.144,gun)
      image('poster'+i,0,0,.084,w,h)
      if(near){
        B(0,h*.5+.031,.066,w+.126,.062,.092,brass)
        B(0,-h*.5-.041,.064,w+.137,.09,.104,silver)
        for(let s of S)B(s*(w+.048)/2,0,.089,.052,h+.097,.078,silver)
      }
   })
 }
 function canopy(i,x,w,d,h,blade=0,p=1.438){
   const c=i===7?iron:i===2||i===0?0x5e211b:0x34302a
   G(x,h,0,0,()=>{
     const n=max(2,round(w/4.532))
     B(0,p*.5,d*.5,w,p,d,c)
     B(0,0,d*.5,w+.337,.139,d+.272,brass)
     B(0,p,d*.5,w+.316,.13,d+.283,bronze)
     image('bill'+i,0,p*.5,d+.062,w-.13,p-.128)
     if(near)k.night?.panel(0,p*.5,d+.062,w-.13,p-.128,[0x5695ff,0xffe897,0xff675e,0xff7577,0xff9568,0xffdf90,0xff8852,0xff9852,0xffcf5c][i]||0xffcf66)
     // Sheet metal edge channels and vented sign returns. Keep vertical
     // side panels apart from the incandescent border.
     if(near)for(let t of S){
       B(t*(w*.5-.066),p*.5,d+.092,.083,p-.068,.086,brass)
       B(t*(w*.5+.024),p*.5,.371*d,.107,p-.089,.054,bronze)
       B(t*(w*.5+.025),p*.5,d-.071,.138,p-.115,.069,brass)
       bulbs(t*(w*.5+.177),p+.008,d*.5,d+.19,.094,round(d/.121),1,t*half)
     }
     for(let s of S){
        image('bill'+i,s*(w*.5+.055),p*.5,d*.503,d-.284,p-.127,s*half)
     }
     B(0,p+.344,d-.191,w*.94,.697,.34,c)
     image('name'+i,0,p+.352,d+.006,min(w*.932,9.3),.617)
     if(near){
       bulbs(0,-.081,d*.5,w-.068,d-.076,round(w/.211),round(d/.21),0,half)
       for(let v of [.005,p])bulbs(0,v,d+.168,w+.312,.12,round(w/.123),1)
       if(fine){
         for(let u of [.27,.713])B(0,-.11,u*d,w+.169,.051,.064,bronze)
         for(let s of S)B(0,-.103,d*.5+s*(d*.5-.034),w+.216,.061,.071,brass)
       }
       for(let j=0;j<=n;j++){
          const t=(j/n-.5)*(w-.366)
          B(t,-.097,d*.507,.056,.043,d-.034,iron)
          R(t,p+1.414,.112,t,p+.046,d-.396,.033,iron,5)
          if(fine)R(t,p+1.267,.137,t,p+.068,d-.874,.024,iron,4)
       }
       for(let t of S){
         bulbs(t*(w*.5+.173),.012,d*.5,d+.184,.132,round(d/.127),1,t*half)
         B(t*(w*.5+.123),p*.5,d+.092,.071,p-.041,.067,bronze)
       }
     }
     if(blade!==0){
       const x=i===0?12.254:i===1?-12.382:i===2?13.98:i===6?6.112:i===7?.972:i===8?-2.437:blade*(w*.5-.576)
       const low=i===5,Y=low?4.113:i===2?8.294:6.948,H=low?4.337:i===2?9.047:i===8?6.229:8.417
       const span=i===5?1.401:1.593,z=1.877
       // Blade signs stand clear of the wall on a length of latticed steel.
       B(x,Y,z,.39,H,span,iron)
       for(let t of S){
         image('blade'+i,x+t*.21,Y,z,span-.071,H-.046,t*half)
         B(x,Y+t*H*.5,z,.442,.09,span+.084,gun)
       }
       if(near){
         B(x,Y,z-span*.5-.347,.095,H-.24,.113,iron)
         for(let j=0;j<=4;j++){
           const h=Y+(j*.25-.5)*(H-.427)
           B(x,h,.652,.161,.089,1.374,gun)
           if(fine&&j!==4)R(x,h,.409,x,h+(H-.428)*.25,z-span*.5+.074,.033,iron,4)
         }
         for(let s of S){
           B(x+s*.185,Y,z+span*.5,.063,H-.043,.062,bronze)
           B(x+s*.183,Y,z-span*.5,.064,H-.062,.072,iron)
         }
         if(i!==2&&i!==7)bulbs(x,Y,z+.023+span*.5,.218,H-.144,2,round(H/.126))
       }
     }
   })
 }
 function storefront(x,z,a,w,key){
   G(x,grade(x,z),z,a,()=>{
      B(0,2.174,.204,w,5.16,.498,gun)
      const n=max(2,round(w/2.32))
      for(let j=0;j<n;j++){
         const u=(j+.5-n*.5)*w/n,W=w/n
         image('foyer'+(j%5),u,1.851,.463,W,3.667)
         if(!near)continue
         P(u,1.975,.619,W,3.481,pane)
         B(u-W*.5,1.917,.652,.107,3.982,.193,iron)
         B(u,.365,.661,W,.569,.166,gun)
         if(abs(u)<.51*W)for(let t of S)B(u+t*.135,1.316,.742,.049,.741,.061,brass)
      }
      B(0,4.109,.751,w,.764,.329,iron)
      if(key!==18)image(key,0,4.119,.927,min(w-.366,10.41),.671)
   })
 }
 // The counter occupies one solid side bay under the existing canopy.
 // The most projecting ledge stays within the door threshold envelope.
 function ticketWindow(i,W,staffed){
   const w=Math.min(W-.23,1.698),br= i===5||i===9?gun:bronze
   if(staffed){
     // The actual wall has an opening. The ticket clerk, screens and a
     // back wall occupy 1.43 m of depth behind the brass service rail.
     B(0,1.617,-1.416,W,3.358,.127,ink)
     image('counter',0,1.711,-1.342,W-.088,2.826)
     B(0,2.986,-.558,W,.165,1.838,wood)
     B(0,.031,-.408,W-.044,.092,1.513,wood)
     for(let t of S){
        B(t*(w*.5+.029),1.59,-.527,.171,2.999,1.628,0x6e4738)
        if(fine){
          image('poster'+i,t*(w*.5-.067),1.994,-.559,.571,.943,-half*t)
          for(let q=0;q<5;q++)B(t*(w*.5-.096),1.287+.023*q,-.551,.097,.021,.411,q%2?cream:0xd3a147)
          B(t*(w*.5-.072),1.239,-.639,.216,.062,.818,wood)
          R(t*.527,2.92,-.555,t*.527,2.786,-.555,.091,brass,6)
          R(t*.527,2.79,-.555,t*.527,2.76,-.555,.086,white,6)
        }
        B(t*(W*.5-.061),1.842,.048,.112,4.073,.292,stone)
        B(t*(w*.5-.076),1.793,.269,.169,3.075,.184,br)
     }
     B(0,3.547,.044,W-.044,.959,.297,stone)
     B(0,1.034,.324,w,.096,.182,0x63503f)
     for(let t of S){
        const u=t*(w*.5-.313)
        B(u,1.24,.221,.32,.241,.043,iron,t*.181)
        B(u,1.101,.223,.057,.118,.063,ink)
        B(u,1.087,.23,.246,.028,.129,iron)
        P(u,1.245,.249,.26,.173,slate,t*.181)
        if(fine)P(u,1.224,.254,.097,.033,silver,t*.181)
     }
     image('times',0,2.679,-1.331,.987,.154)
     if(near)k.night?.panel(0,2.142,.358,w,1.862,0xffb868)
   }else B(0,1.687,.269,w+.151,3.276,.162,br)
   B(0,.462,.344,w,1.08,.278,i===3||i===6?0x4f4032:0x5c2826)
   for(let t of S){
      ribbon(t*(w*.25),.542,.487,w*.423,.664,.027,brass)
      ribbon(t*(w*.25),.542,.507,w*.39,.605,.019,br)
      B(t*(w*.5-.042),1.968,.408,.085,1.978,.187,brass)
   }
   if(!staffed)image('counter',0,1.947,.361,w-.083,1.831)
   P(0,1.928,.472,w-.127,1.807,m.boxGlass)
   B(0,1.032,.483,w+.179,.108,.373,granite)
   B(0,1.062,.649,w+.101,.041,.071,brass)
   B(0,1.134,.506,.428,.12,.148,dark)
   B(0,1.183,.559,.49,.035,.062,gold)
   B(0,2.603,.43,w-.103,.046,.132,brass)
   image('times',0,2.731,.485,w-.181,.194)
   B(0,3.073,.392,w+.127,.471,.297,br)
   image(i%3?2:35,0,3.077,.564,w-.061,.319)
   bulbs(0,3.205,.586,w+.04,.048,Math.round(w/.096),1)
   if(staffed){
     B(0,2.384,.41,w-.172,.068,.089,brass)
     B(0,2.515,.356,w-.169,.209,.057,0x512719)
     image('name'+i,0,2.512,.397,1.134,.126)
     for(let s of S){
       B(s*(w*.5-.133),1.825,.49,.064,1.543,.046,brass)
       ribbon(s*(w*.5-.133),2.558,.446,.142,.056,.121,cream)
       if(fine){
         for(let q=0;q<3;q++)B(s*.489,1.098+.026*q,.52,.223,.023,.207,q%2?cream:0xe7a33b,s*.11*q)
       }
     }
   }
   if(!fine)return
   // Slotted intercom and horizontal brass ledge in front of glass.
   R(-.343,1.533,.467,-.343,1.533,.516,.106,brass,12)
   for(let n=-2;n<=2;n++)P(-.343,1.533+n*.032,.521,.137-.011*n*n,.013,ink)
   image('access',-.394,1.277,.498,.211,.081)
   B(w*.181,1.165,.543,.171,.171,.137,gun,0,-.36)
 }
 function houseHours(i){
    const y=1.858,body=0x262120
    B(0,y,.259,1.371,2.149,.114,bronze)
    B(0,y,.324,1.292,2.039,.074,body)
    for(let t of S){
      B(.622*t,y,.353,.037,1.994,.064,brass)
      ribbon(0,y+.977*t,.34,1.287,.034,.095,brass)
    }
    image('name'+i,0,2.668,.384,1.066,.106)
    image(19,0,2.438,.384,.953,.145)
    image('poster'+i,-.251,1.739,.384,.629,.969)
    image('times',.307,2.183,.385,.45,.106)
    image(36,.307,1.289,.385,.45,.098)
    image('access',-.24,1.057,.383,.201,.091)
    if(near){
      P(0,y,.403,1.207,1.943,m.boxGlass)
      ribbon(0,2.961,.423,1.423,.101,.457,bronze)
      bulbs(0,2.906,.548,1.234,.108,11,1,0,half)
      image(37,.305,1.966,.384,.457,.147)
      image(38,.305,1.687,.384,.457,.147)
      if(fine){
        for(let q=0;q<5;q++)P(.291,1.46+q*.132,.382,.369,.01,brass)
        for(let s of S)for(let t of S)B(.634*t,y+.94*s,.41,.035,.035,.032,gold)
        ribbon(0,1.301,.416,1.309,.044,.072,brass)
      }
    }
 }
 function foyer(w,i,Y,doorStart=0,count=4,simple=false){
    // Each pair of doors follows the sidewalk independently. The steel frame
    // projects less than half a metre beyond the original masonry.
    if(!near){
      B(0,1.886,.053,w,4.524,.243,stone)
      B(doorStart,1.871,.203,1.933*count,3.821,.214,bronze)
      for(let j=0;j<count;j++)image('lobby',doorStart+(j+.5-.5*count)*1.932,1.658,.336,1.839,3.243)
      return
    }
    const apron=i===2?k.finish('charcoal'):stone
    const {n,W,booth}=openings(w,doorStart,count,simple)
    for(let j=0;j<n;j++){
       let x=(j+.5-n*.5)*W,dy=Y(x),entry=abs(x-doorStart)<count*W*.505
       G(x,dy,0,0,()=>{
         const set=L.theatres.ticketWindows?.has(facades[i][0])
         const staffed=!entry&&j===booth&&set
         if(!staffed&&(!entry||!set))ribbon(0,1.925,.049,W,4.635,.287,entry?iron:apron)
         ribbon(0,.197,.189,W,.594,.284,i===2?iron:granite)
         if(!entry&&!staffed&&i===2){
            for(let j=0;j<10;j++)ribbon(0,.579+j*.348,.199,W-.043,.323,.047,0x332e2b)
            B(-W*.5,.311,.221,.054,.583,.227,ink)
         }
         if(!entry){
            if(j===booth)return ticketWindow(i,W,staffed)
            if(abs(j-booth)===1&&set)return houseHours(i)
            if(j%4===1){
              B(0,1.487,.208,W*.876,2.866,.179,gun)
              for(let t of S){
                B(t*W*.221,1.416,.309,W*.417,2.619,.051,slate)
                if(near)B(t*W*.219,1.249,.359,W*.355,.093,.093,silver)
              }
              image(3,0,3.214,.301,W*.83,.291)
              if(fine){
                B(0,2.616,.349,W*.823,.108,.093,gun)
                image(4,0,2.301,.36,.407,.125)
                for(let t of S)B(t*W*.371,1.249,.372,.049,.163,.151,iron)
              }
            }else if(j%4===2||j%4===0){
              if(i===2&&j%4===2){
                B(0,1.723,.278,W*.859,2.679,.127,bronze)
                image('gypsyShow',0,1.934,.363,W*.798,1.196)
                image('name2',0,.939,.364,W*.75,.247)
              }else poster(i,0,1.88,.293,min(1.302,W*.74),2.098)
              if(near)B(0,3.211,.317,1.331,.105,.52,iron)
            }else if(near){
              if(i!==2)for(let h=0;h<10;h++)ribbon(0,.652+h*.307,.213,W,.021,.029,sand)
              B(0,3.614,.269,W,.172,.271,apron)
            }
         }else{
            if(set){
              // Recessed brass vestibule. Adjacent glass doors share the
              // reveal and a velvet queue rope behind the leading pair.
              const color=i===1||i===6?0x12423d:0x732128
              ribbon(0,3.578,.043,W-.026,1.347,.274,bronze)
              B(0,.083,-.847,W-.016,.138,2.052,color)
              B(0,3.006,-.797,W-.016,.132,1.96,wood)
              B(0,1.669,-1.841,W,3.708,.099,iron)
              image('foyer'+((i+j)%5),0,1.689,-1.778,W,3.534)
              for(let s of S){
                const t=x+s*W
                if(abs(t-doorStart)>=count*W*.505)B(s*(W*.5-.025),1.59,-.809,.097,3.119,2.131,bronze)
                if(!fine)continue
                const u=.618*s
                col(u,-.831,.14,1.151,.024,brass,6)
                col(u,-.831,1.098,1.211,.056,gold,6)
                R(u,1.104,-.831,0,.987,-.847,.029,color,5)
              }
              if(fine){
                R(0,3.027,-.915,0,2.756,-.915,.019,bronze)
                col(0,-.915,2.585,2.78,.111,cream,7)
                col(0,-.915,2.734,2.807,.138,brass,7)
              }
            }else image('foyer'+((i+j)%5),0,1.791,.216,W,3.236)
            B(-W*.502,1.882,.252,.16,3.828,.338,bronze)
            // Letter the door head itself below the shared marquee. The
            // transoms follow the sloping street, unlike the flat canopy.
            ribbon(0,3.158,.283,W,.329,.169,bronze)
            ribbon(0,3.469,.264,W,.56,.121,dark)
            image(booth>=0&&abs(j-booth)===1?2:j%3===0?6:23,0,3.158,.382,W*.787,.257)
            if(!simple&&fine&&j%3===0)image('access',.33,1.618,.35,.252,.099)
            if(!near)return
            for(let s of S){
              let u=s*W*.249
              const finish=[0x74221b,0x392c22,0x663833,0x65362b,0x303936,0x273334][i%6]
              ribbon(u,.433,.237,W*.467,.807,.215,finish)
              if(!simple){
                P(u,.452,.359,W*.402,.542,brass)
                P(u,.452,.366,W*.385,.505,finish)
                ribbon(u,.147,.358,W*.442,.167,.049,bronze)
                ribbon(u,2.889,.274,W*.452,.204,.113,brass)
              }
              P(u,1.85,.331,W*.433,2.055,pane)
              ribbon(u,.815,.342,W*.46,.069,.083,brass)
              ribbon(u,2.754,.341,W*.471,.091,.072,gold)
              B(s*.049,1.45,.322,.067,2.902,.088,bronze)
              B(s*.154,1.261,.416,.051,.576,.065,gold)
              if(fine&&!simple&&i<3){
                R(s*.156,1.517,.414,s*.156,1.517,.337,.021,brass,5)
                R(s*.156,1.014,.414,s*.156,1.014,.337,.021,brass,5)
              }
            }
            B(0,.029,.385,W,.099,.61,granite)
         }
       })
    }
    B(0,4.32,.139,w-.066,.867,.524,apron)
    B(0,4.65,.225,w,.216,.656,i===2?iron:cream)
 }
 function aperture(x,y,z,w,h,arched=true,balcony=false,shade=cream,slats=false){
   const r=w*.5,top=y+h
   B(x,y+h*.5,z,w,h,.153,gun)
   if(arched){
     arch(x,top,z+.182,r,r,.242,shade)
     const point=t=>[x+r*cos(t),top+r*sin(t),z+.097]
     for(let i=0,N=near?10:6;i<N;i++){
        const a=i*PI/N,d=(i+1)*PI/N
        face([x,top,z+.097],point(a),point(d),[x,top,z+.097],smoke)
        if(fine&&i%2===1)R(x,top,z+.139,...point(a),.031,brass,4)
     }
     B(x,top+r+.145,z+.174,.251,.458,.243,cream)
   }
   if(!near)return
   P(x,y+h*.5,z+.102,w-.183,h-.168,mirror)
   for(let t of S){
     const a=x+t*(r+.09)
     B(a,y+h*.5,z+.038,.226,h+.12,.279,shade)
     B(a,top,z+.09,.343,.229,.352,shade)
     if(slats){
       B(a+t*.317,y+h*.5,z+.026,.561,h,.233,iron)
       if(fine)for(let j=0;j<11;j++)B(a+t*.317,y+h*j/11,z+.171,.512,.042,.073,slate)
     }
   }
   ribbon(x,y-.087,z+.109,w+.413,.199,.451,shade)
   let n=max(2,round(w/.647))
   for(let j=1;j<n;j++)B(x-r+j*w/n,y+h*.49,z+.155,.054,h,.066,brass)
   for(let j=1;j<=3;j++)ribbon(x,y+h*j/3,z+.139,w,.061,.063,brass)
   if(balcony){
      B(x,y-.117,z+.344,w+.367,.16,.754,stone)
      rail(w+.333,x,y,z+.704,iron)
   }
 }
 function cornice(w,h,c,trays=true){
    B(0,h-.159,.233,w+.128,.337,.616,c)
    if(near){
      B(0,h+.074,.347,w+.176,.177,.927,sand)
      B(0,h-.539,.172,w-.074,.112,.398,cream)
      if(trays){
         const count=ceil(w/.584)
         for(let j=0;j<count;j++)B((j+.5-count/2)*w/count,h-.361,.313,.159,.353,.432,c)
      }
    }
 }
 function escape(x,y,w,stages=2,step=3.21,mat=iron){
    for(let j=0;j<stages;j++){
       const t=y+j*step
       B(x,t,.581,w,.182,1.269,mat)
       if(near){
         rail(w,x,t+.053,1.218,mat)
         for(let s of S)B(x+s*w*.49,t+.376,.61,.066,.746,1.221,mat)
         if(j+1<stages){
            const a=j%2?-1:1
            for(let d of [.213,.921])B(x,t+step*.5,d,hypot(step,4.571),.172,.084,mat,0,0,atan2(step,a*4.571))
            if(fine)for(let i=0;i<14;i++)B(x+(i/14-.5)*4.571*a,t+step*i/14,.586,.366,.068,.691,mat)
         }
         for(let i=0;i<w;i+=2.78)R(x+i-w/2,t-.69,0,x+i-w/2,t,1.133,.054,mat,4)
       }
    }
 }
 // Shubert Theatre, Booth Theatre and the two returns on Shubert Alley.
 // Pale, horizontally channelled ends frame the field of fired brick and
 // black-and-white sgraffito. The exhibition panel is below the frieze.
 const hertsBrick=k.finish('whitebrick'),stageBrick=k.finish('graybrick')
 function stonePier(x,w,h=14.36,ground=4.612){
   const span=h-ground
   B(x,ground+.5*span,.158,w,span,.421,pale)
   B(x,ground+.34,.301,w+.085,.49,.39,stone)
   ribbon(x,h-.151,.299,w+.196,.394,.537,pale)
   if(!near)return
   const n=round((span-1.268)/.476)
   for(let j=0;j<n;j++){
     const H=(span-1.268)/n
     ribbon(x,ground+.596+(j+.5)*H,.356,w-.224,H-.044,.177,pale)
   }
   image('etch',x,h-.732,.391,w*.81,.712)
   ribbon(x,h-.362,.495,w+.031,.104,.354,cream)
 }
 function hertsCrown(w,groups=3,top=true){
   ribbon(0,12.629,.187,w-.22,.118,.292,stone)
   ribbon(0,14.292,.206,w,.251,.343,pale)
   const n=2*groups-1,W=(w-1.761)/n
   for(let j=0;j<n;j++){
     const x=W*(j+.5-n*.5)
     image('relief',x,13.554,.191,W-.02,1.334)
     image('scroll',x,12.789,.183,W-.02,.26)
     if(fine){
       B(x,13.513,.223,.176,.743,.143,stone)
       ribbon(x,14.066,.316,.359,.096,.162,pale)
       for(let s of S)B(x+s*.327,14.009,.239,.679,.088,.226,cream,0,0,-s*.343)
     }
   }
   if(!top)return
   // Arched surround, dark-painted double hung windows and a set-back
   // attic in zinc above the projecting limestone cornice.
   B(0,17.956,.067,w-.112,7.565,.199,pale)
   const bay=(w-1.315)/(groups*3.8+1),glassW=bay*.855
   for(let j=0;j<=groups;j++){
     const x=(j-groups*.5)*bay*3.8
     image('crest',x,16.374,.257,bay*.975,3.379)
     if(j<groups)for(let l=0;l<3;l++){
       const u=x+bay*(.952+.947*l)
       B(u,16.327,.18,glassW,2.646,.227,ink)
       if(near){
         P(u,16.327,.316,glassW-.137,2.402,j%2?0x354149:0x33373a)
         ribbon(u,16.366,.341,glassW,.112,.087,iron)
         B(u+glassW*.426,16.314,.289,.069,2.752,.165,rock)
         if(fine)for(let t of S){
            P(u+t*.184*glassW,16.328,.333,.036,2.415,gun)
            P(u,16.319+t*.676,.335,glassW-.125,.03,gun)
         }
       }
     }
   }
   ribbon(0,14.94,.314,w-.338,.214,.363,pale)
   cornice(w,18.636,stone)
   B(0,20.328,.138,w-.054,3.029,.192,iron)
   if(near)for(let j=0,n=groups*4;j<n;j++){
     const x=(j+.5-n*.5)*(w-.96)/n,W=(w-.96)/n
     P(x,20.289,.248,W*.7,1.722,j%3?mirror:0x526169)
     ribbon(x,19.357,.285,W*.827,.162,.281,slate)
     B(x-W*.494,20.291,.298,.144,2.902,.24,gun)
   }
   ribbon(0,21.869,.238,w+.174,.331,.61,slate)
 }
 function framedField(w,h,base,art){
   const x=0,y=base+h*.5
   B(x,y,.135,w+.221,h+.214,.172,stone)
   B(x,y,.223,w+.039,h+.058,.099,art?ink:hertsBrick)
   if(art){
     image(art,x,y,.295,w-.052,h-.097)
     if(near)k.night?.panel(x,y,.295,w,h,0x4e80ff)
   }
   for(let t of S){
     ribbon(x,y+t*(h*.5+.096),.19,w+.532,.148,.256,pale)
     if(near){
       for(let j=0,n=Math.max(2,round(h/2.493));j<n;j++)
         image('crest',t*(w*.5+.292),base+(j+.5)*h/n,.252,.432,h/n-.023)
       B(t*(w*.5+.562),y,.227,.092,h+.375,.177,cream)
     }
   }
 }
 function herts(i,w,H){
   const sign=i===0?1:-1
   B(0,9.023,.044,w-.277,8.749,.133,i?hertsBrick:stageBrick)
   for(let s of S)stonePier(s*(w*.5-.927),1.871)
   // Ground-level fanlights over the three entry arches, not upper-floor
   // industrial windows. Small radial stone voussoirs spring behind the sign.
   for(let j=-1;j<=1;j++){
     const u=sign*.763+j*4.59
     arch(u,4.40,.376,1.811,1.54,.355,stone)
     if(near){
       for(let t=0;t<11;t++){
         const a=t*PI/11,d=(t+1)*PI/11
         face([u,4.4,.303],[u+1.813*cos(a),4.4+1.544*sin(a),.303],[u+1.813*cos(d),4.4+1.544*sin(d),.303],[u,4.4,.303],iron)
         if(fine)R(u,4.452,.401,u+1.777*cos(a),4.419+1.534*sin(a),.401,.032,bronze,4)
       }
       B(u,6.154,.403,.391,.662,.284,pale)
       for(let t of S)B(u+1.979*t,4.297,.338,.418,.863,.364,pale)
     }
   }
   hertsCrown(w,3,H>18.44)
   framedField(w-6.567,5.324,6.826,i?null:'shubertShow')
   if(i){
     image('scroll',0,9.313,.293,9.512,1.106)
     for(let s of S)image('crest',6.694*s,9.352,.294,2.139,3.688)
     cornice(w,14.932,stone)
   }
   canopy(i,.763*sign,13.804,3.281,3.744,sign,1.166)
   const x=sign*w*.5,r=2.232
   for(let j=0;j<7;j++){
     const ang=half*(j+.5)/7
     G(x+sign*r*sin(ang),0,-r+r*cos(ang),sign*ang,()=>{
       B(0,7.462,-.038,.539,15.32,.467,pale)
       if(near){
         B(0,4.652,.217,.556,.225,.551,cream)
         B(0,14.98,.267,.612,.346,.586,stone)
         B(0,8.864,.203,.115,7.657,.244,stone)
         B(0,1.786,.194,.416,3.217,.112,bronze)
         image('crest',0,12.993,.266,.482,1.513)
         if(fine)for(let q=0;q<12;q++)ribbon(0,5.352+q*.56,.29,.542,.061,.109,pale)
       }
     })
   }
   G(x+sign*1.692,0,-.443,sign*.792,()=>{
      B(0,4.45,.17,3.276,.722,.568,bronze)
      image('name'+i,0,4.46,.475,3.116,.446)
      poster(i,0,2.027,.361,1.532,2.529)
   })
 }
 // Majestic Theatre. Four rows of dressing-room windows form a separate
 // five-bay office wing. The large panel is hung from an angled frame with
 // the vertical sign behind it, above a black rusticated street podium.
 function majesticWall(w,offset){
   const pos=-7.036,W=27.389,wing=14.356,night=k.finish('charcoal')
   B(pos,12.574,.019,W,15.176,.107,buff)
   B(wing,11.812,.062,13.973,14.232,.168,buff)
   ribbon(pos,8.858,.159,W-.384,.34,.484,0x554236)
   ribbon(wing,4.903,.248,14.164,.371,.462,night)
   if(near){
     for(let s of S)B(pos+W*.48*s,11.527,.185,.657,13.462,.595,buff)
     for(let j=-3;j<=3;j++){
       const x=pos+j*3.427
       B(x,6.877,.273,3.122,3.283,.271,iron)
       P(x,6.85,.421,2.944,2.898,0x34322e)
       B(x-1.529,6.932,.367,.188,3.541,.334,0x383431)
       if(fine){
         for(let v=-2;v<=2;v++)B(x+.476*v,6.88,.474,.093,2.954,.129,0x524337)
         for(let h of [5.702,8.054])ribbon(x,h,.493,3.064,.144,.122,0x514339)
       }
     }
     ribbon(pos,8.331,.552,24.261,.193,.412,bronze)
     B(pos,9.129,.772,24.43,.146,1.427,0x514139,0,.28)
     ribbon(pos,8.938,1.43,24.621,.152,.171,bronze)
     for(let j=-4;j<=4;j++)R(pos+2.858*j,8.168,.447,pos+2.858*j,8.874,1.319,.054,bronze,5)
   }
   for(let j=-2;j<=2;j++){
     const u=wing+j*2.681
     for(let q=0;q<4;q++){
       const y=5.814+q*3.027,h=1.797
       B(u,y+h*.5,.151,1.177,h,.146,iron)
       if(near){
         ribbon(u,y-.077,.236,1.402,.123,.268,stone)
         ribbon(u,y+h+.108,.201,1.534,.216,.249,q===3?stone:buff)
         P(u,y+h*.5,.237,1.009,1.636,(q+j+2)%5?mirror:0x75685b)
         B(u,y+h*.544,.273,1.117,.079,.076,gun)
         if(fine&&[0,3,6,12].includes(j+2+q*5)){
           B(u,y+.176,.441,.949,.456,.588,silver)
           P(u,y+.187,.743,.878,.336,slate)
           for(let r=0;r<4;r++)P(u,y+.078+.072*r,.749,.833,.021,iron)
         }
       }
     }
     arch(u,16.901,.252,1.049,.978,.164,stone)
     B(u,17.989,.266,.243,.428,.265,stone)
     if(near)for(let t of S){
       const a=u+t*1.172
       B(a,16.03,.214,.16,2.172,.223,pale)
       ribbon(a,16.904,.277,.257,.176,.231,cream)
       ribbon(a,15.079,.284,.266,.136,.273,stone)
     }
   }
   ribbon(wing,14.707,.242,13.794,.189,.348,stone)
   ribbon(wing,18.333,.267,14.083,.379,.387,stone)
   B(wing,6.707,.673,5.391,4.277,.352,iron)
   image('gypsyShow',wing,6.734,.868,5.198,4.034)
   // Angled side-reader above the street-facing show card.
   G(wing-.242,9.878,1.644,.347,()=>{
     B(0,0,0,6.207,2.151,.344,ink)
     image('bill2',0,0,.192,6.118,2.024)
     for(let t of S)ribbon(0,t*1.092,.083,6.227,.057,.265,iron)
   })
   if(near){
     k.night?.panel(wing,6.737,.879,5.154,4.026,0xff8661)
     for(let t of S){
       const u=wing-.242+2.452*t,z=1.593-.891*t
       R(u,10.522,.108,u,10.522,z,.061,gun,5)
       R(u,9.307,.146,u,9.307,z,.061,gun,5)
       R(u,10.549,.184,u,9.317,z,.047,iron,5)
       B(wing+2.373*t,6.762,.414,.135,4.175,.631,gun)
     }
   }
   canopy(2,offset,17.396,3.586,3.811,-1,1.109)
   B(pos,18.677,.081,W-.055,.883,.664,clay)
   if(near)for(let j=0;j<47;j++)R(pos-13.21+j*.575,19.338,-.041,pos-13.21+j*.575,18.784,.647,.187,0xa44d32,5)
   G(pos,0,0,0,()=>cornice(W-.144,18.134,sand))
 }
 // The adjoining Krapp houses have different profiles despite sharing
 // pale masonry and round-arched openings. The Jacobs has a raised crest
 // over five bays. Golden has three bays and a set-back loggia.
 function showBracket(x,i,y=7.912,h=2.58){
   const w=.976,z=2.151
   ribbon(x,y+h*.5,.35,.213,.513,.302,iron)
   B(x,y+h*.5,.33+z*.5,.078,.09,z+.135,iron)
   R(x,y+h*.5-.82,.247,x,y+h*.5-.02,1.166,.037,gun,4)
   B(x,y,z,.064,h,w,0x4e3430)
   R(x,y+h*.5,z-w*.5-.109,x,y+h*.5,z+w*.5+.083,.047,bronze,6)
   R(x,y-h*.5,z-w*.5-.041,x,y-h*.5,z+w*.5+.046,.044,bronze,6)
   for(let s of S){
      image('poster'+i,x+.041*s,y+.262,z,w-.027,h-.654,s*half)
      image('name'+i,x+.043*s,y-h*.5+.332,z,w-.062,.198,s*half)
   }
 }
 function krappHouse(i,w,offset){
   const five=i===7,count=five?5:3,delta=five?3.083:3.303,X=five?5.856:.085
   const W=count*delta,top=five?11.706:11.772,r=delta*.339,base=5.556
   B(X,(top+base-.774)*.5,.103,W+1.232,top-base+1.271,.218,buff)
   if(five){
     B(-7.433,10.372,.052,11.412,11.36,.176,buff)
     B(-7.22,9.282,.187,6.772,6.637,.246,iron)
     image('poster7',-7.219,9.298,.319,6.406,6.315)
     if(near){
       k.night?.panel(-7.22,9.295,.339,6.386,6.297,0xff975e)
       for(let j=0;j<4;j++){
         const x=-11.441+2.853*j
         B(x,14.81,.146,1.272,1.907,.172,gun)
         P(x,14.917,.257,1.112,1.582,mirror)
         B(x,14.981,.314,1.09,.057,.099,iron)
         ribbon(x,13.826,.285,1.439,.177,.293,stone)
       }
     }
     escape(-7.289,13.827,9.214,2,3.124)
   }else{
     B(0,13.519,.017,18.632,4.07,.225,buff)
     B(-1.322,14.677,.223,14.616,1.702,.325,iron)
     for(let j=-4;j<=4;j++){
       const u=-1.322+j*1.617
       B(u,14.678,.49,.177,1.63,.342,pale)
       ribbon(u,15.328,.499,.358,.271,.409,cream)
       ribbon(u,14.077,.464,.473,.287,.531,stone)
     }
     ribbon(-1.322,15.56,.339,15.273,.324,.986,0x754938)
     ribbon(-1.322,13.743,.303,15.071,.287,.843,pale)
   }
   for(let j=0;j<count;j++){
     const u=(j+.5-count*.5)*delta+X,y=top-r-.311,h=y-base
     B(u,base+h*.5,.221,2*r,h,.251,slate)
     arch(u,y,.424,r,r,.209,pale,near?13:7)
     arch(u,y,.403,r+.221,r+.221,.136,stone,near?13:7)
     for(let k=0;k<(near?10:5);k++){
        const point=n=>[u+r*cos(n),y+r*sin(n),.368]
        const a=k*PI/(near?10:5),b=(k+1)*PI/(near?10:5)
        face([u,y,.368],point(a),point(b),[u,y,.368],0x333a38)
        if(fine&&k%2===1)R(u,y,.393,...point(a),.021,slate,4)
     }
     B(u,y+r+.184,.43,.226,.363,.228,cream)
     if(!near)continue
     P(u,base+h*.5,.355,2*r-.103,h-.162,j%2?0x263642:mirror)
     const frame=base+h*.586
     B(u,frame,.427,2*r+.17,.681,.214,stone)
     ribbon(u,frame+.339,.486,2*r+.218,.096,.246,cream)
     ribbon(u,frame-.328,.441,2*r+.249,.087,.22,sand)
     for(let s of S){
       const colX=u+s*(r+.133)
       B(colX,base+h*.5,.326,.242,h+.026,.282,pale)
       ribbon(colX,base+.052,.411,.382,.271,.253,stone)
       ribbon(colX,y-.037,.409,.431,.328,.266,stone)
       if(fine){
         B(colX,base+h*.5,.478,.093,h-.492,.136,cream)
         image('etch',colX,y-.021,.554,.316,.278)
       }
     }
     for(let t=-1;t<=1;t++)B(u+t*r*.519,base+h*.48,.383,.047,h*.973,.049,gun)
     for(let t of [.263,.829,1])ribbon(u,base+h*t,.402,2*r,.061,.077,slate)
   }
   ribbon(X,5.398,.288,W+.817,.277,.532,pale)
   if(five){
     ribbon(X,11.96,.264,W+1.144,.233,.534,stone)
     for(let t of S){
       const a=X+t*W*.464
       B(a,12.239,.264,1.348,.694,.368,pale)
       ribbon(a,12.479,.359,1.454,.217,.528,stone)
       col(a,.322,12.516,12.997,.106,cream,7)
     }
     // Scalloped parapet with a central cartouche and stone volutes.
     for(let j=-4;j<=4;j++){
       const h=1.532-.143*abs(j)-.046*j*j,x=X+j*1.373
       B(x,11.849+.5*h,.204,1.374,h,.378,pale)
       ribbon(x,11.852+h,.348,1.409,.139,.438,stone)
       if(j)image('scroll',x,12.437,.411,1.328,.271)
     }
     arch(X,12.754,.437,1.341,1.308,.167,pale)
     image('relief',X,12.747,.442,4.871,.99)
     image('crest',X,13.363,.473,1.248,1.58)
   }else for(let t of S){
     const x=t*7.419
     image('etch',x,10.728,.25,1.089,1.083)
     if(near){
       for(let j=0;j<3;j++)B(x+(j-1)*.188,12.149,.19,.115,.612,.132,iron)
       ribbon(x,11.869,.248,.693,.101,.243,stone)
     }
   }
   canopy(i,offset,five?13.244:10.573,3.283,3.661,five?1:-1,five?.931:1.056)
   if(near){
     showBracket(five?1.312:4.751,i,five?7.632:7.983,five?2.899:3.037)
     if(!five){
       B(-6.519,5.621,.413,5.326,.887,.47,ink)
       image('bill8',-6.517,5.632,.664,5.123,.728)
       for(let t of S)B(-6.515+t*2.181,5.831,.283,.101,1.722,.335,gun)
     }
   }
 }
 function theatre(i){
   const [id,x,z,w,a,H,finish,offset,n]=facades[i],c=k.finish(finish)
   const y=grade(x,z)
   envelope(id,y,c)
   if(far)return
   G(x,y,z,a,()=>{
     const dy=u=>grade(x+u*cos(a),z-u*sin(a))-y
     foyer(w,i,dy,offset,n)
     if(i<2)return herts(i,w,H)
     if(i===2){
       majesticWall(w,offset)
     }else if(i===3||i===6){
       const s=i===3?1:-1,h=i===3?14.031:14.658
       for(let j=-2;j<=2;j++)aperture(5.171*s+j*3.172,6.624,.133,1.644,2.588,false,false,pale)
       escape(4.527*s,6.312,17.276,2,3.057)
       for(let j=-3;j<=3;j++)image('etch',j*3.49,h-1.373,.104,1.022,1.017)
       poster(i,-s*9.164,10.149,.184,5.924,8.993)
       canopy(i,offset,12.785,3.246,3.869,s,1.388)
       if(near)showBracket(s*10.234,i,8.125,2.751)
       cornice(w,h,stone)
       G(-9.713*s,0,0,0,()=>cornice(9.883,18.626,sand,false))
     }else if(i===4){
       B(0,10.942,.194,23.172,10.712,.437,iron)
       for(let j=-3;j<=3;j++){
         aperture(j*3.114,7.424,.514,2.633,5.913,true,false,bronze)
         if(near){
           image('etch',j*3.114,15.764,.527,1.124,1.114)
           B(j*3.114-1.54,10.716,.753,.175,10.578,.311,bronze)
         }
       }
       escape(0,6.617,22.407,3,3.213,iron)
       for(let t of S)poster(i,t*14.514,10.812,.269,5.793,9.117)
       for(let j=-6;j<=6;j++)aperture(j*2.522,18.258,.123,1.274,2.29,false,false,stone)
       canopy(i,offset,15.002,3.19,3.827,-1)
       cornice(w,16.471,cream)
       cornice(w,22.76,pale,false)
     }else if(i===5){
       for(let j=0;j<6;j++)for(let row=0;row<2;row++){
         const u=3.535*(j-2.5)
         aperture(u,5.651+row*3.574,.149,1.368,2.257,false,j>=2&&row===0,pale,true)
         if(near)B(u,8.063+row*3.574,.21,1.715,.271,.286,stone)
       }
       // End doors on W 44th and W 45th sit .447 and .440 m higher
       // than their facade centres. Give the jambs clear headroom.
       canopy(i,offset,7.075,2.261,3.907,-1,1.102)
       cornice(w,13.176,cream)
       image('name'+i,3.812,4.923,.313,11.145,.657)
     }else if(i===7||i===8){
       krappHouse(i,w,offset)
     }else if(i===9){
       B(0,8.943,.078,18.742,7.52,.386,iron)
       for(let j=-3;j<=3;j++){
          const u=j*2.933
          col(u,.675,5.471,12.17,.178,pale,9)
          col(u,.675,5.344,5.711,.307,cream,9)
          col(u,.675,11.86,12.233,.308,cream,9)
       }
       for(let s of S)for(let j=0;j<2;j++)aperture(s*11.943,6.354+3.208*j,.143,1.719,1.836,false,true,sand)
       cornice(w,13.652,pale)
       rail(18.347,0,5.392,.917)
       canopy(i,offset,11.972,3.52,3.901,1)
       if(near)showBracket(-8.933,i,8.475,3.642)
     }else if(i===10){
       poster(i,0,8.86,.277,5.894,6.171)
       canopy(i,0,5.902,2.856,3.744,0)
     }
   })
 }
 function houses(){
    if(k.phases)k.phases(shubert,majestic,fortyFourth,fortyFifth,broadway)
    else {shubert();majestic();fortyFourth();fortyFifth();broadway()}
 }
 function shubert(){
    theatre(0)
    theatre(1)
 }
 function majestic(){
    theatre(2)
    theatre(3)
 }
 function fortyFourth(){
    theatre(4)
    theatre(5)
 }
 function fortyFifth(){
    theatre(6)
    theatre(7)
 }
 function broadway(){
    theatre(8)
    theatre(9)
    theatre(10)
 }
 function galleryCanopy(i,width,d,h,simple=false){
   const darkBrass=i?0x46392e:0x72553a,H=simple?.408:.787
   B(0,h+H*.5,d*.5,width,H,d,darkBrass)
   ribbon(0,h+.056,d+.031,width+.095,.122,.174,bronze)
   ribbon(0,h+H-.027,d+.049,width+.174,.097,.203,i?gun:bronze)
   ribbon(0,h+H+.052,d-.021,width+.18,.078,.226,i?iron:brass)
   if(simple)image(0,0,h+.21,d+.087,min(7.082,width-.414),.29)
   else if(!i)image('name0',0,h+.371,d+.063,10.81,.557)
   else ribbon(0,h+.365,d+.049,width-.418,.523,.057,iron)
   for(let t of S){
     B(t*(width*.5+.023),h+.364,d*.5,.121,H-.046,d+.122,darkBrass)
     if(!simple)image(i?'name1':'bill0',t*(width*.5+.097),h+.357,d*.5,d-.263,.483,t*half)
   }
   if(!near)return
   bulbs(0,h-.017,d*.5,width-.052,d-.008,21,3,0,half)
   if(!simple){
     for(let t of S)for(let j=0;j<3;j++)
       B(t*(width*.5-.147*j),h+.366,d+.105,.072,.616,.086,bronze)
     if(fine){
       const n=round(width/.188)
       for(let j=1;j<n;j++)ribbon((j/n-.5)*width,h+.676,d+.075,.078,.102,.096,darkBrass)
     }
   }
   for(let j=0;j<4;j++){
     const x=(j/3-.5)*(width-.97)
     R(x,h+H+2.477,.304,x,h+H-.047,d-.396,.024,iron,5)
     B(x,h+H+2.477,.293,.124,.185,.136,bronze)
     ribbon(x,h-.032,d*.5,.054,.036,d,brass)
   }
 }
 function alleyDoor(x,w,show,metal=iron){
   B(x,1.418,.137,w,2.723,.157,metal)
   const n=w>1.7?2:1
   for(let j=0;j<n;j++){
     const t=j?.5:-.5,u=x+t*w*(n-1)/n
     if(show){
       image(j?'door2':'lobby',u,1.527,.251,w/n-.105,2.29)
       if(near){
         P(u,1.553,.311,w/n-.145,2.193,pane)
         B(u,.313,.314,w/n-.105,.373,.123,bronze)
       }
     }else P(u,1.428,.23,w/n-.063,2.582,slate)
     if(!near)continue
     B(u,1.196,.301,w/n-.107,.081,.107,show?brass:iron)
     if(fine){
       B(u,1.203,.382,w/n-.211,.052,.061,silver)
       for(let s of S)B(u+s*(w/n*.5-.132),1.195,.347,.091,.138,.083,bronze)
     }
   }
   image(show?6:4,x,2.541,.329,.522,.155)
   ribbon(x,2.78,.215,w+.151,.111,.366,metal)
   for(let t of S)B(x+t*(w*.5-.042),1.51,.258,.078,2.961,.218,metal)
 }
 function exhibition(i,w,s){
   const width=i?15.511:16.974,service=w-width
   G(s*service*.5,0,0,0,()=>{
     B(0,7.411,.032,width,15.071,.176,hertsBrick)
     ribbon(0,.204,.153,width,.575,.138,0x4d3c37)
     hertsCrown(width,2,!i)
     if(i)cornice(width,14.913,pale)
     for(let t of S)stonePier(t*(width*.5-.719),1.419,14.355,.028)
     framedField(width-4.226,7.309,5.065,i?null:'shubertShow')
     galleryCanopy(i,width-1.273,3.164,3.589)
     if(i){
       const books=[11,4,7,3,8,10,6,2]
       for(let j=0;j<books.length;j++)poster(books[j],-1.196+(j-3.5)*1.253,1.775,.237,1.093,2.217)
       alleyDoor(5.12,1.263,false)
       image(3,5.12,3.015,.21,1.548,.296)
       if(near)k.night?.panel(-1.221,2.17,.277,9.941,1.646,0xffd392)
     }else{
       for(let j=-1;j<=1;j++)alleyDoor(j*2.234,1.932,true,bronze)
       for(let t of S){
         if(t<0)poster(0,t*4.619,1.794,.231,1.266,2.077)
         else {B(t*4.635,1.603,.204,1.458,2.661,.157,iron);image('counter',t*4.634,1.633,.303,1.338,2.484)}
       }
       // Bunting is modelled as a folded pennant on a projecting brass staff.
       if(near)for(let j=-2;j<=2;j++){
         const x=j*3.494,z=3.023
         R(x,4.182,z,x,6.945,z+1.056,.034,brass,5)
         col(x,z+1.081,6.915,7.027,.077,gold,6)
         const color=[0xaa2036,0xe7a229,0x203352,0xb63128,0xf2be36][j+2]
         const p=(q,t)=>[x+q*.848,6.893-q*.249-t*(1.579-q*.265),z+1.053+sin(q*5)*.17+q*.241-t*.557]
         for(let q=0;q<4;q++){
           const l=q/4,r=l+.25
           face(p(l,1),p(r,1),p(r,0),p(l,0),color)
           face(p(r,1),p(l,1),p(l,0),p(r,0),color)
         }
       }
       if(near)k.night?.panel(0,1.86,.355,6.49,1.574,0xffb858)
     }
     if(!near)return
     ribbon(0,3.261,.374,width-2.963,.187,.414,bronze)
     bulbs(0,3.151,.437,width-3.211,.202,round(width*3.2),1,0,half)
     if(!i)for(let x of [-3.602,3.602]){
       B(x,1.816,.279,.276,3.262,.216,pale)
       B(x,3.117,.326,.425,.261,.313,cream)
       B(x,.449,.302,.396,.841,.226,rock)
     }
   })
   // Service fly-towers are very different from the arcaded public fronts.
   // Painted window guards, square vents, cage lamps and paired exit doors.
   G(-s*width*.5,0,0,0,()=>{
     const h=i?20.865:22.292
     B(0,h*.5,.039,service,h,.136,i?hertsBrick:stageBrick)
     ribbon(0,.164,.112,service,.456,.224,iron)
     ribbon(0,h-.297,.148,service,.461,.463,rock)
     if(i)alleyDoor(1.117,2.048,false)
     else for(let t of S)alleyDoor(t*4.529,2.059,false)
     if(!i)for(let j=-1;j<=1;j++)poster([4,7,10][1+j],1.642*j,1.812,.197,1.297,2.257)
     else for(let j=0;j<2;j++)poster(j===0?1:9,-2.977+1.484*j,1.837,.205,1.274,2.248)
     galleryCanopy(i,service-.155,1.926,3.524,true)
     if(!near)return
     for(let row=0;row<2;row++){
       const n=i?4:5
       for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*1.75,y=6.286+row*3.307
         B(x,y,.121,.942,1.489,.099,ink)
         P(x,y,.181,.819,1.342,mirror)
         ribbon(x,y-.769,.201,1.064,.121,.289,stone)
         if(fine){
           for(let q=-2;q<=2;q++)B(x+.139*q,y,.223,.022,1.423,.053,iron)
           ribbon(x,y+.033,.216,.946,.052,.054,slate)
         }
       }
     }
     const span=i?5.671:7.221
     B(0,8.64,.476,span,.106,.963,gun)
     rail(span,0,8.731,.861,gun)
     for(let t of S){
       R(t*span*.488,8.634,.83,t*span*.488,7.421,.081,.048,iron,4)
       B(t*(service*.5-.235),7.39,.179,.138,14.577,.128,0x493c34)
     }
     const lampX=service*.379
     for(let x of [-lampX,lampX]){
       R(x,4.606,.077,x,4.648,.627,.034,bronze,5)
       R(x,4.648,.627,x,4.391,.706,.034,bronze,5)
       B(x,4.294,.758,.385,.164,.211,gun,.081,-.372)
     }
   })
 }
 function shirt(x,y,z,col,key){
   // Folded side pleats let the hanging jersey read in oblique views.
   G(x,y,z,0,()=>{
     R(0,.311,0,0,.518,0,.009,silver,5)
     for(let s of S){
       R(s*.217,.212,0,0,.341,0,.012,wood,4)
       face([s*.251,.082,.018],[s*.362,.044,-.017],[s*.402,.162,-.013],[s*.216,.259,-.015],col)
       face([s*.216,.259,-.015],[s*.402,.162,-.013],[s*.362,.044,-.017],[s*.251,.082,.018],col)
       B(s*.214,-.041,.008,.061,.604,.084,col,s*.127)
       B(s*.062,.254,.041,.144,.037,.041,cream,0,0,s*.349)
     }
     B(0,-.038,0,.389,.633,.089,col)
     image(key,0,.029,.066,.327,.089)
     if(fine)P(0,-.255,.048,.336,.015,brass)
   })
 }
 function souvenirs(j){
   const fabric=[0x244585,0x9b2031,0x273742,0xefcc3e,0xee5831]
   B(0,.635,-.476,1.85,.808,.763,0x522d25)
   B(0,1.074,-.453,1.873,.086,.897,wood)
   ribbon(0,.978,-.019,1.868,.088,.052,brass)
   image(abs(j)===1?40:27,0,.693,-.074,1.298,.276)
   if(abs(j)===1){
     R(-.936,2.494,-.277,.936,2.494,-.277,.025,brass,7)
     for(let t=-1;t<=1;t++){
       const color=fabric[(t+4+j)%5]
       shirt(t*.594,1.986,-.277,color,t?15:25)
       for(let u=0;u<5;u++)B(t*.554,1.152+.058*u,-.281,.427,.054,.391,fabric[(u+t*2+8+j)%5],cos(u*3.671)*.05)
     }
   }else{
     for(let u=0;u<2;u++){
       B(0,1.745+u*.629,-.322,1.882,.051,.403,wood)
       ribbon(0,1.74+u*.629,-.108,1.883,.061,.037,brass)
       for(let t=-2;t<=2;t++){
         const x=.344*t,y=1.404+.628*u
         B(x,y,-.351,.275,.395,.072,fabric[(u+t*2+12)%5])
         image('poster'+((j+2)*3+u*4+t+2)%12,x,y,-.307,.266,.39)
         if(fine)ribbon(x,1.228+u*.629,-.277,.126,.033,.069,cream)
       }
     }
     for(let t=-2;t<=2;t++){
       const x=t*.338
       col(x,-.326,2.402,2.597,.098,t%2?white:0xad2823,9)
       col(x,-.326,2.59,2.616,.101,t%2?iron:white,9)
       if(fine){
          image(39,x,2.513,-.225,.137,.047)
          B(x+.111,2.516,-.309,.064,.071,.064,t%2?white:0xad2823)
       }
     }
   }
 }
 function desserts(j){
   const cherry=0xae1622,orange=0xed4c22
   B(0,.616,-.401,1.965,.735,.929,cherry)
   B(0,1.019,-.42,2.021,.089,.987,cream)
   image(28,0,.714,.079,1.369,.253)
   if(abs(j)===1){
     for(let s of S){
       B(.912*s,1.561,-.218,.036,.999,.051,silver)
       B(.912*s,1.565,-.676,.047,1.081,.042,silver)
     }
     B(0,2.073,-.464,1.926,.081,.575,silver)
     P(0,1.565,-.148,1.799,1.009,pane)
     for(let q=0;q<2;q++){
       const y=1.121+.459*q
       B(0,y,-.397,1.873,.043,.527,white)
       ribbon(0,y,-.111,1.917,.053,.027,silver)
       for(let t=-1;t<=1;t++){
         const x=t*.564,kind=(t+3+q+j)%3
         col(x,-.454,y+.038,y+.073,.227,cream,10)
         col(x,-.454,y+.074,y+.114,.192,0x95532a,10)
         col(x,-.454,y+.112,y+.251,.196,kind===1?wood:white,12)
         col(x,-.454,y+.251,y+.274,.19,kind===0?0x961723:kind===1?0x592f20:0xf7db99,12)
         if(fine){
           for(let n=0;n<6;n++){
             const a=n*PI/3,x1=x+sin(a)*.137,z1=-.454+cos(a)*.137
             col(x1,z1,y+.26,y+.304,.041,kind===0?white:cherry,5)
           }
           ribbon(x,y+.075,-.096,.137,.075,.022,white)
           P(x,y+.086,-.082,.075,.008,iron)
         }
       }
     }
   }else{
      for(let t=-1;t<=1;t++){
        const x=.543*t
        B(x,1.483,-.565,.469,.764,.36,iron)
        B(x,1.861,-.449,.462,.086,.458,silver)
        B(x,1.609,-.305,.081,.139,.141,bronze)
        B(x,1.349,-.284,.408,.071,.213,ink)
        image(t===0?20:24,x,1.743,-.366,.438,.092)
        if(fine){
          col(x,-.238,1.393,1.525,.067,orange)
          col(x,-.238,1.519,1.544,.079,cream)
        }
      }
      image(24,0,2.378,-.611,1.751,.441)
   }
 }
 // The southern and northern retailers share a structural bay but have
 // different signs, sightlines, merchandise, and a full-depth rear wall.
 function shopWindow(s){
   const x=20.156*s,gift=s>0,accent=gift?0xb18449:0xca3420,trim=gift?bronze:silver
   G(x,0,0,0,()=>{
     B(0,3.986,.118,11.183,.964,.674,gift?iron:0xbc2725)
     if(gift)image(1,0,3.987,.468,8.271,.701)
     for(let t of S){
       B(0,3.995+t*.419,.395,11.237,.064,.261,trim)
       B(t*5.469,1.731,-1.526,.237,3.677,3.663,gun)
       if(!gift)image(t>0?28:34,3.739*t,3.939,.473,2.357,.37)
     }
     B(0,.006,-1.602,10.801,.164,3.627,gift?wood:stone)
     B(0,3.508,-1.615,10.807,.16,3.672,bronze)
     for(let j=-2;j<=2;j++){
        const q=j*2.127
        image(j&1?'door2':'lobby',q,1.816,-3.413,2.127,3.473)
        if(!near){
          image(j&1?'door2':'lobby',q,1.883,.136,2.124,3.413)
          continue
        }
        G(q,0,0,0,()=>{
          P(0,1.848,.197,2.083,3.361,pane)
          for(let t of S)B(t*1.032,1.746,.225,.075,3.657,.188,trim)
          B(0,2.865,.207,2.097,.106,.136,trim)
          B(0,3.162,-1.156,1.785,.064,.23,iron)
          bulbs(0,3.119,-1.143,1.778,.18,9,1,0,half)
          if(j){
            B(0,.229,.21,2.086,.383,.183,gun)
            B(0,.433,.256,2.113,.069,.204,trim)
            if(gift)souvenirs(j)
            else desserts(j)
            B(0,.8,-2.729,2.138,1.487,.842,accent)
            B(0,1.573,-2.703,2.141,.12,.918,trim)
            for(let u=-1;u<=1;u++)image('poster'+((u+2)*3+j+4)%12,u*.673,2.137,-2.718,.573,.863)
          }else{
            B(0,.187,.228,2.061,.217,.169,iron)
            B(0,1.407,.233,.072,2.927,.144,trim)
            image(gift?21:24,0,3.158,.124,1.717,.297)
            for(let t of S){
              B(t*.161,1.387,.325,.045,.708,.057,brass)
              if(fine)for(let u of S)B(t*.159,1.385+u*.299,.289,.054,.037,.11,brass)
            }
            image('access',.483,1.514,.241,.24,.095)
          }
        })
     }
     if(near)k.night?.panel(0,1.972,.217,9.839,1.883,gift?0xffc973:0xff9961)
     if(gift)return
     // Junior's striped bakery hood carries around the 45th Street corner.
     const width=11.022,count=near?42:21
     for(let j=0;j<count;j++){
       let u=(j+.5-count*.5)*width/count,col=j%2?0xec471b:0xffddaf
       B(u,4.491,1.171,width/count+.001,.056,1.632,col,0,.234)
       ribbon(u,4.119,1.954,width/count,.43,.063,col)
     }
     B(0,3.908,1.938,width,.066,.111,0xc54923)
     B(0,3.966,1.974,4.471,.754,.097,0xb92421)
     image(20,0,3.962,2.048,4.211,.709)
     if(near)bulbs(0,4.159,1.194,width,.241,42,1,0,half)
   })
 }
 function alley(){
    const Y=grade(-1011,-130)
    G(0,Y,0,0,()=>{
      B(-1007.37,-.12,-128.937,16.023,.293,61.207,granite)
      if(far)return
      k.add(plane,m.paving,M.makeRotationX(-half).scale(V.set(10.846,61.206,1)).setPosition(-1009.916,.032,-128.938),2,9.5)
      // Flush expansion joints frame the service lane and its inset covers.
      if(near)for(let t of S){
         const x=-1009.968+t*3.527
         P(x,.035,-128.939,.027,61.194,0x766963,0,-half)
         P(x+.021,.035,-128.94,.014,61.19,0xc3b8a5,0,-half)
         if(fine)for(let j=0;j<3;j++){
           const z=-152.616+17.431*j+(t>0?5.738:0)
           P(x+.267,.036,z,.393,.599,gun,0,-half)
           P(x+.267,.038,z,.354,.561,slate,0,-half)
           for(let r=-3;r<=3;r++)P(x+.267,.04,z+.068*r,.306,.03,ink,0,-half)
         }
      }
      for(let i=0;i<2;i++){
        const w=i?25.89:30.998,z=i?-144.735:-116.171,s=i?1:-1
        const side=()=>G(-1015.258,0,z,half,()=>exhibition(i,w,s))
        if(k.phases)k.phases(side)
        else side()
      }
      for(let t of S)G(-1010.146,0,-128.88+t*27.33,t<0?PI:0,()=>{
         const x=t>0?4.489:-4.489
         const o=x>0?-1:1
         B(x,2.545,0,.137,5.195,.148,gun)
         B(x+o*1.032,4.853,0,2.243,.073,.131,bronze)
         B(x+o*1.048,4.316,0,1.984,.79,.136,ink)
         image(0,x+o*1.048,4.411,.079,1.832,.351)
         image(26,x+o*1.048,4.083,.079,1.757,.198)
         for(let s of S)R(x+o*1.042+.743*s,4.601,0,x+o*1.042+.743*s,4.84,0,.023,gold,4)
      })
      // Long shopfront and framed poster gallery set into Astor Plaza's west return.
      G(-1004.477,0,-128.01,-half,()=>{
         B(0,2.462,-3.851,52.603,5.563,.709,iron)
         B(0,2.437,-1.661,29.255,5.506,3.291,0x292a27)
         B(0,4.722,-1.633,52.428,.557,3.974,iron)
         B(0,7.117,-2.131,47.354,6.517,4.249,slate)
         B(0,5.053,.835,52.623,.441,2.39,gun)
         B(0,5.228,1.7,52.632,.068,.19,silver)
         B(0,7.141,.054,47.378,3.42,.168,gun)
         for(let j=-8;j<=8;j++){
           let x=2.715*j
           P(x,7.429,.167,2.678,3.792,mirror)
           B(x-1.312,7.422,.193,.113,3.934,.218,silver)
         }
         for(let j=0;j<10;j++){
           const x=-12.867+j*2.666
           B(x,2.442,.128,2.49,4.607,.319,bronze)
           poster([10,4,2,6,3,8,0,1,7,9][j],x,2.501,.331,2.179,3.611)
           if(near){
              B(x,4.511,.472,2.368,.123,.91,silver)
              bulbs(x,4.442,.633,2.189,.229,7,1,0,half)
           }
         }
         B(0,4.91,1.985,17.366,.729,.139,ink)
         image(0,0,4.922,2.071,8.461,.633)
         if(k.phases)k.phases(()=>shopWindow(1),()=>shopWindow(-1))
         else for(let s of S)shopWindow(s)
      })
      for(let j=0;j<2;j++){
        const t=j?-1:1,z=-128.01+t*26.291
        G(-1002.585,0,z,j?PI:0,()=>{
           const trim=j?0xc74421:bronze
           B(0,2.254,-.115,4.263,5.062,.221,iron)
           B(0,4.591,.018,4.315,.364,.163,trim)
           image(j?20:1,0,3.956,.073,4.042,.643)
           if(near){
             B(0,5.048,-.219,4.844,.221,1.874,gun)
             bulbs(0,4.924,.302,4.623,.298,14,1,0,half)
             for(let s of S){
               B(s*1.914,1.794,.046,.217,3.724,.269,trim)
               B(s*1.913,.297,.119,.267,.458,.329,iron)
             }
           }
           for(let s of S)poster(j?(s>0?8:1):(s>0?5:11),s*.841,1.836,.162,1.442,2.643)
        })
      }
      const beds=[[-1005.961,-138.47],[-1005.961,-127.31],[-1005.961,-117.81]]
      if(near&&k.phases&&L.timesPlaza?.garden)L.timesPlaza.garden(k,beds,.032,true,12)
      else for(let [x,z] of beds){
        col(x,z,.038,.72,.597,0x82533c,10)
        col(x,z,.721,.781,.633,bronze,10)
        col(x,z,.755,.908,.538,0x374728,8)
      }
    })
 }
 // The dining rooms are seen through two levels of glass. Use individual
 // portrait frames, red banquettes, linen, lamps and two-person settings,
 // with the gallery at the back a little darker than the front windows.
 function diningRoom(floor,upper){
    const D=4.46,mahogany=0x45241b,hide=0x891e29
    G(0,floor,0,0,()=>{
       const ceiling=upper?3.657:3.919
       B(0,-.082,-2.032,19.523,.175,4.902,0x4a201f)
       B(0,ceiling,-2.153,19.684,.162,4.972,0xe9c996)
       B(0,2.274,-D-.211,19.653,4.728,.146,0x8c3020)
       for(let s of S){
         B(s*9.632,2.119,-2.23,.257,4.282,4.622,0x84261b)
         for(let y of [.176,1.281])B(s*9.509,y,-2.234,.223,.169,4.473,mahogany)
       }
       for(let z of [-1.22,-2.746,-4.122])B(0,ceiling-.135,z,19.235,.215,.172,mahogany)
       for(let x of [-6.4,-3.128,.249,3.15,6.623]){
          B(x,ceiling-.164,-2.014,.131,.234,4.657,0x472215)
          if(abs(x)>2.5&&abs(x)<4){
             B(x,1.981,-2.431,.362,4.037,.428,0x93261b)
             for(let h of [.379,1.36,3.47])B(x,h,-2.431,.458,.156,.512,mahogany)
          }
       }
       B(0,.326,-D+.354,18.929,.456,.679,mahogany)
       B(0,.52,-D+.34,18.953,.143,.712,hide)
       B(0,.883,-D+.073,18.954,.913,.22,0x771721)
       ribbon(0,1.362,-D+.117,19.145,.118,.321,mahogany)
       for(let j=0;j<3;j++){
          const y=1.715+j*.572
          ribbon(0,y-.285,-D,19.133,.055,.093,mahogany)
          for(let i=-19;i<=19;i++){
            const id=(i*3+j*7+60+(upper?5:0)+(i>4?1:0))%10
            image('sketch'+id,i*.484,y,-D+.044,.472,.546)
          }
       }
       for(let s of S)for(let j=0;j<3;j++)for(let i=0;i<7;i++){
          const id=(i*3+j*7+(s>0?3:7))%10
          image('sketch'+id,s*9.477,1.715+.573*j,-3.927+i*.482,.476,.57,-half*s)
       }
       for(let x of [-7.756,-4.371,-1.756,1.715,4.713,7.681]){
          const z=upper?-1.373:-1.721,y=ceiling-1.473
          if(!upper&&(x>6||x===-1.756))continue
          col(x,z,y-.128,ceiling,.015,brass,5)
          col(x,z,y-.199,y+.035,.139,bronze,7)
          const n=fine?4:3
          for(let i=0;i<n;i++){
             const t=tau*i/n+.689,u=x+sin(t)*.346,v=z+cos(t)*.346
             R(x,y-.121,z,u,y-.061,v,.024,brass,4)
             col(u,v,y-.118,y+.046,.046,bronze,6)
             col(u,v,y+.021,y+.236,.109,m.shade,fine?8:5)
          }
          k.night?.panel(x,y+.096,z,.984,.359,0xffbb6c)
       }
       if(upper)return
       // The pairs face one another across a white cloth. The bend of
       // the chair back is 33 cm behind the guest and clear of the wall.
       const frame=k.frame?.().elements,seats=k.parent?.userData
       for(let [i,x] of [-7.718,-5.187,1.711,4.312].entries()){
          const z=i===2?-2.127:-1.527
          col(x,z,.029,.766,.061,bronze)
          B(x,.737,z,.884,.079,.854,cream)
          B(x,.779,z,.975,.035,.951,0xf3e4cf)
          for(let s of S){
            ribbon(x,.683,z+s*.469,.977,.213,.034,0xe4d1ba)
            B(x+s*.471,.681,z,.026,.218,.914,0xf3dbc4)
            if(fine){
              col(x+s*.265,z,.801,.826,.116,cream,11)
              B(x+s*.261,.85,z,.079,.107,.161,0xfff3ce,0,.175,.408*s)
              col(x+s*.129,z-s*.249,.801,.929,.008,0xf9f8e3,5)
              col(x+s*.129,z-s*.249,.911,.976,.033,m.boxGlass,6)
            }
            const u=x+s*.861
            B(u,.415,z,.446,.105,.487,hide)
            for(let v of S){
               const b=z+v*.189
               B(u+s*.17,.194,b,.037,.356,.034,mahogany)
               B(u-s*.158,.201,b,.039,.362,.037,mahogany)
               R(u+s*.212,.369,b,u+s*.314,.941,b,.023,mahogany,5)
            }
            B(u+s*.312,.966,z,.058,.077,.405,mahogany)
            if(!frame||!seats||i===2&&s===1)continue
            const row=seats.bistro??=[]
            row.push([frame[12]+u*frame[0]+z*frame[8],frame[14]+u*frame[2]+z*frame[10],
              atan2(frame[8],frame[10])-s*half,frame[13]+.013,.457,true,.063,i!==2,'diner',undefined,false,
              {group:'window sardis '+i,style:'chair',edge:.3735,top:.785}])
          }
       }
    })
 }
 function restaurantFront(){
    const fabric=0x761b32,piping=0xb15c67,walnut=0x522325
    // Rounded fabric valances over the upper windows. White lettering
    // is stitched only at the centers. The longer canopy spans three bays.
    function awning(x,y,w,upper){
       const z=upper?1.061:1.203,r=upper?.373:.414
       const n=near?6:3,h=upper?.346:.745
       G(x,y,0,0,()=>{
          B(0,h*.5,z*.5,w,h,z,fabric)
          for(let j=0;j<n;j++){
             const point=(a,t)=>[a*w*.5,h+r*sin(t),z-r+r*cos(t)]
             const a=j/n*half,b=(j+1)/n*half
             face(point(-1,a),point(1,a),point(1,b),point(-1,b),fabric)
             for(let s of S){
                const u=s*w*.5,A=[u,h,z-r],p=point(s,a),q=point(s,b)
                face(A,s>0?p:q,s>0?q:p,A,fabric)
             }
          }
          B(0,h+r*.5-.01,(z-r)*.5,w-.003,r+.02,z-r+.004,fabric)
          ribbon(0,.027,z+.008,w+.015,.042,.043,piping)
          if(upper)image(7,0,.193,z+.018,.896,.237)
          else if(near)for(let j=0;j<7;j++){
             const u=j*2.284-6.829
             col(u,.866,-.028,.026,.218,bronze,8)
             col(u,.866,-.047,-.024,.186,m.shade,8)
          }
       })
    }
    // Wide limestone reveals straddle the three upper windows.
    B(0,9.395,.091,19.941,.747,.526,pale)
    B(0,4.751,.087,19.968,.867,.463,pale)
    B(0,5.108,.307,19.951,.121,.186,cream)
    for(let x of [-9.594,-3.283,3.283,9.594])B(x,7.304,.097,.863,4.272,.479,pale)
    for(let x of [-6.472,0,6.472]){
       const w=x?5.483:5.728
       B(x,5.46,.059,w,.961,.407,walnut)
       B(x,8.966,.068,w,.565,.422,walnut)
       awning(x,8.566,w+.417,true)
       if(!near){image('lobby',x,7.275,.262,w,2.836);continue}
       P(x,7.245,.231,w,2.831,m.boxGlass)
       for(let s of S){
         B(x+s*w*.486,7.243,.241,.165,2.828,.166,walnut)
         B(x+s*w*.271,7.257,.222,.094,2.831,.169,walnut)
         if(fine)B(x+s*w*.274,5.45,.287,.033,.763,.089,bronze)
       }
       for(let y of [5.838,7.844,8.483])ribbon(x,y,.204,w,.093,.245,walnut)
       ribbon(x,5.862,.329,w,.041,.071,brass)
    }
    B(-1.735,-.258,.035,16.501,.927,.395,granite)
    B(7.978,-.533,.093,3.874,.658,.51,granite)
    for(let [x,w] of [[-9.56,.841],[-3.256,.903],[.277,.921],[6.132,.742],[9.51,.881]]){
       B(x,1.859,.085,w,5.104,.558,pale)
       if(near)B(x,.076,.172,w+.052,.651,.451,stone)
    }
    awning(-1.691,3.551,16.593,false)
    const center=-1.489
    for(let x of [-6.159,3.214]){
       const w=x<0?5.489:5.111
       B(x,.58,.115,w,1.111,.367,0x552021)
       B(x,3.728,.171,w,.473,.311,walnut)
       if(!near){image('lobby',x,2.326,.232,w,2.507);continue}
       P(x,2.324,.262,w,2.493,m.boxGlass)
       for(let j=-2;j<=2;j++)B(x+j*w*.247,2.305,.277,.061,2.542,.148,walnut)
       for(let y of [1.103,2.932,3.42])ribbon(x,y,.254,w,.097,.237,walnut)
       ribbon(x,1.136,.301,w,.061,.196,brass)
       if(fine){
          for(let j=0;j<8;j++)ribbon(x,3.451-j*.11,.18,w-.091,.025,.066,0xc5a871)
          for(let j=-1;j<=1;j++)B(x+j*w*.349,.635,.325,.043,.761,.047,walnut)
       }
       k.night?.panel(x,2.119,.278,w-.164,2.248,0xffca79)
    }
    if(near){
       for(let [x,w] of [[-3.264,.752],[.26,.796]]){
          B(x,2.212,.417,w,.504,.083,bronze)
          image('plaque',x,2.229,.464,w-.037,.407)
          B(x,1.843,.432,w,.143,.094,0x665147)
       }
       // Two menu cases mounted inside the glass.
       for(let [x,id] of [[1.31,0],[2.693,1],[-8.313,1]]){
          B(x,1.924,.146,.617,.918,.077,brass)
          image('list'+id,x,1.933,.191,.534,.831)
       }
       // The center door and neighboring 234 office entry at a lower grade.
       for(let [x,y,w] of [[center,.24,2.613],[7.767,-.196,2.724]]){
          const office=x>0
          if(office){
             B(x,1.717,-.822,3.237,4.243,.17,bronze)
             image('lobby',x,1.704,-.706,2.843,3.771)
             for(let s of S)B(x+1.468*s,2.093,-.156,.288,4.688,1.083,stone)
             B(x,4.261,.275,3.486,.42,.906,cream)
             B(x,3.94,.171,3.232,.428,.622,stone)
          }
          G(x,y,office?.157:-.327,0,()=>{
             B(0,.006,.171,w,.093,.931,granite)
             if(!office){
                for(let s of S)B(s*1.301,1.682,.265,.138,3.396,.746,bronze)
                B(0,3.206,.32,2.534,.754,.699,walnut)
             }
             const h=office?3.687:2.913
             P(0,h*.5,.015,w,h,m.boxGlass)
             for(let y of [.106,.578,2.39,h-.074])ribbon(0,y,.03,w,.134,.144,bronze)
             for(let s of [-1,-.754,0,.754,1])B(s*w*.49,h*.5,.043,.067,h,.108,brass)
             for(let s of S){
                B(s*.201,1.243,.145,.046,.481,.114,brass)
                B(s*.501,.351,.032,.923,.437,.092,0x98753a)
             }
             if(office)image('number',0,3.047,.091,.623,.312)
          })
       }
    }else{
       image('door2',center,1.885,.226,2.575,3.273)
       image('door2',7.772,1.718,.219,2.834,3.96)
    }
    // Single narrow porte-cochère with a slight rise in the roof.
    G(center,0,0,0,()=>{
       for(let s of S){
         const x=1.44*s
         B(x,3.645,2.217,.087,.872,2.7,fabric)
         B(x,3.206,2.222,.094,.045,2.733,piping)
         const lo=grade(-1038.051-x-center,-83.624)
         const foot=lo-grade(-1038,-80.04)
         col(x,3.514,foot,3.279,.024,brass,7)
         col(x,3.514,foot+.027,foot+.089,.064,bronze,8)
         R(x,4.07,3.528,0,4.42,3.528,.039,piping,6)
         const a=[x,4.078,3.527],b=[0,4.428,3.527],c=[0,4.428,.971],d=[x,4.078,.971]
         face(a,s>0?b:d,c,s>0?d:b,fabric)
         const pt=[0,4.082,3.526]
         face(pt,s>0?a:b,s>0?b:a,pt,fabric)
       }
       B(0,3.646,3.493,2.881,.889,.079,fabric)
       image(7,0,3.807,3.547,1.854,.502)
       image('number',0,3.396,3.547,.508,.214)
       ribbon(0,3.213,3.536,2.931,.036,.055,piping)
       bulbs(0,3.719,2.076,2.791,2.622,7,5,0,half)
    })
    // The projecting green stack is at the east edge, not over the door.
    G(-9.521,0,0,0,()=>{
      const z=2.232
      for(let h of [8.984,11.621,14.486])B(0,h,z*.5,.163,.131,z,gun)
      B(0,11.751,z,.293,5.977,1.037,0x15241d)
      B(0,8.859,z*.5,.247,.518,2.472,0x174134)
      for(let s of S){
         for(let j=0;j<6;j++)image('mint'+j,.164*s,14.235-.923*j,z,.901,.923,half*s)
         if(near)k.night?.panel(.17*s,11.774,z,.986,5.668,0x6affac)
      }
    })
 }
 function sardis(){
    const Y=grade(-1038,-80.04)
    envelope(1024707,Y,buff)
    if(far)return
    G(-1038.051,Y,-80.119,PI,()=>{
       for(let j=0;j<7;j++)for(let i=-2;i<=2;i++){
          const x=i*3.1+1.556
          aperture(x,10.327+3.491*j,.078,1.532,2.261,false,false,pale)
       }
       cornice(19.916,9.839,stone,false)
       G(1.75,0,0,0,()=>cornice(16.537,35.147,pale,false))
       restaurantFront()
       if(near){
          diningRoom(.24,false)
          diningRoom(4.896,true)
       }
    })
 }
 function towerMaterial(i){
   const colors=[['#886c53','#2b2b29','#b9ac95'],['#b8ab92','#353b3c','#ddd0b4'],['#746e62','#212733','#a99e8a']][i]
   const map=k.tex(512,512,c=>{
      const rand=k.rng(656+i),fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      fill(0,0,512,512,colors[0])
      for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
        let w=i===2?58:i?42:34,h=i===2?44:41,d=32-w/2,q=32-h/2
        fill(x+d-3,y+q-3,w+6,h+6,'#15161365')
        fill(x+d,y+q,w,h,colors[1])
        let g=c.createLinearGradient(0,y+q,0,y+q+h)
        g.addColorStop(0,'#667680');g.addColorStop(1,'#1b2329')
        fill(x+d+2,y+q+2,w-4,h-4,g)
        if(rand()<.79)fill(x+d+2,y+q+2,w-4,rand()*h*.781,rand()<.69?'#c7c5b252':'#ffffbd85')
        if(rand()<.092)fill(x+d+3,y+q+6,w-5,6,'#fae5ad')
        fill(x+31,y+q,2,h,colors[1])
        if(i!==2)fill(x+d,y+26,w,2,colors[1])
        fill(x+d-3,y+q+h+2,w+6,3,colors[2])
        if(i===2){
           fill(x,y,64,3,'#3d4040')
           fill(x,y+58,64,4,colors[2])
           fill(x,y+2,64,4,'#2e28298f')
        }
        fill(x,y,3,64,'#1b11122a')
      }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping
   return new T.MeshStandardMaterial({map,roughness:.656})
 }
 // Opposite the south mouth of Shubert Alley. The pin stretches across
 // two storeys and the fascia wraps the semicircular entrance canopy.
 function alleyBar(){
    // Dark bronze storefront and standing-room bar at the corner of the
    // old Times building. Keep the shallow sill open to long oblique views.
    const center=3.012,span=8.823,top=3.68
    B(center,4.561,.141,span+.096,1.866,.625,slate)
    B(center,3.812,.487,span+.105,.229,1.328,gun)
    B(center,.149,.098,span,.804,.407,0x1e2428)
    B(center,-.399,.073,span,.457,.445,0x5f615f)
    B(center,3.956,.778,span,.358,.131,ink)
    image(29,center,4.109,.854,2.898,.599)
    if(!near){image('lobby',center,2.055,.246,span,3.009);return}
    const n=6
    P(center,2.051,.203,span,3.064,m.boxGlass)
    for(let j=0;j<=n;j++)B(center+span*(j/n-.5),2.138,.261,j===0||j===n?.167:.088,3.31,.19,iron)
    for(let h of [.554,1.313,3.071,top])ribbon(center,h,.286,span,.099,.178,gun)
    for(let x of [-1.53,7.534])B(x,2.087,-1.795,.294,5.421,4.317,0x452c20)
    B(center,-.168,-1.76,span+.224,.238,4.431,0x382720)
    B(center,4.047,-1.765,span+.356,.311,4.979,bronze)
    B(center,1.869,-3.677,span+.16,4.324,.299,0x4e271b)
    for(let s of S){
       B(center+s*3.171,2.185,-3.387,1.592,1.207,.196,iron)
       image(s>0?22:29,center+s*3.171,2.207,-3.271,1.488,.552)
       B(center+s*2.198,2.238,-3.418,.09,2.69,.292,bronze)
    }
    const back=-3.252
    B(center,2.25,back-.069,4.303,2.246,.181,0x40231e)
    const bottle=(x,y,z,id)=>{
       const shades=[0x692b14,0x21503d,0xc87921,0x952a12,0x354b4a],color=shades[id%5]
       const h=.163+.025*(id%4)
       col(x,z,y,y+h,.049,color,6);col(x,z,y+h-.006,y+h+.077,.026,color,5)
       if(fine)B(x,y+.102,z+.042,.073,.084,.018,id%2?cream:gold)
    }
    for(let j=0;j<4;j++){
       const y=1.326+j*.529
       B(center,y,back,4.267,.091,.368,bronze)
       ribbon(center,y+.038,back+.173,4.163,.036,.061,m.shade)
       const count=fine?17:10
       for(let i=0;i<count;i++)bottle(center+4*(i/(count-1)-.5)+.038*cos(i*j),y+.047,back+.073,i+2*j)
    }
    B(center,.394,-1.809,7.975,1.12,.547,0x62331e)
    B(center,.921,-1.83,8.125,.116,.68,0x211c1c)
    ribbon(center,.814,-1.513,7.953,.072,.071,brass)
    for(let x of [-.346,.848,2.051,4.359,5.571,6.496]){
       B(x,.347,-1.511,.104,.866,.081,bronze)
       if(x<.1||x>5)for(let j=0;j<3;j++)bottle(x+.116*j,.98,-1.678,j+6)
       col(x,-1.313,2.517,4.157,.014,iron,5)
       col(x,-1.313,2.284,2.547,.14,0x8f4d20,7)
       col(x,-1.313,2.255,2.307,.148,m.shade,8)
    }
    for(let x of [1.714,4.532]){
       col(x,-1.821,.963,1.369,.041,brass,6)
       R(x-.217,1.386,-1.821,x+.217,1.386,-1.821,.035,brass,6)
       for(let s of S)col(x+s*.148,-1.821,1.296,1.527,.023,ink,6)
    }
    k.night?.panel(center,1.891,.213,8.372,2.29,0xfbad59)
 }
 function alleyPinLobby(xc){
    const w=5.934
    B(xc,5.942,.018,w+.254,1.367,.722,0x766e5b)
    B(xc,.027,.142,w,.367,.854,granite)
    B(xc-3.072,2.711,.079,.481,5.777,.721,stone)
    B(xc+2.957,3.106,.082,.423,6.609,.781,stone)
    B(xc,3.697,.14,w,.69,.671,iron)
    image(30,xc,3.721,.484,3.431,.466)
    for(let s of S){
       const x=xc+2.623*s
       B(x,2.138,.471,.384,4.133,.469,0x8f1a1e)
       B(x,2.128,.731,.126,3.907,.091,brass)
       bulbs(x,2.129,.785,.104,3.796,1,26)
    }
    if(!near){image('door2',xc,1.815,.279,4.648,3.114);return}
    // Reflected cabinets, a turnstile and the top of a console seen
    // from outside. Screens show original abstract light patterns.
    B(xc,.063,-1.751,w,.285,4.038,0x673535)
    B(xc,1.864,-3.587,w,3.985,.223,0x662331)
    // Stop behind the illuminated BOWLING header, retaining the
    // rear edge of the ceiling over the cabinets.
    B(xc,4.188,-1.839,w,1.576,4.173,0x6d2828)
    B(xc-2.98,1.841,-1.786,.321,4.139,3.768,bronze)
    for(let j=-2;j<=2;j++){
       const x=xc+1.042*j
       B(x,1.224,-3.143,.978,2.218,.368,ink)
       B(x,1.619,-2.886,.829,.811,.219,0x202836)
       image('arcade'+(j%2===0?0:1),x,1.666,-2.763,.774,.669)
       B(x,1.153,-2.731,1.013,.137,.739,0x9d233c)
       image(22,x,2.18,-2.883,.907,.207)
       for(let t of S)col(x+.263*t,-2.517,1.191,1.304,.019,brass,5)
       if(abs(j)!==2)continue
       B(x,.674,-1.265,.634,1.184,.929,gun)
       B(x,1.284,-1.274,.719,.11,1.011,0x96212d)
       B(x,1.515,-1.392,.632,.401,.092,ink)
       image('arcade1',x,1.514,-1.34,.501,.324)
    }
    P(xc,1.891,.244,4.974,3.279,m.boxGlass)
    for(let j of [-2.373,-1.128,0,1.128,2.373])B(xc+j,1.861,.241,.106,3.24,.161,0x362626)
    for(let h of [.273,1.134,2.867,3.396])ribbon(xc,h,.294,4.798,.104,.091,0x4c3424)
    for(let s of S){
       B(xc+s*.141,1.434,.353,.049,.577,.094,brass)
       B(xc+s*1.714,.712,.274,1.06,.765,.138,0x6a2626)
       image('list1',xc+s*1.688,1.783,.326,.425,.594)
    }
 }
 function bowlingHouse(){
    const xc=-4.312
    B(0,6.006,.14,15.471,2.012,.442,0x948b75)
    B(0,6.784,.231,15.431,.21,.527,slate)
    alleyBar()
    alleyPinLobby(xc)
    G(xc,0,0,0,()=>{
       const n=near?14:8,d=2.653
       col(0,.418,4.072,5.396,d-.054,iron,24)
       for(let j=0;j<n;j++){
          const a=((j+.5)/n-.5)*PI
          G(d*sin(a),0,.418+d*cos(a),a,()=>{
            const w=2*d*Math.tan(PI/(2*n))
            const tile='lanes'+n+'/'+j
            if(!m.tiles.has(tile)){
               const [l,t,width,h]=m.tiles.get(18)
               m.tiles.set(tile,[l+j*width/n,t,width/n,h])
            }
            B(0,4.741,0,w+.016,1.321,.126,0xb2252b)
            image(tile,0,4.721,.079,w+.008,1.051)
            for(let s of S){
              ribbon(0,4.732+s*.573,.019,w+.045,.144,.187,brass)
              bulbs(0,4.735+s*.574,.128,w+.013,.105,5,1)
            }
          })
       }
       if(near){
          for(let x of [-1.213,0,1.213])bulbs(x,4.055,1.116,1.097,1.748,8,8,0,half)
          k.night?.panel(0,4.735,2.897,5.338,1.055,0xff3457)
       }
       const base=7.219,Z=2.073
       const profile=[[.58,0],[.817,.212],[.995,.861],[.951,1.47],[.741,2.084],[.491,2.81],[.325,3.337],
        [.299,3.649],[.329,3.911],[.436,4.225],[.504,4.537],[.477,4.773],[.373,4.962],[.121,5.11],[0,5.138]]
       const pin=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),near?18:10)
       k.add(pin,m.shade,M.makeTranslation(0,base,Z))
       for(let h of [3.341,3.617])col(0,Z,base+h,base+h+.156,.359,0xc82e26,14)
       for(let j=0;j<4;j++){
          const key='pin'+j,y=base+4.298-1.114*j,z=Z+.407
          if(!m.tiles.has(key)){
             const [l,t,w,h]=m.tiles.get(8)
             m.tiles.set(key,[l+j*w*.25,t,w*.25,h])
          }
          for(let t of S)G(t*.408,y,z+.761,t*PI*.25,()=>{
            B(0,0,0,1.176,1.032,.131,ink)
            image(key,0,0,.079,1.128,.971)
            for(let s of S)ribbon(0,s*.498,.036,1.184,.061,.148,bronze)
          })
       }
       B(0,6.814,Z,.357,.967,.345,bronze)
       R(0,11.78,.17,0,11.67,1.92,.12,iron,6)
       R(0,8.513,.15,0,8.417,1.916,.127,iron,6)
       R(0,6.656,.121,0,6.283,Z,.192,gun,6)
       for(let s of S)G(s*.777,6.422,Z+.782,s*PI*.25,()=>{
          B(0,0,0,2.215,.823,.166,0x961b20)
          image(22,0,.025,.098,2.193,.724)
          if(!near)return
          G(0,-.683,0,0,()=>{
             B(.275*s,0,0,1.44,.217,.109,brass)
             bulbs(.275*s,0,.067,1.398,.182,13,2)
          })
       })
       if(near)k.night?.panel(0,9.872,Z+1.058,1.39,4.155,0xff3258)
    })
 }
 // The unlit former exhibition marquees across from Shubert Alley
 // are yellow perimeter channels with two outward-facing upper screens.
 function pressEntry(w){
    B(0,5.602,.163,w-.089,2.729,.556,buff)
    B(0,6.813,.284,w,.219,.766,pale)
    B(0,4.713,1.723,w-.104,.714,3.612,iron)
    ribbon(0,5.053,3.505,w-.117,.124,.171,slate)
    // The exhibit frame above once carried lettering. The adjacent
    // opening is the one which belongs to the 216 entrance now.
    if(near)for(let j=-8;j<=8;j++)B(j*1.108,4.691,3.542,.03,.567,.031,gun)
    bulbs(0,4.341,1.71,w-.248,3.214,round(w*3.5),9,0,half)
    yellowFrame()
    if(!near){
       image('lobby',0,2.151,.241,w-.329,4.013)
       return
    }
    const n=11,W=w/n
    B(0,.022,-1.439,w,.138,3.86,slate)
    B(0,4.235,-1.456,w,.35,3.564,gun)
    B(0,2.028,-3.143,w,4.181,.157,slate)
    for(let s of S)B(s*9.163,2.086,-1.368,.371,4.215,3.541,slate)
    for(let j=-5;j<=5;j++){
       const x=j*W,door=abs(j)<=1||abs(j)===4
       B(x,2.07,-2.97,W,4.097,.237,j%2?iron:rock)
       if(door)image('foyer'+((j+6)%5),x,1.9,-2.827,W-.032,3.577)
       else{
          // The recess below the former exhibit is closed off but the
          // framed mullions, mechanical grilles and doors stay visible.
          B(x,1.919,-.512,W,3.699,.172,0x3a3f3f)
          if(fine)for(let i=0;i<18;i++)ribbon(x,.22+i*.192,-.399,W,.039,.076,0x474b49)
       }
       B(x+W*.5,2.198,.287,.133,4.294,.209,0x252828)
       for(let h of [.214,2.959,4.008])ribbon(x,h,.283,W,.142,.234,silver)
       P(x,2.096,.242,W-.07,4.101,pane)
       if(!door)continue
       for(let s of S){
          B(x+s*W*.204,1.507,.248,.046,2.779,.102,gun)
          B(x+s*.148,1.31,.387,.047,.471,.121,brass)
          B(x+s*.23,1.648,.363,.26,.189,.069,0x3c4652)
       }
       ribbon(x,1.086,.362,W-.128,.093,.07,silver)
       if(j)image('access',x,2.63,.364,.454,.187)
       bulbs(x,3.969,-1.533,W,2.612,4,7,0,half)
    }
    k.night?.panel(0,4.714,3.57,5.598,.514,0xcfdff7)
 }
 function yellowFrame(){
    const u=6.796,rim=0xffcc20
    B(u,9.013,.476,4.658,7.773,.632,iron)
    for(let s of S){
       B(u+s*2.162,9.124,.882,.361,7.679,.693,rim)
       B(u,9.119+s*3.657,.881,4.293,.367,.691,rim)
       B(u+s*2.391,10.423,.344,.291,10.386,.467,pale)
    }
    if(near)for(let j=0;j<12;j++){
       const y=5.768+j*.597
       ribbon(u,y,.802,3.969,.052,.029,0x25282a)
    }
    G(u,12.972,.826,0,()=>{
       B(0,1.938,.059,4.641,3.872,.694,ink)
       for(let t of S)G(1.136*t,1.978,1.523,t*PI*.25,()=>{
          B(0,0,0,3.214,3.313,.258,rim)
          B(0,0,.122,2.772,2.875,.091,ink)
          for(let s of S)B(s*1.518,0,.133,.163,3.315,.139,rim)
       })
       R(0,.378,2.395,0,-.147,.281,.061,iron,5)
    })
 }
 // Cast-metal spandrels separate narrow industrial window stacks under
 // the setbacks of the former Times building.
 // A small Midtown display inside the former exhibition block. It is
 // self-contained on the shelf, with a matching pair of glass doors
 // and a ticket alcove under the street number in the adjacent bay.
 function exhibitEntry(w){
    const metal=0x282628,tan=0xbd9751,granite=0x716b61
    const axis=-3.862,split=1.734,side=5.63
    B(0,5.955,.154,w-.057,2.323,.456,stone)
    B(0,6.828,.357,w,.498,.76,cream)
    for(let x of [-9.347,split,9.347]){
       B(x,2.588,.194,.455,6.342,.529,stone)
       B(x,.272,.271,.469,1.146,.514,granite)
    }
    G(axis,4.423,0,0,()=>{
       const span=10.728
       B(0,-.292,1.638,span,.265,3.381,metal)
       B(0,.171,3.222,span,.791,.304,metal)
       B(0,.536,1.706,span+.068,.141,3.285,slate)
       image(31,0,.168,3.402,7.226,.704)
       if(!near)return
       bulbs(0,-.446,1.611,span-.169,3.064,28,9,0,half)
       k.night?.panel(0,.168,3.422,6.888,.679,0xffd4a8)
       for(let s of S){
          B(s*5.314,.164,1.687,.138,.912,3.51,metal)
          R(s*5.071,.519,3.114,s*5.071,2.246,.369,.031,bronze,6)
          B(s*5.071,2.221,.411,.174,.329,.199,iron)
          ribbon(0,s*.324+.166,3.357,span,.066,.168,brass)
       }
    })
    B(side,4.619,.244,7.452,1.019,.634,metal)
    pressType('grille',side,4.657,.587,7.393,.622)
    if(!near){
       image('foyer2',axis,2.151,.241,10.661,4.013)
       image('ferrySky',side,2.237,.211,7.279,3.974)
       return
    }
    B(0,.011,-1.75,w,.128,4.147,granite)
    B(0,4.806,-1.683,w,.16,3.54,metal)
    B(0,2.214,-3.626,w,5.166,.261,metal)
    for(let t of [-9.332,split,9.332])B(t,2.145,-1.594,.236,5.32,3.748,granite)
    G(axis,0,0,0,()=>{
       const coat=0x423324,W=1.499
       B(0,3.64,.109,10.839,.804,.619,metal)
       image('houseNo',0,3.612,.454,3.651,.722)
       for(let t of S){
          B(t*3.713,3.674,.437,3.346,.078,.138,brass)
          for(let j=0;j<3;j++){
             const x=t*(2.497+j*1.267)
             B(x,3.106,-1.578,.541,.077,.147,m.shade)
             R(x,3.136,-1.578,x,4.061,-1.578,.017,brass,5)
          }
       }
       for(let j=-3;j<=3;j++){
          const x=j*W,door=abs(j)<=1
          image(j&1?'door2':'lobby',x,1.832,-3.476,W,3.49)
          P(x,1.617,.104,W,3.111,m.boxGlass)
          B(x+W*.5,1.632,.167,.107,3.221,.209,metal)
          for(let y of [.24,2.607,3.126])ribbon(x,y,.163,W,.086,.178,bronze)
          if(door){
             ribbon(x,1.121,.233,W,.079,.108,brass)
             B(x,1.42,.176,.087,2.492,.171,metal)
             for(let t of S)B(x+t*.171,1.24,.302,.053,.721,.111,brass)
             if(j===0)image('access',x,2.803,.248,.627,.261)
             continue
          }
          B(x,.334,.081,W,.472,.381,metal)
          for(let t of S){
             const u=x+t*.298
             B(u,1.313,-2.784,.349,2.797,.264,coat)
             if(fine)for(let m=-2;m<=2;m++)B(u+m*.067,1.313,-2.647,.027,2.769,.057,tan)
          }
          B(x,2.725,-2.192,W,.173,1.543,coat)
          B(x,.652,-2.071,W,.868,.882,iron)
          B(x,1.083,-2.101,W,.087,1.072,brass)
          B(x,1.333,-2.126,.432,.298,.086,0x101216)
          B(x,1.341,-2.067,.35,.259,.044,0x7495ac)
          image(2,x,2.361,-2.386,1.124,.228)
       }
       for(let row=0;row<3;row++)for(let s of S) {
          const u=s*1.473,v=-.714-row*.962
          col(u,v,.094,1.049,.032,brass,7)
          col(u,v,.071,.146,.166,bronze,8)
          col(u,v,1.02,1.123,.065,tan,8)
          if(row<2){
             R(u,.952,v,u,.794,v-.477,.046,red,6)
             R(u,.794,v-.477,u,.952,v-.962,.046,red,6)
          }
       }
    })
    G(side,0,0,0,()=>{
       P(0,2.281,.197,7.405,3.518,m.boxGlass)
       for(let j of [-2,-1,0,1,2])B(j*1.802,2.152,.228,.077,4.264,.164,bronze)
       B(0,.297,.198,7.376,.633,.318,metal)
       B(0,3.938,.133,7.329,.459,.523,metal)
       B(0,3.531,-1.547,7.282,.077,2.755,slate)
       B(0,1.916,-3.38,7.325,3.089,.21,0x18242e)
       image('ferrySky',0,2.283,-3.218,7.284,2.476)
       for(let j=-3;j<=3;j++)B(j,3.463,-1.732,.362,.073,.213,m.shade)
       B(0,.421,-1.735,7.382,.751,2.923,0x383330)
       B(0,.815,-1.733,7.379,.089,2.963,brass)
       B(0,.887,-1.701,7.362,.116,2.966,0x203141)
       B(0,.766,-.137,3.304,.373,.093,bronze)
       image('modelTag',0,.78,-.081,3.147,.323)
       k.night?.panel(0,2.284,.236,7,2.413,0xfebd69)
       const rng=k.rng(21644),skins=k.shared.broadwayHomes
       function building(x,z,y,w,h,style){
          const d=w*.916
          B(x,y+h*.5,z,w,h,d,[0x936848,0xdac398,0x425465][style])
          if(!fine&&w<.27)return
          k.add(plane,skins[style],M.makeScale(w-.013,h-.014,1).setPosition(x,y+h*.5,z+d*.5+.006),
             max(.375,round(w*16)/8),max(.125,round(h*26)/8))
       }
       for(let j=0;j<17;j++)for(let i=0;i<3;i++){
          const x=(j-8)*.415,z=-1.33-i*.67,h=.149+rng()*(.457+.258*i),w=.194+.177*rng()
          if(i===1&&(j===5||j===12)){
             const a=j===5?1:2
             building(x,z,.932,.361,1.139,a)
             building(x,z,2.069,.262,.27,a)
             building(x,z,2.333,.19,.267,a)
             building(x,z,2.598,.101,.192,a)
             col(x,z,2.779,j===5?3.233:3.093,.014,brass,5)
             continue
          }
          if(!fine&&i!==1&&j%2)continue
          building(x,z,.934,w,h,(i+j)%3)
          if(fine&&rng()<.52)building(x,z,.921+h,w*.684,h*.268,(i+j)%3)
       }
       // Suspension cables in front of the display, spanning the river.
       for(let s of S){
          const x=s*1.139
          for(let z of [-.586,-.736])B(x,1.218,z,.096,.596,.093,stone)
          B(x,1.471,-.66,.133,.137,.333,sand)
          R(x,1.508,-.581,2.917*s,1.037,-.581,.012,silver,4)
       }
       B(0,1.119,-.658,5.932,.045,.196,smoke)
       let prev
       for(let j=-9;j<=9;j++){
          const x=j*1.139/9,h=1.236+.272*(j/9)**2
          if(prev)R(...prev,x,h,-.58,.011,silver,4)
          if(j%2===0)R(x,h,-.58,x,1.126,-.58,.0054,silver,4)
          prev=[x,h,-.58]
       }
    })
 }
 function pressWindows(w,base,Y,key){
    const n=max(3,round(w/2.412)),W=w/n,V=Y-base
    const rows=round(V/3.765),H=V/rows
    const rng=k.rng(1460+floor(abs(key))+round(Y))
    for(let j=0;j<=n;j++){
       const x=(j-n*.5)*W
       const side=j===0?.5:j===n?-.5:0
       B(x+side*.386,base+V*.5,.178,side?.375:.722,V-.04,.42,buff)
       if(j===n)continue
       const center=x+W*.5
       B(center,base+V*.5,.049,W-.551,V,.119,0x564f42)
       for(let i=0;i<rows;i++){
          const y=base+H*i+.021,open=H-1.147,l=W-.817
          B(center,y+open*.5,.115,l+.093,open+.061,.131,iron)
          P(center,y+open*.5,.196,l,open-.119,mirror)
          for(let t of [.312,.644])ribbon(center,y+open*t,.21,l,.069,.089,silver)
          if(rng()<.35)B(center,y+open*.814,.207,l,.152+rng()*.585,.027,0x898a7f)
          if(i===0||key< -1000&&i===1)B(center,y+open*.5,.214,.034,open,.044,silver)
          ribbon(center,y+.027,.232,l+.193,.123,.221,granite)
          B(center,y+open+.514,.152,l+.107,1.041,.119,0x71695d)
          if(fine)for(let s of S)B(center+s*l*.268,y+open+.547,.223,.037,1.054,.034,0x574f46)
       }
    }
 }
 // The 43rd Street windows share one square 512-pixel
 // sheet. Stone relief uses a separate rough surface with the same map.
 function pressType(key,x,y,z,w,h,a=0){
    if(far)return
    const q=pressSheet(k),name='43rd-'+key
    let g=memo.get(name)
    if(!g){
       const [l,t,s,r]=q.tiles.get(key)
       g=plane.clone()
       const uv=g.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(l+(j%2?s-1.667:1.667))/512,1-(t+(j>1?r-1.667:1.667))/512)
       memo.set(name,g)
    }
    const carved=key==='cap'||key==='grille'||key==='gargoyle'||key==='tile'
    k.add(g,carved?q.cast:q.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 function taqueria(){
    if(far)return
    const Y=grade(dinerX,bayZ(dinerX))+.143,D=4.463,gold=0xa07231,wine=0xae1515
    G(dinerX,Y,bayZ(dinerX),pressAngle,()=>{
       const width=11.928
       // The building has a double pier between these storefronts.
       // A red perpendicular pennant reads along the western approach.
       G(-5.556,4.714,.637,-half,()=>{
          B(0,0,0,.919,2.521,.083,wine)
          for(let s of S){
             G(0,0,s*.061,s===1?0:PI,()=>{
                // A vertical pendant keeps visible type above head height.
                const m=pressSheet(k),[x,y,w,h]=m.tiles.get('flag')
                const g=plane.clone(),uv=g.attributes.uv
                for(let j=0;j<4;j++)uv.setXY(j,(x+(j%2?w-2:2))/512,1-(y+(j>1?h-2:2))/512)
                k.add(g,m.art,M.makeRotationZ(-half).scale(V.set(2.324,.498,1)).setPosition(0,0,0))
             })
             R(-.544,s*1.255,0,.546,s*1.255,0,.049,bronze,6)
          }
       })
       if(near){
          B(0,-.092,-2.092,width,.218,4.77,0x67635a)
          B(0,4.485,-2.177,width,.172,4.618,cream)
          B(0,2.243,-D-.122,width,4.683,.21,granite)
          for(let s of S)B(s*5.821,2.202,-2.243,.217,4.541,4.605,plaster)
          // Back of house. Two extractor hoods, a steel backsplash, red
          // bottle crates and hand-painted menu cards below the string.
          for(let i=0;i<8;i++)for(let j=0;j<3;j++)
             pressType('tile',(i-3.5)*1.48,.728+1.436*j,-D+.011,1.479,1.435)
          B(0,.559,-4.098,11.22,1.113,.695,silver)
          B(0,1.154,-4.083,11.367,.127,.785,0xb6b5aa)
          for(let x of [-2.928,2.487]){
             B(x,3.921,-4.044,2.416,1.087,.674,slate)
             B(x,3.201,-3.764,3.603,.881,1.334,silver)
             B(x,3.533,-3.136,3.489,.458,.349,0x9d9688,0,-.667)
             ribbon(x,2.836,-3.123,3.661,.129,.195,0xcdc1ab)
             B(x,2.725,-3.373,2.825,.071,.107,m.shade)
             for(let s of S)B(x+1.184*s,2.511,-4.209,.04,.79,.362,slate)
             if(fine)for(let i=-5;i<=5;i++)
                B(x+i*.26,2.761,-3.924,.062,.035,.575,gun)
          }
          B(-4.597,2.069,-4.136,1.741,1.548,.525,gun)
          for(let j=0;j<4;j++)for(let i=0;i<2;i++){
             const x=-4.988+i*.794,y=1.571+j*.329
             B(x,y,-3.806,.761,.262,.261,[0xac422b,0xf2b643,0x357276,0xab3128][(i+j)%4])
             ribbon(x,y,-3.659,.427,.054,.062,white)
          }
          for(let x of [-.312,4.657]){
             B(x,2.376,-3.988,1.865,.971,.253,gold)
             pressType('menu',x,2.391,-3.844,1.826,.876)
          }
          spit(3.577,-3.735)
          for(let x of [-3.218,-2.441,-1.683]){
             col(x,-3.931,1.188,1.565,.274,slate,10)
             col(x,-3.931,1.554,1.596,.296,silver,10)
             B(x,1.611,-3.928,.184,.066,.053,iron)
          }
          // A continuous serving line. Keep the cash register, dishes,
          // sauce bottles and the cook's hands on different patches.
          B(0,.513,-2.162,10.019,1.016,.547,0x724032)
          B(0,.97,-2.169,10.154,.127,.679,silver)
          B(0,.112,-1.839,9.991,.177,.082,wine)
          for(let i=-5;i<=5;i++)ribbon(i*.904,.528,-1.861,.849,.672,.074,cream)
          for(let x of [-4.521,-1.304,1.438,4.612]){
             B(x,1.113,-2.139,.843,.148,.371,slate)
             for(let s of S){
                B(x+.191*s,1.187,-2.153,.327,.066,.356,silver)
                B(x+.191*s,1.213,-2.154,.292,.063,.306,s>0?0xc58a34:0x7b9833)
                if(fine)for(let j=0;j<4;j++){
                   B(x+.19*s+.078*sin(j*2.3),1.242,-2.134+.083*cos(j*1.761),.093,.044,.065,
                     (j>1?0x7b772d:0xae3023),j*.232)
                }
             }
          }
          for(let x of [-3.433,3.612]){
             col(x,-2.193,1.011,1.409,.049,silver,6)
             B(x,1.394,-2.172,.381,.277,.053,gun,0,-.248)
             B(x,1.403,-2.144,.32,.208,.04,0x7391a4,0,-.248)
          }
          for(let j=-2;j<=2;j++){
             const x=.146*j
             col(x,-1.956,1.021,1.219,.06,j%2?wine:0xebc740,6)
             col(x,-1.956,1.215,1.313,.019,cream,5)
          }
       }
       for(let s of S){
          const x=2.9845*s
          B(x,3.843,.089,5.174,1.163,.201,gold)
          pressType('tacos',x,3.795,.201,5.037,.942)
          if(!near){image('lobby',x,1.629,.123,5.124,3.277);continue}
          P(x,1.701,.124,5.053,3.311,m.boxGlass)
          for(let t of [-2.47,-1.276,0,1.276,2.47])B(x+t,1.689,.214,.087,3.378,.124,0x3f3630)
          for(let y of [.214,1.018,2.822])ribbon(x,y,.183,5.053,.091,.145,bronze)
          for(let t of S)B(x+t*.134,1.226,.252,.041,.437,.082,brass)
          B(x,3.277,.171,5.073,.061,.123,wine)
          k.night?.panel(x,3.751,.214,4.926,.937,0xffdbad)
          let last
          for(let j=-6;j<=6;j++){
             const u=x+.401*j,y=2.946+.298*j*j/36,z=-1.198
             if(last)R(...last,u,y,z,.018,cream,4)
             last=[u,y,z]
             col(u,z,y-.088,y,.027,bronze,5)
             col(u,z,y-.163,y-.055,.052,m.shade,6)
          }
       }
    })
    function spit(x,z){
       col(x,z,1.161,2.693,.033,silver,6)
       B(x,2.641,z-.249,.138,.093,.636,bronze)
       col(x,z,1.226,1.281,.383,gun,10)
       const n=fine?22:11
       for(let i=0;i<n;i++){
          const a=i/n,y=1.293+a
          const r=.149+.145*sin(a*2.357)+.051*a
          col(x+.016*cos(i),z+.011*sin(i),y,y+1.06/n,r,
             [0x7d2712,0x953d16,0xb95325,0xba4723,0x832816][i%5],8)
       }
       col(x,z,2.296,2.381,.171,0xe99a34,8)
       col(x,z,2.377,2.506,.096,0xecc369,8)
    }
 }
 // The wall is divided at the actual change of height, independently of
 // the parcel vertices along 43rd. Both storeys and the frieze keep level
 // over the sloping pavement. Each threshold is seated at its own grade.
 function annexBays(first,end){
    if(far)return
    const datum=grade(-1004,-80),ash=0xb9ac99,ironwork=0x2b302f
    for(let i=first;i<end;i++){
       const x=bayX(i),z=bayZ(x),w=bayWidth(i)
       const road=i===5||i===6?grade(dinerX,bayZ(dinerX))+.143:grade(x,z)+.094
       G(x,datum,z,pressAngle,()=>{
          const a=w-.81,e=road-datum,D=e+(i===5||i===6?4.431:4.169)
          // Salt-stained base, molded lintel, bronze casement and high
          // steel transom. Lower and upper tiers read as one tall window.
          B(0,7.846,.126,w-.012,.437,.507,stone)
          B(0,8.631,.071,w-.013,1.284,.354,granite)
          ribbon(0,8.092,.276,w-.009,.169,.346,ash)
          ribbon(0,9.32,.269,w-.011,.254,.481,pale)
          ribbon(0,9.59,.214,w-.012,.337,.629,stone)
          const top=7.701,frame=(D+top)*.5,h=top-D
          B(0,frame,-.336,a+.152,h+.104,.176,ironwork)
          P(0,frame,-.176,a,h,mirror)
          if(near){
             for(let n=0;n<4;n++){
                const u=(n-1.5)*a*.25
                pressType('gargoyle',u,8.721,.277,a*.25-.013,.938)
                if(n!==3)B(u+a*.125,frame,-.063,.067,h,.261,ironwork)
                if(fine&&i%3!==0)B(u,top-.181,-.102,a*.234,.101,.105,m.shade)
             }
             for(let y of [D+.634,top-.667])ribbon(0,y,-.062,a,.092,.274,ironwork)
          }
          for(let s of S)B(s*(a*.5+.075),frame,-.133,.213,h+.061,.569,stone)
          B(0,D+.03,.109,a+.064,.216,.627,ironwork)
          B(0,D+.149,.254,a+.066,.074,.417,bronze)
          // Only one pier per party line, with two at the exposed ends.
          pier(-w*.5)
          if(i===15)pier(w*.5)
          if(i>=5&&i<=9){
             const u=-w*.5
             R(u,7.442,.578,u,10.467,3.415,.041,brass,6)
             if(near){
                R(u,10.414,3.386,u,10.594,3.562,.066,gold,7)
                B(u,7.534,.683,.235,.516,.257,bronze)
             }
          }
          if(i===8||i===14){
             // The projecting double-sided clock housing and metal border.
             const X=i===8?w*.5:0
             G(X,11.456,1.35,0,()=>{
                B(0,0,0,.476,1.364,2.571,ironwork)
                for(let s of S){
                   B(0,.674*s,0,.527,.089,2.587,brass)
                   pressType(i===8?'clock':'stamp',s*.251,0,.049,2.382,1.214,s*half)
                }
             })
          }
          if(i===5||i===6)return
          G(0,e,0,0,()=>{
             const under=i<3
             B(0,-.13,-.941,w-.009,.223,2.378,under?granite:rock)
             if(under)garage(i,a)
             else if(i===8||i===9)vestibule(i,a)
             else gallery(i,a)
          })
          function pier(u){
             B(u,3.074,.127,.876,9.345,.797,pale)
             B(u,8.626,.338,.926,1.413,.604,stone)
             B(u,7.531,.414,1.149,.596,.818,stone)
             B(u,7.948,.406,1.211,.297,.857,ash)
             if(!near)return
             pressType('cap',u,7.476,.839,1.119,.712)
             B(u,8.639,.659,.754,1.215,.083,ash)
             B(u,8.641,.715,.604,1.112,.069,pale)
             ribbon(u,9.209,.512,1.041,.129,.517,stone)
             B(u,3.905,.533,.538,6.332,.118,ash)
             B(u,3.9,.619,.463,6.235,.091,stone)
             for(let s of S)B(u+s*.371,3.959,.526,.091,6.337,.143,cream)
             for(let t of [6.978,7.162])ribbon(u,t,.589,.996,.106,.263,pale)
             const low=grade(x+u,z)-datum
             B(u,low+.379,.333,1.012,1.173,.686,granite)
             B(u,low+.91,.338,1.057,.168,.782,stone)
             if(i<3||i===15)return
             const sconce=low+2.297
             B(u,sconce,.724,.21,1.422,.227,bronze)
             B(u,sconce,.872,.138,1.267,.112,m.shade)
             for(let t of [0,-.707,.707])B(u,sconce+t,.803,.265,.072,.284,ironwork)
             B(u,9.976,.339,.189,.277,.235,slate)
             B(u,10.129,.466,.311,.152,.377,0x91887b,0,-.536)
          }
       })
    }
    function garage(i,w){
       const open=i===1
       B(0,2.019,-.738,w+.051,4.158,.225,0x262928)
       B(0,3.582,.139,w,.925,.663,0x33302b)
       pressType(i===0?'west':'open',0,3.629,.489,2.753,.676)
       if(near)for(let j=0;j<26;j++){
          const t=j*.119+.057
          ribbon(0,t,-.509,w-.029,.061,.191,open?0x555551:0x7c7a72)
       }
       for(let s of S){
          B(s*(w*.5-.168),1.417,-.22,.174,3.281,.876,silver)
          if(near)for(let j=0;j<5;j++)B(s*(w*.5-.168),.21+j*.31,.263,.195,.149,.067,0xe3a130)
       }
       if(!open)return
       G(0,4.817,1.571,0,()=>{
          B(0,0,0,.449,2.138,2.231,0x252226)
          for(let s of S){
             pressType('parking',.243*s,0,0,2.117,2.036,s*half)
             B(0,1.022*s,-1.106,.189,.123,2.09,bronze)
          }
          k.night?.panel(0,0,.978,2.079,1.899,0xf52a21)
       })
    }
    function vestibule(i,w){
       const door=i===8,L=door?'press':'stamp'
       B(0,3.715,-.176,w,.911,.671,ironwork)
       pressType(L,0,3.781,.188,w-.241,.647)
       if(!near){image('lobby',0,1.693,.057,w,3.349);return}
       room(w,3.302)
       for(let s of S){
          B(1.681*s,1.734,-2.892,.381,3.323,.212,plaster)
          image('foyer'+(s>0?1:3),1.01*s,1.58,-3.112,1.921,3.137)
          P(1.876*s,1.636,.057,1.163,3.254,m.boxGlass)
          B(s*1.331,1.666,.133,.17,3.382,.216,bronze)
          B(s*2.383,1.696,.103,.114,3.389,.161,bronze)
          B(s*1.914,.189,.133,1.143,.217,.064,brass)
       }
       // Brass revolving entry leaves, with the smaller service pair
       // alongside. These are glazed scenery behind the city footprint.
       col(0,-.951,2.951,3.299,1.404,bronze,24)
       col(0,-.951,2.914,2.968,1.31,m.shade,19)
       col(0,-.951,.039,3.067,.078,brass,8)
       for(let j=0;j<4;j++)G(0,0,-.951,half*j+(door?.412:.985),()=>{
          P(.579,1.502,0,1.113,2.828,m.boxGlass)
          B(1.192,1.493,0,.076,2.882,.085,ironwork)
          for(let y of [.166,1.069,1.153,2.849])B(.636,y,0,1.139,.068,.074,brass)
       })
       k.night?.panel(0,2.739,.064,w-.183,1.613,0xffd29a)
    }
    function room(w,d){
       B(0,-.041,-d*.5,w,.132,d+.113,0x4e4742)
       B(0,3.991,-d*.5,w,.136,d+.111,bronze)
       B(0,2.193,-d-.102,w,4.52,.153,0x4b3023)
       for(let s of S)B(s*(w*.5+.026),1.924,-d*.5,.183,4.363,d+.233,stone)
    }
    function gallery(i,w){
       const gate=i===7||i===15,closed=i===3
       B(0,3.574,.051,w,1.122,.317,closed?silver:ironwork)
       if(gate)pressType('door',0,3.543,.229,2.761,.486)
       if(!near){image('lobby',0,1.493,.141,w,2.923);return}
       room(w,2.283)
       pressType('grille',0,3.932,.231,w-.219,.367)
       const ticket=i===4
       if(ticket)pressType('flag',0,3.424,.232,w-.32,.485)
       for(let s of S){
          const x=s*1.226
          image(s>0?'lobby':'door2',x,1.766,-2.218,2.449,3.449)
          if(!gate){
             B(x,1.456,-1.294,1.361,2.244,.164,bronze)
             if(closed)pressType('grille',x,1.467,-1.189,1.219,2.113)
             else if(ticket)pressType('menu',x,1.476,-1.189,1.231,.78)
             else image('poster'+((2*i+(s>0?1:0)+3)%12),x,1.451,-1.183,1.227,2.094)
             B(x,.189,-1.261,1.817,.427,.872,0x513a25)
             B(x,2.68,-1.267,1.41,.095,.323,brass)
          }
          B(x,2.896,-.714,.923,.061,.209,m.shade)
          B(s*2.389,1.529,.147,.152,3.053,.221,ironwork)
          B(1.123*s,1.533,.117,.073,3.073,.134,bronze)
          if(gate)B(s*.211,1.338,.241,.059,.664,.169,gold)
       }
       B(0,1.499,.087,.078,3.102,.153,bronze)
       P(0,1.515,.093,w-.213,2.932,m.boxGlass)
       for(let y of [.164,gate?1.147:.346,2.791])ribbon(0,y,.183,w,.095,.144,bronze)
       if(!closed)k.night?.panel(0,2.293,.131,w-.224,1.739,0xffbf7c)
    }
 }
 // Distinct groups of paired and single punched windows follow the
 // original and extended printing works. The return drops five storeys.
 function annexUpper(first,end){
    if(far)return
    const datum=grade(-1004,-80),skin=k.finish('whitebrick')
    const stoneShade=0x9f9587,rng=k.rng(47897+first)
    for(let i=first;i<end;i++){
       const x=bayX(i),z=bayZ(x),w=bayWidth(i),old=i<14
       const grouped=i>=5&&i<=7||i>=10&&i<=12||!old,accent=i===0||i===4||i===8||i===9||i===13
       const count=old?11:4,base=9.7,H=old?3.853:4.196,top=H*count+base
       G(x,datum,z,pressAngle,()=>{
          const span=grouped?1.571:1.842
          const clear=grouped?2.063+span:span
          const edge=(w-clear)*.5
          B(0,(base+top)*.5,.063,w-.012,top-base,.21,skin)
          for(let s of S){
             B(s*(w-edge)*.5,(base+top)*.5,.238,edge-.027,top-base,.388,skin)
             if(accent&&near)B(s*(w*.5-.415),(base+top)*.5,.304,.791,top-base,.345,skin)
          }
          if(grouped)B(0,(base+top)*.5,.23,.479,top-base,.385,skin)
          for(let j=0;j<count;j++){
             const y=base+j*H,high=j===count-1
             if(old&&j===7){crownBay(i,y,w,2*H);continue}
             if(old&&j===8)continue
             const h=grouped?2.6:2.77
             B(0,y+H*.486,.153,clear+.024,h+.146,.091,iron)
             B(0,y+H-.063,.226,clear+.051,H-h-.056,.381,skin)
             for(let s of grouped?S:[0]){
                const X=s*1.0315,Y=y+H*.486,W=span-.121
                P(X,Y,.215,W,h,mirror)
                if(near){
                   ribbon(X,Y,.243,W,.069,.105,iron)
                   ribbon(X,Y-h*.5-.051,.357,W+.272,.134,.311,stoneShade)
                   if(fine&&j<4){
                      for(let t of S)B(X+t*W*.249,Y,.225,.028,h,.036,slate)
                      for(let t of S)ribbon(X,Y+t*h*.254,.225,W,.029,.041,slate)
                   }
                   const blind=rng()
                   if(blind<.234){
                      const d=.206+blind*3.915
                      B(X,Y+(h-d)*.5,.218,W,d,.021,0x9f9d8e)
                   }
                }
             }
             if(!old||!near)continue
             if(accent&&(j<7||high)){
                const A=y+H*.486+h*.5+.129
                for(let s of S){
                   B(s*.954,A-.313,.339,.189,.741,.324,stone)
                   B(s*1.122,A-.217,.509,.251,.243,.332,granite)
                   if(high)R(s*1.229,A,.452,0,A+.349,.452,.093,pale,5)
                }
                ribbon(0,A-.014,.414,2.493,.17,.477,stone)
             }
             if(high){
                for(let side of S){
                  const U=side*(clear*.5+.21)
                  B(U,y+H*.503,.373,.452,H,.456,pale)
                  B(U,y+H-.296,.513,.813,.638,.618,stone)
                  pressType('cap',U,y+H-.285,.837,.778,.619)
                }
             }
          }
          ribbon(0,base+.229,.164,w-.021,.573,.318,skin)
          ribbon(0,top+.211,.311,w-.022,.414,.717,stone)
          ribbon(0,top+.491,.482,w-.024,.159,.726,stoneShade)
          if(old){
             B(0,top+1.203,.221,w-.013,1.368,.611,pale)
             ribbon(0,54.184,.419,w-.019,.302,.917,stone)
             if(!near)return
             for(let j=-3;j<=3;j++){
               const u=j*w/7
               B(u,top+.708,.596,.268,.517,.356,stone)
               if(fine)pressType('grille',u,top+1.439,.542,w/7-.091,.713)
             }
          }
       })
    }
 }
 // The tall top floor has segmental heads, three narrow lights,
 // projecting dark steel sills, terracotta pendants and deep modillions.
 function crownBay(i,y,w,h){
    const ash=0xb0a18b,L=1.704,spring=y+4.704,cast=0x554c41
    const n=near?10:5
    B(0,y+h*.5,.521,w-.021,h-.014,.257,pale)
    B(0,y+.183,.794,w-.013,.488,.612,ash)
    ribbon(0,y+.514,.812,w-.018,.209,.664,stone)
    for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       const X=L*cos(b),U=L*cos(a),Z=.693
       face([X,y+.69,Z],[U,y+.69,Z],[U,spring+.932*sin(a),Z],[X,spring+.932*sin(b),Z],mirror)
    }
    arch(0,spring,.741,L-.012,.914,.236,stone,n)
    arch(0,spring,.765,L+.228,1.159,.078,cast,n)
    for(let s of S){
       const x=s*(L+.231)
       B(x,y+2.642,.793,.389,4.219,.424,stone)
       B(x,spring-.039,.851,.529,.325,.577,ash)
       B(s*.578,y+3.012,.827,.17,5.158,.342,granite)
       if(!near)continue
       B(s*.578,y+4.811,.946,.234,.321,.237,pale)
       B(s*1.148,y+1.094,.773,.927,.848,.161,cast)
       ribbon(s*1.148,y+1.535,.843,.991,.127,.337,granite)
       ribbon(s*1.148,y+1.827,.789,.894,.156,.177,ash)
    }
    ribbon(0,y+1.651,.744,3.549,.184,.337,cast)
    ribbon(0,y+3.338,.714,3.312,.133,.201,iron)
    ribbon(0,y+5.977,.765,w-.019,.206,.398,stone)
    ribbon(0,y+h-.56,.848,w-.023,.444,.821,stone)
    ribbon(0,y+h-.27,.911,w-.026,.203,.952,ash)
    if(!near)return
    for(let j=-2;j<=2;j++){
       const x=j*1.047
       B(x,y+h-.99,.886,.489,.693,.833,ash)
       B(x,y+h-.799,1.181,.533,.277,.415,stone)
       if(fine)pressType('cap',x,y+h-1.181,1.324,.467,.421)
    }
    // Shared pier to the left, then a matching return on the last bay.
    for(let t of i===13?S:[-1]){
       const x=t*w*.5
       B(x,y+3.419,.788,.794,6.471,.697,stone)
       B(x,y+.168,.834,1.261,.541,.913,granite)
       B(x,y-.276,.638,1.152,.729,.918,stone)
       pressType('cap',x,y-.35,1.119,1.138,.704)
       B(x,y-.858,.554,.481,.425,.691,ash)
       B(x,y+6.507,.892,1.017,.758,.935,stone)
       pressType('cap',x,y+6.516,1.381,1.021,.781)
       if(fine){
          for(let s of S)B(x+s*.153,y+3.371,1.134,.112,5.612,.091,ash)
          for(let j=0;j<18;j++)B(x,y+.834+j*.292,1.171,.266,.219,.164,granite,0,0,-.724)
       }
    }
 }
 // The city's uppermost twelve-metre square is the footprint of the
 // pyramidal roof. Use its rim and surveyed top for the roof and lantern
 // instead of continuing the office curtain up the full sixteen metres.
 function pressTop(){
    const cx=-1018.25,cz=-30.8,datum=grade(-1004,-80)
    const cover=0x38404a,flash=0x545d63,cap=0x777770
    G(0,datum,0,0,()=>{
       wing(-1070.69,-1025.4,5)
       wing(-1011.1,-987,3)
       G(cx,0,cz,0,tower)
    })
    function wing(start,end,dormers){
       const w=end-start,Y=59.147,T=76.978
       const front=-18.624,back=-25.741
       G((start+end)*.5,0,0,0,()=>{
          B(0,56.585,-22.517,w-.013,4.723,7.498,far?cream:stone)
          if(!far){
             // An attic course below the standing seams, framed in stone.
             const count=round(w/3.036),W=w/count
             for(let j=0;j<count;j++){
                const x=(j+.5-.5*count)*W
                B(x,56.487,-18.731,W-.973,2.946,.219,granite)
                P(x,56.474,-18.602,W-1.246,2.746,mirror)
                if(near){
                   ribbon(x,56.874,-18.574,W-1.198,.118,.189,bronze)
                   ribbon(x,54.936,-18.547,W-.652,.219,.534,pale)
                   B(x-W*.5,58.363,-18.534,.432,.99,.742,stone)
                }
             }
             ribbon(0,58.823,-18.496,w-.014,.611,.975,pale)
             ribbon(0,59.084,-18.482,w-.018,.183,1.298,granite)
          }
          face([-w*.5,Y,front],[w*.5,Y,front],[w*.5,T,back],[-w*.5,T,back],cover)
          for(let s of S){
             const x=s*w*.5,z=-26.214
             const line=[[x,Y,front],[x,Y,z],[x,T,z],[x,T,back]]
             face(...(s>0?line:line.reverse()),cover)
          }
          B(0,76.883,back-.158,w-.023,.347,.697,flash)
          if(far)return
          if(near){
             const seams=round(w/.711)
             for(let j=0;j<=seams;j++){
                const x=(j/seams-.5)*w
                R(x,Y,front+.047,x,T,back+.047,.039,flash,4)
             }
             for(let j=0;j<seams;j+=2){
                const x=(j+.416)/seams*w-w*.5
                col(x,back,76.98,77.981,.067,slate,5)
             }
             ribbon(0,77.884,back,w-.017,.119,.122,slate)
          }
          for(let j=0;j<dormers;j++){
             const x=(j+.5-.5*dormers)*w/dormers
             B(x,65.125,-21.774,2.612,5.052,3.906,cover)
             B(x,67.563,-21.309,2.974,.349,4.093,ink)
             B(x,65.03,-19.766,2.207,4.136,.378,gun)
             P(x,65.069,-19.551,1.777,3.687,mirror)
             ribbon(x,66.061,-19.416,1.927,.207,.277,iron)
             ribbon(x,63.065,-19.398,2.137,.217,.396,cap)
             if(near)for(let s of S)B(x+s*1.03,65.026,-19.398,.238,4.386,.287,flash)
          }
       })
    }
    function tower(){
       B(0,61.869,9.209,14.311,15.32,4.937,far?cream:stone)
       B(0,69.187,9.674,14.687,.919,5.713,far?sand:pale)
       if(!far){
          // Three tall central stacks with recessed panels. The base is
          // in front of the roof, the smaller room above is set back.
          for(let j=-1;j<=1;j++){
             const x=4.373*j
             B(x,61.78,11.802,2.701,11.511,.394,granite)
             for(let q of [-1,1]){
                P(x,61.819+q*2.743,12.035,2.124,4.628,mirror)
                ribbon(x,62.448+q*2.743,12.113,2.311,.176,.23,iron)
                ribbon(x,59.404+q*2.743,12.113,2.883,.268,.568,pale)
             }
             for(let s of S){
                B(x+s*1.678,61.966,11.873,.66,12.719,1.306,stone)
                if(near)pressType('cap',x+s*1.678,67.702,12.561,.889,1.085)
             }
          }
          ribbon(0,55.171,11.946,14.484,.496,1.226,pale)
          ribbon(0,68.565,11.966,14.869,.485,1.447,granite)
          B(0,69.918,9.591,14.219,.202,5.275,stone)
          for(let t=0;t<4;t++)G(0,0,0,t*half,()=>{
             const width=t%2?13.994:14.612
             B(0,74.553,7.227,width,9.779,.494,pale)
             for(let j=-1;j<=1;j++){
                const x=j*4.397
                B(x,74.265,7.497,2.673,4.711,.336,granite)
                P(x,74.276,7.693,2.25,4.171,mirror)
                ribbon(x,74.818,7.779,2.312,.137,.271,iron)
                ribbon(x,76.788,7.732,3.235,.364,.632,stone)
                ribbon(x,72.041,7.837,3.062,.359,.689,stone)
                if(near){
                   pressType('gargoyle',x,71.043,7.543,3.495,1.114)
                   for(let s of S)R(x,77.342,7.923,x+s*1.667,76.813,7.923,.12,pale,5)
                }
             }
             for(let j=-3;j<=3;j+=2){
                const x=j*2.235
                B(x,74.427,7.544,.773,8.839,.839,stone)
                B(x,78.578,7.697,1.235,1.044,1.023,pale)
                if(near)pressType('cap',x,78.584,8.246,1.176,1.089)
             }
             ribbon(0,79.141,7.687,width+.32,.386,1.369,stone)
          })
       }
       B(0,79.47,0,15.723,.571,15.681,far?sand:pale)
       const y=79.68,Y=92.381,b=7.385,d=1.371
       for(let t=0;t<4;t++)G(0,0,0,t*half,()=>{
          face([-b,y,b],[b,y,b],[d,Y,d],[-d,Y,d],cover)
          if(far)return
          const seams=near?14:4
          for(let j=1;j<=seams;j++){
             const u=(j/seams-.5)*2
             R(u*b,y,b+.026,u*d,Y,d+.026,.046,flash,5)
          }
          B(0,81.114,6.485,2.714,2.773,1.905,pale)
          B(0,81.059,7.439,1.782,2.476,.361,granite)
          P(0,81.092,7.644,1.417,2.139,mirror)
          for(let s of S)R(s*1.709,82.396,7.793,0,83.645,7.793,.192,stone,6)
          ribbon(0,82.384,7.633,3.348,.229,.634,pale)
          if(!near)return
          col(6.912,6.912,79.611,80.937,.194,pale,6)
          col(6.912,6.912,80.851,81.319,.278,stone,6)
       })
       col(0,0,92.244,92.708,1.819,flash,10)
       col(0,0,92.567,92.967,1.497,bronze,10)
       for(let i=0;i<8;i++){
          const a=tau*i/8
          col(.971*sin(a),.971*cos(a),92.84,95.014,.127,flash,5)
       }
       col(0,0,94.916,95.27,1.268,flash,10)
       col(0,0,95.209,95.652,1.072,cover,10)
       col(0,0,95.58,95.911,.784,cover,10)
       col(0,0,95.842,96.222,.426,flash,8)
       col(0,0,96.19,101.332,.069,slate,5)
    }
 }
 function towers(){
    const skins=far?null:(k.shared.broadwayHomes||=[0,1,2].map(towerMaterial))
    function office(i,entry){
      return (w,y,Y,x,z,F)=>{
        if(w<3.315||Y-y<2.541)return
        const base=max(entry,y)
        if(Y<=base||i===2&&y<32&&x> -952)return
        if(i===1&&w>7&&z> -19.13&&Y<=54.301&&abs(F)>.999)return
        if(i===1&&z> -26.101&&x< -986.994&&Y>54.301)return
        if(near&&i===1&&w>7&&x> -1029&&x< -974&&z< -77.82&&Y<45&&abs(F)>.999){
           pressWindows(w,base,Y,x)
           return
        }
        const rows=max(1,round((Y-base)/[3.282,3.823,3.613][i]))
        const n=max(1,round(w/(i===2?3.746:2.371)))
        k.add(plane,skins[i],M.makeScale(w-.008,Y-base,1).setPosition(0,(Y+base)*.5,.058),n/8,rows/8)
        if(!near||w<7) return
        if(i===1&&Y<72){
           for(let j=1;j<n;j+=2){
             B((j/n-.5)*w,(base+Y)/2,.12,.169,Y-base,.288,cream)
             if(fine)B((j/n-.5)*w,Y-.272,.214,.32,.786,.347,sand)
           }
        }
        if(i===2&&w>20){
           for(let j=1;j<n;j+=4)B((j/n-.5)*w,(base+Y)/2,.164,.293,Y-base,.736,granite)
           for(let t=0;t<rows;t++)B(0,base+t*(Y-base)/rows,.131,w,.237,.412,rock)
        }
      }
    }
    const row=grade(-1132,-98.4),times=grade(-1004,-80),hotel=grade(-997,-178.2)
    envelope(1024711,row,brick,office(0,6.144))
    envelope(1088760,times,stone,office(1,7.04))
    if(!L.marriottMarquis){
    envelope(1024727,hotel,granite,office(2,8.072))
    G(-987.93,hotel,-208.186,0,()=>{
       col(0,0,150.341,164.717,17.4,rock,24)
       col(0,0,164.716,169.18,17.78,mirror,24)
       col(0,0,169.181,169.895,17.842,silver,24)
       col(0,0,170.893,175.683,11.287,slate,22)
       if(!far)for(let j=0;j<24;j++){
         let t=tau*j/24
         B(sin(t)*17.912,167.1,cos(t)*17.912,.172,4.253,.18,cream,t)
       }
    })
    }
    if(far)return
    for(let s of S){
       storefront(-1139.993,s>0?-98.461:-159.453,s>0?0:PI,29.826,9)
       storefront(-1155.271,-129.101+15.117*s,-half,29.938,s>0?32:9)
    }
    for(let [x,z,w,key] of [[-1020.31,-78.221,15.316,18],[-1003.112,-80.07,18.67,31],[-984.09,-78.316,19.094,12]]){
       G(x,grade(x,z),z,PI,()=>{
         if(key===18)return bowlingHouse()
         if(key===31)return pressEntry(w)
         exhibitEntry(w)
       })
    }
    if(L.marriottMarquis)return
    storefront(-1020,-177.984,0,21.998,10)
    storefront(-996,-177.984,0,25.287,10)
    storefront(-964.554,-177.984,0,35.364,11)
    storefront(-938.673,-177.984,0,16.411,12)
    storefront(-975.241,-237.519,PI,66.367,41)
    G(-1001.865,hotel,-177.981,0,()=>{
       B(10.434,6.145,.114,77.063,3.472,.282,slate)
       B(0,5.664,2.134,41.693,.549,4.701,iron)
       B(0,6.231,4.121,42.016,.736,.365,silver)
       bulbs(0,5.374,2.11,41.136,4.506,107,8,0,half)
       image(10,0,6.187,4.328,15.372,.687)
       for(let s of S){
         for(let j=0;j<2;j++){
           let x=s*(9.453+j*10.075)
           B(x,2.611,3.223,.559,5.763,.559,gun)
           B(x,.607,3.223,.71,1.46,.685,silver)
         }
       }
       for(let i=0;i<4;i++)poster([11,1,4,0][i],-13.1+i*9.443,15.688,.426,8.691,12.442)
       B(0,23.272,.315,38.811,2.461,.641,gun)
       image(10,0,23.269,.715,36.567,2.193)
    })
    G(-984.276,hotel,-237.561,PI,()=>{
       canopy(11,0,15.358,3.217,4.416,0)
       poster(11,0,13.713,.405,9.995,12.727)
    })
    // The Broadway-facing LED wrap is owned by duffy.js.
 }
 G(X,0,Z,A,()=>{
   const steps=big?(far?[towers,pressTop]:[towers,pressTop,()=>annexBays(0,5),()=>annexBays(5,11),()=>annexBays(11,16),
     taqueria,()=>annexUpper(0,8),()=>annexUpper(8,16)]):[houses,alley,sardis]
   if(k.phases)k.phases(...steps)
   else for(const step of steps)step()
 })
}
})()
