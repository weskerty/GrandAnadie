'use strict'
// The Met Cloisters. Each rectangle below refers to a public-domain
// Met Open Access object, repacked by sources/cloistersWorks.cjs.
// Object records and installation notes in research/cloisters.md.
;(()=>{
const {PI,min,max,abs,hypot,sqrt,cos,sin,floor,ceil}=Math,tau=PI*2,H=PI*.5,D=[-1,1]
const atlas=[
  [0,0,358,416] /* 467637 */,
  [358,0,427,416] /* 467638 */,
  [785,0,484,416] /* 467639 */,
  [1269,0,455,416] /* 467640 */,
  [0,416,439,416] /* 467641 */,
  [439,416,289,416] /* 467642 */,
  [728,416,293,416] /* 467653 */,
  [1021,416,283,416] /* 467528 */,
  [1304,416,210,416] /* 468232 */,
  [1514,416,210,416] /* 468233 */,
  [0,832,499,330] /* 468230 */,
  [499,832,600,330] /* 470304 */,
  [1099,832,505,330] /* 473007 */,
  [1604,832,60,330] /* 471029 */,
  [1664,832,60,330] /* 471030 */,
  [0,1162,420,232] /* 472381 */,
  [420,1162,365,232] /* 471907 */,
  [785,1162,249,232] /* 470299 */,
  [1034,1162,155,232] /* 471220 */,
  [1189,1162,124,232] /* 472322 */,
  [1313,1162,160,232] /* 470600 */,
  [1473,1162,251,232] /* 471895 */,
  [0,1394,226,148] /* 470309 */,
  [226,1394,112,148] /* 471883 */,
  [338,1394,113,148] /* 470306 */,
  [451,1394,293,148] /* 471970 */
]
const oak=0x75402a,wood=0x492b1a,bronze=0x84562f,brass=0xcca75c,black=0x1e1c19,slate=0x374040,
  iron=0x37322c,cream=0xf0e5c8,white=0xe9dabd,linen=0xd9c9b3,gilt=0xc99a49,rose=0xad5838
function paints(k){
 const T=k.T,c=k.shared||k
 if(c.cloisterPaints)return c.cloisterPaints
 const rnd=k.rng(86901)
 const base=k.tex(4,4,(c,w,h)=>{c.fillStyle='#615d53';c.fillRect(0,0,w,h)})
 base.anisotropy=4
 if(typeof Image!=='undefined'){
   const image=new Image()
   image.decoding='async'
   image.onload=()=>{base.image=image;base.needsUpdate=true}
   image.src='./data/cloisters-works.webp'
 }
 const art=new T.MeshBasicMaterial({map:base,vertexColors:true,side:T.DoubleSide})
 art.name='The Met Cloisters | Open Access'
 art.userData.localOrigin=true;art.userData.noShadow=true
 const lime=k.tex(384,384,(c,w,h)=>{
   c.fillStyle='#cfc4ad';c.fillRect(0,0,w,h)
   const seed=k.tex(96,96,(t,w,h)=>{
     const image=t.createImageData(w,h)
     for(let i=0;i<image.data.length;i+=4){
       const a=143*rnd()+94*rnd()
       image.data[i]=a*1.057;image.data[i+1]=a*.999;image.data[i+2]=a*.932
       image.data[i+3]=255
     }
     t.putImageData(image,0,0)
   })
   for(let [d,o] of [[2,.109],[5,.103],[11,.091],[18,.077]]){
     c.globalAlpha=o
     const r=w*d/3
     c.drawImage(seed.image,0,0,r,r)
   }
   for(let i=0;i<2070;i++){
     c.fillStyle=i%2?'#544443':'#f8f3e6'
     c.fillRect(rnd()*w,rnd()*h,.7+rnd()*1.69,.5+rnd()*.97)
   }
   seed.dispose()
 })
 const boards=k.tex(512,512,(c,w,h)=>{
   const grain=['#724530','#70402d','#865236','#754131','#8e5a41','#8b553a','#7b482d','#794533']
   c.fillStyle='#36251c';c.fillRect(0,0,w,h)
   for(let i=0;i<16;i++){
     let t=rnd()*w
     for(const p of [t-w,t]){
       const y=i*32
       c.fillStyle=grain[floor(rnd()*grain.length)]
       c.fillRect(p+.86,y+.76,w-1.59,30.51)
       c.fillStyle='#ffe2b529';c.fillRect(p+1,y+.72,w-2,1.021)
       c.fillStyle='#17090051';c.fillRect(p+1,y+31,w-2,1)
       for(let j=0;j<88;j++){
         c.fillStyle=j%3?'#24170521':'#ffdeb01a'
         c.fillRect(p+rnd()*w,y+1+rnd()*30,rnd()*w*.668,.34+rnd()*.845)
       }
       if(rnd()<.701)continue
       const a=p+rnd()*w
       c.fillStyle='#49241088'
       c.beginPath();c.ellipse(a,y+18,9,3,0,0,tau);c.fill()
       c.lineWidth=.8;c.strokeStyle='#3a251962'
       for(let j=1;j<5;j++){c.beginPath();c.ellipse(a,y+18,10+j*11,3+j*1.67,0,0,tau);c.stroke()}
     }
   }
 })
 function finish(map,span,emissive,roughness){
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.repeat.set(1/span,1/span);map.anisotropy=4
   return new T.MeshStandardMaterial({map,emissive,roughness,side:T.DoubleSide})
 }
 const plaster=finish(lime,3.26,0x413a2e,.867),timber=finish(boards,3.713,0x231911,.611)
 return c.cloisterPaints={art,plaster,timber}
}
function bind(g){
 const {k,T,box:B,rod:R,group,cylinder,orb}=g
 const {art,plaster,timber}=paints(k)
 // A grid is used for hangings, bowed paper, inset lancets and frescoes.
 // Unlike a flat decal each vertex can move in depth and receive light.
 function piece(id,n,m,point,u=0,v=0,w=1,h=1){
   const [x,y,r,t]=id<26?atlas[id]:[744+(id-26)%8*122,1394+floor((id-26)/8)*37,122,37]
   const p=[],uv=[],tones=[],index=[],q=new T.BufferGeometry()
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const a=i/n,b=j/m,[X,Y,Z,light=1,s=a,t0=b]=point(a,b),tint=light
     p.push(X,Y,Z);tones.push(tint*1.016,tint*.994,tint*.953)
     uv.push((x+2.196+(u+s*w)*(r-4.392))/1724,1-(y+2.141+(1-v-t0*h)*(t-4.282))/1542)
     if(i&&j){
       const A=p.length/3-1,B=A-n-1
       index.push(B-1,B,A,A,A-1,B-1)
     }
   }
   q.setAttribute('position',new T.Float32BufferAttribute(p,3))
   q.setAttribute('color',new T.Float32BufferAttribute(tones,3))
   q.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   q.setIndex(index);k.add(q,art)
 }
 function tile(id,x,y,z,w,h,l=1,u=0,v=0,a=1,b=1,rx=0){
   piece(id,1,1,(s,t)=>[x+(s-.5)*w,y+(t-.5)*h*cos(rx),z+(t-.5)*h*sin(rx),l],u,v,a,b)
 }
 function label(id,x,y,z,w=.312){
   const h=w*.306
   B(x,y,z,w+.012,h+.015,.023,id<26?linen:bronze)
   tile(id+26,x,y,z+.014,w,h,id<26?.68:1.06)
 }
 function title(id,x,y,z,ry,w=.721){
    group(x,y,z,ry,()=>label(id,0,0,0,w))
 }
 function hanging(id,x,y,z,w,h,ry=0,caption=1){
    group(x,y,z,ry,()=>{
      const wall=wood
      B(0,h*.5,-.038,w-.012,h-.016,.064,wall)
      R(-w*.5-.054,h+.021,-.022,w*.5+.054,h+.021,-.022,.035,iron,7)
      for(const t of D){
        orb(t*(w*.5+.057),h+.021,-.022,.048,.043,.043,brass)
        B(t*(w*.5-.027),h-.161,-.056,.031,.393,.031,bronze)
      }
      piece(id,22,9,(u,v)=>{
        const wave=sin(u*19+v*.79+.55*id)+.21*sin(53*u-1.43*v)
        const d=.024+(.006+.009*(1-v))*wave
        const l=id===4?1.663:id<=3?1.529:id===5?1.21:1.106
        const diffuse=.711+.243*sin(PI*v)+.126*v+.11*sin(12*u+v)*v+.049*wave
        return [(u-.5)*w,h*v-.015*sin(PI*u)-.006*(1-v)*sin(8*u+id),d,l*diffuse]
      })
      for(let i=0;i<w/.149;i++)B(-w*.5+.042+i*.149,h+.012,-.021,.066,.103,.048,wood)
      if(caption)label(id,caption*(w*.5-.226),-.203,-.032,.387)
    })
 }
 function inset(id,x,y,z,w,h,ry=0,lum=1,frame=wood,caption=true){
   group(x,y,z,ry,()=>{
     B(0,0,-.059,w+.159,h+.159,.117,frame)
     for(let s of D){
       B((w*.5+.022)*s,0,.004,.047,h+.091,.029,brass)
       B(0,(h*.5+.022)*s,.004,w,.047,.03,gilt)
       B((w*.5+.079)*s,0,.002,.037,h+.176,.063,wood)
       B(0,(h*.5+.077)*s,.002,w+.121,.037,.063,wood)
     }
     tile(id,0,0,.007,w,h,lum)
     if(caption)label(id,w*.5-.142,-h*.5-.224,-.064,.348)
   })
 }

 // The crown contracts continuously to meet the stone reveal. Reuse the
 // Boppard group as six individual lights, with the buttresses between.
 function light(x,y,z,w,h,ry,id=17,lum=1.731,i=0,point=.28){
   group(x,y,z,ry,()=>{
     const a=id===12?i*.168+.004:0,d=id===12?.142:1
     const sill=h-min(h*.39,w*1.023),rise=h-sill
     const crown=u=>sill+rise*sqrt(max(0,1-(2*u-1)**2))*(1-point*abs(2*u-1))
     piece(id,12,8,(u,v)=>[(u-.5)*w,v*crown(u),.021,lum*(.772+.211*sin(PI*u)+.128*v)],a,0,d,1)
     const e=w*.5,step=(u,b=.048)=>[(u-.5)*w,crown(u),b]
     for(let t of D){
        const u=t*e
        B(u,sill*.5,.044,.049,sill,.062,iron)
        B(u+t*.052,sill*.5,.054,.068,sill,.184,linen)
        B(u+t*.088,sill,.091,.172,.071,.205,cream)
     }
     for(let j=1;j<=16;j++){
       R(...step((j-1)/16),...step(j/16),.047,iron,5)
       const u=step((j-1)/16,.059),v=step(j/16,.059)
       u[1]+=.094;v[1]+=.094
       R(...u,...v,.068,cream,5)
     }
     for(let j=1;j<=floor(sill/.629);j++)B(0,sill*j/(floor(sill/.629)+1),.044,w,.029,.031,iron)
     if(id===17||id===21){
       for(let n=1;n<=2;n++)B((n-1.5)*w/3,sill*.5,.037,.029,sill,.019,iron)
       B(0,sill,.061,w,.032,.058,iron)
     }
     B(0,-.071,.111,w+.373,.149,.317,white)
     B(0,-.158,.046,w+.223,.048,.211,linen)
   })
 }
 function triptych(x,y,z,a){
    group(x,y,z,a,()=>{
      // A 64.5 cm high triptych, with hinged oak shutters facing inward.
      const w=1.178,h=.645
      const panels=[[.016,.218,-.29,.24],[.249,.502,0,0],[.768,.212,.291,-.24]]
      for(const [f,d,c,b] of panels){
        const v=d*w,p=c+(c?Math.sign(c)*v*.5*cos(b):0)
        const Q=c?v*.5*abs(sin(b)):0
        group(p,0,Q,b,()=>{
           B(0,0,-.018,v+.024,h+.046,.052,wood)
           for(let i of D){
             B(i*(v*.5+.006),0,.007,.015,h+.023,.021,oak)
             B(0,i*(h*.5+.005),.008,v+.019,.017,.019,oak)
             B(i*(v*.5-.004),0,.016,.008,h,.013,gilt)
             B(0,i*(h*.5-.002),.017,v,.007,.012,gilt)
           }
           piece(11,4,4,(u,t)=>[(u-.5)*v,(t-.5)*h,.018,.953+.264*t+.126*sin(u*PI)],f,0,d,1)
        })
      }
      for(const t of D)for(const u of D)B(t*.299,u*.19,.027,.021,.071,.022,bronze)
      B(0,-.387,0,1.407,.061,.293,wood)
      B(0,-.42,0,1.346,.055,.226,oak)
      for(let t of D){
        B(t*.571,-.517,-.044,.124,.183,.146,wood)
        B(t*.571,-.461,-.018,.153,.071,.191,oak)
      }
      label(11,.818,-.234,-.074,.308)
    })
 }
 function mural(x,y,z,r,h){
   // A painted half dome follows the apse. Flatten a small band along
   // the springing line where the lower scenes meet the curved plaster.
   piece(15,26,14,(u,v)=>{
     const a=(u-.5)*PI,t=v*PI*.494,c=cos(t),d=sin(t)
     const b=c*sin(a),q=.252*b*b
     // Local +Z faces the end of the chapel. Map through its apparent
     // half-circle so the figures stay upright across the painted vault.
     return [x-r*b,y+h*d,z+r*c*cos(a),1.073+.187*c+.19*sin(a),.5+.503*b,q+(.982-q)*d]
   })
 }
 function book(id,x,y,z,w,h,ry,rx=-1.127){
    group(x,y,z,ry,()=>{
      B(0,-.033,0,w+.048,.063,h+.036,wood,0,rx+H)
      const side=id===22?.5:1
      for(let s of D){
         const q=w*.5
         const xx=s*w*.239
         B(xx,.004,0,q,.042,h,cream,0,rx+H,-s*.164)
         const v=side<1?s<0?0:.5:0
         piece(id,7,4,(a,b)=>{
            const t=s>0?a:1-a,f=(b-.5)*h
            const rise=.031+.018*sin(PI*t)+.008*t
            return [s*q*t,f*cos(rx)-rise*sin(rx),f*sin(rx)+rise*cos(rx),.888+.108*sin(PI*t)]
         },v,0,side,1)
      }
    })
 }
 return {plaster,timber,art,piece,tile,title,label,hanging,inset,light,mural,triptych,book}
}
window.CloisterWorks={bind}
})()
