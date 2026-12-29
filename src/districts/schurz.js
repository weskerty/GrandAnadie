// East End Avenue, Carl Schurz Park & John Finley Walk. Public exterior study.
// Survey, references and limits in research/schurz.md. Local +Z runs downtown.
;(()=>{
const {sin,cos,abs,hypot,atan2,PI,round,floor,ceil,max,min}=Math,half=PI/2,tau=PI*2,S=[-1,1]
const X=954.37336599,Z=-7641.355086,A=.06274657314,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C]
const local=(x,z)=>[(x-X)*C-(z-Z)*D,(x-X)*D+(z-Z)*C]
const cream=0xe4dcca,white=0xfff8e7,sand=0xb8aa8e,bronze=0x68543d,brass=0xb89760,
 iron=0x263133,gun=0x354044,gold=0xe7b867,silver=0xb1aca1,dark=0x1a2125,
 smoke=0x375062,rock=0x8e8982,granite=0x797571,ink=0x151b1e,sky=0x748e9b,jade=0x204839,
 red=0x9f221f,clay=0x815343,ochre=0xb18353,slate=0x465052,glass=0x3b5261,wood=0x8c5d3f,
 teal=0x284d49,rust=0x753f34,green=0x405e46,cider=0xf2cd75,shutter=0x154b43,pine=0x2d4931
const L=window.Landmarks||={}
const houses=[
 [1051300,92.8,97.8,11],[1051299,97.8,103.8,11],[1051271,103.8,109.9,11.3],
 [1051298,109.9,115,11.3],[1051297,115,120.6,13.1],[1051296,120.6,126.2,11.4],
 [1051295,126.2,131.4,11.4],[1051294,131.4,137.1,14.9],[1051270,137.1,152.7,14.3]
]
const west=[
 [1051293,109.6,115.6,11.5],[1051292,115.6,120.9,12],[1051291,120.9,126.2,11.6],
 [1051290,126.2,131.7,13.9],[1051289,131.7,141.1,11.6]
]
const cross=[[1051266,-111.4,-107.8,11.4],[1051267,-107.8,-102.7,11.1],[1051268,-102.7,-98,11.1],[1051269,-98,-93,10.8],
 [1051304,-117.5,-111.9,13.2],[1051303,-111.9,-106.7,10.4],[1051302,-106.7,-101.5,10.8],[1051301,-101.5,-94.4,10.8]]
const north=[1087742,1051349],south=[1051246,1051245,1051221,1051247]
const rail=[[-141.8,12.1],[-132.9,21.9],[-65.4,66.5],[-40.2,73.4],[-4.6,62.3],[52.3,75.87],[119.1,79.73],[181,74.61],[230.3,70.7],[272.6,65.43],[330.1,58.42],[350,55.78]]
const levels=[[-141.8,2.29],[-115,4.01],[-75,6.77],[-37,8.6],[0,9.05],[60,9.49],[119,9.74],[170,9.69],[226,9.56],[274,9.3],[321,8.91],[337,7.72],[350,4.96]]

function interp(q,z){
 if(z<=q[0][0])return q[0][1]
 for(let j=1;j<q.length;j++)if(z<=q[j][0]){
   const [a,b]=q[j-1],[c,d]=q[j]
   return b+(d-b)*(z-a)/(c-a)
 }
 return q.at(-1)[1]
}
const lipX=z=>interp(rail,z),level=z=>interp(levels,z),width=z=>interp(widths,z)
const widths=[[-142,4.7],[-87,8],[-43,9],[12,10],[96,11],[186,11],[304,9.09],[350,7]]
const joins=[[-142,6.1],[-110,9],[-54,16],[-27,14],[40,16],[76,17],[135,19],[180,17],[212,9.15],[268,9.23],[326,8.3],[350,7]]
const join=z=>interp(joins,z)
const edgeX=z=>lipX(z)-width(z)
const limit=z=>edgeX(z)-join(z)
const terracePaths=[[10.6,14.2],[45.6,50],[116.8,122.71],[141,145],[161.14,177.35],[195.5,199.6],[216.1,221.3],[319.41,323.9]]
const court=[[-37,-20],[-31,-43],[-19,-56],[.4,-57],[22,-46],[36,-28],[37,-7],[27,6],[9,14],[-5,11],[-22,3],[-34,-9]]
const contains=(p,x,z)=>CityGeo.contains(p,x,z)
function maskTree(x,z){
 if(x<790||x>1100||z< -7810||z> -7280)return false
 const [u,v]=local(x,z)
 return (v> -141&&v<350&&u>limit(v)-.71)||
   (u> -22&&u<23&&v> -39&&v<8.67&&contains(court,u,v))||
   hypot(u-13,v-16)<2.1||hypot(u-26,v-8)<.71||
   hypot(u-33,v-86)<8.2||hypot(u-33.2,v-169.41)<18.6||
   (v>158.3&&v<163.1||v>174.4&&v<177.8)&&u> -55&&u<13||hypot(u-14.4,v-158.2)<.85||
   v>83&&v<90&&u> -53&&u<33||
   v>96&&v<158&&u> -109&&u< -79
}
function deck(k,x,z){
 const h=k.height?.(...spot(x,z))||0
 if(x<limit(z))return h
 const rise=(x-limit(z))/join(z)
 const y=x>=edgeX(z)?level(z)+.047:(1-rise)*h+level(z)*rise+.047
 return z>340?(y*(350-z)+(h+.038)*(z-340))*.1:y
}
function block(x,z){
 if(z< -142||z>352||x< -56||x>84)return false
 if(z<16&&contains(court,x,z))return true
 if(hypot(x-33,z-86)<2.01||hypot(x-33.2,z-169.41)<2.01)return true
 if(z>=-141&&z<=350&&x>lipX(z)-.343)return true
 return false
}
for(let [name,label,bins,index] of [
 ['schurz','Carl Schurz Park',[1085796,1089041,1089042,1089043],0],
 ['finley','John Finley Walk',[],1],
 ['eastEnd','East End Avenue',north,2],
 ['henderson','Henderson Place',[...houses,...west,...cross].map(r=>r[0]),3],
 ['eastEndSouth','East 85th and 86th',south,4],
 ['blackwellLight','Roosevelt Island Light',[1090953],5]
]){
 const site=L[name]={label,bins:bins.map(String),north:29,absoluteY:true,h:[26,14,78,22,75,22][index],combine:true,
   build(k,b,lod=0){build(k,lod,index)}}
 if(index<2)Object.assign(site,{lon:-73.94309,lat:40.77597,w:176,depth:622})
 if(!index)Object.assign(site,{maskTree,block,init(k){
    this.walk=(x,z,y)=>{
      if(z< -141.74||z>350||x>lipX(z)+.08||x<limit(z))return null
      return deck(k,x,z)
    }
 }})
}
function materials(k){
 const T=k.T,rand=k.rng(1728),tiles=new Map()
 const atlas=k.tex(1024,1024,c=>{
   const black='#191719',amber='#e6b667',bulb='#fff7cf'
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const txt=(s,x,y,w,pt,col,font='bold 1px Georgia')=>{
     c.font=font.replace('1px',pt+'px');c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   function tile(key,x,y,w,h,draw){
     tiles.set(key,[x,y,w,h]);c.save();c.translate(x,y)
     c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
   }
   c.textAlign='center';c.textBaseline='middle'
   const blackGreen='#174339'
   const labels=[
     'Carl Schurz Park','Gracie Mansion','John Finley Walk','East River Esplanade','Catbird Playground','E 86 ST','EAST END AV','HENDERSON PL','Henderson Place','Peter Pan Garden',
     'City of New York','170','180 East End','110','120','130','HISTORIC DISTRICT','Carl Schurz Park Conservancy','E 87 ST','E 88 ST'
   ]
   labels.forEach((s,i)=>tile(i,512*(i%2),floor(i/2)*64,512,64,()=>{
     fill(0,0,512,64,i===7||i===8||i===16?'#633d33':i>=11&&i<16?'#182522':i===5||i===6||i>=18?'#12604a':blackGreen)
     txt(s,256,35,485,49,i>=11&&i<16?'#f1d8a0':'#fffbeb',i<5?'bold 1px Georgia':'bold 1px Arial')
   }))
   tile('park',0,644,362,376,()=>{
     fill(0,0,362,376,blackGreen)
     dot(54,53,35,'#fcf5e0')
     c.fillStyle='#358361';c.beginPath()
     for(let i=0;i<18;i++){
       let r=i%2?13:29,t=i*PI/9-half
       c.lineTo(54+r*cos(t),53+r*sin(t))
     }
     c.fill()
     txt('NYC Parks',215,54,209,36,'#fffaf0','bold 1px Arial')
     txt('Carl Schurz Park',181,127,337,41,'#fffaf0','bold 1px Georgia')
     fill(19,168,324,2,'#efe7c9')
     txt('Gracie Mansion',181,207,315,26,'#fffcf3')
     txt('East River Promenade',181,249,315,25,'#fffcf3')
     txt('Catbird Playground',181,291,315,25,'#fffcf3')
     txt('84th – 90th Streets',181,346,315,21,'#fcf2c9')
   })
   tile('us',372,644,639,337,(w,h)=>{
     for(let i=0;i<13;i++)fill(0,h*i/13,w,h/13+.8,i%2?'#fdf5e5':'#9f2f2e')
     fill(0,0,w*.42,h*7/13,'#223b57')
     for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++)dot(22+44*i+22*(j%2),13+j*19,4.2,'#fdf4e8')
   })
 })
 const leaves=k.tex(384,256,c=>{
   const rand=k.rng(8937)
   for(let i=0;i<350;i++){
     const x=rand()*368+8,y=249-Math.sqrt(rand())*222*(1-((x-192)/193)**2*.4),b=(1-y/256)*.56+.44
     c.strokeStyle='#524b2b';c.lineWidth=.88;c.beginPath();c.moveTo(189+(x-188)*.72,256);c.lineTo(x,y);c.stroke()
     const t=rand()
     for(let s of [-1,1]){
       c.fillStyle='rgb('+[55+56*t,98+39*t,32+21*t].map(v=>floor(v*b)).join(',')+')'
       c.beginPath();c.ellipse(x+s*5,y,8.7,4.4,s*-.684,0,tau);c.fill()
     }
   }
 })
 const art=new T.MeshBasicMaterial({map:atlas,toneMapped:false})
 art.userData.noShadow=true
 const plants=new T.MeshStandardMaterial({map:leaves,side:T.DoubleSide,alphaTest:.36,roughness:.87})
 return {art,tiles,plants}
}
function build(k,lod,index){
 const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 const m=far?null:(k.shared.schurzInk||=materials(k))
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const stone=k.finish('ashlar'),pale=k.finish('limestone'),yellow=k.finish('yellowbrick'),brick=k.finish('brownbrick'),redbrick=k.finish('redbrick'),buff=k.finish('buffbrick'),plaster=k.finish('cream'),pane=k.finish('shopglass'),mirror=k.finish('glass')
 const memo=new Map(),M=new T.Matrix4(),V=new T.Vector3(),plane=new T.PlaneGeometry(),lip=new T.BoxGeometry()
 lip.setIndex(Array.from(lip.index.array).slice(12,30))
 const ribbon=(x,y,z,w,h,d,c)=>k.add(lip,c,M.makeScale(w,h,d).setPosition(x,y,z),w,h,d)
 function image(i,x,y,z,w,h,a=0){
   if(far)return
   let g=memo.get(i)
   if(!g){
     let [l,t,w,h]=m.tiles.get(i)
     g=plane.clone()
     const uv=g.attributes.uv
     for(let n=0;n<4;n++)uv.setXY(n,(l+1.32+(w-2.64)*uv.getX(n))/1024,1-(t+1.32+(h-2.64)*(1-uv.getY(n)))/1024)
     memo.set(i,g)
   }
   k.add(g,m.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 // Intersecting vertical slats use four faces, shared by the railings.
 const slat=new T.BoxGeometry()
 slat.setIndex([...slat.index.array.slice(0,12),...slat.index.array.slice(24,36)])
 const upright=(x,y,z,w,h,d,c,a=0)=>k.add(slat,c,M.makeRotationY(a).scale(V.set(w,h,d)).setPosition(x,y,z))
 const col=(x,z,y,Y,r,c,n=7)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 const geom=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',points);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,material){
   points.array.set([...a,...b,...c,...d])
   const w=hypot(a[0]-b[0],a[2]-b[2]),h=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])
   uv.array.set([0,0,w,0,w,h,0,h])
   geom.computeVertexNormals()
   k.add(geom,material)
 }
 function arch(x,y,z,w,h,t,c,n=12){
   const pt=(j,d)=>[x+(w+d)*cos(PI*j/n),y+(h+d)*sin(PI*j/n),z]
   for(let i=0;i<n;i++)face(pt(i,0),pt(i,t),pt(i+1,t),pt(i+1,0),c)
 }
 const rand=k.rng(12543),lit=k.shared.schurzLantern||=new T.MeshStandardMaterial({color:0xffedc2})
 lit.emissive?.set(0xffce87);lit.emissiveIntensity=.89
 const glint=(x,y,z,w,h,col=0xabb6ba,a=0)=>P(x,y,z,w,h,col,a)
 const xBeam=(x,y,z,u,v,w,h,c)=>B((x+u)/2,(y+v)/2,z,hypot(u-x,v-y),h,w,c,0,0,atan2(v-y,u-x))
 const zBeam=(x,y,z,u,v,w,h,c)=>B(x,(y+u)/2,(z+v)/2,w,h,hypot(v-z,u-y),c,0,atan2(y-u,v-z))
 const ball=(x,y,z,a,b,c,t)=>k.add(small,t,M.makeScale(a,b,c).setPosition(x,y,z))
 const small=new T.IcosahedronGeometry(1,0)
 const ell=(x,y,z,a,b,c,t)=>k.add(orb,t,M.makeScale(a,b,c).setPosition(x,y,z))
 const orb=new T.IcosahedronGeometry(1,1)
 const foliage=[0x3a5929,0x49612b,0x5e7b38,0x486432,0x7c8a45],flowers=[0xe98b95,0xf2bd50,0xf2e1cd,0x9c7ab3,0xa3354c]
 function foliageClump(x,y,z,h,w=.75){
   if(!near)return
   for(let i=0;i<(fine?3:2);i++){
     const a=i*PI/3+rand()*.155
     k.add(plane,m.plants,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y+h*.436,z))
   }
 }
 function bed(x,z,rx,rz,n,layer=grade,blossom=true){
   if(!near)return
   for(let i=0;i<(fine?n:n*.568);i++){
     const a=rand()*tau,r=Math.sqrt(rand()),u=x+rx*r*cos(a),v=z+rz*r*sin(a),y=layer(u,v),h=.3+rand()*.552
     foliageClump(u,y,v,h,1.186*h)
     if(blossom&&rand()<.58){
       const c=flowers[floor(rand()*5)]
       for(let j=0;j<3;j++){
         let bx=u+rand()*.32-.16,by=y+h*(.84+rand()*.17),bz=v+rand()*.32-.16
         P(bx,by,bz,.101,.109,c,j*tau/3,-.389)
         P(bx,by,bz,.093,.108,c,j*tau/3+PI,-.42)
       }
     }
   }
 }
 function bench(x,y,z,a,w=2.34){
   if(!near)return
   G(x,y,z,a,()=>{
     for(let t of S){
       B(.372*w*t,.197,0,.074,.607,.398,iron)
       B(.372*w*t,.556,-.24,.073,.707,.074,iron,0,-.141)
       B(.372*w*t,.544,.192,.062,.248,.062,gun)
       B(.372*w*t,.656,-.031,.073,.068,.521,gun)
     }
     for(let i=0;i<4;i++){
       B(0,.447,-.177+i*.114,w,.058,.106,i%2?jade:teal)
       B(0,.547+i*.108,-.231-i*.019,w,.094,.051,i%2?jade:teal,0,-.152)
     }
   })
 }
 function lamp(x,y,z){
   if(!near)return
   const c=0x253e36
   upright(x,y+.255,z,.22,.863,.22,c)
   upright(x,y+2.078,z,.118,2.79,.118,c)
   for(let h of [.09,.638,3.258,3.39])B(x,y+h+.043,z,h>1?.21:.283,.086,h>1?.21:.283,c)
   if(fine){
     for(let s of S)R(x,y+3.55,z,x+s*.196,y+3.967,z,.026,c,5)
     col(x,z,y+3.425,y+3.524,.175,c)
   }
   ell(x,y+3.807,z,.218,.341,.219,lit)
   col(x,z,y+4.041,y+4.146,.208,c)
   ball(x,y+4.156,z,.175,.163,.174,c)
   B(x,y+4.26,z,.09,.213,.09,c)
 }
 function sign(x,z,a,key='park'){
   G(x,grade(x,z),z,a,()=>{
     B(0,1.423,0,1.037,1.12,.07,teal)
     for(let t of S)B(t*.404,.967,0,.069,2.186,.067,jade)
     image(key,0,1.432,.04,.987,1.025)
   })
 }
 function line(x,y,z,u,v,w,d,h,col){
   const l=hypot(x-u,z-w),yaw=atan2(z-w,u-x)
   B((x+u)/2,(y+v)/2,(z+w)/2,hypot(l,y-v),h,d,col,yaw,0,atan2(v-y,l))
 }
 G(X,0,Z,A,()=>{
   if(index===0){villa();park()}
   if(index===1)waterfront()
   if(index===2||index===4)towers(index)
   if(index===3)rowhouses()
   if(index===5)light()
 })
 function hip(x,z,y,w,d,h,f,c){
   G(x,y,z,0,()=>{
     const e=w/2,p=d/2
     for(let t of S){
       G(0,0,0,t>0?0:PI,()=>{
         face([-e,0,p],[e,0,p],[f*e,h,p*f],[-f*e,h,p*f],c)
         face([e,0,p],[e,0,-p],[f*e,h,-p*f],[f*e,h,p*f],c)
         if(near)line(e,0,p,f*e,h,p*f,.144,.126,slate)
         if(near)line(e,0,-p,f*e,h,-p*f,.144,.126,slate)
       })
     }
     B(0,h,0,w*f,.14,d*f,c)
   })
 }
 function villa(){
   const tint=0xf0d494,wash=0xf4ebd2,crown=0xfff2d4
   G(-2.4,9.21,-35.1,-.689,()=>{
     const roof=0x5c5655,roofY=9.47
     B(12.6,.013,9.14,25.18,1.892,18.29,far?sand:stone)
     B(11.562,5.214,9.18,21.75,8.539,13.512,tint)
     B(7.135,4.072,20.769,13.459,7.95,7.594,cider)
     B(7.57,4.35,30.975,15.57,8.717,15.666,tint)
     B(-1.79,1.325,19.52,3.08,4.35,12.39,tint)
     B(12.65,5.012,9.156,25.354,.466,18.553,white)
     B(11.55,9.33,9.177,22.492,.412,14.142,wash)
     B(7.622,8.669,30.981,16.59,.461,16.172,wash)
     hip(11.578,9.151,roofY,22.67,14.42,2.52,.511,roof)
     hip(7.57,30.976,8.772,16.696,16.46,2.622,.38,roof)
     hip(7.067,20.665,8.046,13.72,7.77,1.37,.23,slate)
     for(let [u,v] of [[6,6.62],[15.76,6.31],[6.22,12.49],[4.77,28.4]]){
       B(u,11.568,v,1.107,3.483,.85,far?clay:redbrick)
       if(!far)for(let y of [12.851,13.28])B(u,y,v,1.289,.136,1.071,brick)
     }
     if(far)return
     // The porch and rooftop balustrades share a Chinese Chippendale pattern.
     function fret(w,y,n){
       B(0,y+.954,0,w+.087,.129,.112,white)
       B(0,y+.132,0,w,.083,.093,white)
       for(let j=0;j<=n;j++){
         const u=w*(j/n-.5)
         B(u,y+.502,0,.148,1.09,.149,white)
         if(near)B(u,y+1.086,0,.227,.073,.218,crown)
         if(!near||j===n)continue
         const q=u+.5*w/n
         for(let s of S){
           const r=q+s*.234*w/n
           xBeam(r-.205*w/n,y+.169,0,r+.205*w/n,y+.877,.059,.049,white)
           xBeam(r-.205*w/n,y+.877,0,r+.205*w/n,y+.169,.059,.049,white)
         }
         B(q,y+.512,0,.062,.754,.064,white)
       }
     }
     function bay(x,y,hi,door=false){
       const w=door?2.183:1.236,h=door?2.748:hi?1.813:2.37
       B(x,y,.067,w+.202,h+.18,.123,white)
       B(x,y,.162,w,h,.097,door?0xb2833c:glass)
       B(x,y-h*.5-.061,.183,w+.33,.143,.272,crown)
       B(x,y+h*.5+.072,.141,w+.36,.183,.311,white)
       if(door){
         B(x,y,.245,1.36,h,.101,cider)
         for(let s of S){
           B(x+s*.863,y+.202,.246,.278,1.922,.131,glass)
           B(x+s*1.152,y,.211,.122,h,.163,crown)
           for(let v of [-.81,-.162,.658]){
             B(x+.31*s,y+v,.304,.517,.518,.11,0xd6a74f)
             B(x+.31*s,y+v,.365,.401,.399,.066,tint)
           }
           for(let j=0;j<4;j++)B(x+s*.863,y-.432+.408*j,.317,.274,.038,.052,white)
         }
         const yy=y+h/2+.078
         arch(x,yy,.147,.032,.016,1.016,glass,16)
         arch(x,yy,.191,1.047,1.021,.122,white,16)
         if(near)for(let j=1;j<9;j++)xBeam(x,yy,.192,x+cos(j*PI/9),yy+sin(j*PI/9),.052,.044,wash)
         return
       }
       for(let s of S){
         B(x+s*.937,y,.108,.543,h+.133,.144,shutter)
         if(fine)for(let t=0;t<8;t++)P(x+s*.937,y+(t/7-.5)*h*.868,.188,.413,.019,0x2a6357)
         if(near)B(x+s*.934,y,.183,.498,.066,.041,jade)
       }
       if(!near)return
       for(let s of S)P(x+s*.203,y,.216,.047,h,white)
       for(let i=-2;i<3;i++)P(x,y+i*h/6,.217,w,i===0?.078:.044,wash)
     }
     G(13.862,0,20.79,half,()=>{for(let t of S){bay(t*1.141,5.67,true);bay(t*1.141,2.387,false)}})
     function faceHouse(w,n,door,porch,wing=false){
       if(fine)for(let y=1.06;y<(wing?8.431:9.194);y+=.177)P(0,y,.006,w-.072,.018,0xc39d5f)
       const sep=w/n
       for(let j=0;j<n;j++){
         const x=sep*(j-(n-1)/2)
         bay(x,wing?6.535:7.256,true)
         bay(x,door&&j===(n-1)*.5?2.317:2.545,false,door&&j===(n-1)*.5)
       }
       for(let s of S)B(w*.495*s,4.935,.043,.204,wing?7.23:8.191,.187,white)
       for(let y of wing?[8.054,8.521]:[8.927,9.127])B(0,y,.132,w+.345,.141,.273,white)
       if(!porch)return
       const W=porch===1?18.013:24.6,N=porch===1?5:7
       G(porch===1?0:.946,0,porch===1?2.465:2.168,0,()=>{
         fret(W,5.176,N)
         for(let j=0;j<=N;j++){
           const x=W*(j/N-.5)
           for(let [y,h,w] of [[1.132,.354,.49],[2.976,3.6,.306],[4.712,.153,.449],[4.816,.131,.522]])B(x,y,0,w,h,w,wash)
           if(j===N||j===floor(N*.5)&&door)continue
           B(x+W/N/2,1.801,0,W/N,.117,.139,white)
           if(near)for(let i=1;i<10;i++)B(x+i*W/N*.1,1.39,0,.066,.736,.068,white)
         }
         if(door)for(let j=0;j<7;j++){
           const y=.87-.147*j
           B(0,y,.235+j*.308,3.376,.195,.345,shutter)
           B(0,y+.077,.391+j*.308,3.377,.051,.054,white)
         }
       })
     }
     G(22.439,0,9.18,half,()=>faceHouse(13.522,5,true,1))
     G(11.56,0,15.947,0,()=>faceHouse(21.72,7,false,2))
     G(11.56,0,2.407,PI,()=>faceHouse(21.72,7,false,2))
     G(.654,0,9.18,-half,()=>faceHouse(13.545,5,false,0))
     G(7.57,0,38.808,0,()=>faceHouse(15.57,5,true,0,true))
     G(15.417,0,30.974,half,()=>faceHouse(15.685,5,false,0,true))
     G(-.264,0,30.974,-half,()=>faceHouse(15.686,5,true,0,true))
     for(let s of S){
       G(11.58,0,9.15+3.711*s,0,()=>fret(11.72,12.013,4))
       G(11.58+5.859*s,0,9.15,half,()=>fret(7.39,12.013,3))
     }
     G(7.572,0,38.812,0,()=>{
       B(0,.472,1.41,7.739,.987,2.909,stone)
       B(0,5.105,1.452,8.127,.475,3.471,white)
       hip(0,1.459,5.335,8.11,3.499,.939,.08,slate)
       for(let x of [-3.46,-1.689,1.689,3.46]){
         col(x,2.471,.96,4.964,.224,white,12)
         B(x,1.122,2.471,.603,.314,.603,cream)
         B(x,4.791,2.471,.636,.312,.636,white)
       }
       for(let j=0;j<7;j++)B(0,.832-j*.141,2.961+j*.29,4.367,.167,.304,stone)
     })
   })
   if(far)return
   G(-46.15,grade(-46.1,58.5),58.5,.004,()=>{
      B(0,1.49,0,6.127,3.408,8.748,pale)
      hip(0,0,3.173,6.553,9.182,1.672,.224,slate)
      for(let s of S)for(let i=-1;i<=1;i++)B(3.082*s,1.643,2.157*i,.056,1.59,.909,teal)
   })
   G(-15.041,grade(-15,312),311.99,0,()=>{
      B(0,1.692,0,27.157,3.951,7.922,redbrick)
      hip(0,0,3.553,27.635,8.347,1.994,.437,slate)
      for(let d of S)for(let i=-5;i<=5;i++)B(i*2.24,1.912,3.998*d,1.018,1.506,.098,teal)
   })
 }
 function park(){
   if(far)return
   // Lightly screened front lawn and park fence.
   for(let i=0;i<court.length;i++){
     const [x,z]=court[i], [u,v]=court[(i+1)%court.length]
     const n=ceil(hypot(x-u,z-v)/2.22)
     for(let j=0;j<n;j++){
       const a=x+(u-x)*j/n,b=z+(v-z)*j/n,r=x+(u-x)*(j+1)/n,t=z+(v-z)*(j+1)/n
       let y=grade(a,b),h=grade(r,t),mid=[(a+r)/2,(b+t)/2]
       line(a,y+.121,b,r,h+.121,t,.381,.277,stone)
       line(a,y+1.741,b,r,h+1.741,t,.063,.082,jade)
       if(!near)continue
       B(a,y+.957,b,.116,1.967,.117,iron)
       B(a,y+1.982,b,.159,.063,.156,iron)
       line(a,y+.471,b,r,h+.471,t,.051,.061,iron)
       const m=fine?10:6
       for(let k=1;k<m;k++)upright(a+(r-a)*k/m,y+(h-y)*k/m+1.025,b+(t-b)*k/m,.031,1.569,.033,iron)
       if(j%2||i>=6&&i<10)bed(...mid,1.201,.827,8)
       else ell(mid[0],(y+h)/2+.456,mid[1],1.63,.793,1.216,pine)
     }
   }
   const bounds=[[-140,-76],[-65,-6],[6,79],[89,151],[186,316]]
   for(let [l,r] of bounds){
     let count=ceil((r-l)/4.11)
     for(let i=0;i<count;i++){
       let a=l+(r-l)*i/count,b=l+(r-l)*(i+1)/count,h=grade(-55.433,a),e=grade(-55.433,b)
       line(-55.433,h+.254,a,-55.433,e+.254,b,.641,.662,stone)
       line(-55.433,h+.631,a,-55.433,e+.631,b,.724,.169,granite)
       if(!near)continue
       line(-55.433,h+1.332,a,-55.433,e+1.332,b,.058,.084,gun)
       for(let j=0;j<(fine?12:7);j++){
         const t=j/(fine?12:7)
         upright(-55.433,h+(e-h)*t+1.021,a+(b-a)*t,.041,.68,.044,iron)
       }
     }
   }
   if(!near)return
   sign(-55.46,183.471,-half)
   sign(-54.8,79.33,-half)
   sign(-52.74,-74.262,-half)
   sign(25.27,9.28,-.137)
   for(let [x,z] of [[-53,81.271],[-53,87.18],[-55.21,154.66],[-55.36,182.91],[-39.91,58.3],[9.481,65.77],[16.451,30.645],[31.175,16.29],[-32.67,4.64],[-39.853,-39.14],[-36.995,-61.777],[6.226,-92.583],[21.61,61.853],[-13,83.216],[-38.684,123.61],[-31.205,130.82],[5.71,143.891],[-43.463,194.19],[-44,241.89],[11.615,202.343],[-22.712,325.42],[29.1,317.6]])lamp(x,grade(x,z),z)
   for(let i=0;i<6;i++){
     const x=-36.017+i*8.023
     for(let s of S){
       let z=169.267+s*(s>0?12.43:11.748),y=grade(x,z)
       bench(x,y,z,s<0?0:PI)
       bed(x,z+s*1.26,3.63,1.3,11)
       bed(x,169.351+s*5.883,3.484,.871,9)
       if(i%2===0)lamp(x+3.721,grade(x+3.721,z),z)
     }
   }
   for(let [x,z,a] of [[-29.33,64.609,1.03],[-19.382,58.993,.056],[-35.36,41.8,half],[-37.536,23.16,half],[-36.486,10.14,half],[12.507,21.719,PI],[27.191,19.837,PI],[7.029,139.24,half],[5.39,198,half],[-23.36,87.871,PI],[-17.36,88.65,PI],[-9.661,89.127,PI],[1.731,89.606,PI],[-45.428,229.81,half],[-44.466,285.493,half],[-44.331,298.915,half]])bench(x,grade(x,z),z,a)
   for(let [x,z,rx,rz] of [[-38.317,185.344,8,2],[-46.134,149.477,4,4],[17.323,122.651,7,3.039],[1.966,138.49,4,4],[-9.648,132.13,8,2],[32.726,22.5,7,3.23],[-30.485,39.734,3,10],[-10,24,5,5],[31.5,71.14,5.716,2.5],[-13.534,120.97,9,3.31],[4.8,115.3,2.1,3.1],[2.468,51.293,4,6],[6.94,33.448,3,5],[-39.18,92.301,2.471,3.426],[13.031,196.391,5,8],[-8.861,194.86,7,2.393],[-28.764,-72.4,7,4.6]])bed(x,z,rx,rz,22)
   // Small bronze garden figure and semicircular exedra, E 87th.
   const y=grade(33,86)+.11
   G(33,y,86,-half,()=>{
     col(0,0,-.621,.331,2.171,stone,24)
     col(0,0,.291,.394,2.245,granite,24)
     col(0,0,.347,.408,2.108,0x554437,24)
     col(0,0,.363,.546,.738,granite,10)
     col(0,0,.53,1.039,.601,stone,10)
     col(0,0,.99,1.128,.736,granite,10)
     const c=0x436654,w=0x304a42
     for(let s of S){
       R(.15*s,1.11,0,.089*s,1.624,s*.076,.074,c)
       R(.089*s,1.624,s*.076,.084*s,1.873,.022,.093,c)
       R(.164*s,2.225,.009,.405*s,2.11+.043*s,.077,.068,w)
       R(.405*s,2.11+.043*s,.077,.315*s,1.949+.049*s,.15,.051,c)
       ball(.301*s,1.92+.05*s,.145,.079,.085,.059,c)
     }
     ell(0,1.911,0,.239,.254,.146,w)
     ell(0,2.121,0,.201,.284,.148,c)
     ell(.027,2.481,.032,.143,.182,.128,c)
     ball(.008,2.608,.003,.185,.12,.209,w)
     ball(.071,2.697,-.095,.083,.126,.123,c)
     for(let i=0;i<13;i++){
       const a=(i-6)*.207
       G(5.877*sin(a),0,-5.877*cos(a),-a,()=>{
         B(0,.114,0,1.249,1.426,.613,stone)
         B(0,.863,0,1.29,.144,.683,sand)
         B(0,.386,.408,1.194,.124,.554,pale)
       })
     }
   })
   for(let i=0;i<16;i++){
     let x=33+cos(i*PI/8)*1.475,z=86+sin(i*PI/8)*1.475
     bed(x,z,.631,.626,5,()=>y+.428)
   }
   // The central allée and circular beds remain open either side.
   for(let i=0;i<24;i++){
     let a=i*tau/24,x=33.22+sin(a)*10.51,z=169.414+cos(a)*13.813
     if(abs(z-169.414)<5.341)continue
     bed(x,z,1.524,1.485,9)
     if(i%4===0)bench(x,grade(x,z),z,a+PI)
   }
   for(let a of [0,PI/2,PI,PI*1.5])bed(33.22+cos(a)*1.39,169.41+sin(a)*1.39,1.18,1.18,11)
   const h=grade(33.22,169.41)
   col(33.22,169.41,h-.243,h+.59,1.076,stone,12)
   col(33.22,169.41,h+.53,h+1.027,.842,granite,12)
   col(33.22,169.41,h+.982,h+13.567,.087,silver,8)
   ball(33.22,h+13.596,169.41,.162,.183,.16,gold)
   for(let s of S)image('us',31.138,h+12.127,169.411,4.059,2.137,s<0?PI:0)
 }
 function waterfront(){
   const deckY=(x,z)=>deck(k,x,z)
   const paving=far?granite:k.finish('concrete')
   const stops=[...new Set([...rail,...levels,...widths,...joins].map(v=>v[0]).filter(z=>z>=-141.8).concat([10.6,14.2,45.6,50,116.8,122.71,141,145,161.14,177.35,195.5,199.6,216.1,221.3,319.41,323.9]))].sort((a,b)=>a-b)
   for(let j=1;j<stops.length;j++){
     const n=ceil((stops[j]-stops[j-1])/(near?3.473:far?25:7.8))
     for(let i=0;i<n;i++){
       let z=stops[j-1]+(stops[j]-stops[j-1])*i/n,v=stops[j-1]+(stops[j]-stops[j-1])*(i+1)/n
       const x=lipX(z),u=lipX(v),w=edgeX(z),d=edgeX(v),y=deckY(x,z),t=deckY(u,v)
       const span=hypot(v-z,u-x),a=atan2(u-x,v-z)
       face([x,-.79,z],[u,-.79,v],[u,t,v],[x,y,z],far?granite:stone)
       face([w,deckY(w,z),z],[d,deckY(d,v),v],[u,t,v],[x,y,z],paving)
       const path=terracePaths.some(([a,b])=>a<=z&&v<=b)
       const m=near?6:far?1:3
       const vertex=(q,f)=>{
          let x=limit(q)+join(q)*f
          return [x,deckY(x,q),q]
       }
       for(let j=0;j<m;j++)face(vertex(z,j/m),vertex(v,j/m),vertex(v,(j+1)/m),vertex(z,(j+1)/m),path?paving:j<1?0x697147:0x60773f)
       if(far)continue
       line(x-.14,y+.064,z,u-.14,t+.064,v,.486,.178,rock)
       line(x-.12,y+1.172,z,u-.12,t+1.172,v,.09,.116,iron)
       line(x+.08,y-.29,z,u+.08,t-.29,v,.324,.192,sand)
       line(x+.06,.344,z,u+.06,.344,v,.181,1.003,0x363d38)
       if(!near)continue
       line(x-.12,y+.306,z,u-.12,t+.306,v,.071,.071,jade)
       B(x-.12,y+.713,z,.104,1.298,.12,iron,a)
       if(fine)B(x-.12,y+1.398,z,.17,.064,.167,gun,a)
       let r=ceil(span/(fine?.207:.375))
       for(let l=1;l<r;l++){
         const f=l/r
         upright(x+(u-x)*f-.12,y+(t-y)*f+.685,z+(v-z)*f,.043,1.023,.038,iron,a)
       }
       line(x-.32,y+.013,z,w,y+.013,z,.025,.019,0x847e73)
       for(let e of [.48,1.84])line(x-e,y+.011,z,u-e,t+.011,v,.026,.02,0x827b6c)
       if(path)continue
       line(w,y+.107,z,d,t+.107,v,.326,.177,stone)
       line(w,y+.666,z,d,t+.666,v,.046,.056,jade)
       line(w,y+.354,z,d,t+.354,v,.046,.04,jade)
       line(w,y,z,w,y+.718,z+.001,.056,.061,jade)
       if(i%3===0&&v> -20)bed(w-1.56,z,1.185,1.686,6,deckY,z<286)
     }
   }
   if(!near)return
   for(let z=-124;z<340;z+=15.873){
     const x=edgeX(z)+.492,y=level(z)+.047,a=atan2(lipX(z+1)-lipX(z-1),2)
     if(terracePaths.some(([l,r])=>z>=l-3.2&&z<=r+2.2))continue
     lamp(x+.166,y,z)
     bench(x+.421,level(z+2.34)+.047,z+2.34,half+a)
     if(z>50)bench(x+.146,level(z-2.34)+.047,z-2.34,half+a)
   }
   // Flared east-facing stair at the E 86 St allée.
   for(let s of S)for(let j=0;j<28;j++){
     const arc=j/27,t=(j+1)/27
     function lip(a){
       let x=limit(169.22)+(join(169.22)+.42)*a,z=169.22+s*(5.348+2.255*a*a)
       return [x,deckY(x,z),z]
     }
     const [x,y,z]=lip(arc),[u,h,v]=lip(t)
     line(x,y+.17,z,u,h+.17,v,.847,.553,stone)
     line(x,y+.473,z,u,h+.473,v,.973,.111,pale)
     if(j%9===0)B(x,y+.556,z,1.043,1.201,1.109,stone)
     if(j%9===0)B(x,y+1.196,z,1.155,.212,1.198,pale)
   }
   for(let j=0;j<17;j++){
     const a=j/17,x=limit(169.22)+join(169.22)*a
     const z=169.22-5.197-2.221*a*a,v=338.44-z,y=deckY(x,169.22)
     line(x,deckY(x,z)+.067,z,x,deckY(x,v)+.067,v,.104,.109,granite)
   }
   for(let z of [164.04,174.66])lamp(edgeX(z)+.769,level(z)+.049,z)
   for(let z of [161.8,176.54]){
      const x=lipX(z)-1.13,y=level(z)+.05
      G(x,y,z,-half,()=>{
        col(0,0,0,1.082,.091,iron)
        col(0,0,.974,1.067,.213,silver)
        B(0,1.303,0,.18,.55,.244,slate)
        B(0,1.634,0,.316,.314,.554,silver)
        for(let t of S)R(t*.076,1.625,.149,t*.076,1.625,.34,.063,dark)
        B(0,1.238,.138,.189,.227,.064,iron)
      })
   }
   for(let z of [34.5,132,206,266,310]){
     const x=edgeX(z)+.543,y=level(z)+.047
     col(x,z,y,y+.966,.293,teal,10);col(x,z,y+.966,y+1.021,.326,iron,10)
   }
 }
 function rowhouses(){
   const shades=[0x304038,0x2d2520,0x3e2f28,0x133830,0x223842],brickwork=[redbrick,brick,redbrick,brick]
   function house(id,x,z,w,d,h,a){
     const y=grade(x+sin(a)*(d/2+.35),z+cos(a)*(d/2+.35))
     const material=brickwork[id%4],eave=h-2.117,paint=shades[id%5],bayCount=max(2,round(w/2.472))
     G(x,y,z,a,()=>{
       B(0,eave/2-.568,0,w-.027,eave+1.148,d,far?clay:material)
       B(0,eave,0,w+.083,.268,d+.37,paint)
       B(0,eave-.102,-d*.359,w-.057,4.21,d*.301,far?clay:material)
       B(0,h-.13,-.831,w-.056,.264,d-1.66,slate)
       B(0,h-1.118,d/2-.775,w-.046,.271,2.751,slate,0,.925)
       if(far)return
       B(0,h-.034,-d*.44,w-.077,.258,.708,rock)
       B(-w*.357,h+.493,-d*.237,.691,1.641,.797,material)
       if(near){
         B(-w*.357,h+1.303,-d*.237,.832,.211,.927,granite)
         col(-w*.357,-d*.237,h+1.372,h+1.68,.184,clay)
       }
       G(0,0,d/2,0,()=>{
         B(0,.153,.104,w,.719,.327,stone)
         B(0,3.663,.093,w,.14,.179,ochre)
         B(0,eave-.429,.063,w,.111,.186,brick)
         B(0,eave-.291,.116,w,.089,.262,paint)
         const bw=w/bayCount
         const count=h>12.2?3:2
         const height=(eave-.917)/count
         for(let j=0;j<bayCount;j++){
           const u=bw*(j+.5)-w/2
           const oriel=id%3===0&&j>0
           if(oriel)B(u,eave*.459,.272,bw-.009,eave*.858,.712,material)
           G(u,0,oriel?.624:.012,0,()=>{
             for(let l=0;l<count;l++){
               let door=j===(id%2?0:bayCount-1)&&!l
               const bh=door?2.51:min(2.128,height*.674),y=door?1.866:1.901+l*height
               const width=door?1.151:min(bw*.582,1.381)
               B(0,y,.077,width+.19,bh+.28,.153,paint)
               B(0,y,.166,width,bh,.093,door?paint:pane)
               if(!near)continue
               B(0,y-bh/2-.049,.197,width+.3,.134,.348,sand)
               B(0,y+bh/2+.09,.125,width+.241,.175,.238,ochre)
               if(door){
                 B(0,2.516,.232,.906,.953,.087,smoke)
                 for(let u of [-.222,.222]){
                   B(u,1.392,.227,.382,.859,.079,dark)
                   B(u,1.392,.277,.283,.761,.044,paint)
                 }
                 B(.452,1.735,.325,.071,.339,.127,brass)
                 B(0,.922,.328,.253,.067,.082,brass)
                 for(let t=0;t<4;t++)B(0,.483-.15*t,.369+.235*t,1.621,.179,.273,stone)
                 if(fine)for(let s of S){
                   B(s*.796,.539,1.105,.052,1.133,.052,iron)
                   zBeam(s*.796,1.47,.22,1.033,1.152,.049,.055,iron)
                 }
                 B(.839,2.271,.291,.177,.273,.282,bronze)
                 B(.843,2.331,.438,.159,.186,.078,lit)
               }else{
                 B(0,y+.078,.239,width,.061,.054,cream)
                 P(0,y,.253,.037,bh,paint)
                 if(fine){
                    for(let t of S)P(t*.269*width,y+.496,.245,.033,.883,cream)
                    B(0,y+.601,.238,width,.039,.049,white)
                    if(l===count-1)arch(0,y+bh*.5,.247,width*.53,.214,.168,clay,6)
                 }
               }
             }
           })
           if(near){
             B(u,h-1.078,-.144,1.19,1.351,1.924,paint)
             B(u,h-1.114,.862,.851,1.022,.089,glass)
             P(u,h-1.043,.912,.842,.045,cream)
             B(u,h-.347,-.111,1.434,.194,2.103,paint)
             for(let t of S)B(u+t*.331,h-.246,-.11,.866,.126,2.147,paint,0,0,-t*.395)
           }
         }
         if(fine)for(let j=0;j<w/.381;j++)B(-w*.5+.1+j*.381,eave-.199,.172,.162,.239,.273,paint)
       })
       if(!near)return
       if(id===1051270||id===1051300){
         const s=id===1051270? -1:1
         G(s*w*.5,0,0,s*half,()=>{
           B(0,.151,.119,d,.536,.287,stone)
           for(let y of [3.482,6.945,eave-.296])B(0,y,.101,d,.151,.223,ochre)
           for(let i=-1;i<=1;i++){
             const x=i*2.518
             for(let j=0;j<(s===1?2:3);j++){
                const y=1.966+3.453*j
                B(x,y,.064,1.511,2.239,.198,paint)
                P(x,y,.187,1.334,2.045,pane)
                B(x,y-1.143,.165,1.718,.143,.331,cream)
                P(x,y+.212,.212,1.391,.068,sand)
                P(x,y,.213,.057,2.051,sand)
                arch(x,y+.98,.186,.775,.346,.195,clay,9)
             }
           }
           if(s===-1){
             B(0,11.279,.052,d,.417,.427,paint)
             for(let t of S){
               B(2.822*t,12.261,.017,1.691,1.587,.137,redbrick)
               B(2.822*t,12.261,.091,1.283,1.328,.097,paint)
               P(2.822*t,12.261,.151,.953,1.027,glass)
             }
           }
         })
       }
       for(let i=0;i<bayCount;i++){
         const u=w*((i+.5)/bayCount-.5)
         for(let j=0;j<2;j++){
           B(u,1.877+j*3.311,-d*.5-.093,1.296,1.837,.145,paint)
           P(u,1.907+j*3.311,-d*.5-.172,1.083,1.613,pane,PI)
           P(u,2.026+j*3.311,-d*.5-.193,1.078,.06,cream,PI)
           B(u,.936+j*3.311,-d*.5-.214,1.488,.146,.348,stone)
         }
       }
     })
   }
   for(let [i,l,r,h] of houses)house(i,i===1051270?-88.54:-89.259,(l+r)/2,r-l,i===1051270?8.91:10.255,h,half)
   for(let [i,l,r,h] of west)house(i,-106.152,(l+r)/2,r-l,10.427,h,half)
   for(let [i,l,r,h] of cross)house(i,(l+r)/2,i<1051300?146.941:99.393,r-l,i<1051300?11.467:12.274,h,i<1051300?0:PI)
   if(!near)return
   for(let x of [-96.48,-81.976]){
     let z=151.6,y=grade(x,z)
     col(x,z,y,y+3.46,.052,gun)
     B(x,y+3.136,z,1.451,.253,.048,iron)
     image(5,x,y+3.14,z+.027,1.393,.238)
     B(x,y+2.784,z,.048,.276,1.867,iron)
     image(x< -86?7:6,x+.027,y+2.784,z,1.82,.25,half)
     if(x< -86){
       B(x,y+2.383,z,1.302,.42,.056,bronze)
       image(8,x,y+2.47,z+.031,1.28,.215)
       image(16,x,y+2.262,z+.031,1.29,.18)
     }
   }
   for(let z of [98.1,109.6,120.8,132.3,147.4])bed(-82.963,z,.66,1.36,12)
   for(let z of [114,122.41,136.23])bed(-99.442,z,.488,.889,6)
 }
 function towers(index){
   const glass170=0x436175
   function elevation(width,h,n,ct,kind,label,entry){
     const bw=width/ct,dy=(h-4.812)/(n-1)
     const sleek=kind===170,formal=kind<160,at=sleek?7.18:4.09
     B(0,at/2-.259,.033,width,.516+at,.421,formal?stone:sleek?pale:plaster)
     B(0,at,.256,width+.129,.214,.566,sand)
     B(0,.319,.262,width,.84,.283,granite)
     if(entry){
       const w=sleek?11.87:6.43
       B(0,2.139,.321,w,4.203,.391,gun)
       B(0,1.997,.568,w-.348,3.917,.127,pane)
       for(let t of S){
         B(w*.488*t,2.113,.724,.483,4.271,.711,stone)
         if(near){
           B(t*1.141,1.655,.743,.134,3.332,.149,bronze)
           B(t*.15,1.464,.815,.059,.653,.167,brass)
           B(t*.869,1.511,3.35,.081,3.082,.096,gun)
         }
       }
       B(0,3.336,2.146,min(8.8,w),.241,3.311,sleek?iron:teal)
       B(0,3.257,3.773,min(8.8,w),.416,.124,sleek?iron:teal)
       image(label,0,3.268,3.846,label===12?3.257:.926,.356)
       if(near){
         for(let i=-2;i<=2;i++)B(w*i/8,3.19,2.316,.151,.08,2.435,lit)
         B(0,1.74,.696,.087,3.358,.106,bronze)
         B(0,.107,2.242,2.073,.086,3.154,teal)
       }
     }
     for(let i=0;i<ct;i++){
       const x=bw*(i+.5)-width/2
       const wide=sleek&&abs(x)<6.4
       if(!entry||abs(x)>(sleek?7.4:4.733)){
         B(x,2.018,.31,bw*.572,2.116,.14,teal)
         P(x,2.07,.394,bw*.506,1.871,pane)
         if(near)B(x,.924,.38,bw*.661,.167,.412,stone)
       }
       const w=bw*(wide?.962:sleek?.712:formal?.584:.684)
       if(!near){
         B(x,h*.5+1.893,.112,w,h-5.172,.227,glass)
         continue
       }
       for(let j=1;j<n;j++){
         const y=4.01+(j-.5)*dy,bh=(sleek?.811:.638)*dy
         const frontage=sleek&&j===1?.21:.032
         P(x,y,.153+frontage,w+.224,bh+.204,formal?iron:wide?silver:cream)
         P(x,y,.18+frontage,w,bh,wide?glass170:rand()<.09?sky:rand()<.16?0x666b69:glass)
         if(fine&&!wide&&rand()<.32)P(x,y+.274*bh,.201+frontage,w*.97,.397*bh,rand()<.73?0xaba9a2:0x909492)
         P(x,y+.113*dy,.207+frontage,w,.061,formal?gun:silver)
         if(fine||sleek)P(x,y,.219+frontage,.068,bh,wide?silver:cream)
         if(formal&&fine)P(x,y-bh*.5-.061,.223,w+.252,.118,sand)
         if(!formal&&!sleek&&(i===0||i===ct-1)&&j>1&&j<n-1){
           B(x,y-bh*.5,.823,bw+.502,.169,1.567,pale)
           B(x,y-bh*.5+.893,1.556,bw+.455,.108,.078,cream)
           if(fine)for(let a=-6;a<=6;a++)P(x+a*bw/12,y-bh*.5+.497,1.551,.057,.8,sand)
         }
       }
     }
     for(let j=1;j<n;j++)if(sleek||!near)B(0,4.01+j*dy,.142,width,.171,.214,formal?clay:silver)
     for(let y of [h-3.983,h-.686,h-.296])B(0,y,.122,width+.074,.213,.461,formal?sand:cream)
     if(near&&formal)for(let j=0;j<width/.549;j++)B(-width/2+j*.549,h-.38,.232,.276,.426,.3,sand)
     if(near)for(let y=.942;y<at;y+=.457)P(0,y,.249,width,.018,0x958777)
   }
   function slab(x,z,w,d,h,n,kind,a=half,entry=true){
     const y=grade(x+w*.5,z)
     let mat=kind===170?pale:kind===180?plaster:kind===110?yellow:kind===130?buff:redbrick
     G(x,y,z,0,()=>{
       B(0,h*.5-1.03,0,w-.028,h+2.06,d-.04,far?(kind<160?clay:cream):mat)
       B(0,h-.086,0,w+.348,.443,d+.26,granite)
       B(0,h+.127,0,w-.821,.19,d-.946,slate)
       B(-w*.108,h+1.674,.314,w*.534,3.097,d*.454,far?rock:mat)
       if(far)return
       B(-w*.108,h+3.297,.314,w*.554,.287,d*.478,granite)
       for(let s of S){
         B(s*w*.414,h+.739,0,w*.112,1.442,d*.142,slate)
         for(let t of S)B(s*w*.414,h+1.563,t*d*.041,w*.1,.165,d*.046,rock)
       }
       let label=kind===170?11:kind===180?12:kind===110?13:kind===120?14:15
       const eastWidth=round(d/3.071)
       if(kind===170){
         B(w*.5+.027,h*.48,0,.147,h*.942,12.275,glass)
       }
       G(w*.5,0,0,half,()=>elevation(d,h,n,eastWidth,kind,label,a===half&&entry))
       for(let s of S){
         if(kind===120&&s<0||kind===130&&s>0)continue
         G(0,0,s*d*.5,s>0?0:PI,()=>elevation(w,h,n,round(w/3.061),kind,label,a===(s>0?0:PI)&&entry))
       }
     })
     if(near&&entry&&a===half)for(let s of S)for(let i=0;i<3;i++)bed(x+w*.5+1.474,z+s*(5.4+2.341*i),1.11,1.14,8)
   }
   if(index===2){
     slab(-106.375,42.79,43.449,60.473,64.6,19,170)
     slab(-103.233,-36.822,36.925,61.535,59.9,22,180)
   }else{
     slab(-97.175,195.119,26.551,21.968,49.8,16,130)
     slab(-125.034,196.174,22.643,24.442,50.7,15,120,PI)
     slab(-97.082,230.235,26.578,30.935,58.3,17,120)
     slab(-122.82,235.391,23.347,20.738,58.3,17,120,0,false)
     slab(-99.07,275.286,30.349,22.445,40.7,14,110)
     slab(-126.291,275.679,23.901,20.614,40.7,14,110,PI,false)
   }
 }
 function light(){
   G(383.55,grade(383.55,185.04),185.04,0,()=>{
     const height=17.4
     const cone=(v,h,r1,r2,t,n=8)=>{
       const geom=new T.CylinderGeometry(r2,r1,h,n)
       k.add(geom,t,M.makeTranslation(0,v+h/2,0),tau*r1,h)
     }
     cone(-.68,1.62,2.66,2.31,far?rock:stone)
     cone(.94,11.11,2.29,1.623,far?granite:stone)
     cone(12.05,.89,1.629,2.193,granite)
     cone(12.94,.27,2.24,2.24,rock)
     cone(13.21,2.121,1.479,1.479,far?glass:pane)
     cone(15.331,1.759,1.813,.226,0x62716e,12)
     col(0,0,17.078,height+.42,.111,dark)
     if(far)return
     for(let i=0;i<8;i++)G(0,0,0,i*tau/8,()=>{
       B(0,14.263,1.416,.114,2.492,.138,iron)
       for(let j of [4.33,8.671])if(i%2===0)B(0,j,j<5?1.961:1.708,.469,1.48,.184,glass)
       for(let t of [13.417,14.217])B(0,t,2.003,1.689,.068,.067,gun)
       for(let u of [-.73,-.12,.51])B(u,13.78,2.003,.053,.929,.063,gun)
     })
     if(!near)return
     G(0,0,2.04,0,()=>{
       B(0,1.88,.19,1.831,3.571,.436,stone)
       B(0,1.747,.428,1.126,2.452,.131,teal)
       arch(0,2.944,.493,.592,.582,.163,sand)
       for(let i=0;i<4;i++)B(0,.463-i*.139,.545+i*.321,1.629,.216,.351,granite)
     })
   })
 }
}
})()
