// Lexington Avenue and Third Avenue, East 52nd to 55th Streets.
// Meter coordinates in each footprint's local frame. See research/east53.md.
;(()=>{
'use strict'
const L=window.Landmarks||={},S=[-1,1],{sin,cos,PI,hypot,round,ceil,max,min,abs,atan2}=Math,Q=PI/2
const black=0x232629,teal=0x365754,bronze=0x5f4a39,brown=0x493631,brass=0xb18f61,
  steel=0x98a8ab,chrome=0xc4cbcd,glass=0x253842,gold=0xcd9950,buff=0xbead92,pale=0xe3d7bc,
  stone=0x918c80,roof=0x686766,granite=0x8c473e
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const oval=(x,z,rx,rz,n)=>Array.from({length:n},(_,i)=>[x+rx*sin(2*PI*i/n),z+rz*cos(2*PI*i/n)])
function mark(name,id,lon,lat,w,depth,h,draw,extra){
 const bins=[].concat(id).map(String)
 L[name]={bins,north:28.5987332,w,depth,h,lon,lat,build(k,b,lod=0){
   k.group(b.x,0,b.z,b.ry,()=>draw(kit(k,b,lod)))
 },...(extra?{ignoreBins:bins,...extra}:{})}
}
function kit(k,b,lod){
 const {B,G,P,R,T,skin,volume,near,mid}=window.CityTowerKit(k,lod)
 const cache=k.shared.east53||={},F=k.sphere,M=new T.Matrix4(),r=k.rng(+b.id||885)
 const glow=cache.glow||=new T.MeshBasicMaterial({color:0xffeac0})
 function word(title,x,y,z,w,h){
   if(!mid)return
   const material=cache[title]||=new T.MeshStandardMaterial({alphaTest:.4,roughness:.62,map:k.tex(512,96,c=>{
     c.font='600 77px Arial';c.textAlign='center';c.textBaseline='middle'
     c.fillStyle='#f2e7ce';c.translate(256,51);c.scale(488/c.measureText(title).width,1);c.fillText(title,0,0)
   })})
   k.add(new T.PlaneGeometry(w,h),material,M.makeTranslation(x,y,z))
 }
 const pane=near&&window.CityOfficePane?.(k)
 const grade=(x,z)=>k.height?k.height(b.x+cos(b.ry)*x+sin(b.ry)*z,b.z+cos(b.ry)*z-sin(b.ry)*x)-k.height(b.x,b.z):0
 const foot=x=>{if(!k.height)return 0;const e=k.frame().elements
   return k.height(e[12]+e[0]*x+.2*e[8],e[14]+e[2]*x+.2*e[10])-e[13]}
 function walkFace(p,f){
   for(let i=0;i<p.length;i++){
     const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
     G(.5*(x+X),0,.5*(z+Z),atan2(z-Z,X-x),()=>f(hypot(X-x,Z-z),i))
   }
 }
 function cap(p,y,col,down=false){
   const g=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,(down?1:-1)*z))))
   k.add(g,col,M.makeRotationX(down?Q:-Q).setPosition(0,y,0))
 }
 function body(p,lo,hi,style,edge=roof,rib=0,band=0){
   walkFace(p,w=>{
     P(0,(lo+hi)/2,0,w,hi-lo,typeof style==='string'?skin(style):style)
     if(!mid)return
     B(0,hi-.116,.023,w+.07,.251,.13,edge)
     if(rib)for(let i=0,n=max(1,round(w/rib));i<n;i+=near?1:3)B(w*(i/n-.5),(lo+hi)/2,.066,.121,hi-lo,.158,edge)
     if(band&&near)for(let i=1;i<(hi-lo)/band;i++)B(0,lo+i*band,.043,w,.134,.115,edge)
   })
   cap(p,hi,edge)
 }
 function front(w,h,trim,title='',door=false,style=1){
   const floor=foot(0),bottom=min(foot(-w/2),foot(w/2),floor)-.71
   B(0,(bottom+h)/2,-.086,w,h-bottom,.153,glass)
   if(!mid)return
   const n=max(2,round(w/1.66))
   if(pane)pane(0,(h+bottom)*.5,.011,w,h-bottom,min(18,w),h-bottom,0,round(r()*127),style)
   for(let i=0;i<=n;i++){
     const x=w*(i/n-.5),y=foot(x)
     B(x,(h+y)/2-.16,.059,.074,h-y+.351,.13,trim)
     if(near&&i<n){
       let d=foot(x+w/n)-y
       B(x+w/n*.5,y+d*.5+.054,.083,hypot(w/n,d),.21,.168,trim,0,0,atan2(d,w/n))
     }
   }
   B(0,floor+2.957,.057,w,.105,.117,trim)
   if(h>6.52)B(0,5.935,.071,w,.127,.123,trim)
   if(title){
     const W=min(w-.175,19.12)
     B(0,floor+3.906,.181,W,.811,.317,black)
     word(title,0,floor+3.946,.358,min(W*.797,title.length*.371),.49)
   }
   if(door)for(let s of S){
     B(s*1.146,floor+1.391,.248,.133,3.156,.476,trim)
     B(s*.057,floor+1.433,.133,.074,2.917,.117,trim)
     if(near){
       B(s*.177,floor+1.16,.271,.037,.741,.04,brass)
       for(let j of S)B(s*.177,floor+1.16+.295*j,.222,.041,.036,.128,brass)
     }
   }
 }
 function hood(w,y,d,trim){
   B(0,y,.5*d,w,.272,d,trim)
   for(let s of S){
     B(0,y+.126*s,d,w,s>0?.047:.026,.071,chrome)
     R(s*w*.391,y,d*.887,s*w*.391,y+1.473,.081,.037,steel,5)
   }
   if(near)for(let j=-4;j<=4;j++)B(w*j*.109,y-.151,.535*d,.086,.045,d*.673,glow)
 }
 function hedge(x,z,w,d,y,c){
   if(!mid)return
   B(x,y+.062,z,w,1.047,d,c)
   B(x,y+.571,z,w+.14,.123,d+.14,c)
   B(x,y+.643,z,w-.233,.12,d-.23,0x424e32)
   if(!near)return
   const mat=cache.sprig||=new T.MeshStandardMaterial({alphaTest:.42,side:T.DoubleSide,map:k.tex(128,128,g=>{
     const rng=k.rng(135351)
     for(let j=0;j<720;j++){
       let a=rng()*PI*2,h=58*Math.sqrt(rng()),x=64+h*sin(a),v=64+h*cos(a)
       g.fillStyle='hsl('+(74+29*rng())+',40%,'+(14+23*rng()+.15*(128-v))+'%)'
       g.beginPath();g.ellipse(x,v,3.76,2,a,0,PI*2);g.fill()
     }
   })})
   const mesh=new T.PlaneGeometry(.92,.854)
   for(let i=0;i<w*d*5;i++){
     const X=x+(r()-.5)*(w-.553),Z=z+(r()-.5)*(d-.553),Y=y+.728+r()*.193
     for(let n=0;n<3;n++)k.add(mesh,mat,M.makeRotationFromEuler(new T.Euler(r()-.5,r()*PI,r()-.5)).setPosition(X,Y,Z))
   }
 }
 function cafe(x,y,z,paint=bronze){
   R(x,y,z,x,y+.732,z,.036,paint)
   R(x,y+.722,z,x,y+.78,z,.48,pale,14)
   R(x,y,z,x,y+.066,z,.323,black)
   for(let a of S){
     B(x+a*.814,y+.459,z,.419,.064,.433,paint)
     B(x+a*1.012,y+.682,z,.05,.451,.425,paint)
     for(let f of S)for(let t of S)B(x+a*.814+f*.173,y+.232,z+t*.173,.034,.456,.034,black)
   }
 }
 return {B,G,P,R,F,T,M,k,r,word,skin,volume,near,mid,cache,glow,grade,foot,walkFace,cap,body,front,hood,hedge,cafe}
}

