// The Exchange, an interpretation of the 1903 room and modern trading posts.
// The Broad Street connection is a fictional tour route. All quotes are simulated.
;(()=>{
'use strict'
const {sin,cos,abs,min,max,hypot,PI:pi}=Math,tau=pi*2,both=[-1,1]
const floor=10.416,door=-.415,returnX=2.265,base=.151,step=(floor-base)/60,turn=base+step*30
const edge=16.49,bend=7.76,run=(edge-bend)/30,well=11.4,side=1.11,right=3.42
const mid=2.57,wide=33.22,deep=37.5,stations=[-4.04,9.17],rows=[-9.85,-.76,8.36]
const posts=stations.flatMap(x=>rows.map(z=>[x,z]))
const desks=[[-9.36,4.71],[3.11,4.718],[13.12,2.381]]
const stools=posts.map((_,i)=>[2,5,8,11].map(j=>{
  const a=i*.31+j*pi/6
  return [sin(a)*2.809,cos(a)*2.809]
}))
const bronze=0x745332,brass=0xbd9044,gold=0xf7d587,onyx=0x1b1f24,al=0x92999f,graphite=0x343739
const cream=0xedd8ac,limestone=0xd5bea3,marble=0xc5b9a2,slate=0x565456,glass=0x264149,ink=0x091725
let hull=[]
function init(k,b){
 hull=b.poly.map(([X,Z])=>CityGeo.rotate(X-b.x,Z-b.z,-b.ry))
}
function inside(x,z){return abs(x-mid)<wide*.5-.19&&abs(z)<deep*.5-.208}
function upper(x,z,y){return y>floor-.313&&inside(x,z)}
function onStairs(x,z){
 if(z<5.82||z>22.817)return false
 if(z<7.59)return x>door-1.026&&x<right-.14
 if(abs(x-door)<.976)return true
 return z<edge+.164&&abs(x-returnX)<.97
}
// The two lanes run in opposite directions. The return run continues
// across the floor aperture until the last riser, also when descending.
function walk(x,z,eye){
 if(upper(x,z,eye)){
   if(x>side&&x<right&&z>=well&&z<edge)return turn+step*min(30,1+Math.floor((z-bend)/run))
   return floor
 }
 if(!onStairs(x,z))return
 if(z<=bend)return turn
 if(x<.85)return z>=edge?base:base+step*min(30,1+Math.floor((edge-z)/run))
 return turn+step*min(30,1+Math.floor((z-bend)/run))
}
function block(x,z,eye){
 if(abs(x)>22||abs(z)>23)return false
 if(upper(x,z,eye)){
   if(z>=well-.195&&z<edge+.071&&
     (abs(x-side)<.192||abs(x-right)<.192||x>side&&x<right&&z<well+.194))return true
   if(z< -15.211&&abs(x-mid)<5.362)return true
   if(abs(x-mid)>15.997)return true
   if(abs(x-mid)>12.688)for(const [a,r] of desks){
     const t=abs(z-a)/r
     if(t<1+.23/r&&abs(x-mid)>12.688+t*t*1.01)return true
   }
   for(let i=0;i<posts.length;i++){
      const [u,v]=posts[i],dx=x-u,dz=z-v,d=dx*dx+dz*dz
      if(d<2.782**2)return true
      if(d<3.36**2)for(const [a,b] of stools[i])if((dx-a)**2+(dz-b)**2<.493**2)return true
   }
   return false
 }
 if(eye>floor-.313&&abs(x-mid)<wide*.5+.45&&abs(z)<deep*.5+.45)return true
 if(onStairs(x,z))return false
 if(z>18.71&&z<22.638&&abs(x-door)<20.81)return true
 if(z< -19.1&&z> -22.611&&abs(x-2.91)<18.21)return true
 return CityGeo.contains(hull,x,z)
}
// Do not submit the hundreds of desks and monitor screens from the street.
function prepareView(group,eye,site){
 const u=group.userData
 if(u.roomStart==null)return
 const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
 const room=y>5.62&&y<33.95&&abs(x-mid)<18.72&&abs(z)<20.3
 if(room===u.inGallery)return
 u.inGallery=room
 for(let j=u.roomStart;j<group.children.length;j++)group.children[j].visible=room
}

// One material for the ornamental room, including the warm and cool
// metalwork. The vertex colors encode diffuse tint and finish per piece.
function lightKit(k){
 const {T}=k,a=k.shared.exchange||={}
 const world=k.frame().clone(),inverse=world.clone().invert()
 const shader=(name,src,uniforms={},vc=false)=>{
    const m=new T.ShaderMaterial({
      name:'Exchange · '+name,uniforms:{local:{value:inverse},...uniforms},vertexColors:vc,
      vertexShader:`
         uniform mat4 local;
         varying vec3 P,N,V;
         varying vec2 U;
         varying vec3 tint;
         #include <common>
         #include <logdepthbuf_pars_vertex>
         void main(){
           P=(local*vec4(position,1.)).xyz;
           N=mat3(local)*normal;
           V=(local*vec4(cameraPosition,1.)).xyz-P;
           U=uv;
           #ifdef USE_COLOR
             tint=color;
           #else
             tint=vec3(1.);
           #endif
           gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
           #include <logdepthbuf_vertex>
         }`,
      fragmentShader:`
         varying vec3 P,N,V,tint;
         varying vec2 U;
         #include <common>
         #include <logdepthbuf_pars_fragment>
         ${src}
         void main(){
           #include <logdepthbuf_fragment>
           gl_FragColor=vec4(paint(),1.);
           #include <tonemapping_fragment>
           #include <colorspace_fragment>
         }`
    })
    m.userData.noShadow=true
    return m
 }
 a.trim??=shader('bronze, steel and carved plaster',`
   vec3 paint(){
     vec3 n=normalize(N),v=normalize(V);
     float y=P.y-10.416;
     float edge=step(1.72,tint.r);
     vec3 pigment=tint-vec3(edge*2.,0.,0.);
     vec3 beam=normalize(vec3(-.39,.84,.48));
     float grade=.68+.19*n.y+.26*max(0.,dot(beam,n))+.085*abs(n.z);
     float wall=min(18.86-abs(P.z),16.75-abs(P.x-2.57));
     float occlusion=.56+.44*smoothstep(-.07,.72,wall);
     occlusion*=.52+.48*smoothstep(-.099,.41,abs(y));
     vec3 light=vec3(.98,.9,.804)*grade;
     light+=vec3(.18,.233,.295)*abs(n.z)*smoothstep(-.2,4.,y);
     // Light wells on the trading floor and the turning stair.
     vec2 offset=P.xz-vec2(2.565,-.76);
     offset.x=abs(offset.x)-6.605;
     offset.y-=clamp(floor(offset.y/9.125+.5),-1.,1.)*9.125;
     float desk=length(offset);
     float halo=(y-2.34)*(y-2.34)+(desk-2.5)*(desk-2.5);
     light+=vec3(.083,.156,.265)*(.84/(.26+halo));
     if(y<-.32){
       vec2 bay=vec2(P.x-.927,mod(P.z+.813,3.31)-1.66);
       float bounce=1./(.88+.42*dot(bay,bay));
       light=light*vec3(.748,.685,.604)+vec3(.64,.52,.335)*bounce;
       occlusion*=.52+.48*smoothstep(.03,.58,2.62-abs(bay.x));
     }
     vec3 r=reflect(-v,n);
     float grazing=1.-clamp(dot(n,v),0.,1.);
     float pane=(.48+.52*sin(r.x*17.+r.z*6.3+.067*P.z));
     float sheen=pow(max(0.,dot(r,beam)),16.)+.74*pow(abs(r.z),20.);
     vec3 metal=vec3(.037,.064,.085)*(.133+2.14*pane)*smoothstep(-.6,.9,r.y)
              +vec3(.19,.106,.052)*(1.-smoothstep(-.8,.4,r.y))*(.14+.86*pane)
              +vec3(1.,.83,.52)*.39*sheen+vec3(.13,.16,.18)*grazing*grazing;
     float grain=(.7+.3*sin(1874.*P.y))*(1.-smoothstep(.001,.008,fwidth(P.y)));
     float reflection=(.81+.18*sin(7.*r.z+5.169*r.x+1.325*P.y))*(.916+.097*grain);
     vec3 emission=vec3(1.29,1.05,.66)*step(1.51,tint.b);
     float finish=mix(.813,.392*reflection,edge);
     vec3 surface=light*max(vec3(0.),pigment)*finish+metal*mix(.055,reflection,edge);
     return surface*occlusion+emission;
   }`,{},true)
 const cache=new Map(),q=new T.Quaternion(),eul=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),mat=new T.Matrix4()
 const up=new T.Vector3(0,1,0)
 const lamp=0xffefce
 const metallic=new Set([bronze,brass,gold,al,graphite,glass,slate])
 function tint(g,c){
   const n=g.attributes.position.count,t=new T.Color(c),v=new Float32Array(n*3)
   if(metallic.has(c))t.r+=2
   if(c===lamp)t.b+=2
   for(let i=0;i<n;i++)t.toArray(v,i*3)
   g.setAttribute('color',new T.BufferAttribute(v,3))
   return g
 }
 function sample(c,n=0){
   const key=c+n*16777216
   if(!cache.has(key))cache.set(key,tint(n?new T.CylinderGeometry(1,1,1,n):new T.BoxGeometry(),c))
   return cache.get(key)
 }
 function box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){
   k.add(sample(c),a.trim,mat.compose(p.set(x,y,z),q.setFromEuler(eul.set(rx,ry,rz,'YXZ')),s.set(w,h,d)))
 }
 function rod(x,y,z,X,Y,Z,r,c,n=6){
   const len=p.set(X-x,Y-y,Z-z).length()
   if(len<.0001)return
   q.setFromUnitVectors(up,p.normalize())
   k.add(sample(c,n),a.trim,mat.compose(p.set((x+X)/2,(y+Y)/2,(z+Z)/2),q,s.set(r,len,r)))
 }
 function turned(x,z,profile,c,n=24){
   const pts=profile.map(([y,r])=>new T.Vector2(r,y))
   k.add(tint(new T.LatheGeometry(pts,n),c),a.trim,mat.makeTranslation(x,0,z))
 }
 const quad=new T.PlaneGeometry(),uv=quad.attributes.uv
 function face(x,y,z,w,h,m,ry=0,rx=0,u0=0,v0=0,u1=1,v1=1){
   uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0)
   k.add(quad,m,mat.compose(p.set(x,y,z),q.setFromEuler(eul.set(rx,ry,0,'YXZ')),s.set(w,h,1)))
 }
 return {a,world,shader,face,box,rod,turned,lamp,group:k.group}
}

