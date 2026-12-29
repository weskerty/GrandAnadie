// Federal Hall National Memorial. The existing porticoes and both street
// grades come from wall.js. All y values below are above the Wall St paving.
;(()=>{
'use strict'
const {abs,PI:pi,sin,cos,sqrt,hypot,max,min,atan2}=Math
const T=2*pi,H=pi/2,Q=pi/4,G=3.222,N=.836,Z=4.35,R=8.77,D=8.975,S=[-1,1]
const front=16.92,rear=-22.36,low=-13.31,high=-8.75,risers=14
const steps=(G-N)/risers
const cols=[]
for(let i=0;i<4;i++)for(let a of [-3,-1,1,3]){
 const t=i*H+a*pi/24
 cols.push([R*sin(t),R*cos(t),t])
}
const lecterns=[[-6.88,1.483],[6.957,-1.599],[-3.17,-10.56],[3.18,-10.56]]
const alcoves=[[-11.56,0],[11.56,0]]
function walk(x,z){
 if(z>front+.071||z<rear-.071||abs(x)>14.193)return
 if(z<low)return N
 if(z>high)return G
 return N+steps*min(risers,1+Math.floor((z-low)*risers/(high-low)))
}
function block(x,z){
 if(z>front+.07||z<rear-.08||abs(x)>14.245)return false
 const u=abs(x),v=z-Z,w=abs(v)
 if(z< -7.01)return u>(z< -21.04?1.141:z>low-.421&&z<high+.33?1.731:1.881)
 if(z>15.38)return u>1.106
 if(w>11.28)return u>2.106
 if(u>12.837)return true
 // Four cross arms framed by four broad diagonal masonry piers.
 if(min(u,w)>4.106&&u+w>11.958)return true
 if(cols.some(([a,b])=>hypot(x-a,v-b)<.682))return true
 if(lecterns.some(([a,b])=>abs(x-a)<.57&&abs(v-b)<.528))return true
 if(alcoves.some(([a,b])=>abs(x-a)<.826&&abs(v-b)<1.809))return true
 return false
}
// Capture each group transform before yielding. A cancelled, off-scene
// job never publishes an unfinished texture to the shared material cache.
function schedule(k,...jobs){
 if(k.phases)k.phases(...jobs)
 else for(const job of jobs)job()
}
function palette(k){
 if(k.shared.federalRotunda)return k.shared.federalRotunda
 const {T}=k,rng=k.rng(184203)
 const basic=(color,opt)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...opt})
 const stone=k.tex(768,512,g=>{
   g.fillStyle='#f5f2ec';g.fillRect(0,0,768,512)
   const veins=[]
   for(let offset=0;offset<1360;offset+=272)veins.push(function mottling(){
   for(let j=offset;j<offset+272;j++){
     const x=rng()*880-65,y=rng()*588-38,r=rng()*62+8
     const f=g.createRadialGradient(x,y,.01,x,y,r)
     f.addColorStop(0,rng()<.62?'#54423b09':'#ffffff1d');f.addColorStop(1,'#ffffff00')
     g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
   }
   })
   veins.push(function fissures(){
   for(let j=0;j<105;j++){
     let x=rng()*812-28,y=rng()*651-65
     g.beginPath();g.moveTo(x,y)
     for(let n=0;n<45;n++){
       x+=rng()*6;y+=rng()*4-3.44;g.lineTo(x,y)
     }
     g.lineWidth=.51+rng()*.927;g.strokeStyle=j%2?'#6249340f':'#ffffff7e';g.stroke()
   }
   })
   for(let offset=0;offset<15300;offset+=3060)veins.push(function flecks(){
   for(let j=offset;j<offset+3060;j++){
     g.fillStyle=j%2?'#fff2':'#352b2412';g.fillRect(rng()*768,rng()*512,1.44,.84)
   }
   })
   schedule(k,...veins)
 })
 stone.wrapS=stone.wrapT=T.RepeatWrapping
 const marble=basic(0xffffff,{map:stone,vertexColors:true})
 marble.onBeforeCompile=q=>{
    q.vertexShader='varying vec3 pos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pos=position;')
    q.fragmentShader='varying vec3 pos;\n'+q.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p=pos-vec3(281.616,11.322,1841.704);
      p.xz=mat2(.99768,-.0681,.0681,.99768)*p.xz;
      float r=length(p.xz);
      vec3 view=normalize(cameraPosition-pos);
      view.xz=mat2(.99768,-.0681,.0681,.99768)*view.xz;
      float d=1.-smoothstep(7.7,12.8,r);
      float ground=1.-smoothstep(.027,.119,abs(p.y));
      float day=1.-smoothstep(.34,2.91,abs(p.x));
      float entry=day*smoothstep(4.5,12.,p.z);
      float up=1.-smoothstep(.1,1.5,abs(p.y));
      
      float wall=smoothstep(3.31,4.27,min(abs(p.x),abs(p.z)));
      float cv=abs(fract((atan(p.x,p.z)+.0001)*3.8197186)-.5);
      float contact=1.-smoothstep(.36,1.18,length(vec2((r-8.77),cv*2.31)));
      float upper=1.-smoothstep(.53,2.014,abs(p.y-7.446));
      float soffit=smoothstep(9.066,10.23,r)*(1.-smoothstep(.12,1.832,abs(p.y-3.779)));
      float ambient=(1.-.352*contact*up)*(1.-.334*upper)*(1.-.271*soffit);
      ambient*=.834+.134*cos(4.*atan(p.x,p.z))*smoothstep(.33,4.2,r);
      float inside=1.-smoothstep(0.,2.45,max(0.,r-8.));
      float galleryShade=1.-smoothstep(.06,1.92,abs(p.y-4.));
      ambient*=1.-.227*galleryShade*(1.-inside);
      float uplight=(1.-smoothstep(.04,1.093,abs(p.y-9.163)))*(.39+.61*pow(.5+.5*cos(24.*atan(p.x,p.z)),3.));
      ambient*=1.-.134*wall*(1.-smoothstep(2.,8.,p.y));
      float lamp=pow(max(0.,cos(16.*atan(p.x,p.z))),4.);
      vec3 shade=mix(vec3(.676,.57,.453),vec3(.851,.788,.758),d);
      shade+=.322*entry*vec3(.839,.911,.99)+.177*lamp*(1.-d)*smoothstep(1.2,3.,p.y);
      vec2 m=abs(p.xz);
      float axial=smoothstep(.19,1.,-p.z*.116)*(1.-smoothstep(.7,2.53,m.x));
      shade+=vec3(.428,.349,.276)*axial;
      vec3 n=cross(dFdx(p),dFdy(p));
      n/=max(.0000001,length(n));
      ground*=smoothstep(.78,.984,abs(n.y));
      float bounce=.793+.369*max(0.,dot(n,normalize(vec3(-p.x,15.3-p.y,-p.z))));
      float volume=.795+.205*smoothstep(7.54,13.84,p.y);
      float cove=smoothstep(8.986,9.34,p.y)*(1.-smoothstep(9.34,11.56,p.y));
      float rib=.5+.5*cos(24.*atan(p.x,p.z));
      diffuseColor.rgb*=shade*ambient*(1.-.116*up)*bounce*volume;
      diffuseColor.rgb*=1.-.097*cove*rib;
      diffuseColor.rgb+=uplight*vec3(.957,.647,.253)*smoothstep(7.23,8.18,r);
      diffuseColor.rgb+=vec3(.121,.079,.036)*smoothstep(9.1,11.2,r)*(1.-smoothstep(.32,1.33,abs(p.y-3.113)))*pow(.5+.5*cos(p.x*3.98+p.z*.593),3.);
      if(ground>.001){
         // Project a reflected ray against the circular colonnade. Along
         // the open axes it can also reach the gallery and street doors.
         float a=max(.008,length(view.xz)),vertical=max(.012,abs(view.y));
         vec2 dir=-view.xz/a;
         float h=dot(p.xz,dir);
         float run=max(0.,sqrt(max(.0,h*h+8.77*8.77-r*r))-h);
         vec2 hit=p.xz+run*dir;
         float dist=run*vertical/a;
         float azimuth=atan(hit.x,hit.y);
         float sigma=.062+min(.211,.016*run);
         float rough=texture2D(map,vMapUv*1.268).r-.64;
         float phase=abs(fract(azimuth*3.8197186+rough*.151)-.5)*2.296;
         float edge=.353+.157*(1.-smoothstep(.044,.342,dist));
         float pillar=1.-smoothstep(edge-sigma,edge+sigma,phase);
         float pier=1.-smoothstep(1.598,2.419,abs(abs(hit.x)-abs(hit.y)));
         float columns=(1.-smoothstep(7.38,8.24,dist))*max(pillar,pier);
         vec3 marble=vec3(.563,.468,.386)*(.94+.066*cos(azimuth*104.)+.074*rough);
         float metal=1.-smoothstep(.39,.81,abs(dist-4.89));
         vec3 gallery=mix(vec3(.194,.149,.122),vec3(.045,.032,.024),metal);
         gallery+=vec3(1.,.533,.19)*(.189+.26*pow(max(.0,cos(azimuth*24.)),4.))*smoothstep(6.44,7.827,dist);
         vec3 env=mix(gallery,marble,columns);
         float target=dir.y>.0?12.68:-11.4;
         float reach=(target-p.z)/max(.077,abs(dir.y))*sign(dir.y);
         float wide=abs(p.x+dir.x*reach)+rough*.47;
         float doorway=(1.-smoothstep(.283,1.524+sigma,wide))*smoothstep(.12,.69,abs(dir.y));
         doorway*=1.-smoothstep(3.689,5.44,reach*vertical/a);
         env+=mix(vec3(1.84,.981,.381),vec3(3.21,3.73,4.22),step(0.,dir.y))*doorway;
         vec2 v=p.xz-view.xz*(14.65/vertical);
         float roof=length(v);
         float hub=(1.-smoothstep(2.47,3.44,roof))*(.66+.34*rib);
         env=mix(env,vec3(.831,.792,.704)+vec3(.981,1.174,1.38)*hub,smoothstep(8.144,14.42,dist));
         float gloss=(.048+.173*pow(1.-vertical,2.74))*(.89+.492*rough);
         // Keep the side rooms and the northern stair more matte.
         float radial=1.-smoothstep(7.75,11.88,r);
         diffuseColor.rgb=mix(diffuseColor.rgb,env,ground*gloss*radial);
         float width=max(.002,.482*length(fwidth(p.xz)));
         float phaseJoint=abs(fract(atan(p.x,p.z)*5.092958)-.5)*.19635*r;
         float joint=(1.-smoothstep(.0,width+.001,phaseJoint))*min(1.,.0028/width);
         diffuseColor.rgb*=1.-joint*.47*smoothstep(1.01,1.11,r)*(1.-smoothstep(8.1,8.2,r));
      }
    `)
 }
 const decor=k.tex(1536,1536,g=>{
    const platesToDraw=[]
    function panel(i,fn){
       platesToDraw.push(function galleryPlate(){
         g.save();g.translate(i%4*384,Math.floor(i/4)*384)
         g.beginPath();g.rect(0,0,384,384);g.clip();fn();g.restore()
       })
    }
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    const disc=(x,y,w,h,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()}
    const text=(s,x,y,h,w,c='#ede1c3',font='Georgia')=>{g.fillStyle=c;g.font=h+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,w)}
    function stem(p,x,y,s,stroke,w){
       g.save();g.translate(x,y);g.scale(s,s)
       g.strokeStyle=stroke;g.lineWidth=w;g.stroke(new Path2D(p));g.restore()
    }
    function anthemion(x,y,scale,angle=0){
       g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(angle)
       for(let j=-5;j<=5;j++){
          g.save();g.rotate(.187*j)
          let d=77-abs(j)*4.8
          disc(2,-d,9,d*.746,'#837968');disc(-2,-d-2,8.3,d*.752,'#fff7e6');disc(0,-d,3.1,d*.683,'#b8ac94')
          g.restore()
       }
       for(let s of S){g.save();g.scale(s,1);stem('M 0 0 C 14 -27 63 -24 62 -6 C 64 8 35 9 45 -6',0,0,1,'#8c8069',6);g.restore()}
       disc(0,0,15,9,'#b1a28a');disc(-3,-3,14,7,'#f6eedf');g.restore()
    }
    panel(0,()=>{
       box(0,0,384,384,'#f4ebd7')
       for(let i=0;i<3;i++){
         let a=13+i*4
         g.strokeStyle=['#968971','#fffdec','#c6b9a1'][i];g.lineWidth=[6,5,2][i]
         g.beginPath();g.moveTo(a,363);g.lineTo(a,21);g.lineTo(192,36);g.lineTo(384-a,21);g.lineTo(384-a,363);g.lineTo(192,344);g.closePath();g.stroke()
       }
       g.save();g.scale(1,.457);anthemion(192,714,1.434);anthemion(192,111,.963,Math.PI);g.restore()
    })
    panel(1,()=>{
      // Leaf volutes and gilt scrollwork on the four gallery rails.
      for(let j=0;j<3;j++){
       let x=64+j*128
       box(x-6,0,12,384,'#463731');box(x-2,0,4,384,'#a77b42')
       for(let s of S){
         g.save();g.translate(x,0);g.scale(s,1)
         for(let [c,w] of [['#291f1a',12],['#936c38',4]]){
           stem('M 0 182 C 71 87 -5 66 25 24 C 64 -19 95 80 50 92 C 18 93 20 49 46 58',0,0,1,c,w)
           stem('M 0 134 C 101 174 4 249 35 283 C 67 316 92 224 54 219 C 28 219 22 256 46 248',0,0,1,c,w)
         }
         g.restore()
       }
       for(let k=0;k<5;k++)disc(x+sin(k*1.257)*22,147+cos(k*1.257)*27,10,19,'#67482c',-k*1.257)
       disc(x,147,14,14,'#ad834b')
      }
      box(0,298,384,86,'#372a23')
      for(let j=0;j<7;j++)anthemion(25+j*55,362,.371)
    })
    panel(2,()=>{
       for(let n=0;n<9;n++){
          const r=188-19*n
          disc(192,2,r,1.91*r,['#7a1b25','#bb3140','#f5f2d9','#f9f4e2','#263656','#202e49','#d5c9ad','#8e142a','#b42531'][n])
       }
       for(let j=0;j<13;j++)text('★',192+105*cos((j+.5)*pi/13),1+205*sin((j+.5)*pi/13),19,18,'#fff9e5')
       for(let i=0;i<24;i++)disc(192+101*cos(i*pi/24),4+171*sin(i*pi/24),3.8,109,'#250e1014',i*pi/24-H)
    })
    panel(3,()=>{
       box(0,0,384,384,'#443a30')
       const f=g.createLinearGradient(0,0,0,384)
       f.addColorStop(0,'#9cadc3');f.addColorStop(.53,'#eeede2');f.addColorStop(1,'#898370')
       box(14,12,356,360,f)
       for(let i=1;i<4;i++)box(12+i*91,12,7,356,'#302821')
       box(12,183,360,13,'#302821')
       for(let j=0;j<4;j++)box(12,15+j*89,360,5,'#302821')
    })
    // Original exhibition plates inspired by the history of this site.
    const plates=[
      ['1789','The first inauguration','George Washington took the oath of office','on the balcony of the original Federal Hall.'],
      ['1842','The Custom House','A new marble building received merchants','and their paperwork at the Port of New York.'],
      ['1789','The Bill of Rights','The First Congress debated amendments','to the Constitution in the earlier building.'],
      ['1862','The Subtreasury','This building later held the reserves','of the United States Subtreasury in New York.']
    ]
    plates.forEach(([year,title,l1,l2],j)=>panel(4+j,()=>{
      const c=j%2?'#193234':'#3f2423'
      box(0,0,384,384,c);box(15,14,354,356,'#ecd9ad');box(17,16,350,352,c)
      text('F E D E R A L   H A L L',192,41,13,324)
      text(title,192,78,27,334)
      box(35,109,314,156,'#ddcdab')
      for(let n=0;n<1650;n++)box(35+rng()*312,110+rng()*153,2,1,'#442d1626')
      for(let m=0;m<14;m++)box(44+m*22,207-rng()*26,20,41,'#8c755a7a')
      if(j===1){
        for(let i=0;i<6;i++)box(71+i*4,235-i*4,242-i*8,3,'#6a553e')
        for(let i=0;i<8;i++){box(96+i*26,163,11,57,c);box(96+i*26,165,3,52,'#af936b')}
        for(let i=0;i<27;i++)box(79+i*4,162-i,226-8*i,1.47,'#5d4832')
      }else if(j===0){
        box(79,173,224,74,'#c7b58d');box(73,165,235,11,c)
        for(let n=0;n<9;n++){
           let x=93+n*24
           box(x,179,8,16,c);box(x,181,2,11,'#a38c61');box(x-1,217,13,27,c);disc(x+5,216,6.5,8,c)
        }
        box(71,198,237,6,'#83603e')
        for(let i=0;i<26;i++)box(79+i*4,164-i,226-8*i,1.22,'#755435')
        for(let x=129;x<247;x+=21)box(x,171,6,34,'#493424')
        box(192,116,2,26,c);box(194,116,17,9,'#973928')
        for(let n=0;n<65;n++)disc(48+rng()*282,238+rng()*17,3,5,c)
      }else if(j===2){
        box(79,125,219,122,c);box(77,122,219,122,'#f7e9c6')
        text('Congress of the United States',187,138,14,184,c)
        for(let i=0;i<19;i++)box(98,154+i*4,139+39*rng(),1.4,c)
        g.save();g.translate(243,219);g.rotate(.31);disc(0,-29,10,34,'#907753');box(-1,-56,2,72,'#4b321e');g.restore()
        disc(117,220,11,11,'#9e4431')
      }else{
        for(let n=0;n<30;n++){
           const x=99+n%6*37,y=122+Math.floor(n/6)*25
           box(x,y,35,22,'#604126');box(x+2,y+2,31,18,'#ac8254')
           disc(x+17,y+9,2,2,c)
        }
        disc(172,177,66,66,c);disc(172,177,57,57,'#977149');disc(172,177,38,38,c)
        disc(172,177,32,32,'#d6bc89')
        for(let i=0;i<4;i++)disc(172,177,53,3,c,i*pi/4)
      }
      text(year,192,290,30,180)
      text(l1,192,319,14,328);text(l2,192,340,14,321)
    }))
    panel(8,()=>{box(0,0,384,384,'#382619');text('WALL STREET',192,190,87,334)})
    panel(9,()=>{box(0,0,384,384,'#382619');text('PINE STREET',192,190,87,334)})
    panel(10,()=>{box(0,0,384,384,'#4b3922');text('30 APRIL',192,110,72,334);text('1789',192,241,118,201)})
    panel(11,()=>{for(let j=0;j<12;j++)anthemion(17+j*32,259,.2)})
    panel(14,()=>{box(0,0,384,384,'#33241b');text('P I N E    S T R E E T',192,199,72,314)})
    panel(15,()=>{box(0,0,384,384,'#312622');text('W A L L    S T R E E T',192,191,74,315)})
    panel(12,()=>{
      for(let i=0;i<24;i++){const a=i*pi/12
        disc(195+90*cos(a),194+90*sin(a),71,17,'#93826a',a)
        disc(190+91*cos(a),190+91*sin(a),69,15,'#f5eddc',a)
        disc(191+83*cos(a),191+83*sin(a),66,6,'#c6b69b',a)
      }
      disc(192,192,47,47,'#a79479');disc(187,187,41,41,'#fff9ed')
    })
    panel(13,()=>{
      box(0,0,384,384,'#efe0be')
      text('THE HOLY BIBLE',192,89,26,281,'#51371b')
      for(let i=0;i<34;i++)for(let a of [0,1])box(49+a*151,145+i*5,74+rng()*63,1.88,'#73583e')
    })
    schedule(k,...platesToDraw)
 })
 const applique=basic(0xffffff,{map:decor,alphaTest:.31})
 const glass=basic(0x95bad1,{transparent:true,opacity:.143,depthWrite:false})
 const bronze=basic(0x392d26),gold=basic(0xb99b5c),glow=basic(0xffecba),sky=basic(0xe3f3ff),trim=basic(0xcdc1af),oc=basic(0x615242)
 const material={marble,applique,glass,bronze,gold,glow,sky,trim,oc}
 schedule(k,function marbleReady(){stone.needsUpdate=decor.needsUpdate=true;k.shared.federalRotunda=material})
 return material
}
// Small hand-built mesh streams keep the rotunda to one stone batch and
// one illustrated batch. Local block geometry shares the façade's axes.
function mesh(k,m){
 const p=[],idx=[],cols=[],uv=[],c=new k.T.Color()
 function quad(a,b,d,e,col=0xffffff,lum=1,index){
   const j=p.length/3
   p.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2],e[0],e[1],e[2]);idx.push(j,j+1,j+2,j,j+2,j+3)
   if(Array.isArray(index))uv.push(...index)
   else if(index!==undefined){
      const x=(index%4)*.25+.002,y=1-(1+Math.floor(index/4))*.25+.002
      uv.push(x,y,x+.246,y,x+.246,y+.246,x,y+.246)
   }else{
      c.set(col)
      for(let i=0;i<4;i++){
        const q=Array.isArray(lum)?lum[i]:lum
        cols.push(c.r*q,c.g*q,c.b*q)
      }
      const u=hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2.84,v=hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2])/2.13
      uv.push(.036,0,u+.036,0,u+.036,v,.036,v)
   }
 }
 quad.flush=()=>{
   if(!idx.length)return
   const g=new k.T.BufferGeometry()
   for(const [key,array,count] of [['position',p,3],['uv',uv,2],['color',cols,3]])if(array.length)g.setAttribute(key,new k.T.Float32BufferAttribute(array,count))
   g.setIndex(idx);k.add(g,m)
   idx.length=p.length=uv.length=cols.length=0
 }
 return quad
}
function build(k,C){
 const {group,box:B,rod:bar}=k,m=palette(k),{bronze,gold,glow,sky,trim,oc}=m
 const quad=mesh(k,m.marble),art=mesh(k,m.applique)
 const stone=0xefe5d8,white=0xfff9f2,ash=0x9f968e,shade=0x94877a,deep=0x5d5149,grey=0x85888a
 const random=k.rng(1842),point=(r,a,y)=>[r*sin(a),y,r*cos(a)]
 function ring(r,y,d,Y,c,l,n=80,offset=0,span=T){
   for(let i=0;i<n;i++){
     const a=offset+i*span/n,b=offset+(i+1)*span/n
     quad(point(r,a,y),point(r,b,y),point(d,b,Y),point(d,a,Y),c,l)
   }
 }
 function place(x,z,a,fn){
   const s=sin(a),t=cos(a)
   const P=(X,y,Z)=>[x+X*t+Z*s,y,z+Z*t-X*s]
   function panel(X,y,Z,w,h,i,flip=false){
     let u=w*.5*(flip?-1:1)
     art(P(X-u,y-h*.5,Z),P(X+u,y-h*.5,Z),P(X+u,y+h*.5,Z),P(X-u,y+h*.5,Z),white,1,i)
   }
   function box(X,y,Z,w,h,d,col,lum=1,mask=63){
     const u=X-w/2,v=X+w/2,b=y-h/2,t=y+h/2,p=Z+d/2,q=Z-d/2
     if(mask&1)quad(P(u,b,p),P(v,b,p),P(v,t,p),P(u,t,p),col,[lum*.78,lum*.78,lum,lum])
     if(mask&2)quad(P(v,b,q),P(u,b,q),P(u,t,q),P(v,t,q),col,[lum*.76,lum*.76,lum,lum])
     if(mask&4)quad(P(v,b,p),P(v,b,q),P(v,t,q),P(v,t,p),col,lum*.685)
     if(mask&8)quad(P(u,b,q),P(u,b,p),P(u,t,p),P(u,t,q),col,lum*.537)
     if(mask&16)quad(P(u,t,p),P(v,t,p),P(v,t,q),P(u,t,q),col,lum*1.17)
     if(mask&32)quad(P(u,b,q),P(v,b,q),P(v,b,p),P(u,b,p),col,lum*.384)
   }
   group(x,0,z,a,()=>fn(P,panel,box))
 }
 function column(x,z,a,pier=false){
   const n=pier?56:96,teeth=pier?13:24,spread=pier?pi:T
   const pt=(t,y,r)=>[x+sin(a+t)*r,y,z+cos(a+t)*r]
   const profile=[[.002,.547,.54],[.128,.547,.91],[.169,.486,1],[.223,.526,1.07],[.271,.481,.53],[.336,.452,.817],[.395,.493,1.04],[.459,.417,.69],[6.633,.363,.79],[6.694,.426,.519],[6.774,.428,.973],[6.812,.373,.632],[7.218,.467,.553],[7.389,.538,.847],[7.478,.566,.752],[7.52,.549,1.13]]
   for(let j=1;j<profile.length;j++){
      const [y,r,l]=profile[j-1],[Y,d,b]=profile[j]
      const count=j===8?n:pier?9:15
      for(let i=0;i<count;i++){
        const t=spread*i/count-(pier?H:0),u=t+spread/count
        const f=i=>j===8?1-.031*(1-cos(T*teeth*i/count)):1
        const light=i=>(1+.231*sin(a+(i+.5)*spread/count)+.086*cos(2*a+i*spread/count))*(j===8?.891+.224*cos(T*teeth*(i+.29)/count):1)
        const u1=light(i),u2=light(i+1)
        quad(pt(t,y,r*f(i)),pt(u,y,r*f(i+1)),pt(u,Y,d*f(i+1)),pt(t,Y,d*f(i)),white,[u1*l,u2*l,u2*b,u1*b])
      }
   }
   // Two overlapping leaf tiers on the campana. Each has a central rib,
   // folded lips and a projecting hooked tip in the abacus shadow.
   for(let row of [0,1])for(let i=0,N=pier?6:11;i<N;i++){
      const t=spread*(i+.5*row)/N-(pier?H:0),h=row?7.416:7.172,r=row?.594:.487
      const root=pt(t,h-.32,r-.118),c=pt(t,h-.104,r+.022),f=pt(t,h-.042,r+.083)
      for(let s of S){
        const edge=pt(t+s*.22,h-.122,r-.022),lip=pt(t+s*.152,h+.009,r+.046),neck=pt(t,h,.001+r+.058)
        quad(root,edge,lip,c,stone,s>0?.633:.369)
        quad(c,lip,neck,f,white,s>0?.956:.715)
        quad(edge,pt(t+s*.286,h-.205,r-.023),root,root,shade,.709)
      }
   }
   for(let j=0;j<(pier?2:4);j++){
     const b=a+Q+j*H-(pier?H:0),u=pt(b-a,7.389,.607)
     for(let d of [-1,1])for(let i=0;i<6;i++){
       const dot=(n,r)=>[u[0]+cos(b)*d*(.079+cos(n*.82)*r),u[1]+r*sin(n*.82),u[2]-sin(b)*d*(.079+cos(n*.82)*r)]
       quad(dot(i,.113),dot(i+1,.113),dot(i+1,.052),dot(i,.052),white,.421+.27*sin(i+.26))
     }
   }
   place(x,z,a,(p,ap,box)=>box(0,7.58,0,1.108,.114,1.11,stone,.855))
 }
 group(0,G,Z,0,()=>{
   const table=[]
   table.push(function visitors(){
      const t=k.frame().elements,X=t[12],L=t[14],s=t[8],c=t[0]
      window.OculusHall?.visitorReflections?.(k,{
         title:'Federal Hall',x:X,z:L,floor:t[13],aisle:'federalHall',gloss:.481,range:14,
         inside(x,z){
            const a=x-X,d=z-L
            return abs(a*c-d*s)<12.806&&abs(a*s+d*c)<10.481
         }
      })
   })
   table.push(function floor(){
   // The central roundel, radiating marble bands and flush bronze vents
   // share edges. The material filters the subpixel radial joints.
   place(0,0,0,(p,ap,box)=>box(0,-.086,0,26.692,.132,23.224,grey,.82,16))
   for(let j=0;j<10;j++){
      const pattern=[.035,.49,1.036,1.72,2.46,3.258,4.075,5.256,6.058,7.241,8.12],r=pattern[j],d=pattern[j+1]
      const n=32
      for(let i=0;i<n;i++){
        const a=T*(i+.5)/n,b=T*(i+1.5)/n
        const pale=j>5&&i%2===0,l=.86+.162*random()
        const A=point(r,a,.001),B=point(r,b,.001),C=point(d,b,.001),D=point(d,a,.001)
        quad(A,B,C,D,j<2?0xf6eee1:pale?0xf4e8d4:j>5?0xaab2b8:0x8b9297,[l,l*1.04,l*1.07,l])
      }
   }
   for(let j=0;j<16;j++){
      const a=T*j/16,b=a+pi/16
      const p=point(6.529,a,.006)
      for(let l=0;l<12;l++){
         const d=l*T/12,e=(l+1)*T/12
         quad(p,[p[0]+.224*sin(d),.006,p[2]+.224*cos(d)],[p[0]+.224*sin(e),.006,p[2]+.224*cos(e)],p,0x49392b,.774)
      }
      quad(point(.206,a,.01),point(.206,b,.01),point(.162,b,.01),point(.162,a,.01),ash,.711)
   }
   ring(.002,.007,.244,.007,deep,.493);ring(.244,.007,.267,.007,ash,1.028)
   ring(1.021,.005,1.043,.005,deep,.672);ring(5.03,.004,5.056,.004,deep,.651)
   ring(8.093,.003,8.159,.003,deep,.814)
   for(let i=0;i<96;i++){
     let a=i*T/96,b=(i+1)*T/96
     const d=a=>min(12.9/max(.001,abs(sin(a))),(cos(a)>0?10.878:11.42)/max(.001,abs(cos(a))))
     quad(point(8.145,a,0),point(8.145,b,0),point(d(b),b,0),point(d(a),a,0),i%4===1?0xb2a693:0xe1dacf,[.81,.81,.622,.639])
   }
   })
   for(let j=0;j<cols.length;j+=2)table.push(function colonnade(){
      for(const [x,z,a] of cols.slice(j,j+2))column(x,z,a+pi)
   })
   table.push(function cornices(){
   const cornice=[[9.48,7.597,.521],[8.856,7.618,.34],[8.828,7.683,.762],[8.734,7.71,.367],[8.712,7.836,1.091],[8.828,7.891,.617],[8.85,8.186,1.087],[8.762,8.217,.668],[8.765,8.286,.892],[8.564,8.346,.322],[8.418,8.447,.828],[8.426,8.575,1.284],[8.296,8.636,.742],[8.298,8.779,1.377],[8.408,8.827,1.82],[8.413,9.066,.748],[8.125,9.168,1.182]]
   for(let j=1;j<cornice.length;j++){
     const [r,y,l]=cornice[j-1],[d,Y,h]=cornice[j]
     ring(r,y,d,Y,white,[l,l,h,h],96)
   }
   for(let j=0;j<192;j++){
      const a=T*.347/192,b=T*j/192
      const u=point(8.594,b-a,8.269),v=point(8.594,b+a,8.269)
      quad(u,v,point(8.594,b+a,8.416),point(8.594,b-a,8.416),stone,.89)
      quad(u,v,point(8.893,b+a,8.269),point(8.893,b-a,8.269),ash,.62)
   }
   })
   for(let i=0;i<24;i+=3)table.push(function plaster(){dome(i)})
   for(let i=0;i<4;i++)table.push(function gallery(){walls(i)})
   table.push(passage,exhibits)
   // Flush each bounded set into the same two material pages. This
   // avoids calculating 60k flat normals in one uninterrupted block.
   schedule(k,...table.flatMap(job=>[job,function layStone(){quad.flush();art.flush()}]))
 })
 schedule(k,exterior)
 function dome(first){
   // Shallow plaster dome with one raised fan panel per radial division.
   // Natural light pools high on the painted plaster and the lantern rim.
   const height=r=>8.972+5.876*sqrt(max(0,1-(r/8.133)**2))
   const lens=t=>8.125-(8.125-3.058)*t*t*.58-(8.125-3.058)*t*.42
   for(let n=first;n<first+3;n++)for(let j=0;j<12;j++)for(let u=0;u<4;u++){
       const a=T*(n+u/4)/24,b=a+T/96,r=lens(j/12),d=lens((j+1)/12)
       const bright=1.524-.518*j/12+.219*cos(n*.78)+.311*cos(T*u/4)*max(0,1-j/5)
       quad(point(r,a,height(r)),point(r,b,height(r)),point(d,b,height(d)),point(d,a,height(d)),white,bright)
       const p=(t,h,f)=>{
         let m=t*.846+.095,z=.147+.706*h
         m+=.033*(.52-abs(.5-h))*(t>.6?-1:1)
         const r=lens(m)
         return point(r,T*(n+z)/24,height(r)-f)
       }
       const s=j/12,t=(j+1)/12
       const v=u*.25,w=v+.25
       const A=p(s,v,.074),B=p(s,w,.074),C=p(t,w,.074),E=p(t,v,.074)
       quad(A,B,C,E,0xefe4d7,bright*.889)
       if(u===0||u===3){
         const h=u===0?v:w
         quad(p(s,h,.073),p(t,h,.073),p(t,h,.011),p(s,h,.011),ash,.889)
       }
   }
   // Use a curved decal grid above each plaster recess. Repeat offsets in
   // atlas space without introducing a new material per numbered bay.
   for(let i=first;i<first+3;i++){
     const p=(u,v)=>{
        let f=v*.846+.095
        f+=.033*(.52-abs(.5-u))*(v>.6?-1:1)
        const d=lens(f)
        return point(d,T*(i+.147+.706*u)/24,height(d)-.092)
     }
     for(let j=0;j<12;j++)for(let a=0;a<4;a++){
        const h=j/12,u=a/4,d=(j+1)/12,v=u+.25
        art(p(u,h),p(v,h),p(v,d),p(u,d),white,1,[.002+.246*u,.752+.246*h,.002+.246*v,.752+.246*h,.002+.246*v,.752+.246*d,.002+.246*u,.752+.246*d])
     }
   }
   if(first!==21)return
   let y=height(3.058)
   for(let [a,b,c,d,t] of [[3.066,0,3.028,-.077,.822],[3.028,-.077,2.978,-.106,1.162],[2.978,-.106,2.937,.071,.642],[2.937,.071,2.294,.284,1.217],[2.294,.284,2.21,.195,.813],[2.21,.195,2.176,.337,1.31],[2.176,.337,2.036,.365,.728],[2.036,.365,2.031,.527,1.164],[2.031,.527,2.048,.756,.838],[2.048,.756,1.871,.85,1.63]])ring(a,y+b,c,y+d,white,t,96)
   for(let i=0;i<32;i++){
     const a=T*(i+.5)/32,b=.089
     art(point(2.872,a+b,y+.052),point(2.872,a-b,y+.052),point(2.378,a-b,y+.209),point(2.378,a+b,y+.209),white,1,12)
   }
   const start=y+.845
   ring(1.876,start,1.864,16.532,0xdeedff,1.311)
   ring(1.864,16.528,.018,16.869,0xc1d9ee,1.424)
   for(let i=0;i<32;i++){
      const a=T*i/32
      bar(...point(1.842,a,start),...point(1.842,a,16.523),.025,bronze,4)
      bar(...point(1.842,a,16.512),...point(.143,a,16.817),.024,oc,4)
   }
   ring(1.826,16.439,1.826,16.533,deep,.55)
   ring(.918,16.657,.942,16.695,ash,.92)
   ring(.15,16.818,.003,16.8,deep,.714)
 }
 function walls(j){
   // Freestanding columns alternate with solid diagonal piers. A low
   // gilded iron gallery follows each of the four arms behind the columns.
   {
      const a=j*H,d=a+Q
      place(0,0,d,(p,ap,box)=>{
         box(0,3.872,9.348,6.787,7.755,.747,0xcbbdab,1.039)
         for(let i=0;i<12;i++){
           const y=.349+i*.635
           box(0,y,D-.021,5.364,.632,.073,stone,.914+random()*.157)
         }
         box(0,.148,8.927,6.032,.296,.187,ash,.86)
         for(let s of S){
           box(s*2.173,3.787,8.846,.885,7.562,.259,white,.814)
           for(let t=-4;t<=4;t++)box(s*2.173+t*.092,3.49,8.691,.049,6.409,.06,stone,.955,14)
           for(let [y,w,h] of [[.193,1.187,.237],[.354,1.036,.112],[6.857,.967,.235],[7.055,1.041,.205],[7.354,1.105,.361],[7.535,1.25,.116]])box(s*2.173,y,8.782,w,h,.457,white,.936)
         }
         for(let [y,h,w] of [[1.377,2.744,1.373],[5.536,2.011,1.191]]){
           box(0,y,8.893,w,h,.084,0x322b24,.419)
           for(let s of S)box(s*(w*.5+.096),y,8.743,.188,h+.377,.302,white,1.207)
           box(0,y+h/2+.064,8.742,w+.518,.126,.379,white,1.271)
           box(0,y+h/2+.206,8.731,w+.731,.173,.533,white,1.336)
           box(0,y-h/2+.069,8.807,w+.594,.138,.291,stone,1.016)
           if(y>4){
             ap(0,y,8.827,w-.061,h-.04,1,true)
             for(let r of [-.41,0,.41])B(r,y,8.805,.037,h,.074,bronze)
           }else{
             for(let r of [-1,1]){
               box(.333*r,1.374,8.822,.648,2.478,.11,0x734b31,.697)
               for(let m=0;m<3;m++)box(.333*r,.571+.781*m,8.75,.522,.672,.082,0x4c3323,.594)
               B(.092*r,1.096,8.706,.033,.249,.074,gold)
             }
           }
         }
      })
      // Engaged half capitals at the ends of every column group.
      for(let s of S)column(8.869*sin(d)+s*2.182*cos(d),8.869*cos(d)-s*2.182*sin(d),d+pi,true)
      place(0,0,a,(p,ap,box)=>{
         const side=j%2===1,depth=side?13.371:11.455
         const bandW=9.036
         for(let l=-1;l<=1;l++){
            const x=l*2.149,y=l===0?7.83:7.666
            bar(x,8.28,9.463,x,y,9.463,.022,bronze,6)
            bar(x,y,9.463,x,y-.192,9.463,.111,bronze,10)
            bar(x,y-.192,9.463,x,y-.23,9.463,.133,gold,12)
            bar(x,y-.23,9.463,x,y-.264,9.463,.105,glow,12)
         }
         box(0,4.016,(depth+10.201)/2,bandW,.338,depth-10.201,deep,.937)
         box(0,4.085,10.262,bandW,.214,.253,deep,.727)
         B(0,5.174,10.207,bandW,.093,.079,bronze)
         B(0,5.219,10.207,bandW,.033,.087,gold)
         for(let l=0;l<6;l++){
            const x=(l-2.5)*bandW/6
            ap(x,4.65,10.178,bandW/6,1.251,1,true)
            B(x+.744,4.624,10.18,.064,1.276,.064,bronze)
            B(x+.744,5.248,10.18,.124,.124,.124,gold)
            if(!side&&l!==2&&l!==3)ap(x,4.773,10.134,bandW/6,.926,2,true)
            B(x,3.866,10.531,.193,.043,.133,glow)
         }
         if(!side)ap(0,4.752,10.131,2.881,1.084,2,true)
         // Segmental vaults crossing toward the perimeter of the hall.
         for(let i=0;i<7;i++){
            const v=(i/7)*pi,w=(i+1)*pi/7
            const X=t=>4.742*cos(t),Y=t=>7.749+.692*sin(t)
            quad(p(X(v),Y(v),7.931),p(X(w),Y(w),7.931),p(X(w),Y(w),depth+.235),p(X(v),Y(v),depth+.235),stone,.361+.25*sin(v))
         }
         for(let s of S){
            const w=side?4.23:2.19
            if(!side)box(s*(2.213+w*.5),3.852,depth+.243,w,7.84,.461,stone,.939)
            box(s*4.627,3.91,(depth+7.981)/2,.594,8.022,depth-7.453,stone,.961)
            box(s*4.219,3.893,depth-.067,.47,7.951,.542,white,1.182)
            for(let y of [.068,.225,3.774,7.182,7.327,7.475])box(s*3.21,y,depth-.082,2.031,.105,.194,white,.94)
         }
         if(side){
            box(0,3.848,depth+.237,9.04,7.92,.444,stone)
            for(let i=-1;i<=1;i++){
               for(let y of [1.963,5.805]){
                  const h=y<3?2.974:2.317,x=i*2.619
                  const color=j===3?1.11:.567
                  box(x,y,depth-.181,1.751,h+.221,.153,deep,color)
                  ap(x,y,depth-.271,1.533,h,3,true)
                  for(let s of S)box(x+s*.938,y,depth-.18,.158,h+.416,.276,white)
                  box(x,y+h*.5+.053,depth-.171,2.144,.161,.327,white)
                  box(x,y-h*.5-.062,depth-.164,2.143,.153,.343,white)
               }
            }
         }else{
            box(0,6.524,depth+.241,4.756,4.947,.466,white,.858)
            if(j===0){
               box(0,4.379,11.767,5.177,1.922,.919,white)
               B(0,3.67,11.231,.894,.308,.167,glow)
               for(let s of S)box(s*1.785,1.8,11.787,.867,3.651,.902,white)
            }
            for(let s of S){
              box(s*1.892,1.862,depth-.136,.177,3.642,.217,white)
              box(s*1.875,3.321,depth-.176,.247,.51,.287,white)
            }
            box(0,3.641,depth-.149,4.351,.238,.257,white)
            box(0,3.856,depth-.201,4.512,.173,.389,white)
            if(!j)ap(0,3.6,depth-.374,1.786,.316,8,true)
         }
      })
   }
 }
 function passage(){
   const f=N-G,l=low-Z,h=high-Z,end=rear-Z
   place(0,0,0,(p,ap,box)=>{
     // The north passage terrace bridges the rise in the Wall St apron.
     box(0,-.173,(h-11.321)*.5,4.624,.347,-11.321-h,0x9d988b)
     box(0,f-.137,(end+l)/2,4.554,.282,l-end,stone)
     for(let i=0;i<risers;i++){
        const b=(high-low)/risers,y=f+(i+1)*steps,z=l+(i+.5)*b
        box(0,y-steps*.51,z,4.322,steps*1.02,b+.001,0xc0b2a0)
        box(0,y-.019,z-.491*b,4.299,.039,.056,white)
     }
     for(let s of S){
        box(s*2.391,1.841,-19.045,.538,8.503,15.439,stone,.934)
        box(s*2.134,f+.128,(end+l)/2,.219,.271,l-end,ash)
        box(s*2.116,1.336,-19.074,.166,.202,15.385,white,1.12)
        bar(1.92*s,f+.931,l,1.92*s,.931,h,.054,bronze,6)
        for(let i=0;i<=7;i++){
           const y=f+(G-N)*i/7,z=l+(h-l)*i/7
           bar(1.92*s,y,z,1.92*s,y+.924,z,.037,bronze,6)
        }
        for(let i=0;i<3;i++){
           const z=end+1.784+i*2.979
           box(2.025*s,f+1.381,z,.113,2.767,1.761,0x4c3326,.513)
           for(let t of S)box(1.981*s,f+1.425,z+.957*t,.165,2.902,.177,stone)
           box(1.979*s,f+2.837,z,.195,.256,2.196,white)
           for(let t of S)box(1.951*s,f+1.412,z+.415*t,.081,2.677,.751,0x6b4936,.873)
           for(let t of S)for(let n=0;n<3;n++)box(1.892*s,f+.58+n*.831,z+.415*t,.039,.742,.619,0x41281d,.751)
           B(1.907*s,f+1.161,z+.163,.11,.075,.108,gold)
        }
     }
     for(let j=0;j<14;j++){
       const a=j*pi/14,b=a+pi/14
       const P=(t,d)=>p(2.187*cos(t),1.369+1.427*sin(t),d)
       quad(P(a,-11.403),P(b,-11.403),P(b,end),P(a,end),white,.894+.328*sin(a))
       for(let i=0;i<5;i++){
         const z=-11.453-i*3.239
         const Q=(t,d)=>p(2.076*cos(t),1.369+1.28*sin(t),d)
         quad(P(a,z),P(b,z),Q(b,z),Q(a,z),stone,.942)
         quad(Q(a,z),Q(b,z),Q(b,z-.261),Q(a,z-.261),stone,.744)
       }
     }
     for(let i=0;i<5;i++){
        const z=-12.931-i*2.886
        bar(0,2.72,z,0,2.356,z,.076,bronze,6)
        bar(0,2.355,z,0,2.21,z,.225,bronze,10)
        k.sphere(0,2.181,z,.204,.149,.204,glow)
     }
     box(0,3.213,-11.617,4.447,1.537,.329,stone)
     for(let y of [2.451,2.592,3.208])box(0,y,-11.407,4.385,.092,.177,white)
     for(let s of S)box(s*1.894,2.282,-11.371,.196,.332,.234,stone)
     B(0,2.871,-11.396,2.639,.479,.106,gold)
     ap(0,2.871,-11.329,2.582,.419,14)
     B(0,2.497,-11.521,2.31,.045,.108,glow)
     ap(0,f+3.987,end+.716,2.162,.397,9)
     B(0,f+3.982,end+.69,2.281,.423,.051,gold)
     for(let s of S)box(s*1.78,-.287,end+.313,.756,4.208,.686,stone)
   })
 }
 function exhibits(){
   // The exhibits are original illustrations. The surviving balcony slab
   // and the inaugural Bible occupy separate glass cases in the cross arms.
   for(let [i,[x,z]] of alcoves.entries()){
      const a=i?-H:H
      place(x,z,a,(p,ap,box)=>{
         box(0,.311,0,2.992,.61,1.227,0x4a352c,.817)
         box(0,.672,0,3.002,.145,1.259,0x2e2723,1.013)
         box(0,.758,0,2.884,.059,1.187,0xb2976e,.822)
         B(0,1.399,.576,2.818,1.269,.018,m.glass)
         for(let t of S){
           B(1.417*t,1.391,0,.029,1.234,1.156,m.glass)
           for(let s of S)B(1.403*t,1.391,.579*s,.052,1.28,.041,bronze)
           B(0,2.019,.584*t,2.881,.08,.069,bronze)
           B(0,1.966,.537*t,2.834,.026,.033,glow)
         }
         B(0,2.016,0,2.912,.058,1.203,bronze)
         if(!i){
           box(0,.917,0,2.393,.257,.902,0x9e6341)
           box(-.236,1.061,-.086,1.677,.064,.699,0x97603c)
           for(let j=-6;j<=6;j++)B(j*.167,1.382,-.271,.026,.597,.033,bronze)
           B(0,1.69,-.271,2.121,.065,.063,bronze)
         }else{
           box(0,.866,0,1.221,.157,.758,0x663b22)
           box(0,.979,0,1.069,.094,.656,0xd2ac73)
           for(let s of S){
             const a=p(.523*s,1.126,.332),b=p(.523*s,1.126,-.324),c=p(0,1.04,-.324),d=p(0,1.04,.332)
             art(...(s<0?[a,d,c,b]:[d,a,b,c]),white,1,13)
           }
           B(0,1.051,.039,.035,.041,.749,0x7b2121)
         }
         ap(0,.41,.621,.558,.352,10)
      })
   }
   for(let [i,[x,z]] of lecterns.entries()){
      place(x,z,atan2(-x,-z),(p,ap,box)=>{
        B(0,.039,0,.633,.062,.458,bronze)
        B(0,.549,0,.112,1.072,.089,bronze)
        B(0,1.131,0,.831,.068,.698,bronze,0,.541)
        art(p(-.392,1.014,.304),p(.392,1.014,.304),p(.392,1.353,-.258),p(-.392,1.353,-.258),white,1,4+i)
      })
   }
   // A quiet heritage display alongside the rear gallery.
   for(let i=0;i<4;i++){
      const x=i%2===0?-3.231:3.231,a=i>1?0:pi,z=i>1?-11.249:11.27
      place(x,z,a,(p,ap,box)=>{
         B(0,1.791,0,1.236,1.818,.103,bronze)
         ap(0,1.791,.06,1.171,1.726,4+i)
         B(0,2.78,.104,.773,.034,.27,gold)
         B(0,2.758,.149,.716,.031,.11,glow)
      })
   }
 }
 function exterior(){
   const width=28.38
   // The outer solid is kept for the two distant tiers. Up close the
   // same jambs return into the actual entrance vestibules.
   B(0,-.147,-2.72,width-.11,1.809,39.19,C.m.buff)
   for(let s of S){
      B(s*13.978,8.561,-2.72,.426,16.141,39.28,C.m.buff)
      B(s*13.286,16.454,-2.51,2.036,.741,46.24,C.m.ivory)
      for(let j=0;j<2;j++){
         const y=j===0?G:N,z=j===0?front:rear,a=j===0?0:pi
         group(0,0,z,a,()=>{
           if(s===1){
              // The long side walls own the corner returns. Stop the
              // vestibule lining inside them, including its marble sill.
              B(0,y-.135,-.572,width-.12,.241,1.13,C.m.marble)
              B(0,(y+5.17+16.785)*.5,-.473,27.53,16.785-y-5.17,.946,C.m.buff)
              B(0,y+4.313,-.222,2.827,1.747,.175,bronze)
              B(0,y+3.466,-.037,2.977,.188,.252,gold)
              for(let i=-4;i<=4;i++)B(i*.292,y+4.328,-.116,.215,1.322,.144,oc)
           }
           B(s*7.6215,(y+4.907)/2,-.34,12.287,y+5.697,.683,C.m.buff)
           B(s*1.497,y+1.791,-.397,.162,3.534,.994,bronze)
           const x=1.357*s
           B(x,y+1.695,-.749,.135,3.388,1.447,bronze)
           for(let t of S){
             B(x+s*.064*t,y+1.722,-.757,.025,3.121,1.278,oc)
             for(let n=0;n<3;n++)B(x+s*.089*t,y+.567+n*1.071,-.787,.036,.936,1.158,bronze)
           }
           B(x-s*.142,y+1.179,-1.267,.097,.543,.097,gold)
           for(let n of [-1,1])B(x-s*.106,y+1.172+n*.248,-1.267,.169,.069,.068,gold)
         })
      }
   }
   // Wall Street portico ceiling coffers and drop rosettes.
   for(let n=-3;n<=3;n++)for(let j of [-1,1])for(let i of [-1,1]){
      const x=n*12.87/3.5+i*.477,z=18.511+.728*j
      B(x,12.949,z,.754,.137,1.066,0xa5998c)
      B(x,12.878,z,.583,.015,.836,0x7d725f)
      bar(x,12.868,z,x,12.759,z,.131,0x948261,10)
   }
 }
}
window.FederalRotunda={build,block,walk}
})()
