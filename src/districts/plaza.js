;(()=>{
'use strict'
// Grand Army Plaza. Coordinates in metres, north along Fifth is local -Z.
const {cos,sin,abs,PI:pi,min,max,floor}=Math,tau=pi*2
const stone=0xd0ccbe,trim=0xebe6d9,shade=0x939187,cream=0xe3ded0,clay=0xbcb4a3
const zinc=0x568276,copper=0x7e9f8b,slate=0x3b6057,iron=0x242628,ink=0x20262d
const bronze=0x5c4a32,brass=0xab8241,red=0x8c1012
const hotelX=-92.94,hotelZ=-15.43,hotelA=.0152
const cubeX=52.95,cubeZ=-15.45,FX=-6.15,FZ=-7.5
// The north sidewalk ends 20–84 cm shy of the stair. The south walk
// spans a second recessed strip past the small raised paving polygon.
const stairEnd=29.766,northLanding=.927,southLanding=1.927,skyPitch=2.79
function room(k,lod){
 const {T,box,plane,rod}=k,cache=k.shared.plaza||={},near=!lod,far=lod===2
 const rand=k.rng(1907)
 function mat(name,create){return cache[name]??=create()}
 function paint(name,w,h,draw,width,height,props={}){
    return mat(name,()=>{
       const map=k.tex(w,h,draw)
       map.wrapS=map.wrapT=T.RepeatWrapping
       map.repeat.set(1/width,1/height)
       return new T.MeshStandardMaterial({map,roughness:.76,...props})
    })
 }
 const face=(points,m,uv)=>{
   const g=new T.BufferGeometry(),idx=[]
   for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1)
   g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
   if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
   k.add(g,m)
 }
 const card=(x,y,z,w,h,m,u=0,v=0,U=1,V=1)=>face([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],m,[[u,v],[U,v],[U,V],[u,V]])
 const cylinder=(x,y,z,r,R,h,m,n=12,start=0)=>k.add(new T.CylinderGeometry(R,r,h,n,1,false,start).translate(x,y+h*.5,z),m)
 const lathe=(x,y,z,rows,m,n=12)=>k.add(new T.LatheGeometry(rows.map(([a,b])=>new T.Vector2(a,b)),n).translate(x,y,z),m)
 const disk=(x,y,z,r,m,n=24)=>k.add(new T.CircleGeometry(r,n).rotateX(-pi/2).translate(x,y,z),m)
 function curb(points,y,w,h,m){
    for(let j=1;j<points.length;j++){
       const [x,z]=points[j-1],[a,b]=points[j]
       box((x+a)*.5,y+h*.5,(z+b)*.5,w,h,Math.hypot(a-x,b-z)+.147*w,m,Math.atan2(a-x,b-z))
    }
 }
 const glow=mat('glow',()=>new T.MeshBasicMaterial({color:0xffddb1,toneMapped:false}))
 function courses(name,bw,bh,base,variance,grain,dark){
   if(cache[name])return cache[name]
   // Preserve the exact seeded order without retaining an incomplete
   // texture when a streaming request is cancelled.
   const r=k.rng(572),w=384,h=384
   const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
   const [R,G,B]=rgb(base),[D,E,F]=rgb(dark)
   const shift=Array.from({length:bh*bw},()=>r()*variance)
   let ctx
   const map=k.tex(w,h,g=>{ctx=g})
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.repeat.set(1/5.4,1/5.4)
   const material=new T.MeshStandardMaterial({map,roughness:.76})
   for(let first=0;first<h;first+=64)k.phases(function surfaceStripe(){
      const p=ctx.createImageData(w,64),a=p.data
      for(let y=first;y<first+64;y++)for(let x=0;x<w;x++){
         const i=((y-first)*w+x)*4,v=y*bh/h,row=floor(v),u=x*bw/w+(row%2)*.5
         const t=shift[row*bw+floor(u)%bw]
         const seam=min((u-floor(u))*w/bw,(v-row)*h/bh)
         const d=grain*(r()-.5)+(seam<2.03?9:0)
         a[i]=(seam<1.08?D:R-t*(R-44))+d
         a[i+1]=(seam<1.08?E:G-t*(G-39))+d
         a[i+2]=(seam<1.08?F:B-t*(B-31))+d
         a[i+3]=255
      }
      ctx.putImageData(p,0,first)
      if(first+64===h){cache[name]=material;map.needsUpdate=true}
   })
   return material
 }
 const marble=near?courses('ashlar',4,10,'#dad5ca',.08,11,'#938c7f'):stone
 const pavers=near?courses('pavers',5,7,'#b4afa9',.15,19,'#716e67'):0xb8b3aa
 return {T,cache,near,far,rand,mat,paint,face,card,cylinder,lathe,disk,curb,glow,courses,marble,pavers,
   open:near&&!!window.PlazaLobby}
}

function hotel(k,c){
 const {T,near,far,rand,paint,card,face,cylinder,lathe,marble,courses}=c,{box,plane,rod}=k
 const brick=near?courses('brick',15,32,'#e5e1d6',.055,8,'#c3bfb4'):cream
 const tile=far?zinc:courses('slates',15,20,'#537a6a',.25,11,'#36574f')
 const glass=far?ink:paint('rooms',768,512,(g,w,h)=>{
   const rand=k.rng(1909)
   for(let row=0;row<2;row++)for(let j=0;j<6;j++){
      g.save();g.translate(128*j,256*row)
      const gl=g.createLinearGradient(0,0,40,256)
      gl.addColorStop(0,'#667277');gl.addColorStop(.67,'#3d494e');gl.addColorStop(1,'#252b2c')
      g.fillStyle=gl;g.fillRect(0,0,128,256)
      for(let a=0;a<6;a++){
         g.fillStyle='#16141360';g.fillRect(a*24,35+rand()*146,23,216)
      }
      g.fillStyle='#f9e7c79e'
      const f=2+36*rand()
      for(let s of [1,-1]){
         g.save()
         if(s<0){g.translate(128,0);g.scale(-1,1)}
         g.beginPath();g.moveTo(8,10);g.lineTo(17+f,10);g.quadraticCurveTo(14+f*.6,119,11+f*.55,246);g.lineTo(8,246);g.fill()
         g.restore()
      }
      g.fillStyle=j===2?'#efd6a1bb':'#c9bdaba0';g.fillRect(9,8,110,j===2?237:rand()*149)
      g.strokeStyle='#171a1c';g.lineWidth=12;g.strokeRect(5,5,118,246)
      g.strokeStyle='#aba58e';g.lineWidth=5;g.strokeRect(14,15,100,226)
      g.fillStyle='#2c2c2b'
      for(let yy of [91,97,178])g.fillRect(8,yy,111,4)
      g.fillStyle='#b9b6a2';g.fillRect(15,94,99,4)
      g.fillRect(62,13,4,229)
      g.strokeStyle='#fff9e9';g.lineWidth=6;g.strokeRect(2,2,124,252)
      g.restore()
   }
 },1,1,{roughness:.34})
 const window=(x,y,z,w,h)=>{
    const u=floor(rand()*6)/6,v=rand()>.5?.5:0
    card(x,y,z,w,h,glass,u,v,u+1/6,v+.5)
 }
 function arch(x,y,z,r,thick,m,n=10){
   for(let i=0;i<n;i++){
     const p=(j,R)=>[x+R*cos(pi*j/n),y+R*sin(pi*j/n),z]
     face([p(i,r),p(i,r+thick),p(i+1,r+thick),p(i+1,r)],m)
   }
 }
 function row(span,y,h,z,m,depth=.46){
   box(0,y,z,span-.018,h,depth,m)
 }
 function floorBand(span,y){
   row(span,y-.12,.31,.12,shade,.551)
   row(span,y+.13,.23,.23,trim,.678)
   if(near)row(span,y+.32,.121,.31,stone,.721)
 }
 const fence=far?shade:paint('rails',128,96,(g,w,h)=>{
   g.fillStyle='#b6afa1';g.fillRect(0,0,w,11);g.fillRect(0,h-12,w,12)
   for(let j=0;j<4;j++){
      g.fillStyle='#eee9de';g.fillRect(10+j*32,8,9,83)
      g.beginPath();g.ellipse(14+j*32,43,10,21,0,0,tau);g.fill()
      g.fillRect(4+j*32,7,21,11);g.fillRect(4+j*32,73,21,14)
   }
 },1.55,.98,{alphaTest:.4,side:T.DoubleSide})
 // The lower Fifth Avenue windows sit just beyond the red carpets.
 // Tall arched fanlights mark the two ends of the loggia. The flanking
 // restaurant windows have a silk transom and a deep bronze return.
 function french(x,w,side){
    const frame=0x47392a,oldGold=0x957245
    const glow=c.glow
    const silk=paint('silk',512,384,(g,W,H)=>{
       const r=k.rng(190709)
       for(let i=0;i<4;i++){
          const z=128*i
          const grad=g.createLinearGradient(0,0,0,H)
          grad.addColorStop(0,'#563a23');grad.addColorStop(.17,'#ffbd6e')
          grad.addColorStop(.315,'#daa051');grad.addColorStop(.324,'#251d18')
          grad.addColorStop(.519,'#71523b');grad.addColorStop(.832,'#473c33')
          grad.addColorStop(1,'#211b16')
          g.fillStyle=grad;g.fillRect(z,0,128,H)
          for(let j=0;j<43;j++){
             g.fillStyle='rgba(65,32,17,'+(r()*.232+.077)+')'
             g.fillRect(z+j*3,2,.519+r()*1.362,120)
          }
          for(let j=0;j<10;j++){
             const x=z+3+j*12
             g.fillStyle=r()<.5?'#19140f82':'#5b382742'
             g.fillRect(x,129+r()*123,10,96)
          }
          for(let j=0;j<9;j++){
             const u=z+10+r()*108,y=126+r()*82
             g.fillStyle='#f2c7889f';g.beginPath();g.ellipse(u,y,2+r()*4,3,0,0,tau);g.fill()
          }
          for(let j=0;j<2;j++){
             g.save();g.translate(z+128*j,0)
             if(j)g.scale(-1,1)
             for(let h=0;h<9;h++){
                const a=32+r()*24-h*3.2
                g.fillStyle=h%2?'#dfbd899e':'#66422fbc'
                g.beginPath();g.moveTo(0,119);g.lineTo(a,119)
                g.quadraticCurveTo(a*.613,241,12,269);g.lineTo(a*.817,381)
                g.lineTo(0,381);g.fill()
             }
             g.restore()
          }
       }
    },1,1,{emissive:0x714720,roughness:.492})
    silk.emissiveMap=silk.map
    const variant=((floor(abs(x)*2)+4+(x>0))%4)/4
    const h=side?3.466:5.591,y=side?3.431:4.425
    const Y=side?5.172:5.547,half=w*.5
    card(x,y,.075,w,h,silk,variant+.003,side?.016:.002,variant+.247,side?.687:.996)
    if(!side){
       const salonHeight=3.858
       if(!globalThis.CityShopDepth?.bay?.(k,x,3.578,.094,w-.076,salonHeight,
          {x,w:w-.076,h:salonHeight,salon:10,seed:190700+floor((x+8.11)*9),office:true,entrySide:0})){
          card(x,3.581,.102,w-.076,salonHeight,silk,variant+.004,.006,variant+.246,.666)
       }
    }
    for(let s of [-1,1]){
       box(x+half*s,y,.143,.13,h+.051,.226,frame)
       box(x+(half+.143)*s,y,.132,.151,h+.223,.315,marble)
       box(x+(half-.096)*s,y,.207,.026,h,.052,oldGold)
       box(x+half*s,1.642,.174,.336,.217,.393,clay)
    }
    box(x,Y,.158,w,.109,.158,frame)
    box(x,Y-.083,.16,w,.021,.093,brass)
    box(x,1.552,.193,w+.538,.168,.49,trim)
    box(x,1.414,.211,w+.614,.086,.563,clay)
    for(let i of [-1,0,1])box(x+w*.257*i,(Y+1.64)*.5,.168,.041,Y-1.641,.086,iron)
    box(x,2.369,.157,w,.049,.091,iron)
    if(side){
       k.add(new T.CircleGeometry(half,20,0,pi).translate(x,Y,.14),frame)
       arch(x,Y,.181,half*.407,half*.528,oldGold,18)
       arch(x,Y,.201,half*.944,.122,frame,18)
       arch(x,Y,.216,half*1.088,.152,marble,18)
       for(let i=0;i<9;i++){
          const a=pi*i/8
          rod(x+cos(a)*half*.34,Y+sin(a)*half*.34,.198,
              x+cos(a)*half*.971,Y+sin(a)*half*.971,.198,.032,iron,5)
       }
       box(x,Y+half+.123,.216,.246,.337,.313,cream)
       box(x,7.271,.143,w+.603,.231,.427,stone)
       return
    }
    box(x,7.273,.147,w+.45,.273,.428,stone)
    box(x,7.429,.182,w+.51,.047,.495,trim)
    const q=x+(w*.5+.586)*(x>0?1:-1)
    box(q,4.282,.159,.231,.551,.234,bronze)
    rod(q,3.977,.166,q,4.224,.531,.048,frame,6)
    cylinder(q,4.059,.491,.139,.168,.563,glow,6)
    cylinder(q,4.606,.491,.223,.051,.152,oldGold,6)
    cylinder(q,3.981,.491,.081,.186,.121,oldGold,6)
    for(let i=0;i<4;i++){
       const a=pi*.5*(i+.5)
       rod(q+.142*cos(a),4.036,.491+.142*sin(a),
           q+.183*cos(a),4.629,.491+.183*sin(a),.017,frame,4)
    }
    // Thin recessed courses catch the light across the rusticated piers.
    for(let i=0;i<11;i++){
       const h=1.835+.518*i
       box(q,h,.047,.729,.017,.129,clay)
       box(q,h-.037,.068,.726,.049,.083,cream)
    }
 }
 function elevation(span,n,isMain,center=false,porch=false,centralPark=false,inner=false){
    // Preserve the actual jambs between all three bays. Cutting the whole
    // plinth away would look through the stone beside the revolving doors.
    const well=inner&&c.open
    if(well)box(0,15.08,-.51,span,4.28,.99,marble)
    else if(porch&&c.open){
       const stride=centralPark?4.6:4.66,head=centralPark?5.117:4.514
       const half=1.32,outer=span*.5-stride-half
       box(0,(17.22+head)*.5,-.51,span,17.22-head,.99,marble)
       for(const s of [-1,1]){
          box(s*stride*.5,head*.5,-.51,stride-2*half,head,.99,marble)
          box(s*(span-outer)*.5,head*.5,-.51,outer,head,.99,marble)
       }
    }else box(0,8.61,-.51,span,17.22,.99,marble)
    box(0,37.8,-.51,span,41.04,.99,brick)
    if(far)return
    if(!near&&!isMain&&span>36.5)return
    const bay=span/n,top=isMain&&!center
    for(let y of [8.36,16.99,49.15,52.8,58.28]){
      if(well&&y<12.8)continue
      if(near)floorBand(span,y)
      else plane(0,y,.158,span,.29,stone)
    }
    if(near){
       if(porch){
          const strip=span*.5-7.94
          for(let s of [-1,1])box(s*(7.94+strip/2),1.12,.1,strip,.58,.46,clay)
       }else if(!well)row(span,1.12,.58,.1,clay)
       row(span,12.67,.31,.167,trim)
       row(span,48.57,.18,.237,cream)
       row(span,58.98,.172,.60,trim,.22)
       plane(0,58.65,.586,span,.98,fence)
       plane(0,49.75,.612,span,.98,fence)
       row(span,50.21,.151,.633,trim,.224)
       for(let j=0;j<=n;j++){
          const x=(j-n/2)*bay
          box(x,49.72,.57,.38,.94,.47,cream)
          box(x,58.63,.56,.28,.975,.27,cream)
          if(j===0||j===n){
             box(x,33.04,.12,.33,31.72,.32,marble)
             box(x,54.34,.097,.62,7.64,.57,stone)
          }
       }
    }
    for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*bay,archway=center&&centralPark&&abs(i-(n-1)/2)<2.45
       const count=center&&bay>3.78?2:1,w=min(2.03,bay*.65/count)
       const arrival=near&&isMain&&!centralPark&&(span===17.38||span===20.34)
       if(arrival){
          if(porch){
             if(abs(x)>8.1)french(Math.sign(x)*8.847,2.048,true)
          }else french(x,bay*.656,false)
       }else if(!well&&(!porch||abs(x)>8.1)){
          const big=bay*.72
          window(x,4.33,.061,big,5.98)
          if(near){
             box(x,7.28,.13,big+.36,.27,.46,stone)
             box(x,1.61,.13,big+.36,.224,.29,trim)
             plane(x,5.63,.15,big,.14,bronze)
             for(let s of [-1,1])box(x+big*.5*s,4.38,.126,.124,5.87,.24,clay)
             if(!center&&isMain){
                box(x,5.82,.475,big+.13,.138,1.06,0x282d2f,0,.194)
                box(x,5.64,.97,big+.13,.24,.07,iron)
             }
          }
       }
       for(let j=0;j<2;j++){
          if(!j&&well)continue
          const y=10.5+j*4.36
          window(x,y,.051,min(bay*.635,2.45),j?2.31:3.21)
          if(near){
             box(x,y-(j?1.22:1.68),.142,bay*.695,.156,.36,trim)
             if(center){
                for(let s of [-1,1])box(x+(bay*.5-.266)*s,12.69,.111,.391,7.96,.407,trim)
                box(x+bay*.5,16.63,.205,1.12,.361,.571,cream)
             }
          }
       }
       for(let j=0;j<11;j++){
          const y=j<8?19.21+j*3.895:50.77+(j-8)*3.02
          for(let t=0;t<count;t++){
             const X=x+(t-(count-1)/2)*(w+.13)
             window(X,y,.061,w,j>=8?1.84:2.377)
          }
          if(near){
             const length=w*count+.18
             if(isMain||j===7||j===9)box(x,y-(j<8?1.241:1.012),.093,length,.147,.26,cream)
             if(j===7||j>=9){
                box(x,y+1.237,.12,length+.16,.21,.375,trim)
                box(x,y-1.378,.075,length-.12,.156,.201,clay)
             }
          }
       }
       if((top||archway)&&near){
          const y=archway?47.21:57.07
          const r=min(1.196,bay*.37)
          k.add(new T.CircleGeometry(r,12,0,pi).translate(x,y,.119),0x444442)
          arch(x,y,.142,r,.181,trim)
          for(let s of [-1,1])box(x+s*(r+.1),y-2.582,.14,.167,5.14,.316,trim)
          box(x,y+r,.179,.27,.362,.338,stone)
       }
    }
 }
 function mount(x,z,yaw,w,n,isMain=true,center=false,porch=false,centralPark=false,inner=false){
    k.group(x,0,z,yaw,()=>k.phases(function elevationRun(){elevation(w,n,isMain,center,porch,centralPark,inner)}))
 }
 let serial=0
 function wing(x,y,z,w,h,d,m){
    const base=c.open?12.81+.011*serial++:0
    box(x,y+base*.5,z,w,h-base,d,m)
 }
 // The light well opens behind the central pavilion, between the 1907 wings.
 wing(34.76,29.09,0,19.48,58.18,63.38,brick)
 wing(-2.97,29.06,-24.19,73.32,58.12,15.01,brick)
 wing(-7.05,29.04,23.51,75.28,58.08,17.21,brick)
 wing(-36.77,29.02,1,14.02,58.04,30.33,brick)
 wing(-2.24,9.01,-1.62,59.98,18.02,33,stone)
 wing(-6.47,29.075,9.481,47.83,58.15,11,brick)
 wing(21.86,29.05,13.83,9.37,58.1,3.47,brick)
 const halves=[-1,1]
 for(let t of halves){
    mount(45.18,18.86*t,pi/2,17.38,4)
    mount(-.34+t*27.68,-32.58,pi,23.76,6,true,false,false,true)
    mount(-.34+t*29,32.74,0,25.93,7,false)
 }
 mount(44.9,0,pi/2,20.34,5,true,true,true)
 mount(-.34,-32.14,pi,31.6,7,true,true,true,true)
 mount(-.34,32.37,0,32.07,8,false,true)
 mount(-45.37,16.15,-pi/2,31.69,9,false)
 mount(-33.03,-15.87,-pi/2,32,8,false)
 if(near){
    k.phases(function cornerSpirals(){
    for(let s of halves){
       k.group(-.34,0,32.37*s,s>0?0:pi,()=>{
          for(let j of [-1,1]){
             const x=j*28.31
             for(let d of [-1,1]){
                box(x+d*3.09,61.32,.093,.63,5.77,.995,marble)
                cylinder(x+d*3.09,64.09,.093,.538,.51,.504,trim,7)
                cylinder(x+d*3.09,64.58,.093,.322,.02,2.37,stone,7)
             }
             face([[x-3.52,63.91,.253],[x+3.52,63.91,.253],[x,68.31,.253]],cream)
             for(let d of [-1,1])box(x+d*1.713,66.02,.302,5.74,.298,.619,trim,0,0,-d*.899)
             window(x,64.24,.362,1.714,2.29)
             arch(x,65.36,.416,.832,.186,stone)
             cylinder(x,68.29,.22,.328,.084,1.96,slate,7)
          }
       })
    }
    })
    mount(-.51,-16.61,0,54.01,15,false,false,false,false,true)
    mount(24.98,-2.28,-pi/2,28.51,8,false,false,false,false,true)
    mount(-6.47,3.92,pi,47.85,12,false,false,false,false,true)
 }
 function mansard(x,z,w,d,y,h,shrinkX,shrinkZ){
   const path=(Y,a,b)=>[[x-a,Y,z-b],[x-a,Y,z+b],[x+a,Y,z+b],[x+a,Y,z-b]]
   const p=path(y,w/2,d/2),q=path(y+h,w/2-shrinkX,d/2-shrinkZ)
   for(let j=0;j<4;j++){
      const length=j%2?w:d
      face([p[j],p[(j+1)%4],q[(j+1)%4],q[j]],tile,[[0,0],[length,0],[length-shrinkX,h],[shrinkX,h]])
   }
   face(q,copper)
   if(!far)box(x,y+h+.17,z,w-2*shrinkX+.24,.37,d-2*shrinkZ+.24,copper)
 }
 k.phases(function caps(){
 mansard(-.45,-24.27,79.28,16.68,58.09,11.24,4.64,5.13)
 mansard(-1.28,23.32,82.64,18.19,58.07,11.12,4.23,5.63)
 mansard(35.44,0,19.76,60,58.04,11.48,4.32,3.51)
 for(let s of halves){
    mansard(36.29,18.97*s,17.78,17.13,58.01,15.16,5.07,6.21)
    mansard(21.43,24.38*s,15.69,16.26,58.01,12.8,5.37,5.61)
    mansard(-30.11,24.19*s,18.82,16.57,58.01,11.98,4.73,5.91)
 }
 // Circular returns and the high pavilion caps link both street elevations.
 for(let t of halves){
    const X=40.89,Z=28.36*t,R=4.27,N=near?16:10
    cylinder(X,0,Z,R,R,58.68,stone,N)
    lathe(X,58.2,Z,[[4.54,0],[4.33,1.74],[3.69,3.81],[2.17,5.73],[.58,6.49],[.03,7.36]],slate,N)
    if(far)continue
    for(let y of [1.21,8.29,16.89,48.97,52.71,57.66,58.58,59.08])cylinder(X,y,Z,R+.35,R+.37,.34,cream,N)
    for(let j=0;j<4;j++)k.group(X,0,Z,t>0?(j-.38)*pi/6:pi-(j-.38)*pi/6,()=>{
       for(let i=0;i<13;i++){
          const y=i===0?4.49:i===1?10.51:i===2?14.64:19.06+3.92*(i-3)
          window(0,y,R+.09,1.69,i?2.24:5.67)
          if(near)box(0,y-(i?1.19:2.85),R+.085,1.83,.21,.23,cream)
       }
       if(near)rod(0,59.38,R+.13,0,64.52,.97,.067,copper,5)
    })
    cylinder(X,64.66,Z,.49,.17,1.813,copper,7)
 }
 })
 if(far)return
 k.phases(function finials(){
 for(let s of halves){
    const z=s*18.97,x=36.29
    box(x,73.82,z,7.74,.145,4.364,slate)
    for(let t of halves){
       for(let a of halves){
          const X=x+3.77*t,Z=z+2.09*a
          cylinder(X,73.25,Z,.243,.183,1.406,slate,6)
          cylinder(X,74.62,Z,.34,.061,1.18,copper,6)
          cylinder(X,75.81,Z,.069,.033,.89,brass,4)
       }
       if(near)for(let j=-6;j<=6;j++){
          const X=x+.566*j,Z=z+2.073*t
          cylinder(X,73.283,Z,.091,.046,.737,copper,5)
          cylinder(X,74.01,Z,.114,.015,.266,slate,5)
       }
    }
 }
 })
 function dormers(w,n,slope,rows=2){
    const stride=w/n
    for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*stride
       for(let i=0;i<rows;i++){
          const y=60.69+i*3.36,z=-(1.04+i*3.36)*slope
          if(near)box(x,y,z-.72,1.86,2.509,1.511,i?copper:cream)
          window(x,y,z+.07,1.374,1.98)
          if(i===0&&near){
             box(x,y+1.203,z-.366,2.13,.142,1.276,trim)
             face([[x-1.05,y+1.26,z+.262],[x+1.05,y+1.26,z+.262],[x,y+2.07,z+.262]],stone)
             for(let t of halves)box(x+t*.517,y+1.681,z-.168,1.34,.119,.87,cream,0,0,-t*.657)
          }
          if(near&&i)box(x,y+1.19,z-.11,2,.223,1.06,slate)
       }
    }
 }
 function gable(){
    const y=58.57
    const tri=(w,h,z,m)=>face([[-w,y,z],[w,y,z],[0,y+h,z]],m)
    tri(6.36,12.81,.11,stone);tri(5.39,10.92,.165,clay);tri(5.04,10.22,.196,cream)
    for(let t of halves){
       box(3.103*t,64.72,.246,14.11,.411,.61,trim,0,0,-t*1.096)
       box(2.76*t,63.82,.28,12.21,.131,.57,shade,0,0,-t*1.096)
       window(t*1.43,61.72,.287,2.32,3.75)
       if(near){
          box(t*2.83,61.89,.289,.36,5.47,.513,stone)
          for(let j=0;j<9;j++)box(t*(j*.657+.63),70.67-j*1.31,.413,.408,.536,.42,cream,0,0,.413*t)
       }
    }
    box(0,59.59,.66,7.02,.43,1.37,trim)
    box(0,64.11,.52,5.23,.443,1.18,stone)
    window(0,66.14,.263,1.619,2.79)
    cylinder(0,70.72,.051,.36,.056,2.48,copper)
    if(near){
       arch(0,67.01,.36,.766,.281,trim)
       plane(0,60.19,1.23,6.93,.98,fence)
       box(0,60.65,1.24,7.04,.123,.18,trim)
    }
 }
 k.phases(function attic(){
 k.group(45.07,0,0,pi/2,()=>dormers(21.62,7,.41))
 for(let s of halves){
    k.group(45.14,0,s*18.86,pi/2,gable)
    k.group(-.34,0,32.39*s,s>0?0:pi,()=>dormers(43.25,12,.46))
    for(let t of halves){
       k.group(t*29.26,0,32.381*s,s>0?0:pi,()=>dormers(16.21,4,.48))
       const x=t<0?-29.66:35.39,z=22.24*s
       rod(x,69.17,z,x,82.23,z,.076,iron,6)
       box(x,70.61,z,.911,1.62,.941,slate)
    }
 }
 })
 k.phases(function entranceCanopies(){
 if(near){
    for(let j=0;j<12;j++){
       const x=-30+4.4*j
       box(x,59.27,8.6,2.72,2.49,4.18,shade)
       cylinder(x,60.57,8.66,.991,.93,.19,iron,10)
       box(x,59.27,8.6,2.762,.41,4.225,stone)
    }
    for(let j=0;j<13;j++){
       const x=-33+j*5.32
       cylinder(x,69.08,-23,.109,.109,1.183,copper,6)
       box(x,70.22,-23,.32,.193,.32,copper)
    }
    k.group(44.87,0,0,pi/2,()=>canopy(k,c,true))
    k.group(-.34,0,-32.14,pi,()=>{
       for(let j=0;j<4;j++)box(0,.077*(j+1),1.943-j*.32,15.72,.154*(1+j),.321,marble)
       box(0,.31,.418,15.72,.62,.881,marble)
       for(let i of [-1,0,1]){
          if(c.open)continue
          window(i*4.6,3.107,.154,3.61,4.974)
          for(let t of [-1,1])box(i*4.6+t*.963,3.13,.25,.127,4.92,.195,brass)
          box(i*4.6,5.176,.314,3.51,.131,.218,brass)
          box(i*4.6,2.871,.276,.088,4.41,.162,bronze)
       }
       box(0,5.657,1.263,14.72,.361,2.58,iron)
       box(0,5.864,1.263,14.91,.122,2.74,brass)
       for(let x of [-6.91,-2.32,2.32,6.91]){
          cylinder(x,.64,.842,.453,.414,4.922,trim)
          cylinder(x,5.241,.842,.51,.58,.32,stone)
          cylinder(x,.613,.842,.531,.466,.417,stone)
       }
       for(let j=-18;j<=18;j++)k.add(new T.CircleGeometry(.091,8).translate(j*.39,5.65,2.567),c.glow)
    })
 }else{
    box(46.67,5.93,0,4.6,.61,16,iron)
    box(0,5.93,-33.39,16,.61,2.51,iron)
 }
 })
}