// The setbacks are eccentric ellipses. Sample equal distances to give a
// constant pitch across both the narrow tips and broad sides of the slab.
function sample(rx,rz,n,offset=0){
 const out=[],steps=2048,d=[],q=PI*2/steps
 let l=0
 for(let i=0;i<steps;i++)d.push(l+=q*hypot(rx*cos(q*(i+.5)),rz*sin(q*(i+.5))))
 let j=0
 for(let i=0;i<n;i++){
   let s=l*(i+offset)/n
   while(d[j]<s)j++
   let a=(j+(s-(d[j-1]||0))/(d[j]-(d[j-1]||0)))*q
   out.push([rx*sin(a),rz*cos(a)])
 }
 return out
}
const lipstickColumns=sample(14.32,28.181,28,.5),lipLobby=oval(.37,0,10.972,24.481,60)
const lipBeds=[[-8.51,-26.32,7.112,1.921],[-8.755,26.734,6.751,1.731],[9.871,27.912,5.386,1.121]]
const annex=[[15.111,1.223],[33.791,1.112],[33.721,-28.764],[13.768,-28.767],[13.762,-18.61],[11.972,-18.135],[13.557,-12.679],[14.861,-6.984]]
function lipGrade(x,z){return .169-.0049*z}
const lipWalls=[lipLobby,annex,...lipstickColumns.map(([x,z])=>rect(x,z,1.096,1.096)),...lipBeds.map(e=>rect(...e))]
function lipstick({B,G,P,R,F,T,M,k,r,near,mid,cache,glow,grade,walkFace,cap,body,front,hedge,cafe,word}){
 const photo=cache.ribbon||=new T.MeshStandardMaterial({roughness:.267,metalness:.195,map:(()=>{
   const t=k.tex(256,512,c=>{
     const seed=k.rng(88553)
     for(let i=0;i<8;i++)for(let j=0;j<4;j++){
       const x=i*32,y=j*128
       const fill=(u,v,w,h,color)=>{c.fillStyle=color;c.fillRect(x+u,y+v,w,h)}
       fill(0,0,32,128,'#814038')
       fill(0,0,32,14,'#984d42');fill(0,111,32,17,'#8d3f37')
       for(let f of [13,26,99,111]){
         fill(0,f,32,3,'#6e6a67');fill(0,f,32,1.31,'#e6d5bb')
       }
       fill(0,29,32,69,'#1a1718')
       const g=c.createLinearGradient(0,y+30,0,y+95)
       g.addColorStop(0,seed()<.1?'#b49471':'#604946')
       g.addColorStop(.321,'#483b38');g.addColorStop(1,'#282a2c')
       fill(1,30,30,65,g)
       if(seed()<.55)fill(1,30,30,seed()**2*63,'#897366')
       fill(0,0,1,128,'#170f156c')
     }
   });t.wrapS=t.wrapT=T.RepeatWrapping;return t
 })()})
 if(!photo.userData.ready){
   photo.userData.ready=true
   photo.onBeforeCompile=s=>{
     window.CityLocalGlass?.(k,s)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 viewRay=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       vec3 outward=inverseTransformDirection(normal,viewMatrix);
       vec3 site=cameraPosition-viewRay*length(vViewPosition);
       float inc=clamp(dot(viewRay,outward),.04,1.);
       vec2 ray=-vec2(dot(viewRay,vec3(outward.z,0.,-outward.x)),viewRay.y)/inc;
       vec3 sky=mix(vec3(.652,.76,.831),vec3(.134,.271,.52),clamp(-viewRay.y*1.7,0.,1.));
       vec3 view=mix(vec3(.127,.133,.127),sky,smoothstep(14.,85.,site.y+ray.y*34.));
       #ifdef CITY_LOCAL_GLASS
         view=mirrorVista(site,outward,ray,view,sky,.92);
       #endif
       float clear=1.-smoothstep(.21,.28,abs(fract(vMapUv.y*4.)-.5));
       outgoingLight+=view*(.045+clear*(.149+.36*pow(1.-inc,2.7)))*vec3(.97,.863,.824);
       #include <opaque_fragment>`)
   }
   photo.customProgramCacheKey=()=>'Lipstick53'
 }
 const g=new T.PlaneGeometry(),uv=g.attributes.uv
 let levels=[[0,0,15.032,28.96,8.571,74.08,17,176],[1.618,.355,13.482,27.763,74.08,105.185,8,168],[3.04,.02,12.083,26.061,105.185,136.43,8,152]]
 for(let [X,Z,rx,rz,lo,hi,n,m] of levels){
   const steps=near?m:mid?64:24
   const p=sample(rx,rz,steps).map(([x,z])=>[x+X,z+Z])
   walkFace(p,(W,i)=>{
     for(let j=0;j<4;j++)uv.setXY(j,(i+(j%2))*m/(8*steps),j>1?0:n/4)
     k.add(g,photo,M.makeScale(W+.004,hi-lo,1).setPosition(0,(lo+hi)/2,0))
     if(near||mid&&lo===8.571){
       B(0,lo+.104,.034,W+.017,.25,.146,granite)
       B(0,hi-.041,.023,W+.019,.113,.108,chrome)
     }
   })
   cap(p,hi,0x70413a)
   if(lo===8.571)cap(p,lo,0xbda490,true)
 }
 const crown=oval(2.866,.18,8.077,19.876,mid?48:16)
 body(crown,136.43,143.382,granite,0x823c38)
 if(near){
   walkFace(crown,w=>{
     for(let i=0;i<6;i++)B(0,137.07+1.035*i,.042,w+.067,.058,.104,brass)
   })
 }
 body(annex,6.42,38.696,'black',granite,1.484,3.601)
 walkFace(annex,(w,i)=>{
   if(i===1||i>=4||!mid)B(0,2.873,-.094,w,7.237,.2,brown)
   else front(w,6.449,black,i===2?'E A S T   5 4':undefined,i===2,2)
 })
 if(!mid){
   body(oval(.37,0,10.972,24.481,16),-1,8.571,glass)
   return
 }
 const stoneMat=cache.speckle||=new T.MeshStandardMaterial({roughness:.34,metalness:.16,map:(()=>{
   const grain=k.tex(256,256,c=>{
     c.fillStyle='#994e46';c.fillRect(0,0,256,256)
     for(let i=0;i<8600;i++){
       c.fillStyle=i%4?'#28181755':'#ffcfb987'
       c.fillRect(256*r(),256*r(),r()*2.775,r()*2.678)
     }
   })
   grain.wrapS=grain.wrapT=T.RepeatWrapping
   return grain
 })()})
 for(let [x,z] of lipstickColumns){
   R(x,-.551,z,x,8.566,z,.556,stoneMat,near?14:7)
   if(!near)continue
   R(x,.078,z,x,.318,z,.623,black,14)
   for(let y of [.314,2.123,4.16,6.281,6.634,6.987,7.34,7.693,8.046,8.4])R(x,y,z,x,y+.061,z,.569,chrome,14)
   for(let y of [6.668,7.372,8.077])R(x,y,z,x,y+.235,z,.571,0xad6855,14)
 }
 for(let [x,z,w,d] of lipBeds)hedge(x,z,w,d,grade(x,z),stoneMat)
 const glaze=cache.lipLobby||=new T.MeshStandardMaterial({color:0x8ca9b6,metalness:.135,roughness:.231,transparent:true,opacity:.243,depthWrite:false})
 walkFace(lipLobby,(w,i)=>{
   if(i>=43&&i<47)return
   P(0,3.881,0,w,9.304,near?glaze:glass)
   B(-w/2,3.968,.017,.067,9.211,.117,black)
   for(let y of [3.166,5.371,7.672])B(0,y,.036,w+.02,.067,.106,steel)
   if(near){
     B(0,8.1,.042,w+.021,.202,.158,bronze)
     B(0,8.027,.141,w,.036,.086,glow)
     B(0,8.53,1.187,.267,.094,.292,glow)
   }
 })
 const span=-lipLobby[43][1]+lipLobby[47][1]
 G(-10.375,0,0,-Q,()=>{
   const width=abs(span)
   for(let i=-1;i<=1;i++){
     const x=i*2.832
     B(x,3.225,.054,2.753,.272,1.082,bronze)
     for(let s of S){
       B(x+1.227*s,1.425,.006,.132,3.404,.873,black)
       B(x+.566*s,1.513,.079,1.127,3.167,.055,near?glaze:glass)
       B(x+.079*s,1.371,.248,.033,.861,.037,brass)
       B(x+.044*s,1.583,.109,.043,3.119,.038,black)
       B(x+.623*s,.388,.086,1.218,.167,.133,bronze)
     }
   }
   for(let i=-2;i<=2;i++)B(i*1.956,5.942,.043,.082,5.124,.139,steel)
   B(0,5.947,.011,width,5.219,.041,near?glaze:glass)
   B(0,3.771,.632,9.851,.606,1.751,black)
   word('885    T H I R D   A V E N U E',0,3.811,1.53,5.893,.36)
   if(near)for(let i=-5;i<=5;i++)B(i*.857,3.427,.774,.261,.045,.272,glow)
 })
 if(!near)return
 const apron=oval(.1,0,15.431,29.473,80)
 walkFace(apron,(w,i)=>{const y=lipGrade(...apron[i]);B(0,y-.47,-.056,w+.014,.931,.099,0xa6a096)})
 const surface=new T.ShapeGeometry(new T.Shape(apron.map(([x,z])=>new T.Vector2(x,-z))))
 k.add(surface,0xa6a096,M.makeRotationX(-Q-.0049).setPosition(0,.169,0))
 for(let [x,z] of apron){
   const y=lipGrade(x,z)
   R(x*.712,lipGrade(x*.712,z*.84)+.009,z*.84,x,y+.009,z,.014,stone,4)
 }
 cap(lipLobby,.306,pale)
 // A room behind the glazed perimeter, including service core, seating,
 // walnut fins, café counter and an uplighted stone reception desk.
 B(5.11,4.325,0,8.578,8.457,28.818,buff)
 B(-.107,4.19,0,1.774,8.312,10.112,stone)
 B(-1.264,4.119,0,.761,8.017,9.736,pale)
 for(let s of S){
   B(-1.036,4.253,s*2.814,.247,8.109,3.624,bronze)
   for(let j=-13;j<=13;j++)B(-1.761,4.078,s*2.794+j*.125,.125,7.753,.068,0x906445)
   for(let j=0;j<5;j++)B(.318,4.241,s*(6.021+j*1.65),.983,8.339,1.422,brass)
 }
 B(-3.916,.914,0,1.352,1.411,7.551,pale)
 B(-4.636,.424,0,.113,.088,7.371,glow)
 B(-3.931,1.596,0,1.541,.111,7.7,buff)
 for(let s of S){
   B(-3.92,1.805,s*1.725,.091,.418,.751,black)
   for(let j=0;j<3;j++)cafe(-4.621,.196,s*(7.08+j*3.448),0x60412f)
   B(-.027,1.251,s*17.561,8.221,2.103,1.472,brown)
   B(-.03,2.306,s*17.561,8.477,.118,1.623,stone)
 }
 for(let j=-8;j<=8;j++){
   B(-3.651,8.039,j*2.191,5.442,.183,.087,glow)
   if(j%2===0){
     R(-5.27,4.72,j*2.191,-5.27,8.51,j*2.191,.013,bronze)
     F(-5.27,4.682,j*2.191,.31,.316,.317,glow)
   }
 }
}
mark('lipstick',[1038549,1085111],-73.96884529143,40.75789808673,67,58,143.4,lipstick,{walls:lipWalls,walk(x,z){if(((x-.1)/15.43)**2+(z/29.47)**2<1)return lipGrade(x,z)}})

