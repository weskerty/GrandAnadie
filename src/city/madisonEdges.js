// Madison Square Park. The lawn and the separate garden islands share
// black painted park iron and coursed coping, with open summer access.
// References for lawn use, paths and fence character, not measured shop
// drawings. Gate positions, hardware and stone finishes are estimates.
// https://madisonsquarepark.org/park/park-guide/location/oval-lawn/
// https://madisonsquarepark.org/community/news/2021/03/meet-mad-sq-dog-sam/
// https://www.publicgardens.org/wp-content/uploads/2018/12/tree-planspreadsfor-website.pdf
// https://patch.com/new-york/midtown-nyc/photo-tribute-madison-square-park-pristine-urban-oasis
;(()=>{
'use strict'
const {PI,sin,cos,hypot,round,max,min,floor,ceil,abs}=Math
// Extracted from the local ground archive. The more general planting
// rings omit short vertices along bends. Keep the centimetre-offset
// paving corners here so stone and path meet at the exact same curve.
const edges={
 1:[1962,-26136,1862,-26055,1781,-25956,1723,-25842,1703,-25780,1683,-25655,1689,-25530,1722,-25403,1779,-25290,1816,-25238,3990,-23250,4609,-23500,4605,-23778,4591,-24060,4628,-24134,4687,-24194,4760,-24236,4800,-24248,4885,-24255,4967,-24235,5006,-24217,5119,-24096,5181,-24077,5245,-24088,5232,-24033,5225,-23921,5230,-23865,5260,-23760,5316,-23658,5392,-23576,5440,-23540,5555,-23498,5679,-23479,5740,-23478,5803,-23485,5925,-23514,6042,-23568,6092,-23601,6432,-23927,7447,-24923,7615,-25054,7692,-25126,8068,-25403,8149,-25512,8198,-25630,8199,-25780,8140,-25930,8060,-26040,7976,-26114,7609,-26277,7173,-26428,6759,-26545,6545,-26596,6119,-26675,5690,-26729,5257,-26757,4820,-26758,4058,-26721,3730,-26682,3397,-26616,2501,-26368,2075,-26194],
 2:[8501,-25279,6270,-23370,6223,-23284,6214,-23201,6364,-22711,6421,-22596,6457,-22544,6544,-22453,6647,-22380,6760,-22331,7202,-22264,8041,-22122,8960,-21850,9185,-21753,9291,-21696,9540,-21536,9591,-21514,9700,-21487,9756,-21484,9866,-21496,9920,-21511,10019,-21562,10104,-21634,10139,-21677,10191,-21769,10224,-21881,10228,-21992,10266,-22316,10275,-22480,10277,-22642,10262,-22968,10221,-23290,10131,-23800,9986,-24289,9779,-24750,9220,-25341,9017,-25455,8830,-25460,8680,-25400],
 3:[9340,-21270,8890,-21470,8669,-21556,8169,-21677,7295,-21809,6702,-21875,6602,-21836,6509,-21771,6439,-21691,6410,-21644,6371,-21540,6361,-21488,6360,-21378,6370,-21325,6410,-21220,7311,-20279,7515,-19996,7867,-19476,8034,-19211,8336,-18698,8470,-18420,8518,-18218,8547,-18157,8595,-18113,8660,-18092,8723,-18098,8781,-18129,8857,-18232,9256,-19033,9393,-19292,9683,-19800,9968,-20326,9995,-20383,10030,-20500,10041,-20623,10027,-20746,10009,-20809,9961,-20918,9889,-21018],
 4:[8171,-17920,7999,-18328,7800,-18720,7574,-19103,7320,-19470,6874,-19998,6643,-20257,6136,-20798,6059,-20858,5989,-20889,5929,-20903,5830,-20902,5796,-20896,5622,-20799,5441,-20727,5242,-20677,5040,-20656,4844,-20660,4647,-20692,4455,-20749,4273,-20830,4220,-20819,4107,-20773,4010,-20700,3761,-20350,3536,-19989,3431,-19802,3239,-19420,3070,-19023,2926,-18619,2862,-18409,2758,-18000,2715,-17790,2587,-17311,2561,-16987,2559,-16827,2564,-16667,2595,-16350,2653,-16033,2738,-15724,2791,-15570,2912,-15279,3087,-14944,3184,-14782,3393,-14469,3623,-14170,3809,-13910,3956,-13738,4134,-13532,4751,-12943,4881,-12894,5050,-12910,5220,-12979,5288,-12988,5504,-13058,5696,-13091,5890,-13099,6086,-13082,6182,-13065,6370,-13011,6518,-12952,6798,-13273,6941,-13453,7007,-13546,7210,-13830,7451,-14218,7563,-14418,7669,-14670,7859,-15172,7945,-15428,8025,-15687,8166,-16211,8280,-16736,8298,-16855,8314,-17090,8313,-17215,8291,-17455,8244,-17690],
 5:[8594,-16119,8101,-14560,7881,-14148,7636,-13744,7508,-13551,7485,-13516,7370,-13354,6871,-12719,7010,-12578,7071,-12503,7181,-12340,7267,-12166,7303,-12076,7348,-11924,7814,-12100,8110,-12223,8399,-12360,8821,-12589,9087,-12754,9341,-12928,9420,-13010,9453,-13060,9500,-13170,9519,-13288,9522,-13388,9523,-13495,9514,-13906,9493,-14171,9226,-15368,8876,-16213,8806,-16338,8764,-16352,8725,-16351,8682,-16329],
 6:[4767,-10351,4789,-10411,4783,-10477,4768,-10508,4585,-10727,4524,-10817,4441,-10991,4410,-11025,4338,-11075,4255,-11102,4170,-11104,4111,-11566,4235,-11596,4329,-11661,4355,-11855,4376,-11950,4437,-12136,4498,-12270,4498,-12452,4441,-12571,4378,-12658,3891,-13123,3411,-13691,3346,-13777,3213,-13951,3111,-14115,2844,-14579,2769,-14695,2591,-14941,2528,-15012,2467,-15055,2415,-15063,2362,-15049,2299,-14816,2258,-14352,2170,-13850,2112,-13520,1838,-12450,1807,-12102,1820,-11860,1917,-11285,2089,-10560,2175,-10266,2287,-9978,2349,-9841,2493,-9571,2658,-9313,2797,-9060,2872,-8942,3043,-8706,3233,-8487,3334,-8385,3371,-8363,3457,-8338,3546,-8340,3630,-8370,3786,-8733,3968,-9081],
 7:[7388,-11500,7381,-11403,7347,-11211,7288,-11021,7208,-10847,7073,-10638,7411,-10261,7120,-9980,6763,-10335,6599,-10230,6422,-10145,6237,-10086,6040,-10050,5850,-10038,5660,-10051,5446,-10104,5240,-10180,5120,-10100,5021,-9996,4527,-9151,4166,-8261,4140,-8092,4140,-7980,4175,-7874,4213,-7812,4590,-7560,5008,-7379,5329,-7267,5552,-7225,5853,-7193,6156,-7186,6459,-7205,6757,-7248,7051,-7316,7197,-7360,7481,-7465,7750,-7591,8018,-7744,8270,-7920,8488,-8098,8707,-8321,8716,-8351,8716,-8420,8690,-8483,8668,-8509,7820,-9290,8078,-9538,8557,-9038,8656,-8979,8709,-8961,8821,-8944,8987,-9048,9173,-9207,9595,-10724,9642,-11020,9627,-11601,9550,-12280,9487,-12352,9449,-12378,9361,-12414,9311,-12418,9070,-12340,8836,-12232,8724,-12169,8511,-12023,8211,-11869,7897,-11735,7737,-11677,7388,-11570],
 10:[3450,-22340,3493,-22375,3575,-22467,3636,-22572,3674,-22691,3683,-22753,3683,-22876,3670,-22940,3105,-23449,2553,-23983,2023,-24531,1510,-25100,1482,-25122,1413,-25149,1355,-25153,1231,-25182,1100,-25182,1040,-25173,918,-25131,862,-25101,760,-25020,679,-24924,213,-24153,90,-23930,-12,-23692,-90,-23446,-120,-23320,-161,-23068,-204,-22406,-201,-22070,-180,-21840,-134,-21615,-73,-21408,-18,-21322,57,-21256,151,-21214,198,-21204,330,-21219,539,-21332,964,-21543,1400,-21729,1619,-21814,2070,-21966,2296,-22032,2756,-22146,3281,-22251,3339,-22274]
}
const doors={
 1:[[48.65,-238.4,4.48],[57.2,-235.39,1.83],[26.3,-244.6,1.58]],
 2:[[63,-231.6,1.89],[83,-220.2,1.62]],
 3:[[66,-218,2.2],[80,-192.7,1.87]],
 4:[[50.6,-206.6,3.26],[35.3,-199.5,2.2],[26,-166,2.82],[34,-145.3,1.96],
    [58.45,-130.81,3.77],[77.57,-149.81,2.45],[82.81,-168.08,2.53],[73.2,-194.7,2.26]],
 5:[[71.92,-123.75,2.93],[92,-154,1.83]],
 6:[[43.25,-113.7,5.06],[42,-128.2,2.4],[23.7,-150.1,2.62],[34.6,-84.6,2.91]],
 7:[[56.6,-100.5,8.7],[93,-124,1.52]],
 10:[[16.3,-218,2.58],[29.1,-236.6,1.96]]
}
function access(i,x,z){
 if(i===7&&(x<88.75&&z> -116||x<77&&z> -122.2))return true
 if(i===6&&x>37&&z> -110&&z< -93.73)return true
 if(i===2&&x>77&&x<97&&z< -215&&z> -250)return true
 const d=doors[i]
 if(d)for(let j=0;j<d.length;j++){
   const q=d[j]
   if((x-q[0])**2+(z-q[1])**2<q[2]*q[2])return true
 }
 return false
}
window.MadisonBedAccess=access
const key=(x,z)=>floor(x/4)+128*floor(z/4)
function bin(grid,x,z,X,Z,r,value){
 for(let i=floor((min(x,X)-r)/4);i<=floor((max(x,X)+r)/4);i++)
 for(let j=floor((min(z,Z)-r)/4);j<=floor((max(z,Z)+r)/4);j++){
   const n=i+j*128
   let list=grid.get(n)
   if(!list)grid.set(n,list=[])
   list.push(value)
 }
}
// Paving is nominally zero. The adjoining grass/soil sits ~17 cm down.
// Move the line into the planting, with a shared mitre at every joint.
function trace(p,i,fixed,drop){
 const chain=[],spans=[],points=[]
 const n=p.length
 for(let j=0;j<n;j++){
   const [x,z]=p[j],[u,v]=p[(j+n-1)%n],[X,Z]=p[(j+1)%n]
   const a=hypot(x-u,z-v),d=hypot(X-x,Z-z)
   const U=(x-u)/a,V=(z-v)/a,W=(X-x)/d,H=(Z-z)/d
   const dot=U*W+V*H,r=(i===11?.151:.051)/max(.67,1+dot)
   const cx=x+r*(V+H),cz=z-r*(U+W)
   if(dot>.12||i===11){chain.push([cx,cz]);continue}
   const s=min(.118,min(a,d)*.24)
   for(let t of [0,.5,1]){
     const u=-s*(1-t)**2,v=s*t*t
     chain.push([cx+U*u+W*v,cz+V*u+H*v])
   }
 }
 function gap(x,z){
   if(access(i,x,z))return true
   // Cut the iron and granite back together at the two surveyed trunks.
   // Radii include the buttress, stone return and half a sampling interval.
   if(i===6&&(x-18.433)**2+(z+124.611)**2<.86**2)return true
   if(i===3&&(x-74.515)**2+(z+217.778)**2<.467**2)return true
   for(let j=0;j<fixed.length;j++){
     const q=fixed[j]
     if((x-q[0])**2+(z-q[1])**2<(q[2]+.51)**2)return true
   }
   return false
 }
 for(let j=0;j<chain.length;j++){
   const [x,z]=chain[j],[X,Z]=chain[(j+1)%chain.length]
   const dx=X-x,dz=Z-z,len=hypot(dx,dz),n=ceil(len/.186)
   if(len<.02)continue
   let start=-1
   for(let r=0;r<=n;r++){
     const t=(r+.5)/n
     if(r<n&&!gap(x+dx*t,z+dz*t)){if(start<0)start=r;continue}
     if(start<0)continue
     const w=len*(r-start)/n,N=max(1,round(w/2.207))
     if(w>.084)for(let q=0;q<N;q++){
       const a=(start+(r-start)*q/N)/n,b=(start+(r-start)*(q+1)/N)/n
       spans.push([x+dx*a,z+dz*a,x+dx*b,z+dz*b])
     }
     start=-1
   }
 }
 if(!spans.length)return points
 const join=(x,z,a,b)=>abs(x-a)<.003&&abs(z-b)<.003
 for(let j=0;j<spans.length;j++){
   const [x,z,X,Z]=spans[j],[u,v,endX,endZ]=spans[(j+spans.length-1)%spans.length]
   const [nextX,nextZ,U,V]=spans[(j+1)%spans.length]
   const len=hypot(X-x,Z-z),nx=(Z-z)/len,nz=(x-X)/len
   const start=!join(x,z,endX,endZ),end=!join(X,Z,nextX,nextZ)
   const normal=(dx,dz)=>{
     const h=hypot(dx,dz),m=1/max(.79,1+(nx*dz-nz*dx)/h)
     return [(nx+dz/h)*m,(nz-dx/h)*m]
   }
   const [ax,az]=start?[nx,nz]:normal(x-u,z-v)
   const [bx,bz]=end?[nx,nz]:normal(U-X,V-Z)
   points.push({x,z,X,Z,len,nx,nz,ax,az,bx,bz,start,end,y:drop(x,z),Y:drop(X,Z)})
 }
 return points
}
// A tiny procedural stone sample in linear distance around the coping.
// Pitted aggregate, warm striations, dark bedding and narrow mortar beds.
function stone(k,T,phases){
 const map=k.tex(512,128,(g,w,h)=>{
   const a=g.createImageData(w,h)
   // Match the original seeded granite grain without a closure call for
   // each of the five random samples at every texel.
   let s=200471
   const unit=1/4294967296
   function grain(start,end){
    for(let y=start,i=start*w*4;y<end;y++)for(let x=0;x<w;x++,i+=4){
      const u=(x+.5)/w,v=y/h
      const seam=min(u,1-u,abs(u-.473))
      const ripple=4*sin(PI*(u*8+v*3.2))+.87*cos(PI*(u*46+v*2.6))
      const A=Math.imul(1664525,s)+1013904223>>>0
      const B=Math.imul(1664525,A)+1013904223>>>0
      const C=Math.imul(1664525,B)+1013904223>>>0
      const D=Math.imul(1664525,C)+1013904223>>>0
      s=Math.imul(1664525,D)+1013904223>>>0
      let a0=172+(u<.473?2:-5)+((A+B)*unit-1)*43+ripple
      if(C*unit<.083)a0*=.54
      if(D*unit<.057)a0+=42
      const pit=(C*unit<.036?1:0)+(D*unit<.018?1:0)
      const crack=seam-(s*unit*.0019+.002*pit)
      if(crack<.0021)a0*=.367
      else if(crack<.0048)a0+=16
      else if(crack<.014)a0-=9
      // Top face occupies v=.4… .6. Rounded shoulders are rubbed
      // lighter above the dark water line on the vertical stone.
      const shoulder=abs(v-.5)
      const wash=min(1,max(0,(shoulder-.118+ripple*.01+A*unit*.021)*6))
      if(shoulder>.104&&shoulder<.139)a0+=11
      a0*=1-.171*wash
      a.data[i]=a0+7-6*wash;a.data[i+1]=a0+1;a.data[i+2]=a0-7-5*wash;a.data[i+3]=255
    }
   }
   // Keep the random stream continuous across the four strips. The
   // canvas is uploaded once and never published in a partial state.
   phases(...[0,32,64,96].map(y=>function copingGrain(){grain(y,y+32)}),
    function copingSpecks(){
      g.putImageData(a,0,0)
      const r=k.rng(s)
      for(let j=0;j<93;j++){
         g.fillStyle=r()>.2?'#342a2469':'#fff8df99'
         g.fillRect(r()*w,r()*h,1+r()*3,1+r()*1.41)
      }
    })
 },true)
 map.wrapS=T.RepeatWrapping;map.anisotropy=4
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0027,vertexColors:true,roughness:.791})
}
function surface(){
 const pos=[],uv=[],index=[],colors=[],normal=[]
 return {pos,uv,index,colors,normal,finish(T){
   const g=new T.BufferGeometry()
   const set=(key,data,size)=>g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   set('position',pos,3)
   if(uv.length)set('uv',uv,2)
   if(colors.length)set('color',colors,3)
   g.setIndex(index)
   if(normal.length)set('normal',normal,3)
   else g.computeVertexNormals()
   g.computeBoundingSphere()
   return g
 }}
}
const fullProfile=[[.087,-.247,.28],[.087,.031,.66],[.074,.046,.89],[-.072,.046,.85],[-.084,.033,.58],[-.084,-.246,.32]]
const simpleProfile=[[.087,-.239,.41],[.087,.043,.86],[-.084,.043,.86],[-.084,-.24,.36]]
function curb(g,t,near,phase){
 const {x,z,X,Z,y,Y,nx,nz,ax,az,bx,bz,len,start,end}=t
 const profile=near?fullProfile:simpleProfile
 const W=profile.length,j=g.pos.length/3
 for(let side=0;side<=1;side++){
   // Use the shared end point for a continuous stain at mitres. The
   // garden face is tucked into the soil. The walk side stays lighter.
   const u=side?X:x,v=side?Z:z
   const damp=.52+.31*sin(u*.91+v*.751)+.16*cos(v*1.69-u*1.382)
   for(let i=0;i<W;i++){
     const [d,h,tone]=profile[i],f=(side?phase+len*.423:phase)
     const cap=side?(end?.091:0):(start?-.091:0)
     g.pos.push((side?X+d*bx:x+d*ax)-nz*cap,(side?Y:y)+h,(side?Z+d*bz:z+d*az)+nx*cap)
     const seep=damp*(d>0?.41:.19)
     g.colors.push(tone*(1-seep),tone*(1-.826*seep),tone*(1-.936*seep))
     g.uv.push(f,1-i/(W-1))
   }
 }
 for(let i=j;i<j+W-1;i++)g.index.push(i,i+1,i+W,i+W,i+1,i+W+1)
 if(start)for(let i=1;i<W-1;i++)g.index.push(j,j+i+1,j+i)
 if(end)for(let i=1;i<W-1;i++)g.index.push(j+W,j+W+i,j+W+i+1)
}
// Continuously mitred rectangular bars. One contiguous section per
// coping course, without end faces buried in the joint or stanchion.
function bar(g,t,h,r,d){
 const {x,z,X,Z,y,Y,ax,az,bx,bz}=t,j=g.pos.length/3
 for(let s=0;s<=1;s++)for(let i=0;i<4;i++){
   const u=i<2?d:-d,v=i===0||i===3?-r:r
   g.pos.push(s?X+u*bx:x+u*ax,(s?Y:y)+h+v,s?Z+u*bz:z+u*az)
   const a=v>0?.043:.018
   g.colors.push(a*.79,a,a*.94)
 }
 for(let i=j;i<j+4;i++){
   const b=i===j+3?j:i+1
   g.index.push(i,b,i+4,i+4,b,b+4)
 }
}
function stake(g,x,y,z,nx,nz,h,hero,collar,stone){
 let r=hero?.042:.025
 const loop=(height,w,a,first=false)=>{
    const j=g.pos.length/3
    for(let i=0;i<4;i++){
      const dx=i===0||i===3?-w:w,dz=i<2?-w:w
      g.pos.push(x+dx*nz+dz*nx,y+height,z+dz*nz-dx*nx)
      g.colors.push(a*.76,a,a*.87)
    }
    if(first)return
    for(let i=j;i<j+4;i++){
      const b=i===j+3?j:i+1
      g.index.push(i-4,i,b-4,b-4,i,b)
    }
 }
 loop(-.04,r,.011,true)
 if(stone){
    // A flared cast shoe, dark at the stone joint. Anchor heads are
    // sited only on the reinforced posts on either side of a gate.
    loop(.056,hero?.077:.057,.019)
    loop(.061,hero?.062:.043,.062)
 }
 if(collar){
    loop(.106,r*1.61,.022)
    loop(.123,r,.051)
 }
 loop(h,r,.036)
 if(hero){
    loop(h+.012,r*1.26,.056)
    loop(h+.031,r*1.26,.021)
    loop(h+.047,r*.67,.036)
 }
 const j=g.pos.length/3
 g.pos.push(x,y+h+(hero?.112:.019),z);g.colors.push(.065,.09,.081)
 for(let i=j-4;i<j;i++)g.index.push(i,j,i===j-1?j-4:i+1)
 if(hero&&stone)for(let d of [-1,1]){
   const X=x+.064*d*nz-.062*nx,Z=z-.064*d*nx-.062*nz
   const b=g.pos.length/3
   for(let i=0;i<6;i++){
     g.pos.push(X+.009*cos(i*PI/3),y+.059,Z+.009*sin(i*PI/3))
     g.colors.push(.109,.119,.113)
   }
   g.pos.push(X,y+.067,Z);g.colors.push(.201,.186,.143)
   for(let i=0;i<6;i++)g.index.push(b+i,b+6,b+(i+1)%6)
 }
}
// Small profile shared by every foreground hoop. Continuous normals
// follow the bend from the left stem through the arch to the right stem.
const pitch=.273,rad=.075,rod=.009,shoulder=.48,foot=.104
function pin(T){
 const g=surface()
 function band(x,y,c,s){
    const j=g.pos.length/3
    for(let l=0;l<5;l++){
      const u=cos(l*PI*.4),v=sin(l*PI*.4)
      g.pos.push(x+rod*u*c,y+rod*u*s,rod*v)
      g.normal.push(c*u,s*u,v)
    }
    if(!j)return
    for(let f=j;f<j+5;f++){
      const b=f===j+4?j:f+1
      g.index.push(f-5,b-5,f,f,b-5,b)
    }
 }
 band(-rad,foot,-1,0)
 for(let j=0;j<=6;j++){
   const a=PI*(1-j/6)
   band(rad*cos(a),shoulder+rad*sin(a),cos(a),sin(a))
 }
 band(rad,foot,1,0)
 return g.finish(T)
}
function distant(k,T,full,focal){
 const map=k.tex(96,192,(g,w,h)=>{
   g.scale(w/pitch,-h/.6);g.translate(0,-.6)
   g.beginPath();g.moveTo(pitch*.5-rad,foot);g.lineTo(pitch*.5-rad,shoulder)
   g.arc(pitch*.5,shoulder,rad,PI,0,true)
   g.lineTo(pitch*.5+rad,foot)
   g.lineWidth=.022;g.strokeStyle='#18211e';g.stroke()
   g.lineWidth=.0103;g.strokeStyle='#404e48';g.stroke()
   g.translate(-.0035,0);g.lineWidth=.003;g.strokeStyle='#768078';g.stroke()
   if(!full){
     g.fillStyle='#25342f'
     g.fillRect(-.01,.101,pitch+.02,.033)
     g.fillRect(-.01,.39,pitch+.02,.037)
   }
 })
 map.anisotropy=4;map.wrapS=T.RepeatWrapping;map.premultiplyAlpha=false
 const mat=new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.37,roughness:.58})
 mat.alphaToCoverage=true
 if(full){
   mat.customProgramCacheKey=()=> 'madison-edge-1'
   mat.onBeforeCompile=s=>{
      s.uniforms.ironFocus={value:focal}
      const v='varying vec2 fencePoint;\n'
      s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n fencePoint=position.xz;')
      s.fragmentShader=v+'uniform vec3 ironFocus;\n'+s.fragmentShader.replace('#include <map_fragment>',
        'if(distance(fencePoint,ironFocus.xy)<ironFocus.z)discard;\n#include <map_fragment>')
   }
 }
 return mat
}
function loops(g,t,H,bins){
 const {x,z,X,Z,y,Y,len}=t,j=g.pos.length/3,n=max(1,round(len/pitch))
 if(len<.109)return
 const d=(X-x)/n,w=(Z-z)/n,dy=(Y-y)/n
 for(let k=0;k<=1;k++){
   g.pos.push(k?X:x,k?Y:y,k?Z:z,k?X:x,(k?Y:y)+.6*H,k?Z:z)
   g.uv.push(k*n,0,k*n,1)
 }
 g.index.push(j,j+2,j+1,j+2,j+3,j+1)
 if(bins)for(let i=.5;i<n;i++){
    const u=x+d*i,v=z+w*i
    bin(bins,u,v,u,v,0,{x:u,z:v,y:y+dy*i,h:H,t})
 }
 t.n=n
}
// One small dynamic instance page. The lower-detail cutouts use the
// same bases and heights. They stay visible at any point where this
// page is absent (eco, overhead, first upload and distant views).
function foreground(k,T,group,frame,bins,m,origin,A){
 const count=207
 const geo=pin(T),mesh=new T.InstancedMesh(geo,m.pin,count)
 mesh.name='Oval · bent steel hairpins'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.matrix.copy(frame);mesh.matrixAutoUpdate=false
 mesh.castShadow=false;mesh.receiveShadow=true
 mesh.frustumCulled=false;mesh.count=0
 group.add(mesh)
 const [x0,z0]=origin(0,0),C=cos(A),D=sin(A),M=new T.Matrix4(),nearby=[]
 let lastX=Infinity,lastZ=Infinity
 function update(first){
   const active=group.visible&&group.parent
   if(!active&&first!==true)return
   const dx=k.eye.x-x0,dz=k.eye.z-z0,x=dx*C-dz*D,z=dx*D+dz*C
   if(abs(k.eye.y-frame.elements[13])>12||x>115||x< -15||z> -53||z< -281){
     lastX=Infinity;mesh.count=0;if(active)m.focus.z=0;return
   }
   if((x-lastX)**2+(z-lastZ)**2<.27)return
   lastX=x;lastZ=z;nearby.length=0
   const r=8
   for(let i=floor((x-r)/4);i<=floor((x+r)/4);i++)
   for(let j=floor((z-r)/4);j<=floor((z+r)/4);j++){
      const items=bins.get(i+128*j)
      if(items)for(let q of items){
        q.d=(q.x-x)**2+(q.z-z)**2
        if(q.d<r*r)nearby.push(q)
      }
   }
   let radius=r
   if(nearby.length>count){
      nearby.sort((a,b)=>a.d-b.d);nearby.length=count
      radius=Math.sqrt(nearby[count-1].d)
   }
   if(active)m.focus.set(x,z,radius-.135)
   else lastX=Infinity
   mesh.count=nearby.length
   for(let i=0;i<mesh.count;i++){
     const {x,y,z,h,t}=nearby[i],a=1/(t.n*pitch)
     M.set((t.X-t.x)*a,0,-t.nx,x,(t.Y-t.y)*a,h,0,y,(t.Z-t.z)*a,0,-t.nz,z,0,0,0,1)
     mesh.setMatrixAt(i,M)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
 if(!k.animate||!k.eye)return
 k.animate(update)
 geo.addEventListener('dispose',()=>{
    const i=k.animations.indexOf(update)
    if(i>=0)k.animations.splice(i,1)
    mesh.dispose()
 })
 // Prepare the instances before attachment without moving the currently
 // displayed fence's cutout. Activation refreshes it at the live eye.
 update(true)
}
function layout(k,T,beds,drop,fixed,phases){
 const chunks=[],grid=new Map(),focus=new T.Vector3(0,0,0)
 function add(i,p){
   const pieces=trace(p,i,i===11?[]:fixed,drop)
   for(let t of pieces){
     const {x,z,X,Z}=t
     bin(grid,x,z,X,Z,.134,t)
   }
   chunks.push({id:i,pieces})
 }
 function island(i){
   const p=beds[i]
   if(!p)return
   if(!edges[i]){add(i,p);return}
   const a=edges[i],q=[]
   for(let j=0;j<a.length;j+=2)q.push([a[j]*.01,a[j+1]*.01])
   add(i,q)
 }
 let site
 function blocked(x,z){
    if(x< -3||x>104||z> -68||z< -269)return false
    const pieces=grid.get(key(x,z))
    if(!pieces)return false
    site??=k.world?.marks?.places.find(o=>o.name==='madisonSquare')
    if(!site?.group?.visible||!site.group.userData.parkEdge)return false
    for(let t of pieces){
       const a=x-t.x,b=z-t.z,p=max(0,min(t.len,b*t.nx-a*t.nz))
       if((a+p*t.nz)**2+(b-p*t.nx)**2<.127**2)return true
    }
    return false
 }
 const m={chunks,focus,frame:new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.19}),
    pin:new T.MeshStandardMaterial({color:0x293933,roughness:.53,metalness:.18})}
 // Keep partial layouts private. Only a complete layout can influence the
 // collision guard, which in turn requires a visible rail group.
 phases(function northContours(){for(let i=1;i<5;i++)island(i)},
   function southContours(){
    for(let i=5;i<beds.length;i++)island(i)
    add(11,Array.from({length:20},(_,i)=>[33+3.36*cos(i*PI/10),-80-3.36*sin(i*PI/10)]))
   },function copingStone(){
    m.stone=stone(k,T,phases)
   },function edgeReady(){
    if(k.world?.marks)window.MadisonEdgeBlock=blocked
    k.shared.madisonEdges=m
   })
 return m
}
window.MadisonEdges=function({k,T,beds,origin,fixed,A,near,fine,drop}){
 const phases=k.phases||((...steps)=>{for(const step of steps)step()})
 const m=k.shared.madisonEdges||layout(k,T,beds,drop,fixed,phases)
 const frame=k.frame().clone(),group=k.parent
 const coping=surface(),posts=surface(),screen=surface(),bins=fine?new Map():null
 let total=0
 function island(id,pieces){
    const H=id===4?.881:id===11?1.24:1
    let phase=id*.713,run=0
    for(let t of pieces){
       const {x,z,X,Z,y,Y,nx,nz,start,end,len}=t
       if(id!==11)curb(coping,t,near,phase)
       if(near){
          bar(posts,t,.415*H,.013,.017)
          if(fine)bar(posts,t,.116*H,.014,.018)
          if(start||run>(id===11?1.38:1.136)){
             stake(posts,x,y,z,nx,nz,.578*H,start||id===11,fine||start,fine&&id!==11)
             run=0
          }
          run+=len
          if(end){
             stake(posts,X,Y,Z,nx,nz,.578*H,true,true,fine&&id!==11)
             run=0
          }
       }
       loops(screen,t,H,bins)
       phase+=len*.423
       total++
    }
 }
 function assemble(first,last){
    for(let row of m.chunks)if(row.id>=first&&row.id<=last)island(row.id,row.pieces)
 }
 function put(g,name,mat,cast){
    const mesh=new T.Mesh(g.finish(T),mat)
    mesh.name='Madison · '+name
    mesh.castShadow=cast;mesh.receiveShadow=true
    mesh.matrix.copy(frame);mesh.matrixAutoUpdate=false
    group.add(mesh)
 }
 phases(function northGarden(){assemble(1,5)},function southGarden(){
       assemble(6,11)
       put(coping,'garden coping',m.stone,false)
    })
 if(near)phases(function railing(){put(posts,'rail and posts',m.frame,true)})
 phases(function hairpins(){
   const canvas=fine?(m.shaped??=distant(k,T,true,m.focus)):(m.plain??=distant(k,T,false,m.focus))
   // The perforated cutout casts the bent wire silhouette even where
   // the visible loops use near-field instances. No duplicate shadows
   // or heavy instanced geometry in the shadow pass.
   put(screen,'iron spans',canvas,near)
   if(fine)foreground(k,T,group,frame,bins,m,origin,A)
   group.userData.parkEdge=total
 })
}
})()
