// The curbside blocks along New 42. See research/graceHall.md.
;(()=>{
'use strict'
const {sin,cos,PI,abs,floor,max,min}=Math,H=PI/2
const X=-1114.27966996525,Z=-3770.84484952622,A=.06274657314,C=cos(A),S=sin(A)
const world=(x,z)=>[X+C*x+S*z,Z-S*x+C*z]
const blocks=[],benches=[]
// Station in the surveyed Grand Central frame, curb v, and skin.
// Keep the entrances, service stops and crossing approaches continuous.
const row=(v,items)=>{
  for(const [u,t=0] of items){
     const x=u+1037.56,z=v-76.57,lower=t===1
     blocks.push({x,z,t,w:lower?1.838:1.801,h:lower?.466:.801,d:lower?.557:.623,
       facing:v<76?PI:0,ry:sin(u*1937.311)*.031})
  }
}
row(67.58,[[-1138.61],[-1134.95],[-1131.24,1],[-1127.33],[-1118.73],[-1114.97]])
row(67.55,[[-1090.15],[-1086.72,1],[-1083.16],[-1079.57],[-1076.13]])
row(67.49,[[-1062.43],[-1058.39],[-1054.45],[-1050.65,1]])
row(67.54,[[-1020.03],[-1016.2,1],[-1012.33],[-1008.64]])
row(67.54,[[-983.12],[-979.04],[-975.32,1],[-971.12]])
row(85.934,[[-1134.17,2],[-1130.02,3],[-1125.9,4]])
row(85.07,[[-1091.18,2],[-1087.34,4],[-1083.57,3],[-1079.62,2],[-1075.93,1]])
row(85.04,[[-1058.42,3],[-1054.79,2],[-1051.13,4]])
row(85.32,[[-1015.73,4],[-1011.83,3],[-1008.08,2]])
row(85.32,[[-997.54,3],[-993.77,4],[-989.91,2],[-986.22,1]])
row(85.24,[[-934.98,5],[-931.22,5],[-927.39,1]])
function init(k){
   benches.length=0
   const height=k.height||(()=>0)
   for(let q of blocks){
      const {x,z,t,w,d,ry}=q
      let y=0,count=0,lo=Infinity
      for(let u of [-.5,.5])for(let v of [-.5,.5]){
         const p=height(...world(x+u*w*cos(ry)+v*d*sin(ry),z-u*w*sin(ry)+v*d*cos(ry)))
         y+=p;count++;lo=min(lo,p)
      }
      q.y=y/count;q.pad=max(.022,q.y-lo+.014)
      if(t===1)benches.push([x,z,q.facing+ry,w,q.y+.466])
   }
}
function block(x,z,y){
   if(abs(x)>113||abs(z)<8.015||abs(z)>9.962)return false
   for(let q of blocks){
      const a=x-q.x,b=z-q.z
      if(abs(a)>1.18||abs(b)>.559)continue
      if(abs(a*cos(q.ry)-b*sin(q.ry))<q.w*.5+.13&&abs(a*sin(q.ry)+b*cos(q.ry))<q.d*.5+.116)return true
   }
   return false
}
const cache=new WeakMap()
function paint(k){
   if(cache.has(k))return cache.get(k)
   const {T}=k,r=k.rng(337642)
   const map=k.tex(512,512,c=>{
      const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
      const colors=['#dedfd8','#b9b4aa','#009bcb','#9cc635','#dd9322','#bebdb5']
      for(let t=0;t<6;t++){
        c.save();c.translate(0,t*85);c.beginPath();c.rect(0,0,512,85);c.clip()
        rect(colors[t],0,0,512,85)
        const wrap=t>=2&&t<=4
        if(wrap){
           rect('#f4f3ec',0,35,355,13)
           c.font='bold 10px Arial'
           c.fillStyle='#202934';c.textAlign='center'
           c.fillText('TIMES SQUARE',130,45,146)
           c.fillText('W 42 ST',304,45,49)
        }
        const shade=c.createLinearGradient(0,0,0,85)
        shade.addColorStop(0,'#ffffff1e');shade.addColorStop(.14,'#edf0eb07')
        shade.addColorStop(.77,'#2b1b120b');shade.addColorStop(1,wrap?'#12161c44':'#2723178f')
        rect(shade,0,0,353,85)
        // Formwork, wheel spray and pale scuffs from dragged luggage.
        for(let j=0;j<(wrap?23:99);j++){
          const v=8+r()*37,x=r()*348
          rect(j%3?'#403b2d0f':'#ffffff20',x,84-v,.3+4.85*r(),v)
        }
        for(let n=0;n<2;n++){
           c.fillStyle=n?'#2b2c2838':'#faf6dd59'
           c.beginPath()
           for(let i=0;i<(wrap?129:461);i++){
              const y=r()*81,x=r()*509
              c.rect(x,y,.42+1.57*r(),.41+1.09*r())
           }
           c.fill()
        }
        if(t===1||t===5){
           rect('#4a423a98',0,44,353,1.5)
           rect('#f4f2dd63',0,46,353,.82)
           for(const edge of [7,247,264,343]){
              rect('#5c544925',edge,7,2.2,70)
              rect('#fffde633',edge-1,7,1,69)
           }
        }
        // Use both long returns of the existing 512 page. Fine seams
        // and a seam shadow only belong to the vinyl. Unwrapped units
        // carry tie holes, streaks and the darker lower arris.
        const dust=k.rng(8213+t*517),wash=c.createLinearGradient(0,0,0,84)
        wash.addColorStop(0,'#463e2b0f')
        wash.addColorStop(.084,'#fffad911')
        wash.addColorStop(.646,'#9a9a7910')
        wash.addColorStop(.889,'#7c705539')
        wash.addColorStop(1,'#211c154a')
        rect(wash,0,0,353,85)
        if(wrap){
           for(const x of [6,242,269,335]){
             rect('#231d261f',x,3,1.6,76)
             rect('#fff7e844',x+1.6,3,1,76)
           }
           for(let i=0;i<7;i++){
             const x=10+dust()*232,y=5+dust()*25
             rect('#17302b15',x,y,.91,52-y)
             rect('#e3f2dd24',x+.91,y,.67,53-y)
           }
        }else{
           c.save();c.beginPath();c.rect(0,0,353,85);c.clip()
           for(let i=0;i<17;i++){
             const x=dust()*354,y=dust()*81
             const mist=c.createRadialGradient(x,y,1,x,y,13+dust()*28)
             mist.addColorStop(0,i%3?'#80755935':'#fffde730')
             mist.addColorStop(1,'#8d795b00')
             rect(mist,x-41,y-41,82,82)
           }
           const hole=(x,y,r)=>{
             c.beginPath();c.arc(x,y+.5,r+.33,0,PI*2);c.fillStyle='#f0edd5ab';c.fill()
             c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle='#625f52b2';c.fill()
             c.beginPath();c.arc(x+.12,y-.09,r*.61,0,PI*2);c.fillStyle='#33312bc2';c.fill()
           }
           for(const x of [22,231,278,326])for(const y of [15,68])hole(x,y,1.2)
           for(let i=0;i<18;i++){
             const x=dust()*327,y=54+dust()*22
             rect(i%4?'#2926272a':'#ffffff5f',x,y,6+dust()*18,.67+dust()*.86)
           }
           for(let i=0;i<156;i++){
             const x=dust()*344,y=75-dust()**3*61
             rect('#3b393036',x,y,.36+dust()*1.83,.6+dust()*.69)
             if(i%7===0)rect('#fff9dc5f',x+.08,y+.71,.71,.46)
           }
           c.restore()
        }
        // Top face. The two socket stains meet the actual world
        // centres of the lifting ferrules on the high castings.
        rect('#72695621',354,4,155,77)
        if(t!==1)for(const u of [-.46,.431]){
          const x=432+u/1.801*148
          const g=c.createRadialGradient(x,42,2.9,x,42,11.3)
          g.addColorStop(0,'#73452d88');g.addColorStop(.4,'#8d5e3f3a');g.addColorStop(1,'#795c4300')
          rect(g,x-12,30,24,24)
          for(let j=0;j<13;j++)rect('#6b422b4d',x+12*dust()-6,42+dust()*7,.7,1+5*dust())
        }
        for(let i=0;i<37;i++){
           const x=358+145*dust(),y=8+61*dust()
           rect(i%2?'#27241d27':'#ffffea42',x,y,.4+dust()*2,.51+dust())
        }
        c.restore()
      }
   })
   map.anisotropy=4
   const skin=new T.MeshStandardMaterial({map,roughness:.853,emissiveMap:map,emissive:0x453f37})
   skin.name='W42 · aggregate and painted vinyl'
   const faces=new Map()
   function cast(q,near){
     const mirror=near&&(q.t<2||q.t===5)&&q.ry<0
     const key=q.t+6*Number(!near)+12*Number(mirror)
     if(faces.has(key))return faces.get(key)
     const g=new T.BufferGeometry(),P=[],U=[],I=[],H=q.h,D=q.d,W=q.w
     // A small fillet catches the marquee reflections at walking level.
     const rings=near?[[0,.039],[.057,.005],[H-.067,0],[H-.022,.015],[H,.056]]:[[0,0],[H,0]]
     const edge=(x,z,a,y)=>{
       const h=x*.5-a,d=z*.5-a,r=.047
       return [[-h+r,y,d],[h-r,y,d],[h,y,d-r],[h,y,-d+r],[h-r,y,-d],[-h+r,y,-d],[-h,y,-d+r],[-h,y,d-r]]
     }
     let lower
     const point=([x,y,z],u,v)=>{P.push(x,y,z);U.push(u/512,1-(85*q.t+v)/512)}
     for(const [y,a] of rings){
        const p=edge(W,D,a,y)
        if(lower)for(let j=0;j<8;j++){
           const next=(j+1)%8,A=j%4===0?6:j%2===0?264:343,B=j%4===0?248:j%2===0?342:349
           const j0=P.length/3,f=80-75*lower[j][1]/H,t=80-75*y/H
           const lo=mirror?B:A,hi=mirror?A:B
           point(lower[j],lo,f);point(lower[next],hi,f)
           point(p[next],hi,t);point(p[j],lo,t)
           I.push(j0,j0+1,j0+2,j0,j0+2,j0+3)
        }
        lower=p
     }
     const ix=P.length/3
     for(let p of lower)point(p,432+p[0]/W*148,42+p[2]/D*68)
     for(let j=1;j<7;j++)I.push(ix,ix+j,ix+j+1)
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setIndex(I);g.computeVertexNormals()
     faces.set(key,g)
     return g
   }
   let eyes
   function liftEyes(h){
     if(!eyes){
       const P=[],I=[],C=[]
       const rings=[[.047,-.002,0x49433f],[.043,.008,0x9a9081],[.031,.009,0xb1a491],[.027,.002,0x352f2d]]
       for(const x of [-.46,.431]){
         const first=P.length/3
         for(let j=0;j<4;j++){
           const [r,dy,paint]=rings[j],col=new T.Color(paint)
           for(let i=0;i<8;i++){
             const a=i*PI*.25,q=first+8*j+i,t=first+8*j+(i+1)%8
             P.push(x+r*sin(a),h+dy,r*cos(a))
             C.push(col.r,col.g,col.b)
             if(j)I.push(q-8,t-8,t,q-8,t,q)
           }
         }
         const base=P.length/3
         P.push(x,h+.0016,0);C.push(.016,.014,.013)
         for(let j=0;j<8;j++)I.push(base,base-8+j,base-8+(j+1)%8)
       }
       eyes=new T.BufferGeometry()
       eyes.setAttribute('position',new T.Float32BufferAttribute(P,3))
       eyes.setAttribute('color',new T.Float32BufferAttribute(C,3))
       eyes.setIndex(I);eyes.computeVertexNormals()
     }
     k.add(eyes,k.pigments)
   }
   const b={cast,skin,liftEyes}
   cache.set(k,b);return b
}
function build(k,b,lod){
   if(lod>=2)return
   const {cast,skin,liftEyes}=paint(k),near=lod===0
   k.group(b.x,0,b.z,b.ry,()=>{
      for(let q of blocks){
        const {x,z,y,w,d,ry,h,pad,t}=q
        k.group(x,y,z,ry,()=>{
           k.add(cast(q,near),skin)
           if(!near)return
           // Slotted bases sit on individual full-depth shoes. The
           // narrow shadow reveal remains open along the short ends.
           for(let u of [-.642,0,.642])k.section(u,-pad*.48,0,.371,pad+.003,d-.103,0x5b564d,51)
           if(k.eco)return
           // Recessed steel sockets, arranged along the centre axis.
           if(t!==1)liftEyes(h)
        })
      }
   })
}
window.Landmarks.new42={
   label:'West 42nd Street',lon:-73.98841836945824,lat:40.75665501103541,north:29,
   w:224,depth:21,h:18,absoluteY:true,nearRange:83,midRange:173,benches,
   init,block,build
}
})()