// The south-east corner plaza and diagonal covered pedestrian space.
// Leave an open 8.4 m wide path under the office floors, 52nd to 53rd.
const cutX=z=>-.613-z*.54,passageY=t=>.132+.0086*t,passageSlope=-atan2(.0086,1)
const north=-29.15,south=29.037
const westWall=[[cutX(north)-4.82,north],[2.36,north],[-1.083,-25.722],[-1.09,-13.65],[-11.382,-3.068],[-23.957,-3.1],[-27.184,.203],[-27.231,24.929],[-23.151,south],[cutX(south)-4.82,south]]
const eastWall=[[cutX(south)+4.82,south],[20.875,south],[20.917,-1.832],[25.87,-6.937],[25.882,-7.931],[27.217,-7.92],[27.269,north],[cutX(north)+4.82,north]]
const podium=westWall.slice(1,-1).concat(eastWall.slice(1,-1))
const blackTower=westWall.slice(1,-1).concat([[9.85,south],[20.894,18.041],[20.917,-1.832],[25.87,-6.937],[25.87,-17.593],[14.32,north]])
const roofTower=[[9.01,-13.68],[-12.46,7.13],[-12.48,17.8],[-8.39,21.66],[7.48,21.73],[11.43,17.8],[11.48,.77],[17.62,-5.17],[17.17,-9.16],[12.77,-13.68]]
const plotBeds=[[-23.7,-18.993,4.84,3.18],[-12.344,-24.33,6.809,1.92],[-22.61,-7.42,7.57,1.84]]
function atrium({B,G,P,R,F,T,M,k,near,mid,body,skin,word,walkFace,front,hood,hedge,grade,cap,glow,cafe}){
 const iron=0x293035,edge=0x434945
 body(podium,13.16,18.763,'black',iron,2.981)
 body(blackTower,18.767,106.763,'black',iron,2.983,4.162)
 body(blackTower,106.767,112.89,0x434546,edge)
 body(roofTower,112.891,119.495,0x454847,edge)
 if(!mid){
   body(podium,-1.11,13.215,glass)
   return
 }
 cap(podium,13.154,0xb6b3a8,true)
 walkFace(roofTower,w=>{
   if(near)for(let j=0;j<21;j++)B(0,113.115+j*.279,.043,w,.098,.159,black)
 })
 for(let p of [westWall,eastWall])walkFace(p,(w,i)=>{
   const inner=i===p.length-1
   if(inner){
     front(w,5.321,iron)
     B(0,9.277,-.118,w,7.813,.253,0x384449)
     B(0,5.772,.435,w,.496,1.151,stone)
     B(0,6.754,.901,w,.072,.063,steel)
     for(let j=-8;j<=8;j++){
       B(j*3.843,9.699,.03,.136,6.924,.192,iron)
       B(j*3.843,6.443,.901,.088,.847,.088,steel)
       if(near)B(j*3.843,5.455,.502,.72,.069,.292,glow)
     }
     return
   }
   if(w<1){B(0,6.134,0,w,14.469,.143,iron);return}
   let main=p===westWall&&i===3
   front(w,5.918,iron,main?'875   THIRD   AVENUE':undefined,main)
   P(0,9.54,0,w,7.29,skin('black'))
   B(0,5.915,.106,w,.241,.368,iron)
   if(main)hood(11.262,4.578,2.318,iron)
   for(let j=0,n=round(w/4.64);j<n;j++)B(w*(j/n-.5),6.286,.131,.232,14.17,.338,edge)
 })
 for(let s of S){
   let z=s<0?north:south,x=cutX(z)
   G(x,0,z,s>0?0:PI,()=>{
     B(0,4.921,.537,10.661,.724,1.931,iron)
     word('875   T H I R D   A V E N U E',0,4.967,1.514,6.56,.412)
     P(0,9.264,0,9.737,7.874,skin('black'))
     for(let j=-2;j<=2;j++)B(j*1.862,9.145,.124,.117,7.937,.192,black)
     if(near)for(let j=-3;j<=3;j++)B(j*1.343,4.524,.893,.166,.051,.36,glow)
   })
 }
 for(let [x,z,w,d] of plotBeds)hedge(x,z,w,d,grade(x,z),0x6c7471)
 if(!near)return
 const D=hypot(.54,1),len=(south-north)*D
 G(-.613,0,0,-atan2(.54,1),()=>{
   const e=4.24,surface=new T.ShapeGeometry(new T.Shape([[-e,south*D+.54*e],[e,south*D-.54*e],[e,north*D-.54*e],[-e,north*D+.54*e]].map(([x,z])=>new T.Vector2(x,-z))))
   k.add(surface,0xb1ab9d,M.makeRotationX(-Q+passageSlope).setPosition(0,.132,0))
   for(let t of [north,south])B(0,passageY(t*D)-.361,t*D,9.648,.668,.081,0xa39680,atan2(.54,1))
   for(let j=-19;j<=19;j++)B(0,passageY(j*1.556)+.004,j*1.556,8.477,.013,.022,0x787269,0,passageSlope)
   for(let j=-2;j<=2;j++)B(j*1.611,passageY(-j*.87)+.005,-j*.87,.022,.012,len-.311,0x787269,0,passageSlope)
   for(let j=-9;j<=9;j++)for(let s of S){
     B(s*2.025,13.079,j*3.382,1.351,.141,.917,glow)
     B(s*2.844,11.534,j*3.382,.081,3.168,.104,chrome)
     F(s*2.844,10.031,j*3.382,.271,.291,.271,glow)
   }
   for(let s of S)for(let j=0;j<3;j++){
     cafe(-2.518,passageY(s*(16.137+j*3.964)),s*(16.137+j*3.964))
     B(3.061,.248+passageY(s*(17.08+j*4.136)),s*(17.08+j*4.136),.68,.472,3.31,stone)
     B(3.051,.469+passageY(s*(17.08+j*4.136)),s*(17.08+j*4.136),.786,.134,3.454,brown)
   }
   // Escalator pair on the edge of the circulation zone. Keep the central route clear.
   B(2.824,5.795,0,2.82,.338,1.917,stone)
   B(2.824,5.972,0,2.882,.106,2.114,steel)
   for(let j=0;j<2;j++){
     let x=2.128+1.33*j,z=j?6.51:-6.51,s=j?-1:1
     for(let t of S){
       B(x+t*.582,3.213,z,.145,.856,13.1,0x9d342b,0,-s*.473)
       B(x+t*.582,3.672,z,.159,.069,13.136,black,0,-s*.473)
       B(x+t*.582,2.473,z,.109,.629,13.172,steel,0,-s*.473)
     }
     for(let n=0;n<31;n++){
       B(x,.034+n*.191,z+s*(n-15)*.372,1.163,.249,.392,edge)
       B(x,.167+n*.191,z+s*((n-15)*.372-.161),1.152,.031,.035,steel)
     }
   }
   for(let j=-2;j<=2;j++){
     B(-2.743,.578,j*2.73,1.274,1.022,2.72,bronze)
     B(-2.743,1.121,j*2.73,1.496,.139,2.733,buff)
     B(-3.69,2.579,j*2.73,.285,1.361,2.515,black)
     R(-2.631,1.21,j*2.73,-2.631,1.447,j*2.73,.15,pale)
   }
   B(-2.743,3.954,0,1.93,.593,13.804,black)
   for(let a of S){
     B(-3.647,2.041,6.632*a,.149,4.283,.243,bronze)
     B(-1.956,2.041,6.632*a,.087,4.283,.122,bronze)
   }
   for(let i=-6;i<=6;i++)B(-2.452,3.624,i*.969,.43,.105,.139,glow)
   G(-1.739,0,0,Q,()=>word('C O F F E E    •    8 7 5',0,3.95,.018,4.446,.366))
 })
}
function passageRect(x,z,w,d){
 const c=1/hypot(1,.54)
 return rect(x,z,w,d).map(([u,v])=>[-.613+c*(u-.54*v),c*(v+.54*u)])
}
mark('third875',1038517,-73.96917279922,40.75721394518,55,59,119.5,atrium,{
 walls:[westWall,eastWall,...plotBeds.map(p=>rect(...p)),passageRect(2.8,0,2.69,24.5),passageRect(-2.86,0,1.863,13.794)],
 walk(x,z){if(z>=north&&z<=south&&abs(x-cutX(z))<4.81)return passageY((z-.54*(x+.613))/hypot(1,.54))}
})

