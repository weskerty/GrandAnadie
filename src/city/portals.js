'use strict'
// Tiny index of screened shop bays. The records reference signs.bin by row
// and bind to that particular snapshot, so a stale pair cannot open a door.
;((host)=>{
 const kinds={0:'deli',2:'market',3:'bakery',4:'pharmacy',5:'pizza',8:'salon',9:'coffee',
  10:'dining',11:'dining',12:'barber',15:'dining',17:'dining',18:'wine',20:'dining',31:'dining',42:'bar',43:'bank'}
 const cm=x=>Math.round(x*100+1e-5),cell=(i,j)=>i*65536+j
 const stride=19,header=20
 // Ground-floor storefronts checked against the bespoke façades.
 // An optional third value keeps the specified upstairs entry strip.
 // Keep extended PRT1 codes invalid on every other building / tenant.
 const reviewed={
   1025046:[355,'BECCO'],1025038:[662,'YUM YUM TOO'],
   1006761:[5,"DUMPLING N' DIPS"],1075651:[13,'THE BAO'],
   1006756:[15,'NAN XIANG XIAO LONG BAO'],1006755:[17,'BUTTER SMASHBURGERS'],
   1006673:[30,"MAMOUN'S FALAFEL"],
   1006674:[32,"2 BROS PIZZA"],
   1006749:[33,"JOJU"],
   1006672:[28,"LOONG NOODLE"],
   1006670:[22,"MOLLY'S COFFEE HOUSE"],
   1079066:[697,"EATS ON 48 MARKETPLACE"],
   1026569:[689,"TUMI"],
   1026567:[683,"UT 47 KITCHEN & BAR",-1.47],
   1026571:[693,"DUNKIN"],
   1026568:[687,"ESCO DRUG CO"],
   1079065:[695,"YUMMY CHEESE PASTA"],
   1026570:[691,"HUDSON BAGEL"],
   1005843:[113,"RAY'S CANDY STORE"],
   1005838:[123,"AVENUE A DELI & GRILL"],
   1005840:[119,"SUPERIORITY BURGER"],
   1005841:[117,"ST. DYMPHNA'S"],
   1077644:[111,"YUCA BAR & RESTAURANT"],
   1005842:[115,"MAYA TAQUERIA"],
   1009907:[37,"NIGHTINGALE"],
   1083523:[41,"SULLALUNA"],
   1083522:[43,"BERIMBAU"],
   1083525:[49,"THE GREY DOG"],
   1009610:[496,"KIM'S KIMBAP"],
   1066991:[500,"MURRAY'S BAGELS"],
   1080145:[504,"CHIPOTLE MEXICAN GRILL"],
   1078114:[50,"UMAMI SUSHI"],
   1010522:[44,"SHIN TAKUMI"],
   1078113:[48,"HELLO HALLOUMI"],
   1083537:[54,"FIDDLESTICKS"],
   1078481:[223,"NEW YORK BEER DISPENSARY",-1.47],
   1013723:[221,"CLOVER PROVISIONS",-1.47],
   1013730:[205,"FLANNERY'S BAR"],
   1013731:[203,"DONUT PUB",-1.47],
   // alphabetCity
   1004353:[24,"MASHBILL WINE AND SPIRITS"],
   1004466:[94,"BOBWHITE COUNTER"],
   1004467:[96,"ABC BEER CO"],
   1004746:[137,"RIDGE PANTRY"],
   1004747:[133,"THE SUMMIT"],
   1004930:[219,"REVISION"],
   1004932:[223,"POP'S PIZZA OF EAST VILLAGE"],
   1004972:[34,"MAMA'S BAR"],
   1004975:[28,"THE HAIRY LEMON"],
   1005038:[205,"THE GREAT CABIN",1.47],
   1005041:[199,"MERCER & FALL"],
   1005913:[151,"DANNY AND COOP'S"],
   1076870:[149,"BLANK STREET",1.47],
   1077643:[153,"SAND SANDWICHES",-1.47],
   1077647:[147,"VILLAGE SQUARE PIZZA",-1.47],
   1079676:[26,"26 TOBACCO SHOP"],
   1084635:[41,"RYE KITCHEN"],
   // chelseaWest
   1012331:[203,"TERRACE 203 PROVISIONS"],
   1012332:[205,"TIA POL",1.47],
   1013579:[318,"ABAYA THAI CUISINE"],
   1013716:[243,"CHELSEA LIVING ROOM",1.47],
   1014745:[141,"LOCK HAIR"],
   1014791:[163,"LANE & PIER"],
   1015513:[64,"FOREIGNER"],
   1015547:[46,"DANNY'S"],
   1015549:[50,"LE BISTROQUET"],
   1015551:[54,"BELL 54 HAIR"],
   1016931:[37,"WOLFE TONE'S PUB & KITCHEN"],
   1078717:[64,"MASALA KING"],
   1080517:[170,"PORT 170 SALON"],
   // eastSide
   1018335:[178,"VEZZO"],
   1019146:[592,"PASTA VIA",1.47],
   1019148:[596,"CAFFE VENICE"],
   1019474:[341,"PREVITI PASTA & PIZZA"],
   1019475:[339,"HUNAN VILLAGE"],
   1019477:[335,"STILL DELI"],
   1019848:[365,"COLETTA"],
   1019954:[545,"WHITE DELI"],
   1020357:[707,"ABITINO'S PIZZA",-1.47],
   1020358:[711,"BALKAN EXPRESS",1.47],
   1038233:[941,"BLANK SLATE"],
   1038249:[939,"LA CAVA"],
   1038442:[953,"SOCARRAT"],
   1038473:[973,"BUTTERCUP BAKESHOP"],
   1039629:[954,"MIKIYA WAGYU SHABU HOUSE"],
   1039939:[1026,"PROFIT CHINESE RESTAURANT"],
   // essex
   1003741:[521,"EL CASTILLO DE JAGUA II"],
   1003857:[43,"CERVO'S"],
   1003860:[49,"DIMES"],
   1003972:[111,"DAWN PRODUCE"],
   1004030:[343,"PAPA JOHN'S PIZZA"],
   1004033:[353,"GOLDEN FOREST"],
   1004143:[151,"PEARL BARBER CO."],
   1004319:[126,"REX"],
   1005276:[247,"THE TEN BELLS"],
   1005278:[243,"OLIVE FINCH SANDWICHES"],
   1005575:[288,"BEN MEAT MARKET"],
   1005579:[280,"LUCKY KING BAKERY"],
   1005581:[276,"DUSK GROCER"],
   1005582:[274,"YUNNAN RICE NOODLE"],
   1005698:[14,"HEALTHY DELUXE"],
   1090677:[355,"CHA &"],
   // garment
   1013653:[352,"MERCATO"],
   1015954:[1006,"MANHATTAN WINE SHOP"],
   1022698:[148,"TOASTIES"],
   1024766:[246,"PS KITCHEN"],
   1024930:[574,"LOCAL 42"],
   1034257:[20,"PAVE NYC"],
   1034258:[22,"ST. PATRICK'S BAR AND GRILL"],
   1034269:[46,"EMPORIUM BRASIL"],
   1034322:[39,"NINO'S 46"],
   1034325:[31,"PIZZA FOTO"],
   1034499:[58,"PIG 'N' WHISTLE"],
   1034505:[62,"LITTLE ITALY PIZZA"],
   // hudsonSquare
   1007793:[187,"SPRING STREET WINE SHOP"],
   1008063:[48,"RAKU"],
   1008323:[174,"OLD TBILISI GARDEN"],
   1008334:[130,"PEPE ROSSO TO GO"],
   1008340:[144,"RYE GROCER"],
   1008640:[548,"TRE GIOVANI"],
   1008648:[147,"THE BITTER END",1.47],
   1008649:[149,"WICKED WILLY'S",-1.47],
   1077797:[540,"COURT STREET GROCERS"],
   1077800:[184,"MOTEK"],
   1077840:[546,"MARUMI"],
   // manhattanville
   1053508:[2040,"ROSE DELI"],
   1053769:[404,"BIRCH DUSK FRUIT & VEG"],
   1053770:[406,"PIZZA EXPRESS"],
   1055213:[2128,"ROW HOUSE"],
   1058892:[2300,"POPEYES"],
   1058893:[2302,"HARLEM DISCOUNT LIQUOR & WINE"],
   1058896:[2308,"STONE 2308 HAIR & SKIN",1.47],
   1059494:[2531,"GUIRA & TAMBORA"],
   1060535:[2542,"UNION IVY PROVISIONS",-1.47],
   1060536:[2546,"MOMO'S MAGIC KITCHEN",1.47],
   1060538:[2554,"DOMINO'S",1.47],
   1060745:[2643,"WILLOW 2643 FOOD MARKET"],
   1060749:[2651,"WENDY'S WINE & LIQUORS"],
   1060752:[2657,"DUSK 2657 GROCERY"],
   1061376:[1739,"VILLAGE CHICKEN AND BURGER"],
   // midtownSouth
   1013488:[387,"GREEN BLEND EATERY"],
   1013489:[389,"WALTER'S BAR"],
   1014145:[265,"URBAN VEGAN KITCHEN"],
   1014168:[286,"BROOKLYN BAGEL & COFFEE COMPANY"],
   1014189:[292,"DE LAUREN WINES"],
   1014944:[165,"EXCELLENT DUMPLING HOUSE"],
   1015014:[761,"OLYMPIA DELI & JUICE"],
   // secondAve
   1006201:[78,"MEAMA CAFE & RESTAURANT"],
   1006202:[80,"CONWAY DINER"],
   1006217:[69,"DOWNTOWN BURRITOS"],
   1006371:[332,"LADY WONG"],
   1006372:[334,"RICE BIRD"],
   1006802:[231,"HI-COLLAR",1.47],
   1006803:[229,"SOBAYA"],
   1006898:[218,"LITTLE ULUH"],
   1006899:[220,"PARTEA"],
   1077690:[85,"FOMO MOMO"],
   1083485:[99,"THE HEADLESS WIDOW",-1.47],
 }
 function approvedStore(p){
   const t=reviewed[p.id]
   return !!t&&p.num===t[0]&&p.name===t[1]
 }
 const lobbyStrip=p=>reviewed[p.id]?.[2]||0
 // Codes 0..200 continue to represent centimetres. Codes 201..255
 // extend the range in exact 1/16 m steps, matching the survey grid.
 const gapValue=code=>code<=200?code/100:2+(code-200)/16
 function gapCode(gap){
   const code=gap<=2?cm(gap):200+Math.round((gap-2)*16)
   if(code<0||code>255||gapValue(code)!==gap)throw Error('Unrepresentable portal setback')
   return code
 }
 function checksum(bytes,from=0){
   let h=2166136261
   for(let i=from;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619)
   return h>>>0
 }
 function unpack(buffer){
   if(!buffer)return
   const bytes=ArrayBuffer.isView(buffer)?new Uint8Array(buffer.buffer,buffer.byteOffset,buffer.byteLength):new Uint8Array(buffer)
   return new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 }
 function signs(buffer){
   const v=unpack(buffer)
   if(!v||v.byteLength<8||v.getUint32(0)!==0x53474e31)throw Error('SGN1 header')
   const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength),total=v.getUint32(4,true)
   if(total>65535||total*18>bytes.length-8)throw Error('SGN1 count')
   const starts=new Uint32Array(total),decoder=new TextDecoder()
   let i=8
   for(let j=0;j<total;j++){
     starts[j]=i
     const n=bytes[i+16]
     if(!n||n>100||bytes[i+13]>=46)throw Error('SGN1 label')
     i+=17+n
   }
   if(i!==bytes.length)throw Error('SGN1 length')
   return {bytes,total,get(sign){
     const p=starts[sign]
     if(p===undefined)throw Error('SGN1 index')
     const label=decoder.decode(bytes.subarray(p+17,p+17+bytes[p+16])),j=bytes[p+13]
     return {sign,label,name:label,j,kind:kinds[j]||'shop',u:bytes[p+12]/255,num:v.getUint16(p+14,true),
       id:String(v.getUint32(p,true)),edgeX:v.getInt32(p+4,true)/100,edgeZ:v.getInt32(p+8,true)/100}
   }}
 }
 function bay(edgeW,flats,n,slot){
   const bw=(edgeW-Math.abs(flats))/n
   return {w:bw-.36,offset:flats*.5+(slot+.5-n*.5)*bw}
 }
 // The relief grid is shared with the offline compiler. Exact extrema of
 // the triangular pavement, including grid cuts between all four corners.
 function bounds(p,height,r,v0,v1){
   const quad=[[-r,v0],[r,v0],[r,v1],[-r,v1]].map(([u,v])=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v])
   let low=Infinity,high=-Infinity
   height.polygon(quad,poly=>{
     for(const [x,z] of poly){
       const h=height(x,z)
       low=Math.min(low,h);high=Math.max(high,h)
     }
   })
   return {low,high}
 }
 // No extra PRT1 bytes. Recompute the same solution from the encoded
 // floor level and setback. Null means the original single sill suffices.
 const tread=.316
 function stairs(p,height){
   if(!height.polygon)return null
   if(p.y-bounds(p,height,.82,0,p.gap+.15).low<=.171001)return null
   const width=1.696,top=p.y-.007
   for(let count=2;count<=3;count++)for(let pad of [.52,.66,.43,.83]){
     const landing=Math.max(pad,p.gap+.18-(count-1)*tread)
     const run=landing+(count-1)*tread
     const first=bounds(p,height,width/2,0,landing)
     if(top-first.high<.026-1e-6)continue
     const end=bounds(p,height,width/2,run-.012,run+.041)
     let min=Math.max(.075,(top-end.low-.17)/(count-1)),max=.167
     for(let i=1;i<count;i++){
       const v=landing+(i-1)*tread
       const h=bounds(p,height,width/2,v,v+tread).high
       max=Math.min(max,(top-h-.026)/i)
     }
     if(min>max)continue
     const rise=Math.min(max,Math.max(min,(top-(end.low+end.high)/2)/count))
     return {count,run,rise,landing,width}
   }
   return false
 }
 function stepHeight(p,v){
   const {count,run,landing,rise}=p.stairs
   if(v>run)return
   return p.y-.007-Math.max(0,Math.min(count-1,Math.ceil((v-landing)/tread)))*rise
 }
 function stepMesh(k,p){
   const {count,landing,rise,width}=p.stairs
   k.group(p.x,p.y,p.z,p.ry,()=>{
     for(let i=0;i<count;i++){
       const end=landing+i*tread,d=i?tread:landing-.035,center=end-d/2
       const y=-.007-i*rise,h=.82+y
       k.box(0,y-h/2,center,width,h,d,0x847f79)
       k.box(0,y-.013,end-.022,width-.004,.03,.047,0xb7b1a5)
       for(let j of [.064,.081])k.box(0,y+.0005,end-j,width-.075,.004,.009,0x4a4641)
       if(!i&&d>.58)k.box(0,y+.0005,center,width-.005,.003,.009,0x554f49)
     }
   })
 }
 function index(list){
   const bins=new Map(),grid=new Map()
   for(let p of list){
     bins.set(+p.id,p)
     const q=cell(Math.floor(p.x/32),Math.floor(p.z/32))
     let bucket=grid.get(q)
     if(!bucket)grid.set(q,bucket=[])
     bucket.push(p)
   }
   function face(id,x,z){
     const p=bins.get(+id)
     return p&&cm(x)===cm(p.edgeX)&&cm(z)===cm(p.edgeZ)?p:null
   }
   function near(x,z,radius=16){
     const found=[]
     if(!Number.isFinite(x+z+radius)||radius<0||!list.length||Math.abs(x)>30000+radius||Math.abs(z)>30000+radius)return found
     const test=p=>{if((p.x-x)**2+(p.z-z)**2<=radius*radius)found.push(p)}
     if(radius>=512)list.forEach(test)
     else for(let i=Math.floor((x-radius)/32);i<=Math.floor((x+radius)/32);i++)
      for(let j=Math.floor((z-radius)/32);j<=Math.floor((z+radius)/32);j++)grid.get(cell(i,j))?.forEach(test)
     return found
   }
   return {count:list.length,list,byBin:id=>bins.get(+id)||null,face,near}
 }
 function decode(k,buffer,signBuffer){
   const v=unpack(buffer)
   if(!v||!signBuffer||!k?.height||v.byteLength<header||v.getUint32(0)!==0x50525431)return []
   const count=v.getUint32(4,true),dict=v.getUint32(12,true)
   const bytes=new Uint8Array(v.buffer,v.byteOffset,v.byteLength)
   if(count>65535||dict!==header+stride*count||dict>=v.byteLength||checksum(bytes,header)!==v.getUint32(16,true))return []
   const src=signs(signBuffer)
   if(checksum(src.bytes)!==v.getUint32(8,true))return []
   const streets=JSON.parse(new TextDecoder().decode(bytes.subarray(dict))),list=[],ids=new Set()
   if(!Array.isArray(streets))return []
   for(let i=header;i<dict;i+=stride){
     const row=src.get(v.getUint16(i,true)),dx=v.getInt16(i+2,true),dz=v.getInt16(i+4,true)
     const n=bytes[i+6],slot=bytes[i+7],flats=[0,-1.47,1.47,-1.62,1.62][bytes[i+8]]
     const depth=bytes[i+9]/10,y=v.getInt16(i+10,true)/100,ref=v.getInt16(i+12,true)/100
     const lintel=v.getUint16(i+14,true)/1000,street=streets[v.getUint16(i+16,true)],gap=gapValue(bytes[i+18])
     if(gap>2&&(!approvedStore(row)||n!==1||slot!==0||flats!==lobbyStrip(row)))return []
     const edgeW=Math.hypot(dx,dz)/100,ry=Math.atan2(-dz,dx),c=Math.cos(ry),s=Math.sin(ry)
     // For an edge whose length along an axis is an odd number of centimetres,
     // SGN1 rounds the midpoint up. Recover the original half-centimetre.
     const edgeX=row.edgeX-(dx&1)*.005,edgeZ=row.edgeZ-(dz&1)*.005
     const {w,offset}=bay(edgeW,flats,n,slot),x=edgeX+c*offset,z=edgeZ-s*offset
     const base=k.height(edgeX+s*.22,edgeZ+c*.22)
     const head=base+lintel-.154-Math.min(lintel*.188,row.j===36?.68:.78)-y
     const h=Math.max(head+.2,Math.min(3.94,base+lintel-y-.143))
     if(ids.has(row.id)||n>5||slot>=n||!Number.isFinite(w+offset)||w<5.8||w>11||depth<5.8||depth>12||typeof street!=='string')return []
     ids.add(row.id)
     if(!Number.isFinite(base)||Math.abs(base-ref)>.006||head<2.29||h<2.52)continue
     const p={...row,edgeX,edgeZ,edgeW,x,z,ry,c,s,w,depth,y,base,h,head,gap,street,seed:+row.id%65536,offset,slot,n}
     // The matched 40 Hudson retail bay shares its edge with a private
     // door. Preserve the recorded offset, slot and stairs for both.
     if(p.id==='1001563'&&p.num===40&&p.label==='FINE COLLECTIONS'&&p.kind==='wine'){
       p.name=p.label='TRIBECA WINE MERCHANTS';p.title='Tribeca Wine Merchants'
     }
     const fit=stairs(p,k.height)
     if(fit===false)continue
     if(fit)p.stairs=fit
     list.push(p)
   }
   return list
 }
 function CityPortals(k,bytes,signBuffer){
   try{return index(decode(k,bytes,signBuffer))}
   catch{return index([])}
 }
 Object.assign(CityPortals,{stepMesh,stepHeight})
 if(typeof module==='object'&&module.exports)module.exports=Object.assign(CityPortals,{signs,checksum,bay,stride,header,cm,bounds,stairs,approvedStore,lobbyStrip,gapCode,gapValue})
 else host.CityPortals=CityPortals
})(globalThis)