function canopy(k,c,main){
 const {T,paint,card,face,cylinder,lathe,marble,glow}=c,{box,rod,plane}=k
 function revolving(g,w,h){
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#482817');grad.addColorStop(.25,'#cd8c42')
    grad.addColorStop(.34,'#ffc56e');grad.addColorStop(.67,'#704628')
    grad.addColorStop(1,'#3c2a24');g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
       g.fillStyle='#2c201fbb';g.fillRect(i*44,72,11,184)
       g.fillStyle='#fed194';g.fillRect(i*44,67,11,12)
    }
    g.strokeStyle='#2c221b';g.lineWidth=6
    for(let j=0;j<3;j++)g.strokeRect(5+j*82,6,82,248)
    g.fillStyle='#ffe8b280';g.fillRect(0,119,w,12)
 }
 // Three glazed lights behind the marquee. The lead lozenges span
 // all three bays, the painted and gilded cartouche only the central one.
 function lights(g,w,h){
    let glow=g.createLinearGradient(0,0,0,h)
    const stops=['#654527','#d3a157','#fbe1a7','#fabf62','#ac7039','#513826']
    for(let i=0;i<6;i++)glow.addColorStop(i/5,stops[i])
    g.fillStyle=glow;g.fillRect(0,0,w,h)
    for(let x of [64,448]){
       const wash=g.createRadialGradient(x,57,4,x,57,174)
       wash.addColorStop(0,'#fffde3');wash.addColorStop(1,'#fff3b100')
       g.fillStyle=wash;g.fillRect(0,0,w,h)
    }
    for(let j=-7;j<14;j++)for(let s of [-1,1]){
       const x=j*45
       g.lineWidth=2.9;g.strokeStyle='#3a261d';g.beginPath()
       g.moveTo(x,0);g.lineTo(x+s*6*45,h);g.stroke()
       g.lineWidth=1.12;g.strokeStyle='#976036';g.beginPath()
       g.moveTo(x+7,0);g.lineTo(x+s*6*45+7,h);g.stroke()
    }
    for(let j=0;j<13;j++)for(let i=0;i<12;i++){
       const v=j*h/12,u=(i+.5*(j%2))*45
       g.fillStyle='#5b3e27';g.beginPath();g.arc(u,v,4,0,tau);g.fill()
       g.fillStyle='#dbad5f';g.fillRect(u-1.7,v-2.6,2.91,3.17)
    }
    for(let y of [0,h*.5,h])for(let d of [-5,0,5]){
       g.fillStyle=d?'#986340':'#31251f'
       g.fillRect(0,y+d+1,w,d?2:5)
    }
    g.strokeStyle='#251d19';g.lineWidth=24;g.strokeRect(0,0,w,h)
 }
 function mark(g,w,h){
    g.translate(w/2,h/2)
    const oval=(x,y,a,b,col)=>{
       g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()
    }
    const wire=(w,col,points)=>{
       g.strokeStyle=col;g.lineWidth=w;g.beginPath()
       g.moveTo(points[0],points[1])
       for(let i=2;i<points.length;i+=6)g.bezierCurveTo(...points.slice(i,i+6))
       g.stroke()
    }
    const gold=g.createLinearGradient(-114,-120,93,83)
    for(let [t,col] of [[0,'#542d1e'],[.27,'#ce8f34'],[.48,'#fff5c2'],[.66,'#bd7432'],[.83,'#f7d87f'],[1,'#835127']])gold.addColorStop(t,col)
    const dark='#161e1c'
    for(let s of [-1,1]){
       g.save();g.scale(s,1)
       const scroll=[52,123,113,74,179,76,178,-54,177,-119,116,-127,119,-64,123,-27,169,-44,148,-72]
       wire(27,dark,scroll);wire(13,gold,scroll);wire(4,'#604322',scroll)
       wire(14,dark,[82,-4,151,42,210,-44,215,-102])
       wire(7,gold,[82,-4,151,42,210,-44,215,-102])
       wire(12,dark,[42,94,165,161,109,85,208,49])
       wire(5,gold,[42,94,165,161,109,85,208,49])
       for(let i=0;i<9;i++){
          g.save()
          const a=i*.269
          g.translate(63+113*Math.sin(a),121-19*i-94*Math.sin(.556*a))
          g.rotate(.803-a*.637)
          for(let k of [-1,1]){
             g.beginPath();g.moveTo(0,4)
             g.quadraticCurveTo(15*k,-31,42*k,-35)
             g.quadraticCurveTo(27*k,8,0,4)
             g.fillStyle=i%2?'#173829':'#234935';g.fill()
             g.strokeStyle='#152221';g.lineWidth=5;g.stroke()
             g.beginPath();g.moveTo(1,0);g.lineTo(k*36,-29);g.strokeStyle=gold;g.lineWidth=3;g.stroke()
          }
          g.restore()
       }
       for(let i=0;i<5;i++){
          const a=i*.426,u=54+98*Math.sin(a),v=125-39*i
          oval(u,v,7,9,dark);oval(u-1,v-2,4,6,gold)
       }
       g.restore()
    }
    for(let [r,col] of [[135,dark],[123,gold],[115,'#362620'],[103,gold],[96,'#212629'],[90,'#edcc82']]){
       oval(0,-4,.822*r,r,col)
    }
    for(let s of [-1,1]){
       g.save();g.scale(s,1)
       wire(11,'#31221f',[-9,54,-12,-153,91,-19,17,-16])
       wire(3,'#77421e',[-10,55,-12,-156,94,-18,17,-17])
       g.restore()
    }
    g.fillStyle='#322422';g.fillRect(-5,-69,10,134);g.fillRect(-22,56,44,10)
    for(let i=-2;i<=2;i++){
       const x=i*19,y=-149+abs(i)*4
       oval(x,y,7,10,dark);oval(x-1,y-1,4,7,gold)
    }
 }
 function transom(g){
    g.fillStyle='#402b22';g.fillRect(0,0,512,128)
    for(let i=0;i<8;i++){
       const x=(i+.5)*64
       for(let j=0;j<4;j++){
          const a=j*pi*.5
          g.beginPath();g.ellipse(x+14*cos(a),64+22*sin(a),15,23,0,0,tau)
          g.strokeStyle='#d3a453';g.lineWidth=5;g.stroke()
       }
       g.fillStyle='#ffe0a2';g.beginPath();g.arc(x,64,6.3,0,tau);g.fill()
    }
    g.strokeStyle='#ffdf8c';g.lineWidth=8;g.strokeRect(0,9,512,110)
 }
 function lettering(g,w,h){
    g.fillStyle='#171a19';g.fillRect(0,0,w,h)
    g.fillStyle='#f8d98d';g.font='bold 51px Georgia,serif';g.textAlign='center'
    g.fillText('T H E   P L A Z A',256,63,429)
    g.font='bold 23px Georgia,serif';g.fillText('N E W    Y O R K',256,99,290)
    for(let j of [4,10]){
       g.strokeStyle=j===4?'#b28b53':'#966029';g.lineWidth=j===4?5:2;g.strokeRect(j,j,w-j*2,h-j*2)
    }
 }
 const panel=paint('entry',1024,512,g=>{
    g.save()
    g.beginPath();g.rect(0,0,512,384);g.clip()
    lights(g,512,384);g.restore()
    g.save();g.translate(512,0);mark(g,512,384);g.restore()
    g.save();g.translate(0,384);transom(g);g.restore()
    g.save();g.translate(512,384);lettering(g,512,128);g.restore()
 },1,1,{roughness:.34,alphaTest:.398})
 panel.emissiveMap=panel.map;panel.emissive.setHex(0xb89957)
 const closed=c.open?null:paint('revolvingDoor',256,256,g=>revolving(g,256,256),1,1)
 const plate=(x,y,z,w,h,section)=>{
    const a=section%2?.5:0,b=section>1?0:.25,H=section>1?.25:.75
    card(x,y,z,w,h,panel,a+.003,b+.006,a+.497,b+H-.006)
 }
 const runner=paint('runner',128,128,(g,w,h)=>{
    const r=k.rng(190718)
    g.fillStyle='#8f0e16';g.fillRect(0,0,w,h)
    for(let j=0;j<2000;j++){
       g.fillStyle=r()>.5?'#ca624532':'#26030841'
       g.fillRect(r()*w,r()*h,1+r(),2)
    }
 },.58,.73,{roughness:.956,emissive:0x400707})
 const step=(i,z,d,landing=false)=>{
    box(0,(i+1)*.077,z,16.29,.154*(i+1),d,marble)
    for(let j of [-1,0,1]){
       box(4.66*j,(i+1)*.154+.009,z+(landing?0:.012),3.393,.024,d+(landing?0:.027),runner)
       if(!landing){
          box(4.66*j,(i+.5)*.154,z+d/2+.008,3.393,.153,.033,0x690609)
          box(4.66*j,(i+1)*.154,z+d/2+.023,3.39,.028,.026,0xad2223)
          for(let s of [-1,1]){
             const x=4.66*j+s*1.645
             box(x,(i+1)*.154+.023,z+.012,.015,.008,d+.02,0x9d5140)
             box(x,(i+.5)*.154,z+d/2+.026,.015,.138,.009,0x7f281f)
          }
       }
    }
 }
 for(let i=0;i<6;i++)step(i,3.95-(i+.5)*.327,.327)
 step(5,.9925,1.991,true)
 for(let s of [-1,0,1]){
    let x=s*4.66
    box(x,6.923,3.197,3.72,2.811,.111,bronze)
    plate(x,6.926,3.271,3.696,2.741,0)
    for(let t of [-1,1]){
       const z=3.313
       box(x+1.747*t,6.926,z,.066,2.731,.083,iron)
       box(x+1.707*t,6.926,z+.022,.017,2.711,.037,brass)
       box(x,6.926+t*1.288,z,3.46,.071,.075,iron)
    }
    if(!s)plate(x,7.257,3.371,2.951,2.283,1)
    if(!c.open)card(x,3.146,.151,3.94,4.416,closed)
    for(let t of [-1,1]){
       box(x+1.61*t,3.018,.249,.17,4.17,.17,brass)
       rod(x+t*1.743,1.83,1.607,x+t*1.743,.956,4.09,.031,brass)
       for(let z of [2.02,3.87])rod(x+t*1.743,z>3?.15:.86,z,x+t*1.743,z>3?1.036:1.739,z,.031,brass)
    }
    if(!c.open)for(let j of [-1,0,1])box(x+j*1.103,2.897,.222,.092,3.943,.119,bronze)
    box(x,4.863,.22,3.42,.179,.216,brass)
    // Three brass-framed revolving entrance bays.
    const R=1.172
    for(let t of [-1,1]){
       if(c.open)continue
       const bar=x+t*.531
       box(bar,2.874,.32,1.028,3.624,.076,0x413124)
       card(bar,2.868,.366,.94,3.46,closed,t<0?.025:.51,.012,t<0?.49:.975,.978)
       box(bar,2.352,.424,.965,.107,.127,brass)
       rod(bar+t*.339,2.29,.471,bar+t*.339,2.936,.471,.029,brass)
       for(let dx of [-1,1])box(bar+dx*.497,2.874,.429,.067,3.656,.119,brass)
       for(let j=0;j<=4;j++){
          let a=(.87+j*.172)*t
          box(x+R*sin(a),2.877,.307+R*cos(a),.065,3.74,.071,brass,a)
       }
    }
    cylinder(x,4.546,.321,1.271,1.277,.278,brass,24)
    cylinder(x,4.87,.321,1.289,1.289,.094,bronze,24)
    for(let j=-3;j<=3;j++)k.add(new T.CircleGeometry(.101,8).translate(x+j*.279,4.661,1.648-.043*j*j),glow)
    plate(x,5.036,.359,3.391,.413,2)
    for(let t of [-1,1]){
       const u=x+t*1.743
       for(let z of [2.02,3.87]){
          const y=z>3?.15:.86
          cylinder(u,y+.04,z,.091,.068,.083,brass,8)
          cylinder(u,y+.137,z,.044,.043,.069,bronze,8)
          cylinder(u,y+.787,z,.049,.049,.081,brass,8)
          k.sphere(u,z>3?1.04:1.741,z,.068,.078,.068,brass)
       }
       rod(u,1.822,1.607,u,1.875,.739,.029,brass)
       rod(u,1.875,.739,u,.949,.739,.029,brass)
       box(x+1.462*t,2.511,.408,.146,1.581,.043,bronze)
       box(x+1.462*t,2.493,.432,.094,1.426,.025,brass)
       box(x+1.462*t,1.263,.375,.199,.443,.111,0x8c5d2c)
    }
 }
 const hotelPlants=window.CityBotanical?.(k,{name:'Plaza • Fifth Avenue urns',seed:190716,fine:false})
 const limestone=c.mat('porteCochere',()=>{
    const m=new T.MeshStandardMaterial({color:0xefe2c9,roughness:.52,emissive:0x633713,emissiveIntensity:.426})
    m.name='Plaza • reflected marquee glow'
    return m
 })
 for(let n=-1.5;n<2;n++){
    const x=n*4.66
    // The loggia opens between the round supports. The previous solid
    // partitions hid two brass doors when arriving from either side.
    box(x,2.45,.319,1.036,4.891,.601,marble)
    box(x,1.151,1.887,1.036,.689,3.011,marble)
    box(x,1.497,1.795,1.142,.117,2.782,limestone)
    box(x,1.31,3.081,1.18,.741,1.13,clay)
    lathe(x,1.402,3.26,[[.494,0],[.581,.323],[.582,.449],[.551,.483],
      [.534,.529],[.456,.566],[.429,3.261],[.486,3.283],[.489,3.382],
      [.521,3.411],[.544,3.51],[.574,3.593],[.608,3.697],[.571,3.732],
      [.621,3.793],[.621,3.936]],limestone,16)
    cylinder(x,5.084,3.26,.614,.641,.061,brass,16)
    cylinder(x,5.487,3.26,.542,.542,2.91,trim)
    box(x,1.681,3.312,1.111,.193,1.064,cream)
    box(x,5.403,3.282,1.202,.132,1.082,stone)
    box(x,8.38,3.282,1.27,.297,1.317,stone)
    box(x,8.45,1.647,1.16,.346,3.19,cream)
    for(let s of [-1,1]){
       box(x+s*.546,3.016,.365,.043,2.119,.496,clay)
       box(x+s*.572,2.913,.376,.042,1.734,.408,limestone)
    }
    const lamp=(z,y)=>{
       rod(x,y-.331,z-.284,x,y-.331,z,.042,bronze,6)
       rod(x,y-.398,z,x,y+.048,z,.058,brass,6)
       cylinder(x,y-.043,z,.084,.136,.084,bronze,8)
       k.add(new T.SphereGeometry(.137,10,8).translate(x,y+.146,z),glow)
       cylinder(x,y+.252,z,.092,.052,.081,brass,8)
    }
    lamp(3.879,3.486)
    if(abs(n)<1){
       lathe(x,.048,4.208,[[.474,0],[.485,.097],[.469,.166],[.329,.221],
          [.312,.271],[.446,.659],[.538,.769],[.594,.773],[.597,.882],[.503,.888]],marble,14)
       cylinder(x,.829,4.208,.518,.518,.082,0x453827,12)
       if(hotelPlants){
          hotelPlants.add('laurel',x,.856,4.208,1.126,.913,0xd4dcbc)
          for(let j=0;j<7;j++){
             const a=j*tau/7
             hotelPlants.add('annual',x+.381*cos(a),.912,4.208+.381*sin(a),.392,.378,j%2?0xff8a65:0xfce6bb)
          }
       }else k.sphere(x,1.133,4.208,.562,.513,.562,0x365239)
    }else{
       for(let s of [-1,1]){
          const u=x+.236*s
          rod(x,3.254,3.821,u,3.367,3.853,.029,brass,5)
          k.add(new T.SphereGeometry(.106,8,6).translate(u,3.469,3.854),glow)
       }
    }
 }
 hotelPlants?.flush()
 const length=main?15.6:14.86,depth=main?5.212:4.776
 const gilt=c.mat('entranceBronze',()=>{
    const m=new T.MeshStandardMaterial({color:0xd4a25c,metalness:.643,roughness:.209,emissive:0x623309,emissiveIntensity:.317})
    m.name='Plaza • cast canopy bronze'
    m.onBeforeCompile=s=>{
       k.night?.emission(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          vec3 R=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          float edge=1.-clamp(abs(dot(eye,normal)),0.,1.);
          float high=smoothstep(.132,.28,R.y);
          float col=sin(atan(R.z,R.x)*23.+R.y*2.19);
          float light=.087+.239*high+.15*edge*edge+.151*smoothstep(.562,.901,col);
          #ifdef CITY_INTERIOR
            light*=1.-.492*nxCycle.y;
          #endif
          outgoingLight+=vec3(1.,.627,.211)*light;
          #include <opaque_fragment>`)
    }
    return m
 })
 box(0,5.351,depth/2,length,.212,depth,iron)
 box(0,5.49,depth/2,length+.123,.076,depth+.068,brass)
 // Lead roof, folded ribs, a deep row of opal globes and a double
 // bronze bead support the projection above the three red carpets.
 box(0,5.621,depth/2,length+.082,.113,depth+.046,0x393331,0,.052)
 for(let i=-14;i<=14;i++){
    const x=i*length/29
    rod(x-.041,5.825,.114,x,5.576,depth,.039,gilt,5)
    box(x,5.153,depth/2,.073,.163,depth,bronze)
    if(i%2===0)box(x,5.078,depth/2,.116,.033,depth-.051,gilt)
 }
 for(let i=0;i<8;i++)box(0,5.194,.392+i*.61,length,.073,.09,brass)
 const bead=new T.SphereGeometry(1,10,6),M=new T.Matrix4()
 function globes(w,n){
    const stride=w/n
    box(0,5.397,.023,w,.442,.163,iron)
    box(0,5.154,.042,w,.068,.227,bronze)
    box(0,5.649,.049,w,.081,.229,bronze)
    for(let s of [-1,1])box(0,5.397+s*.252,.159,w,.028,.058,gilt)
    for(let j=0;j<n;j++){
       const x=(j+.5)*stride-w*.5
       box(x,5.386,.108,.325,.325,.109,brass,0,0,pi*.25)
       k.add(bead,gilt,M.makeScale(.239,.242,.113).setPosition(x,5.384,.163))
       k.add(bead,glow,M.makeScale(.178,.183,.099).setPosition(x,5.388,.222))
       const u=x+stride*.5
       rod(u,5.354,.125,u,5.741,.125,.024,gilt,5)
       box(u,5.726,.125,.093,.098,.087,gilt,0,0,.785)
       k.add(bead,brass,M.makeScale(.043,.063,.043).setPosition(u,5.83,.123))
    }
 }
 k.group(0,0,depth,0,()=>globes(length,29))
 for(let s of [-1,1]){
    k.group(s*length*.5,0,depth*.5,s*pi*.5,()=>globes(depth,10))
    // Metal side cheeks and decorative tie-rod mounts hug the two
    // outer piers. Keep the entire curb apron free of freestanding posts.
    for(let x of [2.33*s,6.99*s]){
       rod(x,7.709,3.637,x,5.674,5.101,.041,iron,8)
       rod(x,7.74,3.621,x,7.348,3.893,.073,bronze,7)
       rod(x,6.528,4.494,x,6.207,4.723,.058,gilt,7)
       k.add(bead,bronze,M.makeScale(.138,.143,.071).setPosition(x,7.711,3.789))
       k.add(bead,gilt,M.makeScale(.086,.093,.055).setPosition(x,7.711,3.841))
       box(x,5.761,5.036,.157,.157,.128,gilt,0,0,pi*.25)
    }
    const x=s*7.277
    k.group(x,0,1.689,s*pi*.5,()=>{
       plate(0,6.951,0,3.136,2.696,0)
       for(let i=-1;i<=1;i++)box(i*1.486,6.916,.065,.052,2.646,.075,iron)
       box(0,6.947,.076,3.099,.04,.021,gilt)
    })
 }
 // Turned balusters, decorated newels and the limestone cornice.
 box(0,8.411,3.228,15.78,.477,1.597,marble)
 box(0,8.153,3.519,15.81,.093,.911,cream)
 box(0,8.718,3.243,15.93,.181,1.719,trim)
 box(0,8.826,3.523,16.158,.049,1.356,clay)
 box(0,8.901,3.79,15.934,.091,.59,stone)
 const marblePost=new T.LatheGeometry([[.106,0],[.119,.071],[.079,.105],[.104,.175],
    [.11,.258],[.063,.363],[.049,.434],[.069,.526],[.097,.568],[.102,.627]].map(([x,y])=>new T.Vector2(x,y)),7)
 for(let i=0;i<4;i++)for(let t=0;t<10;t++){
    const x=-7.746+i*3.873+.467+t*.325
    k.add(marblePost,trim,M.makeTranslation(x,8.916,3.941))
 }
 for(let i=-2;i<=2;i++){
    const x=i*3.873
    box(x,9.222,3.864,.426,.73,.519,stone)
    box(x,9.498,3.855,.534,.147,.615,trim)
    box(x,9.209,4.147,.236,.238,.056,clay,0,0,.785)
    box(x,9.211,4.19,.152,.15,.038,cream,0,0,.785)
    k.add(bead,clay,M.makeScale(.118,.112,.074).setPosition(x,8.404,4.049))
 }
 box(0,9.593,3.881,16.094,.119,.603,trim)
 box(0,9.667,3.88,16.158,.043,.677,clay)
 // Small engraved nameplates stay below the central armorial glass.
 for(let j of [-1,0,1]){
    const x=j*4.66
    box(x,4.861,1.619,1.799,.296,.106,bronze)
    plate(x,4.861,1.678,1.776,.28,3)
 }
 const cloth=paint('flags',512,192,(g,W,h)=>{
    const w=W/2
    for(let i=0;i<2;i++){
       g.save();g.translate(w*i,0)
       g.fillStyle=i?'#f1e5c8':'#fffaf1';g.fillRect(0,0,w,h)
       if(i===0){
          g.fillStyle='#b9363b';for(let t=0;t<7;t++)g.fillRect(0,t*h*2/13,w,h/13)
          g.fillStyle='#223461';g.fillRect(0,0,109,h*7/13)
          g.fillStyle='#fff'
          for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
             const x=9.1+18*i+9*(j%2),y=6.9+j*11.2
             g.beginPath()
             for(let v=0;v<10;v++){
                const a=v*pi/5,r=v%2?1.69:3.97
                g.lineTo(x+sin(a)*r,y-cos(a)*r)
             }
             g.closePath();g.fill()
          }
       }else{
          g.save();g.translate(45,4);g.scale(.322,.322);mark(g,512,384);g.restore()
          g.fillStyle='#35281c';g.textAlign='center'
          g.font='bold 17px Georgia,serif';g.fillText('THE PLAZA',w/2,139)
          g.font='12px Georgia,serif';g.fillText('N E W   Y O R K',w/2,159)
       }
       g.restore()
    }
 },1,1,{side:T.DoubleSide})
 for(let i=0;i<5;i++){
    const x=(i-2)*3.723
    rod(x,8.487,3.917,x,13.546,7.17,.036,iron,7)
    rod(x,8.621,4.002,x,9.043,4.276,.064,gilt,7)
    k.add(bead,gilt,M.makeScale(.088,.116,.088).setPosition(x,13.575,7.188))
    const pos=(u,v)=>{
       const wave=sin(u*10.122+v*2.227+i*.537)
       return [x+u*(-1.36-.417*wave)+.053*sin(u*22+v*.614),
               13.36-2.228*v-3.413*u+.123*wave*u,
               7.058-1.442*v-.726*u+.37*sin(u*6.143-v*1.73+i*.49)*u]
    }
    for(let a=0;a<13;a++)for(let b=0;b<5;b++){
       const uv=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([u,v])=>[u/13,v/5])
       face(uv.map(([u,v])=>pos(u,v)),cloth,uv.map(([u,v])=>[(i%2+.009+.982*u)*.5,1-v]))
    }
 }
}