const quoteNames=['UPTK','HARB','FIF7','VLVE','PZZA','VLLG','88TH','CRFT','PTHS','GATE','PIER','ROOF','BNDX','ESPL','SYCA','WLKR']
// One original atlas of fictional readouts, wayfinding and podium graphics.
// No market connection or real trade data. Simulated labels stay on every board.
function displays(k,L){
 const {a,face,shader}=L
 if(!a.screens){
   const phase=k.phases||(fn=>fn()),r=k.rng(6841),map=k.tex(1024,1024,g=>{
     const text=(s,x,y,size,color='#e6f4ff',bold=600,align='left',limit=248,font='Arial')=>{
       g.font=bold+' '+size+'px '+font;g.fillStyle=color;g.textBaseline='middle';g.textAlign=align
       g.fillText(s,x,y,limit)
     }
     const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
     const center=(s,y,size,c,b,f)=>text(s,128,y,size,c,b,'center',232,f)
     const draw=i=>{
       g.save();g.translate(i%4*256,Math.floor(i/4)*128)
       g.beginPath();g.rect(0,0,256,128);g.clip()
       const bg=g.createLinearGradient(0,0,256,128)
       bg.addColorStop(0,'#07101c');bg.addColorStop(.57,'#0c2548');bg.addColorStop(1,'#04090f')
       rect(0,0,256,128,bg)
       if(i<8){
         const chart=i%3===1
         rect(0,0,256,17,'#114e8f')
         text(chart?'S  /  DAILY CHART':'EQUITIES   /   0'+(i+1),6,9,10)
         text('SIMULATED',249,9,10,'#a8e1ff',700,'right')
         for(let j=0;j<8;j++){
           const y=24+j*12.44,w=chart?105:247,s=j+i*3,c=r()>.406?'#5eeba9':'#ff758e'
           rect(5,y+5,w,1,'#26568c')
           text(quoteNames[s%16],7,y,10,'#c4ecff',700)
           text((11+r()*248).toFixed(2),72,y,10,'#fff',500,'right')
           text((r()*2).toFixed(2),104,y,10,c,600,'right')
           if(!chart){
             rect(116,y-4,r()*57+4,8,'#067bb3');rect(179,y-4,r()*67,8,'#2f6799')
             text((r()*30000).toFixed(0),144,y,9)
             text((r()*3320).toFixed(0),231,y,9,c,500,'right')
           }
         }
         if(chart){
           for(let j=0;j<7;j++){rect(116,22+j*14,133,1,'#22456f');rect(119+21*j,19,1,100,'#22456f')}
           g.beginPath()
           for(let j=0;j<=51;j++)g.lineTo(117+j*2.57,96-j+(r()-.5)*15+sin(j*.27)*14)
           g.lineWidth=2;g.strokeStyle='#7fd1ff';g.stroke()
           text(quoteNames[(i+4)%16],124,32,14,'#fff')
         }
       }else if(i<14){
         const id=i-7
         rect(0,0,256,128,'#10141a')
         rect(0,112,256,7,'#49b9d8')
         text('POST',12,43,31,'#e3f1f7',600)
         text('SIMULATED',13,82,16,'#79c7ff',700)
         text('0'+id,246,63,88,'#fff',700,'right',123)
       }else if(i<20){
         const name=['BROAD','WATER','GREENE','LIBERTY','PARK','WALL'][i-14]
         center(name,45,38)
         center('M A R K E T   '+(i-13),79,13,'#6bd5ff')
         center('SIMULATED MARKET',108,12,'#f7faff')
       }else if(i<24){
         center('SIMULATED QUOTES',19,14,'#bbedff')
         center(quoteNames[(i*5)%16],52,29)
         center(['71.62','233.70','88.22','131.03'][i-20],92,32,i%2?'#99ffc3':'#ff987e')
       }else if(i===24||i===25){
         rect(0,0,256,128,'#161c23')
         rect(9,9,238,1.2,'#e1c081');rect(9,118,238,1.2,'#e1c081')
         center(i===24?'TRADING FLOOR':'BROAD STREET',48,23,'#ffe7af',600,'Georgia')
         center(i===24?'SIMULATED  EXHIBIT':'EXIT    /    STREET LEVEL',83,14,'#abcdf6')
       }else if(i===26||i===27){
         rect(0,0,256,128,'#101b28')
         center(i===26?'NYSE':'1792',48,48,'#eaf6ff',700)
         center(i===26?'S I M U L A T I O N':'NEW YORK',93,14,'#7cb7e9',500)
       }else if(i===28||i===29){
         rect(0,0,256,128,'#000d1b')
         center(i===28?'NEW YORK STOCK EXCHANGE':'SIMULATED MARKET',64,39,'#ddecff',700)
       }else if(i===30){
         for(let j=0;j<10;j++)for(let d=0;d<3;d++)rect(4+j*25,4+d*40,22,37,'#3c474b')
       }else{
         const grad=g.createLinearGradient(0,0,185,0)
         grad.addColorStop(0,'#0079bb');grad.addColorStop(.56,'#0dbdcb');grad.addColorStop(1,'#03b684')
         rect(0,0,256,128,grad)
         for(let n=0;n<9;n++)rect(r()*256,0,r()*36,128,'#0c73cb40')
       }
       g.restore()
     }
     for(let first=0;first<32;first+=4)phase(function quotes(){
       for(let i=first;i<first+4;i++)draw(i)
     })
   })
   const mat=shader('simulated display boards',`
     uniform sampler2D boards;
     uniform float seconds;
     vec3 paint(){
       vec2 uv=vec2(fract(U.x*4.),fract(U.y*8.));
       vec3 c=texture2D(boards,U).rgb;
       float col=floor(U.x*4.),row=floor(U.y*8.);
       if(row>=6.){
         float current=fract(.146*seconds+row*.331+col*.537);
         float band=1.-smoothstep(.037,.057,abs(current-uv.y));
         c+=vec3(.031,.078,.127)*band;
       }else if(row==0.&&col==3.)c*=.86+.18*sin(.68*seconds+uv.x*2.74);
       vec3 n=normalize(N),v=normalize(V);
       c+=vec3(.046,.057,.083)*pow(max(0.,1.-dot(n,v)),3.);
       float scan=clamp(1.-length(fwidth(uv))*27.,0.,1.);
       c*=1.-.063*scan*sin(uv.y*705.);
       return c*1.078;
     }`,{boards:{value:map},seconds:k.time||{value:0}})
   phase(function attachReadouts(){map.needsUpdate=true;a.screens=mat})
 }
 L.screen=(i,x,y,z,w,h,ry=0,rx=0)=>{
   const u=i%4*.25,v=1-Math.floor(i/4)/8
   face(x,y,z,w,h,a.screens,ry,rx,u+.0021,v-.123,u+.2479,v-.002)
 }
}

