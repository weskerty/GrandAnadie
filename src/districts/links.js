// NYC footprint feature 2110 skybridges and 1001 forecourt canopies.
// Geometry stays in the original surveyed ring. See research/links.md.
;(()=>{
'use strict'
const L=window.Landmarks||={}
const {sin,cos,atan2,hypot,abs,max,min,ceil,PI}=Math
const slate=0x45484a,soot=0x292c30,silver=0x969790,seal=0x25292b,white=0xe5e2d6
// Relative top, visible depth, component family, floors. Heights for
// records near complex grades are absolute when the fifth field is true.
// 0 glazed, 1 railed, 2 industrial, 3 copper, 4 service, 5 campus.
const links=[
 [1795002,55.47,11.79,3,3],
 [1795003,15.85,4.21,2],
 // The enclosed Chelsea Market passage occupies the upper span only.
 // The High Line draws the separate riveted freight bridge below.
 [1795004,18.59,4.02,0,1],
 [1795008,12.19,4.12,5],
 [1795009,28.04,4.15,5],
 [1795010,50.93,4.22,5,1,true],
 [1795011,51.21,4.15,5,1,true],
 [1795012,34.14,4.65,5],
 [1795013,7.06,1.78,1],
 [1795017,9.27,3.86,5],
 [1795018,21.64,4.04,5],
 [1795019,14.02,3.98,5],
 [1795020,7.48,1.95,1],
 [1795021,10.67,4.23,5],
 [1795022,8.85,3.37,0],
 [1795026,26.82,4.11,0],
 [1795027,8.99,1.96,1],
 [1795029,44.62,3.27,2],
 [1795030,46.01,3.32,2],
 [1795031,17.07,3.47,0],
 [1795032,16.46,3.34,0],
 [1795033,23.27,4.72,4],
 [1795034,18.63,4.08,4],
 [1795035,30.62,5.12,4],
 [1795037,8.54,3.33,0],
 [1795038,9.28,3.43,0],
 [1795039,10.47,4.16,5],
 [1795040,9.47,3.74,0],
 [1795041,14.33,3.96,5],
 [1795042,9.13,3.82,0],
 [1795043,17.09,7.08,0],
 [1795044,102.71,11.27,0,3]
]
function ring(poly){
 // Suppress sub-centimetre chords and nearly collinear survey vertices.
 const p=poly.map(a=>a.slice())
 for(let pass=0;pass<6;pass++){
   let remove=0
   for(let i=p.length-1;i>=0&&p.length>3;i--){
     const [x,z]=p[i],[a,b]=p[(i+p.length-1)%p.length],[u,v]=p[(i+1)%p.length]
     if(hypot(a-x,b-z)<.019||
       (x-a)*(u-x)+(z-b)*(v-z)>0&&abs((x-a)*(v-z)-(z-b)*(u-x))<.016*hypot(u-a,v-b)){
       p.splice(i,1);remove++
     }
   }
   if(!remove)break
 }
 let area=0
 for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[a,b]=p[(i+1)%p.length]
   area+=x*b-z*a
 }
 if(area>0)p.reverse()
 return p
}
function shell(k,b,p){
 const T=k.T,shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x-b.x,z-b.z)))
 const mesh=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,steps:1})
 return {
   slab(top,d,color){
     const m=new T.Matrix4().makeRotationX(PI/2)
     m.scale(new T.Vector3(1,1,d));m.setPosition(b.x,top,b.z)
     k.add(mesh,color,m)
   },
   close(){mesh.dispose()}
 }
}
function each(k,p,y,fn){
 for(let i=0;i<p.length;i++){
   const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],u=X-x,v=Z-z,w=hypot(u,v)
   if(w<.16)continue
   k.group((x+X)*.5,y,(z+Z)*.5,atan2(-v,u),()=>fn(w,i))
 }
}
function draw(k,b,poly,style,floors,y,D,lod){
 const {box:B,plane:P}=k,skin=shell(k,b,poly)
 const railing=style===1,warehouse=style===2,copper=style===3,utility=style===4,campus=style===5
 const green=0x55786d
 const frame=[0xb9bebd,0x565e60,0x584e40,green,0x817a72,0xbcc0bb][style]
 const panel=[0x4d6d7c,0x706960,0x865848,0x445a50,0x7e7770,0x465f6a][style]
 const lintel=[0xc3c6c3,0x5e6c76,0x514e47,0x739d88,0x534f48,0xb1aba2][style]
 const girder=railing?.573:utility?.646:.551
 skin.slab(y+girder,girder,slate)
 if(!railing){
   skin.slab(y+D-.182,D-girder-.182,panel)
   skin.slab(y+D,.182,0x858680)
 }
 skin.close()
 if(lod===2)return
 const near=lod===0
 each(k,poly,y,(w,i)=>{
   if(w<.278)return
   B(0,girder*.45,.051,w,girder*.881,.126,frame)
   B(0,.058,.072,w,.116,.196,seal)
   B(0,girder-.046,.061,w,.09,.239,lintel)
   if(near&&w>1.77){
     // Edge beams, drainpipe and stiffeners below the outer flanges.
     B(0,-.031,-.241,w-.113,.129,.134,soot)
     B(0,-.124,-.288,w-.145,.057,.294,slate)
     const n=ceil(w/2.48)
     for(let j=0;j<n;j++){
       let x=(j+.5-n*.5)*w/n
       B(x,.25,.126,.082,girder-.111,.067,slate)
       B(x,-.087,-.435,.095,.128,.702,slate)
       if(j%3===1)B(x,-.018,-.757,.477,.041,.144,0xb8b19d)
     }
   }
   if(railing){
     const n=ceil(w/1.668),height=D-girder
     for(let h of [girder+.117,D-.021])B(0,h,.043,w,.065,.079,slate)
     for(let j=0;j<n;j++)B((j/n-.5)*w,girder+.5*height,.047,.083,height,.08,slate)
     if(near){
       const pick=ceil(w/.142)
       for(let j=0;j<pick;j++)B((j/pick-.5)*w,girder+.5*height,.042,.023,height-.066,.032,slate)
     }else P(0,girder+.443,.026,w,.347,0x53585a)
     return
   }
   B(0,D-.116,.039,w,.262,.268,frame)
   if(w<.795)return
   const n=max(1,Math.round(w/(utility?2.54:copper?2.745:warehouse?2.31:1.576)))
   const span=w/n,pitch=(D-girder-.16)/floors
   for(let f=0;f<floors;f++){
     const a=girder+pitch*f,m=warehouse?.484:campus?.645:copper?.511:.229,h=pitch-m-.194
     B(0,a+m*.5,.042,w,m,.117,frame)
     B(0,a+pitch-.084,.056,w,.176,.147,lintel)
     if(near){
       B(0,a+m-.041,.087,w,.088,.145,seal)
       if(campus||copper)B(0,a+.096,.125,w,.052,.038,copper?0x97b9a5:slate)
     }
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*span,Y=a+m+h*.5
       const pick=(j*7+f*3+i+Number(b.id))%11
       let glass=utility?0x888378:warehouse?0x373b39:copper?0x354b43:pick===3?0x647781:pick===7?0x385561:0x506673
       P(x,Y,.021,span-.085,h,glass)
       B(x-span*.5+.031,Y,.046,copper?.189:.084,h+.06,.089,frame)
       if(!near)continue
       if(utility){
         B(x,Y,.048,.054,h,.073,slate)
         for(let r of [-1,1])B(x+r*span*.26,Y,.054,span*.485,.137,.091,frame)
       }else{
         B(x,Y+h*.185,.036,span-.079,.042,.037,slate)
         P(x,Y-h*.375,.024,span-.11,h*.23,warehouse?0x282e30:0x304650)
         P(x,Y+h*.388,.025,span-.105,h*.156,pick===1?0xb6a787:0x61747a)
         if(copper||warehouse||campus){
           B(x,Y,.047,.048,h,.062,slate)
           if(copper){
             B(x,Y-.421,.049,span-.092,.045,.054,green)
             B(x-span*.5+.041,a+.227,.121,.246,.312,.13,0x85a496)
           }
         }
       }
     }
     if(campus||utility||warehouse){
       // Staggered diagonal braces frame long industrial and medical spans.
       const bays=Math.round(w/4.43)
       if(bays>=3)for(let j=0;j<bays;j++){
          const pitch=w/bays,dy=h-.068
          B((j+.5-bays*.5)*pitch,a+m+h*.5,.144,hypot(pitch,dy),.116,.117,utility?0x5d594f:lintel,0,0,(j%2?-1:1)*atan2(dy,pitch))
       }
     }
   }
 })
}
for(let [id,top,D,style,floors=1,absolute=false] of links){
 const key=String(id)
 let poly,y
 L['link'+key]={
   bins:[key],ignoreBins:[key],absoluteY:true,nearRange:136,midRange:482,h:top,
   init(k,b){
     poly=ring(b.poly)
     const h=k.height||(()=>0)
     const grade=h(b.x,b.z)
     const highest=max(grade,...poly.map(v=>h(...v)))
     y=max(highest+4.98,(absolute?0:grade)+top-D)
   },
   build(k,b,lod=0){
     draw(k,b,poly,style,floors,y,D,lod)
     // Separate Hunter College crossings at the third and seventh storeys.
     if(id===1795009)draw(k,b,poly,style,1,y-15.82,D,lod)
   }
 }
}
// Demolished 24th Street link still represented by a tall survey plate.
// Keep its original identifier out of both the wall and skyline passes.
L.link1795006={bins:['1795006'],ignoreBins:['1795006'],h:.1,build(){}}