function portal(x,z){
 const dx=x-hotelX,dz=z-hotelZ,X=dx*cos(hotelA)-dz*sin(hotelA),Z=dx*sin(hotelA)+dz*cos(hotelA)
 if(abs(Z)<8.136&&X>44.78&&X<48.842)return [-Z,X-44.87]
 if(abs(X+.34)<7.86&&Z< -32.026&&Z> -34.243)return [-X-.34,-Z-32.14,true]
 return null
}
// At 767 Fifth the tax outline includes the 7.33 m projection of the
// tower. At pavement level this projection is a covered pedestrian way.
// Keep the surveyed return corners and only cut back the western nose.
const gmZ=-15.55,gmFace=75.472,gmPitch=30.13/10
const gmFootprint=[[75.471,-45.976],[111.819,-45.972],[124.105,-45.971],
    [148.552,-45.967],[150.911,-45.967],[168.258,-45.964],
    [168.23,14.887],[100.702,14.878],[75.444,14.875],[75.451,-.466],
    [75.464,-30.39],[75.471,-45.287]]
function gmBlock(x,z){
   if(x<67.418||x>75.478)return false
   const t=abs(z-gmZ)
   if(x<68.995&&t<15.86&&abs(t-gmPitch*Math.round(t/gmPitch))<.712)return true
   if(x>72.99&&t<7.389){
      const d=t<2.97?t:t-5.94
      if((x-74.487)**2+d*d<1.36**2)return true
   }
   return x>75.322&&t<30.53
}
function gmWalk(x,z){
   if(x<68.091||x>75.481)return null
   const v=abs(z-gmZ)-15.072
   if(v<=0)return .656
   if(v>2.171+Math.sign(z-gmZ)*.1)return null
   // Each stair turns into the matching four risers beside the two
   // Apple side entrances. There is no drop at the corner joint.
   const d=min(x-68.094,v)
   return .014+.1605*min(4,max(0,Math.ceil(4-d/.412)))
}
function onFoot(x,z,y){
  if(x>68){const g=gmWalk(x,z);if(g!==null)return g}
  if(x>37&&window.AppleFifth){
     const h=window.AppleFifth.walk(x-cubeX,z-cubeZ,y)
     if(h!=null)return h
  }
  if(window.PlazaLobby&&x< -42){
     const h=window.PlazaLobby.walk(x,z)
     if(h!=null)return h
  }
  const p=portal(x,z)
  if(p?.[2])return .154*max(0,min(4,Math.ceil((2.103-p[1])/.32)))
  if(p)return .154*max(0,min(6,Math.ceil((3.95-p[1])/.327)))
  const back=stairEnd-abs(z-cubeZ)
  if(x>=39.585&&x<=68.095&&back<=0&&back>=-(z<cubeZ?northLanding:southLanding))return .023
  if(x>=38.17&&x<=68.10&&back>0){
     if(back<1.416&&x<39.586)return null
     return min(.616,.154*max(0,(min(x-38.17,back)+.147)/.354))+.04
  }
  if(!window.Landmarks?.pulitzer&&x> -28.84&&x<16.35&&z> -48&&z<14.32)return .097
  return null
}
function blocked(x,z,y){
  if(x>67&&gmBlock(x,z))return true
  if(x>37&&window.AppleFifth){
     const solid=window.AppleFifth.block(x-cubeX,z-cubeZ,y)
     if(solid!=null)return solid
  }
  if(window.PlazaLobby&&x< -42)return window.PlazaLobby.block(x,z)
  const p=portal(x,z)
  if(p){
     const a=abs(p[0])
     if(p[2])return p[1]<.58||p[1]<1.419&&(abs(a-2.32)<.479||abs(a-6.91)<.479)
     return p[1]<.36||p[1]<3.88&&(abs(a-2.33)<.573||abs(a-6.99)<.573)
  }
  if(!window.AppleFifth&&abs(x-cubeX)<4.56&&abs(z-cubeZ)<4.56)return true
  const dx=abs(x-FX)
  if(!window.Landmarks?.pulitzer&&dx<11.17&&z>FZ-15.98-max(0,Math.sqrt(max(0,8.3*8.3-.95*dx*dx))-5.38)&&z<2.54)return true
  if(abs(z-cubeZ)>20.73&&abs(z-cubeZ)<26.81&&x>41.21&&x<62.98){
     if(!window.AppleFifth?.sideAccess||abs(z-cubeZ)<22.404||x<58.78)return true
  }
  if(abs(x-cubeX)<4.21&&abs(z-cubeZ)>9.7&&abs(z-cubeZ)<18.2){
     const i=Math.round((x-cubeX)/skyPitch),j=Math.round(abs(z-cubeZ)/skyPitch)
     const u=x-cubeX-i*skyPitch,v=abs(z-cubeZ)-j*skyPitch
     if(abs(i)<=1&&j>=4&&j<=6&&u*u+v*v<1.68)return true
  }
  if(!window.Landmarks?.pulitzer){
     if(abs(dx-10.83)<3.47&&abs(z+37.04)<6.26)return true
     if(abs(dx-15.184)<.836&&abs(z+15.41)<9.71)return true
  }
  return false
}
window.Landmarks ||= {}
window.Landmarks.plaza={
  bins:['1035253','1036082'],north:29,lon:-73.9736,lat:40.76395,w:337,depth:98,h:215,
  phased:true,phaseMid:true,nearRange:121,
  walls:[gmFootprint],
  init(){
     this.ignoreBins=window.PlazaLobby?['1035253','1036082']:['1036082']
     if(window.AppleFifth)this.lifts=window.AppleFifth.lifts(cubeX,cubeZ)
  },
  walk:onFoot,block:blocked,
  prepareView(group,eye,site){window.PlazaLobby?.prepareView(group,eye,site);window.AppleFifth?.prepareView(group,eye,site)},
  build(k,b,lod=0){
     const c=room(k,lod)
     k.group(b.x,0,b.z,b.ry,()=>{
        k.group(hotelX,0,hotelZ,hotelA,()=>{
           k.phases(function facade(){hotel(k,c)})
           if(c.open)k.phases(function lobby(){window.PlazaLobby.build(k,b)})
        })
        k.phases(function gm(){general(k,c,b.ry)},function plazaTrees(){
           if(!c.far)k.sharedSheets('plazaLeaves',leafSheet,()=>{})
        },function cube(){apple(k,c,b)},function gardens(){pulitzer(k,c,b.ry)})
     })
  }
}

