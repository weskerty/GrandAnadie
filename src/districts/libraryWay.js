// East 41st from Fifth Avenue to Park. Origin at the very narrow Library Hotel.
// All heights in this module are absolute, including the walk's bronze inlays.
;(()=>{
window.Landmarks ||= {}
const pi=Math.PI,turn=pi/2,S=[-1,1],floor=Math.floor,round=Math.round
// BIN, roof, floors, entrance storey, envelope type, typical bay width.
// The two parcels at Park and the adjoining Chanin tower stay in the stream.
const lots={
 '1035332':[56.67,14,5.91,0,3.22], // Library Hotel
 '1035333':[18.64,5,4.55,1,2.16],
 '1035330':[62.47,14,6.5,2,3.94],  // Rogers Peet / Andaz
 '1035328':[92.66,23,5.88,3,2.95],
 '1035327':[26.88,8,4.91,2,2.15],
 '1035326':[68.91,17,5.92,3,3.18],
 '1035325':[23.46,6,5.71,1,2.6],
 '1035324':[81.06,22,5.38,4,3],
 '1035323':[15.44,4,4.71,1,2.78],
 '1035322':[102.99,24,6.26,3,2.89],
 '1085972':[162.89,36,6.5,5,1.64],
 '1035320':[63.41,14,6.5,2,3.64],
 '1035329':[15.31,4,4.67,1,2.64]
}
const limestone=0xc9bba2,brass=0xbc9457,iron=0x2a2b2c,brown=0x472b24
const colors=['#794e3c','#8a5241','#b8aa97','#cfc4b5','#97705a','#708898']
const defs=[
 ['LIBRARY HOTEL',''],['TWO NINETY NINE','MADISON AVENUE'],['MADISON & VINE',''],['BOOKMARKS','ROOFTOP LOUNGE'],
 ['HOMEFRONT','K I T C H E N'],['ANDAZ','5 T H   A V E N U E'],['THE BAR','DOWNSTAIRS AND KITCHEN'],['485','F I F T H   A V E N U E'],
 ['475 FIFTH',''],['8','E A S T   4 1 S T   S T R E E T'],['10 EAST 41',''],['SUNRISE MART','JAPANESE MARKET'],
 ["SONNY’S PUB",''],['OSTERIA DELBIANCO',''],['18 EAST 41ST STREET',''],["ANNIE MOORE’S",''],
 ['292 MADISON AVENUE',''],['300 MADISON',''],['BENJAMIN','S T E A K H O U S E'],['THE CHEMISTS’ CLUB','H O T E L'],
 ['56',''],['LIBRARY WAY',''],['E 41 ST',''],['C O F F E E',''],['ENTRANCE',''],['14 EAST 42',''],['JOLLIBEE',''],
 ['OPEN',''],['M E N U',''],['BOOKMARKS',''],['5 AV',''],['MADISON AV',''],['12',''],['299',''],['22',''],['41','']
]
// Original little castings. The quotations below are short public-domain
// passages, a sample for the model rather than a transcription of LeFevre.
const lines=[
 ['LIBRARY WAY','EAST 41ST STREET','NEW YORK PUBLIC LIBRARY'],
 ['I dwell in Possibility —','','EMILY DICKINSON'],
 ['I contain multitudes.','','WALT WHITMAN'],
 ['The play’s the thing.','','WILLIAM SHAKESPEARE'],
 ['All that we see or seem','Is but a dream within a dream.','EDGAR ALLAN POE'],
 ['A thing of beauty','is a joy for ever.','JOHN KEATS'],
 ['I am no bird, and no net','ensnares me.','CHARLOTTE BRONTË'],
 ['There is no Frigate','like a Book.','EMILY DICKINSON'],
 ['We are such stuff','as dreams are made on.','WILLIAM SHAKESPEARE'],
 ['I celebrate myself,','and sing myself.','WALT WHITMAN'],
 ['My heart leaps up','when I behold a rainbow.','WILLIAM WORDSWORTH'],
 ['The world is too much','with us.','WILLIAM WORDSWORTH'],
 ['I have been bent and broken,','but — I hope — into a better shape.','CHARLES DICKENS'],
 ['If Winter comes,','can Spring be far behind?','PERCY BYSSHE SHELLEY'],
 ['Fame is a bee.','','EMILY DICKINSON'],
 ['The road of excess leads','to the palace of wisdom.','WILLIAM BLAKE']
]
function signage(k){
 if(k.shared.libWayArt)return k.shared.libWayArt
 const T=k.T
 const phase=k.phases||(fn=>fn())
 const signs=k.tex(1536,864,c=>{
   c.textBaseline='middle';c.textAlign='center'
   for(let j=0;j<defs.length;j+=4)phase(function east41Letters(){
   for(let i=j;i<Math.min(defs.length,j+4);i++){
     const [label,line]=defs[i]
     const x=i%3*512+256,y=floor(i/3)*72+36
     c.font=(i===5?'500 ':i===11?'900 ':'bold ')+(line?43:58)+'px '+([5,8,11,17,21,22,26,30,31].includes(i)?'Arial':'Georgia')
     c.fillStyle=i===1?'#574332':i===27?'#2165a7':i===11?'#fffcef':'#ffe9b7'
     c.fillText(label,x,y-(line?10:0),499)
     if(line){c.font='bold 18px Arial';c.fillText(line,x,y+21,492)}
   }
   })
 },true)
 const sign=new T.MeshBasicMaterial({map:signs,transparent:true,depthWrite:false,alphaTest:.23})
 sign.userData.noShadow=true
 const room=window.CityShopDepth?.(k),glass=new T.PlaneGeometry()
 glass.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 const art={sign,room,glass}
 phase(function east41Directory(){
    signs.needsUpdate=true
    k.shared.libWayArt=art
 })
 return art
}
function bronzePanels(k){
 if(k.shared.libWayArt.plate)return
 const T=k.T,rand=k.rng(41371)
 let draw
 const plates=k.tex(1024,1024,c=>{
   draw=i=>{
     c.save();c.translate(i%4*256,floor(i/4)*256)
     let f=c.createLinearGradient(0,21,151,221)
     f.addColorStop(0,'#755438');f.addColorStop(.45,'#594636');f.addColorStop(.83,'#4b4637');f.addColorStop(1,'#40504a')
     c.fillStyle=f;c.fillRect(0,0,256,256)
     for(let j=0;j<372;j++){
       c.fillStyle=rand()>.57?'#2f251b2e':'#ffe19922';c.fillRect(rand()*254,rand()*254,1+rand()*2,.61+rand()*2.2)
     }
     c.lineJoin='round';c.lineCap='round'
     function icon(x,y,w,shade){
       c.save();c.translate(x,y)
       c.lineWidth=w;c.strokeStyle=shade;c.fillStyle=shade
       c.strokeRect(6,6,244,244);c.strokeRect(11,11,234,234)
       c.beginPath()
       if(i%4===1){
         // Low morning sun behind a Midtown street wall.
         c.arc(128,61,26,Math.PI,Math.PI*2)
         for(let p=0;p<14;p++){
           const a=p*pi/13
           c.moveTo(128+29*Math.cos(a),61-29*Math.sin(a))
           c.lineTo(128+35*Math.cos(a),61-35*Math.sin(a))
         }
         for(let j=0;j<15;j++){
           const q=62+9*j,h=17+11*Math.sin(j*17+i)
           c.rect(q,88-h,8,h)
         }
       }else if(i%4===2){
         // A nib and curved pen stroke.
         c.moveTo(131,78);c.lineTo(106,58);c.lineTo(113,39)
         c.lineTo(146,39);c.lineTo(153,58);c.closePath()
         c.moveTo(131,78);c.lineTo(131,53)
         c.moveTo(134,53);c.arc(131,53,3,0,2*pi)
         c.rect(112,29,35,7)
         c.moveTo(131,78);c.bezierCurveTo(214,61,195,94,127,88)
         c.bezierCurveTo(77,83,56,68,87,63)
       }else if(i%4===3){
         // Compass rose.
         c.arc(128,58,27,0,2*pi)
         for(let m=0;m<=16;m++){
           const a=m*pi/8+i*.09,r=m%2?6:m%4===0?34:19
           c[m?'lineTo':'moveTo'](128+Math.cos(a)*r,58+Math.sin(a)*r)
         }
         for(let j of [-1,1])for(let n=0;n<3;n++){
           c.moveTo(128+j*39,50+8*n);c.lineTo(128+j*(n===1?92:64),50+8*n)
         }
       }else for(const s of S){
         c.moveTo(128,89);c.bezierCurveTo(128+s*14,77,128+s*36,73,128+s*63,81)
         c.lineTo(128+s*62,36);c.bezierCurveTo(128+s*44,27,128+s*15,26,128,43)
         c.lineTo(128,89)
         for(let j=0;j<5;j++){
           c.moveTo(128+s*7,46+j*7)
           c.quadraticCurveTo(128+s*(22+j),31+j*7,128+s*(51-j),40+j*7)
         }
         for(let n=0;n<8;n++){
           const a=n*.36
           c.moveTo(128+s*(79+7*Math.sin(a)),52+10*Math.cos(a))
           c.lineTo(128+s*(79+(13+i%5)*Math.sin(a)),52+24*Math.cos(a))
         }
       }
       c.moveTo(53,182);c.lineTo(203,182);c.stroke()
       const [a,b,author]=lines[i]
       c.textAlign='center';c.textBaseline='middle'
       c.font='bold '+(i===0?'20':'19')+'px Georgia'
       c.fillText(a,128,b?120:134,214);c.fillText(b,128,148,215)
       c.font='bold 13px Georgia';c.fillText(author,128,211,210)
       c.restore()
     }
     icon(1.65,2.1,3.5,'#1f211e');icon(-.32,-.32,2,'#ddad69')
     c.restore()
   }
 },true)
 // Preserve cancellation. A partially painted atlas never enters the cache.
 const phase=k.phases||((...q)=>q.forEach(fn=>fn()))
 phase(...[0,4,8,12].map(first=>function libraryWayBronze(){
   for(let i=first;i<first+4;i++)draw(i)
   if(first===12){
     plates.needsUpdate=true
     k.shared.libWayArt.plate=new T.MeshStandardMaterial({
       map:plates,roughness:.496,metalness:.19,bumpMap:plates,bumpScale:.006,
       emissiveMap:plates,emissive:0x836d54,emissiveIntensity:.74})
   }
 }))
}
// Every plane covers an integer number of masonry bays. The daylight shader
// retains building shadows while the glass picks up a cool strip of skyline.
function sash(k,id){
 const T=k.T,pages=k.shared.libWayFaces ||= []
 if(pages[id])return pages[id]
 const rand=k.rng(id+12184),metal=id===5,brick=id===0||id===1||id===4
 const map=k.tex(384,512,c=>{
   function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
     c.save();c.translate(i*128,j*128);c.beginPath();c.rect(0,0,128,128);c.clip()
     r(0,0,128,128,colors[id])
     if(!metal){
       if(brick){
         for(let a=0;a<32;a++)for(let b=-1;b<13;b++){
           r(b*10.8+5.4*(a%2),a*4,10.3,3.55,rand()>.52?'#20161121':'#dec9ba19')
         }
       }else{
         for(let a=0;a<6;a++){
            r(0,128*a/6,128,1,'#42372855');r(a%2*64,128*a/6,1,22,'#4d413646')
         }
       }
       let fall=c.createLinearGradient(0,0,0,128)
       fall.addColorStop(0,'#2c242046');fall.addColorStop(.24,'#4c372100');fall.addColorStop(1,'#2a211729')
       r(0,0,128,128,fall)
     }
     const x=metal?2:[20,24,12,22,17][id],y=metal?1:id===2?10:17,w=128-2*x,h=metal?126:id===2?102:87
     if(!metal){
       const border=id===0?'#9d896d':id===4?'#ceb88d':'#ccbeab'
       r(x-6,y-4,w+12,h+16,'#3a231d77');r(x-4,y-6,w+8,h+8,border)
       r(x-7,y+h,w+14,5,'#e5d5bb')
       r(x-6,y+h+5,w+12,2,'#756651')
     }
     r(x,y,w,h,metal?'#384754':'#28282b')
     let g=c.createLinearGradient(x,y,x+6,y+h)
     g.addColorStop(0,metal?'#344751':'#20292f')
     g.addColorStop(.16,metal?'#547081':'#33404b')
     g.addColorStop(.76,metal?'#6c8997':'#536270')
     g.addColorStop(1,'#343d43')
     r(x+3,y+3,w-6,h-5,g)
     const n=id===2?3:metal?1:2
     for(let a=0;a<n;a++){
       const l=x+a*w/n+3,bw=w/n-5
       if(rand()<.42){
         const q=round(rand()*h*.73)
         r(l,y+3,bw,q,rand()<.21?'#ccb7967c':'#b9c2bf54')
         for(let t=1;t<q;t+=3)r(l,y+3+t,bw,.72,'#393a3d44')
       }
       if(rand()<.32)r(l+bw*.25,y+14,bw*.56,1.34,'#fcd39897')
       if(a)r(l-4,y,3,h,'#283038')
     }
     r(x,y+(metal?92:h*.44),w,metal?2:4,'#252c31')
     if(metal){r(x,95,w,31,'#263d507e');r(0,0,2,128,'#acc2cd')}
     c.restore()
   }
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping
 const m=new T.MeshStandardMaterial({map,roughness:metal?.29:.73,metalness:metal?.18:.025})
 m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 v=normalize(vViewPosition);
      float a=clamp((diffuseColor.b-diffuseColor.r)*28.,0.,1.);
      float q=pow(1.-abs(dot(v,normal)),3.);
      outgoingLight+=a*vec3(.076,.12,.16)*(.33+q*.86);
      #include <opaque_fragment>
   `)
 }
 return pages[id]=m
}
const bins=['1035332',...Object.keys(lots).filter(a=>a!=='1035332')]
window.Landmarks.libraryWay={bins,absoluteY:true,h:188,phased:true,phaseMid:true,phaseFar:true,init(k,b){
 window.LibraryHotel?.init(k,b,this)
 window.LibraryCorners?.init(k,b,this)
 window.LibraryMadison?.init(k,b,this)
 window.CityDoorCut?.(k,b,this,[{id:1035323,j:42,kind:"bar",trim:0x243428,cutReach:2.3},{id:1035325,trim:0x492119,cutReach:2.196,h:4.396,head:3.663}])
},build(k,b,lod=0){
 const {T,box:B,group:G,rod:R,plane:P,add}=k,near=!lod,mid=lod<2
 const phases=k.phases||((...list)=>list.forEach(fn=>fn())),rand=k.rng(2941)
 let art
 const {sin,cos}=Math,C=cos(b.ry),A=sin(b.ry)
 const level=(u,v)=>k.height?k.height(b.x+C*u+A*v,b.z-A*u+C*v):0
 const local=([x,z])=>[(x-b.x)*C-(z-b.z)*A,(x-b.x)*A+(z-b.z)*C]
 const tile=new T.PlaneGeometry(),M=new T.Matrix4(),stone=k.finish('ashlar'),black=k.finish('charcoal'),glaze=k.finish('glass')
 const set=(a,x,y,u,v)=>{a.setXY(0,x,v);a.setXY(1,u,v);a.setXY(2,x,y);a.setXY(3,u,y)}
 function sheet(x,y,z,w,h,mat,u,v,U,V){
   set(tile.attributes.uv,u,v,U,V)
   add(tile,mat,M.makeScale(w,h,1).setPosition(x,y,z))
 }
 function label(i,x,y,z,w,h){
   const l=i%3/3,t=1-floor(i/3)/12
   sheet(x,y,z,w,h,art.sign,l+.001,t-1/12+.001,l+1/3-.001,t-.001)
 }
 function room(x,y,H,w,z,plan){
   if(!art.room){P(x,y+H/2,z,w,H,glaze);return}
   art.room.userData.encode(art.glass,x,y,y+H,w,7,plan)
   add(art.glass,art.room,M.makeScale(w,H,1).setPosition(x,y+H*.5,z))
 }
 function paving(){
   for(const side of S)for(let j=0;j<2;j++)for(let i=0;i<24;i++){
     const x=j?-13.11+i*5.08:-164.66+i*5.35
     const z=(j?12.99+(x+27)*.0044:13.22-(x+182)*.0021)+side*7.37+(j&&side<0&&i<3?.42:0)
     const y=level(x,z)+.006,sx=level(x+.5,z)-level(x-.5,z),sz=level(x,z+.5)-level(x,z-.5)
     const ix=(i+j*8+(side===1?4:0))%16
     const u=ix%4/4,v=1-floor(ix/4)/4
     set(tile.attributes.uv,u+.001,v-.249,u+.249,v-.001)
     const r=new T.Matrix4().makeRotationZ(sx)
     r.multiply(new T.Matrix4().makeRotationX(-sz))
     r.multiply(new T.Matrix4().makeRotationY(side*turn))
     r.multiply(new T.Matrix4().makeRotationX(-turn))
     r.scale(new T.Vector3(1.09,.779,1));r.setPosition(x,y,z);add(tile,art.plate,r)
   }
 }
 function door(x,w,H,plan,metal=brass){
   const n=w>1.48?2:1
   room(x,0,H,w,.119,plan)
   B(x,.068,.145,w,.14,.139,metal)
   B(x,2.43,.154,w,.125,.148,metal)
   for(let j=0;j<=n;j++)B(x-w/2+j*w/n,1.25,.17,.068,2.5,.131,metal)
   for(let s of S){
     B(x+s*w/2,H/2,.14,.096,H,.182,metal)
     if(n===1&&s>0)continue
     const u=x+s*(n===1?w*.37:.148)
     R(u,.81,.254,u,1.57,.254,.018,metal,7)
     for(let v of [.84,1.54])B(u,v,.224,.027,.029,.077,metal)
   }
   if(n===2)B(x,H/2+1.24,.147,.052,H-2.47,.104,metal)
 }
 function lantern(x,y,z=.41){
   B(x,y,z-.14,.129,.396,.28,iron)
   B(x,y,z,.198,.382,.198,0xf1d29d)
   for(let s of S){
     B(x,y+s*.229,z,.263,.073,.261,iron)
     for(let t of S)B(x+s*.098,y,z+t*.1,.022,.403,.021,brass)
   }
   R(x,y+.264,z,x,y+.391,z,.067,iron,6)
 }
 function boxwood(x,z,y=0){
   B(x,y+.263,z,.47,.564,.436,black)
   B(x,y+.522,z,.521,.091,.49,0x454640)
   for(let n=0;n<8;n++){
     const a=n*2.4,t=n/8
     k.sphere(x+.106*cos(a),y+.705+.451*t,z+.102*sin(a),.179-.052*t,.216,.167-.047*t,n%2?0x3c5a2b:0x253f1e)
   }
 }
 function awning(x,w,y,id,c,d=1.14){
   const drop=.51
   B(x,y+drop/2,d/2+.14,w,.062,Math.hypot(drop,d),c,0,Math.atan2(drop,d))
   B(x,y-.11,d+.14,w,.275,.075,c)
   for(let t of S){
     const u=x+t*(w/2-.06)
     R(u,y-.22,.216,u,y+.02,d+.13,.018,iron,5)
     B(u,y-.116,d+.183,.01,.173,.008,brass)
   }
   if(id>=0)label(id,x,y-.122,d+.188,Math.min(2.73,w*.78),.205)
 }
 function shop(x,w,id,j,col,y=4.26,canopy=true,entry=true){
   // One parallax room across all mullions, transom and glazing.
   const plan={x,w,h:y-.68,j,seed:12365+id*1945,entrySide:entry?1:0}
   const edge=id===11?0x27508a:col
   const clear=y-.69,d=entry?Math.min(1.87,w*.34):0
   const trim=j===17||j===31?brass:0xa19b87
   B(x,clear/2,.055,w+.03,clear,.102,iron)
   B(x,y-.324,.188,w,.664,.204,edge)
   B(x,y+.063,.21,w+.1,.133,.302,iron)
   B(x,y-.625,.303,w,.02,.037,trim)
   if(id!==2&&id!==15&&id!==12&&(entry||id!==6))label(id,x,y-.327,.3,Math.min(w-.29,id===11?4.1:5.78),.505)
   const center=x+d*.5,W=w-d,divs=Math.max(1,round(W/1.82)),step=W/divs
   room(center,.24,clear-.24,W,.125,plan)
   B(center,.129,.142,W,.281,.212,col)
   B(center,.303,.171,W,.067,.211,trim)
   B(center,2.473,.162,W,.084,.137,col)
   for(let q=0;q<=divs;q++){
     const u=center-W/2+step*q
     B(u,clear*.5,.169,.078,clear,.118,col)
     B(u-.032,clear*.5,.228,.011,clear,.018,trim)
     if(q<divs&&j===17)B(u+step*.5,(clear+2.5)*.5,.161,.036,clear-2.5,.091,col)
   }
   if(entry){
     const u=x-w/2+d*.5
     door(u,d,clear,plan,col)
     const a=u+d*.5+.24
     if(id!==5&&id!==19&&id!==17){
       B(a,1.56,.198,.24,.293,.016,0xedece2)
       label(27,a,1.582,.214,.201,.091)
       B(a,1.466,.212,.19,.019,.005,0x4069a6)
     }
     if(j===17||j===31){
       B(a,.996,.24,.294,.473,.036,black)
       B(a,.996,.262,.263,.441,.017,0xebe1c5)
       for(let n=0;n<13;n++)B(a,.83+n*.028,.274,.133+rand()*.08,.006,.008,brown)
     }
   }
   if(canopy){
     const np=Math.max(1,round(w/4.7))
     for(let j=0;j<np;j++)awning(x-w/2+(j+.5)*w/np,w/np-.064,2.992,id===2?id:-1,col)
   }
 }
 function portal(x,w,h,id){
   B(x,h*.5,.02,w,h,.092,iron)
   const dw=Math.min(w-.48,2.66),plan={x,w,h:h-.941,j:14,seed:5565+id*132,entrySide:0}
   door(x,dw,h-.945,plan)
   for(const s of S){
     const a=x+s*(w+dw)*.25,d=(w-dw)*.5
     room(a,.053,h-1.01,d,.093,plan)
     B(x+s*(w*.5-.09),h*.5,.171,.196,h,.229,stone)
     if(d>.51)lantern(x+s*(w*.5-.17),2.403)
     B(x+s*(dw/2+.055),h*.5,.162,.077,h,.183,black)
   }
   B(x,h-.49,.131,w-.05,.944,.166,black)
   label(id,x,h-.48,.225,Math.min(w*.86,id===9||id===20?1.11:5.67),.486)
   for(let j=0;j<3;j++)B(x,h-.03+j*.07,.18,w+.22+j*.083,.08,.31+j*.075,stone)
 }
 function steel(x,w,h,n){
   const step=w/n
   for(let i=0;i<n;i++){
      const a=x-w*.5+step*(i+.5)
      B(a,h*.5,.053,step-.019,h,.073,glaze)
      B(a-step/2,h/2,.111,.078,h,.124,0x61666a)
   }
   for(let j=0;j<3;j++)B(x,2.565+j*1.487,.151,w,.09,.151,0x484c4f)
 }
 function officeDoor(x,w,h,id){
   G(x,0,.257,0,()=>portal(0,w,h,id))
 }
 function display(x,w,j){
   const plan={x,w,h:3.72,j,seed:round(2013*x)+j*424,entrySide:0}
   room(x,.18,3.54,w,.156,plan)
   B(x,.087,.187,w,.256,.237,black)
   B(x,.239,.221,w,.06,.177,brass)
   B(x,3.739,.208,w,.121,.194,black)
   const n=round(w/1.84)
   for(let i=0;i<=n;i++){
     const u=x-w/2+i*w/n
     B(u,1.941,.21,.064,3.67,.091,iron)
     B(u,1.941,.26,.017,3.67,.012,brass)
     if(i<n){
       B(u+w/n*.5,3.931,.539,w/n,.168,1.134,black)
       B(u+w/n*.5,3.833,.71,.234,.034,.234,0xffe1b3)
     }
   }
   for(let t of S)R(x+t*(w/2-.24),4.931,.103,x+t*(w/2-.24),4.002,1.092,.022,iron,5)
 }
 function street(x1,z1,x2,z2,H,fn){
   const x=(x1+x2)/2,z=(z1+z2)/2,w=Math.hypot(x2-x1,z2-z1),a=Math.atan2(z1-z2,x2-x1)
   G(x,level(x,z),z,a,()=>{
     B(0,H*.5-.383,-.059,w,H+1.249,.128,stone)
     B(0,.013,.021,w-.036,.442,.067,black)
     B(0,H-.078,.111,w-.054,.232,.293,stone)
     if(!near){P(0,2.35,.068,w-.31,4.7,glaze);return}
     fn(w,H)
   })
 }
 function ground(){
   street(14.61,2.69,21.12,2.69,4.55,w=>shop(0,w-.35,4,17,0x2e3535,4.29,false))
   if(!near||!window.LibraryCorners){
     street(-167.05,-18.43,-167.05,1.31,6.5,w=>{
       portal(0,5.719,5.21,5)
       for(const s of S){
         shop(s*6.053,5.631,6,17,0x322a26,4.97,false,false)
         R(s*3.113,.08,.246,s*3.113,5.55,.246,.254,stone,12)
         boxwood(s*3.175,.737)
       }
       B(0,3.285,1.21,6.363,.296,2.598,black)
       label(5,0,3.305,2.517,2.72,.265)
     })
     street(-167.05,1.31,-163.84,4.36,6.5,w=>portal(0,w-.04,4.912,5))
     street(-163.84,4.36,-135.94,4.36,6.5,w=>{
       const s=w/5
       for(let i=-2;i<3;i++){
         if(i===1)portal(i*s,s-.56,5.11,6)
         else if(i===-1)portal(i*s,s-.56,5.11,5)
         else shop(i*s,s-.59,6,17,0x3e322e,4.764,false,false)
         let x=i*s-s/2
         B(x,2.998,.153,.492,6,.327,stone)
         B(x,.511,.21,.632,1.21,.381,black)
         lantern(x,2.67,.484)
         B(i*s,3.442,.872,s-.322,.181,1.751,black)
         for(let t of S)R(i*s+t*(s*.5-.446),4.36,.251,i*s+t*(s*.5-.446),3.51,1.58,.022,iron,6)
         if(i===-1)for(let t of S)boxwood(i*s+t*(s*.5-.52),.678)
       }
     })
   }
   street(-135.81,2.43,-116.71,2.464,6.5,w=>{steel(0,w-.39,5.99,9);officeDoor(3.54,3.86,4.16,7)})
   street(-116.64,-55.61,-129.38,-55.61,6.5,w=>{
     shop(-2.62,7.159,26,3,0xa12d22,4.859,false)
     portal(3.64,4.536,5.235,25)
   })
   if(!near||!window.LibraryCorners){
     street(-137.49,22.36,-167.197,22.59,5.88,w=>{
       for(let i=-2;i<=2;i++)G(i*w/5,0,0,0,()=>{
         if(i){
           steel(0,w/5-.57,5.37,3)
           display(0,w/5-.57,i<0?i===-1?37:30:i===1?5:20)
         }
         else portal(0,w/5-.57,4.85,8)
         B(w/10,2.862,.142,.481,5.83,.348,stone)
         B(w/10,.483,.212,.598,1.027,.35,black)
       })
     })
     street(-167.17,22.67,-167.03,54.69,5.88,w=>{
       for(let t of S){
         steel(10.236*t,10.96,5.391,6)
         display(10.236*t,10.96,t>0?37:10)
         B(t*4.315,2.833,.209,.721,5.711,.467,stone)
         lantern(t*4.315,2.542,.716)
       }
       portal(0,7.618,5.258,8)
       B(0,3.311,1.307,8.131,.194,2.419,black)
       label(8,0,3.335,2.525,2.391,.196)
     })
     street(-124.73,24.127,-137.33,24.162,5.88,w=>{steel(0,w-.245,5.136,6);display(0,w-.245,37)})
   }
   street(-118.53,24,-124.68,24.07,4.91,w=>portal(0,w-.331,4.279,9))
   street(-99.189,23.862,-118.409,24.023,5.92,w=>{
     shop(-2.713,w-5.845,11,2,0x245585,4.416,false)
     portal(6.942,4.833,5.01,10)
     B(-7.189,1.46,.204,1.044,1.163,.075,0xe3d8bd)
     for(let q=0;q<3;q++)for(let t=0;t<3;t++){
       B(-7.494+t*.312,1.124+q*.327,.253,.277,.285,.044,[0x854632,0xc59c59,0x455d40][t])
     }
     label(32,-8.574,2.778,.258,.471,.262)
   })
   street(-91.354,23.768,-99.034,23.847,5.71,w=>shop(0,w-.371,12,17,0x381f1b,4.421))
   street(-76.431,23.636,-91.295,23.783,5.38,w=>{
     shop(-2.822,8.637,13,31,0x37271f,4.122)
     portal(4.654,4.968,4.864,14)
     for(let a of [-7.16,-2.82,1.67,7.2]){
       B(a,2.613,.174,.383,5.312,.313,stone)
       for(let t of S)B(a+t*.122,2.787,.408,.067,4.931,.161,limestone)
       B(a,.483,.209,.553,1.008,.461,stone)
     }
   })
   street(-68.08,23.53,-76.337,23.624,4.71,w=>{
     shop(0,w-.449,15,17,0x1b3a31,4.131)
     for(let t of S){
       const x=t*3.678
       lantern(x,2.127,.361)
       R(x,3.37,.115,x,4.832,1.832,.036,brass,6)
       for(let j=0;j<3;j++)B(x+(j-1)*.293,4.292,1.503,.305,.792,.046,[0x227240,0xeee5c9,0xc97833][j],.06,0,-.041)
     }
   })
   if(!window.LibraryMadison){
     street(-39.11,23.278,-67.952,23.53,6.26,w=>{steel(0,w-.327,5.32,15);officeDoor(6.142,5.671,4.792,16)})
     street(-38.765,51.136,-38.946,23.323,6.26,w=>{steel(0,w-.327,5.831,15);officeDoor(0,6.597,5.221,16)})
     street(-116.62,2.536,-42.041,2.519,6.5,w=>{
       for(let i=0;i<6;i++){
         const x=(i-2.5)*w/6
         G(x,level(-79.33+x,2.5)-level(-79.33,2.5),0,0,()=>{
           if(i===0||i===1){
             B(0,2.342,.023,11.819,4.829,.166,black)
             for(let j=0;j<29;j++)B(0,.149+.158*j,.131,11.748,.095,.083,0x515858)
           }else steel(0,11.886,6.31,7)
           if(i===4)officeDoor(0,5.131,5.274,17)
           B(-w/12,3.181,.213,.568,6.79,.413,0x6f7476)
           B(0,3.97,.815,12.43,.174,1.526,0x444c50)
           for(let a of [-4,-2,0,2,4])B(a,3.873,.821,.21,.038,.231,0xffe9ba)
         })
       }
     })
     street(-41.94,2.46,-42,-55.48,6.5,w=>{steel(0,w-.39,6.556,31);officeDoor(1.672,8.542,5.647,17)})
     street(-42,-55.546,-102.69,-55.54,6.5,w=>{steel(0,w-.39,6.554,33);officeDoor(-8.331,8.361,5.624,17)})
   }
   street(58.17,22.398,40.08,22.41,6.5,w=>{
     const bay=w/5,blue=0x253348
     portal(0,bay-.198,5.282,19)
     for(let s of S){
       const x=s*bay*1.5
       if(s<0)shop(x,bay*2-.57,18,17,blue,4.461,false)
       else display(x,bay*2-.57,14)
       for(let a=0;a<2;a++){
         const cx=bay*s*(a+1)
         awning(cx,bay-.531,2.94,-1,blue)
         for(let m=-4;m<=4;m++){
           const q=cx+(bay-.63)*m/9
           B(q,3.23,.71,.125,.018,1.245,0xe2d6bd,0,.419)
           B(q,2.832,1.322,.125,.261,.017,0xe2d6bd)
         }
       }
       lantern(s*1.941,2.22,.789)
       boxwood(s*2.088,.84)
     }
     // Limestone order, pediments and iron gallery above the hotel.
     for(let j=-2;j<=3;j++){
       const x=(j-.5)*bay
       if(j===-1||j===2)B(x,7.672,.174,.46,6.209,.4,stone)
       else B(x,5.35,.174,.46,10.86,.4,stone)
       for(let s of [-1,0,1])B(x+.124*s,7.89,.402,.073,5.011,.132,limestone)
       for(let y of [5.363,10.489,10.733])B(x,y,.238,.69,.166,.593,stone)
       for(let s of S)R(x+s*.181,10.211,.445,x+s*.276,10.47,.473,.053,limestone,5)
       if(j< -1||j>1)continue
       const u=j*bay
       B(u,10.657,.279,bay-.111,.191,.833,stone)
       for(let s of S)for(let y of [10.746,10.952])
         B(u+s*.818,y+.259,.445+s*.006,1.727,.124,.516,stone,0,0,-s*.316)
     }
     B(0,5.817,.396,w,.397,.93,stone)
     for(let i=-30;i<=30;i++){
       B(i*.184,6.482,.819,.026,.962,.033,iron)
       B(i*.184,6.519,.821,.069,.069,.069,iron,0,0,pi*.25)
     }
     for(let y of [6.101,6.85,7])B(0,y,.822,11.14,.047,.067,iron)
   })
   street(63.368,22.411,58.267,22.398,4.67,w=>portal(0,w-.276,4.277,20))
 }
 function mass(id){
   const [height,count,H,style,bay]=lots[id]
   const poly=b.members[id]?.map(local)
   if(!poly?.length)return
   // Merge redundant survey vertices, keeping the corner bevel at Fifth.
   let change=true
   while(change&&poly.length>3){
     change=false
     for(let j=0;j<poly.length;j++){
       const [x,z]=poly[j],[a,c]=poly[(j+1)%poly.length],[p,r]=poly[(j+poly.length-1)%poly.length]
       if(Math.hypot(a-x,c-z)<.08||Math.abs((x-p)*(c-r)-(z-r)*(a-p))<.061*Math.hypot(a-p,c-r)){
         poly.splice(j,1);change=true;break
       }
     }
   }
   const a=poly.reduce((v,[x,z],i)=>{const [p,r]=poly[(i+1)%poly.length];return v+x*r-z*p},0)
   if(a>0)poly.reverse()
   const X=poly.map(p=>p[0]),Z=poly.map(p=>p[1])
   const u=(Math.max(...X)+Math.min(...X))*.5,v=(Math.max(...Z)+Math.min(...Z))*.5
   const base=level(u,Math.abs(13-Math.max(...Z))<Math.abs(13-Math.min(...Z))?Math.max(...Z):Math.min(...Z))
   const sty=style,metal=sty===5,gothic=sty===4
   const trim=metal?0x879499:gothic?0xc7ac88:0xb8ac99
   const face=sash(k,style),step=(height-H)/(count-1)
   function cornice(w,h,d,glow){
     B(0,h,.071,w+.038,d,.243,glow?limestone:trim)
     if(near){
       B(0,h-d*.51,.102,w+.067,d*.21,.306,0x6e645a)
       B(0,h+d*.5,.177,w+.106,d*.233,.461,glow?limestone:trim)
     }
   }
   function tier(p,lo,hi,rows,first,last){
     const h=hi-lo
     const roof=new T.BufferGeometry()
     const pos=p.flatMap(([x,z])=>[x,hi,z])
     const idx=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]).flat()
     idx.reverse()
     roof.setAttribute('position',new T.Float32BufferAttribute(pos,3));roof.setIndex(idx)
     add(roof,0x666361)
     for(let i=0;i<p.length;i++){
       let [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
       let w=Math.hypot(X-x,Z-z)
       if(w<.023)continue
       const angle=Math.atan2(z-Z,X-x),n=Math.max(1,round(w/bay)),W=w/n
       const along=(x+X)/2,across=(z+Z)/2
       const outward=cos(angle),east=sin(angle)
       const front=(across<6&&across>0&&outward>.9)||(across>21&&across<25&&outward<-.9)
       const avenue=(along<-166&&east<-.9)||(along>-43&&along<-38&&east>.9)||(along>-16&&along<-13&&east<-.9)
       const publicSide=front||avenue||across< -54
       G(along,0,across,angle,()=>{
         if(first){
           P(0,H*.5-1.302,-.091,w,H+2.634,near&&publicSide?stone:trim)
         }
         if(publicSide||w>4){
           sheet(0,(lo+hi)/2,0,w,h,face,0,0,n/3,rows/4)
         }else P(0,(lo+hi)/2,0,w,h,trim)
         if(!mid||!publicSide)return
         if(last||!metal)cornice(w,hi-.158,.271,true)
         if(first&&!metal)cornice(w,lo+.127,.256)
         if(w<3)return
         if(!metal&&rows>=5)cornice(w,lo+step*2,.172)
         if(!near)return
         for(let j=0;j<=n;j++){
           const x=(j-n*.5)*W
           if(metal){
             B(x,(lo+hi)*.5,.103,.049,h,.286,0x838c90)
             if(j%6===0)B(x,(lo+hi)/2,.242,.129,h,.377,0x8c989e)
           }else{
             if(!j||j===n)continue
             const r=gothic?.261:.184
             B(x,(lo+hi)/2,.061,r,h,.192,gothic||sty===2?trim:sty===1?0x884d39:0xb6a692)
             if(gothic||sty===2){
               B(x,(lo+hi)/2,.154,.094,h,.127,trim)
               B(x,lo+step*2-.347,.189,.436,.344,.267,limestone)
             }
           }
         }
         if(metal){
           for(let t=0;t<rows;t+=2)B(0,lo+step*t,.081,w,.087,.264,0x849098)
           return
         }
         if(gothic){
           for(let j=0;j<n;j++){
             const x=(j+.5-n*.5)*W
             for(let q of [1,2,rows-2,rows-1]){
               const y=lo+q*step
               for(const s of S){
                 const left=x+s*(W*.403)
                 R(left,y+.307,.206,left,y+step*.708,.206,.083,trim,6)
                 R(left,y+step*.708,.206,x,y+step*.988,.206,.077,limestone,6)
                 B(x+s*.541,y+.058,.198,.386,.382,.16,limestone,0,0,pi*.25)
                 B(x+s*.541,y+.058,.302,.189,.189,.082,0x936c50,0,0,pi*.25)
               }
               B(x,y+.122,.096,W-.18,.139,.308,trim)
             }
             for(let q=4;q<rows-2;q+=2)B(x,lo+q*step,.088,W-.09,.134,.248,limestone)
             B(x+W*.5,hi,.078,.228,1.828,.278,trim)
           }
         }else if(front||avenue){
           for(let j=0;j<n;j++){
             let x=(j+.5-n*.5)*W
             for(let f=0;f<Math.min(rows,3);f++){
               let y=lo+step*f
               B(x,y+.536,.097,W*(sty===2?.879:.761),.137,.329,trim)
               B(x,y+step-.536,.079,W*.759,.121,.182,trim)
             }
           }
         }
       })
     }
   }
   G(0,base,0,0,()=>{
     let slices=id==='1035328'?[[15,1],[4,.866],[3,.709]]:
       id==='1035322'?[[14,1],[5,.859],[4,.72]]:
       id==='1035326'?[[12,1],[4,.814]]:
       id==='1085972'?[[7,1],[28,.946]]:
       [[count-1,1]]
     let y=H
     for(let j=0;j<slices.length;j++){
       const [levels,r]=slices[j],hi=y+levels*step
       const p=poly.map(([x,z])=>[u+(x-u)*r,v+(z-v)*r])
       tier(p,y,hi,levels,!j,j===slices.length-1)
       y=hi
     }
     if(!mid)return
     const roomX=metal?-73:id==='1035330'?-145:u
     const roomZ=id==='1035330'?-5:v
     B(roomX,height+1.147,roomZ,Math.min(10,(Math.max(...X)-Math.min(...X))*.477),2.32,6,0x726a60)
     if(near&&count>10){
       for(let i=0;i<4;i++)B(roomX+1.55*(i-1.5),height+2.49,roomZ,1.21,.39,1.881,0x81817c)
     }
   })
 }
 G(b.x,0,b.z,b.ry,()=>{
   if(window.LibraryHotel)window.LibraryHotel.build(k,b,lod)
   window.LibraryCorners?.build(k,b,lod)
   window.LibraryMadison?.build(k,b,lod)
   if(near)phases(function libraryWaySigns(){art=signage(k)},function plaqueAtlas(){bronzePanels(k)})
   phases(...bins.map(id=>function libraryWayTower(){if(id!=='1035332'&&!window.LibraryCorners?.bins.has(id)&&!window.LibraryMadison?.bins.has(id))mass(id)}))
   if(mid)phases(ground)
   if(near)phases(paving)
 })
}}
})()