// 599 Lexington. The three receding cuts describe a rotated square,
// a broad glass entrance opposite Citicorp and a triangular transit pavilion.
const ground599=[[-7.6,-25.09],[-32.78,.78],[-32.89,24.7],[32.55,25.09],[32.57,22.3],[26.16,22.25],[26.22,12.71],[32.65,12.74],[32.89,-24.86]]
const subway599=[[-31.462,-23.289],[-31.421,-10.736],[-19.169,-23.264]]
function lex({B,G,P,R,F,near,mid,k,T,M,glow,cache,word,front,walkFace,body,cap,skin,cafe,hedge,hood}){
 const ice=0x849994
 const m=cache.ice||=skin('crystal').clone()
 const base=skin('crystal')
 m.color.set(0xb6d9c9);m.onBeforeCompile=base.onBeforeCompile;m.customProgramCacheKey=base.customProgramCacheKey
 body(ground599,15.162,26.811,m,ice,1.648)
 body([[-32.782,.78],[-32.851,24.651],[16.66,24.994],[17.054,-24.907],[-7.603,-25.089]],26.823,30.663,m,ice)
 body([[-32.52,.54],[-8.6,24.86],[16.66,25],[17.2,.2],[17.01,-24.93],[-7.6,-25.09]],30.676,133.586,m,ice,1.642,3.657)
 body([[-8.54,-24.09],[-8.86,24.57],[-8.6,24.86],[16.66,25],[17.2,.2],[17.01,-24.93],[-7.6,-25.09]],133.59,167.67,m,ice,1.642)
 body([[-8.54,-24.09],[-8.86,24.57],[-7.45,24.86],[17.2,.2],[-7.6,-25.09]],167.678,198.464,m,ice,1.643)
 B(3.524,200.147,-.218,6.291,3.668,9.437,ice)
 if(!mid){body(ground599,-1.231,15.161,glass);return}
 cap(ground599,15.161,chrome,true)
 walkFace(ground599,(w,i)=>{
   if(i===0){
     if(!near){front(w,15.127,chrome,'599   L E X I N G T O N',true);return}
     const lobbyGlass=cache.entranceGlass||=new T.MeshStandardMaterial({roughness:.248,transparent:true,opacity:.134,depthWrite:false,color:0x7e9a98})
     B(0,-.276,-5.12,w,.832,10.401,0xa9a397)
     B(0,7.59,-10.496,w,15.116,.269,0x9c9383)
     for(let s of S)B(s*(w/2-.134),7.287,-5.231,.251,15.793,10.427,ice)
     // Original abstract relief, warm-edged baffles and pendants in the double-height lobby.
     for(let j=0;j<37;j++){
       const x=sin(j*2.44)*11.43,a=sin(j*.516)
       B(x,7.629+cos(j*1.78)*3.06,-10.319+j*.025,6.375,.25+(j%4)*.271,.036,[0xa44934,0x345559,0x255182,0x25292b,0xf8c854,0xdccfab][j%6],0,0,a)
     }
     for(let j=-18;j<=18;j++){
       B(j*.93,14.5,-4.94,.075,1.071,9.453,steel)
       B(j*.93,13.907,-4.94,.057,.068,8.97,glow)
     }
     for(let j=-7;j<=7;j++){
       B(j*2.27,7.412,.036,.064,15.721,.243,steel)
       R(j*2.276,9.651,-2.762,j*2.276,14.328,-2.762,.031,steel)
       R(j*2.276,8.781,-2.762,j*2.276,9.744,-2.762,.234,glow,9)
     }
     for(let j=1;j<=4;j++)B(0,j*3.329,.061,w,.041,.139,steel)
     P(0,7.431,0,w,15.54,lobbyGlass)
     B(0,1.367,-6.05,10.131,1.31,1.421,buff)
     B(0,2.072,-6.016,10.514,.115,1.711,pale)
     for(let j=-1;j<=1;j++){
       let x=j*3.466
       B(x,3.693,.215,3.366,.488,1.226,chrome)
       for(let s of S){
         B(x+s*1.526,1.695,.18,.116,3.841,1.114,ice)
         B(x+s*.228,1.65,.269,.033,.873,.048,chrome)
       }
     }
     hood(12.655,4.37,2.617,steel)
     B(0,4.838,2.56,12.73,.769,.128,black)
     word('599   L E X I N G T O N',0,4.849,2.648,8.771,.447)
     return
   }
   if(w<3){B(0,6.172,0,w,18.177,.125,ice);return}
   const n=ceil(w/11)
   for(let j=0;j<n;j++)G((j+.5)*w/n-w/2,0,0,0,()=>{
     front(w/n,5.486,ice,undefined,i===1||j===1)
     B(w/(2*n)-.225,2.079,.086,.453,7.066,.48,ice)
     B(0,5.431,.087,w/n,.321,.441,ice)
   })
   P(0,10.36,0,w,9.718,m)
 })
 walkFace(subway599,(w,i)=>{
   B(0,.736,.074,w,.861,.332,teal)
   B(0,1.179,.211,w,.113,.532,black)
   B(0,2.47,0,w,2.478,.116,glass)
   B(0,3.742,0,w,.244,.372,teal)
   for(let j=0;j<8;j++)B(w*(j/8-.5),2.467,.092,.081,2.399,.173,ice)
   if(!i){
     B(0,2.827,.293,5.86,.623,.236,black)
     word('Lexington Av / 53 St',0,2.843,.425,4.651,.38)
   }
 })
 cap(subway599,3.876,0x5b7d7b)
 if(near)for(let j=-2;j<=2;j++)cafe(j*3.107,.08,26.938)
}
mark('lex599',1036467,-73.97073212081,40.75786292935,66,51,202.2,lex,{walls:[ground599,subway599]})

