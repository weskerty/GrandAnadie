'use strict'
// Hudson River Park. The esplanade, entrances and cycling surface have
// common stationing. Distances increase downriver, X increases inland.
// No photos, downloaded meshes or DOM lookups are needed for play.
;(()=>{
const {sin,cos,hypot,PI:pi,min,max,ceil,floor,abs,atan2}=Math
const tau=2*pi,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const north=9.991953259196402
const x0=-1696.4291534238828,z0=-1385.2004011458948,c=.9231890171373822,d=.3843462483710675
const world=(u,v)=>[x0+u*c+v*d,z0-u*d+v*c]
let relief=()=>0
const ground=(u,v)=>relief(x0+u*c+v*d,z0-u*d+v*c)
const track=s=>window.HudsonGreenway.center(s)
const parts=[
 ["perry","Pier 51 · Greenwich Village",378,617,6,497.5,-74.010385799834,40.73695921854432],
 ["charles","Charles Street · Pier 46",617,853,30,735,-74.01059344640974,40.73481550025022],
 ["christopher","Christopher Street · Pier 45",853,1085,55,969,-74.01078224484998,40.73270125781574],
 ["leroy","Leroy Street · Pier 40",1085,1324,82,1204.5,-74.01095080326056,40.730570589219525],
 ["houston","Houston Street · Pier 40",1324,1530,104,1427,-74.01115094322881,40.72856301640788],
 ["spring","Spring Street · Hudson River",1530,1781,122,1655.5,-74.01140999233836,40.72650847706836],
 ["watts","Watts Street · Hudson River",1781,2016,134,1898.5,-74.01176868592583,40.724334712368275],
 ["laight","Laight Street · Pier 26",2016,2218,138,2117,-74.01217031338234,40.72239071343305],
 ["moore","N Moore Street · Pier 25",2218,2422,138,2320,-74.01258672920544,40.72059041887069],
 ["harrison","Harrison Street · Hudson River",2422,2578,141,2500,-74.01292099240743,40.71898941254788]
]
// Independently surveyed water edge, promenade width and entrances.
// Wider lawns and pier aprons span the space up to the dedicated cycleway.
const quay=[
 [378,-22.61,6.37],[430,-16.814,6.219],[474,-11.98,6.447],[518,-6.929,6.607],
 [566,-1.676,6.957],[570,-4.072,9.873],[574,-4.062,10.298],[578,-6.87,13.479],
 [582,-7.764,14.942],[586,-7.738,15.344],[590,-6.17,14.181],[594,-2.81,11.213],
 [598,-.836,9.758],[602,2.412,6.927],[650,7.246,6.827],[698,12.27,6.882],
 [746,16.873,7.073],[794,21.842,7.591],[837,26.994,8.209],[870,30.69,8.167],
 [874,37.561,8.302],[878,41.947,8.36],[882,44.051,8.112],[886,44.939,8.024],
 [890,44.098,8.031],[894,42.126,8.141],[898,37.546,8.502],[902,33.267,9.711],
 [907,31.003,9.842],[949,37.319,9.284],[1010,44.631,9.691],[1062,50.18,7.133],
 [1114,55.63,7.189],[1166,61.27,7.321],[1218,66.686,6.875],[1227,67.107,6.871],[1250,69.413,6.59],
 [1310,75.628,6.596],[1399,84.603,6.487],[1446,89.313,6.691],[1461,90.954,6.689],[1474,91.967,6.599],
 [1518,96.883,6.327],[1566,102.011,6.446],[1614,106.918,6.491],[1662,112.093,6.284],
 [1730,114.172,6.297],[1770,114.98,6.33],[1810,116.084,6.204],[1850,116.962,6.373],
 [1894,117.948,6.48],[1958,118.937,6.783],[1990,119.416,6.741],[2026,119.933,6.697],
 [2058,120.602,6.75],[2094,121.183,7.116],[2126,121.795,7.131],[2162,122.538,7.31],
 [2218,124.591,7.121],[2258,123.637,7.276],[2298,123.117,7.561],[2354,122.83,7.514],[2379,124.431,6.379],[2407,126.758,4.96],
 [2422,127.838,6.894],[2458,128.992,6.838],[2506,129.529,6.757],[2510,130.237,6.632],
 [2578,129.778,6.947]
]
const edgeRun=[[385.94,794.967],[837.24,905.372],[949.071,1219.12],[1473.314,1661.761],[1730.18,2216.48],[2422.037,2575.92]]
function value(s,k=1){
 let i=0,j=quay.length-1
 while(j>i+1){
   const m=(i+j)>>1
   if(quay[m][0]<=s)i=m
   else j=m
 }
 const a=quay[i],b=quay[j]
 return mix(a[k],b[k],clamp((s-a[0])/(b[0]-a[0])))
}
const road=s=>track(s)-2.311
const offset=.0274
const deck=(x,s)=>ground(x,s)+offset
function level(x,s){
 if(x<value(s)-.032||x>road(s))return null
 return deck(x,s)
}
function barrier(x,s){
 const u=x-value(s)
 if(u<-.201||u>.966)return false
 for(const [a,b] of edgeRun)if(s>=a-.102&&s<=b+.102)return true
 return false
}
// Fixed structures from the city survey that meet the mainland path.
// The pier sheds occupy their actual footprints in the adjacent tile.
const sheds=[
 [-14.53,376.8,-6.21,389.53],[44.25,915.11,54.36,922.44],
 [49.39,936.72,65.45,953.46],[68.99,1123.54,77.5,1129.9],
 [71.42,1146.91,79.9,1153.57],[86.04,2225.31,121.96,2278.98],
 [134.47,2233.65,148.51,2241.83],[119.01,2294.74,122.56,2311.53],
 [132.06,2378.81,141.23,2397.46],[132.18,2397.3,146.87,2409.1]
]
const entries=[
 [426.438,51,'W 12 ST'],[674.022,49,'W 11 ST'],[834.383,46,'CHARLES ST'],
 [996.047,45,'CHRISTOPHER ST'],[1119.924,42,'MORTON ST'],[1293.161,40,'CLARKSON ST'],
 [1347.92,40,'W HOUSTON ST'],[1485.808,40,'PIER 40'],[1808.55,34,'CANAL ST'],
 [1897.863,32,'WATTS ST'],[2055.502,26,'VESTRY ST'],[2117.592,26,'LAIGHT ST'],
 [2342.59,25,'N MOORE ST'],[2485.953,25,'HARRISON ST']
]
const open=[
 [414.73,440.383],[633.728,644.067],[660.38,688.254],[787.303,797.619],
 [818.914,846.209],[903.117,908.637],[972.736,1013.125],[1104.906,1135.42],
 [1194.162,1202.528],[1288.063,1297.947],[1343.336,1374.624],[1481.112,1490.887],
 [1519.213,1526.485],[1661.19,1733.391],[1804.052,1813.352],[1882.027,1913.523],
 [2050.922,2060.736],[2102.187,2133.027],[2216.753,2227.39],[2281.602,2291.217],
 [2325.471,2360.726],[2393.011,2416.783],[2468.415,2503.491],[2574.82,2578]
]
const cycleCrosses=s=>open.some(([a,b])=>s>=a&&s<=b)
const pierForty=s=>s>=1225.92&&s<=1461.736
const plaza45=s=>s>=974.316&&s<=1012.597
const layout=new Map()
function design(part){
 if(layout.has(part))return layout.get(part)
 const [name,,start,end]=part
 const fixtures=[],trees=[],flowers=[],blocked=[]
 const inside=(x,s,r)=>{
    if(s<start||s>=end||x<value(s)+.924||x>road(s)-.191)return false
    if(sheds.some(([a,b,c,d])=>x>a-r&&x<c+r&&s>b-r&&s<d+r))return false
    for(const [u,v,a] of blocked)if((x-u)**2+(v-s)**2<(a+r)**2)return false
    return true
 }
 function add(kind,x,s,dir,size=.242,extra=0){
   if(!inside(x,s,size))return
   fixtures.push([kind,x,s,dir,extra])
   blocked.push([x,s,size,kind,dir])
 }
 const along=s=>atan2(value(s+.81)-value(s-.81),1.62)
 for(let j=0;j<entries.length;j++){
    const [s,id]=entries[j]
    if(s<start||s>=end)continue
    const v=id===45?985.116:s+3.812
    add('marker',track(v)-5.528,v,.27,.634,j)
 }
 for(const [a,b] of open)for(let v of [a+1.016,b-1.016]){
    if(v<start+.2||v>end-.2)continue
    for(let j of [0,1])add('bollard',track(v)-2.871-j*.485,v,.0,.133,j)
 }
 for(let i=0;i<53;i++){
    const s=385.486+i*42.589
    if(s<start||s>=end||plaza45(s))continue
    const x=value(s),w=value(s,2),angle=along(s)
    add('lamp',x+1.378,s,angle,.316,i%3)
    if(w>6.826&&!cycleCrosses(s+2.023))add('bin',x+w-.717,s+2.023,angle,.487)
 }
 for(let s=393.739,j=0;s<2577;s+=18.11+2.157*sin(j++*.56)){
    if(s<start||s>=end||cycleCrosses(s)||pierForty(s)||s>1654&&s<1741)continue
    const x=value(s)+value(s,2)-.647,a=along(s)
    if(abs(a)>.27)continue
    add('seat',x,s,a,1.432,j%4)
    if(j%4!==0&&!cycleCrosses(s+2.871)&&abs(value(s+4.23)-value(s))<1.134)add('seat',x+2.936*sin(a),s+2.936*cos(a),a,1.39,(j+2)%4)
 }
 for(let i=0;i<194;i++){
    const s=379.207+i*11.367+1.453*sin(i*.658)
    if(s<start+.62||s>end-.683||pierForty(s)||cycleCrosses(s)||!meadow(s))continue
    const x=value(s)+value(s,2),R=track(s)-7.7,w=R-x
    if(w<4.374)continue
    if(s>1525&&s<1657||s>1734&&s<1782)continue
    const n=w>12.82&&i%3!==1?2:1
    for(let j=0;j<n;j++){
       const a=x+(j===0?1.766+1.117*sin(i*1.216):w*.739),b=s+j*4.841
       if(!inside(a,b,1.277)||!meadow(b))continue
       const h=9.427+2.072*sin(i*1.338+j)+.778*cos(.848*i)
       const r=min(4.702,h*.384+.459*sin(1.98*i))
       trees.push([a,b,h,r,.341+.079*sin(j+i),[1,4,6,19,3][(i+j)%5],i*.817])
       blocked.push([a,b,.282,'tree',0])
       if(i%3===0||j===1)flowers.push([a,b])
    }
 }
 if(name==='christopher'){
   // Two rows of London planes in flush circular steel grates.
   for(let col of [0,1])for(let i=0;i<4;i++){
      const v=(i-1.5)*5.964
      const x=49.372+.105*v+4.843*col,s=994.137+v-.529*col
      trees.push([x,s,6.71+1.321*sin(i+3*col),2.147+.307*cos(1.577*i-col),.237,4,i*1.613])
      blocked.push([x,s,.266,'tree',0])
      fixtures.push(['grate',x,s,.104,0])
   }
   add('lamp',51.564,980.631,.102,.335,2)
   add('lamp',55.539,1007.59,.102,.335,0)
 }
 const precinct={trees,flowers,blocked,fixtures}
 layout.set(part,precinct)
 return precinct
}
function parkBlock(part,u,v){
 if(barrier(u,v))return true
 if(abs(v-fs)<5.047&&(u-fx)**2+(v-fs)**2<(fRadius+.159)**2)return true
 const {blocked}=design(part)
 for(let i=0;i<blocked.length;i++){
   const e=blocked[i],s=v-e[1]
   if(s>1.651||s< -1.651)continue
   const x=u-e[0],r=e[2]+.143
   if(abs(x)>r||abs(s)>r)continue
   if(e[3]==='seat'){
     if(abs(x*cos(e[4])-s*sin(e[4]))<.497&&abs(x*sin(e[4])+s*cos(e[4]))<1.421)return true
   }else if(x*x+s*s<r*r)return true
 }
 return false
}
const pavingLibrary=new WeakMap()
function palette(k){
 if(pavingLibrary.has(k))return pavingLibrary.get(k)
 const {T}=k,r=k.rng(116551)
 const grain=new Uint8Array(128*128*4)
 for(let i=0;i<grain.length;i+=4){
   grain[i]=r()*255;grain[i+1]=r()*255;grain[i+2]=r()*255;grain[i+3]=255
 }
 const map=new T.DataTexture(grain,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 const grade=k.shared?.grassScan
 const lawn=new T.MeshStandardMaterial({map,roughness:.936})
 lawn.name='Hudson River Park · West Village lawns'
 lawn.customProgramCacheKey=()=>'west.lawn.5.'+Number(!!grade)
 lawn.onBeforeCompile=shader=>{
    if(grade){
       Object.assign(shader.uniforms,{parkLawn:{value:grade.color},parkNormal:{value:grade.normal},parkBlades:{value:grade.noise}})
       shader.fragmentShader='uniform sampler2D parkLawn,parkNormal,parkBlades;\n'+(window.CityLawnNap||'')+shader.fragmentShader
    }
    shader.vertexShader='varying vec3 parkPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n parkPosition=position;')
    shader.fragmentShader='varying vec3 parkPosition;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 park=vMapUv;
      vec3 diffuseNoise=texture2D(map,park*.00143).rgb;
      vec2 duv=texture2D(map,park*.0186).xy-.5;
      float mow=1.+.089*sin(dot(park,vec2(.75,1.646))+.36*duv.y);
      vec2 ink=duv*.118;
      vec3 bladeColor=mix(vec3(.056,.112,.033),vec3(.217,.325,.087),diffuseNoise.r);
      ${grade?`
      vec2 soil=park*.353+diffuseNoise.rg*.225;
      vec2 sod=mat2(.6,.8,-.8,.6)*park*.51+duv*.022;
      bladeColor=mix(texture2D(parkLawn,soil).rgb,texture2D(parkLawn,sod).rgb,.283+.287*diffuseNoise.g);
      bladeColor*=mix(vec3(.442,1.038,.706),vec3(.801,1.174,.912),diffuseNoise.r);
      ink=texture2D(parkNormal,soil).xy-.5+(texture2D(parkNormal,sod).xy-.5)*.397;
      ${window.CityLawnNap?`ctNap(parkBlades,park,cameraPosition.xz-parkPosition.xz,vec2(length(dFdx(park)),length(dFdy(park))),vec2(.93,.368),.67,.81,bladeColor,ink);`:''}`:''}
      diffuseColor.rgb*=bladeColor*mow*(.95+.146*duv.y);
    `).replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(ink.x*.49,0.,ink.y*.49));')
 }
 const stone=new T.MeshStandardMaterial({map,roughness:.841})
 stone.name='Hudson River Park · bush-hammered granite and bands'
 stone.customProgramCacheKey=()=>'west.paving.3'
 stone.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
       vec2 p=vMapUv;
       float nearRange=1.-smoothstep(22.,72.,length(vViewPosition));
       vec3 granules=texture2D(map,p*.873).rgb-.5;
       vec3 damp=texture2D(map,p*.0031).rgb-.5;
       float smear=texture2D(map,p*.0681).x-.5;
       vec2 tile=p/vec2(1.234,.617);
       tile.x+=.5*mod(floor(tile.y),2.);
       vec3 tileNoise=texture2D(map,(floor(tile)+.5)/128.).rgb-.5;
       vec2 seams=abs(fract(tile+.5)-.5)*vec2(1.234,.617);
       float gap=min(seams.x,seams.y);
       float slit=1.-smoothstep(.001,.0058+.85*fwidth(gap),gap);
       float band=1.-smoothstep(.055,.067+fwidth(p.y),abs(fract(p.y/5.553+.5)-.5));
       float ripple=1.-smoothstep(.005,.015+.64*fwidth(p.y),abs(fract(p.y/.193+.5)-.5));
       vec3 m=mix(vec3(.327,.314,.286),vec3(.226,.227,.219),band*.67);
       m*=1.+dot(damp,vec3(.142,.177,.079))+.109*smear;
       vec2 fleck=granules.xy*.071;
       m*=1.+nearRange*(dot(tileNoise,vec3(.13,.072,.062))-.394*slit-.246*ripple*band+dot(granules,vec3(.261,.316,.104)));
       diffuseColor.rgb*=m;
    `).replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(fleck.x,0.,fleck.y));')
 }
 const p={stone,lawn};pavingLibrary.set(k,p);return p
}
const lawns=[
 [395.476,416.581],[440.947,467.546],[471.847,537.97],[539.228,634.423],[642.168,660.431],
 [668.37,681.34],[687.834,787.447],[846.112,902.625],[908.772,917.359],[924.201,933.501],
 [956.461,977.368],[1012.264,1105.094],[1135.401,1195.413],[1199.926,1217.35],
 [1491.723,1519.662],[1526.49,1657.41],[1664.338,1712.57],[1732.892,1803.613],
 [1814.543,1881.827],[1892.457,1902.381],[1913.157,2050.178],[2060.126,2101.514],
 [2134.128,2195.273],[2199.992,2216.286],[2292.782,2325.294],[2360.902,2393.468],
 [2416.831,2468.617],[2502.946,2577.652]
]
function meadow(s){
 for(let [a,b] of lawns){
    if(s<a)break
    if(s<=b)return true
 }
 return false
}
const signLibrary=new WeakMap()
function emblems(k){
 if(signLibrary.has(k))return signLibrary.get(k)
 const map=k.tex(1024,1024,(g)=>{
   // All legends use one atlas. The upper line faces the river walk and
   // the narrow blue wayfinding panel looks toward the cycleway.
   g.textAlign='center';g.fillStyle='#39697d';g.fillRect(0,0,1024,1024)
   for(let j=0;j<entries.length;j++){
      const [s,id,text]=entries[j],x=(j%2)*512,y=floor(j/2)*104
      g.fillStyle='#e3e4db';g.fillRect(x+2,y+2,508,100)
      g.fillStyle='#68a55e';g.font='700 67px Arial'
      g.fillText(text,x+211,y+74,388)
      g.fillStyle='#367f99';g.fillRect(x+416,y+4,92,96)
      g.fillStyle='#f3eabf';g.font='700 20px Arial';g.fillText('PIER',x+462,y+31)
      g.font='700 53px Arial';g.fillText(String(id),x+462,y+83)
   }
   for(let j=0;j<2;j++){
      const y=733+j*127
      g.fillStyle=j?'#e3e4db':'#325360';g.fillRect(4,y,1016,119)
      g.fillStyle=j?'#579b65':'#e9ece0';g.font='600 76px Arial';g.fillText(j?'HUDSON':'HUDSON RIVER PARK',512,y+86,986)
   }
 })
 const label=new k.T.MeshStandardMaterial({map,roughness:.58,metalness:.088})
 label.name='Hudson River Park · vertical wayfinding'
 signLibrary.set(k,label)
 return label
}
function furniture(k,part,lod){
 const {T,box,rod}=k,{fixtures}=design(part),near=!lod
 const black=0x343c3c,grey=0x84928f,pale=0xaac2bf,aqua=0x80a5a6
 function lamp(idx){
   const metal=idx?0x80a1a2:0x92adb0
   rod(0,0,0,0,5.633,0,.096,metal,near?9:6)
   rod(0,-.13,0,0,.819,0,.166,metal,8)
   for(const h of [.054,.719,4.953,5.492,5.772])rod(0,h-.052,0,0,h+.052,0,h<.8?.194:.122,grey,7)
   rod(0,5.582,0,0,6.321,0,.061,grey,7)
   if(near){
      rod(0,6.212,0,0,6.511,0,.038,black,6)
      box(0,.421,-.153,.179,.381,.04,grey)
   }
   for(let side of idx===2?[-1,1]:[1]){
      box(.631*side,5.49,0,1.634,.096,.119,metal)
      rod(side*.073,4.997,0,side*.948,5.479,0,.043,metal,6)
      const x=side*1.227
      rod(x,5.143,0,x,5.504,0,.053,grey,6)
      for(const [h,r,a,c] of [[5.174,.123,.15,grey],[5.031,.257,.165,metal],[4.944,.319,.048,grey],[4.883,.231,.087,0xece5bd],[4.824,.151,.048,0xe6ddab]]){
         rod(x,h-a*.5,0,x,h+a*.5,0,r,c,near?10:7)
      }
   }
 }
 function seat(n){
   const planks=[0x865236,0x9d6a49,0x72482f,0xa87148,0x875335]
   for(const t of [-1,1]){
      const z=1.039*t
      box(0,.053,z,.589,.113,.183,black)
      box(.126,.258,z,.111,.427,.069,black,0,0,-.28)
      box(-.178,.234,z,.082,.382,.072,black,0,0,-.279)
      box(0,.393,z,.636,.079,.082,black)
      box(.277,.664,z,.067,.674,.086,black,0,0,-.19)
      if(near){
         rod(-.228,.431,z,-.242,.657,z,.027,black,6)
         rod(-.242,.657,z,.241,.649,z,.022,black,6)
         rod(-.24,.663,z,.211,.663,z,.026,grey,6)
      }
   }
   if(!near){
      box(0,.448,0,.637,.069,2.42,0x835638)
      box(.249,.691,0,.084,.449,2.433,0x956644,0,0,-.182)
      return
   }
   for(let i=0;i<6;i++)box((i-2.5)*.105,.438,0,.096,.06,2.431,planks[(i+2*n)%5])
   for(let i=0;i<4;i++){
      const y=.569+i*.116,x=.202+i*.022
      box(x,y,0,.053,.105,2.431,planks[(i+n)%5],0,0,-.19)
      for(let t of [-1,1])rod(x-.032,y,1.039*t,x,y,1.039*t,.012,grey,5)
   }
   if(n%2===0){
      const m=k.frame().elements,z=n===0?-.438:.292
      ;(k.parent.userData.diners??=[]).push([m[12]+m[8]*z,m[14]+m[10]*z,atan2(m[8],m[10])-pi/2,m[13],.469,false,n?.032:-.133,false,'view'])
   }
 }
 function litter(){
   rod(0,.041,0,0,.946,0,.293,black,near?14:8)
   for(let h of [.107,.893])rod(0,h-.034,0,0,h+.034,0,.329,0x536261,near?13:8)
   if(!near)return
   for(let j=0;j<12;j++){
      const x=.301*cos(tau*j/12),z=.301*sin(tau*j/12)
      rod(x,.105,z,x,.92,z,.017,0x596461,5)
   }
   rod(0,.935,0,0,.998,0,.271,0x78807b,12)
   rod(0,.995,0,0,1.003,0,.182,0x20251e,11)
 }
 function marker(index){
   const face=new T.PlaneGeometry(),m=new T.Matrix4(),V=new T.Vector3(),R=new T.Matrix4().makeRotationZ(pi*.5)
   function tag(x,y,z,u,v,U,W,w,h,angle){
      for(let i=0;i<4;i++)face.attributes.uv.setXY(i,(u+i%2*U)/1024,1-(v+(i<2?0:W))/1024)
      k.add(face,emblems(k),m.makeRotationY(angle).multiply(R).scale(V.set(w,h,1)).setPosition(x,y,z))
   }
   box(0,.267,0,.659,.676,.659,0xa19d92)
   box(0,2.792,0,.607,4.519,.547,pale)
   box(0,5.08,0,.662,.094,.622,grey)
   if(!near)return
   for(let d of [-1,1]){
      tag(.311*d,2.792,0,11,864,1002,108,4.336,.513,d*pi*.5)
      tag(0,3.39,d*.281,(index%2)*512+6,floor(index/2)*104+6,500,90,2.916,.584,d===1?0:pi)
      tag(0,1.165,d*.281,11,740,1002,104,1.088,.566,d===1?0:pi)
   }
   face.dispose()
 }
 function bollard(n){
    const steel=n?0x626e71:0x868e8e
    rod(0,-.132,0,0,.776,0,.109,steel,near?9:5)
    if(near){
       for(let [y,r,h,c] of [[.042,.168,.084,0x585d5e],[.681,.115,.073,0xe2ab3f],[.79,.118,.075,0xb4b8b8],[.849,.084,.053,0x73817c]]){
         rod(0,y-h*.5,0,0,y+h*.5,0,r,c,9)
       }
    }
 }
 function grate(){
    rod(0,-.038,0,0,.013,0,.891,0x63635c,near?22:10)
    rod(0,.008,0,0,.022,0,.779,0x353a36,near?18:10)
    if(!near)return
    for(let j=0;j<18;j++){
       const a=j*tau/18
       rod(.257*cos(a),.028,.257*sin(a),.784*cos(a),.028,.784*sin(a),.018,0x777b6e,4)
    }
 }
 for(const [kind,x,s,a,j] of fixtures){
    const emit={lamp,seat,bin:litter,marker,bollard,grate}[kind]
    k.group(x,deck(x,s),s,a,()=>emit(j))
 }
}
function parkGarden(k,part,lod){
 const {trees,flowers}=design(part)
 const planted=k.world?.motion?.t?.planted
 if(planted&&trees.length){
    const rows=trees.map(([x,s,...r])=>[x,deck(x,s)-.021,s,...r])
    planted(rows,{name:part[1]+' · plane trees',far:!!lod})
 }
 if(lod||!flowers.length||!window.CityBotanical)return
 const r=k.rng(246211+part[2])
 const p=window.CityBotanical(k,{name:part[1]+' · garden understory',seed:574012+part[2],fine:!k.eco})
 for(const [x,s] of flowers){
   for(let j=0;j<14;j++){
      const a=j*2.398,R=.661+.421*Math.sqrt(j)
      const u=x+cos(a)*R,v=s+sin(a)*R*.88
      if(u<value(v)+value(v,2)+.526||u>track(v)-7.894||!meadow(v))continue
      p.add(j%4===0?'hydrangea':j%3===0?'laurel':'grass',u,deck(u,v)-.055,v,.84+r()*.779,.438+r()*.858,j%2?0xdfc899:0xa596c3,{yaw:a})
   }
 }
 p.flush()
}
// Marsha P. Johnson Memorial Fountain. The low step is a seat, the
// inner curb retains a shallow film over the dark stone dome, and jets
// rise from a small bronze manifold in the centre.
const fx=62.733,fs=993.647,fRadius=4.744
const fountainStock=new WeakMap()
function fountainMaterials(k){
 if(fountainStock.has(k))return fountainStock.get(k)
 const {T}=k,clock=k.time||{value:0},center=world(fx,fs)
 const granite=k.mat(0x827d73,.657).clone()
 granite.name='Christopher Street · speckled granite'
 granite.customProgramCacheKey=()=>'hrp45.seat.1'
 granite.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 fountainP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fountainP=position;')
    s.fragmentShader='varying vec3 fountainP;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec3 fragmentXY=floor(fountainP*168.);
       float speckle=fract(dot(fragmentXY*fract(fragmentXY*.178371),vec3(.2642,.3981,.3269)));
       float rough=1.-smoothstep(6.,17.,length(vViewPosition));
       diffuseColor.rgb*=1.+.506*rough*(speckle-.54);
    `)
 }
 const wet=new T.MeshStandardMaterial({color:0x34545b,metalness:.23,roughness:.208})
 wet.name='Christopher Street · sheet of water'
 wet.customProgramCacheKey=()=>'hrp45.surface.1'
 wet.onBeforeCompile=s=>{
    s.uniforms.sprayTime=clock
    s.vertexShader='varying vec2 waterRadius;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n waterRadius=uv;')
    s.fragmentShader='uniform float sprayTime;varying vec2 waterRadius;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       float radius=length(waterRadius);
       float eddy=sin(12.*waterRadius.x+sprayTime*2.48)*cos(21.*waterRadius.y-.926*sprayTime);
       float ripple=sin(37.*radius+5.*eddy-sprayTime*9.714);
       float trough=sin(86.*radius+7.13*eddy-sprayTime*11.);
       float veil=exp(-1.814*(radius-1.162)*(radius-1.162));
       diffuseColor.rgb=mix(vec3(.021,.048,.047),vec3(.109,.245,.322),.54+.26*ripple+.17*eddy);
       diffuseColor.rgb+=vec3(.237,.263,.292)*veil*(.55+.422*trough);
       diffuseColor.rgb+=.511*pow(max(0.,trough*ripple),5.)*veil;
    `).replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(.223*ripple,.114*eddy,.164*trough));')
 }
 const jets=new T.MeshStandardMaterial({color:0xe0eaea,emissive:0x687277,metalness:.147,roughness:.347})
 jets.name='Christopher Street · running jets'
 jets.customProgramCacheKey=()=>'hrp45.jet.1'
 jets.onBeforeCompile=s=>{
   s.uniforms.sprayTime=clock
   s.vertexShader='uniform float sprayTime;varying vec2 jetParam;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     jetParam=uv;
     float lateral=sin(uv.y*2.7+uv.x*18.-sprayTime*10.);
     transformed.y+=sin(uv.x*3.14159)*(.091*sin(3.68*sprayTime+uv.y)+.051*lateral);
     transformed.x+=.023*sin(uv.x*3.14159)*lateral;
   `)
   s.fragmentShader='uniform float sprayTime;varying vec2 jetParam;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     float spec=cos(jetParam.x*129.+jetParam.y*3.12-sprayTime*27.26);
     diffuseColor.rgb*=.812+.261*spec;
   `)
 }
 const foam=new T.MeshBasicMaterial({color:0xe5f3ef,side:T.DoubleSide})
 foam.name='Christopher Street · atomized spray'
 foam.userData.noShadow=true
 foam.customProgramCacheKey=()=>'hrp45.mist.1'
 foam.onBeforeCompile=s=>{
   s.uniforms.sprayTime=clock
   s.uniforms.start45={value:new T.Vector2(...center)}
   s.vertexShader='uniform float sprayTime;uniform vec2 start45;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float stageT=fract(uv.x+sprayTime*1.1073*inversesqrt(uv.y));
      transformed.y+=4.*uv.y*stageT*(1.-stageT);
      transformed.xz+=(transformed.xz-start45)*(stageT-1.);
   `)
 }
 const set={granite,wet,jets,foam}
 fountainStock.set(k,set)
 return set
}
function waterFeature(k,lod){
 const {T,rod}=k,{granite,wet,jets,foam}=fountainMaterials(k)
 const y=deck(fx,fs),near=!lod,h=near?56:28,random=k.rng(23995)
 function emit(p,uv,I,m){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(I)
   k.add(g,m);g.dispose()
 }
 function rings(n,profile,m,gap=0){
   const p=[],I=[],uv=[]
   for(let i=0;i<n;i++){
      const a=tau*i/n+gap,b=tau*(i+1)/n-gap
      const first=p.length/3
      for(let [r,z] of profile){
         const q=p.length/3
         for(let v of [a,b]){
           const x=r*cos(v),s=r*sin(v)
           p.push(x,z,s);uv.push(x,s)
         }
         if(q>first)I.push(q-2,q,q+1,q-2,q+1,q-1)
      }
      if(gap)for(let j=1;j<profile.length-1;j++){
        I.push(first,first+2*j+2,first+2*j,first+1,first+2*j+1,first+2*j+3)
      }
   }
   emit(p,uv,I,m)
 }
 function spray(){
    const p=[],I=[],uv=[]
    function stream(a,r,d,H,w,id){
       const sides=near?6:4,steps=near?15:8
       for(let i=0;i<=steps;i++){
         const t=i/steps,angle=a+.104*sin(t*pi+.13*id)
         const radius=r+t*d,X=radius*cos(angle),Z=radius*sin(angle)
         const width=w*(.767+.313*t+.106*sin(t*10+id))
         const Y=.904+4*H*t*(1-t)-.074*t
         const slope=atan2(4*H*(1-2*t)-.074,d)
         const first=p.length/3
         for(let j=0;j<sides;j++){
           const v=tau*j/sides,u=width*cos(v),w=width*sin(v),n=p.length/3
           p.push(X+u*cos(angle)*sin(slope)-w*sin(angle),Y-u*cos(slope),Z+u*sin(angle)*sin(slope)+w*cos(angle))
           uv.push(t,id+.231*j)
           if(i){
             const prev=first+(j+1)%sides
             I.push(n-sides,n,prev,n-sides,prev,prev-sides)
           }
         }
       }
    }
    for(let j=0;j<(near?12:8);j++)stream(j*.524,.227,1.128+.362*random(),.728+.608*random(),.023+.014*random(),j)
    for(let j=0;j<(near?6:3);j++)stream(j*2.28,.048,.169+random()*.287,2.323+random()*.459,.028+.027*random(),j+12)
    emit(p,uv,I,jets)
    if(!near)return
    const pos=[],tx=[],ix=[]
    for(let i=0;i<641;i++){
       const a=tau*random(),r=.251+random()*(i<116?.637:1.832)
       const h=i<116?1.582+random()*1.313:.109+random()*1.263
       const u=r*cos(a),s=r*sin(a),phase=random(),size=.008+random()*.016,n=pos.length/3
       pos.push(u-size,.823,s,u+size,.833,s-size*.719,u,.845+size,s,u,.819,s+size)
       for(let j=0;j<4;j++)tx.push(phase,h)
       ix.push(n,n+1,n+2,n,n+2,n+3)
    }
    emit(pos,tx,ix,foam)
 }
 k.group(fx,y,fs,0,()=>{
    // Slightly inset inner shells keep the dark raked joints visible.
    rings(h,[[4.698,-.253],[4.698,.419],[4.147,.419],[4.147,.805],[3.795,.805],[3.795,.228]],0x393b37)
    rings(h,[[fRadius,-.213],[fRadius,.399],[4.713,.441],[4.187,.441],[4.167,.421]],granite,.001185)
    rings(h,[[4.187,.388],[4.187,.791],[4.149,.826],[3.816,.826],[3.786,.791],[3.786,.583]],granite,.001436)
    rings(h,[[3.799,.716],[3.23,.747],[2.277,.792],[1.393,.844],[.333,.913],[.032,.922]],wet)
    rod(0,.892,0,0,.959,0,.291,0x7e745d,near?18:8)
    if(near){
       for(let a of [1.963,3.491,4.233,5.564]){
          const e=k.frame().elements,x=4.463*cos(a),s=4.463*sin(a)
          ;(k.parent.userData.diners??=[]).push([e[12]+e[0]*x+e[8]*s,e[14]+e[2]*x+e[10]*s,atan2(e[8],e[10])+pi*.5-a,e[13],.443,false,.05*sin(a),false,'view'])
       }
    }
    k.phases(spray)
 })
}
// From an office window the full park furnishings have handed off, but
// the ribbon of lawns, raised bluestone walk and tree line remain visible.
// Use the same stations and root survey. One indexed draw per section.
const aerialMaterials=new WeakMap()
function aerialMaterial(k){
 let m=aerialMaterials.get(k)
 if(m)return m
 const {T}=k
 m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.name='Hudson River Park · shoreline from the air'
 m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,{riverAutumn:k.autumn||{value:0},riverNight:k.daylight?.uniforms?.nyNight||{value:0}})
   sh.vertexShader='varying vec2 riverKind;\n'+sh.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n riverKind=uv;')
   sh.fragmentShader='varying vec2 riverKind; uniform float riverAutumn,riverNight;\n'+
    sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 fall=riverKind.x>1.5?vec3(2.153,1.027,.289):vec3(1.207,.903,.658);
      if(riverKind.x>.5&&riverKind.x<2.5)diffuseColor.rgb*=mix(vec3(1.),fall,riverAutumn);
    `).replace('#include <opaque_fragment>',`
      if(riverNight>.001){
        float u=riverKind.y-385.486;
        float d=abs(u-42.589*clamp(floor(u/42.589+.5),0.,52.));
        float luminous=riverKind.x>2.5?2.06:riverKind.x<.5?.095*(1.-smoothstep(0.,11.,d)):0.;
        outgoingLight+=vec3(.934,.612,.32)*luminous*riverNight;
      }
      #include <opaque_fragment>
    `)
 }
 aerialMaterials.set(k,m)
 return m
}
function aerial(k,b,part){
 const {T}=k,[,,start,end,cx,cs]=part
 const positions=[],colors=[],uv=[],indices=[]
 const swatch=new T.Color()
 function face(a,b,c,d,col,kind=0,gain=1){
   const v=positions.length/3
   swatch.setHex(col)
   const r=swatch.r*gain,g=swatch.g*gain,h=swatch.b*gain
   for(let j=0;j<(d?4:3);j++){
     const q=j===0?a:j===1?b:j===2?c:d
     positions.push(q[0],q[1],q[2])
     colors.push(r,g,h)
     uv.push(kind,q[2])
   }
   indices.push(v,v+1,v+2)
   if(d)indices.push(v,v+2,v+3)
 }
 const stops=[start,end]
 for(const [s] of quay)if(s>start&&s<end)stops.push(s)
 for(const r of lawns)for(const s of r)if(s>start&&s<end)stops.push(s)
 for(const r of edgeRun)for(const s of r)if(s>start&&s<end)stops.push(s)
 stops.sort((a,b)=>a-b)
 const point=(x,s,h=0)=>[x,deck(x,s)+.035+h,s]
 function row(s){
   const l=value(s),r=road(s),m=l+value(s,2)
   return [point(l,s),point(l+.52,s),point(m,s),point(mix(m,r,.54),s),point(r,s),
    point(l,s,.271),[l,-.67,s]]
 }
 for(let j=1;j<stops.length;j++){
   const a=stops[j-1],c=stops[j],mid=(a+c)*.5
   if(c-a<.001)continue
   const n=ceil((c-a)/8.07),lawn=meadow(mid),rail=edgeRun.some(([u,v])=>mid>=u&&mid<=v)
   let left=row(a)
   for(let i=1;i<=n;i++){
     const s=mix(a,c,i/n),right=row(s)
     face(left[0],right[0],right[1],left[1],0x736e64)
     face(left[1],right[1],right[2],left[2],0x9f9b91)
     const tint=lawn?0x658145:0x9d988e
     face(left[2],right[2],right[3],left[3],tint,+lawn,.912+.066*cos(s*.51))
     face(left[3],right[3],right[4],left[4],tint,+lawn,.969+.037*sin(s*.91))
     if(rail)face(left[6],right[6],right[5],left[5],0x695e52)
     left=right
   }
 }
 const {trees,fixtures}=design(part)
 for(const [x,s,h,r,,species,yaw] of trees){
   const y=deck(x,s),paint=species===6?0x57703c:species===4?0x60773d:0x516d36
   face([x-.158,y,s],[x-.158,y+h*.58,s],[x+.158,y+h*.58,s],[x+.158,y,s],0x544a3b)
   face([x,y,s-.16],[x,y,s+.16],[x,y+h*.58,s+.16],[x,y+h*.58,s-.16],0x544a3b)
   const top=[x+r*.165,y+h,s+r*.119],low=[x,y+.272*h,s]
   const at=j=>{
     const a=yaw+j*tau/6
     return [x+1.124*r*cos(a),y+h*(.636+.042*sin(j*9.3)),s+1.124*r*sin(a)]
   }
   for(let j=0;j<6;j++){
     const f=at(j),g=at(j+1)
     face(top,g,f,null,paint,2,.937+.184*sin(yaw+j))
     face(low,f,g,null,paint,2,.472)
   }
 }
 for(const [kind,x,s] of fixtures){
   if(kind!=='lamp'&&kind!=='seat')continue
   const y=deck(x,s)
   if(kind==='lamp'){
     face([x-.085,y,s],[x-.085,y+5,s],[x+.085,y+5,s],[x+.085,y,s],0x35434a)
     face([x,y,s-.085],[x,y,s+.085],[x,y+5,s+.085],[x,y+5,s-.085],0x364043)
     face([x-.356,y+5,s-.306],[x-.356,y+5,s+.306],[x+.356,y+5,s+.306],[x+.356,y+5,s-.306],0x59574d,3)
   }else{
     face([x-.33,y+.484,s-1.275],[x-.33,y+.484,s+1.275],[x+.33,y+.484,s+1.275],[x+.33,y+.484,s-1.275],0x6f5741)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices)
 k.group(b.x,0,b.z,b.ry,()=>k.group(-cx,0,-cs,0,()=>k.add(g,aerialMaterial(k))))
 g.dispose()
}
function surface(k,b,part,lod){
 if(lod===2)return aerial(k,b,part)
 const {T}=k,[key,title,start,end,cx,cs]=part
 const {stone,lawn}=palette(k)
 function patch(p,uv,idx,m){
    if(!idx.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);k.add(g,m);g.dispose()
 }
 function layer(a,b){
    const cuts=[a,b]
    for(const r of lawns)for(const s of r)if(s>a&&s<b)cuts.push(s)
    for(const [s] of quay)if(s>a&&s<b)cuts.push(s)
    cuts.sort((a,b)=>a-b)
    const hard=[[],[],[]],soft=[[],[],[]]
    function band(a,b,start,turf){
       const [p,uv,I]=turf?soft:hard
       const span=lod?(start?3:6):(start?6:12)
       const count=ceil((b-a)/(lod?1.518:.764))
       for(let i=0;i<=count;i++){
         const s=mix(a,b,i/count),L=value(s),R=road(s),mid=L+value(s,2)
         const left=start?L:mid,right=start?mid:R
         for(let j=0;j<=span;j++){
            const x=mix(left,right,j/span),n=p.length/3
            p.push(x,deck(x,s),s);uv.push(turf?x:x-L,s)
            if(i&&j)I.push(n-span-2,n-1,n,n-span-2,n,n-span-1)
         }
       }
    }
    for(let j=1;j<cuts.length;j++){
       const a=cuts[j-1],b=cuts[j]
       if(b-a<.0001)continue
       band(a,b,true,false);band(a,b,false,meadow(.5*(a+b)))
    }
    patch(...hard,stone);patch(...soft,lawn)
 }
 function waterEdge(a,b){
   const count=ceil((b-a)/(lod?2.927:1.964))
   let last
   for(let i=0;i<=count;i++){
     const s=mix(a,b,i/count),u=value(s)+.404,y=deck(u,s)
     if(last){
       const [x,h,t]=last,L=hypot(u-x,s-t),rise=y-h,angle=atan2(u-x,s-t)
       const X=(u+x)*.5,Y=(y+h)*.5,Z=(s+t)*.5
       k.box(X-.388,Y-3.61,Z,.474,7.272,L+.015,0x837e77,angle,-atan2(rise,L))
       for(let n=0;n<(lod?2:5);n++)k.rod(x,h+1.097-n*.203,t,u,y+1.097-n*.203,s,n?.013:.047,0x7d8c8c,lod?4:6)
     }
     k.rod(u,y,s,u,y+1.117,s,.044,0x6b7776,6)
     last=[u,y,s]
   }
 }
 k.group(b.x,0,b.z,b.ry,()=>k.group(-cx,0,-cs,0,()=>{
    k.phases(function parkHardware(){furniture(k,part,lod)},function treesAndShrubs(){parkGarden(k,part,lod)})
    if(key==='christopher')k.phases(function plazaFountain(){waterFeature(k,lod)})
    for(let v=start;v<end;v+=31)k.phases(function riverDeck(){layer(v,min(end,v+31))})
    for(let [a,b] of edgeRun){
       const u=max(start,a),s=min(end,b)
       if(s-u>.1)k.phases(function waterRail(){waterEdge(u,s)})
    }
 }))
}
window.HudsonPromenade={
  start:parts[0][2],end:parts[parts.length-1][3],
  spot:(s,side=0)=>world(value(s)+3.25+side,s),
  level:(x,z)=>relief(x,z)+offset
}
for(let part of parts){
 const [key,label,a,b,cx,cs,lon,lat]=part
 const stations=[a+1.834,b-1.834]
 for(let s=a+5.162;s<b-5.332;s+=3.972)stations.push(s)
 for(const [s] of quay)if(s>stations[0]&&s<stations[1])stations.push(s)
 const path=stations.sort((p,q)=>p-q).filter((s,j,v)=>!j||s-v[j-1]>.149).map(s=>[value(s)+3.25-cx,s-cs])
 window.Landmarks['promenade_'+key]={
   lon,lat,label,north,w:69,depth:b-a,h:6.11,bins:[],absoluteY:true,path,
   init(k){relief=k.height||(()=>0)},
   walk(x,z){const s=z+cs;return s>=a-.0003&&s<=b+.0003?level(x+cx,s):null},
   block(x,z,y){const s=z+cs;return y<12.811&&s>=a-.001&&s<=b+.001&&parkBlock(part,x+cx,s)},
   build:(k,b,lod)=>surface(k,b,part,lod),
   nearRange:75,midRange:258,phased:true,phaseMid:true
 }
}
})()
