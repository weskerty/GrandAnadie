'use strict'
// Koch's and the low eastern row, West 125th between Powell and Lenox.
// Local coordinates continue east from the Studio Museum facade. The
// four shop doors use independent sidewalk samples. See harlem125.md.
;(()=>{
const {min,max,PI,abs,round,sin,cos,hypot,floor,sqrt}=Math,H=PI/2,D=[-1,1],tau=2*PI
const iron=0x2b2a29,coal=0x201f21,black=0x121418,steel=0x8c8985,bronze=0x7e5632,brown=0x654430,
 gold=0xc89652,grass=0x3e6338,wheat=0xd3ac70,stone=0xcbb291,rose=0xb98269,brick=0xb94e35,
 white=0xfff9ef,ivory=0xebe5d8,beige=0xd7c7af,red=0xc72236,orange=0xf25c18,blue=0x1b4a76
const paint=1,metal=2,flooring=3,cloth=4,wood=5,light=6,tile=7,paper=8,glaze=9,brickwork=10
const tones=[0x234568,0xc9512e,0x504453,0xefe3c8,0xe4e6df,0x294638,0x242322,0xcc9651,0x654134]
const ox=42.087,oz=30.857
const local=(x,z)=>[x-ox,z-oz]
const bins=['1057820','1081600']
const shops=[
 // left, right, floor, service wall, door axis, sign
 [11.532,16.157,8.477,0,13.714,'136'],
 [16.157,29.297,8.629,27.561,22.817,'snipes'],
 [29.297,41.743,8.612,31.612,35.346,'Fino'],
 [41.743,49.695,8.568,19.338,45.332,'PANDA'],
 [49.695,61.016,8.438,0,55.377,'RETAIL SPACE'],
 [61.016,72.686,8.153,24.121,68.812,'Cane’s']
].map(([a,b,h,d,x,title],id)=>({id,a,b,h,d,x,title,w:b-a,m:(a+b)*.5,objects:[],meals:id===3||id===5}))
for(const q of shops){
 if(!q.d)continue
 const {a,b,d,m,w,meals,id}=q
 const place=(x,z,u,v,what)=>q.objects.push([x,z,u,v,what])
 if(!meals){
    // Separated merchandise islands leave two free wall galleries.
    for(let i=0;i<4;i++){
      for(let t of D)place(m+t*(i===0?2.994:2.257),4.993+i*4.794,1.376,2.314,id===1&&i!==2?'shoes':'rack')
    }
    for(let t of D)place(m+t*(w*.5-.651),12.635,.997,21.042,id===1?'shoeWall':'clothes')
    if(id===2)for(let t of D)place(m+t*4.341,1.462,1.708,1.116,'window')
    place(m+1.376,d-3.939,5.181,1.016,'till')
    place(m-2.683,d-2.177,2.735,3.801,'booth')
 }else{
    const n=id===3?3:4
    for(let i=0;i<n;i++){
      place(a+1.561,3.332+i*3.204,2.44,1.966,'table')
      if(id===5||i===1)place(b-1.561,3.332+i*3.204,2.439,1.969,'table')
    }
    if(id===5)place(m-.061,7.755,1.256,6.658,'counter')
    place(m-.851,d-4.093,w-2.652,1.036,'service')
    place(m,d-.716,w-.358,1.294,'kitchen')
 }
}
let height
const sat=x=>min(1,max(0,x))
function init(k,b){
 const c=cos(b.ry),s=sin(b.ry)
 height=(x,z)=>k.height(b.x+(x-ox)*c+(z-oz)*s,b.z-(x-ox)*s+(z-oz)*c)
 for(let q of shops)q.sill=height(q.x,-1.143)+.023
}
function locate(x,z){
 if(x<shops[0].a||x>shops.at(-1).b||z< -1.143||z>61.792)return
 return shops.find(q=>x>=q.a&&x<=q.b)
}
function walk(X,Z){
 const x=X+ox,z=Z+oz,q=locate(x,z)
 if(!q?.d||z>q.d||z<.753&&abs(x-q.x)>1.211)return null
 return q.sill+(q.h-q.sill)*sat((z+1.143)/1.897)
}
function block(X,Z){
 const x=X+ox,z=Z+oz,q=locate(x,z)
 if(!q)return false
 if(z<-.062)return false
 if(!q.d||z>q.d-.367||x<q.a+.381||x>q.b-.381)return true
 if(z<(q.meals?1.453:1.967))return abs(x-q.x)>.951
 return q.objects.some(([a,b,w,d])=>abs(x-a)<w*.5+.197&&abs(z-b)<d*.5+.197)
}
const words=['136','snipes','Fino','PANDA','E X P R E S S','RETAIL SPACE','Cane’s','Raising','CHICKEN FINGERS',
  'HARLEM','SHOES','SALE','NEW YORK','125 ST','OPEN','M E N','W O M E N','S N E A K E R S','OFF','50%',
  'PICK UP','ORDER HERE','BOX COMBO','THE SANDWICH','ONE LOVE','LEMONADE','SWEET TEA','GRILLED CHICKEN',
  'BEIJING BEEF','FRIED RICE','CHOW MEIN','BOWLS','PLATES','SIDES','ORDER','DRINKS','HARLEM  •  NYC',
  '132','130','124','OPEN DAILY','NEW ARRIVALS','S N I P E S','FIT','LACE UP','CHECK OUT','RAISING CANE’S',
  'PANDA EXPRESS','CASHIER','HARLEM  •  125TH STREET','WELCOME','136 W 125 ST','PUSH','EXIT','NYC','FITTING ROOM',
  '124 STREET','SERVICE','FOR LEASE']
function kit(k,id,lod){
 const T=k.T,m=k.shared.east125||={},frame=k.frame().clone(),key='m'+id
 if(!m[key]){
   const mat=m[key]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   mat.userData.east125=id;mat.userData.noShadow=true
   mat.name=id<0?'Koch · windows':'West 125 · '+shops[id].title
   mat.customProgramCacheKey=()=>'West 125th 1'
   const inverse=frame.clone().invert()
   mat.onBeforeCompile=s=>{
     const v='uniform mat4 efInv; varying vec3 efP; varying vec3 efN; varying vec2 efU;\n'
     s.uniforms.efInv={value:inverse}
     s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       efP=(efInv*modelMatrix*vec4(position,1.)).xyz;
       efN=normalize(mat3(efInv*modelMatrix)*normal);
       efU=uv;
     `)
     s.fragmentShader=v+`
       float efHash(vec2 p){
         vec3 q=fract(p.xyx*vec3(.13357,.13371,.15554));
         q+=dot(q,q.zxy+34.197);
         return fract((q.y+q.z)*q.x);
       }
       float efLine(float v,float w){
         float d=clamp(.56*fwidth(v),.001,.079);
         return 1.-smoothstep(w-d,w+d,abs(v));
       }
       vec3 efTint(vec3 col){
         vec3 p=efP,n=normalize(efN);
         if(!gl_FrontFacing)n=-n;
         vec3 eye=(efInv*vec4(cameraPosition,1.)).xyz;
         vec3 v=normalize(eye-p),r=reflect(-v,n);
         float f=efU.x,b=efU.y;
         vec2 uv=abs(n.y)>.69?p.xz:vec2(abs(n.x)>.671?p.z:p.x,p.y);
         float fade=1.-smoothstep(.007,.071,length(fwidth(uv)));
         float grain=(efHash(floor(uv*281.))-.5)*fade;
         float edge=pow(1.-clamp(dot(n,v),.0,1.),2.);
         if(f>5.5&&f<6.5)return col*b;
         if(f>8.5&&f<9.5){
           vec2 p2=p.xy+r.xy*33./max(.07,abs(r.z));
           vec2 v2=p2/vec2(2.879,3.996);
           float sky=smoothstep(.133,.182,r.y);
           float bar=1.-smoothstep(.37,.392,abs(fract(v2.x)-.5));
           float lite=efHash(floor(v2));
           vec3 reflection=mix(vec3(.233,.17,.133),vec3(.072,.097,.113),
              bar*(1.-smoothstep(.26,.321,abs(fract(v2.y)-.461))));
           reflection=mix(reflection*(.53+.52*lite),vec3(.643,.779,.887)*(.79-r.y*.62),sky);
           return mix(col*b,reflection,.363+.467*edge)+vec3(.051)*bar;
         }
         float h=p.y-(p.x<49.?8.61:8.153);
         vec2 q=abs(mod(p.xz,vec2(3.232,3.544))-vec2(1.616,1.772));
         float light=1.-smoothstep(.13,2.341,length(q));
         float sun=(1.-smoothstep(.0,8.057,p.z))*(.124+.401*max(.0,-n.z)+.44*max(.0,n.y));
         float illum=.557+.37*light+.82*sun+.174*max(.0,n.y);
         float base=smoothstep(.0,.721,h+max(n.y,.0)*2.);
         float w=abs(p.x-22.731);
         if(p.x<41.747&&p.z<24.772){
           if(p.x>29.29)w=abs(p.x-35.52);
           vec2 a=vec2(abs(w-2.26),abs(mod(p.z-2.593,4.794)-2.397));
           float shadow=1.-smoothstep(.0,.831,length(max(vec2(.0),a-vec2(.711,1.009))));
           if(h<.118)illum*=1.-.521*shadow;
         }
         vec3 tint=p.x>41.744?vec3(1.116,.91,.739):vec3(1.,.965,.931);
         if(f<1.5)col*=1.+.179*grain;
         else if(f<2.5)col*=.711+.794*edge+2.173*pow(abs(r.y),12.);
         else if(f<3.5||f>6.5&&f<7.5){
            vec2 t=fract(uv/(f<3.5?.911:.184))-.5;
            col*=.887+.277*grain;
            col*=1.-.329*max(efLine(t.x,.004),efLine(t.y,.004));
            col+=vec3(.042,.036,.032)*edge;
         }else if(f<4.5)col*=.781+.339*edge+.312*grain;
         else if(f<5.5)col*=.752+.357*efHash(vec2(floor(uv.x*76.),.5))+.17*grain;
         else if(f>9.5){
           vec2 t=uv/vec2(.264,.096);
           t.x+=.5*mod(floor(t.y),2.);
           float discolor=efHash(floor(t));
           vec2 a=fract(t)-.5;
           col*=.726+.334*discolor;
           col=mix(col,vec3(.311,.267,.214),max(efLine(a.x,.016),efLine(a.y,.054)));
         }
         return col*tint*(illum*(.694+.306*base)*b)+vec3(.003);
       }
     `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=efTint(diffuseColor.rgb);')
   }
 }
 if(!m.atlas&&!lod){
   m.cells={}
   m.atlas=k.tex(1024,1024,c=>{
     c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
     words.forEach((s,i)=>{
       const x=i%3*340+170,y=floor(i/3)*51+25
       c.font=s==='Cane’s'?'bold italic 44px Georgia':s==='Fino'?'40px Verdana':'bold 39px Arial'
       let w=min(328,Math.ceil(c.measureText(s).width))
       c.fillText(s,x,y+1,w)
       m.cells[s]=[x-w*.5-4,y-24,w+8,48]
     })
   })
   m.atlas.anisotropy=4
   m.letters=new T.MeshBasicMaterial({map:m.atlas,vertexColors:true,alphaTest:.31})
   m.letters.userData.noShadow=true
   m.glass=new T.MeshStandardMaterial({transparent:true,opacity:.214,depthWrite:false,side:T.DoubleSide,color:0xb4c5c8,metalness:.241,roughness:.179})
   m.glass.userData.noShadow=true
   m.glass.forceSinglePass=true
 }
 const U=new T.Matrix4(),a=new T.Quaternion(),e=new T.Euler(),t=new T.Vector3(),s=new T.Vector3()
 const geom=new T.PlaneGeometry(),rgb=new T.Color()
 geom.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 const print=(str,x,y,z,w,h,c=white,r=PI)=>{
    if(lod)return
    const [l,v,W,H]=m.cells[str]
    rgb.setHex(c)
    for(let i=0;i<4;i++){
      geom.attributes.uv.setXY(i,(l+i%2*W)/1024,1-(v+(i>>1)*H)/1024)
      geom.attributes.color.setXYZ(i,rgb.r,rgb.g,rgb.b)
    }
    k.add(geom,m.letters,U.compose(t.set(x,y,z),a.setFromEuler(e.set(0,r,0)),s.set(w,h,1)))
 }
 return {...window.ApolloHouse.tools(k,frame,id,{paint:m[key],print}),lod,m}
}

function mass(k,lod){
 const {box:B,rod:R}=k
 const side=lod<2?k.finish('plaster'):0xd4bfaa
 const deck=lod<2?k.finish('charcoal'):0x514949
 for(let [a,b,y,h,d,c] of [[11.534,41.74,8.587,27.417,61.84,0xc8ab82],[41.74,72.688,8.307,6.013,61.742,0x76655a]]){
   const low=a>40,x=(a+b)*.5,w=b-a,top=y+h
   if(lod)B(x,y+h*.5-1.089,d*.5+.123,w,h+2.178,d-.246,c)
   else{
     // Retain the six story facade at the original street line. The
     // client loads the first portion of the sales floors on approach.
     const cutoff=low?4.881:5.529
     B(x,y+(cutoff+h)*.5,d*.5+.124,w,h-cutoff,d-.248,c)
     const z=low?24.38:31.989
     B(x,y+cutoff*.5-1.011,(d+z)*.5,w,cutoff+2.022,d-z,c)
     for(let s of D)B(x+s*(w*.5-.094),y+cutoff*.5-1.081,z*.5,.188,cutoff+2.162,z,c)
   }
   B(x,top+.103,d*.5+.046,w-.018,.211,d-.249,deck)
   if(lod>1)continue
   for(let s of D){
     B(x+(w*.5-.113)*s,top+.294,d*.5,.231,.642,d,c)
     B(x,top+.286,(s>0?d-.123:.047),w,.614,.231,c)
     B(x+(w*.5-.112)*s,top+.641,d*.5,.257,.061,d,steel)
   }
   // Hoods, ducts and fans behind the parapet, varying by lot.
   const n=low?5:7
   for(let j=0;j<n;j++){
     const a=x+6.173*cos(j*1.481),v=7.856+6.927*j
     B(a,top+.407,v,3.417,.372,4.183,deck)
     B(a,top+1.012,v,2.053,.862,3.677,0x9a9789)
     if(!lod){
       B(a,top+1.448,v,2.168,.112,3.833,0xb7b6a9)
       B(a,top+1.022,v+1.867,1.731,.671,.097,iron)
       for(let i=0;i<5;i++)B(a,top+.826+i*.101,v+1.936,1.767,.033,.072,steel)
       for(let t of D)R(a,top+1.479,v+t*.827,a,top+1.546,v+t*.827,.588,iron,9)
       B(a+2.627,top+.778,v,3.189,.519,1.041,steel)
       B(a+4.213,top+.612,v,.688,.749,1.115,steel)
     }
   }
   if(!low){
     B(17.239,top+1.824,53.197,8.363,3.313,12.739,0xb69675)
     B(17.239,top+3.529,53.197,8.593,.298,12.942,iron)
     B(29.218,top+1.592,31.841,5.488,2.718,7.632,side)
     B(29.218,top+2.989,31.841,5.646,.117,7.812,steel)
     // Party wall above the adjacent single story. The four slim
     // chimney shafts line up with the bands on the 124th elevation.
     for(let j=0;j<4;j++){
       const z=9.783+j*14.128
       B(b+.094,y+16.918,z,.369,21.467,1.618,0xa68569)
       B(b-.348,top+.923,z,1.247,2.441,1.712,0xb89370)
       B(b-.344,top+2.133,z,1.336,.161,1.924,0x786a60)
     }
   }
 }
}
// The buff brick and terracotta elevation of the former H. C. F. Koch
// department store. Each broad arch sits over a triplet, above two floors
// of paired windows with nested lower lights and raised spandrels.
function koch(g,j=-1){
 const {k,print,lod,X,arc,face}=g,{box:B,rod:R}=k
 const fac=0xd1ac77,cap=0xe5ca99,band=0x9b694e,casing=0x755144,terra=0xb4785f,foot=0xc29477
 const x0=11.534,width=30.206,mid=x0+width*.5,dx=(width-.54)/5
 const h=8.584,W=width
 const p=(x,y,z,w,v,d,c,a=0)=>B(x,y+h,z,w,v,d,c,a)
 const glass=(x,y,z,w,a,c,t=.943)=>X(x,h+y,z,w,a,.053,c,glaze,t)
 const bar=(x,y,z,u,v,w,c=iron)=>p(x,y,z,u,v,w,c)
 const shadow=0x4c4037
 const radial=(x,y,z,r,j,col)=>{
   const a=PI*(j+.057)/11,b=PI*(j+.934)/11
   const at=(t,u)=>[x+u*cos(t),h+y+u*sin(t),z]
   face(at(a,r),at(a,r+.261),at(b,r+.261),at(b,r),col,paint,.87)
 }
 if(j<0){
 p(mid,16.536,.151,width,22.29,.279,fac)
 for(let j of [5.54,13.76,14.102,17.629,22.965,23.241,25.71,27.414]){
   const major=j===14.102||j===23.241||j===27.414
   p(mid,j,-.093,W,major?.237:.132,major?.684:.378,major?cap:band)
   if(!lod&&major){
     p(mid,j-.167,-.216,W,.067,.244,fac)
     p(mid,j+.136,-.146,W,.047,.589,0x866e58)
     for(let i=0;i<58;i++)p(mid+(i-28.5)*.504,j-.149,-.291,.246,.184,.197,stone)
   }
 }
 for(let j=0;j<=5;j++){
   const x=mid+(j-2.5)*dx
   p(x,9.728,-.167,.851,8.224,.486,fac)
   p(x,15.845,-.086,.717,3.417,.341,cap)
   p(x,19.162,-.079,.928,3.114,.398,foot)
   if(lod)continue
   p(x,9.707,-.398,.497,7.016,.073,0xc59461)
   for(let s of D)p(x+s*.278,9.842,-.429,.067,6.513,.076,cap)
   for(let t of [5.883,12.927,13.437,17.767,18.212,20.062]){
     const big=t>17||t<6
     p(x,t,-.209,big?1.171:1.023,.198,.708,cap)
     p(x,t+.155,-.18,big?1.247:1.117,.113,.697,band)
   }
   for(let t of [6.71,9.727,12.044]){
     R(x,t+h,-.415,x,t+h,-.519,.244,terra,10)
     R(x,t+h,-.514,x,t+h,-.551,.161,cap,10)
     R(x,t+h,-.55,x,t+h,-.573,.079,band,8)
   }
   for(let r of [-1,0,1])p(x+r*.27,13.239,-.438,.176,.524,.233,wheat)
 }
 return
 }
 {
   const x=mid+(j-2)*dx
   p(x,9.774,.009,dx-.674,8.042,.197,shadow)
   for(let t of [0,1]){
     const y=7.118+3.973*t
     for(let s of D){
       const u=x+1.286*s
       glass(u,y,-.142,2.239,2.99,j%3===2?0x234147:0x45534e,.831+.111*sin(u*3.14))
       bar(u,y+.567,-.229,2.281,.096,.161,casing)
       if(!lod){
         bar(u,y-.416,-.193,.093,2.031,.107,casing)
         for(let a of D){
           bar(u+a*1.136,y,-.214,.10,3.026,.176,terra)
           bar(u+a*.561,y-.198,-.189,.962,.073,.119,iron)
         }
         bar(u,y+1.491,-.172,2.283,.084,.11,terra)
         if((t+j+s)%3===0)X(u,h+y+.979,-.204,2.116,.596,.029,0x555044,paper,.643)
       }
     }
     p(x,y,-.257,.141,3.197,.30,rose)
     const yp=y+1.999
     p(x,yp,-.189,5.238,.938,.389,terra)
     if(!lod){
       for(let s of D){
         p(x+s*1.248,yp,-.382,2.297,.684,.063,rose)
         p(x+s*1.248,yp,-.418,2.149,.542,.037,0xa47560)
         for(let a of D)p(x+s*1.248+a*.941,yp,-.453,.064,.451,.057,stone)
       }
       p(x,yp+.461,-.376,5.263,.079,.236,cap)
     }
   }
   // The small lower arches sit below a projecting stone balcony.
   for(let n=-1;n<=1;n++){
     const u=x+n*1.605
     p(u,15.642,.002,1.311,2.562,.089,black)
     glass(u,15.58,-.073,1.204,2.285,0x586465)
     arc(u,h+16.683,-.224,.592,.613,.127,.188,terra,paint,lod?7:11)
     const points=[u,h+16.683,-.101],cells=[],count=lod?6:10
     for(let a=0;a<=count;a++){
       points.push(u+.596*cos(a*PI/count),h+16.683+.614*sin(a*PI/count),-.101)
       if(a)cells.push(0,a,a+1)
     }
     g.mesh(points,cells,0x72584b,glaze,.671)
     p(u,16.618,-.183,1.289,.096,.13,casing)
     for(let s of D)p(u+s*.643,15.573,-.14,.115,2.299,.232,band)
     glass(u,24.513,-.069,1.219,1.802,0x756c5c)
     p(u,24.623,-.116,1.223,.073,.078,brown)
     if(!lod){
       p(u,24.491,-.119,.048,1.872,.075,black)
       for(let s of D)p(u+s*.649,24.493,-.177,.074,1.924,.215,casing)
       p(u,23.546,-.193,1.39,.126,.267,cap)
       p(u,25.421,-.101,1.396,.096,.18,band)
     }
   }
   // The arcade has a continuous archivolt and eleven voussoirs.
   const cy=19.921,r=2.316,ab=2.214
   arc(x,h+cy,-.384,r,ab,.361,.367,stone,paint,lod?10:21)
   p(x,18.949,-.026,r*2,2.023,.089,shadow)
   for(let t of [-1,0,1]){
     const u=x+t*1.576
     const arcAt=a=>[a,h+cy+ab*sqrt(max(0,1-((a-x)/r)**2)),-.114]
     const count=lod?3:6,points=[],cells=[]
     for(let n=0;n<=count;n++){
       const a=u+1.423*(n/count-.5)
       points.push(a,h+17.973,-.114,...arcAt(a))
       if(n){const j=n*2;cells.push(j-2,j-1,j,j,j-1,j+1)}
     }
     g.mesh(points,cells,0x374d52,glaze,.775)
     p(u,19.911,-.176,1.496,.094,.097,casing)
     if(!lod)p(u,18.75,-.171,1.371,.062,.089,steel)
   }
   for(let s of D){
     p(x+s*.797,19.934,-.172,.278,3.872,.293,cap)
     p(x+s*2.331,18.962,-.232,.289,2.077,.361,fac)
   }
   if(lod)return
   // Each voussoir runs just proud of the stone ring.
   for(let i=0;i<11;i++)radial(x,cy,-.394,r+.039,i,i===5?cap:0xc6aa84)
   for(let i=-6;i<=6;i++){
      const u=x+i*.362
      p(u,18.253,-.401,.097,.464,.113,cap)
      p(u,18.121,-.411,.149,.142,.132,stone)
   }
   p(x,18.523,-.362,4.973,.098,.277,cap)
   p(x,17.964,-.338,5.061,.139,.282,stone)
   p(x,22.434,-.379,.397,.742,.223,cap)
   for(let s of D){
      R(x+s*2.158,h+22.118,-.145,x+s*2.158,h+22.118,-.343,.25,rose,9)
      R(x+s*2.158,h+22.118,-.325,x+s*2.158,h+22.118,-.398,.157,cap,8)
   }
 }
}

function back(g){
 const {X,k,lod,print}=g,{box:B,rod:R}=k
 // W 124th loading apron. Avoid stepping into the actual sidewalk.
 for(let [first,last,y,z,n] of [[11.53,41.74,8.57,61.836,5],[41.74,72.69,8.307,61.742,1]]){
   const w=last-first,x=(first+last)*.5
   for(let i=0;i<5;i++){
     const u=x+(i-2)*5.916
     const h=y+(i%2?.038:0)
     B(u,h+1.845,z+.089,4.951,3.867,.198,iron)
     if(!lod){
       B(u,h+1.781,z+.174,4.628,3.617,.097,i%2?0x565a5d:0x797a79)
       for(let j=0;j<14;j++)B(u,h+.071+j*.245,z+.221,4.58,.021,.041,0x353638)
       B(u,h+3.957,z+.237,4.971,.24,.531,0x654d43)
       X(u,h+4.141,z+.291,.879,.131,.214,white,light,1.21)
       print('SERVICE',u,y+3.946,z+.524,1.526,.162,white,0)
     }
     if(n===1)continue
     for(let j=1;j<n;j++)for(let a of D){
       const v=h+2.393+4.547*j,b=u+a*1.21
       B(b,v,z+.074,2.14,2.672,.124,brown)
       X(b,v,z+.169,1.936,2.532,.077,0x46514a,glaze,.546)
       B(b,v-1.359,z+.112,2.269,.091,.391,stone)
       if(!lod){
         B(b,v,z+.237,.064,2.618,.112,iron)
         B(b,v+.354,z+.211,2.029,.071,.123,iron)
       }
     }
   }
   if(!lod){
     B(x,y+4.456,z+.083,w,.232,.284,steel)
     B(x,y+4.613,z+.083,w,.067,.337,black)
     for(let s of D)R(x+s*w*.483,y+.114,z+.266,x+s*w*.483,y+4.442,z+.266,.082,steel,7)
   }
 }
}
function storefront(g,q){
 const {k,lod,X,R,print,face,m}=g,{box:B,rod}=k
 const {a,b,w,x,m:mid,h,title,id,d}=q
 const top=id<3?14.16:13.29
 const tint=[0x695342,iron,0x6c6b68,0x272320,0x657077,0x373336][id]
 const band=id===1?1.479:id===3?1.852:id===5?2.098:1.321
 const y=top-band,l=(a+b)*.5
 B(l,y+band*.5,.309,w-.032,band,1.074,tint)
 B(l,y+.064,-.166,w-.117,.067,.244,black)
 B(l,top-.092,-.202,w-.038,.14,.351,id===5?red:steel)
 if(id>2){
   B(l,13.708,.027,w-.053,.918,.672,tint)
   B(l,14.173,-.102,w-.037,.099,.641,black)
 }
 const low=id===0||!d
 if(lod||low)X(l,(y+h)*.5,.132,w-.181,y-h+.314,.087,low?0x3a444d:0x5d5142,glaze,.493)
 if(!lod){
    if(id===1){
      for(let j=0;j<w/.162-.12;j++)B(a+.081+j*.162,y+band*.5,-.244,.068,band-.114,.104,0x494648)
      print(title,l,y+.751,-.357,4.127,.933)
      X(l-2.285,y+1.022,-.349,.356,.363,.11,orange,light,1.36)
    }else if(id===2){
      B(l,y+.662,-.221,6.096,1.076,.243,black)
      print(title,l,y+.673,-.372,3.648,.922)
    }else if(id===3){
      B(l,y+.901,-.239,w-.711,1.573,.171,beige)
      print('PANDA',l-.821,y+1.114,-.387,4.309,.72,red)
      print('E X P R E S S',l-.836,y+.503,-.39,3.852,.274,black)
      R(l+1.863,y+1.055,-.246,l+1.863,y+1.055,-.407,.819,red,light,19,1.106)
      R(l+1.863,y+1.055,-.407,l+1.863,y+1.055,-.434,.613,white,paint,19)
      for(let s of D){
         R(l+1.863+s*.267,y+1.384,-.422,l+1.863+s*.267,y+1.384,-.461,.145,black,paint,9)
         R(l+1.863+s*.142,y+1.072,-.426,l+1.863+s*.142,y+1.072,-.47,.108,black,paint,9)
      }
      R(l+1.863,y+.966,-.431,l+1.863,y+.966,-.459,.117,black,paint,7)
    }else if(id===5){
      for(let i=0;i<9;i++)B(l,y+.248+i*.245,-.263,w-.327,.137,.201,0x4b4a47)
      const u=l-2.78
      B(l+2.086,y+.955,-.289,5.301,1.718,.258,0xe7d8ba)
      for(let j=0;j<23;j++)B(l-.458+j*.227,y+.961,-.461,.087,1.699,.113,0x65615a)
      X(u,y+1.259,-.47,3.246,1.721,.277,red,light,1.046,0,0,-.137)
      print(title,u,y+1.141,-.624,3.413,1.136,white)
      print('Raising',u+.386,y+1.917,-.626,1.786,.53,white)
      B(u,y+.425,-.464,3.019,.492,.27,black)
      print('CHICKEN FINGERS',u,y+.409,-.661,2.735,.29,white)
    }else if(id===4){
      print(title,l,y+.741,-.348,6.253,.739,white)
      print('FOR LEASE',l,h+1.986,-.061,3.864,.539,white)
    }else print('136 W 125 ST',l,y+.721,-.307,3.34,.352)
 }
 for(let s of D){
   const p=l+s*(w*.5-.121)
   B(p,(top+h)*.5-.5,.099,.224,top-h+1,.673,id<3?iron:coal)
   if(!lod)B(p,(top+h)*.5,-.256,.123,top-h,.057,steel)
 }
 for(let [left,right] of [[a+.193,x-1.183],[x+1.183,b-.193]]){
    const n=max(1,round((right-left)/1.879)),dx=(right-left)/n
    for(let j=0;j<n;j++){
       const u=left+(j+.5)*dx
       B(u,h-.149,.069,dx,.729,.366,tint)
       B(u,h+.201,-.057,dx,.093,.32,steel)
       for(let t of D)B(u+t*(dx*.5-.031),(h+y)*.5,.041,.064,y-h-.081,.133,iron)
       if(!lod&&!low){
         k.plane(u,(h+y+.199)*.5,.057,dx-.051,y-h-.199,m.glass,PI)
         B(u,h+2.697,-.022,dx,.094,.165,iron)
         if(title==='Fino'&&j===1){
           X(u,h+2.161,.136,.721,.863,.071,red,paint,1.361)
           print('50%',u,h+2.268,.063,.603,.384)
           print('OFF',u,h+1.931,.061,.391,.222)
         }
       }
    }
 }
 if(!d||lod){
    B(x,h+1.351,.033,.068,2.712,.13,iron)
    B(x,h+2.693,.039,2.434,.122,.13,iron)
    for(let s of D)B(x+s*.176,h+1.273,-.058,.034,.539,.098,steel)
    return
 }
 // Pitch the threshold from the measured public sidewalk to the shop.
 face([x-1.203,q.sill,-1.143],[x+1.203,q.sill,-1.143],[x+1.203,h,.757],[x-1.203,h,.757],steel,tile)
 B(x,h+.023,.864,2.341,.046,.282,0x969086)
 for(let s of D){
   B(x+s*1.112,h+1.394,.673,.104,2.763,1.395,tint)
   B(x+s*1.047,h+1.434,1.342,.094,2.683,.071,steel)
   rod(x+s*.993,h+.866,.553,x+s*.993,h+1.451,.553,.026,steel,6)
   for(let p of [.899,1.408])rod(x+s*.991,h+p,.553,x+s*1.11,h+p,.553,.016,steel,5)
   if(id===2||id===1)B(x+s*1.264,h+.752,1.591,.124,1.463,.326,0x424449)
 }
 B(x,h+2.749,.311,2.438,.121,.636,tint)
 const glassT=h+2.816
 if(y>glassT+.154){
    k.plane(x,(glassT+y)*.5,.094,2.268,y-glassT,m.glass,PI)
    print(['','136','132','130','','124'][id],x,glassT+.232,-.044,.762,.269)
 }
 B(x,h+2.664,.686,1.237,.059,.674,black)
 X(x,h+2.621,.681,.875,.066,.211,white,light,2.471)
 B(x,h+2.646,1.494,.726,.257,.107,0x264035)
 print('EXIT',x,h+2.646,1.571,.554,.199,white,0)
}

function room(g,q){
 const {X,print,group}=g,{a,b,d,m,w,meals,id,h}=q
 const y=id<3?5.347:4.619
 const loft=id===1||id===5
 const walls=meals?id===3?ivory:brick:id===1?0xbbbcba:white
 X(m,h-.254,(d+.753)*.5,w,.508,d-.753,meals?0xa78b70:id===2?0xa3a2a0:0x68665f,flooring)
 X(m,h+y+.123,d*.5,w,.258,d,loft?black:white)
 for(let l of D){
   const x=m+l*(w*.5-.087)
   X(x,h+y*.5,d*.5,.181,y,d,walls,id===5?brickwork:paint)
   X(x-l*.094,h+.145,d*.5,.052,.289,d,coal,metal)
   if(meals)X(x-l*.118,h+1.426,d*.5,.107,.153,d,red)
   const W=(w*.5-l*(q.x-m)-1.208)
   X(q.x+l*(1.208+W*.5),h-.11,.376,W,.277,.753,beige,flooring)
 }
 X(m,h+y*.5,d,w,y,.247,id===1?iron:id===2?0xbab7b3:0xbeb5a6,meals?tile:paint)
 if(!meals){
   X(m,h+2.662,d-.173,w*.776,3.451,.124,id===1?black:coal,metal)
   print(id===1?'S N I P E S':'Fino',m,h+3.19,d-.264,id===1?6.192:4.271,id===1?.816:1.232)
   print('HARLEM  •  NYC',m,h+2.178,d-.261,2.796,.23,id===1?orange:ivory)
 }
 const n=round(d/3.47)
 const count=id===3?2:3
 for(let j=0;j<count;j++){
    const x=m+w*.724*(j/(count-1)-.5),r=d/n
    X(x,h+y-.265,d*.5,.083,.086,d-.173,loft?steel:iron,metal)
    for(let i=0;i<n;i++){
      const z=r*(i+.5)
      X(x,h+y-.146,z,.071,.231,.113,iron,metal)
      X(x,h+y-.346,z,.229,.102,2.514,loft?iron:steel,metal)
      X(x,h+y-.406,z,.166,.031,2.444,meals?0xffd694:0xfff7e6,light,2.917)
    }
 }
 if(loft){
   for(let s of D){
     const x=m+s*w*.212
     X(x,h+y-.114,d*.5,.194,.231,d-.271,0x363733,metal)
   }
   for(let j=1;j<n;j++)X(m,h+y-.51,j*d/n,w-.166,.181,.19,0x242524,metal)
 }
}
function shoe(g,x,y,z,t=0,a=1){
 const {mesh,X}=g
 const c=tones[t%tones.length],points=[],tri=[]
 // A stepped sole and an angled leather upper share a heel and toe.
 const line=[[-.169,.037],[-.153,.165],[-.064,.168],[.019,.101],[.132,.082],[.189,.048],[.168,.032]]
 for(let s of D)for(let [u,h] of line)points.push(x+u*a,y+h,z+s*.063)
 for(let j=0;j<7;j++){
    let n=(j+1)%7
    tri.push(j,n,n+7,j,n+7,j+7)
    if(j>0&&j<6)tri.push(0,j+1,j,7,j+7,j+8)
 }
 mesh(points,tri,c,cloth)
 X(x,y+.019,z,.341,.039,.143,t%4===2?black:white,cloth)
 X(x,y+.096,z+.065,.152,.021,.011,t%3===1?red:ivory,paint,.814,0,0,.27*a)
}
function garments(g,x,y,z,d,rand){
 const {mesh}=g
 const colors=tones.map(()=>[[],[]])
 const n=max(1,round(d/.138))
 for(let i=0;i<n;i++){
   const [p,index]=colors[min(tones.length-1,floor(tones.length*(.49*rand()+.51*((i/7)%1))))]
   const a=p.length/3,v=z+(i+.5-n*.5)*d/n,w=.289+.086*rand(),b=y-.591-.299*rand()
   for(let t of D){
      const q=v+t*.061
      p.push(x,y,q,x-w,y-.116,q,x-w*.871,b,q,x+w*.823,b,q,x+w,y-.116,q)
   }
   for(let b of [0,5])index.push(a+b,a+b+1,a+b+4,a+b+1,a+b+2,a+b+3,a+b+1,a+b+3,a+b+4)
   for(let j=0;j<5;j++){
      const b=a+j,e=a+(j+1)%5
      index.push(b,b+5,e,b+5,e+5,e)
   }
 }
 for(let [j,[p,i]] of colors.entries())if(p.length)mesh(p,i,tones[j],cloth)
}
function apparel(g,q,list,section=0){
 const {X,R,print,group}=g,{h,id,m,w,d}=q
 const rand=g.k.rng(131419+q.id+section*317)
 for(let [x,z,u,v,kind] of list){
   const side=Math.sign(m-x)
   if(kind==='shoes'){
      X(x,h+.142,z,u,.279,v,black)
      X(x,h+.849,z,.132,1.527,v-.145,steel,metal)
      for(let j=0;j<4;j++){
        const y=h+.327+j*.432
        X(x,y,z,u,.092,v,0x414345,metal)
        for(let t of D)for(let n=-1;n<=1;n++)shoe(g,x+.349*t,y+.047,z+n*.681,round((n+j*17+52)*rand()),t)
      }
      X(x,h+1.788,z,u-.093,.141,.581,orange,paint)
   }else if(kind==='rack'){
      X(x,h+.148,z,u,.109,v,0x535352,metal)
      for(let j of D){
        X(x,h+.926,z+j*(v*.5-.068),.047,1.586,.065,iron,metal)
        X(x,h+1.695,z+j*(v*.5-.068),u-.327,.043,.043,iron,metal)
        X(x+j*.378,h+1.695,z,.044,.056,v,steel,metal)
        garments(g,x+j*.371,h+1.72,z,v-.303,rand)
      }
   }else if(kind==='shoeWall'||kind==='clothes'){
      const isShoe=kind==='shoeWall'
      if(section%2===0)X(x-.263*side,h+2.011,z,.362,4.011,v,0x343434,wood)
      const n=round(v/(isShoe?1.339:2.437)),dz=v/n
      const half=section%2===1?1:0
      for(let j=half;j<n;j+=2){
         const U=x+.081*side,Z=z+(j+.5-n*.5)*dz
         X(U,h+1.695,Z-dz*.5,.627,3.278,.096,black,metal)
         for(let i=0;i<(isShoe?7:2);i++){
           const y=h+.296+i*(isShoe?.433:1.456)
           X(U,y,Z,.632,.062,dz-.068,0xbab4ab,metal)
           if(isShoe){
             X(U+.253*side,y-.034,Z,.073,.024,dz-.082,white,light,1.374)
             group(U+.08*side,y+.031,Z,side*H,()=>{
               for(let j of D)shoe(g,j*.273,0,0,floor(rand()*53),side)
             })
           }else{
             X(U,y+1.302,Z,.044,.044,dz-.05,iron,metal)
             garments(g,U,y+1.316,Z,dz-.164,rand)
           }
         }
      }
      if(half)continue
      for(let t of D){
         const Z=z+t*5.417
         print(isShoe?t===1?'LACE UP':'S N E A K E R S':t===1?'W O M E N':'M E N',
           x-.061*side,h+3.662,Z,3.525,.347,white,H*side)
      }
      X(x+.079*side,h+4.011,z,.671,.097,v-.145,steel,metal)
   }else if(kind==='booth'){
      X(x,h+1.471,z,u,2.947,v,0x393738,cloth)
      for(let j=-6;j<=6;j++)X(x+j*.196,h+1.377,z-v*.5-.051,.133,2.689,.142,0x514942,cloth)
      print('FITTING ROOM',x,h+2.774,z-v*.5-.151,1.79,.172)
   }else if(kind==='till'){
      X(x,h+.476,z,u,.953,v-.061,0x493e39,wood)
      X(x,h+.983,z,u+.019,.064,v,white,paint)
      for(let t of D){
         X(x+t*1.454,h+1.146,z,.094,.31,.124,steel,metal)
         X(x+t*1.454,h+1.347,z,.559,.313,.078,black,paint)
         X(x+t*1.456,h+1.343,z-.045,.526,.293,.022,0x46728a,light)
      }
      print('CHECK OUT',x,h+.546,z-v*.5-.041,2.372,.331,ivory)
   }
 }
 if(id===2&&!section)for(let s of D){
    const x=m+s*4.341
    // Torso displays stand inside low window risers.
    X(x,h+.128,1.462,1.708,.254,1.116,black)
    for(let j of D){
      const a=x+j*.436,u=h+.259
      for(let v of D)X(a+v*.101,u+.312,1.418,.166,.625,.174,0x324765,cloth)
      X(a,u+.936,1.408,.407,.68,.284,tones[(s+j+6)%9],cloth)
      for(let v of D)X(a+v*.244,u+1.027,1.415,.097,.438,.227,tones[(s+j+6)%9],cloth,1,0,0,v*.176)
      g.L(a,u+1.471,1.411,.116,.171,.137,ivory,paint)
    }
 }
}

function guest(g,x,z,h,a,chair=.481,role='diner'){
 const k=g.k,p=k.frame().elements
 const seats=k.parent.userData.diners||=[]
 seats.push([p[12]+p[0]*x+p[8]*z,p[14]+p[2]*x+p[10]*z,Math.atan2(p[8],p[10])+a,
    h+p[13],chair,role==='diner',0,false,role])
}
function dining(g,q){
 const {X,print,R,L,group}=g,{id,m,w,h,d}=q
 const cane=id===5,badge=cane?red:0xc73b2b
 const menus=cane?['BOX COMBO','THE SANDWICH','SWEET TEA','LEMONADE']:['BOWLS','BEIJING BEEF','PLATES','CHOW MEIN']
 let number=0
 for(let [x,z,u,v,use] of q.objects){
   if(use==='kitchen'){
      X(x,h+.514,z,u,1.028,v,steel,metal)
      for(let j=-2;j<=2;j++){
        const a=x+j*u*.185
        X(a,h+1.574,z,u*.165,.904,v*.956,0x777370,metal)
        X(a,h+1.643,z-v*.483,u*.143,.573,.078,0x242423,metal)
        for(let n=-3;n<=3;n++)X(a,h+1.648+n*.071,z-v*.535,u*.122,.016,.028,steel,metal)
      }
      X(x,h+2.264,z,u,.381,v+.137,iron,metal)
      X(x,h+2.417,z-v*.604,u,.092,.126,0xffebc9,light,1.971)
      const step=u*.224
      for(let j=0;j<4;j++){
        const a=x+(j-1.5)*step,s=z-v*.5-.594
        X(a,h+3.153,s,step-.042,1.126,.167,black,metal)
        X(a,h+3.145,s-.092,step-.144,1.023,.037,cane?0xded7bb:0x37150e,paper,1.354)
        X(a,h+3.473,s-.113,step-.169,.322,.043,red,paint)
        print(menus[j],a,h+3.464,s-.169,step*.78,.111,white)
        for(let i=-2;i<=2;i++)X(a-.141*step,h+2.969+i*.111,s-.131,step*(i===2?.421:.479),.027,.037,cane?black:ivory)
        R(a+.267*step,h+2.988,s-.104,a+.267*step,h+2.988,s-.147,.19,white,paint,11)
        R(a+.267*step,h+2.988,s-.146,a+.267*step,h+2.988,s-.167,.131,cane?wheat:brick,paint,8)
        R(a,h+3.688,s,a,h+4.627,s,.035,black,metal)
      }
   }
   if(use==='service'){
      X(x,h+.477,z,u,.954,v,cane?0x4c4841:brick,cane?metal:tile)
      X(x,h+1.025,z,u+.066,.106,v+.027,0xb7b4a8,metal)
      X(x,h+.157,z-v*.51,u,.071,.05,0xffe8be,light,1.792)
      for(let j of D){
        const a=x+j*u*.316
        X(a,h+1.199,z-.183,.136,.253,.079,black)
        X(a,h+1.382,z-.164,.493,.297,.067,black,metal)
        X(a,h+1.379,z-.201,.467,.271,.024,0x334d57,light)
        X(a,h+2.611,z-.13,1.851,.397,.101,cane?badge:black)
        for(let t of D)R(a+t*.714,h+2.771,z-.131,a+t*.714,h+4.587,z-.131,.017,iron)
        print(j===1?'ORDER HERE':'PICK UP',a,h+2.617,z-.194,1.475,.192)
      }
      if(!cane){
        const a=x
        X(a,h+1.283,z+.368,2.243,.362,.186,steel,metal)
        for(let i=-2;i<=2;i++){
          X(a+i*.393,h+1.089,z,.358,.083,.438,iron,metal)
          for(let j=-1;j<=1;j++)L(a+i*.391+.083*sin(j),h+1.171,z+.069*j,.091,.064,.103,[stone,wheat,red,grass,brick][i+2])
        }
        for(let j of D)R(a+j*1.051,h+1.137,z-.261,a+j*1.051,h+1.534,z-.261,.028,steel,metal)
        X(a,h+1.561,z-.122,2.252,.094,.434,steel,metal)
      }else{
        for(let j=-2;j<=2;j++){
          R(x+j*.261,h+1.089,z,x+j*.261,h+1.401,z,.087,white,paint,9)
          R(x+j*.261,h+1.183,z,x+j*.261,h+1.288,z,.091,red,paint,9)
        }
      }
      guest(g,x+u*.316,z+1.019,h,PI,0,'register')
   }
   if(use==='counter'){
      X(x,h+.526,z,.577,1.051,v-.089,iron,metal)
      X(x,h+1.052,z,u,.121,v,0xb9845b,wood)
      X(x,h+1.347,z,.098,.623,v-.048,black)
      for(let j=-2;j<=2;j++){
        X(x,h+1.785,z+j*1.246,.223,.327,.219,badge)
        R(x,h+1.885,z+j*1.246,x,h+4.609,z+j*1.246,.017,iron)
      }
   }
   if(use==='table'){
     // Aisle-facing two-seat booths, the tray and waste bins stay on
     // the same side of the collision edge as the bench backs.
     const y=h,side=Math.sign(x-m)
     X(x+.411*side,y+.437,z,1.492,.799,.122,black,metal)
     X(x+.381*side,y+.804,z,1.587,.076,.614,cane?wheat:ivory,wood)
     for(let t of D){
       let a=z+t*.676
       X(x+.384*side,y+.186,a,1.716,.371,.473,0x362e27,wood)
       X(x+.384*side,y+.423,a,1.719,.129,.512,cane?red:brown,cloth)
       X(x+.383*side,y+.781,a+t*.239,1.723,.789,.113,cane?red:brown,cloth)
       X(x+.373*side,y+1.178,a+t*.243,1.724,.068,.141,black,metal)
     }
     X(x+.431*side,y+.883,z,.143,.111,.178,steel,metal)
     const a=x-.075*side
     R(a,y+.853,z,a,y+1.011,z,.057,white,paint,7)
     R(a,y+.917,z,a,y+1.001,z,.059,badge,paint,7)
     R(a,y+1.021,z,a+.023,y+1.113,z-.018,.008,white,paint,5)
     if(number%3!==0)guest(g,x+.116*side,z+.605,h,PI,.483)
     if(number%3===2)guest(g,x+.221*side,z-.638,h,0,.483)
     number++
     const top=h+2.537
     R(x,top,z,x,h+4.609,z,.017,iron,metal)
     g.lathe(x,top,z,[[.027,.146],[.152,.082],[.226,-.071],[.218,-.099]],cane?red:brown,paint,11)
     R(x,top-.081,z,x,top-.108,z,.192,0xffdfad,light,10,2.993)
     for(let t of D){
       const u=x+side*1.289
       X(u,h+2.238,z+t*.671,.11,1.15,1.021,coal,metal)
       X(u-side*.074,h+2.238,z+t*.671,.058,.974,.902,t===1?red:iron,paint)
       print(t===1?'HARLEM':cane?'ONE LOVE':'NYC',u-side*.117,h+2.257,z+t*.671,.802,.218,ivory,-side*H)
     }
   }
 }
}
function build(k,b,lod=0){
 const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(let job of jobs)job()}
 k.group(b.x,0,b.z,b.ry,()=>k.group(-ox,0,-oz,0,()=>{
    mass(k,lod)
    if(lod>1)return
    const g=kit(k,-1,lod)
    phases(function framing(){koch(g)},...Array.from({length:5},(_,j)=>function arches(){koch(g,j)}),function loading(){back(g)})
    for(const q of shops){
      phases(function front(){storefront(g,q)})
      if(!q.d||lod)continue
      const detail=kit(k,q.id,lod)
      phases(function floor(){room(detail,q)})
      if(q.meals)phases(function restaurant(){dining(detail,q)})
      else{
        const walls=q.objects.filter(o=>o[4]==='shoeWall'||o[4]==='clothes')
        const rows=q.objects.filter(o=>!walls.includes(o))
        phases(function entrance(){apparel(detail,q,rows.slice(0,4),0)},
             function center(){apparel(detail,q,rows.slice(4,8),1)},
             function fitting(){apparel(detail,q,rows.slice(8),2)})
        for(let i=0;i<4;i++)phases(function wallDisplay(){apparel(detail,q,[walls[i>>1]],4+i)})
      }
    }
 }))
}
const regions=new WeakMap()
function prepareView(group,eye,site){
 let bins=regions.get(group)
 if(!bins){
   bins=shops.map(()=>[])
   for(const m of group.children){
      const i=m.material?.userData?.east125
      if(i!=null&&i>=0)bins[i].push(m)
   }
   regions.set(group,bins)
 }
 const [u,v]=site.toLocal(eye.x,eye.z),x=u+ox,z=v+oz
 for(const [i,ms] of bins.entries()){
    const q=shops[i],outside=z<1.124&&z> -57.189&&x>q.a-49.893&&x<q.b+49.893
    const near=x>=q.a-.226&&x<=q.b+.226&&z<=q.d+.26&&z>=-1.483
    for(const m of ms)m.visible=near||outside&&eye.y<25.271
 }
}
const routes=[]
for(let q of shops.filter(q=>q.d)){
 let {x,m,h,d,id}=q
 const axis=id===5?x:m
 const points=[[x,1.734],[axis,2.389],[axis,d*.327],[axis,d*.567],[axis,d-5.744]]
 routes.push([points.map(v=>local(...v)),12.311,'walk',.743,.092,h+1.655])
}
window.Landmarks.harlemKoch={label:'West 125th Street · Koch',bins,ignoreBins:bins,
  lon:-73.94724732641883,lat:40.8080529516575,north:29,w:61.371,depth:62.114,h:28.618,
  phased:true,phaseMid:true,absoluteY:true,init,walk,block,build,prepareView,nearRange:127,midRange:358}
window.HarlemKoch={shops,local,routes}
})()