// West corners of Third Avenue, each with a different setback series.
const officePlans={
 third880:[
   [21.9,rect(0,0,28.34,29.42)],
   [38.8,rect(0,-3.708,28.34,22.148)],
   [45.7,rect(-1.488,-3.69,25.506,22.134)],
   [55.6,rect(-3.397,-3.69,21.661,22.134)],
   [63.31,rect(-4.828,-4.719,18.843,20.165)],
   [69.293,rect(-10.41,-5.03,7.662,14.457)]
 ],
 third900:[
   [118.4,[[-8.81,-5.72],[-16.2,-5.734],[-16.3,21.06],[16.055,21.362],[16.292,-21.152],[-8.731,-21.32]]],
   [133.3,[[-6.81,-5.79],[-16.24,-5.83],[-16.31,21.041],[16.077,21.32],[16.287,-5.684],[14.639,-5.731],[14.72,-18.482],[-6.654,-18.605]]],
   [140.8,rect(-.036,7.677,32.46,27.051)],
   [144.9,rect(-.036,7.677,32.43,27.021)],
   [148.1,rect(-9.952,2.324,2.492,7.024)]
 ],
 third866:[
   [25.6,[[-9.273,30.011],[21.022,30.264],[21.53,-29.963],[-21.3,-30.31],[-21.45,-6.364],[-8.954,-6.20]]],
   [43.9,[[16.99,-23.81],[-21.46,-24],[-21.56,-6.34],[-8.98,-6.25],[-9.26,24.39],[16.76,24.5]]],
   [112.4,[[12.4,-18],[-21.51,-18.3],[-21.56,-6.34],[-8.98,-6.25],[-9.2,18.43],[12.08,18.59]]],
   [121.4,[[12.4,-18],[-21.51,-18.3],[-21.56,-6.34],[-8.98,-6.25],[-9.2,18.43],[12.08,18.59]]]
 ]
}
function office(key,entry,style,col,lo,rib,pitch){
 return ({B,G,P,R,F,k,T,M,near,mid,walkFace,body,front,hood,word,hedge,skin,glow,foot,cap})=>{
   const plan=officePlans[key],pad=plan[0][1],title=key.slice(-3)+'    T H I R D    A V E N U E'
   const alum=key==='third880',dark=key==='third900'
   function curtain(p,y,h){
     // Thin lips in front of each gasket, aligned with whole window units.
     // 880's cut-back silver cladding turns each corner at full depth.
     const mat=skin(style),[du,dv]=mat.userData.towerPitch
     const H=h-y,N=max(1,round(H/pitch)),rise=H/N
     walkFace(p,w=>{
       const n=max(1,round(w/du)),g=new T.PlaneGeometry(w,H),uv=g.attributes.uv
       for(let t=0;t<4;t++)uv.setXY(t,uv.getX(t)*du*n,uv.getY(t)*dv*N)
       k.add(g,mat,M.makeTranslation(0,(y+h)*.5,0))
       if(!mid||w<.31)return
       const cladding=alum?0xabaeab:0x454548
       if(alum){
          const width=min(w*.258,.763)
          for(let s of S)B(s*(w-width)*.5,(y+h)*.5,.056,width,H,.149,cladding)
          for(let i=0;i<=N;i++){
             const band=i===0||i===N?.231:.462
             const z=y+rise*(i+(i===0?.1155:i===N?-.1155:0))
             P(0,z,.051,w,rise*band,cladding)
             if(near){
                P(0,z-rise*band*.393,.069,w,.046,0x747d7e)
                P(0,z-rise*band*.371,.077,w,.032,0xcdd4d4)
             }
          }
          if(near)for(let i=1;i<n;i++){
             const x=w*(i/n-.5)
             P(x,(y+h)*.5,.085,i%4===0?.438:.105,H,cladding)
             P(x-.049,(y+h)*.5,.097,.023,H,0x74797c)
          }
       }else{
          for(let i=1;i<n;i++)if(near||i%3===0){
             const x=w*(i/n-.5)
             B(x,(y+h)*.5,.096,.128,H,.217,cladding)
             if(near)P(x,(y+h)*.5,.216,.044,H,0x928888)
          }
          for(let i=1;i<N;i++)P(0,y+i*rise,.041,w,.144,0x736862)
          if(H>75){
             P(0,h-2.17,.064,w,4.326,0x212326)
             if(near)for(let j=0;j<13;j++)P(0,h-.291-j*.317,.078,w,.081,cladding)
          }
       }
       B(0,h-.102,.13,w+.018,.224,.286,cladding)
     })
     cap(p,h,roof)
   }
   let y=lo
   for(let j=0;j<plan.length;j++){
     let [h,p]=plan[j],pent=j===plan.length-1
     if(!pent&&(alum||dark))curtain(p,y,h)
     else body(p,y,h,pent?roof:style,col,pent?0:rib,pitch)
     if(near&&pent)walkFace(p,w=>{
       for(let k=0;k<(h-y)/.379;k++)B(0,y+.127+k*.379,.059,w,.109,.168,col)
     })
     y=h+.001
   }
   if(!mid){body(pad,-1,lo,glass);return}
   cap(pad,lo,pale,true)
   walkFace(pad,(w,i)=>{
     const main=i===entry,n=max(1,round(w/8.639))
     if(w<3.02){B(0,2.979,.052,w,10.496,.145,col);return}
     for(let j=0;j<n;j++){
       G((j+.5)*w/n-w/2,0,0,0,()=>{
         const door=main&&j===Math.floor(n/2)
         front(w/n,lo,col,undefined,door||!main&&j===1,key==='third866'?2:1)
         B(-w/(2*n),lo*.5-.616,.161,.516,lo+1.528,.539,col)
         if(!near)return
         B(-w/(2*n),lo*.5-.419,.445,.352,lo+.861,.071,key==='third866'?bronze:steel)
         const l=foot(-w/(2*n))
         B(-w/(2*n),l+.756,.482,.182,1.529,.154,black)
         B(-w/(2*n),l+1.473,.554,.152,.164,.127,glow)
       })
     }
     if(main){
       const x=n%2?0:w/(2*n)
       G(x,foot(x),.021,0,()=>{
         const H=key==='third866'?3.889:4.521,W=min(14.984,w*.661)
         if(alum){
           // Double-storey metal portal. Keep the clear door between the slabs.
           const h=lo-foot(0)
           for(let s of S){
              B(s*2.874,(h-.389)/2,.526,1.166,h+.437,1.064,steel)
              P(s*2.874,h*.448,1.074,1.118,h*.853,chrome)
              if(near)for(let j=1;j<=4;j++)P(s*2.874,h*j/5,1.082,1.153,.038,steel)
              if(near)R(s*.552,.19,.425,s*.552,3.279,.425,.035,chrome,5)
           }
           B(0,h-.312,.558,6.917,.631,1.129,steel)
           B(0,h-.526,.792,4.568,.269,.632,glow)
           word('880',2.867,h*.683,1.111,.849,.506)
           return
         }
         hood(W,H,3.177,col)
         B(0,H+.366,3.131,W,.659,.214,black)
         word(title,0,H+.398,3.262,min(W*.8,8.334),.416)
         if(near&&dark)for(let s of S){
           B(s*3.162,2.189,.277,.863,4.743,.759,black)
           P(s*3.162,2.264,.674,.578,4.306,0x575051)
           for(let i=0;i<3;i++)B(s*3.162,.459+i*1.674,.671,.866,.037,.09,bronze)
         }
         if(near)for(let t of S){
           B(t*(W/2-.363),1.987,2.796,.163,4.118,.153,col)
           for(let j=0;j<3;j++){
             const x=t*(W/2-1.209*j-.716)
             R(x,-.421,3.492,x,.823,3.492,.093,steel)
             R(x,.755,3.492,x,.795,3.492,.096,black)
           }
         }
       })
     }
   })
   if(near&&key==='third880')for(let i=-2;i<=2;i++)hedge(i*4.642,12.723,3.896,1.123,21.908,stone)
 }
}
mark('third880',1036473,-73.96956201133,40.75802678828,29,30,69.3,office('third880',1,'steel',steel,7.518,1.524,3.476))
mark('third900',1081162,-73.96910891941,40.75875158813,33,43,148.1,office('third900',3,'black',0x555453,7.189,1.54,4.201))
mark('third866',1036469,-73.97000520846,40.75755772037,43,61,121.4,office('third866',1,'black',bronze,6.072,2.975,4.165))

