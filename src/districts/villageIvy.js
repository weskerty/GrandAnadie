'use strict'
// 248–252 West 11th Street. Datum is the north sidewalk. Plans, the
// canopy profile and the identification of this corner are in
// research/village-ivy.md. No site image is shipped with the geometry.
;(()=>{
const {sin,cos,PI,hypot,atan2,abs,min,max,round}=Math
const iron=0x252320,lead=0x473c33,brass=0xc39352
const mezz=1.4732,top=11.5824,inset=1.242,walkRail=inset+.691
const both=[-1,1],colours=[0xc27356,0xb35b40,0xb96549]
const at=(f,x,z)=>[f.x+x*f.c+z*f.s,f.z-x*f.s+z*f.c]
const offset=(f,x,z)=>[(x-f.x)*f.c-(z-f.z)*f.s,(x-f.x)*f.s+(z-f.z)*f.c]
const uid=id=>id>=1010907&&id<=1010909
function prepare(d,k,b,land,section){
 const {id,p,faces}=d
 if(!uid(id))return
 const f=faces[0],w=f.w,corner=id===1010907
 const [u,v]=at(f,0,-inset),wall={...f,x:u,z:v}
 const run=2.196,steps=8,rise=mezz/steps,width=1.534
 const x=(id===1010908?1:-1)*(w/2-1.261)
 const base=section.height(...at(wall,x,run))
 wall.stoop={x,base,rise,steps,run,width}
 section.stoops.push(wall)
 // The area rail is a solid edge, except at the actual stair. Inset the
 // brick face inside the mapped roof line to preserve the sidewalk lane.
 const a=x-width*.5,t=x+width*.5,h=w*.5
 const depth=-offset(wall,...p[2])[1]
 const edge=corner?h+.633:h
 const wallPath=[[-h,-depth],[edge,-depth],[edge,walkRail],[t,walkRail],
   [t,.026],[a,.026],[a,walkRail],[-h,walkRail]]
 const skip=String(id)
 if(!land.ignoreBins.includes(skip))land.ignoreBins.push(skip)
 land.walls.push(wallPath.map(([u,v])=>{const [X,Z]=at(wall,u,v);return [X-b.x,Z-b.z]}))
 d.ivy={w,h,f:wall,corner,base,depth,side:edge-h}
}
const brickCache=new WeakMap()
function materialBatch(k,m,tint){
 const scan=k.shared?.wallScans
 if(scan){
   if(!brickCache.has(k.shared)){
     const wall=new k.T.MeshStandardMaterial({vertexColors:true,roughness:.873})
     wall.name='West Eleventh, common brick and cut brownstone'
     wall.customProgramCacheKey=()=> 'Village ashlar 1'
     wall.onBeforeCompile=s=>scan.near(s,'office')
     brickCache.set(k.shared,wall)
   }
   m=brickCache.get(k.shared)
 }
 const {T}=k,p=[],c=[],uv=[],ix=[],col=new T.Color()
 function face(a,b,r,t,z,tone,lift=1,shade=1){
   if(r-a<.0001||t-b<.0001)return
   const n=p.length/3
   p.push(a,b,z,r,b,z,r,t,z,a,t,z)
   ix.push(n,n+1,n+2,n,n+2,n+3)
   const size=3.521
   // The shared office scan decodes the course from multiples of
   // 128 in U. Keep the supplied masonry map when scans are unavailable.
   const code=scan?128*(tone===tint?5:19):0
   uv.push(code+a/size,b/size,code+r/size,b/size,code+r/size,t/size,code+a/size,t/size)
   col.set(tone).multiplyScalar(lift*(scan?(tone===tint?.622:.664):1))
   for(let i=0;i<4;i++){
     const s=i<2?shade:1
     c.push(col.r*s,col.g*s,col.b*s)
   }
 }
 function commit(){
   if(!ix.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(ix)
   k.add(g,m)
   g.dispose()
 }
 return {face,commit}
}
function build(k,d,lod,shared){
 const {T,box:B,plane:P,rod:R,sphere:O,group:G}=k
 const {mat,detail,phase}=shared
 const {id}=d,{w,h,f,base,corner,depth,side}=d.ivy
 const {x:door,width:stair,run,rise,steps}=f.stoop
 const n=id-1010907,brick=colours[n],mould=[0xae8770,0x6a4a37,0xd3b494][n]
 const frame=[0x2b231f,0xe0d4bc,0x3b3430][n],corn=[0x2e2622,0x3e2f25,0x625447][n]
 const depth2=depth*.5,roof=top+[0,.016,-.023][n]
 const close=lod===0,fine=close&&!k.eco
 const west=fn=>G(h,0,-depth2,PI*.5,fn)
 const rear=fn=>G(0,0,-depth,PI,fn)
 const ceiling=[1.001,4.535,7.921,10.794],sill=[-.073,1.937,5.742,8.996]
 const row=(x,storey,width,type='sash',bay=0)=>{
   const y=sill[storey],cap=ceiling[storey]
   return {x,storey,width,y,cap,type,bay}
 }
 const front=[],returnWall=[],garden=[]
 for(let i=0;i<=3;i++){
   for(let s of both){
     let x=s*min(1.391,h-1.112)
     if(s*door>0&&i<2){
       if(i)front.push({...row(door,1,1.245,'door'),y:mezz,cap:4.348})
       continue
     }
     front.push(row(x,i,i===0?1.049:i===1?1.241:1.134,'sash',s))
     if(i>0)garden.push(row(x,i,1.04,'back',s))
   }
   // Fourth Street. Two stacks of blind masonry openings with a
   // narrower glazed bay midway along the return.
   for(let pos of [1.137,6.433,10.346]){
     const glazed=pos===6.433
     if(!i&&!glazed)continue
     returnWall.push(row(pos-depth2,i,glazed?.845:1.014,glazed?'narrow':'blind',1))
   }
 }
 function frontLine(x,y,X,Y,z,height,thick,col){
   B((x+X)/2,(y+Y)/2,z,hypot(X-x,Y-y),height,thick,col,0,0,atan2(Y-y,X-x))
 }
 function cutWall(width,holes,isSide=false,isBack=false){
   const L=width*.5
   if(!close){
     P(0,(roof-1.34)/2,0,width,roof+1.34,brick)
     if(lod===2)return
     P(0,.529,.018,width-.001,1.745,isSide?0xb6664e:mould)
     for(let {x,y,cap,width:w,type} of holes){
       if(type==='blind')continue
       P(x,(y+cap)/2,.032,w,cap-y,type==='door'?iron:0x41403a)
       P(x,cap+.061,.048,w+.189,.128,mould)
       P(x,y-.044,.042,w+.101,.087,mould)
     }
     return
   }
   const batch=materialBatch(k,mat.wall,brick)
   const belt=isSide||isBack?0:1.351
   const fill=(a,b,r,t,z=.0,weight=1)=>{
     if(r-a<.0001||t-b<.0001)return
     if(b<belt&&belt>0)batch.face(a,b,r,min(t,belt),z,mould,1.48*weight,.804)
     if(!belt||t>belt)batch.face(a,belt?max(b,belt):b,r,t,z,brick,(n===0?1.86:1.63)*weight,b<.08?.787:.941)
   }
   let cuts=[-1.36,roof]
   for(let {y,cap} of holes)cuts.push(y,cap)
   cuts=[...new Set(cuts)].sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
     const a=cuts[i-1],b=cuts[i]
     let t=-L
     for(let {x,width:w} of holes.filter(o=>o.y<b&&o.cap>a).sort((a,b)=>a.x-b.x)){
       fill(t,a,x-w/2,b);t=x+w/2
     }
     fill(t,a,L,b)
   }
   for(let o of holes){
     const {x,y,cap,width:w,type}=o
     const depth=type==='door'?.224:type==='blind'?.072:.152
     const edge=type==='door'?0x483c31:type==='blind'?0x874c38:0x784d3b
     for(let s of both)P(x+s*w*.5,(y+cap)/2,-depth*.5,depth,cap-y,edge,-s*PI*.5)
     P(x,cap,-depth*.5,w,depth,edge,0,PI*.5)
     P(x,y,-depth*.5,w,depth,mould,0,-PI*.5)
     if(type==='blind')fill(x-w/2,y,x+w/2,cap,-depth,.844)
     else if(type==='door')entrance(o)
     else windowBay(o,isBack)
     if(type!=='door'&&o.storey>0)lintel(o,isSide,isBack)
   }
   batch.commit()
   if(!isBack){
     B(0,1.361,.052,width-.006,.149,.113,mould)
     B(0,1.446,.072,width-.004,.046,.152,n?0x865943:0xc49b7f)
     if(!isSide){
       for(let j=1;j<5;j++)P(0,j*.268,.008,width-.006,.008,0x634337)
     }
   }
 }
 function lintel(o,isSide,isBack){
   let {x,y,width:w,cap,storey:i}=o
   const rich=!isSide&&!isBack&&i===1
   const stone=isSide?0xa67554:isBack?0xb1947c:mould
   B(x,y-.043,.027,w+.147,.098,.204,stone)
   B(x,cap+.056,.019,w+.186,.121,.13,stone)
   if(!fine||isBack)return
   B(x,y-.106,.049,w+.063,.026,.082,isSide?0x79462e:0x754f3a)
   B(x,cap+.132,.033,w+.225,.037,.191,isSide?0xa47358:n===1?0x835d46:0xc8a594)
   if(rich){
     B(x,cap+.178,.044,w+.287,.061,.231,stone)
     B(x,cap+.225,.051,w+.344,.046,.283,stone)
     for(let s of both)B(x+s*(w/2+.027),cap+.041,.081,.089,.212,.167,stone)
   }
 }
 function windowBay(o,isBack){
   const {x,y,width:w,cap,storey:i,type,bay}=o
   const cy=(y+cap)*.5,H=cap-y,a=x-w*.5
   const seed=id+83*i+round(x*11),t=i?frame:iron
   P(x,cy,-.155,w,H,0x231e1a)
   detail.glass(x,cy,-.136,w-.102,H-.114,seed,!!i)
   for(let s of both){
     B(x+s*(w*.5-.033),cy,-.087,.069,H,.12,t)
     B(x,cy+s*(H*.5-.041),-.084,w-.124,.082,.121,t)
   }
   B(x,cy,-.078,w-.128,.062,.084,t)
   if(fine){
     if(i===0||type==='narrow'||n===1||n===2&&i>1){
       B(x,cy,-.092,.023,H-.163,.036,t)
       if(n===1||!i)for(let s of both)B(x,cy+s*(H*.25-.014),-.093,w-.117,.021,.034,t)
     }
     B(x,cy-.039,-.052,w-.128,.024,.074,t)
     for(let s of both)B(x+s*(w*.5-.024),cy,-.016,.032,H,.032,t)
   }
   if(isBack)return
   if(!i){
     // The bars bow over the basement well rather than lying in the pane.
     for(let j=0;j<9;j++){
       const x0=a+.064+(w-.128)*j/8
       const bend=.086*sin(PI*j/8)
       R(x0,y,.04,x0,cy+.061,.039+bend,.013,iron,4)
       R(x0,cy+.061,.039+bend,x0,cap,.035,.013,iron,4)
     }
     for(let s of both)B(x,cy+s*(H*.5-.053),.036,w+.052,.031,.042,iron)
     return
   }
   if(i>1&&n===2&&bay>0&&fine){
     B(x,y+.222,.017,w-.125,.422,.261,0xc3b9a5)
     B(x,y+.226,.164,w-.172,.357,.049,0x605e56)
     for(let j=0;j<11;j++)B(x,y+.064+j*.032,.197,w-.188,.012,.031,0xbdb5a9)
   }
 }
 function entrance(o){
   const {x,y,width:w,cap}=o,H=cap-y,cy=(cap+y)*.5
   const paint=corner?0x221f1c:n===1?0x32312c:0x51362b
   const dark=0x181511,head=cap-.414
   P(x,cy,-.224,w,H,dark)
   B(x,(head+y)/2,-.173,w-.086,head-y,.083,paint)
   detail.glass(x,cap-.214,-.134,w-.139,.306,id+127,true)
   for(let s of both){
     B(x+s*(w/2-.039),cy,-.099,.078,H,.197,paint)
     B(x,(s>0?cap:head),-.046,w,.109,.173,paint)
     const u=x+s*w*.197
     for(let a of [0,1]){
       const h=a?1.067:.431,v=y+(a?1.342:.428)
       B(u,v,-.103,w*.313,h,.057,dark)
       if(a)detail.glass(u,v,-.066,w*.249,h-.081,id+7*s,true)
       else B(u,v,-.077,w*.263,h-.106,.048,paint)
       if(fine)for(let j of both){
         B(u+j*w*.147,v,-.055,.019,h-.012,.022,lead)
         B(u,v+j*(h*.5-.014),-.054,w*.291,.022,.021,lead)
       }
     }
     const u2=x+s*(.5*w+.067)
     B(u2,cy,.047,.138,H+.123,.152,mould)
     B(u2,cap-.053,.082,.208,.131,.189,mould)
     B(u2,y+.129,.083,.177,.213,.172,mould)
     B(u2,cy,.127,.072,H-.417,.022,n===2?0xc69974:0x775741)
     if(fine){
       B(x+s*.178,cap-.208,-.094,.021,.314,.036,paint)
       const b=u2+s*.251
       B(b,y+1.638,.052,.109,.217,.102,iron)
       R(b,y+1.578,.12,b,y+1.578,.233,.025,iron,6)
       B(b,y+1.739,.231,.144,.254,.156,0xe2cdac)
       for(let y0 of [1.598,1.87])B(b,y+y0,.232,.199,.036,.212,iron)
       B(b,y+1.909,.233,.117,.044,.135,iron)
       for(let v0 of both)B(b+v0*.074,y+1.741,.313,.017,.261,.021,iron)
     }
   }
   B(x,y+.128,-.099,w-.19,.115,.035,0x523725)
   B(x,y+1.041,-.092,.075,.208,.038,brass)
   O(x,y+1.073,-.036,.048,.048,.038,brass)
   B(x-.207,y+.693,-.055,.263,.062,.033,brass)
   B(x-.207,y+.699,-.034,.217,.024,.014,dark)
   // Lettering uses a reserved narrow strip above the single leaf
   // in the ivy atlas. Keep it legible from the first step.
   const number=new T.PlaneGeometry(.379,.136)
   const uv=number.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(256+n*85+(j%2?82:3))/512,1-(256+(j<2?3:31))/512)
   k.add(number,vineAtlas(k),new T.Matrix4().makeTranslation(x,cap-.179,-.031))
   number.dispose()
   // A shallow segmental hood above each of the paired entrances.
   const u=w*.5+.223
   if(n===2){B(x,cap+.197,.105,u*2,.246,.249,mould);return}
   const yy=t=>cap+.136+.163*(1-t*t)
   for(let j=0;j<8;j++){
     let a=j/4-1,b=a+.25
     frontLine(x+u*a,yy(a),x+u*b,yy(b),.078,.209,.216,mould)
     frontLine(x+u*a,yy(a)+.093,x+u*b,yy(b)+.093,.154,.055,.192,n?0x73523f:0xd2a98b)
     if(fine)frontLine(x+u*a,yy(a)-.082,x+u*b,yy(b)-.082,.131,.043,.16,lead)
   }
   B(x,cap+.302,.189,.121,.253,.168,mould)
 }
 function stairway(){
   const q=stair*.5
   const tint=[0x996a51,0x735643,0xa7785f][n]
   const lift=[0xb88d6a,0x9f785f,0xc69579][n]
   const curve=run-(steps-1)*.252
   const r=(x,y,z,X,Y,Z,s,c=iron)=>R(x,y,z,X,Y,Z,s,c,6)
   for(let i=1;i<=steps;i++){
      let z=run-.252*(i-1),d=i===steps?curve+.092:.252
      const y=rise*i
      B(door,(y-.366)/2,z-d*.5,stair+.092,y+.366,d,tint)
      if(!close)continue
      B(door,y-.028,z+.003,stair+.143,.057,.076,lift)
      P(door,y-.067,z+.004,stair+.088,.019,0x53372a)
      for(let s of both){
         const u=door+s*q
         r(u,y-.015,z-.117,u,y+.843,z-.117,.021)
         if(!fine)continue
         const y1=y+.374
         r(u,y1,z-.116,u,y1+.087,z-.116,.039)
         r(u,y+.722,z-.116,u,y+.789,z-.116,.035)
         r(u,y+.166,z-.116,u,y+.222,z-.116,.031)
         B(u,y+.021,z-.117,.093,.043,.088,iron)
      }
   }
   for(let s of both){
     const u=door+s*q
     const y=mezz+.849
     r(u,rise+.849,run-.117,u,y,curve-.117,.041)
     r(u,y,curve-.117,u,y,.038,.041)
     if(!close)continue
     r(u,mezz,curve-.117,u,y+.016,curve-.117,.053)
     r(u,rise,run-.117,u,rise+.995,run-.117,.059)
     B(u,rise+.083,run-.117,.166,.179,.151,iron)
     r(u,rise+.878,run-.117,u,rise+.924,run-.117,.091)
     O(u,rise+1.014,run-.117,.079,.092,.079,iron)
     if(!fine)continue
     r(u,rise+.764,run-.117,u,y-.085,curve-.117,.018)
     r(u,mezz,.155,u,y,.155,.021)
     for(let i=1;i<steps;i++){
       const z=run-.117-(i-.5)*.252,H=rise*(i+.5)
       r(u,H+.072,z,u,H+.819,z,.014)
       r(u,H+.412,z,u,H+.483,z,.031)
     }
   }
   // Area rail at the front, interrupted by the stair and turned back
   // at both jambs. The street corner wraps the entire side frontage.
   const fence=(a,b,z)=>{
     const w=b-a
     if(w<.03)return
     const x=(a+b)/2
     B(x,.029,z,w,.114,.147,0x847056)
     B(x,.763,z,w,.042,.052,iron)
     const N=max(1,round(w/.121))
     if(!close){
       B(x,.356,z,w,.583,.035,0x39362c)
       return
     }
     B(x,.174,z,w,.039,.045,iron)
     if(fine)B(x,.698,z,w,.023,.029,iron)
     for(let j=0;j<=N;j++){
       const u=a+w*j/N,heavy=j===0||j===N||j%11===0
       const size=heavy?.044:.019
       B(u,.414,z,size,.691,size,iron)
       if(fine&&heavy){
         B(u,.802,z,.067,.059,.064,iron)
         r(u,.822,z,u,.892,z,.029,n===0?0x967651:iron)
       }else if(fine&&N<40)B(u,.244,z,.038,.055,.038,iron)
     }
   }
   fence(-h+.014,door-q-.023,walkRail)
   fence(door+q+.023,h+side-.014,walkRail)
   if(corner)west(()=>fence(-depth2-walkRail+.029,depth2-.037,side))
 }
 function eaves(width,isWest=false){
   const extra=corner?.447:0
   const shift=isWest?.034:extra*.5
   const W=isWest?width-.081:width+extra-.011
   B(shift,roof-.065,.167,W,.133,.457,corn)
   if(lod===2)return
   B(shift,roof-.321,.068,W,.361,.154,corn)
   B(shift,roof-.492,.094,W,.059,.203,lead)
   if(!close)return
   B(shift,roof-.017,.351,W,.058,.184,0x55483a)
   B(shift,roof-.163,.203,W,.064,.287,corn)
   B(shift,roof-.257,.168,W,.038,.102,n===2?0x856f60:0x4e4036)
   const count=max(2,round((width-.141)/.418))
   for(let i=0;i<count;i++){
     const x=(i+.5-count*.5)*(width-.115)/count
     B(x,roof-.312,.197,.127,.194,.152,corn)
     B(x,roof-.232,.253,.157,.103,.175,lead)
     if(!fine)continue
     B(x,roof-.412,.168,.151,.048,.097,corn)
     B(x,roof-.322,.253,.118,.137,.127,corn,0,.698)
     const z=.293
     for(let s of both)B(x+s*.099,roof-.213,z,.053,.071,.08,corn)
   }
 }
 function roofWork(){
   B(0,roof-.113,-depth*.5,w-.008,.203,depth-.013,n===0?0xab9f91:0x57554f)
   for(let s of both)B(s*(h-.062),roof+.017,-depth*.5,.104,.142,depth-.061,0x8f725c)
   if(lod===2)return
   B(0,roof-.051,-depth+.05,w,.174,.114,0x896250)
   const x=h-.469,z=-depth*.768
   B(x,roof+.561,z,.657,1.244,1.126,0x945441)
   B(x,roof+1.122,z,.755,.152,1.241,0x695043)
   if(!close)return
   B(x,roof+1.219,z,.816,.083,1.287,0xb6a794)
   for(let t of both){
     R(x,roof+1.24,z+t*.27,x,roof+1.52,z+t*.27,.159,0xa35439,9)
     R(x,roof+1.48,z+t*.27,x,roof+1.55,z+t*.27,.173,0x90503d,9)
   }
   if(corner){
     B(-.937,roof+.303,-depth*.413,.983,.681,1.923,0x8c897e)
     B(-.937,roof+.659,-depth*.413,1.083,.094,1.994,0xb4aea4)
     for(let x0 of [-.912,1.111]){
       R(x0,roof-.134,-depth*.725,x0,roof+.777,-depth*.725,.065,0x706456,8)
       R(x0,roof+.736,-depth*.725,x0,roof+.811,-depth*.725,.103,0x6e655a,8)
     }
   }
 }
 G(f.x,base,f.z,f.ry,()=>{
   const tasks=[
     function mainWall(){cutWall(w,front);eaves(w)},
     function sideWall(){
       if(corner)west(()=>{cutWall(depth,returnWall,true);eaves(depth,true)})
       else west(()=>P(0,5.04,0,depth,12.49,brick))
       G(-h,0,-depth2,-PI*.5,()=>P(0,5.04,0,depth,12.49,brick))
       rear(()=>cutWall(w,garden,false,true))
       roofWork()
     }]
   if(lod<2)tasks.push(stairway)
   if(corner)tasks.push(function climbingWall(){vine(k,d,lod)})
   phase(k,...tasks)
 })
 return true
}
const ivyCache=new WeakMap()
// Four hand-drawn scale bands, each stored with a transparent gutter.
// Close clusters share the silhouettes of the individual lobed blades.
function vineAtlas(k){
 const {T}=k
 let material=ivyCache.get(k.shared)
 if(material)return material
 const random=k.rng(46931)
 let c
 const map=k.tex(512,512,g=>{c=g})
 material=new T.MeshStandardMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:.39,roughness:.83})
 function blade(x,y,d,rot,sun){
   c.save()
   c.translate(x,y);c.rotate(rot);c.scale(d*(.91+random()*.19),d)
   const green=(42+sun*66+random()*34)|0,r=(green*(.39+.21*random()))|0,b=green*(.43+random()*.24)|0
   c.fillStyle='rgb('+r+','+green+','+b+')'
   c.beginPath()
   c.moveTo(0,-.36)
   c.quadraticCurveTo(-.229,-.377,-.454,-.491)
   c.quadraticCurveTo(-.449,-.263,-.352,-.16);c.quadraticCurveTo(-.459,-.127,-.546,.053)
   c.quadraticCurveTo(-.254,.094,-.175,.166)
   c.quadraticCurveTo(-.163,.375,.009,.585)
   c.quadraticCurveTo(.162,.303,.202,.154);c.quadraticCurveTo(.377,.157,.517,.012)
   c.quadraticCurveTo(.469,-.084,.318,-.146);c.quadraticCurveTo(.395,-.249,.436,-.436)
   c.quadraticCurveTo(.191,-.348,0,-.36)
   c.fill()
   c.fillStyle='#0f261642';c.beginPath();c.moveTo(0,-.34)
   c.lineTo(-.297,-.125);c.lineTo(-.187,.114);c.lineTo(.007,.481);c.fill()
   c.strokeStyle='#d0de9082';c.lineWidth=.014
   c.beginPath();c.moveTo(.01,.453);c.lineTo(0,-.344)
   c.lineTo(.376,-.025);c.moveTo(0,-.344);c.lineTo(-.36,.017);c.stroke()
   c.restore()
 }
 function cluster(slot){
   c.save()
   c.translate((slot%2)*256,slot>1?256:0)
   if(slot===3){
     blade(126,139,168,.104,.84)
     c.font='bold 24px Georgia';c.textAlign='center';c.textBaseline='middle'
     for(let i=0;i<3;i++){
       const x=i*85
       c.fillStyle='#211c16';c.fillRect(x+1,1,83,32)
       c.strokeStyle='#a48657';c.lineWidth=1;c.strokeRect(x+5.5,5.5,74,23)
       c.fillStyle='#f9d699';c.fillText(String(252-2*i),x+43,18,61)
     }
   }else{
     const dense=slot<2,N=dense?285:66
     if(dense){
       c.fillStyle=slot?'#253821':'#213822'
       c.beginPath();c.ellipse(128,127,87,93,0,0,2*PI);c.fill()
     }
     for(let i=0;i<N;i++){
       let t=random()*2*PI,u=Math.sqrt(random()),x=128+u*(slot===2?68:103)*cos(t),y=126+u*103*sin(t)
       let s=(i/N*.62+.16+random()*.28)*(1-.11*u)
       blade(x,y,(19+random()*12)*(slot===2?1.22:1),random()*2.1-1.05+.64*sin(t*3),s)
     }
   }
   c.restore()
 }
 const jobs=[0,1,2,3].map(i=>function paintIvy(){cluster(i)})
 jobs.push(function bindLeaves(){map.needsUpdate=true;ivyCache.set(k.shared,material)})
 if(k.phases)k.phases(...jobs);else for(const job of jobs)job()
 return material
}
// Reuse the same clusters for the climbing mats in the North Woods.
window.CityIvyAtlas=vineAtlas
// Unroll the corner as one continuous planting surface. Positive u
// points down Fourth. A negative u returns along the West 11th wall.
function vine(k,d,lod){
 const {T,rod:R}=k,{f,h}=d.ivy
 const near=!lod,fine=near&&!k.eco,half=PI*.5
 const wall=(u,y,l)=>{
   const a=min(1,max(0,.5+u*2.27))*half
   return [h+min(0,u)+l*sin(a),y,min(0,-u)+l*cos(a)]
 }
 const main=[
   [.067,.06,1.22],[.73,.0,1.61],[1.58,-.111,2.11],[2.58,-.382,2.75],[3.47,-.448,3.28],
   [4.24,-.41,3.56],[4.77,-.219,3.48],[5.22,-.279,3.18],[6.07,-.073,3.444],
   [6.58,-.129,3.343],[7.23,-.328,3.747],[7.781,-.427,3.52],[8.174,-.527,3.09],
   [8.735,-.694,3.14],[9.17,-.782,3.373],[9.53,-.669,3.043],[10.076,-.866,2.741],
   [10.52,-.803,2.323],[10.934,-.706,1.157]]
 const back=[
   [.068,10.334,11.047],[.61,10.041,11.026],[1.145,9.735,11.037],[1.92,9.119,10.974],
   [2.527,8.97,11.17],[3.15,8.583,11.08],[4.262,8.273,10.875],[4.89,8.26,11.07],
   [5.713,7.954,10.935],[6.37,7.783,10.812],[7.138,7.571,10.934],
   [7.53,7.587,10.884],[7.81,8.15,10.935],[8.12,9.15,10.816],[8.54,10.318,10.799]]
 const [cx,cz]=offset(f,-955.58,-1167.67)
 // The living trunk is one of the survey rows. Only train a short
 // sleeve up its base. It must move out of view with the detailed stem.
 const bark=(u,y,l)=>{
   const a=u/.244+.24*y
   const r=.161-.011*y+.043*max(0,1-y*1.88)+l
   return [cx+sin(a)*r+.052*y,y,cz+cos(a)*r-.03*y]
 }
 function inner(shape){
   const material=0x324729,p=[],ix=[]
   for(let i=0;i<shape.length;i++){
     const [y,a,b]=shape[i],N=a<0?1:0
     const q=max(.001,a+.116)
     for(let j=0;j<3;j++)p.push(...wall(j===0?a:j===1?(N?0:min(b-.042,q)):b,y,.084))
     if(i){const u=i*3;ix.push(u-3,u-2,u,u-2,u+1,u,u-2,u-1,u+1,u-1,u+2,u+1)}
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix)
   k.add(g,material);g.dispose()
 }
 if(lod===2){inner(main);inner(back);return}
 const atlas=vineAtlas(k)
 function leaves(surface,seed){
   const p=[],uv=[],col=[],ix=[],random=k.rng(seed)
   const shade=()=>random()-.5
   function tuft(u,y,l,w,h,slot,angle=0,weight=1){
     const x=cos(angle)*w*.5,z=sin(angle)*w*.5,X=-sin(angle)*h*.5,Z=cos(angle)*h*.5
     const x0=.5*(slot%2),y0=slot>1?0:.5
     const start=p.length/3,tilt=min(.113,l*.446),bed=tilt*shade(),edge=tilt*shade()
     const r=.713+.294*random(),v=.748+.334*random(),b=.821+.343*random()
     function vertex(a,t,depth,light){
       p.push(...surface(u+x*a+X*t,y+z*a+Z*t,l+depth))
       uv.push(x0+.25+a*.245,slot===3?.209+t*.203:y0+.25+t*.245)
       const k=light*weight
       col.push(k*r,k*v,k*b)
     }
     vertex(-1,-1,bed,.821);vertex(1,-1,edge,.858)
     vertex(1,1,-bed,.973);vertex(-1,1,-edge,.994)
     if(slot>=2||!fine){
       ix.push(start,start+1,start+2,start,start+2,start+3)
     }else{
       vertex(0,0,.014+.021*random(),.918)
       for(let i=0;i<4;i++)ix.push(start+i,start+(i+1)%4,start+4)
     }
   }
   function finish(){
     if(!ix.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix)
     k.add(g,atlas);g.dispose()
   }
   return {tuft,random,shade,finish}
 }
 function blanket(shape,seed){
   // Distant coverage has a solid green core. Near the wall use
   // individual sprays and leave daylight between tapering leaders.
   if(!near)inner(shape)
   const {tuft,random,shade,finish}=leaves(wall,seed)
   const dy=fine?.296:near?.382:.623,dx=dy*1.063
   for(let y=.244;y<shape.at(-1)[0];y+=dy){
     let j=1
     while(y>shape[j][0])j++
     const [Y,A,B]=shape[j],[b,p,q]=shape[j-1]
     const f=(y-b)/(Y-b),lo=p+(A-p)*f,hi=q+(B-q)*f
     const n=max(1,round((hi-lo)/dx))
     for(let i=0;i<=n;i++){
       const rim=i===0||i===n,u=lo+(hi-lo)*i/n+.104*shade()
       const height=y+.182*shade(),L=.117+.039*sin(3.112*u+y)*sin(y*4.63)+.066*random()
       const w=(rim?.747:1.03)*dx*(1.612+.438*random())
       tuft(u,height,L,w,w*(.936+.273*random()),random()>.44?1:0,1.318*shade(),.68+.305*random())
       if(!fine)continue
       if(rim||random()<.613)tuft(u+.163*shade(),height+.241*shade(),L+.079,.373,.393,2,1.55*shade(),1.056)
       if(rim||y<3.74)for(let g=0;g<2;g++)
         tuft(u+.344*shade(),height+.349*shade(),L+.105,.109,.133,3,2.452*shade(),1.054)
     }
   }
   finish()
 }
 function tendrils(){
   const {tuft,random,shade,finish}=leaves(wall,1064)
   function strand(points,scale=1){
     for(let i=1;i<points.length;i++){
       const [a,b]=points[i-1],[x,y]=points[i]
       const l=hypot(x-a,y-b),N=max(2,round(l/(fine?.111:.203)))
       const radius=(.013-.007*i/points.length)*scale
       R(...wall(a,b,.089),...wall(x,y,.089),radius,0x493821,4)
       for(let j=0;j<N;j++){
         const u=a+(x-a)*j/N,v=b+(y-b)*j/N
         const w=scale*(.234-.136*((i-1+j/N)/points.length))*(.721+.346*random())
         tuft(u+shade()*.054,v+shade()*.074,.118,w,w*1.13,j%5?2:3,shade()*.86-atan2(x-a,y-b),1.045)
         if(fine)tuft(u+shade()*.162,v+.051*shade(),.15,.097,.112,3,3*shade(),1.164)
       }
     }
   }
   strand([[2.174,1.912],[3.121,2.413],[4.046,3.263],[4.409,4.23],[4.476,5.015],[4.95,5.914],[5.277,6.669],[5.531,7.932],[5.274,8.693]])
   strand([[2.817,3.225],[3.755,4.15],[3.692,4.802],[4.066,5.575],[4.354,6.533],[4.794,7.008],[4.645,7.399]])
   strand([[3.002,8.216],[3.521,8.902],[3.439,9.358],[3.772,10.216],[3.67,10.575]],.847)
   strand([[-.581,8.427],[-.762,8.861],[-.684,9.703],[-.984,10.371],[-1.638,10.797],[-2.056,10.843]],.918)
   strand([[-.329,3.439],[-.759,4.168],[-.661,5.322],[-.907,5.611]],.684)
   for(let i=0;i<7;i++){
     const x=7.731+i*.437,v=7.967+1.697*random()
     strand([[x+.238,6.49],[x,7.65],[x-.189,v-.208],[x-.072,v]],.704+.466*random())
   }
   strand([[10.467,7.098],[10.825,7.729],[10.787,8.825],[10.983,9.339],[10.763,10.267]])
   finish()
 }
 function sleeve(){
   const {tuft,random,shade,finish}=leaves(bark,884)
   for(let j=0;j<21;j++){
     const y=.184+j*.166
     let n=fine?6:4
     for(let i=0;i<n;i++){
       let w=.357+.105*random()
       tuft((i+.28*random())*1.53/n,y+shade()*.11,.069,w,w*.927,j>15?2:0,shade()*.849,.652+.282*random())
     }
   }
   finish()
 }
 function groundcover(){
   const {tuft,random,shade,finish}=leaves((x,y,z)=>[x,y,z],5627)
   const {x,width}=f.stoop
   const a=x+width*.5+.066,b=h+.436
   const z=.951
   k.box((a+b)/2,-.016,z,b-a,.159,1.824,0x35271b)
   for(let i=0;i<56;i++){
     const x0=a+.128+random()*(b-a-.263),z0=.842+.842*random()
     const y=.106+.16*random(),w=.36+.29*random()
     tuft(x0,y,z0,w,w*.917,2,shade()*.951,.76)
     tuft(x0,y+.081,z0+.102,.217,.218,2,shade()*.477,1.21)
   }
   finish()
 }
 const jobs=[function firstFan(){blanket(main,519)},function secondFan(){blanket(back,406)}]
 if(near)jobs.push(tendrils,sleeve,groundcover)
 if(k.phases)k.phases(...jobs);else for(const job of jobs)job()
}

