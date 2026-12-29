'use strict'
// The Midtown piers. X points inland from Pier 86 along the carrier centreline.
;(()=>{
const {sin,cos,abs,floor,round,ceil,sqrt,hypot,atan2,max,min,exp,PI:pi}=Math
const tau=2*pi,half=pi*.5,S=[-1,1],mix=(a,b,t)=>a+(b-a)*t,clamp=(q,l=0,h=1)=>max(l,min(q,h))
const smooth=q=>(q=clamp(q),q*q*(3-2*q))
const cream=0xf3e6c5,ivory=0xece8dd,white=0xe7e8df,brass=0xc39236,gold=0xe5b34a,honey=0xec9a3c,orange=0xe7732d
const oxide=0x8c3024,red=0xc03523,berry=0x902d39,plum=0x603045,forest=0x274d3d,pine=0x276b57,teal=0x228c83
const sky=0x72b3c7,blue=0x2d7394,navy=0x273a50,indigo=0x464580,peacock=0x206455,cobalt=0x294572
const steel=0x79868a,chalk=0xd0ccc0,alloy=0x929da0,silver=0xb8bdba,carbon=0x213037,iron=0x364244,black=0x151b1d
const zinc=0x657882,gun=0x48565f,copper=0xa66a39,oak=0x91572a,wood=0x73402b,umber=0x543324,chestnut=0x572d1e
const ash=0x9a9891,stone=0xb6afa1,earth=0x524334,slate=0x66655c,leaf=0x4d6833,moss=0x6d8039
const north=28.978489625358137
const ids=new Set(),systems={},L=window.Landmarks||={}
const between=(q,l,h,e=.00014)=>q>=l-e&&q<=h+e
const axes=(x,z,a)=>{
 const c=cos(a),s=sin(a)
 return {x,z,a,c,s,at:(u,v)=>[x+c*u+s*v,z-s*u+c*v],uv:(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]}
}

const unit=axes(-2335.612,-4000,.063122),world=unit.at,local=unit.uv
const paths={},unions=new WeakMap(),parking=[[-303,4.82,-37.4,11]]
function reserve(X,Z){
 if(X> -1700||Z< -4780||Z> -2460)return false
 const x=(X-unit.x)*unit.c-(Z-unit.z)*unit.s,z=(X-unit.x)*unit.s+(Z-unit.z)*unit.c
 for(const [l,r,a,b] of parking)if(x>=l-2.64&&x<=r+2.64&&z>=a-2.64&&z<=b+2.64)return true
 return false
}
function exclude(base){
 if(!ids.size)return base
 if(!base)return ids
 let q=unions.get(base)
 if(!q){q=new Set([...base,...ids]);unions.set(base,q)}
 return q
}
let relief=null
const ground=(x,z)=>relief?relief(...world(x,z)):2.001
function rectTest(q,x,z,d=0){
 const [cx,cz,w,h,a=0]=q,u=x-cx,v=z-cz
 if(abs(u)>w+h+d||abs(v)>w+h+d)return false
 return abs(u*cos(a)-v*sin(a))<w+d&&abs(u*sin(a)+v*cos(a))<h+d
}
function onLine(x,z,p,q,margin){
 const [u,v]=p,dx=q[0]-u,dz=q[1]-v
 const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
 return (x-u-t*dx)**2+(z-v-t*dz)**2<margin**2
}
function owner(key,label,x,z,w,depth,h,bins,data){
 const [lon,lat]=CityGeo.inverse(...world(x,z))
 const cfg={x,z,key,...data}
 systems[key]=cfg
 for(let bin of bins)ids.add(bin)
 L[key]={
    label,lon,lat,north,w,depth,h,bins,ignoreBins:bins,absoluteY:true,
    nearRange:68,midRange:324,phased:true,phaseMid:true,phaseFar:true,
    init(k){relief=k.height},
    walk(u,v,eye){return cfg.path(u+x,v+z,eye)},
    block(u,v,eye){return cfg.block(u+x,v+z,eye)},
    build(k,b,lod){build(k,b,cfg,lod)},
    access:{x,z,deck:'walk',route:track=>track.map(([u,v])=>[u-x,v-z])},
    ...(data.prepareView?{prepareView:data.prepareView}:{})
 }
}
// Shared glass dials for the pilot house and the submarine gallery.
// The dial faces are a single original print with independently indexed
// needles, sectors, tick marks and enamel legends.
function dials(k,air=false){
 const names=air?['ALT FT','KNOTS','VSI','MACH','BEARING','RPM','N1','GYRO','N2','FUEL','TEMP','PRESS']:['ENGINE','RPM','RUDDER','GYRO','DEPTH','PRESSURE','TURNS','BEARING','PORT','STBD','TRIM','KNOTS']
 const map=k.tex(768,576,g=>{
    for(let i=0;i<12;i++){
       g.save();g.translate(96+i%4*192,96+floor(i/4)*192)
       const dark=i%3!==0,bg=dark?'#242724':'#e2deca',fg=dark?'#eee9d4':'#19251e'
       const disc=(r,color)=>{g.beginPath();g.arc(0,0,r,0,tau);g.fillStyle=color;g.fill()}
       disc(93,'#8d8b7b');disc(89,'#252c2d');disc(83,bg)
       g.textAlign='center';g.textBaseline='middle';g.font='bold 11px Arial'
       for(let j=0;j<=50;j++){
          const a=(j/50-.5)*4.961,major=j%5===0
          g.save();g.rotate(a)
          g.fillStyle=j>=44&&j<50?'#ce4430':fg
          g.fillRect(major?-1.437:-.683,-78,major?2.874:1.367,major?11:5.1)
          g.restore()
          if(major)g.fillText(String((i%2?j*2:j)),56*sin(a),-56*cos(a))
       }
       g.fillStyle=fg;g.font='bold 12px Arial';g.fillText(names[i],0,28,74)
       g.font='10px Arial';g.fillText(air?'G-BOAD':'U.S.N.',0,41)
       g.save();g.rotate(-1.819+(i*1.364)%3.613)
       g.beginPath();g.moveTo(-4,17);g.lineTo(0,-71);g.lineTo(4,17);g.closePath()
       g.fillStyle=i%2?'#e25738':fg;g.fill()
       g.restore()
       disc(7,'#afa283');disc(4,'#4b4b46')
       const sheen=g.createLinearGradient(-37,-62,10,31)
       sheen.addColorStop(0,'#ffffff3c');sheen.addColorStop(.481,'#ffffff0b');sheen.addColorStop(.501,'#f1fff305');sheen.addColorStop(.946,'#18191615')
       disc(83,sheen);g.restore()
    }
 })
 const mat=new k.T.MeshStandardMaterial({map,roughness:.199,alphaTest:.452,emissive:0x6b665b,emissiveMap:map})
 mat.userData.noShadow=true;mat.userData.localOrigin=true
 return mat
}
function dial(t,x,y,z,r,i,a=0,col=brass){
 const {G,B,R,near,fine,m}=t
 if(!near)return
 G(x,y,z,a,()=>{
    R(0,0,-.033,0,0,.022,r*1.105,col,fine?16:10)
    R(0,0,.023,0,0,.052,r*1.039,black,fine?16:10)
    const u=(i%4)*.25+.0019,v=1-(floor(i/4)+1)/3+.0021
    t.patch([[-r,-r,.057],[r,-r,.057],[r,r,.057],[-r,r,.057]],m.dials,[u,v,u+.246,v,u+.246,v+.329,u,v+.329])
    if(fine&&r>.09)for(let j=0;j<4;j++){
       const a=j*half+.782
       const u=1.082*r*sin(a),v=1.082*r*cos(a)
       R(u,v,.019,u,v,.034,.008,alloy,4)
    }
 })
}
function ring(t,x,y,z,r,w,mat,n=18){
 const p=[],I=[],m=t.fine?6:4
 for(let i=0;i<n;i++){
    const a=tau*i/n
    for(let j=0;j<m;j++){
       const b=tau*j/m,d=r+w*cos(b)
       p.push(x+d*sin(a),y+d*cos(a),z+w*sin(b))
       const h=i*m+j,k=i*m+(j+1)%m,l=(h+m)%(n*m),q=(k+m)%(n*m)
       I.push(h,k,l,k,q,l)
    }
 }
 t.sheet(p,I,mat)
}
function handwheel(t,x,y,z,r,spokes=4,angle=0,col=silver){
 const {R,G,B,bar}=t
 G(x,y,z,angle,()=>{
    ring(t,0,0,0,r,.014+min(.022,r*.046),col,t.fine?22:14)
    R(0,0,-.181,0,0,.024,r*.171,brass,9)
    R(0,0,.025,0,0,.038,r*.112,black,7)
    for(let j=0;j<spokes;j++){
       const a=tau*j/spokes+.336
       bar([0,0,-.057],[r*sin(a),r*cos(a),0],r*.073,col,5)
    }
    R(0,-r,-.013,0,-r,.088,.021,gun,6)
 })
}
function instruments(k){
 const {T}=k
 const map=k.tex(256,256,(g,n)=>{
    g.fillStyle='#eeeeea';g.fillRect(0,0,n,n)
    const r=k.rng(57786)
    for(let i=0;i<3357;i++){
       g.fillStyle=i%2?'#1c303116':'#fffffc7d'
       g.fillRect(n*r(),n*r(),.884+r()**5*17,.317+r()*.697)
    }
    for(let i=0;i<97;i++){
       const x=n*r(),y=n*r(),h=.6+r()**4*20
       g.fillStyle='#57331619';g.fillRect(x,y,1.224,h)
    }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=k.eco?2:4
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.532,metalness:.288})
 mat.userData.localOrigin=true
 mat.customProgramCacheKey=()=> 'IntrepidEquipment03'
 mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 eqPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 e86=(modelMatrix*vec4(transformed,1.)).xyz;
       vec2 g86=e86.xz+vec2(2335.612,4000.);
       eqPoint=vec3(dot(g86,vec2(.9980083,-.0630801)),e86.y,dot(g86,vec2(.0630801,.9980083)));
    `)
    shader.fragmentShader='varying vec3 eqPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v86=normalize(vViewPosition);
       float z86=abs(dot(v86,normal));
       float edge86=pow(1.-min(z86,1.),3.36);
       float ship86=step(-38.,eqPoint.z);
       float sky86=step(3.721,eqPoint.y);
       float strip86=exp(-abs(mod(eqPoint.x+108.183,2.428)-1.214)*1.647);
       float center86=exp(-abs(eqPoint.z+43.171)*.694);
       float lit86=.571+strip86*.481+center86*.313;
       float low86=1.-smoothstep(.632,1.39,eqPoint.y);
       vec3 glare86=reflect(-v86,normal);
       float shine86=pow(max(0.,glare86.y),4.5);
       vec3 lightSub86=vec3(.881,.842,.735)*lit86*(1.-.29*low86);
       float helm86=step(25.,eqPoint.y);
       vec3 lightHelm86=vec3(.299,.331,.349)+vec3(.101,.093,.071)*strip86;
       float indoor86=max(1.-sky86,helm86);
       vec3 light86=mix(lightSub86,lightHelm86,ship86)*indoor86;
       outgoingLight=outgoingLight*(1.-indoor86*.537)+light86*diffuseColor.rgb;
       outgoingLight+=vec3(.133,.156,.172)*edge86*(.591+.419*sky86);
       outgoingLight+=vec3(.119,.124,.101)*shine86*(.374+strip86)*indoor86;
       #include <opaque_fragment>
    `)
 }
 return mat
}
function detailed(t){
 if(t.far)return t
 const {T,k,m}=t,rgb=new T.Color(),pose=new T.Matrix4(),rot=new T.Quaternion(),p=new T.Vector3(),scale=new T.Vector3()
 const e=new T.Euler(0,0,0,'YXZ'),up=new T.Vector3(0,1,0),v=new T.Vector3()
 const box=new T.BoxGeometry(),rods=new Map()
 const paint=(g,col)=>{
    if(typeof col!=='number'){k.add(g,col,pose);return}
    let c=g.attributes.color
    if(!c){c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);g.setAttribute('color',c)}
    rgb.set(col)
    for(let i=0;i<c.count;i++)c.setXYZ(i,rgb.r,rgb.g,rgb.b)
    k.add(g,m.instruments,pose)
 }
 function B(x,y,z,w,h,d,col,a=0,b=0,c=0){
    if(typeof col!=='number')return t.B(x,y,z,w,h,d,col,a,b,c)
    pose.compose(p.set(x,y,z),rot.setFromEuler(e.set(b,a,c,'YXZ')),scale.set(w,h,d))
    paint(box,col)
 }
 function R(x,y,z,X,Y,Z,r,col,n=8){
    if(typeof col!=='number')return t.R(x,y,z,X,Y,Z,r,col,n)
    const d=v.set(X-x,Y-y,Z-z).length()
    if(d<1e-6)return
    if(!rods.has(n))rods.set(n,new T.CylinderGeometry(1,1,1,n))
    pose.compose(p.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5),rot.setFromUnitVectors(up,v.normalize()),scale.set(r,d,r))
    paint(rods.get(n),col)
 }
 return {...t,B,R,bar:(a,b,r,c,n=6)=>R(...a,...b,r,c,n)}
}
function ink86(k){
 const labels=['INTREPID','G R O W L E R','NAVY','U.S. AIR FORCE','AIR FORCE','MARINES','ARMY','RESCUE',
    'WASHROOM','Enterprise','NASA','BRITISH AIRWAYS','G-BOAD','AIR INTAKE','DANGER','JET',
    '06925','101','MG','210','USS INTREPID','603','NAVAL AVIATION','CVS-11',
    'EJECTION SEAT','FUEL','ENGINE','KEEP CLEAR','FIRE','STAIRS','NAVY','577',
    'NY','403','AF 79','F-16','Super TOMCAT','157986','A/C','U.S. COAST GUARD',
    'U.S. ARMY','UNITED STATES','ARMY','RESCUE','102','USCG','MACH   2.02','Blue Angels',
    'GRUMMAN','NAVY','United States','H-34','5','105','NAVY','MARTD ANDREWS',
    'NO STEP','DANGER','CAUTION','WARNING','AU','712','6','NAVY / MARINES']
 const texture=k.tex(1024,1024,g=>{
    for(let i=0;i<labels.length;i++){
       const x=(i%4)*256,y=floor(i/4)*64
       g.save();g.translate(x+128,y+32.479)
       const font=i===9||i===50?'bold 53px Arial':i===11?'bold 63px Georgia':i===36||i===47||i===35?'bold italic 62px Arial':'900 66px Arial'
       g.font=font;g.textAlign='center';g.textBaseline='middle'
       g.fillStyle=[47,52].includes(i)?'#f4b73a':[13,14,18,24,28].includes(i)?'#c32a1b':[0,1,10,19,20,23,29,30,31,35,41,43,46,49,51,54,59].includes(i)?'#f8faf5':'#161f2a'
       g.scale(238/max(.1,g.measureText(labels[i]).width),1)
       g.fillText(labels[i],0,1)
       g.restore()
    }
 })
 const m=new k.T.MeshStandardMaterial({map:texture,alphaTest:.424,roughness:.642,side:k.T.DoubleSide})
 m.userData.noShadow=true
 return m
}
function mark(t,i,x,y,z,w,h,a=0,roll=0){
 if(t.far)return
 const u=(i%4)*.25+.001,v=1-(floor(i*.25)+1)/16+.0014
 const vec=(e,f)=>{
    const dy=e*sin(roll)*w*.5+f*cos(roll)*h*.5,dx=e*cos(roll)*w*.5-f*sin(roll)*h*.5
    return [x+dx*cos(a),y+dy,z-dx*sin(a)]
 }
 t.patch([vec(-1,-1),vec(1,-1),vec(1,1),vec(-1,1)],t.m.ink,[u,v,u+.248,v,u+.248,v+.0597,u,v+.0597])
}
const legend=[
 'INTREPID', 'INTREPID MUSEUM', 'PIER 86', 'SEA    AIR    SPACE', 'ENTRANCE', 'TICKETS', 'MUSEUM STORE', 'WELCOME CENTER',
 'HANGAR DECK', 'FLIGHT DECK', 'AIRCRAFT ELEVATOR', 'ELEVATOR', 'GROWLER', 'CONCORDE', 'SPACE SHUTTLE', 'ENTERPRISE',
 '1   PIER 86', '2   HANGAR DECK','3   FLIGHT DECK','AUTHORIZED PERSONNEL','RESTORATION','NAVIGATION BRIDGE','USS INTREPID','CVS    11',
 'NAVY','U.S. AIR FORCE','UNITED STATES','BRITISH AIRWAYS','G-BOAD','NASA','FLEET AIR ARM','MARINES',
 'A-12 BLACKBIRD','F-16 FIGHTING FALCON','IAI KFIR','F-14 TOMCAT','F-4 PHANTOM II','F-8 CRUSADER','A-6 INTRUDER','F9F COUGAR',
 'E-1 TRACER','TBM AVENGER','A-4 SKYHAWK','MiG-17','MiG-21','F-11 TIGER','HUP RETRIEVER','UH-1 IROQUOIS',
 'AH-1 COBRA','HH-52 SEAGUARD','F-3 DEMON','FJ-3 FURY','F4U CORSAIR','A-1 SKYRAIDER','T-34 MENTOR','AV-8 HARRIER',
 'HANGAR 1','HANGAR 2','HANGAR 3','SPACE EXPLORATION','→    FLIGHT DECK','←    PIER 86','SUBMARINE GROWLER','CAUTION   •   WATCH YOUR STEP'
]
const diffuse={plates:0x757c7e,pavers:0xbcb9ae,paint:0x7c898f,roof:0xe4e6df,timber:0x98826b,metal:0x9aa8ac,glazing:0x293744,lamp:0xffefbb,glass:0x3c5360}
const assets=new WeakMap()
function materials(k){
 if(assets.has(k))return assets.get(k)
 const {T}=k,r=k.rng(861546)
 function texture(n,fn,rough=.779,metal=.017){
   const map=k.tex(n,n,fn)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=k.eco?2:4
   return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal,side:T.DoubleSide})
 }

 function grain(g,n,n0,stripe=false){
    const p=g.getImageData(0,0,n,n),a=p.data
    for(let i=0;i<a.length;i+=4){
       const q=n0*(r()-.5)+(stripe?.47*n0*sin(71.2*floor(i/(4*n))):0)
       a[i]+=q;a[i+1]+=q;a[i+2]+=q
    }
    g.putImageData(p,0,0)
 }
 const plates=texture(512,(g,n)=>{
    g.fillStyle='#797d7e';g.fillRect(0,0,n,n)
    for(let i=0;i<8;i++){
       g.fillStyle=i%2?'#33393715':'#fff9e811';g.fillRect(0,64*i,n,64)
       g.fillStyle='#2a2b2b8a';g.fillRect(0,64*i,n,.831);g.fillRect((i%3)*162,64*i,.763,64)
    }
    for(let i=0;i<410;i++){
       g.fillStyle=i%2?'#27222307':'#ffffea0a'
       g.fillRect(r()*n,r()*n,r()*174+7,r()**2*31+.691)
    }
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=(i+(j%2)*.5+.25)*64,y=(j+.51)*64
       for(const [R,c] of [[5.91,'#454846'],[5.21,'#9e9f97'],[4.3,'#222829']]){
          g.beginPath();g.arc(x,y,R,0,tau);g.fillStyle=c;g.fill()
       }
       g.fillStyle='#999a91';g.fillRect(x-.816,y-4.05,1.632,8.1);g.fillRect(x-4.05,y-.816,8.1,1.632)
    }
    grain(g,n,22)
 },.894)
 const pavers=texture(512,(g,n)=>{
    g.fillStyle='#777570';g.fillRect(0,0,n,n)
    for(let i=0;i<8;i++)for(let j=0;j<16;j++){
       const y=i*64,x=j*32,c=r()*15-7+(j<6?8:j<10?-5:-15)
       g.fillStyle='rgb('+(181+c)+','+(177+c)+','+(168+c)+')';g.fillRect(x+.615,y+.6,31,63)
       g.fillStyle='#fffce72a';g.fillRect(x+1,y+1,30,.936)
    }
    grain(g,n,17)
 })
 const paint=texture(256,(g,n)=>{
    g.fillStyle='#88949a';g.fillRect(0,0,n,n)
    for(let j=0;j<4;j++){
       g.fillStyle='#2a333842';g.fillRect(0,64*j,n,.86);g.fillRect(64*((j+1)%4),64*j,.891,64)
       g.fillStyle='#a2754336'
       for(let i=0;i<6;i++)g.fillRect(r()*n,j*64,r()*2.2,.481+r()**4*37)
    }
    grain(g,n,9)
 },.642,.19)
 const roof=texture(128,(g,n)=>{
    g.fillStyle='#e3e5e1';g.fillRect(0,0,n,n)
    for(let i=0;i<8;i++){
       g.fillStyle='#4a4f5816';g.fillRect(i*16,0,1.26,n)
       g.fillStyle='#ffffff6a';g.fillRect(i*16+1.4,0,.84,n)
    }
    grain(g,n,6)
 },.68)
 const timber=texture(256,(g,n)=>{
    g.fillStyle='#665344';g.fillRect(0,0,n,n)
    for(let j=0;j<24;j++){
       const y=j*n/24,c=r()*25-12
       g.fillStyle='rgb('+(156+c)+','+(138+c)+','+(114+c)+')';g.fillRect(0,y+.76,256,n/24-.833)
       for(let x of [3,253]){g.fillStyle='#33292597';g.fillRect(x,y+4.5,1.41,1.44)}
    }
    grain(g,n,20,true)
 })
 timber.userData.elevator86=true
 const metal=new T.MeshStandardMaterial({color:0x9eaaae,roughness:.521,metalness:.28})
 metal.userData.elevator86=true
 const glazing=new T.MeshStandardMaterial({color:0x374b5c,roughness:.217,metalness:.426})
 // The curved windscreen reflects a sky band and the dark horizon below
 // the observer. The raised seats and canopy bows remain visible behind.
 const shield=new T.MeshStandardMaterial({color:0x528399,roughness:.154,metalness:.448,transparent:true,opacity:.576,depthWrite:false})
 shield.customProgramCacheKey=()=> 'IntrepidAcrylic2'
 shield.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 line86=normalize(vViewPosition);
       vec3 ray86=inverseTransformDirection(reflect(-line86,normal),viewMatrix);
       float rim86=pow(1.-clamp(dot(line86,normal),0.,1.),2.673);
       float sky86=smoothstep(-.07,.21,ray86.y);
       float bar86=smoothstep(.43,.57,ray86.y)*(1.-smoothstep(.54,.71,ray86.y));
       vec3 shine86=mix(vec3(.027,.035,.041),vec3(.289,.501,.782)+.167*bar86,sky86);
       outgoingLight=outgoingLight*.414+shine86*(.731+.541*rim86);
       diffuseColor.a=min(.985,.572+.348*rim86+.098*sky86);
       #include <opaque_fragment>
    `)
 }
 shield.userData.noShadow=true
 const lamp=new T.MeshBasicMaterial({color:0xffedc6,toneMapped:false})
 const glass=new T.MeshStandardMaterial({color:0x7e9eb0,side:T.DoubleSide,roughness:.28,transparent:true,opacity:.22,depthWrite:false})
 const map=k.tex(1024,1024,g=>{
    for(let i=0;i<legend.length;i++){
       const x=i%2*512,y=floor(i/2)*32
       const colors=i>=24&&i<32?['#cbcfcc','#152831']:i===10||i===19||i===63?['#f6b845','#181e22']:
          i>=32&&i<56?['#182430','#f4f2e7']:i===1||i===13||i===14?['#c42e21','#fffaf1']:['#1b3144','#f3f1e6']
       g.fillStyle=colors[0];g.fillRect(x,y,512,32)
       g.font='bold 28px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=colors[1]
       g.save();g.translate(x+256,y+16.6)
       g.scale(461/max(1,g.measureText(legend[i]).width),1)
       g.fillText(legend[i],0,0);g.restore()
    }
 })
 const labels=new T.MeshStandardMaterial({map,roughness:.763})
 const m={plates,pavers,paint,roof,timber,metal,lamp,glass,glazing,shield,labels,ink:ink86(k),dials:dials(k),instruments:instruments(k)}
 m.dials.userData.mechanical86=true
 m.instruments.userData.mechanical86=true
 finishes86(k,m)
 assets.set(k,m)
 return m
}

// Fine broken paint and seams use aircraft-local UVs. A second small atlas
// records the contact penumbras below wings, wheelsets and walls, with a
// separate floor for the flight deck, hangar and the pier.
function finishes86(k,m){
 const {T}=k
 const ao=k.tex(1024,512,(g,w,h)=>{
    g.fillStyle='#fff';g.fillRect(0,0,w,h)
    function shade(level,x,z,rx,rz,a=0,opacity=.531){
       g.save()
       g.translate((x+310)*3.18,(z+(level===2?38:2))*3.18+level*169+5)
       g.rotate(-a);g.scale(rx*3.18,rz*3.18)
       const fade=g.createRadialGradient(0,0,0,0,0,1)
       fade.addColorStop(0,'rgba(0,0,0,'+opacity+')')
       fade.addColorStop(.535,'rgba(0,0,0,'+(opacity*.52)+')')
       fade.addColorStop(1,'rgba(0,0,0,0)')
       g.fillStyle=fade;g.fillRect(-1,-1,2,2)
       g.restore()
    }
    function aircraftShadows(level,rows){
       for(const [id,x,z,a,l,w] of rows){
          const axis=axes(x,z,a)
          shade(level,x,z,.649*l,3.331,a,.576)
          shade(level,...axis.at(-l*.138,0),l*.317,w*.501,a,.349)
          const track=id===32?2.491:min(2.339,w*.5*.357)
          for(let s of S){
             shade(level,...axis.at(-l*.104,track*s),1.051,.547,a,.842)
          }
          shade(level,...axis.at(l*.306,0),.799,.49,a,.761)
       }
    }
    aircraftShadows(0,flightRow);aircraftShadows(1,lowerCraft)
    for(let [u,v,r,d,a] of planeZones.slice(0,26))shade(0,u,v,r*1.1,d+.344,a,.286)
    for(let x=-157;x< -121;x+=3.024)shade(0,x,39.636,6.437,6.917,0,.601)
    for(let x=-196;x< -166;x+=4.112)shade(0,x,35.59,8.579,10.983,0,.52)
    for(let [x,z,w,d] of shuttleProps)shade(0,...hangar86.at(x,z),w*1.293+.83,d*1.271+.92,hangar86.a,.651)
    for(let s of S)for(let x=-33;x<33;x+=3.844)shade(0,...hangar86.at(x,s*13.313),6.416,1.821,hangar86.a,.552)
    for(let x=-252;x<=-66;x+=2.721)for(let z of [hangarFront,hangarBack])shade(1,x,z,4.617,2.413,0,.698)
    for(let [x,z,l,d,a] of pierFixtures)shade(2,x,z,l+1.28,d+.813,a,.493)
    for(let [x,z,l,d] of silhouettes)shade(2,x,z,l+2.643,d+2.136,0,.42)
    shade(2,concordeP.x,concordeP.z,31,2.761,concordeP.a,.388)
    shade(2,...concordeP.at(-8.81,0),18.321,13.872,concordeP.a,.467)
 })
 ao.colorSpace=T.NoColorSpace;ao.minFilter=T.LinearFilter;ao.generateMipmaps=false
 const map=k.tex(256,256,(g,n)=>{
    const rnd=k.rng(86172)
    g.fillStyle='#f7f8fa';g.fillRect(0,0,n,n)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
       const x=j*n/3,y=i*64
       g.fillStyle='rgba(51,54,61,'+(rnd()*.038)+')';g.fillRect(x,y,n/3,64)
       g.fillStyle='#22273283';g.fillRect(x,y,.694,64)
       g.fillStyle='#31373e77';g.fillRect(x,y,n/3,.627)
       g.fillStyle='#ffffffdb';g.fillRect(x+1.218,y,.719,64)
       for(let u=0;u<8;u++){
          g.fillStyle='#555b6494'
          g.fillRect(x+2.34,y+4.31+u*8,1.363,1.21)
          g.fillRect(x+5.49+u*10.56,y+2.67,1.101,1.219)
       }
    }
    for(let i=0;i<323;i++){
       g.fillStyle='#6158440b';g.fillRect(rnd()*n,rnd()*n,2.63+rnd()**3*46,.311+rnd())
    }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=k.eco?2:4
 m.skin=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.217,roughness:.569})
 for(let name of ['skin','plates','pavers']){
    const material=m[name]
    material.customProgramCacheKey=()=> 'IntrepidPaint4'+name
    material.onBeforeCompile=shader=>{
       shader.uniforms.foot86={value:ao}
       shader.vertexShader='varying vec3 pos86;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vec3 w86=(modelMatrix*vec4(transformed,1.)).xyz;
           vec2 q86=w86.xz+vec2(2335.612,4000.);
           pos86=vec3(dot(q86,vec2(.9980083,-.0630801)),w86.y,dot(q86,vec2(.0630801,.9980083)));
       `)
       shader.fragmentShader='varying vec3 pos86; uniform sampler2D foot86;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec2 u86=pos86.xz;
          float h86=pos86.y;
          float eye86=abs(dot(normalize(vViewPosition),normal));
          float hang86=step(8.94,h86)*step(h86,16.86)*step(12.79,u86.y)*step(u86.y,42.004)*step(u86.x,-64.5)*step(-255.4,u86.x);
          vec2 p86=mat2(.99502,.099704,-.099704,.99502)*(u86+vec2(244.656,-29.709));
          float pod86=step(17.359,h86)*step(abs(p86.x),34.34)*step(abs(p86.y),13.922);
          float daylight86=1.-smoothstep(.056,5.241,u86.y-12.799);
          float lamp86=1.-smoothstep(.02,3.79,length(mod(u86-vec2(-253.677,17.099)+vec2(4.0275,3.43),vec2(8.055,6.86))-vec2(4.0275,3.43)));
          float glow86=1.-smoothstep(0.,3.358,abs(mod(p86.x+34.13+1.9,3.8)-1.9));
          vec3 hangL86=vec3(.376,.374,.364)*(.931+.451*lamp86)+vec3(.29,.334,.38)*daylight86;
          vec3 spotL86=vec3(.341,.404,.624)*(.617+.734*glow86);
          ${name==='skin'?`
          vec3 wash86=outgoingLight*.899+diffuseColor.rgb*hangL86+vec3(.009,.011,.016);
          outgoingLight=mix(outgoingLight,wash86,hang86);
          vec3 tint86=outgoingLight*.704+diffuseColor.rgb*spotL86+vec3(.021,.033,.059)*glow86;
          outgoingLight=mix(outgoingLight,tint86,pod86);
          outgoingLight+=vec3(.026,.035,.048)*pow(max(0.,1.-eye86),2.8);
          `:`
          float slice86=${name==='plates'?'hang86':'2.'};
          vec2 atlas86=vec2((u86.x+310.)*3.18,(u86.y+${name==='plates'?'2.':'38.'})*3.18+slice86*169.+5.);
          vec2 uv86=atlas86/vec2(1024.,512.);
          float contact86=texture2D(foot86,vec2(uv86.x,1.-uv86.y)).r;
          vec3 bay86=outgoingLight*.708+diffuseColor.rgb*hangL86*.886+vec3(.022,.02,.018)*lamp86;
          outgoingLight=mix(outgoingLight,bay86,hang86);
          vec3 podL86=outgoingLight*.401+diffuseColor.rgb*spotL86*.35+vec3(.008,.016,.038)*glow86;
          outgoingLight=mix(outgoingLight,podL86,pod86);
          float fres86=max(0.,1.-eye86);
          outgoingLight+=vec3(.048,.061,.074)*fres86*fres86*(.44+.716*lamp86);
          outgoingLight*=.241+.759*contact86;
          `}
          #include <opaque_fragment>
       `)
    }
 }
}
function coated(t){
 if(t.far)return t
 const mat=t.m.skin,rgb=new t.T.Color()
 // Boxes and signs stay in the shared kit batches. Curved surfaces and
 // swept panels carry a painted UV measured in the local airframe frame.
 const sheet=(p,I,m,uv,colors)=>{
    if(typeof m!=='number')return t.sheet(p,I,m,uv,colors)
    rgb.set(m)
    const data=new Float32Array(p.length),tex=new Float32Array(p.length*2/3)
    for(let i=0,j=0;i<p.length;i+=3,j+=2){
       tex[j]=p[i]*.284+.129*p[i+1]
       tex[j+1]=p[i+1]*.473+p[i+2]*.354
       data[i]=rgb.r;data[i+1]=rgb.g;data[i+2]=rgb.b
    }
    t.sheet(p,I,mat,tex,data)
 }
 return {...t,sheet}
}
function build(k,b,cfg,lod=0){
 const {T,box:B,rod:R,group:G}=k,near=lod===0,far=lod===2,fine=near&&!k.eco
 const m=cfg.paint?cfg.paint(k,lod):far?diffuse:materials(k)
 function sheet(p,I,mat,uv,rgb){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    if(rgb)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(I);g.computeVertexNormals();k.add(g,mat);g.dispose()
 }
 function patch(points,mat,uv,reverse=false){
    sheet(points.flat(),points.length===3?(reverse?[0,2,1]:[0,1,2]):(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]),mat,uv)
 }
 function top(points,y,mat,d=3.276,a=0){
    const c=cos(a)/d,s=sin(a)/d
    const uv=points.flatMap(([x,z])=>[x*c-z*s,x*s+z*c])
    patch(points.map(([x,z])=>[x,y,z]),mat,uv)
 }
 function box(i,j,x,z,mat,y=0,d=3.276,angle=0){top([[i,x],[i,z],[j,z],[j,x]],y,mat,d,angle)}
 function beam(a,b,w,h,col,ex=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,z)
    if(hypot(d,y)<.0001)return
    B((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,h,hypot(d,y)+ex,col,atan2(x,z),-atan2(y,d))
 }
 function bar(a,b,r,col,n=6){R(...a,...b,r,col,n)}
 const t={k,b,T,B,R,G,m,near,fine,far,patch,top,box,sheet,beam,bar}
 G(b.x,0,b.z,b.ry,()=>G(-cfg.x,0,-cfg.z,0,()=>cfg.make(t)))
}
function guest(k,x,y,z,angle,seat,role='view'){
 const p=k.frame().elements
 ;(k.parent.userData.diners??=[]).push([p[12]+p[0]*x+p[8]*z,p[14]+p[2]*x+p[10]*z,atan2(p[8],p[10])+angle,p[13]+y,seat,role==='diner',.049*sin(x+z),false,role])
}
// A common set of loft stations gives the submarine, sails and airframes
// rounded sections without a separate mesh and draw call for every feature.
function loft(t,stations,mat,n=t.far?6:t.fine?16:10,power=1){
 const p=[],uv=[],I=[]
 const mod=u=>power===1?u:Math.sign(u)*abs(u)**power
 for(let j=0;j<stations.length;j++){
    const [x,y,z,w,h=w]=stations[j]
    for(let i=0;i<n;i++){
       const a=tau*(i+.5)/n
       p.push(x,y+h*mod(cos(a)),z+w*mod(sin(a)));uv.push(x*.163,i/n)
       const l=j*n+i,r=j*n+(i+1)%n
       if(j)I.push(l-n,r-n,r,l-n,r,l)
       if(i>0&&i<n-1){
          if(!j)I.push(0,i+1,i)
          if(j===stations.length-1)I.push(j*n,l,r)
       }
    }
 }
 t.sheet(p,I,mat,uv)
}
function pill(t,x,y,z,l,h,d,mat,n=t.fine?12:8){
 const rows=[]
 for(let i=0;i<=n;i++){
    const a=pi*i/n
    rows.push([x-l*cos(a),y,z,d*max(.006,sin(a)),h*max(.006,sin(a))])
 }
 loft(t,rows,mat,n)
}
function type(t,i,x,y,z,w,h,a=0){
 if(t.far)return
 const u=(i%2)*.5+.001,v=1-(floor(i*.5)+1)/32+.0012
 const c=cos(a)*w*.5,s=sin(a)*w*.5,h2=h*.5
 t.patch([[x-c,y-h2,z+s],[x+c,y-h2,z-s],[x+c,y+h2,z-s],[x-c,y+h2,z+s]],
   t.m.labels,[u,v,u+.498,v,u+.498,v+.02885,u,v+.02885])
}
function rail(t,x,z,u,v,y,Y=y,h=1.074,paint=alloy,step=2.142,base=true){
 const {near,far,B,beam,bar}=t
 const d=hypot(u-x,v-z),point=(f,a)=>[mix(x,u,f),mix(y,Y,f)+a,mix(z,v,f)]
 if(d<.035)return
 if(base)beam(point(0,.066),point(1,.066),.079,.126,paint)
 if(far)return
 const pieces=ceil(d/(near?step:step*1.513)),a=atan2(u-x,v-z)
 beam(point(0,h),point(1,h),.061,.051,paint)
 for(const level of near?[.34,.667]:[.478])beam(point(0,h*level),point(1,h*level),.031,.034,paint)
 for(let i=0;i<=pieces;i++){
    const p=point(i/pieces,h*.5)
    B(...p,.053,h,.061,paint,a)
 }
}
function circle(t,x,y,z,r,width,mat,n=t.near?44:26,A=0,arc=tau){
 const p=[],I=[]
 for(let i=0;i<=n;i++){
    const a=A+arc*i/n
    for(let k of [r,r-width])p.push(x+cos(a)*k,y,z+sin(a)*k)
    const j=i*2
    if(i)I.push(j-2,j+1,j,j-2,j-1,j+1)
 }
 t.sheet(p,I,mat)
}
function line(t,x,z,u,v,w,y,mat){
 const d=hypot(u-x,v-z),a=(v-z)*w*.5/d,b=(x-u)*w*.5/d
 t.top([[x+a,z+b],[x-a,z-b],[u-a,v-b],[u+a,v+b]],y,mat)
}
function clearOf(x,z,areas,r=.232){
 for(const q of areas)if(rectTest(q,x,z,r))return false
 return true
}

// Pier 86. The berth and the quay use fixed vertical datums, independent
// of the elevation raster's interpolation between land and river returns.
const flightY=17.361,hangarY=9.017,pierY=2.838,AX=-149,AZ=20,px=-86.408,pz=-8.661
const platform={x:-135.119,z:7.647,r:9.144,d:5.182,y:flightY,ride:null}
const hangarFront=12.829,hangarBack=41.938
const shipRibs=[
 [-289.222,18.224,44.106],[-285.182,17.639,47.119],[-232,10.019,47.467],[-209,6.68,47.547],
 [-174,1.285,45.25],[-154,-.117,46.174],[-146,-.102,47.462],[-144.327,-.011,47.714],
 [-144.326,12.829,47.714],[-125.906,12.829,46.576],[-125.905,.082,46.576],[-124.182,8.837,46.634],
 [-119.285,10.376,45.067],[-93.207,10.376,44.277],[-89.204,12.191,44.117],[-63.907,12.191,44.117],
 [-57.428,10.465,44.077],[-22.832,10.465,44.077],[-17.634,13.148,42.188]
]
function deckBounds(x){
 if(x<shipRibs[0][0]||x>shipRibs.at(-1)[0])return null
 for(let i=1;i<shipRibs.length;i++){
    const [X,a,b]=shipRibs[i]
    if(x>X)continue
    const [q,A,B]=shipRibs[i-1],f=(x-q)/(X-q)
    return [mix(A,a,f),mix(B,b,f)]
 }
 return null
}
const stair86=[-110.376,-171.33,-229.34]
const towerWidth=1.558,stairTop=-5.314,stairToe=-13.053,stairSteps=19,stairAxis=1.196
const liftShell=[px,pz,2.814,3.068]
const planeZones=[],lowerZones=[]
const hangarAccess=[px,...stair86]
const shutterW=4.186,passW=1.23
function isLanding(x,z,d){
 return abs(x-platform.x)<platform.r-d&&between(z,platform.z-platform.d+d,hangarFront+.354)
}
function gallery(x,z,eye){
 if(!between(x,-233,-83)||!between(z,-15.579,hangarFront+.071))return null
 const foot=eye-1.655
 if(abs(x-px)<liftShell[2]){
    if(between(z,pz-liftShell[3],pz+liftShell[3])||abs(x-px)<1.665&&z>=pz){
       return foot>13?flightY:foot>6?hangarY:z<=pz+liftShell[3]?pierY:null
    }
 }
 for(const q of stair86){
    const u=x-q
    if(abs(u)>2.417)continue
    if(z<stairToe)return (hangarY+pierY)*.5
    if(z<stairTop){
       const j=clamp(floor((stairTop-z)*stairSteps/(stairTop-stairToe)),0,stairSteps-1)
       return mix(pierY,hangarY,(u<0?j+1:2*stairSteps-j)/(2*stairSteps))
    }
    if(z<=stairTop+2.706&&foot>5.71||abs(u)<1.424&&foot>5.71)return hangarY
 }
 return null
}
function towerBlock(x,z,eye){
 if(!between(x,-233,-82)||!between(z,-15.933,hangarFront+.155))return false
 const foot=eye-1.655
 if(rectTest(liftShell,x,z,.19)){
    if(abs(x-px)>2.443)return true
    if(z<pz-2.713&&(foot>5.76||abs(x-px)>1.42))return true
    if(z>pz+2.7&&(foot<5.76||abs(x-px)>1.239))return true
 }
 if(foot>5.76&&abs(x-px)<2.044&&abs(x-px)>1.296&&z>=pz+2.7)return true
 for(const q of stair86){
    const u=x-q,d=abs(u)
    if(d>2.695)continue
    if(z<stairToe-.016)return d>2.11||z< -15.2
    if(z<=stairTop){
       if(d>2.115||d<.244)return true
       if(z>stairTop-.94&&u>0&&foot<4.629)return true
    }else if(z<=stairTop+2.996){
       if(foot<5.73){if(d>2.186&&z<stairTop+.328)return true}
       else if(d>2.08||z>stairTop+2.318&&d>1.062)return true
    }else if(foot>5.73&&d<1.721&&d>1.062)return true
 }
 return false
}
function deckWalk(x,z,eye){
 if(!between(x,-290,-16)||!between(z,-15.65,48.13))return null
 const foot=eye-1.655,upper=foot>13.193
 if(z<hangarFront+.07){
    const Y=gallery(x,z,eye)
    if(Y!==null&&(!upper||Y===flightY))return Y
    if(isLanding(x,z,0)){
       if(foot<6)return null
       return upper?flightY:hangarY
    }
 }
 if(upper){
    const pod=podFloor(x,z,eye)
    if(pod!==null)return pod
    const H=navFloor(x,z,eye)
    if(H!==null)return H
    const b=deckBounds(x)
    if(b&&between(z,b[0],b[1]))return flightY
 }
 if(foot>=6&&foot<13.193&&between(x,-255.19,-64.61)&&between(z,hangarFront,hangarBack))return hangarY
 return null
}
function shipBlock(x,z,eye){
 if(!between(x,-290,-16)||!between(z,-16,48.6))return false
 const foot=eye-1.655
 if(towerBlock(x,z,eye))return true
 if(foot<6)return false
 const upper=foot>13.193
 if(isLanding(x,z,-.295)){
    return abs(x-platform.x)>platform.r-.376||z<platform.z-platform.d+.369
 }
 if(upper){
    if(abs(x-px)<1.296&&z<=13.04)return false
    const b=deckBounds(x)
    if(!b)return false
    if(z>=b[0]-.724&&z<=b[1]+.824&&(z<b[0]+.374||z>b[1]-.374||x> -18.046||x< -288.844))return true
    return islandBlock(x,z,eye)||foot<navY-.68&&(!clearOf(x,z,planeZones)||fabricBlock(x,z,eye))
 }
 if(between(x,-255.5,-64.23)&&between(z,hangarFront-.352,hangarBack+.31)){
    if(z<hangarFront+.369){
       for(const u of hangarAccess)if(abs(x-u)<(u===px?1.296:1.062))return false
       return true
    }
    if(x< -254.812||x> -64.992||z>hangarBack-.372)return true
    return !clearOf(x,z,lowerZones)
 }
 return false
}
function calls86(){
 const rides=[]
 const levels=[[1,pierY,'Pier 86'],[2,hangarY,'Hangar deck'],[3,flightY,'Flight deck']]
 for(let [fromFloor,y,landingLabel] of levels)for(let [toFloor,D,name] of levels){
    if(fromFloor===toFloor)continue
    const heading=toFloor===1?0:pi
    const x=px-AX,z=pz-AZ
    rides.push({x,z,y,r:1.757,name,bank:'Intrepid Museum',building:'Intrepid Museum',cabin:'intrepid',
       duration:2.941+abs(y-D)*.157,fromFloor,toFloor,landingLabel,deckLabel:name,
       to:{x,z,y:D,yaw:heading,pitch:-.019,fov:68}})
    if(fromFloor===1||toFloor===1)continue
    const X=platform.x-AX,Z=platform.z-AZ
    const call={x:X,z:Z,y,r:3.786,name:'aircraft elevator to '+name.toLowerCase(),building:'Intrepid Museum',
       deckLabel:name,landingLabel,fromFloor,toFloor,duration:10,openAir:true,glassCabin:true,turns:0,
       skipLabel:'Skip aircraft elevator ride',
       to:{x:X,z:Z,y:D,yaw:pi,pitch:-.038,fov:68},
       progress(t){platform.ride=call;platform.y=mix(y,D,t)},
       leave(arrived){platform.ride=null;platform.y=arrived?D:y}}
    rides.push(call)
 }
 return rides
}
const elevatorPoint=world(platform.x,platform.z)
function view86(g,eye){
 if(!g||!eye)return
 if(!platform.ride&&abs(eye.x-elevatorPoint[0])<57&&abs(eye.z-elevatorPoint[1])<44){
    if(abs(eye.y-(hangarY+1.655))<2.54)platform.y=hangarY
    else if(abs(eye.y-(flightY+1.655))<2.54)platform.y=flightY
 }
 if(!g.userData.elevatorMesh)g.userData.elevatorMesh=g.children.filter(p=>p.material?.userData?.elevator86)
 const delta=platform.y-flightY
 for(const p of g.userData.elevatorMesh)if(p.matrix.elements[13]!==delta){
    p.matrix.makeTranslation(0,delta,0);p.matrixWorldNeedsUpdate=true
 }
}
// Hurricane bow, pronounced flare, mooring ports and two catapult bridles.
// The centre surface of each ring flattens just below the identification.
function bow86(t){
 const {B,R,G,m,patch,bar,beam,near,fine,far}=t
 const rows=[
  [-17.253,-.957,.336],[-17.162,.961,.398],[-16.947,3.242,.558],[-16.672,6.473,.956],
  [-16.425,8.489,1.49],[-16.347,10.612,2.22],[-16.279,12.218,4.69],[-16.179,13.47,7.322],
  [-16.153,14.351,9.296],[-16.141,15.183,10.825],[-16.219,16.212,12.69],[-16.309,17.303,14.442]
 ]
 const center=27.613
 const count=far?6:18
 const pos=(q,s)=>{
    const [x,y,w]=rows[q],f=abs(s)
    return [x-(q<6?.62*f*f:q>7?.69*f**4:.7*f**3),y,center+s*w]
 }
 const p=[],uv=[],I=[]
 for(let i=0;i<rows.length;i++)for(let j=0;j<=count;j++){
    const [x,y,z]=pos(i,j*2/count-1)
    p.push(x,y,z);uv.push(z*.077,y*.079)
    if(i&&j){
       const b=i*(count+1)+j,a=b-count-1
       I.push(a-1,b-1,b,a-1,b,a)
    }
 }
 t.sheet(p,I,m.paint,uv)
 const top=rows.length-1
 for(let s of S)for(let i=1;i<=top;i++){
    const old=(q)=>{
       const [x,y,w]=rows[q]
       return [-21.149,y,center+s*max(.241,min(14.638,w+(q<6?1.621:1.758)))]
    }
    const quad=[pos(i-1,s),pos(i,s),old(i),old(i-1)]
    patch(quad,m.paint,quad.flatMap(([x,y,z])=>[(x+z*s)*.111,y*.102]),s===-1)
 }
 for(let i=0;i<count;i++){
    const a=pos(top,i*2/count-1),b=pos(top,(i+1)*2/count-1)
    patch([a,[-18.084,17.305,a[2]],[-18.084,17.305,b[2]],b],zinc)
 }
 if(far)return
 mark(t,0,-16.075,15.811,28.215,6.843,1.303,half)
 for(let i of [1,3,5,7,8,10]){
    for(let j=0;j<(near?12:5);j++){
       const n=near?12:5,p=pos(i,j*2/n-1),q=pos(i,(j+1)*2/n-1)
       beam(p,q,.047,.035,0x62727a)
    }
 }
 for(let s of S){
    const v=center+s*9.273
    const root=[-16.93,16.944,v],tip=[-9.212,17.108,v]
    const cross=[-10.118,15.948,v]
    const left=[-19.436,17.063,v+s*3.918],right=[-18.998,17.064,v-s*4.213]
    for(let q of [left,right])patch([q,tip,cross,[-18.316,14.812,v]],m.paint,[0,0,1,0,1,.471,.127,.781])
    patch([left,right,tip],steel,null,s===-1)
    bar(root,tip,.172,silver,8)
    R(-10.983,16.876,v,-9.073,17.096,v,.173,carbon,7)
    for(let i=0;i<6;i++)B(-10.196-i*.579,16.707-i*.051,v+s*.189,.219,.318,.274,alloy)
    const port=[-16.303,11.337,center+s*2.096],cable=[3.22,1.841,s===-1?8.081:45.902]
    R(-16.802,11.338,port[2],-16.191,11.338,port[2],.43,alloy,12)
    R(-16.187,11.338,port[2],-16.159,11.338,port[2],.338,black,11)
    for(let i of S)bar([port[0],port[1]+i*.094,port[2]],cable,.064,0xbba988,6)
    const z=center+s*1.403
    R(-18.983,8.556,z,-16.612,8.556,z,1.042,alloy,14)
    R(-16.573,8.556,z,-16.431,8.556,z,.788,carbon,13)
    R(-16.405,8.549,z,-16.17,8.549,z,.571,steel,11)
    B(-16.061,7.666,z,.396,1.935,.383,gun,.282*s)
    R(-16.137,6.761,z-1.101,-16.137,6.761,z+1.101,.221,alloy)
    for(let i of S)beam([-16.123,6.681,z+.562*i],[-15.926,7.262,z+1.064*i],.246,.298,alloy)
 }
 for(let j=0;j<17;j++){
    const v=center-7.622+.953*j
    B(-16.224,16.861,v,.161,.123,.166,gun)
    if(fine)R(-16.078,16.841,v,-15.995,16.841,v,.044,alloy,6)
 }
}
const hull86=[
 // longitudinal station, half breadth at waterline, hangar deck, forecastle
 [-286.728,3.912,9.561,11.3],[-278.726,8.638,12.479,11.61],[-263.558,12.251,14.327,13.97],[-255.19,13.902,14.554,14.554],
 [-229.174,15.111,14.554,14.554],[-193.775,15.657,14.554,14.554],[-116.113,15.639,14.554,14.554],
 [-81.331,14.684,14.554,14.554],[-64.61,12.828,14.554,14.554],[-47.131,9.338,13.095,14.047],
 [-33.017,5.914,10.768,12.242],[-24.677,2.412,7.713,10.206],[-18.616,.37,3.046,8.947],[-17.718,.288,1.965,8.661]
]
const islandCenter=(hangarFront+hangarBack)*.5
function hull(t){
 const {B,R,G,near,far,fine,m,patch,beam,bar,box,top}=t
 for(let i=1;i<hull86.length;i++){
    const a=hull86[i-1],b=hull86[i]
    for(let s of S){
       const side=(q,u)=>[q[0],u===0?-1.028:u===1?.62:u===2?hangarY:flightY-.692,islandCenter+s*q[u===0?1:u]]
       for(let u=0;u<3;u++){
          if(u===2&&i>=4&&i<=8&&!far)continue
          const A=side(a,u),B=side(b,u),C=side(b,u+1),D=side(a,u+1)
          const scale=.097
          patch([A,B,C,D],u===0?0x262a2e:m.paint,[a[0]*scale,A[1]*scale,b[0]*scale,B[1]*scale,b[0]*scale,C[1]*scale,a[0]*scale,D[1]*scale],s===-1)
          if(!far&&u===1){
             const f=(q,a)=>[q[0],a,islandCenter+s*(mix(q[1],q[2],(a-.62)/(hangarY-.62))+.031)]
             for(let h of [2.381,6.544])beam(f(a,h),f(b,h),.073,.047,gun)
          }
       }
    }
    if(!far)continue
    const w=14.492
    top([[a[0],islandCenter-w],[a[0],islandCenter+w],[b[0],islandCenter+w],[b[0],islandCenter-w]],hangarY-.445,zinc)
 }
 for(const q of [hull86[0],hull86.at(-1)]){
    const x=q[0],P=(s,i,y)=>[x,y,islandCenter+s*q[i]]
    for(let j=0;j<3;j++){
       const y=[-1.028,.62,hangarY][j],Y=[.62,hangarY,flightY-.692][j],J=max(1,j)
       patch([P(-1,J,y),P(1,J,y),P(1,j+1,Y),P(-1,j+1,Y)],j===0?black:zinc,null,x> -80)
    }
 }
 if(far)return
 for(const side of S){
    const z=side>0?hangarBack:hangarFront
    const openings=side<0?[...hangarAccess.map(x=>[x-2.047,x+2.047]),[platform.x-platform.r-.072,platform.x+platform.r+.072]].sort((a,b)=>a[0]-b[0]):[]
    const wall=(x,X,y,Y)=>{
       if(X<=x+.01)return
       const p=[[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]]
       patch(p,m.paint,p.flatMap(([x,y])=>[x*.114,y*.114]),side<0)
    }
    let last=-255.19
    for(const [a,b] of openings){
       wall(last,a,hangarY,flightY-.694)
       const h=b-a>10?5.895:3.63
       wall(a,b,hangarY+h,flightY-.694)
       B((a+b)*.5,hangarY+h-.123,z,b-a,.243,.317,gun)
       for(let x of [a+.09,b-.09])B(x,hangarY+h*.5,z,.174,h,.338,steel)
       last=b
    }
    wall(last,-64.61,hangarY,flightY-.694)
    const H=hangarY+3.453
    for(let x=-252.5;x<=-65;x+=3.245){
       if(openings.some(([a,b])=>x>a-.351&&x<b+.351))continue
       B(x,H,z+side*.167,.196,6.921,.293,zinc)
       if(near){
          B(x,H,z+side*.318,.287,6.933,.069,alloy)
          B(x,H-3.28,z+side*.285,.341,.287,.394,gun)
          R(x,H+1.946,z+side*.096,x,H+1.946,z+side*.206,.203,carbon,8)
          R(x,H+1.946,z+side*.205,x,H+1.946,z+side*.289,.155,black,8)
       }
    }
    if(near)for(let x of [-268,-242,-221,-181,-159,-128,-96,-69,-52]){
       let w=15.15
       if(x===-268)w=12.457
       if(x===-52)w=12.393
       B(x,6.246,islandCenter+side*w,5.549,.131,1.272,gun)
       rail(t,x-2.729,islandCenter+side*(w+.596),x+2.729,islandCenter+side*(w+.596),6.312)
       for(let i of S)beam([x+i*1.87,5.048,islandCenter+side*(w-.533)],[x+i*1.87,6.185,islandCenter+side*(w+.524)],.087,.096,zinc)
    }
 }
 // Steel flanges and gussets below the projecting deck.
 for(let x=-284;x< -25;x+=near?3.218:6.436){
    const [l,r]=deckBounds(x)
    for(let side of S){
       const v=side>0?r:l,extent=side*(v-islandCenter)
       if(extent<14.793||side<0&&between(x,-145,-125))continue
       const a=islandCenter+side*14.402
       B(x,flightY-.963,(v+a)*.5,.163,.558,extent-14.382,steel)
       if(near){
          beam([x,flightY-clamp(extent*.192,2.32,6.343),a],[x,flightY-1.159,v-side*.947],.193,.205,zinc)
          B(x,flightY-1.231,(v+a)*.5,.269,.073,extent-14.376,alloy)
       }
    }
 }
 for(const [x,z] of [[-42,39.55],[-43.716,15.422],[-276,39.41]]){
    const side=z>25?1:-1
    R(x,10.649,z-side*1.442,x,10.649,z+side*.392,.958,steel,12)
    R(x,10.649,z+side*.393,x,10.649,z+side*.449,.699,carbon,12)
    for(let d of [0,.724])R(x+d,9.833,z+side*.543,x-.212+d,7.944,z+side*.531,.184,gun,7)
    beam([x-1.08,8.462,z+side*.611],[x+.913,7.571,z+side*.599],.334,.35,gun)
 }

}
function flight(t){
 const {near,fine,far,top,box,m,B,beam,patch}=t,Y=flightY
 for(let i=1;i<shipRibs.length;i++){
    const [x,a,b]=shipRibs[i-1],[X,A,D]=shipRibs[i]
    const p=[[x,a],[x,b],[X,D],[X,A]]
    top(p,Y,m.plates,9.754)
    if(!far)top(p.slice().reverse(),Y-.711,zinc)
    for(let [z,Z,s] of [[a,A,-1],[b,D,1]]){
       const d=hypot(X-x,Z-z)
       if(d<.01)continue
       patch([[x,Y-.711,z],[X,Y-.711,Z],[X,Y,Z],[x,Y,z]],steel,null,s<0)
       if(d<2.615||s<0&&abs(z-hangarFront)<.01)continue
       if(s<0&&x<px&&X>px){
          rail(t,x,z,px-1.66,z,Y);rail(t,px+1.66,z,X,Z,Y)
       }else if(s<0&&between(x,-144.328,-125.904)){
          if(Z<11)rail(t,x,z,X,Z,Y)
       }else rail(t,x,z,X,Z,Y)
       if(!far&&abs(Z-z)<5){
          const v1=z-s*.348,v2=Z-s*.348
          line(t,x,v1,X,v2,.123,Y+.019,ivory)
       }
    }
 }
 for(let [x,a,b] of [shipRibs[0],shipRibs.at(-1)]){
    B(x,Y-.362,(a+b)*.5,.193,.682,b-a,zinc)
    rail(t,x,a,x,b,Y)
 }
 bow86(t)
 if(far)return
 for(const [a,b] of [[-281.5,-216],[-207.09,-193.21],[-162.4,-108.213],[-107.914,-21.405]]){
    for(let x=a;x<b-.861;x+=5.937)box(x,min(x+3.203,b),26.891,27.237,ivory,Y+.027)
 }
 for(let z of [20.556,34.18]){
    box(-112.64,-18.12,z-.11,z+.11,gun,Y+.021)
    if(near)box(-112.62,-18.14,z-.038,z+.038,black,Y+.04)
 }
 for(let s of S){
    line(t,-208.897,25.466+s*5.27,s<0?-146.331:-123.773,s<0?10.974:18.191,.189,Y+.025,white)
    if(near)line(t,-206.331,25.099+s*5.017,s<0?-146.107:-123.384,s<0?11.191:17.882,.093,Y+.027,honey)
 }
 for(let [x,z] of [[-201.716,21.671],[-173.736,17.745],[-151.318,14.401],[-120.314,26.258],[-82.193,27.169],[-50.716,27.241]]){
    circle(t,x,Y+.05,z,3.231,.191,white)
    line(t,x-1.176,z,x+1.174,z,.212,Y+.057,ivory)
    line(t,x,z-1.176,x,z+1.176,.212,Y+.063,ivory)
 }
 // Twin catapult shoes reach the bow beyond the visitor rail.
 for(let z of [20.51,34.189]){
    box(-47.3,-19.166,z-.139,z+.139,black,Y+.074)
    for(let s of S)box(-47.244,-19.197,z+s*.271-.043,z+s*.271+.043,alloy,Y+.051)
 }
 {
    const x=-98.532,z=18,w=10.181,d=12.26
    for(let s of S){
       box(x-w*.5,x+w*.5,z+s*d*.5-.052,z+s*d*.5+.052,white,Y+.028)
       box(x+s*w*.5-.053,x+s*w*.5+.053,z-d*.5,z+d*.5,white,Y+.043)
    }
 }
}
function aircraftLift(t){
 const {B,R,G,near,far,fine,m,beam,bar,box}=t,{x,z,r,d}=platform,Y=flightY
 G(x,Y,z,0,()=>{
    box(-r,r,-d,d,m.timber,0,3.419)
    const col=m.metal
    B(0,-.233,0,2*r,.406,2*d,col)
    for(let s of S){
       B(s*(r-.12),-.574,0,.202,.521,2*d,col)
       B(0,-.541,s*(d-.116),2*r,.391,.218,col)
    }
    if(far)return
    for(let i=0;i<=6;i++){
       const a=mix(-r+.33,r-.33,i/6)
       B(a,-.661,0,.156,.497,2*d-.356,col)
       beam([a,-.617,-d+.183],[a,-1.972,d-.196],.159,.197,col)
       B(a,-1.236,d-.231,.167,1.566,.263,col)
       if(!near)continue
       for(let j=0;j<4;j++)beam([a,-.841,mix(-d+.325,d-.34,(j+.34)/4)],[a,-.912-(j+.77)*.224,mix(-d+.31,d-.27,(j+.89)/4)],.071,.097,col)
    }
    rail(t,-r+.057,-d+.06,r-.057,-d+.06,0,0,1.139,col,1.79)
    for(let s of S){
       rail(t,s*(r-.057),-d+.065,s*(r-.057),d-.083,0,0,1.139,col,1.71)
       for(let f of [1.004,1.249])B(s*(r-f),.028,0,.073,.046,d*2-.14,col)
       if(near)for(let i=0;i<13;i++)B(s*(r-1.12),.049,mix(-d+.51,d-.42,i/12),.223,.022,.093,col)
    }
    for(let i=0;i<10;i++)B(mix(-r+.923,r-.924,i/9),.015,d-.378,1.009,.034,.176,col)
 })
 if(far)return
 for(let y of [flightY,hangarY]){
    for(let s of S){
       const u=x+s*(r+.484)
       B(u,y+.714,hangarFront+.198,.415,1.423,.613,zinc)
       B(u,y+1.409,hangarFront+.198,.545,.162,.696,steel)
       B(u,y+1.524,hangarFront+.196,.229,.31,.167,honey)
       B(u,y+.817,hangarFront+.557,.226,.536,.122,black)
       R(u,y+.946,hangarFront+.608,u,y+.946,hangarFront+.644,.066,red,8)
       R(u,y+.713,hangarFront+.608,u,y+.713,hangarFront+.644,.053,white,8)
       type(t,10,u,y+1.832,hangarFront+.751,2.741,.36)
       box(u-1.497,u+1.493,hangarFront+.845,hangarFront+.994,honey,y+.031)
    }
    for(let i=0;i<37;i++){
       const u=x-r+.191+i*(2*r-.397)/36
       line(t,u,hangarFront+.192,u+.172,hangarFront+.426,.136,y+.044,honey)
    }
 }
 for(let s of S){
    const u=x+s*(r+.146)
    B(u,9.426,z+d-.912,.179,15.503,.648,carbon)
    B(u,9.52,z+d-.912,.307,15.821,.188,alloy)
    B(u,9.52,z+d-1.62,.261,15.824,.722,gun)
    for(let j=0;j<10;j++)B(u,j*1.432+2,z+d-.777,.416,.118,2.316,zinc)
    for(let f of [-.06,.083])R(u+f,2.224,z+d-1.413,u+f,16.523,z+d-1.413,.032,black,5)
 }
}
function gangway(t,x,Y,w,d0,d1,roof=false){
 const {B,R,near,far,m,beam,bar,box}=t,d=d1-d0,z=(d0+d1)*.5
 B(x,Y-.192,z,w,.335,d,steel)
 box(x-w*.5,x+w*.5,d0,d1,m.plates,Y,11.773)
 for(const side of S){
    const a=x+side*(w*.5-.058)
    rail(t,a,d0,a,d1,Y,Y,1.281,steel)
    B(a,Y-.426,z,.173,.478,d,zinc)
    if(far)continue
    B(a,Y-.647,z,.253,.089,d,alloy)
    const n=ceil(d/2.488)
    for(let i=0;i<n;i++){
       const v=d0+i*d/n
       beam([a,Y+.066,v],[a,Y+1.23,v+d/n],.081,.086,alloy)
       if(i%2===0&&roof){
          B(a,Y+1.536,v,.085,3.173,.109,alloy)
          beam([a,Y+2.341,v],[x,Y+3.4,v],.093,.137,zinc)
       }
    }
 }
 if(roof)for(let s of S)B(x+s*w*.25,Y+3.182,z,w*.535,.142,d+.161,silver,0,0,-.269*s)
}
function liftTower(t){
 const {B,G,m,near,far,box,R}=t
 for(const y of [hangarY,flightY]){
    gangway(t,px,y,3.33,pz+3.068,y===hangarY?hangarFront:12.191)
    B(px,y-.189,pz,5.63,.316,6.136,gun)
    box(px-2.815,px+2.815,pz-3.068,pz+3.068,m.plates,y)
 }
 G(px,0,pz,0,()=>{
    for(let s of S)for(let u of S)B(s*2.679,11.827,u*2.932,.348,19.752,.34,steel)
    for(let [i,y,Y] of [[0,pierY,hangarY],[1,hangarY,flightY],[2,flightY,21.281]]){
       const h=Y-y,H=(Y+y)*.5
       for(let s of S){
          B(s*2.638,H,0,.15,h,5.729,m.glazing)
          B(s*2.772,H,0,.161,h,.837,alloy)
          if(!far)for(let j=0;j<h-1;j+=1.531){
             B(s*2.73,y+j+.632,0,.089,.074,5.661,silver)
          }
          const z=i?2.888:-2.888
          B(s*2.211,H,z,.866,h,.184,zinc)
          B(s*1.715,y+1.48,z,.154,2.968,.346,alloy)
          B(s*2.143,y+1.565,z+Math.sign(z)*.224,.338,.686,.223,carbon)
          B(s*2.143,y+1.63,z+Math.sign(z)*.351,.174,.087,.044,gold)
       }
       const z=i?2.888:-2.888
       B(0,Y-(h-2.966)*.5,z,3.398,h-2.966,.231,steel)
       B(0,H,-z,5.184,h,.163,m.glazing)
       B(0,y+3.036,z,4.045,.428,.358,navy)
       type(t,16+i,0,y+3.034,z+Math.sign(z)*.19,2.943,.351,i?0:pi)
       type(t,16+i,0,y+1.664,-z+Math.sign(z)*.141,2.633,.371,i?0:pi)
       if(!far)for(let j=-2;j<=2;j++){
          B(j*1.03,H,-z,.069,h,.233,silver)
       }
       if(near)for(let s of S){
          B(s*2.327,y+1.031,0,.088,.073,5.708,alloy)
          B(s*2.282,y+3.311,0,.083,.099,4.729,m.lamp)
       }
    }
    B(0,21.444,0,6.263,.383,6.738,zinc)
    B(0,21.771,0,5.927,.278,6.408,alloy)
    B(0,22.055,0,4.163,.436,4.172,silver)
    B(0,22.384,0,3.837,.296,3.585,0x788c8c)
    if(!far){
       for(let s of S){
          B(s*2.951,8.418,0,.16,7.825,2.292,navy)
          for(let j=0;j<3;j++){
             B(s*3.048,5.719+j*2.548,0,.111,.091,2.339,honey)
             type(t,16+j,s*3.044,6.486+j*2.548,0,2.03,.321,s*half)
          }
       }
    }
 })
}
function landing86(t,x){
 const {B,G,near,fine,far,m,box,beam}=t
 gangway(t,x,hangarY,2.849,stairTop+2.706,hangarFront,true)
 G(x,0,0,0,()=>{
    const mid=(pierY+hangarY)*.5,len=stairTop-stairToe
    const top0=-15.579
    for(let [a,b,H] of [[top0,stairToe,mid],[stairTop,stairTop+2.706,hangarY]]){
       B(0,H-.14,(a+b)*.5,4.834,.229,b-a,steel)
       box(-2.417,2.417,a,b,m.plates,H,7.925)
    }
    for(let s of S){
       const bottom=s<0?pierY:mid,upper=s<0?mid:hangarY
       const midX=s*stairAxis,step=len/stairSteps,h=(upper-bottom)/stairSteps
       const coord=f=>s<0?stairTop-len*f:stairToe+len*f
       if(far)beam([midX,bottom,coord(0)],[midX,upper,coord(1)],2.178,.217,steel)
       else for(let i=0;i<stairSteps;i++){
          const z=coord((i+.5)/stairSteps),y=bottom+(i+1)*h
          B(midX,y-h*.5,z,2.274,h,step,slate)
          B(midX,y-.031,z-s*(step*.5-.039),2.286,.063,.093,i===0||i===stairSteps-1?honey:alloy)
       }
       for(let u of S){
          const a=midX+u*1.126
          beam([a,bottom-.088,coord(0)],[a,upper-.088,coord(1)],.133,.266,steel)
          rail(t,a,coord(0),a,coord(1),bottom+.058,upper+.058,1.054,alloy,1.762,false)
       }
       for(let z of [top0+.121,stairToe,stairTop,stairTop+2.585])B(s*2.428,7.816,z,.264,10.329,.244,steel)
       rail(t,s*2.311,top0+.1,s*2.311,stairToe,mid)
       rail(t,s*2.311,stairTop,s*2.311,stairTop+2.626,hangarY)
       rail(t,s*2.311,stairTop+2.626,s*1.415,stairTop+2.626,hangarY)
       B(s*1.242,12.733,-9.054,2.66,.161,13.869,0x8ca4a6,0,0,-.234*s)
       if(!far){
          for(let z of [top0+.223,stairToe,stairToe+3.854,stairTop,stairTop+2.369]){
             beam([0,12.998,z],[s*2.582,12.391,z],.113,.092,zinc)
             B(0,12.124,z,5.029,.158,.143,steel)
          }
          B(s*2.584,9.314,-9.015,.076,5.806,7.605,m.glass)
       }
    }
    rail(t,-2.387,top0+.068,2.387,top0+.068,mid)
    B(0,5.483,stairTop+.068,4.819,.467,.217,navy)
    type(t,8,0,5.47,stairTop+.182,3.211,.394)
    B(0,7.277,top0,4.847,.433,.129,navy)
    type(t,8,0,7.281,top0-.072,3.119,.397,pi)
 })
}

const navY=25.187,navStair=[-146.567,-139.847,-138.122,-131.402],navZ=34.589
function navFloor(x,z,eye){
 if(!between(z,33.548,46.113)||!between(x,navStair[0],-119.572))return null
 if(x<navStair[3]){
    if(z>35.628)return null
    const step=clamp(ceil((x-navStair[0]-(x>navStair[1]?min(1.725,x-navStair[1]):0))/.32),0,42)
    return mix(flightY,navY,step/42)
 }
 if(eye-1.655>navY-.65)return navY
 return null
}
function islandBlock(x,z,eye){
 if(!between(x,-159.266,-118.731)||!between(z,33.19,46.9))return false
 if(between(x,navStair[0]-.042,navStair[3])){
    if(z<33.855||z>35.346)return true
    return false
 }
 if(x<=navStair[0])return between(x,-158.466,navStair[0])&&between(z,35.552,45.085)
 if(eye-1.655<navY-.72)return between(x,navStair[3],-120.343)&&between(z,33.276,45.338)
 if(z<33.865||z>45.735||x> -119.919)return true
 if(x< -131.062&&z>35.346)return true
 if(x< -121.92&&abs(z-35.817)<.348&&!between(x,-129.714,-127.872))return true
 if(x< -121.92&&abs(z-43.741)<.372&&!between(x,-129.714,-127.872))return true
 if(abs(x+121.928)<.372&&between(z,35.632,43.993))return true
 if(z>35.817&&z<43.741&&x< -121.928){
    return between(x,-127.654,-124.152)&&between(z,38.156,41.735)||
       x> -123.173||x< -130.55||between(x,-127.256,-124.424)&&z>42.534
 }
 return x> -120.201&&z>45.236
}
function helm(t){
 const {B,G,R,bar,near,fine,beam,m}=t
 const enamel=0x9daf9f,windowColor=0xdbe6cf
 B(-125.487,navY-.215,39.83,11.83,.383,12.565,steel)
 B(-126.617,navY-.028,39.787,9.311,.056,8.037,0x629994)
 B(-125.4,navY+3.236,39.794,11.931,.312,11.714,alloy)
 B(-126.279,navY+3.021,39.811,9.639,.113,8.361,windowColor)
 B(-131.353,navY+1.555,39.819,.243,3.111,8.345,enamel)
 for(let [x,z,w,a] of [[-121.928,39.779,7.924,half],[-124.642,35.817,5.439,pi],[-124.642,43.741,5.439,0]]){
    G(x,navY,z,a,()=>{
       B(0,.553,0,w,1.106,.175,enamel)
       B(0,2.456,0,w,1.087,.203,enamel)
       const n=round(w/1.101)
       for(let j=0;j<n;j++){
          const u=-w*.5+w*(j+.5)/n
          B(u,1.509,0,w/n,.884,.063,m.glass)
          B(u+.5*w/n,1.509,0,.153,.903,.222,windowColor)
          if(!near)continue
          for(let f of S){
             B(u,1.507+f*.422,0,w/n,.073,.253,alloy)
             B(u+f*.392,1.811,0,.092,.26,.209,steel,0,0,.671*f)
             B(u+f*.392,1.232,0,.091,.256,.208,steel,0,0,-.677*f)
          }
          if(a===half&&j%2===1){
             bar([u-.367,1.829,.148],[u+.086,1.19,.148],.017,gun,4)
             B(u-.347,1.562,.148,.04,.536,.073,carbon)
          }
       }
    })
 }
 for(let s of S){
    const a=39.779+s*3.962
    B(-130.741,navY+1.517,a,1.287,3.047,.217,enamel)
    B(-128.776,navY+2.717,a,2.776,.677,.217,enamel)
    for(let x of [-130.046,-127.517])B(x,navY+1.288,a,.132,2.564,.283,ivory)
    rail(t,-131.327,39.83+s*6.096,-119.683,39.83+s*6.096,navY)
    if(near){
       R(-130.693,navY+1.582,a+s*.109,-130.693,navY+1.582,a+s*.187,.379,brass,13)
       R(-130.693,navY+1.582,a+s*.191,-130.693,navY+1.582,a+s*.203,.31,navy,13)
    }
 }
 rail(t,-119.679,33.703,-119.679,45.976,navY)
 rail(t,-131.281,35.788,-131.281,45.957,navY)
 if(!near)return
 G(-125.993,navY,39.871,0,()=>{
    // Brass steering disc with dark wooden grip and repeater dials.
    for(let v of [-1.001,.133,1.152]){
       const u=v>1?.101:.007
       R(u,.013,v,u,.145,v,.337,alloy,10)
       R(u,.153,v,u,1.228,v,.163,enamel,10)
       R(u,.796,v,u,1.251,v,.189,brass,10)
       R(u-.349,1.329,v,u+.349,1.329,v,.313,alloy,14)
       for(let h of [.914,1.671]){
          R(u-.089,h,v,u-.193,h,v,.176,brass,12)
          R(u-.197,h,v,u-.207,h,v,.144,ivory,12)
          R(u-.227,h,v,u-.247,h,v,.02,black,7)
          bar([u-.225,h,v],[u-.225,h+.081,v-.071],.01,red,5)
       }
       if(fine)for(let i=0;i<14;i++){
          const a=tau*i/14
          R(u-.355,1.329+.269*cos(a),v+.269*sin(a),u-.369,1.329+.269*cos(a),v+.269*sin(a),.014,brass,5)
       }
    }
    R(-.991,1.136,.124,-.341,1.136,.124,.136,brass,15)
    R(-1.112,1.136,.124,-.917,1.136,.124,.353,umber,20)
    R(-1.138,1.136,.124,-1.111,1.136,.124,.319,brass,20)
    R(-1.161,1.136,.124,-1.139,1.136,.124,.13,black,12)
    R(-1.223,1.136,.124,-1.166,1.136,.124,.047,silver,10)
    R(-1.267,1.384,.323,-1.102,1.384,.323,.049,chestnut,8)
    for(let s of S){
       R(.024,1.589,s*1.055,-.041,1.977,s*1.055,.092,brass,8)
       pill(t,-.041,1.977,s*1.055,.104,.104,.111,gun,7)
       for(let u of [-1.302,1.12])B(u,.463,s*1.47,.061,.926,.061,alloy)
       B(-.094,.948,s*1.47,2.463,.072,.078,alloy)
       B(-.094,.438,s*1.47,2.408,.842,.03,m.glass)
    }
    B(-1.312,.452,0,.036,.865,2.94,m.glass)
    B(-1.309,.953,0,.075,.083,2.971,alloy)
    B(3.486,.543,0,.729,1.079,7.354,enamel)
    B(3.522,1.044,0,.91,.06,7.492,gun)
    B(-4.865,.943,0,.814,1.886,7.064,enamel)
    for(let v of [-2.69,-1.21,.334,1.861,2.928]){
       B(-4.434,1.261,v,.109,.883,.853,zinc)
       for(let i=0;i<3;i++){
          R(-4.356,1.41,v-.245+i*.242,-4.321,1.41,v-.245+i*.242,.092,carbon,9)
          R(-4.317,1.41,v-.245+i*.242,-4.309,1.41,v-.245+i*.242,.071,ivory,9)
          B(-4.329,1.12,v-.247+i*.237,.144,.133,.091,[red,brass,forest][i])
       }
       B(-1.174,2.897,v,5.631,.108,.139,alloy)
       R(-4.342,2.768,v,3.815,2.768,v,.05,v===.334?oxide:cream,6)
    }
    for(let u of [-2.461,1.538]){
       B(u,2.727,0,.374,.206,3.141,gun)
       B(u,2.603,0,.326,.079,2.868,m.lamp)
    }
    B(.449,.439,3.272,2.459,.872,.846,steel)
    B(.463,.912,3.274,2.48,.082,.904,oak)
    B(.357,.962,3.195,1.515,.012,.72,cream)
    for(let u of [-2.697,2.183]){
       R(u,.047,2.992,u,.564,2.992,.064,alloy,7)
       R(u,.561,2.992,u,.667,2.992,.29,umber,10)
    }
 })
}
function instruments86(t){
 const {R,B,G,m,near,fine,bar}=t
 if(!near)return
 G(-125.993,navY,39.871,0,()=>{
    const pivot=0xd3b87d,trim=0x748279,panel=0xc0c8b6
    // Forward bulkhead, binnacle repeaters and wheel pedestal.
    for(let [j,z] of [-1.001,.133,1.152].entries()){
       const u=z>1?.101:.007
       R(u-.384,1.329,z,u-.345,1.329,z,.297,pivot,20)
       dial(t,u-.399,1.329,z,.258,j===1?2:j===0?8:9,-half,gun)
       R(u-.194,1.671,z,u-.276,1.671,z,.182,alloy,13)
       dial(t,u-.294,1.671,z,.128,j+1,-half,pivot)
       R(u-.221,.894,z,u-.279,.894,z,.157,zinc,11)
       dial(t,u-.282,.894,z,.119,j+5,-half,gun)
       for(let s of S){
          const v=z+s*.224
          R(u+.289,.183,v,u+.283,1.096,v,.018,copper,7)
          bar([u+.283,1.096,v],[u+.193,1.214,z],.022,brass)
          R(u-.103,.177,v,u-.103,.654,v,.017,gun,5)
          B(u-.124,.644,v,.149,.164,.097,trim)
          R(u-.247,.649,v,u-.203,.649,v,.026,j===0?red:carbon,6)
       }
       for(let i=0;i<7;i++){
          const a=tau*i/7
          R(u+.21*cos(a),.137,z+.21*sin(a),u+.21*cos(a),.168,z+.21*sin(a),.024,zinc,6)
       }
    }
    G(-1.133,1.136,.124,-half,()=>{
       ring(t,0,0,.017,.334,.027,0x523326,25)
       ring(t,0,0,.023,.283,.012,pivot,25)
       ring(t,0,0,.056,.136,.014,pivot,20)
       R(0,0,.062,0,0,.071,.081,brass,13)
       for(let j=0;j<10;j++){
          const a=j*tau/10,u=.25*sin(a),v=.25*cos(a)
          R(u,v,.012,u,v,.031,.014,gun,6)
       }
    })
    B(-.233,.439,-.463,.246,.711,.162,trim)
    R(-.49,.829,-.466,-.133,.829,-.466,.213,pivot,11)
    dial(t,-.526,.829,-.466,.188,7,-half,carbon)
    // Telegraph, searchlight controls, cables and overhead brackets.
    for(let s of S){
       const z=s*2.77
       G(1.997,0,z,-half,()=>{
          R(0,.039,0,0,.211,0,.329,gun,10)
          R(0,.174,0,0,1.362,0,.128,panel,9)
          R(0,1.232,-.186,0,1.232,.16,.286,brass,14)
          dial(t,0,1.232,.172,.233,s<0?0:11,0,pivot)
          for(let d of S){
             bar([0,1.231,d*.201],[d*.143,1.682,d*.208],.028,pivot)
             R(d*.12,1.676,d*.212,d*.221,1.749,d*.219,.044,umber,6)
          }
          B(.498,.124,0,.128,.137,.268,gun)
          bar([.496,.113,0],[.287,.913,0],.02,copper)
       })
       G(-4.079,0,z-.094*s,half,()=>{
          B(0,.691,0,.642,1.381,.39,trim)
          B(0,1.58,0,.684,.531,.439,panel)
          dial(t,0,1.58,.229,.173,s===1?3:6,0,carbon)
       })
       for(let i=0;i<3;i++){
          const u=2.834+i*.107
          R(u,1.037,z,u,2.689,z,.031,i===1?cream:copper,6)
          R(-2.57,2.686+i*.057,z,u,2.686+i*.056,z,.027,i===1?cream:copper,6)
       }
    }
    for(let x of [-2.146,-.445,1.298])for(let s of S){
       const v=s*2.278
       B(x,2.804,v,.453,.373,.472,trim)
       B(x,2.607,v,.401,.066,.409,brass)
       R(x,2.594,v,x,2.441,v,.123,m.lamp,9)
       for(let a of [-1,1])bar([x+a*.161,2.568,v],[x+a*.127,2.414,v],.014,gun,4)
    }
    for(let i=0;i<4;i++){
       const z=-1.297+i*.856
       B(3.203,1.267,z,.244,.413,.722,trim)
       B(3.048,1.221,z,.083,.173,.62,carbon)
       dial(t,3.031,1.352,z-.154,.099,i+2,-half,pivot)
       for(let j=0;j<3;j++)R(3.001,1.262,z+.074+.104*j,2.954,1.262,z+.074+.104*j,.028,[berry,honey,forest][j],7)
    }
    for(let z of [-1.873,.962]){
       const u=-4.287
       B(u,1.693,z,.194,1.821,.293,gun)
       for(let i=0;i<5;i++){
          B(u+.131,1.038+i*.283,z,.134,.087,.229,silver)
          R(u+.122,1.169+i*.283,z,u+.197,1.169+i*.283,z,.039,red,7)
       }
       bar([u,.783,z],[u,.16,z],.051,black)
    }
    // Chart rail and paper fasteners. Boxes sit forward of the port bulkhead.
    B(.311,.993,3.211,1.526,.014,.724,0xe1d4aa)
    for(let i=0;i<11;i++)B(-.374+.141*i,1.006,3.211,.005,.009,.705,0x9e805e)
    for(let i=0;i<6;i++)B(.313,1.008,2.891+.121*i,1.466,.01,.006,0x7d9993)
    for(let i=0;i<4;i++)B(.013+.248*i,1.019,3.167+.067*i,.277,.012,.026,oxide,-.26)
    B(.972,1.038,3.051,.044,.026,.516,brass,.426)
    for(let j=0;j<3;j++)for(let s of S){
       const x=1.196-j*.091,z=s*3.601-.094
       R(x,.128,z,x,1.025,z,.024,j===2?brass:steel,6)
       R(x,1.028,z,2.87,1.021+j*.11,z,.026,j===2?brass:steel,6)
    }
    // Portlight rims visible in both side wings.
    for(let s of S)for(let j=0;j<5;j++){
       const x=-.845+1.084*j,z=s*3.791-.089
       G(x,1.492,z,s<0?0:pi,()=>{
          ring(t,0,0,.022,.393,.046,0xcacfb7,17)
          ring(t,0,0,.041,.346,.021,brass,17)
          for(let n=0;n<6;n++){
             const a=tau*n/6
             R(.391*sin(a),.391*cos(a),.036,.391*sin(a),.391*cos(a),.081,.023,zinc,6)
          }
       })
    }
 })
}
function mast86(t){
 const {B,G,R,bar,beam,m,near,fine,far}=t
 G(-139.237,flightY,40.633,0,()=>{
    const c=0x22292b
    B(0,13.39,0,10.836,12.999,7.469,alloy)
    B(0,19.596,0,10.911,1.453,7.546,carbon)
    B(0,20.31,0,11.398,.311,7.867,iron)
    for(let i of S){
       const z=i*3.806
       for(let u of [-1.136,1.197]){
          B(u-.201*i,14.364,z,.938,6.514,.136,iron)
          B(u,14.543,z+.086*i,.915,6.484,.129,white)
          B(u-i*.436,17.057,z+.083*i,1.577,1.015,.134,white,0,0,.654*i)
       }
    }
    B(3.994,14.197,.183,4.736,10.547,5.788,steel)
    R(0,19.796,0,0,35.177,0,.423,c,10)
    R(0,34.94,0,0,37.821,0,.125,carbon,8)
    for(let [y,w] of [[21.047,14.448],[27.815,13.11],[32.784,14.333]]){
       B(0,y,0,1.136,.237,w,c)
       for(let s of S){
          beam([0,y-2.316,s*.423],[0,y-.126,s*w*.431],.129,.137,c)
          if(!far){
             R(0,y,s*w*.401,0,y+1.722,s*w*.401,.047,c,5)
             B(0,y+.973,s*w*.228,.053,.036,w*.442,c)
             for(let j=1;j<=6;j++)R(0,y,s*j*w/13,0,y+.976,s*j*w/13,.026,c,4)
          }
       }
    }
    for(let s of S){
       const h=s===1?25.164:24.837,v=s*6.269
       R(0,20.367,v,0,h,v,.174,iron,7)
       beam([0,18.063,s*2.236],[0,h-.166,v],.218,.179,iron)
       if(s===-1){
          R(-.619,h,v,.163,h,v,2.124,gun,far?9:21)
          R(.184,h,v,.838,h,v,.512,zinc,8)
          R(.819,h,v,1.046,h,v,.269,black,8)
          if(!far)for(let j=0;j<13;j++){
             const a=j*tau/13
             bar([.234,h+2.137*cos(a),v+2.137*sin(a)],[1.089,h,v],.039,carbon,5)
          }
       }else{
          for(let j=0;j<=4;j++)B(0,h+.549+j*.67,v,.071,.058,5.137,c)
          for(let j=0;j<=(far?3:12);j++)B(0,h+1.89,v-2.529+j*5.058/(far?3:12),.051,2.763,.068,c)
          if(!far)for(let i of S)for(let j of [0,1,2])beam([0,h+.5,v+i*.789*j],[0,h+3.204,v+i*.784*(j+1)],.061,.063,c)
       }
       R(0,32.682,s*3.421,0,34.314,s*3.421,.304,c,8)
       if(!far){
          R(-.92,28.835,s*4.318,1.115,28.835,s*4.318,.252,carbon,8)
          B(0,31.657,s*2.464,1.82,.239,2.096,iron)
          R(-.51,32.164,s*2.614,.873,32.164,s*2.614,.471,gun,8)
          for(let x of [-12.646,-6.447,11.541,19.086])bar([0,32.88,s*6.214],[x,7,s*4.591],.014,carbon,4)
       }
    }
 })
}
function island(t){
 const {G,B,R,near,fine,far,m,box,beam}=t
 const gap=navY-flightY
 B(-139.786,flightY+gap*.5-.151,40.364,36.718,gap-.302,8.105,steel)
 B(-144.844,flightY+gap+.087,40.397,26.18,.534,9.343,alloy)
 B(-141.906,flightY+gap+2.874,40.503,21.058,5.087,8.189,alloy)
 B(-141.914,flightY+gap+5.463,40.357,21.803,.195,9.112,zinc)
 B(-132.85,flightY+gap+3.112,40.257,3.101,6.168,8.57,alloy)
 B(-149.337,flightY+gap+6.401,40.138,7.647,1.814,7.619,steel)
 R(-155.184,flightY+.045,40.079,-155.184,flightY+8.119,40.079,3.371,steel,far?9:16)
 B(-141.571,flightY+.339,40.582,32.586,.628,8.901,zinc)
 if(!far){
    for(let side of S){
       const z=40.364+side*4.118
       for(let i=0;i<12;i++){
          const x=-155.178+i*2.906
          B(x,flightY+3.962,z,.163,6.599,.146,alloy)
          if(i%4===2)B(x+1.141,flightY+1.369,z,1.141,2.677,.309,gun)
          for(let y of [flightY+2.086,flightY+5.687]){
             R(x+.816,y,z,x+.816,y,z+side*.153,.301,silver,10)
             R(x+.816,y,z+side*.152,x+.816,y,z+side*.167,.231,carbon,10)
          }
       }
       rail(t,-157.661,40.213+side*4.748,-131.647,40.213+side*4.748,navY+.339)
       rail(t,-151.882,40.363+side*4.416,-132.751,40.363+side*4.416,navY+5.57)
       for(let i=0;i<16;i++)B(-151.727+i*1.291,navY+2.043,40.503+side*4.139,1.143,1.074,.194,m.glazing)
    }
    const stairThroat=1.98
    for(let i=0;i<2;i++){
       const x=navStair[2*i],h=gap/42,y=flightY+gap*.5*i
       for(let j=0;j<21;j++){
          B(x+.32*(j+.5),y+h*(j+.5),navZ,stairThroat,h,.32,zinc,half)
          B(x+.32*j+.041,y+h*(j+1)-.023,navZ,.081,.048,stairThroat,j===0||j===20?honey:silver)
       }
       for(let s of S){
          const v=navZ+s*.97
          rail(t,x,v,x+6.72,v,y+.101,y+gap*.5+.101,1.051,alloy,1.387,false)
          beam([x,y-.126,v],[x+6.72,y+gap*.5-.126,v],.121,.343,gun)
          if(i===0)rail(t,x+6.72,v,navStair[2],v,flightY+gap*.5)
       }
    }
    B((navStair[1]+navStair[2])*.5,flightY+gap*.5-.086,navZ,1.725,.172,1.994,alloy)
    for(let x of [-142.113,-139.733,-136.446,-133.922]){
       const h=(x-navStair[0]-clamp(x-navStair[1],0,1.725))*(gap/13.44)-.152
       for(let s of S)B(x,flightY+h*.5,navZ+s*.821,.154,h+.197,.158,steel)
    }
    type(t,21,-150.781,flightY+2.972,36.092,5.848,.551,pi)
    type(t,22,-135.762,flightY+4.288,44.71,5.046,.553)
    for(let i of [0,1])B(-148.177+i*.471,flightY+.045,34.686,.127,.033,1.712,honey)
 }
 const room=detailed(t)
 helm(room)
 instruments86(room)
 mast86(t)
}
// The airframes share elliptical lofts, but planforms, folded wing panels,
// intakes, exhausts, rotor heads, struts and markings vary by aircraft.
function wing(t,x,X,z,y,a,A,Z,Y,mat,h=.086){
 const p=[x,y+h,z,X,y+h,z,A,Y+h*.352,Z,a,Y+h*.352,Z,x,y-h,z,X,y-h,z,A,Y-h*.352,Z,a,Y-h*.352,Z]
 const I=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,1,1,4,5,1,5,2,2,5,6,2,6,3,3,6,7,3,7,0,0,7,4]
 if(Z>z)I.reverse()
 t.sheet(p,I,mat)
}
function fin(t,x,X,z,y,a,A,Z,Y,mat,r=.082){
 const p=[x,y,z+r,X,y,z+r,A,Y,Z+r*.371,a,Y,Z+r*.371,x,y,z-r,X,y,z-r,A,Y,Z-r*.371,a,Y,Z-r*.371]
 t.sheet(p,[0,1,2,0,2,3,4,6,5,4,7,6,0,4,1,1,4,5,1,5,2,2,5,6,2,6,3,3,6,7,3,7,0,0,7,4],mat)
}
function tyre(t,x,z,r,w,y,du=0,off=0,side=1,small=false,paint=white,hub=alloy){
 if(t.far)return
 const {R,B,bar,near,fine}=t,top=[x+du,y,z+off],count=near?(fine?14:10):7
 if(!near){
    R(x,r,z-w,x,r,z+w,r,black,count)
    bar([x,r,z-w*.454*side],top,r*.237,paint,5)
    return
 }
 // Rounded tread shoulders and debossed metal hub, in one indexed sheet.
 const p=[],I=[],c=0x20252a,flat=r/cos(pi/count)
 for(let [b,a] of [[-.2,1],[-.744,.985],[-1,.849],[-1.046,.588],[-1,.458]])for(let j=0;j<count;j++){
    const angle=(j+.5)*tau/count
    p.push(x+sin(angle)*a*flat,r+cos(angle)*a*flat,z-side*b*w)
    const i=p.length/3-1,k=j?i-1:i+count-1
    if(i>=count)I.push(k-count,i-count,i,k-count,i,k)
 }
 if(side===1)I.reverse()
 t.sheet(p,I,c)
 R(x,r,z-w*.939*side,x,r,z-.191*w*side,r,black,count)
 const v=z+w*side,o=v+side*.044
 R(x,r,z,x,r,v+.023*side,r*.563,paint,count)
 R(x,r,v+.024*side,x,r,o,r*.401,hub,count)
 R(x,r,o,x,r,o+.012*side,r*.158,silver,7)
 if(!small||small==='nose')for(let j=0;j<6;j++){
    const a=j*tau/6
    const u=x+r*.315*sin(a),b=r+r*.315*cos(a)
    R(u,b,o,u,b,o+.008*side,r*.074,gun,4)
 }
 if(small==='wheel')return
 const low=[x,r,z-w*.796*side]
 const at=f=>mix3(low,top,f)
 bar(low,at(.217),r*.153,paint,6)
 bar(at(.217),at(.479),r*.111,silver,7)
 bar(at(.479),top,r*.183,paint,6)
 if(small===true)return
 bar(low,[x,r,o],r*.148,alloy,5)
 for(let q of [.208,.496,.638])bar(at(q),at(q+.038),r*.226,q<.22?zinc:paint,6)
 const elbow=at(.314)
 elbow[0]-=r*.732;elbow[2]+=.06*side
 for(let q of [.107,.523])bar(at(q),elbow,r*.086,alloy,4)
 bar(at(.311),[top[0]-.628,top[1]+.051,top[2]-off*.153],.033,steel,5)
 const v1=[x-.053,r+.056,z-w*.869*side],v2=at(.437)
 v2[0]+=.089
 bar(v1,v2,.013,gun,4);bar(v2,[top[0]+.099,top[1],top[2]],.013,gun,4)
 // Museum wheel chocks and short deck ties.
 const y1=r*.377
 for(let s of S){
    B(x+s*r*1.029,y1*.5,z,r*.732,y1,w*2.191,brightYellow)
    B(x+s*r*1.025,y1+.003,z,r*.587,.013,w*2.121,honey,0,0,s*.143)
 }
 if(fine&&small==='nose'){
    const A=[x+.073,r+.162,z+.026],D=[x+1.179,.028,z-.246]
    const M=mix3(A,D,.49)
    M[1]-=.063
    bar(A,M,.013,gun,4);bar(M,D,.014,gun,4)
    bar(mix3(A,M,.46),mix3(A,M,.781),.027,silver,6)
    R(D[0],.005,D[2],D[0],.025,D[2],.074,iron,7)
 }
}
const mix3=(p,q,f)=>p.map((x,i)=>mix(x,q[i],f))
const jetGrey=0xb8bbc1,jetLight=0xdeddd5,night=0x252a32,brightYellow=0xf2bc33,airglass=0x203746
function star(t,x,y,z,r,s){
 const {B,R,patch}=t
 if(!t.near)return
 B(x,y,z,3.312*r,.81*r,.018,white)
 B(x,y,z+s*.016,3.117*r,.219*r,.015,red)
 R(x,y,z+s*.027,x,y,z+s*.051,r,navy,15)
 const p=[],I=[]
 p.push(x,y,z+s*.067)
 for(let j=0;j<10;j++){
    const a=j*tau/10,d=(j%2?.354:.891)*r
    p.push(x+s*d*sin(a),y+d*cos(a),z+s*.067)
    I.push(0,1+(j+1)%10,1+j)
 }
 t.sheet(p,I,white)
}
function prop(t,x,y,z,r,n=3,col=gun){
 const {R,B,G,near}=t
 R(x-.174,y,z,x+.209,y,z,r*.119,silver,8)
 for(let i=0;i<n;i++){
    const a=i*tau/n+.157,h=r*.476
    B(x,y+h*cos(a),z+h*sin(a),.071,r*.923,r*.102,col,0,a)
    if(near)B(x+.004,y+r*.93*cos(a),z+r*.93*sin(a),.076,r*.131,r*.098,brightYellow,0,a)
 }
}
function canopy(t,x,y,z,d,w,h,color=gun,style='standard'){
 if(t.far){pill(t,x,y,z,d,h,w,airglass,5);return}
 const {bar,R,B,near,patch,m}=t
 // A raised sill and coaming hide the solid loft. The shell starts at
 // the sill line, so there is no second bubble under the airframe.
 const tandem=style==='tandem',bubble=style==='bubble'
 const rows=bubble?[[-1,.151,.153],[-.792,.737,.742],[-.601,.891,.834],[-.219,.966,.994],[.117,1,.997],[.52,.884,.873],[.813,.623,.547],[1,.138,.048]]:
   [[-1,.276,.212],[-.791,.798,.781],[-.596,.971,.969],[-.154,1,1],[.244,.991,.947],[.518,.906,.858],[.721,.772,.611],[1,.179,.055]]
 const n=near?(t.fine?12:9):6
 const xyz=(k,i,delta=0)=>{
    const [u,a,b]=rows[k],angle=i*pi/n
    return [x+d*u,y+(h*b+delta)*sin(angle)-h*max(0,u)*.126,z+(w*a+delta)*cos(angle)]
 }
 const p=[],I=[]
 for(let k=0;k<rows.length;k++)for(let i=0;i<=n;i++){
    p.push(...xyz(k,i))
    const j=p.length/3-1
    if(i&&k)I.push(j-n-2,j-1,j,j-n-2,j,j-n-1)
 }
 t.sheet(p,I,near?m.shield:m.glazing)
 if(bubble&&near){
    const tinted=p.map((v,i)=>i%3===0?mix(v,x,.012):i%3===1?mix(v,y,.082)-.018:mix(v,z,.061))
    t.sheet(tinted,I,0x204674)
 }
 const sill=0x242e35,base=y-h*.132
 const shell=rows.map(([u,a,b])=>[x+u*d,base-h*max(0,u)*.126,z,a*w*1.037,h*(u>0?.175:.146)])
 loft(t,shell,sill,8)
 if(!near)return
 for(const j of bubble?[2]:tandem?[2,3,5]:[1,5]){
    for(let i=0;i<n;i++)bar(xyz(j,i,.011),xyz(j,i+1,.011),bubble?.021:.028,color,4)
 }
 for(let i of [0,n])for(let k=1;k<rows.length;k++)bar(xyz(k-1,i,.008),xyz(k,i,.008),.034,color,4)
 if(!bubble){
    for(let u of tandem?[-.328,.222]:[-.174]){
       const X=x+d*u
       B(X,y+h*.238,z,.216,h*.672,.637*w,gun,0,0,.136)
       B(X-.041,y+h*.534,z,.174,h*.257,.531*w,0x20292c)
       B(X+.057,y+h*.437,z,.111,.12,.469*w,0x766552)
       for(let a of S)bar([X+.034,y+h*.186,z+w*a*.314],[X-.082,y+h*.57,z+w*a*.269],.014,steel,4)
    }
 }
 B(x+d*.602,y+h*.083,z,d*.216,h*.248,w*.919,sill,0,0,-.207)
}
function engine(t,x,X,y,z,r,col=steel){
 const l=X-x
 loft(t,[[x,y,z,r*.718],[x+l*.117,y,z,r*.893],[x+l*.527,y,z,r],[X-.132,y,z,r*.921],[X,y,z,r*.887]],col,t.fine?13:8)
 if(t.far)return
 const {R,near}=t
 R(x-.071,y,z,x+.057,y,z,r*.748,gun,10)
 R(x-.08,y,z,x-.072,y,z,r*.622,black,10)
 R(X,y,z,X+.052,y,z,r*.918,alloy,11)
 R(X+.054,y,z,X+.061,y,z,r*.826,black,11)
 if(near)R(X+.062,y,z,X+.137,y,z,r*.184,zinc,7)
}
// A path along a faceted body. Matching the angle samples to the body
// stations keeps the trim flush even on highly tapered noses.
function trim(t,rows,n){
 const at=(j,q,pad=.012)=>{
    const [x,y,z,w,h=w]=rows[j]
    const i=q*n/tau-.5,a=(floor(i)+.5)*tau/n,b=a+tau/n,f=i-floor(i)
    return [x,y+(h+pad)*mix(cos(a),cos(b),f),z+(w+pad)*mix(sin(a),sin(b),f)]
 }
 function edge(x,q,pad){
    let j=0
    while(j<rows.length-2&&rows[j+1][0]<x)j++
    const f=clamp((x-rows[j][0])/(rows[j+1][0]-rows[j][0]))
    return mix3(at(j,q,pad),at(j+1,q,pad),f)
 }
 function band(a,b,start,end,mat,steps=1){
    const p=[],I=[]
    for(let j=start;j<=end;j++){
       const A=typeof a==='function'?a(rows[j][0]):a,B=typeof b==='function'?b(rows[j][0]):b
       for(let k=0;k<=steps;k++){
          p.push(...at(j,mix(A,B,k/steps),.018))
          const i=p.length/3-1
          if(j>start&&k)I.push(i-steps-2,i-steps-1,i,i-steps-2,i,i-1)
       }
    }
    t.sheet(p,I,mat)
 }
 function rim(j,mat,halfArc=false){
    const p=[],I=[]
    for(let k=0;k<=(halfArc?n*.5:n);k++){
       const [x,y,z]=at(j,(k+.5)*tau/n,.009)
       p.push(x-.009,y,z,x+.009,y,z)
       const i=k*2
       if(k)I.push(i-2,i,i+1,i-2,i+1,i-1)
    }
    t.sheet(p,I,mat)
 }
 return {edge,rim,band}
}
function flaps(t,a,b,u,h,A,B,v,H,r,s,col=gun){
 if(!t.near)return
 const at=(d,l,dy)=>[mix(mix(a,b,l),mix(A,B,l),d),mix(h,H,d)+dy*(mix(1,.352,d)*r+.007),s*mix(u,v,d)]
 const line=(d,l,f,k,side=1,w=.019)=>{
    const p=at(d,l,side),q=at(f,k,side),dx=q[0]-p[0],dz=q[2]-p[2],norm=w/max(.01,hypot(dx,dz))
    const v=[dz*norm*.5,0,-dx*norm*.5]
    t.patch([p,q,q.map((x,i)=>x+v[i]),p.map((x,i)=>x+v[i])],col,undefined,side<0)
 }
 for(let side of S){
    line(.214,.223,.948,.221,side,.042)
    line(.136,.923,.986,.863,side,.026)
    line(.612,.004,.612,.999,side,.042)
    line(.362,.016,.362,.23,side,.031)
 }
 for(let u of [.341,.607,.92])t.bar(at(u,.021,-1),at(u,.208,-1),.038,col,4)
 t.bar(at(.216,1,1),at(1,1,1),.016,silver,4)
}
function holder(t,x,y,z,l,d,body=jetGrey){
 const {bar,B,R,near}=t
 loft(t,[[-.5,.082],[-.321,.861],[-.103,.999],[.218,.981],[.387,.721],[.49,.287],[.5,.037]].map(([u,r])=>[x+l*u,y,z,d*r]),body,near?12:7)
 if(!near)return
 for(let u of [-.079,.126]){
    B(x+l*u,y+d+.099,z,.126,.487,.211,alloy)
    B(x+l*u,y+d*.936,z,.182,.069,.243,zinc)
 }
 B(x+.047*l,y+d+.328,z,l*.479,.238,.193,body)
}
function falcon(t){
 const {R,near,far,fine,bar,beam,B,patch}=t,n=fine?18:near?14:8
 const body=0xabb2b9,lower=0xb7bec4,gray=0x737983,seam=0x5d6673,ink=0x25313b
 const rows=[
    [-7.168,2.171,0,.649,.588],[-5.374,2.137,0,.793,.699],[-3.532,2.088,0,.907,.753],
    [-1.074,2.071,0,.956,.798],[.571,2.071,0,.936,.877],[1.967,2.114,0,.846,.758],
    [3.163,2.171,0,.819,.698],[4.317,2.202,0,.716,.635],[5.252,2.147,0,.597,.543]]
 loft(t,rows,body,n)
 loft(t,[[5.255,2.147,0,.599,.544],[6.241,2.069,0,.428,.387],[7.208,2.017,0,.142,.11],[7.452,2.018,0,.027]],gray,n)
 canopy(t,3.001,2.691,0,1.639,.571,.846,gray,'bubble')
 // Short chin intake, raised lip and red canvas museum cover.
 loft(t,[[-1.877,1.699,0,.672,.609],[-.737,1.427,0,.819,.589],[.845,1.331,0,.858,.517],
    [2.177,1.301,0,.739,.451],[2.614,1.316,0,.702,.376]],lower,n,.814)
 loft(t,[[2.614,1.316,0,.706,.377],[2.718,1.322,0,.682,.349]],gray,n,.814)
 loft(t,[[2.721,1.322,0,.643,.33],[2.749,1.321,0,.649,.322]],0x972920,n,.862)
 fin(t,-6.978,-2.442,0,2.464,-7.013,-5.942,0,5.053,body,.141)
 fin(t,-6.813,-1.484,0,2.428,-6.532,-3.436,0,2.961,body,.193)
 if(!far){
    R(-7.48,2.171,0,-7.161,2.171,0,.634,gun,13)
    R(-7.517,2.171,0,-7.484,2.171,0,.568,black,13)
    R(7.429,2.018,0,7.866,2.013,0,.019,alloy,5)
    tyre(t,2.084,-.087,.253,.083,1.131,-.361,.083,1,'nose')
    B(2.139,.681,-.228,.507,.402,.063,lower,0,.232)
    mark(t,35,2.762,1.342,0,.778,.322,half)
    if(near){
       const hull=trim(t,rows,n)
       for(let j of [1,3,5,7])hull.rim(j,seam)
       for(let i=0;i<14;i++){
          const a=tau*i/14,c=cos(a),s=sin(a)
          bar([-7.521,2.171+c*.569,s*.569],[-7.149,2.171+c*.648,s*.648],.014,steel,4)
       }
    }
 }
 for(let s of S){
    const a=s===1?0:pi
    wing(t,-3.434,1.211,.479*s,2.203,-3.739,-2.124,4.744*s,2.16,body,.119)
    wing(t,-7.154,-4.456,.456*s,2.049,-7.261,-6.677,2.801*s,1.828,lower,.079)
    wing(t,.057,4.438,.48*s,2.143,-2.081,.616,1.453*s,2.211,body,.176)
    fin(t,-5.174,-3.373,s*.59,1.727,-5.173,-4.971,s*.903,.971,gray,.054)
    if(far)continue
    R(-4.021,2.196,s*4.742,-1.377,2.196,s*4.742,.062,lower,6)
    holder(t,-.916,1.071,s*2.478,5.125,.434,lower)
    tyre(t,-.772,s*1.278,.338,.132,1.228,-.493,-s*.658,s,false,white,zinc)
    beam([-.777,.413,s*1.213],[.391,1.108,s*.471],.072,.069,silver)
    B(-.639,1.036,s*.853,1.271,.539,.083,body,0,-s*.653)
    if(!near)continue
    flaps(t,-3.434,1.211,.479,2.203,-3.739,-2.124,4.744,2.16,.119,s,seam)
    for(let j=0;j<3;j++)for(let i=0;i<9;i++){
       const h=4.683+j*.115
       const at=(u,v)=>[-6.975+u*.104+(4.983-h-v)*.294,h+v,s*(.079-(h+v-4.683)*.053)]
       patch([at(i,0),at(i+1,0),at(i+1,.115),at(i,.115)],(i+j)%2?white:ink,undefined,s<0)
    }
    mark(t,32,-5.736,3.962,s*.126,.782,.589,a)
    mark(t,33,s>0?-5.561:-5.973,3.426,s*.143,.618,.393,a)
    mark(t,34,s>0?-6.176:-5.36,3.431,s*.143,.471,.171,a)
    bar([-6.992,4.582,s*.094],[-6.183,2.912,s*.152],.014,seam,4)
    for(let j=0;j<6;j++)B(1.631+j*.096,2.483,s*(.822-j*.009),.036,.121,.043,seam)
    B(3.719,2.362,s*.783,.409,.11,.016,0xe7cf85,a+s*.087)
    mark(t,7,3.716,2.367,s*.802,.352,.097,a+s*.087)
    mark(t,56,.931,2.391,s*.903,.313,.107,a)
    for(let [x,y,z] of [[2.23,2.307,.848],[4.081,2.17,.77],[-1.514,1.317,.766]])B(x,y,s*z,.167,.043,.021,seam)
 }
}
function a12(t){
 const {B,R,near,far,bar,beam,patch}=t
 const y=2.411,C=0x252932,D=0x373c45,E=0x16191e
 // Long, almost horizontal chines. The sharp junction of upper and
 // lower faces is continuous into the inner wing leading edge.
 const stations=[
    [-15.47,.09,.17,.148,.166],[-12.72,.055,2.168,.643,.42],[-8.29,.042,2.246,.953,.748],
    [-3.721,.051,2.124,1.082,.961],[1.287,.012,1.926,1.173,1.053],
    [5.126,.014,1.752,1.249,.957],[6.928,.019,1.639,1.121,.891],
    [8.568,.026,1.551,.977,.826],[10.468,.032,1.362,.726,.678],
    [12.713,.051,1.083,.473,.573],[14.174,.077,.693,.292,.369],[15.481,.107,.014,.023,.016]]
 const radials=[0,.236,.512,.817,1]
 for(let s of S){
    const p=[],I=[],n=radials.length*2-1
    for(let j=0;j<stations.length;j++){
       const [x,h,w,T,L]=stations[j]
       for(let i=0;i<n;i++){
          const a=radials[min(i,n-i-1)]
          const b=i<radials.length?T*(1-a**1.68)**1.388:-L*(1-a*a)**1.086
          p.push(x,y+h+b,s*w*a)
          let v=p.length/3-1
          if(i&&j)I.push(v-n-1,v-n,v,v-n-1,v,v-1)
       }
    }
    if(s<0)I.reverse()
    t.sheet(p,I,C)
    // Windshield center spine, angled transparent side panes and aft fairing.
    const v=(x,a,z)=>[x,a+y,z*s]
    const panes=[
       [v(6.06,1.139,.361),v(7.77,1.393,.176),v(7.92,.947,.677),v(6.317,.984,.626)],
       [v(7.77,1.393,.176),v(9.906,.769,.102),v(8.301,.826,.498),v(7.92,.947,.677)]]
    for(let pane of panes){
       patch(pane,near?t.m.shield:t.m.glazing,undefined,s>0)
       if(!far)for(let j=0;j<4;j++)bar(pane[j],pane[(j+1)%4],.033,E,5)
    }
    patch([v(5.128,1.231,.00),v(7.75,1.421,0),v(7.77,1.393,.177),v(6.06,1.139,.361)],C,undefined,s<0)
    patch([v(7.75,1.421,0),v(9.953,.72,0),v(9.906,.769,.102),v(7.77,1.393,.176)],C,undefined,s<0)
    patch([v(6.317,.984,.626),v(7.92,.947,.677),v(8.301,.826,.498),v(6.248,.794,.764)],C,undefined,s>0)
    const W=(a,b,z,c,d,Z,h,H,m=C)=>wing(t,a,b,s*z,y+h,c,d,Z*s,y+H,m,.074)
    W(-12.756,7.531,1.432,-11.899,.173,4.366,-.026,-.026)
    W(-11.899,.173,4.364,-10.933,-7.651,7.717,-.026,-.376)
    W(-10.933,-7.651,7.716,-10.77,-9.042,8.329,-.376,-.557)
    const z=s*4.481,cy=y+.177
    loft(t,[[-13.162,cy,z,.816],[-11.147,cy,z,.993],[-4.716,cy,z,1.122],[-.778,cy,z,1.071],[.832,cy,z,.936]],C,near?19:8)
    loft(t,[[.983,cy,z,.709],[1.383,cy,z,.666],[3.642,cy,z,.041]],D,near?16:7)
    fin(t,-12.381,-5.136,z,y+.536,-12.519,-10.621,s*3.24,y+3.937,C,.117)
    if(!far){
       R(-13.251,cy,z,-13.145,cy,z,.838,zinc,13)
       R(-13.279,cy,z,-13.259,cy,z,.708,E,13)
       R(.76,cy,z,.936,cy,z,.957,0x9d261d,16)
       R(.942,cy,z,.979,cy,z,.796,black,16)
       R(3.504,cy,z,3.679,cy,z,.052,silver,6)
       const w=s*2.491
       for(let j=-1;j<=1;j++)tyre(t,-3.994,w+j*.304,.397,.134,2.141,.388,-s*.592,s,j===0?false:'wheel',silver,red)
       bar([-4.018,.541,w],[-5.87,y-.102,w],.061,zinc,6)
       bar([-4.011,.489,w],[-3.046,y-.692,w-s*.408],.047,gun,6)
       if(!near)continue
       for(let j=0;j<11;j++){
          const a=tau*j/11
          bar([-13.169,cy+.824*cos(a),z+.824*sin(a)],[-10.921,cy+1.014*cos(a),z+1.014*sin(a)],.021,E,4)
          if(j%2)R(.934,cy+.875*cos(a),z+.875*sin(a),.956,cy+.875*cos(a),z+.875*sin(a),.024,zinc,4)
       }
       bar([-10.859,y-.264,s*7.678],[-2.086,y+.038,s*5.461],.021,oxide,4)
       bar([-10.847,y-.261,s*7.686],[-10.951,y+.057,s*5.48],.017,oxide,4)
       bar([-12.279,y+3.946,s*3.258],[-10.762,y+3.946,s*3.258],.053,oxide,5)
       // The little stencil leans with the inward-canted fins.
       const qx=-11.121,qy=y+3.183
       const q=(a,b)=>[qx+s*a,qy+b,s*(3.644-.368*b)]
       patch([q(-.592,-.142),q(.592,-.142),q(.592,.142),q(-.592,.142)],t.m.ink,[.001,.689,.249,.689,.249,.749,.001,.749])
       const stripe=[v(4.597,.63,1.096),v(6.388,.603,1.014),v(6.833,.519,1.086),v(6.34,.423,1.184)]
       patch(stripe,brightYellow,undefined,s>0)
       patch([v(4.597,.63,1.096),v(6.34,.423,1.184),v(4.551,.461,1.234)],brightYellow,undefined,s>0)
       const label=[v(5.731,.456,1.221),v(6.249,.451,1.211),v(6.316,.596,1.059),v(5.758,.604,1.081)]
       patch(s<0?[label[1],label[0],label[3],label[2]]:label,t.m.ink,[.751,.877,.999,.877,.999,.936,.751,.936])
       patch([v(5.91,.916,.78),v(5.358,.933,.815),v(5.448,.712,.989)],red,undefined,s<0)
       for(let j=0;j<7;j++){
          const [x,h,w,T,L]=stations[j+3]
          const at=u=>[x,y+h+T*(1-u**1.68)**1.388+.006,s*w*u]
          bar(at(1),at(.817),.006,E,4);bar(at(.817),at(.512),.006,E,4)
       }
    }
 }
 if(far)return
 for(let s of S)tyre(t,8.105,s*.148,.323,.118,1.911,-.174,-s*.146,s,s>0?'nose':'wheel',silver,white)
 B(8.091,.993,0,.213,.417,.187,red)
 B(7.386,1.682,0,.774,.293,.428,E,0,0,.361)
 R(15.281,y+.098,0,15.882,y+.131,0,.022,silver,5)
 if(!near)return
 // Yellow service cart beside the port intake.
 t.G(3.241,0,-4.017,-.181,()=>{
    const yellow=0xd09c36
    B(0,.407,0,1.911,.164,1.162,iron)
    B(0,.868,0,1.827,.777,1.113,yellow)
    B(0,1.278,0,1.893,.075,1.164,0xf0c754)
    for(let s of S){
       for(let i=0;i<17;i++)B(-.772+i*.057,.959,s*.561,.028,.298,.019,0x685e42)
       B(.594,.859,s*.566,.569,.571,.03,0xcea141)
       B(.446,.863,s*.599,.041,.127,.052,gun)
       for(let x of [-.584,.587]){
          R(x,.193,s*.445,x,.193,s*.648,.193,black,8)
          R(x,.193,s*.648,x,.193,s*.667,.11,yellow,7)
       }
    }
    beam([.931,.379,0],[1.701,.254,0],.139,.113,steel)
 })
}
function tomcat(t){
 const {B,R,G,bar,beam,near,fine,far,patch}=t,n=fine?20:near?16:8
 const body=0xd6d7d4,red=0x972720,trimWhite=0xfbf8ef,ink=0x1c2b40,seam=0x686e71
 const rows=[
    [-8.279,2.402,0,.264,.312],[-6.762,2.464,0,.789,.597],[-4.181,2.527,0,1.118,.746],
    [-.887,2.363,0,1.113,.942],[1.666,2.392,0,.958,.957],[2.834,2.239,0,.821,.936],
    [4.022,2.195,0,.819,.889],[5.312,2.216,0,.797,.789],[6.729,2.188,0,.766,.681],
    [7.789,2.144,0,.592,.591],[8.687,2.081,0,.353,.379],[9.431,2.034,0,.084,.121]]
 loft(t,rows,body,n)
 canopy(t,4.061,2.952,0,2.357,.686,.843,alloy,'tandem')
 const hull=trim(t,rows,n)
 if(!far){
    R(9.429,2.034,0,9.721,2.023,0,.026,black,5)
    loft(t,[[6.078,1.551,0,.096],[6.537,1.454,0,.183],[6.927,1.464,0,.156]],body,9)
    R(6.928,1.457,0,6.952,1.457,0,.148,black,9)
    B(4.711,1.302,-.128,1.671,.257,.098,body,0,0,.044)
    if(near)for(let i of [2,4,6,8,9])hull.rim(i,seam)
 }
 for(let s of S){
    const a=s===1?0:pi,z=s*1.59
    const intakes=[[-9.198,1.907,z,.65,.692],[-8.563,1.897,z,.801,.741],[-6.785,1.853,z,.911,.837],
       [-4.711,1.832,z,.91,.891],[-2.231,1.815,1.438*s,.851,.858],[.51,1.724,1.313*s,.841,.772],[2.244,1.766,1.254*s,.742,.691]]
    loft(t,intakes,body,near?13:8,.623)
    loft(t,[[1.776,1.762,1.267*s,.814,.748],[2.417,1.754,1.234*s,.766,.723]],body,near?12:7,.367)
    loft(t,[[2.421,1.754,1.234*s,.686,.646],[2.453,1.754,1.234*s,.67,.631]],red,near?12:7,.365)
    // Thin fixed glove above a pair of swept-back panels.
    wing(t,-3.106,4.01,s*.571,2.624,-2.211,.582,s*3.543,2.593,body,.181)
    wing(t,-3.211,.773,s*1.988,2.594,-8.43,-7.067,s*5.611,2.431,body,.136)
    wing(t,-9.034,-5.368,s*1.392,1.92,-9.363,-8.142,s*4.388,1.571,body,.099)
    const l=-8.067,r=-4.096,h=2.413,H=4.991
    fin(t,l,r,z,h,-8.123,-7.023,s*2.239,H,body,.119)
    if(far)continue
    tyre(t,4.851,s*.141,.267,.113,1.448,-.128,-s*.118,s,s>0?'nose':'wheel',white,alloy)
    tyre(t,-1.411,s*2.277,.431,.157,2.339,.591,-s*.761,s,false,white,white)
    bar([-.861,1.61,s*1.846],[-.016,2.166,s*2.129],.063,honey,6)
    B(-1.613,1.863,s*2.491,.499,.889,.076,body,0,s*.141)
    B(.631,1.816,s*2.142,1.142,.414,.097,red,0,0,.096)
    B(.631,1.821,s*2.207,1.015,.241,.067,body,0,0,.085)
    R(-9.337,1.892,z,-8.787,1.892,z,.714,gun,12)
    R(-9.343,1.892,z,-9.339,1.892,z,.643,black,12)
    const q=(x,y)=>[x,y,s*(1.732+(y-h)*.219)]
    const panel=(A,D,col)=>{
       const u=(A-h)/(H-h),v=(D-h)/(H-h)
       patch([q(mix(l,-8.123,u),A),q(mix(r,-7.023,u),A),q(mix(r,-7.023,v),D),q(mix(l,-8.123,v),D)],col,undefined,s<0)
    }
    panel(3.214,3.268,ink);panel(3.334,4.492,red);panel(4.53,4.587,ink)
    panel(4.831,4.913,zinc)
    // The aircraft's red / white / dark stripe wraps the full nose.
    const angle=(u)=>x=>s*(half+.102+(1-.531*clamp((x-2.277)/7.014))*u)
    for(let [u,v,col] of [[-.447,-.395,ink],[-.395,-.343,trimWhite],[-.343,.343,red],[.343,.395,trimWhite],[.395,.447,ink]]){
       hull.band(angle(s>0?u:v),angle(s>0?v:u),4,11,col,col===red?4:1)
    }
    if(!near)continue
    flaps(t,-3.211,.773,1.988,2.594,-8.43,-7.067,5.611,2.431,.136,s,seam)
    flaps(t,-9.034,-5.368,1.392,1.92,-9.363,-8.142,4.388,1.571,.099,s,seam)
    mark(t,2,-5.619,1.993,s*2.531,2.111,.458,a)
    mark(t,37,-7.144,2.033,s*2.518,.778,.181,a)
    mark(t,36,-6.481,3.004,s*1.946,1.771,.327,a)
    mark(t,14,.611,1.834,s*2.241,.86,.227,a,.093*s)
    for(let j=0;j<3;j++)bar([.227+j*.201,2.391,2.184*s],[.083+j*.212,1.934,2.101*s],.019,seam,4)
    for(let j=0;j<11;j++){
       const A=j*tau/11,v=z+.709*sin(A),w=z+.811*sin(A)
       bar([-9.339,1.892+.71*cos(A),v],[-8.676,1.892+.79*cos(A),w],.021,zinc,4)
    }
    for(let x of [3.229,4.788]){
       const y=2.76,w=.753*s
       patch([[x-.161,y+.081,w],[x,y-.112,w],[x+.161,y+.081,w]],red,undefined,s<0)
       mark(t,24,x,y-.154,w+s*.041,.382,.064,a)
       B(x,y+.037,w+s*.021,.172,.026,.016,white)
    }
    B(4.847,2.083,.86*s,.22,.235,.036,honey)
    mark(t,7,4.852,2.091,.881*s,.203,.073,a)
    for(let j=0;j<2;j++)B(5.444+j*.614,2.087,s*(.808-.028*j),.473,.061,.039,cream)
    // The low yellow museum service trolley below the glove.
    if(s===1)t.G(.179,0,3.442,0,()=>{
       B(0,.372,0,2.738,.184,.927,honey)
       for(let d of S){
          for(let k of S){
             const x=d*1.027
             R(x,.231,.407*k,x,.231,.587*k,.231,black,9)
             R(x,.231,.587*k,x,.231,.611*k,.143,honey,8)
             B(x,.547,k*.254,.191,.367,.118,honey)
          }
          beam([d*1.821,.312,0],[d*1.041,.289,0],.146,.081,brightYellow)
          B(d*1.421,.433,0,.631,.103,.183,brightYellow)
       }
       // Inert museum exhibit on its original transport dolly.
       loft(t,[[-2.191,.861,0,.167],[-1.887,.862,0,.221],[1.631,.864,0,.23],[1.984,.864,0,.147],[2.341,.864,0,.026]],jetLight,10)
       for(let x of [-1.172,.987])R(x-.047,.864,0,x+.041,.864,0,.239,honey,10)
    })
 }
}
function shark(t,h,L,s,R){
 const {patch,bar}=t
 const p=(u,v,offset=0)=>[u*L,h+v*R,s*R*(.911-(u-.72)*1.011+offset)]
 patch([p(.703,-.199),p(.876,-.653),p(.876,.077)],red,undefined,s<0)
 for(let j=0;j<7;j++){
    const q=.876-j*.024,w=(q-.703)/.173
    for(let side of S){
       const u=w*(side>0?.28:-.473)-.199
       patch([p(q,u,.013),p(q-.019,u-.036*side,.013),p(q-.01,u-.193*side*w,.014)],white,undefined,s*side<0)
    }
 }
 bar(p(.857,.204),p(.815,.253),.029,ink86Plane,5)
 bar(p(.815,.253),p(.766,.213),.019,ink86Plane,4)
 t.R(...p(.826,.191),...p(.826,.191,.037),.038,ink86Plane,5)
}
const ink86Plane=0x222933
function vintage(t,id,L,W,h,r,rows,side){
 const {B,R,G,bar,beam,patch}=t,s=side,a=s===1?0:pi
 const c=trim(t,rows,t.fine?16:10)
 // Markings and access panels follow the taper of each fuselage.
 const label=(i,u,v,w,b,d=.044)=>{
    const x=L*u
    const P=c.edge(x,s*v,d),Q=c.edge(x+min(.51,w*.5),s*v,d)
    const slope=atan2(P[2]-Q[2],Q[0]-P[0])
    mark(t,i,...P,w,b,a+slope)
 }
 const stripe=(u,v,A,B,col,steps=1)=>c.band(s*(s<0?v:u),s*(s<0?u:v),A,B,col,steps)
 const starAt=(u,v,d,pad=.021)=>{
    const q=c.edge(u*L,s*v,pad)
    G(...q,0,()=>star(t,0,0,0,d,s))
 }
 if(id===34){
    // Sand and pale green camouflage, canards, roundels and centreline tank.
    const blue=0x254987
    stripe(.04,1.831,1,2,0x93724d,6)
    stripe(.041,1.701,4,5,0xc7cba1,5)
    fin(t,-.844*L,-.452*L,s*.138,h+.551,-L*.988,-L*.803,s*.072,h*2.197,0xcdb589,.027)
    patch([[-.888*L,2.146*h,s*.098],[-.73*L,1.92*h,s*.117],[-.904*L,1.727*h,s*.111]],0x84603e,undefined,s>0)
    R(-L*.873,h*2.015,s*.101,-L*.873,h*2.015,s*.16,.103,gold,9)
    wing(t,.197*L,.443*L,s*.56,h+.273,.014*L,.163*L,s*1.911,h+.326,0xb3af7b,.063)
    R(.128*L,h,s*1.143,.491*L,h,s*1.126,.519,0xb8bc92,12)
    R(.491*L+.003,h,s*1.125,.491*L+.062,h,s*1.125,.425,berry,9)
    mark(t,14,L*.253,h,s*1.691,.516,.137,a)
    R(-.363*L,h+.163,s*r*.96,-.363*L,h+.163,s*(r+.024),.433,ivory,18)
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
       const point=i=>[-.363*L+.307*sin(j*pi+tau*i/3),h+.163+.307*cos(j*pi+tau*i/3),s*(r+.051)]
       bar(point(i),point(i+1),.029,blue,4)
    }
    if(s>0)holder(t,-.459,.613,0,4.344,.348,jetGrey)
 }else if(id===36){
    // 2025 restoration in MARDET Andrews colours.
    stripe(.012,.761,0,6,0x2758a5,4)
    stripe(.771,.834,0,5,ink86Plane)
    mark(t,18,-.849*L,h*1.888,s*.138,1.633,.733,a)
    mark(t,55,-.143*L,h+.694,s*.707,1.752,.181,a)
    for(let j=0;j<9;j++)B(-4.841+j*.798,h+.829,s*.526,.087,.079,.047,white)
    label(17,.631,1.491,.746,.493)
    loft(t,[[2.41,h-.214,s*1.061,.737,.783],[2.727,h-.173,s*1.061,.691,.733]],0xc7cece,12,.486)
    loft(t,[[2.731,h-.177,s*1.061,.618,.68],[2.837,h-.168,s*1.061,.586,.658]],0xd54843,12,.491)
    mark(t,14,1.959,h-.137,s*1.717,.817,.213,a)
    star(t,.469,h-.067,s*1.719,.396,s)
 }else if(id===37){
    shark(t,h,L,s,r)
    label(44,.631,1.476,.863,.521)
    label(2,-.567,1.592,1.918,.351)
    starAt(.29,1.42,.375)
    label(7,.487,1.013,.481,.092)
    if(s===1)loft(t,[[.84*L,h-.362,0,.495,.388],[.891*L,h-.349,0,.516,.352]],ink86Plane,13,.919)
 }else if(id===38){
    stripe(.672,.893,0,6,0x277393,2)
    for(let q of [.583,.908])stripe(q,q+.059,0,6,berry)
    label(48,.658,1.267,.934,.247)
    label(63,-.527,1.618,1.677,.241)
    starAt(-.271,1.617,.293)
    R(.487*L,h-.362,s*.971,.519*L,h-.364,s*.971,.664,white,11)
    R(.519*L,h-.364,s*.971,.533*L,h-.364,s*.971,.574,berry,11)
    if(s===1){
       bar([.677*L,h+.85,0],[.791*L,h+1.75,0],.071,alloy,7)
       bar([.791*L,h+1.75,0],[.859*L,h+1.783,0],.082,iron,7)
    }
 }else if(id===39){
    label(19,.58,1.484,.92,.543)
    starAt(.323,1.461,.371)
    label(49,-.593,1.471,1.612,.262)
    R(L*.957,h-.108,0,L+.612,h-.136,0,.071,brightYellow,8)
    if(s===1)R(L+.611,h-.136,0,L+.837,h-.135,0,.051,alloy,6)
 }else if(id===40){
    mark(t,60,-L*.858,h+1.193,s*(W*.382+.181),.961,.531,a)
    mark(t,61,-L*.842,h+.684,s*(W*.382+.181),.574,.309,a)
    starAt(.164,1.43,.383)
 }else if(id===45){
    label(47,.619,1.518,1.546,.399)
    mark(t,52,-L*.863,h*1.921,s*.171,.824,.868,a)
    stripe(.914,1.047,0,4,brightYellow)
    R(.293*L,h,s*r*.873,.359*L,h,s*r*.989,.521,jetLight,11)
    R(.358*L,h,s*r*.989,.377*L,h,s*r*.992,.461,red,11)
 }else if(id===55){
    const x=.335*L
    loft(t,[[.712,h,s*.882,.431,.481],[x-.348,h,s*.853,.692,.873],[x+.31,h+.116,s*.856,.632,.82]],0x435142,11)
    loft(t,[[x+.318,h+.115,s*.858,.531,.743],[x+.341,h+.111,s*.858,.526,.742]],black,11)
    starAt(.107,1.311,.276,.533)
    label(5,-.463,1.328,1.376,.292)
    if(s===1)bar([1.884,h+1.117,.871],[3.626,h+2.031,.906],.051,iron,6)
 }else if(id===43||id===44){
    R(-.849*L,h*1.837,s*.121,-.849*L,h*1.837,s*.146,.264,red,9)
    label(61,.532,1.379,.794,.349)
    if(id===44){
       stripe(.091,1.592,2,3,0x6a532f,4)
       stripe(.054,1.311,4,5,0x6a532f,4)
    }
 }else{
    starAt(.319,1.584,.292)
    label(id===52?49:id===41?54:2,-.493,1.571,1.572,.273)
    mark(t,17,-L*.853,h*1.873,s*.139,.524,.281,a)
 }
 if(s>0&&t.fine)for(let j of [2,4,5,6])c.rim(j,id===39?0x141d24:0x626768)
 for(let [u,v,w,b] of [[.391,1.891,.113,.039],[-.642,1.866,.179,.051]]){
    const xyz=c.edge(u*L,v*s,.021)
    B(...xyz,w,b,.017,zinc)
 }
}
function jet(t,id,l,w,body,stripe,kind='jet'){
 if(id===35){tomcat(t);return}
 if(id===32){a12(t);return}
 if(id===33){falcon(t);return}
 const {B,R,G,near,fine,far,bar,beam}=t
 const propPlane=kind==='prop',tracer=kind==='tracer',delta=kind==='delta'||id===44
 const twin=id===36||id===38,fold=tracer||id===39||id===38||id===41||id===53
 const blunt=propPlane||tracer||id===38,nozzle=kind==='mig'
 const L=l*.5,W=w*.5,col=body
 const h=tracer?2.626:id===36?2.284:id===37?2.344:id===38?2.438:id===39?1.683:propPlane?L*.292+.242:L*.227+.249
 const radius=tracer?1.179:id===37?.993:id===38?1.082:id===36?.879:min(1.016,h*.372)
 const profile=[[-1,.211,.398],[-.83,.201,.581],[-.654,.154,.744],[-.252,0,1],[.285,.022,1.023],[.521,.02,.873],[.741,-.068,blunt?.766:.584],[.934,-.12,blunt?.585:.196],[1,-.142,blunt?.214:.022]]
 if(nozzle){profile[7][2]=.634;profile[8][2]=.616}
 if(propPlane){profile[7][2]=.869;profile[8][2]=.749}
 if(id===37){profile[6][2]=.849;profile[7]=[.821,.003,.758];profile[8]=[.882,.074,.562]}
 if(id===38){profile[6][2]=.928;profile[7][2]=.677;profile.splice(8,0,[.979,-.124,.419]);profile[9][2]=.1}
 const rows=profile.map(([u,v,r])=>[u*L,h+v*radius,0,r*radius,r*radius*1.004])
 loft(t,rows,col)
 const screenType=id===36?'tandem':[34,37,45,55].includes(id)?'bubble':'standard'
 canopy(t,L*(tracer?.547:propPlane?.183:id===39?.28:id===37?.633:id===38?.531:.452),h+.736*radius,0,
    propPlane?.311*L:id===37?.224*L:.276*L,(id===38?.883:.711)*radius,(id===37?.543:.736)*radius,col,screenType)
 if(propPlane)prop(t,L+.226,h-.168,0,id===54?1.163:1.411,id===54?2:4)
 if(nozzle)R(L-.063,h-.131*radius,0,L+.026,h-.131*radius,0,radius*.526,carbon,10)
 if(!far&&!blunt&&!nozzle){
    const nose=id===36||id===37||id===38?white:id===40?night:id===34?umber:id===39?brightYellow:id===45?col:stripe
    const y0=h+(id===37?.183:-.08)*radius
    loft(t,[[(id===37?.878:.782)*L,y0,0,.568*radius],[.907*L,y0-.032*radius,0,.348*radius],[L+.072,y0-.066*radius,0,.019]],nose,10)
    if(id!==39&&id!==37)R(L,y0-.033,0,L+.302,y0-.057,0,.019,carbon,4)
 }
 for(let s of S){
    const hy=h+(tracer?.542:id===38?.442:id===37?.725:id===55?.431:id===36?-.362:-.043)
    const tip=fold?W*(id===38?.578:.641):W
    const tipH=hy+(id===36?.53:id===55?-.681:.169)
    const a=delta?-.787:propPlane||tracer?-.184:id===36?-.479:-.626
    const b=delta?-.702:propPlane||tracer?.157:id===36?-.304:-.321
    const A=propPlane||tracer?-.171:delta?-.778:id===36?-.393:-.451
    const C=delta?.602:propPlane?.487:.368
    const d=tip-.96
    if(id===36){
       wing(t,L*A,L*C,.234*s,hy,L*(a+.117),L*(b+.214),s*d,hy+.033,col,.143)
       wing(t,L*(a+.117),L*(b+.214),s*d,hy+.033,L*a,L*b,s*tip,tipH,col,.078)
       flaps(t,L*A,L*C,.234,hy,L*(a+.117),L*(b+.214),d,hy+.033,.143,s,zinc)
    }else{
       wing(t,L*A,L*C,.234*s,hy,L*a,L*b,s*tip,tipH,col,.127)
       flaps(t,L*A,L*C,.234,hy,L*a,L*b,tip,tipH,.127,s,zinc)
    }
    if(fold){
       const reach=id===38?tip-2.775:id===39?tip-.565:tip-.763
       const H=tipH+(id===38?1.313:2.766)
       wing(t,L*a,L*b,s*tip,tipH,L*(a+.07),L*(b-.017),s*reach,H,col,.081)
       if(near){
          bar([L*a,tipH+.058,s*tip],[L*(a+.067),H+.02,s*reach],.036,steel,4)
          bar([L*(a+.067),H+.02,s*reach],[L*(b-.017),H+.02,s*reach],.047,id===39?gold:stripe,5)
          for(let j=0;j<13;j++){
             const x=L*mix(a,b,(j+.5)/13)
             bar([x,tipH-.033,s*(tip-.271)],[x,tipH+.272,s*(tip-.152)],.029,j%2?gun:alloy,5)
          }
          if(id===39)G(L*(a+b)*.5,tipH+1.39,(tip+reach)*.5*s,0,()=>star(t,0,0,.081*s,.396,s))
       }
    }
    if(!delta)wing(t,-L*.989,-L*.576,.019*s,h+.194,-L*1.026,-L*.883,s*W*.52,h+(id===36?-.487:.226),col,.092)
    if(s===1||tracer){
       const z=tracer?W*.382*s:0
       const H=h+(propPlane?1.711:tracer?1.893:h*1.192)
       fin(t,-L*.943,-L*(tracer?.596:.364),z,h+.119,-L*1.011,-L*.826,z,H,col,.122)
       const tint=id===36?0x3558a2:stripe
       fin(t,-L,-L*.853,z,H-.441,-L*1.011,-L*.826,z,H+.049,tint,.143)
       if(near&&id!==36&&id!==34){
          B(-L*.878,H-.567,z,L*.163,.098,.241,tint)
          B(-L*.887,H-.46,z,L*.147,.039,.249,white)
       }
    }
    if(tracer){
       const v=2.306*s
       engine(t,-.211*L,.438*L,h-.048,v,.812,col)
       prop(t,.438*L+.273,h-.048,v,1.713,4)
       beam([-L*.488,h+.328,v],[-L*.411,h+1.964,v],.182,.147,zinc)
    }else if(twin){
       engine(t,-.968*L,L*(id===38?.485:.302),h-.238,s*1.013,.758*radius,body)
       if(id===36&&!far)holder(t,-.847,1.079,s*2.925,4.17,.341,jetLight)
    }else if(id===55){
       for(let v of [-.155,.268])R(v*L,h-.014,s*.417,v*L,h-.183,s*1.281,.372,zinc,8)
    }
    if(!far){
       const v=s*min(2.339,W*.357)
       tyre(t,-L*.209,v,.336,.126,h-.144,.037,-s*.388,s)
       beam([-.333*L,h-.178,s*.669],[-.201*L,.49,v],.099,.101,alloy)
       B(-L*.202,h-.548,v-s*.289,.549,.77,.087,col,0,-s*.691)
       if(near){
          vintage(t,id,L,W,h,radius,rows,s)
          if(propPlane)R(.84*L,h-.107,s*.37,.74*L,h-.107,s*1.11,.116,carbon,7)
       }
    }
 }
 if(!far)tyre(t,.61*L,0,.254,.104,h-.163,-.38,0,1,id===36||id===37||id===38?'nose':true)
 if(tracer){
    pill(t,-.738,h+2.086,0,4.327,.569,3.671,jetLight,near?14:9)
    pill(t,-.751,h+1.917,0,4.298,.387,3.646,gun,near?14:9)
 }
 if(!far&&!twin&&!tracer&&!propPlane)R(-L*1.032,h+.168,0,-L*.923,h+.168,0,radius*.458,carbon,10)
}
const hangar86=axes(-244.656,29.709,.09987),arch86=34.341,roof86=13.916
const maintenance86=[-182.359,35.443,15.873,7.948]
const shuttleProps=[[-12.368,0,1.748,1.039],[6.862,3.442,1.946,1.368],[6.862,-3.442,1.946,1.368],
 [23.771,6.447,1.573,1.573],[28.533,-.254,2.817,4.566]]
const podH=.093,podTop=4.264,podApron=-23.198,podStep=.279,podCount=24
const podToe=podApron+podStep*podCount,podLane=7.639,podWidth=1.116,podOuter=podLane+podWidth
const podPosts=[[-23.341,-8.466],[-23.341,-6.421],[-23.341,6.421],[-23.341,8.466],
 [-23.341,-2.664],[-23.341,2.664],[-29.844,-8.522],[-29.844,8.522]]
const podRise=u=>podH+(podTop-podH)*clamp((1+floor((podToe-u)/podStep))/podCount)
function podFloor(x,z,eye){
 if(x> -207.863||x< -282.812)return null
 const [u,v]=hangar86.uv(x,z)
 if(abs(u)>arch86||abs(v)>roof86)return null
 if(u<podToe&&u>podApron&&abs(abs(v)-podLane)<=podWidth)return flightY+podRise(u)
 if(u<=podApron&&abs(v)<=podOuter&&eye>flightY+podTop+.37)return flightY+podTop
 return flightY+podH
}
function fabricBlock(x,z,eye){
 if(rectTest(maintenance86,x,z,.272))return true
 if(x> -207.863||x< -282.812)return false
 const [u,v]=hangar86.uv(x,z)
 if(abs(v)>roof86+.33||abs(u)>arch86+.42)return false
 if(abs(v)>roof86-.398||u< -arch86+.412)return true
 if(u>arch86-.408&&!between(v,-11.839,-6.224))return true
 if(abs(v)>12.708&&u> -32.057&&u<31.914)return true
 if(u<=podApron+.363&&eye>flightY+podTop+.37){
    if(abs(v)>podOuter-.277)return true
    return u>podApron-.323&&abs(abs(v)-podLane)>podWidth-.272
 }
 if(between(u,podApron-.084,podToe+.24)&&abs(abs(v)-podLane)<podWidth+.269){
    const height=eye-flightY-1.655
    if(abs(abs(v)-podLane)>podWidth-.257)return true
    return height<podRise(u)-.731||height>podRise(u)+.767
 }
 if(u<podApron+.384){
    for(let [x,z] of podPosts)if((u-x)**2+(v-z)**2<.448**2)return true
 }
 return !clearOf(u,v,shuttleProps,.319)
}
// Enterprise as displayed on the stern at Pier 86. Station X, centre
// elevation, beam radius, upper and lower radii, then the grey-white
// boundary in radians. The last stations are the ferry tail cone.
const ov86=[
 [-20.853,4.793,.017,.021,.021,.958],[-20.801,4.795,.289,.281,.222,.922],
 [-20.685,4.813,.543,.514,.423,.881],[-20.523,4.854,.755,.717,.626,.855],
 [-20.258,4.931,1.002,.961,.853,.819],[-19.903,5.021,1.267,1.224,1.028,.433],
 [-19.457,5.112,1.476,1.433,1.265,.623],[-18.937,5.206,1.653,1.598,1.433,.939],
 [-18.232,5.359,1.829,1.738,1.681,.996],[-17.521,5.49,1.969,1.813,1.868,1.044],
 [-16.836,5.624,2.063,1.865,2.035,1.104],[-16.201,5.703,2.157,1.955,2.115,1.129],
 [-15.561,5.808,2.226,2.069,2.276,1.143],[-15.069,5.909,2.272,2.328,2.387,1.147],
 [-14.402,6.089,2.346,2.632,2.555,1.157],[-13.894,6.241,2.386,2.812,2.703,1.183],
 [-13.424,6.328,2.421,2.927,2.814,1.196],[-12.83,6.378,2.447,3.037,2.868,1.205],
 [-12.142,6.402,2.451,3.121,2.895,1.215],[-11.429,6.424,2.455,3.124,2.921,1.278],
 [-10.819,6.421,2.458,3.088,2.917,1.369],[-10.788,6.421,2.458,3.085,2.917,2.067],
 [-9.374,6.393,2.461,2.991,2.887,2.077],[-7.744,6.352,2.46,2.827,2.847,2.095],
 [-5.947,6.302,2.456,2.709,2.798,2.104],[4.029,6.296,2.452,2.701,2.793,2.118],
 [9.137,6.298,2.451,2.704,2.795,2.127],[11.865,6.309,2.434,2.716,2.8,2.144],
 [13.875,6.398,2.383,2.431,2.784,2.308],[14.782,6.347,2.284,2.372,2.689,2.512],
 [15.854,6.276,2.147,2.206,2.437,2.794],[17.045,6.145,1.827,1.915,2.093,2.947],
 [18.557,5.984,1.486,1.547,1.716,2.987],[20.184,5.824,.983,1.062,1.116,2.987],
 [21.611,5.661,.451,.533,.504,2.993],[22.658,5.552,.041,.037,.044,2.997]]
const tile86=0xf3eee4,under86=0x575658
function orbitProfile(x){
 let i=1
 while(i<ov86.length-1&&ov86[i][0]<x)i++
 const a=ov86[i-1],b=ov86[i],f=clamp((x-a[0])/(b[0]-a[0]))
 return b.map((v,k)=>mix(a[k],v,f))
}
function orbitPt(row,a,s,d=0){
 const [x,Y,w,H,h]=row,v=cos(a),u=sin(a)
 return [x,Y+(v>0?H+d:h+d)*(v>0?v:-((-v)**.695)),s*(w+d)*Math.sign(u)*abs(u)**.836]
}
function orbSkin(t){
 const {T,m,near,fine}=t
 const C=new T.Color()
 for(let s of S)for(let belly of [true,false]){
    const p=[],I=[],rgb=[],uv=[],n=fine?18:near?14:9
    for(let j=0;j<ov86.length;j++){
       const row=ov86[j],[x,y,w,H,h,b]=row
       for(let i=0;i<=n;i++){
          const a=belly?mix(b,pi,i/n):b*i/n
          const v=orbitPt(row,a,s)
          p.push(...v)
          const c= x<=-20.258?0x6f6d70:x>14.771?0xe4dbcd:belly?under86:tile86
          C.set(c)
          const k=1-.089*(i%5===1&&j%3===2)-.018*(j%5)
          rgb.push(C.r*k,C.g*k,C.b*k)
          uv.push(x*(belly?.319:.42),a*(belly?.742:1.116))
          const r=p.length/3-1
          if(i&&j)I.push(r-n-2,r-n-1,r,r-n-2,r,r-1)
       }
    }
    if(s<0)I.reverse()
    t.sheet(p,I,m.thermal,uv,rgb)
 }
}
// Draw the forward pressure seal, hatch, ports, lettering, hatches and
// umbilicals in surface coordinates, where A is measured from the crown.
function ovDetail(t){
 const {near,fine,m,B,R,bar,beam,patch,G}=t
 const pt=(x,a,s,d=.024)=>orbitPt(orbitProfile(x),a,s,d)
 const arc=(x,a,b,s,r,c,n=12,d=.019)=>{
    let p=pt(x,a,s,d)
    for(let i=1;i<=n;i++){
       const q=pt(x,mix(a,b,i/n),s,d)
       bar(p,q,r,c,5)
       p=q
    }
 }
 const zone=(s,c,X,a,w,h,d=.031,n=3,l=3,sign=-1)=>{
    const p=[],I=[],uv=[]
    for(let i=0;i<=n;i++)for(let j=0;j<=l;j++){
       const u=i/n,v=j/l
       p.push(...pt(X+(u-.5)*w,a+(v-.5)*h,s,d))
       const k=p.length/3-1
       if(sign!==-1){
          const U=(sign%4)*.25+.001,V=1-(floor(sign*.25)+1)/16+.0014
          uv.push(U+.248*(s===1?u:1-u),V+.0597*(1-v))
       }
       if(i&&j)I.push(k-l-2,k-l-1,k,k-l-2,k,k-1)
    }
    if(s<0)I.reverse()
    t.sheet(p,I,c,uv.length?uv:null)
 }
 const port=(x,a,s,w,h,clr=0xddd5c6)=>{
    const n=fine?22:12,p=[],I=[]
    for(let [f,d] of [[1.22,.027],[1,.042],[.91,.013],[.03,.014]])for(let j=0;j<n;j++){
       const b=tau*j/n
       // The forward stations have a steeper slope than the ports abeam.
       const v=pt(x+f*w*cos(b),a+f*h*sin(b),s,d)
       p.push(...v)
       const i=p.length/3-1,k=j?i-1:i+n-1
       if(i>=n)I.push(k-n,k,i,k-n,i,i-n)
    }
    if(s<0)I.reverse()
    t.sheet(p,I,0x37373b)
    const v=[...pt(x,a,s,.032)],ix=[]
    for(let j=0;j<n;j++){
       const b=tau*j/n
       v.push(...pt(x+.89*w*cos(b),a+.89*h*sin(b),s,.031))
       ix.push(0,(j+1)%n+1,j+1)
    }
    if(s<0)ix.reverse()
    t.sheet(v,ix,clr)
 }
 for(let s of S){
    // Six almost black faceted windows set into the dark surround.
    const panes=[
     [[-15.596,.018],[-15.301,.456],[-14.111,.441],[-14.314,.013]],
     [[-15.222,.492],[-14.438,.846],[-13.438,.779],[-14.028,.476]],
     [[-14.347,.878],[-12.705,1.064],[-12.234,.79],[-13.344,.787]]]
    for(const points of panes){
       const render=(mat,scale,d,n)=>{
          const middle=points.reduce(([x,y],[X,Y])=>[x+X*.25,y+Y*.25],[0,0])
          const sample=(u,v)=>{
             const E=i=>mix(mix(points[0][i],points[1][i],u),mix(points[3][i],points[2][i],u),v)
             return pt(mix(middle[0],E(0),scale),mix(middle[1],E(1),scale),s,d)
          }
          const p=[],I=[]
          for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
             p.push(...sample(j/n,i/n))
             const k=p.length/3-1
             if(i&&j)I.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
          }
          if(s<0)I.reverse()
          t.sheet(p,I,mat)
       }
       render(0x514947,1.169,.059,4)
       render(0x19181a,.931,.089,4)
       render(m.glazing,.776,.108,4)
    }
    for(let [x,theta,r,a] of [[-17.856,1.227,.166,.099],[-17.398,1.258,.153,.091],
       [-16.944,1.239,.119,.067],[-16.945,1.066,.109,.059]]){
       port(x,theta,s,r,a)
    }
    port(-18.849,.271,s,.199,.101,0x81797a)
    if(s>0)port(-18.815,.001,s,.221,.11,0x979290)
    arc(-16.577,0,1.156,s,.055,0x393940,13)
    arc(-16.824,0,1.023,s,.016,0xb2afa8,13)
    arc(-9.525,0,2.098,s,.013,0xb6aa99,19)
    if(near){
       arc(-20.233,0,pi,s,.012,slate,21)
       zone(s,0x888078,-18.188,.186,.447,.337,.032)
       for(let j of [0,1,2,3]){
          const x=-18.291+.076*j
          zone(s,0x959497,x,.198,.038,.207,.039)
       }
       zone(s,0x3b393a,-17.392,1.457,.451,.064)
       zone(s,0xa39d8f,-16.603,.909,.077,.106)
       zone(s,cream,-19.453,1.036,.151,.059)
    }
    if(s>0){
       // The port-side escape hatch and its striped handle.
       port(-11.243,1.562,s,.554,.204,0xe3ddca)
       port(-11.199,1.559,s,.122,.04,black)
       zone(s,0x333539,-11.272,1.739,1.028,.078,.06)
       zone(s,gold,-11.407,1.778,.473,.028,.073)
       zone(s,black,-11.347,1.787,.306,.009,.086)
       beam(pt(-11.883,1.619,s,.065),pt(-11.266,1.54,s,.072),.055,.057,gold)
       for(let i=0;i<7;i++){
          const x=-11.804+.083*i
          B(...pt(x,1.615-.0112*i,s,.087),.029,.065,.029,black,0,0,.263)
       }
    }
    zone(s,m.ink,-7.187,1.126,2.676,.237,.046,8,5,9)
    zone(s,m.ink,4.177,1.706,4.376,.311,.053,9,6,50)
    const fx=4.177-3.201*s
    zone(s,white,fx,1.718,1.295,.222,.027)
    for(let j=0;j<7;j++)zone(s,red,fx,1.614+j*.034,1.294,.016,.042,3,1)
    zone(s,0x24305c,fx-.357*s,1.664,.568,.118,.053)
    if(fine)for(let i=0;i<5;i++)for(let j=0;j<6;j++){
       const x=fx-.357*s+(j-2.5)*.083+(.5-i%2)*.029
       B(...pt(x,1.627+i*.021,s,.061),.025,.021,.014,white)
    }
    // Payload bay doors, vents and access panels.
    for(let i=0;i<10;i++){
       const x=-8.948+i*1.871
       zone(s,ash,x,1.277,1.871,.005,.018,2,1)
       zone(s,zinc,x+.374,1.277,.085,.028,.03,2,1)
       if(i%3===1)arc(x,0,1.273,s,.009,0xbcb6ac,14)
       if(i>2){
          zone(s,0x303338,x,1.454,.402,.047,.029,2,2)
          if(i%2===0)zone(s,gun,x-.114,1.461,.079,.036,.034,1,1)
       }
    }
    zone(s,0xbab2a5,-7.429,1.523,.974,.207,.029)
    zone(s,0x938476,-7.429,1.523,.603,.13,.037)
    for(let j=0;j<9;j++)zone(s,silver,-7.429,1.466+.014*j,.598,.006,.044,1,1)
    if(near)for(let x of [-5.293,-3.771]){
       zone(s,0xc4b7a7,x,1.791,.818,.216,.027)
       zone(s,0xe2ded1,x,1.791,.765,.203,.041)
    }
 }
 R(-20.821,4.953,0,-20.886,4.953,0,.19,0x89888b,15)
 for(let j=0;j<9;j++)R(-20.891,4.953+.162*cos(j*tau/9),.162*sin(j*tau/9),-20.902,4.953+.162*cos(j*tau/9),.162*sin(j*tau/9),.012,iron,4)
}
function ovFoils(t){
 const {m,T,B,R,bar,beam,near}=t,C=new T.Color()
 const thermal={...t,sheet(p,I,c){
    const uv=[],rgb=[]
    C.set(c)
    for(let i=0;i<p.length;i+=3){
       uv.push(p[i]*.327,p[i+1]*.412+p[i+2]*.333)
       rgb.push(C.r,C.g,C.b)
    }
    t.sheet(p,I,m.thermal,uv,rgb)
 }}
 for(let s of S){
    // One continuous double-delta airfoil with rounded leading edge,
    // a grey heat shield below, elevon joints aft and a split rudder.
    const spans=[[.831,-10.02,14.076,4.261,.799],[2.316,-8.918,14.092,4.179,.693],
       [3.675,-3.523,14.152,4.083,.561],[4.538,.28,14.182,4.065,.49],
       [5.859,2.117,14.084,4.053,.433],[8.957,5.979,13.933,4.175,.283],
       [11.847,9.62,13.621,4.297,.144],[11.951,9.866,13.54,4.303,.112]]
    const foil=([z,x,X,y,h],f,w,d=0)=>[mix(x,X,f),y+h*w+d,z*s]
    const span=(ring,c)=>{
       const p=[],I=[],n=ring.length
       for(let row of spans)for(let [f,w] of ring){
          p.push(...foil(row,f,w))
          const i=p.length/3-1
          if(i>=n&&i%n!==0)I.push(i-n-1,i-1,i,i-n-1,i,i-n)
       }
       if(s<0)I.reverse()
       thermal.sheet(p,I,c)
    }
    const upper=[[.016,.33],[.063,.631],[.22,1],[.537,.855],[.773,.481],[.991,.085],[1,0]]
    span(upper,tile86)
    span([[1,0],[.993,-.172],[.744,-.659],[.23,-1.102],[.057,-.784],[.011,-.471],[0,-.123],[.002,.077],[.016,.33]],under86)
    for(let j=1;j<spans.length;j++){
       const a=spans[j-1],b=spans[j]
       bar(foil(a,.773,.491),foil(b,.773,.491),.018,slate,5)
       bar(foil(a,.744,-.67),foil(b,.744,-.67),.011,0x29242a,5)
       if(j>2)bar(foil(b,.773,.504),foil(b,.991,.096),.017,gun,5)
    }
    const [z,x,X,y]=spans.at(-1)
    bar([x,y,z*s],[X,y,z*s],.115,slate,8)
    // Two pods and the smooth fairing that covers the rear of OV-101
    // in the museum. There are no engine bells visible on this exhibit.
    loft(thermal,[[7.344,6.681,s*1.847,.151,.317],[8.104,6.684,s*2.057,.612,1.133],
       [9.652,6.633,s*2.529,1.073,1.441],[11.77,6.611,s*2.622,1.159,1.585],
       [13.816,6.598,s*2.58,1.158,1.534],[15.49,6.474,s*2.358,1.043,1.449],
       [17.344,6.233,s*1.939,.822,1.171],[18.921,5.99,s*1.471,.628,.898],
       [20.251,5.783,s*.904,.412,.623],[22.631,5.544,s*.008,.022,.024]],0xe8ddcf,near?20:10,.85)
    mark(t,10,11.499,6.965,s*3.829,1.58,.684,s>0?0:pi)
    for(let i=0;i<3;i++){
       const p=[12.754+i*.281,6.144,s*3.722]
       R(...p,p[0],p[1],p[2]+s*.067,.082,0x342f33,7)
    }
    // Surface discontinuities and the dark speed brake edge.
    beam([12.697,8.216,s*.589],[14.399,17.61,s*.24],.022,.04,0x747069)
    beam([6.211,10.511,s*.521],[14.673,10.423,s*.488],.022,.023,ash)
    beam([8.851,13.477,s*.398],[14.955,13.498,s*.37],.026,.026,ash)
 }
 fin(thermal,2.855,14.593,0,7.608,11.736,15.513,0,17.835,0xe2dbce,.592)
 fin(thermal,2.513,3.654,0,7.69,11.671,12.141,0,17.897,under86,.637)
 beam([11.694,17.881,0],[15.441,17.878,0],.474,.128,gun)
 beam([15.541,17.847,0],[14.596,7.93,0],.421,.113,slate)
}
function ovGear(t){
 const {B,R,G,near,fine,beam,bar,m}=t,q=coated(t)
 const metal=0xb9b3a9,lit=0xf3e0c7
 for(let i=0;i<3;i++){
    const [x,z,l,w]=shuttleProps[i],front=!i
    const h=front?1.263:.212,r=front?.446:.63
    const s=Math.sign(z)||1
    B(x,.114,z,l*2,.047,w*2,alloy)
    B(x,.145,z,l*2-.087,.035,w*2-.081,front?gun:0x655952)
    if(front)B(x,.709,z,1.803,1.102,1.476,0x272528)
    for(let j=0;j<4;j++){
       const end=j%2,m=j<2?-1:1
       const at=(u,y)=>[x+(end?l*m:u*l),y,z+(end?u*w:w*m)]
       for(let a of [.471,.751,1.036])bar(at(-1,a),at(1,a),.007,silver,4)
       for(let u of [0,1]){
          const [a,y,b]=at(u,.241)
          R(a,.131,b,a,1.108,b,.023,silver,6)
          B(a,.191,b,.091,.091,.091,steel)
       }
       if(!front){
          const [a,y,b]=at(-.38,.175)
          B(a,y,b,.127,.041,.127,m.lamp)
       }
    }
    const zz=front?0:z+.337*s,xx=front?x:x-.412
    for(let j of S){
       G(xx,h,zz,0,()=>tyre(q,0,j*r*.533,r,r*.398,2.126,0,0,j,'wheel',lit,metal))
       const v=zz+j*r*.978
       if(near)for(let k=0;k<12;k++){
          const a=k*tau/12,u=xx+sin(a)*r*.347,Y=h+r+cos(a)*r*.347
          R(u,Y,v,u,Y,v+j*.016,r*.033,gun,5)
       }
       beam([xx+(.863*j),h,zz-.847*r],[xx+(.863*j),h,zz+.847*r],.094,.092,iron)
    }
    bar([xx,h+r,zz],[xx,h+r,zz+r],r*.17,gun)
    const foot=[xx,h+r,zz],pivot=[xx-.202,2.776,zz-.159*s],hub=[x+.027,3.631,z-.141*s]
    bar(foot,pivot,.191,alloy,9);bar(pivot,hub,.151,silver,9)
    bar(mix3(foot,pivot,.631),pivot,.215,lit,9)
    bar(mix3(foot,pivot,.22),mix3(foot,pivot,.261),.22,gun,9)
    for(let j of S){
       const aft=[x+(front?1.257:-1.783),3.668,z+j*.315]
       bar(mix3(foot,pivot,.422),aft,.065,metal)
       bar(aft,[x+.076,3.584,z+j*.427],.047,alloy)
       const heel=[x+j*(l-.287),.191,z+.791*(front?j:-s)]
       bar(heel,hub,front?.076:.094,front?iron:honey)
       bar(heel,mix3(heel,hub,.115),.128,front?gun:orange)
       if(!front){
          const L=[x+.937,.168,z-.737*s],top=[x+.68,2.882,z-.791*s]
          bar(heel,top,.083,orange)
          if(j>0){
             bar(L,top,.113,honey)
             bar(top,[x+.579,3.691,z-.817*s],.097,alloy)
             for(let k=0;k<4;k++){
                const p=mix3(L,top,k*.276)
                B(...p,.523,.089,.151,orange)
             }
          }
       }
    }
    if(front){
       for(let j of S)B(x+.237,3.126,j*.626,2.322,.932,.077,0x9b9894,0,j*.205)
    }else{
       // Diamond pattern inside the open wheel doors.
       const a=x-.297,v=z+1.254*s
       B(a,2.801,v,3.091,1.533,.077,0x82726c,0,s*.049)
       const p=[[a-1.54,2.037,v+s*.092],[a+1.54,2.037,v+s*.092],
          [a+1.54,3.566,v+s*.03],[a-1.54,3.566,v+s*.03]]
       const rgb=[.401,.309,.279,.411,.345,.319,.187,.117,.084,.169,.113,.076]
       t.sheet(p.flat(),s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2],m.thermal,[0,0,.746,.863,1.121,.424,.374,-.439],rgb)
    }
 }
}
// A compact original set of drawings for the display cases. The dates
// describe the prototype, its glide flights and the move to New York.
function ovPosters(t){
 const {k,m,T}=t
 if(m.ovPoster)return
 const exhibits=[
    ['OV-101','Enterprise','The first orbiter','A prototype built for atmospheric flight.'],
    ['1976','Rollout','Palmdale, California','Enterprise rolled out on September 17.'],
    ['1977','Dryden','Edwards Air Force Base','The journey from Palmdale covered 36 miles.'],
    ['747','The carrier','Taxi tests','NASA measured loads on the two aircraft.'],
    ['ALT','Free flight','Approach and landing','The orbiter glided back without power.'],
    ['01','First crew','Free-flight pilots','Fred Haise and Gordon Fullerton'],
    ['02','Second crew','Free-flight pilots','Joe Engle and Richard Truly'],
    ['MSFC','Ground tests','Huntsville, Alabama','Engineers tested the stack for vibration.'],
    ['122 FT','The orbiter','Nose to tail','A ferry cone smoothed the airflow.'],
    ['78 FT','Wingspan','The double delta','The outer and inner wings differ in sweep.'],
    ['57 FT','On the runway','Landing gear','Twin wheels at each leg support the craft.'],
    ['OV-102','Columbia','The orbiters','The first shuttle to fly in space.'],
    ['2012','Bound for JFK','From Washington','A modified 747 carried the orbiter.'],
    ['PIER 86','Up the Hudson','New York City','The pavilion opened on July 19, 2012.'],
    ['2005','Soyuz TMA-6','Return to Earth','The capsule landed on October 11.'],
    ['ISS','Aboard Soyuz','The return crew','S. Krikalev, J. Phillips and G. Olsen']
 ]
 const tex=k.tex(1024,1024,g=>{
    const rand=k.rng(10237)
    const poly=(points,color)=>{
       g.fillStyle=color
       g.beginPath()
       for(let i=0;i<points.length;i++)i?g.lineTo(...points[i]):g.moveTo(...points[i])
       g.closePath();g.fill()
    }
    const s=(v,x,y,n,c,font='Arial',weight=700,w=228)=>{
       g.fillStyle=c;g.font=weight+' '+n+'px '+font
       g.fillText(v,x,y,w)
    }
    const line=(x,y,u,v,color,d=1)=>{
       g.strokeStyle=color;g.lineWidth=d;g.beginPath()
       g.moveTo(x,y);g.lineTo(u,v);g.stroke()
    }
    for(let [i,[year,title,sub,desc]] of exhibits.entries()){
       const light=i===14||i%5===3,ice=i%3===2
       const fore=light?'#282937':'#fff4d9',bg=light?'#f2d69e':ice?'#09223a':'#2d1f21'
       const ink=ice?'#4b8b9c':'#bc4825'
       g.save();g.translate(i%4*256,floor(i/4)*256)
       g.fillStyle=bg;g.fillRect(0,0,256,256)
       g.fillStyle=ink;g.fillRect(0,0,256,25)
       s('INTREPID   /   SPACE',11,17,9,'#ffffff')
       s(year,194,17,11,'#fff8de','Arial',700,51)
       s(title,11,57,28,fore)
       g.save();g.translate(9,65);g.beginPath();g.rect(0,0,238,109);g.clip()
       const gradient=g.createLinearGradient(20,-11,193,88)
       gradient.addColorStop(0,ice?'#598095':'#624335');gradient.addColorStop(.627,ice?'#153750':'#96613a')
       gradient.addColorStop(1,'#171725');g.fillStyle=gradient;g.fillRect(0,0,238,109)
       for(let j=0;j<85;j++){
          g.fillStyle='rgba(246,250,240,'+rand()*.55+')';g.fillRect(rand()*238,rand()*109,rand()*1.531,1)
       }
       for(let j=0;j<=22;j++)line(j*11,0,j*11,109,'#e7feff24',.5)
       for(let j=0;j<=10;j++)line(0,j*11,238,j*11,'#e7feff22',.5)
       g.translate(119,54)
       g.rotate((i%4-1.5)*.09)
       if(i>=14){
          g.save();g.scale(.81,.81)
          g.strokeStyle='#faefd3'
          g.fillStyle='#b28b6d';g.beginPath();g.ellipse(0,-12,41,39,0,pi,tau)
          g.lineTo(47,46);g.lineTo(-47,46);g.closePath();g.fill();g.stroke()
          g.fillStyle='#1a1b22';g.fillRect(-48,38,96,10)
          g.fillStyle='#263952';g.beginPath();g.arc(0,-15,19,0,tau);g.fill();g.stroke()
          g.fillStyle='#c1ac88';g.fillRect(-18,-58,36,8)
          g.restore()
       }else if(i%3===0||i===9){
          g.scale(.85,.637)
          const a=[[-112,0],[-98,-11],[-77,-14],[-46,-14],[-15,-25],[69,-67],[89,-67],[99,-26],[102,-16],[106,-12],[111,0]]
          poly([...a,...a.slice().reverse().map(([x,y])=>[x,-y])],'#efe8d6')
          for(let j of [-1,1]){
             line(-53,10*j,101,10*j,'#7a715a',1.4)
             line(79,j*65,88,19*j,'#7a715a',1.1)
          }
          poly([[-84,-10],[-82,0],[-84,10],[-92,3],[-92,-3]],'#282429')
          line(11,0,104,0,'#3c3834',3.1)
       }else{
          const ferry=i===4||i===12||i===8
          if(ferry)g.translate(0,-21)
          poly([[-102,4],[-97,-2],[-83,-8],[-69,-10],[-52,-19],[-43,-20],[-26,-16],[52,-16],
            [78,-49],[91,-49],[89,-16],[95,-13],[111,4],[90,11],[-76,11]],'#f2ecd8')
          poly([[-102,4],[-83,0],[-53,1],[-48,5],[88,5],[91,11],[-76,11]],'#1a1d23')
          poly([[-64,-11],[-54,-17],[-49,-17],[-48,-11]],'#232630')
          line(-38,1,66,1,'#64544c',.7)
          s('United States',17,-2,7,'#24222a')
          if(ferry){
             poly([[-123,37],[-99,21],[-50,21],[-26,26],[69,26],[102,-4],[112,-4],[107,28],
                [78,38],[43,45],[-87,45]],'#cdc4ab')
             line(-111,33,70,33,'#c52523',2)
             line(-48,11,-48,28,'#e7decb',3);line(41,11,46,29,'#e7decb',3)
          }
       }
       g.restore()
       s(sub,11,196,15,fore)
       s(desc,11,212,11,fore,'Arial',500)
       line(11,229,242,229,ink,1.247)
       s('SPACE  SHUTTLE  PAVILION',11,244,8,fore)
       s((i+1+'').padStart(2,'0'),227,245,14,fore)
       g.restore()
    }
 })
 tex.anisotropy=k.eco?2:5
 m.ovPoster=new T.MeshBasicMaterial({map:tex,toneMapped:false})
 m.ovPoster.userData.noShadow=true
}
function ovSign(t,i,x,y,z,w,h,a=0){
 const u=i%4*.25+.002,v=1-(floor(i*.25)+1)*.25+.002
 const dx=cos(a)*w*.5,dz=-sin(a)*w*.5,H=h*.5
 t.patch([[x-dx,y-H,z-dz],[x+dx,y-H,z+dz],[x+dx,y+H,z+dz],[x-dx,y+H,z-dz]],
    t.m.ovPoster,[u,v,u+.246,v,u+.246,v+.246,u,v+.246])
}
function orbExhibits(t){
 const {B,R,m,near,fine,G,beam,bar,patch}=t
 ovPosters(t)
 // Slim vitrines on the perimeter, with light bars and setback
 // apertures. The alternating cases contain models and hardware.
 for(let s of S){
    G(0,0,13.916*s,s>0?pi:0,()=>{
       B(0,1.802,.553,67.792,3.594,.199,0x333334)
       for(let i=0;i<12;i++){
          const x=(i-5.5)*5.313
          const index=s>0?i:(19-i)%16
          const rim=i%4===1?0x4b4142:i%2?0x272c31:0x5c4c44
          B(x,1.859,.704,5.194,3.133,.134,rim)
          B(x,.476,.838,5.19,.711,.419,0x3f3937)
          B(x,.832,.884,5.216,.065,.467,0xc9c1aa)
          B(x,3.346,.827,5.203,.201,.498,black)
          B(x,3.232,.934,4.919,.039,.243,m.lamp)
          for(let j of S)B(x+2.563*j,1.913,.879,.081,2.199,.453,gun)
          if(i%3===2){
             ovSign(t,index,x-1.249,1.971,.837,2.371,2.111)
             ovSign(t,(index+5)%16,x+1.249,1.971,.837,2.371,2.111)
             continue
          }
          ovSign(t,index,x-.957,2.024,.831,2.83,2.177)
          B(x+1.489,1.962,.821,1.783,2.234,.071,i%3?0xcba376:0x314164)
          B(x+1.523,1.193,.949,1.574,.057,.263,silver)
          B(x+1.523,2.976,.967,1.401,.044,.151,m.lamp)
          if(!near)continue
          const center=x+1.491
          if(i%4===1){
             // A segmented stack inside a lit case.
             R(center,1.224,.991,center,2.716,.991,.087,orange,8)
             for(let side of S)R(center+side*.126,1.226,.984,center+.126*side,2.493,.984,.043,white,6)
             B(center,1.803,1.047,.126,.975,.059,cream)
             for(let d of S)beam([center,2.047,1.044],[center+.22*d,1.411,1.039],.091,.044,ivory)
          }else if(i%4===0){
             for(let j=0;j<3;j++)for(let k=0;k<4;k++)B(center+(j-1)*.233,1.392+k*.244,.97,.226,.237,.107,[white,slate,iron,cream][(i+j+k)%4])
          }else{
             B(center,1.694,.929,.838,.947,.092,0x666259)
             for(let y of [1.498,1.87]){
                R(center-.19,y,.977,center-.19,y,1.037,.119,chalk,10)
                R(center-.19,y,1.039,center-.19,y,1.047,.098,black,10)
                B(center+.117,y,.981,.286,.223,.082,ash)
                for(let j of [0,1,2])B(center+.061+j*.068,y+.032,.982,.042,.067,.113,black)
             }
          }
          patch([[x-2.47,.889,1.082],[x+2.47,.889,1.082],[x+2.47,3.179,1.082],[x-2.47,3.179,1.082]],m.glass)
       }
    })
 }
 // The projection area stands between the entry and the capsule.
 G(28.533,0,-.254,0,()=>{
    B(0,1.744,0,5.654,3.488,9.128,0x242331)
    for(let s of S)G(2.863*s,0,0,s*half,()=>{
       B(0,1.937,0,8.971,3.039,.047,carbon)
       ovSign(t,s<0?9:0,0,1.929,.037,4.147,2.913)
       for(let j of S){
          ovSign(t,s<0?11+j:2+j,j*3.256,1.866,.038,1.951,1.976)
          B(j*2.134,1.976,.052,.079,2.933,.094,steel)
          B(j*3.177,.864,.071,2.047,.043,.056,m.lamp)
       }
    })
    for(let s of S){
       B(0,1.866,s*4.583,4.996,.869,.077,0x384467)
       type(t,s>0?59:15,0,1.881,s*4.645,4.779,.676,s>0?0:pi)
       B(0,3.357,s*4.617,5.27,.061,.067,m.lamp)
    }
 })
}
// TMA-6 sits inside a curved display case. The aperture is open through
// the return capsule's scorched skin, with a blue-lit control board behind it.
function ovCapsule(t){
 const {k,T,B,R,bar,m,fine,near,sheet,G}=t
 if(!m.ovBlue){
    m.ovBlue=new T.MeshBasicMaterial({color:0x1c59c1,toneMapped:false})
    m.ovBlue.userData.noShadow=true
 }
 G(23.771,0,6.447,-half,()=>{
    const rand=k.rng(6144),C=new T.Color(),charred=new T.Color(0x271d1a)
    const n=fine?80:near?52:26,p=[],I=[],uv=[],rgb=[]
    const H=1.882,r=.403
    const radius=y=>{
       const h=clamp((y-.485)/2.116)
       return 1.244-.219*h-.123*h*h-.417*h**5
    }
    const tracks=Array.from({length:n},()=>rand())
    const rows=near?39:21
    for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
       const a=tau*i/n,y=.479+j*2.129/rows,b=radius(y)
       const x=b*sin(a),z=b*cos(a)
       p.push(x,y,z);uv.push(a*.263,y*.227)
       const arc=cos(a+.621)*.054+cos(a*5.3)*.063+.155*rand()
       const scorch=.354+.453*sin(a*3.121)+.222*sin(9*a)+.32*tracks[i]
       const burn=clamp((2.33-y)*.738+scorch-.329+arc)
       C.set(0xd29f64).lerp(charred,burn)
       const d=.738+.36*rand()+.171*tracks[i]
       rgb.push(d*C.r,d*C.g,d*C.b)
       if(!j)continue
       const h=j*n+i,l=i?h-1:h+n-1
       const mY=y-1.063/rows,mX=b*sin(a-pi/n)
       if(z<0||hypot(mY-H,mX)>r+.005)I.push(l-n,h-n,h,l-n,h,l)
    }
    sheet(p,I,m.thermal,uv,rgb)
    R(0,.367,0,0,.471,0,1.244,black,near?39:20)
    R(0,.473,0,0,.506,0,1.25,umber,near?39:20)
    R(0,2.587,0,0,2.761,0,.535,0x51372e,near?24:11)
    R(0,2.759,0,0,2.78,0,.539,0x998671,near?24:11)
    R(0,2.779,0,0,2.831,0,.432,gun,near?24:11)
    const rim=(a,w,d)=>{
       const y=H+w*cos(a)
       return [w*sin(a),y,1.064-.559*(y-H)+d]
    }
    const band=(w,d,W,D,c,n=near?40:20)=>{
       const p=[],I=[]
       for(let i=0;i<=n;i++){
          const a=tau*i/n
          p.push(...rim(a,w,d),...rim(a,W,D))
          const k=i*2
          if(i)I.push(k-2,k-1,k,k,k-1,k+1)
       }
       sheet(p,I,c)
    }
    band(r+.142,-.283,r+.14,.038,0x372d26)
    band(r+.14,.038,r+.108,.076,0x5b4d3f)
    band(r+.108,.076,r+.014,.083,0xcdb492)
    band(r+.014,.083,r,.066,0xf8d590)
    band(r,.066,r-.011,-.212,0x333238)
    band(r-.011,-.217,r-.066,-.434,0x081431)
    const screwCount=fine?20:11
    for(let i=0;i<screwCount;i++){
       const a=tau*i/screwCount+.079
       R(...rim(a,r+.067,.068),...rim(a,r+.067,.092),.023,iron,6)
       R(...rim(a,r+.067,.095),...rim(a,r+.067,.098),.014,silver,6)
    }
    B(.141,H+.527,.875,.083,.069,.114,gun,0,0,-.136)
    B(0,H,.216,1.054,1.131,.107,0x151935)
    B(.056,H+.094,.375,.681,.626,.207,m.ovBlue)
    for(let j of S){
       B(.383*j,H-.036,.398,.187,.883,.617,0x24398a,0,.178*j)
       B(.293*j,H-.259,.457,.193,.228,.146,navy)
       B(.293*j,H-.226,.559,.161,.124,.062,m.ovBlue)
       B(.136*j,H-.255,.535,.114,.053,.095,black)
       B(.133*j,H+.185,.479,.216,.16,.051,0x1f3058)
       B(.133*j,H+.185,.526,.177,.124,.052,0x234087)
       for(let i=0;i<4;i++)for(let n=0;n<4;n++){
          const x=j*(.052+i*.054),y=H+.049-.054*n
          B(x,y,.508,.037,.033,.049,navy)
          B(x,y,.543,.031,.021,.021,i===2&&n===2?m.lamp:i%3===2?0x2c499b:0x647bb8)
       }
       bar([.228*j,H-.312,.713],[.141*j,H-.106,.682],.023,0x263678)
       B(.137*j,H-.102,.672,.061,.058,.105,0x1d235a)
    }
    for(let a of [-1.531,-.739,1.463,2.893]){
       const point=(r,h)=>[r*sin(a),h,r*cos(a)]
       const y=1.781+.223*cos(a*3.27),r=radius(y)
       R(...point(r-.132,y),...point(r+.032,y),.171,0x625040,11)
       R(...point(r+.032,y),...point(r+.057,y),.147,0x927453,11)
       R(...point(r+.057,y),...point(r+.066,y),.124,0x161622,11)
       for(let k=0;k<2;k++)R(...point(1.171,.754+k*.181),...point(1.266,.764+k*.181),.078,black,8)
    }
    const support=1.526
    R(0,.09,0,0,.181,0,support,iron,n/2)
    R(0,.18,0,0,.214,0,support,silver,n/2)
    R(0,.216,0,0,.241,0,support-.056,0x473e38,n/2)
    for(let j=0;j<6;j++){
       const a=tau*j/6
       bar([1.063*sin(a),.228,1.063*cos(a)],[.893*sin(a),.418,.893*cos(a)],.049,gun)
    }
    // The cylindrical case is cut into four leaves with a shared cap.
    const points=[],ix=[],height=3.138
    for(let j=0;j<=40;j++){
       const a=tau*j/40,b=(y,u=support)=>[sin(a)*u,y,cos(a)*u]
       points.push(...b(.211),...b(height))
       if(j)ix.push(2*j-2,2*j,2*j+1,2*j-2,2*j+1,2*j-1)
       if(j%10===4)bar(b(.208),b(height),.009,alloy)
       if(j%4===1)R(...b(height-.046,1.131),...b(height-.009,1.131),.041,m.lamp,8)
    }
    sheet(points,ix,m.glass)
    R(0,height,0,0,height+.184,0,support,0xccb798,34)
    R(0,height+.182,0,0,height+.222,0,support+.013,navy,34)
    G(0,0,0,.594,()=>{
       B(0,.656,1.559,.044,1.114,.041,silver)
       B(0,1.269,1.564,.46,.729,.045,ivory)
       ovSign(t,14,0,1.271,1.601,.441,.713)
    })
 })
}
// The pavilion is internally lit. The warm sources are the two rails
// of lamps overhead, the blue wash at the eaves and the wall displays.
// Analytic reflection bands on the floor follow the observer.
function orbMaterials(t){
 const {k,m,T}=t
 if(m.gable||t.far)return
 const map=k.tex(512,512,(g,n)=>{
    const r=k.rng(86327)
    g.fillStyle='#f7f7f6';g.fillRect(0,0,n,n)
    for(let j=0;j<12;j++){
       const y=n*j/12,h=n/12
       const d=j%4!==2?16:12,w=n/d
       for(let i=-1;i<d;i++){
          const x=(i+(j%2)*.5)*w
          g.fillStyle='rgba(41,39,35,'+(.004+r()**3*.117)+')';g.fillRect(x,y,w,h)
          g.fillStyle='#222533d1';g.fillRect(x,y,w,.584);g.fillRect(x,y,.514,h)
          g.fillStyle='#fffefa';g.fillRect(x+.756,y+.479,w-.81,.763);g.fillRect(x+.586,y+.493,.631,h-.717)
          for(let z=0;z<5;z++){
             g.fillStyle='#2827281a';g.fillRect(x+.88+r()*w,y+r()*h,r()+.26,r()+.32)
          }
       }
    }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=k.eco?3:6
 const gable=m.gable=new T.MeshStandardMaterial({color:0x1a284b,roughness:.89,side:T.DoubleSide})
 const deck=m.orbDeck=new T.MeshStandardMaterial({color:0x605e5a,roughness:.342,metalness:.28,map:m.plates.map})
 const thermal=m.thermal=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.187,roughness:.544})
 for(const [material,mode] of [[gable,'gable'],[deck,'floor'],[thermal,'thermal']]){
    material.userData.localOrigin=true
    material.customProgramCacheKey=()=> 'Pavilion86B'+mode
    material.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 space86;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec3 world86=(modelMatrix*vec4(transformed,1.)).xyz;
          vec2 uv86=world86.xz+vec2(2335.612,4000.);
          vec2 p86=vec2(dot(uv86,vec2(.9980083,-.0630801)),dot(uv86,vec2(.0630801,.9980083)))+vec2(244.656,-29.709);
          space86=vec3(dot(p86,vec2(.995017,-.099704)),world86.y-17.361,dot(p86,vec2(.099704,.995017)));
       `)
       const code=mode==='thermal'?`
          vec3 outward86=inverseTransformDirection(normal,viewMatrix);
          vec3 lights86=vec3(2.749-dx86,14.833-p86.y,7.283*sign(p86.z)-p86.z);
          float sun86=max(.0,dot(outward86,normalize(lights86)));
          float fall86=.784+.126*lamp86+.267*smoothstep(1.814,9.969,p86.y);
          vec3 emit86=vec3(.336,.304,.277)+vec3(1.276,.977,.682)*sun86*fall86;
          emit86+=vec3(.162,.222,.322)*side86;
          emit86+=vec3(.141,.109,.089)*(1.-smoothstep(2.043,6.753,abs(p86.x+12.668)));
          float graz86=pow(max(0.,1.-abs(dot(normalize(vViewPosition),normal))),3.3);
          float hotspot86=pow(max(.0,dot(normalize(lights86),r86)),12.);
          outgoingLight=outgoingLight*.173+diffuseColor.rgb*emit86+vec3(.067,.063,.058)*graz86;
          outgoingLight+=(vec3(.135,.104,.067)*hotspot86+.026*lamp86)*fall86;
       `:mode==='gable'?`
          float blue86=exp(-abs(p86.y-4.347)*.291)*smoothstep(8.55,13.46,abs(p86.z));
          float wr86=pow(abs(sin(p86.x*3.223+.213*sin(p86.z*1.7))),18.);
          float pool86=.577+.433*lamp86;
          outgoingLight=outgoingLight*.146+vec3(.008,.012,.034)*(.762+wr86*.216);
          outgoingLight+=vec3(.003,.138,.556)*blue86*pool86;
          outgoingLight+=vec3(.028,.039,.057)*pool86*exp(-abs(p86.y-14.97));
       `:`
          vec3 f86=p86;
          float rayY86=max(.066,r86.y);
          float lift86=(14.928-f86.y)/rayY86;
          vec2 reach86=f86.xz+r86.xz*lift86;
          float beamX86=abs(mod(reach86.x+2.862,5.724)-2.862);
          float line86=exp(-abs(abs(reach86.y)-6.573)*.61-beamX86*1.911);
          float band86=1.-smoothstep(.04,.39,abs(mod(reach86.y+.362,.723)-.362));
          float cover86=smoothstep(1.45,5.281,abs(p86.z))+smoothstep(12.684,19.478,abs(p86.x));
          cover86=min(1.,cover86);
          float wt86=(13.461*sign(r86.z)-p86.z)/(abs(r86.z)<.07?.07:r86.z);
          float wx86=p86.x+r86.x*wt86,wy86=p86.y+r86.y*wt86;
          float wall86=(1.-smoothstep(1.039,3.72,abs(wy86-2.401)))*(1.-smoothstep(28.,37.,abs(wx86)));
          float panel86=exp(-abs(mod(wx86+2.629,5.258)-2.629)*.531);
          vec3 metal86=diffuseColor.rgb*(.117+.277*cover86+.138*side86);
          vec3 gloss86=vec3(.294,.225,.144)*line86*(.437+.751*band86);
          gloss86+=vec3(.274,.155,.092)*wall86*panel86;
          gloss86+=vec3(.047,.076,.157)*wall86;
          outgoingLight=outgoingLight*.111+metal86+vec3(.038,.028,.023)+gloss86*(.407+.393*cover86);
          outgoingLight+=vec3(.009,.029,.087)*side86*lamp86;
       `
       s.fragmentShader='varying vec3 space86;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 p86=space86;
          vec3 reflect86=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          vec3 r86=vec3(dot(reflect86.xz,vec2(.986747,-.162265)),reflect86.y,dot(reflect86.xz,vec2(.162265,.986747)));
          float side86=smoothstep(0.,13.82,abs(p86.z));
          float dx86=mod(p86.x+2.862,5.724);
          float lamp86=1.-smoothstep(.043,2.859,abs(dx86-2.862));
          ${code}
          #include <opaque_fragment>
       `)
    }
 }
}
function orbGallery(t){
 const {B,R,G,m,patch,near,far,bar,beam,box}=t
 const h=(podTop-podH)/podCount,west=-arch86+.169,mid=(west+podApron)*.5,d=podApron-west
 const glass=(x,v,u,w)=>{
    const a=(x,v,y)=>[x,podTop+y,v]
    patch([a(x,v,.081),a(u,w,.081),a(u,w,1.023),a(x,v,1.023)],m.glass)
    const n=ceil(hypot(u-x,w-v)/1.672)
    for(let i=0;i<=n;i++){
       const p=mix(x,u,i/n),q=mix(v,w,i/n)
       R(p,podTop+.051,q,p,podTop+1.081,q,.033,silver,6)
       B(p,podTop+.122,q,.115,.291,.095,alloy)
    }
    beam(a(x,v,.106),a(u,w,.106),.118,.121,alloy)
    bar(a(x,v,1.067),a(u,w,1.067),.052,silver,7)
 }
 B(mid,podTop-.192,0,d,.384,podOuter*2,steel)
 box(west,podApron,-podOuter,podOuter,m.orbDeck,podTop+.009,7.641)
 for(let [x,z] of podPosts){
    B(x,2.086,z,.194,4.103,.199,alloy)
    for(let d of S)beam([x,2.621,z],[x,3.881,z+.916*d],.102,.12,galv86)
 }
 for(let x=west+.341;x<podApron;x+=1.736){
    B(x,podTop-.525,0,.16,.306,podOuter*2,galv86)
    for(let z of [-5.137,0,5.137])B(x,3.603,z,.113,.062,1.721,m.lamp)
 }
 glass(podApron,-podLane+podWidth,podApron,podLane-podWidth)
 for(let s of S){
    const v=podLane*s
    glass(west,s*podOuter,podApron,s*podOuter)
    for(let i=0;i<podCount;i++){
       const y=podH+h*(i+1),x=podToe-podStep*(i+.5)
       B(x,y-.087,v,podStep,.174,podWidth*2,gun)
       B(x+.109,y+.004,v,.045,.018,podWidth*2-.023,alloy)
       if(near)for(let j of S)B(x+.109,y+.016,v+j*(podWidth-.093),.021,.011,.137,cream)
    }
    for(let d of S){
       const z=v+podWidth*d
       beam([podToe,podH-.022,z],[podApron,podTop-.152,z],.081,.247,steel)
       rail(t,podToe,z,podApron,z,podH+.108,podTop+.024,1.071,alloy,1.418,false)
       bar([podToe,podH+.888,z-d*.081],[podApron,podTop+.831,z-d*.081],.026,silver,6)
       for(let i of [8,16])B(podToe-podStep*i,podH+h*i*.5,z,.16,h*i,.133,gun)
    }
    B(podToe-.869,podH+1.224,v+s*1.169,1.628,.394,.08,navy)
    type(t,59,podToe-.869,podH+1.241,v+s*1.216,1.477,.207,s>0?0:pi)
 }
 B(west+.057,podTop+1.928,0,.112,3.716,16.744,carbon)
 type(t,15,west+.126,podTop+2.247,0,7.478,.883,half)
}
const galv86=0x88919a
function podHall(t){
 const {B,R,G,m,near,far,patch,bar,beam,box}=t
 const u=arch86,w=roof86,eave=10.533,peak=19.523
 const outline=[[-w,0],[-w,eave],[0,peak],[w,eave],[w,0]]
 let d=0
 for(let i=1;i<outline.length;i++){
    const [z,y]=outline[i-1],[Z,Y]=outline[i],D=d+hypot(Z-z,Y-y)
    patch([[-u,y,z],[-u,Y,Z],[u,Y,Z],[u,y,z]],m.roof,[0,d*.075,0,D*.075,4.03,D*.075,4.03,d*.075])
    for(const s of S){
       if(i===1||i===outline.length-1)continue
       patch([[s*u,4.148,z],[s*u,4.148,Z],[s*u,Y,Z],[s*u,y,z]],m.roof,[z*.074,0,Z*.074,0,Z*.074,Y*.073,z*.074,y*.073],s>0)
    }
    if(!far){
       const low=y>.3?y-.168:0,high=Y>.3?Y-.168:0
       patch([[-u,low,z*.992],[u,low,z*.992],[u,high,Z*.992],[-u,high,Z*.992]],m.gable)
       for(let j=0;j<=12;j++){
          const a=mix(-u,u,j/12)
          beam([a,low,z*.983],[a,high,Z*.983],.065,.083,alloy)
          if(j===0||j===12||i<2||i>3)continue
          // Strings of paired theatrical spots on either side of the ridge.
          const s=i===2?-1:1
          const rail=z=>[a,peak-.741-z*(peak-eave)/w,z*s]
          beam(rail(4.239),rail(9.188),.182,.182,black)
          for(let k=0;k<5;k++){
             const [x,y,z]=rail(4.749+k*.951)
             const f=[x+.074,y-.462,z-s*.148]
             R(x,y-.044,z,...f,.146,black,7)
             R(...f,x+.076,y-.479,z-s*.165,.113,k===3?0x384755:m.lamp,7)
          }
       }
    }
    d=D
 }
 B(-u,2.066,0,.344,4.166,w*2,white)
 B(u,2.066,3.977,.344,4.166,19.864,white)
 B(u,2.066,-13.063,.344,4.166,1.706,white)
 B(u,3.843,-9.071,.716,.682,6.545,navy)
 type(t,14,u+.377,3.868,-9.071,6.338,.598,half)
 for(let v of [-12.228,-5.945])B(u,1.794,v,.761,3.55,.291,navy)
 if(far)return
 for(let s of S){
    const x=s*(u-.246)
    patch([[x,4.134,-w],[x,4.134,w],[x,eave-.167,w],[x,eave-.167,-w]],m.gable)
    patch([[x,eave-.167,-w],[x,eave-.167,w],[x,peak-.173,0]],m.gable)
    if(s<0)patch([[x,.026,-w],[x,.026,w],[x,4.146,w],[x,4.146,-w]],m.gable)
    B(0,.295,s*(w-.054),u*2,.576,.299,gun)
    B(0,3.713,s*(w-.391),u*2,.237,.283,0x20517a)
    for(let i=0;i<19;i++){
       const x=mix(-u+.211,u-.216,i/18)
       B(x,2.25,s*(w-.374),.072,4.532,.207,gun)
       B(x,3.878,s*(w-.548),3.51,.061,.081,0x4873c5)
       B(x,3.419,s*(w-.682),2.714,.064,.081,m.lamp)
    }
 }
 box(-u+.016,u-.017,-w+.091,w-.091,m.orbDeck,podH,7.051)
}
function tensile(t){
 const {B,R,G,m,near,fine,far,patch,box,bar,beam,k}=t
 orbMaterials(t)
 G(hangar86.x,flightY,hangar86.z,hangar86.a,()=>{
    podHall(t)
    if(far)return
    k.phases(function overlook(){orbGallery(t)},function orbiter(){orbSkin(t);ovDetail(t)},
       function wings(){ovFoils(t);ovGear(t)})
    k.phases(function exhibits(){orbExhibits(t)},function returnModule(){ovCapsule(t)})
 })
 const [x,z,l,w]=maintenance86
 G(x,flightY,z,0,()=>{
    const n=far?5:11
    for(let s of S){
       B(0,2.173,s*w,l*2,4.351,.227,white)
       B(s*l,2.171,0,.247,4.374,w*2,white)
    }
    for(let j=0;j<n;j++){
       const a=pi*j/n,b=pi*(j+1)/n,v=-w*cos(a),V=-w*cos(b),h=4.276+4.867*sin(a),H=4.276+4.867*sin(b)
       patch([[-l,h,v],[-l,H,V],[l,H,V],[l,h,v]],white)
       for(let s of S)patch([[s*l,4.241,v],[s*l,4.241,V],[s*l,H,V],[s*l,h,v]],white,null,s>0)
    }
    for(let s of S)for(let j=0;j<8;j++){
       const u=mix(-14,14,j/7)
       B(u,2.233,s*(w+.142),.124,4.459,.157,alloy)
       if(j%2===0)B(u+1.35,1.94,s*(w+.139),1.872,1.257,.136,m.glazing)
    }
    type(t,20,l+.144,3.461,0,6.773,.782,half)
 })
}
const lowerCraft=[
 [52,-89.923,28.641,-.612,10.146,11.647,0x20344f,white,'prop'],
 [41,-134.673,29.272,.629,12.131,13.198,0x45596e,navy,'prop'],
 [42,-147.723,32.249,.072,11.944,8.331,jetLight,navy,'delta'],
 [54,-159.376,28.328,0,8.337,9.528,white,orange,'prop'],
 [37,-172.3,27.626,-.081,15.281,9.12,jetGrey,gun,'jet']
]
for(let [i,x,z,a,l,w] of lowerCraft)lowerZones.push([x,z,l*.529,w*.473,a])
for(let x of [-241.779,-210.879,-189.882,-113.566,-75.797])lowerZones.push([x,28.143,4.442,3.955])
function hangar(t){
 const {B,R,G,box,near,far,m,patch,bar,beam}=t,Y=hangarY
 if(far)return
 box(-255.19,-64.61,hangarFront,hangarBack,m.plates,Y,13.777)
 B(-159.9,Y-.243,islandCenter,190.57,.415,29.084,gun)
 for(let x of [-255.216,-64.6])B(x,Y+3.767,islandCenter,.313,7.522,28.926,alloy)
 const a=flightY-.987
 for(let i=0;i<24;i++){
    const x=-253.677+i*8.055
    B(x,a,islandCenter,.223,.505,28.931,gun)
    B(x,a-.269,islandCenter,.421,.094,28.947,alloy)
    for(let s of S){
       const z=islandCenter+s*10.289
       beam([x,Y+4.912,islandCenter+s*14.382],[x,a-.216,z],.234,.217,zinc)
       B(x,a-.406,z,.273,.142,5.716,m.lamp)
       if(near){
          B(x,a-.381,islandCenter+s*3.966,.197,.087,4.539,m.lamp)
          for(let j=0;j<3;j++)R(x-4,a-.452,z-.573*j,x+4,a-.452,z-.573*j,.083,[red,steel,brass][j],6)
       }
    }
 }
 for(let [j,x] of [-241.779,-210.879,-189.882,-113.566,-75.797].entries()){
    G(x,Y,28.143,0,()=>{
       B(0,.131,0,8.879,.237,7.853,navy)
       B(0,.276,0,8.69,.062,7.695,alloy)
       if(j%2===0){
          R(.436,.316,0,.436,.841,0,2.062,carbon,13)
          pill(t,.482,2.069,0,1.912,1.8,1.854,0xc3cdc8,near?13:7)
          R(.527,2.309,1.229,.527,2.309,2.07,.649,zinc,11)
          R(.527,2.309,2.086,.527,2.309,2.096,.48,black,11)
          R(.432,3.561,0,.432,4.168,0,.961,gun,11)
          type(t,29,0,.723,-3.067,2.192,.463,pi)
       }else{
          B(0,.514,0,1.237,.351,3.011,gun)
          R(0,.646,0,0,2.912,0,.156,silver,7)
          engine(t,-2.857,2.861,2.247,0,1.041,alloy)
          for(let i=0;i<13;i++)R(-1.941+i*.27,2.244,0,-1.928+i*.27,2.247,0,1.101,gun,10)
          prop(t,2.935,2.247,0,1.823,4)
       }
       for(let s of S)rail(t,-4.332,s*3.773,4.332,s*3.773,.233,.233,.894,gun)
       displaySign(t,-1.461,-3.779,.279,pi,j%2?56:59)
    })
 }
 for(let [i,x] of [-94.886,-153.673,-206.628].entries()){
    B(x,Y+3.929,41.712,49.99,4.841,.217,navy)
    type(t,56+i,x,Y+5.639,41.539,8.763,1.047,pi)
    for(let j=0;j<8;j++){
       const u=x-21.651+6.127*j
       B(u,Y+2.978,41.573,5.633,2.876,.161,[0x64798e,0x3a5362,0x547682][j%3])
       type(t,j%2===0?1:22,u,Y+3.911,41.469,4.197,.396,pi)
       if(near)for(let t1=0;t1<8;t1++)B(u,Y+3.434-.151*t1,41.477,2.883-.13*(t1%3),.028,.077,chalk)
    }
 }
 for(let [x,z] of [[-133.182,18.927],[-119.953,18.927],[-191.182,18.927]]){
    B(x,Y+5.091,z,7.119,1.123,.26,navy)
    for(let s of S)type(t,s<0?60:61,x,Y+5.084,z+.143*s,6.847,.864,s===1?0:pi)
 }
 for(const row of lowerCraft){
    aircraft(t,row,Y)
    displaySign(t,row[1],row[2]-row[5]*.487,Y,pi,row[0])
 }
}
function helicopter(t,id,l,w,body,stripe){
 const {B,R,G,bar,near,far}=t,H=id===49?2.063:id===46?1.935:1.692,W=id===48?.605:id===46?.982:1.131
 const L=l*.5,big=id===46||id===49
 const c=id===46?1:.34
 const ribs=[[-.989,.831,.081],[-.79,.711,c*.746],[-.466,.417,c],[-.169,.015,.972],[.171,0,1],[.699,0,.99],[.873,-.083,.821],[.992,-.152,.391]]
 loft(t,ribs.map(([u,v,r])=>[u*L,H+v,0,r*W,1.136*r]),body,near?11:7,.778)
 canopy(t,.734*L,H+.496,0,.217*L,.973*W,.74,body)
 if(!far)for(let s of S){
    B(.278*L,H+.47,s*W,.293*L,.727,.097,airglass)
    B(.678*L,H-.017,s*(W+.038),.306*L,.123,.093,stripe)
    B(.561*L,H+.276,s*W,.072,1.348,.06,alloy)
    if(big){
       for(let a of [.757,-.36])tyre(t,a*L,s*.944,.272,.098,H-.363,0,-s*.336,s,true)
       if(id===49)pill(t,.11,H-.73,s*1.053,2.097,.467,.418,stripe,8)
    }else{
       bar([-L*.19,.078,s*1.019],[L*.818,.078,s*1.019],.071,zinc)
       bar([L*.818,.078,s*1.019],[L*.976,.423,s*1.011],.068,zinc)
       for(let u of [.044,.572])bar([L*u,.078,s*1.019],[L*(u-.151),H-.549,s*.523],.066,alloy)
    }
    if(near){
       bar([L*.123,H+.851,s*W],[L*.49,H+.851,s*W],.026,silver)
       type(t,31,-.184*L,H+.293,s*W*1.017,1.463,.231,s>0?0:pi)
    }
 }
 if(id!==46){
    fin(t,-L,-L*.65,0,H+.674,-L*1.056,-L*.871,0,H+2.829,body,.087)
    fin(t,-L*1.057,-L*.876,0,H+2.589,-L*1.062,-L*.871,0,H+2.866,stripe)
    R(-L*.941,H+1.931,-.431,-L*.941,H+1.931,.111,.131,zinc)
    for(let a of [.562,2.135])B(-L*.941,H+1.931,-.438,.118,2.114,.043,gun,0,0,a)
 }
 for(const [u,h] of id===46?[[-.719,2.489],[.647,1.877]]:[[.199,1.959]]){
    const x=u*L
    pill(t,x,H+1.066,0,1.173,.477,.51,body,7)
    R(x,H+.68,0,x,H+h+.081,0,.122,zinc)
    R(x,H+h-.146,0,x,H+h,0,.367,gun)
    const n=id===49?3:2
    for(let i=0;i<n;i++){
       const a=(i-(n-1)*.5)*.241+(u>.36?pi:0)
       const d=id===46?4.247:6.26
       G(x,H+h,0,a,()=>{
          B(-d*.5,-.048,0,d,.061,.268,gun,0,0,.021)
          B(-d+.198,-.098,0,.394,.065,.271,honey,0,0,.021)
          if(near)bar([-.637,-.06,0],[.171,-.456,0],.048,alloy)
       })
    }
 }
}
const flightRow=[
 // label, x, z, heading, length, span, livery, accent, variant
 [32,-32.322,17.43,3.293,30.98,16.64,black,iron,'a12'],
 [33,-54.296,17.381,3.494,14.712,9.603,0xabb2b9,0x737983,'falcon'],
 [34,-68.816,17.241,3.556,15.092,8.244,0xcda874,0xcacd9b,'delta'],
 [35,-28.191,36.583,2.956,19.034,11.279,jetGrey,night,'tomcat'],
 [36,-44.293,36.771,2.441,17.164,11.209,0xbecbcd,0x294876,'phantom'],
 [37,-54.248,36.828,2.344,16.474,9.987,0xc9d0cb,berry,'jet'],
 [39,-62.911,36.406,2.38,12.552,9.861,0x1d2931,gold,'jet'],
 [40,-76.238,36.621,2.063,13.716,15.552,jetLight,gun,'tracer'],
 [38,-90.212,37.588,2.36,16.027,13.197,jetLight,blue,'intruder'],
 [51,-98.877,36.734,1.879,11.869,10.52,0x99a3a7,0xe1bb3e,'jet'],
 [54,-107.302,35.855,2.425,8.758,9.778,white,red,'prop'],
 [53,-115.464,35.394,.694,11.625,10.501,0xb1a193,0x693a34,'prop'],
 [49,-101.46,15.626,4.532,12.943,3.717,white,red,'rotor'],
 [47,-107.706,15.798,4.472,12.202,3.821,0x58604a,0x383d2f,'rotor'],
 [48,-113.195,15.637,4.331,13.646,3.261,0x777357,0x713f2b,'rotor'],
 [46,-119.605,15.414,4.632,11.836,3.471,white,orange,'rotor'],
 [50,-151.771,7.483,4.071,16.589,11.131,0xb5bec0,navy,'jet'],
 [55,-162.996,7.898,4.102,14.258,8.698,0x53666c,gun,'jet'],
 [45,-173.192,8.933,4.219,13.885,9.417,0x265898,brightYellow,'jet'],
 [44,-182.153,8.849,4.361,14.427,7.214,0x697548,0x564327,'mig'],
 [43,-190.637,11.417,4.092,11.371,9.344,silver,0x972f20,'mig']
]
const signs=[
 [-76.117,24.195,-20.331,24.195,1,[-67.11,-53.1,-39.54]],
 [-118.601,29.683,-70.579,29.683,-1,[-115.415,-107.344,-98.93,-90.14,-76.28]],
 [-69.424,29.681,-19.156,29.681,-1,[-62.973,-54.294,-44.244,-30.452]],
 [-123.476,23.321,-95.271,23.321,1,[-119.642,-113.191,-107.702,-101.48]],
 [-198.428,19.945,-144.818,17.731,1,[-190.637,-182.153,-173.193,-162.991,-151.758]]
]
for(const [x,z,X,Z,s,at] of signs){
 const a=atan2(z-Z,X-x),w=hypot(X-x,Z-z)
 planeZones.push([(x+X)*.5,(z+Z)*.5,w*.5,.097,a])
 for(let u of at){
    const v=mix(z,Z,(u-x)/(X-x))
    planeZones.push([u,v+s*.312,.469,.244,a])
 }
}
for(let [id,x,z,a,l,w] of flightRow){
 planeZones.push([x,z,.46*l,min(1.336,w*.27),a])
 if(w>5)planeZones.push([x-l*.087*cos(a),z+l*.087*sin(a),.143*l,w*.323,a])
}
function displaySign(t,x,z,y,a,id,small=false){
 const {B,R,G,near}=t
 if(!near)return
 G(x,y,z,a,()=>{
    B(0,.038,0,.446,.072,.339,gun)
    B(0,.568,0,.112,1.062,.141,zinc)
    B(0,1.033,0,small?.812:1.011,.429,.086,navy)
    type(t,id,0,1.119,.046,small?.768:.959,.115)
    B(-.271,.967,.049,.178,.109,.009,sky)
    for(let j=0;j<3;j++)B(.108,.999-j*.028,.049,.459-.047*j,.011,.01,alloy)
 })
}
function exhibitRails(t){
 const {near,far,bar,B,R}=t
 if(far)return
 for(const [x,z,X,Z,s,at] of signs){
    const count=ceil(hypot(X-x,Z-z)/(near?1.816:3.632))
    for(let i=0;i<=count;i++){
       const u=mix(x,X,i/count),v=mix(z,Z,i/count)
       R(u,flightY,v,u,flightY+.926,v,.039,alloy,5)
       if(near)R(u,flightY,v,u,flightY+.037,v,.108,gun,7)
    }
    for(let y of [.887,.369])bar([x,flightY+y,z],[X,flightY+y,Z],.013,silver,4)
    for(let u of at){
       const v=mix(z,Z,(u-x)/(X-x)),row=flightRow.find(q=>abs(q[1]-u)<1.27)
       if(row)displaySign(t,u,v+.312*s,flightY,s===1?0:pi,row[0])
    }
 }
}
function aircraft(raw,row,y=flightY){
 const t=coated(raw)
 const [id,x,z,a,l,w,col,accent,variant]=row
 t.G(x,y,z,a,()=>{
    if(variant==='rotor')helicopter(t,id,l,w,col,accent)
    else if(!t.far||id===32)jet(t,id,l,w,col,accent,variant)
    else{
       const h=1.921
       loft(t,[[-l*.481,h+.248,0,.264],[-l*.159,h,0,.78],[l*.26,h,0,.781],[l*.5,h,0,.105]],col,5)
       for(let s of S)wing(t,-l*.144,l*.153,s*.041,h,-l*.348,-l*.247,s*w*.445,h+.104,col)
       fin(t,-l*.446,-l*.256,0,h,-l*.51,-l*.339,0,h+2.565,col)
    }
 })
}
const pierEdge=-301.563,apronEdge=4.712
const pierBack=-35.472,pierFace=9.723
const silhouettes=[
 [-245.287,1.015,6.148,5.847],[-62.615,-12.721,1.036,3.114],[-62.615,2.352,1.036,7.114],
 [-39.841,-15.436,23.147,.176],[-42.469,9.207,19.757,.167],[-19.779,.191,2.83,.182],[-22.586,4.661,.192,4.78],
 [-17.029,-12.633,.172,2.953],[-17.029,-2.411,.173,2.645],[-47.329,-12.174,8.386,1.137],[-36.016,2.659,7.13,2.158],
 [-72.441,-27.668,10.71,1.554],[-101.19,-33.619,2.137,1.461]
]
function pierLevel(x,z){
 if(x< -16.413)return pierY
 return mix(pierY,ground(x,z)+.027,smooth((x+16.413)/(apronEdge+16.413)))
}
function pierWalk(x,z,eye){
 if(x< -238.6){const y=adWalk(x,z,eye);if(y!==null)return y}
 if(eye>6.512||between(x,west46Toe,west46X)&&between(z,5.61,8.568))return null
 const g=growlerWalk(x,z,eye)
 if(g!==null)return g
 if(!between(x,pierEdge,apronEdge)||!between(z,pierBack,pierFace))return null
 return pierLevel(x,z)
}
function pierBlock(x,z,eye){
 if(x< -238.6&&adBlock(x,z,eye))return true
 if(eye>6.512||!between(x,pierEdge-.52,apronEdge+.165)||!between(z,pierBack-11.768,pierFace+.52))return false
 if(z<pierBack+.363)return growlerBlock(x,z,eye)
 if(x<pierEdge+.391||z>pierFace-.331||z<pierBack+.342)return true
 if(!clearOf(x,z,silhouettes)||!clearOf(x,z,pierFixtures))return true
 return false
}
// Stainless promenade rail, concrete edge beam and separate battered
// timber fenders. The same knots drive guard contacts at the water.
function edge(line,r=.378){
 return (x,z)=>{
    for(let i=1;i<line.length;i++)if(onLine(x,z,line[i-1],line[i],r))return true
    return false
 }
}
function quay(t,line,{posts=true,rail=true,rings=true}={}){
 const {B,R,G,k,m,near,fine,far,beam,bar}=t
 for(let j=1;j<line.length;j++){
    const [x,z,y=pierY]=line[j-1],[X,Z,Y=pierY]=line[j],dx=X-x,dz=Z-z,d=hypot(dx,dz)
    const n=ceil(d/(far?5.34:2.675)),a=atan2(dx,dz)
    const at=(u,h)=>[x+dx*u,mix(y,Y,u)+h,z+dz*u]
    if(posts){
       beam(at(0,-.639),at(1,-.639),.261,1.256,ash)
       beam(at(0,-1.356),at(1,-1.356),.323,.268,slate)
       if(!far)beam(at(0,-1.944),at(1,-1.944),.281,.218,0x484039)
    }
    if(rail){
       bar(at(0,1.076),at(1,1.076),.052,silver,7)
       if(!far){
          beam(at(0,.126),at(1,.126),.067,.059,steel)
          for(let h of near?[.308,.508,.701,.883]:[.349,.814])bar(at(0,h),at(1,h),.0159,alloy,4)
       }
    }
    for(let i=0;i<n;i++){
       const [u,v,w]=at((i+.031)/n,0)
       if(posts&&(i%2===0||far)){
          R(u,-1.081,w,u,v-1.142,w,.259,iron,far?5:7)
          if(near){
             R(u,v-1.635,w,u,v-1.531,w,.294,zinc,7)
             R(u,v-2.557,w,u,v-2.407,w,.286,gun,7)
             R(u,-.23,w,u,.307,w,.267,0x43534a,7)
          }
       }
       if(!far&&rail){
          B(u,v+.541,w,.057,1.069,.096,steel,a)
          B(u,v+.083,w,.119,.117,.171,zinc,a)
          if(fine){
             B(u,v+1.049,w,.131,.096,.09,alloy,a)
             B(u,v+.035,w,.201,.061,.2,gun,a)
          }
       }
    }
    if(rings&&!far&&d>35)for(let i=0;i<d-23;i+=67){
       const [u,v,w]=at((i+22.35)/d,.539)
       G(u,v,w,a,()=>{
          B(0,0,0,.181,.463,.762,red)
          R(-.117,0,0,.116,0,0,.398,red,near?15:8)
          for(let s of S){
             R(s*.109,0,0,s*.128,0,0,.275,white,13)
             R(s*.124,0,0,s*.137,0,0,.177,red,11)
             if(fine)for(let h of [-1,1])B(s*.138,.212*h,0,.009,.142,.047,red)
          }
       })
    }
 }
}

function plaza86(t){
 const {B,R,G,k,near,far,m,box,patch,top,bar}=t
 box(pierEdge,-16.413,pierBack,pierFace,m.pavers,pierY,8.749,-.235)
 B((pierEdge-16.413)*.5,pierY-.514,(pierBack+pierFace)*.5,-16.413-pierEdge,.969,pierFace-pierBack,ash)
 box(pierEdge+.425,-89.246,pierBack+.318,pierBack+6.55,m.pavers,pierY+.021,5.332,.031)
 const n=far?4:19
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=mix(-16.413,apronEdge,i/n),X=mix(-16.413,apronEdge,(i+1)/n)
    const z=mix(pierBack,pierFace,j/n),Z=mix(pierBack,pierFace,(j+1)/n)
    const p=[[x,z],[x,Z],[X,Z],[X,z]]
    patch(p.map(([u,v])=>[u,pierLevel(u,v),v]),m.pavers,p.flatMap(([u,v])=>[(u*.973+v*.233)/8.749,(-u*.233+v*.973)/8.749]))
 }
 for(let z of [pierBack,pierFace]){
    const row=[]
    for(let j=0;j<13;j++){
       const x=mix(-16.413,apronEdge,j/12)
       row.push([x,z,pierLevel(x,z)])
    }
    quay(t,row,{rings:false})
 }
 quay(t,[[-16.413,pierFace],[pierEdge,pierFace],[pierEdge,pierBack],[subRamps[0]-1.012,pierBack]])
 quay(t,[[subRamps[0]+1.012,pierBack],[subRamps[1]-1.012,pierBack]])
 quay(t,[[subRamps[1]+1.012,pierBack],[-16.413,pierBack]])
 if(far)return
 for(let i=0;i<9;i++){
    const x=-220.356+i*15.128
    R(x,pierY,-32.433,x,pierY+4.329,-32.433,.086,white,7)
    R(x+5.71,pierY,-31.917,x+5.71,pierY+4.052,-31.917,.083,white,7)
    const A=[x-4.746,pierY+3.131,-34.361],D=[x+7.287,pierY+3.511,-34.657]
    const P=[x+.088,pierY+4.271,-32.433],Q=[x+5.712,pierY+3.967,-31.914]
    const E=[x-3.625,pierY+3.217,-28.61],F=[x+5.583,pierY+2.929,-28.717]
    for(let p of [[A,D,P],[P,D,Q],[P,Q,E],[Q,F,E]]){
       patch(p,m.roof,[0,0,.528,.891,.744,.014])
       for(let i=0;i<3;i++)bar(p[i],p[(i+1)%3],.023,silver,4)
    }
    for(let s of S){
       const u=x+2.331+2*s
       if(abs(u+114.857)<2.161)continue
       B(u,pierY+.456,-30.411,2.475,.138,.518,oak)
       B(u,pierY+.767,-30.609,2.475,.367,.078,oak)
       for(let d of S)B(u+d*.891,pierY+.238,-30.411,.11,.458,.403,gun)
    }
 }
 for(let x=-285;x<=-98;x+=24.603){
    const z=-1.238
    G(x,pierY,z,0,()=>{
       R(0,0,0,0,6.091,0,.093,gun,7)
       B(0,6.039,-.317,.312,.179,.878,zinc)
       B(0,5.939,-.472,.267,.041,.451,m.lamp)
       B(-.504,4.133,0,.932,2.474,.085,cobalt)
       B(-.504,3.157,0,.936,.513,.11,red)
       type(t,2,-.504,4.536,-.047,.88,.183,pi)
    })
 }
}
function entrance86(t){
 const {B,G,R,m,near,fine,far,box,bar,beam}=t,h=pierY
 B(-39.798,h+10.357,-3.111,46.331,1.191,25.398,gun)
 B(-40.357,h+11.087,-3.127,44.527,.255,23.828,steel)
 B(-40.469,h+11.306,-4.869,39.563,.317,16.994,slate)
 B(-44.579,h+11.801,-4.922,10.763,.798,5.782,zinc)
 B(-62.615,h+5.212,-12.721,2.072,10.428,6.228,gun)
 B(-62.615,h+5.214,2.352,2.072,10.429,14.228,gun)
 B(-62.615,h+7.194,-7.197,1.987,5.447,4.95,steel)
 B(-17.056,h+5.134,-12.647,.672,10.329,5.931,iron)
 B(-17.056,h+5.134,-2.511,.666,10.329,5.371,iron)
 B(-17.056,h+7.283,-7.401,.682,5.559,4.908,gun)
 B(-22.67,h+4.971,2.597,.382,10.134,4.964,zinc)
 B(-22.67,6.061,7.142,.382,6.899,4.209,zinc)
 type(t,1,-22.456,7.131,7.141,3.981,.712,half)
 B(-19.836,h+4.938,.143,5.72,10.069,.368,gun)
 for(const [x,z,W,s] of [[-39.841,-15.436,46.294,-1],[-42.469,9.207,39.514,1]]){
    B(x,h+4.944,z,W,10.033,.352,m.glazing)
    if(far)continue
    const n=round(W/1.644)
    for(let j=0;j<=n;j++){
       const u=x-W*.5+W*j/n
       B(u,h+4.95,z,.119,10.019,.53,steel)
       if(j%4===0)B(u,h+5.01,z,.297,10.156,.923,iron)
    }
    for(let y of [1.314,3.479,6.151,8.663])B(x,h+y,z,W,.154,.566,zinc)
    type(t,1,x,h+7.382,z+.334*s,17.256,1.499,s===1?0:pi)
 }
 for(let s of S){
    const x=s===1?-16.609:-63.744
    B(x,h+6.626,-6.854,.295,4.037,16.591,navy)
    type(t,0,x+s*.164,h+7.417,-6.964,12.142,1.746,s*half)
    type(t,3,x+s*.177,h+5.504,-6.863,12.06,.862,s*half)
    B(x+s*1.731,h+4.539,-7.077,3.672,.221,8.351,steel)
    type(t,s===1?4:61,x+s*3.581,h+4.291,-7.377,4.452,.547,s*half)
 }
 if(!far){
    B(-47.329,h+.511,-12.174,16.784,1.028,2.263,navy)
    B(-47.329,h+1.103,-12.174,16.921,.166,2.351,ivory)
    B(-47.329,h+3.123,-12.583,16.912,.821,.302,navy)
    for(let i=0;i<5;i++){
       const x=-53.744+i*3.255
       B(x,h+1.46,-12.143,.73,.512,.082,carbon)
       B(x,h+1.47,-12.088,.663,.388,.05,blue)
       type(t,5,x,h+3.143,-12.415,2.817,.426)
    }
    B(-36.016,h+1.17,2.659,14.26,2.351,4.316,steel)
    type(t,6,-36.016,h+1.557,.479,8.519,.912,pi)
    for(let i=0;i<11;i++){
       const v=-57.336+i*3.247
       B(v,h+9.426,-4.032,.254,.174,16.587,m.lamp)
    }
    for(let s of S)for(let j=0;j<6;j++){
       const x=-49.215+j*4.171
       B(x,h+7.852,-7.351+s*3.736,3.338,4.816,.183,[navy,red,gun][j%3])
       type(t,[2,14,15,13,12,22][j],x,h+6.498,-7.351+s*3.632,2.887,.476,s===1?pi:0)
    }
 }
 B(-245.287,h+2.446,1.015,12.296,4.892,11.694,steel)
 B(-245.287,h+4.923,1.015,12.831,.489,12.016,alloy)
 type(t,13,-245.277,h+3.373,-4.87,7.146,.987,pi)
 B(-72.441,h+1.397,-27.668,21.443,2.816,3.111,m.glazing)
 B(-72.441,h+3.072,-27.668,23.117,.692,7.449,white)
 type(t,62,-72.441,h+3.076,-23.904,10.199,.616)
}
const pierFixtures=[],concordeP=axes(-270.36,-21.146,.16)
const adY=4.413,adDoor=17.664,adStep=.278,adRun=25,adLanding=16.708
const adRear=adLanding-adRun*adStep,adStair=-5.541,adW=.937
const adWing=18.596,adPort=-6.478,adEnd=-12.731,adScreen=21.238
const adForward=Array.from({length:10},(_,i)=>15.38-i*.998)
const adAft=Array.from({length:15},(_,i)=>3.19-i*.987)
const adFrom=(x,z)=>concordeP.uv(x,z)
function adRise(u){
 return adY*clamp((1+floor((u-adRear)/adStep))/adRun)
}
function adWalk(x,z,eye){
 const [u,v]=adFrom(x,z)
 if(between(u,adRear,adLanding)&&abs(v-adStair)<=adW)return pierY+adRise(u)
 if(eye<pierY+adY+.72||eye>pierY+adY+2.53)return null
 if(between(u,adLanding,adWing)&&between(v,adPort,-.441))return pierY+adY
 if(between(u,adEnd,adScreen)&&abs(v)<=1.342)return pierY+adY
 return null
}
function adBlock(x,z,eye){
 const [u,v]=adFrom(x,z)
 if(between(u,adRear-.301,adLanding+.271)&&abs(v-adStair)<=adW+.234){
    if(abs(v-adStair)<adW-.231)return u>adRear+.046&&abs(eye-1.655-pierY-adRise(u))>.57
    if(u<adRear-.18)return false
    if(u<adLanding+.142)return true
 }
 if(eye<pierY+adY+.691){
    return between(u,adLanding-.247,adWing+.246)&&between(v,adPort-.225,-.96)
 }
 if(eye>pierY+adY+2.53||u<adEnd-.722||u>adScreen+.698||v<adPort-.71||v>1.973)return false
 // The steel landing narrows at the door and opens again in the galley.
 if(u>=adLanding-.169&&v<-.641){
    if(v<adPort+.245||u<adLanding+.222||u>adWing-.245)return true
    if(v< -1.67)return false
    return abs(u-adDoor)>.392
 }
 if(v< -1.67)return true
 if(u<adEnd+.302||u>adScreen-.241)return true
 if(abs(u-adDoor)<=.392)return v>.439
 if(u>15.946&&u<18.237)return v>.381||v<-.385
 if(u>=18.237)return abs(v)>(u>19.632?.194:.326)
 if(u< -11.236)return abs(v)>.473
 if(u>3.849&&u<5.823)return abs(v)>.363
 // Seat armrests frame a clear central aisle.
 return abs(v)>.199
}
for(let i=0;i<9;i++){
 const x=-220.356+i*15.128
 for(let s of S)if(abs(x+2.331+2*s+114.857)>=2.161)pierFixtures.push([x+2.331+2*s,-30.411,1.236,.251])
 pierFixtures.push([x,-32.433,.101,.101],[x+5.71,-31.917,.084,.084])
}
for(let x=-285;x<=-98;x+=24.603)pierFixtures.push([x,-1.238,.087,.087])
for(let [x,v,w,h] of [[-3.823,-3.171,1.821,.679],[-3.823,3.171,1.821,.679],[17.431,0,.827,.415]]){
 pierFixtures.push([...concordeP.at(x,v),w,h,concordeP.a])
}
// There is no line of sight into the submarine from the other end of
// the 300 m pier, nor into Concorde from Growler. Keep the large cabin
// and instrument batches out of each other's exterior passes.
function pierView(group,eye){
 if(!group||!eye)return
 const x=(eye.x-unit.x)*unit.c-(eye.z-unit.z)*unit.s
 const z=(eye.x-unit.x)*unit.s+(eye.z-unit.z)*unit.c
 const d2=(x+262.2)**2+(z+21.4)**2
 const c=d2<76*76&&eye.y<47.51
 const s=(x+96.93)**2+(z+43.07)**2<60*60&&eye.y<41.64
 const state=group.userData
 if(!state.compartments){
    state.compartments=[[],[]]
    for(let o of group.children){
       const meta=o.material?.userData
       if(meta?.adInterior)state.compartments[0].push(o)
       if(meta?.mechanical86)state.compartments[1].push(o)
    }
 }
 const bits=(c?1:0)|(s?2:0)
 if(state.lastInterior===bits)return
 state.lastInterior=bits
 for(let o of state.compartments[0])o.visible=c
 for(let o of state.compartments[1])o.visible=s
}
// A single ring profile for the restored Alpha Delta. Passenger windows,
// entry jambs and flight-deck glazing are holes in that profile. The
// lining on the reverse face leaves a visible reveal at each porthole.
const adTail=-14.967,adNose=18.471,adH=5.227,adRadius=1.443,adTall=1.492
const adBottom=adH-adTall,adTop=adH+adTall,adWindow=5.266,adWindowTop=5.515
const adSkin=0xedece7,adLiner=0xdfdbd0
const adRings=[
 [-31.11,5.703,.027,.033],[-27.71,5.668,.341,.427],[-23.832,5.519,.794,.959],
 [-20.418,5.293,1.076,1.218],[-17.128,5.241,1.379,1.43],
 [adTail,adH,adRadius,adTall],[adDoor-.626,adH,adRadius,adTall],[adDoor+.626,adH,adRadius,adTall],
 [adNose,adH,adRadius,adTall],[20.136,5.232,1.407,1.481],[21.073,5.194,1.348,1.403],
 [21.633,5.155,1.326,1.332],[22.304,5.089,1.256,1.035],[23.326,4.895,1.104,.641],
 [24.733,4.807,.869,.628],[26.678,4.561,.593,.486],[29.241,4.252,.246,.207],[30.604,4.061,.027,.022]]
const adBanks=[[adTail,-13.779],[-12.879,3.664],[4.906,16.981]]
const adWindows=[]
for(let [a,b] of adBanks){
 const count=round((b-a)/.457)
 for(let i=0;i<count;i++)adWindows.push(a+(i+.5)*(b-a)/count)
}
const adAt=(y,s,d=0)=>s*((adRadius-d)*sqrt(max(0,1-((y-adH)/adTall)**2)))
function adBody(t){
 const {near,far,B,R,patch,m,bar}=t
 const levels=[adBottom,3.771,3.889,4.104,adY,4.746,5.021,adWindow,adWindowTop,5.788,6.161,6.393,6.557,6.674,adTop]
 const point=(j,y,s,d=0)=>{
    const [x,h,w,r]=adRings[j],f=(y-adH)/adTall
    return [x,h+r*f,s*(w-d)*sqrt(max(0,1-f*f))]
 }
 const tape=(p,s,col)=>t.sheet(p.flat(),s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2],col)
 for(let s of S){
    for(let j=1;j<adRings.length;j++){
       const x=adRings[j-1][0],u=adRings[j][0]
       for(let n=1;n<levels.length;n++){
          const y=levels[n-1],h=levels[n]
          if(j===7&&s<0&&y>=adY&&h<=6.393)continue
          if(j===6&&y===adWindow&&near)continue
          const p=[point(j-1,y,s),point(j,y,s),point(j,h,s),point(j-1,h,s)]
          const visor=(j===10||j===11)&&y>=adWindowTop&&h<=6.161||j>=12&&j<=13&&y>=adWindowTop
          if(visor&&!far){
             patch(p,m.glass,undefined,s<0)
             if(y===adWindowTop||h===6.161&&j<12)bar(...(y===adWindowTop?[p[0],p[1]]:[p[2],p[3]]),.047,black,5)
             if(j<=12)bar(p[0],p[3],j===11?.053:.037,black,5)
             if(h>6.672&&j>=12)bar(p[2],p[3],.045,black,6)
             if(j===13)bar(p[1],p[2],.037,ink86Plane,5)
          }else{
             tape(p,s,visor?airglass:adSkin)
             if(near&&j>=9&&j<=13&&y>=adY)tape([point(j-1,y,s,.033),point(j,y,s,.033),point(j,h,s,.033),point(j-1,h,s,.033)],-s,0x35404a)
          }
       }
    }
    if(far)continue
    // Tail bands are projected onto the swept fin in its own plane.
    const f=(x,y)=>[x,y,s*(.412-.039*(y-6.093))]
    const banner=[
       [-24.198,7.532,7.913,8.273,9.235,9.504,10.394],
       [-22.493,7.476,7.901,8.342,9.026,9.321,10.203],
       [-20.416,7.981,8.553,8.736,9.193,9.468,9.621],
       [-18.951,8.117,8.398,8.637,8.891,9.135,9.372],
       [-16.667,8.147,8.262,8.452,8.587,8.728,8.806]]
    for(let i=1;i<banner.length;i++)for(let j=1;j<=5;j+=2){
       const A=banner[i-1],D=banner[i]
       tape([f(A[0],A[j]),f(D[0],D[j]),f(D[0],D[j+1]),f(A[0],A[j+1])],s,j===3?navy:j===1?berry:red)
    }
    // Paint the wordmark flush with the cabin below the window line.
    function stencil(i,x,y,w,h){
       const u=(i%4)*.25+.001,v=1-(floor(i*.25)+1)/16+.0014
       for(let k=0;k<4;k++){
          const a=y+h*(k/4-.5),b=a+h*.25
          const P=(d,e)=>[x+d*s*w*.5,e,adAt(e,s,-.037)]
          const m1=v+k*.014925,m2=m1+.014925
          patch([P(-1,a),P(1,a),P(1,b),P(-1,b)],m.ink,[u,m1,u+.248,m1,u+.248,m2,u,m2])
       }
    }
    stencil(11,10.521,4.903,10.132,.627)
    stencil(12,-13.732,5.032,2.061,.382)
    const ribbon=(pts,col)=>tape(pts.map(([x,y])=>[x,y,s*(abs(adAt(y,s))+.033)]),s,col)
    ribbon([[13.581,5.955],[16.329,5.967],[16.89,6.024],[15.256,6.073]],red)
    ribbon([[15.37,6.074],[16.913,5.988],[17.059,5.872],[16.811,6.097]],berry)
    ribbon([[15.531,5.57],[16.716,5.63],[17.059,5.873],[16.873,5.979]],navy)
    if(!near){
       for(let u of adWindows)B(u,5.385,s*1.432,.165,.212,.055,airglass)
       continue
    }
    for(let x of [-13.226,4.248,adDoor]){
       if(s===-1&&x===adDoor)continue
       for(let v of S)for(let i=5;i<=11;i++){
          const y=levels[i-1],h=levels[i]
          bar([x+v*.431,y,adAt(y,s,-.017)],[x+v*.431,h,adAt(h,s,-.017)],.012,steel,4)
       }
       for(let y of [adY,6.393])bar([x-.436,y,adAt(y,s,-.031)],[x+.436,y,adAt(y,s,-.031)],.017,steel,4)
       B(x,5.383,s*1.443,.163,.224,.041,0x304663)
       B(x+.281,5.027,s*1.468,.131,.035,.027,gun)
    }
    const fill=(x,X)=>{
       if(X<=x)return
       tape([[x,adWindow,adAt(adWindow,s)],[X,adWindow,adAt(adWindow,s)],
          [X,adWindowTop,adAt(adWindowTop,s)],[x,adWindowTop,adAt(adWindowTop,s)]],s,adSkin)
    }
    let x=adTail
    for(let u of adWindows){
       const a=u-.098,b=u+.098,f=adWindow,h=adWindowTop
       fill(x,a)
       patch([[a,f,s*1.379],[b,f,s*1.379],[b,h,s*1.379],[a,h,s*1.379]],m.glass,undefined,s<0)
       for(let v of S)B(u+v*.096,5.389,s*1.393,.012,.247,.084,0xbabbb9)
       x=b
    }
    fill(x,adDoor-.626)
 }
 R(30.534,4.063,0,30.919,4.041,0,.019,gun,6)
}
// British Airways' 2 + 2 layout skips row 13. Reserve alternating
// windows on each side of the plane with separate clear aisle returns.
window.ConcordeSeats=[2,5,8,11,15,18,21,24].map((row,index)=>{
 const u=row<=10?adForward[row-1]:adAft[row-(row>13?12:11)]
 const s=index%2?1:-1,letter=s===1?'D':'A'
 const at=(u,v)=>{
    const [x,z]=concordeP.at(u,v)
    return [x+148,z+17]
 }
 const view=s<0&&row!==2
 const target=adWindows.reduce((best,x)=>abs(u-x)<abs(u-best)?x:best)
 const X=view?clamp(target,u-.159,u+.141):u-.047
 const [x,z]=at(X,s*(view?1.027:.965))
 const yaw=(view?atan2(target-X,.352):half-s*.522)-concordeP.a
 return {id:'concorde-'+row+letter.toLowerCase(),seat:{site:'pier86',name:'Concorde · '+row+letter,
    x,z,eye:pierY+adY+(view?1.008:1.191),yaw,pitch:view?-.042:-.021,fov:view?49:68,gate:[...at(u+.11,0),pierY+adY]}}
})
function adEntrance(t){
 const {B,R,G,near,far,patch,bar,beam,m}=t,galv=0x798388,dark=0x4d5963
 const h=adY/adRun,w=adW*2
 if(far){
    beam([adRear,.059,adStair],[adLanding,adY-.134,adStair],w,.29,galv)
 }else{
    for(let i=0;i<adRun;i++){
       const x=adRear+(i+.5)*adStep,y=h*(i+1)
       B(x,y-.051,adStair,adStep,.102,w,galv)
       B(x+.117,y-.121,adStair,.036,.204,w,dark)
       if(near){
          B(x-.095,y+.008,adStair,.076,.019,w-.064,0xdee1dc)
          for(let s of S)B(x-.118,y+.021,adStair+s*(adW-.159),.034,.012,.267,honey)
       }
    }
 }
 for(let s of S){
    const z=adStair+s*adW
    beam([adRear-.07,.012,z],[adLanding,adY-.081,z],.071,.269,dark)
    rail(t,adRear, z,adLanding,z,.112,adY,1.116,galv,1.269,false)
    for(let i of [7,13,19]){
       const x=adRear+adStep*i,y=h*i
       B(x,y*.483,z,.113,y*.952,.137,dark)
       B(x,.061,z,.286,.124,.254,iron)
    }
    if(near)bar([adRear,.994,z-s*.071],[adLanding,adY+.941,z-s*.071],.024,silver,6)
 }
 const xm=(adLanding+adWing)*.5,d=adWing-adLanding,z1=-1.013
 B(xm,adY-.089,(adPort+z1)*.5,d,.178,z1-adPort,galv)
 for(let [x,z,u,v] of [[adLanding,adPort,adWing,adPort],[adWing,adPort,adWing,-1.287],[adLanding,adStair+adW,adLanding,-1.287]]){
    rail(t,x,z,u,v,adY,adY,1.186,dark,1.284,false)
    beam([x,adY-.172,z],[u,adY-.172,v],.097,.307,galv)
 }
 for(let x of [adLanding+.097,adWing-.097]){
    for(let z of [adPort+.118,-3.781,-1.792]){
       B(x,adY*.484,z,.121,adY*.973,.131,galv)
       B(x,.091,z,.32,.181,.337,dark)
    }
    for(let z of [adPort+.12,-3.81]){
       beam([x,.304,z],[x,adY-.16,z+2.113],.076,.076,galv)
       beam([x,adY-.183,z],[x,.296,z+2.077],.067,.071,galv)
    }
 }
 if(far)return
 B(adWing+.057,adY+.457,-3.019,.11,.793,2.663,navy)
 type(t,13,adWing+.116,adY+.473,-3.019,2.426,.469,half)
 B(adRear+1.076,1.33,adPort-.043,1.602,.63,.065,navy)
 type(t,13,adRear+1.076,1.383,adPort-.084,1.491,.294,pi)
 B(adRear+1.076,.494,adPort,.086,.976,.087,gun)
 B(adDoor,adY+.021,-1.383,1.208,.042,.327,silver)
 if(!near)return
 for(let x of [adDoor-.626,adDoor+.626]){
    B(x,adY+1.015,-1.26,.082,2.043,.316,white)
    R(x,adY+.437,-1.447,x,adY+1.678,-1.447,.022,silver,7)
 }
 B(adDoor,adY+1.984,-1.112,1.339,.108,.531,white)
 for(let i=0;i<14;i++)B(xm,adY+.006,adPort+.294+i*.314,d-.09,.012,.028,steel)
 // Open aircraft door, hung at the forward jamb of the narrow entryway.
 G(adDoor+.625,adY,-1.341,.241,()=>{
    B(.471,1.008,0,.887,1.767,.107,white)
    B(.476,1.067,.059,.781,1.576,.062,ivory)
    B(.439,1.072,-.063,.211,.294,.054,airglass)
    B(.677,.911,.124,.206,.047,.056,red)
    B(.457,.287,.101,.574,.298,.073,navy)
    B(.414,1.471,.121,.573,.086,.067,red)
    for(let y of [.346,1.514])B(.048,y,.058,.331,.097,.119,alloy)
 })
}
function adInside(raw,panel=false){
 const {T,k,m}=raw
 if(!m.aviation){
    const mat=new T.MeshStandardMaterial({vertexColors:true,map:m.instruments.map,roughness:.677,metalness:.086})
    mat.userData.localOrigin=true
    mat.userData.adInterior=true
    mat.customProgramCacheKey=()=> 'AlphaDeltaInterior3'
    mat.onBeforeCompile=shader=>{
       shader.vertexShader='varying vec3 cabinPos86;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           vec3 w86=(modelMatrix*vec4(transformed,1.)).xyz;
           vec2 q86=w86.xz+vec2(2335.612,4000.);
           vec2 u86=vec2(dot(q86,vec2(.9980083,-.0630801)),dot(q86,vec2(.0630801,.9980083)))+vec2(270.36,21.146);
           cabinPos86=vec3(dot(u86,vec2(.987227,-.159318)),w86.y-7.251,dot(u86,vec2(.159318,.987227)));
       `)
       shader.fragmentShader='varying vec3 cabinPos86;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 p86=cabinPos86;
          float edge86=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.9);
          float glass86=exp(-abs(mod(p86.x+.228,.457)-.229)*5.6-abs(.998-p86.y)*1.54);
          float rows86=smoothstep(0.,.54,abs(fract(p86.x-.31)-.5));
          float top86=smoothstep(.19,1.97,p86.y);
          float aisle86=1.-smoothstep(.19,.621,abs(p86.z));
          float under86=(1.-smoothstep(.09,.644,p86.y))*(1.-aisle86);
          float hull86=step(18.58,p86.x);
          vec3 shell86=vec3(.592,.569,.518)+vec3(.19,.162,.113)*top86;
          shell86+=vec3(.038,.041,.052)*rows86+vec3(.353,.469,.587)*glass86;
          shell86+=vec3(.172,.146,.108)*aisle86;
          shell86=mix(shell86,vec3(.352,.391,.433)+.258*top86,hull86);
          vec3 reflected86=reflect(-normalize(vViewPosition),normal);
          float vinyl86=smoothstep(.62,.994,reflected86.y);
          float cove86=smoothstep(1.538,2.043,p86.y)*(1.-smoothstep(.382,.715,abs(p86.z)));
          float seat86=smoothstep(.638,1.139,p86.y)*(1.-smoothstep(1.19,1.285,p86.y));
          vec3 coat86=vec3(.056,.073,.079)*edge86*(.437+glass86);
          coat86+=vec3(.082,.098,.127)*vinyl86*seat86;
          coat86+=vec3(.227,.216,.167)*cove86*(1.-hull86);
          coat86+=vec3(.041,.047,.059)*glass86;
          float row86=abs(fract((p86.x-.346)*1.006)-.5);
          float zone86=1.-smoothstep(.371,.754,abs(abs(p86.z)-.74));
          float glint86=exp(-row86*4.7-abs(.924-p86.y)*1.163)*zone86;
          shell86*=.735+.267*top86-.304*seat86*(1.-aisle86);
          shell86+=vec3(.421,.304,.168)*glint86;
          float ceiling86=smoothstep(1.522,1.957,p86.y);
          float glow86=exp(-11.128*abs(abs(p86.z)-.343));
          shell86+=vec3(.831,.579,.217)*glow86*ceiling86;
          float crease86=.554+.346*sin(p86.x*5.91+p86.z*.912+p86.y*.754);
          float cushion86=smoothstep(1.026,1.17,p86.y)*(1.-smoothstep(1.256,1.371,p86.y));
          coat86+=vec3(.082,.097,.103)*vinyl86*cushion86*crease86;
          coat86+=vec3(.137,.107,.064)*ceiling86*glow86;
          outgoingLight=(outgoingLight*.327+shell86*diffuseColor.rgb+coat86)*(1.-under86*.629);
          #include <opaque_fragment>
       `)
    }
    m.aviation=mat
    adTextiles(raw)
    m.adLamps=m.lamp.clone();m.adLamps.userData.adInterior=true
    m.adInk=m.ink.clone();m.adInk.userData.adInterior=true
 }
 if(!m.airClocks&&panel){
    const d=dials(k,true);d.userData.adInterior=true
    m.airClocks=d
 }
 const t=detailed({...raw,m:{...m,instruments:m.aviation,ink:m.adInk,lamp:m.adLamps,dials:m.airClocks||m.dials}})
 const rgb=new T.Color()
 const sheet=(p,I,col)=>{
    rgb.set(col)
    const colors=new Float32Array(p.length),uv=new Float32Array(p.length*2/3)
    for(let i=0,j=0;i<p.length;i+=3,j+=2){
       colors[i]=rgb.r;colors[i+1]=rgb.g;colors[i+2]=rgb.b
       uv[j]=p[i]+p[i+1]*.59;uv[j+1]=p[i+2]+p[i+1]*.46
    }
    raw.sheet(p,I,m.aviation,uv,colors)
 }
 return {...t,sheet}
}
// Dark leather as seen on Alpha Delta, with piping and creased edges.
// The four hand-drawn sets of seat folds, tray legends, service markings
// and cabin row plates share one texture and the cabin lighting pass.
function adTextiles(t){
 const {k,m,T}=t
 if(m.adLeather)return
 const tex=k.tex(1024,512,(g,n)=>{
    const rand=k.rng(865981)
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    const line=(x,y,X,Y,c,w=1)=>{
       g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
    }
    const text=(s,x,y,size,c,w,font='Arial',weight=700)=>{
       g.fillStyle=c;g.font=weight+' '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)
    }
    rect(0,0,1024,512,'#1f272b')
    for(let i=0;i<4;i++){
       g.save();g.translate(i*256,0)
       const ink=['#313c3c','#344040','#303938','#333d3f'][i]
       const gradient=g.createLinearGradient(0,0,256,0)
       for(let [f,c] of [[0,'#192020'],[.034,'#66706c'],[.081,ink],[.168,'#434e4b'],[.437,ink],[.811,ink],[.91,'#505956'],[1,'#181d1f']])gradient.addColorStop(f,c)
       rect(.01,.01,255.99,214.99,gradient)
       const glow=g.createLinearGradient(0,0,0,214)
       for(let [f,c] of [[0,'#080d129f'],[.021,'#65727757'],[.142,'#f0e6ca13'],[.532,'#81888d17'],[.894,'#09142134'],[1,'#090d18ae']])glow.addColorStop(f,c)
       rect(0,0,256,215,glow)
       for(let j=0;j<3592;j++){
          const x=rand()*256,y=rand()*212
          line(x,y,x+rand()*2.3,y+rand()-.5,rand()>.59?'#dbe3d81a':'#01070823',.421+rand()*.68)
       }
       for(let j of S){
          g.save();if(j>0){g.translate(256,0);g.scale(-1,1)}
          for(let k=0;k<13;k++){
             const a=rand()*171+18,b=(a-107)*.231+rand()*14-7,w=16+rand()*42
             for(let h of [1,0]){
                g.beginPath();g.moveTo(3,a+h*1.7)
                g.quadraticCurveTo(12+k*.642,a-b*.23+h*1.6,w,a-b+h*.379)
                g.strokeStyle=h?'#0e13173d':'#99a19135';g.lineWidth=h?2.132:1.284;g.stroke()
             }
          }
          line(13,6,13,210,'#1d2828',2.1)
          line(10,6,10,210,'#869081',.74)
          for(let j=0;j<34;j++)line(16,8+j*6,16,11+j*6,'#abb5ab9f',.81)
          g.restore()
       }
       for(let j of [9,206]){
          line(13,j,242,j,'#1f2727',2.017)
          line(13,j-1.116,242,j-1.116,'#aab2a1',.67)
          for(let k=0;k<37;k++)line(17+k*6,j+1.37,21+k*6,j+1.37,'#adbaa68a',.716)
       }
       g.restore()
    }
    rect(0,216,512,68,'#d4d0be')
    text('FASTEN SEAT BELT WHILE SEATED',256,237,25,'#293032',488)
    text('LIFE VEST UNDER YOUR SEAT',256,263,21,'#384549',479)
    rect(512,216,512,68,'#e4e0d7')
    text('CONCORDE',687,241,42,'#27364c',279,'Georgia',500)
    text('SAFETY ON BOARD',666,271,15,'#242330',241)
    rect(854,219,166,62,'#b73628')
    text('G–BOAD',937,251,26,'#fff9d9',135)
    for(let i=0;i<4;i++){
       const x=i*256
       rect(x,285,256,51,'#131c20')
       text(['MACH','FEET','TEMP','MPH'][i],x+47,311,17,'#c39b50',78)
       text(['2.00','55500','−55 C','1380'][i],x+165,312,38,'#e7bc5b',147,'Consolas')
    }
    for(let i=0;i<52;i++){
       const row=(i>>1)+1,x=i%8*128,y=338+floor(i/8)*24
       rect(x,y,128,24,'#a4a69f');rect(x+2,y+2,124,20,'#d5d5c9')
       text(i%2?'C      D':'A      B',x+41,y+13,16,'#2d3235',60)
       text(''+row,x+99,y+13,20,'#313939',39)
    }
    for(let i=0;i<2;i++){
       const x=512+i*256
       rect(x,482,256,29,'#283338')
       text(i?'PUSH   TO   OPEN':'EMERGENCY   EXIT',x+128,498,19,'#f2e8c8',229)
    }
 })
 tex.anisotropy=k.eco?3:5
 const mat=m.adLeather=new T.MeshStandardMaterial({map:tex,metalness:.082,roughness:.652})
 mat.onBeforeCompile=m.aviation.onBeforeCompile
 mat.customProgramCacheKey=()=> 'AlphaDeltaLeather'
 mat.userData.adInterior=true
 mat.userData.localOrigin=true
}
function adLabel(t,x,y,z,w,h,a,X,Y,W,H,tilt=0){
 const u=(X+1.166)/1024,v=1-(Y+H-1.166)/512,U=(X+W-1.166)/1024,V=1-(Y+1.166)/512
 const p=(i,j)=>[x+w*.5*i*cos(a)-tilt*h*.5*j,y+h*j*.5,z-w*.5*i*sin(a)]
 t.patch([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],t.m.adLeather,[u,v,U,v,U,V,u,V])
}
function adSeats(raw,rows){
 const t=adInside(raw),{B,R,m,fine}=t
 const profile=[[.345,.052,.206],[.541,.071,.219],[.938,.068,.219],[1.039,.069,.204],[1.083,.043,.161]]
 const rest=[[1.049,.053,.149],[1.078,.087,.176],[1.128,.096,.179],[1.216,.082,.16],[1.259,.06,.129],[1.269,.026,.088]]
 const n=fine?12:8,r=t.k.rng(612155+round(rows[0]*100))
 // The weave wraps around each side. Keep one strip per face to put
 // the stitches and edge creases on both sides of a seat.
 function pad(x,y,z,profile,variant,off=0){
    const p=[],I=[],uv=[]
    for(let [h,d,w] of profile){
       const a=(h-profile[0][0])/(profile.at(-1)[0]-profile[0][0])
       const soft=v=>Math.sign(v)*abs(v)**.478
       for(let j=0;j<n;j++){
          const sinA=soft(sin(j*tau/n)),cosA=soft(cos(j*tau/n))
          p.push(x-.169-h*.112+sinA*d+off,y+h,z+cosA*w)
          uv.push((variant*256+128+cosA*124)/1024,1-(211-208*a)/512)
          const u=p.length/3-1,v=j?u-1:u+n-1
          if(u>=n)I.push(v-n,u-n,u,v-n,u,v)
       }
    }
    const h=p.length/3-n
    for(let i=1;i<n-1;i++)I.push(h,h+i,h+i+1,0,i+1,i)
    raw.sheet(p,I,m.adLeather,uv)
 }
 for(let x of rows){
    for(let s of S){
       const dark=0x22292b,leather=0x33403c,liner=0x5c6766,mid=s*.779
       B(x-.029,adY+.298,mid,.471,.104,.927,gun)
       B(x-.084,adY+.152,mid,.233,.306,.437,slate)
       B(x-.168,adY+.086,mid,.422,.104,.703,gun)
       for(let v of [.344,.787,1.208]){
          B(x+.033,adY+.541,s*v,.539,.078,.051,zinc,0,0,-.053)
          B(x+.037,adY+.564,s*v,.574,.055,.057,dark,0,0,-.053)
          B(x-.125,adY+.46,s*v,.091,.153,.046,alloy)
          B(x+.237,adY+.582,s*v,.109,.008,.039,0x6f7978)
          if(fine){
             B(x+.228,adY+.589,s*v,.037,.011,.031,0x273234)
             B(x+.271,adY+.588,s*v,.024,.014,.027,brass)
          }
       }
       for(let j of [0,1]){
          const z=s*(.557+j*.444),d=r()-.5,variant=floor(r()*4)
          pad(x,adY,z,profile,variant)
          pad(x,adY+d*.013,z,rest,(variant+j)%4,.016)
          B(x-.305,adY+1.057,z,.112,.029,.314,0x1d2427,0,0,.115)
          B(x+.044,adY+.387,z,.486,.123,.408,leather,0,0,.052)
          // Lipped tray, pivot brackets, latch, belt and magazine pocket.
          B(x-.34,adY+.835,z,.033,.338,.353,0x151d22,0,0,.113)
          B(x-.353,adY+.834,z,.032,.316,.329,0x424b4c,0,0,.113)
          B(x-.37,adY+.838,z,.006,.292,.313,0x364041,0,0,.113)
          B(x-.393,adY+.982,z,.017,.061,.087,0x1b2426,0,0,.114)
          B(x-.407,adY+.979,z,.021,.026,.068,0x999e97,0,0,.113)
          B(x-.404,adY+.963,z,.019,.016,.054,steel)
          adLabel(t,x-.378,adY+.843,z,.193,.024,-half,0,216,512,68,.113)
          B(x-.308,adY+.549,z,.069,.129,.352,0x1b2428,0,0,.186)
          B(x-.346,adY+.602,z,.016,.031,.339,0x404c50,0,0,.171)
          if(fine){
             for(let f of S){
                B(x-.322,adY+.702,z+.168*f,.032,.11,.018,0x6f797a,0,0,.116)
                R(x-.336,adY+.684,z+.151*f,x-.339,adY+.684,z+.179*f,.019,liner,7)
                B(x+.084,adY+.46,z+f*(.129+d*.017),.293,.019,.051,0x1d2f43,-.182*f,0,.064)
                B(x+.134,adY+.476,z+.109*f,.075,.02,.048,silver,.091*f,0,.057)
             }
          }
          if(r()>.193){
             const y=adY+.638+d*.019
             B(x-.315,y-.015,z+d*.078,.018,.066,.231,ivory,0,.04*d,.079)
             adLabel(t,x-.329,y,z+d*.078,.225,.028,-half,512,216,512,68,.079)
          }
       }
    }
 }
}
function adCabin(raw){
 const t=adInside(raw),{G,R,B,m,sheet}=t
 const lining=0xdcdacf,panel=0xceccc1,trim=0x969991,quiet=0x6e8089
 const x0=-12.847,x1=18.474,span=x1-x0,xm=(x0+x1)*.5
 B(xm,adY-.071,0,span,.142,2.371,0x374a64)
 for(let s of S){
    // Side shell and frames around the actual glazed openings.
    for(let [a,b] of [[x0,adDoor-.626],[adDoor+.626,x1],...(s>0?[[adDoor-.626,adDoor+.626]]:[])]){
       const side=(y,h,A,B)=>{
          const p=[a,y,A*s,b,y,A*s,b,h,B*s,a,h,B*s]
          sheet(p,s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3],lining)
       }
       side(adY,4.87,1.121,1.297)
       side(4.87,adWindow,1.297,1.309)
       side(adWindowTop,5.85,1.299,1.171)
       side(5.85,6.216,1.171,.994)
       B((a+b)*.5,adWindow-.032,s*1.313,b-a,.063,.109,panel)
       B((a+b)*.5,adWindowTop+.034,s*1.304,b-a,.068,.126,lining)
       let x=a
       for(let u of adWindows){
          if(u<a||u>b)continue
          const d=u-.09-x
          if(d>.001)B(x+d*.5,5.39,s*1.338,d,.25,.079,lining)
          const p=[],I=[],n=t.fine?24:16
          for(let [r,h,z,ex] of [[.121,.158,1.297,.477],[.108,.139,1.272,.667],[.086,.113,1.37,.824]]){
             for(let i=0;i<n;i++){
                const a=tau*i/n,squircle=x=>Math.sign(x)*abs(x)**ex
                p.push(u+r*squircle(sin(a)),5.391+h*squircle(cos(a)),z*s)
                const j=p.length/3-1,v=i?j-1:j+n-1
                if(j>=n)I.push(v-n,j-n,j,v-n,j,v)
             }
          }
          if(s<0)I.reverse()
          sheet(p,I,0xd1d3ca)
          x=u+.09
       }
       if(b-x>.001)B((x+b)*.5,5.391,s*1.34,b-x,.254,.078,lining)
    }
    B(xm,adY+.004,s*.281,span,.009,.024,quiet)
    B(xm,adY+.005,s*.247,span,.011,.012,berry)
    B(xm,adY+.006,s*.261,span,.013,.006,0xe4c089)
    for(let u of adWindows)B(u,adY+1.092,s*1.261,.064,.021,.047,trim)
    // Long overhead lockers over the window seats. Cabin lights wash
    // the overhead arches beyond each strip.
    for(let run of [[-11.119,3.65],[5.827,15.869]]){
       const [a,b]=run,n=round((b-a)*.967),w=(b-a)/n,x=(a+b)*.5
       B(x,6.258,s*.721,b-a,.343,.421,panel)
       B(x,6.079,s*.892,b-a,.234,.568,lining,-0,-s*.537)
       B(x,6.448,s*.394,b-a,.076,.124,m.lamp)
       B(x,6.407,s*.445,b-a,.027,.083,panel)
       B(x,6.086,s*.657,b-a,.029,.08,trim)
       for(let i=0;i<n;i++){
          const u=a+w*(i+.5),idx=run[0]>4?10-i:25-i,row=idx>12?idx+1:idx
          const r=(row-1)*2+(s>0?1:0)
          const active=(row*7+s)%6
          const hue=active===1?0xd1cfc1:active===3?0xe6e1d7:lining
          B(u,6.256,s*.483,w-.015,.358,.077,hue,0,-s*.113)
          B(u,6.081,s*.437,w-.016,.051,.074,panel,0,-s*.33)
          B(u,6.081,s*.396,w-.021,.014,.012,trim)
          B(u+.201,6.306,s*.452,.243,.071,.021,0x555e5a)
          B(u+.201,6.32,s*.438,.233,.046,.021,0xaea99e)
          B(u+.201,6.314,s*.425,.218,.021,.011,0xe9e1d5)
          B(u+.132,6.298,s*.439,.048,.025,.016,active===4?0x895746:steel)
          adLabel(t,u-.298,6.153,s*.416,.18,.034,s>0?pi:0,r%8*128,338+floor(r/8)*24,128,24)
          B(u,5.934,s*.829,.603,.052,.215,0x999b94,0,-s*.285)
          B(u,5.908,s*.826,.572,.038,.187,panel,0,-s*.285)
          for(let f of S){
             const v=u+.212*f,L=active===2&&f===s||active===0&&f<0
             R(v,5.882,s*.819,v,5.921,s*.819,.064,0x555f5f,9)
             R(v,5.877,s*.819,v,5.893,s*.819,.051,alloy,9)
             R(v,5.872,s*.819,v+.008*f,5.891,s*.819,.038,L?m.lamp:0x494f51,9)
             R(u+.107*f,5.882,s*.819,u+.107*f,5.908,s*.819,.041,trim,6)
             R(u+.107*f,5.879,s*.819,u+.107*f,5.883,s*.819,.024,0x30373a,6)
          }
          B(u,5.878,s*.819,.076,.022,.078,0x797f7a)
          B(u,5.865,s*.816,.051,.009,.036,active===1?0xb03a32:0xc7ae74)
          for(let j=0;j<6;j++)B(u-.422+j*.025,6.209,s*.429,.008,.032,.011,0x666f6f)
       }
    }
 }
 B(xm,6.528,0,span,.066,1.046,0xeae6db)
 for(let s of S)B(xm,6.383,s*.739,span,.074,.822,lining,0,.469*s)
 for(let i=0;i<27;i++){
    const u=x0+.477+i*1.173
    B(u,6.489,0,.024,.014,.894,panel)
    if(i%2){
       B(u,6.471,0,.138,.032,.124,0x999889)
       B(u,6.448,0,.119,.021,.108,0xc9c6b4)
       B(u,6.432,0,.078,.017,.054,i%5===0?m.lamp:0x646965)
    }
 }
 for(let x of [-11.376,3.977,5.491,16.343]){
    for(let s of S){
       B(x,adY+.897,s*.894,.084,1.804,.807,lining)
       B(x,adY+1.668,s*.72,.089,.475,.498,panel)
       B(x,adY+.868,s*.491,.121,1.736,.044,trim)
       if(x===3.977||x===16.343){
          B(x-.054,adY+1.238,s*.837,.059,.217,.668,0x343a39)
          B(x-.086,adY+1.238,s*.837,.023,.196,.621,0x171e22)
          adLabel(t,x-.101,adY+1.238,s*.837,.576,.136,-half,s===1?512:0,285,512,51)
       }
       for(let i=0;i<5;i++)R(x+.081+i*.047,adY+.109,s*(.531+.054*(i%2)),x+.079+i*.047,6.325,s*(.525+.059*(i%2)),.043,quiet,5)
    }
    B(x,6.364,0,.119,.237,1.119,panel)
    B(x,6.302,0,.128,.134,.671,0x242e30)
    for(let s of S)mark(t,46,x+s*.068,6.302,0,.611,.107,half*s)
 }
 for(let x of [4.751,-11.941,16.863]){
    const sides=x===16.863?[1]:S
    for(let s of sides){
       B(x,adY+.816,.922*s,1.029,1.594,.659,0x526273)
       for(let i=0;i<3;i++)for(let j of [0,1]){
          const y=adY+.324+i*.477
          const u=x-.244+j*.492
          B(u,y,s*.578,.452,.424,.071,panel)
          B(u,y+.12,s*.532,.216,.091,.037,iron)
          B(u,y+.113,s*.507,.172,.029,.023,silver)
          B(u+.151,y+.164,s*.528,.037,.042,.029,red)
       }
       B(x,adY+1.639,.931*s,1.081,.067,.691,trim)
    }
 }
 B(-12.759,adY+1.036,0,.112,2.174,2.254,lining)
 B(-12.674,adY+.918,0,.081,1.806,.818,panel)
 B(-12.618,adY+1.094,.306,.05,.041,.242,alloy)
 B(-12.628,adY+1.448,0,.071,.163,.474,white)
 mark(t,8,-12.587,adY+1.448,0,.336,.097,half)
}
function adFlight(raw){
 const t=adInside(raw,true),{B,R,G,bar,m,beam}=t
 const graphite=0x27313b,iron=0x434e56,trim=0x6f7e83,screen=0x191f26,panel=0x394452
 B(20.378,adY-.046,0,4.048,.092,2.013,graphite)
 for(let s of S){
    B(19.412,adY+.918,s*.891,1.792,1.847,.397,iron)
    B(21.051,adY+.429,s*1.018,1.807,.967,.329,graphite)
    B(19.219,adY+1.896,s*.71,1.743,.338,.141,trim,0,s*.421)
    B(18.447,adY+.881,s*.876,.123,1.854,.837,screen)
 }
 B(18.459,6.346,0,.147,.197,1.571,iron)
 B(19.779,6.497,0,2.592,.139,1.274,panel)
 G(21.701,adY,0,-half,()=>{
    B(0,.591,-.149,2.331,1.144,.42,graphite)
    B(0,1.136,.039,2.292,.158,.231,screen)
    B(0,1.237,-.108,1.511,.149,.387,graphite)
    B(0,1.312,-.097,1.636,.048,.357,screen)
    B(0,.818,.082,.609,.541,.183,iron)
    for(let s of S){
       B(s*.641,.792,.084,.693,.613,.127,panel)
       for(let j=0;j<2;j++)for(let i=0;i<3;i++){
          const x=s*(.413+.237*i),y=.694+.266*j
          dial(t,x,y,.151,.098,[1,0,2,5,3,7][j*3+i],0,trim)
       }
       B(.976*s,.797,.106,.141,.524,.092,graphite)
       for(let j=0;j<5;j++)B(.976*s,.616+j*.091,.161,.067,.042,.027,j===4?red:alloy)
       // Twin U-shaped columns and lower pedal boxes.
       bar([s*.551,.105,.393],[s*.551,.718,.523],.057,screen,8)
       R(s*.551,.677,.441,s*.551,.677,.579,.072,graphite,9)
       for(let v of S){
          const x=s*.551+v*.154
          bar([s*.561,.66,.553],[x,.598,.561],.025,screen)
          bar([x,.598,.561],[x,.762,.553],.029,black)
          B(x,.766,.543,.092,.039,.052,iron)
          B(x,.788,.541,.027,.014,.029,v===1?red:honey)
          B(x,.187,.223,.128,.176,.074,iron,-.061,.214)
          for(let j=0;j<3;j++)B(x,.124+j*.036,.277,.112,.012,.026,zinc)
       }
    }
    for(let i=0;i<4;i++){
       const x=-.207+i*.138
       for(let j=0;j<3;j++)dial(t,x,.628+j*.174,.182,.061,4+(i+j*4)%8,0,gun)
       R(x,.448,.693,x,.681,.852,.018,silver,5)
       R(x-.051,.678,.866,x+.052,.678,.866,.039,ivory,6)
    }
    for(let i=0;i<16;i++){
       const x=-.961+.128*i
       B(x,1.143,.166,.103,.069,.029,i%4===1?alloy:iron)
       R(x,1.139,.18,x,1.139,.219,.024,i%3?zinc:ivory,6)
       for(let j=0;j<3;j++)B(x-.036+j*.031,1.194,.16,.018,.012,.016,j%2?red:honey)
    }
    B(0,.326,.701,.287,.342,1.141,graphite)
    for(let j=0;j<6;j++)for(let i of S)B(i*.094,.507,.47+j*.131,.057,.038,.068,j===4?honey:trim)
    B(0,1.917,.596,.668,.191,1.369,graphite)
    B(0,1.854,1.562,.744,.186,.583,iron)
    for(let j=0;j<7;j++)for(let i=0;i<6;i++){
       const x=-.246+i*.097,z=.275+j*.156
       B(x,1.787,z,.055,.068,.093,j%3===1?trim:iron)
       B(x,1.738,z+.012,.026,.024,.033,[white,red,ivory,alloy,honey][(i+j)%5])
    }
 })
 for(let s of S){
    const x=20.444,z=s*.553
    B(x,adY+.304,z,.529,.421,.45,screen)
    B(x+.028,adY+.578,z,.574,.135,.553,trim)
    B(x-.257,adY+.934,z,.148,.887,.511,0x515964,0,0,.153)
    B(x-.346,adY+1.392,z,.142,.224,.382,0x363f47,0,0,.092)
    for(let v of S)B(x,adY+.773,z+v*.263,.529,.077,.067,black)
    G(19.487,adY,s*.702,s===1?pi:0,()=>{
       for(let j=0;j<3;j++){
          const a=-.566+j*.561
          B(a,1.016,0,.536,1.417,.154,panel)
          for(let i=0;i<3;i++){
             const x=a-.15+i*.151
             if(s>0){
                dial(t,x,1.496,.088,.056,(i+3*j)%12)
                dial(t,x,1.318,.088,.058,(8+i+j)%12)
             }
             for(let m=0;m<4;m++){
                const y=.573+.199*m
                B(x,y,.106,.103,.084,.069,graphite)
                B(x,y+.049,.146,.059,.012,.013,alloy)
                R(x,y,.115,x,y-.024,.179,.029,m===0?red:m%2?trim:ivory,5)
             }
          }
       }
    })
 }
}
function concorde86(raw){
 const t=coated(raw)
 const {B,R,G,patch,bar,beam,near,fine,far,k}=t
 G(concordeP.x,pierY,concordeP.z,concordeP.a,()=>{
    k.phases(function cabinShell(){adBody(t)},function boarding(){adEntrance(t)},
       function seating(){if(near)adCabin(t)},
       function business(){if(near)adSeats(t,adForward)},
       function aft1(){if(near)adSeats(t,adAft.slice(0,8))},
       function aft2(){if(near)adSeats(t,adAft.slice(8))},
       function bridge(){if(near)adFlight(t)})
    const c=adSkin
    const edge=[[-16.475,20.972,.444,4.156],[-16.315,11.763,2.711,4.239],[-16.171,5.367,4.962,4.146],
       [-16.037,.123,7.643,4.044],[-15.929,-4.971,10.625,4.182],[-15.707,-9.118,12.176,4.35],[-15.16,-12.256,12.761,4.519]]
    for(let s of S){
       for(let i=1;i<edge.length;i++){
          const [x,X,z,y]=edge[i-1],[u,U,v,h]=edge[i]
          wing(t,x,X,z*s,y,u,U,v*s,h,c,.167)
          if(near){
             for(let j of [.019,.147,.232,.881]){
                const at=(u,v,z,y)=>[mix(u,v,j),y-.181,z*s]
                bar(at(x,X,z,y),at(u,U,v,h),.013,0x86888b,4)
             }
             bar([X,y,s*z],[U,h,s*v],.026,alloy,5)
          }
       }
       // Pairs of underslung intakes taper to dark exhaust petals.
       const U=4.636*s
       if(!far){
          B(-9.812,3.409,U,11.781,1.484,3.109,c)
          B(-3.721,3.334,U,.391,1.391,3.013,c)
          B(-4.866,2.847,U,3.922,.087,3.143,alloy,0,0,.132)
       }
       for(let d of [3.847,5.407]){
          const v=d*s
          loft(t,[[-16.122,3.443,v,.599,.566],[-15.367,3.472,v,.732,.65],[-10.441,3.437,v,.756,.723],
             [-4.676,3.424,v,.716,.711],[-3.408,3.482,v,.74,.621]],c,near?10:6,.407)
          if(far)continue
          B(-3.367,3.471,v,.071,1.086,1.354,black)
          R(-16.416,3.467,v,-15.712,3.467,v,.664,0x343943,11)
          R(-16.44,3.467,v,-16.418,3.467,v,.578,black,11)
          if(!near)continue
          for(let j=0;j<6;j++)B(-3.321,3.017+.159*j,v,.033,.037,1.304,gun)
          for(let j=0;j<10;j++){
             const a=tau*j/10,b=3.467+.663*sin(a),w=v+.668*cos(a)
             bar([-16.417,b,w],[-15.779,b,w],.024,zinc,4)
          }
          for(let u of [-6.451,-8.83,-11.108,-14.318])B(u,2.652,v,.023,.021,1.477,zinc)
       }
       tyre(t,17.431,.162*s,.382,.151,4.017,-.183,-.149*s,s,s>0?'nose':'wheel',white,zinc)
       for(let x of [-4.438,-3.097])for(let j of [-1,1])tyre(t,x,3.177*s+.291*j,.552,.223,3.212,-.378,-.601*s,s,j!==s?'wheel':false,alloy,gun)
       if(far)continue
       bar([-3.777,.627,3.17*s],[-4.292,3.198,2.981*s],.153,steel,6)
       bar([17.44,.467,.144*s],[16.194,4.036,.118*s],.058,alloy,6)
       if(!near)continue
       B(-3.774,.639,3.172*s,1.758,.232,.296,alloy)
       beam([-3.279,1.149,3.182*s],[-2.316,3.966,2.768*s],.121,.122,zinc)
       B(-3.698,3.137,2.759*s,2.647,1.371,.082,c,0,.227*s)
       B(17.319,2.896,.292*s,1.827,1.566,.119,c,0,.097*s)
       for(let j=0;j<6;j++)R(15.722+.417*j,3.836,.636*s,15.722+.417*j,3.614,.636*s,.046,iron,5)
    }
    fin(t,-24.695,-9.491,0,6.11,-23.734,-20.977,0,11.899,c,.392)
    if(near)displaySign(t,14.126,6.216,0,0,13)
 })
}
const subRamps=[-114.857,-76.187],subY=3.779,subN=-41.399,subS=-39.238
const subBase=.612,subCenter=-43.242,subRail=.888,subPitch=.286,subNose=18*subPitch
const trunks=[[-114.382,1],[-78.989,-1]],hatches=[-106.619,-101.719,-93.14,-87.611]
const subWall=1.961
function growlerWalk(x,z,eye){
 if(!between(z,-45.46,pierBack+.051)||!between(x,-118.833,-72.213))return null
 if(z<subN){
    for(let [a,s] of trunks){
       const d=(x-a)*s
       if(d>=-2.941&&d<0&&z>subCenter-1.727)return subY
       if(d>=0&&d<subNose&&abs(z-subCenter)<=subRail){
          return mix(subY,subBase,(1+floor(d/subPitch))/18)
       }
    }
    if(x>=-114.382+subNose&&x<=-78.989-subNose&&abs(z-subCenter)<subWall&&eye<4.09){
       for(let a of hatches)if(abs(x-a)<.148)return subBase+.118
       return subBase
    }
    return null
 }
 if(z<=subS)return subY
 for(let u of subRamps)if(abs(u-x)<=1.012)return mix(subY,pierY,(z-subS)/(pierBack-subS))
 return null
}
function growlerBlock(x,z,eye){
 if(between(x,-119.027,-71.968)&&between(z,-45.783,subS+.262)){
    if(x< -118.442||x> -72.601)return z>=subN-.38
    if(z<subN+.329){
       for(let [a,s] of trunks){
          const d=(x-a)*s
          if(between(d,-3.242,subNose)){
             if(d< -2.571||z<subCenter-1.383)return true
             if(d<-.345)return false
             return abs(z-subCenter)>subRail-.291
          }
       }
       if(x>=-114.382+subNose&&x<=-78.989-subNose&&eye<4.09){
          const v=abs(z-subCenter)
          for(let a of hatches)if(abs(x-a)<.422)return v>.442
          // Instrument faces and bunks on both sides of the central passage.
          if(x< -106.982||x> -87.262)return v>.718
          if(x> -92.761&&x< -88.021)return v>(z<subCenter?.791:.673)
          return v>(z<subCenter?.804:.862)
       }
       return true
    }
    if(z<subS-.337)return false
 }
 for(let u of subRamps)if(abs(u-x)<=.692&&z>=subS-.338)return false
 return z>=pierBack-.633||between(z,subS-.204,pierBack)&&subRamps.some(u=>abs(x-u)<1.423)
}
function growlerHull(t){
 const {B,R,G,near,far,bar,beam,patch,box,m}=t
 const z=-42.937,c=0x303d44
 const ribs=[[-140.195,.741,.389],[-132.526,1.716,1.839],[-120.674,3.626,3.034],
    [-117.241,4.391,3.563],[-109.473,4.642,3.655],[-91.67,4.97,3.673],[-75.661,4.934,3.76],
    [-68.166,4.93,3.77],[-56.849,4.469,3.507],[-47.04,2.461,2.327],[-44.69,.109,.289]]
 for(const s of S){
    const p=[],I=[]
    let n=far?4:9
    for(let j=0;j<ribs.length;j++){
       const [x,w,h]=ribs[j],inside=j>=3&&j<=6
       for(let i=0;i<=n;i++){
          const a=i/n
          const yy=mix(-1.17,inside?3.667:h,a)
          const dz=inside?w*(1-.007*a-.133*a**5):w*sqrt(1-a**4)
          p.push(x,yy,z+s*dz)
          const id=p.length/3-1,q=id-n-1
          if(j&&i)I.push(q-1,id-1,id,q-1,id,q)
       }
    }
    if(s===-1)I.reverse()
    t.sheet(p,I,c)
    wing(t,-131.451,-125.861,z,1.231,-132.316,-130.992,z+s*7.882,1.093,c)
    const v=z+s*2.206
    loft(t,[[-75.237,3.642,v,1.967,1.313],[-73.968,3.587,v,2.121,2.109],[-71.698,3.78,v,2.153,2.073],
      [-57.907,3.787,v,1.859,1.637],[-52.998,3.473,v,1.281,1.124],[-51.011,3.016,v,.159,.227]],0x818e94,near?16:8)
    R(-74.992,3.863,v,-74.887,3.863,v,1.976,zinc,14)
    R(-75.033,3.863,v,-74.999,3.863,v,1.764,iron,14)
    if(!far){
       R(-75.078,3.884,v,-75.037,3.884,v,1.386,carbon,16)
       R(-75.124,3.873,v,-75.093,3.873,v,1.236,0x18292d,16)
       for(let i=0;i<13;i++){
          const a=i*tau/13
          R(-75.133,3.873+1.58*cos(a),v+1.58*sin(a),-75.032,3.873+1.58*cos(a),v+1.58*sin(a),.061,silver,5)
       }
       for(let u of [-71.671,-68.861,-59.555])R(u,3.786,v,u+.107,3.786,v,1.726,zinc,12)
       t.bar([-70.032,5.612,v],[-58.194,5.443,v],.057,gun)
    }
 }
 const slabs=[[-118.833,-114.382],[-109.234,-84.137],[-78.989,-72.213]]
 for(let [a,b] of slabs)B((a+b)*.5,subY-.106,subCenter,b-a,.182,2*subRail,carbon)
 for(let [l,r] of [[-46.906,subCenter-subRail],[subCenter+subRail,subS]]){
    B(-95.523,subY-.099,(l+r)*.5,46.62,.18,r-l,carbon)
 }
 for(let [a,s] of trunks){
    const x=a-1.484*s
    B(x,subY-.072,subCenter,2.968,.147,3.237,gun)
    rail(t,a,subCenter-1.712,a-s*2.863,subCenter-1.712,subY)
    rail(t,a-s*2.863,subCenter-1.712,a-s*2.863,subN,subY)
    for(let h of S)rail(t,a,subCenter+h*subRail,a+subNose*s,subCenter+h*subRail,subY,subY,.916,alloy)
    rail(t,a+s*subNose,subCenter-subRail,a+s*subNose,subCenter+subRail,subY,subY,.913)
 }
 rail(t,-118.81,subN,-117.26,subN,subY)
 rail(t,-114.413,subN,-78.989,subN,subY)
 rail(t,-76.062,subN,-72.221,subN,subY)
 for(let x of [-118.817,-72.221])rail(t,x,subN,x,subS,subY)
 for(let [a,b] of [[-118.817,subRamps[0]-1.012],[subRamps[0]+1.012,subRamps[1]-1.012],[subRamps[1]+1.012,-72.221]])rail(t,a,subS,b,subS,subY)
 for(let x of subRamps){
    beam([x,subY-.121,subS],[x,pierY-.121,pierBack],2.038,.237,alloy)
    for(let s of S)rail(t,x+s*.991,subS,x+s*.991,pierBack,subY,pierY)
 }
 if(far)return
 for(let j=0;j<16;j++){
    const x=mix(-118.059,-72.981,j/15)
    B(x,subY-.001,-40.338,2.952,.027,2.123,j%3?0x303944:0x343e4a)
    B(x,subY+.014,-39.736,2.931,.023,.062,black)
    B(x,subY+.014,-40.929,2.933,.022,.048,black)
    B(x,subY+.023,-40.135,.838,.031,1.037,0x475057)
    B(x,subY+.039,-40.135,.787,.013,.99,0x353d48)
    for(let s of S){
       B(x+.321*s,subY+.051,-40.011,.082,.021,.168,black)
       if(near)for(let q of S)B(x+.302*s,subY+.061,-40.145+q*.359,.062,.043,.027,gun)
    }
 }
 for(let u of [-112.041,-105.18,-97.673,-89.235,-80.648]){
    const v=subS-.088,Y=subY+.641
    ring(t,u,Y,v,.319,.071,0xef4c28,21)
    for(let i=0;i<4;i++){
       const a=i*half+.711,x=u+.315*sin(a),y=Y+.315*cos(a)
       B(x,y,v,.151,.112,.173,ivory,0,0,-a)
    }
    ring(t,u,Y,v,.447,.011,cream,19)
    for(let i of S)R(u+.393*i,subY+.058,v,u+.393*i,subY+1.083,v,.021,alloy,5)
    const x=u+1.255,z=subN+.192
    R(x,subY,z,x,subY+.102,z,.166,steel,8)
    R(x,subY+.098,z,x,subY+.28,z,.105,carbon,8)
    R(x,subY+.258,z,x,subY+.319,z,.161,gun,8)
    for(let j=0;j<3;j++)R(x,subY+.108+j*.051,z,x,subY+.139+j*.051,z,.151,teal,10)
 }
 for(let i=0;i<19;i++){
    const x=-115.89+2.265*i
    B(x,2.468,-38.496,.718,.189,.149,black)
    B(x,2.716,-38.534,.79,.042,.19,gun)
 }
}
function growlerTower(t){
 const {B,R,G,near,far,m,bar,beam,patch}=t
 const z=-43.846,H=subY
 const ribs=[[-103.745,.182,14.878],[-102.634,.55,15.126],[-100.676,.853,14.492],[-98.024,1.025,13.781],
   [-93.927,1.133,12.542],[-92.302,1.011,11.962],[-91.629,.716,11.431],[-91.25,.109,10.784]]
 function lateral(x){
    for(let j=1;j<ribs.length;j++)if(x<=ribs[j][0]){
       const [a,b]=ribs[j-1],[u,v]=ribs[j]
       return mix(b,v,clamp((x-a)/(u-a)))
    }
    return .076
 }
 for(let j=1;j<ribs.length;j++){
    const [x,w,h]=ribs[j-1],[X,W,Y]=ribs[j]
    for(let s of S){
       const p=[[x,H,z+w*s],[X,H,z+W*s],[X,Y,z+W*s],[x,h,z+w*s]]
       patch(p,m.paint,p.flatMap(([u,v])=>[u*.079,v*.086]),s<0)
       if(!far){
          beam([x,h,z+w*s],[X,Y,z+W*s],.082,.094,zinc)
          bar([x,H,z+w*s],[x,h,z+w*s],.016,steel,4)
       }
    }
    patch([[x,h,z-w],[x,h,z+w],[X,Y,z+W],[X,Y,z-W]],steel)
 }
 for(const j of [0,ribs.length-1]){
    const [x,w,h]=ribs[j]
    B(x,(H+h)*.5,z,.085,h-H,w*2,alloy)
 }
 R(-102.266,13.897,z,-102.266,15.877,z,.702,alloy,13)
 R(-102.266,15.807,z,-102.266,16.042,z,.701,gun,13)
 R(-102.266,15.908,z,-102.266,16.774,z,.161,carbon,8)
 B(-102.266,16.835,z,.611,.225,1.826,black)
 B(-103.092,11.852,z,2.233,.142,2.017,steel)
 for(let s of S)beam([-103.474,10.871,z+s*.087],[-103.771,11.764,z+s*.811],.12,.116,steel)
 for(let [x,y] of [[-100.914,16.492],[-99.311,15.738],[-96.614,14.384],[-93.89,14.019]]){
    R(x,y-2.957,z,x,y,z,.146,steel,8)
    R(x,y-.168,z,x,y+.286,z,.107,carbon,7)
    R(x,y+.264,z,x,y+1.449,z,.023,iron,5)
 }
 if(!far){
    for(let s of S){
       // Separate numerals follow the curve of the sail.
       mark(t,31,-96.836,6.671,z+s*1.137,3.91,2.185,s===1?-.026:pi-.026)
       for(let j=0;j<13;j++){
          const x=-102.781+j*.831,d=lateral(x)
          for(let y of [4.66,8.392,11.006])R(x,y,z+s*(d-.026),x,y,z+s*(d+.029),.037,zinc,5)
          if(j%3===1)for(let y of [5.11,10.547]){
             B(x,y,z+s*(d+.013),.373,.411,.072,steel)
             B(x,y,z+s*(d+.063),.298,.314,.041,alloy)
          }
       }
       for(let y of [5.393,6.692,7.861])for(let x of [-101.918,-100.963]){
          const d=lateral(x)
          B(x,y,z+s*(d+.037),.428,.572,.103,zinc,-s*.117)
          B(x,y,z+s*(d+.101),.388,.538,.073,alloy,-s*.117)
          for(let u of S)B(x+u*.152,y-.142,z+s*(d+.143),.059,.106,.047,steel)
       }
       for(let j=0;j<18;j++){
          const u=-93.284,v=z+s*1.046,y=4.589+j*.397
          bar([u-.178,y,v],[u-.177,y,v+.236*s],.025,alloy)
          bar([u-.179,y,v+.236*s],[u+.197,y,v+.236*s],.032,steel)
          bar([u+.191,y,v],[u+.197,y,v+.236*s],.026,alloy)
       }
       for(let x of [-101.937,-99.927,-96.24,-94.436])for(let j=0;j<4;j++){
          const h=12.223-j*.087+(x< -98?.537:0)
          const d=lateral(x)
          B(x,h,z+s*(d+.012),.543,.066,.037,gun)
       }
       for(let i=0;i<4;i++)B(-102.342+i*.377,14.789,z+s*.802,.211,.433,.067,carbon)
       bar([-102.342,13.789,z+s*.94],[-102.342,14.893,z+s*.94],.043,zinc)
    }
    // A historical, fixed museum display behind the perimeter rail.
    G(-85.241,6.288,z,0,()=>{
       const profile=[[-5.056,-2.133,0,.34],[-3.082,-1.367,0,.623],[1.091,.473,0,.669],[3.877,1.723,0,.456],[5.442,2.434,0,.047]]
       loft(t,profile,0x1c3145,12)
       for(let s of S)wing(t,-1.885,.886,s*.124,-.179,-1.778,-.648,s*2.632,-.531,navy)
       fin(t,-4.717,-2.634,0,-1.691,-5.231,-4.782,0,.692,navy)
       mark(t,30,-1.594,-.612,.649,1.991,.487,0,.412)
       for(let s of S){
          beam([-4.924,-2.376,s*.364],[-.362,-.844,s*.364],.147,.192,steel)
          beam([-.387,-2.396,s*.374],[-.353,-.649,s*.374],.144,.144,zinc)
       }
    })
 }
 for(let x of [-117.727,-77.188,-60.796]){
    const v=x===-60.796?-43.137:-46.215
    R(x,H,v,x,9.369,v,.058,alloy)
    R(x,9.318,v,x,9.477,v,.085,brass,7)
    if(far)continue
    for(let i=0;i<13;i++){
       const h=9.337-.112*i
       for(let j=0;j<5;j++){
          const u=x-.454*j,U=u-.454,a=v+.126*sin(j*2),b=v+.126*sin((j+1)*2)
          patch([[u,h,a],[U,h-.038,b],[U,h-.152,b],[u,h-.114,a]],i%2?ivory:berry)
       }
    }
    B(x-.448,8.943,v+.036,.927,.789,.116,navy)
    if(near)for(let u=0;u<4;u++)for(let j=0;j<3;j++)B(x-.109-u*.216,9.229-j*.259,v+.118,.048,.05,.039,white)
 }
}
function crewDeck(raw){
 if(!raw.near)return
 const t=detailed(raw),{G,B,R,m,beam,bar}=t
 const green=0x92ad97,panel=0xb5c4b1,pipes=0x688277,deck=0x32564d,trim=0x464b46,seam=0x627264
 for(let [a,s] of trunks){
    const h=(subY-subBase)/18
    for(let j=0;j<18;j++){
       const x=a+s*subPitch*(j+.5),y=subY-h*(j+1)
       B(x,y-.088,subCenter,subPitch,.176,subRail*2,pipes)
       B(x-s*.12,y+.081,subCenter,.05,.167,subRail*1.991,panel)
       B(x-s*.114,y+.012,subCenter,.064,.026,subRail*1.983,honey)
    }
    for(let side of S){
       const v=subCenter+side*.828
       bar([a,subY+.94,v],[a+s*subNose,subBase+.937,v],.036,silver,7)
       B(a+s*subNose*.5,(subY+subBase)*.5-.121,v+side*.152,subNose,subY-subBase+.076,.137,panel)
       B(a+s*subNose*.5,subY-.389,v+side*.076,subNose,.711,.066,pipes)
       for(let i=0;i<6;i++){
          const u=i/5,x=a+u*s*subNose,y=mix(subY,subBase,u)
          B(x,y+.427,v,.064,.951,.043,alloy)
       }
    }
 }
 const x0=-109.234,x1=-84.137,xm=(x0+x1)*.5,w=x1-x0
 B(xm,subBase-.086,subCenter,w,.172,subWall*2,deck)
 B(xm,subY-.373,subCenter,w,.342,subWall*2,panel)
 for(let s of S)B(xm,1.947,subCenter+s*subWall,w,2.867,.074,green)
 for(let j=0;j<21;j++){
    const x=x0+.575+j*1.196
    B(x,.619,subCenter,.027,.019,1.673,seam)
    for(let s of S)B(x,.623,subCenter+s*.723,1.158,.013,.027,0x8c9e81)
    if(j%2===1){
       B(x,3.062,subCenter,1.621,.186,.374,alloy)
       B(x,2.977,subCenter,1.49,.111,.291,m.lamp)
       for(let s of S){
          B(x,2.912,subCenter+s*1.012,.079,.133,1.333,panel)
          beam([x,2.942,subCenter+s*1.176],[x,2.442,subCenter+s*1.826],.097,.079,pipes)
       }
    }
 }
 for(let s of S)for(let j=0;j<5;j++){
    const z=subCenter+s*(.571+j*.242),y=2.862-.063*j
    R(x0,y,z,x1,y,z,j===0?.046:.077,[pipes,panel,copper,alloy,green][j],8)
    for(let x of [-107.77,-103.168,-97.882,-93.993,-88.134]){
       R(x,y,z,x+.089,y,z,j===0?.072:.111,[alloy,gun,brass][j%3],8)
    }
 }
 for(let x of hatches){
    const u=.686
    B(x,subBase+.059,subCenter,.296,.118,1.59,panel)
    B(x,subY-.876,subCenter,.161,.741,1.593,panel)
    for(let s of S){
       const z=subCenter+s*1.303
       B(x,1.961,z,.159,2.713,1.216,panel)
       B(x,1.756,subCenter+s*.703,.306,2.082,.097,trim)
       for(let a of [-.956,.956]){
          const v=subCenter+s*.618
          B(x,1.757+a,v,.303,.098,.246,trim,0,.774*Math.sign(a)*s)
       }
       for(let j=0;j<5;j++){
          B(x,1.062+.319*j,subCenter+s*.792,.237,.08,.133,brass)
       }
    }
    G(x-.178,subBase,subCenter+1.269,-half,()=>{
       B(0,1.119,0,1.042,1.923,.122,trim)
       B(0,1.121,.093,.943,1.782,.089,green)
       for(let s of S){
          B(s*.424,1.104,.154,.08,1.544,.111,panel)
          B(0,1.127+s*.763,.154,.938,.082,.117,panel)
          beam([s*.391,.454,.219],[0,1.087,.223],.067,.094,alloy)
          beam([s*.391,1.806,.219],[0,1.081,.224],.074,.084,alloy)
       }
       R(0,1.127,.147,0,1.127,.283,.202,iron)
       B(0,1.121,.322,.078,1.12,.111,silver,0,0,-.621)
       for(let s of S)R(s*.328,1.131+s*.476,.333,s*.328,1.131+s*.476,.462,.049,gun,7)
    })
 }
}
function subControl(raw){
 if(!raw.near)return
 const t=detailed(raw),{G,B,R,m,bar,beam}=t
 const enamel=0xb7cbb7,green=0x709487,greige=0xbbbbaf
 G(-97.581,subBase,subCenter,0,()=>{
    // Ballast and engine-order console with recessed dials and handwheels.
    B(0,1.164,-1.642,7.395,2.312,.62,green)
    for(let j=0;j<6;j++){
       const u=(j-2.5)*1.201
       B(u,1.279,-1.304,1.147,1.484,.174,greige)
       B(u,1.296,-1.197,1.095,1.418,.064,0xadb6ab)
       for(let s of S)for(let q of S)R(u+.497*s,1.293+.65*q,-1.168,u+.497*s,1.293+.65*q,-1.135,.013,gun,5)
       dial(t,u-.24,1.634,-1.132,.204,j,0,j%2?brass:gun)
       dial(t,u+.196,1.631,-1.137,.139,(j+5)%12,0,black)
       for(let i=0;i<3;i++){
          const x=u-.351+i*.344
          B(x,1.214,-1.143,.278,.23,.065,gun)
          dial(t,x,1.208,-1.096,.079,(2*j+i)%12,0,alloy)
          B(x,.943,-1.121,.244,.068,.093,black)
          for(let n=0;n<3;n++)B(x-.091+n*.073,.946,-1.071,.041,.013,.018,white)
          R(x,.784,-1.177,x,.784,-1.073,.062,carbon,8)
          R(x,.784,-1.072,x,.784,-1.039,.046,[berry,pine,gold][(i+j)%3],7)
       }
       if(j<4)handwheel(t,u,.531,-.917,.216,3,0,alloy)
       else for(let s of S){
          B(u+.218*s,.476,-1.142,.118,.184,.159,gun)
          R(u+.218*s,.502,-1.048,u+.18*s,.693,-.939,.028,brass,6)
          R(u+.18*s,.693,-.951,u+.18*s,.713,-.911,.047,red,6)
       }
       for(let i=0;i<4;i++){
          const x=u-.272+i*.222
          R(x,2.051,-1.321,x,2.163,-1.321,.064,gun,8)
          R(x,2.162,-1.321,x,2.24,-1.321,.051,i===0?red:i===1?m.lamp:i===2?pine:alloy,7)
          R(x,.046,-1.318,x,.531,-1.318,.033,i===0?copper:green,6)
       }
    }
    G(.287,0,1.384,pi,()=>{
       B(0,.991,-.139,6.969,1.886,.623,enamel)
       B(0,1.387,.263,6.529,.847,.246,green)
       B(0,.957,.369,6.614,.089,.304,oak)
       for(let j=0;j<6;j++){
          const x=-2.641+j*1.064
          B(x,1.435,.393,.902,.596,.092,gun)
          if(j===2||j===4){
             R(x,1.434,.431,x,1.434,.511,.272,carbon,13)
             R(x,1.434,.512,x,1.434,.534,.219,0x276450,13)
             for(let n=0;n<3;n++)ring(t,x,1.434,.538,.067+n*.061,.006,0x82ae78,12)
             B(x,1.439,.549,.375,.014,.022,0x83cd8c,0,0,.922)
          }else{
             dial(t,x-.193,1.481,.444,.164,j,0,alloy)
             dial(t,x+.194,1.481,.444,.143,j+4,0,brass)
          }
          for(let i=0;i<4;i++){
             B(x-.33+.216*i,1.213,.448,.124,.06,.047,black)
             B(x-.336+.216*i,1.229,.503,.046,.081,.063,i===1?honey:silver)
          }
       }
    })
    for(let u of [-3.692,3.899]){
       const z=.819
       R(u,.011,z,u,2.391,z,.109,alloy,10)
       R(u,1.313,z,u,1.925,z,.209,green,12)
       B(u,1.616,z-.189,.49,.373,.263,gun)
       for(let s of S)R(u+s*.089,1.671,z-.326,u+s*.089,1.671,z-.41,.066,black,9)
       R(u-.409,1.333,z,u+.409,1.333,z,.061,brass,9)
       for(let s of S)R(u+s*.408,1.336,z,u+s*.408,1.158,z-.145,.039,gun,6)
    }
 })
}
function subQuarters(raw){
 if(!raw.near)return
 const t=detailed(raw),{G,B,R,m,bar}=t
 const green=0x9ab6a3,paint=0xb4c9b7
 G(-104.151,subBase,subCenter,0,()=>{
    for(let side of S){
       const v=1.465*side
       B(0,.428,v,4.39,.852,.891,alloy)
       B(0,.903,v,4.432,.097,.956,silver)
       for(let j=0;j<4;j++){
          const x=-1.647+j*1.086
          B(x,.446,.988*side,.996,.732,.035,gun)
          B(x,.469,.963*side,.927,.51,.039,alloy)
          B(x,.77,.932*side,.519,.058,.068,carbon)
          B(x,1.879,v,.984,.508,.736,silver)
          if(side<0){
             B(x,1.016,v,.858,.11,.584,iron)
             for(let i=0;i<5;i++)B(x-.352+.167*i,1.077,v,.046,.033,.568,carbon)
             for(let s of S)R(x+s*.236,.668,.96*side,x+s*.236,.882,.921*side,.026,brass)
          }else{
             R(x,.974,v,x,1.214,v,.168,silver,11)
             R(x,1.213,v,x,1.251,v,.182,gun,12)
             R(x,1.265,v,x,1.269,v,.057,black,9)
             B(x,1.284,v,.162,.023,.047,alloy)
          }
       }
    }
    B(-.31,2.113,0,2.793,.347,.526,alloy)
    B(-.31,1.929,0,2.614,.061,.472,m.lamp)
 })
 G(-90.349,subBase,subCenter,0,()=>{
    for(let s of S){
       const z=s*1.479
       for(let j=0;j<3;j++){
          const y=.237+.681*j
          for(let i of S){
             const x=i*1.182
             B(x,y,z,2.288,.088,.907,green)
             B(x,y+.111,z,2.139,.138,.771,0xb3aea2)
             B(x-i*.847,y+.22,z,.438,.127,.678,ivory)
             B(x+i*.294,y+.191,z,1.27,.08,.772,[0x537491,0x71836a,0x4a5a69][j])
             for(let d of S)R(x+d*.743,y,s*1.039,x+d*.743,y+.25,s*1.039,.021,alloy,5)
             R(x-.739,y+.255,s*1.039,x+.748,y+.255,s*1.039,.023,zinc,5)
          }
       }
       for(let u of [-2.31,0,2.31])R(u,.036,z-s*.376,u,2.231,z-s*.376,.041,steel,6)
    }
 })
 for(let [x,z,a] of [[-107.872,-44.434,0],[-85.776,-41.923,pi]]){
    G(x,subBase,z,a,()=>{
       B(0,1.113,-.463,1.554,2.218,.577,green)
       for(let j=0;j<5;j++){
          const x=-.682+.321*j
          R(x,0,-.196,x,2.259,-.196,.046,j%2?paint:copper,7)
          for(let i=0;i<3;i++){
             const y=.52+.592*i
             R(x,y,-.184,x,y,.056,.079,gun,7)
             handwheel(t,x,y,.124,.117,3,0,j%2?red:brass)
          }
       }
    })
 }
}
function growler(t){
 t.k.phases(function subHull(){growlerHull(t)},function sail(){growlerTower(t)},function lower(){crewDeck(t)},function helm(){subControl(t)},function cabin(){subQuarters(t)})
}
// Twelfth Avenue at West 46th. The elevated approach meets the Welcome
// Center on the west, and doubles back to the arrival plaza on the east.
const west46Y=9.737,west46X=-25.869,west46Toe=-40.881,west46Z=7.089
const post46=41.45403,bridgeLow=5.047,bridgeHigh=9.131
const land46=-3.127,approach46=-6.613,lowerEast=3.586
const rampJoint=6.714
parking.push([67.019,94.211,-8.551,9.632])
function rise46(x){return mix(pierY,west46Y,clamp(ceil((x-west46Toe)*38/(west46X-west46Toe)),0,38)/38)}
function walk46(x,z,eye){
 if(!between(x,west46Toe,94.24)||!between(z,-8.368,bridgeHigh))return null
 const feet=eye-1.655
 if(between(x,west46Toe,west46X)&&between(z,5.61,8.568))return rise46(x)
 if(x>71.818&&x<=94.24&&between(z,land46-1.239,land46+1.239)){
    const y=mix(lowerEast,rampJoint,clamp((x-74.458)/16.673))
    if(y-feet<=.329||feet>4.311)return y
 }
 if(x>73.796&&x<=91.131&&between(z,approach46-1.217,approach46+1.217)&&feet>4.251){
    return mix(west46Y,rampJoint,clamp((x-73.796)/17.335))
 }
 if(x>91.131&&between(z,approach46-1.217,land46-1.236)&&feet>4.251)return rampJoint
 if(feet<8.157)return null
 if(x>west46X&&x<71.818&&between(z,bridgeLow,bridgeHigh))return west46Y
 if(between(x,67.289,71.818)&&z>=approach46-1.226)return west46Y
 if(between(x,71.818,73.796)&&between(z,approach46-1.217,approach46+1.217))return west46Y
 return null
}
function block46(x,z,eye){
 if(!between(x,west46Toe-.494,94.721)||!between(z,-8.774,bridgeHigh+.545))return false
 const feet=eye-1.655
 if(feet<=5.471&&hypot(x-3.046,z-7.102)<.879)return true
 if(feet<=5.471&&hypot(x-post46,z-5.49603)<.867)return true
 if(x<=west46X+.234&&x>=west46Toe-.264&&between(z,5.426,8.744))return abs(z-west46Z)>1.166
 if(x<=west46Toe+.387)return false
 if(feet>8.207&&x<67.645)return z>bridgeHigh-.366||z<bridgeLow+.366||x<west46X+.319&&abs(z-west46Z)>1.153
 if(x<66.757||x>94.684)return false
 if(feet>8.207&&x<71.818&&(z>approach46+1.148||x<71.307)){
    if(z<approach46-.919||z>bridgeHigh-.363)return true
    return x>71.475&&z>approach46+.897
 }
 if(z>=approach46-1.643&&z<land46-1.341){
    if(feet<4.587)return false
    if(z<approach46-.89||x>=93.876)return true
    if(x<91.453&&z>approach46+.882)return true
    return false
 }
 if(z>=land46-1.418&&z<=land46+1.659&&x>=71.476){
    if(feet<4.029&&x>88.598)return x<=89.27
    return z>land46+.901||x<91.453&&z<land46-.906||x>93.853&&z<land46-.698
 }
 if(feet>7.933&&x<72.372&&z<bridgeHigh+.483)return true
 return false
}
function w46(t){
 const {B,G,R,m,near,fine,far,beam,box,bar,patch}=t
 const a=west46X,b=67.289,end=71.818,z=west46Z,Y=west46Y,d=bridgeHigh-bridgeLow
 const beamColor=0x8b989c,postColor=0x727e82
 B((a+b)*.5,Y-.348,z,b-a,.632,d,beamColor)
 box(a,b,bridgeLow,bridgeHigh,m.pavers,Y,6.914,half)
 for(let side of S){
    const Z=z+(d*.5-.064)*side
    rail(t,a,Z,b,Z,Y,Y,1.312,alloy,2.218)
    B((a+b)*.5,Y-.813,Z,b-a,.342,.172,zinc)
    if(!far){
       B((a+b)*.5,Y-.988,Z,b-a,.061,.283,alloy)
       for(let x=a+1.63;x<=b-.087;x+=2.438){
          B(x,Y+.676,Z,.097,1.369,.108,silver)
          B(x,Y+1.397,Z,.063,.179,.062,gun)
          B(x,Y+1.477,Z,.124,.062,.112,ivory)
          B(x,Y+1.514,Z,.157,.043,.145,zinc)
          if(near)for(let j=1;j<=6;j++){
             const u=x+j*.348
             if(u<b)B(u,Y+.642,Z,.021,1.247,.026,steel)
          }
       }
    }
 }
 for(let x of [3.046,post46,68.811]){
    const Z=x===post46?5.49603:z,y=x===3.046?1.159:ground(x,Z)
    R(x,y-.476,Z,x,Y-.773,Z,.528,postColor,far?6:14)
    R(x,y-.097,Z,x,y+.519,Z,.674,iron,10)
    R(x,Y-1.492,Z,x,Y-1.277,Z,.746,gun,10)
    B(x,Y-1.171,z,1.433,.361,4.563,steel)
    for(let s of S)beam([x,Y-2.783,Z],[x,Y-1.047,z+s*1.81],.357,.497,zinc)
 }
 if(!far)for(let x=-23.931;x<=66.827;x+=3.928){
    B(x,Y-.816,z,.14,.272,d-.148,postColor)
    B(x,Y+.01,z,.024,.017,d-.293,zinc)
 }
 const h=(Y-pierY)/38,step=(a-west46Toe)/38
 for(let j=0;j<38;j++){
    const x=west46Toe+(j+.5)*step
    B(x,pierY+h*(j+.5),z,step,h,2.957,ash)
    if(!far)B(x-step*.5+.048,pierY+h*(j+1)-.022,z,.095,.043,2.974,j%19===0?honey:steel)
 }
 for(let s of S){
    const v=z+s*1.412
    beam([west46Toe,pierY-.216,v],[a,Y-.205,v],.169,.428,gun)
    rail(t,west46Toe,v,a,v,pierY+.094,Y+.094,1.097,steel,1.912,false)
    for(let u of [-36.454,-30.047,-25.999]){
       const floor=rise46(u)
       B(u,(floor+pierY)*.5-.201,v,.176,floor-pierY-.314,.185,zinc)
    }
 }
 B((end+b)*.5,Y-.273,.648,end-b,.513,bridgeHigh-approach46+1.226,beamColor)
 box(b,end,approach46-1.226,bridgeHigh,m.pavers,Y,6.914,half)
 B((end+73.796)*.5,Y-.263,approach46,73.796-end,.494,2.434,beamColor)
 box(end,73.796,approach46-1.217,approach46+1.217,m.pavers,Y,6.914,half)
 rail(t,b,bridgeHigh,end,bridgeHigh,Y)
 rail(t,b,bridgeLow,b,approach46-1.212,Y)
 rail(t,b,approach46-1.212,73.796,approach46-1.212,Y)
 rail(t,end,bridgeHigh,end,approach46+1.217,Y)
 rail(t,end,approach46+1.217,73.796,approach46+1.217,Y)
 const w=1.214
 for(let [x,v,y,H] of [[73.796,approach46,Y,rampJoint],[74.458,land46,lowerEast,rampJoint]]){
    const X=91.131
    beam([x,y-.173,v],[X,H-.173,v],2*w,.347,stone)
    for(let side of S){
       const a=v+w*side
       beam([x,y-.321,a],[X,H-.321,a],.186,.51,zinc)
       rail(t,x,a,X,a,y,H,1.142,alloy,1.844)
    }
 }
 B((74.458+end)*.5,lowerEast-.174,land46,74.458-end,.339,w*2,stone)
 for(let s of S)rail(t,end,land46+s*w,74.458,land46+s*w,lowerEast)
 B(92.686,rampJoint-.195,(approach46+land46)*.5,3.109,.381,land46-approach46+2*w,stone)
 rail(t,91.131,approach46-w,94.24,approach46-w,rampJoint)
 rail(t,91.131,land46+w,94.24,land46+w,rampJoint)
 rail(t,94.24,land46+w,94.24,approach46-w,rampJoint)
 for(let [x,v] of [[92.532,-4.917],[82.633,-4.917],[74.637,approach46],[69.272,approach46],[69.369,.622]]){
    const h=x<76?Y:x>88?rampJoint:8.171
    const base=ground(x,v)
    R(x,base-.324,v,x,h-.368,v,.271,steel,9)
    B(x,h-.528,v,.641,.291,x>78?5.686:2.471,zinc)
 }
 for(let i=0;i<3;i++){
    const v=-5.998+i*6.127
    const p=[67.121,Y+3.87,v-3.08],q=[72.439,Y+2.734,v-2.992],r=[72.902,Y+3.839,v+3.107],s=[67.119,Y+2.902,v+3.223]
    for(let point of [p,r])R(point[0],Y-.352,point[2],...point,.078,alloy,7)
    for(let triangle of [[p,s,q],[q,s,r]])patch(triangle,m.roof,[0,0,1,0,.91,.98])
    if(!far)for(let pair of [[p,s],[s,r],[r,q],[q,p]])bar(...pair,.053,alloy)
 }
 type(t,1,70.217,Y+1.095,bridgeHigh+.122,4.171,.647)
 type(t,4,74.447,lowerEast+1.031,land46+w+.092,3.111,.441)
}
owner('west46Bridge','West 46th Street · Intrepid overpass',26.952,.721,140,23,14.82,[],{path:walk46,block:block46,make:w46})
function make86(t){
 const {k}=t
 k.phases(function shape(){hull(t)},function upper(){flight(t)},
    function gangways(){liftTower(t);aircraftLift(t)},
    ...stair86.map(x=>function stairs(){landing86(t,x)}),
    function command(){island(t)},
    function museum(){hangar(t)},function enterprise(){tensile(t)},
    ...flightRow.map(q=>function airplane(){aircraft(t,q)}),function cordons(){exhibitRails(t)})
}
function makePier86(t){
 t.k.phases(function plaza(){plaza86(t)},function entrance(){entrance86(t)},function supersonic(){concorde86(t)},function submarine(){growler(t)})
}
owner('intrepid','Intrepid Museum · USS Intrepid',AX,AZ,291,79,56.7,['1027183'],{path:deckWalk,block:shipBlock,make:make86,prepareView:view86})
L.intrepid.lifts=calls86()
owner('pier86','Pier 86 · Concorde and Growler',-148,-17,311,67,16.67,['1089014','1089013'],{path:pierWalk,block:pierBlock,make:makePier86,prepareView:pierView})
paths.intrepid=[
 [flightY,[[-20.784,26.438],[-48.117,26.354],[-86.251,27.189],[-102.176,26.858],[-125.351,26.125],[-138.779,24.902],[-162.51,24.084],[-187.163,23.044],[-203.296,21.606]]],
 [flightY,[[px,-3.794],[px,14.833],[-85.434,18.692],[-83.838,21.534],[-80.491,24.226],[-75.516,26.732],[-62.731,27.342],[-38.114,27.732]]],
 [flightY,[[-147.55,32.161],[-147.02,29.744],[-145.18,27.459],[-139.682,26.528],[-128.837,26.283],[-113.231,27.462],[-90.511,27.916]]],
 [hangarY,[[-86.408,3.126],[px,15.664],[-87.761,17.541],[-90.916,18.359],[-110.176,18.514],[-134.73,18.115],[-165.721,17.886],[-202.328,17.444],[-226.644,18.011],[-229.34,16.283],[-229.34,3.841]]],
 [hangarY,[[-74.661,35.09],[-87.114,38.209],[-96.784,38.149],[-119.064,39.013],[-145.461,39.207],[-178.151,37.128],[-202.227,35.717],[-228.43,34.418]]],
 [17.454,[[31.829,-9.226],[24.701,-10.396],[18.033,-10.679],[8.655,-10.727],[-7.273,-10.14],[-19.778,-10.677],[-30.229,-10.795]].map(p=>hangar86.at(...p))],
 [17.454,[[18.572,6.92],[19.297,3.549],[18.725,1.387],[14.134,.31],[5.728,.091],[-4.228,-.224],[-8.419,.248],[-10.679,2.356],[-14.431,2.53],[-17.999,.971],[-25.694,-.165],[-30.872,-1.137]].map(p=>hangar86.at(...p))],
 [21.625,[[-29.718,7.502],[-27.115,6.253],[-26.678,3.988],[-26.548,-3.681],[-27.971,-6.072],[-30.334,-7.419]].map(p=>hangar86.at(...p))]
]
paths.pier86=[
 [pierY,[[-18.739,-7.375],[-44.815,-7.361],[-61.622,-7.387],[-67.681,-9.64],[-74.572,-16.17],[-83.487,-18.163],[-124.311,-18.194],[-191.421,-19.014],[-218.315,-18.718],[-238.469,-17.149]]],
 [pierY,[[-49.056,-22.433],[-77.424,-22.384],[-102.447,-23.169],[-134.527,-24.128],[-163.914,-24.153],[-205.491,-23.191],[-228.333,-23.841]]]
]
window.Midriver={systems,ids,paths,world,local,reserve,exclude,platform,flightY,hangarY,pierY,deckBounds,
 frontage:{owner,parking,unit,ground,axes,onLine,rectTest,between,rail,clearOf,line,circle,guest}}
})()