// 100 East 53rd. Each main face is pleated, with a narrow edge reflecting
// the adjacent street back at a different angle than the main pane.
function fiftyThree({B,G,R,P,F,k,T,M,skin,volume,mid,near,walkFace,cap,front,foot,hedge,word,glow,cache}){
 const frost=0xd2dada,white=0xe9e9e0,w=33.031,d=30.04
 const base=rect(0,0,w,d),shaft=rect(5.546,0,21.97,30.041)
 volume(0,0,w,d,8.539,34.236,'crystal',frost)
 cap(shaft,216.746,0xbac2c1)
 let screen=cache.pleat||=skin('plate').clone()
 screen.color.set(0xccdce1);screen.onBeforeCompile=skin('plate').onBeforeCompile;screen.customProgramCacheKey=skin('plate').customProgramCacheKey
 // Continue glass texture coordinates around the pleats. Resetting to
 // zero on every blade repeats a single window stack for the entire face.
 const pleat=new T.PlaneGeometry(),uv=pleat.attributes.uv
 const sy=4.69*54,dy=216.746-34.236
 walkFace(shaft,(W,f)=>{
   const n=round(W/2.438),s=W/n
   const p=[]
   for(let j=0;j<=n;j++){
     const x=j*s-W*.5
     p.push([x,.011])
     if(j<n)p.push([x+s*.781,.29])
   }
   for(let j=1;j<p.length;j++){
     let [x,z]=p[j-1],[X,Z]=p[j]
     const a=(f*3+(x+W*.5)/s)*2.34,b=(f*3+(X+W*.5)/s)*2.34
     uv.setXY(0,a,sy);uv.setXY(1,b,sy);uv.setXY(2,a,0);uv.setXY(3,b,0)
     M.makeRotationY(atan2(z-Z,X-x)).scale(new T.Vector3(hypot(x-X,z-Z),dy,1))
     k.add(pleat,screen,M.setPosition((x+X)/2,34.236+dy/2,(z+Z)/2))
     if(mid)B(x,125.47,z,.093,182.516,.117,frost)
   }
   B(0,216.022,.134,W+.32,1.52,.408,white)
   if(mid)for(let j=0;j<54;j++)B(0,34.239+j*dy/54,.156,W+.064,.156,.368,frost)
 })
 pleat.dispose()
 B(-5.623,124.924,-9.732,.568,182.197,10.208,frost)
 B(3.491,218.161,-3.221,12.474,2.914,16.65,steel)
 if(!mid){bodyBase();return}
 walkFace(base,(W,i)=>{
   let entry=i===2
   if(i===3){B(0,3.384,0,W,10.337,.138,stone);return}
   G(0,0,.074,0,()=>front(W,8.572,chrome,undefined,entry,2))
   B(0,7.829,.248,W,.974,.463,white)
   if(entry){
     // A projecting black rectangle with twelve luminous ceiling panels.
     // The curtain is almost flush with the sidewalk on either side.
     const y=foot(0),H=y+3.57,D=2.332
     B(0,H+.172,D*.5,5.36,.44,D,black)
     B(0,H-.066,D*.5,5.122,.059,D-.142,glow)
     B(0,H+.166,D+.063,5.39,.477,.155,black)
     word('100   E A S T   5 3',0,H+.161,D+.148,2.659,.306)
     if(near){
       for(let j=-1;j<=1;j++)B(j*1.299,H-.114,D*.5,.061,.052,D,black)
       for(let s of S){
         B(0,H-.116,D*(.5+s*.157),5.244,.061,.063,black)
         B(2.512*s,y+1.817,.237,.103,3.674,.242,black)
         for(let j=0;j<7;j++)B(s*(2.63+j*.097),y+3.814,.282,.12,8.116,.117,frost,.711)
         hedge(s*1.884,.671,.611,.604,foot(s*1.884)+.044,black)
         for(let j=0;j<5;j++)F(s*1.884,y+.771+j*.189,.671,.354-j*.041,.29,.362-j*.048,0x39523a)
       }
     }
   }
   if(near){
     for(let j=-3;j<=3;j++){
       const x=j*4.22
       if(entry&&!j)continue
       B(x,3.477,.373,.127,8.209,.244,frost)
       B(x,4.274,.519,.059,5.983,.044,glow)
       if(entry&&Math.abs(j)>1){
         for(let t=-14;t<=14;t++)B(x+t*.121,1.778,.261,.051,4.816,.058,0xb7b8ae,.416)
       }
     }
   }
 })
 if(near)for(let j=-3;j<=3;j++)B(-10.599,34.882,j*3.949,7.224,1.349,2.851,0x787f7f)
 function bodyBase(){B(0,3.314,0,w,10.473,d,glass)}
}
mark('fivethree',1090179,-73.97143173524,40.75831195264,33.6,30.5,219.7,fiftyThree)

