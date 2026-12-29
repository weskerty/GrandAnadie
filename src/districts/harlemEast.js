// Park Avenue · Harlem–125th Street · La Marqueta. Survey and inferred details in research/harlemEast.md.
;(()=>{
const {sin,cos,abs,hypot,atan2,PI,round,floor,ceil,max,min}=Math,half=PI/2,tau=PI*2,S=[-1,1]
const X=-499.78645146,Z=-10546.90250509,A=.06274657314,C=cos(A),D=sin(A)
const spot=(x,z)=>[X+x*C+z*D,Z-x*D+z*C]
const cream=0xe3d8bd,white=0xffefca,sand=0xbaaa8c,bronze=0x725c3c,brass=0xbc944b,
 iron=0x293033,gun=0x394246,gold=0xe7b867,silver=0x969f9d,dark=0x1a2125,
 smoke=0x375062,rock=0x8e8982,granite=0x797571,ink=0x151b1e,sky=0x748e9b,jade=0x204839,
 red=0x9f221f,clay=0x815343,ochre=0xb18353,slate=0x465052,glass=0x3b5261,wood=0x8c5d3f,
 teal=0x214746,rust=0x753f34,green=0x516c62,orange=0xdc5023,yellow=0xffb720
const L=window.Landmarks||={},floorY=6.9,top=15.48,rail=14.27,market=8.05
const crossings=[-563.4,-482.6,-402.1,-322.9,-243.5,-164.5,-85.4,0,85.8,165.4,245.3,325.1,404.8,484.8,564.5,644.6,730.4,818.4,896.7,972.9,1053.6]
function maskFurniture(x,z,type){
 if(type!=='tree'&&type!=='lamp')return false
 x-=X;z-=Z
 const u=x*C-z*D,v=x*D+z*C
 return abs(u)<(v> -175&&v<135?11.45:8.74)&&v> -553&&v<1046
}
function steps(z){
 let t=-z-23
 if(t<=0)return floorY
 if(t>=18.3)return top
 const flight=min(2,floor(t/6.6))
 return floorY+8.58*(flight*17+min(17,ceil((t-6.6*flight)/.3)))/51
}
function walk(u,z,y){
 if(abs(u)>9.5||z< -157||z>107)return null
 const x=abs(u)
 if(abs(x-5.18)<1.06&&z<=-22.98&&z>=-41.33)return steps(z)
 if(y>12.9&&abs(x-5.7)<2.07)return top
 if(z< -14.57&&z>=-42&&x<9.3)return floorY+.03
 return null
}
const columns=[-147,-137,-127,-117,-107,-97,-87,-77,-67,-57,-47,-17,-7,3,13,23,33,43,53,63,73,83,93]
const seats=[-112,-92,-72,-52,-12,8,48,68,88]
function block(u,z,y){
 const x=abs(u),st=x-5.18
 if(x>9.6||z< -157||z>107)return false
 if(y>11.25&&y<top+3.95){
   if(z< -154.5||z>104.5||abs(x-5.7)>1.77)return true
   if(z< -22.91&&z> -41.4&&abs(abs(st)-1.05)<.19)return true
   if(z> -41.3&&z< -23&&abs(st)<1.05)return false
   if(y>top-.15){
     if(z> -23.15&&z< -22.73&&abs(st)<1.18)return true
     if(abs(x-5.46)<1.14&&abs(z-30)<1.33)return true
     if(abs(x-5.57)<.39&&columns.some(q=>abs(z-q)<.34))return true
     if(window.HarlemPlatform?.blocked(x,z))return true
     return abs(x-5.52)<.49&&seats.some(q=>abs(z-q)<1.38)
   }
 }
 if(z> -14.28||z< -75)return z>28&&z<45&&x<7
 if(z> -15.15)return x>1.22
 if(z<=-22.87)return abs(st)>.86||z< -41.5
 return x>8.58||x>7.39&&z< -17.22||x<3.61&&z< -22.34
}
function marketBlock(x,z){
 if(abs(x)>9||z<744||z>808.5)return false
 if(z>807.48)return abs(x)>.99
 if(z<758.7||abs(x)>3.13)return true
 return false
}
const station=[1798091,1090030],shops=[1054044,1054042,1054043,1054472,1081560,1054469],bazaar=[1090337,1088600,1088599]
L.harlemEast={label:'Harlem–125th Street',lon:-73.939036053489,lat:40.80506462411,north:29,w:40,depth:334,h:21,
 bins:station.map(String),ignoreBins:station,absoluteY:true,maskFurniture,maskTree:(x,z)=>maskFurniture(x,z,'tree'),walk,block,
 phased:true,phaseMid:true,
 prepareView(group,eye,site){window.MetroNorth?.stationView('harlemEast',eye,site)},
 build(k,b,lod=0){
   build(k,lod,0)
   if(!lod)window.MetroNorth?.warm(k)
 }}
L.mountMorrisBank={label:'Corn Exchange · Park Avenue',bins:shops.map(String),combine:true,north:29,absoluteY:true,h:50,
 phased:true,phaseMid:true,
 build(k,b,lod=0){build(k,lod,1)}}
L.marquetany={label:'La Marqueta',bins:bazaar.map(String),ignoreBins:[1090337],combine:true,north:29,absoluteY:true,h:19,
 phased:true,phaseMid:true,
 build(k,b,lod=0){build(k,lod,2)},
 init(k,b){
  const [a,d]=CityGeo.rotate(b.x-X,b.z-Z,-A)
  this.block=(x,z)=>marketBlock(x+a,z+d)
  this.walk=(x,z)=>z+d>758.6&&z+d<=808.1&&abs(x+a)<3.18?market+.034:null
 }}
for(let [name,lon,lat,depth,index] of [
 ['parkRailNorth',-73.93719013315952,40.80759171362767,487,3],
 ['parkRailSouth',-73.94135331917518,40.80189194192319,532,4],
 ['parkRailMarket',-73.94372785642022,40.79864048309471,475,5]
])L[name]={label:'Park Avenue Viaduct',bins:[],north:29,lon,lat,w:26,h:18,absoluteY:true,depth,build(k,b,lod=0){build(k,lod,index)}}
function materials(k,phase,texture,raster){
 const T=k.T,rand=k.rng(1728),tiles=new Map()
 const atlas=texture(2048,1024,c=>{
   const panels=[]
   const black='#191719',amber='#e6b667',bulb='#fff7cf'
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const txt=(s,x,y,w,pt,col,font='bold 1px Georgia')=>{
     c.font=font.replace('1px',pt+'px');c.fillStyle=col;c.fillText(s,x,y,w)
   }
   const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
   function tile(key,x,y,w,h,draw){
     tiles.set(key,[x,y,w,h])
     panels.push(()=>{
       c.save();c.translate(x,y)
       c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
     })
   }
   c.textAlign='center';c.textBaseline='middle'
   const snow='#f3efe1',obs='#162022',navy='#124468',red='#952b36',turf='#1e453f',orange='#d84720'
   tile('portal',0,0,1024,296,(w,h)=>{
     c.beginPath();c.ellipse(512,296,511,291,0,PI,tau);c.closePath();c.clip()
     fill(0,0,w,h,'#d4c6ae')
     for(let j=2;j<h;j+=18)for(let x=j%4?2:-19;x<w;x+=44)fill(x,j,42,16,rand()<.5?'#e5dfcf':'#e2dbc8')
     for(let [r,color] of [[0,'#712d2d'],[15,'#b17f5a'],[27,'#702e2c'],[33,'#ebe3cf']]){
       c.fillStyle=color;c.beginPath();c.ellipse(512,296,511-r,291-r,0,PI,tau);c.fill()
     }
     txt('REGIONAL  RAILROAD',512,133,689,41,turf)
     txt('HARLEM–125th STREET STATION',512,212,862,60,'#502424')
     fill(92,263,840,5,'#76412d')
   })
   const labels=[
    ['1897','#dec8ab','#612b27'],['Harlem–125th Street',obs,snow],['Track  3',obs,snow],['Track  1',obs,snow],['Track  2',obs,snow],['Track  4',obs,snow],
    ['Regional Rail',navy,snow],['E 125 ST','#14664e',snow],['PARK AVE','#14664e',snow],['Exit   ↓',red,snow],
    ['Tickets',navy,snow],['↑   Tracks  3  •  1',obs,snow],['↑   Tracks  2  •  4',obs,snow],
    ['Harlem–125th Street',navy,snow],['Customer Service',navy,snow],['L A   M A R Q U E T A',orange,snow],['LA  PLACITA','#1a6d73',snow],
    ['Cocotazo',orange,snow],['Maruka Café Galería','#067267',snow],['Black-Eyed Peas NYC','#9f3128',snow],['Yesi’s Bookstore','#965535',snow],
    ['e.terra  Kitchen','#144854',snow],['Mama T','#ca3254',snow],['Will Love Designs','#913947',snow],['Little Green Gourmets','#39783e',snow],
    ['CORN   EXCHANGE',obs,amber],['81   E. 125TH',obs,amber],['HARLEM   125',obs,snow],['F.D.N.Y.','#84261e',snow],['U P T O W N',obs,snow],
    ['125','#173e49',snow],['PARK  AVENUE  •  1590',turf,snow],['Coffee   &   Deli','#712c24',snow],['MARKET',red,snow],['125TH   STREET',navy,snow],['Grand Central',obs,amber],
    ['Stamford',obs,amber],['La Marqueta',orange,snow],['Café','#833721',snow],['EL  BARRIO','#176a65',snow]
   ]
   labels.forEach(([s,bg,fg],i)=>tile(i,512*(i%4),304+floor(i/4)*70,512,70,()=>{
     fill(0,0,512,70,bg)
     const rail=i>=1&&i<=5
     if(rail)fill(0,0,512,7,'#1384c6')
     txt(s,256,rail?40:37,472,rail?51:55,fg,[0,17,18,25,26,28,32,37,38].includes(i)?'bold 1px Georgia':'bold 1px Arial')
   }))
   tile('board',1024,0,512,296,()=>{
     fill(0,0,512,296,obs);fill(0,0,512,46,navy)
     txt('Regional Rail    •    Departures',256,25,486,27,snow,'bold 1px Arial')
     for(let i=0;i<6;i++){
       fill(11,55+i*39,8,28,['#149f55','#cc1716','#218bd5'][i%3])
       txt(['GRAND CENTRAL','STAMFORD','POUGHKEEPSIE','NORTH WHITE PLAINS','NEW HAVEN','GRAND CENTRAL'][i],213,69+i*39,304,21,amber,'bold 1px monospace')
       txt(String(8+i).padStart(2,'0')+':'+(18+i*3),62,69+i*39,65,19,amber,'bold 1px monospace')
       txt('TRACK   '+[3,4,2,1,4,3][i],443,69+i*39,99,21,snow,'bold 1px monospace')
     }
   })
   tile('shutter',1536,0,256,296,()=>{
     fill(0,0,256,296,'#606563')
     for(let i=0;i<296;i+=7){fill(0,i,256,1,'#90948d');fill(0,i+5,256,1,'#3a3a36')}
   })
   tile('machine',1792,0,256,296,()=>{
     fill(0,0,256,296,'#8c918e');fill(0,0,256,67,'#1e54a1');txt('Tickets',128,34,201,43,snow,'bold 1px Arial')
     fill(25,86,129,91,'#242729');fill(29,91,121,81,'#7db3dd');fill(39,106,99,14,'#285e9c')
     fill(168,89,63,108,'#303330');fill(173,99,53,9,'#73ae62');fill(27,219,201,41,'#2a3235')
     for(let j=0;j<3;j++)for(let i=0;i<4;i++)fill(175+i*13,140+j*14,10,10,'#94918c')
   })
   let next=0
   phase(function stationPanel(){
     const end=Math.min(panels.length,next+4)
     for(;next<end;next++)panels[next]()
     raster(c)
     if(next<panels.length)phase(stationPanel)
   })
 })
 const art=new T.MeshBasicMaterial({map:atlas,toneMapped:false,alphaTest:.45})
 art.userData.noShadow=true
 return {art,tiles}
}
function build(k,lod,index){
 const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,fine=near&&!k.eco,far=lod===2
 if(!far&&index<=2&&!k.shared.harlemEastSigns)return k.sharedSheets('harlemEastSigns',materials,()=>build(k,lod,index))
 const m=far||index>2?null:k.shared.harlemEastSigns
 const grade=(x,z)=>k.height?.(...spot(x,z))||0
 const occupied=index<=2&&!far
 const stone=occupied&&k.finish('ashlar'),pale=occupied&&k.finish('limestone'),yellow=occupied&&k.finish('yellowbrick')
 const brick=index===1&&!far&&k.finish('brownbrick'),redbrick=index===1&&!far&&k.finish('redbrick')
 const buff=index===1&&!far&&k.finish('buffbrick'),pane=occupied&&k.finish('shopglass')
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
     for(let n=0;n<4;n++)uv.setXY(n,(l+1.32+(w-2.64)*uv.getX(n))/2048,1-(t+1.32+(h-2.64)*(1-uv.getY(n)))/1024)
     memo.set(i,g)
   }
   k.add(g,m.art,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
 }
 const col=(x,z,y,Y,r,c,n=7)=>R(x,y,z,x,Y,z,r,c,n)
 const edge=([a,b],[u,v],fn)=>G((a+u)/2,0,(b+v)/2,atan2(b-v,u-a),()=>fn(hypot(a-u,b-v)))
 const geom=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(12),3),uv=new T.BufferAttribute(new Float32Array(8),2)
 geom.setAttribute('position',points);geom.setAttribute('uv',uv);geom.setIndex([0,1,2,0,2,3])
 function face(a,b,c,d,material){
   points.array.set([...a,...b,...c,...d])
   const w=hypot(a[0]-b[0],a[2]-b[2]),h=c[1]-b[1]
   uv.array.set([0,0,w,0,w,h,0,h])
   geom.computeVertexNormals()
   k.add(geom,material)
 }
 function arch(x,y,z,w,h,t,c,n=12){
   const pt=(j,d)=>[x+(w+d)*cos(PI*j/n),y+(h+d)*sin(PI*j/n),z]
   for(let i=0;i<n;i++)face(pt(i,0),pt(i,t),pt(i+1,t),pt(i+1,0),i%2||c===rust||c===sand?c:cream)
 }
 const rand=k.rng(12543),lit=k.shared.parkStationTube||=new T.MeshStandardMaterial({color:0xffedc2})
 lit.emissive?.set(0xffce87);lit.emissiveIntensity=.89
 const glint=(x,y,z,w,h,col=0xabb6ba,a=0)=>P(x,y,z,w,h,col,a)
 const xBeam=(x,y,z,u,v,w,h,c)=>B((x+u)/2,(y+v)/2,z,hypot(u-x,v-y),h,w,c,0,0,atan2(v-y,u-x))
 const zBeam=(x,y,z,u,v,w,h,c)=>B(x,(y+u)/2,(z+v)/2,w,h,hypot(v-z,u-y),c,0,atan2(y-u,v-z))
 G(X,0,Z,A,()=>{
   if(index===0){
      k.phases(function stationViaduct(){viaduct(-164.5,165.4)},
        hall,platforms,function localTrains(){if(!far)trains(k,lod)},
        function platformDetails(){if(near)window.HarlemPlatform?.build(k,columns)})
   }
   if(index===1)blocks()
   if(index===2)marqueta()
   if(index===3)viaduct(-563.4,-164.5)
   if(index===4)viaduct(165.4,644.6)
   if(index===5)viaduct(644.6,1053.6)
 })
 function viaduct(start,end){
   const station=index===0
   const span=z=>8.41+3.12*max(0,min(1,1-((z<0?-z-164.5:z-165.4)/154)))
   const segments=[start,...crossings.filter(z=>z>start&&z<end),end]
   const ribs=[],tint=index===4?0x737d7a:0x465753
   for(let j=1;j<segments.length;j++){
     const p=segments[j-1],q=segments[j],n=round((q-p)/13.2),a=p+(p===0||p===730.4?14:9.42),d=q-(q===0||q===730.4?14:9.42)
     for(let i=0;i<n;i++){
       const z=a+i*(d-a)/(n-1)
       if(station&&z> -76&&z< -12)continue
       ribs.push(z)
     }
   }
   if(!far)for(let z of ribs){
     let w=span(z)
     B(0,13.205,z,2*w-.5,.56,.54,tint)
     if(near)B(0,12.902,z,2*w-.49,.07,.65,gun)
     for(let s of S){
       const x=s*min(w-.87,7.91),f=grade(x,z)-.28
       B(x,(f+12.96)/2,z,.47,12.96-f,.45,tint)
       if(near){
         B(x,f+.403,z,.88,.82,.8,granite)
         B(x,f+.85,z,.72,.154,.76,gun)
         B(x,12.745,z,.88,.34,.77,gun)
         for(let t of S){
           B(x+t*.247,(f+12.85)/2,z,.065,12.85-f,.61,tint)
           if(t===1)xBeam(x,11.53,z,x-1.62*s,13,.24,.22,green)
           if(fine)B(x+t*.24,11.99,z,.067,.286,.79,gun)
         }
         if(fine)for(let y=f+1.04;y<12.72;y+=.31)P(x+.29*s,y,z,.078,.067,0x83948a,s*half)
       }
     }
   }
   for(let j=1;j<segments.length;j++){
     const a=segments[j-1],d=segments[j],c=(a+d)*.5,w=span(c)
     if(!station||c< -85||c>0){
       const width=min(span(a),span(d))*2-.67
       B(0,13.51,c,width,.65,d-a,tint)
       if(span(a)!==span(d))for(let s of S)G(0,0,c,s<0?PI:0,()=>{
         const r=s<0?span(d):span(a),t=s<0?span(a):span(d),l=d-a
         face([width/2,13.83,l/2],[t-.16,13.83,l/2],[r-.16,13.83,-l/2],[width/2,13.83,-l/2],tint)
       })
     }
     else{
       for(let x of [-1,0,1]){
         const u=x*8.86,ww=x?4.53:7.98
         B(u,13.51,c,ww,.65,d-a,tint)
       }
       for(let s of S)for(let [l,r] of [[a,-41.44],[-22.8,d]])B(5.294*s,13.51,(l+r)/2,2.615,.65,r-l,tint)
     }
     for(let s of S){
       const dx=s*(span(d)-span(a)),ang=atan2(dx,d-a),len=hypot(dx,d-a)
       G(s*(span(d)+span(a))/2,0,c,ang,()=>{
         B(-s*.265,13.49,0,.52,1.207,len-.017,tint)
         if(far)return
         B(-s*.248,14.11,0,.63,.099,len-.044,rock)
         B(-s*.249,12.92,0,.616,.09,len-.042,gun)
         B(-s*1.94,13.9,0,2.97,.162,len+.011,0x58534b)
         for(let phase of S){
           B(-s*1.94+phase*.718,14.16,0,.079,.22,len,0x97979a)
           if(near)B(-s*1.94+phase*.718,14.254,0,.092,.038,len,0xbec1be)
         }
         if(!near)return
         for(let t of [14.42,14.96])B(-s*.26,t,0,.049,.048,len,silver)
         for(let u=-len/2;u<len/2-.11;u+=2.15){
           B(-s*.26,14.554,u,.046,.991,.05,granite)
           B(.011*s,13.53,u,.128,1.12,.072,gun)
           if(fine&&station){
             for(let y of [13.04,14.008])for(let v=0;v<2;v+=.341)P(.012*s,y,u+v,.046,.056,0x758079,s*half)
           }
         }
       })
       if(!far){
         B(2*s,13.91,c,3.69,.142,d-a,0x625953)
         for(let t of S)B(2*s+t*.718,14.16,c,.08,.22,d-a,silver)
         if(near){
           B(2*s,13.11,c,.31,.55,d-a-.019,gun)
           B(.59*s,14.19,c,.13,.23,d-a,0x6a5d4c)
           B(.59*s,14.34,c,.27,.067,d-a,0x8a8781)
           if(!station||c< -85||c>0)B(5.23*s,13.05,c,.274,.46,d-a-.021,gun)
         }
       }
     }
     if(far)for(let t of [-1,1])B(t*7.26,10,c,.73,6,.77,tint)
     if(near){
       const n=round((d-a)/(fine?.645:1.29))
       for(let i=0;i<n;i++){
         const z=a+(i+.5)*(d-a)/n
         for(let s of S){
           P(s*2,14.027,z,2.588,.218,i%4===0?0x847b70:0x776f61,0,-half)
           P(s*(span(z)-1.94),14.016,z,2.62,.236,i%3?0x716862:0x564e48,0,-half)
         }
       }
       if(!station||c< -85||c>0)for(let s of S){
         xBeam(0,12.85,c,s*6.7,12.85,.197,.15,slate)
         for(let u=a;u<d-.5;u+=3.58)B(s*(w*.5),13.077,u,w-.64,.263,.124,tint)
       }
     }
   }
   if(!station)return
   if(near)for(let z of [-12.8,11.17]){
     for(let s of S){
       const x=s*8.77
       B(x,10.321,z,.312,6.828,.437,teal)
       B(x,6.984,z,.728,.666,.891,rock)
       B(x,10.109,z,.43,5.812,.128,teal)
       xBeam(x,11.372,z,x-s*2.12,12.945,.172,.191,green)
       for(let t of S)B(x,10.143,z+t*.22,.475,5.907,.065,slate)
       B(x,12.796,z,.764,.317,.727,teal)
       if(fine)for(let y=7.57;y<12.79;y+=.22)for(let t of S)P(x+t*.14,y,z+.26,.056,.049,0x839391)
       if(z<0){
         B(x,10.766,z+.337,1.786,.367,.106,gun)
         image(8,x,10.766,z+.402,1.737,.325)
         B(x+s*.326,10.277,z,.074,.389,2.639,gun)
         image(7,x+s*.375,10.281,z,2.49,.346,s*half)
       }
       B(x,12.832,z,.602,.45,.49,gun)
     }
     B(0,13.076,z,22.767,.49,.481,green)
     B(0,12.838,z,22.973,.081,.592,gun)
   }
   for(let s of S){
     G(11.537*s,13.47,0,s*half,()=>{
       B(0,0,0,14.45,1.28,.113,ink)
       image(13,0,.081,.061,12.03,.962)
       B(0,-.486,.077,14.36,.096,.074,0x2663a0)
     })
     B(0,13.172,14*s,22.17,1.04,.61,tint)
   }
 }
 function hall(){
   G(0,floorY,-14.6,0,()=>{
     B(0,2.23,-43.6,18.41,5.21,33.05,sand)
     B(0,5.767,-43.4,18.8,2.08,33.41,tint())
     B(0,2.34,51.1,14.15,5.02,16.85,tint())
     B(0,-.171,-13.62,18.62,.401,27.28,far?sand:stone)
     if(far){B(0,2.53,-13.62,18.68,5.13,27.22,sand);return}
     for(let s of S){
       B(s*9.02,2.698,-13.47,.43,6.18,27.13,pale)
       B(s*5.6,2.742,-.284,7.24,5.48,.57,pale)
       B(s*5.78,.278,.01,6.92,.63,.124,stone)
       B(s*5.78,.623,.056,6.99,.1,.21,rust)
       B(s*2.135,1.42,.066,.415,2.84,.34,cream)
       B(s*2.135,2.821,.135,.583,.247,.402,sand)
       B(s*2.135,.209,.138,.563,.36,.392,sand)
       if(fine)for(let y=.817;y<5.1;y+=.186){
         const width=y>4.742?8.7:6.39
         P(s*(9.01-width/2),y,.009,width,.006,0x867b6b)
         for(let x=9.21-width+(round(y/.186)%2)*.241;x<=8.98;x+=.482)P(s*x,y+.093,.009,.006,.174,0xa99f8a)
       }
       if(fine)for(let i=-2;i<=2;i++)B(s*2.135+.066*i,1.527,.246,.033,2.284,.023,rock)
       B(s*1.796,1.38,-.13,.245,2.76,.28,jade)
       B(s*1.58,1.365,-.107,.25,2.67,.193,jade)
       B(s*1.566,1.65,.002,.17,1.58,.048,smoke)
       B(s*1.468,1.36,-.729,.121,2.663,1.31,jade)
       B(s*1.395,1.643,-.729,.034,1.669,1.049,pane)
       if(near){
         B(s*1.381,.316,-.729,.076,.437,1.233,bronze)
         B(s*1.36,1.114,-.738,.121,.073,.974,brass)
       }
       for(let x of [3.932,6.23]){
         B(s*x,1.847,.029,1.858,2.216,.098,rust)
         B(s*x,1.847,.093,1.683,2.008,.076,jade)
         B(s*x,1.847,.141,1.477,1.81,.021,pane)
         B(s*x,.801,.14,2.01,.13,.369,sand)
         if(near){
           for(let i=-1;i<=1;i++)B(s*x+.362*i,1.847,.181,.049,1.826,.077,jade)
           for(let v of [1.632,2.314])B(s*x,v,.182,1.512,.043,.077,jade)
           B(s*x,2.929,.13,2.021,.159,.283,cream)
         }
       }
       G(9.254*s,0,-28.75,s*half,()=>{
         B(0,2.747,-.239,54.9,5.693,.458,pale)
         B(0,.462,.023,55.12,.961,.16,granite)
         B(0,4.17,.043,55.12,.21,.22,rust)
         const n=near?14:7
         for(let j=0;j<n;j++){
           const a=(j+.5- n/2)*54/n
           B(a,2.359,.048,2.71,2.29,.135,jade)
           B(a,2.359,.145,2.39,1.99,.072,glass)
           if(!near)continue
           for(let t of [-1,0,1])B(a+t*.597,2.35,.219,.051,2.1,.086,jade)
           B(a,2.65,.214,2.46,.066,.12,jade)
           B(a-1.9,2.6,.01,.53,5.31,.569,sand)
           B(a,1.21,.185,2.87,.148,.286,stone)
         }
         image(6,20.37,4.782,.087,7.13,.831)
       })
     }
     B(0,4.166,-.233,4.039,2.825,.456,pale)
     B(0,5.259,.063,18.77,.296,.344,rust)
     B(0,5.491,.045,18.99,.217,.411,cream)
     B(0,2.707,.008,3.876,.195,.316,jade)
     B(0,2.897,.108,3.911,.144,.226,rust)
     image('portal',0,3.575,.073,4.241,1.259)
     arch(0,2.957,.187,2.068,1.197,.067,rust,30)
     arch(0,2.957,.171,2.142,1.264,.102,sand,30)
     arch(0,2.957,.164,2.251,1.37,.058,rust,30)
     B(0,4.466,.209,.69,.402,.166,sand)
     image(0,0,4.467,.296,.631,.301)
     for(let s of S)for(let y of [3.44,4.992])B(s*5.793,y,.036,6.983,.089,.128,rust)
     for(let s of S){
       B(s*8.16,3.136,.435,.41,6.496,.492,teal)
       B(s*8.16,.336,.435,.87,.814,.799,granite)
       B(s*8.16,5.938,.435,.764,.571,.771,gun)
       B(s*8.16,3.136,.735,.562,6.284,.086,teal)
       if(fine)for(let t of S)for(let v=1;v<5.9;v+=.33)P(s*8.16+t*.19,v,.782,.049,.048,granite)
     }
     if(!near)return
     B(0,5.68,1.421,16.433,.276,2.726,teal)
     B(0,5.633,2.759,16.703,.476,.282,gun)
     B(0,5.548,2.901,16.669,.089,.066,cream)
     for(let i=-2;i<=2;i++){
       B(i*3.179,5.493,1.625,1.602,.09,.245,bronze)
       B(i*3.179,5.426,1.625,1.521,.061,.185,lit)
     }
     B(0,5.186,-4.054,17.62,.41,7.863,cream)
     B(0,4.821,-8.429,7.745,1.638,1.947,pale)
     B(0,2.03,-8.644,7.593,4.12,.871,pale)
     B(0,3.621,-8.16,7.348,.487,.18,jade)
     image(14,0,3.612,-8.063,4.21,.393)
     B(0,1.947,-8.103,6.72,1.733,.133,jade)
     B(0,1.942,-8.019,6.56,1.55,.064,pane)
     B(0,1.103,-7.963,6.98,.097,.594,wood)
     B(0,.525,-8.011,6.97,1.018,.228,jade)
     for(let a of [-2,-1,0,1,2]){
       B(1.32*a+.641,1.951,-7.933,.069,1.608,.12,brass)
       B(1.32*a,1.356,-7.923,.282,.279,.131,dark)
       B(1.32*a,1.659,-7.916,.179,.177,.071,silver)
       if(fine)for(let n=-2;n<=2;n++)B(1.32*a,1.659+.026*n,-7.875,.137,.012,.015,gun)
       B(1.32*a,2.4,-7.964,.713,.267,.057,teal)
       image(10,1.32*a,2.408,-7.927,.68,.198)
       B(1.32*a,1.44,-7.82,.423,.053,.36,bronze)
       if(fine)for(let t of S){
         B(1.32*a+.39*t,1.437,-7.956,.221,.286,.012,cream)
         for(let u=0;u<5;u++)P(1.32*a+.39*t,1.511-u*.039,-7.948,.164,.015,gun)
       }
     }
     B(0,3.712,-4.777,3.81,1.369,.165,ink)
     image('board',0,3.714,-4.686,3.68,1.259)
     for(let s of S){
       B(s*1.65,4.673,-4.777,.044,.642,.076,gun)
       B(s*5.175,3.247,-7.85,2.688,.536,.188,ink)
       image(s<0?11:12,s*5.175,3.247,-7.744,2.542,.481)
       B(s*5.78,4.123,-3.465,.031,1.72,.047,gun)
       B(s*5.78,3.292,-3.465,1.958,.43,.136,ink)
       image(9,s*5.78,3.29,-3.536,1.843,.35,PI)
       for(let q=0;q<3;q++)G(s*7.987,0,-3.68-1.193*q,-s*half,()=>{
         B(0,1.119,0,1.112,2.199,.697,slate)
         B(0,.626,.348,1.09,1.218,.281,granite)
         image('machine',0,1.423,.497,1.023,1.449)
       })
       B(s*7.77,2.654,-4.992,3.798,.411,.161,0x21426d,s*half)
       image(10,s*7.673,2.654,-4.992,2.515,.364,-s*half)
       for(let i=0;i<4;i++){
         B(s*4.1,4.926,-1.401-1.939*i,6.615,.064,.257,wood)
         B(s*4.1,4.884,-1.401-1.939*i,6.335,.052,.157,lit)
       }
       for(let x of [2.78,7.53])B(s*x,2.56,-7.904,.434,5.268,.452,stone)
       B(s*7.711,2.4,-17.788,2.157,4.943,19.318,pale)
       B(s*7.711,5.467,-17.788,2.157,1.313,19.318,tint())
       for(let x of [4.093,6.273]){
         B(s*x,3.15,-15.77,.143,6.246,14.278,stone)
         B(s*x,7.154,-17.557,.164,2.64,17.952,jade)
         B(s*x,8.822,-17.557,.122,.656,17.952,silver)
       }
       for(let i=0;i<3;i++){
         const h=i*2.86,d=-8.4-i*6.6
         for(let j=0;j<17;j++){
           const y=h+(j+1)*2.86/17
           B(s*5.18,y-.092,d-.15-j*.3,2.124,.183,.302,stone)
           B(s*5.18,y-.031,d-.027-j*.3,2.126,.073,.058,j<1||j>15?yellow:gun)
         }
         if(i<2)B(s*5.18,h+2.753,d-5.85,2.12,.214,1.502,stone)
         for(let t of S){
           const x=s*5.18+1.004*t
           zBeam(x,h+.92,d,h+3.78,d-5.1,.061,.076,brass)
           if(i<2)B(x,h+3.78,d-5.85,.065,.072,1.5,brass)
           for(let v of [0,2.55,5.09])B(x,h+.454+v*2.86/5.1,d-v,.046,.871,.08,gun)
         }
       }
     }
   })
   function tint(){return 0x4a594f}
 }
 function platforms(){
   const detail=near&&window.HarlemPlatform
   const concrete=detail?detail.deck(k):stone
   for(let s of S){
     const x=5.7*s
     if(!near)B(x,15.201,-25,3.782,.555,260,granite)
     else{
       const slab=(l,r,a,d)=>B((l+r)*.5*s,15.195,(a+d)/2,r-l,.57,d-a,concrete)
       slab(3.815,7.585,-155,-41.3);slab(3.815,7.585,-23,105)
       slab(3.815,4.124,-41.3,-23);slab(6.25,7.585,-41.3,-23)
       for(let t of S){
         const E=x+t*1.714
         if(detail)B(x+t*1.632,15.487,-25,.499,.033,259.981,concrete)
         else B(E,15.497,-25,.334,.041,260,yellow)
         B(E,15.217,-25,.351,.118,260,gun)
         if(!detail&&t===1)for(let z=-154;z<104;z+=2.34)if(z< -42||z> -23)P(x,15.486,z,3.49,.028,0x6e706d,0,-half)
         for(let [a,d] of [[-155,-41.3],[-23,105]])B(x+t*1.372,14.443,(a+d)/2,.157,.981,d-a,slate)
       }
       B(s*5.18,15.619,-22.926,2.356,1.876,.166,jade)
       B(s*5.18,16.616,-22.926,2.317,.202,.201,silver)
       for(let v of [-155,105]){
         B(x,16.556,v,3.69,.053,.058,gun)
         for(let i=-6;i<=6;i++)B(x+i*.29,15.985,v,.045,1.07,.044,gun)
       }
     }
     if(!detail)for(let t of S){
       B(x+t*.995,18.894,-26,2.023,.136,202,0x617874,0,0,t*.116)
       if(!far){
         B(x+t*1.994,19.007,-26,.093,.23,202,cream)
         B(x+t*.961,18.741,-26,.093,.184,202,jade)
         B(x+t*1.121,18.684,-26,.098,.071,202,lit)
       }
     }
     if(!detail)B(x,18.619,-26,.397,.296,202,jade)
     if(far)continue
     if(!detail)for(let z of columns){
       if(z< -127||z>74){
         B(x,17.679,z,.098,4.382,.157,silver)
         B(x,19.843,z,1.442,.108,.183,slate)
         for(let t of S)B(x+t*.49,19.739,z,.369,.081,.169,lit)
         continue
       }
       B(s*5.57,17.038,z,.186,3.372,.221,jade)
       if(!near)continue
       B(s*5.57,15.673,z,.32,.44,.344,teal)
       B(s*5.57,18.324,z,.446,.143,.366,teal)
       for(let t of S){
          xBeam(x,18.536,z,x+t*1.945,18.88,.148,.21,jade)
          xBeam(s*5.57,17.892,z,x+t*1.31,18.709,.094,.129,green)
          if((z+17)%20===0){
            B(x+t*1.674,18.321,z,.08,.637,4.377,ink)
            image(1,x+t*1.721,18.331,z,4.289,.508,t*half)
            B(x+t*1.422,18.11,z,1.079,.481,.086,ink)
            for(let dir of S)image(s<0?(t<0?2:3):(t<0?4:5),x+t*1.422,18.11,z+dir*.046,.989,.391,dir<0?PI:0)
          }
       }
     }
     if(!near)continue
     for(let v of [-33,19]){
       B(x,18.143,v,2.294,.632,.161,ink)
       for(let dir of S)image(s<0?35:36,x,18.141,v+dir*.089,2.186,.439,dir<0?PI:0)
       for(let dir of S)B(x+dir*.878,18.66,v,.036,.471,.033,gun)
     }
     for(let z of seats)G(x,top,z,-s*half,()=>{
       if(fine)for(let v of [-.162,0,.162])B(0,.518,v,2.376,.016,.134,0x9b613d)
       B(0,.467,0,2.38,.096,.562,wood)
       B(0,.742,-.217,2.38,.453,.068,wood)
       if(fine)for(let t of S)B(0,.78+t*.107,-.175,2.37,.017,.01,dark)
       for(let t of [-.99,0,.99]){
          B(t,.269,0,.078,.543,.438,gun)
          B(t,.573,.151,.065,.324,.058,gun)
          B(t,.713,0,.062,.052,.477,gun)
       }
     })
     B(s*5.46,16.918,30,2.02,3.021,2.313,teal)
     for(let t of S){
       B(s*5.46,16.727,30+t*1.184,1.54,2.495,.065,silver)
       B(s*5.46,16.727,30+t*1.224,.023,2.495,.028,gun)
       B(s*5.46+t*1.023,17.1,30,.056,1.466,2.162,pane)
       if(t===1)B(s*5.18,18.074,-22.78,2.191,.471,.163,ink)
       image(9,s*5.18,18.074,-22.78+t*.091,2.039,.389,t<0?PI:0)
     }
   }
 }
 function marqueta(){
   G(0,market,808.1,0,()=>{
     B(-.21,4.11,-31.74,17.27,.379,63.73,gun)
     B(-.21,2.19,-56.66,16.77,4.36,14.1,teal)
     B(-.21,-.126,-31.753,17.048,.319,63.67,far?granite:pale)
     for(let s of S){
       B(s*4.743,1.871,-.234,7.066,3.884,.389,orange)
       B(s*8.097,1.959,-31.633,.413,4.127,63.1,0xb94425)
       if(far)continue
       for(let t of [1.773,2.981,4.189,5.397,6.605]){
          B(s*t,1.479,.002,1.162,2.681,.151,silver)
          B(s*t,1.479,.093,1.071,2.548,.081,pane)
          B(s*t,1.174,.159,1.123,.067,.066,teal)
       }
       B(s*1.151,1.407,.022,.121,2.843,.239,teal)
       B(s*1.161,1.389,-.749,.115,2.73,1.296,gun)
       B(s*1.083,1.432,-.749,.048,2.411,1.143,pane)
       if(!near)continue
       for(let t of [2.43,5.66,7.51]){
         col(t*s,1.111,-.231,.939,.091,yellow)
         col(t*s,1.111,.677,.764,.099,white)
       }
       for(let j=0;j<12;j++){
         let z=-2.875-j*5.235
         B(s*8.391,1.92,z-.25,.093,3.543,4.663,gun)
         image(j%3?'shutter':37,s*8.446,1.905,z-.25,4.521,j%3?3.491:1.15,s*half)
       }
       B(s*3.43,3.33,-26.01,.171,.265,47.463,teal)
       for(let j=0;j<4;j++){
         const z=-8.48-j*11.5
         G(s*4.888,0,z,-s*half,()=>{
           B(0,.501,1.27,8.689,1.064,1.039,j%2?teal:0x9b4b34)
           B(0,1.089,1.269,8.833,.127,1.118,cream)
           B(0,2.96,1.267,8.836,.812,.528,j%2?jade:0xcc422b)
           B(0,1.596,-2.843,10.819,3.355,.255,j%2?0x8b492e:0xd6bc8a)
           image(17+j+(s===1?4:0),0,2.966,1.568,7.776,.698)
           B(0,.512,-1.695,9.28,1.099,1.307,slate)
           for(let h of [1.122,1.87,2.568]){
             B(0,h,-2.021,9.377,.092,.969,wood)
             for(let n=-9;n<=9;n++){
               const x=n*.47,hh=.194+rand()*.338
               B(x,h+hh/2+.044,-1.698,.291,hh,.192,[ochre,slate,cream,orange,jade,red][floor(rand()*6)])
               if(fine)P(x,h+hh/2+.028,-1.593,.223,hh*.44,sand)
             }
           }
           for(let t of S){
             B(t*4.268,1.694,1.598,.179,3.478,.156,iron)
             B(t*4.714,1.614,-.583,.121,3.2,4.329,teal)
             if(fine)for(let v of [-1,0,1]){
               const w=t*2.88+v*.759
               B(w,1.218,1.354,.728,.177,.647,wood)
               for(let q=-1;q<=1;q++)for(let a of [-1,1])
                 B(w+.215*q,1.358,1.358+a*.158,.177,.159,.189,[red,yellow,orange,jade][(j+v+1)%4],rand(),rand()*.22)
             }
             B(t*2.415,3.478,.016,.026,1.013,.024,dark)
             B(t*2.415,2.949,.016,.569,.218,.57,gun)
             B(t*2.415,2.809,.016,.429,.07,.433,lit)
           }
           B(.123,1.319,1.296,.595,.369,.321,iron)
           B(.123,1.337,1.477,.53,.242,.041,glass)
         })
       }
     }
     B(0,3.451,.045,16.638,1.144,.379,orange)
     image(15,0,3.471,.245,11.534,.964)
     B(0,2.796,.021,2.538,.32,.134,teal)
     image(31,0,2.801,.098,2.417,.272)
     if(near){
       B(0,2.441,-49.517,14.774,3.361,.161,orange)
       image(39,0,2.103,-49.427,8.613,.822)
       for(let j=0;j<7;j++){
         const z=-5.43-j*6.771
         for(let x=-5;x<=5;x++){
           const u=x*.721
           B(u,3.032,z,.541,.494,.023,[0xdca72d,0xc44435,0x298278,0xc64581,0xd87438][(x+5+j)%5],0,0,.07*sin(x+j))
           if(fine)for(let t of S)P(u,3.013,z+t*.02,.171,.197,white,t<0?PI:0)
         }
         B(0,3.304,z,10.71,.037,.031,iron)
       }
     }
     if(near)for(let j=0;j<17;j++){
       let z=-1.83-2.932*j
       B(0,3.675,z,15.734,.143,.207,teal)
       B(0,3.521,z,5.962,.121,.166,lit)
       B(0,3.378,z,5.492,.071,.092,white)
     }
   })
   for(let [a,d] of [[828.6,888.4],[904.1,965.67]]){
     const y=grade(0,(a+d)/2)
     B(-.32,y+1.64,(a+d)/2,14.21,4.737,d-a,teal)
     if(far)continue
     for(let s of S){
       B(-.32,y+2.727,(a+d)/2+s*((d-a)/2+.123),13.718,1.295,.29,orange)
       image(39,-.32,y+2.737,(a+d)/2+s*((d-a)/2+.282),8.423,.813,s<0?PI:0)
       for(let z=a+2.57;z<d;z+=5.1){
         B(s*7.167-.32,y+1.65,z,.175,3.993,4.487,jade)
         if(near)image('shutter',s*7.27-.32,y+1.68,z,4.356,3.525,s*half)
       }
     }
   }
 }
 function blocks(){
   function infill(u,v,w,d,h,n,material,sign,corner=false,old=false){
     G(u,grade(u,v),v,0,()=>{
       B(0,(h-1)/2,0,w,h+1,d,far?0xb99a7e:material)
       B(0,h+.117,0,w+.33,.306,d+.49,old?granite:cream)
       B(-.27,h+.339,-.41,w*.58,1.191,d*.55,slate)
       if(far)return
       function facade(width){
         const count=max(2,round(width/(old?2.39:3.074))),bay=width/count,jump=(h-4.63)/(n-1)
         for(let i=0;i<count;i++){
           const x=(i+.5)*bay-width/2
           B(x,1.919,.061,bay-.211,3.78,.154,dark)
           B(x,1.873,.168,bay-.369,3.433,.087,pane)
           if(near){
             B(x,2.741,.232,bay-.232,.09,.137,gun)
             B(x,1.76,.207,.058,3.379,.124,gun)
             B(x,.115,.24,bay-.29,.258,.166,granite)
           }
           const color=old?cream:0xaa6443
           if(!near&&!old){B(x,h*.5+1.84,.064,bay-.253,h-5.71,.144,smoke);continue}
           for(let j=1;j<n;j++){
             const y=4.23+(j-.5)*jump,bw=old?bay*.514:bay*.765,bh=jump*.696
             B(x,y,.018,bw+.148,bh+.141,.206,old?bronze:gun)
             P(x,y,.129,bw-.033,bh-.06,rand()<.16?sky:smoke)
             if(!near)continue
             B(x,y-bh/2,.161,bw+.237,.107,.347,color)
             glint(x,y+bh*.167,.139,bw,.086,iron)
             if(fine||!old)glint(x+.03,y,.145,.049,bh,slate)
             if(!old&&corner&&(i===1||i===count-2)&&j>1){
                B(x,y-bh/2,.611,bay+.369,.169,1.468,granite)
                B(x,y-bh/2+.945,1.301,bay+.363,.07,.089,gun)
                for(let t=-4;t<=4;t++)P(x+t*.123*bay,y-bh/2+.51,1.305,.049,.866,iron)
             }
           }
         }
         for(let y of [3.964,4.63,h-.379])B(0,y,.131,width+.129,.18,.372,old?sand:rock)
         if(!old)for(let j=1;j<n;j++)B(0,4.174+jump*j,.071,width-.075,.135,.174,granite)
         B(0,3.674,.262,width-.097,.69,.189,ink)
         image(sign,0,3.676,.366,min(width-.28,6.83),.601)
         if(near&&old)for(let j=0;j<count*3;j++)B((j+.5)*bay/3-width/2,h-.187,.187,.278,.328,.321,sand)
       }
       G(0,0,Math.sign(-v)*d/2,v<0?0:PI,()=>facade(w))
       if(corner)G(-w/2,0,0,-half,()=>facade(d))
     })
   }
   infill(-61.12,-30.33,6.59,29.82,14.6,4,buff,32,false,true)
   infill(-53.52,-30.31,8.31,29.97,18.2,5,brick,33,false,true)
   infill(34.7,-30.56,27.79,30.03,43.2,12,pale,27,true)
   infill(34.76,26.82,27.14,22.56,12.2,3,buff,29,true)
   infill(97.81,30.59,7.733,30.51,19,4,redbrick,28,false,true)
   G(97.81,grade(97.81,15.3),15.278,PI,()=>{
     B(0,2.151,.376,6.78,4.502,.343,iron)
     B(0,2.071,.587,5.88,4.116,.157,red)
     B(0,4.58,.446,7.314,.526,.672,sand)
     image(28,0,4.59,.796,3.744,.453)
     if(!near)return
     for(let i=-2;i<=2;i++){
       B(i*1.13,2.716,.719,.947,.658,.119,dark)
       B(i*1.13,2.716,.786,.823,.541,.038,glass)
     }
     for(let j=0;j<7;j++)B(0,.118+.572*j,.673,5.778,.037,.038,rust)
     arch(0,12.227,.263,3.111,2.466,.352,sand,18)
   })
   G(-35.17,floorY,-22.981,0,()=>{
     const w=26.84,d=15.42
     B(0,4.111,0,w,9.423,d,far?clay:brick)
     B(0,16.092,0,w,15.139,d,far?clay:redbrick)
     B(0,25.782,0,w-1.981,4.194,d-1.49,far?gun:pane)
     B(-.63,28.698,-.53,w-4.889,1.367,d-3.31,gun)
     B(0,23.434,0,w+.61,.673,d+.597,0x565c58)
     if(far)return
     for(let [y,s,c] of [[.181,.44,granite],[.681,.137,stone],[5.492,.189,rock],[8.639,.26,granite],[8.917,.114,sand],[15.676,.141,granite],[19.18,.17,sand],[22.8,.167,bronze],[27.697,.136,gun]])
       B(0,y,0,y>25?w-1.57:w+.409,s,y>25?d-1.29:d+.356,c)
     function bank(width,n){
       const bay=width/n
       for(let i=0;i<n;i++){
         const u=(i+.5)*bay-width/2,center=i===floor(n/2),boss=i===0||i===n-1
         G(u,0,0,0,()=>{
           B(0,2.189,.069,bay-.61,4.283,.178,iron)
           B(0,2.227,.192,bay-.915,3.774,.129,pane)
           B(0,4.326,.039,bay-.83,1.071,.078,smoke)
           B(0,.273,.223,bay-.692,.451,.319,granite)
           if(near){
             arch(0,3.78,.281,(bay-.926)*.5,1.136,.321,rock,16)
             arch(0,3.78,.289,(bay-.86)*.5,1.187,.096,bronze,12)
             B(0,3.708,.271,bay-.872,.091,.107,gun)
             for(let t of [-1,0,1])B(t*.741,2.126,.275,.048,3.691,.081,iron)
             B(0,5.108,.332,.321,.533,.273,stone)
             if(center)image(25,0,3.341,.334,bay-.84,.446)
           }
           B(-bay*.5,4.29,.192,.611,8.717,.511,stone)
           B(-bay*.5,3.861,.218,.892,.247,.578,granite)
           B(-bay*.5,.473,.228,.813,.938,.584,stone)
           for(let j=0;j<5;j++){
             const y=7.017+j*3.504,fwd=boss&&j>0?.381:.079
             if(boss&&j>0)B(0,y,.048,bay-.1,3.456,.55,redbrick)
             for(let t of S){
               const x=t*.217*bay
               B(x,y,fwd,.397*bay,2.494,.173,clay)
               P(x,y,fwd+.103,.366*bay,2.321,glass)
               if(!near)continue
               glint(x,y+.348,fwd+.149,.367*bay,.086,gun)
               glint(x,y,fwd+.147,.063,2.313,iron)
               B(x,y-1.241,fwd+.103,.409*bay,.123,.251,sand)
               if(j===4)arch(x,y+.993,fwd+.191,.175*bay,.382,.14,ochre,8)
             }
             if(near)B(0,y,fwd+.089,.126,2.794,.17,stone)
           }
           if(near){
             B(-bay*.5,15.976,.095,.277,13.782,.28,redbrick)
             B(-bay*.5,25.73,-.747,.153,3.92,.762,gun)
             for(let q=0;q<4;q++)B((q-1.5)*bay/4,23.023,.244,.217,.427,.383,bronze)
           }
         })
       }
     }
     G(0,0,d/2,0,()=>bank(w,7))
     G(w/2,0,0,half,()=>bank(d,4))
     G(0,0,-d/2,PI,()=>bank(w,7))
     B(w/2,4.328,d/2,.753,8.748,.758,stone)
     image(26,w*.5,2.048,d/2+.394,.699,.289)
     if(near)for(let z of [-5.99,5.99])for(let x of [-10.77,10.77]){
       B(x,25.799,z,2.811,4.922,1.642,slate)
       B(x,25.799,z+.86,2.537,3.683,.118,glass)
     }
   })
 }
}
// Two independent reversible-track consists, with a stop and automatic door cycle.
// Geometry is static. The city clock moves the two trains without per-frame JS.
function trains(k,lod){
 const {T,group:G,box:B,plane:P}=k
 const m=k.shared.harlemMU||=paintTrain(k)
 for(let s of S){
   for(let i=0;i<8;i++){
     G(s*2,rail,-25+(i-3.5)*25.91,0,()=>{
       B(0,1.942,0,3.038,2.799,25.437,m.shell)
       B(0,3.527,0,2.779,.353,25.36,m.shell)
       B(0,3.714,0,2.18,.128,25.02,m.shell)
       for(let t of S){
          P(1.531*t,2.112,0,25.473,2.915,m.side,t*half)
          if(!lod&&!k.eco){
            B(t*1.177,3.651,0,.157,.177,24.774,m.shell)
            B(t*1.349,.464,-8.45,.26,.619,3.611,m.truck)
            B(t*1.349,.464,8.45,.26,.619,3.611,m.truck)
            B(t*1.166,.479,0,.457,.44,11.711,m.truck)
          }
       }
       if(i===0||i===7){
         const dir=i===0?-1:1
         P(0,2.124,12.739*dir,3.044,2.987,m.front,dir===1?0:PI)
         B(0,.594,12.654*dir,2.997,.41,.27,m.truck)
         B(0,.638,12.866*dir,.483,.237,.452,m.truck)
       }else B(0,1.94,12.948,1.43,2.458,.537,m.truck)
     })
   }
 }
}
function paintTrain(k){
 const {T}=k
 const side=k.tex(2048,256,c=>{
   const F=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
   let g=c.createLinearGradient(0,0,0,256)
   for(let [t,col] of [[0,'#666966'],[.07,'#eaeae6'],[.14,'#a9afae'],[.53,'#828789'],[.58,'#d1d1ce'],[.77,'#b8b9b9'],[1,'#656963']])g.addColorStop(t,col)
   F(0,0,2048,256,g)
   F(0,33,2048,97,'#182127')
   for(let j=171;j<244;j+=7){F(0,j,2048,2,'#818381');F(0,j-2,2048,1,'#c9cdcc')}
   F(0,138,2048,24,'#27599d')
   for(let x of [25,124,397,505,613,721,829,937,1045,1153,1261,1369,1477,1585,1841,1940]){
      F(x-3,39,92,84,'#10171b');F(x,42,86,78,'#304456');F(x,45,86,4,'#bfbfaf')
      F(x+6,99,33,19,'#353638');F(x+49,99,31,19,'#353638')
      F(x+34,52,2,66,'#465763')
      const r=(x*7)%8
      if(r!==2&&r!==5){
        const u=x+21+r*6
        c.fillStyle=r%2?'#362e2b':'#222324';c.beginPath();c.ellipse(u,81,8,11,0,0,tau);c.fill()
        F(u-11,97,24,13,'#1b2a32');F(u-18,98,35,8,'#1b2a32');F(u-5,90,11,8,'#352d29')
      }
   }
   for(let x of [304,1744]){
     F(x-64,14,128,232,'#1d2429')
     for(let i of [-1,1]){
       let X=x+i*30
       F(X-28,19,56,222,g)
       F(X-24,35,48,88,'#172531')
       F(X-19,41,38,77,'#385064')
       F(X-27,138,54,24,'#27599d')
       F(X-27,227,54,5,'#e2c838')
     }
     F(x-56,246,112,9,'#73756d')
   }
   for(let x of [436,1500]){
     c.fillStyle='#eff3ff';c.textAlign='center';c.font='bold 12px Arial'
     c.fillText('Regional Rail',x+35,155)
   }
   F(801,6,211,24,'#121718');c.fillStyle='#e7b64a';c.font='bold 16px monospace';c.fillText('GRAND CENTRAL',907,25)
   F(1055,6,211,24,'#121718');c.fillStyle='#e7b64a';c.fillText('STAMFORD',1161,25)
 })
 const front=k.tex(256,256,c=>{
   const F=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
   F(0,0,256,256,'#939994');F(4,9,248,144,'#161f24');F(3,153,250,78,'#184e8a')
   for(let a of [12,173]){F(a,34,70,89,'#334556');F(a,34,70,7,'#798c99')}
   F(89,22,78,212,'#969591');F(96,28,64,140,'#273437')
   F(102,37,52,126,'#354a53');F(94,179,66,48,'#194789')
   for(let x of [28,58,198,228,115,141]){
     c.beginPath();c.arc(x,x<99||x>163?186:11,8,0,tau);c.fillStyle=x===58||x===198?'#cd2f2b':'#fff1cc';c.fill()
   }
 })
 const paints={shell:new T.MeshStandardMaterial({color:0xa4a9a9,metalness:.343,roughness:.42}),truck:new T.MeshStandardMaterial({color:0x292f31}),
   side:new T.MeshStandardMaterial({map:side,metalness:.24,roughness:.48}),front:new T.MeshStandardMaterial({map:front,roughness:.438})}
 for(let [id,mat] of Object.entries(paints)){
   mat.userData.noShadow=true
   mat.customProgramCacheKey=()=>'harlemMU-'+(id==='truck'?'shell':id)
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,{mnrClock:k.time,mnrBase:{value:new T.Vector2(X,Z)},mnrAxis:{value:new T.Vector2(D,C)}})
     shader.vertexShader='uniform float mnrClock; uniform vec2 mnrBase,mnrAxis; varying vec3 mnrTrip; varying float mnrFacing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec2 p=position.xz-mnrBase;
       float track=dot(p,vec2(mnrAxis.y,-mnrAxis.x))>0.?1.:-1.;
       float clock=mod(mnrClock+mix(58.,7.,step(0.,track)),132.);
       float sec=clock-clamp(clock,56.,76.);
       float accel=min(19.,abs(sec));
       float dz=-track*sign(sec)*17.2*(abs(sec)-accel+accel*accel/38.);
       transformed.xz+=dz*mnrAxis;
       float door=smoothstep(57.,59.,clock)*(1.-smoothstep(72.,74.,clock));
       mnrFacing=normal.x*track; mnrTrip=vec3(dot(p,mnrAxis)+dz,track,door);
     `)
     shader.fragmentShader='varying vec3 mnrTrip; varying float mnrFacing;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       float fade=1.-smoothstep(342.,507.,abs(mnrTrip.x));
       if(fade<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))discard;
     `)
     if(id==='side'||id==='front')shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
       vec2 uv=mnrUv;
       float dist=min(uv.x,1.-uv.x)-.14844;
       float openDoor=mnrTrip.z*.023;
       if(mnrIsSide && mnrSide && uv.y>.055 && uv.y<.936 && abs(dist)<.031)uv.x+=sign(uv.x-.5)*sign(dist)*openDoor;
       if(mnrIsSide && uv.y>.88 && uv.x>.39 && uv.x<.617){
         if(mnrTrip.y>0. && uv.x<.495)uv.x+=254./2048.;
         if(mnrTrip.y>0. && uv.x>.515 && vMapUv.x>.515)uv.x=.661;
         if(mnrTrip.y<0. && uv.x>.515)uv.x=.661;
       }
       vec4 tint=texture2D(map,uv);
       if(mnrIsSide && mnrSide && uv.y>.055 && uv.y<.936 && abs(dist)<openDoor)tint.rgb=mix(vec3(.043,.058,.077),vec3(.85,.724,.507),smoothstep(.76,.89,uv.y));
       if(mnrTrip.y>0. && tint.b>tint.r*2.65 && tint.b>tint.g*1.72)tint.rgb=vec3(.442,.031,.037);
       diffuseColor*=tint;
     `.replace('mnrUv','vMapUv').replaceAll('mnrIsSide',id==='side'?'true':'false').replaceAll('mnrSide','mnrFacing>0.'))
   }
 }
 return paints
}
})()