for(let [id,rise] of [[1087012,6.09],[1087019,5.79],[1087652,5.63],[1090867,5.18],[1090885,6.09],[1090951,5.49],[1090969,5.49]]){
 const key=String(id),walls=[]
 let poly,units,y,ry
 L['canopy'+key]={
   bins:[key],ignoreBins:[key],walls,absoluteY:true,nearRange:117,midRange:402,
   init(k,b){
     const h=k.height||(()=>0)
     poly=ring(b.poly);walls.length=0;units=[]
     y=max(...poly.map(v=>h(...v)))+rise-.26
     let w=0
     for(let i=0;i<poly.length;i++){
       const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],width=hypot(X-x,Z-z)
       if(width>w){w=width;ry=atan2(z-Z,X-x)}
     }
     const c=cos(ry),s=sin(ry),n=max(1,Math.floor((w+1)/7.52))
     const pt=(x,z)=>[b.x+c*x+s*z,b.z-s*x+c*z]
     for(let j=0;j<n;j++){
       const pos=(j+.5-n*.5)*w/n,foot=[[-1.441,-.52],[-1.441,.52],[1.441,.52],[1.441,-.52]].map(q=>pt(pos+q[0],q[1]))
       if(!foot.every(q=>CityGeo.contains(poly,...q)))continue
       walls.push(foot.map(q=>CityGeo.rotate(q[0]-b.x,q[1]-b.z,-b.ry)))
       const [u,v]=pt(pos,0),level=h(u,v)
       units.push({u,v,level})
     }
   },
   build(k,b,lod=0){
     const {box:B,plane:P,rod:R}=k
     const sh=shell(k,b,poly),color=[0x27497c,0xb93329,0x2d6c58][id%3],second=id%3===2?0xdabc53:0xe2dbd1
     sh.slab(y,.767,white);sh.close()
     if(lod===2)return
     each(k,poly,y,w=>{
       B(0,-.192,.019,w,.316,.042,color)
       B(0,-.416,.019,w,.054,.042,second)
       B(0,-.677,.026,w,.083,.063,slate)
     })
     for(const {u,v,level} of units)k.group(u,level,v,ry,()=>{
       const roof=y-level-.743
       B(0,roof*.5-.119,0,.558,roof+.286,.502,white)
       B(0,-.097,0,2.886,.456,1.023,0x807971)
       B(0,.276,0,.619,.622,.626,slate)
       for(let sign of [-1,1]){
         const X=.843*sign
         B(X,.857,0,.804,1.48,.58,white)
         B(X,.428,0,.856,.562,.658,color)
         B(X,1.603,0,.863,.21,.654,slate)
         B(sign*1.328,.419,0,.132,.69,.132,0xd1a53c)
         if(lod!==0)continue
         B(0,roof-.11,sign*1.92,1.51,.081,.503,slate)
         B(0,roof-.161,sign*1.92,1.413,.036,.451,0xf8f0d4)
         for(let side of [-1,1]){
           const z=.306*side
           B(X,1.209,z,.677,.414,.059,soot)
           B(X,1.235,z*1.12,.456,.172,.031,0x829c90)
           for(let i=-1;i<2;i++)B(X+i*.191,.851,z,.117,.104,.051,i===1?0x428450:0xe0bb56)
           R(X+sign*.508,1.405,z,X+sign*.509,.411,z,.019,soot,6)
           R(X+sign*.51,.422,z,X+sign*.325,.689,z,.019,soot,6)
           R(X+sign*.325,.701,z,X+sign*.325,1.112,z,.027,soot,6)
         }
       }
     })
   }
 }
}
})();