function promenade(L){
 const {box,rod,lamp,group,screen}=L
 // The central former blind bay carries the interpretation sign. The
 // original flanking door leaves are set against the inside of the reveal.
 group(door,0,22.23,0,()=>{
   box(0,3.492,.332,2.33,.884,.194,bronze)
   box(0,3.484,.443,2.251,.811,.059,brass)
   screen(24,0,3.482,.481,2.175,.754)
   box(0,3.021,-1.33,2.28,.098,3.414,onyx)
   box(0,2.958,-1.32,1.58,.06,.47,lamp)
   for(const s of both){
      box(s*1.117,1.655,.269,.124,3.033,.391,bronze)
      box(s*1.063,1.644,.47,.048,2.96,.042,gold)
      box(s*1.098,1.564,-.739,.112,2.82,1.924,onyx)
      for(let j=0;j<5;j++)box(s*1.036,.61+j*.477,-.749,.024,.435,1.74,glass)
      box(s*1.031,1.561,-.762,.026,2.709,.031,brass)
      rod(s*.973,1.014,-.17,s*.973,1.773,-.17,.028,gold)
      for(let y of [1.065,1.723])box(s*1.022,y,-.17,.106,.052,.056,bronze)
      box(s*1.143,1.149,-2.512,.097,2.25,1.53,bronze)
   }
   box(0,.085,-2.939,2.311,.132,5.592,marble)
   for(let j=0;j<10;j++)box(0,.155,-.258-j*.57,2.261,.009,.014,bronze)
   for(const s of both)box(s*.91,.156,-2.881,.044,.011,5.7,slate)
 })
 // Carrara stone wainscoting and a screen at the half landing.
 const x=.924,width=5.016
 box(x,5.049,5.65,width+.351,10.66,.28,limestone)
 box(x,turn-.103,6.764,width,.206,1.998,marble)
 box(.926,4.658,(edge+bend)*.5,.381,10.844,edge-bend,limestone)
 box(returnX,4.394,edge+.071,2.38,11.514,.138,marble)
 box(door,3.184,17.682,2.45,.304,3.283,limestone)
 for(const s of both){
    const X=x+2.611*s
    box(X,4.895,11.111,.233,10.814,11.238,marble)
    if(s===-1)box(X,1.55,17.843,.233,3.346,3.011,marble)
    else box(.835,1.55,17.843,.236,3.346,3.012,marble)
    for(let i=0;i<6;i++)box(X-s*.127,5.028,6.993+i*1.704,.091,10.592,.062,brass)
 }
 box(x,7.212,5.827,3.678,2.545,.108,bronze)
 box(x,7.212,5.9,3.553,2.406,.081,brass)
 screen(24,x,7.213,5.954,3.454,2.313)
 for(const X of [x-2.11,x+2.11]){
   box(X,7.131,5.844,.238,1.512,.254,bronze)
   box(X,7.208,5.962,.18,1.31,.241,lamp)
 }
 // Two very different elevations share a brass rail and tenon pattern.
 for(const s of both){
   const X=s===-1?door:returnX,Z=s===-1?edge:bend,y0=s===-1?base:turn
   for(let i=0;i<30;i++){
      const y=y0+step*(i+1),z=Z+s*(i+.5)*run
      box(X,y-.11,z,2.3,.22,run+.003,marble)
      box(X,y-.037,z-s*.135,2.29,.074,.061,cream)
      box(X,y+.003,z-s*.079,2.255,.008,.017,brass)
      for(const t of both)box(X+t*.946,y+.004,z,.048,.013,run-.004,bronze)
   }
   for(const t of both){
      const u=X+t*1.071
      rod(u,y0+1.021,Z,u,y0+step*30+1.021,Z+s*run*30,.039,brass,10)
      for(let i=0;i<30;i+=3){
         const z=Z+s*(i+.5)*run,y=y0+step*(i+1)
         rod(u,y,z,u,y+.947,z,.021,bronze)
         box(u,y+.065,z,.094,.13,.094,brass)
      }
   }
   for(let i=0;i<4;i++){
     const z=Z+s*(i+.49)*2.164,y=y0+2.06+i*1.259
     box(X+s*1.104,y,z,.133,.876,.217,bronze)
     box(X+s*1.041,y+.028,z,.083,.699,.172,lamp)
     box(X+s*1.027,y+.044,z,.017,.017,.196,brass)
   }
 }
 // Sloping stone soffit over the lower stairs.
 box(door,5.691,12.116,2.311,.354,10.292,cream,0,.531)
 for(let j=0;j<7;j++)box(door,3.32+j*.721,15.926-j*1.231,1.871,.063,.196,lamp,0,.531)
 box(x,10.117,8.441,4.936,.188,5.956,cream)
 box(x,9.984,7.962,2.81,.079,.572,lamp)
}
function railing(L){
 const {box,rod,screen}=L
 for(const [x,z,a,d] of [[side,(well+edge)*.5,0,edge-well],[right,(well+edge)*.5,0,edge-well],[returnX,well,pi*.5,right-side]]){
   L.group(x,0,z,a,()=>{
      box(0,.071,0,.118,.142,d+.08,onyx)
      const n=Math.round(d/.172)
      for(let i=0;i<=n;i++){
         const post=i%5===0||i===n
         box(0,.585,(i/n-.5)*d,post?.072:.023,.974,post?.072:.023,post?bronze:onyx)
      }
      for(const y of [.212,.941,1.08])box(0,y,0,.084,.049,d+.051,brass)
      rod(0,1.141,-d*.5,0,1.141,d*.5,.042,gold,9)
   })
 }
 box(returnX,.781,well-.042,1.268,.564,.056,brass)
 screen(25,returnX,.782,well-.076,1.208,.51,pi)
 box(returnX,.881,18.496,2.61,1.031,.087,brass)
 screen(25,returnX,.881,18.441,2.534,.952,pi)
}

