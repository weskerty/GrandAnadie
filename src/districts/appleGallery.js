'use strict'
;(()=>{
// Store fixtures and products. Use the same plan for furniture, collision,
// soft contact shading and the visitors' circulation paths. Y=0 at the
// terrazzo. The glass cube and the supporting columns are in appleFifth.
const {PI,cos,sin,hypot,max,min,abs,floor,round}=Math
const tau=2*PI,Q=PI/2,S=[-1,1]
const blonde=0xd9b383,edge=0xc29867,maple=0xe5c399,oak=0xb2834d
const black=0x151617,graphite=0x444746,silver=0xdedede,paper=0xfffcf4
const amber=0x985729,ivory=0xf8f8f4,trim=0x807567
const pedestal=.747,tableW=1.121,full=5.274,short=3.248,spacing=2.638
const tables=[],trees=[],stools=[],forum=[]
for(let s of S){
   for(let z of [-3.522,-1.174,1.174,3.522])trees.push([s*5.262,z])
   for(let z of [-2.597,2.597])tables.push({x:s*spacing*3,z,l:short,family:z<0?'mac':'pad'})
}
for(let z of [-17.23,-9.281,9.281,17.23])for(let i=-3;i<=3;i++){
   const x=i*spacing
   if(z< -14&&abs(i)<2)continue
   const seats=z< -14||abs(z)<13&&abs(i)===3
   let family=z< -14?'genius':z<0?['pad','desktop','phone','watch','phone','laptop','pad'][i+3]
      :z<14?['laptop','pad','phone','watch','phone','pad','laptop'][i+3]
      :['desktop','laptop','pad','phone','pad','laptop','desktop'][i+3]
   tables.push({x,z,l:full,seats,family})
   if(seats)for(let s of S)for(let j=-4;j<=4;j++){
      const side=x+s*.951
      if(abs(side)>5.962&&abs(side)<7.198&&abs(i)===2)continue
      stools.push([side,z+.581*j])
   }
}
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=i*1.917,z=-17.23+1.764*j
   for(let [u,v,a] of [[-.464,-.346,-.079],[.246,-.373,.163],[.063,.386,-.112]])
      forum.push([x+u,z+v,a+.117*sin(i*4+j*8+v)])
}
function block(x,z){
   const X=abs(x),Z=abs(z)
   if(X>10.773||z>20.639&&X<1.917||z< -21.081&&min(X,abs(X-7.873))<(X<4.3?4.21:1.126))return true
   if(Z<4.513&&X>4.232&&X<6.271){
      const d=hypot(X-5.262,min(abs(Z-1.174),abs(Z-3.522)))
      if(d<.917)return true
   }
   if(Z>5.53&&Z<20.35||Z<4.593&&X>6.96){
      for(const t of tables){
         if(abs(t.x-x)<.721&&abs(t.z-z)<t.l*.5+.154)return true
      }
      if(X>3.964&&Z>6.528)for(const [a,b] of stools)if((a-x)**2+(b-z)**2<.111)return true
      if(X<2.986&&z< -14.494)for(const [a,b] of forum)if(abs(a-x)<.381&&abs(b-z)<.381)return true
   }
   return false
}
function ambient(fall){
   for(let {x,z,l} of tables){
      fall(x,z,1.142,l*.752,.454)
      for(let i=-1;i<=1;i++)fall(x,z+i*l*.301,.832,l*.3,.211)
      for(let s of S)for(let t of S)fall(x+s*(tableW*.5-.078),z+t*(l*.5-.138),.297,.327,.847)
   }
   for(let [x,z] of trees){fall(x,z,1.18,1.181,.791);fall(x,z,.918,.927,.932)}
   for(let [x,z] of stools)fall(x,z,.394,.394,.64)
   for(let [x,z] of forum)fall(x,z,.473,.471,.866)
   for(let s of S)for(let i=-3;i<=3;i++)fall(11.309*s,i*5.97,1.176,5.136,.478)
}

const art={
   forum:[3,3,1018,506,5],leaf:[1026,2,506,249,13],vine:[1026,258,506,249,13],
   light:[3,515,762,378,5],dark:[771,515,762,378,5],
   moss:[772,1156,759,375,13],
   phone:i=>[i%6*128+3,899,122,250,5],
   desktop:i=>[768+i%3*256+3,899,250,185,5],
   title:i=>[769+i*256,1091,251,57],
   label:i=>[(i%3)*256+3,1155+128*floor(i/3),250,122],
   keyboard:[3,1411,250,122],watch:[263,1415,114,114,5],
   bands:[390,1414,181,111]
}


function atlas(k){
 const random=k.rng(176259)
 return k.tex(1536,2048,g=>{
   function tile(x,y,w,h,bg,fn){
      k.phases(function storeArtwork(){
         g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
         if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
         fn(w,h)
         g.restore()
      })
   }
   function rect(x,y,w,h,fill,r=0){
      g.fillStyle=fill
      if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
      else g.fillRect(x,y,w,h)
   }
   function ellipse(x,y,w,h,a,c){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
   }
   function text(t,x,y,n,c='#151517',weight=600,align='center'){
      g.fillStyle=c;g.textAlign=align;g.font=weight+' '+n+'px Arial, sans-serif';g.fillText(t,x,y)
   }
   function gradient(w,h,...colors){
      const v=g.createLinearGradient(0,0,w,h)
      colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c))
      return v
   }
   function glint(x,y,r,center,edge){
      const t=g.createRadialGradient(x,y,0,x,y,r)
      t.addColorStop(0,center);t.addColorStop(1,edge)
      ellipse(x,y,r,r,0,t)
   }
   // Original session poster and device wallpapers. These are drawn
   // into the same small page as display labels and foliage.
   tile(0,0,1024,512,'#07070a',()=>{
      glint(710,260,298,'#32184a','#07070a00')
      const flow=gradient(947,86,'#ff8e30','#ee495e','#9916ea','#268dfe','#79eaf4')
      for(let j=0;j<59;j++){
         const t=j/58
         g.beginPath();g.moveTo(455+t*54,506)
         g.bezierCurveTo(490-t*132,354,604+t*82,404,689+t*69,191)
         g.bezierCurveTo(776+t*86,-20,910,250+t*285,1090,75+t*152)
         g.lineWidth=j%7===1?3.225:1.34;g.strokeStyle=flow;g.stroke()
      }
      g.save();g.translate(734,249);g.rotate(-.31)
      const col=gradient(169,155,'#ff8f45','#f6685b','#b631de','#2766ff')
      for(let j=0;j<3;j++){
         const x=-101+j*18,y=-155+j*13
         g.lineWidth=j===2?6:3;g.strokeStyle=j===2?'#ffdeec':col;g.beginPath();g.roundRect(x,y,158,288,26);g.stroke()
      }
      g.restore()
      text('Today at Apple',66,218,59,'#fff',600,'left')
      text('Photo Walk',67,273,35,'#f2f3f6',500,'left')
      text('Fifth Avenue',68,309,25,'#aeb5ca',400,'left')
      text('New York',68,445,22,'#eeeef4',500,'left')
   })
   function branch(seed){
      const hue=seed?91:71
      function twig(x,y,a,d,l){
         const bx=x+l*cos(a),by=y+l*sin(a)
         g.strokeStyle=seed?'#5d532e':'#695c43'
         g.beginPath();g.moveTo(x,y);g.lineTo(bx,by);g.lineWidth=1.05+d;g.stroke()
         if(d>0){
            twig(bx,by,a+.16*(random()-.45),d-1,l*.822)
            twig(bx,by,a+.772,d-1,l*.704)
            twig(bx,by,a-.605,d-1,l*.726)
         }else for(let j=0;j<7;j++){
            const t=random()*tau,r=random()*26,u=bx+r*cos(t),v=by+r*sin(t)
            const h=hue+random()*17,s=24+random()*26,b=11+random()*25+.086*(198-v)
            const c='hsl('+h+','+s+'%,'+b+'%)'
            ellipse(u,v,11+8*random(),3.2+4.1*random(),t,c)
            ellipse(u,v-1,8,.818,t,'rgba(233,246,168,.41)')
         }
      }
      for(let j=-2;j<=2;j++)twig(34,131,.151*j,3,124-20*abs(j)+random()*11)
   }
   tile(1024,0,512,256,null,()=>branch(false))
   tile(1024,256,512,256,null,()=>branch(true))
   function poster(light){
      const tone=light?'#262629':'#f7f7f9'
      text(light?'iPad':'iPhone',354,78,54,tone)
      text(light?'Make something.':'Explore the collection.',354,113,22,tone,400)
      g.save();g.translate(369,246);g.rotate(-.32)
      const colors=light?['#9cadff','#efb19d','#e3db91','#deb5ec']:['#617793','#33383c','#937783','#c8c7c2','#827a5e']
      const n=colors.length
      for(let j=0;j<n;j++){
         const x=(j-(n-1)*.5)*109,y=0,c=colors[j]
         rect(x-82,y-62,168,271,'#202124',17)
         rect(x-79,y-59,164,264,gradient(225,105,'#fff',c,'#212222'),16)
         rect(x-75,y-55,155,255,c,14)
         if(!light){
            rect(x-68,y-48,74,77,'rgba(246,246,255,.28)',16)
            for(let [u,v] of [[-49,-25],[-49,5],[-17,-12]]){
               ellipse(x+u,y+v,15,15,0,'#b5bcc4')
               ellipse(x+u,y+v,13,13,0,'#171719')
               ellipse(x+u,y+v,8,8,0,'#090916')
               ellipse(x+u-4,y+v-4,4,4,0,'#36365a')
            }
         }else ellipse(x-56,y-36,9.87,9.87,0,'#24242a')
      }
      g.restore()
   }
   tile(0,512,768,384,'#f8f8fb',()=>poster(true))
   tile(768,512,768,384,'#080709',()=>poster(false))
   const palette=[['#5ed9f9','#0883cf','#09142e'],['#ffa549','#e12a56','#331538'],['#91f0b3','#1fbc92','#042f29'],
      ['#f9a1ef','#be41d7','#240968'],['#fcdebd','#bea294','#2c2634'],['#6f95fe','#3055b1','#0a133e']]
   function screen(w,h,i){
      const [a,b,c]=palette[i]
      rect(0,0,w,h,gradient(w,h,a,b,c))
      g.save();g.translate(w*.5,h*.43)
      for(let j=-2;j<=2;j++){
         const a1=j*.618+.16*i
         const v=g.createLinearGradient(-w*.51,0,w*.51,0)
         v.addColorStop(0,c);v.addColorStop(.45,b);v.addColorStop(.8,a);v.addColorStop(1,c)
         ellipse(w*.212*j,h*.193*j,w*.734,h*.216,a1,v)
      }
      g.restore()
      if(h>w){
         text('9:41',w*.5,58,33,'white',500)
         rect(w*.5-17,8,34,9,'#080808',5)
         rect(38,h-13,w-76,3,'white',2)
      }else{
         rect(0,0,w,8,'#ffffff88')
         rect(37,h-25,w-74,21,'#ffffff66',9)
         for(let j=0;j<11;j++)rect(44+j*15.71,h-21,13,13,['white','#09b4fb','#f4603c','#15ac69','#181820','#c7ef4d'][j%6],3)
      }
   }
   for(let i=0;i<6;i++)tile(128*i,896,128,256,'#111', (w,h)=>screen(w,h,i))
   for(let i=0;i<3;i++){
      tile(768+256*i,896,256,192,'#111',(w,h)=>screen(w,h,1+i*2))
      tile(768+256*i,1088,256,64,'#faf9f7',()=>text(['Accessories','Audio','Apple Watch'][i],128,43,28,'#282824',500))
   }
   for(let i=0;i<6;i++)tile(256*(i%3),1152+128*floor(i/3),256,128,'#fffdfa',()=>{
      text(['iPhone','iPad','MacBook Air','iMac','Apple Watch','Genius Bar'][i],17,41,24,'#202124',600,'left')
      const motto=['Camera. Colour.','Take a closer look.','Find your finish.','A closer look.','Try on a band.','How can we help?'][i]
      text(motto,18,69,16,'#646464',500,'left')
      text('Learn more',18,102,14,'#2864b1',500,'left')
      for(let j=0;j<4;j++)ellipse(149+j*24,96,9,9,0,['#5b5952','#e5d0ba','#373646','#eddcec'][j])
   })
   tile(0,1408,256,128,'#d7d8d8',()=>{
      for(let i=0;i<5;i++)for(let j=0;j<14;j++)rect(5+j*17.62,6+i*23.2,15.64,20.93,'#252526',2)
   })
   tile(256,1408,128,128,'#0b0d11',()=>{
      for(let i=0;i<3;i++){
         g.lineWidth=11;g.strokeStyle=['#fa334e','#73e457','#73cdec'][i]
         g.beginPath();g.arc(64,64,48-13*i,-1.5,3.6-.614*i);g.stroke()
      }
   })
   tile(384,1408,192,128,'#fdfdfd',()=>{
      const colors=['#e1d3bb','#908f8c','#eca54a','#b75939','#61433e','#3b3437','#5b647f','#414e46']
      for(let i=0;i<8;i++)rect(8+22*i,9,16,110,colors[i],8)
   })
   for(let i=0;i<2;i++)tile(576,1408+i*64,192,64,'#f8f6f4',()=>{
      text(i?'59th Street':'58th Street',98,42,24,'#232325',500)
   })
   for(let i=0;i<veneers.length;i++)tile(i*192,1536,192,512,null,(w,h)=>veneer(g,w,h,veneers[i],i>=6?short:full,random))
   tile(768,1152,768,384,'#142c13',()=>{
      for(let j=0;j<3754;j++){
         const x=768*random(),y=384*random(),a=random()*tau
         const m=31+14*sin(x*.037)*sin(y*.031)+31*random()-y*.061
         ellipse(x,y,5+random()*9,2+random()*5,a,'hsl('+(79+random()*41)+',49%,'+m+'%)')
         if(j%7===0)ellipse(x,y,6,1,a,'#c7dc75')
      }
   })
 })
}