// The corner cuts across two tile sheets. Copy the three affected signal
// rows only. Avoid moving, duplicating or mutating the survey on reload.
// .786 is just beyond 45 degrees so both one-way approaches were reading
// the same clock. The fitted Fourth Street tangent chooses the Z phase.
function signal(rows){
 const [a,b]=rows[0]
 if(b< -1280||b>=-1120||a< -1120||a>=-800)return rows
 if(a>=-960){
   if(rows.some(([x,z,t])=>t==='signal'&&abs(x+958.26)<2&&abs(z+1167.14)<2))return rows
   const entry=[-958.26,-1167.14,'signal',-1.589,[[],'W  11 ST','W  4 ST',2.333,.783,10,null,'Greenwich Village']]
   return [entry,...rows]
 }
 return rows.map(row=>{
   const [x,z,t,angle,m]=row
   if(t!=='signal'||abs(x+969)>6||abs(z+1168)>9)return row
   if(!m.includes('W  11 ST')||!m.includes('W  4 ST'))return row
   const dir=v=>v===.786?.783:v
   return [x,z,t,angle,[m[0].map(dir),m[1],m[2],dir(m[3]),dir(m[4]),...m.slice(5)],...row.slice(5)]
 })
}
window.VillageIvy={prepare,build,signal}
})()