// Maple battens, narrow brass expansion joints, blue aisle lines and the
// moving reflection of the six curved luminous display halos. Reflection
// is analytic, so crossing the threshold never starts a second render.
function maple(k,L){
 const {a,shader,box,face}=L
 if(!a.battens){
   const random=k.rng(179211),map=k.tex(512,512,g=>{
     for(let j=0;j<32;j++){
       const y=j*16
       for(let s=0;s<4;s++){
         const w=128+sin(j)*24,x=s*128+(j%2)*61
         for(const t of [0,-512]){
           g.save();g.translate(x+t,y)
           g.fillStyle='#dfb581';g.fillRect(0,0,130,16)
           g.fillStyle='rgba(139,72,39,'+random()*.213+')';g.fillRect(0,0,129,16)
           g.fillStyle='rgba(255,245,213,'+random()*.32+')';g.fillRect(0,0,129,16)
           for(let i=0;i<12;i++){
             const h=random()*16
             g.beginPath();g.moveTo(0,h)
             g.bezierCurveTo(37,h+3*sin(i),88,h+4*cos(j),w,h+sin(i*.15))
             g.strokeStyle=i%2?'#92491220':'#ffedbb3c';g.stroke()
           }
           g.fillStyle='#8c5e2244';g.fillRect(0,0,129,.83);g.fillRect(0,0,1,16)
           g.restore()
         }
       }
     }
   })
   map.wrapS=map.wrapT=k.T.RepeatWrapping
   a.battens=shader('maple and reflected light',`
     uniform sampler2D boards;
     uniform float seconds;
     vec3 paint(){
       vec3 v=normalize(V);
       vec2 q=P.xz-vec2(2.565,-.76);
       vec2 dist=vec2(abs(q.x)-6.605,q.y-clamp(floor(q.y/9.105+.5),-1.,1.)*9.105);
       float post=length(dist);
       vec3 timber=texture2D(boards,P.zx*vec2(.139,.242)).rgb;
       float openArea=.41+.59*smoothstep(2.47,4.09,post);
       float perimeter=.49+.51*smoothstep(0.,1.81,min(18.78-abs(P.z),16.65-abs(q.x)));
       float spot=1.-smoothstep(.56,1.89,abs(post-3.84));
       vec2 slope=-v.xz/max(.04,v.y);
       vec2 reflectPoint=q+2.55*slope;
       float gleam=0.,steel=0.;
       // Distance of the reflected ray to the illuminated risers of
       // the display posts. Reflect colonnades in the same coordinate frame.
       for(int j=0;j<6;j++){
         vec2 center=vec2((j<3?-1.:1.)*6.605,(mod(float(j),3.)-1.)*9.105);
         vec2 delta=center-q;
         float t=clamp(dot(delta,slope)/max(.01,dot(slope,slope)),0.,3.708);
         float dt=length(delta-t*slope);
         float d=length(delta);
         float travel=sqrt(max(0.,d*d-dt*dt))-sqrt(max(0.,6.555-dt*dt));
         float H=travel/max(.01,length(slope));
         float strength=1.-smoothstep(1.93,2.976,dt);
         gleam+=strength*smoothstep(1.53,2.66,H)*(1.-smoothstep(3.61,4.57,H));
         steel+=strength*(1.-smoothstep(.36,2.3,H));
       }
       float bar=.52+.48*sin(12.*reflectPoint.x+reflectPoint.y*2.71+.2*sin(seconds*1.52));
       vec3 halos=vec3(.14,.34,.619)*min(1.,gleam)*(.74+.26*bar);
       vec3 gloss=halos+vec3(.17,.19,.213)*clamp((abs(slope.y)-.3)*.67,0.,1.);
       vec3 base=timber*vec3(.648,.539,.457)*(.887+.17*spot)*openArea*perimeter;
       base=mix(base,vec3(.044,.054,.079),min(1.,steel)*.54);
       vec3 finish=gloss*(.078+.686*pow(1.-max(0.,v.y),3.));
       return base+finish+vec3(.063,.052,.041)*spot;
     }`,{boards:{value:map},seconds:k.time||{value:0}})
 }
 function slab(x,z,X,Z){
   box((x+X)*.5,-.147,(z+Z)*.5,X-x,.292,Z-z,slate)
   face((x+X)*.5,0,(z+Z)*.5,X-x,Z-z,a.battens,0,-pi*.5)
 }
 slab(mid-wide*.5,-deep*.5,side,deep*.5)
 slab(right,-deep*.5,mid+wide*.5,deep*.5)
 slab(side,-deep*.5,right,well);slab(side,edge,right,deep*.5)
 for(const t of both){
    const x=mid+t*10.59
    box(x,.003,0,.054,.006,27.562,0x386974)
    for(const z of [-13.788,-5.272,3.802,13.788]){
       box(x-t*.392,.004,z,.818,.008,.057,0x386974)
       for(let i=0;i<5;i++)box(x-t*(.94+i*.079),.003,z,.044,.007,.172,0x386974)
    }
 }
 for(const z of [-14.852,4.282])box(mid,.003,z,31.318,.006,.012,brass)
}