// Every bench uses the same pose definitions for both actual devices
// and the small soft footprints on the top veneer.
const patterns={
 phone:[9,.319,.192,.139,0],pad:[7,.311,.319,.235,1],
 laptop:[5,.293,.391,.379,2],desktop:[4,.244,.442,.292,3],
 watch:[4,.259,.657,.424,4],genius:[2,.243,.279,.217,5]
}
function devices(family,l,fn){
   const [n,x,w,d,id]=patterns[family]
   const count=round(n*l/full)
   for(let s of S)for(let i=0;i<count;i++){
      const pos=(i+.5-count*.5)*(l-.217)/count
      fn(x*s,pos,s,w,d,id,i)
   }
}
function veneer(g,w,h,family,l,rand){
   rect(0,0,w,h,'#dec09b')
   for(let i=0;i<597;i++){
      const x=w*rand(),y=h*rand()
      g.beginPath();g.moveTo(x,y)
      g.strokeStyle=rand()>.56?'rgba(251,236,175,.208)':'rgba(97,54,15,.072)'
      g.lineWidth=.19+.79*rand()
      g.bezierCurveTo(x+rand(),y+27,x-2,y+33,x+rand()*3-1,y+182)
      g.stroke()
   }
   function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function halo(x,y,w,h,a){
      g.save();g.translate(x,y);g.scale(w,h)
      const v=g.createRadialGradient(0,0,0,0,0,1)
      v.addColorStop(0,'rgba(47,23,7,'+a+')')
      v.addColorStop(.512,'rgba(70,43,17,'+a*.416+')')
      v.addColorStop(1,'rgba(62,41,21,0)')
      rect(-1,-1,2,2,v);g.restore()
   }
   devices(family,l,(x,z,s,W,D,id)=>{
      const X=w*(.5+x/tableW),Y=h*(.5+z/l)
      halo(X,Y,w*D/tableW,h*W/l,.544)
      if(id===4||id===2){
         for(let j of S)halo(X,Y+j*h*W/l*.261,w*D*.62/tableW,h*W*.665/l,.562)
      }
      if(id===0)halo(X,Y,w*.056/tableW,h*.091/l,.621)
   })
}
const veneers=['phone','pad','laptop','desktop','watch','genius','pad','laptop']
function benches(room){
   const {instances,G,F,B}=room
   for(let l of [short,full]){
      const runs=tables.filter(t=>t.l===l).map(t=>[t.x,0,t.z,0])
      instances('Maple product tables',runs,({B,F})=>{
         B(0,pedestal-.041,0,tableW,.077,l,edge,11)
         B(0,pedestal-.092,0,tableW-.068,.039,l-.085,oak,11)
         for(let x of S)for(let z of S){
            const X=x*(tableW/2-.078),Z=z*(l/2-.138)
            B(X,.344,Z,.107,.666,.104,blonde,11)
            B(X,.022,Z,.091,.044,.091,0x433b32,2)
         }
         for(let x of S)B(x*(tableW*.5-.119),pedestal-.127,0,.043,.052,l-.326,edge,11)
      })
   }
   for(let {x,z,l,family} of tables){
      const j=family==='mac'?7:l===short?6:veneers.indexOf(family)
      const w=tableW*.5-.003,r=l*.5-.002
      F([x-w,pedestal,z+r],[x+w,pedestal,z+r],[x+w,pedestal,z-r],[x-w,pedestal,z-r],[4+192*j,1540,184,504,11])
   }
   instances('Genius Bar counter stools',stools.map(([x,z])=>[x,0,z,0]),({R,lathe})=>{
      lathe(0,0,0,[[0,.405],[.193,.405],[.205,.414],[.206,.431],[.194,.442],[0,.442]],blonde,11,14)
      for(let i=0;i<4;i++){
         const a=Q*i+.78,b=a+Q
         R(.188*cos(a),.012,.188*sin(a),.129*cos(a),.408,.129*sin(a),.011,0xc8c7c3,2,5)
         R(.17*cos(a),.12,.17*sin(a),.17*cos(b),.12,.17*sin(b),.008,0xb1b1b2,2,5)
      }
   })
   instances('Forum nesting boxes',forum.map(([x,z,a])=>[x,0,z,a]),({B,R})=>{
      B(0,.416,0,.437,.036,.438,blonde,11)
      B(0,.024,0,.436,.028,.439,oak,11)
      for(let s of S)B(s*.201,.218,0,.032,.369,.438,blonde,11)
      B(0,.217,-.196,.372,.364,.03,oak,11)
      B(0,.217,.128,.365,.351,.067,0xad6537,14)
      B(0,.326,.163,.125,.039,.007,black)
      for(let s of S)R(.062*s,.325,.159,.062*s,.325,.168,.019,black,0,8)
   })
}
function merchandise(room){
   const {G,F,B,panel,instances}=room
   const items=Object.fromEntries(Object.keys(patterns).map(t=>[t,[]]))
   let serial=0
   for(const t of tables){
      const family=t.family==='mac'?'laptop':t.family
      const {x,z,l}=t
      devices(family,l,(u,v,s,w,d,id,index)=>{
         const a=s*Q,X=x+u,Z=z+v,num=serial++
         const pose=[X,pedestal,Z,a]
         items[family].push(pose)
         G(...pose,()=>{
            function screen(w,h,y,z,tilt,tone){
               const x=w*.5,t=h*.5*cos(tilt),b=h*.5*sin(tilt)
               F([-x,y-t,z-b],[x,y-t,z-b],[x,y+t,z+b],[-x,y+t,z+b],tone)
            }
            function flat(X,Y,Z,w,h,art){
               const t=w*.5,u=h*.5
               F([X-t,Y,Z+u],[X+t,Y,Z+u],[X+t,Y,Z-u],[X-t,Y,Z-u],art)
            }
            if(family==='phone'){
               screen(.067,.139,.099,.027,-.314,art.phone(num))
            }else if(family==='pad'){
               screen(.173,.217,.114,.012,-.533,art.phone(num))
            }else if(family==='laptop'){
               screen(.299,.188,.119,-.112,-.328,art.desktop(num))
               flat(0,.018,-.003,.263,.105,art.keyboard)
            }else if(family==='desktop'){
               screen(.483,.268,.267,.005,-.096,art.desktop(num))
               flat(0,.013,.213,.286,.096,art.keyboard)
            }else if(family==='watch'){
               flat(.083,.046,.002,.309,.184,art.bands)
               screen(.038,.043,.089,.056,-.431,art.watch)
            }else{
               flat(0,.012,.002,.199,.249,art.phone(num))
            }
            if(index%3===0||family==='genius'){
               const side=family==='phone'?.153:family==='pad'?.211:family==='watch'?.373:family==='desktop'?.434:family==='genius'?.248:.31
               B(side,.007,.103,.137,.011,.081,ivory)
               flat(side,.014,.103,.132,.074,art.label(id))
            }
         })
      })
   }
   instances('Phones and charging docks',items.phone,({B,R})=>{
      B(0,.008,.003,.071,.016,.074,ivory)
      B(0,.042,-.016,.038,.069,.019,silver,2,0,-.314)
      B(0,.097,.018,.077,.151,.009,0x303135,2,0,-.314)
      B(0,.098,.023,.074,.147,.003,black,0,0,-.314)
      B(-.026,.132,.003,.016,.031,.006,graphite,2,0,-.314)
      R(0,.012,-.041,.021,.004,-.093,.0032,ivory,0,4)
   })
   instances('Tablets on folios',items.pad,({B})=>{
      B(0,.006,-.028,.179,.011,.185,0x858687,14)
      B(0,.065,-.075,.173,.153,.016,0x4d5052,14,0,.628)
      B(0,.111,.005,.189,.231,.012,0x202322,0,0,-.533)
      B(.067,.116,-.017,.015,.214,.007,silver,2,0,-.533)
   })
   instances('Laptops',items.laptop,({B})=>{
      B(0,.008,-.011,.316,.015,.221,silver,2)
      B(0,.016,.069,.117,.003,.056,0xb1b2b3)
      B(0,.117,-.119,.318,.207,.009,silver,2,0,-.328)
      B(0,.118,-.115,.314,.201,.003,black,0,0,-.328)
   })
   instances('Desktop displays',items.desktop,({B,R})=>{
      B(0,.007,-.044,.172,.013,.166,0xd2d8d9,2)
      B(0,.134,-.069,.087,.257,.027,silver,2,0,.138)
      B(0,.244,-.014,.518,.338,.024,0xccd3d2,2,0,-.096)
      B(0,.267,.001,.492,.287,.005,0xf5f4f1,0,0,-.096)
      B(0,.006,.212,.298,.011,.106,ivory)
      B(.209,.012,.212,.055,.02,.078,ivory,4)
   })
   instances('Watches and band trays',items.watch,({B})=>{
      B(0,.015,0,.531,.031,.31,edge,11)
      B(0,.034,0,.498,.016,.274,0xb78f70,14)
      B(-.165,.052,0,.149,.017,.218,blonde,11)
      B(-.165,.089,0,.027,.064,.034,silver,2)
      B(-.165,.116,.017,.043,.119,.012,graphite,14,0,-.431)
      B(0,.088,.046,.049,.052,.015,black,2,0,-.431)
      B(0,.066,.018,.028,.066,.031,0xb9babc,2,0,.525)
   })
   instances('Support tablets',items.genius,({B})=>{
      B(0,.006,0,.221,.011,.271,black,2)
   })
}