function gmShops(k,c,glass,cherokee){
 const {box:B,plane:P,rod:R,group:G}=k,{paint,glow,card,T,mat}=c
 const span=15.298,mid=22.737,H=10.268
 const ink=0x171719,steel=0x6a7376,rim=0x887563
 const white=mat('GM coves',()=>{
    const m=new T.MeshBasicMaterial({color:0xf7f4ea})
    m.name='GM Building • plenum'
    m.userData.noShadow=true
    return m
 })
 const floor=paint('Moncler floor',256,256,(g,w,h)=>{
    const r=k.rng(20260910)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
       g.fillStyle=(i+j)%2?'#252322':'#a5a3a0'
       g.fillRect(64*i,64*j,64,64)
       g.fillStyle='#c1b7a0';g.fillRect(64*i,64*j,63,.891);g.fillRect(64*i,64*j,.891,63)
    }
    for(let i=0;i<1790;i++){
       g.fillStyle=i%3?'#f5eeec22':'#0e121122'
       g.fillRect(r()*w,r()*h,2+r(),1+r())
    }
 },1.619,1.619,{roughness:.211})
 const monogram=paint('GM house',512,128,(g,W,h)=>{
    g.textBaseline='middle';g.textAlign='center'
    g.fillStyle='#fffdfc';g.font='bold 78px Arial';g.fillText('MONCLER',256,56,479)
    g.font='14px Arial';g.fillText('N  E  W      Y  O  R  K',256,109)
 },1,1,{alphaTest:.272,roughness:.213,emissive:0xc6bbaa})
 monogram.emissiveMap=monogram.map
 const atelier=globalThis.CityFifthAtelier?.(k)
 // The 59th Street return is between retail tenants. Leave the frosted
 // temporary panels and recessed entry unbranded, as in the plaza photos.
 G(-mid,0,0,0,()=>{
    B(0,5.087,-1.486,span,10.351,.161,0x504c47)
    B(0,.011,-.532,span,.196,1.42,0xb0ad9e)
    B(0,1.949,-1.361,4.715,3.49,.194,bronze)
    for(let j=-2;j<=2;j++){
       B(j*.789,1.911,-1.227,.699,3.413,.057,0x9b7549)
       B(j*.789,1.911,-1.161,.638,3.331,.071,0x42372e)
       B(j*.789,3.446,-1.099,.526,.068,.06,glow)
    }
    for(let j=0;j<8;j++){
       const x=(j-3.5)*span/8,low=j===3||j===4?2:0
       for(let i=low;i<5;i++){
          const y=1.073+2.019*i
          B(x,y,-.202,span/8-.029,1.991,.139,(i+3*j)%7?0xd2cfc7:0xc4c8c8)
          P(x,y,-.083,span/8-.053,1.952,glass)
       }
    }
    for(let j=-2;j<=2;j++){
       const x=j*.924
       B(x,2.052,-.083,.057,4.044,.093,ink)
       if(j!==2){
          P(x+.461,1.996,-.129,.857,3.867,glass)
          B(x+.461,.181,-.035,.869,.196,.072,bronze)
          R(x+.723,1.034,.036,x+.723,1.768,.036,.026,rim,6)
       }
    }
    B(0,4.116,.071,4.507,.271,.538,ink)
    B(0,3.991,.267,4.311,.052,.082,bronze)
    B(0,.124,-.101,span,.192,.323,0xb0aaa2)
    B(span*.5-.051,5.222,-2.141,.149,10.226,4.182,cherokee)
    B(-span*.5+.037,5.112,-2.126,.119,10.251,4.121,0xbbb8af)
 })
 // East 58th. The double-height dark granite front and pale strip-lit
 // checks continue into the black-and-white runway behind the displays.
 G(mid,0,0,0,()=>{
    B(0,-.141,-2.004,span,.411,4.163,floor)
    B(0,9.566,-2.146,span,1.471,4.161,ink)
    B(0,4.402,-4.056,span,8.884,.139,0x282526)
    B(0,4.964,.037,span,.211,.182,0x2a2a2d)
    B(0,9.571,-.117,span,1.54,.367,ink)
    B(0,8.811,.083,span,.093,.069,steel)
    B(0,.243,-.021,span,.381,.241,0x28272a)
    B(0,.444,.071,span,.039,.061,rim)
    const gap=span/6
    for(let j=-3;j<=3;j++){
       const x=gap*j
       B(x,4.401,-.168,.228,8.82,.467,ink)
       B(x,5.242,.061,.082,6.964,.074,0x735f50)
       if(j===3)break
       const u=x+gap*.5
       P(u,4.592,.028,gap-.205,8.378,glass)
       B(u,8.556,-.266,gap-.29,.119,.184,0x5a5755)
       B(u,8.493,-.252,gap-.418,.031,.098,white)
       for(let d=0;d<7;d++){
          const z=-.479-.554*d
          B(u,8.642,z,gap-.119,.088,.169,white)
          B(u,8.548,z-.124,gap-.132,.041,.029,steel)
       }
       // Thin black joinery at the high mezzanine. The ceiling reflection
       // stays continuous over the front row of lit bays.
       B(u,4.784,-3.423,gap-.041,.183,1.238,0x594d42)
       B(u,4.656,-2.886,gap-.226,.056,.076,white)
       for(let d of [-1,1]){
          B(u+d*.872,5.079,-3.749,.102,7.315,.191,steel)
          B(u+d*.872,5.129,-3.64,.052,6.818,.038,white)
       }
       if(j===0||j===-1){
          B(u,.095,-1.996,gap-.035,.033,3.919,0x877362)
          B(u,3.547,-.063,gap,.241,.319,ink)
          B(u,1.832,-.051,.071,3.313,.096,0x434341)
          for(let s of [-1,1])R(u+.126*s,1.059,.131,u+.126*s,1.912,.131,.024,steel,6)
          if(!globalThis.CityShopDepth?.bay?.(k,u,2.296,-3.58,gap-.151,4.252,
             {x:u,w:gap-.151,h:4.252,salon:8,entrySide:0,seed:8222+j})){
             B(u,2.278,-3.629,gap-.151,4.232,.042,0xb39371)
          }
          continue
       }
       B(u,1.931,-2.822,gap-.432,3.683,.319,0x393634)
       for(let s of [-1,1]){
          B(u+s*.914,2.167,-2.573,.092,3.674,.267,steel)
          B(u+s*.914,2.216,-2.427,.041,3.504,.03,white)
       }
       B(u,.4,-1.269,1.865,.586,1.492,0x272626)
       B(u,.701,-1.269,1.928,.084,1.574,0x948a7f)
       B(u,.742,-1.269,1.911,.018,1.552,floor)
       B(u,2.046,-2.623,1.578,3.337,.013,0xa2a19e)
       B(u,3.804,-1.742,1.756,.113,1.98,ink)
       for(let i=-1;i<=1;i++)B(u+.544*i,3.719,-1.632,.089,.059,1.691,white)
       const skin=[0x22282b,0x9d7442,0xc3b299,0xe4ddd3,0x77573e,0x5a1c17]
       const dark=[0x44342c,0x282923,0x4a1819,0x292422,0x1c2435,0x644122]
       atelier?.outfit(u-.071,.751,-1.235,-.232*j,'puffer',skin[j+3],dark[j+3],1.097,0xd6d3ce)
       atelier?.bag(u+.579,.752,-.863,-.613,dark[j+3],0x9c8254,.346,.286,.136)
       for(let i=0;i<3;i++)B(u-.618,.811+i*.104,-.831,.418,.099,.291,[0x7d7567,0x17191e,0x68392b][i])
    }
    card(0,9.519,.106,5.854,1.244,monogram)
    B(-span*.5+.091,5.021,-2.038,.137,10.241,4.195,cherokee)
    G(span*.5,0,-2.036,pi*.5,()=>{
       P(0,4.541,0,4.083,8.543,glass)
       B(0,9.487,-.122,4.119,1.666,.174,ink)
       B(0,4.499,-.063,.146,8.638,.138,ink)
       B(0,.201,-.053,4.09,.389,.113,ink)
    })
    k.night?.light(0,3.965,.35,0xffe6bf,1.417,'store')
 })
}
// General Motors Building looking west toward the cube. Positive x
// runs along the colonnade towards East 58th, positive z is outside.
function gmArcade(k,c,angle){
 const {box:B,plane:P,rod:R,group:G}=k
 const {near,paint,cylinder,glow,pavers}=c
 const onyx=0x29272a,brown=0x655046,steel=0x858c8b
 const width=30.144,depth=gmFace-68.094
 const cap=0xe2dfd9
 const cherokee=near?paint('Cherokee',512,512,(g,W,h)=>{
    const r=k.rng(7671998)
    g.fillStyle='#ddd9d1';g.fillRect(0,0,W,h)
    // Grey, hairline inclusions instead of the masonry coursing in
    // nearby buildings. The shafts have their own stone panel joints.
    for(let i=0;i<79;i++){
       const dx=r()-.53,x=r()*W,y=r()*h
       const b=g.createRadialGradient(x,y,0,x,y,23+r()*127)
       b.addColorStop(0,i%3?'#fff7ef21':'#77798016');b.addColorStop(1,'#dfddd700')
       g.fillStyle=b;g.fillRect(x-165,y-165,330,330)
       if(i%3)continue
       g.lineJoin='round'
       for(let j=0;j<5;j++){
          g.strokeStyle=j%2?'#fffef22a':'#60636515';g.lineWidth=j===4?1.259:r()*3.264
          g.beginPath();g.moveTo(x,y)
          let u=x,v=y
          for(let q=0;q<14;q++){
             u+=5.3+(r()-.5)*14.31
             v+=dx*14.337+(r()-.52)*9.732
             g.lineTo(u,v)
          }
          g.stroke()
       }
    }
    for(let j=0;j<5252;j++){
       g.fillStyle=j%2?'#fdfafa24':'#736d6a25'
       g.fillRect(r()*W,r()*h,.667+r()*1.321,.801+r())
    }
 },1.887,2.489,{roughness:.321}):cap
 const coffer=near?paint('GM soffit',256,256,(g,w,h)=>{
    g.fillStyle='#ece7df';g.fillRect(0,0,w,h)
    g.strokeStyle='#807971';g.lineWidth=1.84
    g.beginPath()
    for(let v of [[0,0],[84,0],[128,39],[172,0],[256,0],[256,96],[214,128],[256,160],[256,256],
                  [172,256],[128,217],[84,256],[0,256],[0,160],[42,128],[0,96]])g.lineTo(...v)
    g.closePath();g.stroke()
    g.beginPath()
    for(let v of [[128,39],[214,128],[128,217],[42,128]])g.lineTo(...v)
    g.closePath();g.stroke()
    g.fillStyle='#1b2429';g.beginPath();g.arc(128,128,6.2,0,tau);g.fill()
    g.fillStyle='#deceaa';g.beginPath();g.arc(128,128,3.92,0,tau);g.fill()
 },gmPitch,depth*.5,{emissive:0x574637,emissiveIntensity:.278}):cap
 B(0,.297,depth*.5,width,.718,depth,pavers)
 B(0,10.318,depth*.5,width,.121,depth,coffer)
 for(let s of [-1,1]){
    // Return each stair corner into the existing side stair. The heights
    // here and in gmWalk are the same treads measured from the street.
    const span=17.243+s*.1
    for(let j=0;j<4;j++){
       const h=.014+.1605*(4-j),side=15.072+j*.412,d=depth-j*.412
       B(s*(side+.206),h*.5,d*.5,.412,h,d,pavers)
       const w=span-side-.412
       B(s*(side+.412+w*.5),h*.5,d-.206,w,h,.412,pavers)
       if(near){
          B(s*(side+.404),h-.043,d*.5,.028,.053,d-.089,cap)
          B(s*(side+.449+w*.5),h-.043,d-.397,w-.078,.053,.037,cap)
       }
    }
 }
 for(let i=-5;i<=5;i++){
    const x=i*gmPitch
    if(!near){
       B(x,5.461,7.119,1.18,9.726,1.272,cap)
       continue
    }
    B(x,5.476,7.168,1.157,9.652,1.263,0x9b978e)
    for(let j=0;j<6;j++){
       const lo=.668+1.607*j
       B(x,lo+.804,7.169,1.197,1.593,1.302,cherokee)
    }
    B(x,.69,7.164,1.219,.057,1.328,0xb6afa0)
    B(x,10.287,7.177,1.322,.169,1.339,cherokee)
    if(i<5)for(let j of [1,3]){
       const u=x+gmPitch*.5,z=depth*j*.25
       cylinder(u,10.195,z,.083,.087,.087,onyx,7)
       cylinder(u,10.183,z,.061,.061,.017,glow,7)
    }
 }
 if(!near){
    B(0,5.38,.033,width,9.543,.099,0x525655)
    for(let i=-2;i<=2;i++)B(i*5.94,5.484,.132,1.107,9.516,.134,stone)
    return
 }
 const glass=reflective(k,c,0,angle)
 B(0,.308,-2.018,width,.688,4.039,pavers)
 B(0,10.161,-1.912,width,.158,4.21,cap)
 B(0,5.349,-4.101,width,9.727,.109,0xbfaf97)
 const atm=0x59493c
 for(let i=-5;i<=5;i++){
    const x=i*gmPitch
    B(x,5.402,-3.868,.38,9.53,.357,brown)
    B(x,5.369,-3.672,.073,9.159,.084,glow)
    B(x,5.461,-.193,.094,9.646,.136,steel)
    if(i===5)break
    const u=x+gmPitch*.5
    B(u,3.711,-.157,gmPitch-.057,.089,.083,steel)
    B(u,7.182,-.158,gmPitch-.057,.034,.086,steel)
    B(u,8.041,-3.912,gmPitch-.383,4.082,.197,cherokee)
    B(u,5.971,-3.79,gmPitch-.471,.104,.113,brass)
    if(!globalThis.CityShopDepth?.bay?.(k,u,3.225,-3.688,gmPitch-.376,5.124,
         {x:u,w:gmPitch-.376,h:5.124,seed:767+17*i,office:true,entrySide:0})){
       B(u,3.225,-3.74,gmPitch-.41,5.124,.046,atm)
    }
    B(u,9.966,-1.693,.061,.056,3.371,glow)
    const door=abs(u)<7.66
    P(u,door?6.938:5.414,-.046,gmPitch-.024,door?6.343:9.443,glass)
    if(door)P(u,2.121,-.068,gmPitch-.032,2.814,glass)
    if(i%2)B(u,4.637,-2.723,.838,1.837,.247,0xbca884)
 }
 for(let i of [-1,0,1]){
    const x=i*5.94
    B(x,.678,1.873,3.422,.036,2.54,0x493f3c)
    for(let j=-4;j<=4;j++)B(x+j*.341,.698,1.919,.012,.009,2.322,0x72665a)
    const Z=gmFace-74.487
    cylinder(x,3.612,Z,1.241,1.246,.094,onyx,20)
    cylinder(x,3.694,Z,1.291,1.291,.287,steel,24)
    cylinder(x,3.986,Z,1.297,1.302,.061,0xe4ded2,24)
    cylinder(x,.695,Z,.074,.076,2.961,brown,8)
    for(let q=0;q<4;q++){
       const theta=q*pi*.5+.164*i
       G(x,0,Z,theta,()=>{
          P(.552,2.146,0,1.089,2.793,glass)
          for(let y of [.794,1.721,3.48])B(.553,y,0,1.106,.054,.061,steel)
          B(1.113,2.132,0,.052,2.753,.065,steel)
       })
    }
    for(let s of [-1,1]){
       for(let q=0;q<6;q++){
          const a=(q-3)*pi/12,b=a+pi/12
          const u=x+s*1.197*cos(a),v=Z+1.197*sin(a)
          const U=x+s*1.197*cos(b),V=Z+1.197*sin(b)
          c.face([[u,.72,v],[U,.72,V],[U,3.625,V],[u,3.625,v]],glass)
          R(u,.721,v,u,3.631,v,.019,steel,5)
          R(u,.751,v,U,.751,V,.036,steel,5)
       }
    }
    for(let j of [-1,1])B(x+j*1.926,5.369,-.166,.169,9.529,.262,bronze)
 }
 k.phases(function flankWindows(){gmShops(k,c,glass,cherokee)})
}
function general(k,c,angle){
 const {near,far,paint,marble,card,cylinder}=c,{box,plane}=k
 const glass=far?0x334048:paint('gm',512,1024,(g,w,h)=>{
    const r=k.rng(1968)
    g.fillStyle='#1e282e';g.fillRect(0,0,w,h)
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
       let x=i*128,y=j*128
       const grad=g.createLinearGradient(x,y,x+116,y+98)
       grad.addColorStop(0,'#50626e');grad.addColorStop(.56,'#39464f');grad.addColorStop(1,'#3f505a')
       g.fillStyle=grad;g.fillRect(x+3,y+11,122,110)
       for(let a=0;a<4;a++){
          g.fillStyle=r()>.67?'#17202944':'#bfc6bc15';g.fillRect(x+2+a*31,y+11,30,110)
       }
       if(r()>.78){g.fillStyle='#d3ccab81';g.fillRect(x+6,y+14,116,r()*77)}
       if(r()>.79){g.fillStyle='#d7c7a095';g.fillRect(x+41,y+23,44,3)}
       g.fillStyle='#181f25';g.fillRect(x+62,y+10,4,114);g.fillRect(x,y+86,128,3)
       g.fillStyle='#847c6b';g.fillRect(x,y+4,128,2)
    }
 },12.06,33.01,{roughness:.28})
 const white=near?c.courses('GM marble bands',1,4,'#e3dfd7',.061,5,'#b3afa3'):0xe4dfd3
 function wall(x,z,yaw,span,n,outer=false){
    k.group(x,0,z,yaw,()=>{
       const w=span/n
       if(far){
          c.face([[-span/2,0,.01],[span/2,0,.01],[span/2,211.3,.01],[-span/2,211.3,.01]],0x989fa1)
          for(let i=0;i<n;i++)plane((i+.5)*w-span/2,103,.033,w*.46,205.8,white)
          return
       }
       // The marble western colonnade supports the tower above head
       // height. Do not carry the vertical glass wall through that passage.
       const front=outer&&yaw<0
       const along=!outer&&x<94&&span===27.46
       const retreat=along?7.344:0,center=retreat*.5*cos(yaw)
       plane(0,109.87,.025,span,198.04,glass)
       if(!front)plane(center,5.34,.061,span-retreat,10.59,glass)
       for(let i=0;i<=n;i++){
          const u=(i-n/2)*w,high=front||along&&x+u*cos(yaw)<75.53
          const lift=high?10.326:0
          if(!near)plane(u,105.18+.5*lift,.616,i===0||i===n?.853:1.31,210.36-lift,white)
          else box(u,105.18+.5*lift,.31,i===0||i===n?.853:1.31,210.36-lift,.91,white)
          if(near){
             box(u,104.91+.5*lift,.811,.423,209.81-lift,.181,cream)
             if(!high)for(let t of [-1,1])box(u+t*.492,5.474,.642,.145,10.89,.297,clay)
          }
       }
       box(0,11.05,.449,span,1.25,.968,stone)
       box(0,209.25,.481,span,2.29,.972,stone)
       if(near){
          if(!front)for(let y of [2.38,6.91,10.09])box(center,y,.249,span-retreat,.124,.327,bronze)
          for(let y of [105.46,109.61,205.39])box(0,y,.249,span,.34,.327,bronze)
          if(outer&&!front)for(let i=-1;i<=1;i++){
             const x=i*5.94
             cylinder(x,.06,.925,1.319,1.319,3.57,0x344249,16)
             cylinder(x,3.56,.925,1.37,1.37,.312,brass,16)
             for(let j=0;j<10;j++)box(x+sin(j*tau/10)*1.32,1.841,.925+cos(j*tau/10)*1.32,.064,3.58,.084,brass)
          }
          if(outer&&!front){
             box(0,4.036,1.339,16.71,.119,2.747,stone)
             box(0,3.956,2.651,16.82,.123,.147,brass)
             for(let j=-4;j<=4;j++)box(j*1.813,3.938,1.376,1.362,.089,.328,c.glow)
          }
       }
    })
 }
 // The tall slab is offset westward on its full-block two-story plinth.
 const x=113.95,z=-15.55
 const base=far?0:10.321
 box(x,105.12+base*.5,z,91.47,210.24-base,30.12,ink)
 box(x,105.13,z,36.59,210.26,36.16,ink)
 const salon=near?4.163:0
 box(121.85+salon*.5,5.18,z,92.61-salon,10.36,60.77,glass)
 box(121.85,10.36,z,92.86,.53,60.91,stone)
 for(let s of [-1,1]){
    wall(x+s*45.75,z,s*pi/2,30.13,10,true)
    wall(x,z+s*18.09,s>0?0:pi,36.59,12)
    for(let t of [-1,1]){
       wall(x+t*32.02,z+s*15.08,s>0?0:pi,27.46,9)
       wall(x+t*18.31,z+s*16.55,t*pi/2,3.05,1)
    }
 }
 box(x,212.47,z,83.54,5.03,25.28,0x8e9190)
 box(x,214.78,z,83.69,.643,25.67,stone)
 if(far)return
 for(let s of [-1,1]){
    box(x,210.74,z+s*14.96,91.71,1.16,.44,cream)
    box(x+s*45.75,210.74,z,.42,1.16,30.41,cream)
    box(121.86,6.05,z+30.461*s,92.57,.244,.216,stone)
    if(near)for(let j=0;j<30;j++)box(76.65+j*3.079,5.17,z+30.404*s,.183,10.28,.204,stone)
    if(near&&s>0)for(let j=0;j<20;j++)box(121.86+46.367*s,5.17,z-29.191+j*3.072,.157,10.28,.271,stone)
 }
 k.group(gmFace,0,gmZ,-pi*.5,()=>k.phases(function marbleArcade(){gmArcade(k,c,angle)}))
 if(near)k.phases(function gmMechanical(){
   for(let s of [-1,1]){
      for(let j=0;j<5;j++)box(122.04,10.629,z+s*(20.44+j*1.985),91.06,.064,.057,shade)
      for(let j=0;j<14;j++)box(78.2+6.71*j,10.638,z+s*24.218,.052,.082,11.52,shade)
      box(121.83,10.961,z+s*30.31,91.637,.68,.251,clay)
   }
   box(136.7,215.31,z,23.28,.42,17.21,shade)
   for(let j=-1;j<=1;j++)for(let t of [-1,1]){
      const X=136.62+j*7.27,Z=z+t*4.09
      cylinder(X,215.6,Z,3.33,3.17,.697,stone,16)
      cylinder(X,216.291,Z,2.94,2.94,.117,iron,16)
      for(let q=0;q<4;q++)box(X,216.395,Z,5.95,.068,.071,shade,q*pi/4)
   }
   for(let j=0;j<8;j++)box(82+j*4.68,215.83,z,3.85,1.82,11.07,j%2?cream:shade)
 })
}