function stool(k,L,x,z,occupied){
 const {box,rod,group}=L
 group(x,0,z,0,()=>{
    rod(0,.064,0,0,.412,0,.043,graphite)
    for(let i=0;i<3;i++)box(0,.072,0,.041,.041,.619,graphite,pi*i/3)
    box(0,.413,0,.462,.113,.439,onyx)
    box(0,.64,.19,.057,.449,.041,al)
    box(0,.813,.219,.465,.453,.071,graphite,0,.116)
    for(const s of both)box(.228*s,.67,.018,.063,.037,.316,onyx)
    if(occupied){
      const v=k.frame().elements
      ;(k.parent.userData.bistro??=[]).push([v[12],v[14],Math.atan2(-v[8],-v[10]),v[13],.469,false,.04,false])
    }
 })
}
function hardware(L,x,y,z,i){
 const {box,screen}=L
 box(x,y+.181,z,.042,.38,.044,graphite)
 box(x,y+.314,z+.041,.528,.337,.048,onyx,0,-.093)
 screen(i%8,x,y+.317,z+.068,.499,.298,0,-.093)
 box(x,y+.027,z+.316,.407,.031,.157,0x151a1c,0,.082)
 screen(30,x,y+.046,z+.317,.389,.142,0,-1.481)
 box(x+.251,y+.034,z+.339,.065,.041,.102,graphite)
}
function post(k,L,index){
 const {box,rod,group,screen,turned,lamp}=L,[x,z]=posts[index]
 group(x,0,z,index*.31,()=>{
   // Brushed stainless skirting, inset toe kick, and shadow gaps.
   turned(0,0,[[.008,2.372],[.106,2.372],[.154,2.466],[.721,2.466],[.801,2.448]],al,36)
   rod(0,.718,0,0,.807,0,2.546,graphite,36)
   rod(0,.019,0,0,.127,0,2.381,onyx,36)
   rod(0,.817,0,0,5.331,0,.589,graphite,10)
   for(let j=0;j<12;j++){
     const a=j*pi/6
     group(0,0,0,a,()=>{
       const id=index*3+j
       if(j%3===1){
         box(0,1.301,2.084,.955,.97,.261,graphite)
         box(0,1.301,2.23,.826,.881,.059,onyx)
         screen(20+id%4,0,1.326,2.264,.771,.812)
         box(0,.448,2.457,.038,.604,.03,slate)
       }else{
         for(const t of both)hardware(L,t*.295,.805,1.933,id+(t===1?3:0))
         if((j+index)%4===0){
           rod(-.343,.819,2.384,-.343,.971,2.384,.038,cream)
           rod(-.343,.967,2.384,-.343,.991,2.384,.047,onyx)
         }
       }
       if(j%2===0){
         box(0,1.601,1.533,.126,1.713,.19,al)
         box(0,3.211,1.391,.154,1.926,.156,onyx)
         rod(0,2.86,1.393,0,3.443,2.459,.044,graphite)
       }
       box(0,2.324,2.483,1.328,1.001,.189,graphite,0,.099)
       box(0,2.317,2.564,1.327,.969,.068,onyx,0,.099)
       screen(id%4===1?14+index:id%8,0,2.312,2.603,1.272,.926,0,.099)
       box(0,3.117,2.529,1.366,.557,.159,onyx,0,.121)
       screen(j%3===0?8+index:j%3===1?14+index:26,0,3.105,2.616,1.324,.511,0,.121)
       box(0,3.402,2.541,1.359,.031,.156,al)
       box(0,1.819,2.398,1.273,.026,.115,lamp)
       if(j%3===0){
         box(0,3.719,2.28,.206,.417,.163,onyx)
         rod(0,3.867,2.187,0,3.709,2.443,.138,al,9)
         rod(0,3.709,2.443,0,3.691,2.461,.112,lamp,9)
       }
       if(j%3===2)stool(k,L,0,2.809,(j+index)%2===0)
     })
   }
   // Four-sided suspended beacon, independent of the skew of each ring.
   group(0,0,0,-index*.31,()=>{
      box(0,4.823,0,1.632,2.546,1.632,graphite)
      for(let j=0;j<4;j++)group(0,0,0,pi*.5*j,()=>{
        screen(31,0,4.958,.819,1.583,2.16)
        screen(8+index,0,3.733,.819,1.564,.211)
        rod(.696,6.081,.692,.696,7.421,.692,.048,bronze)
      })
      box(0,6.113,0,1.693,.121,1.687,onyx)
      box(0,7.21,0,1.677,.112,1.683,bronze)
   })
 })
}

