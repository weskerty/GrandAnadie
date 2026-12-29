// Richard Morris Hunt's Fifth Avenue entrance, in the coordinate system of met.js.
;(()=>{
'use strict'
const {sin,cos,abs,sqrt,min,max,PI:pi,hypot}=Math,turn=pi*.5,S=[-1,1],D=3.656
const H=66.7,P=57.8,Q=75.6,axes=[-17.8,0,17.8],bays=[-26.7,-8.9,8.9,26.7]
const V=7.2,start=48.65,end=32.69,rise=.18,run=.356,mid=start-20*run
// Insert the same rectangular recess into the surveyed base and collisions.
// Retain every rear, wing and park perimeter vertex outside the recess.
function cut(path,c){
 const out=[],edge=31.08
 for(let j=0;j<path.length;j++){
   const [x,z]=path[j],[u,v]=path[(j+1)%path.length]
   if(abs(x-c)>=edge||z<80)out.push([x,z])
   if(z<80||v<80)continue
   for(let s of S)if(s*(x-c)>edge&&s*(u-c)<edge){
     const a=c+s*edge
     out.push([a,z+(v-z)*(a-x)/(u-x)],[a,24.33],[c-s*edge,24.33])
   }else if(s*(x-c)<edge&&s*(u-c)>edge){
     const a=c+s*edge
     out.push([a,z+(v-z)*(a-x)/(u-x)])
   }
 }
 return out
}
// Two rooms off the upper landing. Object numbers, dimensions and attribution
// use the Met Open Access catalog. The hang is curated for this virtual visit.
// Pixel left, top, width, height and real canvas width in metres follow each ID.
const collection=[
 [437394,13,4,357,376,1.365,"Rembrandt","Aristotle with a Bust of Homer","1653","61.198"],
 [437397,421,4,310,376,0.673,"Rembrandt","Self-Portrait","1660","14.40.618"],
 [437398,787,4,345,376,0.918,"Rembrandt","Flora","ca. 1654","26.101.10"],
 [437878,1180,4,328,376,0.765,"Johannes Vermeer","A Maid Asleep","ca. 1656–57","14.40.611"],
 [437877,45,388,293,376,0.889,"Johannes Vermeer","Allegory of the Catholic Faith","ca. 1670–72","32.100.18"],
 [437879,408,388,336,376,0.4,"Johannes Vermeer","Study of a Young Woman","ca. 1665–67","1979.396.1"],
 [435809,772,437,376,277,1.62,"Pieter Bruegel the Elder","The Harvesters","1565","19.164"],
 [437880,1180,388,328,376,0.457,"Johannes Vermeer","Young Woman with a Lute","ca. 1662–63","25.110.24"],
 [437869,29,772,325,376,0.699,"Velázquez","Juan de Pareja","1650","1971.86"],
 [436575,409,772,334,376,1.086,"El Greco","View of Toledo","ca. 1599–1600","29.100.6"],
 [436105,772,835,376,250,1.962,"Jacques Louis David","The Death of Socrates","1787","31.45"],
 [435839,1156,844,376,232,1.124,"Canaletto","Piazza San Marco","late 1720s","1988.162"],
 [437082,4,1197,376,293,1.254,"Jean Michelin","The Baker's Cart","1656","27.59"],
 [436884,388,1186,376,316,0.413,"Liberale da Verona","The Chess Players","ca. 1475","43.98.8"],
 [436432,820,1156,279,376,0.445,"Thomas Gainsborough","Queen Charlotte","","49.7.55"],
 [436453,1156,1200,376,288,2.737,"Artemisia Gentileschi","Esther before Ahasuerus","1620s","69.281"]
]
const openings=[35.274,43.952]
const galleryAisle=z=>openings.some(v=>abs(z-v)<1.206)
function wingBlock(a,z){
 if(z<27.129||z>47.146||a>25.793)return true
 if(a<10.902)return !galleryAisle(z)
 if(abs(a-19.019)<.775&&(abs(z-28.412)<.702||abs(z-45.832)<.702))return true
 if(abs(a-19.136)<.874&&(abs(z-31.838)<2.17||abs(z-41.73)<2.17))return true
 return false
}
function exhibitMaterials(k,base,complete){
 if(k.shared.metCollection)return complete(k.shared.metCollection)
 const {T}=k
 const fallback=base.paint.map
 const map=new T.Texture(fallback.image)
 // Gallery 600, 65.183.1. Open Access image and API record
 // https://www.metmuseum.org/art/collection/search/437788
 const marius=new T.Texture(fallback.image)
 marius.colorSpace=T.SRGBColorSpace;marius.anisotropy=4;marius.needsUpdate=true
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;map.needsUpdate=true
 if(typeof Image!=='undefined'){
   const img=new Image()
   img.decoding='async'
   img.onload=()=>{map.image=img;map.needsUpdate=true}
   img.src='./data/met-art.webp'
   const canvas=new Image()
   canvas.decoding='async'
   canvas.onload=()=>{marius.image=canvas;marius.needsUpdate=true}
   canvas.src='./data/met-marius.webp'
 }
 let labels
 const notes=k.tex(1024,896,g=>{labels=g})
 function captions(part){
    const g=labels
    for(let i=part*4;i<(part+1)*4;i++){
       const [,,,,,,maker,title,date,code]=collection[i]
       g.save();g.translate(512*(i%2),112*Math.floor(i/2))
       g.fillStyle='#ebe6d9';g.fillRect(0,0,512,112)
       g.fillStyle='#251e1a';g.font='bold 29px Georgia';g.fillText(maker,11,33,488)
       g.font='italic 26px Georgia';g.fillText(title,11,67,488)
       g.font='18px Arial';g.fillText(date+'     /     '+code+'    •    The Met',11,97,488)
       g.restore()
    }
 }
 phases(k,...[0,1,2,3].map(i=>function wallLabels(){captions(i)}),interpretation)
 function interpretation(){
 notes.needsUpdate=true
 const frame=new T.MeshBasicMaterial({map,color:0xfff5ec})
 const caption=new T.MeshBasicMaterial({map:notes,color:0xefe8dc})
 const ink=base.tint(0x5c4936,0x2a1711,.67),slate=base.tint(0x617989,0x25333a),claret=base.tint(0x874b3c,0x482321)

 const wallNote=k.tex(512,512,g=>{
   for(let i=0;i<2;i++){
     g.fillStyle=i?'#62342b':'#273d47';g.fillRect(0,256*i,512,256)
     g.fillStyle='#ebd3a6';g.font='bold 17px Arial';g.fillText('THE MET    /    EUROPEAN PAINTINGS',29,i*256+34)
     g.font='33px Georgia';g.fillText(i?'From Venice to Paris':'Life in the Low Countries',29,i*256+93)
     g.fillStyle='#eee9dc';g.font='18px Georgia'
     const lines=i?['Light falls on an ancient philosopher. A city','shimmers across a lagoon. Look at the different','ways painters stage a moment in time.']:['A lute, a sleeping maid, the glint of metal.','The quiet details of everyday life tell a story','in these portraits and interiors.']
     for(let j=0;j<3;j++)g.fillText(lines[j],29,i*256+144+j*28)
     g.fillStyle='#d6b170';g.fillRect(29,256*i+110,437,1)
   }
 })
 const intro=new T.MeshBasicMaterial({map:wallNote});intro.userData.noShadow=true
 for(let m of [frame,caption,ink,slate,claret])m.userData.noShadow=true
 const triumph=new T.MeshBasicMaterial({map:marius,color:0xfff8ed,side:T.DoubleSide})
 triumph.userData.noShadow=true
 for(const m of [frame,caption,ink,slate,claret,intro,triumph])m.userData.metRoom=1
 complete(k.shared.metCollection={frame,caption,ink,slate,claret,intro,triumph})
 }
}
function height(z){
 if(z>=start)return 0
 if(z<end)return V
 if(z>=mid)return (start-z)/run*rise
 if(z<end+20*run)return V-(z-end)/run*rise
 return V*.5
}
function walk(x,z,eye){
 if(abs(x)<3.62&&z<start)return D+height(z)
 if(z<47.59||eye>D+V-.75&&z<77)return D+V
 return D
}
function block(x,z,eye){
 const a=abs(x),d=abs(z-H),upper=z<47.59||eye>D+V-.75
 if(window.MetDendur&&x>=29.17&&x<=31.172&&abs(z-68.794)<1.162&&!upper)return false
 if(a>30.11||z<26.94)return true
 if(z>79.42)return z>82.72?a>.608:a>2.59
 if(z>76.62)return a>3.16
 if(a<3.72&&z<start+.27){
   if(z<end-.32)return !upper
   return a>2.96
 }
 if(upper&&a>9.67&&z<47.59)return wingBlock(a,z)
 if(z<47.59){
   if(!upper||a>9.67)return true
   if(z>32.71&&a<4.02)return true
   if(abs(z-30.86)<.86&&abs(a-6.71)<.93)return true
 }
 if(z<49.47&&a>9.67)return true
 if(upper){
   if(a<27.03&&z>57.52)return true
   if(a<4&&z<49.37&&z>32.51)return true
   if(z>74.41)return true
 }else{
   if(a>=3.72&&a<=10.36&&z<50.21)return true
   if(hypot(x,z-H)<3.16)return true
   if(abs(a-17.8)<5.61&&abs(z-71.91)<1.42)return true
   if(abs(a-17.8)<1.35&&abs(z-52.03)<1.31)return true
   if(abs(a-14.2)<.93&&abs(z-61.44)<.98)return true
   if(abs(a-23.78)<1.47&&abs(z-65.86)<1.33)return true
   if(abs(a-30.36)<1.14&&abs(z-H)<3.6)return true
   if(abs(a-26.7)<.91&&abs(d-3.07)<.93)return true
   if(abs(z-P)<.97&&[4.98,12.84,17.8,22.76].some(i=>abs(i-a)<.92))return true
 }
 if(z>74.17&&a>5.63)return true
 if((abs(a-8.9)<1.99||abs(a-26.7)<1.99)&&abs(d-8.9)<2)return true
 return false
}
function phases(k,...parts){
 if(k.phases)k.phases(...parts)
 else for(const fn of parts)fn()
}
// No partially painted surfaces are shared. Finish one landscape at a
// time in the original order so all brushwork uses the same random stream.
// One sheet for the tilted guides, the lettering cut into the vase plinth,
// balcony tracery, frieze, and the small collection in the north/south cases.
function fittings(k){
 if(k.shared.huntDetails)return
 let g
 const tex=k.tex(1024,512,c=>{g=c})
 function gradient(x,y,w,h,stops){
   const grad=g.createLinearGradient(x,y,x+w,y+h)
   for(const [a,b] of stops)grad.addColorStop(a,b)
   return grad
 }
 function leaf(x,y,w,h,a){
    g.beginPath();g.ellipse(x,y,w,h,a,0,2*pi);g.fill()
 }
 function paper(){
   for(let i=0;i<8;i++){
     g.save();g.translate(128*i,0)
     g.fillStyle=['#c8152e','#faf3e7','#882343','#3c4443','#aa142b','#a88255','#c8112f','#47424a'][i]
     g.fillRect(0,0,128,192)
     const ink=i===1?'#b0162c':'#fffdf5'
     if([3,5,7].includes(i)){
        // Original little printed vessel and sun covers.
        g.fillStyle=['#c59258','#82432a','#b79980'][(i-3)/2]
        leaf(82,114,62,68,0)
        g.fillStyle=i===3?'#37362e':'#efd7b6';leaf(53,125,31,38,0)
        g.fillRect(35,74,36,31);g.fillRect(30,70,46,9);g.fillRect(34,156,38,6)
        g.fillStyle='#b04f28';g.fillRect(27,111,52,7);g.fillRect(25,124,56,3)
     }
     g.fillStyle=ink;g.font='bold 17px Georgia';g.fillText('THE',9,21);g.fillText('MET',9,35)
     g.font='bold 10px Arial';g.fillText(i===3?'ART':i===5?'EXHIBITS':'GUIDE',69,21)
     if(![3,5,7].includes(i)){
       g.translate(101,177);g.rotate(-turn);g.font='bold 43px Arial'
       g.fillText(['Hello','Hello','Hola','','Map','','Hello'][i],0,0,124)
     }
     g.restore()
   }
   g.textAlign='center';g.fillStyle='#33271e';g.font='bold 29px Georgia'
   g.fillText('I N F O R M A T I O N',240,434,437)
   g.fillStyle='#a17d54';g.fillRect(22,449,436,2)
   g.fillStyle='#2f2722';g.font='19px Georgia';g.fillText('The Metropolitan Museum of Art',240,481)
   g.fillStyle='#372923';g.fillRect(192,364,832,20)
   g.fillStyle='#fff1ce';g.font='bold 18px Georgia';g.textAlign='center'
   g.fillText('Giovanni Battista Tiepolo       /       The Triumph of Marius            1729            65.183.1',608,380,806)
 }
 function carving(){
   g.save();g.translate(0,192)
   g.fillStyle=gradient(0,0,0,192,[[0,'#715540'],[.18,'#cab599'],[.83,'#dfcbb1'],[1,'#b49976']])
   g.fillRect(0,0,192,192)
   for(let j=0;j<8;j++){
     g.save();g.translate(96,96);g.rotate(pi*j/4)
     g.fillStyle='#f1dec6';leaf(0,-51,17.7,26,.23)
     g.fillStyle='#57412d';leaf(0,-55,16.8,25.8,.23)
     g.globalCompositeOperation='destination-out'
     g.fillStyle='#000';leaf(0,-56,12.5,22,.23)
     g.restore()
   }
   for(let s of S)for(let t of S){
     g.fillStyle='#765b47';leaf(96+68*s,96+68*t,11,11,0)
     g.fillStyle='#efdeca';leaf(96+68*s,94+68*t,8,8,0)
   }
   g.fillStyle='#96714e';leaf(96,96,23,23,0)
   g.fillStyle='#ead4bd';leaf(96,93,19,19,0)
   g.fillStyle='#bc966c';leaf(96,94,11,11,0)
   g.restore()
   g.fillStyle=gradient(0,384,0,128,[[0,'#796143'],[.39,'#d1b18c'],[1,'#f4e4c7']]);g.fillRect(480,384,544,128)
   for(let i=0;i<12;i++){
     let x=504+45.16*i
     for(let [d,c] of [[5,'#806442'],[1,'#c19f79'],[-3,'#efd8b9']]){
       g.fillStyle=c;leaf(x,453+d,18,38,.02)
       g.fillStyle='#906b49';leaf(x,453+d,14,31,.02)
     }
     g.fillStyle='#e8cba7';leaf(x-1,444,12.5,27,.02)
   }
 }
 function exhibition(){
   // Backlit bronze, glass and ceramic silhouettes in the two end vitrines.
   for(let i=0;i<8;i++){
     const x=192+i*104,y=192
     g.fillStyle=gradient(x,y,0,172,[[0,'#ce9356'],[.26,'#fff6d8'],[.86,'#ffe3b8'],[1,'#b9976f']])
     g.fillRect(x,y,104,172)
     g.fillStyle='#f8eed4';g.fillRect(x+17,y+147,70,12);g.fillRect(x+12,y+159,80,6)
     g.fillStyle='#765132';g.fillRect(x+21,y+165,55,1.7)
     const color=['#78512c','#9c9387','#8b572d','#476765'][i%4]
     g.fillStyle=gradient(x+15,0,79,0,[[0,'#7d5331'],[.31,'#dfc096'],[.75,color],[1,'#56331c']])
     let h=37+14*(i%3),w=i%2?28:21
     leaf(x+52,y+146-h*.5,w,h*.5,0)
     if(i%3===1){
       g.fillRect(x+41,y+112-h,22,38);g.fillRect(x+35,y+107-h,34,5)
     }else{
       g.fillRect(x+34,y+136-h,36,18);g.fillRect(x+29,y+134-h,46,5)
       for(let s of S){g.beginPath();g.ellipse(x+52+s*22,y+153-h,8,15,-s*.4,0,pi*2);g.strokeStyle=color;g.lineWidth=3;g.stroke()}
     }
     g.fillRect(x+36,y+143,32,4)
   }
   tex.needsUpdate=true
   const m=new k.T.MeshBasicMaterial({map:tex,alphaTest:.38,side:k.T.DoubleSide})
   m.userData.noShadow=true;m.userData.metRoom=1;k.shared.huntDetails=m
 }
 phases(k,paper,carving,exhibition)
}
function prepare(k,done){
 if(k.shared.greatHall)return done()
 const T=k.T,r=k.rng(1480)
 let grain,tex,canvas,g,a
 function baseLayer(){
   grain=k.tex(384,384,c=>{g=c},true)
   const w=384,h=384
   g.fillStyle='#ccc6ba';g.fillRect(0,0,w,h)
   a=g.getImageData(0,0,w,h)
 }
 function marble(part){
   const v=a.data,stride=v.length/4
   for(let i=part*stride;i<(part+1)*stride;i+=4){
     const b=187+r()*52-(r()>.973?49:0)
     v[i]=b;v[i+1]=b;v[i+2]=b
   }
 }
 function chips(part){
   if(!part){g.putImageData(a,0,0);a=null}
   const w=384,h=384
   for(let i=part*1090;i<(part+1)*1090;i++){
     let x=r()*w,y=r()*h
     g.fillStyle=i%3?'#f6ece249':'#5443312c'
     g.beginPath();g.moveTo(x,y);g.lineTo(x+4*r(),y+r());g.lineTo(x+5*r(),y+5*r());g.closePath();g.fill()
   }
   grain.needsUpdate=true
 }
 function signs(){
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  tex=k.tex(1024,512,(g,w,h)=>{
   const a=['Information','Admissions','The Met Store','Members','European Paintings','Egyptian Art','Greek and Roman Art','The Great Hall','American Wing','Museum Map','Membership','Tickets','←   Venice to Paris','Life in the Low Countries   →']
   for(let i=0;i<14;i++){
     const x=i%2*512,y=Math.floor(i/2)*64
     g.fillStyle=i===1||i===3?'#ba142a':'#242526';g.fillRect(x,y,512,64)
     g.fillStyle='#fffff8';g.font='35px Georgia';g.textBaseline='middle';g.textAlign='center';g.fillText(a[i],x+256,y+32,473)
   }
   // Wayfinding strips share the unused bottom row of the admissions atlas.
   for(let n=0;n<2;n++){
     const x=n*512
     g.fillStyle='#efe8da';g.fillRect(x,448,512,64)
     g.fillStyle='#b41531';g.fillRect(x,448,10,64)
     g.textAlign='left';g.fillStyle='#272626';g.font='bold 22px Georgia'
     g.fillText(n?'Discover European Paintings':'Welcome to The Met',x+28,466)
     g.font='18px Arial';g.fillText(n?'Grand Staircase   /   Level 2':'Visitor Information   /   The Great Hall',x+28,492)
     g.font='36px Arial';g.fillText(n?'2':'1',x+463,480)
   }
  })
 }
 // Six original imaginary river landscapes drawn in layered brush strokes.
 function landscape(j){
     if(!j)canvas=k.tex(1152,640,c=>{g=c})
     const mist=['#adb0ae','#eba26a','#f9d790','#b4cbce','#f0b89d','#f1daae'][j]
     const distant=['#61636a','#795849','#997866','#849498','#966451','#8c7165'][j]
     g.save();g.translate(j%3*384,Math.floor(j/3)*320);g.beginPath();g.rect(0,0,384,320);g.clip()
     const sky=g.createLinearGradient(0,0,0,207)
     sky.addColorStop(0,'#385465');sky.addColorStop(.45,mist);sky.addColorStop(1,'#f5dcbc')
     g.fillStyle=sky;g.fillRect(0,0,384,320)
     for(let i=0;i<87;i++){
       const x=r()*384,y=r()*150,w=r()*66
       g.fillStyle=r()<.5?'#fff3d631':'#4c474521';g.fillRect(x,y,w,2+r()*6)
     }
     const sun=67+r()*240
     g.fillStyle='#ffedc3';g.beginPath();g.arc(sun,118,11,0,2*pi);g.fill()
     for(let i=0;i<5;i++){
       g.fillStyle=i===0?distant:['','#735543','#4e4439','#2f392e','#292b21'][i]
       g.beginPath();g.moveTo(0,308)
       let y=121+i*21
       for(let x=0;x<=385;x+=2){
          y+=r()*7-3.54
          g.lineTo(x,y+14*sin(x*.031+j+i)+.149*(175-abs(x-190)))
       }
       g.lineTo(384,321);g.lineTo(0,321);g.fill()
     }
     g.fillStyle=mist;g.fillRect(0,225,384,95)
     for(let i=0;i<1140;i++){
       g.fillStyle=['#453e3581','#8a603c75','#44505585','#ffe3b58c'][i%4]
       g.fillRect(r()*384,225+r()*97,r()*39,.3+r()*2)
     }
     for(let i=0;i<25;i++){
       const x=i%2?384-r()*73:r()*73,y=140-r()*127
       g.fillStyle='#28251e';g.fillRect(x,y,2+r()*5,320-y)
       for(let j=0;j<106;j++){
         g.fillStyle=['#283523ba','#504330bd','#171d13dc','#383226cd','#a6692b92'][j%5]
         g.fillRect(x+r()*68-39,y+r()*92-42,2+r()*13,r()*10)
       }
     }
     for(let i=0;i<3300;i++){
       g.fillStyle=i%2?'#221b1511':'#f7c6961e';g.fillRect(r()*384,r()*320,1+r()*14,1+r()*2)
     }
     g.restore()
 }
 phases(k,baseLayer,function fixtures(){fittings(k)},...[0,1,2,3].map(i=>function marbleNoise(){marble(i)}),
  ...[0,1,2].map(i=>function marbleFlecks(){chips(i)}),signs,
  ...[0,1,2,3,4,5].map(i=>function oilStudy(){landscape(i)}),
  function interiorMaterials(){canvas.needsUpdate=true;materials(k,grain,tex,canvas)},done)
}
function materials(k,grain,tex,canvas){
 if(k.shared.greatHall)return k.shared.greatHall
 const {T}=k
 const label=new T.MeshBasicMaterial({map:tex})
 const paint=new T.MeshBasicMaterial({map:canvas})
 paint.userData.noShadow=true
 const inv=new T.Matrix4().copy(k.frame()).invert()
 // Soft interior illumination from the three skylights and Fifth Avenue
 // lunettes. Avoid outdoor shadow maps sampling through the thin vaults.
 const tint=(color,emissive,roughness=.64)=>{
   const m=new T.MeshBasicMaterial({color,side:T.DoubleSide})
   m.customProgramCacheKey=()=> 'Hunt • indirect'
   m.onBeforeCompile=q=>{
     q.uniforms.back={value:inv}
     q.uniforms.ambient={value:new T.Color(emissive)}
     q.uniforms.gloss={value:1-roughness}
     q.vertexShader='uniform mat4 back;varying vec3 p;varying vec3 n;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n p=(back*vec4(position,1.)).xyz;n=mat3(back)*normal;')
     q.fragmentShader='uniform mat4 back;uniform vec3 ambient;uniform float gloss;varying vec3 p;varying vec3 n;\n'+q.fragmentShader.replace('#include <map_fragment>',`
       vec3 face=normalize(n);
       vec3 eye=normalize((back*vec4(cameraPosition,1.)).xyz-p);
       face*=sign(dot(face,eye));
       vec3 toLight=vec3(17.8*floor(p.x/17.8+.5),18.,66.7)-p;
       float d=length(toLight),att=1.-smoothstep(6.,26.,d);
       vec3 key=normalize(toLight);
       float luminance=.194+.32*max(0.,dot(face,key))*att+.126*face.y+.11*att;
       luminance+=.29*max(0.,dot(face,normalize(vec3(-.451,.609,.939))));
       float glint=pow(max(0.,dot(face,normalize(key+eye))),14.)*gloss;
       float falloff=.746+.254*smoothstep(0.,1.416,p.y);
       float edgeFade=.59+.41*smoothstep(.02,1.26,abs(p.y-6.49));
       vec3 tint=vec3(1.);
       if(abs(p.x)>10.42&&p.y>7.15&&p.z<47.58){
          vec2 wall=vec2(abs(p.x)-18.46,p.z-37.);
          vec3 aim=vec3(sign(p.x)*18.46,12.71,37.)-p;
          float wash=dot(face,normalize(aim));
          float w=abs(face.x)>.72?wall.y/4.57:wall.x/3.277;
          float scallop=exp(-pow(abs(fract(w+.5)-.5)*5.768,2.))*exp(-pow(abs(p.y-9.56)*.613,2.));
          float corner=smoothstep(.11,2.44,abs(face.x)>.72?10.19-abs(wall.y):7.8-abs(wall.x));
          luminance=(.315+.216*max(.01,wash)+.363*scallop+.17*max(0.,face.y))*(.71+.29*corner);
          falloff=.577+.423*smoothstep(7.33,9.,p.y);
          edgeFade=.721+.279*smoothstep(0.,1.23,12.39-p.y);
       }else{
          float port=length(toLight.xz);
          float open=1.-smoothstep(5.7,10.9,abs(toLight.z));
          float daylight=(1.-smoothstep(3.1,10.6,port))*smoothstep(3.8,17.7,p.y);
          float lit=exp(-abs(port-8.62)*1.5);
          float amber=exp(-abs(abs(p.x)-29.82)*.49)*smoothstep(7.4,10.26,p.y);
          float window=(1.-smoothstep(1.12,6.3,abs(toLight.x)))*smoothstep(54.,76.,p.z);
          float ceiling=smoothstep(8.,14.,p.y);
          float border=smoothstep(0.,.43,abs(p.y-8.38));
          // Ambient shadow in the cornice, soft radial returns around a
          // laylight and scattered light from the case at each end.
          luminance=(luminance*.813+.025+.091*ceiling+.167*window+
             .502*daylight+.124*lit*ceiling+.219*amber)*(.78+.22*border);
          luminance*=.668+.332*max(open,ceiling);
          luminance*=.735+.265*smoothstep(.0,1.07,abs(p.y-16.05));
          tint=mix(vec3(.994,.974,.995),vec3(1.46,.837,.431),amber);
          tint+=vec3(-.086,.056,.183)*daylight;
          tint+=vec3(.173,.017,-.083)*lit;
          if(p.y>8.71&&abs(toLight.z)<10.6){
            // Rib of the crossing arch, concentric bands at springing,
            // and light reflected from the deep side of the archivolt.
            vec2 rib=abs(toLight.xz);
            float span=min(rib.x,rib.y),deep=abs(max(rib.x,rib.y)-8.9);
            float radius=length(vec2(span,p.y-8.816))-7.257;
            float mask=(1.-smoothstep(.51,.69,radius))*(1.-smoothstep(1.62,1.9,deep));
            float stepLine=abs(fract((radius+.075)*10.)-.5);
            float facing=smoothstep(1.39,1.51,deep);
            float bevel=smoothstep(.015,.17,stepLine);
            float shaftAO=.64+.36*smoothstep(.03,.254,1.46-deep);
            float lining=.54+.46*smoothstep(.0,.146,abs(deep-1.057));
            luminance*=mix(1.,mix(.868*shaftAO*lining,.769+.231*bevel,facing),mask);
            tint+=vec3(.125,-.014,-.126)*mask*(1.-facing);
            float crown=1.-smoothstep(.22,.7,abs(p.y-16.1));
            luminance*=1.-.216*crown;
          }
          // Projected uplighting from the west cornice onto the vault.
          if(p.y>10.1&&p.z<57.28&&p.z>48.48){
             float d=abs(p.z-52.84);
             luminance*=.494+.081*d;
             tint+=vec3(.251,.027,-.136)*smoothstep(1.4,4.32,d);
          }
          if(p.y>7.41&&abs(p.x)>29.8&&abs(toLight.z)<7.86){
             float well=exp(-max(.0,p.y-10.54)*.564);
             luminance+=.7*well;
            tint+=vec3(.283,.134,.022)*well;
          }
          if(abs(p.x)<10.21&&p.z<48.8){
            float light=1.-smoothstep(.5,4.12,abs(p.x));
            float aisle=smoothstep(.85,3.31,abs(p.x))*(1.-smoothstep(3.74,4.9,abs(p.x)));
            float ceilingLight=exp(-abs(p.y-13.68)*1.413);
            float stair=1.-smoothstep(.2,3.26,abs(p.y-(48.65-p.z)*.4511));
            float wall=smoothstep(42.,45.9,p.z);
            float rim=1.-smoothstep(1.,3.5,p.z-25.4);
            tint*=mix(vec3(1.24,1.,.808),vec3(.542,.771,1.136),stair);
            luminance*=.579+.247*light+.098*aisle;
            luminance+=.507*ceilingLight+.393*rim+.126*wall;
            if(p.z>32.6&&p.y<7.25&&abs(p.x)<3.235){
               luminance*=.295+.287*smoothstep(.11,.48,face.y);
               tint*=vec3(.51,.84,1.235);
            }
          }
          glint*=.7;
       }
       diffuseColor.rgb=(diffuseColor.rgb*luminance*tint+ambient*.47+.346*glint)*falloff*edgeFade;
     `)
   }
   return m
 }
 const arch=tint(0xd3bea4,0x776047),edge=tint(0xe8d8bc,0x8c7154),shadow=tint(0x8e7254,0x403323)
 const gold=tint(0xb38545,0x714620,.34),iron=tint(0x312923,0x141417,.44),walnut=tint(0x623b29,0x2e1b12)
 const pale=tint(0xeee4d2,0x756855),bronze=tint(0x625543,0x2d2117,.39)
 const glow=new T.MeshBasicMaterial({color:new T.Color(3.9,3.35,2.52),side:T.DoubleSide})
 const sky=new T.MeshBasicMaterial({color:new T.Color(2.74,2.99,3.23),side:T.DoubleSide})
 // Geometry is baked into city coordinates. Transform back to hall axes
 // for continuous masonry courses, areas of reflected light and floor borders.
 const surface=(name,f)=>{
   const m=new T.MeshBasicMaterial({map:grain,side:T.DoubleSide})
   m.customProgramCacheKey=()=>name
   m.onBeforeCompile=q=>{
     q.uniforms.back={value:inv}
     q.vertexShader='uniform mat4 back;varying vec3 p;varying vec3 n;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n p=(back*vec4(position,1.)).xyz;n=mat3(back)*normal;')
     q.fragmentShader='uniform mat4 back;varying vec3 p;varying vec3 n;\n'+q.fragmentShader.replace('#include <map_fragment>',f)
   }
   return m
 }
 const stone=surface('Hunt • limestone',`
   vec3 normalDir=normalize(n)*(gl_FrontFacing?1.:-1.);
   float y=p.y,z=p.z-66.7,x=p.x;
   vec2 uv=vec2(x+z,y);
   if(abs(normalDir.y)>.91)uv=vec2(x,z);
   float course=floor(y/.645);
   float v=fract(sin(dot(floor(vec2((uv.x+course*.651)/1.47,course)),vec2(31.239,7.21)))*824.1);
   vec2 block=vec2((uv.x+course*.651)/1.47,y/.645);
   vec2 joint=abs(fract(block+.5)-.5);
   vec2 shade=1.-smoothstep(vec2(.001),.005+fwidth(block),joint);
   float noise=texture2D(map,uv*.51).r;
   float vein=texture2D(map,uv*vec2(.044,.213)+vec2(0.,.0037*sin(uv.x*3.7)+.002*noise)).r;
   float veining=.87+.155*noise+.118*vein;
   float center=1.-smoothstep(4.,14.,abs(z));
   float lateral=1.-smoothstep(24.,32.,abs(x));
   float up=dot(normalDir,normalize(vec3(.29,.74,.78)));
   float occ=.618+.382*smoothstep(.01,1.67,y);
   vec3 daylight=vec3(.265,.201,.156)*(.32+center*.40+lateral*.26+.42*up);
   daylight+=vec3(.162,.142,.114)*smoothstep(9.1,16.,y);
   float uplight=1.-smoothstep(.1,2.95,abs(abs(x)-8.9));
   daylight+=vec3(.166,.103,.061)*uplight*smoothstep(4.,9.,y);
   float east=smoothstep(50.,75.,p.z);
   float oculus=abs(fract(x/17.8+.5)-.5)*17.8;
   float spill=(1.-smoothstep(1.3,6.86,oculus))*(1.-smoothstep(3.,13.8,abs(z)));
   daylight+=vec3(.139,.122,.129)*spill*(.29+.71*east);
   daylight+=vec3(.181,.104,.057)*exp(-abs(abs(x)-26.2)*.86)*center;
   occ*=.58+.42*smoothstep(.11,1.59,abs(y-6.68));
   occ*=.75+.25*smoothstep(.15,1.16,abs(y-8.466));
   if(y<1.41&&length(vec2(x,z))<3.16){
      // Warm horizontally bedded marble wraps the octagonal island.
      float bed=texture2D(map,vec2(uv.x*.0082, y*.207+.01*sin(.89*uv.x)+.006*vein)).r;
      daylight=vec3(.481,.398,.341)*(.58+.649*bed+.25*up);
      occ=.58+.42*smoothstep(.09,.37,y);
      occ*=.7+.3*smoothstep(.0,.17,abs(y-.866));
      shade=vec2(0.);
   }
   diffuseColor.rgb=daylight*(veining+.051*v)*occ*(1.-.129*max(shade.x,shade.y));
 `)
 const floor=surface('Hunt • breccia',`
   vec2 point=p.xz-vec2(0.,66.7);
   vec2 q=abs(point);
   float y=p.y;
   vec2 st=point/2.225;
   vec2 tile=abs(fract(st+.5)-.5)*2.225;
   vec2 grout=1.-smoothstep(vec2(.002),.006+fwidth(point),tile);
   float d=min(abs(q.y-6.67),abs(q.y-8.86));
   d=min(d,abs(q.x-26.71));d=min(d,abs(q.x-8.9));
   float band=1.-smoothstep(.089,.104+fwidth(d),d);
   float hair=1.-smoothstep(.009,.018+fwidth(d),abs(d-.163));
   float speck=texture2D(map,point*.726).r;
   float fleck=texture2D(map,point*.174).r;
   float depth=smoothstep(4.,15.,q.y);
   vec3 color=mix(vec3(.408,.323,.225),vec3(.304,.176,.063),band);
   color*=.564+.487*speck+.174*fleck;
   color*=1.-.112*max(grout.x,grout.y)-.37*hair;
   float focus=length(vec2(abs(q.x-8.9),abs(q.y-8.9)));
   color*=.53+.47*smoothstep(1.5,4.25,focus);
   color*=1.-.376*depth;
   color*=.47+.53*smoothstep(2.6,3.71,length(point));
   vec3 eye=(back*vec4(cameraPosition,1.)).xyz;
   vec3 e=normalize(p-eye);
   // Trace the reflected ray to the three lanterns and the Fifth Avenue
   // arcade. Use a broad penumbra so it reads as worn terrazzo.
   vec3 ray=vec3(e.x,max(.014,-e.y),e.z);
   vec2 bounce=point+(fleck-.66)*.66+ray.xz*((17.59-y)/ray.y);
   float port=length(bounce-vec2(17.8*clamp(floor(bounce.x/17.8+.5),-1.,1.),0.));
   float win=(11.64-point.y)/max(.01,ray.z);
   vec2 reflected=vec2(point.x,y-12.)+ray.xy*win+(speck-.6)*.49;
   reflected.x-=17.8*clamp(floor(reflected.x/17.8+.5),-1.,1.);
   float glass=(1.-smoothstep(2.1,6.3,abs(reflected.x)))*(1.-smoothstep(2.6,6.97,abs(reflected.y)));
   float mullion=smoothstep(.01,.411,abs(abs(reflected.x)-1.38));
   glass*=smoothstep(.08,.56,ray.z)*(.44+.56*mullion);
   float radiusHall=length(vec2(abs(fract(point.x/17.8+.5)-.5)*17.8,point.y));
   color*=.527+.604*(1.-smoothstep(1.6,10.1,radiusHall));
   color*=1.-.196*exp(-.482*abs(q.y-8.9));
   color+=vec3(.248,.213,.195)*(1.-smoothstep(1.6,5.82,port));
   color+=vec3(.237,.244,.263)*glass;
   color+=vec3(.147,.098,.051)*(1.-smoothstep(.7,4.1,abs(q.x-16.2)))*smoothstep(-7.,4.,point.y);
   color*=.69+.31*smoothstep(.03,1.59,min(30.61-q.x,p.z-48.051));
   if(y>7.1&&p.z<51.6)color*=1.63;
   if(abs(p.x)>10.49&&p.z<47.61&&p.y>7.14){
     vec2 oak=vec2((p.x+p.z)*.7071,(p.x-p.z)*.7071);
     float row=floor(oak.y/.202);
     vec2 grainXY=vec2(oak.x+row*.695,oak.y);
     vec2 joint=abs(fract(grainXY/vec2(1.39,.202)+.5)-.5)*vec2(1.39,.202);
     float id=fract(sin(dot(floor(grainXY/vec2(1.39,.202)),vec2(46.712,13.314)))*2379.);
     float fleck=texture2D(map,grainXY*vec2(.028,.673)).r;
     float joiner=min(joint.x,joint.y);
     float v=.148*id+.431+.352*fleck+.014*sin(oak.y*220.+3.*sin(oak.x*2.4+row));
     v*=.789+.211*smoothstep(.001,.003+fwidth(joiner),joiner);
     vec2 wall=vec2(abs(abs(p.x)-18.46),abs(p.z-37.01));
     float border=min(7.661-wall.x,10.102-wall.y);
     vec3 tone=mix(vec3(.281,.155,.055),vec3(.435,.246,.105),smoothstep(.155,.178,border));
     tone*=.607+.393*smoothstep(-.022,.876,border);
     vec2 light=wall+normalize(p-(back*vec4(cameraPosition,1.)).xyz).xz*.685;
     float skylight=1.-smoothstep(3.9,8.2,length(light*vec2(1.,.77)));
     vec2 reflection=wall+e.xz*(5.85/max(.226,-e.y));
     vec2 glazing=abs(fract(reflection/1.11+.5)-.5);
     float rect=(1.-smoothstep(4.64,6.52,abs(reflection.x)))*(1.-smoothstep(6.33,8.757,abs(reflection.y)));
     vec3 bounceTint=vec3(.113,.104,.094)*rect*(.651+.349*smoothstep(.014,.171,min(glazing.x,glazing.y)));
     color=tone*v+vec3(.081,.06,.047)*skylight+bounceTint;
   }
   diffuseColor.rgb=n.y>.9?color:vec3(.229,.166,.11)*(.62+.4*fleck);
 `)
 const shade=k.tex(128,128,g=>{
    const f=g.createRadialGradient(64,64,0,64,64,64)
    f.addColorStop(0,'#211811d9');f.addColorStop(.52,'#24190dd0');f.addColorStop(.83,'#1d130636');f.addColorStop(1,'#22130800')
    g.fillStyle=f;g.fillRect(0,0,128,128)
 })
 const ao=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.7})
 for(const m of [ao,label,paint,glow,sky,stone,floor,iron,walnut,edge,shadow,arch,pale,bronze,gold]){
   m.userData.noShadow=true
   m.userData.metRoom=1
 }
 return k.shared.greatHall={tint,label,paint,arch,edge,shadow,gold,iron,walnut,pale,bronze,glow,sky,stone,floor,ao}
}
function build(k,b){
 prepare(k,function interior(){populate(k)})
}
function populate(k){
 const {T,box:B,rod:R,group:G,sphere:O,add}=k,r=k.rng(9931)
 const {label,paint,arch,edge,shadow,gold,iron,walnut,pale,bronze,glow,sky,stone,floor,ao}=k.shared.greatHall
 const M=new T.Matrix4(),v=new T.Vector3(),g=new T.PlaneGeometry(),uv=g.attributes.uv
 function placard(i,x,y,z,w,h,a=0){
   const l=i<16?512:384,t=i<16?64:320,X=i<16?i%2*512:(i-16)%3*384,Y=i<16?Math.floor(i/2)*64:Math.floor((i-16)/3)*320
   for(let j=0;j<4;j++)uv.setXY(j,(X+(j%2?l-2:2))/(i<16?1024:1152),1-(Y+(j<2?2:t-2))/(i<16?512:640))
   add(g,i<16?label:paint,M.makeRotationY(a).scale(v.set(w,h,1)).setPosition(x,y,z))
 }
 const matPlane=new T.PlaneGeometry()
 const print=new T.PlaneGeometry(),ink=print.attributes.uv,tilt=new T.Euler()
 function detail(x,y,z,w,h,X,Y,W,D,a=0,rx=0){
   for(let i=0;i<4;i++)ink.setXY(i,(X+(i%2?W-1:1))/1024,1-(Y+(i<2?1:D-1))/512)
   add(print,k.shared.huntDetails,M.makeRotationFromEuler(tilt.set(rx,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
 }
 const pool=(x,z,w,d=w,y=.011)=>add(matPlane,ao,M.makeRotationX(-turn).scale(v.set(w,d,1)).setPosition(x,y,z))
 const bar=(x,z,y,Y,rad,m,n=12)=>R(x,y,z,x,Y,z,rad,m,n)
 const disk=(x,y,z,rad,m)=>R(x,y,z-.076,x,y,z+.076,rad,m,24)
 const profile=new Map()
 function turner(x,y,z,a,m,n=12,s=1){
   let mesh=profile.get(a)
   if(!mesh){mesh=new T.LatheGeometry(a.map(([h,r])=>new T.Vector2(r,h)),n);profile.set(a,mesh)}
   add(mesh,m,M.makeScale(s,s,s).setPosition(x,y,z))
 }
 const trim=[[0,.705],[.32,.705],[.39,.671],[.47,.691],[.62,.581],[.716,.581],[.76,.512],[5.61,.421],[5.681,.481],[5.794,.437],[6.011,.519],[6.113,.681],[6.23,.681]]
 const plinth=trim.slice(0,7),cap=trim.slice(7)
 let flutes
 function fluteMesh(){
   const p=[],t=[]
   for(let j=0;j<=80;j++){
     const phi=2*pi*j/80,d=[0,.021,.031,.021][j%4]
     for(let [y,r] of [[.76,.512],[5.61,.421]])p.push((r-d)*sin(phi),y,(r-d)*cos(phi))
     if(j){const i=j*2;t.push(i-2,i,i-1,i-1,i,i+1)}
   }
   const q=new T.BufferGeometry()
   q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(t)
   return q
 }
 function pillar(x,z,scaled=1){
   B(x,.225,z,1.42,.45,1.42,edge)
   B(x,.075,z,1.58,.15,1.58,shadow)
   turner(x,.353,z,plinth,arch,18,scaled)
   turner(x,.353,z,cap,arch,18,scaled)
   add(flutes??=fluteMesh(),arch,M.makeScale(scaled,scaled,scaled).setPosition(x,.353,z))
   bar(x,z,1.043,1.165,.533,edge,16)
   bar(x,z,5.901,5.986,.438,edge,16)
   for(let s of S){
     detail(x,6.223,z+.606*s,1.107,.128,480,384,544,128)
     for(let t of S){
       R(x+t*.503,6.204,z+s*.543,x+t*.503,6.204,z+s*.674,.158,arch,8)
       R(x+t*.503,6.204,z+s*.667,x+t*.503,6.204,z+s*.69,.093,edge,8)
     }
   }
   B(x,6.474,z,1.42,.253,1.42,edge)
   B(x,6.282,z,1.119,.118,1.119,shadow)
   for(const s of S)for(const t of S)B(x+s*.51,6.194,z+t*.51,.211,.343,.211,edge,pi*.25)
   pool(x,z,2.92)
 }
 // Sweep a moulded arch section. Adjoining spandrels extend to the vault.
 function band(x,y,z,r,h,d,m,n=22,beg=0,end=pi){
   const pt=[],ix=[]
   for(let i=0;i<=n;i++){
     const a=beg+(end-beg)*i/n
     for(let [r1,b] of [[r,-d/2],[r,d/2],[r+h,d/2],[r+h,-d/2]]){
       pt.push(x+r1*cos(a),y+r1*sin(a),z+b)
     }
     if(i)for(let j=0;j<4;j++){
       let a=(i-1)*4+j,b=(i-1)*4+(j+1)%4
       ix.push(a,b,b+4,a,b+4,a+4)
     }
   }
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pt,3));q.setIndex(ix);add(q,m)
 }
 function archway(x,z,r,base,d,m,top=16.957){
   const s=new T.Shape()
   s.moveTo(-r,base);s.lineTo(-r,top);s.lineTo(r,top);s.lineTo(r,base)
   s.absarc(0,base,r,0,pi,false)
   add(new T.ExtrudeGeometry(s,{depth:d,curveSegments:13,bevelEnabled:false}),m,M.makeTranslation(x,0,z-d/2))
   band(x,base,z,r-.043,.189,d+.161,edge)
   band(x,base,z,r+.169,.132,d+.086,shadow)
   band(x,base,z,r+.302,.207,d+.233,arch)
   for(let t of S){
     B(x+t*(r+.26),base-.122,z,.668,.253,d+.386,edge)
     B(x+t*(r+.26),base-.326,z,.629,.142,d+.265,shadow)
   }
 }
 function dome(x){
   // Low saucer dome and circular lantern with radial glazing bars.
   const bowl=[[16.32,8.82],[16.468,8.82],[16.641,8.75],[16.78,8.48],[17.107,7.87],[17.481,6.34],[17.663,4.62],[17.73,3.6],[17.84,3.56]]
   turner(x,0,H,bowl,edge,56)
   const ring=[[16.003,8.73],[16.119,8.617],[16.181,8.718],[16.278,8.638],[16.38,8.596],[16.511,8.744],[16.576,8.761]]
   turner(x,0,H,ring,arch,56)
   turner(x,0,H,[[17.534,3.947],[17.453,3.61],[17.571,3.509],[17.574,3.36],[17.793,3.318]],arch,40)
   bar(x,H,17.698,17.77,3.41,sky,44)
   bar(x,H,17.464,17.727,.322,shadow)
   for(let i=0;i<24;i++){
      let a=2*pi*i/24
      R(x,17.612,H,x+3.481*cos(a),17.543,H+3.481*sin(a),.037,bronze,4)
   }
   turner(x,0,H,[[17.529,2.951],[17.614,2.951]],bronze,42)
   turner(x,0,H,[[17.5,1.533],[17.61,1.533]],bronze,42)
   B(x,18.091,H,17.8,.164,17.8,arch)
   for(let j=0;j<40;j++){
      let a=j*2*pi/40
      B(x+8.721*cos(a),16.013,H+8.721*sin(a),.255,.134,.438,edge,-a)
   }
 }
 const bal=[[0,.108],[.18,.071],[.345,.129],[.619,.049],[.734,.119],[.813,.116]]
 function rail(width,y,z){
   B(0,y+.955,z,width,.14,.455,edge)
   B(0,y+.865,z,width,.053,.397,shadow)
   B(0,y+.100,z,width,.20,.472,arch)
   B(0,y+.204,z,width,.046,.416,edge)
   // A continuous pierced stone screen. Cast vertical joints only every
   // four rosettes. Both sides stay visible to visitors on the balcony.
   const n=20,pitch=(width-.81)/n
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*pitch
     detail(x,y+.521,z,pitch+.001,.653,0,192,192,192)
     if(j&&j%4===0){
       B(x-pitch*.5,y+.538,z,.205,.673,.343,arch)
       B(x-pitch*.5,y+.785,z,.288,.114,.387,edge)
     }
   }
   for(let s of S)B(s*(width/2-.236),y+.54,z,.473,.929,.383,arch)
   for(let j=0;j<6;j++)detail((j-2.5)*width/6,y-.173,Math.sign(z)*1.089,width/6,.205,480,384,544,128)
 }
 const turnedUrn=[[0,.31],[.106,.331],[.165,.265],[.307,.169],[.473,.241],[.623,.371],[.749,.46],[.883,.462],[1.06,.378],[1.244,.304],[1.332,.341],[1.412,.464],[1.468,.443]]
 // Fine forsythia sprays with alpha-tested petals. Each mesh is two planes.
 // Keep the geometry stream at the same point on reload, including when
 // a staged build was cancelled after caching the finished blossom map.
 if(k.shared.huntPetals)for(let i=0;i<18*(2+10*(3+4*3));i++)r()
 const petals=k.shared.huntPetals||=(()=>{
   const a=k.tex(192,512,(g,w,h)=>{
     function line(x,y,u,v,r,color){
       g.strokeStyle=color;g.lineWidth=r
       g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
     }
     line(99,512,87,48,6,'#5d4528')
     for(let j=0;j<18;j++){
       let x=95-9*j/18,u=x+(j%2?1:-1)*(14+r()*57),y=474-j*21,v=y-24-r()*63
       line(x,y,u,v,2.5,'#6a532b')
       if(j<11)for(let k=0;k<7;k++){
         const t=(k+.45)/7,X=x+(u-x)*t,Y=y+(v-y)*t
         g.fillStyle=['#56653b','#97a455','#80902c','#667231'][k%4]
         g.beginPath();g.ellipse(X+(u>x?4:-4),Y+(k%2?6:-6),4,12,(u>x?1:-1)*(k%2?-1:1)*.73,0,pi*2);g.fill()
       }
       for(let i=0;i<10;i++){
         let p=r(),q=x+(u-x)*p+(r()-.5)*19,s=y+(v-y)*p+(r()-.5)*11
         for(let j=0;j<4;j++){
           g.beginPath();g.ellipse(q+5*cos(turn*j),s+5*sin(turn*j),3+r()*2,4+r()*3,j*turn,0,2*pi)
           g.fillStyle=['#fff7e6','#efc2b5','#f8e9d6','#f7e5ef','#ba826a','#f6e1d5'][Math.floor(r()*6)];g.fill()
         }
       }
     }
   })
   a.colorSpace=T.SRGBColorSpace
   const m=new T.MeshBasicMaterial({map:a,side:T.DoubleSide,alphaTest:.36})
   m.userData.noShadow=true;m.userData.metRoom=1;return m
 })()
 function flowers(x,y,z,s,center=false){
   if(center){
      const base=new T.CylinderGeometry(.537,.299,.726,8)
      add(base,stone,M.makeRotationY(pi/8).setPosition(x,y+.342,z))
      bar(x,z,y+.662,y+.738,.541,edge,16)
   }else turner(x,y,z,turnedUrn,edge,22,s)
   for(let i=0;i<63;i++){
     const a=i*2.399,q=(i+.3)/63
     let X=(center?1.934:1.52)*sqrt(q)*s,Z=1.46*s*(2.03-q*.99+r()*.37)
     const u=center?.689:1.39*s
     R(x,y+u,z,x+X*.48*cos(a),y+u+Z*.48,z+X*.48*sin(a),.009*s,bronze,3)
     G(x+.692*X*cos(a),y+u+Z*.692,z+.692*X*sin(a),turn-a,()=>{
       for(let j of [0,1])add(matPlane,petals,M.makeRotationFromEuler(new T.Euler(j?0:Math.atan2(X,Z),j*turn,j?Math.atan2(X,Z):0,'YXZ')).scale(v.set((center?.53:.385)*s,.714*hypot(X,Z),1)))
     })
   }
 }
 function niche(){
   // Pediment, recessed opening and blank circular plaque above each vase.
   B(0,2.639,.079,2.123,4.564,.123,shadow)
   B(0,2.811,.157,1.734,3.916,.071,bronze)
   B(0,.724,.316,1.965,.413,.694,edge)
   B(0,.478,.258,1.814,.233,.612,arch)
   const tympanum=new T.Shape()
   tympanum.moveTo(-1.174,4.996);tympanum.lineTo(1.174,4.996);tympanum.lineTo(0,5.439);tympanum.closePath()
   add(new T.ExtrudeGeometry(tympanum,{depth:.246,bevelEnabled:false}),shadow,M.makeTranslation(0,0,.075))
   disk(0,5.148,.334,.136,edge)
   for(let s of S){
     B(s*1.011,2.733,.297,.22,4.365,.408,edge)
     B(s*1.012,4.673,.332,.361,.325,.514,arch)
     B(s*.642,5.252,.303,1.478,.227,.544,edge,0,0,-s*.387)
     B(s*.646,5.397,.283,1.496,.058,.632,arch,0,0,-s*.387)
     B(s*1.021,4.429,.328,.31,.136,.478,shadow)
     B(s*1.021,4.472,.347,.362,.072,.526,edge)
     B(s*1.021,.982,.312,.347,.176,.521,arch)
     B(s*1.015,2.719,.514,.079,3.18,.041,arch)
     detail(s*1.013,4.664,.614,.304,.292,0,192,192,192)
   }
   B(0,4.924,.301,2.714,.269,.554,edge)
   detail(0,4.886,.593,2.634,.129,480,384,544,128)
   disk(0,6.712,.109,.914,shadow)
   disk(0,6.712,.237,.798,edge)
   disk(0,6.712,.287,.68,arch)
   flowers(0,.934,.572,.789)
 }
 function piers(x){
  for(let z of [P,Q]){
   B(x,8.57,z,3.306,17.14,3.292,stone)
   for(let [y,w,h,m] of [[.192,3.621,.384,shadow],[.493,3.523,.208,edge],[7.142,3.418,.21,arch],[8.065,3.368,.121,arch],[8.246,3.48,.126,edge],[8.489,3.555,.284,shadow],[8.721,3.714,.246,edge],[8.862,3.806,.069,arch]])B(x,y,z,w,h,w,m)
   for(let j=0;j<4;j++)G(x,0,z,j*turn,()=>detail(0,8.493,1.788,3.53,.255,480,384,544,128))
   pool(x,z,6.23)
   if(abs(x)<10)G(x,0,z+(z<H?1:-1)*1.646,z<H?0:pi,niche)
 }
 }
 function clerestory(x){
   for(let z of [P,Q])archway(x,z,7.257,8.816,2.974,stone)
   for(let z of [P,Q]){
     B(x,6.769,z,14.752,.477,1.71,stone)
     B(x,7.011,z,14.752,.231,1.951,edge)
     B(x,6.57,z,14.752,.148,1.785,shadow)
     G(x,0,z,0,()=>rail(14.499,V,z<H?.503:-.503))
     B(x,6.735,z,14.854,.159,2.072,arch)
     B(x,6.516,z,14.853,.112,2.173,edge)
   }
   if(x)pillar(x,P)
   for(let s of S)pillar(x+s*4.942,P)
   // The outer portals sit in deep recesses. The four east columns
   // frame the entry and the ends of the admissions counters.
   if(x)for(let s of S)pillar(x+s*4.877,Q)
   else for(let s of S)pillar(s*6.74,Q)
 }
 function crossing(){
 for(let x of bays)G(x,0,H,turn,()=>{
   archway(0,0,7.257,8.816,2.977,stone)
   if(abs(x)>20){
      pillar(-3.07,0);pillar(3.07,0)
      B(0,6.867,0,14.519,.599,1.77,arch)
      B(0,6.51,0,14.633,.182,1.925,edge)
      B(0,6.855,0,14.533,.182,2.122,arch)
      rail(14.539,V,x>0?-.43:.43)
   }
 })
 }
 // A shallow lit display is visible at each end of the north-south axis.
 // Keep the glass face behind the existing limit of the balcony path.
 function vitrine(s){
   G(s*30.728,0,H,-s*turn,()=>{
     B(0,7.603,.094,13.75,.799,.29,arch)
     B(0,7.981,.249,13.87,.126,.276,edge)
     B(0,10.43,.153,13.922,.216,.351,arch)
     B(0,10.23,.251,13.744,.112,.218,bronze)
     B(0,10.166,.276,13.592,.031,.164,glow)
     for(let i=0;i<8;i++){
       const x=(i-3.5)*1.622
       detail(x,9.093,.155,1.616,2.161,192+((i+(s===1?0:3))%8)*104,192,104,172)
     }
     for(let j=-4;j<=4;j++){
       B(j*1.622,9.083,.186,.046,2.16,.136,bronze)
       B(j*1.622,9.083,.267,.012,2.16,.029,gold)
     }
     for(let t of S){
       B(t*6.639,9.083,.17,.283,2.237,.3,shadow)
       B(t*6.833,9.083,.191,.124,2.228,.276,edge)
     }
     band(0,10.436,.144,5.57,.266,.231,edge)
     band(0,10.436,.125,5.42,.149,.154,shadow)
     add(new T.CircleGeometry(5.47,42,0,pi),bronze,M.makeTranslation(0,10.436,.079))
     B(0,10.593,.236,11.205,.069,.141,glow)
     for(let t of S){
       B(t*6.164,3.26,.152,3.72,6.52,.292,walnut)
       B(t*6.219,.318,.312,3.791,.628,.113,bronze)
       B(t*6.229,4.217,.324,.1,1.11,.114,bronze)
       O(t*6.229,4.175,.43,.361,.312,.202,glow)
       B(t*4.216,3.199,.21,.507,6.361,.399,edge)
       B(t*4.216,6.151,.225,.766,.368,.444,arch)
     }
   })
 }
 function entrance(){
 // Transverse galleries, balcony and inner face of Fifth Avenue windows.
 B(0,-.166,65.89,61.92,.332,36.99,floor)
 B(0,-.14,83.44,5.65,.28,1.89,floor)
 B(0,V-.28,77.908,61.91,.56,4.91,floor)
 B(0,V-.28,53.988,61.91,.56,8.378,floor)
 // Carve the center of the upper gallery over the stair flight.
 for(let s of S){
   B(17.284*s,V-.28,49.315,27.312,.56,1.14,floor)
   B(28.761*s,V-.28,66.79,4.342,.56,17.353,floor)
   if(s>0&&window.MetDendur){
     // The north pair opens into Gallery 100. Leave the balcony, the
     // adjacent bronze leaf and both statuary positions undisturbed.
     const L=64.314-32.643/2,R=64.314+32.643/2
     const a=68.794-1.376,b=68.794+1.376
     B(30.863,8.813,(L+a)/2,.259,17.626,a-L,stone)
     B(30.863,8.813,(R+b)/2,.259,17.626,R-b,stone)
     B(30.863,10.591,68.794,.259,14.07,b-a,stone)
   }else B(30.863*s,8.813,64.314,.259,17.626,32.643,stone)
   B(20.147*s,8.284,48.079,21.494,16.568,.41,stone)
   B(16.872*s,3.537,76.763,27.525,7.074,.374,stone)
   B(17.184*s,3.537,79.481,28.63,7.074,5.371,stone)
   B(3.175*s,3.583,80.124,.415,7.166,7.437,stone)
   B(1.934*s,3.614,83.489,2.271,7.228,.243,stone)
   for(let a of [-1,1]){
     B(s*1.927+a*.411,1.391,83.315,.746,2.711,.144,bronze)
     B(s*1.927+a*.411,1.696,83.224,.654,1.911,.119,iron)
     B(s*1.927+a*.411,1.191,83.133,.634,.073,.093,gold)
   }
   for(let j=0;j<7;j++)B(s*2.932,2.493,77.119+j*.915,.09,4.865,.072,edge)
   G(s*2.863,0,79.864,-s*turn,()=>{
     B(0,.398,-.006,6.36,.765,.097,shadow)
     B(0,.795,.012,6.371,.062,.092,edge)
     for(let i=-6;i<=6;i++)B(i*.489,.395,.052,.022,.744,.029,bronze)
     B(0,1.61,.043,3.42,.559,.094,bronze)
     B(0,1.61,.084,3.343,.471,.048,gold)
     placard(s>0?15:14,0,1.61,.12,3.291,.423)
     B(0,2.437,.051,3.31,.076,.102,bronze)
     B(0,2.397,.056,3.163,.021,.108,glow)
   })
   // Open bronze door leaves folded back into the vestibule.
   B(s*.839,1.376,83.559,.058,2.664,1.004,bronze)
   B(s*.772,1.727,83.559,.073,1.724,.811,iron)
   B(s*.734,1.049,83.59,.057,.062,.842,gold)
   for(let j=0;j<6;j++){
     const z=51.55+j*4.311
     for(let y of [0,V]){
       if(y&&j>=2||!y&&(j===2||j===5))continue
       if(s>0&&window.MetDendur&&j===4&&!y)continue
       B(s*30.638,y+2.85,z,.168,5.721,3.791,arch)
       B(s*30.492,y+2.139,z,.141,3.616,2.753,bronze)
       B(s*30.369,y+2.022,z,.153,3.359,2.521,iron)
       for(let t of S){
          B(s*30.275,y+2.135,z+t*.634,.052,3.111,1.147,walnut)
          B(s*30.237,y+2.521,z+t*.634,.043,1.971,.948,bronze)
          B(s*30.21,y+1.041,z+t*.634,.046,.596,.955,shadow)
          B(s*30.176,y+1.41,z+t*.634,.057,.051,1.129,gold)
       }
       B(s*30.179,y+3.954,z,.138,.215,3.19,edge)
       if(y===0&&j===3)placard(s>0?5:6,s*30.258,3.637,z,2.521,.341,-s*turn)
     }
   }
   for(let j=0;j<4;j++){
     const x=s*(12.679+j*4.847)
     for(const y of [0,V]){
       B(x,y+2.934,48.443,4.134,5.683,.539,arch)
       B(x,y+2.693,48.771,3.322,4.216,.19,shadow)
       B(x,y+2.583,48.891,3.148,4.014,.16,stone)
       artwork(x,y+2.731,49.056,1.916,2.251,j+(s>0?1:0))
     }
   }
 }
 }
 function balcony(){
 B(0,4.962,80.448,6.563,.391,6.46,stone)
 B(0,3.98,83.412,2.027,2.52,.38,bronze)
 for(let j=0;j<5;j++)B(0,4.744,77.681+j*1.212,2.041,.106,.174,glow)
 B(0,4.083,76.741,6.447,1.945,.421,arch)
 placard(7,0,3.543,77.018,3.712,.489)
 placard(7,0,3.542,76.473,3.612,.541,pi)
 B(0,12.576,79.16,61.702,10.723,.522,stone)
 G(0,0,52.824,turn,()=>{
   band(0,10.614,0,4.273,.189,61.66,edge,28)
   for(let i=-4;i<=4;i++)band(0,10.614,i*6.929,4.19,.121,.393,arch)
   for(let s of S){
     B(s*4.431,10.637,0,.425,.315,61.66,arch)
     B(s*4.517,10.312,0,.491,.21,61.66,shadow)
     B(s*4.347,10.776,0,.211,.084,61.655,edge)
     B(s*4.243,10.467,0,.138,.048,61.655,glow)
   }
 })
 B(0,16.627,79.549,61.691,.437,7.897,arch)
 for(let t of S)B(28.747*t,16.627,H,3.999,.438,18.101,arch)
 for(let x of axes){
   B(x,10.127,78.751,9.265,5.868,.469,shadow)
   B(x,10.641,78.396,8.703,5.344,.263,sky)
   disk(x,13.246,78.329,4.353,sky)
   band(x,13.246,78.175,4.336,.431,.688,arch)
   for(let i=-6;i<=6;i++){
     const r=i*.659,h=sqrt(max(0,4.325**2-r*r))
     B(x+r,10.606+h/2,78.185,i%2?.031:.091,5.352+h,.09,iron)
   }
   for(let i=-6;i<=5;i++){
     const r=i*.771,w=i>0?sqrt(4.35**2-r*r):4.35
     B(x,13.27+r,78.113,w*2,.054,.083,bronze)
   }
   for(let s of S)B(x+s*1.382,12.706,77.991,.419,9.616,.661,arch)
   B(x,13.12,77.703,9.272,.353,.442,arch)
   B(x,8.26,77.851,9.369,.47,.47,edge)
 }
 }
 function grandStair(){
 // Broad stair connecting through the west colonnade to the upper ambulatory.
 const a=3.201
 for(let i=0;i<40;i++){
   const z=start-(i+.5)*run-(i>=20?1.72:0),h=rise*(i+1)
   // The exposed cap rises above the two landings. Its underside buries
   // the structural step so there are no coincident tread surfaces.
   B(0,(h-.049)*.5,z,a*2,h-.049,run+.006,shadow)
   B(0,h-.028,z+.018,a*2+.067,.072,run+.056,edge)
   B(0,h-.077,z+run*.5+.008,a*2,.021,.024,bronze)
   B(0,h+.011,z+.144,a*2,.009,.018,gold)
 }
 B(0,V*.25,mid-.859,6.418,V*.5,1.744,floor)
 B(0,V-.315,29.067,20.759,.63,7.381,floor)
 B(0,8.171,25.411,21.781,16.342,.461,stone)
 B(0,15.617,36.901,21.767,.396,22.843,arch)
 B(0,14.687,47.915,20.84,3.938,1.24,stone)
 for(let s of S){
   B(s*10.296,3.582,36.985,.471,7.21,23.269,stone)
   for(let [a,b] of [[25.35,33.75],[36.795,42.434],[45.478,48.62]]){
      B(s*10.296,11.313,(a+b)*.5,.471,8.314,b-a,stone)
      B(s*9.973,V+.385,(a+b)*.5,.226,.749,b-a,shadow)
   }
   for(let z of openings)B(s*10.296,13.086,z,.47,4.767,3.056,arch)
   B(s*6.88,V-.298,40.774,6.829,.596,16.334,floor)
   B(s*6.929,3.492,48.573,6.937,6.984,.403,stone)
   B(s*3.443,3.609,40.716,.619,7.218,15.928,stone)
   B(s*3.563,V+.89,41.126,.516,.231,16.904,edge)
   B(s*3.563,V+.194,41.126,.589,.398,16.904,arch)
   for(let j=0;j<39;j++)turner(s*3.563,V+.27,32.971+j*.429,bal,arch,5,.714)
   for(let z of [32.792,40.622,48.565]){
      B(s*3.517,V+.578,z,.741,1.19,.751,arch)
      B(s*3.517,V+1.202,z,.805,.156,.819,edge)
   }
   for(let j=0;j<=8;j++){
     const z=end+j*(start-end)/8
     B(s*3.089,height(z)+.522,z,.051,.915,.053,bronze)
   }
   for(let [z,Z] of [[start,mid],[mid,mid-1.72],[mid-1.72,end]]){
     const h=height(z),y=height(Z)
     R(s*3.089,h+1.02,z,s*3.089,y+1.02,Z,.052,gold,9)
     R(s*3.112,h+.167,z,s*3.112,y+.167,Z,.125,edge,5)
     const rad=Math.atan2(y-h,z-Z),l=hypot(y-h,z-Z)
     for(let [dy,t,m] of [[.408,.197,shadow],[.521,.067,edge],[1.211,.162,arch],[1.345,.076,edge]]){
       const cut=Z===end?max(0,(dy-.582)*(z-Z)/(y-h)):0
       B(s*3.119,(y+h)*.5+dy-cut*Math.tan(rad)*.5,(z+Z+cut)*.5,.094,t,l-cut/cos(rad),m,0,rad)
     }
   }
   for(let j=0;j<3;j++){
     const x=s*(4.79+j*2.229)
     pillar(x,49.147)
   }
   B(s*6.901,3.239,48.864,5.837,5.920,.152,bronze)
   B(s*6.901,2.567,48.988,4.472,4.552,.19,iron)
   for(let t of S){
     B(s*6.901+t*1.043,2.022,49.121,1.972,3.804,.134,walnut)
     B(s*6.901+t*1.043,2.19,49.214,1.831,2.928,.089,bronze)
     B(s*6.901+t*1.043,1.134,49.313,1.815,.072,.157,gold)
   }
   B(s*6.907,4.559,49.907,4.427,.533,.169,iron)
   placard(s===1?2:8,s*6.9,4.558,50.011,3.746,.481)
   B(s*6.99,V+2.964,25.91,5.691,5.752,.541,arch)
   B(s*6.99,V+2.61,26.235,4.041,5.123,.313,shadow)
   B(s*6.99,V+2.536,26.45,3.632,4.854,.287,iron)
   for(let t of S){
      B(s*6.99+t*.867,V+2.146,26.613,1.667,3.819,.172,walnut)
      B(s*6.99+t*.867,V+2.283,26.734,1.382,2.687,.108,bronze)
      B(s*6.99+t*.867,V+1.121,26.809,1.528,.096,.109,gold)
      B(s*6.99+t*2.123,V+2.486,26.396,.291,4.753,.462,edge)
   }
   for(let j=0;j<5;j++){
      const z=28.754+j*4.339
      B(s*9.971,V+3.198,z,.282,6.396,.642,arch)
      B(s*9.941,V+.287,z,.417,.574,.854,edge)
      B(s*9.916,V+6.118,z,.482,.434,.984,edge)
      B(s*9.853,V+5.892,z,.305,.076,.861,gold)
   }
   B(s*9.857,V+6.582,36.86,.673,.417,22.399,edge)
   B(s*9.718,V+6.791,36.86,.221,.084,22.391,glow)

   B(s*6.99,V+4.476,26.642,3.621,.813,.222,bronze)
   placard(s>0?13:12,s*6.99,V+4.48,26.773,3.351,.467)
   statue(s*6.71,30.86,V,s)
 }
 G(0,0,49.389,0,()=>rail(7.464,V,0))
 B(0,V+3.212,25.819,7.82,6.443,.484,arch)
 }
 // The Grand Staircase is lined by a fluted colonnade, with a shallow
 // barrel vault lit from both cornices and a deep arch at the landing.
 function stairGallery(){
   const profile=[[0,.39],[.17,.39],[.218,.359],[.269,.383],[.38,.316],[.438,.316]]
   const shaft=flutes??=fluteMesh()
   for(let s of S){
     B(s*3.569,13.142,40.57,.854,.331,16.248,arch)
     B(s*3.551,13.393,40.57,1.026,.176,16.264,edge)
     B(s*3.522,13.547,40.57,1.165,.16,16.31,arch)
     B(s*3.086,13.646,40.57,.097,.044,16.142,glow)
     B(s*3.19,13.601,40.57,.054,.12,16.164,bronze)
     for(let j=0;j<5;j++){
       const z=32.956+j*3.777,x=s*3.552
       turner(x,8.141,z,profile,edge,18)
       add(shaft,arch,M.makeScale(.61,.771,.61).setPosition(x,7.987,z))
       bar(x,z,12.278,12.387,.301,edge,16)
       bar(x,z,12.386,12.691,.362,arch,16)
       B(x,12.843,z,.806,.297,.806,edge)
       for(let u of S)detail(x,12.827,z+.408*u,.8,.162,480,384,544,128)
     }
     for(let j=0;j<8;j++)detail(s*3.134,13.144,33.536+2.014*j,2.013,.269,480,384,544,128,turn)
     for(let [x,w] of [[3.265,.446],[3.686,.269]]){
       B(s*x,8.889,32.722,w,3.356,.79,arch)
       B(s*x,10.603,32.722,w+.1,.176,.92,edge)
     }
     B(s*3.39,10.41,32.713,.836,.178,.88,shadow)
     B(s*3.389,10.601,32.713,.826,.154,.989,arch)
     B(s*3.384,7.403,32.717,.804,.405,.984,edge)
   }
   archway(0,32.731,3.072,10.471,.812,arch,13.694)
   B(0,13.766,32.759,6.988,.17,1.11,edge)
   // Visible soffit, ribs and the small rear bay above the painting.
   const cap=new T.CylinderGeometry(1,1,1,32,1,true,0,pi)
   const orientation=new T.Matrix4().makeRotationZ(turn).multiply(new T.Matrix4().makeRotationX(turn))
   function shell(x,y,z,w,h,d,m){
     add(cap,m,M.copy(orientation).scale(v.set(h,d,w)).setPosition(x,y,z))
   }
   shell(0,13.554,37.011,3.819,1.729,22.645,edge)
   for(let z of [26.23,32.693,40.522,48.296])shell(0,13.541,z,3.751,1.601,.286,arch)
 }
 let collectionM
 // Brass leaf, gilded gesso and dark wood profiles vary by painting.
 function framed(id,x,y,z,a){
   const [number,l,t,W,H,w]=collection[id],h=w*H/W
   const trim=min(.181,.057+w*.055),metal=number%4===0?bronze:gold
   function tile(mat,x,y,z,w,h,u,t,U,V,W,H){
      for(let j=0;j<4;j++)uv.setXY(j,(u+(j%2?U-.86:.86))/W,1-(t+(j<2?.86:V-.86))/H)
      add(g,mat,M.makeScale(w,h,1).setPosition(x,y,z))
   }
   G(x,y,z,a,()=>{
     B(0,0,.025,w+trim*2.18,h+trim*2.18,.067,walnut)
     B(0,0,.074,w+trim*2,h+trim*2,.06,metal)
     B(0,0,.109,w+trim*1.56,h+trim*1.56,.033,bronze)
     B(0,0,.126,w+trim*1.34,h+trim*1.34,.023,metal)
     B(0,0,.141,w+trim*.524,h+trim*.524,.024,walnut)
     B(0,0,.156,w+.052,h+.052,.024,gold)
     tile(collectionM.frame,0,0,.177,w,h,l,t,W,H,1536,1536)
     for(const s of S){
        B(s*(w*.5+trim*.871),0,.151,trim*.236,h+trim*1.964,.139,metal)
        B(0,s*(h*.5+trim*.872),.149,w+trim*1.571,trim*.237,.149,metal)
        B(s*(w*.5+trim*.343),0,.155,.026,h+trim*.678,.039,edge)
        B(0,s*(h*.5+trim*.341),.155,w+trim*.67,.026,.039,edge)
        for(const v of S)O(s*(w*.5+trim*.878),v*(h*.5+trim*.882),.211,trim*.291,trim*.291,.052,gold)
     }
     const cx=w*.5+trim+.343,cy=V+1.249-y
     B(cx,cy,.023,.452,.118,.029,pale)
     tile(collectionM.caption,cx,cy,.047,.441,.098,(id%2)*512,Math.floor(id/2)*112,512,112,1024,896)
     if(w>1.2){
        B(0,h*.5+trim+.084,.334,w*.51,.038,.082,bronze)
        B(0,h*.5+trim+.066,.324,w*.49,.027,.062,glow)
        for(let s of S)R(w*.173*s,h*.5+trim+.153,0,w*.173*s,h*.5+trim+.103,.334,.012,bronze,5)
     }
   })
 }
 function gallery(s){
   const color=s>0?collectionM.slate:collectionM.claret,wood=collectionM.ink
   const cx=s*18.506,cz=37.011,top=V+5.904
   B(cx,V-.27,cz,16.397,.54,21.411,floor)
   B(cx,top+.144,cz,16.723,.267,21.621,pale)
   for(const t of S){
      B(cx,V+2.991,cz+t*10.477,16.546,6.047,.465,color)
      B(cx,V+2.957,cz+t*10.185,16.462,5.884,.143,color)
   }
   B(s*26.493,V+2.955,cz,.46,5.997,21.39,color)
   // Daylight well, louvres and laylight grid in the reconstructed ceiling.
   for(const t of S){
      B(cx+t*5.668,top-.227,cz,.708,.48,16.169,arch)
      B(cx,top-.23,cz+t*7.824,11.412,.459,.61,edge)
      B(cx+t*5.372,top-.479,cz,.113,.039,15.676,gold)
      B(cx,top-.467,cz+t*7.493,10.723,.047,.085,gold)
   }
   B(cx,top-.113,cz,10.94,.154,15.492,sky)
   for(let i=-4;i<=4;i++)B(cx+i*1.11,top-.247,cz,.057,.087,15.171,edge)
   for(let i=-6;i<=6;i++)B(cx,top-.249,cz+i*1.11,10.901,.102,.053,edge)
   for(let [y,h,d,m] of [[.137,.27,.104,wood],[.301,.082,.145,bronze],[4.883,.075,.104,edge],[5.157,.377,.204,arch],[5.396,.133,.302,pale],[5.601,.298,.482,edge],[5.798,.079,.863,arch]]){
      B(s*(26.261-d*.5),V+y,cz,d,h,20.351,m)
      for(let a of S)B(cx,V+y,cz+a*(10.111-d*.5),15.671,h,d,m)
   }
   for(let z of openings){
      B(s*10.384,V+4.687,z,.712,2.814,3.214,arch)
      B(s*10.391,V+3.377,z,.961,.282,3.743,edge)
      B(s*10.366,V+3.628,z,1.146,.129,3.873,pale)
      placard(4,s*10.001,V+4.038,z,2.931,.37,-s*turn)
      placard(7,s*10.772,V+4.038,z,2.931,.37,s*turn)
      for(const t of S){
         B(s*10.385,V+1.62,z+t*1.484,.883,3.245,.166,arch)
         B(s*10.371,V+.198,z+t*1.594,1.022,.396,.331,edge)
         B(s*10.379,V+3.021,z+t*1.537,1.034,.139,.335,edge)
         B(s*9.914,V+1.681,z+t*1.509,.058,3.088,.061,gold)
      }
   }
   // Painted rails on the walls beside the openings, with a continuous dado.
   for(let [a,b] of [[26.721,33.712],[36.836,42.39],[45.514,47.397]]){
      const z=(a+b)/2
      B(s*10.612,V+2.938,z,.109,5.883,b-a,color)
      B(s*10.718,V+.129,z,.154,.277,b-a,wood)
      B(s*10.704,V+.303,z,.136,.047,b-a,bronze)
   }
   for(let i=0;i<5;i++)for(let sign of S){
      const x=cx+sign*6.848,z=cz+(i-2)*4.026
      bar(x,z,top-.528,top-.136,.034,bronze,6)
      R(x,top-.427,z,x+sign*.166,top-.693,z,.092,bronze,9)
      R(x+sign*.166,top-.693,z,x+sign*.183,top-.717,z,.081,glow,9)
      pool(x+sign*.661,z,2.732,5.922,V+.027)
   }
   for(let Z of [31.838,41.73]){
      let x=s*19.136
      pool(x,Z,2.959,5.633,V+.031)
      B(x,V+.178,Z,.891,.273,3.488,wood)
      B(x,V+.302,Z,1.096,.128,3.778,walnut)
      B(x,V+.335,Z,1.112,.034,3.784,gold)
      for(let t=-1;t<=1;t++)B(x,V+.443,Z+t*1.246,1.16,.172,1.234,wood)
      for(let t of S)B(x+t*.44,V+.116,Z,.154,.207,3.664,bronze)
   }
   const art=s>0?[0,1,2,3,4,5,6,7]:[8,9,10,11,12,13,14]
   for(let j=0;j<3;j++)framed(art[j],s*26.237,V+1.694,cz+(j-1)*5.476,-s*turn)
   for(let i=0;i<4;i++)framed(art[3+i],s*(14.914+6.841*(i%2)),V+1.638,cz+(i<2?-10.092:10.092),i<2?0:pi)
   if(s===1)framed(7,10.681,V+1.62,39.613,turn)
   else framed(15,-10.681,V+1.846,39.547,-turn)
   G(s*10.692,V+1.738,30.21,s*turn,()=>{
      B(0,0,.031,2.874,1.475,.068,bronze)
      for(let j=0;j<4;j++)uv.setXY(j,j%2,(s>0?.5:0)+(j<2?.498:.002))
      add(g,collectionM.intro,M.makeScale(2.803,1.414,1).setPosition(0,0,.08))
   })
   for(let i=0;i<2;i++){
      const x=s*19.019,z=i?45.832:28.412
      G(x,V,z,i?pi:0,()=>{
         pool(0,0,2.657,2.361)
         B(0,.573,0,1.074,1.143,.912,wood)
         B(0,.096,0,1.183,.175,1.012,bronze)
         B(0,1.126,0,1.156,.091,1.015,edge)
         B(0,.861,.477,.524,.141,.071,edge)
         for(let j=0;j<3;j++)B(-.055,.905-.033*j,.518,.351-j*.049,.011,.014,wood)
         bar(0,0,1.151,1.283,.311,gold,18)
         const glaze=i?pale:bronze
         turner(0,1.279,0,[[0,.271],[.074,.271],[.115,.164],[.191,.187],[.388,.333],[.655,.338],[.763,.222],[.859,.119],[1.059,.102],[1.111,.168]],glaze,19)
         for(const [Y,r] of [[.067,.279],[.386,.342],[.657,.343],[1.089,.167]])bar(0,0,1.258+Y,1.306+Y,r,gold,18)
         for(let d of S){
           band(.294*d,1.986,0,.112,.031,.047,gold,14,d>0?-turn:turn,d>0?turn:turn*3)
           for(let j=-3;j<=3;j++){
             const a=j*.456
             G(0,0,0,a+(d>0?0:pi),()=>{
               B(0,1.792,.34,.074,.143,.016,i?collectionM.slate:gold,.031,.017,.764)
             })
           }
         }
         if(s>0){bar(0,0,2.391,2.441,.171,gold,12);O(0,2.494,0,.067,.078,.065,gold)}
      })
   }
 }
 function landing(){
  // Trace the canvas edge in source image units so gilt follows the
  // non-rectangular shoulders of the painting without a black surround.
  const w=3.267,h=5.588,s=new T.Shape()
  s.moveTo(2,104);s.bezierCurveTo(141,104,62,32,141,3)
  s.bezierCurveTo(160,18,208,18,225,3)
  s.bezierCurveTo(300,28,238,104,365,104)
  s.lineTo(365,622);s.lineTo(239,622)
  s.bezierCurveTo(223,609,156,609,133,622)
  s.lineTo(2,622);s.closePath()
  const shape=new T.ShapeGeometry(s,12),tex=shape.attributes.uv,p=shape.attributes.position
  for(let j=0;j<p.count;j++){
     const u=p.getX(j)/367,t=1-p.getY(j)/625
     p.setXYZ(j,u-.5,t-.5,0)
     tex.setXY(j,u,t)
  }
  const y=V+3.349
  for(let [a,b,z,mat] of [[.379,.438,26.089,bronze],[.326,.394,26.114,gold],
       [.217,.284,26.147,edge],[.177,.244,26.166,bronze],
       [.134,.19,26.194,gold],[.07,.095,26.214,walnut],[.045,.065,26.235,gold],[0,0,26.247,collectionM.triumph]]){
     add(shape,mat,M.makeScale(w+a,h+b,1).setPosition(0,y,z))
  }
  B(2.453,V+1.365,26.133,1.039,.225,.095,bronze)
  B(2.453,V+1.365,26.186,.991,.179,.029,walnut)
  detail(2.453,V+1.365,26.209,.966,.039,192,364,832,20)
  B(0,V-.279,49.44,7.451,.558,.79,floor)
 }

 function artwork(x,y,z,w,h,id){
   B(x,y,z,w+.447,h+.447,.147,bronze)
   B(x,y,z+.093,w+.306,h+.306,.133,gold)
   B(x,y,z+.17,w+.149,h+.149,.063,walnut)
   placard(16+id,x,y,z+.207,w,h)
   B(x,y+h/2+.425,z+.381,w*.591,.062,.133,glow)
 }
 // Draped figures inspired by classical stone carving. Original profiles.
 function statue(x,z,y,dir){
   G(x,y,z,-dir*.497,()=>{
     B(0,.346,0,1.109,.692,1.163,stone)
     B(0,.083,0,1.331,.166,1.359,shadow)
     B(0,.771,0,1.233,.158,1.257,edge)
     B(0,.426,.598,.351,.185,.034,bronze)
     pool(0,0,2.531,2.29)
     bar(0,0,.837,.946,.513,pale,16)
     for(let s of S){
       O(.155*s,1.004,.15,.128,.076,.221,pale)
       R(.146*s,1.031,.023,.129*s,1.79,-.029,.112,pale)
     }
     // Interrupted pleats carved into the mantle.
     const pt=[],idx=[]
     for(let [j,[h,d,a]] of [[.981,.347,.255],[1.164,.322,.238],[1.568,.31,.182],[1.834,.274,.166],[2.041,.224,.159],[2.274,.287,.194],[2.382,.305,.16],[2.463,.14,.116]].entries()){
       for(let i=0;i<40;i++){
         const f=i*pi/20,t=.028*sin(f*13+.621*j)
         pt.push((d+t)*sin(f)+.063*dir*sin(3.674*h),h+.021*sin(f*3),(a+t)*cos(f))
         if(!j)continue
         const l=40*j+i,r=40*j+((i+1)%40)
         idx.push(l-40,r-40,l,l,r-40,r)
       }
     }
     const cloak=new T.BufferGeometry()
     cloak.setAttribute('position',new T.Float32BufferAttribute(pt,3));cloak.setIndex(idx);add(cloak,pale)
     R(0,2.321,0,.018*dir,2.597,.016,.106,pale)
     for(let s of S){
       const a=s===dir
       O(.253*s,2.295,0,.111,.119,.131,pale)
       R(.254*s,2.286,0,.366*s,1.979,.089,.086,pale)
       const x=a?.054*s:.311*s,h=a?2.182:1.661,d=a?.219:.196
       R(.366*s,1.979,.089,x,h,d,.071,pale)
       O(x,h-.023,d,.051,.089,.052,pale)
       R(.261*s,2.404,.052,-.146*s,2.022,.166,.037,pale)
     }
     G(.02,2.625,.021,dir*.44,()=>{
       O(0,0,0,.148,.208,.151,pale)
       O(0,.076,-.052,.167,.179,.159,pale)
       O(0,-.037,.146,.026,.056,.037,pale)
       O(0,-.087,.119,.053,.012,.022,pale)
       for(let s of S){
         O(s*.057,.029,.129,.053,.018,.019,pale)
         O(s*.058,.007,.131,.036,.01,.015,arch)
         O(s*.144,-.019,0,.026,.045,.023,pale)
       }
       for(let i=0;i<13;i++)O(.124*cos(i*.49),.124+.021*sin(i*4.147),.141*sin(i*.49)-.037,.053,.066,.051,pale)
     })
   })
 }
 function sculpture(s){
    statue(s*14.2,61.44,0,s)
    G(s*17.8,0,52.03,0,()=>{
       B(0,.475,0,1.727,.95,1.641,stone)
       B(0,.923,0,1.973,.123,1.836,edge)
       pool(0,0,3.415)
       turner(0,.963,0,turnedUrn,bronze,24,1.622)
       bar(0,0,2.022,2.074,.755,gold,24)
       bar(0,0,3.245,3.284,.743,gold,24)
       for(let t of S)band(t*.68,2.346,0,.187,.059,.069,gold,13,t>0?-turn:turn,t>0?turn:turn*3)
    })
    G(s*23.78,0,65.86,-s*turn,()=>{
       B(0,.42,0,1.631,.84,1.684,stone)
       pool(0,0,3.013)
       B(0,.86,0,1.72,.14,1.732,bronze)
       B(0,1.067,0,1.618,.29,1.567,pale)
       O(0,1.531,.041,.486,.456,.555,arch)
       O(0,1.824,.212,.382,.437,.396,arch)
       O(0,1.706,.505,.259,.188,.217,edge)
       O(0,1.754,.662,.095,.057,.062,shadow)
       for(let j=-1;j<=1;j++)for(let i=0;i<8;i++){
         const t=i*.785
         O(.367*cos(t),1.803+.414*sin(t),.148*j+.067,.133,.155,.129,arch)
       }
       for(let t of S){
         O(t*.194,1.939,.51,.042,.021,.028,shadow)
         O(t*.311,1.269,.391,.173,.152,.381,arch)
       }
    })
 }
 function monitor(x,y,z,a,m){
   G(x,y,z,a,()=>{
     B(0,.012,0,.272,.024,.201,iron)
     B(0,.14,0,.073,.267,.064,iron)
     B(0,.279,0,.517,.324,.049,iron,0,-.142)
     B(0,.279,.029,.478,.286,.013,bronze,0,-.142)
     placard(m,0,.301,.066,.446,.082)
     B(0,.177,.058,.274,.017,.017,glow)
   })
 }
 function attendant(x,z,a){
   const m=k.frame?.().elements
   if(!m||!k.parent?.userData||k.parent===k.scene)return
   ;(k.parent.userData.diners??=[]).push([
       m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,
       Math.atan2(m[8],m[10])+a,m[13]+.012,0,false,.025,true,'desk'])
 }
 // Faceted travertine, folded maps and a tiered cut-stone flower plinth.
 // The interior of the desk is hollow. Staff stand behind the brochure lip.
 function information(){
   pool(0,H,8.24)
   G(0,0,H,0,()=>{
     B(0,.64,0,1.317,1.28,1.317,stone)
     B(0,1.274,0,1.427,.094,1.427,edge)
     B(0,1.477,0,.792,.337,.792,stone)
     for(let j=0;j<4;j++)G(0,0,0,turn*j,()=>detail(0,1.486,.409,.727,.213,0,384,480,128))
     flowers(0,1.646,0,.928,true)
     for(let [d,w,y,h,m] of [[2.519,.314,.095,.189,bronze],[2.618,.404,.514,.656,stone],
         [2.677,.431,.863,.051,arch],[2.714,.645,.918,.062,edge],[2.546,.471,1.02,.186,stone],
         [2.554,.56,1.134,.051,edge]]){
       const p=new T.Shape(),hole=new T.Path()
       for(let i=0;i<8;i++){
         const a=(i+.5)*pi/4,c=cos(a)/cos(pi/8),s=sin(a)/cos(pi/8)
         if(!i){p.moveTo(d*c,d*s);hole.moveTo((d-w)*c,-(d-w)*s)}
         else{p.lineTo(d*c,d*s);hole.lineTo((d-w)*c,-(d-w)*s)}
       }
       p.closePath();hole.closePath();p.holes.push(hole)
       add(new T.ExtrudeGeometry(p,{depth:h,bevelEnabled:false}),m,M.makeRotationX(turn).setPosition(0,y+h*.5,0))
     }
     for(let i=0;i<8;i++){
       G(0,0,0,i*pi/4,()=>{
         B(0,1.045,2.586,2.07,.223,.013,bronze,0,-.399)
         B(0,.966,2.652,2.148,.031,.023,gold)
         for(let j=0;j<13;j++){
           let cover=(i*7+j)%8
           if(i===0&&j>2&&j<9)cover=0
           if(i===4&&j<6)cover=2
           detail((j-6)*.155,1.055,2.608,.149,.218,cover*128,0,128,192,0,-.399)
         }
         B(.044,.769,2.023,1.786,.063,.359,walnut)
         if(i%2===0){
           monitor(-.365,.804,1.955,pi-.136,9)
           B(.179,.829,1.922,.302,.046,.19,edge)
           B(.476,.827,1.926,.177,.031,.21,bronze)
         }
         if(i===0||i===3||i===6)attendant(i===0?.597:.096,1.538,-.113)
       })
     }
   })
 }
 function ticketing(s){
   G(s*17.8,0,71.91,pi,()=>{
     pool(0,0,12.14,3.11)
     B(0,.516,0,10.315,1.032,1.257,walnut)
     B(0,.124,0,10.568,.225,1.452,bronze)
     B(0,1.056,0,10.572,.109,1.591,edge)
     for(let j=-3;j<=3;j++){
       monitor(j*1.466,1.128,.26,-.192,s>0?1:3)
       B(j*1.466,.603,.646,1.334,.574,.058,arch)
       B(j*1.466,.598,.689,1.189,.436,.047,walnut)
       B(j*1.466+.431,1.166,.583,.132,.086,.174,iron,0,-.292)
       B(j*1.466+.424,1.209,.592,.107,.022,.119,bronze,0,-.281)
       if(!(j%2))attendant(j*1.466,-1.094,.128)
     }
     for(let j of [-1,1]){
       B(j*3.11,4.712,0,3.704,.741,.17,iron)
       for(let t of S){
         bar(j*3.11+t*1.629,0,4.983,13.53,.017,iron,4)
         placard(s>0?1:3,j*3.11,4.714,t*.094,3.652,.681,t===1?0:pi)
       }
     }
   })
 }
 phases(k,...bays.map(x=>function entryPiers(){piers(x)}),
   ...axes.flatMap(x=>[function lantern(){dome(x)},function vault(){clerestory(x)}]),
   crossing,...S.map(s=>function illuminatedCases(){vitrine(s)}),entrance,balcony,grandStair,stairGallery,
   function exhibits(){exhibitMaterials(k,k.shared.greatHall,m=>{collectionM=m})},
   ...S.map(s=>function pictures(){gallery(s)}),landing,
   ...S.map(s=>function statuary(){sculpture(s)}),information,
   ...S.map(s=>function admissions(){ticketing(s)}))
}
window.MetHall={build,cut,walk,block}
})()