function reflective(k,c,mode,angle){
 // Small analytic urban reflection in the enclosure and the steel skylenses.
 const m=c.mat('mirror'+mode,()=>new k.T.ShaderMaterial({
   side:k.T.DoubleSide,transparent:mode===0,depthWrite:mode!==0,
   uniforms:{time:k.time||{value:0},yaw:{value:angle}},
   vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   varying vec3 vN,vP;
   void main(){
     vP=(modelMatrix*vec4(position,1.)).xyz;
     vN=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
     #include <logdepthbuf_vertex>
   }`,
   fragmentShader:`
   #include <common>
   #include <logdepthbuf_pars_fragment>
   varying vec3 vN,vP;
   uniform float yaw;
   uniform float time;
   void main(){
     #include <logdepthbuf_fragment>
     vec3 view=normalize(vP-cameraPosition);
     vec3 n=normalize(vN);
     if(dot(view,n)>0.)n=-n;
     ${mode===2?'n=normalize(n+.041*vec3(sin(vP.z*13.+time*3.)+sin(vP.x*7.-time),0.,cos(vP.x*11.+time*2.)+sin(vP.z*5.-time*2.2)));':''}
     vec3 r=reflect(view,n);
     float f=1.-abs(dot(view,n));
     float a=atan(r.x,r.z)-yaw;
     float b=floor(a*4.8);
     float height=.11+fract(245.73*sin(b*25.3))*.68;
     vec3 sky=mix(vec3(.83,.882,.94),vec3(.133,.31,.57),clamp(r.y*1.1,0.,1.));
     vec2 grid=vec2(a*36.,16.*r.y);
     vec2 aa=max(fwidth(grid),vec2(.021));
     vec2 tint=smoothstep(.1-aa,.1+aa,abs(fract(grid)-.5));
     float pane=mix(tint.x*tint.y,.64,smoothstep(.16,.58,max(aa.x,aa.y)));
     vec3 building=mix(vec3(.56,.512,.44),vec3(.084,.12,.145),pane);
     vec3 refl=mix(building,sky,step(height,r.y));
     if(r.y<-.059)refl=mix(vec3(.079,.095,.095),vec3(.49,.474,.423),smoothstep(.06,.51,-r.y));
     #ifdef CITY_LOCAL_GLASS
       // A shallow bend in the laminated glass reflects the masonry and
       // the trees across the avenue while keeping the portal transparent.
       if(f<.952&&r.y>-.519){
          vec2 tangent=vec2(n.z,-n.x);
          vec2 slope=vec2(dot(tangent,r.xz),r.y)/max(.098,dot(n,r));
          slope.x+=.0035*sin(dot(tangent,vP.xz)*2.184)*sin(vP.y*.761);
          refl=mirrorVista(vP,n,slope,refl,sky,.86);
       }
     #endif
     ${mode===0?'gl_FragColor=vec4(mix(vec3(.174,.446,.449),refl,.911),.139+.479*pow(f,3.16));':mode===1?'gl_FragColor=vec4(refl*vec3(.887,.896,.931)+.019,1.);':'gl_FragColor=vec4(mix(vec3(.068,.124,.117),mix(sky*.48,refl,.27),.18+.5*f*f)+.016*sin(55.*r.y+time*1.7),1.);'}
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
 }))
 if(mode===0){m.userData.noShadow=true;m.forceSinglePass=true}
 if(mode!==2&&!m.userData.frameGlass){
    m.onBeforeCompile=s=>window.CityLocalGlass?.(k,s,true)
    m.userData.frameGlass=true
 }
 return m
}
function apple(k,c,bldg){
 const angle=bldg.ry
 if(c.far)return
 const {T,near,paint,mat,face,card,cylinder,lathe,disk,pavers,glow}=c
 const {box,rod}=k
 const Y=.656
 const pane=reflective(k,c,0,angle),steel=reflective(k,c,1,angle)
 const edge=0x577b77,light=0xb7cbc4
 const open=near&&window.AppleFifth&&window.PlazaLobby?.kit
 const sides=!!window.AppleFifth?.sideAccess
 function slab(x,y,w,h,d){
    if(!open)return box(x,y,cubeZ,w,h,d,pavers)
    const r=4.398
    for(const s of [-1,1]){
       const t=w*.5-r+s*(x-cubeX)
       if(sides&&s>0){
          // Preserve a strip of material through the paired returns.
          const a=6.029,b=13.934,i=23.886,j=27.891,L=r+t
          box(cubeX+(r+a)*.5,y,cubeZ,a-r,h,d,pavers)
          box(cubeX+(L+b)*.5,y,cubeZ,L-b,h,d,pavers)
          box(cubeX+(a+b)*.5,y,cubeZ,b-a,h,i*2,pavers)
          for(let q of [-1,1])box(cubeX+(a+b)*.5,y,cubeZ+q*(j*.5+d*.25),b-a,h,d*.5-j,pavers)
       }else box(cubeX+s*(r+t*.5),y,cubeZ,t,h,d,pavers)
       box(cubeX,y,cubeZ+s*(d*.25+r*.5),r*2,h,d*.5-r,pavers)
    }
 }
 slab(53.843,.306,28.517,.634,56.694)
 for(const [s,d] of [[-1,northLanding],[1,southLanding]])
    box(53.84,-.107,cubeZ+s*(stairEnd+d/2),28.51,.26,d,pavers)
 for(let i=0;i<4;i++){
    const y=.04+(i+1)*.154
    box(38.17+(i+.5)*.354,y*.5,cubeZ,.354,y,56.681,pavers)
    if(near)box(38.17+i*.354,y-.032,cubeZ,.063,.081,56.68,stone)
    for(let s of [-1,1])box(53.84,y/2,cubeZ+s*(stairEnd-(i+.5)*.354),28.51,y,.354,pavers)
 }
 slab(53.84,.64,28.508,.032,56.7)
 // Three large glass leaves span each side of the nine metre cube.
 k.group(cubeX,Y,cubeZ,-pi/2,()=>{
    const r=4.5,h=9
    for(let j=0;j<4;j++)k.group(0,0,0,j*pi*.5,()=>{
       for(let i of [-1,0,1]){
          if(open&&!j&&!i)card(0,6.27,r,2.998,5.46,pane)
          else card(3*i,4.5,r,2.998,h,pane)
          box(i*3-1.5,4.51,r,.023,9,.043,edge)
          if(near){
             box(i*3-1.48,4.51,r-.26,.043,9,.519,pane)
             for(let z of [r-.041,r-.52])box(i*3-1.482,4.51,z,.031,9,.048,light)
             for(let y of [.334,3.099,5.654,8.691]){
                box(i*3-1.479,y,r-.119,.087,.112,.178,steel)
                rod(i*3-1.479,y,r-.041,i*3-1.479,y,r+.027,.024,iron,6)
             }
          }
       }
       box(0,h,r,9.04,.061,.083,light)
       const xs=open&&!j?[-3,3]:[0]
       for(let x of xs){
          box(x,.051,r,x?3.07:9.07,.095,.125,edge)
          box(x,.117,r,x?3.07:9.07,.029,.148,light)
       }
    })
    box(0,8.97,0,8.98,.048,8.98,pane)
    for(let t of [-1,1]){
       box(1.5*t,8.68,0,.064,.526,8.98,pane)
       box(1.5*t,8.38,0,.033,.042,8.97,light)
       box(0,8.918,1.5*t,8.928,.044,.051,light)
    }
    if(!open)disk(0,.037,0,3.536,ink,40)
    if(near&&!open){
    // Fallback if only the exterior module is available.
    for(let i=0;i<30;i++){
       const a=i*tau/30,b=a+.194,r=3.415*.991**i,h=.225-i*.0059
       const at=(t,R,y)=>[R*sin(t),y,R*cos(t)]
       face([at(a,r,h),at(b,r,h),at(b,1.535,h),at(a,1.535,h)],i>24?0x3d3934:i>17?0x786850:i>8?0xa18d70:0xc9bb9e)
       face([at(a,r,h+.004),at(a+.011,r,h+.004),at(a+.011,1.616,h+.004),at(a,1.616,h+.004)],i<16?light:shade)
       if(i<25)rod(...at(a,r-.13,h+.927-.027*i),...at(b,r-.18,h+.895-.027*i),.033,steel,4)
    }
    cylinder(0,.038,0,1.49,1.49,3.268,pane,28)
    cylinder(0,3.296,0,1.539,1.539,.134,steel,32)
    cylinder(0,3.423,0,1.452,1.452,.067,light,32)
    for(let i=0;i<24;i++){
       const a=i*tau/24
       box(1.51*sin(a),1.68,1.51*cos(a),.056,3.27,.076,i%2?light:iron,a)
       if(i>3&&i<21){
          const R=3.408,b=a+tau/24
          face([[R*sin(a),.098,R*cos(a)],[R*sin(b),.098,R*cos(b)],[R*sin(b),1.238,R*cos(b)],[R*sin(a),1.238,R*cos(a)]],pane)
          rod(R*sin(a),1.238,R*cos(a),R*sin(b),1.238,R*cos(b),.053,light,5)
          if(i%2===0)rod(R*sin(a),.094,R*cos(a),R*sin(a),1.24,R*cos(a),.039,steel,4)
       }
    }
    for(let x of [-3.12,-1.55,0,1.55,3.12]){
       box(x,1.76,4.566,.051,3.533,.073,light)
       if(abs(x)===1.55)for(let t of [-1,1])box(x+t*.224,1.55,4.704,.063,1.585,.054,steel)
    }
    box(0,3.54,4.55,6.316,.133,.144,steel)
    }
    if(open){
       for(const s of [-1,1]){
          box(s*1.535,1.77,4.526,.048,3.555,.069,steel)
          box(s*1.461,1.746,3.788,.033,3.48,1.374,pane)
          for(const x of [1.438,1.49])box(s*x,1.355,3.173,.029,1.132,.041,steel)
          for(const y of [.054,3.465])box(s*1.456,y,3.756,.063,.069,1.451,light)
       }
       box(0,3.54,4.535,3.123,.101,.084,steel)
       box(0,3.633,4.525,3.264,.031,.093,edge)
       for(let s of [-1,1]){
          const u=s*1.535
          for(let y of [.277,1.759,3.109]){
             box(u,y,4.529,.101,.122,.067,steel)
             box(u,y,4.582,.068,.074,.043,0x22292b)
          }
          for(let q=-2;q<=2;q++){
             rod(s*1.427,1.428,3.81+.122*q,s*1.495,1.428,3.81+.122*q,.018,light,5)
          }
          box(s*2.232,1.291,4.529,.447,.036,.029,steel)
          for(let t=0;t<6;t++)box(s*(1.96+.095*t),1.399,4.522,.064,.018,.011,light)
       }
    }
    // A double-faced sign in the centre of the volume. It is thick
    // enough to read as a suspended fixture from the side entrances.
    const badge=mat('fruit',()=>{
       const m=new T.MeshStandardMaterial({color:0xe5f4f3,emissive:0xfffdf4,emissiveIntensity:1.036,roughness:.267})
       m.name='Fifth Avenue • illuminated wayfinding'
       m.userData.noShadow=true
       return m
    })
    const emblem=c.cache.cubeFixture??=(()=>{
       const a=new T.Shape(),b=new T.Shape()
       a.moveTo(119,180);a.bezierCurveTo(73,210,23,173,36,111)
       a.bezierCurveTo(44,70,74,22,97,34)
       a.quadraticCurveTo(120,46,146,36)
       a.bezierCurveTo(172,21,201,65,208,88)
       a.bezierCurveTo(172,105,167,147,200,167)
       a.bezierCurveTo(178,200,146,189,119,180);a.closePath()
       b.moveTo(125,191);b.bezierCurveTo(125,213,142,235,169,237)
       b.bezierCurveTo(170,214,151,193,125,191);b.closePath()
       return new T.ExtrudeGeometry([a,b],{curveSegments:8,depth:9,steps:1,bevelSegments:1,
         bevelThickness:1.009,bevelSize:.954}).translate(-121,-129,-4.5).scale(.01217,.01217,.01217)
    })()
    k.add(emblem,badge,new T.Matrix4().makeTranslation(0,6.018,.157))
    if(near){
       for(let x of [-.487,.545]){
          rod(x,6.418,.154,x,8.911,.154,.007,shade,4)
          rod(x,8.741,.154,x,8.954,.154,.031,steel,6)
       }
       k.night?.light(0,5.838,.417,0xedfbff,1.54,'store')
    }
 })
 // The 15 x 7 lighting grid turns into a 5 x 5 square of clear
 // structure at the cube. Eighteen of the rooflights double as seats.
 for(let i=-3;i<=3;i++)k.phases(function roofLights(){
    for(let j=-7;j<=7;j++){
       if(abs(i)<=2&&abs(j)<=2)continue
       const x=cubeX+skyPitch*i,z=cubeZ+skyPitch*j
       const lens=abs(i)<=1&&abs(j)>=4&&abs(j)<=6
       if(lens){
          if(near){
             lathe(x,Y,z,[[1.18,0],[1.228,.246],[1.097,.548],[.838,.698],[.562,.666],[.454,.537]],steel,24)
             disk(x,Y+.548,z,.501,ink,18)
             disk(x,Y+.556,z,.316,0x88a7ab,14)
          }else disk(x,Y+.08,z,1.08,steel,10)
       }else{
          if(near){
             disk(x,Y+.009,z,.513,steel,24)
             disk(x,Y+.014,z,.478,shade,24)
          }
          disk(x,Y+.021,z,.449,glow,near?24:9)
       }
    }
 })
 for(let s of [-1,1]){
    const z=cubeZ+s*24.31
    k.phases(function planter(){
       const wide=sides?17.13:21.4,mid=41.374+wide*.5
       box(mid,Y+.193,z,wide,.461,4.84,stone)
       box(mid,Y+.41,z,wide-.22,.082,4.448,0x3b4732)
       if(sides){
          box(59.237,Y+.187,z-.885*s,1.782,.428,.554,stone)
          for(let i=0;i<4;i++){
             const X=68.094+(i+.5)*.412,y=.014+.1605*(4-i)
             box(X,y*.5,cubeZ+s*22.784,.412,y,11.082,pavers)
             if(near)box(X+.168,y-.039,cubeZ+s*22.784,.064,.089,11.078,stone)
          }
       }
       box(52.074,Y+.47,z-2.75*s,21.23,.131,1.572,reflective(k,c,2,angle))
       box(52.074,Y+.233,z-3.49*s,21.53,.582,.284,stone)
       if(near){
          for(let j=-5;j<=5;j++){
             box(52.074+j*1.926,Y+.62,z-2.25*s,.083,.172,.083,light)
             box(52.074+j*1.926,Y+.291,z-3.619*s,.038,.527,.063,clay)
          }
          for(let j=0;j<6;j++){
             const x=40.218+j*4.366
             cylinder(x,Y,z-4.741*s,.12,.109,.809,steel,10)
             cylinder(x,Y+.793,z-4.741*s,.123,.128,.09,light,10)
          }
       }
    })
    for(let i=0;i<7;i++)k.phases(function treePair(){
       for(let t of [-1,1])plant(k,c,sides?42.622+i*2.427:43.09+i*3.011,z+1.146*t,Y+.44,5.1+c.rand()*.878,sides?3.024:3.47)
    })
 }
 if(open)k.phases(function store(){k.group(cubeX,0,cubeZ,0,()=>window.AppleFifth.build(k,bldg,c,skyPitch))})
}

// The north and south planters use the same 8,745 leaf chips. Keep the
// seeded sequence and finish the sheet before a tree can reference it.
function leafSheet(k,phase,texture,raster){
 const map=texture(256,256,g=>{
    const random=k.rng(1904)
    for(let first=0;first<265;first+=20)phase(function leaves(){
     for(let j=first;j<min(265,first+20);j++){
       const a=random()*tau,d=107*Math.sqrt(random()),X=128+d*sin(a),Z=128+d*cos(a)
       const v=.28+random()*.33+.34*(1-Z/256)
       for(let i=0;i<33;i++){
          const t=random()*tau,r=16*random(),b=v*(.84+.33*random())
          g.fillStyle='rgb('+floor(122*b)+','+floor(153*b)+','+floor(64*b)+')'
          g.fillRect(X+r*sin(t),Z+r*cos(t),1+5*random(),1.7+3.38*random())
       }
     }
     raster(g)
    })
 })
 map.wrapS=map.wrapT=k.T.RepeatWrapping
 return map
}
function plant(k,c,x,z,y,h,w){
 const {T,near}=c
 const canopy=c.mat('foliage',()=>new T.MeshBasicMaterial({map:k.shared.plazaLeaves,alphaTest:.44,side:T.DoubleSide,vertexColors:true}))
 const count=near?11:3
 for(let i=0;i<count;i++){
    const a=i*2.4+x,b=(i+.5)/count,r=near?w*.246*sin(pi*b):0
    const G=new T.PlaneGeometry(near?w*.779:w,near?h*.549:h*.771)
    const gain=.65+.28*b+.15*sin(a)
    G.setAttribute('color',new T.Float32BufferAttribute([gain,gain,gain,gain,gain,gain,gain*.45,gain*.45,gain*.45,gain*.45,gain*.45,gain*.45],3))
    G.rotateX(near?-.18-.57*b:i===1?-pi/2:0)
    G.rotateY(a+1.3)
    G.translate(x+r*sin(a),y+h*(near?.424+.47*b:.6),z+r*cos(a))
    k.add(G,canopy)
    if(i<2&&near)k.rod(x,y+h*.212,z,x+.31*w*sin(a),y+h*.51,z+.31*w*cos(a),.065,0x554637,4)
 }
 k.rod(x,y,z,x,y+h*.54,z,.028*h,0x554232,near?7:4)
}

function pulitzer(k,c,angle){
 // The standalone Plaza build still supplies the coarse fallback.
 if(window.Landmarks?.pulitzer||c.far)return
 const {T,near,paint,card,cylinder,lathe,disk,marble,pavers,face,curb}=c,{box,rod,plane}=k
 const water=reflective(k,c,2,angle),granite=0xa59c8e,lip=0xcfc7b7
 box(-6.18,.048,-16.73,45.03,.098,62.26,pavers)
 for(let s of [-1,1]){
    box(FX+s*15.184,.227,-15.41,1.68,.273,19.55,stone)
    box(FX+s*15.184,.395,-15.41,1.418,.262,19.34,0x445632)
    box(FX+s*10.83,.235,-37.04,6.91,.311,12.48,clay)
    box(FX+s*10.83,.414,-37.04,6.394,.139,11.98,0x506238)
    if(near){
       for(let t of [-1,1])box(FX+s*10.83+t*3.42,.482,-37.04,.161,.266,12.56,stone)
       for(let j=0;j<6;j++)box(FX+s*10.83,.574,-42.11+j*2.028,6.193,.228,1.91,j%2?0x476335:0x456135)
       for(let i=0;i<3;i++){
          const X=FX+18.73*s,Z=-24.68+i*6.33
          box(X,.602,Z,.642,.145,3.94,0x58442e)
          box(X+s*.272,.85,Z,.086,.452,3.96,0x644e37,0,0,-s*.12)
          for(let t of [-1,1])box(X,.371,Z+1.652*t,.488,.548,.118,iron)
       }
    }
    for(let j=0;j<3;j++)plant(k,c,FX+s*(13.05+j*.67),-2.61+5.14*j,.097,9.41+1.61*c.rand(),7.52)
    plant(k,c,FX+s*6.95,8.5,.097,9.68,8.67)
    for(let j=0;j<4;j++)if(near)box(FX+s*20.76,.408,-41.83+j*13.862,.41,.684,.41,0x5b5954)
 }
 // The flat northern cascade fronts a successively narrower set of curved ledges.
 k.group(FX,.097,FZ,0,()=>{
    const outlines=[]
    for(let j=0;j<3;j++){
       const w=10.97-.41*j,back=9.78-j*.61,north=-15.81+j*4.41,top=.45+j*.385
       const edge=[[-w,back],[-w,north],[-6.94,north]]
       for(let i=0;i<=14;i++){
          const a=-pi*.264+i*pi*.528/14
          edge.push([8.551*sin(a),north+5.432-8.291*cos(a)])
       }
       edge.push([6.94,north],[w,north],[w,back],[-w,back])
       const y=.035+j*.381
       curb(edge,y,.359,.457,granite)
       curb(edge,top-.039,.431,.127,lip)
       for(let i=0;i<edge.length-1;i++){
          const [x,z]=edge[i],[X,Z]=edge[i+1]
          face([[0,top-.015,0],[X,top-.015,Z],[x,top-.015,z]],water)
       }
       outlines.push(edge)
       if(near)for(let t of [-1,1]){
          const x=t*(j===0?5.2:4.81),z=north-1.16
          box(x,top,z,.624,.247,.382,shade)
          cylinder(x,top+.079,z,.301,.247,.236,granite,8)
          rod(x,top+.212,z,x,top+.072,z-.568,.163,lip,6)
       }
    }
    const core=[[6.31,1.136],[6.38,1.314],[6.18,1.448],[5.88,1.472],[5.81,2.156],[5.954,2.234],[5.915,2.32],[4.75,2.32],[4.72,2.512],[4.59,3.142],[4.739,3.19],[4.728,3.321],[3.86,3.387],[3.77,4.19],[3.857,4.203],[3.846,4.352],[.02,4.365]]
    lathe(0,0,0,core.map(([a,b])=>[a,b*.832]),granite,near?32:16)
    for(let [r,y] of [[6.07,1.211],[5.82,1.908],[4.65,2.714],[3.78,3.582]])disk(0,y,0,r,water,near?32:16)
    lathe(0,0,0,[[1.25,3.533],[1.19,3.73],[.774,3.86],[.747,4.08],[.443,4.185],[.442,4.921],[.556,5.256],[.901,5.341],[1.531,5.554],[1.954,5.971],[2.087,6.22],[2.047,6.34],[1.876,6.342],[1.784,6.17],[.43,6.184],[.35,6.63],[0,6.68]],lip,near?32:12)
    disk(0,6.31,0,1.986,water,near?32:16)
    if(near){
       for(let i=0;i<16;i++){
          const a=i*tau/16
          k.group(0,0,0,a,()=>{
             for(let [R,y] of [[5.85,1.51],[4.62,2.314],[3.79,3.099]]){
                box(0,y,R,.161,.711,.189,clay)
                box(0,y+.32,R,.241,.136,.29,lip)
             }
             rod(.086,5.358,.912,.086,6.16,2.006,.057,stone,5)
          })
       }
       const spray=c.mat('spray',()=>new T.ShaderMaterial({
          transparent:true,depthWrite:false,side:T.DoubleSide,
          uniforms:{time:k.time||{value:0}},
          vertexShader:`
          #include <common>
          #include <logdepthbuf_pars_vertex>
          varying vec2 tc;
          void main(){
             tc=uv;
             gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
             #include <logdepthbuf_vertex>
          }`,
          fragmentShader:`
          #include <logdepthbuf_pars_fragment>
          uniform float time;
          varying vec2 tc;
          void main(){
             #include <logdepthbuf_fragment>
             float n=fract(sin(floor(tc.x*390.)*51.1)*29831.054);
             float q=sin(tc.y*41.-time*(8.+n*13.)+tc.x*376.);
             gl_FragColor=vec4(.71,.84,.9,(.11+.24*n+.08*q)*smoothstep(.11,.47,n));
             #include <tonemapping_fragment>
             #include <colorspace_fragment>
          }`
       }))
       spray.userData.noShadow=true;spray.forceSinglePass=true
       const at=(a,r,y)=>[r*sin(a),y,r*cos(a)]
       for(let i=0;i<48;i++){
          const a=i*tau/48,b=a+tau/48
          const path=[[2.03,6.31],[2.198,6.17],[2.334,5.641],[2.595,3.599]]
          for(let j=0;j<3;j++){
             const p=path[j],q=path[j+1]
             face([at(a,...p),at(b,...p),at(b,...q),at(a,...q)],spray,[[i/48,j*.33],[(i+1)/48,j*.33],[(i+1)/48,(j+1)*.33],[i/48,(j+1)*.33]])
          }
       }
       for(let i=0;i<16;i++)for(let [R,Y] of [[5.88,1.91],[4.69,2.75],[3.83,3.591]]){
          let a=i*tau/16
          rod(...at(a,R,Y),...at(a,R+.183,Y-.706),.042,0xaac2c3,4)
       }
       for(let j=0;j<3;j++)for(let t of [-1,1]){
          const x=t*(j===0?5.2:4.81),z=-17.54+j*4.41,y=.514+j*.385
          for(let i=0;i<7;i++){
             const edge=(q,w)=>[x+w*.099,y-.494*q*q,z-.317*q]
             const a=i/7,b=(i+1)/7
             face([edge(a,-1),edge(a,1),edge(b,1),edge(b,-1)],spray,[[0,a],[.3,a],[.3,b],[0,b]])
          }
          if(j)k.add(new T.RingGeometry(.148,.209,13).rotateX(-pi/2).translate(x,y-.46,z-.31),0xb8cace)
       }
    }
    // Small patinated figure with a supporting leg, turned head and harvest basket.
    const patina=0x394c44
    lathe(0,6.64,0,[[.37,0],[.332,.107],[.31,.183],[.298,.211],[0,.216]],patina,10)
    const form=(x,y,z,w,h,d,rot=0)=>k.add(new T.SphereGeometry(1,near?9:5,near?6:3).scale(w,h,d).rotateZ(rot).translate(x,6.823+y,z),patina)
    form(.061,1.34,0,.281,.431,.198,-.137)
    form(.037,1.055,0,.278,.229,.214)
    form(.132,1.69,.046,.243,.182,.192)
    form(.11,1.911,.038,.083,.145,.081)
    form(.083,2.075,-.029,.133,.189,.151,-.121)
    form(.162,2.164,.047,.144,.132,.136)
    form(.147,.626,.05,.151,.579,.128,-.029)
    form(-.157,.796,-.102,.148,.334,.167,-.31)
    form(-.175,.312,-.088,.092,.306,.088,.211)
    for(let s of [-1,1]){
       form(.131*s,.035,-.036,.093,.069,.176)
       const hand=.143+s*.209
       rod(.089+s*.24,8.56,.043,.207+s*.32,8.291,-.071,.093,patina,7)
       rod(.207+s*.32,8.291,-.071,hand,8.259,-.283,.071,patina,7)
       form(hand,1.42,-.287,.102,.073,.072)
    }
    lathe(.162,8.102,-.327,[[.167,0],[.36,.25],[.37,.282],[.315,.32],[0,.326]],patina,12)
    if(near)for(let j=0;j<6;j++)form(.15+.171*cos(j),1.62,-.366+.122*sin(j),.088,.092,.081)
 })
}
})()