function clerestory(L,side){
 const {box,group,rod,lamp,screen}=L
 group(mid,0,deep*.5*side,side>0?pi:0,()=>{
   box(0,10.982,-.106,wide,22.012,.212,marble)
   box(0,9.754,.067,29.321,15.616,.129,0x18262f)
   const pitch=29.12/16
   for(let i=-8;i<8;i++){
      const x=(i+.5)*pitch
      for(let j=0;j<8;j++){
        const f=sin(6.26*i+2*j+.39)+sin(4.748*i+3.173*j)
        const c=f>.77?0x507881:f<-.5?0x22434a:0x325665
        box(x,2.936+j*1.929,.173,pitch-.124,1.831,.073,c)
      }
      box(x,9.726,.246,.041,15.511,.119,bronze)
   }
   for(let i=-8;i<=8;i++){
     const x=pitch*i
     box(x,9.755,.336,.123,15.766,.41,0x5b4533)
     box(x,9.755,.572,.071,15.766,.075,bronze)
     if(i%4===0)box(x,9.835,.587,.181,15.603,.129,graphite)
   }
   for(let j=0;j<9;j++)box(0,1.961+j*1.929,.394,29.209,.116,.212,bronze)
   for(const y of [1.80,17.632]){
      box(0,y,.326,30.021,.347,.728,limestone)
      box(0,y+.209,.439,30.434,.079,.861,brass)
   }
   for(let i=-7;i<=7;i++)box(i*1.963,1.007,.114,1.718,1.062,.21,0x645851)
   for(const s of both){
     box(s*15.645,9.939,.179,1.735,19.864,.367,limestone)
     for(let j=-2;j<=2;j++)box(s*15.634+j*.277,10.382,.373,.071,15.265,.075,0xa28c76)
     for(let y of [2.38,18.018,18.495]){
       box(s*15.667,y,.281,1.87,.318,.61,cream)
       box(s*15.66,y+.191,.351,1.942,.119,.668,bronze)
     }
   }
   if(side===1){
      box(0,6.693,.711,27.686,1.744,.626,onyx)
      for(let i=-4;i<=4;i++)screen(i===0?29:2+(i+4)%6,i*3.003,6.681,1.033,2.93,1.611)
      for(let i=-4;i<=4;i++){
        const x=i*3.119
        box(x,7.624,.627,.105,.163,1.227,graphite)
        rod(x,7.634,1.071,x,7.429,1.362,.137,onyx)
        rod(x,7.422,1.372,x,7.399,1.398,.092,lamp)
      }
   }
 })
}
function horseshoe(k,L,z,s,span){
 const {group,box,rod,lamp}=L
 group(z*s,0,0,0,()=>{
   const n=span>4?8:4,pitch=span*2/n
   // The perimeter brokers sit behind curved, low opal screens. Use a
   // tangent for each pane so every stainless fastener follows the arc.
   for(let i=0;i<n;i++){
     const t=(i+.5)/n*2-1,x=t*span
     const f=3.645-1.11*t*t,yaw=Math.atan(2.22*t/span),w=pitch/cos(yaw)
     group(x,0,f,yaw,()=>{
       box(0,.072,0,w,.144,.153,al)
       box(0,.163,0,w,.031,.119,lamp)
       box(0,.638,0,w-.016,.892,.051,0x96aaca)
       box(0,1.085,0,w,.032,.056,al)
       box(-w*.496,.635,0,.026,1.177,.061,al)
       for(const y of [.297,.908])rod(-w*.45,y,.023,-w*.45,y,.061,.027,graphite)
       box(0,.752,-.409,w,.054,.813,onyx)
       box(0,.41,-.597,.086,.668,.431,slate)
       group(0,0,-.401,pi,()=>hardware(L,0,.783,0,i+(s>0?2:1)))
       if(i%2){
          group(0,0,-1.166,pi,()=>stool(k,L,0,0,i===3&&span>4))
       }
     })
   }
   for(const t of both){
     box(t*span,.559,1.743,.073,1.099,1.676,0x94aaca)
     box(t*span,1.143,1.743,.093,.071,1.678,al)
   }
 })
}
function sidewall(k,L,C,s){
 const {group,box,rod,screen,lamp}=L
 group(mid+s*wide*.5,0,0,-s*pi*.5,()=>{
   box(0,10.945,-.141,deep+.11,21.975,.293,marble)
   for(let i=-6;i<=6;i++){
     const x=i*2.82
     box(x,1.676,.018,2.761,3.312,.084,limestone)
     // Round-headed opal lower windows with concentric reveal mouldings.
     box(x,1.661,.103,1.482,1.729,.131,0xc9d3d5)
     rod(x,2.52,.088,x,2.52,.165,.734,0xc9d3d5,18)
     for(const t of both){
       box(x+t*.812,1.661,.137,.173,1.747,.222,0x957755)
       box(x+t*.725,1.68,.207,.038,1.684,.071,bronze)
     }
     for(let j=0;j<9;j++){
       const a=(j+.5)*pi/9
       box(x+.809*cos(a),2.52+.809*sin(a),.142,.289,.174,.216,0x967957,0,0,a-pi*.5)
     }
     box(x,1.979,.187,.042,2.422,.068,bronze)
     box(x,2.541,.191,1.538,.064,.08,bronze)
     box(x,.778,.177,2.008,.16,.381,cream)
     box(x,4.297,.154,2.816,1.615,.297,onyx)
     screen(14+(i+6)%6,x,4.307,.314,2.644,1.497)
     box(x,5.255,.201,2.716,.167,.48,brass)
     box(x,5.352,.187,2.815,.069,.612,lamp)
     box(x,6.153,.074,2.656,1.387,.174,0x74574a)
     for(let j=0;j<3;j++)box(x+(j-1)*.783,6.141,.179,.707,1.247,.117,0x433e38)
     box(x,7.037,.108,2.819,.183,.24,bronze)
     box(x,8.238,.082,2.762,2.089,.132,0x6a5144)
     for(let j=0;j<3;j++)box(x+(j-1)*.835,8.238,.214,.713,1.866,.17,0x233238)
     box(x,9.419,.211,2.827,.275,.54,cream)
     if(!i||abs(i)%2===0){
       box(x,13.668,.098,5.324,7.739,.221,0x4a433e)
       for(let j=0;j<5;j++)box(x+(j-2)*.961,13.713,.209,.842,7.327,.144,glass)
       for(let j=0;j<8;j++)box(x,10.476+j*.941,.322,5.314,.089,.072,bronze)
     }
     if(abs(i)%2===1){
       box(x,13.681,.194,.381,7.806,.378,bronze)
       box(x,13.692,.414,.172,7.783,.111,brass)
     }
   }
   box(0,5.238,.48,deep,.268,.677,limestone)
   box(0,5.039,.73,deep,.059,.289,gold)
   box(0,5.618,.783,deep,.055,.07,graphite)
   box(0,6.428,.783,deep,.093,.128,bronze)
   for(let j=-48;j<=48;j++)box(j*.384,5.989,.783,.039,.834,.054,bronze)
   if(s===1){
     box(0,13.711,.692,14.623,7.893,.513,bronze)
     C.cloth(0,13.822,1.673,14.263,7.321,true)
   }else{
     box(0,13.779,.608,15.413,6.428,.936,onyx)
     for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++)screen(i===0&&j===0?26:(i+j+4)%8,2.912*i,13.672+j*1.993,1.094,2.845,1.929)
   }
   if(k.phases)k.phases(...desks.map(([z,r])=>function brokerDesk(){horseshoe(k,L,z,s,r)}))
   else for(const [z,r] of desks)horseshoe(k,L,z,s,r)
 })
}

