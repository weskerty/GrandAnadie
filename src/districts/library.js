// Carrère & Hastings • Fifth Avenue front faces local +Z, the north wing is +X.
// Stepped access through Astor Hall to the third floor. See research/library.md.
// Exterior references for this pass, with original geometry and finishes:
// https://smarthistory.org/carrere-hastings-the-new-york-public-library/
// https://bryantpark.org/the-park/the-grounds
// https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20190305/476-Fifth-NYPL.pdf#page=9
;(()=>{
window.Landmarks ||= {}
const side=[-1,1], lower=4.61, upper=17.27, mid=(lower+upper)/2
const lowerRail=1.64
const clamp=t=>Math.max(0,Math.min(1,t))
const tables=[]
for(const s of side)for(let i=0;i<10;i++)for(const t of side)
  tables.push([s*(8.44+3.73*i),-30+t*5.52])
const trees=[],cafe=[]
const roseTerrace=[-17.15,-9.939,4.497,11.715,18.933,26.151]
for(const s of side){
  for(let i=0;i<12;i++){
    const z=-76-i*8.17
    if(s>0||Math.abs(z+135)>8)trees.push([s*44.6,z])
    // Set the outer stems inside the ivy and clear the six transverse
    // paths. Position and collision share the same planting schedule.
    const row=(i&1)?Math.min(z+2,-83.734-(i>>1)*15.906):z+2
    trees.push([s*57.1,row])
    if(s>0||Math.abs(z+135)>8)cafe.push([s*40.07,z-.53])
  }
  for(let j=0;j<4;j++)for(const z of [-69,-176])trees.push([s*(9.84+j*8.29),z])
  for(let j=0;j<2;j++)trees.push([s*(22.3+j*4.1),59])
  for(const z of [-195,-204])for(let j=0;j<4;j++)trees.push([s*(15+j*11.63),z])
  for(const x of [14,22.5,31])for(const z of [-69,-176])cafe.push([s*x,z-2.91])
}
function walk(x,z,h){
  if(window.Gottesman?.onDeck(x,z,h))return lower
  const a=Math.abs(x)
  if(z>=-43.88&&z<38.11&&a<59.56){
    if(z>21.9)return z<29.3?lower+(mid-lower)*clamp((a-5.6)/12.2):lower
    if(z>15.95)return upper-(upper-mid)*clamp((a-5.6)/12.2)
    return upper
  }
  // North promenade wraps around the ends of the terrace. Stay at
  // sidewalk level on the narrow return alongside its retaining wall.
  if(z>=-44.295&&z<70.195&&x>=59.56&&x<69.17)return .046
  if(z>=38.11&&z<70.18&&a<60.2){
    // Only the central 31.36 m climbs from Fifth Avenue. At the ends
    // of the balustrade the public walk continues at sidewalk level.
    if(z>=66.24)return a<15.68?1.53*clamp((70.18-z)/3.94):.046
    return a<15?1.53+(lower-1.53)*clamp((54-z)/7.6):1.53
  }
  if(z< -43.88&&z> -210&&a<66){
    const deck=window.BryantTerrace?.walk(x,z,h)??window.BryantFountain?.walk(x,z)
    if(Number.isFinite(deck))return deck
    if(z< -75.99&&z> -167.43&&a<32.77)return .063
    if(z< -77.5&&z> -166&&a>33&&a<40.68)return .053
    if(z< -103.19&&z> -121.64&&x>42.8&&x<48.92)return .09
    if(z< -127.36&&z> -142&&x< -39.96&&x> -52.38)return .092
    return .042
  }
  if(z>=-43.88&&z<70.18&&x< -59.55&&x> -65.57)return .046
  if(z< -44.295&&z>=-209.975&&x>=66&&x<69.17)return .038
  return null
}
function block(x,z,h){
  if(window.Gottesman?.onDeck(x,z,h)){
     if(z>24.22&&window.RoseHall?.block(x,z))return true
     return window.Gottesman.blocked(x,z,h)
  }
  const a=Math.abs(x)
  if(z< -210.3||a>66.2)return false
  if(window.BryantPark?.block(x,z))return true
  if(x< -59.28&&x> -61.685)for(const c of roseTerrace)if(Math.abs(c-z)<1.356)return true
  if(x>59.1&&x<60.23&&Math.abs(Math.abs(z+2.721)-6.36)<.62)return true
  if(z<38.11&&z> -43.88&&a>59.39&&a<59.98&&Math.abs(z+2.721)<3.39)return true
  if(z< -43.88){
    if(!window.BryantPark&&(Math.hypot(x+.42,z+182.82)<5.19||Math.hypot(x+45.9,z+134.95)<4.55))return true
    if(window.BryantTerrace?.block(x,z,h))return true
    if(window.BryantMonument){
      const d=-52.5-z
      if(a<7.48&&d>-.963&&d<1.204||a<3.78&&d> -3.23&&d<3.245)return true
    }else if(a<4.33&&Math.abs(z+52.5)<4.33)return true
    for(const [X,Z] of trees)if(Math.abs(x-X)<.58&&Math.abs(z-Z)<.58)return true
    for(const [X,Z] of cafe)if(Math.abs(x-X)<1.19&&Math.abs(z-Z)<.84)return true
    return false
  }
  if(z>70.2||a>60.1)return false
  if(z>=38.11){
    if(a>59.05)return z<66.36
    if(Math.abs(a-15.766)<.22&&z>=66.19&&z<=70.19)return true
    if(z>=66.05&&z<=70.16&&Math.abs(a-lowerRail)<.13)return true
    if(a>=15.62&&z>65.42&&z<66.36)return true
    if(window.LibrarySculpture.solid(x,z))return true
    if(Math.abs(a-22.3)<.47&&Math.abs(z-59)<.5||Math.abs(a-26.4)<.47&&Math.abs(z-59)<.5)return true
    if(Math.abs(z-55.885)<.61&&a>17.34&&a<56.7&&Math.abs((a-16.7)%3.4-1.41)<.867)return true
    if(z<56.4&&z>42.87&&a>=14.19&&a<16.6)return true
    if(z<54.15&&z>46.25&&(Math.abs(a-3)<.14||Math.abs(a-9.42)<.14))return true
    if(z<46.5&&z>39.2&&a>=10.07&&a<16.49)return true
    if(z<43.78&&a>=15.16&&a<20.35)return true
    if(z<45.12&&Math.abs(a-3.76)<1.57)return true
    if(z<39.52&&a>1.305)return true
    return false
  }
  if(a>=59.56)return false
  if(z>10&&z<35.75&&a<11.71&&window.RoseHall?.block(x,z))return true
  if(z>35.62)return a>1.244
  if(z>29.15)return a>11.72||z<29.48&&a>5.54
  if(z>15.95){
    if(a>21.12||a>20.52&&z>25.56&&z<27.86)return true
    if(z>24.22)return z<24.799&&Math.abs(a-3.117)<.785||Math.abs(a-5.395)<.647&&z>28.775
    if(z>21.92)return a<18.25||Math.abs(z-22.58)<.422&&a>20.704
    if(z<16.542&&a>2.014)return true
    if(window.RoseHall?.stairs&&a>5.785&&a<17.646&&Math.abs(z-19.285)<.238)return true
    return false
  }
  if(z>10.22)return a>(window.RoseHall?.stairs?4.79:5.1)||z<10.737&&a>2.024
  if(z>9.45)return a>2.18
  if(z> -17.45){
    if(a>10.62||a>2.19&&z< -16.94)return true
    return a>3.72&&a<8.05&&z<2.1&&z> -9.34
  }
  if(z> -18.65)return a>2.14
  if(a>44.49||z< -41.03)return true
  if(a<2.54&&Math.abs(z+30)<7.96)return true
  if(a>=2.54&&a<3.887&&Math.abs(Math.abs(z+30)-5.521)<1.084)return true
  if(a<6.87||a>43.35)return false
  const lane=Math.abs((a-6.575)%3.73-1.865)
  return lane<1.34&&Math.abs(Math.abs(z+30)-5.52)<3.74
}
// All four rooms are behind the one open door in the front arcade.
// A conservative sight cone keeps the stair landing and Astor Hall visible
// from the street. The solid through-block library occludes the fountain
// and carousel from its central front terrace, and the lions from the lawn.
// Classify private and spatially isolated batches once per streamed group.
const sectionCache=new WeakMap()
function prepareView(group,eye,site){
  if(!group)return
  let c=sectionCache.get(group)
  if(!c){
    c={regions:[],state:-1}
    sectionCache.set(group,c)
    if(group.children.some(o=>o.material?.userData?.libraryRoom)){
      for(const o of group.children){
        const bound=o.geometry?.boundingSphere
        if(o.material?.userData?.bryantDining)continue
        if(o.material?.userData?.libraryRoom)c.regions.push([o,1])
        else if(!o.isInstancedMesh&&bound){
          const z=site.toLocal(bound.center.x,bound.center.z)[1]
          if(z+bound.radius< -46)c.regions.push([o,2])
          else if(z-bound.radius>46)c.regions.push([o,4])
        }
      }
    }
  }
  if(!c.regions.length)return
  const [x,z]=site.toLocal(eye.x,eye.z),a=Math.abs(x),y=eye.y-site.Y
  const inside=z> -44.52&&z<39.3&&a<60.1&&y<36.9
  const entrance=z>=37.57&&a<14.6+Math.max(0,z-39)*.947&&y<21+Math.max(0,z-39)*.79
  const cover=inside&&a<48&&z> -42.33&&y<30.5
  const court=z>38&&a<44&&y<17.4
  const lawn=z< -44.21&&a<48&&y<17.4
  const state=(inside||entrance?1:0)|(cover||court?0:2)|(lawn||cover&&z<15?0:4)
  if(c.state!==state){
    c.state=state
    for(const [m,region] of c.regions)m.visible=!!(region&state)
  }
  window.RoseBooks?.prepare(group,x,z,y)
  window.RoseHall?.prepare(group,x,z,y)
  window.Gottesman?.prepare(group,x,z,y)
  window.BryantDining?.prepare(group,eye,site,state&2)
  if(state&2)window.BryantCarousel?.prepareView(group,eye,site)
}
window.Landmarks.library={bins:['1034194','1091075','1090173','1089784','1090168','1090169'],ignoreBins:['1034194','1091075','1090173','1089784','1090168','1090169'],
  north:-61,lon:-73.98222093411655,lat:40.75319357568527,w:118.846,depth:88.533,h:38.18,
  label:'New York Public Library',block,walk,phased:true,phaseMid:true,
  get exteriorGroups(){return [
    ...(window.BryantPark?.visitors||[]),
    {x:-10.361,z:62.62,y:1.53,yaw:.526,size:2},
    {x:9.425,z:62.926,y:1.53,yaw:1.233,size:3},
    {x:-12.051,z:56.853,y:1.53,yaw:-.627,size:2}
  ]},
  exteriorGuests:[
    {x:5.418,z:56.473,y:1.53,yaw:-2.919,role:'photo'},
    {x:14.476,z:57.154,y:1.53,yaw:2.587,role:'browse'},
    {x:12.527,z:63.451,y:1.53,yaw:1.277,role:'photo'},
    {x:-8.034,z:56.624,y:1.53,yaw:-.804,role:'coffee'},
    {x:6.843,z:45.125,y:4.608,yaw:-2.857,role:'view'}
  ],
  prepareView,
  build(k,b,lod=0){
 const phases=k.phases||((...list)=>list.forEach(f=>f()))
 const {T,group}=k,pi=Math.PI,tau=pi*2,{sin,cos,sqrt}=Math,near=!lod,far=lod===2
 const X=k.box,R=k.rod,P=k.plane,L=k.sphere
 const cache=k.shared.library ||= {},rand=k.rng(1911)
 const chalk=0xeee9de,white=0xf8f4e9,mist=0xdbd5c9,shadow=0x948b81,
  base=0xb5a89a,bronze=0x584431,brown=0x6a3b1c,gold=0xd49945,brass=0xc59243,
  dark=0x271f1b,oak=0x834925,ink=0x252321,leaf=0x32533c,black=0x191817
 const outer={}
 let wallMap=mist
 const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
 // The grain starts at the exact seed following the marble veins and
 // continues through successive scanline strips in a single stream.
 let marbleSeed=4236
 function drawStone(c){
   const seed=()=>((marbleSeed=Math.imul(1664525,marbleSeed)+1013904223>>>0)/4294967296)
   for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
     const x=(i+j%2/2)*128,y=64*j,t=207+seed()*19
     c.fillStyle='rgb('+t+','+(t-4)+','+(t-11)+')';c.fillRect(x,y,128,64)
     c.fillStyle='#665e534f';c.fillRect(x,y,128,1.1);c.fillRect(x,y,1.1,64)
     c.fillStyle='#ffffff88';c.fillRect(x,y+1,128,1)
     for(let l=0;l<12;l++){
       c.fillStyle='rgba(82,79,78,.021)';c.fillRect(x+seed()*118,y+seed()*60,7+seed()*29,seed()*62)
     }
   }
 }
 function mottling(d){
   let s=marbleSeed|0
   for(let j=0;j<d.length;j+=4){
     s=(Math.imul(1664525,s)+1013904223)|0
     const v=(s>>>0)/268435456-8
     d[j]+=v;d[j+1]+=v;d[j+2]+=v
   }
   marbleSeed=s
 }
 function libraryStone(){
   wallMap=k.paintedSurface?.(cache,'marble',512,512,drawStone,mottling,1)||
     texture('marble',512,512,(c,w,h)=>{
       drawStone(c)
       const img=c.getImageData(0,0,w,h)
       mottling(img.data)
       c.putImageData(img,0,0)
     },{},true)
   wallMap.map.wrapS=wallMap.map.wrapT=T.RepeatWrapping
   wallMap.map.repeat.set(.176,.176)
   if(wallMap.userData.shelter)return
 // A shared stone surface in the building frame, including old drip marks
 // beneath the main water table and deep shade beneath the loggia.
   wallMap.userData.shelter=true
   // Unwrapped U is the position along the stair. V above 256 identifies
   // the row and follows the top, rounded front edge, drip and riser.
   const stairShader=`
     uniform sampler2D sasNoise;
     varying vec2 sasStep;
     vec3 sasTreads(vec2 t,out float polished){
       float i=floor(t.y),high=step(9.,i),x=abs(t.x);
       float p=fract(t.y),nose=.694;
       float lead=abs(p-nose);
       vec2 q=vec2(t.x+i*.32,p*.623+i*.426);
       vec2 dx=dFdx(q)/256.,dy=dFdy(q)/256.;
       vec3 dust=textureGrad(sasNoise,q*(5.61/256.),dx*5.61,dy*5.61).rgb;
       vec3 chips=textureGrad(sasNoise,q*(37.41/256.),dx*37.41,dy*37.41).rgb;
       vec3 grit=textureGrad(sasNoise,q*(202./256.),dx*202.,dy*202.).rgb;
       vec2 run=vec2((x+.211*i)*.121,1.321*i);
       float wash=texture2D(sasNoise,run/256.).g;
       float path=1.-smoothstep(.66,1.53,abs(x-mix(.13,1.53,high)));
       path+=.57*(1.-smoothstep(.45,1.66,abs(x-mix(3.34,5.63,high))));
       // The centre blocks span the axis. Joints break bond on each row.
       float seam=(x+mix(1.302,.453,high)+mod(i,2.)*.993)/2.572;
       float joint=abs(fract(seam+.5)-.5)*2.572;
       float aa=max(.002,min(.022,fwidth(x)*.463));
       float grout=1.-smoothstep(.003,.007+aa,joint);
       float damp=1.-smoothstep(.001,.046+.048*chips.b,joint);
       float shine=1.-smoothstep(.007,.043,abs(joint-.026));
       float heel=1.-smoothstep(.0,.108,p);
       float soot=1.-smoothstep(.024,.101,abs(p-.827));
       float rounded=1.-smoothstep(.013,.075,lead);
       float line=smoothstep(.111,.993,p)*(1.-smoothstep(.052,.251,lead));
       float stain=texture2D(sasNoise,vec2((t.x+.088*chips.g)*.031,.277*i)).r;
       float edge=1.-smoothstep(.029,.634,mix(15.683,14.327,high)-x);
       float stop=1.-smoothstep(.0,.083,.994-p);
       float rock=.911+.142*(wash-.5)+.183*(dust.r-.5)+.291*(chips.r-.5)+.51*(grit.g-.5);
       rock*=1.-grout*.602-damp*.176+shine*.115;
       rock*=1.-.371*heel-.276*stop-.211*soot-.322*edge;
       rock*=1.-(.068+.142*stain)*step(.812,p)+line*.068;
       rock+=rounded*.111+.084*path*step(p,nose);
       vec3 tone=mix(vec3(.698,.672,.629),vec3(.718,.672,.604),dust.b);
       tone*=1.-vec3(.049,.117,.167)*damp*stain;
       tone.r+=.029*(chips.g-.5);
       polished=clamp(.181*path+.273*rounded+.096*(1.-damp),.0,.713);
       return tone*max(rock,.106);
     }
   `
   wallMap.customProgramCacheKey=()=> 'SASB-veins-treads'
   wallMap.onBeforeCompile=q=>{
     q.uniforms.sasb={value:inv}
     q.uniforms.sasNoise={value:k.shared?.grassScan?.noise||wallMap.map}
     q.vertexShader='uniform mat4 sasb; varying vec3 sasP; varying vec2 sasStep;\n'+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       sasP=(sasb*modelMatrix*vec4(position,1.)).xyz;
       sasStep=vec2(uv.x,uv.y-256.);
     `)
     q.fragmentShader='varying vec3 sasP;\n'+stairShader+q.fragmentShader.replace('#include <map_fragment>',`
       float sasPolish=0.;
       if(sasStep.y>=0.){
         diffuseColor.rgb=sasTreads(sasStep,sasPolish);
       }else{
         #include <map_fragment>
       }
     `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=max(.32,roughnessFactor-sasPolish);
     `).replace('#include <opaque_fragment>',`
       if(sasStep.y<0.){
       vec3 pM=sasP;
       float aM=abs(pM.x), zM=pM.z;
       float bayM=abs(mod(pM.x+3.75,7.5)-3.75);
       float underM=(1.-smoothstep(10.3,12.8,aM))*smoothstep(36.8,37.6,zM)*(1.-smoothstep(38.2,43.62,zM))*(1.-smoothstep(15.,16.85,pM.y));
       float lipM=(1.-smoothstep(.0,.48,abs(pM.y-18.997)))+.77*(1.-smoothstep(.0,.58,abs(pM.y-3.65)));
       vec2 uvM=vec2(mix(pM.x,pM.z,step(57.,aM))*.77,pM.y*.089);
       float veinM=texture2D(map,uvM+vec2(.003*sin(pM.y*2.7),.0)).r;
       float wearM=clamp(.80-veinM,.0,.41);
       float contactM=1.-smoothstep(0.,.52,pM.y-1.48);
       if(pM.y<4.66&&aM<15.1&&zM>38.)contactM=1.-smoothstep(.36,1.26,14.34-aM);
       outgoingLight*=1.-.17*contactM-.21*lipM-.093*wearM-lipM*.25*wearM;
       outgoingLight*=1.-underM*(.32+.27*smoothstep(1.75,2.58,bayM));
       if(zM>42.6&&zM<55.58&&aM>14.22&&aM<16.51&&pM.y<5.32){
          // Vertical streaks below the overhanging coping, wear on
          // the outside face, and dirt trapped where each riser meets it.
          vec2 stoneM=vec2(zM*.816,pM.y*.182);
          vec3 runM=texture2D(sasNoise,stoneM*.183).rgb;
          float groundM=1.528+3.08*clamp(ceil((54.009-zM)*18./7.6)/18.,0.,1.);
          float stepM=1.-smoothstep(.0,.246,pM.y-mix(groundM,1.528,step(15.,aM)));
          float topM=1.-smoothstep(.0,.245,abs(pM.y-4.873));
          float wetM=smoothstep(.547,.833,runM.g)*smoothstep(4.12,4.824,pM.y);
          outgoingLight*=vec3(1.,.994,.982)*(1.011-.199*topM-.394*stepM-.075*runM.r-.133*wetM);
       }
       if(zM>37.8&&abs(pM.y-1.528)<.003){
          // Multiple bands of bluestone, a pale granite processional axis
          // and shadows settling at the foot of the two monuments.
          float lineM=abs(aM-14.8);
          vec2 fieldM=vec2(aM*.77,zM*1.26);
          vec2 bevelM=abs(fract(fieldM+.5)-.5);
          vec2 filterM=clamp(fwidth(fieldM),vec2(.002),vec2(.081));
          vec2 groutM=(1.-smoothstep(vec2(.0),.006+.779*filterM,bevelM))*min(vec2(1.),.016/filterM);
          vec3 tonesM=texture2D(sasNoise,(floor(fieldM)+.481)*.117).rgb;
          float wearGrid=texture2D(sasNoise,pM.xz*.1833).r;
          float stoneM=.927+.061*tonesM.r+.089*wearGrid;
          float slabM=stoneM*(1.-(.421-.081*tonesM.g)*max(groutM.x,groutM.y));
          vec3 graniteM=mix(vec3(.93,.94,.98),vec3(.584,.642,.707),smoothstep(14.1,14.22,aM));
          if(lineM<.24||abs(zM-56.)<.26||abs(zM-62.)<.22)graniteM=vec3(.864,.875,.884);
          float lionM=length(max(vec2(abs(aM-16.78)-.96,abs(zM-64.936)-1.95),0.));
          float shadeM=smoothstep(.0,.77,min(lionM,max(65.64-zM,15.74-aM)));
          outgoingLight*=graniteM*slabM*(.53+.47*shadeM);
       }
       }
       #include <opaque_fragment>
     `)
   }
 }
 function finish(id,fragment){
   if(cache[id])return cache[id]
   const m=new T.MeshBasicMaterial({vertexColors:true})
   m.userData.noShadow=m.userData.libraryRoom=true
   // Share the terrain shader's centroid depth interpolation. At a
   // grazing angle a bookcase edge at the multisample boundary might
   // otherwise leak its colour through the opaque library facade.
   m.defines={...m.defines,TERRAIN_DEPTH:1}
   m.customProgramCacheKey=()=> 'nypl-'+id
   m.onBeforeCompile=q=>{
     q.uniforms.nyLocal={value:inv}
     const pre='uniform mat4 nyLocal;varying vec3 nyP;varying vec3 nyN;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       nyP=(nyLocal*modelMatrix*vec4(position,1.)).xyz;
       nyN=mat3(nyLocal*modelMatrix)*normal;
     `)
     q.fragmentShader=pre+`
       float h2(vec2 v){vec3 d=fract(vec3(v.xyx)*.1031);d+=dot(d,d.zyx+31.7);return fract((d.x+d.y)*d.z);}
       float n2(vec2 v){vec2 i=floor(v),d=fract(v);d=d*d*(3.-2.*d);return mix(mix(h2(i),h2(i+vec2(1,0)),d.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),d.x),d.y);}
       float pool(vec2 p){return 1./(1.+dot(p,p));}
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 N=normalize(nyN);
       vec3 eye=normalize(nyP-(nyLocal*vec4(cameraPosition,1.)).xyz);
       vec3 D=reflect(eye,N);
       vec3 p=nyP-vec3(0.,17.27,-30.);
       float x=abs(p.x),z=abs(p.z);
       ${fragment}
       #include <opaque_fragment>
     `)
   }
   return cache[id]=m
 }
 const stone=finish('lime',`
   vec2 u=abs(N.y)>.54?p.xz:vec2(abs(N.x)>.72?p.z:p.x,p.y);
   vec2 st=u/vec2(1.11,.48);st.x+=.5*mod(floor(st.y),2.);
   vec2 border=abs(fract(st+.5)-.5);
   float joint=1.-smoothstep(.0,.011,min(border.x*2.,border.y));
   float v=n2(u*2.)*.08+n2(u*22.)*.104+.12*h2(floor(st));
   float arch=pool(vec2((mod(p.x+4.905,9.81)-4.905)*.31,(p.y-10.)*.31));
   vec3 bounce=vec3(.493,.387,.276)*(.84+.29*N.y+.084*N.x);
   bounce+=vec3(.52,.77,1.31)*arch*smoothstep(6.,12.,z)*float(z<13.);
   bounce+=vec3(.79,.49,.22)*pool(vec2((z-6.3)*.3,(p.y-10.)*.47));
   bounce+=vec3(.38,.26,.154)*float(z>13.)*(.2+pool(vec2((x-4.)*.43,(p.y+3.)*.4)));
   if(nyP.z>9.8){
     // Vermont marble takes amber uplight from six bronze standards and
     // a blue-white return from the elevated windows on the portico side.
     float level=nyP.z>21.9?4.61+clamp((x-5.6)/12.2,0.,1.)*6.33:17.27-clamp((x-5.6)/12.2,0.,1.)*6.33;
     if(nyP.z>29.34)level=4.61;
     float up=max(0.,nyP.y-level);
     float west=pool(vec2((x-4.403)*.624,(nyP.z-24.991)*.661));
     float east=pool(vec2(min(abs(x-2.677),abs(x-8.172))*.789,(nyP.z-34.021)*.659));
     float rise=pool(vec2((x-8.621)*.277,(nyP.z-31.71)*.538));
     float lampWell=pool(vec2((x-4.403)*.686,(nyP.y-8.31)*.704))*smoothstep(17.,23.,nyP.z);
     float amber=(west+east)*pool(vec2((nyP.y-8.37)*.628,0.));
     float sun=pool(vec2((nyP.z-35.4)*.436,(nyP.y-9.)*.346));
     float roof=pool(vec2((nyP.y-14.861)*.53,(nyP.z-30.77)*.421));
     float warm=pool(vec2((x-11.4)*.236,(nyP.z-22.67)*.312));
     vec2 drift=u*mat2(.782,-.413,.342,.967);
     float chalk=n2(drift*1.7);
     float thread=n2(drift*3.65+n2(drift*.876)*3.53);
     float vein=max(0.,1.-abs((thread-.5)*21.))*smoothstep(.29,.91,chalk)*.127;
     float layer=1.-vein+.182*(n2(drift*.84+thread)-.5)+.118*(h2(floor(st))-.5);
     float edge=mix(.61,1.,smoothstep(.069,.911,up));
     if(N.y>.88){
        float wx=min(abs(nyP.z-23.7),abs(nyP.z-29.27));
        edge=nyP.z>29.35?.82+.18*clamp(11.3-x,0.,1.):.54+.46*smoothstep(.2,.7,wx);
     }
     float sheen=pow(max(0.,dot(D,normalize(vec3(.0,.46,.913)))),22.);
     bounce=vec3(.341,.261,.182)*(.87+.206*N.y-.092*N.x)+sun*vec3(.242,.34,.49)+vec3(.329,.239,.157)*rise+warm*vec3(.28,.218,.129);
     bounce+=vec3(.82,.539,.251)*(lampWell*.66+amber*1.68+roof*.706);
     bounce*=edge*layer;
     outgoingLight=outgoingLight*bounce*(.742+v-.198*joint)+vec3(.206,.224,.272)*sheen*.414;
     if(N.y>.988&&abs(nyP.y-4.61)<.013){
        // Stone tiles are cut on a shallow diagonal. Their polish breaks up
        // the projected candle and window streaks progressively with depth.
        vec2 pattern=mat2(.706,.708,-.708,.706)*vec2(p.x,nyP.z-30.)/1.236;
        vec2 kq=abs(fract(pattern+.5)-.5);
        float grout=1.-smoothstep(.002,.007,min(kq.x,kq.y));
        float cut=1.-smoothstep(.034,.057,kq.x+kq.y);
        float wear=.77+.154*h2(floor(pattern))+.079*n2(u*3.296);
        vec3 R=normalize(D+.018*vec3(thread-.4,0.,chalk-.5));
        vec3 hit=nyP+R*(3.753/max(.12,R.y));
        float rx=abs(hit.x);
        float candle=pool(vec2((rx-4.403)*1.33,(hit.z-24.991)*1.49))+
            pool(vec2(min(abs(rx-2.677),abs(rx-8.172))*1.418,(hit.z-34.021)*1.5));
        float aisle=pool(vec2((rx-8.125)*.66,(hit.z-31.28)*.98));
        float horizon=smoothstep(.0,.35,R.z);
        float col=abs(mod(hit.x+2.067,4.134)-2.067);
        float portal=pool(vec2(col*.661,(hit.z-35.23)*.356))*horizon;
        float footing=smoothstep(.24,.63,min(length(vec2(x-4.403,nyP.z-24.991)),length(vec2(min(abs(x-2.677),abs(x-8.172)),nyP.z-34.021))));
        float curvature=.55+.45*smoothstep(.0,1.615,min(abs(nyP.z-23.399),abs(nyP.z-35.417)));
        float pier=1.-.46*pool(vec2((x-5.397)*2.74,(nyP.z-29.355)*2.31));
        vec3 granite=vec3(.377,.275,.188)*wear*layer*curvature*pier;
        granite*=1.-.142*grout-.528*cut;
        granite+=vec3(.455,.343,.258)*portal+vec3(.461,.29,.158)*(candle*.673+aisle*.43);
        granite+=vec3(.202,.118,.057)*(west+east);
        outgoingLight=granite*(.462+.538*footing);
     }
   }else{
      if(z>13.)bounce+=vec3(.42,.52,.61)*smoothstep(4.,12.,p.y);
      float jamb=smoothstep(.05,.45,abs(mod(p.x+4.905,9.81)-4.905)-2.66);
      float corner=smoothstep(.02,2.23,max(45.27-x,11.88-z));
      float jointOcclusion=.62+.38*smoothstep(0.,1.18,15.02-p.y);
      float rail=.74+.26*smoothstep(.02,1.36,abs(p.y-4.01));
      float dentil=.78+.22*abs(N.y);
      float calcite=n2(u*vec2(1.37,3.76)+n2(u*3.341)*.721);
      float veins=pow(abs(2.*calcite-1.),6.);
      if(z<13.&&p.y>3.){
         // Cool tangential light in the jambs, warmer on the return walls.
         float high=smoothstep(5.,11.,z);
         float flicker=.71+.21*h2(floor(st))+.16*calcite;
         vec3 readStone=vec3(.584,.419,.257)*(.92+.29*N.y+.08*N.x)+
              vec3(.231,.138,.084)*pool(vec2((abs(p.z)-6.51)*.66,(p.y-9.43)*.779));
         readStone+=vec3(.18,.29,.459)*arch*high*(1.-.56*jamb);
         readStone+=vec3(.52,.68,.848)*high*arch*(.2+.74*abs(N.x));
         readStone+=vec3(.1,.139,.167)*(.74+.26*flicker)*high;
         bounce=readStone*jointOcclusion*rail*(.65+.35*corner)*flicker;
         bounce*=1.-.089*veins;
         if(p.y>14.3)bounce*=dentil;
      }
      outgoingLight*=bounce*(.751+v-.18*joint);
   }
 `)
 const trim=finish('oak',`
   vec2 u=abs(N.y)>.6?p.xz:vec2(abs(N.x)>.62?p.z:p.x,p.y);
   vec2 grain=abs(N.y)>.6?u:(abs(N.x)>.62?u:vec2(u.y,u.x));
   float wood=n2(grain*vec2(49.,2.)+n2(u*2.)*1.37);
   float lamp=pool(vec2((mod(x-8.44+1.865,3.73)-1.865)*2.15,(abs(z-5.52)-2.9)*.16));
   float sheen=pow(max(0.,dot(D,normalize(vec3(.15,.66,sign(D.z))))),14.);
   float light=pool(vec2((z-10.7)*.81,(p.y-2.39)*.59));
   vec3 gi=vec3(.765,.569,.446)*(.9+.26*N.y-.095*N.z);
   gi+=vec3(1.37,.92,.56)*(light+lamp*.65)*float(p.y<6.);
   gi+=vec3(.31,.34,.48)*smoothstep(3.,10.,p.y);
   if(z<12.&&p.y<1.4){
     // Brass shade casts a short elliptical cone across a polished oak desk.
     vec2 offset=vec2(mod(x-6.575,3.73)-1.865,mod(abs(z-5.52)+.0,1.693)-.8465);
     gi*=.59+.36*smoothstep(.24,.95,p.y);
     if(x>7.&&z>1.85&&z<9.12){
        gi+=vec3(1.87,1.34,.68)*pool(offset*vec2(3.9,2.41))*smoothstep(.76,.83,p.y);
        if(N.y>.89)gi*=1.-.48*(1.-smoothstep(.12,.37,length(offset)));
     }
   }
   float grainVein=.5+.5*sin(grain.x*704.+wood*13.+n2(grain*vec2(10.31,2.13))*9.);
   float veinSharp=1.-smoothstep(.0006,.006,length(fwidth(grain)));
   float reflected=0.;
   if(z>12.)gi*=.76+.19*N.y;
   else{
      // Localized light with a sharp reflected glint under the lamp.
      // Darken the nosings, book cradle and table edges at contact.
      if(p.y<1.41&&z>1.87&&x>7.&&x<42.7&&z<9.13){
         vec2 o=vec2(mod(x-6.575,3.73)-1.865,mod(abs(z-5.52),1.693)-.8465);
         float rim=1.-smoothstep(.57,.61,abs(o.x));
         float seat=1.-smoothstep(.044,.11,abs(p.y-.846));
         float mask=1.-.57*(1.-smoothstep(.111,.26,length(o)))*seat;
         mask*=1.-.51*(1.-smoothstep(-.006,.105,max(abs(p.x-8.082)-.194,abs(p.z+2.7025)-.281)))*seat;
         gi*=mask*(.66+.26*rim)*vec3(.91,.863,.789);
         if(N.y>.95){
            vec3 look=p+D*((1.206-p.y)/max(.01,D.y));
            vec2 oref=vec2(mod(abs(look.x)-6.575,3.73)-1.865,mod(abs(abs(look.z)-5.52),1.693)-.8465);
            reflected=pool(oref*vec2(8.3,5.1)+.08*wood)*.675*mask*seat;
         }
      }else if(p.y<6.){
          float shelf=pool(vec2((z-10.81)*1.33,(p.y-3.25)*.61));
          float edge=.48+.52*smoothstep(0.,1.3,p.y);
          float end=.71+.29*smoothstep(.05,1.46,45.09-x);
          gi*=edge*end*(.708+.21*shelf)*vec3(.92,.985,1.03);
      }
   }
   outgoingLight*=gi*(.607+.473*wood+veinSharp*(grainVein*.119-.041));
   outgoingLight+=vec3(.124,.142,.188)*sheen+vec3(.757,.548,.281)*reflected;
 `)
 const tiles=finish('tiles',`
   vec2 a=mat2(.707,-.707,.707,.707)*p.xz/.2286;
   vec2 b=abs(fract(a+.5)-.5);
   float grout=1.-smoothstep(.003,.019,min(b.x,b.y));
   float v=.78+.27*h2(floor(a))+.127*n2(p.xz*48.);
   float d=abs(z-5.52),lane=abs(mod(x-6.575,3.73)-1.865);
   float shade=1.-.59*(1.-smoothstep(.48,1.74,lane))*(1.-smoothstep(3.5,4.19,d))*smoothstep(6.3,7.2,x);
   shade*=.61+.39*smoothstep(0.,1.23,max(x-2.28,z-7.72));
   if(z>12.)shade=1.-.51*(1.-smoothstep(1.99,2.77,abs(x-5.9)))*(1.-smoothstep(5.49,6.37,abs(nyP.z+3.64)));
   vec3 td=outgoingLight*v;
   td=mix(td,vec3(.17,.086,.052),grout*.63);
   vec3 q=p+D*((11.78*sign(D.z)-p.z)/(D.z+.00001));
   float window=pool(vec2((mod(q.x+4.905,9.81)-4.905)*.61,(q.y-10.)*.34));
   float glow=pool(vec2((x-5.3)*.58,(mod(nyP.z+2.32,10.)-5.)*.62));
   if(z<12.){
      float posts=length(vec2(abs(lane-.922)-.181,abs(mod(z-2.139,1.127)-.5635)-.182));
      float row=smoothstep(6.,7.,x)*(1.-smoothstep(3.21,3.78,d));
      shade*=1.-.62*(1.-smoothstep(.016,.19,posts))*row;
      shade*=.75+.25*smoothstep(.01,1.06,11.13-z);
   }
   float scuff=n2(p.xz*4.1);
   float lampShift=pool(vec2((z-6.6)*2.9,(mod(x+4.905,9.81)-4.905)*1.61));
   vec3 terra=td*shade*(.679+.38*smoothstep(6.,10.,z))*(.871+.179*scuff);
   outgoingLight=terra+(z<12.?vec3(.118,.148,.198)*window:vec3(.212,.168,.091)*glow)*shade;
   outgoingLight+=vec3(.065,.041,.024)*lampShift*shade;
 `)
 const glowing=cache.glight ||= new T.MeshBasicMaterial({vertexColors:true})
 glowing.userData.noShadow=true
 const lamp=new T.Color(3.9,2.39,1.16),sun=new T.Color(2.6,3.6,4.1)
 const V=T.Vector3, M=T.Matrix4, A=new V(),B=new V(),C=new V(),up=new V(0,1,0),m4=new M(),q=new T.Quaternion(),e=new T.Euler()
 const cube=new T.BoxGeometry(),shell=new T.BoxGeometry(),pane=new T.PlaneGeometry(),bead=new T.SphereGeometry(1,7,4),cylinders={}
 const paint=new T.Color()
 shell.setIndex([0,2,1,2,3,1,4,6,5,6,7,5,16,18,17,18,19,17,20,22,21,22,23,21])
 function post(x,y,z,w,h,d,c,m=trim){add(shell,c,m,pose(x,y,z,w,h,d,0,0,0))}
 // Recessed frames are flush with their backing. Keep only the exposed
 // three faces of each bar, packed in the same material batch as the trim.
 function barGeometry(vertical){
   const g=new T.BufferGeometry(),p=[],idx=[]
   for(const i of vertical?[0,1,4]:[2,3,4]){
     const j=p.length/3
     for(let n=i*4;n<i*4+4;n++)p.push(...A.fromBufferAttribute(cube.attributes.position,n).toArray())
     idx.push(j,j+2,j+1,j+2,j+3,j+1)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
   return g
 }
 const mullion=barGeometry(true),transom=barGeometry(false)
 function bar(x,y,z,w,h,d,c){k.add(w<h?mullion:transom,c,pose(x,y,z,w,h,d,0,0,0))}
 function add(g,tint,mat,pose){
   if(mat.vertexColors){
     const n=g.attributes.position.count
     let attr=g.attributes.color
     if(!attr)g.setAttribute('color',attr=new T.BufferAttribute(new Float32Array(3*n),3))
     if(tint?.isColor)paint.copy(tint);else paint.setHex(tint)
     for(let j=0;j<n;j++)attr.setXYZ(j,paint.r,paint.g,paint.b)
   }
   k.add(g,mat===outer?tint:mat,pose)
 }
 function pose(x,y,z,w,h,d,ry,rx,rz){
   return m4.compose(A.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),C.set(w,h,d))
 }
 function box(x,y,z,w,h,d,c,m=stone,ry=0,rx=0,rz=0){
   add(cube,c,m,pose(x,y,z,w,h,d,ry,rx,rz))
 }
 function dot(x,y,z,w,h,d,c,m=trim){
   add(bead,c,m,pose(x,y,z,w,h,d,0,0,0))
 }
 function cylinder(n){return cylinders[n] ||= new T.CylinderGeometry(1,1,1,n,1,n<=7)}
 function rod(x,y,z,X,Y,Z,r,c,m=trim,n=7){
   const len=B.set(X-x,Y-y,Z-z).length()
   if(len<.0001)return
   add(cylinder(n),c,m,m4.compose(A.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,B.normalize()),C.set(r,len,r)))
 }
 function face(x,y,z,w,h,m,ry=0,rx=0,c=0xffffff){
   add(pane,c,m,pose(x,y,z,w,h,1,ry,rx,0))
 }
 function mesh(p,idx,uv,tint,m=stone){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);add(g,tint,m)
 }
 function arch(x,y,z,w,h,r,d,col,m=stone,n=24,top=0){
   const p=[],idx=[]
   for(let i=0;i<=n;i++){
     const a=i*pi/n,x1=x+w*cos(a),y1=y+h*sin(a)
     p.push(x1,y1,z,top?x1:x+(w+r)*cos(a),top||y+(h+r)*sin(a),z,x1,y1,z-d)
     if(i){
       const j=i*3
       idx.push(j-3,j-2,j,j,j-2,j+1)
       if(d)idx.push(j-3,j,j-1,j,j+2,j-1)
     }
   }
   mesh(p,idx,[],col,m)
 }
 function arcDisk(x,y,z,w,h,c,m,n=20){
   add(new T.CircleGeometry(1,n),c,m,pose(x,y,z,w,h,1,0,0,0))
 }

 function texture(id,w,h,draw,opts={},std=false,defer=false){
   if(cache[id])return cache[id]
   // Marble, grass and the cloud paintings sample their pixels. Give those
   // textures CPU-backed canvases so they cannot drain the city render queue.
   let t
   if(typeof OffscreenCanvas==='function'){
     const sheet=new OffscreenCanvas(w,h),ctx=sheet.getContext('2d',{willReadFrequently:true})
     if(ctx){
       draw(ctx,w,h)
       t=new T.CanvasTexture(sheet)
       t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
     }
   }
   t ||= k.tex(w,h,draw,true)
   const m=std?new T.MeshStandardMaterial({map:t,...opts}):new T.MeshBasicMaterial({map:t,...opts})
   if(!std)m.userData.noShadow=true
   if(/^(panes|cityglass|stacks|coffer|panel|dial|greek-key|folio|public-catalog|printing\d|cardfile)$/.test(id)){
     m.userData.libraryRoom=true
     m.defines={...m.defines,TERRAIN_DEPTH:1}
   }
   if(!defer)cache[id]=m
   return m
 }
 function lathe(x,y,z,profile,c,m,n=16){
   add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),c,m,pose(x,y,z,1,1,1,0,0,0))
 }
 function text(c,msg,x,y,w,h,color,family='Georgia'){
   c.save();c.font='90px '+family;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
   c.translate(x,y);c.scale(w/(msg.length*81),h/67)
   for(let j=0;j<msg.length;j++)c.fillText(msg[j],81*(j-(msg.length-1)/2),0)
   c.restore()
 }
 // Keep typography in one material. UV bounds leave a tiny mip gutter.
 const letters=new T.PlaneGeometry(),typeset=cache.signLayout ||= new Map()
 function sign(msg,x,y,z,w,h,f='#fae4bb',bg='#433224'){
   if(!near)return
   const sheet=texture('inscriptions',1536,1024,()=>{})
   let n=typeset.get(msg)
   if(n==null){
     n=typeset.size;typeset.set(msg,n)
     const g=sheet.map.image.getContext('2d')
     g.save();g.translate(n%3*512,Math.floor(n/3)*64)
     g.fillStyle=bg;g.fillRect(0,0,512,64)
     // The carved quotation occupies the same single atlas cell as
     // its former title. Preserve every cell for the reading rooms.
     if(msg==='BEAUTY'||msg==='TRUTH'){
       const lines=msg==='BEAUTY'?['BEAUTY','OLD YET EVER NEW','ETERNAL VOICE','AND INWARD WORD']
         :['BUT ABOVE ALL THINGS','TRUTH','BEARETH AWAY','THE VICTORY']
       lines.forEach((line,j)=>{
         const wide=line===msg?36:23,high=line===msg?11.2:8.8
         text(g,line,257,12+j*14,line.length*wide,high,'#fff6e4')
         text(g,line,256,11+j*14,line.length*wide,high,f)
       })
     }else{
       if(z>38&&y>10)text(g,msg,257,34,473,31,'#fff8e8')
       text(g,msg,256,32,473,31,f)
     }
     g.restore()
     sheet.map.needsUpdate=true
   }
   for(let i=0;i<4;i++)letters.attributes.uv.setXY(i,(n%3*512+(i%2?508:4))/1536,1-(Math.floor(n/3)*64+(i<2?4:60))/1024)
   const paper=z>38&&y>10?(cache.incised ||= new T.MeshStandardMaterial({map:sheet.map,roughness:.91})):sheet
   add(letters,white,paper,pose(x,y,z,w,h,1,0,0,0))
 }
 // Graded stone, bronze straps and undercut leaves. Neighbouring faces
 // share the existing opaque paint batch. No transparent relief cards.
 function relief(){
   const p=[],rgb=[],idx=[],colour=new T.Color()
   function sheet(n,m,point,c,wrap=false){
     let row=p.length/3
     const width=wrap?n:n+1
     colour.setHex(c)
     for(let j=0;j<=m;j++){
       for(let i=0;i<width;i++){
         const [x,y,z,l=1]=point(i/n,j/m,i,j)
         p.push(x,y,z);rgb.push(colour.r*l,colour.g*l,colour.b*l)
       }
       if(j)for(let i=0;i<n;i++){
         const a=row-width+i,b=row-width+(i+1)%width
         idx.push(a,b,a+width,b,b+width,a+width)
       }
       row+=width
     }
   }
   function turn(x,y,z,profile,c,n=16){
     sheet(n,profile.length-1,(u,v,i,j)=>{
       const [r,h,l=1]=profile[j]
       return [x+r*sin(u*tau),y+h,z+r*cos(u*tau),l]
     },c,true)
   }
   // Extrude a mitred square section up the moulding. A row gives the
   // elevation, both half-spans and the daylight reaching the next bed.
   function course(x,z,rows,c){
     for(let j=1;j<rows.length;j++){
       const [h,w,d,l=1,top=c]=rows[j]
       const [a,b,e]=rows[j-1]
       for(let f=0;f<4;f++){
         const i=p.length/3
         colour.setHex(top)
         for(const t of [0,1])for(const s of [-1,1]){
           const u=t?w:b,v=t?d:e
           p.push(x+(f===0?s*u:f===1?u:f===2?-s*u:-u),t?h:a,z+(f===0?v:f===1?-s*v:f===2?-v:s*v))
           const shade=(f===0?1:f===2?.89:.953)*l
           rgb.push(colour.r*shade,colour.g*shade,colour.b*shade)
         }
         idx.push(i,i+1,i+2,i+1,i+3,i+2)
       }
     }
   }
   function rose(x,y,z,r,d,c,n=16){
     sheet(n,3,(u,v,i,j)=>{
       const h=i%2,a=u*tau,s=[1,.762-.162*h,.406,.009][j]
       return [x+s*r*cos(a),y+s*r*sin(a),z+d*[0,.733-h*.45,.332,1][j],
          [.6,1.13-h*.437,.612,1.17][j]]
     },c,true)
   }
   function emit(material=k.pigments){
     if(!idx.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
     g.setIndex(idx)
     k.add(g,material)
   }
   return {sheet,turn,course,rose,emit}
 }
 function allegory(x,y,z){
   const rock=0xdfd7c9
   X(x,y+.11,z,.973,.231,.914,mist)
   if(!near){X(x,y+1.68,z,.691,2.9,.56,mist);return}
   lathe(x,y,z,[[.42,.161],[.392,.682],[.28,1.88],[.35,2.391],[.21,2.56],[.16,2.81]],rock,outer,11)
   dot(x,y+2.986,z+.036,.244,.327,.25,rock,outer)
   dot(x,y+3.157,z,.292,.233,.268,mist,outer)
   R(x-.274,y+2.43,z,x-.526,y+1.82,z+.191,.127,rock)
   R(x-.522,y+1.82,z+.191,x+.119,y+2.004,z+.296,.112,rock)
   R(x+.27,y+2.42,z,x+.531,y+2.08,z+.106,.141,rock)
   R(x+.531,y+2.08,z+.106,x+.306,y+1.608,z+.217,.116,rock)
   for(let j=-2;j<=2;j++)R(x+.118*j,y+1.971,z+.237,x+.169*j,y+.227,z+.417-.052*j*j,.066,white,6)
 }
 // Interpretations of MacMonnies' seated groups, with the horse wing on
 // the south pedestal and the bearded sage and sphinx on the north.
 // https://www.si.edu/object/truth-sculpture%3Asiris_ari_17851
 // https://www.si.edu/object/beauty-sculpture%3Asiris_ari_17852
 function fountainFigure(s,x){
   const ivory=0xe7dfd2,stone=0xd7cec0,veil=0xccc2b2,damp=0x8a8176
   const beauty=s<0
   group(x,5.445,39.035,0,()=>{
     const {sheet,course,emit}=relief()
     // Elliptical sections sit farther forward at the knees, deeper in
     // the folds. Cut the grooves into the robe rather than gluing strips on it.
     function carve(rows,c=ivory,n=10,pleats=0){
       sheet(n,rows.length-1,(u,v,i,j)=>{
         const [h,X,Z,w,d,l=1]=rows[j],t=tau*u
         const fold=pleats*cos(t*5-h*3.48),r=1+.128*fold
         return [X+w*sin(t)*r,h,Z+d*cos(t)*r,l*(.946+.19*fold+.087*cos(t))]
       },c,true)
     }
     // A transported ring holds the wrists, ankles and reins together
     // through a change in the direction of a carved limb.
     const axis=new T.Vector3(),U=new T.Vector3(),V=new T.Vector3()
     function sweep(path,c=ivory,n=7){
       sheet(n,path.length-1,(u,v,i,j)=>{
         const [X,Y,Z,r,l=1]=path[j]
         if(!i){
           const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)]
           axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
           if(!j)U.set(0,0,1)
           V.crossVectors(axis,U).normalize()
           U.crossVectors(V,axis)
         }
         const t=u*tau,h=r*cos(t),d=r*sin(t)
         return [X+U.x*h+V.x*d,Y+U.y*h+V.y*d,Z+U.z*h+V.z*d,l]
       },c,true)
     }
     course(0,-.046,[[-.024,1.126,.749],[.084,1.131,.749,.72],[.164,1.018,.694],[.172,.003,.003,.76]],stone)
     carve([[.147,0,-.025,1.033,.58,.61],[.362,.043,-.04,.981,.587],
       [.794,.051,-.122,.936,.453],[1.337,.064,-.092,.894,.418,.57],
       [1.542,.051,-.086,.621,.329,.75]],veil,14,.55)
     if(beauty){
       // The bowed head of Pegasus emerges on the viewer's left.
       sweep([[-.623,.339,-.034,.22],[-.763,1.192,-.049,.329],
         [-.923,1.874,.082,.361],[-.947,2.089,.282,.31],
         [-.851,1.998,.479,.301],[-.73,1.69,.626,.196],
         [-.694,1.489,.729,.164],[-.66,1.414,.763,.03]],stone,9)
       for(let t of side){
         sweep([[-.943+.142*t,2.08,.219,.097],[-.986+.177*t,2.3,.207,.065],[-.96+.211*t,2.473,.131,.008]],ivory,5)
         dot(-.85+t*.227,1.953,.616,.059,.051,.052,damp,outer)
         dot(-.689+t*.091,1.51,.853,.031,.051,.025,damp,outer)
       }
       // Swept flight feathers cut into the edge of a single wing.
       sheet(22,5,(u,v,i,j)=>{
          const h=i%2,l=sin(pi*v)
          return [.14+.913*u+v*(.22-.095*u)+.122*l,
            .786+.44*u+v*(1.487+1.18*u-.218*h),.179-.304*v+.127*l+.079*h,
            (.58+.5*v)*(.68+.42*h)]
       },ivory)
       sweep([[1.077,.936,.045,.099],[1.215,1.922,.083,.136],[1.257,2.608,.023,.124],
         [1.221,3.217,-.093,.081],[1.207,4.011,-.167,.009]],stone)
     }else{
       // The enigmatic sphinx, with a banded head-dress and a pair of feet.
       carve([[.163,-.831,.235,.27,.207,.71],[.467,-.838,.193,.265,.237],
         [1.026,-.837,.093,.28,.301],[1.254,-.856,.19,.373,.353],
         [1.797,-.86,.126,.274,.241],[2.036,-.89,.176,.328,.324],
         [2.117,-.899,.184,.134,.181]],veil)
       carve([[1.413,-.851,.494,.071,.042],[1.567,-.851,.434,.2,.174],
         [1.876,-.861,.42,.222,.199],[1.991,-.881,.34,.194,.184]],ivory,8)
       for(let j=0;j<3;j++)bar(-.878,1.95+.055*j,.503,.652-.033*j,.041,.218,stone)
       for(let t of side){
         dot(-.842+t*.204,.249,.429,.167,.132,.314,stone,outer)
         dot(-.859+t*.096,1.797,.587,.051,.021,.019,damp,outer)
       }
       dot(-.863,1.715,.616,.041,.061,.039,stone,outer)
       // Striated cloth sweeping from the seat to beneath the raised arm.
       sheet(14,5,(u,v,i,j)=>{
         const f=i%2
         return [.211+.757*u+.199*v+.102*sin(3*v),
            .383+.753*u+v*(1.207+.532*u),.269-.148*v+.123*sin(4*v)-.083*f,
            (.86-.318*f)*(.737+.369*v)]
       },ivory)
     }
     // One foot on the base, the other braced higher. Both knees turn
     // away from the animal, breaking the silhouette against the niche.
     for(const t of side){
       const high=t>0?.273:0,u=.38*t+.129,footX=u+.129*t,footY=.276+high
       sweep([[u-.153,1.403,.087,.242,.72],[u-.094,1.359+.5*high,.411,.279],
         [u,1.361+high,.774,.231],[u+.062*t,1.119+high,.757,.212],
         [u+.143*t,.87+high,.669,.172],[footX,footY+.166,.703,.108],
         [footX,footY,.783,.109],[footX+.052*t,footY-.078,.993,.104],
         [footX+.084*t,footY-.076,1.085,.016]],ivory)
     }
     // A broad, sloping fold over the thighs and trailing down one side.
     carve([[.142,.054,.553,.365,.237,.73],[.392,.055,.603,.331,.277],
        [.823,.056,.554,.285,.193],[1.115,.004,.511,.339,.264,.74],
        [1.306,.032,.456,.51,.429],[1.487,.05,.419,.631,.477],
        [1.65,.154,.389,.591,.436],[1.724,.077,.137,.481,.386,.83],
        [1.882,.017,.086,.423,.322]],stone,16,1)
     sweep([[-.527,1.591,.132,.117],[-.455,1.47,.562,.117],[-.164,1.343,.92,.086],
        [.03,1.409,.934,.088],[.403,1.694,.876,.119],[.595,1.71,.57,.156],
        [.662,1.39,.202,.11]],ivory)
     const w=beauty?.914:1.068
     carve([[1.59,0,.06,.461,.303,.61],[1.95,.015,.099,.364*w,.294],
       [2.192,.04,.144,.354*w,.278],[2.346,.048,.141,.442*w,.309],
       [2.597,.029,.139,.489*w,.342],[2.718,.01,.111,.531*w,.316],
       [2.813,.003,.089,.451*w,.281],[2.896,.023,.103,.219,.181,.89],
       [3.139,.079,.138,.166,.149,.65]],ivory,12,beauty?.48:.11)
     if(beauty){
       sweep([[-.331,2.833,.097,.129],[-.39,2.641,.311,.138],[-.184,2.407,.477,.13],
         [.236,2.306,.492,.102],[.534,2.528,.266,.14]],stone)
       sweep([[-.413,2.703,.132,.156],[-.501,2.597,.223,.163],[-.519,2.296,.332,.136],
          [-.497,2.137,.455,.112],[-.412,2.274,.538,.115],[-.333,2.627,.56,.079],
          [-.226,2.779,.441,.094],[-.164,2.916,.342,.068],[-.123,2.936,.308,.015]])
       sweep([[.438,2.676,.143,.179],[.512,2.47,.251,.161],[.61,2.091,.454,.124],
         [.625,1.982,.604,.111],[.538,1.926,.782,.109],[.357,1.842,.884,.084],
         [.241,1.788,.922,.102],[.149,1.637,.89,.025]])
     }else{
       sweep([[-.474,2.664,.121,.185],[-.537,2.458,.314,.197],
          [-.41,2.137,.582,.168],[-.472,1.977,.777,.127],[-.551,1.724,.839,.101],
          [-.567,1.527,.875,.086],[-.519,1.412,.93,.11],[-.412,1.392,.889,.044]])
       // The high, bent arm is the silhouette visible from across Fifth.
       sweep([[.358,2.672,.164,.232],[.562,2.833,.316,.197],[.726,3.077,.481,.192],
         [.83,3.371,.564,.144],[.816,3.486,.569,.146],[.759,3.638,.551,.161],
         [.681,3.942,.533,.111],[.65,4.094,.492,.093],[.602,4.184,.437,.136],
         [.531,4.312,.432,.076],[.503,4.323,.477,.024]],ivory,9)
       sweep([[.631,4.079,.451,.055],[.501,4.19,.479,.05],[.471,4.247,.51,.016]],stone,5)
     }
     // Tilted head, eyebrows, swept hair, and the long beard of Truth.
     const t=beauty?1:-1
     carve([[3.016,.092*t,.356,.055,.084,.6],[3.061,.105*t,.272,.146,.172],
       [3.217,.08*t,.209,.211,.237],[3.293,.075*t,.209,.22,.217,.81],
       [3.376,.072*t,.199,.223,.257],[3.473,.053*t,.182,.239,.26],
       [3.614,.029*t,.138,.197,.208],[3.658,.042*t,.099,.038,.031]])
     carve([[3.19,.176*t,.422,.048,.069],[3.23,.179*t,.449,.054,.069],
       [3.391,.149*t,.422,.034,.036]],ivory,6)
     for(const d of side){
       dot(.156*t+.088*d,3.288,.38-.023*t*d,.059,.026,.041,damp,outer)
       sweep([[.063*t+.197*d,3.131,.18,.051],[.048*t+.229*d,3.257,.199,.065],
         [.049*t+.192*d,3.471,.227,.071],[.053*t+.112*d,3.565,.248,.078]],veil,5)
     }
     carve([[3.168,.021*t,.049,.186,.262,.82],[3.445,.031*t,.092,.298,.292],
        [3.57,.034*t,.098,.256,.34],[3.718,.043*t,.061,.156,.183],[3.757,.059*t,.056,.009,.008]],stone,12,1)
     if(beauty)dot(-.067,3.436,-.163,.171,.165,.167,stone,outer)
     else{
       carve([[2.441,-.209,.483,.019,.021,.68],[2.728,-.089,.447,.147,.132],
          [2.918,-.094,.419,.219,.149],[3.116,-.08,.331,.235,.167],
          [3.213,-.074,.261,.223,.153]],stone,12,1.31)
       sweep([[-.061,3.181,.391,.046],[-.163,3.137,.528,.053],
          [-.197,2.881,.568,.069],[-.143,2.628,.557,.045],[-.179,2.464,.514,.007]],ivory,5)
     }
     emit()
   })
 }
 // Scalloped head, hollowed drum and the stone mask over the upper
 // trough. Give the niche one continuous soffit behind the sculpture.
 function carvedNiche(x){
   const {course,sheet,emit}=relief()
   const tile=0xc3b59f,mould=0xd5c8b8,wet=0x796d5d
   sheet(14,5,(u,v,i,j)=>{
     const a=(u-.5)*pi
     return [x+1.394*sin(a),5.26+4.13*v,38.565-.197*cos(a),[.43,.72,.839,.796,.67,.51][j]*(.78+.22*cos(a))]
   },tile)
   sheet(24,5,(u,v,i,j)=>{
     const a=(.5-u)*pi,r=1-.994*v,l=i%2
     return [x+1.394*r*sin(a),9.39+1.415*r*cos(a),38.368+.197*r-.036*r*l,
       (.492+.28*r)*(.93-.178*l)]
   },mould)
   // Faceted lip and springing blocks.
   arch(x,9.39,38.746,1.399,1.422,.066,.098,0xd6c9b8,outer,14)
   arch(x,9.39,38.768,1.55,1.57,.076,.177,mist,outer,14)
   for(let t of side){
      const Xn=x+1.493*t
      bar(Xn,7.331,38.547,.2,4.139,.387,mould)
      bar(Xn-.063*t,7.313,38.735,.079,4.07,.087,chalk)
      X(Xn,9.368,38.581,.387,.162,.566,mist)
      X(Xn,9.451,38.625,.417,.075,.542,chalk)
   }
   // The mask is set into a corbel with a deep, water-worn underside.
   course(x,39.058,[[3.817,.507,.452],[4.117,.537,.461,.48],
     [4.234,.746,.583,.68],[4.652,.858,.614,.933],
     [4.881,1.067,.718,.78],[4.945,1.145,.767,.61],
     [5.041,1.173,.766,.924],[5.084,1.161,.713,.579],[5.139,1.276,.866,.76],
     [5.248,1.293,.871,1.034],[5.319,1.331,.902,.77],[5.444,1.352,.926,1.067],
     [5.445,.001,.001,.91]],mould)
   sheet(16,6,(u,v,i,j)=>{
     const t=u*tau,l=i%2
     const [Y,Z,w,d,L]=[[3.89,39.575,.106,.038,.47],[4.027,39.587,.315,.13,.54],
        [4.371,39.601,.438,.274,.712],[4.616,39.657,.417,.297,.96],
        [4.864,39.677,.461,.309,.82],[5.044,39.599,.483,.245,.77],
        [5.118,39.566,.302,.144,.57]][j]
     const k=1-.212*(1-v)*l
     return [x+w*k*sin(t),Y,Z+d*cos(t)*k,L*(1-.15*l)]
   },tile,true)
   for(const t of side){
     dot(x+t*.159,4.749,39.91,.092,.044,.042,wet,outer)
     rod(x+t*.063,4.806,39.967,x+t*.289,4.866,39.874,.054,chalk,outer,5)
     dot(x+t*.409,4.968,39.744,.197,.163,.154,mist,outer)
     dot(x+t*.523,4.777,39.701,.132,.167,.116,tile,outer)
     dot(x+t*.428,4.517,39.731,.118,.208,.16,mould,outer)
     rod(x+t*.042,4.607,39.997,x+t*.336,4.48,39.837,.077,mould,outer,6)
   }
   dot(x,4.701,39.945,.086,.154,.102,mist,outer)
   R(x,4.537,39.827,x,4.537,40.048,.102,0x554f43,8)
   // Cool, fluting jet from the mouth, continuous down into the well.
   sheet(9,4,(u,v,i,j)=>{
     const t=u*tau,r=[.081,.042,.044,.059,.073][j]
     return [x+r*sin(t),3.617+.926*v,40.045+.354*Math.sqrt(1-v)+r*cos(t)*.57,
       .873+.41*cos(t*3+v)]
   },0xb9d4d6,true)
   emit()
 }
 function stonePools(x){
   const {sheet,course,turn,emit}=relief()
   // Below the mask, an overhanging round dish cascades over four
   // flights of rectangular mouldings into the common catch basin.
   const rim=0xe0d7c9,lining=0xada08f,basin=0x829e9f
   const levels=[2.371,2.686,2.974,3.23]
   function fall(a,lip,top,depth,w,t,turn=0){
      const c=cos(turn),s=sin(turn)
      sheet(4,5,(u,v,k,h)=>{
        const r=(2*u-1)*w*(1-.369*sin(pi*v)),
          d=t*[1,.945,.806,.549,.066,-.61][h]+.007*sin(k*4+a),
          y=top-depth*[1,.811,.431,.183,.077,.2][h]
        return [a+c*r+s*d,y,lip+c*d-s*r,
          [.973,.751,.869,.917,1.11,.934][h]*(1+.203*sin(k*4+a))]
      },0xb5cfd1)
   }
   for(let i=0;i<4;i++){
     const top=levels[i],Z=40.614-i*.229,w=2.39-i*.236,d=1.96-i*.21
     const lip=Z+d,y=top-.089
     if(!i){
       course(x,Z,[[1.511,2.34,1.921],[1.655,2.344,1.922,.75],
         [1.728,2.301,1.861,1.011],[1.812,2.273,1.841,.771],
         [2.084,2.273,1.841,.93],[2.126,2.311,1.892,.75]],rim)
     }
     course(x,Z,[[i?levels[i-1]-.103:2.11,w-.078,d-.102],
        [top-.197,w-.078,d-.103,.741],[top-.166,w-.04,d-.041,.612],
        [top-.129,w-.028,d-.04,.965],[top-.114,w,d,.831,rim],
        [top-.064,w,d,1,rim],[top-.041,w-.136,d-.11,1.047,rim],
        [top-.17,w-.15,d-.137,.621]],lining)
     // A nearly still surface, darker at the foot of the riser.
     sheet(8,3,(u,v,j,h)=>{
       const l=.096*sin(13*u+i)+.07*cos(26*u-v)
       return [x+(2*u-1)*(w-.126),y,Z+(1-2*v)*(d-.108),
         [.92,.806,.601,.477][h]+l]
     },basin)
     if(i>0)for(let j=-3;j<=3;j++){
       const a=x+j*.389+.021*sin(j+2*i),b=.052+.019*cos(i+5*j),run=.136+.023*sin(j*2+i)
       fall(a,lip,top,top-levels[i-1]+.094,b,run)
     }
   }
   course(x,39.121,[[3.121,.93,.496],[3.563,.976,.483,.91],
     [3.698,1.067,.568,.711],[3.927,1.093,.579,.991],
     [4.155,1.126,.56,.817],[4.176,.014,.011,.727]],lining)
   turn(x,0,39.702,[[.723,3.118,.471],[.838,3.233,.718],[1.014,3.309,.797],
     [1.16,3.413,.927],[1.214,3.51,.74],[1.277,3.541,1],
     [1.28,3.655,.953],[1.24,3.701,1.016],[1.124,3.693,1],
     [1.094,3.595,.616]],rim,20)
   turn(x,0,39.702,[[1.106,3.618,.766],[.693,3.621,.958],[.562,3.632,1.17],
     [.381,3.63,.86],[.001,3.626,.67]],basin,18)
   for(let j=-2;j<=2;j++){
     const a=j*.348
     fall(x+1.282*sin(a),39.702+1.282*cos(a),3.732,.596,.063,.16,a)
   }
   emit()
 }
 function column(x,z){
   const front=z>40
   X(x,5.509,z,1.419,1.798,1.595,wallMap)
   X(x,6.357,z,1.597,.244,1.681,mist)
   if(far){X(x,11.653,z,1.113,10.36,1.135,chalk);return}
   X(x,16.593,z,1.426,.316,1.448,white)
   if(!near){
     lathe(x,0,z,[[.722,6.423],[.731,6.705],[.561,6.812],[.626,6.926],[.532,7.093],[.464,15.59],[.514,15.701],[.483,15.837],[.679,16.427]],chalk,outer,8)
     return
   }
   const {turn,sheet,course,rose,emit}=relief()
   // Bell, annulets and the flare below the square abacus. The columns
   // on Fifth's wings are engaged in the wall behind their centreline.
   turn(x,0,z,front?[
      [.721,6.464,.61],[.722,6.549,.78],[.686,6.606,1.08],
      [.62,6.668,.696],[.622,6.748,.927],[.561,6.81,.911],
      [.598,6.846,.685],[.631,6.912,1.043],[.605,6.969,1.16],
      [.536,7.049,.694],[.527,7.258,.932],[.468,15.439,.874],
      [.481,15.569,.661],[.527,15.652,.962],[.504,15.737,.522],
      [.462,15.817,.382],[.655,16.461,.596]
   ]:[[.722,6.423,.68],[.731,6.705,1],[.561,6.812,.859],[.626,6.926,.987],
      [.532,7.093,.81],[.464,15.59,.809],[.514,15.701,.97],[.472,15.837,.39],[.679,16.453,.62]],chalk,front?18:14)
   // Acanthus lobes fold forward and return over themselves. Small
   // ridges replace a collection of intersecting balls and boxes.
   for(let layer=0;layer<2;layer++)for(let j=0;j<9-layer;j++){
      const a=(j-4+layer*.5)*.377,scale=layer?.666:1
      sheet(4,3,(u,v,i,h)=>{
         const edge=Math.abs(u-.5)*2,t=a+(u-.5)*[.21,.33,.313,.222][h]
         const r=[.484,.596,.729,.767][h]-.037*edge+(i===2?.053:0)+layer*.039
         return [x+r*sin(t),15.713+[.023,.46,.621,.534][h]*scale-.052*edge,z+r*cos(t),
            [.493,.926,1.117,.776][h]-(i%2?.221:0)]
      },layer?mist:chalk)
   }
   if(front){
      course(x,z,[[4.586,.76,.851],[4.792,.76,.851,.641],[4.822,.747,.838,1.11],
         [4.916,.733,.822,.925],[4.952,.712,.799,.766]],mist)
      for(let y of [5.412,6.024])bar(x,y,z+.854,1.423,.08,.143,0xc6baaa)
      for(let i=-1;i<=1;i++)rose(x+i*.435,5.666,z+.827,.121,.067,chalk,12)
      for(let s of side){
         bar(x+.641*s,5.695,z+.816,.063,.47,.104,mist)
         bar(x+.706*s,5.186,z+.3,.031,.449,1.052,0xd7cfc2)
      }
   }
   emit()
   for(let j=0;j<7;j++)bar(x+.19*(j-3),6.127,z+.824,.119,.122,.087,white)
   face(x,5.738,z+.815,1.296,.521,fret)
 }
 const fret=near?texture('fret',256,96,(c,w,h)=>{
   c.fillStyle='#d0c7b6';c.fillRect(0,0,w,h)
   c.strokeStyle='#928675';c.lineWidth=6
   for(let j=0;j<6;j++)c.stroke(new Path2D('M'+(43*j)+' 30v-22h33v17h-19v-7'))
   for(let j=0;j<3;j++){
     c.save();c.translate(42+86*j,62)
     for(let i=0;i<10;i++){c.rotate(pi/5);c.beginPath();c.ellipse(0,14,5,13,0,0,tau);c.fillStyle='#8b7c6c';c.fill();c.fillStyle='#fff4d6';c.fillRect(-1,3,3,21)}
     c.restore()
   }
 },{},true):null
 const panes=near?texture('panes',256,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h)
   ;['#6d7984','#374751','#5d6060','#3c3533','#212323'].forEach((v,i)=>g.addColorStop(i/4,v))
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let j=0;j<8;j++)for(let i=0;i<14;i++){
     c.fillStyle='rgba(15,15,17,'+rand()*.36+')';c.fillRect(j*32,37*i,32,37)
     c.fillStyle='#29231e';c.fillRect(j*32,i*37,3,37);c.fillRect(j*32,i*37,32,3)
     c.fillStyle='#91887a';c.fillRect(j*32,i*37,1,37)
   }
 }):null
 // Preserve the opaque painted panes on the interior. Exterior windows
 // catch only the reflected skyline on the glass, leaving bronze bars dark.
 const skyPanes=near?(cache.skyPanes ||= new T.MeshStandardMaterial({map:panes.map,roughness:.78})):null
 if(near&&!skyPanes.userData.built){
   skyPanes.userData.noShadow=skyPanes.userData.built=true
   skyPanes.customProgramCacheKey=()=> 'SASB-vista-portico'
   skyPanes.onBeforeCompile=q=>{
     window.CityLocalGlass?.(k,q,true)
     q.uniforms.libraryFrame={value:inv}
     q.fragmentShader='uniform mat4 libraryFrame;\n'+q.fragmentShader
     q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eyeM=normalize(vViewPosition),nM=inverseTransformDirection(normal,viewMatrix);
       vec3 posM=cameraPosition-inverseTransformDirection(eyeM,viewMatrix)*length(vViewPosition);
       vec3 rM=inverseTransformDirection(reflect(-eyeM,normal),viewMatrix);
       vec2 spanM=min(vMapUv,1.-vMapUv);
       vec2 uvM=fract(vec2(vMapUv.x*8.,(1.-vMapUv.y)*13.83784));
       float metalM=min(smoothstep(.067,.136,uvM.x),smoothstep(.06,.11,uvM.y));
       vec3 gleamM=mix(vec3(.09,.12,.148),vec3(.49,.622,.747),smoothstep(.0,.68,rM.y));
       #ifdef CITY_LOCAL_GLASS
         vec2 slopeM=vec2(dot(rM.xz,vec2(nM.z,-nM.x)),rM.y)/max(.08,dot(nM,rM));
         if(metalM>.02)gleamM=mirrorVista(posM,nM,slopeM+.004*sin(uvM*6.283),gleamM,gleamM,.91);
       #endif
       float edgeM=pow(1.-clamp(abs(dot(normal,eyeM)),0.,1.),3.);
       float shadeM=.33+.67*smoothstep(.005,.085,min(spanM.x,spanM.y));
       vec3 localM=(libraryFrame*vec4(posM,1.)).xyz;
       if(abs(localM.x)<10.2&&localM.z>37.&&localM.z<38.5&&localM.y<15.2)
         shadeM*=mix(.42,.17,smoothstep(7.,14.,localM.y));
       outgoingLight=(outgoingLight*.62+.008+gleamM*metalM*(.212+.354*edgeM))*shadeM;
       #include <opaque_fragment>
     `)
   }
 }
 function frontGlass(x,y,z,w,h){
   if(near)face(x,y,z,w,h,skyPanes)
   else P(x,y,z,w,h,0x384047)
 }
 function roofline(x,y,z,w,h,d){
   const a=Math.atan2(h,w)
   const p=[x-w,y,z,x+w,y,z,x,y+h,z]
   mesh(p,[0,1,2],[],mist,outer)
   X(x,y,z,w*2+.421,.293,d+.029,mist)
   for(const s of side){
     X(x+s*w/2,y+h/2,z,Math.hypot(w,h)+.264,.319,d,chalk,0,0,-s*a)
     if(near)X(x+s*w/2,y+h/2-.247,z,Math.hypot(w,h)-.144,.104,d*.753,shadow,0,0,-s*a)
   }
 }
 function wings(){
   phases(...side.map(s=>function curtainWall(){
     // Rusticated wings, five tall and five shorter windows to each side.
     X(s*37.013,12.48,37.136,44.37,24.96,1.531,wallMap)
     if(far){
       for(let j=0;j<5;j++){
         const x=s*(24.14+7.32*j)
         frontGlass(x,7.934,37.99,4.38,6.711)
         frontGlass(x,14.024,37.99,2.89,2.62)
       }
       X(s*36.84,19.31,37.893,44.57,.639,2.444,chalk)
     }
     if(!far){
       for(const [y,h,d,c] of [[1.77,.468,.48,base],[3.434,.366,.68,shadow],[3.83,.276,1,mist],[4.58,.411,.61,chalk],[17.29,.342,.57,chalk],[18.31,.187,.74,mist],[19.08,.35,1.23,chalk],[19.49,.18,1.38,white],[21.36,.23,.88,base],[24.89,.42,.69,chalk]])
         X(s*36.84,y,37.893,44.57,h,d*2,c)
       for(let j=0;j<5;j++)phases(function wingWindow(){
         const x=s*(24.14+7.32*j)
         frontGlass(x,7.96,37.93,4.443,6.766)
         arch(x,9.13,38.212,2.23,2.22,0,.25,chalk,outer,near?18:10,11.43)
         arch(x,9.13,38.432,2.23,2.22,.23,.22,mist,outer,near?18:10)
         frontGlass(x,14.024,37.94,2.89,2.62)
         X(x,12.594,38.062,3.704,.233,.76,chalk)
         X(x,15.604,38.07,3.704,.362,.84,chalk)
         X(x,11.572,38.387,.688,.84,.586,white)
         for(const t of side){
           X(x+t*2.391,6.898,38.143,.316,4.635,.454,chalk)
           X(x+t*1.593,14.083,38.119,.293,2.756,.482,chalk)
         }
         if(near){
           column(s*(27.76+j*7.32),38.447)
           for(let n=-2;n<=2;n++)X(x+n*.827,7.579,38.029,.068,5.881-.27*n*n,.158,bronze)
           for(let n=-5;n<=5;n++)post(x+n*.38,4.918,38.412,.157,.718,.135,chalk,outer)
           X(x,5.34,38.368,4.447,.149,.387,white)
           X(x,9.207,38.08,4.263,.078,.124,bronze)
           X(x,14.031,38.052,.075,2.73,.135,bronze)
         }
       })
       phases(function wingMasonry(){wingStone(s)})
     }
   }))
 }
 function wingStone(s){
   const Xn=s*17.507
   X(Xn,11.96,38.036,5.369,14.691,.611,wallMap)
   if(!near)X(Xn,7.09,38.38,2.779,4.88,.041,shadow)
   arch(Xn,9.39,38.586,1.393,1.416,0,.32,mist,outer,14,10.997)
   arch(Xn,9.39,38.683,1.393,1.416,.163,.097,chalk,outer,14)
   X(Xn,14.11,38.328,4.721,3.533,.361,chalk)
   X(Xn,14.11,38.542,4.387,3.159,.146,wallMap)
   if(near){
     sign(s>0?'TRUTH':'BEAUTY',Xn,14.11,38.637,3.783,1.942,'#625646','#c9c2b6')
     for(let j=0;j<20;j++)for(let t of side)bar(Xn+t*2.046,5.34+j*.563,38.39,1.199,.048,.107,base)
     for(let j=0;j<62;j++){
       X(s*(15.22+j*.702),18.729,38.829,.349,.395,.437,white)
       X(s*(15.22+j*.702),20.424,37.998,.253,1.635,.49,chalk)
     }
     phases(function niche(){carvedNiche(Xn)},
        function seatedFigure(){fountainFigure(s,Xn)},
        function basins(){stonePools(Xn)})
   }
 }
 // Original artwork for a rotating pair of public programme banners.
 // The printed fronts bow slightly between tensioned top and bottom rails.
 function fifthBanner(s){
   const live=s<0
   const poster=texture('banner'+s,256,1024,(c,w,h)=>{
     const r=k.rng(live?7196:4060)
     const ink='#fbf4df',marine='#073049',red='#d92731',gold='#f7aa42',blue='#2984bd'
     const rect=(x,y,W,H,color)=>{c.fillStyle=color;c.fillRect(x,y,W,H)}
     const line=(title,x,y,a,span,dye,family='Arial')=>{
       c.fillStyle=dye;c.font='bold '+a+'px '+family;c.textAlign='center';c.textBaseline='middle'
       c.fillText(title,x,y,span)
     }
     const paper=(x,y,X,Y,U,V,c1,c2)=>{
       c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(U,V);c.closePath()
       c.fillStyle=c1;c.fill();c.strokeStyle=c2;c.lineWidth=2;c.stroke()
     }
     rect(0,0,w,h,live?red:marine)
     if(live){
       // A spread of book leaves underneath an evening conversation series.
       rect(0,0,w,156,marine)
       line('NYPL',128,83,67,204,ink,'Georgia')
       line('LIVE',128,293,127,214,ink)
       line('@NYPL',128,398,94,218,ink)
       rect(27,472,202,4,ink)
       line('CONVERSATIONS',128,520,29,209,ink)
       line('ON FIFTH AVENUE',128,555,23,207,ink)
       for(let j=0;j<14;j++){
         const a=pi*(j-6.5)/17
         const x=128+209*sin(a),y=897-206*cos(a)
         paper(128,897,x,y,x+56*cos(a),y+56*sin(a),[marine,gold,blue,ink][j%4],red)
       }
       line('nypl.org/live',128,966,27,194,ink)
     }else{
       rect(0,0,w,156,red)
       line('NYPL',128,83,67,204,ink,'Georgia')
       line('GET A',128,267,81,193,ink)
       line('LIBRARY',128,348,81,219,ink)
       line('CARD',128,434,91,217,ink)
       const card=(x,y,a,tone)=>{
         c.save();c.translate(x,y);c.rotate(a)
         rect(-92,-61,184,122,tone)
         rect(-79,-26,157,1,ink)
         line('New York Public Library',0,-44,13,161,ink,'Georgia')
         rect(-76,32,81,15,ink)
         for(let j=-70;j<0;j+=4)rect(j,33,1+r()*2,13,marine)
         line('NYPL',48,37,20,66,ink,'Georgia')
         c.restore()
       }
       card(93,592,-.27,blue);card(150,651,.17,red);card(126,749,-.288,'#277166')
       line('FREE',128,885,87,209,gold)
       line('nypl.org',128,972,32,167,ink)
     }
     for(let i=0;i<3900;i++)rect(w*r(),h*r(),r()*2,2+r()*7,i%2?'#e7e7d715':'#181c2e12')
     for(let j=0;j<2;j++){
        const x=j===0?7:w-9
        rect(x,0,3,h,'#160f1830');rect(x+3,0,1,h,'#fff6e340')
     }
   },{side:T.DoubleSide,roughness:.93},true)
   const pos=[],uv=[],indices=[]
   for(let i=0;i<=10;i++){
     const v=i/10
     for(let j=0;j<=18;j++){
       const u=j/18
       const d=(.087+.04*sin(v*17+u*14)+.042*cos(u*35-v*3))*sin(v*pi)
       pos.push(13.028*s+(u-.5)*2.036,7.69+v*8.26-.029*sin(u*pi),44.343+d)
       uv.push(u,v)
       if(i&&j){
         const p=i*19+j
         indices.push(p-20,p-19,p,p-20,p,p-1)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices);k.add(g,poster)
   for(const y of [7.69,15.95]){
     R(s*13.03-1.134,y,44.347,s*13.03+1.134,y,44.347,.054,bronze)
     for(let a of side){
       const x=s*13.03+a*1.082
       R(x,y,44.217,x,y,44.414,.049,bronze)
       X(x,y,44.24,.136,.207,.062,dark)
     }
   }
 }
 function portico(){
   phases(...side.map(s=>function porch(){
     X(s*13.01,12.05,40.97,3.63,15.53,6.53,wallMap)
     X(s*13.041,5.921,41.703,3.661,2.63,6.681,wallMap)
     X(s*13.041,7.135,41.803,3.823,.289,6.942,chalk)
     if(!far){
       X(s*3.747,10.67,40.404,2.276,12.13,5.631,wallMap)
       X(s*11.077,10.632,40.291,1.988,12.089,5.522,wallMap)
     }
     for(const x of [2.934,4.55,10.851])column(s*x,43.342)
     if(near)fifthBanner(s)
   }))
 }
 // The entrance lamps have a dark bronze wire basket and amber glass.
 // Keep them outdoors in the exterior batch even when the hall is culled.
 function porticoLamp(x){
   const y=10.972,z=41.212
   const cage=[[.168,-.614],[.352,-.538],[.46,-.412],[.537,-.231],[.587,.017],
      [.59,.177],[.559,.328],[.45,.468],[.296,.56],[.178,.59]]
   const {turn,sheet,emit}=relief(),patina=0x393832,lip=0x817458
   rod(x,y+.96,z,x,15.188,z,.028,patina,outer,6)
   turn(x,15.215,z,[[.049,-.227,.56],[.158,-.143,.895],[.27,-.102,1],[.317,-.011,.67]],patina,10)
   lathe(x,y,z,cage,new T.Color(1.55,1.163,.761),glowing,16)
   // Bronze crown, two bands and the pendant's turned drop. Thin raised
   // straps project from frosted glass, curving down over the bowl.
   for(const p of [
      [[.008,-.93,.82],[.088,-.832,1.112],[.049,-.759,.537],[.168,-.673,.83],[.259,-.575,1.1],[.221,-.559,.56]],
      [[.461,-.46,.583],[.509,-.434,1.23],[.511,-.371,.778],[.483,-.36,.918]],
      [[.59,.104,.537],[.648,.123,1.171],[.647,.214,.74],[.582,.236,1.22]],
      [[.463,.412,.52],[.524,.463,.97],[.53,.508,1.19],[.303,.593,.704],[.167,.663,.68],
       [.09,.756,.911],[.074,.962,.551],[.137,1.042,1.073],[.07,1.119,.772],[.023,1.144,1.16]]
   ])turn(x,y,z,p,patina,14)
   for(let i=0;i<16;i++){
      const beta=i*tau/16,dx=sin(beta),dz=cos(beta)
      sheet(2,cage.length-1,(u,v,j,h)=>{
         const [r,b]=cage[h],d=r+.005+(j===1?.028:0),t=.031*(u-.5)
         return [x+dx*d+dz*t,y+b,z+dz*d-dx*t,j===1?1.133:.684]
      },patina)
      if(i%2===0){
         rod(x+.484*dx,y+.49,z+.484*dz,x+.116*dx,y+.986,z+.116*dz,.018,lip,outer,5)
         rod(x+.116*dx,y+.986,z+.116*dz,x+.036*dx,y+1.068,z+.036*dz,.02,patina,outer,4)
      }
      // Raised bosses catch light on the equatorial rail.
      rod(x+.624*dx,y+.168,z+.624*dz,x+.671*dx,y+.168,z+.671*dz,.035,0x9b865e,outer,5)
   }
   turn(x,y,z,[[.648,.126],[.657,.148]],lip,16)
   turn(x,y,z,[[.503,-.438],[.516,-.424]],lip,14)
   emit()
 }
 // Carrère & Hastings' three deep marble hoods below the iron screens.
 // The central leaves fold into the sides of the doorway. All ornament
 // stays outside their clear width, behind the plane of the column bases.
 function headpiece(x){
   const reveal=0x837a70,cut=0xaba092,ivory=0xe4dfd3
   const span=2.076,y=8.456,h=.936,z=38.512
   const slope=Math.atan2(h,span),run=Math.hypot(span,h)
   const {sheet,rose,emit}=relief()
   mesh([x-span,y,z,x+span,y,z,x,y+h,z],[0,1,2],[],0xc6bbae,outer)
   // Exposed front, top and intrados of the projecting lintel.
   for(const [v,d,w,r,c] of [
     [7.777,.37,3.801,.119,cut],[7.855,.428,3.922,.061,ivory],
     [8.343,.472,4.13,.084,reveal],[8.418,.568,4.283,.092,ivory],
     [8.534,.655,4.535,.14,white],[8.634,.431,4.228,.061,cut]
   ])bar(x,v,z+d*.5-.123,w,r,d,c)
   for(const s of side){
      const a=x+s*span*.5,b=y+h*.5
      for(const [v,d,H,len,c] of [
         [-.147,.252,.113,run-.553,reveal],[-.058,.459,.092,run-.141,cut],
         [.034,.494,.077,run+.061,ivory],[.138,.566,.134,run+.287,white],
         [.228,.53,.057,run+.235,mist]
      ])k.section(a,b+v,z+d*.5-.119,len,H,d,c,28,0,0,-s*slope)
      // Console scroll, throat and fluted jamb beneath the cornice.
      const u=x+1.759*s
      for(const off of [-.111,0,.111])bar(u+off,6.29,38.342,.054,2.52,.059,ivory)
      for(const [v,H,d,w,c] of [[4.827,.38,.483,.533,base],[5.062,.08,.493,.499,ivory],
        [7.447,.103,.502,.461,cut],[7.548,.127,.567,.519,ivory],[7.722,.091,.677,.576,ivory]])
         bar(u,v,38.127+d*.5,w,H,d,c)
      sheet(4,5,(i,j,l,r)=>{
         const d=[.039,.051,.236,.174,.383,.422][r],step=[.0,.123,.236,.419,.497,.729][r]
         return [u+(i-.5)*(.259+step*.205),6.982+step,38.337+d+.018*(l%2),
            [.613,.738,.991,.614,.821,.963][r]*(l%2?1.092:.851)]
      },chalk)
      rose(u,7.506,38.752,.113,.048,ivory,10)
      if(!x){
         for(let j=0;j<3;j++)bar(u,5.441+.745*j,38.339,.351,.033,.039,cut)
      }
   }
   // The lintel carries the entrance marker. A deep box casts the shadow
   // into the recess on either side of the title.
   if(!x){
     X(0,8.107,38.618,2.97,.474,.129,0x433324)
     sign('MAIN ENTRANCE',0,8.107,38.694,2.741,.412,'#e5d4b0','#3a3027')
     for(const t of side)bar(0,8.107+t*.219,38.692,2.946,.027,.034,brass)
   }else{
     bar(x,8.108,38.521,3.462,.385,.074,0xcac0ae)
     for(let i=-3;i<=3;i++)bar(x+i*.46,8.106,38.57,.133,.349,.074,ivory)
   }
   emit()
 }
 function barrelVaults(){
   if(near)phases(entryDetails)
   for(const x of [-7.5,0,7.5])phases(function porchBay(){
     if(far){
       X(x,10.681,42.459,7.432,12.43,.22,mist)
       frontGlass(x,9.842,42.62,5.091,10.541)
       arch(x,12.652,42.873,2.584,2.584,0,.207,mist,outer,8,16.907)
       return
     }
     // Successive recessed rings lose skylight towards the inner windows.
     const n=near?24:12
     arch(x,12.652,43.378,2.584,2.584,0,0,chalk,outer,n,16.951)
     arch(x,12.652,43.378,2.584,2.584,0,1.28,0xb7ac9e,outer,n)
     arch(x,12.652,42.098,2.584,2.584,0,2.012,0x8f8378,outer,n)
     arch(x,12.652,40.086,2.584,2.584,0,2.747,0x655b54,outer,n)
     arch(x,12.652,43.547,2.584,2.584,.379,.169,mist,outer,near?24:12)
     arch(x,12.652,43.634,2.923,2.923,.19,.361,white,outer,near?24:12)
     X(x,15.4,43.612,.734,.809,.536,base)
     X(x,15.75,43.632,.843,.227,.777,white)
     X(x,12.041,37.57,5.447,8.869,.471,wallMap)
     frontGlass(x,11.52,37.893,4.19,6.848)
     if(near){
       arch(x,12.721,37.938,2.096,2.156,0,.085,shadow,outer,20,15.068)
       // Small masks in the keystones. Stepped brow, nose, curls and crown.
       group(x,15.325,43.923,0,()=>{
         dot(0,.041,.084,.224,.32,.178,chalk,outer)
         dot(0,-.006,.273,.057,.104,.061,white,outer)
         dot(0,-.127,.239,.082,.032,.026,base,outer)
         for(let s of side){
           dot(.101*s,.058,.232,.077,.041,.03,base,outer)
           R(s*.028,.111,.266,s*.161,.149,.207,.039,white,5)
           for(let j=0;j<3;j++)dot(s*(.219-j*.021),.144-.119*j,.066,.089,.126,.118,mist,outer)
           if(x>0)X(.257*s,.241,.115,.12,.336,.098,chalk,0,0,-.577*s)
         }
         X(0,.244,.146,.556,.087,.318,mist)
         if(!x)dot(0,.376,.134,.067,.173,.141,white,outer)
       })
       for(let j=0;j<12;j++){
         const a=(j+.5)*pi/12
         X(x+2.751*cos(a),12.652+2.751*sin(a),43.561,.317,.019,.033,shadow,0,0,a)
       }
       for(const t of side){
         X(x+t*1.77,6.436,38.012,.373,3.653,.635,chalk)
         X(x+t*1.561,6.164,38.129,.114,3.121,.529,bronze)
       }
       X(x,8.163,38.087,4.027,.798,.859,wallMap)
       headpiece(x)
       if(x!==0){
         X(x,6.239,37.816,3.137,3.251,.297,bronze)
         X(x,6.133,38.139,.128,3.137,.117,bronze)
         X(x,6.16,38.214,.077,3.128,.066,0x92754f)
       }else{
         for(const s of side){
           X(s*1.463,6.118,37.537,.109,3.014,1.791,bronze)
           group(1.382*s,0,37.531,-s*pi/2,()=>{
             frontGlass(0,6.229,.014,1.479,2.532)
             for(const y of [4.923,5.727,7.568])X(0,y,.083,1.681,.099,.076,gold)
             for(const t of side)X(t*.757,6.237,.043,.076,2.801,.081,bronze)
             R(.511,5.464,.139,.511,6.213,.139,.036,brass)
           })
         }
       }
       porticoLamp(x)
     }
   })
 }
 function attic(){
   X(0,20.988,40.37,29.557,8.647,7.77,wallMap)
   X(0,24.76,36.65,37.04,4.322,3.391,wallMap)
   for(const [y,w,h,d,c] of [[16.807,30,.31,8.11,chalk],[17.376,29.97,.249,8.13,mist],[18.871,30,.223,8.137,chalk],[19.637,31.323,.34,9.534,chalk],[19.962,31.681,.194,9.776,white],[25.222,29.946,.38,8.311,mist],[25.548,30.122,.193,8.627,chalk]]){
     X(0,y,40.571,w,h,d,c)
   }
   X(0,25.694,40.42,29.441,.149,8.336,base)
   if(!near){
     if(!far)for(const x of [-7.551,0,7.551])for(const s of side)allegory(x+s*3.001,20.94,44.622)
     return
   }
   for(let j=-25;j<=25;j++){
     X(j*.592,19.29,44.612,.296,.522,.641,white)
     X(j*.571,16.999,44.518,.17,.243,.387,mist)
   }
   sign('THE NEW YORK PUBLIC LIBRARY',0,18.056,44.297,21.72,1.234,'#605649','#ddd6c7')
   for(const s of side){
     X(13.272*s,22.866,44.323,2.704,5.608,.398,wallMap)
     X(13.272*s,25.342,44.518,2.837,.437,.525,chalk)
   }
   for(const x of [-7.551,0,7.551]){
     X(x,22.646,44.296,6.236,3.688,.216,base)
     X(x,22.646,44.43,5.922,3.273,.14,wallMap)
     for(const s of side)X(x,22.646+s*1.615,44.537,5.942,.129,.167,chalk)
     sign(x<0?'THE ASTOR LIBRARY':x>0?'THE TILDEN TRUST':'THE LENOX LIBRARY',x,23.194,44.521,4.907,.584,'#64594d','#d3cbbf')
     sign('OF THE CITY OF NEW YORK',x,22.321,44.532,4.77,.437,'#665647','#d4ccbf')
     for(const s of side)allegory(x+s*3.001,20.94,44.622)
   }
 }
 // The 42nd St portal and the newer south portal are outer elevations.
 // The modeled public route stays on Fifth. The northern bronzes stand
 // inside the planting strip so a 42nd St walker can pass on the street side.
 function crossPortal(north){
   const green=0x40584b
   X(0,2.19,.231,5.82,4.46,.53,wallMap)
   X(0,2.017,.519,4.374,4.086,.104,0x261f1a)
   frontGlass(0,2.075,.586,4.19,3.734)
   for(const s of side){
     X(s*2.747,2.18,.437,.735,4.338,.691,wallMap)
     X(s*2.747,.333,.492,.876,.712,.814,base)
     X(s*2.747,4.026,.514,.924,.336,.898,mist)
   }
   X(0,4.52,.484,6.618,.618,1.19,chalk)
   if(!near)return
   X(0,4.095,.452,5.04,.168,.873,shadow)
   for(let i=-2;i<=2;i++)X(i*1.063,1.995,.602,.097,4.075,.121,bronze)
   for(let y of [.2,.78,2.874,3.789])X(0,y,.613,4.201,.102,.159,bronze)
   for(const s of side){
      R(s*.173,1.012,.764,s*.173,1.84,.764,.029,brass)
      for(let y of [1.012,1.84])R(s*.173,y,.632,s*.173,y,.765,.026,brass)
      X(s*3.227,2.476,.357,.48,.752,.292,green)
      X(s*3.227,2.481,.528,.311,.534,.081,0xffefc9)
   }
   face(0,4.47,1.091,5.872,.422,fret)
   if(!north)return
   // On 42nd Street the flag is seen edge-on from across the road.
   // Bow the free corner, give each side its own readable print and let
   // the fabric hang from the pier between the arched windows.
   const print=texture('fortySecondFlag',192,224,(c,w,h)=>{
     const raw=c.createLinearGradient(0,0,w*.81,h)
     raw.addColorStop(0,'#ea3630');raw.addColorStop(.53,'#cc142d');raw.addColorStop(1,'#92112b')
     c.fillStyle=raw;c.fillRect(0,0,w,h)
     c.save();c.lineCap='round';c.lineJoin='round'
     c.strokeStyle='#711126';c.lineWidth=7
     // Lion head above the library name, drawn in profile for this flag.
     c.beginPath()
     c.moveTo(196,216);c.bezierCurveTo(177,160,142,121,83,104)
     c.lineTo(60,100);c.quadraticCurveTo(34,94,34,72)
     c.lineTo(25,65);c.lineTo(23,44);c.quadraticCurveTo(23,33,46,35)
     c.lineTo(60,15);c.lineTo(113,-4)
     c.moveTo(53,81);c.quadraticCurveTo(100,70,126,91)
     c.moveTo(49,51);c.quadraticCurveTo(56,55,59,63)
     c.moveTo(85,23);c.quadraticCurveTo(126,28,141,52)
     c.moveTo(156,23);c.bezierCurveTo(194,32,166,71,154,61)
     c.moveTo(164,70);c.quadraticCurveTo(181,75,200,108)
     c.moveTo(121,88);c.quadraticCurveTo(158,100,178,147)
     c.stroke();c.fillStyle='#68081d';c.beginPath()
     c.moveTo(36,35);c.lineTo(60,35);c.lineTo(46,46);c.closePath();c.fill()
     c.restore()
     c.fillStyle='#541024';c.fillRect(0,191,w,33)
     c.textAlign='left';c.fillStyle='#fff4e3';c.font='bold 18px Georgia'
     ;['The New York','Public Library'].forEach((q,i)=>c.fillText(q,11,156+20*i,142))
     c.font='bold 14px Arial';c.fillText('42nd Street',11,212,107)
     c.font='bold 11px Arial';c.fillText('NYPL',146,212)
     c.fillStyle='#ffffff49';c.fillRect(0,4,w,2)
     c.strokeStyle='#f4bcaa';c.lineWidth=.74;c.strokeRect(3,3,w-6,h-6)
   },{},true)
   for(const s of side){
     // The brackets fasten into the solid piers between the tall arches.
     const x=s*10.827,top=7.231
     X(x,top-.11,.199,.203,.531,.392,bronze)
     R(x,top,.245,x,top,2.893,.039,ink,8)
     R(x,top-.302,.298,x,top,.854,.026,bronze,6)
     dot(x,top,2.941,.074,.074,.083,brass,outer)
     for(let i=0;i<6;i++)X(x,top-.044,.481+.436*i,.048,.168,.042,bronze)
     const p=[],uv=[],idx=[],nx=10,ny=6
     for(const d of side)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const k=p.length/3,u=i/nx,v=j/ny,t=d<0?u:1-u
       const edge=sin((t*5.2+v*2.17)*s+.52)
       p.push(x+d*.006+v*(.182*edge+.046*sin(16*t-v*3)+.074*s),
         top-.082-2.571*v+.069*v*sin(7.08*t)-.047*sin(t*pi),
         .427+2.284*t+.149*v*edge*v)
       uv.push(u,1-v)
       if(i&&j)idx.push(k-nx-2,k-1,k-nx-1,k-1,k,k-nx-1)
     }
     mesh(p,idx,uv,0xffffff,print)
   }
   roofline(0,4.934,.682,3.285,1.188,1.19)
   for(const s of side){
     const x=s*6.36,z=.685
     X(x,.334,z,1.021,.756,1.026,wallMap)
     X(x,.726,z,1.144,.168,1.111,mist)
     lathe(x,.824,z,[[.46,.067],[.488,.139],[.427,.233],[.316,.302],[.36,.928],[.467,1.019],[.473,1.093],[.29,1.29],[.184,1.39],[.152,1.905]],green,outer,12)
     for(let j=0;j<4;j++){
       const a=pi*j/2+.785,U=sin(a),V=cos(a)
       dot(x+.376*U,.882,z+.376*V,.149,.104,.146,green,outer)
       dot(x+.543*U,.86,z+.543*V,.057,.052,.049,green,outer)
       R(x+.39*U,1.187,z+.39*V,x+.434*U,1.622,z+.434*V,.096,green,6)
       dot(x+.432*U,1.697,z+.432*V,.082,.117,.089,0x597264,outer)
     }
     R(x,2.28,z,x,16.86,z,.067,0x907969)
     R(x+.083,2.38,z+.034,x+.098,16.702,z+.037,.009,bronze,4)
     dot(x,16.974,z,.128,.184,.128,brass,outer)
   }
 }
 function sides(w,back,north=false){
   const n=back?9:11,pitch=back?9.81:7.218
   X(0,13.391,-.492,w,26.762,.984,wallMap)
   X(0,29.482,-.722,w-.034,5.908,1.42,wallMap)
   // Fill the recess behind the dentils. The upper string courses leave a
   // narrow open strip above the reading-room windows from Sixth Avenue.
   X(0,32.684,-.447,w-.371,.729,.586,wallMap)
   if(back)X(0,33.566,-.435,95.626,1.198,.643,wallMap)
   for(const y of [2.1,17.62,18.04,31.37,32.74])X(0,y,.011,w+.34,.363,.718,chalk)
   if(!back&&!far)crossPortal(north)
   if(back){
     for(let i=-30;i<=30;i++){
       const x=1.461*i
       if(!far)X(x,10.18,.134,1.096,14.362,.306,shadow)
       frontGlass(x,10.13,.31,far?.928:.849,14.12)
       if(near){
         for(let j=1;j<7;j++)bar(x,3.071+j*2.017,.349,.847,.129,.14,bronze)
         for(const s of side)bar(x+.535*s,10.22,.284,.172,14.41,.318,mist)
       }
     }
     for(const s of side)for(let i=0;i<2;i++){
       const x=s*(48.67+6.048*i)
       frontGlass(x,10.141,.078,3.608,6.01)
       frontGlass(x,24.372,.078,3.608,6.585)
       if(!far)for(let y of [7,13.32,20.826,27.87])X(x,y,.154,4.047,.256,.623,chalk)
     }
     if(!far)for(let i=-4;i<4;i++){
       const x=(i+.5)*pitch
       X(x,20.118,.169,2.294,4.068,.48,shadow)
       X(x,20.039,.442,1.773,3.938,.12,0x393634)
       for(const t of side)X(x+t*.99,20.114,.375,.292,4.085,.441,mist)
       roofline(x,22.143,.496,1.486,.788,.813)
       if(near){
         frontGlass(x,20.31,.512,1.465,3.233)
         X(x,20.15,.56,.089,3.826,.126,bronze)
         X(x,19.208,.575,1.629,.089,.164,bronze)
       }
     }
   }
   for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*pitch
     frontGlass(x,24.881,.04,5.427,10.888)
     if(far){
       if(!back)frontGlass(x,8.82,.051,4.312,9.145)
       continue
     }
     arch(x,27.616,.244,2.722,2.744,0,.216,mist,outer,14,30.593)
     arch(x,27.616,.322,2.722,2.744,.27,.078,chalk,outer,14)
     X(x,19.307,.199,5.983,.336,.719,chalk)
     X(x,30.46,.367,.583,.71,.436,white)
     for(const s of side)X(x+2.854*s,23.49625,.151,.268,8.2395,.342,mist)
     if(near){
       for(let t=-2;t<=2;t++)bar(x+t*.892,23.59,.099,.082,8.174,.161,bronze)
       for(let l=0;l<4;l++)bar(x,21.394+l*2.018,.157,5.384,.088,.111,bronze)
       for(let l=-3;l<=3;l++)rod(x,27.57,.147,x+2.64*sin(l*.3927),27.57+2.66*cos(l*.3927),.148,.039,bronze,outer,4)
       arch(x,27.57,.175,1.471,1.492,.082,.074,bronze,outer,12)
     }
     if(!back){
       frontGlass(x,7.778,.063,4.879,7.293)
       frontGlass(x,14.273,.048,3.611,3.028)
       if(near){
         arch(x,9.04,.243,2.479,2.479,0,.201,mist,outer,14,11.632)
         arch(x,9.04,.331,2.479,2.479,.284,.088,chalk,outer,14)
         X(x,12.619,.13,4.393,.23,.539,chalk)
         X(x,16.042,.123,4.393,.277,.513,chalk)
         X(x,4.074,.226,5.593,.268,.746,chalk)
         X(x,9.074,.169,4.885,.108,.18,bronze)
         for(const t of side){
           X(x+2.593*t,6.577,.151,.284,5.046,.404,mist)
           X(x+1.966*t,14.307,.132,.294,3.227,.252,base)
           X(x+t*.803,6.619,.136,.076,4.941,.117,bronze)
         }
         if(x!==0){
           frontGlass(x,1.272,.082,3.61,1.29)
           for(let i=-4;i<=4;i++)bar(x+i*.397,1.297,.203,.045,1.424,.092,0x4c463e)
           X(x,.415,.169,4.451,.293,.546,base)
           X(x,3.727,.158,5.38,.129,.645,shadow)
         }
       }
     }
   }
   if(far)return
   for(const s of side){
     for(let j=0;j<4;j++)X(s*(w*.5-.43),4.181+j*7.941,.137,.907,7.901,.359,mist)
     if(near)for(let j=0;j<18;j++)X(s*(w*.5-.53),.643+j*1.044,.219,1.033,.918,.451,chalk)
   }
   if(back)for(const y of [2.741,17.363,32.956,33.512,34.046])X(0,y,.161,93.575,.308,1.083,chalk)
   if(near)for(let j=-w/2+.261;j<w/2;j+=.664)bar(j,32.302,.222,.27,.511,.534,chalk)
 }
 function entryDetails(){
   // A single barrel lining per bay replaces thousands of separate coffers.
   // The UVs follow the circumference to avoid stretching at the spring line.
   const coffers=texture('soffit',512,256,(g,w,h)=>{
     g.fillStyle='#a99b88';g.fillRect(0,0,w,h)
     for(let j=0;j<4;j++)for(let i=0;i<8;i++){
       g.save();g.translate(32+64*i,32+64*j)
       for(let [r,c] of [[31,'#eee7d9'],[30,'#d5c7b1'],[26,'#afa08a'],[24,'#e5d9c7'],[21,'#8f826f'],[19,'#c9b89d']]){
         g.fillStyle=c;g.fillRect(-r,-r,2*r,2*r)
       }
       for(let k=0;k<8;k++){
         g.rotate(pi/4)
         g.fillStyle='#9f9079';g.beginPath();g.ellipse(1,9,3,8,0,0,tau);g.fill()
         g.fillStyle='#e8decd';g.beginPath();g.ellipse(0,8,3,7,0,0,tau);g.fill()
       }
       g.fillStyle='#c5ab7e';g.beginPath();g.arc(0,0,4.7,0,tau);g.fill()
       g.restore()
     }
     const shade=g.createLinearGradient(0,0,0,h)
     shade.addColorStop(0,'rgba(50,41,31,.44)');shade.addColorStop(1,'rgba(32,29,24,.05)')
     g.fillStyle=shade;g.fillRect(0,0,w,h)
   },{},true)
   const ironwork=texture('pediment',512,384,(g,w,h)=>{
      g.fillStyle='#171919';g.fillRect(0,0,w,h)
      for(let i=0;i<8;i++){
         g.save();g.translate(i*64+32,64)
         for(const [dy,col,r] of [[3,'#090c0d',7],[0,'#615642',4],[-2,'#b69c6e',1.25]]){
           g.save();g.translate(0,dy)
           g.strokeStyle=col;g.lineWidth=r
           g.beginPath();g.ellipse(0,0,31,55,0,0,tau);g.stroke()
           g.beginPath();g.arc(0,0,12,0,tau);g.stroke()
           for(const s of side){
             g.beginPath();g.moveTo(0,8*s)
             g.bezierCurveTo(29,15*s,24,36*s,9,29*s)
             g.bezierCurveTo(3,24*s,21,21*s,19,29*s);g.stroke()
             g.beginPath();g.moveTo(0,5*s)
             g.bezierCurveTo(-27,9*s,-18,42*s,0,49*s);g.stroke()
             g.beginPath();g.moveTo(0,56*s);g.lineTo(0,7*s);g.stroke()
             g.fillStyle=col;g.fillRect(-32,57*s-2,64,4)
           }
           g.restore()
         }
         g.restore()
      }
      // Embossed panel. The brown recesses, chisel highlights, four
      // corner flowers and central rosette are lit into the same sheet
      // as the narrow overdoor grilles. Reuse it on all twenty panels.
      g.save()
      g.translate(256,256)
      const color=(a,b,d)=>{
         const c=g.createLinearGradient(-14,-117,21,107)
         c.addColorStop(0,a);c.addColorStop(.35,b);c.addColorStop(1,d)
         return c
      }
      g.fillStyle=color('#302a22','#62513b','#261f17')
      g.fillRect(-256,-128,512,256)
      for(let [i,c] of [[3,'#b09868'],[9,'#362619'],[14,'#654c30'],[21,'#261912'],[26,'#caa672'],[30,'#5a432a'],[37,'#312a22']]){
         g.strokeStyle=c;g.lineWidth=6
         g.strokeRect(-255+i,-127+i,510-i*2,254-i*2)
      }
      for(let i=0;i<98;i++){
         const x=i%49*8.9-213,y=i<49?-92:92
         g.fillStyle='#c29c64';g.fillRect(x-1.6,y-2.3,3.1,4.7)
      }
      for(let [d,c,w] of [[4,'#1b1510',11],[1,'#896439',9],[-4,'#bc9961',4]]){
         g.beginPath();g.moveTo(0,-97+d);g.lineTo(219,d);g.lineTo(0,97+d)
         g.lineTo(-219,d);g.closePath();g.lineWidth=w;g.strokeStyle=c;g.stroke()
      }
      function flora(x,y,r,n){
         g.save();g.translate(x,y);g.scale(r,r)
         g.beginPath();g.arc(0,.031,1,0,tau);g.fillStyle='#271c15';g.fill()
         for(let [s,c] of [[.946,'#e2bc7b'],[.889,'#6b502e'],[.841,'#392d24']]){
            g.beginPath();g.arc(0,0,s,0,tau);g.lineWidth=.05;g.strokeStyle=c;g.stroke()
         }
         for(let j=0;j<n;j++){
            g.rotate(tau/n)
            for(const [a,c] of [[.008,'#211b13'],[-.037,'#88633e'],[-.085,'#d2a66b']]){
               g.fillStyle=c;g.beginPath()
               g.ellipse(a,.471,.115-(a<-.05?.062:0),.302,.074,0,tau);g.fill()
            }
         }
         g.beginPath();g.arc(0,0,.246,0,tau);g.fillStyle='#563a22';g.fill()
         g.beginPath();g.arc(-.029,-.041,.186,0,tau);g.fillStyle='#a88a58';g.fill()
         g.beginPath();g.arc(-.062,-.103,.079,0,tau);g.fillStyle='#ebc282';g.fill()
         g.restore()
      }
      for(let s of side)for(let d of side)flora(s*181,54*d,24,7)
      flora(0,0,82,16)
      g.restore()
   })
   const band=new T.PlaneGeometry(),tile=new T.PlaneGeometry()
   for(let i=0;i<4;i++){
      band.attributes.uv.setXY(i,i%2,(i<2?382.5:257.5)/384)
      tile.attributes.uv.setXY(i,i%2,(i<2?254.5:1.5)/384)
   }
   const medallion=relief()
   function panel(x,t){
      const a=x+t*.741
      X(a,6.196,38.103,1.38,3.037,.168,0x483523)
      X(a,4.651,38.117,1.421,.112,.424,0x8d8271)
      X(a,4.795,38.187,1.374,.211,.131,0x886839)
      for(let m=0;m<5;m++){
         const y=5.166+m*.55
         X(a,y,38.198,1.279,.524,.047,0x855e34)
         add(tile,white,ironwork,pose(a,y,38.229,1.229,.49,1,0,0,0))
         medallion.rose(a,y,38.237,.141,.059,0x9f835a,12)
      }
      for(let s of side){
         X(a+.662*s,6.209,38.209,.036,2.916,.124,0x745339)
         X(a+.669*s,6.209,38.276,.013,2.804,.021,0xb99566)
      }
      X(x+t*.143,5.765,38.237,.111,.726,.095,bronze)
      for(let h of [5.448,6.089])dot(x+t*.143,h,38.298,.044,.045,.037,gold,outer)
   }
   const mat=texture('runner',128,128,(g,w,h)=>{
     g.fillStyle='#201f1e';g.fillRect(0,0,w,h)
     for(let j=0;j<w;j+=4){
       g.fillStyle=j%8?'#41403c':'#493f35';g.fillRect(j,1,1.55,h)
       g.fillStyle='#161617';for(let y=0;y<h;y+=6)g.fillRect(j,(y+j/4)%h,1.67,1)
     }
     g.fillStyle='#8c7c64';for(let x of [1,126])g.fillRect(x,0,1,h)
   })
   face(0,4.629,38.811,2.518,5.463,mat,0,-pi/2)
   for(const s of side)X(1.277*s,4.617,39.926,.049,.028,3.368,0x8f7f67)
   X(0,4.619,41.571,2.578,.026,.061,0x987b51)
   for(let x of [-7.5,0,7.5]){
     const lining=[],idx=[],uv=[]
     for(let j=0;j<=24;j++){
       const a=j*pi/24,px=x+2.563*cos(a),py=12.652+2.563*sin(a),b=j*2
       lining.push(px,py,43.294,px,py,37.876)
       uv.push(j/24,0,j/24,1)
       if(j)idx.push(b-2,b,b-1,b,b+1,b-1)
     }
     mesh(lining,idx,uv,white,coffers)
     for(let t of side){
       X(x+2.259*t,6.246,37.884,.732,3.349,.372,wallMap)
       X(x+2.391*t,6.294,38.068,.289,3.445,.124,chalk)
       X(x+2.237*t,6.271,38.12,.288,2.429,.144,bronze)
       group(x+2.237*t,6.271,38.199,0,()=>{
          const g=band,m=m4.makeRotationZ(pi*.5).scale(C.set(2.316,.253,1))
          add(g,white,ironwork,m)
       })
       X(x+1.899*t,4.772,38.064,.791,.313,.69,base)
       for(let h of [4.909,7.794])X(x+2.197*t,h,38.153,.64,.112,.247,brass)
       X(x+2.483*t,4.824,40.518,.172,.38,4.842,base)
       X(x+2.475*t,5.048,40.518,.173,.092,4.889,mist)
       for(let y of [7.277,12.34,12.52])X(x+2.526*t,y,40.728,.164,.098,5.012,y===12.34?base:chalk)
       if(x){
          panel(x,t)
          R(x+t*.29,5.55,38.397,x+t*.29,6.251,38.397,.034,brass,6)
          for(let h of [5.562,6.249])R(x+t*.29,h,38.209,x+t*.29,h,38.401,.038,bronze,6)
       }
     }
     const cast=0x352f29
     add(band,white,ironwork,pose(x,9.867,38.122,3.826,.478,1,0,0,0))
     for(let y of [9.594,10.131,12.483,12.749])bar(x,y,38.072,3.913,.072,.179,cast)
     for(let y of [9.637,10.089,12.703])bar(x,y,38.165,3.861,.021,.034,0x897557)
     arch(x,12.661,38.086,1.877,1.906,.086,.159,bronze,outer)
     for(let j=-3;j<=3;j++){
        const u=x+j*.451,d=1.827*Math.sqrt(1-(j*.451/1.858)**2)
        bar(u,11.321,38.035,.034,2.331,.109,cast)
        bar(u,12.724+d*.5,38.021,.031,d,.149,cast)
        if(j%2)bar(u+.013,11.312,38.094,.012,2.298,.017,0x78654b)
     }
     for(const t of side){
        const u=x+t*1.647
        bar(u,11.327,38.029,.352,2.33,.118,cast)
        add(band,white,ironwork,pose(u,11.324,38.107,2.302,.322,1,0,0,pi*.5))
        for(const d of side)bar(u+d*.178,11.308,38.117,.037,2.348,.067,0x706046)
     }
     for(let j=0;j<3;j++)bar(x,10.46+j*.729,38.089,2.861,.041,.093,0x544333)
     for(let z of [39.171,41.091,42.864])arch(x,12.652,z,2.508,2.508,.129,.227,mist,outer,18)
   }
   medallion.emit()
   for(let t of side){
      const x=t*2.524
      group(x,0,40.691,-t*pi/2,()=>{
         // Smoked bronze screens in the returns of the central bay.
         // The frame stops at the projecting toe moulding on the stone.
         for(const d of side){
            const a=1.283*d
            bar(a,6.197,-.041,1.12,2.146,.095,0x403e37)
            for(let j=-1;j<=1;j++){
               add(band,white,ironwork,pose(a+j*.333,6.197,.016,1.93,.319,1,0,0,pi*.5))
            }
            for(const v of [-.525,-.165,.165,.525]){
               bar(a+v,6.192,.031,.049,2.071,.065,0x594e41)
               if(Math.abs(v)>.4)bar(a+v-.019,6.194,.066,.012,1.966,.022,0xa08767)
            }
            for(const y of [5.213,6.206,7.187])bar(a,y,.041,1.089,.061,.068,0x7c6b4e)
         }
         for(const [y,h,w,c] of [[7.735,.066,.101,mist],[7.826,.143,.178,0xc2b6a6],[7.923,.052,.231,chalk],
           [12.174,.164,.211,chalk]]){
            bar(-.212,y,-.091+w/2,5.135,h,w,c)
         }
         X(0,6.254,0,1.132,1.566,.069,bronze)
         X(0,6.248,.043,1.038,1.47,.048,0x484038)
         for(const d of side){
            bar(d*.51,6.247,.079,.016,1.469,.027,0x967d55)
            bar(0,6.247+d*.724,.078,1.012,.016,.025,0x967d55)
            for(const v of side)rod(d*.472,6.247+v*.676,.052,d*.472,6.247+v*.676,.085,.022,brass,outer,6)
         }
         sign('THE NEW YORK',0,6.727,.079,.934,.126)
         sign('PUBLIC LIBRARY',0,6.582,.079,.95,.108)
         sign('STEPHEN A.',0,6.137,.079,.874,.096)
         sign('SCHWARZMAN',0,6.017,.079,.891,.093)
         sign('BUILDING',0,5.866,.079,.786,.094)
         for(let y of [5.661,6.408])X(0,y,.094,.926,.017,.023,brass)
      })
   }
 }
 // Each stair is one extruded profile with a swept leading edge. Keep
 // the surveyed tread heights and exact sitting lines used by city/seating.
 function marbleFlights(){
   const p=[],uv=[],idx=[]
   function flight(a,half,baseY,n,rise,run,first){
     for(let i=0;i<n;i++){
       const y=baseY+(n-i)*rise,z=a+i*run,row=first+i
       const course=[[0,0,.008],[run-.035,-.001,.631],[run-.009,-.003,.674],
         [run+.009,-.009,.699],[run+.014,-.021,.724],[run+.013,-.036,.748],
         [run+.009,-.042,.764],[run,-.047,.783],[run,-rise,.993]]
       for(let j=1;j<course.length;j++){
         const b=p.length/3
         for(const v of [-half,half])for(let e=j-1;e<=j;e++){
           const [X,Y,V]=course[e]
           p.push(v,y+Y,z+X)
           uv.push(v,256+row+V)
         }
         idx.push(b,b+1,b+3,b,b+3,b+2)
       }
     }
   }
   flight(66.244,15.682,0,9,1.53/9,3.94/9,0)
   flight(46.409,14.325,1.528,18,3.08/18,7.6/18,9)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx)
   k.add(g,wallMap)
 }
 // Tables, red banners, planted stone basins and historical standards
 // on the flanking public walks. Keep to the existing furniture bays.
 function fifthCourt(){
   const floor=1.528,z=55.885
   const seating=window.CityBistro?.(k,'Fifth Avenue')
   const bed=window.CityBotanical?.(k,{name:'Library terrace',seed:4027,fine:false})
   const cast=0x202826,rim=0x37413c,green=0x184332,black=0x1a1a18
   const shadowMat=texture('railFoot',64,64,c=>{
     const g=c.createRadialGradient(32,32,3,32,32,32)
     g.addColorStop(0,'#181411be');g.addColorStop(.5,'#23191272');g.addColorStop(1,'#332c2100')
     c.fillStyle=g;c.fillRect(0,0,64,64)
   },{transparent:true,depthWrite:false})
   const flag=texture('rosePennant',128,320,(c,w,h)=>{
      const g=c.createLinearGradient(0,0,w,h)
      g.addColorStop(0,'#9b1e22');g.addColorStop(.19,'#c32c2d');g.addColorStop(1,'#a71322')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      c.fillStyle='#ffeacd';c.textAlign='center'
      c.font='bold 56px Georgia'
      for(let j=0;j<4;j++)c.fillText('NYPL'[j],64,72+j*56)
      c.fillStyle='#de9b72';c.fillRect(22,263,84,2)
      c.font='bold 12px Arial';c.fillText('FIFTH AVENUE',64,291)
      for(let x of [4,123]){c.fillStyle='#fbe6cc45';c.fillRect(x,0,1,h)}
   },{roughness:.92,side:T.DoubleSide},true)
   const guide=texture('fifthWayfinding',384,512,(c,w,h)=>{
      c.fillStyle='#173a34';c.fillRect(0,0,w,h)
      c.strokeStyle='#baaa7a';c.lineWidth=3;c.strokeRect(9,9,366,494)
      c.fillStyle='#fff6d6';c.textAlign='center'
      c.font='bold 37px Georgia';c.fillText('The New York',192,65,321);c.fillText('Public Library',192,107,312)
      c.fillStyle='#b9a565';c.fillRect(31,132,322,3)
      c.fillStyle='#fff5d9';c.font='bold 33px Arial';c.fillText('VISITOR GUIDE',192,195)
      for(let j=0;j<4;j++){
        c.fillStyle='#ffc482';c.textAlign='left';c.font='bold 19px Arial'
        c.fillText(['01','01','03','03'][j],41,258+50*j)
        c.fillStyle='#e7e6d7';c.font='23px Georgia'
        c.fillText(['Astor Hall','Treasures','McGraw Rotunda','Rose Main Reading Room'][j],83,258+50*j,268)
      }
      c.textAlign='center';c.font='bold 15px Arial';c.fillText('STEPHEN A. SCHWARZMAN BUILDING',192,474)
   },{roughness:.64},true)
   function standard(s,j){
     const latheBand=(p,c)=>lathe(0,0,0,p,c,outer,10)
     X(0,.056,0,.494,.122,.494,cast)
     latheBand([[.255,.102],[.235,.226],[.182,.31],[.164,.601],[.176,.706],[.126,.811],[.098,.922],[.073,3.992],[.098,4.024],[.153,4.168],[.295,4.242],[.286,4.281]],cast)
     latheBand([[.206,.229],[.239,.251],[.243,.286],[.193,.309]],rim)
     latheBand([[.142,.591],[.194,.627],[.193,.671],[.16,.731]],rim)
     latheBand([[.069,3.844],[.105,3.883],[.099,3.962],[.118,3.998]],rim)
     latheBand([[.254,4.866],[.331,4.909],[.327,4.971],[.193,5.023],[.132,5.079],[.05,5.112],[.041,5.206],[0,5.267]],cast)
     lathe(0,0,0,[[.215,4.25],[.274,4.908]],0xe3d7ae,glowing,8)
     for(let i=0;i<8;i++){
       const x=sin(i*pi/4),d=cos(i*pi/4)
       rod(x*.222,4.231,d*.222,x*.279,4.915,d*.279,.017,cast,outer,4)
       rod(x*.164,.312,d*.164,x*.154,.607,d*.154,.022,rim,outer,4)
     }
     for(let y of [2.182,3.896]){
       R(0,y,0,-s*1.007,y,0,.023,cast,6)
       dot(-s*1.007,y,0,.041,.041,.041,rim,outer)
     }
     face(-s*.534,3.038,0,.797,1.706,flag)
     for(let y of [.029,.177,.826]){
       R(s*.594,y,0,s*.594,y+.068,0,.252,green,10)
     }
     for(let l=0;l<12;l++){
       const x=s*.594+.216*sin(l*pi/6),d=.216*cos(l*pi/6)
       rod(x,.052,d,x,.841,d,.036,l%2?green:0x275746,outer,5)
     }
     R(s*.594,.78,0,s*.594,.875,0,.208,black,10)
     face(s*.594,.01,0,.798,.702,shadowMat,0,-pi/2)
   }
   function planter(s,j){
     for(const [y,w,h,d,t] of [[.069,1.513,.142,.761,base],[.189,1.421,.15,.704,mist],
       [.404,1.539,.337,.852,wallMap],[.585,1.68,.084,.956,chalk],[.634,1.583,.051,.871,base]]){
       X(0,y,0,w,h,d,t)
     }
     X(0,.657,0,1.442,.041,.755,0x483730)
     for(let i=0;i<5;i++){
       const x=(i-2)*.277
       bed?.add('laurel',x,.656,-.074,.552,.53+.172*sin(i+j),0xbed5ad)
       for(const d of side)bed?.add('annual',x,.657,d*.233,.434,.286+.15*cos(i+s*j),i%2?0xe79384:0xeceaba)
     }
   }
   function place(s,j){
     const x=s*(18.11+j*3.4)
     const lampPost=j%4===1,plant=j%4===2
     face(x,floor+.007,z,2.662,1.726,shadowMat,0,-pi/2)
     if(lampPost||plant){
       group(x,floor,z,0,()=>lampPost?standard(s,j):planter(s,j))
       return
     }
     const yaw=.207*sin(j*2.053+1.29*s)
     if(!seating){
       R(x,1.529,z,x,2.239,z,.051,bronze)
       R(x,2.238,z,x,2.271,z,.426,leaf,12)
       return
     }
     const busy=seating.table(x,floor,z,yaw,'meal')
     if(!busy)return
     group(x,2.269,z,yaw,()=>{
        X(-.072,.012,.071,.226,.025,.272,j%3?bronze:ink,.199)
        X(-.072,.029,.071,.216,.011,.256,mist,.199)
        X(-.072,.038,.071,.225,.006,.27,j%3?0x693336:green,.199)
        for(let a=0;a<busy;a++){
           const p=a===0?-.16:.207,v=a===0?-.194:.048
           R(p,.003,v,p,.151,v,.042,white,8)
           R(p,.044,v,p,.112,v,.044,j%3?0x926a46:green,8)
           R(p,.151,v,p,.166,v,.046,ink,8)
        }
     })
   }
   // Tree Census stems on the raised terrace emerge 1.53 m above the
   // sidewalk. Fit the wells at that upper datum, keeping every raised
   // edge below the shoe. The two trees east of the parapet stay at grade.
   const grove=[
     [-56.582,60.453,1.507],[-53.453,45.57,1.569],[-53.257,52.346,1.551],[-49.369,60.626,1.568],
     [-47.638,45.675,1.569],[-47.339,52.086,1.551],[-41.258,60.384,1.542],[-41.045,52.532,1.569],
     [-41.001,45.932,1.551],[-34.287,45.913,1.587],[-33.989,52.024,1.624],[-33.463,63.419,1.557],
     [29.481,62.775,1.485],[31.896,46.354,1.569],[31.901,53.608,1.569],[34.986,59.523,1.581],
     [38.168,53.701,1.569],[38.205,46.56,1.551],[44.73,46.048,1.532],[45.188,53.431,1.569],
     [50.345,60.017,1.501],[51.403,46.056,1.606],[51.999,53.959,1.551],[58.574,43.391,1.488]
   ]
   phases(function ironWells(){
     const grate=texture('fifthWell',384,384,c=>{
        const rng=k.rng(24814)
        c.fillStyle='#262423';c.fillRect(0,0,384,384)
        c.translate(192,192)
        const tracer=(r,width,tint)=>{
          c.strokeStyle=tint;c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
        }
        // Four removable quarters with ribbed castings, packing joints,
        // slotted corners and a circular root opening.
        for(let j=0;j<4;j++){
           c.rotate(pi*.5)
           for(let i=0;i<8;i++){
             const x=i*24.4+2
             c.fillStyle='#4e544f';c.fillRect(x,2,18.1,188)
             c.fillStyle='#777a6e';c.fillRect(x+1,4,1.8,184)
             c.fillStyle='#232a26';c.fillRect(x+16.6,4,1.53,183)
           }
           for(let a of [2,91,176]){
              c.fillStyle='#3b413f';c.fillRect(4,a,182,8)
              c.fillStyle='#6a6d62';c.fillRect(5,a+1,179,1.1)
           }
        }
        for(let r of [72,106,137,169]){
           tracer(r,11,'#1f2423');tracer(r-1,7,'#494f4d');tracer(r-3.1,1.6,'#71736c')
        }
        c.fillStyle='#27231d';c.beginPath();c.arc(0,0,66,0,tau);c.fill()
        for(let i=0;i<412;i++){
           const p=rng()*6.283,d=rng()*64
           c.fillStyle=i%2?'#4c3b26':'#221d15'
           c.fillRect(d*sin(p),d*cos(p),1+rng()*6,1+rng()*4)
        }
        for(let i=0;i<35;i++){
           c.fillStyle=['#665c3a','#675232','#737045','#908654'][i%4]
           c.beginPath();c.ellipse(357*rng()-178,350*rng()-175,1.25+2*rng(),1.63+5*rng(),rng()*pi,0,tau);c.fill()
        }
     },{roughness:.731,metalness:.25},true)
     for(const [x,v,w] of grove){
        face(x,floor+.009,v,w*2.057,w*1.933,shadowMat,0,-pi/2)
        face(x,floor+.016,v,w,w,grate,0,-pi/2)
        for(let s of side){
           X(x+s*w*.498,floor+.012,v,.039,.026,w+.031,cast)
           X(x,floor+.012,v+s*w*.498,w-.044,.028,.039,rim)
        }
     }
   })
   for(const s of side)phases(function walkFurniture(){
      for(let j=0;j<12;j++)place(s,j)
      const x=15.282*s
      group(x,1.527,55.849,0,()=>{
        X(0,.045,0,1.116,.09,.567,cast)
        for(let t of side)X(t*.449,.955,0,.049,1.818,.064,rim)
        X(0,1.266,0,1.058,1.407,.082,bronze)
        face(0,1.267,.048,.987,1.347,guide)
      })
      for(let u of [22.3,26.4]){
        const x=s*u
        X(x,1.532,59,1.706,.012,1.708,0x403d35)
        for(let t of side){
          X(x+t*.823,1.542,59,.057,.018,1.691,rim)
          X(x,1.542,59+t*.829,1.586,.018,.049,rim)
          for(let j=-8;j<=8;j++){
            const short=Math.abs(j)<5,p=short?.414:.794
            X(x+j*.091,1.543,59+t*(.802-p*.5),.038,.014,p,cast)
          }
        }
      }
   })
   phases(function releaseFurniture(){seating?.flush();bed?.flush()})
 }
 // Fifth Avenue. Stone balusters and the four carved urns are shared
 // profiles. Reuse the same exterior material and vertices at every post.
 function turning(rings,n){
   return new T.LatheGeometry(rings.map(([r,t])=>new T.Vector2(r,t)),n)
 }
 let spindle,urnLip,urnFoot,urnBody
 function balustrade(s){
    // The ends of the turned shaft disappear into their stone beds.
    spindle ||= turning([[.128,.041],[.081,.089],[.112,.167],[.126,.212],
       [.075,.328],[.081,.384]],6)
    const z=65.843
    X(s*37.87,2.492,z,43.136,.063,.535,base)
    X(s*37.87,2.753,z,43.188,.068,.771,chalk)
    X(s*37.87,2.071,z,43.134,.113,.691,mist)
    for(let j=0;j<=64;j++){
       const x=s*(17.038+j*.657)
       if(j%8){
          add(spindle,j%3?mist:0xd7cdbf,outer,pose(x,2.084,z,1,1,1,0,0,0))
       }else{
          X(x,2.31,z,.553,.556,.52,wallMap)
          X(x,2.438,z,.61,.062,.613,mist)
          for(let t of side)X(x,2.292,z+t*.27,.329,.169,.028,base)
       }
    }
 }
 function carvedVase(x,z){
    // From below, keep the undercut of the bowl and crest of its rolled
    // rim readable against the windows. The inner lip falls into shadow.
    urnFoot ||= turning([[.721,.0],[.759,.054],[.756,.116],[.688,.143],[.684,.186],
       [.491,.247],[.346,.273],[.269,.344],[.249,.39],[.296,.437],[.317,.496]],18)
    urnBody ||= turning([[.257,.463],[.424,.504],[.537,.53],[.561,.57],[.716,.724],
       [.773,.87],[.809,1.038],[.8,1.105],[.766,1.146],[.784,1.201]],24)
    urnLip ||= turning([[.762,1.165],[.812,1.177],[.852,1.197],[.902,1.225],
       [.915,1.273],[.901,1.31],[.859,1.329],[.723,1.332],[.681,1.296],[.653,1.119]],24)
    group(x,5.921,z,0,()=>{
       X(0,-.451,0,1.569,.912,1.679,wallMap)
       X(0,-.732,0,1.66,.13,1.785,base)
       X(0,-.695,0,1.695,.062,1.814,mist)
       X(0,-.155,0,1.651,.132,1.759,mist)
       X(0,-.065,0,1.812,.156,1.876,chalk)
       X(0,-.154,0,1.728,.042,1.813,base)
       for(let s of side){
          X(.791*s,-.412,0,.043,.317,1.32,mist)
          X(0,-.413,.848*s,1.231,.313,.033,mist)
       }
       add(urnFoot,mist,outer,pose(0,0,0,1,1,1,0,0,0))
       add(urnBody,0xd3c6b4,outer,pose(0,0,0,1,1,1,0,0,0))
       add(urnLip,chalk,outer,pose(0,0,0,1,1,1,0,0,0))
       R(0,1.129,0,0,1.154,0,.713,0x655a4c,20)
       R(0,1.103,0,0,1.127,0,.821,base,24)
       R(0,.374,0,0,.412,0,.289,chalk,16)
       for(let j=0;j<16;j++){
          const a=j*tau/16,c=sin(a),d=cos(a)
          R(.534*c,.532,.534*d,.741*c,.774,.741*d,.051,mist,5)
          R(.285*c,.352,.285*d,.546*c,.229,.546*d,.026,0xe2d8c8,4)
       }
       // Low relief masks and looping bands sit proud of the bowl.
       for(let j=0;j<4;j++)group(0,0,0,j*pi/2,()=>{
          dot(0,.948,.81,.127,.174,.074,chalk,outer)
          dot(0,.913,.885,.067,.054,.035,mist,outer)
          for(let s of side){
             R(.033*s,.996,.885,.092*s,1.009,.871,.021,base,5)
             R(.104*s,.841,.818,.142*s,1.063,.814,.044,mist,5)
             R(.144*s,1.042,.819,.187*s,1.083,.751,.043,chalk,5)
          }
          const pt=t=>{
             const a=pi*.5*t,r=.809-.029*sin(t*pi)
             return [r*sin(a),.996-.195*sin(t*pi),r*cos(a)]
          }
          for(let i=1;i<=7;i++)R(...pt((i-1)/7),...pt(i/7),.048,i%2?mist:chalk,5)
       })
    })
 }
 function terrace(){
   // West 40th. Match the park approach in grade and keep the paving
   // clear of the city trees outside the east terrace retaining wall.
   const court=near&&window.BryantPark?window.BryantPark.paving(k,cache):base
   // W 42nd. The terrain stops at the surveyed tree line. Bridge the
   // remaining 2–3 m behind the pits, all the way to the north facade.
   X(63.99,-.116,12.95,10.36,.324,114.49,court)
   X(-62.196,-.12,-2.871,6.751,.332,82.018,court)
   X(-64.098,-.124,54.159,2.947,.34,32.042,court)
   if(near){
     const edge=0x78766f,seat=0x335944
     X(-65.381,.045,13.15,.162,.042,113.895,edge)
     X(-61.883,.045,4.09,.134,.042,67.125,edge)
     for(const z of [-19.28,-5.241,-.149,28.312])X(-62.206,.054,z,5.87,.028,.172,edge)
     const plaque=texture('marshall',512,48,(g,w,h)=>{
       g.fillStyle='#b3aea4';g.fillRect(0,0,w,h)
       text(g,'MARSHALL ROSE PLAZA',256,26,491,28,'#e3e2d9')
       text(g,'MARSHALL ROSE PLAZA',256,25,491,28,'#4d4b44')
     },{},true)
     group(-64.319,0,-2.721,-pi/2,()=>face(0,.059,0,3.922,.42,plaque,0,-pi/2))
     for(const z of roseTerrace){
       const x=-60.566
       R(x,.047,z,x,.813,z,.044,seat,6)
       R(x,.786,z,x,.84,z,.422,seat,14)
       for(let d of side){
         const v=z+d*.716
         X(x,.494,v,.445,.052,.399,seat)
         for(let t of side){
           const u=x+t*.193
           rod(u,.05,v-d*.202,u,.939,v+d*.244,.017,seat,outer,5)
           rod(u,.056,v+d*.212,u,.498,v-d*.174,.017,seat,outer,5)
         }
         for(let y of [.811,.907])X(x,y,v+.222*d,.468,.077,.024,seat)
       }
     }
   }
   X(0,.744,51.99,119.258,1.568,28.508,wallMap)
   X(0,3.045,42.11975,28.67,3.127,8.5785,wallMap)
   if(near)marbleFlights()
   else{
     for(let i=0;i<3;i++){
       const y=1.53*(1-i/3)
       X(0,y/2,66.244+(i+.5)*3.94/3,31.364,y,3.94/3+.015,mist)
     }
     for(let i=0;i<4;i++){
       const y=3.08*(1-i/4),z=46.409+(i+.5)*7.6/4
       X(0,1.528+y/2,z,28.65,y,7.6/4+.01,chalk)
     }
   }
   if(near)phases(fifthCourt)
   phases(...side.map(s=>function stepsAndLion(){
     X(s*15.352,3.217,49.085,2.214,3.387,12.816,wallMap)
     X(s*15.352,4.991,49.14,2.428,.236,12.991,chalk)
     // Coping beside the lower flight meets the plinth of each lion.
     for(let j=0;j<9;j++){
       const d=3.94/9,z=66.244+(j+.5)*d,y=1.53*(1-j/9)+.19
       X(s*15.783,y*.5,z,.206,y,d-.002,base)
       if(near)X(s*15.783,y-.011,z,.252,.076,d+.008,chalk)
     }
     X(s*37.87,1.8,65.839,43.193,.588,.624,base)
     X(s*37.87,2.627,65.839,43.193,.223,.727,mist)
     if(near){
       balustrade(s)
       // The lower flight has two independent centre rails. Anchor posts
       // at tread centres. The floor height for walking stays continuous.
       const centre=s*lowerRail,tread=3.94/9
       const height=i=>1.53-.17*i
       const run=i=>66.244+tread*(i+.5)
       const top=i=>height(i)+.949
       R(centre,top(0),run(0),centre,top(8),run(8),.045,0xc69d61,10)
       R(centre,top(0)-.054,run(0),centre,top(8)-.054,run(8),.034,ink,7)
       for(const i of [0,8]){
         const z=run(i),end=i?70.16:66.05,y=top(i)
         R(centre,y,z,centre,y,end,.045,0xc69d61,9)
         R(centre,y,end,centre,y-.194,end,.04,bronze,8)
         R(centre,y-.194,end,centre,y-.194,z,.029,ink,7)
         dot(centre,y,end,.045,.045,.045,brass,outer)
       }
       const contact=texture('railFoot',64,64,c=>{
         const g=c.createRadialGradient(32,32,3,32,32,32)
         g.addColorStop(0,'#181411be');g.addColorStop(.5,'#23191272');g.addColorStop(1,'#332c2100')
         c.fillStyle=g;c.fillRect(0,0,64,64)
       },{transparent:true,depthWrite:false})
       // Ground the columns and sculpture where they meet the paving.
       // These fall wholly on the marble landings, clear of the treads.
       for(const x of [2.934,4.55,10.851])face(x*s,4.616,43.422,3.23,3.16,contact,0,-pi/2)
       for(const x of [2.411,9.972])face(x*s,4.616,40.654,1.69,5.627,contact,0,-pi/2)
       face(17.51*s,1.536,42.164,5.917,1.957,contact,0,-pi/2)
       face(16.788*s,1.536,63.955,3.416,4.541,contact,0,-pi/2)
       for(const i of [0,2,4,6,8]){
         const y=height(i),z=run(i)
         R(centre,y-.023,z,centre,top(i),z,.035,ink,8)
         R(centre,y+.002,z,centre,y+.049,z,.098,bronze,10)
         R(centre,y+.048,z,centre,y+.098,z,.054,ink,8)
         R(centre,top(i)-.133,z,centre,top(i)-.104,z,.046,brass,8)
         face(centre,y+.006,z,.53,.415,contact,0,-pi/2)
       }
       // The upper railing is straight, while the seat and walking
       // heights step by 171 mm. Land the sockets on whole treads.
       for(const u of [2.998,9.42]){
         const x=u*s,t=5.634,b=2.527
         R(x,t,46.427,x,b,54.068,.044,0xb28a54,9)
         R(x,t-.056,46.427,x,b-.056,54.068,.039,0x503a26,8)
         for(let [y,start,end] of [[t,46.427,46.08],[b,54.068,54.373]]){
            R(x,y,start,x,y,end,.044,0xb28a54,9)
            R(x,y,end,x,y-.245,end,.038,bronze,8)
            R(x,y-.245,end,x,y-.245,start,.031,0x57412c,7)
            dot(x,y,end,.044,.044,.044,0xc8a471,outer)
            dot(x,y-.245,end,.039,.039,.039,0xa08452,outer)
         }
         for(let j of [0,3,7,10,14,17]){
           const y=4.608-3.08*j/18,z=46.409+(j+.5)*7.6/18
           const high=t+(b-t)*(z-46.427)/7.641
           R(x,y+.019,z,x,high-.041,z,.039,bronze,8)
           R(x,y-.011,z,x,y+.034,z,.099,0x824e27,9)
           R(x,y+.03,z,x,y+.07,z,.076,0xbc955f,8)
           R(x,y+.063,z,x,y+.147,z,.052,0x655239,8)
           R(x,high-.142,z,x,high-.109,z,.058,brass,8)
           R(x,high-.11,z,x,high-.047,z,.053,ink,8)
           face(x,y+.006,z,.394,.359,contact,0,-pi/2)
         }
       }
       for(const z of [44.128,54.07])carvedVase(s*15.282,z)
     }
     phases(function guardian(){
       const pair=window.LibrarySculpture
       group(s*pair.axis,0,pair.centre,0,()=>pair.build(k,s,lod,{wallMap,base,chalk,mist,relief}))
     })
   }))
 }
 function clerestory(){
   // Rose Main Reading Room. Shallow hip roof on a continuous stone eave.
   // Ridge rises to the recorded high point, 38.18 m above the local datum.
   const a=47.99,d=13.82,b=34.17,y=34.524,h=3.506,metal=0x778080
   group(0,y,-30,0,()=>{
     for(const s of side){
       mesh([-s*a,0,s*d,s*a,0,s*d,s*b,h,0,-s*b,h,0],[0,1,2,0,2,3],[],s>0?0x908d82:0x828481,outer)
       mesh([s*a,0,s*d,s*a,0,-s*d,s*b,h,0],[0,1,2],[],metal,outer)
       if(far)continue
       for(const t of side)R(s*b,h,0,s*a,0,t*d,.094,0x989d92,5)
       X(0,-.01,s*d,96.143,.254,.249,base)
       X(a*s,-.01,0,.189,.254,27.633,base)
       if(near)for(let j=-26;j<=26;j++)R(j*1.31,.05,s*d,j*1.31,h+.022,0,.041,metal,4)
     }
     X(0,h+.018,0,2*b+.12,.257,.392,0x859087)
   })
   // Raised gabled skylight, crossing the shorter catalog-room axis.
   for(const s of side){
     X(s*6.1,34.821,-5.37,12.804,.183,22.464,0x7a8585,0,0,-s*.27)
     mesh([-12.2,33.21,-5.37+s*11.23,12.2,33.21,-5.37+s*11.23,0,36.49,-5.37+s*11.23],s>0?[0,1,2]:[2,1,0],[],mist,outer)
     if(!far)for(let j=-6;j<=6;j++)X(s*6.1,34.934,-5.37+j*1.731,12.658,.146,.146,metal,0,0,-s*.27)
     if(!far){
       X(s*37.63,25.551,23.48,41.919,.168,28.545,0x8d8376)
       for(let z of [9.58,36.6])X(s*37.7,25.752,z,42.241,.521,.409,mist)
       for(let x of [16.839,58.48])X(s*x,25.741,23.44,.46,.531,27.101,mist)
       for(const x of [24.05,31.42,38.74,46.08,53.42]){
         X(s*x,25.872,20.271,3.145,.782,5.01,base)
         for(let t of side)X(s*x+t*.764,26.466,20.271,1.735,.139,5.046,0x546467,0,0,-t*.33)
         if(near)for(let j=-2;j<=2;j++)for(let t of side)
           X(s*x+t*.764,26.567,20.271+j*1.191,1.768,.093,.082,mist,0,0,-t*.33)
       }
     }
   }
 }
 function envelope(){
   group(0,0,-43.344,pi,()=>sides(118.4,true))
   phases(...side.map(s=>function flank(){
     group(58.892*s,0,-2.721,s*pi/2,()=>sides(81.574,false,s>0))
     X(s*51.69,15.75,-2.822,13.546,31.65,80.777,wallMap)
     X(s*32.874,12.362,9.792,21.22,24.641,54.826,wallMap)
     X(37.079*s,27.948,7.413,43.333,6.511,1.026,wallMap)
     X(s*37.636,25.108,23.48,42.198,.83,29.041,base)
   }),roof)
 }
 function roof(){
   X(0,33.557,-6.431,116.68,.524,24.719,base)
   X(0,34.192,-30,95.768,.893,27.31,mist)
   X(0,28.993,-17.481,94.745,9.98,.625,wallMap)
   for(let t of side){
      X(t*12.91,24.986,22.924,13.987,.88,27.512,base)
      X(t*35.378,29.372,8.113,47.707,6.773,1.73,wallMap)
   }
   X(0,25.03,29.703,12.008,.92,16.361,base)
   X(0,29.319,15.429,12.194,.49,12.112,mist)
   X(0,33.404,7.441,22.981,.421,3.582,base)
   for(let s of side){
      X(s*5.964,27.011,15.422,.286,4.319,12.421,wallMap)
      X(s*8.668,29.571,9.763,5.543,7.511,.744,wallMap)
   }
   X(0,27.081,21.531,12.073,4.051,.417,wallMap)
   X(0,31.018,9.693,12.318,4.052,.487,wallMap)
   if(!near)X(0,12.171,10.411,116.78,24.344,53.882,mist)
   else{
     for(let i=-4;i<=4;i++)X(9.81*i,29.263,-17.076,5.618,7.383,.18,0x3c4a4d)
   }
   clerestory()
 }
 function chandelier(x,y,z,top,r){
   rod(x,y+.55*r,z,x,top,z,.027*r,bronze)
   for(const [Y,R] of [[-.46,.196],[-.337,.403],[-.175,.644],[0,.867],[.197,.657]]){
     rod(x,y+Y*r,z,x,y+(Y+.059)*r,z,R*r,brass,trim,12)
     rod(x,y+(Y-.066)*r,z,x,y+Y*r,z,(R-.055)*r,lamp,glowing,12)
   }
   for(let j=0;j<12;j++){
     const a=tau*j/12,dx=.788*r*sin(a),dz=.788*r*cos(a)
     box(x+dx,y+.128*r,z+dz,.104*r,.173*r,.104*r,lamp,glowing,a)
     if(j%3===0)rod(x+dx,y+.11*r,z+dz,x,y+1.226*r,z,.022*r,brass,trim,5)
   }
   dot(x,y-.55*r,z,.113*r,.148*r,.113*r,gold)
 }
 // Layered clouds in a gilt coffer. All wall, book and ceiling maps
 // are painted here once, without bitmaps of the real reading room.
 // Build the ceiling painting separately. A fast flight can abandon
 // the work between layers, so only a finished canvas enters the cache.
 function ceiling(){
   if(cache.panel)return
   const panel=texture('sky-brush',512,512,(c,w,h)=>{
     let state=881
     const g=c.createLinearGradient(0,0,0,h)
     ;['#ba8a67','#758795','#89a6bb','#a6b7c6','#d18e66'].forEach((v,i)=>g.addColorStop(i/4,v))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     // Soft brush layers and warm rims over a hand-set field of cumulus.
     const img=c.getImageData(0,0,w,h),d=img.data,noise=new Float32Array(w*h)
     // Reuse each octave's interpolation factors along the whole row.
     // Float64 preserves the final pixel rounding at the cloud edges.
     const col=new Uint16Array(w),mix=new Float64Array(w)
     function octave(level){
       const n=level+1,a=new Float32Array(n*n),weight=8/(level**.77)
       let s=state
       for(let i=0;i<a.length;i++){
         s=Math.imul(1664525,s)+1013904223>>>0
         a[i]=s/4294967296-.5
       }
       state=s
       for(let i=0;i<w;i++){
         const u=i/w*level,g=Math.floor(u),fx=u-g
         col[i]=g
         mix[i]=fx*fx*(3-2*fx)
       }
       for(let j=0;j<h;j++){
         const v=j/h*level,b=Math.floor(v),fy=v-b,T=fy*fy*(3-2*fy)
         for(let i=0;i<w;i++){
           const S=mix[i],k=b*n+col[i]
           noise[j*w+i]+=weight*((1-T)*((1-S)*a[k]+S*a[k+1])+T*((1-S)*a[k+n]+S*a[k+n+1]))
         }
       }
     }
     // Expand the three angle sums into row and column factors.
     // This keeps the same winding clouds without millions of calls
     // into trig during a cold walk from Bryant Park.
     const basis=Array.from({length:7},()=>new Float64Array(w))
     for(let i=0;i<w;i++){
        const ax=i*.049,bx=i*.047,cx=sin(i*.015)
        basis[0][i]=cos(ax);basis[1][i]=sin(ax)
        basis[2][i]=sin(bx);basis[3][i]=cos(bx)
        basis[4][i]=cos(cx);basis[5][i]=sin(cx)
        basis[6][i]=(i-w*.51)**2
     }
     function shade(y0,y1){
       let s=state
       for(let j=y0;j<y1;j++){
         const dy=(j-h*.43)**2,swirl=.126*sin(j*.036)
         const ay=j*.011,by=cos(j*.018)*1.33,cy=j*.044
         const ca=cos(ay),sa=sin(ay),cb=cos(by),sb=sin(by),cc=cos(cy),sc=sin(cy)
         for(let i=0;i<w;i++){
           const k=j*w+i,v=noise[k],a=Math.sqrt(basis[6][i]+dy)/303
           const drift=.22*(ca*basis[0][i]-sa*basis[1][i])+swirl
           const edge=Math.max(Math.abs(j-h*.5)/256,Math.abs(i-w*.5)/256)
           const field=.146*(cb*basis[2][i]+sb*basis[3][i])+.182*(cc*basis[4][i]-sc*basis[5][i])
           const fog=clamp((v*.82+drift*.71+a*.498+.36*edge+field+.049)*1.93)
           const lum=clamp(.408+.255*v+.422*field+1.54*(v-noise[Math.max(0,k-2051)]))
           s=Math.imul(1664525,s)+1013904223>>>0
           const grain=(s/4294967296-.5)*9
           d[4*k]=d[4*k]*(1-fog)+(144+123*lum)*fog+grain
           d[4*k+1]=d[4*k+1]*(1-fog)+(98+133*lum)*fog+grain
           d[4*k+2]=d[4*k+2]*(1-fog)+(91+103*lum)*fog+grain
         }
       }
       state=s
     }
     function gild(){
       c.putImageData(img,0,0)
       if(window.RoseHall){
         const frame=c.createRadialGradient(242,232,73,256,256,324)
         frame.addColorStop(0,'#ffffff08');frame.addColorStop(.57,'#eb9f5f09');frame.addColorStop(1,'#1a0e0b91')
         c.fillStyle=frame;c.fillRect(0,0,w,h)
         return
       }
       for(let j=0;j<15;j++){
         const pad=j*3
         c.strokeStyle=['#58301c','#854728','#975b2e','#cc8d3e','#452419'][j%5]
         c.lineWidth=3.12;c.strokeRect(pad,pad,w-pad*2,h-pad*2)
       }
       c.translate(w/2,h/2)
       for(let s=0;s<4;s++){
         c.rotate(pi*.5)
         for(let j=0;j<37;j++){
           c.fillStyle='#492213';c.beginPath();c.ellipse(-216+j*12,235,5,7,.42,0,tau);c.fill()
           c.fillStyle='#e9b559';c.beginPath();c.ellipse(-214+j*12,234,3,6,.42,0,tau);c.fill()
         }
         for(let j=0;j<16;j++){
           c.save();c.translate(194,194);c.rotate(j*pi/8)
           c.fillStyle='#6b3920';c.beginPath();c.ellipse(0,20,7,26,0,0,tau);c.fill()
           c.fillStyle='#ce984d';c.beginPath();c.ellipse(0,19,4,24,.071,0,tau);c.fill();c.restore()
         }
       }
     }
     phases(...[4,8,16,32,64,128,256].map(level=>function clouds(){octave(level)}),
       ...Array.from({length:8},(_,j)=>function highlights(){shade(j*64,(j+1)*64)}),gild)
   })
   delete cache['sky-brush']
   phases(function painted(){cache.panel=panel})
 }
 function materials(){
   const books=texture('stacks',1024,512,(c,w,h)=>{
     const r=k.rng(16),palette=['#6f2f18','#663425','#522916','#98432a','#a58552','#272c32','#274945','#6d211b','#554334','#485258','#947f62','#a9682e','#44241a','#672420']
     c.fillStyle='#1e130d';c.fillRect(0,0,w,h)
     for(let j=0;j<8;j++){
       const y=64*j
       let x=0,col=palette[j]
       while(x<w){
         const W=4+r()*8,H=38+r()*18
         if(r()<.29)col=palette[Math.floor(r()*palette.length)]
         c.fillStyle=col;c.fillRect(x,y+60-H,W-1,H)
         c.fillStyle='#e0c69350';c.fillRect(x+1,y+61-H,1,H)
         c.fillStyle='#06040277';c.fillRect(x+W-2,y+60-H,1,H)
         if(r()<.71){c.fillStyle='#e8c585';c.fillRect(x+.5,y+67-H,W-2,1.11);c.fillRect(x+.5,y+54,W-2,.85)}
         c.fillStyle=r()<.41?'#eeddb7':'#bc9152';c.fillRect(x+1,y+73-H,W-2.7,2+3*r())
         x+=W
       }
       c.fillStyle='#5d3516';c.fillRect(0,y+59,w,5);c.fillStyle='#aa7742';c.fillRect(0,y+59,w,1.4)
     }
     for(let i=0;i<9;i++){
       c.fillStyle='#331c0e';c.fillRect(128*i-6,0,12,512)
       c.fillStyle='#94603b';c.fillRect(128*i-3,0,6,512)
     }
   })
   const panel=cache.panel
   const plaster=texture('coffer',256,256,c=>{
     c.fillStyle='#402419';c.fillRect(0,0,256,256)
     c.translate(128,128)
     for(let i=0;i<5;i++){
       c.lineWidth=6;c.strokeStyle=i%2?'#6a381b':'#b67d38';c.strokeRect(-122+i*7,-122+i*7,244-i*14,244-i*14)
     }
     for(let j=0;j<16;j++){
       c.rotate(pi/8)
       for(const [x,s] of [[9,'#22120b'],[2,'#e7b369'],[0,'#aa7130']]){
         c.fillStyle=s;c.beginPath();c.ellipse(x,48,13,43,.21,0,tau);c.fill()
       }
     }
     c.fillStyle='#f4c26e';c.beginPath();c.arc(0,0,21,0,tau);c.fill()
   })
   const glass=window.RoseHall ? cache.rhGlass ||= RoseHall.windows(k,b) : texture('cityglass',256,384,(c,W,H)=>{
     const r=k.rng(14),g=c.createLinearGradient(0,0,W,H)
     g.addColorStop(0,'#8dbadc');g.addColorStop(.47,'#cee1ef');g.addColorStop(1,'#efe9df')
     c.fillStyle=g;c.fillRect(0,0,W,H)
     for(let j=0;j<7;j++){
       const h=r()*174+34
       c.fillStyle=j%2?'#bec8ce':'#dfd8cc';c.fillRect(j*39,h,39,H)
       for(let l=0;l<23;l++){
         c.fillStyle='#7f929d';for(let a=0;a<4;a++)c.fillRect(39*j+3+a*9,h+l*13,5,8)
       }
     }
   })
   if(!window.RoseHall)glass.color.setRGB(1.39,1.57,1.806)
   return {panel,books,plaster,glass}
 }
 function interior(){
   const rand=k.rng(315)
   const {panel,books,plaster,glass}=materials()
   const hall=window.RoseHall?.make(k,b,{cache,panel,face,box,dot,rod,arch,trim,stone})
   books.color.setRGB(.652,.61,.576)
   const screen=texture('public-catalog',256,160,(c,w,h)=>{
     c.fillStyle='#dee0db';c.fillRect(0,0,w,h)
     c.fillStyle='#172b35';c.fillRect(0,0,w,38)
     text(c,'LIBRARY CATALOG',94,20,156,13,'#fff7df')
     c.fillStyle='#ffffff';c.fillRect(16,51,216,22)
     c.fillStyle='#157565';c.fillRect(181,52,51,20)
     c.fillStyle='#23353a';c.font='11px Arial';c.fillText('Search titles and authors',22,66)
     c.fillStyle='#ffffff';c.fillText('Search',191,66)
     for(let i=0;i<5;i++){
       c.fillStyle=['#913827','#d48924','#285342','#294773','#98614c'][i]
       c.fillRect(19+45*i,89,31,48)
       c.fillStyle='#eadcb2';c.fillRect(23+45*i,96,22,6)
     }
   })
   const drawer=texture('cardfile',256,128,(c,w,h)=>{
     c.fillStyle='#522809';c.fillRect(0,0,w,h)
     for(let j=0;j<3;j++)for(let i=0;i<4;i++){
       const x=i*64,y=j*43
       c.fillStyle='#844521';c.fillRect(x+1,y+1,62,41)
       c.fillStyle='#bd8451';c.fillRect(x+2,y+2,59,2)
       c.fillStyle='#d5a54b';c.fillRect(x+13,y+9,38,15)
       c.fillStyle='#f3d399';c.fillRect(x+16,y+11,32,11)
       c.fillStyle='#463326';c.fillRect(x+19,y+16,26,1)
       c.fillStyle='#3f260e';c.fillRect(x+23,y+27,18,6)
       c.fillStyle='#d4a954';c.fillRect(x+23,y+27,18,3)
     }
   })
   const dial=texture('dial',256,256,(c,w,h)=>{
     c.translate(w/2,h/2)
     let b=c.createRadialGradient(-42,-45,19,0,0,124)
     b.addColorStop(0,'#fff9d8');b.addColorStop(.81,'#e1c698');b.addColorStop(1,'#978062')
     c.fillStyle=b;c.fillRect(-128,-128,256,256)
     c.strokeStyle='#5c3920'
     for(const r of [117,112,72]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
     c.font='bold 22px Georgia';c.textAlign='center';c.fillStyle='#251f17'
     for(let j=0;j<60;j++){
       if(j%5===0)c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][j/5],0,-83,37)
       c.fillRect(-1,-111,j%5?1:3,j%5?4:8);c.rotate(tau/60)
     }
     c.fillRect(-3,-103,6,127);c.rotate(.528)
     c.fillRect(-4,-69,8,81);c.beginPath();c.arc(0,0,8,0,tau);c.fill()
   })
   const grate=texture('greek-key',1024,64,(c,w,h)=>{
     c.fillStyle='#241d14';c.fillRect(0,0,w,h)
     for(let j=0;j<16;j++){
       c.lineWidth=6;c.strokeStyle='#b38b54'
       c.beginPath();c.moveTo(0,52);c.lineTo(53,52);c.lineTo(53,11);c.lineTo(20,11)
       c.lineTo(20,33);c.lineTo(36,33);c.lineTo(36,23);c.stroke()
       c.fillStyle='#ebb76f';c.fillRect(0,1,64,3);c.fillRect(0,60,64,3);c.translate(64,0)
     }
   })
   function balcony(w){
     const n=Math.ceil(w/6.2)
     for(let j=0;j<n;j++)face(w*((j+.5)/n-.5),4.683,1.137,w/n,.263,grate)
     box(0,4.498,1.069,w,.041,.097,brass,trim)
     for(let j=0;j<n*2;j++){
       const x=w*((j+.5)/(n*2)-.5)
       box(x,3.319,.575,.139,.85,.184,brown,trim,0,-.765)
     }
   }
   function clock(x,y,z,r){
     group(x,y,z,0,()=>{
       for(let [off,R,col] of [[0,1.22,oak],[.048,1.14,dark],[.104,1.068,brass],[.121,1.019,bronze]])arcDisk(0,0,off,r*R,r*R,col,trim,36)
       arcDisk(0,0,.14,r,r,chalk,dial,36)
       for(let a of side){
         box(a*r*1.047,-r*.44,.012,r*.28,.71*r,.201,brown,trim)
         dot(a*r*1.047,0,.012,.082,.106,.082,brass,trim)
       }
     })
   }
   const folio=texture('folio',256,192,(g,w,h)=>{
     g.fillStyle='#e3d3b3';g.fillRect(0,0,w,h)
     const r=k.rng(1913)
     for(let j=0;j<2;j++){
       const x=128*j
       g.fillStyle='#f0e5c9';g.fillRect(x+3,2,122,h-5)
       for(let n=0;n<29;n++){
         g.fillStyle=n===0?'#632512':'#7a654f';g.fillRect(x+13,17+n*5.34,n%9?88+r()*13:56,1.8)
       }
       g.fillStyle='#52391844';g.fillRect(x+1,3,4,h-6)
     }
     g.fillStyle='#667063';g.fillRect(146,29,81,61)
     g.strokeStyle='#ded6b8';g.beginPath()
     for(let i=0;i<17;i++){g.moveTo(146+i*4,30);g.lineTo(167+i*4,88)}g.stroke()
   })
   const folioPage=new T.PlaneGeometry()
   function paperwork(mode){
     const color=[0x416051,0x60352b,0x242b35,0x763728][Math.floor(rand()*4)]
     if(mode===2){
        box(0,.011,0,.323,.022,.234,ink,trim)
        box(0,.13,-.121,.321,.226,.015,black,trim,0,-.16)
        face(0,.132,-.109,.304,.191,screen,0,-.16)
        return
     }
     const w=mode ? .371 : .215
     box(0,.007,0,w,.014,.254,color,trim)
     box(0,.031,.004,w-.014,.041,.236,0xdcc7a2,trim)
     box(-w*.486,.034,-.001,.012,.052,.253,color,trim)
     if(mode){
        for(let t of side){
           box(t*.088,.062,0,.174,.021,.235,0xdfceaf,trim,0,0,-.069*t)
           const page=folioPage
           for(let j=0;j<4;j++)page.attributes.uv.setX(j,(t>0 ? .5 : 0)+.5*(j%2))
           // Lift the leaves at the sewn edge of the binding.
           for(let j=0;j<4;j++)page.attributes.position.setZ(j,(j%2)===(t>0?1:0)?0:.014)
           add(page,white,folio,pose(t*.088,.074,0,.174,.236,1,0,-pi/2,0))
        }
        box(0,.086,0,.006,.006,.237,0x947952,trim)
        box(-.221,.006,0,.009,.011,.16,bronze,trim,.08)
     }else box(0,.062,0,w,.011,.249,color,trim)
   }
   function desk(x,z){
     box(x,.821,z,1.22,.083,7.04,0xb68148,trim)
     box(x,.777,z,1.229,.017,7.046,0x4d2f17,trim)
     for(let s of side)box(x+.592*s,.857,z,.011,.014,7.019,bronze,trim)
     box(x,.739,z,1.083,.14,6.908,brown,trim)
     for(const t of [-1,0,1]){
       box(x,.386,z+3.063*t,.89,.728,.126,brown,trim)
       box(x,.078,z+3.063*t,1.047,.122,.204,oak,trim)
     }
     if(hall)hall.deskLamps(x,z)
     else for(let i=0;i<4;i++){
       const Z=z+(i-1.5)*1.693
       rod(x,.853,Z,x,.886,Z,.117,brass,trim,8)
       rod(x,.88,Z,x,1.221,Z,.026,brass,trim,5)
       add(shade,0x93632c,trim,pose(x,1.244,Z,1,1,1,0,0,0))
       rod(x,1.144,Z,x,1.16,Z,.158,lamp,glowing,8)
     }
     for(let i=0;i<6;i++)for(const s of side){
       const Z=z+(i-2.5)*1.127
       const reserved=!!window.RoseBooks&&Math.abs(x-8.44)<.01&&z<0&&s<0&&i===5
       const offset=(i===2||i===3) ? .929 : .87+rand()*.129
       const reader=hall?.hasReader(x+s*.929,Z,s)
       const X=reserved?7.494:x+s*(reader?.929:offset)
       const c=rand()<.5?0x663b1e:0x744523
       if(hall)hall.seated(X,Z,s,c)
       else{
       box(X,.449,Z,.456,.061,.462,c,trim)
       const backs=s===1?chairBack:chairBackReverse
       add(backs,c,trim,pose(X+s*.187,.686,Z,1,1,1,0,0,0))
       for(let t of side){
         post(X+.173*s,.443,Z+.18*t,.043,.838,.049,c,trim)
         post(X-.168*s,.223,Z+.18*t,.045,.423,.047,c,trim)
       }
       }
       const attended=reader||s*x>0&&i===(z>0?2:3)
       if((attended||rand()<.142)&&!reserved){
          const angle=(rand()-.5)*.23+s*pi/2
          group(x+s*.361,.864,Z,angle,()=>paperwork(attended?1:rand()<.38?2:0))
       }
     }
   }
   const shade=new T.CylinderGeometry(.082,.164,.181,10,1,true)
   function back(s){
     const p=[],idx=[]
     for(let j=0;j<=4;j++){
       const t=j/2-1,Z=t*.225,X=s*(.083-.091*t*t),Y=.294-.033*t*t
       p.push(X-.026*s,.034,Z,X,Y,Z,X-.044*s,Y,Z,X-.066*s,.034,Z)
       if(j)for(let i=0;i<3;i++){
         const a=j*4+i
         idx.push(a-4,a-3,a,a-3,a+1,a)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setIndex(s===1?idx:idx.reverse())
     return g
   }
   const chairBack=back(1),chairBackReverse=back(-1)
   function cases(x,z,w,h=3.331){
     face(x,h*.5,z,w,h,books)
     box(x,.087,z+.171,w,.174,.319,mist)
     if(w>6)face(x,.23,z+.233,w-.12,.153,grate)
     for(let j=0;j<=8;j++)box(x,j*h/8,z+.059,w,.052,.196,oak,trim)
     for(let j=0;j<=5;j++)box(x+w*(j/5-.5),h*.5,z+.088,.072,h,.247,brown,trim)
     box(x,h+.141,z+.096,w,.19,.392,brass,trim)
   }
   function windowBay(x){
     const r=2.898,y=10.657
     const p=[],uv=[],idx=[]
     for(let i=0;i<=22;i++){
       const a=i*pi/22,x1=x+r*cos(a),y1=y+r*sin(a)
       p.push(x1,5.56,.041,x1,y1,.041);uv.push(.5+.5*cos(a),0,.5+.5*cos(a),(y1-5.56)/7.97)
       if(i){const j=i*2;idx.push(j-2,j-1,j,j,j-1,j+1)}
     }
     mesh(p,idx,uv,0xffffff,glass)
     arch(x,y,.342,r,r,.29,.321,chalk,stone,22)
     arch(x,y,.47,r+.261,r+.261,.144,.453,white,stone,22)
     box(x,y+r+.373,.399,.559,.71,.32,mist)
     for(let j=-3;j<=3;j++){
       const H=5.1+r*sqrt(1-(j/3)**2)
       box(x+r*j/3,5.56+H/2,.097,j%3?.044:.069,H,.121,black,trim)
     }
     for(let j=0;j<7;j++){
       const H=6.494+j*1.065
       box(x,H,.179,H<y?5.83:2*sqrt(r*r-(H-y)**2),.043,.073,dark,trim)
     }
     for(const t of side){
       box(x+t*(r+.18),8.15,.173,.299,5.283,.327,mist)
       box(x+t*(r+.22),10.582,.247,.592,.217,.466,chalk)
     }
   }
   function longWall(entrance){
     box(0,9.3,-.227,90.62,13.14,.444,mist)
     box(0,3.761,.327,90.62,.221,1.434,brown,trim)
     for(const y of [3.59,3.92,14.24,14.57,15.13])box(0,y,.227,90.62,.15,y>12?1.047:1.751,y>12?chalk:oak,y>12?stone:trim)
     for(let j=-4;j<=4;j++){
       const x=j*9.81
       windowBay(x)
       if(!entrance||j){
         cases(x,.329,9.78)
       }else{
         for(const t of side)cases(t*3.64,.329,2.241)
         for(const t of side)box(t*2.356,1.864,.37,.331,3.758,.971,oak,trim)
         box(0,3.489,.64,5.337,.271,.557,brown,trim)
         sign('PUBLIC CATALOG',0,3.42,.941,4.026,.311)
       }
       face(x,4.892,.172,6.043,2.115,books)
       box(x,5.94,.248,6.23,.152,.42,brown,trim)
       for(const s of side){
         box(x+s*4.747,8.977,.142,.209,10.625,.287,chalk)
         box(x+s*4.747,13.984,.151,.498,.223,.526,white)
       }
     }
     for(let j=-129;j<=129;j++)post(j*.348,4.357,1.016,j%6?.031:.086,.986,.061,bronze,trim)
     box(0,4.901,1.062,90.54,.094,.146,oak,trim)
     balcony(90.45)
     box(0,3.589,1.051,90.54,.052,.094,lamp,glowing)
     for(const t of side)box(44.681*t,1.967,.019,1.371,3.989,.684,brown,trim)
   }
   function delivery(){
     // A paneled end wall meets readers arriving from the catalog room.
     for(let t of side)group(0,0,7.766*t,t>0?0:pi,()=>{
        box(0,2.253,-.137,4.128,4.479,.217,brown,trim)
        for(let s of side){
           box(s*1.883,2.163,.046,.241,4.201,.392,oak,trim)
           box(s*1.78,2.221,.239,.061,3.918,.048,brass,trim)
           box(s*.795,1.819,.015,1.554,3.298,.142,oak,trim)
           box(s*.795,.714,.096,1.367,.901,.101,brown,trim)
           box(s*.795,.719,.158,1.222,.749,.054,oak,trim)
           face(s*.795,1.884,.113,1.344,1.129,books)
           box(s*.795,2.699,.09,1.363,.335,.135,bronze,trim)
        }
        for(let y of [.171,1.24,2.478,3.413,3.93])box(0,y,.169,4.152,.115,.234,oak,trim)
        for(let [s,msg] of [[-1,'←  SOUTH HALL'],[1,'NORTH HALL  →']]){
           group(s*1.21*t,0,0,0,()=>sign(t>0?msg:s>0?'NORTH HALL  ←':'→  SOUTH HALL',0,3.179,.158,1.411,.248))
        }
        arch(0,4.256,.198,2.083,.947,.146,.173,oak,trim)
        arch(0,4.256,.201,1.937,.863,.077,.196,brass,trim)
        clock(0,4.277,.227,.489)
        sign('ROSE MAIN READING ROOM',0,3.668,.164,3.532,.306)
     })

     box(0,1.133,0,3.56,2.266,15.093,brown,trim)
     box(0,1.102,0,4.798,.139,15.35,oak,trim)
     for(const y of [3.461,3.78,4.09,4.411])box(0,y,0,y===4.09?4.921:4.711,.31,15.62,y===4.09?brown:oak,trim)
     for(const s of side)group(s*2.168,0,0,s*pi/2,()=>{
       for(let j=-2;j<=2;j++){
         const x=j*3
         face(x,1.808,-.355,2.97,1.14,books)
         arch(x,2.518,.073,1.32,.836,.139,.33,oak,trim,14)
         arch(x,2.518,.039,1.323,.837,0,.21,brown,trim,14,3.51)
         box(x,.576,.052,2.843,.888,.151,oak,trim)
         box(x,2.85,-.104,1.764,.281,.127,bronze,trim)
       }
       for(let j=-2.5;j<=2.5;j++){
         const x=j*3
         rod(x,.137,0,x,3.338,0,.126,oak,trim,8)
         box(x,2.518,0,.408,.283,.48,brass,trim)
         box(x,.605,0,.288,1.132,.33,brown,trim)
       }
       clock(0,4.537,.396,.56)
       for(let t of side)sign(t<0?'BOOK DELIVERY':'RESEARCH',t*3.33,3.876,.358,3.757,.33)
       for(let j=-2;j<=2;j++){
         const X=j*3
         box(X,.57,.14,2.219,.663,.068,brown,trim)
         box(X,.57,.188,2.088,.536,.043,oak,trim)
         for(let a of side)box(X+a*.884,.576,.219,.078,.519,.042,brass,trim)
         box(X,4.655,0,2.77,.228,.297,oak,trim)
         for(let n=0;n<5;n++)box(X+(n-2)*.477,4.77,.036,.167,.201,.231,bronze,trim)
         for(let n=0;n<4;n++){
            const z=.156+n*.034
            box(X-.81,1.198+.046*n,z,.339,.04,.27,[dark,gold,leaf,brown][n],trim,n*.078)
         }
       }
       for(let j=-4;j<=4;j++)face(j*1.58,4.211,.33,.35,.331,plaster)
     })
   }
   function reading(){
     box(0,-.11,0,90.603,.22,23.856,0x8c533e,tiles)
     box(0,15.942,0,90.621,.204,23.93,0x8a4f2a,trim)
     phases(...side.map(s=>function readingWall(){
       for(const t of [1.861,9.226])box(0,.012,t*s,90.541,.021,.464,0xdfd8c7)
       group(0,0,11.893*s,s>0?pi:0,()=>longWall(s>0))
      group(45.13*s,0,0,-s*pi/2,()=>{
         box(0,7.967,-.195,24.22,15.926,.424,mist)
         for(const u of side){
           cases(7.43*u,.311,8.63)
           face(u*7.43,4.742,.286,8.52,2.61,books)
         }
         box(0,2.791,.223,5.518,5.59,.682,brown,trim)
         if(hall)hall.door()
         else for(const t of side){
           box(t*1.201,2.033,.607,2.123,3.933,.157,oak,trim)
           box(t*1.201,2.358,.711,1.866,2.599,.124,brown,trim)
           dot(t*.348,1.293,.831,.088,.088,.118,brass)
         }
         arch(0,9.669,.263,2.97,3.044,.355,.337,chalk)
         for(const u of side){
           box(u*3.14,7.63,.158,.331,4.077,.326,chalk)
           box(u*3.14,9.623,.193,.647,.271,.522,white)
           for(const x of [4.42,10.92]){
             box(u*x,9.432,.181,.739,10.403,.511,white)
             box(u*x,14.431,.238,1.101,.397,.731,mist)
             box(u*x,5.638,.242,.921,.343,.697,chalk)
           }
           if(!hall)for(let i=0;i<6;i++)face(u*7.56,6.76+i*1.338,.039,3.64,.36,fret)
         }
         box(0,14.781,.272,23.739,.373,.471,chalk)
         box(0,14.299,.237,23.739,.131,.387,white)
         if(!hall){
         box(0,9.041,.136,4.392,5.104,.213,chalk)
         box(0,9.048,.257,3.931,4.631,.154,mist)
         face(0,9.268,.378,2.217,2.217,plaster)
         }
         for(let t of side){
           if(!hall)box(t*2.631,2.38,.515,.262,4.735,.586,mist)
           if(s<0){
             arcDisk(t*1.182,2.636,.791,.451,.624,brass,trim)
             arcDisk(t*1.182,2.636,.807,.403,.598,black,trim)
             arcDisk(t*1.182,2.636,.815,.364,.552,0x6f7879,trim)
           }
           box(t*.327,1.329,.827,.151,.421,.043,bronze,trim)
           box(t*.382,1.32,.899,.217,.042,.047,brass,trim)
           if(!hall)box(t*1.32,5.823,.597,2.91,.215,.711,oak,trim,0,0,-t*.27)
         }
         box(0,12.941,.306,.752,.871,.467,white)
         if(!hall)box(0,5.348,.532,6.078,.325,1.098,gold,trim)
         sign(s>0?'NORTH HALL':'SOUTH HALL',0,4.793,.603,4.011,.559)
       })
     }),readingCeiling)
   }
   function readingCeiling(){
     if(hall)hall.ceilingBays()
     else{
     for(let j=-1;j<=1;j++){
       const x=j*30.117
       face(x,15.638,0,26.91,14.264,panel,j===0?0:pi,pi/2)
       for(let t of side)for(let a of side){
          box(x+t*12.92,15.461,a*6.872,.919,.31,.907,brown,trim)
          face(x+t*12.92,15.287,a*6.872,.847,.867,plaster,0,pi/2)
       }
       for(const t of side){
         for(const [off,h,c] of [[.31,.264,brass],[.57,.371,brown],[.88,.287,gold],[1.139,.489,oak]]){
           box(x,15.669-h*.5,t*(7.044+off),29.367,h,.27,c,trim)
           box(x+t*(13.181+off),15.669-h*.5,0,.255,h,14.559,c,trim)
         }
       }
     }
     for(const s of side){
       for(let j=-17;j<=17;j++){
         face(j*2.532,15.581,s*9.724,2.328,2.693,plaster,0,pi/2)
         box(j*2.532+1.26,15.551,s*9.764,.207,.481,3.353,brown,trim)
       }
       for(let j=-4;j<=4;j++)chandelier(j*9.81,9.66,s*6.92,15.654,1.14)
       box(0,15.216,s*11.343,90.574,.607,.681,brown,trim)
     }
     }
     phases(function atlasStands(){delivery()
     // A standing atlas and an oak bench in each hall next to the desk.
     for(let t of side){
       group(3.274*t,0,5.522,t*pi/2,()=>{
          box(0,.542,0,1.506,1.051,.731,oak,trim)
          for(let j=0;j<5;j++){
             box(0,.199+j*.174,.375,1.394,.129,.032,brown,trim)
             box(0,.204+j*.174,.409,.196,.045,.047,brass,trim)
          }
          box(0,1.146,0,1.642,.103,.911,oak,trim,.0,.193)
          face(0,1.211,0,1.209,.717,folio,0,-pi/2+.193)
          box(0,1.152,.431,1.513,.099,.058,brass,trim)
       })
       group(3.26*t,0,-5.522,t*pi/2,()=>{
          box(0,.443,0,1.537,.094,.611,oak,trim)
          box(0,.784,-.254,1.481,.713,.096,brown,trim)
          box(0,.794,-.198,1.341,.471,.049,oak,trim)
          arcDisk(0,.826,-.164,.156,.156,bronze,trim)
          for(let v of side)box(v*.634,.34,0,.108,.67,.621,brown,trim)
       })
     }
     })
     const batch=10
     phases(...Array.from({length:Math.ceil(tables.length/batch)},(_,row)=>function oakDesks(){
       for(let i=row*batch;i<Math.min(tables.length,(row+1)*batch);i++){
         const [x,z]=tables[i]
         desk(x,z+30)
       }
     }))
     hall?.furniture()
   }
   phases(function readingRoom(){group(0,upper,-30,0,reading)})
   if(window.RoseBooks)phases(function readingDesk(){
     group(0,upper,-30,0,()=>RoseBooks.build(k,b,{box,rod,trim}))
   })
   // Low barrel along the hall. A continuous intrados carries narrow ribs,
   // while separate recessed ceiling plates follow the pitch of the stone.
   function vault(x,y,z,w,h,d,bronzed=false){
     let p=[],idx=[]
     const tint=bronzed?0x744228:mist,mat=bronzed?trim:stone,n=24
     for(let j=0;j<=n;j++){
       const a=j*pi/n,X=x+w*cos(a),Y=y+h*sin(a),i=j*2
       p.push(X,Y,z-d/2,X,Y,z+d/2)
       if(j)idx.push(i-2,i-1,i,i,i-1,i+1)
     }
     mesh(p,idx,[],tint,mat)
     for(const t of [-2,-1,0,1,2]){
        const Z=z+t*d*.233
        arch(x,y,Z,w-.212,h-.184,.267,.196,bronzed?brass:chalk,mat,22)
     }
     for(let i=-2;i<2;i++){
       const Z=z+(i+.5)*d*.233,span=d*.221
       for(let j=3;j<9;j++){
          const a=pi*(j+.5)/12,dx=w*sin(a),dy=h*cos(a),r=-Math.atan2(dy,dx)
          box(x+(w-.071)*cos(a),y+(h-.063)*sin(a),Z,Math.hypot(dx,dy)*.244,.103,span-.127,bronzed?oak:white,mat,0,0,r)
          box(x+(w-.105)*cos(a),y+(h-.129)*sin(a),Z,Math.hypot(dx,dy)*.205,.113,span-.405,bronzed?bronze:mist,mat,0,0,r)
       }
     }
   }
   // Octagonal brass lantern and decorative frames, hung on a continuous stem.
   function lantern(x,y,z,top,r){
      rod(x,y+.631*r,z,x,top,z,.042*r,bronze,trim,6)
      rod(x,y-.916*r,z,x,y+.917*r,z,r*.741,lamp,glowing,8)
      for(let h of [-.997,-.893,.879,1.012])rod(x,y+h*r,z,x,y+(h+.09)*r,z,r*.841,bronze,trim,8)
      for(let i=0;i<8;i++){
        const X=x+.762*r*sin(i*pi/4),Z=z+.762*r*cos(i*pi/4)
        rod(X,y-.943*r,Z,X,y+.971*r,Z,.051*r,bronze,trim,4)
        rod(X,y+1.081*r,Z,x,y+1.471*r,z,.057*r,brass,trim,4)
      }
      dot(x,y-1.126*r,z,.16*r,.236*r,.16*r,brass,trim)
   }
   function astorWest(){
     group(0,0,29.395,pi/2,()=>vault(0,11.331,0,6.253,3.613,23.676))
     if(!window.RoseHall)lantern(0,10.483,30.012,15.517,.896)
     for(let y of window.Gottesman?[10.717,11.229]:[lower+.269,lower+.614,10.717,11.229])box(0,y,23.412,34.921,y===10.717?.391:.194,.481,chalk)
     for(let j=-1;j<=1;j++){
        let x=j*3.132
        if(window.Gottesman){
           arch(x,9.164,23.218,1.304,1.369,0,1.691,white,stone,24,10.883)
           box(x,8.574,23.369,2.632,.329,.446,dark,trim)
           for(let y of [8.373,8.767,9.138])box(x,y,23.516,2.574,.077,.271,bronze,trim)
           for(let i=-3;i<=3;i++){
              const a=i*.418
              rod(x,9.151,23.519,x+1.245*sin(a),9.152+1.306*cos(a),23.516,.021,brass,trim,6)
           }
        }else{
        box(x,7.051,23.312,2.666,4.882,.23,bronze,trim)
        face(x,7.029,23.448,2.429,4.511,panes)
        arcDisk(x,9.141,23.469,1.304,1.361,bronze,trim)
        for(let t of side){
           box(x+t*.496,6.196,23.524,.047,2.91,.061,brass,trim)
           box(x+t*.172,5.854,23.587,.04,.666,.064,gold,trim)
           box(x+t*.643,4.977,23.553,1.26,.712,.119,0x3a3128,trim)
        }
        box(x,6.013,23.505,.088,2.992,.109,bronze,trim)
        for(let y of [5.365,7.514,9.142])box(x,y,23.503,2.658,.109,.129,bronze,trim)
        for(let t=-3;t<=3;t++)rod(x,9.138,23.542,x+1.258*sin(t*.435),9.142+1.33*cos(t*.435),23.551,.024,brass,trim,5)
        }
        arch(x,9.164,23.716,1.303,1.367,.29,.429,white)
        box(x,10.572,23.783,.318,.478,.332,base)
     }
     for(let j=-1.5;j<=1.5;j++){
        const x=j*3.132
        rod(x,lower+.449,23.594,x,8.988,23.594,.242,chalk,stone,12)
        for(let h of [lower+.194,lower+.435,8.849,9.161])box(x,h,23.579,.569,.274,.613,white)
     }
     sign('ASTOR HALL',0,10.973,23.721,4.321,.422,'#352919','#b9ab92')
     sign('GOTTESMAN HALL',0,window.Gottesman?8.555:7.911,23.631,2.48,.301)
     for(let s of side){
       // Slim bronze-framed directories against the side piers.
       group(s*(window.Gottesman?1.566:3.117),lower,24.382,0,()=>{
          box(0,.113,0,1.166,.188,.331,bronze,trim)
          box(0,1.171,0,1.082,2.153,.155,0x312c2a,trim)
          sign('VISITOR GUIDE',0,1.958,.088,.899,.166,'#f9eede','#2c2625')
          for(let [i,label] of ['1   EXHIBITIONS','2   RESEARCH','3   ROSE MAIN','3   PUBLIC CATALOG'].entries()){
             box(0,1.765-.328*i,.092,.868,.009,.011,brass,trim)
             sign(label,0,1.611-.328*i,.097,.884,.119,'#f9eede','#2c2625')
          }
       })
       for(let x of [6.872,9.855])box(s*x,10.333,23.482,.334,11.477,.568,chalk)
       sign(s>0?'ROSE MAIN   →':'←   ROSE MAIN',s*3.113,window.Gottesman?8.566:7.853,window.Gottesman?23.628:23.826,2.123,.264,'#f2deb3','#342318')
     }
   }
   function portrait(s){
      const c=0xd5c4a9
      arcDisk(0,14.882,.059,1.144,1.172,0xae9c87,stone)
      box(0,13.751,.049,2.289,2.321,.036,0xb9aa96)
      arch(0,14.888,.266,1.144,1.182,.252,.248,white)
      for(let t of side)box(t*1.259,13.884,.117,.243,2.178,.317,white)
      box(0,12.69,.179,2.907,.241,.721,white)
      box(0,12.326,.114,2.393,.401,.549,mist)
      sign(s>0?'JOHN M. CARRÈRE':'THOMAS HASTINGS',0,12.338,.408,2.07,.206,'#ddc798','#342318')
      if(window.RoseHall?.portrait){
        arch(0,14.888,.278,1.385,1.432,.067,.182,mist)
        arch(0,14.888,.324,1.457,1.512,.102,.179,white)
        for(let t of side){
           box(t*1.642,14.519,.111,.173,4.061,.221,chalk)
           box(t*1.499,14.609,.239,.052,3.982,.093,white)
           box(t*1.283,14.873,.361,.382,.105,.178,white)
           for(let j=-1;j<=1;j++){
              const X=t*(1.277+j*.061)
              rod(X,12.776,.271,X,14.824,.271,.029,mist,stone,7)
           }
        }
        box(0,16.557,.164,3.526,.161,.361,mist)
        box(0,16.682,.199,3.684,.089,.401,white)
        box(0,12.527,.192,3.453,.112,.376,white)
        window.RoseHall.portrait(k,b,s,cache)
        return
      }
      group(0,12.824,.486,.095*s,()=>{
        lathe(0,0,0,[[.343,0],[.311,.16],[.195,.219],[.224,.294],[.461,.414],[.59,.686],[.451,.773],[.17,.832]],c,stone,14)
        dot(0,.942,0,.164,.337,.189,c,stone)
        dot(0,1.313,.03,.284,.359,.351,c,stone)
        dot(0,1.114,.171,.211,.24,.211,c,stone)
        dot(0,1.463,-.04,.306,.242,.321,base,stone)
        dot(0,1.204,.375,.051,.102,.096,c,stone)
        for(let t of side){
           dot(t*.123,1.281,.341,.086,.036,.051,shadow,stone)
           dot(t*.286,1.19,.04,.048,.105,.074,c,stone)
           dot(t*.085,1.098,.365,.102,.044,.059,base,stone)
           box(.171*t,.705,.42,.131,.362,.169,white,stone,0,0,-.338*t)
        }
      })
   }
   // A compact McGraw Rotunda links the twin stairs to Bill Blass. Original
   // graphic panels evoke the crafts of making books in the four arched bays.
   function rotunda(){
     group(0,0,13.046,pi/2,()=>vault(0,23.011,0,3.354,3.288,11.32,true))
     face(0,25.877,13.046,8.601,2.327,panel,0,pi/2)
     phases(...side.map(s=>function rotundaPanels(){
        group(s*5.283,0,19.25,-s*pi/2,()=>{
          arch(0,20.179,.263,2.397,1.736,.396,.774,white)
          for(let t of side)box(t*2.529,18.73,0,.384,3.219,.463,chalk)
        })
        const z=s>0?16.323:9.797
        group(0,0,z,s>0?pi:0,()=>{
          for(let [y,h,w,col] of [[22.663,.63,11.293,brown],[22.304,.118,11.37,brass],[23.061,.239,11.53,oak]])box(0,y,.187,w,h,.429,col,trim)
          for(let j=-12;j<=12;j++)box(j*.436,22.826,.393,.213,.197,.263,brass,trim)
          for(let t of side){
            const i=(s>0?2:0)+(t>0?1:0)
            group(t*3.984,0,0,0,()=>{
              box(0,19.811,.052,3.204,5.66,.244,brown,trim)
              box(0,17.637,.167,3.356,.729,.368,base)
              face(0,19.872,.286,2.49,3.309,marquetry(i))
              arch(0,21.032,.32,1.212,.971,.133,.321,brass,trim)
              for(let u of side){
                box(u*1.337,19.721,.302,.207,4.469,.386,oak,trim)
                for(let r of [-1,0,1])box(u*1.337+r*.074,19.649,.507,.034,3.843,.039,bronze,trim)
                box(u*1.337,21.887,.319,.421,.23,.533,gold,trim)
              }
              sign(['THE SCRIBE','THE BINDERY','THE PRINTING PRESS','THE COMPOSITOR'][i],0,18.085,.354,2.074,.226)
            })
          }
          if(s>0){
             box(0,21.475,-.04,5.637,2.491,.497,brown,trim)

             for(let j=-1;j<=1;j++){
                box(j*1.626,19.608,-5.012,1.54,4.386,.201,oak,trim)
                box(j*1.626,19.637,-4.899,1.333,3.853,.132,brown,trim)
             }
             sign('McGRAW ROTUNDA',0,20.947,.451,3.743,.396)
             sign('←    FIFTH AVENUE    →',0,19.224,-4.738,3.464,.273)
          }else sign('BILL BLASS PUBLIC CATALOG ROOM',0,21.772,.47,4.366,.433)
        })
     }),function rotundaLantern(){
       lantern(0,22.877,12.846,25.864,.561)
       box(0,22.959,16.569,12.009,3.534,.464,brown,trim)
     })
   }
   function marquetry(i){
     // Original illustrations of the written word, a bookbinder's craft,
     // a screw press and loose type. Restricted earth pigments and gilding.
     return texture('printing'+i,300,400,(g,w,h)=>{
       const r=k.rng(1711+i)
       const ink=['#203334','#542a1e','#4f2821','#1d2d35'][i],copper='#ad7242'
       const gold='#d0a562',leaf='#dac18c',paper='#d3b680'
       const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
       const line=(x,y,u,v,c,l=1)=>{g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
       const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
       rect(0,0,w,h,'#372117');rect(8,9,w-16,h-18,ink)
       for(let [R,c] of [[129,copper],[124,ink],[119,gold],[117,'#92512c'],[97,'#bf8c4e']])circle(150,160,R,c)
       for(let j=0;j<63;j++){
          const a=j*tau/63
          line(150+101*sin(a),160+101*cos(a),150+114*sin(a),160+114*cos(a),gold,2.1)
       }
       rect(14,291,272,90,'#4a291e')
       if(i===0){
          for(let a=-1;a<=1;a+=2){
            g.save();g.translate(149,264);g.scale(a,1);g.rotate(-.11)
            for(let j=4;j>=0;j--){
              rect(0,-71+4*j,112,105,j===4?'#322018':j%2?gold:paper)
              rect(0,33+4*j,112,2,'#62331d')
            }
            for(let j=0;j<15;j++)line(9,-60+j*5,66+r()*31,-60+j*5,ink,1.15)
            g.restore()
          }
          g.save();g.translate(145,226);g.rotate(.528)
          for(let j=0;j<96;j++){
             const y=-170+j*1.31
             for(let a of side)line(0,y,a*(.47+r()*.53)*34*sin(j*pi/96),y-14,leaf,2.6)
          }
          line(0,19,0,-184,'#fbdda1',3.3);g.restore()
       }else if(i===1){
          for(let j=0;j<7;j++){
             g.save();g.translate(55+j*27,275);if(j===5)g.rotate(-.106)
             const l=113+r()*76
             rect(-14,-l,27,l,j%3===1?ink:j%2?'#40332a':'#602613')
             for(let y of [-14,-24,9-l,20-l,34-l,66-l])rect(-13,y,25,3,copper)
             for(let k=0;k<3;k++)rect(-9,43-l+k*6,17,1,leaf)
             circle(0,-61,6,gold);circle(0,-61,4,ink)
             rect(-12,-l,1,l,gold);g.restore()
          }
          rect(29,274,248,13,'#261917');rect(30,275,246,3,leaf)
       }else if(i===2){
          for(let x of [70,211]){
             rect(x,101,22,187,'#352119');rect(x+2,102,4,185,copper)
             rect(x-12,280,48,12,'#251e15')
          }
          rect(139,64,21,144,'#392a21')
          for(let j=0;j<24;j++)line(139,70+5*j,160,66+5*j,gold,2)
          for(let y of [87,119,206,247,263]){
            rect(49,y,205,13,ink);rect(51,y+2,201,2,copper)
          }
          rect(86,227,135,14,leaf);line(150,179,249,153,ink,9);circle(248,153,10,ink)
       }else{
          for(let j=0;j<4;j++)for(let u=0;u<4;u++){
             const x=56+u*47,y=91+j*46
             rect(x,y,41,41,'#322017')
             rect(x+1,y+1,38,39,j%2?ink:'#422c21')
             g.fillStyle=leaf;g.textAlign='center';g.font='34px Georgia';g.fillText('ABCDEFGHIJKLMNPR'[j*4+u],x+20,y+32)
          }
       }
       for(let j=0;j<2800;j++)rect(r()*w,r()*h,1+r()*3,.5+r()*2,r()>.5?'#ffe4b522':'#1b080620')
       for(let j=0;j<5;j++){
          g.strokeStyle=[gold,ink,copper,ink,gold][j];g.lineWidth=2.4
          const x=5+j*3;g.strokeRect(x,x,w-x*2,h-x*2)
       }
       g.textAlign='center';g.fillStyle=leaf;g.font='bold 22px Georgia'
       g.fillText(['SCRIPT','BINDING','PRINT','TYPE'][i],150,338)
       for(let j=0;j<9;j++)circle(69+20*j,357,2.62,copper)
     })
   }
   function stair(s,y,z,inward){
     const n=35,run=12.2,rise=mid-lower,d=run/n
     for(let j=0;j<n;j++){
       const x=s*(5.6+(j+.5)*d),h=(inward?n-j:j+1)*rise/n
       box(x,y+h/2,z,d+.006,h,4.772,j%2?chalk:mist)
       box(x-s*(inward?-1:1)*d*.44,y+h-.033,z,.077,.052,4.771,white)
     }
     for(const t of side){
       const Z=z+2.42*t
       const high=inward?5.6:17.8,low=inward?17.8:5.6
       rod(low*s,y+.99,Z,high*s,y+rise+.99,Z,.058,brass,trim,7)
       for(let i=0;i<=20;i++){
         const X=s*(low+(high-low)*i/20)
         const h=y+rise*i/20
         if(i%5===0){
            box(X,h+.427,Z,.273,1.104,.261,chalk)
            box(X,h+.911,Z,.309,.161,.281,white)
            box(X,h+.513,Z+.135,.189,.486,.017,mist)
         }else{
            if(!inward&&window.RoseHall?.stairs)continue
            post(X,h+.469,Z,.123,.696,.123,mist,stone)
            box(X,h+.639,Z,.199,.099,.192,white)
            box(X,h+.263,Z,.17,.144,.168,chalk)
         }
       }
       box(11.7*s,y+rise/2+.854,Z,13.96,.17,.343,chalk,stone,0,0,s*(inward?-1:1)*Math.atan(rise/run))
       box(11.7*s,y+rise/2+.031,Z,13.98,.387,.389,mist,stone,0,0,s*(inward?-1:1)*Math.atan(rise/run))
     }
   }
   function astor(){
     box(0,lower-.096,28.321,36.01,.19,19.046,mist)
     if(!window.RoseHall)for(const s of side)for(const j of [1.63,4.84]){
       box(s*j,lower+.002,29.734,.127,.007,12.26,base)
       box(0,lower+.002,29.734+s*j,12.72,.007,.127,base)
     }
     box(0,upper-.133,15.816,11.72,.265,12.049,chalk)
     box(0,22.879,27,43.48,.408,23.2,chalk)

     if(window.Gottesman){
        box(0,17.996,22.52,36.52,15.178,1.447,chalk)
        for(let s of side){
           box(11.481*s,7.536,22.52,13.542,5.782,1.447,chalk)
           box(1.566*s,7.519,22.49,.497,5.829,1.527,chalk)
        }
     }else box(0,15.13,22.52,36.52,20.91,1.447,chalk)
     astorWest()
     window.RoseHall?.entrance(k,b,{cache,box,face,trim,stone,dot,rod,arch})
     phases(...side.map(s=>function stairGallery(){
       stair(s,lower,26.719,false)
       stair(s,mid,19.234,true)
       box(s*19.749,mid-.157,22.783,4.384,.314,13.25,chalk)
       box(s*21.71,13.467,22.491,.48,19.551,13.924,mist)
       box(s*15.74,12.961,29.37,12.611,20.281,.523,mist)
       box(s*14.076,16.408,15.893,16.864,15.186,.554,chalk)
       box(s*12.01,13.529,32.461,.623,18.459,6.251,mist)
       box(s*6.843,13.477,35.99,10.227,18.236,.697,mist)
       box(s*5.687,20.279,12.682,.433,7.383,6.866,mist)
       group(s*21.418,0,26.683,-s*pi/2,()=>{
         portrait(s)
         sign(s>0?'← ROSE MAIN   •   LEVEL 3':'ROSE MAIN   •   LEVEL 3 →',0,11.779,.321,3.242,.29,'#e8d596','#232221')
       })
       group(s*21.41,0,19.252,-s*pi/2,()=>{
         face(0,15.894,.112,2.547,7.072,glass)
         for(let t of side){
           box(t*1.362,15.271,.146,.227,8.866,.422,white)
           box(t*.428,16.393,.156,.039,6.141,.052,bronze,trim)
         }
         for(let j=0;j<7;j++)box(0,13.269+.896*j,.177,2.624,.047,.061,bronze,trim)
         box(0,12.588,.263,2.531,3.129,.129,brown,trim)
         face(0,12.608,.348,2.298,2.536,panes)
         box(0,14.169,.377,2.819,.223,.405,chalk)
         arch(0,19.342,.371,1.273,1.312,.289,.37,white)
       })
       group(s*5.395,0,26.718,-s*pi/2,()=>{
         for(const t of side){
           box(t*2.593,7.941,0,.435,6.673,.727,chalk)
           box(t*2.593,10.918,0,.74,.382,1.063,white)
           box(t*2.593,5.051,0,.676,.885,1.081,mist)
         }
         arch(0,11.052,.399,2.386,2.367,.31,.867,chalk)
       })
       // Flying ribs along the stair voids, pier blocks and angled handrail.
       for(let j=0;j<3;j++){
         const x=s*(7.181+j*3.804),y=6.241+j*1.974
         for(let side of [-1,1]){
           const Z=side<0?23.339:29.064
           box(x,y+3.446,Z,.316,6.884,.255,chalk)
           box(x,y+6.631,Z,.479,.259,.493,white)
           box(x,y+6.897,Z,.633,.133,.531,white)
         }
       }
       group(s*14.974,0,26.719,-s*pi/2,()=>{
         vault(0,15.712,0,2.816,2.179,6.39)
       })
       group(s*11.54,0,19.232,pi/2,()=>{
         vault(0,20.251,0,2.827,2.136,12.348,!window.RoseHall?.stairs)
         for(let i=-1;i<=1;i++)lantern(0,19.681,i*4.213,22.593,.332)
       })
       for(let j=0;j<3;j++){
         const x=s*(7.838+j*3.827),y=17.27-(Math.abs(x)-5.6)*.519
         for(let t of side){
           const z=t<0?16.21:21.752
           group(x,0,z,t<0?0:pi,()=>{
             const H=19.843-y
             box(0,y+H*.5,0,3.432,H-.351,.128,mist)
             for(let u of side)box(1.629*u,y+H*.5,.117,.143,H-.464,.241,chalk)
             box(0,19.265,.091,3.584,.267,.264,white)
             if(j>0)face(0,18.391,.079,2.774,.559,fret)
             if(j===1)box(0,y+.121,.148,3.422,.133,.227,base,stone,0,0,.479*s*t)
           })
         }
       }
       for(let j=0;j<8;j++){
          const a=pi*j/4
          group(s*19.523+2.043*sin(a),20.794,19.65+2.043*cos(a),a,()=>{
             box(0,.044,0,1.787,.337,.452,bronze,trim)
             box(0,.729,-.823,1.407,.234,2.439,brown,trim,0,.622)
             box(0,.646,-.862,.956,.154,2.231,oak,trim,0,.622)
          })
       }
       lantern(s*19.523,18.167,19.65,22.435,.5)
       group(s*11.61,0,32.32,-s*pi/2,()=>{
         face(0,9.48,.041,4.329,7.562,panes)
         arch(0,11.176,.251,2.189,2.189,.243,.31,chalk)
         box(0,5.723,.157,4.669,.29,.622,mist)
         for(const t of side)box(2.256*t,8.568,.199,.277,5.671,.589,chalk)
       })
       for(let j=0;j<3;j++){
         const x=s*(2.039+4.14*j)
         box(x,13.531,35.443,.521,17.957,.671,chalk)
         box(x,10.284,35.319,.951,.461,.947,white)
       }
       box(s*15.7,22.266,23.373,.475,1.063,14.23,white)
       lantern(s*8.15,10.507,31.561,14.92,.63)
       lantern(s*17.44,16.218,25.091,22.671,.437)
       if(window.RoseHall?.stairs)phases(function carving(){window.RoseHall.stairs(k,b,s,cache,{arch,stone,box,rod,trim})})
     }),astorExit,rotunda)
   }
   function astorExit(){
     group(0,0,35.443,pi,()=>{
       box(0,15.277,-.162,4.253,15.49,.593,chalk)
       sign('FIFTH AVENUE   •   EXIT',0,8.067,.169,3.472,.422)
       arch(0,9.23,.246,2.198,2.316,.286,.377,white)
       for(let j=-2;j<=2;j++){
         arch(j*4.134,10.532,.547,1.792,2.127,.278,.654,chalk)
         if(j){
           const x=j*4.134
           frontGlass(x,8.863,.322,3.277,7.489)
           for(const t of side)box(x+t*.566,8.89,.387,.113,7.488,.131,bronze,trim)
           for(const y of [5.562,7.862,9.096,12.286])box(x,y,.363,3.402,.139,.186,brass,trim)
           box(x,10.284,.271,3.612,.298,.641,white)
         }
       }
     })
   }
   // Bill Blass Public Catalog Room. The upper wall and single cloud panel
   // share the 52-foot ceiling line of the reading room.
   function catalog(){
     const cz=-3.91
     box(0,upper-.101,-3.705,22.16,.201,27.38,0x8d5541,tiles)
     box(0,upper+15.97,cz,22.096,.259,25.175,oak,trim)
     for(const s of side){
       for(const x of [3.469,8.394])box(s*x,upper+.009,cz,.197,.016,24.998,chalk)
       box(s*10.998,upper+7.997,cz,.452,16.032,25.098,mist)
       group(s*10.638,upper,cz,-s*pi/2,()=>{
          for(let t=-1;t<=1;t++){
             cases(t*8.19,.032,8.139,3.456)
             face(t*8.19,4.621,.079,7.52,2.17,books)
             windowBay(t*8.19)
             for(let q of side){
               box(t*8.19+q*3.898,9.643,.098,.326,9.324,.422,chalk)
               box(t*8.19+q*3.898,14.208,.181,.584,.423,.529,white)
             }
          }
          balcony(24.611)
          for(let j=-34;j<=34;j++)post(j*.358,4.344,1.038,.032,.978,.063,bronze)
          for(let y of [3.647,3.971,4.897,14.368,14.909])box(0,y,.573,24.73,.145,1.311,y>10?chalk:oak,y>10?stone:trim)
       })
       // Oak relief doors and the glazed west lunette above the counter.
       group(0,upper,cz+12.348*s,s>0?pi:0,()=>{
         box(0,10.196,-.237,22.341,11.739,.426,mist)
         for(const t of side){
            box(t*6.832,2.278,-.121,9.173,4.742,.48,brown,trim)
            cases(t*6.673,.133,7.622,3.656)
            box(t*2.522,2.216,.223,.53,4.433,.662,chalk)
            box(t*2.479,2.266,.557,.368,4.376,.208,oak,trim)
            for(let j=-1;j<=1;j++)box(t*2.479+j*.108,2.211,.681,.038,3.945,.047,brown,trim)
            for(const y of [.217,4.052,4.308])box(t*2.49,y,.489,.697,.212,.586,brass,trim)
            for(let j=0;j<3;j++){
               box(t*(3.982+2.564*j),4.504,.237,2.509,1.318,.321,brown,trim)
               face(t*(3.982+2.564*j),4.551,.417,2.366,1.174,books)
            }
            for(let x of [4.966,9.862]){
               box(t*x,9.88,.164,.496,9.554,.649,white)
               box(t*x,14.404,.231,.714,.491,.789,chalk)
            }
            if(s>0&&t<0)clock(t*7.143,8.459,.288,.586)
         }
         box(0,4.237,.278,5.299,1.469,.824,oak,trim)
         sign(s<0?'ROSE MAIN READING ROOM':'McGRAW ROTUNDA     •     EXIT',0,4.272,.707,4.604,.513)
         arch(0,4.923,.694,2.917,.731,.158,.691,oak,trim,18)
         arch(0,4.923,.641,2.786,.621,.069,.61,brass,trim,18)
         if(s<0)windowBay(0)
         else{
            arch(0,10.609,.336,2.916,2.916,.325,.309,white)
            for(let t of side)box(t*3.045,8.036,.184,.294,5.302,.418,chalk)
            face(0,9.513,.042,3.539,3.393,plaster)
         }
         for(let y of [14.391,14.772,15.124])box(0,y,.222,21.431,.243,.683,white)
       })
       if(!hall){
       box(s*5.064,upper+15.472,cz,1.024,.402,24.282,bronze,trim)
       for(let j=-3;j<=3;j++){
         const z=cz+j*3.245
         face(s*8.387,upper+15.551,z,3.288,3.184,plaster,0,pi/2)
         box(s*8.337,upper+15.471,z+1.559,3.438,.423,.191,brown,trim)
       }
       }
       for(let t of side){
          if(!hall)chandelier(s*5.343,upper+9.875,cz+t*5.833,upper+15.593,1.142)
          box(s*2.579,upper+2.342,t<0?-16.865:9.028,.673,4.712,1.771,brown,trim)
       }
     }
     if(!hall)face(0,upper+15.608,cz,13.357,22.851,panel,0,pi/2)
     group(0,upper,8.826,0,()=>{
       box(0,4.743,.071,5.719,1.296,.698,brown,trim)
       face(0,4.614,.453,4.862,.397,grate)
       for(let t of side){
         box(t*6.688,3.997,.178,8.325,7.973,.37,mist)
         box(t*2.357,2.071,.325,.364,4.191,.33,bronze,trim)
       }
     })
     // Service desk on the north side, south trestle tables with three lamps.
     group(5.889,upper,-3.641,0,()=>{
        box(0,.473,0,4.313,.942,11.498,brown,trim)
        box(0,.994,0,4.412,.111,11.633,oak,trim)
        for(let t of side){
          group(0,0,t*5.76,t>0?0:pi,()=>{
            for(let j=0;j<3;j++)face((j-1)*1.342,.506,.026,1.318,.671,drawer)
          })
          group(2.171*t,0,0,t*pi/2,()=>{
            for(let j=0;j<8;j++){
              box((j-3.5)*1.398,.509,.022,1.295,.724,.046,oak,trim)
              box((j-3.5)*1.398,.495,.052,1.098,.589,.029,brown,trim)
            }
            box(0,.093,.027,11.51,.169,.081,dark,trim)
          })
          for(let j=-1;j<=1;j++){
            const z=j*5.313
            box(t*1.212,2.232,z,.194,2.471,.193,oak,trim)
            for(let y of [1.187,3.292])box(t*1.212,y,z,.298,.164,.297,brass,trim)
          }
          for(let j=0;j<4;j++){
            const x=t*1.287,z=(j-1.5)*2.384
            box(x,1.091,z,.515,.082,.248,bronze,trim)
            box(x,1.338,z,.12,.424,.093,black,trim)
            box(x,1.531,z,.671,.397,.085,ink,trim)
            face(x,1.531,z+.056,.628,.36,screen)
            box(x,1.079,z+.341,.539,.034,.147,ink,trim)
          }
        }
        box(0,3.594,0,2.835,.349,11.337,brown,trim)
        box(0,3.804,0,3.062,.077,11.526,brass,trim)
        sign('INFORMATION',0,3.585,5.686,2.351,.237)
        group(-1.429,3.565,0,-pi/2,()=>sign('INFORMATION',0,0,0,2.748,.265))
     })
     for(let j=0;j<6;j++)group(-5.889,upper,-8.536+j*1.961,0,()=>{
        box(0,.816,0,4.016,.101,1.022,0xa56e42,trim)
        for(let t of side){
          box(t*1.478,.435,0,.172,.702,.644,brown,trim)
          box(t*1.478,.067,0,.389,.131,.867,mist)
          box(t*1.478,.69,0,.421,.141,.794,oak,trim)
          for(let d of side){
            box(t*1.057,.453,d*.656,.439,.064,.394,brown,trim)
            box(t*1.057,.676,d*.822,.431,.377,.061,oak,trim)
            for(let v of side)post(t*1.057+v*.164,.214,d*.658,.051,.431,.244,oak,trim)
          }
        }
        if(!hall)for(let t=-1;t<=1;t++){
           rod(t*1.301,.871,0,t*1.301,1.249,0,.023,brass,trim,6)
           add(shade,brass,trim,pose(t*1.301,1.244,0,1,1,1,0,0,0))
           rod(t*1.301,1.144,0,t*1.301,1.162,0,.153,lamp,glowing,8)
        }
        group(rand()-.562,.87,.318,0,()=>paperwork(j%3))
     })
     // Match the streamed order when all tasks complete in a single turn.
     if(hall)phases(function catalogLamps(){group(0,upper,cz,0,hall.catalog)})
   }
   phases(astor,catalog)
   if(window.Gottesman)phases(function exhibition(){Gottesman.build(k,b)})
 }
 function cutGrass(){
   if(cache.grass)return
   const turf=texture('grass',512,512,(c,w,h)=>{
     const random=k.rng(344)
     c.fillStyle='#627b34';c.fillRect(0,0,w,h)
     for(let j=0;j<4;j++){
       c.fillStyle='#e2d89212';c.fillRect(0,128*j,512,64)
     }
     for(let start=0;start<16500;start+=825)phases(function grassBlades(){
       for(let i=start;i<start+825;i++){
         c.fillStyle=['#1b451b55','#acc46255','#133a1855','#e7e07438','#5363395f'][i%5]
         c.fillRect(random()*w,random()*h,random()*2.2,random()*5)
       }
     })
     let img
     phases(function lawnPixels(){img=c.getImageData(0,0,w,h)})
     for(let y=0;y<h;y+=32)phases(function lawnGrain(){
       const d=img.data
       for(let j=y*w*4;j<(y+32)*w*4;j+=4){const v=random()*32-16;d[j]+=v;d[j+1]+=v;d[j+2]+=v}
     })
     phases(function finishLawn(){c.putImageData(img,0,0)})
   },{},true,true)
   turf.map.wrapS=turf.map.wrapT=T.RepeatWrapping;turf.map.repeat.set(.088,.088)
   let released=false
   function discard(){
     if(released||cache.grass===turf)return
     released=true
     turf.dispose();turf.map.dispose();turf.map.image.width=0
   }
   k.onStageCancel?.(discard)
   phases(function publishLawn(){
     if(cache.grass)discard()
     else cache.grass=turf
   })
 }
 function bryant(){
   const rand=k.rng(1934)
   const parkGreen=0x234938,stonePink=0xc18e77
   function parkSilhouettes(){
     // Keep the crest of the bowl and the tent as landmarks at both
     // transition distances. No additional maps or animation at this tier.
     group(-.42,0,-182.82,0,()=>{
       lathe(0,0,0,[[4.884,.036],[4.819,.321],[4.896,.568],[4.608,.563],[4.563,.414]],chalk,outer,far?14:24)
       R(0,.372,0,0,.458,0,4.606,0x70816a,far?12:19)
       X(0,1.009,0,2.198,1.146,2.198,stonePink)
       X(0,1.808,0,1.833,.62,1.833,stonePink)
       lathe(0,0,0,[[.92,2.057],[.621,2.517],[.736,2.761],[1.629,2.903],[1.928,3.18],[1.981,3.582],[1.854,3.588]],stonePink,outer,far?10:18)
       R(0,3.441,0,0,3.588,0,1.864,0x71817a,far?9:18)
       if(!far)for(let i=0;i<4;i++){
         const a=i*pi*.5+pi*.25,U=sin(a),V=cos(a)
         R(U*1.39,1.827,V*1.39,U*2.217,2.142,V*2.217,.037,0xbdbfbb,4)
         R(U*2.217,2.142,V*2.217,U*3.489,.471,V*3.489,.041,0xbdbfbb,4)
         R(U*5.267,.021,V*5.267,U*5.267,.621,V*5.267,.49,chalk,6)
         dot(U*5.267,1.118,V*5.267,.348,.693,.348,0x2c4c26,outer)
         R(0,3.564,0,U*.47,4.89,V*.47,.038,0x939e9d,4)
       }
     })
     group(-45.9,.094,-134.95,0,()=>{
       R(0,.018,0,0,.235,0,3.358,0x795038,16)
       R(0,.216,0,0,3.002,0,.912,0x688989,12)
       lathe(0,0,0,[[3.483,2.906],[3.571,3.773],[2.917,3.802],[.871,4.332],[.132,5.474]],0x275a49,outer,16)
       for(let i=0;i<8;i++){
         const a=tau*i/8,x=2.715*sin(a),z=2.715*cos(a)
         R(x,.241,z,x,2.95,z,.053,brass,4)
         if(!far){
           dot(x,1.117,z,.543,.273,.392,i%2?chalk:0x763b27,outer)
           X(3.453*sin(a),3.344,3.453*cos(a),1.825,.468,.128,i%2?0x71a6ca:chalk,a)
         }
       }
     })
   }
   function upperTerrace(kit){
     const d=window.BryantTerrace
     if(!d)return
     phases(function promenade(){d.build(k,kit,lod)},
       function grill(){window.BryantGrill?.build(k,kit,lod,d.top)},
       function bryantStatue(){if(window.BryantMonument)group(0,d.top,-52.5,pi,()=>window.BryantMonument.build(k,kit,lod))})
   }
   if(far){
      X(0,.013,-122,65.54,.031,91.44,0x557e36)
      parkSilhouettes()
      const {treeAO,foliage}=grove()
      upperTerrace({cache,face,mesh,lathe,texture,outer,dot,glowing,lamp,treeAO,foliage,paving:base})
      return
   }
   const turf=cache.grass
   const summer=near&&window.BryantPark
   const paving=summer?summer.paving(k,cache):near?wallMap:base
   X(1.59,.007,-127.13,135.16,.062,165.69,paving)
   const cut=window.CityLawnFinish?.(k,'Bryant',0,-121.71,65.53,91.44,.063,window.BryantPark?.covers,[43.61,55.87,3.459,46.688])
   if(cut)window.BryantPark?.lawn?.(k,cut)
   X(0,.031,-121.71,65.53,.064,91.44,cut||turf)
   for(const s of side){
     X(s*32.89,.061,-121.71,.226,.073,91.55,base)
     X(0,.062,-121.71+s*45.82,65.99,.071,.186,base)
     for(const d of [43.61,55.87]){
       X(s*d,.047,-121.522,6.918,.039,93.376,cut||turf)
     }
     for(let j=0;j<6;j++){
       X(s*49.334,.066,-81.15-j*15.906,29.91,.029,2.824,paving)
     }
   }
   let treeAO,foliage
   phases(function planeTrees(){({treeAO,foliage}=grove())},parkDetails)
   function grove(){
     // Interlocking allées flank the lawn. At the east end, lower crowns
     // screen the stacks up to the arches but frame the central bay.
     // Tree positions are fitted to the paths. Heights use the broad
     // profile of airborne returns above each group of London planes.
     // https://bryantpark.org/the-park/horticulture
     // https://www.centralparknyc.org/plants/london-plane
     const avenue=k.world?.motion?.t?.planted,planes=[]
     const treeAO=far?null:texture('canopy-shadow',128,128,c=>{
       const g=c.createRadialGradient(64,64,0,64,64,64)
       g.addColorStop(0,'rgba(30,21,16,.54)');g.addColorStop(.32,'rgba(45,29,20,.25)');g.addColorStop(1,'rgba(47,43,29,0)')
       c.fillStyle=g;c.fillRect(0,0,128,128)
     },{transparent:true,depthWrite:false})
     // Preserve the small sprays on the roof trellises. The park itself
     // uses the shared branching plane trees and aerial crowns.
     const foliage=texture('planeShade',256,256,c=>{
       const r=k.rng(977)
       for(let j=0;j<113;j++){
         const t=j*2.39996,D=(79+33*r())*sqrt(r()),x=128+cos(t)*D,y=128+sin(t)*D
         const value=.71+r()*.53+.16*D/100
         for(let i=0;i<15;i++){
           const a=t+i*2.4,d=17*sqrt(r()),v=value*(.71+.41*r())
           c.fillStyle='rgb('+Math.round(84*v)+','+Math.round(115*v)+','+Math.round(43*v)+')'
           c.beginPath();c.ellipse(x+d*cos(a),y+d*sin(a),2.8+r()*4,1.89+r()*2.44,a,0,tau);c.fill()
         }
       }
     },{side:T.DoubleSide,alphaTest:.361,roughness:1,emissive:0x101608,vertexColors:true},true)
     const overhead=k.world?.canopy?.airGrove,crowns=[]
     const frame=overhead?k.frame():null,root=frame?new T.Vector3():null
     for(const [x,z] of trees){
       const j=rand(),v=rand(),yaw=rand()*tau
       const u=Math.abs(x),outside=u>55,south=x<0
       const east=z===-69,west=z===-176,steps=z>0,terrace=z< -190
       // The strip inside 40th is noticeably taller than the 42nd St.
       // allée. Near the statue, the lower inner pair opens a gap to the
       // library. Approximate 2017 top envelopes in research/bryant-groves.md.
       const high=south?25.1+2.92*clamp(1-Math.abs(z+144)*.017):21.77
       const stature=steps?10.12:east?15.61+.168*u:west?10.13+.26*u:
         terrace?south?25.56:20.94:high+(outside?-.88:.71)
       const span=steps?4.23:east?6.43+.143*u:west?6.17+.154*u:
         terrace?south?11.39:10.27:(south?12.72:11.41)+(outside?-.62:.57)
       const height=stature*(.982+.129*v+.071*j)
       const spread=span*(.912+.157*j+.043*v)
       const diameter=(steps?.372:Math.min(.882,.165+.027*stature))*(.881+.182*j+.086*v)
       const board=steps?1.528:east||west||terrace||z> -74.834?.038:
          x>0&&u<46&&z< -103.19&&z> -121.64?.09:.0665
       const y=near&&window.BryantPark?.planeBed?.(x,z) ? .1365:board
       if(!far){
         const shadow=Math.min(24,spread*2.08)
         face(x,board+.021,z,shadow,shadow,treeAO,0,-pi/2)
         face(x,y+.032,z,diameter*3.58,diameter*3.13,treeAO,yaw,-pi/2)
       }
       if(avenue)planes.push([x,y,z,height,spread,diameter,6,yaw])
       else{
         // Static previews can be built before the city's tree system.
         if(!far)R(x,y,z,x,y+height*.613,z,diameter*.5,0x564836,5)
         for(let i=0;i<2;i++)face(x,y+height*.674,z,spread*1.47,height*.633,foliage,yaw+i*pi/2)
       }
       if(frame){
         root.set(x,y,z).applyMatrix4(frame)
         crowns.push([root.x,root.y,root.z,height,spread*1.41,yaw+b.ry,.81+.187*v])
       }
       // Furniture and visitors use the same seeds as before.
       for(let i=0;i<12;i++)rand()
     }
     if(avenue)avenue(planes,{name:'Bryant',far:!near,air:!!overhead})
     if(crowns.length)overhead(crowns,{name:'Bryant',shadow:!near||!!k.eco})
     return {treeAO,foliage}
   }
   function parkDetails(){
     const bistro=summer&&window.CityBistro?.(k,'Bryant')
     function set(x,z,j,role){
       if(bistro){
         const height=role==='chess'?.091:Math.abs(x)<35&&z< -180?.04:.053
         return bistro.table(x,height,z,j,role)
       }
       group(x,.062,z,j,()=>{
         R(0,0,0,0,.671,0,.041,parkGreen,6)
         R(0,.67,0,0,.721,0,.426,parkGreen,12)
         X(0,.068,0,.458,.076,.458,parkGreen)
         for(const s of side){
           const q=.679*s
           X(q,.453,0,.433,.043,.386,parkGreen)
           for(const t of side){
             const Z=.154*t
             X(q,.259,Z,.028,.63,.028,parkGreen,0,0,.725)
             X(q,.259,Z,.028,.63,.028,parkGreen,0,0,-.725)
             X(q+.188*s,.653,Z,.023,.482,.026,parkGreen,0,0,-.11*s)
           }
           for(const y of [.72,.81])X(q+.214*s,y,0,.036,.071,.398,parkGreen)
         }
       })
     }
     if(near){
       for(const [x,z] of cafe)set(x,z,rand()*2.3)
       if(!summer?.standard)for(let j=0;j<8;j++)for(const s of side){
         const x=s*33.38,z=-80.43-j*11.953
         R(x,0,z,x,4.591,z,.074,parkGreen)
         R(x,.152,z,x,.931,z,.179,parkGreen)
         dot(x,4.832,z,.252,.367,.252,lamp,glowing)
         dot(x,5.168,z,.372,.127,.372,parkGreen,outer)
       }
     }
     const tools={cache,face,mesh,lathe,texture,outer,dot,glowing,lamp,treeAO,foliage,paving,set,bistro}
     upperTerrace(tools)
     if(summer){
       phases(function park(){summer.build(k,tools)},function seats(){bistro?.flush()})
     }else phases(parkSilhouettes)
     if(near&&!window.BryantMonument)group(0,1.038,-52.5,pi,()=>{
       // Seated William Cullen Bryant within a semicircular colonnade.
       R(0,0,0,0,.437,0,4.324,mist,24)
       for(let j=0;j<8;j++){
         const a=j*pi/7
         R(3.67*cos(a),.428,-3.61*sin(a),3.67*cos(a),5.97,-3.61*sin(a),.204,chalk,10)
       }
       R(0,5.975,-1.41,0,6.319,-1.41,3.995,mist,22)
       X(0,1.07,.176,2.638,1.438,2.67,base)
       X(0,2.614,-.224,1.495,1.96,1.1,0x355249)
       dot(0,4.028,-.272,.736,.97,.585,0x293e33,outer)
       dot(0,5.061,-.207,.289,.368,.295,0x344f44,outer)
       for(const s of side){
         R(s*.36,3.399,0,s*.445,3.16,.941,.24,0x2b463d)
         R(s*.445,3.167,.934,s*.43,1.868,1.274,.177,0x31483d)
       }
       sign('WILLIAM CULLEN BRYANT',0,1.131,1.527,2.391,.313)
     })
   }
 }
 group(b.x,0,b.z,b.ry,()=>{
   if(near)phases(libraryStone)
   if(!far&&!(k.shared.grassScan&&window.CityLawnFinish))phases(cutGrass)
   phases(bryant,envelope,wings,portico,barrelVaults,attic,terrace)
   if(near)phases(ceiling,interior)
 })
}}
})()
