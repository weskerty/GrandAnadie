// Borough ground. Geometry uses world x,z metres as UVs. See research/paving-shader.md.
;(()=>{
 // The two dividers of the Queens–Midtown approach are below Second
 // Avenue. Planimetrics carry them across both street and pavements.
 // Trim only their above-grade projection under the dual-span bridge.
 const tunnelDeck=new WeakMap()
 function trimDivider(c,[type,p,I,S],planes){
   const P=p.slice(),idx=[],sides=[]
   for(const distance of planes){
     const signed=i=>distance(c.x+p[2*i]*.01,c.z+p[2*i+1]*.01)
     function split(a,b,u,v){
       const t=u/(u-v)
       return P.push(p[2*a]+t*(p[2*b]-p[2*a]),p[2*a+1]+t*(p[2*b+1]-p[2*a+1]))/2-1
     }
     for(let j=0;j<I.length;j+=3){
       let a=I[j+2],u=signed(a)
       const kept=[],wall=[]
       for(let k=j;k<j+3;k++){
         const b=I[k],v=signed(b)
         if(u*v<0){const i=split(a,b,u,v);kept.push(i);wall.push(i)}
         if(v>=0)kept.push(b)
         u=v;a=b
       }
       for(let i=2;i<kept.length;i++)idx.push(kept[0],kept[i-1],kept[i])
       if(wall.length===2)sides.push(...wall)
     }
     for(let i=0;i<S.length;i+=2){
       const a=S[i],b=S[i+1],u=signed(a),v=signed(b)
       if(u>=0&&v>=0)sides.push(a,b)
       else if(u*v<0){
         const k=split(a,b,u,v)
         if(u>=0)sides.push(a,k);else sides.push(k,b)
       }
     }
   }
   return [type,P,idx,sides]
 }
 function trimDeck(c,...planes){
   const g=c.data?.g
   if(!g)return
   let out=tunnelDeck.get(g)
   if(!out){
     out=g.map(s=>s[0]===11?trimDivider(c,s,planes):s)
     tunnelDeck.set(g,out);tunnelDeck.set(out,out)
   }
   if(out!==g){c.data={...c.data,g:out};c.groundAt=null}
 }
 function secondAvenue(c){
   if(c.z!==-3520||c.x!==320&&c.x!==480)return
   if(!c.data?.g)return
   const west=c.x===320,X=west?460.067:490.123,slope=west?.0663:.06875
   trimDeck(c,(x,z)=>{
     if(z< -3457||z> -3438)return 1
     return (west?-1:1)*(x-X-(z+3450)*slope)
   })
 }
 // The expressway divider near W 178th lies below the avenue decks.
 // Keep it on both sides, exposing the original roadway and pavements
 // across each span. Offsets are measured to either edge of that deck
 // from the two CSCL vertices which bracket the buried median.
 const spans=[
   [-3040,-14720,-2993.6,-14698.5,-2992.3,-14712.5,-15.1,15.45], // Broadway
   [-3200,-14720,-3130.8,-14647.3,-3134.9,-14661.3,-9.35,11.15], // Fort Washington
   [-2560,-14880,-2486.7,-14734.3,-2486.9,-14744.1,-14.5,13.8] // Amsterdam
 ]
 function overpasses(c){
   if(c.z!==-14720&&c.z!==-14880)return
   for(const [cx,cz,x,z,X,Z,l,r] of spans){
     if(c.x!==cx||c.z!==cz)continue
     const d=Math.hypot(X-x,Z-z),dx=(X-x)/d,dz=(Z-z)/d
     const v=(a,b)=>(b-z)*dx-(a-x)*dz
     trimDeck(c,(a,b)=>l-v(a,b),(a,b)=>v(a,b)-r)
   }
 }
 window.CityOverpasses={surface:overpasses}
 window.CityQMT={surface:secondAvenue}
 // Begin the optional survey request before the first ground batch.
 // Keep only byte offsets for distant tiles. No request in offline tools.
 let inlets
 if(typeof document!=='undefined'&&typeof fetch==='function'){
   fetch('data/inlets.bin').then(r=>r.ok?r.arrayBuffer():null).then(buffer=>{
     if(buffer)inlets=basins(buffer)
   }).catch(()=>{})
 }
 function basins(buffer){
   const b=new DataView(buffer),starts=new Map()
   if(b.byteLength<4||b.getUint32(0)!==0x43423031)throw Error('Invalid CB01')
   let j=4
   while(j<b.byteLength){
     starts.set(b.getUint16(j,true),j+2)
     j+=4+6*b.getUint16(j+2,true)
   }
   if(j!==b.byteLength)throw Error('Truncated CB01')
   return function add(c,drains,ramps){
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return
     const count=b.getUint16(pos,true)
     pos+=2
     for(let i=0;i<count;i++,pos+=6){
       const x=c.x+b.getUint16(pos,true)*.01,z=c.z+b.getUint16(pos+2,true)*.01
       const angle=b.getUint16(pos+4,true)*Math.PI/32768,a=Math.cos(angle),t=Math.sin(angle)
       if(ramps.some(r=>Math.abs(x-r.x)<2.05&&Math.abs(z-r.z)<2.05&&
           Math.abs((x-r.x)*r.a+(z-r.z)*r.b)<1.63&&Math.abs((x-r.x)*r.i+(z-r.z)*r.j)<1.18))continue
       drains.push({x,z,a,b:t,i:-t,j:a})
     }
   }
 }
 // OTI surveyed street gratings. SG01 duplicates a frame in each
 // touched cell so it can be cut before neighbouring terrain arrives.
 let sidewalkGrates
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/sidewalk-grates.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{if(buf)sidewalkGrates=decodeGrates(buf)}).catch(()=>{})
 }
 function decodeGrates(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x53473031)throw Error('Invalid SG01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+10*data.getUint16(j+2,true)
   }
   if(j!==data.byteLength)throw Error('Truncated SG01')
   return c=>{
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return []
     const n=data.getUint16(pos,true),out=[]
     pos+=2
     for(let i=0;i<n;i++,pos+=10){
       const x=c.x+data.getInt16(pos,true)*.01,z=c.z+data.getInt16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/65536
       const a=Math.cos(angle),b=Math.sin(angle)
       const u=data.getUint16(pos+6,true)*.01,v=data.getUint16(pos+8,true)*.01
       if(u<=0||v<=0)continue
       const rx=Math.abs(a)*u+Math.abs(b)*v,rz=Math.abs(b)*u+Math.abs(a)*v
       out.push({x,z,a,b,i:-b,j:a,u,v,x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz})
     }
     return out
   }
 }
 // OTI mid-block curb cuts. Keep active ramps on the terrain batch
 // and retain only offsets into the centimetre survey for unloaded cells.
 let driveways
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/driveways.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{if(buf)driveways=decodeDriveways(buf)}).catch(()=>{})
 }
 function decodeDriveways(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x44523031)throw Error('Invalid DR01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+8*data.getUint16(j+2,true)
   }
   if(j!==data.byteLength)throw Error('Truncated DR01')
   return (c,ramps)=>{
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return
     const n=data.getUint16(pos,true)
     pos+=2
     for(let i=0;i<n;i++,pos+=8){
       const x=c.x+data.getUint16(pos,true)*.01,z=c.z+data.getUint16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/32768
       const a=Math.cos(angle),b=Math.sin(angle),width=data.getUint16(pos+6,true)*.01
       if(width<1.95||width>6.)continue
       // Three former shoulder cuts on the park drives are now the
       // accessible landings of the repainted crosswalks.
       if(ramps.some(r=>r.park&&Math.hypot(r.x-x,r.z-z)<width+r.width-.25))continue
       // Plain suppresses pedestrian warning studs. Only DR01 openings
       // get the scored driveway finish, independent of the broad cycle
       // returns and tactile landings that also carry a fitted width.
       ramps.push({x,z,a,b,i:-b,j:a,width,plain:true,apron:true,reach:Math.hypot(width,1.83)+.05})
     }
   }
 }
 // RP01 includes the same frame on both sides of a streaming seam.
 // Shipped as a small independent table so a tile need not wait for all
 // eight neighbours before baking its sidewalk. Keep the older fitter
 // for offline projects and incomplete loads.
 let returns
 if(typeof document!=='undefined'&&typeof fetch==='function'){
   fetch('data/returns.bin').then(r=>r.ok?r.arrayBuffer():null).then(b=>{
     if(b)returns=decodeReturns(b)
   }).catch(()=>{})
 }
 function decodeReturns(buffer){
   const data=new DataView(buffer),starts=new Map()
   if(data.byteLength<4||data.getUint32(0)!==0x52503031)throw Error('Invalid RP01')
   let j=4
   while(j<data.byteLength){
     starts.set(data.getUint16(j,true),j+2)
     j+=4+data.getUint16(j+2,true)*7
   }
   if(j!==data.byteLength)throw Error('Truncated RP01')
   const scale=[.855,1.033,1.239]
   return (c,paint)=>{
     const out=[]
     let pos=starts.get((c.z/160+128)*64+c.x/160+32)
     if(!pos)return out
     const n=data.getUint16(pos,true)
     pos+=2
     for(let i=0;i<n;i++,pos+=7){
       const x=c.x+data.getInt16(pos,true)*.01,z=c.z+data.getInt16(pos+2,true)*.01
       const angle=data.getUint16(pos+4,true)*Math.PI/32768
       const flags=data.getUint8(pos+6),style=flags&3
       const a=Math.cos(angle),b=Math.sin(angle),s=scale[style]
       // Match the two specified contrast combinations. Determine a
       // consistent finish for each pour at the street rather than
       // evaluating the tint independently on each truncated dome.
       const palette=paint(x-b*.86,z+a*.86)
       out.push({x,z,a:a/s,b:b/s,i:-b,j:a,square:s*s,shared:!!(flags&4),style,palette})
     }
     return out
   }
 }
 // Block-scale asphalt condition and recency of completed resurfacing.
 // One byte plus a commercial bit per 10 m node. Adjacent tiles share endpoint values.
 // No dependency on a network request to an external service at runtime.
 let wearing
 if(typeof document!=='undefined'&&typeof fetch==='function'&&typeof DecompressionStream==='function'){
   fetch('data/wearing.bin').then(r=>r.ok&&r.body?
     new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer():null
   ).then(buf=>{
     if(!buf)return
     const b=new DataView(buf)
     if(b.byteLength<4||b.getUint32(0)!==0x57523032||(b.byteLength-4)%328)return
     const layers=new Map()
     for(let i=4;i<b.byteLength;i+=328)layers.set(b.getUint16(i,true),new Uint8Array(buf,i+2,326))
     wearing=layers
   }).catch(()=>{})
 }
 function wearCell(i,j){return wearing?.get((j+128)*64+i+32)}
 function zoned(cell,n){return (cell[289+(n>>3)]>>(n&7))&1}
 function commercialAt(x,z){
   const i=Math.floor(x/160),j=Math.floor(z/160),cell=wearCell(i,j)
   if(!cell)return 0
   const u=(x-i*160)*.1,v=(z-j*160)*.1,a=Math.floor(u),b=Math.floor(v)
   const n=a+17*b,r=u-a,t=v-b
   return (1-t)*((1-r)*zoned(cell,n)+r*zoned(cell,n+1))+t*((1-r)*zoned(cell,n+17)+r*zoned(cell,n+18))
 }
 // One consistent wear age per marking so all strips in a crossing match.
 function stripeAge(x,z){
   const i=Math.floor(x/160),j=Math.floor(z/160),cell=wearCell(i,j)
   if(!cell)return .5
   const p=cell[Math.round((x-i*160)*.1)+17*Math.round((z-j*160)*.1)]
   return (.71*(p>>4)+.29*(p&15))/15
 }
 // One RGBA texel holds all four corners of the bilinear footprint.
 // Two rows each for the street condition and sidewalk finish.
 function addWearing(c,field){
   const v=wearCell(c.x/160,c.z/160)
   let dst=128*168*4
   if(!v){field.fill(0x88,dst,dst+1024);return}
   for(let j=0;j<16;j++)for(let i=0;i<16;i++){
     const n=j*17+i
     field[dst+1024]=255*zoned(v,n);field[dst+1025]=255*zoned(v,n+1)
     field[dst+1026]=255*zoned(v,n+17);field[dst+1027]=255*zoned(v,n+18)
     field[dst++]=v[n];field[dst++]=v[n+1]
     field[dst++]=v[n+17];field[dst++]=v[n+18]
   }
 }
 // Selected Belgian-block corridors. Source lines are in CityGeo metres,
 // shortened to the crossing returns. The survey supplies the final edge.
 // Each row is start, end, half-width limit, wear, style (0 old, 1 plaza, 2 reset).
 // Sources, exclusions and verification in research/pavementWear.md.
 const courseLimit=12,emptyCourses=new Float32Array(courseLimit*8)
 const coursesByTile=new Map()
 for(const [x,z,X,Z,r,wear,plaza] of [
    // Wooster, Greene and Mercer outside the hand-modelled core
    [-76.51,272.7,-75.55,142.4,5.8,0.72,0],
    [-74.25,-450.5,-73.82,-321.9,5.8,0.48,0],
    [-0.31,286.9,-0.4,142.6,6,0.73,0],
    [1.97,-449.9,0.96,-321.3,6,0.48,0],
    [75.14,303.2,75.75,259,5.8,0.57,0],
    [75.77,251,74.95,141.5,5.8,0.64,0],
    [77.57,-449.5,76.56,-320.8,5.8,0.38,0],
    // Crosby from Howard to Houston, and Bond across NoHo
    [236.85,250.9,237.83,146.2,5.4,0.56,0],
    [238.28,15.7,237.92,132.2,5.4,0.61,0],
    [238.32,1.7,238.78,-149.4,5.4,0.51,0],
    [238.82,-161.4,239.28,-311.1,5.7,0.46,0],
    [238.57,-474.7,239.28,-321.1,6.4,0.44,0],
    [168.7,-704.18,263.1,-702.96,7.6,0.39,0],
    [287.1,-702.86,469.9,-703.84,8.7,0.46,0],
    // Gansevoort, Little West 12th, West 13th and West 14th
    [-1372.34,-1331.63,-1472.92,-1263.95,7.5,0.48,0],
    [-1585.76,-1192.16,-1482.97,-1257.39,7,0.6,0],
    [-1378.98,-1362.14,-1519.21,-1352.22,7,0.26,2],
    [-1611.04,-1344.26,-1531.18,-1351.28,7,0.39,0],
    [-1383.28,-1442.49,-1525.21,-1433.38,7,0.23,2],
    [-1529.81,-1520.78,-1389.68,-1529.63,10.6,0.28,2],
    [-1644.72,-1513.62,-1541.79,-1520.03,11.1,0.44,0],
    // Jane Street from Hudson Street to West Street
    [-1286.44,-1220.03,-1234.8,-1253.03,5.8,0.69,0],
    [-1296.56,-1213.58,-1406.44,-1143.62,5.8,0.64,0],
    [-1416.57,-1137.19,-1510.79,-1077.61,5.8,0.67,0],
    // Front, Water and Beekman, plus the split roads along Peck Slip
    [871.3,1398.04,823.7,1506.8,5.8,0.28,2],
    [914.74,1302.15,871.1,1398.5,5.5,0.42,0],
    [821.01,1368.49,770.5,1480.8,5.8,0.37,2],
    [820.19,1370.31,861.55,1278.16,5.3,0.49,0],
    [823.43,1506.67,878.01,1532.73,5.9,0.32,2],
    [770.5,1480.8,824.01,1506.95,5.9,0.26,2],
    [730.15,1458.5,770.5,1480.8,5.8,0.32,2],
    [749.08,1345.22,821.55,1369.72,7.2,0.29,2],
    [819.73,1368.9,872.83,1399.5,17.7,0.32,2],
    [870.18,1398.1,921,1420.3,20.5,0.29,2],
    // Fulton and Front pedestrian sections, isolated from the roadway
    [742.8,1665.1,771.92,1575.05,9,0.3,1],
    [786.78,1590.36,823.7,1506.8,9,0.25,1],
    [717,1545.9,840.83,1611.27,19,0.19,1],
    // West 12th between Hudson and West, Perry and Clarkson on the waterfront
    [-1206.48,-1193.71,-1252.36,-1164.15,6.3,0.55,0],
    [-1262.47,-1157.69,-1374.93,-1086.31,6.5,0.56,0],
    [-1385.09,-1079.92,-1486.82,-1016.3,6.6,0.41,0],
    [-1236.99,-812.21,-1326.19,-728.92,6.6,0.59,0],
    [-1074.73,-257.71,-987.39,-300.56,6.9,0.74,0],
    [-925.22,-330.13,-976.58,-305.77,6.8,0.72,0],
    // Vestry, Laight and Collister, clear of West Street
    [-736.38,428.82,-665.54,396.19,6.3,0.39,0],
    [-604.21,366.86,-656.49,391.94,6.3,0.38,0],
    [-485.34,311.61,-593.35,361.75,6.3,0.31,2],
    [-567.39,431.68,-456.75,379.99,6.9,0.32,2],
    [-568.3,432.1,-624.06,458.07,7.1,0.36,2],
    [-451.19,541.67,-481.51,476.43,4.5,0.72,0],
    [-484.86,469.16,-512.04,409.34,4.5,0.71,0],
    // Hubert, Beach, North Moore, Franklin and Leonard
    [-534.1,497.88,-425.3,445.06,6.1,0.46,0],
    [-502.6,570.99,-391.7,517.44,6.2,0.39,0],
    [-360.45,584.05,-472.26,636.07,7.3,0.48,0],
    [-224.44,520.01,-347.77,578.12,7.3,0.57,0],
    [-329.43,650.69,-440.48,703.23,7.3,0.55,0],
    // Franklin from the Hudson crossing to the stop line at Varick.
    [-311.225,642.1164,-201.7242,590.1852,6.46,0.52,0],
    [-303.5,674.64,-152.29,669.09,7.4,0.62,0],
    // Franklin Place. The surveyed private lane narrows to 4.4 m.
    [93.201,516.92,93.716,577.68,2.461,0.59,0],
    // Duane Street remains asphalt. The Belgian blocks belong at the garden gates.
 ]){
    const length=Math.hypot(X-x,Z-z),a=(X-x)/length,b=(Z-z)/length
    const x0=Math.floor((Math.min(x,X)-r)/160),x1=Math.floor((Math.max(x,X)+r)/160)
    const z0=Math.floor((Math.min(z,Z)-r)/160),z1=Math.floor((Math.max(z,Z)+r)/160)
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
       const id=i*1024+j
       let page=coursesByTile.get(id)
       if(!page)coursesByTile.set(id,page={lines:new Float32Array(courseLimit*8),count:0})
       page.lines.set([x,z,a,b,length,r,wear,plaza],8*page.count++)
    }
 }
 // The low-frequency radiance field captures diffuse light from stone and
 // brick. A mirror return is directional. Keep the actual plate glass in
 // a short-range table and intersect each receiving point with its pane.
 function shopLight(k){
   if(!k.sun?.shadow?.matrix||!k.daylight?.sunDir||!k.animate||!k.shared||
      !k.renderer?.capabilities?.isWebGL2||k.renderer.capabilities.maxTextures<16)return
   const {T}=k,{floor,min,max,abs}=Math
   const step=.6875,side=64,cells=side*side,limit=256
   const data=new Float32Array((cells+limit*2)*4)
   const map=new T.DataTexture(data,side,side+limit*2/side,T.RGBAFormat,T.FloatType)
   map.name='Plate glass · street returns'
   map.needsUpdate=true
   const field=new T.Vector4(),mask=new T.Vector4(),sun=new T.Vector3()
   const u={pgBoxes:{value:map},pgRegion:{value:field},pgActive:{value:mask},
            pgSun:{value:k.daylight.sunDir},pgCast:{value:k.sun.shadow.matrix}}
   const sample=new Uint32Array(4),stored=new WeakMap(),walls=[],seen=new Set()
   const stats={active:0,rebuilds:0,cast:0,buried:0,overflow:0,last:0}
   let gridX=Infinity,gridZ=Infinity,last=-Infinity,rows=0,loaded=0,district=false
   // Etched entry plates, gates and apartment blinds share a material
   // with the shopfronts. Use its encoded room category.
   function panes(o){
     const geom=o.geometry
     let out=stored.get(geom)
     if(out)return out
     out=[]
     const a=geom.attributes,p=a.position?.array,n=a.normal?.array,c=a.color?.array
     const shop=o.material===k.shared.shopDepth
     if(!p||!n||shop&&!c)return out
     // The kit preserves four consecutive vertices per plane after it
     // applies each local storefront transform. Boxes use six such faces.
     for(let i=0;i+11<p.length;i+=12){
       if(abs(n[i+1])>.015)continue
       if(shop){
         const id=floor((c[i+2]+.5)/1024)
         if(id>=12&&id<19)continue
       }
       let y0=p[i+1],y1=y0,x=0,z=0,w0=Infinity,w1=-Infinity
       const nx=n[i],nz=n[i+2]
       let flat=true
       for(let j=i;j<i+12;j+=3){
         const X=p[j],Z=p[j+2],s=X*nz-Z*nx
         if(abs((X-p[i])*nx+(Z-p[i+2])*nz)>.014)flat=false
         x+=X;z+=Z;w0=min(w0,s);w1=max(w1,s)
         y0=min(y0,p[j+1]);y1=max(y1,p[j+1])
       }
       const w=w1-w0,h=y1-y0
       if(!flat||w<.378||w>10||h<.295||h>7||w*h<.42)continue
       // A curved fanlight can be triangulated into the same batch.
       // Require four distinct corners of a real rectangular opening.
       let corners=0
       for(let j=i;j<i+12;j+=3){
         const u=p[j]*nz-p[j+2]*nx,v=p[j+1]
         if(min(abs(w0-u),abs(w1-u))>.016||min(abs(v-y0),abs(v-y1))>.016)break
         corners|=1<<((u>w0+w*.5?2:0)+(v>y0+h*.5?1:0))
       }
       if(corners!==15)continue
       out.push({x:x*.25,z:z*.25,y:(y0+y1)*.5,nx,nz,w:w*.5,h:h*.5})
     }
     stored.set(geom,out)
     return out
   }
   // In the plane spanned by the reflected ray and the glass width,
   // solid lot edges become ordinary line segments. Clip their X span
   // to the shop opening and stop at the first opaque wall beyond it.
   function clearance(x,z,nx,nz,w,skew,reach){
     const tx=nz*skew+nx,tz=nz-nx*skew
     for(const lot of walls){
       if(max(x,x+reach*tx)+w<lot.x0||min(x,x+reach*tx)-w>lot.x1||
          max(z,z+reach*tz)+w<lot.z0||min(z,z+reach*tz)-w>lot.z1)continue
       const shape=lot.shape
       let lastS,lastT
       for(let j=0;j<=shape.length;j++){
         const v=shape[j===shape.length?0:j],X=v[0]-x,Z=v[1]-z
         const t=X*nx+Z*nz,s=X*nz-Z*nx-t*skew
         if(j&&max(t,lastT)>.069&&min(t,lastT)<reach&&min(s,lastS)<w&&max(s,lastS)>-w){
            const denom=s-lastS
            const l=abs(denom)<.00001?0:max(0,min((-w-lastS)/denom,(w-lastS)/denom))
            const r=abs(denom)<.00001?1:min(1,max((-w-lastS)/denom,(w-lastS)/denom))
            const a=lastT+(t-lastT)*l,b=lastT+(t-lastT)*r
            // A cadastral face can be the line of a door threshold.
            // Do not treat a parallel reveal around this very window
            // as a wall in front of the finished glass.
            if(max(a,b)>.069&&!(lot.facade&&max(a,b)<.62&&abs(t-lastT)<.061*abs(s-lastS)&&CityGeo.contains(shape,x,z)))
              reach=min(reach,max(.069,min(a,b)))
         }
         lastS=s;lastT=t
       }
     }
     return reach
   }
   function record(x,y,z,nx,nz,w,h){
     if(abs(x-gridX)>33||abs(z-gridZ)>33)return
     const mu=nx*sun.x+nz*sun.z
     if(mu<.115)return
     const base=k.height?.(x,z)||0,lo=y-base-h,hi=y-base+h
     if(hi<.38||lo>7.5||lo< -1.1)return
     stats.cast++
     const tx=(2*mu*nx-sun.x)/sun.y,tz=(2*mu*nz-sun.z)/sun.y
     const dur=mu/sun.y
     const height=min(hi+.65,11*sun.y)
     const skew=(tx*nz-tz*nx)/dur
     const reach=clearance(x,z,nx,nz,w*.965,skew,height*dur)
     if(reach<max(.103,(lo-.3)*dur)){stats.buried++;return}
     const far=reach/dur,near=max(0,lo-.56)
     const cx=(x-field.x)/step,cz=(z-field.y)/step
     const wx=(w*abs(nz)+.19)/step,wz=(w*abs(nx)+.19)/step
     const xa=max(0,floor(cx+min(near*tx,far*tx)/step-wx)),xb=min(63,floor(cx+max(near*tx,far*tx)/step+wx))
     const za=max(0,floor(cz+min(near*tz,far*tz)/step-wz)),zb=min(63,floor(cz+max(near*tz,far*tz)/step+wz))
     if(xa>xb||za>zb)return
     if(stats.active>=limit){stats.overflow++;return}
     const id=stats.active++,b=(cells+2*id)*4
     data[b]=x;data[b+1]=y;data[b+2]=z;data[b+3]=w
     data[b+4]=nx;data[b+5]=nz;data[b+6]=h;data[b+7]=reach
     // Rasterize only a conservative footprint. Each covered texel
     // points back to the true plane, never to quantized light values.
     const pad=.5*step*(abs(nx)+abs(nz))+.105
     const sidePad=.5*step*(abs(nz-skew*nx)+abs(nx+skew*nz))+.11
     for(let j=za;j<=zb;j++)for(let i=xa;i<=xb;i++){
       const X=(i+.5-cx)*step,Z=(j+.5-cz)*step,t=X*nx+Z*nz
       if(t<near*dur-pad||t>reach+pad||abs(X*nz-Z*nx-skew*t)>w+sidePad)continue
       const cell=(i+64*j)*4
       // Two 9-bit plane indices fit exactly in each Float32 channel.
       let q=cell
       while(q<cell+4&&data[q]>=512)q++
       if(q===cell+4){stats.overflow++;continue}
       if(data[q]>0)data[q]+=(id+1)*512
       else data[q]=id+1
       const bit=(i>>3)+(j>>3)*8
       sample[bit>>4]|=1<<(bit&15)
     }
   }
   function glass(o){
     const m=o.material
     if(!o.isMesh||o.isInstancedMesh||!m?.visible||seen.has(o))return
     if(m!==k.shared.shopDepth&&m.name!=='SoHo | shopglass'&&!m.userData.shopGlass)return
     seen.add(o)
     o.updateWorldMatrix(true,false)
     const e=o.matrixWorld.elements,s=o.geometry.boundingSphere
     if(s){
       const {x,z}=s.center
       if(abs(x*e[0]+z*e[8]+e[12]-gridX)>33+s.radius||abs(x*e[2]+z*e[10]+e[14]-gridZ)>33+s.radius)return
     }
     for(const q of panes(o)){
       const x=q.x*e[0]+q.z*e[8]+e[12],z=q.x*e[2]+q.z*e[10]+e[14]
       const nx=q.nx*e[0]+q.nz*e[8],nz=q.nx*e[2]+q.nz*e[10]
       record(x,q.y+e[13],z,nx,nz,q.w,q.h)
     }
   }
   function rebuild(x,z){
     const then=performance.now(),world=k.world
     gridX=Math.round(x/4)*4;gridZ=Math.round(z/4)*4
     field.set(gridX-22,gridZ-22,0,0)
     sun.copy(k.daylight.sunDir)
     loaded=world.stats?.loads;rows=world.stats?.near;district=k.district?.visible
     stats.active=stats.buried=stats.cast=stats.overflow=0
     data.fill(0,0,cells*4);sample.fill(0)
     if(world.marks?.places)for(const site of world.marks.places){
       if(site.dist>=66||!site.collision)continue
       for(const {box,a} of site.collision){
         if(box[0]>gridX+36||box[1]>gridZ+36||box[2]<gridX-36||box[3]<gridZ-36)continue
         walls.push({shape:a,facade:true,x0:box[0],z0:box[1],x1:box[2],z1:box[3]})
       }
     }
     for(const tile of world.live.values()){
       if(tile.dist>115||!tile.lots||tile.dead)continue
       for(const lot of tile.lots){
         if(lot.x0>gridX+36||lot.z0>gridZ+36||lot.x1<gridX-36||lot.z1<gridZ-36||
            lot.clearance>4||!lot.shape?.length)continue
         walls.push(lot)
       }
     }
     for(const tile of world.live.values())if(!(tile.dist>115)&&tile.near&&!tile.dead){
       for(const row of tile.near.values()){
         if(!row.group?.visible||abs(row.x-gridX)>68||abs(row.z-gridZ)>68)continue
         row.group.traverseVisible(glass)
       }
     }
     if(district)k.district.traverseVisible(glass)
     if(world.marks?.places)for(const site of world.marks.places){
       if(site.dist<66&&site.group?.visible)site.group.traverseVisible(glass)
     }
     walls.length=0;seen.clear()
     mask.fromArray(sample)
     if(stats.active)map.needsUpdate=true
     stats.rebuilds++
     stats.last=performance.now()-then
   }
   function update(time){
     field.z=0
     if(!k.world?.live||!k.sun.castShadow||k.daylight.direct<.096||k.daylight.sunDir.y<.155)return
     const {x,z,y}=k.eye,elevation=y-(k.height?.(x,z)||0)
     if(elevation>27||elevation< -1)return
     if(abs(x-gridX)>2.72||abs(z-gridZ)>2.72||sun.distanceToSquared(k.daylight.sunDir)>.000014||
        district!==k.district?.visible||time<last||time-last>2.48||
        time-last>.216&&(loaded!==k.world.stats?.loads||rows!==k.world.stats?.near)){
       last=time;rebuild(x,z)
     }
     if(!stats.active)return
     field.z=T.MathUtils.smoothstep(k.daylight.direct,.096,.46)*
             T.MathUtils.smoothstep(k.daylight.sunDir.y,.155,.315)*
             (1-T.MathUtils.smoothstep(elevation,14,27))
   }
   function bind(s){
     if(s.defines?.CP_FAMILY===3||s.uniforms.pgRegion===u.pgRegion)return
     Object.assign(s.uniforms,u)
     s.fragmentShader=s.fragmentShader.replace('#include <shadowmap_pars_fragment>',`
        #include <shadowmap_pars_fragment>
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        uniform vec4 pgRegion,pgActive;
        uniform vec3 pgSun;
        uniform mat4 pgCast;
        uniform sampler2D pgBoxes;
        float pgLight(vec3 point,vec3 n){
          vec2 grid=(point.xz-pgRegion.xy)*(1./.6875);
          if(min(grid.x,grid.y)<.0||max(grid.x,grid.y)>=64.)return .0;
          ivec2 cell=ivec2(grid);
          int bit=(cell.x>>3)+(cell.y>>3)*8;
          if((int(pgActive[bit>>4])&(1<<(bit&15)))==0)return .0;
          vec4 ids=texelFetch(pgBoxes,cell,0);
          float gathered=.0;
          for(int j=0;j<8;j++){
            int code=int(ids[j>>1]);
            int slot=((code>>((j&1)*9))&511)-1;
            if(slot<0)break;
            ivec2 ix=ivec2((slot&31)*2,64+(slot>>5));
            vec4 a=texelFetch(pgBoxes,ix,0),b=texelFetch(pgBoxes,ix+ivec2(1,0),0);
            vec2 face=b.xy;
            float mu=dot(pgSun.xz,face);
            float offset=dot(point.xz-a.xz,face);
            if(offset<=.02||offset>b.w||mu<.1)continue;
            // A vertical mirror changes azimuth only. Intersecting back
            // from the actual receiver also handles road grade and steps.
            vec3 ray=pgSun-2.*mu*vec3(face.x,.0,face.y);
            float travel=offset/mu;
            vec3 hit=point+travel*ray;
            vec2 aperture=vec2(dot(hit.xz-a.xz,vec2(face.y,-face.x)),hit.y-a.y);
            vec2 size=vec2(a.w,b.z);
            // Weak plate bow, with the sheet held flat in the frame.
            // Back-project the small angular change in both directions.
            // The normal remains that of the measured shop wall.
            vec2 sunUV=vec2(dot(pgSun.xz,vec2(face.y,-face.x)),pgSun.y);
            vec2 at=clamp(aperture/size,-1.,1.);
            float bend=.0056*(fract(abs(dot(a.xz,vec2(.371,.427))))-.632);
            vec2 slope=at*(1.-at.yx*at.yx)*bend;
            aperture-=2.*travel*(mu*slope+sunUV*(dot(sunUV,slope)/mu));
            vec2 gap=size-abs(aperture);
            float penumbra=.016+.0091*travel;
            // A grazing ray sees the solar disc stretched across glass.
            vec2 blur=penumbra*vec2(min(3.,.921/mu),1.11);
            vec2 rim=smoothstep(-blur,blur,gap-.022);
            float beam=rim.x*rim.y;
            if(beam<.004)continue;
            // Sample light *at* this pane. Parapets, awnings, trees and
            // opposing buildings are present in the existing sun atlas.
            vec4 uv=pgCast*vec4(hit+vec3(face.x,.0,face.y)*.049,1.);
            if(max(abs(uv.x-.5),abs(uv.y-.5))>.496||uv.z<.0||uv.z>1.)continue;
            float sky=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,-.000028,1.,uv);
            float frost=1.-mu;
            // The two coated faces make distinct, nearly coincident
            // paths. The inside return crosses the outer face twice.
            float coat=.122+.59*frost*frost*frost;
            float reflection=coat*(1.+.693*(1.-coat)*(1.-coat));
            beam*=smoothstep(.0,.107,b.w-offset)*smoothstep(.019,.126,offset);
            beam*=smoothstep(.115,.214,mu)*(1.-smoothstep(7.,10.6,travel));
            gathered=max(gathered,beam*sky*reflection*max(.0,dot(n,ray)));
          }
          return gathered;
        }
        #endif
     `).replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
        if(pgRegion.z>.0&&dot(vViewPosition,vViewPosition)<361.){
          vec3 pgN=normal*mat3(viewMatrix);
          if(pgN.y>.74){
            vec3 pgAt=cameraPosition-vViewPosition*mat3(viewMatrix);
            float pgFall=1.-smoothstep(13.7,19.,length(vViewPosition));
            float pg=pgRegion.z*pgLight(pgAt,pgN)*pgFall;
            reflectedLight.indirectDiffuse+=pg*RECIPROCAL_PI*material.diffuseColor*directionalLights[0].color*vec3(.924,.984,.995);
          }
        }
        #endif
     `)
   }
   function dispose(){
     const i=k.animations.indexOf(update)
     if(i!==-1)k.animations.splice(i,1)
     map.dispose()
     if(k.shared.shopLight===self)delete k.shared.shopLight
   }
   const self={bind,update,dispose,stats,uniforms:u}
   k.animate(update)
   return k.shared.shopLight=self
 }
 window.CityPavement=function CityPavement(k){
 // Keep both direct-render tiers on one material for the entire survey.
 // Balanced adds detail at the existing sampling sites, with no new samplers.
 const balanced=k.quality==='balanced',compact=balanced||k.quality==='low'
 const shopReturn=compact?null:shopLight(k)
 if(k.shared)k.shared.stripeAge=stripeAge
 const T=k.T||window.THREE,loader=new T.TextureLoader(),owned=[]
 const keys=['asphalt','flags','land','park','trail','stone','water','playing','turf','sand','rail','curb']
 function load(name,srgb=true,ready){
   const tex=loader.load('./data/'+name,ready)
   if(srgb)tex.colorSpace=T.SRGBColorSpace
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=k.eco?2:name.includes('asphalt')||name.startsWith('greene-')?8:4
   owned.push(tex)
   return tex
 }
 // Share the district aggregate and sett maps when available. No mutation.
 const slab=k.roadAssets?.asphalt?.map||load('greene-street-slab.jpg')
 const sett=k.roadAssets?.street?.map||load('greene-street-pave.jpg')
 const asphalt=load('city-pave-asphalt-diff.webp')
 const asphaltN=load('city-pave-asphalt-nor_gl.webp',false)
 const grass=load('city-pave-grass-diff.webp')
 const grassN=load('city-pave-grass-nor_gl.webp',false)
 let state=8613
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++){
    state=(Math.imul(1664525,state)+1013904223)>>>0
    data[i]=state>>>24
 }
 // Evaluate the same broad concrete-pigmentation field as the
 // sidewalk shader. One colour per panel, shared across tile edges.
 function panelColour(x,z){
   const a=.998027*x-.062791*z,b=.062791*x+.998027*z
   function noise(u,v){
     const i=Math.floor(u-.5),j=Math.floor(v-.5),x=u-.5-i,z=v-.5-j
     const tap=(i,j,n)=>data[(((j&255)*256+(i&255))*4)+n]/255
     return n=>(1-z)*(tap(i,j,n)*(1-x)+tap(i+1,j,n)*x)+z*(tap(i,j+1,n)*(1-x)+tap(i+1,j+1,n)*x)
   }
   const local=noise(a*.119,b*.119)
   const pigment=.471*noise(a*.0261+5,b*.0261+5)(0)+.204*local(0)+.325*commercialAt(x,z)
   return pigment>.636?2:local(1)>.584?1:0
 }
 const jitter=new T.DataTexture(data,256,256,T.RGBAFormat)
 jitter.wrapS=jitter.wrapT=T.RepeatWrapping
 jitter.generateMipmaps=jitter.needsUpdate=true
 jitter.magFilter=T.LinearFilter;jitter.minFilter=T.LinearMipmapLinearFilter
 owned.push(jitter)
 if(k.shared)k.shared.grassScan={color:grass,normal:grassN,noise:jitter}
 // Four castings in one linear height atlas, downsampled by the GPU.
 // Black denotes the deepest grooves, white the polished tread and letters.
 // Generated once at load. Geometry-only tools don't need a raster context.
 function foundry(){
   if(typeof document==='undefined')return jitter
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=512
   const g=canvas.getContext('2d',{alpha:false})
   if(!g?.arc)return jitter
   const ink=v=>'rgb('+v+','+v+','+v+')'
   const rect=(x,y,w,h,v)=>{g.fillStyle=ink(v);g.fillRect(x,y,w,h)}
   const circle=(x,y,r,v)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=ink(v);g.fill()}
   const stud=(x,y)=>{circle(x,y,5,229);circle(x,y,4,47);circle(x,y,2,191)}
   const line=(x,y,X,Y,w,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=ink(v);g.lineWidth=w;g.stroke()}
   const stamp=(str,y,size,w)=>{
      g.font='900 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle'
      g.fillStyle=ink(9);g.fillText(str,1,y+2,w)
      g.fillStyle=ink(207);g.fillText(str,0,y,w)
   }
   for(let id=0;id<4;id++){
      g.save();g.translate(128+256*(id%2),128+256*Math.floor(id/2))
      g.beginPath();g.rect(-128,-128,256,256);g.clip()
      rect(-128,-128,256,256,19)
      if(id===2){
         // A two-leaf sidewalk utility hatch with pinned strap hinges.
         for(let [r,v] of [[119,162],[113,31],[111,127],[107,8],[103,82]])rect(-r,-r,r*2,r*2,v)
         for(let y=-95;y<103;y+=9)for(let x=-97;x<103;x+=11){
           const s=((y%2===0)?1:-1)*((x%2===0)?1:-1)
           line(x-2.7,y-2.2*s,x+2.7,y+2.2*s,3,168)
         }
         rect(-2,-106,4,212,5)
         for(let s of [-1,1]){
           for(let t of [-1,1]){
             rect(s*101-12,t*69-8,24,16,53)
             rect(s*101-11,t*69-6,22,12,170)
             rect(s*105-3,t*69-8,6,16,212)
             stud(s*95,t*69);stud(s*114,t*114)
           }
           rect(s*15-8,3,16,38,38);rect(s*15-6,5,12,34,151)
           rect(s*15-4,8,8,28,9);rect(s*15-3,9,6,26,73)
         }
         rect(-72,-67,49,22,63)
         g.save();g.translate(-47,-55);stamp('NYC',0,15,41);g.restore()
      }else{
         if(id===1){
           for(let [r,v] of [[120,49],[118,131],[116,68],[113,12],[110,176],[106,155]])circle(0,0,r,v)
           // Ventilated iron. The slots are grouped in four columns
           // around the small central plug, as on Third Avenue at 51st.
           g.save();g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.clip()
           for(let j=-15;j<=15;j++){
             const y=j*6.49
             for(let i=-2;i<2;i++){
               const x=i*51.4+3.5,d=44
               if(Math.hypot(Math.max(0,Math.abs(x+d/2)-d/2),y)>99)continue
               rect(x-1,y-2.34,d+2,5.02,192)
               rect(x,y-1.92,d,3.58,7)
               rect(x,y-1.98,d,.74,42)
             }
           }
           g.restore()
           for(let l of [-1,1]){
             for(let t of [-1,1]){
               const x=59*t,y=83*l
               rect(x-4,y-5,8,10,64)
               rect(x-2,y-4,4,8,12)
             }
             circle(l*81,0,11,151);circle(l*81,0,7,21)
             circle(l*81,0,5,89);rect(l*81-2,-2,4,4,9)
           }
           circle(0,0,21,162);circle(0,0,18,85)
           circle(0,0,15,117);stamp('NYC',-4,8,22);stamp('ELEC',5,9,22)
         }else if(id===0){
           for(let [r,v] of [[120,43],[118,150],[114,178],[111,26],[109,15],[106,172],[103,103]])circle(0,0,r,v)
           // Paired bars alternate direction each row. A darker collar
           // surrounds the proud cast letters and the worn bar tops.
           g.save();g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.clip()
           for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
             if(!j||j===3&&Math.abs(i)<=4)continue
             if(i*i+j*j>35)continue
             g.save();g.translate(i*17.6,Math.sign(j)*(Math.abs(j)*17.94+2.43))
             if((i+j)&1)g.rotate(Math.PI*.5)
             for(let v of [-6.,1.47]){
               rect(v-1.21,-7.91,6.84,15.82,44)
               rect(v,-6.59,4.46,13.18,181)
               rect(v+.61,-6.58,1.02,12.71,212)
               rect(v+.21,-6.47,4.13,1.06,219)
             }
             g.restore()
           }
           g.restore()
           rect(-102,-11.53,204,23.06,103)
           stamp('N.Y.C.  S E W E R',.48,20.72,172)
           rect(-77,47.8,154,17.49,103)
           stamp('MADE IN INDIA',56.1,14.87,126)
           for(let l of [-1,1]){
             circle(l*107,0,11,24);circle(l*104,0,8.8,17)
             circle(l*105,0,5.3,2)
             for(let j of [-1,1])circle(l*104,8*j,1.99,183)
           }
         }else{
           for(let [r,v] of [[119,97],[116,149],[109,188],[107,31],[105,129],[103,5],[99,170],[94,131],[91,36],[89,73]])circle(0,0,r,v)
           circle(0,0,85,153);circle(0,0,79,93)
           for(let s of [-1,1]){
             rect(-19,s*85-7,38,14,21)
             rect(-15,s*85-4,30,8,3)
             stud(s*82,0)
           }
           stamp('N Y C',-21,33,106);stamp('WATER',19,28,122)
         }
      }
      g.restore()
   }
   // Keep the red height channel. Green holds four branched fracture
   // patterns. Blue stores worn locator chalk, not actual utility positions.
   // Share the existing mip pyramid, including its anisotropic filtering.
   g.save()
   g.globalCompositeOperation='multiply'
   g.fillStyle='#f00';g.fillRect(0,0,512,512)
   g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round'
   let seed=29791
   const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
   function split(x,y,X,Y){
      const a=X-x,b=Y-y
      if(a*a+b*b<7.4){g.lineTo(X,Y);return}
      const v=(rnd()-.5)*.326,u=.382+.238*rnd()
      const q=x+a*u-b*v,r=y+b*u+a*v
      split(x,y,q,r);split(q,r,X,Y)
   }
   function seam(width,...p){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)split(p[i-2],p[i-1],p[i],p[i+1])
      for(const [scale,n] of [[5.63,14],[2.62,46],[1,179]]){
         g.lineWidth=width*scale;g.strokeStyle='rgb(0,'+n+',0)';g.stroke()
      }
   }
   function chalk(width,...p){
      g.beginPath();g.moveTo(p[0],p[1])
      for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
      for(const [scale,n] of [[2.6,17],[1.41,42],[1,177]]){
         g.lineWidth=width*scale;g.strokeStyle='rgb(0,0,'+n+')';g.stroke()
      }
   }
   for(let i=0;i<4;i++){
      g.save();g.translate(256*(i%2),256*Math.floor(i/2))
      g.beginPath();g.rect(4,4,248,248);g.clip()
      if(i===0){
         seam(1.27,13,119,40,119,83,140,117,129,151,150,210,146,244,184)
         seam(.69,56,179,83,140,78,91,91,51)
         seam(.73,117,129,133,95,158,87,206,69)
         seam(.62,181,209,174,183,151,150,188,114)
         chalk(3.9,37,79,36,104,39,138,38,153)
         chalk(4.4,49,146,50,117,47,93)
         chalk(3.7,18,141,39,163,62,144)
         chalk(4.1,30,53,57,53)
         chalk(4.5,201,131,200,182)
      }else if(i===1){
         seam(1.33,15,81,71,118,105,124,137,113,141,82,177,61,225,48)
         seam(1.04,71,118,81,155,111,158,128,186,129,236)
         seam(1.18,111,158,105,124,118,101,141,82)
         seam(.91,128,186,171,162,177,118,137,113,118,101)
         seam(.77,171,162,188,185,223,169)
         seam(.79,81,155,59,174,43,203)
         seam(.68,120,40,141,82,174,88,177,118,235,108)
         chalk(4.4,43,56,59,43,93,37,154,36,212,40)
         chalk(3.4,91,20,88,52)
         chalk(3.5,123,25,122,43)
         chalk(3.6,149,24,150,47)
         chalk(3.4,207,57,203,26)
      }else if(i===2){
         seam(1.76,57,22,66,75,89,127,80,151,85,186,126,216,138,235)
         seam(.92,80,151,123,136,161,153,208,132,239,149)
         seam(.77,123,136,148,88,161,83,194,27)
         seam(.78,85,186,60,197,27,191)
         chalk(4.6,189,68,202,99,202,139,192,172,181,185)
         chalk(4.1,160,192,129,198,96,195,74,187)
         chalk(5.1,122,205,126,241)
         chalk(3.9,139,211,102,234)
      }else{
         seam(1.41,36,128,63,101,89,104,107,136,136,138,156,157,143,200,124,219)
         seam(.86,48,70,63,101,79,139,107,136,119,170,87,170,70,187)
         seam(.78,36,128,50,169,87,170,79,139,36,128)
         seam(1.17,89,104,126,85,144,104,136,138,177,128,199,158,156,157,119,170,143,200)
         seam(.93,99,43,126,85,158,63,194,86,177,128,144,104,194,86)
         seam(.82,143,200,195,184,199,158,230,168)
         seam(.84,194,86,226,79)
         chalk(4.7,31,159,55,138,66,108,58,75,46,56)
         chalk(3.8,38,98,70,93)
         chalk(3.7,52,168,80,147)
         chalk(4.2,157,207,204,204,215,212)
      }
      g.restore()
   }
   g.restore()
   const tex=new T.CanvasTexture(canvas)
   tex.anisotropy=k.eco?1:4
   owned.push(tex)
   return tex
 }
 // Corner returns, in metres. Positive v points away from the road.
 // Work only with reasonably straight edges of the actual sidewalk polygon.
 const seamsByTile=new Map(),rampsByTile=new Map(),lip=.1415,toe=.13,depth=1.83,half=.738,flare=.745,wide=half+flare
 const key=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160)
 // West Street crossings. The 2022 road polygons carry the raised
 // median continuously through several pedestrian routes. Fit short gaps
 // at the 2024 crossing positions before the terrain is triangulated.
 // Along is west to east, across is positive towards the south.
 const west=new Map(),prepared=new WeakMap(),clearHalf=2.214
 function crossing(x,z,X,Z,lo,hi,paint,ramps,replace=false,apron=0){
   const L=Math.hypot(X-x,Z-z),a=(X-x)/L,b=(Z-z)/L
   const point=(u,v)=>[x+a*u-b*v,z+b*u+a*v]
   const local=(u,v)=>[(u-x)*a+(v-z)*b,(v-z)*a-(u-x)*b]
   const q={x,z,a,b,L,lo,hi,point,local,paint,ramps,replace,apron}
   const cells=new Set()
   for(const u of [lo,hi])for(const v of [-clearHalf,clearHalf])cells.add(key(...point(u,v)))
   q.cells=cells
   const add=id=>{
     if(!west.has(id))west.set(id,[])
     if(!west.get(id).includes(q))west.get(id).push(q)
   }
   for(let t=-6;t<L+7;t+=4)for(let v of [-8,0,8])add(key(...point(t,v)))
 }
 // Each paint arm lists first/last stripe centres then an optional
 // stop line [near edge,far edge,crossing offset]. Separate the paths
 // at the Gansevoort refuge so its eastern leg can change direction.
 crossing(-1682.942,-1412.181,-1658.171,-1422.388,9.65,13.34,
   [[.44,9.08,-.01,9.32,-4.60],[13.93,26.09,13.57,26.34,4.60]],
   [[-.18,0,.022,-1,1],[26.79,.12,-.072,1,1]])
 crossing(-1715.6704,-1486.337,-1685.8884,-1498.203,10.12,15.51,
   [[.53,9.52,-.04,9.77,-4.60],[16.14,31.38,15.81,31.71,4.60]],
   [[-.115,.31,.043,-1,0],[32.13,1.27,-.141,1,0]])
 crossing(-1618.577,-1156.293,-1594.212,-1168.22,10.12,13.38,
   [[.81,9.54,.37,9.87,-4.60],[13.96,25.31,13.29,26.11,4.60]],
   [[.122,.51,-.103,-1,0]])
 crossing(-1594.212,-1168.22,-1585.84,-1174.294,-1.04,2.18,
   [[2.71,9.46]],[])
 crossing(-1577.8845,-1083.7011,-1552.0343,-1101.3762,10.57,15.95,
   [[.77,9.96,.19,10.23,-4.60],[16.55,29.01,16.39,29.58,4.60]],
   [[.041,0,.045,-1,1],[29.732,-.72,.066,1,0]])
 // Pier 51 to Christopher
 crossing(-1519.139,-1005.8749,-1492.7316,-1023.2056,10.03,16.7,
   [[.66,9.43,.09,9.99,-4.6],[17.3,30.65]],
   [[.009,0,.027,-1,1],[31.552,0,.131,1,0]],true)
 crossing(-1509.2395,-990.9427,-1481.6604,-1006.2916,9.78,16.65,
   [[.73,9.18],[17.25,30.81,16.99,32.67,4.6]],
   [[-.011,-.86,.057,-1,0],[31.573,.25,.183,1,0]],true)
 crossing(-1397.3748,-790.6747,-1369.7411,-806.1005,9.65,16.27,
   [[.57,9.05,.22,9.5,-4.6],[16.87,31.04]],
   [[-.02,0,0,-1,1],[31.661,0,-.009,1,1]],true)
 crossing(-1388.0058,-773.8428,-1360.1168,-789.0716,9.6,16.23,
   [[.57,9],[16.83,31.15,16.43,31.46,4.6]],
   [[-.02,-.3,0,-1,0],[31.764,0,-.007,1,1]],true)
 crossing(-1319.8582,-649.7537,-1292.96,-664.6566,10.17,16.67,
   [[.61,9.57,.26,9.99,-4.6],[17.27,29.97]],
   [[.009,0,-.005,-1,1],[30.998,-.85,-.365,1,0]],true)
 crossing(-1311.6371,-634.7943,-1282.861,-650.5983,10.4,16.38,
   [[.57,9.8],[16.98,31.79,16.53,32.04,4.6]],
   [[-.015,0,0,-1,1],[32.476,1.2,-.165,1,0]],true)
 // Clarkson to Houston
 crossing(-1246.9314,-514.6016,-1218.074,-529.3778,10.66,17.08,
   [[.71,10.06,.13,10.4,-4.6],[17.68,31.78]],
   [[.029,0,.04,-1,1],[32.404,0,.008,1,1]],true)
 crossing(-1231.4148,-487.114,-1203.2144,-501.595,10.12,16.59,
   [[.67,9.52],[17.19,30.9,16.83,31.75,4.6]],
   [[0,0,.038,-1,1],[31.68,0,.079,1,1]],true)
 crossing(-1183.5894,-397.6324,-1155.4535,-412.4765,10.47,17.07,
   [[.59,9.87,.21,10.6,-4.6],[17.67,31.12]],
   [[-.01,0,0,-1,1],[31.825,.05,.047,1,1]],true)
 crossing(-1173.6217,-378.8941,-1144.7443,-393.8303,10.56,17.63,
   [[.66,9.96],[18.23,31.84,17.98,32.35,4.6]],
   [[.023,0,.02,-1,1],[32.482,0,.033,1,1]],true)
 // The southern approaches to Canal
 crossing(-1095.1329,-235.1174,-1067.6433,-249.4324,10.26,16.33,
   [[.67,9.66,.15,10.15,-4.6],[16.93,30.35,16.54,32.64,4.6]],
   [[.019,-.3,.027,-1,0],[30.966,.05,.004,1,1]],true)
 crossing(-1072.4651,-185.2492,-1040.6662,-200.0369,13.64,20.09,
   [[.71,13.04,.01,13.36,-4.6],[20.69,34.34,20.3,35.85,4.6]],
   [[.16,0,0,-1,1],[35.029,-.45,.048,1,0]],true,-3.08)
 crossing(-1004.1581,-64.3677,-973.7044,-79.4727,10.3,17.59,
   [[.64,9.7,.16,10.04,-4.6],[18.19,33.31,17.85,33.89,4.6]],
   [[.08,0,0,-1,1],[33.999,0,.038,1,1]],true,-3.59)
 crossing(-860.468,225.7172,-828.8747,211.8926,10.39,18.21,
   [[.63,9.79,.28,10.13,-4.6],[18.81,33.71,18.34,33.92,4.6]],
   [[.024,0,-.005,-1,1],[34.382,.85,-.047,1,0]],true)
 // Watts and Vestry
 crossing(-827.9243,297.3298,-798.349,284.4861,10.77,17.3,
   [[.63,10.17,.15,10.55,-4.6],[17.9,31.57]],
   [[-.003,0,.019,-1,1],[32.213,0,.08,1,1]],true)
 crossing(-819.1176,316.7139,-789.5739,304.0025,10.58,17.04,
   [[.66,9.98],[17.64,31.55,17.24,32.18,4.6]],
   [[.015,0,.021,-1,1],[32.145,.25,0,1,1]],true)
 crossing(-759.7407,451.322,-730.1885,438.4229,10.57,16.77,
   [[.62,9.97,.23,10.31,-4.6],[17.37,31.6,16.97,32.08,4.6]],
   [[.003,0,.013,-1,1],[32.233,0,.029,1,1]],true)
 // Laight to Harrison
 crossing(-739.203,498.6757,-709.5739,485.9612,10.41,17.13,
   [[.59,9.81,.15,10.21,-4.6],[17.73,31.57]],
   [[-.037,0,.018,-1,1],[32.227,0,-.067,1,1]],true)
 crossing(-730.4363,517.8598,-701.018,505.4714,10.17,16.98,
   [[.62,9.57],[17.58,31.27,17.19,31.93,4.6]],
   [[-.037,0,.031,-1,1],[31.934,0,-.027,1,1]],true)
 crossing(-650.1439,702.394,-620.3333,689.9073,10.15,17.36,
   [[.58,9.55,.21,10.05,-4.6],[17.96,31.68]],
   [[-.015,1.18,.006,-1,0],[32.326,1.1,.073,1,0]],true)
 crossing(-639.8956,726.5939,-609.618,713.7719,10.61,17.88,
   [[.61,10.01],[18.48,32.23,17.87,32.85,4.6]],
   [[.015,0,0,-1,1],[32.864,.15,.062,1,1]],true)
 crossing(-595.0773,835.2869,-564.0356,821.5945,10.63,20.2,
   [[.63,10.03,.33,10.58,-4.6],[20.8,33.34]],
   [[-.021,0,-.024,-1,1],[33.94,-.8,0,1,0]],true)
 crossing(-585.5002,858.499,-553.4893,845.0529,10.74,20.5,
   [[.6,10.14],[21.1,33.96,20.69,35.01,4.6]],
   [[.01,0,0,-1,1],[34.663,.25,-.144,1,0]],true)
 // Chambers to Murray
 crossing(-513.583,1044.9276,-469.2003,1043.7921,14.67,26.5,
   [[1.42,14.07,.33,14.4,-4.6],[27.1,43.68,29,45.01,4.6]],
   [[.002,0,.368,-1,0],[44.307,.91,-.065,1,0]],true)
 crossing(-490.1641,1104.1452,-447.4529,1097.5638,13.67,27.16,
   [[.98,13.07,-.75,12.86,-4.6],[27.76,42.56]],
   [[-.006,0,.229,-1,0],[43.226,.05,.109,1,1]],true)
 crossing(-482.3722,1124.136,-438.8749,1117.5956,14.46,24.18,
   [[1.11,13.86],[24.78,43.3,24.87,44.33,4.6]],
   [[-.002,0,.232,-1,0],[44.137,-.9,-.346,1,0]],true)
 crossing(-439.5996,1233.6915,-398.0975,1218.6121,21.22,29.27,
   [[.63,20.62,.32,20.95,-4.6],[29.87,43.52]],
   [[.003,0,-.016,-1,1],[44.174,0,.05,1,1]],true)
 crossing(-429.6083,1258.3667,-388.076,1242.6573,14.75,22.65,
   [[.62,14.15],[23.25,43.62,22.88,44.09,4.6]],
   [[.002,0,.012,-1,1],[44.264,.95,-.038,1,0]],true)
 // Vesey to Albany. The eastern landings at Vesey and Liberty meet the plaza 7 mm above the sidewalk datum.
 crossing(-379.9772,1391.8112,-339.1839,1385.9308,14.98,25.63,
   [[.93,14.38,.29,14.34,-4.6],[26.23,40.49]],
   [[-.049,.3,-.325,-1,0],[41.169,.05,.086,1,1]],true)
 crossing(-372.2006,1414.0289,-333.561,1410.0524,14.48,24.57,
   [[1.02,13.88],[25.17,38.07,25.23,39.07,4.6]],
   [[-.073,-.4,.193,-1,0],[38.678,-.1,-.006,1,1,1]],true)
 crossing(-273.9503,1669.1206,-230.0577,1665.4811,21.49,28.38,
   [[1.32,20.89,-1.2,20.39,-4.6],[28.98,42.57,29.35,45.43,4.6]],
   [[-.162,-.45,.331,-1,0],[44.041,0,.386,1,0,1]],true)
 crossing(-219.3319,1814.3104,-182.0005,1793.5582,17.22,26.77,
   [[1.05,16.62,1.24,18.36,-4.6],[27.37,41.56]],
   [[.004,0,-.205,-1,0],[42.71,0,-.243,1,0]],true)
 crossing(-212.8366,1835.74,-175.9898,1815.1246,18.13,26.59,
   [[.67,17.53],[27.19,41.2,25.45,41.63,4.6]],
   [[.016,.9,-.125,-1,0],[41.981,.9,-.189,1,0]],true)
 // Northern Chelsea crossings
 crossing(-2295.1968,-2661.2521,-2263.6649,-2668.8758,10.78,17.57,
   [[.74,10.18,.15,10.53,-4.6],[18.17,31.94]],
   [[.051,.1,.05,-1,1],[32.576,0,-.016,1,1]],true)
 crossing(-2288.1725,-2637.4853,-2257.3937,-2646.7355,10.5,16.68,
   [[.6,9.9],[17.28,31.48,16.85,32.15,4.6]],
   [[-.007,0,-.006,-1,1],[32.104,.95,-.012,1,0]],true)
 crossing(-2148.3869,-2234.5191,-2127.0768,-2252.4683,10.13,16.71,
   [[.53,9.53,.16,9.96,-4.6],[17.31,26.76,16.98,26.77,4.6]],
   [[-.223,.25,-.035,-1,1],[27.844,1.2,-.565,1,0]],true)
 crossing(-1932.3208,-1962.7072,-1906.877,-1973.5167,10.68,15.42,
   [[.61,10.08,.14,10.49,-4.6],[16.02,27,16.2,28.28,4.6]],
   [[-.025,0,.031,-1,1],[27.655,0,.025,1,1]],true)
 crossing(-1856.114,-1797.223,-1832.2688,-1807.9226,10.77,16.29,
   [[.63,10.17,.21,10.81,-4.6],[16.89,25.47,15.97,25.91,4.6]],
   [[.019,0,.005,-1,1],[26.128,1.14,.017,1,0]],true)
 crossing(-1826.0737,-1729.6982,-1800.8664,-1739.6186,11.77,16.89,
   [[.73,11.17,.23,11.51,-4.6],[17.49,26.35,17.22,27.09,4.6]],
   [[-.009,0,.104,-1,1],[27.074,0,.123,1,1]],true)
 // West 30th to 54th. Use both 42nd Street approaches around the ferry turn.
 crossing(-2305.3454,-2722.5488,-2270.501,-2727.1332,10.29,20.61,
   [[.67,9.69,.62,10.55,-4.6],[21.21,34.36,19.84,34.35,4.6]],
   [[-.037,0,-.075,-1,1],[35.19,.33,-.123,1,0]],true)
 crossing(-2359.5982,-3522.3472,-2319.6857,-3522.4233,13.62,24.24,
   [[1.03,13.02,.23,13.68,-4.6],[24.84,39.19,24.26,39.66,4.6]],
   [[.159,.63,.189,-1,0],[39.827,1.27,.058,1,0]],true)
 crossing(-2363.4675,-3678.938,-2324.2305,-3678.7035,10.54,23.48,
   [[1.26,9.94],[24.08,38.38,22.72,38.41,4.6]],
   [[.514,.63,.144,-1,0],[39.385,-.72,-.199,1,0]],true)
 crossing(-2358.8442,-3708.4162,-2319.5836,-3710.2377,16.53,24.48,
   [[1.06,15.93,1.33,18.25,-4.6],[25.08,38.65]],
   [[-.257,1,-.208,-1,0],[39.307,-.82,-.136,1,0]],true)
 crossing(-2341.0466,-3792.4406,-2302.0198,-3791.3084,20.68,25.96,
   [[1.17,20.08,1.55,21.89,-4.6],[26.56,38.33,24.24,38.72,4.6]],
   [[.049,-.2,-.254,-1,0],[39.06,-.72,-.159,1,0]],true)
 crossing(-2320.9134,-3850.7636,-2287.3829,-3852.7386,13.58,19.45,
   [[1.34,12.98,1.91,13.54,-4.6],[20.05,32.21,17.87,31.67,4.6]],
   [[-.003,0,-.333,-1,0],[33.23,.877,-.313,1,0]],true)
 crossing(-2311.4844,-4010.7503,-2276.686,-4013.5771,13.45,20.49,
   [[.68,12.85,.23,13.5,-4.6],[21.09,34.28,20.13,34.56,4.6]],
   [[.067,1.1,-.019,-1,0],[34.889,.98,-.005,1,0]],true)
 crossing(-2321.6924,-4168.8497,-2286.4032,-4171.9988,13.73,20.47,
   [[.64,13.13,.21,13.84,-4.6],[21.07,34.66,20.25,34.98,4.6]],
   [[.004,1.18,-.022,-1,0],[35.267,1.58,-.007,1,0]],true)
 crossing(-2331.6358,-4328.1088,-2296.1597,-4330.4215,13.12,20.3,
   [[.63,12.52,.28,13.38,-4.6],[20.9,34.83,20.03,35.06,4.6]],
   [[.022,0,.002,-1,1],[35.503,.73,-.043,1,0]],true)
 crossing(-2341.8372,-4487.8314,-2306.4231,-4489.45,13.71,20.61,
   [[.65,13.11,.26,13.94,-4.6],[21.21,34.3,20.52,34.71,4.6]],
   [[.014,0,.016,-1,1],[35.444,-.07,-.362,1,0]],true)
 crossing(-2355.7063,-4645.8212,-2316.18,-4648.8128,17.48,24.44,
   [[.71,16.88,.28,17.41,-4.6],[25.04,38.76,24.27,39.01,4.6]],
   [[-.017,0,.068,-1,0],[39.395,1.17,-.035,1,0]],true)
 if(k.shared)k.shared.westCrossings=west
 function crossingsFor(c){return west.get(key(c.x,c.z))}
 // At four west landings OTI shows a paved fan where the older survey
 // stops at the outer cycle path. Preserve the full south ramp. In the
 // remaining northern half, use the real oblique curb as the front edge.
 const northFill=new Map([
    [-2359.5982,[-4.08,.025,.103]],[-2358.8442,[-4.64,-.013,-.22]],
    [-2320.9134,[-4.945,.008,-.333]],[-2355.7063,[-3.68,.026,.093]]
 ])
 function landingFan(c,g,q){
   const [lo,d,m]=northFill.get(q.x)
   const v0=-clearHalf,v1=-.10,v=(v1+v0)*.5,s=(v1-v0)*.5/clearHalf
   const point=(a,b)=>q.point(a+d+m*(v+b*s),v+b*s)
   const local=(x,z)=>{
      const [u,t]=q.local(x,z)
      return [u-d-m*t,(t-v)/s]
   }
   return cutPassage(c,g,{lo,hi:0,point,local},true)
 }
 function landings(c,returns){
   // Remove only superseded returns. A perpendicular side street can
   // still have an intact crossing a few metres beyond the east curb.
   for(const q of crossingsFor(c)||[])if(q.replace){
     for(let n=returns.length-1;n>=0;n--){
       const r=returns[n],[u,v]=q.local(r.x,r.z)
       if(Math.abs(v)>6.23||Math.min(Math.abs(u),Math.abs(u-q.L))>2.55)continue
       if(Math.abs(q.a*r.i+q.b*r.j)>.65)returns.splice(n,1)
     }
   }
   for(const q of crossingsFor(c)||[])for(const [u,v,m,side,style,plaza] of q.ramps){
     const [x,z]=q.point(u,v)
     const shared=Math.min(Math.abs(x-160*Math.round(x/160)),Math.abs(z-160*Math.round(z/160)))<2.67
     if(shared?(Math.abs(c.x+80-x)>82.67||Math.abs(c.z+80-z)>82.67):key(x,z)!==key(c.x,c.z))continue
     const size=[.855,1.033][style],s=side/Math.hypot(1,m)
     const i=(q.a+m*q.b)*s,j=(q.b-m*q.a)*s
     returns.push({x,z,a:j/size,b:-i/size,i,j,shared,style,plaza,palette:panelColour(x+i*.88,z+j*.88),square:size*size})
   }
 }
 // Split the archived polygons themselves, including their vertical
 // sides. The resulting surfaceGrid governs walking and paint as well
 // as rendering. Other tiles retain the original data and spatial key.
 let clipFlags=new Uint8Array(0)
 function cutPassage(c,src,q,apron=false){
   const {lo,hi,point,local}=q
   const planes=[[1,0,-lo],[-1,0,hi],[0,1,clearHalf],[0,-1,clearHalf]]
   const distance=(p,r)=>p[0]*r[0]+p[1]*r[1]+r[2]
   const interpolate=(p,r,t)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t]
   function append(p,[u,v]){
     const [x,z]=point(u,v)
     p.push((x-c.x)*100,(z-c.z)*100)
     return p.length/2-1
   }
   function split(poly,plane){
     const inside=[],out=[]
     let old=poly.at(-1),f=distance(old,plane)
     for(const cur of poly){
       const g=distance(cur,plane)
       if(f*g<0){
         const p=interpolate(old,cur,f/(f-g))
         inside.push(p);out.push(p)
       }
       if(g>=0)inside.push(cur)
       if(g<=0)out.push(cur)
       old=cur;f=g
     }
     return [inside,out]
   }
   function copy(poly,p,ids){
     if(poly.length<3)return
     const first=p.length/2
     for(const pt of poly)append(p,pt)
     const [x,y]=poly[0]
     for(let j=2;j<poly.length;j++){
       const [a,b]=poly[j-1],[d,e]=poly[j]
       if((b-y)*(d-x)-(a-x)*(e-y)>1.e-8)ids.push(first,first+j-1,first+j)
     }
   }
   const walls=[[],[]]
   const layers=src.map(([kind,raw,I,S])=>{
     if(![0,1,8,11].includes(kind))return [kind,raw,I,S]
     // A refuge clips a few square metres of a 160 m tile. Classify
     // each vertex once against its four sides. Re-evaluate the local
     // position only for the handful of faces that touch the aperture.
     // A shared outside bit reproduces the former inclusive plane test.
     const p=raw.slice(),n=raw.length/2
     if(clipFlags.length<n)clipFlags=new Uint8Array(Math.max(1024,n*2))
     const outside=clipFlags
     const at=i=>local(c.x+raw[2*i]*.01,c.z+raw[2*i+1]*.01)
     const {a:dx,b:dz,x:X,z:Z}=q
     for(let i=0;i<n;i++){
       let u,v
       if(dx!==undefined){
         // Rigid median frame. Avoid constructing a point for every
         // vertex of an entire park tile. Aprons can use a skew frame.
         const x=c.x+raw[i*2]*.01-X,z=c.z+raw[i*2+1]*.01-Z
         u=x*dx+z*dz;v=z*dx-x*dz
       }else{
         const pt=at(i)
         u=pt[0];v=pt[1]
       }
       outside[i]=(u<=lo?1:0)|(u>=hi?2:0)|(v<=-clearHalf?4:0)|(v>=clearHalf?8:0)
     }
     let ids,edges
     for(let j=0;j<I.length;j+=3){
       const a=I[j],b=I[j+1],d=I[j+2]
       if(outside[a]&outside[b]&outside[d]){
         if(ids)ids.push(a,b,d)
         continue
       }
       if(!ids)ids=I.slice(0,j)
       let poly=[at(a),at(b),at(d)]
       const pieces=[]
       for(const line of planes){
         const [kept,out]=split(poly,line)
         if(kept.length<3){poly=null;break}
         if(out.length>=3)pieces.push(out)
         poly=kept
       }
       if(!poly){ids.push(a,b,d);continue}
       for(const piece of pieces)copy(piece,p,ids)
       if(kind===0)continue
       for(let i=0;i<poly.length;i++){
         const [u,v]=poly[i],[U,V]=poly[(i+1)%poly.length]
         if(Math.abs(v-V)>1.e-6||Math.abs(Math.abs(v)-clearHalf)>1.e-6)continue
         if(Math.abs(u-U)>.0001)walls[v<0?0:1].push([Math.min(u,U),Math.max(u,U),kind])
       }
     }
     // Retain the part of each previous side outside the cutout.
     for(let j=0;j<S.length;j+=2){
       const a=S[j],b=S[j+1]
       if(outside[a]&outside[b]){
         if(edges)edges.push(a,b)
         continue
       }
       if(!edges)edges=S.slice(0,j)
       const A=at(a),B=at(b)
       let l=0,r=1
       for(const line of planes){
         const u=distance(A,line),v=distance(B,line)
         if(u<=0&&v<=0){r=-1;break}
         if(u<0)l=Math.max(l,u/(u-v))
         if(v<0)r=Math.min(r,u/(u-v))
       }
       if(l>=r){edges.push(a,b);continue}
       if(l>1.e-8)edges.push(a,append(p,interpolate(A,B,l)))
       if(r<.99999999)edges.push(append(p,interpolate(A,B,r)),b)
     }
     return [kind,p,ids||I.slice(),edges||S.slice()]
   })
   // Grass and stone can overlap on a median. Keep only the highest
   // exposed return at each position, avoiding coplanar vertical faces.
   for(let side=0;side<2;side++){
     const segments=walls[side],v=side?clearHalf:-clearHalf
     if(apron)segments.push([lo,hi,1])
     const ends=segments.flatMap(([l,r])=>[l,r]).sort((a,b)=>a-b)
     for(let i=1;i<ends.length;i++){
       const u=ends[i-1],U=ends[i],mid=(u+U)*.5
       if(U-u<.0002)continue
       const kind=[8,11,1].find(k=>segments.some(([l,r,s])=>k===s&&mid>=l&&mid<=r))
       if(!kind)continue
       if(apron&&segments.slice(0,-1).some(([l,r])=>mid>=l&&mid<=r))continue
       const [,p,,edges]=layers.find(g=>g[0]===kind)
       const a=append(p,[u,v]),b=append(p,[U,v])
       if(side)edges.push(a,b);else edges.push(b,a)
     }
   }
   // Six independent panels avoid a discontinuity in the warning dots
   // at either the longitudinal or transverse centreline.
   const [,p,ids,edges]=layers.find(g=>g[0]===(apron?1:0))
   if(apron){
     // These two landings occupy the narrow gap between the bike
     // path pavement and the curb. Their flares use the same ramp
     // planes as the pre-existing sidewalk corners.
     copy([[lo,-clearHalf],[lo,clearHalf],[hi,clearHalf],[hi,-clearHalf]],p,ids)
     edges.push(append(p,[hi,clearHalf]),append(p,[hi,-clearHalf]))
     return layers
   }
   const limits=[[q.a,-q.b,q.x-c.x],[-q.a,q.b,c.x+160-q.x],
     [q.b,q.a,q.z-c.z],[-q.b,-q.a,c.z+160-q.z]]
   for(const u of [lo,hi])for(let i=-1;i<=1;i++){
     const l=Math.min(u,(lo+hi)*.5),r=Math.max(u,(lo+hi)*.5)
     const v=(i-.5)*1.476,V=(i+.5)*1.476
     let poly=[[l,v],[l,V],[r,V],[r,v]]
     for(const plane of limits){
       if(poly.length<3)break
       poly=split(poly,plane)[0]
     }
     copy(poly,p,ids)
   }
   return layers
 }
 // The two mid-block crossings on West 42nd Street. Each signal has
 // one vehicle indication, one countdown and no intersection blades.
 // Rails and temporary planters outside the painted arms keep their place.
 const mid42={
    '-640':{
       signals:[[-542.94102,-3815.58893],[-530.80805,-3799.17743]],
       curbs:[[-537.35619,-3815.04963,.05585,-1],[-536.39391,-3799.73371,.06610,1]],
       modules:[-2,-1,0,1,2]
    },
    '-1120':{
       signals:[[-1119.5853,-3779.5393],[-1109.8736,-3762.4346]],
       curbs:[[-1115.23665,-3779.05847,.06465,-1],[-1114.22561,-3762.96806,.04828,1]],
       modules:[-1,0,1]
    }
 }
 // The former roadway south of Vanderbilt Plaza is now a continuous
 // sidewalk. Replace its last asphalt mouth with a true zero-grade
 // landing. The old street beneath the plaza remains untouched.
 const E42=new WeakMap()
 function terminalGround(c){
   const {g,d}=c.data
   if(!d?.f||!d?.m||!g)return
   const north=c.z===-4000
   const C=.99803207957,S=.06270540765
   const point=(u,v)=>[-83.56285855+C*u+S*v,-3912.32478862-S*u+C*v]
   // The 2025 south plaza also covers the old curb return. Move
   // the ramp to the actual edge of the granite, before the posts.
   let paved=E42.get(g)
   if(!paved){
     const center=north?-67.12:.37,scale=(north?8.31:5.16)/clearHalf
     const dir=north?1:-1
     paved=cutPassage(c,g,{
       lo:north?59.98:-90.19,hi:north?67.675:-85.206,
       point:(a,b)=>point(center-dir*b*scale,dir*a),
       local:(x,z)=>{
         x+=83.56285855;z+=3912.32478862
         return [dir*(x*S+z*C),dir*(center-x*C+z*S)/scale]
       }
     },true)
     E42.set(g,paved);E42.set(paved,paved)
   }
   if(g!==paved){c.data={...c.data,g:paved};c.groundAt=null}
   const [x,z]=north?point(-77.48,67.02):point(-54.91,85.99)
   if(d.f.some(q=>q[2]==='signal'&&Math.abs(q[0]-x)<.002))return
   const toward=north?-3.078846:.062747
   const head=[[north?1.633543:-1.50805],'','',toward,toward,0,0,'',0,'midblock']
   const f=d.f.concat([[x,z,'signal',north?.062747:-3.078846,head]])
   // Both wide stripes have a single survey axis. Give pedestrians
   // the same clear span and approach as the painted arm.
   let m=d.m
   if(!north){
     m=m.filter(q=>q[2]!==0||Math.abs((q[0]+83.56285855)*C-(q[1]+3912.32478862)*S+4.66)>.06||
         Math.abs((q[0]+83.56285855)*S+(q[1]+3912.32478862)*C-76.35)>.06)
     for(const [name,u,v,L,W] of [['Vanderbilt42',-66.26,76.4675,20.532,16.47],['Pershing42',1.5,76.725,18.624,16.28]]){
       const n=Math.round(W/.9144),lines=[]
       for(let i=0;i<=n;i++)lines.push([0,W*(i/n-.5),L,.3048])
       m.push([...point(u,v),0,15080.497536,L*100,W*100,0,{priority:true,name,lines}])
     }
   }
   c.data={...c.data,d:{...d,m,f}}
 }
 // Fifth at the Met, looking south across the east end of the 79th
 // Street transverse. The 2024 split zebra runs nearly due +Z in this
 // frame. Its western stripes follow the older section of straight curb.
 // The short extensions on the eastern side fit the two curved returns.
 const metIsland=new WeakMap()
 const metArm={
   x:-587.7081,z:-6805.705,a:0,b:1,L:19.388,lo:7.025,hi:9.783,axis:'Z',
   ramps:[[0,0,.184,-1],[19.388,0,-.081,1]],
   point:(u,v)=>[-587.7081-v,-6805.705+u],
   local:(x,z)=>[z+6805.705,-587.7081-x]
 }
 const metPassages=[metArm]
 function metGround(c){
   const {d,g}=c.data
   if(!d?.m||!g)return
   const i=d.m.findIndex(q=>q[2]===0&&q[4]===380&&q[5]===1219&&Math.abs(q[0]+576)<4)
   if(i<0)return
   let carved=metIsland.get(g)
   if(!carved){
      carved=cutPassage(c,g,metArm)
      metIsland.set(g,carved);metIsland.set(carved,carved)
   }
   // The wider north zebra follows the approach stop bar. Retire
   // both narrow diagonal arms and the lane dash across the new line.
   const m=d.m.slice(),q=m[i]=m[i].slice()
   q[0]-=.02572;q[1]-=.40919;q[4]=581.4
   const rows=m.filter(([x,z,t,a])=>!(x>-635&&x< -580&&z> -6805&&z< -6789&&
     (a===-22697||a===-10346||t===3&&(a===15749||a===16595||a===17445))))
   const {x,z,L}=metArm,y=z+L*.5,lines=[]
   function stripe(at,lo=-591.016,hi=-582.819,w=.3048){
     lines.push([(lo+hi)*.5-x,at-y,hi-lo,w])
   }
   for(let n=0;n<9;n++)stripe(-6805.19+n*.795)
   stripe(-6805.99,-586.288);stripe(-6806.79,-584.777);stripe(-6807.59,-584.037)
   for(let n=0;n<12;n++)stripe(-6795.765+n*.812)
   stripe(-6786.021,-584.437)
   // Eastbound vehicles now stop on the transverse side of the refuge.
   lines.push([-595.415-x,-6791.555-y,.6096,8.824])
   rows.push([x,y,0,Math.PI*5000,820,L*100,0,{priority:true,lines,refuge:metArm}])
   c.data={...c.data,g:carved,d:{...d,m:rows}}
   c.groundAt=null
 }
 // The two 86th Street Transverse mouths flare into Fifth. At the
 // north arm the archived sidewalk follows the lawn all the way to
 // its corner. OTI shows an apron behind the zebra, before the elm.
 // Widen that return only. The south arm meets the museum's +7 mm
 // plaza. Share its edge with the asphalt to close the grass sliver.
 const mouth86=new WeakMap()
 const station86=(u,v)=>[-83.56285855+.99803207957*u+.06270540765*v,
                           -3912.32478862-.06270540765*u+.99803207957*v]
 function flares86(c,g){
   const road=g.findIndex(q=>q[0]===0),walk=g.findIndex(q=>q[0]===1)
   const plaza=g.find(q=>q[0]===5)?.[1]
   if(road<0||walk<0||!plaza)return
   const pavement=g[walk],surface=g[road],P=pavement[1],ground=surface[1]
   const find=(p,x,z)=>{
     for(let i=0;i<p.length;i+=2)if(p[i]===x&&p[i+1]===z)return i/2
     return -1
   }
   const start=find(P,2376,7962)
   const end=pavement[3].findIndex((v,n)=>n%2&&v===start)
   const top=find(P,2624,14364),bottom=find(plaza,1834,15162)
   if(end<0||top<0||bottom<0)return
   const side=pavement[3][end-1]
   const v=P.slice(),t=pavement[2].slice(),e=pavement[3].slice(),p=ground.slice()
   const push=(x,z)=>{v.push(x,z);return v.length/2-1}
   const a=start*2,s=side*2
   const b=push(v[a]+(v[s]-v[a])*.0849,v[a+1]+(v[s+1]-v[a+1])*.0849)
   const step=(u,h)=>{
     const [x,z]=station86(u,h)
     return push((x-c.x)*100,(z-c.z)*100)
   }
   const west=step(-324.88,-3394.80565),bend=step(-323.942,-3392.567)
   t.push(start,west,bend,start,bend,b)
   e[end]=b;e.push(b,bend,bend,west,west,start)
   const join=(x,z,q,j)=>{
     const i=find(p,x,z)*2
     if(i>=0){p[i]=q[2*j];p[i+1]=q[2*j+1]}
   }
   join(1830,15161,plaza,bottom)
   join(2934,15486,plaza,bottom+1)
   join(2341,14310,P,top+1)
   join(2721,14377,P,top)
   join(2871,14384,P,top-1)
   const out=g.slice()
   out[road]=[0,p,surface[2],surface[3]]
   out[walk]=[1,v,t,e]
   return out
 }
 function upperGround(c){
   const {d,g}=c.data
   if(!window.CityTransverse?.east84||!d?.m||!g||d.m.some(q=>q[7]?.mouth86))return
   let carved=mouth86.get(g)
   if(!carved){
     carved=flares86(c,g)
     if(!carved)return
     mouth86.set(g,carved);mouth86.set(carved,carved)
   }
   // The south sidewalk at the northern mouth turns around an elm and
   // a signal pole on a narrow elbow. Keep each direction on its own
   // side of that bend until both reach the through path along Fifth.
   const elbow=(start,u,v)=>{
     const row=start.map(([s,t])=>station86(s,t))
     for(let i=0;i<22;i++)row.push(station86(u+.019*i,v+i))
     return row
   }
   const turns=[
     elbow([[-322.26,-3393.57],[-321.71,-3393.12],[-320.86,-3392.92],
       [-320.06,-3392.71],[-319.585,-3392.265],[-319.293,-3391.608]],-319.206,-3390.72),
     elbow([[-321.19,-3393.932],[-320.59,-3393.758],[-319.97,-3393.604],
       [-319.48,-3393.312],[-318.914,-3392.913],[-318.631,-3392.251]],-318.417,-3391.339)]
   // Shift away from the benches and wall on the north side. Keep
   // a full lane of elbow room between the wall and the mature elms.
   for(const side of [1,-1]){
     const u=-320.586+side*.456
     const line=[station86(u-1.226,-3406.08),station86(u-.729,-3406.59),station86(u-.207,-3407.215)]
     for(let i=0;i<23;i++)line.push(station86(u-.006*i,-3408.02-i))
     turns.push(line)
   }
   const m=d.m.map(q=>{
     if(q[2]!==0)return q
     const south=q[3]===-12261&&q[5]===720
     if(!south&&!(q[3]===-17154&&q[5]===744))return q
     const at=south?station86(-322.47,-3325.664):station86(-321.99,-3399.854)
     return [...at,0,15080.497536,375,902,0,{priority:true,mouth86:south?84:85,elbow:south?null:turns}]
   })
   c.data={...c.data,g:carved,d:{...d,m}}
   c.groundAt=null
 }
 // The two park passes can cut the same corner in sequence. A
 // separate cache in each pass recognises only its own output.
 // Remember the combined result so a repeat upload cannot cut it again.
 const finishedDrives=new WeakSet()
 function prepareGround(c){
   if(c.x===-640&&c.z===-7360)upperGround(c)
   secondAvenue(c)
   overpasses(c)
   // The terminal landing replaces the fixture array. Fit it before
   // caching the Vanderbilt crossings so a repeat ground build cannot
   // append a second copy of the N43 bars on top of the original.
   if(c.x===-160&&(c.z===-3840||c.z===-4000))terminalGround(c)
   window.PriorityCrossings?.prepare(c)
   if(!finishedDrives.has(c.data)){
     const input=c.data
     window.ParkDrive?.prepare?.(c)
     window.CityDrivePaint?.prepare?.(c,cutPassage)
     if(c.data!==input&&window.ParkDrive&&window.CityDrivePaint)finishedDrives.add(c.data)
   }
   if(c.x===-640&&c.z===-6880)metGround(c)
   if(c.x===-480&&c.z===-2560)window.Landmarks?.west24Plaza?.journey?.(c)
   if((c.x>=-320&&c.x<=160)&&c.z>=-480&&c.z<=0)window.SohoStreet?.prepare(c)
   // Copy only the affected tile. Retain the south lamp beyond the
   // accessible opening and avoid duplicate masts on subsequent uploads.
   const crossing=c.z===-3840&&mid42[c.x]
   if(crossing&&c.data?.d?.f){
      const d=c.data.d,[north,south]=crossing.signals
      if(!d.f.some(row=>row[2]==='signal'&&row[0]===north[0])){
         const m=(dir,across)=>[[dir],'','',across,across,0,0,'',0,'midblock']
         const f=d.f.concat([
            [...north,'signal',.062747,m(1.633543,-3.078846)],
            [...south,'signal',-3.078846,m(-1.50805,.062747)]
         ])
         for(let j=0;j<d.f.length;j++){
            const [x,z,type,...rest]=d.f[j]
            if(x===-1112.41&&z===-3762.47&&type==='lamp')f[j]=[-1106.7417,-3762.6614,type,...rest]
         }
         c.data={...c.data,d:{...d,f}}
      }
   }
   const surveys=crossingsFor(c),base=c.data?.g
   if(!surveys||!base)return
   let g=prepared.get(base)
   if(!g){
     g=base
     for(const q of surveys){
       if(northFill.has(q.x)&&key(q.x,q.z)===key(c.x,c.z))g=landingFan(c,g,q)
       if(q.apron&&key(q.x,q.z)===key(c.x,c.z)){
         g=cutPassage(c,g,{...q,lo:q.apron,hi:q.ramps[0][0]},true)
       }
       if(!q.cells.has(key(c.x,c.z)))continue
       g=cutPassage(c,g,q)
     }
     prepared.set(base,g);prepared.set(g,g)
   }
   if(base!==g){c.data={...c.data,g};c.groundAt=null}
   // Retain the furniture records on their own verge or refuge.
   // Shift the four baskets and the Albany lamp clear of the new
   // paint. Copies are local to this tile and survive repeat builds.
   const d=c.data.d
   if(d?.f){
     let f
     for(let j=0;j<d.f.length;j++){
       const [x,z,type,...rest]=d.f[j]
       let next
       if(type==='bin'){
         if(x===-513.54&&z===1046.57)next=[-513.037,1048.295]
         if(x===-440.13&&z===1233.88)next=[-440.894,1238.405]
         if(x===-1842.01&&z===-1803.50)next=[-1840.825,-1800.083]
         if(x===-1811.08&&z===-1735.40)next=[-1809.755,-1732.198]
       }
       if(type==='lamp'&&x===-196.82&&z===1801.61)next=[-198.675,1798.617]
       if(type==='lamp'&&x===-2336.02&&z===-3710.26)next=[-2337.081,-3714.031]
       if(next){
         f||=d.f.slice()
         f[j]=[...next,type,...rest]
       }
     }
     if(f)c.data={...c.data,d:{...d,f}}
   }
   // Replace skewed legacy crosswalks and their stop bars as a pair.
   // Retain object identity for all other rows and never mutate the
   // shared archive, since city walkers consume the same records.
   if(d?.m&&surveys.some(q=>q.replace)){
     const m=d.m.filter(([x,z,t,angle])=>{
       if(t>1)return true
       for(const q of surveys)if(q.replace){
         const [u,v]=q.local(x,z)
         if(Math.abs(v)>6.23||u<1.03||u>q.L-.81)continue
         if(Math.abs(q.a*Math.cos(angle*.0001)+q.b*Math.sin(angle*.0001))>.86)return false
       }
       return true
     })
     if(m.length!==d.m.length)c.data={...c.data,d:{...c.data.d,m}}
   }
 }
 function tactilePassage(c,geo){
   const passages=c.x===-640&&c.z===-6880&&metIsland.has(c.data.g)?
     metPassages:crossingsFor(c)||window.CityDrivePaint?.median?.(c)
   if(!passages)return
   const {position,surface,uv}=geo.attributes
   const p=position.array,s=surface.array,I=geo.index.array,visited=new Set()
   for(let i=0;i<I.length;i+=3){
     const a=I[i],b=I[i+1],d=I[i+2]
     if(s[a]!==0&&!visited.has(a))continue
     const x=(p[a*3]+p[b*3]+p[d*3])/3,z=(p[a*3+2]+p[b*3+2]+p[d*3+2])/3
     for(const q of passages){
       const [u,v]=q.local(x,z)
       if(u<=q.lo||u>=q.hi||Math.abs(v)>=clearHalf)continue
       const center=Math.round(v/1.476)*1.476,left=u<(q.lo+q.hi)*.5
       for(const j of [a,b,d]){
         const [U,V]=q.local(p[j*3],p[j*3+2])
         uv.array[2*j]=V-center;uv.array[2*j+1]=left?U-q.lo:q.hi-U
         s[j]=12.02;visited.add(j)
       }
       break
     }
   }
 }
 // At confirmed driveway interruptions, only infer where two opposite
 // sidewalk ends still face one another across continuous asphalt. These
 // are search centres in city metres. An unmatched survey pair is skipped.
 const drives=new Map()
 for(const xy of [
   [-1650.98,-11529.55],[-1558,-11523.9],[-1562.6,-11614],[-1650.1,-11516.8],
   [-1726.1,-11558.4],[-1481.45,-11573.7],[14.3,-8142.7],[141.3,-7991.1],
   [-1961.1,-5254.6],[-2111.3,-5393.3],[137.5,-8059.5],[-1940.8,-2986],
   [-2512.5,-12677.6],[406.9,-3709.3],[1842.1,48],[-2006.2,-2912.3],
   [339.2,-627.3],
 ]){
  const id=key(...xy)
  if(!drives.has(id))drives.set(id,[])
  drives.get(id).push(xy)
 }
 // a,b project the flared return onto normalized survey coordinates.
 // On a compact return use the inverse scale when sampling its footprint.
 const site=(r,u,v)=>{
   u*=r.square||1
   return [r.x+r.a*u+r.i*v,r.z+r.b*u+r.j*v]
 }
 const offset=(u,v,r)=>-(r.plaza?lip+.007:lip)*Math.max(0,Math.min(1,(depth-v)/(depth-toe),1+Math.min(v+.095,0)/.165,((r.width||wide)-Math.abs(u))/flare))
 const bed=-.1468
 function cityRamp(x,z,base=0){
   const park=base===-.173||base===-.158
   if(base!==0&&base!==-.19&&base!==.007&&!park)return base
   const list=rampsByTile.get(key(x,z))
   if(list)for(let r of list){
     let a=x-r.x,b=z-r.z
     if(park&&!r.park)continue
     const limit=r.reach||2.68
     if(Math.abs(a)>limit||Math.abs(b)>limit)continue
     const v=a*r.i+b*r.j,u=a*r.a+b*r.b
     if(base===-.19||park){
       if(v>=-.188&&v<=.22&&Math.abs(u)<=(r.width?r.width-flare:half))return bed
       continue
     }
     if(v>-.26&&v<depth){
       if((base===.007)!==!!r.plaza)continue
       let dy=offset(u,v,r)
       if(dy<0)return base+dy
     }
   }
   if(base===-.19){
     const seams=seamsByTile.get(key(x,z))
     if(seams)for(const patch of seams)if(CityGeo.contains(patch,x,z))return -.145
   }
   return base
 }
 cityRamp.version=0
 cityRamp.panels=(x,z)=>rampsByTile.get(key(x,z))
 cityRamp.lip=lip
 cityRamp.toe=toe
 cityRamp.depth=depth
 if(k.shared)k.shared.cityRamp=cityRamp
 if(k.shared)k.shared.streetSetts=coursesByTile
 function fittings(c,sides){
   const ramps=returns?returns(c,panelColour):[],drains=[],lines=returns?[]:c.data.d?.m||[]
   landings(c,ramps)
   // Follow each curb tangent independently. Keep joints at 738 mm
   // spacing and flare only the outer cheeks of a shared landing.
   function broad(x,z,angle,side,modules,plaza=false,shared=false,margin=0){
      const i=side*Math.sin(angle),j=side*Math.cos(angle)
      const width=modules.length*.738+flare+margin
      for(let n=ramps.length-1;n>=0;n--){
         if(Math.hypot(ramps[n].x-x,ramps[n].z-z)<width+.48)ramps.splice(n,1)
      }
      const r={x,z,i,j,a:j,b:-i,width,reach:Math.hypot(width,depth)+.09,style:3,large:true,plaza,shared,palette:panelColour(x+i*.88,z+j*.88)}
      // Only the nearest two pairs receive raised dome geometry.
      // The shader continues the entire field at the identical pitch.
      r.modules=shared?[]:modules.map(n=>({
         x:x+n*1.476*j,z:z-n*1.476*i,a:j,b:-i,i,j,style:3,square:1,plaza,palette:r.palette
      }))
      ramps.push(r)
      return r
   }
   window.PriorityCrossings?.fit(c,broad)
   window.CityDrivePaint?.fit?.(c,broad)
   if(c.x===-640&&c.z===-6880&&metIsland.has(c.data.g)){
     for(const [u,v,m,side] of metArm.ramps)
       broad(...metArm.point(u,v),Math.atan(m),side,[0])
   }
   if(c.x===-640&&c.z===-7360&&mouth86.has(c.data.g)){
     const A=.06274657314
     // Clear the original diagonal ramp before fitting the north
     // edge of the exit. Its flare would meet the next tactile strip.
     const [x,z]=station86(-319.84,-3330.445)
     for(let i=ramps.length-1;i>=0;i--)if(Math.hypot(ramps[i].x-x,ramps[i].z-z)<.65)ramps.splice(i,1)
     broad(...station86(-321.99,-3404.887),A+.04643,-1,[0])
     broad(...station86(-321.99,-3394.822),A+.00336,1,[0])
     broad(...station86(-322.47,-3330.916),A-.26883,-1,[0])
     broad(...station86(-322.47,-3320.434),A-.34976,1,[0],true)
   }
   const mid=c.z===-3840&&mid42[c.x]
   if(mid)for(const [x,z,angle,side] of mid.curbs)broad(x,z,angle,side,mid.modules)
   if(c.x===-160&&c.z===-4000){
     broad(-145.448876,-3840.628107,.06274657,-1,[-2,-1,0,1,2])
     broad(-77.811249,-3844.702370,.06274657,-1,[-1,0,1])
   }
   if(c.x===-160&&c.z===-3840){
     broad(-144.346201,-3823.077713,.06274657,1,[-2,-1,0,1,2])
     broad(-77.850710,-3827.309668,.06274657,1,[-2,-1,0,1,2])
   }
   if(c.x===320&&c.z===960){
      // Centre Street in front of the Brooklyn Bridge. The eastern
      // curb bends through the crossing. Fit its central tangent,
      // leaving the signal pole and the bollards on flat pavement.
      broad(355.74113,1111.45144,1.28327,-1,[-1,0,1])
      const x=365.58303,z=1113.85015,i=Math.sin(1.81831),j=Math.cos(1.81831),size=1.239
      for(let n=ramps.length-1;n>=0;n--){
         if(Math.hypot(ramps[n].x-x,ramps[n].z-z)<2.25)ramps.splice(n,1)
      }
      ramps.push({x,z,i,j,a:j/size,b:-i/size,square:size*size,style:2,palette:panelColour(x+i*.88,z+j*.88)})
      // Companion cycle returns are plain and extend the full usable
      // cycle-box width, leaving the adjacent warning fields untouched.
      for(const [x,z,angle,sign] of [[357.06002,1106.44125,1.34353,-1],[366.00711,1108.62188,1.34118,1]]){
         const i=sign*Math.sin(angle),j=sign*Math.cos(angle)
         ramps.push({x,z,i,j,a:j,b:-i,width:2.035,reach:2.88,plain:true})
      }
   }
   const drive=drives.get(key(c.x,c.z))
   // The single broad apparatus driveway at Ladder 8, North Moore.
   // Project the centre of the bay onto the unbroken curb survey. Keep
   // the same flared sidewalk mesh and collision profile as a corner
   // ramp, without a pedestrian tactile panel across the truck lane.
   if(c.x===-320&&c.z===480){
     const [,p,,edges]=sides,X=-198.10,Z=513.31,scale=2.527
     for(let i=0;i<edges.length;i+=2){
       const j=edges[i]*2,t=edges[i+1]*2
       const x=c.x+p[j]*.01,z=c.z+p[j+1]*.01
       const u=(p[t]-p[j])*.01,v=(p[t+1]-p[j+1])*.01,len=Math.hypot(u,v)
       if(len<7.61)continue
       const dx=u/len,dz=v/len,along=(X-x)*dx+(Z-z)*dz
       if(along<3.76||along>len-3.76||Math.abs((Z-z)*dx-(X-x)*dz)>.085)continue
       const sign=dx<0?-1:1
       ramps.push({x:x+dx*along,z:z+dz*along,a:dx/scale,b:dz/scale,i:-dz*sign,j:dx*sign,
         square:scale*scale,reach:4.21,plain:true})
       break
     }
   }
   const seam=(c.z===-8480||c.z===-8640)&&(c.x===160||c.x===320)
   if(!lines.length&&!drive&&!seam){
     inlets?.(c,drains,ramps)
     return {ramps,drains}
   }
   const [,p,,edges]=sides,{abs,min,max,hypot}=Math
   const layer=c.data.g.find(g=>g[0]===0)
   if(!layer)return {ramps,drains}
   // Test a point against one surface only. Reject candidates at the
   // tile boundary so their grade cannot tear across an unloaded tile.
   function inLayer(surface,x,z){
     x=(x-c.x)*100;z=(z-c.z)*100
     if(x<3||z<3||x>15997||z>15997)return false
     const [,p,I]=surface
     for(let n=0;n<I.length;n+=3){
       const a=2*I[n],b=2*I[n+1],d=2*I[n+2]
       if((p[b]-p[a])*(z-p[a+1])>(p[b+1]-p[a+1])*(x-p[a]))continue
       if((p[d]-p[b])*(z-p[b+1])>(p[d+1]-p[b+1])*(x-p[b]))continue
       if((p[a]-p[d])*(z-p[d+1])>(p[a+1]-p[d+1])*(x-p[d]))continue
       return true
     }
     return false
   }
   const fixtures=[...c.data.d?.f||[],...c.data.d?.t||[]]
   function fit(r){
     const [x,z]=site(r,0,depth*.5)
     if(ramps.some(t=>hypot(t.x+depth*.5*t.i-x,t.z+depth*.5*t.j-z)<3.68))return false
     for(let u of [-wide,wide]){
       const [X,Z]=site(r,u,-.26)
       if(abs(X-c.x-80)>79.98||abs(Z-c.z-80)>79.98)return false
     }
     for(let j=0;j<fixtures.length;j++){
       let q=fixtures[j],X=q[0]-x,Z=q[1]-z
       if(abs(X)>3||abs(Z)>3)continue
       // Keep the surveyed trunk radius plus shoulder at the narrowest
       // carriage gates. Tree-bed placement later checks this grading.
       const reach=typeof q[2]==='number'?(r.plain?min(.61,.19+q[2]*.5):.61):.33
       if(abs(X*r.a+Z*r.b)<.87+reach&&abs(X*r.i+Z*r.j)<.82+reach)return false
     }
     if(r.square){
       // Raised islands, park surfacing or overlaid paving take precedence
       // over the base sidewalk. Never cut only the hidden lower surface.
       for(const g of c.data.g)if(g[0]>=5&&g[0]!==6&&g[0]!==10){
         for(const u of [0,-.76,.76,-1.44,1.44])for(const v of [.011,.17,.66,1.16,1.86]){
           if(inLayer(g,...site(r,u,v)))return false
         }
       }
       for(const u of [0,-.75,.75]){
         if(!inLayer(sides,...site(r,u,.036))||inLayer(sides,...site(r,u,-.074)))return false
       }
       // Clear the top landing beyond the grade break as well.
       for(const u of [0,-.74,.74])if(!inLayer(sides,...site(r,u,2.19)))return false
     }
     for(let u of [0,-.76,.76,-1.47,1.47]){
       if(!inLayer(sides,...site(r,u,abs(u)>1?.61:.191))||!inLayer(sides,...site(r,u,1.864)))return false
       if(!inLayer(layer,...site(r,u,-.177)))return false
     }
     return true
   }
   const segments=[]
   for(let j=0;j<edges.length;j+=2){
     let a=edges[j]*2,b=edges[j+1]*2
     let x=c.x+p[a]*.01,z=c.z+p[a+1]*.01,u=(p[b]-p[a])*.01,v=(p[b+1]-p[a+1])*.01
     let len=Math.sqrt(u*u+v*v)
     if(len>.47)segments.push({x,z,a:u/len,b:v/len,len})
   }
   const missed=[]
   for(const [x,z,type,ang,L,W,skew] of lines){
     if(type!==0)continue
     const dx=Math.sin(ang*.0001),dz=-Math.cos(ang*.0001)
     for(let sign of [-1,1]){
       const X=x+sign*W*.005*(dx*skew*.01-dz),Z=z+sign*W*.005*(dz*skew*.01+dx)
       let best=null,score=5.38
       for(let s of segments){
         const {a,b}=s,cos=(a*dx+b*dz)*sign
         if(abs(cos)<.641)continue
         const i=cos>0?-b:b,j=cos>0?a:-a
         const side=(X-s.x)*a+(Z-s.z)*b,d=(s.x-X)*i+(s.z-Z)*j
         if(d<-.26||d>3.95||side< -1.55||side>s.len+1.55)continue
         const reach=min(1.52,s.len*.47),u=max(reach,min(s.len-reach,side)),swing=abs(u-side)
         const q=abs(d)+swing*.8+(1-abs(cos))*3.4
         if(swing>1.83||q-.72>=score)continue
         for(let shift of [0,-.68,.68,-1.22,1.22]){
           const m=u+shift,e=abs(m-side),cost=q-swing*.8+e*.8+abs(shift)*.24
           if(m<.06||m>s.len-.06||e>1.83||cost>=score)continue
           const r={x:s.x+a*m,z:s.z+b*m,a,b,i,j}
           if(!fit(r))continue
           best=r;score=cost
         }
       }
       if(best)ramps.push(best)
       else if(W>240&&L>=315)missed.push([X,Z,dx,dz,sign,L*.005])
     }
   }
   function compact(s,m,i,j,plain=false){
     const width=.855 // 1.26 m clear tread plus two 64 cm flares
     return {x:s.x+s.a*m,z:s.z+s.b*m,a:s.a/width,b:s.b/width,i,j,square:width*width,plain}
   }
   // Resolve only missed endpoints after trying every normal-width ramp.
   // A shifted landing may clear a pole at the corner. Retain a full metre
   // of overlap with the painted crossing at the *actual* curb.
   for(const [X,Z,dx,dz,sign,band] of missed){
     let best=null,score=4.7
     if(ramps.some(r=>hypot(r.x-X,r.z-Z)<2.35))continue
     for(const s of segments){
       const {a,b}=s,cos=(a*dx+b*dz)*sign
       if(abs(cos)<.853||s.len<1.52)continue
       const i=cos>0?-b:b,j=cos>0?a:-a
       const side=(X-s.x)*a+(Z-s.z)*b,d=(s.x-X)*i+(s.z-Z)*j
       if(d<-.16||d>2.76||side< -2.18||side>s.len+2.18)continue
       for(const shift of [0,-.36,.36,-.81,.81,-1.28,1.28,-1.64,1.64,-2,2]){
         const m=max(.71,min(s.len-.71,side+shift))
         const r=compact(s,m,i,j)
         const drift=abs((r.x-X)*dx+(r.z-Z)*dz)
         const cost=abs(d)+drift+3*(1-abs(cos))
         if(cost>=score||drift>band-.40||!fit(r))continue
         best=r;score=cost
       }
     }
     if(best)ramps.push(best)
   }
   if(drive)for(const [X,Z] of drive){
     const ends=[]
     for(const s of segments){
       const {a,b,len}=s
       if(len<2.59||len>7.55)continue
       const along=(X-s.x)*a+(Z-s.z)*b,across=(Z-s.z)*a-(X-s.x)*b
       if(abs(across)<2||abs(across)>7.68||along<-.22||along>len+.22)continue
       const i=across>0?b:-b,j=across>0?-a:a
       for(const shift of [0,-.48,.48,-.91,.91]){
         const m=max(1.29,min(len-1.29,along+shift))
         const r=compact(s,m,i,j,true)
         if(ends.some(t=>hypot(t.x-r.x,t.z-r.z)<.09)||!fit(r))continue
         ends.push(r)
       }
     }
     let pair=null,score=3.6
     for(const a of ends)for(const b of ends){
       if(a===b||a.i*b.i+a.j*b.j>-.973)continue
       const x=b.x-a.x,z=b.z-a.z,d=hypot(x,z)
       if(d<4.1||d>14.6||x*a.i+z*a.j>-.976*d||x*b.i+z*b.j<.976*d)continue
       const f=hypot((a.x+b.x)*.5-X,(a.z+b.z)*.5-Z)+abs(x*a.j-z*a.i)+abs(x*b.j-z*b.i)
       if(f>score)continue
       let ok=true
       for(let j=1;ok&&j<=9;j++)for(const u of [0,-.51,.51]){
         const U=a.x+x*j*.1+z*u/d,V=a.z+z*j*.1-x*u/d
         if(!inLayer(layer,U,V)||inLayer(sides,U,V)){ok=false;break}
       }
       if(ok){pair=[a,b];score=f}
     }
     if(pair)ramps.push(...pair)
   }
   // East 99th at the Washington Houses drive. Both surveyed returns
   // straddle a tile join, and the two ends of the drive belong to
   // different columns. Derive the same plane on either side even when
   // the neighbouring cell has not been streamed yet. Both surfaces here
   // share an exact perimeter, so no asphalt seam panel is necessary.
   if(seam){
     const [x,v,w,h,s]=c.x===160?[315.44,.84,-.22,2.98,-1]:[329.37,.38,-.31,2.29,1]
     const a=w/hypot(w,h),b=h/hypot(w,h)
     const joins=segments.some(t=>abs(t.a*b-t.b*a)<.007&&
       (hypot(t.x-x,t.z+8480)<.014||hypot(t.x+t.a*t.len-x,t.z+t.b*t.len+8480)<.014))
     if(joins){
       const r=compact({x,z:-8480,a,b},v/b,b*s,-a*s,true)
       r.shared=true
       ramps.push(r)
     }
   }
   if(inlets){
     inlets(c,drains,ramps)
     return {ramps,drains}
   }
   // Optional offline fallback for builds without the survey.
   for(const s of segments){
     if(s.len<9.5)continue
     const {x,z,a,b}=s
     let u=(.19+.62*(.5+.5*Math.sin(x*133+z*17)))*s.len
     const r={x:x+u*a,z:z+u*b,a,b,i:-b,j:a}
     if(!inLayer(sides,...site(r,0,.15))){r.i=b;r.j=-a}
     if(!inLayer(sides,...site(r,0,.15)))continue
     const [X,Z]=site(r,0,-.36)
     if(!inLayer(layer,X,Z)||ramps.some(t=>hypot(t.x-X,t.z-Z)<2.45)||
        drains.some(t=>hypot(t.x-X,t.z-Z)<26))continue
     if(lines.some(([x,z,type,ang,L,W])=>{
       const dx=Math.sin(ang*.0001),dz=-Math.cos(ang*.0001)
       return abs((x-X)*dx+(z-Z)*dz)<L*.005+1&&abs((x-X)*dz-(z-Z)*dx)<W*.005+.82
     }))continue
     if(![-.48,.48].every(u=>inLayer(layer,...site(r,u,-.08))&&inLayer(layer,...site(r,u,-.65))))continue
     r.x=X;r.z=Z;drains.push(r)
   }
   return {ramps,drains}
 }
 // Independently rounded vertices on opposite sides of a long road cut
 // can leave centimetre-wide openings at T junctions. Only bridge pairs
 // of facing, nearly parallel exterior edges above exposed background.
 function roadSeams(c){
   const road=c.data.g.find(q=>q[0]===0)
   if(!road)return
   const [,p,I]=road,n=p.length/2
   const outside=new Map()
   function add(a,b){
     if(!outside.delete(b*n+a))outside.set(a*n+b,1)
   }
   for(let i=0;i<I.length;i+=3){
     add(I[i],I[i+1]);add(I[i+1],I[i+2]);add(I[i+2],I[i])
   }
   const edges=[]
   for(let index of outside.keys()){
     const i=2*Math.floor(index/n),j=(index%n)*2
     const x=p[i],z=p[i+1],u=p[j],v=p[j+1]
     if(x===u&&(x===0||x===16000)||z===v&&(z===0||z===16000))continue
     const dx=u-x,dz=v-z,len=Math.sqrt(dx*dx+dz*dz)
     if(len<25)continue
     edges.push({x,z,u,v,len,a:dx/len,b:dz/len,left:Math.min(x,u),right:Math.max(x,u),
                 top:Math.min(z,v),bottom:Math.max(z,v)})
   }
   edges.sort((e,f)=>e.left-f.left)
   let seams
   for(let i=0;i<edges.length;i++){
     const e=edges[i],{x,z,len,a,b}=e
     for(let j=i+1;j<edges.length;j++){
       const f=edges[j]
       if(f.left>e.right+5)break
       if(f.top>e.bottom+5||e.top>f.bottom+5||a*f.a+b*f.b>-.9995)continue
       const from=(f.u-x)*a+(f.v-z)*b,to=(f.x-x)*a+(f.z-z)*b
       let lo=Math.max(0,from),hi=Math.min(len,to)
       if(hi-lo<21)continue
       const start=(f.v-z)*a-(f.u-x)*b,rate=(b*f.a-a*f.b)*f.len/(to-from)
       let l=start+(lo-from)*rate,h=start+(hi-from)*rate
       if(Math.max(l,h)<.055||Math.max(l,h)>4.24||Math.min(l,h)<-4.24)continue
       if(l<0){lo-=l/rate;l=0}
       if(h<0){hi-=h/rate;h=0}
       if(hi-lo<21)continue
       const meter=(lo+hi)*.5,gap=(l+h)*.25
       const surface=c.groundAt??=CityGeometry.surfaceGrid(c.data.g)
       if(surface(x+a*meter-b*gap,z+b*meter+a*gap)!==-.19)continue
       const open=f=>{
         const t=lo+(hi-lo)*f,d=.5*((1-f)*l+f*h)
         return surface(x+a*t-b*d,z+b*t+a*d)===-.19
       }
       if(!open(.01)||!open(.18)||!open(.35)||!open(.52)||!open(.69)||!open(.86)||!open(.99))continue
       const point=(t,d)=>[c.x+(x+t*a-d*b)*.01,c.z+(z+t*b+d*a)*.01]
       const poly=[point(lo,0)]
       if(l>0)poly.push(point(lo,l))
       if(h>0)poly.push(point(hi,h))
       poly.push(point(hi,0))
       if(!seams)seams=[]
       seams.push(poly)
     }
   }
   return seams
 }
 let curbWork
 // Clip the existing survey triangles in place before the first GPU
 // upload. No extra draw call, coplanar overlay or hidden full-height curb.
 function* carve(geo,ramps,drains,seams,grates=[],clock){
   if(!ramps.length&&!drains.length&&!seams&&!grates.length)return
   const {position,normal,surface}=geo.attributes
   const p=position.array,n=normal.array,s=surface.array,I=geo.index.array
   const count=position.count,h=k.height||(()=>0)
   // Survey records come from several sources. Give the tight clipping
   // loops one shape for every projection and retain their exact axes.
   const frame=r=>({
     x:r.x,z:r.z,a:r.a,b:r.b,i:r.i,j:r.j,width:r.width||0,plaza:!!r.plaza,square:r.square||1,
     reach:r.reach||0,plain:!!r.plain,apron:!!r.apron,shared:!!r.shared,style:r.style,
     palette:r.palette,modules:r.modules,u:r.u||0,v:r.v||0,kind:r.kind||0,x0:r.x0||0,x1:r.x1||0,z0:r.z0||0,z1:r.z1||0
   })
   ramps=ramps.map(frame);grates=grates.map(frame);drains=drains.map(frame)
   // Only the additional vertices and revised triangle list need staging.
   // Keep the clipping calculation in doubles until the GPU attributes are
   // written. Do not build large JS number arrays on each streamed block.
   let {xyz,norm,uv,type,idx,points=[],sides=[]}=curbWork||{},added=0,items=0
   curbWork=null
   function grow(src,length){
     const out=new Float32Array(length)
     if(src)out.set(src)
     return out
   }
   function reserve(size){
     xyz=grow(xyz,3*size);norm=grow(norm,3*size);uv=grow(uv,2*size);type=grow(type,size)
   }
   if(!type){reserve(1024);idx=new Uint32Array(8192)}
   function tri(a,b,c){
     if(items+3>idx.length){
       const out=new Uint32Array(idx.length*2)
       out.set(idx);idx=out
     }
     idx[items++]=a;idx[items++]=b;idx[items++]=c
   }
   function retain(keep){
     for(let i=0;i<keep.length;i+=3)tri(keep[i],keep[i+1],keep[i+2])
   }
   function emit(poly,r,kind,nx,ny,nz,size=poly.length){
     const start=count+added
     const tag=kind===23?23+.01*r.width:kind===12&&r.style!=null?12+.01*((r.modules?8*(r.modules.length-1):1+r.style)+4*r.palette):kind
     for(let i=0;i<size;i++){
       const p=poly[i],x=p[0],y=p[1],z=p[2]
       if(added===type.length)reserve(added*2)
       const j=added*3,t=added*2
       let u=x,v=z
       if(r){
         u=(x-r.x)*r.a+(z-r.z)*r.b
         v=(x-r.x)*r.i+(z-r.z)*r.j
       }
       xyz[j]=x;xyz[j+1]=y+(r&&(kind<13||kind===23)?offset(u,v,r):0);xyz[j+2]=z
       norm[j]=nx;norm[j+1]=ny;norm[j+2]=nz
       if(kind<12){uv[t]=x;uv[t+1]=z}
       // Store dimensions in the whole part, local UV in a padded fraction.
       else if(kind===22||kind===24||kind===25){uv[t]=Math.round(r.u*20)+.5+.45*u/r.u;uv[t+1]=Math.round(r.v*100)+.5+.45*v/r.v}
       else {uv[t]=u;uv[t+1]=v}
       type[added++]=tag
       if(i>=2){
         // North of Harlem, Float32 world Z resolves to about 2 mm.
         // Cull sub-precision slivers before uploading the index list.
         if(kind!==11){
           const a=(start-count)*3,b=a+(i-1)*3
           const X=xyz[a],Z=xyz[a+2]
           if((xyz[b+2]-Z)*(xyz[j]-X)<=(xyz[b]-X)*(xyz[j+2]-Z))continue
         }
         tri(start,start+i-1,start+i)
         if(kind===11)tri(start+i,start+i-1,start)
       }
     }
   }
   // One original survey triangle (or skirt) owns its clip vertices
   // until both sides of every cut have been emitted. No point escapes
   // into a retained mesh. Keep intersections in double precision.
   let tip=0,rings=0
   // A ring's count excludes spare slots. Both split results are
   // captured by the caller before it recurses into either side.
   const pair=[null,null],empty={count:0},deltas=[]
   function point(x,y,z){
     const index=tip++,v=points[index]
     if(!v)return points[index]=[x,y,z]
     v[0]=x;v[1]=y;v[2]=z
     return v
   }
   function ring(){
     const v=sides[rings]||(sides[rings]=[])
     rings++
     return v
   }
   function origin(a,b,c,d){
     tip=0;rings=0
     const v=ring()
     v[0]=pt(a);v[1]=pt(b);v[2]=pt(c)
     if(d!==undefined)v[3]=pt(d)
     v.count=d===undefined?3:4
     return v
   }
   function split(poly,r,a,b,d){
     const w=a*r.a+b*r.i,t=a*r.b+b*r.j
     let lo=Infinity,hi=-Infinity
     for(let i=0;i<poly.count;i++){
       const p=poly[i],s=(p[0]-r.x)*w+(p[2]-r.z)*t+d
       deltas[i]=s
       lo=Math.min(lo,s);hi=Math.max(hi,s)
     }
     // Most half-planes do not cut this polygon. Preserve exact zeros
     // on both sides unless the whole face lies in the clipping plane.
     if(lo>0||lo===0&&hi===0){pair[0]=poly;pair[1]=empty;return pair}
     if(hi<0){pair[0]=empty;pair[1]=poly;return pair}
     const left=ring(),right=ring()
     let q=poly[poly.count-1],old=deltas[poly.count-1],l=0,h=0
     for(let i=0;i<poly.count;i++){
       const p=poly[i],dist=deltas[i]
       if(dist*old<0){
         const f=old/(old-dist)
         const cut=point(q[0]+(p[0]-q[0])*f,q[1]+(p[1]-q[1])*f,q[2]+(p[2]-q[2])*f)
         left[l++]=cut;right[h++]=cut
       }
       if(dist>=0)left[l++]=p
       if(dist<=0)right[h++]=p
       old=dist;q=p
     }
     left.count=l;right.count=h
     pair[0]=left;pair[1]=right
     return pair
   }
   // Replace only flat flags left after cutting the pedestrian ramps.
   // The ironwork inherits the actual relief, without an offset decal,
   // a second depth layer or an additional draw per block.
   function gradeGrate(poly,start,id,keep){
     const j=id*3,nx=n[j],ny=n[j+1],nz=n[j+2]
     for(let i=start;i<grates.length;i++){
       const r=grates[i]
       let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
       for(let t=0;t<poly.count;t++){
         const x=poly[t][0]-r.x,z=poly[t][2]-r.z
         const u=x*r.a+z*r.b,v=x*r.i+z*r.j
         a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)
       }
       if(a>=r.u||b<=-r.u||c>=r.v||d<=-r.v)continue
       for(let k=0;k<4;k++){
         const axis=box[k]
         const [inside,out]=split(poly,r,axis[0],axis[1],k<2?r.u:r.v)
         if(out.count>=3)gradeGrate(out,i+1,id)
         if(inside.count<3)return
         poly=inside
       }
       emit(poly,r,r.kind||22,nx,ny,nz,poly.count)
       return
     }
     if(keep){retain(keep);return}
     emit(poly,null,1,nx,ny,nz,poly.count)
   }
   function cutGrate(a,b,d,A,B,C){
     const x=Math.min(p[a],p[b],p[d]),X=Math.max(p[a],p[b],p[d])
     const z=Math.min(p[a+2],p[b+2],p[d+2]),Z=Math.max(p[a+2],p[b+2],p[d+2])
     for(let i=0;i<grates.length;i++){
       const r=grates[i]
       if(r.x1<=x||r.x0>=X||r.z1<=z||r.z0>=Z)continue
       gradeGrate(origin(a,b,d),i,A,[A,B,C])
       return true
     }
     return false
   }
   const box=[[1,0,0],[-1,0,0],[0,1,.26],[0,-1,depth]]
   function shape(poly,r,wall,nx,ny,nz,c,d,throat){
     function face(q,u,v){
       if(q.count<3)return
       if(wall){emit(q,r,11,nx,0,nz,q.count);return}
       const x=nx-ny*(u*r.a+v*r.i),z=nz-ny*(u*r.b+v*r.j)
       const f=1/Math.sqrt(x*x+ny*ny+z*z)
       emit(q,r,r.apron?23:r.plain?1:12,x*f,ny*f,z*f,q.count)
     }
     function wings(q,m,b){
       if(q.count<3)return
       const [center,left]=split(q,r,1,m,b)
       face(left,-lip/flare,0)
       if(center.count<3)return
       const [ramp,right]=split(center,r,-1,m,b)
       face(right,lip/flare,0)
       face(ramp,0,m*lip/flare)
     }
     // The first 130 mm are the nearly flush kerb nose. A tangent
     // landing on two survey chords still meets both edges without
     // projecting a wedge or a 15–20 mm step into the toe. The
     // remaining nominal central run rises 141.5 mm over 1700 mm.
     const grade=flare/(depth-toe)
     if(c<toe&&d>toe){
       let [slope,foot]=split(poly,r,0,1,-toe)
       wings(slope,grade,throat-grade*toe)
       poly=foot
     }else if(c>=toe){wings(poly,grade,throat-grade*toe);return}
     // Where a curb bows out, feather the last centimetres into
     // the road, keeping a continuous transition at oblique corners.
     if(c<-.095&&poly.count>=3){
       const [flat,foot]=split(poly,r,0,1,.095)
       wings(foot,-flare/.165,throat-.095*flare/.165)
       poly=flat
     }
     wings(poly,0,throat)
   }
   function carveRegion(poly,start,id,keep){
     if(poly.count<3)return
     const j=id*3,wall=s[id]===11
     const nx=n[j],ny=n[j+1],nz=n[j+2]
     for(let i=start;i<ramps.length;i++){
       const r=ramps[i]
       if(!wall&&(s[id]===5)!==!!r.plaza)continue
       let a=Infinity,b=-Infinity,c=Infinity,d=-Infinity
       for(let t=0;t<poly.count;t++){
         const x=poly[t][0]-r.x,z=poly[t][2]-r.z
         const u=x*r.a+z*r.b,v=x*r.i+z*r.j
         a=Math.min(a,u);b=Math.max(b,u);c=Math.min(c,v);d=Math.max(d,v)
       }
       const total=r.width||wide,throat=r.width?total-flare:half
       if(a>=total||b<=-total||c>=depth||d<=-.26)continue
       for(let j=0;j<4;j++){
         const axis=box[j]
         const [inside,out]=split(poly,r,axis[0],axis[1],j<2?total:axis[2])
         if(out.count>=3)carveRegion(out,i+1,id)
         if(inside.count<3)return
         poly=inside
       }
       shape(poly,r,wall,nx,ny,nz,c,d,throat)
       return
     }
     if(!wall&&s[id]===1&&grates.length){gradeGrate(poly,0,id,keep);return}
     if(keep)retain(keep)
     else emit(poly,null,s[id],nx,ny,nz,poly.count)
   }
   const pt=i=>point(p[i],p[i+1],p[i+2])
   const reach=ramps.reduce((v,r)=>Math.max(v,r.reach||0),2.68)
   const plazas=ramps.some(r=>r.plaza)
   function cutRange(start,end){
     let j=start
     for(;j<end;j+=3){
       const A=I[j],B=I[j+1],C=I[j+2],a=A*3,b=B*3,d=C*3
       if(ramps.length&&(s[A]===1||plazas&&s[A]===5||s[A]===11&&n[a+1]===0)){
         const x=Math.min(p[a],p[b],p[d])-reach,X=Math.max(p[a],p[b],p[d])+reach
         const z=Math.min(p[a+2],p[b+2],p[d+2])-reach,Z=Math.max(p[a+2],p[b+2],p[d+2])+reach
         let i=0
         while(i<ramps.length){
           const r=ramps[i]
           if(r.x>=x&&r.x<=X&&r.z>=z&&r.z<=Z)break
           i++
         }
         if(i<ramps.length){
           // Other survey layers also have skirts. Only the sidewalk
           // returns start exactly at grade and extend 240–245 mm below.
           const y=s[A]===1?0:p[a+1]-h(p[a],p[a+2])
           if(Math.abs(y)<.003||Math.abs(y+.2425)<.006||plazas&&(Math.abs(y-.007)<.003||Math.abs(y+.233)<.003)){
             // The compiler emits four skirt vertices, then both winding
             // orders. Split that quad once rather than four triangles.
             if(s[A]===11&&B===A+1&&C===A+2&&I[j+4]===A+3&&I[j+11]===B){
               carveRegion(origin(a,b,b+6,d),i,A,I.subarray(j,j+12));j+=9
             }else carveRegion(origin(a,b,d),i,A,[A,B,C])
             continue
           }
         }else if(s[A]===11&&B===A+1&&C===A+2&&I[j+4]===A+3&&I[j+11]===B){
           // All four skirt faces have the same x/z bounds. If no fitting
           // reached one, skip the three repeat searches on the reverse faces.
           for(let t=0;t<12;t+=3)tri(I[j+t],I[j+t+1],I[j+t+2])
           j+=9
           continue
         }
       }
       if(s[A]===1&&grates.length&&cutGrate(a,b,d,A,B,C))continue
       tri(A,B,C)
     }
     // A complete skirt can extend beyond the requested range.
     return j
   }
   if(!clock)cutRange(0,I.length)
   else for(let j=0;j<I.length;){
     j=cutRange(j,Math.min(I.length,j+1152))
     if(performance.now()-clock.start>=.63){yield;clock.start=performance.now()}
   }
   function panel(r,width,front,back,y,kind){
     const corners=[site(r,-width,front),site(r,-width,back),site(r,width,back),site(r,width,front)]
     if(r.a*r.j<r.b*r.i)corners.reverse()
     const draw=q=>emit(q.map(([x,z])=>[x,h(x,z)+y,z]),kind===0?null:r,kind,0,1,0)
     if(h.polygon)h.polygon(corners,draw)
     else draw(corners)
   }
   // Street and sidewalk surveys can leave a few centimetres of
   // bare ground at the seam. Return the asphalt under the curb.
   for(const r of ramps)if(!r.shared)panel(r,r.width?r.width-flare:half,-.188,.22,bed,0)
   for(const r of drains)panel(r,.441,-.289,.289,-.1415,13)
   if(seams){
     function close(poly){
       const q=poly.map(([x,z])=>[x,h(x,z)-.145,z])
       const [x,y,z]=q[0]
       for(let i=2;i<q.length;i++){
         const [a,b,c]=q[i-1],[u,v,w]=q[i]
         const nx=(b-y)*(w-z)-(c-z)*(v-y),ny=(c-z)*(u-x)-(a-x)*(w-z),nz=(a-x)*(v-y)-(b-y)*(u-x)
         if(ny<1e-10)continue
         const f=1/Math.sqrt(nx*nx+ny*ny+nz*nz)
         emit(q,null,0,nx*f,ny*f,nz*f)
         break
       }
     }
     for(const patch of seams)if(h.polygon)h.polygon(patch,close);else close(patch)
   }
   if(added)for(const [name,data] of [['position',xyz],['normal',norm],['uv',uv],['surface',type]]){
     const {array,itemSize}=geo.attributes[name]
     const out=new Float32Array(array.length+added*itemSize)
     out.set(array);out.set(data.subarray(0,added*itemSize),array.length)
     geo.setAttribute(name,new T.BufferAttribute(out,itemSize))
   }
   const index=count+added>65535?idx.slice(0,items):new Uint16Array(idx.subarray(0,items))
   geo.setIndex(new T.BufferAttribute(index,1))
   if(type.length<=16384&&idx.length<=131072){
     curbWork={xyz,norm,uv,type,idx}
     if(points.length<=256&&sides.length<=512){curbWork.points=points;curbWork.sides=sides}
   }
 }
 // The ground compiler keeps actual sidewalk perimeters in g[].sides.
 // Bin their nearest line into a tiny metric field. Each fragment can then
 // evaluate the distance across its cell instead of blurring a narrow curb
 // over metres. Local cut triangles use separate material IDs 12 and 13.
 // A long jump can unload the last instance of the ground program
 // before the first cell at the destination exists. Retain one reference
 // to the compiled material. The tile atlas still leaves the GPU immediately.
 let warmGround
 const active=new Set(),N=128,mpp=160/N
 const noSurvey=new T.Vector4(0,0,.998027,.062791)
 // 64 x 64 guide cells packed below the curb field. Project from the
 // cell centre onto an actual vehicle lane in the fragment shader. An
 // affine distance preserves the narrow tyre paths at low resolution.
 const laneSize=64,laneScale=160/laneSize,rows=N+(laneSize*laneSize)/N+12
 // One 5 m cell can carry the frame of a drain across road, upright curb
 // and top lip. Eight extra rows in the existing atlas, 4 KiB per tile.
 // Occupied or ambiguous cells keep the original horizontal casting.
 function inletFrames(c,field,drains,geo,sides){
   // The curb walls can use the duplicated UV channel for local depth.
   // This lets stone, wheel rub and splash marks continue down a slope
   // even on a block without an inlet casting.
   const {position,uv,surface}=geo.attributes,p=position.array,s=surface.array
   const h=k.height
   for(let i=0;i<s.length;i++)if(s[i]===11){
     const j=i*3
     uv.array[2*i]=p[j+1]-(h?h(p[j],p[j+2]):0)
   }
   if(!drains.length)return
   c.inletFrames=drains
   const start=160*N
   const [,points,,edges]=sides
   const samples=[-.471,-.285,0,.285,.471]
   // A grate can fit the road while the curb behind it turns a corner.
   // Require a compatible upright edge along the full casting width.
   function supported(r,x,z){
     let ok=0
     for(let j=0;j<edges.length;j+=2){
       const a=2*edges[j],b=2*edges[j+1]
       const dx=points[a]*.01-x,dz=points[a+1]*.01-z
       const ex=points[b]*.01-x,ez=points[b+1]*.01-z
       if(dx>.85&&ex>.85||dx<-.85&&ex<-.85||dz>.85&&ez>.85||dz<-.85&&ez<-.85)continue
       const u=dx*r.a+dz*r.b,v=dx*r.i+dz*r.j
       const du=ex*r.a+ez*r.b-u,dv=ex*r.i+ez*r.j-v
       if(!du)continue
       const aligned=Math.abs(dv)<=.782*Math.abs(du)
       for(let i=0;i<5;i++){
         const t=(samples[i]-u)/du
         if(t<-.0001||t>1.0001)continue
         const distance=v+t*dv
         if(distance<=.15||distance>=.574)continue
         if(distance<=.256||!aligned)return false
         ok|=1<<i
       }
     }
     return ok===31
   }
   for(const r of drains){
     const X=r.x-c.x,Z=r.z-c.z
     if(Math.min(X,Z,160-X,160-Z)<.81||!supported(r,X,Z))continue
     const x0=Math.max(0,Math.floor((X-1.3)/5)),x1=Math.min(31,Math.floor((X+1.3)/5))
     const z0=Math.max(0,Math.floor((Z-1.3)/5)),z1=Math.min(31,Math.floor((Z+1.3)/5))
     let occupied=false
     for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)if(field[(start+i+j*32)*4])occupied=true
     if(occupied)continue
     const turn=Math.round(Math.atan2(-r.i,r.j)*512/Math.PI)&1023
     for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
       const at=(start+i+j*32)*4
       const u=Math.round((X-i*5)*240)+384,v=Math.round((Z-j*5)*240)+384
       field[at]=u>>3;field[at+1]=v>>3
       field[at+2]=(u&7)*32+(v&7)*4+(turn&3);field[at+3]=turn>>2
     }
   }

 }
 const scores=new Float32Array(laneSize*laneSize),best=new Float32Array(N*N)
 function lanes(c,field){
   scores.fill(3.86*3.86)
   const loaded=k.world?.live,i=Math.floor(c.x/160),j=Math.floor(c.z/160)
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const lines=(u===i&&v===j?c:loaded?.get(u+'_'+v))?.data?.d?.v
     if(!lines)continue
     for(const [X,Z,,,,,,path] of lines){
       let a=X-c.x,b=Z-c.z
       for(let n=0;n<path.length;n+=2){
         const x=a,z=b
         a=X-c.x+.1*path[n];b=Z-c.z+.1*path[n+1]
         if(x< -4&&a< -4||x>164&&a>164||z< -4&&b< -4||z>164&&b>164)continue
         const U=a-x,V=b-z,len=Math.sqrt(U*U+V*V)
         if(len<.7)continue
         const dx=U/len,dz=V/len
         const i0=Math.max(0,Math.floor((Math.min(x,a)-4)/laneScale))
         const j0=Math.max(0,Math.floor((Math.min(z,b)-4)/laneScale))
         const i1=Math.min(63,Math.floor((Math.max(x,a)+4)/laneScale))
         const j1=Math.min(63,Math.floor((Math.max(z,b)+4)/laneScale))
         for(let iy=j0;iy<=j1;iy++){
           const t=(iy+.5)*laneScale-z
           for(let ix=i0;ix<=i1;ix++){
             const s=(ix+.5)*laneScale-x,d=t*dx-s*dz
             if(Math.abs(d)>3.86)continue
             const along=s*dx+t*dz,end=Math.max(0,-along,along-len)
             const score=d*d+end*end*1.9,idx=iy*laneSize+ix
             if(score>=scores[idx])continue
             scores[idx]=score
             const p=4*(N*N+idx)
             field[p]=128+Math.round(dx*127)
             field[p+1]=128+Math.round(dz*127)
             const offset=Math.round(1024*d)+4096
             field[p+2]=offset>>5
             field[p+3]=(offset&31)*8+Math.max(0,7-Math.round(2.18*end*end))
           }
         }
       }
     }
   }
   // The traffic stream only needs one spline for many two to five
   // lane roads. Centre the additional rub paths on the actual spans
   // between paint dividers. Carry their tracks beyond the last dash
   // to the stop line and across the zebra, tapering into the junction.
   function press(x,z,dx,dz,length,shift,strength,priority){
     const reach=7.72,half=.5*length+reach
     x-=dz*shift;z+=dx*shift
     const rx=Math.abs(dx)*half+3,rz=Math.abs(dz)*half+3
     if(x+rx<=0||x-rx>=160||z+rz<=0||z-rz>=160)return
     const i0=Math.max(0,Math.floor((x-rx)/laneScale)),i1=Math.min(63,Math.floor((x+rx)/laneScale))
     const j0=Math.max(0,Math.floor((z-rz)/laneScale)),j1=Math.min(63,Math.floor((z+rz)/laneScale))
     const X=128+Math.round(dx*127),Z=128+Math.round(dz*127)
     for(let y=j0;y<=j1;y++){
       const t=(y+.5)*laneScale-z
       for(let ix=i0;ix<=i1;ix++){
         const s=(ix+.5)*laneScale-x,d=t*dx-s*dz
         if(Math.abs(d)>2.27)continue
         const beyond=Math.max(0,Math.abs(s*dx+t*dz)-length*.5)
         if(beyond>=reach+1.)continue
         const end=Math.max(0,beyond-5.4)
         const score=d*d+.16*end*end-priority,idx=y*laneSize+ix
         if(score>=scores[idx])continue
         const fade=Math.round(strength-Math.max(0,beyond-4.82)*1.38)
         if(fade<1)continue
         scores[idx]=score
         const p=4*(N*N+idx),offset=Math.round(1024*d)+4096
         field[p]=X;field[p+1]=Z
         field[p+2]=offset>>5
         field[p+3]=(offset&31)*8+fade
       }
     }
   }
   for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
     const marks=(u===i&&v===j?c:loaded?.get(u+'_'+v))?.data?.d?.m
     if(!marks)continue
     for(let r=0;r<marks.length;r++){
       const m=marks[r],type=m[2]
       if(type!==2&&type!==3&&type!==7&&type!==8)continue
       const X=m[0],Z=m[1],x=X-c.x,z=Z-c.z,L=m[4]*.01
       if(L<6.53||Math.max(Math.abs(x-80),Math.abs(z-80))>L*.5+98)continue
       const dx=Math.sin(m[3]*.0001),dz=-Math.cos(m[3]*.0001)
       // Fifth has two southbound bus lanes at this station. Follow
       // the current configuration, including the retired centre dash.
       if(dz>.99&&X> -490&&X< -335&&Z> -5280&&Z< -3180){
         const t=(X+83.56285855)*.99803207957-(Z+3912.32478862)*.06270540765
         const s=(X+83.56285855)*.06270540765+(Z+3912.32478862)*.99803207957
         if(s> -1361&&s<701){
           if(type===3&&t> -312.35&&t< -311.08)continue
           if(type===7&&t> -316.9&&t< -315.6)press(x,z,dx,dz,L,-3.048,7,3.12)
         }
       }
       if(type===7||type===8){press(x,z,dx,dz,L,0,7,3.12);continue}
       const pitch=type===2?1.739:1.562
       let left=-pitch,right=pitch
       for(let n=0;n<marks.length;n++){
         const b=marks[n]
         if(n===r||b[2]<2||b[2]>8||Math.abs(m[3]-b[3])>58)continue
         if(Math.abs((b[0]-X)*dx+(b[1]-Z)*dz)>1.28)continue
         const d=dx*(b[1]-Z)-dz*(b[0]-X),dist=Math.abs(d)
         if(dist<1.875||dist>4.31)continue
         if(b[2]===2||b[2]===3){
            if(d<0)left=d*.5
            else right=d*.5
         }else if(dist<2.79){
            // A buffered cycleway already owns the outside lane.
            if(d<0)left=0
            else right=0
         }
       }
       if(left)press(x,z,dx,dz,L,left,type===2?6:5,2.54)
       if(right)press(x,z,dx,dz,L,right,type===2?5:6,2.54)
     }
   }
 }
 // Public-facing ironwork on older commercial lots. Keep the surveyed
 // subway gratings first, then test the actual flags, curb return cuts
 // and portals before accepting a flush panel at a frontage. The iron
 // inherits grade and never adds a walk obstacle or a coplanar decal.
 const occupiedCellars=new Set([1007585,1079262])
 for(const [name,o] of Object.entries(window.Landmarks||{})){
    if(/^(marksMiddle|marksEast|avenueA|orchard|mottCanal|mottBayard|miyake|libraryHotel|grandArmy|seaport|broomeEast|broomeWest|mulberryGrand|mulberryCanal|fifthBergdorf|staple|franklin|tribecaWest\d+)$/.test(name)){
       for(const bin of o.bins||[])occupiedCellars.add(+bin)
    }
 }
 function cellarAprons(c,panels,ramps){
    if(!c.data.b?.length||!window.CityGeometry?.surfaceGrid)return
    let measure
    const trees=c.data.d?.t
    const near=(r,x,z,rx,rz)=>Math.abs(r.x-x)<rx&&Math.abs(r.z-z)<rz
    const close=(r,x,z,rx,rz)=>x+rx>r.x0&&x-rx<r.x1&&z+rz>r.z0&&z-rz<r.z1
    const inTile=(x,z,rx,rz)=>Math.abs(x-c.x-80)+rx<79.96&&Math.abs(z-c.z-80)+rz<79.96
    const oldCore=c.z<780&&c.z>=-3300&&c.x>=-1290&&c.x<475
    const max=panels.length+14
    for(let j=0;j<c.data.b.length&&panels.length<max;j++){
      const row=c.data.b[j],yr=row[4],use=row[7]
      if(!yr||yr>1937||row[5]>14||!row[11]?.length)continue
      const bin=row[0]
      // A former warehouse may since have been converted to apartments.
      // Keep cast-iron frontages even after the land-use code changed.
      const iron=oldCore&&yr<=1912&&/cast.?iron/i.test(row[14]||'')
      const restored=bin===1002990 // 20-26 Greene
      if(!iron&&(use<4||use>6))continue
      const loft=iron||oldCore&&yr<=1912&&(row[2]===3||use===6||/Cast.Iron|Loft/.test(row[13]||''))
      const mixed=use!==6&&/^(C7|D7|S[1-9]|K[1-9]|O5)/.test(row[8])
      if(!loft&&!mixed)continue
      // Leave hand-built dock steps and vault-light aprons intact.
      if(occupiedCellars.has(+bin)||row[9]==='15 Mott Street')continue
      const seed=(Math.imul(bin,0x6efda613)+937)>>>0
      const compare=seed>>>24
      if(!restored&&compare>=(iron?176:loft?132:yr<1913?86:55))continue
      const lights=restored||loft&&compare<(iron?149:98)
      const P=row[10],sides=row[11]
      for(let m=0;m<sides.length;m++){
         if(sides[m]<0)continue
         const k0=m*2,k1=(k0+2)%P.length
         const dx=(P[k1]-P[k0])*.01,dz=(P[k1+1]-P[k0+1])*.01
         const l=Math.sqrt(dx*dx+dz*dz)
         if(l<(lights?4.17:5.21))continue
         const X=(P[k0]+P[k1])*.005,Z=(P[k0+1]+P[k1+1])*.005
         const a=dx/l,b=dz/l,i=-b,t=a
         const entry=k.portals?.face?.(bin,X,Z)
         const door=entry?(entry.x-X)*a+(entry.z-Z)*b:0
         const u=restored?2.95:lights?.05*Math.floor(10*Math.min(l-1.37,2.4+1.26*((seed>>5)&3))):.85+.1*((seed>>4)&3)
         const v=restored?.39:lights&&iron?.38+.05*((seed>>8)&3):lights?.51+.09*((seed>>8)&3):.53+.08*((seed>>8)&3)
         const left=l*.5-u-.57
         if(left<.1)continue
         const reach=v+(lights?.709:.591)
         const rx=Math.abs(a)*u+Math.abs(b)*v,rz=Math.abs(b)*u+Math.abs(a)*v
         let made=false
         for(let side=0;side<2;side++){
            const s=left*((seed+side)&1?1:-1)
            if(!lights&&Math.abs(s-door)<u+.79)continue
            const x=X+a*s+i*reach,z=Z+b*s+t*reach
            if(!inTile(x,z,rx,rz)||panels.some(r=>close(r,x,z,rx+.086,rz+.086)))continue
            if(ramps.some(r=>near(r,x,z,rx+Math.max(3.46,r.width||0),rz+Math.max(3.46,r.width||0))))continue
            if(trees?.some(q=>Math.abs(q[0]-x)<rx+.97&&Math.abs(q[1]-z)<rz+.97))continue
            if(k.docks?.blocked?.(x,z,u+.75))continue
            if(!measure)measure=c.groundAt??=window.CityGeometry.surfaceGrid(c.data.g)
            let ok=true
            // Reject warped or steep locations, even where the coarse
            // sidewalk survey itself would cover the complete rectangle.
            if(k.height){
              const h=k.height,base=h(x,z)
              const L=h(x-a*u,z-b*u),R=h(x+a*u,z+b*u)
              const F=h(x+i*v,z+t*v),B=h(x-i*v,z-t*v)
              if(Math.abs(L-R)>.253*u||Math.abs(F-B)>.239*v||
                 Math.abs((L+R)*.5-base)>.026||Math.abs((F+B)*.5-base)>.021)continue
            }
            const n=Math.ceil(u*2/.683)
            for(let j=0;j<=n&&ok;j++){
               const along=(2*j/n-1)*(u+.049)
               for(const d of [-v-.033,0,v+.057,v+(lights?.281:.494)]){
                  const A=x+a*along+i*d,B=z+b*along+t*d
                  if(!inTile(A,B,0,0)||measure((A-c.x)*100,(B-c.z)*100)!==0){
                     ok=false;break
                  }
               }
            }
            if(!ok)continue
            panels.push({x,z,a,b,i,j:t,u,v,x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz,kind:lights?25:24})
            made=true;if(!restored)break
         }
         if(made)break
      }
    }
 }
 // A roadway can meet a plaza or the edge of a park without a curb.
 // The curb survey alone then cannot reject a plate that would straddle
 // two materials. Visit just the rare qualifying reinstatements. Reject
 // the whole plate by reserving its centre in the existing casting mask.
 function maskUnsupportedCuts(c,field){
    const ca=.998027,sa=.062791,inv=1/(ca*ca+sa*sa)
    const X=c.x+80,Z=c.z+80,P=ca*X-sa*Z,Q=sa*X+ca*Z
    const noise=jitter.image.data
    const minI=Math.floor((P-85)/8.56),maxI=Math.floor((P+85)/8.56)
    const minJ=Math.floor((Q-85)/12.82),maxJ=Math.floor((Q+85)/12.82)
    const span=(n,v)=>n*19%1>=.5?-v:v
    let measure=c.groundAt
    for(let j=minJ;j<=maxJ;j++)for(let i=minI;i<=maxI;i++){
       const at=4*((i&255)+256*(j&255))
       // Same seed interval and centre jitter as cpDeck and cpRestore.
       const red=noise[at]/255
       if(red<.675||red>.736||noise[at+3]<.516*255||noise[at+2]<.877*255)continue
       const green=noise[at+1]/255,blue=noise[at+2]/255,alpha=noise[at+3]/255
       const a=.448+1.162*alpha,b=.93+2.417*blue
       const u=green<.42?b:a,v=green<.42?a:b
       const p=(i+.5)*8.56+span(blue,(red-.5)*(8.56-2*u-1.124))
       const q=(j+.5)*12.82+span(alpha,(green-.5)*(12.82-2*v-1.124))
       const x=(ca*p+sa*q)*inv-c.x,z=(ca*q-sa*p)*inv-c.z
       if(Math.max(Math.abs(x-80),Math.abs(z-80))>78.18)continue
       const ix=Math.floor(.8*x),iz=Math.floor(.8*z),site=4*(ix+iz*N)+1
       if(field[site]&1)continue
       if(!measure)measure=c.groundAt??=window.CityGeometry.surfaceGrid(c.data.g)
       let ok=measure(x*100,z*100)===-.145
       for(let s=0;s<16&&ok;s++){
          const angle=s*(Math.PI/8)
          ok=measure(x*100+169*Math.cos(angle),z*100+169*Math.sin(angle))===-.145
       }
       if(!ok){
          field[site]|=1
          // Rounded GPU coordinates can fall either side of the cell.
          const a=x*.8-ix,b=z*.8-iz
          if(a<.012)field[site-4]|=1
          if(a>.988)field[site+4]|=1
          if(b<.012)field[site-4*N]|=1
          if(b>.988)field[site+4*N]|=1
       }
    }
 }
 // Cut only the private survey geometry while a job is pausable. The
 // ground material is wrapped by parkland, so its ordinary synchronous
 // curb pass must still run once the mesh is attached. Defer all shared
 // ramp, inlet, seam and atlas publication to that last pass.
 const preparedCuts=new WeakMap()
 function* cutSurvey(c,geo,clock){
   const sides=c.data?.g?.find(layer=>layer[0]===1)
   const seams=roadSeams(c)
   if(!sides?.[3]?.length){
     if(seams)yield* carve(geo,[],[],seams,[],clock)
     return {sides,seams}
   }
   const {ramps,drains}=fittings(c,sides)
   if(returns)driveways?.(c,ramps)
   const grates=sidewalkGrates?.(c)||[]
   // The 79th and 86th Street transverses have a separate lower bed.
   // Do not rebuild former sidewalk fittings above the new road cut.
   const transverse=c.x< -570&&c.x+160> -1480&&c.z< -6700&&c.z+160> -7400&&window.CityTransverse?.mask
   if(transverse){
      for(const list of [ramps,drains,grates])for(let i=list.length-1;i>=0;i--){
         const r=list[i]
         if(transverse(r.x,r.z))list.splice(i,1)
      }
   }
   cellarAprons(c,grates,ramps)
   yield* carve(geo,ramps,drains,seams,grates,clock)
   return {sides,seams,ramps,drains,grates,transverse}
 }
 function* prepareCuts(c,geo,start){
   const clock={start}
   const survey=yield* cutSurvey(c,geo,clock)
   if(performance.now()-clock.start>=.39)yield
   preparedCuts.set(geo,survey)
 }
 function curbs(c){
   const mesh=c.group.children.find(m=>m.material===materials.mixed)
   if(!mesh)return
   const id=key(c.x,c.z)
   const {sides,seams,ramps,drains,grates,transverse}=preparedCuts.get(mesh.geometry)||cutSurvey(c,mesh.geometry).next().value
   preparedCuts.delete(mesh.geometry)
   if(seams){
     seamsByTile.set(id,seams)
     const release=()=>{
       if(seamsByTile.get(id)===seams)seamsByTile.delete(id)
       mesh.geometry.removeEventListener('dispose',release)
     }
     mesh.geometry.addEventListener('dispose',release)
   }
   if(!sides?.[3]?.length){
     window.CityWestMedians?.paint?.(c,mesh.geometry)
     yards?.add(c,mesh)
     return
   }
   tactilePassage(c,mesh.geometry)
   if(ramps.length){rampsByTile.set(id,ramps);cityRamp.version++}
   const [,p,,edges]=sides,field=new Uint8Array(N*rows*4)
   lanes(c,field)
   addWearing(c,field)
   inletFrames(c,field,drains,mesh.geometry,sides)
   const modes=[0,.062832,.19635,.27489,.76184],votes=[0,0,0,0,0]
   let length=0
   best.fill(2.25)
   for(let j=0;j<edges.length;j+=2){
     const a=edges[j]*2,b=edges[j+1]*2
     const x=p[a]*.01,z=p[a+1]*.01,X=p[b]*.01,Z=p[b+1]*.01
     const u=X-x,v=Z-z,len=Math.sqrt(u*u+v*v)
     if(len<.014)continue
     const dx=u/len,dz=v/len
     if(len>4){
       // Snap the prevailing direction to a shared neighbourhood grid.
       // Short corner chords and driveway splays should not rotate it.
       const angle=Math.atan2(-v,u)
       let m=0,err=1
       for(let i=0;i<modes.length;i++){
         const d=Math.abs(Math.sin((angle-modes[i])*2))
         if(d<err){err=d;m=i}
       }
       if(err<.112)votes[m]+=len
       length+=len
     }
     const i0=Math.max(0,Math.floor((Math.min(x,X)-1.5)/mpp))
     const i1=Math.min(N-1,Math.floor((Math.max(x,X)+1.5)/mpp))
     const j0=Math.max(0,Math.floor((Math.min(z,Z)-1.5)/mpp))
     const j1=Math.min(N-1,Math.floor((Math.max(z,Z)+1.5)/mpp))
     for(let iy=j0;iy<=j1;iy++){
       const q=(iy+.5)*mpp-z
       for(let ix=i0;ix<=i1;ix++){
         const s=(ix+.5)*mpp-x,d=q*dx-s*dz
         if(d>1.5||d< -1.5)continue
         const offset=s*dx+q*dz,end=Math.max(0,-offset,offset-len)
         const dist=d*d+end*end,id=iy*N+ix
         if(dist>=best[id])continue
         // Suppress the old ground-level curb gradient over the cut.
         // A long sidewalk edge can cross both the bridge and its bed.
         if(transverse&&best[id]===2.25&&transverse(c.x+(ix+.5)*mpp,c.z+(iy+.5)*mpp)){
           best[id]=0
           continue
         }
         best[id]=dist
         const t=id*4
         if(end>.136){
           // A hard corner can leave the next cell facing the end of a
           // curb rather than its side. Encode that point in polar form.
           // Extrapolating the line would darken a square of open asphalt.
           const r=Math.sqrt(dist),val=Math.round(r*4096)*4+32768
           const u=s-dx*Math.max(0,Math.min(offset,len))
           const v=q-dz*Math.max(0,Math.min(offset,len))
           field[t]=val>>8;field[t+1]=(val&252)|2
           field[t+2]=Math.round(127*v/r)+128;field[t+3]=Math.round(-127*u/r)+128
         }else{
           const val=Math.round(d*4096)*4+32768
           field[t]=val>>8;field[t+1]=val&252
           field[t+2]=Math.round(127*dx)+128;field[t+3]=Math.round(127*dz)+128
         }
       }
     }
   }
   // Reserve the bottom bit of signed curb distance (0.061 mm) for
   // exclusion. A casting must never be clipped against a lowered ramp
   // or appear under a catch basin. Reject whole covers at their centre.
   function reserve(r,v,hu,hv,express=false){
     const {a,b,i:ax,j:az}=r
     const x=r.x+v*ax-c.x,z=r.z+v*az-c.z
     const reach=Math.sqrt(hu*hu*Math.max(1,r.square||1)+hv*hv)
     const left=Math.max(0,Math.floor((x-reach)/mpp))
     const right=Math.min(N-1,Math.floor((x+reach)/mpp))
     const bottom=Math.max(0,Math.floor((z-reach)/mpp))
     const top=Math.min(N-1,Math.floor((z+reach)/mpp))
     for(let iz=bottom;iz<=top;iz++)for(let ix=left;ix<=right;ix++){
       const dx=(ix+.5)*mpp-x,dz=(iz+.5)*mpp-z
       if(Math.abs(dx*a+dz*b)<=hu&&Math.abs(dx*ax+dz*az)<=hv){
         field[(iz*N+ix)*4+1]|=1
         if(express){
           // CSCL spans several express lanes. Keep only faint wear
           // along those guides when striping has better alignment.
           const i=4*(N*N+(iz>>1)*laneSize+(ix>>1))+3
           field[i]=(field[i]&248)|Math.min(2,field[i]&7)
         }
       }
     }
   }
   for(let r of ramps)reserve(r,.785,r.width?r.width+1.42:r.reach?1.99:3.02,2.59)
   for(let r of drains)reserve(r,0,1.95,1.81)
   for(const r of grates)reserve(r,0,r.u+1.42,r.v+1.42)
   // Keep procedural hatch covers clear of the surveyed trunk and its bed.
   for(const [x,z] of c.data.d?.t||[])reserve({x,z,a:1,b:0,i:0,j:1},0,2.03,2.03)
   // FDR & Henry Hudson Parkway. Extend across the skipped part
   // of each dash to keep municipal castings off through lanes.
   for(const q of c.data.d?.m||[])if(q[2]===9){
     const [x,z,,angle,len]=q,a=Math.sin(angle*.0001),b=-Math.cos(angle*.0001)
     reserve({x,z,a,b,i:-b,j:a},0,len*.005+6.48,3.39,true)
   }
   if(window.CityGeometry?.surfaceGrid)maskUnsupportedCuts(c,field)
   const tally=Math.max(...votes)
   let angle=.062832
   if(c.z>=-2080&&tally>length*.45)angle=modes[votes.indexOf(tally)]
   const atlas=new T.DataTexture(field,N,rows,T.RGBAFormat)
   atlas.needsUpdate=true
   const grid=new T.Vector4(c.x,c.z,Math.cos(angle),Math.sin(angle))
   const m=mesh.material=make(-1,atlas,grid,drains.length>0)
   // The matching road-marking pass can borrow the existing traffic
   // field at no extra upload cost. Keep ownership with the ground.
   roadWorks.surveys.set(id,{atlas,grid})
   if(c.x===800&&c.z===1280)window.Landmarks?.peckSlipPark?.surface?.(k,c,mesh,uniforms)
   if(c.x===-320&&c.z===800)window.Landmarks?.duanePark?.surface?.(k,c,mesh,uniforms)
   if((c.x===-480||c.x===-320)&&(c.z===-2560||c.z===-2400))window.Landmarks?.west24Plaza?.surface?.(k,c,mesh,uniforms)
   if((c.x===0||c.x===160)&&c.z===-2240)window.Landmarks?.gramercyGarden?.surface?.(k,c,mesh,uniforms)
   if((c.x===480||c.x===640)&&(c.z===-1920||c.z===-1760))window.Landmarks?.stuyvesantSquare?.surface?.(k,c,mesh,uniforms)
   window.CityWestMedians?.paint?.(c,mesh.geometry)
   function release(){
     mesh.geometry.removeEventListener('dispose',release)
     active.delete(release)
     if(rampsByTile.get(id)===ramps){rampsByTile.delete(id);cityRamp.version++}
     if(c.inletFrames===drains)delete c.inletFrames
     if(roadWorks.surveys.get(id)?.atlas===atlas)roadWorks.surveys.delete(id)
     atlas.dispose()
     if(k.retire&&!warmGround&&k.renderer?.properties?.get(m)?.currentProgram?.program){
       warmGround=m
     }else if(k.retire)k.retire(m);else m.dispose()
   }
   active.add(release);mesh.geometry.addEventListener('dispose',release)
   yards?.add(c,mesh)
 }
 let profile=k.roadAssets?.settProfile
 const uniforms={cpNoise:{value:jitter},cpFoundry:{value:foundry()},cpSlab:{value:slab},cpSett:{value:sett},cpAsphalt:{value:asphalt},
                 cpProfile:{value:profile&&!k.eco?profile:sett},cpProfileReady:{value:profile&&!k.eco?1:0},
                 cpWeather:{value:k.weather?.uniforms?.wxState?.value||new T.Vector4()},
                 cpLight:{value:k.daylight?.sunDir||new T.Vector3(-.25,.81,.529)},
                 cpAsphaltN:{value:asphaltN},cpGrass:{value:grass},cpGrassN:{value:grassN}}
 // Load Greene Street's existing packed AO, roughness and height scan
 // only once an old stone street is requested. District and city share it.
 function settProfile(){
   if(!profile){
     profile=load('greene-street-aoh.jpg',false,t=>{
        if(k.eco)return
        uniforms.cpProfile.value=t
        uniforms.cpProfileReady.value=1
     })
   }
   return profile
 }
 const madison=window.MadisonPaving?.bindGround?.(k,uniforms)
 // One footprint for the road and its thermoplastic coat. Positions use
 // the uninterrupted borough grid, including across 160 m streaming
 // seams. The road can therefore lose paint at exactly the saw cut.
 // The jitter map is already resident. No decal mesh or per-tile state.
 // An entrance apron is a single district slab, with no per-tile
 // survey or casting table. At Riverside the crossing can reclassify
 // the slab as asphalt. Keep that asphalt and the same repair field.
 const roadSource=apron=>`
${apron?"":`   // Wheel pressure crosses paint, repaired binder and the older wearing
   // course. Reconstruct four *individual* lane offsets at the pixel, then
   // blend their contributions. Averaging signed offsets first invents an
   // extra axle at every opposing traffic stream and turning junction.
   vec4 cpAxle(vec2 st,vec2 cell,vec2 dx,vec2 dy,float wobble){
      vec2 ij=clamp(cell,vec2(0.),vec2(63.));
      ivec2 index=ivec2(ij.x+64.*mod(ij.y,2.),128.+floor(ij.y*.5));
      vec4 data=floor(texelFetch(cpLips,index,0)*255.+.5);
      vec2 axis=(data.xy-128.)/127.;
      float station=(32.*data.b+floor(data.a*.125)-4096.)/1024.;
      vec2 n=vec2(-axis.y,axis.x);
      float lane=station+dot((st-ij-.5)*2.5,n);
      float footprint=max(.001,.52*(abs(dot(dx,n))+abs(dot(dy,n))));
      float d=abs(lane)-.806-wobble;
      float a=abs(d);
      float wash=1.-smoothstep(.091,.471+footprint,a);
      float contact=(1.-smoothstep(.077,.186+footprint,a))*min(1.,.193/footprint);
      float centre=1.-smoothstep(.09,.576+footprint,abs(lane));
      float edge=(1.-smoothstep(.013,.054+footprint,abs(a-.081)))*min(1.,.054/footprint);
      return vec4(wash,contact,centre,edge)*(mod(data.a,8.)/7.);
   }
   vec4 cpPressure(vec2 at,vec2 dx,vec2 dy,vec4 broad,vec4 chip,float areaPx){
      vec2 st=(at-cpBasis.xy)*.4;
      float margin=min(min(st.x,st.y),64.-max(st.x,st.y));
      if(cpSurvey<.5||margin<=.03||areaPx>.255)return vec4(0.);
      vec2 cell=floor(st-.5),f=st-cell-.5;
      vec2 east=vec2(1.,0.),north=east.yx;
      float offset=.163*(broad.w-.5)+.031*(chip.w-.5);
      vec4 marks=mix(mix(cpAxle(st,cell,dx,dy,offset),cpAxle(st,cell+east,dx,dy,offset),f.x),
                     mix(cpAxle(st,cell+north,dx,dy,offset),cpAxle(st,cell+1.,dx,dy,offset),f.x),f.y);
      float weight=smoothstep(.03,1.25,margin)*(1.-smoothstep(.097,.255,areaPx));
      return min(vec4(1.),marks*1.34)*weight;
   }
`}   struct CpRepair{
      vec4 seed;
      vec2 delta,extent,face;
      float cut,aa,fill,rim;
   };
   CpRepair cpRestore(vec2 p,vec2 dx,vec2 dy,vec4 grain,vec4 chips){
      CpRepair r;
      vec2 block=vec2(8.56,12.82);
      vec2 tile=floor(p/block);
      vec4 row=cpCell(tile);
      r.seed=row;
      float trench=smoothstep(.765,.929,row.x);
      vec2 e=mix(vec2(.448+1.162*row.w,.93+2.417*row.z),
                 vec2(.151+.249*row.w,2.28+1.492*row.z),trench);
      bool across=row.y<.42;
      vec2 extent=across?e.yx:e;
      r.extent=extent;
      // Offset independently of cut selection and orientation. Reusing
      // the raw threshold channels pushes every cut into the eastern
      // half of its cell. Keep the spur and its chipped lip inside too.
      vec2 flip=1.-2.*step(.5,fract(19.*row.zw));
      vec2 center=(tile+.5)*block+flip*(row.xy-.5)*max(vec2(0.),block-2.*extent-1.124);
      r.delta=p-center;
      vec2 a=across?r.delta.yx:r.delta;
      float turn=.066*row.w-.033;
      a+=vec2(a.y,-a.x)*turn;
      // A spalled corner, shifted second lift or staggered utility return
      // varies the silhouette of the otherwise straight milled trench.
      float torn=smoothstep(.52,.872,row.a)*(1.-trench);
      float radius=.012+(.126+.204*row.y)*torn;
      vec2 d=abs(a)-e+radius;
      float outside=length(max(d,0.));
      float cut=min(max(d.x,d.y),0.)+outside-radius;
      vec2 face=sign(a)*(outside>.0001?max(d,0.)/outside:step(d.yx,d));
      float chip=(.082+.142*torn)*(grain.g-.5)+.059*(chips.r-.5);
      cut+=chip*(.175+.836*row.a);
      if(row.b>.517){
         float hand=sign(row.w-.497);
         vec2 b=a-vec2(hand*.613*e.x,(.42+.175*row.g)*e.y);
         vec2 spur=abs(b)-vec2(.387*e.x+.071+.222*row.g,.335*e.y);
         float joint=max(spur.x,spur.y)+.369*chip;
         if(joint<cut){face=sign(b)*step(spur.yx,spur);cut=joint;}
      }
      face+=turn*vec2(-face.y,face.x);
      r.face=across?face.yx:face;
      // An oblique pixel can still resolve both edges of a long,
      // narrow trench. Filter across the cut instead of along it.
      float aa=max(.0008,.5*(abs(dot(dx,r.face))+abs(dot(dy,r.face))));
      float span=.013+.019*row.g+.012*(chips.z-.5);
      r.cut=cut;r.aa=aa;
      float activeCut=step(.539,row.x);
      r.fill=activeCut*(1.-smoothstep(-aa,.012+aa,cut));
      r.rim=activeCut*(1.-smoothstep(max(0.,span-aa),span+aa,abs(cut)))*min(1.,span/aa);
      return r;
   }
${apron?"":`   // A few recent broad excavations retain a 6 by 8 foot steel plate.
   // Reject any candidate without clearance from the street edge,
   // reserved covers or a tile boundary. Use this identical test for
   // the underlying road and paint so no stripe crosses the plate.
   bool cpDeck(CpRepair r,vec2 at,mat2 grid){
      if(cpSurvey<.5||r.seed.x<.675||r.seed.x>.736||r.seed.a<.516||r.seed.b<.877)return false;
      if(max(abs(r.delta.x),abs(r.delta.y))>1.57)return false;
      vec2 center=at-r.delta*grid-cpBasis.xy;
      if(max(abs(center.x-80.),abs(center.y-80.))>78.17)return false;
      vec2 st=center*.8;
      vec4 rail=floor(texelFetch(cpLips,ivec2(st),0)*255.+.5);
      if(mod(rail.g,2.)>.5)return false;
      if(rail.a+rail.b<.5)return true;
      vec2 n=(vec2(-rail.a,rail.b)+vec2(128.,-128.))/127.;
      float d=(dot(rail.rg,vec2(256.,1.))-mod(rail.g,4.)-32768.)/16384.;
      vec2 delta=(fract(st)-.5)*1.25;
      float clear=mod(rail.g,4.)>=2.?length(delta+d*n):abs(d+dot(delta,n));
      return clear>1.712;
   }
   vec2 cpPlateCoord(CpRepair r){
      vec2 t=(r.seed.y<.42?r.delta.yx:r.delta);
      return t+vec2(t.y,-t.x)*(.066*r.seed.w-.033);
   }
   bool cpHasLid(CpRepair r){
      // A large rectangular reinstatement can surround a reset cover.
      return r.seed.x<.533||(r.seed.x<.662&&r.seed.a>.44&&min(r.extent.x,r.extent.y)>.693);
   }
`}   // A crack may traverse a thermoplastic stripe. Keep both passes
   // on the same fracture path down to the individual chipped edges.
   vec2 cpBreaks(vec2 p,vec4 large,vec4 wear,vec4 grain,vec4 chips,vec4 grit){
      vec2 ripple=1.64*(large.zy-.5)+.616*(wear.zx-.5)+.137*(grain.zy-.5)+.039*(chips.gb-.5)+.013*(grit.xz-.5);
      vec2 lines=vec2(3.58,5.71);
      return abs(fract((p+ripple)/lines)-.5)*lines;
   }
   vec4 cpWeb(vec2 p,vec4 grain,vec4 chips,vec4 grit){
      vec2 cell=(p+vec2(7.261,4.838))/4.87;
      vec4 seed=cpCell(floor(cell)+167.);
      float span=2.79+1.375*seed.w;
      vec2 point=(fract(cell)-.5)*4.87-(seed.yz-.5)*(4.52-span);
      point+=.039*(grain.xy-.5)+.017*(chips.zw-.5)+.009*(grit.yz-.5);
      vec2 spot=(seed.z>.5?point.yx:point)*sign(seed.wy-.5)/span;
      float id=floor(seed.g*3.999);
      vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5))+.5*spot;
      return vec4(uv,seed.r,max(abs(spot.x),abs(spot.y)));
   }
 `
 const restoration=roadSource(false)
 const roadWorks={source:restoration,noise:jitter,relief:asphaltN,foundry:uniforms.cpFoundry.value,
                  surveys:new Map()}
 if(k.shared)k.shared.roadWorks=roadWorks
 const groundSource=apron=>`
   #ifndef CP_FAMILY
   #define CP_FAMILY 0
   #endif
   varying vec2 cpMetres,cpLocal;
   varying float cpType,cpWall;
   uniform vec4 cpBasis;
${apron?"   uniform sampler2D cpNoise,cpSlab,cpAsphalt,cpAsphaltN;\n":`   uniform sampler2D cpLips,cpFoundry;
   uniform float cpSurvey;
   uniform sampler2D cpNoise,cpSlab,cpSett,cpAsphalt,cpAsphaltN,cpGrass,cpGrassN;
   uniform sampler2D cpProfile;
   uniform float cpProfileReady;
   uniform vec3 cpLight;
   uniform vec4 cpWeather;
`}   vec2 cpShoulder=vec2(0.);
   // Read by the weather pass after the material and drainage channels
   // have been resolved. Zero sheds water, one is a local depression.
   float cpDrainage=.0;
   // Only the burnished tread exposes bare metal through dirt and oxide.
   float cpMetal=.0;
   vec4 cpRandom(vec2 p){return texture2D(cpNoise,p/256.);}
   vec4 cpCell(vec2 id){return texture2D(cpNoise,(id+.5)/256.,-16.);}
   #if CP_FAMILY == 0 || CP_FAMILY == 1
   ${apron?roadSource(true):restoration}
   #endif
   float cpLine(float dist,float w,float aa){
      return (1.-smoothstep(max(0.,w-aa),w+aa,abs(dist)))*min(1.,w/aa);
   }
${apron?"":`   // The closest edge at the centre of a 1.25 m cell isn't necessarily
   // the closest at a pixel. At a fillet, select the envelope of the
   // neighbouring support lines. A blend of their distances rounds off
   // the actual polygon and bisects narrow paving islands instead.
   vec3 cpRail(vec4 b){
     return vec3((vec2(-b.a,b.b)+vec2(128.,-128.))/127.,
                 (dot(b.rg,vec2(256.,1.))-mod(b.g,4.)-32768.)/16384.);
   }
   float cpFillet(vec2 tile,vec2 stepTo,vec2 local,vec3 base,float d){
     vec2 ij=tile+stepTo;
     if(max(abs(ij.x-64.),abs(ij.y-64.))>63.5)return d;
     vec4 b=floor(texture2D(cpLips,ij/vec2(128.,172.))*255.+.5);
     vec3 edge=cpRail(b);
     vec2 span=1.25*stepTo;
     float turn=dot(edge.xy-base.xy,span);
     float error=edge.z-base.z-.5*dot(base.xy+edge.xy,span);
     float v=edge.z+dot(local-span,edge.xy),delta=v-d;
     // Reject unrelated, missing and opposing boundaries. Crossing of
     // the support lines has to be between the two reference stations.
     if(b.b+b.a>.5&&mod(b.g,4.)<2.&&dot(base.xy,edge.xy)>.66&&abs(delta)<.245&&
        abs(error)<.5*abs(turn)+.004&&abs(turn)>.018&&delta*turn>0.)return v;
     return d;
   }
   float cpEdge(vec2 at,bool casting,float px,out vec2 fromLip){
     fromLip=vec2(0.);
     vec2 st=clamp((at-cpBasis.xy)*.8,vec2(.0),vec2(127.99999));
     vec4 survey=floor(texture2D(cpLips,st/vec2(128.,172.))*255.+.5);
     if(casting&&mod(survey.g,2.)>.5)return -1.;
     if(survey.a+survey.b<.5)return 4.;
     vec3 plane=cpRail(survey);
     vec2 local=(fract(st)-.5)*1.25;
     if(mod(survey.g,4.)>=2.){
       vec2 delta=local+plane.xy*plane.z;
       float dist=length(delta);
       fromLip=delta/max(.001,dist);
       return dist;
     }
     float d=plane.z+dot(local,plane.xy);
     if(!casting&&px<.119&&abs(d)<.54){
       vec2 tile=floor(st)+.5,s=sign(local);
       float a=cpFillet(tile,vec2(s.x,0.),local,plane,d);
       a=cpFillet(tile,vec2(0.,s.y),local,plane,a);
       a=cpFillet(tile,s,local,plane,a);
       d=mix(a,d,smoothstep(.047,.119,px));
     }
     fromLip=d<0.?-plane.xy:plane.xy;
     return abs(d);
   }
   float cpCasting(vec2 at){
     vec2 ignored;
     return cpEdge(at,true,1.,ignored);
   }
   // Red through alpha hold the four corners of a 10 m cell. The
   // upper nibble encodes oxidation, the lower the condition index.
   vec2 cpWearing(vec2 at){
     if(cpSurvey<.5)return vec2(.53333);
     vec2 st=clamp((at-cpBasis.xy)*.1,vec2(0.),vec2(15.9999));
     vec2 f=fract(st);
     vec2 ij=floor(st);
     vec2 texel=vec2(ij.x+16.*mod(ij.y,8.),168.+floor(ij.y*.125));
     vec4 taps=floor(texture2D(cpLips,(texel+.5)/vec2(128.,172.))*255.+.5);
     vec4 high=floor(taps*.0625);
     vec4 weights=vec4(1.-f.x,f.x,1.-f.x,f.x)*vec4(1.-f.y,1.-f.y,f.y,f.y);
     return vec2(dot(weights,high),dot(weights,taps-16.*high))/15.;
   }
   // NYC commercial-district frontage, blended at the street edge.
   // Use the identical weights in commercialAt for tactile panel contrast.
   float cpDistrict(vec2 at){
     if(cpSurvey<.5)return 0.;
     vec2 st=clamp((at-cpBasis.xy)*.1,vec2(0.),vec2(15.9999));
     vec2 f=fract(st),ij=floor(st);
     vec2 texel=vec2(ij.x+16.*mod(ij.y,8.),170.+floor(ij.y*.125));
     vec4 taps=texture2D(cpLips,(texel+.5)/vec2(128.,172.));
     return mix(mix(taps.r,taps.g,f.x),mix(taps.b,taps.a,f.x),f.y);
   }
   // Red and green encode the travel tangent. Blue and the top five
   // alpha bits hold signed metres, the other three bits taper endpoints.
   vec4 cpTravel(vec2 at){
     vec2 st=clamp((at-cpBasis.xy)*.4,vec2(0.),vec2(63.9999));
     vec2 ij=floor(st);
     vec2 texel=vec2(ij.x+64.*mod(ij.y,2.),128.+floor(ij.y*.5));
     vec4 c=floor(texture2D(cpLips,(texel+.5)/vec2(128.,172.))*255.+.5);
     vec2 tangent=(c.xy-128.)/127.;
     float offset=(32.*c.b+floor(c.a*.125)-4096.)/1024.;
     float d=offset+dot((fract(st)-.5)*2.5,vec2(-tangent.y,tangent.x));
     float fade=smoothstep(.03,1.28,min(min(st.x,st.y),64.-max(st.x,st.y)));
     return vec4(tangent,d,fade*mod(c.a,8.)/7.);
   }
   // Decode the rotated frame of the nearest supported curb inlet.
   // Its two planar coordinates continue up the actual face of the curb.
   vec2 cpInlet(){
     vec2 local=cpMetres-cpBasis.xy;
     vec2 cell=clamp(floor(local*.2),vec2(0.),vec2(31.));
     vec2 sampleAt=vec2(cell.x+32.*mod(cell.y,4.),160.+floor(cell.y*.25));
     vec4 v=floor(texture2D(cpLips,(sampleAt+.5)/vec2(128.,172.))*255.+.5);
     if(v.r<.5)return vec2(8.);
     float a=(v.a*4.+mod(v.b,4.))*.006135923;
     vec2 t=vec2(cos(a),sin(a));
     vec2 origin=(8.*v.rg+mod(floor(v.b/vec2(32.,4.)),8.)-384.)/240.;
     vec2 d=local-cell*5.-origin;
     return vec2(dot(t,d),dot(vec2(-t.y,t.x),d));
   }`}
`+(compact?`${apron?"":`   // Low uses one surveyed surface program per tile. Share the edge tables and
   // repair coordinates with paint, but shade the scans at one scale and keep
   // the carving legible at ~640k pixels without re-tracing each relief layer.
   uniform int cpCourseCount;
   uniform vec4 cpCourses[${2*courseLimit}];
   #ifdef PARK_GROUND
   uniform vec4 pkEdge[16],pkInfo;
   float cpParkZone(vec2 q){
     q=clamp(q,vec2(0.),vec2(159.99998));
     float zone=pkInfo.z;
     for(int i=0;i<int(pkInfo.x);++i){
       vec4 e=pkEdge[i];
       if(q.y>=e.y&&q.y<e.z&&q.x<e.x+(q.y-e.y)*e.w)zone=pkInfo.y-zone;
     }
     return zone;
   }
   #endif
`}   void cpSample(out vec3 tint,out float rough,out vec2 bump,vec3 eye){
${apron?"     float kind=1.;":`     float kind=floor(cpType+.5);
     if(kind==23.)kind=1.;`}
     ${window.RiversidePaving?.('cpMetres','kind')||''}
     mat2 grid=mat2(.998027,.062791,-.062791,.998027);
     vec2 p=grid*cpMetres+cpWall*(kind==11.?grid*cpLocal:vec2(.79,.64));
     vec2 dx=dFdx(p),dy=dFdy(p);
     float px=max(.0005,.52*max(length(dx),length(dy)));
     float aa=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.32*px,px);
     float fine=1.-smoothstep(.021,.12,px);
     vec4 large=cpRandom(p*.119),wear=cpRandom(p*.578+13.);
     vec4 grain=cpRandom(p*2.17),chips=cpRandom(p*27.),grit=cpRandom(p*131.);
     float damp=smoothstep(.56,.804,.37*wear.b+.28*grain.r+.28*large.g+.07*chips.r);
     float patina=.844+.178*large.x+.094*wear.y+.055*grain.b;
     cpDrainage=.143+.166*damp;
     bump=.128*(grit.zw-.5)+.063*(chips.yw-.5)+.036*(grain.xy-.5);
     rough=.81+.12*(grain.a-.5);
     float edge=4.;
${apron?"":`     vec2 fromLip=vec2(0.);
     if(cpSurvey>.5&&(kind<1.5||kind==12.)&&aa<.602)
       edge=mix(cpEdge(cpMetres,false,aa,fromLip),4.,smoothstep(.265,.602,aa));
`}     if(kind<.5){
${apron?"       vec2 history=vec2(.53333);\n       vec4 lane=vec4(0.);\n":`       vec2 history=cpWearing(cpMetres);
       vec4 lane=cpSurvey>.5?cpTravel(cpMetres):vec4(0.);
`}       float wheel=lane.w*cpLine(abs(lane.z+.121*(large.w-.5))-.802,.215,aa);
       float gutter=1.-smoothstep(.033,.417+aa,edge);
       CpRepair job=cpRestore(p,dx,dy,grain,chips);
       vec2 split=cpBreaks(p,large,wear,grain,chips,grit);
       float crack=cpLine(split.x,.009,aa)*smoothstep(.47,.715,wear.r)
                  +cpLine(split.y,.010,aa)*smoothstep(.46,.72,grain.g);
       vec3 rock=texture2D(cpAsphalt,p*.314,-.39).rgb;
       vec2 n=texture2D(cpAsphaltN,p*.314,-.22).xy*2.-1.;
       tint=max(vec3(.022),rock+(rock-vec3(.197,.184,.172))*.23);
       tint*=mix(vec3(.248,.277,.294),vec3(.493,.512,.521),history.x)*patina;
       tint*=(1.-.216*wheel-.25*gutter-.176*damp)*(1.-.33*job.fill-.364*job.rim);
       tint*=1.+.246*(grit.b-.5)+.172*(chips.a-.5)-.63*min(1.,crack)*history.y*(1.-job.fill);
       cpDrainage=.19+.128*wheel+.439*gutter+.155*damp;
       bump+=.57*n+.111*job.face*job.rim;
       rough-=.122*wheel+.086*damp;${balanced?`
${apron?"":`       // Carry the pressure tracks through the thermoplastic crosswalks.
       // The same fractured-paint atlas is already bound for the iron covers.
       if(cpSurvey>.5&&aa<.247){
         vec2 axle=vec2(-lane.y,lane.x);
         float across=max(.0007,.52*(abs(dot(dx*grid,axle))+abs(dot(dy*grid,axle))));
         float offset=.163*(large.w-.5)+.031*(chips.w-.5);
         float tire=abs(lane.z)-.806-offset;
         float roadUse=lane.w*(1.-smoothstep(.092,.247,aa))*(1.-.61*job.fill);
         float press=cpLine(tire,.142,across)*roadUse;
         float drip=cpLine(lane.z,.375,across)*smoothstep(.426,.751,.46*wear.w+.352*grain.g+.188*chips.b);
         float tread=cpLine(abs(tire)-.081,.024,across)*roadUse;
         float tar=drip*roadUse*.148+press*.139+tread*.078;
         tint*=1.-tar+.093*press*grit.g-.237*cpLine(edge-.065,.018,aa);
         rough-=.43*tar;cpDrainage+=.271*tar;
         if(px<.088&&job.fill<.98){
           vec4 net=cpWeb(p,grain,chips,grit);
           if(net.w<.49){
             float web=texture2D(cpFoundry,net.xy).g;
             float splitSeal=smoothstep(.227,.731,web+.196*(chips.w-.5))*(.57+.43*net.z);
             splitSeal*=(1.-smoothstep(.019,.088,px))*(1.-job.fill);
             tint*=1.-.66*splitSeal;rough-=.114*splitSeal;
           }
         }
       }
`}       bump+=n*.327*fine;
       tint*=1.+.119*(grain.g-.5)-.183*cpLine(job.cut-.067,.027,job.aa)*step(.539,job.seed.x)*fine;`:''}
${apron?"     }else{\n":`       if(aa<.202&&cpDeck(job,cpMetres,grid)){
         vec2 d=abs(cpPlateCoord(job))-vec2(.9144,1.2192);
         float lip=max(d.x,d.y),steel=1.-smoothstep(-aa,aa,lip);
         tint=mix(tint,vec3(.107,.081,.066)*(.431+grain.r+.37*chips.z),steel);
         tint*=1.-.71*cpLine(lip,.018,aa);
         cpMetal=.46*steel;
       }else if(cpSurvey>.5&&aa<.169&&cpHasLid(job)&&dot(job.delta,job.delta)<.428){
         vec2 center=cpMetres-job.delta*grid;
         vec2 margin=abs(center-cpBasis.xy-80.);
         if(max(margin.x,margin.y)<79.35&&cpCasting(center)>.786){
           vec2 v=normalize(vec2(1.,1.79*(job.seed.w-.5)));
           float radius=.361+.063*job.seed.y;
           vec2 u=mat2(v.x,v.y,-v.y,v.x)*job.delta;
           float id=step(.326,job.seed.x)*(1.-step(.539,job.seed.x));
           float h=texture2D(cpFoundry,vec2(.25+.5*id,.75)+vec2(.231,-.231)*u/radius).r;
           float lip=length(u)-radius,lid=1.-smoothstep(-aa,aa,lip);
           tint=mix(tint,mix(vec3(.021,.021,.024),vec3(.157,.132,.112),h)*patina,lid);
           tint*=1.-.68*cpLine(lip,.026,aa);
           rough-=.21*lid;cpMetal=.442*lid;
         }
       }
     }else if(kind==1.||kind==11.||kind==12.||kind==2.||kind==15.||kind==17.){
`}       // Five-foot New York flags, scored wing aprons and the actual survey lip.
       mat2 slabGrid=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
       vec2 pitch=kind==2.?vec2(3.048):kind==15.?vec2(1.223,.711):vec2(1.524);
       vec2 station=kind==15.?cpLocal:slabGrid*cpMetres;
       vec2 tile=station/pitch,off=(fract(tile)-.5)*pitch,gap=.5*pitch-abs(off);
       vec4 seed=cpCell(floor(tile));
       vec2 side=gap.x<gap.y?vec2(sign(off.x),0.):vec2(0.,sign(off.y));
       vec2 axis=grid*(side*slabGrid);
       float across=clamp(.52*(abs(dot(dx,axis))+abs(dot(dy,axis))),.0005,1.32*px);
       float joint=max(.0,min(gap.x,gap.y)-.013*(chips.g-.423)-.008*(grit.b-.5));
       float saw=${apron?'0.':'cpDistrict(cpMetres)'};
       float seam=cpLine(joint,.008-.003*saw,across),bevel=cpLine(joint,.018-.007*saw,across);
       float skirt=cpLine(joint,.061-.036*saw,across);
       float soak=smoothstep(.48,.805,.36*wear.z+.31*grain.b+.27*chips.x+.06*grit.g);
       vec3 raw=textureGrad(cpSlab,p*.47+seed.zx,dx*.47,dy*.47).rgb;
       tint=mix(vec3(raw.g),raw,.163)*mix(vec3(.965,.981,1.019),vec3(1.073,1.026,.944),seed.a);
       tint*=(.753+.344*seed.x+.146*seed.z)*patina*.912*(1.-.319*damp-.122*soak);
       tint*=1.-.218*bevel-.566*seam-.189*skirt*soak;
       tint+=.038*(grit.g-.5);
       bump=.66*bump+axis*bevel*(1.-seam)*.28;
       cpDrainage=.119+.137*damp+.117*soak+.154*skirt;
       rough=clamp(.812-.162*damp+.123*(seed.z-.5)-.159*skirt*soak,.49,.94);${balanced?`
       if(kind==1.&&aa<.147){
         // Chipped arrises, trowelled rims and sidewalk fractures. The seed
         // belongs to the pour, so damage stops at the next expansion joint.
         float nearFlag=1.-smoothstep(.045,.147,aa);
         float porous=smoothstep(.529,.846,.46*chips.r+.34*grain.g+.2*grit.a);
         float rim=cpLine(joint-.031,.014,across)*(1.-saw*.637);
         float nick=skirt*porous;
         float trace=off.x+(.42+seed.z)*off.y*sign(seed.a-.5)+.179*(grain.x-.5)+.035*(chips.y-.5)+.012*(grit.b-.5);
         float fault=cpLine(trace,.004+.005*porous,aa)*smoothstep(.732,.963,seed.y);
         vec2 tool=vec2(station.x+seed.a,station.y+.009*(grain.b-.5));
         vec2 brush=vec2(2.3,86.)/256.;
         float drag=textureGrad(cpNoise,tool*brush,slabGrid*(dx*grid)*brush,slabGrid*(dy*grid)*brush).g-.5;
         tint*=1.+nearFlag*(.119*rim-.37*nick-.617*fault+.146*drag+.136*(chips.a-.5));
         bump+=nearFlag*(axis*(.173*nick-.099*rim)+.114*drag*grid*cpBasis.wz);
         rough=clamp(rough+nearFlag*(.134*porous-.124*rim),.41,.956);
       }`:''}
${apron?"     }\n":`       #ifdef PARK_GROUND
       if(kind==1.&&(pkInfo.x>0.||pkInfo.z>0.)){
         float site=cpParkZone(cpMetres-cpBasis.xy);
         if(site>.5){
           vec2 q=mat2(.99803206,.06270541,-.06270541,.99803206)*(cpMetres+(site==1.?vec2(262.832635,2260.408019):vec2(0.)));
           bool inside=site!=1.||(q.y>=-284.&&q.y<=-54.&&q.x<123.&&q.x>max(-21.,.324*(q.y+120.)-10.1));
           bool rolled=site==3.||(site==5.&&q.x>=-991.&&q.x<=-162.&&q.y<=-5229.&&q.y>=-9326.);
           if(rolled)${balanced?`{
             // Central Park's asphalt paths have bleached shoulders and
             // thin sealed fissures. There are no vehicular rut tracks here.
             float shoulder=1.-smoothstep(.201,.943,edge+.183*(grain.w-.5));
             float tar=smoothstep(.292,.743,.57*large.w+.43*wear.y);
             float binder=texture2D(cpAsphalt,q*.493+vec2(17.,0.)).g;
             float fault=abs(fract((q.x+.469*q.y+.34*wear.x+.132*grain.g+.025*chips.y)/6.151)-.5)*6.151;
             float seal=cpLine(fault,.0085,aa)*smoothstep(.481,.837,.63*large.y+.37*grain.x);
             tint=mix(vec3(.212,.233,.251),vec3(.419,.398,.348),tar)*(.99*binder+.054)*patina;
             tint*=1.+.097*shoulder+.159*(grain.x-.5)+.256*(chips.x-.5)-.611*seal;
             tint+=.021*shoulder*vec3(1.21,.914,.68)*smoothstep(.522,.802,wear.z);
             rough=.826-.229*seal-.073*damp;
             bump=.267*(texture2D(cpAsphaltN,q*.493+vec2(17.,0.)).rg-.5)+.172*(chips.wz-.5);
             cpDrainage=.12+.218*shoulder+.194*damp;
           }`:`tint=texture2D(cpAsphalt,p*.398).rgb*vec3(.326,.341,.355)*patina;`}
           else if(site==6.||site==8.)tint*=vec3(.63,.711,.768);
           else if(inside){
             // Eight-inch Parks hex, clipped by the same public walk polygons.
             vec2 unit=vec2(.2032,.35195272);
             vec2 at=site==2.?mat2(.99779,-.06635,.06635,.99779)*q:q+.6383;
             vec2 a=mod(at,unit)-unit*.5,b=mod(at+unit*.5,unit)-unit*.5;
             vec2 sideHex=abs(dot(a,a)<dot(b,b)?a:b);
             float hex=.1016-max(sideHex.x,dot(sideHex,vec2(.5,.8660254)));
             tint=raw*vec3(.543,.535,.495)*patina*(1.-.52*cpLine(hex,.003,aa));${balanced?`
             vec2 h=dot(a,a)<dot(b,b)?a:b;
             vec4 lot=cpCell(floor((at-h)*2./unit+.5));
             vec2 face=sign(h)*(sideHex.x>1.73205*sideHex.y?vec2(1.,0.):vec2(.5,.8660254));
             float shoulder=cpLine(hex,.009,aa);
             tint*=1.+fine*(.294*(lot.r-.5)+.151*(chips.x-.5)-.189*shoulder);
             bump=.153*(chips.zw-.5)+.173*face*shoulder;`:''}
           }${balanced?`
           // balanced walk`:''}
         }
       }
       #endif
       if(kind==17.){
         float stripe=abs(mod(cpLocal.y,22.34)-11.17);
         tint=mix(texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323),tint,step(2.68,stripe));
         tint=mix(tint,vec3(.55,.371,.067),cpLine(stripe-2.62,.064,px)*(.25+.49*grain.a));
       }else if(kind==12.){
         vec2 u=cpLocal;
         float extra=1.476*floor(6.25*(cpType-12.)+.01);
         float code=floor(100.*(cpType-12.)+.5),plate=mod(floor(code*.25),4.);
         float wing=abs(u.x)-.738-extra-max(0.,u.y-.13)*.43824;
         tint=mix(vec3(raw.g),raw,.16)*vec3(.942,.932,.892)*patina*(plate>1.5?.44:1.);
         tint*=1.-.55*cpLine(wing,.008,aa);
         float lip=max(abs(u.x)-.738-extra,abs(u.y-.506)-.305);
         float foldedX=abs(u.x)-.738*min(extra/.738,floor(abs(u.x)/.738));
         vec2 pitchD=vec2(.0584,.0568);
         vec2 q=mod(vec2(foldedX-.369,u.y-.506),pitchD)-.5*pitchD;
         float dome=cpLine(length(q),.0157,aa),rim=cpLine(length(q)-.017,.004,aa);
         vec3 red=plate>1.5?vec3(.604,.591,.543):plate>.5?vec3(.395,.058,.027):vec3(.299,.022,.016);
         red*=.981+.17*dome-.331*rim+.121*(grain.r-.5)-.45*cpLine(foldedX,.006,aa);
         float warn=1.-smoothstep(-aa,aa,lip);
         tint=mix(tint,red,warn)*(1.-.447*cpLine(lip,.009,aa));
         bump+=warn*dome*q*16.;
       }else if(cpType>22.5){
         float sideGap=100.*(cpType-23.)-abs(cpLocal.x);
         float wing=sideGap-.43824*(1.83-max(cpLocal.y,.13));
         tint*=1.-.465*cpLine(wing,.009,aa)-.22*cpLine(abs(cpLocal.x)-.861,.243,px);
       }else if(kind==11.||edge<.337){
         bool wall=kind==11.;
         float v=wall?-cpWall:edge;
         float bevelL=wall?1.:1.-smoothstep(.145-aa,.172+aa,v);
         vec3 cap=vec3(.331,.322,.296)*(.543+.61*raw.r+.371*chips.g+.24*grit.b);
         cap*=wall?1.-.47*smoothstep(.025,.149,v):1.-.527*cpLine(v-.153,.012,aa);
         tint=mix(tint,cap,bevelL);
         cpShoulder=vec2(.182*cpLine(v,.023,aa),wall?.141:0.);
         if(cpSurvey>1.5&&aa<.126){
           vec2 f=cpInlet();
           if(abs(f.x)<.59&&f.y>.241&&f.y<.802){
             float lip=max(abs(f.x)-.493,v-.157);
             float frame=1.-smoothstep(-aa,aa,lip);
             float throat=wall?1.-smoothstep(-aa,aa,max(abs(f.x)-.383,abs(v-.088)-.036)):0.;
             tint=mix(tint,vec3(.094,.078,.064)*patina*(1.-.964*throat),frame);
             tint*=1.-.619*cpLine(lip,.012,aa);cpMetal=.247*frame;
           }
         }
       }
     }else if(kind==13.||kind==22.||kind==24.||kind==25.){
       // Preserve the surveyed dimensions of inlet grates, subway gratings,
       // diamond-plate hatches and cast glass vault lights.
       vec2 span=kind==13.?vec2(.844,.538):floor(cpLocal)*vec2(.1,.02);
       vec2 q=kind==13.?cpLocal+.5*span:(fract(cpLocal)-.05)*(span/.9);
       vec2 lip=min(q,span-q);
       float margin=min(lip.x,lip.y);
       float rim=cpLine(margin-.031,.01,aa);
       tint=vec3(.098,.084,.076)*(.697+.447*grain.z+.283*grit.g);
       if(kind==13.||kind==22.){
         vec2 pitch=kind==13.?vec2(.063,.207):vec2(.083,.031);
         vec2 d=abs(fract(q/pitch+.5)-.5)*pitch;
         float web=max(cpLine(d.x,kind==13.?.011:.0045,aa),cpLine(d.y,kind==13.?.006:.0025,aa));
         web=mix(web,.243,smoothstep(.006,.023,aa));
         float hole=smoothstep(.038-aa,.056+aa,margin)*(1.-web);
         tint*=1.-.906*hole;
         cpMetal=.31*web;
       }else if(kind==24.){
         vec2 t=mat2(1.,1.,-1.,1.)*q;
         vec2 d=abs(fract(t/.053+.5)-.5)*.053;
         float tread=cpLine(min(d.x,d.y),.004,aa);
         tint*=1.+.299*tread-.81*cpLine(q.x-span.x*.5,.009,aa);
         cpMetal=.483+.156*tread;
       }else{
         float d=length((fract(q/.102)-.5)*.102);
         float lens=cpLine(d,.037,aa);
         tint=mix(tint,vec3(.121,.174,.169),lens);
         rough-=.51*lens;
       }
       tint*=1.-.705*rim+.394*cpLine(margin-.016,.008,aa);
     }else if(kind==3.||kind==4.||kind==8.||kind==14.||kind==16.||kind==20.||kind==21.){
       vec2 uvGrass=p*.396+.186*large.xy+.084*wear.zw;
       vec3 lawn=texture2D(cpGrass,uvGrass).rgb;
       vec2 n=texture2D(cpGrassN,uvGrass).rg*2.-1.;
       tint=lawn*mix(vec3(.465,1.20,.76),vec3(.894,1.12,.73),smoothstep(.51,.93,large.b))*patina;
       rough=.916;bump+=.613*n;
       if(kind==4.)tint=vec3(.329,.216,.119)*(.51+1.14*texture2D(cpSlab,p*.54).g+.28*chips.w);
       if(kind==8.)tint=mix(tint*vec3(.48,.82,1.33),vec3(.026,.101,.048),.46);
       if(kind==20.)tint*=.317+.744*smoothstep(.04,.33,min(cpLocal.y,.98-cpLocal.y));
       if(kind==21.)tint=mix(vec3(.077,.047,.024),tint,smoothstep(.53,.97,length(cpLocal)));
       if(kind==14.){
         float seed=mod(floor(cpLocal.y/32.+.00024),256.);
         float width=floor(cpLocal.x/32.)*.05;
         vec2 q=mod(cpLocal,32.);
         float path=abs(q.x-16.+(mod(seed,2.)<1.?-1.:1.)*(width-.936-.579*fract(seed*.37831)));
         if(mod(seed,3.)>=1.&&mod(seed,8.)<7.){
           float joint=cpLine((fract(q.y/.662+.5)-.5)*.662,.032,px);
           tint=mix(tint,vec3(.267,.251,.233)*patina,(1.-joint)*(1.-smoothstep(.35-aa,.386+aa,path)));
         }
       }
       // low turf
     }else if(kind==18.){
       tint=texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323)*patina;
       float gap=abs(mod(cpLocal.y,16.24)-8.12);
       float lane=cpLine((fract(cpLocal.x/2.625)-.5)*2.625,.052,px)*smoothstep(2.92-px,3.092+px,gap);
       tint=mix(tint,vec3(.581,.554,.503),max(lane,cpLine(8.12-gap,.055,px))*.714);
     }else if(kind==19.){
       float seam=cpLine((fract(cpLocal.x/.149)-.5)*.149,.004,px);
       tint=mix(vec3(.089,.075,.064),vec3(.259,.165,.097),fract(floor(cpLocal.x/32.)*.739));
       tint*=patina*(.66+.34*smoothstep(0.,.32,cpLocal.y))*(1.-.57*seam);
     }else if(kind==6.){
       vec4 r=cpRandom(p*vec2(.97,5.31));
       bump=.088*(r.xy-.5)+.026*(grain.rg-.5);
       tint=mix(vec3(.021,.067,.052),vec3(.096,.181,.216),.24+.32*large.r);
       rough=.217+.071*wear.b;
     }else{
       vec3 raw=texture2D(cpSlab,p*.54).rgb;
       if(kind==7.)tint=mix(vec3(.09,.136,.138),vec3(.19,.213,.182),.22*large.g)*(.69+raw.g);
       else if(kind==9.)tint=vec3(.558,.426,.247)*(.56+1.21*raw.g+.16*grain.b);
       else if(kind==10.)tint=vec3(.14,.116,.104)*(.53+raw.r+.26*chips.x);
       else tint=mix(raw,vec3(.169,.156,.122),.52)*vec3(.827,.813,.797);
       tint*=patina*(1.-.19*damp);
     }
     // Scanned Belgian block courses on Greene, Stone and Fulton, aligned
     // to the surveyed street axis. Preserve the granite plaza flag layout.
     if((kind<.5&&cpCourseCount>0)||kind==5.){
       float best=-1.,width=0.;${balanced?`
       mat2 stoneFrame=mat2(1.);`:''}
       vec2 bed=p,du=dx,dv=dy;
       bool plaza=kind==5.;
       for(int i=0;i<${courseLimit};i++){
         if(i>=cpCourseCount)break;
         vec4 line=cpCourses[2*i],info=cpCourses[2*i+1];
         if(mod(info.w,2.)!=step(.5,kind))continue;
         vec2 delta=cpMetres-line.xy;
         mat2 frame=mat2(line.w,line.z,-line.z,line.w);
         vec2 local=frame*delta;
         float d=min(min(local.y,info.x-local.y),info.y-abs(local.x));
         if(d>best){
           best=d;bed=local;width=info.y;
           du=frame*(dx*grid);dv=frame*(dy*grid);${balanced?`
           stoneFrame=grid*transpose(frame);`:''}
         }
       }
       bool grace=cpMetres.x> -689.&&cpMetres.x< -576.&&cpMetres.y> -3882.&&cpMetres.y< -3839.;
       bool wtc=cpMetres.x> -340.&&cpMetres.x< -203.&&cpMetres.y>1390.&&cpMetres.y<1689.;
       bool penn=cpMetres.x> -1449.&&cpMetres.x< -932.&&cpMetres.y> -3058.&&cpMetres.y< -2883.;
       if(plaza&&(grace||wtc||penn)){
         mat2 g=wtc?mat2(.99824493,.05922124,-.05922124,.99824493):mat2(.99803206,.06270541,-.06270541,.99803206);
         vec2 origin=grace?vec2(-83.56286,-3912.32479):penn?vec2(-1103.491,-2966.902):vec2(-143.84597,1554.92064);
         vec2 q=g*(cpMetres-origin);
         bool farley=penn&&q.x< -95.;
         vec2 pitch=penn?(farley?vec2(.9144):vec2(1.2192,.6096)):grace?vec2(1.2192):vec2(.4572,1.3716);
         vec2 cell=(q+vec2(.274,.558))/pitch;
         if(wtc)cell.y+=.5*mod(floor(cell.x),2.);
         if(penn&&!farley)cell.x+=.5*mod(floor(cell.y),2.);
         vec2 joint=abs(fract(cell+.5)-.5)*pitch;
         tint*=.93+.31*cpCell(floor(cell)).r-.62*cpLine(min(joint.x,joint.y),.007,aa);
       }else if(plaza&&best>0.&&(abs(bed.x)>(width>12.?5.76:3.42)||
                   (width>12.&&min(abs(bed.y-56.3),abs(bed.y-87.5))<1.48))){
         vec2 pitch=vec2(1.021,.725);
         vec2 seam=abs(fract(bed/pitch+.5)-.5)*pitch;
         tint*=1.23-.704*cpLine(min(seam.x,seam.y),.006,aa);
       }else if(plaza||best> -aa){
         vec2 unit=vec2(.341,.494);${balanced?`
         // Preserve the two gutter courses perpendicular to the traffic.
         float traffic=width>0.&&!plaza?1.:0.;
         float strip=traffic*step(edge+.024*(grain.g-.5),.258);
         float track=traffic*(1.-smoothstep(.11,.41,abs(abs(bed.x-.21*(large.z-.5))-.842)));
         float seep=traffic*(1.-smoothstep(.023,.54,edge));
         vec2 shift=vec2(.129,.031)*(wear.yz-.5)+vec2(.024,.011)*(grain.xy-.5);
         bed+=traffic*shift;
         if(strip>.5){
           bed=vec2(bed.y,edge+.073);du=vec2(du.y,dot(dx*grid,fromLip));dv=vec2(dv.y,dot(dy*grid,fromLip));
           stoneFrame=mat2(stoneFrame[1],grid*fromLip);
         }`:''}
         vec2 uvSet=bed*unit;
         if(width>0.){
           // Same twelve-course scan, stagger and pitch as the district mesh.
           unit=vec2(.253,.577)*(plaza?.922:1.);
           vec2 bond=fract((floor(bed.y*12.*unit.y+.5)+.29)*vec2(.36819,.73141));
           unit.x*=.829+.306*bond.x;
           uvSet=bed*unit+vec2(bond.y,0.);
         }
         vec3 block=textureGrad(cpSett,uvSet,du*unit,dv*unit).rgb;
         float bed=1.-smoothstep(.076,.263,block.g);
         float amount=plaza?1.:smoothstep(-aa,aa,best);
         vec3 stone=mix(vec3(block.g),block,.517)*mix(vec3(.61,.653,.68),vec3(.808,.776,.712),large.b);
         tint=mix(tint,stone*patina*(1.-.246*bed),amount);
         rough=mix(rough,.69+.154*grain.y+.091*bed,amount);
         bump=mix(bump,.168*(grain.yx-.5),amount);${balanced?`
         // Derive the bevel from two adjacent colour samples instead of
         // uploading a separate AO/height map for the citywide renderer.
         float closeSetts=1.-smoothstep(.016,.058,aa);
         if(closeSetts>.0){
           vec2 gx=du*unit,gy=dv*unit;
           float sx=textureGrad(cpSett,uvSet+unit*vec2(.009,.0),gx,gy).g;
           float sy=textureGrad(cpSett,uvSet+unit*vec2(.0,.009),gx,gy).g;
           vec2 slope=clamp((block.g-vec2(sx,sy))*1.67,vec2(-.37),vec2(.37));
           bump+=stoneFrame*slope*amount*closeSetts;
           tint*=1.-amount*closeSetts*clamp(.58*(sx+sy-2.*block.g),0.,.236);
         }
         float rake=traffic*cpLine(edge-.258,.006,aa);
         tint*=1.-amount*(.134*track+.264*seep+.49*rake+.17*cpLine(best,.02,aa));
         rough-=amount*(.098*track+.038*seep);
         cpDrainage=mix(cpDrainage,.14+.346*bed+.33*seep,amount);
         cpMetal*=1.-amount;`:''}
       }
     }
`}     bump=bump*grid*(.29+.71*fine);
     tint=max(tint,vec3(.007));
   }
`:`   // A cast frame inside a rough cold-patch skirt. Use normalized
   // metres here so both vault doors and small valves get anti-aliasing.
   void cpIron(vec2 delta,mat2 basis,float id,vec2 size,float px,vec4 grit,vec4 chips,float age,
      inout vec3 tint,inout float rough,inout vec2 bump){
     vec2 at=delta/size;
     vec2 D=abs(delta)-size;
     float r=id==2.?max(D.x,D.y):(length(at)-1.)*size.x;
     float scale=min(size.x,size.y);
     float fade=1.-smoothstep(.145,.429,px/scale);
     float skirt=.081+.137*age;
     float edge=r+(.013*(grit.a-.5)+.053*(chips.g-.5))*(id<2.?1.:.42);
     // Some castings have a square milled patch, others a feathered
     // ring of binder. Keep the scar inside the reserved road area.
     float seated=id<2.?smoothstep(.185,.76,age):1.;
     float square=(id<2.&&age>.68)?1.:0.;
     float rim=max(D.x,D.y)-.053+.042*(chips.w-.5)+.031*(grit.y-.5);
     float disturbed=mix(cpLine(edge,skirt,px),1.-smoothstep(-.041,.051,rim),square);
     float binder=cpLine(mix(edge-.014,rim,square),.016+.009*chips.r,px);
     float chip=smoothstep(.422,.81,.52*grit.z+.48*chips.w);
     float gritBand=cpLine(edge-.063,.067,px)*chip;
     float bed=cpLine(r-.028,.047,px);
     tint*=max(.057,1.-fade*((.188+.273*seated)*disturbed+.416*binder+.391*bed));
     tint+=vec3(.047,.036,.028)*(gritBand+.114*disturbed)*fade;
     rough-=.157*fade*binder;
     if(r>px)return;
     vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5));
     uv+=vec2(.231,-.231)*clamp(at,vec2(-1.053),vec2(1.053));
     // Some covers have a foundry line below the letters. On older
     // unmarked versions, the upper tread continues below the legend.
     bool plain=id<.5&&age<.578&&at.y>.185;
     if(plain)uv.y=1.5-uv.y;
     float h=texture2D(cpFoundry,uv).r;
     float mask=(1.-smoothstep(-px,px,r))*fade;
     float oxide=smoothstep(.19,.76,.59*age+.233*chips.r+.177*grit.x);
     float crown=smoothstep(.242,.49,h);
     float patina=smoothstep(.291,.679,.537*chips.z+.296*grit.g+.167*age);
     float polish=smoothstep(.392,.834,h)*(.58+.42*grit.w);
     float streak=smoothstep(.636,.862,.56*chips.w+.44*grit.a);
     vec3 metal=mix(vec3(.156,.163,.168),vec3(.193,.131,.097),oxide);
     metal=mix(metal,vec3(.285,.278,.251),polish*.71);
     metal*=.082+h*h*(.852+.309*chips.y+.539*grit.g);
     metal=mix(metal,vec3(.077,.044,.023),.412*patina*(1.-polish));
     metal+=.108*streak*vec3(.841,.856,.852)*polish;
     metal*=1.-.242*chip*(1.-polish);
     vec2 slope=vec2(.054*(grit.x-.5),.057*(grit.y-.5));
     if(id<2.){
       // The annular joint traps dirt. The proud toe of the casting
       // is burnished even when the inset tread has oxidised.
       float slot=cpLine(r+.026,.008,px);
       float toe=cpLine(r+.012,.009,px);
       float burnish=toe*(.414+.569*chips.w);
       metal*=1.-.772*slot;
       metal+=vec3(.171,.165,.148)*burnish;
       slope+=at*(.218*toe-.165*slot);
       polish=max(polish,burnish);
     }
     if(px<.045*scale){
       vec2 normalXY=vec2(h-texture2D(cpFoundry,uv+vec2(.002,0.)).r,
                            texture2D(cpFoundry,uv+vec2(0.,.002)).r-h);
       normalXY.y*=plain?-1.:1.;
       slope+=normalXY*1.123*(1.-smoothstep(.01,.045,px/scale));
     }
     // The occasional pink locate stroke can continue over the lip.
     if(id<.5&&age>.953){
       float stripe=abs(delta.y+.017+.039*delta.x+.019*(grit.z-.5));
       float film=(1.-smoothstep(.029,.072,stripe))*(1.-smoothstep(.178,.29,abs(delta.x)));
       film*=crown*smoothstep(.218,.681,.63*chips.w+.37*grit.x);
       metal=mix(metal,vec3(.582,.072,.19),film*.627);
     }
     tint=mix(tint,metal,mask);
     rough=mix(rough,.606-.317*polish+.106*oxide,mask);
     cpMetal=mask*(.064+.461*polish)*(1.-.617*oxide);
     bump=mix(bump,slope*basis,mask);
     cpDrainage*=1.-.614*mask;
   }
   #ifdef PARK_GROUND
   ${madison?.shader||''}
   #endif
   // Only the current tile's road centres are sent to WebGL. Use world
   // coordinates on both sides of a tile seam. No second street plane.
   uniform int cpCourseCount;
   uniform vec4 cpCourses[${2*courseLimit}];
   void cpBelgian(float plaza,mat2 grid,vec2 dx,vec2 dy,float areaPx,float edge,vec3 eye,
                  vec4 large,vec4 wear,vec4 grain,vec4 chips,vec4 grit,
                  inout vec4 stone,inout vec3 normalAmount){
      vec2 local=vec2(0.),axis=vec2(1.,0.);
      float best=-1.,age=0.,width=0.,fitted=0.;
      for(int j=0;j<${courseLimit};j++){
         if(j>=cpCourseCount)break;
         vec4 line=cpCourses[2*j],info=cpCourses[2*j+1];
         if(mod(info.w,2.)!=plaza)continue;
         vec2 p=cpMetres-line.xy;
         float x=dot(p,vec2(line.w,-line.z)),z=dot(p,line.zw);
         float d=min(min(z,info.x-z),info.y-abs(x));
         if(d>best){
            local=vec2(x,z);
            best=d;age=info.z;axis=line.zw;width=info.y;fitted=step(1.5,info.w);
         }
      }
      if(best<-.43)return;
      float aa=max(.0021,areaPx);
      float mask=smoothstep(-aa,aa,best+.152*(grain.x-.5)+.053*(chips.z-.5));
      if(mask<=.0)return;
      mat2 frame=grid*mat2(axis.y,-axis.x,axis.x,axis.y);
      float detail=1.-smoothstep(.023,.126,areaPx);
      float seep=1.-smoothstep(.023,.54,edge);
      // Slabs to the storefronts and grade-level granite crossings at
      // Fulton and Front. The edge course is cut from long curb stones.
      float side=abs(local.x)-(width>12.?5.76:3.42);
      float crossCut=width>12.?min(abs(local.y-56.3),abs(local.y-87.5))-1.48:20.;
      bool paving=plaza>.5&&(side>=0.||crossCut<0.);
      if(plaza>.5)edge=abs(side);
      float strip=step(edge+.024*(grain.g-.5),.258)*(1.-plaza);
      float wheel=abs(abs(local.x-.21*(large.z-.5))-.842);
      float polish=(1.-smoothstep(.11,.41,wheel))*(1.-plaza);
      vec2 shift=(.57+.61*age)*(vec2(.177,.044)*(wear.yz-.5)+vec2(.032,.014)*(grain.xy-.5));
      vec2 bed=mix(local+shift,vec2(local.y+shift.x,edge+.073),strip);
      vec2 gx=dx*frame,gy=dy*frame;
      if(fitted>.5||paving){
         // Recent granite work uses tighter joints and more regular
         // bedding. Keep the chisel rolls, corner chips and varied lengths.
         bool coping=paving&&side>=0.&&side<.273&&crossCut>=0.;
         vec2 size=coping?vec2(1.831,.273):paving?vec2(1.021,.725):vec2(.262,.129);
         vec2 q=bed-.57*shift;
         if(strip>.5)q=vec2(local.y+.21*shift.x,edge);
         if(paving)q=coping?vec2(local.y,side):local;
         float j=floor(q.y/size.y);
         float hash=fract(j*.723514+axis.x*3.137);
         size.x*=.88+.24*hash;
         vec2 st=vec2(q.x/size.x+.5*mod(j,2.)+.19*hash,q.y/size.y);
         vec2 d=(fract(st)-.5)*size;
         vec4 lot=cpCell(floor(st)+vec2(163.,73.));
         float radius=paving?.004:.005+.013*lot.x;
         vec2 wall=abs(d)-.5*size+radius;
         vec2 corner=max(wall,vec2(0.));
         vec2 N=dot(corner,corner)>.00000001?normalize(corner):
                  wall.x>wall.y?vec2(1.,0.):vec2(0.,1.);
         N*=sign(d);
         float chip=smoothstep(.527,.869,.33*chips.x+.295*grit.a+.375*lot.b);
         float gap=radius-length(corner)-min(0.,max(wall.x,wall.y));
         gap-=.0027*(grit.z-.5)+.0042*(chips.g-.5)+.0067*chip;
         if(coping)N=N.yx*vec2(sign(local.x),1.);
         if(strip>.5)N=N.yx*vec2(-sign(local.x),1.);
         float spread=max(.00052,.49*(abs(dot(N,gx))+abs(dot(N,gy))));
         float joint=cpLine(max(0.,gap),paving?.0034:.003+.0026*lot.z,spread);
         float crown=cpLine(max(0.,gap),paving?.012:.011,spread);
         float hem=cpLine(edge-(paving?.0:.258),.0064,aa);
         vec3 dark=vec3(.113,.124,.135),buff=vec3(.281,.263,.242);
         float tone=clamp(.78*lot.g+.235*lot.b+.196*(wear.z-.5),.0,1.);
         vec3 block=mix(dark,buff,tone);
         vec3 granite=textureGrad(cpSlab,local*.43,gx*.43,gy*.43).rgb;
         block*=vec3(.819)+.529*mix(vec3(granite.g),granite,.294);
         float wash=smoothstep(.454,.783,.46*large.x+.293*wear.b+.247*grain.z);
         block*=1.048-.251*wash+.232*(grain.z-.5)-.087*polish;
         block*=mix(vec3(1.),vec3(.739,.697,.611),age*wash);
         if(paving){
            block*=coping?vec3(1.388,1.36,1.32):vec3(1.254,1.268,1.302);
            hem=cpLine(min(abs(crossCut),abs(side)),.0041,aa);
         }
         float shell=smoothstep(.584,.836,.61*grit.z+.39*chips.r);
         block*=1.+detail*(.176*(chips.x-.5)+.413*shell-.247*chip+.362*(grit.g-.5));
         float pits=smoothstep(.635,.87,.51*chips.z+.31*grit.b+.18*grain.y);
         block*=1.-detail*(.523*pits+.149*smoothstep(.687,.824,.58*wear.g+.42*lot.y));
         float shade=.599*joint+.153*crown+.353*hem;
         float visible=1.-smoothstep(.025,.129,areaPx);
         block*=1.-mix(paving?.016:.083,shade,visible)-.333*seep;
         vec2 slope=.069*(chips.rg-.5)+.097*(grit.yz-.5)+.065*(lot.xw-.5);
         slope+=N*(crown-.647*joint)*(.295+.079*lot.z);
         float gloss=.707+.084*lot.a-.137*polish+.067*joint-.137*wash;
         stone=vec4(block,gloss);
         normalAmount=vec3(frame*slope,mask);
         return;
      }
      // A scanned tile has twelve courses. Displace the bed slowly,
      // turn two rows along the gutter and vary stone length by course.
      vec2 freq=vec2(.253,.577)*mix(1.,.922,plaza);
      float row=bed.y*12.*freq.y+.5;
      vec2 bond=fract((floor(row)+.29)*vec2(.36819,.73141));
      freq.x*=.829+.306*bond.x;
      vec2 u=bed*freq+vec2(bond.y,0.);
      gx=mix(gx,gx.yx,strip)*freq;
      gy=mix(gy,gy.yx,strip)*freq;
      // The measured stone faces stand proud of the mortar. Walk a
      // short view ray into the same packed scan used in SoHo, fading
      // out well before the footprints span a whole block. No parallax
      // across the bond boundaries, where adjacent courses have new UVs.
      float distanceToJoint=min(fract(row),1.-fract(row))*.144;
      float close=1.-smoothstep(.016,.055,areaPx);
      float heightFade=cpProfileReady*close;
      vec3 face=vec3(1.,.878,.681);
      if(heightFade>.001&&dot(eye,eye)<94.3){
         vec2 localEye=(grid*eye.xz)*frame;
         vec2 ray=mix(localEye,localEye.yx*vec2(1.,-sign(local.x)),strip)/max(.57,abs(eye.y));
         float focus=(1.-smoothstep(4.32,9.71,length(eye)))*smoothstep(.0,.023,distanceToJoint);
         vec2 stride=clamp(ray*.026,vec2(-.064),vec2(.064))*freq*focus*heightFade;
         if(focus>.01){
           vec2 upper=u+.144*stride;
           float top=textureGrad(cpProfile,upper,gx,gy).b;
            u+=(top-.684)*stride;
         }
      }
      // Fit a plane to a triangle of 10 mm samples. The same three
      // taps give us slope, contact shade and polish, including when
      // a warm-coloured stone is actually flush with its neighbour.
      // Eco reuses the colour scan here instead of loading a height map.
      vec2 N=vec2(0.);
      if(close>.001){
         vec3 a=textureGrad(cpProfile,u-freq*vec2(.009,.0052),gx,gy).rgb;
         vec3 b=textureGrad(cpProfile,u+freq*vec2(.009,-.0052),gx,gy).rgb;
         vec3 c=textureGrad(cpProfile,u+freq*vec2(0.,.0104),gx,gy).rgb;
         face=(a+b+c)/3.;
         vec3 levels=mix(vec3(a.g,b.g,c.g),vec3(a.b,b.b,c.b),cpProfileReady);
         N=vec2(levels.x-levels.y,.5*(levels.x+levels.y)-levels.z)*vec2(1.87,2.16);
         N=clamp(N,vec2(-.43),vec2(.43));
      }
      vec3 block=textureGrad(cpSett,u,gx,gy).rgb;
      float joint=1.-smoothstep(.082,.257,block.g);
      float rake=max(cpLine(edge-.292,.007,aa),cpLine(distanceToJoint,.0058,aa))*detail;
      float warm=clamp(.416+2.97*(block.r-block.b)+.163*(wear.y-.5),0.,1.);
      vec3 granite=mix(vec3(block.g),block,.453);
      granite*=mix(vec3(.595,.699,.816),vec3(.804,.774,.732),warm);
      granite*=.821+.211*wear.z+.124*(large.y-.5)-.091*polish-.113*age;
      granite*=1.-.216*joint-.237*rake-.368*seep;
      float throat=1.-smoothstep(.374,.645,face.b);
      float crown=smoothstep(.563,.874,face.b)*smoothstep(.724,.984,face.r);
      float shade=smoothstep(.53,.923,face.r);
      granite*=1.+heightFade*(.177*crown-.289*throat-.241*(1.-shade));
      granite+=heightFade*vec3(.029,.024,.019)*throat*grit.a;
      vec2 slope=.113*(chips.zw-.5)+.094*(grain.xy-.5);
      slope+=mix(N,N.yx*vec2(-sign(local.x),1.),strip)*close*(1.-.57*joint);
      float recess=clamp(mix(face.g-block.g,.133*throat,cpProfileReady),0.,.36);
      granite*=1.+close*(.246*(grit.b-.5)-.94*recess);
      // Earlier bituminous repairs persist in individual recessed joints.
      float seal=smoothstep(.723,.907,.431*wear.a+.294*large.r+.183*grain.z+.092*chips.r+.129*joint+.212*age);
      float lip=cpLine(best,.023,aa);
      granite*=1.-.242*seal-.351*lip;
      granite+=seep*.093*smoothstep(.63,.84,.71*chips.a+.29*grit.r)*vec3(1.,.751,.496);
      float gloss=.663+.161*grain.a-.209*polish+.084*joint-.081*seal;
      gloss=clamp(gloss+heightFade*(.52*(face.g-.864)-.134*crown+.047*throat),.333,.962);
      stone=vec4(granite,gloss);
      normalAmount=vec3(frame*slope,mask*(1.-.947*seal));
   }
   void cpSample(out vec3 tint,out float rough,out vec2 bump,vec3 eye){
     float kind=floor(cpType+.5);
     float cpFilm=cpWeather.x*cpWeather.w;
     if(kind==23.)kind=1.;
     ${window.RiversidePaving?.('cpMetres','kind')||''}
     #if CP_FAMILY == 1
       if(kind==1.||kind==11.)discard;
     #elif CP_FAMILY == 2
       if(kind<.5)discard;
     #endif
     // Keep the scans, utility patches and noise continuous across tiles.
     // Rotate only the sidewalk flags to the local street grid.
     mat2 grid=mat2(.998027,.062791,-.062791,.998027);
     // Unroll the curb texture perpendicular to this return. A fixed
     // diagonal projection collapses to stripes where it runs parallel.
     vec2 p=grid*cpMetres+cpWall*(kind==11.?grid*cpLocal:vec2(.79,.64));
     vec2 dx=dFdx(p),dy=dFdy(p);
     // Long, oblique road pixels can still resolve a feature across a
     // kerb or wheel path. Use the projected footprint between the axes
     // for broad wear, and keep the long axis for anti-aliasing fine cuts.
     vec2 footprint=vec2(length(dx),length(dy));
     float px=max(.0005,.52*max(footprint.x,footprint.y));
     float areaPx=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.32*px,px);
     float middle=1.-smoothstep(.065,.252,areaPx);
     float fine=1.-smoothstep(.021,.12,px);
     vec4 large=cpRandom(p*.119);
     vec4 wear=cpRandom(p*.578+13.);
     vec4 grain=cpRandom(p*2.17);
     vec4 chips=cpRandom(p*27.);
     vec4 grit=cpRandom(p*131.);
     float damp=smoothstep(.56,.804,.37*wear.b+.28*grain.r+.28*large.g+.07*chips.r);
     float patina=.844+.178*large.x+.094*wear.y+.055*grain.b;
     cpDrainage=.143+.166*damp;
     bump=.128*(grit.zw-.5)+.063*(chips.yw-.5)+.036*(grain.xy-.5);
     rough=.81+.12*(grain.a-.5);

     float distanceToEdge=4.;
     vec2 fromLip=vec2(0.);
     if(cpSurvey>.5&&(kind<1.5||kind==12.)&&areaPx<.602){
       distanceToEdge=mix(cpEdge(cpMetres,false,areaPx,fromLip),4.,smoothstep(.265,.602,areaPx));
     }
     #if defined(PARK_GROUND) && (CP_FAMILY == 0 || CP_FAMILY == 2)
     if(kind==1.&&(pkInfo.x>0.||pkInfo.z>0.)){
       float site=pkArea(cpMetres-cpBasis.xy);
       vec2 at=cpMetres;
       if(site==1.)at+=vec2(262.832635,2260.408019);
       vec2 local=mat2(.99803206,.06270541,-.06270541,.99803206)*at;
       if(site>.5&&(site!=1.||msInside(local))){
         // Inscope's lowered footway (1.2) has its own narrow curb.
         // Ignore the flat survey's wider sett band on that path.
         float margin=abs(cpType-1.2)<.01?3.:distanceToEdge;
         msPark(local,margin,dx,dy,px,areaPx,tint,rough,bump,site);
         bump=bump*grid*(.29+.71*fine);
         return;
       }
     }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 1
     vec4 graniteCourse=vec4(0.);
     vec3 cobble=vec3(0.);
     if(cpCourseCount>0&&(kind<.5||kind==5.)){
       cpBelgian(step(.5,kind),grid,dx,dy,areaPx,distanceToEdge,eye,
                  large,wear,grain,chips,grit,graniteCourse,cobble);
     }
     if(kind<.5){
       // A block can have newer dark binder or a grey, oxidised wearing
       // course. Keep this field in a continuous frame across the island.
       vec4 district=cpRandom(p*.0186+29.);
       vec2 history=cpWearing(cpMetres);
       float condition=history.y;
       float oxidation=clamp(.713*history.x+.287*smoothstep(.24,.754,.56*district.r+.32*district.b+.12*large.r),0.,1.);
       vec2 q=p*.314;
       vec3 t=texture2D(cpAsphalt,q,-.39).rgb;
       vec3 alt=texture2D(cpAsphalt,mat2(.71,-.94,.94,.71)*q+51.).rgb;
       vec2 n=texture2D(cpAsphaltN,q,-.22).xy*2.-1.;
       // Keep the scanned aggregate in phase with the paint. Low
       // frequencies come from oxidation and the last paving pass.
       vec3 rock=mix(t,alt,.103+.319*large.w);
       rock=max(vec3(.022),rock+(rock-vec3(.197,.184,.172))*.23);
       float guide=0.,wheel=0.,dress=0.,warm=0.,joint=0.,bleed=0.,polish=0.,dripSite=0.;
       float brake=0.,grooves=0.;
       vec4 pressure=cpPressure(cpMetres,dx*grid,dy*grid,large,chips,areaPx);
       // Pavement breakup between the sub-centimetre scan and half-
       // metre drainage stains. Grain remains legible at a walking angle.
       vec4 scaleNoise=texture2D(cpNoise,(p*8.93+.24*grain.yw)/256.,-.43);
       float mineralAge=.42*scaleNoise.a+.29*grain.w+.19*wear.y+.1*chips.b;
       float eroded=smoothstep(.571,.782,mineralAge+.172*(condition-.5));
       if(cpSurvey>.5&&areaPx<.384){
         vec4 lane=cpTravel(cpMetres);
         float lateral=lane.z;
         float D=abs(lateral);
         guide=lane.w*(1.-smoothstep(1.43,2.12,D))*(1.-smoothstep(.158,.384,areaPx));
         vec2 normal2=grid*vec2(-lane.y,lane.x);
         float crossPx=clamp(.52*(abs(dot(dx,normal2))+abs(dot(dy,normal2))),.001,1.32*px);
         // Long swipes along the local traffic direction. The transverse
         // sample coordinate follows the local lane through bends.
         float along=abs(lane.x)>abs(lane.y)?p.x:p.y;
         vec4 roll=cpRandom(vec2(lateral*3.95,along*.136)+14.);
         vec4 drag=texture2D(cpNoise,(vec2(lateral*25.3,along*.941)+8.)/256.,-.42);
         float axle=abs(D-.802-.167*(large.w-.5)-.122*(roll.x-.5)-.031*(scaleNoise.g-.5));
         float line=(1.-smoothstep(.046,.448+crossPx,axle))*min(1.,.256/crossPx);
         float useRate=smoothstep(.22,.711,.35*roll.g+.35*large.b+.30*district.y);
         // Keep both track widths coherent across a lane, then feather
         // the print away as the local binder or aggregate changes.
         float coat=smoothstep(.295,.659,.47*large.r+.329*wear.w+.201*district.b);
         float traffic=guide*(.481+.711*useRate)*(.633+.561*coat);
         float exposure=.536+.394*history.x+.208*condition;
         wheel=traffic*line*exposure;
         float rubber=cpLine(axle-.081,.024,crossPx)*smoothstep(.389,.789,roll.g);
         polish=traffic*(.716*line+.284*rubber)*(.51+.43*roll.w+.16*drag.g);
         // Engine and transmission spots collect between the paths,
         // usually in small broken clusters rather than an unbroken line.
         float drip=smoothstep(.472,.775,.38*wear.g+.32*scaleNoise.x+.19*chips.x+.11*grain.z);
         float center=1.-smoothstep(.057,.557+px,abs(lateral+.47*(grain.a-.5)));
         dripSite=guide*center;
         bleed=dripSite*(.129+.842*drip+.278*wear.x)*smoothstep(.244,.724,roll.r);
         float edge=abs(D-(1.414+.068*(roll.a-.5)+.017*(chips.b-.5)));
         joint=guide*cpLine(edge,.014,crossPx)*smoothstep(.38,.7,large.y)*smoothstep(.22,.68,wear.w);
         float polishFringe=cpLine(axle-.299,.141,crossPx);
         dress=guide*.18*(roll.b-.5)+traffic*((.132+.494*line)*(drag.a-.5)*middle-.215*rubber+.136*polishFringe)*exposure;
         warm=guide*smoothstep(.41,.8,large.g)*smoothstep(.38,.723,roll.w);
         // Dark strips of embedded rubber alternate with lighter
         // polished stone. The contact is about a tyre wide and breaks
         // up toward the edge of each traffic guide.
         float shoulder=1.-smoothstep(.031,.158+crossPx,axle);
         float dragMark=smoothstep(.471,.707,.381*roll.r+.364*wear.b+.255*large.g);
         brake=guide*shoulder*dragMark*(.44+.56*useRate)*middle;
         grooves=brake*(.32+.68*drag.b)*(.763+.294*scaleNoise.r);
         dress+=middle*traffic*(.154*line*(drag.g-.584)-.113*rubber)-.206*grooves;
       }
       CpRepair job=cpRestore(p,dx,dy,grain,chips);
       vec4 row=job.seed;
       vec2 centerDelta=job.delta,extent=job.extent;
       float cut=job.cut;
       float intact=(.63+.37*smoothstep(.04,.63,condition))*(1.-smoothstep(.16,.51,areaPx));
       float present=step(.539,row.x)*intact;
       float relaid=job.fill*intact;
       float seam=job.rim*intact;
       float scar=cpLine(cut-.056,.042,job.aa)*present;
       vec2 fracture=cpBreaks(p,large,wear,grain,chips,grit);
       vec2 aa=max(vec2(.42*areaPx),.54*(abs(dx)+abs(dy)));
       float crack=cpLine(fracture.x,.009,aa.x)*smoothstep(.47,.715,wear.r);
       crack+=cpLine(fracture.y,.01,aa.y)*smoothstep(.46,.72,grain.g);
       // Some fractures have been routed and filled with rubberised
       // asphalt. A short overband flows out beyond the original lip.
       float spread=.024+.019*grain.w+.012*(chips.x-.5);
       float fillX=cpLine(fracture.x,spread,aa.x)*smoothstep(.435,.732,.53*large.z+.47*wear.r);
       float fillY=cpLine(fracture.y,spread*.68,aa.y)*smoothstep(.532,.764,.38*large.b+.62*wear.g);
       float sealed=max(fillX,fillY)*(.541+.48*grain.a)*(1.-relaid)*middle;
       float spall=cpLine(fracture.x-.065,.057,px)*smoothstep(.58,.82,wear.r);
       float oil=damp*smoothstep(.47,.7,large.b);
       float stain=smoothstep(.513,.808,.37*wear.a+.303*grain.b+.22*chips.b+.107*grit.g);
       float edge=distanceToEdge+.102*(grain.g-.5)+.054*(chips.a-.5);
       float gutter=1.-smoothstep(.087,.601+.306*(wear.x-.5),edge);
       float dirt=clamp(gutter*(.38+.627*wear.x)+.56*oil+.43*seam,0.,1.);
       float tar=cpLine(edge-.087,.067,areaPx)*(.362+.706*wear.z);
       // Water drains toward the surveyed curb but can hang in the
       // wheel ruts and at either edge of a sealed cut. A new lift is
       // usually proud of the older course. Leave its crown drier.
       float hollow=smoothstep(.257,.751,.37*large.g+.29*wear.g+.187*wear.b+.153*grain.z);
       cpDrainage=clamp(.123+.349*hollow+.153*wheel+.079*bleed+.466*gutter+
                        .272*seam+.167*scar+.084*sealed-.142*relaid,.043,1.);
       float fineDust=smoothstep(.74,.96,grit.g)*smoothstep(.54,.73,grain.x);
       float bond=smoothstep(.406,.706,.437*large.a+.295*wear.r+.177*grain.b+.091*scaleNoise.x);
       float weather=(.821+.194*large.a+.127*wear.x+.084*bond)*(1.-(.158+.223*condition)*stain);
       float repair=(1.-(.192+.474*row.z)*relaid)*(1.-(.31+.263*wear.w)*seam+.142*scar);
       float age=1.-(.653*min(1.,crack)+.214*spall)*(1.-relaid)*(.106+.854*condition);
       vec3 base=mix(vec3(.248,.277,.294),vec3(.493,.512,.521),oxidation);
       base*=mix(vec3(.952,.982,1.026),vec3(1.093,1.026,.933),district.a);
       // Abraded lanes scatter paler aggregate under a shallow, dusty
       // tyre print. Preserve the natural grain even on very new asphalt.
       float scale=1.029+dress-(.324+.153*condition)*wheel-.614*joint-.106*warm-.514*bleed;
       float mineral=(grit.b-.5)*.344+(chips.a-.5)*.245+(scaleNoise.g-.5)*.116;
       // The tread presses a darker path into the road. Between axles
       // only the intermittent engine drips collect. A fresh lift has
       // yet to acquire quite the same pressure stain as the old course.
       float printed=smoothstep(.246,.719,.56*large.g+.28*wear.w+.16*grain.w);
       float rubberPress=(.88-.36*relaid)*(.57+.49*printed+.29*condition);
       float wornCourse=.231*pressure.x+.124*pressure.y+.097*pressure.w;
       wornCourse*=.83+.481*scaleNoise.z+.392*(grit.x-.5);
       float middleOil=pressure.z*smoothstep(.403,.722,.528*wear.z+.228*grain.g+.244*large.x);
       wornCourse+=middleOil*(.179+.213*chips.a);
       float rollingScale=max(.253,scale+mineral*middle);
       rollingScale*=max(.43,1.-rubberPress*wornCourse);
       tint=mix(rock,alt,.41*relaid)*base*rollingScale*repair*weather*age;
       tint*=mix(vec3(1.),vec3(1.086,.981,.868),middleOil);
       tint=mix(tint,vec3(.013,.014,.016)*(.617+.741*grit.r),sealed*.812);
       float sluice=smoothstep(.41,.773,.596*wear.b+.404*large.r);
       tint*=max(.19,1.-.308*dirt-.266*tar-gutter*(.086+.123*sluice));
       tint*=mix(vec3(1.),vec3(.837,.779,.726),eroded);
       tint+=vec3(.068,.061,.053)*fineDust*(1.+gutter);
       // Resolve pale stone faces, dark sockets and flecks of mica from
       // the same scanned aggregate as the paint. Keep the average at
       // distance instead of amplifying individual subpixel grains.
       float relief=1.-smoothstep(.008,.065,areaPx);
       float tooth=t.g+.078*(grit.b-.5)+.043*(chips.b-.5);
       float quartz=smoothstep(.217,.338,tooth);
       float pocket=1.-smoothstep(.081,.165,tooth);
       float exposedStone=relief*(.43+.382*oxidation+.261*condition+.173*eroded)*(1.-.683*sealed-.214*relaid);
       tint*=1.+exposedStone*(.27*quartz-.414*pocket);
       tint+=vec3(.035,.034,.033)*quartz*exposedStone*(.23+.611*grit.x+.392*polish);
       tint*=mix(vec3(1.),vec3(.857,.802,.767),grooves);
       float litter=gutter*smoothstep(.67,.805,grain.g*.22+chips.y*.39+grit.x*.39);
       tint+=vec3(.179,.129,.058)*litter;
       // Along the gutter, traffic leaves isolated patches of pale silt
       // on a dark swept seam. The water line is discontinuous and varies
       // slowly along the block. No open-water or mirror effect.
       if(gutter>.001&&middle>0.){
         float tide=.231+.397*(wear.z-.5)+.137*(grain.z-.5)+.027*(chips.b-.5);
         float crust=cpLine(edge-tide,.032,areaPx)*smoothstep(.502,.763,wear.g);
         float muck=smoothstep(.407,.745,.43*grain.x+.39*wear.y+.18*scaleNoise.z);
         float splash=gutter*middle*(.28+.72*muck);
         float debris=smoothstep(.602,.808,.56*chips.a+.27*grit.r+.17*grain.g);
         tint=mix(tint,tint*vec3(.783,.687,.577),splash);
         tint+=vec3(.074,.061,.046)*(.142*crust*middle+.74*debris*splash);
         float grout=distanceToEdge+.009*(grit.x-.5)+.027*(chips.z-.5);
         float caulk=cpLine(grout-.018,.024,areaPx);
         float pitch=cpLine(grout-.063,.017,areaPx)*smoothstep(.42,.77,wear.z);
         tint*=1.-fine*(.426*caulk+.251*pitch);
         bump+=fine*(.162*caulk-.098*pitch)*(grid*fromLip);
         tint*=1.-(.338+.229*sluice)*(1.-smoothstep(.009,.112+areaPx,distanceToEdge))*middle;
         // A broken line of fines accumulates beyond the caulk. Thin
         // runoff carries the lighter crushed stone a little farther.
         float bank=smoothstep(.383,.721,.489*wear.r+.331*grain.y+.18*chips.z);
         float deposit=cpLine(grout-.122-.132*(grain.x-.5),.083,areaPx)*bank*fine;
         float ballast=smoothstep(.54,.806,.594*chips.b+.406*grit.r);
         tint*=1.-deposit*(.462-.235*ballast);
         tint+=deposit*ballast*vec3(.198,.153,.092)*(.535+.654*grit.y);
         bump+=.283*deposit*(chips.yw-.5);
         // Flood residue behind compacted grit has a scalloped edge.
         // The next pass of a wheel sweeps the outer shoulder clean.
         float shell=grout-.204-.186*(grain.g-.5)-.367*(wear.b-.5);
         float sweep=cpLine(shell,.044,areaPx)*fine*bank;
         float grains=smoothstep(.55,.812,.66*chips.b+.34*grit.z);
         float scour=smoothstep(.44,.784,.573*wear.x+.254*grain.x+.173*scaleNoise.x);
         float band=(1.-smoothstep(-.055,.044,shell))*gutter*scour;
         tint*=1.-band*vec3(.184,.228,.269)-.098*sweep;
         tint+=vec3(.149,.127,.097)*grains*(sweep+.418*band)*(.674+.466*grit.a);
       }
       // Patched shoulder, low ferric wash and cast iron transition
       // strip continue from the edge of the grate up to the actual curb.
       if(cpSurvey>1.5&&distanceToEdge<1.064&&areaPx<.15){
         vec2 f=cpInlet();
         if(abs(f.x)<1.081&&abs(f.y)<.756){
           float fade=1.-smoothstep(.046,.144,areaPx);
           float border=max(abs(f.x)-.475,-f.y-.348);
           float run=border+.072*(scaleNoise.g-.5)+.043*(chips.y-.5);
           float lift=1.-smoothstep(.009,.157,run);
           float bitumen=cpLine(run-.006,.013+.016*grain.z,areaPx)*(.41+.59*scaleNoise.x);
           float wash=(1.-smoothstep(.02,.375,border))*smoothstep(.33,.772,.467*wear.g+.533*grain.b);
           cpDrainage*=1.-.733*fade*(1.-smoothstep(.016,.389,border));
           tint*=1.-fade*(.423*bitumen+.227*lift+.131*wash);
           tint+=vec3(.061,.033,.012)*wash*(.513+.49*grit.y)*fade;
           float strap=(1.-smoothstep(.439-areaPx,.463+areaPx,abs(f.x)))*smoothstep(.256,.29,f.y);
           vec3 plate=vec3(.058,.053,.048)*(.42+.77*grit.g+.358*grain.r);
           plate*=1.-.692*cpLine(distanceToEdge-.016,.012,areaPx);
           tint=mix(tint,plate,strap*fade);
         }
       }
       // Binder reflects at a shallower angle than dusty aggregate.
       rough=clamp(.789-.147*relaid-.077*dirt-.215*seam-.133*tar+.155*(wear.r-.5)+.058*crack-.243*polish-.157*bleed-.137*joint+.115*eroded-.319*sealed,.402,.968);
       rough=clamp(rough+exposedStone*(.104*pocket-.116*quartz)-.084*grooves,.351,.971);
       bump+=((1.084+.32*exposedStone)*n+.059*(wear.rg-.5)+.022*(large.rb-.5)+.109*(scaleNoise.zx-.5))*(1.-.47*polish);
       bump+=.155*seam*job.face-.153*sealed*(chips.xy-.5);
       // Milling and cold patch age unevenly. Darken the sealant
       // bleed and catch the pale aggregate thrown beyond the cut.
       float exposed=cpLine(cut-.102,.085,px)*present*smoothstep(.526,.731,grain.r*.46+chips.a*.54);
       tint*=1.+.25*exposed-.27*scar*smoothstep(.52,.63,.72*grain.z+.28*grit.y);
       tint=mix(tint,tint*mix(vec3(.871,.939,1.012),vec3(1.149,1.051,.949),row.y),relaid);
       if(present>.01&&cut<.264&&areaPx<.115){
         // Roll a replacement course along its long axis. The cold
         // shoulder stays rough. The ironed centre picks up irregular
         // lines in the rubber and fine grooves in the binder.
         float visible=present*(1.-smoothstep(.032,.115,areaPx));
         vec2 local=(row.y<.42?centerDelta.yx:centerDelta);
         local+=vec2(local.y,-local.x)*(.066*row.w-.033);
         vec2 uv=local*vec2(38.21,1.83)+.184*grain.xy;
         vec4 ribs=cpRandom(uv+row.ba*156.);
         float ridge=(.561*ribs.g+.439*ribs.r-.5)*visible;
         float compaction=1.-smoothstep(.018,.181,-cut);
         float scatter=smoothstep(.39,.734,.378*scaleNoise.a+.392*wear.w+.23*grain.b);
         float press=job.fill*visible*(.372+.628*scatter);
         // Broader reinstatements take two or more passes. The flanks
         // of the roller overlap and pick up grit from the old surface.
         float section=abs(fract((local.x+.035*(grain.g-.5))/(.631+.459*row.x)+row.g)-.5);
         float overlap=cpLine(section,.041+.031*ribs.w,areaPx)*smoothstep(.512,.843,min(extent.x,extent.y));
         float fines=smoothstep(.483,.774,.526*chips.w+.367*grain.g+.107*grit.x);
         float drag=.269*(ribs.z-.5)+.264*(wear.g-.5)+.537*(section-.25)*scatter;
         tint*=1.+press*(.764*ridge+drag-.198*compaction-.242*overlap);
         tint+=press*vec3(.044,.039,.031)*fines*(.747*overlap+.598*compaction);
         rough-=press*(.071+.152*ridge+.067*overlap-.123*compaction);
         bump+=(row.y<.42?vec2(0.,ridge):vec2(ridge,0.))*.362*press;
         // A thin bitumen bead seals the vertical sawn face. Flat
         // surfaces meet its two shoulders with opposite slopes.
         float width=.012+.021*scaleNoise.w+.014*scatter;
         float lip=cut-.008-.022*(grit.r-.5)-.033*(chips.b-.5);
         float bead=visible*cpLine(lip,width,job.aa)*(.469+.531*scatter);
         float stepIn=visible*cpLine(lip+width+.011,.018,job.aa);
         float stepOut=visible*cpLine(lip-width-.006,.019,job.aa);
         float chatter=cpLine(cut-.113-.031*(grain.g-.5),.009,job.aa)*scatter*visible;
         float crumb=smoothstep(.573,.813,.59*chips.g+.41*grit.z);
         tint*=1.-.322*bead-.171*stepIn-.398*chatter;
         tint+=vec3(.071,.065,.056)*stepOut*(.223+.892*crumb);
         float blown=cpLine(lip-.068,.092,job.aa)*visible;
         tint+=blown*vec3(.103,.093,.078)*(.436*crumb+.263*fines+.257*quartz)*(.42+.568*scatter);
         // The disk can run past a square corner as it lifts at the end.
         // Align that fine cut with the same tilted axis as the patch.
         vec2 box=row.y<.42?extent.yx:extent;
         float end=abs(local.y)-box.y;
         if(end>-.053){
           float rim=abs(local.x)-box.x;
           float saw=cpLine(rim+.009*(grit.g-.5),.007,job.aa)*(1.-smoothstep(.017,.119+.16*row.w,end));
           tint*=1.-.567*saw*visible*(.31+.69*scatter);
         }
         bump+=job.face*(.342*stepOut-.319*stepIn-.101*chatter);
         rough=mix(rough,.319+.119*grain.x,bead);
         cpDrainage=clamp(cpDrainage+.115*stepOut+.066*chatter-.081*bead,.026,1.);
       }
       if(px<.092){
         float chip=.371*grit.g+.334*chips.z+.295*grain.g;
         float pock=smoothstep(.671,.855,chip);
         float grease=smoothstep(.631,.749,.53*wear.a+.29*grain.x+.13*chips.r+.05*grit.x);
         float debris=edge-.154-.331*(grain.x-.5)-.112*(wear.b-.5);
         float silt=(1.-smoothstep(-.017,.134,debris))*smoothstep(.214,.678,wear.g);
         float salts=cpLine(debris,.021,areaPx)*smoothstep(.402,.778,wear.g)*smoothstep(.293,.747,scaleNoise.r);
         float flint=smoothstep(.762,.954,grit.r+.097*(chips.w-.5));
         float pores=smoothstep(.692,.869,grit.w+.132*(grain.z-.5));
         float dark=smoothstep(.524,.721,.46*scaleNoise.w+.31*grain.b+.23*chips.g)*grease;
         float gritEdge=gutter*smoothstep(.587,.811,.62*chips.w+.38*scaleNoise.r);
         float pit=cpLine(min(fracture.x,fracture.y),.057,px)*eroded*(1.-relaid);
         float chipOut=smoothstep(.513,.746,.43*chips.r+.57*scaleNoise.y)*pit;
         tint*=1.-fine*min(.824,.375*pock+.134*grease+.299*dark+.316*silt+.401*pores+.368*chipOut);
         tint+=vec3(.062,.059,.055)*(.292*salts+.836*flint+.141*silt+.244*pit)*fine;
         tint+=vec3(.064,.056,.045)*gritEdge*(.26+1.03*grit.y)*fine;
         tint*=1.+.294*(scaleNoise.b-.5)*fine*(.41+eroded+gutter);
         rough=max(.402,rough-.072*fine*grease);
         bump+=.127*(flint-pores)*(chips.ra-.5)*fine;
       }
       // Engine drips collect between the wheel paths and around the
       // parking strip. Separate the dull, absorbed halo from a glossier
       // dark centre. The scattered smaller drops are bound to its seed.
       float parking=smoothstep(.397,.712,edge)*(1.-smoothstep(1.128,1.463,edge));
       float spillSite=max(dripSite,parking)*(.354+.646*middle)*(1.-.82*relaid);
       if(spillSite>.018&&areaPx<.094){
         vec2 pitch=vec2(1.822,2.397),cell=(p+vec2(17.2,-4.76))/pitch;
         vec4 seed=cpCell(floor(cell)+vec2(37.,71.));
         if(seed.a>.372){
           vec2 spot=(fract(cell)-.5)*pitch-(seed.xy-.5)*(pitch-vec2(.932,1.09));
           spot+=.061*(scaleNoise.zx-.5)+.027*(chips.ga-.5)+.009*(grit.rb-.5);
           float radius=.036+.166*seed.z*seed.z;
           vec2 shift=vec2(.177+.087*seed.b,.482*(seed.x-.5))*sign(seed.y-.501);
           vec2 blob=spot*vec2(1.17,.89);
           float d=length(blob)-radius;
           d=min(d,length(blob-.493*shift)-.522*radius);
           d=min(d,length(spot-shift)-.236*radius);
           // A spritz of much smaller drops beyond the main stain.
           // Bind both the drips and the absorbed film to the same spot.
           vec2 tip=spot+.578*shift.yx;
           float splash=length(tip+vec2(.017,.114))-.024*seed.b-.007;
           splash=min(splash,length(tip+vec2(.094,.143))-.014*seed.x-.008);
           splash=min(splash,length(tip+vec2(-.031,.221))-.021*seed.a);
           d=min(d,splash+.008);
           float mark=spillSite*smoothstep(.372,.721,seed.w)*(1.-smoothstep(.039,.094,areaPx));
           float film=(1.-smoothstep(-areaPx,.011+areaPx,d))*mark;
           float halo=(1.-smoothstep(.006,.063+areaPx,d))*mark;
           float edgeDark=cpLine(d,.013,areaPx)*mark;
           tint*=1.-vec3(.263,.325,.397)*halo-(.289+.182*grain.r)*film-.118*edgeDark;
           tint+=vec3(.021,.015,.008)*edgeDark*(.24+.71*grit.a);
           rough=mix(rough,.287+.192*chips.g,film);
           bump*=1.-.317*film;
         }
       }
       // Fatigue fractures branch into clusters. Position and orient each
       // web independently of paint, traffic and utility-cut coordinates.
       // Weather and the observed block rating control local visibility.
       if(px<.086&&condition>.09){
         vec4 net=cpWeb(p,grain,chips,grit);
         float worn=smoothstep(.204,.854,condition+.482*(net.z-.5));
         if(worn>.0&&net.w<.49){
           float web=texture2D(cpFoundry,net.xy).g;
           float shoulder=smoothstep(.051,.223,web)*(1.-smoothstep(.275,.589,web));
           float split=smoothstep(.187,.783,web+.196*(chips.w-.5));
           float amount=worn*(1.-relaid)*(1.-smoothstep(.021,.086,px))*(.532+.374*grain.w+.134*scaleNoise.r);
           float rake=.51*chips.z+.31*grain.g+.18*grit.r;
           tint*=1.-amount*(.883*split+.396*shoulder*(1.-rake));
           tint+=vec3(.102,.087,.071)*amount*shoulder*smoothstep(.431,.736,rake);
           rough=min(.971,rough+.097*amount*split);
           bump+=.387*amount*(shoulder+split)*(chips.rb-.5);
         }
       }
       if(cobble.z>.0){
         float apply=cobble.z*(1.-.69*relaid);
         if(cpSurvey>1.5&&distanceToEdge<1.064&&areaPx<.15){
           vec2 d=abs(cpInlet())-vec2(.48,.354);
           apply*=smoothstep(.015,.194,max(d.x,d.y));
         }
         tint=mix(tint,graniteCourse.rgb,apply);
         rough=mix(rough,graniteCourse.a,apply);
         bump=mix(bump,cobble.xy,apply);
         cpDrainage=mix(cpDrainage,.196+.154*damp+.375*gutter,apply);
       }
       // Side light at night makes the shallow ruts in a wearing course
       // legible. In the depressions a connected film hides the roughest
       // stone faces. On raised sealant and the crown, more grain shows.
       rough=clamp(rough-.093*pressure.x-.056*pressure.y-.082*middleOil,.349,1.);
       cpDrainage=min(1.,cpDrainage+.084*pressure.x+.095*pressure.y);
       if(cpFilm>.001&&areaPx<.219){
         float local=cpFilm*(1.-smoothstep(.087,.219,areaPx));
         float bed=cpDrainage+.187*wheel+.058*polish+.106*crack*(1.-relaid)
                    -.083*sealed-.051*relaid+.165*(scaleNoise.w-.5)+.112*(grain.b-.5);
         float low=smoothstep(.167,.693,bed);
         cpDrainage=mix(cpDrainage,low,.788*local);
         float pool=local*smoothstep(.295,.818,cpDrainage);
         bump*=1.-.591*pool;
         tint*=1.-.106*pool;
         rough=mix(rough,min(rough,.278+.104*scaleNoise.b),.684*pool);
       }
       if(areaPx<.202&&cpDeck(job,cpMetres,grid)){
         // A feathered asphalt shoulder follows the square steel cut.
         // The face is worn through on the wheel paths, still oxidised
         // along its sheltered rim. Two recessed eyes accept plate hooks.
         vec2 q=cpPlateCoord(job);
         vec2 d=abs(q)-vec2(.9144,1.2192);
         float end=max(d.x,d.y),aa=max(.00093,mix(areaPx,px,.211));
         float close=1.-smoothstep(.096,.202,areaPx);
         float steel=(1.-smoothstep(-aa,aa,end))*close;
         float outer=end+.086*(chips.b-.5)+.053*(grain.z-.5)+.059*(grit.y-.5);
         float seal=(1.-smoothstep(.019,.137+aa,outer))*close;
         float throat=cpLine(end-.009,.016,aa)*close;
         float gleam=cpLine(end+.016,.009,aa);
         float flange=cpLine(end+.048,.033,aa);
         float gritBand=smoothstep(.619,.852,.393*grain.x+.349*chips.a+.258*grit.r);
         float rust=smoothstep(.328,.787,.334*grain.z+.272*large.a+.224*wear.a+.17*chips.x+.173*flange);
         float polished=pressure.x*(.359+.477*wear.a+.362*grain.r);
         float score=smoothstep(.516,.749,.341*scaleNoise.g+.291*grain.a+.207*grit.x+.161*chips.y);
         vec3 iron=mix(vec3(.063,.065,.073),vec3(.157,.067,.028),rust);
         iron=mix(iron,vec3(.117,.111,.099),polished*.634);
         iron*=.683+.412*wear.r+.353*chips.g+.421*(grit.r-.5)+.482*score;
         // Yellow wash often remains only on the outer shoulder.
         float film=smoothstep(.364,.731,.337*chips.x+.29*grain.y+.18*grit.y+.193*wear.g);
         float heel=flange*(.113+.781*film)*smoothstep(.31,.611,.587*grain.x+.413*wear.a);
         float wash=heel*(1.-.51*polished)+.053*film;
         if(row.g<.287)wash=max(wash,.694*film+.159*gritBand-.303*polished);
         iron=mix(iron,vec3(.663,.354,.035)*(.68+.337*grain.g+.216*chips.x),wash*.763);
         vec2 handle=vec2(q.x,abs(q.y)-.823);
         float vein=length(vec2(max(0.,abs(handle.x)-.047),handle.y))-.019;
         float hook=1.-smoothstep(-aa,.006+aa,vein);
         float rim=cpLine(vein-.007,.013,aa);
         // Heat and pinning scars remain around the four corners.
         vec2 pin=abs(q)-vec2(.804,1.111);
         float cup=cpLine(length(pin),.031,aa);
         float lip=cpLine(length(pin)-.029,.006,aa);
         iron*=max(.042,1.-.733*rim-.857*hook-.632*cup);
         iron+=vec3(.097,.081,.069)*lip;
         iron+=vec3(.179,.161,.137)*(gleam+.471*rim)*(.629+.428*grain.x);
         vec3 pitch=vec3(.019,.018,.017)*(.679+.811*grit.z+.23*grain.y);
         tint=mix(tint,pitch+.031*gritBand,.816*seal);
         tint=mix(tint,iron,steel);
         tint*=1.-.73*throat;
         float slope=cpLine(end-.056,.062,aa)-cpLine(end-.125,.023,aa);
         vec2 axis=sign(q)*step(d.yx,d);
         if(row.g<.42)axis=axis.yx;
         bump=mix(bump,.102*(grit.ga-.5)+.059*(chips.zy-.5),steel);
         bump+=axis*close*seal*(.182*slope+.23*throat);
         cpMetal=mix(cpMetal,clamp(.432+.31*polished-.236*wash-.194*rust,.061,.79),steel);
         rough=mix(rough,.498+.192*rust-.19*polished+.048*wash,steel);
         cpDrainage=mix(cpDrainage,.226+.137*rust-.081*polished,steel)+.17*throat;
       }
       if(cpHasLid(job)&&max(abs(centerDelta.x),abs(centerDelta.y))<(row.b>.744?1.39:.662)&&areaPx<.169&&cpSurvey>.5){
         vec2 center=cpMetres-centerDelta*grid;
         vec2 margin=abs(center-cpBasis.xy-80.);
         if(max(margin.x,margin.y)<79.35&&cpCasting(center)>.786){
           vec2 v=normalize(vec2(1.,1.79*(row.w-.5)));
           mat2 angle=mat2(v.x,v.y,-v.y,v.x);
           // Isolated, abraded utility locate strokes just outside the
           // casting. The casting and its reserve always take precedence.
           if(row.b>.744&&px<.063&&max(margin.x,margin.y)<78.61&&min(extent.x,extent.y)>.913){
             float id=floor(row.y*3.999);
             vec2 uv=vec2(.25+.5*mod(id,2.),.75-.5*floor(id*.5));
             vec2 st=angle*centerDelta;
             st+=.016*(chips.xy-.5)+.011*(grit.zw-.5);
             if(max(abs(st.x),abs(st.y))<.972){
               float line=texture2D(cpFoundry,uv+.25*st).b;
               float film=smoothstep(.19,.77,.47*chips.a+.32*grain.x+.21*grit.r);
               vec3 ochre=vec3(.904,.517,.061),orange=vec3(.949,.138,.036);
               vec3 paint=row.z<.808?vec3(.047,.313,.591):row.z<.922?ochre:orange;
               tint=mix(tint,paint,line*(.129+.563*film)*(1.-smoothstep(.019,.063,px)));
             }
           }
           cpIron(angle*centerDelta,angle,step(.326,row.x)*(1.-step(.539,row.x)),vec2(.361+.063*row.y),
             mix(areaPx,px,.364),grit,chips,row.b,tint,rough,bump);
         }
       }
     #else
     if(false){
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 3
     }else if(kind==22.){
       // A flush steel lattice. The outside dimensions come from the
       // survey. The panel and bar spacing follow W 46th at Sixth.
       vec2 span=floor(cpLocal)*vec2(.10,.02);
       vec2 q=(fract(cpLocal)-.05)*(span/.9);
       vec2 qx=dFdx(q),qy=dFdy(q);
       vec2 aa=max(vec2(.00035),.55*(abs(qx)+abs(qy)));
       vec2 panels=max(vec2(1.),floor(span/vec2(2.55,.411)+.5));
       vec2 pitch=span/panels;
       vec2 joint=abs(fract(q/pitch+.5)-.5)*pitch;
       vec2 period=pitch/max(vec2(1.),floor(pitch/vec2(.083,.031)+.5));
       vec2 bars=abs(fract(q/period+.5)-.5)*period;
       // Integrate the fine grid at sub-pixel distances. For oblique
       // rays, project the dark sides of the bars into the openings.
       vec2 resolved=1.-smoothstep(.13*period,.61*period,aa);
       vec2 ribs=mix(vec2(.009,.005)/period,
         vec2(cpLine(bars.x,.0045,aa.x),cpLine(bars.y,.0025,aa.y)),resolved);
       vec2 ray=grid*eye.xz/max(abs(eye.y),.7);
       vec2 uvRay=qx*(ray.x*dy.y-ray.y*dy.x)+qy*(dx.x*ray.y-dx.y*ray.x);
       float det=dx.x*dy.y-dx.y*dy.x;
       vec2 shift=clamp(uvRay*vec2(.008,.021)*sign(det)/max(1.e-10,abs(det)),-period,period);
       vec2 halfWall=.5*abs(shift);
       vec2 wall=abs(fract((q-.5*shift)/period+.5)-.5)*period;
       vec2 sides=mix(abs(shift)/period,
         vec2(cpLine(wall.x,halfWall.x,aa.x),cpLine(wall.y,halfWall.y,aa.y)),resolved);
       float slit=1.-(1.-sides.x)*(1.-sides.y);
       float grate=1.-(1.-ribs.x)*(1.-ribs.y);
       float seam=cpLine(joint.x,.047,aa.x);
       float rib=max(cpLine(joint.y,.011,aa.y),cpLine(joint.x,.027,aa.x));
       vec2 end=min(q,span-q);
       float socket=max(cpLine(end.x,.059,aa.x),cpLine(end.y,.059,aa.y));
       float rim=max(cpLine(end.x,.038,aa.x),cpLine(end.y,.038,aa.y));
       float seat=max(cpLine(end.x,.015,aa.x),cpLine(end.y,.015,aa.y));
       float bolt=cpLine(length(joint),.014,areaPx);
       float sheen=fract(dot(floor(q/pitch),vec2(.625,.117)));
       float dirt=smoothstep(.46,.79,wear.b*.46+large.x*.24+chips.a*.3);
       vec3 oxide=mix(vec3(.103,.094,.079),vec3(.201,.074,.026),dirt);
       vec3 steel=mix(vec3(.336,.353,.372),oxide,.13+.36*dirt+.22*sheen);
       vec3 lower=mix(vec3(.011,.013,.015),steel*.274,slit);
       lower*=.48+.42*wear.y+.18*grain.x+.21*chips.z;
       tint=mix(lower,steel,grate);
       tint=mix(tint,oxide*.48,seam);
       tint=mix(tint,steel*.85,rib);
       tint=mix(tint,oxide*.417,socket);
       tint=mix(tint,steel*.666,rim);
       tint=mix(tint,vec3(.222,.205,.188)*patina,seat);
       tint=mix(tint,vec3(.079,.069,.051),bolt);
       tint*=.681+.306*patina+.39*(grit.z-.5)+.21*(chips.x-.5);
       rough=.691-.22*max(grate,rib)+.121*dirt;
       cpMetal=max(max(grate,rib),rim)*(.37-.26*dirt);
       bump*=.38;
     }else if(kind==20.){
       vec3 foliage=texture2D(cpGrass,p*.792+cpLocal*.49).rgb;
       float crown=smoothstep(.04,.33,min(cpLocal.y,.98-cpLocal.y));
       float leaf=smoothstep(.431,.704,.41*chips.w+.34*grit.y+.25*grain.r);
       tint=foliage*mix(vec3(.214,.593,.409),vec3(.946,1.49,.715),leaf);
       tint*=.356+.541*crown+.241*(grain.b-.5);
       bump+=.34*(chips.rb-.5);
       rough=.811;
     }else if(kind==19.){
       // Low privacy boards between fitted rear gardens. Different lots
       // weather differently, with clean caps and darkened feet.
       vec2 q=cpLocal;
       float pitch=.149;
       float seam=cpLine((fract(q.x/pitch)-.5)*pitch,.004,px);
       float foot=1.-smoothstep(.0,.32,q.y);
       float top=smoothstep(.64,1.44,q.y);
       vec4 plank=cpCell(vec2(floor(q.x/pitch),142.));
       vec4 fibre=cpRandom(q*vec2(52.,1.64));
       tint=mix(vec3(.089,.075,.064),vec3(.259,.165,.097),fract(floor(q.x/32.)*.739));
       tint*=.702+.36*plank.y+.26*fibre.x+.14*chips.x+.103*top;
       tint*=1.-.57*seam-.34*foot;
       rough=.864;bump*=.38;
     }else if(kind==14.){
       float code=floor(cpLocal.y/32.+.00024);
       float seed=mod(code,256.);
       vec2 q=vec2(mod(cpLocal.x,32.),max(0.,cpLocal.y-32.*code));
       float W=floor(cpLocal.x/32.)*.05;
       float treatment=mod(seed,8.);
       float x=q.x-16.,edge=W-abs(x),back=q.y;
       float signX=mod(treatment,2.)<1.?-1.:1.;
       float depth=fract(seed*.37831);
       float path=abs(x+signX*(W-.936-.579*depth))-.372;
       if(mod(seed,3.)<1.||treatment>6.5)path=8.;
       float plot=min(edge-.194-.379*depth,back-.513-.768*fract(seed*.4267))+.071*(chips.w-.5);
       float herb=1.-smoothstep(-.048-px,.048+px,plot);
       float yard=smoothstep(-.083-px,.083+px,min(path,plot));
       float band=mod(back,.662);
       float joint=cpLine(min(band,.662-band),.032,px);
       float stepGap=(1.-smoothstep(-px,px,path))*(1.-joint);
       vec3 lawn=texture2D(cpGrass,p*.543).rgb;
       vec3 concrete=texture2D(cpSlab,p*.518).rgb;
       vec3 turf=lawn*mix(vec3(.431,.753,.416),vec3(.894,1.22,.689),wear.b);
       turf*=.581+.316*large.w+.314*grain.x+.207*chips.r;
       turf*=mix(vec3(.625,.793,.892),vec3(1.15,1.053,.731),depth);
       if(treatment<2.){
         // Salvaged brick or pale patio slabs, alternating half bonds.
         vec2 pitch=treatment<1.?vec2(.245,.111):vec2(.58,.58);
         vec2 at=q/pitch;at.x+=.5*mod(floor(at.y),2.);
         vec2 jointSize=abs(fract(at)-.5)*pitch;
         float grout=cpLine(min(jointSize.x,jointSize.y),.005,px);
         vec3 tone=treatment<1.?vec3(.758,.335,.215):vec3(.726,.72,.689);
         turf=concrete*tone*(.764+.354*cpCell(floor(at)).y)*(1.-.542*grout);
       }
       if(treatment>6.5||back>6.53+3.2*depth&&treatment>3.5){
         float slot=cpLine((fract(q.x/.133)-.5)*.133,.006,px);
         vec4 wood=cpRandom(q*vec2(71.,1.45));
         turf=vec3(.194,.129,.076)*(.69+.389*wood.z+.21*grain.x)*(1.-.64*slot);
       }
       vec3 soil=vec3(.084,.057,.028)*(.411+.48*grain.z+.513*chips.a+.51*grit.g);
       vec3 herbs=mix(soil,lawn*vec3(.292,.636,.32),smoothstep(.361,.648,.51*grain.b+.49*chips.z));
       tint=mix(mix(soil,turf,yard),concrete*vec3(.843,.826,.779),stepGap*.888);
       tint=mix(tint,herbs,herb);
       float edgeShade=1.-smoothstep(.037,.349,min(edge,back));
       tint*=patina*(1.-.395*edgeShade-.372*cpLine(plot,.031,px));
       if(code>255.){
         vec2 root=vec2(x-signX*max(0.,W-1.63),back-1.66-.69*mod(seed,5.));
         float cover=length(root)+.252*(chips.x-.5)+.4*(grain.y-.5);
         float crown=1.-smoothstep(.491,2.31,cover);
         float ring=1.-smoothstep(.39,.498,cover);
         tint=mix(tint,soil*.74,ring)*(1.-.387*crown-.136*ring);
       }
       rough=.861-.102*stepGap;
       bump+=.126*(chips.xy-.5)*herb;
     }else if(kind==2.||kind>=15.){
       // Bare ground between mapped paths becomes laid slabs. Preserve
       // parcel orientation on public forecourts and service hardstands.
       vec2 q=kind==2.?p:cpLocal;
       // The PENN 2 footprint includes the former service lane under the
       // cantilever. Match the exposed grade and that overlay to the same
       // course lines. Leave actual road, kerb and plaza faces intact.
       bool eastStation=false;
       if((kind==2.||kind==17.)&&cpMetres.x> -997.&&cpMetres.x< -922.&&
           cpMetres.y> -3059.&&cpMetres.y< -2900.){
          vec2 arrival=mat2(.99803206,.06270541,-.06270541,.99803206)*
                       (cpMetres+vec2(1103.491,2966.902));
          eastStation=arrival.x>=118.21&&arrival.x<174.14&&
                      arrival.y>=-77.304&&arrival.y<=66.802;
          if(eastStation)q=arrival+vec2(-141.63,.378);
       }
       vec2 module=eastStation?vec2(1.2192,.762):
                   kind==15.?vec2(1.223,.711):kind==17.?vec2(5.84,4.41):vec2(3.048,3.048);
       vec2 at=q/module;
       vec2 gaps=abs(fract(at)-.5)*module;
       float groove=min(gaps.x,gaps.y)-.021*(chips.g-.5)-.012*(grit.b-.5);
       float relief=cpLine(groove,.011,px),grime=cpLine(groove,.101,px);
       vec4 finish=cpCell(floor(at+.5));
       vec3 gritStone=texture2D(cpSlab,p*.408).rgb;
       float scuff=smoothstep(.42,.754,.55*wear.w+.34*grain.y+.11*chips.x);
       float spent=.788+.149*large.z+.189*wear.r+.112*grain.a;
       vec3 walk=mix(vec3(gritStone.g),gritStone,.28)*vec3(.534,.548,.563);
       walk*=spent*(.911+.181*finish.b)*(1.-.553*relief-.113*grime-.21*scuff);
       walk*=mix(vec3(.939,.967,1.041),vec3(1.074,1.041,.951),finish.g);
       tint=kind==15.?walk*1.34:walk;
       if(eastStation){
         // Close-laid granite interrupted by dark perimeter stones and
         // the narrow linear drains parallel to Seventh Avenue.
         vec2 row=mod(floor(at+.5),vec2(6.,9.));
         float course=max(1.-step(1.,row.x),1.-step(1.,row.y));
         float drain=cpLine(abs(q.x-26.217)-.011,.036,px);
         float slot=cpLine(abs(q.x-26.217)-.011,.017,px);
         float bound=min(abs(abs(q.y)-11.811),abs(q.x-3.048));
         float foot=smoothstep(.0,1.64,max(.0,q.x-1.23));
         float salt=.66*gritStone.g+.21*gritStone.r+.13*gritStone.b;
         vec3 gray=mix(vec3(.158,.164,.169),vec3(.276,.272,.253),finish.x*.54+.46*wear.g);
         gray*=.62+.876*salt+.176*grain.b+.15*(chips.g-.5);
         float narrow=cpLine(groove,.005,px);
         tint=gray*(.741+.259*foot)*(1.-.206*course-.148*grime-.488*narrow-.08*scuff);
         tint*=1.-.204*cpLine(bound,.164,px);
         tint=mix(tint,vec3(.164,.173,.184)*(1.-.856*slot),drain);
       }else if(kind==16.||kind==21.){
         // The existing survey already includes the inner walks. Add
         // a broken lawn in between, with sun-bleached patches and
         // shaded, worn soil around the roots of larger courtyard trees.
         vec4 soil=cpRandom(p*.051+vec2(.111,-.241)*large.g);
         vec3 turf=texture2D(cpGrass,p*.39).rgb;
         vec3 thatch=texture2D(cpGrass,p.yx*.308+1.71).rgb;
         float dry=smoothstep(.426,.773,.46*soil.r+.29*large.w+.16*wear.b+.09*grain.g);
         float mulch=smoothstep(.57,.831,.42*soil.b+.33*large.g+.17*wear.r+.08*chips.y);
         float stripe=sin(dot(p,vec2(.1032,1.764))+.81*soil.g+.048*wear.a);
         turf=mix(turf,thatch,.17+.29*wear.a);
         turf*=mix(vec3(.367,.816,.562),vec3(.986,1.097,.726),dry);
         vec3 earth=vec3(.136,.083,.043)*(.728+.36*chips.z+.24*grit.b);
         tint=mix(turf,earth,mulch*.572)*spent;
         tint*=.96+.041*stripe+.231*(large.g-.5)+.143*(grain.a-.5);
         if(kind==21.){
           float r=length(q)+.267*(grain.b-.5)+.071*(chips.g-.5);
           tint=mix(earth*.569,tint,smoothstep(.53,.97,r));
           tint*=.63+.37*smoothstep(.732,2.81,r);
         }
         bump+=(texture2D(cpGrassN,p*.39).rg-.5)*.941;
         rough=.92;
       }else if(kind>=17.){
         vec3 bed=texture2D(cpAsphalt,p*.291).rgb*vec3(.264,.303,.323);
         tint=bed*spent*(1.-.242*scuff-.229*relief);
         if(kind==18.){
           float stall=mod(q.y,16.24);
           float gap=abs(stall-8.12);
           float zone=smoothstep(2.92-px,3.092+px,gap);
           float mark=cpLine((fract(q.x/2.625)-.5)*2.625,.052,px)*zone;
           mark+=cpLine(8.12-gap,.055,px);
           float fleck=smoothstep(.269,.642,.55*wear.r+.232*grain.y+.218*chips.r);
           float oil=zone*smoothstep(.52,.716,.54*wear.b+.46*grain.x);
           tint*=1.-.253*oil;
           tint=mix(tint,vec3(.581,.554,.503),clamp(mark,0.,1.)*fleck*.87);
         }else{
           float stripe=abs(mod(q.y,22.34)-11.17);
           float wheel=cpLine(stripe-.933,.161,px);
           float line=cpLine(stripe-2.62,.064,px);
           tint=mix(tint,walk*.91,step(2.68,stripe))*(1.-.239*wheel);
           tint=mix(tint,vec3(.55,.371,.067),line*(.25+.49*grain.a));
         }
       }
       tint*=patina;if(kind!=16.&&kind!=21.)rough=.813-.091*scuff;
       bump+=.102*(chips.rg-.5);
     }else if(kind>11.5){
       vec2 u=cpLocal;
       vec2 axis=abs(u);
       vec2 dirX=dFdx(u),dirY=dFdy(u);
       // Convert local gradients into world-space slope. The fallback
       // handles shallow grazing rays and small helper triangles.
       float det=dirX.x*dirY.y-dirX.y*dirY.x;
       vec2 U=vec2(1.,0.),V=vec2(0.,1.);
       if(abs(det)>.00000001){
         U=(dx*dirY.y-dy*dirX.y)/det;
         V=(dy*dirX.x-dx*dirY.x)/det;
       }
       if(kind<12.5){
         // Broom-finished concrete. Keep the two wing scores precisely
         // over the gradient changes of the actual carved ramp mesh.
         vec3 raw=texture2D(cpSlab,p*.42).rgb;
         float sx=sign(u.x),salt=.41*chips.z+.41*grit.r+.18*grain.w;
         vec2 localPx=max(vec2(.00062),.52*(abs(dirX)+abs(dirY)));
         float halfAA=min(px,areaPx+.00015);
         // Each additional pair on either side uses code 16.
         float extra=1.476*floor(6.25*(cpType-12.)+.01);
         vec2 joint=vec2(axis.x-1.483-extra,u.y-1.83);
         float code=floor(100.*(cpType-12.)+.5);
         float profile=mod(code,4.);
         float plate=mod(floor(code*.25),4.);
         float slopeCut=(axis.x-.738-extra-max(0.,u.y-.13)*.43824)*.916;
         float wing=smoothstep(-halfAA,halfAA,slopeCut);
         float rimDist=min(abs(joint.x),abs(joint.y));
         float sawDist=min(rimDist,abs(slopeCut));
         float walkEdge=smoothstep(.756,1.118,axis.x-extra);
         float base=mix(u.y,distanceToEdge,walkEdge);
         float flush=1.-smoothstep(.019,.433,base+.068*(grain.z-.5));
         cpDrainage+=.189*flush;
         float spill=smoothstep(.429,.786,.34*wear.a+.38*grain.g+.28*chips.w);
         float abrade=smoothstep(.53,.791,salt*.47+.34*grain.r+.19*wear.b);
         float line=sawDist-.008*(chips.w-.5)-.006*(grit.z-.5)-.012*abrade;
         float edge=cpLine(line,.0057,halfAA);
         float bevel=cpLine(line,.019,halfAA);
         float tool=cpLine(line-.047,.027,halfAA);
         float lip=cpLine(base-.168,.0065,localPx.y);
         tint=mix(vec3(raw.g),raw,.16)*vec3(.942,.932,.892)*patina;
         tint*=1.-.247*damp-.283*flush+.326*(salt-.5)-.169*spill;
         tint*=1.-.069*wing-.446*edge-.187*bevel+.113*tool-.436*lip;
         tint*=1.-.41*abrade*fine-.247*spill*cpLine(sawDist,.092,halfAA);
         // Use the white warning field on a pigmented dark grey
         // concrete return. Ordinary concrete receives iron-oxide red.
         if(plate>1.5)tint*=vec3(.411,.444,.486);
         rough=.857-.165*damp-.132*flush-.146*abrade;
         vec2 cut=rimDist<abs(slopeCut)?(joint.x>joint.y?sx*U:V):
                  (.916*sx*U-.401*V)*(-sign(slopeCut));
         bump+=.251*cut*(bevel-edge);
         if(px<.018){
           float stroke=cpRandom(vec2(u.x*1.722,u.y*122.+1.37*grain.w)).g-.5;
           float fade=(1.-smoothstep(.002,.018,px))*(1.-tool);
           tint*=1.+.341*stroke*fade;
           bump+=.157*V*stroke*fade;
         }
         // The curb return follows the fillet, narrowing down each
         // wing to the flush lip behind the warning strip.
         float rock=1.-smoothstep(.161-localPx.y,.179+localPx.y,base);
         float splash=cpLine(base-.078,.083,localPx.y);
         tint*=1.-.113*splash-.178*rock-.179*walkEdge*rock;
         tint+=rock*fine*.093*(grit.b-.5);
         tint*=1.-.624*cpLine(base,.013,halfAA);
         float side=axis.x-.738-extra,end=abs(u.y-.506)-.305;
         float d=max(side,end);
         if(d<.065+px){
           // H-1011 red polymer panel in light concrete, 610 mm deep.
           // 2 x 12 columns, 10 rows. Separate the two grids so the
           // outermost truncated domes don't split on a panel joint.
           // https://www.nycstreetdesign.info/index.php/material/detectable-warning-surface
           // https://www.access-board.gov/guidelines-and-standards/buildings-and-sites/about-the-ada-standards/ada-standards/
           // Square dome arrays with two moulded halves. Scale only
           // the local U coordinates, keeping caps round in real metres.
           float h=profile<.5?1.:profile<1.5?.855:profile<2.5?1.033:1.239;
           float pitchX=profile<.5?.0584:profile<1.5?.0664:profile<2.5?.0551:.0454;
           vec2 pitch=vec2(pitchX,.0568);
           float foldedX=extra>.5?axis.x-.738*min(extra/.738,floor(axis.x/.738)):axis.x;
           vec2 q=mod(vec2((foldedX-.369)*sx,u.y-.506),pitch)-.5*pitch;
           q.x*=h;
           float r=length(q);
           float aa=max(.00069,areaPx);
           float rim=max(d+.021,.021-min(foldedX,.738-foldedX));
           float field=1.-smoothstep(-aa,aa,rim);
           float sharp=1.-smoothstep(.005,.022,px);
           // Project the raised cap separately from its foot. A single
           // dark disk makes these read as holes, especially on white.
           vec2 eyePlane=grid*eye.xz;
           vec2 lightPlane=grid*cpLight.xz;
           vec2 shift=vec2(h*dot(eyePlane,U),dot(eyePlane,V))*.0051/max(.51,abs(eye.y));
           vec2 shadeRay=vec2(h*dot(lightPlane,U),dot(lightPlane,V))*.0051/max(.241,cpLight.y);
           shift=clamp(shift,vec2(-.011),vec2(.011))*sharp;
           shadeRay=clamp(shadeRay,vec2(-.009),vec2(.009));
           vec2 mid=q+.47*shift;
           float cap=cpLine(length(q+shift),.0087,aa)*field;
           float dome=max(cap,cpLine(min(r,length(mid)+.0034),.0157,aa)*field);
           float root=cpLine(r-.0168,.0031,aa)*field*(1.-.754*dome);
           float self=cpLine(length(q+shadeRay),.0156,aa)*field*(1.-dome);
           float gritDot=cpLine(length(mod(vec2(u.x*h,u.y)+.003,.007)-.0035),.00135,aa);
           float anti=1.-smoothstep(.0014,.0046,px);
           float corrode=smoothstep(.481,.754,.42*wear.y+.29*chips.x+.29*grain.r);
           float tread=cpLine(abs(u.x)-.38+.081*(wear.g-.5),.171,localPx.x);
           vec2 pin=vec2(min(abs(foldedX-.715),abs(foldedX-.023)),end+.022);
           float bolt=cpLine(length(pin),.008,aa);
           float grout=min(min(foldedX,.738-foldedX),abs(d));
           float groove=cpLine(abs(d)-.013,.0026,aa)+cpLine(foldedX-.012,.0026,aa);
           float seam=cpLine(grout,.0044,aa);
           float stain=cpLine(grout,.029,aa)*(.423+.577*spill);
           float shoe=smoothstep(.402,.73,.331*wear.g+.264*grain.x+.311*chips.b+.094*grit.z);
           float smear=tread*(.21+.54*shoe+.25*spill)*sharp;
           float surface=.816+.318*salt+.266*(wear.y-.5)-.219*damp-.231*smear;
           vec3 red=plate>1.5?vec3(.604,.591,.543):
                    plate>.5?vec3(.395,.058,.027):vec3(.299,.022,.016);
           vec3 dust=plate>1.5?vec3(.449,.384,.313):vec3(.477,.169,.092);
           red=mix(red,dust,.287*abrade+.195*tread*corrode)*surface;
           red*=1.-.409*stain-.473*groove-.66*seam-.218*corrode;
           red*=1.+.18*(grit.a-.5)+.117*(grain.b-.5)-.252*anti*gritDot;
           red*=1.+sharp*(.067*dome-.463*root-.421*self-.172*(dome-cap));
           red+=mix(vec3(.111,.048,.026),vec3(.087),step(1.5,plate))*cap*sharp;
           red*=1.-.349*root*smear-.116*spill*stain;
           red=mix(red,vec3(.162,.134,.104),stain*shoe*.366);
           // Countersunk fixing sockets with a small rub halo.
           float shoulder=cpLine(length(pin)-.009,.0024,aa);
           red*=1.-.59*shoulder;
           red=mix(red,vec3(.184,.159,.129)*(.593+.55*salt),bolt);
           float mask=1.-smoothstep(-aa,aa,d);
           tint=mix(tint,red,mask)*(1.-.567*cpLine(d,.0053,aa));
           tint*=1.-.241*spill*cpLine(d,.034,aa);
           vec2 wall=(mid.x*U/h+mid.y*V)*(63.*sharp*(dome-cap));
           bump=mix(bump,.079*(grit.xz-.5)+wall,mask);
           rough=mix(rough,.622-.246*cap*sharp+.093*salt+.11*seam,mask);
         }
       }else{
         // DEP-style cast slotted frames. The survey gives position
         // and tangent, but not casting type. Select a pattern by block.
         vec2 center=cpMetres-(u.x*U+u.y*V)*grid;
         vec4 lot=cpCell(floor(center*.117));
         vec2 q=axis-vec2(.422,.269);
         float border=max(q.x,q.y)+.008*(chips.a-.5);
         bool across=lot.r>.632;
         vec2 f=across?u.yx:u;
         float longSlots=step(.338,lot.r);
         vec2 size=across?vec2(.205,.367):vec2(.367,.205);
         vec2 count=across?vec2(8.,4.):vec2(12.+2.*step(.476,lot.b),3.-longSlots);
         vec2 pitch=size*2./count;
         vec2 g=(fract((f+size)/pitch)-.5)*pitch;
         float bar=across?0.:.067*longSlots;
         g.x+=bar*g.y;
         // Round the ends of a slot, give its leeward wall a glint and
         // resolve the average open fraction at grazing incidence.
         vec2 D=abs(g)-.5*pitch*vec2(.512,.779)+.008;
         float cut=length(max(D,0.))+min(max(D.x,D.y),0.)-.0085+.0016*(grit.x-.5);
         float reveal=cpLine(cut-.003,.004,areaPx);
         float bevel=cpLine(border+.009,.006,areaPx);
         float field=max(abs(f.x)-size.x,abs(f.y)-size.y);
         float fill=1.-smoothstep(-areaPx,areaPx,field);
         float crisp=1.-smoothstep(.005,.041,areaPx);
         float holes=mix(.39,1.-smoothstep(-areaPx,areaPx,cut),crisp)*fill;
         float recess=cpLine(max(q.x+.029,q.y+.035),.007,areaPx);
         float bolts=cpLine(length(q+vec2(.027,.026)),.011,areaPx);
         float rust=smoothstep(.273,.788,.327*lot.a+.27*grain.b+.29*chips.g+.113*grit.x);
         vec3 frame=mix(vec3(.079,.084,.088),vec3(.158,.084,.039),rust);
         frame*=.557+.658*grit.b+.25*grain.x+reveal*fill*(.53+.421*sign(g.x));
         frame*=1.-.845*recess+.66*bolts;
         float skiff=smoothstep(.126,.272,u.y+.138*(grain.z-.5));
         tint=mix(frame,vec3(.003,.003,.004),holes);
         tint*=1.-.741*smoothstep(-.003,.005,border)+.563*bevel-.337*skiff;
         float silt=smoothstep(.612,.814,.49*chips.w+.27*grain.x+.24*grit.w)*(.163+.837*skiff);
         tint+=vec3(.171,.098,.038)*silt;
         rough=.586+.217*holes-.226*reveal+.13*rust;
         cpMetal=(.175+.197*reveal+.13*bevel)*(1.-holes)*(1.-.741*rust);
         vec2 A=across?V:U,B=across?U:V;
         bump=.166*(grit.xy-.5)-.436*reveal*fill*(D.x>D.y?A*sign(g.x):B*sign(g.y));
         bump+=.292*bevel*(q.x>q.y?sign(u.x)*U:sign(u.y)*V);
       }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 2
     }else if(kind==24.||kind==25.){
       // Two real-size cellar leaves, or a continuous bank of cast
       // pavement lenses. Dimensions come from the clipped sidewalk.
       vec2 span=floor(cpLocal)*vec2(.1,.02);
       vec2 q=(fract(cpLocal)-.05)*(span/.9);
       vec2 qx=dFdx(q),qy=dFdy(q);
       vec2 aa=max(vec2(.00045),.53*(abs(qx)+abs(qy)));
       vec2 ends=min(q,span-q);
       vec2 localN=vec2(0.);
       float border=min(ends.x,ends.y);
       float soft=ends.x<ends.y?aa.x:aa.y;
       float joint=cpLine(border,.011,soft);
       float collar=cpLine(border-.035,.026,soft);
       float reveal=cpLine(border-.064,.008,soft);
       float edge=max(collar,max(joint,reveal));
       float film=smoothstep(.373,.79,.45*wear.w+.345*grain.g+.205*chips.r);
       float scrape=smoothstep(.329,.803,.48*grain.w+.36*chips.r+.16*grit.g);
       vec3 rust=mix(vec3(.064,.048,.039),vec3(.191,.072,.03),grain.w);
       vec3 iron=mix(vec3(.078,.085,.096),rust,film*.71);
       vec3 bright=mix(vec3(.203,.197,.18),vec3(.37,.361,.348),scrape);
       float polish=0.;
       if(kind==24.){
          // Hinged cellar leaves. Alternating diagonal treads recede
          // into the steel before they become subpixel at grazing angles.
          vec2 tile=q/.031;
          vec2 tooth=fract(tile)-.5;
          float flip=2.*mod(dot(floor(tile),vec2(1.)),2.)-1.;
          float u=.7071*(tooth.x+flip*tooth.y);
          float v=.7071*(tooth.y-flip*tooth.x);
          float resolve=1.-smoothstep(.0031,.0122,areaPx);
          float ridge=(1.-smoothstep(.067,.171,abs(v)+.171*abs(u)))*(1.-smoothstep(.30,.53,abs(u)));
          float grainLip=(1.-smoothstep(.046,.188,abs(v-.112)+.217*abs(u)))*resolve;
          float grip=mix(.101,ridge,resolve)*(.69+.61*grit.r);
          vec2 face=abs(q-span*.5);
          float split=cpLine(face.x,.011,aa.x);
          float band=cpLine(face.x,.028,aa.x);
          float lip=cpLine(face.x-.017,.005,aa.x);
          tint=iron*(.72+.29*wear.z+.26*chips.b)*(.74+.53*grain.z);
          tint=mix(tint,bright,grip*(.633+.257*wear.x));
          tint*=1.-.439*grainLip-.32*band-.45*split;
          tint+=lip*bright*.423;
          polish=.68*grip+.41*lip;
          localN=vec2(-flip,1.)*resolve*(.397*ridge-.325*grainLip);
          // Each lifting ring is recessed into a dark socket.
          vec2 ring=vec2(face.x-.103,q.y-.5*span.y);
          float r=length(ring);
          float socket=cpLine(r,.071,areaPx);
          float pin=cpLine(ring.x,.044,aa.x)*cpLine(ring.y-.041,.012,aa.y);
          float arc=max(cpLine(r-.046,.007,areaPx),pin);
          float bezel=cpLine(r-.071,.008,areaPx);
          tint=mix(tint,vec3(.008,.011,.012),socket);
          tint=mix(tint,bright*mix(.86,.48,smoothstep(.021,.04,ring.y)),max(arc,bezel*.71));
          polish+=.73*arc+.53*bezel;
          // Knuckles have a faint polished stripe on the barrel.
          float station=abs(ends.y-.227);
          float barrel=cpLine(ends.x-.093,.026,aa.x)*cpLine(station,.097,aa.y);
          float gap=cpLine(station-.032,.006,aa.y);
          float gleam=cpLine(ends.x-.09,.01,aa.x)*(1.-gap);
          tint=mix(tint,mix(iron*.51,bright,gleam*.81),barrel);
          polish+=barrel*gleam;
       }else{
          // Cast pavement prisms. Age and repairs change the glass and
          // the amount of the polished rim visible through dirt.
          vec2 panels=max(vec2(1.),floor(span/vec2(1.09,.592)+.41));
          vec2 size=span/panels;
          vec2 at=mod(q,size);
          vec2 rem=min(at,size-at);
          float rim=max(cpLine(rem.x,.059,aa.x),cpLine(rem.y,.059,aa.y));
          float hair=max(cpLine(rem.x,.0049,aa.x),cpLine(rem.y,.0049,aa.y));
          // Original pressed lenses sit inside each frame. A second
          // run of glass belongs to a later repair, not a random mix.
          vec4 stock=cpCell(floor(q/size)+floor(span*27.31));
          float nominal=span.y<1.09?.058:.079;
          vec2 pitch=(size-.127)/floor((size-.127)/nominal+.5);
          vec2 cell=(at-.0635)/pitch;
          vec2 lens=(fract(cell)-.5)*pitch;
          vec4 seed=cpCell(floor(cell)+floor(183.*stock.xy));
          float old=smoothstep(.812,.948,seed.x+.119*stock.a+.089*(wear.x-.5));
          float radius=min(.0271,min(pitch.x,pitch.y)*.335);
          float face=length(lens);
          float resolve=1.-smoothstep(.211*radius,.92*radius,areaPx);
          float inset=cpLine(face,radius,areaPx);
          float crown=cpLine(face-.843*radius,.0031,areaPx);
          float edgeGlass=cpLine(face-radius,.0032,areaPx);
          float glint=cpLine(length(lens-radius*vec2(-.292,.431)),.228*radius,areaPx);
          vec3 glass=mix(vec3(.103,.151,.143),vec3(.129,.086,.118),smoothstep(.19,.723,.83*stock.z+.17*seed.w));
          glass=mix(glass,vec3(.013,.017,.019),old);
          vec3 pane=(.372+.376*seed.g+.326*scrape+.14*chips.x)*glass;
          pane*=1.-.59*crown;
          pane+=vec3(.261,.274,.253)*glint*(1.-old)*(.46+.54*seed.y);
          tint=mix(iron*(.647+.287*film),pane,inset);
          tint+=edgeGlass*bright*.227;
          tint=mix(iron*.628+vec3(.013,.017,.018),tint,resolve);
          tint=mix(tint,iron*(.792+.231*wear.x),rim);
          tint*=1.-.638*hair;
          float lug=cpLine(length(rem-.026),.0115,areaPx);
          tint=mix(tint,bright,.65*lug);
          polish=(.29+.178*resolve*inset)*(1.-rim)+.68*lug;
          localN=resolve*(lens/radius)*(inset*.163-.286*edgeGlass)*(1.-rim);
       }
       tint=mix(tint,vec3(.032,.026,.021),edge);
       tint=mix(tint,iron*(.82+.51*scrape),collar);
       tint*=.763+.321*patina+(.298*(grit.r-.5)+.219*(chips.b-.5))*fine;
       cpMetal=clamp(.37+.39*polish-.194*film-.222*joint,.07,.78);
       cpDrainage=.221+.39*reveal+.31*joint+.133*film;
       rough=clamp(.583-.293*polish+.137*film+.073*(grain.r-.5),.261,.825);
       // Project the pressed pattern into the same ground frame as
       // the flags. The fitted prism rims retain their own orientation.
       vec2 slope=vec2(dot(localN,qx),dot(localN,qy));
       float area=dx.x*dy.y-dx.y*dy.x;
       vec2 tilt=(slope.x*dy.yx-slope.y*dx.yx)*vec2(1.,-1.)*sign(area)/max(.0000001,abs(area));
       bump=.084*(grit.xz-.5)*fine+clamp(tilt,vec2(-.417),vec2(.417))*fine;
     }else if(kind<1.5||kind>10.5){
       bool edge=kind>10.5;
       mat2 slabGrid=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
       vec2 station=slabGrid*cpMetres;
       vec2 scale=vec2(1.524);
       vec2 slabPos=station/scale;
       vec2 off=(fract(slabPos)-.5)*scale;
       vec2 gap=.5*scale-abs(off);
       vec4 slabSeed=cpCell(floor(slabPos));
       float panelPx=mix(areaPx,px,.425);
       vec4 stone=mix(slabSeed,vec4(.5),smoothstep(.143,.436,panelPx));
       float chip=smoothstep(.53,.773,.44*grain.g+.41*chips.r+.15*grit.a);
       // Commercial frontages favour narrow saw scoring. Tooled pours
       // have rounder shoulders and a 25 mm trowelled border. Both use
       // the same five-foot pitch and the existing measured curb edge.
       float commercial=cpDistrict(cpMetres);
       float pigment=smoothstep(.463,.718,cpRandom(p*.0261+5.).x*.471+large.r*.204+commercial*.325);
       float saw=smoothstep(.269,.83,.727*pigment+.273*commercial);
       float decay=smoothstep(.342,.743,.52*large.g+.31*wear.w+.17*grain.w);
       float cutWidth=.798+.711*decay-.466*saw;
       // A chipped edge widens the exposed joint. A signed distance
       // mirrored across zero would draw two crisp lines around a chip.
       float joint=max(0.,min(gap.x,gap.y)-cutWidth*(.009*(chips.g-.5)+.011*(grit.x-.5)+.014*chip));
       vec2 side=gap.x<gap.y?vec2(sign(off.x),0.):vec2(0.,sign(off.y));
       vec2 crossJoint=grid*(side*slabGrid);
       float perpendicular=clamp(.52*(abs(dot(dx,crossJoint))+abs(dot(dy,crossJoint))),.0005,1.32*px);
       float seam=cpLine(joint,.0054+.003*stone.a-.0038*saw,perpendicular);
       float bevel=cpLine(joint,.019-.011*saw,perpendicular);
       float skirt=cpLine(joint,.061-.036*saw,perpendicular);
       float fissure=abs(off.x+(.42+stone.z)*off.y*sign(stone.a-.5)+.179*(grain.x-.5)+.035*(chips.y-.5)+.012*(grit.b-.5));
       float crack=cpLine(fissure,.005,px)*smoothstep(.789,.961,stone.y)*smoothstep(.02,.147,joint)*(.907-.321*saw);
       // Start each flag on a different part of the aggregate scan.
       // Explicit, continuous gradients keep the coarse mip at a seam
       // from bleeding across its two independently positioned pours.
       vec2 bed=p*.47+slabSeed.zx;
       vec3 paste=textureGrad(cpSlab,bed,dx*.47,dy*.47).rgb;
       vec3 raw=paste;
       if(!edge&&middle>0.){
         mat2 turn=mat2(.164,-.177,.177,.164);
         vec3 mortar=textureGrad(cpSlab,turn*p+slabSeed.yw,turn*dx,turn*dy).rgb;
         raw=mix(raw,mortar,(.156+.358*stone.g)*middle);
       }
       float fleck=smoothstep(.799,.951,chips.g+.119*(grit.a-.5))*smoothstep(.35,.674,grain.z);
       float soak=smoothstep(.48,.805,.36*wear.z+.31*grain.b+.27*chips.x+.06*grit.g);
       float shade=(1.-.319*damp-.122*soak)*(1.-.662*fleck);
       cpDrainage=.119+.137*damp+.117*soak+.154*skirt;
       float course=mix(.753+.344*stone.x+.146*stone.z,.822+.216*stone.x+.163*large.g,saw);
       vec3 stoneTint=mix(vec3(raw.g),raw,.163)*mix(vec3(.965,.981,1.019),vec3(1.073,1.026,.944),stone.a);
       tint=stoneTint*course*shade*patina*.912;
       tint*=mix(vec3(1.054,1.039,1.021),vec3(.908,.901,.894),pigment);
       tint*=(1.-.49*crack)*(1.-.218*bevel-.566*seam-.189*skirt*soak);
       tint+=.038*(grit.g-.5);
       bump=.66*bump+crossJoint*bevel*(1.-seam)*.28;
       rough=clamp(.812-.162*damp+.123*(stone.z-.5)-.159*skirt*soak,.49,.94);
       if(!edge&&panelPx<.151){
         // Adjacent pours darken together. Preserve the exposed aggregate
         // but break up the repeating scan with old spalls and tool marks.
         vec4 pour=cpCell(floor(slabPos*.3333333));
         float old=smoothstep(.32,.87,.42*stone.r+.58*pour.b);
         float fresh=smoothstep(.671,.878,.45*stone.g+.55*pour.r);
         float porous=smoothstep(.652,.847,.59*grit.g+.41*chips.r);
         float mottled=.39*grain.a+.38*wear.x+.23*chips.z;
         float bloom=smoothstep(.614,.813,mottled);
         float markAge=smoothstep(.39,.78,.438*wear.r+.35*grain.g+.212*chips.y);
         float buildup=(1.-smoothstep(.145,.824,distanceToEdge+.207*(grain.z-.5)))*markAge;
         // Casts installed at different dates form short runs of cooler
         // commercial grey or exposed warm paste. Hold the broad contrast
         // at walking angles, receding to the average diffuse at distance.
         float panel=1.-smoothstep(.039,.151,panelPx);
         float graphite=smoothstep(.437,.784,.33*commercial+.46*pour.w+.21*large.g);
         tint*=mix(vec3(1.),mix(vec3(1.063,1.037,1.012),vec3(.716,.773,.817),graphite),panel);
         tint*=1.+panel*(.212*fresh-.273*old)+fine*(-.48*porous*(.303+.697*old)+.188*bloom-.271*buildup);
         tint*=mix(vec3(1.),vec3(1.041,1.002,.913),old*panel);
         // Elastic expansion strips alternate with narrower scored joints.
         // A shallow rubbed border lightens the paste along the tool pass.
         vec2 slab=mod(slabPos,3.)*scale;
         float expansion=min(min(slab.x,slab.y),min(4.572-slab.x,4.572-slab.y));
         float rubber=cpLine(expansion,.011-.0041*saw,perpendicular);
         float rubbed=cpLine(joint-.021,.013,perpendicular)*(1.-.731*chip)*(1.-.826*saw);
         float toolRim=cpLine(joint-.035,.0039,perpendicular)*smoothstep(.26,.638,pour.a)*(1.-.84*saw);
         float streak=smoothstep(.54,.788,.467*grain.y+.276*chips.r+.257*wear.b);
         tint*=1.+fine*(.179*rubbed-.283*toolRim-.299*rubber-.206*streak*(.39+.61*old));
         bump+=fine*.067*crossJoint*(toolRim-bevel);
         // A set edge is often a millimetre proud of the neighbouring
         // slab. Darken a single shoulder and pick up the polished arris
         // on the other. Old flexible joints retain a wider dirt halo.
         float sludge=cpLine(expansion-.019,.041,perpendicular)*(.196+.804*markAge);
         float worn=panel*(.357+.427*old+.176*graphite);
         tint*=1.-worn*(.51*sludge+.27*bevel);
         if(joint<.134){
           // Compare the two pours from either side. The signed offset
           // reverses across the cut, so a high lip always meets a low
           // shoulder even where two terrain cells share the joint.
           float rise=clamp((slabSeed.b-cpCell(floor(slabPos)+side).b)*1.71,-1.,1.);
           float shoulder=cpLine(joint-.013,.014,perpendicular)*(1.-.73*chip);
           float hollow=max(-rise,0.)*(1.-smoothstep(.008,.077+.031*soak,joint));
           tint*=1.+worn*(.264*rise*shoulder-.296*hollow*(.65+.35*soak));
           bump+=worn*crossJoint*shoulder*(.045+.181*rise);
         }
         // Aggregate loss begins at the arris. Leave the occasional
         // little wedge of aggregate below a broken corner and darken
         // the actual recess. Coarse grit catches light on the far rim.
         if(joint<.159&&panel>.01){
           float chipped=smoothstep(.31,.719,.56*grain.y+.21*chips.r+.23*wear.a);
           float pop=chipped*(.023+.071*old+.026*markAge);
           float gouge=joint-pop*(.572+.519*chips.x+.223*(grit.g-.5));
           float recess=(1.-smoothstep(-.012,.009+perpendicular,gouge))*panel;
           float rim=cpLine(gouge-.008,.0054,perpendicular)*chipped*panel;
           float shards=smoothstep(.569,.841,.448*grit.b+.214*chips.a+.338*paste.g);
           tint*=1.-recess*(.144+.173*old+.147*grit.g);
           tint+=.154*recess*shards;
           tint*=1.+rim*(.153+.23*shards);
           bump+=crossJoint*(.129*rim-.115*recess)*fine;
           cpDrainage+=.139*recess;
         }
         // Along the walking line, years of shoes wear away soft paste
         // and smooth the exposed grains. Keep dust and warm runoff in
         // the sheltered strip just inside the granite coping.
         float track=distanceToEdge+.39*(wear.a-.5)+.145*(grain.z-.5);
         float traffic=panel*(.53+.47*commercial)*smoothstep(.36,1.26,track)
                      *(1.-smoothstep(2.18,3.67,track))*(1.-.71*fresh)*(1.-skirt);
         float runoff=panel*(1.-smoothstep(.196,.544,track))*(.24+.76*markAge);
         tint*=1.-traffic*.106-runoff*vec3(.095,.157,.206);
         // Splash marks collect on the low side of a flag. Successive
         // dry-down rings break at the trowelled margin of each pour.
         float wash=distanceToEdge-.315-.268*(wear.r-.5)-.146*(grain.z-.5)-.029*(chips.g-.5);
         float tide=cpLine(wash,.033,areaPx)*markAge*panel;
         float splash=(1.-smoothstep(.012,.222,wash))*panel*soak;
         tint*=1.-.263*tide-.214*splash;
         tint+=vec3(.066,.059,.047)*tide*(.213+.863*chips.x);
         cpDrainage+=.098*splash+.075*sludge;
         // Siliceous flecks in the paste, most visible on dark grey
         // pours. A few grains polish flush. Most sit in the soft matrix.
         float exposed=smoothstep(.23,.439,paste.g);
         float flake=smoothstep(.675,.919,.564*grit.x+.436*exposed+.15*(chips.y-.5));
         float socket=smoothstep(.646,.924,.65*grit.a+.35*(1.-smoothstep(.083,.196,paste.g))+.12*(chips.g-.5));
         float mineral=fine*(.437+.457*saw+.339*old);
         tint*=1.+mineral*(.29*flake-.428*socket+.111*(grit.y-.5));
         tint+=vec3(.055,.054,.05)*flake*mineral;
         // A grinder leaves a flat exposed strip across the higher
         // edge of a displaced flag. Follow each measured side through
         // the bevel and fade before its corners. Only older pours.
         float ends=side.x==0.?gap.x:gap.y;
         vec2 lifted=stone.r>.5?vec2(1.,0.):vec2(0.,1.);
         float high=step(.5,dot(side,lifted)*sign(stone.a-.5));
         float repair=high*old*panel*smoothstep(.71,.862,stone.z)*smoothstep(.142,.396,ends);
         if(repair>.001){
           float width=.108+.145*stone.g+.067*(grain.g-.5);
           float wedge=1.-smoothstep(.0,.021+panelPx,joint-width-.013*(chips.y-.5));
           float dust=smoothstep(.473,.803,.57*grit.b+.43*chips.r);
           float ground=repair*wedge*smoothstep(.02,.078,joint);
           tint=mix(tint,vec3(.382,.368,.341)*(.624+.318*raw.g+.311*dust),ground*.759);
           rough=mix(rough,.738+.123*chips.r,ground);
           bump*=1.-.413*ground;
         }
         rough=clamp(rough+fine*(.112*(mottled-.5)-.112*fresh-.119*rubber-.073*saw)
                     -.127*flake*mineral-.137*traffic+.064*runoff,.431,.957);
         if(areaPx<.006){
           // Recover shallow relief from the same two-millimetre grains
           // as the colour. Fade before a pixel covers several stones.
           vec2 delta=vec2(.000977,0.);
           vec2 heights=vec2(textureGrad(cpSlab,bed+delta,dx*.47,dy*.47).g,
                             textureGrad(cpSlab,bed+delta.yx,dx*.47,dy*.47).g);
           float relief=(1.-smoothstep(.0011,.006,areaPx))*(.61+.41*old-.28*traffic);
           bump+=relief*clamp((paste.g-heights)*.833,vec2(-.144),vec2(.144));
         }
         if(px<.017){
           vec2 tool=pour.a<.5?off:off.yx;
           float brushed=cpRandom(vec2(tool.x*2.34,tool.y*96.+1.64*grain.w)).g-.5;
           float stroke=(1.-smoothstep(.002,.017,px))*(1.-skirt)*(.56+.44*fresh);
           tint*=1.+.439*brushed*stroke;
           bump+=(pour.a<.5?vec2(0.,1.):vec2(1.,0.))*.157*brushed*stroke;
         }
         // Older slabs retain corner breaks, patch color, sealant
         // and scattered flattened gum, anchored in world metres.
         float corner=gap.x+gap.y-.18-.33*stone.b+.111*(grain.r-.5)+.051*(chips.y-.5)+.027*(grit.z-.5);
         float age=smoothstep(.527,.794,stone.y)*smoothstep(.33,.596,wear.g)*step(.0,off.x*off.y)*(.97-.393*saw);
         float line=cpLine(corner,.006,px)*age;
         tint*=1.-fine*(.603*line+.186*age*(1.-smoothstep(-.04,.061,corner)));
         float fault=cpLine(joint-.027,.021,px)*smoothstep(.493,.743,grain.y)*smoothstep(.469,.753,chips.a)*cutWidth;
         tint*=1.-.415*fault*fine;
         // Flattened gum accumulates at the edge of the walking line.
         // A few pieces have only a grey scraping mark left behind.
         vec2 m=p*4.27;
         vec4 g=cpCell(floor(m));
         vec2 delta=(fract(m)-.224-.552*g.xy)*vec2(.237,.307);
         delta.y+=delta.x*(g.z-.711);
         float r=length(delta)+.014*(grit.a-.5)+.009*(chips.g-.5);
         float wornLine=smoothstep(.199,.641,.57*wear.a+.28*large.b+.15*markAge);
         float chance=.041+.061*old+.093*commercial+.063*traffic+.066*runoff;
         float present=step(1.-chance,g.z)*fine*(.43+.57*wornLine)*(1.-.683*fresh);
         float radius=.012+.022*g.y;
         float gumPx=mix(areaPx,px,.217);
         float residue=cpLine(r,radius,gumPx)*present;
         float ring=cpLine(r-radius,.0034,gumPx)*present;
         vec3 mark=mix(vec3(.014,.013,.012)+.042*g.x,vec3(.369,.342,.313),smoothstep(.746,.962,g.w));
         tint=mix(tint,mark,residue*.934);
         tint+=ring*.069*grit.x;
         rough-=.128*residue;
         bump+=.132*line*sign(off)+.202*fault*side;
         // Partial utility infill. Squared service cuts stay inside a
         // single flag and leave the curb, ironwork and access ramps intact.
         if(stone.y<.039&&stone.z<.902&&distanceToEdge>.212){
           float keep=fine*smoothstep(.212,.714,distanceToEdge);
           vec2 shape=stone.w>.5?off.yx:off;
           vec2 extent=vec2(.146+.184*stone.x,.237+.304*stone.z);
           vec2 d=abs(shape-(.561-extent)*sign(stone.xw-.5))-extent;
           float skim=max(d.x,d.y)+.018*(chips.b-.5)+.011*(grit.w-.5);
           float infill=(1.-smoothstep(-areaPx,.012+areaPx,skim))*keep;
           float pitch=cpLine(skim-.003,.007+.005*chip,areaPx)*keep;
           vec3 paste=vec3(.853,.833,.804)*(.752+.486*pour.w)*raw.g;
           tint=mix(tint,paste*(1.-.21*soak),infill*.83);
           tint*=1.-.458*pitch;
           rough=mix(rough,.79+grit.r*.114,infill);
           bump+=pitch*.184*(chips.ga-.5);
         }
         // A few patched flags retain a torn service-locate stroke.
         // The artwork is procedural. Reject protected curb and grate
         // positions with the same clearance test as a valve cover.
         if(stone.z<.059&&panel>.016&&cpSurvey>.5&&distanceToEdge>.187){
           vec2 centre=cpMetres-off*slabGrid;
           vec2 margin=abs(centre-cpBasis.xy-80.);
           if(max(margin.x,margin.y)<79.18&&cpCasting(centre)>.76){
             float idx=floor(3.99*stone.a);
             vec2 tile=vec2(.25+.5*mod(idx,2.),.75-.5*floor(idx*.5));
             vec2 pos=(stone.y>.5?off:off.yx)*sign(stone.xy-.5);
             pos+=.018*(chips.ra-.5)+.009*(grit.ga-.5);
             if(max(abs(pos.x),abs(pos.y))<.712){
               float pigment=texture2D(cpFoundry,tile+.337*pos).b;
               float abrasion=smoothstep(.231,.814,.47*chips.a+.29*grain.y+.24*grit.r);
               vec3 mark=stone.x<.301?vec3(.801,.725,.634):stone.x<.601?
                  vec3(.072,.269,.608):stone.x<.826?vec3(.874,.136,.031):vec3(.847,.371,.067);
               float amount=panel*(.199+.677*abrasion)*pigment*(1.-.641*seam);
               tint=mix(tint,mark,amount);
               rough=mix(rough,.677,amount);
             }
           }
         }
         if(stone.z>.926&&cpSurvey>.5&&px<.12){
           bool hatch=stone.z>.983;
           vec2 size=hatch?(stone.r>.5?vec2(.511,.328):vec2(.334,.503)):vec2(.104+.041*stone.y);
           vec2 shift=(stone.rg-.5)*(hatch?.172:.738);
           vec2 delta=off-shift;
           if(all(lessThan(abs(delta),size+.185))){
             mat2 axis=mat2(cpBasis.z,cpBasis.w,-cpBasis.w,cpBasis.z);
             vec2 center=cpMetres-delta*axis;
             vec2 margin=abs(center-cpBasis.xy-80.);
             float clearance=hatch?.807:.387;
             if(max(margin.x,margin.y)<80.-clearance&&cpCasting(center)>clearance){
               cpIron(delta,axis*mat2(.998027,-.062791,.062791,.998027),hatch?2.:3.,
                    size,px,grit,chips,stone.w,tint,rough,bump);
             }
           }
         }
       }
       // Saw-finished granite lip over the existing raised perimeter,
       // with aggregate wrapped down its exposed vertical face.
       float w=distanceToEdge+.014*chip+.005*(grit.b-.5);
       float cap=edge?1.:1.-smoothstep(.164-px,.179+px,w);
       if(edge||w<.25+px){
         vec2 position2=p;
         vec3 granite=texture2D(cpSlab,position2*.83).rgb;
         // Cut the granite coping and its exposed 145 mm return from
         // the same joints. Their lengths remain independent of the flags.
         // Score across a curb. The skirt stores the actual edge normal.
         vec2 travel=edge?vec2(-cpLocal.y,cpLocal.x):vec2(-fromLip.y,fromLip.x);
         vec2 align=abs(slabGrid*travel);
         // Offset successive 8–10 foot stones within the same 18 foot
         // repeat. The top and vertical face use the same integral cuts.
         vec2 coursing=mod(station+vec2(.281,1.192),5.4864);
         vec2 lip=min(min(coursing,5.4864-coursing),abs(coursing-vec2(2.432,3.032)));
         vec2 runs=lip+.065*(1.-smoothstep(vec2(.273),vec2(.612),align));
         float split=min(runs.x,runs.y)+.004*(chips.g-.5);
         float pinch=smoothstep(.541,.774,.421*chips.x+.342*grain.r+.237*grit.g);
         float join=cpLine(split,.0054+.0087*pinch,areaPx);
         float grime=cpLine(w-.18,.043,px);
         vec3 cutStone=mix(vec3(granite.g),granite,.29)*vec3(.722,.749,.778);
         cutStone*=patina*(.633+.466*grain.z+.177*chips.r-.215*damp);
         float erosion=smoothstep(.571,.808,.42*chips.x+.31*grit.w+.27*grain.b);
         float spall=cpLine(split-.021,.023,areaPx)*max(erosion,.71*pinch);
         cutStone*=1.-.617*join-.182*erosion-.424*spall;
         cutStone+=.063*cpLine(split-.012,.005,areaPx)*(1.-pinch);
         // Cool blue and pale rose inclusions interrupt the gray salt
         // and pepper texture. The hard surface picks up a little oxide.
         float inclusions=smoothstep(.548,.762,.48*chips.w+.31*grit.y+.21*grain.x);
         vec3 flecks=mix(vec3(.83,.88,.979),vec3(1.139,.944,.81),grain.g);
         cutStone*=mix(vec3(1.),flecks,inclusions);
         cutStone+=.168*(grit.b-.5);
         float pitting=smoothstep(.631,.834,.49*chips.x+.51*grit.z);
         cutStone*=1.-.43*pitting*fine;
         // The top arris picks up intermittent rubber and abrasion.
         // Carry the joint and stains around the exposed vertical lip.
         float streak=smoothstep(.572,.783,.39*grain.y+.394*wear.z+.216*chips.g);
         float scuff=edge?1.:1.-smoothstep(.011,.078,w+.019*(chips.a-.5));
         cutStone*=1.-.371*streak*scuff*middle;
         // Coherent rubber marks wrap over the shoulder and trail down
         // the upright. Short pale facets show through in a chipped run.
         if(middle>0.){
            float along=align.x>align.y?station.x:station.y;
            float bruiseMark=smoothstep(.543,.83,.394*wear.b+.396*grain.x+.21*chips.g);
            float fall=edge?max(.0,-cpWall):-.74*w;
            float reach=1.-smoothstep(.017,.071,abs(fall-.036+.037*(grain.g-.5)));
            vec2 drag=cpRandom(vec2(.961*along+8.991,fall*93.+.67*grain.y)).yz;
            float scrape=bruiseMark*reach*middle*(.433+.74*drag.y);
            float run=cpLine(fall-.058-.025*(wear.a-.5),.006,areaPx);
            float grainFace=smoothstep(.517,.816,.497*grit.r+.342*chips.z+.161*granite.g);
            cutStone*=1.-scrape*(.517+.172*run);
            cutStone+=vec3(.139,.125,.109)*fine*grainFace*(.61+.39*drag.x);
            rough=clamp(rough-.117*scrape+.091*fine*(grainFace-.4),.404,.974);
         }
         if(edge&&dot(cpLocal,cpLocal)>.5&&cpSurvey>.5){
            float depth=max(0.,-cpWall);
            float spray=smoothstep(.071,.144,depth+.048*(grain.g-.5)+.043*(chips.g-.5));
            float oxide=smoothstep(.397,.747,.572*grain.r+.309*wear.x+.119*grit.a);
            float wash=cpLine(depth-.129-.031*(grain.z-.5),.017,areaPx);
            cutStone*=1.-.256*spray-.167*wash;
            cutStone*=mix(vec3(1.),vec3(.927,.742,.601),oxide*(.198+.802*spray));
            // A worn, slightly rolled shoulder above the vertical cut.
            float bevel=1.-smoothstep(.005,.026+areaPx,depth+.013*(chips.r-.5));
            cutStone*=1.+.278*bevel*(1.-erosion);
            rough-=.152*bevel;
            // The road reflection stops at the vertical face. The rolled
            // top still catches downlight and the wet gutter returns a
            // softer band of it onto the exposed granite below.
            float high=1.-smoothstep(.019,.151,depth+.021*(grain.r-.5));
            float coat=cpFilm*middle*(1.-.54*join-.31*erosion);
            cpShoulder=coat*vec2(.422*bevel,.048+.146*high+.159*bevel);
         }
         cutStone+=vec3(.087,.082,.073)*smoothstep(.697,.972,grit.x)*fine;
         vec2 worn=vec2(0.);
         if(!edge){
           float radius=cpLine(w-.018,.017,areaPx);
           float roll=1.-smoothstep(.003,.031+areaPx,w+.018*(grit.a-.5));
           cutStone*=1.+.284*radius*(1.-erosion);
           float bruise=smoothstep(.573,.782,.364*grain.z+.357*chips.b+.279*grit.y);
           float shear=cpLine(w-.028,.039,areaPx)*bruise;
           cutStone*=1.-.321*shear;
           cutStone+=vec3(.054,.047,.039)*pinch*radius;
           worn=(grid*fromLip)*fine*(.141*grime-.483*roll-.198*shear);
         }
         // A steel-faced curb on selected commercial runs. Coordinate
         // both halves by station, so the worn nosing follows the same
         // alignment on the 145 mm return and on the top of the stone.
         // Include the southbound Fifth bus corridor. Leave the actual
         // inlet frame, curb cuts and tactile panels unobstructed.
         if(middle>.003&&(edge||w<.096+px)){
           vec2 at=grid*cpMetres;
           bool avenue=align.y>align.x;
           float along=avenue?station.y+1.192:station.x+.281;
           float transverse=avenue?station.x:station.y;
           vec4 bay=cpCell(vec2(floor(along/27.432),floor(transverse/19.7)));
           float across=at.x-162.30,run=at.y+3909.84;
           bool bus=across> -323.4&&across< -316.8&&run> -1362.&&run<692.;
           if(bus||commercial>.51&&bay.g>.719){
             float armour=edge?1.:1.-smoothstep(.025-areaPx,.041+areaPx,w);
             float upright=edge?-cpWall:-w;
             float lip=cpLine(upright+.011,.012,areaPx);
             float oxide=smoothstep(.428,.793,.312*grain.r+.302*wear.a+.164*chips.x+.222*bay.z);
             float streak=smoothstep(.452,.69,.49*wear.r+.29*chips.z+.22*grain.a);
             float score=cpLine(upright-.047-.029*(wear.a-.5),.014,areaPx)*streak;
             float dry=edge?smoothstep(.034,.135,-cpWall):0.;
             vec3 shoe=mix(vec3(.087,.092,.104),vec3(.129,.061,.031),oxide*(.53+.47*dry));
             shoe*=.744+.268*grain.y+.246*chips.a+.219*(grit.r-.5)-.327*dry;
             shoe=mix(shoe,vec3(.318,.292,.254),.411*score+.583*lip*(1.-oxide));
             shoe*=1.-.493*join;
             float top=armour*cap*middle;
             cutStone=mix(cutStone,shoe,top);
             rough=mix(rough,.536+.136*oxide-.179*lip-.124*score,top);
             cpMetal=mix(cpMetal,.397+.281*lip-.119*oxide,top);
             worn*=1.-.587*top;
           }
         }
         tint=mix(tint,cutStone,cap);
         cpDrainage=mix(cpDrainage,.065+.092*join,cap);
         if(!edge){
           float openJoint=cpLine(w-.18,.009+.011*erosion,areaPx);
           tint*=max(.149,1.-.657*openJoint-.164*grime-.133*cpLine(w,.016,areaPx));
           cpDrainage+=.229*openJoint+.105*grime;
           rough-=.122*grime;
         }
         bump=mix(bump,.216*(grit.gb-.5)+.125*(chips.ra-.5)+worn,cap);
         // Integral curb inlet casting. Measure the reveal from grade,
         // including where the concrete follows a street's slope.
         if(cpSurvey>1.5&&areaPx<.126&&(edge||distanceToEdge<.226)){
           vec2 f=cpInlet();
           if(abs(f.x)<.59&&f.y>.241&&f.y<.802){
             float aa=min(px,.047);
             float w=abs(f.x),v=edge?-cpWall:distanceToEdge;
             float rim=max(w-.493,v-(edge?.152:.157));
             float mask=(1.-smoothstep(-aa,aa,rim))*(1.-smoothstep(.05,.126,areaPx));
             float rust=smoothstep(.309,.786,.53*wear.b+.308*grain.g+.162*grit.w);
             vec3 iron=mix(vec3(.073,.082,.088),vec3(.14,.065,.033),rust);
             iron*=.549+.73*grit.b+.33*chips.y+.15*grain.z;
             float seal=cpLine(rim,.012,areaPx);
             tint*=1.-seal*.762;
             iron*=1.+.73*cpLine(v-.01,.007,areaPx)+.34*cpLine(rim+.018,.008,areaPx);
             if(edge){
               vec2 q=vec2(w-.38,abs(v-.088)-.031);
               float slot=length(max(q,0.))+min(max(q.x,q.y),0.)-.01;
               iron*=1.+.61*cpLine(slot-.007,.006,areaPx);
               iron=mix(iron,vec3(.003),1.-smoothstep(-aa,aa,slot));
               iron*=1.-.83*smoothstep(.112,.16,v);
             }else{
               float pin=length(vec2(w-.418,v-.076));
               iron*=1.+.419*cpLine(pin-.015,.004,areaPx)-.66*cpLine(pin,.012,areaPx);
             }
             tint=mix(tint,iron,mask);
             cpShoulder*=1.-mask;
             rough=mix(rough,.544+.15*rust,mask);
             cpMetal=mix(cpMetal,.247-.197*rust,mask);
           }
         }
       }
       if(cpType>22.5&&cpType<23.5&&middle>0.){
         // The surveyed wings stay at a fixed width as a driveway widens.
         // A broom pass follows the pitch. Tyres darken one or two tracks.
         vec2 apron=cpLocal;
         float width=100.*(cpType-23.);
         float side=width-abs(apron.x),run=1.83-max(apron.y,.13);
         float cut=min(abs(side-.43824*run),min(side,1.83-apron.y));
         float lane=abs(apron.x)-(width>4.08?(width-.745)*.5:0.);
         float wheel=abs(abs(lane+.137*(grain.w-.5)+.29*(wear.x-.5))-.861);
         float tire=(1.-smoothstep(.036,.286+px,wheel))*(.287+.84*grain.r);
         float fade=middle*smoothstep(0.,.127,side)*smoothstep(0.,.298,1.83-apron.y);
         float rub=cpLine(cut,.039,px),joint=cpLine(cut,.0078,areaPx);
         float gritLine=cpLine(apron.y-.148,.046,px);
         tint*=1.-middle*(.46*joint+.083*rub)-fade*(.118+.31*tire+.172*gritLine);
         rough-=.144*tire*fade;
         cpDrainage+=fade*(.166*gritLine+.101*tire);
       }
     #endif
     #if CP_FAMILY == 0 || CP_FAMILY == 1
     }else if(kind==3.||kind==8.){
       vec2 q=p*.396;
       vec3 lawn=texture2D(cpGrass,q).rgb;
       vec3 thatch=texture2D(cpGrass,p.yx*.313+5.).rgb;
       vec2 n=texture2D(cpGrassN,q).rg*2.-1.;
       vec3 natural=mix(lawn,thatch,.12+.42*wear.a);
       vec3 hue=mix(vec3(.465,1.20,.76),vec3(.894,1.12,.73),smoothstep(.51,.93,large.b));
       tint=natural*hue*(.81+.22*large.a+.11*wear.y+.121*grain.r);
       if(kind==8.){
         if(cpType>8.05){
           // The West Street beds have shredded bark under the roses.
           // Use the same maps as the rest of the grass. Dapple the
           // bare patches to keep the course visible at flight height.
           float sprig=dot(natural,vec3(.214,.695,.091));
           float root=smoothstep(.362,.867,.24*grain.b+.34*chips.g+.31*wear.a+.11*large.r);
           float humus=max(.32,-.173+.56*grit.r+1.05*chips.g+.41*grain.g+.29*thatch.g);
           tint=mix(vec3(.052,.032,.017)*humus,vec3(.031,.041,.016)*(.76+2.07*sprig),root);
           tint*=.745+.48*large.g+.15*thatch.r;
         }else tint=mix(tint*vec3(.48,.82,1.33),vec3(.026,.101,.048),.46);
       }
       bump+=n*.63+.17*(chips.xz-.5);
       rough=.916;
     }else if(kind==6.){
       // Ponds only. The city river layer owns shoreline and open water.
       vec4 r=cpRandom(p*vec2(.97,5.31));
       vec4 s=cpRandom(p*vec2(4.46,24.3));
       bump=.088*(r.xy-.5)+.047*(s.zw-.5)+.026*(grain.rg-.5);

       tint=mix(vec3(.021,.067,.052),vec3(.096,.181,.216),.24+.32*large.r);
       rough=.217+.071*wear.b;
     }else{
       vec3 raw=texture2D(cpSlab,p*.54).rgb;
       // The granite at Grace and the two World Trade Center
       // plaza entrances changes pitch at the survey boundary.
       bool grace=cpMetres.x> -689.&&cpMetres.x< -576.&&
                  cpMetres.y> -3882.&&cpMetres.y< -3839.;
       bool wtc=cpMetres.x> -340.&&cpMetres.x< -203.&&
                cpMetres.y>1390.&&cpMetres.y<1689.;
       // Eighth Avenue and the train hall have large granite flags.
       // Restrict this to survey plaza triangles on the station parcels.
       bool penn=cpMetres.x> -1449.&&cpMetres.x< -932.&&
                 cpMetres.y> -3058.&&cpMetres.y< -2883.;
       if(kind==5.&&(grace||wtc||penn)){
          mat2 g=(grace||penn)?mat2(.99803206,.06270541,-.06270541,.99803206)
                      :mat2(.99824493,.05922124,-.05922124,.99824493);
          vec2 origin=grace?vec2(-83.56286,-3912.32479):penn?vec2(-1103.491,-2966.902):vec2(-143.84597,1554.92064);
          vec2 q=g*(cpMetres-origin);
          bool farley=penn&&q.x< -95.;
          vec2 pitch=penn?(farley?vec2(.9144):vec2(1.2192,.6096)):
                     grace?vec2(1.2192):vec2(.4572,1.3716);
          vec2 cell=(q+vec2(.274,.558))/pitch;
          if(wtc)cell.y+=.5*mod(floor(cell.x),2.);
          if(penn&&!farley)cell.x+=.5*mod(floor(cell.y),2.);
          vec2 tile=floor(cell);
          vec2 local=(fract(cell)-.5)*pitch;
          vec2 lip=.5*pitch-abs(local);
          vec4 alloy=cpRandom(tile*vec2(5.17,13.59)+.5);
          vec2 aa=max(vec2(.0008),.51*(abs(dx)+abs(dy)));
          vec2 seam=vec2(cpLine(lip.x,.004,aa.x),cpLine(lip.y,.004,aa.y));
          vec2 bevel=vec2(cpLine(lip.x-.006,.005,aa.x),cpLine(lip.y-.006,.005,aa.y));
          float ash=.61*alloy.b+.27*alloy.g+.12*wear.r;
          vec3 base=grace?mix(vec3(.293,.261,.221),vec3(.417,.386,.321),ash)
                         :mix(vec3(.151,.155,.164),vec3(.257,.264,.281),ash);
          if(penn){
             // Long cross bands follow the entrance grid. A thin wet
             // edge remains around joints at the foot of the canopy.
             vec2 lane=farley?vec2(4.,4.):vec2(5.,7.);
             vec2 row=mod(tile,lane);
             float band=1.-step(1.,row.y);
             float granite=.69*ash+.19*wear.g+.12*large.b;
             base=mix(vec3(.191,.184,.172),vec3(.332,.324,.312),granite);
             base*=farley?vec3(.858,.873,.904):vec3(.961,.955,.942);
             base*=1.-.179*band-.072*(1.-step(1.,row.x))-.096*wear.b;
          }
          float fleck=.67+.79*raw.g+.23*grain.g+.211*(grit.r-.5)+.135*(chips.b-.5);
          float gap=max(seam.x,seam.y);
          float dust=cpLine(min(lip.x,lip.y),.039+.012*grain.r,px);
          tint=base*fleck*(1.-.71*gap-.104*dust+.143*max(bevel.x,bevel.y));
          rough=.658+.106*grain.b+.086*alloy.a+.074*gap;
          bump=.66*bump+sign(local)*(.193*bevel+.054*seam);
       }else if(kind==5.){
          // Existing sett scan. Read a shallow height profile from the
          // dark joints without loading a separate large normal texture.
          vec2 unit=vec2(.341,.494),uvSet=p*unit;
          vec3 block=texture2D(cpSett,uvSet).rgb;
          float bed=1.-smoothstep(.076,.263,block.g);
          float shoulder=(1.-smoothstep(.021,.055,px))*(1.-.69*bed);
          vec3 granite=mix(vec3(block.g),block,.517);
          tint=granite*mix(vec3(.61,.653,.68),vec3(.808,.776,.712),large.b);
          tint*=.864+.231*wear.z+.216*(raw.g-.29)-.246*bed;
          rough=.69+.154*grain.y+.091*bed;
          if(px<.055){
            vec2 h=unit*.011;
            float l=texture2D(cpSett,uvSet-vec2(h.x,0.)).g;
            float r=texture2D(cpSett,uvSet+vec2(h.x,0.)).g;
            float u=texture2D(cpSett,uvSet-vec2(0.,h.y)).g;
            float v=texture2D(cpSett,uvSet+vec2(0.,h.y)).g;
            vec2 slope=clamp(vec2(l-r,u-v)*1.052,vec2(-.294),vec2(.294));
            bump+=shoulder*(slope+.13*(grain.yx-.5));
            float recess=clamp((l+r+u+v)*.25-block.g,0.,.34);
            tint*=1.-.83*recess*fine;
          }
       }else if(kind==7.){
          tint=mix(vec3(.09,.136,.138),vec3(.19,.213,.182),.22*large.g)*(.69+raw.g);
       }else if(kind==9.){
          tint=vec3(.558,.426,.247)*(.56+1.21*raw.g+.16*grain.b);
       }else if(kind==10.){
          tint=vec3(.14,.116,.104)*(.53+raw.r+.26*chips.x);
       }else if(kind==4.){
          tint=vec3(.329,.216,.119)*(.51+1.14*raw.g+.28*chips.w);
       }else{
          tint=mix(raw,vec3(.169,.156,.122),.52)*vec3(.827,.813,.797);
       }
       tint*=patina*(1.-.19*damp);
       if(cobble.z>.0){
         tint=mix(tint,graniteCourse.rgb,cobble.z);
         rough=mix(rough,graniteCourse.a,cobble.z);
         bump=mix(bump,cobble.xy,cobble.z);
       }
     #endif
     }
     bump=bump*grid*(.29+.71*fine);
     tint=max(tint,vec3(.007));
   }
 `)
 const common=groundSource(false),slabSource=compact?groundSource(true):null
 // One terrain program for street and park cells. A zero-length zone
 // table skips the park treatment on ordinary pavement. Loading an
 // unvisited park should never hide the foreground pending an extra link.
 const noZone={edges:new Float32Array(64),info:new Float32Array(4)}
 // Every curb tile has its own survey textures and edge constants, but
 // direct entrance aprons have a third dedicated source. Build each text
 // once per city after all entrance masks have registered. Never share
 // Three's mutable uniforms or any program objects between materials.
 const streetSource=[null,null,null]
 // Bind after the shared source cache on both compile paths. Time of day
 // and surface water use live uniforms, independent of each tile survey.
 function atmosphere(s){
    shopReturn?.bind(s)
    k.weather?.bind(s,'ground')
    k.night?.ground(s,'ground')
    const type=s.defines?.CP_FAMILY
    if(!type||type===2)k.night?.bind?.(s)
 }
 function make(index,survey=null,basis=noSurvey,hasInlets=false){
   const combined=index<0
   const apron=compact&&index===1&&!survey&&!hasInlets
   const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.FrontSide})
   mat.name='Ground · '+(combined?'mixed':keys[index])
   mat.defines={...mat.defines,TERRAIN_DEPTH:1}
   const region=combined&&madison?((survey&&madison.tile(basis.x,basis.y))||noZone):null
   const course=survey&&coursesByTile.get((basis.x*1024+basis.y)/160)
   if(course&&!k.eco&&!profile)settProfile()
   if(region)mat.defines.PARK_GROUND=1
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>apron?'Manhattan-paving-apron-'+k.quality+'-1':
     balanced?(combined?'Manhattan-paving-balanced-1':'Manhattan-paving-single-balanced-1'):
     compact?(combined?'Manhattan-paving-compact-1':'Manhattan-paving-single-compact-1'):
     combined?'Manhattan-paving-20-mixed':'Manhattan-paving-20-single'
   mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms,{cpBasis:{value:basis},cpLips:{value:survey||jitter},cpSurvey:{value:hasInlets?2:survey?1:0}})
      s.uniforms.cpCourseCount={value:course?.count||0}
      s.uniforms.cpCourses={value:course?.lines||emptyCourses}
      if(!combined)s.uniforms.cpIndex={value:index}
      if(region)Object.assign(s.uniforms,{pkEdge:{value:region.edges},pkInfo:{value:region.info}})
      const i=apron?2:combined?1:0,old=streetSource[i]
      const vertex=s.vertexShader,fragment=s.fragmentShader,depth=T.ShaderChunk.logdepthbuf_fragment
      if(!k.rebuildGround&&old&&old.vertex===vertex&&old.fragment===fragment&&old.depth===depth){
        s.vertexShader=old.v;s.fragmentShader=old.f
        atmosphere(s)
        return
      }
      s.vertexShader=(combined?'attribute float surface;':'uniform float cpIndex;')+
        'varying vec2 cpMetres,cpLocal; varying float cpType,cpWall; uniform float cpSurvey;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        cpType=${combined?'surface':'cpIndex'};
        cpWall=cpType==11.&&cpSurvey>.5?uv.x:abs(normal.y)<.67?position.y:0.;
        cpLocal=cpType==11.?normal.xz:uv;
        cpMetres=cpType>10.5?position.xz:uv;
        `)
      s.fragmentShader=(apron?slabSource:common)+s.fragmentShader
      // Match paint and the lens's pixel-centre depth reconstruction.
      // Centroid sampling on long, narrow ground triangles otherwise
      // carves dark lines across the asphalt and through crossing bars.
      // Keep centroid at grazing distances and for unstable slivers.
      .replace('#include <logdepthbuf_fragment>',T.ShaderChunk.logdepthbuf_fragment.replace(
        /\bvFragDepth\b/g,'mix(max(.01,1.+vViewPosition.z),vFragDepth,max(smoothstep(465.,770.,vFragDepth),smoothstep(.027,.078,abs(vFragDepth-1.-vViewPosition.z)/max(vFragDepth,1.))))'))
      .replace('#include <map_fragment>',`
        ${window.RiversideOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.CityTribecaPiers?.opening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.VillageWestOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.StrandOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.PlayersOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.MunicipalOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.ChristopherOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.RadioCityOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.MoMAOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.BergdorfOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AtlasOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.IsseyOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.StudioMuseumOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AmnhOceanOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.FortWashingtonOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AstorOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.GrandCentralOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.AppleFifthOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.SohoRoomsOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.ParamountClub?.opening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        ${window.VanderbiltOpening?.('cameraPosition.xz-(vViewPosition*mat3(viewMatrix)).xz')||''}
        vec3 cpTint;float cpR;vec2 cpNormal;
        cpSample(cpTint,cpR,cpNormal,vViewPosition*mat3(viewMatrix));
        diffuseColor.rgb*=cpTint;
${apron?"":`        if(abs(cpType-6.)<.5){
           float cpSky=pow(1.-clamp(abs(dot(normalize(vViewPosition),viewMatrix[1].xyz)),.0,1.),3.);
           totalEmissiveRadiance+=vec3(.128,.237,.324)*cpSky;
        }`}
      `)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=cpR;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=cpMetal;')
      .replace('#include <normal_fragment_maps>',`
         normal=normalize(normal+mat3(viewMatrix)*vec3(cpNormal.x,cpShoulder.x,cpNormal.y));
      `)
      .replace('#include <lights_fragment_end>',`
         #include <lights_fragment_end>
${apron?"":`         #if defined(CITY_NIGHT) && (CP_FAMILY == 0 || CP_FAMILY == 2)
           if(nxRetail.y>.001&&cpShoulder.y>.001){
              vec3 cpFoot=cameraPosition-vViewPosition*mat3(viewMatrix);
              cpFoot.xz+=.142*(normal*mat3(viewMatrix)).xz;
              cpFoot.y-=max(0.,.132+cpWall);
              vec3 cpBounce=nxIncident(cpFoot,vec3(0.,1.,0.))*nxRetail.w;
              reflectedLight.indirectDiffuse+=cpShoulder.y*sqrt(cpTint)*min(cpBounce,vec3(.376));
           }
         #endif`}
      `)
      if(!k.rebuildGround)streetSource[i]={vertex,fragment,depth,v:s.vertexShader,f:s.fragmentShader}
      atmosphere(s)
   }
   return mat
 }
 const materials={mixed:make(-1)}
 // A full Manhattan terrain material contains more than a thousand
 // lines of local surfacing in addition to the physical light model.
 // Link the three independent paths in parallel. Geometry, UVs, survey
 // textures and triangle winding remain shared. The original construction
 // pass stays single-material so curb and courtyard cuts remain exact.
 const byMaterial=new WeakMap()
 function partitions(base){
   let choices=byMaterial.get(base)
   if(choices)return choices
   const key=base.customProgramCacheKey()
   choices=[1,2,3].map(type=>{
     const m=base.clone()
     m.defines={...base.defines,CP_FAMILY:type}
     m.name=base.name+' / '+['','streets','sidewalks','land'][type]
     m.customProgramCacheKey=()=>key+'-surface-'+type
     m.onBeforeCompile=base.onBeforeCompile
     return m
   })
   byMaterial.set(base,choices)
   const release=()=>{
     base.removeEventListener('dispose',release)
     byMaterial.delete(base)
     for(const m of choices)if(k.retire)k.retire(m);else m.dispose()
   }
   base.addEventListener('dispose',release)
   return choices
 }
 const family=n=>n===1||n===11||n===23||n===24||n===25?1:n===0||n>=3&&n<=10?0:2
 let sorted
 function partition(c){
   for(const mesh of c.group.children){
     const g=mesh.geometry,m=mesh.material
     if(!g?.attributes.surface||!g.index||m?.name!=='Ground · mixed'||g.groups.length)continue
     const a=g.attributes.surface.array,idx=g.index.array
     const size=[0,0,0]
     for(let j=0;j<idx.length;j+=3)size[family(Math.round(a[idx[j]]))]+=3
     const choices=partitions(m)
     // At the elevated Riverside Drive crossing, part of the sidewalk
     // polygon is reclassified as asphalt per pixel. The two passes use
     // the same indices and mutually exclusive clipping planes.
     const deck=c.x===-2720&&c.z===-7840&&window.RiversidePaving&&size[1]>0
     if(!deck&&size.includes(idx.length)){
       mesh.material=choices[size.indexOf(idx.length)]
       continue
     }
     const base=[0,size[0],size[0]+size[1]],next=base.slice()
     if(!sorted||sorted.length<idx.length)sorted=new Uint32Array(Math.max(32768,idx.length))
     for(let j=0;j<idx.length;j+=3){
       const type=family(Math.round(a[idx[j]])),i=next[type]
       sorted[i]=idx[j];sorted[i+1]=idx[j+1];sorted[i+2]=idx[j+2]
       next[type]=i+3
     }
     idx.set(sorted.subarray(0,idx.length))
     const used=[]
     for(let i=0;i<3;i++)if(size[i]||i===0&&deck){
       if(size[i])g.addGroup(base[i],size[i],used.length)
       if(deck&&i===0)g.addGroup(base[1],size[1],used.length)
       used.push(choices[i])
     }
     mesh.material=used
     if(sorted.length>160000)sorted=null
   }
 }
 if(!compact)materials.mixed.userData.partition=partition
 materials.mixed.userData.programs=()=>compact?[materials.mixed]:partitions(materials.mixed)
 // Landmark lawns use a single surveyed surface, outside the normal
 // tile partitioner. Reuse the same shader and uniforms as a whole
 // tile of that kind. Reaching the East River can otherwise link the
 // entire unpartitioned terrain shader for one distant lawn.
 materials.mixed.userData.forSurface=type=>!compact&&k.pavingGroups?
   partitions(materials.mixed)[family(Math.round(type))]:materials.mixed
 const yards=window.CityCourtyards?.(k)
 materials.mixed.userData.prepareGround=prepareGround
 materials.mixed.userData.prepareCuts=prepareCuts
 materials.mixed.userData.curbs=curbs
 keys.forEach((name,index)=>materials[name]=make(index))
 if(!compact&&k.pavingGroups)materials.flags.defines.CP_FAMILY=2
 // Share bare sidewalk flags with district entry aprons when present.
 if(k.shared)k.shared.cityFlags=materials.flags
 if(k.shared){
   k.shared.citySettMap=sett
   k.shared.citySettProfile=settProfile
   k.shared.citySlabMap=slab
 }
 if(k.shared)k.shared.cityAsphalt=asphalt
 Object.defineProperty(materials,'dispose',{value(){
    if(k.shared?.cityFlags===materials.flags)delete k.shared.cityFlags
    if(k.shared?.citySettMap===sett)delete k.shared.citySettMap
    if(k.shared?.citySettProfile===settProfile)delete k.shared.citySettProfile
    if(k.shared?.citySlabMap===slab)delete k.shared.citySlabMap
    if(k.shared?.cityAsphalt===asphalt)delete k.shared.cityAsphalt
    roadWorks.surveys.clear()
    if(k.shared?.roadWorks===roadWorks)delete k.shared.roadWorks
    if(k.shared?.cityRamp===cityRamp)delete k.shared.cityRamp
    if(k.shared?.westCrossings===west)delete k.shared.westCrossings
    if(k.shared?.streetSetts===coursesByTile)delete k.shared.streetSetts
    if(k.shared?.stripeAge===stripeAge)delete k.shared.stripeAge
    if(yards&&k.shared?.courtyards===yards)delete k.shared.courtyards
    seamsByTile.clear()
    shopReturn?.dispose()
    madison?.dispose()
    yards?.dispose()
    for(const release of active)release()
    if(warmGround)k.retire(warmGround)
    curbWork=null
    warmGround=null
    for(const m of Object.values(materials))m.dispose()
    for(const t of owned)t.dispose()
 }})
 return materials
}
})();