function trusses(L){
 const {box,group,rod,lamp}=L
 // Separate period coffers from the later bronze cable support trusses.
 box(mid,22.187,0,wide+.41,.451,deep+.41,cream)
 for(let i=0;i<6;i++){
    const x=mid+(i-2.5)*6.459
    box(x,21.406,0,.57,1.288,deep,0xa18c70)
    box(x,20.744,0,.662,.214,deep,cream)
    box(x,20.619,0,.592,.083,deep,brass)
    box(x,20.593,0,.272,.093,deep,marble)
 }
 for(let i=0;i<7;i++){
    const z=(i-3)*6.118
    box(mid,21.35,z,wide,.897,.49,limestone)
    box(mid,20.932,z,wide,.172,.688,cream)
    box(mid,20.822,z,wide,.083,.597,bronze)
 }
 for(const [x,z,angle,w] of [[mid,-18.64,0,wide],[mid,18.64,pi,wide],[mid-16.51,0,pi*.5,deep],[mid+16.51,0,-pi*.5,deep]]){
   group(x,0,z,angle,()=>{
      box(0,19.381,.004,w,3.522,.624,marble)
      for(const [y,h,d,c] of [[17.677,.111,.452,bronze],[17.924,.36,.592,cream],[18.22,.117,.731,gold],[19.746,.218,.766,bronze],[20.059,.373,.982,cream],[20.276,.173,1.133,brass],[20.513,.169,1.314,cream]])box(0,y,d*.5,w,h,d,c)
      const n=Math.round(w/1.344)
      for(let j=0;j<n;j++){
        const p=(j+.5-n*.5)*w/n
        box(p,18.992,.443,.949,1.159,.222,0xb2877e)
        box(p,18.992,.58,.717,.884,.097,0xbb9c8e)
        rod(p,18.992,.645,p,18.992,.703,.259,brass,8)
        box(p,20.292,.87,.382,.62,.68,limestone)
      }
   })
 }
 // Hang each LED mast from a cross beam at the same position as the desks.
 for(const x of stations){
    for(const y of [7.373,7.914])box(x,y,0,.151,.173,deep,bronze)
    for(let i=-15;i<=15;i++)box(x,7.632,i*1.176,.075,.073,1.306,bronze,0,i%2?.424:-.424)
    for(const z of rows){
       rod(x,7.899,z,x,20.824,z,.057,graphite)
       box(x,7.214,z,.973,.197,1.715,brass)
    }
 }
 for(const z of [rows[0],rows[1],rows[2],-15.492,14.861]){
    for(const y of [7.181,7.847])box(mid,y,z,wide,.16,.19,0x695444)
    for(let i=-13;i<=13;i++)box(mid+i*1.218,7.522,z,1.345,.074,.082,bronze,0,0,i%2?.48:-.48)
    for(let i=-6;i<=6;i++){
       const x=mid+i*2.41
       rod(x,7.172,z,x,6.826,z,.061,graphite)
       rod(x,6.911,z,x+.087,6.595,z+.072,.146,graphite)
       rod(x+.088,6.593,z+.074,x+.101,6.549,z+.084,.121,lamp)
    }
 }
}
function lanterns(L,i){
 const {box,rod,lamp}=L
 const x=mid+(i-2)*6.459
 for(let j=0;j<6;j++){
   const z=(j-2.5)*6.118
   // Deeply recessed coffers. Each carries four octagonal light diffusers.
   box(x,21.721,z,5.732,.45,5.454,0x756043)
   box(x,21.483,z,5.623,.205,5.277,cream)
   box(x,21.367,z,5.411,.093,5.048,bronze)
   box(x,21.235,z,5.273,.193,4.907,limestone)
   box(x,21.121,z,5.028,.103,4.671,cream)
   for(const t of both)for(const s of both){
      const X=x+t*1.212,Z=z+s*1.124
      box(X,21.065,Z,1.934,.135,1.761,0x776141)
      box(X,20.979,Z,1.785,.097,1.579,0xaba18b)
      rod(X,20.944,Z,X,20.717,Z,.664,bronze,8)
      rod(X,20.734,Z,X,20.612,Z,.534,brass,8)
      rod(X,20.622,Z,X,20.501,Z,.396,lamp,8)
   }
 }
}
function rostrum(L){
 const {box,turned,rod,screen,group,lamp}=L
 group(mid,0,-deep*.5,0,()=>{
    box(0,.179,1.83,10.314,.359,3.122,graphite)
    box(0,1.974,1.752,9.891,3.321,2.957,0x172831)
    box(0,2.14,3.251,9.446,2.616,.289,onyx)
    screen(28,0,2.49,3.413,9.28,1.721)
    screen(29,0,1.184,3.413,6.931,.689)
    box(0,3.651,1.942,10.397,.182,3.442,brass)
    box(0,3.781,1.946,10.146,.142,3.413,0x61402b)
    box(0,6.603,.653,10.096,6.322,.578,graphite)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       const X=i*3.23,y=6.727+j*1.893
       screen(i===0&&j===1?26:16+i*2+j+3,X,y,.954,3.204,1.869)
    }
    for(const s of both){
       box(s*5.026,5.104,.938,.378,9.489,.663,0x7d674b)
       box(s*5.026,9.985,.957,.746,.516,1.226,bronze)
       box(s*4.194,4.423,3.374,1.639,1.181,.137,bronze)
       box(s*4.194,4.426,3.496,1.533,.984,.138,0x64442c)
       box(s*4.194,4.956,3.526,1.892,.079,.294,gold)
       for(let j=0;j<8;j++)box(s*(.985+j*.333),4.39,3.374,.079,1.24,.121,bronze)
       box(s*2.084,4.996,3.385,2.887,.125,.232,brass)
       box(s*2.084,4.719,3.385,2.887,.065,.176,brass)
    }
    box(0,4.426,3.364,1.741,1.163,.324,onyx)
    screen(26,0,4.438,3.536,1.649,1.092)
    box(0,5.06,3.349,1.912,.154,.675,0x8d6540)
    // Bell silhouette and the mechanical dial above the rostrum.
    turned(0,3.411,[[5.137,.197],[5.19,.226],[5.229,.188],[5.341,.132],[5.464,.105],[5.519,.064],[5.551,.012]],gold)
    for(let t of both){
       box(t*.286,5.365,3.388,.048,.473,.045,bronze)
       rod(t*.262,5.593,3.404,0,5.593,3.407,.024,brass)
    }
    rod(0,5.31,3.411,0,5.66,3.411,.024,brass)
    box(0,9.933,.872,10.862,.428,1.321,bronze)
    box(0,10.199,.951,11.388,.128,1.572,brass)
    rod(0,10.594,1.719,0,10.594,1.971,1.23,bronze,40)
    rod(0,10.594,1.978,0,10.594,2.044,1.125,gold,40)
    rod(0,10.594,2.054,0,10.594,2.103,1.086,lamp,40)
    for(let j=0;j<60;j++){
       const a=tau*j/60
       box(.964*sin(a),10.594+.964*cos(a),2.122,j%5?.019:.057,j%5?.068:.198,.029,onyx,0,0,-a)
    }
    // Fixed exhibit time, 09:30.
    rod(0,10.594,2.151,0,9.737,2.151,.038,onyx)
    rod(0,10.594,2.151,-.572,10.761,2.151,.053,onyx)
    rod(0,10.594,2.12,0,10.594,2.232,.095,graphite)
 })
}

function build(k,C,b){
 const L=lightKit(k),phase=k.phases||((...jobs)=>{for(const j of jobs)j()})
 phase(function exhibits(){displays(k,L)},function stair(){promenade(L)},function roomBoundary(){
    k.flush()
    k.parent.userData.roomStart=k.parent.children.length
 })
 k.group(0,floor,0,0,()=>{
   phase(function tradingFloor(){maple(k,L);railing(L)},
       function streetLight(){clerestory(L,1);clerestory(L,-1)},
       function northGallery(){sidewall(k,L,C,1)},
       function southGallery(){sidewall(k,L,C,-1)},
       function rigging(){trusses(L)},
       ...Array.from({length:5},(_,i)=>function coffer(){lanterns(L,i)}),
       function bell(){rostrum(L)},
       ...posts.map((_,i)=>function island(){post(k,L,i)}),
       function reflections(){
         window.OculusHall?.visitorReflections?.(k,{title:'Trading floor',aisle:'nyseFloor',
             x:b.x,z:b.z,range:27,floor:k.frame().elements[13],gloss:.459})
       })
 })
}
window.WallExchange={floor,door,init,walk,block,prepareView,build,floorReady:true}
})()
