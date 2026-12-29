// Registered mask extents in city metres, rounded outwards to include
// walkways and stairs, not just building footprints. The unrounded
// district predicates still decide every hit. Verify with qa/canopy-masks.cjs
// whenever adjusting sites. Unlisted masks are conservatively global.
;window.CityCanopyMasks=function CityCanopyMasks(sites=window.Landmarks||{},extras=true){
 const george=[-3500,-16600,-2900,-14800]
 const bounds={
   amnh:[-1750,-6920,-1390,-6500],
   artistsGate:[-850,-5232,-706,-5167],
   artisansGate:[-1132,-5188,-1028,-5154],
   astorPlace:[288,-1133,310,-1121],
   batteryCity:[-720,1320,-200,1840],
   cloisters:[-3680,-16600,-3450,-16330],
   fortTryonGarden:[-3598,-16186,-3359,-15795],
   fortWashington:[-3393,-15884,-3262,-15789],
   conservatoryGarden:[-860,-9000,-707,-8760],
   dipway:[-1060,-5304,-1008,-5200],
   inscope:[-660,-5470,-574,-5380],
   greyshot:[-1313,-5380,-1214,-5292],
   davisCenter:[-1133,-9097,-1022,-8942],
   northPool:[-1411.3,-8578.5,-1410.63,-8577.66],
   northWoods:[-1337,-8687,-1281,-8630],
   northHuddlestone:[-1157,-8950,-1102,-8895],
   kinderberg:[-918,-5604,-831,-5518],
   kerbs:[-731,-6512,-566,-6264],
   pilgrimHill:[-756,-6309,-561,-6206],
   cherryHill:[-1143,-6217,-1031,-6116],
   hernshead:[-1309,-6475,-1233,-6401],
   friedsam:[-966,-5601,-964,-5599],
   heckscher:[-1141,-5478,-970,-5351],
   isleFreedoms:[1209,-4526,1264,-4430],
   littleisland:[-1673,-1419,-1671,-1417],
   loebBoathouse:[-934,-6460,-730,-6310],
   belvedere:[-1300,-7300,-850,-6710],
   henryHudson:[-4030,-18660,-3340,-17500],
   broadwayBridge:[-3010,-18370,-2410,-18080],
   fdrSeaport:[577,0,2177,2414],
   willis:[-150,-11450,850,-10450],
   thirdAveBridge:[-660,-11640,350,-10630],
   rfkHarlem:[30,-11120,1040,-10110],
   harlemEast:[-650,-11140,-340,-9450],
   highbridge:[-2350,-14500,-2070,-14260],
   fortGeorge47:george,fortGeorge49:george,fortGeorge82:george,
   fortGeorge600:george,fortGeorge601:george,
   castleGarden:[-3560,-15200,-3480,-14980],
   madisonSquare:[-352,-2548,-125,-2310],
   met:[-630,-7210,-578,-6870],
   moma:[-770,-4840,-500,-4580],
   plaza1221:[-788,-4352,-740,-4286],
   parkSouth:[-900,-5740,-460,-5370],
   riverside:[-2780,-7830,-2350,-7210],
   schurz:[760,-7850,1130,-7250],
   stjohn:[-2200,-9560,-1880,-9160],
   stuyvesantSquare:[529,-1831,626,-1814],
   sutton:[480,-5380,840,-5230],
   viaduct:[-2600,-11250,-2400,-10050],
   trinity:[50,1770,170,1920],
   douglassBridge:[-130,2050,-128,2052],
   stpaul:[10,1380,165,1460],
   castleClinton:[-20,2430,120,2560],
   stNicholas:[-235,1660,-45,1760],
   christopherStreetbell:[-1420,-1010,-1380,-960]
 }
 const candidates=[]
 if(extras){
   // West Street median. A newer pedestrian cut in the 2024 OTI aerial
   // replaces a single 2015 sapling. Keep the established trees either side.
   candidates.push([[-993,-69,-992,-68],(x,z)=>Math.abs(x+992.49)<.005&&Math.abs(z+68.56)<.005])
   // Street-level cuts are applied in world.js. Their matching elevated
   // rows must leave the same stairwells and sunken bus lanes open.
   if(window.CityTransverse?.mask)candidates.push([[-1480,-7400,-570,-6700],window.CityTransverse.mask])
   if(window.ReservoirMask)candidates.push([[-1490,-8260,-600,-7210],window.ReservoirMask.bind(window)])
   if(window.HighLineTrees)candidates.push([[-2350,-3150,-1430,-1160],window.HighLineTrees.bind(window)])
 }
 for(const name of Object.keys(sites)){
   const site=sites[name]
   if(!site.maskTree)continue
   const box=Object.hasOwn(bounds,name)?bounds[name]:null
   candidates.push([box,site.maskTree.bind(site)])
 }
 const cache=new Map()
 // Input is the tile origin in metres (smallest X and Z).
 // Both the live street survey and the packed crown archive use 160 m.
 function forTile(x,z){
   const key=x*2048+z
   if(cache.has(key))return cache.get(key)
   const found=[]
   for(let i=0;i<candidates.length;i++){
     const entry=candidates[i],a=entry[0]
     if(!a||x<=a[2]&&z<=a[3]&&x+160>=a[0]&&z+160>=a[1])found.push(entry[1])
   }
   const test=!found.length?null:found.length===1?found[0]:function mask(X,Z){
     for(let i=0;i<found.length;i++)if(found[i](X,Z))return true
     return false
   }
   cache.set(key,test)
   return test
 }
 return {forTile}
}
// NPT1 supplies surveyed park trees on hard play surfacing. Verify
// the base canopy record and the streamed play geometry independently.
// An older optional file can safely coexist with a rebuilt world.
;window.CityPlayTrees=(()=>{
 function hash(data){
   let h=17
   const add=value=>{h=Math.imul(h,31)+value|0}
   for(const [kind,p,idx] of data.g||[]){
     add(kind);add(p.length);add(idx.length)
     if(kind!==7)continue
     for(let j=0;j<p.length;j++)add(p[j])
     for(let j=0;j<idx.length;j++)add(idx[j])
   }
   // Check furniture, park fixtures, pedestrians, crossings and trees.
   for(const key of ['a','f','p','m','t']){
     const rows=data.d?.[key]
     add(rows?.length||0)
     if(rows)for(const row of rows){
       const p=window.CityCurbside?.surveyRow?.(row)??row
       add(Math.round(p[0]*100));add(Math.round(p[1]*100))
       if(key==='f'||key==='t')continue
       for(let i=key==='a'?3:2;i<row.length;i++)add(Math.round(row[i]*1000))
     }
   }
   return h>>>0
 }
 function signature(bytes,row){
   if(!row)return 0
   let n=17
   for(let j=row.at-4;j<row.at+row.n*8;j++)n=Math.imul(n,31)+bytes[j]|0
   return n>>>0
 }
 function digest(bytes){
   let n=2166136261
   for(let j=20;j<bytes.length;j++)n=Math.imul(n^bytes[j],16777619)
   return n>>>0
 }
 function decode(source,base,byTile){
   if(!source||source.byteLength<20)return null
   const src=ArrayBuffer.isView(source)?new Uint8Array(source.buffer,source.byteOffset,source.byteLength):new Uint8Array(source)
   const view=new DataView(src.buffer,src.byteOffset,src.byteLength)
   const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true)
   const cells=u32(12),count=u32(16)
   if(view.getUint32(0)!==0x4e505431||u32(4)!==base.length||
      20+12*cells+14*count!==src.length||u32(8)!==digest(src))return null
   const result=new Map()
   let a=20
   for(let j=0;j<cells;j++){
     if(a+12>src.length)return null
     const x=view.getInt8(a)*160,z=view.getInt8(a+1)*160,n=u16(a+2),key=x*2048+z
     const ok=signature(base,byTile.get(key))===u32(a+4),check=u32(a+8)
     a+=12
     if(!n||a+14*n>src.length||result.has(key))return null
     if(!ok){a+=14*n;continue}
     const rows=[]
     for(let r=0;r<n;r++,a+=14){
       const u=u16(a),v=u16(a+2),d=u16(a+4),s=src[a+6],health=src[a+7]
       if(u>=16000||v>=16000||!d||s>128||health>3||src[a+9]<32||!src[a+10]||!src[a+11])return null
       const growth=src[a+8]/255
       rows.push([(x*100+u)/100,(z*100+v)/100,d/1000,s,health,{
         growth,reach:.723*growth,radius:src[a+9]/100,
         width:src[a+10]/12,height:src[a+11]/16,tint:src[a+12],light:src[a+13]
       }])
     }
     result.set(key,{x,z,rows,check})
   }
   return a===src.length?result:null
 }
 return {hash,signature,digest,decode}
})()
// View-dependent tree crowns beyond CityTrees. One opaque cutout per tree.
// No pathfinding, extra render target, or per-tree scene objects.
;window.CityCanopy=function CityCanopy(k,buffer,staged=false){
 const {T,scene}=k
 const bytes=ArrayBuffer.isView(buffer)?new Uint8Array(buffer.buffer,buffer.byteOffset,buffer.byteLength):new Uint8Array(buffer)
 const table=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const version=bytes.length>=12?table.getUint32(0):0,pruned=version===0x4e594332
 if(!pruned&&version!==0x4e594331)throw Error('Invalid canopy data')
 const count=table.getUint32(4,true),numCells=table.getUint32(8,true)
 if(bytes.length!==12+count*8+numCells*4)throw Error('Truncated canopy data')
 const group=new T.Group(),span=960,sections=new Map()
 group.name='Manhattan · middle distance canopy'
 const byTile=new Map()
 let cursor=12
 for(let i=0;i<numCells;i++){
  const x=160*table.getInt8(cursor),z=160*table.getInt8(cursor+1)
  const n=table.getUint16(cursor+2,true),u=Math.floor(x/span),v=Math.floor(z/span),id=u*100+v
  let s=sections.get(id)
  if(!s)sections.set(id,s={x:u*span,z:v*span,n:0,rows:[],mesh:null,dist:Infinity})
  const record={x,z,n,at:cursor+4}
  s.rows.push(record);s.n+=n
  byTile.set(x*2048+z,record)
  cursor+=4+n*8
 }
 if(cursor!==bytes.length)throw Error('Invalid canopy index')
 // Keep the optional rows separate. NPH1 and the crown measurements
 // refer to absolute offsets into the original NYC2 bytes.
 const play=pruned?window.CityPlayTrees.decode(k.playTrees,bytes,byTile):null
 if(play)for(const row of play.values()){
   const u=Math.floor(row.x/span),v=Math.floor(row.z/span),id=u*100+v
   let s=sections.get(id)
   if(!s)sections.set(id,s={x:u*span,z:v*span,n:0,rows:[],mesh:null,dist:Infinity})
   ;(s.play||=[]).push(row)
   s.n+=row.rows.length
   row.section=s
 }
 // A playground can use its own narrow collision checks at the actual
 // restored trunks. Don't block anything on an absent or stale tile.
 function playStems(x,z){
   const row=play?.get(160*(Math.floor(x/160)*2048+Math.floor(z/160)))
   return row?.valid?row.rows:null
 }
 function playTrees(c,data){
   const row=play?.get(c.x*2048+c.z)
   if(!row||row.invalid)return data
   if(!row.valid){
     if(row.check!==window.CityPlayTrees.hash(c.data)){
       row.invalid=true
       // A different play surface or obstacle layout was streamed.
       // Retire this tile's matching aerial roots as well as its stems.
       const s=row.section
       s.work=null
       if(s.mesh){s.mesh.geometry.dispose();s.mesh.removeFromParent();s.mesh=null}
       return data
     }
     row.valid=true
   }
   return data?.length?data.concat(row.rows):row.rows
 }
 // NYC2 uses the upper coordinate bits for building orientation. No
 // duplicate tree map is needed. Lookup only runs on live tile creation.
 // The equestrian bronzes at Artists' Gate stand above the wall.
 // Treat the side of each crown facing a statue like a pruned facade.
 // Keep archived positions and limit the change to unconstrained trees.
 const figures=window.Landmarks?.artistsGate?.monuments
 const bronzes=[]
 if(figures?.length){
   const [x,z]=CityGeo.project(-73.9736,40.76395)
   const a=CityGeo.theta-29*CityGeo.radians,c=Math.cos(a),s=Math.sin(a)
   for(const p of figures)bronzes.push([x+p.x*c+p.z*s,z+p.z*c-p.x*s,.5*Math.hypot(p.w,p.d)+.364])
 }
 function constraint(a,X,Z){
   const code=(bytes[a+1]>>6)*8+(bytes[a+3]>>6)*32+(bytes[a+6]&7)
   if(!bronzes.length||X< -847||X> -744||Z< -5223||Z> -5174||(code&7)!==7)return code
   for(const [x,z,r] of bronzes){
     const dx=x-X,dz=z-Z,D=dx*dx+dz*dz
     if(D>100)continue
     const free=Math.sqrt(D)-r
     let bin=6
     while(bin>0&&.433+.465*bin+.074*bin*bin>free)bin--
     return (Math.round(Math.atan2(dz,dx)*8/Math.PI)&15)*8+bin
   }
   return code
 }
 // Keep tagged trees at their original packed addresses for height and
 // species, even where the fitted sidewalk moves the trunk within a tile.
 let lastX,lastZ,lastAddress=-1
 function address(x,z){
   // Height, spread and facade clearance read the same record in succession.
   if(lastX===x&&lastZ===z)return lastAddress
   lastX=x;lastZ=z;lastAddress=-1
   const row=byTile.get(Math.floor(x/160)*160*2048+Math.floor(z/160)*160)
   if(!row)return -1
   const moves=row.x===-160&&row.z===-480?window.SohoStreet?.westBroadwayTrees:window.CityCurbside?.treeMoves?.(row.x,row.z)
   if(moves)for(const [a,b,X,Z] of moves)if(Math.abs(x-X)<.005&&Math.abs(z-Z)<.005){x=a;z=b;break}
   const key=Math.round((x-row.x)*100)*16384+Math.round((z-row.z)*100)
   let lo=0,hi=row.n-1
   while(lo<=hi){
     const mid=(lo+hi)>>1,a=row.at+mid*8
     const test=(table.getUint16(a,true)&16383)*16384+(table.getUint16(a+2,true)&16383)
     if(test===key)return lastAddress=a
     if(test<key)lo=mid+1;else hi=mid-1
   }
   return -1
 }
 // Optional height samples at existing roots. Each run covers one
 // survey cell. Ignore stale offsets even when a rebuild happens to
 // keep the same record count. Both modes consume the same profile.
 function readProfile(data){
   if(!pruned||!data||data.byteLength<8)return null
   const src=ArrayBuffer.isView(data)?new DataView(data.buffer,data.byteOffset,data.byteLength):new DataView(data)
   if(src.getUint32(0)!==0x4e504831||src.getUint32(4,true)!==bytes.length)return null
   const heights=new Uint8Array(bytes.length>>>2)
   let pos=8
   while(pos<src.byteLength){
     if(pos+10>src.byteLength)return null
     const start=src.getUint32(pos,true),n=src.getUint16(pos+4,true),hash=src.getUint32(pos+6,true)
     pos+=10
     if(!n||start<16||start%4||start+n*8>bytes.length||pos+n>src.byteLength)return null
     let h=17
     for(let i=start-4;i<start+n*8;i++)h=(Math.imul(h,31)+bytes[i])>>>0
     if(h===hash)for(let j=0;j<n;j++)heights[(start>>>2)+2*j]=src.getUint8(pos+j)
     pos+=n
   }
   return heights
 }
 const profile=readProfile(k.plantHeights)
 // Optional historic crown profile. It covers long-lived survey trees
 // and continuous 2017 tree cover outside the newer sampled park stands.
 // A compact bitset follows each cell digest. Decoding is once per scene.
 function readCrowns(source){
   if(!pruned||(!ArrayBuffer.isView(source)&&!(source instanceof ArrayBuffer)))return null
   const src=ArrayBuffer.isView(source)?new Uint8Array(source.buffer,source.byteOffset,source.byteLength):new Uint8Array(source)
   if(src.length<16||src.length>bytes.length)return null
   const data=new DataView(src.buffer,src.byteOffset,src.byteLength)
   if(data.getUint32(0)!==0x4e434d31||data.getUint32(4,true)!==bytes.length)return null
   let check=2166136261
   for(let i=16;i<src.length;i++)check=Math.imul(check^src[i],16777619)
   if((check>>>0)!==data.getUint32(8,true))return null
   const growthMap=new Uint16Array(bytes.length>>>2),runs=data.getUint32(12,true)
   let cursor=16,previous=12
   for(let i=0;i<runs;i++){
     if(cursor+10>src.length)return null
     const start=data.getUint32(cursor,true),n=data.getUint16(cursor+4,true),hash=data.getUint32(cursor+6,true)
     const end=start+8*n,bits=cursor+10
     if(!n||start%4||start-4<previous||end>bytes.length)return null
     cursor=bits+Math.ceil(n/8)
     if(cursor>src.length)return null
     previous=end
     let signature=17
     for(let j=start-4;j<end;j++)signature=(Math.imul(signature,31)+bytes[j])>>>0
     for(let j=0;j<n;j++)if(src[bits+(j>>3)]&(1<<(j&7))){
       if(cursor+2>src.length)return null
       const key=(start>>>2)+2*j
       if(hash===signature&&!profile?.[key])growthMap[key]=data.getUint16(cursor,true)
       cursor+=2
     }
   }
   return cursor===src.length?growthMap:null
 }
 const growthMap=readCrowns(k.crowns)
 const rootY=window.CityCrownLayout?.ground||((k,x,z)=>k.height?.(x,z))
 // NFS2 adds a sparse blossom series after the original three-bit
 // foliage palette at each NYC2 address. A partial or
 // mismatched file must not turn a tree into a different species in
 // flight. Fallback profiles still use their surveyed habit and tint.
 const season=window.CityCrownLayout?.season
 function seasonalRecords(data){
   const n=Math.ceil(bytes.length/8),split=16+Math.ceil(n*3/8)
   if(!pruned||!data||data.byteLength<split||data.byteLength>split+n)return null
   const src=ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):new Uint8Array(data)
   const header=new DataView(src.buffer,src.byteOffset,16)
   const format=header.getUint32(0)
   if(format!==0x4e465332&&(format!==0x4e465331||src.length!==split)||header.getUint32(4,true)!==bytes.length)return null
   const matches=(b,n,at)=>{
     let h=2166136261
     for(let i=n;i<b.length;i++)h=Math.imul(h^b[i],16777619)
     return (h>>>0)===header.getUint32(at,true)
   }
   if(!matches(src,16,12)||!matches(bytes,0,8))return null
   // Unpack once so near and far lookups have identical, constant cost.
   const record=new Uint8Array(n)
   for(let i=0;i<n;i++){
     const b=i*3,j=16+(b>>>3)
     record[i]=(src[j]|src[j+1]<<8) >>> (b&7) & 7
   }
   let p=0
   for(let i=split;i<src.length;i++){
     const v=src[i]
     if(!v){p+=32;continue}
     p+=v>>3
     if(p>=n||!(v&7))return null
     record[p++]|=(v&7)<<3
   }
   return p>n?null:record
 }
 const foliage=seasonalRecords(k.treeSeason)
 function calendar(x,z){
   if(!foliage)return
   const a=address(x,z)
   if(a>=0)return foliage[a>>>3]
 }
 function pigment(x,z){
   const v=calendar(x,z)
   return v===undefined?undefined:v&7
 }
 function wall(x,z){
   const a=pruned?address(x,z):-1
   return a<0?7:constraint(a,x,z)
 }
 // Estimate where individual crowns compete for light. The infill sites
 // in details.cjs have continuous DBHs. Most surveyed sidewalk trees have
 // diameters in whole inches. Test their packed size against the same seeded
 // growth equation, using only neighbourhood evidence to set stature.
 const W=320,density=new Uint8Array(W*800)
 const cell=(x,z)=>Math.floor(x/32)+160+(Math.floor(z/32)+620)*W
 const inch=Array.from({length:22},(_,i)=>{
   const d=Math.round(25.4*i)*.001
   return [7.3*(.11+.89*Math.pow(d/.238,.62)),2.96+9.93*Math.sqrt(d)]
 })
 function weight(x,z,w,h,palette){
   if(h<95||h>167||w<41||w>158||palette===2||palette===4||palette===5)return 1
   let seed=Math.imul(Math.round(x*23),941131)^Math.imul(Math.round(z*23),319201)
   const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   const H=16*(.93+.15*r()),L=12*(palette===6?.83:1)*(.94+.12*r())*Math.sqrt(.88+.21*r())
   const dbh=(h/H-2.96)/9.93,i=Math.round(dbh*dbh/.0254)
   if(!inch[i]||Math.round(inch[i][0]*L)===w&&Math.round(inch[i][1]*H)===h)return 1
   return 8
 }
 // This tight pass over the whole archive also supplies the park floor.
 // Let the engine optimize it independently of the scene constructor.
 function fillDensity(){
   for(const s of sections.values())for(const {x,z,n,at} of s.rows)for(let j=0,a=at;j<n;j++,a+=8){
     const X=x+(table.getUint16(a,true)&16383)*.01,Z=z+(table.getUint16(a+2,true)&16383)*.01
     const b=cell(X,Z)
     density[b]=Math.min(255,density[b]+weight(X,Z,bytes[a+4],bytes[a+5],bytes[a+6]>>3))
   }
 }
 fillDensity()
 function stand(x,z){
   const i=cell(x-16,z-16),u=x/32-.5-Math.floor(x/32-.5),v=z/32-.5-Math.floor(z/32-.5)
   const n=(density[i]*(1-u)+density[i+1]*u)*(1-v)+(density[i+W]*(1-u)+density[i+W+1]*u)*v
   if(!(n>10))return 0
   const t=Math.min(1,(n-10)/59)
   return t*(1.68-.68*t)
 }
 // The survey fixes the roots. Infill leans into gaps in canopy space.
 // Shape the woodland in loose, differently aged cohorts. Isolated street
 // trees retain their measured diameter and the original root clearance.
 const saturate=t=>Math.max(0,Math.min(1,t))
 const stable=(x,z)=>Math.imul(Math.round(x*100),671239)^Math.imul(Math.round(z*100),413123)
 // Street DBH is a proxy for maturity, not a height measurement.
 // The Battery's mature plane trees and the established Esplanade belt
 // rise well above the generic street-tree regression seen from the bay.
 // Estimate their heights at existing sites only. Keep young trees,
 // wall-constrained profiles, Pier A and the Castle Clinton gap distinct.
 // Profile reference, aligned with #ferry-skyline:
 // https://commons.wikimedia.org/wiki/File:View_of_Manhattan_from_Liberty_Island_ferry,_NYC,_20231003_1627_2026.jpg
 function waterfront(x,z,at){
   if(!pruned||x< -960||x>=430||z<960||z>=2730)return 0
   const battery=saturate((x+94)/67)*saturate((387-x)/85)*
     saturate((z-2147-.34*x)/126)
   const coast=x+704-(z-1350)*.422
   const esplanade=saturate((115-Math.abs(coast))/66)*
     saturate((z-975)/217)*saturate((2433-z)/155)
   const wagner=saturate((x+347)/69)*saturate((-149-x)/92)*saturate((z-2210)/115)
   const belt=Math.max(battery,esplanade*.96,wagner*.79)
   if(!belt)return 0
   const a=at??address(x,z)
   if(a<0||(bytes[a+6]&7)!==7)return 0
   const size=saturate((bytes[a+4]-60)/44)*saturate((bytes[a+5]-76)/44)
   const variety=(Math.imul(stable(x,z),131101)>>>0)/4294967296
   const age=.828+.429*variety+.224*Math.sin(.047*x-.021*z)+.124*Math.sin(.101*x+.05*z)
   return belt*size*age
 }
 // Mature open-grown urban trees outside the continuous woodland.
 // Estimate stature at the measured roots, never insert park infill.
 function madison(x,z,at){
   const dx=x+262.83263525,dz=z+2260.40801852
   const u=dx*.998032-dz*.062705,v=dz*.998032+dx*.062705
   const edge=saturate((u+15)*.08)*saturate((118-u)*.08)*
      saturate((v+275)*.112)*saturate((-61-v)*.125)
   if(!edge)return 0
   const a=at??address(x,z)
   if(a<0)return 0
   const wall=bytes[a+6]&7
   const canopy=saturate((bytes[a+4]-46)/73),stem=saturate((bytes[a+5]-80)/66)
   const age=Math.min(canopy,stem),vigor=(Math.imul(stable(x,z),433237)>>>0)/4294967296
   const range=.88+.369*vigor+.177*Math.cos(.164*x-.048*z)
   const court=saturate((u-39)*.079)*saturate((100-u)*.066)*saturate((v+141)*.046)
   const lit=pruned?saturate((wall-1)*.39):1
   return Math.max(range*age,(.844+.25*vigor)*court*saturate((bytes[a+4]-52)*.049))*lit*edge
 }
 function estimate(x,z,at){
   // Keep survey roots and matching stand dimensions across the street
   // and air handoff at Union Square and along the lower Hudson.
   const floorGrowth=z>960?waterfront(x,z,at):
     inMadison(x,z)?madison(x,z,at):
     x> -76&&x<42&&z> -1790&&z< -1630?window.Landmarks?.union?.growth?.(x,z)||0:0
   const t=stand(x,z)
   if(!t)return floorGrowth
   const seed=stable(x,z)
   const a=(Math.imul(seed,1240519)>>>0)/4294967296
   const b=(Math.imul(seed,51937)>>>0)/4294967296
   // Warped coordinates avoid straight, parallel waves in plan.
   const f=x+8*Math.sin(z*.095+x*.069)
   const wave=Math.sin(.038*f+.017*z)+.74*Math.cos(.083*z-.029*f)+.54*Math.cos(.135*f+.149*z)
   const gap=saturate(.69-wave*.38-.87*b)
   const g=.599+.825*a+.167*wave-.61*gap
   // At an open edge the extra woodland cohort dies out before the
   // isolated street trees. Keep the measured trunk and original canopy
   // sizes. Stepped young growth exposes trunks beneath the mature stand.
   const edge=Math.min(1,t*1.274)
   const crown=Math.max(floorGrowth,t*(.646+.354*edge)*Math.max(.068,Math.min(1.888,g)))
   if(x< -1240||x> -875||z< -5953||z> -5656)return crown
   // The open Sheep Meadow edge has scattered, full-grown shade trees,
   // shorter saplings and groups of mature trees breaking the skyline.
   // Both crown tiers use this age. Keep survey trunks and clearance.
   const u=x+1057,v=z+5808
   const belt=saturate((183-Math.abs(u))*.034)*saturate((145-Math.abs(v))*.041)
   const flush=.51+.247*Math.cos(u*.091+v*.049)+.192*Math.sin(v*.169-u*.042)
   const age=saturate((b-.136)*3.097),shelter=.13+.83*flush+.32*a
   const taller=.47+shelter+.114*Math.cos(v*.431+u*.347)
   const mass=.054+.214*a+age*(Math.min(1.876,taller)-.168)
   const depth=saturate(.49+1.127*t)
   return crown+belt*(.85*depth)*(mass-crown)
 }
 function inMadison(x,z){
   return x>=-299&&x<=-129&&z> -2545&&z< -2318
 }
 // The nine London planes in Duane Park share one thinned COPC node.
 // The first two columns are the survey root in metres, the third is
 // the local upper return estimate in quarter metres. See research/nature.
 const duaneTops=[
   [-265.14,883.39,50],[-257.97,882.58,58],[-245.67,882.41,61],
   [-247.17,872.06,49],[-241.6,881.3,62],[-237.28,881.41,62],
   [-240.76,869.11,56],[-233.34,879.94,62],[-235.81,870.61,54]
 ]
 function duane(x,z){
   if(z<869||z>884||x< -266||x> -233)return 0
   for(const [X,Z,h] of duaneTops)if(Math.abs(x-X)<.025&&Math.abs(z-Z)<.025)return h*.25
   return 0
 }
 // The older height surface is an upper-canopy measurement, often shared
 // between neighbours. Reserve the full width and height of a large return
 // for a substantial stem with room to grow. Keep authored root locations.
 function measured(a,v,old){
   const w=bytes[a+4]/12,h=bytes[a+5]/16,t=(v&127)*.25
   const stand=!!(v&32768),clearance=saturate(((bytes[a+6]&7)-.37)*.641)
   const share=saturate((w-3.6)*.294)*saturate((h-4.83)*.549)*clearance
   const quality=v&128?.88:.59
   const top=Math.min(29.8,h*(stand?2.94:2.19),t+(stand?.62:1.55))
   const growth=Math.min(1.84,Math.max(0,(top-h)/11.4))
   if(stand)return Math.max(old*.73,old+(growth-old)*quality*share*.79)
   return Math.max(old,old+(growth-old)*quality*share)
 }
 // The additional 2017 observations describe open urban park crowns,
 // including Theodore Roosevelt Park on the far side of Central Park West.
 function parkEdge(x,z){
   return z< -9320||z> -1600||x< -1590||x>100||x< -1435&&z< -6570&&z> -6900
 }
 // Near West 4th and West 11th. Only long-established stems with a
 // clear street-facing return. Height above grade from the May 2017
 // profiles, diameter is a conservative spread estimate. All in metres.
 const eleventh=[
   [-975.62,-1169.45,16.15,13.82],
   [-955.58,-1167.67,13.03,10.30],
   [-948.41,-1175.02,14.90,12.65],
   [-943.55,-1179.66,15.47,13.13],
   [-921.08,-1201.07,10.90,9.63],
   [-911.71,-1224.91,14.75,10.86],
   [-907.78,-1228.78,13.36,9.88],
   [-903.87,-1232.45,15.48,11.28],
   [-895.81,-1225.09,15.35,10.57]
 ]
 function west11(x,z){
   if(x< -976||x> -895||z< -1233||z> -1167)return
   for(const p of eleventh)if(Math.abs(p[0]-x)<.025&&Math.abs(p[1]-z)<.025)return p
 }
 function growth(x,z,at){
   const row=west11(x,z)
   if(row){
     const a=at??address(x,z)
     if(a>=0)return Math.max(0,(row[2]-bytes[a+5]/16)/11.4)
   }
   const local=duane(x,z)
   if(local){
     const a=at??address(x,z)
     // The 2017 sample predates the current planting inventory. Allow
     // some growth but keep the smaller southern tree distinct.
     if(a>=0)return Math.max(0,(local+1.12-bytes[a+5]/16)/11.4)
   }
   const old=estimate(x,z,at)
   if(growthMap){
     const a=at??address(x,z),v=a>=0?growthMap[a>>>2]:0
     if(v)return measured(a,v,old)
   }
   if(!profile)return old
   // The profile samples upper branches near the trunk. It is not an
   // exact height for that individual, especially for a young tree under
   // a neighbour. Let trunk size and local competition limit its share.
   const a=at??address(x,z)
   if(a<0)return old
   const value=profile[a>>>2]
   if(!value)return old
   const current=bytes[a+5]/16,top=.25*(value&127)
   const size=saturate((bytes[a+4]-42)*.028)*saturate((current-4.8)*.386)
   if(!size)return old
   const fix=saturate(((bytes[a+6]&7)-1)*.355)
   const outer=parkEdge(x,z)
   const woodland=!outer&&z< -5100
   const light=(Math.imul(stable(x,z),311057)>>>0)/4294967296
   const scale=(.923+.149*light)*size*fix
   const mature=saturate((current-5.51)*.42)
   // Sparse first-return samples smooth out the tops of emergent
   // woodland trees. A modest contrast around the canopy median
   // separates sheltered saplings from the sunlit roof of the wood.
   const spread=woodland&&value>=128?Math.max(-2.4,Math.min(2.63,(top-18.5)*.404)):outer?.96:0
   const target=Math.max(0,Math.min(1.95,(top-current+spread)/11.4))*scale
   const priority=value>=128?(outer?.874:.819):.546
   const weight=woodland?(.53+.31*mature)*priority:priority
   // Where measured returns are reliable, allow the waterfront forest
   // estimate to settle closer to the sampled roof of the stand.
   const minimum=outer?old*(value>=128?.59:.77):0
   return Math.max(minimum,old+(target-old)*weight)
 }
 // Open-grown elms and honeylocusts in the Peck Slip islands. Spread
 // their young crowns over the planting wedge, keeping the central
 // paving, stem diameters, root elevation and surveyed positions intact.
 function peckSlip(x,z){
   if(x<841||x>916||z<1379||z>1413)return false
   const v=(z-1397.91)*.924513-(x-870.93)*.38115
   return v> -7.31&&v<-.76
 }
 function reach(x,z,g,at){
   const row=west11(x,z)
   if(row){
     const a=at??address(x,z)
     if(a>=0)return Math.max(0,(row[3]-bytes[a+4]/12)/10.05)
   }
   if(duane(x,z))return Math.min(.53,.084+.96*g)
   if(!(g>0)){
     if(!peckSlip(x,z))return 0
     return .067+.027*((Math.imul(stable(x,z),5461933)>>>0)/4294967296)
   }
   const size=(Math.imul(stable(x,z),5461933)>>>0)/4294967296
   const close=inMadison(x,z)?1:Math.min(1,stand(x,z)*1.21)
   const prior=Math.min(1.86,g*(.711+.608*size))*(.523+.477*close)
   if(!growthMap&&!profile)return prior
   const a=at??address(x,z)
   if(a<0)return prior
   if(profile?.[a>>>2]&&parkEdge(x,z)){
     // Spacious public greens can carry wider limbs. Leave trees against
     // a wall, narrow park strips and smaller saplings close to default.
     const open=saturate(((bytes[a+6]&7)-1)*.257)
     const scale=Math.max(.523+.477*close,.523+.388*open)
     const wing=Math.min(1.7,g*(.874+.319*size),bytes[a+4]*.0114)
     return Math.max(prior,wing*scale)
   }
   const v=growthMap?.[a>>>2]
   if(!v)return prior
   // Local cover width is the median of eight diameters. It can include
   // touching crowns, so cap the new spread by both girth and height.
   const w=bytes[a+4]/12,width=((v>>8)&127)*.2
   const room=saturate(((bytes[a+6]&7)-.38)*.569)
   if(v&32768){
     const area=room*Math.max(0,Math.min(1.68,(width-w)/10.05))
     return Math.max(.946*prior,prior+(area-prior)*(v&128?.307:.166))
   }
   const gain=Math.max(0,Math.min(width-w,w*.94,g*14.5+.85))
   const expanded=gain*room*(v&128?.91:.68)/10.05
   return Math.max(prior*.77,prior*.236+expanded*.873)
 }
 // Distance to the individual tree, biased towards the plan view in
 // flight. The same predicate in CityTrees avoids a moving tile boundary.
 // Complete this fade inside the detailed tile radius. A street root
 // can never switch to a coarse branch cluster at a 160 m tile boundary.
 const range=k.eco?158:188
 // The shader staggers withdrawal over 33 m. Keep the longest range
 // near a phase wrap or quantized-cell edge. Else round upward with
 // 0.264 m spare for highp float dot products at city coordinates.
 function colorRange(x,z){
   const u=x+.117,v=z+.117
   if(Math.abs(u-Math.round(u))<.0025||Math.abs(v-Math.round(v))<.0025)return range
   const q=Math.floor(u)*.14583+Math.floor(v)*.26454
   const t=q-Math.floor(q)
   return t<.008?range:Math.min(range,range-33+33*(t+.008))
 }
 // Authored stands keep their full geometry at street level, including
 // a long view straight up the Mall. In flight, fine projected crowns
 // overlap the actual branches before the camera climbs above them.
 const elevated=`
   float groveMix(vec3 root){
     // Use precisely the same altitude and ray lengths as the
     // neighbouring street trees. Preserve the tunnel seen at grade.
     return canopyMix(root)*smoothstep(27.,70.,cameraPosition.y-root.y);
   }
    // Distant trees on the opposite shore remain visible at eye level.
    // Complete the change before a 212 m bank section can be culled.
    float bankMix(vec3 root){
      return max(groveMix(root),smoothstep(${k.eco?'47.,91.':'68.,117.'},distance(cameraPosition,root)));
    }
 `
 const handoff=`
   float canopyMix(vec3 root){
     vec3 v=root-cameraPosition;
     float t=fract(dot(floor(root.xz+.117),vec2(.14583,.26454)));
     // Complete the transition before low-detail street-life cells leave
     // the streaming radius. Stagger roots and reveal lobes over a short overlap.
     float stop=${range-33}.+33.*t;
     // Most terminal sprays resolve near the middle of this interval.
     // Spend more metres there, where their loss is most noticeable.
     float w=clamp(1.+(length(v)+max(0.,-v.y-28.)*.91-stop)/48.,0.,1.);
     float leading=(1.-w)*(1.-w);
     leading*=leading;leading*=leading;leading*=leading;
     float trailing=w*w;
     return .573*w+.209*(1.-leading)+.218*trailing*trailing;
   }
   bool toCanopy(vec3 root){return canopyMix(root)>.9999;}
 
 `
 // Resolve masks once per survey cell. Only whole crowns use this filter.
 // Density and shade calculations intentionally keep all surveyed roots.
 const masks=window.CityCanopyMasks()
 // Shader preparation needs the dimensions and colour space, but the
 // texels themselves need only be ready before the first rendered frame.
 // Let the city loader run both procedural maps in short deterministic
 // pieces while it streams the streets. Standalone callers stay synchronous.
 let disposed=false
 const streamed=staged&&!!k.renderer,recipes=[]
 const pause=()=>globalThis.scheduler?.yield?.()||new Promise(resolve=>setTimeout(resolve,0))
 async function prepare(steps){
   while(!disposed){
     const until=performance.now()+2.65
     do{if(steps.next().done)return}while(performance.now()<until)
     await pause()
   }
   steps.return()
 }
 function prepareAtlas(steps){
   if(!streamed){
     while(!steps.next().done){}
   }else{
     const job=prepare(steps)
     // Attach the rejection handler now. prime() reports any failure to
     // the normal loading path even if another district is still loading.
     job.catch(()=>{})
     recipes.push(job)
   }
 }
 // Two orthogonal views per archetype. Pack ambient, local light normal
 // and coverage. A low green value is reserved for the woody scaffold.
 const profileSize=k.eco?48:96
 const map=new T.DataTexture(null,profileSize*16,profileSize*3,T.RGBAFormat)
 map.name='Canopy · branching profiles, plan and lobe normals'
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true
 function* crowns(){
  const N=profileSize,H=N*1.5,W=N*16,pixels=new Uint8Array(W*H*8)
  let seed=945612
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {max,min,floor,sqrt,sin,cos,hypot}=Math
  // Match the low-flight projection to the live branch scaffold.
  // Orthographic side views keep independent depth and light detail.
  const layouts=window.CityCrownLayout&&Array.from({length:k.eco?2:4},(_,i)=>window.CityCrownLayout(T,i,!!k.eco))
  if(layouts)for(const layout of layouts){
    const access=window.CityCrownLayout.exposure?.(layout.sprays)
    if(access)for(let i=0;i<access.length;i++)layout.sprays[i].b*=.986+.731*(access[i]-.951)
    yield
  }
  for(let j=0;j<16;j++){
   const start=j*N,cx=N*.5,cy=H*.647
   function limb(ax,ay,bx,by,rad,tone){
    // Distances to a segment keep the thinner oblique branches joined
    // to the scaffold. Store associated alpha for the profile mip chain.
    const dx=bx-ax,dy=by-ay
    const inv=1/max(1.e-8,dx*dx+dy*dy),outer=rad+.746
    const x0=max(2,floor(min(ax,bx)-outer)),x1=min(N-2,max(ax,bx)+outer)
    const y0=max(0,floor(min(ay,by)-outer)),y1=min(H,max(ay,by)+outer)
    const color=tone+16*r()
    for(let h=y0;h<y1;h++)for(let w=x0;w<x1;w++){
      const x=w+.5-ax,y=h+.5-ay,u=max(0,min(1,(x*dx+y*dy)*inv))
      const a=x-u*dx,b=y-u*dy,f=min(1,outer-sqrt(a*a+b*b))
      const p=4*(h*W+start+w)
      if(f*255<=pixels[p+3])continue
      pixels[p]=color*f;pixels[p+3]=255*f
    }
   }
   const kind=j&7,tips=[]
   if(layouts){
     // Project the actual limb scaffold at four azimuths per family.
     // The old side profile built every crown from horizontal stacks of
     // balls. The vacancies between real forks matter at pedestrian height.
     const family=kind>>1,layout=layouts[k.eco?+(family!==0):family]
     const a=.143+1.569*(j&1)+.783*(j>>3)+.29*family,A=cos(a),B=sin(a)
     const X=N/8.0,Y=H/9.08
     const across=p=>X*(p.x*A-p.z*B)
     const depth=p=>X*(p.x*B+p.z*A)
     function stem(points,radii){
       let p=points[0]
       for(let b=1;b<points.length;b++){
         const q=points[b],size=X*radii[b-1]
         if(size<.112)break
         limb(cx+across(p),p.y*Y,cx+across(q),q.y*Y,size*.606,74)
         p=q
       }
     }
     stem(layout.shaft,[.153,.113,.096,.087,.072,.053,.036,.025,.016])
     for(const [points,radii] of layout.limbs)stem(points,radii)
     for(const {p,dir,q,b,slender=1} of layout.sprays){
       const x=across(p),z=depth(p),y=Y*p.y
       const u=across(dir)/X,v=dir.y-.095,w=depth(dir)/X
       const angle=r()*3.68,lean=cos(angle)*.526
       const light=b*(.673+.051*p.y+.066*z/N)
       for(let i=0;i<4;i++){
         const step=q*(.068+.197*i+.184*r()),wing=q*slender*(r()-.5)*.657
         const dx=x+X*(step*u+wing*w),dy=y+Y*(step*v+wing*lean)
         const dz=z+X*(step*w-wing*u)
         const tone=light*(.631+.065*i)*(.742+.546*r())
         const size=X*q*(.124+.185*r())*(.52+.48*slender)
         tips.push([dx,dy,dz,size,tone,u*(i*.573-.863)+wing*w*2,
           v*(i*.573-.931)+wing*lean,0,u,v])
       }
     }
   }else{
     const lean=r()*2-1,bend=N*(r()-.5)*.045
     // Eight crown habits. Each gets a second independent branching pattern.
     // Low, uneven oaks, forked elms, tall poplars, light honeylocust sprays.
     const width=[.93,.99,.78,.92,.675,.841,.974,.981][kind]
     const low=[.42,.46,.34,.34,.29,.31,.41,.32][kind]
     const pot=[.75,.79,.93,.85,.81,.86,.95,.82][kind]
     let x=cx,y=0
     for(let i=1;i<=5;i++){
       const a=cx+i*lean*N*.006+bend*sin(i),b=cy*i/5
       limb(x,y,a,b,N*(.015-.002*i),94);x=a;y=b
     }
     const count=11+(j%4)
     const phase=r()*6.28
     for(let i=0;i<count;i++){
      const v=(i+r()*.6)/count,t=i*2.399+.35*r()+phase
      const sprawl=[.38+.47*v,.63+.5*v,1.01-.59*v,1.,1.21-.83*v,.91-.49*v,.69+.53*v,.85+.23*v][kind]
      const off=.714+.179*sin(t*2+phase)+.193*r()
      const d=width*(.22+.15*r())*Math.min(1.13,sprawl)*off
      const bx=(cos(t)*d+lean*(v-.1)*.064)*N,by=H*(low+(1-low)*(.89*v+.048*r()-.071+cos(t*3)*.046)),bz=sin(t)*d*N
      const px=cx+lean*N*.03,py=H*(.196+v*.37)
      const ex=px+bx*.48,ey=py+(by-py)*(.38+r()*.36)
      limb(px,py,ex,ey,N*.0054,72);limb(ex,ey,cx+bx,by,N*.002,61)
      const size=N*(.072+.086*r()),tone=(.55+r()*.39)*(.67+.43*v)
      for(let h=0;h<21;h++){
        const a=h*2.4,b=size*sqrt(r()),w=b*cos(a),u=b*sin(a)
        const depth=size*(r()-.5)*1.9
        const s=N*(.023+.065*r())*pot
        tips.push([bx+w,by+u*.847,bz+depth,s,tone*(.82+.34*r()),w/size,u/size,depth/size])
      }
     }
   }
   for(let plan=0;plan<2;plan++){
    if(plan&&j>7)break
    // Pack eight square overhead silhouettes into the half previously
    // occupied by sixteen narrow tall ones. This gives 50% more usable
    // detail on each axis with the same atlas size and filtering cost.
    const origin=plan?j*N*2+N*.25:start,size=plan?H:N
    if(plan&&layouts){
      const family=kind>>1,layout=layouts[k.eco?+(family!==0):family]
      tips.length=0
      // Leaf tips project along local X and negative Z. The shader
      // rotates the result by the live tree's seeded yaw under the camera.
      const F=H*.12,aspect=(j&1)?.973:1.023
      for(const {p,dir,q,b,slender=1} of layout.sprays){
       const rot=.24*sin(3*p.y+j),dx=dir.x+rot*dir.z,dz=dir.z-rot*dir.x
       for(let i=0;i<7;i++){
         // Match the narrow shoots along woody forks and their overlap at the collar.
         const step=q*(.034+.122*i+.106*r()),shift=q*slender*(r()-.5)*.537
         const x=(p.x+step*dx+shift*dz)*F*aspect,z=-(p.z+step*dz-shift*dx)*F/aspect
         const y=p.y+dir.y*step,h=.61+.057*y
         const tone=b*h*(.546+.048*i)*(.868+.267*r())
         // Match the outward normal and the downward weight of the live
         // sprays. Successive pairs share a stem, forming elongated
         // groups of leaflets instead of tiny isolated highlights.
         const tilt=shift*(1.13/q)
         const nx=.286*p.x+dx*(i*.183-.254)+tilt*dz
         const nz=-.286*p.z-dz*(i*.183-.254)+tilt*dx
         tips.push([x,y,z,F*q*slender*(.164+.146*r()),tone,nx,0,nz,dx,-dz])
       }
      }
    }
    tips.sort((a,b)=>a[plan?1:2]-b[plan?1:2])
    yield
    let remaining=192
    for(const [ax,ay,az,R,ambient,nx,ny,nz,vx,vz] of tips){
     if(!--remaining){remaining=192;yield}
     const x=size*.5+ax,y=plan?H*.5+az:ay,sy=plan?.586+.66*r():.622+.67*r()
     const tilt=r()*.74-.37,light=plan?.765+.34*r():.666+.576*r()
     const x0=max(2,floor(x-R)),x1=min(size-2,x+R)
     const z0=max(plan?2:floor(H*.257),floor(y-R*sy)),z1=min(H-2,y+R*sy)
     const A=ambient*(plan?(layouts?.993:1.13):1.037),jx=nx*.282,jy=(plan?nz:ny)*.267
     const grain=plan?2.367:.704,round=plan?.413:.659
     for(let z=z0;z<z1;z++)for(let u=x0;u<x1;u++){
      const dz=(z+.5-y)/(R*sy),dx=(u+.5-x)/R+tilt*dz
      const across=vx===undefined?0:dx*vz-dz*vx
      const e=1-dx*dx-dz*dz-.39*dx*dz*(dx-dz)-grain*across*across
      if(e<0)continue
      const p=r()
      // Broken margins with subpixel coverage. Premultiply the relief
      // as well as the normal so partially covered buds filter correctly
      // when another branch lies beneath the tip.
      const cover=min(1,.5+2.314*((plan?.075:.027)+e*(plan?1.64:1.328)-p))
      if(cover<=0)continue
      const i=((z+plan*H)*W+origin+u)*4
      const value=A*light*(.668+.413*sqrt(e)+.304*r()+.21*jy)
      const back=1-cover
      pixels[i]=back*pixels[i]+cover*max(19,min(250,188*value))
      pixels[i+1]=back*pixels[i+1]+cover*max(23,min(253,138+103*(jx+dx*round+.29*p-.11)))
      pixels[i+2]=back*pixels[i+2]+cover*max(16,min(253,130+109*(jy+dz*round+.27*r()-.13)))
      pixels[i+3]=back*pixels[i+3]+cover*255
     }
    }
   }
  }
  map.image.data=pixels
  map.needsUpdate=true
 }
 prepareAtlas(crowns())
 const active=new Uint8Array(64*160),prev=new Uint8Array(active.length)
 const cells=new T.DataTexture(active,64,160,T.RedFormat)
 cells.name='Canopy · streamed tree occupancy';cells.needsUpdate=true
 const sunDirection=new T.Vector3(-.395,1.18,.84).normalize()
 const harbor={value:0}
 const treeClock=!k.eco&&k.time||{value:0}
 const direct=new T.Vector3(1,1,1),sky=new T.Vector3(1,1,1)
 // When the flight camera widens the live sun map, its footprint can
 // cover a kilometre of projected crowns. The lens applies roof shadows
 // outside that footprint. Sample the real cast here, before shading.
 const forestProjection={value:k.sun?.shadow?.matrix||new T.Matrix4()}
 const forestShadow={value:null},forestDepth={value:0}
 const m=new T.ShaderMaterial({
  name:'Canopy · angled profiles',fog:true,alphaToCoverage:!k.eco,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),profiles:{value:map},loaded:{value:cells},sunDir:{value:sunDirection},harbor,
            treeClock,forestWind:k.wind||{value:1},treeAutumn:k.autumn||{value:0},treeSpring:k.spring||{value:0},treeDirect:{value:direct},treeSky:{value:sky},
            forestProjection,forestShadow,forestDepth,treeWeather:k.weather?.uniforms?.wxState||{value:new T.Vector4(0,0,0,0)}},
  vertexShader:`
   #include <common>
   #include <packing>
   #include <fog_pars_vertex>
   #include <logdepthbuf_pars_vertex>
   ${handoff}
   ${elevated}
   ${window.CityCrownLayout?.drape||'float crownDrop(vec2 p,vec2 v,float h){return 0.;}'}
   ${window.CityCrownLayout?.spread||'float parkTreeWidth(vec2 p,float f,float h){return 1.;}'}
   ${season?.wind||'float forestGust(vec2 root,float t){return 0.;}'}
   ${season?.leafTone||'vec3 forestLeafTone(vec2 p){return vec3(1.);}'}
   attribute vec3 root;
   attribute vec4 form,habitat;
   uniform sampler2D loaded;
   uniform vec3 sunDir;
   uniform mat4 forestProjection;
   uniform sampler2D forestShadow;
   uniform float forestDepth;
   float crownShadow(vec3 p){
     vec3 q=(forestProjection*vec4(p,1.)).xyz;
     float edge=max(abs(q.x-.5),abs(q.y-.5));
     if(edge>.5||q.z<=.0||q.z>=1.)return 0.;
     float blocker=unpackRGBAToDepth(texture2D(forestShadow,q.xy));
     float over=(q.z-blocker)*forestDepth;
     return smoothstep(1.16,4.68,over)*(1.-smoothstep(.414,.498,edge));
   }
   uniform float harbor;
   uniform float treeClock,forestWind;
   flat varying vec3 leafDate;
   varying vec2 tex;
   varying vec3 tint;
   varying vec4 light;
   varying vec2 crownUV;
   varying vec3 planUV;
   varying float topMix,grove,blendIn;
   varying vec3 xyzDepth,orientation;
   varying vec4 screenLight;
   varying vec4 sideMix;
   vec2 projection(float sector,float type,float u){
     // CPU side azimuths are pi/4 apart. The opposite view shares
     // the same projected branches, with its horizontal normal reversed.
     float slice=mod(sector,8.);
     float mirrored=step(4.,slice);
     float slot=type*2.+floor(mod(slice,4.)*.5)+8.*mod(slice,2.);
     return vec2((slot+.008+.984*mix(u,1.-u,mirrored))*.0625,mirrored);
   }
   void main(){
    vec3 v=root-cameraPosition;
    float d=length(v);
    vec2 key=(floor(root.xz/160.)+vec2(32.5,124.5))/vec2(64.,160.);
    // Hide duplicates in occupied cells until each root's own cutoff.
    // Beyond it the profile takes over even when the live tile is present.
    // Packed street wall codes occupy 0..127. Reserve a separate marker
    // for district groves, which have no counterpart in the packed cells.
    blendIn=habitat.x==254.?bankMix(root):habitat.x>254.?groveMix(root):texture2D(loaded,key).r>.5?canopyMix(root):1.;
    // Only the four southern mainland sections stay exposed across the
    // Upper Bay. Scale the whole distance fade, not just its last test.
    float shore=harbor>0.&&root.z>=960.&&root.z<2880.&&abs(root.x)<960.?harbor:0.;
    float reach=d/(1.+.93*shore);
    if(blendIn<=.0001||reach>2450.){
     gl_Position=vec4(0.,0.,2.,1.);
     return;
    }
    float w=form.x*.125,h=form.y*.125;
    float t=fract(dot(floor(root.xz*2.),vec2(.14583,.26454)));
    float growth=floor(form.z/64.)/3.;
    grove=growth;
    float fade=1.-smoothstep(1760.+t*220.+growth*146.,2230.+t*134.+growth*86.,reach);
    float coverage=mix(.81,1.,fade);
    vec3 c=root+vec3(0.,h*.652,0.);
    vec3 forward=normalize(c-cameraPosition);
    float horiz=length(forward.xz);
    // The camera up vector supplies a stable axis when a flight passes
    // directly above a tree and the horizontal direction changes sign.
    vec3 cameraUp=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
    vec3 orient=mix(vec3(0.,1.,0.),cameraUp,smoothstep(.60,.94,abs(forward.y)));
    vec3 right=normalize(cross(forward,orient));
    vec3 top=cross(right,forward);
    vec2 variation=fract(root.xz*vec2(.217,.352)+root.zx*.147)-.5;
    // The projected shoots need a little more room during the handoff
    // to match the wider folded fans. Keep facade clearances unchanged.
    if(habitat.x<254.&&mod(habitat.x,8.)>6.5)w*=1.+${k.eco?'.061':'.106'}*(1.-smoothstep(174.,302.,d));
    // Match the footprint of the old white pines and compact young
    // conifers as the true folded boughs merge into the projection.
    bool evergreen=habitat.x==231.||habitat.x==239.;
    leafDate=vec3(mod(habitat.y,4.)+4.*mod(habitat.z,2.),fract(dot(root.xz,vec2(.0931,.1349)))-.5,
                  floor(mod(habitat.y,8.)*.25)+2.*mod(floor(.5*habitat.z),4.));
    float family=mod(floor(form.z*.125),8.);
    float type=family>5.5?2.:family>3.5?1.:family;
    if(evergreen)w*=habitat.x==231.?.94:.841;
    if(habitat.x==7.&&(family<3.5||family==6.))w*=parkTreeWidth(root.xz,type,h);
    float rX=w*(.485+.144*growth*variation.y);
    w*=.951+.107*t+growth*(.017+.173*variation.x);
    // Ellipsoidal crown in projection. Reduce the exposed trunk as the
    // camera climbs, turning the whole tree upright in the overhead view.
    float rY=length(vec2(h*.366*horiz,rX*forward.y));
    float lower=max(rY,h*.652*horiz);
    float up=mix(-lower,rY,uv.y);
    float y=.652+.348*up/max(.01,rY);
    float shape=type*2.+mod(form.z,2.);
    if(growth>.5&&abs(variation.y)>.333)shape=type*2.+mod(floor(form.z*.5),2.);
    shape+=8.*step(0.,variation.x);
    topMix=smoothstep(.48+.08*t,.72+.08*t,abs(forward.y));
    // The honeylocust is an open fan. Plane trees carry a much fuller
    // bottom half. Match the measured coverage at the side before
    // turning towards their independently scaled overhead profiles.
    float broad=type<.5?.916:type<1.5?.948:type<2.5?1.016:1.059;
    if(habitat.x<254.)w*=mix(broad,1.,topMix);
    float u=mix(uv.x,1.-uv.x,step(.5,t));
    // Pin plan silhouettes to a world azimuth. A turn in flight must not
    // carry each grove round with the screen, especially near the nadir.
    // Three spare profile bits and two sub-quantum exposure bits
    // carry the actual yaw within 5.7 degrees.
    float yaw=-(mod(form.z,8.)*4.+mod(habitat.w,4.)+.5)*.19634954;
    vec2 axis=normalize(right.xz+vec2(.0001,0.));
    vec2 azimuth=mat2(axis.x,-axis.y,axis.y,axis.x)*vec2(cos(yaw),sin(yaw));
    // Lean follows the live stem and bends in both local axes.
    float inclination=dot(variation,azimuth*vec2(1.,-1.));
    float lean=inclination*(.211+.058*growth)*min(1.42,w/h)*(1.-.92*topMix);
    // Trim the projected scaffold on the wall side. Its base remains
    // anchored to the surveyed trunk. The same azimuth is used in CityTrees.
    float bin=habitat.x>=254.?7.:mod(habitat.x,8.);
    vec2 shift=vec2(0.);
    float wallSide=0.,prune=.0;
    if(bin<6.5){
      float a=floor(habitat.x*.125)*.3926990817;
      vec2 wall=vec2(cos(a),sin(a));
      float limit=.433+.465*bin+.074*bin*bin;
      float fraction=smoothstep(.0,.97,1.-limit/max(.01,w*.48));
      float dx=dot(right.xz,wall);
      // Perspective view exposes one side of the crown. In plan the
      // facade can run along either projected axis, so compress along
      // the real building normal and keep the opposite extremity.
      float dy=dot(top.xz,wall);
      float reach=length(vec2(.5*w*dx,rY*dy));
      float roof=max(.0,1.-limit/max(.01,reach));
      float clip=roof*.517*(reach+(uv.x-.5)*w*dx+up*dy);
      float growthShift=min(.61+.037*w,w*.21)*fraction*smoothstep(-lower,-.2*lower,up+.21*lower);
      wallSide=mix(abs(dx),roof,topMix);
      prune=roof*topMix;
      w*=1.-(1.-topMix)*fraction*(.38*dx*dx+.08);
      shift=-wall*mix(growthShift,clip,topMix);
      lean*=1.-.73*fraction;
    }
    // Independent shear on opposite sides breaks out of the atlas outline.
    y+=growth*(u-.5)*.25*(t-.5);
    // Match the yaw of the near geometry. Blend adjacent projections
    // about halfway between them, keeping the silhouette continuous
    // through an orbit. A nadir view uses only the plan texture.
    float bearing=(atan(azimuth.y,azimuth.x)-.143-.29*type)*1.273239545;
    float slot=floor(bearing);
    vec2 first=projection(slot,type,uv.x);
    vec2 next=projection(slot+1.,type,uv.x);
    tex=vec2(first.x,clamp(y,.012,.994)*.5);
    // Groves and pruned street trees retain their own clearances.
    float bend=habitat.x<254.&&bin>6.5?crownDrop(root.xz,variation,h):0.;
    // A dense stand seen across the lake has overlapping layers. Keep
    // the survey height, root and plan projection. A narrower profile
    // and a slight change of lean expose the sheltered trees behind it.
    float skirt=habitat.x<254.&&bin>6.5?smoothstep(172.,256.,d)*(1.-topMix)*smoothstep(.22,.97,growth):0.;
    float gapLight=clamp(.5+.77*variation.y-.34*variation.x,.0,1.);
    float standWave=sin(.055*root.x+.019*root.z)+.53*cos(.106*root.z-.088*root.x);
    w*=1.+skirt*(.057*standWave-.113+.12*variation.x);
    lean+=(.062*standWave+.101*variation.y)*skirt;
    float skew=(.127*variation.x+.118*variation.y+.021*standWave)*skirt;
    tex.y+=skew*(uv.x-.5)*smoothstep(.33,.86,uv.y);
    sideMix=vec4(next,smoothstep(.112,.888,fract(bearing)),(1.-topMix)*bend);
    crownUV=vec2(2.*uv.x-1.,up/max(.01,rY));
    vec2 radial=mat2(azimuth.x,azimuth.y,-azimuth.y,azimuth.x)*crownUV;
    planUV=vec3(.5+.463*radial,mod(shape,8.));
    orientation=vec3(azimuth,first.y);
    // Width may recede into the haze but the base stays on the ground.
    vec3 pos=c+right*((uv.x-.5)*w*coverage+lean*(up+lower))+top*up+vec3(shift.x,0.,shift.y);
    // A broad wind front bends the same crown in both representations.
    // At distance the projected movement would be smaller than a pixel.
    if(d<370.){
      float gust=forestGust(root.xz,treeClock);
      float drift=clamp(forestWind,0.,2.35)*(.0126*gust+.0026)*w*(1.-smoothstep(187.,370.,d));
      pos.xz+=vec2(.914,.406)*mix(uv.y,.58,topMix)*drift;
    }
    vec2 crossSun=vec2(.905,.425);
    float sideLight=dot((pos-c).xz,crossSun)/max(1.,w*.66);
    vec2 occ=floor(habitat.yz*.125)/31.;
    float occlusion=0.;
    if(forestDepth>1.){
      // Project a point inside each quadrant of the upper canopy. The
      // screen-facing silhouette remains animated. Sample above our own
      // leaf shadow plane so only taller neighbours suppress the sun.
      vec3 samplePoint=c+vec3(0.,.171*h,0.)+(pos-c)*vec3(.52,.147,.52);
      occlusion=crownShadow(samplePoint);
    }
    screenLight=vec4(skirt,mix(occ.x,occ.y,clamp(.5+sideLight,.0,1.)),floor(.25*habitat.w)/63.,occlusion);
    xyzDepth=vec3(mix(rX,.401*h,topMix)*coverage,mix(.0,.8,abs(wallSide)),1.-smoothstep(211.,492.,d));
    vec3 tone=vec3(.148,.196,.052);
    if(family<.5)tone=vec3(.165,.229,.056);
    if(family>1.5)tone=vec3(.151,.201,.051);
    if(family>2.5)tone=vec3(.145,.19,.05);
    if(family>3.5)tone=vec3(.147,.048,.039);
    if(family>4.5)tone=vec3(.214,.189,.059);
    if(family>5.5)tone=vec3(.204,.259,.048);
    vec3 flush=vec3(1.)+variation.x*vec3(.427,.124,-.295);
    tint=tone*(form.w/183.)*flush;
    float warm=sin(dot(root.xz,vec2(.038,.014)))+.64*cos(dot(root.xz,vec2(.019,-.093)));
    float bloom=.43*sin(root.x*.064+root.z*.053+variation.x)+.57*sin(root.z*.051+.086*root.x);
    // Stand-scale mixtures keep adjacent crowns related at street and
    // plan level without tinting the entire view with a single pigment.
    float gap=sin(.023*root.x-.101*root.z+.73*warm);
    float clump=.49*warm+.54*bloom+.32*gap;
    vec3 groveTint=vec3(.112,.171,.047)+warm*vec3(.027,.014,-.009)+bloom*vec3(.033,.012,-.016);
    float wooded=smoothstep(.04,.82,growth);
    tint=mix(tint,groveTint*flush*(form.w/183.),wooded*.538);
    vec3 pigment=mix(vec3(.827,.952,1.196),vec3(1.14,1.072,.867),smoothstep(-1.2,1.21,clump));
    tint*=mix(vec3(1.),pigment,wooded);
    float rim=smoothstep(.47,1.,growth)*smoothstep(-.44,1.24,clump);
    // The crown inherits its neighbours' colours, but adjacent trees
    // can flush at different times. Anchor this in the planted root so
    // a turn or an atlas change never makes an individual tree flicker.
    float flushAge=variation.y*(.776+.224*clump);
    vec3 leafAge=vec3(.87+.295*rim+.108*gap)+vec3(.36,.172,-.199)*flushAge;
    tint*=mix(vec3(1.),leafAge,wooded*blendIn);
    vec3 understory=mix(vec3(.847,.829,.873),vec3(1.289,.998,.619),gapLight);
    float pocket=clamp(.561+.199*clump+.294*variation.x-.286*variation.y+.122*standWave,.216,1.08);
    tint*=mix(vec3(1.),understory*(.154+.916*pocket),skirt);
    // A distant bank reads mostly as shaded sides with smaller catches
    // of light above the ferry slips. Retain open gaps between the piers.
    tint*=mix(vec3(1.),vec3(.72,.66,.81),shore*smoothstep(325.,845.,d));
    // Both layers contribute some coverage during the overlap. Keep a
    // slight self-shadow there and align the reflected green at altitude.
    tint*=mix(vec3(1.),vec3(.917,.951,.976),topMix);
    // Preserve the local sky tint of neighbouring branches. Some
    // large woodlands have light foliage sheltered below other crowns.
    tint*=mix(1.,type<.5?.923:1.047,xyzDepth.z*(1.-.541*wooded));
    // The local sky fill is shared by the real leaves and the projected
    // canopy. Hold back bright summer greens as the last live tips fade.
    float gain=1.+.213*(1.-smoothstep(.091,.149,tint.g))-.338*smoothstep(.187,.258,tint.g);
    tint*=mix(vec3(1.),gain*vec3(1.073,.995,.914),xyzDepth.z*wooded);
    // Economy mode has narrower live crowns and a harder alpha test.
    // Restore the filtered light lost at the edges of the coarser leaves.
    ${k.eco?'tint*=1.+.123*xyzDepth.z;':''}
    tint*=(1.-.267*blendIn*(1.-blendIn))*(1.-.183*prune);
    if(evergreen)tint*=vec3(.627,.749,.944);
    tint*=forestLeafTone(root.xz);
    light=vec4(dot(right,sunDir),dot(top,sunDir),dot(-forward,sunDir),fade);
    vec4 mvPosition=modelViewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
   }
  `,
  fragmentShader:`
   #include <common>
   #include <fog_pars_fragment>
   #include <logdepthbuf_pars_fragment>
   uniform sampler2D profiles;
   uniform float harbor;
   uniform float treeAutumn,treeSpring;
   uniform vec4 treeWeather;
   uniform vec3 treeDirect,treeSky;
   flat varying vec3 leafDate;
   ${season?.pigment||'vec3 forestColour(vec3 c,float a,float b,float d,float e){return c;} vec3 forestSpring(vec3 c,float a,float b,float d,float e,vec4 f){return c;}'}
   varying vec2 tex;
   varying vec3 tint;
   varying vec4 light;
   varying vec2 crownUV;
   varying vec3 planUV;
   varying float topMix,grove,blendIn;
   varying vec3 xyzDepth,orientation;
   varying vec4 screenLight;
   varying vec4 sideMix;
   // Preserve the silhouette while the live buds fade. Once an entire
   // spray falls below a pixel favour the smoother distant mip chain.
   float profileBias(){return mix(-.339,-.713,xyzDepth.z);}
   vec4 sideView(float u,float flip){
     float y=tex.y;
     // Match the load on the lower scaffold. Preserve the root and
     // measured leading shoot, blend back into the axial plan view.
     y+=sideMix.w*.041*smoothstep(.011,.097,y)*(1.-smoothstep(.19,.442,y));
     // Let the shoulders dip beneath the upright leading shoots.
     float shoulder=crownUV.x*crownUV.x*smoothstep(.03,.91,crownUV.y);
     y+=screenLight.x*shoulder*.198;
     vec4 f=texture2D(profiles,vec2(u,min(.495,y)),profileBias());
     if(flip>.5&&f.g>.071*f.a)f.g=1.08*f.a-f.g;
     return f;
   }
   vec4 turnThrough(vec4 a,vec4 b,float blend){
     // Atlas RGB is premultiplied. Give a narrow twig crossing the
     // silhouette a little more weight than fully covered leaves.
     float edge=blend*(1.-blend)*abs(a.a-b.a);
     return mix(a,b,blend)*(1.+.232*edge);
   }
   void main(){
    #include <logdepthbuf_fragment>
    // New lobes emerge behind bright branch tips. Keep the reveal
    // anchored to the leaf atlas so a stationary tree never screen-doors.
    // Blend a projected bough normal with the crown-scale gradient. Upper
    // lobes catch sky light, with occlusion falling toward the branch forks.
    vec2 plan=vec2((planUV.z+.125+.75*clamp(planUV.x,.005,.995))*.125,.5+.5*clamp(planUV.y,.005,.995));
    vec4 f;
    if(topMix>.999)f=texture2D(profiles,plan,profileBias());
    else{
      if(sideMix.z>.999)f=sideView(sideMix.x,sideMix.y);
      else{
        f=sideView(tex.x,orientation.z);
        if(sideMix.z>.001)f=turnThrough(f,sideView(sideMix.x,sideMix.y),sideMix.z);
      }
      if(topMix>.001)f=turnThrough(f,texture2D(profiles,plan,profileBias()),topMix);
    }
    float low=.932-.481*light.w;
    // Preserve projected area at distance. Conifer and broadleaf crowns
    // have connected middles even where the profile mips thin away.
    float open=1.-topMix;
    // A filtered bole can be narrower than a pixel from the ferry.
    // Keep its actual central samples instead of losing the whole
    // scaffold to the leaf cutoff. Nothing is added outside the atlas.
    if(harbor>0.&&crownUV.y<-.39){
      float bole=1.-smoothstep(.036,.164,abs(crownUV.x));
      low-=harbor*light.w*open*(.057+.262*bole)*smoothstep(.39,1.14,-crownUV.y);
    }
    // At a distance narrow branches can filter to less than half a
    // pixel. Keep their centreline visible under the densest foliage.
    float timber=1.-smoothstep(.019,.086,f.g);
    low-=open*timber*light.w*xyzDepth.z*(.171+.057*grove);
    // A narrow coverage band in the same MSAA target as the live
    // sprays avoids hard edge flicker from camera turns and mip changes.
    // Preserve a gap above zero even where two trunk adjustments meet.
    // Keep thin shoots through the transition. Side views lose more
    // fine coverage during mip filtering than the overhead atlas does.
    float cutoff=max(.144,low-(mix(.192,.068,open)*grove+(.025+.074*open)*xyzDepth.z)*light.w);
    float coverage=1.;
    ${k.eco?'if(f.a<cutoff)discard;':`
    coverage=.419+.581*smoothstep(-.094,.158,f.a-cutoff);
    if(f.a<cutoff-.067)discard;
    `}
    f.rgb/=max(f.a,.148);
    if(blendIn<.94){
      float leafDelay=min(.942,.049+.486*dot(crownUV,crownUV)+.394*(1.-f.r)+.293*(1.-f.a));
      // Reveal the low trunk before the near material fades. It lies
      // below the radial support of the crown and must stay connected.
      if(f.g<.071)leafDelay=.37+.086*abs(crownUV.y);
      ${k.eco?'if(leafDelay>blendIn*1.08)discard;':`
      float arrive=blendIn*1.08-leafDelay;
      if(arrive<-.073)discard;
      coverage*=smoothstep(-.114,.108,arrive);
      `}
    }
    // Rotate the plan normal back into camera space before lighting it.
    // Using the unrotated atlas makes highlights pivot with camera yaw.
    vec2 lobe=(f.gb-vec2(.54,.51))*2.26;
    mat2 inversePlan=mat2(orientation.x,-orientation.y,orientation.y,orientation.x);
    lobe=mix(lobe,inversePlan*lobe,topMix);
    float radial=max(0.,1.-dot(crownUV,crownUV));
    float crown=sqrt(radial);
    float branch=clamp(.33+f.r*.88-.22*dot(lobe,lobe),.05,1.14);
    float thickness=branch*crown*(1.-.57*xyzDepth.y);
    // Let overlapping branch lobes occupy different depths. In the
    // lighting pass this also gives the screen-space normals real relief.
    #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
      if(vIsPerspective>.5&&f.g>=.071){
        float advance=xyzDepth.x*thickness*mix(.54,.81,grove);
        gl_FragDepthEXT=log2(max(1.,vFragDepth-advance))*logDepthBufFC*.5;
      }
    #endif
    vec2 slope=crownUV*mix(.631,.48,grove)+lobe*.62;
    vec3 N=normalize(vec3(slope,sqrt(max(.12,1.-dot(slope,slope)))));
    float openSky=1.-.966*screenLight.w;
    float sun=max(0.,dot(N,light.xyz))*openSky;
    float block=mix(screenLight.y,screenLight.z,smoothstep(.28,.94,branch*crown));
    float scatter=1.-smoothstep(.02,.42,light.z);
    float fleck=max(0.,dot(N,normalize(light.xyz+vec3(.00001,.0,1.))));
    float gloss=fleck*fleck;gloss*=gloss;gloss*=gloss;gloss*=gloss;
    float access=1.-block*.85;
    float diffuse=.282+1.19*sun*access;
    float b=f.r*diffuse*(.708+.68*f.r);
    b*=.724+.39*branch+.114*crown;
    b*=mix(1.,.86+.157*crownUV.y,grove);
    // Skylight still reaches the oblique upper branches when the sun is
    // behind the stand. Darker low forks retain the skyline's full depth.
    float side=grove*(1.-topMix);
    float upper=smoothstep(-.658,.923,crownUV.y);
    // The same atlas relief that defines the depth of each spray also
    // decides which tips catch sunlight. The shaded forks stay cool.
    float dapple=smoothstep(.292,.873,.57*branch+.579*sun*access-.211*block);
    b*=1.+side*(.265*upper+.19*branch+.458*dapple-.474);
    vec3 pigment=tint;
    if(max(treeAutumn,treeSpring)>.001&&leafDate.x>.5){
      float tip=.361*(upper-.5)+.417*(f.r-.473)+.17*(sun-.47);
      pigment=forestColour(tint,leafDate.x,treeAutumn,leafDate.y,tip);
      if(treeSpring>.001)
        pigment=mix(pigment,forestSpring(tint,leafDate.x,leafDate.z,leafDate.y,tip,vec4(-1.)),treeSpring);
    }
    pigment*=1.-.109*treeWeather.x;
    vec3 ambient=pigment*mix(vec3(.07,.084,.093),vec3(.096,.134,.171),side)*
      (.39+.75*f.r)*mix(1.,.653+.977*upper,side);
    vec3 illumination=mix(treeSky,treeDirect,1.-.282/diffuse);
    vec3 rgb=ambient*treeSky+pigment*b*mix(vec3(.855,.921,.916),vec3(1.14,1.046,.83),sun*access)*illumination;
    rgb+=pigment*vec3(.292,.204,.067)*branch*scatter*access*treeDirect*openSky;
    rgb+=vec3(.016,.021,.013)*side*upper*(.169+.831*dapple)*illumination;
    rgb+=vec3(.045,.047,.021)*gloss*f.r*access*treeDirect*openSky;
    rgb+=treeDirect*(.094*treeWeather.x*gloss*gloss*f.r*access*openSky);
    rgb+=vec3(.003,.005,.003)*treeSky;
    // Local sky and ground bounce keep the underside readable when the
    // branch-level material is replaced. Fold toward atmospheric light
    // in the next blocks, preserving the distant skyline.
    // Distant wooded slopes still receive sky fill at altitude. Blend
    // this independently of the profile's change from side to plan.
    float flight=smoothstep(73.,287.,cameraPosition.y);
    float nearField=mix(xyzDepth.z,1.,flight*grove*.37);
    vec3 bounce=vec3(.186,.239,.198)+vec3(.176,.197,.057)*scatter+vec3(.124,.143,.091)*topMix;
    bounce+=grove*(vec3(.041,.066,.091)+vec3(.079,.088,.049)*scatter);
    rgb+=nearField*pigment*bounce*(.237+.57*branch+.41*upper)*(.546+.454*access)*treeSky;
    // The occluded flanks of a distant tree receive less sky than its
    // leader. Preserve leaf glints at the upper edge of each opening.
    float valley=clamp(.171+.331*upper+.302*sun+.321*(branch-.384)-.421*block,.249,1.16);
    vec3 leafColour=vec3(.944,.895,.826)+sun*upper*vec3(.128,.07,-.078);
    rgb*=mix(vec3(1.),leafColour*valley,screenLight.x*(1.-.367*flight));
    // A low sun reaches fewer tips through a full, folded spray than
    // through the atlas. Match the front-lit and backlit transfer while
    // retaining the long-range colour of the grove.
    float lowSun=smoothstep(.079,.46,treeDirect.r-treeDirect.b);
    rgb*=1.-xyzDepth.z*lowSun*(.196-.154*scatter+.079*topMix);
    if(f.g<.071)rgb=vec3(.099,.083,.064)*f.r*treeSky*(1.-.189*treeWeather.x);
    gl_FragColor=vec4(rgb,coverage);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }
  `})
 // Use the existing sun's infrequently refreshed depth target. A single
 // horizontal cutout per root makes paths and pavement receive broken leaf
 // shade even when only the flight layer is loaded. Never stack a second
 // crown shadow on the fully modelled daytime tree.
 const shadeMaterial=new T.ShaderMaterial({
   name:'Canopy · projected leaf shadow',side:T.DoubleSide,
   uniforms:{profiles:{value:map},loaded:{value:cells}},
   vertexShader:`
     ${window.CityCrownLayout?.spread||'float parkTreeWidth(vec2 p,float f,float h){return 1.;}'}
     attribute vec3 root;
     attribute vec4 form,habitat;
     uniform sampler2D loaded;
     varying vec2 plan;
     void main(){
       vec2 tile=(floor(root.xz/160.)+vec2(32.5,124.5))/vec2(64.,160.);
       if(habitat.x<254.&&texture2D(loaded,tile).r>.9){
         gl_Position=vec4(0.,0.,2.,1.);return;
       }
       float growth=floor(form.z/64.)/3.;
       vec2 variation=fract(root.xz*vec2(.217,.352)+root.zx*.147)-.5;
       float kind=mod(floor(form.z*.125),8.);
       float type=kind>5.5?2.:kind>3.5?1.:kind;
       float shape=type*2.+mod(form.z,2.);
       if(growth>.5&&abs(variation.y)>.333)shape=type*2.+mod(floor(form.z*.5),2.);
       shape+=8.*step(0.,variation.x);
       float yaw=(mod(form.z,8.)*4.+mod(habitat.w,4.)+.5)*.19634954;
       vec2 d=vec2(cos(yaw),sin(yaw));
       float width=form.x*.125*(.98+.126*growth);
       if(habitat.x==231.||habitat.x==239.)width*=habitat.x==231.?.94:.841;
       if(habitat.x==7.&&(kind<3.5||kind==6.))width*=parkTreeWidth(root.xz,type,form.y*.125);
       vec2 q=mat2(d.x,-d.y,d.y,d.x)*((uv-.5)*width);
       float bin=habitat.x>=254.?7.:mod(habitat.x,8.);
       if(bin<6.5){
         float a=floor(habitat.x*.125)*.3926990817;
         vec2 wall=vec2(cos(a),sin(a));
         float edge=.433+.465*bin+.074*bin*bin;
         q-=wall*max(0.,dot(q,wall)-edge);
       }
       vec3 p=root+vec3(q.x,form.y*.125*.69,q.y);
       plan=vec2((mod(shape,8.)+.153+.694*uv.x)*.125,.75+.2315*(1.-2.*uv.y));
       gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     }
   `,
   fragmentShader:`
     #include <packing>
     uniform sampler2D profiles;
     varying vec2 plan;
     void main(){
       if(texture2D(profiles,plan).a<.405)discard;
       gl_FragColor=packDepthToRGBA(RZ_F(gl_FragCoord.z));
     }
   `
 })
 m.shadowSide=T.DoubleSide
 // Project a local upper envelope along the afternoon sun. It is only
 // scratch memory, reused by all sections. The shader gets three bytes of
 // light exposure (crown left/right and apex), no shadow texture or pass.
 const side=208,step=6,immediate=new Uint8Array(side*side)
 let spare
 function* exposure(s,p,f,h,n){
   // An authored grove can arrive while a section is part-way through
   // casting. Give each unfinished section its own 43 KB until complete.
   // The next section can reuse that memory on completion.
   const sliced=streamed&&!s.grove
   const shadow=sliced?(spare||new Uint8Array(side*side)):immediate
   if(sliced)spare=null
   shadow.fill(0)
   const X=s.x-144,Z=s.z-144
   const key=(x,z,y)=>Math.floor((z-.712*y-Z)/step)*side+Math.floor((x+.335*y-X)/step)
   function cast(x,z,w,y){
     const q=key(x,z,y-.22*w)
     const top=Math.round(y*2)
     if(top>shadow[q])shadow[q]=top
     if(w<5.6)return
     const edge=top-Math.max(2,Math.round(5-w*.13))
     if(w>14.8){
       for(let c=q-side;c<=q+side;c+=side){
         if(shadow[c-1]<edge)shadow[c-1]=edge
         if(shadow[c]<edge)shadow[c]=edge
         if(shadow[c+1]<edge)shadow[c+1]=edge
       }
     }else{
       if(shadow[q-1]<edge)shadow[q-1]=edge
       if(shadow[q+1]<edge)shadow[q+1]=edge
       if(shadow[q-side]<edge)shadow[q-side]=edge
       if(shadow[q+side]<edge)shadow[q+side]=edge
     }
   }
   function rises(start,end){
     for(let i=start,j=start*3;i<end;i++,j+=3)cast(p[j],p[j+2],f[i*4]/8,p[j+1]+f[i*4+1]/8)
   }
   const stride=sliced?640:n+1
   for(let first=0;first<n;first+=stride){
     rises(first,Math.min(n,first+stride))
     if(sliced&&n>stride)yield
   }
   let border=0
   // Borrow a thin strip at neighbouring section edges. An overhanging tree
   // on the other side of the 960 m boundary should still darken a sapling.
   if(!s.grove)for(let x=s.x-160;x<=s.x+span;x+=160)for(let z=s.z-160;z<=s.z+span;z+=160){
     if(x>s.x-1&&x<s.x+span&&z>s.z-1&&z<s.z+span)continue
     const row=byTile.get(x*2048+z)
     if(!row)continue
     for(let i=0,a=row.at;i<row.n;i++,a+=8){
       const u=x+(table.getUint16(a,true)&16383)*.01,v=z+(table.getUint16(a+2,true)&16383)*.01
       if(u<s.x-37||u>s.x+span+37||v<s.z-37||v>s.z+span+37)continue
       const t=growth(u,v,a),w=bytes[a+4]/12,r=w+Math.min(w*1.89,10.05*reach(u,v,t,a))
       cast(u,v,r,(rootY(k,u,v)||0)+bytes[a+5]/16+11.4*t)
     }
     if(sliced&&(border+=row.n)>=364){border=0;yield}
   }
   function shades(start,end){
    for(let i=start,j=start*3;i<end;i++,j+=3){
     const a=i*4,w=f[a]*.125,H=f[a+1]*.125,top=p[j+1]+H,x=p[j],z=p[j+2]
     const r=w*.31
     // Across-light axis is almost east in this coordinate frame.
     const l=shadow[key(x-r,z-r*.47,top-H*.23)]*.5
     const u=shadow[key(x+r,z+r*.47,top-H*.23)]*.5
     const v=shadow[key(x,z,top)]*.5
       // Five bits per side for neighbouring occlusion. Both seasons
       // travel with the tree through the handoff at no extra stride.
       h[a+1]=8*Math.round(31*saturate((l-top-.31)*.15))+(h[a+1]&7)
       h[a+2]=8*Math.round(31*saturate((u-top-.31)*.15))+(h[a+2]&7)
     const exposure=Math.round(63*saturate((v-top-.62)*.128))
     h[a+3]=4*exposure+(h[a+3]&3)
    }
   }
   for(let first=0;first<n;first+=stride){
     shades(first,Math.min(n,first+stride))
     if(first+stride<n)yield
   }
   if(sliced)spare=shadow
 }
 function* assemble(s){
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  g.setIndex([0,1,2,0,2,3])
  const positions=new Float32Array(3*s.n),form=new Uint8Array(4*s.n),habitat=new Uint8Array(4*s.n)
  let i=0
  function append(X,Z,y,w,h,t,spread,shadeCode,light,wall,palette){
    positions[i*3]=X;positions[i*3+1]=y;positions[i*3+2]=Z
    form[i*4]=Math.min(255,Math.round(8*(w+Math.min(w*1.89,10.05*spread))))
    form[i*4+1]=Math.min(255,Math.round(8*(h+11.4*t)))
    // The fourth sample rotates CityTrees instances. Keep that yaw
    // in existing bytes rather than adding a per-instance attribute.
    let seed=Math.imul(Math.round(X*23),941131)^Math.imul(Math.round(Z*23),319201)
    for(let a=0;a<4;a++)seed=Math.imul(seed,1664525)+1013904223
    const angle=seed>>>27
    // The evergreen register uses only untrimmed park stems. Wall
    // bearings occupy 0–127 and private groves reserve 254–255. Keep the
    // low three bits open in the two new codes for both shadow paths.
    const conifer=Z>=-7320&&Z<=-5435&&window.CityCrownLayout?.pine?.(X,Z)
    // Trees next to a facade still need the wall code for clipping. They
    // keep their evergreen pigment even with a constrained profile.
    const pine=(wall&7)===7&&conifer
    const profile=(pine?pine*8:shadeCode&56)|(angle>>2)
    const leaves=conifer?0:palette??season?.family(shadeCode>>3)??3
    habitat[i*4+1]=(leaves&3)|((leaves>>1)&4)
    habitat[i*4+2]=((leaves>>2)&1)|((leaves>>3)&6)
    habitat[i*4+3]=angle&3
    habitat[i*4]=pine?223+8*pine:wall
    form[i*4+2]=profile+Math.min(3,Math.round(t*3.62))*64
    // Light falls away on suppressed crowns and across shared hollows.
    const shade=Math.min(1,stand(X,Z)*1.3)
    form[i*4+3]=Math.min(244,light*(1+shade*(-.36+.31*t+.106*Math.sin(.091*X+.068*Z))))
    i++
  }
  let checkpoint=streamed?128:Infinity
  for(const {x,z,n,at} of s.rows){
   const hidden=masks.forTile(x,z)
   const moves=x===-160&&z===-480?window.SohoStreet?.westBroadwayTrees:window.CityCurbside?.treeMoves?.(x,z)
   for(let j=0,a=at;j<n;j++,a+=8){
    let X=x+(table.getUint16(a,true)&16383)*.01,Z=z+(table.getUint16(a+2,true)&16383)*.01
    if(moves)for(const p of moves)if(Math.abs(X-p[0])<.005&&Math.abs(Z-p[1])<.005){X=p[2];Z=p[3];break}
    if(hidden&&hidden(X,Z))continue
    const t=growth(X,Z,a)
    append(X,Z,rootY(k,X,Z)||0,bytes[a+4]/12,bytes[a+5]/16,t,reach(X,Z,t,a),
       bytes[a+6],bytes[a+7],pruned?constraint(a,X,Z):7,foliage?foliage[a>>>3]:null)
    // A single dense block can contain hundreds of measured trees.
    // All arrays stay private until both the roots and shade are complete.
    if(i===checkpoint){checkpoint+=128;yield}
   }
  }
  if(s.play)for(const row of s.play){
   if(row.invalid)continue
   const hidden=masks.forTile(row.x,row.z)
   for(const [x,z,,species,,p] of row.rows){
     if(hidden&&hidden(x,z))continue
     const colors=season?season.planted(species)|(season.bloom?.(species)<<3):null
     append(x,z,(rootY(k,x,z)||0)+.012,p.width,p.height,p.growth,p.reach,p.tint,p.light,7,colors)
   }
  }
  if(s.grove)for(const [X,Y,Z,h,w,yaw,tone,calendar] of s.grove){
    const a=i*4,b=i*3
    positions[b]=X;positions[b+1]=Y;positions[b+2]=Z
    const bearing=Math.floor(yaw*(16/Math.PI))&31
    form[a]=Math.min(255,Math.round(w*8));form[a+1]=Math.min(255,Math.round(h*8))
    // Alternate low, spreading and upright branching profiles across
    // neighbouring rows while keeping their true azimuth and summit.
    const family=(((Math.floor(X*17)^Math.floor(Z*11))&3)===0?0:3)
    form[a+2]=192+8*family+(bearing>>2)
    form[a+3]=Math.max(92,Math.min(229,Math.round(tone*183)))
    // Urban elm rows use honey gold. The broader plane corridors show
    // more bronze, matching their street level planting.
    const leaves=calendar??(s.name==='The Mall'?3:4)
    habitat[a]=s.bank?254:255;habitat[a+1]=(leaves&3)|((leaves>>1)&4)
    habitat[a+2]=((leaves>>2)&1)|((leaves>>3)&6);habitat[a+3]=bearing&3
    // Low cherry rows around the Reservoir are mostly lit through higher
    // trees. Encode that shelter in the existing per-side occlusion bits.
    // The low bits keep their blossom calendar and survey bearing.
    if(s.bank){
      const low=Math.max(0,Math.min(1,(12.78-h)*.212))
      const shelter=.149+.525*low,side=.064*Math.sin(.183*X-.328*Z)
      habitat[a+1]|=Math.round((shelter+side)*31)<<3
      habitat[a+2]|=Math.round((shelter-side)*31)<<3
      habitat[a+3]|=Math.round(shelter*.517*63)<<2
    }
    i++
  }
  yield* exposure(s,positions,form,habitat,i)
  g.setAttribute('habitat',new T.InstancedBufferAttribute(habitat,4))
  g.setAttribute('root',new T.InstancedBufferAttribute(positions,3))
  g.setAttribute('form',new T.InstancedBufferAttribute(form,4))
  g.instanceCount=i
  g.boundingSphere=new T.Sphere(new T.Vector3(s.x+span*.5,60,s.z+span*.5),span*.708+25)
  const mesh=new T.Mesh(g,m)
  mesh.name='Canopy '+s.x+' / '+s.z
  mesh.matrixAutoUpdate=false;mesh.renderOrder=368;mesh.customDepthMaterial=shadeMaterial
  if(s.grove){
    const box=new T.Box3().setFromBufferAttribute(g.attributes.root)
    box.expandByScalar(21)
    box.max.y+=13
    g.boundingSphere=box.getBoundingSphere(new T.Sphere())
    mesh.name=s.name+' · elevated crowns'
    mesh.castShadow=s.shadow
    s.target.add(mesh)
    return mesh
  }
  s.mesh=mesh;s.height=k.height;group.add(mesh)
 }
 // Same material, atlas, exposure convention and yaw encoding as the
 // citywide pass. The caller owns the mesh through the district group.
 // Each row holds world x,y,z, canopy height and diameter, yaw, tint and
 // optionally the six-bit seasonal code used in the street instance.
 function airGrove(rows,{name='Park',target=k.parent,shadow=false,bank=false}={}){
   if(!rows.length)return
   let x=Infinity,z=Infinity
   for(const row of rows){
     x=Math.min(x,row[0]);z=Math.min(z,row[2])
   }
   // Authored stands contain no survey cells and complete synchronously.
   return assemble({x,z,target,name,shadow,bank,n:rows.length,rows:[],grove:rows}).next().value
 }
 airGrove.mix=handoff+elevated
 function stamp(){
  const live=k.world?.live
  if(!live)return
  active.fill(0)
  for(const c of live.values()){
   if(c.dead||c.lod!==0||c.detail?.userData?.crownOnly||c.group?.visible===false||c.detail?.visible===false||!c.used?.has('t'))continue
   const i=c.x/160+32,j=c.z/160+124
   if(i>=0&&j>=0&&i<64&&j<160)active[i+64*j]=k.eco?180:255
  }
  for(let i=0;i<active.length;i++)if(prev[i]!==active[i]){
   prev.set(active);cells.needsUpdate=true;break
  }
 }
 const waiting=[]
 // Start with the true arrival point rather than the camera's placeholder
 // at the origin. During a long trip prepare the next ring behind the fog.
 // The shader keeps its exact fade distance. Work nearest to farthest.
 function advance(budget){
  if(disposed||!group.visible)return
  stamp()
   if(k.sun?.target)sunDirection.subVectors(k.sun.position,k.sun.target.position).normalize()
   const light=k.daylight?.uniforms
   if(light?.nySkyLight){
     const c=light.nySkyLight.value
     sky.set(c.r??c.x,c.g??c.y,c.b??c.z)
   }
   if(k.sun?.color){
     const c=k.sun.color,power=light?.nyDirect?.value??Math.min(1.17,k.sun.intensity/4.78)
     direct.set(c.r,c.g*1.179,c.b*1.485).multiplyScalar(power)
   }
   const shadow=k.sun?.shadow
   forestShadow.value=shadow?.map?.texture||null
   forestDepth.value=forestShadow.value&&k.sun.castShadow&&k.flying&&direct.x>.014?
     shadow.camera.far-shadow.camera.near:0
  const {x,y,z}=k.eye||k.camera.position
  // Keep the ordinary street footprint. Blend in from the ferry channel
  // and Liberty Island without paying for another atlas or a second pass.
  harbor.value=saturate((z-2660)/616)*saturate((1940-x)/920)*saturate((x+4140)/815)
  waiting.length=0
  const radius=k.flying?Math.max(250,Math.min(865,150+y*3.1)):202
  for(const s of sections.values()){
   const dx=Math.max(s.x-x,x-s.x-span,0),dz=Math.max(s.z-z,z-s.z-span,0)
   const d=dx*dx+dz*dz+Math.max(y-110,0)**2
   const limit=harbor.value&&s.z>=960&&s.z<2880&&s.x>=-960&&s.x<960?
      2450*(1+.93*harbor.value):2450
   s.draw=d<limit*limit
   if(!s.draw&&(!streamed||d>=(limit+82)**2)){
     if(s.mesh)s.mesh.visible=false
     continue
   }
   if(s.height!==k.height){
     if(s.mesh){s.mesh.geometry.dispose();s.mesh.removeFromParent();s.mesh=null}
     s.work=null;s.height=k.height
   }
   s.cast=!!k.sun&&dx*dx+dz*dz<radius*radius&&(!!k.eco||!!k.flying&&y>54)
   if(!s.mesh){s.dist=d;waiting.push(s);continue}
   s.mesh.visible=s.draw;s.mesh.castShadow=s.cast
  }
  if(!waiting.length)return false
  waiting.sort((a,b)=>a.dist-b.dist)
  const until=performance.now()+budget
  for(const s of waiting){
    const work=s.work??=assemble(s)
    while(!work.next().done)if(performance.now()>=until)return true
    s.work=null
    s.mesh.visible=s.draw;s.mesh.castShadow=s.cast
    if(performance.now()>=until)return true
  }
  return false
 }
 function update(){
   advance(streamed?1.34:Infinity)
 }
 async function prime(){
   // Loading and shader warmup can proceed between these short slices.
   // A jump or height change redirects the next slice automatically.
   while(advance(2.7))await pause()
   if(recipes.length)await Promise.all(recipes)
 }
 function dispose(){
  if(disposed)return
  disposed=true
  spare=null
  waiting.length=0
  group.removeFromParent()
  for(const s of sections.values())s.mesh?.geometry.dispose()
  sections.clear();group.clear();map.dispose();cells.dispose();m.dispose();shadeMaterial.dispose()
 }
 scene.add(group)
 // Direct calls inspect a complete snapshot even in an active browser.
 if(!streamed)update()
 return {update,prime,prepareAtlas,dispose,wall,handoff,airGrove,range,colorRange,growth,reach,peckSlip,stand,density,playTrees,playStems,pigment,calendar,get visible(){return group.visible},set visible(v){group.visible=!!v}}
}