function grove(k,room){
   const {instances}=room
   const p=trees.map(([x,z],i)=>[x,0,z,2.39996*i])
   const poses=trees.map(([x,z],i)=>[x,0,z,2.39996*i,1+.013*sin(i*1.8),.992+.061*cos(i*.81),1+.034*sin(i*.68)])
   const foliage=[]
   const rng=k.rng(39201)
   function sprays(x,y,z,a,w,h,n){
      for(let j=0;j<n;j++){
         const t=a+tau*rng(),d=.046+.254*rng(),c=cos(t),s=sin(t)
         const X=x+d*c,Y=y+.156*(rng()-.5),Z=z+d*s
         const width=w*(.63+.683*rng()),height=h*(.721+.62*rng())
         const u=.5*width*cos(t),v=.5*width*sin(t),r=(rng()-.5)*2.4
         const a1=[-s*sin(r)*height*.5,cos(r)*height*.5,c*sin(r)*height*.5]
         const D=(.08+.161*rng())*(rng()>.5?1:-1)
         const corner=(i,j)=>[X+i*u+j*a1[0],Y+j*a1[1]+i*D,Z+i*v+j*a1[2]]
         foliage.push([corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),rng()>.314?art.leaf:art.vine])
      }
   }
   instances('Tree seats',p,({lathe,R})=>{
      lathe(0,0,0,[[.511,.011],[.588,.031],[.637,.073],[.659,.133],[.667,.313],[.667,.384],[.641,.393]],ivory,0,26)
      lathe(0,0,0,[[.642,.382],[.667,.398],[.659,.442],[.629,.467],[.583,.477],[.364,.477],[.315,.46],[.311,.38]],0xb36a3b,14,28)
      lathe(0,0,0,[[.303,.385],[.318,.448],[.293,.46],[.276,.411],[.271,.36]],0xe6e5df,0,24)
      R(0,.332,0,0,.387,0,.288,0x463825,17,20)
   })
   instances('Grove trunks',poses,({R})=>{
      R(0,.34,0,.063,1.482,.038,.056,0x969081,17,10,.042)
      R(.063,1.428,.038,-.035,2.662,-.091,.045,0x817560,17,9,.035)
      R(-.035,2.615,-.091,-.069,3.451,-.101,.035,0x7c7158,17,7,.021)
      for(let i=0;i<15;i++){
         const a=2.39996*i,h=1.67+i*.073
         const t0=min(1,max(0,(h-1.428)/1.234)),t1=max(0,(h-2.615)/.836)
         const x=.063-.098*t0-.034*t1,z=.038-.129*t0-.01*t1
         const d=.309+.169*rng(),t=.526+.296*rng()
         const X=x+d*cos(a),Z=z+d*sin(a)
         R(x,h,z,X,h+t,Z,.0215,0x7e725e,17,6,.013)
         for(let j of S){
            const b=a+j*(.386+rng()*.794),w=.231+.205*rng(),l=.314+.327*rng()
            const u=X+w*cos(b),v=Z+w*sin(b),y=h+t+l
            R(X,h+t,Z,u,y,v,.015,0x696047,17,5,.006)
            sprays(u,y,v,b,.713,.458,8)
         }
      }
      sprays(0,3.55,0,.37,.854,.498,22)
   })
   instances('Grove crowns',poses,({F})=>{for(const nodes of foliage)F(...nodes)})
}

