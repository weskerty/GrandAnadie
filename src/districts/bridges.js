// Manhattan's other four major road crossings. World Y is relative to the
// harbor, and s is a station in metres increasing away from Manhattan.
// See research/bridges.md for placement evidence and visual approximations.
;(()=>{
 'use strict'
 const registry=window.Landmarks||={},shared=new WeakMap(),S=[-1,1]
 const {PI,cos,sin,hypot,max,min,ceil,abs,sqrt}=Math,ft=.3048
 // [longitude,latitude,bearing,half width,water intervals] at station 0
 const corridors=window.BridgeCorridors={
  manhattanBridge:[-73.991907,40.709534,156.694274,26,[[1,582]]],
  williamsburg:[-73.975189,40.714507,111.615423,26,[[0,576]]],
  queensboro:[-73.9552965,40.7572075,119.519806,24,[[-308,-22],[193,437]]],
  georgeWashington:[-73.94796,40.8507385,-75.347037,28,[[-91,963]]]
 }
 // Fit the landward bents to the mapped verges, shoulders and medians.
 // [station, west transverse offset, east transverse offset], in metres.
 const fitted={
   manhattanBridge:[[-622.17,-10.5,11],[-581.55,-10.5,11],[-540.94,-10.5,11.25],[-493.33,-10.25,11.5],[-459.72,-10.5,11.5],[-417.11,-10.5,12],[-378.5,-10.5,12],[-332.89,-10.5,12.25],[-297.28,-9,12.25],[-253.16,-10,12.5],[-216.05,-8,12.75],[-175.44,-8,12.75]],
   georgeWashington:[[-402.48,-24,24],[-379.96,-24,24],[-344.45,-24,24]],
   queensboro:[[-722.89,-16,6.5],[-694.83,-10.75,6.75],[-666.78,-10.75,7],[-638.72,-10.75,6.75],[-610.67,-8.75,8.75],[-582.61,-15.75,17],[-554.56,-14.25,17.25]],
   // The cross street at −352.96 cuts straight through the median. The
   // next bent stands ten metres farther east on the resumed strip.
   williamsburg:[[-881.66,-3,2.75],[-840.99,-3,2.75],[-800.32,-3,3],[-759.65,-3,3],[-718.98,-3.25,2.75],[-678.31,-3,2.75],[-637.65,-3.5,2.75],[-596.98,-3,2.75],[-556.31,-3.25,2.75],[-515.64,-3.5,2.75],[-474.97,-3.5,2.75],[-434.3,-3.25,2.75],[-393.63,-3.25,2.75],[-342.96,-2.75,2.75],[-312.29,-3.25,2.75],[-267.62,-3,2.75],[-230.95,-3,2.75],[-190.28,-2.75,2.75]]
 }
 const defs={
  manhattanBridge:{ll:[-73.9910507947,40.7080204966],start:-744,end:1110,A:86.15,span:1470,left:725,right:725,
    top:336*ft,w:18.3,h:44.1,rise:3.6,layer:7.2,tint:0x477598,edge:0x789eb6,dark:0x334e63,path:16.85},
  georgeWashington:{ll:[-73.9527703109,40.8516961687],start:-451,end:1290,A:-123,span:3500,left:610,right:650,
    top:604*ft,w:18.15,h:67.2,rise:4.3,layer:8.3,tint:0x8e9393,edge:0xb6b9b6,dark:0x5e686a,path:16.77},
  queensboro:{ll:[-73.9535665137,40.7564614052],start:-779,end:1115,A:-383.4,span:1182+630+984,left:469.5,right:459,
    top:106.4,w:15.25,h:43.9,rise:1.9,layer:6.2,tint:0x94836e,edge:0xb7a993,dark:0x6d6257,path:13.84},
  williamsburg:{ll:[-73.9735285237,40.7140057237],start:-963,end:1265,A:32.2,span:1600,left:596.5,right:596.5,
    top:310*ft,w:18,h:44.3,rise:3.4,layer:0,tint:0x796e62,edge:0xa89682,dark:0x504942,path:2.55}
 }
 const mix=(a,b,t)=>a+t*(b-a),sat=t=>min(1,max(0,t)),stone=0x9b9286,shadow=0x514f49,lip=0xbbb2a2,road=0x535354
 function materials(k){
  const T=k.T,key=k.shared||k
  if(!shared.has(key)){
   // Local metric UVs let the same small, filtered grain texture shade
   // concrete, riveted steel, worn asphalt and the granite pier faces.
   const noise=new Uint8Array(128*128*4)
   let state=80413
   for(let i=0;i<noise.length;i+=4){
    const n=(state=Math.imul(state,1664525)+1013904223>>>0)>>>24
    noise[i]=noise[i+1]=noise[i+2]=181+(n>>2);noise[i+3]=255
   }
   const grain=new T.DataTexture(noise,128,128,T.RGBAFormat)
   grain.wrapS=grain.wrapT=T.RepeatWrapping
   grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
   grain.generateMipmaps=grain.needsUpdate=true
   const iron=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:grain,metalness:.22,roughness:.61})
   iron.onBeforeCompile=s=>k.night?.ground(s)
   const stonework=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:grain,roughness:.88})
   stonework.onBeforeCompile=s=>{
     k.weather?.bind(s,'bridge')
     k.night?.ground(s)
   }
   const bulbs=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
   bulbs.userData.noShadow=true
   // The whole floor system is a single instanced material. A local bay
   // stretches to each station interval, matching both deck endpoints.
   const floor=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:grain,metalness:.19,roughness:.69})
   floor.name='Bridge · riveted floor steel'
   floor.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 floorGrade;varying vec3 steelPos;\n'+s.vertexShader
     .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      objectNormal.z+=floorGrade.w/floorGrade.z*objectNormal.y;`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      float t=-position.z;
      transformed.y+=floorGrade.y+t*floorGrade.w;
      transformed.z=floorGrade.x-t*floorGrade.z;
      steelPos=vec3(position.x,position.y,transformed.z);`)
    s.fragmentShader='varying vec3 steelPos;\n'+s.fragmentShader
     .replace('#include <map_fragment>','')
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 st=vec2(steelPos.x+steelPos.z*.183,steelPos.y+steelPos.z);
      vec2 uv=vMapUv;
      float edge=min(uv.y,1.-uv.y);
      float grime=texture2D(map,st*vec2(.041,.017)).r;
      float chalk=texture2D(map,st*.177).g;
      float scratch=texture2D(map,st*vec2(.51,.038)).r;
      vec2 rivet=vec2(fract(uv.x*4.36)-.5,(edge-.102)*1.7);
      float aa=max(.025,max(fwidth(rivet.x),fwidth(rivet.y)));
      float rivets=(1.-smoothstep(.098-aa,.102+aa,length(rivet)))*(1.-smoothstep(.13,.42,aa));
      float weather=smoothstep(.924,.981,.52*grime+.29*chalk+.19*scratch);
      vec3 paint=mix(diffuseColor.rgb,vec3(.264,.112,.048),weather*.85);
      paint*=.56+.37*chalk+.24*scratch;
      paint*=.74+.26*smoothstep(.01,.213,edge);
      paint*=1.+rivets*clamp(6.*rivet.y-.22,-.74,.57);
      diffuseColor.rgb=paint;
      // Light from the open sides and reflected pavement under the deck.
      totalEmissiveRadiance+=paint*(.103+.044*smoothstep(4.,17.,abs(steelPos.x)))+
        vec3(.0048,.004,.0034);
     `)
   }
   floor.userData.noShadow=true
   // One timeline and one low-cost body pass. Vehicles follow the actual
   // linear deck panels rather than an independent approximation of the sag.
   const stream=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.32,metalness:.24})
   stream.name='Bridge · deck traffic'
   stream.userData.noShadow=true
   stream.onBeforeCompile=s=>{
    s.uniforms.crossingClock=k.time||{value:0}
    s.vertexShader=`
     attribute vec4 laneData,deckEnds,deckKnots,deckInfo,deckPaint;
     uniform float crossingClock;
     varying float routeFade;
     float deckCurve(float f){return deckInfo.y-deckInfo.z*f*f;}
     float crossingHeight(float x){
      float L=deckKnots.x,A=deckKnots.y,B=deckKnots.z,R=deckKnots.w;
      float y=deckInfo.x;
      float tower=deckInfo.y-deckInfo.z;
      if(x<L)return mix(deckEnds.z,y,(x-deckEnds.x)/(L-deckEnds.x));
      if(x<A)return mix(y,tower,(x-L)/(A-L));
      if(x>B)return x>R?mix(y,deckEnds.w,(x-R)/(deckEnds.y-R)):mix(tower,y,(x-B)/(R-B));
      float f=((x-A)*2./(B-A)-1.)*deckInfo.w;
      float t=floor(f)/deckInfo.w;
      return mix(deckCurve(t),deckCurve(t+1./deckInfo.w),fract(f));
     }
    `+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
      if(color.g>.99)vColor.rgb=deckPaint.rgb;
    `).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      float heading=sign(laneData.z);
      objectNormal.xz*=heading;
    `).replace('#include <begin_vertex>',`#include <begin_vertex>
      float span=deckEnds.y-deckEnds.x-340.;
      float run=mod(laneData.y+crossingClock*laneData.z,span);
      float s=deckEnds.x+170.+run;
      float station=s-position.z*heading;
      transformed.x=laneData.x+heading*position.x;
      transformed.z=.5*(deckEnds.x+deckEnds.y)-station;
      transformed.y+=laneData.w+crossingHeight(station)+deckPaint.w*max(position.y-.94,0.);
      routeFade=smoothstep(0.,42.,min(run,span-run));
    `)
    s.fragmentShader='varying float routeFade;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(routeFade<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>routeFade)discard;
      if(diffuseColor.r>.69&&diffuseColor.g<.036)totalEmissiveRadiance+=vec3(.397,.006,.003);
    `)
   }
   shared.set(key,[iron,stonework,bulbs,floor,stream])
  }
  return shared.get(key)
 }
 // Prototype coordinates are [across, station fraction, depth below road].
 // The roadbed already has a sealed bottom at 1.39 m. Separate webs and
 // flanges produce the deep alternating ledges visible from the sidewalks.
 function floorBay(T,w,tint,edge,dark,detail){
  const p=[],col=[],uv=[],idx=[],colors=new Map()
  const face=(a,b,c,d,color,length)=>{
   const j=p.length/3
   let rgb=colors.get(color)
   if(!rgb){rgb=new T.Color(color).toArray();colors.set(color,rgb)}
   for(const q of [a,b,c,d]){
    p.push(q[0],-q[2],-q[1]);col.push(...rgb)
   }
   uv.push(0,0,length,0,length,1,0,1)
   idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  const along=(x,X,y,Y,c)=>face([x,0,y],[x,1,y],[X,1,Y],[X,0,Y],c,8)
  const cross=(s,S,y,Y,c,r=w-.13)=>face([-r,s,y],[r,s,y],[r,S,Y],[-r,S,Y],c,r*2)
  // Flanged stringers carrying the rail and traffic loads.
  for(let j=-5;j<=5;j++){
   if(!detail&&j%2===0)continue
   const x=j*(w-.75)/5,a=j%2===0?1.96:2.132,r=j%2===0?.162:.253
   along(x,x,1.374,a,dark)
   along(x-r,x+r,a,a,edge)
   if(detail){
    along(x-r,x-r,a-.07,a,tint)
    along(x+r,x+r,a-.07,a,tint)
   }
  }
  for(const s of detail?[.211,.768]:[.467]){
   cross(s,s,1.375,2.381,tint)
   cross(s-.024,s+.024,2.381,2.381,edge)
   if(!detail)continue
   for(const j of S){
    const a=s+j*.024
    cross(a,a,2.312,2.381,dark)
    cross(s,s+j*.019,1.575,1.575,edge)
    for(let n=-4;n<=4;n++){
     const x=n*(w-.75)/5+.59
     face([x,s,1.52],[x,s,2.337],[x,s+j*.021,2.337],[x,s+j*.021,1.52],edge,.82)
    }
   }
  }
  if(detail){
   // Lower wind bracing, overlap plates, and service conduits in saddles.
   for(let j=-2;j<2;j++){
    const x=j*(w-.68)*.5,X=(j+1)*(w-.68)*.5
    for(const side of S){
     const [a,b]=side<0?[x,X]:[X,x],z=2.39+.041*side
     face([a-.162,.215,z],[b-.162,.76,z],[b+.162,.76,z],[a+.162,.215,z],side<0?tint:edge,10)
    }
    for(const t of [.211,.768])face([x-.39,t-.057,2.456],[x+.39,t-.057,2.456],[x+.39,t+.057,2.456],[x-.39,t+.057,2.456],edge,.78)
   }
   for(const j of S){
    const x=j*(w*.659)
    for(const d of [-.18,.18]){
     const a=x+d
     along(a-.082,a+.082,2.662,2.662,d>0?0xbe9f72:0x8c9591)
     along(a,a,2.484,2.673,d>0?0x857056:0x5b666c)
    }
    for(const t of [.211,.768]){
     const strap=(x,X,y,Y)=>face([x,t-.008,y],[x,t+.008,y],[X,t+.008,Y],[X,t-.008,Y],tint,.89)
     strap(x-.41,x-.41,2.334,2.716);strap(x-.41,x+.41,2.716,2.716);strap(x+.41,x+.41,2.334,2.716)
    }
   }
  }
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
 }
 function smallCar(T,near){
  const p=[],rgb=[],idx=[],body=0xffffff,glass=0x2f404b,trim=0x202225
  function panel(a,b,c,d,color){
   const q=p.length/3,v=new T.Color(color).toArray()
   p.push(...a,...b,...c,...d)
   rgb.push(...v,...v,...v,...v);idx.push(q,q+1,q+2,q,q+2,q+3)
  }
  // Waist, windshield and backlight are continuations of the same shell.
  const base=[[-.74,-2.28],[.74,-2.28],[.913,-1.91],[.913,1.95],[.761,2.25],[-.761,2.25],[-.913,1.95],[-.913,-1.91]]
  const ring=(x,z,h)=>base.map(([a,b])=>[a*x,h,b*z])
  if(!near){
   // Intermediate views see a silhouette only. Keep the same origin,
   // time and spacing as the full cars when crossing the LOD boundary.
   for(const s of S){
    for(const [y,Y,w,W,z,Z,c] of [[.112,.862,.869,.897,2.261,2.19,body],[.863,1.449,.836,.699,1.38,.91,glass]]){
     panel([s*w,y,-z],[s*w,y,z],[s*W,Y,Z],[s*W,Y,-Z],c)
     panel([-w,y,s*z],[w,y,s*z],[W,Y,s*Z],[-W,Y,s*Z],c)
    }
    panel([-.897,.862,s*1.359],[.897,.862,s*1.359],[.897,.862,s*2.19],[-.897,.862,s*2.19],body)
    panel([s*.39,.583,2.254],[s*.82,.583,2.254],[s*.82,.732,2.254],[s*.39,.732,2.254],0xe7190c)
   }
   panel([-.699,1.449,-.91],[.699,1.449,-.91],[.699,1.449,.91],[-.699,1.449,.91],body)
  }else{
  const rows=[ring(.948,.99,.193),ring(1,1,.744),ring(.956,.971,.892),ring(.964,.592,.963),ring(.763,.336,1.43)]
  for(let i=0;i<4;i++){
   const a=rows[i],b=rows[i+1]
   if(i===2)for(const p of b)p[2]+=.224
   if(i===3)for(const p of b)p[2]+=.275
   for(let j=0;j<8;j++){
    const h=(j+1)%8
    panel(a[j],a[h],b[h],b[j],i===3&&(j%2===0)?glass:body)
   }
  }
  const r=rows[4]
  for(let j=0;j<3;j++)panel(r[j],r[j+1],r[6-j],r[7-j],body)
  const plate=(x,y,z,w,h,c)=>panel([x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],c)
  plate(0,.51,-2.286,.395,.191,trim)
  plate(0,.542,2.26,.162,.088,0xd9d5ba)
  for(const side of S){
   plate(side*.553,.664,-2.29,.179,.073,0xebf2fb)
   plate(side*.531,.675,2.254,.197,.093,0xe7190c)
   const x=side*.93
    panel([side*.879,.948,.064],[side*.879,.948,.175],[side*.702,1.43,.175],[side*.702,1.43,.064],trim)
    panel([x,.202,-1.06],[x,.202,1.06],[x,.249,1.06],[x,.249,-1.06],trim)
   for(const z of [-1.46,1.38]){
    const pt=(i,f)=>[x,.341+.34*f*sin(i*PI*.25),z+.34*f*cos(i*PI*.25)]
    for(let i=0;i<8;i++){
     panel(pt(i,1),pt(i+1,1),pt(i+1,.59),pt(i,.59),0x131418)
     if(i%2===0)panel(pt(i,.59),pt(i+1,.59),pt(i+2,.59),pt(i,0),0x848785)
    }
   }
  }
  // The narrow footprint stays between the painted lane markers.
  panel([-.893,.016,-2.06],[.893,.016,-2.06],[.893,.016,2.056],[-.893,.016,2.056],0x292a2d)
  }
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 for(const [name,d] of Object.entries(defs)){
  const {start,end,A,w,h,top,rise,layer,tint,edge,dark,path}=d,C=(start+end)*.5,B=A+d.span*ft,L=A-d.left*ft,R=B+d.right*ft
  const Q=name==='queensboro',M=name==='manhattanBridge',G=name==='georgeWashington',W=name==='williamsburg'
  const key=[L,A,...(Q?[A+1182*ft,A+(1182+630)*ft]:[]),B,R]
  const midpoint=(A+B)/2,anchorHeight=h-rise-(G?1.5:Q?4:6.8)
  let y0=0,y1=0
  function height(s){
   if(s<A)return s<L?mix(y0,anchorHeight,sat((s-start)/(L-start))):mix(anchorHeight,h-rise,(s-L)/(A-L))
   if(s>B)return s>R?mix(anchorHeight,y1,sat((s-R)/(end-R))):mix(h-rise,anchorHeight,(s-B)/(R-B))
   return h-rise*((s-midpoint)/((B-A)/2))**2
  }
  const rot=s=>min(1,(s-start)/115,(end-s)/130)
  const surface=s=>height(s)+(G?layer:W?6.55:0)*rot(s)+.12
  // Highest slab over a street or river point. The outer paths and
  // the upper lanes do not share a single level across these bridges.
  function rainDeck(x,z){
   const s=C-z,u=abs(x)
   if(s<start||s>end||u>w)return null
   if(abs(u-path)<=(W?2.17:1.325))return surface(s)
   const y=height(s)
   if(M){
    const split=sat((start+148-s)/80)
    if(abs(u-9.77-2.81*split)<=3.96-1.135*split)return y+layer*rot(s)
   }else if((Q&&u<=9.175)||(G&&u<=15.325))return y+layer*rot(s)
   return y
  }
  function walk(x,z,eye){
   const s=C-z
   if(s<start||s>end||abs(abs(x)-path)>(W?1.94:1.01))return null
   const v=surface(s)
   return Number.isFinite(eye)&&v>eye-.96?null:v
  }
  const approach=fitted[name]
  function blockFoot(x,z,eye){
    const s=C-z
    if(s<start||s>L||abs(x)>26)return false
    for(const [a,l,r] of approach)if(abs(s-a)<1.17&&(abs(x-l)<.98||abs(x-r)<.98))
       return eye<height(a)-.44
    return false
  }
  function build(k,b,lod=0){
   const T=k.T,far=lod>=2,near=lod===0,mats=materials(k)
   // Deck floodlights catch the tower webs and a thin lower chord. Both
   // bridge-local batches and the detailed Manhattan girders use the same
   // four pier axes. Their different local frames are captured on binding.
   function floodSteel(mat){
    return k.night.wash(mat,'river-web',`
      vec4 axis=abs(nxStone.z-nxPier);
      float dist=min(min(axis.x,axis.y),min(axis.z,axis.w));
      float t=(nxStone.y-nxDeck.x)*nxDeck.y;
      float reach=1.-smoothstep(6.,17.,dist);
      float foot=.62/(1.+5.3*abs(t-.117));
      float cap=.486/(1.+15.*abs(t-.883));
      float edge=.119/(1.+.35*abs(nxStone.y-nxDeck.x-4.33));
      float base=.076*smoothstep(-.71,-.31,t)*(1.-smoothstep(-.12,.06,t));
      float glint=.28+.73*abs(dot(normalize(nxNormal),vec3(.344,.311,.886)));
      float tower=(foot+cap)*smoothstep(-.09,.105,t)+base;
      vec3 hue=mix(vec3(1.26,.961,.668),vec3(.932,.978,1.094),nxDeck.z);
      nxLamp=diffuseColor.rgb*hue*(edge+reach*tower)*glint;
    `,s=>{
      s.uniforms.nxPier={value:new T.Vector4(C-A,C-B,Q?C-key[2]:C-A,Q?C-key[3]:C-B)}
      s.uniforms.nxDeck={value:new T.Vector3(h+layer,1/(top-h-layer),G||M?1:0)}
      s.fragmentShader='uniform vec4 nxPier;\nuniform vec3 nxDeck;\n'+s.fragmentShader
    })
   }
   let steel=mats[0]
   if(k.night?.wash&&k.parent?.isObject3D){
    const lit=mats.lit??={}
    if(!lit[name]){
     const mat=steel.clone()
     mat.onBeforeCompile=steel.onBeforeCompile
     lit[name]=floodSteel(mat)
    }
    steel=lit[name]
   }
   function ground(s){
    const v=C-s,a=k.height?.(b.x+v*sin(b.ry),b.z+v*cos(b.ry))
    return Number.isFinite(a)?max(0,min(a,anchorHeight-1)):0
   }
   y0=ground(start)+.08;y1=ground(end)+.08
   const enhanced=M?window.ManhattanBridge:null
   if(enhanced?.promenade)y1=max(y1,13.237)
   // The GWB ties into the high Palisades and Washington Heights. The
   // ramps end in their elevated retaining abutments over a flat base map.
   if(G){y0=max(51.8,y0);y1=max(54,y1)}
   const budgets=far?[3712,2056,0]:near?[M||G?127744:W?116736:111616,38912,5088]:[M?14336:10240,11264,1024]
   const batches=budgets.map((n,i)=>({
    n:0,pos:new Float32Array(n*3),normal:new Int8Array(n*3),col:new Uint8Array(n*3),
    idx:n>65535?new Uint32Array(n*1.5):new Uint16Array(n*1.5),uv:new Float32Array(i===2?0:n*2)
   })),colors=new Map()
   function quad(a,b,c,d,color,m=0){
    const buf=batches[m],{pos,col,idx,uv,normal}=buf,base=buf.n
    if(base+4>budgets[m])throw Error('Exceeded '+name+' bridge vertex budget for material '+m)
    buf.n+=4
    let rgb=colors.get(color)
    if(!rgb){
     const v=new T.Color(color)
     rgb=[Math.round(255*v.r),Math.round(255*v.g),Math.round(255*v.b)]
     colors.set(color,rgb)
    }
    const x=b[0]-a[0],y=b[1]-a[1],z=a[2]-b[2],u=d[0]-a[0],v=d[1]-a[1],w=a[2]-d[2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u,l=127/(sqrt(nx*nx+ny*ny+nz*nz)||1)
    for(let j=0;j<4;j++){
     const q=j===0?a:j===1?b:j===2?c:d,p=(base+j)*3
     pos[p]=q[0];pos[p+1]=q[1];pos[p+2]=C-q[2]
     col[p]=rgb[0];col[p+1]=rgb[1];col[p+2]=rgb[2]
     normal[p]=nx*l;normal[p+1]=ny*l;normal[p+2]=nz*l
     if(m!==2){uv[(base+j)*2]=(q[0]+q[1]*.37)*.179;uv[(base+j)*2+1]=(q[2]+q[1]*.74)*.181}
    }
    const t=base*1.5
    idx[t]=base;idx[t+1]=base+1;idx[t+2]=base+2;idx[t+3]=base;idx[t+4]=base+2;idx[t+5]=base+3
   }
   function seal(){
    for(let i=0;i<batches.length;i++){
     const {pos,col,idx,uv,normal,n}=batches[i]
     if(!n)continue
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(pos.subarray(0,n*3),3))
     g.setAttribute('color',new T.BufferAttribute(col.subarray(0,n*3),3,true))
     g.setAttribute('normal',new T.BufferAttribute(normal.subarray(0,n*3),3,true))
     if(uv.length)g.setAttribute('uv',new T.BufferAttribute(uv.subarray(0,n*2),2))
     g.setIndex(new T.BufferAttribute(idx.subarray(0,n*1.5),1))
     // Already batched by material. Preserve the local frame on the mesh
     // to avoid re-copying 100k vertices through the kit's box batch.
     if(k.parent?.isObject3D){
      if(M){
       // The limits of the deck and approach furniture are known.
       // Avoid two full scans of the 100k-vertex steel page on handoff.
       g.boundingBox=new T.Box3(new T.Vector3(-45,-6,C-end-7),new T.Vector3(45,top+2,C-start+7))
       g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
      }else g.computeBoundingSphere()
      const o=new T.Mesh(g,i?mats[i]:steel)
      o.name=name+' / '+['steel','deck','navigation'][i]
      o.position.set(b.x,0,b.z);o.rotation.y=b.ry
      o.updateMatrix();o.matrixAutoUpdate=false
      o.castShadow=i!==2;o.receiveShadow=i!==2;k.parent.add(o)
     }else{k.add(g,mats[i]);g.dispose()}
    }
   }
   // LOD 0 uses extruded girders. Small lattice members and distant rods
   // use double-sided ribbons, perpendicular to their construction plane.
   function bar(a,b,g,c=tint,solid=false,m=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=hypot(x,y,z)
    if(len<.015)return
    let u,v,r
    if(abs(x)<.02){u=0;v=-z;r=y}
    else{u=-y;v=x;r=0}
    const n=hypot(u,v,r)||1
    u/=n;v/=n;r/=n
    const i=(y*r-z*v)/len,j=(z*u-x*r)/len,l=(x*v-y*u)/len
    const p=(o,t,f)=>[o[0]+g*.5*(u*t+i*f),o[1]+g*.5*(v*t+j*f),o[2]+g*.5*(r*t+l*f)]
    if(!solid){
     quad(p(a,-1,0),p(a,1,0),p(b,1,0),p(b,-1,0),c,m)
     if(near&&g>.09)quad(p(a,0,-1),p(a,0,1),p(b,0,1),p(b,0,-1),c,m)
    }else{
     const d=[p(a,1,1),p(a,-1,1),p(a,-1,-1),p(a,1,-1)],e=[p(b,1,1),p(b,-1,1),p(b,-1,-1),p(b,1,-1)]
     for(let t=0;t<4;t++){const f=(t+1)%4;quad(d[t],d[f],e[f],e[t],c,m)}
    }
   }
   // A laid slab has an independently graded top and bottom, hardware
   // colored edge faces and a shaded soffit. s increases along local -Z.
   function slab(x,a,b,y,Y,width,d,c=road,wall=tint,m=1,X=x,W=width){
    const l=x-width*.5,r=x+width*.5
    const p=[[l,y,a],[r,y,a],[X+W*.5,Y,b],[X-W*.5,Y,b]]
    quad(...p,c,m)
    if(!d)return
    const q=p.map(([x,h,z])=>[x,h-d,z])
    for(let i=0;i<4;i++){
     const j=(i+1)%4
     if(far&&(i===0||i===2))continue
     quad(p[j],p[i],q[i],q[j],wall,m)
    }
    if(!far)quad(q[3],q[2],q[1],q[0],dark,m)
   }
   function block(x,y,s,w,h,d,c=tint,m=0){
    const l=x-w*.5,r=x+w*.5,a=s-d*.5,b=s+d*.5,t=y+h*.5,u=y-h*.5
    const p=[[l,t,a],[r,t,a],[r,t,b],[l,t,b]],q=[[l,u,a],[r,u,a],[r,u,b],[l,u,b]]
    quad(...p,c,m)
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(p[j],p[i],q[i],q[j],c,m)}
    if(!far)quad(q[3],q[2],q[1],q[0],c,m)
   }
   function lamp(x,y,s,c,g=.31,kind='beacon'){
    if(!far)block(x,y,s,g,g*.78,g,c,2)
    if(kind==='highway')k.night?.light(x,y,C-s,c,1.023,kind)
    else k.night?.light(x,y+.216,C-s,c,1.264,kind)
   }
   function arc(s,x,w,y,rise,g,c){
    const n=far?6:near?22:12
    let prev
    for(let i=0;i<=n;i++){
     const t=PI*i/n,p=[x+cos(t)*w*.5,y+sin(t)*rise,s]
     if(prev)bar(prev,p,g,c,near&&g>1)
     prev=p
    }
   }
   function pier(s,width,d,y){
    block(0,(y-4)/2,s,width,y+4,d,stone,1)
    if(!far){
     block(0,y-.45,s,width+1.43,.91,d+1.8,lip,1)
     block(0,1.25,s,width+2.2,2.6,d+2.4,shadow,1)
     block(0,2.8,s,width+2.4,.52,d+2.65,stone,1)
     if(near)for(let a=4;a<y-1.4;a+=1.46)block(0,a,s,width+.12,.105,d+.14,0x69625a,1)
    }
   }
   function stationList(t,coarse=far){
    const list=[start],points=[L,A,midpoint,B,R,end]
     if(coarse&&enhanced?.gateway)points.unshift(start+148)
     if(!coarse){
     points.push(start+115,end-130)
     if(M)points.push(start+68,start+148)
     points.sort((a,b)=>a-b)
    }
    for(const next of points){
     const prev=list.at(-1),n=ceil((next-prev)/t)
     for(let j=1;j<=n;j++)list.push(mix(prev,next,j/n))
    }
    return list
   }
   function placeInstances(geometry,material,part,a,bEnd){
    // Shader deformation is unknown to Three's automatic bounds. Bound each
    // contiguous run in its local bridge frame and let normal culling apply.
    const y=min(height(a),height(bEnd)),Y=h+layer+4
    geometry.boundingBox=new T.Box3(new T.Vector3(-w-.6,y-3,C-bEnd-3),new T.Vector3(w+.6,Y,C-a+3))
    geometry.boundingSphere=geometry.boundingBox.getBoundingSphere(new T.Sphere())
    const o=new T.Mesh(geometry,material)
    o.name=name+' / '+part
    o.position.set(b.x,0,b.z);o.rotation.y=b.ry
    o.updateMatrix();o.matrixAutoUpdate=false
    o.receiveShadow=o.castShadow=false
    // A kilometre-long span can have the camera inside its bounding
    // sphere while every instance lies behind the viewer. Test the box
    // against the view in bridge coordinates before submitting a draw.
    const f=new T.Frustum(),m=new T.Matrix4(),eye=new T.Vector3(),n=geometry.instanceCount
    o.onBeforeRender=(renderer,scene,camera)=>{
     // Within the footprint the opaque lower slab completely screens the
     // opposite side, including cars from below and services from above.
     eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(m.copy(o.matrixWorld).invert())
     const s=C-eye.z
     if(abs(eye.x)<w-.2&&s>start&&s<end&&
        (material===mats[4]?eye.y<height(s)-.31:eye.y>height(s)+.31)){
      geometry.instanceCount=0;return
     }
     m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(o.matrixWorld)
     f.setFromProjectionMatrix(m)
     geometry.instanceCount=f.intersectsBox(geometry.boundingBox)?n:0
    }
    k.parent.add(o)
   }
   function underside(points){
    if(far||!k.parent?.isObject3D)return
    const bays=[]
    for(let i=1;i<points.length;i++){
     const a=points[i-1],u=points[i],y=height(a),Y=height(u)
     if(enhanced?.gateway&&a<start+147.999)continue
     const detail=near&&!k.eco&&(a<L||a>R&&a<R+163||M&&a<A+35)
     // Stop short of daylighting ramp ends. Both sidewalk edges and the
     // road centre need headroom for the lowest service bracket.
     if(a<L||u>R){
      let clear=true
      for(const station of [a,(a+u)*.5,u])for(const x of [-w,0,w]){
       const [dx,dz]=CityGeo.rotate(x,C-station,b.ry)
       if(height(station)-(k.height?.(b.x+dx,b.z+dz)??0)<7.96)clear=false
      }
      if(!clear)continue
     }
     const n=ceil((u-a)/(detail?9.25:near?13.5:24.6))
     for(let j=0;j<n;j++)bays.push({a:mix(a,u,j/n),y:mix(y,Y,j/n),length:(u-a)/n,dy:(Y-y)/n,detail})
    }
    for(let i=0;i<bays.length;){
     const first=bays[i],grade=[]
     let last
     while(i<bays.length&&bays[i].detail===first.detail&&bays[i].a-first.a<(near?465:960)){
      last=bays[i++];grade.push(C-last.a,last.y,last.length,last.dy)
     }
     const geo=floorBay(T,w,tint,edge,dark,first.detail)
     geo.setAttribute('floorGrade',new T.InstancedBufferAttribute(new Float32Array(grade),4))
     geo.instanceCount=grade.length/4
     placeInstances(geo,mats[3],first.detail?'floor beams and services':'stringers',first.a,last.a+last.length)
    }
   }
   function deckTraffic(){
    if(far||!k.parent?.isObject3D||!k.time)return
    const info=[],ends=[],knots=[],lane=[],paint=[],span=end-start-340
    const colors=[0x171b1e,0xe6e6e4,0x293844,0xa6a9aa,0xc6c8c9,0x222125,0x13181b,0x781d21,0x5b6066,0xdadbd6,0xe5a231,0x202729]
    let seed=144187-top*7
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const lanes=M?[8.23,11.46]:W?[7.06]:Q?[2.51,6.61]:[5.48,12.61]
    function line(x,v,l){
     const n=ceil(span/((W?55:74)*(k.eco?1.6:1))),offset=rand()*span
     for(let j=0;j<n;j++){
      // All cars on a lane have identical velocity. Jitter below half a
      // headway guarantees clearance at both sides of the modulo wrap.
      if(rand()<.128)continue
      const gap=span/n,phase=offset+gap*(j+.638*rand())
      lane.push(x,phase,v,l)
      info.push(anchorHeight,h,rise,ceil((B-A)*.5/(near?27:58)))
      ends.push(start,end,y0,y1);knots.push(L,A,B,R)
      paint.push(...new T.Color(colors[Math.floor(rand()*colors.length)]).toArray(),rand()>.578?.53:-.018)
     }
    }
    for(const sign of S)for(const x of lanes)line(x*sign,sign*((G?16:10.7)+rand()*3.2),layer)
    // A single inbound stream below Manhattan's upper carriageways.
    if(M)line(-2.44,-10.8,0)
    const g=smallCar(T,near&&!k.eco)
    for(const [key,a] of Object.entries({deckInfo:info,deckKnots:knots,laneData:lane,deckEnds:ends,deckPaint:paint})){
     g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(a),4))
    }
    g.instanceCount=lane.length/4
    placeInstances(g,mats[4],'moving traffic',start+170,end-170)
   }
   // On the lower or outboard paths the traffic lamps are behind a truss.
   // Extend a fence upright, cap the arm and recess a pale LED underneath.
   // Everything fits the existing steel and navigation-light draw calls.
   function pathLight(s,y,j){
     const dir=W?-j:j,post=j*path-dir*(W?2.12:1.29)
     const tip=post+dir*(W?1.71:1.096),h=y+3.723
     const hue=M?0xffe5c4:W?0xffd6a6:G?0xe3f1ff:0xffedce
     bar([post,y+1.286,s],[post,h,s],.117,dark,true)
     bar([post-dir*.06,h,s],[tip,h,s],.168,edge,true)
     quad([tip,h-.084,s-.084],[tip,h+.084,s-.084],[tip,h+.084,s+.084],[tip,h-.084,s+.084],dark)
     bar([post,h-.61,s],[post+dir*.47,h-.081,s],.047,dark)
     const a=tip-dir*.569,b=tip-dir*.038,t=h-.091
     quad([a,t,s-.067],[a,t,s+.067],[b,t,s+.067],[b,t,s-.067],hue,2)
     k.night?.light((a+b)*.5,t-.026,C-s,hue,W?1.134:1.,'path')
   }
   function deck(){
    const points=stationList(far?210:near?27:58),color=W?0x944841:tint
    const split=s=>M?sat((start+148-s)/80):0
    const post=s=>M?13.76+1.61*split(s):Q?9.12:G?15.19:17.5
    if(k.night){
     // Keep the exact same post positions when the distant steel uses
     // fewer segments. These points fade in as the nearby glare fades out.
     const lamps=near?points:stationList(27,false)
     for(let i=2;i<lamps.length;i+=2){
      const s=lamps[i-1]
      if(enhanced?.gateway&&s<start+147.999)continue
      for(const j of S)k.night.light(j*(post(s)-2.24),height(s)+layer*rot(s)+8.37,C-s,0xffdda4,1.067,'deck')
     }
    }
    if(M&&k.phases){
     k.phases(function bridgeUnderside(){underside(points)},deckTraffic)
     for(let i=1;i<points.length;i+=9)
       k.phases(function manhattanRoad(){panels(i,min(i+9,points.length))})
    }else{underside(points);deckTraffic();panels(1,points.length)}
    function panels(from,to){
    for(let i=from;i<to;i++){
     if(enhanced?.gateway&&points[i-1]<start+147.999)continue
     const s=points[i-1],t=points[i],y=height(s),Y=height(t),q=y+layer*rot(s),Qh=Y+layer*rot(t)
     slab(0,s,t,y,Y,2*w,far?3.6:1.39,road,dark)
     if(far){
      if(layer)slab(0,s,t,q,Qh,M?27:Q?19:31,1.25,road,edge)
      continue
     }
     if(layer){
      if(M)for(const j of S)slab(j*(9.77+2.81*split(s)),s,t,q,Qh,7.92-2.27*split(s),.72,road,edge,1,
          j*(9.77+2.81*split(t)),7.92-2.27*split(t))
      else slab(0,s,t,q,Qh,Q?18.35:30.65,.92,road,edge)
      if(near&&s>=start+148&&t<=end-130){
       // Secondary stringers and crossheads are visible from the outer
       // promenade. Keep the running envelope of the lower tracks clear.
       const r=M?.72:.92,depth=r+.532
       for(const j of S){
        for(const X of M?[7.32,9.77,12.45]:Q?[3.41,8.07]:[3.67,9.32,13.89]){
         const x=X*j
         quad([x,q-r+.024,s],[x,Qh-r+.024,t],[x,Qh-depth,t],[x,q-depth,s],tint)
         quad([x-.135,q-depth,s],[x-.135,Qh-depth,t],[x+.135,Qh-depth,t],[x+.135,q-depth,s],edge)
        }
        const lo=M?5.86:.017,hi=M?13.64:Q?9.12:15.3
        for(const f of [.221,.63]){
         const z=mix(s,t,f),v=mix(q,Qh,f)
         quad([lo*j,v-r+.026,z],[hi*j,v-r+.026,z],[hi*j,v-depth-.139,z],[lo*j,v-depth-.139,z],edge)
         quad([lo*j,v-depth-.139,z-.15],[hi*j,v-depth-.139,z-.15],[hi*j,v-depth-.139,z+.15],[lo*j,v-depth-.139,z+.15],tint)
        }
        if(M){
         const x=j*13.224
         bar([x,q-depth-.189,s],[x,Qh-depth-.189,t],.123,0x99998b)
         bar([x-j*.26,q-depth-.142,s],[x-j*.26,Qh-depth-.142,t],.104,dark)
        }
       }
      }
     }
     for(const j of S){
      const x=j*path
      const fy=surface(s),ty=surface(t)
      slab(x,s,t,fy,ty,W?4.34:2.65,.38,W?0x968077:0x949085,color)
       if(near)pathLight(s,fy,j)
      if(!enhanced?.promenade||!near)for(const sign of S){
       const xx=x+sign*(W?2.12:1.29)
       const rail=W?2.22:1.35
       bar([xx,fy+rail,s],[xx,ty+rail,t],.116,color,near)
       if(near){
        const inset=xx-sign*.036
        bar([inset,fy+.48,s],[inset,ty+.48,t],.09,dark)
        if(M){
         bar([inset,fy+.815,s],[inset,ty+.815,t],.062,tint)
         bar([inset,fy+.114,s],[inset,ty+.114,t],.105,edge)
        }
        const n=ceil((t-s)/3.4)
        for(let h=0;h<n;h++){
         const z=mix(s,t,h/n),u=mix(fy,ty,h/n)
         bar([xx,u,z],[xx,u+rail,z],.095,color,false)
        }
       }
      }
      const side=M?13.76:Q?9.12:G?15.23:17.6
      slab((side+1.61*split(s))*j,s,t,q+.9,Qh+.9,.29,.88,lip,tint,1,(side+1.61*split(t))*j)
      bar([j*(w-.15),y-1.36,s],[j*(w-.15),Y-1.36,t],.53,tint,near)
      if(W||M&&s>start+134&&t<end-100){
       // Subway tracks. On the Manhattan Bridge the trains run outside
       // the central road, on the Williamsburg they share the center.
       for(const off of M?(enhanced?.transit?[7.991,11.648]:[7.72,11.52]):[2.13]){
        slab(j*off,s,t,y+.055,Y+.055,3.3,0,0x373839)
        if(near)for(const k of S)slab(j*off+k*.72,s,t,y+.17,Y+.17,.13,.11,0xb3aea2,dark)
       }
      }
      if(near){
       const stripes=G?[3.83,7.45,11.05]:Q?[4.49]:M?[9.75]:[8.45,14.81]
       const n=ceil((t-s)/13.3)
       for(const lane of stripes)for(let f=0;f<n;f++){
        const u=(f+.5)/n,l=min(1.53,(t-s)*.19)
        slab(j*(lane+2.81*split(mix(s,t,u))),mix(s,t,u)-l,mix(s,t,u)+l,mix(q,Qh,u)-(Qh-q)*l/(t-s)+.038,mix(q,Qh,u)+(Qh-q)*l/(t-s)+.038,.136,0,0xe8dfca)
       }
       const stripe=M?6.47:W?5.96:.43
       slab(j*(stripe+3.52*split(s)),s,t,q+.035,Qh+.035,.148,0,0xd3a64b,dark,1,j*(stripe+3.52*split(t)))
      }
     }
     if(!M&&!W)slab(0,s,t,q+.92,Qh+.92,.6,.88,lip,shadow)
     if(near){
      if((s>=L&&s<=R)||y-ground(s)>7.96)block(0,y-1.62,s,w*2+.22,.63,.46,dark)
      if(i%2===0)for(const sign of S){
       const x=sign*post(s)
       bar([x,q,s],[x,q+8.22,s],.19,edge,true)
       bar([x,q+7.3,s],[x-sign*2.31,q+8.51,s],.16,edge)
       block(x-sign*2.24,q+8.52,s,.85,.22,.44,dark)
       lamp(x-sign*2.24,q+8.37,s,0xffdda4,.34,'highway')
      }
     }
    }
    }
   }

   function supports(){
    // Anchors, bent columns and cap beams on the urban approaches.
    for(const [s,l,r] of approach){
     const y=height(s)-1.58,depth=G?50:Q?37:w*1.87
     for(const x of [l,r]){
      const [u,v]=CityGeo.rotate(x,C-s,b.ry),bottom=k.height?.(b.x+u,b.z+v)??0
      const extent=y-bottom
      if(extent<.27)continue
      block(x,(bottom+y-.86)*.5,s,1.455,extent+.86,1.74,stone,1)
      if(near){
       block(x,bottom+.126,s,1.636,.95,1.932,shadow,1)
       if(extent>5.96){
        // Flange plates, bolted collars and drainage hardware stay
        // inside the already-masked pillar footprint at street level.
        block(x,bottom+.64,s,1.605,.164,1.875,lip,1)
        block(x,y-1.59,s,1.745,.737,1.984,dark)
        for(const face of S){
         for(const dx of [-.603,.603]){
          bar([x+dx,bottom+.682,s+face*.879],[x+dx,y-1.478,s+face*.879],.121,tint,true)
         }
         const a=x+face*.727
         bar([a,bottom+.433,s+.176],[a,y-1.44,s+.176],.138,0x7a8182,true)
        }
       }
       const h=min(5.75,extent-4.85)
       if(h>1.78){
        const dx=x<0?-1:1
        bar([x,y-h,s],[dx*(G?17:w*.89),y-.62,s],.86,stone,true,1)
        if(!W)bar([x,y-h+.2,s],[dx*w*.22,y-.53,s],.81,stone,true,1)
       }
      }
     }
     block(0,y-.41,s,depth,1.66,2.11,tint)
     if(near&&y-ground(s)>6.5){
      block(0,y-1.224,s,depth+.25,.179,2.39,edge)
      for(const side of S){
       for(let i=-7;i<=7;i++){
        const x=i*(depth-.4)/14
        bar([x,y-1.19,s+side*1.067],[x,y+.274,s+side*1.067],.142,dark,true)
       }
       if(M){
        const x=side*6.11
        for(const e of S){
         bar([x+e*.542,y-1.28,s],[x+e*.542,y-1.72,s],.054,shadow)
        }
        block(x,y-1.691,s,1.615,.122,.463,dark)
        block(x,y-1.778,s,1.418,.064,.316,0xe4ce9d,2)
       }
      }
     }
    }
    for(const [a,b] of [[R,end]]){
     const n=ceil((b-a)/(far?91:Q?31:41))
     for(let i=1;i<n;i++){
      const s=mix(a,b,i/n),y=height(s)-1.58
      if(y<1.9)continue
      if(far){block(0,(y-2)/2,s,w*1.1,y+2,2.3,dark);continue}
      for(const j of S){
       const x=j*w*.65
       block(x,(y-3)/2,s,1.78,y+3,1.86,stone,1)
       if(near){
        block(x,1.03,s,2.65,2.12,2.9,shadow,1)
        bar([x,y-5.6,s],[j*w*.92,y-.64,s],.95,stone,true,1)
        bar([x,y-5.6,s],[j*w*.3,y-.64,s],.95,stone,true,1)
       }
      }
      block(0,y-.41,s,w*1.87,1.66,2.11,tint)
     }
    }
    for(const a of [L,R]){
     const v=height(a)+.64
     if(G){
      pier(a,43.6,52,v-2.04)
      for(const j of S)block(j*20.24,v+4,a,4.21,13,49.7,stone,1)
     }else if(Q)pier(a,31,12,v-1.96)
     else{
      pier(a,39.8,31,v-2.91)
      for(const j of S)block(j*14.4,v+2.93,a,M?2.14:5.54,13.1,31,stone,1)
      if(!far){
       for(const j of S){
        block(j*14.4,v+9.55,a,M?3.14:6.44,.84,31.7,lip,1)
        for(const side of S)arc(a+side*15.58,j*9.33,14.2,v-15,7.1,.9,lip)
       }
       for(let y=4.6;y<v-4;y+=4.82)block(0,y,a,40.48,.33,31.6,0x766f64,1)
      }
     }
    }
    for(const s of enhanced?.gateway?[end]:[start,end])if(height(s)>4)block(0,(height(s)-3)/2,s,w*2.04,height(s)+2.4,9.21,stone,1)
    if(W)for(const [a,b] of [[L,A],[B,R]])for(let n=1;n<=3;n++){
     const s=mix(a,b,n*.25),y=height(s)
     for(const j of S){
      const x=j*10.12
      for(const l of S)bar([x,0,s+l*5.4],[x,y-1,s+l*3],1.03,tint,true)
      if(!far)for(const l of S)for(let k=0;k<4;k++){
       bar([x,y*k/4,s+l*(5.4-k*.6)],[x,y*(k+1)/4,s-l*(4.8-k*.6)],.59,tint)
      }
     }
    }
   }
   function trusses(){
    // The Williamsburg has a high, multiple-intersection lattice above
    // the road. The other stiffening trusses lie between the two levels.
    const a=G?start+60:M&&!far?start+152:M?L-140:W?L-135:L,b=G?end-60:M&&!far?end-133:M?R+80:W?R+85:R
    const step=far?47:near?(W?7.62:10.8):16
    const n=ceil((b-a)/step),cx=G?14.97:M?13.64:W?10.26:9.96
    const stations=[]
    for(let i=0;i<=n;i++){
     const s=mix(a,b,i/n),y=height(s)
     stations.push({s,lo:y-.52,hi:y+(W?11.61:layer-.33)*rot(s)})
    }
    for(let i=0;i<n;i++){
     const p=stations[i],q=stations[i+1]
     for(const j of S){
      const x=cx*j
      if(!far||W){
       bar([x,p.hi,p.s],[x,q.hi,q.s],W?.77:.44,edge,near)
       bar([x,p.lo,p.s],[x,q.lo,q.s],.63,dark,near)
      }
      if(!far||W||G){
       bar([x,i%2?p.lo:p.hi,p.s],[x,i%2?q.hi:q.lo,q.s],far?1.47:W?.42:.34,tint)
       if(!far)bar([x+.057*j,p.lo,p.s],[x+.057*j,p.hi,p.s],.35,tint)
       if(W&&!far){
        // Crossing webs attach to different faces of a gusset, giving
        // each web a distinct depth even when reduced to LOD ribbons.
        const outer=x+.129*j
        bar([outer,i%2?p.hi:p.lo,p.s],[outer,i%2?q.lo:q.hi,q.s],.32,edge)
        if(near&&i<n-1)for(const h of [0,1]){
         const r=stations[i+2],inner=x-(h?.197:.105)*j
         bar([inner,h?p.hi:p.lo,p.s],[inner,h?r.lo:r.hi,r.s],.22,tint)
        }
       }
      }
      if(M&&!far){
       const u=5.93*j
       bar([u,i%2?p.hi:p.lo,p.s],[u,i%2?q.lo:q.hi,q.s],.38,tint)
       if(near)bar([u-.094*j,p.lo,p.s],[u-.094*j,p.hi,p.s],.31,dark)
      }
     }
     if(W&&!far){
      bar([-cx,p.hi,p.s],[cx,p.hi,p.s],.52,tint)
      if(near)for(const j of S)bar([-cx*j,p.hi,p.s],[cx*j,q.hi,q.s],.28,tint)
     }
     if(near&&i%2===0)bar([-cx,p.lo-1.25,p.s],[cx,p.lo-1.25,p.s],.66,dark,true)
    }
   }
   function cables(){
    // Twin saddles on each side. The Williamsburg side spans stand on
    // bents, so only its central suspended span receives vertical rods.
    const rails=far?[G?16:M?13.9:10.55]:G?[15.1,18.34]:M?[5.89,13.98]:[9.53,11.38]
    const peak=top-(G?3.54:M?4.33:3.85),low=h+(G?12.62:M?9.41:13.04)
    for(const j of S)for(const rail of rails)for(const [a,b] of [[L,A],[A,B],[B,R]]){
     const main=a===A,outer=!main&&b===A
     const n=main?(far?16:near?G?116:M?60:65:32):(far?5:near?26:12)
     function cable(i){
      const t=i/n,s=mix(a,b,t),v=outer?1-t:t
      const y=main?low+(peak-low)*(1-2*t)**2:mix(peak,anchorHeight+(G?7.26:8.6),v)-(W?.91:G?10.3:13.5)*4*v*(1-v)
      return [j*rail,y,s]
     }
     let prev=cable(0)
     const color=G?0xb8b5a8:M?0x7498a7:0x9e9a90
     function ring(i){
      const [x,y,s]=cable(i),before=cable(max(0,i-1)),after=cable(min(i+1,n))
      const a=after[2]-before[2],b=after[1]-before[1],length=hypot(a,b),radius=G?.486:M?.302:.263
      const points=[]
      for(let j=0;j<8;j++){
       const c=cos(j*PI*.25)*radius,d=sin(j*PI*.25)*radius
       points.push([x+c,y+d*a/length,s-d*b/length])
      }
      return points
     }
     let last=near?ring(0):null
     // The day mesh simplifies at distance. Use the same cable stations
     // in every tier so a bridge never changes its rhythm after dusk.
     if(k.night&&rail===rails.at(-1)){
       const posts=Math.max(2,Math.round((b-a)/(G?29:24)))
       for(let h=1;h<posts;h++){
         const [x,y,s]=cable(h*n/posts)
         k.night.light(x,y+(G?.742:.474),C-s,G?0xe3efff:0xffdca7,1.18,'strand')
       }
     }
     for(let i=1;i<=n;i++){
      const cur=cable(i)
      if(near){
       const cross=ring(i)
       for(let j=0;j<8;j++){const u=(j+1)%8;quad(last[j],last[u],cross[u],cross[j],color)}
       last=cross
      }else bar(prev,cur,far?1.48:G?1.12:M?.94:.86,color)
      if(i<n&&(main||!W)&&(!far||i%2===0)){
       const [x,y,s]=cur,v=height(s)+(W?11.5:layer-.5)
       if(y>v+.24){
        bar([x,v,s],cur,far?.66:near?.126:.235,dark)
        if(near){
         block(x,y,s,G?1.17:.89,G?1.18:.91,.27,dark)
         bar([x,v,s+.22],[x,y,s+.22],.102,tint)
        }
       }
      }
      if(!far&&rail===rails.at(-1)&&i%(near?3:5)===0)block(...cur,.59,.46,.59,0xffd293,2)
      prev=cur
     }
    }
   }
   function mTower(s){
    // Fluted steel piers, arched lower struts, tapering eyelets and the
    // light blue two-tier cap with four prominent saddle housings.
    pier(s,39.75,14.45,9.38)
    for(const j of S){
     for(const x of [j*14.04,j*5.98]){
      block(x,54.08,s,2.05,90.4,4.82,tint)
      block(x,98.67,s,2.72,4.77,5.57,edge)
      if(!far){
       block(x,101.45,s,3.16,.52,5.91,dark)
       for(const l of S){
        block(x+l*.94,54,s,.23,90.2,5.15,edge)
        if(near){
         for(let i=0;i<11;i++)for(const dir of S)
          bar([x+l*1.08,10+7.8*i,s+dir*2.22],[x+l*1.08,17.8+7.8*i,s-dir*2.22],.19,dark)
        }
       }
      }
     }
     if(!far){
      for(let i=0;i<6;i++){
       const y=i<3?10+9.35*i:53+(i-3)*12.7
       for(const l of S)bar([j*14,y,s+l*1.94],[j*5.95,y+9.9,s+l*1.94],.58,edge)
      }
     }
     lamp(14*j,top,s,0xff4024,.62)
    }
    for(const y of [12,37.8,85.4,94.8])block(0,y,s,30.65,y>80?2.38:1.6,4.58,tint)
    for(const p of far?[0]:[-2.48,2.48]){
     arc(s+p,0,28,65,18.9,1.74,edge)
     if(!far){
      arc(s+p,0,28,28.4,8.67,1.07,edge)
      for(let n=0;n<14;n++){
       const x=n*2-14,v=65+18.9*sqrt(max(0,1-(x/14)**2))
       bar([x,v,s+p],[x,84,s+p],.47,tint)
       for(const j of S)bar([x,90+3*j,s+p],[x+2,90-3*j,s+p],.43,edge)
      }
     }
    }
   }
   function gTower(s){
    // The unclad towers are built as four openwork bents. Keep a clear
    // lower archway between the decks and the first upper cross girder.
    const decks=height(s),levels=[5.8,23,42,decks-2,decks+23,111,134,156,177.5]
    function leg(y,j,p){return [j*(22.96-4.7*y/top),y,s+p*(10.8-5.93*y/top)]}
    for(const j of S){
     const x=j*22.65
     block(x,1,s,11.3,10.6,25.9,stone,1)
     for(const p of S){
      if(far)bar(leg(5,j,p),leg(top,j,p),3.04,tint,true)
      for(let i=1;i<levels.length;i++){
       const a=levels[i-1],b=levels[i],v=leg(a,j,p),u=leg(b,j,p)
       if(!far){
        for(const l of S){
         bar([v[0]+l*2.3,a,v[2]],[u[0]+l*2.3,b,u[2]],1.18,edge,true)
         if(near)for(let n=0;n<4;n++){
          const h=mix(a,b,n/4),H=mix(a,b,(n+1)/4),P=leg(h,j,p),R=leg(H,j,p)
          bar([P[0]+l*2.26,h,P[2]],[R[0]-l*2.26,H,R[2]],.29,dark)
         }
        }
        bar(v,leg(a,j,-p),1.04,tint)
       }
       bar(v,leg(b,j,-p),far?1.96:1.16,tint,near)
       if(i!==4){
        if(!far||p===1)bar(v,leg(b,-j,p),far?1.52:1.25,tint,near)
        if(!far&&j===1){
         bar(u,leg(b,-j,p),1.38,edge,near)
         if(near){
          const w=u[0],z=u[2]
          bar([-w,b-3.28,z],[w,b-3.28,z],.48,tint)
          for(let n=0;n<14;n++)bar([mix(-w,w,n/14),b-(n%2?0:3.2),z],[mix(-w,w,(n+1)/14),b-(n%2?3.2:0),z],.38,edge)
         }
        }
       }
      }
     }
     block(j*17.58,180.08,s,7.45,6.81,12.8,tint)
     block(j*17.58,183.73,s,7.8,.8,13.8,edge)
     lamp(j*17.6,184.71,s,0xfd3322,.89)
    }
    for(const p of S){
     const z=s+p*7.86
     arc(z,0,36,decks+15,12,1.53,edge)
     if(!far)arc(s+p*9.01,0,36,43,16.4,1.58,tint)
     bar([-18,181,s+p*4.91],[18,181,s+p*4.91],2.46,edge,near)
    }
   }

   function wTower(s){
    // Each tower has an outspread, longitudinally braced footprint and
    // a pair of green-patina saddle covers above the deep lattice girder.
    pier(s,39.5,22.1,7.32)
    const stations=[7,23,39,55,70,88.2]
    for(const j of S){
     for(const l of S){
      const p=i=>[j*(i<2?12.8:10.7),stations[i],s+l*(9.72-1.09*i)]
      for(let i=0;i<5;i++){
       const v=p(i),e=p(i+1)
       if(far)bar(v,e,2.4,tint,true)
       else{
        bar(v,e,1.63,tint,true)
        if(near)bar([v[0]+j*.84,v[1],v[2]],[e[0]+j*.84,e[1],e[2]],.23,edge)
       }
       bar(v,[e[0],e[1],2*s-e[2]],far?1.15:.78,edge,near)
       if(i!==2){
        bar(v,[-e[0],e[1],e[2]],.9,edge,near)
        if(!far&&j===1)bar(e,[-e[0],e[1],e[2]],.88,tint,near)
       }
      }
     }
     block(j*10.7,89.13,s,5.11,3.94,10.98,tint)
     block(j*10.7,92.04,s,5.8,2.55,11.78,0x729189)
     block(j*10.7,93.96,s,4.32,1.28,9.04,0x53786f)
     lamp(j*10.7,94.97,s,0xff4121,.66)
    }
    block(0,89.8,s,24,3.66,9.29,0x77948a)
    block(0,92.17,s,26.8,1.08,10.01,0x526b63)
   }
   function cantilever(){
    // Ed Koch Queensboro. Five contiguous through trusses with two steel
    // cantilever arms over each channel and a shorter fixed island span.
    for(const [i,s] of key.entries()){
     if(!i||i===5)continue
     const y=height(s),t=top-(i===1||i===4?4.75:0)
     for(const j of S){
      const x=j*10.26
      block(x,(y-4.28)/2,s,10.07,y+2.21,11.76,stone,1)
      if(!far){
       for(const a of [3,y*.49,y-1.66])block(x,a,s,10.95,1.24,12.36,lip,1)
       for(const l of S)arc(s+l*5.25,0,13.26,y-15,9.11,2.98,stone)
      }
      for(const p of S)bar([x,y-2,s+5*p],[x,t-4.92,s+2.85*p],far?1.83:1.22,tint,!far)
      if(!far)for(let j=0;j<5;j++){
       const a=mix(y,t-4.9,j/5),b=mix(y,t-4.9,(j+1)/5)
       for(const l of S)bar([x,a,s+l*4],[x,b,s-l*4],.5,dark)
      }
      block(x,t-4.25,s,3.52,2.28,7.25,edge)
      for(const p of S){
       block(x,t-2.45,s+2.16*p,1.32,3.36,1.32,dark)
       if(!far)block(x,t-.51,s+2.16*p,1.81,.74,1.81,edge)
      }
      lamp(x,t+.4,s,0xff7235,.74)
     }
     for(const z of far?[s]:[s-2.95,s+2.95]){
      for(let j=0;j<3;j++){
       const a=mix(y+14,t-6,j/3),b=mix(y+14,t-6,(j+1)/3)
       for(const l of S)bar([10*l,a,z],[-10*l,b,z],.71,tint)
       bar([-10,b,z],[10,b,z],1.22,edge,near)
      }
      if(!far)arc(z,0,20,y+11.8,5,1.29,edge)
     }
    }
    for(let i=0;i<5;i++){
     const a=key[i],b=key[i+1],n=ceil((b-a)/(far?31:near?7.7:13.1))
     function levels(j){
      const f=j/n,s=mix(a,b,f),y=height(s),low=y-2.35
      const r=i===0?f:i===4?1-f:abs(f*2-1)
      const t=top-5.14-(i===0||i===1&&f<.5||i===3&&f>.5||i===4?4.75:0)
      const high=mix(y+(i===2?25:12.3),t,r**1.68)
      return {s,low,high,y}
     }
     for(let j=0;j<n;j++){
      const p=levels(j),q=levels(j+1)
      for(const side of S){
       const x=side*10.25
       bar([x,p.high,p.s],[x,q.high,q.s],far?2.3:1.35,edge,near)
       bar([x,p.low,p.s],[x,q.low,q.s],1.25,dark,near)
       bar([x,j%2?p.high:p.low,p.s],[x,j%2?q.low:q.high,q.s],far?1.44:.94,tint,near)
       if(!far){
        bar([x-.161*side,p.high,p.s],[x-.161*side,p.low,p.s],.54,tint)
        if(near){
         const m=(p.high+p.low)/2,M=(q.high+q.low)/2
         const u=x+.168*side
         bar([u,m,p.s],[u,M,q.s],.38,edge)
         bar([x-.057*side,j%2?p.low:p.high,p.s],[x-.057*side,M,q.s],.36,tint)
         bar([x,m,p.s],[x,j%2?q.high:q.low,q.s],.36,tint)
         bar([x,p.high,p.s],[-x,q.high,q.s],.51,tint)
        }
       }
      }
      if(!far||j%2===0)bar([-10.25,p.high,p.s],[10.25,p.high,p.s],.87,tint,near)
     }
    }
   }
   function gateway(){
    // Carrère & Hastings entrance at the Bowery. The central vault opens
    // onto the lower road. The outboard colonnades curve back to the curb.
    const s=start+44,y=height(s)
    for(const j of S){
     block(j*7.52,y+7.4,s,4.06,16.9,9.04,lip,1)
     block(j*7.52,y+.65,s,4.29,3.46,9.89,stone,1)
     block(j*7.52,y+11.85,s,4.58,.78,9.6,stone,1)
     if(!far){
      for(const x of [6.44,8.56]){
       block(j*x,y+6.77,s-4.75,.96,9.37,1.23,0xd4c8af,1)
       block(j*x,y+11.56,s-4.82,1.26,.92,1.65,stone,1)
      }
      if(near)for(let n=0;n<15;n++)block(j*7.52,y+2.63+n*.82,s,4.12,.079,9.19,stone,1)
      let prev
      for(let i=0;i<=9;i++){
       const a=i*PI/21,x=j*(19.65+21.7*sin(a)),z=s-(1-cos(a))*23.6
       block(x,y+5.32,z,1.03,10.86,1.32,0xc9bfae,1)
       block(x,y+.82,z,1.83,1.95,2.12,stone,1)
       if(prev){
        bar(prev,[x,y+11.26,z],1.66,lip,true,1)
        bar([prev[0],y+12.34,prev[2]],[x,y+12.34,z],.43,stone,true,1)
       }
       prev=[x,y+11.26,z]
      }
     }
    }
    block(0,y+14.9,s,19.61,4.68,9.04,lip,1)
    block(0,y+14.94,s,20.32,.84,10.92,stone,1)
    block(0,y+17.43,s,21.2,.68,11.28,0xd3c9b7,1)
    for(const j of S)arc(s+4.64*j,0,11.83,y+6.72,5.88,1.01,0xd7c9b0)
    if(!far)for(let i=0;i<18;i++){
     const u=PI*i/18,v=PI*(i+1)/18
     const x=5.49*cos(u),X=5.49*cos(v),a=y+6.72+5.49*sin(u),b=y+6.72+5.49*sin(v)
     quad([x,a,s-4.52],[x,a,s+4.52],[X,b,s+4.52],[X,b,s-4.52],stone,1)
     for(const j of S){
      const z=s+j*4.52
      quad([x,a,z],[X,b,z],[X,y+12.56,z],[x,y+12.56,z],lip,1)
     }
    }
   }
   k.group(b.x,0,b.z,b.ry,()=>{
    const stage=M&&k.phases?k.phases:((...steps)=>steps.forEach(f=>f()))
    stage(supports,deck)
    if(Q)stage(cantilever)
    else{
     stage(trusses)
     if(!enhanced?.suspension)stage(cables)
     for(const s of [A,B])stage(function bridgeTower(){
      if(G)gTower(s)
      else if(M){if(!enhanced?.tower)mTower(s)}
      else wTower(s)
     })
     if(M&&!enhanced?.gateway)stage(gateway)
    }
    stage(function bridgeSeal(){
     for(const s of [A,B])for(const j of S)lamp(j*w,height(s)-1.71,s,0xff321f,.76,'strand')
     for(const j of S)lamp(j*w,height(midpoint)-1.68,midpoint,0x43eb97,.83,'strand')
     seal()
    })
    if(enhanced?.build)stage(function manhattanDetail(){
     enhanced.build(k,b,lod,{...d,A,B,L,R,C,midpoint,anchorHeight,y0,y1,stationList,height,surface,approach,stage,
        floodSteel:k.night?.wash?floodSteel:null})
    })
   })
  }
  registry[name]={bins:[],absoluteY:true,lon:d.ll[0],lat:d.ll[1],north:corridors[name][2],
   w:M?(window.ManhattanBridge?.gateway?94:85):d.w*2+14,depth:end-start,h:top,phased:M,phaseMid:M,phaseFar:M,build,walk,rainDeck,block:blockFoot,approach,mid:C}
  if(M&&window.ManhattanBridge?.access){
   const site=registry[name]
   site.init=(k,b)=>{
     const at=s=>k.height?.(b.x+(C-s)*sin(b.ry),b.z+(C-s)*cos(b.ry))||0
     y0=max(0,min(anchorHeight-1,at(start)))+.08
     // The Brooklyn horizon carries the second terrain mesh. It rises
     // to 13.048 m below the end sill beyond the local elevation tiles.
     y1=max(13.237,min(anchorHeight-1,at(end))+.08)
   }
   ManhattanBridge.access(site,{...d,A,B,L,R,C,height,surface})
  }
 }
})()
