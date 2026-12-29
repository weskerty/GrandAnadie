// The 57th Street corridor, Central Park South and the 53W53 apex.
// Coordinates are metres in the CityGeo.bounds frame. See research/billionaires.md.
;(() => {
 const registry=window.Landmarks ||= {}
 const pi=Math.PI,A=pi/2,both=[-1,1]
 const bone=0xddd8c9, stone=0xbeb7a7, chalk=0xf1efe6, cement=0xaaa79c, shade=0x717274
 const bronze=0x8a643f, gold=0xcfa66c, lead=0x363637, green=0x577769, slate=0x4d555a, coal=0x13181c
 const floor=0x96918a,trim=0xb5bec1
 function tower(ids,fn){
   const phased=[cps220,essex,hampshire,steinway,solow,verre].includes(fn)
   const near=phased||fn===park432||fn===centralParkTower
   return {bins:ids,north:29,phased:near,phaseMid:phased,phaseFar:phased,build(k,b,lod=0){
     const kit=tools(k,lod)
     k.group(b.x,0,b.z,b.ry,()=>fn(kit,b))
   }}
 }
 // Shared deterministic window film. Geometry supplies storey and bay UVs. Standard
 // materials retain the host renderer's logarithmic depth, fog, lighting and clipping.
 function materials(k){
   const T=k.T,rand=k.rng(570432)
   const film=k.tex(768,768,(c,w,h)=>{
     for(let j=0;j<8;j++)for(let i=0;i<8;i++){
       const u=i*96,v=j*96
       const f=c.createLinearGradient(u,v,u+13,v+94)
       const warm=rand()<.034,pale=rand()<.22
       f.addColorStop(0,warm?'#c9ad93':pale?'#97abb9':'#546b78')
       f.addColorStop(.17,warm?'#ae8864':pale?'#8697a3':'#4a616f')
       f.addColorStop(1,warm?'#70583e':pale?'#64686e':'#1e303d')
       c.fillStyle=f;c.fillRect(u,v,96,96)
       if(rand()<.25){
         const h=14+rand()*73
         c.fillStyle=rand()<.7?'#a3acacaa':'#cdbfa480'
         c.fillRect(u+2,v+2,92,h)
         c.fillStyle='#29292747'
         for(let q=3;q<h;q+=4)c.fillRect(u+2,v+q,92,1)
       }
       c.fillStyle='#b5c6c932';c.fillRect(u+7+rand()*45,v+16,2,74)
       c.fillStyle='#1f25299a';c.fillRect(u,v,96,5);c.fillRect(u,v,3,96)
       c.fillStyle='#141e26';c.fillRect(u,v+92,96,4);c.fillRect(u+94,v,2,96)
     }
   })
   film.wrapS=film.wrapT=T.RepeatWrapping
   function finish(color,kind){
     const m=new T.MeshStandardMaterial({color,roughness:.23,metalness:.16,map:film})
     const tint=[
       [.283,.365,.397,.264],[.144,.187,.228,.316],[.139,.127,.109,.383],
       [.059,.074,.091,.209],[.219,.318,.399,.314]
     ]
     window.CityTowerGlazing?.(k,m,[8,8,.478,.457],tint[kind],kind===4?5:kind===3?6:0)
     return m
   }
   function letters(label,ink,bg,style='36px Arial'){
     const map=k.tex(512,80,c=>{
       c.fillStyle=bg;c.fillRect(0,0,512,80)
       c.font=style
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink
       c.fillText(label,256,43,472)
     })
     return new T.MeshStandardMaterial({map,roughness:.44})
   }
   return {
     clear:finish(0x94c8f1,0),deep:finish(0x7799ae,1),warm:finish(0xb9aaa0,2),onyx:finish(0x5c6272,3),bands:finish(0x699bcb,4),letters,
     nickel:k.mat(0xb4bfc5,.32,.33),frost:k.mat(0xe6f0ed,.4,.083),copper:k.mat(0xa48156,.39,.38),
     light:new T.MeshStandardMaterial({color:0xf4e3c9,emissive:0xffdfac,emissiveIntensity:.39}),
     numbers:letters('4 3 2    P A R K    A V E N U E','#d3c5a5','#2b2b28'),
     nord:letters('N O R D S T R O M','#28292a','#ccced2','53px Arial'),
     cpt:letters('C E N T R A L   P A R K   T O W E R','#debc83','#202328','27px Georgia'),
     stein:letters('S T E I N W A Y','#777167','#dfd6c2','52px Georgia'),
     phillips:letters('P H I L L I P S','#eeeae1','#353538','53px Arial'),
     w57:letters('1 1 1   W E S T   5 7 T H','#c4a67e','#242527','37px Georgia')
   }
 }
 function birch(k,T){
   return (k.shared.parkBirch ||= new T.MeshStandardMaterial({
     map:k.tex(256,256,c=>{
       const r=k.rng(145983)
       function shoot(x,y,a,L,d){
         const X=x+L*Math.sin(a),Y=y-L*Math.cos(a)
         c.strokeStyle=d>1?'#63573e':'#57643a'
         c.lineWidth=.58+d*.43;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
         if(d===0){
           for(let j=0;j<10;j++){
             c.fillStyle=['#657d3a','#90a954','#405828','#708937','#506830','#b6bb66'][Math.floor(r()*6)]
             c.beginPath();c.ellipse(X+(r()-.5)*18,Y+(r()-.5)*18,2+r()*2,4+r()*3,r()*pi,0,pi*2);c.fill()
           }
         }else for(const t of [-1,0,1])shoot(X,Y,a+t*(.42+r()*.31),L*(.62+r()*.15),d-1)
       }
       for(let j=-3;j<=3;j++)shoot(128,218,.265*j,49+16*r(),3)
     }),alphaTest:.32,side:T.DoubleSide,roughness:.89
   }))
 }
 function tools(k,lod){
   const {T,box,plane,group}=k,mid=lod<2,hi=!lod
   const m=k.shared.row57 ||= materials(k)
   const panelGeo=new T.PlaneGeometry(1,1),uv=panelGeo.attributes.uv,M=new T.Matrix4()
   // Minimize stockpiles of geometries. k.add bakes vertices synchronously.
   function sheet(x,y,z,w,h,mat,n=1,rows=1,off=0){
     const u=off/8,v=0,U=u+n/8,V=rows/8
     uv.setXY(0,u,V);uv.setXY(1,U,V);uv.setXY(2,u,v);uv.setXY(3,U,v)
     k.add(panelGeo,mat,M.makeScale(w,h,1).setPosition(x,y+h/2,z))
   }
   function plaque(x,y,z,w,h,mat){sheet(x,y-h/2,z,w,h,mat,8,8)}
   function around(x,z,w,d,fn){
     group(x,0,z+d/2,0,()=>fn(w,0))
     group(x+w/2,0,z,A,()=>fn(d,1))
     group(x,0,z-d/2,pi,()=>fn(w,2))
     group(x-w/2,0,z,-A,()=>fn(d,3))
   }
   function rim(x,z,w,d,y,h,color,thick=.15){
     around(x,z,w,d,L=>box(0,y+h*.5,-thick/2,L,h,thick,color))
   }
   function roof(x,z,w,d,y){plane(x,y,z,w,d,shade,0,-A)}
   function edge(x,z,X,Z,fn){
     group((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>fn(Math.hypot(X-x,Z-z)))
   }
   function ring(v,fn){for(let j=0;j<v.length;j++)edge(...v[j],...v[(j+1)%v.length],L=>fn(L,j))}
   function deck(v,y,m,top=true){
     const shape=new T.Shape(v.map(([x,z])=>new T.Vector2(x,top?-z:z)))
     k.add(new T.ShapeGeometry(shape).rotateX(top?-A:A).translate(0,y,0),m)
   }
   function line(x,y,X,Y,z,t,m,d=t){box((x+X)*.5,(y+Y)*.5,z,Math.hypot(x-X,y-Y),t,d,m,0,0,Math.atan2(Y-y,X-x))}
   function verticals(w,y,h,n,t,z,material,depth=t){
     for(let j=0;j<=n;j++)box((j/n-.5)*(w-t),y+h/2,z,t,h,depth,material)
   }
   function podiumGlass(L,y,h,n,rows,mat=m.deep,metal=m.nickel){
     sheet(0,y,-.14,L,h,mat,n,rows)
     if(mid){
       verticals(L,y,h,n,.093,-.057,metal,.185)
       for(let q=1;q<rows;q++)box(0,y+h*q/rows,-.088,L,.2,.205,metal)
       if(hi)for(let q=0;q<rows;q++)box(0,y+h*q/rows+.114,-.054,L,.043,.193,shade)
     }
   }
   function doors(w,h,metal,sign,canopy=true){
     const n=Math.round(w/1.31)
     sheet(0,.08,.014,w,h-.08,m.warm,n,1)
     if(hi&&window.CityShopDepth){
       const mat=window.CityShopDepth(k),front=new T.PlaneGeometry()
       front.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
       mat.userData.encode(front,0,0,h-.089,w,0,{x:0,w,h:h-.089,j:sign===m.nord?1:8,seed:Math.round(w*5381),entrySide:0})
       k.add(front,mat,M.makeScale(w,h-.089,1).setPosition(0,(h-.089)*.5,.048))
     }
     if(mid){
       verticals(w,0,h,n,.11,.084,metal,.13)
       for(const y of [.165,2.82,h-.045])box(0,y,.077,w,.117,.164,metal)
       if(hi)for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5)
         box(x,.182,.075,w/n,.28,.11,metal)
         for(const t of both)box(x+t*(w/n*.5-.16),1.22,.165,.035,.69,.061,metal)
       }
       if(sign)plaque(0,3.39,.171,w*.92,.68,sign)
       if(canopy){
         box(0,h-.02,1,w+.9,.174,2.25,metal)
         box(0,h-.12,1,w+.59,.041,1.97,lead)
         if(hi)for(let j=-2;j<=2;j++)box(w*j*.196,h-.145,1,.059,.015,1.69,m.light)
       }
     }
   }
   return {T,k,m,box,plane,group,mid,hi,sheet,plaque,around,rim,roof,edge,ring,deck,line,verticals,podiumGlass,doors}
 }

 // The 56th Street tower and duplicate condominium sliver carry the same roof height.
 registry.park432=tower(['1088817','1035787'],park432)
 // Preserve walk-through access to the 56th Street court. The source polygons
 // cover open plaza paving as well as the gallery and the residential tower.
 registry.park432.ignoreBins=['1088817','1035787']
 registry.park432.walls=[
   [[-33.57,-13],[-5.13,-13],[-5.13,15.45],[-33.57,15.45]],
   [[-41.81,-30.7],[-4.48,-30.7],[-4.48,-13],[-34,-13],[-34,13.9],[-41.81,13.9]],
   [[19.39,10.41],[41.66,10.41],[41.66,30.18],[19.39,30.18]],
   [[-37.26,20.28],[-27.7,20.28],[-27.7,25.11],[-37.26,25.11]],
   [[-5.44,15],[8.11,15],[8.11,19.81],[-5.44,19.81]]
 ]
 function park432({k,T,m,box,plane,group,mid,hi,sheet,plaque,around,rim,roof,verticals,podiumGlass,doors}){
   const x=-19.34,z=1.23,w=28.4,pitch=w/6,cell=3.07,top=425.5
   const gap=[20,34,48,64,78],h=(top-1.64)/90,field=0xe0e0d9
   const texture=k.shared.parkGrid ||= new T.MeshStandardMaterial({map:k.tex(576,768,(c,W,H)=>{
     c.fillStyle='#d7d7cf';c.fillRect(0,0,W,H)
     const rand=k.rng(432056)
     for(let row=0;row<8;row++)for(let j=0;j<6;j++){
       const u=96*j,v=96*row
       c.fillStyle='#a1a299';c.fillRect(u+15,v+15,66,66)
       c.fillStyle='#555a5b';c.fillRect(u+17,v+17,62,62)
       const a=c.createLinearGradient(u,v+17,u+8,v+79)
       a.addColorStop(0,rand()<.2?'#989894':'#60778a')
       a.addColorStop(.24,'#728697');a.addColorStop(1,'#334653')
       c.fillStyle=a;c.fillRect(u+19,v+20,58,58)
       if(rand()<.43){c.fillStyle='#b4b1a9be';c.fillRect(u+19,v+19,58,rand()*53)}
       c.fillStyle='#2023255f';c.fillRect(u+16,v+16,64,5)
       c.fillStyle='#bebdb9';c.fillRect(u+95,v,1,96)
     }
   })})
   texture.map.wrapT=T.RepeatWrapping
   if(!texture.userData.towerPitch)
     window.CityTowerGlazing?.(k,texture,[6,8,.306,.306],[.145,.184,.218,.164])
   // The column spacing never changes. Wind floors retain the edge beams and
   // have a recessed core and equipment cylinders, with sightlines through them.
   around(x,z,w,w,L=>{
     let start=0
     const breath=i=>gap.some(v=>i===v||i===v+1)
     if(hi){
       k.phases(function columns(){
         for(let j=0;j<=6;j++){
           const t=j===0||j===6?(pitch-cell)*.5:pitch-cell
           const center=(j-3)*pitch+(j===6?-t/2:j===0?t/2:0)
           box(center,top*.5,-.428,t,top,.856,field)
         }
       })
       for(let j=0;j<6;j++)k.phases(function towerBays(){
         const X=(j-2.5)*pitch
         for(let i=0;i<=90;i++){
           const th=i===0?(h-cell)*.5:i===90?top-h*90+(h-cell)*.5:h-cell
           box(X,i===0?th/2:i*h+(i===90?(top-90*h)*.5-(h-cell)*.25:0),-.43,cell,th,.86,field)
           if(i>=89||breath(i))continue
           sheet(X,h*i+(h-cell)/2,-.35,cell,cell,m.deep,1,1,(i*3+j)%8)
           if(i<8)for(const s of both){
             box(X+s*1.5,h*(i+.5),-.315,.061,3.08,.071,lead)
             box(X,h*(i+.5)+s*1.5,-.315,cell,.055,.071,lead)
           }
         }
       })
     }else{
       for(const br of [...gap,89]){
         sheet(0,start*h,-.01,L,h*(br-start),texture,8,br-start)
         if(br===89)break
         for(let j=0;j<=6;j++){
           const t=j===0||j===6?(pitch-cell)*.5:pitch-cell
           const X=(j-3)*pitch+(j===6?-t/2:j===0?t/2:0)
           if(mid)box(X,(br+1)*h,-.43,t,2*h,.86,field)
           else plane(X,(br+1)*h,0,t,2*h,field)
         }
         for(let t=0;t<=2;t++){
           const center=(br+t)*h+(1-t)*.41
           if(mid)box(0,center,-.443,w,t===1?1.64:.82,.862,field)
           else plane(0,center,.045,w,t===1?1.64:.82,field)
         }
         start=br+2
       }
     }
   })
   k.phases(function windFloors(){
     for(const br of gap){
       const y=br*h
       box(x,y+h,z,13,2*h,13,shade)
       for(const i of [0,2])box(x,y+i*h,z,w-.26,.84,w-.26,cement)
       if(mid){
         for(const a of both)for(const b of both){
           const X=x+a*7.1,Z=z+b*7.1
           k.rod(X,y,Z,X,y+2*h,Z,2.15,cement,hi?16:7)
           if(hi)for(const j of [.44,1,1.56])k.rod(X,y+j*h-.13,Z,X,y+j*h+.13,Z,2.24,lead,16)
         }
       }
     }
   })
   k.phases(function coolingDeck(){
     // Open top row, two rooftop cooling banks and the central maintenance
     // davit. Keep the plant recessed under the concrete roof perimeter.
     const service=89*h+.69
     box(x,service-.143,z,w-.53,.286,w-.53,0xa09e97)
     if(!hi){
       around(x,z,w,w,L=>{
         for(let j=0;j<=6;j++){
           const t=(j===0||j===6?.5:1)*(pitch-cell)
           const X=(j-3)*pitch+(j===6?-t/2:j===0?t/2:0)
           box(X,(top+service)*.5,-.442,t,top-service,.884,field)
         }
         box(0,top-1.031,-.459,L,2.062,.886,field)
         box(0,service-.303,-.46,L,.933,.914,field)
       })
     }
     if(mid){
       // Maintenance deck, access curb and cable gallery.
       box(x,service+.118,z,18.88,.221,12.28,cement)
       box(x,service+.249,z,8.28,.032,6.27,shade)
       for(let a of both){
         const u=x+4.19*a,Z=z-9.03,H=service+4.67
         box(u,service+2.237,Z,7.12,4.469,4.441,0x727779)
         box(u,H-.061,Z,7.441,.314,4.761,trim)
         box(u,service+1.766,Z+2.198,6.866,2.594,.104,slate)
         if(hi){
           for(let j=0;j<9;j++)box(u,service+.56+.303*j,Z+2.293,6.84,.086,.114,0x879096)
           for(let s of both)box(u+3.271*s,service+2.411,Z+2.31,.106,4.36,.114,trim)
         }
         for(let s of both){
           const X=u+s*1.741
           k.rod(X,H+.088,Z,X,H+.428,Z,1.46,0x979a9d,hi?18:9)
           k.rod(X,H+.39,Z,X,H+.455,Z,1.327,slate,hi?18:9)
           if(hi){
             for(let i=0;i<9;i++){
               const ang=i*pi*2/9
               box(X+.743*Math.sin(ang),H+.49,Z+.743*Math.cos(ang),.246,.06,.935,0x818687,ang+.291)
             }
             k.rod(X,H+.402,Z,X,H+.596,Z,.278,trim,9)
           }
         }
         box(x+6.766*a,service+.726,z+4.2,2.8,1.31,2.627,0x8b9094)
         box(x+6.766*a,service+1.474,z+4.2,3.042,.225,2.864,trim)
         box(x+7.116*a,service+.552,z-.107,.562,.411,6.53,trim)
       }
       k.rod(x,service+.241,z,x,service+1.36,z,.923,lead,14)
       box(x,service+1.721,z,3.512,.802,2.086,cement)
       box(x-.854,service+2.543,z,14.43,.674,.684,field)
       box(x+5.245,service+2.089,z,2.309,.756,1.869,trim)
       box(x-7.269,service+1.667,z,1.235,1.639,1.281,stone)
       if(hi){
         for(let s of both){
           k.rod(x-6.62,service+2.827,z+.276*s,x+.703,service+3.686,z+.276*s,.044,slate,6)
           box(x+.703,service+3.001,z+.287*s,.271,1.527,.184,trim)
           box(x,service+.783,z+11.57*s,23.18,.086,.087,lead)
           for(let j=-5;j<=5;j++)box(x+2.27*j,service+.398,z+11.57*s,.067,.824,.057,lead)
         }
       }
     }
   })
   k.phases(function deliveryWing(){
     // 57th Street low wing and western delivery slot.
     box(-20.1,10.2,-21.66,28.7,20.4,16.08,stone)
     group(-19.52,0,-30.58,pi,()=>{
       podiumGlass(30,0,20.6,12,4)
       doors(5.71,4.45,m.nickel,m.numbers)
       if(mid)for(let j=1;j<4;j++)box(0,j*5.15,.05,30,.61,.34,bone)
     })
     box(-37.97,6.34,-8.43,7.67,12.68,44.4,cement)
     box(-37.86,2.24,-30.72,6.7,4.48,.11,lead)
     if(hi)for(let j=1;j<=31;j++)box(-37.86,j*.132,-30.81,6.5,.023,.09,shade)
   })
   let leaves
   k.phases(function birchCourt(){
     // Birch court and arrival canopy on East 56th.
     leaves=hi&&birch(k,T)
     box(-23.05,-.062,22.75,37.2,.41,15.25,stone)
     box(2.64,-.062,20.53,14.48,.41,19.7,stone)
     group(x,0,z+w/2+.032,0,()=>{
       doors(6,4.18,lead,m.numbers)
       if(mid){
         box(0,4.22,3.23,8.72,.31,6.64,lead)
         for(const sign of both)box(4.11*sign,2.16,5.9,.119,4.24,.119,bronze)
       }
     })
   })
   if(mid){
     for(let j=0;j<7;j++)k.phases(function birchPair(){
       const X=j<3?-32.5+(j-1)*3.25:1.35+(j-4.5)*3.46,Z=j<3?22.7:17.4
       box(X,.27,Z,3.1,.48,4.8,cement)
       box(X,.52,Z,2.88,.11,4.48,0x515739)
       if(hi){
         const rand=k.rng(4100+j)
         for(const sign of both){
           const h=5.3+rand()*2.74
           k.rod(X,.5,Z,X+.62*sign,h,Z,.091,bone,6)
           for(let q=0;q<6;q++){
             const u=X+sign*rand()*1.55,v=Z+(rand()-.5)*2.25
             k.rod(X+.4*sign,h-2,Z,u,h+rand(),v,.046,stone,4)
             for(let t=0;t<4;t++)group(u,h+.69+rand()*.57,v,t*pi*.25+rand()*.48,()=>{
               const g=new T.PlaneGeometry(1.76+rand()*.81,2.39+rand()*.61).rotateX((rand()-.5)*1.63)
               k.add(g,leaves)
             })
           }
         }
       }
     })
     k.phases(function courtJoints(){
       for(let j=-9;j<7;j++)box(x+j*2.27,.146,23.03,.018,.009,14.54,cement)
       for(let j=0;j<7;j++)box(-23.05,.146,16.51+j*2.05,37.15,.009,.024,cement)
     })
   }
   k.phases(function phillips(){
     // Frosted cube occupied by Phillips at Park and East 56th.
     const px=30.52,pz=20.29,pw=22.2,pd=19.7
     box(px,5,pz,pw-2.1,10,pd-2.1,0x443f3a)
     box(px,20.17,pz,pw,20.58,pd,m.frost)
     if(hi){
       const veil=k.shared.parkFrit ||= new T.MeshStandardMaterial({map:k.tex(96,128,(c,w,h)=>{
         const g=c.createLinearGradient(0,0,w,h)
         g.addColorStop(0,'#a9b6bd');g.addColorStop(.32,'#f0f0ee')
         g.addColorStop(.74,'#e0e7e5');g.addColorStop(1,'#a4b3b5')
         c.fillStyle=g;c.fillRect(0,0,w,h)
         c.fillStyle='#78869657'
         for(let j=0;j<128;j+=3)c.fillRect(0,j,96,1)
       }),emissive:0xa6bcc3,emissiveIntensity:.17})
       veil.map.wrapS=veil.map.wrapT=T.RepeatWrapping
       around(px,pz,pw,pd,L=>sheet(0,10,.015,L,20.45,veil,120,32))
     }
     around(px,pz,pw,pd,(L,i)=>{
       podiumGlass(L,0,10,10,2,m.warm)
       if(i<2)doors(5.95,4.41,m.nickel,m.phillips,false)
       if(mid){
         verticals(L,10,20.55,15,.046,.041,m.nickel,.081)
         for(let j=0;j<=4;j++)box(0,10+j*5.12,.023,L,.067,.089,m.nickel)
         box(0,4.78,0,L,.32,.34,lead)
       }
     })
     box(14.5,-.062,pz,9.88,.41,pd,cement)
   })
 }

 registry.steinway=tower(['1023728'],steinway)
 registry.steinway.ignoreBins=['1023728']
 registry.steinway.block=(x,z)=>Math.abs(Math.abs(x)-4.17)<.52&&(Math.abs(z+21.62)<.53||Math.abs(z+29.12)<.53)
 registry.steinway.walls=[
   [[-15.16,-20.97],[15.1,-20.97],[15.1,30.61],[-15.16,30.61]],
   [[-15.17,-30.52],[-14.36,-30.52],[-14.36,-20.87],[-15.17,-20.87]],
   [[14.31,-30.52],[15.12,-30.52],[15.12,-20.87],[14.31,-20.87]],
   ...[-13.29,-7.02,-3.51,0,3.51,7.02,13.29].map(x=>[[x-.51,-30.54],[x+.51,-30.54],[x+.51,-29.5],[x-.51,-29.5]])
 ]
 function ceramicFilm(k,phase,texture,raster){
   const T=k.T
   // Eight independently phased flutes per tile. Their glazed ceramic
   // profiles and bronze returns vary in bands much wider than one bay.
   // At park distance, the broad striations survive camera minification.
   const fins=new T.MeshStandardMaterial({roughness:.37,metalness:.095,map:texture(512,768,(c,W,H)=>{
     const rand=k.rng(11157)
     for(let j=0;j<8;j++)phase(function ceramic(){
       const x=64*j
       const grad=c.createLinearGradient(x,0,x+64,0)
       for(const [t,col] of [[0,'#352d29'],[.041,'#d6b782'],[.089,'#9a886d'],[.137,'#f5f3e7'],[.29,'#faf4e3'],[.51,'#dfdace'],[.625,'#837970'],[.65,'#d0a871'],[.68,'#33291f'],[.78,'#263745'],[.96,'#405671'],[1,'#191f29']])grad.addColorStop(t,col)
       c.fillStyle=grad;c.fillRect(x,0,64,H)
       // Each pale pier twists subtly from flush to concave. Adjacent
       // rows share tangents at the ends of the repeating tile.
       for(let v=0;v<H;v+=2){
         const arg=v*pi*2/H+j*pi/4
         const a=.5+.5*Math.cos(arg),b=.5+.5*Math.sin(arg*2+j*pi/4)
         const w=3+10*a+6*b
         c.fillStyle='rgba(49,36,31,'+(.129+.286*b)+')'
         c.fillRect(x+38-w,v,w,2)
         c.fillStyle='rgba(72,51,32,'+(.12+.51*(1-a))+')'
         c.fillRect(x+5,v,2+7*b,2)
         c.fillStyle='rgba(255,254,236,'+(.54*a)+')'
         c.fillRect(x+14+9*b,v,3+6*(1-b),2)
       }
       for(let v=0;v<H;v+=96){
         c.fillStyle='#20282e';c.fillRect(x+43,v,21,3)
         for(let i=0;i<5;i++){
           c.fillStyle=rand()<.5?'#4b331707':'#74482e12'
           c.fillRect(x+5,v+i*19.2,35,18.4)
           c.fillStyle='#54473e8f';c.fillRect(x+4,v+i*19.2,37,1.1)
         }
         c.lineWidth=2;c.strokeStyle='#b99564'
         c.beginPath();c.moveTo(x+40,v);c.bezierCurveTo(x+39,v+42,x+44,v+46,x+63,v+51);c.stroke()
         c.lineWidth=1.5;c.strokeStyle='#5e4834'
         c.beginPath();c.moveTo(x+43,v+2);c.lineTo(x+64,v+51);c.stroke()
       }
       c.fillStyle=['#fff2c61c','#7e61482d','#ffffff16','#2e374951','#2e324409','#fff2c63b','#f9eccf1b','#45332031'][j]
       c.fillRect(x,0,64,H)
       raster(c)
     })
   })})
   fins.map.wrapS=fins.map.wrapT=T.RepeatWrapping
   fins.map.anisotropy=4
   return fins
 }
 function steinway(d){
   const {k,T,m,box,plane,group,mid,hi,sheet,plaque,around,rim,roof,line,verticals,podiumGlass,doors}=d
   const fins=k.shared.steinFins
   if(!fins)return k.sharedSheets('steinFins',ceramicFilm,()=>steinway(d))
   const x=5.9,n=-17.72,w=18.06
   // Only the south wall recedes. The thin profile on the east and west elevations
   // is visible even at the farthest LOD.
   const shoulders=[
     [59.2,23.26],[223.8,21.81],[255.8,20.16],[282.5,18.46],[307.8,16.78],
     [328.6,15.11],[348.6,13.44],[366.5,11.79],[381.7,10.1],[394,8.42],
     [406.3,6.76],[416,5.06],[424.6,3.41],[431.1,1.73],[435.3,0]
   ]
   // Faceted, rippling terracotta piers and bronze feather edges.
   function fin(cx,y,Y,width,idx){
     const v=[],indices=[],tex=[],rows=Math.ceil((Y-y)/2.53)
     for(let i=0;i<=rows;i++){
       const t=y+(Y-y)*i/rows,swirl=Math.sin(t*.231+idx*.88)
       const h=[.059,.122+.057*swirl,.161-.07*swirl,.083,.031]
       for(let j=0;j<5;j++){
         v.push(cx+width*(j-2)*.119,t,h[j])
         tex.push(((idx%8)+.095+j*.133)/8,t/39.36)
       }
       if(!i)continue
       for(let j=0;j<4;j++){
         const a=(i-1)*5+j
         indices.push(a,a+1,a+6,a,a+6,a+5)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices)
     g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
     k.add(g,fins)
     for(let j=y;j<Y-3.9;j+=4.91){
       const tip=cx+.611*width,root=cx+.283*width
       plane((root+tip)/2,j+.85,.169,Math.hypot(tip-root,1.7),.044,m.copper,0,0,Math.atan2(1.7,tip-root))
       plane((root+tip)/2,j+2.75,.169,Math.hypot(tip-root,2.1),.044,m.copper,0,0,Math.atan2(2.1,root-tip))
     }
   }
   // The top ~300 ft is a steel screen. Let daylight through the
   // upper finials, with the lift head and tuned mass damper below.
   function feather(y,Y,d,j){
     const H=Y-y,t=(y+Y)*.5,z=n+d/2
     const feathered=y>=381.7
     const dark=0x343233,seal=0x22282e
     if(!feathered){
       box(x,t,z,w-.73,H,d-.76,mid?seal:m.onyx)
       if(mid)around(x,z,w-.58,d-.57,L=>sheet(0,y,0,L,H,m.onyx,Math.max(1,Math.round(L/1.823)),3))
     }
     if(mid){
       // The cross-braced spine remains visible between the slats.
       for(let s of both)group(x,0,n+d*.5,0,()=>{
         const dz=s*(d/2-.489)
         box(0,y+.211,dz,w-.42,.419,.26,dark)
         for(let p of [-1,0,1])box(p*8.58,t,dz,.222,H,.26,dark)
         if(feathered){
           for(let p of both)line(p*8.491,y+.191,0,Y-.156,dz,.218,dark,.206)
           if(hi)box(0,t,dz,w-.63,.136,.182,slate)
         }
       })
       for(let s of both)box(x+s*8.56,y+.33,z,.212,.316,d,slate)
     }
     around(x,z,w,d,(L,i)=>{
       const lateral=i%2===1
       const count=lateral?Math.max(1,Math.round(d/1.674)):10
       const pitch=L/count
       // Broad bronze fins with recessed steel behind. Narrow returns
       // remain visible in silhouette as the camera rounds a corner.
       const W=Math.min(.79,pitch*.438)
       for(let q=0;q<count;q++){
         const a=(q+.5)*pitch-L/2
         if(!mid){
           plane(a,t,0,W+.368,H,0x493a2d)
           continue
         }
         box(a,t,-.086,W,H,.383,dark)
         if(hi){
           const side=q<count/2?-1:1
           box(a+side*.264,t,.109,.108,H,.219,m.copper)
           box(a-side*.271,t,.141,.056,H,.087,bronze)
         }else plane(a+.194,t,.116,.157,H,bronze)
       }
       if(mid){
         box(0,Y-.127,-.182,L,.223,.263,dark)
         if(hi)for(let q=0;q<count;q++)box((q+.5)*pitch-L/2,y+.232,.137,.232,.32,.052,m.copper)
       }else{
         plane(0,Y-.161,-.13,L,.312,slate)
         if(!lateral&&feathered){
           // At skyline range the back of the cage must still occlude
           // the sky through the front slats. Preserve the dark spine.
           plane(0,t,-.46,3.01,H,dark)
           plane(0,t,-.51,L,.731,dark)
           for(let p of both)plane(p*4.112,t,-.418,Math.hypot(8.14,H-.66),.521,lead,0,0,Math.atan2(H-.66,p*8.14))
         }
       }
     })
     if(j===13&&mid){
       box(x,Y-.103,z,w,.203,d,lead)
       if(hi)for(let s of both)k.rod(x+s*7.703,Y-.06,z,x+s*7.703,Y+2.55,z,.035,slate,6)
     }
   }
   for(let j=0;j<shoulders.length-1;j++)k.phases(function towerBand(){
     const [y,d]=shoulders[j],Y=shoulders[j+1][0],h=Y-y,rows=Math.max(1,Math.round(h/4.74))
     const z=n+d*.5
     if(y>=348.6){feather(y,Y,d,j);return}
     around(x,z,w,d,(L,i)=>k.phases(function finWall(){
       if(i%2===0){
         sheet(0,y,0,L,h,m.deep,10,rows)
         if(mid){
           verticals(L,y,h,10,.077,.07,m.copper,.18)
           for(let q=1;q<rows;q++)box(0,y+q*h/rows,.036,L,.094,.085,bronze)
           if(hi){
             for(const t of both)box(t*(L/2-.18),y+h/2,.096,.28,h,.24,m.copper)
             for(let q=1;q<rows;q++)box(0,y+q*h/rows-.127,.042,L,.151,.089,shade)
           }
         }
       }else{
         const count=Math.max(1,Math.round(d/1.674))
         const off=i===1?14-count:0
         sheet(0,y,0,L,h,fins,count,h/4.92,off)
         if(mid){
           const pitch=L/count
           for(let q=0;q<count;q++){
             const idx=i===1?count-q-1:q
             const u=L*((q+.332)/count-.5)
             // Wider reveals at the core
             // create a slower rhythm visible across Fifth Avenue.
             const dark=[1,5,6,10,13].includes(idx)
             const cut=dark?.396:.256
             const slot=u+pitch*(dark?.448:.497)
             if(hi)sheet(slot,y,.038,pitch*cut,h,m.deep,1,rows,q%8)
             else plane(slot,y+h*.5,.037,pitch*cut,h,dark?0x364655:0x5a6975)
             if(hi)fin(u,y,Y,pitch,idx)
             const width=dark?.07:.054
             box(u+.303*pitch,y+h*.5,.087,width,h,.178,m.copper)
             if(hi)box(u-.252*pitch,y+h*.5,.094,.045,h,.212,bronze)
           }
         }
       }
     }))
     k.phases(function ledge(){
       roof(x,z,w,d,Y)
       if(mid&&j<6){
         box(x,Y-.075,n+d-.07,w,.145,.21,m.copper)
         if(hi){
           box(x,Y+.48,n+d-.159,w,.93,.061,m.deep)
           box(x,Y+.985,n+d-.159,w,.065,.086,m.copper)
           for(let l=0;l<11;l++)box(x+(l-5)*1.78,Y+.47,n+d-.118,.05,.98,.063,m.copper)
         }
       }
     })
   })
   k.phases(function glassLink(){
     // Base of the tower through the upper roof of the historic hall.
     box(x,29.59,-6.09,17.67,59.18,22.88,stone)
     around(x,-6.09,w,23.26,(L,i)=>{
       if(i%2){
         sheet(0,0,0,L,59.2,fins,14,12)
         if(mid)verticals(L,0,59.2,14,.075,.05,m.copper,.177)
       }else podiumGlass(w,0,59.2,10,12,m.deep,m.copper)
     })
     // 57th Street glass link alongside the old recital hall.
     const bx=9.52
     box(bx,8.4,17.89,11.12,16.8,24.92,lead)
     group(bx,0,30.57,0,()=>{
       podiumGlass(11.22,0,16.9,5,2,m.deep,m.copper)
       doors(4.62,4.01,m.copper,m.w57,false)
       if(hi)for(let j=0;j<6;j++)box((j-2.5)*2.19,8.52,.114,.085,16.88,.4,m.copper)
     })
   })
   // Mortared granite pavers and honed limestone courses inside the carriage court.
   function blockwork(stone){
     const random=k.rng(stone?7101:7102)
     const map=k.tex(384,384,(c,w,h)=>{
       c.fillStyle=stone?'#afa998':'#7e7974';c.fillRect(0,0,w,h)
       const rows=stone?3:14,cols=stone?2:8
       const dx=w/cols,dy=h/rows
       for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
         const X=dx*(j+(i%2)*.5),Y=i*dy
         const tone=stone?206+random()*13:135+random()*32
         c.fillStyle='rgb('+[tone,tone-7,tone-(stone?22:11)].join(',')+')'
         c.fillRect(X+1,Y+1,dx-1.55,dy-1.55)
         c.fillStyle='#fbf6d967';c.fillRect(X+1,Y+1,dx-1.72,1)
       }
       for(let j=0;j<7200;j++){
         c.fillStyle=random()>.46?'#40352e17':'#fffbda24'
         c.fillRect(random()*w,random()*h,random()*(stone?8:3),1.1)
       }
     })
     map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.33,.33)
     return new T.MeshStandardMaterial({map,roughness:stone ? .55:.75})
   }
   let brick,tile,rock
   k.phases(function brickMap(){
     brick=hi?(k.shared.steinBrick ||= (()=>{
       const map=k.tex(256,256,(c,w,h)=>{
         const random=k.rng(24057)
         c.fillStyle='#afa89c';c.fillRect(0,0,w,h)
         for(let i=0;i<32;i++)for(let j=-1;j<12;j++){
           const value=194+random()*25
           c.fillStyle='rgb('+[value,value-11,value-28].join(',')+')'
           c.fillRect((j+(i%2)*.5)*w/12,i*8,20.83,7.16)
         }
       })
       map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.39,.39)
       return new T.MeshStandardMaterial({map,roughness:.83})
     })()):0xc7bca8
   },function floorMap(){
     tile=hi?(k.shared.steinFloor ||= blockwork(false)):cement
   },function wallMap(){
     rock=hi?(k.shared.steinWall ||= blockwork(true)):stone
   })
   k.phases(function carriageCourt(){
     // North carriage entrance below the five-bay West 58th Street elevation.
     box(-.03,22.18,-23.82,30.28,27.38,12.32,stone)
     box(-.03,4.27,-19.07,30.17,8.54,3.42,rock)
     group(-.03,0,-30.49,pi,()=>{
       // Covered motor court recessed behind the two carriage openings.
       box(0,-.057,-4.87,30.25,.342,9.94,tile)
       box(0,8.56,-4.89,30.26,.27,10.11,bone)
       for(const t of both){
         box(14.741*t,4.24,-4.84,.794,8.48,9.61,rock)
         if(mid){
           box(t*9.95,4.24,-9.59,.071,8.4,.037,stone)
           box(t*9.98,4.12,-9.58,1.74,5.61,.062,0xb2ab9e)
           box(t*14.31,4.18,-5,.11,5.84,1.79,stone)
         }
       }
       for(const u of [-13.29,-7.02,-3.51,0,3.51,7.02,13.29]){
         box(u,4.19,-.43,.824,8.42,.824,rock)
         if(mid){
           box(u,.69,-.429,1.018,1.26,1.022,stone)
           box(u,8.05,-.429,1.013,.67,1.02,stone)
         }
       }
       box(0,8.46,.056,30.49,.54,.54,bone)
       if(mid){
         group(0,0,-9.59,0,()=>{
           doors(3.86,4.61,bronze,m.w57,false)
           box(0,4.92,.22,5.46,.33,.586,stone)
           for(const s of both){
             k.rod(2.25*s,.49,.31,2.25*s,4.83,.31,.233,bone,14)
             box(2.25*s,.351,.31,.69,.73,.69,bone)
             box(2.25*s,4.68,.31,.652,.19,.652,bone)
           }
           for(let i=0;i<22;i++){
             const p=j=>[2.44*Math.cos(pi*j/22),5.1+2.37*Math.sin(pi*j/22)]
             line(...p(i),...p(i+1),.131,.107,bone,.148)
           }
         })
         if(hi){
           for(const t of both){
             box(0,.116,-4.87+t*3.54,28.68,.01,.093,bone)
             for(const q of both)box(t*9.95+q*2.88,.116,-4.86,.086,.01,9.68,bone)
           }
           for(const t of both)for(const q of both){
             const X=t*4.17,Z=q===1?-8.87:-1.37
             k.add(new T.CylinderGeometry(.52,.32,1.12,12).translate(X,.69,Z),stone)
             k.sphere(X,1.47,Z,.44,.61,.44,0x434e27)
           }
           for(let j=-1;j<=1;j++){
             box(j*8.84,8.39,-5.14,7.84,.087,6.18,stone)
             box(j*8.84,8.34,-5.14,7.29,.075,5.67,bone)
             k.rod(j*8.84,8.33,-5.14,j*8.84,7.42,-5.14,.054,bronze,8)
             k.add(new T.CylinderGeometry(.482,.235,1.167,8).translate(j*8.84,6.94,-5.14),m.light)
             for(const [r,h] of [[.55,7.56],[.263,6.36]])k.rod(j*8.84,h,-5.14,j*8.84,h+.139,-5.14,r,bronze,8)
             for(let a=0;a<8;a++)group(j*8.84,0,-5.14,a*pi*.25,()=>{
               k.rod(0,7.58,.479,0,6.36,.231,.027,bronze,5)
             })
           }
         }
       }
       hallFace(30.25,8.53,35.88,7,5,2)
       box(0,35.88,.04,30.25,.36,.57,bone)
     })
   })
   k.phases(function hallSide(){
     box(0,41.81,-22.33,29.96,11.86,9.52,brick)
     group(0,0,-27.42,pi,()=>hallFace(29.94,35.88,47.74,3,5,2))
     box(-9.06,23.82,-5.83,11.99,47.64,24.72,rock)
     if(hi)group(-15.09,0,-5.83,-A,()=>hallFace(24.71,23.63,47.64,6,3,2))
   })
   // Historic front wing, including the setback colonnade and copper campanile.
   const ox=-5.6
   k.phases(function showroom(){
     box(ox,23.89,17.68,19.03,47.78,25.2,brick)
     group(ox,0,30.51,0,()=>{
       hallFace(19,11.8,47.78,9,3,2)
       box(0,5.87,-.181,19.08,11.81,.32,rock)
       box(0,11.69,.011,19.36,.45,.55,stone)
       box(0,11.93,.039,19.54,.182,.77,bone)
       if(mid){
         for(let j=1;j<14;j++)box(0,j*.82,-.012,19,.023,.044,stone)
         for(const s of both){
           const dx=s*6.57
           box(dx,2.28,.033,2.98,4.56,.086,lead)
           for(const t of both){
             box(dx+t*1.496,2.38,.138,.22,4.76,.31,stone)
             box(dx+t*.71,2.17,.11,1.36,4.31,.081,0x45352b)
             if(hi)for(const y of [.81,2.24,3.56]){
               box(dx+t*.71,y,.157,1.061,1.166,.03,0x5e4b3d)
               box(dx+t*.71,y,.181,.942,1.038,.023,0x473a32)
             }
           }
           box(dx,4.66,.122,3.47,.34,.48,stone)
           box(dx,4.92,.117,3.78,.16,.67,bone)
           if(hi){
             k.rod(dx,6.81,.091,dx+s*.59,10.35,2.94,.034,bronze,6)
             box(dx+s*.57,8.79,2.58,.87,1.96,.043,coal,.72,s*.07,-s*.14)
           }
         }
         // Raised central arch above the showroom window, paired Ionic columns.
         sheet(0,.22,.082,5.24,6.17,m.warm,3,1)
         for(let j=0;j<24;j++){
           const a=pi*j/24,b=pi*(j+1)/24
           const arc=(r,t)=>[r*Math.cos(t),6.01+r*Math.sin(t)]
           line(...arc(2.98,a),...arc(2.98,b),.168,.43,stone,.42)
           if(hi)line(...arc(3.239,a),...arc(3.239,b),.294,.069,bone,.17)
         }
         box(0,6.03,.241,6.64,.44,.588,stone)
         box(0,6.31,.259,6.9,.168,.752,bone)
         box(0,9.08,.28,.72,.91,.47,stone)
         for(const s of both){
           const a=2.22*s
           k.rod(a,.44,.383,a,5.68,.383,.238,bone,14)
           for(const h of [.35,.61,5.42,5.64])box(a,h,.39,.711,.192,.744,stone)
           if(hi){
             for(const t of both)k.rod(a+t*.31,5.44,.48,a+t*.31,5.44,.77,.144,bone,12)
             for(let j=0;j<11;j++){
               const X=a+.228*Math.cos(pi*j/10),Z=.381+.228*Math.sin(pi*j/10)
               box(X,3.013,Z,.026,4.78,.026,stone)
             }
             for(let j=0;j<24;j++){
               const dx=s*(2.45+j*.263)
               k.sphere(dx,10.73+.142*Math.cos(j*.84),.114,.141,.164,.123,stone)
             }
             for(let j=0;j<5;j++){
               const dx=s*(.41+j*.411)
               k.sphere(dx,6.65+.22*Math.sin(j),.156,.251,.51,.177,stone)
               k.sphere(dx,7.22+.22*Math.sin(j),.176,.173,.183,.173,bone)
             }
           }
         }
         plaque(0,10.74,.092,4.45,.844,m.stein)
         if(hi)for(let j=-28;j<=28;j++)box(j*.323,11.49,.22,.105,.16,.33,stone)
       }
     })
   })
   k.phases(function colonnade(){
     rim(ox,17.68,19.48,25.52,47.78,.78,bone,.36)
     if(hi){
       const urn=new T.LatheGeometry([[.29,0],[.29,.12],[.16,.25],[.327,.41],[.36,.66],[.27,.84],[.33,.92],[.01,1.03]].map(p=>new T.Vector2(...p)),9)
       for(let j=-3;j<=3;j++)k.add(urn,stone,new T.Matrix4().makeTranslation(ox+j*3.02,48.55,30.2))
       for(const s of both)for(let j=0;j<6;j++)k.add(urn,stone,new T.Matrix4().makeTranslation(ox+s*9.43,48.55,6.3+3.93*j))
     }
     for(const s of both)group(ox+s*9.56,0,17.7,A*s,()=>hallFace(25.2,16.8,47.78,8,4,2))
   })
   k.phases(function campanile(){
     box(ox,53.74,15.51,15.52,11.97,18.48,brick)
     around(ox,15.51,15.91,18.89,(L,i)=>{
       hallFace(L,47.72,59.72,3,3,2)
       if(mid)for(let j=0;j<=6;j++){
         const X=(j/6-.5)*(L-.7)
         box(X,53.81,.084,.46,11.58,.39,bone)
         if(hi){
           box(X,59.16,.114,.72,.36,.49,stone)
           box(X,59.37,.114,.84,.13,.52,bone)
         }
       }
     })
     rim(ox,15.51,16.42,19.35,59.58,.47,bone,.49)
     box(ox,61.78,15.11,11.62,4.11,13.92,stone)
     box(ox,66.01,15.11,6.42,4.87,7.11,bone)
     if(mid)around(ox,15.11,6.44,7.13,L=>{
       for(let j=-1;j<=1;j++)box(j*1.73,66.1,.036,1.1,3.28,.093,shade)
       for(const t of both)box(t*(L/2-.3),66.17,.112,.58,4.21,.42,stone)
     })
     box(ox,68.39,15.11,7.46,.53,7.81,green)
     k.add(new T.CylinderGeometry(.93,5.3,4.07,4).rotateY(pi/4).translate(ox,70.65,15.11),green)
     k.rod(ox,72.52,15.11,ox,74.15,15.11,.49,green,8)
     if(mid)k.sphere(ox,74.22,15.11,.52,.47,.52,bronze)
   })
   function hallFace(L,a,b,rows,count,pairs){
     const H=(b-a)/rows,pitch=(L-.46)/count
     plane(0,(a+b)/2,-.014,L,b-a,brick)
     for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
       const x=(j+.5-count*.5)*pitch
       for(let p=0;p<pairs;p++){
         const X=x+(p-.5)*Math.min(1.91,pitch*.363),y=a+H*i+H*.227,w=Math.min(1.49,pitch*.308)
         sheet(X,y,.021,w,H*.58,m.warm,1,1,(j+3*i+p)%8)
         if(hi){
           box(X,y+.293*H,.079,w,.086,.103,lead)
           box(X,y,.064,w+.29,.139,.22,bone)
           for(const s of both)box(X+w*s/2,y+H*.29,.052,.092,H*.59,.132,stone)
         }
       }
     }
     if(mid)box(0,b-.07,.041,L,.25,.36,bone)
   }
 }

 registry.centralParkTower=tower(['1090180'],centralParkTower)
 // The planimetric building layer stops short of the original 1780 Broadway
 // street wall, preserved as the west side of the flagship store.
 registry.centralParkTower.walls=[[[-51.97,.87],[-45.74,16.23],[-41.58,16.23],[-41.58,.87]]]
 function centralParkTower({k,T,m,box,plane,group,mid,hi,sheet,plaque,around,rim,edge,ring,deck,line,verticals,podiumGlass,doors}){
   const grilles=k.shared.cptLouvers ||= new T.MeshStandardMaterial({map:k.tex(192,256,(c,w,h)=>{
     const g=c.createLinearGradient(0,0,w,0)
     for(const [t,col] of [[0,'#34404e'],[.03,'#adc4d3'],[.05,'#bbc2c9'],[.09,'#475965'],[.62,'#567180'],[.79,'#566671'],[.93,'#80929c'],[1,'#222933']])g.addColorStop(t,col)
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let j=0;j<32;j++){
       c.fillStyle='#0f253994';c.fillRect(0,8*j,w,3)
       c.fillStyle='#bfc4c850';c.fillRect(0,8*j+3,w,1)
     }
   }),roughness:.41,metalness:.18})
   grilles.map.wrapS=grilles.map.wrapT=T.RepeatWrapping
   // The key plans for residences A32 / E54-69 / Simplex110-125 show the
   // western blade, the projecting grand salon and the upper corner terraces.
   const trunk=[[10.43,16.05],[33.27,16.05],[33.27,-20.96],[10.43,-20.96]]
   const cant=[[10.43,16.05],[33.27,16.05],[33.27,6.45],[41.87,6.45],[41.87,-17.37],[33.27,-17.37],[33.27,-20.96],[10.43,-20.96]]
   const center=[[10.43,7.72],[33.27,7.72],[33.27,6.45],[41.87,6.45],[41.87,-17.37],[33.27,-17.37],[33.27,-20.96],[10.43,-20.96]]
   const upper=[[13.66,6.59],[35.96,6.59],[35.96,.08],[41.87,.08],[41.87,-15.88],[33.27,-15.88],[33.27,-20.96],[15.35,-20.96],[15.35,-15.87],[10.43,-15.87],[10.43,2.12],[13.66,2.12]]
   const cap=[[15.35,1.94],[34.25,1.94],[34.25,-15.87],[33.31,-15.87],[33.31,-20.96],[15.35,-20.96]]
   k.phases(function lowerTower(){envelope(trunk,36.9,88,11)})
   k.phases(function projectingWing(){
     envelope(cant,88,177.4,20)
     deck(cant,87.96,trim,false)
     envelope(cant,177.4,184.05,1,true)
   })
   k.phases(function centerTier(){
     envelope(center,184.05,285,22)
     envelope(center,285,296.7,1,true)
   })
   k.phases(function terraceTier(){
     envelope(upper,296.7,429.38,28)
     deck(upper,296.66,trim,false)
   })
   k.phases(function crown(){
     // The crown is glazed between tall exposed steel jambs. Dark louvres
     // are confined to actual ventilation slots, with a silver top edge.
     envelope(cap,429.38,472.4,8,false,true)
     const wing=[[-8.28,-8.04],[10.42,-8.04],[10.42,-20.96],[-8.28,-20.96]]
     envelope(wing,36.9,118.48,17)
     envelope(wing,118.48,125.81,1,true)
     box(1.49,126.46,-15.42,11.81,1.34,6.46,slate)
   })
   k.phases(function screens(){
     if(mid){
       for(let j=0;j<3;j++)box(-2.42+3.91*j,127.2,-15.54,3.24,.25,4.6,shade)
       around(1.22,-14.66,18.5,12.32,L=>box(0,126.27,0,L,.91,.097,trim))
       // Stainless reveals and soffit on the projecting wing.
       group(37.57,87.92,-5.46,0,()=>{
         box(0,0,0,8.62,.12,23.84,m.nickel)
         if(hi)for(let j=0;j<46;j++)box(0,-.075,(j-22.5)*.507,8.46,.04,.019,shade)
       })
       // Narrow maintenance ledges and steel screens on the two exposed
       // roof plates. Leave the stepped corner terraces open to the sky.
       ring(upper,(L,j)=>{
         if([6,7,9].includes(j))return
         box(0,429.92,-.12,L,.966,.136,m.nickel)
         if(hi)box(0,430.44,-.084,L,.078,.189,slate)
       })
       for(let s of both){
         box(24.57+s*5.14,472.73,-8.47,6.66,.62,12.48,shade)
         for(let i=0;i<7;i++)box(24.57+s*5.14,473.08,-13.42+i*1.61,6.15,.19,.668,lead)
       }
       ring(cap,L=>box(0,472.976,-.152,L,1.13,.204,m.nickel))
     }
   })
   function envelope(v,y,Y,rows,mechanical=false,crown=false){
     const h=Y-y
     ring(v,(L,j)=>{
       const n=Math.max(1,Math.round(L/(mechanical?1.86:1.58)))
       const horizon=Math.abs(v[j][0]-v[(j+1)%v.length][0])>.25
       const stripe=!horizon||crown
       if(crown){
         sheet(0,y,0,L,h,m.clear,n,rows,j%8)
         const fins=Math.max(1,Math.round(L/2.35))
         if(L>8)for(let u=1;u<fins;u++){
           const x=L*(u/fins-.5)
           if(mid){
             box(x,y+h*.5+.576,.063,.532,h-1.593,.219,0x3d5261)
             for(let s of both)box(x+.253*s,y+h*.5+.609,.219,.155,h-1.45,.38,m.nickel)
             if(hi){
               box(x,y+h*.5+.641,.199,.075,h-1.415,.103,trim)
               for(let q=0;q<rows;q++)box(x,y+1.375+q*(h-1.375)/rows,.263,.563,.123,.148,lead)
             }
           }else plane(x,y+h*.5+.665,.09,.432,h-1.33,0x829aad)
         }
         if(mid){
           for(let q=1;q<rows;q++)box(0,y+h*q/rows,.024,L,.112,.072,slate)
           box(0,Y-.339,.135,L,.371,.312,m.nickel)
           box(0,y+.949,.061,L,.233,.238,trim)
           box(-L*.5+.103,y+h*.5,.123,.23,h,.341,m.nickel)
         }
         return
       }
       if(mechanical)sheet(0,y,0,L,h,grilles,n*8,rows*8)
       else sheet(0,y,0,L,h,m.clear,n,rows,j%8)
       if(mid){
         box(0,Y-.065,.017,L,.128,.091,m.nickel)
         if(hi)verticals(L,y,h,n,stripe?.079:.043,.037,stripe?trim:slate,.102)
         if(mechanical){
           box(0,y+.181,.067,L,.32,.189,m.nickel)
           box(0,Y-.29,.068,L,.267,.203,m.nickel)
           box(-L*.5+.122,y+h*.5,.053,.24,h,.21,m.nickel)
         }else if(!hi&&stripe&&L>4){
           for(let q=1;q<n;q+=3)box((q/n-.5)*L,y+h*.5,.115,.142,h,.189,m.nickel)
         }
         if(hi||horizon&&!mechanical)for(let q=1;q<rows;q++){
           const t=y+(q/rows)*h
           box(0,t,.034,L,horizon ? .123:.063,.064,horizon?m.nickel:shade)
           if(hi&&!mechanical)box(0,t-.179,.019,L,.199,.033,stripe?slate:0x8e9ca9)
         }
         if(hi&&stripe&&!mechanical){
           for(let q=1;q<n;q+=3)box((q/n-.5)*L,y+h*.5,.115,.128,h,.187,m.nickel)
         }
         if(hi&&mechanical&&!crown){
           for(let p=0;p<14;p++)box(0,y+(p+.5)*h/14,.013,L,.062,.085,shade)
         }
       }
     })
     deck(v,Y,shade)
   }
   // Store interiors sit a little behind the undulating glass. Floor-edge
   // reflections and displays parallax separately when walking along the pavement.
   let inside,shop
   k.phases(function displayMap(){
     if(mid){
       inside=k.shared.rowDisplays ||= new T.MeshStandardMaterial({
         map:k.tex(1024,256,(c,W,H)=>{
           const rand=k.rng(178057),palette=['#774938','#716152','#b59874','#f0e8d7','#403f43','#a74538','#455262','#5d765f']
           const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
           const g=c.createLinearGradient(0,0,0,H)
           g.addColorStop(0,'#746352');g.addColorStop(.17,'#dad4c8');g.addColorStop(.52,'#dfd3bd')
           g.addColorStop(.64,'#988571');g.addColorStop(.87,'#6d594e');g.addColorStop(1,'#a89986')
           fill(0,0,W,H,g)
           for(let q=0;q<18;q++){
             fill(q*60,68,2,1,'#feeee2');fill(q*60+24,93,4,2,'#fffff6')
             fill(q*60+23,96,7,6,'#fff5ce9d')
           }
           for(let p=0;p<8;p++){
             let x=128*p
             fill(x,112,5,111,'#746755');fill(x+3,112,1,111,'#534b45')
             if(p%3===0){
               for(let j=0;j<4;j++){
                 const y=146+j*25
                 fill(x+6,y,111,4,'#584434');fill(x+7,y+4,109,2,'#fcdf9d')
                 for(let a=0;a<5;a++){
                   let w=9+rand()*10,h=7+rand()*9
                   fill(x+9+a*22,y-h,w,h,palette[Math.floor(rand()*8)])
                 }
               }
             }else{
               fill(x+16,166,98,2,'#332e29')
               for(let j=0;j<14;j++){
                 const X=x+14+j*6.4,Y=203+rand()*19
                 c.beginPath();c.moveTo(X,179);c.lineTo(X+6,170);c.lineTo(X+16,176);c.lineTo(X+13,Y);c.lineTo(X+1,Y)
                 c.fillStyle=palette[Math.floor(rand()*8)];c.fill()
                 fill(X+7,167,1,5,'#4d4840');fill(X+4,175,2,Y-179,'#2018053d')
               }
               fill(x+27,224,81,4,'#302725')
             }
           }
           fill(0,248,1024,8,'#393b39')
         }),roughness:.6,emissive:0xffd7b0,emissiveIntensity:.023
       })
       inside.map.wrapS=T.RepeatWrapping
       shop=k.shared.rowGlass ||= new T.MeshStandardMaterial({
         color:0x638299,transparent:true,opacity:.39,roughness:.21,depthWrite:false
       })
       shop.customProgramCacheKey=()=>'NordstromRipple'
       shop.onBeforeCompile=s=>{
         window.CityTowerGlazing?.environment(k,s)
         s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 d57=normalize(vViewPosition);
           vec3 r57=inverseTransformDirection(reflect(-d57,normal),viewMatrix);
           float a57=pow(1.-abs(dot(d57,normal)),2.);
           float h57=smoothstep(.04,.44,r57.y);
           #ifdef TOWER_OPTICS
           vec3 point57=cameraPosition-inverseTransformDirection(d57,viewMatrix)*length(vViewPosition);
           vec2 spread57=vec2(length(fwidth(point57)),length(fwidth(d57)));
           vec3 reflection57=tgVista(point57,inverseTransformDirection(normal,viewMatrix),r57,.97,.36,spread57)*vec3(.445,.48,.52);
           #else
           vec3 reflection57=mix(vec3(.097,.124,.155),vec3(.26,.39,.57),h57);
           #endif
           diffuseColor.a=.43+.35*h57+.18*a57;
           outgoingLight=reflection57*(.78+.33*a57)+outgoingLight*.14;
           #include <opaque_fragment>`)
       }
     }
   })
   k.phases(function retailDeck(){
     // Retail plinth and outdoor amenity deck.
     const base=[[-12.01,30.75],[33.22,30.75],[33.22,-30.63],[-25.79,-30.63],[-25.79,.86],[-41.8,.86],[-41.8,16.15],[-12.01,16.15]]
     deck(base,36.89,floor)
     ring(base,(L,j)=>{
       if(j===0||j===2)return
       plane(0,18.445,0,L,36.89,cement)
       if(mid&&j!==5){
         for(let p=0;p<6;p++)box(0,5.5+p*6.02,.016,L,.17,.137,shade)
       }
     })
   })
   // Undulating insulated glass alternates between crests and hollows. The
   // subdivisions have actual changing normals for moving reflections.
   k.phases(function southFront(){
     group(10.605,0,30.76,0,()=>store(45.23,true))
   })
   k.phases(function northFront(){
     group(3.715,0,-30.63,pi,()=>store(59.01,false))
   })
   function store(L,front){
     const n=front?11:14,segment=hi?12:mid?5:2
     const bottom=5.88,H=(36.89-bottom)/5
     const pt=q=>[(q/n-.5)*L,-.45-.413*Math.cos(q*2*pi)]
     for(const t of both)box(t*(L/2-.08),21.31,-.466,.16,31.1,.953,trim)
     for(let first=0;first<n*segment;first+=3*segment)k.phases(function curtainWave(){
       for(let j=first;j<Math.min(first+3*segment,n*segment);j++){
         const a=pt(j/segment),b=pt((j+1)/segment)
         edge(...a,...b,W=>{
           sheet(0,bottom,0,W,36.89-bottom,mid?shop:m.clear,1,5)
           if(hi){
             if(j%segment===0||j%segment===segment*.5)box(-W*.5,21.38,.021,.065,31,.128,slate)
             for(let j=0;j<=5;j++)box(0,bottom+j*H,.023,W+.022,.113,.162,slate)
           }
         })
       }
     })
     k.phases(function entry(){
       if(mid){
         for(let j=0;j<=5;j++){
           box(0,bottom+j*H,-1.25,L,.172,1.28,m.nickel)
           if(j<5)sheet(0,bottom+j*H,-1.82,L,H,inside,(front?17:23)+j*.913,8,1.5+j*3.37)
         }
         for(const s of both)box(s*(L*.5-.055),21.31,-1.23,.11,31,1.52,trim)
       }
       if(mid){
         sheet(0,.04,-1.11,L,bottom,inside,front?18:24,8)
         sheet(0,.04,-.13,L,bottom,shop,n*2,1)
         verticals(L,0,bottom,n*2,.093,-.045,m.nickel,.175)
         box(0,.123,-.47,L,.236,1.21,slate)
         if(hi)for(const s of both){
           box(s*(L/2-.12),2.94,-.74,.24,5.88,1.45,m.nickel)
           box(s*5.91-6.51,2.09,-.47,.64,4.26,1.22,shade)
         }
       }else podiumGlass(L,0,bottom,n*2,1,m.deep,m.nickel)
       if(front){
         group(-6.51,0,0,0,()=>{
           doors(9.78,4.16,m.nickel,null,false)
           box(.65,4.93,.84,33.67,1.63,2.61,trim)
           if(mid){
             plaque(0,4.94,2.165,12.81,1.39,m.nord)
             box(.65,4.09,.88,33.68,.086,2.59,m.nickel)
             if(hi)for(let l=0;l<18;l++)box((l-8.5)*1.21,4.027,1,.068,.055,1.93,m.light)
           }
         })
         group(15.59,0,0,0,()=>{
           doors(5.79,4.64,m.copper,m.cpt)
           if(mid)for(const s of both){
             box(s*4.15,2.89,.104,1.68,5.78,.45,lead)
             if(hi)for(let j=0;j<9;j++)box(s*4.15+.138*(j-4),2.89,.374,.032,5.78,.091,m.copper)
           }
         })
       }else{
         group(-15.6,0,0,0,()=>doors(6.02,4.5,m.copper,m.cpt))
         group(9.83,0,0,0,()=>doors(7.79,4.51,m.nickel,m.nord))
       }
     })
   }
   k.phases(function broadway(){
     // The retained brick-and-limestone front at 1780 Broadway.
     const bf=[[-45.74,16.23],[-38.4,16.23],[-38.4,.87],[-51.97,.87]]
     deck(bf,46.27,shade)
     ring(bf,(L,j)=>{
       if(j!==3){
         plane(0,23.14,0,L,46.27,0x8e5541)
         return
       }
       podiumGlass(L,0,8.68,6,2,m.warm,m.copper)
       doors(4.04,4.12,lead,null,false)
       plane(0,27.47,-.05,L,37.59,0x985542)
       for(let l=0;l<10;l++){
         const y=9.31+l*3.64
         for(let p=-1;p<=1;p++){
           const X=L*p*.303
           sheet(X,y,.066,L*.245,2.81,m.warm,3,1,(l+p+9)%8)
           if(hi){
             box(X,y,.085,L*.26,.209,.34,bone)
             for(const s of both){
               box(X+s*L*.041,y+1.41,.13,.074,2.82,.147,lead)
               box(X+s*L*.124,y+1.41,.163,.19,3.64,.35,bone)
             }
           }
         }
       }
       for(const h of [8.96,16.06,38.1,45.8])box(0,h,.11,L,.48,.69,stone)
       if(mid){
         for(const s of both)box(s*(L/2-.33),22.9,.019,.59,45.75,.45,stone)
         for(let q=0;q<22;q++)box((q-10.5)*.74,45.28,.26,.22,.54,.36,bone)
         box(0,46.17,.16,L+.26,.22,1.07,bone)
         for(let j=0;j<3;j++)box((j-1)*L*.303,4.42,.111,.12,8.84,.28,bone)
       }
     })
     if(mid){
       box(-12.71,37.22,-13.21,19.53,.67,22.81,0xada69d)
       box(-13.01,37.574,-12.31,9.4,.08,14.11,0x58929b)
       for(let j=0;j<9;j++)box(-19.57,37.7,-20.2+j*1.94,2.66,.18,.91,bone)
       for(let j=0;j<6;j++)box(10.72,37.34,19.78+j*1.31,40.32,.93,.66,0x556344)
     }
   })
 }

 
 // Addition at West 57th and Central Park South. Heights and setback bands in
 // metres, relative to each survey footprint. Only the ground row follows grade.
 registry.one57=tower(['1088565'],one57)
 registry.one57.phased=true
 registry.one57.phaseMid=true
 const oneDoors=[[-14.41,3.41,13.1],[8.13,3.79,18.7]]
 registry.one57.init=function(k,b){
   const h=k.height||(()=>0),Y=h(b.x,b.z),C=Math.cos(b.ry),S=Math.sin(b.ry)
   this.walk=(x,z,y)=>{
     if(y<5&&z>30.5&&z<32.27&&x>-21.58&&x<26.96)
       return h(b.x+x*C+z*S,b.z+z*C-x*S)-Y+.036
   }
   this.block=(x,z)=>{
     if(z<30.5||z>32.02||x<-21.59||x>27)return false
     if(z<30.93)return true
     for(const [u,w] of oneDoors)if((Math.abs(x-u)-w)**2+(z-31.47)**2<.532**2)return true
     return false
   }
 }
 registry.solow=tower(['1035071'],solow)
 registry.solow.ignoreBins=['1035071']
 registry.solow.walls=[[[-38.74,-22.37],[-38.74,23.31],[38.74,23.31],[38.74,-22.37]], [[-.66,26.71],[.66,26.71],[.66,28.27],[-.66,28.27]]]
 // Keep the service strip against the west cheek clear. The middle path
 // runs north/south between two rows of café seats and planted beds.
 const westSeats=[[-43,-16.85,1],[-43,-6.06,1],[-43,6.18,1],[-43,16.74,1],
   [-55,-16.06,1],[-55,.41,1],[-55,16.03,1],[-43,-11.37,0],[-43,11.39,0],
   [-54.73,-10.43,0],[-54.73,-5.74,0],[-54.73,5.91,0],[-54.73,10.71,0]]
 for(const [x,z,bed] of westSeats){
   const w=bed?1.35:.98,D=bed?1.94:1.22
   registry.solow.walls.push([[x-w,z-D],[x+w,z-D],[x+w,z+D],[x-w,z+D]])
 }
 registry.essex=tower(['1023760'],essex)
 registry.hampshire=tower(['1023759'],hampshire)
 registry.cps220=tower(['1090184'],cps220)
 registry.towerVerre=tower(['1090777'],verre)

 // Polygon panels for inclined walls and curved parapets. UV width is in
 // multiples of eight bays. Local face normals drive the sky reflection.
 function fittings(d,b){
   const {k,T,m,hi,mid,group:G,box:B,plaque,sheet,verticals,doors,ring,deck}=d
   const h=k.height||(()=>0),Y=h(b.x,b.z),C=Math.cos(b.ry),S=Math.sin(b.ry)
   const grade=(x,z)=>h(b.x+x*C+z*S,b.z+z*C-x*S)-Y
   const text=(t,c='#f6dfb3',bg='#262528',font='46px Georgia')=>m[t]||=(m.letters(t,c,bg,font))
   const flex=new T.PlaneGeometry(),M=new T.Matrix4()
   function panel(a,b,c,d,mat,n=8,rows=8,u=0,v=0){
     const p=flex.attributes.position,t=flex.attributes.uv
     p.setXYZ(0,...d);p.setXYZ(1,...c);p.setXYZ(2,...a);p.setXYZ(3,...b)
     t.setXY(0,u/8,(v+rows)/8);t.setXY(1,(u+n)/8,(v+rows)/8)
     t.setXY(2,u/8,v/8);t.setXY(3,(u+n)/8,v/8)
     flex.computeVertexNormals()
     k.add(flex,mat)
   }
   // Four-by-eight sprung sash or casement atlas with the spandrels, returns,
   // and blinds drawn into one texture. Deeper profiles are modeled up close.
   const building=[]
   function stonewall(kind){
     const key='cps'+kind
     if(m[key]||building[kind])return m[key]||building[kind]
     const rand=k.rng(220+kind),map=k.tex(512,1024,(c)=>{
       const cpu='getContextAttributes' in c&&c.getContextAttributes()?.willReadFrequently
       for(let j=0;j<8;j++)k.phases(function windowRow(){
        for(let i=0;i<4;i++){
          const x=i*128,y=j*128,w=kind===2?95:kind===1?75:81,h=kind===2?98:81
          const l=x+(128-w)/2,t=y+(128-h)/2
          const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
          fill(x,y,128,128,['#c9b196','#e0d8c6','#e7dbbf'][kind])
          for(let r=0;r<10;r++){
            fill(x,y+r*12.8,128,1,'#563d3528')
            fill(x+64*(r%2),y+r*12.8,1,12.8,'#35271f19')
            fill(x,y+r*12.8,128,12.8,'rgba(255,255,255,'+(rand()*.089)+')')
          }
          fill(l-4,t-4,w+8,h+8,'#826f5f')
          fill(l-1,t-1,w+2,h+2,'#343835')
          const sky=c.createLinearGradient(0,t,0,t+h),lit=rand()<.047
          sky.addColorStop(0,lit?'#d2b287':'#6c8797')
          sky.addColorStop(.49,lit?'#936d52':'#415360')
          sky.addColorStop(1,lit?'#775044':'#293339')
          fill(l+3,t+3,w-6,h-6,sky)
          if(rand()<.54)fill(l+3,t+3,w-6,(h-6)*rand(),'#afa89e8c')
          fill(l+1,t+1,w-1,8,'#0d15164b')
          fill(l,t+h*.42,w,3,'#242929')
          for(let s of (kind===0?[.5]:[.32,.68]))fill(l+w*s,t,3,h,'#30302f')
          fill(l-6,t+h+3,w+12,6,'#3c302a3d');fill(l-6,t+h+2,w+12,3,'#f1e3c9')
        }
       })
       // Paint the exact same patina in seed order across work slices.
       for(let j=0;j<38000;j+=1900)k.phases(function limestone(){
         for(let i=j;i<j+1900;i++)fillPixel(i)
         if(cpu)c.getImageData(0,0,1,1)
       })
       function fillPixel(i){c.fillStyle=i%2?'#1b1a1911':'#ffffec13';c.fillRect(rand()*512,rand()*1024,1.1,1.4)}
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     const base=new T.MeshStandardMaterial({map,roughness:.594})
     const cut=kind===2?[95,98]:kind===1?[75,81]:[81,81]
     // All setbacks on this building share one wall. Other builders
     // can use it only after the last strip is complete.
     building[kind]=window.CityTowerGlazing?.(k,base,[4,8,cut[0]/256,cut[1]/256],[.236,.277,.296,.307],2)||base
     k.onStageCancel?.(()=>{
       if(m[key]!==building[kind]){map.dispose();map.image.width=0}
     })
     k.phases(function publishStone(){
       m[key]??=building[kind]
       k.prepare?.queueTexture?.(map)
     })
     return building[kind]
   }
   function stoneTier(poly,lo,top,style=0,trimTop=true,omit=-1){
     const face=stonewall(style),height=top-lo,step=style===2?4.12:3.237
     const n=Math.max(1,Math.round(height/step)),wall=[0xbfa689,0xd4cfbb,0xd7cbb6][style]
     const section=(L,i,lo,n,height,seat=0)=>{
       const bays=Math.max(1,Math.round(L/(style===2?3.314:2.827)))
       if(L<1.149||height<2.31)B(0,(top+lo)/2,-.053,L,height,.117,wall)
       else sheet(0,lo,0,L,height,face,bays*2,n,(i%4)*2)
       if(mid&&trimTop)B(0,top-.168,.034,L+.061,.342,.494,style===2?bone:stone)
       if(!mid||L<2.991||height<3) return
       const bay=L/bays
       if(!hi){
         if(height>=10&&bays>=3)for(let j=1;j<bays;j+=style===0?2:3)
           B(bay*(j-bays*.5),(lo+top)*.5,.093,.294,height,.356,wall)
         return
       }
       for(let i=0;i<=bays;i++){
         const x=(i-bays/2)*bay
         B(x,(lo+top)/2,.019,style===0?.237:.256,height,.277,wall)
         if(style===0)B(x,(lo+top+seat)/2,.166,.115,height-seat,.058,0xb08c70)
       }
       for(let j=0;j<n;j++){
         let y=lo+(j+.161)*height/n
         B(0,y,.025,L,.101,.216,style===0?0xc1a287:bone)
         if(style===2)B(0,y-.12,.048,L,.077,.153,0x9e9381)
       }
     }
     // The entrance builder supplies the first window row along 59th.
     ring(poly,(L,i)=>i===omit?section(L,i,lo+height/n,n-1,height-height/n,.046):section(L,i,lo,n,height,omit>=0?.046:0))
     deck(poly,top,shade)
   }
   function terrace(x,y,z,w,slope=0,rail=lead,pots=0){
     if(!mid)return
     G(x,y,z,slope,()=>{
       B(0,.17,.274,w,.36,.334,stone)
       B(0,.371,.274,w+.033,.088,.379,bone)
       B(0,1.074,.278,w,.082,.082,rail)
       const n=Math.ceil(w/(hi?.89:2.364))
       for(let i=0;i<=n;i++)B((i/n-.5)*(w-.081),.713,.28,.054,.701,.06,rail)
       if(!hi)return
       B(0,.571,.278,w,.043,.047,rail)
       const r=k.rng(151+Math.round(y*47)),leaves=birch(k,T)
       for(let j=0;j<pots;j++){
         const a=(j%2?1:-1)*(w*.5-1.413-Math.floor(j/2)*2.37)
         B(a,.344,1,1.942,.68,.831,0x65554a)
         B(a,.678,1,1.974,.111,.887,0x897965)
         for(let t=0;t<13;t++)
           k.plane(a+1.735*(r()-.5),.86+.281*r(),1+.412*(r()-.5),1.221,1.511,leaves,pi*r(),.242*(r()-.5),1.07*(r()-.5))
       }
     })
   }
   const glass=hi&&window.CityShopDepth?.(k),pane=glass?new T.PlaneGeometry():null
   if(pane)pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
   function interior(x,width,height,lo,z,room){
     if(!glass)return
     glass.userData.encode(pane,x,lo,lo+height,width,0,room)
     k.add(pane,glass,M.makeScale(width,height,1).setPosition(x,lo+height/2,z))
   }
   function lobby(x,z,yaw,L,H,label,col,metal,w=6,mode=0,design=''){
     const y=grade(x,z)
     G(x,y,z,yaw,()=>{
       const n=Math.max(1,Math.floor((L-w)/8)),step=(L-w)*.5/n
       B(0,(H-2-y)/2,-.273,L,H+2-y,.421,col)
       B(0,H-y-.184,.069,L,.374,.416,metal)
       if(!mid)return
       for(let s of both)for(let i=0;i<n;i++){
         const p=s*(w/2+step*(i+.5)),u=p*Math.cos(yaw),v=-p*Math.sin(yaw)
         const dy=grade(x+u,z+v)-y
         const WW=step*(mode===1?.697:.904)
         G(p,dy,0,0,()=>{
           const hiY=Math.min(H-.896-y-dy,mode===1?4.891:5.65)
           sheet(0,-.36,.011,WW,hiY+.36,m.deep,3,1)
           // Continue the room across adjoining windows so the lobby reads
           // as a gallery rather than a row of independent service desks.
           const along=mode===1?1:Math.min(3,n)
           const count=Math.min(along,n-along*Math.floor(i/along))
           const restaurant=mode===1&&w>8&&Math.abs(yaw)>2&&s===1
           interior(0,WW,hiY,0,.048,{x:(count*.5-i%along-.5)*step*s,w:count*step,h:hiY,j:restaurant?9:8,seed:14213+Math.floor(i/along)+17*s+Math.round(w*884),entrySide:0})
           B(0,.106,.134,WW,.452,.267,metal)
           for(const t of both)B(t*WW*.5,hiY/2,.096,.127,hiY,.151,metal)
           if(hi){
             B(0,hiY-.064,.117,WW,.196,.24,metal)
             B(0,hiY-.127,.203,WW,.074,.13,m.light)
             B(0,3.58,.082,WW,.12,.117,metal)
             B(0,hiY/2,.109,.106,hiY,.12,metal)
             if(mode===1){
               B(0,.408,.165,WW+.129,.366,.464,stone)
               for(let j of both)B(j*WW*.279,2.433,.127,.112,3.823,.112,lead)
               for(let j=0;j<7;j++)B(s*(step*.5-(i===n-1?step*.061:0)),.498+.679*j,.103,step*(i===n-1?.122:.239),.647,.316,bone)
               for(let j of both){
                 B(j*(WW*.5-.136),2.56,.167,.07,4.69,.08,bronze)
                 for(let t=0;t<5;t++)B(j*WW*.25,3.75+t*.19,.193,WW*.47,.037,.063,metal)
               }
             }
           }
         })
       }
       doors(w,4.552,metal,null,false)
       const villa=design==='villa',canvas=design==='150',hotel=design==='essex'
       const D=villa?3.167:mode===1?3.91:2.795
       if(villa){
         // Translucent green return with a curved outer edge over the villa.
         const glass=0x8ba7a1,n=9
         for(let i=0;i<n;i++){
           const u=(i+.5)/n-.5,v=D-.55*u*u*4,a=w*1.182/n
           B(u*n*a,4.207,v*.5,a-.018,.135,v,glass)
           B(u*n*a,4.197,v,a+.064,.154,.081,bronze,Math.atan(4.4*u/(a*n)))
           B(u*n*a-a*.5,4.09,v*.5,.058,.151,v+.071,bronze)
         }
         B(0,3.459,.187,w,.537,.083,metal)
         plaque(0,3.458,.235,w-.022,.493,label)
       }else{
         B(0,canvas?4.648:4.296,D/2,w+.861,canvas?.115:.29,D+.299,col,0,canvas?.212:0)
         B(0,4.167,D+.089,w+.918,.761,.193,canvas?chalk:metal)
         plaque(0,4.165,D+.193,canvas?1.263:w+.521,.724,label)
         if(canvas)for(let s of both) B(s*(w*.5+.403),4.429,D/2,.081,.826,D+.073,0xe3dfd3,0,.104)
         if(hotel){
           B(0,4.487,D+.2,w+.932,.051,.046,gold)
           B(0,3.828,D+.2,w+.922,.041,.046,gold)
         }
       }
       if(!hi)return
       if(!villa){
         B(0,4.092,D*.5,w-.106,.158,D-.178,m.light)
         for(let j=-3;j<=3;j++)B(j*w/7,3.968,D*.5,.073,.112,D-.139,metal)
       }
       for(const s of both){
         const x=s*(w*.5+.17)
         if(!canvas)k.rod(x,4.311,D-.57,x,6.037,.057,.048,metal,7)
         B(x,2.448,.179,.257,1.376,.33,metal)
         B(x,2.448,.316,.179,1.119,.142,m.light)
         if(mode===1){
           for(let q=0;q<4;q++)B(x,.312+.653*q,.1,.511,.633,.32,stone)
           B(x,2.83,.381,.201,.926,.226,m.light)
           for(const a of both){
             B(x+a*.135,2.83,.459,.043,1.021,.124,bronze)
             B(x,2.83+a*.502,.384,.348,.089,.36,bronze)
           }
           if(hotel){
              const xp=s*(w*.5+.98)
              B(xp,1.344,.244,.967,2.912,.451,bronze)
              B(xp,1.721,.482,.862,1.126,.051,lead)
              parkTablet(k,m)(0,xp,1.822,.515,.753,.442)
              for(let i=0;i<5;i++)B(xp+.137*(i-2),2.794-.167*Math.abs(i-2),.453,.092,1.016,.107,gold)
           }
           for(let t=0;t<5;t++)B(x+s*(.412+.087*t),2.943,.235,.064,5.719,.162,hotel?bronze:stone)
           const u=s*(w*.5+.634)
           for(let j=0;j<4;j++)B(u,.101+j*.162,.821,.428+j*.086,.161,.463+j*.081,canvas?bone:lead)
           const r=k.rng(s*375+15111),leaf=birch(k,T)
           for(let j=0;j<21;j++)k.plane(u+.362*(r()-.5),.98+.439*r(),.827+.388*(r()-.5),.83,.99,leaf,r()*pi,.515*(r()-.5),1.12*(r()-.5))
         }
       }
     })
   }
   return {grade,panel,stonewall,stoneTier,text,interior,lobby,terrace}
 }
 const rect=(l,r,n,s)=>[[l,s],[r,s],[r,n],[l,n]]


 function one57Arrival(d,f){
   const {k,m,T,hi,mid,box:B,group:G,plaque,line,sheet}=d
   const {grade,panel,interior,text}=f
   const black=0x181d22,etch=0x434b4f,brass=0xb59260
   const glow=mid&&(m.opaline57 ||= new T.MeshStandardMaterial({color:0xf9fbff,emissive:0xfff8e9,emissiveIntensity:.71,roughness:.38}))
   // A narrow apron follows the falling grade. Do not level the public path.
   const p=(x,z,y=.036)=>[x,grade(x,z)+y,z]
   const slab=(l,r,n,s,mat,Y)=>panel(p(l,s,Y),p(r,s,Y),p(r,n,Y),p(l,n,Y),mat)
   sheet(2.705,-1.36,30.63,48.59,10.56,mid?m.onyx:m.deep,30,2)
   if(!mid){
     G(-15.15,0,-30.46,pi+.013,()=>sheet(0,-1.36,0,22.9,10.56,m.deep,14,2))
     return
   }
   {
     const count=hi?40:8,step=48.54/count
     for(let j=0;j<count;j++){
       const r=26.96-step*j,l=r-step
       slab(l,r,30.52,32.27,j%5===2?0x8a8680:0x908c88)
       panel(p(l,32.27,-.26),p(r,32.27,-.26),p(r,32.27),p(l,32.27),shade)
       if(hi){
         slab(l,l+.017,30.7,32.27,etch,.042)
         slab(l+.023,r-.012,32.148,32.182,etch,.043)
       }
     }
     for(let j=0;j<=30;j++){
       const x=-21.55+j*1.617
       B(x,7.107,30.697,.051,4.186,.142,m.nickel)
     }
     B(2.71,9.137,30.711,48.54,.113,.222,m.nickel)
   }
   // Retail with the 25-foot frontage and 15-foot display in the leasing
   // plan. A shared depth volume runs through the panes of each window.
   function frontage(l,r,n,j){
     const w=(r-l)/n,H=4.22
     for(let i=0;i<n;i++){
       const x=l+(i+.5)*w,y=grade(x,30.78),h=H-y+.33
       G(x,y,30.63,0,()=>{
         sheet(0,-.16,.035,w,h+.16,j?m.deep:m.onyx,1,1,i)
         if(j)interior(0,w-.056,h,0,.052,{x:(r+l)/2-x,w:r-l,h,j,seed:15771+n,entrySide:0})
         B(w*.5-.036,h/2-.168,.102,.068,h+.33,.14,etch)
         B(0,.026,.099,w-.012,.38,.163,black)
         if(hi){
           B(0,.226,.119,w-.026,.037,.145,m.nickel)
           B(w*.5-.044,h*.5,.168,.015,h,.025,m.nickel)
           if(j)B(0,h-.083,.163,w-.024,.055,.093,m.light)
         }
       })
     }
     B((r+l)/2,4.776,30.718,r-l,.516,.178,black)
   }
   frontage(-21.57,-18.85,2,0)
   frontage(-9.97,-5.4,3,3)
   frontage(-5.4,3.45,6,0)
   frontage(12.81,19.34,4,0)
   frontage(19.34,26.96,5,1)
   // The two ribbons have separate spans. Their lower surfaces bend back
   // toward the dark glass and their metal noses rise above each arrival.
   function wave(u,y,w,hotel){
     const blades=hotel?12:8,n=hi?blades*2:blades,steps=hi?9:5
     const lip=(i,j,top=0)=>{
       const f=i/n-.5,t=A*j/steps,c=Math.cos(t),r=1-Math.sin(t)
       const a=f*(hotel?8.4:7.35)+.29,h=4.198+y+.69*Math.cos(a)+.126*Math.sin(a*2)
       return [u+w*f,9.1-(9.1-h)*c+top*.213*c,30.81+(3.925+.38*Math.cos(a*1.28))*r+top*.213*Math.sin(t)]
     }
     for(let i=0;i<n;i++)for(let j=0;j<steps;j++){
       const a=lip(i,j),b=lip(i+1,j),c=lip(i+1,j+1),e=lip(i,j+1)
       const A=lip(i,j,1),D=lip(i+1,j,1),E=lip(i+1,j+1,1),F=lip(i,j+1,1)
       panel(b,a,e,c,glow)
       panel(A,D,E,F,m.bands,blades/n,1/steps,i*blades/n,j/steps)
       if(j===0){
         panel(a,b,D,A,m.nickel)
         if(hi)k.rod(...a,...b,.032,etch,5)
       }
       if(i===0)panel(a,A,F,e,m.nickel)
       if(i===n-1)panel(b,c,E,D,m.nickel)
       if(hi&&i%2===0){
         k.rod(...a,...e,.013,shade,4)
       }
     }
   }
   function urn(x,hotel){
     const Y=grade(x,31.47)
     G(x,Y+.031,31.47,0,()=>{
       k.rod(0,-.045,0,0,.634,0,.331,black,12)
       if(!hi)return
       k.rod(0,.604,0,0,.671,0,.352,etch,12)
       k.rod(0,.653,0,0,.683,0,.312,0x342e23,12)
       const leaf=birch(k,T),rnd=k.rng(2121+Math.round(x*371))
       const H=hotel?1.76:.875
       for(let j=0;j<12;j++){
         const a=j*2.4,t=rnd()
         k.plane(.106*Math.sin(a),.645+H*(.155+.426*t),.106*Math.cos(a),.95-.328*t,H*.965,leaf,a,.43*(.34-t),.39*(rnd()-.5))
       }
     })
   }
   function entrance(u,w,span,hotel){
     const y=grade(u,30.92)+.042
     wave(u,y,span,hotel)
     const W=hotel?9.36:8.88,L=hotel?1.84:1.51,H=hotel?3.17:2.95
     const edge=hotel?m.copper:m.nickel
     G(u,y,30.63,0,()=>{
       B(0,2.015,.052,W,5.27,.095,black)
       sheet(0,-.13,.108,5.91,4.15,m.warm,4,1)
       interior(0,5.91,4.02,0,.118,{x:0,w:6.38,h:4.02,j:8,seed:hotel?1492:44275,entrySide:0})
       B(0,3.635,.144,6.015,.885,.075,black)
       const logo=hotel?text('PARK  HYATT','#f1d7b0','#15171a','49px Georgia'):text('O N E 57','#f6efe4','#121719','62px Arial')
       plaque(0,3.614,.191,hotel?3.69:3.22,.565,logo)
       B(0,.045,.161,L*2,.091,.183,edge)
       for(const s of both){
         B(s*L,H*.5,.189,.136,H+.122,.186,edge)
         B(s*.043,H*.5,.143,.078,H,.136,edge)
         B(s*2.979,1.881,.158,.139,4.526,.23,edge)
         B(s*(L+3)*.5,.114,.152,3-L,.245,.139,edge)
         B(s*L*.5,H,.179,L-.052,.106,.154,edge)
         if(!hi)continue
         B(s*L*.5,.177,.185,L-.056,.206,.148,edge)
         B(s*L*.5,H-.116,.174,L-.063,.094,.147,etch)
         B(s*2.845,1.96,.192,.031,3.81,.142,m.light)
         B(s*2.899,1.96,.213,.042,3.81,.056,brass)
         // Handle stays and fine bronze fret on the tall hotel leaves.
         for(const v of [.693,1.824]){
           k.rod(s*.216,v,.174,s*.216,v,.366,.028,edge,8)
         }
         k.rod(s*.216,.567,.369,s*.216,1.93,.369,.031,edge,10)
         if(hotel){
           for(let j=0;j<7;j++){
             const x=s*(.331+j*.212)
             B(x,H/2,.184,.027,H-.44,.079,brass)
             if(j===6)continue
             for(let i=0;i<4;i++){
               const Y=.28+.659*i,X=x+.106*s
               line(x,Y,X,Y+.328,.235,.028,edge,.044)
               line(X,Y+.328,x,Y+.658,.235,.029,edge,.044)
               line(X,Y+.328,x+.212*s,Y,.226,.028,edge,.044)
               line(X,Y+.328,x+.212*s,Y+.658,.226,.029,edge,.044)
             }
           }
         }else for(const X of [.296,1.326]){
           B(s*X,1.493,.184,.023,2.791,.062,m.light)
         }
       }
       if(hi){
         B(-w,1.556,.155,.746,.48,.113,edge)
         plaque(-w,1.556,.216,1.007,.332,text(hotel?'153':'157','#efd4ae','#191c21','70px Georgia'))
         B(w,1.486,.167,.157,.334,.082,etch)
         B(w,1.559,.217,.101,.091,.016,coal)
         B(w,1.435,.219,.056,.056,.018,m.light)
       }
     })
     slab(u-L-.31,u+L+.31,30.897,33.069,black,.054)
     if(hi){
       slab(u-L-.261,u+L+.261,32.985,33.013,brass,.064)
       for(let s of both)slab(u+s*(L+.24)-.012,u+s*(L+.24)+.012,30.911,32.977,brass,.063)
     }
     for(const s of both)urn(u+s*w,hotel)
   }
   for(const [x,w,L] of oneDoors)k.phases(function arrival(){entrance(x,w,L,x>0)})
   // West 58th Street. Short glass entry beside a screened service wall.
   k.phases(function west58(){G(-15.15,0,-30.46,pi+.013,()=>{
     sheet(0,-1.36,0,22.9,10.56,m.deep,14,2)
     const y=grade(-6.38,-30.68)+.046
     G(-8.77,y,0,0,()=>{
       d.doors(4.36,4.016,m.nickel,null,false)
       B(0,4.184,1.106,4.819,.204,2.368,m.nickel)
       B(0,4.062,1.186,4.406,.066,2.018,m.light)
       plaque(0,3.322,.174,2.51,.411,text('1 6 6','#f4e2c1','#14171b','62px Arial'))
     })
     for(let j=0;j<11;j++){
       const x=-5.825+j*1.56
       B(x,2.311,.068,1.514,5.785,.107,j<7?etch:lead)
       if(hi)for(let i=0;i<18;i++)B(x,1.59+i*.193,.142,1.43,.133,.1,slate,0,.25)
     }
   })})
 }
 function one57(d,b){
   const {m,k,mid,hi,ring,deck,group:G,box:B,sheet,verticals}=d
   const f=fittings(d,b),{panel}=f
   // The flanks have larger, pixel-like blue and silver panels.
   // Keep the developer's broad curtain glazing on the north/south walls.
   if(!m.mosaic){
     const map=k.tex(512,768,(c,W,H)=>{
       const rnd=k.rng(157157)
       for(let i=0;i<16;i++)for(let j=0;j<16;j++){
         const x=i*32,y=j*48,t=rnd()
         c.fillStyle=t<.15?'#afcbd8':t<.24?'#3186a2':t<.48?'#304959':t<.57?'#517589':t<.78?'#809db3':'#d0d6d7'
         c.fillRect(x,y,32,48)
         c.fillStyle='#19313e8e';c.fillRect(x,y,1,48);c.fillRect(x,y,32,1)
         c.fillStyle='#e4ebf095';c.fillRect(x+1,y,1,48)
         if(rnd()>.68){
           c.fillStyle='#12243342';c.fillRect(x+2,y+1,30,8)
         }
       }
     })
     map.wrapS=map.wrapT=k.T.RepeatWrapping
     m.mosaic=new k.T.MeshStandardMaterial({map,roughness:.227,metalness:.165})
     window.CityTowerGlazing?.(k,m.mosaic,[16,16,.344,.396],[.19,.33,.448,.438],5)
   }
   const foot=[[-21.59,30.61],[27,30.63],[27,9.29],[7,9.28],[7,.21],[-3.72,.11],[-3.7,-30.61],[-26.6,-30.31],[-27,-6.39],[-21.59,-6.47]]
   ring(foot,(L,i)=>{if(i!==0&&i!==6)sheet(0,-1.36,0,L,10.56,m.deep,Math.max(1,Math.round(L/2)),2)})
   k.phases(function walk57(){one57Arrival(d,f)})
   const west=[[-21.59,-10.22],[-21.59,30.63],[27,30.63],[27,11.74],[21.81,11.74],[21.81,11.05],[9.4,11.05],[9.4,9.23],[7,9.23],[7,.196],[-3.68,.135],[-3.68,-10.54]]
   const east=[[21.81,11.05],...west.slice(6)]
   // The rear extension steps back twice. Preserve the short wing above
   // 58th Street before reducing to the narrower hotel plate.
   const service=[[-27,-11.7],[-27,-6.39],[-21.59,-6.47],...west.slice(1,-1),[-3.63,-11.9]]
   const courses=[
     [25.9,foot],[53.9,service],[114,west],[147,[west[0],west[1],[21.81,30.63],...east]],
     [219,[west[0],[-21.59,17.86],[6.1,17.86],[6.1,25.1],[21.81,25.1],...east]],
     [285.3,[west[0],[-21.59,17.86],[6.1,17.86],[6.1,11.05],...east.slice(1)]],
     [292.65,[west[0],[-21.59,17.86],[6.1,17.86],[6.1,11.05],[-3.68,11.05],west.at(-1)]]
   ]
   const arcs=[[21.81,27,30.63,114,7.1],[-21.59,21.81,30.63,147,5.4],[6.1,21.81,25.1,219,6.3],[-21.59,6.1,17.86,292.65,7.61]]
   for(const [i,[top,p]] of courses.entries())k.phases(function course(){
    const last=i?courses[i-1][0]:9.2
    const h=top-last
    ring(p,(L,index)=>{
      const n=Math.max(1,Math.round(L/1.619)),rows=Math.round(h/4.03)
      const eastWest=Math.abs(p[index][1]-p[(index+1)%p.length][1])>L*.79
      if(eastWest)sheet(0,last,0,L,h,m.mosaic,n/2,rows/2,(index+top)%8)
      else sheet(0,last,0,L,h,m.bands,n,rows)
      if(!mid||L<.6)return
      if(hi)verticals(L,last,h,n,.094,.046,m.nickel,.083)
      else if(L>3.6)verticals(L,last,h,Math.max(1,Math.round(n*.49)),.094,.046,m.nickel,.083)
      for(let j=1;j<=rows;j+=hi?1:4)B(0,last+h*j/rows-.076,.031,L,.147,.076,slate)
      if(hi&&n>=4)for(let i=0;i<n;i+=3){
        B((i+.48)*L/n-L/2,last+h/2,.056,.146,h,.131,0x647d8e)
      }
    })
    deck(p,top,slate)
   })
   // Rolled transitions at the lip of each setback.
   for(let [l,r,z,y,R] of arcs)k.phases(function return57(){
     const N=hi?16:mid?8:4,point=(x,t)=>[x,y+R*Math.sin(t),z-R*(1-Math.cos(t))]
     const n=Math.round((r-l)/1.62)
     for(let j=0;j<N;j++){
       const a=j*A/N,t=(j+1)*A/N
       panel(point(l,a),point(r,a),point(r,t),point(l,t),m.bands,n,3/N,0,3*j/N)
       for(const x of [l,r]){
         // Two adjacent fan triangles form one proper quad. Avoid placing a
         // collapsed or reversed triangle on every segment at the hip.
         if(j%2===0){
           const next=point(x,Math.min(A,(j+2)*A/N))
           if(x===l)panel(point(x,a),point(x,t),next,[x,y,z-R],m.deep,1,1)
           else panel(next,point(x,t),point(x,a),[x,y,z-R],m.deep,1,1)
         }
         if(mid)k.rod(...point(x,a),...point(x,t),.114,m.nickel,5)
       }
       if(hi)for(let i=1;i<n;i++){
         const x=l+(r-l)*i/n
         k.rod(...point(x,a),...point(x,t),.061,m.nickel,5)
       }
     }
     B((l+r)/2,y+R-.061,z-R-.092,r-l+.091,.153,.23,m.nickel)
     panel([r,y,z-R],[l,y,z-R],[l,y+R,z-R],[r,y+R,z-R],m.bands,n,2)
     if(y>290){
       // Sloping roof of the upper blade. Its high edge is on the park
       // side. The rolled glass joins a raking steel fascia at the ridge.
       const L=-21.59,U=-3.68,F=z-R,N=-10.25,low=y+R,high=306.1
       const P=(u,t,h=0)=>[u,low+(high-low)*t+h,F+(N-F)*t]
       panel(P(L,0),P(U,0),P(U,1),P(L,1),m.bands,11,4)
       panel([U,y,-10.54],[L,y,-10.22],P(L,1),P(U,1),m.bands,11,2)
       panel([L,y,-10.22],[L,y,F],P(L,0),P(L,1),m.mosaic,15,2)
       panel([U,y,F],[U,y,-10.54],P(U,1),P(U,0),m.mosaic,15,2)
       B((L+U)*.5,high-.039,N,U-L+.19,.142,.253,m.nickel)
       for(let X of [L,U])k.rod(...P(X,0),...P(X,1),.119,m.nickel,5)
       if(mid){
         for(let i=1;i<=10;i++){
           const X=L+(U-L)*i/11
           k.rod(...P(X,0,.046),...P(X,1,.046),.055,m.nickel,4)
         }
         for(let j=1;j<=9;j++)k.rod(...P(L,j/10,.059),...P(U,j/10,.059),.052,slate,4)
         for(let X of [L+1.42,U-1.42]){
           k.rod(...P(X,0,.319),...P(X,1,.319),.127,trim,5)
           for(let j=0;j<=5;j++)B(...P(X,j/5,.174),.144,.318,.142,slate)
         }
       }
     }
   })
 }
 // The full 9W57 curtain has one optical map. Adjacent closed blinds form
 // suites, rather than a single 8-bay tile repeated up to the roof. Keep
 // their aggregate brightness in the mip levels seen across the park.
 function solowFilm(k,phase,texture,raster){
    const T=k.T
    const r=k.rng(957),tex=texture(720,840,(g,w,h)=>{
       for(let row=0;row<53;row+=8)phase(function ribbonGlass(){
         for(let j=row;j<Math.min(53,row+8);j++){
           const light=.78+r()*.32
           let shade=0
           for(let i=0;i<45;i++){
              if(i===0||r()<.267)shade=r()<.33?.21+r()*.778:0
              const u=i*16,v=h-16*(j+1)
              const t=Math.round((57+29*r())*light)
              g.fillStyle='rgb('+(t-18)+','+(t-1)+','+(t+14)+')'
              g.fillRect(u,v,16,16)
              if(shade){
                 g.fillStyle=r()<.182?'#a39f94':'#899094'
                 g.fillRect(u+1,v+1,14,14*shade)
              }
              g.fillStyle='#18222a'
              g.fillRect(u,v,16,1.41)
              g.fillRect(u,v,.73,16)
              g.fillStyle='#34404b'
              g.fillRect(u,v+14.3,16,1.7)
              g.fillStyle='#8c979e';g.fillRect(u,v+14.36,16,.339)
           }
         }
         raster(g)
       })
    })
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(8/45,8/52.5);tex.anisotropy=4
    const coat=new T.MeshStandardMaterial({map:tex,roughness:.31,metalness:.139})
    return window.CityTowerGlazing?.(k,coat,[45,52.5,.473,.418],[.203,.243,.283,.489])||coat
 }
 function travertine(k,m,T){
   if(m.travertine)return m.travertine
   const map=k.tex(256,256,c=>{
      const r=k.rng(9181)
      for(let y=0;y<256;y++){
         const v=214+Math.floor(r()*17)
         c.fillStyle='rgb('+v+','+(v-3)+','+(v-11)+')';c.fillRect(0,y,256,1)
         for(let i=0;i<8;i++){
            c.fillStyle=r()<.7?'#665f4a2b':'#fff9d83b'
            c.fillRect(r()*256,y,r()*34,r()*1.1)
         }
      }
      c.fillStyle='#4c4b433b'
      for(let i=0;i<256;i+=64){
         c.fillRect(0,i,256,.75)
         c.fillRect(i,0,.8,256)
      }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.146,.184)
   return m.travertine=new T.MeshStandardMaterial({map,roughness:.59})
 }
 function solowGallery(d,grade,z,side,W,wall){
   const {k,T,m,box:B,plane:P,group:G,sheet,hi,mid,plaque}=d
   const ceiling=7.394,y=side===1?.322:-.064,deep=11.421
   if(!mid){
      sheet(0,-1.48,0,W,9.536,m.deep,45,2)
      return
   }
   // The centre is an actual chamber behind the glazed entrance.
   // Side wings share the office depth material, separated at the piers.
   const width=38.54,rim=width*.5
   B(0,ceiling+.349,-deep*.5,W,.739,deep+.324,wall)
   B(0,y-.784,-deep*.5,width,1.559,deep,stone)
   B(0,y-.052,-deep*.5,width,.121,deep,wall)
   B(0,3.055,-deep,width,9.3,.194,wall)
   const glass=m.galleryGlass||=new T.MeshStandardMaterial({color:0xabbdc0,roughness:.17,metalness:.32,transparent:true,opacity:.138,depthWrite:false})
   const wing=hi&&window.CityOfficePane?.(k),white=0xd5d1c1
   for(let s of both){
      const L=(W-width)*.5,x=s*(rim+L*.5)
      B(x,3.206,-.226,L,9.339,.396,coal)
      B(s*rim,3.33,-deep*.5,.213,8.662,deep,wall)
      for(let i=0;i<3;i++){
         const a=s*(rim+L/3*(i+.5)),g=grade(a*side,side*z),H=ceiling-g
         if(wing)wing(a,g+H/2,.029,L/3,H,L/3,6.89,0,i+s*31+57,1)
         else sheet(a,g,.029,L/3,H,m.deep,3,1)
         B(a,g-.639,.146,L/3,1.599,.383,wall)
         B(a+s*L/6,g+H/2,.037,.308,H,.523,wall)
         if(hi)for(let j of both)B(a+j*L/18,g+H/2,.106,.054,H,.128,m.nickel)
      }
      B(x,4.884,.098,L,.154,.202,trim)
      for(let i=0;i<2;i++){
         const a=s*(rim-1.874-11.311*i)
         B(a,3.334,-.314,.688,8.321,1.722,wall)
         if(hi)for(let j=0;j<7;j++)P(a,y+.488+j*.986,.563,.667,.019,0xa39785)
      }
      // Paired original colour studies hung on the walls of the gallery.
      const X=s*7.882
      B(X,y+3.339,-11.28,5.863,4.505,.187,0x5e5644)
      P(X,y+3.339,-11.167,5.788,4.43,s===1?0x15725f:0xda702e)
      if(hi){
         P(X-s*.041,y+3.381,-11.133,5.471,4.112,s===1?0x248370:0xe58a35)
         B(X,y+6.85,-10.18,5.764,.084,.16,m.light)
      }
   }
   B(0,y+2.213,-11.213,6.141,4.64,.314,lead)
   for(let i=-2;i<=2;i++)B(i*1.188,y+2.081,-11.039,1.133,4.239,.069,0x405157)
   if(hi){
      for(let j=0;j<6;j++){
         B(0,y+.094+j*.162,-7.696-j*.484,5.93,.188,.5,wall)
         B(0,y+.153+j*.162,-7.458-j*.484,5.92,.032,.064,gold)
      }
      for(let i=-7;i<=7;i++)P(i*2.432,y+.024,-5.622,.016,11.191,0x93856d,0,-A)
      for(let i=0;i<6;i++)P(0,y+.023,-.716-i*1.918,width,.021,0x91826d,0,-A)
      for(let i=-4;i<=4;i++)for(let j=0;j<4;j++)B(i*3.66,ceiling-.053,-1.441-j*2.88,.188,.072,.173,m.light)
      // Circular skylight, bronze handrail and ring of recessed lamps.
      G(-11.926,y,-5.391,0,()=>{
         k.rod(0,.068,0,0,.357,0,3.584,lead,36)
         k.rod(0,.33,0,0,.398,0,3.311,m.deep,36)
         for(let i=0;i<32;i++){
            let a=i*pi/16
            const X=Math.cos(a),Z=Math.sin(a)
            B(X*3.458,.978,Z*3.458,.719,.063,.071,gold,A-a)
            if(i%2===0)B(X*3.458,.632,Z*3.458,.037,.698,.037,gold)
            B(X*3.639,ceiling-y-.036,Z*3.639,.146,.091,.14,m.light)
         }
      })
   }
   // The large travertine lintel and full-height metal door stiles are
   // visible through the glass. Decorative doors stay within the collision line.
   const H=ceiling-y
   P(0,y+H/2,.037,width,H,glass)
   for(let i=-6;i<=6;i++)B(i*width/12,y+H/2,.089,.091,H,.158,lead)
   B(0,y+.07,.139,width,.246,.189,lead)
   B(0,y+4.127,.137,width,.145,.246,lead)
   B(0,y-.262,.227,8.712,.571,.568,wall)
   const face=side===1?'9   W E S T   5 7 T H':'W E S T   5 8 T H'
   const label=m[face]||=m.letters(face,'#f3e8cc','#222b2e','45px Arial')
   B(0,y+4.466,.292,6.589,.585,.599,coal)
   plaque(0,y+4.467,.608,4.016,.424,label)
   for(let i=-2;i<=2;i++)B(i*1.558,y+2.059,.345,.082,4.126,.182,trim)
   for(let s of both)for(let t of both){
      const X=s*1.558+t*.218
      B(X,y+1.452,.539,.055,1.369,.068,bronze)
      if(hi)for(let q of both)B(X,y+1.452+q*.543,.37,.043,.04,.332,bronze)
   }
 }
 function solowPlaza(d,grade){
    const {k,T,box:B,group:G,plane:P,mid,hi}=d
    if(!mid)return
    const r=k.rng(9572),leaf=birch(k,T),steel=0x39413e,walnut=0x855f42
    for(const [x,z,bed] of westSeats)G(x,grade(x,z),z,0,()=>{
       if(bed){
          B(0,.156,0,2.664,.633,3.963,0x958f80)
          B(0,.506,0,2.711,.12,3.988,bone)
          B(0,.568,0,1.658,.084,3.52,0x473a2d)
          const a=x< -50?1:-1
          if(hi){
             for(let j=0;j<6;j++)B(a*(.894+j*.081),.603,0,.067,.061,3.78,walnut)
             for(let t of both)for(let i=0;i<5;i++){
                const z=t*(.674+.171*i)
                P((r()-.5)*.778,.943,z,.892,1.143,leaf,r()*pi,.106,i*.178)
             }
          }
          const H=5.836+1.76*r()
          k.rod(0,.505,0,.127,H*.619,-.13,.137,0x6c6257,8)
          for(let i=0;i<(hi?13:7);i++){
             const angle=i*2.392,scale=H*(.116+.106*r()),u=scale*Math.cos(angle),v=scale*Math.sin(angle)
             const y=H*(.618+.301*r())
             if(hi)k.rod(.067,H*(.35+i*.013),-.095,u,y,v,.057,0x6d6053,5)
             for(let j=0;j<(hi?5:3);j++)P(u,y+.266,v,H*.492,H*.568,leaf,angle+j*2.122,r()*.724-.393,r()*.696-.348)
          }
       }else{
          k.rod(0,.039,0,0,.723,0,.059,steel,6)
          k.rod(0,-.062,0,0,.091,0,.293,coal,10)
          k.rod(0,.701,0,0,.763,0,.397,stone,14)
          for(let s of both)G(0,0,s*.755,(s===1?0:pi)+r()*.27,()=>{
             if(!hi){B(0,.357,0,.421,.438,.429,steel);return}
             for(let t of both){
                k.rod(.197*t,-.097,.23,.197*t,.795,.263,.022,steel,5)
                k.rod(.197*t,-.064,-.192,.197*t,.48,-.135,.022,steel,5)
             }
             for(let i=-2;i<=2;i++)B(0,.468,.09*i,.46,.049,.078,walnut)
             for(let i=0;i<3;i++)B(0,.617+i*.088,.223+i*.008,.463,.073,.037,walnut,0,-.122)
          })
       }
    })
    G(-38.66,0,0,-A,()=>{
       // Service entry, steel blades, grilles and the smaller inset
       // door on the plaza face of the end-wall equipment bay.
       const y=grade(-38.66,0)
       B(0,y+2.011,.081,5.772,4.44,.236,lead)
       for(let s of both){
          B(1.343*s,y+1.963,.226,2.58,3.921,.154,coal)
          if(hi)B(.176*s,y+1.313,.341,.049,.877,.057,trim)
       }
       if(hi)for(let s of both){
          B(s*6.762,y+2.694,.054,5.21,5.562,.192,0x1e2122)
          for(let i=0;i<36;i++)B(s*6.762,y+.225+i*.146,.166,5.077,.047,.097,0x474e4f)
       }
    })
 }
 function solow(d,b){
   const {m,k,T,mid,hi,box:B,group:G,sheet,verticals,roof}=d
   const skin=k.shared.solowFilm
   if(!skin)return k.sharedSheets('solowFilm',solowFilm,()=>solow(d,b))
   if(hi)window.CityOfficeLobby?.prepare?.(k)
   const {grade,panel}=fittings(d,b),wall=travertine(k,m,T)
   const L=76.8,D=24.74,h=210,top=72,depth=y=>D-9.87+9.87*Math.pow(Math.max(0,1-y/top),2.27)
   const levels=mid?Array.from({length:18},(_,j)=>8+j*(top-8)/17):[8,24,47,top]
   levels.push(h)
   for(let s of both){
    G(0,0,0,s===1?0:pi,()=>{
     const z=depth(8),W=L/2
     for(let from=1;from<levels.length;from+=6)k.phases(function curvedWall(){
       for(let i=from;i<Math.min(from+6,levels.length);i++){
         const a=levels[i-1],b=levels[i],z=depth(a),Z=depth(b)
         panel([-W,a,z],[W,a,z],[W,b,Z],[-W,b,Z],skin,45,(b-a)/4,0,a/4)
         for(let q of both){
            const x=q*W-.842*(q===1)
            panel([x,a,z+.055],[x+.842,a,z+.055],[x+.842,b,Z+.055],[x,b,Z+.055],wall,7,(b-a)*8,0,a*8)
         }
         if(mid){
           for(let j=1;j<45;j++){
             const x=(j/45-.5)*L
             if(hi||i===levels.length-1)panel([x-.05,a,z+.057],[x+.05,a,z+.057],[x+.05,b,Z+.057],[x-.05,b,Z+.057],lead)
           }
           B(0,b-.092,Z+.052,L,.225,.125,coal)
         }
       }
     })
     k.phases(function endFrame(){
       if(mid)for(let y=76;y<h;y+=4)B(0,y,depth(y)+.027,L,.139,.101,lead)
       // End caps with stone cheeks and recessed steel X-bracing.
       for(let i=1;i<levels.length;i++){
         const a=levels[i-1],b=levels[i],z=depth(a),Z=depth(b)
         panel([W,a,z],[W,a,-z],[W,b,-Z],[W,b,Z],wall,16*z,8*(b-a),0,8*a)
       }
       B(W+.046,h/2,0,.157,h,21.4,0x222a30)
       if(mid){
          for(let q of both){
             B(W+.261,h/2,q*10.35,.52,h,.682,coal)
             B(W+.305,h/2,q*5.122,.389,h,.182,lead)
          }
          for(let i=1;i<52;i++)B(W+.173,i*4,0,.134,.19,20.691,0x485058)
       }
       for(let i=0;i<5;i++)for(let q of both)k.rod(W+.173,i*h/5,q*10.7,W+.173,(i+1)*h/5,-q*10.7,.69,coal,5)
       B(0,h-.724,depth(h)+.043,L+.071,1.467,.293,wall)
       B(0,8.03,z,L,.31,.474,wall)
       B(W-.4,3.45,0,.86,9.1,2*z,wall)
       if(hi){
         for(let j=0;j<31;j++){
           const x=(j-15)*2.497
           B(x,7.349,z+.084,.153,1.31,.36,stone)
         }
       }
     })
    })
    k.phases(function gallery(){
      G(0,0,s*depth(8),s===1?0:pi,()=>solowGallery(d,grade,depth(8),s,L,wall))
    })
   }
   k.phases(function plaza(){
     solowPlaza(d,grade)
   })
   k.phases(function roofAndNine(){
     roof(0,0,L,depth(h)*2,h)
     if(mid){
       for(let i=-2;i<=2;i++)B(i*12.164,h+.61,0,10.96,1.281,16.19,slate)
       // The address faces down 57th Street toward Fifth.
       G(0,grade(0,27.49),27.49,A,()=>{
         const red=0xb5201c,torus=new T.TorusGeometry(.659,.259,hi?14:6,hi?44:18)
         for(let i=-1;i<=1;i++)k.add(torus,red,new T.Matrix4().makeTranslation(0,2.209,i*.232))
         for(let s of both)k.rod(.555,1.885,.246*s,-.446,.069,.246*s,.243,red,12)
         B(0,.047,0,1.64,.128,1.11,coal)
       })
     }
   })
 }


 // Park-facing ground floors. The small 512 × 80 JW plaque already
 // used on the rear doors also holds the dining tablet and return copy.
 function parkTablet(k,m){
   if(m.parkTablet)return m.parkTablet
   const {T}=k,pane=new T.PlaneGeometry(),M=new T.Matrix4()
   const map=k.tex(512,80,c=>{
     c.fillStyle='#181c1e';c.fillRect(0,0,512,80)
     c.textAlign='center';c.textBaseline='middle'
     function title(t,x,y,w,font,col){
       c.font=font;c.fillStyle=col;c.fillText(t,x,y,w)
     }
     c.save();c.scale(.77,1)
     title('J W',45,41,76,'52px Georgia','#f3d395')
     c.fillStyle='#4e2d21';c.fillRect(92,0,255,80)
     const random=k.rng(30941)
     for(let i=0;i<65;i++){
       c.fillStyle=i%2?'#21150831':'#9a604328'
       c.fillRect(92,random()*80,255,.94)
     }
     title('BOURBON STEAK',219,30,228,'bold 29px Georgia','#f2dfbd')
     title('A  MICHAEL  MINA  RESTAURANT',219,57,209,'12px Arial','#f3cf95')
     title('ESSEX HOUSE',430,28,150,'bold 21px Georgia','#ffeac6')
     title('160',430,58,62,'bold 26px Georgia','#d8aa69')
     c.restore()
     // The state flag shares the plaque sheet. Draw the sunrise on
     // the Hudson, the supporting figures, and a little ribbon below.
     c.save();c.translate(454,40)
     c.fillStyle='#182c51';c.fillRect(-58,-40,116,80)
     function shape(color,...p){
        c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1])
        for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
        c.closePath();c.fill()
     }
     function disc(x,y,r,color){
        c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
     }
     shape('#d5a148',-12,-8,12,-8,10,11,0,16,-10,11)
     shape('#9bc7d8',-10,-6,10,-6,8,8,0,13,-8,8)
     disc(0,-2,4,'#ffca57')
     shape('#3e695a',-10,-2,-6,1,-3,-1,0,2,6,-3,10,0,9,4,-9,4)
     shape('#f7e2b4',-3,7,1,2,1,7)
     disc(0,-12,4,'#6192bc')
     for(let s of both){
       c.save();c.scale(s,1)
       shape('#dca04f',0,-14,9,-20,11,-19,7,-15,4,-13)
       disc(15,-6,2.3,'#f1cc8f')
       shape(s>0?'#edc377':'#e1dcbb',13,-4,18,-4,20,6,23,12,11,12,14,1)
       shape('#c97b36',15,-3,18,-3,21,10,17,4)
       shape('#f2cd8e',12,-4,24,0,24,2,12,-1)
       c.fillStyle='#dfb55d';c.fillRect(23,-14,1.2,24)
       c.restore()
     }
     shape('#eddfbd',-27,12,0,17,27,12,23,18,0,22,-24,18)
     c.restore()
   })
   const mat=new T.MeshStandardMaterial({map,roughness:.44})
   const slots=[[1,88],[94,345],[351,509]],uv=pane.attributes.uv
   const tablet=(i,x,y,z,w,h,a=0)=>{
     const [l,r]=slots[i]
     for(let j=0;j<4;j++)uv.setXY(j,(j%2?r:l)*.77/512,j<2?.976:.024)
     M.makeRotationY(a);M.scale(new T.Vector3(w,h,1));M.setPosition(x,y,z)
     k.add(pane,mat,M)
   }
   tablet.fabric=mat
   return m.parkTablet=tablet
 }
 function parkArrival(d,site,hotel,label){
   const {k,m,T,sheet,plaque,group:G,plane:P,box:B}=d
   const {grade,interior}=site
   const z=hotel?-30.28:-18.73,W=hotel?64.21:32.16,H=hotel?6.7:6.6
   const cap=hotel?H+(42.96-H)/11:H+(71-H)/20
   const entry=11.18
   const rich=!k.eco,front=k.section,D=k.rod,tablet=hotel&&parkTablet(k,m)
   const bed=(u,v=.176)=>grade(-u,z-v)
   const mid=(a,b)=>(a+b)*.5
   const ink=0x202428,graphite=0x2d3032,gunmetal=0x454748,ivory=0xe2dbcb,
     ochre=0xb9925f,honey=0xe1b875,lit=0xf6d591,bronzed=0x65482d,
     dark=0x44392e,light=0xd3c5ae,wall=hotel?0xc5b59c:0xe0dcd1
   const pier=(u,y,v,w,h,r,c)=>front(u,y,v,w,h,r,c,19)
   const rail=(u,y,v,w,h,r,c)=>front(u,y,v,w,h,r,c,28)
   const mass=(u,y,v,w,h,r,c)=>front(u,y,v,w,h,r,c,31)
   const metal=hotel?bronzed:graphite
   function stroke(x,y,X,Y,v,w,c){
     P((x+X)*.5,(y+Y)*.5,v,Math.hypot(X-x,Y-y)+.004,w,c,0,0,Math.atan2(Y-y,X-x))
   }
   // Small indexed quads let the paving, flared reveals and planting
   // follow the actual relief and avoid intersections with the street.
   const positions=[],tints=[],indices=[],colour=new T.Color()
   function polygon(a,b,c,d,tone,back=false){
      const n=positions.length/3
      if(d)positions.push(...a,...b,...c,...d)
      else positions.push(...a,...b,...c)
      colour.setHex(tone)
      for(let i=d?4:3;i-->0;)tints.push(colour.r,colour.g,colour.b)
      if(back)indices.push(n,n+2,n+1)
      else indices.push(n,n+1,n+2)
      if(d)back?indices.push(n,n+3,n+2):indices.push(n,n+2,n+3)
   }
   function publish(){
      if(!indices.length)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
      g.setIndex(indices);g.computeVertexNormals()
      k.add(g,k.pigments)
   }
   function paving(x,b,w,d,offset,tint){
      const p=(u,v)=>[u,bed(u,v)+offset,v]
      const lo=x-w*.5,hi=x+w*.5
      if(!k.height?.polygon)return polygon(p(lo,b),p(lo,b+d),p(hi,b+d),p(hi,b),tint)
      // The diagonal of a relief cell crosses the entrance. A quad
      // stretched between the corners goes under the sidewalk there.
      const m=k.frame().elements
      const world=(u,v)=>[m[12]+m[0]*u+m[8]*v,m[14]+m[2]*u+m[10]*v]
      const local=([X,Z])=>{
         const x=X-m[12],z=Z-m[14]
         return [x*m[0]+z*m[2],k.height(X,Z)+offset-m[13],x*m[8]+z*m[10]]
      }
      k.height.polygon([world(lo,b),world(lo,b+d),world(hi,b+d),world(hi,b)],ring=>{
         const a=local(ring[0])
         for(let j=1;j+1<ring.length;j++)polygon(a,local(ring[j]),local(ring[j+1]),null,tint)
      })
   }
   function carpet(u,w,length){
      const d=.263,edge=hotel?0xb7975d:0xb8b49e
      paving(u,d,w,length,.025,0x212225)
      for(let s of both)paving(u+s*(w*.5-.121),d+.08,.021,length-.17,.036,edge)
      for(let v of [d+.119,d+length-.121])paving(u,v,w-.224,.021,.036,edge)
      // Twin H inlay at Hampshire and a ribbed brass saddle at the hotel.
      if(!hotel&&length>2){
         const h=d+length*.55
         for(let s of both)for(let t of both)paving(u+s*.127+t*.181,h-.281,.036,.56,.042,edge)
         paving(u,h-.013,.629,.037,.049,edge)
      }
      if(hotel)for(let i=-1;i<=1;i++)paving(u,d+.124+i*.061,w-.157,.018,.048,honey)
   }
   function shell(){
      // Grade varies by almost two metres over the hotel. Maintain one
      // cornice while each sill and handrail meets its local walk.
      pier(0,(cap-1.94)*.5,-.184,W-.078,cap+1.94,.376,wall)
      // A 104 mm gap separates the two simplified footprint edges.
      // Use one recessed party-wall reveal across their common joint.
      if(hotel)pier(-W*.5-.036,(cap-1.41)*.5,.125,.321,cap+1.41,.178,light)
      rail(0,H-.224,.134,W-.014,.393,.252,wall)
      rail(0,H-.381,.138,W-.048,.099,.447,hotel?stone:ivory)
      rail(0,H-.067,.223,W-.023,.132,.438,hotel?bronze:light)
      rail(0,H+.037,.238,W-.035,.064,.523,hotel?honey:chalk)
      rail(0,cap-.091,.129,W-.031,.167,.354,ivory)
      for(let i=1;i<4;i++)P(0,H+(cap-H)*.25*i,.017,W-.071,.012,0xaa9e88)
      for(let i=0,n=hotel?22:14;i<n;i++){
         const x=(i+.5-n*.5)*(W-.266)/n
         P(x,H-.211,.276,hotel?.926:1.135,.077,hotel?ochre:light)
      }
   }
   function post(x,w,base,tall=false){
      const y=bed(x),bottom=y-.117,lo=y+.434,top=tall?cap-.126:H-.344
      pier(x,mid(bottom,top),.141,w,top-bottom,.252,base)
      mass(x,mid(bottom,lo),.183,w+.067,lo-bottom,.373,hotel?0x51483a:ink)
      rail(x,lo+.005,.245,w+.09,.079,.334,hotel?bronze:gunmetal)
      for(let s of both){
         P(x+s*(w*.5-.047),mid(lo,top),.281,.024,top-lo-.025,ivory)
         if(rich&&w>.83)P(x+s*(w*.5-.113),mid(lo,top),.293,.023,top-lo-.107,hotel?0xa79a86:light)
      }
      const n=Math.round((top-lo)/.598)
      for(let j=1;j<n;j++)P(x,lo+(top-lo)*j/n,.277,w-.016,.016,hotel?0x958672:0xb3aa9a)
   }
   function glowCase(x,y,v,large){
      const h=large?1.248:.91
      mass(x,y,v-.054,.368,h+.112,.176,metal)
      mass(x,y,v+.067,.221,h-.145,.215,m.light)
      for(let t of both){
         pier(x+.115*t,y,v+.173,.038,h,.083,hotel?bronze:ink)
         mass(x,y+t*h*.461,v+.112,.343,.11,.322,metal)
         P(x,y+t*h*.462,v+.287,.311,.021,honey)
      }
      P(x,y,v+.191,.022,h-.077,ochre)
   }
   function glazing(x,w,base,top,trade,slot){
      const lo=base+.007,hi=top-.011
      if(window.CityShopDepth){
         const y=bed(x)
         G(0,y,0,0,()=>interior(x,w,hi-lo,lo-y,.064,{x,w,h:hi-y,j:trade,seed:slot*1759+12184,entrySide:0}))
      }
      else sheet(x,lo,.061,w,hi-lo,m.deep,3,1,slot%5)
      for(let t of both)pier(x+t*(w*.5-.055),mid(base,top),.154,.114,top-base,.209,metal)
      rail(x,top-.044,.136,w,.098,.214,metal)
   }
   function arrival(x,w){
      const y=bed(x),top=H-.439
      glazing(x,w,y-.087,top,8,hotel?13:42)
      const YY=y+2.766,brass=hotel?honey:0xb4a77d
      const a=hotel?1.547:1.21,r=hotel?.601:.517
      // Elliptical drum, vertical stiles, glazed leaves and paired
      // sidelights. Leave the door glass at the stock lobby plane.
      const n=rich?11:7,arc=1.373
      for(let i=0;i<n;i++){
         const t=((i+.5)*2/n-1)*arc,c=Math.cos(t),s=Math.sin(t)
         const u=x+a*s,v=.166+r*c,L=2*Math.sin(arc/n)*Math.hypot(a*c,r*s)
         const angle=Math.atan2(r*s,a*c),mask=i===0||i===n-1?31:28
         front(u,YY,v,L+.012,.248,.108,metal,mask,angle)
         front(u,YY+.136,v+.029,L-.009,.043,.154,brass,mask,angle)
         front(u,y+.094,v,L+.006,.108,.099,metal,mask,angle)
         if(i<2||i>=n-2)G(u,0,v,angle,()=>{
            sheet(0,y+.107,-.027,L+.014,2.548,m.deep,.62,1,1.93+i)
            P(0,y+1.476,.011,L,.036,brass)
            P(0,y+1.414,.011,L,.012,brass)
         })
      }
      pier(x,y+1.391,.192,.084,2.584,.128,metal)
      P(x,y+1.36,.267,.024,2.473,brass)
      for(let s of both){
         for(let t of [.392,arc*(1-4/n),1.326]){
            const u=x+s*a*Math.sin(t),z=.166+r*Math.cos(t)
            pier(u,y+1.383,z,.078,2.589,.091,metal)
            P(u,y+1.394,z+.053,.024,2.494,brass)
         }
         const edge=a*Math.sin(.392),V=.165+r*Math.cos(.392),span=Math.hypot(edge,V-.204)
         G(x+s*edge*.5,0,(V+.204)*.5,-s*Math.atan2(V-.204,edge),()=>{
            rail(0,y+1.059,.019,span,.071,.095,brass)
            P(0,y+1.077,.074,span-.024,.018,lit)
            rail(0,y+.139,.012,span,.156,.113,metal)
         })
         const near=x+s*(a+.107),far=x+s*(w*.5-.289),wide=Math.abs(far-near)
         for(let t of [near,far]){
            const g=bed(t)
            pier(t,mid(g,top),.198,.185,top-g+.134,.32,metal)
            P(t,mid(g,top),.367,.039,top-g,brass)
         }
         const u=mid(near,far),base=bed(u)
         pier(u,mid(base,YY),.159,.071,YY-base,.232,metal)
         rail(u,base+.114,.177,wide,.187,.231,metal)
         rail(u,base+.963,.176,wide-.057,.088,.207,metal)
         for(let t of both){
            const X=u+t*.139
            pier(X,base+1.192,.359,.039,1.075,.063,brass)
            if(rich)for(let j of both)rail(X,base+1.199+j*.479,.295,.079,.062,.142,bronzed)
         }
         P(u,base+1.488,.211,wide-.185,.028,brass)
         if(rich)P(u,base+1.428,.211,wide-.185,.015,brass)
      }
      rail(x,YY+.007,.191,w,.248,.234,metal)
      rail(x,YY+.128,.247,w-.021,.029,.178,brass)
      for(let j=-2;j<=2;j++)pier(x+j*w*.169,mid(YY+.156,top),.148,.055,top-YY-.156,.143,metal)
      const span=hotel?.956:.676
      for(let t of both){
         const u=x+t*(w*.5+span*.51)
         post(u,span,hotel?light:ivory)
         glowCase(u,y+2.299,.356,true)
         if(rich)for(let q of both)P(u+q*span*.368,y+2.964,.341,.039,4.696,hotel?honey:metal)
      }
      carpet(x,hotel?6.988:4.461,hotel?2.951:2.879)
      if(hotel)tablet(2,x,YY+.028,.865,1.353,.235)
   }
   function marquee(){
      const y=bed(0)+3.997,w=10.921,D=3.699,r=w*.5
      B(0,y-.013,D*.5,w,.474,D+.043,bronzed)
      rail(0,y,D,w,.859,.237,0x80613c)
      plaque(0,y+.013,D+.129,9.053,.793,label)
      for(let s of both){
         const X=s*(r-.071)
         B(X,y,D*.5,.197,.827,D+.159,0x7a5730)
         G(s*(r+.035),y,D*.488,s*A,()=>{
           plaque(s*-.183,0,0,3.012,.597,label)
           for(let t of both){
              rail(0,t*.346,.034,D-.105,.069,.087,honey)
              P(0,t*.313,.087,D-.109,.012,lit)
           }
         })
         // Stepped gilded return, glass coffers and tie rods.
         for(let t of both){
            rail(0,y+t*.396,D+.063,w+.198,.086,.248,ochre)
            rail(0,y+t*.437,D+.108,w+.247,.029,.252,lit)
            P(0,y+t*.358,D+.207,w+.173,.022,honey)
         }
         const U=s*4.995
         P(U,y,D+.167,.585,.585,0x594126,0,0,Math.PI/4)
         P(U,y,D+.187,.369,.369,honey,0,0,Math.PI/4)
         tablet(0,U,y,D+.199,.389,.406)
         k.rod(X*.93,y+.405,D-.236,X*.93,H+.103,.213,.034,bronzed,6)
      }
      P(0,y-.263,D*.507,w-.193,D-.255,ink,0,A)
      for(let i=-4;i<=4;i++){
         const u=i*1.172
         for(let j=0;j<3;j++){
            const z=.729+j*1.085
            P(u,y-.284,z,1.074,.979,m.light,0,A)
            if(rich){
               P(u,y-.295,z,.861,.762,0xeaca8b,0,A)
               P(u,y-.304,z,.808,.713,m.light,0,A)
            }
         }
         if(i<4)front(u+.587,y-.302,D*.493,.083,.169,D-.269,bronze,27)
      }
      for(let v of [1.267,2.339])rail(0,y-.325,v,w-.168,.106,.061,bronzed)
   }
   function canvas(x,w,D,main){
      const y=bed(x)+3.381,r=w*.5,v=D*.5
      const h=main?.604:.446,drop=main?.521:.362,lip=y+h*.45
      const side=main?0xe7e6de:0x32393a,edge=main?0xb6af9c:0x8f8471
      const slope=Math.atan2(drop,D),L=Math.hypot(drop,D)
      B(x,lip+drop*.5,v,w,.109,L,side,0,slope)
      mass(x,y,D,w+.067,h,.147,side)
      rail(x,y-h*.491,D+.021,w+.09,.036,.134,edge)
      if(main){
         const bridge=1.572
         plaque(x,y,D+.094,bridge,h-.062,label)
         for(let t of both){
            const span=(w-bridge)*.5
            sheet(x+t*(bridge+span)*.5,y-h*.5+.031,D+.094,span,h-.062,label,.72,8)
            for(let j=1;j<=3;j++)P(x+t*(bridge*.5+span*j*.25),y,D+.1,.014,h-.062,0xd4d3cd)
         }
         rail(x,y+h*.473,D+.067,w+.028,.043,.116,0xefece1)
      }
      for(let s of both){
         const u=x+s*(r-.021)
         polygon([u,y-h*.5,.084],[u,y-h*.5,D],[u,lip,D],[u,lip+drop,.084],side,s===1)
         B(u,y-h*.5,v,.072,.058,D,edge)
         B(u,lip+drop*.5,v,.087,.091,L+.058,edge,0,slope)
         if(main)G(u+s*.05,0,v,s*A,()=>plaque(-s*.537,y+.016,.002,1.313,.5,label))
         pier(u,mid(y,lip+drop),.154,.093,lip+drop-y+.245,.189,edge)
      }
      P(x,y-h*.433,v,w-.119,D-.086,main?0xd2cebc:gunmetal,0,A)
      for(let i of [-1,0,1]){
         P(x+i*w*.29,y-h*.458,v,.127,D-.561,m.light,0,A)
         if(rich)P(x+i*w*.29,y-h*.47,v,.023,D-.585,edge,0,A)
      }
   }
   function planted(x,y,v,width,clipped){
      const leaf=birch(k,T),r=k.rng(73916+Math.floor(x*154)),size=clipped?.93:.644
      const tone=hotel?0x282929:0x606458
      mass(x,y+size*.486,v,width,size,.452,tone)
      rail(x,y+size-.056,v,width+.088,.134,.562,hotel?0x403b34:0x7e8173)
      if(rich)P(x,y+size-.061,v+.29,width-.06,.023,hotel?honey:ivory)
      const n=clipped?(rich?19:13):Math.round(width*(rich?4.9:3.4))
      for(let i=0;i<n;i++){
         const s=clipped?.843:.597,t=i*2.39996
         const u=x+(clipped?.198*Math.sin(t):width*.887*((i+r()*.677)/n-.5))
         const Y=y+size+(clipped?.209+.576*r():.053+.183*r())
         const d=v+.166*Math.cos(t)
         P(u,Y,d,s*.925,s*1.14,leaf,(r()-.5)*1.743,(r()-.5)*.421,(r()-.5)*1.13)
         if(!hotel&&i%2===0){
            const X=u+.068
            P(X,Y+.066,d+.193,.119,.107,i%4?0xe9b842:0xffdf7b,0,0,t*.17)
            if(rich)P(X+.037,Y+.028,d+.208,.059,.056,0xffeda2,0,0,t*.42)
         }
      }
   }
   // The hotel's western dining room and eastern lounge have different
   // furniture and depth maps but continuous metalwork along the street.
   function room(x,w,bar,j){
      const y=bed(x),lo=y+.637,top=H-1.158,high=y+3.467
      glazing(x,w,lo,top,bar?(j===3?18:17):8,(bar?43:27)+j)
      pier(x,mid(lo,y-.184),.148,w,lo-y+.184,.251,0x52483c)
      rail(x,lo-.047,.178,w+.141,.199,.437,light)
      rail(x,lo+.052,.219,w+.133,.041,.443,ochre)
      rail(x,high,.157,w-.051,.122,.254,bronzed)
      P(x,high,.291,w-.102,.026,honey)
      for(let t of both){
         const u=x+t*w*.262
         pier(u,mid(lo,top),.118,.078,top-lo,.096,bronzed)
         P(u+t*.018,mid(lo,top),.175,.016,top-lo-.056,ochre)
         const U=x+t*(w*.5-.439)
         if(bar){
            // Oxblood and sea-blue leather along the foot of the glass.
            const X=x+t*w*.192
            P(X,y+.966,.088,w*.346,.474,j%2?0x702c2b:0x345267)
            P(X,y+1.148,.098,w*.339,.03,0xc8a073)
            P(X,y+1.237,.105,.806,.071,0xede1c6)
            P(X+.117,y+1.353,.109,.089,.144,m.light)
            P(X+.117,y+1.469,.113,.141,.058,0xc19463)
            P(X-.143,y+1.354,.11,.056,.189,0xe6e0d2)
            P(U,high-.439,.096,.022,.849,honey)
            P(U,high-.938,.099,.379,.217,m.light)
            if(rich)P(U,high-1.046,.116,.396,.029,ochre)
         }else{
            const tint=0xc1a583
            P(U,mid(high,lo),.093,.468,high-lo-.034,tint)
            if(rich)for(let q=-2;q<=2;q++)
              P(U+q*.089,mid(high,lo),.11,.027,high-lo-.061,q%2?0x826d58:0x9a7b60)
            P(U,y+1.436,.126,.508,.069,0xbca16c)
            P(u-t*.411,y+1.341,.121,.228,.412,0xa98b64)
            P(u-t*.411,y+1.641,.127,.442,.217,m.light)
         }
      }
      // Rounded upper corners in the bronze collar.
      for(let t of both){
         const X=x+t*(w*.5-.529),Y=top-.529
         let a=X+t*.477,b=Y
         for(let i=1;i<=5;i++){
           const angle=A*i/5,c=X+t*.477*Math.cos(angle),h=Y+.477*Math.sin(angle)
           polygon([a,b,.232],[c,h,.232],[X+t*.481,Y+.481,.232],null,bronzed,t===1)
           stroke(a,b,c,h,.251,.034,ochre)
           a=c;b=h
         }
      }
      const N=rich?9:5
      for(let i=1;i<=N;i++){
         const u=x+(i/(N+1)-.5)*(w-.489)
         P(u,mid(high,top),.188,.034,top-high-.163,bronzed)
         if(rich)P(u,top-.313,.207,.097,.211,i%2?gold:ochre,0,0,.392)
      }
      P(x,top+.224,.104,w-.075,.317,0x786044)
      P(x,top+.23,.125,w-.159,.203,0x594731)
      if(rich)for(let i=-3;i<=3;i++)P(x+i*w*.125,top+.225,.141,.119,.119,ochre,0,0,.785)
   }
   function upper(x,w,panes,triangular=false,balcony=false){
      const bottom=H+.387,y=cap-(triangular?.737:.392),h=y-bottom
      sheet(x,bottom,.053,w,h,m.deep,panes,1,Math.abs(Math.floor(x*5))%5)
      for(let t of both){
         const u=x+t*w*.5
         pier(u,mid(y,bottom),.149,.121,h,.193,metal)
         pier(u+t*.163,mid(y,bottom),.152,.217,h+.076,.299,wall)
      }
      for(let j=1;j<panes;j++)P(x+(j/panes-.5)*w,mid(y,bottom),.158,.061,h,metal)
      P(x,y-.561,.171,w-.021,.063,metal)
      rail(x,bottom-.035,.213,w+.674,.193,.342,light)
      rail(x,y+.056,.222,w+.553,.143,.32,ivory)
      if(triangular){
         const lo=y+.167,hi=cap-.135,span=w*.5+.276
         polygon([x-span,lo,.139],[x+span,lo,.139],[x,hi,.139],null,wall)
         for(let t of both){
            stroke(x,hi-.041,x+t*span,lo-.079,.283,.158,light)
            stroke(x,hi-.095,x+t*span,lo-.134,.293,.043,ivory)
         }
      }else if(balcony){
         rail(x,bottom-.051,.384,w+.671,.171,.668,wall)
         rail(x,bottom+.583,.651,w+.351,.066,.089,ink)
         rail(x,bottom+.153,.649,w+.33,.049,.08,graphite)
         for(let i=-7;i<=7;i++)P(x+i*w*.067,bottom+.323,.664,.026,.547,ink)
         for(let t of both)front(x+t*(w*.5+.128),bottom+.546,.421,.057,.063,.477,graphite,31)
      }
   }
   function crest(x,y,w){
      const tone=0x795c3d
      P(x,y,.319,w,1.391,tone)
      P(x,y,.332,w-.109,1.292,0x46392a)
      for(let i=-3;i<=3;i++){
         const h=1.133-.164*Math.abs(i)
         P(x+i*w*.113,y-.461+h*.5,.347,w*.077,h,i%2?ochre:honey)
      }
      for(let t of both){
         stroke(x,y-.392,x+t*w*.412,y+.022,.359,.063,tone)
         stroke(x,y-.477,x+t*w*.412,y-.061,.371,.039,honey)
      }
      P(x,y-.395,.386,.185,.185,lit,0,0,.785)
   }
   function flank(t){
      const left=6.102,pitch=5.194
      for(let j=0;j<5;j++){
         const x=t*(left+(j+.5)*pitch),u=t*(left+j*pitch)
         room(x,pitch-1.048,t>0,j)
         if(j>0){
            post(u,1.034,wall,true)
            crest(u,4.598,.737)
            if(j%2===1)glowCase(u,bed(u)+2.35,.338,false)
         }
         upper(x,3.843,3)
      }
      const u=t*(W*.5-.304)
      post(u,.471,wall,true)
      if(rich)P(u,mid(cap,bed(u)),.31,.086,cap-bed(u)-.077,bronze)
      const x=t*6.103
      post(x,.478,wall,true)
      crest(x,4.807,.436)
   }
   function residential(){
      // Seven axes. The apartment entry is on the right from the park,
      // and the separate commercial door sits west of the narrow gate.
      const spacing=4.512
      for(let i=-3;i<=3;i++)
         upper(i*spacing,3.174,3,Math.abs(i)>1,Math.abs(i)===1)
      for(let i of [-2,-1,0,1])post((i+.5)*spacing,.788,wall)
      for(let t of both)post(t*(W*.5-.246),.421,ivory,true)
      for(let i=-1;i<=1;i++){
         const x=i*spacing,g=bed(x),w=3.752,top=g+4.534
         glazing(x,w,g+.851,top,8,38+i)
         pier(x,g+.331,.131,w,.992,.216,ink)
         rail(x,g+.793,.279,w+.139,.159,.548,graphite)
         for(let t of both){
            const v=x+t*w*.264
            P(v,g+2.634,.118,.061,3.629,ink)
            const u=x+t*(w*.5-.347)
            P(u,g+2.467,.097,.397,3.211,0xddd4bc)
            if(rich)for(let n=-1;n<=1;n++)P(u+n*.111,g+2.469,.112,.045,3.207,0xbaa790)
         }
         rail(x,g+3.707,.133,w,.069,.177,ink)
         rail(x,top+.065,.167,w+.249,.165,.356,light)
         P(x,top+.079,.364,w+.211,.041,ivory)
         const y=mid(top+.167,H-.428),h=H-.595-top
         P(x,y,.093,w-.147,h,light)
         P(x,y,.118,w-.255,h-.09,ivory)
         for(let j=-1;j<=1;j++)P(x+j*.289,y,.141,.164,.164,0xbab19e,0,0,.785)
         planted(x,g+.865,.543,3.221,false)
      }
      const x=-10.851,y=bed(x),w=6.593
      glazing(x,w,y-.068,y+4.769,8,103)
      for(let i of [-1,0,1]){
         const X=x+i*1.039
         pier(X,y+1.467,.202,.103,3.044,.176,graphite)
         P(X,y+1.546,.301,.029,2.791,trim)
      }
      for(let t of both){
         const X=x+t*2.157
         rail(X,y+.264,.167,2.097,.816,.259,ink)
         pier(x+t*.164,y+1.347,.348,.041,1.197,.078,bronze)
         P(X,y+2.118,.167,.899,.981,0xcfc6af)
         P(X,y+2.111,.179,.814,.876,0xa39d8b)
         for(let j=0;j<5;j++)
             stroke(X-.327+j*.121,y+1.809,X-.096+j*.1,y+2.446,.193,.039,ivory)
      }
      rail(x,y+2.963,.211,w,.143,.173,graphite)
      post(-7.374,.402,light)
      post(-14.497,.543,wall)
      const u=-15.208
      P(u,y+1.706,.126,.912,3.842,graphite)
      for(let i=-3;i<=3;i++)P(u+i*.124,y+1.688,.148,.033,3.63,trim)
      for(let i=0;i<4;i++)for(let s of both)stroke(u,y+.216+i*.796,u+s*.415,y+.579+i*.796,.163,.048,trim)
      canvas(x,w+.181,1.779,false)
      carpet(x,1.926,1.104)
   }
   function flag(s){
      const x=s*6.113,base=H-.619,top=base+2.362,v=2.838
      D(x,base,.233,x,top,v,.044,bronze,6)
      B(x,top,v,.127,.152,.132,honey)
      // The hoist follows the staff. Each column is a short facet,
      // yielding a readable flag from the street as well as from above.
      const corner=(u,t)=>{
         const wave=.139*Math.sin(8*u-t*2.36)*u
         return [x+2.066*u,top-1.244*t-.211*u-.211*Math.sin(u*pi)+wave*.34,
           v-1.366*t+.254*u+wave]
      }
      const face=(a,b,c,d,tint)=>{
         polygon(a,b,c,d,tint)
         polygon(a,b,c,d,tint,true)
      }
      const american=s>0,rows=american?13:3,n=rich?4:3
      const stops=rich?[0,.395,.607,.801,1]:[0,.395,.71,1]
      if(!american){
         const vertices=[],coords=[],index=[]
         for(let side of both)for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
            const u=stops[i],v=j/rows,a=vertices.length/3,b=a+n+1
            vertices.push(...corner(u,v))
            coords.push((399+110*u)/512,.952-.904*v)
            if(i<n&&j<rows){
               if(side>0)index.push(a,a+1,b+1,a,b+1,b)
               else index.push(a,b+1,a+1,a,b,b+1)
            }
         }
         const geo=new T.BufferGeometry()
         geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
         geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
         geo.setIndex(index);geo.computeVertexNormals()
         k.add(geo,tablet.fabric)
         return
      }
      for(let j=0;j<rows;j++){
         const y=j/rows,Y=(j+1)/rows
         for(let i=0;i<n;i++){
            const u=stops[i],U=stops[i+1]
            const tint=i===0&&j<7?0x1d3558:j%2?0xefe6cf:0xae2630
            face(corner(u,y),corner(U,y),corner(U,Y),corner(u,Y),tint)
         }
      }
      for(let j=0;j<5;j++)for(let i=0;i<4-j%2;i++){
         const [X,Y,Z]=corner(.047+.093*i+.047*(j%2),.073+.096*j)
         for(let t of both){
            const d=.064*t
            polygon([X-.029,Y,Z+d],[X+.021,Y-.034,Z-.034+d],[X+.017,Y+.029,Z+.031+d],null,ivory,t<0)
         }
      }
   }
   function trolley(x){
      // A loaded brass luggage cart tucked against the lounge's stone
      // sill. Everything including the castors stays within one metre.
      const v=.656,y=bed(x,v),w=1.139
      for(let t of both){
         const u=x+t*.419
         D(u,y+.089,v+.136,u,y+.089,v+.231,.102,ink,6)
         pier(u,y+.203,v+.119,.097,.162,.09,ochre)
      }
      mass(x,y+.282,v,w,.112,.537,bronzed)
      mass(x,y+.333,v,w-.045,.079,.494,0x663226)
      for(let t of both){
         const u=x+t*.479
         D(u,y+.344,v,u,y+1.314,v,.026,honey,5)
         D(u,y+1.306,v,x+t*.354,y+1.527,v,.028,honey,5)
         D(x+t*.354,y+1.527,v,x+t*.133,y+1.667,v,.028,honey,5)
      }
      rail(x,y+1.666,v,.278,.057,.049,honey)
      mass(x,y+1.731,v,.079,.105,.082,honey)
      for(let t of both){
         const u=x+t*.205,h=t>0?.811:.615
         const bag=t>0?0x704a33:0x324355
         mass(u,y+.354+h*.5,v,.381,h,.362,bag)
         rail(u,y+.362+h,v+.009,.167,.044,.128,ink)
         for(let i of both)pier(u+i*.109,y+.341+h*.5,v+.184,.036,h-.045,.027,0x201f20)
         if(rich)P(u-.033,y+.291+h,v+.209,.113,.067,light)
      }
   }
   function essexEntry(){
      arrival(0,9.744)
      marquee()
      // The old stepped head continues out from the bronze fan. It
      // breaks up the long flat band below the first guest rooms.
      P(0,mid(4.34,H),.119,9.824,H-4.308,0x755435)
      for(let i=-10;i<=10;i++){
         const y=H-.471-.053*Math.abs(i)
         pier(i*.437,mid(4.366,y),.202,.294,y-4.366,.182,i%2?bronze:ochre)
         P(i*.437,mid(4.38,y),.308,.067,y-4.38,honey)
      }
      for(let i=-1;i<=1;i++)upper(i*3.773,3.013,2)
      for(let t of both){
         for(let i=0;i<4;i++){
            const u=t*(4.984-.126*i),top=H+.84-.233*i
            pier(u,mid(4.184,top),.347,.093,top-4.184,.113,bronze)
            P(u,mid(4.217,top),.419,.029,top-4.217,honey)
         }
         const u=t*5.36
         planted(u,bed(u,.714)-.029,.714,.764,true)
         const p=t*6.099
         mass(p,bed(p)+2.138,.347,1.034,1.379,.198,bronzed)
         P(p,bed(p)+2.118,.459,.887,1.228,ink)
         tablet(0,p,bed(p)+2.355,.484,.653,.589)
         tablet(2,p,bed(p)+1.858,.486,.838,.381)
         flag(t)
      }
      const u=7.305,y=bed(u)
      mass(u,y+2.061,.325,1.308,.615,.158,bronzed)
      tablet(1,u,y+2.061,.417,1.241,.541)
      P(u,y+1.562,.343,.344,.318,gold)
      P(u,y+1.562,.354,.299,.279,0x5f4433)
      if(rich)trolley(-7.127)
   }
   function hampshireEntry(){
      const x=entry,y=bed(x)
      arrival(x,6.219)
      canvas(x,7.551,3.638,true)
      for(let t of both){
         const u=x+t*3.54
         planted(u,bed(u,.678)-.037,.678,.669,true)
         for(let i=0;i<3;i++){
            const v=x+t*(2.134+.187*i)
            pier(v,y+3.814,.263,.067,1.524+i*.213,.139,metal)
            P(v,y+3.853,.341,.01,1.429+i*.219,trim)
         }
      }
      // Carved chevrons in the pale stone immediately above the hood.
      const Y=H-.857
      for(let i=-4;i<=4;i++){
         const u=x+i*.571
         for(let t of both){
            stroke(u,Y-.245,u+t*.256,Y+.114,.416,.099,light)
            stroke(u,Y-.191,u+t*.256,Y+.171,.431,.04,chalk)
         }
      }
   }
   G(0,0,z,pi,()=>{
      if(hotel)k.phases(shell,function dining(){flank(1)},function reception(){flank(-1)},essexEntry,publish)
      else k.phases(shell,residential,hampshireEntry,publish)
   })
 }

 function essex(d,b){
   const {m,k,T,mid,hi,box:B,group:G,ring,deck,sheet,line}=d
   const site=fittings(d,b),{lobby,stoneTier,text,terrace}=site
   const body=rect(-32.11,32.09,-30.29,30.27)
   const label=text('J W   M A R R I O T T    •    E S S E X   H O U S E','#f0daaf','#202322','28px Georgia')
   for(let side of both){
     G(side*32.08,0,0,A*side,()=>sheet(0,-1.63,0,60.56,8.33,m.warm,21,2))
     if(!hi||side>0)lobby(0,side*30.28,side===1?0:pi,64.21,6.7,label,stone,bronze,9.3,1,'essex')
   }
   const drum=(l,r,n,s,wing)=>[[l,s],[r,s],[r,-8.67],[wing,-8.67],[wing,n],[-wing,n],[-wing,-8.67],[l,-8.67]]
   const tower=[
    [42.96,[[32.09,-16.31],[32.09,-30.29],[-32.11,-30.29],[-32.11,30.27],[32.09,30.27],[32.09,17.29],[9,17.29],[9,9.74],[16.8,9.74],[16.8,-16.31]]],
    [54.9,[[-10,28.18],[9.8,28.18],[9.8,9.74],[16.8,9.74],[16.8,-8.66],[14.27,-8.66],[14.27,-28],[9.91,-28],[9.91,-30.29],[-9.91,-30.29],[-9.91,-28],[-14.63,-28],[-14.63,-8.66],[-17.32,-8.66],[-17.32,9.74],[-10,9.74]]],
    [68,drum(-17.32,16.8,-24.49,9.74,9.31)],[95.5,drum(-17.32,16.8,-20.43,9.74,9.31)],
    [118,drum(-12.6,12.61,-20.43,9.74,9.31)],[124.9,drum(-11.53,11.03,-20.43,9.74,9.31)],
    [128.7,rect(-7.29,7.09,-14.31,5.63)],[134.8,rect(-7.29,7.09,-8.97,5.63)]
   ]
   deck(body,6.7,stone)
   let base=6.7
   for(let [h,loop] of tower){stoneTier(loop,base,h,0,true,hi&&base===6.7?1:-1);base=h}
   for(let s of both){
     terrace(s*23.241,42.96,-30.29,16.91,0,lead,4)
     terrace(s*12.03,54.9,-28,4.146,0,bronze)
     if(mid)for(let i=0;i<3;i++){
       let x=s*(31.91-i*.371)
       B(x,25.2,-30.483,.315,37.383-i*1.943,.55,0xd6c3a6)
       B(x,42.94-i*.976,-30.683,.265,1.19,.258,bone)
     }
   }
   terrace(0,54.9,-30.29,19.387,0,lead,2)
   terrace(0,68,-24.49,18.337,0,lead,3)
   terrace(0,124.9,-20.43,18.127)
   const letters=m.essexRoof||=new T.MeshBasicMaterial({map:k.tex(768,320,c=>{
     c.font='900 155px Arial';c.textAlign='center';c.textBaseline='middle'
     c.strokeStyle='#53120c';c.fillStyle='#db382a';c.lineWidth=8
     for(let [t,y] of [['ESSEX',80],['HOUSE',240]]){
       c.strokeText(t,384,y,677);c.fillText(t,384,y,677)
       c.strokeStyle='#ff7b54';c.lineWidth=2;c.strokeText(t,384,y,677)
       c.strokeStyle='#53120c';c.lineWidth=8
     }
   }),alphaTest:.45,side:T.DoubleSide})
   G(-.06,0,-17.33,pi,()=>{
     d.plaque(0,133.891,0,27.48,15.176,letters)
     for(let i=-5;i<=5;i++){
       B(i*2.441,133.96,-.391,.144,17.875,.179,lead)
       if(mid)k.rod(i*2.441,142.3,-.35,i*1.6,125,-4.21,.113,lead,5)
     }
     for(let j=0;j<5;j++){
       B(0,125.81+4.117*j,-.362,25.367,.167,.199,lead)
       if(mid&&j<4)for(let i=-5;i<5;i++)line(i*2.441,125.81+j*4.117,i*2.441+2.441,129.927+j*4.117,-.519,.052,lead)
     }
   })
   if(hi)parkArrival(d,site,true,label)
 }
 function hampshire(d,b){
   const {m,k,mid,hi,box:B,sheet,ring,deck}=d
   const site=fittings(d,b),{lobby,stoneTier,panel,text,terrace}=site
   const base=[[-16.09,8.68],[-4.22,8.68],[-4.22,18.69],[16.07,18.69],[16.07,-18.71],[-16.09,-18.71]]
   ring(base,(L,i)=>{if(i!==4)sheet(0,-1.61,0,L,8.21,m.warm,Math.max(1,Math.round(L/2.68)),2)})
   deck(base,6.61,stone)
   const label=text('150','#453d35','#f1eee7','83px Georgia')
   if(!hi)lobby(0,-18.73,pi,32.16,6.6,label,chalk,lead,6.98,1,'150')
   let lo=6.6
   for(let [h,z] of [[71,-18.71],[77.3,-17.33],[84.2,-15.29],[96.3,-12.61],[104.9,-10.55],[114.2,-8.82],[119,-5.22]]){
      stoneTier(rect(-16.08,16.07,z,8.69),lo,h,1,true,hi&&lo===6.6?2:-1);lo=h
      if(h<119)terrace(0,h,z,31.76,0,green,h===114.2||h===84.2?4:0)
   }
   for(let s of both){
     const z=1.734+s*7.187,X=s*16.09,Z=1.734+s*.754
     panel([-X,119,z],[X,119,z],[X*.689,137,Z],[-X*.689,137,Z],green)
     panel([X,119,z],[X,119,3.468-z],[X*.689,137,3.468-Z],[X*.689,137,Z],green)
     if(mid)for(let n=-7;n<=7;n++)k.rod(n*2.26,119,z,n*1.55,137,Z,.061,0x769688,5)
     for(let j=-3;j<=3;j++){
       let x=j*3.718
       if(!mid&&Math.abs(j)>2)continue
       B(x,121.682,1.734+6.451*s,1.78,2.77,1.469,stone)
       B(x,121.773,1.734+7.22*s,1.268,2.118,.112,slate)
       B(x,123.027,1.734+6.481*s,2.157,.243,1.796,bone)
       if(mid){
         B(x,121.773,1.734+7.304*s,.082,2.118,.079,green)
         B(x,121.946,1.734+7.304*s,1.268,.077,.085,green)
         for(let t of both)B(x+.544*t,123.489,1.734+6.481*s,1.348,.178,1.817,green,0,0,-.567*t)
       }
     }
     B(s*12.7,131.368,1.731,2.796,20.38,3.953,bone)
     B(s*12.7,141.338,1.731,3.081,.712,4.361,stone)
     if(hi)for(let i=-1;i<=1;i++)B(s*12.7,141.843,1.731+i*1.2,1.622,.531,.749,lead)
   }
   B(0,137.012,1.734,22.561,.239,1.728,green)
   if(hi)parkArrival(d,site,false,label)
 }
 function cps220(d,b){
   const {k,T,m,hi,mid,box:B,group:G,ring,sheet,line,doors,plaque}=d
   const {lobby,stoneTier,text,grade,terrace,panel,interior}=fittings(d,b)
   const label=text('2 2 0    C E N T R A L   P A R K   S O U T H','#e7d4ab','#333025','31px Georgia')
   const villa=rect(7.87,29.89,-30.08,-6.48)
   const tower=rect(-30.14,9.42,.076,30.03)
   k.phases(function villaFront(){
     ring(villa,(L,i)=>{
       if(i===2)return
       B(0,2.93,-.289,L,8.66,.531,bone)
       if(mid)for(let j=-2;j<=2;j++){
         let x=j*L/5
         B(x,3.473,.042,2.198,4.231,.146,stone)
         sheet(x,1.447,.121,1.901,3.946,m.deep,1,1)
         B(x,1.388,.133,2.254,.151,.182,bone)
         if(hi)B(x,3.376,.152,.075,3.851,.088,bronze)
       }
     })
     ring(tower,(L,i)=>{if(i!==0&&i!==1)sheet(0,-1.4,0,L,8.66,m.deep,Math.round(L/2.62),2)})
     // The glass fan opens onto the *private* motor court. The public street
     // elevation has a much narrower fabric vault and a bronze fanlight.
     lobby(9.424,15.053,A,29.95,7.26,label,bone,bronze,6.34,1,'villa')
   })
   k.phases(function streetEntrance(){
     const y=grade(18.872,-30.12)
     G(18.872,y,-30.12,pi,()=>{
       const D=3.993,H=7.26-y,L=22.024
       B(0,(H-2)*.5,-.223,L,H+2,.393,bone)
       B(0,H-.165,.036,L,.33,.377,stone)
       if(!mid)return
       const lamp=0xffbc5a,clr=0x504b48
       const sign=text('220 CENTRAL PARK SOUTH','#f9f1e9','#505051','45px Arial')
       doors(3.212,3.223,bronze,null,false)
       const arc=(r,t)=>[r*Math.sin(t),3.084+r*Math.cos(t)]
       for(let i=0,n=hi?19:9;i<n;i++){
         const t=pi*(i/n-.5),a=arc(1.589,t),c=arc(1.589,t+pi/n)
         line(...a,...c,.185,.189,stone,.317)
         panel([...a,.122],[...arc(.012,t),.122],[...arc(.012,t+pi/n),.122],[...c,.122],lamp)
         if(hi&&i%3===0)line(...a,0,3.084,.171,.034,bronze)
       }
       for(let i=0;i<11;i++){
         const a=(i-5)*.171,b=1.888*Math.sin(a),h=2.511+1.888*Math.cos(a)
         B(b,h,D/2,.337,.093,D,clr,0,0,-a)
         B(b,h,D,.354,.126,.106,0xcac1b2,0,0,-a)
       }
       const flag=m.villaFlag||=new T.MeshStandardMaterial({side:T.DoubleSide,map:k.tex(256,384,(c,w,h)=>{
         for(let i=0;i<13;i++){c.fillStyle=i%2?'#fcf8e8':'#b02334';c.fillRect(i*w/13,0,w/13+1,h)}
         c.fillStyle='#202a5c';c.fillRect(0,0,7*w/13,.404*h)
         c.fillStyle='#fdfaec'
         for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++)c.fillRect(i*15+6,(j+i%2*.5)*25+9,5.5,5.5)
       })})
       for(let s of both){
         B(s*1.578,3.466,D*.5,.115,.567,D,clr)
         G(s*1.649,3.469,D*.5,A*s,()=>plaque(0,0,0,3.658,.442,sign))
         B(s*2.609,2.927,.442,.479,1.185,.452,lead)
         B(s*2.609,2.927,.617,.352,.937,.183,m.light)
         for(let j of both)B(s*2.609,2.927+j*.589,.442,.584,.112,.533,coal)
         B(s*1.633,1.544,.183,.189,3.11,.319,stone)
         if(hi){
           for(let a of both)B(s*2.609+a*.128,2.927,.724,.033,.983,.057,lead)
           for(let j=0;j<6;j++)for(let r of both)
             B(s*.815,.537+j*.382,.263,.518,.043,.054,gold,0,0,.804*r)
         }
         // Leave a gap to the surveyed lamp pole at u=4.75, v=−4.05.
         const x=s*5.039,l=x+.622*s,z=4.593
         k.rod(x,4.367,.018,l,8.342,z,.064,lead,7)
         const point=(u,v)=>[l+(v*.333-u*.263)*s+s*.159*Math.sin(u*9.725+v*5)*v,8.341-u*1.792-2.888*v,z-2.071*u+v*.679]
         const n=hi?7:3
         for(let i=0;i<n;i++)for(let j=0;j<n;j++){
           let a=point(i/n,j/n),b=point((i+1)/n,j/n),c=point((i+1)/n,(j+1)/n),e=point(i/n,(j+1)/n)
           panel(e,c,b,a,flag,8/n,8/n,8*i/n,8*(1-(j+1)/n))
         }
         for(let j=0;j<3;j++){
           let X=s*(5.819+j*1.748)
           B(X,3.51,.051,1.534,4.721,.162,stone)
           sheet(X,1.271,.139,1.212,4.443,m.deep,1,1)
           interior(X,1.212,4.443,1.271,.157,{x:s*7.567,w:5.27,h:4.443,seed:2393+19*s,j:8,entrySide:0})
           B(X,1.181,.206,1.629,.137,.462,bone)
           if(hi)for(let a=1;a<4;a++)B(X,1.279+1.109*a,.187,1.254,.061,.075,bronze)
         }
         let u=s*3.587
         B(u,.416,.744,.992,.875,.947,lead)
         B(u,.827,.744,1.011,.118,.997,shade)
         const leaf=birch(k,T)
         for(let j=0;j<(hi?20:7);j++){
           let r=1-j/20
           k.plane(u,1.035+j*.066,.744,.534+.762*r,.856,leaf,j*2.259,.277*Math.sin(j),.278*Math.cos(j))
         }
       }
     })
   })
   k.phases(function motorCourt(){
     lobby(-10.36,30.047,0,39.56,7.26,label,bone,bronze,6.73,1)
     stoneTier(villa,7.26,57.91,2)
     stoneTier(rect(9.09,28.52,-28.09,-7.11),57.91,68.92,2)
     stoneTier(tower,7.26,29.86,2)
   })
   k.phases(function terraceRows(){
     terrace(18.874,57.91,-30.08,21.922,0,bronze,3)
     terrace(18.8,68.92,-28.09,19.11,0,bronze)
     terrace(-10.36,29.86,.076,39.427,0,bronze,5)
     terrace(-10.36,61,4.1,39.427,0,bronze,3)
     terrace(-10.36,107,7.03,39.427,0,bronze)
     if(mid)for(let s of both){
        // French doors and bronze guards at the broad end bays.
        const x=18.88+s*7.866
        for(let j=0;j<12;j++){
           let y=7.26+(j+.103)*(57.91-7.26)/12
           B(x,y,-30.25,2.948,.13,.637,bone)
           B(x,y+1.163,-30.514,2.811,.076,.078,bronze)
           for(let t of both)B(x+1.376*t,y+.592,-30.511,.066,1.155,.074,bronze)
           if(hi)for(let t=-7;t<=7;t++)B(x+.17*t,y+.596,-30.483,.038,1.068,.041,lead)
        }
     }
   })
   k.phases(function setbacks(){
     let lo=29.86
     for(let [h,l,r,z,Z] of [[61,-30.14,9.42,4.1,28.91],[107,-30.14,9.42,7.03,26.98],[226.61,-30.14,9.42,8.15,25.08],[263.2,-28.1,7.48,8.15,25.08],[275,-24.76,4.58,8.15,25.08],[286.14,-22.17,1.77,8.15,25.08]]){
       stoneTier(rect(l,r,z,Z),lo,h,2)
       if(mid){
         for(let q of both){
           const a=q<0?l:r
           for(let edge of [z+.382,Z-.382])B(a,(h+lo)*.5,edge,.636,h-lo,.963,bone)
         }
         if(h>200)for(let j=0;j<3;j++)B((l+r)/2,h-.613-j*.337,(z+Z)/2,r-l+.59,.152,Z-z+.843,bone)
       }
       lo=h
     }
   })
   k.phases(function courtTrees(){
     B(-10.18,288.11,16.56,18.53,4.297,12.809,stone)
     if(mid){
      for(let j=0;j<11;j++)B(-21.5+j*2.264,280.59,8.042,.438,11.051,.923,bone)
      for(let i=0;i<7;i++)B(18.871,58+i*1.551,-28.299,16.926,.153,.184,bone)
      B(19.76,3.22,29.982,20.726,.331,.492,stone)
      for(let i=0;i<=4;i++)B(9.64+5.061*i,1.64,29.969,.611,3.644,.772,stone)
      for(let j=0;j<57;j++)B(10.11+.344*j,1.388,29.96,.052,3.21,.074,lead)
      B(28.57,3.419,11.8,3.002,7.249,36.51,stone)
      const leaves=birch(k,d.T)
      for(let j=0;j<4;j++){
        const x=24.62,z=j*7
        B(x,.421,z,2.494,.86,2.592,bone)
        k.rod(x,.64,z,x,4.793,z,.121,bronze)
        for(let a=0;a<10;a++){
          const X=x+Math.sin(a*3.83+j),Z=z+Math.cos(a*3.83+j),Y=4.298+a*.243
          if(hi)k.rod(x,2.622+a*.194,z,X,Y,Z,.057,lead,5)
          for(let i=0;i<(hi?4:2);i++)d.plane(X,Y,Z,2.78,3.363,leaves,a*2.43+2.345*i,.184*Math.sin(i+j),.433*Math.cos(i+a))
        }
      }
     }
   })
 }


 function verre(d,b){
   const {m,k,hi,mid,box:B,sheet,ring,deck}=d
   const {lobby,panel,text}=fittings(d,b)
   const base=[[-19.41,30.56],[7.112,30.56],[7.112,-.084],[19.401,-.084],[19.401,-7.313],[11.649,-7.313],[11.649,-12.27],[19.39,-12.27],[19.39,-30.58],[-13.41,-30.58],[-13.41,.18],[-19.41,.18]]
   ring(base,(L,i)=>{
     if(i===0||i===8)return
     sheet(0,-1.089,0,L,9.234,m.onyx,Math.max(1,Math.round(L/1.736)),2)
   })
   lobby(-6.15,30.59,0,26.522,8.145,text('5 3   W E S T   5 3','#e4d7bc','#232628'),lead,bronze,7.333)
   lobby(2.99,-30.59,pi,32.81,8.145,text('5 3 W 5 3'),slate,m.nickel,7.731)
   deck(base,8.145,slate)
   // Five interlocking vertical blades with independent roof peaks. Sloping
   // north and south edges stay inside the irregular through-lot projection.
   const strips=[[-19.41,-13.41,.18,30.56,186,14],[-13.41,-6.492,-30.58,30.56,289,-3],[-6.492,7.112,-30.58,30.56,320,-5],[7.112,11.649,-30.58,-.084,274,-9],[11.649,19.39,-30.58,-12.27,195,-19]]
   for(let [j,[l,r,n,s,top,peak]] of strips.entries())k.phases(function foldedGlass(){
     const levels=[8.145,34,62,94,138,188,223,249,272,295].filter(y=>y<top-14)
     levels.push(top)
     function edge(y,dir){
       const t=(y-levels[0])/(top-levels[0]),k=.49*t+.51*Math.pow(t,2.23)
       return (1-k)*(dir===1?s:n)+k*(peak+dir*.393)
     }
     for(let i=1;i<levels.length;i++){
       const y=levels[i-1],Y=levels[i],dy=Y-y
       for(let dir of both){
         const z=edge(y,dir),Z=edge(Y,dir),a=dir===1?l:r,b=dir===1?r:l
         const A=[a,y,z],B=[b,y,z],C=[b,Y,Z],D=[a,Y,Z]
         const qty=Math.max(2,Math.round((r-l)/1.766))
         panel(A,B,C,D,m.onyx,qty,dy/4.11,j,y/4.11)
         if(mid||j===2){
           k.rod(...A,...D,.256,slate,5)
           if((i+j)%2)k.rod(...A,...C,.48,lead,5)
           else k.rod(...B,...D,.48,lead,5)
         }
         if(hi){
           for(let q=1;q<qty;q++){
             const x=a+(b-a)*q/qty
             k.rod(x,y,z,x,Y,Z,.063,lead,4)
           }
           for(let q=0;q<Math.round(dy/4);q++){
             const u=q/Math.round(dy/4)
             k.rod(a,y+u*dy,z+u*(Z-z),b,y+u*dy,z+u*(Z-z),.104,lead,4)
           }
         }
         const side=q=>[b,q,edge(q,-dir)]
         const z0=side(y),z1=side(Y)
         // Tiny inward offset avoids coincident faces inside adjoining blades.
         const delta=dir*.013
         panel([b-delta,y,z],[b-delta,y,z0[2]],[b-delta,Y,z1[2]],[b-delta,Y,Z],m.deep,Math.ceil(Math.abs(z-z0[2])/1.991),dy/4.11,0,y/4.11)
         if(mid){
           if((i+j)%2)k.rod(...B,...z1,.492,lead,6)
           else k.rod(...z0,...C,.492,lead,6)
           if(hi)k.rod(...z1,...C,.133,lead,6)
         }
       }
     }
     B((l+r)/2,top-.117,peak,r-l+.107,.242,.921,lead)
   })
 }

})()