// Central Synagogue on the southwest corner of 55th at Lexington.
function synagogue({B,G,P,R,F,mid,near,k,T,M,cache,glow}){
 const brownstone=0x945e48,sand=0xd1b585,slate=0x424c55,verdigris=0x41706b
 const stoneTile=near?(cache.masonry||=new T.MeshStandardMaterial({roughness:.814,map:(()=>{
   const map=k.tex(256,256,c=>{
     let rnd=k.rng(652)
     c.fillStyle='#794636';c.fillRect(0,0,256,256)
     for(let i=-1;i<4;i++)for(let j=0;j<8;j++){
       c.fillStyle='hsl('+(16+rnd()*5)+',31%,'+(37+8*rnd())+'%)'
       c.fillRect(i*64+j%2*32,j*32,63,30.67)
     }
     for(let j=0;j<3262;j++){
       c.fillStyle=j%2?'#edbf9b20':'#3a180f24';c.fillRect(rnd()*256,rnd()*256,1.87,1.17)
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(.27);return map
 })()})):brownstone
 function ring(x,y,z,r,d,arc=PI,col=sand){
   const n=near?(r>2?30:16):8
   for(let i=0;i<n;i++){
     let a=(i+.5)*arc/n
     B(x+r*cos(a),y+r*sin(a),z,2*(r+d*.48)*sin(arc/(2*n)),d,.311,i%2&&col===sand?buff:col,0,0,Q+a)
   }
 }
 function disc(x,y,z,r,c){
   k.add(new T.CircleGeometry(r,near?32:12),c,M.makeTranslation(x,y,z))
 }
 function star(x,y,z,r,col){
   for(let j=0;j<6;j++){
     const a=(j+.5)*PI/3
     B(x+cos(a)*r*.5,y+sin(a)*r*.5,z,r*1.727,r*.089,.071,col,0,0,Q+a)
   }
 }
 function lancet(x,y,z,w,h){
   const u=w*.5
   B(x,y+h/2,z,w,h,.14,0x30333b)
   disc(x,y+h,z+.102,u,0x2c3740)
   ring(x,y+h,z+.191,u+.075,.238)
   for(let s of S)B(x+s*(u+.088),y+h/2,z+.192,.241,h,.29,sand)
   B(x,y,z+.199,w+.62,.249,.397,buff)
   if(near){
     for(let j=-1;j<=1;j++)B(x+j*w*.281,y+h/2,z+.143,.064,h,.082,0x946d41)
     for(let j=0;j<7;j++)B(x,y+h*j/7,z+.166,w,.052,.084,bronze)
     star(x,y+h,z+.175,u*.815,gold)
   }
 }
 G(19.939,0,0,Q,()=>{
   B(0,6.937,-19.229,26.11,15.546,38.181,stoneTile)
   B(0,16.722,-19.527,15.483,6.211,37.651,stoneTile)
   B(0,10.384,-.15,17.623,20.388,.621,stoneTile)
   for(let s of S){
     B(s*4.01,21.46,-19.265,8.754,.311,38.144,slate,0,0,-s*.382)
     B(s*10.418,15.267,-19.245,5.989,.343,38.51,slate,0,0,-s*.313)
   }
   for(let j=0;j<12;j++)B(0,20.447+j*.231,-.162,15.728*(1-j/12),.235,.522,stoneTile)
   for(let s of S)G(s*10.718,0,-2.734,0,()=>{
     B(0,9.861,0,6.416,21.848,6.493,stoneTile)
     R(0,20.396,0,0,29.636,0,3.5,brownstone,8)
     if(mid){
       for(let y of [1.397,6.71,9.732,17.431,19.832])B(0,y,0,6.673,.333,6.742,sand)
       for(let y of [21.121,21.664,27.914,28.712,29.362])R(0,y,0,0,y+.253,0,3.636,sand,8)
       for(let j=0;j<8;j++)G(0,0,0,(j+.5)*PI/4,()=>{
         if(near)lancet(0,22.925,3.224,1.032,3.518)
         else B(0,24.839,3.226,1.032,3.954,.072,black)
       })
       G(0,0,3.286,0,()=>{
         lancet(0,2.072,.015,1.851,2.558)
         lancet(0,10.781,.019,2.596,4.486)
         for(let j of S)B(j*2.801,10.241,.121,.352,20.55,.324,sand)
       })
     }
     const profile=[[2.527,29.57],[3.279,30.364],[3.74,31.622],[3.506,32.853],[2.65,34.28],[1.019,35.412],[.146,36.581]]
     k.add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),near?28:12),verdigris,M.identity())
     if(mid)for(let i=0;i<(near?16:8);i++){
       let a=i*(near?PI/8:PI/4)
       for(let j=1;j<profile.length;j++){
         let [r,h]=profile[j-1],[w,y]=profile[j]
         R(r*cos(a),h,r*sin(a),w*cos(a),y,w*sin(a),.047,0x7d997f,4)
       }
       if(near)G(0,0,0,a,()=>star(0,31.551,3.777,.297,gold))
     }
     R(0,36.338,0,0,38.119,0,.068,brass,6)
     F(0,36.656,0,.332,.338,.335,gold)
   })
   if(!mid)return
   disc(0,14.686,.257,4.025,0x272e37)
   for(let r of [1.256,2.722,3.986,4.343])ring(0,14.686,.355,r,.202,PI*2,sand)
   star(0,14.686,.553,3.279,buff)
   star(0,14.686,.638,1.048,gold)
   for(let j=0;j<12;j++){
     let a=j*PI/6
     B(3.349*cos(a),14.686+3.349*sin(a),.462,1.194,.122,.111,pale,0,0,a)
     if(near)disc(3.326*cos(a+PI/12),14.686+3.326*sin(a+PI/12),.484,.391,j%2?0x634257:0x385254)
   }
   for(let i=-1;i<=1;i++)G(i*3.894,0,.298,0,()=>{
     B(0,3.927,0,3.154,4.816,.22,brown)
     disc(0,6.259,.128,1.572,glass)
     ring(0,6.241,.266,1.778,.36)
     ring(0,6.239,.395,1.507,.179,PI,brass)
     for(let s of S){
       R(s*1.749,1.477,.303,s*1.749,6.173,.303,.156,sand)
       B(s*1.73,6.179,.312,.456,.286,.448,buff)
       B(s*.766,3.77,.165,1.342,4.459,.083,0x42291b)
       if(near){
         for(let j=0;j<4;j++)B(s*.764,2.267+j*1.038,.244,1.107,.915,.159,bronze)
         B(s*.107,3.031,.316,.047,.659,.057,brass)
       }
     }
     star(0,6.839,.429,.74,brass)
   })
   for(let i=0;i<7;i++)B(0,.776-i*.158,.91+i*.375,14.81,1.445,.381,i%2?sand:buff)
   for(let s of S){
     let x=s*6.226
     R(x,2.384,.693,x,1.443,3.367,.053,bronze)
     R(x,1.429,.806,x,2.362,.806,.041,bronze)
     R(x,.557,3.346,x,1.448,3.346,.041,bronze)
   }
   for(let y of [8.482,8.919,19.72,20.187])B(0,y,.254,15.16,.291,.38,sand)
   for(let s of S){
     B(s*6.491,12.987,.291,.442,13.567,.442,buff)
     B(s*6.333,5.522,.599,.584,.939,.358,glow)
     G(s*13.095,0,-22.201,s*Q,()=>{
       for(let j=0;j<6;j++){
         let x=(j-2.5)*5.032
         lancet(x,2.385,0,2.561,9.368)
         disc(x,17.693,-5.257,1.016,glass)
         ring(x,17.693,-5.251,1.061,.196,2*PI)
         if(near)for(let f=-2;f<=2;f++)ring(x+f*.992,13.962,.189,.438,.109)
       }
       B(0,7.087,.321,31.39,.333,.376,sand)
       B(0,14.463,.149,31.74,.254,.375,buff)
     })
   }
 })
}
mark('centralSynagogue',1036488,-73.9705672603,40.75959037426,41,30.2,38.1,synagogue,
 {walls:[rect(.601,0,38.498,26.177),rect(17.17,0,6.45,27.862)],
 walk(x,z){if(x>20.24&&x<23.459&&abs(z)<7.39)return 1.499-min(6,max(0,Math.floor((x-20.65)/.375)))*.158}})

})()
