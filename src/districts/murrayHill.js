// Murray Hill Historic District, Sniffen Court and St Vartan Cathedral.
// Manhattan grid in metres. See research/murrayHill.md for sources and interpretation.
;(()=>{
const {PI,sin,cos,max,min,abs,hypot,ceil,round,floor,atan2}=Math,Q=PI/2,tau=2*PI,S=[-1,1]
const L=window.Landmarks||={},X=-83.56285855,Z=-3912.32478862,A=.06274657314
const point=(x,z)=>[X+cos(A)*x+sin(A)*z,Z-sin(A)*x+cos(A)*z]
const spot=(x,z)=>CityGeo.rotate(x-X,z-Z,-A)
const cx=555.96,cz=652.89,floorY=6.89
const flights=[[cx,699.94,0,10,.17,7.924],[543.34,683.23,-Q,9,.16,8.78]]
const pews=[-4.65,-3.73,-2.81,-1.89,-.97,-.05,.87,1.79,2.71,3.63,4.55,5.47,6.39,7.31,8.23,9.15]
function clear(x,z){
 const a=abs(x-cx),d=z-cz
 if(d< -7.422)return false
 if(d<11.81)return a<11.58&&!(a>1.082&&a<8.568&&d> -5.094&&d<9.62)
 if(d<16.69)return a<1.474
 if(x>564.881)return false
 if(x<546.55)return abs(z-683.23)<4.088
 if(z>696.4)return a<3.636
 return x>546.55&&z>669.58&&!(abs(z-694.81)<1.024&&abs(a-7.75)<.94)
}
function level(x,z){
 if(x<543.34||x>567.58||z>699.94||z<645.36||!clear(x,z))return null
 if(x<546.58&&z>669)return floorY-.16*max(0,8-floor((x-543.34)/.36))
 if(z>696.34)return floorY-.17*max(0,9-floor((699.94-z)/.36))
 return floorY
}
// BIN suffix maps to address, PLUTO storeys and rounded roof elevation above grade.
const inventory={18539:[130,5,17],
  18540:[128,4,14],
  18541:[126,4,15],
  18542:[124,5,12],
  18543:[110,4,15],
  18544:[108,4,14],
  18886:[105,5,18],
  18887:[107,5,18],
  18888:[109,4,16],
  18889:[111,4,16],
  18890:[113,4,16],
  18891:[115,4,17],
  18892:[117,5,19],
  18893:[119,4,15],
  18894:[121,4,16],
  18895:[123,5,20],
  18896:[127,4,14],
  18897:[129,4,18],
  18898:[131,5,17],
  18899:[133,5,17],
  18900:[135,4,17],
  18901:[137,4,17],
  18913:[156,4,14],
  18914:[4,2,7],
  18915:[6,3,10],
  18916:[8,3,10],
  18917:[10,3,10],
  18918:[9,3,11],
  18919:[5,3,11],
  18920:[3,2,7],
  18921:[150,2,7],
  18925:[134,5,16],
  18926:[132,5,18],
  18927:[130,4,15],
  18928:[128,5,15],
  18929:[126,4,15],
  18930:[124,4,19],
  18932:[114,5,22],
  18937:[107,5,18],
  18938:[109,5,18],
  18939:[111,5,20],
  18940:[113,4,18],
  18941:[115,4,18],
  18942:[117,4,16],
  18943:[119,5,17],
  18944:[121,4,17],
  18945:[123,4,16],
  18946:[125,4,16],
  18947:[127,5,17],
  18948:[129,5,17],
  18949:[131,6,20],
  18950:[133,5,17],
  18951:[135,6,20],
  18980:[130,5,20],
  18981:[128,5,16],
  18982:[126,5,16],
  18983:[124,5,16],
  18984:[122,4,17],
  18985:[120,4,18],
  18986:[118,4,17],
  18987:[116,5,17],
  18988:[114,5,17],
  18989:[112,5,17],
  18990:[110,5,22],
  18991:[108,6,25],
  19079:[103,5,23],
  19080:[105,5,24],
  19081:[107,4,18],
  19082:[109,4,18],
  19083:[111,4,18],
  19084:[113,4,18],
  19085:[115,5,18],
  19109:[132,4,15],
  19110:[130,4,15],
  19111:[128,4,15],
  19112:[126,3,15],
  19113:[124,4,17],
  19114:[122,5,21],
  19115:[120,3,13],
  19116:[118,3,13],
  19117:[116,3,13],
  19120:[136,6,18],
  19121:[134,4,15],
  19124:[105,10,29],
  19125:[107,5,22],
  19126:[109,4,18],
  19127:[111,4,19],
  19128:[115,4,20],
  19129:[117,4,17],
  19130:[119,5,23],
  19131:[121,5,22],
  19132:[123,4,21],
  19133:[314,5,16],
  36144:[101,46,192],
  81682:[622,3,37],
  82750:[104,4,17],
  87071:[112,4,15]}
function house(id,b){
 const [num,count,height]=inventory[+id.slice(-5)]
 const [x0,z0,x1,z1]=CityGeo.bbox(b.members[id].map(([x,z])=>spot(x,z)))
 const s=id==='1019133'?1:num%2?1:-1,x=(x0+x1)/2,z=s===1?z1:z0
 const w=x1-x0-.058,d=z1-z0,a=s===1?0:PI,h=height-(+id%5)*.076
 const p=+id%7,n=min(8,max(2,round(w/2.182))),pitch=w/n
 const door=w>9?pitch*(.5-.5*(n%2)):(p%2?-1:1)*(n-1)/2*pitch
 const elevated=w<10&&p!==2&&p!==4&&count<=5&&n>2
 return {num,count,s,x,z,w,d,a,h,p,n,pitch,door,elevated}
}
for(const [name,label,h,bins]of [
 ['vartan','St Vartan Armenian Cathedral',43,['1081682']],
 ['sniffen','Sniffen Court',14,['1018921','1018920','1018919','1018918','1018913','1018914','1018915','1018916','1018917']],
 ['murrayNorth','Murray Hill · 37th and 38th Streets',30,['1019124','1019125','1019126','1019127','1019128','1019129','1019130','1019131','1019132','1019133','1019116','1019117','1019115','1019114','1019113','1019112','1019111','1019110','1019109','1019121','1019120','1019079','1019080','1019081','1019082','1019083','1019084','1019085','1018991','1018990','1018989','1018988','1018987','1018986','1018985','1018984','1018983','1018982','1018981','1018980']],
 ['murraySouth','Murray Hill · 35th and 36th Streets',25,['1018937','1018938','1018939','1018940','1018941','1018942','1018943','1018944','1018945','1018946','1018947','1018948','1018949','1018950','1018951','1018932','1018930','1018929','1018928','1018927','1018926','1018925','1018886','1018887','1018888','1018889','1018890','1018891','1018892','1018893','1018894','1018895','1018896','1018897','1018898','1018899','1018900','1018901','1082750','1018544','1018543','1087071','1018542','1018541','1018540','1018539']],
 ['park101','101 Park Avenue',192,['1036144']]
]){
 const p=L[name]={label,bins,h,north:29,combine:true,absoluteY:true,phased:true,phaseMid:true,
   build(k,b,lod=0){k.group(X,0,Z,A,()=>draw(k,b,lod,name))}
 }
 if(name==='vartan'){
   p.ignoreBins=bins
   p.init=(k,b)=>{
     const [u,v]=spot(b.x,b.z)
     p.walk=(x,z)=>level(x+u,z+v)
     p.block=(x,z)=>{
       x+=u;z+=v
       if(x<543.32||z<640.14||x>583.82||z>699.96)return false
       return !clear(x,z)
     }
   }
 }
 if(name.startsWith('murray'))p.init=(k,b)=>{
   let [u,v]=spot(b.x,b.z)
   p.walls=[]
   for(let id of Object.keys(b.members)){
     const {s,x,z,door,elevated}=house(id,b)
     if(!elevated)continue
     p.walls.push([[-.792,0],[.792,0],[.792,2.302],[-.792,2.302]].map(([a,d])=>[x-u+s*(door+a),z-v+s*d]))
   }
 }
 if(name==='sniffen')p.init=(k,b)=>{
   const [u,v]=spot(b.x,b.z)
   p.walk=(x,z)=>{
     x+=u;z+=v
     return abs(x-250.44)<2.75&&z>=561.81&&z<591.52?k.height(...point(x,z))+.011+.076*min(1,(z-561.81)/.704):null
   }
   p.block=(x,z)=>{
     x+=u;z+=v
     const a=abs(x-250.44)
     return z>561.75&&z<591.49&&a<2.79&&(z>590.91||a>2.254||a>1.64&&(z<563.81||[567.61,579.55,588.32].some(t=>abs(t-z)<.612)))
   }
 }
}
const iron=0x222725,ink=0x12191b,cream=0xd2bfa3,warm=0xc6aa8e,brass=0xb28b45,wood=0x613922,ivory=0xe8dcca
// Tiled ashlar with individual block colour, lime seams, restrained flecks and occlusion.
function stone(k,c,id,base,w,h,cols,rows,brick=false,luster=.79){
 if(c[id])return c[id]
 // North and South may both be mid-build before either takes the
 // scene. Let either job advance these same bands, in order. If one
 // is cancelled the survivor still finishes its wall. If both leave,
 // release the unpublished page and material without touching the cache.
 const painting=c.painting||=new Map()
 function join(entry){
   entry.users++
   k.onStageCancel?.(()=>{
     if(--entry.users||painting.get(id)!==entry)return
     painting.delete(id)
     entry.material.map.dispose()
     entry.material.dispose()
   })
   k.phases(...entry.bands)
   return entry.material
 }
 if(painting.has(id))return join(painting.get(id))
 const rand=k.rng(7517+base),rgb=[base>>16,base>>8&255,base&255]
 // The first cold pattern used to block the walker for tens of ms.
 // Fill a private ImageData in scanline order. Publish once, after the
 // last band, so jumping away can never cache a half-painted wall.
 const W=384,H=384,dx=W/cols,dy=H/rows,seam=brick?19:-40
 let g,d
 const t=k.tex(W,H,q=>{g=q},true)
 t.wrapS=t.wrapT=k.T.RepeatWrapping;t.repeat.set(1/w,1/h)
 const material=new k.T.MeshStandardMaterial({map:t,roughness:luster})
 const values=new Float32Array(cols*rows)
 for(let i=0;i<values.length;i++)values[i]=rand()*(brick?37:13)-(brick?22:8)
 const jobs=[]
 if(!c.noise)jobs.push(function flecks(){
   if(c.noise)return
   const noise=new Float32Array(16381)
   for(let i=0;i<noise.length;i++)noise[i]=(rand()+rand()-1)*17+(rand()<.008?-29:0)
   c.noise=noise
 })
 function band(y){return y<64?16:80}
 for(let y0=0;y0<H;y0+=band(y0))jobs.push(function masonry(){
   if(!d)d=g.createImageData(W,H)
   const r=d.data,noise=c.noise,y1=min(H,y0+band(y0))
   for(let y=y0,j=y0*W*4;y<y1;y++){
     const row=floor(y/dy),v=y-row*dy,offset=(row%2)*dx/2
     const shadow=v<1.012?seam:v<2.08?14:dy-v<1.35?-12:0
     for(let x=0;x<W;x++,j+=4){
       const col=floor((x+offset)/dx),u=x+offset-col*dx
       const a=values[row*cols+col%cols]+noise[(j>>2)%16381]+(u<.973?seam:shadow)
       r[j]=rgb[0]+a;r[j+1]=rgb[1]+a;r[j+2]=rgb[2]+a;r[j+3]=255
     }
   }
   if(y1===H){
     g.putImageData(d,0,0)
     painting.delete(id)
     c[id]=material
   }
 })
 let next=0
 const bands=jobs.map((draw,i)=>function stoneBand(){
   if(next===i){draw();next++}
 })
 const entry={material,bands,users:0}
 painting.set(id,entry)
 return join(entry)
}
function stamp(k,c,key,w,h,fn,extra={}){
 return c[key]||=new k.T.MeshBasicMaterial({map:k.tex(w,h,fn),...extra})
}
function draw(k,b,lod,name){
 const {T,box:B,plane:P,rod:R,group:G,sphere:E}=k,near=!lod,far=lod===2,c=k.shared.murrayMaterials||={}
 const grade=(x,z)=>k.height(...point(x,z)),r=k.rng(32145)
 const sphere=(x,y,z,r,m)=>E(x,y,z,r,r,r,m)
 const glow=c.glow||=new T.MeshBasicMaterial({color:0xffdc97})
 const gilded=far?0xd49b38:c.gold||=new T.MeshStandardMaterial({color:0xe1ac49,roughness:.347,metalness:.61,emissive:0x3f2607})
 const shade=(x,y,z,w,d,ry=0)=>P(x,y,z,w,d,c.ao||=stamp(k,c,'shade',96,96,(g,w)=>{
   let v=g.createRadialGradient(48,48,0,48,48,48)
   v.addColorStop(0,'rgba(16,7,2,.65)');v.addColorStop(.68,'rgba(16,7,2,.28)');v.addColorStop(1,'rgba(16,7,2,0)')
   g.fillStyle=v;g.fillRect(0,0,w,w)
 },{transparent:true,depthWrite:false}),ry,-Q)
 function title(x,y,z,w,h,text,color='#eac686',bg='#251e1d',a=0){
   P(x,y,z,w,h,stamp(k,c,text,512,80,(g,W,H)=>{
     g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=color;g.textAlign='center';g.font='bold 43px Georgia';g.fillText(text,256,55,489)
   }),a)
 }
 function arch(x,y,z,rx,ry,w,d,m,n=18){
   for(let i=0;i<n;i++){
     const a=PI*i/n,q=PI*(i+1)/n,u=cos(a)*rx,v=sin(a)*ry,X=cos(q)*rx,Z=sin(q)*ry
     B(x+(u+X)/2,y+(v+Z)/2,z,hypot(u-X,v-Z)+w*1.16/n,w,d,m,0,0,atan2(Z-v,X-u))
   }
 }
 function shape(g,m,x,y,z,ry=0){
   k.add(g,m,new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
 }
 function ring(x,y,z,d,t,m,n=24){
   const g=new T.TorusGeometry(d,t,6,n).rotateX(Q)
   shape(g,m,x,y,z)
 }
 function metalCross(x,y,z,s,m){
   B(x,y,z,.107*s,1.96*s,.154*s,m)
   B(x,y+.219*s,z,1.217*s,.112*s,.143*s,m)
   for(const u of S)for(const a of S){
     B(x+a*.618*s,y+(.219+.088*u)*s,z,.201*s,.062*s,.114*s,m,0,0,u*a*.52)
     B(x+.085*a*s,y+.938*s*u,z,.061*s,.195*s,.135*s,m,0,0,-u*a*.54)
   }
 }
 if(name==='vartan'){
   const stoneWall=far?0xc4b396:stone(k,c,'vwall',0xcbbb9f,4.31,3.144,4,6)
   const granite=far?0x93887e:stone(k,c,'vbase',0x9e9187,3.04,2.28,4,3,false,.47)
   const amber=0xa57b50,y=floorY
   function windowPane(u,t,z,w,h,m){
     B(u,t,z,w+.229,h+.213,.184,ink)
     P(u,t,z+.105,w,h,m)
     for(let s of S)B(u+s*(w/2+.1),t,z+.102,.115,h+.09,.123,cream)
     arch(u,t+h/2,z+.104,w/2+.098,w/2+.08,.121,.177,cream,12)
     B(u,t+h/2+w*.18,z+.023,w*.682,w*.379,.114,ink)
     B(u,t+(h+w*.32)/2,z+.126,.069,h+w*.32,.091,brass)
     for(let j=-2;j<=2;j++)B(u,t+h*j/5,z+.133,w,.063,.068,iron)
   }
   k.phases(wing,landing,function cathedral(){
     G(cx,y,cz,0,()=>k.phases(nave,roof,interior))
   })
   function wing(){
     // Diocesan wing along the east boundary and smaller north return.
     B(574.58,12.01,684.194,18.44,16.244,31.407,stoneWall)
     B(576.168,12.04,654.37,15.206,16.215,28.193,stoneWall)
     B(566.397,12.024,667.04,4.118,15.989,3.174,stoneWall)
     B(575.628,20.523,669.08,10.04,2.912,16.391,0x826e5a)
     for(const [x,z,a,w,n] of [[565.35,684.22,-Q,31.232,13],[574.602,699.913,0,18.216,8],[576.16,640.259,PI,15.08,6],[583.823,670.154,Q,59.338,24]]){
       if(far)continue
       G(x,y,z,a,()=>{
         B(0,1.301,.011,w,5.54,.194,granite)
         B(0,12.832,.16,w,.452,.443,cream)
         for(let i=0;i<n;i++){
           const u=(i-(n-1)/2)*w/n
           for(let j=0;j<3;j++){
             const h=5.631+2.931*j
             P(u,h,.077,1.52,2.17,0x2f3434)
             if(near){
               B(u,h,.093,.075,2.19,.095,iron)
               B(u,h-1.017,.123,1.615,.132,.188,ivory)
             }
           }
           B(u,1.542,.149,1.601,3.167,.122,ink)
           if(near)for(let s of S)B(u+s*.389,1.785,.22,.714,2.491,.05,0x484842)
         }
         if(near&&a===-Q)title(0,3.501,.169,8.815,.742,'DIOCESE OF THE ARMENIAN CHURCH')
       })
     }
   }
   function landing(){
     // Shared landing, two recessed flights whose rise compensates site slope.
     B(555.951,y-1.258,681.012,18.796,2.516,30.705,granite)
     B(544.952,y-1.002,672.207,3.214,1.977,13.024,granite)
     B(544.946,y-1.015,693.751,3.196,2.003,12.344,granite)
     for(let s of S)B(cx+s*7.421,y-1.013,698.16,6.931,2.007,3.61,granite)
     if(!far)for(const [x,z,a,N,rise,w] of flights)G(x,y,z,a,()=>{
       for(let j=0;j<N;j++){
         let h=-rise*(N-1-j)
         B(0,h-.226,-.18-.36*j,w,.452,.369,granite)
         if(near)B(0,h-.027,-.034-.36*j,w-.02,.044,.083,cream)
       }
       for(let s of S){
         B(s*w*.5,-.47,-.18*N,.398,1.961,.36*N,granite)
         B(s*w*.5,.53,-.18*N,.454,.093,.36*N+.073,cream)
         if(near){
           R(s*(w*.5-.295),.894,-.36*N,s*(w*.5-.295),.894-N*rise,0,.052,iron)
           for(let j=0;j<N;j+=3)R(s*(w*.5-.295),-j*rise,.18+.36*(j-N),s*(w*.5-.295),.934-j*rise,.18+.36*(j-N),.043,iron)
         }
       }
     })
     if(near)for(const s of S){
       const x=cx+s*7.75
       B(x,y+.312,694.81,1.164,.641,1.17,granite)
       R(x,y+.53,694.81,x,y+9.589,694.81,.067,iron,12)
       sphere(x,y+9.639,694.81,.114,gilded)
       const key=s<0?'us':'am'
       if(!c[key]){
         const map=k.tex(384,208,(g,w,h)=>{
           if(s<0){
             for(let j=0;j<13;j++){
               g.fillStyle=j%2?'#f6ead5':'#a32632';g.fillRect(0,16*j,w,16)
             }
             g.fillStyle='#23304e';g.fillRect(0,0,152,112)
             for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
               g.fillStyle='#ffedd8';g.beginPath();g.arc(14+12*(i%2)+24*j,9+11.72*i,3,0,tau);g.fill()
             }
           }else for(let j=0;j<3;j++){
             g.fillStyle=['#ad1c2a','#203b8c','#eb9215'][j];g.fillRect(0,h*j/3,w,h/3+1)
           }
         })
         c[key]=new T.MeshStandardMaterial({map,roughness:.871,side:T.DoubleSide})
       }
       const flag=new T.PlaneGeometry(2.8,1.52,28,10)
       const p=flag.attributes.position
       for(let i=0;i<p.count;i++){
         const u=p.getX(i)/2.8+.5,v=p.getY(i)
         p.setXYZ(i,2.68*u,v-.384*u+.11*u*sin(9*u+v),u*.33*sin(u*12+v)+.071*sin(u*17))
       }
       flag.computeVertexNormals()
       shape(flag,c[key],x,y+8.601,694.81)
     }
     if(near){
       for(let j=0;j<2;j++){
         const x=547.713+j*15.739
         B(x,y+.534,668.092,2.214,1.147,2.753,granite)
         B(x,y+1.123,668.092,2.245,.136,2.805,cream)
         for(let q=0;q<27;q++)E(x+(r()-.5)*1.74,y+1.196+r()*.273,668.092+(r()-.5)*2.455,.294,.25+r()*.448,.281,[0x464722,0x6c7b43,0x3e521f][q%3])
       }
       for(let u of S)for(let n=0;n<2;n++)B(cx+u*(3.522+.177*n),y+.013,683.022,.063,.013,26.438,n?0x756858:0xd6cdaf)
       for(let j=0;j<3;j++)B(555.87,y+.015,679.788+j*7.467,6.941,.012,.073,0x736051)
     }
   }
   function nave(){
     // Main stone enclosure and stepped projections. Portal clear width 3.23m.
     const half=12.6
     B(0,-1.073,1.938,25.14,2.146,29.317,granite)
     for(let j=0;j<4;j++)G(0,0,0,j*Q,()=>{
       if(j||!near)B(0,7.214,12.335,25.16,14.803,.548,stoneWall)
       else{
         for(let s of S)B(s*7.11,7.22,12.336,10.948,14.806,.552,stoneWall)
         B(0,9.91,12.336,3.313,9.425,.552,stoneWall)
       }
       B(0,14.561,12.487,25.24,.452,.688,cream)
       B(0,14.194,12.631,24.93,.147,.219,amber)
       if(!j||j===2){
         let w=6.912,d=j?-.103:3.978
         for(let s of S)B(s*4.297,2.455,12.405+d/2,5.294,5.613,abs(d)+.612,granite)
         B(0,11.811,12.38+d/2,13.842,13.266,abs(d)+.613,stoneWall)
         const gable=new T.Shape([[-4.34,18.31],[4.34,18.31],[0,20.22]].map(([x,y])=>new T.Vector2(x,y)))
         shape(new T.ExtrudeGeometry(gable,{depth:4.592,bevelEnabled:false}),warm,0,0,8.071+d)
         for(let s of S)B(s*3.422,18.353,12.372+d/2,7.761,.44,abs(d)+.637,cream,0,0,-s*.437)
         if(!far){
           const z=12.719+d
           for(let s of S){
             B(s*1.764,2.559,z,.255,5.225,.222,brass)
             B(s*3.06,2.563,z+.094,.513,5.246,.374,cream)
             windowPane(s*5.245,10.331,z,1.215,8.584,0x433e37)
             B(s*2.197,2.426,z+.129,.663,4.812,.241,0x482915)
             if(near)for(let n=0;n<6;n++)B(s*2.194,.511+.763*n,z+.271,.553,.68,.075,gilded)
           }
           B(0,5.286,z+.08,6.288,.246,.623,cream)
           B(0,8.481,z+.019,6.163,5.872,.27,warm)
           B(0,8.481,z+.163,5.712,5.454,.073,0xa38364)
           metalCross(0,8.204,z+.255,2.286,cream)
           metalCross(0,15.656,z+.177,2.861,warm)
           if(near){
             title(0,4.996,z+.217,5.851,.409,'ST VARTAN  •  ARMENIAN CATHEDRAL')
             for(const s of S){
               B(s*1.505,2.391,z-.911,.212,4.802,2.141,0x462719)
               for(let q=0;q<5;q++){
                 B(s*1.387,.481+q*.935,z-.904,.054,.835,1.78,brass)
                 B(s*1.342,.481+q*.935,z-.904,.037,.743,1.67,0x462a13)
               }
               R(s*1.206,1.079,z-1.638,s*1.206,1.668,z-1.638,.049,gilded)
               for(let n=0;n<6;n++)for(let t=0;t<3;t++)B(s*(1.418+.455*t),6.446+n*.775,z+.255,.217,.43,.098,cream,0,0,.782)
             }
           }
         }
       }
       if(!far&&j%2)for(let i=-1;i<=1;i++)windowPane(i*4.98,7.649,12.683,1.771,10.347,0x282829)
     })
   }
   function roof(){
     // Four quarter roofs frame the eight-windowed drum with an actual opening.
     for(let s of S){
       B(s*9.733,14.673,0,5.734,.752,24.998,stoneWall)
       B(0,14.674,s*9.765,13.774,.731,5.785,stoneWall)
       B(0,16.158,s*9.765,13.797,3.164,5.78,stoneWall)
       B(s*9.721,16.162,0,5.77,3.148,13.913,stoneWall)
       for(let a of S)B(s*3.467,18.337,a*9.779,7.667,.619,5.736,stoneWall,0,0,-s*.437)
     }
     // Paired pitched strips terminate at the drum. The interior dome is separate.
     const drum=near?32:16
     // Close all four spandrels between the square support and circular drum.
     shape(new T.RingGeometry(6.754,9.922,drum).rotateX(Q),warm,0,17.417,0)
     shape(new T.RingGeometry(6.785,9.923,drum).rotateX(-Q),cream,0,17.443,0)
     shape(new T.CylinderGeometry(7.69,7.69,10.527,drum,1,true),stoneWall,0,21.647,0)
     for(let j=0;j<8&&!far;j++)G(0,0,0,j*PI/4,()=>{
       windowPane(0,23.263,7.713,1.307,4.104,0x252224)
     })
     shape(new T.CylinderGeometry(8.087,8.087,.645,drum,1,true),cream,0,26.905,0)
     shape(new T.ConeGeometry(8.422,11.794,drum,1,true),gilded,0,33.083,0)
     if(!far)for(let j=0;j<32;j++)R(8.418*cos(j*PI/16),27.229,8.418*sin(j*PI/16),0,39.01,0,.034,brass,5)
     metalCross(0,39.928,0,1.177,gilded)
   }
   function interior(){
     if(!near)return
     const marble=stone(k,c,'slab',0xbda68b,2.811,2.798,5,5,false,.28)
     const rose=stone(k,c,'rose',0xb9947a,3.74,2.972,4,6)
     const inlay=0x683e2c,oak=0x6d3920
     const vault=c.vault||=new T.MeshStandardMaterial({color:0xa8846e,side:T.BackSide,roughness:.726})
     const cobalt=c.blue||=new T.MeshBasicMaterial({color:0x203345,side:T.BackSide})
     const pane=stamp(k,c,'glass',192,768,(g,w,h)=>{
       const pal=['#e3b46f','#395e76','#4675ad','#76a2ae','#b5553c','#758c72','#192c53','#d18857','#dbd3b7']
       g.fillStyle='#151623';g.fillRect(0,0,w,h)
       const rand=k.rng(8524)
       for(let i=0;i<10;i++)for(let j=0;j<34;j++){
         const a=(i+.5*(j%2))*19,b=j*23
         g.fillStyle=pal[floor(rand()*pal.length)]
         g.beginPath();g.moveTo(a-10,b);g.lineTo(a+6,b);g.lineTo(a+9,b+8);g.lineTo(a+2,b+21);g.lineTo(a-12,b+16);g.fill()
       }
       for(let i=0;i<4;i++){
         let y=81+i*201
         g.strokeStyle='#331e16';g.lineWidth=15;g.beginPath();g.arc(96,y,66,0,tau);g.stroke()
         g.strokeStyle='#f5d797';g.lineWidth=7;g.stroke()
         g.fillStyle='rgba(23,22,65,.76)';g.fill()
         for(let t=0;t<11;t++){
           g.fillStyle=t?'#e7ca83':'#bb632b';g.beginPath();g.arc(96+sin(t*tau/11)*42,y+cos(t*tau/11)*42,7,0,tau);g.fill()
         }
         g.fillStyle='#f9dea8';g.fillRect(91,y-36,10,71);g.fillRect(71,y-19,50,10)
       }
     })
     const carpet=stamp(k,c,'carpet',256,256,(g,w,h)=>{
       g.fillStyle='#6b231e';g.fillRect(0,0,w,h)
       for(let s of S)for(let j=0;j<8;j++){
         const x=128+s*111
         g.fillStyle='#c2a172';g.fillRect(x-13,0,2,h);g.fillRect(x+11,0,2,h)
         g.save();g.translate(x,j*32+16);g.rotate(PI/4)
         g.fillStyle='#d6be82';g.fillRect(-7,-7,14,14)
         g.fillStyle='#412b24';g.fillRect(-4,-4,8,8);g.restore()
       }
       for(let i=0;i<43;i++)for(let j=0;j<43;j++){
         g.fillStyle='rgba(255,219,131,.072)';g.fillRect(6*i,j*6,3,3)
       }
     })
     carpet.map.wrapS=carpet.map.wrapT=T.RepeatWrapping;carpet.map.repeat.set(1/1.831,1/1.829)
     k.phases(dome,ribs,aisles,seating,sanctuary,lights)
     function dome(){
       P(0,.015,0,24.081,24.231,marble,0,-Q)
       P(0,.032,3.905,1.831,23.271,carpet,0,-Q)
       shape(new T.CylinderGeometry(6.86,6.86,9.292,64,1,true),vault,0,20.34,0)
       shape(new T.SphereGeometry(1,48,22,0,tau,0,Q).scale(6.862,8.229,6.862),cobalt,0,24.074,0)
       for(let i=0;i<8;i++)G(0,0,0,PI*i/4,()=>{
         windowPane(0,21.127,-6.601,1.693,4.112,pane)
         for(let s of S){
           const q=s*.192
           R(6.674*sin(q),17.283,-6.674*cos(q),6.674*sin(q),23.95,-6.674*cos(q),.082,brass)
         }
       })
     }
     function ribs(){
       for(const [h,w,a]of [[17.27,6.797,.239],[17.793,6.765,.063],[24.088,6.719,.151],[24.435,6.731,.061],[31.261,3.204,.072],[31.945,1.859,.083]])ring(0,h,0,w,a,gilded,48)
       for(let i=0;i<24;i++)G(0,0,0,tau*i/24,()=>{
         let v=0
         for(let j=0;j<12;j++){
           let u=(j+1)*1.298/12
           R(0,24.074+8.096*sin(v),6.697*cos(v),0,24.074+8.096*sin(u),6.697*cos(u),.039,brass,5)
           if(j===2||j===5||j===8)sphere(0,24.074+8.067*sin(u),6.574*cos(u),.085,gilded)
           v=u
         }
       })
       P(0,31.868,0,2.44,2.44,stamp(k,c,'glyph',128,128,(g,w,h)=>{
         g.fillStyle='#2a3349';g.fillRect(0,0,w,h);g.fillStyle='#ebc587';g.textAlign='center';g.font='bold 105px serif';g.fillText('Է',64,100)
       }),0,Q)
     }
     function aisles(){
       // Two adjoining pairs of arch ribs cross clear of the central aisle.
       for(let j=0;j<4;j++)G(0,0,0,Q*j,()=>{
         for(let s of S)B(s*11.525,3.123,6.728,.985,6.27,.835,rose)
         arch(0,6.18,6.726,11.524,10.898,1.016,.851,rose,36)
         arch(0,6.18,6.201,11.358,10.734,.173,.218,warm,36)
         for(let s of S)B(s*11.349,3.127,6.201,.172,6.288,.213,warm)
         if(j===2||!j)for(let i=-1;i<=1;i++){
           if(j&&!i)continue
           G(i*5.264,0,-12.003,0,()=>windowPane(0,7.13,0,1.723,9.751,pane))
         }
         if(j%2)for(let i=-1;i<=1;i++)windowPane(i*4.624,7.201,-12.004,1.98,9.824,pane)
         B(6.844,15.721,6.844,2.994,1.764,2.984,rose)
       })
     }
     function seating(){
       for(let s of S){
         for(const z of pews){
           const x=4.79*s
           B(x,.482,z,7.081,.127,.447,wood)
           B(x,.731,z+.196,7.141,.493,.117,oak,0,.174)
           B(x,.984,z+.24,7.192,.073,.132,inlay)
           B(x,.563,z-.033,6.889,.059,.369,0x711e1a)
           for(let j=-2;j<=2;j++){
             let u=x+j*1.731
             B(u,.419,z,.108,.842,.494,wood)
             B(u,.868,z,.137,.076,.556,oak)
             if(abs(j)===2)B(u+Math.sign(j)*.062,.441,z,.037,.475,.288,inlay)
           }
           shade(x,.026,z,9.548,1.442)
         }
       }
       // Glazing glow and broken stained light on the unobstructed aisle.
       const colour=c.colour||=new T.MeshBasicMaterial({map:pane.map,transparent:true,opacity:.134,depthWrite:false,blending:T.AdditiveBlending})
       for(let s of S)for(let j=-1;j<=1;j++){
         const x=s*10.386,z=j*4.148+.657
         shade(s*11.683,.036,z,3.817,8.031)
         P(x,.041,z,1.396,3.623,colour,-s*.168,-Q)
       }
       for(let s of S)for(let j=0;j<5;j++){
         const x=8.846*s,z=2.067*j-4.582
         P(x,.027,z,.032,2.067,0x664931,0,-Q)
       }
     }
     function sanctuary(){
       // Processional sanctuary steps and smaller side altars.
       for(let i=0;i<5;i++)B(0,.107+i*.182,-9.848-i*.199,17.37-i*.492,.187,4.673-i*.401,marble)
       B(0,6.721,-11.821,10.762,11.563,.277,0x472519)
       for(let s of S){
         for(let j=0;j<13;j++){
           let x=s*(2.451+.234*j)
           B(x,5.389,-11.336+.066*sin(j*2),.321,8.958,.299,j%2?0x672024:0x862f2a)
         }
         for(let i=0;i<2;i++){
           let x=(5.863+i*.731)*s
           R(x,.873,-10.722,x,7.517,-10.722,.311,rose,12)
           B(x,7.318,-10.723,.834,.621,.854,cream)
         }
       }
       for(let x of [-7.733,0,7.733]){
         const size=x?.536:1,z=x?-10.986:-10.271
         B(x,.864+size*.66,z,4.763*size,1.432*size,1.361*size,ivory)
         B(x,.941+size*1.457,z,5.074*size,.167,1.668*size,gilded)
         B(x,.961+size*.536,z+.714*size,4.495*size,.943*size,.067,0x72221b)
         for(let s of S)for(let j=0;j<4;j++){
           let u=x+s*(1.227+.283*j)*size,h=1.188+(2.203+.155*j)*size
           R(u,.988+size*1.461,z,u,h,z,.053,gilded)
           R(u,h,z,u,h+.328,z,.061,cream)
           E(u,h+.391,z,.039,.095,.039,glow)
         }
         arch(x,.918+4.728*size,z-.767,2.395*size,2.875*size,.197,.251,gilded,26)
         metalCross(x,.918+4.613*size,z-.526,1.631*size,gilded)
       }
     }
     function lights(){
       for(const [x,z,h,radius] of [[0,0,10.872,2.183],[-5.112,-5.293,6.027,.912],[5.112,-5.293,6.027,.912],[-5.112,5.293,6.027,.912],[5.112,5.293,6.027,.912]]){
         R(x,h,z,x,x?16.62:32,z,.039,brass)
         ring(x,h,z,radius,.068,gilded,32)
         ring(x,h-.253,z,radius*.934,.059,gilded,32)
         let n=x?12:28
         for(let j=0;j<n;j++){
           let q=tau*j/n,u=x+radius*cos(q),v=z+radius*sin(q)
           R(u,h-.281,v,u,h+.219,v,.039,brass,5)
           E(u,h+.241,v,.089,.173,.089,glow)
           if(j%4===0)R(x,h+radius*1.176,z,u,h,v,.026,gilded,5)
         }
       }
     }
   }
   return
 }
 if(name==='sniffen'||name.startsWith('murray')){
   const red=far?0x824438:stone(k,c,'burnt',0x814a3c,2.382,2.216,11,27,true)
   const milk=far?0xc2b498:stone(k,c,'wash',0xc3b094,2.325,2.138,10,26,true)
   const cocoa=far?0x6c4131:stone(k,c,'umber',0x755046,3.455,3.762,5,9)
   const ash=far?0x937764:stone(k,c,'clay',0x947967,3.441,3.987,5,9)
   const grey=far?0x6c7372:stone(k,c,'slate',0x686c65,2.39,2.46,11,28,true)
   function sash(i){
     let key='sash'+(i%9)
     if(!c[key]){
       const t=k.tex(128,224,(g,w,h)=>{
         let v=g.createLinearGradient(0,0,0,h)
         v.addColorStop(0,'#6f8387');v.addColorStop(.53,'#374345');v.addColorStop(1,'#1e2124')
         g.fillStyle=v;g.fillRect(0,0,w,h)
         g.fillStyle='rgba(7,7,8,.32)';g.fillRect(10,28,79,h)
         if(i%3){
           let a=i%3===1?79:119
           g.fillStyle=i%4?'#938c7a':'#5f5a4b';g.fillRect(0,0,w,a)
           for(let n=0;n<a;n+=5){
             g.fillStyle='rgba(34,23,21,.16)';g.fillRect(0,n,w,1.5)
           }
         }else{
           for(let a=0;a<36;a++)for(let x of [a,w-a]){
             g.fillStyle='rgba(220,195,174,'+(.14+.16*cos(a*.62))+')'
             g.fillRect(x,0,1,h)
           }
         }
         g.fillStyle='rgba(19,17,18,.37)';g.fillRect(0,0,w,14);g.fillRect(0,0,10,h)
         g.strokeStyle='#231f1e';g.lineWidth=16;g.strokeRect(3,3,w-6,h-6)
         g.strokeStyle=i%2?'#50473b':'#a89f8e';g.lineWidth=7;g.strokeRect(7,6,w-14,h-12)
         g.fillStyle=g.strokeStyle;g.fillRect(6,106,116,7)
         if(i%4){
           for(let u=1;u<3;u++)g.fillRect(u*42,9,2,205)
           for(let j=1;j<6;j++)g.fillRect(10,10+j*34,108,2)
         }
       })
       c[key]=new T.MeshStandardMaterial({map:t,roughness:.278,metalness:.156,emissive:0x0d0b08})
     }
     return c[key]
   }
   if(name==='sniffen'){
     const cobble=far?0x635a52:stone(k,c,'cobble',0x716a5d,2.15,2.034,10,15,false,.687)
     // Thin, tessellated coping follows the downhill pitch including crossfall.
     const xs=[247.59,247.981,248.205,250.317,250.579,252.681,252.956,253.319]
     const vs=[],uv=[],idx=[]
     for(let i=0;i<=42;i++)for(let j=0;j<xs.length;j++){
       let x=xs[j],z=561.81+i*.704,a=vs.length/3
       vs.push(x,grade(x,z)+(j===1||j===6?.147:i===0?.014:.091),z)
       uv.push(x,z)
       if(i&&j)idx.push(a-9,a-1,a,a-9,a,a-8)
     }
     const lane=new T.BufferGeometry()
     lane.setAttribute('position',new T.Float32BufferAttribute(vs,3))
     lane.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     lane.setIndex(idx);lane.computeVertexNormals();k.add(lane,cobble)
     const facade=(x,z,a,w,ht,m,i)=>{
       let y=grade(x,z)
       G(x,y,z,a,()=>{
         const d=.117+(i%2)*.021
         B(0,ht-.426,d,w,.328,.253,cream)
         if(far)return
         B(0,ht-.161,d,w+.04,.174,.381,iron)
         B(0,.217,d,w,.773,.241,ash)
         if(near)for(let j=-6;j<=6;j++)B(j*w/13,ht-.723,.159,.166,.278,.186,cream)
         let u=i%2?-.561:.561
         const f=i%3?wood:0x32423b
         B(u,2.54,.175,3.047,4.353,.16,ink)
         for(let s of S){
           B(u+s*1.634,2.493,.233,.185,4.389,.255,m)
           B(u+s*.746,1.66,.269,1.434,2.527,.138,f)
           P(u+s*.737,3.799,.281,1.365,1.659,sash(i+2))
           if(near){
             B(u+s*1.629,4.567,.319,.369,.221,.288,cream)
             for(let j=0;j<3;j++){
               B(u+s*.739,.861+j*.807,.353,1.254,.711,.043,ink)
               B(u+s*.739,.861+j*.807,.381,1.142,.629,.055,j<2?f:0x45413a)
             }
             R(u+s*.171,1.109,.495,u+s*.171,1.758,.495,.047,brass)
           }
         }
         P(u,4.975,.192,2.433,.861,0x302e26)
         P(u,5.593,.192,1.312,.495,0x302e26)
         arch(u,4.644,.244,1.653,1.425,.259,.31,m,near?18:8)
         if(near){
           B(u,6.101,.374,.371,.481,.286,cream)
           for(let j=1;j<=8;j++)R(u,4.647,.285,u+1.52*cos(j*PI/9),4.647+1.297*sin(j*PI/9),.285,.022,iron,5)
         }
         let side=u>0?-1:1
         B(side*1.895,1.586,.206,1.409,2.575,.219,ink)
         B(side*1.895,1.551,.331,1.137,2.432,.091,f)
         B(side*1.895,2.923,.249,1.533,.231,.361,cream)
         P(side*1.895,2.079,.388,.815,.954,sash(i))
         if(near){
           sphere(side*2.281,1.361,.437,.061,brass)
           B(side*1.887,.191,.512,1.514,.296,.658,ash)
           const q=side*2.051
           B(q,3.558,.303,.381,.542,.435,iron)
           P(q,3.531,.53,.208,.331,glow)
           B(q,3.861,.334,.493,.098,.498,iron)
           if(i===6)title(side*1.45,4.197,.193,2.117,.352,'AMATEUR COMEDY CLUB')
         }
         for(let j=7.839;j<ht-.813;j+=2.837)for(let b=-1;b<=1;b++){
           P(b*1.687,j,.111,1.013,1.736,sash(i+b+2))
           B(b*1.687,j-.871,.171,1.203,.149,.321,cream)
         }
       })
     }
     k.phases(...S.map(s=>function coachHouses(){side(s)}),relief)
     function side(s){
       let x=250.44+2.691*s
       for(let j=0;j<5;j++){
         const i=j+(s>0?5:0),z=561.758+(j+.5)*5.931
         const m=[red,milk,grey,red,red,red,red,grey,milk,red][i]
         const h=[7.21,7.18,10.831,10.68,10.67,13.722,7.061,9.971,10.012,9.927][i]
         const y=grade(x,z),depth=12.648
         B(x+s*depth/2,y+(h-1.285)/2,z,depth,h+1.285,5.937,m)
         B(x+s*depth/2,y+h-.035,z,depth-.05,.231,5.834,iron)
         facade(x,z,-s*Q,5.917,h,m,i+1)
         if(!j){
           facade(x+s*2.94,561.744,PI,5.883,h,m,i+1)
           facade(x+s*9.261,561.743,PI,6.555,h,m,i+2)
         }
       }
       if(!near)return
       const g=grade(x,561.85)
       G(250.44+s*2.177,g,561.946,0,()=>{
         B(0,1.358,0,.411,2.844,.416,ash)
         B(0,2.886,0,.515,.226,.521,cream)
         sphere(0,3.109,0,.157,iron)
         for(let j=0;j<13;j++)R(0,.187,.187+j*.142,0,2.061+.171*cos(j*PI/6),.187+j*.142,.025,iron)
         for(let y of [.292,1.783,1.899])B(0,y,1.04,.071,.071,1.962,iron)
       })
       for(let z of [567.61,579.55,588.32]){
         const q=x-.66*s,H=grade(q,z)
         R(q,H+.043,z,q,H+.59,z,.264,0x804d32,9)
         R(q,H+.478,z,q,H+.564,z,.312,0xb7714c,9)
         R(q,H+.371,z,q,H+1.668,z,.043,wood,7)
         for(let i=0;i<15;i++)E(q+(r()-.5)*.483,H+1.402+r()*.883,z+(r()-.5)*.582,.241,.291,.216,[0x394626,0x4a5425,0x65692f][i%3])
       }
     }
     function relief(){
       let g=grade(250.44,591.333)
       B(250.44,g+4.381,591.327,5.628,10.495,.341,red)
       if(near){
         B(250.44,g+3.188,591.121,4.74,2.284,.091,cream)
         for(let s of S)G(250.44+s*1.164,g+3.072,591.052,0,()=>{
           // Original low-relief paired equestrian motifs.
           E(0,0,0,.527,.256,.087,ash)
           E(s*.48,.351,0,.123,.372,.061,ash)
           E(s*.584,.581,0,.192,.136,.071,ash)
           for(let j=0;j<6;j++)R(-s*.081,.134,0,-s*(.383+.098*j),.922-.081*j,0,.066,ash,6)
           for(let j=0;j<4;j++)R(-.286+.183*j,-.087,0,-.681+.391*j,-.61,0,.049,ash,6)
         })
         title(250.44,g+1.844,591.124,2.611,.428,'SNIFFEN COURT','#ddc69c','#253331',PI)
       }
     }
     return
   }
   k.phases(...Object.keys(b.members).map(id=>function townhouse(){frontage(id)}))
   function frontage(id){
     const {num,count,s,x,z,w,d,a,h,p,n,pitch,door,elevated}=house(id,b)
     const roof=+id>=1019128&&+id<=1019132||+id>=1018925&&+id<=1018930||+id>=1018981&&+id<=1018983
     const special=+id===1018542||+id===1018895||+id===1019079
     const m=special?milk:[red,ash,cocoa,red,cocoa,ash,red][p],trim=special||m===red?cream:p%2?0x815e46:0x614839
     const lower=grade(x+s*door,z)
     G(x,lower,z,a,()=>{
       B(0,(h-1.609)/2,-d/2,w,h+1.609,d,m)
       B(0,h-.047,-d/2,w+.015,.197,d+.014,iron)
       if(far)return
       const step=elevated?1.249:.149
       const bay=(h-.844-step)/count
       B(0,h-.39,.183,w+.014,.57,.383,trim)
       B(0,1.211,.047,w,4.145,.101,special?cream:m===red?ash:m)
       B(0,3.312,.125,w,.17,.311,trim)
       if(roof)B(0,h-bay/2-.28,.137,w-.013,bay-.43,.241,iron)
       if(near){
         for(let j=0;j<n*3;j++)B((.5-(j+.5)/(n*3))*w,h-.753,.215,.186,.323,.255,trim)
         B(0,h-.052,.208,w,.145,.562,iron)
         B(0,h-1.007,.094,w,.107,.219,trim)
         B(0,.139,.121,w,.514,.268,trim)
         B(w/2-.094,h/2,.181,.097,h,.108,iron)
         if(p%3===0)B(w/2-.537,h+.527,-d*.63,.762,1.712,1.02,red)
       }
       for(let i=0;i<n;i++){
         let u=(i-(n-1)*.5)*pitch
         for(let j=0;j<count;j++){
           const top=roof&&j===count-1
           const y=step+(j+.527)*bay,v=top?.331:j?.049:.141,l=min(1.39,pitch*.591),q=bay*(top?.527:j?.568:.637)
           if(j===0&&abs(u-door)<.1)continue
           P(u,y,v,l,q,near?sash((+id+i*2+j*5)%9):ink)
           if(!near)continue
           B(u,y-q/2-.062,v+.047,l+.287,.128,.31,trim)
           B(u,y+q/2+.091,v+.063,l+.225,.199,.202,trim)
           if(j===0||top||special)for(let s of S)B(u+s*(l/2+.072),y,v+.039,.113,q+.025,.134,trim)
           if(top)for(let d of S)B(u+d*.313,y+q/2+.265,v+.043,.874,.177,.277,trim,0,0,-d*.391)
           if(j===1&&p%3===1){
             B(u,y-q/2+.714,v+.31,l+.227,.042,.044,iron)
             for(let t=-3;t<=3;t++)B(u+t*l/6,y-q/2+.369,v+.31,.031,.701,.028,iron)
           }
         }
       }
       if(!near)return
       for(let i=0;i<(elevated?8:1);i++)B(door,step-.19-.158*i,.43+.224*i,1.576,.381,.706,trim)
       for(let s of S){
         B(door+s*.734,step+1.365,.207,.171,2.851,.304,trim)
         B(door+s*.741,step+.337,.224,.239,.69,.376,trim)
         if(elevated){
           R(door+s*.752,step+.907,.509,door+s*.752,.903,2.303,.041,iron,6)
           for(let j=0;j<9;j++)R(door+s*.752,step-.156*j-.098,.509+.224*j,door+s*.752,step+.923-.156*j,.509+.224*j,j%4?.024:.049,iron,5)
         }
       }
       B(door,step+1.346,.213,1.364,2.723,.161,ink)
       B(door,step+1.161,.321,1.085,2.267,.092,p%3?wood:iron)
       B(door,step+2.861,.261,1.877,.229,.472,trim)
       for(let s of S)for(let i=0;i<3;i++){
         B(door+s*.243,step+.407+.732*i,.377,.401,.629,.058,ink)
         B(door+s*.243,step+.407+.732*i,.411,.347,.561,.052,i>0?0x33302b:wood)
       }
       sphere(door+.414,step+1.115,.476,.056,brass)
       const q=door+(door>0?-1:1)*.96
       B(q,step+2.162,.209,.189,.361,.276,iron)
       P(q,step+2.162,.359,.117,.228,glow)
       if(p%2===0)arch(door,step+3.074,.244,.815,.503,.19,.286,trim,9)
     })
   }
   return
 }
 if(name==='park101'){
   // Solar glass curtain and corner-cut stainless ribs. Unequal outline follows 40th St.
   const glass=far?0x3d484b:c.film||=(()=>{
     const t=k.tex(384,512,(g,w,h)=>{
       for(let i=0;i<6;i++)for(let j=0;j<5;j++){
         const v=g.createLinearGradient(0,j*102.4,0,(j+1)*102.4),d=round(r()*12)
         v.addColorStop(0,'rgb('+(41+d)+','+(48+d)+','+(50+d)+')')
         v.addColorStop(.28,'#282a2b')
         v.addColorStop(.29,'rgb('+(49+d)+','+(63+d)+','+(71+d)+')')
         v.addColorStop(1,'rgb('+(72+d)+','+(81+d)+','+(87+d)+')')
         g.fillStyle=v;g.fillRect(i*64,j*102.4,64,103)
         g.fillStyle='#161b1f';g.fillRect(i*64,j*102.4,2,103);g.fillRect(i*64,j*102.4,64,2)
         g.fillStyle='#818481';g.fillRect(i*64+2,j*102.4,1,103)
         if(r()>.73){g.fillStyle='rgba(240,211,163,.27)';g.fillRect(i*64+6,j*102.4+44,52,2)}
       }
     })
     t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/9.1,1/19.035)
     return new T.MeshStandardMaterial({map:t,roughness:.237,metalness:.218})
   })()
   const base=far?0x66595a:stone(k,c,'pgr',0x6e605b,4.33,4.114,3,5,false,.332)
   function shell(poly,y,h,m,large){
     const sh=new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)))
     shape(new T.ShapeGeometry(sh).rotateX(-Q),iron,0,y+h,0)
     for(let i=0;i<poly.length;i++){
       const [x,z]=poly[i],[u,v]=poly[(i+1)%poly.length],w=hypot(u-x,v-z),a=atan2(v-z,x-u)
       G((x+u)/2,y,(z+v)/2,a,()=>{
         P(0,h/2,0,w,h,m)
         if(far)return
         B(w/2-.01,h/2,0,.192,h,.273,iron)
         B(0,h-.257,.031,w,.514,.164,0x423f3e)
         if(h<6)return
         if(large){
           const n=round(w/1.514)
           if(near)for(let j=0;j<n;j++)B((j/n-.5)*w,h/2,.045,.058,h,.115,0x393638)
           return
         }
         const n=ceil(w/3.32),main=i===7
         for(let j=0;j<n;j++){
           let q=(j/n+.5/n-.5)*w
           let Y=grade((x+u)/2+q*cos(a),(z+v)/2-q*sin(a))-y
           B(q,Y+3.241,.084,w/n-.328,6.408,.155,0x263238)
           if(near){
             B(q-w/n/2,Y+2.746,.128,.411,7.617,.337,base)
             B(q,Y+3.236,.169,.083,6.404,.142,iron)
             B(q,Y+3.682,.182,w/n,.116,.15,iron)
             B(q,Y+6.567,.126,w/n+.054,.233,.396,iron)
           }
         }
         if(main){
           B(0,11.941,2.368,18.769,.578,4.848,0x494845)
           B(0,11.543,2.349,18.433,.192,4.657,cream)
           if(near){
             for(let j=-9;j<=9;j++){
               B(j*.931,11.43,2.45,.756,.064,4.115,glow)
               B(j*.931,11.277,2.45,.059,.187,4.431,iron)
             }
             for(let j=-2;j<=2;j++){
               B(3.118*j,8.861,.294,2.968,2.973,.29,ink)
               for(let s of S){
                 B(3.118*j+.714*s,8.728,.437,1.288,2.651,.034,0x4c5251)
                 R(3.118*j+.116*s,8.156,.54,3.118*j+.116*s,9.167,.54,.036,cream)
               }
             }
             title(0,11.98,4.827,6.017,.496,'101 PARK AVENUE','#f7e7c9','#403b33')
           }
         }
       })
     }
   }
   k.phases(
     function podium(){shell([[22.252,192.209],[42.418,172.435],[99.496,172.04],[99.55,189.115],[107.316,189.115],[107.42,229.265],[97.413,219.91],[55.66,219.911],[35.303,199.462],[35.303,195.319],[22.25,195.291]],11.56,19.852,base,false)},
     function tower(){shell([[29.014,190.078],[45.928,173.046],[96.512,173.046],[96.512,188.121],[100.139,191.866],[100.139,203.778],[85.467,218.472],[57.262,218.472]],31.381,174.996,glass,true)},
     function crown(){shell([[45.231,185.343],[54.347,176.216],[90.266,176.216],[90.266,198.775],[73.696,215.345],[61.759,215.345],[45.231,198.973]],206.36,3.76,0x494847,false)})
 }
}
})()