function wallFixtures(k,room){
   const {G,R,B,panel,F,frame,instances}=room
   const frames=[],cases=[],packs=[],pods=[],strips=[],display=[],green=[]
   const colors=[0xf4ede9,0xe2ddd4,0xd2bc91,0xa79276,0xdfa46c,0xf45a42,0xe74747,0xa12431,
      0xd89992,0xebba93,0xf3d85d,0x7b985f,0x415845,0x5da397,0x5e8dd2,0x364367,0x503c64,0x222536]
   for(let s of S)for(let i=-3;i<=3;i++){
      const base=11.47*s,ry=-s*Q,a=abs(i),z=(a===3&&s>0?5.744:5.946)*i
      const pose=[base,0,z,ry]
      frames.push(pose)
      const put=(u,y,d,c=0xffffff)=>[base-s*d,y,z+s*u,ry,1,1,1,c]
      if(i===0){
         green.push(pose)
         continue
      }
      if(a===2){
         display.push(pose)
         G(...pose,()=>{
            panel(0,1.565,.216,4.784,2.237,i*s>0?art.light:art.dark)
            B(0,.454,.385,4.981,.074,.254,blonde,11)
         })
         continue
      }
      const sell=a===1
      G(...pose,()=>{
         panel(0,2.491,.106,1.064,.23,art.title(sell?0:i<0?1:2))
         for(let j=-2;j<=2;j++)B(1.214*j,1.343,.094,.008,2.153,.019,0x9a8c77)
      })
      for(let j=0;j<5;j++){
         strips.push(put(0,.376+.408*j,.255))
         const n=sell?18:15
         for(let h=0;h<n;h++){
            const u=(h+.5-n/2)*4.692/n
            const y=.397+j*.408
            if(sell){
               const color=colors[(h+(j%2)*2+(i<0?8:0))%colors.length]
               cases.push(put(u,y,.307,color))
            }else{
               packs.push(put(u,y,.281))
               pods.push(put(u,y+.127,.349,colors[(h+3*j)%colors.length]))
            }
         }
      }
   }
   instances('Avenues · recessed bays',frames,({B,frame})=>{
      B(0,1.557,.055,5.171,2.378,.068,0xe1d5c1,10)
      frame(0,1.541,.249,5.327,2.541,.081,.448,edge,11)
      frame(0,1.541,.486,5.338,2.548,.023,.021,0x745b43,2)
      B(0,2.749,.309,5.169,.044,.278,0xffedd4,12)
      B(0,.301,.534,5.338,.094,.278,blonde,11)
      B(0,.158,.344,5.218,.259,.384,0xa9794a,11)
      B(0,.043,.374,5.087,.078,.196,0x443d33,2)
   })
   instances('Avenues · wall lights',display,({B,frame})=>{
      frame(0,1.57,.156,4.897,2.338,.053,.117,0x76604e,2)
      B(0,2.711,.389,4.991,.034,.131,0xfff1de,12)
   })
   instances('Avenues · accessory shelves',strips,({B})=>{
      B(0,0,.032,4.883,.035,.36,maple,11)
      B(0,-.019,.178,4.827,.006,.026,0xffefdd,12)
   })
   instances('Cases',cases,({B})=>{
      B(0,.129,0,.135,.216,.034,0xeeeeef,14)
      B(-.033,.194,.021,.052,.053,.008,0x252526)
      B(0,.014,-.011,.083,.024,.078,0xb5b5b8,2)
   })
   instances('White cartons',packs,({B})=>{
      B(0,.133,0,.176,.266,.12,0xf9fafb)
      B(0,.024,.061,.101,.005,.004,0x777878)
      B(0,.272,0,.036,.025,.013,0xc3c3c1)
   })
   instances('Accessory swatches',pods,({B})=>{
      B(0,0,0,.074,.136,.009,0xd6d5dc,0)
   })
   instances('Living wall · base foliage',green,({panel})=>{
      panel(0,1.569,.187,5.219,2.342,art.moss)
   })
   const rng=k.rng(516485)
   instances('Living wall · outgrowth',green,({F})=>{
      for(let i=0;i<502;i++){
         const x=rng()*4.97-2.48,h=.548+rng()*2.011,z=.218+rng()*.209
         const d=.149+rng()*.139,t=.066+rng()*.137,a=(rng()-.5)*.231
         F([x-d,h-t+a,z],[x+d,h-t-a,z+.079],[x+d,h+t-a,z+.008],[x-d,h+t+a,z-.039],rng()>.4?art.leaf:art.vine)
      }
   })
}
function forumWall(room){
   const {G,R,B,panel,F,frame}=room
   // The northern slab carries the video wall. The opposite end has
   // a set of pale maple doors behind the service counter.
   B(0,2.152,-21.537,7.963,3.659,.349,0x3b3b3b,2)
   frame(0,2.152,-21.331,7.991,3.689,.046,.047,0x121214)
   panel(0,2.154,-21.302,7.905,3.609,art.forum)
   for(let s of S){
      B(7.873*s,1.927,-21.501,2.036,3.861,.345,0x765638,11)
      frame(7.873*s,1.908,-21.328,2.021,3.817,.051,.035,0xa88969)
      for(let side of S){
         B(7.873*s+side*.477,1.817,-21.302,.934,3.616,.044,edge,11)
         R(7.873*s+side*.085,.934,-21.232,7.873*s+side*.085,1.501,-21.232,.017,silver,2,6)
      }
      B(7.873*s,3.97,-21.513,.517,.194,.17,0xb73523)
      for(let i=0;i<4;i++)B(7.873*s+(i-1.5)*.086,3.97,-21.423,.038,.105,.011,paper,12)
   }
   G(0,0,21.715,PI,()=>{
      B(0,1.953,.129,7.667,3.929,.239,0x9e7e59,11)
      for(let j=-3;j<=3;j++)B(j*1.091,1.964,.271,1.082,3.868,.068,edge,11)
      B(0,1.925,.309,2.748,3.593,.024,0x6d553f)
      for(let s of S){
         B(.663*s,1.911,.351,1.317,3.422,.079,blonde,11)
         R(.163*s,.876,.437,.163*s,1.618,.437,.022,silver,2,8)
      }
      B(0,.946,.664,3.437,.092,.493,maple,11)
      B(0,.477,.681,3.281,.894,.262,blonde,11)
      for(let j of S){
         B(.867*j,1.053,.671,.17,.124,.06,0x333334,2)
         panel(.867*j,1.061,.708,.153,.092,art.desktop(j+1))
      }
   })
}
function build(k,room){
   k.phases(
      function trees(){grove(k,room)},
      function seating(){benches(room)},
      function productTables(){merchandise(room)},
      function avenues(){wallFixtures(k,room)},
      function forum(){forumWall(room)}
   )
}
// Expose the actual seat and demo positions to the shared people layer.
function site([x,z,yaw]){return [x+52.95,z-15.45,yaw]}
const staff=[
   [-6.568,-16.192,-Q],[3.876,-17.307,Q],[-6.401,-8.31,Q],[6.341,-9.867,-Q],
   [-1.129,9.724,Q],[3.682,7.949,-Q],[-3.891,18.55,Q],[6.432,16.018,-Q],
   [-6.731,2.813,-Q],[6.748,-1.747,Q],[-1.145,20.066,0],[2.034,-20.218,PI]
]
window.AppleGallery={atlas,block,ambient,build,forum:forum.map(([x,z,a])=>site([x,z,-a])),staff:staff.map(site)}
})()

