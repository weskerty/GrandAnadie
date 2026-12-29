'use strict'
// The SoHo pilot uses a straightened street grid. Keep the two façades of
// each corner in a single continuous, person-scale space. Upper floors on
// Mercer and the membrane roofs stay with the original loft renderer.
;(()=>{
const PI=Math.PI,H=PI/2,pair=[-1,1]
const {abs,cos,sin,atan2,hypot,round,floor,min,max}=Math
const phases=(k,...steps)=>k.phases?k.phases(...steps):steps.forEach(f=>f())
const rooms=new Map()
window.SohoRooms=rooms
// The cast concrete slab hides the aerial and street layers only
// beneath the walls. The public sidewalk stays at survey grade.
const pavingVoids=rooms.pavingVoids=[]
window.SohoRoomsOpening=world=>pavingVoids.length?
   '{vec2 sohoMask=('+world+');'+pavingVoids.map(([x0,z0,x1,z1,slope])=>
   'if(sohoMask.x>'+x0.toFixed(3)+'&&sohoMask.x<'+x1.toFixed(3)+
   '&&sohoMask.y>'+z0.toFixed(3)+
   (slope?'+(sohoMask.x-('+x0.toFixed(3)+'))*('+slope.toFixed(6)+')':'')+
   '&&sohoMask.y<'+z1.toFixed(3)+')discard;').join('')+'}':''
const sites=window.Landmarks??={}
function register(q){
 const {name,bin,x,z,a,w,h,d,build,walk,valid,whole}=q
 const [lon,lat]=CityGeo.inverse(x,z)
 const s=sin(a),c=cos(a)
 let ground,district
 rooms.set(bin,q)
 const site=sites[name]={
    lon,lat,north:(CityGeo.theta-a)/CityGeo.radians,w,depth:d*2,h,absoluteY:true,phased:true,phaseMid:true,
    nearRange:whole?101:83,midRange:whole?683:555,
    init(k){
       ground=k.sohoGrade??k.height?.(0,0)??0
       district=k.district
       if(q.threshold){
          const b={x,z,ry:a,w,num:q.num,zone:'soho'}
          k.rooms.push({b,d:.71,x:q.entry,w:q.door,label:q.label,accept:q.threshold})
       }
       if(!whole){
          // The detailed district has a separate flat navigation grid.
          // Register this doorway once, independently of the detail swap.
          const b={x,z,ry:a,w,num:q.num,zone:'soho'}
          k.rooms.push({b,d,x:q.entry,w:q.door,label:q.label,accept:valid})
          for(let [u,v,r] of q.blocks||[])k.block(x+u*c+v*s,z-u*s+v*c,r)
       }
    },
    build(k,b,lod=0){
       if(!whole&&lod===2){
          k.group(x,ground,z,a,()=>k.box(0,2.229,-d*.504,w-.093,4.818,d-.108,q.num===101?0x4a5153:0x37241f))
          return
       }
       k.group(x,ground,z,a,()=>build(k,q,lod))
    }
 }
 if(!whole){
    // The skyline replaces the entire compact street grid in long
    // views. Do not leave a second storefront over its full wall.
    site.prepareView=group=>{
       const show=district?.visible!==false
       for(let child of group.children)child.visible=show
    }
 }
 if(whole){
    site.bins=[bin]
    site.ignoreBins=[bin]
    site.walk=(u,v,Y)=>{
       const y=walk(u,v,Y-ground)
       if(Number.isFinite(y))return ground+y
    }
    site.block=(u,v,Y)=>valid(u,v,Y-ground)===false
 }
}

// Reusable profiles in the storefront frame, +Z towards the pavement.
const iron=0x202224,ink=0x17181b,brass=0xb4873a,limestone=0xd6c59d,walnut=0x472717,oak=0x7a4425,
      linen=0xf3e2ce,coal=0x27221e,jade=0x234033,paprika=0x93221c
function tools(k){
   const {T,box:B,rod:R,group:G}=k
   const m=new T.Matrix4(),e=new T.Euler(),v=new T.Vector3(),mesh={}
   const unit=new T.PlaneGeometry(),a=unit.attributes.uv
   function plane(material,x,y,z,w,h,ry=0,rx=0,rz=0,rect=null){
      const [u,t,U,V]=rect||[0,1,1,0]
      for(let i=0;i<4;i++)a.setXY(i,i%2?U:u,i<2?t:V)
      k.add(unit,material,m.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
   }
   function oval(x,y,z,w,h,d,matter,ry=0,rz=0){
      const ball=mesh.ball??=new T.SphereGeometry(1,k.eco?5:8,k.eco?3:5)
      k.add(ball,matter,m.makeRotationFromEuler(e.set(0,ry,rz,'YXZ')).scale(v.set(w,h,d)).setPosition(x,y,z))
   }
   function turned(which,profile,x,y,z,matter,n=10){
      const shape=mesh[which]??=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),n)
      k.add(shape,matter,m.makeTranslation(x,y,z))
   }
   function actor(x,z,a,role,seat=0,dy=0,talk=false){
      if(k.parent===k.scene)return
      const p=k.frame().elements
      ;(k.parent.userData.diners??=[]).push([p[12]+p[0]*x+p[8]*z,p[14]+p[2]*x+p[10]*z,
        atan2(p[8],p[10])+a,p[13]+dy,seat,!!seat,0,talk,role])
   }
   function frame(x,y,z,w,h,d,m,t=.039){
      for(let s of pair){
         B(x+(w-t)*.5*s,y,z,t,h,d,m)
         B(x,y+s*(h-t)*.5,z,w-t*2,t,d,m)
      }
   }
   function belt(x,y,z,w,h,d,m){
      B(x,y,z,w,h,d,m)
      B(x,y+h*.434,z+.041,w+.019,h*.204,d+.071,m)
      B(x,y-h*.405,z+.012,w-.037,h*.221,d+.023,m)
   }
   return {plane,oval,turned,actor,frame,belt,m,e,v,mesh}
}
function glazing(k){
   if(k.shared.sohoCrystal)return k.shared.sohoCrystal
   const {T}=k
   const map=k.tex(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      for(let [t,v] of [[0,'#ffffffff'],[.286,'#fff9e67c'],[.629,'#fff8d62e'],[1,'#fff1de00']])g.addColorStop(t,v)
      c.fillStyle=g;c.fillRect(0,0,128,128)
   })
   const basic=(color,more)=>new T.MeshBasicMaterial({color,...more})
   const steel=new T.MeshStandardMaterial({color:0xcfd0c3,metalness:.414,roughness:.298,emissive:0x2e2926})
   const gilt=new T.MeshStandardMaterial({color:0xf1c17d,metalness:.329,roughness:.264,emissive:0x4a2704})
   const thin={transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}
   const M={steel,gilt,spark:basic(0xffeeaf),cool:basic(0xebf7ff),torch:basic(0xffb753),
      pane:basic(0xd0deeb,{...thin,opacity:.098}),shade:basic(0x120d09,{...thin,opacity:.791,map}),
      halo:basic(0xffbd77,{...thin,map,opacity:.597,blending:T.AdditiveBlending})}
   for(let m of Object.values(M))if(m.transparent)m.userData.noShadow=true
   return k.shared.sohoCrystal=M
}

function fanelliPage(k){
   if(k.shared.mercerPage)return k.shared.mercerPage
   const {T}=k,r=k.rng(189021),rect=[]
   const t=k.tex(1024,1024,c=>{
      function part(i,x,y,w,h,fill,draw){
         rect[i]=[(x+2)/1024,1-(y+2)/1024,(x+w-2)/1024,1-(y+h-2)/1024]
         c.save();c.translate(x,y)
         c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=fill;c.fillRect(0,0,w,h);draw(w,h)
         c.restore()
      }
      const font=(n,style='bold',f='Arial')=>{
         c.textBaseline='middle';c.textAlign='center';c.font=style+' '+n+'px '+f
      }
      function label(t,x,y,w,h,color,f='Arial'){
         font(h,'bold',f);c.fillStyle=color;c.fillText(t,x,y,w)
      }
      function circle(x,y,rx,ry,t,angle=0){
         c.beginPath();c.ellipse(x,y,rx,ry,angle,0,PI*2);c.fillStyle=t;c.fill()
      }
      function line(x,y,x1,y1,d,t){
         c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.strokeStyle=t;c.lineWidth=d;c.stroke()
      }
      part(0,0,0,640,288,'#8c131d',(w,h)=>{
         const g=c.createLinearGradient(0,0,w,h)
         for(let [t,s] of [[0,'#6c1018'],[.33,'#ca1e36'],[.71,'#9f121a'],[1,'#530c14']])g.addColorStop(t,s)
         c.fillStyle=g;c.fillRect(0,0,w,h)
         for(let j=0;j<2244;j++){
            c.fillStyle=j%2?'#3d10172a':'#ff876435';c.fillRect(r()*w,r()*h,r()*3,r()*3)
         }
         c.strokeStyle='#401818';c.lineWidth=6;c.strokeRect(4,4,w-8,h-8)
         for(let j=0;j<11;j++)for(let y of [12,h-12]){
            circle(14+j*61,y,3,3,'#633a32');circle(14+j*61,y-2,2,2,'#dbc4aa')
         }
         // Built-up metal channels, dark standoffs and glowing tube cores.
         for(let [name,y,size,gap,tint,rim] of [['FANELLI',66,92,71,'#bafaff','#4cdbff'],['CAFE',191,183,149,'#fff1a1','#ff611d']]){
            font(size)
            for(let i=0;i<name.length;i++){
               const x=320+gap*(i-(name.length-1)*.5),glyph=name[i]
               c.lineJoin='round'
               c.fillStyle='#520b10';c.fillText(glyph,x+5,y+9,gap-.5)
               c.fillStyle='#ebcab8';c.fillText(glyph,x,y,gap-.5)
               c.shadowBlur=18;c.shadowColor=rim
               c.strokeStyle=rim;c.lineWidth=6;c.strokeText(glyph,x,y,gap-.5)
               c.shadowBlur=0;c.strokeStyle=tint;c.lineWidth=2.9;c.strokeText(glyph,x,y,gap-.5)
               c.fillStyle=tint;c.fillText(glyph,x,y,gap-1)
            }
         }
      })
      for(let i=0;i<2;i++)part(1+i,640+i*192,0,192,144,'#172526',()=>{
         c.shadowBlur=11;c.shadowColor=i?'#49e2e7':'#5fff9e';c.strokeStyle=i?'#9defff':'#61ff9e';c.lineWidth=4
         c.beginPath();c.ellipse(96,72,i?79:61,i?42:59,0,0,PI*2);c.stroke()
         label(i?'OPEN':'DRAFT',96,72,132,32,i?'#80edff':'#ceffe8','Georgia')
         if(!i)label('•   94   •',96,101,87,18,'#bfffea')
      })
      part(3,640,144,192,144,'#e9dbb3',()=>{
         label('Fanelli Café',96,31,167,28,'#4f2418','Georgia')
         label('94   PRINCE   ST',96,61,158,18,'#573723')
         for(let j=0;j<6;j++)line(19,79+j*9,172-r()*37,79+j*9,3,'#6e4e32')
      })
      part(4,832,144,192,144,'#f7f1df',()=>{
         label('A',96,69,161,144,'#235a9a');label('NEW YORK CITY',96,131,153,13,'#235a9a')
      })
      // Original sepia ring photographs and sporting portraits. No one
      // in these little illustrations represents an actual boxer.
      for(let j=0;j<16;j++)part(5+j,j%8*128,288+floor(j/8)*224,128,224,'#bca890',()=>{
         const g=c.createLinearGradient(0,0,128,210)
         g.addColorStop(0,'#736c60');g.addColorStop(.5,j%2?'#373530':'#bfb496');g.addColorStop(1,'#635948')
         c.fillStyle=g;c.fillRect(8,8,112,181)
         c.save();c.beginPath();c.rect(9,9,110,179);c.clip()
         for(let i=0;i<84;i++)circle(13+r()*103,66+r()*59,2+r()*2,2+r()*2,i%2?'#41392a':'#f7ead7')
         for(let y of [95,122,147])line(0,y,130,y-13,3,'#ccbaa1')
         const count=j%3===2?2:1
         for(let t=0;t<count;t++){
            c.save();c.translate(count===1?49+27*r():27+72*t,count===1?39:74)
            const f=count===1?(j%2?1.31:1.82):.884
            c.scale(t?-f:f,f)
            const skin=j%3===0?'#99775a':'#ddbf9e',shade='#473123',shorts=j%2?'#31291e':'#eddebe'
            circle(0,4,11,14,skin)
            circle(-1,-4,12,7,'#392c21',.18)
            circle(2,3,2,1.2,shade);circle(8,3,1.4,.9,shade);circle(5,11,3,.7,shade)
            line(0,14,-3,33,12,skin);circle(-4,43,19,27,skin,-.14)
            circle(-6,33,13,5,'#ebd5bb64',.143)
            c.fillStyle=shorts;c.fillRect(-19,58,36,27)
            line(-18,64,16,64,2,skin)
            for(let a of pair){
               const X=11+a*17,t=14+r()*21
               line(a*13-4,29,X-9,t+18,11,skin)
               line(X-9,t+18,X,t,9,skin);circle(X,t,9,11,'#2f241b',a*.39)
               circle(X-2,t-3,4,3,'#746557',a*.3)
               line(a*11-1,83,a*15+4,139,13,skin)
            }
            c.restore()
         }
         c.restore()
         for(let i=0;i<361;i++){c.fillStyle=i%2?'#faf1d84e':'#39292140';c.fillRect(9+r()*109,10+r()*174,r()*2.3,r()*2.1)}
         label(j%2?'THE  RING':'NEW  YORK',64,201,86,11,'#492c18','Georgia')
         label('19'+(24+j*2),64,212,46,8,'#634328')
      })
      for(let j=0;j<3;j++)part(21+j,j*340,736,340,192,'#3b2317',()=>{
         const a=['#8c4514','#20391a','#5d1813','#422c20','#5e5434','#a97e3a']
         for(let i=0;i<9;i++){
            const x=23+i*37,w=23+r()*8,h=76+r()*42,top=179-h,finish=a[floor(r()*a.length)]
            c.fillStyle=finish;c.fillRect(x-w*.5,top,w,h)
            circle(x,top,w*.5,17,finish)
            c.fillRect(x-5,top-37,11,42);c.fillStyle=i%3?'#d5af65':'#77251c';c.fillRect(x-6,top-42,13,9)
            c.fillStyle=i%5?'#d8b97f':'#d58a60';c.fillRect(x-w*.45,top+19,w*.9,h*.48)
            c.fillStyle='#664126';c.fillRect(x-w*.37,top+26,w*.74,6)
            line(x-w*.397,top-1,x-w*.397,173,2,'#fff5e3a8')
            line(x+2,top-31,x+2,top-12,2,'#f7c887ad')
         }
         c.fillStyle='#bea66c';c.fillRect(0,180,340,7)
      })
      for(let j=0;j<4;j++)part(24+j,j*256,928,256,96,j===2?'#b31315':'#251b16',()=>{
         const t=['FANELLI CAFÉ','94  PRINCE  ST','EXIT','WINES   •   BEER'][j]
         label(t,128,48,219,j===2?74:37,'#ffe4ae',j===2?'Arial':'Georgia')
         if(j!==2){c.strokeStyle='#b78048';c.lineWidth=3;c.strokeRect(8,6,240,84)}
      })
   })
   return k.shared.mercerPage={rect,mat:new T.MeshStandardMaterial({map:t,roughness:.602,emissiveMap:t,emissive:0x785646}),
      light:new T.MeshBasicMaterial({map:t,toneMapped:false})}
}
function fanelliFloor(k){
   if(k.shared.mercerFloor)return k.shared.mercerFloor
   const {T}=k,r=k.rng(4451),obj={}
   for(let [name,W,repeat] of [['cloth',128,2.116],['penny',512,1.006],['tin',256,1.843]]){
      const t=k.tex(W,W,c=>{
         if(name==='cloth'){
            c.fillStyle='#eee2d0';c.fillRect(0,0,W,W)
            c.fillStyle='#ae0b0d94'
            for(let j=0;j<4;j++){c.fillRect(j*32,0,16,128);c.fillRect(0,j*32,128,16)}
            c.fillStyle='#ebdbbf38'
            for(let j=0;j<64;j++){c.fillRect(j*2,0,.635,128);c.fillRect(0,j*2,128,.635)}
         }else if(name==='penny'){
            c.fillStyle='#603723';c.fillRect(0,0,W,W)
            for(let i=-1;i<=30;i++)for(let j=0;j<30;j++){
               const x=(i+.5+j%2*.5)*W/30,y=(j+.5)*W/30
               const u=(i+46)%15-7,v=(j+1)%15-7,a=abs(u),b=abs(v)
               const fleur=a===0&&b<4||b===1&&a<3||v===2&&a===1||v===-2&&a===2
               c.beginPath()
               for(let p=0;p<6;p++)c.lineTo(x+9.13*sin(PI*p/3),y+9.13*cos(PI*p/3))
               c.closePath()
               c.fillStyle=fleur?'#91371b':['#b99570','#d3ae81','#d9b48c','#d6b38b','#ebc49b'][floor(r()*5)]
               c.fill()
               c.beginPath();c.moveTo(x+7.39,y-3.8);c.lineTo(x,y-8.26);c.lineTo(x-7.397,y-4)
               c.strokeStyle='#fff7d97f';c.lineWidth=1.2;c.stroke()
            }
         }else{
            c.fillStyle='#986344';c.fillRect(0,0,W,W)
            for(let j of [1,6,12,25]){
               c.strokeStyle='#542b19';c.lineWidth=5;c.strokeRect(j,j,W-j*2,W-j*2)
               c.strokeStyle='#c99472';c.lineWidth=3;c.strokeRect(j+2,j+2,W-j*2,W-j*2)
            }
            c.translate(128,128)
            for(let j=0;j<12;j++){
               c.rotate(PI/6);c.strokeStyle='#db9f79';c.lineWidth=3
               c.beginPath();c.ellipse(0,53,11,48,0,0,2*PI);c.stroke()
               c.strokeStyle='#703917';c.lineWidth=4;c.beginPath();c.ellipse(-2,56,8,41,0,0,2*PI);c.stroke()
            }
         }
      })
      t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat)
      obj[name]=new T.MeshStandardMaterial({map:t,roughness:name==='penny'?.442:.708,emissiveMap:t,emissive:name==='cloth'?0x763627:0x624827})
   }
   return k.shared.mercerFloor=obj
}

function fanelli(k,q,lod){
   const {T,box:B,group:G,rod:R,plane:P}=k,M=glazing(k),page=fanelliPage(k)
   const {plane,oval,turned,actor,frame,belt,mesh,m,v}=tools(k)
   const drawn=(i,x,y,z,w,h,ry=0,rx=0,glow=false)=>plane(glow?page.light:page.mat,x,y,z,w,h,ry,rx,0,page.rect[i])
   const near=!lod,r=k.rng(189217),low=k.eco,F=near?fanelliFloor(k):null
   const {w,d,entry}=q,ironwork=0x2e2a25,wood=0x362218,molding=0x453129,red=0x912126
   const halo=(x,y,z,r,theta=0)=>{if(!low)plane(M.halo,x,y,z,r,r,theta)}
   const pool=(x,z,w,d,y=.022)=>plane(M.shade,x,y,z,w,d,0,-H)
   function blade(){
      // Two diagonal steel hangers and a double-sided, deep red sign tray.
      const a=.541,X=-4.404,Z=1.021
      G(X,4.085,Z,a,()=>{
         B(0,0,0,2.646,1.223,.156,0x3b1917)
         for(let s of pair){
            drawn(0,0,0,.084*s,2.613,1.194,s<0?PI:0,0,true)
            B(0,s*.611,.003,2.683,.051,.181,ink)
            B(s*1.332,0,0,.041,1.219,.179,ironwork)
            R(s*1.054,.618,0,s*1.054,.848,0,.012,ink,5)
         }
         B(0,.864,0,2.677,.047,.068,ironwork)
         if(near)for(let i=-6;i<=6;i++){
            B(i*.196,.599,.094,.017,.034,.021,M.gilt)
            B(i*.196,-.597,.094,.017,.033,.021,M.gilt)
         }
      })
      for(let u of [-1.177,.961]){
         const x=X+u*cos(a),z=Z-u*sin(a)
         R(x,4.948,z,-3.398,5.788,.027,.014,iron,5)
         R(x,4.934,z,-3.318,4.776,.1,.019,ink,5)
      }
      B(-3.417,5.766,.062,.221,.168,.191,ironwork)
      if(!near)return
      for(let j=-1;j<=1;j++){
         const x=j*2.262
         for(let t of pair)B(x+t*.627,6.101,.083,.035,2.04,.062,ironwork)
         for(let n=-4;n<=4;n++)B(x+n*.135,6.029,.117,.018,1.892,.029,ironwork)
         for(let y of [5.096,5.621,6.722,6.997])B(x,y,.127,1.312,.041,.044,ironwork)
      }
   }
   function column(x,wide=.19){
      B(x,1.921,.077,wide,3.822,.271,ironwork)
      if(!near)return
      for(let s of pair)B(x+s*wide*.301,1.901,.224,.026,2.81,.05,molding)
      B(x,2.031,.218,wide*.48,2.858,.047,coal)
      belt(x,3.513,.111,wide+.095,.191,.29,ironwork)
      belt(x,3.767,.112,wide+.149,.114,.356,molding)
      B(x,.267,.119,wide+.079,.503,.356,ironwork)
      B(x,.535,.154,wide+.114,.084,.387,molding)
      for(let t of pair){
         oval(x+t*wide*.342,3.613,.263,.067,.083,.041,iron)
         R(x+t*wide*.395,3.567,.257,x,3.388,.282,.026,molding,5)
      }
      R(x,3.502,.266,x,3.502,.326,.041,M.gilt,8)
   }
   function facade(){
      const W=w-.049
      B(0,4.226,-.017,W,.833,.434,ironwork)
      belt(0,4.532,.071,W+.071,.206,.673,ironwork)
      belt(0,3.913,.034,W,.129,.481,molding)
      B(0,3.814,.054,W,.053,.361,ink)
      if(!near)B(0,1.942,-.19,W,3.893,.117,wood)
      for(let x of [-3.297,-1.394,.172,1.696,3.289])column(x)
      for(let [x,a] of [[-.607,1.421],[.951,1.386]]){
         B(x,.339,.01,a,.679,.236,wood)
         B(x,.681,.081,a+.139,.097,.297,molding)
         B(x,2.801,.037,a,.122,.196,ironwork)
         B(x,3.357,-.067,a,.991,.103,ink)
         drawn(x<0?1:2,x,3.284,.008,1.101,.769,0,0,true)
         if(near){
            for(let s of [-1,0,1])frame(x+s*.426,.346,.151,.373,.428,.039,molding,.031)
            frame(x,1.756,.043,a,2.066,.11,ironwork,.063)
            plane(M.pane,x,1.759,.011,a-.061,2.022)
            B(x,1.069,-.067,a,.039,.039,M.gilt)
            for(let j=0;j<4;j++)B(x,2.89+j*.242,.044,a-.054,.023,.029,molding)
            if(x>0){
               drawn(4,.553,1.382,.085,.422,.401)
               drawn(3,1.161,1.608,.093,.658,.582)
               drawn(27,1.139,1.146,.092,.723,.292)
            }
         }else drawn(x<0?21:22,x,1.741,-.121,a,1.984)
      }
      // Brownstone stoop doorway at the western end stays shut.
      B(2.492,1.932,-.122,1.51,3.81,.196,wood)
      B(2.488,2.967,-.014,1.227,1.274,.052,ink)
      frame(2.497,3.048,.021,1.316,1.074,.052,molding,.092)
      for(let s of pair){
         G(2.503+s*.299,0,-.036,0,()=>{
            B(0,1.242,0,.586,2.408,.086,ironwork)
            if(near){
               frame(0,1.684,.061,.481,1.307,.072,molding,.05)
               frame(0,.619,.068,.457,.666,.069,molding,.063)
               B(-s*.198,1.034,.119,.053,.235,.083,M.gilt)
            }
         })
      }
      B(entry,3.176,-.351,1.859,1.239,.139,ironwork)
      drawn(25,entry,2.976,-.269,1.237,.339)
      B(entry,2.58,-.268,1.947,.149,.439,molding)
      B(entry,2.403,-.432,1.654,.276,.069,ink)
      drawn(26,entry,2.428,-.479,.478,.192,PI,0,true)
      if(near){
         for(let s of pair){
            const x=entry+s*.811
            B(x,1.268,-.476,.128,2.525,1.183,ironwork)
            G(x,0,-.612,s*1.492,()=>{
               const X=-s*.366
               B(X,.389,.011,.751,.693,.083,molding)
               frame(X,1.438,.021,.763,2.03,.096,wood,.081)
               plane(M.pane,X,1.597,.01,.627,1.474)
               B(X-s*.282,1.148,.107,.034,.366,.072,M.gilt)
               frame(X,.377,.056,.563,.511,.068,wood,.044)
            })
         }
         B(entry,.006,-.427,1.647,.051,1.106,limestone)
         B(entry,.024,-.118,1.448,.04,.047,M.gilt)
      }
      blade()
   }
   function mercer(){
      G(-3.398,0,-d*.5,-H,()=>{
         B(0,2.171,-.026,d-.143,4.331,.281,k.finish?.('redbrick')??0x96503f)
         B(0,4.421,.016,d-.056,.469,.331,ironwork)
         belt(0,4.535,.063,d-.069,.191,.646,ironwork)
         belt(0,3.937,.038,d-.056,.147,.426,molding)
         B(0,.225,.059,d-.053,.443,.201,ink)
         for(let i=0;i<5;i++){
            const x=(i-2)*2.802
            column(x-1.401,.211)
            B(x,1.927,.121,2.502,3.526,.074,0x30241e)
            frame(x,2.044,.174,2.346,3.175,.072,ironwork,.062)
            if(!near)continue
            if(i!==0){
               for(let j of [-1,0,1]){
                  const X=x+j*.718
                  frame(X,1.643,.204,.646,1.806,.051,molding,.044)
                  frame(X,3.063,.19,.651,.829,.042,molding,.048)
                  B(X,3.071,.173,.557,.742,.018,0x283535)
               }
               B(x,2.587,.219,2.276,.091,.096,iron)
            }else{
               B(x,1.524,.194,1.499,2.992,.068,ink)
               for(let t of pair){
                  frame(x+t*.358,1.464,.239,.65,2.684,.059,molding)
                  B(x+t*.091,1.255,.274,.046,.31,.082,M.gilt)
               }
               drawn(24,x,3.317,.232,1.026,.311)
            }
         }
         if(near){
            B(-5.413,.447,.386,.707,.836,.33,0x465244)
            for(let j of [-1,0,1])B(-5.406,.621+j*.102,.578,.537,.053,.053,0x17271f)
            B(-4.674,1.866,.233,.081,3.682,.117,0x2c2826)
            drawn(24,4.613,2.984,.239,2.031,.513)
            drawn(27,-1.092,2.951,.241,1.527,.411)
            for(let x of [-3.513,1.418,6.651]){
               B(x,2.043,.259,.132,.736,.149,brass)
               B(x,2.035,.339,.147,.549,.152,M.spark)
               halo(x,2.077,.416,.811)
            }
         }
      })
   }
   function room(){
      B(0,.003,-d*.5,w-.119,.018,d-.16,walnut)
      P(-.003,.015,-d*.5,w-.176,d-.238,F.penny,0,-H)
      const H0=3.548
      B(0,4.065,-d*.5,w-.117,1.01,d-.187,wood)
      P(0,H0,-d*.5,w-.196,d-.235,F.tin,0,H)
      B(0,1.896,-d+.166,w-.06,3.831,.24,oak)
      B(3.314,1.83,-d*.5,.171,3.697,d-.173,0x6a412a)
      B(0,3.247,-.291,w-.141,.687,.173,wood)
      B(2.408,1.717,-.311,1.716,3.344,.177,0x542b20)
      G(2.42,0,-.41,PI,()=>{
         frame(0,1.781,.017,1.291,2.846,.132,walnut)
         framed(7,0,1.923,.064,.91,1.668)
      })
      for(let s of pair)G(s*3.212,0,-7.214,-s*H,()=>{
         B(0,1.887,.006,14.185,3.738,.094,0x542b1b)
         B(0,2.029,.058,14.09,1.787,.032,0x75452b)
         belt(0,1.107,.07,14.121,.103,.146,oak)
         B(0,.097,.07,14.019,.162,.193,wood)
         B(0,3.391,.067,14.043,.201,.184,walnut)
         B(0,3.293,.089,14.124,.052,.192,0xb67838)
         for(let j=0;j<17;j++){
            const u=(j-8)*.822
            frame(u,.619,.102,.716,.724,.069,walnut,.058)
            B(u,.621,.079,.563,.557,.037,molding)
         }
         if(s<0){
            for(let j=0;j<13;j++){
               const u=(j-6)*1.015,red=j%3===0
               if(red){
                  framed((j+2)%16+5,u,2.149,.109,.675,1.197)
               }else{
                  framed(j%16+5,u-.246,1.667,.107,.343,.557)
                  framed((j+5)%16+5,u+.242,1.667,.108,.347,.571)
                  framed((j+9)%16+5,u-.004,2.496,.108,.526,.822)
               }
               if(j%4===1){
                  B(u,3.081,.254,.51,.061,.094,brass)
                  B(u,3.048,.261,.43,.043,.06,M.spark)
               }
            }
         }else for(let j of [-6,-5,-4,5,6])framed((j+8)%13+5,j*1.03,2.116,.137,.711,1.232)
      })
      B(0,1.165,-d+.316,w-.149,.104,.169,wood)
      B(.752,1.342,-d+.314,1.281,2.617,.125,wood)
      B(.753,1.323,-d+.397,1.003,2.482,.094,0x2e2520)
      frame(.754,1.339,-d+.443,1.031,2.508,.057,oak,.049)
      B(.349,1.164,-d+.512,.063,.171,.071,M.gilt)
      drawn(25,.758,2.258,-d+.457,.63,.204)
      for(let x of [-2.335,-1.018,2.213])framed(12+floor(x*2),x,2.049,-d+.317,.91,1.352)
      for(let j=-1;j<=1;j++)B(j*1.825,3.446,-d*.502,.083,.134,d-.385,walnut)
      for(let j=0;j<4;j++){
         const z=-2.321-j*3.241
         B(0,3.381,z,w-.31,.113,.174,wood)
         G(-.704,0,z-.333,0,()=>chandelier(2.754))
      }
   }
   function framed(i,x,y,z,w,h){
      B(x,y,z,w+.117,h+.114,.066,ink)
      frame(x,y,z+.046,w+.088,h+.091,.044,brass,.017)
      B(x,y,z+.048,w+.047,h+.052,.022,linen)
      drawn(i,x,y,z+.071,w,h)
   }
   function chandelier(y){
      R(0,y+.092,0,0,3.495,0,.014,M.gilt,6)
      turned('hub',[[.108,-.079],[.069,.028],[.067,.141],[.11,.168],[.065,.196],[.031,.232]],0,y,0,M.gilt)
      for(let j=0;j<4;j++){
         const x=.27*cos(j*H),z=.27*sin(j*H)
         R(0,y+.057,0,x,y-.069,z,.015,brass)
         R(x,y-.074,z,x,y-.021,z,.049,wood)
         oval(x,y-.104,z,.093,.107,.097,M.spark)
         if(j!==3)halo(x,y-.113,z+.019,.421)
      }
   }
   function bottle(x,y,z,tone,i){
      turned('beer',[[.031,0],[.041,.009],[.041,.211],[.033,.235],[.016,.263],[.015,.318],[.018,.334],[.008,.336]],x,y,z,tone,7)
      B(x,y+.117,z+.038,.052,.103,.012,i%2?linen:0xd5ad6d)
      B(x,y+.124,z+.049,.041,.026,.009,i%3?0x973328:jade)
      R(x,y+.318,z,x,y+.337,z,.021,M.gilt,6)
   }
   function barmirror(){
      G(3.049,0,-6.317,-H,()=>{
         const length=8.098
         B(0,1.531,.116,length,3.031,.211,walnut)
         belt(0,3.112,.172,length+.128,.163,.296,oak)
         B(0,3.142,.343,length,.086,.161,M.torch)
         B(0,3.072,.311,length,.139,.121,molding)
         B(0,3.042,.404,length-.059,.029,.048,M.spark)
         for(let j of [-1,0,1]){
            const x=j*2.608
            B(x,2.121,.242,2.481,1.756,.074,0x72543b)
            B(x,2.249,.284,2.387,.887,.013,0xa99975)
            for(let t of pair){
               for(let p=0;p<3;p++)drawn(21+(p+j+2)%3,x+.574*t,1.345+p*.484,.321,1.123,.466)
               B(x+t*1.229,2.013,.331,.092,1.866,.163,walnut)
               B(x+t*1.253,2.061,.428,.027,1.684,.057,M.gilt)
               B(x+t*1.219,2.824,.386,.22,.138,.231,wood)
            }
            plane(M.pane,x,2.164,.362,2.327,1.374)
            for(let i=0;i<=3;i++){
               const y=1.102+.484*i
               B(x,y,.454,2.418,.057,.318,oak)
               B(x,y+.026,.608,2.408,.022,.022,M.gilt)
               B(x,y-.041,.557,2.342,.031,.039,M.spark)
               if(i>=2||low&&i>0)continue
               for(let n=0;n<7;n++){
                  const X=x+(n-3)*.319+.043*r()
                  bottle(X,y+.032,.502,[0x385328,0x6e290f,0x9e5421,0x373721][(n+j+1)%4],n+i)
               }
            }
            drawn(j===1?27:25+j,x,2.821,.477,1.088,.308)
         }
         B(0,.52,.298,length-.07,.981,.602,walnut)
         B(0,1.021,.347,length-.052,.071,.693,M.steel)
         for(let j of [-1,0,1])B(2.599*j,.626,.676,2.414,.722,.097,wood)
         B(0,.531,1.636,length+.177,1.066,.661,walnut)
         B(0,1.088,1.594,length+.328,.087,.871,oak)
         B(0,1.141,1.612,length+.268,.028,.857,0x986035)
         B(0,1.072,2.032,length+.342,.114,.071,molding)
         R(-4.106,.289,2.129,4.109,.289,2.129,.029,M.gilt)
         for(let i=-6;i<=6;i++){
            const X=.611*i
            frame(X,.577,1.981,.536,.733,.069,molding,.041)
            if(i%3===0)R(X,.26,1.957,X,.289,2.129,.018,M.gilt,6)
            if(i%3===1||i===-2||i===-5)bottle(X-.131,1.159,1.774,i%2?jade:0x453722,i+7)
            if(i%2===0){
               B(X,1.167,1.798,.203,.018,.176,paprika,.139)
               glass(X,1.184,1.798)
            }
         }
         for(let s of pair){
            B(s*4.023,.558,1.126,.263,1.072,1.141,wood)
            B(s*4.032,1.091,1.099,.339,.141,1.263,oak)
            if(s>0)continue
            B(4.016,1.372,.885,.297,.417,.491,0x353331)
            B(4.142,1.532,.841,.076,.291,.484,iron)
         }
         for(let x of [-2.862,.038,2.938]){
            R(x,1.149,1.48,x,1.577,1.48,.058,M.gilt)
            R(x-.206,1.522,1.48,x+.204,1.522,1.48,.032,M.gilt)
            for(let j=-1;j<=1;j++){
               const u=x+j*.161
               B(u,1.564,1.525,.033,.124,.051,brass)
               B(u,1.704,1.523,.069,.168,.079,[ink,paprika,jade][1+j],.024,0,j*.083)
            }
         }
         actor(-2.129,1.021,-.125,'clerk')
         actor(1.181,1.035,.061,'clerk')
         pool(0,1.863,8.962,1.346)
      })
   }
   function glass(x,y,z){
      turned('ale',[[.037,0],[.036,.024],[.044,.146],[.041,.157],[.035,.151]],x,y,z,0xc58332,7)
      R(x,y+.139,z,x,y+.176,z,.046,linen,8)
      R(x,y+.015,z,x,y+.151,z,.043,M.pane,7)
   }
   function chair(stool,occupant){
      const y=stool?.777:.462
      B(0,y-.037,0,.396,.067,.424,wood)
      B(0,y+.01,0,.387,.041,.417,stool?0x722b1b:0x4e2218)
      for(let s of pair){
         for(let t of pair)B(s*.161,y*.493,t*.174,.037,y-.052,.033,walnut,0,-t*.041,s*.055)
         B(.166*s,y+.211,-.211,.04,.523,.042,walnut,0,-.071)
         if(stool)B(0,.269,.179*s,.336,.031,.032,oak)
      }
      for(let i=-2;i<=2;i++)B(.06*i,y+.227,-.217,.024,.367,.025,wood,0,-.07,-i*.017)
      B(0,y+.449,-.227,.409,.094,.052,walnut)
      if(occupant)actor(0,0,0,'diner',y+.032,0,true)
      pool(0,0,.879,.823)
   }
   function table(i,outdoors=false){
      const w=outdoors?.634:.756,d=outdoors?.612:.655
      B(0,.368,0,.099,.717,.096,iron)
      B(0,.063,0,w*.669,.083,d*.707,ink)
      B(0,.764,0,w,.078,d,F.cloth)
      for(let t of pair){
         B(0,.707,t*d*.498,w+.013,.202,.014,F.cloth,0,-t*.041)
         B(t*w*.501,.671,0,.018,.275,d-.02,F.cloth,0,0,.054*t)
         for(let s of pair)B(s*w*.493,.641,t*d*.472,.037,.29,.055,F.cloth,.642*s*t,.031,.081*s)
         if(!outdoors){
            R(-.039,.813,t*.172,-.039,.847,t*.172,.125,linen,10)
            oval(-.034,.849,t*.172,.078,.029,.073,i%2?0xb67224:0xd8a548)
            B(-.194,.821,.157*t,.063,.026,.174,linen,.064)
         }
         glass(.217,.812,.157*t)
         G(0,0,.517*t,t>0?PI:0,()=>chair(false,(i+(t===1?1:2))%3===0))
      }
      for(let s of pair)R(-.191+.042*s,.816,0,-.191+.042*s,.932,0,.031,s>0?linen:ink,6)
      B(-.292,.917,-.017,.067,.197,.133,wood)
      B(-.291,1.034,-.017,.036,.086,.118,linen)
      pool(0,0,1.486,2.18)
   }
   function furniture(){
      for(const [type,x,z,a,i] of q.fixtures)G(x,.014,z,a,()=>{
         if(type==='seat')chair(true,[1,2,5,8,10].includes(i))
         else table(i,type==='patio')
      })
   }
   function vine(){
      // Summer runners on the Mercer trellis. Small bent blades keep the
      // foliage lit from both sides and stay above the table edges.
      const leaf=new T.OctahedronGeometry(1)
      const path=i=>[-3.779-.362*sin(i*.263),2.592+.118*cos(i*.621),-1.073-i*.173]
      for(let i=0;i<=58;i++){
         const p=path(i)
         if(i)R(...path(i-1),...p,.019,0x59421f,5)
         if(i>22&&i<37)continue
         for(let j=0;j<(low?3:7);j++){
            const X=-3.988-r()*.704,Y=2.339+.499*r(),Z=p[2]+r()*.271
            m.makeRotationFromEuler(new T.Euler(2*r(),2*r(),4*r())).scale(v.set(.078,.102+r()*.07,.023)).setPosition(X,Y,Z)
            k.add(leaf,[0x61713b,0x3b592d,0x47652d,0x243e1c,0x658044][floor(r()*5)],m)
         }
      }
   }
   function shelter(){
      // The opening to the recessed door and the established walking
      // line stay clear. The white framework follows both street edges.
      function canopy(L){
         for(let s of pair){
            B(0,2.49,.642+s*.551,L,.063,.057,linen)
            B(s*(L*.5-.046),2.487,.643,.067,.071,1.195,linen)
         }
         B(0,2.522,.641,L-.081,.044,1.131,0xc2bda6)
         for(let j=0;j<=round(L/2.96);j++){
            const x=(L-.09)*(j/round(L/2.96)-.5)
            B(x,1.258,1.156,.067,2.487,.068,linen)
            B(x,1.269,1.144,.071,.119,.076,0x877552)
         }
         for(let x=-L*.5+.728;x<L*.433;x+=1.536){
            R(x,2.139,.623,x,2.443,.623,.011,ink,5)
            turned('patio',[[.132,.003],[.121,.069],[.064,.13],[.037,.16]],x,2.003,.623,0x39332c,8)
            R(x,1.992,.623,x,2.007,.623,.128,M.spark,7)
         }
      }
      G(.869,0,0,0,()=>canopy(4.512))
      G(-3.39,0,-6.968,-H,()=>canopy(11.115))
   }
   if(!near){
      B(0,2.202,-d*.501,w-.254,4.724,d-.437,wood)
      facade();mercer()
      return
   }
   phases(k,facade,mercer,room,barmirror,furniture,shelter,vine)
}
{
   const fixtures=[],blocks=[]
   function patio(x,z,a,i){
      fixtures.push(['patio',x,z,a,i])
      for(let t of [-1,0,1])blocks.push([x+t*.521*sin(a),z+t*.521*cos(a),t===0?.313:.196])
   }
   for(let i=0;i<3;i++)patio(-.697+1.526*i,.661,H,3+i)
   for(let i=0;i<7;i++)patio(-4.076,-2.317-i*1.536,0,2+i)
   for(let i=0;i<6;i++)fixtures.push(['table',-2.354,-3.146-i*1.516,0,i])
   for(let i=0;i<11;i++)fixtures.push(['seat',.526,-2.798-i*.71,H,i])
   for(let i=0;i<2;i++)fixtures.push(['table',-.535+i*1.576,-.846,H,6+i])
   for(let i=0;i<3;i++)fixtures.push(['table',-1.983+1.998*i,-13.088,H,4+i])
   const q={name:'sohoFanelli',bin:'1007611',x:63.897,z:-306.026,a:PI,w:6.806,d:14.482,h:16.758,num:94,
      entry:-2.337,door:1.384,label:['Fanelli Café','94 Prince Street · SoHo'],fixtures,blocks,build:fanelli}
   q.valid=(u,v)=>{
      if(v>.478||v< -13.627||u< -2.841||u>2.87)return false
      if(v> -1.219)return abs(u-q.entry)<.563
      if(v< -2.029&&v> -10.644&&u>.764)return false
      if(v> -2.056&&u>1.485)return false
      for(let [type,x,z,a] of fixtures){
         if(type==='patio')continue
         if(type==='seat'){
            if(hypot(u-x,v-z)<.416)return false
         }else if(abs(u-x)<(a?.856:.533)&&abs(v-z)<(a?.523:.892))return false
      }
      return true
   }
   register(q)
}

// 101 Spring. Keep the castings, narrow boards and perimeter grilles
// independent of the temporary installation in the middle of the room.
function juddPalette(k){
   if(k.shared.springPalette)return k.shared.springPalette
   const {T}=k,r=k.rng(77121),swatches={}
   const board=k.tex(768,1536,c=>{
      c.fillStyle='#3d281c';c.fillRect(0,0,768,1536)
      // Staggered board ends, saw grain, old nail heads and worn paths.
      for(let i=0;i<64;i++){
         const x=i*12
         for(let v=-322*r();v<1536;){
            const h=139+floor(r()*344)
            c.save();c.translate(x,v)
            const g=c.createLinearGradient(-1,8,17,h-4)
            const tint=['#956439','#8a5030','#a4693f','#995e36','#975233','#b2794c']
            for(let t of [0,.37,.92])g.addColorStop(t,tint[floor(r()*6)])
            c.fillStyle=g;c.fillRect(.66,.78,11.31,h-.86)
            for(let j=0;j<23;j++){
               const u=1+10*r(),y=r()*h,d=9+r()*(h-y)
               c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+3*r()-1.5,y+.504*d,u,y+d)
               c.strokeStyle=j%2?'#441c0c4a':'#ffce783d';c.lineWidth=.24+r()*1.068;c.stroke()
            }
            c.fillStyle='#f1cc998a';c.fillRect(.93,.96,.669,h-2)
            for(let y of [4,h-4])for(let a of [2.8,8.13]){
               c.fillStyle='#4d3326ad';c.fillRect(a,y,1.159,1.64)
            }
            c.restore();v+=h
         }
      }
      const g=c.createLinearGradient(0,0,768,0)
      for(let [p,t] of [[0,'#2c140b9e'],[.11,'#efb16a27'],[.42,'#f4c0784e'],[.66,'#dba36327'],[1,'#10090497']])g.addColorStop(p,t)
      c.fillStyle=g;c.fillRect(0,0,768,1536)
      for(let i=0;i<3737;i++){
         c.fillStyle=i%3?'#2d150b28':'#f9cc913d';c.fillRect(r()*768,r()*1536,r()*3,r()*5)
      }
   })
   const floorM=new T.MeshStandardMaterial({map:board,roughness:.463,emissiveMap:board,emissive:0x936946})
   if(!k.eco)floorM.onBeforeCompile=shader=>{
      // Reflect each of the two glazed elevations on the waxed floor.
      // The angular footprint grows away from the eye. Preserve grain
      // and occlude the closed Mercer's side shutters below the transom.
      shader.vertexShader='varying vec3 springEye;\n'+shader.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         springEye=mvPosition.xyz*mat3(viewMatrix);
      `)
      shader.fragmentShader='varying vec3 springEye;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 here=vec2(vMapUv.x*8.14,-vMapUv.y*17.94);
         vec3 dir=normalize(springEye);
         float side=here.x/max(.0001,-dir.x);
         float front=-here.y/max(.0001,dir.z);
         float reach=min(side,front);
         float high=reach*(-dir.y);
         vec2 meet=here+dir.xz*reach;
         float shift=front<side ? meet.x/2.74 : -meet.y/2.15;
         float blur=.059+.073*min(reach,5.);
         float glass=smoothstep(.31-blur,.57+blur,.49-abs(.5-fract(shift)));
         float light=.42+.58*glass;
         if(front>=side&&(abs(shift-3.)<1.||abs(shift-7.)<1.))light*=smoothstep(2.31,3.67,high);
         float windowMask=(1.-smoothstep(3.48,4.62,high))*smoothstep(.19,.86,high)*
            (1.-smoothstep(8.04,8.55,meet.x))*smoothstep(-18.2,-16.87,meet.y);
         float polish=.071+.23*pow(max(0.,1.+dir.y),4.);
         diffuseColor.rgb+=vec3(.67,.79,1.)*(light*windowMask*polish*smoothstep(.01,.24,diffuseColor.r));
      `)
   }
   const detail=k.tex(1024,512,c=>{
      function panel(n,x,y,w,h,bg,paint){
         swatches[n]=[(x+2)/1024,1-(y+2)/512,(x+w-2)/1024,1-(y+h-2)/512]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=bg;c.fillRect(0,0,w,h);paint(w,h);c.restore()
      }
      panel('grille',0,0,512,128,'#1a2330',(w,h)=>{
         for(let t of [-1,1])for(let a=-116;a<w+111;a+=21){
            c.beginPath();c.moveTo(a,0);c.lineTo(a+t*91,h)
            c.strokeStyle=t===1?'#6d7a86':'#445260';c.lineWidth=4;c.stroke()
         }
         for(let y of [3,19,109,121]){
            c.fillStyle='#536573';c.fillRect(0,y,w,6)
            c.fillStyle='#7a8892';c.fillRect(0,y,w,1.6)
         }
      })
      panel('vault',0,128,512,256,'#1f2a31',(w,h)=>{
         for(let i=0;i<27;i++)for(let j=0;j<13;j++){
            const a=21+i*18,b=18+j*18
            c.beginPath();c.ellipse(a,b,7.834,7.834,0,0,PI*2)
            c.fillStyle=['#445459','#324851','#414b57','#3e454f','#465c69'][floor(r()*5)];c.fill()
            c.strokeStyle='#141c22';c.lineWidth=1.84;c.stroke()
            c.beginPath();c.ellipse(a,b,5,5,0,3.432,5.488)
            c.strokeStyle='#a0a4a1';c.lineWidth=1.82;c.stroke()
         }
         c.strokeStyle='#5e696f';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12)
      })
      panel('invitation',512,0,512,384,'#edeae1',(w,h)=>{
         c.fillStyle='#191e23';c.textBaseline='top';c.font='bold 53px Arial';c.fillText('Judd Foundation',31,28,439)
         c.fillRect(31,106,431,2)
         c.font='bold 38px Arial';c.fillText('Wood and Metal',31,131)
         c.font='24px Arial';c.fillText('Furniture in the ground floor gallery',31,179)
         c.fillText('101 Spring Street',31,287)
         c.fillText('New York, NY 10012',31,320)
         c.fillStyle='#89442b';c.fillRect(393,292,73,44)
         c.fillStyle='#ddd7ce';c.fillRect(402,300,54,37)
      })
      panel('number',0,384,256,128,'#343e43',()=>{
         c.fillStyle='#d7d1bc';c.font='82px Georgia';c.textAlign='center';c.fillText('101',128,93)
      })
      panel('name',256,384,768,128,'#343e43',()=>{
         c.fillStyle='#eee8d9';c.font='bold 73px Arial';c.textAlign='center';c.fillText('Judd Foundation',384,87)
      })
   })
   const print=new T.MeshStandardMaterial({map:detail,roughness:.62,emissiveMap:detail,emissive:0x6d6862})
   const plaster=new T.MeshStandardMaterial({color:0xeeeae4,emissive:0x918c85,roughness:.81})
   const grain=k.tex(256,256,c=>{
      c.fillStyle='#b58d6a';c.fillRect(0,0,256,256)
      for(let i=0;i<360;i++){
         const a=r()*256,v=r()*256
         c.beginPath();c.moveTo(a,v)
         c.bezierCurveTo(a+2*r()-4,v+41,a+11*r()-5,v+93,a,v+143)
         c.lineWidth=.21+2*r();c.strokeStyle=i%4?'#43271151':'#f9dcab4f';c.stroke()
      }
   })
   grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.838,.816)
   const ply=(color,emissive)=>new T.MeshStandardMaterial({map:grain,emissiveMap:grain,color,emissive,roughness:.381})
   return k.shared.springPalette={floorM,print,swatches,plaster,ply:ply(0xfff3d9,0x684324),nut:ply(0x9c7258,0x411a08)}
}

function judd(k,q,lod){
   const {T,box:B,group:G,rod:R}=k,{plane,frame,actor,belt,turned,mesh,m}=tools(k)
   const near=!lod,M=glazing(k),F=near&&juddPalette(k),eco=k.eco
   const coat=0x566472,light=0x748391,shade=0x3b4852,slate=0x323d45
   const {w,d,h}=q,rh=(h-4.65-.68)/4
   const inked=(id,x,y,z,W,J,a=0,b=0)=>plane(F.print,x,y,z,W,J,a,b,0,F.swatches[id])
   const shadow=(x,z,a,b)=>plane(M.shade,x,.0256,z,a,b,0,-H)
   function pillar(x,end){
      if(!near){B(x,2.257,0,end?.271:.249,4.534,.341,coat);return}
      B(x,2.179,-.085,.188,4.347,.281,shade)
      const lathe=[
         [.154,.043],[.154,.612],[.161,.629],[.161,.664],[.119,.688],
         [.114,1.887],[.124,1.89],[.124,1.922],[.112,1.924],[.102,3.805],
         [.137,3.819],[.146,3.874],[.129,3.901],[.173,4.044],[.182,4.069],[.183,4.101]]
      turned('mercer-pier',lathe,x,0,.052,coat,eco?8:12)
      B(x,.144,.043,.317,.172,.318,slate)
      B(x,.212,.039,.334,.054,.344,light)
      B(x,4.103,.055,.416,.082,.399,light)
      B(x,4.221,.02,.468,.171,.385,coat)
      B(x,4.334,.036,.521,.076,.39,shade)
      if(!eco)for(let i=-1;i<=1;i++){
         const a=i*.78
         R(x+.112*sin(a),3.901,.052+.112*cos(a),x+.167*sin(a),4.041,.052+.167*cos(a),.022,light,6)
      }
   }
   function bay(x,b,type,i){
      const door=type==='door',shut=type==='shutter',service=type==='rear'
      const glass=type==='glass'||door
      const W=b-.196
      if(!near){B(x,2.167,-.022,W,4.287,.092,glass?0x465364:coat);return}
      B(x,4.183,-.046,W,.302,.215,coat)
      for(let s of pair){
         B(x+s*(b*.5-.197),4.013,.015,.224,.315,.153,shade,0,0,s*.616)
         B(x+s*(b*.5-.127),2.014,-.052,.058,3.854,.142,slate)
      }
      if(!door&&!service){
         B(x,.346,-.071,W,.591,.221,shade)
         B(x,.636,-.062,W+.031,.041,.281,light)
         B(x,.585,-.067,W-.044,.043,.268,slate)
         inked('grille',x,.336,.051,W-.093,.452)
         inked('grille',x,.321,-.192,W-.117,.432,PI)
         if(shut){
            B(x,1.781,-.046,W-.059,2.279,.118,coat)
            B(x,1.771,-.119,W-.121,2.231,.039,F.plaster)
            for(let j of [-1.5,-.5,.5,1.5])frame(x+j*(W-.186)/4,1.756,.034,(W-.191)*.197,1.812,.033,light,.034)
         }
      }
      if(door||service){
         if(!door)B(x,1.634,-.081,W-.073,.071,.144,coat)
         if(door){
            // Clear passage through the parted doors. Leaf and pull
            // handles fold back along the reveals, away from the path.
            for(let s of pair)G(x+s*(W*.5-.081),0,-.654,-s*H,()=>{
               frame(0,1.378,0,1.081,2.703,.092,coat,.081)
               plane(M.pane,0,1.374,-.003,.943,2.526)
               B(0,.214,-.009,.962,.33,.111,coat)
               B(0,1.587,.005,.978,.062,.093,shade)
               R(-s*.442,.881,.118,-s*.442,1.341,.118,.016,brass,7)
               for(let y of [.887,1.33])R(-s*.442,y,.118,-s*.442,y,.013,.014,brass,6)
            })
            B(x,.022,-.073,W,.033,.317,slate)
            inked('number',x,2.758,.049,.392,.179)
         }else{
            frame(x,1.392,-.079,W-.134,2.703,.097,coat,.073)
            B(x,1.365,-.135,W-.241,2.589,.052,slate)
            B(x,1.371,-.036,.048,2.601,.09,light)
            B(x,.24,-.039,W-.159,.367,.117,coat)
            R(x+.21,.857,.036,x+.21,1.221,.036,.014,brass,7)
         }
      }
      const bar=door||service?2.76:2.912
      B(x,bar,-.062,W-.069,.081,.181,coat)
      if(glass||shut){
         const a=door||shut?bar+.045:.674
         plane(M.pane,x,(a+4.064)*.5,-.071,W-.076,4.064-a)
      }else B(x,3.357,-.096,W-.138,1.272,.092,shade)
      if(shut){
         for(let j=-6;j<=6;j++)B(x+j*(W-.29)/12,3.463,.018,.019,1.056,.027,slate)
         B(x,3.789,.026,W-.116,.032,.037,light)
      }
      if(type==='glass'&&i===2)inked('invitation',x-.342,1.392,.032,.57,.427)
   }
   function exterior(L,n,main){
      const step=L/n
      for(let i=0;i<=n;i++)pillar((i-n/2)*step+(i===0?.109:i===n?-.109:0),i===0||i===n)
      for(let i=0;i<n;i++){
         const x=(i+.5-n/2)*step
         const type=main?i===1?'door':'glass':['rear','rear','shutter','shutter','glass','glass','shutter','shutter','glass','glass'][i]
         bay(x,step,type,i)
         if(!main&&near){
            B(x,.021,.633,step-.028,.077,1.189,slate)
            inked('vault',x,.066,.679,step-.068,1.052,0,-H)
         }
      }
      belt(0,4.476,.015,L-.033,.343,.432,coat)
      if(near){
         B(0,4.366,.235,L-.063,.061,.097,light)
         for(let i=0;i<n*6;i++)B(((i+.5)/n/6-.5)*L,4.266,.178,.094,.137,.173,shade)
      }
   }
   function spring(){
      exterior(w,3,true)
      if(near){
         inked('name',0,3.314,-.114,1.318,.226)
         inked('name',0,3.314,-.126,1.318,.226,PI)
      }
   }
   function mercer(){
      G(-4.15,0,-10.776,-H,()=>exterior(21.5,10,false))
   }
   function head(L,n,main){
      const b=(L-.018)/n
      if(!near)return
      for(let f=0;f<4;f++){
         const y=4.65+(f+1)*rh
         const top=y-.53
         // Head mouldings with radiused corners and a raised central key.
         for(let i=0;i<n;i++){
            const x=(i+.5-n*.5)*b,u=b*.395
            if(f<3){
               B(x,top+.043,.064,2*u-.379,.097,.116,light)
               B(x,top+.054,.126,.149,.217,.086,coat)
               for(let s of pair){
                  const X=x+s*u
                  B(X-s*.073,top-.054,.047,.194,.22,.128,coat,0,0,s*.76)
                  R(X-s*.251,top+.041,.108,X-s*.074,top-.031,.108,.044,light,6)
                  R(X-s*.074,top-.031,.111,X-s*.013,top-.188,.111,.041,light,6)
               }
            }
            if(f===0&&(main||[1,2,3,6].includes(i))||f===2&&!main&&[2,7].includes(i)){
               for(let s of pair){
                  const rise=.418
                  B(x+s*b*.247,y+.203,.241,b*.543,.116,.229,coat,0,0,-s*atan2(rise,b*.49))
                  B(x+s*b*.247,y+.257,.242,b*.534,.053,.284,light,0,0,-s*atan2(rise,b*.49))
               }
            }
         }
         for(let j=0;j<=n;j++){
            const x=(j-n*.5)*b+(j===0?.099:j===n?-.099:0)
            B(x,top+.214,.158,.259,.126,.181,shade)
            if(!eco&&f===3){
               B(x,top-.147,.151,.192,.548,.11,coat)
               for(let s of pair)R(x+s*.079,top-.321,.19,x+s*.202,top-.102,.209,.046,light,7)
            }
         }
      }
   }
   function springHead(){head(w,3,true)}
   function escape(){
      const steel=0x445059
      G(-4.15,0,-10.776,-H,()=>{
         head(21.5,10,false)
         for(let f=0;f<5;f++){
            const y=f?4.749+(f-1)*rh:3.189,top=f?y+rh:4.749
            const a=f?4.161:2.581,b=f?10.442:6.48
            const w=b-a
            B((a+b)*.5,y,.759,w,.068,1.257,steel)
            B((a+b)*.5,y-.063,1.379,w+.054,.151,.067,coat)
            for(let u of [a+.172,b-.172])R(u,y-1.097,.139,u,y-.092,1.296,.038,steel,5)
            if(!near)continue
            if(f){
               for(let j=0;j<=36;j++){
                  const u=a+(b-a)*j/36
                  B(u,y+.461,1.331,j%6?.016:.036,.926,.032,shade)
               }
               R(a,y+.914,1.331,b,y+.914,1.331,.021,light,6)
               for(let u of [a,b])R(u,y+.916,.23,u,y+.916,1.332,.022,light,6)
            }
            if(f===4)continue
            const from=f?4.46:4.283,to=f?9.598:6.339,lower=y
            for(let s of [.497,1.174]){
               R(from,lower,.01+s,to,top,.01+s,.049,steel,6)
               R(from,lower+.873,s,to,top+.873,s,.021,light,5)
            }
            const n=f?eco?13:22:8
            for(let j=0;j<n;j++){
               const t=(j+.5)/n,X=from+(to-from)*t,Y=lower+(top-lower)*t
               B(X,Y,.839,(to-from)/n+.017,.037,.689,shade)
               B(X,Y+.423,1.176,.015,.846,.018,steel)
            }
         }
      })
   }

   function inside(){
      B(4.032,2.369,-10.724,.163,4.842,21.346,F.plaster)
      B(3.926,.06,-8.909,.055,.143,17.698,0xb6ab9c)
      B(.051,2.171,-21.331,8.108,4.954,.319,coat)
      B(.018,4.611,-10.709,8.259,.261,21.406,F.plaster)
      B(.029,-.079,-10.728,8.197,.174,21.147,slate)
      B(.02,2.219,-17.943,8.182,4.492,.26,F.plaster)
      plane(F.floorM,-.018,.017,-9,8.14,17.94,0,-H)
      B(-3.893,.084,-8.886,.262,.122,17.693,slate)
      for(let j=0;j<16;j++){
         const a=-.742-j*1.074
         inked('grille',-3.889,.151,a,1.041,.213,-H,-H)
      }
      for(let t of [-2.049,1.768]){
         B(t,2.188,-17.747,2.684,4.41,.136,coat)
         frame(t,1.37,-17.648,2.591,2.701,.098,slate,.074)
         B(t,1.379,-17.662,.073,2.588,.129,shade)
         B(t,3.501,-17.626,2.527,1.391,.064,shade)
         for(let s of pair){
            for(let [y,j] of [[.543,.796],[1.893,1.278]])frame(t+s*.615,y,-17.642,1.081,j,.1,light,.047)
            R(t+s*.162,.862,-17.491,t+s*.162,1.106,-17.491,.016,brass,6)
            for(let y of [.874,1.101])R(t+s*.162,y,-17.49,t+s*.162,y,-17.632,.015,brass,6)
            B(t+s*.619,3.477,-17.563,1.117,1.233,.039,0x49545a)
         }
      }
      // Exposed sprinkler main and industrial fittings. Four recessed
      // tracks carry lamps aimed at the wall and furniture.
      R(3.617,4.228,-.186,3.617,4.228,-17.688,.041,shade,7)
      for(let i=0;i<4;i++){
         const z=-1.232-i*4.689
         R(-3.841,4.232,z,3.827,4.232,z,.022,shade,6)
         for(let x of [-3.364,-.778,2.78]){
            R(x,4.221,z,x,4.103,z,.013,slate,6)
            R(x,4.11,z,x,4.086,z,.041,brass,6)
            R(x,4.234,z,x,4.454,z,.009,slate,5)
         }
      }
      for(let x of [-1.816,1.927]){
         B(x,4.397,-8.87,.041,.056,16.82,iron)
         for(let i=0;i<7;i++){
            const z=-1.746-2.376*i,s=i%2?1:-1
            B(x,4.324,z,.061,.107,.084,iron)
            R(x,4.28,z,x+.083*s,4.162,z+.057,.068,iron,8)
            R(x+.084*s,4.161,z+.057,x+.091*s,4.149,z+.062,.055,M.cool,7)
         }
      }
      // The exhibition is a new arrangement in a warm, naturally lit
      // envelope. The timber partitions remain behind the shutter lines.
      for(let z of [-6.471,-15.06]){
         B(-3.881,1.451,z,.122,2.885,4.096,F.plaster)
         for(let j of [-1,0,1]){
            const Z=z+j*.986
            B(-3.742,1.524,Z,.171,.32,.728,[0x553628,0xb4987e,0x45362f][j+1])
            B(-3.645,1.523,Z,.031,.273,.679,[0x8a5d39,0xd0a868,0x514138][j+1])
         }
      }
   }
   function install(){
      const {nut,ply}=F
      const rust=0xaa391f,pewter=M.steel
      for(let [style,X,Z,a,W,D] of q.fixtures)G(X,0,Z,a,()=>{
         shadow(0,0,W+.74,D+.589)
         const L=W/2,J=D/2
         if(style==='bench'){
            for(let s of pair)B(s*(L-.028),.445,0,.056,.849,D,nut)
            B(0,.382,0,W-.112,.058,D-.011,nut)
            B(0,.448,-J+.029,W-.111,.823,.055,nut)
            B(0,.208,.015,.061,.342,D-.192,nut)
            B(0,.403,J+.003,W-.121,.017,.012,0x9e6b46)
         }else if(style==='desk'){
            B(0,.783,0,W,.053,D,nut)
            B(0,.724,-J+.028,W-.023,.146,.049,nut)
            for(let s of pair){
               const x=s*(L-.069)
               B(x,.384,.01,.069,.739,D-.106,nut)
               B(x,.744,.012,.094,.019,D-.099,0x885738)
            }
            B(-L+.372,.423,-.011,.54,.625,D-.112,nut)
            for(let j=0;j<4;j++){
               const y=.19+.149*j
               B(-L+.365,y,J-.058,.519,.137,.064,ply)
               B(-L+.364,y+.03,J-.024,.183,.026,.021,slate)
            }
            for(let i=0;i<4;i++)B(.391,.824+i*.029,.157,.289,.029,.197,[linen,0xd8ceae,0xbd6034,0xf1e3c8][i],i*.107)
            inked('invitation',.388,.932,.157,.282,.194,.322,-H)
            B(.027,.818,.101,.162,.018,.093,slate)
            B(.039,.907,.083,.154,.171,.036,slate,0,-.096)
         }else if(style==='shelf'){
            for(let t of pair){
               B(t*(L-.03),.852,0,.06,1.667,D,ply)
               B(t*(L-.037),1.648,0,.081,.018,D+.01,0xb47e44)
            }
            for(let j=0;j<4;j++){
               const y=.138+j*.336
               B(0,y,-.017,W-.122,.043,D-.05,ply)
               if(j===1||j===2){
                  B(0,y+.129,.047,W-.245,.204,D-.019,nut)
                  B(0,y+.13,J+.046,W-.208,.221,.057,ply)
                  B(0,y+.161,J+.084,.224,.036,.035,0x51311b)
               }
            }
            B(0,1.682,-.032,W-.111,.056,D-.071,ply)
         }else if(style==='low'){
            B(0,.364,0,W,.055,D,ply)
            B(0,.263,-J+.038,W-.019,.171,.053,ply)
            for(let t of pair){
               B(t*(L-.064),.192,.014,.068,.341,D-.121,ply)
               B(t*(L-.019),.119,.013,.036,.194,D-.092,shade)
            }
         }else if(style==='chest'){
            B(0,.439,-.043,W-.167,.783,D-.163,shade)
            for(let s of pair){
               B(s*(L-.024),.481,0,.048,.902,D,rust)
               B(0,.493+s*.408,.014,W-.106,.041,D-.108,rust)
               for(let j=0;j<3;j++){
                  B(s*(L-.103)*.51,.256+.221*j,J-.009,L-.124,.193,.039,0xcb4a25)
                  B(s*(L-.103)*.51,.299+.221*j,J+.024,.362,.068,.032,ink)
               }
            }
         }else if(style==='steel'){
            B(0,.73,0,W,.048,D,pewter)
            for(let s of pair){
               B(s*(L-.056),.392,0,.052,.679,D-.093,pewter)
               B(0,.627,s*(J-.083),W-.132,.122,.039,slate)
               B(s*(L-.056),.049,0,.081,.034,D-.041,shade)
            }
         }else if(style==='chair'){
            for(let s of pair)B(s*(L-.021),.369,0,.042,.691,D,rust)
            B(0,.419,.018,W-.083,.046,D-.055,0xc4512d)
            B(0,.511,-J+.036,W-.079,.728,.041,0xd55834)
            B(0,.193,.089,.038,.321,D*.54,0x9e391e)
         }
      })
      // Small wall studies. Different dimensions, support and floating
      // depth give each a physical edge when approached obliquely.
      for(let [j,Z] of [-4.828,-8.095,-10.758,-14.377].entries()){
         const w=[1.817,1.61,1.488,2.164][j],h=j===1?.802:1.127
         G(3.868,1.578,Z,-H,()=>{
            B(0,0,-.034,w,h,.094,0xc69d72)
            B(-w*.133,-h*.125,.028,w*.691,h*.75,.044,[0x494640,0x6c3524,0x2c3030,0x584532][j])
            B(w*.278,-h*.175,.061,w*.154,h*.658,.111,[0x92351f,0x39383c,0xc18c57,0x813425][j])
            B(-.062,h*.28,.102,w*.475,h*.07,.195,F.ply)
            B(w*.5+.169,-h*.427,-.028,.146,.092,.019,0xfffced)
         })
      }
      actor(2.528,-1.471,-1.134,'clerk')
      actor(-1.606,-4.139,-3.064,'view')
      actor(2.617,-10.537,H,'view')
      if(!eco)actor(-2.336,-15.63,.881,'browse')
   }
   if(!near){
      B(0,2.201,-10.732,7.936,4.592,21.176,shade)
      spring();mercer();escape()
      return
   }
   phases(k,spring,mercer,springHead,escape,inside,install)
}
{
   const fixtures=[
      ['desk',2.516,-2.255,PI,2.147,.859],
      ['low',-2.353,-2.293,0,1.696,.716],
      ['bench',-2.641,-6.335,H,2.184,.829],
      ['shelf',2.298,-5.943,-H,1.969,.854],
      ['chest',-1.811,-9.768,0,1.818,.734],
      ['chair',1.686,-8.187,-H,.629,.734],
      ['steel',1.823,-12.376,-H,2.168,1.061],
      ['low',-2.477,-13.262,0,1.99,.839],
      ['chair',-1.424,-14.483,.932,.709,.753],
      ['bench',1.517,-15.901,PI,2.189,.841]
   ]
   const q={name:'sohoJudd',bin:'1007585',x:86.85,z:-162.974,a:0,w:8.3,d:21.526,h:23.198,num:101,
      entry:0,door:1.821,label:['Judd Foundation','101 Spring Street · SoHo'],bayCount:b=>b.cross?3:10,
      fixtures,build:judd}
   q.valid=(u,v)=>{
      if(v>.494||v< -17.102||abs(u)>3.517)return false
      if(v> -1.417)return abs(u)<.864
      for(let [,x,z,a,W,D] of fixtures){
         const dx=u-x,dz=v-z
         if(abs(dx*cos(a)-dz*sin(a))<W*.5+.217&&abs(dx*sin(a)+dz*cos(a))<D*.5+.217)return false
      }
      return true
   }
   register(q)
}

// The two entrance planes straddle the north limit of the detailed SoHo
// district. Register only the outer reveal in its fixed-height walking
// grid. City movement takes over past the sill, including both staircases.
const appleStore=(()=>{
   const W=23.2,D=29,height=11.623,front=.027,main=.536,upper=5.434
   const lobby=1.469,rise=(main-front)/3,going=.347,vest=lobby+3*going
   const start=7.243,count=28,run=.323,riser=(upper-main)/count,landing=start+run*count
   const bridge=5.424,edge=2.827,tread=1.63
   const tables=[],cubes=[],stools=[],crowd=[]
   function table(type,level,u,d,w,l,chair=false){
      const n=tables.length
      tables.push({type,level,u,d,w,l,n})
      if(chair)for(let s of pair){
         stools.push({level,x:u+s*(w*.5+.389),z:-d,face:-s*PI*.5})
         if(type==='genius'||type==='training')stools.push({level,x:u,z:-d+s*(l*.5+.358),face:(s>0?PI:0)})
      }
   }
   // The deliberately offset rows leave continuous sightlines down
   // the long centre aisle and clear paths around the demonstration.
   for(let s of pair)for(let i=0;i<3;i++){
      const d=7.486+4.161*i
      table(['phone','pad','mac'][i],main,s*4.626,d,1.213,2.923)
      table(['pad','mac','phone'][i],main,s*7.879,d+.135,1.179,2.982)
      if(s===1)for(let x of [4.741,7.762])table(i===1?'phone':'pad',upper,x,d,1.151,2.672)
   }
   table('checkout',main,7.197,2.976,1.456,3.476)
   table('training',main,-4.863,3.063,1.064,1.639,true)
   table('training',main,-7.665,3.078,1.051,1.634,true)
   table('training',upper,5.57,2.411,1.36,1.26,true)
   for(let i=0;i<6;i++)table('genius',upper,-5.192-i%2*2.797,2.47+2.665*i,1.371,1.347,true)
   for(let i=0;i<2;i++)for(let s of pair){
      const d=20.467+i*4.075
      table(i?'mac':'phone',main,s*5.64,d,1.22,2.895)
      table('training',main,s*1.769,d,1.155,1.794,true)
   }
   for(let i=0;i<2;i++)for(let j=-5;j<=5;j++){
      const x=j*1.22+(i?.246:0),a=-x*.049
      cubes.push({x,z:-23.292+i*1.897-.034*x*x,angle:a,bench:!i&&abs(j)<4})
   }
   for(let [x,d,a,role] of [[5.877,2.17,H,'clerk'],[5.612,7.913,-H,'view'],[-3.582,11.84,-H,'browse'],
      [-8.972,6.616,H,'view'],[8.999,15.017,-H,'view'],[4.449,21.331,H,'browse'],[-7.107,24.587,.526,'view']])
      crowd.push([x,-d,a,role,0,main])
   for(let [x,d,a,role] of [[3.847,7.24,H,'view'],[6.376,14.872,-H,'browse'],[-3.47,8.983,-H,'clerk'],
      [-6.901,18.467,2.786,'view'],[3.272,25.737,2.032,'clerk']])crowd.push([x,-d,a,role,0,upper])
   for(let j of [1,5,11,15,19,24,33,49]){
      const p=stools[j]
      crowd.push([p.x,p.z,p.face,'reader',.488,p.level])
   }
   for(let i of [2,6,8,12,15,18,20]){
      const p=cubes[i]
      crowd.push([p.x,p.z,p.angle+PI,'view',.472,upper])
   }
   function level(u,v,y){
      const x=abs(u),d=-v
      if(x>W/2||d<-.032||d>D)return
      if(x<=tread&&d>=start&&d<landing)return main+min(count,1+floor((d-start)/run))*riser
      if(y>upper+.26||x<=tread&&d>=landing&&d<landing+.716&&y>main+3.71)return upper
      if(x<2.557&&d<vest)return front+(d<lobby?0:(floor((d-lobby)/going)+1)*rise)
      return main
   }
   function valid(u,v,y){
      const x=abs(u),d=-v
      if(x>W/2+.117||d<-.47||d>D+.162)return
      if(x>10.834||d>27.937||d<.736&&x>1.102)return false
      const deck=level(u,v,y)
      if(deck===undefined)return d<0&&x<1.101
      if(d<1.315&&x<2.652)return x<1.087&&deck<upper
      if(x>9.816&&d>5.131&&d<18.286)return false
      if(d>18.445&&x>7.982)return false
      if(abs(x-3.022)<.433&&(abs(d-6.109)<.545||abs(d-13.066)<.412||abs(d-18.332)<.402))return false
      if(deck===upper){
         if(x<edge+.198&&d>bridge-.17&&d<landing+.22&&x>tread-.203)return false
         if(x<=tread-.203&&d>bridge-.173&&d<start)return false
         if(d>26.713)return false
         for(let p of cubes)if(abs(u-p.x)<(p.bench?.782:.559)&&abs(v-p.z)<.558)return false
      }else{
         if(d<vest+.192&&x>2.06&&x<2.891)return false
         if(d<1.135&&x>2.076)return false
         if(d>=start-.152&&d<landing+.153&&x<tread+.271&&x>tread-.211)return false
         if(d>=landing&&x<tread+.173&&d<landing+.161)return false
         if(d>26.52)return false
      }
      for(let t of tables){
         if(t.level!==deck)continue
         if(abs(u-t.u)<t.w*.5+.213&&abs(t.d-d)<t.l*.5+.216)return false
      }
      for(let p of stools)if(p.level===deck&&hypot(u-p.x,v-p.z)<.359)return false
      return true
   }
   return {name:'sohoApple',bin:'1007985',x:19.3,z:-323.974,a:0,w:W,d:D,h:height,num:103,
      entry:0,door:2.746,label:['Apple SoHo','103 Prince Street · SoHo'],whole:true,valid,walk:level,
      threshold:(u,v)=>abs(u)<1.101&&v>-.106&&v<.555,build:apple,
      front,main,upper,lobby,rise,going,vest,start,count,run,riser,landing,bridge,edge,tread,tables,stools,cubes,crowd}
})()

function princePaper(k){
   if(k.shared.princePaper)return k.shared.princePaper
   const {T}=k,r=k.rng(103124),rect={}
   const map=k.tex(1024,1024,c=>{
      function slot(n,x,y,w,h,bg,draw){
         rect[n]=[(x+2)/1024,1-(y+2)/1024,(x+w-2)/1024,1-(y+h-2)/1024]
         c.save();c.translate(x,y)
         c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=bg;c.fillRect(0,0,w,h);draw(w,h);c.restore()
      }
      const rounded=(x,y,w,h,d,t)=>{
         c.beginPath();c.roundRect(x,y,w,h,d);c.fillStyle=t;c.fill()
      }
      function word(t,x,y,w,n,style,weight=500,align='center'){
         c.textBaseline='middle';c.textAlign=align;c.font=weight+' '+n+'px Arial';c.fillStyle=style;c.fillText(t,x,y,w)
      }
      function circle(x,y,a,b,col,ang=0){
         c.beginPath();c.ellipse(x,y,a,b,ang,0,PI*2)
         c.fillStyle=col;c.fill()
      }
      const hues=[['#06153f','#1c4cba','#46c4fb','#c9ffff'],['#341045','#93106e','#ff703a','#fff8c4'],
         ['#190e46','#4521b9','#db6bf8','#ffb6a8'],['#222e2c','#33669e','#67d4b7','#bffc9a']]
      function abstract(i,w,h){
         const colors=hues[i%4]
         const g=c.createLinearGradient(w*.33,h,w*.55,0)
         colors.forEach((s,j)=>g.addColorStop(j/3,s))
         c.fillStyle=g;c.fillRect(0,0,w,h)
         for(let t=-1;t<3;t++){
            let x=w*(.28+t*.28),y=h*(.58+.18*t)
            const b=c.createLinearGradient(x-w*.54,y-h*.38,x+w*.55,y+h*.36)
            for(let m of [0,1,2,3])b.addColorStop(m/3,colors[(m+t+4)%4])
            circle(x,y,w*.874,h*.246,b,-.724-.37*t+i*.252)
         }
      }
      // An original screen for a photographic workshop and a device wall.
      slot('forum',0,0,768,372,'#100c1f',(w,h)=>{
         const g=c.createRadialGradient(578,217,0,578,217,311)
         g.addColorStop(0,'#94368a');g.addColorStop(1,'#0c1024')
         c.fillStyle=g;c.fillRect(0,0,w,h)
         for(let i=0;i<82;i++){
            const p=i*.017
            const a=c.createLinearGradient(405,12,632,367)
            a.addColorStop(0,'#f4c96a');a.addColorStop(.37,'#f33958');a.addColorStop(.71,'#b992fc');a.addColorStop(1,'#21c9e3')
            c.beginPath()
            c.moveTo(301+162*p,-30);c.bezierCurveTo(629-249*p,169,308+453*p,352-234*p,544+189*p,387)
            c.lineWidth=i%7?.92:4.416;c.strokeStyle=a;c.stroke()
         }
         word('Today at Apple',51,117,313,48,'#fff',600,'left')
         word('Photo Walk',52,205,242,34,'#ece6ff',500,'left')
         word('Cast Iron in SoHo',53,246,243,23,'#f6ccbb',500,'left')
         word('103 Prince Street     New York',51,334,281,18,'#d4dce8',400,'left')
      })
      slot('blade',768,0,256,256,'#121416',()=>{
         // White inlay on the double-faced blade above Station A.
         circle(148,60,12,32,'white',.719)
         c.beginPath();c.moveTo(129,89)
         c.bezierCurveTo(103,86,101,73,74,87);c.bezierCurveTo(25,119,71,213,97,214)
         c.bezierCurveTo(112,215,117,204,132,205);c.bezierCurveTo(155,207,157,221,173,208)
         c.bezierCurveTo(187,198,195,181,199,169);c.bezierCurveTo(170,153,163,125,194,100)
         c.bezierCurveTo(177,72,154,81,129,89);c.fillStyle='#fffefd';c.fill()
      })
      slot('station',0,372,512,96,'#b5a793',()=>{
         for(let [y,t] of [[56,'#eee6cf'],[51,'#47382e'],[45,'#e3d1b7']])word('S T A T I O N   A',256,y,463,65,t,600)
      })
      slot('postal',0,468,1024,72,'#cbb99f',()=>{
         for(let [y,t] of [[40,'#f1e7cf'],[37,'#3c3228'],[31,'#dfd3bd']])word('U N I T E D   S T A T E S   P O S T   O F F I C E',512,y,989,57,t,600)
      })
      slot('service',512,372,512,96,'#edebe8',()=>word('Genius Bar',256,51,316,49,'#363435',500))
      for(let [n,t] of ['Mac','iPhone','Audio'].entries())slot('type'+n,768,256+n*38,256,38,'#f7f6f2',()=>word(t,128,20,212,29,'#1a1c20',500))
      for(let i=0;i<4;i++){
         slot('phone'+i,i*98,540,98,192,'#121923',(w,h)=>{
            abstract(i,w,h);rounded(33,6,32,10,5,'#101123')
            word('9:41',49,47,75,32,'#fff',500)
            rounded(29,180,41,3,1,'#eeeef1')
         })
         slot('screen'+i,392+i%2*316,540+floor(i/2)*206,316,206,'#111',(w,h)=>{
            abstract(i,w,h)
            c.fillStyle='#fcfcf7a2';c.fillRect(0,0,316,9);rounded(43,171,227,29,9,'#eeeeee7e')
            for(let j=0;j<12;j++){
               rounded(47+j*18.4,177,16,16,4,['#297cff','#ee6859','#4fc658','#fff','#f8cb75','#4b489a'][j%6])
               rounded(50+j*18.4,179,9,10,2,'#ffffff80')
            }
         })
      }
      for(let i=0;i<2;i++)slot('poster'+i,i*192,732,192,292,i?'#171018':'#fffefa',()=>{
         word(i?'iPhone':'iPad',96,44,151,33,i?'#f9f8ee':'#151417',600)
         for(let j=0;j<4;j++){
            c.save();c.translate(24+j*42,179+13*sin(j));c.rotate(.277)
            const t=i?['#dad0bb','#5e7594','#999fa3','#b6b2af']:['#9dd8f2','#ddb5ef','#f8c296','#fbf5b1']
            rounded(-33,-76,78,176,12,'#45444a');rounded(-31,-75,75,173,11,t[j])
            for(let y of [-58,-36]){
               circle(-18,y,11,11,'#727481');circle(-18,y,8.8,8.8,'#131424')
               circle(-20,y-3,2.3,2.3,'#c1e6fc')
               if(!i)break
            }
            c.restore()
         }
      })
      slot('keys',392,952,315,72,'#b9babd',()=>{
         for(let j=0;j<5;j++)for(let i=0;i<15;i++){
            rounded(4+i*20.52,4+j*13.25,18,11,2,'#1b1918')
            if(j===4&&i>=5&&i<=9)rounded(109,55,94,11,2,'#1e1d1c')
            else if(j<4)rounded(9+i*20.52,9+j*13.25,6,2.5,.7,'#c9c9cc')
         }
      })
      slot('grille',707,952,317,72,'#292e33',()=>{
         for(let j=0;j<9;j++)for(let i=0;i<48;i++){
            c.fillStyle='#696965';c.fillRect(i*6.7,j*8.3,5.2,6.5)
         }
      })
   })
   const light=new T.MeshBasicMaterial({map,toneMapped:false})
   // Slow colour drift restricted to the right of the workshop screen.
   // The title, façade lettering and device labels stay fixed and sharp.
   if(!k.eco&&k.time)light.onBeforeCompile=shader=>{
      shader.uniforms.forumTime=k.time
      shader.fragmentShader='uniform float forumTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         if(vMapUv.x<.749 && vMapUv.x>.32 && vMapUv.y>.638){
            float b=smoothstep(.32,.45,vMapUv.x);
            float f=sin(vMapUv.y*17.+forumTime*.51+sin(vMapUv.x*21.-forumTime*.33));
            vec3 colour=diffuseColor.rgb;
            diffuseColor.rgb=mix(colour,colour.brg,b*(.16+.117*f));
            diffuseColor.rgb*=1.+b*.114*f;
         }
      `)
   }
   const print=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x676967,roughness:.594})
   const brick=k.tex(512,512,c=>{
      c.fillStyle='#b29c7b';c.fillRect(0,0,512,512)
      for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
         const x=(i+(j%2)*.5)*64,y=j*512/24
         c.fillStyle=['#b49974','#c4ab86','#c8b48c','#c8ac82','#d3bd9a','#c9ae86','#be9e7d'][floor(r()*7)]
         c.fillRect(x+.67,y+1.036,62.17,19.618)
         c.fillStyle='#f1dabc85';c.fillRect(x+.93,y+1.418,61.715,1.556)
         c.fillStyle='#674e3449';c.fillRect(x+.786,y+19.472,62.451,1.128)
      }
      for(let i=0;i<5087;i++){
         c.fillStyle=i%3?'#f1dfc735':'#5d4c4037';c.fillRect(512*r(),512*r(),4*r(),1.5*r())
      }
   })
   brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(.57,.57)
   const buff=new T.MeshStandardMaterial({map:brick,roughness:.812,emissiveMap:brick,emissive:0x241905})
   return k.shared.princePaper={rect,map,light,print,buff}
}

function princeGallery(k){
   if(k.shared.princeGallery)return k.shared.princeGallery
   const {T}=k,r=k.rng(129374)
   const clear=new T.MeshBasicMaterial({color:0x89daea,transparent:true,opacity:.144,depthWrite:false,
      side:T.DoubleSide,forceSinglePass:true})
   clear.userData.noShadow=true
   if(!k.eco)clear.onBeforeCompile=shader=>{
      // A faint analytic image of the facing light panels on each of the
      // long glass beams and rails. No offscreen render or screen lookup.
      shader.vertexShader='varying vec3 princeEye, princeNormal;\n'+shader.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         princeEye=mvPosition.xyz*mat3(viewMatrix);
         princeNormal=normalize(normalMatrix*normal)*mat3(viewMatrix);
      `)
      shader.fragmentShader='varying vec3 princeEye, princeNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec3 ray=normalize(princeEye);
         vec3 N=normalize(princeNormal);
         vec3 bounced=reflect(ray,N);
         float f=pow(1.-abs(dot(ray,N)),4.);
         float t=max(0.,bounced.y);
         float ridge=smoothstep(.34,.74,t);
         float light=.14+.37*ridge;
         vec3 sky=mix(vec3(.19,.27,.32),vec3(.83,.98,1.),light);
         vec3 pos=cameraPosition+princeEye;
         float cut=pos.y<11.779 ? 11.236 : 16.809;
         vec2 spot=pos.xz+bounced.xz*max(0.,cut-pos.y)/max(.015,bounced.y);
         vec2 cell=abs(fract((spot-vec2(19.3,-323.974))/vec2(3.62,3.61))-.5);
         vec2 glow=1.-smoothstep(vec2(.246,.21),vec2(.351,.343),cell);
         float lamp=glow.x*glow.y*smoothstep(.22,.52,bounced.y);
         diffuseColor.rgb=mix(diffuseColor.rgb,sky,.672)+lamp*vec3(.56,.49,.38);
         diffuseColor.a=.085+.384*f+.16*lamp;
      `)
   }
   const material=(color,emissive,roughness=.498,metalness=0)=>new T.MeshStandardMaterial({color,emissive,roughness,metalness})
   const maple=k.tex(256,512,c=>{
      c.fillStyle='#dcb285';c.fillRect(0,0,256,512)
      for(let i=0;i<763;i++){
         const x=r()*256,y=512*r()-66
         c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+.78,y+45*r(),x+4*r()-2,y+127,x+.537*r(),y+172)
         c.strokeStyle=i%3?'#94522630':'#ffe5a943';c.lineWidth=.201+1.24*r();c.stroke()
      }
      for(let j=0;j<4;j++){
         c.fillStyle=j%2?'#ffdfab20':'#86624815';c.fillRect(j*64,0,64,512)
      }
   })
   maple.wrapS=maple.wrapT=T.RepeatWrapping;maple.repeat.set(.876,.342)
   const wood=new T.MeshStandardMaterial({map:maple,emissiveMap:maple,emissive:0x886443,roughness:.457})
   const terrazzo=k.tex(384,384,c=>{
      c.fillStyle='#c2c1bc';c.fillRect(0,0,384,384)
      for(let i=0;i<7509;i++){
         c.fillStyle=['#29272523','#fff9e629','#8d918532'][i%3];c.fillRect(r()*384,r()*384,r()*4,r()*5)
      }
      for(let i=0;i<3;i++){
         c.fillStyle='#807c79';c.fillRect(i*128,0,.718,384);c.fillRect(0,i*128,384,.718)
         c.fillStyle='#ede6dc';c.fillRect(i*128+.79,0,.614,384);c.fillRect(0,i*128+.79,384,.614)
      }
   })
   terrazzo.wrapS=terrazzo.wrapT=T.RepeatWrapping
   const granite=new T.MeshStandardMaterial({map:terrazzo,emissiveMap:terrazzo,emissive:0x68655f,roughness:.43})
   // The first and second floors share one tile grid, interrupted only
   // by the stair opening. Project broad lights from the correct storey.
   if(!k.eco)granite.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 shopRay;\n'+s.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         shopRay=mvPosition.xyz*mat3(viewMatrix);
      `)
      s.fragmentShader='varying vec3 shopRay;\n'+s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 eye=normalize(shopRay);
         vec3 p=shopRay+cameraPosition;
         vec2 room=p.xz-vec2(19.3,-323.974);
         vec2 lit=room+eye.xz*4.31/max(.1,-eye.y);
         vec2 offset=abs(fract((lit-vec2(1.62,.43))/vec2(3.62,3.61))-.5);
         vec2 f=1.-smoothstep(vec2(.113,.102),vec2(.47,.449),offset);
         float end=(1.-smoothstep(10.,12.,abs(lit.x)))*smoothstep(-28.,-25.,lit.y);
         float ceiling=smoothstep(-2.,1.,-lit.y);
         float streak=1.-smoothstep(.5,3.75,abs(lit.x));
         float atrium=streak*smoothstep(5.34,6.54,-lit.y)*(1.-smoothstep(15.9,19.3,-lit.y));
         diffuseColor.rgb+=end*(vec3(.163,.153,.138)*f.x*f.y*ceiling+vec3(.062,.086,.113)*atrium);
         float sun=1.-smoothstep(3.17,8.61,abs(room.x));
         float coast=1.-smoothstep(.9,4.33,abs(room.y));
         diffuseColor.rgb+=vec3(.061,.076,.091)*(sun+coast);
      `)
   }
   const warm=new T.MeshBasicMaterial({color:0xfff4dc})
   const white=material(0xf1eee7,0x817e75,.791),mesh=material(0xb1b5b9,0x5a6264,.557,.131)
   const metal=material(0xe2e2df,0x515155,.292,.534)
   const glassEdge=material(0x4a9597,0x125556,.196,.172)
   const frosted=material(0xd6f4f0,0x759c9c,.347,.15)
   const panel=material(0xd6d6d0,0x77746d,.663)
   return k.shared.princeGallery={wood,granite,warm,white,mesh,metal,glassEdge,frosted,panel,clear}
}

function apple(k,q,lod){
   const {box:B,group:G,rod:R,T}=k
   const {plane,frame,belt,actor,mesh}=tools(k)
   const near=lod===0,eco=k.eco
   const {w,d,h,front,main,upper,lobby,rise,going,vest,start,count,run,riser,landing,bridge,edge,tread}=q
   const ash=0xb29d83,dressed=0xc2b196,trim=0xe3d3bb,base=0x746e62,black=0x20201e
   if(lod===2){
      B(0,h*.49,-14.511,23.145,h+.218,28.928,0xc0a484)
      B(0,10.372,-14.564,23.469,.56,29.499,dressed)
      B(0,11.158,-10.739,6.219,1.69,18.567,0x859398)
      return
   }
   const paper=princePaper(k),M=glazing(k),F=near&&princeGallery(k)
   const printed=(id,x,y,z,W,A,a=0,b=0,lit=false)=>plane(lit?paper.light:paper.print,x,y,z,W,A,a,b,0,paper.rect[id])
   const field=paper.buff
   const stone=0x8f8275
   function pane(X,Y,W,A,high,pos,wall){
      const aperture=.083
      frame(X,Y,-.203,W,A,.191,black,aperture)
      if(high){
         for(let s of pair)if(W>2.13)B(X+s*W*.195,Y,-.191,.066,A-.168,.151,black)
         B(X,Y-A*.5+1.699,-.215,W-.173,.074,.121,black)
      }else B(X,Y+A*.5-.516,-.212,W-.172,.068,.107,black)
      if(!near){
         B(X,Y,-.275,W-.103,A-.042,.108,0x4b4e50)
         return
      }
      plane(F.clear,X,Y,-.22,W-.124,A-.13)
      if(!high&&W>2.66){
         const image='poster'+(pos===1?0:1)
         B(X,Y-.061,-.376,W*.702,A*.784,.057,paper.buff)
         printed(image,X,Y-.061,-.34,W*.702,A*.784,0,0,true)
         printed(image,X,Y-.061,-.412,W*.702,A*.784,PI,0,true)
      }else if(!high||wall){
         B(X,Y,-.395,W-.205,A-.143,.067,wall?0x645948:0xa09b92)
      }
      if(high){
         const y=Y-A*.5
         B(X,y-.089,.049,W+.231,.137,.188,dressed)
         for(let j=0;j<(W>2.13?20:8);j++){
            const m=W>2.13?20:8
            B(X+W*((j+.5)/m-.5),y-.263,.061,W/m*.761,.125,.164,ash)
         }
      }
   }
   function entrance(){
      // Station A's limestone entablature, inset lettering, raking
      // cornice, glass vestibule and the later double-sided blade.
      for(let s of pair){
         const x=s*2.543
         B(x,2.13,-.219,.473,4.431,.392,dressed)
         if(near)for(let j=0;j<8;j++){
            B(x,.248+j*.526,.042,.441,.504,.222,j%2?0xbba88f:0xc3af95)
         }
      }
      B(0,4.138,-.12,5.549,.571,.539,dressed)
      belt(0,4.473,.023,5.873,.169,.631,trim)
      B(0,3.921,.077,5.533,.111,.256,stone)
      printed('station',0,4.189,.161,2.78,.429)
      const shape=mesh.pitch??=new T.BufferGeometry()
      shape.setAttribute('position',new T.Float32BufferAttribute([-2.85,4.486,.109,2.85,4.486,.109,0,5.512,.109],3))
      shape.computeVertexNormals();k.add(shape,dressed)
      for(let s of pair){
         B(s*1.443,5.018,.116,3.062,.187,.578,dressed,0,0,-s*.352)
         B(s*1.427,5.117,.141,3.103,.071,.631,trim,0,0,-s*.352)
         B(s*1.369,4.856,.106,2.633,.044,.391,stone,0,0,-s*.352)
      }
      if(!near){
         B(0,1.91,-.256,4.722,3.859,.184,black)
         return
      }
      for(let s of pair){
         B(s*2.241,1.945,-.431,.112,3.891,.231,black)
         B(s*1.351,1.939,-.417,.084,3.859,.239,black)
         plane(F.clear,s*1.801,1.932,-.436,.859,3.693)
         G(s*1.339,0,-.434,s*.049,()=>{
            B(0,1.944,.654,.081,3.758,.081,black)
            B(0,1.944,1.288,.099,3.758,.087,black)
            for(let y of [.112,3.729])B(0,y,.632,.096,.075,1.232,black)
            plane(F.clear,0,1.926,.66,1.162,3.583,H)
            R(-s*.104,.739,1.174,-s*.104,1.514,1.174,.024,M.steel,8)
            for(let y of [.747,1.506])R(-s*.104,y,1.174,0,y,1.157,.016,M.steel,6)
         })
      }
      B(0,3.803,-.404,4.466,.158,.144,black)
      B(0,.006,-.331,4.495,.038,1.043,stone)
      for(let j=0;j<3;j++){
         const Y=front+(j+1)*rise,Z=-lobby-(j+.5)*going
         B(0,Y*.5-.004,Z,4.885,Y+.008,going-.003,0x9e9c94)
         B(0,Y-.003,Z+.124,4.841,.024,.075,0x555552)
         B(0,Y+.009,Z-.017,4.826,.021,.199,F.panel)
      }
      for(let s of pair){
         B(s*2.45,.417,-1.912,.119,.77,1.503,base)
         R(s*2.274,.063,-1.162,s*2.274,1.134,-1.162,.026,F.metal,7)
         R(s*2.274,.536,-2.694,s*2.274,1.513,-2.694,.026,F.metal,7)
         R(s*2.274,1.14,-1.116,s*2.274,1.513,-2.709,.027,F.metal,8)
      }
      blade(.021,5.832)
   }
   function blade(x,y){
      G(x,y,0,0,()=>{
         for(let Y of [.616,.551])B(0,Y,.796,.089,.064,1.678,ink)
         B(0,.032,1.148,.084,.985,.981,ink)
         for(let s of pair)printed('blade',s*.047,.032,1.148,.966,.951,s*H,0,true)
         R(0,.572,1.59,0,.97,-.086,.016,ink,5)
      })
   }
   function elevation(L,windows,principal){
      const y0=1.244,y1=4.185,y2=6.276,y3=9.337
      let left=-L*.5+.016
      for(let i=0;i<windows.length;i++){
         const [x,a]=windows[i],A=x-a*.5,Q=x+a*.5
         const gap=(A-left),portal=principal&&x===0
         if(gap>.004){
            const mid=(A+left)*.5
            B(mid,.543,-.204,gap,1.356,.454,ash)
            B(mid,.151,.006,gap,.419,.162,base)
            B(mid,5.613,-.218,gap,8.965,.476,field)
            B(mid,1.161,.056,gap,.194,.129,dressed)
         }
         const A2=portal?3.227:a<1.721?a-.119:a-.17
         if(near&&principal){
            const X=(A+left)*.5
            B(X,7.832,-.503,gap+.036,4.864,.082,F.white)
            B(x,5.856,-.514,a+.018,.833,.071,F.white)
            B(x,9.811,-.506,a+.016,.919,.079,F.white)
            for(let s of pair){
               B(x+s*(A2+a)*.25,7.808,-.512,(a-A2)*.5,3.078,.074,F.white)
               B(x+s*(A2*.5+.023),7.787,-.404,.051,3.097,.294,F.panel)
            }
            B(x,6.265,-.514,A2+.148,.075,.273,F.panel)
            if(!portal)B(X,2.944,-.497,gap-.043,4.307,.062,F.white)
         }
         for(let s of pair){
            const X=x+s*(A2+a)*.25
            B(X,(y2+y3)*.5,-.209,(a-A2)*.5,y3-y2,.448,field)
         }
         if(!portal){
            B(x,.533,-.203,a,1.301,.398,base)
            B(x,1.166,.041,a,.174,.161,dressed)
            B(x,.656,-.026,a-.197,.788,.104,0x404342)
            B(x,.235,-.035,a-.163,.078,.107,0x5b5147)
            B(x,.677,.032,.083,.741,.034,0x252d2d)
            pane(x,(y0+y1)*.5,a,y1-y0,false,i,!principal)
            B(x,5.229,-.211,a,2.092,.485,field)
            if(near&&principal){
               const f=a-.427
               frame(x,5.121,.047,f,.756,.084,ash,.055)
               B(x,5.119,.036,f-.126,.656,.077,field)
            }
         }else{
            B(0,5.287,-.246,a,1.983,.517,field)
            entrance()
         }
         pane(x,(y2+y3)*.5,A2,y3-y2,true,i,!principal&&x< -8)
         B(x,9.715,-.208,a,.764,.464,field)
         left=Q
      }
      const gap=L*.5-left-.021
      if(gap>.01){
         B(left+gap*.5,.548,-.204,gap,1.367,.453,ash)
         B(left+gap*.5,5.61,-.218,gap,8.976,.47,field)
         B(left+gap*.5,.152,.003,gap,.416,.163,base)
         if(near&&principal)B(left+gap*.5,5.511,-.494,gap-.014,9.261,.078,F.white)
      }
      B(0,9.935,-.167,L-.021,.512,.521,dressed)
      if(principal)printed('postal',0,9.949,.101,13.786,.489)
      else if(near)printed('postal',-.331,5.144,.067,10.446,.406)
      belt(0,10.315,-.073,L-.036,.312,.574,stone)
      B(0,10.523,.019,L+.277,.193,.76,trim)
      B(0,11.032,-.188,L-.046,.894,.423,field)
      B(0,11.526,-.137,L+.042,.121,.494,base)
      if(near){
         for(let j=0;j<round(L/.331);j++){
            const x=L*((j+.5)/round(L/.331)-.5)
            B(x,10.169,.171,.147,.154,.171,dressed)
         }
         for(let x of principal?[-7.619,-2.495,2.491,7.552]:[-10.756,-5.877,5.772,10.682]){
            R(x,9.491,.067,x,9.487,.537,.018,black,5)
            R(x,9.426,.477,x,9.556,.529,.079,iron,8)
            R(x,9.416,.475,x,9.399,.468,.066,M.spark,7)
         }
         if(!principal)blade(6.088,5.794)
      }
   }
   function prince(){elevation(23.146,[[-9.966,1.167],[-5.767,3.117],[0,5.538],[5.767,3.117],[9.966,1.167]],true)}
   function greene(){
      G(-11.528,0,-14.531,-H,()=>elevation(28.94,[[-13.164,1.187],[-10.661,2.341],[-7.833,1.992],[-5.284,1.374],
         [-2.977,1.457],[-.592,1.451],[1.902,1.457],[4.364,1.561],[7.352,2.712],[10.466,1.834],[13.231,1.23]],false))
   }
   function wings(){
      B(11.348,5.654,-14.637,.359,11.77,28.655,field)
      B(0,5.617,-28.781,22.741,11.818,.35,field)
      for(let [x,d,y] of [[11.346,28.872,h],[-11.493,28.721,h]])B(x,y-.115,-d*.51,.336,.175,28.554,base)
      B(.074,11.54,-28.826,22.917,.177,.356,ash)
      if(!near){
         B(0,5.217,-14.669,22.28,10.622,28.117,0x514738)
         B(0,11.16,-10.491,5.229,1.112,17.681,0x8d9fa1)
      }
   }

   function glazed(x,y,z,u,Y,Z){
      // Vectors in plan with the lower edge at (x,y,z). The handrail
      // rises independently. Single sheets avoid doubled edge lighting.
      const len=hypot(u-x,Z-z)
      if(len<.002)return
      const form=new T.BufferGeometry()
      form.setAttribute('position',new T.Float32BufferAttribute([x,y,z,u,Y,Z,u,Y+1.006,Z,x,y+1.006,z],3))
      form.setIndex([0,1,2,0,2,3])
      form.computeVertexNormals();k.add(form,F.clear)
      R(x,y+.036,z,u,Y+.036,Z,.018,F.glassEdge,5)
      R(x,y+1.013,z,u,Y+1.013,Z,.022,F.metal,8)
      for(let j=0;j<=floor(len/1.997);j++){
         const t=(j+.5)/(floor(len/1.997)+1),X=x+t*(u-x),V=z+t*(Z-z),e=y+t*(Y-y)
         R(X,e-.012,V,X,e+.041,V,.037,F.metal,6)
      }
   }
   function stair(){
      // Twenty eight independent treads with stainless attachment
      // bosses, luminous laminated edges and fine anti-slip strips.
      const stepZ=-start
      for(let j=0;j<count;j++){
         const y=main+(j+1)*riser,z=stepZ-run*(j+.5)
         B(0,y-.037,z,tread*2-.099,.069,run-.019,F.frosted)
         B(0,y-.059,z+run*.5-.006,tread*2-.116,.047,.027,F.glassEdge)
         B(0,y-.019,z+run*.5-.006,tread*2-.134,.017,.029,0x9bc9c3)
         if(!eco)for(let t of [-1,0,1]){
            B(0,y+.003,z+.054+t*.014,2.936,.006,.008,0x899f9d)
         }
         for(let s of pair){
            const x=tread*s
            R(x-s*.085,y-.044,z,x+s*.052,y-.044,z,.047,F.metal,7)
            R(x+s*.046,y-.044,z,x+s*.064,y-.044,z,.051,0x525c5a,8)
            R(x+s*.063,y-.044,z,x+s*.078,y-.044,z,.039,F.metal,8)
            if(!eco){
               R(x-s*.061,y-.014,z+.066,x+s*.063,y-.014,z+.066,.019,F.metal,6)
               B(x-s*.12,y-.077,z,.126,.037,.215,0x8a9b9e)
            }
         }
      }
      for(let s of pair){
         const x=tread*s,y0=main,z0=stepZ+.664,z1=-landing-.208
         const vtx=[x,y0,z0,x,y0,-start,x,upper-1.158,z1,x,upper+1.107,z1,x,main+1.254,-start,x,main+1.254,z0]
         const rail=new T.BufferGeometry()
         rail.setAttribute('position',new T.Float32BufferAttribute(vtx,3))
         rail.setIndex([0,1,4,0,4,5,1,2,3,1,3,4]);rail.computeVertexNormals()
         k.add(rail,F.clear)
         B(x,main+.625,z0,.061,1.244,.026,F.glassEdge)
         B(x,main+1.251,z0-.331,.037,.023,.665,F.glassEdge)
         R(x,main+1.253,stepZ,x,upper+1.101,z1,.014,F.glassEdge,6)
         R(x,main+.012,stepZ,x,upper-1.171,z1,.021,F.glassEdge,6)
         const U=x-.089*s
         R(U,main+1.058,z0,U,main+1.058,stepZ,.024,F.metal,8)
         R(U,main+1.058,stepZ,U,upper+.955,z1,.024,F.metal,8)
         for(let j=0;j<7;j++){
            const t=j/6,y=main+1.058*(1-t)+.96*t+(upper-main)*t,z=stepZ*(1-t)+z1*t
            R(U,y,z,U,y-.064,z,.014,F.metal,6)
            R(U,y-.063,z,x+.015*s,y-.063,z,.014,F.metal,6)
         }
         R(U,main+1.058,z0,U,main+.991,z0,.018,F.metal,8)
         R(U,main+.991,z0,x,main+.991,z0,.018,F.metal,8)
         // The low safety enclosure follows the full run.
         glazed(x,main,-start-.268,x,main,-landing)
         B(x,main+.035,-(start+landing)*.5,.071,.069,landing-start,0x59625e)
      }
      glazed(-tread,main,-landing,tread,main,-landing)
      for(let s of pair){
         const x=s*edge
         glazed(x,upper,-bridge,x,upper,-landing)
         glazed(tread*s,upper,-landing,x,upper,-landing)
         for(let fraction of [0,.19,.389,.612,.83,1]){
            B(x,upper+.498,-bridge-(landing-bridge)*fraction,.014,.998,.013,F.glassEdge)
         }
      }
      glazed(-edge,upper,-bridge,edge,upper,-bridge)
   }
   function shopFloor(x0,x1,d0,d1,y){
      const tile=2.814
      plane(F.granite,(x0+x1)*.5,y,-(d0+d1)*.5,x1-x0,d1-d0,0,-H,0,[x0/tile,d1/tile,x1/tile,d0/tile])
   }
   function halls(){
      // The entrance is below the retail floor. The short stair and the
      // long glass stair both use their real tread heights for motion.
      B(0,-.079,-14.419,22.86,.175,28.131,base)
      B(0,.038,-14.434,22.836,.964,23.801,stone)
      for(let s of pair){
         B(s*6.873,.067,-1.479,8.782,.896,2.135,stone)
         shopFloor(s<0?-11.315:2.461,s<0?-2.461:11.31,.349,vest,main)
         for(let [x,z] of [[2.387,-6.057],[2.458,-13.079],[2.517,-18.328]]){
            // Square steel supports under the suspended mezzanine.
            B(s*(x+.556),2.926,z,.334,4.846,.325,F.mesh)
            B(s*(x+.556),.614,z,.35,.146,.351,stone)
            B(s*(x+.556),5.083,z,.431,.205,.416,F.panel)
         }
         for(let a of [main,upper]){
            B(s*11.051,a+2.228,-12.004,.319,4.613,18.84,F.white)
            B(s*9.609,a+2.27,-23.671,2.73,4.596,9.766,F.white)
            B(s*9.55,a+2.27,-18.788,2.671,4.681,.249,F.white)
         }
      }
      shopFloor(-2.473,2.471,.201,lobby,front)
      shopFloor(-11.315,11.31,vest,28.482,main)
      // A rectangular aperture around the stair. The front catwalk and
      // part of the landing are glazed between the two solid side bays.
      for(let s of pair){
         const x=(11.288+edge)*.5
         B(s*x,upper-.291,-14.468,11.288-edge,.561,28.352,F.white)
         shopFloor(s<0?-11.288:edge,s<0?-edge:11.288,.292,28.622,upper)
         B(s*(edge-.02),upper-.246,-10.211,.087,.465,16.741,F.mesh)
         for(let i=0;i<8;i++)printed('grille',s*(edge-.072),upper-.242,-3.12-i*2.014,1.984,.308,-s*H)
         for(let z of [-6.284,-13.055,-18.341]){
            B(s*2.996,7.766,z,.274,4.688,.307,F.mesh)
            B(s*2.996,5.531,z,.303,.165,.333,stone)
         }
      }
      for(let [a,b] of [[.29,3.217],[18.178,28.641]]){
         B(0,upper-.269,-(a+b)/2,2*edge-.003,.513,b-a,F.white)
         shopFloor(-edge,edge,a,b,upper)
      }
      for(let [a,b] of [[3.217,bridge],[landing,18.178]]){
         for(let i=0;i<4;i++){
            const x=edge*(i-1.5)*.5
            plane(F.clear,x,upper,-(a+b)/2,edge*.5-.013,b-a-.002,0,-H)
            for(let j=0;j<4;j++)B(x,upper-.018,-a-(j+.5)*(b-a)*.25,edge*.5-.021,.025,.029,0xb9d8d5)
         }
         for(let t of [a,b])B(0,upper-.071,-t,2*edge-.001,.125,.048,F.glassEdge)
         for(let i=-1;i<=1;i++){
            const x=i*edge*.5
            B(x,upper-.079,-(a+b)*.5,.037,.143,b-a-.017,F.glassEdge)
            B(x,upper-.157,-(a+b)*.5,.057,.016,b-a-.024,F.metal)
         }
      }
      B(0,main+2.251,-27.761,16.443,4.617,.386,F.white)
      B(0,upper+2.354,-27.152,16.491,4.751,.372,F.panel)
   }

   function skylight(){
      const roof=10.519
      // Full-length pitched skylight with steel shoes and diagonal
      // tension rods. It remains a real opening in the membrane roof.
      for(let s of pair){
         B(s*6.993,roof,-14.571,8.275,.409,28.184,F.panel)
         B(s*7.011,roof+.238,-14.589,8.314,.058,28.177,0x696968)
         B(s*edge,roof-.412,-10.332,.137,1.002,16.881,F.mesh)
         B(s*edge,roof+.236,-10.329,.184,.372,16.902,stone)
         const glazing=new T.BufferGeometry()
         const X=s*edge,Y=roof+.383,y=roof+1.062
         glazing.setAttribute('position',new T.Float32BufferAttribute([X,Y,-1.973,0,y,-1.973,0,y,-18.633,X,Y,-18.633],3))
         glazing.setIndex([0,1,2,0,2,3]);glazing.computeVertexNormals();k.add(glazing,F.clear)
         B(s*8.021,11.121,-23.683,2.127,.908,5.193,0x767570)
         B(s*8.029,11.619,-23.684,2.243,.089,5.275,0x8c8981)
         for(let i=0;i<3;i++){
            const y=11.676,z=-21.996-i*1.657,x=s*8.024
            R(x,y-.031,z,x,y+.017,z,.641,0x3a3f42,10)
            R(x,y+.022,z,x,y+.052,z,.212,stone,8)
            for(let j=0;j<5;j++)B(x,y+.061,z,.04,.014,1.107,0x737375,j*.626)
         }
      }
      for(let [a,b] of [[.355,1.927],[18.722,28.688]]){
         B(0,roof+.019,-(a+b)*.5,5.706,.404,b-a,F.panel)
         B(0,roof+.243,-(a+b)*.5,5.742,.063,b-a-.027,0x696968)
      }
      B(0,roof+1.063,-10.32,.081,.094,16.74,F.metal)
      for(let j=0;j<=8;j++){
         const z=-1.974-j*2.082
         for(let s of pair){
            const x=s*edge
            R(x,roof+.383,z,0,roof+1.062,z,.031,F.metal,8)
            R(x,roof+.386,z,0,roof-.106,z,.012,F.metal,6)
            R(x,roof+.223,z,x,roof+.441,z,.067,0x66767a,6)
            if(j<8)R(x,roof+.389,z,-x,roof+.389,z-2.082,.011,0x66767a,5)
         }
         R(0,roof-.158,z,0,roof+1.096,z,.024,F.metal,6)
      }
      for(let z of [-1.973,-18.633]){
         const roofEnd=new T.BufferGeometry()
         roofEnd.setAttribute('position',new T.Float32BufferAttribute([-edge,roof+.383,z,edge,roof+.383,z,0,roof+1.062,z],3))
         roofEnd.computeVertexNormals();k.add(roofEnd,F.clear)
      }
   }
   function lighting(){
      for(let deck of [main,upper]){
         const low=deck===main
         const y=low?upper-.619:10.189
         for(let s of pair){
            for(let [i,x] of [4.915,8.686].entries()){
               for(let j=0;j<5;j++){
                  const z=-2.217-j*3.608
                  B(x*s,y,z,2.996,.068,2.746,F.mesh)
                  B(x*s,y-.049,z-.036,2.877,.039,2.652,F.warm)
                  B(x*s,y-.082,z-.061,.039,.046,2.658,0xd5d3c8)
                  if(!eco)for(let t of pair)B(x*s,y-.079,z+t*.478,2.889,.024,.022,0xe0dccb)
               }
            }
            for(let x of [3.131,6.722,10.497]){
               B(s*x,y+.017,-9.347,.138,.063,17.782,iron)
               for(let j=0;j<(eco?7:12);j++){
                  const z=-1.164-j*(eco?2.475:1.45)
                  B(s*x,y-.018,z,.089,.034,.257,F.warm)
               }
            }
         }
         if(low)for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
            const x=i*4.982,z=-20.764-j*4.623
            B(x,y+.033,z,3.867,.143,3.419,F.panel)
            B(x,y-.036,z,3.666,.052,3.271,F.warm)
            B(x,y-.071,z,.069,.029,3.313,0xe4e2d7)
         }
         if(!low)for(let j=0;j<3;j++){
            const W=15.412-j*.521,z=-19.856-j*2.826
            B(0,y+.168-j*.141,z,W+.18,.118,2.555,F.warm)
            B(0,y+.044-j*.141,z,W,.14,2.364,F.panel)
            for(let t of pair)B(0,y-.018-j*.141,z+t*1.212,W+.078,.061,.051,F.warm)
            for(let x=-6;x<=6;x+=2){
               R(x,y-.023-j*.141,z,x,y-.104-j*.141,z,.129,F.mesh,8)
               R(x,y-.103-j*.141,z,x,y-.129-j*.141,z,.076,F.warm,8)
            }
         }
      }
   }
   function acoustic(){
      const z=-26.864
      B(0,upper+2.263,z,8.917,4.091,.19,F.metal)
      B(0,upper+2.269,z+.088,8.769,3.989,.104,iron)
      printed('forum',0,upper+2.269,z+.154,8.592,3.883,0,0,true)
      for(let s of pair){
         for(let j=0;j<4;j++){
            const X=4.965+.894*j
            B(s*X,upper+2.224,z,.867,4.355,.169,F.panel)
            B(s*X,upper+2.331,z+.103,.773,3.881,.078,0x8e735b)
            const n=eco?5:10
            for(let i=0;i<n;i++){
               const p=(i+.5)/n-.5
               B(s*(X+.817*p),upper+2.271,z+.172-.053*p*p,.641/n,4.079,.066,F.wood,s*p*.15)
            }
         }
         for(let j=0;j<8;j++){
            const y=upper+2.227,Z=-19.633-j*.928
            B(s*8.143,y,Z,.158,4.227,.911,F.panel)
            B(s*8.034,y+.032,Z,.074,4.088,.842,0x916e54)
            const n=eco?5:11
            for(let i=0;i<n;i++){
               const p=(i+.5)/n-.5
               B(s*(7.974+.051*p*p),y+.037,Z+p*.905,.069,4.158,.743/n,F.wood,s*p*.15)
            }
         }
      }
      for(let [j,p] of q.cubes.entries()){
         const W=p.bench?1.218:.573
         G(p.x,upper,p.z,p.angle,()=>{
            B(0,.181,0,W-.067,.338,.524,F.wood)
            B(0,.41,0,W,.137,.559,p.bench?0x8b663e:0xa1714e)
            B(0,.366,0,W+.007,.012,.567,p.bench?0x896849:0x97643e)
            plane(M.shade,0,.009,0,W+.588,1.271,0,-H)
         })
      }
   }

   function device(x,Y,z,yaw,kind,id){
      const a=kind==='mac'?.289:kind==='pad'?.583:.401
      const W=kind==='mac'?.35:kind==='pad'?.253:.082
      const A=kind==='mac'?.219:kind==='pad'?.171:.168
      const y=Y+.016+A*cos(a)*.5
      const edition=kind==='phone'?'phone':'screen'
      G(x,y,z,yaw,()=>{
         if(kind==='mac'){
            B(0,Y-y+.009,.113,.354,.017,.236,F.metal)
            printed('keys',0,Y-y+.021,.063,.339,.109,0,-H)
            B(0,Y-y+.019,.171,.118,.004,.076,F.mesh)
         }else{
            B(0,Y-y+.009,-.031,.102,.017,.11,F.metal)
            R(0,Y-y+.016,-.046,0,-.01,-.039,.017,F.mesh,6)
         }
         B(0,0,0,W+.011,A+.011,.013,black,0,-a)
         B(0,-.003,-.011,W+.009,A+.009,.008,F.metal,0,-a)
         printed(edition+id%4,0,.011*sin(a),.011*cos(a),W,A,0,-a,true)
         if(!eco&&kind==='phone'){
            for(let p=0;p<2;p++)R(-.024,.027-.022*p,-.031,-.024,.028-.022*p,-.043,.009,ink,7)
            R(.027,Y-y+.008,-.09,.047,Y-y+.009,-.143,.003,stone,5)
         }
         if(id%3===0){
            const signX=W*.693+.03
            B(signX,Y-y+.015,-.018,.069,.031,.102,F.panel)
            B(signX,Y-y+.033,-.018,.064,.007,.099,F.white)
            if(!eco)for(let i=0;i<2;i++)B(signX,Y-y+.037,-.022+i*.016,.043,.002,.004,base)
         }
      })
   }
   function table(t){
      const {u,d,w,l,type,level:y,n}=t
      const genius=type==='genius'||type==='training',cash=type==='checkout'
      G(u,y,-d,0,()=>{
         const height=cash?.963:genius?.769:.811
         const W=w*.5,L=l*.5
         plane(M.shade,0,.007,0,w+1.445,l+1.247,0,-H)
         B(0,height-.045,0,w,.081,l,F.wood)
         B(0,height-.109,0,w-.059,.042,l-.124,0xa87a53)
         for(let s of pair){
            if(cash){
               B(0,.425,s*(L-.091),w-.07,.839,.104,F.wood)
               continue
            }
            for(let j of pair){
               const x=s*(W-.105),z=j*(L-.092)
               B(x,(height-.163)*.5+.033,z,.107,height-.137,.102,F.wood)
               B(x,.016,z,.079,.029,.071,0x655547)
               plane(M.shade,x,.009,z,.365,.367,0,-H)
            }
         }
         if(!genius)B(0,height-.003,0,.027,.009,l-.202,0x9d7e5a)
         if(cash){
            B(0,.418,0,w-.167,.733,l-.272,0x774e30)
            for(let i=0;i<4;i++){
               const Z=(i-1.5)*(l-.3)*.25
               B(W-.063,.451,Z,.068,.749,(l-.423)*.25,F.wood)
               B(W-.018,.701,Z,.031,.036,.212,stone)
            }
            for(let z of [-.727,.792])device(.181,height,z,H,'pad',n)
         }else if(genius){
            device(.123,height,.046,.2,'pad',n)
            B(-.254,height+.014,.013,.187,.019,.22,F.white)
            B(-.263,height+.032,-.018,.123,.01,.113,black)
         }else{
            const total=type==='phone'?(eco?4:7):type==='pad'?(eco?3:5):eco?3:4
            for(let s of pair){
               for(let j=0;j<total;j++){
                  const z=(l-.182)*((j+.5)/total-.5),x=s*(W-(type==='mac'?.347:.248))
                  device(x,height,z,s*H,type,n+j+(s>0?1:0))
                  plane(M.shade,x,height+.003,z,type==='phone'?.205:.254,type==='phone'?.162:.496,0,-H)
               }
            }
         }
      })
   }
   function benches(){
      for(let {x,z,level} of q.stools)G(x,level,z,0,()=>{
         plane(M.shade,0,.014,0,.774,.718,0,-H)
         R(0,.406,0,0,.461,0,.189,0x977456,eco?6:10)
         R(0,.456,0,0,.475,0,.181,F.wood,eco?6:10)
         for(let i=0;i<3;i++){
            const t=i*PI*2/3
            R(.141*sin(t),.017,.141*cos(t),.116*sin(t),.41,.116*cos(t),.018,iron,5)
         }
      })
   }
   function teaching(){
      // The right-hand training tables and opposite Genius Bar meet at
      // a glazed crosswalk. Keep a continuous central approach to the Forum.
      for(let i=0;i<q.tables.length;i++)if(q.tables[i].level===upper)table(q.tables[i])
   }
   function groundTables(){for(let t of q.tables)if(t.level===main&&t.u<0)table(t)}
   function greeneTables(){for(let t of q.tables)if(t.level===main&&t.u>0)table(t)}
   function sidewall(x,z,s,y){
      G(x,y,z,-s*H,()=>{
         const L=12.49
         B(0,.539,.082,L,1.067,.454,F.wood)
         B(0,1.049,.143,L+.108,.081,.526,0xe2c39d)
         B(0,1.392,.115,L-.088,.513,.309,0xe8e1d7)
         B(0,2.501,.136,L-.167,1.532,.113,F.white)
         B(0,3.324,.114,L+.057,.074,.362,F.mesh)
         for(let j=0;j<8;j++){
            const X=(j-3.5)*1.546
            B(X,.591,.316,1.511,.88,.048,F.wood)
            B(X,.918,.342,.53,.017,.02,stone)
            if(y===upper&&s<0){
               if(j%3===2){
                  printed('service',X,2.467,.204,1.463,.275,0,0,true)
                  continue
               }
               printed('screen'+j%4,X,2.51,.213,1.314,.911,0,0,true)
               B(X,1.769,.27,.077,.224,.128,F.mesh)
            }else{
               for(let p=0;p<2;p++){
                  const U=X+(p-.5)*.73
                  printed(j%3?'poster'+(j+p)%2:'phone'+(j+p)%4,U,2.513,.206,.684,1.17,0,0,true)
                  const col=[0x94abb8,0xbf7171,0x765a8f,0x46788f,0x345342][(j+p)%5]
                  for(let r=0;r<3;r++)B(U-.171+r*.17,1.333,.279,.133,.272,.071,col)
               }
            }
         }
      })
   }
   function displays(){
      for(let y of [main,upper])for(let s of pair)sidewall(10.871*s,-11.352,s,y)
      for(let s of pair){
         G(s*8.124,main,-23.618,-s*H,()=>{
            for(let j=0;j<4;j++){
               const X=(j-1.5)*1.881
               B(X,1.449,.084,1.863,2.72,.247,F.panel)
               B(X,.327,.198,1.797,.591,.316,F.wood)
               printed('type'+j%3,X,2.581,.217,1.401,.202,0,0,true)
               for(let l=0;l<4;l++){
                  const Y=.743+l*.421
                  B(X,Y,.268,1.801,.028,.214,F.white)
                  for(let t=0;t<7;t++){
                     const u=X+(t-3)*.231
                     const col=[0x636674,0x875d74,0x3d93a8,0xd39c7a,0x4c5681,0x58785c,0x314854][(l*3+j+t)%7]
                     B(u,Y+.182,.254,.191,.306,.109,F.white)
                     B(u,Y+.177,.312,.14,.246,.022,col)
                  }
               }
            }
         })
      }
      B(0,main+.486,-27.118,13.449,.971,.669,F.wood)
      B(0,main+1.014,-27.097,13.573,.106,.804,F.wood)
      for(let j=0;j<7;j++){
         const x=(j-3)*1.835
         device(x,main+1.079,-26.937,0,'mac',j)
         printed('screen'+j%4,x,main+2.469,-27.548,1.772,1.166,0,0,true)
      }
   }
   function visitors(){
      for(let [i,p] of q.crowd.entries())if(!eco||i%3!==1)actor(...p)
   }
   if(!near){prince();greene();wings();return}
   phases(k,prince,greene,wings,halls,stair,skylight,lighting,acoustic,displays,
      groundTables,greeneTables,teaching,benches,visitors)
}
register(appleStore)
pavingVoids.push([8.019,-352.391,30.522,-324.438])

function broomeCastings(k){
   if(k.shared.broomeCastings)return k.shared.broomeCastings
   const {T}=k,rect={},r=k.rng(4901857)
   const map=k.tex(1024,1024,c=>{
      function area(n,x,y,w,h,bg,paint){
         rect[n]=[(x+2)/1024,1-(y+2)/1024,(x+w-2)/1024,1-(y+h-2)/1024]
         c.save();c.translate(x,y)
         c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=bg;c.fillRect(0,0,w,h);paint(w,h);c.restore()
      }
      const box=(x,y,w,h,col,d=0)=>{
         c.fillStyle=col
         if(!d)c.fillRect(x,y,w,h)
         else{c.beginPath();c.roundRect(x,y,w,h,d);c.fill()}
      }
      const oval=(x,y,w,h,a,col)=>{
         c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
      }
      const txt=(t,x,y,w,n,col,weight=600,f='Arial')=>{
         c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+n+'px '+f
         c.fillStyle=col;c.fillText(t,x,y,w)
      }
      area('clock',0,0,256,256,'#ebe2c9',()=>{
         c.translate(128,128)
         for(let i=0;i<60;i++){
            c.save();c.rotate(i*PI/30)
            box(i%5?-1:-2,-119,i%5?2:4,i%5?6:13,'#382c21')
            if(i%5===0)txt(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-89,34,21,'#2c241e',600,'Georgia')
            c.restore()
         }
         oval(0,0,9,9,0,'#ad8751')
      })
      area('red',256,0,256,256,'#c82433',()=>{
         box(84,10,89,51,'#f4e5cd',28);box(96,20,65,53,'#c82433',23)
         box(51,40,158,46,'#c82433')
         txt('MINI',128,96,223,88,'#fff',700);txt('SO',80,179,111,86,'#fff',700)
         c.strokeStyle='#fff';c.lineWidth=9;c.beginPath();c.arc(185,170,44,.061,PI-.14);c.stroke()
      })
      area('flag',512,0,512,137,'#bd142d',()=>{
         txt('MINISO',255,70,441,109,'#fffcf6',800)
         for(let i=0;i<70;i++)box(r()*512,r()*137,2,r()*16,'#ffe9db14')
      })
      area('rail',512,137,512,119,'#554d45',()=>{
         for(let i=0;i<8;i++){
            const x=(i+.5)*64
            box(x-14,7,28,109,'#bcafa2')
            box(x-5,9,11,111,'#e9e2d4')
            oval(x,65,23,22,0,'#afa191');oval(x-5,60,15,17,0,'#e1dbca')
            box(x-22,93,44,18,'#cdc0b3');box(x-16,95,33,6,'#f8ecde')
            box(x-21,11,43,16,'#dcd4c9')
         }
      })
      area('leaf',0,256,192,192,'#867b70',(w,h)=>{
         // Curled acanthus, eyes and volutes. Shadow and highlight are
         // separately painted into the inset face of the upper capitals.
         for(let s of pair){
            for(let j of [0,1,2]){
               const x=96+s*(28+j*17),y=137-j*39
               oval(x,y,18,44,s*.64,'#453c35')
               oval(x-s*3,y-4,16,45,s*.784,'#d9d3c9')
               for(let a=0;a<7;a++){
                  const t=a*4
                  oval(x+s*(t-12),y+12-t,3.2,20,s*(.4+.037*t),'#8d8173')
               }
            }
            const x=96+s*52
            for(let i=0;i<7;i++)oval(x+i-4,36+i-3,31-i*4,30-i*4,0,['#433428','#ded4c6','#f7ead8','#97897c','#c5bbaf','#5b5249','#e3d8cf'][i])
         }
         for(let i=0;i<8;i++){
            const a=PI*i/4;oval(96+19*sin(a),49+19*cos(a),7,16,-a,'#d9d2c1')
         }
         oval(96,49,11,11,.34,'#bcae89')
         for(let y of [10,174]){box(0,y,w,11,'#594e43');box(0,y-3,w,7,'#e3dace')}
      })
      area('trim',192,256,448,96,'#827568',()=>{
         for(let i=0;i<13;i++){
            const x=(i+.5)*448/13
            oval(x,43,13,29,0,'#d2c7b8')
            oval(x-2,38,9,19,0,'#ebe4d4')
            oval(x+16,47,3,22,.231,'#b9aea1')
         }
         for(let y of [5,82])box(0,y,448,8,'#e3d7c9')
      })
      area('caption',192,352,448,96,'#29241e',()=>{
         txt('E. V. HAUGHWOUT',224,34,392,33,'#ecdec3',500,'Georgia')
         txt('4 9 0    B R O A D W A Y',224,69,351,19,'#ba986c')
      })
      area('sale',640,256,186,192,'#fffcec',()=>{
         txt('$10',93,59,154,78,'#b72729',700)
         txt('AND UNDER',93,122,164,24,'#b72729')
         txt('MINISO',93,163,113,19,'#252221')
      })
      area('ad',826,256,198,192,'#d6383d',()=>{
         txt('GOOD',99,37,158,41,'#fdfbf4')
         txt('THINGS',99,75,177,36,'#fdfbf4')
         for(let i=0;i<5;i++){
            const x=i*37+25
            oval(x,129+i%2*14,19,25,-.046,['#71a1aa','#f1cc77','#eee7d8','#e8abae','#877783'][i])
            for(let s of pair)oval(x+s*6,127+i%2*14,2,2,0,'#482d23')
         }
      })
      for(let i=0;i<4;i++)area('type'+i,i*256,448,256,64,i%2?'#dc3939':'#fcf8ef',()=>{
         txt(['Home','Play','Beauty','Paper'][i],128,33,188,36,i%2?'#fff':'#463d32')
      })
      // Little boxes of stationery, cosmetics, travel bottles, headphones
      // and folded textiles. The nearest counters also have solid stock.
      const col=['#738999','#c16568','#f2bb66','#7e9483','#91423c','#dfbe9d','#a4778c','#a4bace','#78a4a3','#ffc792']
      for(let j=0;j<4;j++)area('store'+j,j%2*512,512+floor(j/2)*256,512,256,'#a4998d',()=>{
         for(let row=0;row<3;row++){
            const y=84+row*85,n=row%2?17:13,w=512/n
            for(let i=0;i<n;i++){
               const x=(i+.5)*w,W=w-4,H=46+r()*21,Y=y-H,m=col[(j*3+row+floor(i/4))%10]
               box(x-W*.5-1,Y+2,W+4,H,'#746258',3)
               box(x-W*.5,Y,W,H,j%2?'#e9ded0':m,3)
               if(j===1){
                  // Rounded faces on the blind boxes, two ears and a
                  // white die-cut label below a clear plastic window.
                  box(x-W*.391,Y+4,W*.782,H-15,'#746965',7)
                  for(let s of pair)oval(x+s*W*.234,y-41,W*.112,5,s*.319,m)
                  oval(x,y-29,W*.352,13,0,m)
                  oval(x,y-23,W*.219,6,0,'#efe4cd')
                  for(let s of pair)oval(x+s*W*.149,y-32,1.74,2.171,0,'#2b2325')
                  oval(x,y-26,1.744,1.492,0,'#46353c')
               }else if(j===2){
                  box(x-W*.27,y-43,W*.54,29,i%2?m:'#f2ead7',4)
                  box(x-W*.17,y-51,W*.34,10,'#342a24',2)
                  box(x-W*.15,y-31,W*.3,7,i%2?'#ddd5c7':'#67595a')
                  box(x-W*.223,y-41,1.9,25,'#fffefe77')
               }else if(j===3){
                  box(x-W*.353,Y+6,W*.73,H-18,m,4)
                  for(let c=0;c<3;c++)box(x+W*.17*(c-1)-2,Y+9,4,H-25,['#fbdda1','#81b2c4','#a55a57'][c])
                  box(x-W*.316,y-31,W*.603,10,'#f8f0df')
                  box(x-W*.243,y-27,W*.49,3,'#877065')
               }else{
                  oval(x,y-34,W*.37,W*.43,0,'#e2dcd2')
                  oval(x,y-34,W*.25,W*.3,0,'#4c4543')
                  box(x-W*.217,Y+4,W*.425,3,'#fef5ea')
               }
               box(x-W*.327,y-9,W*.654,3,'#887869')
               box(x-W*.5+1,Y+2,2,H-6,'#fffdf67c')
            }
            box(0,y-1,512,7,'#f7f4f2');box(0,y-2,512,2,'#d2b8a1')
         }
      })
   })
   const stock=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x927564,roughness:.618})
   const casting=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.008,roughness:.64,metalness:.107})
   const glow=new T.MeshBasicMaterial({map,toneMapped:false})
   const dial=new T.MeshBasicMaterial({map,side:T.DoubleSide})
   dial.onBeforeCompile=s=>{
      s.uniforms.sohoClock=k.time
      s.fragmentShader='uniform float sohoClock;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 rel=(vMapUv-vec2(.125,.875))*8.;
        if(length(rel)>.992)discard;
        float seconds=sohoClock+36420.;
        float hour=seconds*.0001454441;
        float minute=seconds*.00174532925;
        vec2 h=vec2(sin(hour),cos(hour));
        vec2 j=vec2(sin(minute),cos(minute));
        float span=min(length(rel-h*clamp(dot(rel,h),-.119,.559)),length(rel-j*clamp(dot(rel,j),-.168,.792))+.013);
        diffuseColor.rgb=mix(vec3(.034,.026,.02),diffuseColor.rgb,smoothstep(.03,.061,span));
      `)
   }
   const tile=k.tex(256,256,c=>{
      c.fillStyle='#c5ac93';c.fillRect(0,0,256,256)
      for(let j=0;j<12;j++){
         const y=j*21.334
         c.fillStyle=['#bfaa88','#cead89','#c6a585','#bba184'][floor(r()*4)]
         c.fillRect(0,y,256,21.299)
         c.fillStyle='#86685a';c.fillRect(0,y,256,.463);c.fillRect(r()*236,y,.712,21.12)
         for(let i=0;i<41;i++){
            c.fillStyle=i%2?'#76533124':'#faf5ce26'
            c.fillRect(256*r(),y+r()*20,46*r(),1.22*r())
         }
      }
   })
   tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(.426,.397)
   const timber=new T.MeshStandardMaterial({map:tile,emissiveMap:tile,emissive:0x86735c,roughness:.506})
   const milk=new T.MeshStandardMaterial({color:0xebe6de,emissive:0x87817a,roughness:.718})
   return k.shared.broomeCastings={stock,casting,glow,dial,timber,milk,rect}
}

// E. V. Haughwout, Broadway at Broome. Both facades belong to the
// same hall. The 9 x 14 bay layout follows the LPC designation report.
function haughwout(k,q,lod){
   const {T,box:B,plane:P,group:G,rod:R}=k
   const {plane,frame,belt,actor,oval,turned,mesh,m}=tools(k)
   const near=!lod,eco=k.eco,w=q.w,d=q.d,H0=4.827
   const pearl=0xd6cec2,dark=0x685e55,smoke=0x4f4136,clay=0xc0b2a0,hot=0xe9e4da
   const rise=[4.753,4.444,4.12,3.836]
   const glass=k.finish?.('glass')??0x344553,mask=k.finish?.('white')??0xdacdbf
   const sideGlass=k.finish?.('shopglass')??0x97afb8
   function mainMass(){
      B(-.196,13.706,-15.196,17.364,17.871,29.273,0x8e775d)
      B(.013,22.714,-15.117,w-.245,.214,29.746,0x675f59)
      B(-8.876,2.217,-15.275,.176,5.098,29.212,0x8c715d)
      B(-.016,2.137,-29.847,w-.403,5.275,.182,0xa3937b)
   }
   if(lod===2){
      B(0,11.195,-14.962,w-.018,23.116,d-.04,clay)
      B(0,22.743,-14.841,w+.721,.415,d+.432,pearl)
      for(let i=0;i<4;i++){
         B(0,6.983+i*4.19,-.023,w-.584,2.897,.167,dark)
         B(8.945,6.98+i*4.192,-14.907,.113,2.928,d-.445,dark)
      }
      return
   }
   const F=near&&broomeCastings(k),M=glazing(k)
   const printed=(id,x,y,z,W,A,a=0,b=0,c=0,mat=F.stock)=>plane(mat,x,y,z,W,A,a,b,c,F.rect[id])
   function band(L,base,height){
      B(0,base+height*.5,.007,L-.071,height,.419,pearl)
      if(!near)return
      B(0,base-.044,.082,L-.061,.097,.403,clay)
      B(0,base+height+.011,.179,L+.212,.126,.36,hot)
      for(let i=0,n=round(L/1.986);i<n;i++)
         printed('trim',L*((i+.5)/n-.5),base+height*.506,.223,L/n-.004,height*.714,0,0,0,F.casting)
   }
   function vault(shape,x,y,z,r,mat){
      // Profile strips run from the deep reveal to the bead, facing
      // both down into the window and out toward the street.
      let g=mesh[shape]
      if(!g){
         const p=[],u=[],idx=[],n=eco?8:12
         const profile=[[0,-.152],[0,.048],[.08,.104],[.152,.118],[.16,.047],[.222,.031]]
         for(let j=0;j<=n;j++){
            const t=PI*j/n
            for(let i=0;i<profile.length;i++){
               const [dr,dz]=profile[i],rr=r+dr
               p.push(rr*cos(t),rr*sin(t),dz);u.push(j/n,i/profile.length)
               if(i&&j){
                  const k=j*profile.length+i,A=k-profile.length
                  idx.push(A-1,A,k,k,A-1+profile.length,A-1)
               }
            }
         }
         g=mesh[shape]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
         g.setIndex(idx);g.computeVertexNormals()
      }
      k.add(g,mat,m.makeTranslation(x,y,z))
   }
   function capital(x,y,z,size,base=false){
      const s=size
      B(x,y+s*.467,z,s*.927,s*.967,s*.706,clay)
      printed('leaf',x,y+s*.472,z+s*.386,s*.979,s,.001,0,0,F.casting)
      B(x,y+s*.976,z,s*1.123,s*.151,s*.952,pearl)
      if(base||!eco&&y<10){
         for(let t of pair){
            oval(x+t*s*.306,y+s*.712,z+s*.392,s*.159,s*.147,s*.132,pearl)
            oval(x+t*s*.313,y+s*.708,z+s*.497,s*.098,s*.08,s*.043,dark)
            if(base)for(let j=0;j<2;j++)oval(x+t*s*(.153+.16*j),y+s*(.326+.195*j),z+s*.36,
                s*.097,s*.196,s*.089,hot,0,-t*.54)
         }
      }
   }
   function shaft(x,y,sz,base=false){
      const scale=base?1.351:1
      if(!near){
         B(x,y+sz*.5,.045,.292*scale,sz,.23,pearl)
         return
      }
      const height=sz-.422*scale
      const label='shaft'+sz
      let g=mesh[label]
      if(!g){
         const p=[],idx=[],r=.143*scale
         const n=base?32:eco?10:16
         // A slightly tapering cast shaft. The raised ribs are actual
         // silhouette features on the public columns.
         for(let j=0;j<=n;j++){
            const t=PI*2*j/n,rr=r*(j%2?.947:1.041)
            for(let [a,Y] of [[rr*1.061,0],[rr,.136],[rr*.907,height-.07],[rr*1.019,height]]){
               p.push(a*sin(t),Y,a*cos(t))
            }
            if(j)for(let l=0;l<3;l++){
               const a=j*4+l
               idx.push(a-4,a,a+1,a+1,a-3,a-4)
            }
         }
         g=mesh[label]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setIndex(idx);g.computeVertexNormals()
      }
      const z=base?.102:.113
      k.add(g,pearl,m.makeTranslation(x,y,z))
      B(x,y+.087,z,.354*scale,.172,.321*scale,mask)
      capital(x,y+height-.022,z,.404*scale,base)
   }
   function upper(L,n,main,f){
      const b=L/n,low=H0+rise.slice(0,f).reduce((a,b)=>a+b,0)
      const height=rise[f],top=low+height,base=low+.412,radius=b*.363
      const head=top-.509-radius
      if(!near){
         P(0,low+height*.5,-.147,L-.119,height-.15,glass)
         band(L,low+.047,.253)
         for(let j=0;j<=n;j++)shaft((j-n*.5)*b,low+.195,height-.286)
         return
      }
      band(L,low+.025,.248)
      for(let j=0;j<=n;j++){
         const edge=j===0?.161:j===n?-.161:0,x=(j-n*.5)*b+edge
         B(x,low+height*.5,-.083,edge?.282:.355,height-.186,.292,mask)
         shaft(x,low+.257,height-.429)
      }
      for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*b
         const hw=radius
         P(x,(head+hw+base)*.5,-.178,2*hw+.093,head+hw-base+.016,glass)
         B(x,(head+base)*.5,-.129,.049,head-base,.071,smoke)
         B(x,head,-.116,2*hw,.072,.094,smoke)
         if(!eco)B(x,base+(head-base)*.492,-.112,2*hw,.054,.061,smoke)
         B(x,top-.201,-.092,b-.281,.379,.32,pearl)
         B(x,base-.042,.041,2*hw+.171,.071,.241,hot)
         vault(main?'broad-arch':'broome-arch',x,head,0,radius,mask)
         B(x,head+radius+.064,.124,.14,.283,.168,pearl)
         for(let s of pair){
            const X=x+s*(hw+.061)
            B(X,(head+base)*.5,-.068,.113,head-base,.221,clay)
            B(X,head+.377,.036,.24,.668,.111,pearl)
            B(X-s*.154,head+.661,.012,.249,.439,.133,pearl,0,0,s*.566)
            B(X,head,.017,.196,.136,.238,pearl)
         }
         printed('rail',x,base+.129,.063,2*hw-.069,.304,0,0,0,F.casting)
         B(x,base+.305,.082,2*hw+.066,.077,.157,clay)
      }
   }
   function crown(L){
      band(L,22.032,.334)
      B(0,22.456,.113,L-.032,.174,.486,pearl)
      B(0,22.751,.237,L+.574,.238,.683,hot)
      B(0,22.864,.335,L+.644,.078,.717,clay)
      if(!near)return
      for(let j=0,n=round(L/.396);j<n;j++){
         const x=L*((j+.5)/n-.5)
         B(x,22.601,.228,.194,.157,.488,clay)
         B(x,22.526,.396,.146,.084,.187,hot)
      }
   }
   function access(){
      G(8.941,0,-15.014,H,()=>{
         // White escape on the Broome return, over bays two to four.
         const width=6.023,x=-9.31
         for(let i=0;i<4;i++){
            const y=5.119+rise.slice(0,i).reduce((a,b)=>a+b,0),high=y+rise[i]
            B(x,y,.978,width,.0843,1.218,clay)
            B(x,y-.046,1.581,width+.051,.106,.054,pearl)
            for(let s of pair){
               R(x+s*(width*.5-.453),y-1.028,.238,x+s*(width*.5-.453),y-.057,1.451,.039,clay,6)
               R(x+s*width*.5,y+.926,.372,x+s*width*.5,y+.926,1.53,.024,pearl,5)
            }
            for(let q of [.196,.938])B(x,y+q,1.546,width,.042,.05,hot)
            if(near)for(let j=0;j<=10;j++){
               const u=x+width*(j/10-.5)
               B(u,y+.488,1.548,.031,.928,.039,pearl)
               if(j<10)R(u,y+.204,1.582,u+width*.1,y+.924,1.582,.011,pearl,5)
            }
            if(i===3)continue
            for(let t of [.561,1.187]){
               R(x-2.2,y,t,x+2.218,high,t,.04,pearl,6)
               R(x-2.2,y+.887,t,x+2.218,high+.887,t,.02,hot,5)
            }
            if(near){
               const n=eco?14:22
               for(let j=0;j<n;j++){
                  const t=(j+.5)/n,X=x-2.2+4.418*t,Y=y+rise[i]*t
                  B(X,Y,.866,4.632/n,.032,.637,clay)
                  B(X,Y+.441,1.177,.019,.88,.02,pearl)
               }
            }
         }
         if(near)for(let i=0;i<3;i++){
            const u=-9.684+i*.411
            B(u,3.761,1.411,.048,2.629,.054,pearl)
            if(i===0)for(let j=0;j<8;j++)B(u+.417,2.583+j*.295,1.422,.866,.032,.031,hot)
         }
      })
   }
   function roof(){
      for(let s of pair){
         B(s*8.817,22.897,-15.057,.232,.421,29.812,0x9c8c7e)
         B(0,22.927,-15.108+s*14.77,17.722,.364,.24,0x9a8a7b)
      }
      G(-4.231,22.852,-23.912,0,()=>{
         for(let i=0;i<4;i++){
            const x=i%2?1.292:-1.292,z=i<2?1.292:-1.292
            B(x,1.19,z,.12,2.468,.107,iron)
            R(x,.096,z,-x,2.36,z,.038,iron,5)
         }
         B(0,2.413,0,3.828,.186,3.761,dark)
         R(0,2.512,0,0,6.573,0,1.782,0x674c35,near?19:10)
         for(let j=0;j<6;j++)R(0,2.778+j*.69,0,0,2.817+j*.69,0,1.819,iron,near?19:10)
         turned('cistern',[[1.877,0],[1.914,.088],[.071,.921]],0,6.568,0,0x3a3d40,near?20:9)
         if(near)for(let i=0;i<2;i++){
            B(i*.491-.242,3.691,1.952,.036,7.331,.043,iron)
            if(i)for(let j=0;j<20;j++)B(0,.162+j*.343,1.967,.517,.033,.031,iron)
         }
      })
      for(let j=0;j<4;j++){
         const x=-4.732+j%2*7.246,z=-4.267-floor(j/2)*8.073
         B(x,23.208,z,3.693,.814,2.251,0x85847e)
         B(x,23.686,z,3.814,.157,2.301,0xa79f95)
         for(let s of pair){
            R(x+s*.936,23.755,z,x+s*.936,23.816,z,.668,0x464541,10)
            for(let i=0;i<4;i++)B(x+s*.936,23.849,z,.062,.029,1.226,clay,i*.788)
         }
      }
   }

   function lobby(){
      B(0,2.257,-29.513,17.511,4.811,.332,F.milk)
      B(-8.612,2.398,-15.097,.307,4.899,29.103,F.milk)
      B(-.071,-.119,-14.975,17.732,.212,29.727,dark)
      P(0,.013,-14.841,17.714,29.354,F.timber,0,-H)
      B(0,4.724,-14.874,17.628,.191,29.414,F.milk)
      for(let j=0;j<35;j++)B((j-17)*.49,4.577,-14.842,.078,.131,29.291,F.milk)
      // Keep the two street glass walls bright while retaining a
      // separate, locked office entrance alongside the shop.
      B(-7.941,2.298,-.749,1.745,4.502,.192,smoke)
      B(-7.103,2.205,-2.322,.168,4.453,4.112,F.milk)
      G(-7.949,0,-.603,0,()=>{
         frame(0,1.73,0,1.444,3.309,.136,0x291c18,.086)
         B(0,1.731,.018,1.246,3.031,.095,0x43392e)
         R(.42,.941,.129,.42,1.382,.129,.023,brass,7)
         printed('caption',0,1.91,.082,.818,.199)
      })
      B(.301,2.196,-27.633,16.416,4.514,.118,F.milk)
      for(let j=0;j<6;j++){
         const x=(j-2.5)*2.686
         B(x,4.473,-13.92,.157,.296,26.989,F.milk)
         B(x,4.194,-13.959,.054,.058,26.823,0x8a847b)
         for(let i=0;i<10;i++){
            const z=-1.915-i*2.648
            B(x,4.29,z,.039,.223,.034,0x776944)
            R(x,4.195,z,x,3.961,z,.076,hot,6)
            R(x,3.966,z,x,3.94,z,.067,M.spark,7)
            if(!eco&&j%2)plane(M.halo,x,3.888,z,.531,.531)
         }
         if(j%2)B(x+.092,4.162,-14.106,.087,.042,26.833,M.cool)
      }
      for(let j=0;j<4;j++){
         const z=-4.912-j*6.621
         B(0,4.377,z,17.264,.326,.305,pearl)
         for(let s of pair){
            const x=2.251*s
            R(x,.058,z,x,4.247,z,.153,F.milk,10)
            B(x,.192,z,.377,.316,.371,pearl)
            B(x,4.065,z,.423,.327,.42,hot)
            if(!eco)for(let i=0;i<8;i++){
               const X=x+.159*sin(i*PI/4),Z=z+.159*cos(i*PI/4)
               R(X,.359,Z,X,3.849,Z,.016,clay,5)
            }
         }
      }
   }
   function storefront(L,n,main){
      const b=L/n
      band(L,4.436,.317)
      if(!near){
         B(0,2.203,-.17,L-.142,4.384,.203,0x3e3531)
         for(let i=0;i<=n;i++)shaft((i-n/2)*b,.019,4.372,true)
         return
      }
      for(let j=0;j<=n;j++){
         const x=(j-n*.5)*b+(j===0?.192:j===n?-.192:0)
         B(x,2.179,-.116,.281,4.459,.217,clay)
         shaft(x,.059,4.206,true)
      }
      for(let j=0;j<n;j++){
         const x=(j+.5-n*.5)*b,D=b-.259
         const entry=main&&j===4,rear=!main&&j>=5
         B(x,4.186,-.02,D,.442,.284,smoke)
         frame(x,3.578,-.118,D,.957,.124,smoke,.086)
         if(rear||main&&j===0)B(x,3.57,-.238,D-.129,.828,.184,smoke)
         else plane(M.pane,x,3.623,-.086,D-.116,.867)
         if(entry){
            B(x,3.608,-.193,D-.167,.816,.132,smoke)
            printed('red',x,3.627,-.038,.807,.807,0,0,0,F.glow)
            B(x,.031,-.101,D,.047,.445,0x796b5a)
            for(let s of pair){
               G(x+s*(D*.5-.089),0,-.608,s*H,()=>{
                  frame(0,1.536,0,1.025,2.964,.1,smoke,.083)
                  plane(M.pane,0,1.679,0,.872,2.459)
                  B(0,.267,.008,.883,.369,.111,dark)
                  B(0,1.262,.016,.94,.086,.191,dark)
                  R(.337,1.022,.146,.337,1.53,.146,.02,brass,6)
                  for(let y of [1.035,1.492])R(.337,y,.051,.337,y,.142,.015,brass,6)
               })
            }
            B(0,.031,-1.159,1.629,.022,1.506,0xa42528)
            B(0,.019,.291,1.702,.033,.526,0x9d1c21)
            continue
         }
         B(x,.369,-.013,D,.702,.314,clay)
         frame(x,.349,.152,D-.091,.463,.052,pearl,.049)
         B(x,.721,.032,D+.059,.072,.339,pearl)
         frame(x,1.917,-.138,D,2.317,.143,smoke,.065)
         if(rear){
            B(x,1.929,-.172,D-.166,2.221,.086,0x756453)
            if(near)for(let i=0;i<5;i++)B(x,1.261+i*.317,-.111,D-.079,.026,.023,0x53473c)
         }else{
            plane(sideGlass,x,1.909,-.147,D-.098,2.241)
            if(main&&[1,3,5,7].includes(j)||!main&&[0,3].includes(j)){
               const id=j===3?'ad':'sale'
               printed(id,x,1.894,-.176,.884,.914)
               printed(id,x,1.894,-.192,.884,.914,PI)
            }
         }
      }
   }
   function face(){storefront(w,9,true)}
   function side(){G(8.941,0,-15.014,H,()=>storefront(d,14,false))}
   function historic(){
      // Central clock with two hands driven by the scene clock and
      // a two-faced vertical shop banner one opening to its right.
      R(0,7.067,.048,0,7.067,.314,.957,0x443b31,32)
      R(0,7.067,.309,0,7.067,.377,.908,0xa2875d,32)
      if(!near)return
      printed('clock',0,7.067,.385,1.795,1.795,0,0,0,F.dial)
      for(let y of [6.828,10.976]){
         R(2.794,y,.146,2.794,y,1.861,.032,iron,7)
         B(2.794,y,.078,.174,.221,.162,dark)
      }
      B(2.794,8.889,1.09,.053,4.071,1.275,0x9b192c)
      for(let s of pair)printed('flag',2.794+s*.031,8.892,1.09,4.047,1.244,s*H,0,-H,F.glow)
   }
   function rack(x,z,type){
      // Aisle end caps have physically projecting display lips. Mixed
      // stock on the long faces uses four irregularly packed strips.
      G(x,0,z,0,()=>{
         const L=5.237,W=1.068
         plane(M.shade,0,.022,0,W+1.426,L+.726,0,-H)
         B(0,.141,0,W-.027,.224,L-.075,clay)
         B(0,.706,0,W,1.079,L,F.milk)
         B(0,1.428,0,W-.091,.428,L-.192,F.milk)
         for(let s of pair){
            for(let i=0;i<2;i++){
               const D=(i-.5)*2.538
               printed('store'+(type+i)%4,s*(W*.5+.006),.754,D,2.493,.932,s*H)
            }
            B(0,1.269,s*2.586,W+.033,.083,.087,pearl)
            printed('store'+type,0,.772,s*2.632,W-.099,.866,s<0?PI:0)
            printed('type'+type,0,1.443,s*2.548,.876,.213,s<0?PI:0)
            for(let j=0;j<4;j++)B(s*.541,.256+j*.336,0,.126,.039,L-.157,hot)
         }
         for(let j=0;j<9;j++){
            const D=(j-4)*.539
            const col=[0x9fb0ab,0xdee8e2,0xd47c77,0xaaa5ca,0xf4b884,0xcce0ec][(type+j)%6]
            for(let s of pair){
               const b=1.67+.121*sin(type*3+j*7)
               B(s*.426,b-.169,D,.184,.34,.431,col)
               R(s*.416,b+.008,D,s*.416,b+.046,D,.076,0x787674,6)
               B(s*.532,b-.109,D,.016,.119,.276,hot)
               if(!eco)printed('type'+type,s*.542,b-.103,D,.211,.061,s*H)
            }
         }
      })
   }
   function westRacks(){for(let [i,[x,z]] of q.racks.entries())if(x<0)rack(x,z,i%4)}
   function eastRacks(){for(let [i,[x,z]] of q.racks.entries())if(x>0)rack(x,z,i%4)}
   function wallRacks(){
      B(0,1.083,-26.955,15.896,2.133,.847,F.milk)
      for(let i=0;i<7;i++){
         const x=(i-3)*2.211
         for(let j=0;j<2;j++)printed('store'+(j+i)%4,x,.618+j*.957,-26.518,2.156,.913)
      }
      for(let x of [-8.16,8.15])G(x,0,-18.531,x<0?H:-H,()=>{
         B(0,1.102,0,15.437,2.154,.706,F.milk)
         for(let i=0;i<7;i++){
            const X=(i-3)*2.159
            B(X,2.651,-.057,2.139,.942,.496,F.milk)
            printed('type'+i%4,X,2.572,.209,1.31,.336)
            for(let j=0;j<2;j++)printed('store'+(i+j+1)%4,X,.612+j*.963,.364,2.107,.922)
            B(X+1.071,1.543,.378,.084,2.971,.072,pearl)
         }
      })
   }
   function counter(){
      G(-6.336,0,-6.201,H,()=>{
         B(0,.519,0,4.893,.943,.773,F.milk)
         B(0,1.035,0,4.955,.091,.854,hot)
         B(0,.377,.392,4.782,.107,.036,0xaf2f39)
         printed('red',0,.694,.4,.414,.414,0,0,0,F.glow)
         for(let j=0;j<3;j++){
            const X=(j-1)*1.613
            B(X,1.161,0,.059,.23,.059,iron)
            B(X,1.346,0,.418,.265,.049,ink,0,-.049)
            B(X+.337,1.159,-.079,.152,.149,.163,iron)
            actor(X,-.718,0,'clerk')
         }
      })
      for(let [j,[x,z,a]] of [[1.346,-4.516,H],[-1.131,-8.415,-H],[3.462,-7.563,-H],[-3.618,-12.781,-H],
         [6.546,-14.244,-H],[-1.344,-15.624,H],[3.516,-15.339,H],[1.202,-18.312,-H],[.18,-24.619,2.921],
         [-6.344,-22.811,-H],[4.007,-24.546,.245]].entries()){
         if(!eco||j%3)actor(x,z,a,j%2?'browse':'view')
      }
   }
   function toyStand(x,z){
      G(x,0,z,0,()=>{
         B(0,.336,0,1.544,.617,.943,F.milk)
         B(0,.661,0,1.604,.081,1.008,pearl)
         for(let j=0;j<3;j++){
            const y=.874+j*.368,Z=(j-.5)*.299
            B(0,y-.189,Z,1.546,.059,.358,hot)
            for(let n=0;n<4;n++){
               const x=(n-1.5)*.371
               const coat=[0xe7c89b,0xf3e7d7,0xd79d8a,0x9ebfce,0xb6a590][(n+j)%5]
               oval(x,y,Z,.168,.177,.149,coat)
               oval(x,y-.02,Z+.127,.088,.062,.048,0xeee3cb)
               for(let s of pair){
                  oval(x+s*.12,y+.117,Z,.061,.068,.051,coat)
                  oval(x+s*.077,y+.019,Z+.127,.016,.017,.017,ink)
                  oval(x+s*.111,y-.13,Z+.089,.054,.046,.064,coat)
               }
               oval(x,y+.005,Z+.179,.023,.016,.014,0x47372f)
            }
         }
      })
   }
   function toys(){
      toyStand(5.538,-2.169);toyStand(-3.629,-2.113)
      toyStand(5.347,-10.327);toyStand(-5.338,-10.354)
      for(let [x,z] of [[2.535,-4.231],[-2.436,-9.178],[-5.318,-11.596],[5.343,-16.732],[2.315,-19.31],[-2.64,-24.32]]){
         for(let i=0;i<2;i++){
            const X=x+(i-.5)*.298,Y=2.331+.161*(1+sin(x*5+z))+.293*i
            R(x,1.594,z,X,Y-.18,z,.004,pearl,4)
            oval(X,Y,z,.159,.2,.158,i?0xefefeb:0xca182d)
            oval(X-.061,Y+.086,z+.132,.036,.052,.019,M.cool,0,-.452)
         }
      }
   }
   mainMass()
   if(!near){
      B(.007,2.244,-14.988,17.283,4.97,29.061,0x3c3029)
      face();side()
      for(let i=0;i<4;i++){
         upper(w,9,true,i)
         G(8.941,0,-15.014,H,()=>upper(d,14,false,i))
      }
      crown(w);G(8.941,0,-15.014,H,()=>crown(d))
      historic();access();roof()
      return
   }
   const jobs=[]
   for(let f=0;f<4;f++){
      jobs.push(function broadOpenings(){upper(w,9,true,f)})
      jobs.push(function broomeOpenings(){G(8.941,0,-15.014,H,()=>upper(d,14,false,f))})
   }
   jobs.push(function cornices(){crown(w);G(8.941,0,-15.014,H,()=>crown(d))})
   phases(k,face,side,...jobs,historic,access,roof,lobby,westRacks,eastRacks,wallRacks,counter,toys)
}
{
   const racks=[]
   for(let z of [-6.738,-14.207,-21.73])for(let x of [-5.178,-2.251,2.251,5.178]){
      if(z===-6.738&&x< -5)continue
      racks.push([x,z])
   }
   function valid(u,v){
      if(abs(u)>9.146||v>-.003||v< -30.161)return
      if(v> -1.636)return abs(u)<.583
      if(v< -26.107||u< -7.493||u>7.493)return false
      if(u< -5.576&&v> -9.314||u< -6.833&&v> -10.882)return false
      for(let [x,z] of racks)if(abs(u-x)<.827&&abs(v-z)<2.893)return false
      for(let [x,z] of [[5.538,-2.169],[-3.629,-2.113],[5.347,-10.327],[-5.338,-10.354]])
         if(abs(u-x)<1.049&&abs(v-z)<.826)return false
      return true
   }
   register({name:'sohoHaughwout',bin:'1007227',x:172.196,z:-9,a:-H,w:17.945,d:29.892,h:22.9,num:490,
      entry:0,door:1.792,label:['MINISO · Haughwout Building','490 Broadway · SoHo'],whole:true,valid,racks,
      walk:(u,v)=>abs(u)<8.914&&v<=.065&&v> -29.811?.019:undefined,
      threshold:(u,v)=>abs(u)<.606&&v>-.126&&v<.511,build:haughwout})
   pavingVoids.push([172.662,-17.714,201.826,-.266])
}

function princeSurfaces(k){
   if(k.shared.princeRibbon)return k.shared.princeRibbon
   const {T}=k,r=k.rng(5751882),rect={}
   const atlas=k.tex(2048,512,c=>{
      function area(name,x,y,w,h,col,paint){
         rect[name]=[(x+1)/2048,1-(y+1)/512,(x+w-1)/2048,1-(y+h-1)/512]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=col;c.fillRect(0,0,w,h);paint(w,h);c.restore()
      }
      const box=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
      const disc=(x,y,w,h,a,m)=>{
         c.fillStyle=m;c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fill()
      }
      const type=(t,x,y,w,n,col,f='Georgia',weight=600)=>{
         c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+n+'px '+f;c.fillStyle=col;c.fillText(t,x,y,w)
      }
      area('mural',0,0,2048,211,'#f9f6e9',()=>{
         // An original arrangement of cut-paper petals, scans of stems
         // and seedpods for the changing 60 metre art wall.
         const palette=['#152733','#854936','#dc9444','#bd493f','#34381d','#978454','#24676a','#193841','#94b2bd','#b3a361']
         for(let j=0;j<65;j++){
            const x=2048*r(),y=211*r(),m=palette[floor(r()*palette.length)]
            const radius=19+41*r()
            c.save();c.translate(x,y);c.rotate(r()*PI)
            if(j%4===2){
               box(-2,-71,4,148,m)
               for(let i=-2;i<3;i++)for(let s of pair)disc(s*17,i*26,14,27,s*.707,m)
            }else{
               const n=4+floor(r()*7),long=radius*.55
               for(let i=0;i<n;i++){
                  c.rotate(PI*2/n)
                  disc(long*.939,0,long,radius*(.142+r()*.166),.068,m)
                  disc(long*.932,0,long*.78,radius*.04,.193,'#fdfae978')
                  disc(long*1.779,0,long*.278,radius*.109,.298,'#32262460')
               }
               disc(0,0,radius*.282,radius*.304,.494,j%2?'#c3a341':'#2c221e')
               for(let i=0;i<17;i++)disc((r()-.5)*long*.79,(r()-.5)*long*.79,1+r()*1.6,1.9,.176,'#edece660')
            }
            c.restore()
         }
         for(let i=0;i<625;i++)box(r()*2048,r()*211,.43+r()*13,.6+r()*2.8,i%2?'#331e1719':'#fffbea29')
      })
      area('flag',0,211,684,168,'#eeeae3',(w,h)=>{
         type('PRADA',339,88,586,159,'#423f3d')
         box(9,4,1,h-8,'#b4ab9a');box(w-10,3,1,h-8,'#b4ab9a')
      })
      area('dutti',684,211,684,168,'#242623',()=>{
         type('Massimo Dutti',342,90,627,83,'#e2d9c9','Georgia',400)
      })
      area('no',1368,211,340,168,'#1b2a26',()=>{
         type('575',170,64,157,77,'#f7e7cb')
         type('B R O A D W A Y',170,128,279,23,'#ebdcbc')
      })
      area('mercer',1708,211,340,168,'#242623',()=>{
         type('142',172,65,177,76,'#ece4cf')
         type('M E R C E R',171,129,235,26,'#e8e0cf')
      })
      area('cornice',0,379,512,133,'#3a3830',(w,h)=>{
         for(let i=0;i<8;i++){
            const x=(i+.5)*64
            for(let s of pair){
               disc(x+s*11,71,7,46,s*.422,'#7e806f')
               disc(x+s*13,66,4,39,s*.562,'#b8b9a3')
               disc(x+s*18,61,8,15,s*.615,'#373d33')
               disc(x+s*17,56,6,11,s*.614,'#aab099')
            }
            disc(x,87,12,13,0,'#b3af96');disc(x,87,6,7,0,'#686c5b')
            box(x-22,14,44,9,'#bab299');box(x-27,104,54,12,'#a09984')
         }
         for(let y of [6,119])box(0,y,w,6,'#c1bca6')
      })
      area('net',512,379,256,133,'#000',(w,h)=>{
         for(let i=0;i<21;i++)box(0,6*i,w,1.37,'#fff')
         for(let i=0;i<43;i++)box(6*i,0,1.235,h,'#fff')
      })
      area('paper',768,379,512,133,'#ece7db',(w,h)=>{
         for(let j=0;j<9;j++){
            box(j*57,3,56,128,['#e9e4c9','#efdede','#323731','#d6bc99'][j%4])
            const x=j*57+29
            disc(x,68,13,36,r()-.51,j%2?'#aa5740':'#445946')
            disc(x,46,14,15,r()-.72,j%2?'#313c49':'#bda383')
            box(x-16,108,33,1.6,'#443927');box(x-12,113,27,1.8,'#443927')
         }
      })
      area('woven',1280,379,512,133,'#ae9e87',(w,h)=>{
         for(let i=0;i<126;i++)box(i*4,0,1.47,h,i%4?'#d5c7ad':'#968975')
         for(let i=0;i<63;i++)box(0,i*2,w,.812,i%3?'#362a151c':'#eddcc56f')
         for(let s of [4,9,118,123])box(0,s,w,2,'#756a58')
      })
      area('tiles',1792,379,256,133,'#e1e5df',()=>{
         for(let y=0;y<2;y++)for(let x=0;x<4;x++)box(64*x+1,66.5*y+1,62,64,(x+y)%2?'#313134':'#efeee8')
         for(let j=0;j<242;j++)disc(256*r(),133*r(),3+r()*28,r()+.04,-.719,j%2?'#77685b14':'#fff8dc15')
      })
   })
   const zebra=k.tex(1024,512,c=>{
      // Long ribbons of pale sapwood and occasional dark interlocks.
      // Plank lengths are independent so cross-joints never line up.
      const colors=['#c6976f','#d2aa7f','#e8c395','#cba480','#cd9c73','#d3a781','#e4ba93','#c19167']
      for(let j=0;j<24;j++){
         const y=j*512/24,w=512/24
         c.fillStyle=colors[floor(r()*8)];c.fillRect(0,y-.45,1024,w+.761)
         c.fillStyle='#58351e';c.fillRect(0,y,1024,.861)
         c.fillStyle='#efcbac';c.fillRect(0,y+1,1024,.785)
         const bias=floor(r()*542)
         for(let i=0;i<2;i++){
            c.fillStyle='#66371885';c.fillRect(bias+512*i,y,1.672,w)
         }
         for(let i=0;i<135;i++){
            const a=r()*1024,b=y+1.5+r()*(w-2),L=27+r()*301
            c.strokeStyle=i%4===0?'#52270e32':i%4===1?'#824d2623':'#ffefc231'
            c.lineWidth=.372+r()*1.278;c.beginPath();c.moveTo(a,b)
            c.bezierCurveTo(a+L*.462,b-1.417,a+L*.518,b+1.091,a+L,b-.471);c.stroke()
         }
      }
   })
   zebra.wrapS=zebra.wrapT=T.RepeatWrapping
   const wallMap=k.tex(128,256,c=>{
      const grad=c.createLinearGradient(0,0,0,256)
      for(let [t,col] of [[0,'#918e81'],[.113,'#ced5d9'],[.418,'#e3e7e1'],[.789,'#efebdf'],[1,'#bbb8b5']])grad.addColorStop(t,col)
      c.fillStyle=grad;c.fillRect(0,0,128,256)
      for(let j=0;j<42;j++){
         c.fillStyle=j%5?'#7e726014':'#7e736826';c.fillRect(j*3,0,1.371,256)
         c.fillStyle='#f5f5f973';c.fillRect(j*3+2,0,1,256)
      }
      c.fillStyle='#45392d4c';c.fillRect(0,0,4.611,256)
      c.fillStyle='#f8f1e7';c.fillRect(4.611,0,1.827,256)
   })
   const standard=opts=>new T.MeshStandardMaterial(opts)
   const metal=new T.MeshStandardMaterial({color:0x777e7b,metalness:.469,roughness:.255,emissive:0x535552})
   const leather=standard({color:0x765548,emissive:0x36221c,roughness:.623})
   const linen=standard({color:0xcab9a3,emissive:0x625242,roughness:.752})
   const cream=standard({color:0xdfcebb,emissive:0x736457,roughness:.783})
   const cove=standard({map:wallMap,emissiveMap:wallMap,emissive:0xa6a7a1,roughness:.498})
   const art=standard({map:atlas,emissiveMap:atlas,emissive:0x90897e,roughness:.614})
   const surface=standard({map:atlas,bumpMap:atlas,bumpScale:.012,roughness:.675})
   const timber=standard({map:zebra,bumpMap:zebra,bumpScale:.0037,roughness:.387,emissiveMap:zebra,emissive:0xab947f})
   const sheet=standard({map:wallMap,emissiveMap:wallMap,emissive:0xd0ced0,roughness:.408})
   const pale=standard({color:0xeae9e2,emissive:0x8a8781,roughness:.666})
   const net=new T.MeshBasicMaterial({map:atlas,alphaMap:atlas,alphaTest:.252,color:0x787670,side:T.DoubleSide})
   return k.shared.princeRibbon={art,surface,leather,linen,cream,cove,metal,timber,sheet,pale,net,rect}
}

// The measured lot is 65 by 29 metres. Keep the ten Broadway lights in
// two groups of five. Their two center doors lead into separate spaces.
function princeRibbon(k,q,lod){
   const {T,box:B,rod:R,plane:P,group:G}=k
   const {plane,frame,actor,turned,oval,m,e,v,mesh,belt}=tools(k)
   const {low,high,upper,N,rise,left,right,run,bend,toe,stage,aisles,display,columns}=q.wave
   const near=!lod,eco=k.eco,w=q.w,d=q.d,HALF=w*.5
   const vermilion=0xaf533d,sienna=0x963e2e,moulding=0xd1b596,band=0xcfc1ac,wood=0x554333
   const green=0x29413e,pine=0x1e3230,bright=0x60746a,clay=0x753b2d,shadow=0x312721
   const red=k.finish('redbrick'),rock=k.finish('limestone'),glass=k.finish('smoke'),shop=k.finish('shopglass')
   const top=32.992
   if(lod===2){
      B(.021,16.196,-14.495,w-.091,33.223,28.947,red)
      B(0,top-.297,-14.477,w+.514,.719,d+.529,band)
      for(let s of pair)B(s*32.491,2.719,-14.517,.274,5.627,28.883,pine)
      for(let i=0;i<5;i++){
         B(.012,8.362+4.946*i,-.031,w-.194,.769,.114,clay)
         for(let s of pair)B(s*32.509,8.433+4.949*i,-14.506,.157,2.246,d-.916,0x513e32)
      }
      B(-4.641,35.023,-19.728,16.45,4.257,9.973,0x75706a)
      return
   }
   const F=near&&princeSurfaces(k),M=glazing(k)
   const art=(id,x,y,z,W,A,a=0,b=0,c=0,mat=F.art)=>plane(mat,x,y,z,W,A,a,b,c,F.rect[id])
   const floorPanel=(x,y,z,W,D,V=0,mat=F.timber)=>plane(mat,x,y,z,W,D,0,-H,0,[x/5.3,V+D*.369,(x+W)/5.3,V])
   const faces=(s,fn)=>G(s*32.497,0,-14.478,s*H,fn)
   const heights=[6.027,11.512,17.137,22.062,27.069,31.592]
   const local=[-7.246,7.246]
   function body(){
      B(.012,19.292,-14.579,w-.612,26.998,28.711,red)
      B(.023,2.477,-28.87,w-.31,6.717,.217,red)
      B(0,32.694,-14.366,w+.155,.364,29.104,band)
      B(0,32.914,-14.361,w-.72,.172,28.136,0x625d59)
      B(-4.641,35.049,-19.728,16.45,4.326,9.973,red)
      B(-4.642,37.316,-19.73,16.684,.236,10.17,rock)
      if(!near)B(0,2.299,-14.682,w-.849,7.032,d-.961,shadow)
      else B(0,2.587,-14.594,64.817,6.318,.498,clay)
   }
   function sillRun(L,i,side=false){
      const y=heights[i]
      if(!near){
         B(0,y-.132,.057,L+.043,.233,.308,band)
         if(i===5)B(.01,y+.526,.151,L+.483,.698,.566,green)
         return
      }
      if(i<4&&i!==0&&side){
         B(.021,y-.072,.078,L-.123,.117,.157,clay)
         if(i===2)B(0,y,.169,L+.132,.121,.198,moulding)
         return
      }
      const large=i===0||i===2||i===4||i===5
      if(!large){
         B(0,y-.076,-.022,L-.08,.122,.277,clay)
         return
      }
      B(0,y-.301,.08,L-.082,.192,.341,band)
      B(0,y-.169,.098,L+.064,.129,.423,shadow)
      B(0,y-.043,.124,L+.148,.188,.457,bright)
      B(0,y+.043,.162,L+.302,.086,.516,moulding)
      if(i===0||i===5){
         const n=round(L/3.247)
         for(let j=0;j<n;j++){
            art('cornice',L*((j+.5)/n-.5),y-.242,.331,L/n-.016,.227,0,0,0,F.surface)
         }
      }
   }
   function cornice(L){
      if(!near)return
      B(0,31.919,.089,L-.114,.654,.543,pine)
      B(0,32.244,.155,L+.313,.201,.631,bright)
      B(0,32.384,.201,L+.389,.14,.722,rock)
      B(0,32.486,.222,L+.505,.115,.782,wood)
      B(0,32.591,.276,L+.661,.131,.901,band)
      const n=round(L/1.37)
      for(let i=0;i<n;i++){
         const x=(i+.5-n*.5)*L/n
         art('cornice',x,31.913,.381,L/n-.009,.375,0,0,0,F.surface)
         B(x,31.971,.432,.236,.628,.244,green)
         B(x,32.173,.516,.263,.231,.241,bright)
         if(!eco){
            B(x,32.071,.519,.164,.416,.131,0x63645a,0,-.368)
            for(let s of pair)B(x+s*.425,32.302,.489,.126,.156,.137,moulding)
         }
      }
   }
   function arch(x,y,z,rx,ry,wall,top){
      // Separate radial reveal, frieze and a true curved glass head.
      const key='arch'+rx+'/'+ry
      let pieces=mesh[key]
      if(!pieces){
         const n=eco?7:9
         function component(profile){
            const p=[],uv=[],ix=[],m=profile.length
            for(let j=0;j<=n;j++){
               const t=j*PI/n
               for(let i=0;i<m;i++){
                  const [dr,Z]=profile[i]
                  p.push((rx+dr)*cos(t),(ry+dr)*sin(t),Z)
                  uv.push(j/n,i/(m-1))
                  if(i&&j){
                     const h=j*m+i
                     ix.push(h-m-1,h-m,h,h,h-1,h-m-1)
                  }
               }
            }
            const g=new T.BufferGeometry()
            g.setAttribute('position',new T.Float32BufferAttribute(p,3))
            g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
            return g
         }
         pieces=mesh[key]=[component([[0,-.149],[0,.037],[.061,.079],[.129,.051]]),
            component([[.128,.043],[.209,.054],[.222,.018]]),
            component([[-rx,-.157],[.003,-.157]])]
         if(rx!==ry){
            const pos=pieces[2].attributes.position
            for(let i=0;i<pos.count;i+=2)pos.setXYZ(i,0,0,-.157)
            pieces[2].computeVertexNormals()
         }
      }
      m.makeTranslation(x,y,z)
      k.add(pieces[0],wall,m);k.add(pieces[1],top,m);k.add(pieces[2],glass,m)
   }
   function windowBay(x,i,w,shape,side=false){
      const top=heights[i+1],base=heights[i]+(side?.569:.462)
      const arched=shape>0,ry=shape===2?w*.502:shape===1?w*.286:0
      const head=top-(side?.729:.885)-ry,h=head-base,r=w*.5
      if(!near){
         P(x,(base+head+ry)*.5,-.085,w,h+ry,glass)
         return
      }
      P(x,base+h*.5,-.157,w,h+.004,glass)
      B(x,base-.123,.012,w+.419,.142,.38,clay)
      B(x,base-.017,.047,w+.236,.099,.36,band)
      B(x,base+h*.493,-.092,w,.08,.101,pine)
      if(arched){
         arch(x,head,0,r,ry,shape===2?sienna:clay,shape===2?band:vermilion)
         B(x,head-.031,-.069,w+.079,.061,.113,pine)
      }else{
         B(x,head+.116,.031,w+.355,.254,.346,i===3?clay:rock)
         B(x,head+.24,.1,w+.464,.083,.343,moulding)
      }
      for(let s of pair){
         const X=x+s*(r+.071)
         B(X,base+h*.5,-.063,.15,h,.327,sienna)
         B(x+s*(r-.019),base+h*.5,-.071,.059,h,.129,pine)
         if(!side&&i<4){
            B(X,head-.036,.091,.31,.157,.291,green)
            B(X,head+.045,.108,.361,.064,.347,band)
            B(X,head-.161,.081,.223,.102,.24,bright)
            B(X,base+.174,.099,.299,.34,.317,moulding)
            if(!eco&&i<2){
               R(X,base+.339,.117,X,head-.218,.117,.091,vermilion,7)
               for(let t of pair)B(X+t*.082,head-.067,.243,.047,.093,.049,band)
            }
         }
      }
      if(i===0||i===2||side&&i<3)B(x,base+h*.5,-.072,.048,h,.086,green)
   }
   function endRow(i){
      const base=heights[i],h=heights[i+1]-base
      sillRun(28.942,i)
      for(let side of pair){
         const middle=side*7.246
         for(let j=0;j<5;j++){
            const X=middle+(j-2)*2.446
            windowBay(X,i,[1.828,1.998,1.442,1.554,1.323][i],[1,2,0,1,0][i])
            if(i===2)B(X,base+h-.216,-.004,1.337,.245,.236,sienna)
            if(i===0&&near)B(X,base+h-.671,.062,.572,.51,.148,moulding,0,0,j%2?.129:-.129)
         }
      }
      for(let X of [0,-13.716,13.716]){
         B(X,base+h*.5,-.031,1.394,h-.139,.332,red)
         if(!near)continue
         if(i<4){
            B(X,base+h-.981,.129,.909,.632,.151,clay)
            B(X,base+h-.984,.212,.716,.391,.064,sienna)
            for(let y of i===3?[.488,1.927]:[.763,1.091])B(X,base+y,.102,1.438,.099,.144,band)
         }
      }
   }
   function endFace(s){
      faces(s,()=>{
         for(let i=0;i<5;i++)endRow(i)
         sillRun(28.941,5);cornice(28.934)
      })
   }
   function longRow(i){
      const base=heights[i],h=heights[i+1]-base
      sillRun(w,i,true)
      for(let s of pair){
          for(let j=0;j<3;j++){
             const x=s*(25.662+j*2.408)
             windowBay(x,i,i===4?1.242:1.716,[1,2,0,1,0][i])
          }
          const x=s*31.797
          B(x,base+h*.5,-.039,1.349,h-.184,.314,red)
          if(near&&i!==4)for(let a of [.704,1.013])B(x,base+a,.101,1.404,.114,.158,band)
      }
      for(let j=0;j<10;j++){
         const x=(j-4.5)*4.603
         if(i<2||i===4)windowBay(x,i,i===4?1.214:1.574,i===4?0:1,true)
         else {
            const y=base+h*.5
            B(x,y,-.121,4.43,h-.201,.224,red)
            if(j===0||j===9||i===2&&j%3===0)windowBay(x,i,1.334,i===3?1:0,true)
            else if(near){
               B(x,y,-.004,1.7,h-.943,.094,clay)
               B(x,y,.041,1.527,h-1.127,.047,red)
            }
         }
         if(near)for(let t of pair){
            B(x+t*1.964,base+h*.5,-.057,.631,h-.276,.266,red)
            if(i===2||i===3)B(x+t*1.964,base+h-.93,.071,.741,.117,.098,band)
         }
      }
   }
   function princeBase(){
      const total=47.823,pitch=total/10
      B(.011,2.782,-.238,total+.185,6.229,.391,red)
      B(-.027,.998,-.007,total+.043,2.214,.164,0x8c4b44)
      B(.015,2.047,.002,total+.126,.17,.33,rock)
      B(.012,5.208,-.011,total+.107,.162,.198,sienna)
      for(let j=0;j<10;j++){
         const x=(j-4.5)*pitch
         B(x,.627,.099,1.607,1.234,.096,pine)
         if(!near)continue
         B(x,3.216,.012,1.682,2.159,.167,pine)
         P(x,3.247,.113,1.495,2.022,glass)
         arch(x,4.289,.298,.746,.389,pine,sienna)
         for(let s of pair){
            const X=x+s*.948
            B(X,4.511,.168,.229,.875,.181,band)
            B(X,.977,.176,.209,.642,.193,band)
            B(x+s*1.669,4.186,.164,1.403,.208,.197,band)
            B(x+s*1.673,.739,.149,1.426,.2,.211,band)
         }
         B(x,4.852,.189,2.101,.176,.256,band)
         B(x,1.264,.184,2.09,.176,.249,band)
         for(let i=0;i<10;i++)B(x+(i-4.5)*.154,.655,.164,.034,1.118,.053,iron)
         for(let y of [2.722,3.982])B(x,y,.132,1.611,.056,.046,pine)
         B(x,3.255,.143,.046,2.133,.059,pine)
      }
      if(near){
         B(-.019,.049,.112,total+.261,.17,.276,rock)
         for(let j=0;j<5;j++){
            const x=(j-2)*9.327
            B(x,.01,.974,4.102,.018,1.263,iron)
            for(let i=0;i<28;i++)B(x+(i-13.5)*.143,.023,.997,.047,.016,1.21,0x69716b)
         }
      }
   }

   function storefrontColumn(x,y,h,rotation){
      B(x,y+h*.5,-.075,.338,h,.317,green)
      if(!near)return
      const H=h-.735
      let label='helix'+H+rotation,g=mesh[label]
      if(!g){
         const p=[],idx=[],n=eco?10:14,m=eco?8:14
         for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
            const t=(i/n-.5)*PI*1.11,rr=.184+.021*cos(8*t+rotation*j*1.611)
            p.push(rr*sin(t),H*j/m,rr*cos(t))
            if(i&&j){
               const k=j*(n+1)+i
               idx.push(k-n-2,k-n-1,k,k,k-1,k-n-2)
            }
         }
         g=mesh[label]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
      }
      k.add(g,bright,m.makeTranslation(x,y+.391,.108))
      for(let s of pair){
         const b=s<0?y:y+h-.377
         B(x,b+.189,.037,.482,.378,.439,pine)
         B(x,b+.099,.092,.563,.092,.517,green)
         R(x,b+.255,.126,x,b+.333,.126,.258,bright,10)
         B(x+s*.156,b+.164,.289,.067,.196,.105,bright)
      }
      B(x,y+1.123,.171,.407,.224,.331,green)
      B(x,y+1.271,.168,.389,.077,.315,bright)
   }
   function portal(x,Y,cap,label,back){
      const h=cap-Y
      G(x,Y,-.129,0,()=>{
         if(near){
            B(0,.019,.012,2.162,.046,.594,0x625e55)
            if(!back){
               B(0,-.178,.476,2.194,.16,.445,rock)
               B(0,-.061,.296,2.172,.14,.091,pine)
            }
            for(let j=0;j<9;j++)B(0,.046,.191-j*.063,2.079,.009,.023,0xb5a894)
            for(let s of pair){
               G(s*.996,0,-.584,s*H,()=>{
                  frame(0,1.621,0,1.184,3.139,.118,pine,.092)
                  B(0,.236,.032,1.028,.395,.123,green)
                  plane(M.pane,0,1.783,.011,1.021,2.584)
                  R(.373,.883,.177,.373,1.893,.177,.027,M.steel,7)
                  for(let y of [.922,1.808])R(.372,y,.045,.372,y,.176,.017,M.steel,5)
               })
            }
            B(0,3.218,.021,2.276,.178,.414,green)
            const above=h-3.384
            B(0,3.302+above*.5,-.034,2.138,above,.173,pine)
            if(back){
               art('dutti',0,3.679,.071,1.995,.37)
            }else{
               art('flag',0,3.822,.061,1.293,.371)
            }
            if(h>4.706&&label)art(label,0,h-.346,.066,.679,.286)
            B(0,h-.075,.15,2.123,.111,.232,green)
         }else{
            B(0,h*.5,.101,2.142,h,.061,shadow)
         }
      })
   }
   function window(x,Y,D,h,label){
      B(x,Y+.171,-.053,D,.301,.352,pine)
      B(x,Y+.351,.017,D+.023,.117,.394,green)
      B(x,Y+h-.532,-.081,D,.107,.24,green)
      if(!near){
         P(x,Y+h*.5,-.103,D,h-.641,glass)
         return
      }
      frame(x,Y+h*.5-.04,-.119,D,h-.772,.192,pine,.089)
      P(x,Y+h*.5-.041,-.198,D-.124,h-.908,shop)
      B(x,Y+h-.818,-.034,D-.047,.091,.182,pine)
      if(label)art(label,x,Y+h-.287,-.014,D*.523,.297)
      B(x,Y+h-.091,.028,D,.189,.267,pine)
      for(let s of pair){
         B(x+s*(D*.5-.071),Y+h*.5,-.007,.046,h-.493,.097,bright)
         B(x+s*(D*.5-.142),Y+h-.637,-.005,.174,.176,.193,bright)
      }
   }
   function frontage(s){
      faces(s,()=>{
         B(.017,5.577,.002,28.831,.319,.407,green)
         B(-.032,5.364,.058,28.77,.152,.365,pine)
         B(.048,5.235,.115,28.743,.139,.47,bright)
         if(near)for(let i=0;i<10;i++)art('cornice',(i-4.5)*2.866,5.581,.224,2.86,.249,0,0,0,F.surface)
         for(let X of [0,-13.693,13.723]){
            B(X,2.549,.053,1.548,5.867,.527,red)
            B(X,.493,.116,1.615,1.201,.532,0x9f876e)
            for(let y of [1.296,2.887,4.396])B(X,y,.095,1.581,.227,.488,band)
            B(X,5.514,.131,1.63,.27,.571,green)
         }
         for(let i=0;i<2;i++){
            const x=s*local[i],Y=i?upper:high,cap=5.176
            if(i)B(x,.312,-.16,12.028,1.271,.482,rock)
            for(let j=0;j<=5;j++)storefrontColumn(x+(j-2.5)*2.425,Y,cap-Y,j%2?1:-1)
            for(let j=0;j<5;j++){
               const X=x+(j-2)*2.425
               if(j===2)portal(X,Y,cap,s>0?'no':'mercer',!!i)
               else window(X,Y,2.162,cap-Y,j===0&&i===1?s>0?'no':'mercer':null)
            }
         }
      })
   }
   function corner(s){
      const c=s*27.411
      B(c,5.412,-.031,7.068,.416,.302,green)
      B(c,5.111,.033,7.218,.217,.517,pine)
      for(let j=0;j<4;j++)storefrontColumn(c+(j-1.5)*2.378,high,4.964,j%2?1:-1)
      for(let j=0;j<3;j++)window(c+(j-1)*2.378,high,2.099,4.947,j===1?'flag':null)
      for(let j=0;j<2;j++){
         const x=s*(j?31.752:23.269)
         B(x,2.606,.026,1.523,5.944,.498,red)
         B(x,.613,.083,1.551,1.432,.534,0x9e8469)
         for(let y of [1.367,2.917,4.421])B(x,y,.099,1.577,.211,.465,band)
      }
      if(s>0)for(let j=0;j<2;j++){
         G(32.442,8.746+j*5.507,.168,PI*.27,()=>{
            B(0,0,.118,1.437,4.736,.237,0x4b504d)
            B(0,.029,.239,1.398,4.611,.073,0xe7e0ce)
            if(near)art('flag',0,.029,.281,4.569,1.358,0,0,-H)
            for(let t of pair)B(0,t*1.54,-.157,.341,.136,.596,iron)
         })
      }
   }
   function roof(){
      for(let s of pair){
         B(s*32.039,32.984,-14.478,.257,.485,28.74,rock)
         B(.016,33.021,-14.389+s*14.237,w-.761,.469,.346,rock)
      }
      B(.027,31.597,-28.949,w-.38,.181,.414,clay)
      for(let i=0;i<9;i++){
         const x=-28.419+i*6.972,z=i<5?-6.429:-19.341
         B(x,33.728,z,4.061,1.43,4.513,0x7d7972)
         B(x,34.52,z,4.211,.171,4.619,0x95958e)
         if(!near)continue
         for(let s of pair){
            const X=x+.98*s
            R(X,34.599,z,X,34.724,z,.852,iron,12)
            for(let j=0;j<5;j++)B(X,34.748,z,.066,.022,1.597,0x7e7b74,j*.621)
         }
         for(let j=0;j<7;j++)B(x,33.161+j*.159,z+2.286,3.827,.067,.093,wood)
      }
      for(let j=0;j<3;j++){
         B(-9.727+j*4.959,37.714,-20.013,2.049,.536,3.228,0x878887)
         R(-9.916+j*4.959,37.876,-19.712,-9.916+j*4.959,38.157,-19.712,.512,iron,8)
      }
   }

   function envelope(){
      // The lower sales floor only reaches under the balcony at the
      // wave. The wide stair and curved surface remain open to the sky
      // of diffused fluorescent light above.
      for(let [a,b] of [[-32.386,left],[right,32.389]]){
         const x=(a+b)*.5
         B(x,high-.232,-5.668,b-a,.426,10.151,F.pale)
         floorPanel(x,high-.003,-5.666,b-a,10.16,x*.16)
         B(x,-4.493,-5.575,b-a,.491,10.34,0x6b6764)
         art('tiles',x,low-.006,-5.67,b-a,10.147,0,-H)
         for(let i=0;i<6;i++)for(let j=0;j<8;j++){
            const X=a+(j+.5)*(b-a)/8,Z=-1.438-i*1.696
            art('tiles',X,low+.001,Z,(b-a)/8,1.693,0,-H)
         }
      }
      for(let s of pair){
         B(s*32.271,-2.327,-7.337,.282,4.448,13.903,0x696257)
         B(s*27.789,-2.297,-7.459,.335,4.218,13.607,F.pale)
      }
      B(.026,high-.218,-12.503,64.742,.416,3.497,F.pale)
      floorPanel(.024,high-.003,-12.552,64.751,3.611,4.32)
      B(.012,high-.098,-10.768,right-left+.86,.422,.203,F.pale)
      B(.011,-4.377,-12.531,55.998,.259,3.612,0x6d695d)
      for(let j=0;j<24;j++)for(let i=0;i<3;i++){
         art('tiles',(j-11.5)*2.309,low,-11.346-i*1.194,2.308,1.193,0,-H)
      }
      B(.008,-2.02,-14.262,55.819,4.35,.236,0xcbcbbe)
      B(.012,-2.119,-.53,55.708,4.536,.303,F.pale)
      // The pocket door cuts through the translucent south wall.
      B(-.354,-2.777,-1.084,2.217,2.983,.483,0x5f635f)
      P(-.364,-2.756,-1.344,2.022,2.818,glass,PI)
      for(let s of pair){
         B(-.364+s*1.022,-2.776,-1.347,.074,2.898,.123,F.metal)
         R(-.351+s*.067,-3.141,-1.469,-.351+s*.067,-2.682,-1.469,.029,F.metal,6)
      }
      B(-.365,-2.771,-1.368,.031,2.831,.036,F.metal)
      B(-.365,-1.311,-1.363,2.107,.109,.098,F.metal)
      B(-.365,-1.376,-1.324,1.95,.036,.094,M.cool)
      B(.041,high+2.555,-14.28,64.537,5.204,.146,0xc8bcab)
      art('mural',.016,2.512,-14.187,60.07,4.83)
      B(.009,4.987,-14.091,60.099,.074,.281,pine)
      B(.013,.331,-14.093,59.988,.157,.27,0x655644)
      for(let i=0;i<7;i++){
         const x=(i-3)*8.222
         B(x,1.886,-13.874,4.674,.736,.592,F.pale)
         B(x,1.861,-13.551,4.467,.551,.066,0x8d8174)
         B(x,1.598,-13.503,4.515,.066,.276,0xe1d7c4)
         B(x,2.104,-13.411,4.248,.049,.156,M.cool)
         art('paper',x,1.867,-13.49,4.379,.461)
      }
      for(let j=0;j<30;j++){
         const x=(j-14.5)*1.537
         plane(F.sheet,x,.427,-.772,1.538,9.512,PI)
         B(x-.748,.433,-.803,.033,9.506,.062,0x999b92)
         if(j%4===0)B(x,.563,-.785,1.317,.031,.042,F.pale)
      }
      B(.019,5.249,-7.466,64.764,.193,13.734,F.pale)
      for(let i=0;i<7;i++){
         const z=-1.357-i*1.958
         plane(F.cove,.011,5.144,z,64.524,1.906,0,H)
         for(let j=0;j<4;j++)B(.037,5.137,z-.723+j*.495,64.418,.013,.014,0xb8b7ac)
         B(.014,5.098,z-.944,64.472,.107,.096,0x494c4b)
         if(!eco)for(let j=0;j<24;j++){
            const x=(j-11.5)*2.549
            B(x,4.963,z-.944,.054,.021,.064,M.cool)
         }
      }
      for(let j=0;j<38;j++)B((j-18.5)*1.694,5.119,-7.451,.035,.039,13.114,0xd2d3cd)
      for(let x of columns){
         R(x,low+.067,-7.751,x,4.983,-7.751,.165,pine,eco?7:12)
         B(x,-2.068,-7.751,.47,4.392,.466,F.pale)
         R(x,.111,-7.751,x,.217,-7.751,.217,iron,9)
         B(x,4.846,-7.751,.649,.225,.656,pine)
         turned('column-cap',[[.172,.004],[.189,.12],[.304,.233],[.326,.309]],x,4.471,-7.751,iron,10)
         for(let y of [.573,2.782,3.025,4.39])R(x,y,-7.751,x,y+.077,-7.751,.19,0x384641,9)
      }
   }
   function waved(){
      // Parametric cosine section, sampled at constant horizontal
      // distances. Wood UVs follow the actual arc length, not its plan.
      const p=[],uv=[],ii=[],steps=eco?27:53,north=-7.977,south=-.779
      let prev=high,along=0
      for(let j=0;j<=steps;j++){
         const x=left+run*j/steps,y=stage(x)
         if(j)along+=hypot(y-prev,run/steps)
         p.push(x,y,north,x,y,south)
         uv.push(0,along*.385,1.194,along*.385)
         const a=j*2
         if(j)ii.push(a-2,a-1,a,a-1,a+1,a)
         prev=y
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(ii);g.computeVertexNormals()
      k.add(g,F.timber,m.identity())
      B((toe+bend)*.5,low-.119,-5.756,toe-bend,.207,9.973,wood)
      floorPanel((toe+bend)*.5,low-.001,-5.76,toe-bend,9.965,7.621)
      // Stage seam and the suspended woven audio enclosure.
      for(let s of pair){
         const z=-4.363+s*2.609
         for(let j=0;j<13;j++){
            const x=-11.961+j*.439
            R(x,stage(x)+.012,z,x+.443,stage(x+.443)+.012,z,.012,0x815e47,4)
         }
      }
      for(let x of [-11.961,-6.251])R(x,stage(x)+.014,-1.732,x,stage(x)+.014,-6.979,.014,wood,5)
      turned('speaker',[[.126,0],[.328,.18],[.498,1.634],[.509,3.102],[.643,4.429],[.809,4.564]],-9.209,-.086,-4.679,ink,17)
      B(-9.209,4.566,-4.679,1.571,.838,1.614,iron)
      if(!eco)for(let i=0;i<27;i++){
         const a=PI*2*i/27
         R(-9.209+.637*sin(a),4.216,-4.679+.637*cos(a),-9.209+.356*sin(a+.29),.223,-4.679+.356*cos(a+.29),.019,0x333639,5)
      }
      B(-.539,high-.184,-10.87,right-left+.289,.46,.218,F.pale)
      for(let j=0;j<12;j++){
         const x=(left+right)*.5+((j+.5)/12-.5)*(right-left)
         plane(M.pane,x,high+.541,-10.726,(right-left)/12-.027,1.089)
         B(x-(right-left)/24,high+.54,-10.731,.036,1.15,.046,F.metal)
      }
      B((left+right)*.5,high+1.114,-10.738,right-left+.057,.074,.119,0x56625a)
   }
   function staircase(side){
      const top=side<0?left:right
      const tread=run/N,d=2.767,z=-9.362
      for(let j=0;j<N;j++){
         const x=top-side*(j+.5)*tread,y=high-(j+1)*rise
         B(x,y-.137,z,tread+.001,.241,d,0xa17555)
         floorPanel(x,y,z,tread+.003,d,j*.139)
         B(x-side*(tread*.5-.026),y-.021,z,.054,.038,d+.002,0xe1bf97)
         if(j%2===0)B(x-side*tread*.5,y-.083,z,.006,.017,d-.188,0xcd9161)
         if(side===1&&j%2){
            const D=7.186,x0=x+tread*.5
            B(x0,y-.191,-4.377,2*tread,.354,D,0xb78d66)
            floorPanel(x0,y,-4.377,tread*2+.002,D,j*.28)
            B(x0-tread+.029,y-.031,-4.379,.062,.057,D+.001,0xe2bf94)
         }
      }
      for(let edge of pair){
         const Z=z+edge*(d*.5-.041),dy=1.016
         R(top,high+dy,Z,top-side*run,low+dy,Z,.033,F.metal,7)
         R(top,high+.133,Z,top-side*run,low+.133,Z,.019,F.metal,7)
         for(let j=0;j<=13;j++){
            const x=top-side*j*tread*2,y=high-2*j*rise
            R(x,y-.189,Z,x,y+dy+.016,Z,.018,F.metal,6)
         }
      }
      const x=side<0?(left+bend)*.5:(right+toe)*.5
      B(x,low-.419,-5.72,run-.126,.402,9.896,wood)
      const X=side<0?left+.005:right-.006
      B(X,-2.062,-5.636,.139,4.336,10.211,F.pale)
      for(let j=0;j<15;j++){
         const X=top-side*(j+.5)*run/15,h=high-(j+1)*(high-low)/15
         if(j<14)B(X,(h+low)*.5-.033,-10.685,run/15,.013+h-low,.077,0xad8867)
      }
   }

   function boot(x,y,z,a,col,ballet=false){
      const key=ballet?'slip':'lace'
      let g=mesh[key]
      if(!g){
         const p=[],ii=[],u=[],n=eco?4:5
         const sections=[[-.133,.031,.067],[-.046,.039,ballet?.055:.108],[.032,.05,ballet?.04:.069],[.093,.047,.047],[.138,.022,.016]]
         for(let j=0;j<sections.length;j++){
            const [Z,W,Y]=sections[j]
            for(let i=0;i<=n;i++){
               const ang=PI*i/n
               p.push(W*cos(ang),.013+Y*sin(ang),Z)
               u.push(i/n,j/6)
               if(i&&j){
                  const l=j*(n+1)+i
                  ii.push(l-n-2,l-n-1,l,l,l-1,l-n-2)
               }
            }
         }
         const close=sections.length-1
         for(let j=0;j<close;j++){
            const a=j*(n+1),b=a+n
            ii.push(a,b,a+n+1,b,b+n+1,a+n+1)
         }
         g=mesh[key]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
         g.setIndex(ii);g.computeVertexNormals()
      }
      k.add(g,col,m.makeRotationY(a).setPosition(x,y,z))
      B(x,y+.01,z,.089,.02,.261,0x362f27,a)
      if(!eco&&!ballet&&a===0)B(x,y+.094,z,.062,.017,.096,0xd4c6ad,a,.261)
   }
   const fabric=[0x242324,0x563021,0xc1b19b,0xa03c28,0x635c50,0xd1c0a6,0x522334,0x242d39]
   function treads(){
      for(let j=0;j<13;j++){
         const x=right-(j*2+1)*run/N,y=high-(j*2+2)*rise
         const occupied=j===4||j===8||j===11
         if(occupied){
            actor(x-.163,j===8?-4.398:-3.547,-H,'view',.365,y,true)
            if(j===4)actor(x-.226,-4.301,-H,'browse',.369,y)
         }
         const n=eco?5:7
         for(let i=0;i<n;i++){
            const z=-1.673-i*5.49/(n-1)
            if(occupied&&z< -2.75&&z> -4.991)continue
            const shade=fabric[(j*3+floor(i/3))%8]
            for(let s of pair)boot(x-.159,y+.004,z+s*.073,-H+.151*sin(i+j+s),shade,j%2)
         }
      }
      actor(.239,-4.585,1.498,'browse',0,low)
      actor(1.492,-3.789,2.831,'view',0,low)
      actor(-7.629,-12.535,.249,'browse',0,high)
   }
   function bag(x,y,z,col,s=1){
      B(x,y+.137*s,z,.378*s,.261*s,.142*s,col)
      B(x,y+.247*s,z,.419*s,.043*s,.159*s,col)
      for(let t of pair){
         B(x+t*.128*s,y+.131*s,z+.081*s,.031*s,.273*s,.034*s,wood)
         B(x+t*.113*s,y+.233*s,z+.092*s,.067*s,.036*s,.015*s,M.gilt)
         R(x+t*.126*s,y+.262*s,z,x+t*.076*s,y+.396*s,z,.016*s,wood,6)
      }
      R(x-.075*s,y+.397*s,z,x+.077*s,y+.397*s,z,.016*s,wood,6)
      B(x,y+.186*s,z+.074*s,.064*s,.023*s,.009*s,M.gilt)
   }
   // Rounded shoulder, narrow waist and flared hem. The matching sleeve
   // pitch and fastenings are retained on the full-sized window models.
   function jacket(x,y,z,a,col,pose=false,short=false){
      G(x,y,z,a,()=>{
         const shape=(short?'blazer':'overcoat')+(pose?'show':'rail')
         let g=mesh[shape]
         if(!g){
            const p=[],idx=[],uv=[],n=pose?8:6
            const parts=pose?[[short?.326:0,.269,.158],[.448,.216,.143],[.735,.187,.136],[.983,.227,.149],[1.058,.235,.12],[1.107,.114,.092]]:
               [[short?.322:0,.295,.173],[.492,.278,.151],[1.021,.262,.136],[1.114,.093,.08]]
            for(let j=0;j<parts.length;j++){
               const [Y,A,B]=parts[j]
               for(let i=0;i<=n;i++){
                  const t=2*PI*i/n
                  p.push(A*sin(t),Y,B*cos(t))
                  uv.push(i/n,j/5)
                  if(i&&j){
                     const l=j*(n+1)+i
                     idx.push(l-n-2,l-n-1,l,l,l-1,l-n-2)
                  }
               }
            }
            g=mesh[shape]=new T.BufferGeometry()
            g.setAttribute('position',new T.Float32BufferAttribute(p,3))
            g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
            g.setIndex(idx);g.computeVertexNormals()
         }
         k.add(g,col,m.identity())
         for(let s of pair){
            if(!pose)continue
            R(.211*s,1.016,0,.301*s,.437,.043,pose?.084:.066,col,eco?5:8)
            B(s*.061,1.024,.137,.086,.266,.037,col,0,-.06,-s*.415)
            R(.302*s,.477,.051,.302*s,.365,.05,.046,0xdbcdb3,5)
         }
         if(pose){
            R(0,1.076,0,0,1.228,0,.073,pine,9)
            R(0,1.2,0,0,1.241,0,.087,0x9e8f75,9)
            for(let j=0;j<4;j++)B(.056,.863-j*.118,.147,.031,.031,.022,wood)
            const D=short?.34:0
            for(let s of pair){
               R(.107*s,D+.071,.0,.117*s,-.392,.012,.069,iron,8)
               boot(.117*s,-.478,.071,0,pine,true)
            }
         }else{
            B(0,1.151,0,.018,.096,.016,M.steel)
            B(.183,.793,.083,.032,.487,.036,col,0,0,.186)
         }
      })
   }
   function displayPods(){
      for(let [i,[x,z]] of display.entries()){
         G(x,high,z,i%2?PI:0,()=>{
            plane(M.shade,0,.006,0,4.631,2.497,0,-H)
            B(0,.123,0,2.652,.194,1.22,0x4b4842)
            B(0,.257,0,2.814,.077,1.297,F.metal)
            B(0,.308,0,2.764,.043,1.255,F.pale)
            for(let j=0;j<3;j++){
               jacket((j-1)*.816,.809,.087,.261*(j-1),fabric[(j+2*i)%8],true,(i+j)%2===0)
            }
            if(i%2===1)bag(.875,.347,.469,0x884528)
            const y=3.159
            for(let s of pair){
               B(0,y,s*.555,2.754,.077,.079,F.metal)
               B(0,4.872,s*.555,2.762,.056,.076,F.metal)
               B(s*1.37,y,0,.066,.073,1.151,F.metal)
               for(let t of pair)B(s*1.361,4.007,t*.551,.047,1.746,.061,F.metal)
               art('net',s*1.363,4.02,0,1.083,1.632,s*H,0,0,F.net)
            }
            art('net',0,4.015,-.552,2.752,1.617,0,0,0,F.net)
            R(-1.152,4.592,.056,1.152,4.592,.056,.026,bright,5)
            for(let j=0;j<5;j++)jacket((j-2)*.404,3.401,0,H-.297,fabric[(j+3+i)%8],false,!!(j%2))
         })
      }
      for(let s of pair)G(s*31.436,high,-7.231,s*H,()=>{
         for(let t of pair){
            B(t*3.837,.152,0,4.559,.272,1.371,0x393633)
            B(t*3.836,.311,0,4.569,.064,1.422,F.pale)
            for(let i=0;i<4;i++)jacket(t*(2.243+i*1.061),.842,.221,.106*s*t,
               [0x226f90,0xd2a523,0x35654c,0x8b3c2f][(i+(s>0?0:2))%4],true)
         }
      })
      for(let [x,z,a] of [[-25.919,-6.208,.238],[-25.464,-6.619,-.546],[-19.862,-11.397,.465],[17.961,-6.385,.193],
          [21.719,-9.453,2.402],[25.815,-5.397,.34],[12.138,-12.86,PI]])actor(x,z,a,'browse',0,high)
   }
   function glassCylinder(){
      G(20.751,high,-3.693,0,()=>{
         const r=2.084
         R(0,.014,0,0,.159,0,r,iron,26)
         R(0,.161,0,0,.209,0,r-.068,F.pale,26)
         R(0,4.624,0,0,4.82,0,r,pine,26)
         R(0,4.51,0,0,4.625,0,r-.139,F.metal,26)
         for(let i=0;i<20;i++){
            const a=i*PI/10,x=r*sin(a),z=r*cos(a)
            G(x,0,z,a,()=>{
               if(i%5===0)B(-.322,2.429,.003,.087,4.792,.089,bright)
               plane(M.pane,0,2.345,0,.671,4.358)
               B(.321,2.414,0,.024,4.569,.031,F.metal)
               if(i<8||i>12){
                  B(.012,1.329,-.324,.594,.842,.053,0x51483f)
                  B(.009,.952,-.496,.601,.069,.416,F.pale)
                  B(.011,1.716,-.511,.598,.047,.414,F.metal)
                  if(i%2)bag(.01,.991,-.511,fabric[(i*3)%8])
               }
            })
         }
      })
   }
   function lowerSalons(){
      for(let s of pair){
         G(s*20.412,low,-5.299,0,()=>{
            B(0,.331,0,8.761,.63,1.411,0x716253)
            B(0,.741,0,8.832,.181,1.585,0xb9996e)
            for(let i=0;i<9;i++){
               const x=(i-4)*.922
               bag(x,.834,.167,fabric[(i+1)%8])
               for(let j=0;j<2;j++)boot(x+.17*j-.093,.84,-.328,PI-.211,fabric[(i+2)%8])
            }
         })
         G(s*20.496,low,-1.282,PI,()=>{
            B(0,1.622,0,12.138,3.192,.494,0x9a927d)
            for(let j=0;j<4;j++){
               const y=.353+j*.659
               B(0,y,.481,12.149,.039,.517,F.pale)
               B(0,y-.065,.625,12.10,.054,.082,M.cool)
               for(let i=0;i<(eco?7:12);i++){
                  const x=(i-(eco?3:5.5))*(eco?1.646:.987)
                  if(j===2)bag(x,y+.031,.482,fabric[(j+i)%8])
                  else boot(x,y+.026,.501,H-.192,fabric[(i*j+2+i)%8],!!(j%2))
               }
            }
         })
         for(let i=0;i<3;i++){
            const x=s*(15.79+i*4.87)
            B(x,-.423,-8.773,3.881,.069,.815,F.pale)
            B(x,-.469,-8.772,3.821,.036,.76,M.cool)
         }
      }
      for(let i=0;i<12;i++){
         const x=(i-5.5)*4.566
         B(x,-.418,-12.208,4.12,.112,.892,F.pale)
         B(x,-.495,-12.209,4.004,.072,.78,M.cool)
         B(x,-2.317,-13.984,4.31,3.159,.343,i%2?0x9faba2:0x827972)
         art('paper',x,-2.164,-13.791,3.807,1.747)
         B(x,-3.261,-13.932,4.062,.208,.582,F.pale)
      }
      for(let [x,z] of [[-18.86,-6.522],[20.243,-6.812],[18.397,-8.29],[-10.319,-12.871]])actor(x,z,.237,'view',0,low)
   }

   function salon(){
      G(0,upper,-21.724,0,()=>{
         const milk=F.pale,clay=F.linen,lime=F.cream,cedar=0x82624b
         const curtain=0xc8b7a4
         B(0,-.175,.031,64.688,.302,13.734,clay)
         floorPanel(0,-.005,.021,64.709,13.766)
         B(.021,4.246,.014,64.712,.213,13.712,milk)
         B(0,1.967,-6.313,64.672,4.364,.631,clay)
         B(.017,2.062,6.189,64.612,4.248,.536,lime)
         for(let x of [-15.462,0,15.462])for(let s of pair){
            const Z=x===0?1.779:2.081
            const mid=(Z+6.557)*.5
            B(x,1.974,s*mid,.46,4.198,6.554-Z,clay)
            B(x,3.776,0,.483,.726,4.232,lime)
            B(x,3.406,s*.921,.528,.057,2.408,cedar)
            for(let j=0;j<9;j++){
               const z=s*(Z-.192+j*.073)
               R(x,.015,z,x,3.376,z,.247+.042*sin(j*3.1),j%2?curtain:lime,8)
            }
            for(let t of pair){
               const X=x+t*.311
               B(X,1.848,s*4.188,.236,2.726,2.717,milk)
               for(let i=0;i<4;i++){
                  const y=.619+i*.637
                  B(X+t*.214,y,s*4.146,.378,.055,2.686,cedar)
                  if(i%2===1)for(let j=0;j<3;j++)G(X+t*.227,y+.043,s*4.146+(j-1)*.798,t*H,()=>{
                     bag(0,0,0,fabric[(j+i)%8],.816)
                  })
               }
            }
         }
         for(let i=0;i<4;i++){
            const x=(i-1.5)*14.986
            R(x,.036,0,x,4.147,0,.166,milk,10)
            turned('pillar-foot',[[.296,0],[.296,.113],[.243,.186],[.242,.283],[.176,.419]],x,.001,0,0xb8ab99,12)
            for(let y of [1.331,1.395,3.681,3.733])R(x,y,0,x,y+.047,0,.193,lime,9)
            B(x,4.021,0,.489,.262,.497,curtain)
            for(let s of pair){
               const z=s*5.187
               B(x,1.414,z+s*.467,11.313,2.763,.266,F.cream)
               R(x-5.486,2.261,z,x+5.486,2.261,z,.028,wood,7)
               B(x,2.589,z,10.989,.07,.696,0xb59c83)
               B(x,2.536,z-s*.283,10.849,.039,.063,M.spark)
               for(let t of pair)R(x+t*5.293,0,z,x+t*5.293,2.591,z,.031,wood,6)
               const n=eco?9:15
               for(let j=0;j<n;j++){
                  const X=x+((j+.5)/n-.5)*10.693
                  jacket(X,1.06,z,H+s*.34,[0x4b4234,0x544535,0x394151,0x91816a,0x644b3c,0xd4c8b9,0x35302c,0xb8a98f][(floor(j/3)+i*2)%8],false,j%3===1)
               }
            }
            for(let n=0;n<4;n++)for(let j=0;j<4;j++){
               const X=x+(j-1.5)*3.462,z=(n-1.5)*2.85
               R(X,4.117,z,X,4.157,z,.088,wood,7)
               R(X,4.082,z,X,4.125,z,.074,M.spark,7)
               if(!eco&&j%2===0)plane(M.halo,X,4.069,z,.27,.285)
            }
         }
         for(let s of pair){
            G(s*22.612,0,2.646,PI,()=>{
               art('woven',0,.003,0,5.784,3.708,0,-H)
               B(.026,.275,-.809,3.673,.406,1.147,F.leather)
               B(.029,.662,-1.271,3.61,.788,.276,F.leather)
               for(let i=0;i<3;i++)B((i-1)*1.064,.503,-.724,1.046,.247,.871,F.linen)
               for(let t of pair){
                  B(t*1.796,.574,-.832,.201,.517,1.135,0x766250)
                  B(t*.871,.251,.49,.122,.431,.568,wood)
               }
               B(0,.469,.53,2.397,.076,.769,cedar)
               for(let j=0;j<4;j++)B(.622,.547+j*.047,.534,.426,.046,.322,fabric[2+j],j*.057)
               turned('urn',[[.11,0],[.172,.094],[.138,.226],[.081,.293],[.087,.344]],-.582,.503,.518,0x817361,11)
               for(let j=0;j<7;j++){
                  const x=-.582+.319*sin(j*2.411),z=.519+.284*cos(j*2.411)
                  R(-.58,.821,.517,x,1.048+.26*sin(j),z,.009,0x67633d,5)
                  oval(x,1.063+.261*sin(j),z,.116,.094,.094,0xe4dcd1)
               }
            })
            for(let [x,z,r] of [[7.518,-2.646,1.211],[23.113,-2.389,1.097]]){
               R(s*x,.002,z,s*x,.826,z,.352,cedar,11)
               R(s*x,.817,z,s*x,.913,z,r,0x614f3d,20)
               for(let j=0;j<6;j++){
                  const a=j*PI/3
                  if(j%2)G(s*x+.68*sin(a),.921,z+.68*cos(a),a,()=>bag(0,0,0,fabric[(j+3)%8],.868))
                  else for(let i=0;i<3;i++)B(s*x+.687*sin(a),.961+i*.064,z+.687*cos(a),.415,.061,.327,fabric[(i+j)%8],a)
               }
               turned('vase',[[.173,0],[.217,.278],[.123,.449],[.092,.582]],s*x,.904,z,0x6a5a4e,12)
            }
            for(let t of pair){
               const x=s*31.228
               B(x,.198,t*3.664,1.108,.368,4.513,cedar)
               for(let i=0;i<4;i++)jacket(x,.872,t*(2.099+i*1.061),s*1.284,fabric[(i+(s<0?3:0))%8],true,!!(i%2))
            }
         }
         for(let [x,z,a] of [[13.546,3.841,.34],[-24.731,-4.134,2.853],[-21.316,-3.682,-.611],[19.17,2.726,1.694],
            [11.387,-3.962,PI],[8.217,-.807,2.916],[-7.651,3.785,.316],[3.827,2.935,-.353]])actor(x,z,a,'browse')
      })
   }
   body()
   if(!near){
      princeBase()
      for(let s of pair){corner(s);frontage(s);endFace(s)}
      for(let i=0;i<5;i++)longRow(i)
      sillRun(w,5);roof()
      return
   }
   phases(k,princeBase,function returnLights(){corner(-1);corner(1)},
      function broadDoors(){frontage(1)},function mercerDoors(){frontage(-1)},
      function broadArches(){endFace(1)},function mercerArches(){endFace(-1)},
      function princeArches(){longRow(0);longRow(1)},function princeSashes(){longRow(2);longRow(3);longRow(4)},
      function princeCrown(){sillRun(w,5);cornice(w)},roof,
      envelope,waved,function eastTreads(){staircase(1)},function westTreads(){staircase(-1)},
      treads,displayPods,glassCylinder,lowerSalons,salon)
}

// Broadway, Prince and Mercer, in the straightened frame of this block.
// Alternate levels stay linked through the wave, both bands of treads and
// the north undercroft, without moving the uncut pavement outside.
{
   const low=-4.228,high=.088,upper=.962,N=26,rise=(high-low)/N
   const left=-14.753,right=13.625,run=10.227
   const bend=left+run,toe=right-run
   const stage=(u)=>low+(high-low)*(.5+.5*cos(PI*(u-left)/run))
   const aisles=[-7.232,-21.724]
   const display=[[-26.089,-4.667],[-20.759,-9.988],[17.942,-5.061],[23.317,-10.694],[27.955,-3.434]]
   const columns=[-28.991,-23.391,-17.791,-12.191,-6.591,-.991,4.609,10.209,15.809,21.409,27.009]
   function walk(u,v,eye){
      if(abs(u)>33.011||v>-.16||v< -28.884)return
      if(v< -14.472)return abs(u)>32.698?undefined:upper
      if(abs(u)>32.661)return abs(v-aisles[0])<1.019?0:undefined
      const below=eye<-.614
      if(v< -10.746||u<left||u>right)return below?low:high
      if(u<=bend&&v> -7.976)return stage(u)
      if(u>bend&&u<toe)return low
      const broad=u>=toe&&v> -7.976
      const t=(u<=bend?u-left:right-u)/run
      const step=min(N,broad?2*floor(t*N*.5)+2:floor(t*N)+1)
      return high-step*rise
   }
   function valid(u,v,eye){
      if(abs(u)>32.716||v>-.037||v< -29.023)return
      if(v> -1.079||v< -27.641||v< -13.843&&v> -15.569)return false
      if(abs(u)>30.47)return abs(v-aisles[0])<.794&&eye>-.614||abs(v-aisles[1])<.798
      if(v< -14.472){
         // Second space, at the higher grade of the back half of this lot.
         if(abs(u)>29.568)return v> -25.923&&v< -17.431
         if(abs(abs(u)-15.462)<.514&&abs(v-aisles[1])>2.124)return false
         if(abs(u)<.558&&abs(v-aisles[1])>1.838)return false
         if(abs(v+21.724)<.531&&abs(u%14.986)>7.006&&abs(u%14.986)<8.147)return false
         if(v< -26.467||v> -16.78)return false
         if(v> -20.224&&abs(abs(u)-22.612)<2.754&&v< -17.43)return false
         if(abs(abs(u)-7.518)<1.639&&abs(v+24.37)<1.616)return false
         if(abs(abs(u)-23.113)<1.659&&abs(v+24.113)<1.358)return false
         return true
      }
      const y=walk(u,v,eye),below=y<low+.121
      const onRun=v>=-10.746&&u>=left&&u<=right&&(u<=bend||u>=toe)
      if(below&&abs(u)>27.267)return false
      if(v< -10.486&&v> -11.043&&u>left-.21&&u<right+.21&&!below)return false
      // A ziggurat of shoe plinths takes the broad half of the stair.
      if(v> -7.964&&u>toe+.186&&u<right-.171)return false
      if(abs(v+7.996)<.281&&(u>left+.253&&u<bend-.248||u>toe+.26&&u<right-.264))return false
      if(abs(v+7.751)<.464&&columns.some(x=>abs(u-x)<.469))return false
      if(below&&!onRun){
         if(v> -1.237||v< -13.534)return false
         if(abs(u)>15.491&&abs(u)<24.988&&abs(v+5.327)<1.116)return false
         if(v> -10.719&&u>left-.317&&u<bend-.211)return false
         if(v> -10.719&&u<right+.317&&u>toe+.215)return false
         if(abs(u+.354)<1.413&&v> -1.765)return false
         return true
      }
      if(y>high-.194){
         if(hypot(u-20.751,v+3.693)<2.48)return false
         for(let [x,z] of display)if(abs(u-x)<1.677&&abs(v-z)<.951)return false
         if(abs(u)<29.427&&v< -13.161)return false
         if(abs(u)>16&&v> -2.085)return false
      }
      return true
   }
   register({name:'sohoPrada',bin:'1080019',x:115.25,z:-323.974,a:0,w:65.09,d:29,h:38.164,num:575,
      entry:0,door:2.06,label:['Prada Epicenter','575 Broadway · SoHo'],whole:true,valid,walk,
      wave:{high,low,upper,N,rise,left,right,run,bend,toe,stage,aisles,display,columns},build:princeRibbon})
   pavingVoids.push([83.041,-352.702,147.458,-324.39])
}

// Shared cut-and-sewn uppers, segmented rubber soles and lit display
// cases. The two Broadway athletics shops are separate historical moments.
function athletics(k){
   const {T,box:B,rod:R,group:G}=k
   const {plane,m,v,e,mesh,actor,oval}=tools(k)
   const M=glazing(k)
   function materials(){
      const r=k.rng(5292016),rect={}
      const t=k.tex(1024,1024,c=>{
         const box=(x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(x,y,w,h)}
         const circle=(x,y,s,q)=>{c.fillStyle=q;c.beginPath();c.arc(x,y,s,0,2*PI);c.fill()}
         const segment=(x,y,X,Y,r,q)=>{
            c.strokeStyle=q;c.lineWidth=r;c.lineCap='round';c.beginPath()
            c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
         }
         const heading=(s,x,y,w,n,col)=>{
            c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
            c.font='italic 900 '+n+'px Arial';c.fillText(s,x,y,w)
         }
         const area=(name,x,y,w,h,bg,f)=>{
            rect[name]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
            c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
            box(0,0,w,h,bg);f(w,h);c.restore()
         }
         function mark(x,y,w,h,q){
            c.save();c.translate(x,y);c.scale(w/480,h/125)
            c.fillStyle=q;c.beginPath();c.moveTo(64,0)
            c.bezierCurveTo(-28,105,12,135,92,119)
            c.lineTo(479,0);c.lineTo(104,73)
            c.bezierCurveTo(36,86,30,51,64,0);c.fill();c.restore()
         }
         area('check',0,0,512,223,'#1c1d20',()=>mark(89,63,331,95,'#fcfbf4'))
         area('red',512,0,512,223,'#cc2e1f',()=>mark(76,60,361,108,'#fff'))
         area('city',0,223,512,193,'#1d2126',()=>{
            heading('N I K E    S O H O',256,68,438,61,'#f8ebd8')
            heading('NEW YORK CITY',254,133,406,35,'#f36735')
         })
         area('case',512,223,512,193,'#e5e3dd',()=>{
            mark(40,26,129,39,'#211e1d')
            heading('A I R',378,52,187,60,'#201b19')
            for(let i=0;i<9;i++)box(43,86+i*10,220+r()*197,3.732,'#4d4c4c')
         })
         area('map',0,416,512,608,'#b4ac9f',()=>{
            c.save();c.translate(258,252);c.rotate(-.445)
            for(let j=-6;j<=6;j++)for(let i=-15;i<=15;i++){
               const x=j*42,y=i*21
               box(x+3,y+2,35,16,['#cbc4b6','#353b41','#dcc6ad','#665f5a','#e0c298','#ecd9be'][floor(r()*6)])
               box(x+4,y+3,13,14,'#e8e8e68f')
            }
            for(let i=0;i<6;i++){
               const col=i%2?'#e85a31':'#372920',w=i%2?5:3
               let x=r()*362-192,y=309
               for(let j=0;j<11;j++){
                  const X=x+(r()-.5)*33,Y=y-r()*115
                  segment(x,y,X,Y,w,col);circle(x,y,5.31,col);x=X;y=Y
               }
            }
            c.restore()
            box(0,472,512,136,'#232626db')
            heading('NEW YORK',243,521,368,73,'#eee8e5')
            heading('RUNNING',251,576,366,32,'#f5b678')
         })
         for(let i=0;i<2;i++)area('sprint'+i,512+i*256,416,256,402,i?'#ad4e27':'#24465c',()=>{
            for(let j=0;j<97;j++){
               const x=r()*256,y=r()*401
               segment(x,y,x-130,y+57,1+r()*6,j%2?'#eddcc326':'#4a353129')
            }
            const col='#171811',light=i?'#ebaf82':'#dadedd'
            circle(174,102,19,col)
            segment(159,127,103,203,29,col)
            segment(155,135,103,131,13,col)
            segment(103,131,58,161,10,col)
            segment(153,135,178,178,13,light)
            segment(178,178,214,158,10,light)
            segment(108,203,172,207,23,col)
            segment(172,207,147,273,16,col)
            segment(106,202,79,241,22,col)
            segment(79,241,32,226,14,col)
            segment(148,273,171,287,9,'#f4efdf')
            segment(28,226,17,239,8,'#f4efdf')
            heading(i?'FLIGHT':'RUN',131,343,201,58,'#f4eee5')
            mark(19,27,129,33,'#fbf8ee')
         })
         area('ball',512,818,512,206,'#161b22',(w,h)=>{
            const g=c.createLinearGradient(0,0,512,182)
            g.addColorStop(0,'#234352');g.addColorStop(.58,'#3285a7');g.addColorStop(1,'#224456')
            box(0,0,w,h,g)
            for(let j=0;j<132;j++)circle(r()*w,r()*h,.3+r()*2.127,'#cae0e445')
            circle(256,103,101,'#d4e4e7');circle(256,103,97,'#223138')
            heading('NYC',256,84,123,47,'#ddd');mark(192,117,123,34,'#f6efdb')
         })
      })
      const cloud=k.tex(512,256,c=>{
         const grad=c.createLinearGradient(0,0,0,256)
         for(let [a,col] of [[0,'#2884b6'],[.315,'#2e92c4'],[.676,'#81cfeb'],[.873,'#dfa9ab'],[1,'#faf0db']])grad.addColorStop(a,col)
         c.fillStyle=grad;c.fillRect(0,0,512,256)
         for(let j=0;j<49;j++){
            const x=r()*512,y=25+r()*224,w=19+r()*112
            for(let i=0;i<12;i++){
               c.fillStyle=i%3?'#faece224':'#f5f1f34b';c.beginPath()
               c.ellipse(x+w*(r()-.49),y+r()*16,w*(.118+r()*.55),r()*6.9,-.148,0,PI*2);c.fill()
            }
         }
         for(let y=0;y<256;y+=3){c.fillStyle='#16344a25';c.fillRect(0,y,512,.83)}
      })
      cloud.wrapS=T.RepeatWrapping
      const sky=new T.MeshBasicMaterial({map:cloud,toneMapped:false})
      sky.onBeforeCompile=s=>{
         s.uniforms.shopHour=k.time
         s.fragmentShader='uniform float shopHour;\n'+s.fragmentShader.replace('#include <map_fragment>',
           'diffuseColor*=texture2D(map,vMapUv+vec2(shopHour*.0027,0.));')
      }
      const signs=new T.MeshBasicMaterial({map:t,toneMapped:false})
      const silver=new T.MeshStandardMaterial({color:0xc1c6c4,metalness:.676,roughness:.238,emissive:0x424849})
      // A low-contrast bounce from the ceiling strip in brushed metal.
      // A reflected street atlas on a horizontal floor shifts violently
      // between adjacent camera samples at grazing angles.
      const brushed=new T.MeshStandardMaterial({map:cloud,color:0x6a7882,metalness:.312,roughness:.423,emissiveMap:cloud,emissive:0x52626c})
      const light=new T.MeshStandardMaterial({color:0xd1d0cb,emissive:0x727574,roughness:.641})
      const concrete=new T.MeshStandardMaterial({color:0xabaaab,emissive:0x55595a,roughness:.346})
      return {rect,signs,silver,light,concrete,sky,brushed}
   }
   const D=k.shared.athleticDisplay??=materials()
   const art=(id,x,y,z,w,h,a=0,b=0,c=0)=>plane(D.signs,x,y,z,w,h,a,b,c,D.rect[id])
   const shoes=[0xeee8dc,0x37302d,0xb73523,0x2d4354,0xf5622a,0xdbd3b9,0x3a4241,0x51746f,0xe8d7ac]
   function trainer(x,y,z,a,index=0,scale=1,detail=false){
      const tag=detail?'runner':'upper'
      let g=mesh[tag]
      if(!g){
         const p=[],u=[],idx=[],n=detail?8:5
         const parts=[[-.135,.036,.079],[-.105,.054,.097],[-.046,.049,.108],[.052,.062,.056],[.119,.053,.031],[.151,.022,.018]]
         for(let j=0;j<parts.length;j++){
            const [Z,W,Y]=parts[j]
            for(let i=0;i<=n;i++){
               const t=i*PI/n
               p.push(W*cos(t),.025+Y*(sin(t)**.427),Z)
               u.push(i/n,j*.2)
               if(i&&j){
                  const l=j*(n+1)+i
                  idx.push(l-n-2,l-n-1,l,l,l-1,l-n-2)
               }
            }
         }
         g=mesh[tag]=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
         g.setIndex(idx);g.computeVertexNormals()
      }
      const col=shoes[index%9]
      k.add(g,col,m.makeRotationY(a).scale(v.set(scale,scale,scale)).setPosition(x,y,z))
      B(x,y+.016*scale,z,.106*scale,.033*scale,.278*scale,index%4?0xe2ded5:0xb4aea3,a)
      if(detail)G(x,y,z,a,()=>{
         for(let j=0;j<4;j++)B(0,(.124-j*.011)*scale,(-.023+j*.021)*scale,.088*scale,.011*scale,.009*scale,0xeae6db,0,.146,.071*j)
         for(let s of pair){
            B(s*.051*scale,.058*scale,-.031*scale,.012*scale,.016*scale,.148*scale,index%2?0xd3cab8:0x363531,0,.267)
            B(s*.052*scale,.066*scale,.026*scale,.013*scale,.019*scale,.063*scale,index%2?0xd3cab8:0x363531,0,-.498)
         }
         B(0,.107*scale,-.084*scale,.065*scale,.013*scale,.059*scale,0x282727)
      })
   }
   function athlete(x,y,z,a,i=0){
      // Generic running poses, each supported on a sole at deck height.
      G(x,y,z,a,()=>{
         const s=i%2?1:-1,p=0x4d4b46,q=i%3?0x373b3e:0x876750
         const col=[0x262a2b,0xe4e1d6,0x9f3125,0x22282b][i%4]
         R(0,.871,0,s*.019,1.419,.14,.162,col,9)
         oval(.028*s,1.389,.114,.232,.113,.156,col)
         oval(s*.019,1.624,.206,.102,.142,.121,p)
         R(.023*s,1.465,.141,s*.019,1.584,.189,.063,p,7)
         for(let f of pair){
            const F=f*s,elbow=F>0?.377:-.057
            R(.194*f,1.401,.126,.251*f,1.176,elbow,.064,col,7)
            R(.251*f,1.176,elbow,.236*f,1.318+F*.058,elbow+.194,.05,q,7)
            oval(.232*f,1.311+F*.063,elbow+.218,.051,.056,.063,p)
            R(.094*f,.911,0,.136*f,F>0?.541:.619,F>0?.011:.319,.093,0x282625,7)
            const z=F>0?-.177:.032,y=F>0?.077:.371
            R(.136*f,F>0?.541:.619,F>0?.011:.319,.151*f,y,z,.068,0x222327,7)
            trainer(.151*f,y-.075,z,.077*f,i+4,1.05,true)
         }
      })
   }
   return {D,M,art,trainer,athlete,plane,actor,oval,mesh,m}
}

function springTiles(k){
   if(k.shared.springTiles)return k.shared.springTiles
   const {T}=k,r=k.rng(529)
   const historic=k.tex(512,512,c=>{
      c.fillStyle='#b49571';c.fillRect(0,0,512,512)
      for(let j=0;j<4;j++)for(let i=0;i<4;i++){
         c.save();c.translate(i*128,j*128)
         c.fillStyle=['#cab391','#b89e7e','#d5be9c','#c7ac82'][(j+i*3)%4];c.fillRect(1,1,126,126)
         c.fillStyle='#fff1d5';c.fillRect(3,4,122,1.98)
         c.translate(64,64)
         for(let i=0;i<4;i++){
            c.rotate(H)
            for(let j of [0,1,2]){
               c.save();c.rotate((j-1)*.41)
               c.fillStyle='#776048';c.beginPath()
               c.ellipse(2,-36,9.141,28,.156,0,2*PI);c.fill()
               c.fillStyle='#efddbe';c.beginPath();c.ellipse(-1,-34,7.4,25.3,.175,0,2*PI);c.fill()
               c.fillStyle='#c09f70';c.beginPath();c.ellipse(-2,-36,2.8,21.1,.238,0,2*PI);c.fill()
               c.restore()
            }
         }
         c.restore()
      }
      for(let i=0;i<2640;i++){
         c.fillStyle=i%2?'#53392729':'#ffedcd45';c.fillRect(r()*512,r()*512,1.694,1.546)
      }
   })
   const bond=k.tex(256,512,c=>{
      for(let i=0;i<6;i++){
         const y=i*512/6
         c.fillStyle=['#b19371','#c9ae8b','#c9b18d','#ba9e7b'][i%4]
         c.fillRect(0,y,256,86)
         c.fillStyle='#52453d';c.fillRect(0,y,256,2.326)
         for(let j=0;j<5;j++){
            c.fillStyle='#ffe7c4';c.fillRect(0,y+4+j*16.5,256,1.174)
            c.fillStyle='#7a5c42';c.fillRect(0,y+6+j*16.5,256,1.053)
         }
      }
      for(let j=0;j<768;j++){
         c.fillStyle=j%2?'#866d4d45':'#fff1d345';c.fillRect(256*r(),512*r(),3.137,1.774)
      }
   })
   const grid=k.tex(256,256,c=>{
      c.clearRect(0,0,256,256)
      for(let j=0;j<32;j++)for(let i=0;i<27;i++){
         const x=i*9.483,y=j*8,weight=abs(sin(i*.74+j*.931)*cos(i*.253-j*.774))
         if(weight<.226)continue
         c.fillStyle=weight>.637?'#f0eee7':'#b7b5ae';c.fillRect(x,y,3.6+weight*5.1,7.714)
      }
   })
   for(let t of [grid,historic,bond])t.wrapS=t.wrapT=T.RepeatWrapping
   const tile=(map,scale)=>new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:scale,roughness:.457,metalness:.129})
   const frit=new T.MeshStandardMaterial({map:grid,roughness:.48,alphaTest:.412,side:T.DoubleSide})
   return k.shared.springTiles={floral:tile(historic,.022),strips:tile(bond,.011),frit}
}
function nikeFlagship(k,q,lod){
   const {T,box:B,group:G,rod:R,plane:P}=k
   const {w,d}=q,near=!lod,eco=k.eco,clad=0xc4ad8b,steel=0x515453
   const haze=k.finish('glass'),pane=k.finish('shopglass'),trim=k.finish('zinc')
   const hot=0xd54c24,shadow=0x625245,bright=0xbca58b,top=26.522,head=5.254,floorHeight=4.122
   if(lod===2){
      B(0,13.129,-6.41,48.254,26.637,12.584,clad)
      B(-15.115,13.224,-17.131,17.918,26.297,8.837,clad)
      for(let j=0;j<5;j++){
         const y=7.29+j*floorHeight
         B(0,y,-.088,47.913,2.982,.138,0x595751)
         B(24.101,y,-6.443,.154,2.972,12.279,0x53544e)
      }
      B(.494,26.339,-5.857,w+1.113,.385,13.761,iron)
      return
   }
   const back=k.finish('buffbrick')
   const C=near&&springTiles(k),A=near&&athletics(k)
   const {art,D,M,trainer,athlete,actor,plane,mesh,m,oval}=A||{}
   const east=f=>G(24.107,0,-6.35,H,f)
   function main(){
      B(-24.049,12.927,-10.813,.133,26.875,21.297,back)
      B(-15.078,13.091,-21.359,17.971,26.646,.19,back)
      B(-6.117,13.124,-17.045,.196,26.746,8.573,back)
      B(8.898,12.912,-12.576,30.317,26.858,.162,back)
      if(!near){
         B(-.362,12.926,-6.527,47.334,26.534,11.95,shadow)
         B(-15.089,13.156,-16.863,17.773,25.921,8.922,steel)
      }else {
         B(-1.484,18.294,-7.446,44.973,15.729,9.988,0x6a5b47)
         B(-15.08,18.007,-16.871,17.839,16.793,8.952,0x7c6f60)
      }
      B(.027,25.919,-6.359,48.013,1.095,12.335,clad)
      B(.497,26.431,-5.918,49.266,.173,13.59,iron)
      B(.51,26.558,-5.931,49.411,.098,13.644,steel)
      B(-15.134,26.311,-17.078,18.011,.294,8.858,steel)
      B(-10.084,27.959,-8.319,23.118,3.019,7.009,0x9e9486)
      B(-10.073,29.612,-8.332,23.353,.316,7.121,0x626363)
      for(let j=0;j<5;j++){
         const x=-18.172+j*3.881
         B(x,30.337,-8.193,3.114,1.119,3.719,0x7d807b)
         if(!near)continue
         B(x,30.997,-8.211,3.183,.217,3.841,0x989996)
         for(let t of pair)R(x+.715*t,31.147,-8.182,x+.715*t,31.218,-8.182,.61,steel,12)
         for(let i=0;i<5;i++)B(x,30.008+i*.166,-6.298,2.856,.056,.11,iron)
      }
      if(!near)return
      for(let j=0;j<41;j++){
         const x=(j-20)*1.182
         B(x,26.309,.396,.138,.095,1.039,steel)
         B(x,26.242,.726,.183,.052,.24,M.cool)
      }
      for(let j=0;j<11;j++)B(24.471,26.317,-.328-j*1.135,1.028,.079,.114,steel)
   }
   function cast(x,y,Z,width,H0,twist){
      // The ceramic strips turn edge on toward Broadway. Keep their rib
      // depth as the front-facing portion narrows into the curtain wall.
      const dw=(.123+.681*(1-twist))*width
      const cut=twist*1.189
      if(!near){
         B(x,y,Z,dw,H0,.268,clad)
         return
      }
      B(x,y,Z-.128,.127,H0,.304,steel)
      G(x,y,Z,cut,()=>{
         const W=max(dw,.173)
         B(0,.001,-.028,W,H0,.259,clad)
         plane(C.strips,0,.017,.109,W-.006,H0-.047,0,0,0,[0,1.332,1,0])
         if(twist>.22)plane(C.strips,-W*.5-.004,-.016,-.016,.228,H0-.144,-H,0,0,[0,1.321,.5,0])
         for(let s of pair)B(s*(W*.5-.018),.011,.122,.023,H0-.008,.045,0xd7c3a0)
         for(let side of pair)plane(C.floral,.002,side*(H0*.5-.183),.132,W-.042,.326,0,0,0,[0,.256,.252*max(1,W/.412),0])
      })
   }
   function row(L,n,i,spring){
      const gap=L/n,base=head+i*floorHeight,y=base+floorHeight*.5
      B(.007,base,-.043,L+.098,.517,.611,clad)
      B(.018,base+.264,.104,L+.144,.096,.534,steel)
      B(0,base-.195,.153,L+.117,.118,.463,0xa6947d)
      for(let j=0;j<=n;j++){
         const t=spring?j/n:1-j/n*.168,x=(j-n*.5)*gap+(j===0?.142:j===n?-.132:0)
         cast(x,y,.073,1,3.48,t*t*(3-2*t))
      }
      for(let j=0;j<n;j++){
         const t=spring?(j+.5)/n:1-(j+.5)*.168/n
         const x=(j+.5-n*.5)*gap,W=gap-.124
         if(!near){
            P(x,y,-.086,W,3.678,haze)
            continue
         }
         const live=i===0||t>.731
         P(x,y,-.213,W+.083,3.699,live?pane:haze)
         B(x,y-.015,-.173,.052,3.692,.093,iron)
         B(x,y+1.049,-.144,W,.067,.107,steel)
         const ratio=1-.872*t,lower=.213+.583*ratio
         plane(C.frit,x,base+.418,.009,W,.38,0,0,0,[0,.258,1.411,0])
         plane(C.frit,x,base+3.653,-.072,W,.528,0,0,0,[.17,.261,1.737,0])
         G(x,base+.174,.184,0,()=>{
            B(0,0,.046,gap-.085,.361,.255,clad,0,-.286)
            plane(C.floral,0,.029,.238,gap-.077,.314,0,-.286,0,[0,.247,gap/.994,0])
            if(t<.719){
               B(0,lower-.023,.02,W-.191,.142,.288,clad)
               plane(C.floral,0,lower+.002,.172,W-.231,.174,0,0,0,[0,.187,1.073,0])
            }
         })
         for(let s of pair){
            const X=x+s*(W*.5-.157)
            B(X,y,.123,.04,3.911,.088,bright)
            if(!eco&&t<.731)plane(C.floral,X-s*.066,y,.217,.113,3.583,0,0,0,[0,2.392,.217,0])
         }
         if(!eco&&live&&i>0){
            B(x,y-1.161,-1.392,W-.347,.098,.769,0x5e5044)
            for(let a=0;a<4;a++)B(x+(a-1.5)*.461,y-.895,-1.444,.386,.474,.124,[0xae6e47,0x74654f,0xa79d93,0x645345][a])
         }
      }
   }
   function sweep(){
      for(let i=0;i<5;i++){
         const y=head+i*floorHeight
         B(-.041,y-.137,-6.455,48.017,.21,11.971,steel)
         B(-15.106,y-.123,-16.938,17.924,.197,8.828,0x756d5f)
         if(!near)continue
         B(-.046,y+.008,-6.524,48.044,.074,11.917,D.light)
         B(23.791,y+3.803,-6.295,.047,.07,11.533,M.spark)
         for(let j=0;j<6;j++){
            const x=2.428+j*3.519
            B(x,y+3.814,-1.349,3.104,.072,.044,M.spark)
            B(x,y+1.795,-1.726,.144,3.566,.164,0x9d9386)
         }
         if(i>0)continue
         for(let j=0;j<7;j++){
            const x=-20.421+j*5.785
            B(x,y+.877,-2.233,3.146,1.327,.585,0x363633)
            art('city',x,y+1.096,-1.924,2.46,.884)
         }
      }
   }
   function shopfront(L,n,main){
      const D=L/n
      B(0,4.761,-.097,L,.523,.537,clad)
      B(0,4.406,.067,L,.193,.417,steel)
      if(!near){
         B(.008,2.124,-.161,L,.4+4,.195,0x454346)
         return
      }
      for(let j=0;j<=n;j++){
         const x=(j-n*.5)*D+(j===0?.163:j===n?-.162:0)
         B(x,2.068,.014,.331,4.722,.441,clad)
         B(x,2.316,.191,.247,4.201,.139,clad)
         plane(C.strips,x,2.318,.268,.236,4.177,0,0,0,[0,1.627,.536,0])
         B(x,.231,.061,.446,.467,.539,steel)
      }
      for(let j=0;j<n;j++){
         const X=(j+.5-n*.5)*D,entry=main&&j===1
         if(entry){
            B(X,3.761,.303,D-.092,1.169,1.076,ink)
            art('check',X,3.739,.856,2.913,1.133)
            for(let s of pair){
               B(X+s*(D*.5-.192),1.572,-.147,.128,3.172,.171,steel)
               B(X+s*1.692,1.592,-.186,.093,3.186,.147,steel)
               P(X+s*1.822,1.636,-.183,.264,3.078,pane)
               G(X+s*1.486,0,-.932,s*H,()=>{
                  plane(M.pane,0,1.579,.02,1.427,2.842)
                  B(0,.147,.061,1.487,.182,.119,steel)
                  B(0,3.054,.057,1.49,.147,.135,steel)
                  for(let t of pair)B(t*.744,1.593,.067,.054,3.104,.098,iron)
                  R(.469,.793,.151,.469,1.784,.151,.031,A.D.silver,7)
               })
            }
            B(X,.031,-.174,3.232,.054,.241,steel)
            B(X,.029,-1.162,3.089,.018,1.661,iron)
         }else{
            const count=main?2:3
            for(let m=0;m<count;m++){
               const u=X+D*((m+.5)/count-.5)
               P(u,2.213,-.128,D/count-.041,4.217,pane)
               B(u,3.899,-.076,D/count,.059,.073,steel)
               if(m)B(u-D/count*.5,2.214,-.097,.059,4.259,.156,steel)
            }
            B(X,.092,-.018,D-.178,.208,.224,steel)
         }
      }
   }

   function hall(){
      B(.013,-.127,-6.429,47.997,.24,12.004,0x393c39)
      P(.012,.016,-6.324,48.017,12.448,D.concrete,0,-H)
      P(-15.124,.016,-16.868,17.611,8.625,D.concrete,0,-H)
      for(let j=0;j<12;j++)B((j-5.5)*3.922,.017,-6.367,.013,.004,12.244,0x69675e)
      for(let j=0;j<4;j++)B(.012,.019,-1.866-j*2.887,47.843,.005,.012,0x696966)
      B(-23.82,2.134,-10.608,.217,5.461,21.065,0x302c2d)
      B(8.993,2.134,-12.251,29.959,5.43,.279,0x282628)
      B(-6.263,2.136,-16.739,.266,5.381,8.991,0x353533)
      B(-15.044,2.148,-21.072,17.183,5.367,.186,0x222222)
      B(-15.16,4.893,-16.826,17.379,.103,8.586,0x353535)
      B(.124,4.921,-6.373,47.987,.105,12.117,0x3c3632)
      for(let j=0;j<11;j++){
         const x=(j-5)*4.066
         for(let z of [-1.313,-10.424]){
            B(x,4.689,z,3.119,.071,.088,M.cool)
            B(x,4.822,z,3.772,.173,.112,iron)
            for(let s of pair)R(x+s*1.249,4.376,z,x+s*1.249,4.661,z,.074,0x1d1d1e,6)
         }
         if(j%2===0)for(let z of [-10.083,-1.094]){
            B(x,2.433,z,.314,4.839,.339,steel)
            plane(M.shade,x,.032,z,1.214,1.166,0,-H)
            B(x,.23,z,.383,.428,.392,0x34302a)
            B(x,4.418,z,.482,.371,.47,0x242525)
         }
      }
      for(let i=0;i<50;i++){
         const z=-1.165-i*.194
         B(1.031,4.831,z,45.153,.102,.133,i%2?0x75513c:0x6d513a)
      }
      // The mirrored launch runway and overhead animated sky are
      // separate layers so their edges stay readable as the eye moves.
      B(8.335,4.622,-4.027,26.723,.181,3.045,0x23201d)
      plane(D.sky,8.33,4.521,-4.023,26.67,2.981,0,H,0,[0,1,2.613,0])
      for(let edge of pair)B(8.385,4.508,-4.026+edge*1.515,26.71,.044,.046,D.silver)
      B(8.321,.033,-3.942,25.841,.028,2.738,0x292728)
      plane(D.brushed,8.322,.062,-3.943,25.663,2.563,0,-H,0,[0,0,2.613,1])
      for(let s of pair)B(8.3,.06,-3.945+s*1.323,25.746,.022,.037,M.cool)
      for(let j=0;j<4;j++){
         const x=6.711+j*4.286
         art('sprint'+j%2,x,2.106,-12.064,2.434,3.898)
         B(x,4.094,-12.045,2.559,.071,.055,M.spark)
         B(x,.417,-11.307,3.398,.754,1.397,0x222327)
         B(x,.847,-11.264,3.415,.119,1.446,D.light)
         for(let i=0;i<5;i++)trainer(x+(i-2)*.602,.912,-11.105,1.208,i+j,1.383,i%2===0)
      }
      for(let [x,z] of [[-3.112,-9.224],[3.652,-8.974],[19.057,-8.961]]){
         plane(M.shade,x,.03,z,3.861,1.976,0,-H)
         B(x,.459,z,2.056,.788,.92,D.light)
         B(x,.869,z,2.164,.083,1.044,steel)
         art('case',x,.484,z+.471,1.287,.496)
         for(let s of pair){
            plane(M.pane,x,.1+1.056,z+s*.483,2.164,.577)
            plane(M.pane,x+s*1.058,1.156,z,.958,.573,s*H)
            trainer(x+s*.473,.917,z,s*1.291,1+floor(abs(x)),1.842,true)
         }
         plane(M.pane,x,1.441,z,2.151,.971,0,-H)
      }
   }
   function runway(){
      for(let j=0;j<6;j++){
         const x=-2.074+j*4.055,z=-3.997+.287*sin(j*7.944)
         const h=.19+.14*(j%3)
         B(x,.093+h*.5,z,2.283,h,1.362,ink)
         B(x,h+.122,z,2.316,.082,1.374,D.silver)
         if(j%2===0){
            R(x-.571,h+.161,z,x-.571,h+.918,z,.304,D.silver,15)
            R(x+.522,h+.143,z,x+.522,h+.638,z,.333,D.silver,15)
            trainer(x-.571,h+.926,z,H-.271,j+1,1.975,true)
            trainer(x+.522,h+.645,z,H+.217,j,1.487,true)
         }else{
            athlete(x+.412,h+.168,z,1.273,j)
            athlete(x-.421,h+.168,z-.116,.936,j+1)
         }
      }
      for(let [j,x] of [-21.313,-18.651,-2.712,2.692,8.008,13.375,18.72,21.398].entries()){
         // Thin suspended glass shelving on the inside of Spring.
         for(let s of pair){
            R(x+s*.942,.302,-.636,x+s*.942,4.198,-.636,.016,steel,5)
            B(x+s*1.002,4.069,-.72,.097,.126,.478,steel)
         }
         for(let i=0;i<7;i++){
            const y=.617+i*.45
            B(x,y,-.653,1.993,.028,.41,D.light)
            B(x,y-.028,-.817,1.847,.019,.034,M.cool)
            for(let l=0;l<(eco?3:4);l++)trainer(x-.748+l*(eco?.731:.489),y+.021,-.637,-H,
               i%3===0?0:j+i,1.08,!eco&&i===2)
         }
      }
      for(let s of pair){
         const z=-6.403+s*3.784
         B(23.231,.174,z,1.372,.284,2.619,0x2c2827)
         B(23.213,.359,z,1.331,.121,2.656,D.light)
         for(let t of pair)athlete(23.21,.421,z+t*.529,H+.113*t,t+2)
      }
      for(let i=0;i<5;i++){
         const x=7.326+i*3.949
         B(x,2.316,-11.954,.051,4.046,.034,steel)
      }
      art('city',-.784,2.286,-12.031,5.046,1.868)
      B(-.779,2.274,-12.089,5.186,2.022,.086,steel)
      // The short return toward 535 has a closed service leaf.
      east(()=>{
         B(5.094,2.182,-.552,1.468,4.247,.074,0x768080)
         B(5.094,3.148,-.445,1.474,.118,.201,iron)
      })
   }
   function incline(){
      // The upper entrance stair is visible through the glazing.
      // Navigation stays on the showroom floor.
      G(-10.966,.016,-2.602,0,()=>{
         for(let j=0;j<28;j++){
            const x=5.54-(j+.5)*.392,h=(j+1)*.179
            B(x,h*.5,.019,.389,h,1.489,0x434849)
            B(x,h+.006,.012,.391,.029,1.478,0x959c9c)
            B(x+.166,h+.021,.012,.017,.016,1.443,0xc3a265)
         }
         for(let s of pair){
            B(.054,2.623,s*.831,12.109,.411,.161,D.light,0,0,-.427)
            R(-5.476,5.861,s*.864,5.531,.991,s*.864,.057,0x27272a,7)
            for(let j=0;j<12;j++){
               const x=5.519-(j+.5)*.914
               plane(M.pane,x,.557+(j+.5)*.412,s*.867,1.003,.762,0,0,-.427)
            }
         }
      })
      B(-21.487,.556,-7.19,1.422,1.073,5.048,0x393634)
      B(-21.49,1.126,-7.17,1.474,.096,5.114,D.light)
      for(let j=0;j<3;j++){
         const z=-5.595-j*1.547
         B(-21.292,1.244,z,.111,.225,.099,steel)
         B(-21.28,1.449,z,.08,.344,.544,ink)
         art('case',-21.225,1.431,z,.437,.216,H)
         actor(-22.518,z,H,'clerk')
      }
      art('city',-23.685,2.565,-7.614,6.914,2.517,H)
      for(let [j,[x,z,a]] of [[5.392,-5.843,-.237],[7.091,-6.446,-.718],[13.86,-7.842,2.9],[14.93,-7.586,-1.46],
          [18.326,-5.683,.478],[16.096,-1.62,-.314],[-1.162,-5.585,-.531],[-8.624,-4.465,.339],
          [-20.101,-6.016,-H],[-19.708,-7.859,-H],[-18.769,-8.311,-1.864],[-12.548,-17.661,2.367]].entries()){
         if(!eco||j%2)actor(x,z,a,j%2?'view':'browse')
      }
   }
   function hoops(){
      // Compact ground-level interpretation of the basketball trial
      // space. The original court occupied an upper storey.
      const x=-15.015,z=-16.227
      B(x,.026,z,14.634,.026,8.79,0xaf8763)
      const paint=(u,v,w,d,m)=>B(x+u,.047,z+v,w,.012,d,m)
      for(let i=0;i<34;i++)B(x,.041,z+(i-16.5)*.248,14.374,.005,.231,i%2?0xc8a077:0xc09974)
      for(let s of pair){
         paint(0,s*4.154,14.446,.047,linen)
         paint(s*7.207,0,.063,8.291,linen)
         paint(s*2.417,-1.408,.066,5.486,linen)
      }
      B(x,.048,z-1.378,4.762,.006,5.493,0xb4754e)
      paint(0,1.377,4.903,.059,linen)
      function circle(X,y,Z,r,n,col,start=0,sweep=PI*2){
         for(let i=0;i<n;i++){
            const a=start+sweep*i/n,b=start+sweep*(i+1)/n
            R(X+r*cos(a),y,Z+r*sin(a),X+r*cos(b),y,Z+r*sin(b),.022,col,5)
         }
      }
      circle(x,.068,z+1.406,1.747,21,linen)
      circle(x,.069,z-2.897,6.211,32,linen,.0,PI)
      art('ball',x,1.803,-20.889,5.632,2.894)
      B(x,3.561,-20.682,1.943,1.236,.13,steel)
      B(x,3.552,-20.605,1.805,1.111,.05,D.light)
      for(let s of pair){
         B(x+.31*s,3.373,-20.568,.034,.437,.013,ink)
         B(x,3.373+.219*s,-20.568,.639,.031,.014,ink)
      }
      B(x,3.171,-20.471,.284,.074,.207,hot)
      circle(x,3.213,-20.129,.261,17,hot)
      for(let i=0;i<11;i++){
         const a=i*PI*2/11
         for(let s of pair)R(x+.259*cos(a),3.2,-20.129+.259*sin(a),x+.145*cos(a+.763*s),2.821,-20.129+.145*sin(a+.763*s),.006,D.light,4)
      }
      for(let s of pair)G(x+5.211*s,0,-20.73,0,()=>{
         B(0,1.93,0,3.091,3.839,.49,0x1b1c1b)
         for(let j=0;j<5;j++){
            B(0,.479+j*.614,.411,2.884,.051,.411,iron)
            for(let i=0;i<6;i++)oval((i-2.5)*.443,.681+j*.614,.438,.162,.166,.165,j%2?0x9b472a:0xa35e35)
         }
      })
      art('map',-6.415,2.283,-16.781,5.718,4.391,-H)
      for(let j=0;j<5;j++)B(-15.076,4.769,-13.62-j*1.498,14.321,.136,.097,M.cool)
   }
   main()
   if(!near){
      for(let i=0;i<5;i++){
         row(w,18,i,true)
         east(()=>row(d,4,i,false))
      }
      shopfront(w,6,false);east(()=>shopfront(d,3,true))
      return
   }
   const jobs=[]
   for(let i=0;i<5;i++){
      jobs.push(function springFacade(){row(w,18,i,true)})
      jobs.push(function broadFacade(){east(()=>row(d,4,i,false))})
   }
   phases(k,...jobs,function springShop(){shopfront(w,6,false)},
      function entry(){east(()=>shopfront(d,3,true))},sweep,hall,runway,incline,hoops)
}
{
   function inside(u,v){
      if(u>24.798||u< -23.17||v> -1.293||v< -19.754)return false
      if(u>22.172)return abs(v+6.35)<1.184
      if(v< -11.497&&(u> -6.888||u< -22.852))return false
      if(v< -9.215&&u>5.014)return false
      if(v> -5.462&&v< -2.343&&u> -3.643&&u<19.931)return false
      if(abs(v+1.094)<.493&&abs(u/8.132-round(u/8.132+.5)+.5)*8.132<.436)return false
      if(u< -20.417&&v> -10.12&&v< -4.356)return false
      if(v> -3.845&&u> -17.026&&u< -5.08)return false
      for(let [x,z] of [[-3.112,-9.224],[3.652,-8.974],[19.057,-8.961]])
         if(abs(u-x)<1.442&&abs(v-z)<.826)return false
      if(abs(v+10.083)<.442&&abs(u/8.132-round(u/8.132+.5)+.5)*8.132<.45)return false
      return true
   }
   register({name:'sohoNike',bin:'1007583',x:123.65,z:-162.974,a:0,w:48.295,d:12.69,h:30.941,num:529,
      entry:0,door:2.953,label:['Nike SoHo · 2016','529 Broadway · Spring Street'],whole:true,
      valid:()=>undefined,walk:()=>undefined,threshold:inside,build:nikeFlagship})
}

// The Cable Building's Houston cinema and Broadway shop use the same
// building identifier. The original NoHo owner supplies the exact east
// edge and the pavement height to this second entrance.
{
   const floorY=.148
   const columns=[[-13.724,-5.136],[-6.763,-5.136],[4.568,-5.136],[9.156,-5.136],
      [-13.724,-12.682],[-6.763,-12.682],[4.568,-12.682],[9.156,-12.682]]
   function probe(u,v){
      if(v>.677||u< -17.612||u>10.554||v< -18.423)return
      if(v> -1.851)return abs(u)<1.186?v>=.19?0:floorY:v>-.021?undefined:false
      if(v< -16.994||v> -1.851||u< -16.267||u>9.449)return false
      if(abs(u+5.334)<2.767&&abs(v+7.624)<1.794)return false
      if(abs(u-4.583)<1.734&&abs(v+8.704)<1.556)return false
      if(abs(u+12.44)<2.559&&abs(v+8.974)<1.08)return false
      if(abs(u+5.148)<2.947&&abs(v+14.637)<.963)return false
      if(abs(u-4.38)<2.361&&abs(v+14.498)<1.127)return false
      for(let [x,z] of columns)if((u-x)**2+(v-z)**2<.308)return false
      return floorY
   }
   function byYou(k){
      const {T}=k
      if(k.shared.byYou)return k.shared.byYou
      const r=k.rng(61126),rect={}
      const map=k.tex(1024,512,c=>{
         function area(n,x,y,w,h,bg,fn){
            rect[n]=[(x+1)/1024,1-(y+1)/512,(x+w-1)/1024,1-(y+h-1)/512]
            c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
            c.fillStyle=bg;c.fillRect(0,0,w,h)
            fn();c.restore()
         }
         const type=(s,x,y,w,n,col,face='Arial')=>{
            c.fillStyle=col;c.font='bold '+n+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
         }
         area('awning',0,0,512,160,'#ec5715',()=>{
            c.beginPath();c.moveTo(141,25);c.bezierCurveTo(50,117,99,159,184,127)
            c.lineTo(431,29);c.lineTo(182,87);c.bezierCurveTo(127,93,113,76,141,25)
            c.fillStyle='#fff7de';c.fill()
         })
         area('entry',512,0,512,160,'#313030',()=>{
            type('611',262,67,163,83,'#ede4cd','Georgia')
            type('B R O A D W A Y',260,124,328,26,'#f4e9ce')
         })
         area('custom',0,160,512,137,'#1f1f1f',()=>type('NIKE BY YOU',259,68,479,86,'#fffcf2'))
         area('plan',512,160,512,137,'#d4b895',()=>{
            for(let j=0;j<3;j++){
               type(String(1+j),38+j*171,71,56,104,'#23231d')
               type(['CHOOSE','ADD','MAKE IT'][j],109+j*171,58,88,21,'#23231d')
               type(['YOUR TEE','DETAILS','YOURS'][j],109+j*171,81,88,20,'#23231d')
            }
         })
         area('shirts',0,297,512,215,'#a79a86',()=>{
            for(let j=0;j<26;j++){
               const x=j*19.7
               c.fillStyle=['#b3462a','#443637','#e2d6c3','#252328','#968caf','#443e40'][floor(j/5)%6]
               c.fillRect(x+1,34,18,171+8*sin(j*4.346));c.fillRect(x+6,22,8,19)
               c.fillStyle='#fffef924';c.fillRect(x+1,46,4,149)
               c.fillStyle='#1716154f';c.fillRect(x+16,57,3,143)
            }
            c.fillStyle='#53493e';c.fillRect(0,13,512,11)
         })
         area('pillar',512,297,512,215,'#b4b4aa',()=>{
            for(let j=0;j<156;j++){
               c.save();c.translate(r()*509,r()*216);c.rotate(r()*PI)
               c.fillStyle=['#adac99','#2d4057','#d7421a','#e0d0a1','#eae7df','#0c503e'][j%6]
               c.fillRect(-22,-14,47,33)
               type(j%3?'NYC':'RUN',1,0,35,15,j%2?'#171514':'#f8eae3')
               c.restore()
            }
         })
      })
      const signs=new T.MeshBasicMaterial({map,toneMapped:false})
      const print=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x756158,roughness:.72})
      const roof=new T.MeshStandardMaterial({color:0xdf551c,emissive:0x763003,roughness:.658})
      const wood=new T.MeshStandardMaterial({color:0xc5a079,emissive:0x654726,roughness:.667})
      return k.shared.byYou={signs,print,roof,wood,rect}
   }
   function draw(k,index,width,cap){
      const {T,box:B,rod:R,group:G,plane:P}=k
      const eco=k.eco
      const {D,M,art,trainer,athlete,actor,plane,oval,mesh,m}=athletics(k)
      const S=byYou(k),red=0xb7411b,apple=0xed611d,tan=0xd7cabb,arch=0xe3d9c7,steel=0x555458
      const printed=(id,x,y,z,w,h,a=0,b=0,mat=S.signs)=>plane(mat,x,y,z,w,h,a,b,0,S.rect[id])
      const third=width/5
      function canopy(){
         const L=index===2?14.202:index===3?width+1.825:width*.8
         const x=index===2?width*.5-L*.5:index===3?0:-width*.1
         const span=index===2?6:index===3?3:12
         const gap=L/span,front=index===3?2.784:2.713
         const base=index===3?3.428:index===4?3.434:3.44
         B(x,base-.382,1.54,L-.062,.112,2.282,steel)
         B(x,base,front,L-.021,.781,.132,S.roof)
         B(x,base+.404,front,L+.028,.047,.183,apple)
         B(x,base-.401,front+.019,L-.051,.047,.177,0xffbd89)
         B(x,base-.448,front-.178,L-.109,.049,.092,M.cool)
         for(let i=0;i<span;i++){
            const X=x+(i+.5-span*.5)*gap
            for(let z of [front-.082,.518]){
               const Y=base-1.439,n=eco?6:8,r=gap*.493
               for(let j=0;j<n;j++){
                  const t=j*PI/n,b=t+PI/n
                  R(X+r*cos(t),Y+.891*sin(t),z,X+r*cos(b),Y+.891*sin(b),z,.036,z>.72?D.silver:apple,6)
               }
               B(X-r,base-.942,z,.061,1.108,.078,z>.72?D.silver:apple)
               if(i+1===span)B(X+r,base-.943,z,.063,1.11,.079,z>.72?D.silver:apple)
               if(z<.72&&abs(X-r)>1.412)B(X-r,1.058,z,.071,2.167,.082,red)
            }
            R(X-gap*.5,base-.557,.413,X-gap*.5,base-.456,front,.026,steel,5)
            R(X,base-.486,.774,X,base-.428,front-.426,.027,M.cool,5)
         }
         if(index!==2)printed('awning',index===4?0:x,base+.016,front+.075,2.683,.741)
         if(index===4){
            B(x+L*.5-.055,base,1.544,.085,.774,2.309,S.roof)
            printed('awning',x+L*.5-.01,base+.007,1.588,1.819,.59,H)
         }
      }
      function returnArch(){
         const span=index===2?width/7:width
         const r=min(span*.391,2.96)-.267
         const sill=cap-.397-r-.267
         for(let offset of index===2?[2,3]:[0]){
            const X=span*offset
            for(let i=0;i<20;i++){
               const a=i*PI/20,b=a+PI/20
               const W=r*(cos(a)-cos(b)),h=sill+r*sin((a+b)*.5)-3.583
               B(X+(cos(a)+cos(b))*r*.5,3.583+h*.5,.222,W+.001,h,.039,S.roof)
            }
            B(X,sill,.267,r*2.016,.092,.059,steel)
            for(let side of pair)B(X+side*r*.434,sill+.593,.264,.089,r+.738,.057,steel)
            if(index===3){
               B(X,1.577,.283,4.202,2.729,.097,0x272320)
               art('check',X,1.73,.341,3.527,1.489)
               for(let side of pair)B(X+side*2.139,1.578,.321,.086,2.736,.08,steel)
            }
         }
      }
      if(index!==4){phases(k,canopy,returnArch);return}
      function aperture(){
         B(.027,cap-.208,.12,width-.191,.411,.462,tan)
         for(let j=0;j<=5;j++){
            const x=(j-2.5)*third+(j===0?.362:j===5?-.362:0)
            B(x,3.071,.012,.739,8.176,.634,tan)
            B(x,.513,.138,.881,1.736,.633,0xa49b8c)
            for(let i=0;i<12;i++)B(x,1.539+i*.399,.337,.78,.38,.117,arch)
            B(x,6.323,.289,1.111,.515,.522,arch)
            B(x,6.672,.312,1.226,.185,.648,tan)
            for(let s of pair)oval(x+.311*s,6.213,.516,.183,.196,.147,0xb3a68f)
            oval(x,6.341,.596,.216,.349,.177,arch)
         }
         for(let j=0;j<5;j++){
            const x=(j-2)*third,r=third*.405,Y=4.259
            const n=19
            for(let i=0;i<n;i++){
               const t=(i+.5)*PI/n,X=x+r*cos(t)
               B(X,Y+r*sin(t),.191,.279,(r+.189)*PI/n,.467,tan,0,0,t)
               B(x+(r-.19)*cos(t),Y+(r-.19)*sin(t),.193,.069,(r-.126)*PI/n,.18,iron,0,0,t)
               const left=i*PI/n,right=left+PI/n
               const W=r*(cos(left)-cos(right)),mid=x+r*(cos(left)+cos(right))*.5
               const start=Y+r*sin(t)
               B(mid,(start+cap)*.5,-.046,W+.005,cap-start,.166,arch)
               B(mid,(start+Y)*.5,-.163,W+.004,max(.013,start-Y),.106,S.roof)
            }
            for(let s of pair){
               const X=x+s*r
               B(X,2.042,.124,.259,4.667,.408,arch)
               B(X-s*.197,2.196,.141,.101,4.123,.204,steel)
               B(x+s*1.294,5.443,.136,.103,2.62,.149,steel)
            }
            B(x,4.247,.118,5.687,.129,.271,steel)
            B(x,3.288,.037,5.656,.097,.251,steel)
            B(x,6.983,.379,.386,.537,.416,arch)
            B(x,3.765,-.159,5.801,.873,.079,red)
            if(j===4){
               B(x,2.016,-.113,5.886,4.672,.211,tan)
               B(x,1.892,.077,3.331,3.868,.215,iron)
               printed('entry',x,3.475,.212,2.064,.602)
               for(let s of pair)P(x+s*.774,1.553,.207,1.474,2.859,k.finish('smoke'))
               continue
            }
            if(j!==2){
               P(x,1.757,.062,5.434,3.002,k.finish('shopglass'))
               B(x,.165,.079,5.467,.231,.251,steel)
               for(let s of pair)B(x+s*.919,1.702,.073,.081,3.013,.169,steel)
            }else{
               for(let s of pair){
                  B(s*1.447,1.609,.147,.128,3.237,.132,steel)
                  P(s*2.075,1.734,.088,1.158,3.067,k.finish('shopglass'))
                  G(s*1.414,0,-.609,s*H,()=>{
                     plane(M.pane,0,1.655,.016,1.24,2.877)
                     B(.587,1.663,.046,.076,2.942,.074,steel)
                     B(.022,.261,.038,1.216,.143,.112,iron)
                     B(.019,3.086,.027,1.233,.084,.107,steel)
                     R(.437,.938,.147,.437,1.951,.147,.03,steel,6)
                  })
               }
               B(0,.064,.062,2.911,.175,.372,steel)
               B(0,-.078,.469,2.957,.171,.546,tan)
               B(0,2.988,.141,2.97,.241,.223,steel)
               printed('entry',0,3.257,.303,1.146,.339)
               art('city',0,2.987,-.506,1.368,.298,PI)
            }
         }
         B(-3.573,3.579,-.277,28.433,1.01,.552,0x3e3c36)
      }

      function hall(){
         G(0,floorY,0,0,()=>{
            B(-3.546,-.174,-9.329,28.107,.312,18.398,steel)
            P(-3.538,-.002,-9.229,28.026,18.136,k.finish('granite'),0,-H)
            B(10.411,2.166,-9.083,.351,4.767,18.233,ink)
            B(-17.473,2.117,-9.053,.276,4.578,18.069,0x393532)
            B(-3.659,2.186,-18.183,27.855,4.539,.248,0x483e38)
            B(-3.572,4.261,-9.133,28.362,.162,18.251,S.roof)
            B(-3.571,4.203,-13.357,28.351,.139,9.407,steel)
            for(let j=0;j<10;j++){
               const x=(j-4.5)*2.722-3.57
               B(x,4.027,-9.29,.116,.286,17.568,S.roof)
               B(x,3.876,-9.322,.482,.063,17.477,S.roof)
               R(x+.356,4.071,-.318,x+.356,4.071,-17.767,.043,red,6)
               for(let i=0;i<7;i++){
                  const z=-1.949-i*2.377
                  R(x,3.596,z,x,3.884,z,.074,iron,7)
                  R(x,3.563,z,x,3.604,z,.066,M.cool,7)
               }
            }
            for(let j=0;j<4;j++){
               const z=-2.544-j*4.366
               B(-3.422,4.052,z,27.656,.189,.177,red)
               B(-3.442,3.907,z,27.891,.052,.406,apple)
            }
            for(let [i,[x,z]] of columns.entries()){
               R(x,.016,z,x,4.157,z,.237,D.silver,12)
               R(x,.003,z,x,.181,z,.324,steel,10)
               R(x,3.844,z,x,4.056,z,.386,0x9b9184,10)
               if(i%3)for(let j=0;j<12;j++){
                  const a=j*PI/6
                  const [u,t,U,V]=S.rect.pillar
                  plane(S.print,x+.241*sin(a),1.916,z+.241*cos(a),.126,3.399,a,0,0,
                     [u+(U-u)*j/12,t,u+(U-u)*(j+1)/12,V])
               }
               plane(M.shade,x,.015,z,1.752,1.719,0,-H)
            }
            // The front installation borrows the green check floor and
            // the mesh equipment cases from the launch photographs.
            for(let j=0;j<5;j++)for(let i=0;i<4;i++){
               const x=-5.292+(j-2)*1.663,z=-7.458+(i-1.5)*1.639
               B(x,.014,z,1.662,.013,1.638,(i+j)%2?0x68852b:0x33573e)
            }
            G(-5.334,0,-7.624,0,()=>{
               for(let i=0;i<3;i++){
                  const x=(i-1)*1.484,h=.254+.149*((i+1)%3)
                  plane(M.shade,x,.032,.033,2.434,2.25,0,-H)
                  B(x,h*.5+.06,0,1.406,h,1.159,0x625d55)
                  B(x,h+.085,0,1.439,.047,1.181,D.silver)
                  B(x,.091,0,1.428,.08,1.161,steel)
                  for(let j=0;j<17;j++)B(x+(j-8)*.083,h*.5+.071,.591,.018,h,.021,D.light)
                  athlete(x+.27,h+.111,.057,-.143+i*.19,i+1)
                  trainer(x-.291,h+.116,.037,-1.273,2*i+3,1.469,true)
                  oval(x-.341,h+.285,.261,.137,.141,.139,0xae5f35)
               }
               for(let s of pair){
                  const X=2.178*s
                  R(X,.081,-1.016,X,2.839,-1.016,.046,D.silver,7)
                  R(X,2.839,-1.016,X,2.839,-.532,.03,D.silver,7)
               }
               R(-2.182,2.839,-1.018,2.182,2.839,-1.018,.041,D.silver,7)
               for(let i=0;i<31;i++)B((i-15)*.143,1.533,-1.028,.008,2.584,.008,D.light)
               for(let i=0;i<17;i++)B(0,.339+.145*i,-1.034,4.276,.008,.009,D.light)
            })
            for(let i=0;i<8;i++){
               const x=-14.901+i*3.247
               B(x,1.841,-17.866,3.188,3.169,.22,S.wood)
               if(i%3===0){
                  printed('shirts',x,1.159,-17.741,2.991,1.622,0,0,S.print)
                  B(x,2.084,-17.593,3.116,.049,.485,steel)
               }else{
                  for(let j=0;j<4;j++){
                     const y=.496+j*.679
                     B(x,y,-17.518,3.165,.041,.487,S.wood)
                     for(let n=0;n<5;n++)trainer(x+(n-2)*.556,y+.037,-17.489,1.189,j+n+i,1.284)
                  }
               }
               B(x,3.297,-17.643,3.167,.168,.387,iron)
               B(x,3.183,-17.466,2.939,.037,.069,M.cool)
            }
            for(let side of pair){
               const x=side>0?10.192:-17.217
               G(x,0,-9.326,-side*H,()=>{
                  for(let i=0;i<5;i++){
                     const X=(i-2)*3.241
                     if(i%2===1)art('sprint'+(side>0?1:0),X,1.997,.112,2.487,3.647)
                     else{
                        B(X,1.417,.162,3.166,2.923,.25,S.wood)
                        printed('shirts',X,1.673,.301,2.923,1.493,0,0,S.print)
                        B(X,2.536,.446,2.977,.067,.469,iron)
                        for(let j=0;j<5;j++)trainer(X+(j-2)*.566,2.611,.397,1.215,i+j,1.12)
                     }
                  }
               })
            }
            for(let [i,x] of [-14.288,-7.146,7.146].entries()){
               G(x,0,-.891,PI,()=>{
                  B(0,.288,0,4.774,.522,.987,0x373837)
                  for(let j=0;j<4;j++)athlete((j-1.5)*1.109,.565,0,.211*sin(j),i+j)
               })
            }
         })
      }
      function bench(x,z,n,color,base=floorY){
         G(x,base,z,0,()=>{
            plane(M.shade,0,.016,.048,n*.973,2.417,0,-H)
            B(0,.056,0,n*.653,.081,1.004,steel)
            B(0,1.119,0,n*.666,.083,1.204,S.wood)
            B(0,.539,0,n*.654,.873,.133,color)
            B(0,.517,.021,n*.648,.071,.996,S.wood)
            for(let j=0;j<=n;j++){
               const X=(j-.5*n)*.651
               B(X,.553,0,.038,1.024,.934,S.wood)
               if(j===n)continue
               trainer(X+.329,.573,.295,H-.173,j+3,1.297,true)
               trainer(X+.311,.134,.308,H+.121,j+5,1.193)
               if(j%2){
                  oval(X+.314,1.279,.134,.162,.14,.181,[0xad4826,0x32494d,0xc7a778][j%3])
                  B(X+.314,1.191,.286,.266,.026,.164,0xb27a4c)
               }else{
                  for(let t=0;t<3;t++)B(X+.309,1.196+t*.074,.156,.396,.07,.317,[0xdcd5cb,0x313538,0xa7432a][t])
               }
            }
         })
      }
      function atelier(){
         bench(-12.44,-8.974,6,0x693f2b)
         bench(-5.148,-14.637,7,0x503123)
         bench(4.38,-14.498,5,0x4f4339)
         G(4.583,floorY,-8.704,0,()=>{
            bench(0,0,4,0x635949,0)
            for(let s of pair){
               B(s*1.214,1.723,-.541,.119,3.373,.107,0x554638)
               B(s*1.253,1.477,.138,.047,.627,1.016,D.silver)
            }
            B(0,2.61,-.544,2.767,1.292,.079,S.wood)
            printed('custom',0,2.994,-.494,2.659,.512)
            printed('plan',0,2.344,-.493,2.618,.673)
            plane(M.pane,0,1.774,.127,2.513,1.11,0,-H)
         })
         for(let [i,[x,z,a]] of [[1.101,-6.662,1.947],[6.798,-9.524,-H],[-2.07,-6.867,-1.919],[-6.063,-10.429,.348],
            [-9.871,-4.519,2.947],[-12.314,-7.542,2.927],[-14.167,-9.955,.086],[-4.912,-15.571,.043],
            [3.862,-13.41,2.989],[8.477,-11.007,1.391],[-4.844,-2.411,.426]].entries()){
            if(!eco||i%3)actor(x,z,a,i===7?'clerk':'browse',0,floorY)
         }
      }
      phases(k,canopy,aperture,hall,atelier)
   }
   window.SohoCable={probe,draw}
}

// Ball, Black & Co., 565 Broadway. The five-storey marble palazzo
// precedes the recessed four-storey brick addition. The storefront
// openings and all interior fixtures share one Broadway frame.
{
const cream=0xe4d8c0,sand=0xbda88d,light=0xf8efde,umbr=0x795f4b,
      soot=0x292527,birch=0xca9a66,denim=0x24334a,leather=0x803926
const clothes=[0x27272a,0x6a4432,0xe2d5b7,0x772520,0x8c8781,0x183052,0x20191b,
   0x684438,0xddd0bc,0x523733,0x7d1b12,0xead3b1,0xd09863]
const blues=[0x1e2634,0x3a5674,0x1f3347,0x617995,0x212730,0x1b202b,0x192b42]
const rows=[-5.672,-11.294,-16.916,-22.538,-28.16],core=2.931
function loom(k){
   if(k.shared.sohoLoom)return k.shared.sohoLoom
   const {T}=k,r=k.rng(5651860),rect={}
   const oak=k.tex(512,512,c=>{
      // A and B planks interlock at right angles on a repeating lattice.
      c.fillStyle='#725237';c.fillRect(0,0,512,512)
      const wood=['#c89d66','#d9b382','#e4c38e','#ceaa76','#c39a67','#d5b27c','#d4ab73','#d8b880']
      function plank(x,y,a){
         c.save();c.translate(x,y);c.rotate(a)
         c.fillStyle=wood[floor(r()*wood.length)];c.fillRect(.64,.37,127.16,15.479)
         for(let j=0;j<8;j++){
             c.fillStyle=j%2?'#4c362613':'#ffffff19'
             c.fillRect(.4+r()*28,.81+r()*13.6,r()*79+12,.37+r()*.89)
         }
         c.fillStyle='#fffef566';c.fillRect(.377,.477,126.42,.56)
         c.restore()
      }
      for(let j=-7;j<34;j++)for(let i=-8;i<33;i++)if(((i+j)%16+16)%16===0){
         plank(16*i,16*j,0)
         plank(16*(i+9),16*j,H)
      }
   })
   oak.wrapS=oak.wrapT=T.RepeatWrapping;oak.anisotropy=4
   const map=k.tex(1024,1024,c=>{
      function patch(id,x,y,w,h,bg,draw){
         rect[id]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=bg;c.fillRect(0,0,w,h);draw(w,h);c.restore()
      }
      function label(s,x,y,w,size,background,style='Arial'){
         c.fillStyle=background;c.font=size+'px '+style
         c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
      }
      patch('shop',0,0,512,146,'#f4ebdc',()=>label('Madewell',248,78,454,102,'#1d1b1b','"Segoe Script", cursive'))
      patch('entry',512,0,512,146,'#e7c899',()=>label('Madewell',249,81,451,109,'#1b1714','"Segoe Script", cursive'))
      patch('address',0,146,256,128,'#2e2119',()=>label('565',127,69,191,84,'#ddbd85','Georgia'))
      patch('denim',256,146,512,128,'#eee3cb',()=>{
         label('DENIM ATELIER',255,52,449,52,'#211e18','Georgia')
         label('BY MADEWELL',255,91,238,21,'#25221d','Arial')
      })
      patch('label',768,146,256,128,'#fdf6e8',()=>{
         label('THE PERFECT',127,45,211,26,'#432f24','Georgia')
         label('VINTAGE',127,85,223,35,'#412419','Georgia')
      })
      for(let j=0;j<4;j++)patch('rack'+j,0,274+j*143,1024,143,'#574537',(w,h)=>{
         for(let i=0;i<47;i++){
            const x=i*22-4,len=92+r()*27,y=19+r()*5
            const col=j%2?blues[(floor(i/6)+j)%blues.length]:clothes[(floor(i/4)+j)%clothes.length]
            c.fillStyle='#'+col.toString(16).padStart(6,'0')
            c.beginPath();c.moveTo(x+8,y-5);c.lineTo(x+19,y-2);c.lineTo(x+25,y+9)
            c.lineTo(x+20,y+len);c.lineTo(x-1,y+len-3);c.lineTo(x+1,y+13);c.closePath();c.fill()
            c.fillStyle='#f4c58c';c.fillRect(x+12,7,2,12)
            c.fillStyle='#05040973';c.fillRect(x+16,y,6,len-3)
            c.fillStyle='#ffefde34';c.fillRect(x+4,y+1,3,len-6)
            c.fillStyle='#01030138';c.fillRect(x+18,y+14,4,len-23)
            if(j%2)c.fillRect(x-1,y+21,19,3)
            c.fillStyle='#fff9e4c9'
            if(i%7===0)c.fillRect(x+5,y+9,7,11)
         }
         c.fillStyle='#a58b66';c.fillRect(0,4,w,6)
         c.fillStyle='#ddd2b8';c.fillRect(0,4,w,1.7)
      })
      patch('walnut',0,846,1024,178,'#855334',()=>{
         for(let i=0;i<423;i++){
           const x=r()*706,y=r()*178
           c.fillStyle=i%2?'#ffefcd22':'#29110628'
           c.fillRect(x-49,y,117+r()*541,.184+r()*1.69)
         }
      })
   })
   const paper=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x716050,roughness:.739})
   const floorMat=new T.MeshStandardMaterial({map:oak,emissiveMap:oak,emissive:0x76593d,roughness:.386})
   const print=new T.MeshBasicMaterial({map,toneMapped:false})
   const plaster=new T.MeshStandardMaterial({color:0xfff6e8,emissive:0x716354,roughness:.807})
   const downlight=new T.MeshBasicMaterial({color:0xffefd2,toneMapped:false})
   return k.shared.sohoLoom={rect,paper,floorMat,print,plaster,downlight}
}
function madewell(k,q,lod){
   const {T,box:B,group:G,rod:R,plane:P}=k
   const near=!lod,eco=k.eco
   const {w,d}=q,H0=6.742
   const ash=k.finish('ashlar'),brick=k.finish('buffbrick'),glass=k.finish('glass')
   const W=w/2,L=d/2
   const prince=f=>G(W-.01,0,-L,H,f)
   if(lod===2){
      B(0,19.922,-L,w-.052,40.336,d-.076,sand)
      B(.127,40.153,-L+.151,w+.397,.441,d+.418,cream)
      B(.113,24.326,-L+.143,w+.344,.338,d+.338,cream)
      for(let i=0;i<8;i++){
         const y=8.941+i*4.213
         B(.032,y,-.023,w-1,.766,.13,umbr)
         B(W-.011,y,-L,.128,.78,d-.997,umbr)
      }
      return
   }
   const {plane,frame,actor,turned,oval,belt,m,v,e,mesh}=tools(k)
   const M=near&&glazing(k),C=near&&loom(k)
   const printed=(key,x,y,z,w,h,a=0,mat=C.paper)=>plane(mat,x,y,z,w,h,a,0,0,C.rect[key])
   const levels=[H0,12.126,16.819,21.064,25.414,29.626,33.329,36.845,40.054]
   function envelope(){
      B(-W+.089,19.706,-L,.159,40.914,d-.131,brick)
      B(0,19.712,-d+.093,w-.088,40.926,.157,brick)
      if(!near)B(-.102,2.971,-L,w-.238,7.55,d-.339,umbr)
      B(-.219,23.365,-L-.176,w-.831,34.074,d-.766,sand)
      B(.008,40.197,-L-.01,w-.035,.267,d-.068,soot)
      B(-1.238,41.019,-22.31,6.411,1.655,7.141,brick)
      B(-1.242,41.902,-22.306,6.718,.143,7.455,iron)
      // Boarded roof cistern on its steel frame.
      G(-4.041,40.3,-6.724,0,()=>{
         for(let a of pair)for(let b of pair)B(a*1.021,.664,b*1.014,.114,1.516,.113,iron)
         R(0,1.348,0,0,4.917,0,1.768,0x765236,16)
         for(let i=0;i<6;i++)R(0,1.518+i*.618,0,0,1.564+i*.618,0,1.796,soot,16)
         turned('cistern',[[1.898,4.896],[1.913,4.977],[.041,5.883]],0,0,0,iron,16)
      })
      for(let j=0;j<4;j++)B(-1.12+j*1.413,40.698,-18.262,1.181,.788,2.738,0x988e7e)
   }
   function moulding(A,side){
      const off=side?.012:0
      for(let [y,h,d,color] of [[5.762,.197,.712,ash],[6.144,.497,.534,sand],[6.456,.163,.855,ash],
                       [6.621,.132,1.181,cream],[6.739,.082,1.223,sand],[25.326,.151,.711,cream],
                       [25.483,.169,.643,sand],[36.962,.286,.699,ash],[39.728,.277,.724,sand],
                       [39.931,.146,1.243,cream],[40.104,.159,1.381,umbr],[40.194,.076,1.489,sand]])
         B(side?-.263:.254,y+off,.112,A+.486,h,d,color)
      for(let s of pair)for(let j=0;j< (near?58:31);j++){
         const step=(near?.565:1.067)
         if(7.017+j*step>39.286)break
         B(s*(A*.5-.222),7.017+j*step+off,.106,.452+(j%2)*.16,step-.047,.354,ash)
      }
      if(!near)return
      const n=round(A/.51)
      for(let j=0;j<n;j++){
         const x=A*((j+.5)/n-.5)
         B(x,6.264+off,.398,.198,.242,.494,cream)
         B(x,6.145+off,.354,.154,.14,.361,sand,0,.22)
         if(j%2===1)B(x,39.492+off,.321,.214,.453,.699,cream,0,.297)
      }
   }
   function upper(A,n,i,side){
      const lo=levels[i],hi=levels[i+1],step=A/n
      const height=hi-lo,base=lo+(i===0?.254:i===7?.526:.479)
      const paneHeight=hi-base-(i===7?.768:i>4?.863:1.187)
      const plaster=i<4?ash:i===7?cream:brick
      B(0,lo+height*.5,-.167,A-.042,height-.003,.321,plaster)
      for(let j=0;j<n;j++){
         const x=step*(j+.5-n*.5),y=base+.5*paneHeight,doubled=side?j===1||j===4:j===1
         const a=step*(doubled?.459:i===7?.418:.372)
         const c=i<4?sand:cream,t=base+paneHeight
         B(x,y,.014,a+.241,paneHeight+.198,.096,umbr)
         P(x,y,.071,a,paneHeight,glass)
         B(x,base-.131,.141,a+.732,.196,.423,c)
         B(x,t+.154,.128,a+.666,.239,.417,c)
         if(!near)continue
         for(let s of pair){
            B(x+s*(a*.5+.148),y,.095,.17,paneHeight+.147,.207,c)
            B(x+s*(a*.5+.051),y,.148,.066,paneHeight+.124,.071,sand)
            if(i<5){
               B(x+s*(a*.5+.235),t+.198,.236,.211,.342,.244,sand,0,-.15)
               B(x+s*(a*.5+.21),t-.035,.206,.123,.15,.136,umbr)
            }
         }
         B(x,y,.109,doubled?.113:.047,paneHeight-.012,.071,doubled?cream:iron)
         B(x,base+paneHeight*(i>3?.51:.564),.106,a,.071,.052,c)
         if(doubled)for(let s of pair)B(x+s*a*.25,y,.117,.031,paneHeight-.068,.043,soot)
         B(x,base-.038,.222,a+.879,.067,.398,cream)
         B(x,t+.268,.216,a+.855,.085,.426,cream)
         if(i<5){
            const b=(a+.789)*.5
            if(doubled){
               const count=eco?7:12
               for(let q=0;q<count;q++){
                  const t0=-1+2*q/count,t1=t0+2/count
                  B(x+b*(t0+t1)*.5,t+.326+.386*(1-(t0*t0+t1*t1)*.5),.21,2*b/count+.037,.108,.347,c,0,0,atan2(-.386*(t0+t1),b))
               }
            }else for(let s of pair)B(x+s*b*.5,t+.514,.221,hypot(.408,b),.117,.353,c,0,0,-s*atan2(.408,b))
            if(i<3&&!eco)for(let l=0;l<9;l++)B(x+(l-4)*a*.107,t+.197,.347,.099,.088,.115,cream)
         }
         if((i*7+j*11+(side?1:3))%13===1){
            B(x-.176,base+.198,.216,.708,.48,.468,0xb3ada2)
            for(let t=0;t<5;t++)B(x-.149,base+.073+t*.065,.455,.522,.021,.036,iron)
         }else if((i+j*5)%4===2){
            const h=paneHeight*(.246+.036*j)
            B(x,t-h*.5,.092,a-.044,h,.023,0xaba599)
         }
      }
   }

   // Flat-faced rusticated stones on the walls and fluted columns in
   // front of the piers. A dark recess separates stone from glazing.
   function flute(x,y,z,inner){
      const N=eco?32:72,r=inner?.148:.197
      const key=inner?'interiorFlute':'marbleFlute'
      if(!mesh[key]){
         const pos=[],index=[],uv=[]
         for(let j=0;j<=N;j++){
            const t=j*2*PI/N,q=r*(j%2?.906:1)
            pos.push(q*cos(t),0,q*sin(t),.885*q*cos(t),inner?4.877:4.204,.885*q*sin(t))
            uv.push(j/N,0,j/N,1)
            if(j<N)index.push(j*2,j*2+1,j*2+2,j*2+2,j*2+1,j*2+3)
         }
         const a=mesh[key]=new T.BufferGeometry()
         a.setAttribute('position',new T.Float32BufferAttribute(pos,3))
         a.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         a.setIndex(index);a.computeVertexNormals()
      }
      k.add(mesh[key],inner?C.plaster:ash,m.makeTranslation(x,y,z))
      const top=y+(inner?4.868:4.196)
      turned(inner?'insideCap':'cap',[[r*.924,0],[r*1.069,.057],[r*1.002,.103],[r*1.39,.321],[r*1.409,.387]],x,top,z,inner?C.plaster:cream,9)
      turned(inner?'insideFoot':'foot',[[r*1.321,-.18],[r*1.32,-.113],[r*1.004,-.051],[r*1.24,-.018],[r*1.159,.032],[r*.927,.098]],x,y,z,inner?C.plaster:sand,11)
      const count=eco?5:9
      for(let i=0;i<count;i++){
         const a=i*PI*2/count
         G(x,0,z,a,()=>{
            B(0,top+.21,r*1.113,.066,.237,.081,inner?C.plaster:sand,0,.449)
            B(.032,top+.318,r*1.291,.131,.064,.088,cream,0,.18,.512)
         })
      }
      B(x,top+.434,z,r*2.788,.112,r*2.776,inner?C.plaster:cream)
   }
   function stone(radius,a,b,x,y,z,material){
      const key='ring'+radius+'-'+a
      if(!mesh[key]){
         const shape=new T.Shape()
         const R=radius+.467
         shape.moveTo(radius*cos(a),radius*sin(a))
         shape.lineTo(R*cos(a),R*sin(a))
         shape.lineTo(R*cos(b),R*sin(b))
         shape.lineTo(radius*cos(b),radius*sin(b))
         shape.closePath()
         const g=new T.ExtrudeGeometry(shape,{depth:.373,bevelEnabled:false})
         const N=g.attributes.position.count
         g.setIndex(Array.from({length:N},(_,j)=>j))
         mesh[key]=g
      }
      k.add(mesh[key],material,m.makeTranslation(x,y,z))
   }
   function entrance(){
      const gray=0x393633
      B(0,.052,.036,2.581,.092,.931,ash)
      B(0,.089,-.615,2.54,.052,.492,birch)
      B(0,2.939,.007,2.423,.189,.231,gray)
      B(0,3.499,.006,2.357,.89,.18,0x65452e)
      printed('entry',0,3.491,.107,2.299,.747,0,C.print)
      for(let s of pair){
         B(s*1.173,1.519,.006,.133,2.863,.192,gray)
         G(s*1.134,0,-.489,s*1.496,()=>{
           B(0,.417,0,1.084,.689,.093,gray)
           B(.021,.438,.054,.841,.434,.028,0x564c45)
           plane(M.pane,0,1.806,.007,1.016,1.986)
           frame(0,1.806,.003,1.067,2.089,.082,gray,.076)
           R(.391,.894,.117,.391,1.874,.117,.026,M.gilt,6)
           B(0,.173,.057,1.019,.103,.032,M.gilt)
         })
      }
   }
   function storefront(A,n,side){
      const step=A/n,t=side?.009:0,col=side?.35:.331
      const spring=3.979
      const r=side?1.347:1.286
      const iron=0x2c2927
      for(let j=0;j<n;j++){
         const x=step*(j+.5-n*.5),door=!side&&j===1,lobby=!side&&j===0
         G(x,0,0,0,()=>{
           for(let s of pair){
              const len=step*.5-r
              B((r+len*.5)*s,2.691,-.13,len-.008,6.056,.178,ash)
              if(near){
                 for(let i=0;i<9;i++){
                    const y=spring-(i+.5)*.454
                    B((r+len*.5)*s,y,-.049,len-.018,.412,.389,ash)
                 }
              }
              B(s*(r-.042),2.006,.014,.081,4.011,.163,iron)
           }
           if(!near){
              P(0,2.679,.063,r*2+.058,5.373,glass)
              B(0,.26,.127,step-.021,.492,.361,ash)
              B(-step*.5+.253,2.941,.136,.451,5.783,.438,cream)
              return
           }
           const n=13
           for(let i=0;i<n;i++){
              const a=i*PI/n,b=a+PI/n,rx=r-.041
              stone(r,a+.012,b-.012,0,spring,-.225,i%3?ash:0xcbb99f)
              B(rx*cos((a+b)/2),spring+rx*sin((a+b)/2),.047,.098,rx*PI/n+.016,.125,iron,0,0,(a+b)/2)
              const h=(r+.418)*sin((a+b)*.5),W=(r+.418)*(cos(a)-cos(b)),x=(r+.418)*(cos(a)+cos(b))*.5
              B(x,spring+.5*(h+1.988),-.131,W+.003,1.982-h,.152,ash)
           }
           const disk=mesh['top'+r]??=new T.CircleGeometry(r-.012,22,0,PI)
           k.add(disk,k.finish('shopglass'),m.makeTranslation(0,spring,-.094))
           B(.016,spring,.053,2*r-.054,.126,.171,iron)
           for(let s of pair)B(s*.411,4.546,.034,.055,1.134,.078,iron)
           if(door){entrance();return}
           if(lobby){
              B(0,2.662,-.208,2.82,5.747,.185,0x281d17)
              B(0,2.864,.061,2.582,.236,.272,walnut)
              printed('address',0,3.559,.097,1.42,.647,0,C.print)
              for(let s of pair){
                 B(.545*s,1.481,.049,1.079,2.769,.179,0x85522d)
                 P(.545*s,1.666,.15,.774,2.074,k.finish('smoke'))
                 frame(.545*s,1.658,.143,.893,2.201,.041,oak)
                 R(.173*s,.973,.208,.173*s,1.816,.208,.026,M.gilt,6)
              }
              B(0,.101,.108,2.628,.194,.728,ash)
              oval(0,3.287,.181,.246,.14,.146,C.downlight)
              return
           }
           P(0,2.18,.017,r*2-.049,3.674,k.finish('shopglass'))
           B(0,.29,.012,2*r+.128,.583,.364,ash)
           B(0,.582,.086,r*2+.233,.1,.452,sand)
           B(0,3.087,.071,2*r-.05,.084,.139,iron)
           B(0,2.952,-.216,2*r+.09,.147,.144,0x826843)
           for(let s of pair)for(let l=0;l<4;l++){
              const q=s*(r-.04-.085*l)
              B(q,1.817,-.212-.028*(l%2),.093,2.32,.12,l%2?0x00534a:0x213d38)
           }
         })
      }
      if(!near)return
      for(let i=0;i<=n;i++){
         const narrow=side&&i>0&&i<n
         const u=(i-n*.5)*step,center=u+(i===0?.642:i===n?-.642:0)
         const count=i===0||i===n||narrow?2:3
         B(center,.321,col-.06,.537*count,.803,.742,ash)
         B(center,.764,col-.051,.564*count,.139,.764,sand)
         for(let j=0;j<count;j++)flute(center+.548*(j+.5-count*.5),1.014+t,col,false)
      }
      if(!side){
         // A projecting metal blade and a pair of fine hanger lugs.
         G(W-.943,0,.891,H,()=>{
            B(0,4.242,0,1.082,.681,.059,iron)
            for(let s of pair){
               printed('shop',0,4.242,s*.036,1.007,.621,s>0?0:PI,C.print)
               R(s*.398,4.535,0,s*.398,4.857,0,.016,iron,5)
            }
            B(.156,4.858,0,1.606,.059,.067,iron)
         })
      }
   }
   function escape(){
      // The dark stair covers the second and third bays on Prince St.
      const x=-5.243,span=5.668
      for(let j=0;j<8;j++){
         const y=levels[j]+.309,h=levels[j+1]-levels[j]
         B(x,y,.929,span,.108,1.516,iron)
         for(let dv of [.016,1.433])B(x,y+1.024,.237+dv,span,.057,.054,iron)
         for(let s of pair){
           B(x+s*2.816,y+1.041,.948,.052,.058,1.528,iron)
           R(x+2.286*s,y-.943,.151,x+2.286*s,y-.043,1.578,.051,iron,5)
         }
         const count=eco?16:27
         for(let i=0;i<=count;i++)B(x+span*(i/count-.5),y+.512,1.664,.031,1.064,.033,iron)
         if(j===7)continue
         const side=j%2?-1:1,angle=atan2(h,4.354)
         for(let dz of [.547,1.318]){
            B(x,y+.5*h,dz,hypot(h,4.354),.181,.068,iron,0,0,side*angle)
            B(x,y+.5*h+.937,dz,hypot(h,4.354),.046,.049,iron,0,0,side*angle)
         }
         const treads=round(h/.243)
         for(let j=0;j<treads;j++){
            const u=x+side*4.354*((j+.5)/treads-.5),v=y+h*(j+.5)/treads
            B(u,v,.927,.267,.054,.769,iron)
            if(j%3===0)B(u,v+.463,1.323,.029,.946,.026,iron)
         }
      }
      for(let t of pair)B(x-2.149+t*.302,5.513,1.707,.049,4.134,.053,iron)
      for(let i=0;i<12;i++)B(x-2.149,3.614+i*.342,1.708,.681,.041,.046,iron)
   }

   function interior(){
      B(0,-.109,-L,w-.121,.224,d-.114,umbr)
      G(0,0,-L,PI*.25,()=>{
         // The herringbone surface stays inside the four walls.
         plane(C.floorMat,.01,.028,0,w-.226,d-.219,-PI*.25,-H,0,[0,7.493,3.632,0])
      })
      B(-W+.169,2.926,-L,.158,5.914,d-.269,C.plaster)
      B(0,2.935,-d+.17,w-.203,5.921,.213,C.plaster)
      B(0,5.853,-L,w-.187,.149,d-.267,C.plaster)
      B(-5.231,2.768,-3.725,4.837,5.613,.209,C.plaster)
      B(-2.911,2.763,-1.973,.174,5.56,3.659,C.plaster)
      B(-4.867,5.602,-.321,4.93,.489,.675,sand)
      for(let [j,z] of rows.entries()){
         B(0,5.671,z,w-.318,.269,.457,C.plaster)
         for(let s of pair){
            const x=core*s
            flute(x,.427,z,true)
            B(x,.157,z,.472,.267,.456,C.plaster)
            plane(M.shade,x,.046,z,1.872,1.802,0,-H)
            B(x,5.56,z,.807,.206,.771,C.plaster)
         }
      }
      for(let x of [-5.218,-1.917,1.917,5.218]){
         B(x,5.462,-L,.096,.084,d-1.693,0x7c7266)
         for(let j=0;j<15;j++){
            const z=-1.496-j*2.038
            R(x,5.244,z,x,5.457,z,.071,C.plaster,6)
            R(x,5.197,z,x,5.249,z,.067,C.downlight,6)
         }
      }
      for(let j=0;j<7;j++){
         const z=-2.021-j*4.434,y=3.416+(j%2)*.338
         R(0,y-.013,z,0,5.821,z,.012,iron,5)
         R(0,y,z,0,y+.231,z,.161,iron,9)
         oval(0,y-.052,z,.196,.169,.196,C.downlight)
         R(0,y-.017,z,0,y+.061,z,.205,iron,12)
         plane(M.halo,0,y-.091,z+.018,1.226,1.199,0,0)
      }
      for(let t of pair)B(t*core,5.671,-L,.382,.216,d-.514,C.plaster)
   }
   function bag(x,y,z,color){
      B(x,y+.132,z,.379,.261,.189,color)
      for(let s of pair)R(x+s*.111,y+.222,z,x+s*.078,y+.431,z,.016,color,5)
      B(x,y+.429,z,.174,.027,.04,color)
      B(x,y+.176,z+.102,.059,.045,.017,M.gilt)
   }
   function denimTable(x,z,side,j){
      G(x,0,z,side<0?H:-H,()=>{
         const wood=j%2?walnut:oak
         B(0,.466,0,2.506,.741,1.33,wood)
         B(0,.822,0,2.648,.079,1.422,birch)
         B(0,.081,0,2.318,.113,1.176,iron)
         plane(M.shade,0,.041,.007,4.462,2.871,0,-H)
         printed('walnut',0,.431,.675,2.458,.691)
         for(let i=0;i<5;i++){
            const width=.423,X=(i-2)*.476
            const q=(j*2+i)%blues.length,col=blues[q],n=3+(i*7+j)%4
            for(let l=0;l<n;l++){
               const y=.895+l*.063
               B(X+.013*sin(l+j),y,.348,width,.061,.497,col,.037*sin(i*l))
               B(X+.069,y+.006,.597,.201,.036,.015,blues[(q+2)%blues.length])
               if(l%2)B(X-.121,y-.003,.599,.113,.036,.022,birch)
            }
            B(X,.94+n*.063,.319,width-.015,.064,.478,col,0,-.168)
            B(X,.984+n*.063,.451,.219,.028,.098,birch,0,-.168)
            if(i%3===1)bag(X,.879,-.37,i%2?leather:soot)
            else for(let t=0;t<4;t++)B(X,.916+t*.09,-.372,.425,.081,.507,clothes[(j+2*i)%clothes.length])
         }
         B(.253,1.298,.042,.586,.323,.04,soot)
         printed('label',.253,1.298,.067,.549,.289)
      })
   }
   function rail(x,z,a,j){
      G(x,0,z,a,()=>{
         const width=3.247
         for(let s of pair){
            B(s*1.562,1.158,0,.042,2.264,.057,M.gilt)
            B(s*1.564,.081,0,.145,.108,.641,iron)
         }
         R(-1.607,2.12,0,1.607,2.12,0,.029,M.gilt,6)
         B(0,.16,0,width,.139,.791,walnut)
         B(0,1.66,-.206,width-.165,.614,.197,oak)
         B(0,1.148,-.054,width-.209,1.49,.279,umbr)
         for(let s of pair)printed('rack'+(j%4),0,1.226,.143*s,3.064,1.759,s<0?PI:0)
         for(let i=0;i<18;i++){
            const X=(i-8.5)*.166,color=j%2?blues[(floor(i/5)+j)%7]:clothes[(floor(i/4)+j)%12]
            const h=.829+.197*cos(i*.889+j)
            B(X,1.609,.193,.106,h,.173,color,0,.137-.129*cos(i))
            if(i%5===0)B(X,1.473,.337,.079,.127,.02,cream)
            if(!eco){
               B(X,1.943,.147,.069,.074,.279,color)
               R(X,1.912,.039,X,2.123,.008,.013,M.gilt,5)
            }
         }
         plane(M.shade,0,.042,0,4.115,1.847,0,-H)
      })
   }
   function mannequin(x,z,a,i){
      G(x,0,z,a,()=>{
         const top=[0x921f15,cream,soot,leather,0x65302b,0x272a35][i%6],bottom=blues[i%7]
         const skin=[0xc39972,0x57301c,0xb98b64,0x7b4726][i%4]
         B(0,.073,0,.553,.081,.407,iron)
         oval(0,1.73,.026,.101,.149,.128,skin)
         R(0,1.442,0,0,1.631,0,.068,skin,7)
         oval(0,1.292,0,.201,.321,.126,top)
         oval(0,1.03,0,.18,.168,.139,bottom)
         B(.021,1.151,.038,.309,.375,.107,top)
         for(let s of pair){
            const t=s*(i%2?-1:1)
            const ankle=.128*s+(i%3===1?.077:0),offset=.111*t
            R(.087*s,1.029,.016,.109*s,.577,offset+.057,.09,bottom,7)
            R(.109*s,.575,offset+.057,ankle,.228,offset,.077,bottom,7)
            oval(ankle,.181,offset+.047,.087,.069,.167,soot)
            R(.151*s,1.477,.018,.242*s,1.209,-.047,.069,top,7)
            R(.242*s,1.211,-.047,.224*s,.988,.079,.06,top,7)
            oval(.224*s,.948,.087,.049,.077,.05,skin)
         }
         if(i%3===2)for(let j=0;j<4;j++)B(0,1.216+j*.074,.126,.329,.024,.015,cream)
         if(i%3===1)B(0,1.118,.014,.365,.066,.281,walnut)
      })
   }
   function stock(){
      for(let i=0;i<5;i++){
         rail(-6.893,-6.332-i*4.693,H,i)
         rail(6.554,-5.741-i*5.04,-H,i+3)
      }
      for(let s of pair)for(let j=0;j<4;j++){
         const x=core*s,z=-8.483-j*5.622
         if(j===1&&s===1){
            // Two separate lines of sight past the central denim bar.
            rail(x,z,-H,2);continue
         }
         denimTable(x,z,s,j)
      }
      for(let i=0;i<4;i++)mannequin(2.619+i*1.052,-1.649-.359*(i%2),.254*i-.236,i)
      for(let j=0;j<3;j++)mannequin(-4.918+j*1.024,-4.944,.219+j*.663,j+2)
      mannequin(-2.248,-2.951,1.228,5)
   }
   function atelier(){
      for(let s of pair){
        G(s*4.615,0,-31.591,0,()=>{
           B(0,1.774,0,5.242,3.484,.328,C.plaster)
           for(let j=0;j<3;j++){
              const x=(j-1)*1.574
              frame(x,1.761,.208,1.409,2.82,.151,birch,.088)
              P(x,1.756,.204,1.288,2.692,k.finish('mirror'))
              for(let t of pair)B(x+t*.687,1.767,.314,.041,2.799,.026,C.downlight)
           }
           printed('denim',0,3.402,.207,2.423,.572)
           B(0,.231,.916,3.534,.392,.656,0x8a5634)
           B(0,.481,.929,3.621,.151,.67,0xb48556)
           for(let i of pair)B(i*1.297,.101,.943,.114,.18,.552,oak)
        })
      }
      B(.046,1.62,-31.718,3.715,3.196,.19,walnut)
      printed('shop',.044,2.247,-31.608,2.769,.736)
      B(.036,.595,-29.973,3.588,1.116,.913,leather)
      B(.026,1.143,-29.969,3.676,.071,1.033,birch)
      printed('walnut',.036,.579,-29.502,3.49,.942)
      B(-.781,1.354,-29.903,.61,.35,.076,soot,0,-.241)
      for(let s of pair)bag(.677+s*.311,1.203,-29.886,s>0?walnut:soot)
      for(let [x,z,a] of [[.474,-30.92,.018],[-3.738,-6.465,1.463],[1.696,-8.771,-1.534],
         [4.776,-11.689,1.034],[-4.986,-16.272,-1.721],[-4.911,-23.711,1.698],
         [-1.588,-25.453,-1.499],[1.613,-20.176,1.021],[5.712,-26.873,.913]]){
         actor(x,z,a,z< -29?'clerk':'browse',0,.038)
      }
   }
   envelope()
   const build=[]
   for(let i=0;i<8;i++)build.push(function stoneAndBrick(){
      upper(w,3,i,false);prince(()=>upper(d,6,i,true))
   })
   build.push(function band(){moulding(w,false);prince(()=>moulding(d,true))},
      function broadArches(){storefront(w,3,false)},function princeArches(){prince(()=>storefront(d,6,true))})
   if(near)build.push(function stair(){prince(escape)},interior,stock,atelier)
   phases(k,...build)
}
function enter(u,v){
   if(v>.624||v< -28.932||u< -6.061||u>5.778)return false
   if(v> -1.457)return abs(u)<.849
   if(u< -2.503&&v> -4.422)return false
   if(u< -1.748&&u> -2.68&&v> -3.687&&v< -2.244)return false
   if(u< -2.318&&u> -5.467&&v> -5.549&&v< -4.283)return false
   if(u>2.113&&v> -2.714)return false
   for(let z of rows)if((abs(u)-core)**2+(v-z)**2<.196)return false
   for(let i=0;i<4;i++)if(abs(abs(u)-core)<1.043&&abs(v+8.483+i*5.622)<1.892)return false
   return true
}
register({name:'sohoMadewell',bin:'1007573',x:147.783,z:-298.25,a:H,w:15.458,d:32.133,h:41.73,num:565,
   entry:0,door:2.367,label:['Madewell','565 Broadway · Prince Street'],whole:true,
   valid:()=>undefined,walk:()=>undefined,threshold:enter,build:madewell})

// Thomas Stent’s block continues through to Crosby. The original
// pilot façade record ended 28 m short of the surveyed eastern wall.
{
const length=58.628,half=15.015,skew=.0382
const retail=.046,storey=4.811,top=retail+storey
const head=5.159,levels=[head,9.539,13.802,17.939,22.091,26.18]
const run={x:-4.779,z:-8.787,tread:.314,n:28},end=run.z-run.n*run.tread
const prism=[[-8.741,4,9.662], [0,2,4.369],[8.741,4,9.662]]
const aritzia=prism[0][0]-prism[0][2]*.125,converse=0
const tiers=[-8.429,-14.112,-20.051,-26.122,-31.763]
const exhibit=[[-11.532,-4.117],[-7.288,-5.184],[-11.474,-10.79],[-7.552,-13.812],
   [-11.466,-18.23],[-7.478,-21.193],[-11.492,-25.262],[-7.582,-29.597],[-11.547,-32.344]]
const displays=[[3.914,-6.731],[9.711,-7.398],[5.264,-13.573],[9.874,-15.43],[4.191,-20.374],[9.806,-23.056]]
const salons=[[-10.878,-5.663],[-5.227,-4.419],[-10.902,-12.371],[-10.904,-20.219],[-5.224,-24.94],
   [1.819,-10.476],[6.903,-6.377],[10.141,-13.242],[3.938,-15.937],[-.013,-20.513]]
function atStudio(k){
   if(k.shared.stent)return k.shared.stent
   const {T}=k
   const r=k.rng(1883),rect={}
   const page=k.tex(1024,1024,c=>{
      function area(key,x,y,w,h,bg,fn){
         rect[key]=[(x+.8)/1024,1-(y+.8)/1024,(x+w-.8)/1024,1-(y+h-.8)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=bg;c.fillRect(0,0,w,h);fn(w,h);c.restore()
      }
      const text=(s,x,y,w,n,col,f='Arial')=>{
         c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.font=n+'px '+f;c.fillText(s,x,y,w)
      }
      area('ari',0,0,512,124,'#e6d6b9',()=>text('ARITZIA',252,67,426,94,'#3f3121','Georgia'))
      area('converse',512,0,512,124,'#867a68',()=>text('CONVERSE',258,65,457,81,'#fbebcf','Arial Black, Arial'))
      area('flag',0,124,512,287,'#ffeed3',()=>{
         c.fillStyle='#dccba9';c.fillRect(0,0,512,13);c.fillRect(0,274,512,13)
         text('ARITZIA',257,151,484,97,'#282319','Georgia')
      })
      area('inside',512,124,512,287,'#1e211f',()=>{
         text('ARITZIA',255,79,433,83,'#f1dbaf','Georgia')
         text('S O H O',255,153,161,37,'#e6c598')
         text('560  BROADWAY',255,228,286,31,'#e6c598')
      })
      area('bar',0,411,512,129,'#eddec6',()=>text('A–OK  CAFE',254,68,449,68,'#2b2a22','Georgia'))
      area('menu',512,411,512,129,'#2c2b28',()=>{
         for(let i=0;i<3;i++){
            text(['ESPRESSO','BAKERY','TEA'][i],86+169*i,27,128,21,'#f7f1e5')
            for(let j=0;j<4;j++){
               const x=21+i*169,y=48+j*18
               c.fillStyle='#dec59a';c.fillRect(x,y,56+r()*37,4);c.fillRect(x+111,y,18,4)
            }
         }
      })
      area('board',0,540,352,273,'#833027',()=>{
         for(let x of [13,188])c.fillRect(x,121,151,88)
         c.fillStyle='#130d0b';c.fillRect(64,17,227,65)
         c.fillRect(15,119,149,88);c.fillRect(188,119,149,88)
         text('19 : 08',176,52,196,62,'#ffc773','Consolas')
         text('MIN   SEC',175,105,233,25,'#fff5e5')
         for(let x of [89,264]){
            text(x<119?'84':'56',x,163,131,68,'#ffa767','Consolas')
            text(x<118?'HOME':'GUEST',x,236,117,27,'#ffefce')
         }
      })
      area('leather',352,540,672,273,'#473124',()=>{
         for(let j=0;j<22;j++)for(let i=0;i<28;i++){
            c.fillStyle=['#f3dfbe1a','#210c051b','#bea2822c','#31170853'][floor(r()*4)]
            c.fillRect(i*24,r()*269,20+r()*41,.5+r()*3)
         }
      })
      area('wood',0,813,677,211,'#c29b72',()=>{
         for(let j=0;j<391;j++){
            c.fillStyle=['#52331a1e','#fae3be26','#9b694a37'][j%3]
            c.fillRect(r()*721-34,r()*217,.3+r()*4,113+r()*178)
         }
         c.fillStyle='#55261342';for(let i=1;i<8;i++)c.fillRect(i*84.654,0,1.5,211)
      })
      area('crosby',677,813,347,211,'#222423',()=>{
         text('100',176,91,233,127,'#f5e3b7','Georgia')
         text('C R O S B Y',176,169,285,37,'#fff2ce')
      })
   })
   const tin=k.tex(512,512,c=>{
      c.fillStyle='#d6d1c6';c.fillRect(0,0,512,512)
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){
         const x=128+i*256,y=128+j*256
         c.save();c.translate(x,y)
         for(let l=0;l<4;l++){
           c.strokeStyle=l%2?'#fffdf3':'#9c9589';c.lineWidth=l%2?3:5
           c.strokeRect(-123+5*l,-123+5*l,246-10*l,246-10*l)
         }
         for(let t=0;t<8;t++){
           c.rotate(PI/4)
           for(let l=0;l<2;l++){
              c.strokeStyle=l?'#f6f0dc':'#aba699';c.lineWidth=5
              c.beginPath();c.ellipse(2*l,61+l*3,19,41,0,0,2*PI);c.stroke()
           }
         }
         c.restore()
      }
   })
   tin.wrapS=tin.wrapT=T.RepeatWrapping
   const plaster=new T.MeshStandardMaterial({map:tin,emissive:0x4a4032,roughness:.61})
   const paper=new T.MeshStandardMaterial({map:page,emissiveMap:page,emissive:0x705d45,roughness:.737})
   const lit=new T.MeshBasicMaterial({map:page,toneMapped:false})
   const muslin=new T.MeshStandardMaterial({color:0xf4e0bc,emissive:0x614623,roughness:.893})
   const warm=new T.MeshStandardMaterial({color:0xe1d6bf,emissive:0x655138,roughness:.343})
   return k.shared.stent={plaster,paper,lit,rect,muslin,warm}
}
function build(k,q,lod){
   const {T,group:G,box:B,plane:P,rod:R}=k
   const red=k.finish('redbrick'),glass=k.finish('glass'),edge=k.finish('limestone')
   const L=length*.5,near=!lod,eco=k.eco
   const stone=0xcdbba0,moss=0x73604b,bracket=0xa89273,brick=0xbd614b
   const street=(x,z)=>k.height?.(172.19-z,-290.95+x)??6.4
   const grade=(x,z)=>street(x,z)-street(0,0)
   const offside=half+length*skew
   const prince=fn=>G(-half-skew*L,0,-L,-H+skew,fn)
   const back=fn=>G(-.731,0,-length,PI,fn)
   if(lod===2){
      B(.018,13.054,-L,29.821,26.882,length-.061,red)
      B(.015,26.743,-L,30.729,.492,length+.736,stone)
      prince(()=>B(0,13.36,-.318,length-.046,26.417,.61,red))
      for(let z of [0,-length])for(let j=0;j<5;j++)B(0,7.226+j*4.13,z,29.317,1.904,.145,0x493631)
      return
   }
   const {plane,frame,actor,turned,oval,belt,mesh,m,v,e}=tools(k)
   const M=near&&glazing(k),F=near&&atStudio(k),S=near&&loom(k)
   const print=(key,x,y,z,w,h,a=0,b=0,t=0,mat=F.paper)=>plane(mat,x,y,z,w,h,a,b,t,F.rect[key])
   const pane=k.finish('shopglass')
   const columns=[-14.301,-3.094,3.094,14.301]
   function body(){
      B(0,17.695,-L,29.622,16.288,length-.546,red)
      B(14.846,13.17,-L,.216,27.101,length-.107,red)
      B(0,26.295,-L,2*half-.144,.473,length-.044,0x6d6b65)
      prince(()=>{
         B(.027,17.616,-1.686,length-.069,18.257,2.94,red)
         B(.011,26.291,-2.031,length-.147,.493,4.131,0x71675d)
      })
      B(-.677,17.571,-length+.673,30.669,17.053,1.102,red)
      // Raised Crosby entries sit above Broadway's retail floor.
      B(-.613,4.337,-length+6.251,31.316,10.731,12.346,red)
      if(!near)B(0,4.461,-21.947,29.591,10.076,43.211,soot)
      B(-2.106,27.834,-39.533,14.872,3.036,21.151,0x9e9380)
      B(-2.084,29.433,-39.551,15.317,.213,21.371,0x717473)
      for(let i=0;i<6;i++){
         const x=-6.914+(i%3)*4.112,z=-32.588-floor(i/3)*5.411
         B(x,30.304,z,3.174,1.673,4.718,0x847e75)
         if(!near)continue
         for(let j=0;j<2;j++)R(x,31.164,z+.934-1.908*j,x,31.242,z+.934-1.908*j,.789,iron,10)
         for(let j=0;j<7;j++)B(x,29.773+j*.137,z+2.363,2.966,.046,.061,iron)
      }
      for(let i=0;i<5;i++)B(6.134+i*.274,26.794,-12.571, .126,.337,15.34,0x8a7e6f)
   }
   function headTrim(w,side=false){
      const n=round(w/.555),off=side?.026:0
      belt(0,25.862+off,.219,w+.124,.337,.72,stone)
      B(0,26.244+off,.313,w+.374,.251,.914,bracket)
      B(0,26.462+off,.376,w+.591,.144,1.014,cream)
      B(0,26.567+off,.358,w+.472,.058,1.188,iron)
      if(!near)return
      for(let j=0;j<n;j++){
         const x=w*((j+.5)/n-.5)
         B(x,25.656+off,.346,.155,.293,.451,bracket,0,.211)
      }
   }
   function arch(u,y,w,z,rise,color,n=10){
      const a=w*.505
      for(let i=0;i<n;i++){
         const t=i*PI/n,b=t+PI/n
         const x0=a*cos(t),x1=a*cos(b),y0=rise*sin(t),y1=rise*sin(b)
         B(u+(x0+x1)*.5,y+(y0+y1)*.5,z,hypot(x0-x1,y0-y1)+.012,.181,.247,color,0,0,atan2(y0-y1,x0-x1))
      }
   }
   function crossFront(floorIndex,entrance=false){
      const y=levels[floorIndex],h=levels[floorIndex+1]-y
      B(.023,y+h*.5,-.197,29.919,h-.009,.259,stone)
      for(let [x,n,L] of prism){
         const step=L/n
         for(let i=0;i<n;i++){
            const u=x+step*(i+.5-n*.5),a=step-.286
            const b=y+.42,w=step-.246,height=h-(floorIndex===0?.697:1.017)
            B(u,b+height*.5,.017,w+.032,height+.122,.182,0x4e4136)
            P(u,b+height*.5,.118,a,height,glass)
            B(u+step*.5,y+h*.5,.139,.258,h+.038,.417,edge)
            B(u,b-.141,.163,step-.009,.301,.486,stone)
            if(!near)continue
            B(u,b+height*.613,.174,a,.073,.075,iron)
            if(floorIndex){
               arch(u,b+height-.273,w,.212,.412,cream,eco?6:9)
               for(let s of pair)B(u+s*(a-.077)*.5,b+height*.471,.206,.069,height-.128,.103,iron)
               B(u+step*.5,y+h-.657,.242,.451,.314,.524,stone)
               B(u+step*.5,y+h-.874,.235,.324,.11,.474,cream)
               B(u+step*.5,y+.444,.304,.367,.274,.441,bracket)
            }
         }
      }
      for(let x of columns){
         B(x,y+h*.5,.051,1.319,h+.041,.506,red)
         for(let i=0;i<3;i++)B(x,y+.434+i*1.409,.164,1.402,.302,.456,edge)
         if(floorIndex===0||floorIndex===2||floorIndex===4){
            B(x,y+h-.341,.264,1.507,.621,.684,stone)
            if(near)for(let j=0;j<5;j++)B(x+.233*(j-2),y+h-.311,.599,.283,.132,.099,bracket,0,0,j%2?.494:-.494)
         }
      }
      if(!floorIndex||floorIndex===2)belt(0,y+h-.084,.159,29.928,.241,.661,edge)
      if(entrance&&near&&floorIndex===0)awnings(-8.741,4,9.662,8.547,.557)
   }
   function gable(){
      for(let s of pair){
         B(s*1.536,26.925,.338,3.412,.246,1.033,edge,0,0,-s*.357)
         B(s*3.071,26.826,.311,1.19,1.191,.711,stone)
         B(s*3.071,27.437,.361,1.498,.17,.863,bracket)
         if(near)oval(s*3.084,27.632,.33,.377,.207,.329,stone)
         for(let t of pair)B(s*2.879+t*.128,26.856,.687,.082,.478,.09,cream)
      }
      B(.033,26.786,.194,4.758,.478,.727,red)
      B(.031,27.102,.164,2.647,.422,.534,red)
   }

   function princeRow(f){
      const a=f===0?-.563:levels[f-1],b=levels[f],h=b-a
      // Eleven punched bays and a three-opening shop return. The base
      // follows the rising street. The floor bands continue on one level.
      B(-5.121,a+h*.5,-.139,48.253,h-.019,.276,red)
      const width=47.852/11
      for(let j=0;j<11;j++){
         const x=18.768-(j+.5)*width,z=x-L
         const base=f?a+.293:grade(-half+z*skew,z)+.402
         const t=b-(f===0?.769:.622)
         if(t<base+.712){
            B(x,(a+b)*.5,.089,1.764,h-.039,.154,red)
            continue
         }
         const H=t-base,w=f===0?1.526:1.482
         P(x,base+H*.5,.042,w,H,glass)
         B(x,base-.075,.104,w+.243,.199,.288,stone)
         B(x,t+.072,.089,w+.231,.168,.238,brick)
         if(!near)continue
         B(x,t-.667,.107,w,.064,.045,soot)
         B(x,base+.43*H,.105,w,.059,.058,soot)
         for(let s of pair)B(x+s*.757,base+H*.5,.136,.049,H+.085,.151,0x582a22)
         if(f>0){
            arch(x,t-.032,w,.197,.166,0xaa4c35,6)
            for(let s of pair)B(x+s*.887,t-.011,.172,.184,.348,.224,edge)
         }else if(H>1.789){
            B(x,base-.289,.141,w,.318,.112,iron)
            for(let j=0;j<10;j++)B(x+.137*(j-4.5),base-.281,.203,.037,.41,.054,soot)
            for(let s of pair)B(x+s*.424,base+.223,.157,.041,.513,.097,soot)
         }
      }
      if(f===0){
         B(-5.196,4.675,.182,47.958,.098,.217,brick)
         if(near){
            for(let j=0;j<3;j++){
               const x=12.324-j*16.349
               R(x,.217,.171,x,25.892,.171,.058,0x442924,6)
               for(let i=0;i<6;i++)B(x,1.761+i*3.992,.134,.168,.072,.223,iron)
            }
         }
      }
      if(!f)return
      const x=L-5.185
      B(x,a+h*.5,-.119,10.467,h-.021,.237,stone)
      for(let j=0;j<3;j++){
         const u=x+(j-1)*2.436,H=h-(f===1?.708:.949)
         B(u,a+.31+H*.5,.084,2.247,H+.145,.105,umbr)
         P(u,a+.31+H*.5,.147,2.121,H,glass)
         B(u-1.218,a+.5*h,.157,.303,h-.031,.314,stone)
         B(u,a+.224,.151,2.472,.162,.319,cream)
         if(near){
            B(u,a+.31+H*.591,.175,2.136,.059,.056,iron)
            if(f>1)arch(u,a+H+.063,2.242,.216,.414,cream,8)
         }
      }
      for(let u of [L-.707,L-9.661]){
         B(u,a+h*.5,.071,1.425,h-.075,.447,red)
         for(let j=0;j<3;j++)B(u,a+.447+j*1.411,.167,1.436,.321,.388,edge)
         B(u,b-.292,.229,1.577,.521,.578,stone)
      }
      if(f===1||f===3)belt(x,b-.124,.147,10.439,.261,.548,edge)
      if(f===1&&near)awnings(x,3,7.308,8.636,.57)
   }
   function awnings(x,n,len,y,depth){
      const step=len/n
      for(let i=0;i<n;i++){
         const u=x+(i+.5-n*.5)*step,c=depth*.49
         B(u,y,.404+c,step-.161,.071,depth*1.156,F.muslin,0,.502)
         B(u,y-.291*depth-.091,.385+depth,step-.157,.205,.049,F.muslin)
         if(i===n-1||i===0)print('ari',u,y-.291*depth-.091,.418+depth,.801,.186)
         for(let s of pair)R(u+s*(step*.5-.082),y-.274*depth-.19,.316,u+s*(step*.5-.094),y-.294*depth,.391+depth,.017,moss,6)
      }
   }
   function shops(x,n,len,side=false,office=false){
      const step=len/n
      const fashion=side||!office&&x<0
      const name=fashion?'ari':'converse'
      const steel=fashion?0x645340:0x451f19
      for(let j=0;j<n;j++){
         const u=x+(j+.5-n*.5)*step
         const entry=!side&&!office&&(fashion?j===1:n===2)
         B(u,4.511,.127,step-.003,.969,.428,fashion?stone:bracket)
         B(u,3.843,.029,step-.004,.182,.217,soot)
         P(u,3.49,.075,step-.196,.546,near?pane:glass)
         B(u,3.166,.058,step-.043,.161,.193,steel)
         for(let s of j===0?pair:[1]){
            const X=u+s*.5*step
            if(n===2&&entry&&(j===0&&s===1))continue
            B(X,1.837,.044,.249,4.013,.311,stone)
            B(X,.277,.068,.318,.833,.412,edge)
            if(!near)continue
            B(X,3.896,.137,.459,.32,.411,cream)
            for(let t of pair)B(X+t*.078,2.012,.204,.036,2.726,.063,bracket)
            B(X,3.594,.179,.332,.298,.345,bracket)
            B(X,3.436,.193,.397,.112,.311,cream)
            if(!eco)for(let i=0;i<13;i++)B(X,1.011+i*.181,.206,.098,.101,.06,stone,0,0,.791)
         }
         if(!near){P(u,1.525,.107,step-.071,3.061,glass);continue}
         if(!entry){
            const height=office?2.608:2.849
            B(u,.225,.071,step-.018,.406,.255,stone)
            P(u,1.722,.063,step-.229,height,pane)
            frame(u,1.712,.116,step-.241,height,.128,steel,.059)
            if(office)B(u,1.706,-.148,step-.138,3.417,.11,iron)
         }
      }
      if(!near)return
      const W=n===2?1.948:1.021,X=n===2?x:x-.5*step
      if(!side&&!office&&(x<0||n===2)){
         for(let s of pair){
            // The transom stays intact. Both door leaves fold indoors.
            const span=n===2?1.34:.988
            if(n===2){
               P(X+s*1.739,1.583,.083,.791,3.049,pane)
               B(X+s*1.323,1.519,.077,.103,3.087,.123,steel)
            }
            G(X+s*min(1.361,W),0,-span*.5,s*H,()=>{
               plane(M.pane,0,1.598,.027,span,2.932)
               frame(0,1.598,.018,span,2.971,.107,steel,.087)
               B(0,.293,.011,span-.068,.438,.12,M.gilt)
               R(span*.363,.81,.141,span*.363,1.93,.141,.026,M.gilt,6)
            })
         }
         B(X,.028,.03,W*2,.103,.567,M.steel)
      }
      B(x,4.105,.199,len+.214,.124,.592,edge)
      B(x,4.934,.242,len+.218,.214,.589,stone)
      print(office?'crosby':name,x,4.511,.352,office?1.492:fashion?2.426:2.799,office?.679:.515)
      if(fashion)awnings(x,n,len,3.628,1.178)
   }
   function corner(){
      for(let x of columns){
         B(x,2.073,.007,1.418,5.743,.449,red)
         for(let j=0;j<3;j++)B(x,1.174+j*1.042,.117,1.454,.298,.361,edge)
         B(x,.287,.139,1.479,1.197,.413,edge)
         B(x,4.547,.167,1.578,.759,.476,stone)
         B(x,4.043,.212,1.593,.208,.527,edge)
         if(near)for(let s of pair){
            B(x+s*.294,4.48,.421,.504,.139,.094,bracket,0,0,s*.629)
            oval(x+s*.509,4.59,.419,.097,.1,.076,cream)
         }
      }
      for(let row of prism)shops(...row)
      prince(()=>{
         const x=L-5.185
         shops(x,3,7.308,true)
         for(let u of [L-.707,L-9.661]){
            B(u,2.181,.073,1.414,5.844,.399,red)
            for(let j=0;j<3;j++)B(u,1.181+j*1.042,.168,1.458,.297,.273,edge)
            B(u,.336,.148,1.474,1.131,.419,stone)
            B(u,4.559,.174,1.527,.756,.483,stone)
            B(u,4.067,.199,1.558,.172,.468,cream)
         }
      })
      if(!near)return
      G(-14.128,0,.365,0,()=>{
         R(.032,4.579,.067,.043,7.979,2.971,.041,M.steel,8)
         oval(.04,8.012,2.989,.074,.089,.087,M.gilt)
         // A folded woven flag. Both faces read from the hoist.
         const span=2.241
         for(let i=0;i<13;i++){
            const a=i/13,b=(i+1)/13,z=.486+span*a
            const u=.148*sin(a*2*PI),v=.148*sin(b*2*PI)
            const angle=atan2(v-u,span/13)
            const screen=hypot(v-u,span/13)
            const [x,t,X,T]=F.rect.flag
            for(let s of pair)plane(F.paper,(u+v)*.5+s*.009,5.914+(a-.5)*.412,z+span/26,
               screen+.011,2.073,s*H+angle,0,0,s>0?[x+(X-x)*(1-b),t,x+(X-x)*(1-a),T]:[x+(X-x)*a,t,x+(X-x)*b,T])
         }
      })
   }
   function crosby(){
      B(.054,14.152,-.137,31.501,26.157,.259,red)
      for(let i=0;i<6;i++){
         const y=4.316+i*3.652
         for(let j=0;j<9;j++){
            const x=(j-4)*3.409,H=i?2.483:2.979
            if(!i&&abs(x)<4.941)continue
            P(x,y+H*.5,.068,1.924,H,glass)
            B(x,y-.099,.114,2.172,.19,.399,edge)
            if(!near)continue
            B(x,y+H*.61,.121,1.973,.073,.054,iron)
            arch(x,y+H,1.959,.166,.217,brick,8)
         }
      }
      B(0,5.753,.134,9.883,3.449,.256,soot)
      B(0,7.501,.391,10.338,.236,1.052,bracket)
      if(near){
         print('crosby',0,6.773,.281,1.468,.756)
         for(let s of pair)for(let i=0;i<2;i++){
            const x=s*(1.182+i*2.248)
            P(x,5.489,.295,2.089,2.546,glass)
            frame(x,5.529,.323,2.174,2.655,.167,edge)
         }
      }
      headTrim(31.264,true)
   }

   function plant(x,z,size=1){
      G(x,0,z,0,()=>{
         turned('figPot',[[.241,.044],[.313,.683],[.328,.709],[.319,.756],[.284,.754],[.277,.636]],0,0,0,0x433c33,11)
         R(0,.656,0,0,.711,0,.284,0x33261d,10)
         R(0,.704,0,-.057,2.349*size,.029,.038,0x725133,6)
         const N=eco?8:14
         for(let i=0;i<N;i++){
            const a=i*2.399,y=(1.154+i*.821/N)*size,d=.23+.118*sin(i*.61)
            G(0,0,0,a,()=>{
               R(0,y,0,d,y+.294,.017,.012,0x5b552b,5)
               oval(d+.129,y+.348,.018,.249,.069,.089,i%2?0x39572e:0x5c7339,0,.46)
               oval(d+.031,y+.366,.073,.126,.053,.076,0x38512a,.891,.95)
            })
         }
         plane(M.shade,0,.019,0,1.72,1.71,0,-H)
      })
   }
   function rack(x,z,a,j){
      G(x,0,z,a,()=>{
         for(let s of pair){
            B(1.371*s,1.042,0,.044,1.967,.046,iron)
            B(1.373*s,.058,.031,.137,.065,.779,soot)
         }
         R(-1.414,2.021,0,1.414,2.021,0,.031,M.steel,6)
         plane(M.shade,0,.016,.043,3.951,1.819,0,-H)
         for(let i=0;i<13;i++){
            const u=(i-6)*.193,h=.998+.072*sin(j*4+i*.123),color=clothes[(j+floor(i/5))%clothes.length]
            G(u,0,.037,.129*sin(i),()=>{
               R(0,1.818,0,0,2.04,0,.013,M.gilt,5)
               R(0,1.83,0,0,1.711,.201,.027,oak,5)
               B(0,1.229,.027,.103,h,.449,color,0,.071)
               B(0,1.706,.028,.128,.157,.491,color)
               B(0,1.35,.291,.086,.777,.096,color,0,-.095)
               if(i%5===2)B(.021,1.442,.346,.078,.142,.023,linen)
            })
         }
      })
   }
   function display(x,z,j,a){
      G(x,0,z,a,()=>{
         if(j%3===0){rack(0,0,0,j);return}
         B(0,.091,.001,2.476,.143,1.214,iron)
         B(0,.428,.021,2.461,.682,1.187,oak)
         B(0,.832,0,2.584,.144,1.277,birch)
         print('wood',0,.45,.618,2.424,.662)
         plane(M.shade,0,.019,0,3.693,2.479,0,-H)
         for(let n=0;n<4;n++)for(let side of pair){
            const X=(n-1.5)*.577,t=3+((j+n+side)%3),color=clothes[(abs(j+n+side))%clothes.length]
            for(let i=0;i<t;i++)B(X+.013*cos(j*n+i),.949+i*.092,side*.296,.507,.087,.462,color,.05*cos(i*.913))
            B(X,.959+(t-.41)*.092,side*.297,.171,.019,.071,linen)
         }
      })
   }
   function lounge(x,z,dir){
      G(x,0,z,dir,()=>{
         B(0,.019,0,3.231,.027,4.538,0x6c533c)
         for(let j=0;j<4;j++){
            const X=(j-1.5)*.687
            B(X,.326,-1.024,.658,.471,.938,0x55412a)
            oval(X,.534,-1.081,.423,.157,.515,0x6b5636)
            oval(X,.813,-1.422,.441,.407,.239,0x5c492d)
         }
         R(0,.141,.219,0,.553,.219,.226,F.warm,9)
         oval(0,.577,.219,.933,.053,.538,F.warm)
         for(let j=0;j<3;j++)B(-.17,.649+j*.052,.168,.463,.048,.302,j%2?linen:soot,j*.076)
         for(let s of pair)G(s*.885,0,1.596,PI-.31*s,()=>{
            for(let i of pair)for(let l of pair)B(i*.294,.186,l*.303,.084,.348,.085,walnut)
            B(0,.349,.022,.831,.122,.788,oak)
            oval(0,.44,.028,.429,.131,.447,0x534f38)
            oval(0,.737,-.293,.439,.341,.18,0x635c3a)
            for(let s of pair)oval(.336*s,.608,.034,.101,.146,.396,0x554c38)
         })
      })
   }
   function walls(){
      B(-8.331,4.534,-40.126,13.217,9.464,.241,walnut)
      B(-2.544,2.412,-20.077,.269,4.813,40.067,S.plaster)
      B(-14.673,2.181,-25.028,.183,5.517,30.164,S.plaster)
      B(-14.592,6.906,-25.019,.216,5.475,30.133,oak)
      B(14.339,4.514,-20.079,.283,9.93,39.919,S.plaster)
      B(5.226,4.452,-40.101,17.942,9.783,.287,oak)
      B(-.098,9.391,-20.017,29.633,.187,40.024,S.plaster)
      B(-8.582,retail-.136,-20.021,12.414,.271,39.889,F.warm)
      B(5.917,retail-.144,-19.988,16.913,.244,39.823,iron)
      B(-14.552,1.827,-9.966,.417,4.178,1.082,S.plaster)
      B(-14.884,2.113,-.82,.434,4.571,1.503,edge)
      // The escalator has a clear upper opening. Rails guard the
      // lateral seams from both directions and leave a wide landing.
      const cutA=run.x-1.222,cutB=run.x+1.222
      function slab(l,r,z,t){
         const h=top-.151
         B((l+r)*.5,h,(z+t)*.5,r-l,.297,abs(t-z),F.warm)
         plane(F.plaster,(l+r)*.5,h-.16,(z+t)*.5,r-l,abs(t-z),0,H,0,[0,abs(t-z)*.489,(r-l)*.511,0])
      }
      slab(-14.683,cutA,-40.112,-.186);slab(cutB,14.489,-40.087,-.159)
      slab(cutA,cutB,-40.079,end-.077);slab(cutA,cutB,run.z+.442,-.164)
      plane(F.plaster,.021,9.279,-20.063,28.821,39.75,0,H,0,[0,17.619,13.439,0])
      for(let j=0;j<11;j++)B(-8.62,.053,-1.907-j*3.557,11.898,.007,.013,0xaf9e85)
      for(let x of [-11.939,-9.011,-6.158])B(x,.054,-20.043,.013,.007,39.914,0xb3a58d)
   }
   function stairs(){
      const {x,z,tread:t,n}=run,h=storey/n
      const floor=retail
      for(let i=0;i<n;i++){
         const Z=z-(i+.5)*t,Y=floor+(i+1)*h
         B(x,Y-.116,Z,1.663,.232,t+.003,0x3b3837)
         B(x,Y-.003,Z+t*.41,1.641,.007,.037,0xc5b377)
         for(let j=0;j<3;j++)B(x,Y-.008,Z+t*(-.38+j*.256),1.644,.024,.036,0x777773)
      }
      const mid=z-.5*t*n,slope=atan2(storey,t*n),span=hypot(storey,t*n)
      for(let s of pair){
         B(x+s*1.003,floor+.5*storey+.264,mid,.308,1.274,span+.857,0x434240,0,slope)
         B(x+s*.934,floor+.5*storey+1.013,mid,.159,.101,span+.193,iron,0,slope)
         B(x+s*.839,floor+.5*storey+.869,mid,.039,.087,span+.096,M.cool,0,slope)
         B(x+s*1.174,top+.624,mid+.273,.082,1.246,z-end+.397,M.steel)
         B(x+s*1.182,top+1.158,mid+.255,.118,.097,z-end+.485,iron)
      }
      B(x,top+.584,z+.412,2.368,1.137,.116,oak)
      B(x,top+1.171,z+.431,2.433,.089,.152,birch)
      B(x,top-.059,end-.023,1.738,.117,.186,M.steel)
   }
   function stockFloor(upper){
      const y=upper?top:retail
      G(0,y,0,0,()=>{
         let col=upper?0x463f39:iron
         for(let x of [-12.754,-6.486,...(upper?[1.083,7.293,12.171]:[])]){
            for(let z of tiers){
               R(x,.11,z,x,4.193,z,.122,col,9)
               turned('columnFoot',[[.212,.01],[.209,.148],[.145,.198],[.179,.275],[.134,.336]],x,0,z,col,9)
               turned('columnHead',[[.131,3.963],[.146,4.171],[.244,4.265],[.247,4.376]],x,0,z,col,9)
               B(x,4.367,z,.591,.159,.559,col)
               plane(M.shade,x,.011,z,1.27,1.216,0,-H)
            }
         }
         for(let x of upper?[-12.911,-8.313,-2.606,2.97,7.536,12.408]:[-12.913,-8.322,-6.366]){
            const height=upper?4.015:4.156
            B(x,height,-20.088,.183,.242,38.455,iron)
            for(let i=0;i<16;i++){
               const z=-1.723-i*2.37
               R(x,height-.295,z,x,height-.084,z,.081,soot,6)
               R(x,height-.303,z,x,height-.277,z,.078,M.cool,6)
            }
         }
         if(upper){
            for(let [i,[x,z]] of salons.entries())display(x,z,i+2,H)
            for(let i=0;i<5;i++)rack(13.651,-3.701-i*4.014,-H,i+4)
            lounge(-10.189,-27.379,H)
            lounge(9.898,-20.627,-H)
            plant(-12.616,-25.309,.988)
            plant(7.816,-22.578,.994)
         }else{
            for(let [i,[x,z]] of exhibit.entries())display(x,z,i+3,H)
            for(let i=0;i<7;i++)rack(-14.085,-12.641-i*3.702,H,i+4)
            lounge(-5.41,-34.811,-H)
            plant(-4.9,-31.875,1.123)
            plant(-13.606,-8.811,1.127)
            for(let i=0;i<4;i++)rack(-3.102,-20.971-i*3.229,-H,i+6)
            for(let x of [-12.071,-6.387]){
               B(x,1.534,-1.147,1.264,2.915,.319,soot)
               print('inside',x,1.873,-.958,1.183,1.521,0,0,0,F.lit)
               B(x,.441,-.829,1.421,.854,.694,walnut)
            }
            print('wood',-8.311,2.113,-39.976,11.897,4.087)
            print('inside',-8.282,2.618,-39.923,3.426,1.619)
            B(-8.621,.598,-38.092,7.753,1.196,.96,walnut)
            B(-8.625,1.226,-38.099,7.864,.09,1.053,M.gilt)
            for(let s of pair)B(-8.651+2.004*s,1.543,-38.193,.618,.493,.067,iron,0,-.176)
         }
      })
   }

   function cafe(){
      G(5.176,top,-31.265,0,()=>{
         const copper=0x975a3b
         B(0,.021,.721,16.414,.037,15.742,0xa08e74)
         B(0,.054,1.722,14.736,.028,9.283,0xb5aa94)
         B(0,.594,-4.41,12.177,1.172,1.306,0x97694a)
         B(0,1.203,-4.402,12.324,.108,1.433,cream)
         B(0,.194,-3.719,12.179,.078,.053,copper)
         B(0,.943,-3.713,12.206,.036,.057,M.spark)
         for(let i=0;i<86;i++)B((i-42.5)*.139,.591,-3.741,.061,.786,.042,oak)
         B(0,1.944,-7.32,13.62,3.837,.275,S.plaster)
         print('wood',0,1.963,-7.161,13.387,3.641)
         print('bar',0,3.182,-7.129,3.521,.874,0,0,0,F.lit)
         for(let s of pair)print('menu',s*4.207,2.467,-7.111,4.11,1.091,0,0,0,F.lit)
         for(let j=0;j<4;j++){
            const Y=1.183+j*.372
            B(0,Y,-6.918,3.851,.055,.507,oak)
            for(let i=0;i<12;i++)B((i-5.5)*.271,Y+.179,-6.943,.178,.278,.166,i%3?0xddbb8e:0x543927)
         }
         B(-1.352,1.518,-4.393,1.569,.536,.728,iron)
         B(-1.357,1.648,-4.037,1.592,.221,.133,M.steel)
         for(let i=0;i<5;i++)R(-1.936+i*.271,1.786,-4.383,-1.936+i*.271,1.978,-4.383,.083,S.plaster,7)
         for(let i=0;i<3;i++){
            const x=2.167+i*.915
            for(let j=0;j<2;j++){
               const Y=1.291+j*.233
               B(x,Y,-4.307,.921,.046,.728,cream)
               for(let a=0;a<3;a++)for(let dx of pair)oval(x+dx*.214,Y+.087,-4.526+a*.217,.151,.073,.09,[0xb66a2e,0x9a5c2f,0xd29450][i])
            }
            for(let s of pair)B(x+.437*s,1.601,-4.113,.032,.643,.077,M.gilt)
         }
         plane(M.pane,3.067,1.612,-3.979,2.873,.588)
         B(3.024,1.921,-4.218,2.892,.054,.681,M.gilt)
         for(let i=0;i<6;i++){
            const x=(i-2.5)*2.061
            R(x,3.113,-4.407,x,4.456,-4.407,.012,iron,5)
            oval(x,2.923,-4.407,.177,.227,.177,S.downlight)
            R(x,3.051,-4.407,x,3.181,-4.407,.151,M.gilt,9)
         }
         for(let [i,[x,z]] of [[-5.19,1.186],[-.665,.717],[4.434,1.389],[-4.686,4.48],[4.292,4.633]].entries()){
            R(x,.147,z,x,.883,z,.113,walnut,8)
            R(x,.839,z,x,.93,z,.701,F.warm,16)
            R(x,.086,z,x,.173,z,.402,copper,9)
            R(x-.231,.931,z,x-.231,1.109,z,.069,linen,7)
            B(x+.171,.948,z-.201,.286,.026,.169,0x7b5139,0,0,.011)
            for(let s of pair){
               const X=x+.953*s
               R(X,.189,z,X,.493,z,.094,walnut,6)
               oval(X,.483,z,.362,.137,.346,0xa86c44)
               oval(X+.264*s,.737,z,.141,.333,.392,0x92603b)
               R(X,.088,z,X,.129,z,.281,M.gilt,8)
               if((s+i)%3===0)actor(X,z,-H*s,'browse',.466,.084)
            }
            plane(M.shade,x,.075,z,3.731,2.336,0,-H)
         }
         for(let i of pair)plant(i*7.094,-3.527,1.174)
         actor(-.416,-5.583,.065,'clerk',0,.046)
         actor(1.883,-5.613,-.48,'clerk',0,.047)
         actor(2.416,-2.826,2.986,'browse',0,.071)
      })
   }
   function converseShop(portion){
      const ebony=0x222023
      function chuck(x,y,z,a,color,detail=false){
         G(x,y,z,a,()=>{
            B(.011,.021,.012,.316,.042,.12,linen)
            B(-.002,.074,.011,.276,.071,.113,color)
            B(-.064,.128,.006,.151,.162,.111,color,0,0,-.051)
            if(!detail&&eco)return
            B(.033,.117,.007,.091,.107,.112,color,0,0,.613)
            B(.127,.067,.009,.076,.061,.115,light)
            if(!detail)return
            R(-.074,.166,.061,-.074,.166,.079,.034,cream,7)
            B(.015,.031,.074,.301,.008,.011,0x7d3027)
            for(let i=0;i<4;i++)B(-.009+i*.023,.185-i*.019,.008,.012,.012,.119,cream,0,0,.259)
         })
      }
      const tones=[0x282629,0xb1261e,0x324658,0xbb995d,0x294142,0x703437]
      G(0,retail,0,0,()=>{
         if(portion===0){
            // A short pair of steps, clear of the front door swing.
            B(5.841,.011,-1.783,16.656,.041,3.437,iron)
            B(5.936,.078,-3.541,16.57,.176,.449,ebony)
            B(5.942,.244,-3.991,16.57,.198,.453,ebony)
            for(let i=0;i<2;i++)B(5.937,.181+i*.164,-3.338-i*.449,16.523,.013,.054,M.cool)
            B(5.956,.168,-22.061,16.637,.346,35.744,ebony)
            P(5.969,.351,-22.051,16.504,35.674,k.finish('granite'),0,-H)
            B(5.881,4.32,-20.136,16.638,.179,39.872,ebony)
            B(2.231,4.053,-20.15,4.351,.116,39.443,S.plaster)
            for(let j=0;j<15;j++)for(let x of [.391,4.037,9.676,12.697]){
               const z=-1.838-2.551*j
               B(x,4.054,z,.269,.188,.516,iron)
               for(let s of pair)R(x,3.913,z+.117*s,x,3.964,z+.117*s,.078,M.cool,6)
            }
            for(let z of tiers)for(let x of [2.49,10.643]){
               R(x,.487,z,x,4.316,z,.178,S.plaster,11)
               R(x,.362,z,x,.611,z,.263,iron,9)
            }
         }else if(portion===1){
            // Historic shoe wall. Individual high tops make the stripes.
            B(6.954,1.988,-1.419,9.494,3.872,.263,iron)
            for(let j=0;j<11;j++){
               const y=.421+j*.293
               B(6.897,y,-1.603,9.38,.027,.242,M.steel)
               for(let i=0;i<22;i++){
                  const col=i>12&&j>4?0x263853:j%2?0xf0eada:0xb63221
                  chuck(2.811+i*.389,y+.016,-1.667,PI,col)
               }
            }
         }else if(portion===2){
            for(let i=0;i<8;i++)G(13.664,0,-5.32-i*4.14,-H,()=>{
               const w=4.039
               B(0,2.006,0,w,3.148,.328,i%2?ebony:walnut)
               for(let j=0;j<5;j++){
                  const y=.724+j*.537
                  B(0,y,.347,w-.067,.059,.493,j%2?oak:iron)
                  for(let n=0;n<7;n++)chuck((n-3)*.519,y+.034,.466,.149,tones[(i+j+n)%6],!eco&&j===1&&i<4)
               }
            })
         }else{
            for(let [i,[x,z]] of displays.entries())G(x,.369,z,0,()=>{
               B(0,.426,0,1.57,.766,2.537,ebony)
               B(0,.849,0,1.718,.123,2.62,i%2?oak:M.steel)
               for(let j=0;j<4;j++)for(let s of pair){
                  if(i%2)chuck(.497*s,.919,(j-1.5)*.54,-s*.436,tones[(i+j+2+s)%6],true)
                  else for(let l=0;l<3;l++)B(.426*s,.962+l*.091,(j-1.5)*.593,.633,.079,.521,clothes[(j*3+i+l)%clothes.length])
               }
            })
            G(4.256,.355,-37.268,0,()=>{
               B(0,1.949,0,12.137,3.847,.267,walnut)
               for(let s of pair)for(let i=0;i<7;i++){
                  const y=.431+i*.438
                  B(3.613*s,y,.341,4.134,.081,.483,oak)
                  for(let j=0;j<6;j++)chuck(3.632*s+(j-2.5)*.602,y+.041,.394,.189,tones[(i+j)%6])
               }
               B(0,2.415,.164,2.855,2.282,.219,iron)
               print('board',0,2.416,.281,2.768,2.174,0,0,0,F.lit)
               for(let s of pair)B(0,.55,3.596+1.96*s,4.452,.133,.592,oak)
               for(let s of pair)for(let t of pair)B(s*1.871,.278,3.594+t*1.96,.083,.516,.498,iron)
            })
            for(let j=0;j<6;j++){
               const z=-6.275-4.65*j
               G(-1.845,.366,z,H,()=>{
                  rack(0,0,0,j+2)
                  print('converse',0,2.487,-.254,1.475,.401)
               })
            }
            B(5.237,.892,-28.689,10.937,1.101,1.134,iron)
            B(5.211,1.497,-28.713,11.073,.113,1.302,birch)
            B(4.876,1.761,-28.49,.641,.394,.099,ebony)
            for(let l of [-1,1])actor(5.171+2.483*l,-29.536,.107,'clerk',0,.375)
         }
      })
   }
   function gallery(){
      G(0,top,0,0,()=>{
         B(.179,1.762,-37.611,3.767,3.677,.182,walnut)
         for(let j=0;j<5;j++){
            const x=(j-2)*2.186-8.913
            B(x,1.911,-37.436,2.078,3.807,.264,oak)
            print('wood',x,1.919,-37.277,2.055,3.727)
            B(x,1.732,-37.224,1.578,3.089,.107,0x777060)
            frame(x,1.726,-37.112,1.69,3.152,.129,S.downlight,.083)
            B(x,1.777,-37.146,1.469,2.926,.093,0xc1b199)
            B(x+.129,1.835,-37.089,.049,2.721,.039,0x927558)
         }
         lounge(-7.546,-33.041,.012)
         for(let s of pair)plant(-8.656+s*5.102,-35.251,1.059)
         B(-8.372,.012,-35.617,10.557,.021,6.927,0x423c36)
      })
      for(let [x,z,a] of [[-8.913,-38.722,.031],[-12.481,-16.613,2.157],[-9.972,-5.887,1.652],
         [-6.794,-26.472,.326],[-9.145,-28.262,.337],[-10.711,-15.436,.924],[-4.457,-7.114,2.941]]){
         actor(x,z,a,z< -37?'clerk':'browse',0,retail)
      }
      for(let [x,z,a] of [[-8.965,-5.946,-1.727],[-7.722,-13.07,-1.137],[3.643,-9.276,-1.256],
         [2.123,-19.837,-1.729],[-9.249,-30.782,-2.169],[10.236,-9.151,1.311]]){
         actor(x,z,a,'browse',0,top)
      }
      for(let [x,z,a] of [[3.163,-4.677,.438],[7.686,-15.699,1.339],[11.713,-18.122,1.407],
         [1.379,-14.662,-1.514],[12.507,-11.716,1.322],[3.584,-25.759,1.884]]){
         actor(x,z,a,'browse',0,retail+.36)
      }
   }
   body()
   const jobs=[]
   for(let i=0;i<5;i++)jobs.push(function arcades(){crossFront(i,true)})
   for(let i=0;i<6;i++)jobs.push(function princeBays(){prince(()=>princeRow(i))})
   jobs.push(function parapet(){headTrim(30.023);gable();prince(()=>headTrim(length,true))},
      corner,function crosbyWall(){back(crosby)})
   if(near)jobs.push(walls,stairs,function retailFloor(){stockFloor(false)},function upperFloor(){stockFloor(true)},gallery,cafe,
      function court(){converseShop(0)},function flag(){converseShop(1)},
      function shoes(){converseShop(2)},function fitting(){converseShop(3)})
   phases(k,...jobs)
}

function walk(u,v,eye){
   if(v>-.001||v< -39.903||u< -14.511||u>14.259)return
   if(abs(u-run.x)<1.115&&v<=run.z&&v>end)
      return retail+storey*min(1,(1+floor((run.z-v)/run.tread))/run.n)
   if(eye>top+.207)return top
   return u< -2.539||v> -3.315?retail:retail+(v> -3.766?.17:.346)
}
function valid(u,v,eye){
   if(v>-.004||v< -length||u< -half+skew*v||u>14.987)return
   if(u< -13.201||u>12.841||v< -37.079)return false
   const upper=eye>top+.207,stair=abs(u-run.x)
   if(v> -1.677)return !upper&&(abs(u-aritzia)<.765||abs(u-converse)<1.034)
   if(stair<1.426&&v<run.z+.694&&v>end-.274){
      if(stair>.704)return false
      if(v>run.z&&upper||v<=end&&!upper)return false
   }
   if(upper){
      if(v< -34.019)return false
      if(u> -2.838&&v< -33.918)return false
      for(let [x,z] of [[-.014,-30.079],[4.511,-30.548],[9.61,-29.876],[.49,-26.785],[9.468,-26.632]])
         if(abs(u-x)<1.624&&abs(v-z)<.994)return false
      if(abs(u-9.898)<2.587&&abs(v+20.627)<1.695)return false
      if(abs(u+10.189)<2.581&&abs(v+27.379)<1.702)return false
      if(abs(u+7.546)<1.782&&abs(v+33.041)<2.624)return false
      for(let [x,z] of salons)if(abs(u-x)<.906&&abs(v-z)<1.779)return false
   }else if(u< -2.543){
      if(u> -2.984||u> -3.991&&v< -18.998)return false
      if(v> -2.163&&(abs(u+12.071)<.998||abs(u+6.387)<1.098))return false
      if(abs(u+5.41)<2.561&&abs(v+34.811)<1.796)return false
      if((u+4.9)**2+(v+31.875)**2<.444)return false
      for(let [x,z] of exhibit)if(abs(u-x)<.974&&abs(v-z)<1.778)return false
   }else{
      if(u< -1.016||v< -27.697)return false
      if(v> -2.137&&u>1.823)return false
      for(let [x,z] of displays)if(abs(u-x)<1.093&&abs(v-z)<1.561)return false
   }
   for(let z of tiers)if(abs(v-z)<.411){
      if(upper){
         for(let x of [-12.754,-6.486,1.083,7.293,12.171])
            if((x-u)**2+(v-z)**2<.161)return false
      }else for(let x of [-12.754,-6.486,2.49,10.643])
         if((x-u)**2+(v-z)**2<.181)return false
   }
   return true
}
register({name:'sohoAritzia',bin:'1007567',num:560,x:172.19,z:-290.95,a:-H,w:30.03,d:length,h:31.24,
   label:['Aritzia','560 Broadway'],entry:aritzia,door:1.904,whole:true,walk,valid,build,
   threshold:(u,v)=>(abs(u-aritzia)<.765||abs(u)<1.034)&&v>-.21&&v<.567})
pavingVoids.push([172.576,-305.482,212.009,-276.914])
}
}

// Broadway × Prince is missing from the original twelve side-street
// signals and the four ordinary MTA stairs are inside the pilot mask.
{
const entrances=[
   [145.12,-308.47,'subway',0,['Prince St','R W',1]],
   [145.12,-321.53,'subway',0,['Prince St','R W',1]],
   [174.88,-308.47,'subway',PI,['Prince St','R W',1]],
   [177.77,-319.94,'subway',PI+.0417,['Prince St','R W',1]]
]
const posts=[[150.24,-308.71],[150.24,-321.29],[169.76,-308.71],[169.76,-321.29]]
function boards(k){
   if(k.shared.sohoBoards)return k.shared.sohoBoards
   const map=k.tex(512,512,c=>{
      c.textBaseline='middle'
      for(let i=0;i<2;i++){
         const y=i*128
         c.fillStyle='#391b0f';c.fillRect(0,y,512,128)
         c.fillStyle='#f9eee4';c.fillRect(6,y+5,499,118)
         c.fillStyle='#74351e';c.fillRect(11,y+10,489,108)
         c.textAlign='left';c.fillStyle='#fff9f3'
         c.font='bold 72px Arial';c.fillText(i?'Prince':'Broadway',25,y+66,388)
         c.font='bold '+(i?46:26)+'px Arial';c.fillText(i?'St':'',280,y+61,71)
         c.textAlign='right';c.font='bold 23px Arial';c.fillText(i?'86':'565',476,y+92)
         c.fillRect(387,y+33,88,4)
         c.fillRect(387,y+39,88,4)
         for(let j=0;j<7;j++)c.fillRect(391+j*13,y+46,5,18)
      }
      for(let i=0;i<2;i++){
         const y=256+i*128
         c.fillStyle='#131211';c.fillRect(0,y,512,128)
         c.strokeStyle='#f2efe6';c.lineWidth=4;c.strokeRect(6,y+6,500,116)
         c.save()
         c.translate(i?508:4,y+64);if(i)c.scale(-1,1)
         c.beginPath();c.moveTo(36,-37);c.lineTo(388,-37);c.lineTo(388,-51)
         c.lineTo(466,0);c.lineTo(388,51);c.lineTo(388,37);c.lineTo(36,37);c.closePath()
         c.fillStyle='#fcf8ee';c.fill();c.restore()
         c.fillStyle='#101111';c.textAlign='center';c.font='900 68px Arial'
         c.fillText('ONE WAY',i?279:233,y+68,331)
      }
   })
   return k.shared.sohoBoards=new k.T.MeshStandardMaterial({map,roughness:.713,emissiveMap:map,emissive:0x544c45})
}
const [lon,lat]=CityGeo.inverse(160,-315)
sites.sohoPrinceTransit={lon,lat,north:CityGeo.theta/CityGeo.radians,w:39.5,depth:23,h:12.1,absoluteY:true,nearRange:146,midRange:364,phased:true,
   init(k){
      for(let [x,z] of entrances)if(x<172.2)for(let j=0;j<=6;j++)k.block(x+(j-3)*.449,z,.769)
      for(let [x,z] of posts)k.block(x,z,.182)
   },
   block(u,v){
      // East of x=172.2 the same rail sits on the general city grid.
      if(u<12.199||u>20.075||abs(v)>7.57)return false
      if(v>0)return abs(u-14.88)<2.255&&abs(v-6.53)<.943
      const x=u-17.77,z=v+4.94
      return abs(x-.0417*z)<2.262&&abs(z+.0417*x)<.939
   },
   build(k,b,lod=0){
      const {T,box:B,rod:R,group:G}=k,{plane,turned,mesh,m}=tools(k)
      const base=k.sohoGrade??k.height?.(160,-315)??0
      const near=!lod,steel=0x918e86,gold=0xd78a1b,black=0x141617
      const heads=k.shared.signalHeads,M=near&&glazing(k),sheet=near&&boards(k)
      function stairs(){
         // Use the borough renderer, including its parallax stair shader.
         // This landmark owns its copies of the buffers. Store the shared
         // material and atlas only once for the lifetime of the district.
         if(!window.CityEntrances||!near)return
         const key='princeStreetStairs'
         if(!k.shared[key]){
            const host=new T.Group(),engine=window.CityEntrances({T,eco:k.eco,height:k.height})
            engine.tile(entrances,host,0)
            k.shared[key]=host.children[0]
         }
         const master=k.shared[key]
         if(!master)return
         const row=master.clone()
         row.geometry=master.geometry.clone()
         k.parent.add(row)
      }
      function sign(which,x,y,z,a){
         const street=which<2,w=street?1.061:.943,h=street?.267:.243
         const rect=index=>[.004,.996-.25*index,.996,.754-.25*index]
         G(x,y,z,a,()=>{
            B(0,0,0,w+.023,h+.021,.028,steel)
            plane(sheet,0,0,.022,w,h,0,0,0,rect(which))
            plane(sheet,0,0,-.022,w,h,PI,0,0,rect(street?which:5-which))
         })
      }
      function lens(axis,n,x,y,z){
         if(!heads)return
         const [u,v,w,h]=heads.slot(axis,n)
         if(n>2){
            plane(heads.material,x,y,z,.199,.385,0,0,0,[u,v+h,u+w,v]);return
         }
         const key='light'+axis+'-'+n
         if(!mesh[key]){
            const g=mesh[key]=new T.CircleGeometry(.123,12),a=g.attributes.uv
            for(let i=0;i<a.count;i++)a.setXY(i,u+a.getX(i)*w,v+a.getY(i)*h)
         }
         k.add(mesh[key],heads.material,m.makeTranslation(x,y,z))
      }
      function signal(axis,dir,y,arm){
         G(0,y,0,dir,()=>{
            B(arm*.5,-.284,0,abs(arm)+.031,.079,.114,steel)
            B(arm,.053,0,.079,.776,.105,steel)
            R(0,-.781,.027,arm*.87,-.326,.027,.031,steel,5)
            B(arm,0,.141,.39,1.138,.193,gold)
            B(arm,0,.251,.327,1.085,.046,black)
            for(let i=0;i<3;i++){
               const y=.352*(1-i)
               R(arm,y,.268,arm,y,.307,.144,black,12)
               lens(axis,i,arm,y,.316)
               if(near){
                  B(arm,y+.129,.417,.197,.029,.268,gold,0,.049)
                  for(let t of pair)B(arm+t*.116,y+.091,.415,.031,.121,.236,gold,0,.311,t*.514)
               }
            }
         })
      }
      function walkBox(axis,dir,t){
         G(0,2.477,0,dir,()=>{
            for(let y of [-.172,.172])R(0,y,0,t*.311,y,.098,.035,steel,6)
            B(t*.406,0,.141,.508,.465,.199,gold)
            B(t*.406,0,.248,.459,.419,.033,black)
            B(t*.406,.218,.292,.534,.049,.307,gold)
            for(let s of pair)B(t*.406+s*.222,.006,.282,.031,.383,.143,gold)
            lens(axis,3,t*.406-.097,0,.269);lens(axis,4,t*.406+.097,0,.269)
         })
      }
      function post(x,z){
         const s=x>160?1:-1,r=z>-315?1:-1
         G(x,base,z,0,()=>{
            const tall=s===1&&r===-1
            R(0,.031,0,0,tall?8.786:4.854,0,.089,steel,9)
            turned('foot',[[.171,-.177],[.173,.077],[.179,.223],[.126,.298],[.093,.412]],0,0,0,0x716e62,8)
            if(tall){
               R(0,8.653,0,-2.642,9.062,.142,.066,steel,7)
               R(0,7.949,0,-1.953,8.877,.128,.038,steel,5)
               B(-2.528,8.972,.139,.879,.154,.32,0x636468)
               B(-2.528,8.873,.143,.791,.067,.312,linen)
            }
            if(!near)return
            plane(M.shade,.001,.011,.043,1.091,.994,0,-H)
            for(let h of [.218,3.253,3.517,3.925,4.273,4.706])R(0,h,0,0,h+.039,0,.107,0xb2b2ab,8)
            sign(0,-.167*s,4.318,0,-s*H)
            sign(1,0,3.973,-.174*r,r>0?PI:0)
            sign(r>0?2:3,.049,3.567,-r*.157,r>0?PI:0)
            sign(s>0?2:3,-s*.154,3.259,.043,-s*H)
            walkBox(0,-s*H,s*r)
            walkBox(1,r>0?PI:0,-s*r)
            if(r===1)signal(1,PI,s===-1?4.053:4.263,s*1.127)
            if(s===-1)signal(0,H,r>0?4.371:4.266,r*1.187)
         })
      }
      phases(k,stairs,function west(){post(...posts[0]);post(...posts[1])},
         function east(){post(...posts[2]);post(...posts[3])})
   }
}
}

// Broadway and Spring. Shop plates use the straightened pilot's Broadway
// datum, then meet the angled exterior city pavement along Spring Street.
{
const frost=0xe4e1d6,alabaster=0xd8cbb9,cocoa=0x533c2e,smoke=0x3a3431,pewter=0x8f8e86
const colorway=[0x2e2b2c,0x323b49,0xc1b499,0xebeddc,0x5f6461,0x452126,0x37272c,
   0x967c72,0x9fa9b5,0x273244,0xd7c6b0,0x285350,0x28272b,0x743127]
function springGraphics(k){
   if(k.shared.springGraphics)return k.shared.springGraphics
   const T=k.T,r=k.rng(120341),rect={}
   const sheet=k.tex(1024,1024,c=>{
      const area=(id,x,y,w,h,fill,body)=>{
         rect[id]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         c.fillStyle=fill;c.fillRect(0,0,w,h);body(w,h);c.restore()
      }
      function label(s,x,y,w,n,col='#fff',face='Arial',weight=''){
         c.textAlign='center';c.textBaseline='middle'
         c.fillStyle=col;c.font=weight+' '+n+'px '+face;c.fillText(s,x,y,w)
      }
      function disc(x,y,n,t){
         c.fillStyle=t;c.beginPath();c.arc(x,y,n,0,2*PI);c.fill()
      }
      area('lulu',0,0,512,93,'#141416',()=>{
         disc(61,47,33,'#fffffd');label('Ω',61,49,48,49,'#161618','Arial','bold')
         label('lululemon',304,49,378,78,'#fff','Arial','bold')
      })
      area('banner',0,93,512,85,'#d01f30',()=>{
         label('lululemon',245,42,372,58,'#151012','Arial','bold')
         c.fillStyle='#40021427'
         for(let i=0;i<16;i++)c.fillRect(i*34,0,4,85)
      })
      area('office',0,178,256,93,'#222127',()=>label('524',128,45,159,66,'#d8be9a','Georgia'))
      area('work',256,178,256,93,'#312c2c',()=>label('wework',128,43,193,57,'#ddd8c5','Georgia','bold'))
      area('ck',0,271,512,114,'#151619',()=>label('Calvin Klein',259,58,489,85,'#eee9de'))
      area('ax',0,385,512,109,'#1a191d',()=>label('A|X   ARMANI EXCHANGE',257,53,475,56,'#fefbf5'))
      area('sketch',0,494,512,109,'#102742',()=>label('SKECHERS',251,57,445,83,'#fff','Arial','italic 900'))
      area('lobby',0,603,234,77,'#ebe9e1',()=>label('530',117,38,151,62,'#262220','Georgia'))
      area('address',234,603,278,77,'#191719',()=>label('B R O A D W A Y',136,34,242,33,'#f1dfba'))
      area('a',512,0,512,116,'#9c2931',()=>{
         label('B A L T H A Z A R',257,52,438,54,'#efc588','Georgia')
         c.fillStyle='#e7ad64';c.fillRect(28,92,458,2)
         for(let j=0;j<33;j++)c.fillRect(r()*506,7,r()*11,.5+r()*1.6)
      })
      area('b',512,116,512,105,'#a12e34',()=>{
         label('B A L T H A Z A R',246,34,313,37,'#ffd494','Georgia')
         label('B O U L A N G E R I E',251,71,302,27,'#edcc91','Georgia')
         c.fillStyle='#f1bd7a';c.fillRect(13,94,481,2)
      })
      area('board',512,221,269,365,'#361d13',()=>{
         c.fillStyle='#e7ddba';c.fillRect(11,13,247,339)
         c.fillStyle='#722914';c.fillRect(16,18,237,329)
         c.fillStyle='#f6eecc';c.fillRect(18,20,233,325)
         label('BALTHAZAR',134,48,193,32,'#713522','Georgia','bold')
         for(let i=0;i<3;i++){
            const y=86+i*88
            label(['PETIT DÉJEUNER','DÉJEUNER','DÎNER'][i],133,y,175,16,'#362a21','Georgia','bold')
            for(let n=0;n<7;n++){
               c.fillStyle=n%3?'#987c62':'#623d26'
               c.fillRect(41,y+15+n*8,103+r()*48,2);c.fillRect(202,y+15+n*8,22,2)
            }
         }
      })
      for(let j=0;j<3;j++)area('wing'+j,781,221+j*121,243,121,'#a52b32',()=>{
         label(['PLATS','CAFÉ','BIÈRE'][j],122,39,201,35,'#ffdb9b','Georgia','bold')
         label(['DU JOUR','BAR','PRESSION'][j],122,78,195,29,'#f1cb89','Georgia')
      })
      area('bread',512,586,512,94,'#37211c',()=>label('PAIN  TRADITIONNEL',254,45,467,47,'#f7dc9f','Georgia'))
      area('wood',0,680,512,344,'#d9bb90',()=>{
         for(let i=0;i<15;i++){
            const x=34.133*i
            c.fillStyle='rgba(94,46,18,'+(.032+r()*.126)+')';c.fillRect(x,0,34.14,344)
            for(let j=0;j<44;j++){
               c.fillStyle=j%2?'#7b552017':'#fdecca27';c.fillRect(x+31*r(),r()*405-63,r()*2+1,r()*244)
            }
            c.fillStyle='#5524044a';c.fillRect(x,0,1,344);c.fillRect(x,6+r()*329,34.18,1)
         }
      })
      area('panel',512,680,512,344,'#583321',()=>{
         for(let j=0;j<18;j++){
            c.fillStyle=j%2?'#9445282b':'#230f072e';c.fillRect(r()*520,0,13*r(),344)
         }
         for(let j=0;j<4;j++){
            const x=j*128+7
            for(let n=0;n<3;n++){
               c.lineWidth=3;c.strokeStyle=['#2e180d','#bd8557','#44200e'][n];c.strokeRect(x+n*4,9+n*4,115-n*8,325-n*8)
            }
            for(let i=0;i<83;i++){c.fillStyle='#260e0417';c.fillRect(x+112*r(),r()*377-91,1+r(),20+r()*256)}
         }
      })
   })
   const label=new T.MeshBasicMaterial({map:sheet,toneMapped:false})
   const paper=new T.MeshStandardMaterial({map:sheet,emissiveMap:sheet,emissive:0x635240,roughness:.73})
   const cream=new T.MeshStandardMaterial({color:frost,emissive:0x8e8273,roughness:.845})
   const pearl=new T.MeshStandardMaterial({color:0xe8ddcc,metalness:.284,roughness:.383,emissive:0x4a3325})
   const plaster=new T.MeshStandardMaterial({color:0xf0eadd,roughness:.84,emissive:0x756c60})
   const steel=new T.MeshStandardMaterial({color:0xdcded9,metalness:.517,roughness:.263,emissive:0x493c32})
   const gold=new T.MeshStandardMaterial({color:0xe3ba6d,metalness:.553,roughness:.326,emissive:0x644622})
   const warm=new T.MeshBasicMaterial({color:0xffdf9e,toneMapped:false})
   const light=new T.MeshBasicMaterial({color:0xfff8e4,toneMapped:false})
   return k.shared.springGraphics={rect,label,paper,cream,pearl,plaster,steel,gold,warm,light}
}
function springKit(k,sheet){
   const M=glazing(k),S=sheet,{T,box:B,rod:R,group:G}=k
   const q=tools(k),{plane,oval,frame,turned}=q
   const print=(key,x,y,z,w,h,a=0,b=0,c=0,m=S.paper)=>plane(m,x,y,z,w,h,a,b,c,S.rect[key])
   const shade=(x,y,z,w,d)=>plane(M.shade,x,y,z,w,d,0,-H)
   function door(x,y,w,h,offset=0,material=iron,open=true,grip=M.gilt){
      const d=w*.5-.075
      for(let s of pair){
         const a=open?-s*H:0
         G(x+s*(open?w*.5-.048:w*.25),y,offset-(open?d*.5:0),a,()=>{
            plane(M.pane,0,h*.5,.019,d,h-.074)
            frame(0,h*.5,0,d,h,.102,material,.088)
            B(0,.117,.023,d-.11,.144,.106,material)
            const X=-s*(d*.5-.145)
            R(X,.753,.119,X,1.529,.119,.022,grip,6)
            for(let t of [.773,1.492])R(X,t,.044,X,t,.112,.021,grip,6)
         })
      }
      B(x,y-.021,offset-.042,w+.067,.059,.311,grip)
   }
   function shirt(tint,scale){
      const mesh=q.mesh
      if(!mesh.springShirt){
         // One side profile is shared across a rail. A cut neckline, dropped
         // shoulder, slim wrists and two little side openings break the hem.
         const outline=[[.062,1.562],[.229,1.491],[.323,1.06],[.301,.91],[.238,.902],[.208,1.218],[.19,.807],[.081,.776],
            [-.041,.771],[-.199,.783],[-.221,1.214],[-.263,.899],[-.326,.914],[-.284,1.231],[-.254,1.492],[-.079,1.561],[-.01,1.492]]
         const path=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
         mesh.springShirt=new T.ExtrudeGeometry(path,{depth:.111,bevelEnabled:false})
         mesh.springShirt.translate(0,.001,-.055).rotateY(H)
      }
      k.add(mesh.springShirt,tint,q.m.makeScale(1,scale,1).setPosition(0,(1-scale)*1.55,0))
      if(!k.eco)B(0,.802*scale+1.557*(1-scale),.041,.118,.029,.306,tint)
   }
   function pullover(x,y,z,id,tint){
      const mesh=q.mesh
      if(!mesh.fold){
         const path=new T.Shape()
         path.moveTo(-.157,-.213);path.lineTo(.161,-.213)
         path.quadraticCurveTo(.216,-.213,.216,-.159);path.lineTo(.216,.152)
         path.quadraticCurveTo(.216,.213,.159,.213);path.lineTo(-.157,.213)
         path.quadraticCurveTo(-.216,.213,-.216,.149);path.lineTo(-.216,-.148)
         path.quadraticCurveTo(-.216,-.213,-.157,-.213)
         mesh.fold=new T.ExtrudeGeometry(path,{depth:.07,bevelEnabled:false,curveSegments:2})
         mesh.fold.translate(0,0,-.035);mesh.fold.rotateX(-H)
      }
      k.add(mesh.fold,tint,q.m.makeRotationY(id).setPosition(x,y,z))
   }
   function dress(x,z,a,index,pants=false,scale=1){
      G(x,0,z,a,()=>{
         const n=k.eco?8:12
         for(let s of pair){
            R(s*1.074,.029,.055,s*1.074,1.737,.055,.024,S.steel,6)
            B(s*1.074,.032,.042,.089,.061,.747,smoke)
         }
         R(-1.087,1.715,.051,1.087,1.715,.051,.022,S.steel,6)
         for(let j=0;j<n;j++){
            const tone=colorway[(index+floor(3*j/n))%colorway.length]
            G((j-(n-1)*.5)*(1.857/n),0,.056,.129*sin(j*2.367),()=>{
               R(0,1.551,.004,0,1.735,.039,.0097,S.gold,4)
               B(0,1.543,.018,.052,.063,.455,cocoa)
               if(pants){
                  for(let s of pair)B(0,1.007,.101*s,.134,1.076,.211,tone,0,.013*s)
                  B(0,1.47,.003,.145,.115,.428,tone)
               }else{
                  shirt(tone,scale*(.964+.044*sin(j+index*7)))
               }
               if(j%4===2)B(.046,1.363,.327,.053,.106,.018,frost)
            })
         }
         shade(0,.014,.03,3.481,1.334)
      })
   }
   function island(x,z,az,i,dark=false){
      G(x,0,z,az,()=>{
         const shell=dark?0x282328:0xb59369
         B(0,.126,0,2.089,.184,.991,shell)
         B(0,.441,.041,2.199,.724,1.017,shell)
         B(0,.824,.042,2.271,.095,1.079,dark?0x3e3938:0xdec6a0)
         if(!dark)print('wood',0,.437,.556,2.114,.694)
         for(let j=0;j<4;j++)for(let s of pair){
            const u=(j-1.5)*.496,d=2+abs((j+i*s)%3)
            for(let l=0;l<d;l++){
               const C=colorway[(i+j+floor(l/3))%colorway.length]
               pullover(u+.009*sin(l+i),.907+l*.072,.241*s,.033*sin(l*s+i),C)
            }
            B(u+.091,.865+d*.072,.378*s,.146,.014,.069,alabaster)
         }
         shade(0,.016,0,3.816,2.143)
      })
   }
   // A display form has a pelvis, a torso, and two articulated chains
   // each side. Measurements below are in metres at the stand surface.
   function figure(x,y,z,a,pose=0,tee=0x211c23,legs=0x2e302e,cap=false){
      G(x,y,z,a,()=>{
         const body=0x8e8981,v=pose%2?1:-1
         const headX=.025*v
         const limb=(a,b,r,color)=>R(...a,...b,r,color,k.eco?5:7)
         oval(.011*v,.894,.01,.151,.136,.123,legs)
         turned('torso',[[.108,.888],[.135,.969],[.124,1.067],[.149,1.227],[.188,1.343],[.147,1.391],[.077,1.426]],0,0,0,tee,8)
         limb([0,1.379,0],[headX,1.534,.007],.053,body)
         oval(headX,1.601,.026,.092,.134,.109,body)
         if(cap){
            oval(headX,1.684,.027,.099,.079,.119,tee)
            B(headX,1.651,.141,.165,.021,.116,tee,0,.022)
         }
         for(let s of pair){
            let l=s===v,ankle=[s*(l?.166:.112),.082,l?.121:-.057],knee=[s*.104,.473,l?.137:.011],hip=[s*.081,.881,.029]
            let shoulder=[.174*s,1.339,.015],elbow=[s*(l?.279:.213),1.061,l?-.074:.054],hand=[s*.204,.827,l?.077:.164]
            if(pose===2&&l){elbow=[s*.279,1.594,.046];hand=[-s*.016,1.851,.086]}
            if(pose===1&&l)hand=[s*.136,1.036,.145]
            limb(hip,knee,.082,legs);limb(knee,ankle,.052,legs)
            oval(...knee,.067,.085,.073,legs)
            oval(ankle[0],.061,ankle[2]+.039,.063,.058,.135,alabaster)
            oval(...shoulder,.071,.075,.069,tee)
            limb(shoulder,elbow,.057,tee);limb(elbow,hand,.042,pose===2?body:tee)
            oval(...hand,.031,.077,.041,body)
         }
      })
   }
   return {...q,print,shade,door,dress,island,figure}
}


function ceilingAtelier(k){
   if(k.shared.springCeramic)return k.shared.springCeramic
   const T=k.T,r=k.rng(43)
   const pattern=k.tex(512,512,c=>{
      c.fillStyle='#4f5c60';c.fillRect(0,0,512,512)
      for(let j=-1;j<8;j++)for(let i=-1;i<9;i++){
         const x=i*64+j%2*32,y=j*64
         c.save();c.translate(x,y);c.beginPath()
         c.moveTo(1,1);c.bezierCurveTo(25,9,48,-2,62,1);c.bezierCurveTo(80,35,99,34,95,62)
         c.bezierCurveTo(65,55,57,65,33,63);c.bezierCurveTo(22,31,9,34,1,1)
         const g=c.createLinearGradient(16,66,52,-9)
         for(let [u,col] of [[0,'#473b31'],[.19,'#a9aaa4'],[.41,'#ebeae4'],[.7,'#fff9ec'],[.936,'#fcefd6'],[1,'#a99a85']])g.addColorStop(u,col)
         c.fillStyle=g;c.fill();c.strokeStyle='#625a549a';c.lineWidth=2.3;c.stroke();c.restore()
      }
   })
   const tile=k.tex(512,512,c=>{
      c.fillStyle='#afa18d';c.fillRect(0,0,512,512)
      for(let i=0;i<16;i++)for(let j=0;j<10;j++){
         const x=i*32,y=j*51.2
         const g=c.createLinearGradient(x,0,x+31,0)
         const q=r()*14|0
         g.addColorStop(0,'#d9cdb9');g.addColorStop(.41,'rgb('+(231+q)+','+(217+q)+','+(197+q)+')');g.addColorStop(1,'#f0decb')
         c.fillStyle=g;c.fillRect(x+.64,y+.71,30.8,49.93)
      }
   })
   const chips=k.tex(512,512,c=>{
      c.fillStyle='#ddd2be';c.fillRect(0,0,512,512)
      for(let j=0;j<11391;j++){
         const x=r()*514,z=r()*514,h=1+3.57*r(),a=r()*PI
         c.fillStyle=['#a17251','#cfbe9d','#9b805f','#eee6d8','#b2a295','#ede1cc','#a89b91','#604d44'][floor(r()*8)]
         c.beginPath();c.moveTo(x,z);c.lineTo(x+h*1.5*cos(a),z+h*1.5*sin(a))
         c.lineTo(x+.3*h*cos(a+H),z+h*sin(a+H));c.closePath();c.fill()
      }
   })
   const wood=k.tex(512,512,c=>{
      c.fillStyle='#dfbf9a';c.fillRect(0,0,512,512)
      for(let i=0;i<15;i++){
         const x=i*512/15,q=12*r()|0
         c.fillStyle='rgb('+(214+q)+','+(184+q)+','+(151+q)+')';c.fillRect(x+.648,0,32.83,512)
         c.fillStyle='#a48b7288';c.fillRect(x,0,.95,512);c.fillRect(x,r()*512,34.11,1.1)
         for(let j=0;j<49;j++){
            c.fillStyle=j%2?'#8d71491a':'#fff5d47b'
            c.fillRect(x+r()*33,751*r()-202,1+r(),r()*197)
         }
      }
   })
   const gloss=k.tex(256,256,c=>{
      c.fillStyle='#95a099';c.fillRect(0,0,256,256)
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){
         const g=c.createLinearGradient(i*64,j*64,i*64+67,j*64+61)
         for(let [n,s] of [[0,'#9cb7b3'],[.145,'#d6e8e6'],[.23,'#a8c9c9'],[.7,'#b8d4d5'],[.9,'#647e83'],[1,'#e8f4f3']])g.addColorStop(n,s)
         c.fillStyle=g;c.fillRect(i*64+1,j*64+1,62,62)
         c.strokeStyle='#d1eaec';c.lineWidth=2;c.strokeRect(i*64+5,j*64+5,54,54)
      }
   })
   for(let m of [tile,chips,pattern,wood,gloss]){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4}
   return k.shared.springCeramic={
      light:new T.MeshBasicMaterial({map:pattern,vertexColors:true,toneMapped:false}),
      tile:new T.MeshStandardMaterial({map:tile,roughness:.462,emissiveMap:tile,emissive:0x947c64}),
      chips:new T.MeshStandardMaterial({map:chips,roughness:.56,emissiveMap:chips,emissive:0x665747}),
      wood:new T.MeshStandardMaterial({map:wood,roughness:.429,emissiveMap:wood,emissive:0x73695a}),
      glass:new T.MeshStandardMaterial({map:gloss,roughness:.273,emissiveMap:gloss,emissive:0x7e9194})}
}
function stoneFront(k,near){
   const {box:B,group:G}=k,{oval}=tools(k),arc=(x,y,z,w,h,t,d,color,n=12)=>{
      let a=x-w*.5,b=y
      for(let j=1;j<=n;j++){
         const X=x-.5*w*cos(PI*j/n),Y=y+h*sin(PI*j/n)
         B((a+X)*.5,(b+Y)*.5,z,hypot(X-a,Y-b)+.022,t,d,color,0,0,atan2(Y-b,X-a))
         a=X;b=Y
      }
   }
   function crest(x,y,z,size,tone,edge){
      B(x,y,z,size*.67,size*.73,.201,edge)
      for(let s of pair){
         B(x+s*.36*size,y+.138*size,z+.015,.299*size,.352*size,.221,tone,0,0,-s*.383)
         if(near){
            oval(x+s*.293*size,y+.23*size,z+.134,.119*size,.108*size,.093,tone)
            oval(x+s*.256*size,y+.176*size,z+.178,.071*size,.079*size,.101,edge)
            for(let j=0;j<3;j++)B(x+s*(.127+.117*j)*size,y-(.305-j*.052)*size,z+.099,.065*size,.273*size,.144,tone,0,0,-s*(.175+.249*j))
         }
      }
      B(x,y+.41*size,z+.034,size*1.073,size*.152,.337,tone)
      if(near)oval(x,y+.031*size,z+.118,size*.139,size*.205,.077,tone)
   }
   function course(x,a,b,w,tone,edge,z=.081){
      const h=b-a
      B(x,(a+b)*.5,z,w,h,.314,tone)
      if(!near)return
      const n=max(1,round(h/.437))
      for(let j=0;j<n;j++)B(x,a+(j+.5)*h/n,z+.149,w-.029,h/n-.021,.136,edge)
   }
   function crown(x,y,w,tone,dark){
      B(x,y,.147,w,.338,.622,dark)
      B(x,y+.227,.277,w+.094,.153,.837,tone)
      B(x,y-.487,.094,w-.047,.721,.353,tone)
      if(!near)return
      const n=floor(w/.659)
      for(let i=0;i<n;i++){
         const u=x+((i+.5)/n-.5)*w
         B(u,y-.279,.346,.162,.434,.379,dark)
         B(u,y-.106,.431,.235,.151,.49,tone)
      }
   }
   return {arc,crest,course,crown}
}


// Arthur H. Bowditch's 524 Broadway. The western room is reached
// from Broadway. The brasserie and bakery turn onto Spring Street.
{
const length=58.26,half=8.183,Ht=43.666,X0=172.19,Z0=-136.8
const drift=.0443529,theta=Math.atan(drift),C=cos(theta),S=sin(theta)
const S0=46.99,U0=-half-drift*S0
const floorA=.051,storey=4.754,top=floorA+storey
const floorD=2.351,floorE=1.904
const flight={x:4.973,z:-15.986,tread:.337,n:28}
const end=flight.z-flight.tread*flight.n
const piers=[-4.883,-9.538,-14.193,-18.848,-23.503,-28.158,-32.813]
const displays=[[-4.722,-3.552,2],[-5.095,-9.559,0],[-5.275,-15.741,1],[-5.306,-21.589,0],[-5.364,-27.571,1],
   [4.552,-6.743,1],[4.827,-11.387,0],[4.447,-29.347,1],
   [-1.524,-7.222,4],[1.432,-11.36,3],[-1.762,-16.363,3],[1.473,-21.186,1],[-1.742,-26.007,4]]
const stores=[[-4.904,-3.952,0],[-4.793,-9.165,1],[-5.024,-15.552,1],[-5.121,-21.655,0],
   [-5.068,-27.736,1],[4.637,-4.966,1],[4.966,-10.487,0],[4.726,-29.571,0],
   [1.51,-7.136,4],[-1.62,-11.861,3],[1.416,-16.538,1],[-1.612,-21.102,3],[1.371,-24.861,4],[-1.888,-30.397,1]]
const guestRows=[-5.879,-7.483,-9.072,-11.309]
const windowSeats=[-2.667,-4.697,-6.766,-8.838,-10.901,-12.886]
const bakery=8.574
function boothUV(x,z){return [U0+x*S-z*C,-S0+x*C+z*S]}
function salon(u,v){return [(u-U0)*S+(v+S0)*C,-(u-U0)*C+(v+S0)*S]}
function build(k,q,lod){
   const {T,box:B,plane:P,group:G,rod:R}=k
   const near=!lod,eco=k.eco,stone=0xb6a899,buff=0xc7b8a4,taupe=0x897867,ashlar=k.finish('limestone'),glass=k.finish('glass')
   const pane=k.finish('shopglass'),shadow=0x60564c,sash=0x242329
   const crestH=9.111,levels=9,rise=(Ht-crestH-.917)/levels
   const spring=fn=>G(U0,0,-S0,-H+theta,fn)
   const crosby=fn=>G(.269,0,-length,PI,fn)
   const step=4.287,w=step*13.574
      const edges=[[-8.126,-.116],[8.141,-.116],[8.142,-29.346],[11.322,-29.354],[11.323,-58.204],[-10.695,-58.2]]
   function volume(){
      // A hollow base keeps both frontages clear. Set back the slabs
      // behind the side glazing and continue the narrower southern wall.
      const roof=window.CityLandmarkRoofs?.(k,lod,true)
      const profile=new T.Shape(edges.map(([x,z])=>new T.Vector2(x,-z)))
      const base=lod===2?-.716:crestH+.041
      const shell=new T.ExtrudeGeometry(profile,{depth:Ht-base-.144,bevelEnabled:false})
      shell.rotateX(-H).translate(0,base,0);k.add(shell,ashlar)
      if(roof?.plate(edges,Ht-.077,1007238,{type:4,year:1903}))roof.finish()
      else{
         const cap=new T.ShapeGeometry(profile);cap.rotateX(-H).translate(0,Ht-.076,0);k.add(cap,0x66655d)
      }
      for(let j=0;j<edges.length;j++){
         const [x,z]=edges[j],[u,v]=edges[(j+1)%edges.length],a=atan2(z-v,u-x)
         B((x+u)*.5,Ht+.151,(z+v)*.5,hypot(x-u,z-v),.565,.203,stone,a)
      }
      if(lod===2){
         for(let row=0;row<11;row++){
            const y=2.762+3.868*row
            B(0,y,-.036,15.911,2.107,.197,shadow)
            spring(()=>B(17.744,y,-.049,57.683,2.217,.165,shadow))
         }
         return
      }
      B(8.087,4.282,-14.732,.187,10.197,29.393,ashlar)
      B(9.672,4.719,-29.436,3.271,10.938,.179,ashlar)
      B(11.152,4.51,-43.853,.335,10.151,28.657,ashlar)
      B(.224,6.202,-45.949,20.887,.217,17.263,stone)
      B(.001,5.532,-36.319,18.732,9.076,.296,stone)
      B(.238,5.818,-58.101,20.937,9.537,.165,stone)
      if(!near){
         B(.161,4.633,-.383,15.721,9.458,.509,shadow)
         spring(()=>B(17.677,5.384,-.448,57.948,8.11,.702,shadow))
      }
   }
   volume()
   if(lod===2)return
   const M=near&&glazing(k),page=near&&springGraphics(k)
   const {plane,print,shade,frame,turned,oval,actor,door,dress,figure,island,m,e,v}=near?springKit(k,page):tools(k)
   const {course,crown,arc,crest}=stoneFront(k,near)
   function row(level,count,span,center=0){
      const base=crestH+level*rise,end=base+rise,w=span/count
      const h=rise-(level===0?1.345:1.016),y=base+.465+h*.5
      const tone=level>0?buff:stone
      B(center,base+rise*.5,-.112,span-.04,rise-.016,.228,tone)
      if(level===0||level===6||level===8)B(center,base+.083,.163,span+.023,.233,.536,stone)
      for(let i=0;i<count;i++){
         const u=center+w*(i+.5-.5*count)
         const size=(w-1.012)*.5
         for(let s of pair){
            const x=u+(size+.225)*.5*s
            P(x,y,.043,size,h,glass)
            if(near){
               B(x,y-.11,.066,size,.052,.038,sash)
               if(!eco)for(let t of pair)B(x+size*.5*t,y,.087,.06,h+.056,.073,sash)
            }
         }
         B(u,y-h*.5-.081,.097,w-.592,.169,.317,stone)
         if(level===0){
            B(u,y+h*.5+.141,.097,w-.658,.176,.214,taupe)
            crest(u,y+h*.5+.134,.19,.836,buff,stone)
         }
         if(level===8)arc(u,y+h*.5-.236,.147,w-.63,.392,.218,.254,buff,near?12:6)
         if(i===0)B(u-w*.5+.166,base+.509*rise,.045,.593,rise-.084,.167,ashlar)
         B(u+w*.5-.135,base+.50*rise,.076,.427,rise-.013,.246,ashlar)
         if(near){
            B(u,y+.004,.101,.169,h+.032,.187,buff)
            B(u,y+h*.5+.017,.115,w-.685,.129,.227,alabaster)
            if(level<2||level===8){
               for(let t of pair)B(u+t*(w*.5-.358),y+h*.5+.076,.185,.231,.269,.225,buff)
            }
         }
      }
   }
   function terrace(x,y,span){
      B(x,y-.409,.159,span,.156,.472,taupe)
      B(x,y-.299,.172,span+.039,.092,.609,stone)
      B(x,y-.164,.261,span+.116,.223,.826,buff)
      if(near){
         const n=round(span/.418)
         for(let j=0;j<n;j++)B(x+span*((j+.5)/n-.5),y-.563,.149,.121,.309,.412,stone)
      }
   }
   function framework(){
      for(let i=0;i<4;i++){
         const x=(i-1.5)*5.061
         course(x,-.211,crestH-.303,i===0||i===3?1.215:.893,stone,buff)
         crest(x,crestH-.953,.284,1.151,buff,taupe)
      }
      terrace(0,crestH,16.556)
      for(let i=0;i<3;i++){
         const x=(i-1)*5.061
         B(x,4.765,.088,4.339,1.065,.306,stone)
         for(let j of pair)B(x,4.743+j*.438,.224,4.368,.087,.28,buff)
         if(near){
            frame(x,4.743,.264,3.903,.673,.083,buff,.054)
            crest(x,4.798,.227,.686,buff,stone)
            for(let s of pair)arc(x+s*.671,4.717,.318,.831,.097,.119,.129,taupe,5)
         }
         for(let j=0;j<2;j++){
            const h=j?3.154:4.313,y=j?6.873:2.069
            if(i===0||j||!near)P(x,y,.041,4.157,h,near?pane:glass)
            frame(x,y,.069,4.231,h,.18,sash,.122)
            const high=j?7.589:3.032
            B(x,high,.092,4.154,.159,.164,sash)
            if(i===0||j)for(let s of pair)B(x+1.282*s,y,.098,.112,h,.163,sash)
         }
      }
      // Replace the center ground glass with an actual opening.
      if(!near)return
      for(let x of [-2.51,2.516]){
         R(x,4.46,.266,x,6.539,2.143,.049,M.steel,7)
         R(x,4.387,.279,x,4.633,.474,.095,M.steel,7)
         G(x,4.802,1.783,H+.048,()=>{
            for(let j=0;j<9;j++){
               const z=.065*sin(j*.818)
               G((j-4)*.105,0,z,.132*cos(j*.818),()=>{
                  B(0,0,0,.117,3.029,.022,0xbc192f)
               })
            }
            for(let s of pair)if(s>0)print('banner',0,.002,.104,2.819,.712,0,0,H)
               else print('banner',0,.002,-.108,2.819,.712,PI,0,H)
         })
      }
      const lamp=page.light
      B(0,3.193,.908,4.064,.289,1.892,iron)
      for(let i=0;i<5;i++)B((i-2)*.761,3.053,.967,.699,.044,1.653,lamp)
      print('lulu',0,3.232,1.874,2.887,.482,0,0,0,page.label)
      for(let s of pair){
         R(s*1.759,3.287,1.734,s*1.907,4.781,.24,.019,M.steel,6)
         B(s*1.291,1.494,.087,.136,3.014,.174,sash)
         P(s*1.647,1.512,.031,.611,2.908,pane)
      }
      door(0,.056,2.467,2.955,.017,sash,true,M.steel)
      B(5.044,2.362,-.728,4.209,5.027,.207,0x30251f)
      B(5.058,2.133,.061,3.259,4.414,.161,sash)
      for(let s of pair){
         course(5.061+s*1.766,.091,4.331,.423,buff,alabaster,.191)
         B(5.061+s*.689,1.482,.157,1.238,2.862,.134,0x2a2625)
         P(5.061+s*.681,1.791,.233,1.043,1.717,glass)
         R(5.061+s*.133,1.024,.29,5.061+s*.133,1.546,.29,.029,page.gold,7)
      }
      print('office',5.061,3.063,.184,1.049,.398)
      print('work',5.061,3.667,.174,1.428,.486,0,0,0,page.label)
      arc(5.061,4.392,.449,4.055,.558,.218,.272,taupe,14)
      crest(5.061,4.811,.574,1.366,alabaster,taupe)
      B(5.061,.046,.062,3.637,.163,.521,ashlar)
      for(let x of [-5.061,3.888,6.158]){
         const W=x< -4?4.163:1.6
         B(x,.142,.098,W,.351,.246,ashlar)
      }
   }


   function sideLight(){
      const left=step*2.5,span=S0/C-left,bay=span/8
      for(let j=0;j<8;j++){
         const x=left+(j+.5)*bay,base=.725+(7-j)*.237,beam=j===0?6.271:5.726-.124*j
         for(let s of j?[1]:pair){
            const u=x+s*bay*.5
            course(u,-.09,crestH-.26,.887,stone,buff,.079)
            crest(u,crestH-.88,.185,.833,buff,taupe)
         }
         B(x,base*.5-.455,.018,bay-.304,base+.952,.241,stone)
         B(x,base+.084,.054,bay-.531,.193,.354,shadow)
         B(x,beam+.008,.121,bay-.604,.599,.322,stone)
         B(x,beam+.327,.181,bay-.535,.157,.437,buff)
         if(near)crest(x,beam,.214,.415,buff,taupe)
         const hi=crestH-.438
         for(let [i,[a,b]] of [[base+.173,beam-.264],[beam+.387,hi]].entries()){
            const y=(a+b)*.5,h=b-a
            if(j===0&&!i){
               B(x,y,-.028,bay-.563,h,.176,0x5a5249)
               if(near)for(let t=a;t<b;t+=.109)B(x,t,.099,bay-.681,.057,.138,smoke)
               continue
            }
            P(x,y,.021,bay-.714,h,near?pane:glass)
            frame(x,y,.081,bay-.729,h,.135,sash,.118)
            if(near){
               B(x,b-.727,.073,bay-.812,.099,.148,sash)
               for(let s of pair)B(x+s*(bay*.5-.995),y,.074,.109,h,.154,sash)
            }
         }
      }
      terrace(17.914,crestH,length/C)
   }
   function sideCafe(){
      const lip=6.551
      for(let j=-2;j<=2;j++){
         const x=j*step,y=j===2?floorE:floorD
         const h=lip-y
         for(let s of j===-2?pair:[1]){
            if(j===2&&s===1)continue
            const u=x+s*step*.5
            course(u,.814,crestH-.181,.926,stone,buff,.092)
            crest(u,crestH-.811,.149,.93,buff,taupe)
            if(near){
               B(u,y+.659,.181,.956,1.363,.329,ashlar)
               B(u,y+2.136,.261,.126,.41,.271,smoke)
               oval(u,y+2.231,.433,.146,.169,.151,page.warm)
               R(u,y+2.368,.44,u,y+2.452,.44,.092,ink,8)
            }
         }
         B(x,lip+.201,.128,step-.65,.693,.298,stone)
         B(x,lip-.144,.143,step-.431,.121,.349,taupe)
         P(x,7.64,.038,step-.718,2.208,glass)
         frame(x,7.743,.054,step-.823,2.066,.193,sash,.131)
         if(near){
            crest(x,lip+.248,.222,.491,buff,taupe)
            B(x,8.055,.162,step-.691,.126,.181,sash)
            for(let s of pair)B(x+s*1.182,7.693,.134,.067,2.134,.113,sash)
         }
         const w=step-.782
         if(!near){P(x,y+h*.5,.064,w,h,glass);continue}
         const entry=j===0||j===2,base=entry?0:.684
         G(x,y,0,0,()=>{
            const trim=0x392321
            if(!entry){
               B(0,.063,.051,w+.056,1.241,.323,0x68594d)
               B(0,.671,.096,w+.057,.107,.429,0x443b33)
               P(0,1.571,.064,w,1.804,pane)
               plane(M.pane,.004,1.106,.106,w-.163,.824)
               B(0,1.071,.113,w-.068,.773,.028,0xaaa69e)
               B(0,1.434,.119,w,.041,.031,page.gold)
               B(0,1.479,.125,w,.024,.023,trim)
            }else{
               const span=j===2?1.69:2.28
               for(let s of pair){
                  P(s*(w+span)*.25,1.311,.029,(w-span)*.5,2.591,pane)
                  B(s*span*.5,1.231,.099,.088,2.443,.16,trim)
                  B(s*(w+span)*.25,.475,.084,(w-span)*.5,.977,.163,trim)
               }
               door(0,.005,span,2.517,.093,trim)
               if(!j){
                  for(let s of pair){
                     B(1.338*s,1.283,-1.067,.142,2.56,2.302,trim)
                     print('panel',1.25*s,1.293,-1.137,2.208,2.366,-H*s)
                  }
                  B(0,2.579,-1.027,2.786,.134,2.338,trim)
                  B(0,.011,-1.146,2.461,.022,2.307,0x321e1b)
               }
            }
            frame(0,(h+base)*.5,.089,w,h-base,.164,trim,.133)
            B(0,2.533,.108,w,.151,.194,trim)
            if(j===2){
               B(0,(h+2.517)*.5,.083,w-.124,h-2.58,.171,shadow)
               for(let t=2.59;t<h;t+=.087)B(0,t,.199,w-.168,.051,.109,smoke)
            }else{
               P(0,(h+2.512)*.5,.038,w,h-2.533,pane)
               for(let n=-2;n<=2;n++)B(n*.522,(h+2.517)*.5,.098,.052,h-2.572,.134,trim)
            }
            awning(w+.224,j===2?'b':'a',j)
         })
      }
      if(near)for(let z of [1.62,6.756]){
         B(z,floorD+1.404,.336,.833,1.042,.153,ink)
         print('board',z,floorD+1.431,.419,.653,.89)
         B(z,floorD+1.97,.373,.922,.107,.307,ink)
      }
   }
   function awning(w,title,j){
      const wine=0x9a2934
      B(0,2.965,.858,w,.074,1.449,wine,0,.286)
      B(0,2.553,1.521,w,.416,.061,wine)
      print(title,0,2.558,1.559,w-.08,.412,0,0,0,page.paper)
      B(0,2.35,1.537,w-.023,.026,.057,page.gold)
      for(let s of pair){
         G(s*(w*.5-.084),0,.859,s*H,()=>{
            R(0,2.375,-.561,0,2.709,-.567,.022,page.gold,6)
            B(0,2.607,0,1.384,.515,.067,wine)
            print('wing'+abs((j+s+3)%3),0,2.552,.038,1.118,.393)
            R(-.617,2.726,-.099,.624,2.122,-.116,.018,smoke,5)
         })
      }
   }
   function rearStreet(){
      const width=21.664,bay=width/4
      for(let i=0;i<4;i++){
         const x=(i-1.5)*bay,base=2.798
         for(let s of i===0?pair:[1]){
            course(x+s*bay*.5,.426,crestH-.281,1.064,stone,buff,.077)
            crest(x+s*bay*.5,crestH-.827,.148,.875,buff,taupe)
         }
         B(x,1.621,.061,bay-.953,2.814,.315,ashlar)
         B(x,6.923,.076,bay-.873,.854,.396,stone)
         B(x,6.538,.126,bay-.827,.126,.415,buff)
         for(let [i,y,h] of [[0,4.728,3.717],[1,7.978,1.519]]){
            P(x,y,.049,bay-.941,h,glass)
            frame(x,y,.073,bay-1.016,h,.173,sash,.124)
            if(!near)continue
            for(let s of pair)B(x+s*1.202,y,.088,.121,h,.199,sash)
            B(x,y+h*.193,.094,bay-.957,.133,.168,sash)
         }
         if(!near)continue
         if(i===2||i===3)G(x,base,.181,0,()=>awning(bay-1.028,'a',i))
         if(i===1){
            for(let j=0;j<8;j++)B(x,3.517+j*.273,.298,bay-.987,.155,.151,sash)
         }
         if(!i){
            for(let s of pair){
               B(x+s*1.058,4.121,.196,1.922,2.742,.137,iron)
               P(x+s*1.064,4.653,.277,1.683,1.397,glass)
            }
         }
      }
      terrace(0,crestH,width)
   }


   let lining
   function weave(x0,x1,v0,v1,h,offset=0){
      const m=eco?.623:.368,nx=max(1,round((x1-x0)/m)),nz=max(1,round((v1-v0)/m))
      const g=new T.PlaneGeometry(x1-x0,v1-v0,nx,nz)
      const {position:a,uv}=g.attributes
      const colors=[]
      for(let i=0;i<a.count;i++){
         const x=a.getX(i)+(x1+x0)*.5,z=a.getY(i)+(v1+v0)*.5
         const a0=.174*sin(z*.821+x*.414+offset),a1=.158*cos(x*.942-z*.102+offset)
         a.setXYZ(i,x,h+a0+a1,z)
         uv.setXY(i,.537*x,.521*z)
         const tone=.871+.39*(a0+a1)+.036*cos(x*1.773-.374*z)
         colors.push(tone,tone,tone*.97)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      g.deleteAttribute('normal');g.computeVertexNormals()
      k.add(g,lining.light)
   }
   function floorPatch(x0,x1,v0,v1,h,material,uv){
      const w=x1-x0,d=v1-v0
      B((x0+x1)*.5,h-.128,(v0+v1)*.5,w,.233,d,alabaster)
      plane(material,(x0+x1)*.5,h,(v0+v1)*.5,w,d,0,-H,0,uv||[x0*.41,-v0*.3,x1*.41,-v1*.3])
   }
   function shell(){
      lining=ceilingAtelier(k)
      floorPatch(-8.216,8.063,-36.419,.007,floorA,lining.wood)
      floorPatch(-8.21,3.077,-36.331,-.098,top,lining.wood)
      floorPatch(3.077,8.087,-15.646,-.098,top,lining.wood)
      floorPatch(3.077,8.087,-36.331,end-.009,top,lining.wood)
      floorPatch(7.553,8.073,end+.034,-15.651,top,lining.wood)
      B(.051,8.999,-18.313,16.085,.217,36.301,page.cream)
      for(let y of [floorA,top]){
         const h=y===top?4.31:4.507
         B(7.821,y+h*.5,-18.332,.386,h,36.116,page.plaster)
         B(.025,y+h*.5,-36.083,15.654,h,.221,page.plaster)
         B(-7.943,y+h*.5,-21.773,.203,h,28.728,page.plaster)
         B(-7.936,y+.213,-3.864,.211,.442,7.936,alabaster)
         B(-7.918,y+1.163,-3.874,.215,1.508,7.941,page.cream)
         if(y===top){
            B(-7.981,y+h*.5,-3.888,.145,h,7.736,page.cream)
         }
         B(4.453,y+.769,-34.497,5.878,1.566,.631,0xb19174)
         B(4.456,y+1.561,-34.491,6.331,.106,.873,alabaster)
         for(let j=0;j<4;j++){
            B(5.994-j*2.436,y+2.151,-35.793,2.352,3.973,.116,0xe7d8bd)
            P(6.019-j*2.436,y+1.881,-35.723,1.747,3.17,lining.glass)
         }
         for(let x of [-7.533,7.363]){
            const inner=x>0?.433:-.434
            B(x,y+h-.431,-18.02,1.073,.639,35.628,page.cream)
            B(x-inner,y+h-.223,-18.155,.077,.077,35.318,page.light)
         }
         for(let j=0;j<3;j++){
            const x=-5.691+j*4.864
            if(j===2&&y===floorA){
               B(x,y+h-.114,-7.962,.271,.214,15.297,page.plaster)
               B(x,y+h-.114,-30.757,.271,.214,10.655,page.plaster)
            }else B(x,y+h-.114,-18.238,.271,.214,35.85,page.plaster)
         }
      }
      // The stair entrance runs in front of the narrow office vestibule.
      B(5.624,2.264,-2.115,4.443,4.526,.276,page.plaster)
      B(3.211,2.157,-1.149,.249,4.677,2.452,stone)
      B(.155,2.266,-35.651,15.633,4.536,.163,page.plaster)
      for(let j=0;j<2;j++){
         const y=floorA+j*storey
         for(let x of [-2.593,1.861]){
            for(let z of piers){
               R(x,y+.061,z,x,y+4.133,z,.306,lining.tile,eco?10:18)
               R(x,y+.013,z,x,y+.159,z,.368,0xb4987e,10)
               R(x,y+3.974,z,x,y+4.297,z,.418,page.cream,11)
               shade(x,y+.012,z,1.886,1.739)
            }
         }
      }
   }
   function weaveGround(){
      weave(-7.142,3.025,-35.853,-.271,floorA+4.095)
      weave(3.025,7.219,-15.63,-.264,floorA+4.095)
      weave(3.025,7.219,-35.863,end-.054,floorA+4.095)
      for(let x of [-6.833,2.992]){
         B(x,4.387,-18.093,.118,.198,35.719,page.pearl)
      }
      floorPatch(2.778,7.663,-16.163,-13.128,floorA+.021,lining.chips)
   }
   function weaveSalon(){
      weave(-7.093,7.124,-35.611,-.108,top+3.617,.31)
   }
   let channel
   function channelGlazing(){
      if(!k.shared.springChannel){
         const pane=k.tex(512,512,c=>{
            let g=c.createLinearGradient(0,0,121,529)
            for(let [t,color] of [[0,'#e7a47a'],[.159,'#f8dab6'],[.438,'#f9f4dd'],[.682,'#ccd0da'],[.808,'#cdc6ed'],[.963,'#f8c8ab'],[1,'#d48b69']])
               g.addColorStop(t,color)
            c.fillStyle=g;c.fillRect(0,0,512,512)
            for(let j=0;j<44;j++){
               const x=512*j/44
               let g=c.createLinearGradient(x,0,x+11.636,0)
               g.addColorStop(0,'#55392239');g.addColorStop(.117,'#fffde283');g.addColorStop(.43,'#fcfff800');g.addColorStop(1,'#8f715229')
               c.fillStyle=g;c.fillRect(x,0,11.64,512)
            }
         })
         const grain=k.tex(256,256,c=>{
            c.fillStyle='#bf5837';c.fillRect(0,0,256,256)
            for(let i=0;i<294;i++){
               c.fillStyle=i%3?'#54170834':'#ffdd9a41'
               c.fillRect(127*(1+sin(i*34.57)),406*cos(i*.341),.6+1.838*abs(sin(i)),60+i*.71)
            }
            for(let j=0;j<9;j++){
               const X=j*256/9
               c.fillStyle='#77180663';c.fillRect(X,0,.951,256)
               c.fillStyle='#d38c638a';c.fillRect(X+1,0,.919,256)
            }
         })
         grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4
         const sign=k.tex(512,256,c=>{
            c.fillStyle='#eee4d3';c.fillRect(0,0,512,256)
            c.strokeStyle='#dbd2c1';c.lineWidth=1
            for(let j=0;j<7;j++){
               c.beginPath();c.moveTo(0,41*j);c.lineTo(512,41*j);c.stroke()
            }
            c.textBaseline='middle'
            for(let [i,row] of [['02','TRAINING    •    YOGA'],['','WOMEN’S'],['','FITTING ROOMS'],['01','RUN    •    TRAVEL'],['','MEN’S'],['','ACCESSORIES']].entries()){
               c.fillStyle='#bb4130';c.font='bold 30px Arial';c.fillText(row[0],14,24+i*41,58)
               c.fillStyle='#262421';c.font='bold 26px Arial';c.fillText(row[1],104,24+i*41,373)
            }
         })
         const red=k.tex(512,128,c=>{
            c.fillStyle='#b06c59';c.fillRect(0,0,512,128)
            for(let j=0;j<22;j++){
               c.fillStyle=j%3?'#7e321f34':'#7b291b38';c.fillRect(j*23.27,0,.772,128)
            }
            c.fillStyle='#efcbbc';c.textAlign='center';c.font='bold 51px Arial';c.fillText('SPRING IN YOUR STEP',256,82,478)
         })
         k.shared.springChannel={
            pane:new T.MeshBasicMaterial({map:pane,toneMapped:false}),
            wood:new T.MeshStandardMaterial({map:grain,roughness:.359,emissiveMap:grain,emissive:0x9e5d32}),
            sign:new T.MeshStandardMaterial({map:sign,emissiveMap:sign,emissive:0xad9874}),
            red:new T.MeshStandardMaterial({map:red,emissiveMap:red,emissive:0xab6552}),
            cyan:new T.MeshBasicMaterial({color:0x58c7db,toneMapped:false})
         }
      }
      channel=k.shared.springChannel
      plane(channel.pane,7.602,4.377,-20.561,15.542,8.639,-H)
      B(7.567,.386,-20.553,.095,.771,15.547,lining.chips)
      B(7.518,.783,-20.567,.046,.062,15.563,0xb5825c)
      B(7.546,top+.344,-20.541,.118,.716,15.589,lining.chips)
      // Low glass fins catch a cool tint from the rounded balustrade.
      const d=flight.z-end,mid=(flight.z+end)*.5,run=hypot(d,storey),a=atan2(storey,d)
      B(7.368,floorA+storey*.5+.759,mid,.077,.381,run+.529,channel.cyan,0,a)
      B(7.356,floorA+storey*.5+1.018,mid,.091,.084,run+.682,smoke,0,a)
      for(let t of [0,1]){
         const x=7.396,Y=t?top:floorA,Z=t?end:flight.z
         R(x-.076,Y+.455,Z,x+.033,Y+.455,Z,.47,channel.cyan,16)
         R(x-.041,Y+.449,Z,x+.069,Y+.449,Z,.52,smoke,16)
      }
      for(let j=0;j<flight.n;j++)for(let i=0;i<9;i++){
         const y=floorA+(j+1)*storey/flight.n
         B(6.754+i*.077,y-.002,flight.z-(j+.5)*flight.tread,.013,.007,.219,pewter)
      }
      plane(channel.sign,2.179,1.988,-14.204,.584,.486,H)
      plane(channel.sign,1.861,1.988,-13.877,.528,.443)
   }
   function redStair(){
      const brick=channel.wood,wood=channel.wood,edge=0xf2ad8d
      const {x,z,n,tread}=flight,d=z-end,run=hypot(d,storey),angle=atan2(storey,d)
      const mid=z-.5*d
      for(let i=0;i<n;i++){
         const Y=floorA+(i+1)*storey/n,Z=z-(i+.5)*tread
         B(x,Y-.111,Z,3.263,.222,tread+.004,brick)
         B(x,Y+.002,Z+tread*.423,3.233,.011,.033,edge)
         B(7.057,Y-.115,Z,.759,.223,tread+.015,smoke)
         B(7.048,Y-.003,Z+.128,.757,.011,.026,page.gold)
      }
      for(let s of pair){
         const X=x+s*1.713
         const Y=floorA+storey*.5
         B(X,Y+.147,mid,.217,1.723,run+.261,wood,0,angle)
         B(X,Y+.918,mid,.277,.168,run+.381,0xb45444,0,angle)
         R(X-.164*s,floorA+1.037,z+.16,X-.164*s,top+1.231,end-.104,.03,page.gold,7)
         for(let t of [.077,.3,.619,.981]){
            const y=floorA+storey*t+.671,Z=z-d*t
            B(X-.141*s,y,Z,.18,.789,.029,brick)
         }
      }
      B(7.477,floorA+storey*.5+.361,mid,.194,1.53,run+.367,iron,0,angle)
      B(7.434,floorA+storey*.5+.99,mid,.219,.129,run+.391,page.steel,0,angle)
      const ledge=top+.563
      B(3.175,ledge,mid+.134,.189,1.16,d+.493,wood)
      B(3.132,ledge+.587,mid+.126,.286,.082,d+.571,0xb85e47)
      B(5.47,ledge,z+.224,4.696,1.129,.159,brick)
      B(5.46,ledge+.595,z+.191,4.699,.109,.211,edge)
      B(5.33,top-.083,end-.028,4.187,.178,.134,page.steel)
      for(let [i,a] of [[0,6.969],[1,6.151]]){
         const z=-14.591-.466*i
         R(a,floorA+.022,z,a,floorA+.38,z,.456,brick,13)
         figure(a,floorA+.392,z,-.369,i,0xe6e2d8,0x4c423d,true)
      }
      for(let t of [0,1]){
         const z=t?end-.173:flight.z+.083
         R(7.113,(t?top:floorA)+.143,z,7.113,(t?top:floorA)+.327,z,.116,iron,9)
      }
   }
   function platforms(x,z,index,upper){
      const mat=channel.wood,launch=index===2||index===4
      G(x,0,z,index===2?.961:-.137,()=>{
         const path=new T.Shape()
         path.moveTo(-.577,.402)
         path.bezierCurveTo(-.487,.956,.118,1.018,.426,.591)
         path.bezierCurveTo(.561,.352,.371,.114,.572,-.311)
         path.bezierCurveTo(.869,-.993,-.273,-1.207,-.53,-.697)
         path.bezierCurveTo(-.718,-.281,-.694,.071,-.577,.402)
         const podium=new T.ExtrudeGeometry(path,{depth:.196,bevelSize:.017,bevelThickness:.015,bevelSegments:2,curveSegments:6})
         podium.rotateX(-H);podium.translate(0,.021,0);k.add(podium,lining.wood)
         const S=index===2?3:2
         for(let i=0;i<S;i++){
            const u=(i%2?-.119:.138)+(i===2?.481:0),v=i?i===2?.011:-.418:.444,h=i?.247:.328
            R(u,.205,v,u,h,v,.339,i===2?page.pearl:page.steel,eco?8:15)
            const tone=index===2?[0xece5d8,0x221c21,0x262629][i]:
               launch?i?0x171820:0xd90953:upper?i?0xf0dbae:0x24499c:i?0x4c524f:0xf3eee5
            const legs=index===4&&!i?0xdc1253:i?0x181818:0x45434a
            const alpha=(i?-.36:.398)+(upper?PI:.125)
            figure(u,h+.003,v,alpha,index===4&&!i?2:i,tone,legs,index===3&&i)
            if(index===4&&i){
               G(u,h,v,alpha,()=>{
                  R(-.162,1.347,.084,.131,.936,.128,.029,0x925332,6)
                  B(.111,.893,.173,.213,.149,.094,0xb49473,.069,.099,.261)
               })
            }
         }
         shade(0,.012,0,2.471,3.163)
      })
   }
   function matTable(x,z,j){
      G(x,0,z,.023,()=>{
         B(.034,.171,0,.878,.299,1.843,lining.wood)
         B(.011,.435,.011,.949,.433,1.961,page.cream)
         B(0,.721,0,1.031,.143,2.102,lining.wood)
         for(let s of pair)B(s*.489,.459,.019,.042,.432,1.955,lining.wood)
         const colors=[0xc5c9b6,0xbe715a,0x334e44,0x56646a,0x60495a,0xbba189,0x7d7769]
         for(let i=0;i<6;i++){
            const X=(i%3-1)*.247,Z=-.801+.233*floor(i/3),tone=colors[(i+j)%7],Y=1.446+(i%3)*.014
            R(X,.781,Z,X,Y,Z,.109,tone,9)
            R(X,.941,Z,X,1.177,Z,.113,linen,9)
            R(X,Y-.026,Z,X,Y+.007,Z,.042,smoke,9)
            R(X,Y+.001,Z,X,Y+.011,Z,.024,0x181117,7)
            B(X,1.061,Z+.114,.072,.061,.012,0x412520)
         }
         for(let i=0;i<3;i++)for(let t of pair){
            const V=(i*2+j+(t+1)*.5)%7
            B(t*.191,.854+i*.097,.019+i*.033,.341,.094,.248,colors[V],.081*i)
         }
         for(let s of pair)for(let i=0;i<3;i++){
            const u=(i-1)*.257,v=.528+s*.119
            B(u,.903,v,.189,.227,.207,colorway[(i+3*j)%12],s*.116)
            R(u,1.005,v,u,1.123,v,.059,pewter,6)
            R(u,1.107,v,u,1.138,v,.067,page.steel,7)
         }
         shade(0,.015,0,2.074,3.409)
      })
   }
   function atelier(upper){
      G(0,upper?top:floorA,0,0,()=>{
         for(let i=0;i<8;i++){
            const z=-5.654-i*3.667
            const x=-7.568
            B(x,1.556,z,.389,3.074,3.249,page.plaster)
            B(x+.326,2.263,z,.632,.089,3.189,lining.wood)
            B(x+.49,2.203,z,.102,.03,3.068,page.light)
            if(i%2===1){
               for(let h=0;h<6;h++){
                  const Z=z+(h-2.5)*.481
                  B(x+.391,2.506,Z,.303,.41,.391,colorway[(h+(upper?4:1)+i)%14])
                  R(x+.428,2.749,Z-.126,x+.428,2.776,Z+.123,.016,cocoa,5)
                  for(let d of pair)R(x+.428,2.784,Z+d*.125,x+.428,2.612,Z+d*.135,.013,cocoa,4)
                  B(x+.549,2.529,Z,.013,.062,.103,page.pearl)
               }
            }else{
               for(let j=0;j<2;j++)for(let h=0;h<6;h++){
                  const Z=z+(h-2.5)*.486
                  B(x+.375,2.349+j*.12,Z,.48,.114,.419,colorway[(h+i)%14],.04*sin(h+j))
               }
            }
         }
         for(let z of [-4.213,-8.094,-11.976,-31.842]){
            B(7.421,1.741,z,.302,3.306,3.351,lining.wood)
            B(7.061,2.332,z,.78,.122,3.26,page.cream)
            B(6.883,2.246,z,.068,.041,3.22,page.light)
            for(let j=0;j<3;j++){
               const Z=z+(j-1)*.818
               oval(6.93,2.481,Z,.192,.148,.171,colorway[(j+8)%14])
               B(6.788,2.397,Z,.224,.028,.238,colorway[(j+8)%14],.229,.036)
            }
         }
         for(let i=0;i<piers.length;i++){
            const z=piers[i]
            for(let x of [-2.593,1.861]){
               R(x,.135,z,x,.181,z,.345,page.steel,eco?7:12)
               shade(x,.021,z,2.96,2.317)
               if(upper)R(x,3.334,z,x,3.472,z,.33,page.pearl,12)
            }
            if(!eco&&i%2===0){
               const h=upper?3.192:3.627
               for(let x of [-4.919,upper&&i===4?1.239:4.613]){
                  if(!upper&&i===4)continue
                  B(x,h+.207,z,.071,.446,.031,pewter)
                  B(x,h,z,.117,.061,2.883,page.pearl)
                  B(x,h-.038,z,.089,.028,2.73,page.light)
                  plane(M.halo,x,h-.05,z,1.065,3.697,0,H)
               }
            }
         }
         if(upper){
            // Coral fitting-room vestibule and curved back bench.
            B(-4.853,1.814,-34.806,5.876,3.616,.295,0xc5705b)
            B(-7.597,1.769,-33.371,.352,3.541,2.838,0xb7624e)
            plane(channel.red,-4.773,2.754,-34.641,5.521,1.183)
            B(-4.744,.013,-32.116,5.488,.022,5.257,0xc6876b)
            B(-5.851,.264,-33.791,2.201,.509,.733,0x9f4939)
            B(-5.86,.638,-34.102,2.237,.594,.211,0xb96352,0,-.116)
            for(let s of pair){
               const x=-5.858+s*1.074
               R(x,.074,-33.791,x,.512,-33.791,.361,0xa94b41,12)
            }
            B(-2.688,1.048,-34.655,.97,2.089,.096,0xc4826f)
            P(-2.689,1.072,-34.593,.859,1.914,lining.glass)
            R(-4.219,.029,-34.063,-4.219,.613,-34.063,.291,0xd5816e,10)
            for(let j=0;j<15;j++){
               const a=j*2.397
               oval(-4.219+.18*cos(a),.769+.126*sin(2*a),-34.063+.171*sin(a),.107,.197,.05,
                  j%2?0x41562b:0x678b4d,a,.716)
            }
            for(let x of [-5.167,4.443])R(x,3.151,-3.236,x,3.207,-3.236,1.392,page.light,21)
         }
      })
   }
   function units(upper){
      G(0,upper?top:floorA,0,0,()=>{
         for(let [j,[x,z,type]] of (upper?stores:displays).entries()){
            if(type===0)dress(x,z,H,j*2,j%2===0)
            else if(type===1)island(x,z,H,j+3)
            else if(type===3)matTable(x,z,j)
            else platforms(x,z,type,upper)
         }
         for(let i=0;i<8;i++){
            const z=-5.674-i*3.667
            dress(-7.202,z,H,i+3,!!(i%2))
         }
         for(let i=0;i<3;i++)dress(6.959,-4.212-i*3.882,-H,i+1,i>0)
         dress(6.878,-31.842,-H,5)
         for(let i=0;i<3;i++){
            const x=2.196+i*1.619
            B(x,1.788,-34.393,.486,.378,.118,smoke)
            B(x,1.781,-34.307,.398,.276,.087,0x8c9c99)
         }
         if(upper){
            print('lulu',-4.591,2.442,-35.727,3.261,.627,0,0,0,page.label)
            for(let i=0;i<2;i++)figure(-5.211-i*1.28,.033,-31.087,.288,i,0xa88972,0x3f3d48)
         }else{
            print('lulu',-4.567,2.699,-35.531,3.365,.639,0,0,0,page.label)
            B(-4.685,.622,-33.841,5.328,1.233,.914,alabaster)
            B(-4.676,1.28,-33.847,5.467,.133,1.087,page.pearl)
            B(-3.117,1.59,-33.836,.521,.461,.14,iron,0,-.137)
         }
         for(let [x,z,a] of [[-.627,-5.903,-1.28],[-3.96,-13.829,-.87],[3.326,-8.285,1.808],[-6.122,-17.457,-.07],[.659,-31.954,.383],[-2.377,-24.685,2.713]])
            actor(x,z,a,'browse',0,.012)
         if(!upper)actor(-4.876,-34.921,.433,'clerk',0,.006)
      })
   }


   // Finishes repeat in metres. The small atlas contains the bakery's
   // handwritten shelf cards, beverage labels and layered bar lighting.
   function bistroFinishes(){
      if(k.shared.sohoBistroFinishes)return
      const rand=k.rng(780212)
      const grain=k.tex(256,256,c=>{
         const g=c.createLinearGradient(0,0,0,256)
         for(let [t,col] of [[0,'#512111'],[.189,'#773716'],[.524,'#421c11'],[.731,'#6a2513'],[1,'#512111']])g.addColorStop(t,col)
         c.fillStyle=g;c.fillRect(0,0,256,256)
         for(let j=0;j<321;j++){
            const x=rand()*362-152,y=rand()*256
            c.strokeStyle=j%3?'#29080070':'#dca97042'
            c.lineWidth=.477+rand()*1.986;c.beginPath()
            c.moveTo(x,y);c.bezierCurveTo(x+45,y+rand()*9-4,x+131,y+rand()*5-3,x+206,y+rand()*8-4);c.stroke()
         }
         for(let i=0;i<5;i++){
            const x=rand()*256,y=rand()*256
            c.fillStyle='#210c0767';c.beginPath();c.ellipse(x,y,11,2,.129,0,PI*2);c.fill()
         }
      })
      const stucco=k.tex(256,256,c=>{
         c.fillStyle='#bd8448';c.fillRect(0,0,256,256)
         for(let j=0;j<681;j++){
            c.fillStyle=j%3?'#e9bc7c31':'#693d2952'
            c.beginPath();c.ellipse(rand()*256,rand()*256,1+rand()*13,1+rand()*6,rand()*PI,0,2*PI);c.fill()
         }
         for(let j=0;j<1033;j++){
            c.fillStyle=j%2?'#f6dccb38':'#62391538'
            c.fillRect(256*rand(),256*rand(),2+rand()*3,.6+rand()*3)
         }
      })
      const crust=k.tex(512,512,c=>{
         for(let i=0;i<4;i++){
            c.save();c.translate(256*(i%2),i>=2?256:0)
            c.beginPath();c.rect(0,0,256,256);c.clip()
            const g=c.createLinearGradient(0,0,0,256)
            g.addColorStop(0,'#642715');g.addColorStop(.33,'#8e381d')
            g.addColorStop(.51,['#ca7133','#ad5926','#91461d','#bb7433'][i])
            g.addColorStop(.73,'#944123');g.addColorStop(1,'#642715')
            c.fillStyle=g;c.fillRect(0,0,256,256)
            for(let j=0;j<20;j++){
               c.fillStyle=j%2?'#e9cd8c35':'#702b1245'
               c.beginPath();c.ellipse(rand()*256,102+rand()*66,9+rand()*20,11+rand()*17,rand()*2*PI,0,2*PI);c.fill()
            }
            const n=[5,4,3,2][i]
            for(let j=0;j<n;j++){
               c.save();c.translate((j+.5)*256/n,129+rand()*24-12);c.rotate(-.61-.18*rand())
               c.fillStyle='#5b200fe7';c.beginPath();c.ellipse(0,0,9,31+rand()*13,.038,0,PI*2);c.fill()
               c.fillStyle='#d59049';c.beginPath();c.ellipse(2,1,7,25+rand()*9,0,0,PI*2);c.fill()
               c.fillStyle='#f4c282';c.beginPath();c.ellipse(5,-4,3,22,-.031,0,PI*2);c.fill()
               c.restore()
            }
            if(i===2)for(let j=0;j<2;j++){
               c.fillStyle='#692512';c.beginPath();c.ellipse(99+j*46,128,7,107,1.051,0,PI*2);c.fill()
            }
            const count=eco?992:2137
            for(let j=0;j<count;j++){
               c.fillStyle=j%4===1?'#43140891':i===1||i===2?'#edf0ca9b':'#ffc77265'
               c.fillRect(rand()*256,65+rand()*128,.79+rand()*4,.41+rand()*3)
            }
            c.restore()
         }
      })
      for(let m of [grain,stucco,crust]){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4}
      grain.repeat.set(.849,2.73);stucco.repeat.set(.594,.519)
      const finish=(map,emissive,roughness=.664)=>new T.MeshStandardMaterial({map,emissiveMap:map,emissive,roughness})
      k.shared.sohoBistroFinishes={mahogany:finish(grain,0x702f14,.361),plaster:finish(stucco,0x914a15),crust:finish(crust,0xb7773c,.651)}
   }
   function bistroAtlas(){
      const kit=k.shared.sohoBistroFinishes
      if(kit.work)return
      const rand=k.rng(6712),sheets={}
      const work=k.tex(1024,1024,c=>{
         function tile(key,x,y,w,h,fill,body){
            c.save();c.translate(x,y);c.fillStyle=fill;c.fillRect(0,0,w,h)
            c.beginPath();c.rect(0,0,w,h);c.clip()
            sheets[key]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
            c.textAlign='center';c.textBaseline='middle';body(w,h);c.restore()
         }
         const names=['Baguette','Pain de campagne','Pain aux noix','Seigle','Brioche','Pain de mie',
            'Tarte aux fraises','Tarte citron','Chocolat','Croissant','Noisette','Fruits rouges']
         for(let j=0;j<12;j++)tile('tag'+j,j%4*256,floor(j/4)*125,256,125,'#edd7ac',()=>{
            c.lineWidth=3;c.strokeStyle='#694131';c.strokeRect(6,6,244,113)
            c.fillStyle='#762418';c.font='bold 18px Georgia';c.fillText('B A L T H A Z A R',128,29,182)
            c.font='italic bold 28px Georgia';c.fillStyle='#37251a';c.fillText(names[j],128,65,218)
            c.font='18px Georgia';c.fillText('•   '+[4,9,11,10,9,8,11,9,10,5,10,12][j]+'.00   •',128,98)
         })
         for(let j=0;j<8;j++)tile('label'+j,j*128,375,128,108,
            ['#f5dfbd','#d88832','#eed49d','#ecdabb','#70231c','#efc783','#ce9c71','#efe3c4'][j],()=>{
            c.fillStyle=j===4?'#fff5ed':'#5c1709';c.strokeStyle=c.fillStyle
            c.strokeRect(5,7,118,93)
            c.font='bold 16px Georgia';c.fillText(['VALLÉE','ALSACE','CHÂTEAU','MÉDOC','ROSÉ','VIGNERON','SANCERRE','BORDEAUX'][j],64,34,102)
            c.beginPath();c.ellipse(64,57,19,12,0,0,PI*2);c.fill()
            c.font='14px Georgia';c.fillText(2015+j+'  •  VIN',64,85,96)
         })
         tile('light',0,483,1024,133,'#d69537',(w,h)=>{
            const g=c.createLinearGradient(0,0,0,h)
            for(let [a,b] of [[0,'#ffe789'],[.51,'#995122'],[1,'#f5a82e']])g.addColorStop(a,b)
            c.fillStyle=g;c.fillRect(0,0,w,h)
            for(let j=0;j<24;j++){
               const x=42*j+27,t=12+rand()*23
               c.fillStyle=['#2b1910','#684525','#4e2714','#1d2316'][j%4]
               c.fillRect(x-6,t,12,37);c.fillRect(x-16,t+27,32,144)
               c.fillStyle='#f4d79a';c.fillRect(x-14,t+46,28,26)
               c.fillStyle='#bd5b2b';c.fillRect(x-6,t+4,12,9)
               c.fillStyle='#ffe9b2b5';c.fillRect(x+6,t+27,3,71)
            }
         })
         tile('tin',0,616,400,408,'#b17f4e',()=>{
            for(let i=0;i<5;i++)for(let j=0;j<5;j++){
               const x=i*80,y=j*81.6
               for(let t=0;t<3;t++){
                  c.strokeStyle=['#673f26','#e4a45e','#82512e'][t];c.lineWidth=2
                  c.strokeRect(x+t*2,y+t*2,80-t*4,81.6-t*4)
                  c.beginPath();c.arc(x+40,y+41,26+t*2,0,PI*2);c.stroke()
               }
               for(let t=0;t<5;t++){
                  c.strokeStyle='#885832';c.beginPath();c.ellipse(x+40,y+41,23,6,t*PI/5,0,PI*2);c.stroke()
                  c.strokeStyle='#d2a36e';c.beginPath();c.ellipse(x+39,y+40,21,5,t*PI/5,0,PI*2);c.stroke()
               }
            }
         })
         tile('board',400,616,283,408,'#372a1b',()=>{
            c.lineWidth=3;c.strokeStyle='#b58d58';c.strokeRect(9,11,266,383)
            c.fillStyle='#eedaa7';c.font='italic 37px Georgia';c.fillText('Café',143,55)
            c.font='20px Georgia'
            for(let [i,t] of ['Expresso','Café au lait','Cappuccino','Café allongé','Chocolat chaud','Thé glacé','Jus frais','Citron pressé'].entries())
               c.fillText(t+'   •   '+[4,6,6,5,6,5,8,8][i],143,109+i*35,242)
         })
         tile('bread',683,616,341,213,'#733314',()=>{
            c.fillStyle='#ffe1a1';c.font='bold 31px Georgia';c.fillText('C R O I S S A N T S',170,49,279)
            c.font='bold 52px Georgia';c.fillText('BAGUETTES',170,111,297)
            c.font='bold 27px Georgia';c.fillText('&   B R I O C H E S',170,171,272)
         })
         tile('clock',683,829,192,195,'#302014',()=>{
            c.translate(96,98)
            c.fillStyle='#ffd57a';c.beginPath();c.arc(0,0,85,0,PI*2);c.fill()
            c.fillStyle='#392017';c.font='bold 23px Georgia'
            for(let i=0;i<12;i++)c.fillText(i||12,67*sin(i*PI/6),-67*cos(i*PI/6))
            c.rotate(.79);c.fillRect(-3,-52,6,63);c.rotate(-1.4);c.fillRect(-3,-37,6,46)
         })
         tile('today',875,829,149,195,'#e8ce9a',()=>{
            c.fillStyle='#831f13';c.font='bold 25px Georgia';c.fillText('AUJOURD’HUI',75,35,124)
            c.font='bold 78px Georgia';c.fillText('15',75,96,114)
            c.font='21px Georgia';c.fillText('SAMEDI',75,152,121)
         })
      })
      kit.sheets=sheets
      kit.work=new T.MeshStandardMaterial({map:work,emissiveMap:work,emissive:0xd18c42,roughness:.617})
   }
   function label(id,x,y,z,w,h,a=0,b=0){
      plane(cafe.work,x,y,z,w,h,a,b,0,cafe.sheets[id])
   }
   function lighting(){
      if(k.shared.balthazar)return k.shared.balthazar
      const r=k.rng(1997)
      // A separate, hand-painted virtual room sits behind the two
      // oxidised mirrors. The reflected view moves as the eye passes.
      const map=k.tex(1024,512,c=>{
         const paint=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
         function orb(x,y,r,col){
            c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()
         }
         paint(0,0,1024,512,'#c2955a')
         for(let x=10;x<1034;x+=167){
            paint(x,93,154,354,'#37251c')
            paint(x+7,101,139,331,'#e4c599')
            paint(x+12,114,129,284,'#847667')
            for(let j=0;j<4;j++){
               paint(x+10,101+j*54,133,5,'#34261c')
               paint(x+9,109+j*54,131,3,'#aa7949')
            }
            paint(x+74,101,6,297,'#39291f')
            paint(x+3,181,145,48,'#983c2a')
            for(let j=0;j<19;j++)paint(x+17+j*6,198,3,r()*11+4,'#d3aa72')
         }
         for(let j=0;j<5;j++){
            const x=16+j*257
            paint(x-32,24,66,447,'#825c37');paint(x-34,160,73,306,'#2f1c12')
            paint(x-26,225,54,116,'#ffda86');paint(x-13,230,27,111,'#fffde6')
            paint(x-28,309,55,4,'#573428')
            paint(x+64,43,111,17,'#ffe3b6')
            paint(x+57,36,124,6,'#473221')
            paint(x+116,0,5,78,'#4b3222')
            orb(x+118,91,19,'#fff6d9')
         }
         paint(0,389,1024,135,'#522218')
         for(let j=0;j<36;j++){
            const x=r()*1064-21,z=321+r()*113
            orb(x,z,24,r()>.5?'#392514':'#60504b')
            paint(x-32,z+18,63,55,'#38231a')
            paint(x-33,z+61,136,6,'#e3c790')
            orb(x+64,z+35,9,'#f3dcba')
         }
         for(let i=0;i<4703;i++)paint(r()*1024,r()*512,.56+r()*2.48,.9+r()*4.13,i%2?'#c5a46149':'#40230f42')
      })
      const mirror=new T.MeshBasicMaterial({map,color:0xc2b89c,toneMapped:false})
      mirror.onBeforeCompile=shader=>{
         const varying='varying vec3 bDiningPos; varying vec3 bDiningNorm;\n'
         shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
           #include <project_vertex>
           bDiningPos=(modelMatrix*vec4(transformed,1.)).xyz;
           bDiningNorm=normalize(mat3(modelMatrix)*objectNormal);
         `.replace('objectNormal','normal'))
         shader.fragmentShader=varying+shader.fragmentShader.replace('#include <map_fragment>',`
           vec3 n=normalize(bDiningNorm);
           vec3 view=normalize(bDiningPos-cameraPosition);
           float u=dot(view,vec3(n.z,0.,-n.x));
           vec2 samplePoint=clamp(vMapUv*vec2(.42,.667)+vec2(.296,.167)+vec2(.274*u,.159*view.y),.001,.999);
           vec4 panel=texture2D(map,samplePoint);
           panel.rgb=mix(panel.rgb,vec3(.21,.118,.056),.29);
           diffuseColor*=panel;
         `)
      }
      mirror.customProgramCacheKey=()=>'Balthazar silvering'
      // Mosaic floor in room coordinates. Each bright patch lines up with
      // a pendant, a window, a backlit support or the long brass bar.
      const marble=k.tex(eco?512:1024,eco?512:1024,c=>{
         c.scale((eco?512:1024)/17.144,(eco?512:1024)/14.635);c.translate(10.636,14.651)
         c.fillStyle='#493830';c.fillRect(-10.636,-14.651,17.144,14.635)
         for(let j=-35;j<=0;j++)for(let i=-26;i<=15;i++){
            const x=i*.431,z=j*.431,w=.428,h=.064
            const t=r()*.211
            c.fillStyle='rgb('+(182+119*t)+','+(151+105*t)+','+(110+112*t)+')'
            c.beginPath();c.moveTo(x+h,z);c.lineTo(x+w-h,z);c.lineTo(x+w,z+h)
            c.lineTo(x+w,z+w-h);c.lineTo(x+w-h,z+w);c.lineTo(x+h,z+w);c.lineTo(x,z+w-h)
            c.lineTo(x,z+h);c.closePath();c.fill()
            c.lineWidth=.008;c.strokeStyle='#faedcd6a';c.stroke()
            if((i+j)%3===0){
               c.strokeStyle='#64534440';c.lineWidth=.007;c.beginPath()
               c.moveTo(x+.052,z+.04);c.bezierCurveTo(x+r()*.37,z+.25,x+r()*.33,z+.13,x+.321,z+.396);c.stroke()
            }
         }
         function patch(x,y,w,d,col){
            c.save();c.translate(x,y);c.scale(w,d)
            const g=c.createRadialGradient(0,0,0,0,0,1)
            g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
            c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
         }
         patch(-4.2,-13.04,8.61,4,'#4521118f')
         patch(-9.611,-6.68,3.11,8,'#522a1486')
         patch(3.314,-7.303,2.315,9,'#3014109e')
         for(let z of [-2.57,-7.136,-11.702]){
            for(let x of [-8.583,-4.268,-.021])patch(x,z,2.811,3.28,'#ffdfaaba')
            patch(1.681,z,1.011,1.721,'#efac58a1')
         }
         for(let x of [-6.432,-2.148,2.144])for(let z of [-4.788,-9.866])
            patch(x,z,1.641,1.716,'#f6be7f92')
         for(let x of [-8.583,-4.268,-.021,4.287])patch(x,-.681,2.616,4.617,'#fff8e1dd')
         for(let z of windowSeats)patch(-9.079,z,2.018,1.166,'#442301ac')
         for(let z of guestRows)for(let s of pair)patch(-3.888+s*1.082,z,1.7,1.184,'#2c1407a0')
         for(let i=0;i<10;i++)patch(2.847,-7.375+(i-4.5)*1.184,.767,.764,'#38241b9b')
      })
      marble.anisotropy=4
      const bottle=new T.MeshStandardMaterial({color:0x395232,roughness:.277,metalness:.238,emissive:0x15220c})
      const floor=new T.MeshStandardMaterial({map:marble,emissiveMap:marble,emissive:0x9e5f31,roughness:.388})
      const walls=k.shared.sohoBistroFinishes.plaster
      const tin=new T.MeshStandardMaterial({color:0x574334,emissive:0x341c0f,roughness:.693})
      const ceramic=new T.MeshStandardMaterial({color:0xf4e4bf,emissive:0xba813c,roughness:.283})
      const copper=new T.MeshStandardMaterial({color:0xc4733f,emissive:0x753316,roughness:.465,metalness:.49})
      const wine=new T.MeshStandardMaterial({color:0x64211c,emissive:0x451414,roughness:.558})
      return k.shared.balthazar={...k.shared.sohoBistroFinishes,mirror,bottle,floor,walls,tin,ceramic,copper,wine}
   }
   const dark=0x2b1711,frameTone=0x4a2117,brassTone=0xa07342
   let cafe
   function brasserie(){
      cafe=lighting()
      const A=cafe
      spring(()=>G(0,floorD,0,0,()=>{
         floorPatch(-10.636,6.508,-14.651,-.016,0,A.floor,[0,1,1,0])
         B(-2.08,3.771,-7.415,17.162,.163,14.651,A.walls)
         B(-2.02,1.914,-14.608,17.074,3.998,.284,A.walls)
         B(-10.557,1.921,-7.376,.198,3.85,14.621,A.walls)
         B(6.384,1.693,-7.438,.249,4.302,14.863,A.walls)
         for(let x of [-6.432,-2.148,2.144]){
            B(x,3.652,-7.298,.627,.268,14.424,A.walls)
            for(let t of pair)B(x+t*.324,3.579,-7.318,.104,.169,14.297,brassTone)
            for(let z of [-4.788,-9.866]){
               B(x,1.86,z,.574,3.695,.573,A.walls)
               B(x,1.151,z,.716,2.223,.704,A.mahogany)
               B(x,.129,z,.761,.257,.752,dark)
               B(x,2.157,z,.794,.142,.783,dark)
               B(x,2.293,z,.868,.147,.856,A.mahogany)
               B(x,3.449,z,.893,.163,.921,0xbb874e)
               for(let j=0;j<4;j++)G(x,0,z,H*j,()=>{
                  B(0,1.454,.361,.483,.917,.037,page.warm)
                  frame(0,1.458,.391,.512,.934,.056,dark,.052)
                  for(let t of pair)B(0,1.443+t*.24,.385,.413,.042,.035,frameTone)
                  if(j===1||j===3)plane(M.halo,0,1.391,.461,1.024,1.205)
               })
            }
         }
         for(let j=0;j<3;j++){
            const z=-2.57-j*4.566
            for(let x of [-8.583,-4.268,-.021]){
               B(x,3.149,z,2.062,.219,.387,page.warm)
               B(x,3.306,z,2.175,.156,.478,dark)
               for(let s of pair){
                  B(x+s*1.063,3.166,z,.072,.296,.452,frameTone)
                  R(x+s*.639,3.354,z,x+s*.639,3.693,z,.018,page.gold,5)
               }
               if(!eco)plane(M.halo,x,3.063,z,3.246,1.283,0,H)
            }
         }
         for(let i=0;i<3;i++){
            const x=i===1?.036:-4.31,z=i===2?-9.858:-4.761
            R(x,2.939,z,x,3.692,z,.037,dark,6)
            R(x,2.838,z,x,3.033,z,.194,frameTone,10)
            for(let j=0;j<4;j++)G(x,2.921,z,.64+j*H,()=>B(.611,0,0,1.071,.069,.193,0x573425,0,.177))
         }
         // Large mirrored wall panels, dark frame and narrow gilded beads.
         function mirror(x,z,a,w){
            G(x,0,z,a,()=>{
               B(0,1.952,.033,w+.217,3.042,.211,frameTone)
               P(0,2.043,.156,w,2.674,A.mirror)
               frame(0,2.051,.185,w+.102,2.789,.117,dark,.121)
               frame(0,2.012,.246,w-.111,2.677,.056,page.gold,.026)
               arc(0,3.105,.292,w-.109,.281,.083,.099,dark,18)
               for(let s of pair)B(s*w*.166,1.991,.173,.022,2.487,.027,brassTone)
               B(0,1.776,.172,w-.111,.021,.026,brassTone)
               B(0,.964,.201,w+.211,.201,.293,dark)
               print('panel',0,.337,.257,w,.605)
            })
         }
         for(let i=0;i<3;i++)mirror(-8.518+i*4.317,-14.439,0,3.808)
         for(let z of [-3.605,-8.518,-12.076])mirror(-10.428,z,H,z===-12.076?2.953:3.976)
         // A narrow host console beside the vestibule.
         B(-1.934,.612,-2.816,.992,1.153,.494,dark)
         B(-1.948,1.226,-2.831,1.157,.113,.564,cocoa)
         print('board',-1.967,1.318,-2.785,.39,.437,0,-1.441)
         actor(-2.012,-3.564,.144,'clerk')
      }))
   }


   function roomDetail(){
      const A=cafe
      spring(()=>G(0,floorD,0,0,()=>{
         label('clock',0,2.933,-2.257,.61,.619,PI)
         B(0,2.821,-2.195,2.74,.673,.083,A.mahogany)
         for(let j=0;j<4;j++){
            const x=-8.583+4.302*j
            for(let t=0;t<3;t++)label('tin',x,3.676,-2.527-t*4.745,4.279,4.731,0,H)
         }
         for(let i=0;i<4;i++){
            const z=-.382-i*4.516
            B(-2.043,3.627,z,16.789,.263,.414,A.plaster)
            B(-2.037,3.498,z,16.833,.044,.525,0xc59561)
            for(let s of pair)B(-2.041,3.583,z+s*.207,16.902,.065,.089,brassTone)
         }
         // The original luminous supports have an opaque silver centre
         // with two rows and two side strips of amber glass.
         for(let x of [-6.432,-2.148,2.144])for(let z of [-4.788,-9.866]){
            for(let j=0;j<4;j++)G(x,0,z,H*j,()=>{
               B(0,1.427,.418,.301,.436,.023,dark)
               P(0,1.428,.434,.267,.409,A.mirror)
               for(let s of pair){
                  B(.127*s,1.465,.415,.024,.908,.04,dark)
                  B(0,1.451+s*.682,.366,.449,.131,.081,A.mahogany)
               }
               B(0,2.018,.407,.451,.067,.097,dark)
               B(0,.553,.362,.487,.484,.037,A.mahogany)
               frame(0,.554,.398,.423,.431,.043,frameTone,.027)
               B(0,2.356,.352,.866,.046,.232,page.gold)
               B(0,3.361,.337,.791,.091,.136,brassTone)
               if(!eco)plane(M.halo,0,1.412,.519,1.464,2.363)
            })
         }
         // The spring-line mirrors and a rounded clock above the doors.
         for(let x of [-8.419,-4.113,.217]){
            const u=x+.35
            B(u,3.311,-14.023,.852,.34,.092,frameTone)
            for(let j=0;j<6;j++)B(u,3.205+.044*j,-13.969,.743,.024,.046,dark,0,.172)
         }
         for(let j of [-1,1]){
            const x=j*1.234
            B(x,1.836,-2.239,.237,1.474,.132,A.mahogany)
            B(x,1.749,-2.343,.122,1.207,.087,page.warm)
            B(x,.563,-2.218,.376,1.072,.131,A.mahogany)
         }
         B(.017,3.331,-2.22,2.998,.087,.161,dark)
         for(let z of [-2.498,-11.532]){
            for(let x of [-8.593,-4.264,-.04])if(!eco){
               plane(M.halo,x,3.432,z,4.39,2.223,0,H)
            }
         }
      }))
   }
   function cellarBar(){
      const A=cafe
      spring(()=>G(6.127,floorD,-7.375,-H,()=>{
         const oak=A.mahogany
         B(.013,1.858,-.023,12.931,3.677,.148,oak)
         for(let j=0;j<4;j++){
            const x=(j-1.5)*3.091
            B(x,2.164,.076,2.925,2.652,.104,0x89502e)
            for(let i=0;i<5;i++){
               const y=1.137+i*.473
               B(x,y,.192,3.064,.079,.389,oak)
               B(x,y-.073,.329,3.067,.056,.134,page.warm)
               label('light',x,y+.223,.136,2.839,.378)
               if(!eco)plane(M.halo,x,y+.196,.269,2.834,.681)
               const n=eco?9:13
               for(let r=0;r<n;r++){
                  const ix=(r+3*j+i*2)%8
                  const u=x+(r+.5-n*.5)*(2.735/n),h=.212+.032*sin(r*1.17+i)
                  const tone=[A.bottle,0x45221a,0x36281e,A.bottle,A.copper,0x3b1617,0x465122,0x482215][ix]
                  if(eco)B(u,y+h*.5+.037,.241,.122,h,.116,tone)
                  else{
                     R(u,y+.038,.247,u,y+h+.039,.247,.072,tone,6)
                     R(u,y+h+.018,.247,u,y+h+.072,.247,.05,tone,6)
                  }
                  B(u,y+h+.083,.247,.047,.108,.051,tone)
                  B(u,y+h+.131,.248,.054,.038,.056,ix%3?0x911912:page.gold)
                  label('label'+ix,u,y+.151,.321,.114,.107)
                  if(!eco)B(u-.042,y+.139,.305,.008,.171,.014,0xcdaad4)
               }
            }
            for(let s of pair){
               const u=x+1.462*s
               B(u,1.941,.189,.151,3.547,.386,oak)
               B(u,3.498,.233,.214,.183,.444,brassTone)
               B(u,3.256,.379,.17,.193,.107,oak)
            }
            R(x,2.666,1.891,x,3.785,1.891,.017,page.gold,5)
            oval(x,2.459,1.891,.231,.229,.226,page.light)
            R(x,2.637,1.891,x,2.716,1.891,.117,A.copper,8)
            plane(M.halo,x,2.472,2.141,1.674,1.661)
            if(!eco)for(let i=0;i<9;i++){
               const u=x-.998+i*.258
               R(u,.877,.417,u,1.083,.416,.014,page.steel,4)
               R(u,.868,.417,u,.994,.417,.059,page.steel,5)
            }
         }
         for(let s of pair)G(s*5.116,0,.316,0,()=>{
            // Ochre corbels flanking the illuminated liquor cabinet.
            B(0,2.292,0,.713,2.71,.288,A.plaster)
            B(0,3.426,.032,.861,.194,.539,A.copper)
            B(0,3.545,.049,1.036,.091,.701,brassTone)
            B(0,1.608,.127,.544,.181,.416,brassTone)
            label('today',0,1.257,.167,.419,.546)
            for(let t of pair){
               R(.046*t,1.724,.203,.118*t,2.332,.243,.086,A.copper,7)
               R(.136*t,2.639,.237,.267*t,2.877,.231,.072,A.copper,7)
               R(.267*t,2.877,.231,.228*t,3.301,.239,.061,A.copper,7)
               oval(.242*t,3.301,.214,.117,.112,.089,A.copper)
               oval(.077*t,1.722,.235,.059,.054,.108,A.copper)
            }
            oval(0,2.443,.217,.217,.351,.152,A.copper)
            oval(0,2.863,.23,.134,.174,.116,A.copper)
            turned('corbel',[[.188,1.871],[.224,1.923],[.131,2.307],[.18,2.517]],0,0,.218,brassTone,9)
            for(let j=0;j<4;j++)B(0,2.078+j*.115,.402,.259,.039,.046,A.copper,0,0,.268)
            arc(0,2.811,.313,.291,.173,.052,.067,brassTone,6)
         })
         B(0,3.627,.221,12.842,.241,.483,dark)
         B(0,.498,2.229,12.211,.985,.803,oak)
         B(0,1.068,2.236,12.36,.114,.949,oak)
         B(0,.982,2.717,12.334,.058,.041,page.gold)
         B(0,.89,2.682,12.281,.041,.154,A.copper)
         B(0,1.101,2.706,12.327,.027,.032,brassTone)
         for(let i=0;i<5;i++)print('panel',(i-2)*2.39,.59,2.642,2.354,.714)
         R(-6.233,.186,2.927,6.236,.186,2.927,.033,page.gold,7)
         for(let i=0;i<10;i++){
            const x=(i-4.5)*1.184
            R(x,.096,3.27,x,.756,3.27,.047,page.gold,6)
            R(x,.033,3.27,x,.113,3.27,.238,dark,8)
            R(x,.712,3.27,x,.803,3.27,.253,A.copper,12)
            R(x,.766,3.27,x,.846,3.27,.279,A.wine,13)
            R(x,1.128,2.453,x,1.257,2.453,.051,M.pane,7)
            R(x,1.132,2.453,x,1.201,2.453,.045,0x8d4312,7)
            B(x+.152,1.131,2.474,.127,.012,.207,linen,.158)
            if(i===1||i===2||i===4||i===6||i===7||i===9)actor(x,3.249,PI-.178,'diner',.814,.021,true)
            if(i%2===0)R(x,.186,2.922,x,.355,2.623,.034,brassTone,6)
         }
         for(let x of [-4.21,2.821]){
            R(x,1.173,2.187,x,1.484,2.185,.068,A.copper,7)
            R(x,1.453,2.167,x,1.452,2.442,.029,A.copper,6)
            B(x,1.569,2.331,.093,.266,.056,dark)
            actor(x+.52,1.194,.27,'clerk')
         }
      }))
   }
   function glassware(x,z,tone){
      const A=cafe
      R(x,.811,z,x,.829,z,.158,A.ceramic,10)
      R(x,.826,z,x,.838,z,.123,0xbb8645,10)
      oval(x-.028,.847,z-.021,.082,.014,.066,0x8d4423)
      oval(x+.046,.859,z+.038,.045,.029,.047,0x587325)
      oval(x+.081,.876,z+.034,.023,.021,.021,0xb42a13)
      for(let s of pair)B(x-.021,.861,z-.026+.038*s,.077,.004,.004,0x552313,.377)
      R(x+.237,.817,z-.086,x+.237,.911,z-.086,.006,page.steel,5)
      R(x+.237,.898,z-.086,x+.237,.96,z-.086,.038,A.wine,8)
      R(x+.237,.897,z-.086,x+.237,.992,z-.086,.043,M.pane,9)
      B(x-.22,.818,z+.056,.066,.012,.209,frost,.066)
      B(x-.222,.829,z+.036,.014,.008,.194,page.steel)
      B(x+.202,.821,z+.077,.017,.008,.167,page.steel)
   }
   function placeSetting(s,crosby){
      const wine=cafe.wine,plate=cafe.ceramic
      turned('plate',[[.003,.813],[.117,.813],[.162,.827],[.164,.838],[.157,.838],[.126,.825],[.099,.822],[0,.822]],0,0,0,plate,20)
      R(0,.821,0,0,.824,0,.119,0xbaa372,17)
      shade(0,.814,0,.519,.505)
      const dice=k.rng(14752+s*271+(crosby?357:0))
      // Two place settings at the reservable banquettes. Steak frites
      // and salad, in different courses on the opposite sides.
      if((s===-1)!==crosby){
         oval(-.039,.841,-.018,.069,.019,.094,0x704028,-.283)
         for(let i=0;i<5;i++)B(-.039,.858,-.063+i*.021,.077,.003,.003,0x371d11,.297)
         for(let i=0;i<12;i++){
            const a=(dice()-.6)*1.27
            B(.064+(dice()-.5)*.052,.832+i*.004,.015+(dice()-.5)*.051,.011,.011,.083+dice()*.051,
               i%3?0xedb24d:0xf1cc73,a,(dice()-.5)*.228)
         }
         oval(-.054,.865,-.031,.023,.006,.016,0xc9d191,.208)
         for(let i=0;i<4;i++)B(-.069+dice()*.039,.872,-.045+dice()*.029,.005,.004,.004,0x37551f)
      }else{
         for(let i=0;i<23;i++){
            const a=i*2.399,r=.089*Math.sqrt(i/23)
            oval(r*sin(a),.867-r*.363,r*cos(a),.046,.013,.016,
               [0x577a2a,0x9ba54b,0x577044,0x779549,0x486232][i%5],a+.381,.411*cos(i))
         }
         for(let i=0;i<5;i++)oval(.079*cos(i*1.28),.871,.079*sin(i*1.28),.017,.013,.017,i%2?0xd24a21:0x891d0b)
         for(let i=0;i<6;i++)B(.117*(dice()-.5),.881,.146*(dice()-.5),.021,.019,.017,i%2?0xe3c494:0xf6e0b1,dice()-.5)
      }
      // White linen, rolled-edge knife, four-tine fork, wine and carafe.
      B(-.229,.821,.038,.083,.014,.201,0xfff6df,.039)
      B(-.231,.831,.034,.068,.01,.19,0xf3efe5,.024)
      R(-.221,.842,-.014,-.221,.842,.126,.005,page.steel,6)
      B(-.221,.844,-.024,.023,.007,.029,page.steel)
      for(let i=0;i<4;i++)B(-.230+.006*i,.845,-.054,.0028,.005,.042,page.steel)
      B(.208,.827,.061,.016,.012,.103,page.steel)
      B(.205,.828,-.047,.021,.004,.116,page.steel)
      G(.237,0,-.113,0,()=>{
         R(0,.814,0,0,.82,0,.039,page.steel,12)
         R(0,.818,0,0,.917,0,.004,page.steel,6)
         turned('ballon',[[.005,.911],[.038,.934],[.046,.957],[.038,1.018]],0,0,0,M.pane,13)
         turned('rouge',[[0,.919],[.034,.939],[.042,.961],[.04,.971],[0,.971]],0,0,0,wine,12)
         R(.04,.947,-.003,.036,1.018,-.003,.0017,page.light,4)
      })
   }
   function rose(x,z){
      turned('budGlass',[[.036,.814],[.039,.827],[.039,.917],[.018,.956],[.02,.989],[.026,.997]],x,0,z,cafe.bottle,12)
      R(x,.987,z,x-.008,1.087,z+.003,.003,0x335027,6)
      oval(x+.014,1.025,z,.031,.012,.018,0x254721,.249,.524)
      oval(x-.019,1.042,z,.027,.009,.017,0x425830,-.527,-.344)
      for(let i=0;i<12;i++){
         const a=i*2.399,r=.029*i/12
         oval(x-.009+cos(a)*r,1.097-.482*r,z+sin(a)*r,.017,.026,.013,
               [0xe49985,0xecb3a5,0xf8c8b0,0xe0ac8b][i%4],a,-.3+r*19)
      }
   }
   function tables(){
      const A=cafe
      function two(x,z,seat,side,guest,outer=false){
         const napkin=guest?0xb47f46:0xe3c48e
         R(x,.067,z,x,.724,z,.082,dark,7)
         R(x,.02,z,x,.104,z,.323,frameTone,7)
         if(outer){
            R(x,.739,z,x,.808,z,.589,page.gold,15)
            R(x,.789,z,x,.812,z,.572,A.ceramic,15)
         }else{
            B(x,.745,z,1.097,.133,.983,A.ceramic)
            B(x,.682,z,1.112,.033,.994,brassTone)
         }
         shade(x,.026,z,2.89,1.92)
         if(side===1&&guest===1&&(z===-7.483||z===-8.838)){
            for(let s of pair)G(x+s*.272,0,z,s*H,()=>placeSetting(s,outer))
            rose(x,z-.294)
         }else{
            for(let s of pair)G(x+s*.27,0,z,s*H,()=>glassware(0,0,napkin))
            R(x,.812,z-.272,x,1.073,z-.272,.035,A.bottle,8)
            oval(x,1.091,z-.272,.048,.052,.038,0xefc1b2)
         }
         const u=x+.886*side
         G(u,0,z,-side*H,()=>{
            for(let s of pair){
               for(let t of pair)B(.186*s,.247,.167*t,.043,.489,.043,frameTone)
               B(.193*s,.68,-.179,.046,.561,.049,frameTone,0,-.14)
            }
            B(0,.463,0,.473,.067,.456,0x582f1a)
            B(.011,.883,-.186,.474,.094,.072,frameTone)
            B(0,.699,-.177,.286,.258,.048,cocoa)
         })
         if(guest===1||guest===3)actor(u,z,-side*H+.122,'diner',.481,0,true)
         if(guest>1)actor(seat,z,side*H-.122,'diner',.463,0,true)
      }
      function bench(x,z,span,direction){
         G(x,0,z,direction*H,()=>{
            B(0,.194,0,span,.373,.723,frameTone)
            B(0,.421,.039,span,.151,.68,A.wine)
            B(0,.778,-.265,span,.691,.187,A.wine,0,-.123)
            B(0,1.129,-.264,span+.036,.093,.149,dark)
            B(0,1.181,-.261,span+.014,.024,.059,page.gold)
            if(!eco){
               let n=max(3,round(span/.466))
               for(let j=0;j<n;j++){
                  const u=(j+.5-n*.5)*span/n
                  for(let t of [.69,.89])oval(u,t,-.16,.021,.022,.016,brassTone)
                  for(let s of pair){
                     const x=u+s*.22
                     R(x,.524,-.138,x,1.095,-.19,.007,0x461810,4)
                  }
               }
            }
            for(let y of [.472,.539,1.086])R(-span*.5,y,y<.5?.381:-.15,span*.5,y,y<.5?.381:-.15,.011,0x9c4d32,6)
            if(direction===1&&x> -6){
               R(-span*.5,1.289,-.262,span*.5,1.289,-.262,.022,page.gold,7)
               for(let j=0;j<=6;j++){
                  const u=(j/6-.5)*span
                  R(u,1.147,-.262,u,1.292,-.262,.014,A.copper,6)
               }
            }
         })
      }
      spring(()=>G(0,floorD,0,0,()=>{
         bench(-9.893,-7.683,12.4,1)
         for(let [i,z] of windowSeats.entries())
            two(-9.086,z,-9.892,1,[3,0,2,1,0,3][i],true)
         for(let s of pair){
            bench(-3.884+s*.332,-8.46,7.516,s)
            for(let [i,z] of guestRows.entries())
               two(-3.888+s*1.082,z,-3.884+s*.387,s,s===1?[3,1,2,3][i]:[1,3,0,2][i])
         }
         // Low backs run parallel to the three Spring-facing windows.
         for(let [i,u] of [-8.514,-6.376,-4.232].entries()){
            two(u,-1.292,u-.793,1,i===1?1:3)
            const X=u-.793
            B(X,.473,-1.291,.48,.063,.441,0x7a4529)
            for(let s of pair){
               B(X-.224,.484,-1.291+.208*s,.049,.971,.044,A.mahogany)
               B(X+.192,.217,-1.291+.203*s,.041,.451,.042,A.mahogany)
            }
            B(X-.214,.872,-1.295,.071,.208,.482,A.mahogany)
         }
         for(let z of [-5.01,-9.197,-12.087]){
            const x=-3.86
            turned('brassPot',[[.213,0],[.252,.06],[.131,.231],[.237,.436],[.243,.466]],x,1.116,z,A.bottle,8)
            for(let i=0;i<(eco?9:19);i++){
               const u=x+cos(2.39*i)*(.145+i%3*.119),v=z+sin(2.39*i)*(.194+i%5*.076)
               const y=1.794+.351*sin(2*i)+i*.023
               R(x,1.456,z,u,y,v,.013,0x43502e,5)
               oval(u,y,v,.103,.086,.099,[0x6f8059,0xf1cb65,0xe4c59d,0x577345][i%4])
            }
         }
         actor(-7.491,-7.961,.73,'clerk')
         actor(.981,-12.331,-.412,'clerk')
         actor(-5.412,-2.914,2.671,'browse')
         actor(-6.571,-3.217,1.037,'browse')
      }))
   }
   const breadShapes=[]
   // Timber shelves, upright bread and two layers of pastries in the
   // glass case. Keep a clear line from the door to the sales counter.
   function loaf(x,y,z,h,radius,a,b,round=false){
      const index=(round?2:0)+((Math.round(x*579+y*734)+floor(z*391))&1)
      function profile(){
         const p=round?[[.018,-.496],[.666,-.456],[.938,-.291],[1,.021],[.919,.314],[.677,.452],[.046,.504]]:
            [[.031,-.499],[.739,-.471],[.933,-.326],[1,-.076],[.977,.186],[.923,.382],[.595,.482],[.054,.501]]
         const g=new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),eco?6:10)
         const a=g.attributes.uv
         for(let i=0;i<a.count;i++)a.setXY(i,.5*(index%2+.016+.968*a.getY(i)),.5*((index>1?0:1)+((a.getX(i)+.5)%1)))
         return g
      }
      const g=breadShapes[index]??=profile()
      m.makeRotationFromEuler(e.set(-.123,b,a,'YXZ')).scale(v.set(radius,h,radius*.739)).setPosition(x,y,z)
      k.add(g,cafe.crust,m)
   }
   function wheatLights(){
      const A=cafe
      spring(()=>G(bakery,floorE,0,0,()=>{
         for(let j=0;j<3;j++){
            const z=-1.633-j*2.824
            R(0,2.614,z,0,3.939,z,.022,brassTone,6)
            R(0,2.613,z,0,2.989,z,.079,A.copper,8)
            R(0,2.565,z,0,2.627,z,.115,page.gold,10)
            for(let i=0;i<6;i++)G(0,2.561,z,.427+i*PI/3,()=>{
               R(.027,.116,0,.227,.062,0,.016,brassTone,5)
               R(.227,.062,0,.339,.135,0,.016,brassTone,5)
               R(.339,.135,0,.37,.279,0,.016,brassTone,5)
               R(.37,.252,0,.37,.311,0,.067,A.copper,7)
               oval(.37,.387,0,.041,.101,.041,page.light)
               R(.022,.301,0,.169,.493,0,.011,A.copper,5)
               R(.169,.493,0,.34,.58,0,.011,A.copper,5)
               oval(.271,.547,0,.086,.027,.025,page.gold,0,.496)
               if(!eco)R(.021,.047,0,.141,-.14,0,.01,A.copper,5)
            })
            plane(M.halo,0,2.849,z+.076,1.375,1.298)
         }
      }))
   }
   function bakeryRoom(){
      const A=cafe
      spring(()=>G(bakery,floorE,0,0,()=>{
         floorPatch(-2.062,2.084,-13.582,-.009,.004,A.floor,[.454,.999,.697,.071])
         B(0,4.012,-7.057,4.225,.172,14.198,A.plaster)
         B(2.018,1.966,-7.119,.147,4.195,14.146,A.plaster)
         B(0,2.146,-9.361,4.127,4.451,.174,A.plaster)
         print('bread',0,3.453,-9.218,3.813,.699)
         B(0,.637,-6.879,3.893,1.24,.816,A.mahogany)
         B(0,1.242,-6.831,3.948,.119,.985,A.ceramic)
         print('panel',0,.684,-6.455,3.822,1.031)
         B(0,1.17,-6.39,4.053,.037,.038,page.gold)
         for(let i=0;i<3;i++){
            label('tin',0,3.909,-2.111-4.139*i,4.118,4.126,0,H)
            for(let s of pair)B(1.911*s,3.766,-3.001-2.892*i,.181,.164,3.133,0xd49761)
         }
         label('board',-1.946,2.219,-4.363,1.537,2.073,H)
         B(-1.979,2.225,-4.367,.07,2.137,1.644,A.mahogany)
         for(let s of pair){
            const X=1.294*s
            for(let j=0;j<3;j++){
               const y=.993+j*.487
               B(X,y,-.229,.856,.054,.322,A.mahogany)
               for(let i=0;i<5;i++){
                  const x=X+(i-2)*.157
                  loaf(x,y+.252,-.232,.434+.071*sin(i+j),.071,.087*s,.068*i,j===0)
               }
            }
            label('bread',X,1.601,-.031,.761,.449)
         }
         B(-.537,1.329,-6.772,.913,.056,.558,A.mahogany)
         for(let i=0;i<5;i++)loaf(-.836+.143*i,1.456,-6.772,.212,.079,.073*i,.078*i,true)
         B(.969,1.428,-6.984,.083,.274,.219,dark)
         B(.964,1.559,-6.936,.517,.311,.122,iron,0,.193)
         label('tag4',-.334,1.443,-6.408,.272,.126)
         for(let j=0;j<3;j++){
            const Y=.941+j*.666
            B(0,Y,-9.042,3.524,.102,.486,A.mahogany)
            for(let i=0;i<15;i++){
               const x=(i-7)*.225
               loaf(x,Y+.317,-8.96,.51+.099*sin(j*3+i),.089,-.163+.136*cos(i),.183*sin(i),j===0)
            }
            B(0,Y+.162,-8.707,3.541,.038,.043,page.gold)
            for(let s of pair)label('tag'+(2*j+(s>0?1:0)),s*.911,Y+.187,-8.68,.247,.117)
         }
         actor(.189,-7.872,-.232,'clerk')
         actor(.697,-5.481,-2.971,'browse')
      }))
   }
   function breadWall(){
      const A=cafe
      spring(()=>G(bakery,floorE,0,0,()=>G(1.819,0,-3.97,-H,()=>{
         B(0,1.828,0,4.637,3.637,.121,A.plaster)
         const dice=k.rng(4823)
         for(let j=0;j<5;j++){
            const Y=.372+j*.624
            B(0,Y,.222,4.688,.061,.434,A.mahogany)
            B(0,Y+.014,.456,4.679,.059,.036,0xd5a261)
            B(0,Y+.541,.282,4.646,.031,.076,page.warm)
            B(0,Y+.171,.469,4.688,.024,.024,A.copper)
            const n=j===2?19:j===4?14:12
            for(let i=0;i<n;i++){
               const x=(i+.5-n*.5)*4.399/n
               const baguette=j===2
               const h=baguette?.513+.083*dice():.303+dice()*.166
               const w=baguette?.071:.117+dice()*.048
               loaf(x,Y+.039+h*.5,.217+dice()*.091,h,w,.143*sin(i)+.038,.263*dice(),!baguette)
               if(j===0&&i%2===1)loaf(x+.08,Y+.107,.406,.163,.096,1.052,.237,true)
            }
            for(let s of [-1.423,.016,1.479]){
               R(s,Y+.171,.46,s,Y+.015,.46,.011,A.copper,5)
               B(s,Y+.127,.479,.024,.059,.014,smoke)
               label('tag'+((j+(s>.1?2:0))%6),s,Y+.117,.492,.198,.099)
               if(j>0)R(s,Y-.078,.347,s,Y-.212,.072,.016,frameTone,5)
            }
         }
      })))
   }
   function pastries(){
      const A=cafe
      spring(()=>G(bakery,floorE,0,0,()=>G(-1.029,0,-4.117,H,()=>{
         B(0,.479,-.016,4.839,.923,.937,A.mahogany)
         print('panel',0,.48,.464,4.778,.859)
         B(0,.944,0,4.957,.069,1.061,page.gold)
         for(let i=0;i<3;i++){
            const x=(i-1)*1.579
            for(let s of i===0?pair:[1])B(x+s*.787,1.376,.449,.032,.87,.067,page.gold)
            for(let j=0;j<2;j++){
               const y=1.002+j*.369
               B(x,y,0,1.501,.036,.811,A.ceramic)
               B(x,y-.034,.405,1.499,.07,.054,A.mahogany)
               B(x,y-.078,.301,1.468,.02,.034,page.warm)
               for(let a=0;a<5;a++)for(let t of pair){
                  const u=x+(a-2)*.286,v=t*.159,q=(i+j*2+a%2)%5
                  const n=eco?6:11
                  R(u,y+.022,v,u,y+.045,v,.118,0xa65d23,n)
                  R(u,y+.041,v,u,y+.086,v,.111,[0x9a3822,0xe9b642,0x612819,0xe5c188,0xb24529][q],n)
                  R(u,y+.081,v,u,y+.093,v,.101,[0xbd762e,0xfab93e,0x582617,0xebc797,0xbc5234][q],n)
                  if(q===0||q===4){
                     const count=eco?3:6
                     for(let t=0;t<count;t++){
                        const X=u+.069*sin(t*2*PI/count),Z=v+.069*cos(t*2*PI/count)
                        oval(X,y+.107,Z,.024,.026,.023,t%3?0xb21b12:0x671820)
                     }
                     oval(u,y+.116,v,.046,.032,.045,0xf4d892)
                  }else if(q===1){
                     oval(u-.01,y+.11,v,.034,.023,.038,page.cream)
                     B(u+.027,y+.119,v+.044,.081,.019,.041,0xeb8024,.134,.149,.379)
                  }else{
                     for(let t of pair)B(u+t*.029,y+.131,v,.044,.093,.019,q===2?0x592512:0x814527,0,.061,.211*t)
                     oval(u,y+.119,v+.037,.034,.026,.031,q===2?alabaster:0xb0341c)
                  }
               }
               for(let s of pair){
                  const u=x+s*.477
                  R(u,y+.024,.346,u,y+.166,.342,.009,brassTone,5)
                  label('tag'+(6+(i*2+j)),u,y+.177,.356,.206,.106,0,-.117)
               }
            }
            plane(M.pane,x,1.383,.476,1.551,.794)
            plane(M.pane,x,1.777,0,1.569,.929,0,-H)
         }
         B(.003,1.787,.446,4.871,.047,.071,page.gold)
         B(.006,1.782,-.422,4.882,.047,.071,brassTone)
         B(.009,1.748,.281,4.699,.017,.038,page.warm)
      })))
   }


   function terraceSeats(){
      spring(()=>{
         for(let [i,x] of [-8.574,-4.287,4.287].entries()){
            const z=.961
            const y=(k.height?.(219.18-C*x-S*z,Z0+U0+S*x-C*z)??8.752)-6.4
            G(x,y,z,0,()=>{
               R(0,.022,0,0,.139,0,.263,dark,7)
               R(0,.078,0,0,.721,0,.061,iron,6)
               R(0,.733,0,0,.781,0,.445,page.gold,13)
               R(0,.766,0,0,.798,0,.426,cafe.ceramic,15)
               shade(0,.014,0,2.431,1.384)
               for(let s of pair){
                  const u=s*.731
                  B(u,.467,0,.419,.072,.428,cocoa)
                  for(let d of pair){
                     B(u+s*.199,.466,.188*d,.036,.936,.033,iron)
                     B(u-s*.168,.222,.188*d,.032,.453,.034,iron)
                  }
                  for(let j=0;j<3;j++)B(u+s*.211,.667+j*.093,0,.041,.051,.408,walnut)
                  if(i!==2||s===1)actor(u,.012,-s*H+.171,'diner',.462,0,true)
                  R(s*.231,.791,0,s*.231,.931,0,.067,cafe.ceramic,6)
               }
            })
         }
      })
   }
   const jobs=[]
   for(let j=0;j<levels;j++)jobs.push(function facades(){
      row(j,3,16.339)
      spring(()=>row(j,13,length/C,17.905))
      crosby(()=>row(j,4,21.606))
   })
   jobs.push(function cornice(){
      crown(0,Ht-.173,16.506,buff,taupe)
      spring(()=>crown(17.931,Ht-.17,length/C,buff,taupe))
      crosby(()=>crown(0,Ht-.17,21.713,buff,taupe))
   },framework,function galleries(){spring(sideLight)},function restaurant(){spring(sideCafe)},function service(){crosby(rearStreet)})
   if(near)jobs.push(shell,weaveGround,weaveSalon,channelGlazing,redStair,function floorOne(){units(false)},function floorTwo(){units(true)},
      function rearDisplays(){atelier(false)},function salonDisplays(){atelier(true)},
      bistroFinishes,bistroAtlas,brasserie,roomDetail,cellarBar,tables,bakeryRoom,pastries,breadWall,wheatLights,terraceSeats)
   phases(k,...jobs)
}
function walk(u,v,eye){
   if(v>.001||v< -58.23||u< -10.924||u>11.189)return
   if(v< -36.309){
      const [x,z]=salon(u,v)
      if(z>0||x< -10.76||x>10.834)return
      return x>6.375?floorE:floorD
   }
   if(u< -half||u>8.079)return
   if(abs(u-flight.x)<1.714&&v<=flight.z&&v>end)
      return floorA+storey*min(1,(1+floor((flight.z-v)/flight.tread))/flight.n)
   return eye>top+.231?top:floorA
}
function valid(u,v,eye){
   if(v>=-.006||v< -length||u>11.321)return
   if(v< -36.307){
      const [x,z]=salon(u,v)
      if(z>=-.007){
         if(x> -10.011&&x<5.621&&z<1.582&&z>.311)for(let u of [-8.574,-4.287,4.287])if(abs(x-u)<1.184)return false
         return
      }
      if(x< -10.552||x>10.712||z< -13.894)return false
      if(x>6.333){
         const dx=x-bakery
         if(z> -1.337)return abs(dx)<.562
         return z> -6.103&&dx>-.265&&dx<1.033
      }
      if(z> -2.289)return abs(x)<.846
      if(x< -9.931||x>5.566)return false
      if(x>2.521||x>1.943&&z> -4.905)return false
      if(z> -3.421&&abs(x+1.943)<.804)return false
      if(abs(z+4.788)<.593||abs(z+9.866)<.593)
         for(let X of [-6.432,-2.148,2.144])if(abs(x-X)<.578)return false
      if(x< -7.696&&z< -1.751)return false
      if(abs(x+3.884)<.644&&z< -4.157&&z> -12.566)return false
      for(let Z of guestRows)if(abs(z-Z)<.739&&abs(x+3.884)<2.337)return false
      return true
   }
   if(u< -half+drift*v||u>(v< -29.421?11.31:8.182))return
   const upper=eye>top+.231,dx=abs(u-flight.x)
   if(u>7.169||u< -6.863||v< -34.852)return false
   if(v> -1.691)return !upper&&abs(u)<.951
   if(v> -2.617&&u>2.853&&!upper)return false
   if(u>2.754&&v< -15.282&&v>end-.341){
      if(dx>1.296)return false
      if(upper&&v>flight.z||!upper&&v<=end)return false
   }
   if(!upper&&u>5.441&&v< -13.904&&v> -15.974)return false
   if(u>6.273&&v> -13.549)return false
   if(u>6.204&&v< -30.341)return false
   if(u>1.187&&v< -33.477)return false
   if(!upper&&u< -1.629&&v< -33.103)return false
   if(upper&&u< -3.861&&v< -32.893)return false
   for(let z of piers)if(abs(v-z)<.559)
      for(let x of [-2.593,1.861])if((x-u)**2+(v-z)**2<.328)return false
   for(let [x,z,t] of upper?stores:displays){
      if(t===2){
         if(abs(x-u)<1.514&&abs(z-v)<1.41)return false
      }else if(abs(x-u)<.832&&abs(z-v)<1.427)return false
   }
   return true
}
register({name:'sohoBowditch',bin:'1007238',num:524,x:X0,z:Z0,a:-H,w:23.362,d:length,h:Ht,
   label:['lululemon','524 Broadway'],entry:0,door:2.303,whole:true,walk,valid,build,
   threshold:(u,v)=>abs(u)<.953&&v>-.236&&v<.644})
pavingVoids.push([172.424,-144.614,208.628,-128.939],[208.614,-146.511,230.304,-125.757,-drift])
function banquette(x,z,u,v,name,yaw,pitch,fov){
   const [a,b]=boothUV(x,z)
   // This site applies the pilot grade in its builder. site.Y is zero.
   return {site:'sohoBowditch',x:a,z:b,eye:9.967,yaw:yaw-H,pitch,fov,name,gate:[...boothUV(u,v),8.751]}
}
window.SohoBalthazar={
   seat:banquette(-3.497,-7.483,-1.251,-7.483,'Balthazar · Center banquette',-1.615,-.084,71),
   crosby:{seat:banquette(-9.892,-8.838,-7.113,-8.774,'Balthazar · Crosby banquette',-1.892,-.116,72)}
}
}

// Three intertwined buildings at 530–538 Broadway. The 1902 building
// wraps behind the shorter plots to get back to 85 Spring Street.
{
const width=35.221,depth=36.591,slope=.02264,angle=Math.atan(slope),ct=cos(angle)
const end=17.611,split=-2.71,corner=11.184,top=45.519,eaves=44.559
const X0=172.19,Z0=-180.59
const entries=[-11.758,-4.321,2.298,14.392]
const grade=.058
const colAX=[-5.891,-10.524,-15.157,-19.79,-24.423]
const colCK=[-6.353,-11.242,-16.131,-21.02]
const AX=[[-11.747,-5.946],[-11.747,-10.452],[-11.747,-15.033],[-11.747,-19.772],[-11.747,-24.141]]
const CK=[[5.041,-4.533],[7.311,-9.064],[7.311,-11.719],[.065,-14.467],[6.788,-17.848]]
const SK=[-5.064,-9.467,-13.883,-18.307]
function build(k,q,lod){
   const {T,box:B,plane:P,rod:R,group:G}=k
   const eco=k.eco,near=!lod,M=near&&glazing(k),S=near&&springGraphics(k)
   const {print,frame,plane,turned,oval,dress,actor,island,door,shade,figure,m,e,v}=near?springKit(k,S):tools(k)
   const {course,crest,arc,crown}=stoneFront(k,near)
   const stone=0xbda88b,buff=0xcab699,sand=0xb6a188,clay=0x805342,red=0x6d392e
   const cast=0x382a29,black=0x211d20,light=0xd9c9ac,pale=0xcebeaa,dark=0x4f433e,peach=0xf3c090
   const glass=k.finish('glass'),pane=k.finish('shopglass'),ashlar=k.finish('limestone')
   const spring=body=>G(end,0,0,H-angle,body)
   const step=29.862/ct/6
   const h0=9.137,length=depth/ct
   const north=[[-17.588,-.148],[split-.013,-.148],[split-.012,-25.891],[11.95,-25.891],[11.953,-29.889],
      [18.12,-29.889],[18.273,-36.56],[-12.139,-36.56],[-12.139,-29.9],[-17.588,-29.9]]
   const south=[[split+.011,-.115],[17.459,-.115],[18.123,-29.829],[12.011,-29.826],
      [12.011,-25.849],[split+.011,-25.849]]
   function blocks(){
      const roof=window.CityLandmarkRoofs?.(k,lod,true)
      for(let [foot,h,bin] of [[north,top,1007561],[south,eaves,1007560]]){
         const ground=lod===2?-.229:h0-.116
         const profile=new T.Shape(foot.map(([x,z])=>new T.Vector2(x,-z)))
         const shell=new T.ExtrudeGeometry(profile,{depth:h-ground-.146,bevelEnabled:false})
         shell.rotateX(-H).translate(0,ground,0);k.add(shell,ashlar)
         if(!roof?.plate(foot,h-.093,bin,{type:4,year:bin===1007561?1902:1898})){
            const g=new T.ShapeGeometry(profile)
            g.rotateX(-H).translate(0,h-.079,0);k.add(g,0x68675f)
         }
         for(let i=0;i<foot.length;i++){
            const [x,z]=foot[i],[u,v]=foot[(i+1)%foot.length]
            B((x+u)*.5,h+.117,(z+v)*.5,hypot(x-u,z-v),.556,.151,stone,atan2(z-v,u-x))
         }
      }
      roof?.finish()
      if(lod===2){
         for(let j=0;j<11;j++){
            B(-.104,2.066+j*3.91,.007,width-.631,2.566,.168,dark)
            spring(()=>B(18.277,2.085+j*3.91,-.032,length-.486,2.557,.16,cast))
         }
         return
      }
      B(-17.489,4.136,-14.99,.226,10.071,29.881,ashlar)
      B(-14.745,4.181,-29.823,5.542,9.968,.173,ashlar)
      B(-12.061,4.292,-33.107,.236,9.772,6.657,ashlar)
      B(2.943,4.427,-36.397,30.316,9.771,.247,ashlar)
      B(5.883,4.246,-25.691,23.121,9.633,.182,stone)
      if(!near){
         B(.001,4.328,-.412,34.921,9.613,.349,dark)
         spring(()=>B(18.267,4.285,-.438,length-.392,9.681,.411,dark))
      }
   }
   blocks()
   if(lod===2)return
   function stories(i,p){
      const h=p==='ax'||p==='springAX'?top:eaves
      const rise=(h-h0-1.017)/9
      const base=h0+i*rise,y=base+rise*.509
      const tint=i===0?light:i<6?buff:stone
      function windows(x,count,w,h,d=.077,a=black){
         const W=w/count
         for(let j=0;j<count;j++){
            const X=x+(j+.5-count*.5)*W
            P(X,y,.065,W-.097,h,glass)
            if(near){
               B(X,y+.139,d,W-.082,.054,.081,a)
               B(X,y+h*.5-.036,d,W,.071,.115,a)
               B(X,y-.5*h+.031,d,W,.087,.099,a)
               B(X-W*.5,y,d,.098,h+.051,.109,a)
               if(j===count-1)B(X+W*.5,y,d,.116,h+.049,.126,a)
            }
         }
      }
      if(p==='ax'||p==='springAX'){
         const f=p==='ax',W=f?14.862:6.698,x=f?-10.16:33.251,k=f?3:1
         const d=W/k,h=i===8?1.909:i===7?2.284:2.527
         B(x,y,-.122,W,rise-.008,.265,i<7?cast:light)
         for(let j=0;j<k;j++){
            const u=x+d*(j+.5-.5*k)
            windows(u,3,d-1.07,h,.113,cast)
            const plaster=i===6||i===0
            B(u,y-h*.5-.174,.126,d-.891,.237,.297,plaster?stone:i<7?clay:buff)
            if(near){
               for(let s of pair){
                  B(u+s*(d-1.07)/6,y,.146,.177,h+.253,.217,plaster?buff:i<7?cast:stone)
                  if(plaster)crest(u+s*(d-1.07)/6,y+h*.5+.186,.186,.392,light,clay)
               }
               if(i>0&&i<6){
                  for(let t=0;t<3;t++)frame(u+(t-1)*(d-1.081)/3,base+.039,.112,(d-1.471)/3,.598,.157,clay,.042)
               }
            }
         }
         for(let j=0;j<=k;j++){
            const u=x+d*(j-k*.5)+(j===0?.326:j===k?-.326:0)
            B(u,y,.071,j===0||j===k?.698:.939,rise+.014,.412,light)
            if(near&&i<7){
               B(u,y,.297,.457,rise-.093,.084,pale)
               if(i===6)crest(u,y+.813,.338,1.102,buff,stone)
            }
         }
         if(i===0||i===2||i===7)B(x,base+.167,.257,W,.259,.526,i===7?red:stone)
         if(i===7)crown(x,base-.112,W,clay,red)
      }else if(p==='ck'){
         const x=4.237,W=13.866,d=2.123
         B(x,y,-.099,W,rise-.011,.219,i<6?stone:light)
         for(let j=0;j<6;j++){
            const u=x+(j-2.5)*d
            const outer=j===0||j===5,h=i===7||i===8?1.94:i===6?2.351:2.662,W=outer?1.585:1.665
            windows(u,1,W,h,.117,i<6?cast:dark)
            B(u,y-h*.5-.135,.109,W+.294,.186,.289,tint)
            if(i===6){
               arc(u,y+.759,.175,W+.19,.735,.212,.365,stone,near?10:5)
               B(u,y+1.497,.294,.247,.329,.247,light)
            }
            if(!near)continue
            if(i!==6)B(u,y+h*.5+.102,.173,W+.231,.183,.189,buff)
            if(i===1||i===2||i===3||i===5)
               for(let s of pair)B(u+s*.382,y-h*.5-.424,.149,.678,.227,.231,i===5?light:stone)
            if(outer&&i===3){
               B(u,y-1.422,.431,2.351,.331,.942,light)
               for(let s of pair)crest(u+s*.637,y-1.814,.349,.71,buff,clay)
               for(let n=0;n<10;n++)B(u+(n-4.5)*.21,y-.839,.779,.089,.837,.107,buff)
               B(u,y-.376,.784,2.319,.119,.152,buff)
            }
         }
         for(let j=0;j<4;j++){
            const u=x+(j<2?-1:1)*(j===0||j===3?6.52:4.171)
            if(i<6)course(u,base,base+rise-.018,.749,stone,buff,.148)
            else{
               B(u,y,.131,.622,rise+.014,.361,pale)
               if(i===6||i===8)crest(u,base+rise-.393,.322,.721,light,stone)
            }
         }
         if(i===0||i===1||i===5||i===7||i===8)B(x,base+.033,.236,W,.279,.534,light)
         if(i===5||i===1)B(x,base-.241,.167,W-.104,.131,.452,stone)
      }else if(p==='tower'){
         const x=14.398,W=6.387
         B(x,y,-.123,W,rise-.009,.243,i===8?stone:clay)
         if(i===8){
            windows(x,2,2.952,2.089,.109)
            arc(x,y+.406,.384,3.361,1.388,.347,.327,light,near?17:7)
            arc(x,y+.377,.274,3.883,1.561,.191,.391,stone,near?18:8)
            crest(x,y+1.936,.543,.937,buff,stone)
         }else{
            windows(x,3,4.973,i===0?2.99:2.293,.149,cast)
            B(x,y-1.228,.066,5.373,.154,.351,stone)
            if(near)for(let j=0;j<3;j++){
               const u=x+(j-1)*1.647
               if(i>0){
                  B(u,base+.041,.062,1.457,.763,.241,clay)
                  frame(u,base+.037,.18,1.354,.666,.116,stone,.062)
                  B(u,base+.053,.196,.293,.289,.113,stone,0,0,.791)
               }
               if(i<6&&j<2)B(u+.824,y,.185,.156,2.598,.214,cast)
            }
         }
         for(let s of pair){
            const u=x+s*2.824
            course(u,base,base+rise-.017,.688,tint,pale,.184)
            if(i===0||i===7||i===8)crest(u,y+.973,.428,.738,buff,clay)
         }
         if(i===0||i===1||i===6||i===8)B(x,base+.059,.287,W,.358,.671,light)
         if(i===8)crown(x,base-.119,W,stone,buff)
      }else{
         const w=step*6
         B(w*.5,y,-.126,w-.066,rise-.009,.279,i===8?stone:cast)
         for(let j=0;j<6;j++){
            const x=(j+.5)*step,W=step-1.312
            windows(x,j===0?3:2,W,i===8?2.69:2.337,.122,cast)
            B(x,y-1.312,.053,W+.246,.143,.31,buff)
            if(i===8)arc(x,y+1.021,.209,W+.172,.486,.212,.318,buff,near?8:4)
            if(near&&i>0&&i<8){
               const c=j===0?3:2
               for(let t=0;t<c;t++){
                  const u=x+(t+.5-c*.5)*W/c
                  B(u,base+.066,.104,W/c-.143,.881,.233,clay)
                  if(!eco){
                     frame(u,base+.079,.223,W/c-.241,.734,.096,stone,.047)
                     B(u,base+.077,.275,.284,.291,.083,stone,0,0,.781)
                  }
               }
            }
         }
         for(let j=0;j<=6;j++){
            const x=j*step+(j===0?.362:j===6?-.3:0)
            B(x,y,.093,j===0||j===6?.799:1.163,rise+.026,.423,tint)
            if(i===0||i===7||i===8)crest(x,base+rise-.441,.304,.944,light,stone)
            if(near&&i>0&&i<8)B(x,y,.268,.731,rise-.039,.286,buff)
         }
         if(i===0||i===1||i===6||i===8)B(w*.5,base+.087,.247,w-.021,.245,.584,light)
      }
   }
   function parapets(){
      crown(-10.177,top-.229,14.991,clay,red)
      crown(4.22,eaves-.211,13.902,red,clay)
      crown(14.377,eaves-.251,6.533,red,clay)
      spring(()=>{
         crown(14.915,eaves-.233,29.911,red,clay)
         crown(33.266,top-.19,6.692,clay,red)
      })
      if(near)for(let j=0;j<4;j++){
         const x=-17.139+4.652*j
         B(x,top+.302,.134,.718,.811,.873,stone)
         B(x,top+.669,.179,.844,.147,.945,clay)
      }
   }
   function bigDoor(x,w,height,logo,entrance=true,trim=ink){
      const y=grade,d=entrance?2.336:0
      frame(x,y+height*.5,.041,w,height,.153,trim,.113)
      if(!near){P(x,y+height*.5,.013,w-.089,height-.073,glass);return}
      if(d>0){
         for(let s of pair){
            B(x+(d*.5+.046)*s,1.619,.047,.103,3.208,.146,trim)
            const u=x+s*(w+d)*.25
            P(u,1.599,.019,(w-d)*.5-.092,3.035,pane)
            B(u,.253,.034,(w-d)*.5,.423,.194,trim)
         }
         door(x,y,d,3.117,.007,trim,true,S.steel)
      }else{
         P(x,1.648,.017,w-.086,3.216,pane)
         B(x,.221,.061,w-.047,.443,.198,trim)
         if(w>3.936)for(let s of pair)B(x+w*.176*s,1.789,.048,.06,3.295,.108,trim)
      }
      const h=height-3.154
      P(x,y+height-h*.5,.026,w-.092,h,pane)
      B(x,3.203,.091,w-.024,.153,.155,trim)
      if(logo){
         B(x,height-.079,.115,w+.018,.691,.292,trim)
         let u=logo==='ck'?x-.604:x
         print(logo,u,height-.084,.278,logo==='ck'?2.189:w-.167,.609,0,0,0,S.label)
      }
   }
   function armani(){
      const l=-17.592,r=split-.036,W=r-l,u=(l+r)*.5
      for(let j=0;j<4;j++){
         const x=l+.404+(W-.842)/3*j
         course(x,j===0||j===3?-.104:4.439,h0-.136,j===0||j===3?.859:.537,pale,light,.119)
         if(j===3)continue
         const w=(W-.842)/3,u=x+w*.5
         B(u,4.718,.024,w-.102,.632,.197,cast)
         for(let s of pair)B(u,4.721+s*.317,.13,w-.241,.126,.277,stone)
         for(let i=0;i<3;i++){
            const t=u+(i-1)*1.263
            P(t,6.923,.049,1.193,3.572,glass)
            if(near){
               B(t,7.805,.095,1.186,.093,.092,cast)
               B(t-.642,6.914,.099,.071,3.618,.117,cast)
            }
         }
      }
      crown(u,h0-.094,W,stone,pale)
      const groups=[[-15.402,3.522],[-11.758,3.767],[-7.925,3.626]]
      for(let [j,[x,w]] of groups.entries()){
         bigDoor(x,w,3.852,'',j===1,black)
         B(x,4.166,.221,w+.077,.704,.442,black)
         if(!near)continue
         for(let s of pair)B(x+s*w*.488,1.847,.083,.116,3.641,.236,black)
         if(j===1)print('ax',x,4.163,.457,3.553,.628,0,0,0,S.label)
         else for(let s of pair){
            R(x+s*1.113,4.162,.426,x+s*1.113,4.162,.499,.079,S.steel,6)
         }
      }
   }
   function lobbyFront(){
      const x=entries[1]
      for(let s of pair){
         course(x+1.352*s,-.179,4.364,.559,stone,buff,.267)
         B(x+1.256*s,3.642,.467,.477,.267,.303,light)
         B(x+1.377*s,4.481,.512,1.217,.17,.263,stone,0,0,-s*.423)
      }
      B(x,4.691,.267,3.027,.891,.269,light)
      arc(x,3.044,.238,2.526,1.134,.342,.308,stone,near?16:7)
      arc(x,3.093,.463,2.783,1.217,.149,.194,pale,near?16:7)
      crest(x,4.151,.491,.739,light,buff)
      if(!near){B(x,1.603,.081,2.259,3.328,.139,cast);return}
      B(x,3.45,.087,2.146,.879,.197,S.cream)
      B(x,2.909,.146,2.277,.176,.228,black)
      for(let s of pair)B(x+s*1.096,1.576,.117,.116,3.013,.211,black)
      print('lobby',x,3.417,.206,1.234,.454)
      door(x,grade,2.095,2.801,.093,black,true,S.steel)
      for(let s of pair)B(x+s*1.341,1.414,.602,.139,.321,.059,black)
   }
   function klein(){
      for(let [i,x,w] of [[0,-2.28,.587],[1,.47,1.077],[2,7.986,1.071],[3,10.81,.715]]){
         if(i===0||i===3)course(x,-.123,h0-.191,w,stone,pale,.104)
         else course(x,-.111,4.619,.657,sand,buff,.109)
      }
      const center=4.25
      bigDoor(entries[2],3.721,4.096,'ck')
      bigDoor(6.12,3.642,4.091,'')
      B(4.23,2.113,.125,.398,4.392,.371,black)
      B(center,4.934,.136,7.711,1.141,.471,cast)
      for(let j=0;j<2;j++)B(center,4.589+j*.719,.267,7.821,.164,.367,black)
      if(near)for(let j=0;j<22;j++){
         const x=center+(j-10.5)*.334
         B(x,4.931,.389,.218,.214,.131,dark,0,0,.78)
      }
      for(let j=0;j<6;j++){
         const x=center+(j-2.5)*1.995
         const edge=j===0||j===5
         const w=edge?1.326:1.777,y=edge?6.521:6.863,h=edge?3.872:3.192
         B(x,y,.033,w+.218,h+.333,.237,edge?cast:black)
         if(near){
            B(x,y,.184,w,h,.092,0xc3936b)
            for(let k=0;k<11;k++)B(x+(k-5)*.079*w,y,.231,.028,h-.063,.017,k%2?0xc18c61:0xcaa27f)
            P(x,y,.247,w-.041,h-.018,pane)
            B(x,y+.852,.277,w,.158,.108,black)
            if(j===1||j===4)B(x,y,.283,.041,h,.078,0x9e7658)
         }else P(x,y,.189,w,h,glass)
      }
      for(let j=0;j<5;j++){
         const u=center+(j-2)*1.995
         if(j===0||j===4)course(u,4.394,h0-.421,.724,stone,pale,.148)
         else{
            B(u,6.848,.148,.342,3.447,.344,cast)
            B(u,6.862,.287,.204,3.142,.143,black)
            for(let t of pair)B(u,6.89+t*1.528,.277,.387,.211,.244,black)
         }
      }
      for(let side of pair){
         const x=center+5.161*side
         B(x,2.046,.043,2.279,4.096,.294,stone)
         B(x,1.914,.217,1.666,3.853,.17,black)
         for(let s of pair){
            course(x+s*1.022,-.098,3.938,.382,stone,buff,.224)
            P(x+s*.375,1.346,.308,.671,2.155,glass)
            B(x+s*.614,4.242,.372,1.723,.137,.312,pale,0,0,-s*.439)
         }
         B(x,3.932,.346,2.852,.217,.423,pale)
         crest(x,4.271,.399,.52,pale,sand)
         if(near){
            print('ck',x,2.89,.313,1.392,.463)
            R(x-.088,1.21,.369,x-.088,1.637,.369,.021,S.steel,5)
            R(x+.086,1.21,.37,x+.086,1.637,.37,.023,S.steel,5)
         }
      }
      crown(center,h0-.196,13.803,light,buff)
   }
   function footwear(){
      const x=entries[3]
      bigDoor(x,5.043,4.266,'sketch',true,0x142038)
      for(let s of pair){
         const u=x+s*2.739
         course(u,-.311,h0-.119,1.057,stone,buff,.123)
         B(u,4.78,.332,.871,.523,.273,pale)
         B(u,4.438,.367,1.093,.141,.329,light)
         B(u+s*.099,5.479,.227,.879,.163,.422,stone)
      }
      B(x,4.941,.064,4.962,.74,.347,cast)
      arc(x,4.629,.369,4.821,.711,.253,.277,pale,near?13:6)
      crest(x,5.121,.521,.696,buff,stone)
      for(let j=0;j<3;j++){
         const X=x+(j-1)*1.494,h=j===1?3.38:3.182
         B(X,6.991,.074,1.523,h+.401,.288,cast)
         P(X,7.046,.231,1.326,h,glass)
         arc(X,8.081,.21,1.45,.381,.119,.317,pale,near?8:4)
         if(near)B(X,7.822,.259,1.391,.081,.094,cast)
      }
      B(x,h0-.209,.238,6.491,.337,.747,stone)
   }
   function springBays(){
      for(let j=0;j<=7;j++){
         const special=j===6,last=j===7,x=last?length:j*step
         const base=(k.height?.(X0+ct*x,Z0+end+slope*ct*x)??6.4)-6.4
         const offset=!j?.381:last?-.24:special?-.246:0
         course(x+offset,base-.331,h0-.157,special?.961:last?.761:1.099,sand,buff,.143)
         if(last)continue
         const w=special?length-step*6:step,u=x+w*.5
         const d=special?3:2,h=3.385
         for(let t=0;t<d;t++){
            const W=(w-1.269)/d,U=u+(t+.5-d*.5)*W
            B(U,6.923,.042,W+.05,h+.279,.234,cast)
            P(U,6.941,.178,W-.202,h,glass)
            if(near)B(U,7.837,.201,W-.173,.112,.115,cast)
         }
         const y=base+.423+(special?.033:.186)
         B(u,y-.441,.015,w-.373,1.066,.418,ashlar)
         B(u,y+.013,.128,w-.297,.128,.396,sand)
         B(u,4.755,.118,w-.263,.598,.409,cast)
         const ht=4.713-y
         P(u,y+ht*.5,.036,w-.712,ht-.009,near&&j<5?pane:glass)
         frame(u,y+ht*.5,.063,w-.862,ht,.167,black,.149)
         if(!near)continue
         for(let s of pair)B(u+(w-.816)*.166*s,y+ht*.5,.086,.107,ht,.163,cast)
         B(u,3.052+y*.483,.137,w-.931,.13,.151,cast)
         if(!j||j===3){
            B(u,4.138,.261,w-.675,.789,.503,0x15223d)
            print('sketch',u,4.172,.528,w-.887,.583,0,0,0,S.label)
         }
         if(special){
            B(u,3.793,.238,w-.74,.709,.343,dark)
            print('address',u,3.773,.421,2.749,.412)
         }
      }
      B(length*.5,h0-.271,.324,length,.362,.752,stone)
      B(length*.5,h0-.59,.298,length-.162,.169,.432,buff)
   }
   let lining,art
   function finishes(){
      lining=ceilingAtelier(k)
      if(!k.shared.shopStudy){
         const r=k.rng(532)
         const map=k.tex(512,512,c=>{
            for(let i=0;i<3;i++){
               c.save();c.translate(171*i,0)
               c.beginPath();c.rect(0,0,171,512);c.clip()
               const g=c.createLinearGradient(23,0,134,512)
               for(let [j,col] of [['#192249','#093295','#12284d'],['#ee793b','#1bcec8','#3a7791'],['#761c22','#3578af','#ee7355']][i].entries())g.addColorStop(j/2,col)
               c.fillStyle=g;c.fillRect(0,0,171,512)
               for(let j=0;j<42;j++){
                  const a=2*PI*r(),t=r()*64
                  c.fillStyle=['#ff90a560','#773e4e35','#fcceb659','#fff8ef59','#68399a6b'][j%5]
                  c.beginPath();c.ellipse(82+74*sin(a),223+202*cos(a),t,t*.489,a,0,PI*2);c.fill()
               }
               c.fillStyle='#f0eadf';c.textAlign='center';c.textBaseline='middle'
               c.font=i===1?'bold 64px Arial':'bold 36px Arial'
               c.fillText(['Calvin Klein','A | X','SKECHERS'][i],86,255,151)
               if(i===1){c.font='13px Arial';c.fillText('ARMANI  EXCHANGE',86,301,154)}
               c.restore()
            }
         })
         k.shared.shopStudy=new T.MeshBasicMaterial({map,toneMapped:false})
      }
      art=k.shared.shopStudy
   }
   function display(i,x,y,z,w,h,az=0){
      plane(art,x,y,z,w,h,az,0,0,[(i+.023)/3,.993,(i+.977)/3,.007])
   }
   function interiors(){
      function floorArea(x0,x1,d,map,y=grade){
         const w=x1-x0
         B((x0+x1)*.5,y-.101,-d*.5,w,.183,d+.072,stone)
         plane(map,(x0+x1)*.5,y,-d*.5,w,d+.067,0,-H,0,[x0*.389,d*.344,x1*.389,0])
      }
      floorArea(-17.489,-5.902,29.781,lining.wood)
      floorArea(-5.902,split,12.154,lining.chips)
      floorArea(split,corner,25.533,lining.chips)
      floorArea(corner,17.823,25.519,lining.wood,grade-.002)
      B(-5.893,2.251,-14.743,.261,4.779,29.551,S.plaster)
      B(-4.306,2.031,-11.862,3.414,4.568,.157,S.cream)
      B(split,2.211,-12.948,.263,5.326,25.956,pale)
      B(corner,2.171,-12.921,.291,5.334,25.914,S.plaster)
      B(-11.757,2.166,-29.527,11.351,4.534,.171,0xb88c60)
      B(-11.735,4.293,-14.71,11.367,.262,29.463,black)
      B(-4.301,4.02,-6.111,3.129,.12,12.245,S.plaster)
      B(4.206,4.184,-12.753,13.708,.091,25.673,S.plaster)
      B(14.492,4.448,-12.723,6.451,.109,25.657,cast)
      B(-.097,4.907,-13.334,34.808,.283,25.926,stone)
      // Running reveals behind the two side doors.
      for(let d of [-.911,9.427])B(d,2.074,-.113,2.804,4.164,.188,S.cream)
      for(let j=0;j<3;j++)B(.039+j*1.947,2.024,-25.367,1.944,4.196,.236,S.plaster)
      B(14.212,2.366,-25.407,6.679,4.894,.244,0x343033)
      B(17.451,2.22,-12.941,.238,4.624,25.876,0x40454c)
   }
   function columns(x0,x1,points,black){
      const body=black?0x333237:S.plaster,top=black?0x3b383b:S.cream
      for(let x of [x0,x1]){
         B(x,3.991,points===colAX?-14.974:-12.827,.497,.281,points===colAX?29.731:25.338,body)
         for(let z of points){
            R(x,.096,z,x,3.99,z,.241,body,eco?8:13)
            R(x,.061,z,x,.163,z,.354,top,10)
            R(x,.166,z,x,.266,z,.294,top,10)
            R(x,3.439,z,x,3.733,z,.301,body,8)
            R(x,3.718,z,x,3.83,z,.387,top,9)
            B(x,3.831,z,.76,.109,.755,body)
            if(!eco){
               for(let i=0;i<8;i++)G(x,3.552,z,i*PI*.25,()=>{
                  B(0,0,.296,.093,.281,.034,top,0,.44)
                  oval(.031,.079,.361,.055,.064,.039,top)
               })
            }
            shade(x,grade+.012,z,1.787,1.876)
         }
      }
   }
   function exchange(){
      const x=entries[0]
      columns(x-2.361,x+2.311,colAX,true)
      for(let side of pair){
         const x0=x+side*5.424
         B(x0,2.078,-14.578,.191,4.237,28.977,lining.wood)
         B(x0-.111*side,3.305,-14.516,.13,.626,29.024,black)
         B(x0-.141*side,2.884,-14.603,.203,.051,28.963,S.light)
         for(let i=0;i<8;i++){
            print('ax',x0-side*.193,3.241,-2.032-i*3.48,3.361,.366,-side*H,0,0,S.label)
            B(x0-side*.435,2.315,-2.31-i*3.38,.727,.08,2.824,smoke)
         }
      }
      for(let i=0;i<18;i++){
         const z=-1.251-i*1.539
         B(x,4.051,z,11.142,.143,.147,0x28262b)
         for(let s of pair)B(x+s*1.468,3.911,z,.119,.189,.163,S.light)
      }
      for(let a of [-1.45,1.45])B(x+a,3.972,-14.62,.067,.073,28.84,ink)
      display(1,x,2.193,-29.39,3.879,3.898)
      for(let s of pair)display(1,x+s*4.422,1.992,-17.609,2.883,3.423,-s*H)
      G(0,grade,0,0,()=>{
         for(let [j,[u,z]] of AX.entries())island(u,z,H,j*2)
         for(let s of pair)for(let j=0;j<8;j++){
            const u=x+s*4.931,z=-3.981-j*3.238
            if(j===4)continue
            dress(u,z,-s*H,j*2+1,!!(j%2))
         }
         for(let s of pair){
            const u=x+s*3.134
            B(u,.149,-1.046,2.384,.281,1.438,smoke)
            for(let i=0;i<2;i++){
               figure(u+.729*(i-.5),.31,-1.052,-.17*s,i,i?0xede4d2:0x313238,0x283040,!!i)
            }
            R(u,0,-27.611,u,.291,-27.611,.651,black,12)
            figure(u,.294,-27.629,-.39*s,2,0x3b3b39,0xbebfb8,true)
         }
         actor(-13.921,-7.476,-.921,'browse')
         actor(-9.133,-22.413,1.814,'browse')
         actor(-11.216,-13.371,1.482,'browse')
      })
   }
   function theLobby(){
      const x=entries[1]
      for(let side of pair){
         B(x+side*1.491,1.932,-5.898,.123,3.998,11.866,S.cream)
         B(x+side*1.411,.127,-5.817,.074,.214,11.618,S.steel)
         B(x+side*1.391,3.319,-6.184,.086,.079,10.969,black)
      }
      for(let j=0;j<3;j++){
         const z=-2.135-j*3.147
         for(let s of pair){
            B(x+s*1.141,3.863,z,.164,.183,2.689,S.light)
            B(x,3.871,z+s*1.322,2.319,.177,.179,S.light)
         }
         B(x,3.856,z,2.041,.216,2.219,S.cream)
      }
      for(let z of [-5.919,-9.379]){
         B(x+1.321,1.476,z,.168,2.827,1.972,ink)
         for(let s of pair)B(x+1.173,1.42,z+.436*s,.174,2.68,.852,0x282829)
         B(x+1.071,1.366,z-.963,.043,.263,.117,S.steel)
      }
      for(let x0 of [x-.633,x+.218]){
         R(x0,.073,-8.117,x0,1.071,-8.117,.388,black,16)
      }
      B(x-.228,.586,-8.127,.921,.962,.789,black)
      B(x-.231,1.069,-8.126,1.312,.103,.772,0x2a2927)
      R(x-.672,1.111,-8.132,x-.672,1.362,-8.132,.086,0x24462e)
      for(let j=0;j<9;j++)oval(x-.671+.073*sin(j),1.469,-8.132+.104*cos(j),.043,.112,.063,j%2?0x557449:0x34492d,j,.421)
      print('lobby',x,2.034,-11.768,2.459,.921)
      for(let j=0;j<6;j++)frame(x,2.104,-11.727,2.511+.063*j,1.111+.453*j,.064,pale,.028)
      actor(x+.123,-9.372,-.251,'clerk',0,grade+.004)
   }
   function denim(){
      columns(1.149,5.722,colCK,false)
      for(let t of pair){
         const X=t===1?10.822:-2.328
         B(X,1.968,-12.844,.196,3.841,25.394,S.cream)
         B(X-.084*t,2.583,-12.951,.277,.12,25.238,S.light)
      }
      for(let j=0;j<18;j++){
         const Z=-.746-1.387*j
         B(4.218,4.067,Z,13.345,.149,.087,S.cream)
         for(let i=0;i<6;i++){
            const x=-.792+i*1.922
            B(x,3.909,Z,.099,.177,.078,pale)
            B(x,3.794,Z,.118,.053,.092,S.light)
         }
      }
      for(let j=0;j<6;j++){
         const x=-.792+j*1.922
         B(x,3.963,-12.874,.041,.056,25.397,0xafaa9b)
      }
      // The office light court is just behind these luminous glass blocks.
      for(let z of [-7.66,-18.747]){
         B(-2.089,1.881,z,.123,3.626,3.883,lining.glass)
         for(let s of pair)B(-2.062,1.871,z+1.883*s,.234,3.664,.081,S.steel)
      }
      B(7.231,1.819,-25.221,6.773,3.788,.244,lining.glass)
      B(-.812,1.778,-25.106,3.238,3.589,.106,S.plaster)
      display(0,-.865,1.892,-25.019,3.076,3.366)
      display(0,9.611,1.978,-.248,2.896,3.461,PI)
      print('ck',-1.023,3.29,-.244,2.633,.539,PI)
      G(0,grade,0,0,()=>{
         oval(7.312,.013,-10.386,1.893,.016,3.654,0x124ba5)
         oval(.341,.016,-21.683,2.194,.015,2.431,0xdda697)
         for(let [j,[u,z]] of CK.entries())island(u,z,H,j+2,j===1||j===2)
         for(let i=0;i<6;i++){
            const z=-4.164-i*3.24
            if(i!==1&&i!==4&&i!==5)dress(-1.703,z,H,3+i,!!(i%2))
            dress(10.129,z,-H,2+i,!!(i%2))
         }
         // Window plinth and freestanding oak frames.
         for(let [j,x,z,w] of [[0,6.061,-1.186,3.136],[1,-.621,-1.49,1.815],[2,4.609,-22.919,1.971]]){
            B(x,.141,z,w,.277,1.119,lining.wood)
            for(let t of pair){
               B(x+t*w*.483,1.133,z,.091,2.266,.103,0x886541)
               if(!j||t===1)figure(x+t*.337,.296,z+.124,t*.238+j*H,j,0xe4e4df,j===1?0x392b2b:0x1f344c)
            }
            B(x,2.283,z,w+.069,.086,.119,0x936e50)
         }
         B(8.377,.538,-22.883,3.79,1.061,1.072,lining.wood)
         B(8.387,1.106,-22.848,3.876,.101,1.172,S.cream)
         B(9.193,1.323,-22.76,.491,.341,.096,ink,0,-.176)
         B(.286,.421,-22.446,2.123,.831,1.017,0xc88d71)
         actor(8.681,-23.926,.296,'clerk')
         actor(.633,-9.972,-2.127,'browse')
         actor(7.372,-5.086,-.281,'browse')
         actor(6.497,-12.04,2.623,'browse')
         actor(3.183,-17.247,-.863,'browse')
      })
   }
   function displays(){
      // Shallow display cabinets face Spring Street. The shoe racks face in.
      spring(()=>{
         for(let j=0;j<5;j++){
            const x=step*(j+.5)
            const y=(k.height?.(X0+ct*x,Z0+end+slope*ct*x)??6.4)-5.628
            B(x,y-.045,-.298,step-.839,.183,.521,0x121a27)
            if(j%2){
               display(2,x,y+(4.454-y)*.5,-.192,step-1.069,4.451-y)
            }else{
               B(x,y+(4.296-y)*.5,-.287,step-.953,4.301-y,.086,0x263752)
               for(let t=0;t<3;t++){
                  const h=y+.277+t*(4.307-y)*.27
                  B(x,h,-.153,3.124,.033,.192,S.light)
                  for(let i=0;i<7;i++){
                     const u=x+(i-3)*.431
                     oval(u,h+.053,-.095,.157,.027,.061,frost)
                     oval(u-.019,h+.115,-.088,.139,.044,.062,colorway[(i+t*2+j)%14])
                  }
               }
            }
         }
      })
   }
   function accessories(){
      G(0,grade,0,0,()=>{
         for(let s of pair){
            const x=entries[0]+4.995*s
            for(let i=0;i<8;i++){
               const Z=-2.433-i*3.362
               if(i===4)continue
               for(let j=0;j<5;j++){
                  const z=Z+(j-2)*.428,C=colorway[(j+i*3)%14]
                  if(i%2){
                     B(x,2.424,z,.269,.257,.369,C)
                     R(x,2.546,z-.077,x,2.673,z-.076,.011,brass,4)
                     R(x,2.546,z+.077,x,2.673,z+.076,.011,brass,4)
                     R(x,2.672,z-.084,x,2.672,z+.085,.011,brass,4)
                     B(x-s*.141,2.443,z,.017,.046,.089,S.gold)
                  }else{
                     B(x,2.413,z,.357,.128,.334,C)
                     B(x,2.491,z,.336,.026,.327,smoke)
                  }
               }
            }
         }
         // Compact accessories carts under the hanging rails.
         for(let [x,z] of [[-15.671,-13.49],[-7.887,-16.982]]){
            B(x,.424,z,.681,.829,1.213,smoke)
            B(x,.869,z,.729,.081,1.316,lining.wood)
            for(let i=0;i<3;i++){
               B(x,1.076,z-.396+i*.394,.249,.331,.291,colorway[(i+2)%11])
               B(x,1.247,z-.391+i*.396,.016,.086,.193,smoke)
            }
            shade(x,.023,z,2.379,2.861)
         }
         for(let i=0;i<6;i++){
            const z=-3.938-i*3.181
            B(10.296,2.337,z,.836,.073,2.814,lining.wood)
            for(let j=0;j<5;j++){
               const Z=z+(j-2)*.487
               B(10.237,2.423,Z,.449,.109,.418,colorway[(j+2*i)%14],.033)
               B(10.251,2.558,Z-.011,.427,.161,.454,colorway[(j+2*i+3)%14],-.022)
            }
         }
         // Small pine and bronze mirror frame under the raw wood mobile.
         const branches=[[-1.813,2.949,-11.639],[-1.787,2.991,-11.174],[-1.803,2.855,-10.473],[-1.862,2.883,-9.801],[-1.877,3.196,-9.132]]
         for(let j=0;j<branches.length-1;j++)R(...branches[j],...branches[j+1],.107-j*.014,0x9e7c57,7)
         R(-1.824,2.918,-11.648,-1.76,3.137,-11.947,.033,0xa47b56,7)
         R(-1.847,2.871,-10.469,-1.709,3.047,-10.297,.042,0x7a5d47,7)
      })
      G(-4.311,0,-8.713,0,()=>{
         // Sculptural gestures read against the white office walls.
         oval(-.849,2.646,-.882,.521,.474,.499,black)
         R(-1.399,2.671,-.898,-.851,2.683,-.879,.096,S.steel,7)
         for(let i=0;i<15;i++){
            const y=.241+i*.143
            B(-1.367,y,4.631+.041*sin(i*.44),.092+.031*cos(i*.581),.127,.86+.281*sin(i*.441),S.plaster,0,.092)
         }
      })
   }
   function sports(){
      const colors=[0x22212a,0xe4d9ce,0x793b3c,0x272428,0x384360,0xc7b091,0x25272b,0xefdfbe]
      function shoe(u,y,z,t,side){
         const color=colors[t%8]
         oval(u,y+.026,z,.161,.028,.071,0xe5e0d3,-.057)
         oval(u-.022,y+.061,z,.138,.041,.063,color)
         if(!eco){
            B(u-.072,y+.096,z,.147,.068,.122,color,0,0,-.154)
            B(u-.086,y+.128,z,.066,.019,.074,black)
            B(u+.021,y+.096,z,.065,.016,.084,0xf3ede0,0,0,-.161)
         }
      }
      for(let s of pair)G(s>0?16.993:11.701,0,-12.815,-s*H,()=>{
         for(let i=0;i<6;i++){
            const u=(i-2.5)*3.498
            B(u,1.622,0,3.253,3.152,.132,0x272329)
            print('sketch',u,2.955,.078,2.833,.49,0,0,0,S.label)
            if(i===2||i===5){
               display(2,u,1.398,.079,2.823,2.349)
               continue
            }
            for(let j=0;j<4;j++){
               const y=.477+j*.592
               B(u,y,.194,3.198,.071,.338,pewter)
               B(u,y-.054,.317,3.143,.033,.052,S.light)
               const n=eco?4:6
               for(let v=0;v<n;v++){
                  const x=u+(v+.5-n*.5)*(2.792/n)
                  shoe(x,y+.036,.204,i*3+v+2*j,s)
               }
            }
         }
      })
      for(let j=0;j<4;j++){
         const z=SK[j]
         B(14.366,.517,z,.863,.908,1.944,0xe3d8c8)
         B(14.383,1.032,z,.987,.157,2.047,0x213144)
         for(let i=0;i<6;i++)shoe(14.374+(i%2-.5)*.401,1.121,z+(floor(i/2)-1)*.641,j*6+i,0)
         shade(14.359,.073,z,2.522,3.687)
      }
      for(let i=0;i<8;i++){
         B(14.398,4.097,-2.334-i*3.023,5.866,.181,.296,0x25232a)
         B(14.396,3.995,-2.341-i*3.023,5.789,.033,.221,S.light)
      }
      display(2,14.331,2.212,-25.22,5.849,3.947)
      B(14.444,.634,-22.729,4.583,1.231,1.037,0x212b43)
      B(14.43,1.273,-22.717,4.71,.089,1.187,0xe8dbc1)
      print('sketch',14.462,.768,-22.192,3.211,.607)
      actor(14.079,-23.818,.286,'clerk',0,grade)
      actor(16.331,-14.919,-.327,'browse',0,grade)
      actor(13.147,-8.917,-1.922,'browse',0,grade)
   }
   const jobs=[]
   for(let i=0;i<9;i++)jobs.push(function Broadway(){
      stories(i,'ax');stories(i,'ck');stories(i,'tower')
      spring(()=>{stories(i,'spring');stories(i,'springAX')})
   })
   jobs.push(parapets,armani,lobbyFront,klein,footwear,function springStreet(){spring(springBays)})
   if(near)jobs.push(finishes,interiors,exchange,theLobby,denim,sports,displays,accessories)
   phases(k,...jobs)
}
function walk(u,v){
   if(v<0&&v> -29.87&&u> -17.601&&u<17.618)return grade
}
function valid(u,v){
   if(v>-.003||v< -36.49||u< -17.61||u>end-v*slope)return
   if(v> -1.732)return entries.some(x=>abs(u-x)<.848)
   if(u< -5.901){
      if(u< -16.049||u> -7.427||v< -28.499)return false
      if(v> -2.07&&abs(u-entries[0])>1.453)return false
      for(let z of colAX)for(let x of [-14.119,-9.447])if((u-x)**2+(v-z)**2<.327)return false
      if(v< -26.59&&abs(u+11.758)>2.186)return false
      if(abs(u+15.671)<.634&&abs(v+13.49)<.928||abs(u+7.887)<.643&&abs(v+16.982)<.932)return false
      return !AX.some(([x,z])=>abs(x-u)<.887&&abs(z-v)<1.453)
   }
   if(u<split){
      return u> -5.406&&u< -3.511&&v> -7.361
   }
   if(u<corner){
      if(u< -.806||u>9.311||v< -24.334)return false
      if(v> -2.549&&abs(u-entries[2])>1.442)return false
      if(v< -21.996&&u>3.082||v< -21.486&&u<1.681)return false
      for(let z of colCK)for(let x of [1.149,5.722])if((u-x)**2+(v-z)**2<.315)return false
      return !CK.some(([x,z])=>abs(x-u)<.882&&abs(z-v)<1.429)
   }
   if(v< -21.867||u<12.383||u>16.296)return false
   return !SK.some(z=>abs(14.37-u)<.791&&abs(v-z)<1.347)
}
register({name:'sohoShvo',bin:'1007560',num:530,x:X0,z:Z0,a:-H,w:37.111,d:depth,h:top,whole:true,
   label:['Calvin Klein','530 Broadway'],entry:entries[2],door:2.311,walk,valid,build,
   threshold:(u,v)=>entries.some(x=>abs(u-x)<.853)&&v>-.289&&v<.575})
const whole=sites.sohoShvo
rooms.set('1007561',rooms.get('1007560'))
whole.bins.push('1007561')
whole.ignoreBins.push('1007561')
pavingVoids.push([172.429,-197.919,201.769,-163.345])
}

// Little Singer, 561 Broadway and 88 Prince. Two complete street walls
// turn back around 565, sharing the timber and terrazzo retail floor.
{
const X0=147.783,Z0=-282.9,height=47.299,base=.059
const turn=23.074,center=-37.923
const width=15.172,side=11.443
const posts=[-5.376,-10.314,-15.252,-20.19,-25.128,-30.066]
const main=[[-4.031,-1.46,2],[-2.914,-7.693,1],[-3.317,-12.679,0],[-3.161,-17.712,1],
   [3.688,-1.487,2],[2.742,-7.803,0],[3.065,-12.916,1],[3.239,-17.524,0],[-2.921,-22.651,0],[3.164,-22.647,1]]
const princeRacks=[[1.946,-4.128,0],[2.611,-8.811,1],[2.881,-13.192,0],[-2.114,-7.049,1],
   [-2.517,-11.172,0],[-2.777,-15.182,1]]
function singerPage(k){
   if(k.shared.singerPage)return k.shared.singerPage
   const T=k.T,tiles={},dice=k.rng(1904)
   const atlas=k.tex(1024,1024,c=>{
      const styles=['#172c2b','#395b54','#729b8e','#d7c9a8']
      function tile(id,x,y,w,h,bg,body){
         tiles[id]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
         c.textAlign='center';c.textBaseline='middle';c.lineCap='round'
         body(w,h);c.restore()
      }
      function scroll(x,y,r,a,s){
         c.moveTo(x+r*cos(a),y+r*sin(a))
         for(let j=1;j<=42;j++){
            const t=j/42,u=a+2.914*PI*s*t,d=r*(1-.931*t)
            c.lineTo(x+d*cos(u),y+d*sin(u))
         }
      }
      function wire(fn,w=10){
         for(let [i,col] of styles.entries()){
            c.save();c.translate(2-i,2-i);c.strokeStyle=col
            c.lineWidth=w*[1.39,1.006,.464,.129][i];c.beginPath();fn();c.stroke();c.restore()
         }
      }
      tile('rail',0,0,512,235,null,()=>{
         wire(()=>{
            for(let d of [72,58]){
               c.moveTo(256+d,119);c.arc(256,119,d,0,2*PI)
            }
            for(let s of pair){
               c.save();c.translate(s>0?0:512,0);c.scale(s,1)
               for(let y of [61,93,145,177]){
                  c.moveTo(62,y);c.lineTo(y===61||y===177?206:188,y)
               }
               for(let z of [0,1]){
                  c.save();if(z){c.translate(0,238);c.scale(1,-1)}
                  c.moveTo(203,65);c.bezierCurveTo(166,56,182,14,143,13);c.lineTo(71,13)
                  c.moveTo(61,93);c.bezierCurveTo(13,91,2,66,18,34)
                  scroll(52,52,41,-2.69,1)
                  c.moveTo(155,61);c.bezierCurveTo(132,58,139,29,103,29)
                  scroll(102,46,17,-H,-1)
                  c.restore()
               }
               c.restore()
            }
         },8)
         wire(()=>{
            for(let x of [6,14,497,505]){c.moveTo(x,0);c.lineTo(x,235)}
            for(let y of [4,231]){c.moveTo(8,y);c.lineTo(503,y)}
         },7)
      })
      tile('fan',0,235,512,395,null,()=>{
         wire(()=>{
            c.moveTo(5,383);c.lineTo(5,6);c.lineTo(502,6)
            c.moveTo(496,8);c.bezierCurveTo(231,39,69,120,6,382)
            c.moveTo(487,16);c.bezierCurveTo(251,58,83,128,12,389)
            c.moveTo(9,322);c.bezierCurveTo(115,75,87,55,332,8)
            c.moveTo(10,179);c.bezierCurveTo(129,99,245,132,281,11)
            scroll(101,80,79,-2.531,1)
            scroll(57,203,46,-2.971,1)
            scroll(208,53,42,-1.613,-1)
            scroll(40,138,29,-1,1)
            scroll(111,147,24,-H,-1)
            scroll(244,20,15,.812,1)
            scroll(354,22,14,1.362,-1)
            scroll(18,284,12,-H,1)
         },8)
      })
      tile('flower',512,0,256,251,'#a34e34',()=>{
         c.fillStyle='#7b3522';c.fillRect(18,14,223,218)
         for(let j=0;j<16;j++){
            c.save();c.translate(128,125);c.rotate(j*PI/8)
            let g=c.createLinearGradient(-31,0,32,0)
            g.addColorStop(0,'#5b1e12');g.addColorStop(.401,'#bc5939');g.addColorStop(.687,'#e69062');g.addColorStop(1,'#7c341f')
            c.fillStyle=g;c.beginPath();c.ellipse(0,-61,19,48,j%2?.11:-.18,0,PI*2);c.fill()
            c.strokeStyle='#76301d';c.lineWidth=4;c.stroke()
            c.restore()
         }
         let g=c.createRadialGradient(116,107,1,133,128,39)
         g.addColorStop(0,'#f69d61');g.addColorStop(1,'#772c1c')
         c.fillStyle=g;c.beginPath();c.arc(128,122,39,0,2*PI);c.fill()
         for(let j=0;j<756;j++){
            c.fillStyle=j%2?'#42140e3d':'#eac99d3e';c.fillRect(dice()*256,dice()*251,1+dice()*3,1+dice()*4)
         }
      })
      tile('iron',768,0,256,251,'#325350',()=>{
         for(let [j,col] of ['#1a3733','#729b89','#3c5c55','#1b312e','#648877'].entries()){
            c.lineWidth=6;c.strokeStyle=col;c.strokeRect(10+j*7,9+j*7,236-14*j,233-14*j)
         }
         for(let j=0;j<1135;j++){
            c.fillStyle=j%2?'#1e433c42':'#dab57d31'
            c.fillRect(dice()*256,dice()*251,1+dice()*4,1+dice()*5)
         }
      })
      tile('mark',512,251,512,115,'#101110',()=>{
         c.font='74px Arial';c.fillStyle='#fff9ed';c.fillText('M A N G O',257,59,429)
      })
      tile('eighty',512,366,239,111,'#273f39',()=>{
         c.font='74px Georgia';c.fillStyle='#d2b274';c.fillText('88',121,54,189)
      })
      tile('five',751,366,273,111,'#273f39',()=>{
         c.font='74px Georgia';c.fillStyle='#d2b274';c.fillText('561',135,54,246)
      })
      tile('awning',512,477,512,153,'#d8d1c2',()=>{
         for(let j=0;j<98;j++){
            c.fillStyle=j%2?'#282e2922':'#eedfbf85'
            c.fillRect(j*5.311,0,2.249,153)
         }
         for(let j=0;j<7;j++){
            c.fillStyle='#4b434534';c.fillRect(32+j*77,0,2,153)
         }
         for(let i=0;i<256;i++){
            c.fillStyle='#6a573c43';c.fillRect(dice()*512,dice()*153,dice()*12,dice()*2)
         }
      })
      tile('company',0,630,1024,92,'#304944',()=>{
         c.font='bold 69px Georgia'
         for(let [j,col] of ['#0c221a','#acb2a0','#73847b'].entries()){
            c.fillStyle=col;c.fillText('THE  SINGER  MANUFACTURING  COMPANY',515-j*2,50-j*2,955)
         }
      })
      tile('summer',0,722,431,302,'#ebc6ad',()=>{
         const g=c.createLinearGradient(0,0,431,250)
         for(let [t,col] of [[0,'#784932'],[.33,'#aa6034'],[.44,'#f6cfad'],[.711,'#633d2f'],[1,'#b88665']])g.addColorStop(t,col)
         c.fillStyle=g;c.fillRect(0,0,431,302)
         for(let j=0;j<38;j++){
            c.strokeStyle=j%3?'#ffe7ce49':'#60352670';c.lineWidth=3
            c.beginPath();c.moveTo(j*16-51,0);c.bezierCurveTo(j*22,107,j*9-66,112,j*25-77,315);c.stroke()
         }
         c.font='53px Arial';c.fillStyle='#fff3e4';c.fillText('M A N G O',216,149,318)
      })
      tile('wood',431,722,593,302,'#aca182',()=>{
         for(let j=0;j<24;j++){
            const x=j*24.719
            c.fillStyle='rgba(63,30,18,'+dice()*.227+')';c.fillRect(x,0,24.6,302)
            for(let i=0;i<16;i++){
               c.fillStyle=i%2?'#58463132':'#e5b78933';c.fillRect(x+22*dice(),dice()*468-166,dice()*3+1,56+dice()*152)
            }
            c.fillStyle='#42291371';c.fillRect(x,0,.834,302)
         }
      })
   })
   atlas.anisotropy=4
   const paint=new T.MeshStandardMaterial({map:atlas,roughness:.54,metalness:.161})
   const lace=new T.MeshStandardMaterial({map:atlas,alphaTest:.336,side:T.DoubleSide,roughness:.51,metalness:.248})
   const label=new T.MeshStandardMaterial({map:atlas,roughness:.612,emissiveMap:atlas,emissive:0x907354})
   const glow=new T.MeshBasicMaterial({map:atlas,toneMapped:false})
   return k.shared.singerPage={paint,lace,label,glow,tiles}
}
function build(k,q,lod){
   const {T,box:B,plane:P,rod:R,group:G}=k,near=!lod,eco=k.eco
   const green=0x2d463f,patina=0x48605a,light=0x698077,shadeMetal=0x172421
   const clay=0xaf513b,rust=0x803725,terra=0xc46c52,edge=0x3e372e
   const glass=k.finish('glass'),pane=k.finish('shopglass'),brick=k.finish('redbrick')
   const prince=body=>G(turn,0,center,H,body)
   const outline=[[-7.569,-.256],[7.546,-.256],[7.546,-32.169],[22.856,-32.169],[22.856,-43.624],
      [.382,-43.624],[.382,-32.663],[-7.566,-32.663]]
   const shape=new T.Shape(outline.map(([u,v])=>new T.Vector2(u,-v)))
   const floor=lod===2?-.172:4.537
   const shell=new T.ExtrudeGeometry(shape,{depth:height-floor-.171,bevelEnabled:false})
   shell.rotateX(-H).translate(0,floor,0);k.add(shell,brick)
   const roof=window.CityLandmarkRoofs?.(k,lod,true)
   if(roof?.plate(outline,height-.087,1007574,{type:3,year:1904}))roof.finish()
   else{
      const cover=new T.ShapeGeometry(shape)
      cover.rotateX(-H).translate(0,height-.076,0);k.add(cover,0x71665e)
   }
   for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
      const a=atan2(z-v,u-x)
      B((x+u)*.5,height+.219,(z+v)*.5,hypot(u-x,v-z),.608,.136,edge,a)
      if(i!==0&&i!==3&&lod!==2)B((x+u)*.5,2.358,(z+v)*.5,hypot(u-x,v-z),4.991,.196,brick,a)
   }
   if(lod===2){
      for(let j=0;j<12;j++){
         const y=2.589+j*3.829
         B(.026,y,-.129,width-.782,2.853,.237,green)
         prince(()=>B(.03,y,-.126,side-.762,2.811,.251,green))
      }
      return
   }
   if(!near){
      B(0,2.366,-.671,width-.387,4.721,.397,shadeMetal)
      prince(()=>B(0,2.368,-.651,side-.432,4.748,.409,shadeMetal))
   }
   const S=near&&springGraphics(k),A=singerPage(k)
   const {frame,plane,oval,turned,actor,shade,dress,figure,island,door}=near?springKit(k,S):tools(k)
   const {arc}=stoneFront(k,near)
   function badge(key,x,y,z,w,h,material=A.paint,az=0,tilt=0,flip=false){
      let rect=A.tiles[key]
      if(flip)rect=[rect[2],rect[1],rect[0],rect[3]]
      plane(material,x,y,z,w,h,az,tilt,0,rect)
   }
   function lion(x,y,z){
      // Pressed terracotta lion masks, based on the surviving corner tiles.
      B(x,y,z,.497,.456,.141,rust)
      oval(x,y+.031,z+.082,.18,.167,.116,clay)
      for(let s of pair){
         oval(x+s*.157,y+.142,z+.081,.066,.071,.043,terra)
         oval(x+s*.077,y+.064,z+.193,.056,.037,.041,rust)
         B(x+s*.078,y+.103,z+.183,.14,.026,.064,terra,0,0,s*.243)
         oval(x+s*.053,y-.029,z+.212,.076,.059,.067,terra)
         B(x+s*.046,y-.097,z+.233,.024,.057,.029,terra)
      }
      oval(x,y-.146,z+.121,.133,.052,.074,clay)
      oval(x,y+.009,z+.257,.072,.036,.032,rust)
   }
   function guard(x,y,z,w,n){
      B(x,y+.86,z,w+.068,.061,.079,green)
      B(x,y+.081,z,w+.064,.057,.087,patina)
      const d=w/n
      for(let i=0;i<n;i++){
         const X=x+d*(i+.5-.5*n)
         badge('rail',X,y+.461,z+.013,d-.009,.773,A.lace)
         if(near)B(X-d*.5,y+.451,z+.013,.053,.846,.092,green)
      }
      if(near){
         B(x+w*.5,y+.441,z+.007,.052,.86,.071,green)
         B(x,y+.891,z+.022,w+.078,.023,.058,light)
      }
   }
   const levels=[4.611,8.837,12.823,16.594,20.365,24.136,27.907,31.678,35.449,39.22,43.099,47.012]
   function story(j,W,p){
      const a=levels[j],b=levels[j+1],h=b-a,y=(a+b)*.5,d=j===0||j===10?-.109:-.162
      const middle=p?9.399:8.454,N=j===10?5:6,slot=middle/N
      const boxColor=j<2?green:rust
      B(0,y,-.284,W-.174,h-.024,.118,shadeMetal)
      for(let i=0;i<N;i++){
         const u=slot*((i+.5)-N*.5)
         P(u,y+.037,d,slot-.086,h-.473,glass)
         if(near){
            B(u,b-.934,d+.04,slot-.093,.067,.084,green)
            B(u,a+.353,d+.037,slot-.051,.086,.112,patina)
            if(j===1)B(u,y+.104,d+.045,slot-.098,.057,.091,patina)
         }
      }
      for(let i=0;i<=N;i++){
         const x=slot*(i-N*.5)
         B(x,y,d+.079,.131,h,.167,green)
         if(j>=2&&j<9&&near){
            R(x,a+.112,.644,x,b-.119,.644,.026,patina,5)
            R(x,a+.103,.607,x,a+.146,d,.039,green,5)
         }
      }
      const deep=j>=2&&j<=9
      B(0,a+.025,deep?.227:.102,middle+.446,.221,deep?.939:.598,green)
      B(0,a-.037,deep?.668:.332,middle+.149,.317,.092,boxColor)
      if(j!==10)guard(0,a+.121,deep?.626:.287,middle-.044,6)
      if(near&&deep){
         B(0,a+.179,.705,middle+.039,.061,.082,patina)
         for(let i=0;i<6;i++)B(middle*(i-2.5)/6,a-.042,.732,middle/6-.039,.189,.067,clay)
      }
      if(j===0||j===9){
         const rise=j===0?1.629:3.584,bottom=b-rise-.162
         arc(0,bottom,.446,middle-.101,rise,.177,.263,green,near?21:9)
         for(let s of pair){
            const w=middle*.44
            badge('fan',s*(middle*.493-w*.5),b-.236-rise*.403,.513,w,rise*.898,A.lace,0,0,s===1)
         }
         if(j===0)badge('company',0,a-.081,.388,middle-.021,.424,A.label)
      }
      if(j===10){
         for(let i=0;i<N;i++)arc(slot*(i+.5-N*.5),b-.668,.117,slot-.061,.299,.132,.214,patina,7)
      }
      for(let s of pair){
         if(!p){
            const u=5.876*s,w=2.108
            B(u,y,-.139,2.645,h-.037,.153,green)
            for(let i of pair)P(u+i*.534,y+.281,.012,1.013,h-1.057,glass)
            B(u,y+.117,.068,.077,h-.195,.126,green)
            B(u,b-1.017,.052,w,.071,.13,green)
            if(j<10)guard(u,a+.654,.232,w+.043,1)
            if(j>=1){
               B(u,a+.133,.039,w+.276,.671,.248,rust)
               for(let i=-1;i<3;i++)badge('flower',u+(i-.5)*.547,a+.133,.177,.529,.541)
            }else B(u,a+.158,.029,w+.179,.582,.394,green)
            if(j===10)arc(u,b-.659,.194,w,.37,.187,.224,patina,7)
         }
         for(let x of p?[5.146]:[4.584,7.228]){
            const u=x*s,w=p?.922:.631
            B(u,y,.069,w,h-.004,.357,j<2?green:j>8?rust:patina)
            if(!near){
               B(u,y,.238,w-.09,h-.056,.092,j<2?patina:clay)
               continue
            }
            for(let i=0;i<6;i++){
               const v=a+(i+.5)*h/6
               B(u,v,.211,w-.051,h/6-.033,.183,j<2?green:j===1||j===8?rust:clay)
               if(j<2)badge('iron',u,v,.316,w-.096,h/6-.086)
               else if(j===2||j===8||j===9){
                  if(i===0&&j===2)lion(u,v,.351)
                  else badge('flower',u,v,.319,w-.074,h/6-.051)
               }
            }
            if(j>=2&&j<9)for(let t of pair)B(u+t*(w*.5-.012),y,.206,.061,h-.041,.243,patina)
            if(j===9){
               B(u,b+.014,.356,w+.428,.354,.727,patina)
               if(near)R(u,b-.61,.536,u,b-.243,1.062,.083,green,7)
            }
         }
      }
   }
   function cornice(w){
      B(0,height-.28,.159,w+.121,.377,.642,rust)
      B(0,height-.084,.229,w+.236,.211,.836,terra)
      B(0,height+.061,.259,w+.254,.109,.892,green)
      B(0,43.221,.247,w+.185,.443,.934,patina)
      B(0,43.283,.392,w+.353,.221,1.493,green)
      B(0,43.438,.467,w+.396,.123,1.512,patina)
      if(near){
         const n=round(w/.518)
         for(let i=0;i<n;i++){
            const x=w*(i+.5-n*.5)/n
            B(x,height-.263,.519,w/n-.083,.338,.127,clay)
            B(x,43.082,.727,.174,.226,.529,0x263733)
         }
      }
   }
   function lintel(W,p){
      const U=p?3.11:4.421,outer=p?5.391:7.24,slot=outer-U,pitch=.501
      B(0,4.205,.096,W-.184,.651,.326,green)
      for(let s of pair){
         for(let [x,w] of [[U,p?.471:.664],[outer,.671]]){
            const u=x*s
            B(u,2.04,.097,w,4.672,.388,green)
            B(u,.081,.152,w+.075,.421,.462,shadeMetal)
            for(let j=0;j<7;j++){
               const y=.548+j*pitch
               badge('iron',u,y,.307,w-.061,pitch-.047)
               if(near&&j<5)for(let d of pair)oval(u+d*(w*.5-.069),y+.136,.323,.018,.02,.017,patina)
            }
         }
         const x=s*(outer+U)*.5,w=slot-.489
         if(p&&s===-1){
            if(near){
               door(x,base,w,2.965,.117,green,true,S.steel)
               badge('eighty',x,3.368,.258,1.114,.439,A.label)
               B(x,3.405,.091,w,.839,.213,green)
            }else P(x,1.912,.022,w,3.887,glass)
         }else{
            B(x,1.957,.031,w,3.979,.184,green)
            if(near){
               for(let t of pair){
                  B(x+w*.211*t,1.724,.144,w*.394,3.073,.079,shadeMetal)
                  P(x+w*.211*t,2.096,.201,w*.321,1.918,glass)
                  badge('iron',x+w*.211*t,.617,.196,w*.318,.807)
                  R(x+t*.155,.984,.249,x+t*.155,1.357,.249,.026,S.gold,7)
               }
               if(p)badge('eighty',x,3.474,.178,1.048,.448,A.label)
               else if(s===1)badge('five',x,3.466,.171,1.139,.451,A.label)
            }
         }
      }
      const w=U*2-.494
      if(!near){
         P(0,2.051,.083,w,3.627,glass)
         badge('mark',0,3.428,.244,2.153,.483,A.glow)
         return
      }
      if(!p){
         // Broad, recessed centre entry with opened sliding leaves.
         B(0,3.657,.089,w,.631,.267,green)
         badge('mark',0,3.587,.234,2.183,.456,A.glow)
         for(let s of pair){
            const span=(w-2.826)*.5
            const u=(w+2.826)*.25*s
            P(u,1.724,.023,span,3.209,pane)
            B(u,.291,.018,span,.627,.176,green)
            for(let j=0;j<4;j++)badge('iron',u+(j-1.5)*span*.25,.288,.122,span*.25-.053,.431)
            B(u,1.861,.081,.058,2.996,.076,patina)
            B(1.411*s,1.708,.057,.106,3.458,.182,green)
            B(1.393*s,1.609,-.604,.1,3.366,1.244,shadeMetal)
            P(2.002*s,1.706,-1.13,1.233,3.161,pane)
            frame(2.004*s,1.687,-1.145,1.284,3.233,.114,S.steel,.061)
            R(1.523*s,.931,-1.047,1.523*s,1.698,-1.047,.029,S.steel,6)
         }
         B(0,.061,-.611,2.738,.014,1.451,0x8b8176)
         for(let [u,span] of [[-5.856,2.087],[0,w+.11],[5.865,2.172]]){
            B(u,3.943,.726,span,.041,1.389,linen,0,.461)
            badge('awning',u,3.982,.735,span+.021,1.421,A.label,0,-1.109)
            badge('awning',u,3.596,1.379,span,.196,A.label)
            R(u-span*.5,3.489,1.381,u+span*.5,3.489,1.381,.023,edge,6)
            for(let s of pair)R(u+s*(span*.5-.041),3.541,1.376,u+s*(span*.5-.041),3.031,.187,.016,edge,5)
         }
      }else{
         B(0,2.059,-1.874,w+.226,4.227,.141,S.cream)
         for(let s of pair){
            B(s*2.781,1.921,-.811,.088,4.062,2.11,S.plaster)
            B(s*2.718,1.721,-1.127,.069,3.308,.071,S.light)
            B(s*.986,1.86,.071,.061,3.873,.096,ink)
            B(s*2.632,3.151,-.076,.198,1.419,.071,S.warm)
         }
         P(0,1.699,.041,w,3.27,pane)
         B(0,3.423,-.82,w,.784,.138,S.light)
         badge('mark',0,3.396,-.732,2.768,.591,A.glow)
         B(0,.162,-.823,w-.114,.339,1.829,S.plaster)
         for(let i=-1;i<=1;i++){
            const x=i*.723
            R(x,.341,-.722,x,.462,-.722,.427,smoke,12)
            figure(x,.463,-.728,-.078*i,i+1,i?0x9f1727:0x283746,i===1?0x831827:0x14151b,i===0)
         }
         B(0,.138,.136,w,.261,.192,green)
         B(0,3.038,.106,w,.08,.118,green)
      }
      if(p)frame(0,2.217,.135,w+.12,3.857,.154,green,.092)
   }
   let floorKit
   function architecture(){
      floorKit=ceilingAtelier(k)
      function span(x0,x1,z0,z1){
         const x=(x1+x0)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0
         B(x,base-.107,z,w,.187,d,0xbaa58f)
         plane(floorKit.chips,x,base,z,w,d,0,-H,0,[x0*.441,-z0*.447,x1*.441,-z1*.447])
         B(x,4.264,z,w,.214,d,S.plaster)
      }
      span(-7.536,7.58,-32.608,.024)
      span(7.58,23.108,-43.622,-32.197)
      span(.371,7.58,-43.627,-32.608)
      for(let s of pair){
         B(7.387*s,2.107,-16.115,.183,4.278,32.114,S.cream)
         B(7.161*s,2.479,-16.028,.271,.584,31.803,S.light)
         B(7.077*s,3.104,-15.996,.379,.762,31.773,0x544635)
         B(7.147*s,.121,-15.704,.332,.269,31.406,smoke)
      }
      B(-3.667,2.063,-32.468,8.009,4.266,.177,S.cream)
      B(.529,2.113,-38.052,.219,4.312,11.358,S.cream)
      B(11.651,2.067,-43.45,22.421,4.121,.186,S.cream)
      B(15.111,2.088,-32.354,14.941,4.147,.191,S.cream)
      B(20.148,2.136,-41.831,5.757,4.221,2.963,S.plaster)
      badge('summer',20.133,2.066,-40.324,4.631,3.129,A.glow)
      badge('summer',-4.545,2.117,-32.362,5.116,3.383,A.glow)
      badge('wood',.671,2.259,-37.981,10.811,3.892,A.label,H)
      for(let s of pair)B(s*6.215,1.837,-.582,2.838,3.872,.178,S.plaster)
   }
   function column(x,z){
      B(x,2.129,z,.357,4.212,.396,S.cream)
      B(x,.152,z,.466,.248,.474,smoke)
      B(x,4.013,z,.691,.207,.656,S.cream)
      for(let j=0;j<4;j++)G(x,0,z,j*H,()=>{
         const d=j%2?.172:.189
         for(let s of pair){
            B(.161*s,2.143,d,.051,3.951,.074,S.plaster)
            if(!eco)for(let u=0;u<8;u++){
               B(s*.089,.411+u*.442,d+.029,.033,.038,.046,0xbcae9e)
            }
         }
      })
      shade(x,base+.018,z,1.57,1.379)
   }
   function lights(){
      for(let z of posts)for(let s of pair)column(s*1.611,z)
      for(let z of [-36.551,-41.228])for(let u of [6.722,12.192,17.662])column(u,z)
      function track(x,z,len,n){
         B(x,4.064,z,.061,.079,len,0xc6b2a0)
         for(let i=0;i<n;i++){
            const t=z+(i+.5-n*.5)*len/n
            B(x,3.943,t,.093,.202,.108,S.cream)
            B(x,3.818,t,.091,.041,.108,S.light)
            if(i%4===1)plane(glazing(k).halo,x,3.745,t,.609,.599,0,H)
         }
      }
      for(let s of pair)for(let a of [1.126,4.519])track(a*s,-16.039,31.209,18)
      prince(()=>{
         for(let u of [-3.881,-.618,2.889])track(u,-12.219,20.718,12)
      })
   }
   function bags(x,z){
      G(x,base,z,0,()=>{
         B(0,.109,0,.999,.198,2.072,0x383838)
         B(.001,.617,.003,.945,.851,1.982,S.cream)
         B(.011,1.116,.006,1.144,.153,2.161,S.pearl)
         for(let i=0;i<4;i++){
            const u=(i-1.5)*.469,c=colorway[(4+i*3)%14]
            B(0,1.344,u,.194,.302,.334,c)
            for(let s of pair)R(0,1.476,u+s*.107,0,1.576,u+s*.082,.011,c,5)
            R(0,1.576,u-.084,0,1.576,u+.084,.011,c,5)
            B(.102,1.395,u,.022,.047,.077,S.gold)
         }
         shade(0,.023,0,1.967,3.641)
      })
   }
   function stock(list,p=false){
      G(0,base,0,0,()=>{
         for(let [i,[u,z,t]] of list.entries()){
            if(t===0)dress(u,z,H,i+2,!!(i%2))
            if(t===1)island(u,z,H,i+1,i%2===1)
            if(t===2){
               B(u,.117,z,2.317,.233,1.194,0x303437)
               for(let s of pair){
                  figure(u+.424*s,.244,z+.021,-.281*s,i%3,
                     s===1?0x9b1517:0x19191e,s===1?0x262326:0x1d1a21,i%2===0)
                  R(u+.42*s,.024,z,u+.42*s,.24,z,.383,S.steel,11)
               }
            }
         }
         if(p){
            for(let i=0;i<4;i++){
               const z=-8.943-i*3.631
               dress(4.719,z,-H,i+4,true)
               B(5.164,2.335,z,.233,.29,3.247,S.light)
               B(4.927,2.854,z,.624,.734,3.267,0x4d4236)
            }
            actor(1.292,-6.146,.41,'browse')
            actor(-4.26,-7.687,-1.276,'browse')
         }else for(let s of pair){
            for(let i=0;i<7;i++){
               const z=-4.414-i*3.826
               if(i===2||i===4){
                  const u=s*6.801
                  for(let j=0;j<4;j++){
                     const Y=.334+j*.517
                     B(u,Y,z,.578,.065,3.391,S.steel)
                     for(let t=0;t<7;t++){
                        const v=z+(t-3)*.44,tone=colorway[(i+t+j*3)%14]
                        B(u,Y+.164,v,.173,.263,.29,tone)
                        B(u-s*.082,Y+.241,v,.069,.067,.063,S.gold)
                        R(u,Y+.282,v-.101,u,Y+.363,v-.077,.009,tone,4)
                        R(u,Y+.282,v+.101,u,Y+.363,v+.077,.009,tone,4)
                        R(u,Y+.363,v-.081,u,Y+.363,v+.081,.009,tone,4)
                     }
                  }
               }else dress(6.579*s,z,-H*s,i+1,!!(i%2))
            }
         }
      })
   }
   function details(){
      bags(3.343,-28.208)
      // Low cove-lit fitting alcove faces the turn between the two stores.
      G(-3.113,base,-28.486,0,()=>{
         B(-.004,.621,0,4.323,1.219,.86,S.cream)
         badge('wood',-.011,.648,.444,4.274,1.126,A.label)
         B(0,1.233,0,4.413,.121,.972,0x202321)
         for(let d of pair){
            B(1.036*d,1.461,.035,.547,.374,.159,0x141518,0,-.22)
            B(1.022*d,1.461,.133,.465,.289,.036,0x798782,0,-.217)
            actor(1.033*d,-1.131,.23*d,'clerk')
         }
      })
      for(let [x,z,a] of [[-4.54,-7.733,1.938],[.892,-11.636,.489],[4.951,-12.028,-2.01],
         [-1.045,-18.444,-1.261],[3.786,-29.883,1.513],[-2.209,-26.78,2.997]])actor(x,z,a,'browse',0,base)
      // Indoor plants and compact accessory islands frame the centre aisle.
      for(let [x,z] of [[5.727,-28.614],[-6.394,-29.779],[4.395,-35.642]]){
         R(x,base,z,x,.679,z,.316,0x343728,12)
         R(x,.557,z,x,1.876,z,.061,0x57402e,6)
         for(let j=0;j<(eco?10:18);j++){
            const a=j*2.399,u=x+.281*cos(a),t=z+.281*sin(a),y=1.361+j*.052
            R(x,y-.47,z,u,y,t,.014,0x536432,4)
            oval(u,y,t,.391,.048,.092,j%3?0x304a1d:0x617a41,a,.347)
         }
      }
      badge('mark',.72,2.396,-37.771,3.661,.66,A.label,H)
      prince(()=>{
         const x=-4.242
         // Face the shoe wall towards the elbow. The other face is the
         // display window on Prince, approached from the second threshold.
         G(-.116,0,-1.968,PI,()=>{
            badge('wood',-.025,2.094,.001,5.594,3.981,A.label)
            B(0,2.939,.036,5.434,.531,.071,shadeMetal)
            badge('mark',0,2.946,.084,2.264,.439,A.glow)
            for(let j=0;j<4;j++){
               const y=.411+j*.543
               B(0,y,.166,5.166,.087,.358,S.steel)
               B(.015,y-.051,.332,4.818,.034,.029,S.warm)
               for(let i=0;i<9;i++){
                  const t=colorway[(i*3+j*2+1)%colorway.length]
                  G((i-4)*.551,y+.059,.211,.183*sin(j+i*.7),()=>{
                     oval(.021,.032,.001,.171,.035,.069,j===2?0x392619:alabaster)
                     oval(.007,.073,0,.157,.067,.064,t)
                     oval(-.069,.103,0,.078,.064,.069,t)
                     oval(-.067,.149,.006,.042,.025,.051,ink)
                     if(!eco)B(.033,.119,.021,.045,.018,.112,S.cream,0,.023,-.388)
                  })
               }
            }
            shade(0,.077,.127,5.948,1.55)
         })
         badge('wood',-.106,2.111,-1.793,5.292,3.487,A.label)
         B(-4.236,3.103,-.702,1.818,.226,.091,shadeMetal)
         badge('eighty',-4.251,3.097,-.758,.418,.181,A.glow,PI)
         B(-4.326,3.157,-2.767,2.079,.051,.066,S.warm)
         for(let t of pair)R(-4.326+.713*t,3.155,-2.767,-4.326+.713*t,4.173,-2.767,.012,S.steel,5)
         G(-5.422,base,-7.403,H,()=>{
            B(0,1.689,.062,5.457,3.318,.137,0x654834)
            badge('wood',0,1.694,.139,5.349,3.234,A.label)
            for(let i=0;i<6;i++){
               const u=(i-2.5)*.861
               const w=.712,t=colorway[(3*i+2)%colorway.length]
               B(u,1.637,.152,w,2.109,.052,S.cream)
               B(u,2.713,.216,w+.023,.069,.173,S.warm)
               for(let j=0;j<3;j++){
                  const y=.651+j*.615
                  B(u,y,.242,w+.029,.054,.249,S.steel)
                  B(u,y+.19,.259,.349,.303,.128,j%2?t:ink)
                  B(u,y+.233,.328,.071,.052,.022,S.gold)
                  R(u-.112,y+.316,.254,u-.089,y+.45,.252,.012,t,5)
                  R(u+.112,y+.316,.254,u+.089,y+.45,.252,.012,t,5)
                  R(u-.089,y+.45,.252,u+.089,y+.45,.252,.011,t,5)
               }
            }
         })
         B(x,base+.006,-1.126,1.924,.012,2.18,shadeMetal)
         G(0,base,0,0,()=>{
            B(-4.837,.74,-13.319,.668,1.355,4.437,S.cream)
            B(-4.861,1.459,-13.321,.721,.098,4.558,S.pearl)
            for(let j=0;j<8;j++){
               const z=-11.453-.526*j
               oval(-4.761,1.547,z,.174,.05,.061,ink)
               oval(-4.811,1.586,z,.098,.071,.057,j%2?0xbd7537:ink)
            }
         })
      })
   }
   const jobs=[]
   for(let j=0;j<levels.length-1;j++)jobs.push(function ironElevation(){
      story(j,width,false);prince(()=>story(j,side,true))
   })
   jobs.push(function roofline(){cornice(width);prince(()=>cornice(side))},
      function storefront(){lintel(width,false);prince(()=>lintel(side,true))})
   if(near)jobs.push(architecture,lights,function Broadway(){stock(main)},
      function Prince(){prince(()=>stock(princeRacks,true))},details)
   phases(k,...jobs)
}
function entrance(u,v){
   function floorSpace(x,z,items){
      return !items.some(([a,b,t])=>abs(x-a)<(t===2?1.519:.864)&&abs(z-b)<(t===2?.942:1.418))
   }
   if(v>.567||v< -42.298||u< -5.741||u>turn+.586)return false
   if(v> -2.447)return abs(u)<1.074
   if(v> -32.153){
      if(u>5.763)return false
      for(let z of posts)if((abs(u)-1.611)**2+(v-z)**2<.271)return false
      if(abs(v+28.478)<.842&&abs(u+3.113)<2.512)return false
      if(v< -28.311&&u<0)return false
      if(abs(v+28.185)<1.458&&abs(u-3.343)<.857)return false
      return floorSpace(u,v,main)
   }
   if(u<1.067)return false
   const x=center-v,z=u-turn
   if(z> -2.776)return abs(x+4.251)<.594
   if(z> -6.263&&x>1.235||x>4.045||x< -4.743&&z> -16.711)return false
   if(z> -15.978&&z< -10.717&&x< -4.11)return false
   if((u-4.395)**2+(v+35.642)**2<.414)return false
   for(let Z of [-36.551,-41.228])for(let X of [6.722,12.192,17.662])
      if((u-X)**2+(v-Z)**2<.278)return false
   return floorSpace(x,z,princeRacks)
}
register({name:'sohoSinger',bin:'1007574',x:X0,z:Z0,a:H,w:46.31,d:43.679,h:height,num:561,whole:true,
   entry:0,door:2.745,label:['Mango','Little Singer Building'],walk:()=>undefined,valid:()=>undefined,
   threshold:entrance,build})
}

// The compact district uses its own indicator and walk grid. Only
// override it on the actual accessible floor plates inside these lots.
{
const singer=['Mango','561 Broadway'],prince=['Mango','88 Prince Street'],omega=['Omega','90 Prince Street']
rooms.pilot=(x,z,eye)=>{
   if(x>=81.562&&x<82.709&&z>=-212.138&&z< -210.499)return rooms.get('1007579').level(-210.3-z,x-147.786)
   if(z< -305.978||z> -206.49||x<82.709||x>147.795)return
   const dx=(x-82.714)/65.072
   if(z>=-275.986+.7*dx&&z< -260.092+.7*dx)return rooms.get('1088114').level(z+268.05,82.714-x,eye)
   if(z>=-260.092+.7*dx&&z< -230.489+.75*dx)return rooms.get('1007576').level(-244.55-z,x-147.786)
   if(z>=-214.793+.693*dx&&z< -207.297+.797*dx)return rooms.get('1007579').level(-210.3-z,x-147.786)
   if(x<92.389&&z< -276.013)return rooms.get('1088113').level(87.55-x,-305.96-z,eye)
   if(x>=104.11&&z< -275.299){
      const u=-z-282.9,v=x-147.783
      if(rooms.get('1007574').threshold(u,v))return {valid:true,feet:.059,label:v< -32.153?prince:singer}
   }else if(x>92.395&&z< -278.14){
      const u=98.25-x,v=-305.967-z
      if(rooms.get('1007586').threshold(u,v))return {valid:true,feet:.057,label:omega}
   }
}
}

// Reflect a small, warm showroom in the polished fittings. The band of
// windows, overhead tracks, pool of light and floor are drawn onto a
// camera-relative reflection sphere shared by every gold and chrome part.
function salonMetal(k){
   if(k.shared.salonMetal)return k.shared.salonMetal
   const T=k.T
   const field=k.tex(256,256,c=>{
      const g=c.createLinearGradient(0,0,0,256)
      for(let [s,col] of [[0,'#594338'],[.097,'#b4a392'],[.141,'#f5f5f2'],[.203,'#fffbf4'],[.231,'#807971'],[.288,'#e2d6c7'],[.346,'#787370'],[.382,'#dfdddd'],[.439,'#fffefb'],[.467,'#463e3a'],[.529,'#281d17'],[.593,'#b7aea7'],[.639,'#fff7ec'],[.658,'#9a908a'],[.715,'#665548'],[.84,'#e7d9c9'],[.889,'#cbbaa8'],[.931,'#fffef5'],[1,'#96867c']])g.addColorStop(s,col)
      c.fillStyle=g;c.fillRect(0,0,256,256)
      for(let s of pair){
         c.save();c.translate(128,0);c.scale(s,1)
         for(let [x,y,w,h,b,d] of [[16,66,13,85,'#fffcf3ba',-14],[49,37,26,123,'#fffdf1aa',-15],[78,74,9,127,'#292524a1',-29],[91,67,5,133,'#fff1d4ce',-33],[29,62,3,78,'#18141690',-6],[4,115,17,29,'#00000b68',0],[114,46,11,174,'#33291aca',-42]]){
            c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+3)
            c.bezierCurveTo(x+w+d,y+36,x+w+d,y+h-30,x+w,y+h)
            c.lineTo(x,y+h);c.bezierCurveTo(x+d,y+h-30,x+d,y+35,x,y)
            c.fillStyle=b;c.fill()
         }
         for(let j=0;j<13;j++){
            let x=5+8*j,y=54-.11*x+.0027*x*x
            c.beginPath();c.arc(x,y,2.8,0,PI*2);c.fillStyle='#fff';c.fill()
            c.fillRect(x-2,91+j*1.647,4,16)
         }
         c.restore()
      }
      const halo=c.createRadialGradient(128,128,85,128,128,127)
      for(let [p,s] of [[0,'#0000'],[.245,'#fcf7e412'],[.673,'#0007'],[.73,'#ffff'],[.772,'#9279644b'],[1,'#07101275']])halo.addColorStop(p,s)
      c.fillStyle=halo;c.fillRect(0,0,256,256)
   })
   const polished=(color)=>new T.MeshMatcapMaterial({matcap:field,color,toneMapped:false})
   return k.shared.salonMetal={gold:polished(0xffdda0),dark:polished(0x947049),chrome:polished(0xdae0dc)}
}

// Neville & Bagge, 90 Prince. The storefront has two illuminated
// vitrine windows between the boutique and the residential vestibule.
{
const X0=98.25,Z0=-305.967,width=11.656,depth=27.746,height=32.918,base=.057
const entry=-3.963
const graphite=0x35353b,blueSteel=0x545764,brown=0x523524,leather=0x827668
const display=[[-2.527,-7.051,-H],[2.184,-12.56,H],[-2.424,-15.621,-H]]
const pillars=[-5.383,-10.684,-15.985,-21.286]
function watches(k){
   if(k.shared.princeOmega)return k.shared.princeOmega
   const T=k.T,tiles={},random=k.rng(1899)
   const atlas=k.tex(1024,1024,c=>{
      const tile=(key,x,y,w,h,bg,body)=>{
         tiles[key]=[(x+.683)/1024,1-(y+.683)/1024,(x+w-.683)/1024,1-(y+h-.683)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
         c.textAlign='center';c.textBaseline='middle';body(w,h);c.restore()
      }
      function print(s,x,y,w,n,col,bold=''){
         c.font=bold+' '+n+'px Arial';c.fillStyle=col;c.fillText(s,x,y,w)
      }
      function dot(x,y,d,col){
         c.beginPath();c.arc(x,y,d,0,2*PI);c.fillStyle=col;c.fill()
      }
      function gradient(x,y,b){
         let g=c.createLinearGradient(0,0,x,y)
         for(let [stop,color] of b)g.addColorStop(stop,color)
         return g
      }
      const stripes=[[0,'#e3e2d7'],[.14,'#fcfbfa'],[.296,'#59565c'],[.447,'#c5c7c8'],[.717,'#595d68'],[.827,'#fff7de'],[1,'#5d605f']]
      const steel=()=>gradient(206,266,stripes)
      for(let j=0;j<4;j++)tile('dial'+j,j*256,0,256,256,null,()=>{
         const pearl=j===2,C=pearl?'#181722':'#fdf9ea',fill=['#181d24','#10213a','#d1cbbe','#19413c'][j]
         dot(128,128,127,steel());dot(128,128,121,'#0d1216')
         dot(128,128,103,steel());dot(128,128,99,fill)
         for(let i=0;i<60;i++){
            c.save();c.translate(128,128);c.rotate(PI*i/30)
            const main=i%5===0
            c.fillStyle=C;c.fillRect(main?-2:-.8,33-128,main?4:1.6,main?14:3)
            if(main&&i%15===0)c.fillRect(-5,33-128,2,14)
            if(main)print(''+(i?i:60),0,-112,26,12,'white','bold')
            c.restore()
         }
         if(j!==3)for(let n=0;n<3;n++){
            const x=128+(n-1)*49,y=n===1?178:128
            dot(x,y,23,C);dot(x,y,22,pearl?'#f2f0de':'#131315')
            for(let i=0;i<12;i++){
               c.save();c.translate(x,y);c.rotate(PI*i/6)
               c.fillStyle=C;c.fillRect(-.8,-20,1.6,i%3?2:5);c.restore()
            }
            c.save();c.translate(x,y);c.rotate(n*1.371);c.fillStyle=C;c.fillRect(-1,-15,2,18);c.restore()
         }
         print('Ω',128,68,33,22,C,'bold');print('OMEGA',128,86,70,15,C)
         if(j===3)print('SEAMASTER',128,168,115,12,'#f2795f','bold')
         if(j===0)return
         for(let [a,h,w,color] of [[-1.017-.352*j,55,6,C],[1.074+.345*j,79,4,C],[3.882-2*j,89,2,'#f23c2b']]){
            c.save();c.translate(128,128);c.rotate(a)
            c.fillStyle=color;c.fillRect(-w*.5,-h,w,h+15);c.restore()
         }
         dot(128,128,5,steel())
      })
      tile('white',0,256,512,139,'#fffaf0',()=>{
         print('Ω  OMEGA  Ω',256,77,477,79,'#5e241b')
      })
      tile('red',512,256,512,139,null,()=>{
         print('Ω',256,39,161,89,'#b41d29','bold')
         print('OMEGA',256,109,337,63,'#a71422','bold')
      })
      tile('screen',0,395,324,518,gradient(304,473,[[0,'#cc251d'],[.451,'#441818'],[.858,'#1f1119'],[1,'#631510']]),()=>{
         for(let s of pair)for(let j=0;j<12;j++){
            const y=237+s*(95+j*17)
            c.fillStyle=gradient(374,123,stripes);c.fillRect(98,y,128,15)
            c.fillStyle=gradient(7,143,stripes);c.fillRect(121,y-1,11,16);c.fillRect(192,y-1,11,16)
            c.fillStyle='#36333872';c.fillRect(138,y+1,48,12)
         }
         dot(162,243,122,gradient(196,365,stripes))
         c.fillStyle='#7c6558';c.fillRect(279,231,24,29)
         c.drawImage(c.canvas,256,0,256,256,49,130,226,226)
      })
      tile('panel',324,395,376,235,'#e8e4dd',()=>{
         const g=gradient(213,276,[[0,'#cbc9c0'],[.185,'#edeeee'],[.447,'#dbe3eb'],[.622,'#fbf8ef'],[1,'#d1d0da']])
         c.fillStyle=g;c.fillRect(0,0,376,235)
         for(let [x,y,r] of [[78,109,68],[185,165,46],[247,132,14],[296,105,34],[330,157,22]]){
            c.beginPath();c.arc(x,y,r-3,0,2*PI);c.strokeStyle=steel();c.lineWidth=8;c.stroke()
            for(let j=0;j<18;j++){
               c.save();c.translate(x,y);c.rotate(j*PI/9)
               c.fillStyle=steel();c.fillRect(-2,-r-2,4,5)
               if(!(j%3))c.fillRect(-2.7,-r,5.3,r+2);c.restore()
            }
            dot(x,y,9,'#b29565');dot(x,y,3,'#683125')
         }
         print('THE MECHANICS OF TIME',255,35,229,14,'#32272c','bold')
      })
      tile('rug',324,630,376,394,'#b0090d',()=>{
         for(let i=0;i<3400;i++){
            c.fillStyle=i%3?'#ed7f672b':'#38060b2d'
            c.fillRect(376*random(),394*random(),3+19*random(),3+14*random())
         }
         for(let i=0;i<4;i++){
            c.strokeStyle=i%2?'#e8473896':'#560b0f58';c.lineWidth=2
            c.strokeRect(4*i+1,4*i+1,374-8*i,392-8*i)
         }
      })
      tile('door',0,913,324,111,'#27252d',()=>{
         print('9   0',162,57,223,82,'#e0c490')
      })
      tile('claret',700,395,324,629,null,()=>{
         const g=gradient(161,618,[[0,'#841f29'],[.185,'#a11015'],[.439,'#610c1c'],[.706,'#481923'],[1,'#272331']])
         c.fillStyle=g;c.fillRect(0,0,324,629)
         for(let i=0;i<9;i++){
            c.fillStyle=i%3?'#fdd7d60a':'#0100130f';c.fillRect(random()*324,0,14+55*random(),629)
         }
      })
   })
   atlas.anisotropy=4
   const matte=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0x655553,roughness:.548})
   const label=new T.MeshBasicMaterial({map:atlas,toneMapped:false,alphaTest:.26})
   const enamel=new T.MeshStandardMaterial({map:atlas,metalness:.189,roughness:.192,emissiveMap:atlas,emissive:0x422429})
   const {gold:polished,dark:visor}=salonMetal(k)
   const scarlet=new T.MeshStandardMaterial({color:0xdb2328,roughness:.611,emissive:0x500411})
   // Only the large wall dial ticks. Repaint at most once per second
   // when the gallery is on camera. It uses the same New York time in
   // every browser regardless of the user's local timezone.
   const face=k.tex(256,256,()=>{})
   const live=new T.MeshBasicMaterial({map:face,alphaTest:.237,toneMapped:false})
   let stamp=0,ny,paintFrame
   live.onBeforeRender=()=>{
      // Share the face between all renders of one simulation frame.
      if(k.time&&k.time.value===paintFrame)return
      paintFrame=k.time?.value
      const t=Math.floor(Date.now()/1000)
      if(t===stamp||!face.image?.getContext)return
      ny??=new Intl.DateTimeFormat('en-GB',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
      const [hr,mn,sec]=ny.format(t*1000).split(':').map(Number)
      const c=face.image.getContext('2d')
      c.clearRect(0,0,256,256);c.drawImage(atlas.image,0,0,256,256,0,0,256,256)
      for(let [a,h,w,col] of [[(hr+mn/60)*PI/6,54,8,'#d7b472'],[(mn+sec/60)*PI/30,81,5,'#fff6d8'],[sec*PI/30,91,2,'#f4382b']]){
         c.save();c.translate(128,128);c.rotate(a)
         c.fillStyle=col;c.fillRect(-w*.5,-h,w,h+18);c.restore()
      }
      c.beginPath();c.arc(128,128,5,0,PI*2);c.fillStyle='#e4c486';c.fill()
      stamp=t;face.needsUpdate=true
   }
   return k.shared.princeOmega={tiles,live,matte,label,enamel,polished,visor,scarlet}
}
function build(k,q,lod){
   const {T,box:B,plane:P,rod:R,group:G}=k,near=!lod,eco=k.eco
   const lime=0xc3aa8f,edge=0xd5c0a5,soot=0x8f7962,capital=0xe2cdb1,wainscot=0x80705e
   const fire=0x29282b,iron=0x404046,slate=0x5c5348,glass=k.finish('glass')
   const W=width,D=depth,roofY=31.288,bottom=lod===2?-.14:4.368
   B(0,(bottom+roofY)*.5,-D*.5-.15,W,roofY-bottom,D-.30,k.finish('buffbrick'))
   B(0,2.166,-D+.127,W-.046,4.547,.288,k.finish('buffbrick'))
   for(let s of pair){
      B(5.677*s,2.123,-D*.503,.289,4.521,D-.157,wainscot)
      B(s*5.699,roofY+.227,-D*.507,.217,.497,D-.156,slate)
   }
   let outline=[[-5.799,-.236],[5.799,-.236],[5.799,-27.709],[-5.799,-27.709]]
   const roof=window.CityLandmarkRoofs?.(k,lod,true)
   if(roof?.plate(outline,roofY+.043,1007586,{type:3,year:1899}))roof.finish()
   else B(0,roofY+.019,-D*.5,11.588,.042,D-.192,slate)
   B(.037,roofY+.372,-D+.097,11.613,.789,.186,slate)
   if(lod===2){
      for(let i=0;i<8;i++)for(let j of [-3,-1,1,3])B(j*1.331,2.684+i*3.746,-.237,1.907,2.644,.177,glass)
      B(0,31.072,.084,11.809,.719,1.124,slate)
      return
   }
   const front=stoneFront(k,near),S=near&&springGraphics(k)
   const tools0=near?springKit(k,S):tools(k),{plane,oval,frame,belt,turned,shade,actor,door}=tools0
   let A
   const decal=(key,x,y,z,w,h,az=0,rx=0,material=A.label)=>plane(material,x,y,z,w,h,az,rx,0,A.tiles[key])
   const story=[4.576,8.39,12.236,15.932,19.628,23.324,27.105,30.664]
   function elevation(j){
      const a=story[j],b=story[j+1],h=b-a,d=(a+b)*.5
      const wide=j===0,arch=j===5,thick=j===6
      const pitch=2.569,w=wide?2.221:thick?1.571:1.756
      for(let i=0;i<4;i++){
         const x=pitch*(i-1.5),rail=a+.427,head=b-(thick?1.045:.582),H=head-rail,y=(head+rail)*.5
         B(x,y,-.127,w+.123,H+.12,.246,brown)
         P(x,y,.019,w-.086,H-.116,glass)
         B(x,y+.286,.073,w-.038,.081,.108,fire)
         B(x,y,.066,.052,H-.037,.13,fire)
         if(near&&j===4&&i===3){
            B(x,a+.636,.189,.814,.427,.571,0xbdb8ad)
            for(let n=0;n<6;n++)B(x,.449+a+n*.063,.481,.719,.031,.048,slate)
         }
         B(x,rail-.071,.109,w+.269,.179,.617,edge)
         if(arch){
            front.arc(x,b-1.149,.286,w+.089,.653,.239,.451,capital,near?17:7)
            front.crest(x,b-.388,.433,.493,edge,lime)
            for(let t of pair)B(x+t*(w+.113)*.5,b-1.218,.256,.411,.14,.523,capital)
            if(near)for(let k0=0;k0<5;k0++){
               const a0=PI*(k0+1)/6
               R(x,b-1.109,.094,x+.774*cos(a0),b-1.109+.571*sin(a0),.094,.018,iron,5)
            }
         }else{
            B(x,head+.103,.178,w+.184,.262,.442,j>1?lime:edge)
            if(j===3||j===6){
               B(x,head+.282,.221,w+.403,.126,.512,capital)
               if(near)for(let t of pair)B(x+t*w*.408,head+.171,.333,.126,.304,.194,soot)
            }
         }
      }
      for(let i=0;i<5;i++){
         const x=pitch*(i-2),w=wide?.291:thick?.897:.762
         if(i===0||i===4)front.course(x*1.048,a,b, .877,soot,edge,.056)
         else {
            B(x,d,.129,w,h-.047,.286,lime)
            if(near){
               if(j===5||j===6||j===0){
                  R(x,a+.403,.291,x,b-.745,.291,w*.229,edge,9)
                  for(let v of [a+.369,b-.684]){
                     B(x,v,.297,w*.821,.186,.391,capital)
                     B(x,v-.103,.308,w*.698,.139,.36,soot)
                  }
               }else for(let t of pair)B(x+t*w*.404,d,.256,.097,h-.081,.106,edge)
               if(j===1||j===2)for(let n=0;n<7;n++)B(x,a+.278+n*.481,.275,w-.01,.029,.094,edge)
            }
         }
      }
      B(0,a+.014,.101,width-.016,.607,.389,j===5?soot:lime)
      B(0,b-.327,.107,width-.117,.437,.347,lime)
      if(j===0||j===1||j===5||j===6){
         belt(0,a-.053,.271,width+.013,.252,.415,edge)
         B(0,a+.181,.251,width+.057,.078,.618,capital)
         if(near&&(j===1||j===6))for(let i=0;i<45;i++){
            const x=(i-22)*.251
            B(x,a-.283,.344,.14,.173,.226,capital)
         }
      }
   }
   function roofLine(){
      front.crown(0,30.678,11.899,soot,slate)
      B(.029,30.978,.418,12.373,.241,1.315,0x40382f)
      B(.013,31.148,.413,12.593,.116,1.541,slate)
      B(0,31.299,.182,5.596,.316,1.213,soot)
      // Cast tympanum with projecting rakes at the centre of the parapet.
      const outline=new T.Shape([new T.Vector2(-2.772,31.399),new T.Vector2(2.772,31.399),new T.Vector2(0,32.708)])
      const tymp=new T.ExtrudeGeometry(outline,{depth:.469,bevelEnabled:false})
      tymp.translate(0,0,.107);k.add(tymp,soot)
      for(let s of pair){
         B(1.423*s,32.109,.383,3.217,.292,1.113,edge,0,0,-s*.448)
         B(1.478*s,32.239,.429,3.293,.107,1.289,slate,0,0,-s*.448)
      }
      if(near)for(let i=-2;i<=2;i++){
         const x=i*2.568
         front.crest(x,30.153,.55,.65,lime,soot)
         B(x,30.256,.689,.348,.766,.503,slate)
         B(x,30.528,.812,.513,.215,.681,soot)
      }
   }
   function escape(j){
      const y=story[j]+.317,u=2.732
      B(0,y-.076,1.164,u*2,.142,1.424,fire)
      B(0,y-.167,1.824,5.507,.28,.126,iron)
      R(-u,y+.927,1.861,u,y+.927,1.861,.038,fire,7)
      for(let s of pair){
         R(u*s,y+.921,.392,u*s,y+.921,1.861,.032,fire,6)
         R((u-.181)*s,y-.157,1.817,(u-.181)*s,y-.982,.214,.024,iron,5)
         if(near)for(let i=0;i<8;i++)B((u-.023)*s,y+.441,.542+i*.163,.031,.983,.029,fire)
      }
      const n=near?31:10
      for(let i=0;i<=n;i++)R(u*(2*i/n-1),y-.06,1.844,u*(2*i/n-1),y+.938,1.844,.018,fire,5)
      if(j===story.length-2){
         for(let s of pair){
            R(.379*s,y-.018,1.952,.379*s,31.695,1.952,.028,iron,5)
            R(.379*s,31.695,1.952,.379*s,31.49,.093,.032,iron,5)
         }
         for(let i=0;i<13;i++)B(0,y+.291+i*.313,1.957,.782,.042,.064,fire)
         return
      }
      const top=story[j+1]+.264
      for(let z of [.719,1.482]){
         R(1.472,y,z,-1.118,top,z,.059,fire,6)
         R(1.472,y+.839,z,-1.118,top+.839,z,.032,fire,6)
      }
      if(near)for(let i=0;i<14;i++){
         const t=(i+.5)/14,Y=y+t*(top-y),x=1.472-t*2.59
         B(x,Y,1.09,.231,.068,.825,iron)
         R(x,Y,1.478,x,Y+.84,1.478,.017,fire,5)
      }
   }
   function shop(){
      for(let s of pair){
         front.course(5.385*s,-.141,4.554,.878,soot,capital,.133)
         B(5.383*s,.393,.222,.919,.98,.457,wainscot)
         B(5.39*s,.908,.269,.962,.082,.515,lime)
         B(5.375*s,4.153,.349,1.055,.241,.596,edge)
      }
      B(.007,4.109,.137,10.011,.447,.402,graphite)
      for(let x of [-4.944,-3.02,.126,3.245,4.925])B(x,1.989,.039,.139,4.264,.327,graphite)
      for(let s of pair){
         const x=s*1.56+.109
         B(x,3.457,.038,3.119,.917,.318,graphite)
         B(x,3.036,.069,3.272,.084,.448,blueSteel)
         B(x,.414,.056,3.143,.874,.292,graphite)
         B(x,.82,.099,3.225,.094,.426,blueSteel)
         if(near){
            frame(x,3.47,.223,2.672,.717,.087,blueSteel,.071)
            decal('white',x,3.473,.238,2.484,.553)
            frame(x,.411,.208,2.738,.601,.067,blueSteel,.056)
            B(x,.359,.197,2.568,.467,.077,blueSteel)
            P(x,1.924,.054,2.912,2.125,k.finish('shopglass'))
         }else P(x,1.912,.022,2.941,2.155,glass)
      }
      B(.117,.482,.178,.627,1.036,.457,blueSteel)
      B(.125,2.311,.197,.462,3.316,.412,edge)
      B(.129,2.321,.326,.301,2.789,.217,brown)
      B(.129,.994,.246,.593,.137,.511,lime)
      B(.119,3.782,.231,.522,.129,.429,edge)
      if(near){
         for(let i=0;i<18;i++){
            const y=1.154+i*.141
            B(.129,y,.456,.123,.118,.037,0x806654,0,0,i*.71)
            oval(.124,y,.487,.039,.042,.059,0xc9ac7e)
         }
         // Numbered residential doorway to the right, boutique to the left.
         B(4.108,3.428,.007,1.676,.899,.153,graphite)
         decal('door',4.11,3.469,.109,1.447,.608)
         B(4.138,1.921,-1.124,1.717,4.057,.176,brown)
         for(let s of pair){
            B(4.121+s*.789,1.736,-.446,.117,3.488,1.296,graphite)
            P(4.109+s*.351,1.746,-1.023,.619,2.176,glass)
            B(4.119+s*.384,1.11,-.896,.049,.344,.097,S.gold)
         }
         B(4.116,2.976,-.337,1.553,.107,1.429,blueSteel)
         B(4.11,2.876,-.548,.228,.13,.364,S.warm)
         door(entry,base,1.816,2.972,.105,graphite,true,S.gold)
         B(entry,3.506,.117,1.826,.918,.125,graphite)
         for(let s of pair){
            P(entry+.396*s,3.451,.186,.683,.554,k.finish('shopglass'))
            B(entry+.393*s,3.457,.184,.657,.522,.01,0xb9ab87)
         }
         B(entry,3.385,.244,.124,.241,.131,S.warm)
         B(.171,3.969,.422,.109,.107,.251,fire)
         R(.162,3.819,.367,.144,4.621,2.084,.028,iron,8)
         const flag=0xcd251c
         for(let j=0;j<13;j++){
            const t=(j+.5)/13,z=.564+t*1.487,v=.055*sin(t*PI*1.686),y=3.487+t*.687
            B(.161+v,y,z,.05,.788,.128,flag,-.109*cos(t*PI*1.697),-.014)
         }
         for(let s of pair){
            const x=.136+s*.279
            R(x,.051,.661,x,.286,.661,.061,s===1?flag:0x34716b,8)
            R(x,.277,.655,x,.277,.922,.064,s===1?flag:0x34716b,8)
            R(x,.277,.854,x,.277,.943,.089,iron,7)
         }
      }else{
         B(0,1.989,-.397,10.796,4.178,.206,graphite)
         for(let u of [entry,4.051])P(u,1.992,.03,1.666,3.896,glass)
      }
   }
   function inside(){
      const core=ceilingAtelier(k),G=glazing(k)
      B(-.035,base-.177,-D*.496,11.207,.321,D-.019,0x897465)
      plane(core.wood,-.033,base,-D*.503,11.1,D-.179,0,-H,0,[0,8.714,4.102,0])
      B(-.037,4.233,-13.811,11.181,.274,27.559,S.plaster)
      for(let s of pair){
         const x=(s<0?5.104:4.642)*s
         B(x,2.112,-13.814,.163,4.168,27.272,S.cream)
         B(x-.128*s,3.582,-13.523,.183,.622,26.683,S.plaster)
         B(x-.161*s,3.927,-13.547,.112,.098,26.681,S.light)
         B(x-.096*s,.196,-13.372,.157,.264,26.584,leather)
         for(let z of pillars){
            const u=s*1.337-.089
            R(u,base,z,u,4.154,z,.127,graphite,11)
            R(u,base,z,u,.173,z,.164,iron,10)
            R(u,3.959,z,u,4.102,z,.192,iron,10)
            shade(u,.079,z,1.632,1.421)
         }
         const u=s*1.579+.111
         B(u,.54,-.655,2.733,.471,1.151,S.cream)
         B(u,.795,-.653,2.821,.091,1.239,S.pearl)
         shade(u,.081,-.618,4.057,2.539)
      }
      B(4.052,2.147,-2.922,1.649,4.217,.153,S.plaster)
      B(3.347,2.115,-1.411,.237,4.238,2.866,S.plaster)
      k.group(3.208,0,-1.469,-H,()=>decal('screen',0,2.083,0,1.66,2.709))
      B(-.216,2.118,-26.374,9.617,4.243,.187,graphite)
      for(let x of [-4.194,-.397,3.556]){
         B(x,4.035,-13.333,.151,.119,26.146,0x837873)
         for(let i=0;i<15;i++){
            const z=-1.042-i*1.663
            R(x,3.829,z,x,4.042,z,.074,S.steel,7)
            R(x,3.796,z,x,3.859,z,.065,S.light,7)
            if(i%4===0)plane(G.halo,x,3.756,z,.822,.877,0,H)
         }
      }
      for(let [x,z,a] of display)k.group(x,0,z,a,()=>{
         plane(A.matte,0,.074,0,4.327,3.344,0,-H,0,A.tiles.rug)
         shade(0,.081,.063,3.966,1.473)
      })
   }
   function astronaut(){
      // A gold pressure suit on a cylindrical plinth, modelled as hollow
      // joint rings and overlapping bellows to catch the pinpoint lights.
      const gold=A.polished,dark=A.visor
      G(-1.194,base,-2.534,-.418,()=>{
         const n=eco?9:15
         R(0,.011,0,0,.168,0,.744,leather,24)
         R(0,.157,0,0,.214,0,.737,S.gold,24)
         shade(0,.014,0,2.889,2.632)
         const pipe=(a,b,w,m=gold)=>R(...a,...b,w,m,n)
         const joint=(a,b,r0,r1,layers,cuffs)=>{
            const pt=t=>a.map((v,j)=>(b[j]-v)*t+v)
            pipe(a,b,min(r0,r1)*.916)
            let last=pt(.029)
            for(let i=0;i<layers;i++){
               const t=(i+1)/(layers+.108),v=pt(t)
               pipe(last,v,r0+(r1-r0)*t+.012*cos(i*2.907),i%5===3&&cuffs?dark:gold)
               last=pt(t+.009)
            }
         }
         turned('suit',[[.161,1.244],[.221,1.282],[.218,1.347],[.197,1.376],[.227,1.416],[.219,1.481],[.236,1.547],[.211,1.571],[.253,1.611],[.252,1.712],[.274,1.789],[.283,1.871],[.228,1.938],[.193,2.024]],0,0,0,gold,n)
         oval(0,1.316,.013,.257,.192,.18,gold)
         B(0,1.784,-.226,.428,.517,.163,gold)
         B(0,1.777,-.287,.328,.433,.101,dark)
         for(let s of pair){
            R(s*.118,1.587,-.33,s*.118,1.997,-.33,.071,gold,n)
            oval(.118*s,1.994,-.33,.073,.061,.073,gold)
            B(0,1.795+s*.109,-.397,.391,.042,.04,dark)
         }
         B(0,1.761,.251,.311,.213,.146,gold)
         B(.009,1.766,.323,.254,.157,.023,dark)
         B(-.046,1.798,.343,.101,.048,.015,S.pearl)
         for(let j=0;j<3;j++)R(.083-j*.081,1.739,.319,.083-j*.081,1.739,.357,.032,gold,7)
         R(0,1.965,0,0,2.047,0,.225,gold,n)
         R(0,2.033,0,0,2.074,0,.206,dark,n)
         const helm=new T.SphereGeometry(1,eco?14:24,eco?9:16)
         const head=(x,y,z,a,b,c,m)=>k.add(helm,m,tools0.m.makeScale(a,b,c).setPosition(x,y,z))
         head(0,2.267,.034,.241,.271,.239,gold)
         head(.017,2.253,.145,.197,.191,.209,dark)
         head(.022,2.249,.189,.199,.168,.176,gold)
         R(0,2.494,.069,0,2.567,.069,.049,dark,9)
         R(0,2.549,.07,0,2.573,.07,.052,gold,9)
         for(let s of pair){
            R(s*.185,2.246,.024,s*.255,2.244,.029,.096,dark,n)
            R(s*.242,2.246,.024,s*.264,2.244,.029,.068,gold,n)
            const thigh=[.134*s,1.291,0],knee=[.161*s,.838,s===1?.115:-.036],foot=[s*.211,.421,.107*s]
            joint(thigh,knee,.147,.116,9,false)
            joint(knee,foot,.101,.109,8,true)
            oval(...knee,.129,.137,.116,gold)
            joint(foot,[foot[0],.258,foot[2]],.121,.108,3,false)
            oval(foot[0],.302,foot[2]+.096,.112,.1,.206,gold)
            oval(foot[0],.241,foot[2]+.093,.112,.047,.216,dark)
            let shoulder=[.268*s,1.867,.021],elbow=[.478*s,1.535,.054+.14*s],glove=[s*.566,1.244,.317+.039*s]
            oval(...shoulder,.15,.167,.177,gold)
            joint(shoulder,elbow,.127,.099,7,true)
            oval(...elbow,.108,.113,.124,gold)
            joint(elbow,glove,.101,.082,8,false)
            oval(...glove,.076,.099,.077,gold)
            for(let i=0;i<4;i++){
               let u=glove[0]+(.047-i*.031)*s
               R(u,1.204,glove[2],u-s*.025,1.124,glove[2]+.047,.017,gold,6)
            }
            for(let y of [1.547,1.495])R(s*.089,y,.17,s*.089,y,.273,.043,dark,n)
            const hose=[[.091*s,1.541,.246],[.161*s,1.479,.304],[.308*s,1.373,.173],[.291*s,1.356,-.103],[.188*s,1.539,-.326]]
            for(let j=1;j<hose.length;j++)pipe(hose[j-1],hose[j],.028)
         }
      })
   }
   function watch(x,y,z,r,index,angle=0){
      const metal=index%2?A.polished:S.steel
      G(x,y,z,angle,()=>{
         for(let s of pair){
            B(0,s*r*1.319,.009,r*.903,r*1.163,r*.314,metal)
            B(0,s*r*1.432,.004,r*.446,r*.865,r*.378,index===3?graphite:A.visor)
         }
         R(0,0,-r*.21,0,0,r*.282,r*1.09,metal,k.eco?8:12)
         decal('dial'+index,0,0,r*.302,r*2.103,r*2.103)
         if(r>.055)R(r*.943,0,0,r*1.192,0,0,r*.151,metal,7)
      })
   }
   function stand(x,y,z,index,large=false){
      const r=large?.052:.037
      B(x,y+.027,z,.159,.052,.144,S.pearl)
      B(x,y+.091,z-.036,.081,.127,.085,leather)
      watch(x,y+.129,z+.029,r,1+(index%3),.045*sin(index*3.779))
   }
   function caseTop(x,y,z,w,d,n){
      B(x,y-.069,z,w,.152,d,S.cream)
      B(x,y+.026,z,w-.029,.041,d-.037,S.light)
      G(x,y,z,0,()=>{
         for(let s of pair){
            P(0,.171,s*d*.499,w,.334,k.finish('shopglass'))
            for(let t of pair)B(s*w*.497,.171,t*d*.491,.017,.327,.019,S.steel)
         }
         B(0,.342,0,w+.021,.012,d+.012,glazing(k).pane)
         for(let i=0;i<n;i++){
            const u=w*((i+.5)/n-.5)
            stand(u,.049,.082,i,true)
            if(i%3===1){
               B(u+.103,.077,.211,.07,.073,.013,leather,0,-.457)
               B(u+.103,.079,.22,.054,.051,.009,S.pearl,0,-.428)
            }
         }
         for(let s of pair)B(0,.337,s*d*.496,w,.018,.023,S.steel)
      })
   }
   function crystal(x,z,n){
      G(x,0,z,0,()=>{
         B(0,3.929,0,.944,.327,2.184,S.steel)
         for(let i=0;i<n;i++){
            const a=i*2.3999,r=.43*Math.sqrt(i/n)
            const x=r*cos(a),v=r*2.278*sin(a),Y=2.277+r*.628+.129*sin(i*3.696)
            R(x,Y,v,x,3.891,v,.016,i%2?A.polished:leather,4)
            R(x,Y-.179,v,x,Y+.011,v,.021,S.light,5)
            if(!(i%5))plane(glazing(k).halo,x,Y-.088,v+.041,.332,.337)
         }
      })
   }
   function chair(x,z,a=0,seat=0xaea092){
      G(x,0,z,a,()=>{
         B(0,.536,.014,.523,.106,.519,seat)
         B(.004,.736,-.221,.534,.551,.096,seat,0,-.144)
         for(let u of pair)for(let v of pair)R(.258*u,.064,.221*v,.189*u,.519,.171*v,.021,A.polished,5)
         shade(0,.086,.043,1.189,1.088)
      })
   }
   function roses(x,y,z,color){
      R(x,y,z,x,y+.126,z,.089,A.polished,11)
      for(let i=0;i<11;i++){
         let a=i*2.399,r=.091*sin(i*.967)
         oval(x+r*cos(a),y+.156+.049*sin(3.259*i),z+r*sin(a),.044,.049,.041,color)
      }
   }
   function gallery(){
      for(let s of pair)caseTop(.109+s*1.568,1.02,-.661,2.024,.482,7)
      for(let [i,[x,z,a]] of display.entries()){
         G(x,0,z,a,()=>{
            B(.013,.861,.011,3.176,.177,.713,S.pearl)
            for(let s of pair){
               B(s*1.377,.459,.001,.149,.753,.655,S.cream)
               B(s*1.384,.133,.002,.179,.096,.687,A.polished)
               chair(.585*s,.86,PI+.097*s)
            }
            chair(-.119,-.882,.211,leather)
            caseTop(-.598,1.021,-.015,1.581,.553,6)
            roses(1.293,.951,-.069,i===0?A.scarlet:0xf3ebcc)
            B(.726,.962,.064,.519,.039,.378,leather)
            watch(.699,1.019,.065,.027,i+1)
         })
      }
      // Recessed cases, glazed drawers and the illuminated long counter.
      for(let [i,[x,z,a]] of [[-4.989,-5.911,H],[-4.978,-11.162,H],[-4.989,-16.394,H],[4.547,-6.183,-H],[4.547,-11.396,-H],[4.547,-16.608,-H]].entries()){
         G(x,0,z,a,()=>{
            B(0,1.714,.016,4.552,3.087,.152,S.warm)
            B(.006,1.719,.113,4.454,3.009,.181,i%2?0xae8964:S.cream)
            decal('red',0,2.724,.224,2.086,.577)
            for(let u of [-1.471,1.471]){
               B(u,1.653,.214,.816,1.134,.185,S.light)
               for(let j=0;j<2;j++){
                  const y=1.178+j*.512
                  B(u,y,.309,.786,.051,.296,S.steel)
                  for(let t=0;t<3;t++)stand(u+(t-1)*.225,y+.029,.327,i+t+j)
               }
               frame(u,1.661,.375,.879,1.227,.177,S.pearl,.058)
            }
            if(i===4){
               B(0,1.657,.215,2.047,1.251,.116,graphite)
               R(0,1.659,.274,0,1.659,.344,.576,A.polished,40)
               plane(A.live,0,1.659,.356,1.094,1.094)
            }else{
               decal('panel',.002,1.651,.226,1.783,1.037)
               frame(.001,1.648,.229,1.867,1.119,.056,S.gold,.039)
            }
            B(.001,.576,.236,4.299,.721,.272,i%2?0xa87b52:S.cream)
            for(let j=-2;j<=2;j++)B(.843*j,.641,.373,.819,.491,.041,i%2?0xba8a61:S.pearl)
         })
      }
      crystal(-2.61,-7.158,eco?17:38)
      crystal(1.916,-12.578,eco?17:34)
      crystal(-2.549,-15.563,eco?17:31)
      actor(-3.32,-9.084,.114,'clerk',0,base)
      actor(.743,-9.296,-2.866,'browse',0,base)
      actor(2.952,-16.041,1.322,'browse',0,base)
      actor(-3.322,-14.166,-.395,'browse',0,base)
   }
   function lounge(){
      B(-.036,.078,-22.163,7.519,.03,6.336,0x635e61)
      for(let i=0;i<6;i++){
         const x=-4.053+i*1.463
         decal('claret',x,2.156,-26.237,1.455,4.116,0,0,A.enamel)
         B(x+.732,2.141,-26.213,.024,4.162,.051,graphite)
      }
      for(let i=0;i<3;i++){
         const z=-19.842-i*2.536
         decal('claret',4.546,2.127,z,2.533,4.077,-H,0,A.enamel)
         B(4.518,2.123,z+1.263,.059,4.107,.031,graphite)
      }
      G(-4.978,0,-22.432,H,()=>{
         B(0,1.916,0,6.78,3.411,.139,S.plaster)
         for(let x of [-2.381,0,2.381]){
            B(x,3.359,.234,1.319,.096,.474,S.gold)
            B(x,3.874,.076,1.278,.128,.143,S.warm)
            for(let s of pair)R(x+.618*s,1.069,.321,x+.618*s,3.336,.321,.013,S.steel,6)
            for(let j=0;j<3;j++){
               let y=.999+j*.618
               B(x,y,.194,1.55,.038,.442,S.steel)
               if(j===2)roses(x+.238,y+.019,.217,A.scarlet)
               else for(let i=0;i<3;i++)B(x-.287,y+.05+i*.081,.198,.423,.078,.264,i===1?leather:0x302e34,i*.082)
               if(j===1)watch(x+.246,y+.229,.196,.109,3)
            }
         }
      })
      for(let j=0;j<3;j++){
         const z=-20.41-j*1.536,x=-3.381+(j===2?.427:0)
         G(x,0,z,j===2?-.432:0,()=>{
            B(0,.296,0,.924,.356,1.54,0x514e50)
            B(.072,.432,0,.923,.169,1.498,0x999492)
            B(-.36,.671,.017,.261,.599,1.517,0x918b86)
            B(-.149,.671,.248,.183,.421,.446,j%2?0x635e62:0xada9ab,.092,0,-.225)
            shade(0,.112,0,1.942,2.498)
         })
      }
      chair(-1.696,-19.84,2.796,0x807c7d)
      chair(-1.548,-23.253,.485,0x9b9892)
      B(-2.048,.367,-21.482,.845,.514,1.472,0x282728)
      B(-2.041,.617,-21.478,.906,.077,1.561,S.pearl)
      roses(-2.036,.663,-21.475,0xf4eed9)
      crystal(-2.147,-21.719,eco?23:68)
      // Etched red panels and bottles behind the reception counter.
      G(4.49,0,-22.273,-H,()=>{
         for(let j=0;j<2;j++){
            const y=1.339+j*.481
            B(0,y,.128,4.516,.073,.336,S.steel)
            B(0,y-.051,.256,4.487,.034,.054,S.warm)
            for(let i=0;i<15;i++){
               if((i+3*j)%7===4)continue
               const x=(i-7)*.272,tint=[0x4f2916,0x202814,0xa47551,0x684225,S.steel][(i+j*3)%5]
               R(x,y+.033,.17,x,y+.273,.17,.056,tint,7)
               R(x,y+.238,.17,x,y+.344,.17,.025,tint,7)
               R(x,y+.349,.17,x,y+.393,.17,.026,S.gold,7)
               B(x,y+.154,.225,.088,.107,.015,i%3?S.cream:0x5c2b1b)
            }
         }
         B(0,2.817,.117,2.964,.847,.177,S.pearl)
         decal('red',0,2.809,.219,2.657,.721)
      })
      B(2.709,.569,-22.289,1.073,1.039,4.911,A.visor)
      B(2.711,1.124,-22.288,1.208,.138,5.007,graphite)
      for(let j=0;j<7;j++){
         let z=-20.429-j*.619
         R(2.731,1.203,z,2.731,1.398,z,.043,S.pearl,7)
         R(2.807,1.231,z,2.807,1.282,z,.085,S.cream,8)
      }
      actor(3.817,-21.596,-1.396,'clerk',0,base)
      actor(-3.415,-21.982,1.637,'browse',.471,base)
   }
   const jobs=[]
   if(near)jobs.push(function dials(){A=watches(k)})
   for(let i=0;i<story.length-1;i++)jobs.push(function stonework(){elevation(i);escape(i)})
   function returnWall(){
      // The tall light well exposed above the low 92 Prince shop has
      // a large limewashed patch, then five tiers of side sash windows.
      G(5.858,0,-.146,H,()=>{
         B(8.522,10.103,-.007,16.525,4.731,.071,k.finish('plaster'))
         B(8.483,12.436,.037,16.442,.096,.073,0xc6b5a1)
         for(let u of [16.845,25.637]){
            R(u,8.117,.12,u,31.439,.12,.069,0x7b6551,7)
            if(near)for(let i=0;i<9;i++)B(u,9.521+i*2.578,.116,.202,.088,.161,0x674d3b)
         }
         for(let j=1;j<7;j++)for(let [i,u] of [3.177,7.637,10.912,15.47,18.763,21.474,24.337].entries()){
            if(j===1&&i<4||j===2&&i<2||j===3&&i===2||i===0&&j<5)continue
            const y=story[j]+1.968,w=i%3?.944:1.092,h=1.896
            B(u,y,.016,w+.118,h+.132,.141,0x583c2b)
            P(u,y,.103,w-.098,h-.128,glass)
            B(u,y-.975,.057,w+.246,.112,.307,wainscot)
            if(near){
               B(u,y+.076,.126,w-.022,.059,.067,0x583825)
               B(u,y+1.027,.006,w+.204,.154,.232,0xb9907c)
               if((j*5+i)%9===0){
                  B(u,y-.744,.291,.874,.451,.531,0xb3a695)
                  for(let t=0;t<5;t++)B(u,y-.883+t*.071,.568,.705,.041,.029,slate)
               }
            }
         }
      })
   }
   jobs.push(roofLine,returnWall,shop)
   if(near)jobs.push(inside,astronaut,gallery,lounge)
   phases(k,...jobs)
}
function space(u,v){
   if(v>.561||v< -25.754||u< -4.461||u>3.767)return false
   if(v> -1.287)return abs(u-entry)<.585
   if(v> -3.392&&u>2.897)return false
   if((u+1.194)**2+(v+2.534)**2<1.059)return false
   for(let z of pillars)for(let s of pair)if((u+.089-s*1.337)**2+(v-z)**2<.173)return false
   for(let [x,z] of display){
      if(abs(v-z)<1.874&&abs(u-x)<.638)return false
      if(abs(u-x)<1.416&&abs(v-z)<.994)return false
   }
   if(v< -19.233&&(u< -1.036||u>1.817))return false
   return true
}
register({name:'sohoOmega',bin:'1007586',x:X0,z:Z0,a:PI,w:width,d:depth,h:height,num:90,whole:true,
   entry,door:1.816,label:['Omega','90 Prince Street'],walk:()=>undefined,valid:()=>undefined,
   threshold:space,build})
}

// 92 Prince at Mercer. Match the retail and workroom levels around a
// single stair opening. The front gallery has a double-height void.
{
const X0=87.55,Z0=-305.96,width=9.655,depth=29.932,height=7.925
const base=.054,upper=3.567,first=11.211,tread=.337,count=21,end=first+tread*count,rise=(upper-base)/count
const landing=-3.351,wall=-2.164
const hem=u=>-8.021+.683*cos((u+1.854)*.782)-.114*u
const ox=0x463832,rose=0x9a3229,black=0x1c1719,ivory=0xe2d0be,wine=0x6c1921,beige=0x9b7455
const shoes=[-5.574,-9.132,-12.734]
const lowerTag=['Ferrari Style','92 Prince Street'],upperTag=['Ferrari Style Atelier','92 Prince Street']
const hue=[0xa31113,0x261b17,0xe7d9c1,0x511915,0x151517,0xae7154,0xd6150d]
function level(u,v,eye){
   if(u< -4.845||u>4.846||v< -29.933||v>.621)return
   const dist=-v
   const up=eye>upper+.014
   const pass=(valid=true,feet=up?upper:base,label=up?upperTag:lowerTag)=>({valid,feet,label})
   if(u< -4.069||u>4.136||dist>23.454)return pass(false)
   if(u< -1.865&&dist>=first&&dist<end){
      const i=min(count,1+floor((dist-first)/tread))
      const open=abs(u-landing)<.691
      return pass(open,base+rise*i,i<count*.5?lowerTag:upperTag)
   }
   if(up){
      if(v>hem(u)-.439||dist>22.738)return pass(false)
      if(u< -1.889&&dist<end)return pass(false)
      if(u< -1.886&&dist<end+.337&&u> -2.614)return pass(false)
      if(u< -3.714||u>3.783)return pass(false)
      // The opening in the leather drapery faces the back gallery.
      if(dist<14.553){
         if(dist>13.769&&(u<-.394||u>1.286))return pass(false)
         if(dist<13.814&&(u<-.659||u>2.823||dist<9.338))return pass(false)
         if((u-1.055)**2+(v+11.348)**2<1.251)return pass(false)
         if(dist<10.859&&u>1.548||dist<12.87&&u>2.008||dist<12.588&&u<-.228)return pass(false)
      }
      if((u-1.817)**2+(v+16.361)**2<1.576)return pass(false)
      if(dist>18.537&&u>1.817)return pass(false)
      if(dist>20.33&&u<-1.227)return pass(false)
      if(dist>15.423&&dist<18.672&&u>3.064||dist>15.053&&dist<18.534&&u<-.633&&u> -1.893)return pass(false)
      return pass()
   }
   if(dist<3.067)return pass(abs(u)<.842)
   if(u< -1.867&&dist>=first)return pass(false)
   if(dist>20.159&&u<.238||dist>22.413||u>3.921)return pass(false)
   if(u< -3.758&&dist<10.852)return pass(false)
   if(dist<6.97)for(let [x,z] of [[-1.328,-6.261],[-.454,-5.498],[2.894,-2.962]]){
      if((u-x)**2+(v-z)**2<.526)return pass(false)
   }
   for(let z of shoes)if(abs(v-z)<1.467&&abs(u-3.418)<.721)return pass(false)
   if(abs(u-.105)<.883&&abs(v+10.032)<1.785)return pass(false)
   if(dist>11.841&&dist<18.997&&u< -1.151)return pass(false)
   if(abs(u-.287)<1.946&&abs(v+16.771)<1.741)return pass(false)
   if(u>3.334&&dist>15.162&&dist<19.378)return pass(false)
   return pass()
}
function textile(k){
   if(k.shared.ferrariCloth)return k.shared.ferrariCloth
   const T=k.T,rand=k.rng(202611),tiles={}
   const page=k.tex(1024,512,c=>{
      function tile(key,x,y,w,h,bg,draw){
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         tiles[key]=[(x+1.5)/1024,1-(y+1.5)/512,(x+w-1.5)/1024,1-(y+h-1.5)/512]
         if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
         draw(w,h);c.restore()
      }
      const brand=(w,h)=>{
         c.textAlign='center';c.textBaseline='middle'
         c.font='bold 97px Georgia'
         for(let [dx,dy,col] of [[4,4,'#3d302f'],[1,1,'#ffecdc'],[-1,-1,'#624a42']]){
            c.fillStyle=col;c.fillText('Ferrari',w*.498+dx,h*.54+dy,377)
            c.fillRect(121+dx,27+dy,241,6)
         }
      }
      tile('brand',0,0,512,128,null,brand)
      tile('bright',0,128,512,128,null,(w,h)=>{
         c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff3d4';c.font='bold 94px Georgia'
         c.fillText('Ferrari',w*.5,69,377);c.fillRect(123,28,242,6)
      })
      tile('stainless',0,256,512,256,'#978d7e',(w,h)=>{
         const grad=c.createLinearGradient(0,0,w,h*.4)
         for(let [j,col] of [[0,'#685647'],[.183,'#9d8c7f'],[.481,'#6d5e51'],[.771,'#b5a68f'],[1,'#705e56']])grad.addColorStop(j,col)
         c.fillStyle=grad;c.fillRect(0,0,w,h)
         for(let i=0;i<3173;i++){
            c.fillStyle=i%3?'#2c0a0312':'#ffead020';c.fillRect(w*rand(),h*rand(),1+rand()*.286,h*(rand()-.5))
         }
      })
      tile('flute',512,0,256,256,'#dfc6a1',(w,h)=>{
         for(let i=0;i<16;i++){
            const u=i*16,g=c.createLinearGradient(u,0,u+16,0)
            for(let [t,v] of [[0,'#ad825a'],[.21,'#f2e1cb'],[.598,'#ffe9c6'],[1,'#996640']])g.addColorStop(t,v)
            c.fillStyle=g;c.fillRect(u,0,16,h)
         }
      })
      tile('rug',768,0,256,256,'#b51811',(w,h)=>{
         for(let i=0;i<2787;i++){
            c.fillStyle=i%3?'#99141733':'#ff8b492e'
            c.fillRect(w*rand(),h*rand(),2+12*rand(),3+9*rand())
         }
      })
      for(let j=0;j<2;j++)tile(j?'hide':'wool',512+256*j,256,256,256,j?'#957056':'#571016',(w,h)=>{
         let g=c.createLinearGradient(0,0,w,0)
         let ramp=j?['#4e311e','#946744','#c68756','#825639','#402721']:['#2a080c','#690c0f','#962528','#641514','#30080c']
         for(let i=0;i<5;i++)g.addColorStop(i*.25,ramp[i])
         c.fillStyle=g;c.fillRect(0,0,w,h)
         for(let i=0;i<623;i++){
            c.fillStyle=i%2?'#0c020616':'#ffcfb914'
            c.fillRect(w*rand(),h*(2*rand()-1),1,h)
         }
         c.fillStyle='#170d0f61';c.fillRect(0,137,w,1.13)
         c.fillStyle='#ffd2864c';c.fillRect(0,138,w,1.09)
      })
   })
   const matte=new T.MeshStandardMaterial({map:page,side:T.DoubleSide,roughness:.674,emissiveMap:page,emissive:0x755245})
   const metal=new T.MeshStandardMaterial({map:page,metalness:.33,roughness:.418,emissiveMap:page,emissive:0x433936})
   const scarlet=new T.MeshStandardMaterial({color:0xd21511,metalness:.18,roughness:.221,emissive:0x490504})
   const lacquer=new T.MeshMatcapMaterial({matcap:salonMetal(k).gold.matcap,color:0xf22418,toneMapped:false})
   const gloss=new T.MeshStandardMaterial({color:0xdccebb,metalness:.664,roughness:.259,emissive:0x5e4940})
   const label=new T.MeshBasicMaterial({map:page,alphaTest:.238,toneMapped:false})
   return k.shared.ferrariCloth={tiles,metal,matte,scarlet,lacquer,gloss,label}
}
function build(k,q,lod){
   const {T,group:G,box:B,plane:P,rod:R}=k,near=!lod,eco=k.eco
   const Q=tools(k),{plane,m,v,e,frame,oval,actor,turned}=Q
   const shell=0x827366,trim=0xa99986,seam=0x4d4137
   const glaze=k.finish(near?'shopglass':'glass')
   const mercer=body=>G(4.807,0,-14.956,H,body)
   let A,S,M,F,g
   const decal=(key,x,y,z,w,h,az=0,rx=0,material=A.matte)=>plane(material,x,y,z,w,h,az,rx,0,A.tiles[key])
   const shade=(x,y,z,w,d)=>plane(M.shade,x,y,z,w,d,0,-H)
   B(0,height-.283,-14.973,width-.134,.519,depth-.177,shell)
   B(-4.682,3.673,-14.997,.247,7.701,depth-.11,k.finish('buffbrick'))
   B(.017,3.715,-29.795,width-.062,7.597,.252,shell)
   B(.021,3.702,-26.57,width-.277,7.541,6.462,seam)
   if(lod===2){
      B(.017,3.441,-14.833,9.479,7.184,29.569,glaze)
      for(let h of [.353,3.375,7.163]){
         B(0,h,.014,width,.624,.143,shell)
         mercer(()=>B(0,h,.011,depth,.623,.139,shell))
      }
      return
   }
   const roof=window.CityLandmarkRoofs?.(k,lod,true)
   const data=[[-4.795,-.094],[4.792,-.094],[4.793,-29.841],[-4.796,-29.841]]
   if(roof?.plate(data,height+.027,1088113,{type:3,year:2001}))roof.finish()
   else B(0,height+.023,-14.952,width-.106,.081,depth-.162,seam)
   function materials(){
      A=textile(k)
      if(near){S=springGraphics(k);M=glazing(k);F=salonMetal(k);g=springKit(k,S)}
   }
   function strip(x,y,z,w,h,d,subtle=false){
      B(x,y,z,w,h,d,shell)
      if(near&&!subtle)decal('stainless',x,y,z+d*.5+.009,w-.012,h-.016,0,0,A.metal)
   }
   function corner(x,y,z,s){
      // Rounded upper light at each milled window reveal.
      const r=.231,curve=new T.Shape()
      curve.moveTo(0,0);curve.lineTo(s*r,0);curve.quadraticCurveTo(.027*s,-.021,0,-r);curve.closePath()
      const face=new T.ExtrudeGeometry(curve,{depth:.147,bevelEnabled:false,curveSegments:5})
      face.translate(x,y,z-.081)
      k.add(face,trim)
      let U=x,V=y-r
      for(let i=1;i<=6;i++){
         const a=i*PI/12,a0=x+s*r*(1-cos(a)),a1=y-r*(1-sin(a))
         R(U,V,z+.084,a0,a1,z+.084,.026,trim,6)
         U=a0;V=a1
      }
   }
   function mast(x,z,a){
      G(x,5.472,z,a,()=>{
         R(0,-.922,0,0,1.402,0,.019,seam,7)
         R(0,1.362,-.04,0,1.362,.753,.017,trim,6)
         for(let j=0;j<9;j++){
            const x=.077*sin(j*.551),v=.049+j*.076,y=.297-j*.012
            B(x,y,v,.035,2.073,.084,A.scarlet,-.471*cos(j*.551))
         }
      })
   }
   function storefront(){
      strip(0,7.551,.043,width+.116,.717,.331)
      B(0,7.194,.117,width+.173,.066,.361,trim)
      B(0,7.965,.071,width+.212,.129,.478,seam)
      strip(0,6.787,-.073,9.138,.793,.182)
      decal('brand',0,6.799,.059,3.652,.712,0,0,A.label)
      for(let s of pair){
         strip(4.487*s,3.478,.018,.672,7.368,.346)
         B(4.228*s,3.679,.221,.051,6.972,.056,trim)
      }
      for(let x of [-2.622,2.622])B(x,3.262,-.032,.068,6.372,.162,trim)
      for(let [x,w] of [[-3.389,1.489],[0,5.149],[3.389,1.487]]){
         if(near)for(let s of pair)corner(x+s*w*.5,6.392,.047,-s)
         if(x!==0||!near){
            P(x,3.233,-.061,w,6.248,glaze)
            B(x,3.507,-.139,w,.564,.079,0x5f5c52)
            B(x,.136,-.031,w,.251,.103,seam)
         }
      }
      if(!near)return
      P(0,5.024,-.052,5.169,2.694,glaze)
      B(0,3.501,-.1,5.221,.559,.176,0x4c493f)
      decal('bright',0,3.514,.033,1.587,.353,0,0,A.label)
      // The curved glass entry wings sweep into the recessed doors.
      for(let s of pair){
         let X=2.619*s,Z=-.044
         for(let i=1;i<=12;i++){
            const a=i*PI/24,u=s*(1.162+1.457*(1-sin(a))),v=-.044-1.812*(1-cos(a))
            const x=(u+X)*.5,z=(v+Z)*.5,az=atan2(Z-v,u-X),d=hypot(X-u,Z-v)
            plane(M.pane,x,1.644,z,d+.002,3.177,az)
            for(let y of [.129,3.221])B(x,y,z,d+.013,.079,.092,seam,az)
            if(i%4===0)B(u,1.61,v,.022,3.047,.024,S.steel)
            X=u;Z=v
         }
      }
      B(0,3.223,-1.005,5.347,.126,2.046,F.chrome)
      B(0,3.146,-1.07,2.216,.057,1.767,S.light)
      g.door(0,base,2.169,3.071,-1.829,S.steel,true,S.steel)
      B(0,.071,-1.078,2.193,.022,1.827,seam)
      mast(4.603,.171,.213)
   }
   function west(){
      mercer(()=>{
         strip(.017,7.562,.037,29.994,.714,.319)
         B(.051,7.193,.113,30.041,.069,.353,trim)
         B(.043,7.963,.064,30.115,.118,.451,seam)
         strip(0,6.788,-.07,29.711,.791,.176)
         decal('brand',-.021,6.813,.063,3.647,.714,0,0,A.label)
         for(let x of [-14.617,-5.027,4.702,14.395]){
            const w=x>10?1.117:.634
            strip(x,3.589,.016,w,7.392,.341)
            if(near)for(let s of pair)B(x+s*(w*.5-.067),3.631,.212,.051,7.004,.065,trim)
         }
         for(let i=0;i<3;i++){
            const x=-9.853+i*9.704,w=9.061
            strip(x,.231,.001,w,.582,.231)
            B(x,3.461,-.184,w,.595,.129,0x636559)
            for(let j=0;j<6;j++){
               const pitch=w/6,u=x+(j-2.5)*pitch
               P(u,3.463,-.069,pitch-.017,5.873,glaze)
               B(u+pitch*.5,3.458,-.026,.069,5.887,.145,trim)
               if(near){
                  B(u+pitch*.5,3.449,.061,.027,5.843,.037,S.steel)
                  for(let s of pair)corner(u+s*(pitch*.5-.019),6.387,.021,-s)
               }
            }
         }
         if(near){
            B(14.415,1.496,.203,.901,2.869,.049,seam)
            B(14.421,1.512,.243,.814,2.773,.053,shell)
            R(14.629,1.239,.274,14.629,1.391,.274,.022,S.steel,6)
            mast(14.111,.229,.081)
         }
      })
   }
   function plates(){
      const z0=.023,z1=-29.803
      B(-.023,base-.104,(z0+z1)*.5,9.433,.19,z0-z1,S.pearl)
      B(.016,base-.033,-11.733,9.227,.062,23.539,S.cream)
      B(.016,6.789,-11.752,9.313,.247,23.524,S.plaster)
      B(-4.487,3.384,-11.702,.176,6.654,23.392,S.cream)
      for(let i=0;i<12;i++){
         const z=-.977-i*1.941
         decal('flute',-4.381,3.341,z,1.937,6.602,H)
      }
      // One contiguous mezzanine follows the rolled parapet, then
      // steps around three sides of the stair. It has no hidden slab.
      const V=(x,v)=>new T.Vector2(x,-v),points=[]
      const x0=-4.418,x1=4.541,N=near?38:16
      let U=x0,Z=hem(x0)
      for(let i=0;i<=N;i++){
         const u=x0+(x1-x0)*i/N,z=hem(u)
         points.push(V(u,z))
         if(i){
            const x=(U+u)*.5,v=(Z+z)*.5,w=hypot(U-u,Z-z),a=atan2(Z-z,u-U)
            B(x,3.281,v,w+.014,.623,.133,A.gloss,a)
            B(x,3.586,v,w+.012,.053,.143,seam,a)
            B(x,4.534,v,w+.01,.039,.058,A.gloss,a)
            if(near)plane(M.pane,x,4.071,v,w,.953,a)
         }
         U=u;Z=z
      }
      points.push(V(x1,-23.46),V(x0,-23.46),V(x0,-end),V(wall,-end),V(wall,-first+.053),V(x0,-first+.053))
      const face=new T.Shape(points)
      const surface=new T.ExtrudeGeometry(face,{bevelEnabled:false,depth:.461})
      surface.rotateX(-H).translate(0,upper-.472,0);k.add(surface,A.gloss)
      const cap=new T.ShapeGeometry(face)
      cap.rotateX(-H).translate(0,upper,0);k.add(cap,S.cream)
      B(.029,3.686,-23.354,9.292,7.313,.187,S.pearl)
      if(!near)return
      // Red carpets mark the sales area at the back, one on each floor.
      decal('rug',1.224,base+.009,-18.525,6.707,9.069,0,-H)
      decal('rug',1.175,upper+.014,-18.922,6.536,8.046,0,-H)
      B(-2.011,1.544,-22.018,4.496,3.051,2.503,S.plaster)
      B(-.962,1.518,-20.276,2.173,3.097,.151,S.pearl,-.297)
      B(1.294,1.497,-23.129,1.662,2.927,.227,A.gloss)
      B(1.292,1.429,-22.986,.018,2.806,.045,seam)
      B(2.531,1.721,-23.174,.129,.249,.119,F.chrome)
      B(-3.202,4.988,-21.853,2.365,2.887,2.951,S.plaster)
      for(let j=0;j<3;j++){
         B(-3.185,4.383+j*.447,-20.117,2.037,.044,.365,A.gloss)
         for(let i=0;i<4;i++)bag(-3.931+.47*i,4.411+j*.447,-20.115,i+j)
      }
   }
   function staircase(){
      for(let i=0;i<count;i++){
         const z=-first-(i+.5)*tread,h=base+(i+1)*rise
         B(landing,h-rise*.631,z,2.127,rise*1.238,tread+.009,A.gloss)
         B(landing,h-.018,z-.012,2.129,.036,tread-.021,S.steel)
         B(landing,h-.021,z+.137,2.14,.043,.049,F.chrome)
         if(near){
            for(let t=0;t<(eco?1:3);t++)B(landing,h+.003,z+.069-t*.022,2.049,.006,eco?.022:.009,0x806b58)
            B(landing,h-.094,z+.178,2.049,.017,.017,S.light)
         }
      }
      // Laser-cut steel cheeks follow the projected red handrail. The
      // setback just below each grip is the triangular return at the toe.
      for(let s of pair){
         const x=landing+1.148*s
         const p=new T.Shape()
         p.moveTo(first-.116,.121);p.lineTo(first-.116,.281)
         p.quadraticCurveTo(first-.116,.356,first+.103,.461)
         p.lineTo(first+.719,.763);p.quadraticCurveTo(first+.82,.842,first+.699,.864)
         p.lineTo(first-.061,.864);p.quadraticCurveTo(first-.116,.864,first-.116,.954)
         p.lineTo(first-.116,1.246);p.lineTo(end+.004,upper+1.129)
         p.lineTo(end+.091,upper-.459);p.lineTo(first+.426,.137);p.closePath()
         const cut=new T.ExtrudeGeometry(p,{depth:.103,bevelEnabled:false,curveSegments:5})
         cut.rotateY(H).translate(x-.051,0,0);k.add(cut,A.gloss)
         B(x,(base+upper)*.5,-(first+end)*.5,.149,upper-base-.012,end-first-.064,A.gloss)
         const r=x-s*.133
         R(r,1.044,-first-.036,r,upper+.883,-end+.082,.047,A.scarlet,10)
         R(r,1.044,-first+.158,r,1.044,-first-.036,.047,A.scarlet,8)
         R(r,upper+.883,-end+.082,r,upper+.883,-end-.341,.047,A.scarlet,9)
         for(let i=0;i<6;i++){
            const w=(i+.5)/6,y=1.044+(upper-.161)*w,z=-first-(end-first)*w
            R(r,y,z,x,y,z,.022,F.chrome,6)
            B(x-s*.099,y-.221,z,.026,.059,.373,S.light,-.452)
         }
      }
   }
   function lighting(){
      // Long recessed lightboxes curve into the mirror-polished ceiling.
      function glass(x,y,z,w,d,id){
         let shape=Q.mesh[id]
         if(!shape){
            const p=new T.Shape(),u=w*.5,t=d*.5,r=.174
            p.moveTo(-u+r,-t);p.lineTo(u-r,-t)
            p.quadraticCurveTo(u,-t,u,-t+r);p.lineTo(u,t-r)
            p.quadraticCurveTo(u,t,u-r,t);p.lineTo(-u+r,t)
            p.quadraticCurveTo(-u,t,-u,t-r);p.lineTo(-u,-t+r)
            p.quadraticCurveTo(-u,-t,-u+r,-t)
            shape=Q.mesh[id]=new T.ShapeGeometry(p,4)
            shape.rotateX(H)
         }
         k.add(shape,S.light,m.makeTranslation(x,y,z))
         const n=round(w/1.015)
         for(let j=0;j<n;j++){
            const u=x+((j+.5)/n-.5)*w,v=z-.82
            R(u,y+.011,v,u,y-.007,v,.046,smoke,6)
            R(u,y-.006,v,u,y-.012,v,.031,S.light,6)
            if(j%3===1)plane(M.halo,u,y-.057,v,.519,.437,0,H)
         }
      }
      for(let i=0;i<13;i++)glass(.146,6.639,-1.431-i*1.718,i<6?6.926:5.884,1.222,i<6?'entryLight':'upperLight')
      for(let i=0;i<8;i++)glass(1.161,3.058,-10.129-i*1.68,5.377,1.218,'lowerLight')
      for(let i=0;i<6;i++){
         const v=-7.471-i*.572
         for(let u of [-3.337,-2.869]){
            R(u,3.067,v,u,3.104,v,.057,seam,7)
            R(u,3.064,v,u,3.077,v,.034,S.light,7)
         }
      }
   }
   function cloth(key,rings,n,color){
      let geometry=Q.mesh[key]
      if(!geometry){
         const verts=[],idx=[]
         for(let [j,[x,y,z,w,d,slant=0,pleat=0]] of rings.entries())for(let i=0;i<n;i++){
            const a=2*PI*i/n,q=1+pleat*cos(4*a+.26*j)
            verts.push(x+w*sin(a)*q,y+slant*sin(a),z+d*cos(a)*q)
            if(!j)continue
            const b=(j-1)*n+i,c=(j-1)*n+(i+1)%n
            idx.push(b,c,b+n,b+n,c,c+n)
         }
         geometry=Q.mesh[key]=new T.BufferGeometry()
         geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));geometry.setIndex(idx)
         geometry.computeVertexNormals()
      }
      k.add(geometry,color)
   }
   function form(x,y,z,az,skirt=true){
      G(x,y,z,az,()=>{
         const c=A.lacquer,n=eco?9:15
         R(0,.004,0,0,.023,0,.348,A.gloss,16)
         shade(0,.016,0,1.371,1.097)
         for(let s of pair){
            const l=s===1
            G(.093*s,.029,.051*s,s*.134,()=>{
               cloth('shins',[[.013,.031,.024,.044,.054],[.014,.141,.003,.036,.05],[.008,.306,-.006,.058,.069],[.009,.451,0,.05,.052],[.011,.505,.019,.051,.054],[.006,.619,.008,.067,.079],[0,.803,0,.091,.096],[0,.913,.004,.078,.08]],n,c)
               oval(.021,.063,.083,.051,.046,.126,c)
            })
            G(.173*s,1.383,0,.064*s,()=>{
               const X=t=>t*s
               cloth('sleeve'+s,[[X(.068),-.586,l?.098:.028,.026,.032],[X(.082),-.441,l?.041:.047,.039,.043],
                 [X(.09),-.323,-.004,.042,.039],[X(.063),-.211,.003,.049,.054],[X(.026),-.076,.016,.053,.055],[.003,.009,.008,.054,.061],[.002,.046,.014,.019,.022]],n,c)
               oval(.071*s,-.621,l?.098:.028,.025,.063,.041,c)
            })
         }
         const cut=skirt?[[.024,.114,.022,.184,.118,.053,.121],[.035,.322,.041,.178,.117,.048,.11],
            [.021,.561,.053,.173,.114,-.062,.086],[.005,.811,.006,.192,.151,-.051,.079]]:[[0,.79,0,.186,.139,.064,.053]]
         cloth(skirt?'wrap':'body',[...cut,[0,.923,-.013,.199,.153,.011,.044],[0,1.018,.002,.163,.126,.013,.031],
            [.016,1.131,0,.138,.094,.029,.066],[.018,1.243,.013,.167,.128,.016,.087],[.011,1.341,.018,.18,.136,-.012,.071],
            [.005,1.391,0,.199,.096,.01,.032],[0,1.431,0,.157,.077,-.011],[0,1.452,0,.07,.063]],n,c)
         R(0,1.424,0,.006,1.547,.009,.052,c,9)
         cloth('head',[[0,1.497,.027,.041,.057],[0,1.524,.036,.062,.08],[.005,1.581,.031,.083,.108],[.009,1.655,.026,.091,.109],[.011,1.706,.024,.076,.091],
            [.009,1.737,.021,.046,.061],[.008,1.749,.026,.004,.008]],n,c)
      })
   }
   function jacket(x,y,z,a,id){
      G(x,y,z,a,()=>{
         const c=hue[(2+id)%hue.length],short=id%3===1
         R(0,1.839,.02,0,1.994,.01,.011,F.chrome,6)
         for(let s of pair){
            R(0,1.883,.022,s*.233,1.776,0,.017,ivory,6)
            G(.228*s,1.773,.001,.123*s,()=>{
               cloth('wrist'+s,[[.124*s,-.692,-.014,.063,.067,-.008,.076],[.116*s,-.633,-.014,.082,.071,.011,.091],[.082*s,-.353,.013,.078,.074,.009,.12],
                  [.029*s,-.216,.046,.091,.087,-.023,.094],[.006*s,-.041,.003,.076,.071,.01,.053],[-.006*s,.019,-.006,.02,.042]],8,c)
            })
         }
         cloth(short?'sport':'trench',[[0,short?1.135:.722,-.009,.264,.106,.017,.076],[.01,short?1.203:.788,0,.258,.107,-.011,.044],
            [.021,1.358,0,.231,.11,.026,.077],[.018,1.595,-.014,.242,.109,.014,.076],[0,1.747,0,.26,.116,0,.081],
            [-.011,1.832,.006,.101,.069],[.01,1.862,.01,.082,.034]],11,c)
         for(let s of pair){
            B(.071*s,1.686,.102,.067,.279,.022,c,0,.247,-.424*s)
            B(.172*s,1.296,.073,.094,.024,.023,ox,0,.089,.294*s)
         }
         for(let i=0;i<4;i++)oval(.018,1.224+i*.112,.119,.011,.011,.011,F.chrome)
      })
   }
   function bag(x,y,z,i){
      G(x,y,z,.133*sin(1.747*i),()=>{
         const c=hue[(i*2+1)%hue.length],t=i%5===0?A.lacquer:c
         cloth('leather',[[0,.002,0,.138,.071],[0,.027,.011,.168,.077],[0,.157,.003,.146,.067],[0,.201,.003,.113,.056],[0,.206,.007,.007,.012]],eco?7:11,t)
         for(let s of pair){
            R(.099*s,.179,0,.073*s,.276,.003,.011,t,5)
            B(.107*s,.167,.041,.026,.042,.024,S.gold,0,0,-s*.186)
         }
         R(-.077,.274,.004,.077,.274,.004,.012,t,5)
         B(.003,.125,.078,.056,.039,.014,S.gold)
      })
   }
   function sneaker(x,y,z,i){
      G(x,y,z,i*.217-.371,()=>{
         const c=hue[(i+2)%hue.length]
         oval(.014,.034,0,.18,.036,.067,S.cream)
         oval(-.012,.071,.003,.162,.055,.064,c)
         oval(-.069,.117,.001,.072,.052,.071,c)
         oval(-.068,.158,.011,.05,.02,.059,black)
         for(let j=0;j<3;j++)R(j*.018,.129-j*.007,.052,j*.018,.129-j*.007,-.052,.005,F.chrome,4)
      })
   }
   function curtain(x,z,y,a,n,tan=false){
      G(x,y,z,a,()=>{
         const h=y>1?2.937:2.885
         const w=n*.296
         R(-w*.503,h+.022,.011,w*.506,h+.022,.011,.032,F.chrome,6)
         // Four facets per fold keep the silhouette readable in profile.
         for(let i=0;i<n;i++){
            const u=(i+.5)*.296-w*.5
            const d=.125+.018*cos(i*2.789),r=tan?A.tiles.hide:A.tiles.wool
            let [x0,y0,x1,y1]=r
            let X=u-.148,V=0
            for(let j=1;j<=4;j++){
               const x=u-.148+.074*j,v=d*(1-cos(j*H))*.5
               const a=atan2(V-v,x-X)
               plane(A.matte,(X+x)*.5,h*.5+.026,(V+v)*.5,hypot(V-v,x-X)+.003,h-.041,a,0,0,[x0+(j-1)*(x1-x0)*.25,y0,x0+j*(x1-x0)*.25,y1])
               X=x;V=v
            }
            R(u,h-.011,.047,u,h+.079,.012,.014,F.chrome,4)
         }
      })
   }
   function mobile(x,z,y,i){
      G(x,y,z,i===2?-H:H,()=>{
         for(let s of pair)for(let t of pair){
            const u=s*.928,v=t*.277
            R(u,.059,v-.032,u,.059,v+.032,.055,smoke,7)
            R(u,.069,v,u,2.174,v,.017,F.chrome,6)
         }
         B(0,.168,0,2.087,.149,.753,A.gloss)
         for(let j=0;j<4;j++){
            const y=.556+j*.476
            B(0,y,0,2.033,.042,.729,M.pane)
            for(let s of pair)B(0,y,.355*s,2.057,.023,.016,F.chrome)
            for(let c=0;c<3;c++){
               const u=(c-1)*.558,n=c+3*j+i
               if(n%2)sneaker(u,y+.036,.037,n)
               else bag(u,y+.034,.046,n)
            }
         }
         B(0,2.143,0,2.094,.052,.731,A.gloss)
         B(0,2.084,0,1.918,.046,.684,S.light)
         shade(0,.023,0,3.126,1.877)
      })
   }
   function blossom(x,y,z,seed){
      const r=k.rng(seed)
      turned('budVase',[[.099,.005],[.104,.033],[.119,.373],[.097,.421],[.098,.49]],x,y,z,A.gloss,11)
      for(let i=0;i<(eco?14:27);i++){
         const a=i*2.399,d=.16+r()*.418,u=x+cos(a)*d,v=z+sin(a)*d,t=y+.605+r()*.987
         R(x,y+.194,z,u,t,v,.008,0x514532,4)
         for(let j=0;j<(eco?2:4);j++){
            const f=r()*.449+.481,U=u*f+x*(1-f),Z=v*f+z*(1-f),Y=(t-y)*f+y
            R(U,Y,Z,U+.072*cos(a),Y+.065,Z+.072*sin(a),.006,0x796542,4)
            oval(U+.072*cos(a),Y+.076,Z+.071*sin(a),.029,.032,.026,j===0?0xe4bfa2:0xf6e9d7)
         }
      }
   }
   function flowerCart(){
      G(.105,base,-10.032,H,()=>{
         for(let s of pair)for(let t of pair){
            const x=1.24*s,z=.416*t
            R(x,.066,z-.031,x,.066,z+.031,.062,smoke,7)
            R(x,.067,z,x,1.059,z,.02,F.chrome,6)
         }
         B(0,.168,0,2.625,.118,.939,F.chrome)
         B(.007,.819,0,2.654,.36,.961,M.pane)
         for(let y of [.651,.923,1.103]){
            B(.326,y,0,1.853,.053,.853,A.gloss)
            for(let n=0;n<4;n++){
               const u=(n-1.5)*.414+.346
               B(u,y+.077,0,.392,.107,.719,n%2?S.cream:beige)
            }
         }
         B(-.504,.959,.009,1.514,.062,.895,F.chrome)
         R(-1.371,.971,-.418,-1.371,.971,.418,.034,A.scarlet,7)
         for(let s of pair)oval(-1.369,.973,.427*s,.068,.069,.064,A.scarlet)
         blossom(-.894,.996,.016,13174)
         shade(0,.016,0,3.947,2.314)
      })
   }
   function mechanics(){
      // Small-scale interpretive displays of racing components.
      G(4.181,base,-17.169,-H,()=>{
         B(.003,.479,.019,3.428,.891,.719,A.gloss)
         B(0,.912,.009,3.454,.065,.791,F.chrome)
         B(0,1.405,.004,3.399,.903,.737,M.pane)
         for(let s of pair)for(let t of pair)B(1.702*s,1.351,.356*t,.017,.863,.017,S.steel)
         B(0,1.782,0,3.423,.057,.731,F.chrome)
         B(0,1.735,0,3.317,.023,.668,S.light)
         G(-1.025,1.312,.031,-.252,()=>{
            R(0,0,-.039,0,0,.047,.226,0x292728,26)
            R(0,0,.03,0,0,.06,.197,F.chrome,21)
            R(0,0,.056,0,0,.082,.126,smoke,18)
            R(0,0,.075,0,0,.096,.067,A.gloss,12)
            for(let j=0;j<18;j++){
               const a=PI*j/9
               R(.169*cos(a),.169*sin(a),.053,.169*cos(a),.169*sin(a),.069,.011,black,5)
               if(j%3===0)R(.091*cos(a),.091*sin(a),.078,.091*cos(a),.091*sin(a),.097,.012,S.gold,6)
            }
            B(-.191,.017,.052,.107,.218,.128,A.scarlet,0,0,.232)
            R(0,-.349,-.03,0,-.07,-.03,.023,smoke,6)
         })
         R(-.506,1.229,.004,.499,1.229,.004,.066,F.chrome,8)
         for(let i=0;i<6;i++){
            const u=-.412+.161*i,h=1.231+.054*sin(i*2.811)
            R(u-.036,h,0,u+.036,h,0,.117,ox,9)
            R(u,.932,0,u,1.217,0,.018,smoke,4)
         }
         for(let i=0;i<3;i++){
            const x=.837+.277*i
            R(x,.961,0,x,1.296,0,.022,F.chrome,6)
            R(x,1.244,0,x,1.433,0,.083,A.gloss,9)
            for(let t=0;t<3;t++)R(x,1.29+t*.039,0,x,1.297+t*.039,0,.087,smoke,7)
         }
         for(let x of [-1.053,.017,1.097]){
            B(x,1.011,.276,.226,.114,.016,S.cream,0,-.293)
            for(let t=0;t<3;t++)B(x,1.04-t*.019,.291,.168-.014*t,.006,.011,seam,0,-.293)
         }
      })
   }
   function leatherSeat(){
      G(.287,base,-16.771,.209,()=>{
         for(let i=0;i<10;i++){
            const a=-2.435+i*.365,x=1.052*sin(a),z=1.048*cos(a)
            G(x,0,z,a,()=>{
               cloth('section',[[0,.058,0,.168,.328],[0,.119,.024,.219,.398,0,-.033],[0,.306,.022,.228,.406],
                  [0,.414,.02,.217,.378],[0,.461,.041,.132,.227],[0,.492,.017,.001,.009]],11,0x58331f)
               if(i<3)oval(0,.536,.327,.221,.302,.137,0x4e2a17)
               shade(0,.037,0,.846,1.291)
            })
         }
         R(-.418,.053,-.21,-.281,.538,-.199,.179,A.lacquer,14)
         R(-.283,.513,-.209,-.286,.535,-.206,.197,F.chrome,15)
      })
   }
   function lowerFloor(){
      form(-1.328,base,-6.261,-.314,false)
      form(-.454,base,-5.498,-.184,true)
      form(2.894,base,-2.962,.119,false)
      for(let z of [-3.381,-7.657]){
         G(-4.337,base,z,H,()=>{
            for(let i=0;i<3;i++){
               let y=.578+i*.519
               B(0,y,.168,3.376,.044,.397,F.chrome)
               B(.003,y-.028,.299,3.074,.033,.031,S.light)
               for(let j=0;j<5;j++)bag((j-2)*.603,y+.027,.171,i*7+j)
            }
         })
      }
      curtain(-2.094,-15.569,base,H,26)
      for(let j=0;j<3;j++){
         const z=-12.926-j*2.49
         G(-1.77,base,z,H,()=>{
            for(let s of pair)R(s*1.122,0,.019,s*1.122,2.077,.019,.023,F.chrome,7)
            B(0,2.023,.019,2.321,.061,.052,F.chrome)
            for(let n=0;n<3;n++)jacket((n-1)*.689,0,.044,.122*cos(n+j),j+n*2)
         })
      }
      actor(-2.817,-4.927,-1.519,'browse',0,base)
      actor(1.875,-8.266,1.173,'browse',0,base)
      actor(-.381,-13.172,-1.034,'clerk',0,base)
      actor(2.722,-17.844,1.131,'browse',0,base)
      actor(1.389,-21.563,.179,'clerk',0,base)
   }
   function atelier(){
      // The sample table is behind the parted leather curtains.
      curtain(-1.253,-11.374,upper,H,18,true)
      curtain(3.454,-11.589,upper,-H,17,true)
      curtain(-.952,-14.083,upper,0,4,true)
      curtain(2.467,-14.059,upper,0,7,true)
      curtain(1.065,-9.234,upper,PI,16,true)
      for(let [u,w] of [[-.954,1.134],[2.464,2.038]]){
         B(u,5.005,-14.219,w,2.951,.128,0x44271e)
         curtain(u,-14.299,upper,PI,round(w/.296),true)
      }
      for(let [u,a] of [[-.888,H],[3.234,-H]]){
         G(u,upper,-11.617,a,()=>{
            R(-1.131,.005,.031,-1.131,2.117,.031,.024,F.chrome,6)
            R(1.152,.005,.031,1.152,2.117,.031,.024,F.chrome,6)
            R(-1.18,2.037,.031,1.183,2.037,.031,.023,F.chrome,7)
            jacket(-.516,0,.069,-.016,0)
            jacket(.58,0,.068,.111,5)
         })
      }
      G(1.055,upper,-11.348,.136,()=>{
         turned('sampleTable',[[.293,.01],[.282,.061],[.221,.344],[.197,.712],[.461,.759]],0,0,0,F.chrome,23)
         R(0,.718,0,0,.868,0,.81,A.gloss,31)
         R(0,.865,0,0,.911,0,.795,S.cream,31)
         bag(-.066,.923,.194,0)
         for(let i=0;i<5;i++)B(.22+i*.048,.925+i*.011,-.223,.214,.026,.276,hue[4-i],.149*i)
         for(let s of pair){
            const x=.917*s
            R(x,.039,0,x,.424,0,.22,beige,15)
            R(x,.416,0,x,.488,0,.234,ivory,15)
            R(x+.175*s,.344,0,x+.207*s,.741,0,.021,F.chrome,6)
            B(x+.229*s,.782,0,.068,.123,.376,ivory)
         }
         shade(0,.018,0,3.254,3.221)
      })
      G(1.452,upper,-10.043,.037,()=>{
         oval(0,.328,0,.936,.241,.423,beige)
         oval(0,.519,.311,.993,.31,.226,0x825234)
         B(1.349,.291,.013,.351,.547,.437,beige)
         blossom(1.373,.593,.019,9907)
      })
   }
   function upperFloor(){
      curtain(-1.817,-16.396,upper,H,13)
      for(let x of [-1.103,1.951]){
         G(x,upper,-16.692,x<0?H:0,()=>{
            if(x>0){
               B(.013,.5,.012,1.266,.912,1.193,F.chrome)
               B(0,.964,0,1.282,.084,1.21,ivory)
               bag(-.279,1.01,.067,1);bag(.284,1.01,.183,4)
               shade(0,.027,0,2.55,2.084)
            }else{
               B(.019,2.026,.018,2.933,.051,.049,F.chrome)
               for(let s of pair)R(s*1.428,.001,.019,s*1.428,2.05,.019,.024,F.chrome,7)
               for(let j=0;j<3;j++)jacket(.814*(j-1),.004,.013,0,2+j)
            }
         })
      }
      mobile(3.88,-16.942,upper,2)
      G(1.686,upper,-21.079,0,()=>{
         B(1.139,.473,.281,1.276,.876,4.012,S.pearl)
         B(1.097,.957,.238,1.344,.119,4.064,F.chrome)
         for(let j=0;j<5;j++)sneaker(1.079,1.021,-1.002+j*.682,4+j)
         B(1.556,1.363,.386,.079,.694,.674,black,0,0,.225)
         B(1.494,1.381,.372,.062,.596,.575,S.steel,0,0,.221)
      })
      // Back-wall storage joins the two returns behind the counter.
      G(.897,upper,-23.212,0,()=>{
         B(0,1.496,.083,5.824,2.965,.104,A.gloss)
         for(let i=0;i<8;i++){
            const u=(i-3.5)*.711
            B(u,1.491,.146,.698,2.839,.091,i%2?seam:ox)
            decal('stainless',u,1.509,.2,.687,2.781,0,0,A.metal)
            B(u+.322,1.043,.223,.014,.386,.032,F.chrome)
         }
         B(.005,1.953,.231,3.012,.742,.076,0x493529)
         decal('bright',0,1.962,.274,2.57,.596,0,0,A.label)
         B(.461,.122,.103,5.348,.183,.28,seam)
      })
      G(-1.221,base,-20.193,-.297,()=>{
         B(.257,1.473,.036,2.043,2.663,.122,A.gloss)
         for(let i=0;i<3;i++){
            const y=.61+i*.641
            B(.243,y,.182,1.847,.028,.34,F.chrome)
            B(.243,y-.032,.273,1.787,.041,.033,S.light)
            for(let j=0;j<4;j++)bag(.217+(j-1.5)*.46,y+.024,.187,7*j+i)
         }
      })
      for(let x of [-.249,3.448]){
         B(x,1.516,-23.149,1.207,2.913,.171,A.gloss)
         decal('stainless',x,1.612,-23.049,1.126,2.734,0,0,A.metal)
      }
      B(3.284,2.154,-23.013,1.013,.344,.046,ox)
      decal('bright',3.266,2.161,-22.979,.919,.241,0,0,A.label)
      actor(3.888,-19.822,-1.367,'clerk',0,upper)
      actor(2.839,-15.717,.749,'browse',0,upper)
      actor(-.783,-20.784,1.629,'browse',0,upper)
   }
   const jobs=[materials,storefront,west]
   if(near)jobs.push(plates,staircase,lighting,lowerFloor,mechanics,leatherSeat,flowerCart,
      function shoesAndHats(){for(let i=0;i<shoes.length;i++)mobile(3.418,shoes[i],base,i)},
      upperFloor,atelier)
   phases(k,...jobs)
}
register({name:'sohoFerrari',bin:'1088113',x:X0,z:Z0,a:PI,w:width,d:depth,h:height,num:92,whole:true,
   entry:0,door:2.169,label:lowerTag,walk:()=>undefined,valid:()=>undefined,level,
   threshold:(u,v)=>level(u,v,1.72)?.valid,build})
}

// Aldo Rossi's 557 Broadway. One site, two street fronts and two levels.
// Positive u heads south on Mercer. Distance from Mercer is -v. Beneath
// the retail floor the stepped house runs from the booth to the stage.
{
const X0=82.714,Z0=-268.05,depth=65.072,height=40.538,grade=.057
const top=6.876,stride=.338,steps=17,rise=.167,landing=top+steps*stride
const rear=grade-steps*rise,first=15.084,pitch=.853
const rows=[17,17,18,18,18,16,16,16,16,16,16,16,16,16,16,14,14,14]
const rowY=j=>rear-(j+1)*rise
const rowD=j=>first+(j+.5)*pitch
const plaza=rowY(rows.length-1),platform=plaza+3*rise,apron=first+rows.length*pitch
const left=4.243,right=6.849,stair=(left+right)*.5
const lobby=['Scholastic','130 Mercer Street'],house=['Scholastic Auditorium','130 Mercer Street']
const shop=['Sephora','557 Broadway'],seats=['Scholastic stage','130 Mercer Street']
const terra=0x9f2a20,darkRed=0x651920,lacquer=0xc73827,velvet=0xa71425
const steel=0x737858,rail=0x484a39,blind=0x81816c,pale=0xe9dcca,carbon=0x161519
const shell=0x4f4942,mortar=0xc5b89d
const pairPitch=4.798,columns=[-7.197,-2.399,2.399,7.197]
const displays=[-3.387,0,3.387],racks=[6.814,12.48,18.146,23.812]
const run=(j,i)=>i===1&&j===0?1.373:1.734
function level(u,v,eye){
   if(u< -7.986||u>8.657||v< -depth-.649||v>.641)return
   const d=-v
   const pass=(valid=true,feet=grade,label=lobby)=>({valid,feet,label})
   if(d>39.123||d>24.803&&eye>.672){
      // Broadway. A pair of entrance doors flank the centre windows.
      const x=.7-u,z=depth-d
      const fits=()=>{
         if(z<2.987)return abs(abs(x)-pairPitch)<.889
         if(abs(x)>6.604||z>30.641)return false
         for(let j=0;j<racks.length;j++)for(let i=0;i<displays.length;i++){
            if(abs(z-racks[j])<run(j,i)+.24&&abs(x-displays[i])<.786)return false
         }
         if(z>28.106&&abs(x)<3.735)return false
         if(z>27.661&&abs(x)>5.267)return false
         return true
      }
      return pass(fits(),grade,shop)
   }
   if(d>=landing){
      if(abs(u)>6.764||d>37.947)return pass(false)
      if(d<first){
         const clear=d>=13.014||abs(u-stair)<.98
         return pass(clear&&!(abs(u)<3.027&&d<13.942),rear,house)
      }
      if(d<apron){
         const i=min(rows.length-1,floor((d-first)/pitch))
         return pass(abs(u)>5.212,rowY(i),house)
      }
      if(d<32.156){
         const clear=d>30.741||(abs(u)>5.157||abs(u)<1.262)
         return pass(clear,plaza,house)
      }
      if(d<33.176){
         const i=min(3,floor((d-32.156)/.34)+1)
         return pass(abs(u)<1.24,plaza+rise*i,seats)
      }
      if(abs(u)>5.326||d<33.439&&abs(u)>1.237)return pass(false)
      if(abs(u-3.516)<.737&&abs(d-34.165)<.636)return pass(false)
      return pass(true,platform,seats)
   }
   if(d<1.428)return pass(abs(u)<.879)
   if(u>7.219||u< -7.129)return pass(false)
   if(d>=top&&u>3.951){
      const i=min(steps,1+floor((d-top)/stride))
      return pass(abs(u-stair)<.966,grade-rise*i,i>4?house:lobby)
   }
   if(d>9.823||d>=7.356&&u> -3.484||d>6.475&&u>3.716&&abs(u-stair)>=.966)return pass(false)
   if(abs(u+5.849)<.933&&abs(d-5.482)<1.927)return pass(false)
   if(abs(u+4.271)<.666&&abs(d-5.339)<.897)return pass(false)
   if(u< -5.868&&(d<3.327||d>7.397))return pass(false)
   return pass()
}
// The signwriter's sheet is shared by all three doors, the reading room,
// house and retail floor. The illustrated skylight is an original design.
function scholasticGraphics(k){
   if(k.shared.scholasticGraphics)return k.shared.scholasticGraphics
   const T=k.T,tiles={},rand=k.rng(130557)
   const atlas=k.tex(1024,1024,c=>{
      const area=(id,x,y,w,h,fill,body)=>{
         tiles[id]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(fill){c.fillStyle=fill;c.fillRect(0,0,w,h)}
         c.textAlign='center';c.textBaseline='middle';body(w,h);c.restore()
      }
      function type(s,x,y,w,n,col='#fff',face='Arial',weight=''){
         c.fillStyle=col;c.font=weight+' '+n+'px '+face;c.fillText(s,x,y,w)
      }
      function spread(s,x,y,w,n,col,face='Times New Roman',weight=''){
         const d=w/s.length
         for(let i=0;i<s.length;i++)type(s[i],x+(i-(s.length-1)*.5)*d,y,d*1.17,n,col,face,weight)
      }
      function disc(x,y,r,color){
         c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
      }
      function grad(x,y,a){
         const g=c.createLinearGradient(0,0,x,y)
         for(let [n,t] of a)g.addColorStop(n,t)
         return g
      }
      const mahogany='#18141c',cream='#fff9ed'
      const brass=grad(0,97,[[0,'#362915'],[.19,'#856a38'],[.37,'#ffeba7'],[.44,'#b19057'],[.52,'#4e381a'],[.75,'#866338'],[1,'#efda96']])
      area('broad',0,0,682,92,null,()=>spread('SCHOLASTIC',341,46,668,86,'#301a1c'))
      area('desk',0,92,682,96,null,()=>spread('SCHOLASTIC',341,48,658,78,mahogany))
      area('mercer',0,188,682,96,null,()=>spread('SCHOLASTIC',341,49,657,79,brass,'Times New Roman','bold'))
      area('number',0,284,682,96,null,()=>spread('130 MERCER',341,48,656,79,brass,'Times New Roman','bold'))
      area('flag',0,380,682,91,'#c91b2b',()=>spread('SCHOLASTIC',341,47,639,72,cream))
      area('sephora',0,471,512,91,'#101010',()=>spread('SEPHORA',256,47,427,71,'white','Arial'))
      area('way',512,471,170,91,'#99162a',()=>{
         type('AUDITORIUM',85,29,151,24,cream,'Arial','bold')
         c.fillStyle=cream;c.fillRect(81,47,7,26);c.beginPath();c.moveTo(71,62);c.lineTo(99,62);c.lineTo(85,80);c.fill()
      })
      area('exit',682,0,152,65,'#9a0910',()=>type('EXIT',76,35,132,48,'white','Arial','bold'))
      area('house',834,0,190,65,'#494f40',()=>type('557',95,33,152,51,cream,'Times New Roman'))
      area('poster',682,65,342,486,'#091d2b',(w,h)=>{
         const g=grad(w,h,[[0,'#b7d0ac'],[.5,'#9b2f36'],[1,'#110f27']])
         c.fillStyle=g;c.fillRect(0,0,w,h)
         disc(282,178,126,'#f5d46b')
         for(let i=0;i<251;i++)disc(w*rand(),h*rand(),rand()*1.4,'#fff2d8a3')
         c.save();c.translate(184,262);c.rotate(-.37)
         for(let s of pair){
            c.save();c.scale(s,1)
            for(let j=0;j<12;j++){
               c.save();c.rotate(-j*.103)
               c.beginPath();c.moveTo(0,0);c.bezierCurveTo(15,-52,75,-44,122,-36)
               c.lineTo(116,28);c.bezierCurveTo(51,37,33,9,0,44);c.closePath()
               c.fillStyle=j%3?'#f5e2c8':'#e1c597';c.fill()
               c.strokeStyle='#713c4277';c.stroke();c.restore()
            }
            c.restore()
         }
         c.restore()
         type('THE ART OF',160,43,287,31,cream,'Times New Roman')
         type('THE STORY',174,93,309,58,cream,'Times New Roman','bold')
         type('TALKS    •    READINGS    •    EVENTS',171,416,294,19,cream)
         c.fillStyle=cream;c.fillRect(31,440,280,2)
         type('SCHOLASTIC    /    130 MERCER',171,462,294,16,cream)
      })
      area('canopy',0,562,604,251,'#f1b746',(w,h)=>{
         const g=grad(0,h,[[0,'#15234f'],[.31,'#5894c0'],[.52,'#fff4c7'],[.86,'#e07125'],[1,'#80353d']])
         c.fillStyle=g;c.fillRect(0,0,w,h)
         disc(417,72,52,'#fff9b3')
         for(let j=0;j<133;j++)disc(w*rand(),h*rand(),.5+2*rand(),'#ffe3aece')
         for(let j=0;j<24;j++){
            const x=j*26-6,y=112+83*rand()
            c.fillStyle=['#562e56','#ffdb84','#ed6191','#db683a','#28475d'][j%5]
            c.fillRect(x,y,31,142)
            for(let f=0;f<9;f++)for(let a=0;a<3;a++){
               c.fillStyle=rand()<.725?'#fff8cf':'#24243c';c.fillRect(x+3+a*8,y+3+f*13,5,8)
            }
         }
         for(let i=0;i<8;i++){
            c.save();c.translate(39+i*76,65+42*cos(i*3.24));c.rotate(.668*sin(i))
            c.fillStyle=['#fe9f0f','#fa536a','#f2fffa','#ee3429'][i%4]
            c.beginPath();c.moveTo(-42,-9);c.lineTo(39,-21);c.lineTo(4,23);c.lineTo(1,8);c.fill()
            c.fillStyle='#442a42';c.beginPath();c.moveTo(-4,5);c.lineTo(39,-21);c.lineTo(4,16);c.fill()
            c.strokeStyle='#fef4c2';c.lineWidth=2;c.stroke();c.restore()
         }
      })
      area('wall',0,813,604,211,'#ede9e4',(w,h)=>{
         for(let j=0;j<12;j++)for(let i=-1;i<13;i++){
            const x=i*49+j%2*24,t=228+rand()*19|0
            c.fillStyle='rgb('+t+','+(t-4)+','+(t-9)+')';c.fillRect(x,j*18,47,16)
         }
         const g=c.createLinearGradient(0,0,0,h)
         g.addColorStop(0,'#291e273e');g.addColorStop(.5,'#ffefe617');g.addColorStop(1,'#55222f38')
         c.fillStyle=g;c.fillRect(0,0,w,h)
      })
      ;['MAKEUP','B E A U T Y','S K I N C A R E','FRAGRANCE','HAIR','STUDIO'].forEach((s,j)=>{
         area('label'+j,606,j*47+562,416,47,'#111114',()=>type(s,207,25,381,35,cream,'Arial','bold'))
      })
      area('swatch',606,844,418,91,'#151216',()=>{
         const hue=['#edd3af','#f8c9b4','#d59a7b','#c98962','#ba7454','#b0755c','#975547','#743628','#e86e6e','#ee2646','#ac1f34','#a22f49','#66252e','#c1616a','#ed856f','#fff6e7']
         for(let i=0;i<16;i++){
            const x=i*25.84+15
            c.fillStyle=hue[i];c.fillRect(x-10,7,21,56)
            c.fillStyle='#ffffff46';c.fillRect(x-7,11,3,41)
            c.fillStyle='#260e343e';c.fillRect(x+7,7,4,56)
            c.fillStyle=cream;c.fillRect(x-8,65,16,2)
            type(String(i+1),x,77,18,11,cream)
         }
      })
      for(let j=0;j<2;j++)area('set'+j,606+j*209,935,209,89,j?'#ece2dc':'#151416',()=>{
         for(let i=0;i<7;i++){
            const x=i*28.8+17,y=25-rand()*12|0,h=59-y,w=15+5*rand()
            const tone=j?['#dfb1a4','#fcf5ed','#b3d1d1','#f4d6d5','#d9a6b2']:['#742b33','#c2594b','#d5a792','#e1c394','#9a653d']
            const g=c.createLinearGradient(x-w*.5,0,x+w*.5,0)
            g.addColorStop(0,'#675a56');g.addColorStop(.18,tone[(i+2*j)%5]);g.addColorStop(.28,cream)
            g.addColorStop(.43,tone[(i+2*j)%5]);g.addColorStop(.89,tone[(i+2*j)%5]);g.addColorStop(1,'#231b23')
            c.fillStyle=g;c.fillRect(x-w*.5,y,w,h+7)
            c.fillStyle=brass;c.fillRect(x-w*.41,y-9,w*.82,9)
            c.fillStyle=cream;c.fillRect(x-7,y+12,14,8)
            c.fillStyle='#251e28';c.fillRect(x-5,y+14,10,1)
            c.fillStyle=j?'#323032':'#d4ccc5';c.fillRect(x-6,69,12,2);c.fillRect(x-4,74,8,2)
         }
      })
   })
   const sign=new T.MeshBasicMaterial({map:atlas,toneMapped:false,alphaTest:.44})
   const paper=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0x958778,alphaTest:.46,roughness:.41})
   const red=new T.MeshStandardMaterial({color:0xab101a,emissive:0x620915,roughness:.831})
   const chalk=new T.MeshStandardMaterial({color:0xdad1b9,emissive:0x625447,roughness:.73})
   const ink=new T.MeshStandardMaterial({color:0x231e26,emissive:0x161318,roughness:.583})
   const sage=new T.MeshStandardMaterial({color:0x73755d,emissive:0x2b2a23,roughness:.42,metalness:.254})
   const glow=new T.MeshStandardMaterial({color:0xf2e9da,emissive:0x756b5d,roughness:.71})
   const clay=new T.MeshStandardMaterial({color:0xb24734,emissive:0x642a1d,roughness:.591})
   return k.shared.scholasticGraphics={tiles,sign,paper,red,chalk,ink,sage,glow,clay}
}
// Two scenes for the stage screen. The skyline illustration takes over
// when the visitor walks up behind the lectern. No per-frame upload.
function storyTime(k){
   if(k.shared.scholasticTalk)return k.shared.scholasticTalk
   const r=k.rng(11575)
   const film=k.tex(512,512,c=>{
      c.textAlign='center';c.textBaseline='middle'
      function page(y,open){
         c.save();c.translate(0,y);c.beginPath();c.rect(0,0,512,256);c.clip()
         const sky=c.createLinearGradient(0,0,0,256)
         sky.addColorStop(0,open?'#142d4d':'#eae2d4')
         sky.addColorStop(.52,open?'#9f5573':'#fffdf5')
         sky.addColorStop(1,open?'#e8974f':'#e0bf9d')
         c.fillStyle=sky;c.fillRect(0,0,512,256)
         if(open){
            c.fillStyle='#f9ecc3'
            for(let j=0;j<79;j++){
               c.beginPath();c.arc(r()*512,r()*146,r()*1.27,0,2*PI);c.fill()
            }
            c.beginPath();c.arc(387,114,32,0,2*PI);c.fill()
         }
         for(let j=0;j<2;j++)for(let i=0;i<26;i++){
            const x=i*23-j*14-5,h=132+(open?0:40)+52*r()+j*42
            const ink=open?j?'#111c2e':'#453657':j?'#742529':'#c36e50'
            c.fillStyle=ink;c.fillRect(x,h,23,123)
            c.fillRect(x-1,h-2,25,4)
            if(i%5===j){
               c.fillRect(x+3,h-24,1.5,28)
               c.fillRect(x+15,h-24,1.5,28)
               c.fillRect(x+2,h-25,17,14)
               c.beginPath();c.moveTo(x,h-25);c.lineTo(x+10,h-32);c.lineTo(x+19,h-25);c.fill()
            }else if(i%2===1)c.fillRect(x+17,h-9,4,19)
            for(let a=0;a<3;a++)for(let t=0;t<9;t++){
               c.fillStyle=r()<.641?'#ffe1a1':'#fff7ea50'
               c.fillRect(x+4+a*6,h+5+t*9,3,5)
            }
         }
         c.fillStyle=open?'#fff1d9':'#9a242c';c.fillRect(182,23,148,25)
         c.fillStyle=open?'#752d2a':'white';c.font='bold 15px Georgia'
         c.fillText('SCHOLASTIC',256,37,130)
         c.fillStyle=open?'#fff4df':'#36252a';c.font='bold 35px Georgia'
         c.fillText(open?'SOHO AT DUSK':'THE ART OF THE STORY',256,87,454)
         c.font='15px Arial';c.fillText(open?'M E R C E R    S T R E E T':'R E A D I N G S     /     N E W    Y O R K',256,122,334)
         c.restore()
      }
      page(0,false);page(256,true)
   })
   film.repeat.set(1,.491);film.offset.set(0,.505)
   const projection=new k.T.MeshBasicMaterial({map:film,toneMapped:false})
   projection.onBeforeRender=()=>{
      const eye=k.eye
      const near=eye&&eye.y>1.86&&eye.y<3.317&&(eye.x-117.056)**2+(eye.z+264.534)**2<3.21
      film.offset.y=near?.004:.505
   }
   return k.shared.scholasticTalk=projection
}
function build(k,q,lod){
   const {T,box:B,group:G,plane:P,rod:R}=k,near=!lod,eco=k.eco
   const glass=k.finish('glass'),pane=k.finish(near?'shopglass':'glass')
   const brick=k.finish('redbrick')
   const east=body=>G(.7,0,-depth,PI,body)
   const Q=tools(k),{plane,frame,oval,m,e,v,turned,actor}=Q
   const slope=.7/depth,angle=-Math.atan(slope)
   const outline=[[-7.894,-.369],[7.898,-.369],[8.598,-depth+.371],[-7.196,-depth+.371]]
   const profile=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
   const bottom=lod===2?-.121:9.183
   const mass=new T.ExtrudeGeometry(profile,{depth:height-bottom-.067,bevelEnabled:false})
   mass.rotateX(-H).translate(0,bottom,0)
   k.add(mass,0x524949)
   for(let s of pair){
      B(.35+s*7.742,4.508,-depth*.5,.322,9.581,depth-.11,brick,angle)
      B(.35+s*7.781,height+.199,-depth*.5,.211,.718,depth-.497,carbon,angle)
   }
   for(let f of [fn=>fn(),east]){
      f(()=>{
         B(0,height-.523,-.14,15.771,.934,.719,terra)
         B(0,height+.069,-.132,15.908,.187,.891,darkRed)
         B(0,height+.246,-.137,15.864,.174,.788,lacquer)
      })
   }
   if(lod===2){
      for(let west of [true,false]){
         const face=()=>{
            B(0,19.842,-.299,15.626,39.544,.355,glass)
            for(let x of columns)B(x,19.063,.019,.872,38.487,.427,west?terra:pale)
            for(let y of [9.47,17.51,25.55,33.59,37.294])B(0,y,.174,15.914,.942,.658,terra)
         }
         if(west)face();else east(face)
      }
      return
   }
   const roof=window.CityLandmarkRoofs?.(k,lod,true)
   if(roof?.plate(outline,height+.039,1088114,{type:3,year:2001}))roof.finish()
   else B(.36,height+.008,-32.557,15.704,.103,64.435,shell,angle)
   let A,S,M,F,C,g
   const decal=(key,x,y,z,w,h,ry=0,rx=0,rz=0,material=A.sign)=>plane(material,x,y,z,w,h,ry,rx,rz,A.tiles[key])
   function materials(){
      A=scholasticGraphics(k)
   }
   function finishes(){
      if(near){S=springGraphics(k);M=glazing(k);F=salonMetal(k);g=springKit(k,S)}
   }
   function beam(y,west,high=false){
      const h=high?.697:y>10?.771:.974
      const d=west?.058:.13
      B(0,y,d,15.788,h,.486,west?terra:A.clay)
      for(let s of pair){
         B(0,y+s*(h-.051)*.5,d+.021,15.834,.089,.719,s>0?lacquer:darkRed)
         if(near)B(0,y+s*(h-.167)*.5,d+.248,15.762,.041,.041,s>0?darkRed:lacquer)
      }
      if(!west&&y<10)decal('broad',0,y-.014,d+.269,11.351,.777)
      if(near&&west)for(let x of columns){
         for(let s of pair){
            const x1=x+s*.461,y1=y-.324,x2=x+s*.906,y2=y-.937
            B((x1+x2)*.5,(y1+y2)*.5,.119,.102,hypot(x2-x1,y2-y1)+.049,.31,lacquer,0,0,atan2(x1-x2,y2-y1))
         }
      }
   }
   function fascia(west){
      const band=[9.47,17.51,25.55,33.59,37.294,39.982]
      B(0,24.716,-.347,15.805,30.948,.204,glass)
      for(let j=0;j<band.length-1;j++){
         const a=band[j],b=band[j+1],middle=(a+b)*.5,h=b-a
         beam(a,west,j>2)
         if(j<3)B(0,middle,-.116,15.762,.823,.264,blind)
         if(near){
            if(j<3){
               B(0,middle+.404,.011,15.738,.063,.103,rail)
               B(0,middle-.389,.019,15.744,.068,.096,steel)
            }
            for(let dy of j<3?[-1.817,1.876]:[0])B(0,middle+dy,-.061,15.713,.069,.205,rail)
            for(let i=-1;i<=1;i++)for(let n=-2;n<=2;n++){
               const x=i*pairPitch+n*.961
               B(x,middle,-.098,.052,h-.281,.223,steel)
               // A few partly lowered upper blinds.
               if(!eco&&j<3&&((i+2)*3+n+j)%5===0){
                  const l=.48+.229*(2+n)
                  B(x+.481,b-.435-l*.5,-.21,.911,l,.03,0x736d62)
               }
            }
         }
      }
      for(let x of columns){
         if(west){
            B(x,19.721,.054,1.035,39.823,.306,terra)
            for(let i=-1;i<=1;i++){
               B(x+.473*i,19.819,.169,.075,39.78,.412,i?lacquer:darkRed)
               if(near)B(x+.473*i,19.863,.382,.091,39.831,.036,lacquer)
            }
            for(let y of [2.783,5.071,7.597,12.497,14.942,20.442,22.981,28.323,30.992,35.566,38.324]){
               B(x,y,.229,1.045,.083,.225,terra)
               if(near&&!eco)for(let side of pair)B(x+.213*side,y-.059,.331,.054,.126,.039,darkRed)
            }
         }else{
            for(let j=0;j<5;j++){
               const low=j===0?.617:band[j-1]+(j===1?.456:j===4?.306:.351)
               R(x,low,.014,x,band[j]-(j===0?.437:j===4?.296:.337),.014,.569,A.glow,near?22:11)
            }
            R(x,-.117,.014,x,.817,.014,.592,0x353331,near?20:10)
            if(near)for(let y of [2.848,5.601,8.397,12.083,14.929,20.176,22.608,28.336,31.52,35.397]){
               R(x,y-.015,.014,x,y+.015,.014,.577,0x988e7f,21)
            }
         }
      }
      if(!west)for(let j=-3;j<=3;j++){
         const X=j*2.399
         R(X,37.483,.027,X,39.928,.027,j%3?.392:.561,pale,near?16:9)
      }
      for(let s of pair)B(7.818*s,19.781,-.132,.178,39.695,.47,darkRed)
   }
   function canopy(center,west){
      const y=west?5.719:4.146,d=west?2.499:1.174,w=west?4.578:3.957
      G(center,y,0,0,()=>{
         for(let x of [-.5,-.25,0,.25,.5]){
            B(x*(w-.155),.031,d*.5,.123,.169,d+.122,steel,0,.034)
            if(near)B(x*(w-.155),-.032,d*.5,.162,.052,d+.052,rail,0,.034)
         }
         for(let z of [.094,d*.5,d])B(0,.038-.032*z,z,w,.256,.138,steel,0,.033)
         if(near)plane(M.pane,0,.123,d*.505,w-.141,d-.143,0,-H+.034)
         for(let s of pair){
            const u=s*(w*.5-.301)
            R(u,0,d-.115,u,west?3.058:1.348,.038,.029,rail,7)
            if(near){
               R(u,.015,d-.109,u,west?.419:.323,d-.324,.047,F.chrome,6)
               B(u,.55,d-.261,.053,.413,.066,steel,0,-.496)
               B(u,west?3.044:1.359,.038,.214,.356,.271,rail)
            }
         }
         if(!west){
            B(0,-.05,d+.047,w-.178,.492,.167,rail)
            if(center===0)decal('house',0,-.049,d+.148,.943,.396)
            else decal('sephora',0,-.042,d+.142,w-.307,.38)
         }else{
            B(0,.116,d+.028,w+.022,.053,.249,rail)
            if(near&&!eco)for(let j=0;j<11;j++)B(0,.117-.004*j,.163+.213*j,w-.162,.034,.034,blind)
         }
         if(near)for(let x of [-1.389,1.389]){
            B(x,-.106,d*.657,.144,.042,.424,S.light)
            plane(M.halo,x,-.141,d*.658,.391,.748,0,H)
         }
      })
   }
   function storefront(west){
      const y=west?2.922:3.191,head=west?3.959:5.405,start=west?5.462:5.291
      const mat=A.sage
      for(let j=-1;j<=1;j++){
         const x=j*pairPitch,w=west?3.884:3.862
         const open=west?!j:!!j
         G(x,0,0,0,()=>{
            const depth=-.036
            if(!near||!open){
               P(0,(y+.055)*.5,depth-.041,w,y-.054,pane)
               B(0,.163,depth,w,.202,.176,rail)
               if(near&&west&&j>0)g.door(0,grade,2.346,y-grade,depth-.05,mat,false,F.chrome)
               else for(let side of pair)B(side*w*.246,y*.5,depth,.062,y,.203,mat)
               if(near&&west&&j<0)for(let i=-6;i<=6;i++)B(i*.276,y*.5,-.124,.207,y-.173,.049,carbon)
            }else{
               g.door(0,grade,2.284,y-grade,depth-.041,mat,true,F.chrome)
               for(let s of pair){
                  P(s*1.537,(y+.055)*.5,depth-.027,w*.5-1.131,y-.054,pane)
                  B(s*1.131,y*.5,depth,.106,y,.231,mat)
                  B(s*1.534,.129,depth,.769,.181,.145,steel)
               }
            }
            for(let s of pair)B(s*1.952,4.486,depth,.114,9.251,.338,rail)
            if(west){
               B(0,3.427,-.089,w,1.038,.188,steel)
               for(let dy of pair)B(0,3.419+.487*dy,.014,w,.082,.118,rail)
               if(j>=0)decal(j?'number':'mercer',0,3.435,.043,3.348,.461)
               else for(let n=0;n<7;n++)B(-1.763,3.086+n*.108,.042,.248,.059,.115,rail)
            }else{
               P(0,4.048,-.139,w,1.898,near?pane:glass)
               B(0,5.186,-.052,w,.423,.226,steel)
               B(0,4.086,-.077,w,.091,.189,rail)
               for(let s of pair)B(s*.972,4.052,-.063,.052,1.87,.207,mat)
            }
            B(0,y,.013,w+.099,.138,.246,rail)
            P(0,(9.147+head)*.5,-.167,w,9.147-head,near?pane:glass)
            for(let n=-2;n<=2;n++)B(n*.782,(9.162+head)*.5,-.068,.057,9.162-head,.207,mat)
            for(let Y of [west?4.922:7.269,west?5.624:5.438,west?7.135:8.995]){
               B(0,Y,-.07,w,.067,.204,mat)
            }
            if(near){
               B(0,(start+9.245)*.5,-.748,w+.096,9.245-start,.084,glass)
               B(0,start-.019,-.448,w+.086,.139,.65,steel)
               for(let n=-2;n<=2;n++)B(n*.776,start+.378,-.671,.071,.703,.085,blind)
            }
         })
         canopy(x,west)
      }
      if(west&&near)G(-2.399,0,0,0,()=>{
         for(let y of [2.515,5.384]){
            R(0,y,.028,0,y,1.407,.038,carbon,8)
            B(0,y,.397,.179,.204,.338,rail)
         }
         B(0,3.956,.974,.053,2.829,.764,velvet)
         for(let s of pair)decal('flag',s*.035,3.956,.974,2.717,.712,s*H,0,-H)
      })
   }
   function broadway(){east(()=>{fascia(false);storefront(false)})}
   function mercer(){fascia(true);storefront(true)}
   function marble(x,y,z,w,d){
      B(x,y-.066,z,w,.131,d,0x69625a)
      const n=round(w/1.026),m=round(d/1.074)
      for(let i=1;i<n;i++)B(x-w*.5+w*i/n,y+.0005,z,.006,.005,d-.023,0x8d867f)
      for(let j=1;j<m;j++)B(x,y+.001,z-d*.5+d*j/m,w-.027,.004,.006,0x918979)
   }
   function lobbyPlates(){
      marble(.017,grade,-(top-.036)*.5,15.419,top+.036)
      marble(-1.738,grade,-(top+landing)*.5,11.962,landing-top)
      marble(7.231,grade,-(top+landing)*.5,.764,landing-top)
      B(.042,5.315,-6.434,15.383,.251,12.479,S.cream)
      B(-1.66,2.583,-10.609,11.718,5.559,.219,brick)
      B(5.947,2.567,-12.741,3.627,5.471,.229,brick)
      B(-7.294,2.782,-5.498,.388,5.631,10.293,S.cream)
      B(-7.008,2.551,-5.321,.192,3.353,7.702,S.gold)
      for(let j=0;j<32;j++)B(-6.891,1.046+j*.101,-5.376,.147,.031,7.647,j%3?brass:oak)
      for(let j=0;j<12;j++)B(-6.804,2.611,-1.77-j*.627,.024,3.197,.019,F.gold)
      B(7.421,2.564,-6.235,.193,5.629,12.395,brick)
      B(4.113,2.574,-9.663,.252,5.496,5.958,brick)
      B(5.513,4.415,-6.782,3.163,1.672,.224,S.plaster)
      B(5.517,3.384,-6.678,1.444,.719,.079,carbon)
      decal('way',5.516,3.403,-6.628,1.359,.672)
      for(let [x,z,ry] of [[7.274,-4.113,-H],[-5.649,-10.429,0]]){
         G(x,0,z,ry,()=>{
            B(0,1.845,.047,1.203,1.77,.122,carbon)
            decal('poster',0,1.852,.12,1.109,1.694)
            frame(0,1.843,.129,1.156,1.729,.063,F.dark,.029)
            plane(M.halo,0,2.514,.15,1.19,.557)
         })
      }
      for(let x of [-4.184,-2.054,0,2.054,4.184,6.01]){
         B(x,5.153,-3.134,.077,.062,4.019,carbon)
         for(let j=0;j<3;j++){
            B(x,5.123,-1.358-j*1.71,.154,.052,.146,S.light)
            plane(M.halo,x,5.082,-1.358-j*1.71,.604,.733,0,H)
         }
      }
      for(let x of [-5.641,5.386,0])plane(M.halo,x,.071,-3.687,3.476,7.184,0,-H)
      B(-.041,4.968,-8.083,8.272,.202,4.834,carbon)
      decal('canopy',-.038,4.856,-8.085,8.214,4.783,0,H)
      for(let x=-3;x<=3;x++)B(x*1.359,4.846,-8.065,.055,.106,4.811,carbon)
      for(let j=0;j<4;j++)B(-.033,4.839,-5.745-j*1.551,8.193,.102,.062,carbon)
   }
   function reception(){
      B(0,2.417,-10.441,8.222,5.093,.149,carbon)
      for(let j=0;j<5;j++){
         const y=.505+j*.96
         decal('wall',0,y,-10.346,8.113,.934)
      }
      for(let i=-3;i<=3;i++){
         if(abs(i)===3)B(i*1.349,2.471,-10.312,.055,4.914,.071,iron)
         else for(let y of [.983,3.853])B(i*1.349,y,-10.313,.055,1.931,.073,iron)
      }
      for(let j=1;j<5;j++)B(0,.016+j*.96,-10.303,8.119,.054,.065,iron)
      decal('desk',.487,2.426,-10.221,6.961,.832)
      for(let s of pair){
         const p=new T.Shape([[-.026,-.28],[-.145,-.147],[-.394,-.115],[-.346,.317],[-.147,.289],[-.026,.226]]
            .map(([u,v])=>new T.Vector2(-s*u,v)))
         const cover=new T.ExtrudeGeometry(p,{depth:.061,bevelEnabled:false})
         k.add(cover,carbon,m.makeTranslation(-3.442,2.396,-10.282))
      }
      const r=k.rng(11289)
      B(0,.118,-8.121,6.546,.122,.898,carbon)
      B(0,.663,-8.117,6.524,.969,.793,0x371f22)
      const colors=[[0x57557b,0xadc6da,0x142b58,0x86bdd1,0x284c7a,0x6b5098],
         [0x59489a,0x833d65,0xb25352,0x802734,0x2d4990,0xe8ac68],
         [0xb7181e,0xb32118,0xec4929,0xcb4112,0xcd5127,0x693031],
         [0xf67a26,0xe43327,0xdb5132,0xdf543b,0xb6322f,0xee713c]]
      for(let i=0;i<4;i++){
         const y=.184+i*.242
         B(0,y,-7.629,6.462,.019,.281,i===0?S.light:iron)
         let x=-3.206
         while(x<3.192){
            const w=min(3.208-x,(eco?.074:.027)+.054*r())
            const h=.172+.052*r(),z=-7.594+.033*r(),X=x+w*.5
            B(X,y+h*.5+.008,z,w-.002,h,.137,colors[i][floor(6*r())],0,0,.022*(r()-.5))
            if(!eco&&r()<.806){
               B(X,y+h*.75,z+.073,.71*w,.014,.012,r()<.77?linen:ink)
               if(r()<.42)B(X,y+.121,z+.074,.009,.075,.018,0xd8aa7e)
            }
            x+=w
         }
      }
      B(0,1.172,-8.047,6.723,.081,1.228,carbon)
      B(0,1.13,-7.529,6.535,.017,.075,S.light)
      B(0,.184,-7.474,6.531,.023,.043,S.light)
      for(let s of pair){
         B(s*3.262,.642,-7.588,.036,.974,.268,F.chrome)
         B(s*1.782,1.233,-8.117,.437,.044,.318,F.chrome)
         R(s*1.782,1.25,-8.097,s*1.782,1.418,-8.137,.026,F.chrome,7)
         B(s*1.782,1.451,-8.121,.476,.284,.043,carbon,0,-.247)
      }
      plane(M.pane,.013,.661,-7.435,6.519,.969)
      plane(M.halo,0,.182,-7.399,7.589,.373)
      plane(M.halo,0,1.143,-7.397,7.814,.419)
      plane(M.halo,0,.076,-7.223,7.921,1.146,0,-H)
      g.shade(0,.068,-7.984,8.359,2.956)
      actor(-1.313,-8.838,.021,'desk',0,grade)
      actor(1.385,-8.804,.014,'desk',0,grade)
      G(-5.839,grade,-5.484,H,()=>{
         B(0,.167,0,3.438,.234,1.032,walnut)
         for(let j=-1;j<=1;j++){
            B(j*1.068,.352,.097,1.054,.201,.734,A.red)
            B(j*1.068,.638,-.341,1.048,.792,.274,velvet,0,-.102)
            B(j*1.068,.678,-.174,.953,.436,.116,A.red,0,-.114)
         }
         for(let s of pair)B(1.632*s,.391,.017,.117,.572,.951,F.dark)
         g.shade(0,.011,0,4.538,1.897)
      })
      G(-4.263,grade,-5.336,0,()=>{
         R(0,.056,0,0,.623,0,.051,F.chrome,12)
         R(0,.012,0,0,.064,0,.341,carbon,19)
         R(0,.599,0,0,.653,0,.462,S.pearl,28)
         for(let j=0;j<3;j++)G(.069*j,.656+.053*j,.025,.115*j,()=>{
            B(0,.021,0,.212,.039,.298,linen)
            B(0,.045,0,.219,.011,.304,[0x974431,0x294b62,0xdd9429][j])
            if(j===2)decal('poster',0,.056,0,.197,.283,0,-H)
         })
         g.shade(0,.013,0,1.296,1.355)
      })
      for(let z of [-2.915,-7.906])G(-6.347,grade,z,0,()=>{
         turned('vessel',[[0,0],[.187,.01],[.287,.533],[.261,.577],[.249,.143]],0,0,0,S.pearl,16)
         for(let j=0;j<15;j++){
            const a=2.316*j,Y=.887+r()*.966,u=.29*cos(a),v=.3*sin(a)
            R(0,.375,0,u,Y,v,.012,jade,5)
            oval(u,Y,v,.114,.242,.057,j%3?0x2d492d:0x5e763a,a,.398)
         }
      })
   }
   function staircase(){
      B(right+.074,.246,-9.759,.187,5.951,5.847,brick)
      B(left-.126,-1.483,-9.801,.249,3.198,5.843,brick)
      for(let i=0;i<steps;i++){
         const y=grade-(i+1)*rise,d=top+(i+.5)*stride
         B(stair,y-.107,-d,right-left,.214,stride,i%3?0x574f4a:0x685956)
         B(stair,y-.017,-d+stride*.5,right-left-.056,.034,.024,brass)
         if(i%3===0)for(let s of pair){
            B(stair+1.286*s,y+.123,-d,.071,.046,.167,S.warm)
            plane(M.halo,stair+1.243*s,y+.124,-d,.642,.496,-H*s)
         }
      }
      for(let s of pair){
         const x=stair+1.118*s
         R(x,grade+.831,-top-.015,x,rear+.898,-landing-.026,.036,oak,9)
         for(let j=0;j<steps;j+=4){
            const y=grade-j*rise+.768,z=-top-(j+.5)*stride
            R(x,y,z,x+s*.231,y,z,.023,F.chrome,7)
         }
      }
      B(stair,.223,-11.937,2.699,.168,1.584,S.plaster)
      B(stair,2.767,-11.371,2.677,5.146,.242,brick)
      B(stair,.116,-11.853,1.19,.061,.104,S.light)
      B(stair,.653,-11.195,1.28,.644,.115,carbon)
      decal('way',stair,.659,-11.122,1.175,.556)
      B(stair,1.132,-11.179,1.483,.089,.216,F.dark)
      B(stair,1.07,-11.137,1.356,.044,.151,S.warm)
      plane(M.halo,stair,.952,-11.035,1.837,.899)
      B(stair,.108,-12.641,2.686,.324,.205,carbon)
   }
   function auditorium(){
      // One riser per seating row. The bottom of the house is still above
      // the water datum. Its ceiling carries the rear of the shop floor.
      B(0,-.118,-25.768,14.558,.288,26.251,S.cream)
      B(0,rear-.134,-(landing+first)*.5,14.263,.268,first-landing,0x433939)
      B(-1.605,rear*.5,-12.512,11.663,-rear+.039,.226,A.chalk)
      B(.021,-1.458,-13.428,5.47,2.937,1.495,A.chalk)
      for(let t of [-1,0,1]){
         B(t*1.313,-.966,-14.211,1.288,1.083,.166,rail)
         B(t*1.313,-.904,-14.314,1.21,.904,.057,glass)
         B(t*1.313,-.909,-14.363,.034,.957,.042,S.steel)
         B(t*1.313,-1.065,-14.393,1.231,.029,.043,S.steel)
      }
      for(let s of pair){
         B(s*2.318,-1.164,-14.258,.457,.631,.247,iron)
         B(s*5.54,-.313,-12.717,2.721,.341,.217,rail)
         G(s*5.533,rear,-12.861,PI,()=>{
            B(0,2.141,.043,.682,.281,.103,velvet)
            decal('exit',0,2.142,.109,.621,.242)
            if(s>0)return
            // A second closed pair of doors across the rear aisle.
            B(0,.936,.172,2.624,1.94,.152,0x54483f)
            frame(0,.929,.266,2.654,1.991,.132,rail,.107)
            B(0,.922,.295,.099,1.916,.113,0x66584a)
            for(let d of pair)B(d*.624,.917,.338,.946,.042,.096,F.chrome)
         })
         G(s*7.199,plaza,-25.614,-s*H,()=>{
            B(0,2.832,-.147,26.276,5.937,.284,A.chalk)
            B(0,.084,.114,26.113,.164,.211,oak)
            for(let j=0;j<7;j++){
               const y=.464+j*.745
               B(0,y-.363,.007,25.781,.018,.018,0x887260)
               for(let i=0;i<17;i++){
                  const x=-12.762+(i+.5*(j%2))*1.544
                  B(x,y,.007,.011,.731,.018,0x927d6a)
               }
            }
            for(let t=0;t<5;t++){
               const x=(9.987-4.263*t)*s
               B(x,2.761,.16,.37,5.719,.372,A.red)
               B(x,2.827,.336,.481,5.748,.076,terra)
               B(x,2.847,.391,.297,5.826,.062,lacquer)
               if(t===4)continue
               const a=x-2.131*s
               B(a,4.362,.063,1.321,.947,.131,blind)
               for(let j of pair)for(let l of pair)B(a+.319*j,4.367+.229*l,.141,.593,.417,.041,S.light)
               plane(M.halo,a,4.396,.169,2.668,2.336)
               plane(M.halo,a,4.962,.154,2.973,1.328)
            }
         })
         const x=s*6.531
         R(x,rear+.798,-first+.219,x,plaza+.921,-apron-.206,.039,oak,9)
         R(x,rear+.801,-first+.209,x,rear+.804,-first+.836,.039,oak,9)
         R(x,plaza+.926,-apron-.206,x,plaza+.911,-apron-.656,.038,oak,9)
         for(let i=0;i<=18;i+=3){
            const h=rear-rise*i
            R(x,h+.753,-first-pitch*i,x,h-.024,-first-pitch*i,.023,S.gold,7)
            R(x,h+.729,-first-pitch*i,x+s*.577,h+.729,-first-pitch*i,.021,S.gold,6)
         }
      }
      for(let j=0;j<7;j++){
         const z=-14.55-j*3.225
         B(0,-.299,z+.317,14.342,.072,.134,S.plaster)
         for(let x of [-5.286,-3.508,-1.774,0,1.774,3.508,5.286]){
            R(x,-.301,z,x,-.235,z,.088,S.light,9)
            plane(M.halo,x,-.352,z,.559,.561,0,H)
         }
      }
      for(let x of [-3.834,3.834]){
         G(x,-.612,-29.359,0,()=>{
            B(0,.076,0,4.147,.078,.119,iron)
            for(let i=0;i<5;i++){
               const u=(i-2)*.816
               R(u,.119,.041,u,-.242,-.016,.022,iron,6)
               R(u,-.104,.101,u,-.395,-.235,.184,carbon,11)
               R(u,-.397,-.238,u,-.441,-.288,.142,S.light,11)
               plane(M.halo,u,-.472,-.336,.698,.728,PI,-.748)
            }
         })
      }
      B(.01,plaza-.118,-(32.156+apron)*.5,14.362,.236,32.156-apron,0x534837)
      for(let j=0;j<3;j++){
         const y=plaza+(j+1)*rise,z=-32.156-(j+.5)*.34
         B(0,y-.089,z,2.957,.178,.34,oak)
         B(0,y-.013,z+.146,2.944,.029,.082,S.gold)
      }
      for(let s of pair)B(4.362*s,plaza+.192,-32.666,5.796,.584,1.02,0x9c754b)
      B(0,platform-.172,-35.928,14.517,.344,5.504,0xc7a681)
      P(0,platform+.005,-35.922,14.451,5.461,C.wood,0,-H)
      for(let s of pair){
         P(s*4.345,platform-.011,-32.662,5.707,.993,C.wood,0,-H)
         for(let z of [-34.267,-37.024]){
            B(s*4.276,platform+.009,z,.486,.026,.374,rail)
            if(!eco)for(let j=-4;j<=4;j++)B(s*4.276+.045*j,platform+.026,z,.018,.017,.354,F.chrome)
         }
         B(s*6.411,platform+2.573,-35.596,1.149,5.658,5.94,A.chalk)
         for(let i=0;i<9;i++)R(s*(5.799+i*.121),platform,-32.846+.074*sin(i*1.84),s*(5.799+i*.121),-.341,-32.846+.081*sin(i*1.84),.096,i%3?A.red:darkRed,9)
         B(s*6.499,-.837,-32.164,.619,1.216,.639,carbon,0,-.183)
         for(let j=0;j<3;j++)B(s*6.499,-.531-j*.371,-31.719+j*.069,.53,.337,.106,0x383136,0,-.183)
         B(s*1.973,plaza+.195,-31.461,.783,.363,.497,carbon,0,.437)
         B(s*1.973,plaza+.268,-31.195,.681,.278,.044,0x514c44,0,.437)
         plane(M.halo,s*1.924,platform+.021,-34.291,5.216,4.479,0,-H)
      }
      B(0,-2.742,-38.569,14.237,5.528,.273,shell)
      B(0,-2.72,-38.255,12.342,5.298,.466,velvet)
      for(let i=0;i<63;i++){
         const x=(i-31)*.188
         R(x,platform,-38.061+.096*cos(i*1.714),x,-.3,-38.07+.106*cos(i*1.714),.136,i%3?A.red:darkRed,eco?5:8)
      }
      // Projection, low black masking below and a narrow gold trim.
      B(.043,-2.169,-37.426,7.592,3.367,.113,carbon)
      B(.04,-2.158,-37.337,7.292,3.119,.123,S.cream)
      plane(storyTime(k),.041,-2.158,-37.257,7.278,3.106)
      B(0,-3.771,-37.319,7.416,.047,.079,brass)
      // Acrylic lectern with an angled lid and a gooseneck microphone.
      G(3.516,platform,-34.165,-.142,()=>{
         B(0,.034,.021,.694,.058,.504,F.chrome)
         B(0,.589,.013,.429,1.083,.225,S.steel)
         for(let s of pair){
            B(s*.237,.608,.005,.031,1.151,.376,F.chrome)
            plane(M.pane,s*.348,.706,.007,.303,1.147,H*s)
         }
         B(0,1.156,.009,.865,.048,.617,S.steel,0,-.216)
         plane(M.pane,0,1.208,.019,.873,.632,0,H-.212)
         R(.19,1.191,.131,.19,1.468,.143,.016,carbon,7)
         R(.19,1.468,.143,.087,1.543,-.044,.014,carbon,7)
         R(.087,1.543,-.044,.061,1.558,-.117,.037,ink,9)
         B(-.057,1.209,.014,.34,.034,.24,walnut,0,-.216)
         for(let d of pair){
            B(-.057+d*.088,1.235,.008,.168,.017,.227,linen,0,-.216,d*.093)
            for(let line=0;line<7;line++){
               const z=-.063+line*.019
               B(-.057+d*.088,1.251+.216*z,z,.12-(line===6?.036:0),.004,.003,0x5d443d,0,-.216)
            }
         }
         g.shade(0,.029,.001,1.602,1.219)
      })
   }
   function audience(lo,hi){
      const profile=[[-.227,.416],[.232,.416],[.236,.782],[.208,.854],[.109,.894],
         [-.102,.894],[-.201,.856],[-.231,.777]]
      const back=Q.mesh.house??=new T.ExtrudeGeometry(new T.Shape(profile.map(p=>new T.Vector2(...p))),{depth:.108,bevelEnabled:false})
      if(!Q.mesh.oak){
         back.translate(0,0,-.054).rotateX(.102)
         Q.mesh.oak=true
      }
      for(let j=lo;j<hi;j++){
         const y=rowY(j),z=-rowD(j),n=rows[j]
         B(0,y-.126,z,14.418,.252,pitch,0x312b2b)
         for(let side of pair){
            B(side*5.729,y-.032,z+pitch*.5,1.627,.064,.028,0x9d784e)
            if(j%2===1){
               B(side*6.12,y+.028,z+.375,.118,.027,.036,S.warm)
               plane(M.halo,side*6.119,y+.051,z+.358,.374,.226,0,-H)
            }
         }
         for(let i=0;i<n;i++){
            const x=(i+.5-n*.5)*(j>14?.611:.571)+(j>14?(i<n*.5?-.509:.509):0)
            const dz=.0136*x*x,h=y+.009
            const w=dz*.117
            const a=.024*x
            k.add(back,(i+j)%7?A.red:velvet,m.makeRotationY(a).setPosition(x,h,z+.119+w))
            B(x,h+.401,z-.113,.467,.113,.412,A.red,a,-.036)
            B(x,h+.249,z-.042,.269,.298,.271,carbon,a)
            B(x+.27,h+.327,z-.033,.056,.557,.402,0xc98c48,a,-.09)
            B(x+.269,h+.596,z-.081,.068,.055,.451,carbon,a,-.073)
            if(i===0||j>14&&i===n*.5){
               B(x-.27,h+.312,z-.035,.056,.552,.398,0xcb904c,a,-.079)
               B(x-.27,h+.604,z-.078,.07,.044,.461,carbon,a,-.076)
            }
            if(!eco)B(x,h+.716,z+.271+w,.131,.051,.012,0x661b1a,a,.106)
            if(j%3===1&&i>2&&i<n-4&&(j*13+i*7)%9===2)actor(x,z-.083,PI+a,'audience',.445,h)
         }
      }
   }
   const swatches=[0xe84749,0xa71623,0x702337,0xd98577,0x633028,0xf4c8a6,0xc07534,0xd6aa8f,
      0xe7aab2,0xeccecc,0xefdbad,0xca8956,0x996b4a,0xd387a6,0x603241,0x75273c]
   function bottle(x,y,z,id,h,big){
      const color=swatches[id%swatches.length],w=h*(id%3?.446:.65)
      if(id%3===0){
         B(x,y+.398*h,z,w,.758*h,w*.64,color)
         B(x,y+.847*h,z,w*.482,.257*h,w*.451,id%2?F.gold:carbon)
         if(big||!eco)B(x,y+.474*h,z+w*.321,.672*w,.31*h,.013,S.pearl)
      }else{
         const j=big?16:6
         R(x,y,z,x,y+h*.691,z,w*.456,color,j)
         R(x,y+h*.691,z,x,y+h,z,w*.413,id%2?F.chrome:A.ink,j)
         if(big||!eco&&id%4===1)R(x,y+h*.559,z,x,y+h*.609,z,w*.484,F.gold,j)
      }
   }
   function beautyFloor(){east(()=>{
      B(0,grade-.104,-15.669,15.134,.208,31.392,S.pearl)
      plane(C.chips,0,grade+.005,-15.659,15.042,31.266,0,-H,0,[0,8.3,4,0])
      B(0,5.137,-16.016,15.181,.254,31.241,S.cream)
      B(0,2.506,-31.376,15.278,5.391,.233,carbon)
      for(let x of [-5.628,-2.77,0,2.77,5.628]){
         B(x,4.944,-16.095,.089,.095,30.477,carbon)
         for(let j=0;j<12;j++){
            const z=-1.738-j*2.453
            R(x,4.891,z,x+.066,4.736,z,.086,carbon,7)
            R(x+.065,4.746,z,x+.078,4.709,z,.07,S.light,8)
            plane(M.halo,x+.073,4.699,z,.604,.481,0,H)
         }
      }
      for(let z of [-3.587,-9.741,-15.208,-20.805,-26.294]){
         B(0,4.784,z,14.603,.187,.208,carbon)
         B(0,4.677,z,14.339,.051,.135,S.light)
         for(let x of [-5.148,-1.734,1.734,5.148])plane(M.halo,x,.077,z,3.357,4.287,0,-H)
      }
      for(let s of pair)G(7.317*s,grade,-16.283,-H*s,()=>{
         B(0,2.462,-.046,29.938,5.017,.214,carbon)
         for(let j=0;j<10;j++){
            const x=-13.231+j*2.903
            B(x,1.466,.217,2.892,2.891,.341,S.pearl)
            B(x,1.624,.433,2.76,2.349,.212,carbon)
            B(x,3.37,.239,2.867,.962,.51,j%3?A.ink:S.cream)
            if(j%3===0){
               for(let n=-2;n<=2;n++)B(x+.552*n,3.361,.516,.222,.893,.038,A.ink)
            }else decal('label'+((s+j+6)%6),x,3.412,.512,2.611,.373)
            for(let i=0;i<4;i++){
               const y=.513+i*.635
               B(x,y,.619,2.738,.073,.313,A.ink)
               B(x,y-.017,.778,2.662,.018,.016,S.light)
               if(j%3===1&&i===2)decal('label'+(j+2)%6,x,y+.313,.552,2.617,.439)
               else if((i+j)%4===1)decal('swatch',x,y+.307,.551,2.69,.479)
               else for(let ds of pair)decal('set'+((i+(j%3)+s+1)%2),x+.684*ds,y+.311,.553,1.316,.506)
            }
            for(let dx of pair)B(x+dx*1.401,1.588,.578,.037,2.626,.142,S.light)
            if(!eco)for(let n=0;n<8;n++){
               const u=x+(n-3.5)*.314,id=3*j+n
               if(n%5===1)bottle(u,.588,.677,id,.372,false)
               else{
                  const h=.258+.119*sin(n*3.357+j*2.38)
                  B(u,.558+h*.5,.679,.137,h,.146,swatches[id%16])
                  B(u,.564+h,.681,.136,.024,.149,F.chrome)
               }
            }
         }
      })
      B(0,3.423,-31.182,14.722,.951,.141,carbon)
      decal('sephora',0,3.414,-31.092,5.56,.871)
      for(let x of [-6.116,-4.23,4.23,6.116]){
         B(x,1.591,-31.099,1.638,2.775,.292,S.pearl)
         B(x,1.553,-30.887,1.334,2.431,.164,glass)
         for(let s of pair)B(x+s*.731,1.536,-30.761,.052,2.371,.073,S.light)
      }
      for(let j=0;j<6;j++)B(0,1.477+.238*j,-31.075,6.137,.107,.138,linen)
      B(0,.67,-29.069,6.926,1.198,1.097,A.ink)
      B(0,1.283,-29.123,7.021,.094,1.193,S.pearl)
      B(0,.104,-29.057,6.981,.069,1.199,S.light)
      decal('sephora',0,.746,-28.511,3.373,.528)
      for(let x of [-2.176,0,2.176]){
         B(x,1.353,-29.099,.382,.072,.278,F.chrome)
         B(x,1.555,-29.008,.432,.31,.062,ink,0,-.263)
      }
      actor(1.949,-30.192,-.244,'clerk',0,grade)
      actor(-1.919,-30.01,.257,'clerk',0,grade)
      actor(-4.563,-13.273,1.46,'browse',0,grade)
      actor(1.339,-9.773,-1.441,'browse',0,grade)
      actor(5.94,-8.421,1.611,'browse',0,grade)
      // Central window podium with perfume, a lit palette and two testers.
      B(0,.381,-1.379,3.648,.716,1.496,A.ink)
      B(0,.741,-1.369,3.662,.071,1.537,S.light)
      for(let j=-1;j<=1;j++){
         B(j*1.096,1.172,-1.846,1.039,.838,.333,j?0xe09999:A.ink)
         bottle(j*1.045,.789,-1.026,16+j*5,j?1.144:1.72,true)
         if(j!==0)bottle(j*.723,.793,-.802,9*j+18,.59,true)
      }
      decal('sephora',0,.418,-.619,2.616,.396)
      for(let s of pair){
         R(1.687*s,.761,-1.878,1.687*s,3.044,-1.878,.023,F.chrome,7)
         plane(M.halo,1.52*s,.821,-1.718,.617,.979)
      }
   })}
   function cosmetics(j){east(()=>{
      for(let i=0;i<displays.length;i++){
         const index=i+j*3,w=run(j,i)*2
         G(displays[i],grade,-racks[j],0,()=>{
            B(0,.144,0,.837,.217,w-.129,0x474244)
            B(0,.699,0,.962,.971,w,S.pearl)
            B(0,1.101,0,.154,1.847,w-.111,carbon)
            B(0,2.036,0,.479,.343,w-.071,A.ink)
            for(let s of pair)G(0,0,0,H*s,()=>{
               decal('label'+(index%6),0,2.049,.259,w-.202,.288)
               B(0,1.04,.306,w,.069,.584,A.ink)
               B(0,1.846,.294,w-.014,.056,.534,S.light)
               decal(index%3?'set'+(index%2):'swatch',0,1.361,.098,w-.18,.717)
               for(let t of pair){
                  const x=t*(w*.355)
                  B(x,.627,.492,.029,.706,.039,F.chrome)
                  B(x,.456,.515,.057,.327,.041,carbon)
               }
               decal('label'+(index%6),0,.618,.501,w*.556,.221)
               if(index%3===0)decal('swatch',0,.899,.515,w*.635,.174)
               for(let j=0;j<2;j++){
                  const y=1.186+j*.311,z=.333-j*.126
                  B(0,y,z,w-.054,.067,.416-j*.076,carbon)
                  B(0,y-.021,z+.209-j*.036,w-.131,.021,.017,S.light)
                  for(let n=0;n<(eco?8:13);n++){
                     const id=n+3*j+index*5
                     const x=((n+.5)/(eco?8:13)-.5)*(w-.225)
                     if((n+j+index)%4===0)bottle(x,y+.031,z+.017,id,.232,false)
                     else{
                        B(x,y+.155,z,.126,.239,.133,swatches[id%16])
                        if(!eco)B(x,y+.198,z+.071,.094,.046,.013,id%3?linen:carbon)
                     }
                  }
               }
               for(let t of pair){
                  B(t*(w*.5-.127),1.556,.356,.026,.715,.044,S.light)
                  if(!eco)for(let n=0;n<3;n++){
                     const x=t*(.224+n*.298)
                     B(x,.981,.512,.217,.149,.013,linen,0,.18)
                     B(x,.992,.525,.148,.015,.017,carbon,0,.18)
                  }
               }
            })
            for(let side of pair)G(0,0,side*w*.5,side<0?PI:0,()=>{
               B(0,1.143,.022,.953,1.904,.141,A.ink)
               B(0,1.195,.107,.847,1.539,.032,S.pearl)
               for(let y of [.491,.853,1.215,1.577]){
                  B(0,y,.161,.839,.049,.295,carbon)
                  decal(y>1.33?'swatch':'set'+(index%2),0,y+.174,.133,.781,.283)
                  if(!eco&&i===1)for(let n=-1;n<2;n++)bottle(n*.227,y+.026,.216,index+n+2,.221,false)
               }
               decal('label'+((index+3)%6),0,2.036,.105,.894,.117)
            })
            g.shade(0,.017,0,2.178,w+1.424)
         })
      }
   })}
   const jobs=[materials,finishes,broadway,mercer]
   if(near)jobs.push(function ceramic(){C=ceilingAtelier(k)},lobbyPlates,reception,staircase,auditorium,
      function backRows(){audience(0,6)},function centreRows(){audience(6,12)},function frontRows(){audience(12,18)},
      beautyFloor,...racks.map((z,j)=>function gondolas(){cosmetics(j)}))
   phases(k,...jobs)
}
register({name:'sohoScholastic',bin:'1088114',x:X0,z:Z0,a:-H,w:16.94,d:depth,h:height,num:557,
   whole:true,entry:0,door:2.244,label:lobby,walk:()=>undefined,valid:()=>undefined,level,
   threshold:(u,v)=>level(u,v,1.72)?.valid,build})
sites.sohoScholastic.opening=[89.411,-275.523,121.692,-260.587]
pavingVoids.push(sites.sohoScholastic.opening)
// Gate and eye use the pilot datum. The site's own transform is at Y=0.
window.SohoScholastic={
   seat:{site:'sohoScholastic',x:-5.761,z:-5.492,eye:6.4+grade+1.177,yaw:1.021,pitch:.073,fov:72,
     gate:[-4.565,-4.119,6.4+grade],name:'Scholastic · Reception'},
   theatre:{seat:{site:'sohoScholastic',x:4.282,z:-rowD(8)-.078,eye:6.4+rowY(8)+1.173,
     yaw:-.317,pitch:-.065,fov:67,gate:[5.811,-rowD(8),6.4+rowY(8)],name:'Scholastic · Auditorium'}}
}
}

// Charles Broadway Rouss Building, 549–555 Broadway and 120–126 Mercer.
// The upper granite piers line up with the four cast-iron shop bays below.
// The Mercer address starts 75 cm south on the original pilot grid.
{
const X0=147.786,Z0=-244.55,depth=65.072,height=47.887,grade=.057
const bay=7.064,bays=[-10.596,-3.532,3.532,10.596],doors=[-10.596,-3.532,12.342]
const capital=['Capital One Café','555 Broadway'],branch=['Capital One','555 Broadway']
const office=['Charles Broadway Rouss Building','555 Broadway'],mono=['Monos','120 Mercer Street']
const entry=-3.532,first=2.281,stride=.344,rise=.163,landing=first+4*stride
const main=grade+4*rise,deck=main+4*rise,edge=4.489,upper=edge+4*stride
const columns=[[-2.491,3.915],[-2.925,8.683],[6.594,3.954],[6.594,8.678]]
const book=0x112541,night=0x132342,belt=0x172539,bordeaux=0x9c2735,red=0xb81927
const granite=0xb6a890,brown=0x704324,oxide=0x7a4937,slate=0x35383d,soot=0x382f2e
const caisson=[[-6.496,2.815],[.103,5.394],[.103,11.227],[.103,16.317],
   [7.072,5.582],[7.072,16.191],[.103,22.215],[7.072,22.215]]
const boothX=[-4.909,-1.825,2.013,5.883,9.746]
function level(u,v){
   if(u< -14.914||u>15.587||v>.632||v< -depth-.644)return
   const d=-v
   const pass=(valid=true,feet=grade,label=capital)=>({valid,feet,label})
   if(d>37.916){
      const x=.75-u,z=depth-d
      const go=(valid=true,h=main)=>pass(valid,h,mono)
      if(abs(x-11.583)<1.267&&z<3.591){
         const n=max(0,min(8,1+floor((z-.271)/.329)))
         return pass(true,grade+n*rise,['Mercer Street','Rouss Building'])
      }
      if(z<1.435)return go(abs(x-entry)<.91,grade)
      if(z<first)return go(abs(x-entry)<1.74,grade)
      if(z<landing)return go(abs(x-entry)<1.612,grade+rise*(1+floor((z-first)/stride)))
      if(x< -6.731||x>9.457||z>15.31)return go(false)
      for(let [X,Z] of columns)if((x-X)**2+(z-Z)**2<.317)return go(false)
      if(x>=edge){
         if(z<4.425||z>8.194)return go(false)
         if(x<upper)return go(true,main+rise*(1+floor((x-edge)/stride)))
         return go(x<8.73-.143*(z-6.287)**2,deck)
      }
      if(z>10.391){
         if(z<11.779)return go(x> -4.41&&x< -2.752||x>1.677&&x<3.242)
         if(z>14.199&&abs(x+4.387)<.992)return go(false)
         return go(x> -5.944&&x<3.885)
      }
      if(z<4.187&&(x> -1.572||x< -5.357))return go(false)
      if(abs(x+.343)<2.38&&abs(z-6.266)<1.825)return go(false)
      if(z>8.924&&x> -1.363&&x<2.021)return go(false)
      if(abs(x+5.131)<.823&&abs(z-6.967)<1.311)return go(false)
      if(x< -5.981&&(z>8.862||z<5.119))return go(false)
      return go()
   }
   if(d<2.829){
      const opening=doors.findIndex(door=>abs(u-door)<.875)
      return pass(opening>=0,grade,[office,branch,capital][opening])
   }
   if(u< -7.103){
      const valid=u> -13.681&&u< -7.966&&d<15.446&&
         !(abs(u+9.812)<1.031&&abs(d-9.401)<2.461)&&
         !(u< -12.24&&d>4.213&&d<10.682)
      return pass(valid,grade,office)
   }
   const fits=()=>{
      if(u< -6.186||u>13.569||d>25.26)return false
      for(let [x,z] of caisson)if((u-x)**2+(d-z)**2<.259)return false
      if(u< -5.231&&d<9.102)return false
      if(d<5.057&&u>1.329&&u<9.556)return false
      if(abs(u-5.874)<3.427&&abs(d-6.562)<1.236)return false
      if(abs(u-5.884)<3.472&&abs(d-10.001)<1.438)return false
      if(abs(u+.598)<1.151&&abs(d-8.024)<1.343)return false
      if(abs(u+3.516)<1.058&&abs(d-11.758)<1.129)return false
      if(d>5.082&&d<12.936&&u>11.893)return false
      if(d>13.002&&d<14.111&&abs(u-5.991)<1.319||d>13.807&&d<17.638&&u> -1.217)return false
      if(d>18.604&&d<21.335&&abs(u-5.832)<4.922)return false
      if(d>23.096)for(let x of boothX)if(abs(u-x)<1.366)return false
      if(d>18.538&&u< -4.568)return false
      if(d>18.357&&u>11.587)return false
      return true
   }
   return pass(fits(),grade,d<10.013&&u< -1.688||d>17.446?branch:capital)
}
function roussSigns(k){
   if(k.shared.roussSigns)return k.shared.roussSigns
   const {T}=k,tiles={},rnd=k.rng(54155)
   const atlas=k.tex(1024,1024,c=>{
      const area=(id,x,y,w,h,paint,body)=>{
         tiles[id]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(paint){c.fillStyle=paint;c.fillRect(0,0,w,h)}
         c.textBaseline='middle';c.textAlign='center';body(w,h);c.restore()
      }
      function text(t,x,y,w,n,fill='#fff',font='Arial',style=''){
         c.fillStyle=fill;c.font=style+' '+n+'px '+font;c.fillText(t,x,y,w)
      }
      function disk(x,y,d,fill){
         c.fillStyle=fill;c.beginPath();c.arc(x,y,d,0,PI*2);c.fill()
      }
      function brand(w,h){
         c.save();c.scale(w/512,h/132)
         c.fillStyle='#cb202a';c.beginPath()
         c.moveTo(48,31);c.bezierCurveTo(370,-27,434,12,179,121)
         c.bezierCurveTo(369,24,315,6,48,31);c.fill()
         c.save();c.translate(17,0);c.transform(1,0,-.22,1,0,0)
         text('Capital',96,77,191,63,'#fff','Arial','bold')
         text('One',246,77,111,65,'#fff','Arial')
         c.restore();text('c a f é',416,88,154,43);c.restore()
      }
      area('inscription',0,0,1024,59,null,()=>{
         const name='CHARLES • BROADWAY • ROUSS'
         for(let i=0;i<name.length;i++){
            const x=(i+.5)*1024/name.length
            for(let [dx,dy,t] of [[1,-1,'#fcf4eb'],[-1,2,'#463d34'],[0,0,'#736458']]){
               text(name[i],x+dx,29+dy,36,43,t,'Arial','bold')
            }
         }
      })
      area('flag',0,59,512,132,'#13294c',brand)
      area('clear',512,59,512,132,null,brand)
      area('mono',0,191,359,96,null,()=>{
         for(let j=0;j<5;j++)text('MONOS'[j],45+67*j,49,58,62,'#fbf4e4')
      })
      area('branch',359,191,331,96,null,()=>{
         text('Capital One',168,39,301,48,'#fbf7f0','Arial','italic bold')
         text('B A N K I N G',167,78,213,24)
      })
      area('address',690,191,334,96,'#f0e4ca',()=>{
         text('5  5  5',167,48,228,75,'#54361e','Georgia')
      })
      area('menu',0,287,417,380,'#eeeadd',()=>{
         c.textAlign='left'
         text('COFFEE   /   VERVE',24,27,381,24,'#213559','Arial','bold')
         ;['Drip coffee','Espresso','Cortado','Cappuccino','Caffè latte','Mocha','Cold brew','Iced tea','Chai latte','Matcha'].forEach((s,j)=>{
            const y=71+j*29
            c.fillStyle='#8e8975';c.fillRect(24,y-16,367,1)
            text(s,25,y,194,19,'#19283c')
            text((3+.25*(j%4)).toFixed(2),274,y,46,15,'#3d352d')
            text((4+.25*(j%5)).toFixed(2),339,y,44,15,'#3d352d')
         })
      })
      area('laptop',417,287,276,181,'#12263d',()=>{
         c.fillStyle='#eeeedd';c.fillRect(4,7,268,166)
         c.fillStyle='#17263c';c.fillRect(4,7,268,22)
         text('NOTES',53,18,92,14,'#fff')
         for(let i=0;i<13;i++){
            c.fillStyle='#766b64';c.fillRect(24,47+i*8,109+117*rnd(),2)
         }
         c.fillStyle='#d69f81';c.fillRect(179,55,72,54)
         disk(225,71,11,'#fff2dd')
         c.fillStyle='#35404a';c.beginPath();c.moveTo(179,109);c.lineTo(199,83);c.lineTo(223,99);c.lineTo(251,89);c.lineTo(251,109);c.fill()
      })
      area('screen',417,468,276,199,'#243751',()=>{
         c.save();c.translate(61,13);brand(203,55);c.restore()
         text('Welcome',140,95,234,27)
         ;['English','Español'].forEach((s,j)=>{
            c.fillStyle='#eef2f4';c.fillRect(19+125*j,138,111,32)
            text(s,76+125*j,155,89,17,'#121428')
         })
      })
      area('coffee',693,287,331,380,'#eee4cf',(w,h)=>{
         c.fillStyle='#174969';c.fillRect(0,0,w,h)
         disk(143,197,136,'#ffeaca')
         c.strokeStyle='#f0ddbd';c.lineWidth=22;c.beginPath();c.arc(269,244,42,-1.8,2.2);c.stroke()
         const g=c.createRadialGradient(128,166,16,143,197,119)
         g.addColorStop(0,'#f5c68d');g.addColorStop(.84,'#a05c29');g.addColorStop(1,'#64381c')
         disk(143,197,114,g)
         for(let j=0;j<23;j++){
            c.strokeStyle=j%3?'#ebbe86':'#fff1d3';c.lineWidth=4
            c.beginPath();c.arc(143,161+j*4,91-j*3,.05+.071*j,PI-.05-.071*j);c.stroke()
         }
         text('V E R V E',166,32,206,31,'#fff2df','Arial','bold')
         text('COFFEE    /    SOHO',169,356,255,19,'#fff7df')
      })
      for(let j=0;j<3;j++)area('print'+j,341*j,667,341,357,'#223347',(w,h)=>{
         const g=c.createLinearGradient(0,0,0,h)
         g.addColorStop(0,['#304864','#6a7c89','#4f6585'][j])
         g.addColorStop(.7,['#edba94','#f0bc75','#d3a890'][j]);g.addColorStop(1,'#bf6c51')
         c.fillStyle=g;c.fillRect(0,0,w,h)
         disk(85+78*j,78,47,'#f4d698')
         for(let n=0;n<2;n++)for(let a=0;a<12;a++){
            const x=35*a-29*n,y=139+rnd()*84+n*47
            c.fillStyle=n?'#1f283d':'#744737';c.fillRect(x,y,38,h)
            c.fillRect(x-2,y-5,44,7)
            if(a%3===j){
               c.fillRect(x+8,y-61,24,53)
               c.fillRect(x+11,y-14,1,15);c.fillRect(x+27,y-14,1,15)
               c.beginPath();c.moveTo(x+6,y-61);c.lineTo(x+20,y-73);c.lineTo(x+34,y-61);c.fill()
            }
            for(let r=0;r<12;r++)for(let i=0;i<3;i++){
               c.fillStyle=rnd()<.73?'#f4d698':'#866963'
               c.fillRect(x+5+11*i,y+8+r*21,6,13)
            }
         }
         c.fillStyle='#241d27';c.fillRect(0,302,w,60)
         text(['B R O A D W A Y','M E R C E R','P R I N C E'][j],w*.5,329,292,23,'#fdf1dc','Georgia')
      })
   })
   const label=new T.MeshBasicMaterial({map:atlas,alphaTest:.426,toneMapped:false})
   const paper=new T.MeshStandardMaterial({map:atlas,alphaTest:.468,emissive:0x756a57,emissiveMap:atlas,roughness:.631})
   const porcelain=new T.MeshStandardMaterial({color:0xf7f2e8,emissive:0x5a5043,roughness:.526})
   const granite=new T.MeshStandardMaterial({color:0xc4b9a5,emissive:0x373331,roughness:.861})
   const steel=new T.MeshStandardMaterial({color:0x123059,emissive:0x111e38,metalness:.153,roughness:.546})
   return k.shared.roussSigns={label,paper,porcelain,granite,steel,tiles}
}
function cafePaper(k){
   if(k.shared.roussPaper)return k.shared.roussPaper
   const {T}=k,ink='#182641',rand=k.rng(59521)
   const map=k.tex(512,512,c=>{
      c.textAlign='center';c.textBaseline='middle'
      const labels=['CROISSANT','LEMON TART','ALMOND','RASPBERRY','PAIN AU CHOCOLAT','BRIOCHE']
      for(let i=0;i<6;i++){
         c.save();c.translate(i%3*170,Math.floor(i/3)*78)
         c.fillStyle='#f7f1e3';c.fillRect(0,0,170,78)
         c.fillStyle=ink;c.fillRect(0,0,170,4)
         c.font='bold 17px Arial';c.fillText(labels[i],85,26,149)
         c.font='13px Georgia';c.fillText('BAKERY    /    '+(4+.5*(i%4)).toFixed(2),85,54,136);c.restore()
      }
      c.save();c.translate(0,156)
      c.fillStyle='#f2dfc0';c.fillRect(0,0,256,133)
      c.fillStyle=ink;c.fillRect(4,4,248,125);c.fillStyle='#efddc2';c.fillRect(7,7,242,119)
      c.fillStyle=ink;c.font='bold 34px Georgia';c.fillText('V E R V E',128,55,218)
      c.font='16px Georgia';c.fillText('C O F F E E    /    S O H O',128,96,228);c.restore()
      const g=c.createLinearGradient(256,155,512,288)
      for(let [i,t] of [[0,'#402f1d'],[.31,'#aa805a'],[.42,'#705336'],[.63,'#906342'],[1,'#1d1613']])g.addColorStop(i,t)
      c.fillStyle=g;c.fillRect(256,156,256,133)
      for(let i=0;i<143;i++){
         c.fillStyle=i%3?'#401b111e':'#ffd5a123'
         c.fillRect(256+256*rand(),156,1+rand(),133)
      }
      const f=c.createLinearGradient(0,307,512,397)
      for(let [i,t] of [[0,'#4b5358'],[.04,'#808990'],[.13,'#dddcd9'],[.31,'#fcf8ee'],
         [.37,'#d2d2cc'],[.69,'#837e72'],[.9,'#d8d4ca'],[.95,'#a39e91'],[1,'#504e49']])f.addColorStop(i,t)
      c.fillStyle=f;c.fillRect(0,289,512,223)
      for(let i=0;i<490;i++){
         c.fillStyle=i%2?'#33302b13':'#ffffff38';c.fillRect(0,289+rand()*222,512,.36+rand())
      }
   })
   const paper=new T.MeshStandardMaterial({map,emissive:0x9a8c79,emissiveMap:map,roughness:.51})
   const cinnamon=new T.MeshStandardMaterial({color:0xc27531,emissive:0x643214,roughness:.841})
   const saffron=new T.MeshStandardMaterial({color:0xe6a756,emissive:0x924f1d,roughness:.761})
   return k.shared.roussPaper={paper,cinnamon,saffron}
}
function terraceTile(k){
   if(k.shared.monosTile)return k.shared.monosTile
   const r=k.rng(5492),{T}=k
   const sheet=k.tex(512,512,c=>{
      c.fillStyle='#633723';c.fillRect(0,0,512,512)
      for(let i=0;i<16;i++)for(let j=0;j<5;j++){
         const x=i*32,y=j*102.4
         const n=(12*r())|0
         const tone='rgb('+(173+n)+','+(123+n)+','+(91+n)+')'
         const g=c.createLinearGradient(x,y,x+31,y)
         g.addColorStop(0,'#cc9d76');g.addColorStop(.054,'#d9a885')
         g.addColorStop(.134,tone);g.addColorStop(.887,tone)
         g.addColorStop(.966,'#946047');g.addColorStop(1,'#69402c')
         c.fillStyle=g;c.fillRect(x+.51,y+.62,31.45,101.34)
         c.fillStyle='#ffd3ab64';c.fillRect(x+1,y+.84,30,1)
         c.fillStyle='#79412370';c.fillRect(x+.7,y+100.23,30,1.4)
         for(let k=0;k<65;k++){
            c.fillStyle=k%3?'#2f160f14':'#fff6e815';c.fillRect(x+.4+r()*29,y+r()*102.4,.35+r(),.16+.82*r())
         }
      }
   })
   const endGrain=k.tex(512,512,c=>{
      c.fillStyle='#53331f';c.fillRect(0,0,512,512)
      for(let j=0;j<9;j++)for(let i=0;i<9;i++){
         const x=i*57,y=j*57
         c.save();c.beginPath();c.rect(x+.47,y+.65,56,56);c.clip()
         c.fillStyle=['#865332','#af7542','#8f5b3e','#784631','#b67241'][floor(5*r())];c.fillRect(x,y,57,57)
         c.translate(x+57*r(),y+57*r());c.scale(.9+.187*r(),1.27)
         for(let n=0;n<19;n++){
            c.strokeStyle=n%3?'#32160f1b':'#ffe3c42b';c.beginPath();c.arc(0,0,n*3.8+.5*r(),0,PI*2);c.stroke()
         }
         c.restore()
      }
   })
   for(let t of [sheet,endGrain])t.wrapS=t.wrapT=T.RepeatWrapping
   const material=(map,emissive,roughness)=>new T.MeshStandardMaterial({map,emissiveMap:map,emissive,roughness})
   const relief=material(sheet,0x947862,.737)
   const platform=material(sheet,0xb69577,.689)
   const siding=material(sheet,0x715c49,.821)
   const floorboards=material(endGrain,0x85735e,.392)
   const leather=new T.MeshStandardMaterial({color:0x754329,emissive:0x412919,roughness:.533})
   return k.shared.monosTile={relief,platform,siding,floorboards,leather}
}
function build(k,q,lod){
   const {T,box:B,plane:P,group:G,rod:R}=k,near=!lod,eco=k.eco
   const Q=tools(k),{plane,frame,m,e,v,oval,turned,actor}=Q
   const metal=0x776950,bronze=0x5d4731,stone=0xd6ccb5,light=0xf7eedc
   const brick=k.finish('redbrick'),glass=k.finish('glass'),pane=k.finish(near?'shopglass':'glass')
   const rear=fn=>G(.75,0,-depth,PI,fn),orientation=-Math.atan(.75/depth)
   const ring=[[-14.794,-.337],[14.792,-.337],[15.513,-64.714],[-14.012,-64.714]]
   const roofY=42.614,low=lod===2?-.121:6.065
   const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
   const wall=new T.ExtrudeGeometry(shape,{depth:roofY-low-.067,bevelEnabled:false})
   wall.rotateX(-H).translate(0,low,0)
   k.add(wall,brick)
   for(let s of pair){
      B(.38+s*14.531,3.041,-depth*.5,.381,6.437,depth-.072,brick,orientation)
      B(.375+s*14.577,roofY+.194,-depth*.5,.349,.521,depth-.651,0x765248,orientation)
   }
   const roof=lod===2?null:window.CityLandmarkRoofs?.(k,lod,true)
   if(roof?.plate(ring,roofY+.017,1007576,{type:3,year:1890}))roof.finish()
   else B(.381,roofY-.047,-depth*.501,29.309,.132,64.426,slate,orientation)
   if(lod===2){
      B(0,20.197,-.212,29.55,40.737,.392,glass)
      B(0,41.691,.051,29.747,1.862,1.014,stone)
      for(let i=-2;i<=2;i++)B(bay*i,20.28,-.018,1.209,41.016,.773,stone)
      for(let j=0;j<9;j++)B(0,10.591+j*3.822,.039,29.56,1.433,.559,stone)
      for(let x of [-10.596,10.596])B(x,44.614,-4.071,4.753,4.595,7.477,stone)
      return
   }
   let A,S,M,F,C,g,U,L
   const decal=(key,x,y,z,w,h,a=0,b=0,c=0,material=A.label)=>plane(material,x,y,z,w,h,a,b,c,A.tiles[key])
   const front=stoneFront(k,near)
   const shade=(x,y,z,w,d)=>plane(M.shade,x,y,z,w,d,0,-H)
   function materials(){
      A=roussSigns(k)
   }
   function finishes(){
      if(near){S=springGraphics(k);M=glazing(k);F=salonMetal(k);g=springKit(k,S)}
   }
   function shaft(x,a,b,z,r,t){
      if(!near){
         B(x,(a+b)*.5,z,2*r,b-a,2*r,t)
         return
      }
      R(x,a,z,x,b,z,r,t,eco?6:10)
      R(x,a+.043,z,x,a+.278,z,r*1.37,t,8)
      R(x,b-.163,z,x,b-.058,z,r*1.293,t,8)
      B(x,b-.056,z,r*2.968,.157,r*2.917,t)
      if(!eco){
         R(x,a+.279,z,x,a+.318,z,r*1.579,t,9)
         R(x,b-.283,z,x,b-.219,z,r*1.169,t,9)
      }
   }
   function pier(X,a,b,w,rough,capital){
      const y=(a+b)*.5,h=b-a,t=rough?A.granite:A.porcelain
      B(X,y,.088,w,h,.674,t)
      if(near){
         const count=rough?14:8
         for(let j=0;j<count;j++){
            B(X,a+(j+.5)*h/count,.34,w+(j%2?.012:.061),h/count-(rough?.062:.025),
               rough?.485:.279,j%4===3?rough?0xb8aa95:0xe7dece:t)
         }
      }
      if(capital){
         const l=rough?.694:.463
         B(X,b-.493*l,.228,w+.024,.849*l,.778,t)
         B(X,b+.023,.293,w+.237,.143,.972,t)
         B(X,b-.86*l,.309,w+.126,.084,.914,t)
         if(near)for(let j=-1;j<=1;j++){
            const u=X+.294*w*j
            oval(u,b-.344*l,.648,.117*w,.248*l,.101,light)
            if(!eco)for(let s of pair)B(u+s*.109*w,b-.551*l,.699,.057,.334*l,.071,stone,0,0,-.513*s)
         }
      }
   }
   function upperFront(){
      const y0=10.949,rise=3.793
      B(0,25.943,-.263,29.573,31.421,.279,glass)
      B(0,10.683,.084,29.569,.859,.694,A.porcelain)
      B(0,10.951,.244,29.676,.203,.922,stone)
      for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
         const a=y0+2*j*rise,w=abs(i)===2?1.219:1.114
         pier(bay*i,a,a+2*rise-.173,w,false,true)
      }
      for(let j=0;j<8;j++){
         const a=y0+j*rise,b=a+rise
         B(0,a+.196,-.011,29.358,.614,.717,A.porcelain)
         B(0,a+.497,.169,29.51,.091,.919,0xe4d8c2)
         B(0,b-.122,.056,29.456,.274,.709,A.porcelain)
         if(j%2===1){
            B(0,b-.243,.214,29.479,.157,.872,stone)
            if(near)B(0,b-.047,.242,29.495,.064,.946,light)
         }
         for(let x of bays){
            for(let t of pair)shaft(x+t*.972,a+.472,b-.148,.096,.123,A.porcelain)
            for(let i=-1;i<=1;i++){
               const u=x+1.953*i,y=(a+b)*.5+.131
               B(u,y,-.024,1.86,.088,.196,metal)
               if(near){
                  for(let s of pair)B(u+s*.878,y,-.048,.069,3.086,.167,bronze)
                  B(u,b-.399,-.036,1.826,.178,.139,soot)
                  if(((j+3)*23+round(u*29))%11===2){
                     const h=.242+.117*(j%4)
                     B(u,b-.489-h*.5,-.085,1.666,h,.041,0x928879)
                  }
               }
            }
         }
      }
      B(0,41.463,.063,29.672,.693,.84,A.porcelain)
      B(0,41.92,.247,29.901,.315,1.307,stone)
      B(0,42.17,.421,30.023,.214,1.471,A.porcelain)
      B(0,42.357,.473,30.046,.142,1.577,0xd6c6ab)
      for(let j=0;j<39;j++){
         const x=(j-19)*.748
         B(x,41.565,.466,.368,.402,.903,A.porcelain)
         if(near)B(x,41.421,.412,.209,.197,.596,metal)
      }
      for(let X of [-10.568,10.568])G(X,42.387,0,0,()=>{
         const gable=new T.Shape([[-2.516,0],[-2.516,2.029],[0,5.193],[2.516,2.029],[2.516,0]].map(p=>new T.Vector2(...p)))
         k.add(new T.ExtrudeGeometry(gable,{depth:7.418,bevelEnabled:false}),A.porcelain,m.makeTranslation(0,0,-7.618))
         B(0,1.511,-.174,2.291,1.654,.254,glass)
         for(let s of pair){
            const a=-s*.69
            B(s*1.272,3.618,-3.873,.182,4.39,8.119,slate,0,0,-a)
            B(s*1.312,3.577,-.024,.223,4.459,.507,light,0,0,-a)
            B(s*1.298,1.338,.013,.212,2.548,.436,stone)
         }
         B(0,2.418,.131,3.156,.284,.771,A.porcelain)
         B(0,1.313,.018,.079,2.128,.265,bronze)
         if(near)front.crest(0,3.174,.117,.911,light,stone)
      })
   }
   function mercerLoft(){rear(()=>{
      B(0,24.321,-.221,29.509,36.489,.53,brick)
      for(let j=0;j<10;j++){
         const a=6.283+j*3.546,t=a+3.027,top=j===9
         for(let i=0;i<4;i++){
            const x=bays[i]
            B(x,a+.123,.164,6.977,.293,.453,0x775949)
            B(x,t,.119,6.957,.163,.387,0x755848)
            if(i===0){
               for(let s=-1;s<=1;s++)B(x+s*2.066,a+1.642,.067,1.153,2.586,.065,0x895349)
               continue
            }
            for(let j=-1;j<=1;j++){
               const u=x+j*2.097
               B(u,a+1.561,.088,1.396,2.496,.143,glass)
               B(u,a+1.656,.186,1.382,.083,.171,metal)
               B(u,a+1.562,.173,.052,2.458,.127,soot)
               if(near)B(u,a+.256,.236,1.562,.127,.442,0x8f7664)
               if(top){
                  front.arc(u,t-.636,.172,1.482,.608,.189,.338,oxide,near?9:5)
                  R(u,t-.702,.243,u,t-.233,.243,.031,soot,5)
               }
            }
         }
      }
      for(let i=-2;i<=2;i++)B(i*bay,24.368,.156,.621,36.499,.411,brick)
      B(0,42.127,.241,29.837,.592,.806,0x85533a)
      B(0,42.493,.338,29.91,.236,.934,0xa57856)
      for(let j=0;j<39;j++)B((j-19)*.748,41.743,.419,.219,.236,.472,0x98674d)
   })}
   function party(){
      // A short return with inset lights is visible over 547 Broadway.
      for(let j=0;j<5;j++){
         const y=25.091+3.731*j
         for(let d of [2.117,8.91,13.147,17.384,21.621,25.858,30.095,34.332]){
            G(-14.778+d*.0112,y,-d,-H+orientation,()=>{
               B(0,0,.051,1.506,2.531,.141,0x7b5f4f)
               B(0,0,.138,1.294,2.271,.07,glass)
               B(0,.197,.197,1.343,.079,.103,metal)
               B(0,-1.212,.246,1.673,.191,.557,stone)
               if(d<3)for(let s of pair)B(.919*s,.023,.058,.472,3.514,.368,A.porcelain)
            })
         }
      }
   }
   function flag(x){
      G(x,7.267,.486,0,()=>{
         R(0,-.601,.021,0,.821,2.117,.043,metal,8)
         R(0,.713,2.104,0,-1.427,2.104,.017,bronze,7)
         oval(0,.821,2.117,.082,.091,.082,A.porcelain)
         for(let i=0;i<10;i++){
            const w=.169,z=.519+i*w,y=-1.168+.113*i,u=.063*sin(2.815*z)
            B(u,y,z,.032,2.057,w+.016,night,-.176*cos(2.815*z))
            for(let s of pair){
               const c=1-(i+.5)/10
               const lo=s===1?c-.05:1-c-.05
               const [a,b,A0,B0]=A.tiles.flag
               const U=a+lo*(A0-a)
               plane(A.label,u+.025*s,y,z,.176,.687,H*s-.176*cos(2.815*z),0,0,[U,b,U+(A0-a)*.101,B0])
            }
         }
      })
   }
   function streetFront(){
      B(0,10.064,.123,29.572,.748,.654,A.granite)
      B(0,10.477,.212,29.773,.213,.871,stone)
      B(0,9.601,.147,29.742,.206,.829,light)
      decal('inscription',.017,10.023,.468,28.932,.646,0,0,0,A.paper)
      for(let i=-2;i<=2;i++){
         pier(i*bay,-.147,9.451,1.354,true,true)
         B(i*bay,.326,.29,1.463,.781,.838,granite)
         B(i*bay,.774,.266,1.51,.197,.891,A.granite)
         if(i>-2&&i<2)flag(i*bay)
      }
      for(let j=0;j<4;j++){
         const X=bays[j]
         G(X,0,0,0,()=>{
            B(0,7.618,-.219,5.894,3.911,.168,glass)
            for(let s of pair)shaft(.972*s,5.48,9.613,.031,.13,A.porcelain)
            B(0,7.564,-.072,5.946,.073,.19,bronze)
            B(0,5.222,-.168,5.829,.448,.158,stone)
            B(0,4.911,.071,5.797,.19,.474,A.porcelain)
            B(0,5.637,.056,5.722,.156,.516,A.porcelain)
            if(near)for(let i=0;i<22;i++){
               const x=(i-10.5)*.253
               if(eco)B(x,5.321,.149,.097,.637,.113,light)
               else turned('baluster',[[.105,0],[.105,.069],[.066,.071],[.084,.154],[.063,.285],
                  [.049,.407],[.093,.481],[.052,.496],[.064,.532],[.103,.55],[.103,.603]],x,4.982,.161,A.porcelain,7)
            }
            const opening=j===0||j===1||j===3,entry=j===3?1.746:0
            const w=5.712,y=3.126
            for(let s of pair)B(s*2.851,2.366,.021,.129,4.839,.421,A.porcelain)
            B(0,y,-.059,w,.123,.223,A.porcelain)
            B(0,4.734,-.052,w,.158,.286,A.porcelain)
            P(0,3.936,-.086,w,1.501,pane)
            if(opening&&near){
               g.door(entry,grade,2.169,y-grade,-.959,A.porcelain,true,F.chrome)
               B(entry,3.009,-.541,2.341,.129,1.136,A.porcelain)
               for(let s of pair){
                  const left=entry+s*1.124,right=s*2.816,X=(left+right)*.5,d=abs(left-right)
                  B(left,y*.5,-.028,.087,y,.129,A.porcelain)
                  B(left,y*.5,-.421,.053,y,.966,pane)
                  if(d>.151){
                     P(X,1.829,-.067,d,2.521,pane)
                     B(X,.358,-.096,d,.577,.253,light)
                     B(X,.68,.013,d,.112,.267,A.porcelain)
                     B(X,.083,-.016,d,.118,.267,A.porcelain)
                  }
               }
            }else{
               B(0,.376,-.073,w,.716,.241,A.porcelain)
               B(0,.736,.024,w,.127,.271,light)
               P(0,1.953,-.091,w,2.306,pane)
               for(let s of pair)B(.941*s,1.882,-.032,.059,2.582,.143,A.porcelain)
            }
            if(j===3)decal('clear',-1.086,2.111,.012,2.826,.777)
            if(j===2){
               for(let n=0;n<3;n++)decal('print'+n,(n-1)*1.602,1.914,-.379,1.289,1.416)
               decal('flag',.013,3.958,.035,3.141,.912)
            }
            if(j===1)decal('branch',.011,3.881,.031,2.996,.797)
            if(j===0){
               B(0,3.965,-.116,5.517,1.617,.321,bronze)
               decal('address',0,3.939,.062,2.142,.743)
            }
         })
      }
   }
   function mercerFront(){rear(()=>{
      const y=5.89
      B(0,y,.194,29.439,.616,.811,A.porcelain)
      B(0,y+.337,.418,29.63,.112,1.194,light)
      B(0,y-.396,.417,29.681,.11,1.201,stone)
      B(0,y-.533,1.925,29.547,.13,.241,A.porcelain)
      if(near)plane(M.pane,.001,y-.367,1.078,29.601,1.849,0,-H+.128)
      for(let x=-14;x<=14;x++){
         B(x,y-.38,1.076,.072,.111,1.973,light,0,.131)
         if(x%7===0){
            R(x,9.732,.176,x,5.369,1.993,.036,A.porcelain,8)
            R(x,5.362,1.998,x,5.819,1.831,.047,metal,6)
            B(x,9.748,.269,.187,.323,.353,light)
         }
      }
      if(near)for(let n=-55;n<=55;n++){
         const x=.267*n
         R(x,5.61,.117,x,5.45,1.973,.021,A.porcelain,5)
         B(x,5.297,1.943,.075,.081,.154,light)
      }
      for(let i=-2;i<=2;i++){
         const x=i*bay
         B(x,2.659,-.094,.722,5.661,.849,light)
         for(let s of pair){
            B(x+s*.297,2.793,.342,.148,5.431,.204,A.porcelain)
            B(x+s*.292,.738,.396,.22,1.563,.231,stone)
         }
         for(let h of [.341,.756,1.481,1.623,4.576,5.394])B(x,h,.064,.941,.101,1.057,A.porcelain)
      }
      for(let j=0;j<4;j++)G(bays[j],0,0,0,()=>{
         for(let s of pair){
            if(j===3&&s===1)continue
            const x=s*1.095
            shaft(x,-.139,5.574,.054,.161,A.porcelain)
            B(x,.732,.074,.419,1.64,.563,A.porcelain)
            B(x,1.456,.091,.481,.129,.614,light)
         }
         B(0,3.131,-.02,6.612,.179,.381,A.porcelain)
         P(0,4.327,-.064,6.637,2.222,pane)
         if(j===0){
            B(0,2.718,-.241,6.893,5.762,.216,0xaaa494)
            for(let s of pair)B(2.128*s,2.695,-.041,.148,5.459,.179,stone)
            return
         }
         if(j===1){
            if(near)g.door(0,grade,2.173,3.048,-.139,A.porcelain,true,F.chrome)
            else P(0,1.532,-.127,2.112,2.959,glass)
            for(let s of pair){
               B(2.14*s,.665,-.236,2.109,1.423,.277,A.porcelain)
               P(2.14*s,2.243,-.156,2.102,1.693,pane)
               B(2.141*s,1.299,-.022,2.171,.187,.431,light)
            }
            decal('mono',.021,4.131,-.022,1.916,.539)
         }else if(j===2){
            B(0,.587,-.158,6.603,1.314,.237,A.porcelain)
            P(0,2.131,-.092,6.642,1.93,pane)
            B(0,1.181,-.039,6.612,.212,.369,light)
         }else{
            B(-1.862,.633,-.236,2.71,1.416,.338,A.porcelain)
            P(-1.862,2.193,-.138,2.713,1.902,pane)
         }
      })
      if(!near)return
      G(11.583,0,0,0,()=>{
         for(let s of pair){
            B(1.597*s,2.811,-2.002,.277,5.891,4.243,A.porcelain)
            R(1.391*s,.937,-.153,1.391*s,deck+.839,-2.921,.034,A.porcelain,8)
            for(let j=0;j<8;j++){
               const v=-.271-(j+.5)*.329,h=grade+(j+1)*rise
               R(1.391*s,h,v,1.391*s,h+.861,v,.041,light,7)
            }
         }
         for(let j=0;j<8;j++){
            const h=grade+(j+1)*rise
            B(0,h-.153,-.271-(j+.5)*.329,3.049,.306,.329,stone)
            B(0,h-.03,-.269-j*.329,3.047,.061,.059,A.porcelain)
         }
         B(0,deck-.146,-3.593,3.11,.292,1.379,A.porcelain)
         B(0,3.164,-4.174,3.594,5.501,.23,0x4a3c31)
         g.door(0,deck,2.66,2.593,-3.924,A.porcelain,false,F.chrome)
         B(0,4.032,-3.904,3.173,.223,.353,A.porcelain)
      })
   })}
   function cafeShell(){
      B(.047,grade-.108,-13.136,28.839,.216,26.317,0xb6a08c)
      plane(C.chips,3.588,grade+.005,-13.077,21.255,26.125,0,-H,0,[0,5.398,4.424,0])
      B(.044,4.766,-13.05,28.978,.256,25.844,S.cream)
      B(3.701,2.478,-25.983,21.428,5.11,.211,S.cream)
      for(let x of [-6.934,14.187]){
         B(x,2.351,-13.092,.419,4.858,26.369,S.plaster)
         B(x,4.362,-13.167,.609,.133,25.569,S.warm)
         B(x,.163,-13.143,.504,.202,25.751,stone)
      }
      for(let z of [5.426,11.251,16.212,22.198]){
         B(3.554,4.452,-z,21.022,.418,.778,S.cream)
         B(3.701,4.587,-z+.442,20.432,.062,.113,S.light)
         for(let x of [-3.501,3.036,9.738,12.717]){
            B(x,4.43,-z+.531,.216,.147,.105,soot)
            for(let side of pair)B(x+.065*side,4.346,-z+.531,.046,.031,.071,S.light)
            plane(M.halo,x,4.281,-z+.564,.544,.449,0,H)
            plane(M.halo,x,.08,-z+.128,3.911,4.242,0,-H)
         }
      }
      for(let [x,z] of caisson){
         const accent=z>15&&z<17
         shaft(x,grade,4.434,-z,.211,accent?A.steel:S.cream)
         for(let y of [.514,1.065,1.479,3.831])R(x,y,-z,x,y+.048,-z,.241,accent?A.steel:A.porcelain,12)
      }
      // The bank side gets its own timber reveal and inset screens.
      G(-6.831,grade,-6.024,H,()=>{
         B(0,1.961,.124,7.01,4.091,.204,oak)
         P(0,1.979,.241,6.916,3.969,C.wood)
         for(let j=0;j<3;j++){
            const u=(j-1)*1.69
            B(u,1.209,.33,1.341,2.445,.531,A.steel)
            B(u,1.124,.645,1.009,2.252,.251,0x414953)
            B(u,1.453,.782,.811,.646,.167,ink)
            decal('screen',u,1.453,.877,.712,.543)
            B(u,1.022,.831,.972,.104,.413,S.steel)
            B(u,.717,.796,.618,.144,.104,night)
            B(u,.714,.862,.431,.043,.037,F.chrome)
            for(let s of pair)B(u+s*.621,1.291,.626,.033,2.166,.084,S.light)
         }
         B(0,3.024,.298,5.976,.933,.147,A.steel)
         decal('branch',0,3.018,.388,3.136,.782)
      })
      for(let z of [11.232,14.605,17.954]){
         G(-6.696,grade,-z,H,()=>{
            B(0,1.91,.123,2.101,1.872,.179,S.pearl)
            decal('print'+(round(z)*8%3),0,1.925,.223,1.774,1.574,0,0,0,A.paper)
            frame(0,1.921,.237,2.11,1.879,.094,F.dark,.047)
            B(0,3.146,.386,1.711,.064,.118,F.gold)
            B(0,3.099,.431,1.616,.031,.066,S.light)
            plane(M.halo,0,2.692,.337,2.335,1.786)
         })
      }
      for(let z of [5.913,9.209,12.572]){
         G(13.817,grade,-z,-H,()=>{
            B(0,2.167,.094,3.224,4.343,.154,C.wood)
            B(0,2.081,.23,2.601,2.561,.137,S.cream)
            decal('print'+round(z)%3,0,2.089,.319,2.349,2.323,0,0,0,A.paper)
            frame(0,2.09,.349,2.615,2.589,.176,F.dark,.059)
            B(0,3.842,.228,2.769,.07,.176,S.warm)
            plane(M.halo,0,3.369,.489,2.946,2.991)
         })
      }
      for(let z of [8.723,15.117,21.363])for(let x of [-2.374,3.983,10.385]){
         for(let s of pair){
            const u=x+.128*s
            B(u,4.617,-z,.082,.059,.193,soot)
            B(u,4.574,-z,.054,.035,.147,S.light)
         }
      }
   }
   function cup(x,y,z,paper=false){
      if(paper){
         turned('takeout',[[.033,.001],[.043,.132],[.044,.146],[.04,.15],[.033,.034]],x,y,z,S.cream,10)
         R(x,y+.149,z,x,y+.164,z,.046,ink,10)
         R(x,y+.048,z,x,y+.102,z,.042,0xaf8258,10)
      }else{
         turned('cup',[[.034,.019],[.067,.089],[.062,.103],[.057,.099],[.032,.015]],x,y,z,S.pearl,13)
         R(x,y+.005,z,x,y+.019,z,.093,S.steel,12)
         R(x,y+.077,z,x,y+.088,z,.059,0x9a693c,12)
         if(!eco){
            oval(x,y+.09,z,.034,.002,.021,0xf3e7ca)
            oval(x+.071,y+.063,z,.027,.024,.011,S.cream)
         }
      }
   }
   function laptop(x,y,z,a){
      G(x,y,z,a,()=>{
         B(0,.009,0,.351,.017,.247,F.chrome)
         B(0,.019,-.037,.295,.009,.126,0x252328)
         for(let n=-2;n<=2;n++)B(0,.025,-.037+n*.022,.29,.004,.002,S.steel)
         B(0,.132,-.153,.347,.222,.013,S.steel,0,-.244)
         decal('laptop',0,.135,-.143,.329,.202,0,-.244)
         B(0,.131,-.164,.052,.027,.008,S.light,0,-.244)
      })
   }
   function chair(x,z,a,seat=0){
      G(x,grade,z,a,()=>{
         const tint=seat?0x81766b:0x958374
         B(0,.426,0,.503,.097,.473,tint)
         for(let s of pair)for(let t of pair){
            R(.228*s,.017,.209*t,.194*s,.403,.17*t,.023,metal,7)
         }
         for(let i=-2;i<=2;i++){
            const u=.137*i,X=.198*1.71*sin(u*3.124),Z=-.199+.372*(1-cos(u*3.124))
            B(X,.594,Z,.158,.322,.069,tint,-u*3.124,-.129)
         }
      })
      if(seat)actor(x,z,a,'diner',.471,grade,true)
   }
   function stool(x,z,a){
      G(x,grade,z,a,()=>{
         R(0,.716,0,0,.79,0,.207,bordeaux,17)
         for(let s of pair){
            R(s*.161,.024,0,s*.134,.716,0,.02,0x85232b,6)
            R(s*.166,.019,-.142,s*.162,.018,.141,.02,0x85232b,6)
            R(s*.14,.201,0,s*.149,.21,.182,.016,0x85232b,6)
         }
         R(-.149,.21,.181,.149,.21,.181,.017,0x85232b,7)
      })
   }
   function smallTable(x,z,index){
      G(x,grade,z,0,()=>{
         R(0,.007,0,0,.043,0,.34,F.chrome,14)
         R(0,.038,0,0,.747,0,.047,slate,8)
         R(0,.723,0,0,.773,0,.521,index%2?S.pearl:0x91664b,20)
         cup(.176,.778,.232,index!==1)
         cup(-.197,.778,-.181)
         if(!eco)B(.15,.788,-.158,.12,.019,.187,0xf4e3bf,.221)
         shade(0,.018,0,1.681,1.836)
      })
      for(let s of pair)chair(x,z+.812*s,s>0?PI:0,index===0&&s===1)
   }
   function cafeSeats(){
      const y=grade
      B(5.864,1.081,-3.539,6.967,.11,.862,C.wood)
      for(let x of [2.596,9.117])B(x,.559,-3.581,.119,1.025,.707,C.wood)
      for(let i=0;i<6;i++){
         const x=3.171+i*1.106
         stool(x,-4.421,0)
         if(i%2===0)cup(x-.077,1.139,-3.473,true)
      }
      B(5.882,.458,-6.548,.319,.819,.45,C.wood)
      B(5.896,.871,-6.556,5.529,.091,1.163,C.wood)
      for(let side of pair){
         B(5.885+2.411*side,.459,-6.553,.119,.741,.979,C.wood)
         for(let j=0;j<4;j++){
            const x=3.871+1.341*j
            G(x,grade,-6.537+1.009*side,side>0?PI:0,()=>{
               B(0,.459,0,.502,.069,.496,stone)
               for(let s of pair){
                  R(s*.225,.026,-.236,s*.225,.028,.219,.017,F.chrome,6)
                  R(s*.225,.027,.218,s*.225,.437,.202,.017,F.chrome,6)
                  R(s*.225,.423,-.187,s*.225,.732,-.226,.017,F.chrome,6)
               }
               B(0,.704,-.214,.477,.237,.067,0xd4af78,0,-.105)
               if(!eco)for(let i=-6;i<=6;i++){
                  B(.032*i,.71,-.175,.006,.209,.011,0x976649,0,-.113)
               }
            })
            if((j+side+4)%3===0)laptop(x,.922,-6.528+.289*side,side===1?0:PI)
            if(j%3!==1)cup(x+.319,.921,-6.528+.263*side,j%2===0)
         }
      }
      actor(5.21,-7.562,.11,'diner',.494,grade)
      actor(6.571,-5.539,3.195,'diner',.494,grade)
      B(5.884,.318,-10.821,6.347,.529,.844,C.wood)
      B(5.857,.664,-11.181,6.303,.983,.129,0x986032)
      for(let j=0;j<6;j++){
         const x=3.268+j*1.037
         B(x,.486,-10.754,1.026,.178,.681,0xb57542)
         B(x,.809,-11.067,1.021,.617,.148,0xa76538,0,-.111)
      }
      for(let j=0;j<3;j++){
         const x=3.732+j*2.141
         B(x,.817,-9.978,1.906,.064,.826,j===2?0x534b44:0x625848)
         B(x,.456,-9.979,.11,.69,.314,F.chrome)
         B(x,.097,-9.977,.984,.074,.62,soot)
         for(let s of pair)chair(x+.416*s,-9.142,PI-.049*s,j===1&&s===-1)
         cup(x+.287,.852,-10.21)
         cup(x-.611,.852,-9.872,true)
         if(j)laptop(x+.461,.851,-9.861,.014)
         B(x-.394,.859,-10.154,.223,.017,.148,linen,.37)
      }
      actor(6.361,-10.744,.029,'diner',.522,grade,true)
      actor(3.991,-10.743,-.153,'diner',.522,grade,true)
      actor(3.226,-9.187,3.039,'diner',.471,grade,true)
      B(12.904,1.163,-8.995,.856,.115,6.395,S.pearl)
      for(let d of [6.822,11.099])B(13.044,.574,-d,.438,1.115,.106,night)
      for(let i=0;i<6;i++){
         stool(12.199,-6.381-i*1.047,H)
         if(i===1||i===4)cup(12.863,1.227,-6.448-i*1.053,true)
      }
      shade(5.897,.072,-6.63,8.938,3.94)
      shade(5.863,.073,-10,8.534,4.273)
      smallTable(-.598,-8.024,0);smallTable(-3.516,-11.758,1)
   }
   function pantry(){
      B(6.421,2.275,-17.122,14.853,4.721,.533,A.steel)
      B(6.469,1.968,-16.76,14.651,3.31,.117,book)
      for(let n=0;n<79;n++)B(-.806+n*.187,2.098,-16.692,.006,3.013,.022,0x294464)
      B(6.327,4.011,-15.753,14.994,.538,3.422,A.steel)
      B(6.342,3.706,-15.794,14.778,.075,3.297,0x243651)
      B(6.423,3.478,-16.473,14.44,.042,.155,S.light)
      for(let j=0;j<3;j++){
         const x=.091+j*1.073
         B(x,2.61,-16.513,1.021,1.246,.077,S.pearl)
         decal('menu',x,2.616,-16.463,.978,1.164)
      }
      for(let y of [1.617,2.303,2.997]){
         B(8.294,y,-16.502,9.432,.073,.473,A.steel)
         B(8.301,y-.033,-16.199,9.306,.018,.048,S.warm)
         for(let i=0;i<9;i++){
            const x=4.156+1.011*i
            if(i%3===0){
               for(let s of pair){
                  B(x+.136*s,y+.206,-16.435,.219,.323,.176,0xb7804b,.168*s)
                  B(x+.123*s,y+.227,-16.331,.137,.123,.016,linen)
                  B(x+.136*s,y+.381,-16.436,.223,.036,.098,F.gold)
               }
            }else if(i%3===1){
               R(x,y+.041,-16.42,x,y+.277,-16.42,.116,S.pearl,9)
               if(y<2.83)for(let j=0;j<6;j++){
                  const a=j*1.119
                  oval(x+.089*cos(a),y+.325,-16.374+.09*sin(a),.06,.203,.046,j%2?jade:0x486f45,a,.418)
               }
            }else{
               for(let j=-1;j<=1;j++)cup(x+.213*j,y+.046,-16.375)
            }
         }
      }
      for(let x of [1.139,4.631,8.123,11.615]){
         R(x,3.094,-14.93,x,3.738,-14.93,.023,soot,7)
         R(x,3.086,-14.93,x,3.31,-14.93,.079,A.steel,7)
         R(x,3.069,-14.93,x,3.126,-14.93,.064,S.light,9)
         plane(M.halo,x,3.059,-14.917,.368,.453,0,H)
      }
      B(6.478,.63,-14.758,14.688,1.113,1.194,A.steel)
      B(6.451,1.208,-14.733,14.725,.131,1.287,S.pearl)
      B(6.463,.173,-14.139,14.594,.166,.155,F.chrome)
      B(6.48,1.119,-14.116,14.624,.019,.03,S.light)
      for(let j=0;j<11;j++)B(-.218+j*1.319,.662,-14.131,.027,.876,.065,night)
      for(let x of [1.432,3.147]){
         B(x,1.317,-14.701,.409,.079,.305,soot)
         B(x,1.479,-14.688,.43,.339,.081,book,0,-.232)
         decal('screen',x,1.486,-14.631,.385,.279,0,-.23)
      }
      for(let i=0;i<4;i++)cup(3.667+i*.196,1.276,-14.385,true)
      // Stacked cups, twin steam wands, four portafilters and a grinder.
      G(10.743,1.273,-14.772,0,()=>{
         B(0,.081,0,1.87,.147,.714,F.chrome)
         B(0,.351,-.193,1.825,.579,.383,ink)
         B(0,.534,.037,1.964,.293,.698,F.chrome)
         B(0,.576,.394,1.803,.101,.043,book)
         for(let side of pair){
            R(.791*side,.478,.102,.813*side,.292,.363,.023,F.chrome,7)
            R(.813*side,.292,.363,.926*side,.196,.373,.022,F.chrome,7)
         }
         for(let i=0;i<4;i++){
            const x=(i-1.5)*.388
            R(x,.446,.167,x,.308,.186,.061,F.chrome,8)
            R(x,.347,.167,x+.068,.348,.414,.022,ink,6)
            cup(x,.166,.199)
            for(let j=0;j<2;j++)cup(x,.689+j*.087,-.028)
         }
      })
      B(9.146,1.545,-14.713,.459,.521,.557,F.chrome)
      turned('grinder',[[.091,.001],[.169,.178],[.194,.452],[.181,.479]],9.147,1.795,-14.725,walnut,14)
      R(9.147,2.239,-14.725,9.147,2.284,-14.725,.202,ink,12)
      // Glass cabinet. Crescent-shaped viennoiserie, almond flakes,
      // glazed fruit tarts and individual paper labels on the tray lip.
      G(6.162,1.281,-14.709,0,()=>{
         B(0,.049,0,3.228,.086,.89,night)
         for(let s of pair){
            plane(M.pane,s*1.594,.411,0,.837,.776,s*H)
            for(let z of [-.397,.434])B(s*1.588,.404,z,.033,.796,.032,F.chrome)
         }
         plane(M.pane,0,.421,.46,3.168,.744)
         plane(M.pane,0,.824,.013,3.186,.858,0,-H)
         const curl=new T.LatheGeometry([[0,-.124],[.018,-.117],[.022,-.088],[.043,-.081],[.031,-.067],
            [.054,-.049],[.058,-.029],[.048,-.021],[.067,-.014],[.07,.012],[.053,.031],[.062,.041],
            [.033,.067],[.042,.073],[.032,.092],[.017,.107],[0,.126]].map(q=>new T.Vector2(...q)),eco?5:8)
         const p=curl.getAttribute('position')
         for(let i=0;i<p.count;i++){
            const a=p.getY(i)/.135
            p.setXYZ(i,p.getX(i)*.74,p.getY(i),p.getZ(i)+.082*a*a)
         }
         curl.computeVertexNormals();curl.rotateZ(H)
         for(let j=0;j<3;j++){
            const y=.101+.343*j
            if(j===0)B(0,y,0,3.207,.022,.827,slate)
            else plane(M.pane,0,y,0,3.172,.852,0,-H)
            B(0,y,.422,3.173,.031,.041,F.chrome)
            B(0,y-.022,.379,3.149,.016,.019,S.light)
            plane(M.halo,0,y-.044,.014,3.066,1.287,0,H)
            if(j===2)continue
            for(let i=0;i<5;i++){
               const x=(i-2)*.598,id=(i+3*j)%6
               B(x,y+.026,-.037,.536,.027,.629,0x534032)
               B(x,y+.047,-.037,.518,.018,.608,0xf1e0c4)
               if(id%2===0){
                  for(let n=0;n<(eco?1:3);n++){
                     const X=x-.074+.07*n,Z=.131-n*.18
                     k.add(curl,id===2?L.saffron:L.cinnamon,m.makeRotationY(.27*n-.232).setPosition(X,y+.109,Z))
                     if(!eco)for(let l=-1;l<=1;l++)B(X+.047*l,y+.146,Z+.014*l*l,.032,.006,.015,id===2?linen:brown,.191*l,0,-l*.242)
                  }
               }else for(let s of pair)for(let t of pair){
                  const u=x+.119*s,z=.114*t-.033
                  R(u,y+.052,z,u,y+.101,z,.092,L.saffron,9)
                  R(u,y+.103,z,u,y+.12,z,.085,id===1?0xfcc848:linen,12)
                  if(id===1){
                     oval(u-.034,y+.127,z,.029,.011,.012,0x6c7928)
                     oval(u+.023,y+.129,z+.006,.024,.021,.027,0xe5ac39)
                  }else if(id===3){
                     for(let n=0;n<4;n++)oval(u+.034*cos(n*H),y+.137,z+.033*sin(n*H),.029,.036,.028,red)
                  }else{
                     oval(u,y+.119,z,.078,.059,.083,L.cinnamon)
                     if(!eco)for(let n=0;n<5;n++)B(u+.042*cos(n),y+.16,z+.044*sin(n),.029,.014,.012,linen,.22*n)
                  }
               }
               const X=id%3*170,Y=floor(id/3)*78
               B(x,y+.067,.329,.189,.097,.014,S.pearl,0,-.278)
               plane(L.paper,x,y+.074,.343,.188,.09,0,-.278,0,[(X+1)/512,1-(Y+1)/512,(X+168)/512,1-(Y+76)/512])
            }
         }
      })
      B(5.982,.558,-13.731,1.904,.989,.617,C.wood)
      B(5.978,1.083,-13.706,1.942,.074,.682,S.pearl)
      for(let j=-2;j<=2;j++){
         const x=5.981+j*.361
         for(let l=0;l<(j%2?1:2);l++){
            G(x,1.118+l*.106,-13.671,.074*j+.027*l,()=>{
               B(0,.051,0,.294,.099,.33,0xb6895b)
               B(0,.089,0,.301,.037,.342,0xdaab78)
               B(0,.043,0,.111,.128,.352,night)
               plane(L.paper,0,.115,0,.166,.079,0,-H,0,[.002,.692,.497,.44])
            })
         }
      }
      actor(2.387,-15.705,.217,'clerk',0,grade)
      actor(10.594,-15.731,-.062,'clerk',0,grade)
      actor(1.527,-13.221,3.174,'browse',0,grade)
      shade(6.115,.073,-14.617,17.776,3.915)
   }
   function bankSeats(){
      for(let x of boothX){
         G(x,grade,-24.39,0,()=>{
            B(0,1.816,-.934,3.007,3.844,.482,C.wood)
            B(0,1.917,-.632,2.861,3.523,.212,A.steel)
            B(0,.41,-.081,2.407,.739,1.077,0x714530)
            B(0,.623,.066,2.327,.321,.997,0xab6b3e)
            B(0,2.157,-.391,1.769,1.69,.134,S.cream)
            decal('print'+abs(round(x*9)%3),.019,2.168,-.306,1.603,1.548,0,0,0,A.paper)
            B(0,3.559,-.317,2.764,.057,.209,S.light)
            plane(M.halo,0,3.176,-.291,2.933,1.337)
         })
      }
      B(5.827,.829,-19.948,8.671,.138,1.036,C.wood)
      for(let x of [2.186,5.717,9.342])B(x,.457,-19.941,.147,.764,.824,C.wood)
      for(let i=0;i<5;i++){
         const x=2.682+i*1.533
         if(i%2===0)laptop(x,.904,-19.639,.052)
         cup(x+.281,.907,-20.083,true)
         chair(x,-19.075,PI,i===2)
         chair(x,-20.863,0,i===0)
      }
      for(let z of [19.996,22.286]){
         B(-5.592,1.537,-z,.961,2.987,2.231,S.plaster)
         B(-5.008,1.571,-z,.23,1.479,1.81,night)
         decal('screen',-4.869,1.571,-z,1.641,1.21,H)
      }
      for(let z of [18.976,21.831,24.618]){
         B(12.811,.531,-z,1.239,.918,2.416,A.steel)
         B(12.788,1.009,-z,1.453,.089,2.478,S.steel)
         B(12.848,1.481,-z,.123,.608,.988,ink)
         decal('screen',12.767,1.483,-z,.913,.569,-H)
      }
      actor(13.684,-21.776,-1.544,'desk',0,grade)
      actor(3.891,-21.031,0,'diner',.473,grade,true)
   }
   function officeLobby(){G(-10.596,grade,0,0,()=>{
      B(-.042,2.311,-15.973,7.469,4.942,.4,C.wood)
      for(let s of pair){
         B(3.331*s,2.211,-8.261,.354,4.771,15.717,C.wood)
         B(3.144*s,.135,-8.318,.103,.257,14.325,F.dark)
         B(3.103*s,4.317,-8.313,.168,.084,14.428,S.warm)
         for(let i=0;i<3;i++){
            G(3.048*s,1.971,-4.886-i*3.119,-s*H,()=>{
               B(0,0,0,1.974,2.243,.124,S.pearl)
               decal('print'+i,0,.017,.077,1.776,2.051,0,0,0,A.paper)
               frame(0,0,.097,1.958,2.271,.158,F.gold,.057)
               plane(M.halo,0,1.036,.213,2.315,1.386)
            })
         }
         B(1.331*s,1.483,-15.675,2.431,2.961,.189,F.dark)
         B(1.341*s,1.471,-15.531,2.102,2.792,.134,F.chrome)
         B(1.334*s,1.462,-15.441,.031,2.793,.053,bronze)
         B(1.336*s,2.792,-15.394,.389,.049,.046,S.light)
      }
      B(.819,.561,-9.429,1.538,1.111,4.223,C.wood)
      B(.806,1.113,-9.404,1.623,.111,4.288,S.pearl)
      B(1.124,1.247,-8.991,.197,.139,.311,F.chrome)
      B(1.127,1.447,-8.991,.058,.379,.587,night,0,0,.178)
      cup(.961,1.171,-8.123,true)
      B(.697,1.179,-8.189,.283,.033,.33,brown,.09)
      B(.713,1.201,-8.207,.249,.016,.307,linen,.117)
      shade(.753,.023,-9.466,2.611,6.517)
      B(.793,.807,-7.284,1.026,.407,.057,F.dark)
      decal('address',.793,.803,-7.246,.909,.314)
      B(-2.527,.316,-7.476,.922,.572,5.121,0x5c3721)
      for(let j=0;j<4;j++)B(-2.523,.549,-5.693-1.213*j,.872,.214,1.181,0x8d624e)
      actor(2.119,-8.961,-1.617,'desk',0,0)
      actor(-2.41,-9.332,1.452,'diner',.636,0)
      for(let z of [3.836,7.389,12.165]){
         R(0,3.312,-z,0,4.628,-z,.043,F.dark,8)
         for(let i=-2;i<=2;i++){
            const u=.541*i
            R(0,3.347,-z,u,3.111,-z,.019,F.gold,6)
            oval(u,3.117,-z,.139,.161,.14,S.light)
            plane(M.halo,u,3.107,-z,.697,.719)
         }
         plane(M.halo,0,.013,-z,4.443,4.817,0,-H)
      }
   })}
   function terrace(){rear(()=>{
      // The iron columns continue to the white ceiling inside the
      // elliptical opening. The stepped brick gallery is one level lower.
      B(.996,5.846,-7.854,16.308,.213,15.413,S.cream)
      B(-7.121,2.923,-8.141,.213,5.854,16.346,U.siding)
      for(let x of [-6.075,6.116]){
         B(x,4.537,-2.097,1.969,.173,4.077,U.relief)
         plane(M.halo,x,5.716,-1.965,3.617,5.317,0,H)
      }
      B(-6.621,.363,-1.79,.972,.717,3.65,U.relief)
      B(-7.011,4.858,-10.723,.412,.165,10.611,U.relief)
      B(9.813,3.002,-10.571,.218,5.771,13.172,U.siding)
      B(1.216,3.197,-15.793,17.427,5.256,.228,U.siding)
      B(7.648,2.738,-1.874,.193,5.958,4.018,U.siding)
      B(6.87,3.225,-3.814,5.876,5.117,.167,U.relief)
      B(-3.532,grade-.123,-(first-.035)*.5,4.224,.246,first+.035,U.platform)
      for(let j=0;j<4;j++){
         const y=grade+(j+1)*rise,z=-first-(j+.5)*stride
         B(entry,y-.197,z,4.276,.394,stride,U.platform)
         B(entry,y-.022,z+.168,4.201,.037,.022,U.relief)
      }
      for(let s of pair){
         const x=entry+1.966*s
         R(x,grade+.866,-first+.328,x,grade+.868,-first+.018,.023,F.chrome,7)
         R(x,grade+.868,-first+.018,x,main+.884,-landing-.014,.023,F.chrome,8)
         R(x,main+.884,-landing-.014,x,main+.879,-landing-.361,.024,F.chrome,8)
         R(x,grade,-first+.309,x,grade+.871,-first+.309,.022,F.chrome,7)
         R(x,main,-landing-.344,x,main+.869,-landing-.344,.022,F.chrome,7)
         B(entry+s*2.632,main*.5,-1.832,1.016,main,3.634,U.relief)
      }
      B(1.957,.352,-1.853,5.064,.705,3.598,U.platform)
      B(-1.289,main-.262,-9.642,11.556,.524,11.971,U.platform)
      B(6.88,.626,-2.064,4.772,1.252,3.735,U.relief)
      B(6.586,.778,-11.925,4.195,1.556,6.552,U.siding)
      B(8.593,deck-.292,-6.215,5.419,.584,4.652,U.platform)
      for(let j=0;j<4;j++){
         const x=edge+(j+.5)*stride,h=main+(j+1)*rise
         B(x,h-.171,-6.19,stride,.342,4.761,U.platform)
         B(x-.169,h-.018,-6.183,.023,.029,4.666,U.relief)
      }
      for(let z of [-4.266,-8.341]){
         R(edge-.392,main+.844,z,edge,main+.838,z,.024,F.chrome,7)
         R(edge,main+.841,z,upper,deck+.872,z,.026,F.chrome,7)
         R(upper,deck+.872,z,upper+.354,deck+.868,z,.028,F.chrome,7)
         R(edge-.39,main,z,edge-.39,main+.847,z,.022,F.chrome,7)
         R(upper+.334,deck,z,upper+.334,deck+.876,z,.022,F.chrome,7)
      }
      // The cut-out follows the curve around the two front and two
      // rear posts. Preserve the tile grain along the lip of the oculus.
      const shape=new T.Shape()
      shape.moveTo(-7.111,.141);shape.lineTo(7.349,.141);shape.lineTo(7.349,3.853)
      shape.lineTo(9.852,3.853);shape.lineTo(9.852,15.976);shape.lineTo(-7.111,15.976);shape.closePath()
      const oculus=new T.Path()
      oculus.absellipse(.474,5.501,6.878,4.586,0,2*PI,false,0)
      shape.holes.push(oculus)
      const slot=new T.Path()
      slot.moveTo(-5.976,12.489);slot.lineTo(-5.976,14.766);slot.lineTo(2.421,14.766);slot.lineTo(2.421,12.489);slot.closePath()
      shape.holes.push(slot)
      const fascia=new T.ExtrudeGeometry(shape,{depth:.359,bevelEnabled:false,curveSegments:32})
      fascia.rotateX(-H).translate(0,4.108,0)
      k.add(fascia,U.siding)
      const n=eco?48:88
      for(let j=0;j<n;j++){
         const a=2*PI*(j+.5)/n
         const x=.474+6.852*cos(a),z=-5.501+4.561*sin(a)
         const t=atan2(-4.561*cos(a),-6.852*sin(a)),w=2*PI/n*hypot(6.852*sin(a),4.561*cos(a))
         B(x,4.282,z,w+.011,.378,.057,U.relief,t)
      }
      B(-1.768,4.456,-13.582,8.621,.078,2.454,S.light)
      for(let [x,d] of columns){
         const floor=x>5?deck:main
         shaft(x,floor,5.897,-d,.208,A.porcelain)
         R(x,floor+.002,-d,x,floor+.237,-d,.257,S.cream,16)
         R(x,floor+.163,-d,x,floor+.211,-d,.356,A.porcelain,16)
         for(let y of [floor+.381,floor+1.214,floor+1.568,5.124])R(x,y,-d,x,y+.041,-d,.224,S.cream,12)
         if(!eco)for(let j=0;j<4;j++){
            const a=j*H
            B(x+.251*sin(a),floor+.151,-d+.251*cos(a),.127,.283,.159,S.cream,a)
            B(x+.251*sin(a),floor+.207,-d+.251*cos(a),.053,.081,.208,F.chrome,a)
         }
      }
      for(let d of [3.913,8.692])B(.386,5.654,-d,14.439,.176,.351,S.plaster)
      for(let [x,d] of [[-.614,5.569],[-3.227,4.891],[3.749,4.698],[.147,7.933]]){
         plane(M.halo,x,5.663,-d,7.884,5.085,0,H)
      }
      for(let [x,d] of [[-6.573,6.735],[-4.752,9.995],[.445,10.347],[2.677,11.392],
         [4.148,9.969],[7.791,6.118],[-4.929,11.781],[2.131,15.121],[-2.052,15.203]]){
         for(let s of pair){
            R(x+s*.124,4.174,-d,x+s*.127,3.887,-d+.031,.059,night,8)
            R(x+s*.127,3.901,-d+.032,x+s*.128,3.864,-d+.042,.052,S.light,7)
         }
         plane(M.halo,x,(x>5?deck:main)+.028,-d,2.716,2.661,0,-H)
      }
      if(!eco)for(let z of [-5.188,-7.671]){
         R(7.401,5.521,z,7.394,5.821,z,.034,light,8)
         R(7.378,5.509,z,7.725,5.531,z,.047,S.light,8)
      }
      // Inside face of the raised, curved southern display.
      for(let j=0;j<21;j++){
         const t=-2.527+5.054*j/21,T=t+5.054/21
         const x=9.121-.143*t*t,X=9.121-.143*T*T,z=-6.287+t,Z=-6.287+T
         const a=atan2(z-Z,X-x),w=hypot(X-x,Z-z)
         G((x+X)*.5,deck,(z+Z)*.5,a,()=>{
            const face=(lo,hi,z,material)=>B(0,(lo+hi)*.5,z,w+.029,hi-lo,.219,material)
            if(j===0||j===20){face(-.201,2.989,.014,U.siding);return}
            face(-.176,.983,.021,U.siding)
            face(1.759,2.995,.013,U.siding)
            face(.969,1.77,-.227,brown)
            plane(L.paper,0,1.363,-.104,w+.018,.762,0,0,0,[.507,.692,.994,.446])
            B(0,1.019,.008,w+.031,.104,.612,walnut)
            B(0,1.769,.014,w+.035,.097,.566,walnut)
            B(0,1.687,.075,w+.025,.026,.059,S.warm)
         })
      }
      B(6.415,deck+.339,-3.967,3.418,.683,.901,U.relief)
      B(6.448,deck+.708,-3.998,3.403,.072,.832,C.wood)
   })}
   function niche(x,z,a,w,h,y,count){
      G(x,y,z,a,()=>{
         B(0,h*.5,-.138,w-.053,h-.053,.19,walnut)
         plane(L.paper,0,h*.5,-.028,w-.153,h-.151,0,0,0,[.503,.693,.998,.441])
         frame(0,h*.5,.082,w,h,.544,brown,.079)
         for(let j=0;j<count;j++){
            const Y=h/count*j,T=Y+h/count
            B(0,Y+.036,.119,w-.155,.071,.538,walnut)
            B(0,T-.095,.212,w-.133,.029,.063,S.warm)
            plane(M.halo,0,T-.217,.048,w*1.447,.714)
         }
      })
   }
   function chamber(){rear(()=>{
      // A pair of paths into the walnut-lined rear room.
      B(-.836,main+.889,-10.977,3.237,2.114,.588,U.siding)
      B(.094,2.352,-11.182,2.667,3.686,.663,U.siding)
      B(-1.678,3.831,-11.025,1.892,.661,.792,U.siding)
      B(-5.864,2.281,-11.134,2.183,3.717,.93,U.siding)
      B(4.191,2.153,-11.138,1.18,3.971,.854,U.siding)
      B(-.572,3.858,-11.177,12.638,.752,.911,U.siding)
      for(let x of [-4.571,-2.507,1.475,3.498]){
         B(x,2.246,-11.116,.264,3.719,1.206,U.siding)
      }
      niche(-.501,-10.625,0,2.924,1.905,1.422,3)
      niche(-5.928,-10.443,0,1.578,1.854,1.389,3)
      B(-5.12,main+.456,-7.013,1.051,.919,2.017,U.relief)
      B(-5.123,main+.928,-7.013,.931,.047,1.877,C.wood)
      P(-1.227,main+.009,-13.576,9.441,3.979,U.floorboards,0,-H)
      for(let x of [-3.431,.329,2.906]){
         const w=x<0?2.238:1.793
         niche(x,-15.572,0,w,2.164,1.229,3)
      }
      B(-6.424,2.277,-13.703,.345,3.767,4.197,U.siding)
      B(4.271,2.281,-13.785,.293,3.742,4.012,U.siding)
      niche(-6.234,-13.579,H,2.814,1.723,1.391,2)
      niche(4.113,-13.479,-H,2.492,1.654,1.403,2)
      B(-4.384,main+.481,-14.846,1.127,.963,1.179,U.platform)
      B(-4.385,main+.987,-14.847,.983,.058,1.038,C.wood)
      for(let s of pair)for(let i=0;i<8;i++){
         const angle=(i+.5)*PI/16
         B(-1.002+s*(4.132+sin(angle)*1.137),2.361,-14.385-cos(angle)*1.178,.282,3.539,.219,
            U.siding,-s*angle)
      }
   })}
   function rounded(key,w,h,d,r){
      if(Q.mesh[key])return Q.mesh[key]
      const p=new T.Shape(),x=.5*w,y=.5*h
      p.moveTo(-x+r,-y);p.lineTo(x-r,-y);p.quadraticCurveTo(x,-y,x,-y+r)
      p.lineTo(x,y-r);p.quadraticCurveTo(x,y,x-r,y);p.lineTo(-x+r,y)
      p.quadraticCurveTo(-x,y,-x,y-r);p.lineTo(-x,-y+r);p.quadraticCurveTo(-x,-y,-x+r,-y)
      const solid=new T.ExtrudeGeometry(p,{depth:d,bevelEnabled:true,bevelSize:.009,bevelThickness:.012,
         bevelSegments:1,curveSegments:eco?2:3})
      solid.translate(0,0,-d*.5)
      return Q.mesh[key]=solid
   }
   function valise(x,y,z,a,index){
      const tones=[0x887971,0x333948,0x74665e,0xbbac9c,0x6a645c,0x5d504d]
      const color=tones[index%tones.length],h=index%3===0?.691:index%3===1?.526:.584
      const w=h*.639,d=h*.392
      const polished=index%3===0?F.chrome:F.dark
      G(x,y,z,a,()=>{
         const cy=h*.5+.071
         k.add(rounded('valise'+index%3,w,h,d,.063),color,m.makeTranslation(0,cy,0))
         for(let s of pair){
            B(0,cy,s*(d*.5+.017),w-.079,h-.084,.015,color)
            if(index%3===0)plane(L.paper,0,cy,s*(d*.5+.026),w-.072,h-.076,s>0?0:PI,0,0,[.012,.431,.981,.012])
            for(let i=0;i<9;i++){
               const y=.157+(.747*h/8)*i
               B(0,y,s*(d*.5+.033),w-.062,.009,.011,index%3?color:polished)
            }
            B(s*(w*.5+.012),cy,0,.019,h-.068,.024,polished)
            B(s*(w*.5+.019),cy+.059,0,.021,.093,.046,polished)
            for(let j of pair){
               const X=s*w*.387,Z=j*d*.393
               B(X,.061,Z,.061,.057,.043,slate)
               R(X-.025,.036,Z,X+.025,.036,Z,.038,ink,8)
            }
            R(.069*s,h+.066,0,.069*s,h+.109,0,.013,polished,6)
         }
         B(0,h+.113,0,.163,.019,.041,soot)
         B(0,cy+.011,d*.5+.052,.076,.033,.008,0x383330)
         decal('mono',0,cy+.011,d*.5+.059,.071,.019)
         if(index===1){
            for(let s of pair)R(s*.072,h+.061,-.049,s*.072,h+.389,-.049,.011,F.chrome,7)
            B(0,h+.391,-.049,.177,.036,.041,soot)
         }
         if(index===0||index===3){
            R(.115,h+.136,.013,.176,h-.028,.075,.007,brown,6)
            B(.183,h-.051,.113,.089,.128,.021,0xb16a3d,.377,.181,.177)
         }
         shade(0,.009,.011,.779,.603)
      })
   }
   function caseBag(x,y,z,a,index){
      const tint=[0xc99056,0xb17943,0x674436,0xd6a47b,0x83563f][index%5]
      G(x,y,z,a,()=>{
         k.add(rounded('tote',.344,.213,.143,.029),tint,m.makeTranslation(0,.119,0))
         for(let s of pair){
            B(.091*s,.141,.091,.029,.151,.017,brown)
            B(.089*s,.179,.106,.024,.031,.018,F.gold)
            R(.085*s,.202,.093,.049*s,.329,.084,.011,brown,6)
            R(.085*s,.202,-.088,.049*s,.329,-.087,.011,brown,6)
         }
         for(let n of pair)R(-.059,.33,n*.086,.058,.33,n*.086,.011,brown,6)
      })
   }
   function luggage(){rear(()=>{
      // Leather seating wraps around the single raised carry-on.
      B(-.354,main+.127,-6.245,4.271,.251,3.079,U.relief)
      B(-.353,main+.434,-6.258,2.399,.426,1.416,U.platform)
      B(-.353,main+.656,-6.258,2.128,.036,1.193,C.wood)
      for(let j=0;j<2;j++)for(let s of pair){
         const x=-.351-.61+j*1.218
         k.add(rounded('pad1',1.171,.221,.734,.033),U.leather,
            m.makeTranslation(x,main+.373,-6.24+1.11*s))
         const t=-.361+s*1.672
         k.add(rounded('pad2',1.413,.221,.883,.032),U.leather,
            m.makeRotationY(H).setPosition(t,main+.372,-6.249+(j-.5)*1.475))
      }
      valise(-.356,main+.682,-6.24,H-.352,0)
      shade(-.354,main+.017,-6.257,7.746,5.754)
      for(let x of [-5.866,.227,3.841]){
         shade(x,main+.023,-10.393,5.771,1.713)
         shade(x,main+.027,-15.11,4.128,2.183)
      }
      shade(-6.433,main+.022,-7.298,2.475,9.912)
      shade(4.436,main+.015,-6.338,1.734,6.617)
      shade(8.873,deck+.022,-6.169,1.957,5.613)
      shade(-5.069,main+.031,-7.012,2.591,3.71)
      // Three display tiers, rising toward the long rear brick wall.
      for(let j=0;j<3;j++){
         const z=-9.247-j*.455
         B(.297,main+.115+j*.112,z,2.933,.228+.226*j,.461,U.relief)
         valise(.296+(j-1)*.884,main+.234+j*.225,z,-.23+j*.218,j+1)
      }
      valise(-4.381,main+1.029,-14.839,.348,2)
      valise(-5.071,main+.946,-7.506,H-.18,1)
      caseBag(-5.161,main+.948,-6.682,H,1)
      caseBag(8.621,deck+1.078,-5.678,-H,3)
      caseBag(8.589,deck+1.078,-6.89,-H+.239,0)
      for(let j=0;j<3;j++){
         for(let x of [-.394,-5.891])caseBag(x+.239*sin(j*2+x),1.506+j*(x< -3?.618:.635),-10.428,.147*cos(x*j),j+2)
         for(let [i,x] of [-3.426,.331,2.897].entries()){
            caseBag(x-.299*sin(i+j*1.61),1.315+j*.721,-15.419,.277*(i-1),j+i)
         }
      }
      for(let j=0;j<2;j++){
         caseBag(-6.063,1.485+j*.862,-13.308-.523*j,H,2+j)
         caseBag(3.881,1.489+j*.837,-13.802-.251*j,-H,4+j)
      }
      // An observer by the side niche, out of the centre path.
      actor(-5.731,-7.826,1.57,'clerk',0,main)
      actor(7.811,-7.206,1.436,'browse',0,deck)
   })}
   const jobs=[materials,finishes,upperFront,streetFront,mercerLoft,mercerFront,party]
   if(near)jobs.push(function ceramic(){C=ceilingAtelier(k)},cafeShell,cafeSeats,
      function paper(){L=cafePaper(k)},pantry,bankSeats,officeLobby,
      function tile(){U=terraceTile(k)},terrace,chamber,luggage)
   phases(k,...jobs)
}
register({name:'sohoRouss',bin:'1007576',x:X0,z:Z0,a:H,w:30.483,d:depth,h:height,num:555,
   whole:true,entry:12.342,door:2.169,label:capital,level,walk:()=>undefined,valid:()=>undefined,
   threshold:(u,v)=>level(u,v)?.valid,build})
window.SohoCapital={seat:{site:'sohoRouss',x:8.279,z:-9.144,eye:6.4+grade+1.189,
   yaw:-.321,pitch:-.109,fov:71,gate:[9.891,-9.126,6.4+grade],name:'Capital One Café · SoHo'}}
}

// 543 Broadway / 114 Mercer Street. A narrow ten-storey loft with a 2025
// through store. Retain both street wall alignments and the change in level.
{
const X0=147.786,Z0=-210.3,height=38.832,depth=65.072,grade=.057
const width=7.563,delta=.75,skew=delta/depth,orientation=-Math.atan(skew)
const entry=-2.166,west=-.271,westX=delta-west,first=-1.146,stride=.298,rise=.176125
const deck=8*rise,ledge=first+stride*8,gate=48.187
const elevation=d=>grade+min(1,max(0,(d-1.574)/(gate-1.574)))*(deck-grade)
const icon=['Crocs','543 Broadway'],exp=['Crocs EXP','114 Mercer Street']
const bodega=['Jibbitz Market','Crocs · SoHo']
const green=0xadce47,pine=0x1c3935,stone=0xdecfb3,starch=0xf8f5ee,peach=0xd18d51
const grey=0x8a867f,flint=0x423e38,tabac=0x5a311f,copper=0xbf5e21
const bench=[[.119,13.173],[-.224,23.741],[1.673,32.596]]
function level(u,v){
   if(u< -3.832||u>4.584||v>.647||v< -depth-1.184)return
   const d=-v,x=u-skew*d,z=depth-d
   const pass=(valid=true,feet=elevation(d),label=d>gate?exp:d>25.061&&d<39.041?bodega:icon)=>({valid,feet,label})
   if(z<2.178){
      if(abs(u-westX)>.591)return pass(false)
      return pass(true,rise*max(0,min(8,1+floor((z-first)/stride))))
   }
   if(x< -3.002||x>3.001)return pass(false)
   if(z<6.048)return pass(x>-.917&&x<2.932)
   if(d>gate+.346){
      if(d<49.156)return pass(abs(x-.081)<1.319)
      if(x>2.481&&d>51.127&&d<57.498)return pass(false)
      if(x< -2.172&&d>50.112)return pass(false)
      if(d>53.263&&d<55.731&&abs(x-.261)<.889)return pass(false)
      return pass()
   }
   if(d>gate-.492)return pass(abs(x-.081)<1.319)
   if(d<2.341)return pass(abs(u-entry)<.525)
   if(d<9.23&&x>.707||d<16.941&&x>1.424)return pass(false)
   if(x< -2.749||x>2.639)return pass(false)
   if(d>4.861&&d<8.923&&abs(x+.382)<.809)return pass(false)
   for(let [a,b] of bench)if(abs(x-a)<.702&&abs(d-b)<1.619)return pass(false)
   if(d>16.423&&d<19.291&&abs(x+.105)<1.278)return pass(false)
   if(x>1.738&&d>26.082&&d<30.631)return pass(false)
   if(d>34.492&&d<38.269&&abs(x-.037)<1.326)return pass(false)
   if(d>40.541&&d<42.716&&abs(x+.381)<.861)return pass(false)
   if(d>43.257&&d<47.654&&x>1.399)return pass(false)
   return pass()
}

// The footwear in the rails shares a relief mesh. The front row, launch
// plinths and EXP samples use full solid soles and perforated uppers.
const palette=[0xf0ebdc,0xdac9be,0xe7b6bb,0xf18b9e,0xb4184e,0xc075b5,0x85639a,0x905285,
   0xb7e3db,0x6dbad0,0x397a93,0x385b95,0x173970,0x20232b,0xc6baa8,0x798160,
   0x867469,0x624a3d,0x41382e,0x232525,0x99c73c,0xeee1a0,0xf59443,0xcd3925]
function emblems(k){
   if(k.shared.clogSigns)return k.shared.clogSigns
   const T=k.T,tiles={},rnd=k.rng(543111)
   const texture=k.tex(1024,1024,c=>{
      function tile(key,x,y,w,h,bg,fn){
         tiles[key]=[(x+1)/1024,1-(y+1)/1024,(x+w-1)/1024,1-(y+h-1)/1024]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
         fn(w,h);c.restore()
      }
      function type(s,x,y,w,n,t='#181819',weight='bold'){
         c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+n+'px Arial'
         c.fillStyle=t;c.fillText(s,x,y,w)
      }
      function dot(x,y,r,t){
         c.fillStyle=t;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
      }
      tile('crocs',0,0,353,116,null,()=>type('crocs',177,41,341,133,'#fff','900'))
      tile('blade',354,0,253,116,'#fff',()=>type('crocs',127,47,217,89,'#90bd38','900'))
      tile('exp',608,0,326,116,'#fefdfa',()=>{
         type('crocs',101,51,172,75);type('EXP',244,58,93,48,'#393638','normal')
      })
      tile('address',935,0,89,116,'#171817',()=>type('114',44,57,76,49,'#dbd3b9','normal'))
      tile('market',0,116,645,91,'#2d4137',()=>{
         for(let i=0;i<129;i++){c.fillStyle='#ffffff47';c.fillRect(2+i*5,6,2,79)}
         type('24 NYC BODEGA',325,51,612,83,'#101f17','900')
         type('24 NYC BODEGA',320,46,612,83,'#b4e047','900')
      })
      tile('menu',646,116,378,91,'#86b644',()=>type('JIBBITZ  MARKET',189,47,358,45,'#fbffec'))
      let labels=['NEW DROP','SPORT','CLASSIC','KIDS','CLOGS','SANDALS','COLLECTIONS','JIBBITZ™']
      labels.forEach((s,i)=>tile('bar'+i,256*(i%4),207+floor(i/4)*61,256,61,'#f8f8f5',()=>type(s,128,32,224,31)))
      tile('wall',0,329,298,193,'#342e27',()=>{
         for(let j=0;j<4;j++)for(let i=0;i<7;i++){
            let x=i*42+3,y=j*46+5
            const t=['#f0e9dd','#d2971d','#b41544','#7abe88','#24768e','#bd6323','#98728b','#a1292b'][floor(rnd()*8)]
            c.fillStyle=t;c.fillRect(x,y,37,42)
            c.fillStyle='#fff9';c.fillRect(x+1,y,34,3)
            dot(x+19,y+16,11,'#eee3be');dot(x+19,y+16,6,t)
            type(['NYC','SOHO','FRESH','STAR','C S','LOVE'][floor(rnd()*6)],x+18,y+34,32,8,'white')
         }
      })
      tile('charms',298,329,351,193,'#fdfbf8',()=>{
         for(let j=0;j<5;j++)for(let i=0;i<9;i++){
            let x=21+38.4*i,y=21+37.5*j
            c.fillStyle='#2b2626';c.fillRect(x-17,y-16,34,32)
            const t=['#fed6c5','#9effc9','#76b2ea','#ff7378','#e5ed45'][floor(rnd()*5)]
            for(let v=0;v<7;v++)dot(x-11+rnd()*22,y-11+rnd()*22,4,t)
            type(['★','✚','!','♥','▲','♦','1'][floor(rnd()*7)],x,y,22,23,'#f5ead7')
         }
      })
      tile('peg',650,329,374,193,'#edece5',()=>{
         for(let j=0;j<12;j++)for(let i=0;i<23;i++)dot(11+i*16,9+j*16,1.33,'#826e5d')
      })

      // Original posters. Four colorways double as the digital window.
      const colors=[['#267ed0','#fff8de','#adc73c'],['#ed7331','#f8afc7','#ba183c'],
         ['#b0dd8c','#213c38','#ffefad'],['#20232a','#f7f3e8','#b5a68e']]
      colors.forEach(([bg,top,ink],i)=>tile('print'+i,i*256,522,256,327,bg,()=>{
         c.save();c.translate(123,160);c.rotate(i%2?-.425:.432)
         for(let j=-4;j<=4;j++){
            c.fillStyle=j%2?ink:'#ffffff3f';c.fillRect(-291,j*69,560,29)
         }
         c.scale(1,.9);c.beginPath()
         c.moveTo(-78,82);c.quadraticCurveTo(-77,119,-8,129)
         c.quadraticCurveTo(61,131,64,59);c.lineTo(73,-63)
         c.bezierCurveTo(72,-174,-98,-146,-87,-23);c.closePath()
         c.shadowColor='#17151490';c.shadowBlur=9;c.shadowOffsetX=8;c.shadowOffsetY=14
         c.fillStyle=top;c.fill();c.shadowColor='transparent'
         c.fillStyle='#1b181769';c.beginPath();c.ellipse(-3,57,50,61,.17,0,PI*2);c.fill()
         for(let j=0;j<13;j++)dot(-11+(((j%5)-2)*23)+floor(j/10)*24,-28-floor(j/5)*26,7,bg)
         c.strokeStyle=ink;c.lineWidth=13;c.beginPath();c.moveTo(-67,23);c.quadraticCurveTo(0,-26,61,21);c.stroke()
         c.restore();type(i===3?'crocs EXP':'crocs',128,291,221,43,'#ffffff','900')
      }))
      tile('foam',0,849,94,175,null,()=>{
         // Light and depth on a pair of pegged clogs. The mesh underneath
         // supplies the arch, profile and separate toe silhouettes.
         const g=c.createLinearGradient(2,0,92,0)
         g.addColorStop(0,'#747474');g.addColorStop(.41,'#fefefe');g.addColorStop(.8,'#e9e9e9');g.addColorStop(1,'#909090')
         c.fillStyle=g;c.fillRect(0,0,94,175)
         c.save();c.translate(45,54);c.scale(.728,1)
         c.fillStyle='#646464';c.beginPath();c.arc(0,0,46,0,PI*2);c.fill()
         c.fillStyle='#292929';c.beginPath();c.arc(0,12,45,0,PI*2);c.fill()
         c.fillStyle='#ffffff50';c.beginPath();c.arc(-3,-9,32,0,PI*2);c.fill()
         c.restore()
         c.lineWidth=13;c.strokeStyle='#969696';c.beginPath();c.moveTo(4,73);c.quadraticCurveTo(45,47,89,76);c.stroke()
         c.lineWidth=10;c.strokeStyle='#f1f1f1';c.stroke()
         for(let j=0;j<13;j++){
            const x=12+16.8*(j%5)+floor(j/10)*17,y=106+19*floor(j/5)+4*cos(x/13)
            dot(x,y+1.5,5,'#ffffffa5');dot(x,y,4.4,'#3b3b3b')
         }
      })
      tile('ticker',94,849,437,57,'#fff',()=>type('EXP    crocs    EXP    crocs    EXP    crocs',218,25,409,31))
      tile('mercer',94,906,437,92,'#181818',()=>type('crocs   EXP',218,41,356,70,'#fff'))
      tile('serve',531,849,493,97,'#f7efde',()=>{
         type('C R E A T E    Y O U R    O W N',246,36,461,31)
         type('BROADWAY     /     NEW YORK     /     SOHO',246,71,445,17)
      })
      tile('rap',531,946,493,78,'#243d35',()=>type('N Y C    E X C L U S I V E',246,39,443,37,'#fff'))
   })
   texture.anisotropy=4
   const label=new T.MeshBasicMaterial({map:texture,toneMapped:false,alphaTest:.481})
   const paper=new T.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:0x766f64,alphaTest:.496,roughness:.726})
   const relief=new T.MeshBasicMaterial({map:texture,vertexColors:true,toneMapped:false})
   const marble=new T.MeshStandardMaterial({color:0xeee8de,emissive:0x443e39,roughness:.51})
   return k.shared.clogSigns={tiles,label,paper,relief,marble}
}

function build(k,q,lod){
   const {T,box:B,group:G,rod:R,plane:P}=k,near=!lod,eco=k.eco
   const Q=tools(k),{m,v,e,oval,actor,plane,turned,frame}=Q
   const ring=[[-3.778,-.412],[3.777,-.412],[4.495,-64.695],[-2.995,-64.695]]
   const lightMetal=0xb5b0a7
   const concrete=k.finish('limestone'),glass=k.finish('glass')
   const pane=k.finish(near?'shopglass':'glass'),brick=k.finish('redbrick'),buff=k.finish('buffbrick')
   const rear=fn=>G(delta,0,-depth,PI,fn)
   const axis=(x,d,a,fn,y=elevation(d))=>G(x+skew*d,y,-d,orientation+a,fn)
   const low=lod===2?-.181:5.035,roofY=height-.229
   const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
   const block=new T.ExtrudeGeometry(shape,{depth:roofY-low-.059,bevelEnabled:false})
   block.rotateX(-H).translate(0,low,0)
   k.add(block,buff)
   const roof=lod===2?null:window.CityLandmarkRoofs?.(k,lod,true)
   if(roof?.plate(ring,roofY+.016,1007579,{type:3,year:1903}))roof.finish()
   else B(.379,roofY-.051,-depth*.5,7.44,.153,64.249,flint,orientation)
   for(let s of pair){
      B(.375+s*3.673,2.511,-depth*.5,.179,5.393,depth-.621,brick,orientation)
      B(.375+s*3.628,height-.244,-depth*.5,.223,.487,64.41,stone,orientation)
   }
   if(lod===2){
      B(0,19.16,-.137,7.531,38.728,.563,concrete)
      for(let j=0;j<10;j++){
         const y=[2.49,7.09,10.91,14.526,18.242,22.009,25.639,29.284,33.286,36.913][j]
         B(0,y,.121,6.021,j?2.957:4.181,.092,glass)
         B(0,y,.195,.694,3.662,.247,stone)
      }
      B(0,31.013,.271,7.621,.677,.643,starch)
      return
   }
   let S,C,M,g,F,A,rails
   const shade=(x,y,z,w,h)=>plane(M.shade,x,y,z,w,h,0,-H)
   const mark=(key,x,y,z,w,h,a=0,b=0,c=0,mat=A.label)=>plane(mat,x,y,z,w,h,a,b,c,A.tiles[key])
   const front=stoneFront(k,near)
   function materials(){A=emblems(k)}
   function finishes(){S=springGraphics(k);M=glazing(k);F=salonMetal(k);g=springKit(k,S)}
   function arch(x,y,z,r,t,d,col,inside=false){
      const n=new T.Shape()
      n.absarc(0,0,r+t,0,PI,false)
      if(inside)n.lineTo(r+t,0)
      else n.absarc(0,0,r,PI,0,true)
      n.closePath()
      const arch=new T.ExtrudeGeometry(n,{depth:d,bevelEnabled:false,curveSegments:near?16:8})
      arch.translate(x,y,z)
      k.add(arch,col)
   }
   function windows(y,h,x,w,frameMat,split=true){
      B(x,y,-.135,w,h,.184,glass)
      B(x,y+.035*h,.021,w+.043,.087,.174,frameMat)
      if(split)B(x,y,.014,.069,h+.029,.182,frameMat)
      if(!near)return
      frame(x,y,.027,w+.062,h+.068,.226,frameMat,.083)
      B(x,y-h*.5,.074,w+.162,.094,.409,A.marble)
   }
   function tower(){
      const edge=0xcebfa9
      B(0,21.687,-.243,7.551,34.099,.329,concrete)
      for(let s of pair){
         const x=s*3.338
         front.course(x,5.016,9.291,.872,A.marble,starch,.031)
         front.course(x,9.327,12.768,.933,A.marble,concrete,.037)
         if(s===1)B(0,21.629,.076,.562,19.208,.469,concrete)
         B(x,21.709,.047,.904,19.297,.451,A.marble)
         B(x,34.973,.038,.76,7.428,.404,concrete)
         if(near){
            for(let i=-2;i<=2;i++)B(s*(3.172+i*.079),22.071,.283,.047,12.658,.094,concrete)
            for(let y of [19.301,23.196,27.089])B(x,y,.278,.449,.197,.113,edge)
         }
      }
      // Four windows across, a single stone arch, then two pairs and
      // smaller paired arches beneath the bracketed transition.
      for(let s of pair){
         for(let [x,w] of [[.833,1.367],[2.318,.948]]){
            windows(7.162,3.127,s*x,w,iron,false)
            if(near)B(s*x,7.934,.066,w+.04,.096,.177,iron)
         }
      }
      for(let y of [5.286,9.051,12.931,16.745,31.133,34.69,38.434]){
         B(0,y,.052,7.498,.407,.407,A.marble)
         B(0,y+.203,.139,7.539,.077,.519,edge)
         if(y===16.745||y===31.133)B(0,y+.284,.214,7.644,.159,.742,A.marble)
      }
      arch(0,9.261,-.033,2.319,.113,.099,glass,true)
      arch(0,9.24,.065,2.343,.49,.276,concrete)
      arch(0,9.253,.149,2.808,.137,.274,A.marble)
      arch(0,9.253,.084,2.349,.062,.307,A.marble)
      B(0,10.762,.181,.269,3.101,.327,A.marble)
      B(0,12.223,.253,.547,.968,.448,A.marble)
      for(let s of pair){
         B(s*1.239,10.332,.131,.162,2.246,.239,A.marble)
         B(s*2.621,9.241,.217,.738,.194,.447,stone)
         if(near){
            R(s*2.518,11.926,.167,s*2.518,11.926,.369,.413,A.marble,14)
            R(s*2.518,11.926,.371,s*2.518,11.926,.403,.317,edge,14)
            for(let j=0;j<8;j++){
               const a=PI*j*.25
               oval(s*2.518+.175*cos(a),11.926+.175*sin(a),.396,.128,.053,.094,A.marble,0,a)
            }
            oval(s*2.518,11.926,.407,.096,.094,.106,A.marble)
            for(let j=0;j<3;j++)B(s*(.052+j*.066),12.216,.491,.028,.823,.101,edge)
         }
      }
      for(let j=0;j<6;j++){
         const y=[14.801,18.689,22.508,26.331,32.979,36.553][j],h=j<4?2.955:2.62
         for(let s of pair){
            B(s*1.526,y,.031,.243,h+.651,.403,A.marble)
            for(let x of [.883,2.248]){
               windows(y,h,s*x,1.157,iron,false)
            }
            if(j>0&&j<4)B(1.527*s,y+h*.5+.408,.067,2.571,.746,.366,concrete)
         }
      }
      for(let s of pair){
         arch(s*1.525,28.146,-.029,1.199,.093,.075,glass,true)
         arch(s*1.525,28.156,.071,1.26,.327,.266,A.marble)
         arch(s*1.525,28.137,.113,1.55,.056,.272,concrete)
         B(s*1.525,28.914,.141,.221,1.662,.247,A.marble)
         B(s*1.525,29.791,.183,.428,.817,.334,A.marble)
         for(let x of [0,2.959]){
            if(!x&&s===1)continue
            const X=x*s
            B(X,22.627,.229,.403,11.817,.303,A.marble)
            if(near){
               for(let j=-2;j<=2;j++)B(X+j*.071,22.556,.391,.037,11.609,.066,edge)
               front.crest(X,28.147,.351,.578,A.marble,concrete)
            }
         }
      }
      front.crown(0,30.633,7.484,A.marble,edge)
      if(near){
         for(let s of pair)for(let d of [5.165,18.621,22.718,26.815,32.873,39.081,50.374,55.16]){
            G(skew*d+s*3.741,0,-d,s*H+orientation,()=>{
               for(let i=0;i<3;i++){
                  const y=29.357+i*3.516
                  B(0,y,.017,1.623,2.671,.177,flint)
                  B(0,y,.104,1.435,2.467,.071,glass)
                  B(0,y-.036,.146,1.517,.089,.112,grey)
                  B(0,y-1.303,.213,1.728,.151,.38,stone)
               }
            })
         }
      }
   }

   function broadway(){
      for(let s of pair){
         const x=s*3.31
         B(x,2.502,-.088,.936,5.278,.875,A.marble)
         B(x,.791,.218,1.009,1.693,.542,starch)
         for(let j=0;j<6;j++)B(x,1.894+j*.542,.228,.909,.519,.413,starch)
         B(x,1.572,.281,1.033,.148,.499,A.marble)
         B(x,1.679,.248,1.018,.064,.508,A.marble)
         B(s*2.786,2.307,-.067,.162,4.483,.356,starch)
         B(s*1.495,2.243,.021,.179,4.512,.389,A.marble)
         P(s*2.153,3.788,.067,1.205,1.128,pane)
      }
      B(0,4.726,.047,5.763,.57,.222,ink)
      for(let y of [3.081,4.377,5.051])B(0,y,.095,5.792,.169,.352,A.marble)
      mark('crocs',.018,4.722,.173,1.712,.54)
      P(.002,3.793,.066,2.886,1.114,pane)
      P(.001,1.673,.04,2.86,2.72,pane)
      B(0,.181,.037,2.997,.395,.381,A.marble)
      B(0,.341,.087,3.008,.146,.397,starch)
      B(2.171,1.511,-.325,1.301,3.137,.198,starch)
      B(2.182,1.617,-.179,.866,2.231,.137,glass)
      frame(2.182,1.617,-.099,.948,2.314,.097,A.marble,.071)
      B(2.149,.221,-.15,.897,.161,.131,lightMetal)
      B(2.726,1.29,.167,.116,.251,.131,grey)
      R(-2.748,3.887,.203,-2.748,3.887,1.036,.029,iron,7)
      B(-2.752,3.612,.674,.054,.439,.709,starch)
      for(let s of pair)mark('blade',-2.751+s*.034,3.611,.675,.674,.351,H*s)
      if(!near){P(entry,1.522,-.163,1.313,2.941,glass);return}
      G(-2.775,grade,-.074,H,()=>{
         plane(M.pane,.596,1.476,.042,1.174,2.872)
         frame(.593,1.466,.011,1.183,2.929,.091,A.marble,.066)
         R(1.069,.647,.106,1.069,1.492,.106,.016,F.chrome,8)
         for(let y of [.671,1.459])R(1.069,y,.051,1.069,y,.117,.023,F.chrome,7)
      })
      B(entry,grade-.064,-.102,1.435,.126,.214,C.chips)
      B(entry,grade-.02,.006,1.378,.051,.129,F.chrome)
      // Suspended clear-sided display boxes, individually braced.
      for(let j=0;j<5;j++)R((j-2)*.661,.413,-.774,(j-2)*.661,3.689,-.774,.008,S.steel,5)
      for(let j=0;j<4;j++){
         for(let i=0;i<4;i++){
            const x=(i-1.5)*.657,y=.776+j*.601
            if(i>=2&&j>=2)continue
            G(x,y,-.729,0,()=>{
               frame(0,0,0,.561,.528,.316,S.pearl,.029)
               B(0,0,-.156,.514,.491,.029,0xbfb7ae)
               B(0,0,-.127,.454,.451,.041,S.plaster)
               for(let s of pair)hang(.096*s,-.016,.059,palette[(4*j+3*i+1)%22],1.113)
               for(let y of [-.191,.181])R(0,y,-.119,0,y,-.013,.016,F.chrome,6)
            })
         }
      }
      B(.668,2.27,-.652,1.242,1.121,.074,iron)
      mark('print2',.664,2.273,-.605,1.203,1.089)
      mark('print1',.669,2.271,-.699,1.212,1.084,PI)
      B(2.02,1.115,-.04,.068,.286,.127,F.chrome)
      B(2.776,.831,.17,.113,.091,.257,F.dark)
      for(let s of pair){
         R(s*.074+3.142,1.226,.515,s*.074+3.142,1.226,.417,.028,F.chrome,8)
      }
      for(let x of [-.712,.757]){
         R(x,.091,.188,x,.091,.359,.041,copper,8)
         R(x,.091,.341,x,.091,.417,.064,0xa53420,10)
      }
   }
   function westSide(){rear(()=>{
      // Historic working elevation. Brick header, black steel windows,
      // grated fire balconies, painted sill and a recessed side lobby.
      B(0,21.968,-.217,7.423,33.517,.398,brick)
      for(let j=0;j<9;j++){
         const y=7.487+j*3.603
         for(let i=-1;i<2;i++){
            const x=i*2.125
            B(x,y,-.019,1.763,2.881,.094,flint)
            B(x,y,.044,1.553,2.667,.095,glass)
            B(x,y,.123,.069,2.698,.099,iron)
            B(x,y+.173,.135,1.615,.084,.116,iron)
            B(x,y-1.439,.104,1.917,.129,.462,grey)
            if(near)B(x,y+1.434,.071,1.814,.233,.239,brick)
         }
         const x=-1.013
         B(x,y-1.45,.658,4.306,.131,1.113,iron)
         B(x,y-.513,1.171,4.325,.081,.077,iron)
         if(!near)continue
         for(let i=0;i<22;i++)B(x-2.123+.2025*i,y-.982,1.168,.021,.949,.031,iron)
         for(let s of pair){
            R(x+2.074*s,y-2.165,.107,x+2.074*s,y-1.464,1.19,.036,iron,6)
            B(x+2.132*s,y-.512,.674,.069,.07,1.089,iron)
            for(let i=0;i<4;i++)B(x+2.133*s,y-.981,.309+.221*i,.031,.932,.03,iron)
         }
         if(j<8){
            const a=j%2?1:-1
            for(let s of pair)R(x-1.556*a,y-1.359,.601+.308*s,x+1.538*a,y+2.139,.612+.308*s,.045,iron,6)
            for(let i=0;i<12;i++)B(x+a*(i-5.5)*.263,y-1.207+.294*i,.601,.247,.064,.693,iron)
         }
      }
      for(let s of pair)B(3.414*s,2.839,-.118,.632,5.961,.511,brick)
      B(0,5.549,.091,7.521,.719,.412,brick)
      B(-.88,.582,-1.431,4.868,1.42,.238,brick)
      B(-.88,deck-.099,-1.287,4.79,.192,.428,iron)
      B(-.835,3.86,-1.254,4.79,.117,.268,iron)
      B(1.338,2.768,-.581,.279,5.687,1.721,iron)
      B(2.254,2.754,-.206,1.788,5.789,.417,iron)
      B(2.279,1.527,.067,1.391,2.622,.296,glass)
      B(2.278,4.021,.071,1.446,2.172,.275,glass)
      for(let h of [1.886,3.897,4.889])B(2.271,h,.182,1.568,.109,.133,iron)
      mark('address',2.269,2.921,.237,.721,.276)
      for(let x of [-3.036,-2.112,-1.111,.573,1.304])B(x,3.328,-1.243,.114,3.793,.244,iron)
      P(-.763,4.561,-1.306,4.701,1.384,pane)
      P(-2.095,2.63,-1.318,1.933,2.434,pane)
      P(.909,2.621,-1.296,.666,2.424,pane)
      B(west,4.254,-1.123,1.064,.366,.056,ink)
      mark('mercer',west,4.253,-1.081,1.015,.316)
      B(-3.061,2.616,-.612,.302,5.359,1.723,brick)
      B(-2.069,.624,-.825,1.964,1.287,.946,brick)
      B(-2.072,1.262,-.838,1.998,.134,1.163,iron)
      if(near){
         for(let i=0;i<13;i++)B(-3.058+i*.161,.437,-.076,.027,1.091,.031,iron)
         R(-3.053,.968,-.081,-1.098,.968,-.081,.026,iron,6)
      }
      B(1.59,.983,-.21,.378,2.119,.783,ink)
      if(!near)P(west,2.599,-1.375,1.723,2.435,glass)
      if(near){
         G(west-.798,deck,-1.338,H,()=>{
            frame(.714,1.183,.001,1.434,2.373,.082,iron,.071)
            plane(M.pane,.714,1.183,.033,1.341,2.245)
            R(1.291,.773,.083,1.291,1.446,.083,.019,F.chrome,6)
         })
      }
      for(let j=0;j<8;j++){
         const y=rise*(j+1),v=-first-(j+.5)*stride
         B(west,y-.128,v,1.569,.256,stride,iron)
         B(west,y-.037,v+.139,1.517,.076,.041,flint)
         if(near){
            for(let s of pair){
               const x=west+s*.766
               B(x,y+.408,v,.032,.954,.041,ink)
            }
            B(west,y-.019,v+.159,1.369,.033,.014,lightMetal)
         }
      }
      for(let s of pair){
         const x=west+s*.766
         B(x,1.056,-1.317,.061,2.202,.078,iron)
         B(x,.572,1.089,.069,1.153,.081,iron)
         R(x,1.102,1.145,x,deck+.968,-1.183,.035,iron,8)
         R(x,.248,1.138,x,deck+.081,-1.205,.071,iron,8)
      }
      R(2.269,2.656,.2,2.269,2.64,.567,.085,iron,7)
      B(2.263,2.576,.561,.341,.119,.268,near?S.warm:starch)
   })}

   const forms=[]
   function hang(x,y,z,color,scale=1){
      // One convex shell with a curved toe and rounded heel. Eighteen
      // triangles stand out from the black rail instead of a printed wall.
      if(!forms[0]){
         const [u,t,U,V]=A.tiles.foam,xyz=[],uv=[],idx=[],shade=[]
         const rows=eco?[[.071,.036,.033],[.027,.069,.039],[-.052,.076,.102],[-.086,.047,.059]]:
            [[.093,.032,.034],[.065,.067,.047],[.012,.066,.043],[-.032,.082,.106],[-.077,.076,.086],[-.093,.044,.068]]
         for(let j=0;j<rows.length;j++){
            const [y,w,d]=rows[j]
            for(let i=-1;i<=1;i++){
               xyz.push(i*w*.78,y*1.655,i?.025:d)
               uv.push((u+U)*.5+i*(U-u)*.463,(V+t)*.5+(t-V)*y*5.118)
               if(j>0&&i>-1){
                  let a=j*3+i+1
                  idx.push(a-4,a-1,a-3,a-3,a-1,a)
               }
            }
         }
         const geo=new T.BufferGeometry()
         geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
         geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         geo.setAttribute('color',new T.BufferAttribute(new Float32Array(xyz.length),3))
         geo.setIndex(idx);geo.computeVertexNormals()
         forms[0]=geo
      }
      const geo=forms[0],tone=new T.Color(color),c=geo.attributes.color
      for(let i=0;i<c.count;i++)c.setXYZ(i,tone.r,tone.g,tone.b)
      k.add(geo,A.relief,m.makeScale(scale,scale,scale).setPosition(x,y,z))
   }
   function footwear(){
      const sole=[[-.053,-.061],[-.063,.042],[-.061,.095],[-.049,.128],[-.024,.149],[.013,.151],
         [.043,.137],[.063,.107],[.069,.053],[.054,-.042],[.052,-.103],[.044,-.128],[.019,-.144],
         [-.019,-.145],[-.041,-.129],[-.051,-.107]]
      const shape=list=>new T.Shape(list.map(([x,z])=>new T.Vector2(x,-z)))
      const soleFace=shape(sole)
      forms[1]=new T.ExtrudeGeometry(soleFace,{depth:.029,bevelEnabled:!eco,bevelSize:.003,bevelThickness:.003,bevelSegments:1})
      forms[1].rotateX(-H).translate(0,.007,0)
      forms[2]=new T.ShapeGeometry(soleFace)
      forms[2].rotateX(-H).translate(0,.041,0)
      const upper=shape([...sole.slice(0,10),[.041,-.034],[.034,-.019],[.016,-.008],[-.017,-.008],[-.036,-.019],[-.045,-.039]])
      for(let j=0;j<13;j++){
         const x=(j%5-2+floor(j/10))*.0212,z=.043+.032*floor(j/5)+.004*cos(179*x)
         const hole=new T.Path();hole.absarc(x,-z,.0061,0,2*PI,false);upper.holes.push(hole)
      }
      const shell=new T.ShapeGeometry(upper,eco?2:3)
      shell.rotateX(-H)
      const p=shell.attributes.position
      for(let i=0;i<p.count;i++){
         const x=p.getX(i),z=p.getZ(i),h=max(.032,.104-2.768*(z-.008)**2-10.13*x*x)
         p.setY(i,h)
      }
      shell.computeVertexNormals()
      forms[3]=shell
      const pos=[],index=[]
      for(let i=0;i<=9;i++){
         const [x,z]=sole[i]
         pos.push(x,.031,z,x,max(.035,.104-2.768*(z-.008)**2-10.13*x*x),z)
         if(i){const j=i*2;index.push(j-2,j,j-1,j,j+1,j-1)}
      }
      const sides=new T.BufferGeometry()
      sides.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      sides.setIndex(index);sides.computeVertexNormals();forms[4]=sides
   }
   function clog(x,y,z,a,color,size=1,hero=true){
      G(x,y,z,a,()=>{
         const dark=new T.Color(color).multiplyScalar(.49)
         k.add(forms[1],color,m.makeScale(size,size,size))
         k.add(forms[2],dark,m.makeScale(size*.937,size,size*.956))
         k.add(forms[3],color,m.makeScale(size,size,size))
         k.add(forms[4],color,m.makeScale(size,size,size))
         const strap=[[-.058,.066,-.017],[-.056,.081,-.083],[-.038,.091,-.144],[0,.093,-.154],
            [.039,.091,-.145],[.055,.081,-.083],[.059,.067,-.019]]
         for(let i=1;i<strap.length;i++){
            const [x,y,z]=strap[i-1],[u,v,w]=strap[i]
            B((x+u)*.5*size,(y+v)*.5*size,(z+w)*.5*size,(hypot(x-u,z-w)+.004)*size,
               .023*size,.009*size,color,atan2(z-w,u-x),0,atan2(v-y,hypot(x-u,z-w)))
         }
         for(let s of pair){
            const X=s*.055*size
            B(X,.047*size,-.041*size,.007*size,.019*size,.135*size,color,-.071*s)
            R(X,.062*size,-.02*size,s*.064*size,.062*size,-.02*size,.012*size,ink,7)
            if(hero&&!eco){
               R(s*.063*size,.062*size,-.02*size,s*.065*size,.062*size,-.02*size,.006*size,starch,5)
               for(let j=0;j<7;j++)B(s*.061*size,.018*size,(.002+j*.014)*size,.012*size,.008*size,.007*size,dark)
            }
         }
         if(hero&&!eco)shade(0,.002,.002,.297*size,.484*size)
      })
   }

   function parquet(){
      if(k.shared.clogParquet)return k.shared.clogParquet
      const rnd=k.rng(114543)
      const map=k.tex(512,512,c=>{
         c.fillStyle='#773d26';c.fillRect(0,0,512,512)
         for(let i=0;i<16;i++)for(let j=0;j<16;j++){
            if((i+j)%4)continue
            const upright=(i+j)%8===4
            const t=['#dfad74','#c19772','#d99962','#c78953','#dda36e','#edc38f','#eca772'][floor(rnd()*7)]
            const lines=Array.from({length:39},()=>[rnd()*154-36,rnd()*33,47+rnd()*98,.24+.84*rnd()])
            for(let z of [0,-512])for(let x of [0,-512]){
               c.save();c.translate(i*32+x,j*32+z)
               if(upright){c.translate(32,0);c.rotate(H)}
               c.fillStyle=t;c.fillRect(.45,.39,127.233,31.27)
               c.beginPath();c.rect(.46,.43,127.1,31.1);c.clip()
               lines.forEach(([a,b,w,h],n)=>{
                  c.fillStyle=n%3?'#632a1616':'#ffe5ba52'
                  c.fillRect(a,b,w,h)
               })
               c.fillStyle='#5a28194c';c.fillRect(.68,30.03,127,1.11)
               c.fillStyle='#fffada91';c.fillRect(0,1.11,127,.87);c.restore()
            }
         }
      })
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
      map.rotation=PI*.25;map.repeat.set(.538,.538)
      return k.shared.clogParquet=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x927256,roughness:.378})
   }
   function shell(){
      const a=1.574,l=gate-a,theta=Math.atan((deck-grade)/l)
      B(0,grade-.156,-.875,7.436,.312,1.401,C.chips)
      B(.281,(deck+grade)*.5-.143,-(a+gate)*.5,7.32,.286,hypot(l,deck-grade),C.chips,orientation,theta)
      B(.625,deck-.174,-55.936,7.391,.338,15.531,grey,orientation)
      P(.634,deck+.005,-55.958,7.184,15.558,parquet(),orientation,-H)
      B(.564,deck-.013,-gate,7.224,.067,.129,S.steel,orientation)
      // Offset corridors around the private stairs and the lift.
      for(let [x,z,w,d] of [[2.276,4.711,2.414,8.716],[3.024,12.81,1.463,7.497],
         [-2.392,61.171,2.501,5.786]])axis(x,z,0,()=>B(0,2.481,0,w,5.041,d,S.plaster),0)
      axis(-1.152,58.606,0,()=>B(0,1.468,0,.112,4.021,.593,S.plaster))
      axis(-2.814,2.384,H,()=>{
         B(0,1.781,-.409,3.663,3.801,.36,brick)
         mark('print0',0,1.754,-.19,2.284,2.581)
      })
      for(let s of pair){
         axis(s*3.541,53.328,0,()=>{
            B(0,2.021,0,.127,4.141,10.718,S.plaster)
            for(let j=0;j<4;j++)B(-s*.112,.832+j*.683,0,.111,.073,10.714,S.steel)
         })
         axis(s*2.598,gate,0,()=>{
            B(0,1.715,0,2.127,3.512,.501,S.plaster)
            G(-1.034*s,1.623,.317,0,()=>mark('ticker',0,0,0,3.077,.225,0,0,H*s))
         })
      }
      axis(.018,gate,0,()=>{
         B(0,2.891,0,3.251,.992,.471,S.plaster)
         B(0,2.411,.211,3.254,.194,.108,S.light)
         mark('ticker',0,2.411,.291,3.221,.196)
         mark('ticker',0,2.411,-.278,3.221,.186,PI)
      })
      B(.373,4.689,-32.746,7.467,.387,64.531,S.plaster,orientation)
      R(.313,4.014,-1.154,.981,4.014,-62.734,.169,S.cream,10)
      for(let s of pair){
         axis(s*1.59,31.919,0,()=>B(0,4.093,0,.064,.074,62.328,S.cream),0)
         for(let i=0;i<36;i++)axis(s*1.59,2.362+i*1.687,0,()=>{
            if(i%3===0){
               B(0,4.043,0,.079,.073,1.326,S.light)
               B(0,4.302,.063,.031,.381,.038,S.cream)
               return
            }
            R(0,4.084,0,0,3.952,.012,.031,S.cream,6)
            R(0,3.974,0,.098*s,3.77,.081,.074,S.cream,7)
            R(.093*s,3.794,.075,.11*s,3.754,.09,.068,S.light,7)
            if(!eco&&i%4===1)plane(M.halo,.099*s,3.736,.088,.657,.819,0,H)
         },0)
      }
      for(let i=0;i<16;i++){
         const d=2.324+i*3.903
         axis(0,d,0,()=>{
            B(0,4.332,0,7.319,.316,.189,S.cream)
            B(0,4.212,0,7.306,.099,.397,S.pearl)
         },0)
      }
      function pool(x,d,w,l){
         const a=d>gate?0:theta
         plane(M.halo,x+skew*d,elevation(d)+.021,-d,w,l,orientation,-H+a)
      }
      for(let i=0;i<12;i++){
         const d=4.397+i*4.981
         pool(-1.893,d,3.811,4.869);pool(d<12?.177:1.978,d+.532,3.769,4.957)
      }
   }

   function rack(s,d,i,poster=false){
      axis(s*3.245,d,-s*H,()=>{
         // The top rail is continuous. Recessed stock, foreground
         // product and the suspended department sign each get depth.
         B(0,.04,0,1.64,.222,.641,C.wood)
         B(0,.211,.209,1.64,.051,.121,ink)
         for(let x of [-.799,.799]){
            B(x,1.32,.241,.036,2.515,.036,iron)
            B(x,2.519,.014,.043,.046,.512,iron)
            B(x,1.299,-.223,.038,2.517,.037,iron)
         }
         B(0,2.553,.241,1.64,.043,.044,ink)
         B(0,2.554,-.221,1.64,.046,.041,iron)
         if(!eco){
            for(let j of [.937,1.997]){
               B(0,j,-.18,1.612,.046,.061,ink)
            }
         }
         if(i%4===1){
            B(-.712,2.458,.564,.046,.264,.787,starch)
            for(let t of pair)mark('bar'+(floor(i/4)+(s>0?2:0))%8,-.712+t*.026,2.457,.562,.747,.251,H*t)
         }
         if(poster){
            B(.004,1.636,-.029,1.328,1.527,.089,coal)
            mark('print'+(i%4),.004,1.638,.028,1.288,1.477)
            B(0,.672,.027,1.531,.053,.419,C.wood)
            B(.007,.627,.218,1.479,.046,.071,S.warm)
            mark(i%2?'wall':'charms',0,.391,.149,1.462,.408)
            for(let s of pair)clog(.296*s,.709,-.026,-.483+s*.181,palette[(i*2+9)%24],1.185,false)
         }else{
            for(let j=0;j<5;j++){
               const y=.462+j*.384
               B(0,y+.153,-.022,1.546,.028,.031,ink)
               if(!eco&&j%2===0)for(let x of [-.602,-.303,.013,.315,.618]){
                  R(x,y+.163,-.103,x,y+.146,.194,.009,iron,4)
               }
               for(let ix=0;ix<5;ix++){
                  const x=(ix-2)*.298
                  const group=floor((i+(s>0?2:0))%6)*4
                  const n=(group+min(3,floor(ix*.76+.081*j)))%24
                  for(let p of pair){
                     if(!eco&&(ix===0||ix===4))hang(x+p*.069,y+.009,-.031,palette[n],1.034)
                     hang(x+p*.068,y,.136,palette[n])
                  }
               }
            }
         }
         plane(M.shade,0,.058,.154,2.378,1.791,0,-H+.029*s)
      })
   }
   function leftRun(){
      for(let i=0;i<13;i++)rack(-1,5.643+1.686*i,i,[2,5,9,12].includes(i))
   }
   function rearRun(){
      for(let i=13;i<25;i++)rack(-1,5.643+1.686*i,i,[14,18,21,24].includes(i))
      for(let i=0;i<7;i++)rack(1,31.364+i*1.695,13+i,i===2||i===6)
   }
   function samples(d,middle,index){
      axis(middle,d,-H,()=>{
         B(0,1.517,-.071,1.869,2.317,.161,S.cream)
         mark('peg',0,1.493,.029,1.823,2.227,0,0,0,A.paper)
         for(let x of [-.892,.879])B(x,1.556,.069,.034,2.242,.087,S.light)
         B(.017,.223,.206,1.819,.531,.529,C.wood)
         B(.024,.407,.468,.228,.041,.053,iron)
         B(.017,.506,.208,1.854,.041,.542,S.cream)
         if(index%2){
            for(let i=0;i<3;i++){
               const x=(i-1)*.541
               mark('bar'+(i+index)%8,x,2.399,.078,.519,.149)
               for(let j=0;j<4;j++){
                  const y=.915+j*.393
                  B(x,y,.15,.268,.033,.208,j%2?S.plaster:S.steel)
                  if(i===1||eco){
                     hang(x-.063,y+.165,.171,palette[(i+j+index*2)%24],.948)
                     hang(x+.071,y+.165,.171,palette[(i+j+index*2)%24],.948)
                  }else clog(x,y+.017,.204,H-.112,palette[(index*2+i+j)%24],1,false)
               }
            }
         }else{
            mark('print'+(index%4),-.229,1.509,.049,1.059,1.568)
            for(let j=0;j<4;j++){
               let y=.864+.421*j
               B(.569,y,.141,.333,.029,.234,S.steel)
               clog(.57,y+.021,.174,H-.16,palette[12+j+index],1.029,false)
            }
         }
      })
   }
   function served(){
      for(let j=0;j<4;j++)samples(10.036+1.876*j,2.163,j+1)
      for(let j=0;j<4;j++)samples(17.717+1.876*j,3.383,j+5)
      axis(1.002,5.914,-H,()=>{
         B(0,1.941,-.068,4.483,2.521,.146,ink)
         for(let i=0;i<3;i++)mark('print'+i,(i-1)*1.466,1.937,.026,1.456,2.486)
         B(0,.736,.064,4.417,.032,.031,S.light)
         mark('serve',-.243,.502,.061,2.168,.314)
      })
   }

   function rounded(w,d,h,r,material,x,y,z){
      const key='u'+[w,d,h,r].join()
      if(!Q.mesh[key]){
         const p=new T.Shape()
         const u=w*.5,v=d*.5
         p.moveTo(-u+r,-v);p.lineTo(u-r,-v);p.quadraticCurveTo(u,-v,u,-v+r)
         p.lineTo(u,v-r);p.quadraticCurveTo(u,v,u-r,v);p.lineTo(-u+r,v)
         p.quadraticCurveTo(-u,v,-u,v-r);p.lineTo(-u,-v+r);p.quadraticCurveTo(-u,-v,-u+r,-v)
         const geo=new T.ExtrudeGeometry(p,{depth:h,bevelSize:.009,bevelThickness:.012,bevelEnabled:true,
            bevelSegments:1,curveSegments:eco?2:4})
         geo.rotateX(-H).translate(0,-h*.5,0)
         Q.mesh[key]=geo
      }
      k.add(Q.mesh[key],material,m.makeTranslation(x,y,z))
   }
   function benches(){
      for(let [index,[a,b]] of bench.entries())axis(a,b,0,()=>{
         rounded(.747,2.218,.348,.237,peach,.008,.186,0)
         rounded(.778,2.163,.123,.227,0xcb8e57,.017,.439,.022)
         for(let s of pair){
            const z=s*1.022
            R(.271,-.057,z,.271,.637,z,.228,S.plaster,13)
            R(.271,.636,z,.271,.658,z,.206,C.wood,14)
            clog(.264,.665,z,.738+1.619*index,s===1?0xf1c425:0x9ccef1,1.095)
         }
         plane(M.shade,0,.047,.012,1.677,3.613,0,-H+.029)
      })
      axis(-.383,6.908,0,()=>{
         for(let j=0;j<3;j++){
            const h=1.016-j*.224,z=(j-1)*.865
            B(0,h*.5-.064,z,1.004,h+.123,.859,C.wood)
            B(0,h+.033,z,1.055,.093,.841,j===0?S.cream:S.light)
            for(let s of pair){
               clog(.139*s,h+.097,z,-.145+s*.051,[0xe62d6e,0xb3db76,0x364f88][j],1.277)
            }
            mark('bar'+j,0,h-.09,z+.448,.432,.119)
         }
         R(-.413,.734,-1.169,-.413,2.371,-1.169,.017,F.chrome,7)
         B(-.408,2.142,-1.166,.714,.418,.039,starch)
         mark('rap',-.409,2.144,-1.141,.701,.395)
      })
      axis(-.105,17.858,H,()=>{
         for(let s of pair){
            B(.277*s,.364,.067,.524,.769,1.647,C.wood)
            B(.277*s,.793,.064,.538,.095,1.691,S.warm)
            for(let p of pair)clog(s*.283,.852,.064+p*.477,.412+s*.113,palette[s>0?5:21],1.097)
         }
         B(0,.958,-.073,.132,1.947,.155,F.dark)
         B(0,1.609,-.071,1.148,.891,.097,S.plaster)
         for(let t of pair)mark('print1',0,1.61,-.072+t*.058,1.116,.856,t===1?0:PI)
      })
      axis(-.389,41.513,0,()=>{
         for(let j=0;j<2;j++){
            const x=(j-.5)*.491,t=.589+j*.281
            B(x,t*.5,0,.475,t,.527,C.wood)
            B(x,t+.021,0,.472,.033,.513,S.steel)
            clog(x,t+.049,0,.554,palette[j*4],1.091)
         }
      })
   }
   function market(){axis(3.272,28.393,-H,()=>{
      // A neighbourhood-style bodega behind three moulded seats.
      B(-.297,1.262,.078,2.751,2.722,.481,brick)
      B(1.891,1.834,-.05,1.721,3.964,.203,brick)
      B(2.032,1.795,.087,.712,2.754,.141,S.plaster)
      mark('print2',2.032,1.789,.173,.652,1.861)
      B(-.344,1.173,.314,2.119,2.129,.133,C.wood)
      mark('wall',-.314,1.325,.411,2.183,1.875,0,0,0,A.paper)
      for(let i=0;i<=4;i++)B(-.314,.38+i*.467,.508,2.197,.061,.304,C.wood)
      for(let i=0;i<4;i++)for(let j=0;j<7;j++){
         const x=-1.227+j*.308,y=.516+i*.463
         B(x,y,.545,.245,.193,.119,palette[(i*9+j*2)%24])
         mark((i+j)%2?'wall':'charms',x,y,.611,.238,.189)
      }
      for(let s of pair)B(-.319+s*1.195,1.226,.514,.21,2.521,.387,brick)
      B(1.212,1.267,.019,.704,2.642,.293,S.plaster)
      B(1.205,.763,.311,.671,1.517,.489,0x718348)
      B(1.212,.9,.509,.628,1.773,.251,starch)
      mark('serve',1.211,1.183,.649,.593,.332)
      R(1.194,1.988,.531,1.194,2.349,.543,.015,iron,7)
      oval(1.196,1.913,.532,.079,.081,.079,S.light)
      B(-.077,2.374,.498,3.293,.215,1.162,green)
      B(-.061,2.68,1.007,3.267,.419,.197,pine)
      mark('market',-.077,2.683,1.121,3.183,.389)
      mark('menu',-.083,2.381,1.093,1.407,.2)
      for(let s of pair)B(-.083+s*1.148,2.385,1.086,.711,.196,.041,s<0?0x89b341:0x709d4d)
      for(let i=-1;i<=1;i++){
         const x=-.292+.621*i
         G(x,0,.908,0,()=>{
            B(0,.313,-.158,.054,.698,.059,iron)
            B(0,.222,-.263,.057,.054,.593,iron)
            rounded(.441,.433,.055,.14,green,0,.451,.044)
            B(0,.717,-.143,.391,.269,.067,green,.002,.133)
            mark('peg',0,.714,-.101,.367,.227,0,.129)
         })
      }
      shade(-.162,.062,.599,3.951,1.939)
   })}
   function personal(){
      axis(.038,36.374,0,()=>{
         rounded(1.813,2.413,.852,.454,S.cream,.002,.397,0)
         rounded(2.071,2.778,.097,.543,S.plaster,0,.881,.009)
         rounded(1.812,2.466,.046,.437,S.warm,0,.947,.013)
         for(let j=0;j<5;j++){
            for(let i=0;i<3;i++){
               if(i===1&&j%2)continue
               const x=(i-1)*.51,z=(j-2)*.442
               B(x,.981,z,.483,.038,.412,S.cream)
               mark('charms',x,1.004,z,.451,.384,0,-H)
               if(!eco){
                  for(let t=0;t<6;t++){
                     const X=x+(t%3-1)*.153,Y=z+(t>2?.063:-.059)
                     R(X,1.005,Y,X,1.014,Y,.029,palette[(t+j*3+i)%24],6)
                  }
               }
            }
         }
         B(0,1.104,.012,.073,.327,.066,F.chrome)
         B(0,1.387,0,.946,.501,.075,ink)
         for(let s of pair){
            mark('serve',0,1.392,.043*s,.901,.431,s>0?0:PI)
         }
         plane(screen(),0,1.394,.062,.906,.435)
         plane(M.shade,0,.056,.023,3.123,3.778,0,-H+.029)
      })
   }
   function screen(){
      if(k.shared.clogScreen)return k.shared.clogScreen
      const canvas=k.tex(512,512,c=>{
         c.textAlign='center';c.textBaseline='middle'
         for(let j=0;j<2;j++){
            c.save();c.translate(0,j*256)
            c.fillStyle=j?'#aed962':'#174439';c.fillRect(0,0,512,256)
            for(let r=0;r<7;r++){
               const x=60+65*r,y=152
               c.fillStyle=['#e39242','#844375','#fdf0dc','#469979','#bf3b49','#ed8f98','#74bdd1'][r]
               c.beginPath();c.arc(x,y,31,0,PI*2);c.fill()
               c.fillStyle='#fff';c.font='bold 31px Arial';c.fillText(['♥','✦','✚','☀','★','♦','☂'][r],x,y)
            }
            c.fillStyle=j?'#153332':'#f9efda';c.font='bold 39px Arial'
            c.fillText(j?'NYC EXCLUSIVES':'Jibbitz™ Bar',256,64,440)
            c.font='bold 16px Arial';c.fillText(j?'5 4 3   B R O A D W A Y    /    S O H O':'PERSONALIZE   YOUR   PAIR',256,213,437)
            c.restore()
         }
      })
      canvas.repeat.set(1,.49);canvas.offset.set(0,.506)
      const display=new T.MeshBasicMaterial({map:canvas,toneMapped:false})
      display.onBeforeRender=()=>{
         const eye=k.eye
         const next=eye&&eye.y>8&&eye.y<10&&(eye.x-111.412)**2+(eye.z+210.757)**2<4.784
         canvas.offset.y=next?.004:.506
      }
      return k.shared.clogScreen=display
   }

   function till(){axis(2.183,45.399,-H,()=>{
      B(0,.451,0,3.419,1.015,.688,S.plaster)
      B(0,.971,.016,3.598,.107,.784,C.wood)
      B(0,.921,.37,3.516,.038,.074,S.warm)
      for(let j=0;j<59;j++){
         const x=.0574*(j-29)
         B(x,.445,.353,.033,.864,.064,S.cream)
      }
      for(let j=-1;j<=1;j++){
         const x=j*1.122
         B(x,1.194,.064,.672,.274,.183,C.wood,.016,.19)
         B(x,1.24,.203,.619,.199,.062,green,.016,.19)
         mark('serve',x,1.248,.252,.54,.187,0,.19)
         B(x+.407,1.177,-.022,.119,.336,.128,ink)
         B(x+.423,1.338,.018,.226,.197,.056,iron,0,-.142)
         mark('bar'+(j+1),x+.423,1.341,.049,.212,.056,0,-.142)
      }
      B(.002,2.017,-1.287,2.673,1.314,.088,C.wood)
      for(let j=-1;j<=1;j++)mark('print'+(j+1),j*.866,2.017,-1.214,.86,1.267)
      R(-1.762,2.729,-1.398,-1.762,2.729,.337,.043,S.warm,8)
      B(.362,2.734,.326,4.301,.088,.097,S.warm)
      actor(-.268,-.832,.176,'clerk')
   })}
   function mercer(){
      axis(-3.091,54.084,H,()=>{
         for(let i=0;i<3;i++){
            G((i-1)*1.981,0,.016,0,()=>{
               B(0,.403,0,1.807,.594,.733,S.steel)
               for(let x of [-.428,.428]){
                  B(x,.398,.324,.831,.482,.152,grey)
                  B(x,.551,.411,.181,.029,.027,iron)
                  for(let s of pair){
                     R(x+s*.31,.099,-.033,x+s*.31,.171,-.031,.049,ink,6)
                  }
               }
               B(0,.803,-.202,1.793,.464,.273,S.steel)
               B(0,1.044,.014,1.8,.048,.804,F.chrome)
               if(i!==1){
                  plane(M.pane,0,.839,.362,1.789,.373)
                  for(let s of pair)B(.879*s,.831,.127,.036,.407,.564,S.steel)
               }
               for(let s of pair){
                  const tint=palette[(s>0?11:14)+i]
                  clog(.417*s,1.076,.119,s*.681+.546,tint,1.332)
                  if(i!==1)clog(.418*s,.707,.169,-.961,palette[17+i],1.041,false)
               }
            })
         }
         B(.141,1.988,-.221,3.264,1.442,.132,iron)
         B(-.563,1.988,-.147,1.836,1.395,.032,S.light)
         mark('exp',-.559,1.981,-.112,1.292,.507)
         mark('print3',1.059,1.981,-.137,1.388,1.392)
      })
      axis(3.291,53.979,-H,()=>{
         for(let i=0;i<7;i++){
            const x=(i-3)*1.048
            B(x,1.818,0,.968,1.708,.079,i%2?S.steel:S.cream)
            if(i%2===0)mark('print'+(3-floor(i/4)),x,1.812,.051,.936,1.666)
            else for(let j=0;j<3;j++){
               const y=1.048+j*.58
               B(x,y,.196,.375,.023,.319,F.chrome)
               clog(x,y+.016,.206,-1.238,palette[i+j+10],1.236)
            }
         }
      })
      axis(.253,54.554,0,()=>{
         rounded(1.031,1.674,.24,.191,S.steel,0,.212,0)
         rounded(1.073,1.693,.123,.183,0x81736a,0,.408,0)
         shade(.007,.022,.013,2.114,2.709)
      })
      axis(2.97,60.721,0,()=>{
         B(0,.231,0,.671,.469,2.972,C.wood)
         B(0,.465,.014,.689,.051,2.973,S.steel)
         for(let j of [-1,0,1])clog(.017,.498,.764*j,-1.763,palette[17+j],1.081)
      })
      for(let [x,d,a] of [[-1.762,7.978,-1.867],[-1.927,24.813,-1.248],
         [1.231,28.163,1.772],[-1.563,37.916,-.771],[1.886,55.673,1.732]]){
         axis(x,d,0,()=>actor(0,0,a,'browse'))
      }
   }
   const jobs=[materials,tower]
   if(near)jobs.push(finishes,function ceramic(){C=ceilingAtelier(k)},footwear)
   jobs.push(broadway,westSide)
   if(near)jobs.push(shell,leftRun,rearRun,served,benches,market,personal,till,mercer)
   phases(k,...jobs)
}
register({name:'sohoCrocs',bin:'1007579',x:X0,z:Z0,a:H,w:8.391,d:depth,h:height,num:543,
   whole:true,entry,door:1.356,label:icon,level,walk:()=>undefined,valid:()=>undefined,
   threshold:(u,v)=>level(u,v)?.valid,build})
}
}
})()
