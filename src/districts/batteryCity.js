// Brookfield Place, North Cove and the Winter Garden. See research/batteryCity.md.
// X runs east, Z south in the rotated marina survey. Metres.
;(()=>{
const {sin,cos,atan2,hypot,sqrt,abs,PI,floor,ceil,round,max,min}=Math,H=PI/2,S=[-1,1],tau=2*PI
const X=-460.48992557531784,Z=1578.5373999995102,A=.40657643578204494,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C],local=(x,z)=>[(x-X)*C-(z-Z)*D,(x-X)*D+(z-Z)*C]
const W=.343,WX=24.57,WZ=-44.81,wc=cos(W),ws=sin(W)
const foyer=(u,v)=>[WX+u*wc-v*ws,WZ+u*ws+v*wc]
const hall=(x,z)=>[(x-WX)*wc+(z-WZ)*ws,(z-WZ)*wc-(x-WX)*ws]
const L=window.Landmarks||={}
for(let [id,label,bins,h,j] of [
 ['batteryCity','Winter Garden',[1087217],39,0],
 ['northCove','North Cove Marina',[],33,1],
 ['libertyPlaza','Brookfield Place · Liberty',[1000057,1795028,1000058],199,2],
 ['veseyPlaza','Brookfield Place · Vesey',[1000059,1000060,1085502],226,3]
]){
 let def=L[id]={label,bins:bins.map(String),h,north:9.3,absoluteY:true,combine:true,build(k,b,lod=0){build(k,b,lod,j)}}
 if(j<2)Object.assign(def,{lon:-74.016,lat:40.7129,w:j?325:250,depth:j?246:145})
 if(j===2)def.ignoreBins=['1795028']
 // Leave the bronze canopy, stays and existing restaurant sign intact.
 if(j===3)def.init=function(k,b){window.CityDoorCut?.(k,b,this,[{id:1000059,h:3.737,head:3.165,trim:0x322926,fascia:false}])}
 if(!j)Object.assign(def,{ignoreBins:bins.map(String),init(k,b){setup(k,b,def)}})
}

const grade=4.05,datum=grade+.069,rise=4.34,lo=30.8
const shore=[[-148.89,-81],[-148.5,-60.6],[-147.2,-6.2],[-147,4.9],[-146,5.9],[-144,6],[-142.6,5],[-142.4,4.3],[-144.2,-54.7],[-86.7,-52.9],[-54.8,-51.9],[-35.8,-51.3],[-36.3,-16.6],[-42.1,-7.7],[-46.1,1.3],[-46.9,4.4],[-48.7,12.3],[-49,24.2],[-47.1,35.9],[-43.1,46.6],[-37.5,56.1],[-38.8,89.9],[-140.3,85.4],[-141.5,36.2],[-142.5,29.5],[-143.6,29.2],[-145.3,29.6],[-146.5,31.3],[-145.8,89.7],[-145.5,108]]
const walk=[...shore.slice(1,-1),[-145.55,104.89],[-12.04,105],[14.88,96.6],[14.88,69.64],[20,70.11],[19,9],[30,7],[30,-56],[36,-65],[4,-76.38],[-62.6,-99.917],[-94.9,-104.4],[-148.68,-85.5]]
const tables=[]
for(let z of [-5.86,2.5,10.77,19.05,27.33])for(let x of [-7.6,-13.52])tables.push([x,z])
for(let x=-78;x< -32;x+=7.8)tables.push([x,-67.47+(x+78)*.104])
const boxes=[[-14.1,42.3,17.3,4.7],[-11.64,55.96,21,4.704],[-92,96.21,40.832,4.45],[-59.11,-81,21.88,4.18]]
const palms=[]
for(let s of S)for(let v of [6.14,10.31])for(let u of [6.03,11.492,16.954,22.416])palms.push([u,s*v])
const pass=(x,z)=>CityGeo.contains(walk,x,z)
const seatRadius=15.39
function at(u,v){
  const s=u-lo
  if(s<=0)return 0
  if(u<60)return min(1,hypot(s,v)/seatRadius<1?0:(hypot(s,v)-seatRadius)/11.9)*rise
  if(u<65)return rise
  return max(0,(76.9-u)/11.9)*rise
}
function setup(k,b,def){
 const source=b.members['1087217']?.map(p=>local(...p))||[]
 def.walk=(x,z)=>{
   if(x< -150||x>122||z< -106||z>106)return null
   let [u,v]=hall(x,z)
   if(u>=-.05&&u<=100.59&&v>=-15.89&&v<=15.89)return datum+at(u,v)
   if(pass(x,z)||CityGeo.contains(source,x,z))return datum
   return null
 }
 def.block=(x,z)=>{
   if(x< -151||x>123||z< -107||z>108)return false
   let [u,v]=hall(x,z)
   if(CityGeo.contains(source,x,z)||u>=-.25&&u<100.88&&abs(v)<14.46){
     if(u< -1||u>100.62)return false
     if(u<.464)return abs(v)>2.53
     if(u<58){
       if(abs(v)>14.46)return true
       if(u<26&&palms.some(([a,b])=>hypot(u-a,v-b)<.969))return true
       if(u>27&&abs(v)>13.08)return true
     }else if(u<64.92)return abs(v)>(u>63.36?2.408:12.87)
     else if(u<79.57)return abs(v)>5.34
     else if(u<98.54){
       if(abs(v)>8.54)return true
       for(let s of S)if(hypot(u-88.55,v-s*5.86)<1.35)return true
     }else return abs(v)>2.367
     return false
   }
   if(abs(x+53.256)<4.58&&abs(z-96.124)<2.68)return true
   if(tables.some(([a,b])=>abs(x-a)<1.042&&abs(z-b)<.612)||boxes.some(([a,b,w,d])=>abs(x-a)<w*.501&&abs(z-b)<d*.501))return true
   for(let n=1;n<shore.length;n++)if(CityGeo.closest(shore[n-1],shore[n],x,z)[2]<.168)return true
   return false
 }
}
L.batteryCity.maskTree=(x,z)=>{
 let [a,b]=local(x,z)
 return pass(a,b)&&a> -39&&b>-65&&b<31||boxes.some(([u,v,w,d])=>abs(a-u)<w*.58&&abs(b-v)<d*.58)
}
const pewter=0x64635e,cream=0xf2e5cb,white=0xfff9eb,blush=0xd0b29f,wine=0x915744,red=0xb23c31,pink=0xb88775,mahogany=0x653b32,
 teal=0x27584e,copper=0x71998b,blue=0x214863,iron=0x333a41,slate=0x4e5257,ink=0x141c21,
 gold=0xba9864,brass=0xcfa85e,glass=0x466171,stone=0xb6ab99,silver=0xb9bbbd,steel=0x868889,dark=0x222425
const directory=['BROOKFIELD PLACE','WINTER GARDEN','NORTH COVE','WATERFRONT PLAZA','HUDSON EATS','LE DISTRICT','GUCCI','J.CREW','LULULEMON','THEORY','LOUIS VUITTON','OMEGA','BOTTEGA VENETA','FERRAGAMO','ZEGNA','MADEWELL','WEST STREET','WATERFRONT  ↑','CENTRAL STAIRS','SANT AMBROEUS','AMERICAN EXPRESS','P.J. CLARKE’S','PARM','NAYA','STARBUCKS','200 LIBERTY STREET','225 LIBERTY STREET','200 VESEY STREET','250 VESEY STREET','NORTH COVE SAILING','300 VESEY STREET','HUTCH & WALDO','MARINA OFFICE','FERRY  →','LIBERTY STREET','BROOKFIELD','THE WINTER GARDEN','NEW YORK','WELCOME','NORTH COVE MARINA']
function supplies(k){
 const {T}=k
 const tile=k.tex(1024,512,c=>{
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<directory.length;i++){
      const x=i%4*256,y=floor(i/4)*51,t=directory[i]
      c.fillStyle=[1,4,6,11,15,24].includes(i)?'#ebe1cc':i===19?'#8a463e':i===29?'#1e4a6a':'#172022'
      c.fillRect(x,y,256,51)
      c.fillStyle=[1,4,6,11,15,24].includes(i)?'#312c24':'#fff7e6'
      c.font=[5,9,10,12,13,19].includes(i)?'33px Georgia':'bold 29px Arial'
      c.save();c.translate(x+128,y+25);c.scale(218/c.measureText(t).width,.932);c.fillText(t,0,2);c.restore()
    }
 })
 const sign=new T.MeshBasicMaterial({map:tile,toneMapped:false}),light=new T.MeshBasicMaterial({color:0xfff2ca})
 k.night?.tint(sign,'sign',.76)
 k.night?.tint(light,'lantern',.943)
 const clear=new T.MeshStandardMaterial({color:0x8bb1bd,roughness:.17,transparent:true,opacity:.217,depthWrite:false,side:T.DoubleSide})
 clear.forceSinglePass=true
 for(let m of [sign,light,clear])m.userData.noShadow=true
 const marble=k.finish('limestone').clone()
 marble.color.setHex(0xdbbead);marble.roughness=.58
 const darkMarble=k.finish('ashlar').clone()
 darkMarble.color.setHex(0x855046);darkMarble.roughness=.564
 const leaf=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 // Clad slabs share a window program with the verdigris crowns. All
 // high bits are constant across a face. Only the metre grid interpolates.
 const wall=new T.MeshStandardMaterial({color:0xa69b94,roughness:.55,side:T.DoubleSide})
 const reflectSite=!!(window.CityTradeGlass&&k.roofField?.tex&&!k.eco)
 wall.customProgramCacheKey=()=>'Brookfield north cove 3/'+Number(reflectSite)
 wall.onBeforeCompile=s=>{
  let vary='varying vec3 bpX,bpN; varying vec2 bpUV; flat varying vec2 bpUnit;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  bpX=(modelMatrix*vec4(position,1.)).xyz;
  bpN=mat3(modelMatrix)*normal;
  bpUnit=floor(uv/128.);
  bpUV=uv-128.*bpUnit;
  `)
  if(reflectSite){
    s.uniforms.mirrorGrid={value:k.roofField.grid}
    s.uniforms.mirrorRoofs={value:k.roofField.tex}
    vary+=`
      #define TRADE_SHAFT
      uniform sampler2D mirrorRoofs;
      uniform vec4 mirrorGrid;
      ${window.CityTradeGlass}
    `
  }
  s.fragmentShader=vary+`
    // Mean coverage of a repeating band under this pixel. Supersampling
    // thin inter-floor joints in this way avoids a moving moire from the ferry.
    vec2 bpBand(vec2 p,vec2 w,vec2 d){
      vec2 a=p-.5+.5*(w-d),b=a+d;
      return clamp(((floor(b)-floor(a))*w+min(fract(b),w)-min(fract(a),w))/d,0.,1.);
    }
    float bpNoise(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.10317,.10893,.09413));
      a+=dot(a,a.zyx+31.31);
      return fract((a.x+a.y)*a.z);
    }
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    vec2 d=max(fwidth(bpUV),.0004);
    vec2 f=fract(bpUV);
    vec3 N=normalize(bpN),E=normalize(cameraPosition-bpX);
    if(dot(N,E)<0.)N=-N;
    vec3 R=reflect(-E,N);
    float grazing=1.-abs(dot(N,E));
    float fresnel=grazing*grazing*(.12+.88*grazing*grazing);
    float crisp=1.-smoothstep(.25,1.18,max(d.x,d.y));
    float soft=1.-smoothstep(.05,.42,max(d.x,d.y));

    if(bpUnit.x>30.){
      // Laid copper. Transverse laps break joint from one pan to the
      // next. Standing seams run up the true slope, including the dome.
      vec2 q=bpUV+vec2(0.,.54*mod(floor(bpUV.x),2.));
      float strip=bpNoise(vec2(floor(q.x),bpUnit.x));
      float plate=bpNoise(floor(q)+bpUnit.x);
      vec2 seam=1.-bpBand(q,vec2(.946,.977),d);
      vec2 edge=1.-bpBand(q-vec2(.039,.018),vec2(.969,.99),d);
      float streak=bpNoise(vec2(floor(q.x*13.),3.));
      vec3 oxide=mix(vec3(.118,.373,.341),vec3(.417,.729,.576),
                     .42+.57*crisp*(strip-.5)+.31*crisp*(plate-.5)+.18*soft*(streak-.5));
      float footing=smoothstep(.0,.385,bpUV.y+.012*streak);
      vec3 base=outgoingLight*oxide*(.71+.29*footing);
      base*=1.-.494*seam.x-.249*seam.y+.221*edge.x+.152*edge.y;
      vec3 shine=vec3(.034,.062,.071)*fresnel*(.62+strip*crisp*.53);
      #ifdef CITY_INTERIOR
        shine=nxOutside(shine);
      #endif
      outgoingLight=base+shine;
    }else{
      float upper=step(18.,bpUnit.x);
      float podium=step(7.,bpUnit.x)*(1.-upper);
      float lot=bpUnit.x-18.*upper;
      float high=smoothstep(24.,108.,bpX.y);
      float elevation=floor(N.x*4.+.5)*17.+floor(N.z*4.+.5)*113.;
      vec2 cell=bpUV+vec2(elevation,bpUnit.y);
      vec2 bay=floor(cell);
      float rand=bpNoise(bay+lot);
      float course=bpNoise(vec2(bay.y,lot));
      float bank=bpNoise(vec2(floor((bay.x+floor(4.*course))/5.),bay.y)+lot);
      // Increase the width of the glazed bands in stages up the shaft.
      // The last two floors sit behind a dark mechanical screen.
      vec2 span=mix(vec2(.835,.654),vec2(.944,.727),high);
      span+=vec2(.026,.14)*upper-vec2(.018,.056)*podium;
      vec2 hole=bpBand(bpUV,span,d);
      vec2 joint=bpBand(bpUV,min(vec2(.999),span+vec2(.035,.043)),d);
      vec2 gasket=bpBand(bpUV,span-vec2(.038,.032),d);
      vec2 split=bpBand(bpUV,vec2(.029,.014),d);
      float glass=hole.x*hole.y;
      float reveal=joint.x*joint.y-glass;
      float frame=glass-gasket.x*gasket.y;
      float bar=max(split.x,.74*split.y);
      vec2 slab=1.-bpBand(bpUV+.5,vec2(.981,.982),d);
      float coping=bpBand(bpUV+vec2(0.,.5-.5*span.y-.037),vec2(.0,.033),d).y;
      float upperTrim=bpBand(bpUV+vec2(.0,-.5*span.y-.023),vec2(.0,.052),d).y;
      vec3 stone=outgoingLight*(.824+.108*(course-.5)+.118*crisp*(rand-.5));
      stone*=1.-.22*max(slab.x,slab.y)-.58*reveal+.29*coping-.183*upperTrim;
      stone*=mix(1.,.43,upper);
      vec2 panel=fract(vec2(2.,1.)*bpUV)-.5;
      R.y+=.007*(course-.5)+crisp*(.0097*(rand-.5)+.043*panel.y*panel.y*panel.y);
      R.xz+=vec2(N.z,-N.x)*(.003*(bank-.5)+.054*soft*panel.x*panel.x*panel.x);
      vec3 air=mix(vec3(.598,.675,.701),vec3(.07,.193,.34),smoothstep(-.04,.77,R.y));
      #ifdef TRADE_SHAFT
        // The roof raster records the entire podium at the highest
        // elevation of the lot. Start beyond the setbacks on upper floors.
        float clearLot=(1.-podium)*(14.+8.*upper);
        vec3 vista=tradeVista(bpX,N,R,air,max(d.x*2.5,d.y*4.),clearLot);
      #else
        vec3 vista=mix(vec3(.136,.161,.171),air,smoothstep(-.15,.13,R.y));
      #endif
      float blindTop=clamp(.985-.754*step(.746,bank)*bank-.157*(rand-.5),.19,1.08);
      float blind=crisp*smoothstep(blindTop-d.y*.49,blindTop+d.y*.49,f.y);
      float slats=bpBand(vec2(0.,f.y*21.),vec2(0.,.231),vec2(1.,21.)*d).y;
      float frameLight=clamp(.22+.09*(bank-.5)*crisp+.04*(rand-.5)*soft+.44*fresnel,.14,.72);
      vec3 backing=mix(vec3(.009,.018,.023),vec3(.123,.122,.107)*(.96-.3*slats),.73*blind);
      vec3 pane=backing+vista*vec3(.858,.979,1.042)*frameLight;
      pane*=1.-.24*upper;
      float grille=bpBand(vec2(.0,bpUV.y*11.),vec2(0.,.247),vec2(1.,11.)*d).y;
      pane*=1.-upper*grille*.51;
      #ifdef CITY_INTERIOR
        if(nxCycle.y>.0||nxCycle.x>.0){
          vec3 lamps=nxTenancy(cell,lot+8.,1.,d);
          float strip=bpBand(bpUV-vec2(.0,.219),vec2(.0,.139),d).y;
          float access=(.55+.475*strip-.264*blind)*(1.-.876*upper);
          pane=nxOutside(pane)+lamps*access;
        }
      #endif
      float bars=max(.586*bar,.619*frame);
      pane=pane*(1.-bars)+outgoingLight*vec3(.074,.077,.082)*bars;
      outgoingLight=mix(stone,pane,glass);
    }
   }
   #include <opaque_fragment>
  `)
  k.night?.emission(s)
 }
 return {sign,clear,light,marble,darkMarble,wall,leaf}
}
function build(k,b,lod,j){
 const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 const m=far?{}:(k.shared.bpc||=supplies(k))
 const rock=k.finish('limestone'),ash=k.finish('ashlar'),pane=k.finish('glass'),shop=k.finish('shopglass')
 const memo=new Map(),M=new T.Matrix4(),V=new T.Vector3(),plane=new T.PlaneGeometry(),rng=k.rng(71368+j)
 const thick=new T.IcosahedronGeometry(1,0)
 const ball=(x,y,z,a,d,c,t)=>k.add(thick,t,M.makeScale(a,d,c).setPosition(x,y,z))
 function text(i,x,y,z,w,h,a=0){
   if(far)return
   let g=memo.get(i)
   if(!g){
     g=plane.clone()
     let uv=g.attributes.uv
     for(let q=0;q<4;q++)uv.setXY(q,(i%4*256+2+uv.getX(q)*252)/1024,1-(floor(i/4)*51+2+(1-uv.getY(q))*47)/512)
     memo.set(i,g)
   }
   k.add(g,m.sign,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 // Railings share a reduced cross-section.
 const slat=new T.BoxGeometry()
 slat.setIndex([...slat.index.array.slice(0,12),...slat.index.array.slice(24,36)])
 const upright=(x,y,z,w,h,d,c,a=0)=>k.add(slat,c,M.makeRotationY(a).scale(V.set(w,h,d)).setPosition(x,y,z))
 const col=(x,z,y,Y,r,c,n=7)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 const geom=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',points);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,material,U=1,V=1,col=0,row=0){
   points.array.set([...a,...b,...c,...d])
   const w=hypot(a[0]-b[0],a[2]-b[2]),h=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])
   uv.array.set([col,row,col+w/U,row,col+w/U,row+h/V,col,row+h/V])
   geom.computeVertexNormals()
   k.add(geom,material)
 }

 const line=(a,b,r,h,c)=>{
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,z)
   B((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,hypot(l,y),h,r,c,-atan2(z,x),0,atan2(y,l))
 }
 function plate(p,y,c,offset=0){
   let tri=T.ShapeUtils.triangulateShape(p.map(([u,v])=>new T.Vector2(u,v)),[])
   const q=i=>[p[i][0],y+offset,p[i][1]]
   for(let [a,b,d] of tri)face(q(a),q(d),q(b),q(b),c)
 }
 const solid=(x,z,y,h,r,d,c,n=12)=>{
   const ix=r+'|'+d+'|'+n
   let g=memo.get(ix)
   if(!g)memo.set(ix,g=new T.CylinderGeometry(d,r,1,n))
   k.add(g,c,M.makeScale(1,h,1).setPosition(x,y+h/2,z),tau*r,h)
 }
 const poly=id=>b.members[id]?.map(q=>local(...q))||[]
 const brown=far?stone:m.marble,redstone=far?wine:m.darkMarble
 const sail=far?glass:m.clear
 G(X,0,Z,A,()=>{
    if(j===0)G(WX,datum,WZ,-W,garden)
    if(j===1)harbor()
    if(j>1)offices()
 })
 function palm(u,v){
   const n=fine?17:near?12:8
   const h=10.4+rng()*1.2,curve=(rng()-.5)*.75,offset=(rng()-.5)*.86
   G(u,0,v,rng()*tau,()=>{
     col(0,0,.006,.216,1.017,redstone,near?16:8)
     solid(0,0,.216,.083,.949,.949,brass)
     col(0,0,.286,.326,.796,mahogany)
     for(let j=0;j<(near?4:1);j++){
       const t=j/(near?4:1),s=(j+1)/(near?4:1)
       R(curve*t*t,h*t,offset*t*t,curve*s*s,h*s,offset*s*s,.224-.06*t,j%2?0x795643:0x604339,7)
       if(fine)for(let i=0;i<2;i++){
         const w=t+i*.125
         B(curve*w*w,h*w+.473,offset*w*w,.357,.054,.35,0x957858,w*5.2)
       }
     }
     ball(curve,h-.114,offset,.538,.949,.468,0x665334)
     G(curve,h,offset,rng(),()=>{
       for(let j=0;j<n;j++){
         const a=j*2.399963,up=(j/n)*2.413-.773
         const l=(2.354+rng()*.647)*cos(max(0,up)*.571)
         const unit=(r,y,q=0)=>[r*cos(a)-q*sin(a),y,r*sin(a)+q*cos(a)]
         const base=unit(l*.489,up*.712+.714)
         line([0,0,0],base,.091,.073,0x686334)
         const q=fine?8:near?5:3
         const t=[0x49652d,0x54753a,0x547538,0x2e5d37,0x5a792b][(j+floor(rng()*4))%5]
         if(!near){face(base,unit(l*.841,up,-.718),unit(l,up),unit(l*.841,up,.718),t);continue}
         const colors=new T.BufferAttribute(new Float32Array(12),3)
         const c=new T.Color(t)
         geom.setAttribute('color',colors)
         for(let f=0;f<q;f++){
           const w=(f+.5)/q-.5,side=sin(w*2.91)*1.143
           const reach=l*(1.09-w*w*.842),y=up+.219-.888*abs(w)-rng()*.325
           const d=1.05*cos(w*2.1)/q
           const p=unit(reach,y-.142,side)
           const root=unit(l*.538,up*.69+.616,side*.315)
           for(let i=0;i<4;i++){
             let mult=[.525,.96,1.03,.688][i]
             colors.setXYZ(i,c.r*mult,c.g*mult,c.b*mult)
           }
           for(let s of S)face(root,unit(l*.767,up*.824+.273,side*.729+s*d),unit(reach*.925,y+.181,side+s*d*.341),p,m.leaf)
         }
         geom.deleteAttribute('color')
       }
     })
   })
 }
 function garden(){
   const width=14.08,g=width,riseY=18.946,r=13.854
   const U=63.72,ss=near?11:far?4:8,N=near?24:far?8:16
   // Arch trusses over the hall. High and low curved chords share hangers.
   const arc=(x,a,xr=0)=>[x,riseY+(r+xr)*sin(a),(g+xr)*cos(a)]
   for(let j=0;j<N;j++){
     const a=j*PI/N,d=(j+1)*PI/N
     face(arc(0,a),arc(U,a),arc(U,d),arc(0,d),sail)
     if(far)continue
     line(arc(0,a),arc(U,a),.102,.12,silver)
     if(near)for(let i=0;i<ss;i++){
       const s=U*i/ss,t=U*(i+1)/ss
       if(fine){
         line(arc(s+(t-s)*.5,a),arc(s+(t-s)*.5,d),.047,.062,white)
         if(j%3===1)line(arc(s,a,-.113),arc(t,d,-.113),.048,.046,silver)
       }
     }
   }
   for(let v of S){
      B(U/2,10.077,v*15.47,U,20.235,2.64,far?blush:ash)
      B(U/2,19.315,v*15.167,U+.047,.41,2.29,white)
      if(far)continue
      for(let j=0;j<=ss;j++){
        const x=U/ss*j
        col(x,v*13.476,0,riseY,.312,white,10)
        col(x,v*13.476,.003,.583,.478,brown)
        col(x,v*13.476,riseY-.494,riseY,.487,silver)
        if(near)for(let h of [.674,6.014,12.564,17.416])col(x,v*13.476,h,h+.197,.394,white)
      }
   }
   if(!far)for(let j=0;j<=ss;j++){
     const u=U*j/ss
     for(let i=0;i<N;i++){
       const a=i*PI/N,d=(i+1)*PI/N
       line(arc(u,a),arc(u,d),.248,.221,white)
       if(!near)continue
       const s=arc(u,a,-.947),t=arc(u,d,-.947)
       line(s,t,.123,.141,white)
       line(s,arc(u,(a+d)*.5),.088,.084,silver)
       line(arc(u,(a+d)*.5),t,.088,.084,silver)
     }
   }
   for(let x of [0,U])G(x,0,0,x===0?-H:H,()=>{
      if(!far){
        const lift=x?rise:0
        for(let s of S)P(s*(g+2.62)/2,1.914+lift,0,g-2.62,4.023,sail)
        P(0,11.352+lift*.5,0,g*2,riseY-3.718-lift,sail)
        for(let i=0;i<N;i++){
          const a=i*PI/N,d=(i+1)*PI/N
          const top=t=>[g*cos(t),riseY+r*sin(t),0]
          face([0,riseY,0],top(a),top(d),[0,riseY,0],sail)
          if(i%2===0)line([0,riseY,0],top(a),.117,.129,white)
        }
        for(let s of S){
          B(s*2.554,1.94+lift,.027,.139,3.911,.327,silver)
          for(let i=1;i<=5;i++)B(g*i*s/5,riseY*.5,.041,.119,riseY,.165,white)
        }
        for(let j=1;j<=5;j++)if(!x||j>2)B(0,riseY*j/5,.043,g*2,.16,.178,white)
        if(near){
          for(let i=1;i<5;i++){
            const a=PI*i/10
            B(0,riseY+r*sin(a),.011,g*2*cos(a),.078,.118,white)
          }
          for(let s of S)for(let t of S)for(let n=0;n<3;n++){
            const q=t*(4.242+3.521*n)
            B(q,lift+1.867,.069*s,.071,3.679,.171,silver)
            B(q,lift+1.91,.151*s,3.526,.084,.056,silver)
          }
          if(x===0){
            B(0,4.032,.89,16.876,.222,2.418,iron)
            for(let offset of [-5,0,5])k.night?.light(offset,3.89,1.417,0xffdbad,1.18,'store')
            B(0,4.521,2.021,7.12,.961,.164,ink)
            text(0,0,4.534,2.114,7.027,.864)
            for(let t of S){
               B(t*7.576,1.946,1.822,.109,4.091,.126,iron)
               R(t*7.575,7.41,.211,t*7.576,4.02,2.062,.053,iron)
            }
          }
        }
      }else B(0,10,0,2*g,19.927,.147,glass)
   })
   // The north and south retail volumes retain the exterior outline.
   const p=poly(1087217).map(t=>hall(...t))
   for(let [i0,i1,t] of [[5,13,-1],[0,4,1]]){
      const q=p.slice(i0,i1+1)
      q.push([min(q.at(-1)[0],69.7),t*14.466],[max(q[0][0],0),t*14.466])
      plate(q,17.01,stone)
      for(let i=0;i<q.length;i++){
        let a=q[i],d=q[(i+1)%q.length],l=hypot(a[0]-d[0],a[1]-d[1])
        if(l<.014)continue
        face([d[0],-.497,d[1]],[a[0],-.497,a[1]],[a[0],17.01,a[1]],[d[0],17.01,d[1]],far?blush:m.wall,2.56,4.251)
        if(near&&l>17)edge(d,a,w=>{
          B(0,5.735,.278,w,.391,1.013,0x6a5644)
          P(0,2.71,.069,w-.218,5.66,pane)
          for(let j=0;j<ceil(w/3);j++)B(w*(j/ceil(w/3)-.5),2.833,.127,.145,5.712,.314,iron)
          text(t>0?5:4,0,4.671,.237,min(7.38,w-.8),.826)
        })
      }
   }
   if(!far)gardenInside()
   pavilion()
 }
 function gardenInside(){
   const A=lo
   B(31.83,-.136,0,63.76,.261,29.7,brown)
   // Marble floor, bookmatched bands, brass seams and inset medallion.
   for(let t of S){
     B(21.11,.006,t*3.38,42.161,.015,.728,redstone)
     B(21.11,.008,t*3.945,42.164,.015,.159,brass)
     B(20.54,.007,t*12.24,41.01,.016,.685,redstone)
     for(let v of [1.57,4.24,8.214,10.918])B(16.259,.002,v*t,32.448,.014,.018,stone)
   }
   if(near)for(let x=1.432;x<36.113;x+=1.427)B(x,.004,0,.022,.008,24.168,stone)
   for(let [r,h,c] of [[9.46,.017,redstone],[8.98,.022,cream],[8.77,.027,brown],[6.22,.039,redstone],[5.66,.044,brown],[4.13,.05,brass],[4.009,.054,cream],[1.418,.058,redstone],[1.207,.062,brass]]){
      solid(A,0,h-.044,.044,r,r,c,64)
   }
   for(let i=0;i<16;i++)G(A,.059,0,i*PI/8,()=>{
      face([.715,0,.342],[.715,0,-.342],[i%2?3.93:2.795,0,0],[.715,0,.342],redstone)
   })
   for(let [u,v] of palms)palm(u,v)
   // Seven broad terraces are split into four traversable treads each.
   const steps=28,arcs=near?26:12
   for(let i=0;i<arcs;i++){
      const limit=t=>min(27.145/max(.001,cos(t)),13.694/max(.001,abs(sin(t))))
      const a=(i/arcs-.5)*PI,d=((i+1)/arcs-.5)*PI
      const q=(t,r,y)=>[A+cos(t)*r,y,sin(t)*r]
      for(let j=0;j<steps;j++){
        const h=j*rise/steps,H=(j+1)*rise/steps,r=seatRadius+11.9*j/steps,t=r+11.9/steps
        const zone=(l,x)=>(l<limit(x)?1:0)+(l<limit(x===d?a:d)?1:0)
        if(!zone(r,a))break
        const pt=(x,s,y)=>q(x,min(limit(x),s),y)
        const top=j%4===3?redstone:j%4===1?brown:cream
        face(pt(a,r,H),pt(d,r,H),pt(d,t,H),pt(a,t,H),top)
        face(pt(a,r,h),pt(d,r,h),pt(d,r,H),pt(a,r,H),j%4===3?wine:pink)
        if(fine&&j%4===3)line(pt(a,r,H),pt(d,r,H),.043,.061,brass)
      }
   }
   const end=A+seatRadius+11.9
   B((64.99+end)*.5,rise/2-.077,0,64.99-end,rise+.154,26.36,redstone)
   for(let s of S){
     const count=22
     for(let j=0;j<count;j++){
       let v=s*(j+.5)*12.989/count
       const depth=sqrt((seatRadius+11.9)**2-v*v)
       B(A+(27.23+depth)*.5,rise-.154,v,27.287-depth,.21,13.02/count,brown)
     }
     B(59.951,rise+.157,s*12.653,9.617,.299,.464,redstone)
     B(59.95,rise+1.065,s*12.622,9.609,.082,.081,brass)
     for(let i=0;i<7;i++)B(55.433+i*1.493,rise+.62,s*12.627,.056,.864,.054,silver)
   }
   for(let s of S)G(0,0,s*13.981,s<0?0:PI,()=>{
     for(let j=0;j<8;j++){
       const w=7.943,x=s*-1*(j+.5)*w
       B(x,8.904,.016,w-.087,17.816,.21,brown)
       P(x,10.081,.161,w-.564,6.487,pane)
       for(let a=0;a<4;a++)B(x+(a-1.5)*1.634,10.086,.185,.043,6.51,.137,silver)
       B(x,6.472,.446,w,.423,1.046,white)
       B(x,7.618,.88,w,.084,.082,brass)
       P(x,7.115,.87,w-.127,.979,m.clear)
       if(!near)continue
       const lift=at(abs(x),13.59)
       const h=5.325-lift*.286
       B(x,lift+h*.5,.247,w-.584,h,.135,j%2?iron:ink)
       P(x,lift+h*.5,.332,w-.886,h-.31,pane)
       for(let t of S)B(x+t*1.214,lift+h*.5,.365,.167,h,.209,iron)
       const n=[[6,8,9,12,14,4,4,13],[5,5,10,11,12,5,10,1]][s>0?1:0][j]
       text(n,x,lift+h-.77,.521,min(5.97,directory[n].length*.451),.672)
       k.night?.light(x,lift+h-.36,1.011,0xffdbaf,1.77,'store')
       if(fine)for(let i=0;i<4;i++){
         B(x+(i-1.5)*1.678,lift+h-.285,.372,.345,.037,.064,m.light)
       }
     }
   })
   if(near)for(let s of S)for(let i=0;i<3;i++){
      let x=8.78+i*5.46,v=8.148*s
      B(x,.703,v,1.839,.098,1.437,cream)
      for(let t of S)for(let j of S){
         B(x+t*.773,.36,v+j*.606,.083,.729,.086,iron)
         B(x+t*.505,.427,v+j*1.014,.471,.053,.481,mahogany)
         B(x+t*.505,.499,v+j*1.231,.437,.837,.066,mahogany)
         B(x+t*.505,.217,v+j*1.024,.087,.429,.097,iron)
      }
   }
 }
 function pavilion(){
   const u=65,n=26,q=11.9/n
   for(let t of S)B(71.713,8.201,7.225*t,16.632,16.501,2.911,far?glass:pane)
   B(71.513,16.569,0,16.21,.184,14.758,steel)
   B(88.896,-.125,-4.874,23.986,.25,30.064,brown)
   if(far)return
   for(let i=0;i<n;i++){
     const y=(n-i)*rise/n
     B(u+q*(i+.5),y-.142,0,q+.004,.284,11.6,i%6===1?redstone:brown)
   }
   for(let s of S){
     line([65,rise+.984,5.357*s],[76.9,.984,5.357*s],.077,.077,brass)
     for(let i=0;i<=13;i++)upright(u+q*i*2,(n-i*2)*rise/n+.461,5.334*s,.074,1.049,.061,iron)
   }
   const p=poly(1087217).map(a=>hall(...a))
   const wall=p.slice(16,37)
   plate(wall,16.85,silver)
   for(let j=0;j<wall.length-1;j++){
      const [x,z]=wall[j],[u,v]=wall[j+1]
      
      const h=16.717
      const top=z<5&&v> -5&&x>99?3.881:0
      face([x,top,z],[u,top,v],[u,h,v],[x,h,z],sail)
      col(x,z,0,h,.081,silver)
      for(let t=top?2:1;t<=5;t++)line([x,h*t/5,z],[u,h*t/5,v],.139,.119,silver)
   }
   B(100.522,4.573,0,.294,1.239,8.872,iron)
   text(0,100.693,4.57,0,8.74,1.17,H)
   text(16,100.339,4.57,0,6.372,1.16,-H)
   for(let s of S){
     B(100.278,1.947,s*2.565,.226,4.116,.164,steel)
     P(100.276,2.051,s*3.864,2.473,4.117,m.clear,H)
     B(100.194,2.241,s*3.771,.186,.047,2.473,silver)
     B(99.152,3.932,s*4.281,3.21,.11,.107,silver)
   }
   B(100.586,3.926,0,3.087,.091,9.056,m.clear)
   B(102.14,3.925,0,.173,.134,9.177,iron)
   for(let s of S){
     const x=88.55,z=s*5.86
     if(!near){solid(x,z,0,16.722,.788,3.099,white);continue}
     const pt=(j,f,t)=>{
       const a=j*tau/11+t*f*2.763,r=.903+3.668*Math.pow(f,2.572)
       return [x+r*cos(a),f*16.721,z+r*sin(a)]
     }
     for(let t of S)for(let j=0;j<11;j++)for(let i=0;i<11;i++)line(pt(j,i/11,t),pt(j,(i+1)/11,t),.16,.218,white)
     col(x,z,-.043,.227,1.118,ash,16)
   }
 }
 function offices(){
   const towers=[
     // BIN, tower centres, grid angles, shaft, shoulder and crown profiles.
     [1000057,75.89,251.33,-.127,175.3,46.96,145.4,1],
     [1000058,54.6,34.64,-.116,197.17,56.5,156.79,2],
     [1000059,80.02,-89.78,-W,225.36,56.61,184.9,3],
     [1000060,-23.37,-126.77,-W,152.7,56.35,122.3,4]
   ]
   // Upper UV bits identify the tenant grid on the four towers. Carry
   // the physical floor through repeated setbacks and stepped corners.
   let lot=0
   function officeWall(a,d,y,Y,u=2.548,v=4.024){
     const Q=(p,t)=>[p[0],t,p[1]]
     face(Q(d,y),Q(a,y),Q(a,Y),Q(d,Y),far?0x7c8584:m.wall,u,v,
          far?0:128*lot,far?0:128*max(0,round(y/4)))
   }
   function tier(p,y,Y,c=steel){
     plate(p,Y,c)
     for(let i=0;i<p.length;i++){
       const a=p[i],d=p[(i+1)%p.length],w=hypot(d[0]-a[0],d[1]-a[1])
       if(w<.017)continue
       officeWall(a,d,y,Y,w/max(1,round(w/2.499)),(Y-y)/max(1,round((Y-y)/4)))
       if(!far&&w>3.847)edge(d,a,l=>B(0,Y-.224,0,l+.115,.455,.425,stone))
     }
   }
   const starts={
    1000057:[[42,47,25],[61,65,24],[2,9,35],[17,41,25]],
    1000058:[[60,61,5],[57,60,4],[37,55,26],[24,29,23],[12,13,26],[17,19,35]],
    1000059:[[0,2,20],[4,5,19],[7,10,27],[10,11,35],[16,17,20]],
    1000060:[[28,32,22],[0,5,28],[26,28,15],[24,25,21]],1085502:[[5,6,31],[0,2,30],[6,7,29]]
   }
   // The podium follows lot boundaries even where the towers turn away.
   for(let id of Object.keys(b.members)){
     lot=Number(id)%10+8
     const p=poly(id),y=k.height?.(...spot(...p[0]))??grade
     if(+id===1795028){
       tier(p,y+6.795,y+11.323,slate)
       if(!far)for(let s of S)G(82.89,y,156.2,-.255,()=>{
          B(s*3.613,9.127,0,.279,3.63,30.279,pane)
          if(near)for(let t=-7;t<=7;t++)B(s*3.753,9.103,t*1.919,.132,3.75,.156,cream)
       })
       continue
     }
     const yMax=+id===1085502?79.413:+id===1000057?21.632:+id===1000059?18.372:17.291
     tier(p,y-1.935,y+yMax,slate)
     if(far)continue
     for(let [a,d,key] of starts[id]||[]){
       const A=p[a],D=p[d],e=k.height?.(...spot((A[0]+D[0])*.5,(A[1]+D[1])*.5))||grade
       if(!A||!D)continue
       const dist=hypot(D[0]-A[0],D[1]-A[1])
       let maxDepth=.088
       const q=(A[0]-D[0])/dist,t=(A[1]-D[1])/dist
       for(let i=a;i!==d;i=(i+1)%p.length)maxDepth=max(maxDepth,(p[i][1]-A[1])*q-(p[i][0]-A[0])*t)
       if(maxDepth>3.26&&a===17)continue
       edge(D,A,w=>G(0,e,maxDepth,0,()=>{
         const n=max(1,round(w/5.374)),dw=w/n
         // Recess the glass returns inside the corner mullions. The
         // former full width put them on both cut ends of the podium.
         B(0,3.34,-maxDepth*.5,w-.094,8.672,maxDepth+.225,pane)
         B(0,7.26,.077,w-.054,.571,.774,brown)
         if(!near)return
         B(0,.128,.096,w-.074,.469,.401,slate)
         for(let i=0;i<=n;i++){
           let x=dw*(i-n*.5)
           B(x,3.436,.217,.472,8.341,.588,brown)
           B(x,.324,.204,.564,1.385,.695,redstone)
           B(x,6.847,.206,.651,.416,.769,cream)
           if(i<n)for(let t of [.25,.5,.75])B(x+dw*t,3.312,.154,.081,7.308,.116,iron)
         }
         B(0,4.719,.247,w-.128,.133,.285,iron)
         const shops=w>59?4:w>33?2:1
         for(let j=0;j<shops;j++){
            const label=key===21?[21,15,8,7][j]:key
            let x=w*((j+.5)/shops-.5)
            B(x,3.872,.957,min(10.476,w/shops-.107),.189,2.165,iron)
            k.night?.light(x,3.66,1.366,0xffdfb6,1.44,'store')
            B(x,1.841,.231,3.271,3.684,.439,iron)
            for(let s of S){
              P(x+s*.763,1.873,.463,1.383,3.326,shop)
              B(x+s*.176,1.163,.566,.049,.627,.063,brass)
              R(x+s*2.03,5.339,.132,x+s*2.03,3.988,1.834,.026,steel,5)
            }
            const sw=min(w/shops*.861,directory[label].length*.466,9.716)
            B(x,4.244,1.983,sw+.134,.812,.124,iron)
            text(label,x,4.244,2.061,sw,.761)
         }
       }))
     }
   }
   for(let [id,x,z,a,h,w,limit,p] of towers){
     if(!b.members[id])continue
     lot=p
     const y=k.height?.(...spot(x,z))||grade
     const rect=(d,o=0)=>{
       const q=d*.5,t=q+o
       return o===0?[[-q,-q],[q,-q],[q,q],[-q,q]]:[[-t,-t],[t,-t],[t,t-2*o],[q,t-2*o],[q,t],[-t,t]]
     }
     G(x,y,z,a,()=>{
       // Stepped corners and staged setbacks from LoD2 footprint plates.
       const start=p===1?21.61:17.213
       if(far)tier(rect(w),start,limit)
       else{
          tier(rect(w,3.791),start,41.397)
          tier(rect(w,2.219),41.397,53.12)
          tier(rect(w,1.11),53.12,75.418)
          tier(rect(w),75.418,limit)
       }
       const top=limit+(p===1?9.8:p===2?14.16:p===3?12.32:10.036)
       const cap=p===4?w*.81:w*.859
       const extra=top+(p===3?5.493:5.094)
       const corners=[]
       for(let i=0;i<4;i++)for(let [u,v] of [[-w*.49,-w*.346],[-w*.412,-w*.346],[-w*.412,-w*.412],[-w*.346,-w*.412],[-w*.346,-w*.49]]){
          const t=i*H
          corners.push([u*cos(t)-v*sin(t),u*sin(t)+v*cos(t)])
       }
       tier(corners,limit,top)
       lot=p+18
       tier(rect(cap),top,extra,0x686865)
       const ironwork=0x4c5050,patina=0x4e8273,sill=0xb0aaa0
       // The shadowed service strip below the four different copper and
       // mechanical caps continues around each setback, through the corners.
       if(!far)for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
          B(0,extra-.623,cap*.5+.034,cap+.092,.269,.213,ironwork)
          B(0,extra+.13,cap*.5-.109,cap,.32,.264,sill)
          if(!k.eco)for(let t of [-1,1]){
             B(t*cap*.326,extra+.271,cap*.5-.934,2.793,.542,.852,steel)
             B(t*cap*.326,extra+.585,cap*.5-.934,2.88,.093,.959,ironwork)
          }
       })
       if(p===1||p===3){
          const r=cap*.445,end=p===1?r*.557:.019,foot=extra+1.071
          const skin=far?0x59867b:m.wall
          B(0,extra+.495,0,2*r+.446,1.022,2*r+.446,iron)
          B(0,extra+.978,0,2*r+.671,.19,2*r+.671,patina)
          for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
            face([-r,foot,r],[r,foot,r],[end,h,end],[-end,h,end],skin,r/33,1.91,far?0:128*(32+i))
            if(!far){
              // Hip caps, tapered ribs, lightning conductors at the eave.
              line([-r,foot+.04,r],[-end,h+.04,end],.268,.219,patina)
              for(let q=-10;q<=10;q++){
                const f=q/11
                line([f*r,foot+.013,r],[f*end,h+.013,end],.093,.086,0x416f68)
              }
              for(let t of S)col(t*(r-.187),r-.085,foot,foot+1.052,.029,steel,5)
            }
          })
          if(p===1){
            B(0,h-.031,0,2*end,.147,2*end,ironwork)
            if(!far)for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
              B(0,h+.093,end-.091,2*end,.257,.213,patina)
              for(let j of [-1,1]){
                 B(j*4.36,h+.304,5.93,7.982,.515,3.212,0x65706e)
                 B(j*4.36,h+.598,5.93,7.525,.124,2.854,iron)
                 if(!k.eco)for(let q=-3;q<=3;q++)B(j*4.36+q,h+.667,5.93,.039,.066,2.882,steel)
              }
            })
          }else if(!far){
             col(0,0,h-.219,h+.469,.135,patina)
             col(0,0,h+.469,h+1.771,.044,brass,5)
          }
       }else if(p===2){
          const r=21.37,rim=extra+2.17,s=near?48:far?16:36,l=near?13:far?6:9
          solid(0,0,extra,rim-extra,r+.28,r+.28,ironwork,s)
          if(!far){
            solid(0,0,extra+.181,.315,r+.511,r+.511,sill,s)
            solid(0,0,rim-.368,.369,r+.481,r+.481,patina,s)
          }
          const pt=(j,i)=>[r*cos(H*i/l)*cos(tau*j/s),rim+(h-rim)*sin(H*i/l),r*cos(H*i/l)*sin(tau*j/s)]
          const skin=far?0x548576:m.wall
          for(let j=0;j<s;j++)for(let i=0;i<l;i++){
             // Keep a shared pan grid from base to apex at each LOD.
             const a=pt(j+1,i),d=pt(j,i),b=pt(j,i+1),e=pt(j+1,i+1)
             const arc=max(.001,hypot(a[0]-d[0],a[2]-d[2]))
             const strip=hypot(b[0]-d[0],b[1]-d[1],b[2]-d[2])
             face(a,d,b,e,skin,arc*s/96,strip*l/16,far?0:128*36+(s-1-j)*96/s,far?0:i*16/l)
             if(!far&&i<l-1)line(d,b,.122,.104,0x477468)
          }
          if(!far){
            for(let i=0;i<s;i++)G(0,0,0,tau*i/s,()=>{
              B(0,rim-1.011,r+.285,.133,1.27,.188,steel)
              if(near)B(0,rim-1.553,r+.292,2*r*Math.tan(PI/s),.052,.123,0x676d6a)
            })
            solid(0,0,h-.244,.358,1.58,1.47,patina,16)
            col(0,0,h+.09,h+.852,.091,ironwork,6)
          }
       }else for(let j=0;j<3;j++){
         const d=[41.286,36.145,31.668][j],t=extra+(h-extra)*j/3,b=(h-extra)/3
         B(0,t+b*.5,0,d,b,d,0x404244)
         B(0,t+b,0,d+.247,.238,d+.247,0x95958d)
         if(!far)for(let i=0;i<4;i++)G(0,0,0,i*H,()=>{
            const z=d*.5+.022
            for(let step of [.196,b-.359])B(0,t+step,z,d,.113,.181,0x686963)
            for(let q=-4;q<=4;q++)B(q*d/9,t+.5*b,z,.21,b-.22,.24,0x696a65)
            if(near&&!k.eco)for(let q=.47;q<b-.43;q+=.298)
              B(0,t+q,z,d-.225,.052,.086,0x25282a)
         })
         if(j===2&&!far)for(let x of [-10,-3,4,11])for(let z of [-7,7]){
            B(x,h+.65,z,6.693,1.135,9.146,0x696d6d)
            for(let i of [-1,1]){
              solid(x,z+i*2.148,h+1.22,.302,2.013,2.013,steel,12)
              solid(x,z+i*2.148,h+1.524,.036,1.783,1.783,iron,12)
            }
         }
       }
     })
   }
 }
 function yacht(x,z,l,w,a,idx){
   const sail=idx<9,h=w*(sail?.317:.379)
   const paint=[white,0xf8f3e8,blue,0x29536d,0xc9cecb][idx%5]
   G(x,-.4,z,a,()=>{
     const stations=[[-.5,.719,.02],[-.359,.914,0],[-.092,1,0],[.169,.946,.021],[.361,.7,.095],[.458,.382,.229],[.5,.02,.314]]
     const jet=(i,t,b=1,y=1)=>{
       const [x,q,e]=stations[i]
       return [x*l,h*(y+e),t*q*b*w*.5]
     }
     for(let t of S){
       for(let j=0;j+1<stations.length;j++){
         const J=j+1,a=t>0?j:J,b=t>0?J:j
         face(jet(a,t,.719,-.339),jet(b,t,.719,-.339),jet(b,t),jet(a,t),paint)
         face(jet(a,t),jet(b,t),jet(b,0),jet(a,0),sail?stone:0xb58b61)
         if(!near)continue
         line(jet(a,t),jet(b,t),.105,.091,white)
         line(jet(a,t,.937,.757),jet(b,t,.937,.757),.052,.072,blue)
         line(jet(a,t,1.004,1+.624/h),jet(b,t,1.004,1+.624/h),.045,.044,silver)
         if(fine)line(jet(a,t),jet(a,t,1,1+.644/h),.031,.034,silver)
       }
       if(near)for(let j=0;j<5;j++)B(l*(j*.111-.33),h*.73,t*w*.478,min(.723,l*.054),.318,.064,ink)
     }
     face(jet(0,-1,.719,-.339),jet(0,1,.719,-.339),jet(0,1),jet(0,-1),paint)
     const cabin=(u,y,d,v,r)=>{
       B(u,y+.12,0,d,.341,v,white)
       B(u,y+r*.518,0,d*.946,r*.735,v*.93,far?ink:pane)
       B(u-.116,y+r,0,d*1.074,.132,v+.146,white)
       if(!near)return
       for(let t of S){
          B(u+d*.451,y+r*.494,t*v*.46,.131,r,.109,white,0,0,.37)
          for(let i=0;i<6;i++)upright(u+d*(i/6-.431),y+r*.564,t*v*.467,.098,r*.869,.091,silver)
       }
     }
     cabin(-.067*l,h,l*.499,.683*w,sail?.633:1.736)
     if(sail){
       const mast=l*(.897+rng()*.374)
       col(.06*l,0,h+.618,h+mast,.075,white,6)
       if(far)return
       B(-l*.101,h+1.23,0,l*.332,.23,.227,blue)
       B(-l*.398,h+.725,0,l*.146,.369,.588*w,cream)
       B(-l*.393,h+1.671,0,l*.172,.13,.59*w,blue)
       for(let s of S){
         B(-l*.389,h+1.138,w*.238*s,.094,1.01,.077,silver)
         if(near){
           line([l*.06,h+mast,0],[l*s*.456,h+.261,0],.021,.024,steel)
           line([l*.06,h+mast,0],[0,h,w*.472*s],.02,.019,steel)
         }
       }
       for(let v of [.49,.734])B(l*.06,h+v*mast,0,.11,.074,w*.919,white)
       if(near)line([l*.06,h+mast*.728,0],[-l*.262,h+1.28,0],.031,.031,silver)
     }else{
       cabin(-l*.05,h+1.837,l*.343,.591*w,1.431)
       if(l>29)cabin(-l*.023,h+3.297,l*.278,.464*w,1.148)
       if(far)return
       let y=h+(l>29?4.539:3.294)
       B(0,y+.266,0,l*.116,.584,w*.266,cream)
       col(0,0,y,y+2.283,.084,silver,6)
       for(let s of S)ball(.53,y+.754,s*w*.119,.498,.531,.489,white)
       B(-l*.44,h+.229,0,l*.11,.264,w*.52,white)
       for(let i=0;i<4;i++)B(.274*l,h+.218,(i-1.5)*.661,1.816,.393,.617,cream)
       if(near){
         B(-l*.525,h*.486,0,l*.06,.192,w*.63,mahogany)
         for(let i=0;i<4;i++)B(-l*.479+i*.324,h*.569+i*.146,0,.334,.154,w*.265,white)
         for(let t of S)for(let j=0;j<5;j++)B(-l*.41+j*.061*l,h+1.188,w*.288*t,.363,.631,.451,cream)
       }
     }
   })
 }
 function harbor(){
   const plaza=far?stone:k.finish('granite')
   plate(walk,datum,plaza)
   for(let i=1;i<shore.length;i++){
     const [x,z]=shore[i-1],[u,v]=shore[i]
     face([x,-.89,z],[u,-.89,v],[u,datum,v],[x,datum,z],far?slate:ash)
     if(far)continue
     edge([x,z],[u,v],w=>{
       const m=max(1,ceil(w/2.67))
       B(0,datum+.045,0,w+.039,.158,.453,stone)
       B(0,.827,.089,w,.336,.161,iron)
       B(0,datum+1.113,0,w+.082,.119,.115,iron)
       if(!near)return
       B(0,datum+.292,0,w,.069,.069,iron)
       B(0,datum+.927,0,w,.063,.074,iron)
       for(let j=0;j<m;j++){
         let d=w/m,x=j*d-w*.5
         B(x,datum+.629,0,.089,1.142,.084,iron)
         B(x,datum+1.236,0,.127,.104,.118,slate)
         if(j%2===1)B(x,1.913,0,.318,4.194,.542,dark)
         for(let l=1;l<(fine?11:6);l++)upright(x+d*l/(fine?11:6),datum+.671,0,.034,.812,.032,iron)
       }
     })
   }
   function dock(x,z,u,v,w=1.483){
     edge([x,z],[u,v],l=>{
       B(0,.201,0,l,.367,w,slate)
       B(0,.397,0,l,.098,w-.066,0xa38364)
       if(far)return
       for(let t of S)B(0,.348,t*w*.501,l,.154,.069,steel)
       const count=ceil(l/7.8)
       if(near)for(let i=0;i<=count;i++){
          const x=l*(i/count-.5)
          col(x,w*.416,-.639,1.304,.141,iron,8)
          solid(x,w*.416,1.306,.274,.17,.041,white,8)
          B(x,.712,-w*.347,.237,.643,.264,cream)
       }
     })
   }
   dock(-138,-51.14,-39,-48.138,2.363)
   dock(-136,82.128,-40,86,2.312)
   for(let x of [-113,-85,-60]){
     dock(x,-49.142,x-.67,x===-60?-30.84:-18.831,1.781)
     dock(x,84.106,x+.734,x===-60?62.143:51.15,1.819)
   }
   for(let [x,z,y,d] of [[-41.67,-50.457,-41.99,-20],[-41.989,-20,-52.851,1.515],[-52.851,1.515,-54.06,23.364],[-54.06,23.364,-50.71,42.139],[-50.71,42.139,-42.077,59.57],[-42.077,59.57,-42.052,83.013]])dock(x,z,y,d,2.142)
   for(let [x,z,a,t] of [[-111,-53.44,-94,-51.03],[-127,86.86,-109,83.367],[-37.691,74.11,-42.283,58.85],[-36.16,-37.7,-41.815,-20.534]]){
      const l=[x,datum,z],p=[a,.467,t]
      line(l,p,1.741,.219,steel)
      if(near){
        const ang=atan2(x-a,z-t)
        for(let s of S)line([x+s*.83*cos(ang),datum+1,z-s*.83*sin(ang)],[a+s*.83*cos(ang),1.473,t-s*.83*sin(ang)],.063,.064,silver)
      }
   }
   const boats=[
    [-132,-35,24.373,6.129,-H,13],[-121,-36.1,21.175,5.713,-H,1],[-106,-33.4,26.719,6.166,-H,2],
    [-94.61,-29,34.79,7.339,-H,12],[-77.22,-35.491,21.6,5.368,-H,3],[-66.522,-36.14,18.341,4.167,-H,4],[-52.06,-38.653,13.196,4.185,-H,6],
    [-132.36,64.742,28.12,6.838,H,11],[-118.99,67.178,23.855,5.249,H,5],[-102.192,62.634,31.781,8.419,H,10],[-91.771,68.316,23.74,5.413,H,7],
    [-76.87,69.143,21.693,5.069,H,6],[-67.589,70.814,19.238,4.961,H,8],[-51.546,73.141,16.173,4.583,H,0],
    [-81.404,-4.011,39.518,8.641,0,14],[-64.274,22.142,34.744,8.133,H,9],[-126.614,16.481,37.631,10.188,-H,10]]
   for(let boat of boats)yacht(...boat)
   if(far)return
   for(let [x,z,w,d] of boxes)G(x,datum,z,0,()=>{
     B(0,.21,0,w,.546,d,brown)
     B(0,.496,0,w+.121,.139,d+.119,cream)
     B(0,.581,0,w-.69,.097,d-.764,pane)
     if(!near)return
     for(let i=0;i<4;i++){
       let x=w*((i+.5)*.25-.5)
       for(let s of S){
          B(x,.611,s*1.066,1.316,.137,.512,pewter)
          for(let l=-2;l<=2;l++)col(x+l*.186,s*1.066,.639,1.361-.206*abs(l),.069,0x86a9ab,6)
       }
     }
   })
   for(let [x,z] of tables)G(x,datum,z,-.096,()=>{
      B(0,.729,0,.844,.062,.813,white)
      col(0,0,0,2.939,.042,steel)
      B(0,.036,0,.462,.072,.452,iron)
      solid(0,0,2.39,.523,1.45,.119,cream,8)
      if(!near)return
      for(let s of S){
         let p=s*.682
         B(p,.441,0,.46,.068,.436,teal)
         k.diningSeat?.(p,0,-s*H,.475,0)
         B(p+s*.209,.671,0,.057,.521,.428,teal)
         for(let t of S)for(let j of S)upright(p+t*.18,.231,j*.18,.046,.476,.042,iron)
      }
   })
   if(!near)return
   // Expansion joints and landscape bands follow the cove, clear of the river.
   for(let i=-45;i<=85;i+=3.217){
      let w=i>36?35.2:28.6
      B(-16.14,datum+.009,i,w,.013,.035,steel)
   }
   for(let x of [-30.213,-23.913,-17.613,-11.313,-5.013])B(x,datum+.015,18,0.036,.009,123.461,steel)
   for(let [x,z,a] of [[-24.75,-39.6,.01],[-36.05,-8.31,.023],[-38.14,8.551,.04],[-40.239,33.71,-.048],[-26.87,61,-.014],[-26.78,78,0],
     [-63,97.367,H],[-99.87,99.918,H],[-78.73,-61.3,H],[-122.15,-60.75,H]]){
     G(x,datum,z,a,()=>{
       col(0,0,0,4.03,.089,ink,8)
       col(0,0,.009,.747,.156,iron)
       B(0,4.13,0,.434,.438,.434,m.light)
       k.night?.light(0,4.13,0,0xffdeac,.936,'globe')
       B(0,4.376,0,.571,.117,.581,iron)
       for(let t of S)G(0,0,3*t,-H,()=>{
         for(let v of S)B(1.11*v,.224,0,.143,.516,.476,iron)
         for(let i=0;i<4;i++){
           B(0,.472,.113*i-.172,3.094,.062,.1,mahogany)
           B(0,.588+.11*i,-.24-.02*i,3.094,.079,.059,mahogany)
         }
       })
     })
   }
   G(-53.256,datum,96.124,.012,()=>{
      B(0,1.562,0,8.961,3.173,5.13,ash)
      B(0,3.293,0,9.133,.331,5.442,teal)
      for(let s of S){
        B(0,1.656,s*2.575,7.783,1.539,.134,pane)
        text(32,0,2.786,2.658*s,5.155,.526,s<0?PI:0)
      }
   })
   for(let [x,z,t] of [[-15,-27,H],[-50.341,-59.417,PI],[-58.204,92.73,0],[6,66,0]]){
      B(x,1.39+datum,z,1.584,2.781,.481,iron,t)
      G(x,datum,z,t,()=>{
        for(let s of S)for(let [y,i] of [[2.384,39],[1.802,3],[1.209,1],[.666,33]])text(i,0,y,s*.261,1.481,.351,s<0?PI:0)
      })
   }
 }
}
})()
