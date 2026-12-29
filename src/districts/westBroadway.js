'use strict'
// West Broadway and its cross streets. See research/westBroadway.md.
;(()=>{
const ids=window.CityRowIds?.westBroadway||[]
if(!ids.length)return
const {PI,hypot,sin,cos,atan2,min,max,round,abs,floor,ceil}=Math
const S=[-1,1],R=PI/2,G=window.CityGeo,L=window.Landmarks||={}
const sand=0xc5a987,cream=0xded1b8,chrome=0x999b99,iron=0x332f2d,glass=0x354143,grit=0x66584e,bronze=0x896143
const stone=0xb9ae99,brick=0x9e513d,slate=0x525a64,umber=0x564136,copper=0x628278,ivory=0xe9dfcd
const sites={
 westBroadway:[-73.962131519,40.811442069,88,161,180,['1059836','1086559','1086560'],-970.48,-7200.31],
 wbCastle:[-73.960783681,40.797889572,78,81,112,['1081578'],0,0],
 wbTully:[-73.983087524,40.773833431,154,73,61,['1028834'],-491.73,-2689.76],
 wbSteam:[-73.992101684,40.771907781,247,69,157,['1027178'],-1053.84,-2133.54],
 wbCasa:[-73.960204982,40.807596465,34,41,79,['1059496'],-621.07,-6905.79],
 wbAMC:[-73.981564518,40.774830654,109,71,200,['1084564'],-432.95,-2848.99]
}
const reserved=new Set(Object.values(sites).flatMap(row=>row[5]))
for(const id of window.ColumbiaNorth?.wingBins||[])reserved.add(id)
const source=window.CityRows
const opts={ids:ids.filter(id=>!reserved.has(id)),prefix:'wbStreets',label:'West Side',nearRange:k=>k.eco?73:96,midRange:k=>k.eco?306:378,dress,custom:parkEdge,
 access:circleAccess,palette:bin=>bin===1076225?16:bin===1087510?22:undefined,
 phaseMid:list=>list.some(q=>+q.id===1027191||+q.id===1076225),
 phasePrepare(k,near,list){
   if(near&&list.some(q=>[1027191,1076225,1028458,1028159].includes(+q.id)))window.CityOfficeLobby?.prepare?.(k)
 }}
if(window.CitySurvey)window.CitySurvey.register(opts)
else (window.registerSurveys??=[]).push(opts)
for(let [key,[lon,lat,w,depth,h,bins,px,pz]] of Object.entries(sites)){
 L[key]={
  bins,north:29,lon,lat,w,depth,h,absoluteY:true,nearRange:137,midRange:524,
  phased:key==='wbCastle'||key==='wbTully'||key==='wbAMC',phaseMid:key==='wbCastle',
  init(k,b){
   const c=cos(b.ry),s=sin(b.ry)
   this.list=bins.map(id=>{
    const row=source.get(id),poly=[]
    for(let i=0;i<row[10].length;i+=2)poly.push([row[10][i]*.01,row[10][i+1]*.01])
    const [x0,z0,x1,z1]=G.bbox(poly)
    const p=poly.map(([x,z])=>[(x-b.x)*c-(z-b.z)*s+px,(x-b.x)*s+(z-b.z)*c+pz])
    const x=(x0+x1)/2,z=(z0+z1)/2
    return {id,p,x,z,x0,x1,z0,z1,h:row[1]*.01,y:k.height(x,z)}
   })
   if(key==='wbTully')tullyWalk(this,b,k,this.list[0])
   if(key==='wbCastle')castleCourtyard.place.call(this,k,b)
  },
  build(k,b,lod=0){
   const list=this.list,lot=list[0]
   const stage=!lod&&k.phases&&(key==='wbAMC'||key==='wbTully')
   if(stage){
     if(!k.shared.wbArt?.sign)k.phases(function broadwaySigns(){signs(k)})
     if(!k.shared.wbArt?.art)panels(k,k.phases)
     if(key==='wbTully')prepareTully(k,k.phases)
     if(key==='wbAMC')window.CityOfficeLobby?.prepare?.(k)
   }
   if(key==='wbSteam'||key==='wbAMC'||key==='wbCasa')window.CitySurvey(k,b,list,lod,{custom},!!stage)
   k.group(b.x,0,b.z,b.ry,()=>k.group(-px,0,-pz,0,()=>{
    if(key==='westBroadway')seminary(k,lod,list)
    if(key==='wbCastle')castleCourtyard.build(k,b,lod,this)
    if(key==='wbTully'){
      if(stage)k.phases(function school(){juilliard(k,lod,lot)})
      else{
        if(!lod)prepareTully(k,(...steps)=>steps.forEach(fn=>fn()))
        juilliard(k,lod,lot)
      }
    }
    if(key==='wbSteam')stack(k,lod,lot)
   }))
  }
 }
}
const labels=[
 'UNION THEOLOGICAL SEMINARY','3041','BROADWAY','THE JUILLIARD SCHOOL','ALICE TULLY HALL','LINCOLN CENTER',
 'CASA ITALIANA','COLUMBIA UNIVERSITY','1161','INTERBOROUGH RAPID TRANSIT COMPANY','1904','POWER HOUSE',
 'amc','LINCOLN SQUARE','IMAX','DOLBY CINEMA','BOX OFFICE','TICKETS','CLAREMONT HALL','100','BARNARD COLLEGE',
 'TEACHERS COLLEGE','JEWISH THEOLOGICAL SEMINARY','MANHATTAN SCHOOL OF MUSIC','FORDHAM UNIVERSITY',
 'WEST END','455','COLUMBIA','120','RIVERSIDE','THE INTERCHURCH CENTER','NYIT'
]
function signs(k){
   const T=k.T,state=k.shared.wbArt??={}
   if(state.sign)return state.sign
   const t=k.tex(1536,1024,c=>{
    labels.forEach((v,i)=>{
      c.save()
      c.translate(192+i%4*384,64+floor(i/4)*128)
      c.font=i===12?'900 115px Arial':i===14?'900 78px Arial':
         i===4||i===5||i===17?'500 88px Arial':'bold 61px Georgia'
      c.textBaseline='middle';c.textAlign='center'
      c.fillStyle=i===12?'#f73131':i===14?'#8dd9ef':'#f9eddb'
      let w=c.measureText(v).width;c.scale(362/w,1)
      c.fillText(v,0,-1)
      c.restore()
    })
   })
   const sign=new T.MeshBasicMaterial({map:t,alphaTest:.29})
   k.prepare?.queueTexture?.(t)
   return state.sign=sign
}
// Share a single incomplete sheet between two approaching blocks. Each
// pending step consumes the next stroke range. An immediate offline build
// can finish the same sequence, and the last cancelled user drops it.
function panels(k,phases){
 const state=k.shared.wbArt??={}
 if(state.art)return state.art
 const run=state.paint??=panelWork(k,state)
 function broadwayPanels(){
    if(run.i<run.jobs.length)run.jobs[run.i++]()
 }
 if(phases){
   run.owners++
   k.onStageCancel?.(()=>{
      if(!--run.owners&&state.paint===run){
         run.map?.dispose()
         delete state.paint
      }
   })
   phases(...Array(run.jobs.length-run.i).fill(broadwayPanels))
 }else while(run.i<run.jobs.length)broadwayPanels()
 return state.art
}
function panelWork(k,state){
   const T=k.T,rng=k.rng(1908)
   let c
   const jobs=[],run={i:0,jobs,owners:0}
   jobs.push(function prime(){
     run.map=k.tex(1024,1024,ctx=>{c=ctx},true)
   })
   function tile(n){
     const j=floor(n/4),i=n%4
     c.save();c.translate(i*256,j*256)
     const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
     if(n<=3){
      const pale=n===3,dark=n===0
      rect(0,0,256,256,pale?'#8d8478':dark?'#443d36':'#795e47')
      for(let v=0;v<256;){
       const dy=min(256-v, [13,8,6,9][n]+rng()*[13,0,0,0][n])
       for(let x=0;x<256;){
        const w=min(256-x,n===0?15+rng()*27:n===2?13:24)
        rect(x,v,w-.88,dy-.89,['#817567','#ae6f4e','#b47457','#dbcdb8'][n])
        rect(x,v,w-.9,dy-.9,'rgba(25,21,19,'+(rng()*(dark?.389:.188))+')')
        rect(x,v,w-.9,.81,'#fff8cb54')
        x+=w
       }
       v+=dy
      }
     }else if(n<=7){
      const g=c.createLinearGradient(0,0,32,256)
      g.addColorStop(0,'#20252a');g.addColorStop(.52,n===7?'#9b6745':'#5f6261');g.addColorStop(1,'#242126')
      rect(0,0,256,256,g)
      for(let z=0;z<7;z++){
       let x=rng()*256,y=rng()*110+73
       rect(x,y,58,246,'#16171c4d')
       for(let a=0;a<8;a++)for(let b=0;b<3;b++)rect(x+3+15*b,y+4+16*a,6,9,'#e2c9a72c')
      }
      for(let i=-20;i<29;i++)for(let q of S){
       c.beginPath();c.moveTo(i*26+11*q,0);c.lineTo(i*26+165*q,256);c.lineWidth=n===5?1.4:.39;c.strokeStyle='#181410d8';c.stroke()
      }
      for(let i=0;i<=4;i++){
       rect(i*64-2,0,4,256,'#242528')
       rect(i*64,0,1,256,'#aaa48b')
       rect(0,i*64-3,256,5,'#2e2e2c')
      }
     }else if(n<=11){
      const g=c.createLinearGradient(19,0,129,256)
      g.addColorStop(0,['#95afc4','#636971','#b8bcb2','#757e86'][n-8])
      g.addColorStop(.54,'#455663');g.addColorStop(1,'#22252b')
      rect(0,0,256,256,g)
      for(let a=0;a<6;a++){
       let y=77+101*rng(),x=rng()*217
       rect(x,y,84,256,'#291a1749')
       for(let i=0;i<9;i++)for(let j=0;j<6;j++)rect(x+4+j*12,y+i*14,7,9,'#b4916718')
      }
      for(let a=0;a<6;a++)rect(rng()*202,66+rng()*64,38,2,n===11?'#fbbc6cc3':'#eee0b52c')
      rect(0,0,256,26,'#191a1d52')
     }else{
      const g=c.createLinearGradient(55,0,176,256)
      g.addColorStop(0,['#711925','#bb7655','#324784','#152330'][n-12]);g.addColorStop(1,'#15161c')
      rect(0,0,256,256,g)
      for(let i=0;i<655;i++)rect(255*rng(),192*rng(),1.6,1.6,'#fff8d574')
      c.fillStyle=['#c1693b','#f7d180','#f38052','#b4aa62'][n-12];c.beginPath();c.arc(142,85,63,0,2*PI);c.fill()
      for(let j=0;j<41;j++){
        let x=j*7,y=81+rng()*75
        rect(x,y,9,178,'#201f24')
        for(let t=0;t<7;t++)rect(x,y+4+7*t,2.2,3,'#fcaf325b')
      }
      c.fillStyle='#fff1d5';c.textAlign='center';c.font='bold 36px Georgia'
      c.fillText(['METRO','ECLIPSE','AFTER DARK','PARK WEST'][n-12],128,201,241)
      c.font='bold 11px Arial';c.fillText('N O W    S H O W I N G',128,229)
     }
   }
   for(let n=0;n<4;n++){
     jobs.push(()=>tile(n))
     for(let b=0;b<12;b++)jobs.push(function mineral(){
       for(let i=0;i<1500;i++){
         c.fillStyle=i%2?'#231a1233':'#e6dbc225'
         c.fillRect(rng()*256,rng()*256,1+rng()*2,rng()*1.8)
       }
       if(b===11)c.restore()
     })
   }
   for(let i=4;i<16;i+=4)jobs.push(function posters(){
      for(let n=i;n<i+4;n++){tile(n);c.restore()}
   })
   jobs.push(function finish(){
      run.map.needsUpdate=true
      state.art=new T.MeshStandardMaterial({map:run.map,roughness:.488})
      k.prepare?.queueTexture?.(run.map)
      delete state.paint
   })
   return run
}
function library(k,lod,defer=false){
 const d=window.WestSideArchitecture.drawings(k,lod,defer?window.ManhattanRows.drawing(k,lod,true):undefined)
 if(lod)return d
 const T=k.T,geo=new T.PlaneGeometry(),u=geo.attributes.uv,mat=new T.Matrix4()
 function tile(i,x,y,z,w,h,ry=0,rx=0,ink=false){
   let a=i%4*.25,t=1-floor(i/4)*(ink?.125:.25)
   u.setXY(0,a+.001,t-.001);u.setXY(1,a+.249,t-.001);u.setXY(2,a+.001,t-(ink?.124:.249));u.setXY(3,a+.249,t-(ink?.124:.249))
   mat.makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(geo,ink?signs(k):panels(k),mat)
 }
 const text=(i,x,y,z,w,h,r=0)=>tile(i,x,y,z,w,h,r,0,true)
 return {...d,tile,text}
}
function arch(d,x,y,z,w,rise,thick,m,pointed=false,segments=12){
 let X=x-w*.5,Y=y
 for(let i=1;i<=segments;i++){
  const a=i*PI/segments,U=x-w*.5*cos(a),V=y+rise*(pointed?(1-abs(cos(a)))**.684:sin(a))
  d.box((X+U)*.5,(Y+V)*.5,z,hypot(U-X,V-Y)+.021,thick,thick*1.36,m,0,0,atan2(V-Y,U-X))
  X=U;Y=V
 }
}
function patch(d,i,x,y,z,w,h){
 if(!d.tile)return
 let cols=max(1,round(w/5.23)),rows=max(1,round(h/5.17))
 for(let a=0;a<cols;a++)for(let b=0;b<rows;b++)d.tile(i,x+((a+.5)/cols-.5)*w,y+((b+.5)/rows-.5)*h,z,w/cols,h/rows)
}
function edge(k,p,j,y,fn){
 const [x,z]=p[j],[X,Z]=p[(j+1)%p.length],w=hypot(X-x,Z-z)
 if(w>.026)k.group((x+X)/2,y,(z+Z)/2,-atan2(Z-z,X-x),()=>fn(w,j))
}
function envelope(k,d,p,y,H,m,lod,coat,depth=3.6){
 window.WestSideArchitecture.roof(k,p,slate,y+H,[])
 for(let j=0;j<p.length;j++)edge(k,p,j,y,(w,i)=>{
   if(lod===2||w<1.221)k.plane(0,(H-depth)/2,0,w,H+depth,m)
   else d.masonry(0,(H-depth)/2,0,w,H+depth,m,max(1,round(w/2.693)),max(1,round((H+depth)/3.353)))
   coat?.(w,i)
 })
}
function cone(k,x,y,z,r,h,m,n=20){
 const T=k.T
 k.add(new T.ConeGeometry(r,h,n),m,new T.Matrix4().makeTranslation(x,y+h*.5,z))
}


const institutions={
 1082347:20,1059816:20,1082349:20,1082350:20,1082348:20,1091056:20,
 1059646:21,1088704:21,1088703:21,1088702:21,
 1059669:22,1090888:22,1076684:23,1028829:24,1028830:24,1059835:30,1028826:31
}
// 80 Central Park West. The surveyed east and south street planes
// retreat 3.24 m at the 48.2 m deck. The upper courses align to the
// shared roof datum even on the slope of West 68th Street.
const boxes80=new WeakMap()
function balcony80(k,x,z,y,pitch,n,corner){
 const {T}=k
 let cache=boxes80.get(k)
 if(!cache)boxes80.set(k,cache=[])
 const index=corner?1:0
 if(!cache[index]){
   const path=corner?[[3.39,.086],[3.39,.807],[2.846,1.348],[-.796,1.348],[-1.341,.801],[-1.341,-3.041],[-.843,-3.539],[-.082,-3.539],[-.082,.086]]:
     [[-1.886,.089],[-1.886,.817],[-1.251,1.445],[1.251,1.445],[1.886,.817],[1.886,.089]]
   // Indexed top and soffit share the outline. Keep the two opaque
   // returns against the wall out of the batch. One precomputed rail
   // strip covers all five (seven on the corner) exposed edges.
   const n=path.length,p=[],normals=[],indices=[],rails=[],uv=[],rn=[],ri=[]
   for(const side of [1,-1])for(const [x,z] of path){
     p.push(x,side>0?0:-.179,z);normals.push(0,side,0)
   }
   for(let [i,j,l] of T.ShapeUtils.triangulateShape(path.map(([x,z])=>new T.Vector2(x,z)),[])){
     const [x,z]=path[i],[u,v]=path[j],[a,b]=path[l]
     if((u-x)*(b-z)>(a-x)*(v-z))[j,l]=[l,j]
     indices.push(i,j,l,i+n,l+n,j+n)
   }
   for(let i=1;i<n-(corner?1:0);i++){
     const [a,b]=path[corner?i:i-1],[u,v]=path[corner?i-1:i],w=hypot(a-u,b-v)
     const j=p.length/3,l=rails.length/3
     p.push(a,0,b,u,0,v,a,-.179,b,u,-.179,v)
     rails.push(a,1,b,u,1,v,a,0,b,u,0,v)
     for(let q=0;q<4;q++){
       normals.push((b-v)/w,0,(u-a)/w)
       rn.push((b-v)/w,0,(u-a)/w)
     }
     uv.push(0,1,w,1,0,0,w,0)
     indices.push(j,j+2,j+1,j+2,j+3,j+1)
     ri.push(l,l+2,l+1,l+2,l+3,l+1)
   }
   function geometry(p,n,i,uv){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
     if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(i)
     return g
   }
   cache[index]={slab:geometry(p,normals,indices),fence:geometry(rails,rn,ri,uv)}
 }
 const {slab,fence}=cache[index],rail=window.CityApartments.railing(k),matrix=new T.Matrix4()
 for(let i=0;i<n;i++){
   matrix.makeTranslation(x,y+i*pitch,z)
   k.add(slab,0xe3d7c6,matrix)
   k.add(fence,rail,matrix)
 }
}
// Globe and orbital rings at Columbus Circle. The pavement archive
// already contains the circular apron. Its curb is just over 12 m across.
// The metal continents below are deliberately simplified lon/lat contours.
const globeX=-1359.23,globeZ=-5203.83
function globeLands(T,dense){
 const outlines=[
   [-168,65,-159,70,-141,69,-125,72,-109,67,-94,69,-79,68,-89,59,-79,53,-64,60,-56,53,-67,47,-60,45,-74,40,-81,33,-80,25,-83,27,-87,31,-97,28,-94,18,-88,22,-84,14,-77,8,-83,8,-106,21,-116,32,-123,39,-126,49,-135,57,-150,60,-165,54,-154,60],
   [-81,9,-72,12,-62,9,-49,0,-35,-6,-40,-18,-48,-25,-54,-34,-63,-41,-66,-51,-63,-55,-73,-54,-75,-46,-73,-29,-70,-18,-78,-13,-81,-3,-76,1],
   [-72,76,-58,82,-30,83,-18,79,-21,71,-42,61,-48,60,-54,69],
   [-17,15,-12,28,0,36,11,37,11,33,23,32,32,31,42,12,51,12,46,2,41,-1,39,-13,32,-20,32,-28,21,-35,14,-32,12,-22,13,-11,9,-1,8,4,-4,4,-10,6],
   [-10,36,-9,43,-1,44,-4,48,7,54,18,55,26,60,18,65,13,56,5,59,15,67,31,71,50,67,61,69,83,72,101,77,124,72,145,73,161,69,176,67,166,59,160,52,157,57,145,60,136,54,141,45,133,41,129,35,125,37,124,40,118,37,121,31,118,25,109,21,106,15,109,10,103,10,103,1,98,7,99,15,92,21,88,22,81,15,77,8,73,13,70,21,65,25,58,24,53,26,58,21,52,16,44,13,40,19,34,29,35,36,29,37,26,41,18,39,14,43,16,38,10,44,4,43,3,38],
   [112,-22,118,-18,128,-15,133,-11,139,-17,143,-11,148,-20,154,-25,151,-33,146,-39,135,-35,130,-31,116,-35],
   [140,-4,146,-6,150,-10,141,-8,132,-4,131,-1],
   [108,1,117,7,118,1,114,-4,110,-3],[95,5,104,0,106,-6,100,-4],
   [130,32,140,41,145,45,141,36,134,33],[-6,50,-6,58,-2,57,1,51],
   [43,-23,48,-14,51,-13,48,-25,44,-26],[166,-46,173,-41,178,-38,175,-43],
   [-94,72,-78,77,-65,67,-71,64,-82,68],[-29,66,-16,67,-15,63,-24,63]
 ]
 const points=[],normals=[],V=T.Vector3,r=4.493,k=PI/180,limit=dense?.052:.187
 function sphere(lon,lat){
    const a=(lon+147)*k,b=lat*k
    return new V(sin(a)*cos(b),sin(b),cos(a)*cos(b))
 }
 function tri(a,b,c){
    const u=a.distanceToSquared(b),v=b.distanceToSquared(c),w=c.distanceToSquared(a)
    if(max(u,v,w)>limit){
      if(v>u&&v>=w)return tri(b,c,a)
      if(w>u&&w>v)return tri(c,a,b)
      const m=a.clone().add(b).normalize()
      tri(a,m,c);tri(m,b,c)
      return
    }
    for(let p of [a,b,c]){
      const s=dense?.021*(sin(p.y*133+p.x*187)+cos(p.y*331-p.z*147)):0
      points.push(p.x*r,p.y*r,p.z*r)
      normals.push(p.x+s,p.y-s,p.z+s)
    }
 }
 for(const outline of outlines){
    const contour=[],surface=[]
    for(let i=0;i<outline.length;i+=2){
      contour.push(new T.Vector2(outline[i],outline[i+1]))
      surface.push(sphere(outline[i],outline[i+1]))
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))tri(surface[a],surface[b],surface[c])
 }
 for(let j=0;j<20;j++)tri(sphere(j*18,-68),sphere(0,-90),sphere((j+1)*18,-68))
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 return g
}
function circleGlobe(k,base,near){
 const {T,rod}=k,dense=near&&!k.eco
 const core=k.shared.circleOrb??={}
 const steel=core.steel??=new T.MeshStandardMaterial({color:0xe3e1d9,metalness:.83,roughness:.146,envMapIntensity:3.82,side:T.DoubleSide})
 steel.name='Columbus Circle · steel'
 const rings=core[dense?'fine':'mid']??={}
 const rail=rings.rail??=new T.TorusGeometry(4.508,dense?.041:.052,dense?5:3,dense?42:30)
 const crown=k.height(globeX,globeZ)+7.348,tilt=new T.Matrix4().makeRotationZ(.295)
 const mat=new T.Matrix4(),tmp=new T.Matrix4(),v=new T.Vector3()
 // Thin tubes and large land plates are one material and one batch.
 k.group(globeX,crown-base,globeZ,.173,()=>{
    k.add(rings.lands??=globeLands(T,dense),steel,tilt)
    for(let i=0;i<12;i++){
      mat.multiplyMatrices(tilt,tmp.makeRotationY(i*PI/12))
      k.add(rail,steel,mat)
    }
    const horizontal=new T.Matrix4().makeRotationX(R)
    for(let i=-5;i<=5;i++){
      const a=i*PI/12,s=cos(a)
      tmp.copy(horizontal).scale(v.set(s,s,.982)).setPosition(0,4.508*sin(a),0)
      k.add(rail,steel,mat.multiplyMatrices(tilt,tmp))
    }
    for(const [x,y,z,s] of [[1.492,.067,.15,1.213],[.524,-.462,-.373,1.159],[.871,.899,-.977,1.125]]){
      tmp.makeRotationFromEuler(new T.Euler(x,y,z,'YXZ')).scale(v.set(s,s,.962))
      k.add(rail,steel,mat.multiplyMatrices(tilt,tmp))
    }
    rod(0,-3.975,0,0,-6.51,0,.524,steel,24)
    rod(0,-4.513,0,0,-4.672,0,.69,steel,24)
    rod(0,-6.443,0,0,-7.774,0,3.218,0x4f524c,28)
    rod(0,-6.326,0,0,-6.444,0,3.326,0x98948b,28)
    rod(0,-6.278,0,0,-6.327,0,3.053,0x464339,28)
    rod(0,-7.191,0,0,-7.287,0,3.277,0x858576,28)
    if(near)for(let j=0;j<28;j++)k.group(0,0,0,j*PI/14,()=>{
      k.plane(0,-6.809,3.226,.023,.829,0x282826)
      k.plane(.034,-6.809,3.225,.023,.829,0x908f85)
    })
    const bush=near&&typeof document!=='undefined'&&window.CityBotanical?.(k,{name:'Circle · globe hedge',seed:7706,fine:false})
    if(bush){
       for(let j=0;j<16;j++){
         const a=j*PI/8
         bush.add('laurel',2.32*sin(a),-6.29,2.32*cos(a),1.63,1.041+.125*sin(17*a),0xb3c991)
       }
       bush.flush()
    }
 })
}
// The 1960 envelope of 1 Central Park West was re-clad in 1997. The
// court faces Columbus Circle, the paired marquees are on the park.
// Retain every measured return of the tower, including the small north
// wing. The public stairs use the same rise and limits for walking.
const oneWidth=8.43,oneDepth=3.16,oneTread=.282,oneRise=.809,oneSteps=6
function circleAccess(k,b,site){
 if(site.bins.includes('1076225'))centuryAccess(k,b,site)
 if(!site.bins.includes('1027191'))return
 const xy=k.cityRows.get('1027191')?.[10]
 if(!xy||k.originalPortals?.byBin('1027191'))return
 // The long easterly face is edge 12 in the city survey.
 const X=(xy[24]+xy[26])*.005,Z=(xy[25]+xy[27])*.005
 const dx=xy[26]-xy[24],dz=xy[27]-xy[25],W=hypot(dx,dz),s=-dz/W,c=dx/W
 const y=k.height(X+s*.22,Z+c*.22)+oneRise
 function point(x,z){
   return G.rotate(X+x*c+z*s-b.x,Z-x*s+z*c-b.z,-b.ry)
 }
 site.walls=[Array.from({length:24},(_,i)=>G.rotate(globeX+3.34*cos(i*PI/12)-b.x,globeZ+3.34*sin(i*PI/12)-b.z,-b.ry))]
 for(const a of S){
   for(const x of [2.81*a,8.16*a])site.walls.push([[x-.208,1.15],[x+.208,1.15],[x+.208,1.645],[x-.208,1.645]].map(q=>point(...q)))
   site.walls.push([[a*oneWidth,.049],[a*11.511,.049],[a*11.511,1.265],[a*oneWidth,1.265]].map(q=>point(...q)))
 }
 site.walk=(u,v)=>{
   const x=u+b.x-X,z=v+b.z-Z
   if(abs(x)>5||abs(z)>10)return null
   const a=c*x-s*z,t=s*x+c*z
   if(abs(a)>oneWidth||t<0||t>=oneDepth)return null
   const i=min(oneSteps,1+floor((oneDepth-t)/oneTread))
   return y-oneRise*(oneSteps-i)/oneSteps
 }
}
function circleWall(k,w,start,h,n){
 const T=k.T
 if(!k.shared.cpwMirror){
   const glass=window.CityParkCurtain?.(k,6)||new T.MeshLambertMaterial({color:0x414e58})
   k.shared.cpwMirror={glass,geo:new T.PlaneGeometry(),matrix:new T.Matrix4()}
 }
 const {geo,glass,matrix}=k.shared.cpwMirror,uv=geo.attributes.uv
 const x=n*.25,y=45/8
 uv.setXY(0,0,y);uv.setXY(1,x,y);uv.setXY(2,0,0);uv.setXY(3,x,0)
 k.add(geo,glass,matrix.makeScale(w-.006,h-start,1).setPosition(0,(h+start)*.5,.084))
}
function oneParkWest(k,b,near){
 if(b.upperOnly||b.h<145||b.room)return false
 if(b.ry>.01&&b.ry<.128&&b.w>11){
   const render=function steelGlobe(){
     circleGlobe(k,b.base,near)
     // Short corner returns are below the normal surveying threshold.
     // Continue the same curtain across the hotel's park-view lounge.
     const p=k.cityRows.get('1027191')?.[10]
     if(p)for(let j of [1,3,9,11,13]){
        const A=j*2,x=p[A]*.01,z=p[A+1]*.01,dx=p[A+2]*.01-x,dz=p[A+3]*.01-z
        const w=hypot(dx,dz)
        if(w>.32&&w<6.1)oneParkWest(k,{...b,x:x+dx*.5,z:z+dz*.5,w,ry:atan2(-dz,dx)},near)
     }
   }
   if(k.phases)k.phases(render)
   else render()
 }
 const {T,box:B,plane:P}=k,{w,h}=b
 const ink=0x1c2021,stone=0x77736f,rim=0x998775,bull=0xd7bc81,trim=0x634933
 const n=max(1,round(w/2.88)),step=w/n,begin=h-165.782,entry=b.ry>1.4&&b.ry<1.9&&w>21
 const brass=k.shared.circleBrass??=new T.MeshStandardMaterial({color:0xc49a58,metalness:.62,roughness:.22})
 const light=k.shared.circleLight??=new T.MeshBasicMaterial({color:0xffda86})
 k.front(b,()=>{
   circleWall(k,w,begin,h,n)
   const pane=near&&window.CityOfficePane?.(k)
   const bottom=entry?oneRise:.172
   if(pane)pane(0,(bottom+begin)*.5,.126,w-.019,begin-bottom,w,begin-bottom,0,b.seed+round(b.x),entry?7:2)
   else P(0,(bottom+begin)*.5,.11,w-.02,begin-bottom,0x313937)
   B(0,(bottom-.57)/2,.043,w-.018,bottom+.57,.208,0x4c4944)
   B(0,begin-.059,.133,w-.01,.142,.218,brass)
   for(let j=0;j<=n;j++){
      const x=(w-.159)*(j/n-.5)
      B(x,(h+begin)*.5,.126,.148,h-begin,.215,ink)
      P(x,(h+begin)*.5,.243,.041,h-begin,rim)
      if(entry&&abs(x)<oneWidth)continue
      B(x,begin*.5,.154,.174,begin,.274,ink)
      P(x,begin*.5,.318,.052,begin,brass)
      if(near&&j<n)P(x+.49*step,begin*.5,.148,.043,begin-.037,0x3f3930)
   }
   if(!entry){
     P(0,begin*.577,.16,w-.048,.069,trim)
     if(near&&w>9)for(let a of S){
       B(a*1.17,1.551,.196,.107,2.872,.184,brass)
       P(a*.037,1.56,.167,.044,2.86,brass)
       B(a*.14,1.46,.272,.029,.627,.075,bull)
       B(a*.583,2.989,.201,1.183,.084,.168,brass)
     }
     return
   }
   const canopy=4.294,roof=4.006,z0=oneDepth-oneTread*(oneSteps-1)
   B(0,(oneRise-.131)*.5,z0*.5,oneWidth*2,oneRise+.131,z0,stone)
   for(let i=1;i<oneSteps;i++){
      const y=oneRise*i/oneSteps,z=oneDepth-(i-.5)*oneTread
      B(0,(y-.183)*.5,z,oneWidth*2,y+.183,oneTread,i%2?0x79736c:stone)
      P(0,y-.016,z+oneTread*.5+.008,oneWidth*2,.028,0xc6bca9)
   }
   const shrubs=near&&typeof document!=='undefined'&&window.CityBotanical?.(k,{name:'1 CPW · entrance planting',fine:false,seed:7102})
   for(const a of S){
      B(a*9.971,.302,.659,3.078,1.062,1.227,0x605c54)
      B(a*9.971,.842,.659,3.102,.09,1.25,0x8b8273)
      if(shrubs)for(let j=0;j<4;j++)shrubs.add('laurel',a*(8.861+j*.729),.845,.598,.947,.59+.17*(j%2),0xb1bf9a)
      for(let x of [2.81*a,8.16*a]){
        B(x,2.443,1.401,.447,3.344,.458,ink)
        B(x,1.217,1.401,.507,.901,.503,0x767067)
        P(x,2.842,1.648,.357,2.365,brass)
        if(near)P(x,2.63,1.66,.176,.458,light)
      }
   }
   if(shrubs)shrubs.flush()
   // Inset the brass return behind the corner jambs. Their outside
   // faces are at ±8.848 m, within 1.3 mm of the old canopy sides.
   B(0,canopy,roof*.5,17.66,.489,roof,brass)
   B(0,canopy-.227,roof*.5,17.738,.056,roof+.033,bull)
   B(0,canopy+.244,roof*.5,17.725,.035,roof+.026,0x7b5a32)
   if(!near)return
   for(const a of S)window.CityApartments.inscription(k,a>0?1:0,a*4.415,canopy,roof+.018,7.787,.499)
   // Three entry bays share one reflected lobby and one light material.
   // Recessed warm coffers and bronze wrapped rails cast physical shadows.
   for(let j=-1;j<=1;j++){
      const X=5.488*j
      for(let a of S){
         const c=X+a*2.23
         B(c,2.409,.239,.092,3.289,.192,brass)
         B(X+a*.921,2.274,.229,.086,2.931,.147,brass)
         B(X+a*.941,3.691,.227,1.962,.088,.157,bull)
         B(X+a*.087,2.268,.214,.055,2.891,.117,ink)
         k.rod(X+a*.187,1.631,.339,X+a*.187,2.372,.339,.021,brass,7)
      }
      for(let i of [-1,1]){
         const x=X+i*2.136
         k.rod(x,oneRise+.842,z0,x,.947,oneDepth-.093,.033,brass,8)
         for(const [t,y] of [[z0,oneRise],[oneDepth-.106,.109]])k.rod(x,y,t,x,y+.842,t,.026,brass,6)
         k.rod(x,oneRise+.842,.63,x,oneRise+.842,z0,.033,brass,8)
      }
      for(let i=-2;i<=2;i++)for(let row=0;row<4;row++){
        const x=X+i*.929,z=.672+row*.903
        P(x,canopy-.259,z,.785,.787,trim,0,R)
        P(x,canopy-.268,z,.549,.56,light,0,R)
      }
   }
 })
 return true
}
// The Century. The five pavilions at the park are divided by six
// shallow bows. See the LPC description and survey levels in
// research/parkGlass.md. Retain the two towers and upper setbacks.
const centuryPot=2.042,centuryWidth=1.724
function centuryAccess(k,b,site){
 if(k.originalPortals?.byBin('1076225'))return
 const xy=k.cityRows.get('1076225')?.[10]
 if(!xy||xy.length<60)return
 // Edge 28 of the podium, facing the park.
 const X=(xy[56]+xy[58])*.005,Z=(xy[57]+xy[59])*.005
 const dx=xy[58]-xy[56],dz=xy[59]-xy[57],w=hypot(dx,dz)
 if(abs(w-6257)>5)return
 const c=dx/w,s=-dz/w
 site.walls=S.map(side=>{
    const l=side*centuryPot-centuryWidth*.5,r=l+centuryWidth
    return [[l,.276],[r,.276],[r,1.131],[l,1.131]].map(([u,v])=>
        G.rotate(X+u*c+v*s-b.x,Z-u*s+v*c-b.z,-b.ry))
 })
}
function century(k,b,near){
 const a=window.CityApartments
 if(!a||b.room||b.upperOnly||b.h<27||b.w<24)return false
 const {T,box:B,plane:P,rod:L}=k,{w,h,ground:g}=b
 const park=b.ry>1.59&&b.ry<1.69,west=b.ry<0&&w>39
 const buff=0xe7d6b9,rose=0xae7d6a,cap=0xca9c85,deep=0x76574c,granite=0xd4a69a
 const terracotta=0xba8b76,brick=0xd8bda5,copper=0x9b6654,frame=0x573d37
 const steel=0xa39b88,dark=0x473431,metal=0xc4b898
 const pane=near&&window.CityOfficePane?.(k)
 k.front(b,()=>{
   const floors=park?14:7,top=park?h+18.399:h,F=(top-g)/floors
   // The park wall follows the same lot line up to the survey's first
   // street setback at +47.80 m. The shorter wings return at +29.40 m.
   if(park){
      const run=(l,r,n,color)=>{
         a.plate(k,(l+r)*.5,(top+g)*.5,.07,r-l,top-g,n,floors,color)
         if(near)for(let i=0;i<floors;i++){
            const y=g+F*(i+.195)
            P((l+r)*.5,y,.118,r-l-.013,.068,brick)
         }
      }
      run(-3.612,3.612,2,brick)
      for(let s of S){
         for(let [l,r,n,color] of [[9.959,21.813,4,brick],[24.713,w*.5,2,buff]]){
           if(s<0)run(-r,-l,n,color)
           else run(l,r,n,color)
         }
         P(s*6.785,(top+g)*.5,.081,.472,top-g,0xac836e)
         for(let x of [5.062,8.509,23.263])bow(x*s)
      }
      B(0,top-.127,.121,w-.034,.247,.348,0xcfad93)
   }else{
      const sets=w>65?3:west?2:1,W=w/sets
      for(let j=0;j<sets;j++){
         const left=-w*.5+W*j,X=left+W*.5,mid=6.081,side=(W-mid)*.5
         a.plate(k,X,(top+g)*.5,.082,mid,top-g,2,floors,terracotta)
         for(let s of S)a.plate(k,X+s*(side+mid)*.5,(top+g)*.5,.069,side,top-g,
           max(2,round(side/3.145)),floors,buff)
         if(near)for(let i=0;i<floors;i++)P(X,g+F*(i+.196),.124,mid,.071,cap)
      }
   }
   function bow(X){
      // Split a fixed picture window over five physical facets. All
      // five share one optical aperture and one rust-brick spandrel.
      const u=1.45,Y=g-.114,H=top-Y,dy=H/floors
      for(let j=0;j<5;j++){
         const t=j*.4-1,q=t+.4,x=t*u,v=q*u
         const z=.118+.366*(1-t*t),Z=.118+.366*(1-q*q)
         const step=hypot(v-x,Z-z)
         k.group(X+(x+v)*.5,0,(z+Z)*.5,atan2(z-Z,v-x),()=>{
            a.plate(k,0,Y+H*.5,0,step+.001,H,.074,floors,terracotta,false,.315+j*.074)
            P(-step*.5+.006,Y+H*.5,.028,.053,H,copper)
            if(j===4)P(step*.5-.006,Y+H*.5,.029,.053,H,copper)
            if(!near)return
            for(let i=0;i<floors;i++){
               const y=Y+i*dy
               P(0,y+.264*dy,.039,step+.005,.063,copper)
               P(0,y+.677*dy,.041,step+.006,.068,copper)
               P(0,y+.193*dy,.058,step+.021,.093,cap)
               if(i<floors-1){
                  // Pairs of alternating raised and recessed tile edges.
                  P(-.12*step,y+dy,.031,.137,.89,deep)
                  P(.05*step,y+dy,.043,.118,.89,cap)
               }
            }
         })
      }
   }
   // Stone office bays and continuous granite water table.
   const plinth=.594,n=park?16:max(6,round(w/3.674)),dx=w/n
   a.plate(k,0,(g+plinth)*.5,.081,w-.011,g-plinth,n,1,0xefd9bc,true)
   B(0,(plinth-.524)*.5,.063,w-.014,plinth+.524,.193,rose)
   P(0,g-.064,.101,w-.022,.113,cap)
   if(near){
      for(let y of [.153,.36,.554])P(0,y,.166,w-.016,.024,deep)
      for(let j=0;j<n;j++){
         const x=dx*(j+.5-n*.5),stop=park&&abs(x)<3.267
         if(stop)continue
         if(park&&(j===1||j===5||j===10||j===14)){
            // Narrow private entrances to the original professional suites.
            const side=x<0?-1:1,u=x+side*dx*.159
            B(u,1.861,.141,dx*.336,3.792,.119,frame)
            if(pane)k.group(u,0,0,0,()=>pane(0,1.461,.211,1.101,2.508,1.101,2.508,0,86+j,2))
            P(u,3.246,.226,1.104,.811,0x494d49)
            P(u,.267,.23,1.09,.51,copper)
            B(u,2.817,.249,1.254,.083,.094,metal)
            L(u+side*.421,.912,.287,u+side*.421,1.442,.287,.019,metal,6)
            B(u+side*.859,1.651,.188,.262,.345,.108,steel)
            for(let i=-1;i<=1;i++)P(u+side*.859,1.653+.065*i,.251,.179,.019,frame)
         }
         for(let y of [1.65,3.311])P(x,y,.114,dx*.654,.06,copper)
         for(let s of S)P(x+s*dx*.312,2.557,.108,.057,2.552,frame)
         if((j+3)%5===0&&abs(x)>3.363){
            const X=x-dx*.156
            B(X,1.452,.31,.684,.437,.427,0xd1c6b2)
            P(X,1.453,.538,.616,.352,0x57534d)
            for(let i=-3;i<=3;i++)P(X,1.448+.044*i,.548,.605,.013,0xaaa699)
         }
      }
   }
   if(!park){
      const isWide=w>65
      // Secondary entrances along 62nd and 63rd. Keep the public
      // pavement clear of the private lobby and service doors.
      const u=isWide?dx*.5:west?-w*.5+dx*2:w*.5-dx*2
      const middle=isWide||west
      const at=middle?u:w*.5-dx*1.5
      B(at,g*.5,.136,3.596,g,.173,rose)
      if(pane)k.group(at,0,0,0,()=>pane(0,1.394,.243,2.22,2.742,2.22,2.742,0,22,2))
      else P(at,1.393,.237,2.26,2.776,frame)
      B(at,2.974,.833,3.73,.237,1.547,dark)
      for(let side of S){
         B(at+side*1.181,1.449,.28,.149,2.875,.132,steel)
         P(at+side*.043,1.392,.272,.046,2.763,steel)
         if(near){
            P(at+side*.553,.317,.286,1.041,.512,frame)
            B(at+side*.152,1.422,.348,.037,.667,.062,steel)
            P(at+side*.553,2.281,.267,1.026,.058,frame)
         }
      }
      return
   }
   // CPW entrance. The rose granite blocks have alternating projecting
   // ends and a fluted lintel. The operable grille is behind the canopy.
   const width=3.728,reach=3.913,canopy=3.134
   B(0,g*.5,.154,7.053,g,.209,granite)
   B(0,1.54,.238,2.452,3.123,.112,frame)
   if(pane)pane(0,1.52,.307,2.361,2.992,2.361,2.992,0,68,7)
   else P(0,1.509,.31,2.366,3.022,0x364345)
   B(0,canopy,reach*.5,width,.428,reach,0x783e32)
   B(0,canopy-.214,reach*.5,width+.037,.051,reach+.033,dark)
   B(0,canopy+.233,reach*.5,width+.012,.046,reach+.016,0x52312b)
   for(let s of S){
      B(s*1.174,1.492,.36,.127,3.029,.098,steel)
      B(s*.052,1.49,.344,.074,3.002,.069,metal)
      for(let z of [reach-.128,reach-.29])L(s*1.751,-.162,z,s*1.751,canopy,z,.023,steel,7)
   }
   if(!near)return
   a.inscription(k,3,0,canopy,reach+.018,1.027,.293)
   for(let j=0;j<17;j++)B((j-8)*.383,g-.069,.264,.214,.202,.081,rose)
   P(0,canopy-.248,2.004,width-.269,reach-.48,0x482e29,0,R)
   B(0,2.842,.388,2.44,.13,.162,metal)
   const lamps=k.shared.centuryLight??=new T.MeshBasicMaterial({color:0xffefc7})
   const bed=typeof document!=='undefined'&&window.CityBotanical?.(k,{name:'Century · CPW planters',fine:false,seed:256263})
   for(let s of S){
      a.inscription(k,4,s*(width*.5+.012),canopy,1.694,1.189,.287,R*s)
      a.inscription(k,5,s*(width*.5+.014),canopy,3.547,.277,.274,R*s)
      for(let x of [.613,.939])P(s*x,1.444,.375,.053,2.695,metal)
      for(let j=0;j<11;j++)P(s*.585,.348+j*.221,.385,1.068,.024,steel)
      B(s*.581,.154,.38,1.091,.308,.058,steel)
      L(s*.191,.845,.437,s*.191,1.622,.437,.021,metal,7)
      for(let j=0;j<9;j++)B(s*3.247,.244+j*.503,.271,j%2?.556:.412,.413,.14,rose)
      B(s*2.744,2.423,.381,.33,.572,.274,steel)
      P(s*2.744,2.424,.526,.264,.462,lamps)
      B(s*1.602,1.637,.323,.375,.832,.098,0x6e6751)
      for(let j=-3;j<=3;j++)P(s*1.602,1.684+j*.069,.384,.254,.012,metal)
      const X=centuryPot*s
      B(X,.287,.704,centuryWidth,.788,.859,rose)
      B(X,.688,.704,centuryWidth+.032,.078,.886,deep)
      for(let j=0;j<3;j++)B(X,.118+.233*j,.704,centuryWidth+.039,.112,.892,granite)
      for(let j=-2;j<=2;j++)B(X+j*.119,.346,1.158,.097,.704,.064,terracotta)
      if(bed){
         for(let j=-1;j<=1;j++)for(let i=0;i<3;i++)bed.add('laurel',X+j*.482,.67+.338*i,.583,.611-.147*i,(j?.528:.774)-.054*i,0x8b985e)
         for(let j=-2;j<=2;j++)bed.add('annual',X+.323*j,.648,.844,.488,.452+.05*cos(j),[0x7a283c,0xe9d994,0xb33f8b][abs(j)])
      }
   }
   if(bed)bed.flush()
 })
 return true
}
// Broadway, 60th to 62nd. The survey skin remains the interior back of
// these windows. On the stepped eastern parcel, only the street podium
// belongs to this frontage. The upper tower has a separate city outline.
const broadShops={
 target:['Target','#d42a36','600','Arial'],
 cosmetics:['S E P H O R A','#efe9df','400','Arial'],
 royal:['La Mode Royale','#f5f1e3','bold','Georgia'],
 cafe:['CAFÉ ADORA','#f5e7d1','700','Arial'],
 swim:['SWIM SCHOOL','#eee1bd','700','Arial'],
 loggia:['T H E   P A R K   L O G G I A','#e0c69a','400','Arial'],
 salon:['1875','#faf2dc','400','Georgia'],
 anagram:['A N A G R A M','#d2b492','500','Arial'],
 capital:['Capital One','#225172','italic 700','Arial'],
 furnishings:['west elm','#dfdfdc','400','Georgia'],
 branch:['J.P. MORGAN','#eee8d2','500','Georgia'],
 lease:['1880  BROADWAY','#f6e3d3','700','Arial'],
 cafeMenu:['PASTRIES   •   COFFEE   •   BRUNCH','#f2e7d0','400','Arial'],
 block:['B R O A D W A Y','#dee6e4','400','Arial'],
 clinic:['SUMMIT HEALTH','#edecec','600','Arial'],
 investments:['Fidelity Investments','#e1e0d8','700','Arial']
}
function broadAtlas(k){
 const cache=k.shared.broadPrint
 if(cache)return cache
 const T=k.T
 const keys=Object.keys(broadShops)
 const t=k.tex(1024,768,c=>{
   const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
   const word=(v,y,size,ink,face='Arial',wt=700,w=205)=>{
     c.fillStyle=ink;c.font=wt+' '+size+'px '+face
     c.textAlign='center';c.fillText(v,128,y,w)
   }
   for(let i=0;i<keys.length;i++){
     const key=keys[i],[text,ink,style,font]=broadShops[key]
     c.save();c.translate(256+i%2*512,32+64*floor(i/2))
     c.textAlign='center';c.textBaseline='middle'
     c.font=style+' 52px '+font
     const w=c.measureText(text).width
     c.scale(489/max(1,w),1);c.fillStyle=ink;c.fillText(text,0,1)
     c.restore()
   }
   const ivory='#ede2c9',aqua='#387480',gold='#d09a57',red='#b23335',black='#252932'
   const disk=(x,y,r,m)=>{c.fillStyle=m;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
   for(let i=0;i<4;i++){
     c.save();c.translate(i*256,512);c.beginPath();c.rect(0,0,256,256);c.clip()
     if(i===0){
       rect(0,0,256,256,ivory);rect(8,8,240,240,'#213738')
       word('CAFÉ',42,24,ivory)
       rect(19,55,219,1,gold);rect(19,196,219,1,gold)
       for(let j=0;j<5;j++){
          c.textAlign='left';c.font='500 15px Georgia'
          c.fillStyle=ivory;c.fillText(['Espresso','Cappuccino','Almond croissant','Smoked salmon bagel','Breakfast sandwich'][j],26,79+j*26)
          disk(219,73+j*26,2,gold)
       }
       word('TAKE AWAY',226,18,ivory)
     }else if(i===1){
       rect(0,0,256,256,black)
       for(let j=0;j<3;j++){
          c.save();c.translate(22+j*81,32+21*(j%2));c.rotate(.129*j-.208)
          rect(11,54,41,69,'#e9e0ce');rect(14,29,35,38,'#b89967')
          rect(22,3,19,47,['#965568','#bd3240','#a25044'][j]);c.restore()
       }
       word('COLOR',203,25,ivory);word('S E P H O R A',233,14,ivory)
     }else if(i===2){
       rect(0,0,256,256,red)
       disk(128,107,76,ivory);disk(128,107,56,red);disk(128,107,31,ivory)
       word('Order Pickup',223,25,ivory)
     }else{
       rect(0,0,256,256,aqua)
       for(let j=0;j<6;j++)for(let i=-1;i<7;i++){
         disk(i*46+(j%2)*23,132+28*j,25,j%2?'#24465d':'#568d99')
       }
       disk(138,81,49,gold);disk(159,77,9,ivory);disk(161,77,5,black)
       c.fillStyle=gold;c.beginPath();c.moveTo(104,84);c.lineTo(53,53);c.lineTo(53,112);c.fill()
       word('SWIM',205,31,ivory)
     }
     c.restore()
   }
 },true)
 const mat=new T.MeshStandardMaterial({map:t,alphaTest:.36,roughness:.589,emissive:0x181717})
 mat.name='Broadway · West 61st Street print'
 k.prepare?.queueTexture?.(t)
 const plane=new T.PlaneGeometry(),uv=plane.attributes.uv,M=new T.Matrix4()
 function sign(name,x,y,z,w,h,ry=0,rx=0,rz=0){
   const poster=typeof name==='number',i=poster?name:keys.indexOf(name)
   const A=poster?i*256:i%2*512,B=poster?512:floor(i/2)*64
   const lo=(A+1.9)/1024,hi=(A+(poster?254.1:510.1))/1024
   const top=1-(B+1.9)/768,bottom=1-(B+(poster?254.1:62.1))/768
   uv.setXY(0,lo,top);uv.setXY(1,hi,top);uv.setXY(2,lo,bottom);uv.setXY(3,hi,bottom)
   M.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(new T.Vector3(w,h,1)).setPosition(x,y,z)
   k.add(plane,mat,M)
 }
 return k.shared.broadPrint=sign
}
// A mannequin's coat, sleeves, trousers and sculpted neck. Each form
// lives entirely between its own display backing and the glazing line.
function broadDress(k,x,y,z,style){
 const T=k.T,B=k.box,form=0xe5decd,cream=0xd5bca4
 const coat=[0xc09a72,0x1e2835,0x88402d,0xe1cdaa][style%4]
 const lining=[0x302526,0xb68c6f,0x25272c,0x393130][style%4]
 function lathe(m,r,n=7){
   const p=[],idx=[]
   for(let j=0;j<r.length;j++){
      const [y,a,b,x=0,z=0]=r[j]
      for(let i=0;i<n;i++){
        const u=2*PI*i/n,c=cos(u),s=sin(u),d=p.length/3
        p.push(x+c*a,y,z+s*b)
        if(j>0){const v=i+1===n?d+1-n:d+1;idx.push(d-n,d,v,v,v-n,d-n)}
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setIndex(idx);g.computeVertexNormals();k.add(g,m)
 }
 const tilt=style%2?1:-1
 k.group(x,y,z,tilt*.093,()=>{
   for(let q of S){
     const s=q*tilt
     B(.097*q,.05,.031,.097,.089,.163,0x47392c,q*.128)
     lathe(lining,[[.067,.052,.054,.094*q],[.447,.072,.06,.071*q,.013*s],[.906,.093,.091,.083*q]])
     lathe(coat,[[.761,.036,.038,q*.254,.036],[.975,.059,.061,q*.262,.018],[1.33,.064,.062,q*.181],[1.374,.024,.033,q*.163]])
     B(.254*q,.719,.039,.052,.089,.065,form,.127,.071)
   }
   const l=style%2?.778:.478
   lathe(coat,[[l,.218,.106],[.833,.182,.103],[1.126,.142,.082],[1.303,.219,.116],[1.365,.207,.098],[1.419,.086,.069],[1.432,.012,.014]],10)
   lathe(form,[[1.399,.055,.048],[1.514,.053,.061],[1.549,.077,.094],[1.633,.093,.097],[1.725,.058,.061],[1.737,.001,.001]],8)
   B(0,1.306,.104,.09,.179,.019,cream)
   for(let q of S)B(q*.05,1.277,.119,.054,.284,.026,lining,0,0,-q*.354)
   B(0,1.049,.091,.286,.041,.019,lining)
   B(.016,1.049,.112,.048,.042,.028,0xb4a289)
 })
}
function broadMerch(k,kind,w,lo,h){
 const B=k.box,P=k.plane,rod=k.rod,print=broadAtlas(k)
 const ink=0x24262b,bronze=0x9c7853,marble=0xcebfaa,pine=0x316756
 const pale=0xe9e1cb,black=0x17191e,milk=k.shared.broadLight
 const face=w*.211,half=w*.276
 if(kind==='royal'||kind==='salon'){
   const next=kind==='salon'
   for(let q of S){
     const x=q*(w*.286+.096),D=min(w*.34,3.66)
     B(x,lo+.359,.231,D,.42,.343,next?0x8b7968:0xc7c6b7)
     B(x,lo+.587,.232,D+.039,.051,.369,marble)
     B(x,lo+.508,.405,D-.057,.026,.023,bronze)
     const n=next?2:q===1?3:2
     for(let i=0;i<n;i++)broadDress(k,x+(i-(n-1)*.5)*min(.819,D/n),lo+.614,.245,
       next?(q>0?3:2):q>0?i:3-i)
     B(x,lo+h-.213,.227,D,.054,.203,0xe0dad0)
     B(x,lo+h-.244,.269,D-.128,.019,.067,milk)
     for(let i=-1;i<2;i++){
       const t=x+D*i*.388
       rod(t,lo+h-.068,.284,t,lo+h-.314,.301,.048,ink,7)
       rod(t,lo+h-.315,.301,t,lo+h-.351,.307,.053,milk,7)
     }
   }
 }else if(kind==='cafe'){
   const t=min(w*.284,3.27)
   for(let q of S){
     const x=q*(w*.265+.114)
     B(x,lo+.589,.233,t,.835,.326,0x72503c)
     for(let j=-6;j<=6;j++)B(x+t*.072*j,lo+.612,.409,.072,.798,.047,0xa0754f)
     B(x,lo+1.054,.239,t+.028,.096,.383,marble)
     B(x,lo+1.019,.427,t+.037,.019,.028,bronze)
     if(q<0){
       for(let j=-1;j<=1;j++){
          const u=x+t*j*.311
          rod(u,lo+h-.062,.241,u,lo+2.497,.241,.012,ink,5)
          rod(u,lo+2.411,.241,u,lo+2.594,.241,.072,bronze,8)
          rod(u,lo+2.323,.241,u,lo+2.425,.241,.129,milk,10)
       }
       for(let a=0;a<2;a++){
         const y=lo+1.138+a*.256
         B(x,y,.249,t-.039,.026,.265,cream)
         for(let i=0;i<9;i++){
            let t0=x+t*.105*(i-4)
            k.sphere(t0,y+.068,.254,.114,.052,.102,(i+a)%3?0xc2854c:0x99552a)
         }
       }
       B(x,lo+1.612,.251,t,.041,.318,marble)
       B(x,lo+1.583,.376,t-.066,.029,.044,milk)
       for(let a of S)B(x+a*(t*.5-.017),lo+1.383,.255,.024,.541,.299,bronze)
     }else{
       B(x,lo+1.416,.239,1.096,.602,.226,ink)
       B(x,lo+1.646,.306,1.129,.23,.177,0xc2b19d)
       for(let j=-2;j<=2;j++){
          const u=x+j*.179
          rod(u,lo+1.762,.251,u,lo+1.864,.251,.06,ivory,8)
          B(u,lo+1.403,.378,.095,.068,.099,black)
       }
       B(x+.176,lo+2.314,.154,1.709,.841,.088,0x3c3023)
       for(let s of S)B(x+.176+s*.704,lo+(2.742+h)*.5,.137,.018,h-2.726,.022,ink)
       print(0,x+.581,lo+2.314,.219,.746,.743)
       print(0,x-.23,lo+2.314,.219,.746,.743)
     }
   }
 }else if(kind==='cosmetics'){
   for(let j=-1;j<=1;j++){
     const y=lo+1.183+j*.208
     B(-half,y,.247,w*.293,.024,.315,black)
     for(let a=0;a<8;a++)B(-half+(a-3.5)*w*.031,y+.076,.266,.074,.141,.078,[0xa24b42,0x734b47,0x27252d,0xbd9854][a%4])
   }
   for(let s of S)B(half+s*w*.076,lo+(2.86+h)*.5,.209,.012,h-2.841,.014,ink)
   print(1,half,lo+1.849,.236,w*.229,2.16)
 }else if(kind==='target'){
   for(let s of S)B(-half+s*.435,lo+(2.424+h)*.5,.198,.011,h-2.418,.014,ink)
   print(2,-half,lo+1.883,.221,1.218,1.216)
   // Nested carts under the pickup graphic. Each wheel bears on the
   // plinth and the handles line up behind the raked red baskets.
   B(face+.161,lo+.163,.234,1.827,.307,.329,0x898786)
   for(let i=0;i<3;i++){
     const x=face-.144+.386*i,y=lo+.912,z=.157+i*.04
     B(x,y,z,.427,.272,.183,0x9a2533)
     B(x,y+.136,z,.491,.037,.208,0xd53938)
     for(let j=0;j<5;j++)B(x-.166+j*.083,y,z+.099,.032,.252,.022,0xc53432)
     B(x,y-.449,z,.494,.024,.193,0xb9b5ae)
     rod(x-.196,y-.443,z+.076,x+.19,y-.109,z+.076,.017,chrome,5)
     rod(x+.215,y-.449,z+.076,x+.231,y+.279,z+.076,.019,chrome,5)
     B(x+.232,y+.269,z,.074,.061,.214,0xc52f37)
     for(let a of S){
       B(x+.161*a,y-.479,z+.077,.022,.073,.033,chrome)
       rod(x+.161*a,y-.552,z+.059,x+.161*a,y-.552,z+.11,.047,0x333c41,7)
     }
   }
 }else if(kind==='swim'){
   for(let q of S){
     for(let s of S)B(q*half+s*.647,lo+(2.41+h)*.5,.193,.013,h-2.39,.015,ink)
     print(3,q*half,lo+1.61,.224,1.713,1.719)
   }
 }else if(kind==='furnishings'||kind==='lease'){
   for(let q of S){
     const u=q*(w*.307)
     B(u,lo+.384,.238,1.204,.529,.353,0x756452)
     B(u,lo+.625,.229,1.265,.09,.38,0xb9a58b)
     rod(u,lo+.674,.24,u,lo+1.81,.24,.024,bronze,7)
     rod(u,lo+1.455,.24,u,lo+1.79,.24,.157,marble,12)
     B(u+.34,lo+.714,.252,.236,.121,.185,black)
   }
   if(kind==='lease')print('block',0,lo+2.032,.304,2.557,.282)
 }else if(w>6&&kind!=='loggia'){
   for(const q of S){
     const x=q*half
     B(x,lo+1.496,.16,.971,2.566,.171,0x30383d)
     B(x,lo+1.611,.275,.679,.418,.065,0x5b7584)
     B(x,lo+1.312,.304,.79,.062,.118,0x888984)
     B(x,lo+1.126,.254,.348,.064,.059,black)
   }
 }
}
function broadGallery(k,b,near,x,w,cap,name,salt=0){
 const B=k.box,P=k.plane,T=k.T,rod=k.rod
 const A=cos(b.ry),D=sin(b.ry)
 const base=u=>(k.height?.(b.x+u*A+.347*D,b.z-u*D+.347*A)??b.base)-b.base
 const a=base(x-w*.5),e=base(x+w*.5),y=max(a,e)+.043
 const red=0xb52331,ink=0x202529,alum=0x6c7271,trim=0xb5ada0,chalk=0xd6cfc2,zinc=0x464c4d
 const cafe=name==='cafe',retail=name==='royal'||name==='salon',loggia=name==='loggia'||name==='anagram'
 const band=retail?0x242424:cafe?0x44392e:name==='capital'||name==='target'?0xd7d2c7:
      name==='investments'?0x254831:name==='swim'?0x175367:name==='cosmetics'?0x101115:loggia?0x413931:0x202f3f
 const edge=cafe||loggia?0xb29769:retail?0x918473:zinc
 const sign=near?broadAtlas(k):null
 const H=cap-y,head=min(H-.681,retail?3.927:loggia?4.128:3.611),lo=.164
 const h=head-lo,w0=w-.379,door=min(2.37,w*.276)
 const win=(w0-door)*.5
 const side=retail?1:0
 const seed=+b.id+salt*17+round(x*17)
 const lamp=k.shared.broadLight??=k.shared.lsInk?.lamps??new T.MeshBasicMaterial({color:0xffebbf})
 const phase=near&&k.phases?k.phases:(...tasks)=>tasks.forEach(fn=>fn())
 k.group(x,y,0,0,()=>{
    B(0,-.43,.193,w-.012,1.29,.351,0x393735)
    B(0,.172,.307,w-.186,.131,.141,edge)
    B(0,head+.342,.207,w-.126,.743,.394,band)
    if(H>head+.713){
       const top=H-.69-head
       B(0,H-.5*top,.123,w-.128,top,.196,0x465053)
       for(let j=0;j<max(1,round(w/2.19));j++){
          const n=max(1,round(w/2.19))
          B(w*((j+.5)/n-.5),H-.5*top,.233,.041,top,.079,zinc)
       }
    }
    B(0,H-.057,.312,w-.022,.146,.633,alum)
    for(let q of S)B(q*(w*.5-.126),H*.5-.367,.191,.239,H+.762,.37,loggia?trim:edge)
    if(!near){
       P(0,lo+h*.5,.124,w0,h,0x32424c)
       return
    }
    const mode=cafe?9:retail?1:name==='cosmetics'?4:name==='target'?0:name==='furnishings'?10:-1
    const room={x:0,w:w0,h,entrySide:0,seed,j:mode,office:mode===-1}
    if(!window.CityShopDepth?.bay?.(k,0,lo+h*.5,.058,w0,h,room)){
       B(0,lo+h*.5,.063,w0,h,.047,0x494e51)
       B(0,head-.119,.114,w0-.194,.056,.052,lamp)
    }
    // Shallow display cases and doors sit in front of the room shader.
    // The glass returns stay below 46 cm, even on the sloping block.
    const glass=broadwayGlass(k)
    for(let q of S){
       const X=q*(door+win)*.5
       P(X,lo+h*.5,.424,win-.016,h-.031,glass)
       B(q*door*.5,lo+h*.5,.423,.068,h,.064,ink)
       B(q*(w0*.5-.041),lo+h*.5,.409,.086,h,.073,ink)
       B(X,head-.032,.417,win,.058,.079,alum)
       B(X,.203,.42,win,.103,.068,zinc)
       const n=max(1,round(win/1.817))
       for(let j=1;j<n;j++){
          const x=q*(door*.5+j*win/n)
          B(x,lo+h*.5,.427,.032,h,.041,ink)
          B(x-.006,lo+h*.5,.449,.012,h-.014,.006,alum)
       }
       if(!retail)B(X,head-.694,.421,win,.044,.06,zinc)
       const dh=min(2.791,head-.192)
       const dx=q*door*.25
       B(dx,.175,.314,door*.5-.029,.207,.073,alum)
       B(dx,dh,.315,door*.5,.07,.091,alum)
       B(q*.028,dh*.5+.076,.312,.054,dh-.062,.072,alum)
       B(q*(door*.5-.068),dh*.5+.076,.314,.052,dh-.117,.069,alum)
       P(dx,(dh+.221)*.5,.291,door*.5-.095,dh-.193,glass)
       P(dx,(head+dh)*.5,.327,door*.5-.034,head-dh-.068,glass)
       const pull=q*door*.106
       rod(pull,.778,.389,pull,1.717,.389,.021,trim,7)
       for(const y of [.83,1.669])B(pull,y,.333,.029,.041,.121,trim)
       B(dx,1.41,.299,.133,.061,.009,0xc9c2b3)
       B(q*(w*.5-.213),H*.5-.302,.394,.052,H+.591,.077,trim)
    }
    B(0,.131,.291,door+.081,.058,.254,trim)
    B(0,head+.012,.413,w-.244,.048,.097,ink)
    B(0,head+.659,.38,w-.196,.073,.203,retail?trim:ink)
    B(0,head+.087,.414,w-.261,.019,.022,lamp)
    let fascia=.411
    if(cafe||loggia||retail){
       const d=cafe?1.361:loggia?1.661:.614
       B(0,head-.024,.245+d*.5,w-.265,.108,d,ink)
       B(0,head-.005,.236+d,w-.283,.077,.043,edge)
       B(0,head-.087,.173+d,w-.59,.025,.061,lamp)
       for(let s of S){
         const x=s*(w*.5-.59)
         rod(x,head+.559,.369,x,head+.049,d+.077,.017,edge,6)
         B(x,head+.559,.415,.13,.071,.038,edge)
       }
       // The sign is on the face of the canopy, clear of the downlights
       // and tension rods when seen from the pavement immediately below.
       const lip=.283+d
       B(0,head+.347,lip,w-.264,.679,.061,band)
       B(0,head+.684,.331+d*.5,w-.257,.034,d,ink)
       for(let q of S)B(q*(w*.5-.157),head+.346,.329+d*.5,.042,.654,d,band)
       fascia=lip+.037
       if(cafe){
          B(0,head-.17,.25+d,w-.254,.244,.044,band)
          sign('cafeMenu',0,head-.171,.276+d,min(5,w*.713),.209)
       }
    }
    const Y=head+.368
    if(name==='target'){
       // A round enamel blade projects from the dark reveal over the door.
       B(-w*.266,Y,.814,.059,.128,1.104,ink)
       const u=-w*.266
       for(let i=0;i<3;i++){
          const v=i*.009,r=[.439,.289,.145][i]
          rod(u-.094-v,Y-.022,1.262,u+.094+v,Y-.022,1.262,r,i===1?ivory:red,24)
       }
    }
    if(name==='cosmetics')for(let j=0;j<4;j++)
       B(0,head-.347-.13*j,.43,w-.293,.062,.042,j%2?0x191817:chalk)
    const width=min(w*.73,{royal:4.692,cafe:4.281,swim:4.151,salon:1.447,furnishings:3.367,
      target:2.826,branch:4.371,anagram:4.383,capital:3.826,lease:4.482,cosmetics:4.796}[name]||5.42)
    sign(name,0,Y,fascia,width,cafe?.496:name==='royal'?.557:.493)
    phase(function productCase(){broadMerch(k,name,w0,lo,h)})
 })
}
function broadWindows(k,b,near,start,end,form){
 const width=b.w,T=k.T,B=k.box,P=k.plane,height=end-start
 if(height<1.52)return
 const loggia=form==='loggia',anagram=form==='anagram',park=form==='park',shop=form==='retail'
 const kind=loggia?3:anagram?5:park?2:shop?1:4
 const field=k.shared.broadBands??={cells:{},geo:new T.PlaneGeometry(),M:new T.Matrix4()}
 const wall=field.cells[kind]??=window.CityParkCurtain?.(k,kind)||new T.MeshStandardMaterial({color:0x49555c})
 const n=max(1,round(width/(loggia?2.46:anagram?1.563:park?2.233:shop?1.689:2.4)))
 const stories=max(1,round(height/(shop?5.26:park?3.519:loggia?3.519:3.265)))
 const dx=width/n,dy=height/stories,mid=start+height*.5
 const uv=field.geo.attributes.uv
 uv.setXY(0,0,stories/8);uv.setXY(1,n/8,stories/8)
 uv.setXY(2,0,0);uv.setXY(3,n/8,0)
 k.add(field.geo,wall,field.M.makeScale(width-.009,height,1).setPosition(0,mid,.084))
 const fin=anagram?0x735743:park?0xcdbfa6:loggia?0xd9cdb9:shop?0x44464c:0xc6b497
 const rim=park?0x998d74:loggia?0x70675b:anagram?0x47372d:0x41454b
 const light=park?0xe2d7c2:loggia?0xe7e0d0:anagram?0xb59572:0x9fa8ac
 B(0,start+.084,.162,width-.014,.201,.302,fin)
 for(let i=0;i<=n;i++){
   const edge=i===0||i===n,x=dx*i-width*.5
   if(!near&&!edge&&!shop&&i%3)continue
   const w=edge?.288:loggia?.307:anagram?.108:park?.25:shop?.058:.213
   const l=x+(i===0?1:i===n?-1:0)*w*.5
   B(l,mid,.219,w,height,loggia?.387:.278,fin)
   if(near&&(i%2||edge||loggia)){
     B(l-w*.308,mid,loggia?.423:.369,.024,height-.081,.032,light)
     if(park||anagram)B(l+w*.311,mid,.376,.027,height,.039,rim)
   }
 }
 for(let j=0;j<stories;j++){
   const Y=start+dy*(j+1),level=j<5
   B(0,Y-.096,.183,width-.021,shop?.192:anagram?.119:.266,.239,fin)
   if(!near&&!level)continue
   if(level||j%3===2){
      B(0,Y-.225,.282,width-.053,.071,.14,rim)
      B(0,Y-.014,.306,width-.028,.064,.216,light)
   }
   if(!near)continue
   if(shop||anagram&&j<5)B(0,Y-dy*.266,.145,width-.126,.071,.118,rim)
   if(park&&level){
     B(0,Y-.39,.16,width-.212,.201,.112,0xaea58f)
     for(let i=0;i<n;i++)B((i-(n-1)*.5)*dx,Y-.375,.232,dx*.734,.148,.079,0xd0c4b0)
   }
   // Deep terracotta reveals, dark rails and corner loggias at 1865.
   if(loggia&&(width<23||j<8||j%3===0)){
     const idx=width<23?(j%4<2?n-1:0):(j%2?2:n-2)
     const x=(idx-(n-1)*.5)*dx
     B(x,Y-dy+.084,.455,dx-.057,.134,.799,fin)
     B(x,Y-dy+.126,.859,dx-.075,.119,.044,light)
     B(x,Y-dy+1.146,.81,dx-.112,.057,.078,rim)
     for(let a of S)B(x+(dx*.5-.181)*a,Y-dy*.5,.567,.206,dy-.071,.502,fin)
     if(j<12){
       P(x,Y-dy+.608,.781,dx-.374,.97,broadwayGlass(k))
       for(let a of S)B(x+(dx*.5-.307)*a,Y-dy+.623,.81,.031,1.061,.044,rim)
     }
   }
 }
 if(!shop){
   B(0,end-.106,.321,width-.01,.246,.509,fin)
   B(0,end-.236,.407,width-.017,.093,.386,rim)
 }
}
function broadFront(k,b,near){
 const id=+b.id
 if(b.room||b.w<3.1||b.h<3.7)return false
 const loggia=id===1090158,anagram=id===1091688,park=id===1087510,corner=id===1084787
 if(!(loggia||anagram||park||corner))return false
 if(b.upperOnly&&!(corner&&b.w>34&&b.h>18&&b.ry>2.1))return false
 const avenue=abs(b.ry)>1.916&&abs(b.ry)<2.26||park&&b.ry<-.9&&b.ry> -1.12
 const B=k.box,w=b.w,H=b.h
 const phase=near&&k.phases?k.phases:(...tasks)=>tasks.forEach(fn=>fn())
 k.front(b,()=>{
   if(b.upperOnly){broadWindows(k,b,near,0,H,'court');return}
   const cut=corner?H-.097:park?5.691:anagram?5.27:5.788
   const second=loggia?10.961:anagram?9.877:park?10.364:cut
   function unit(x,L,title,salt){
      phase(function streetGallery(){broadGallery(k,b,near,x,L,cut,title,salt)})
   }
   if(avenue){
     if(corner){
       if(w<10)unit(0,w,'salon',9)
       else{
         const first=w-8.872-10.352
         unit((first-w)*.5,first,'swim',0)
         unit(first+5.176-w*.5,10.352,'cafe',1)
         unit((w-8.872)*.5,8.872,'royal',2)
       }
     }else if(loggia){
       const first=w*.535
       unit((first-w)*.5,first,'target',2)
       unit(first*.5,w-first,'cosmetics',3)
     }else if(park){
       if(w>23){
         unit(-w*.25,w*.5,'branch',2)
         unit(w*.25,w*.5,'furnishings',1)
       }else unit(0,w,w>18?'lease':'furnishings',3)
     }else{
       unit(-w*.25,w*.5,'capital',4)
       unit(w*.25,w*.5,'anagram',1)
     }
   }else if(loggia||anagram){
      // West 61st and West 60th residential lobbies face south.
      const n=5,span=w/n
      for(let j=0;j<n;j++){
        const name=(loggia?['investments','loggia','loggia','clinic','target']:
           ['anagram','anagram','anagram','capital','capital'])[j]
        if(j===1){unit(-span*.5,span*2,name,1);j++}
        else unit((j-2)*span,span,name,j)
      }
   }else{
      const count=max(2,round(w/4.62)),span=w/count
      const dark=0x42474b,wall=park?0xd2c6ae:0xbeb59f
      B(0,cut*.5-.392,.147,w,cut+.766,.247,wall)
      for(let j=0;j<count;j++){
        const x=span*(j+.5)-w*.5
        if(j===0&&corner||j===count-1&&park){
          B(x,cut*.5,.263,span-.615,cut-.671,.184,dark)
          for(let i=0;i<14;i++)B(x,1.146+i*.191,.366,span-.758,.061,.098,0x696967)
        }else{
          B(x,cut*.5+.049,.291,span-.47,cut-1.164,.139,dark)
          if(near){
             const h=cut-1.388
             if(!window.CityShopDepth?.bay?.(k,x,cut*.5,.369,span-.711,h,
               {x,w:span-.711,h,seed:id+j,office:!corner,j:1,entrySide:0}))
               k.plane(x,cut*.5,.372,span-.703,h,0x3c555d)
             B(x,cut*.5,.388,.074,cut-.878,.053,0x7d817e)
             B(x,cut-.774,.394,span-.444,.109,.064,dark)
          }
        }
      }
   }
   if(corner)return
   phase(function upperGallery(){
      broadWindows(k,b,near,cut,second,'retail')
      B(0,cut+.125,.419,w-.073,.321,.472,anagram?0x665044:0xbeb3a3)
      B(0,cut+.281,.574,w-.088,.047,.279,0x665f54)
   },function residences(){
      broadWindows(k,b,near,second,H,loggia?'loggia':anagram?'anagram':'park')
   })
 })
 return true
}
function parkEdge(k,b,near){
 if(broadFront(k,b,near))return true
 if(+b.id===1076225)return century(k,b,near)
 if(+b.id===1027191)return oneParkWest(k,b,near)
 if(+b.id!==1028458)return false
 return parkWest80(k,b,near)
}
function parkWest80(k,b,near){
 if(+b.id!==1028458||b.upperOnly||b.h<23||!window.CityApartments)return false
 const {T,box:B,plane:P}=k,{w,h}=b
 const east=b.ry>1,wing=!east&&w<24,low=h-42.294
 const brick80=0xc7ad8a,frame=0x403e39,alloy=0x2d3033,coping=0xcdc4b3
 if(b.room)window.CityShops?.(k,b)
 k.front(b,()=>{
   function tier(x,z,width,base,H,floors,top){
     const dy=H/floors
     window.CityApartments.plate(k,x,base+H*.5,z+.067,width-.02,H,max(3,round(width/3.616)),floors,brick80)
     B(x,base+H-.145,z+.104,width-.03,.302,.217,top?0x947554:coping)
     const start=base+.192
     if(east){
       balcony80(k,x-width*.5,z,start,dy,floors,true)
       balcony80(k,x+width*.5-2.064,z,start,dy,floors,false)
     }else{
       balcony80(k,x-width*.5+2.216,z,start,dy,floors,false)
       if(!wing)balcony80(k,x+.334,z,start,dy,floors,false)
     }
   }
   tier(0,0,w,low,h-low,15,false)
   tier(east?1.618:0,east||wing?0:-3.236,w-(east?3.236:0),h,22.1,7,true)
   if(b.room)return
   P(0,(low-2)*.5,.059,w,low+2,frame)
   if(wing){
     window.CityApartments.plate(k,0,(low+.43)*.5,.083,w-.024,low-.43,6,2,brick80)
     B(0,.17,.108,w-.025,.574,.219,frame)
     return
   }
   const count=east?5:7,pitch=w/count
   const pane=near&&window.CityOfficePane?.(k)
   for(let j=0;j<count;j++){
     const x=pitch*(j+.5-count*.5)
     if(pane)pane(x,low*.5,.089,pitch-.054,low,w,low,0,east?1402:1324,1)
     else P(x,low*.5,.089,pitch-.052,low,0x3a4545)
     P(x,low*.5,.114,.058,low,alloy)
     P(x,low*.5,.119,pitch,.053,alloy)
   }
   B(0,low-.074,.298,w-.01,.177,.686,coping)
   for(let i=0;i<=count;i++){
      const x=(w-.603)*(i/count-.5)
      k.rod(x,-.2,.44,x,low-.161,.44,.243,alloy,near?12:6)
      if(near)B(x,.131,.454,.503,.262,.506,frame)
   }
   const steel=0x24473e
   if(!east){
     B(0,3.213,1.992,4.54,.396,3.814,steel)
     B(0,2.985,1.981,4.57,.065,3.848,0x544a3b)
     if(near){
       const label=k.shared.parkWestInk??=new T.MeshBasicMaterial({
         map:k.tex(256,48,c=>{
           c.font='28px Georgia';c.textAlign='center';c.textBaseline='middle'
           c.fillStyle='#f4e5bf';c.fillText('E I G H T Y',128,25)
         },true),alphaTest:.33
       })
       P(0,3.217,3.909,1.796,.336,label)
       B(0,2.559,.179,2.379,.104,.164,alloy)
       B(0,.051,.158,2.412,.065,.156,coping)
       for(const s of S){
         k.rod(s*2.18,4.147,.161,s*2.18,3.343,3.527,.024,frame,6)
         B(s*1.152,1.287,.176,.093,2.524,.16,alloy)
         B(s*.127,1.209,.267,.036,.612,.057,0xb89557)
       }
     }
   }
   const garden=near&&typeof document!=='undefined'&&window.CityBotanical?.(k,{name:'80 CPW · lobby beds',seed:8072,fine:false})
   const rand=k.rng(east?380:818)
   for(const sign of S){
     const W=w*.5-(east?1.03:3.128),x=sign*(w*.5-W*.5-.39)
     B(x,-.071,.537,W,.748,.928,brick80)
     B(x,.32,.552,W+.082,.073,.971,coping)
     P(x,.361,.57,W-.057,.852,0x4e4434,0,-R)
     if(garden){
       const n=round(W/.923)
       for(let j=0;j<n;j++){
         const xx=x+(j+.5-n*.5)*W/n
         garden.add('laurel',xx,.36,.645,.974+.32*rand(),.538+.633*rand(),0xc9c9ad)
       }
     }
   }
   if(garden)garden.flush()
 })
 return true
}
function dress(k,b,near){
 const {w,h,floors:n,ground:g,type,upperOnly,skipCrown,room,year,seed,kind,id,style,mat}=b
 if(w<1.947||h<1.322)return
 const school=/^W/.test(kind),campus=school&&year<1942||(+id>=1084457&&+id<=1084477)
 const church=/^M/.test(kind)&&year<1939,modern=year>=1957&&!style
 const archStyle=/Romanesque|Renaissance|Beaux|Queen Anne/.test(style)||campus
 const deco=/Deco|Moderne/.test(style)||year>=1927&&year<1943
 const pale=/Limestone|white|Granite|Travertine/i.test(mat)
 const red=/brick|Brownstone|Sandstone/i.test(mat)
 const B=k.box,P=k.plane,d=near&&!modern?window.ManhattanRows.drawing(k,0,true):null
 let body=window.CityPalette[b.variant]||sand
 let trim=window.CityStyle?.trim(id,window.CityStyle?.lookup(id),b.variant)||(pale?cream:red?[0xc5956b,0xb37e61,0xd8c4a4][seed%3]:modern?chrome:stone)
 const a=institutions[id],bw=window.CityBays(type,w,seed,2),count=max(1,bw),dx=w/count,dh=(h-g)/max(1,n-1)
 k.front(b,()=>{
  if(!skipCrown){
    B(0,h-.135,.188,w-.033,.201,.472,modern?chrome:trim)
    if(near&&w>3.116){
     B(0,h-.313,.326,w-.044,.093,.282,modern?iron:body)
     if(!modern&&w>5.151)d.pic(31,0,h-.466,.289,w-.087,.198)
     if(campus||deco)for(let j=0;j<=min(count,6);j++){
       let x=(w-.648)*(j/min(count,6)-.5)
       B(x,h+.145,.061,.471,.652,.399,body)
       B(x,h+.509,.081,.538,.117,.474,trim)
     }
    }
  }
  if(h<g+1.92||n<2||upperOnly)return
  if(campus||school||church||deco||pale&&w>10){
    let size=max(1,round(count/max(1,min(9,round(w/5.89)))))
    for(let j=0;j<=count;j+=size){
     let x=(w-.461)*(j/count-.5),ww=modern?.138:.322
     B(x,(h+g)*.5,.102,ww,h-g-.264,.417,modern?chrome:trim)
     if(near&&!modern){
      B(x,g+.274,.193,ww+.187,.514,.566,body)
      B(x,h-.749,.277,ww+.146,.296,.489,trim)
      P(x,(h+g)/2,.329,.049,h-g-.893,body)
     }
    }
    B(0,g+.089,.328,w-.023,.232,.293,trim)
  }
  if(!near)return
  if(a!==undefined&&w>10.388&&!room&&g>3.343){
    const d=library(k,0,true)
    let m=min(w*.73,a===20?8.9:11.94)
    B(0,3.429,.428,m,.694,.276,a===24?0x6c1d2e:0x234161)
    d.text(a,0,3.427,.578,m-.525,.892)
    let flag=a===20?0x102c62:a===21?0x45829e:0x322c30
    for(let s of S){
     let u=s*(m/2-.484)
     B(u,4.979,.98,.047,.054,2.069,chrome)
     B(u,3.679,1.549,.054,2.517,.857,flag)
     for(let q of S)d.text(a===20?20:27,u+q*.039,4.239,1.518,.765,.314,R*q)
     B(u,2.731,1.54,.084,.047,.859,cream)
    }
  }
  if(!room&&!modern&&w>4.322&&g>2.62&&type!==2){
    let u=(seed%2?1:-1)*(w*.5-.351),number=parseInt(b.address)
    if(number>0&&number<400){
      B(u,2.206,.368,.409,.247,.069,umber)
      window.WestSideArchitecture.addressKit(k)(number,u,2.206,.417,.353,.208)
    }
  }
  if(dh<2.12||dh>5.654||dx<1.071||w<3.245)return
  const hi=archStyle||church||school
  if(hi&&w<101){
   let j=n===3||campus?n-2:0,y=g+dh*(j+.758)
   for(let i=0;i<count;i++){
    let x=(i+.5-count*.5)*dx
    if(archStyle||church)arch(k,x,y,.267,dx*.692,dh*.165,.124,trim,church,6)
    if(campus){
      P(x,y-dh*.974,.285,dx*.758,.105,trim)
      B(x,y+.414,.286,.154,.301,.326,cream)
    }
   }
  }
  if(campus||deco||red){
    let y=g+dh*max(1,n-2)
    if(y<h-.142)B(0,y,.262,w-.037,.143,.312,trim)
  }
  if(type===2&&w>3.977&&w<11&&year<1921){
    let t=g+dh*.042
    for(let j=0;j<5;j++){
     let u=(j-2)*(w-.847)*.235
     B(u,t,.388,.109,.223,.217,trim)
     B(u,h-.512,.397,.162,.361,.274,body)
    }
    P(0,t-.154,.401,w-.026,.041,umber)
  }
  if(modern&&n>13&&w>16&&w<78&&type!==7){
   for(let j=0;j<min(n-1,11);j+=2){
    let y=g+j*dh
    B(0,y+.059,.186,w-.105,.108,.393,chrome)
    for(let a of S)P(a*(w/2-.281),y+.142,.397,.237,.193,iron)
   }
  }
 })
}
function custom(k,b,near){
 if(b.upperOnly||b.room)return false
 const id=+b.id,d=library(k,near?0:1,id===1084564)
 if(id===1027178){k.front(b,()=>power(d,b,near));return true}
 if(id===1084564&&b.w>60&&b.ry<-.816&&b.ry> -1.42){k.front(b,()=>amc(d,b,near));return true}
 if(id===1059496&&b.w>29){k.front(b,()=>casa(d,b,near));return true}
 return false
}
function power(d,b,near){
 const {box:B,plane:P}=d,{w,h}=b
 if(w<3)return
 const avenue=w<75,n=avenue?8:w>230?21:w>170?19:max(2,round(w/11)),bw=w/n
 B(0,1.153,.16,w-.044,7.341,.347,0xa3896d)
 if(near)for(let j=0;j<12;j++)P(0,-1.564+j*.529,.354,w,.037,grit)
 if(near)patch(d,3,0,h*.577,.095,w,h*.846)
 for(let j=0;j<n;j++){
  let x=(j+.5-n/2)*bw,outer=j===0||j===n-1,wide=bw*.56,head=h*.61
  B(x-bw*.474,h*.487,.344,bw*.103,h*.894,.701,sand)
  if(avenue&&outer){
   B(x,2.121,.478,3.123,4.716,.375,iron)
   for(let f=0;f<3;f++)P(x,6.652+f*5.314,.343,2.39,2.742,iron)
   if(near)d.pic(19,x,2.194,.691,2.839,4.129)
   continue
  }
  let low=3.457
  B(x,(head+low)/2,.236,wide,head-low,.354,0x43392f)
  if(near){
   for(let t=0;t<3;t++)d.tile(4,x,low+(head-low)*(t+.5)/3,.426,wide-.246,(head-low)/3)
   for(let q of S){
     B(x+q*wide*.561,(head+low)/2,.594,.257,head-low,.424,cream)
     B(x+q*wide*.179,(head+low)/2,.486,.093,head-low,.156,iron)
   }
   for(let j=0;j<9;j++)B(x-bw*.474,3.461+j*1.571,.707,bw*.147,.768,.165,0xa28061)
   arch(d,x,head,.537,wide*1.155,wide*.587,.373,cream)
   arch(d,x,head,.488,wide*1.293,wide*.659,.167,bronze)
   for(let a=-5;a<=5;a++){
     let X=a*wide/11,T=wide*.5*Math.sqrt(1-(2*X/wide)**2)
     B(x+X,head+T/2,.235,wide*.091,T,.319,glass)
   }
   B(x,head+wide*.592,.695,.712,.895,.472,cream)
   P(x,head+.18,.719,wide,.121,bronze)
   B(x,head-.246,.536,wide+.551,.195,.283,stone)
  }else P(x,head+.711,.473,wide*.824,1.571,glass)
  for(let q of S)P(x+q*.841,h*.918,.432,.966,2.162,iron)
 }
 for(let y of [3.336,h*.824,h-.433])B(0,y,.639,w-.023,.311,1.361,cream)
 if(near){
   for(let y of [3.113,h*.804,h-.835])B(0,y,.555,w-.03,.176,.677,grit)
   if(avenue&&w>29){
    B(0,h+.374,.24,28.62,1.912,.825,bronze)
    d.text(9,0,h+.392,.671,26.953,1.94)
   }
 }
}
function stack(k,lod,lot){
 const y=lot.y,tip=147.83,x=-969,z=-2124
 const T=k.T
 for(let [low,high,bottom,top] of [[32.4,69,6.368,5.157],[69,108,5.156,4.204],[108,tip,4.204,3.384]]){
   k.add(new T.CylinderGeometry(top,bottom,high-low,lod===2?11:22),0xaba296,new T.Matrix4().makeTranslation(x,y+(low+high)/2,z))
   k.rod(x,y+high-.176,z,x,y+high+.667,z,top+.352,0x69625b,lod===2?12:24)
 }
 if(!lod)for(let j=0;j<21;j++){
   let h=38+j*3.62,r=6.231-(h-38)*.027
   k.rod(x,y+h,z,x,y+h+.048,z,r+.138,0x7c7065,18)
 }
}
// One original theatrical campaign on the inside of the upper windows.
// It shares its title with the smaller street poster in the Broadway sheet.
function cinemaPrint(k){
 if(k.shared.amcPrint)return k.shared.amcPrint
 const rand=k.rng(1998),T=k.T
 const map=k.tex(768,512,c=>{
    const sky=c.createRadialGradient(544,264,14,507,272,516)
    sky.addColorStop(0,'#eebab1');sky.addColorStop(.3,'#706a92')
    sky.addColorStop(.63,'#25335b');sky.addColorStop(1,'#0c1729')
    c.fillStyle=sky;c.fillRect(0,0,768,512)
    c.fillStyle='#efe2c9';c.beginPath();c.arc(569,222,59,0,PI*2);c.fill()
    for(let row=0;row<2;row++){
      const ink=row?'#090e19':'#333553'
      for(let x=-6;x<780;){
         const w=13+rand()*45,y=237+rand()*105+row*84
         c.fillStyle=ink;c.fillRect(x,y,w,512-y)
         if(rand()<.37)c.fillRect(x+w*.229,y-18,w*.634,24)
         if(rand()<.3)c.fillRect(x+w*.474,y-51,1.831,53)
         c.fillStyle=row?'#cf9960':'#939fc8'
         for(let j=0;j<12;j++)c.fillRect(x+rand()*(w-5),y+3+rand()*169,1+rand()*4,3)
         x+=w-.44
      }
    }
    c.save();c.textAlign='center';c.fillStyle='#e5dcd0'
    c.font='bold 47px Georgia';c.fillText('A F T E R    D A R K',365,123,671)
    c.font='19px Georgia';c.fillText('N  O  W      S  H  O  W  I  N  G',371,167)
    c.restore()
 },true)
 k.prepare?.queueTexture?.(map)
 const poster=new T.MeshBasicMaterial({map})
 poster.userData.noShadow=true
 return k.shared.amcPrint=poster
}
function amc(d,b,near){
 const {k,box:B,plane:P}=d,{w,h}=b
 const m=34.292,x=7.996,nickel=0xa9a299,steel=0x453c38,black=0x1f1e21
 B(0,h*.431,.273,w-.073,h*1.153,.598,0x77463a)
 if(near)patch(d,1,0,h*.605,.591,w,h*.782)
 B(0,2.592,.718,w-.081,6.761,.384,0x6b6460)
 B(x,5.561,3.101,m,1.188,5.164,nickel)
 B(x,5.034,3.111,m+.146,.241,5.184,steel)
 B(x,4.956,3.127,m-.318,.077,4.908,black)
 P(x,13.474,.718,39.75,12.59,0x353735)
 P(x,22.364,.757,39.75,2.741,0x445454)
 if(!near){
   for(let i=0;i<3;i++)B(x,5.341+i*.308,5.747,m,.081,.119,0xa5281e)
   return
 }
 const panes=broadwayGlass(k)
 const neon=k.shared.amcRed??=new k.T.MeshBasicMaterial({color:0xf5332c})
 neon.userData.noShadow=true
 // Thin red tubes inset into a ribbed nickel fascia, with lit returns.
 for(let j=0;j<6;j++){
   let y=5.176+j*.181
   B(x,y,5.731,m+.093,.052,.112,j%2?neon:0x625751)
   for(let s of S)B(x+s*(m*.5+.054),y,3.159,.047,.048,5.145,j%2?neon:steel)
 }
 for(let s of S){
   B(x+s*(m*.5+.068),5.693,3.121,.043,1.171,5.123,steel)
   B(x+s*(m*.5+.115),5.994,3.121,.066,.583,4.946,black)
   d.text(13,x+s*(m*.5+.171),6.028,3.127,4.735,.704,R*s)
   B(x+s*(m*.5+.05),5.678,5.701,.213,1.37,.217,nickel)
   B(x+s*(m*.5+.059),6.516,5.693,.108,.479,.113,chrome)
 }
 for(let i=-32;i<=32;i++)B(x+i*.514,4.879,5.392,.097,.055,.116,d.lamps)
 for(let j=0;j<5;j++)B(x+(j-2)*6.611,4.882,3.039,2.767,.058,.728,d.lamps)
 B(x,6.168,5.484,6.713,.112,.414,steel)
 for(let j=-2;j<=2;j++)B(x+j*1.251,6.707,5.361,.051,1.101,.056,steel)
 d.text(12,x,7.013,5.663,6.253,2.487)
 // Shallow terracotta relief around the billboard and clerestory.
 for(let s of S){
   const X=x+s*21.547
   B(X,13.984,.713,3.463,16.052,.215,0x834d38)
   for(let i=-5;i<=5;i++)P(X+i*.294,13.983,.866,.083,15.917,0x402920)
   for(let i=0;i<25;i++)P(X,6.214+i*.649,.898,3.449,.051,0xb57e63)
   B(x+s*19.873,13.522,.964,.202,12.431,.612,nickel)
 }
 for(const y of [6.668,20.381]){
    B(x,y,.742,40.108,1.293,.241,0x86503a)
    for(let i=-58;i<=58;i++)P(x+.337*i,y,.896,.133,1.241,0x573220)
    B(x,y+.688,.847,40.411,.143,.366,0x432d23)
 }
 for(let j=-2;j<=2;j++){
    const X=x+j*7.896
    P(X,22.413,.881,7.706,2.239,panes)
    B(X-3.949,22.438,.858,.271,2.739,.582,black)
    B(X,23.729,.928,7.897,.316,.571,0xa36a49)
 }
 // Continuous billboard behind the metal-framed curtain. The opposite
 // sidewalk and the taller residential blocks read through the same pane.
 P(x+10.31,13.539,.774,18.796,12.13,cinemaPrint(k))
 P(x,13.54,1.014,39.571,12.181,panes)
 for(let j=-10;j<=10;j++)B(x+j*1.977,13.54,1.034,.051,12.261,.096,nickel)
 for(let j=-2;j<=2;j++)B(x,13.54+j*3.047,1.043,39.618,.057,.099,nickel)
 // Brushed stainless joints carry the scale of the sidewalk between
 // the three entrance banks. Small lights meet the ticket windows.
 for(let i=-15;i<=15;i++)P(i*2.183,2.558,.918,.027,5.067,0x3c3432)
 for(let y of [.33,2.08,4.14,4.83])P(0,y,.923,w-.107,.027,0x423839)
 B(0,.156,.936,w-.136,.312,.099,0x504641)
 // Three banks of closed silver-framed doors, each with a lit soffit.
 for(let j=0;j<3;j++){
   const X=x+(j-1)*9.866
   B(X,3.743,1.642,6.493,.193,1.525,nickel)
   B(X,3.602,1.775,5.791,.063,1.129,d.lamps)
   B(X,1.788,.947,6.393,3.581,.042,0x35251e)
   for(let s of S){
     B(X+s*3.236,1.749,1.209,.171,3.524,.534,0xb6a99f)
     B(X+s*3.233,.339,1.237,.194,.716,.584,0x7d736d)
     P(X+s*1.58,2.591,.979,2.353,.322,0xbd6135)
     P(X+s*1.58,2.782,.987,1.972,.054,d.lamps)
     P(X+s*2.538,1.333,.984,.558,1.528,0x8a4938)
   }
   P(X,2.982,.977,5.964,.071,0xe4aa73)
   P(X,1.776,1.066,6.357,3.486,panes)
   B(X,2.667,1.131,6.393,.086,.091,nickel)
   B(X,.077,1.314,6.457,.131,.806,0x807775)
   for(let i=-3;i<=3;i++)B(X+i*1.057,1.794,1.119,.061,3.593,.139,nickel)
   for(let i=0;i<6;i++){
      const u=X+(i-2.5)*1.057,v=u+(i%2?-.388:.388)
      B(u,.157,1.128,1.008,.244,.12,0x756c67)
      B(v,1.349,1.263,.041,1.079,.065,ivory)
      for(let h of [.849,1.863])B(v,h,1.174,.034,.046,.151,nickel)
   }
 }
 for(let t=0;t<4;t++){
  const u=x-19.677-t*3.991
  B(u,2.677,.936,3.166,4.533,.197,chrome)
  d.tile(12+t,u,2.676,1.053,2.935,4.296)
  B(u,4.941,1.209,3.249,.077,.537,d.lamps)
 }
 for(let t=0;t<2;t++)d.text(14+t,-22.346,15.351-t*4.244,.694,11.631,2.991)
}
function casa(d,b,near){
 const {box:B,plane:P}=d,{w,h}=b
 B(0,h*.473,.315,w-.033,h*1.052,.713,cream)
 if(near)patch(d,3,0,h*.482,.685,w,h*1.034)
 for(let q of S)for(let j=0;j<2;j++){
   let x=q*(10.103+4.121*j)
   B(x,14.52,.739,.912,29.36,.448,stone)
   if(near)for(let p=0;p<34;p++)B(x,1.041+p*.836,.891,1.032,.649,.258,cream)
 }
 for(let y of [4.516,13.699,25.296,30.156])B(0,y,.833,w-.044,.279,.852,stone)
 for(let i=-3;i<=3;i++){
   let x=i*4.043
   for(let t=0;t<5;t++){
     let curved=abs(i)<3&&(t===1||t===2),y=[2.137,8.431,16.593,22.25,27.783][t],W=curved?2.052:1.494,H=[2.247,4.862,3.48,2.312,1.641][t]
     P(x,y,.751,W,H,iron)
     if(!near)continue
     d.tile(4,x,y,.779,W-.093,H-.139)
     B(x,y-H*.5-.037,.832,W+.327,.134,.431,cream)
     if(curved){
       let p=y+H/2
       arch(d,x,p,.924,W+.192,1.163,.229,stone)
       for(let j=-4;j<=4;j++){
         let U=j*W/9,T=Math.sqrt(1-(2*U/W)**2)*.973
         B(x+U,p+T/2,.759,W/9-.007,T,.116,iron)
       }
       for(let q of S)B(x+q*1.133,y,.842,.147,H,.314,stone)
     }
     if(t===1||(t===3&&i%3===0)){
       let low=y-H*.5
       B(x,low+.87,1.298,2.312,.089,.166,stone)
       for(let j=-5;j<=5;j++)B(x+j*.198,low+.436,1.299,.052,.898,.081,iron)
     }
   }
 }
 if(!near)return
 B(0,1.989,.85,2.896,4.17,.883,stone)
 d.pic(21,0,1.887,1.313,2.486,3.772)
 B(0,4.276,1.237,3.657,.467,.308,umber)
 d.text(6,0,4.279,1.408,3.341,.612)
 for(let q of S){
   let x=q*2.374
   B(x,2.832,1.236,.188,.664,.178,d.lamps)
   kTube(d,x,11.927,1.206,x+q*.836,15.227,2.457,.047,bronze)
   for(let t=0;t<3;t++)B(x+q*(.798+.173*t),14.482,2.456,.192,1.306,.046,q<0?[0x20835a,ivory,0xad3227][t]:0x2a5383,.321)
 }
 for(let i=-28;i<=28;i++)B(i*.504,29.847,.942,.249,.289,.328,cream)
}
const kTube=(d,...args)=>d.k.rod(...args)


function seminary(k,lod,list){
 const d=library(k,lod),[main,newer,north]=list,B=k.box,P=k.plane,near=!lod
 const grade=main.y
 for(let site of [main,north]){
  const H=site===main?22.585:30.835,y=grade
  envelope(k,d,site.p,y,H,grit,lod,(w,i)=>{
   if(lod===2||w<2.955)return
   const n=max(1,round(w/4.419)),bw=w/n
   B(0,H-.237,.231,w,.424,.591,stone)
   if(!near)return
   patch(d,0,0,H*.426,.074,w,H*1.148)
   const floors=site===main?5:8,dh=(H-.39)/floors
   for(let m=0;m<n;m++){
    let x=(m+.5-n*.5)*bw
    const hall=site===main&&i===18&&x< -4.741
    if(!hall){
     for(let t=0;t<floors;t++){
      let py=(t+.5)*dh
      d.tile(4+(m+t)%2,x,py,.125,bw*.642,dh*.552)
      for(let q of S)P(x+bw*.324*q,py,.144,.158,dh*.622,stone)
      B(x,py-dh*.296,.18,bw*.688,.173,.296,stone)
      if(t===floors-1)B(x,py+dh*.291,.146,bw*.704,.167,.251,sand)
     }
    }else{
     d.tile(5,x,7.846,.162,bw*.852,8.89)
     d.tile(5,x,16.741,.162,bw*.849,5.796)
     arch(d,x,19.682,.201,bw*.889,1.669,.183,stone,true,8)
     for(let t=-1;t<=1;t++){
      let u=x+t*bw*.262
      B(u,7.806,.232,.104,8.851,.216,stone)
      B(u,16.729,.232,.104,5.801,.216,stone)
      arch(d,u,18.894,.279,bw*.261,.712,.089,cream,true,6)
     }
     B(x-bw*.483,11.157,.211,.397,22.979,.674,stone)
     B(x-bw*.483,13.991,.492,.268,15.744,.466,stone)
     B(x-bw*.483,12.51,.64,.516,.433,.516,cream)
    }
   }
   for(let t of [2.893,13.032,H-.822])B(0,t,.279,w,.181,.488,stone)
   for(let t=0;t<floor(w/12);t++){
    let x=-w*.5+6.182+t*12
    B(x,H+.702,-1.213,1.392,2.11,1.331,grit)
    B(x,H+1.801,-1.213,1.522,.273,1.498,stone)
   }
  })
 }
 function tower(x,z,w,H,mainTower){
  B(x,grade+H*.5,z,w,H,w,grit)
  if(lod===2)return
  for(let p=0;p<4;p++)k.group(x,grade,z,p*R,()=>k.group(0,0,w*.5,0,()=>{
   if(near)patch(d,0,0,H*.494,.069,w,H*1.036)
   if(mainTower&&p===1){
    B(0,5.983,.533,6.703,13.833,1.079,stone)
    B(0,4.332,1.163,5.431,8.878,.21,iron)
    if(near){
     for(let q of S)d.tile(5,q*1.274,5.449,1.299,2.361,6.09)
     arch(d,0,8.536,1.312,5.934,2.917,.374,cream,true)
     for(let t=0;t<5;t++)B(0,2.18-t*.174,1.722+.301*t,6.348,1.341,.319,sand)
    }
   }
   const n=mainTower?2:3,ww=w*.695/n
   if(mainTower){
     for(let t=0;t<n;t++){
       let u=(t+.5-n*.5)*ww
       P(u,H*.754,.137,ww*.813,H*.341,glass)
       if(near){
        d.tile(5,u,H*.747,.17,ww*.801,H*.335)
        for(let a=-1;a<=1;a++)B(u+ww*.183*a,H*.749,.217,.129,H*.344,.292,stone)
        arch(d,u,H*.916,.269,ww*.851,2.343,.239,stone,true)
        for(let q of S)arch(d,u+ww*.191*q,H*.885,.303,ww*.395,1.851,.122,cream,true,6)
       }
     }
     if(near)for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)d.tile(5,i*2.416,14.127+j*4.182,.107,1.521,2.128)
   }else if(near&&p===1){
    B(0,4.537,.447,7.583,9.062,.927,stone)
    d.tile(7,0,4.878,.931,6.058,5.413)
    arch(d,0,7.512,1.074,6.324,2.269,.231,cream,true)
    d.text(0,0,8.197,1.141,5.082,.576)
    for(let j=0;j<3;j++){
     B(0,12.41+j*4.487,1.071,6.441,.354,1.64,stone)
     d.tile(4,0,14.616+j*4.487,1.894,6.111,3.916)
     for(let a=-2;a<=2;a++)B(1.107*a,14.616+j*4.487,1.936,.149,3.928,.188,stone)
    }
   }
   for(let q of S){
     let x=q*(w*.5-.059)
     B(x,H*.49,.244,.922,H*1.05,1.092,stone)
     if(near){
      B(x,H*.347,.674,.626,H*.684,.704,stone)
      for(let j=0;j<6;j++)B(x,H*(j+.5)/6,.719,1.143,.216,.889,cream)
      B(x,H+.619,.318,1.221,.422,1.336,cream)
     }
     cone(k,x,H+.943,.252,.586,mainTower?3.461:1.192,stone,6)
   }
   B(0,H-.266,.098,w,.341,.978,stone)
   if(near)for(let t=0;t<8;t++)B((t-3.5)*w/8,H+.329,.166,w*.064,.858,.674,stone)
  }))
 }
 tower(-947.166,-7137.655,12.351,44.672,true)
 tower(-947.039,-7198.227,12.064,28.637,false)
 const base=newer.y
 const centerX=-983.59,centerZ=-7228.92
 // CTBUH records 142 metres at the replacement for the former low-rise hall.
 for(let [bottom,top,w,dpt] of [[-2.38,25.96,32.65,37.77],[25.96,75.48,27.62,34.55],[75.48,119.58,25.91,33.72],[119.58,134.8,22.19,28.58],[134.8,142,15.312,23.268]]){
   const y=base+bottom,h=top-bottom
   B(centerX,y+h*.5,centerZ,w,h,dpt,0x82715f)
   if(lod===2)continue
   for(let j=0;j<4;j++){
    let wid=j%2?dpt:w,dep=j%2?w:dpt
    k.group(centerX,y,centerZ,j*R,()=>k.group(0,0,dep*.5,0,()=>{
     let n=max(3,round(wid/2.718)),bw=wid/n,f=max(2,round(h/3.394))
     d.masonry(0,h*.5,.029,wid,h,top>116?0xb39a79:0x887a67,n,f)
     for(let i=0;i<=n;i++){
      B((i/n-.5)*(wid-.38),h/2,.157,.293,h+.032,.387,top>115?stone:0x96836d)
      if(near&&top>116)B((i/n-.5)*(wid-.38),h-.595,.214,.312,3.004,.652,stone)
     }
     B(0,h-.292,.215,wid+.047,.298,.543,stone)
     if(near&&top<26&&j===3){
      B(0,5.024,.382,7.353,6.61,.826,iron)
      d.tile(10,0,5.392,.807,6.193,4.951)
      B(0,8.213,1.316,7.741,.563,2.541,bronze)
      d.text(18,0,8.238,2.601,5.098,.692)
     }
    }))
   }
 }
}

// Central Park West at 105th–106th. Five historic round wards and
// their chapel share one cadastral outline with a much taller apartment
// tower. Absolute levels, reference views and assumptions in
// research/wb-castle.md.
const castleCourtyard=(()=>{
 const k0=1081578,TAU=2*PI
 const buff=0xbd9379,shadow=0x8a6255,face=0xc9a087,rose=0x9a5644
 const cornice=0x835746,zinc=0x696764,slate=0x59636d,pier=0x8f4f3e
 const turret=[
  [25.734,3.932,6.548,53.78,-1.204,2.827],
  [25.568,-24.781,6.463,53.95,.324,4.354],
  [5.513,-24.764,6.411,53.97,1.91,6.618],
  [-.635,23.55,6.578,55.19,-1.164,3.368],
  [-21.081,23.642,6.441,55.25,-3.272,1.221]
 ]
 function makeAtlas(k){
   if(k.shared.wardWindows)return k.shared.wardWindows
   const {T}=k,r=k.rng(455)
   const map=k.tex(768,768,c=>{
     const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     for(let i=0;i<16;i++){
       c.save();c.translate(i%4*192,floor(i/4)*192)
       const h=i%4,tone=i<8?'#51443f':i<12?'#7a756e':'#adb2b4'
       box(0,0,192,192,'#282328')
       box(5,2,182,184,tone)
       const g=c.createLinearGradient(16,8,58,190)
       g.addColorStop(0,['#63819a','#8a979d','#465866','#7d949c'][h])
       g.addColorStop(.32,['#6c899a','#6e797e','#3a454b','#748285'][h])
       g.addColorStop(1,['#36434c','#565953','#24292d','#3b474b'][h])
       box(11,8,170,172,g)
       for(let j=0;j<10;j++){
         const x=r()*160,y=66+r()*84
         box(x+11,y,11,176-y,'rgba(7,14,26,'+(.11*r())+')')
       }
       for(let j=0;j<8;j++)box(12+r()*4+j*20,9,5+r()*8,171,'rgba(235,220,184,'+.072*r()+')')
       if(h===1||h===3){
         const y=i<7?61:34
         box(13,9,166,y,h===1?'#b6ac97':'#bbb5ac')
         for(let j=3;j<y;j+=4)box(13,9+j,166,.81,'#41434248')
       }
       box(11,67,170,5,tone);box(11,71,170,1,'#161a1c');box(11,66,170,1,'#ebe2c5')
       if(i<12){
         box(93,7,6,174,tone);box(98,7,1,172,'#171819')
         box(91,6,1,171,'#ded5bc')
       }
       box(12,179,168,3,'#131410')
       box(8,183,175,3,'#c9bfb1')
       c.restore()
     }
   })
   const win=new T.MeshStandardMaterial({map,roughness:.42,metalness:.035})
   win.name='455 CPW • glass and metal sash'
   // Only glass catches the reflected view. Paint, stone and the
   // horizontal meeting rail retain their sun-facing response.
   window.CityCasement?.(k,win,'castle-455',`
     vec2 casementUV=uvSash*4.;
     vec2 paneUV=fract(casementUV);
     cellSash=vec2(casementUV.x*(uvSash.y>.25?2.:1.),casementUV.y*2.);
     float outerEdge=min(min(paneUV.x,1.-paneUV.x),min(paneUV.y,1.-paneUV.y));
     clearSash=smoothstep(.036,.08,outerEdge)*smoothstep(.013,.035,abs(paneUV.y-.64));
     if(uvSash.y>.25)clearSash*=smoothstep(.012,.032,abs(paneUV.x-.5));
     batchSash=floor(casementUV.x)+4.*floor(casementUV.y);
   `)
   const plane=new T.PlaneGeometry(),uv=plane.attributes.uv,matrix=new T.Matrix4()
   return k.shared.wardWindows=(i,x,y,z,w,h,a=0)=>{
     const u=i%4*.25,v=1-floor(i/4)*.25
     uv.setXY(0,u+.004,v-.004);uv.setXY(1,u+.246,v-.004)
     uv.setXY(2,u+.004,v-.246);uv.setXY(3,u+.246,v-.246)
     k.add(plane,win,matrix.makeRotationY(a).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
 }
 function stoneMap(k,cover){
   const name=cover?'wbShingles':'wbBelleville'
   if(k.shared[name])return k.shared[name]
   const {T}=k,r=k.rng(cover?105:106)
   const map=k.tex(512,512,c=>{
     c.fillStyle=cover?'#35373d':'#695147'
     c.fillRect(0,0,512,512)
     const nx=cover?13:5,ny=cover?22:8,w=512/nx,h=512/ny
     for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
       const x=(i+j%2*.5)*w,y=j*h,a=r()*19
       c.fillStyle=cover?'rgb('+floor(82+a)+','+floor(90+a)+','+floor(98+a)+')':
         'rgb('+floor(151+a)+','+floor(113+a)+','+floor(93+a)+')'
       c.fillRect(x+.43,y+1,w-.91,h-1.38)
       c.fillStyle=cover?'#151a2380':'#492f2761'
       c.fillRect(x+.5,y+1,w-1,cover?1.8:2.4)
       c.fillStyle='#fae9dc57'
       c.fillRect(x+1,y+h-1.65,w-2,.98)
       if(!cover)for(let t=0;t<53;t++){
         c.fillStyle=t%2?'#ffefd71e':'#2b17122b'
         c.fillRect(x+r()*w,y+r()*h,3+r()*13,2+r()*4)
       }
     }
   })
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.repeat.set(cover?.29:.242,cover?.32:.269);map.anisotropy=4
   const m=new T.MeshStandardMaterial({map,roughness:cover?.485:.926,metalness:cover?.076:0})
   m.name=cover?'455 CPW • grey slate':'455 CPW • dressed sandstone'
   return k.shared[name]=m
 }
 function art(k,b,lod){
   const d={k,b,lod,near:!lod,far:lod===2,full:!lod&&!k.eco,
      B:k.box,P:k.plane,rod:k.rod,group:k.group,roofs:window.CityLandmarkRoofs?.(k,lod)}
   d.work=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
   d.work(function sheets(){
     if(!d.far){
       d.a=window.ManhattanRows.drawing(k,lod)
       if(!k.shared.wbRed){
         const m=k.shared.wbRed=k.shared.clinton.wall.clone()
         m.vertexColors=false
         m.color.set(0xb2503a)
         m.name='455 CPW • red brick'
       }
       d.red=k.shared.wbRed
       d.sash=makeAtlas(k)
     }else d.red=rose
   },function roofSlates(){d.slate=d.far?slate:stoneMap(k,true)},
     function stoneBase(){d.blocks=d.far?shadow:stoneMap(k,false)})
   return d
 }
 function colored(k,P,I,tint,U,N){
   if(!I.length)return
   const {T}=k,g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
   if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
   if(N)g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
   k.add(g,tint);g.dispose()
 }
 function lathe(d,y,r,Y,R,tint,count=32,start=0,end=TAU){
   // Each change of material has an uninterrupted circumference,
   // including the overhanging lips and the underside of the cornice.
   const P=[],I=[],U=[],N=[],s=(end-start)/count
   const m=hypot(Y-y,R-r)||1,u=(Y-y)/m,v=(r-R)/m
   for(let j=0;j<=count;j++){
      const a=start+j*s,x=sin(a),z=cos(a),i=j*2
      P.push(x*r,y,z*r,x*R,Y,z*R)
      const brick=tint===d.red,run=j*s*max(r,R)/(brick?2.74:1)
      U.push(run,0,run,brick?m/2.64:m)
      N.push(x*u,v,z*u,x*u,v,z*u)
      if(j<count)I.push(i,i+2,i+3,i,i+3,i+1)
   }
   colored(d.k,P,I,tint,U,N)
 }
 function cap(d,p,y){
   if(!d.roofs?.plate(p,y,k0,{plant:false}))
     window.WestSideArchitecture.roof(d.k,p,0x716f68,y,[])
 }
 function walls(d,x,z,a,w,y,Y,tint,fn){
   if(!(w>.001&&Y>y))return
   d.group(x,0,z,a,()=>{
     if(!d.far&&!tint?.isMaterial)d.a.masonry(0,(Y+y)*.5,0,w,Y-y,tint)
     else d.P(0,(Y+y)*.5,0,w,Y-y,tint)
     if(!d.far)fn?.(w)
   })
 }
 function prisms(d,p,y,Y,tint,draw=undefined,cover=true){
   if(cover)cap(d,p,Y)
   for(let j=0;j<p.length;j++){
     const [x,z]=p[j],[X,Z]=p[(j+1)%p.length]
     const w=hypot(X-x,Z-z),a=-atan2(Z-z,X-x)
     walls(d,(x+X)/2,(z+Z)/2,a,w,y,Y,tint,W=>draw?.(W,j))
   }
 }
 const rect=(x,z,w,h)=>[[x-w/2,z+h/2],[x+w/2,z+h/2],[x+w/2,z-h/2],[x-w/2,z-h/2]]
 function trim(d,x,y,z,w,h,D,c){
   if(d.near)d.a.casing(x,y,z,w,h,D,c)
   else d.P(x,y,z+D*.47,w,h,c)
 }

 // The 2000s residential tower occupies the northwestern corner of
 // the same survey BIN. Levels from the upper returns include the
 // shorter southern wing, glass rails, lift houses and rooftop plant.
 function highrise(d){
   const {k,B,P,group,rod,near,full}=d
   const brick=0xba624b,end=0xa6543d,edge=0xce7f63,spa=0x6c6158
   const core=[[-31.965,-7.44],[-14.143,-7.44],[-12.009,-9.313],[-12.009,-27.124],
     [-14.511,-29.914],[-15.521,-29.914],[-15.521,-30.846],[-29.829,-30.846],[-32.146,-28.521]]
   function curtain(w,i,y0,n,span,face,wide=false,offset=0){
     const bw=w/span,metal=0xaab3b4,metal2=0x676b6d
     const H=3.072*n,thin=wide&&span===1
     const glass=thin||i===3||i===1
     const tall=y0+H
     if(n<1||w<1.421)return
     if(glass){
       P(0,y0+H/2,.049,w-.082,H,0x8b99a2)
       for(let j=1;j<span;j++)P(j*bw-w/2,y0+H/2,.093,.08,H,metal)
       if(near)for(let s of S){
         B(s*(w*.5-.08),y0+H*.5,.111,.115,H,.288,metal)
         if(thin){
           // The glass rebates in the clipped corners are stacked
           // three across, with a narrower pane on either side.
           B(s*w*.214,y0+H*.5,.148,.062,H,.159,0xccd3d3)
         }
       }else if(thin)for(let s of S)P(s*w*.214,y0+H*.5,.182,.088,H,metal)
     }else if(wide&&span>4){
       for(let s of S){
         const x=s*(w/2-bw-.082)
         trim(d,x,y0+H*.5,.077,.473,H,.21,edge)
         trim(d,x-s*.322,y0+H*.5,.044,.112,H,.139,spa)
       }
     }
     for(let j=0;j<n;j++){
       const Y=y0+(j+.5)*3.072
       for(let t=0;t<span;t++){
         const X=(t+.5-span*.5)*bw
         const narrow=wide&&!glass&&(t===0||t===span-1)
         const W=glass?bw-.156:narrow?min(bw*.501,1.371):min(bw*.747,2.528)
         const h=glass?2.69:narrow?1.883:2.039
         const c=(t*29+j*41+i*17)%23
         const a=glass?12+(c%3):narrow?12+(c%4):8+(c%4)
         d.sash(a,X,Y,.122,W,h)
         if(!near)continue
         if(glass){
           P(X,Y-1.414,.137,bw-.073,.221,metal2)
           P(X,Y+.624,.145,bw-.173,.078,metal)
           continue
         }
         P(X,Y-h/2-.085,.156,W+.16,.134,c%4?0xc79a85:0xcdb4a1)
         if(full&&(c===7||j<4||j>n-4)){
           trim(d,X,Y+h/2+.108,.148,W+.192,.196,.156,0xc69376)
           if(!narrow)P(X,Y+.149,.149,W,.031,0xaaa4a0)
         }
       }
     }
     if(face)trim(d,0,tall-.071,.148,w,.188,.293,0xa8816a)
     if(near&&n>13&&wide){
       for(let t=1;t<span;t++){
         if(t===1||t===span-1)continue
         const X=(t-span*.5)*bw
         trim(d,X,y0+H/2,.057,.194,H,.18,0xa8533c)
         if(full)P(X-.074,y0+H/2,.152,.037,H,edge)
       }
     }
   }
   d.work(function northWing(){
     // Five broad bay groups look toward the park. The diagonals
     // receive a continuous pale metal and glass strip.
     prisms(d,core,23.412,95.691,brick,(w,i)=>{
        if(i===0)curtain(w,i,34.046,20,6,true)
        else if(i===1||i===3||i===7)curtain(w,i,25.84,22,1,true,true)
        else if(i===2)curtain(w,i,25.84,22,6,true,true)
        else if(i===6||i===8)curtain(w,i,25.84,22,i===8?7:5,true,true)
        if(w>5.641)for(const y of [28.91,37.877,85.758]){
          trim(d,0,y,.108,w,.141,.221,0xc28669)
          if(near)P(0,y-.141,.085,w,.089,shadow)
        }
     })
   })
   d.work(function crowningBays(){
     const upper=[[-30.102,-8.375],[-14.277,-8.375],[-12.874,-9.732],[-12.874,-25.521],
       [-15.113,-28.193],[-29.294,-28.193],[-31.376,-26.239],[-31.376,-9.747]]
     prisms(d,upper,95.61,101.461,end,(w,i)=>{
       if(i%2===0||i===5||i===3)curtain(w,i,95.651,2,max(1,round(w/2.934)),false,true)
     })
     const roof=[[-28.531,-8.707],[-15.784,-8.707],[-13.371,-11.115],[-13.371,-24.829],
       [-15.477,-26.826],[-28.628,-26.826],[-30.758,-24.536],[-30.758,-10.691]]
     prisms(d,roof,101.38,105.469,brick,(w,i)=>{
       if(i%2===0)curtain(w,i,101.572,1,max(1,round(w/3.067)),true)
       if(near){
         B(0,105.318,.107,w+.043,.16,.433,0x716c61)
         B(0,104.941,.133,w+.064,.331,.357,0x996550)
       }
     })
     const tank=rect(-22.021,-18.077,14.333,15.342)
     prisms(d,tank,105.31,108.962,0x96745d,(w,i)=>{
       const l=max(2,round(w/2.162))
       for(let t=0;t<l;t++){
         const X=((t+.5)/l-.5)*w
         P(X,107.063,.09,w/l*.667,1.334,0x4c4a42)
         if(near)for(let j=-3;j<=3;j++)P(X,107.06+j*.17,.142,w/l*.669,.053,0x918575)
       }
     })
     prisms(d,rect(-22.83,-17.344,9.604,12.424),108.74,110.698,0x857668)
     B(-26.211,111.139,-18.378,1.605,1.954,1.938,0x6d665c)
     if(d.far)return
     for(const s of S){
       B(-22.843+5.203*s,110.857,-17.34,.166,.376,12.437,zinc)
       B(-22.84,108.956,-17.97+s*7.731,14.681,.231,.188,zinc)
       for(let i=0;i<4;i++){
         const x=-15.97-i*3.88,z=s*6.681-17.473
         B(x,109.212,z,2.217,.441,1.416,0x6c6b63)
         B(x,109.461,z,2.14,.063,1.371,0x493f36)
       }
     }
   })
   d.work(function southWing(){
     const plant=rect(-21.982,.324,19.886,15.587)
     prisms(d,plant,23.284,82.752,brick,(w,i)=>{
       if(i===2)return
       curtain(w,i===1?2:i===3?8:0,27.102,18,i===0?7:5,true,true)
       if(i===1)return
       for(const y of [34.084,47.733,78.784])trim(d,0,y,.101,w,.184,.24,0xbf7a60)
     })
     const south=[[-30.827,6.563],[-15.601,6.563],[-12.486,3.671],
       [-12.486,-7.477],[-30.827,-7.477]]
     prisms(d,south,82.656,92.431,end,(w,i)=>{
       if(i!==3)curtain(w,i===1?1:2,82.724,3,max(1,round(w/3.052)),true,true)
     })
     prisms(d,rect(-23.774,-.944,14.631,13.047),92.331,98.842,0x9a543f,(w,i)=>{
       if(i!==2)curtain(w,0,92.642,2,max(2,round(w/2.858)),true)
     })
     prisms(d,rect(-26.348,-.92,6.675,11.148),98.722,101.915,0x956f5e)
     B(-20.498,99.362,-3.207,3.363,1.274,4.052,0x7d6b5d)
     if(d.far)return
     for(let j=0;j<4;j++){
       const z=-4.62+j*2.379
       B(-26.26,102.132,z,4.671,.578,1.916,0x847c6d)
       for(let s of S){
         const x=-26.26+s*1.093
         rod(x,102.404,z,x,102.566,z,.788,0x4b4943,8)
       }
     }
   })
 }

 function fascia(d,x,Y,z,w,h,tint=0xaf866e){
   const {B,P,near,full}=d
   P(x,Y,z-.037,w+.182,h+.19,0x5b4740)
   if(!near)return
   trim(d,x,Y+.5*h+.114,z+.008,w+.25,.212,.179,tint)
   trim(d,x,Y-.5*h-.067,z+.064,w+.362,.117,.265,tint)
   for(const s of S){
     trim(d,x+s*(w*.5+.06),Y,z,.119,h+.093,.151,tint)
     if(full)P(x+s*(w*.5+.097),Y,z+.081,.021,h+.083,0x825840)
   }
 }
 function dormer(d,Y,r,scale,small=false){
   const {k,B,P,near}=d
   const w=scale*2.268,H=scale*2.079,z=r+.132
   B(0,Y+.473*H,z-.743,w,.949*H,1.821,0x754938)
   const P0=[-w/2,Y+H,z+.173,w/2,Y+H,z+.173,0,Y+H+.822*scale,z+.173]
   colored(k,P0,[0,1,2],cornice)
   for(let t of S){
     const m=t*w*.244
     B(m,Y+H+.426*scale,z-.923,1.447*scale,.117*scale,2.457,slate,0,0,-t*.653)
     B(m,Y+H+.384*scale,z+.258,1.342*scale,.134*scale,.143,face,0,0,-t*.653)
     B(t*w*.426,Y+H*.521,z+.226,.176*scale,H*.97,.178,buff)
     if(near){
       B(t*w*.419,Y+H*.944,z+.292,.267*scale,.211*scale,.312,shadow)
       if(!small)B(t*w*.421,Y+H+.157*scale,z+.266,.15,.535,.203,face)
     }
     const x=t*w*.185
     d.sash(12+Number(t>0),x,Y+H*.382,z+.211,.316*w,.704*H)
     if(near){
       arch(d.a,x,Y+H*.742,z+.275,w*.354,.33*scale,.068,0xae866b,false,7)
       P(x,Y+H*.756,z+.228,.226*w,.19*H,0x3f4444)
     }
   }
   trim(d,0,Y+.022,z+.227,w+.233,.148,.217,shadow)
   if(near){
     arch(d.a,0,Y+H*.792,z+.283,w*.816,.79*scale,.096,buff,false,11)
     B(0,Y+.459*H,z+.314,.109*scale,H*.866,.143,face)
     B(0,Y+H+.896*scale,z+.215,.149*scale,.319,.231,0xb19a82)
   }
 }
 function ward(d,j){
   const [x,z,r,top,start,end]=turret[j],south=j>2
   const {k,near,far,B,P,rod,group}=d,N=far?16:near?48:32
   const base=south?26.07:23.489,plinth=south?31.577:32.479
   const second=south?36.034:36.191,corn=south?40.181:40.577,eaves=south?43.781:42.529
   const ring=(a,u,b,v,c)=>lathe(d,a,r+u,b,r+v,c,N)
   const band=(y,h,lip,c)=>{
     if(far)return
     ring(y-h*.5,-.011,y-h*.492,lip,c)
     ring(y-h*.492,lip,y+h*.492,lip,c)
     ring(y+h*.492,lip,y+h*.5,-.011,c)
   }
   group(x,0,z,0,()=>{
     const red=far?rose:d.red
     ring(base,.034,plinth,.034,d.blocks)
     ring(plinth,0,corn,0,red)
     ring(corn,.012,eaves,.012,d.blocks)
     if(!far){
       band(plinth,.244,.208,0x775043)
       band(second,.214,.157,0x995b45)
       band(corn,.282,.314,0x7e5340)
       band(eaves-.038,.116,.228,0x765d4d)
       if(!south)band(28.175,.178,.188,0x855e49)
       if(near){
         band(plinth+.179,.111,.156,face)
         band(second+.138,.071,.201,buff)
         band(corn+.163,.106,.334,buff)
         band(corn-.289,.082,.203,0x7e4f3e)
       }
     }
     // Shallow exterior drip, then a straight slate cone, capped by
     // a zinc finial. Individual ribs begin above the dentil course.
     ring(eaves-.026,.018,eaves+.001,.322,zinc)
     lathe(d,eaves,r+.322,top,.071,d.slate,N)
     rod(0,top-.104,0,0,top+1.114,0,.053,0x8e8a7d,far?4:7)
     if(far)return
     if(near){
       rod(0,top+.089,0,0,top+.298,0,.123,zinc,7)
       k.sphere(0,top+.864,0,.074,.107,.074,buff)
       for(let i=0;i<24;i++){
         const a=i*TAU/24,s=sin(a),c=cos(a)
         rod((r+.328)*s,eaves+.023,(r+.328)*c,.057*s,top,.057*c,.014,0x69747c,4)
       }
     }
     const window=(a,i)=>{
       if(a<start-.011||a>end+.011)return
       group(0,0,0,a,()=>{
         for(let f=0;f<3;f++){
           const lower=f===0,y=lower?(south?29.31:30.079):
             f===1?(south?33.852:34.417):(south?38.072:38.409)
           const h=lower?2.432:south?2.779:2.907,w=lower?1.878:1.961
           if(lower&&!south&&j===0&&a<-.723)continue
           d.sash((j*3+f*5+i+13)%8,0,y,r+.119,w,h)
           P(0,y+h*.136,r+.151,w+.05,.056,0x594338)
           B(0,y,r+.075,.106,h+.096,.205,0x65503e)
           if(near){
              fascia(d,0,y,r+.113,w,h)
              if(lower&&!south){
                B(0,26.979,r+.073,1.711,1.442,.219,0x654839)
                P(0,26.994,r+.195,1.376,1.151,0x333839)
                for(let q=-4;q<=4;q++)P(q*.137,26.991,r+.221,.026,1.133,0x1d2220)
              }
           }
         }
         if(!south&&a>start+.084&&a<end-.083)dormer(d,eaves-1.789,r+.046,.914)
       })
     }
     // The circular blind panels alternate with tall two-light
     // casements. The southern pair have the later pillared attic.
     for(let i=-4;i<10;i++){
       const a=(i+.015)*TAU/8
       window(a,i+4)
       const theta=a+PI/8
       if(j<2&&theta>start+.057&&theta<end-.051){
         group(0,0,0,theta,()=>{
           for(let Y of [30.081,34.421,38.411]){
             if(Y<31&&j===0&&theta<-.569)continue
             rod(0,Y,r-.083,0,Y,r+.113,.368,0xd1b396,near?12:8)
             rod(0,Y,r+.089,0,Y,r+.122,.234,0x583c34,near?12:8)
             if(near)rod(0,Y,r+.113,0,Y,r+.132,.183,0x372928,10)
           }
         })
       }
     }
     if(south){
       for(let i=-12;i<12;i++){
         const a=(i+.051)*TAU/22
         if(a<start-.061||a>end+.084)continue
         group(0,0,0,a,()=>{
           d.sash(i%2===0?12:14,0,41.967,r+.102,.891,1.725)
           if(!near)return
           B(.902,41.971,r+.025,.178,2.433,.325,shadow)
           B(.894,43.194,r+.052,.328,.176,.367,buff)
           B(.903,40.748,r+.057,.296,.198,.377,0x985e43)
         })
       }
       band(40.671,.154,.251,shadow);band(43.189,.189,.265,shadow)
     }else if(near){
       for(let i=-30;i<91;i++){
         const a=i*TAU/112
         if(a<start||a>end)continue
         B((r+.143)*sin(a),corn-.236,(r+.143)*cos(a),.162,.192,.217,buff,a)
       }
     }
   })
 }

 function roofPitch(d,x,z,w,h,y,X,Z,W,H,Y){
   const p=rect(x,z,w,h),q=rect(X,Z,W,H),P=[],I=[],U=[]
   for(let i=0;i<4;i++){
     const a=p[i],b=p[(i+1)%4],c=q[(i+1)%4],f=q[i]
     P.push(a[0],y,a[1],b[0],y,b[1],c[0],Y,c[1],f[0],Y,f[1])
     const j=i*4
     I.push(j,j+1,j+2,j,j+2,j+3)
     const s=hypot(b[0]-a[0],b[1]-a[1]),u=hypot(f[0]-c[0],f[1]-c[1]),t=hypot(f[0]-a[0],f[1]-a[1],y-Y)
     U.push(0,0,s,0,(s+u)/2,t,(s-u)/2,t)
   }
   colored(d.k,P,I,d.slate,U)
   cap(d,q,Y)
 }
 function machinery(d,X,Z,W,H,Y){
   const {B,rod}=d
   B(X,Y+.735,Z,W,1.521,H,0xada69a)
   B(X,Y+1.511,Z,W+.112,.187,H+.128,0x6c6c64)
   if(d.far)return
   for(let j=0;j<4;j++){
     const x=X-W*.25+W*.5*(j%2),z=Z-H*.25+H*.5*floor(j/2),r=min(W,H)*.174
     rod(x,Y+1.578,z,x,Y+1.645,z,r,0x44433a,9)
   }
 }
 function arcade(d){
   const {B,P,rod,near,full}=d
   const w=17.34,n=5,bw=w/n,c=0x8f6854
   // Two overlapping stories of masonry divide the park-side
   // loggia. Five open arches stand in front of recessed glazing.
   B(0,25.868,-2.31,w,3.593,4.719,d.blocks)
   B(0,27.721,-2.249,w+.225,.214,4.849,shadow)
   B(0,32.347,-2.271,w+.136,.368,4.736,d.blocks)
   B(0,32.612,-2.238,w+.285,.162,5.022,0x95674e)
   for(let i=0;i<n;i++){
     const x=(i+.5-n/2)*bw
     if(!near){
       P(x,29.998,.022,bw-.366,4.176,0x3a302a)
       continue
     }
     d.sash(4+(i%4),x,29.875,-4.444,1.761,3.192)
     const r=bw*.468,h=30.511
     const J=[],F=[],U=[]
     for(let j=0;j<12;j++){
       const p=j*PI/12,q=p+PI/12
       const X=x+r*cos(p),Y=h+r*sin(p),A=x+r*cos(q),B=h+r*sin(q)
       const m=F.length/3
       F.push(A,B,.081,X,Y,.081,X,32.221,.081,A,32.221,.081,
         X,Y,.081,A,B,.081,A,B,-.625,X,Y,-.625)
       J.push(m,m+1,m+2,m,m+2,m+3,m+4,m+5,m+6,m+4,m+6,m+7)
       U.push(A,B,X,Y,X,32.221,A,32.221,r*p,0,r*q,0,r*q,.704,r*p,.704)
     }
     colored(d.k,F,J,d.blocks,U)
     arch(d.a,x,h,.123,r*2+.133,r+.066,.154,0xaa8067,false,13)
     B(x,32.124,.16,.225,.343,.227,shadow)
     if(full){
       for(let j=0;j<6;j++){
         const u=x+((j+.5)/6-.5)*bw
         rod(u,32.693,.042,u,33.456,.042,.059,c,6)
         rod(u,32.871,.042,u,33.121,.042,.103,buff,6)
       }
       for(let i=0;i<2;i++){
         P(x+(i-.5)*.712,26.78,.069,.646,1.386,0x291f1c)
         for(let t=-1;t<=1;t++)P(x+(i-.5)*.712+t*.172,26.78,.103,.026,1.367,0x94664d)
       }
     }
   }
   for(let i=0;i<=n;i++){
     const x=(i-n*.5)*bw
     rod(x,27.788,-.142,x,30.593,-.142,.181,c,near?10:6)
     B(x,27.988,-.12,.565,.358,.573,buff)
     B(x,30.46,-.12,.632,.214,.688,0x835842)
     B(x,33.077,.028,.287,.928,.286,c)
     if(near){
       for(let y of [28.235,30.198,30.333])rod(x,y-.074,-.121,x,y+.074,-.121,.254,shadow,8)
       rod(x,31.694,.061,x,31.694,.161,.254,buff,9)
       rod(x,31.694,.151,x,31.694,.197,.181,shadow,9)
       B(x,30.666,-.13,.291,.297,.413,shadow)
       if(full)for(let j=0;j<5;j++){
         const a=(j-2)*.556
         B(x+.209*sin(a),30.252,-.114+.209*cos(a),.128,.192,.205,buff,a,.365)
       }
     }
   }
   B(0,33.494,.041,w+.366,.127,.416,buff)
   B(0,33.607,.051,w+.421,.079,.435,face)
 }
 function landing(d){
   const {B,P,rod,near}=d
   // A double stair rises toward the W 106th Street entrance.
   B(0,25.78,2.566,3.617,3.863,4.919,d.blocks)
   B(0,27.711,2.587,3.905,.121,5.183,buff)
   B(0,30.097,.162,3.954,4.774,.527,0x704a38)
   B(0,32.316,.482,4.604,.243,1.017,shadow)
   B(0,32.543,.552,4.819,.19,1.193,face)
   arch(d.a,0,30.524,.513,3.783,1.432,.274,buff,false,near?13:7)
   for(let t of S){
     d.sash(6,t*.705,29.219,.44,1.304,2.742)
     d.sash(6,t*2.774,30.087,.109,1.024,2.59)
     if(near)rod(t*1.845,27.697,.434,t*1.845,30.735,.434,.167,shadow,8)
     for(let j=0;j<14;j++){
       const x=t*(1.927+j*.316),y=27.622-j*.176
       B(x,y-1.408,3.951,.327,2.816,2.065,d.blocks)
       if(near){
         B(x,y-.029,3.978,.357,.106,2.166,0xb19074)
         rod(x,y,4.997,x,y+.947,4.997,.067,shadow,6)
         if(!(j%4))B(x,y+.474,4.997,.277,.985,.282,buff)
       }
     }
     rod(1.892*t,28.623,4.998,6.208*t,26.224,4.998,.111,buff,6)
   }
   B(0,28.141,5.014,3.724,.857,.324,shadow)
   B(0,28.656,5.014,4.108,.173,.407,face)
   for(let j=-5;j<=5;j++)B(j*.302,28.177,5.174,.183,.812,.168,buff)
 }
 function north(d){
   const {B,P,near,full,group,work}=d
   const p=rect(17.663,-10.617,19.53,32.442)
   work(function eastWing(){
     prisms(d,p,23.22,32.467,d.blocks,undefined,false)
     prisms(d,p,32.467,42.357,rose,(w,i)=>{
       const n=i%2?10:6,bw=w/n
       for(let j=0;j<n;j++){
         const x=(j+.5-n/2)*bw
         for(let t=0;t<2;t++){
           const y=34.39+t*4.053
           d.sash((i+t+j)%8,x,y,.097,1.819,2.952)
           if(near)fascia(d,x,y,.106,1.815,2.952)
         }
         if(i===3||i===0)d.sash((j+3)%8,x,30.07,.091,1.727,2.549)
         if(near&&i!==1)B(x,32.728,.064,1.657,.343,.166,0xb07d5e)
       }
       for(let y of [32.462,36.244,40.549])trim(d,0,y,.079,w,.222,.293,shadow)
       trim(d,0,42.163,.104,w+.145,.279,.51,0x704938)
       P(0,41.343,.055,w-.02,1.262,d.blocks)
     },false)
     roofPitch(d,17.661,-10.597,19.967,32.857,42.218,
       17.391,-10.584,13.681,25.519,47.438)
     machinery(d,16.783,-10.042,4.218,10.416,47.507)
     B(20.411,49.119,-10.452,2.826,3.416,14.038,0x8d8681)
     B(20.421,50.838,-10.455,3.016,.174,14.215,0x555950)
     if(d.far)return
     for(let i=0;i<3;i++){
       const z=-16.291+5.71*i
       B(14.482,48.404,z,.547,1.952,.642,0x959087)
       B(14.482,49.425,z,.671,.194,.726,0x46433b)
     }
     if(near)for(let i=0;i<19;i++)P(20.422,47.823+i*.147,-3.401,2.739,.044,0x4c4b45)
   })
   work(function parkArcade(){
     group(31.886,0,-10.583,R,()=>{
       if(d.far){B(0,29.136,-2.186,17.255,7.345,4.36,shadow);return}
       arcade(d)
     })
     if(d.far)return
     group(15.449,0,-26.843,PI,()=>landing(d))
     for(let i=0;i<4;i++){
       group(27.364,0,-4.789-3.826*i,R,()=>dormer(d,42.093,.113,.821,true))
     }
     group(15.594,0,-26.835,PI,()=>dormer(d,41.277,.037,1.126))
   })
 }

 // The chapel's pointed windows continue around its oval eastern apse.
 function light(d,x,y,z,w,h){
   const {B,P,near}=d
   const rise=w*.792
   d.sash(6,x,y+h/2,z+.081,w,h)
   const n=near?12:4
   for(let i=0;i<n;i++){
     const X=(i+.5-n*.5)/n,H=rise*(1-abs(X)*2)**.684
     P(x+X*w,y+h+.5*H,z+.071,w/n+.003,H,0x3c4548)
   }
   if(!near)return
   arch(d.a,x,y+h,z+.166,w+.135,rise+.137,.181,0xb99b88,true,12)
   B(x,y+h*.511,z+.137,.089,h*1.033,.117,0x967966)
   for(const t of S){
     B(x+t*(w/2+.066),y+h*.5,z+.123,.154,h+.227,.241,0x9f7966)
     arch(d.a,x+t*w*.243,y+h-.509,z+.147,w*.446,.702,.055,0xb29b88,true,7)
   }
   rodMedallion(d,x,y+h+.203,z+.169,.191)
   trim(d,x,y-.051,z+.186,w+.291,.096,.367,buff)
 }
 function rodMedallion(d,x,y,z,r){
   d.rod(x,y,z-.04,x,y,z+.03,r,buff,10)
   d.rod(x,y,z+.015,x,y,z+.06,r*.617,0x64564c,9)
 }
 function chapel(d){
   const {near,far,B,P,group,work}=d
   const x=12.02,z=9.548,r=3.741
   const wing=[[-2.392,z+r],[x,z+r],[x,z-r],[-2.392,z-r]]
   prisms(d,wing,24.431,30.484,d.blocks,undefined,false)
   prisms(d,wing,30.484,41.442,rose,(w,i)=>{
     if(i===1||i===3)return
     const n=5
     for(let j=0;j<n;j++){
       const u=(j+.5-n/2)*w/n
       if(j!==n-1||i>0)d.sash(6,u,28.643,.081,1.782,2.17)
       light(d,u,31.037,.067,1.515,5.937)
       if(near&&j!==n-1){
         B(u+w*.5/n,34.435,.237,.446,8.316,.581,pier)
         B(u+w*.5/n,38.635,.217,.512,.312,.636,shadow,0,.421)
       }
     }
     trim(d,0,30.416,.217,w,.227,.497,buff)
     trim(d,0,41.276,.129,w,.247,.302,shadow)
   },false)
   roofPitch(d,4.747,z,14.779,7.769,41.32,4.743,z,14.664,.141,45.962)
   group(x,0,z,0,()=>{
     const C=(y,R,Y,r,m)=>lathe(d,y,R,Y,r,m,near?24:12,0,PI)
     C(24.43,r+.054,30.455,r+.054,d.blocks)
     C(30.454,r,41.411,r,d.red)
     C(41.399,r+.139,45.958,.066,d.slate)
     if(far)return
     for(let j=0;j<4;j++)group(0,0,0,(j+.5)*PI/4,()=>{
       d.sash(5,0,28.604,r+.096,1.526,1.899)
       if(near)arch(d.a,0,29.554,r+.097,1.72,.456,.105,buff,false,8)
       light(d,0,31.043,r+.031,1.456,5.946)
     })
     for(let j=0;j<=4;j++)group(0,0,0,j*PI/4,()=>{
       B(0,34.411,r+.182,.448,8.209,.59,pier)
       if(near){
         B(0,38.564,r+.249,.514,.288,.683,shadow,0,.406)
         B(0,33.861,r+.182,.533,.175,.628,buff)
       }
     })
     C(30.364,r+.211,30.653,r+.211,shadow)
     C(41.169,r+.13,41.408,r+.13,shadow)
   })
 }
 function flats(d,w,i,rows,n){
   const bw=w/n
   for(let j=0;j<rows.length;j++)for(let t=0;t<n;t++){
     const x=(t+.5-n/2)*bw,W=min(2.124,bw*.629)
     d.sash((t+j+i)%8,x,rows[j],.086,W,2.642)
     if(d.near)fascia(d,x,rows[j],.091,W,2.642,0x99705e)
   }
 }
 function south(d){
   const {B,P,group,near,work}=d
   work(function westWing(){
     const p=rect(-10.548,14.243,14.218,22.528)
     prisms(d,p,24.436,31.533,d.blocks,undefined,false)
     prisms(d,p,31.533,43.757,rose,(w,i)=>{
       if(i===0)flats(d,w,i,[33.833,38.172],5)
       else flats(d,w,i,[29.367,33.918,38.11,41.891],max(2,round(w/3.187)))
       for(let y of [31.535,36.044,40.84,43.587])trim(d,0,y,.061,w,.178,.346,shadow)
     },false)
     roofPitch(d,-10.466,14.208,14.68,22.984,43.531,-10.525,14.151,10.29,17.373,48.835)
     // Cover the intersecting smaller arm below the western tower.
     prisms(d,rect(-19.519,20.876,5.445,7.156),24.119,41.549,rose)
     prisms(d,rect(-18.755,12.662,2.716,10.597),24.14,45.727,rose)
     prisms(d,rect(-2.963,13.881,1.629,7.197),24.17,41.912,rose)
     prisms(d,rect(10.764,5.768,5.971,1.653),24.17,41.313,rose)
     prisms(d,rect(-2.712,6.591,6.824,8.144),24.119,40.972,rose,(w,i)=>{
       if(i!==2)return
       flats(d,w,i,[29.297,33.855,38.13],2)
       for(let y of [31.461,36.074,40.729])trim(d,0,y,.089,w,.153,.244,shadow)
     })
     prisms(d,rect(-13.714,4.922,9.831,5.024),23.871,46.314,rose,(w,i)=>{if(i===1||i===2)flats(d,w,i,[29.497,34.016,38.24,42.918],i===2?3:2)})
     machinery(d,-12.078,10.326,3.873,8.635,48.832)
     machinery(d,-7.148,11.061,3.716,3.993,48.842)
     B(-12.784,50.397,15.017,2.082,3.664,2.927,0x927766)
     if(d.far)return
     group(-10.546,0,25.507,0,()=>{
       d.sash(6,0,28.833,.071,2.664,3.463)
       B(0,30.97,.707,4.491,.316,1.647,shadow)
       if(near)for(const s of S){
         B(s*1.41,28.861,.129,.31,3.612,.269,buff)
         d.sash(4,s*3.475,29.029,.091,1.811,2.241)
       }
       for(let i=-1;i<=1;i++)group(i*3.627,0,0,0,()=>dormer(d,43.564,.024,.863))
     })
   })
   work(function roseChapel(){chapel(d)})
 }

 const arcadeAxis=10.153,gateStart=13.427,gateEnd=30.701
 function place(k,b){
   const c=cos(b.ry),s=sin(b.ry)
   const grade=(x,z)=>k.height?.(b.x+x*c+z*s,b.z+z*c-x*s)||0
   const court=(x,z)=>grade(x,z)+.045
   // Exact historic buildings remain closed. The 105th Street drive,
   // covered walkway and adjacent north garden share the terrain below.
   this.terrace=court
   this.walk=(x,z)=>{
     if(x>=5.294&&x<=34.861&&z>=12.394&&z<=33.039)return court(x,z)
     if(x>=-11.667&&x<=7.729&&z>=-29.615&&z<=2.689)return court(x,z)
     return null
   }
   this.block=(x,z)=>{
     if(x< -33.21||x>34.431||z< -33.145||z>33.014)return false
     if(abs(x-32.585)<.271&&z<2.243&&z> -22.631)return true
     if(abs(x-32.197)<.271&&z>7.23&&z<10.656)return true
     if(x>27.046&&x<32.661&&z> -19.281&&z< -1.821)return true
     if(z< -26.742&&z> -32.311&&abs(x-15.45)<6.565)return true
     if(z<11.415&&z> -30.411&&x< -12.261&&x> -32.23)return true
     if(x> -28.127&&x< -14.023&&z>7.07&&z<17.984)return x> -20.194
     if(x< -4.821&&x> -15.861&&z>25.239&&z<27.637)return true
     if(x>=5.155&&z>=10.624&&z<=32.746){
       if(abs(x-32.218)<.311&&abs(z-21.831)>1.714&&z<=31.352)return true
       if(abs(z-31.257)<.288&&x<32.26&&abs(x-arcadeAxis)>1.371&&abs(x-17.786)>2.137)return true
       if(z<gateEnd+.271&&z>gateStart-.245){
         const u=abs(x-arcadeAxis)
         if(u<1.727&&u>1.078){
           const t=(z-gateStart)*10/(gateEnd-gateStart)
           if(abs(round(t)-t)<.229)return true
         }
         if(x>arcadeAxis-3.791&&x<arcadeAxis-1.159&&z>18.004&&z<28.191)return true
         if(u<1.194&&z<13.972)return true
       }
       if(hypot(x-21.63,z-21.853)<1.442)return true
       if(z<15.661&&x<8.37||z<15.347&&x>11.928&&x<16.981)return true
       if(z<12.81&&x>16.862&&x<32.315)return true
       if(x>29.416&&x<32.146&&z<17.663&&z>12.387)return true
       if(x>6.465&&x<8.119&&z>26.513&&z<30.981)return true
       if(x>12.663&&x<14.853&&z>29.735&&z<30.983)return true
       if(z>23.551&&z<31.174&&x>29.187&&x<32.416)return true
     }
     if(x> -11.66&&x<7.75&&z> -29.61&&z<2.683){
       if(x< -10.504||abs(z+26.753)<.343&&abs(x+4.435)>1.091)return true
       if(hypot(x+5.357,z+12.632)<.619||hypot(x-2.177,z+4.306)<.627||
          hypot(x-1.045,z+12.284)<.655)return true
       if(abs(x+8.923)<.468&&abs(z+21.423)<1.012||abs(x-4.837)<.478&&abs(z+15.561)<1.012)return true
       if((z> -24.72&&z< -6.713&&x< -9.718)||(z> -17.915&&z< -2.316&&x>5.492))return true
     }
     return false
   }
 }
 function yardSurface(d,x,X,z,Z,mat,dy=.0,pace=1.55){
   const P=[],I=[],U=[],n=ceil((X-x)/pace),m=ceil((Z-z)/pace)
   for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
     const u=x+(X-x)*j/n,v=z+(Z-z)*i/m,t=i*(n+1)+j
     P.push(u,d.grade(u,v)+dy,v);U.push(u,v)
     if(i<m&&j<n)I.push(t,t+n+1,t+1,t+1,t+n+1,t+n+2)
   }
   colored(d.k,P,I,mat,U)
 }
 function patio(d){
   const {k,B,P,rod,group,near,far,grade}=d
   const flags=k.shared.cityFlags||0x998f85
   if(far)return
   yardSurface(d,5.294,34.861,12.394,33.039,flags)
   const dark=0x25261e,post=0x313531,limb=0x484436
   // Matching paired piers and arched glazing. Public reference photos
   // look north along this path from West 105th Street.
   const x=arcadeAxis,z0=gateStart,z1=gateEnd,N=near?12:6
   const eave=29.489,L=1.411
   let glass=k.shared.castleGlass
   if(!glass){
     glass=k.shared.castleGlass=new k.T.MeshStandardMaterial({
        color:0xb8c6c8,metalness:.057,roughness:.34,transparent:true,opacity:.51,
        side:k.T.DoubleSide,depthWrite:false
     })
     glass.userData.noShadow=true;glass.forceSinglePass=true
   }
   const path=[]
   for(let i=0;i<=N;i++){
     const a=.233+2*(R-.233)*i/N
     path.push([x+L*cos(a),eave+1.239*(sin(a)-sin(.233))])
   }
   const A=[],I=[]
   for(let i=0;i<N;i++){
     const m=4*i
     A.push(...path[i],z0,...path[i],z1,...path[i+1],z1,...path[i+1],z0)
     I.push(m,m+1,m+2,m,m+2,m+3)
   }
   colored(k,A,I,glass)
   for(let i=0;i<=10;i++){
     const z=z0+(z1-z0)*i/10
     for(let m=0;m<N;m++){
       const [u,v]=path[m],[U,V]=path[m+1]
       B((u+U)/2,(v+V)/2,z,hypot(U-u,V-v)+.012,.057,.065,post,0,0,atan2(V-v,U-u))
     }
     for(let t of S){
       const X=x+t*1.342,y=grade(X,z)
       B(X,(y+eave)/2,z,.071,eave-y,.093,post)
       B(X,y+.104,z,.364,.278,.436,0x9e7a65)
       if(near){
         B(X,y+.242,z,.397,.067,.482,0xc2ab8d)
         B(X,eave-.108,z,.132,.308,.143,dark)
         rod(X,eave-.34,z,X-.248*t,eave+.421,z,.027,limb,6)
         if(i>0&&i<10){
           rod(X+t*.061,y+.187,z-.084,X+t*.061,eave+.015,z-.084,.031,post,6)
           for(let j=0;j<3;j++)B(X,eave-.317-j*.05,z,.109,.021,.261,limb)
         }
       }
     }
   }
   const axis=(z0+z1)/2
   for(let t of S)B(x+t*1.352,eave,axis,.096,.104,z1-z0+.133,dark)
   B(x,eave+.949,axis,.049,.045,z1-z0+.072,dark)
   B(x,eave,z1,2.853,.094,.122,dark)
   B(x,eave+.461,z1+.022,.041,.957,.048,dark)
   for(const t of S)rod(x+t*1.318,eave-.673,z1,x+t*.813,eave,z1,.036,dark,6)
   const glassEnd=[]
   for(let i=0;i<N;i++)glassEnd.push(x,eave,z1,...path[i],z1,...path[i+1],z1)
   colored(k,glassEnd,Array.from({length:3*N},(_,j)=>j),glass)
   B(x,28.279,z0-.093,3.214,3.395,.141,post)
   for(let t of S){
     d.sash(4,x+t*.583,28.249,z0+.007,1.105,2.379)
     B(x+t*.587,27.183,z0+.068,1.133,.289,.144,dark)
     if(near){
       rod(x+t*.167,27.844,z0+.119,x+t*.167,28.431,z0+.119,.031,bronze,6)
       for(const y of [27.924,28.351])rod(x+t*.167,y,z0+.002,x+t*.167,y,z0+.119,.026,bronze,6)
       B(x+t*1.214,28.481,z0+.065,.081,3.243,.182,dark)
       B(x+t*.612,29.512,z0+.059,1.133,.126,.154,dark)
       B(x+t*.582,27.065,z0+.151,1.148,.058,.123,bronze)
       B(x+t*.591,27.197,z0+.143,.943,.077,.054,0x776649)
       B(x+t*1.44,28.471,z0+.108,.193,.488,.186,bronze)
       P(x+t*1.44,28.47,z0+.211,.128,.338,0xf3efdb)
     }
   }
   group(x,29.345,z0+.062,0,()=>arch(d.a,0,0,0,2.548,.862,.132,dark,false,N))
   if(!near)return
   // Recessed black lettering on the small end light.
   if(!k.shared.castleType){
     const tex=k.tex(448,96,c=>{
       c.font='bold 67px Georgia';c.fillStyle='#251f19';c.textAlign='center'
       c.fillText('455   C P W',224,74,414)
     })
     const m=k.shared.castleType=new k.T.MeshBasicMaterial({map:tex,alphaTest:.364,side:k.T.DoubleSide})
     m.userData.noShadow=true
   }
   P(x,eave+.414,z1+.051,1.658,.309,k.shared.castleType)
   for(const z of [18.61,22.045,25.531]){
     group(x-1.602,grade(x-1.602,z),z,R,()=>{
       for(let i=0;i<5;i++)B(0,.442,-.202+i*.096,1.506,.043,.073,0x504332)
       for(let i=0;i<4;i++)B(0,.551+i*.093,-.201,.983+.544,.074,.036,0x594d38)
       for(let t of S){
         B(t*.556,.169,0,.068,.553,.296,post)
         B(t*.556,.572,-.229,.049,.597,.053,dark)
       }
     })
   }
 }
 function rail(d,x,z,X,Z){
   const {B,rod,near,grade}=d,l=hypot(X-x,Z-z),n=ceil(l/2.274),a=atan2(z-Z,X-x)
   const u=(X-x)/n,v=(Z-z)/n,m=near?12:3
   for(let i=0;i<=n;i++){
     const p=x+i*u,q=z+i*v,h=grade(p,q)
     B(p,h+.873,q,.099,1.823,.099,0x2b2820)
     if(near)B(p,h+1.776,q,.149,.122,.149,0x594e39)
     if(!i)continue
     const y=grade(p-u,q-v)
     B(p-u/2,(y+h)/2-.036,q-v/2,l/n+.011,.402,.235,shadow,a)
     for(let s of [.336,1.537])rod(p-u,y+s,q-v,p,h+s,q,.023,0x313431,4)
     for(let j=1;j<m;j++)B(p-u*j/m,h+(y-h)*j/m+.89,q-v*j/m,.022,1.513,.031,0x262521)
   }
 }
 function forecourt(d){
   const {near,far,grade,k,B,rod,group}=d
   if(far)return
   rail(d,6.021,31.266,8.628,31.266)
   rail(d,11.695,31.266,15.615,31.266)
   rail(d,19.951,31.266,32.197,31.266)
   rail(d,32.197,31.266,32.197,23.814)
   rail(d,32.197,19.91,32.197,7.414)
   rail(d,32.585,2.155,32.585,-22.486)
   const x=21.63,z=21.853,y=grade(x,z)
   // Low chain around the white centrepiece of the turning circle.
   group(x,y,z,0,()=>{
     rod(0,-.192,0,0,.101,0,1.374,0xc0b8ae,24)
     rod(0,.083,0,0,.145,0,.841,0xdbd4c6,20)
     rod(0,.116,0,0,.304,0,.291,0xd6c7ad,10)
     const bowl=new k.T.CylinderGeometry(.557,.157,.393,14)
     k.add(bowl,0xd7c8ae,new k.T.Matrix4().makeTranslation(0,.451,0));bowl.dispose()
     rod(0,.587,0,0,.675,0,.601,0xe2d7c3,15)
     rod(0,.656,0,0,.694,0,.49,0x413b31,14)
     for(let i=0;i<8;i++){
       const a=TAU*i/8,X=1.184*sin(a),Z=1.184*cos(a)
       B(X,.291,Z,.138,.576,.131,0xc9beae)
       if(!near)continue
       B(X,.607,Z,.175,.087,.164,0xe0d4c3)
       for(let j=0;j<5;j++){
         const u=a+j*PI/20,v=u+PI/20
         rod(1.184*sin(u),.614-.172*sin(PI*j/5),1.184*cos(u),
             1.184*sin(v),.614-.172*sin(PI*(j+1)/5),1.184*cos(v),.017,0x3a352c,4)
       }
     }
   })
 }


 // Unwrap each concentric course separately so the shared survey of
 // stone setts stays approximately life size all the way to the axis.
 function turningCircle(d){
   const {k,grade}=d,map=k.roadAssets?.street?.map||k.shared.citySettMap
   if(!d.near||!map)return
   const mat=k.shared.castleDrive??=new k.T.MeshStandardMaterial({
      map,bumpMap:map,bumpScale:.012,roughness:.79,color:0xfff9f2
   })
   const P=[],I=[],U=[],n=56
   for(let row=0;row<7;row++){
     const r=1.197+1.094*row,m=round((r+.547)*TAU/1.221)
     for(let j=0;j<=n;j++){
       const a=j*TAU/n,offset=P.length/3
       for(let b=0;b<=1;b++){
         const t=r+1.094*b,x=21.63+t*sin(a),z=21.853+t*cos(a)
         P.push(x,grade(x,z)+.033,z);U.push(j*m/n,b)
       }
       if(j<n)I.push(offset,offset+1,offset+2,offset+2,offset+1,offset+3)
     }
   }
   colored(k,P,I,mat,U)
 }

 function northTerrace(d){
   if(!d.near)return
   const {B,rod,grade,group,full}=d,bar=0x292b26
   for(const [x,z,a] of [[-8.923,-21.423,R],[4.837,-15.561,-R]]){
     group(x,grade(x,z),z,a,()=>{
       for(let s of S){
         rod(s*.637,.418,-.197,s*.685,-.071,-.256,.026,bar,5)
         rod(s*.637,.418,.217,s*.685,-.057,.258,.026,bar,5)
         rod(s*.637,.376,-.215,s*.637,.849,-.329,.032,bar,5)
         B(s*.643,.611,.047,.065,.056,.457,bar)
         B(s*.643,.501,.168,.047,.219,.047,bar)
       }
       for(let j=0;j<5;j++)B(0,.427,j*.095-.18,1.679,.029,.079,bar)
       for(let j=0;j<4;j++)B(0,.508+j*.104,-.224-j*.031,1.694,.034,.043,bar)
       for(let j=0;j<14;j++)B((j-6.5)*.102,.652,-.271,.027,.355,.034,bar,0,-.244)
     })
   }
   // Curved stair garden visible from the 106th Street gate.
   group(-13.613,grade(-10.651,-15.883),-15.883,0,()=>{
     const a=.487,b=PI-a,r=3.449,n=18
     lathe(d,-.437,r,.555,r,d.blocks,n,a,b)
     lathe(d,.545,r+.062,.642,r+.062,buff,n,a,b)
     lathe(d,.642,r+.062,.642,0,0xb79b83,n,a,b)
     for(let i=0;i<=n;i++){
       const u=a+(b-a)*i/n,x=r*sin(u),z=r*cos(u)
       if(i%3===0)B(x,.962,z,.152,.826,.167,buff,u)
       else{
         B(x,.961,z,.077,.678,.091,face,u)
         if(full)B(x,.973,z,.131,.151,.142,buff,u)
       }
       if(i){
         const t=u-(b-a)/n*.5
         B(sin(t)*r,1.311,cos(t)*r,r*(b-a)/n+.017,.118,.171,shadow,t)
       }
     }
   })
 }
 function gardens(d){
   const {B,grade,k,near}=d
   const m=window.CityLawnFinish?.(k,'455 garden',-1.969,-13.463,19.396,32.304,grade)||0x678149
   yardSurface(d,-11.667,7.729,-29.615,2.689,m)
   rail(d,-11.626,-26.753,-5.776,-26.753)
   rail(d,-3.094,-26.753,-.68,-26.753)
   const rows=[
    [-5.357,-12.632,12.34,5.247,.391,6,.254],
    [1.045,-12.284,11.803,5.466,.332,6,1.441],
    [2.177,-4.306,6.862,2.522,.136,16,1.777],
    [7.475,30.347,11.659,4.429,.257,6,3.369],
    [13.646,30.263,9.031,3.342,.226,6,.576],
    [29.957,29.926,10.609,4.284,.298,6,4.677],
    [30.856,16.841,7.27,3.119,.181,6,.539],
    [14.089,14.251,5.116,1.744,.114,16,4.53]
   ]
   k.world?.motion?.t?.planted(rows.map(([x,z,...data])=>[x,grade(x,z),z,...data]),
     {name:'455 courtyard trees',far:!near})
   // The planting beds flank the circular drive, foot gate and the
   // historic steps. Keep the low wall out of the passage to the loggia.
   const beds=[
      [6.227,8.242,13.684,15.623],[12.277,16.452,13.419,15.215],
      [17.174,29.634,11.547,12.72],[29.722,31.998,23.888,30.941],
      [29.484,31.769,12.412,17.494],[6.714,7.941,26.745,30.872],
      [12.784,14.724,29.841,30.893],
      [-10.983,-9.831,-24.628,-6.825],[5.621,7.492,-17.793,-2.487]
   ]
   const plants=near&&window.CityBotanical?.(k,{name:'455 courtyard',seed:455,fine:false})
   const rng=k.rng(106455)
   for(const [x,X,z,Z] of beds){
     yardSurface(d,x,X,z,Z,0x43392b,.113)
     const E=[],I=[]
     const points=[[x,Z],[X,Z],[X,z],[x,z],[x,Z]]
     for(let i=0;i<4;i++){
       const [u,v]=points[i],[U,V]=points[i+1],j=4*i
       const y=grade(u,v)+.113,Y=grade(U,V)+.113
       E.push(u,y-.459,v,U,Y-.459,V,U,Y,V,u,y,v)
       I.push(j,j+1,j+2,j,j+2,j+3)
     }
     colored(k,E,I,0x664c35)
     const w=X-x,h=Z-z,r=max(w,h),n=ceil(r/1.218)
     for(let j=0;j<n;j++){
       const a=(j+.5)/n,u=x+w*(w>h?a:.5),v=z+h*(w>h?.5:a),y=grade(u,v)
       if(!plants)continue
       plants.add(j%3?'laurel':'hydrangea',u,y+.093,v,
         min(w,h,1.43)*(.929+rng()*.435),.633+.454*rng(),j%2?0xdfd9cf:0xffffff)
     }
   }
   northTerrace(d)
   if(!plants)return
   for(const t of S){
     const x=arcadeAxis+1.755*t,z=30.124,y=grade(x,z)
     B(x,y+.236,z,.472,.616,.473,0x9c8b6d)
     B(x,y+.559,z,.603,.108,.572,0xb69c79)
     B(x,y+.61,z,.494,.046,.462,0x41352a)
     plants.add('annual',x,y+.617,z,.621,.383,0xfa8174)
   }
   plants.add('annual',21.63,grade(21.63,21.853)+.683,21.853,.978,.342,0xf1e1c2)
   plants.flush()
 }
 function build(k,b,lod,site){
   const d=art(k,b,lod)
   d.grade=site.terrace
   highrise(d)
   north(d)
   south(d)
   for(let j=0;j<5;j++)d.work(function wardTower(){ward(d,j)})
   if(!d.far)d.work(function paved(){patio(d);turningCircle(d)},
     function fence(){forecourt(d)},function planting(){gardens(d)})
   if(d.roofs)d.work(function roofMats(){d.roofs.finish(true)})
 }
 return {place,build}
})()

// The tax outline includes the pointed cantilever over Alice Tully's
// public seating. Split off that open-air triangle once for both the
// walkable ground and the glass and stone above it.
const southCut=12.97,broadwayCut=15.86
function schoolPorch(lot){
 const p=lot.p
 function at(i,j,len){
    const [x,z]=p[i],[X,Z]=p[j],f=len/hypot(X-x,Z-z)
    return [x+(X-x)*f,z+(Z-z)*f]
 }
 const start=at(1,0,southCut),end=at(2,3,broadwayCut)
 const [x,z]=start,[X,Z]=end,w=hypot(X-x,Z-z),c=(X-x)/w,s=(z-Z)/w
 const u=(x+X)*.5,v=(z+Z)*.5
 function local(a,b){
    return [(a-u)*c-(b-v)*s,(a-u)*s+(b-v)*c]
 }
 const points=[start,p[1],p[2],end]
 return {u,v,angle:atan2(s,c),w,local,points,quad:points.map(pt=>local(...pt))}
}
// The two sidewalks climb at different rates. Interpolate the surveyed
// change of grade to meet both edges within a few centimetres.
function porchDeck(x,z){
 const left=.905+.018*z-.009*max(0,z-6.65)
 const right=.953+.0058*z+.009*max(0,z-7.73)
 const f=max(0,min(1,(x+8.55-.628*z)/max(.7,17.1-1.159*z)))
 return left+(right-left)*f
}
// The two leaning cheeks meet above the poster case, narrowing
// the seating on every rise. Side boundaries follow the same taper.
function porchWing(y){return 3.221*(1-(y-.984)/4.271)}
function porchStep(u,v){
 if(abs(u)>3.221||v<4.227||v>=7.907)return porchDeck(u,v)
 return .981+(1+floor((v-4.227)/.46))*.207
}
function tullyWalk(p,b,k,lot){
 const [x,z]=lot.p[2],[X,Z]=lot.p[3],w=hypot(X-x,Z-z),s=(z-Z)/w,c=(X-x)/w
 let y
 const a=-491.73,h=-2689.76
 const coord=(u,v)=>[(u+a-(x+X)*.5)*c-(v+h-(z+Z)*.5)*s,(u+a-(x+X)*.5)*s+(v+h-(z+Z)*.5)*c]
 const U=(x+X)*.5-a,V=(z+Z)*.5-h
 y=k.height(b.x+U*cos(b.ry)+V*sin(b.ry),b.z+V*cos(b.ry)-U*sin(b.ry))+.119
 lot.floor=y
 const porch=lot.porch=schoolPorch(lot)
 p.ignoreBins=['1028834']
 p.walk=(u,v)=>{
   const [m,n]=coord(u,v)
   if(m>=-17.948&&m<17.937&&n<.225&&n> -14.04)return y
   if(m< -18&&G.contains(porch.points,u+a,v+h))return lot.y+porchStep(...porch.local(u+a,v+h))
   return null
 }
 p.block=(u,v)=>{
   const [m,n]=coord(u,v)
   if(abs(m)<18.244&&n<.155&&n> -14.431){
      if(n>-.237&&abs(m-3.27)>1.035&&abs(m+3.27)>1.035)return true
      if(abs(m)>17.511||n< -13.299)return true
      if(m>10.941&&n< -7.946)return true
      if(m< -10.637&&n< -8.216)return true
      if(n<(-9.368-.019*m*m)&&abs(m)<12.18)return true
      if(abs(m)>5.006&&abs(m)<11.436&&n< -4.272&&n> -5.785)return true
      if(abs(m)>14.706&&n< -1.488&&n> -3.015)return true
      if(n< -6.903&&abs(m)>11.715&&abs(m)<14.822)return true
      if(n< -.877&&n> -1.974&&(abs(abs(m)-10.258)<.471||abs(abs(m)-16.191)<.471))return true
      return false
   }
   if(m< -18&&G.contains(porch.points,u+a,v+h)){
     const [X,Z]=porch.local(u+a,v+h)
     if(Z<.18||Z<1.461&&abs(X)<1.327)return true
     if(Z>4.141&&Z<8.354&&abs(X)<3.361&&(Z>7.703||abs(X)>porchWing(porchStep(X,Z))-.165))return true
     return false
   }
   return G.contains(lot.p,u+a,v+h)
 }
}

// The quartet of lobby lightboxes and the forecourt bill share the same
// print. The strip below the posters supplies the café and box windows.
function hallPrint(c){
 const night='#15282e',bone='#ede6d5',gold='#d99a4e',rust='#a33226',jade='#1c6963'
 const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,m)=>{c.fillStyle=m;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
 const word=(s,x,y,h,w,m,weight=600,face='Arial')=>{
   c.fillStyle=m;c.font=weight+' '+h+'px '+face;c.textAlign='center'
   c.fillText(s,x,y,w)
 }
 const draw=(m,...p)=>{
   c.fillStyle=m;c.beginPath();c.moveTo(p[0],p[1])
   for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
   c.closePath();c.fill()
 }
 for(let i=0;i<4;i++){
   c.save();c.translate(i*256,0);c.beginPath();c.rect(0,0,256,422);c.clip()
   rect(0,0,256,422,[night,rust,'#d9b68a','#1b414b'][i])
   const title=['Chamber','Piano','Strings','Winds'][i]
   const color=i===2?night:bone
   word('LINCOLN CENTER',128,33,17,218,color,600)
   rect(18,47,220,1.3,color)
   if(i===0){
     dot(127,181,104,'#cb673f')
     for(let j=0;j<8;j++){
       c.strokeStyle=j%3===0?gold:night
       c.lineWidth=5+j*.43
       c.beginPath();c.arc(124,176,16+11.8*j,PI*.36+j*.31,PI*1.939+j*.31);c.stroke()
     }
     dot(130,173,9,bone)
   }else if(i===1){
     for(let t=0;t<13;t++){
       const x=t*16.63+22,y=154+58*sin(t*.41)
       draw(t%2?bone:'#d7c6b3',x-8,y-43,x+6,y-49,x+6,y+81,x-8,y+87)
       if(![0,3,7,10].includes(t))draw(night,x-16,y-35,x-7,y-32,x-7,y+22,x-16,y+23)
     }
   }else if(i===2){
     dot(127,177,105,'#742830')
     c.fillStyle=night;c.beginPath();c.moveTo(161,71)
     c.bezierCurveTo(28,132,180,169,70,202)
     c.bezierCurveTo(14,238,113,321,155,270)
     c.bezierCurveTo(222,202,101,198,161,71);c.fill()
     for(let j=0;j<6;j++)draw(j%3?bone:gold,143+5*j,62,145+5*j,62,103+5*j,277,99+5*j,277)
   }else{
     for(let i=0;i<7;i++){
       const y=82+i*27
       c.beginPath();c.moveTo(-3,y+6)
       c.bezierCurveTo(54,y+72,71,y-46,149,y)
       c.bezierCurveTo(201,y+27,219,y+30,272,y-21)
       c.lineWidth=i%2?6:11;c.strokeStyle=[jade,gold,bone][i%3];c.stroke()
     }
     dot(66,197,26,'#be5841');dot(191,151,17,gold)
   }
   word(title,128,338,57,223,color,500,'Georgia')
   word('ALICE TULLY HALL',128,385,18,206,color,700)
   rect(18,361,220,1.5,color);c.restore()
 }
 rect(0,422,1024,90,night)
 word('Prelude',156,483,56,294,bone,500,'Georgia')
 word('CAFÉ  +  BAR',156,504,13,163,gold)
 for(let i=0;i<2;i++){
   const x=323+i*179
   rect(x,426,175,83,'#292421')
   word(i?'PASTRIES':'COFFEE',x+87,446,17,149,gold)
   const arr=i?['Almond croissant','Lemon cake','Brioche']:['Espresso','Cappuccino','Tea']
   for(let j=0;j<arr.length;j++)word(arr[j],x+87,465+j*16,13,149,bone)
 }
 word('BOX OFFICE',851,476,41,303,bone,600)
 word('TICKETS   /   INFORMATION',851,497,14,228,gold)
}
function hallBill(k,x,y,z,w,h,id,ry=0,rx=0,rz=0){
 const T=k.T,g=k.shared.tullyInk??=new T.PlaneGeometry(),uv=g.attributes.uv
 const [a,b,l,j]=id<0?[0,0,1024,421]:id<4?[id*256,0,256,421]:
   [[0,422,314,90],[323,426,175,83],[502,426,175,83],[683,422,341,90]][id-4]
 const L=(a+2.1)/1024,U=(a+l-2.1)/1024,V=1-(b+2.1)/512,W=1-(b+j-2.1)/512
 uv.setXY(0,L,V);uv.setXY(1,U,V);uv.setXY(2,L,W);uv.setXY(3,U,W)
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
 k.add(g,k.shared.tullyBill,m.scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
}

// A very soft analytic reflection of the lobby's own window bands in
// honed stone. This follows the moving eye. It costs no secondary pass.
function foyerFinish(k,floor){
 const mat=new k.T.MeshStandardMaterial({map:floor,roughness:.379,metalness:.04})
 mat.name='Alice Tully Hall · honed terrazzo'
 mat.onBeforeCompile=s=>{
   const decl='varying vec2 hallUv;\n'
   s.vertexShader=decl+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     hallUv=uv;
   `)
   s.fragmentShader=decl+s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 rayH=normalize(vViewPosition)*mat3(viewMatrix);
     vec2 dirH=mat2(.545589,-.83805,.83805,.545589)*rayH.xz;
     vec2 hall=vec2(hallUv.x-18.163,.243-hallUv.y);
     float depthH=dirH.y>.0?-hall.y:hall.y+9.726+.019*hall.x*hall.x;
     float reachH=max(0.,depthH)/max(.073,abs(dirH.y));
     float riseH=reachH*rayH.y;
     float sideH=hall.x+dirH.x*reachH;
     float edgeH=(1.-smoothstep(11.95,15.68,riseH))*(1.-smoothstep(15.5,20.,abs(sideH)));
     vec2 periodH=abs(fract(vec2(sideH,riseH)*vec2(.30581,.29922)+vec2(0.,.5))-.5);
     vec2 jointH=smoothstep(vec2(.306),vec2(.50),periodH);
     float fieldH=(1.-jointH.x*.773)*(1.-jointH.y*.57);
     float lowH=1.-smoothstep(.07,.72,abs(riseH-.819));
     vec3 brassH=mix(vec3(.251,.109,.051),vec3(.65,.45,.26),lowH);
     vec3 windowH=mix(vec3(.106,.142,.16),vec3(.491,.592,.663),fieldH);
     vec3 glowH=mix(brassH,windowH,step(0.,dirH.y));
     float strengthH=.26*edgeH*pow(1.-.55*abs(rayH.y),2.)*smoothstep(.05,.28,abs(dirH.y));
     glowH*=min(1.21,.08+dot(outgoingLight,vec3(1.23,1.29,1.14)));
     outgoingLight=mix(outgoingLight,glowH,strengthH);
     #include <opaque_fragment>
   `)
 }
 mat.customProgramCacheKey=()=>'tully-polish'
 return mat
}

function foyerBench(k,d,q){
 const B=k.box,C=q*8.18,arc=0x995232,wood=0xac6847
 for(let j=-1;j<=1;j++){
   const x=C+j*2.253
   B(x,.036,-5.104,.237,.069,.682,iron)
   B(x,.207,-5.104,.084,.384,.583,0x303033)
   B(x,.382,-5.104,.136,.048,.769,chrome)
 }
 for(let i=0;i<6;i++)B(C,.444,-5.456+i*.136,5.866,.082,.125,i%3?arc:wood)
 for(let s of S){
   B(C+2.892*s,.434,-5.117,.067,.108,.817,0x5f3c28)
   for(let j=0;j<3;j++)B(C+s*1.534,.485,-5.417+j*.294,.013,.006,.011,bronze)
 }
 // A folded programme, a second handbill, a coffee cup and a canvas
 // tote. Keep these alongside the seats registered with CitySeating.
 const F=C+.18*q
 k.group(F,0,-5.043,q*.196,()=>{
   B(0,.497,0,.227,.019,.328,ivory)
   hallBill(k,0,.509,0,.217,.306,q<0?2:1,0,-R)
   if(q<0){
     B(-.162,.493,.037,.119,.013,.207,0xb1926d)
     hallBill(k,-.163,.503,.037,.112,.195,0,0,-R)
   }else{
     k.rod(.438,.486,-.042,.438,.603,-.042,.037,0xd1c4a9,10)
     k.rod(.438,.508,-.042,.438,.559,-.042,.04,0x8b6c54,10)
     k.rod(.438,.602,-.042,.438,.616,-.042,.043,iron,10)
   }
 })
 if(q<0)k.group(C-1.574,.49,-5.086,.173,()=>{
   B(0,.171,0,.429,.338,.202,0x8f7052)
   B(0,.334,0,.422,.024,.197,0x5c3e28)
   for(const a of S){
     for(const b of S)k.rod(.123*a,.304,.091*b,.092*a,.501,.061*b,.014,0x664631,6)
     k.rod(-.091,.502,.061*a,.091,.502,.061*a,.014,0x624430,6)
   }
   B(-.093,.249,.105,.114,.035,.011,bronze)
 })
}
function foyerPlant(k,d,q,t){
 const x=q*(10.258+t*5.933),z=-1.371
 const n=12,pot=0x674738,edge=0x917263
 k.rod(x,.042,z,x,.796,z,.292,pot,16)
 k.rod(x,.731,z,x,.81,z,.312,edge,16)
 k.rod(x,.805,z,x,.823,z,.278,0x2c2820,16)
 k.rod(x,.005,z,x,.128,z,.236,iron,n)
 // Long waxy leaves arch from the pot, with distinct pale central folds.
 const T=k.T,v=[],f=[],rgb=[],L=new T.Color(),C=new T.Color()
 for(let j=0;j<24;j++){
   const a=j*2.4+t+.74*q,u=cos(a),w=sin(a),H=.73+.056*(j%7),A=.116+.031*(j%12)
   L.setHex([0x416148,0x476637,0x738448,0x395439][j%4])
   for(let i=0;i<6;i++){
     const b=i*.2,r=.034+A*b*b,h=.824+H*b-.58*b*b*(j%3===0?.9:.382)
     const e=.083*sin(.02+PI*b*.987)
     for(let s of [-1,0,1]){
        const l=v.length/3
        v.push(x+u*r-w*e*s,h+(s?0:e*.35),z+w*r+u*e*s)
        C.copy(L).multiplyScalar((s<0?.73:s?1.05:1.34)*(.72+b*.53))
        rgb.push(C.r,C.g,C.b)
        if(i&&s>=0)f.push(l-4,l-1,l,l,l-3,l-4)
     }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(f)
 g.computeVertexNormals()
 k.add(g,k.shared.tullyPlant??=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.56}))
}
function foyerGuest(k,x,z,angle,seat=0,pair=false){
 const frame=k.frame?.().elements,target=k.parent?.userData
 if(!frame||!target)return
 ;(target.diners??=[]).push([frame[12]+x*frame[0]+z*frame[8],frame[14]+x*frame[2]+z*frame[10],
   angle+atan2(frame[8],frame[10]),frame[13],seat,false,.069,pair,seat?null:'view'])
}

function tullyService(k,d,q){
 const B=k.box,P=k.plane,rod=k.rod,coffee=q>0,pane=broadwayGlass(k)
 const walnut=0x653522,black=0x262522,satin=0xc2b7a7,bronze=0x9c7542,charcoal=0x313033
 const cool=0x675947,marble=0xdfd4bf
 const x=13.947*q
 k.group(x,0,-8.203,0,()=>{
   // The north bar and south ticket office occupy the old service depths.
   // Keep the counter ends out of the accessible route between the seats.
   B(0,2.44,-3.968,7.35,5.083,3.749,coffee?charcoal:walnut)
   B(0,.512,-.491,6.286,1.047,.927,coffee?0x97744e:walnut)
   B(0,.112,-.04,6.303,.193,.145,black)
   B(0,1.089,-.37,6.382,.115,1.147,marble)
   B(0,1.024,.184,6.311,.026,.034,bronze)
   B(0,.984,.096,6.282,.022,.051,d.lamps)
   for(let i=-20;i<=20;i++)B(i*.154,.584,.003,.102,.755,.109,i%3?walnut:0x73462d)
   for(let a of S){
      B(a*3.32,2.269,-1.315,.302,4.651,2.241,cool)
      B(a*3.28,2.044,-.168,.171,4.106,.115,walnut)
      B(a*3.236,2.113,-.108,.022,4.149,.018,bronze)
   }
   B(0,4.112,-1.097,7.121,.867,3.181,walnut)
   B(0,4.111,.501,7.126,.719,.017,black)
   B(0,4.473,.502,7.135,.065,.039,bronze)
   B(0,3.701,.482,7.127,.072,.069,bronze)
   B(0,3.662,.167,6.604,.026,.049,d.lamps)
   hallBill(k,0,4.087,.519,coffee?2.019:2.311,.586,coffee?4:7)
   for(let a of S)for(let i=0;i<4;i++)B(a*(1.557+i*.41),4.092,.528,.104,.019,.027,bronze)
   B(0,1.031,-1.89,6.285,2.057,.366,walnut)
   B(0,2.079,-1.712,6.417,.059,.716,marble)
   if(coffee){
     for(let j=0;j<3;j++){
       // Back-bar shelves and small glass carafes in the end bays.
       const y=1.593+j*.539
       for(let s of S){
         B(s*2.553,y,-1.752,1.184,.06,.683,black)
         B(s*2.55,y-.036,-1.457,1.18,.022,.046,d.lamps)
         for(let i=0;i<4;i++){
            const X=s*(2.217+i*.232),Y=y+.218+(i*j%3)*.034
            if(y<2)continue
            rod(X,y+.031,-1.621,X,Y,-1.621,.051,i%2?0x476855:bronze,6)
            rod(X,Y,-1.621,X,Y+.096,-1.621,.029,black,6)
         }
       }
     }
     B(0,2.69,-1.985,3.397,.974,.164,bronze)
     for(let a of S)hallBill(k,a*.834,2.689,-1.896,1.626,.886,a<0?5:6)
     for(let j=-2;j<=2;j++){
       const X=j*1.171,Y=2.735+(j%2)*.227
       rod(X,Y,-.46,X,3.722,-.46,.011,black,5)
       rod(X,Y-.161,-.46,X,Y,-.46,.079,bronze,9)
       rod(X,Y-.184,-.46,X,Y-.155,-.46,.103,black,10)
       k.sphere(X,Y-.218,-.46,.092,.089,.092,d.lamps)
     }
     // Commercial espresso machine with a cup rail and double portafilter.
     B(-1.809,1.334,-.493,1.129,.372,.548,charcoal)
     B(-1.807,1.568,-.479,1.174,.154,.646,satin)
     B(-1.809,1.225,-.231,1.178,.059,.437,black)
     for(let j=0;j<2;j++){
       const X=-2.09+j*.501
       B(X,1.512,-.17,.269,.114,.093,black)
       rod(X,1.471,-.142,X+.161,1.439,-.063,.021,charcoal,6)
       rod(X,1.261,-.124,X,1.368,-.124,.061,cream,9)
       for(let i=0;i<3;i++)rod(X-.133+i*.147,1.655,-.424,X-.133+i*.147,1.741,-.424,.057,marble,8)
     }
     // Two shelves behind one polished display face.
     B(1.611,1.178,-.336,1.881,.101,.652,bronze)
     B(1.613,1.744,-.336,1.896,.048,.677,charcoal)
     B(1.611,1.711,-.078,1.817,.017,.034,d.lamps)
     P(1.612,1.463,.017,1.841,.485,pane)
     for(let a of S)B(1.612+a*.932,1.467,-.341,.031,.511,.64,satin)
     for(let h of [1.243,1.471]){
        B(1.609,h,-.299,1.804,.026,.528,marble)
        for(let i=0;i<7;i++)k.sphere(.888+.241*i,h+.069,-.238,.096,.057,.127,(i+Math.round(h*10))%3?0xb46a2f:0xd4a55d)
     }
     B(-.29,1.347,-.379,.104,.381,.101,black)
     B(-.29,1.476,-.32,.377,.262,.054,charcoal,0,-.17)
     P(-.29,1.482,-.287,.342,.23,0x545b61,0,-.17)
   }else{
     for(let j=-1;j<=1;j++){
       const X=j*2.063
       hallBill(k,X,2.139,-1.34,1.174,1.92,j+1)
       B(X,1.373,-.446,.053,.447,.061,satin)
       B(X,1.513,-.402,.554,.356,.045,charcoal)
       P(X,1.517,-.373,.526,.325,0x3d5156)
       P(X,2.474,-.14,2.035,2.473,pane)
       for(let i=0;i<2;i++)B(X-.142+i*.307,1.166,-.037,.264,.026,.357,i?ivory:0x9f6444,0,.011,0)
       B(X,3.281,-.096,.856,.291,.054,black)
       d.text(17,X,3.29,-.065,.721,.308)
       B(X-1.019,2.379,-.129,.041,2.453,.087,satin)
     }
     B(3.119,2.374,-.114,.041,2.453,.087,satin)
   }
 })
}

function lobbyDetails(k,d){
 const B=k.box,P=k.plane,{shade}=window.WestSideGuests
 const phase=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 for(let q of S){
   let x=q*13.942
   shade(d,x,-8.411,9.815,3.397)
   shade(d,q*8.137,-5.077,9.954,2.361)
   B(x,4.559,-8.228,7.137,.067,.163,d.lamps)
   for(let i=0;i<5;i++)B(x,5.624+i*1.525,-8.478,7.186,.047,.116,stone)
   B(x,8.754,-8.727,7.479,8.373,.249,0xa59079)
   B(x,8.646,-8.513,7.287,.187,.342,iron)
   P(x,6.413,-8.542,7.094,3.553,k.finish('shopglass'))
   B(x,8.789,-8.253,7.355,.088,.314,d.lamps)
   B(q*17.838,8.972,-6.986,.154,7.089,13.824,0xb19672)
   for(let i=0;i<9;i++)B(q*17.659,9.081,-.762-1.468*i,.201,7.061,.246,stone)
   B(q*17.733,.318,-6.93,.18,.621,13.948,chrome)
   B(q*17.674,.663,-6.93,.23,.053,13.948,d.lamps)
   phase(function counter(){tullyService(k,d,q)},function bench(){foyerBench(k,d,q)},
      function lobbyPlants(){for(let t=0;t<2;t++)foyerPlant(k,d,q,t)})
 }
 // Rows in the current landmark frame, preserving absolute stage height.
 // Two friends on the long bench and three people at the ticket windows.
 foyerGuest(k,-6.031,-4.977,-.18,.485,true)
 foyerGuest(k,-6.962,-4.977,.18,.485,true)
 foyerGuest(k,9.746,-4.986,-.106,.485)
 for(const q of S)for(let j=-1;j<=1;j++){
   const x=13.947*q+j*2.059,z=-7.28+(j===0?.182:0)
   if(q===1&&j===0)continue
   shade(d,x,z,1.419,1.237);foyerGuest(k,x,z,PI+.16*j)
 }
 for(let t=-5;t<=5;t++)shade(d,t*1.838,-9.81-.019*(t*1.838)**2,4.973,2.543)
 // A continuous handrail follows the curve. Its short wall tabs and
 // dark expansion joints describe the changing radius at walking height.
 for(let t=-8;t<8;t++){
   const x=t*1.416,u=x+1.416,z=-9.41-.019*x*x,v=-9.41-.019*u*u
   k.rod(x,.883,z,u,.883,v,.029,0xb9a991,8)
   k.rod(x,.686,z-.136,x,.849,z,.017,0x6a635b,5)
 }
}

// A single paint stream keeps the wood grain and stone specks identical
// while yielding between strokes. Publish only complete, uploadable maps.
function prepareTully(k,phases){
 if(k.shared.tullyWood){
    k.prepare?.queueTexture?.(k.shared.tullyWood.map)
    k.prepare?.queueTexture?.(k.shared.tullyFloor.map)
    k.prepare?.queueTexture?.(k.shared.tullyBill.map)
    return
 }
 const T=k.T,random=k.rng(19299)
 let map,floor,c
 const jobs=[function cherry(){
   map=k.tex(512,512,ctx=>{
    c=ctx
    const g=c.createLinearGradient(0,0,0,512)
    g.addColorStop(0,'#ffc689');g.addColorStop(.045,'#cb7c47');g.addColorStop(.57,'#a4512b')
    g.addColorStop(.86,'#8a3c1c');g.addColorStop(.929,'#a75022')
    g.addColorStop(.946,'#c67538');g.addColorStop(.957,'#46281e');g.addColorStop(1,'#32231b')
    c.fillStyle=g;c.fillRect(0,0,512,512)
   },true)
 }]
 for(let pass=0;pass<10;pass++)jobs.push(function veneer(){
    for(let i=0;i<1500;i++){
      c.fillStyle=random()>.58?'#44130816':'#ffd89f0f'
      c.fillRect(random()*512,random()*512-44,1.43,random()*85)
    }
 })
 jobs.push(function joints(){
    for(let x=0;x<512;x+=38){
     c.fillStyle='#3c160f95';c.fillRect(x,0,2,512)
     c.fillStyle='#edb37433';c.fillRect(x+3,0,2,512)
    }
   floor=k.tex(512,512,ctx=>{
     c=ctx
     c.fillStyle='#a9947e';c.fillRect(0,0,512,512)
   },true)
 })
 for(let t=0;t<8;t++)jobs.push(function terrazzo(){
     for(let i=0;i<8;i++){
      let x=t*64,y=i*64
      c.fillStyle=['#cebeac','#d9cbb9','#d6caba','#d5c8b4'][floorInt(random()*4)]
      c.fillRect(x,y,63.61,63.61)
      for(let j=0;j<375;j++){
       c.fillStyle='#51433115';c.fillRect(x+64*random(),y+64*random(),random()*2.41,.712)
      }
     }
 })
 // Backlit programme case below the triangular seating and in the lobby.
 jobs.push(function programmes(){
   if(k.shared.tullyBill)return
   const print=k.tex(1024,512,hallPrint)
   k.shared.tullyBill=new T.MeshBasicMaterial({map:print})
   k.prepare?.queueTexture?.(print)
 },function reveal(){
   map.needsUpdate=floor.needsUpdate=true
   floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(.132,.132)
   k.shared.tullyWood=new T.MeshStandardMaterial({map,roughness:.34,emissive:0x311103,emissiveIntensity:.68})
   k.shared.tullyFloor=foyerFinish(k,floor)
   k.prepare?.queueTexture?.(map)
   k.prepare?.queueTexture?.(floor)
 })
 phases(...jobs)
}
function tullyLobby(k,d,y){
 const B=k.box,P=k.plane,T=k.T
 const wood=k.shared.tullyWood,F=k.shared.tullyFloor
 k.group(0,y,0,0,()=>{
  B(0,-.182,-6.762,36.437,.349,14.013,stone)
  P(0,0,-6.729,36.326,13.944,F,0,-R)
  B(0,13.432,-6.832,36.831,.273,14.482,cream)
  B(0,6.741,-14.053,36.843,13.899,.241,grit)
  const glass=broadwayGlass(k)
  for(let i=-5;i<=5;i++){
   let x=i*3.27,door=abs(i)===1
   for(let j=0;j<4;j++){
     let low=j*3.342,high=low+3.342
     if(!door||j)P(x,(low+high)*.5,.061,3.217,high-low,glass)
     B(x,high,.082,3.237,.043,.119,chrome)
     for(let d of S){
       const c=x-1.631+.116*d
       B(c,high-.09,.08,.086,.085,.07,0x56616a)
       B(c,high-.09,.127,.045,.047,.033,0xb4bdbc)
     }
   }
   B(x-1.631,6.601,.021,.062,13.409,.134,steelBlue)
   if(i%2===0){
     B(x-1.617,6.604,-.143,.033,13.401,.356,chrome)
     k.rod(x-1.631,.024,-.545,x-1.631,13.327,-.545,.016,0x737b79,6)
     for(let j=0;j<4;j++)B(x-1.631,3.332+j*3.316,-.306,.041,.041,.591,0x505657)
   }
   if(!door)for(const a of [-1,1])B(x+a*.846,.947,.095,1.505,.048,.024,0x7c8587)
   if(door){
     for(let q of S){
       let u=x+q*1.299
       B(u,1.612,.126,.106,3.365,.196,chrome)
       B(u+q*.171,1.595,.087,.315,3.436,.101,glass)
       B(x+q*1.157,1.647,-.602,.087,3.271,1.408,glass)
       B(x+q*1.146,1.615,-1.267,.083,3.296,.081,chrome)
       B(x+q*1.146,1.139,-.954,.07,.841,.077,chrome)
       k.rod(x+q*1.088,.694,-1.112,x+q*1.088,1.519,-1.112,.021,0xb3aa98,6)
       for(let y of [.764,1.46])B(x+q*1.104,y,-1.125,.117,.033,.079,0x675f56)
     }
     B(x,3.504,.176,2.887,.188,.853,chrome)
     B(x,3.381,.481,2.534,.041,.063,d.lamps)
     B(x,.019,-.481,2.193,.031,1.173,grit)
   }
  }
  for(let q of S){
   B(q*18.034,6.726,-6.88,.276,13.782,14.059,stone)
   for(let j=0;j<4;j++){
    let z=-2.332-j*2.881
    B(q*17.821,2.835,z,.17,4.312,2.731,iron)
    hallBill(k,q*17.717,2.827,z,2.543,4.063,j,-q*R)
    for(let s of S)B(q*17.73,2.829,z+s*1.296,.061,4.171,.048,chrome)
    B(q*17.428,5.011,z,.81,.081,2.72,d.lamps)
   }
   B(q*15.827,6.582,-2.184,.381,13.272,.411,chrome,0,0,.123*q)
   B(q*17.383,.076,-6.428,.847,.104,11.668,0x413831)
  }
  for(let i=-8;i<=8;i++){
    let x=i*1.416,z=-9.726-.019*x*x
    k.group(x,0,z,atan2(.038*x,1),()=>{
      const w=hypot(1.416,.0538*x)+.018
      B(0,6.626,-.164,w,13.302,.316,umber)
      P(0,6.614,.013,w,13.184,wood)
      B(0,.298,.013,w,.632,.192,0x774931)
      B(0,.067,.075,w,.079,.129,0x3b3027)
      B(0,.636,.052,w,.035,.185,0x4b2a21)
      B(0,.71,.083,w,.056,.147,0x875331)
      B(-w*.5+.014,6.834,.021,.011,12.189,.017,0x5f3523)
      B(0,12.96,.133,w,.096,.176,d.lamps)
      B(0,.813,.098,w,.053,.216,d.lamps)
    })
  }
  for(let t=-6;t<=6;t++){
   B(t*2.652,13.247,-6.777,.039,.068,13.52,grit)
   for(let i=0;i<5;i++){
    let z=-.837-i*2.687
    B(t*2.541,13.185,z,.151,.121,.153,iron)
    B(t*2.541,13.104,z,.144,.033,.141,d.lamps)
   }
  }
  lobbyDetails(k,d)
  d.text(4,11.377,5.785,.238,10.707,1.377)
  d.text(5,10.128,4.828,.233,8.176,1.013)
  d.text(5,10.128,4.828,-.061,8.176,1.013,PI)
 })
}
const floorInt=Math.floor

// The school and the cinema share the same Broadway sight lines. Thin
// panes have one optical surface. The room remains visible behind it.
function broadwayGlass(k){
 const T=k.T
 if(k.shared.wbGlass)return k.shared.wbGlass
 const m=new T.MeshStandardMaterial({color:0x8094a3,roughness:.129,metalness:.17,side:T.DoubleSide,
    transparent:true,opacity:.51,depthWrite:false})
 m.name='Broadway · curtain glass'
 m.forceSinglePass=true
 m.userData.noShadow=true
 m.customProgramCacheKey=()=>!k.eco&&k.roofField?.tex?'Broadway vista':'Broadway sky'
 m.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 Vb=normalize(vViewPosition)*mat3(viewMatrix);
      vec3 Nb=normal*mat3(viewMatrix);
      vec3 posB=cameraPosition-Vb*length(vViewPosition);
      float fdB=clamp(dot(Nb,Vb),.03,1.);
      vec3 Rb=reflect(-Vb,Nb),Tb=vec3(Nb.z,.0,-Nb.x);
      vec2 paneB=vec2(dot(posB,Tb),posB.y);
      vec2 uvB=fract(paneB*vec2(.541,.28))-.5;
      vec2 tiltB=vec2(dot(Rb,Tb),Rb.y)/fdB+.013*uvB*(1.-4.*uvB.yx*uvB.yx);
      float toneB=fract(floor(tiltB.x*1.09)*.381+.856);
      vec3 skyB=mix(vec3(.749,.824,.946),vec3(.236,.426,.704),sqrt(max(.0,Rb.y)));
      vec2 panesB=abs(fract(tiltB*vec2(14.2,9.6))-.5);
      float winB=1.-smoothstep(.366,.479,max(panesB.x,panesB.y+.046));
      vec3 envB=mix(vec3(.199,.187,.177),vec3(.071,.084,.09),winB);
      envB=mix(envB,skyB,smoothstep(.163,.228,tiltB.y-.433*toneB));
      envB=mix(envB,vec3(.088,.085,.087),smoothstep(.02,.081,-Rb.y));
      #ifdef CITY_LOCAL_GLASS
      if(gl_FrontFacing&&abs(Nb.y)<.26&&length(vViewPosition)<167.){
         envB=mirrorVista(posB,Nb,tiltB,envB,skyB,.978);
      }
      #endif
      float glintB=pow(1.-fdB,3.);
      outgoingLight=.099*outgoingLight+envB*vec3(.699,.816,.854)*(.572+.421*glintB);
      diffuseColor.a=(gl_FrontFacing?.471:.161)+.386*glintB;
      #include <opaque_fragment>`)
 }
 return k.shared.wbGlass=m
}
// West 65th. The diagonal face rises to the southeast point below two
// levels of punched windows and the small prismatic stone returns.
function schoolSouth(k,d,w,H,near,east){
 const B=k.box,P=k.plane,panes=broadwayGlass(k),n=round(w/3.114),step=w/n
 const limestone=0xd3c9b9,rim=0x92897f,blue=0x293c42
 B(0,(H+14.42)*.5,near?-.367:-.288,w,H-14.42,.576,limestone)
 const cut=east?southCut:0
 B(-cut*.5,5.432,-2.382,w-cut,18.376,.436,blue)
 B(-cut*.5,14.262,-.823,w-cut,.22,2.068,0xae9e88)
 P(0,31.27,.026,w,2.437,0x21313b)
 for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*step
    B(x-.496*step,31.227,.12,.592,2.623,.253,limestone)
    if(near)P(x,31.267,.066,step-.646,2.36,panes)
    const shift=j%4===1,deep=j%4===2
    const height=deep?5.382:shift?2.877:1.505
    const mid=deep?23.625:shift?24.981:25.68
    P(x,mid,.052,step*.586,height,blue)
    if(near){
       P(x,mid,.091,step*.553,height-.121,panes)
       B(x,26.426,.249,step*.781,.129,.517,limestone)
       B(x+step*.309,mid,.144,.131,height,.353,rim)
       for(let f=0;f<2;f++)P(x+step*.5,21.049+6.056*f,.016,.023,6.025,rim)
    }
 }
 P(-cut*.5,7.12,.109,w-cut-.042,14.15,panes)
 if(!near)return
 // Continue the travertine joints across the sloping soffit edge.
 function cladding(a,b,y,Y,top,z){
    const g=new k.T.BufferGeometry()
    g.setAttribute('position',new k.T.Float32BufferAttribute([a,y,z,b,Y,z,b,top,z,a,top,z],3))
    g.setAttribute('uv',new k.T.Float32BufferAttribute([a*.359,y*.642,b*.359,Y*.642,b*.359,top*.642,a*.359,top*.642],2))
    g.setIndex([0,1,2,0,2,3]);k.add(g,k.shared.tullyPorch);g.dispose()
 }
 cladding(-w*.5,w*.5,14.42,14.42,H,.001)
 for(let j=0;j<=2*n;j++){
    const x=(j-n)*step*.5
    if(x>w*.5-cut)break
    B(x,7.057,.171,.041,14.131,.102,0x3b4649)
    if(j%3===2)B(x,6.912,-1.948,.193,14.031,.328,0x746a59)
    if(j%2===1){
       B(x,12.867,-1.236,step-.419,.061,.072,d.lamps)
       P(x,7.189,-2.057,step-.08,13.519,east?0x8f4029:0x87755e)
    }
 }
 for(let y of [3.579,7.14,10.692])B(-cut*.5,y,.134,w-cut,.038,.061,0x202b2c)
 if(east){
    // Tapered soffit above the low glass return. Its outer edge climbs
    // along the street, perpendicular to the school’s glazed front.
    const width=w-.087,rise=10.771,left=-width*.5,right=width*.5
    cladding(left,right,3.321,3.321+rise,14.441,.33)
    B(0,8.687,.391,hypot(width,rise),.463,.621,limestone,0,0,atan2(rise,width))
    B(0,8.417,.309,hypot(width,rise),.072,.593,0x625a51,0,0,atan2(rise,width))
    d.text(3,-2.421,18.651,.086,17.059,1.317)
 }else{
    for(let i=-7;i<=7;i++){
       const x=i*6.113
       B(x,7.154,.466,.424,14.63,.771,limestone)
       B(x,9.319,-1.096,6.16,.65,2.111,0xa29989)
    }
    for(let i=-2;i<=2;i++){
       B(i*1.52,1.731,.333,1.439,3.33,.262,0x39444a)
       P(i*1.52,1.724,.472,1.343,3.22,panes)
       B(i*1.52+.561,1.361,.517,.037,1.33,.091,chrome)
    }
    d.text(3,0,4.218,.391,9.171,.891)
 }
}
// Four occupied floors face Broadway. A continuous curtain hides the
// room backs while leaving the stair and rehearsal spaces visible.
function schoolFront(k,d,w,H,near,level){
 const B=k.box,P=k.plane,panes=broadwayGlass(k),n=round(w/1.794),step=w/n
 const bottom=14.481,top=H-.797,height=top-bottom,mid=bottom+height*.5,dy=height*.25
 const bronze=0x29332f,alum=0x5c6664,plaster=0xded6c8
 B(0,H-.346,-.571,w,.803,1.277,0x545957)
 B(0,bottom-.132,-1.211,w,.284,2.571,0xb7ac96)
 B(.443,mid,-3.13,w-1.045,height,.219,0x696256)
 P(0,mid,.061,w-.032,height,panes)
 for(let j=0;j<=n;j++){
   const x=(j-n*.5)*step
   B(x,mid,.087,.042,height,.099,bronze)
   if(!near)continue
   if(j%4===1)B(x,mid,-2.728,.137,height,.524,0x342c22)
   if(j%8===3)B(x,mid,-1.881,.391,height,.544,plaster)
 }
 for(let f=0;f<4;f++){
   const y=bottom+dy*f
   B(0,y+.099,-1.359,w,.198,2.961,alum)
   B(0,y+dy-.271,-.133,w,.411,.151,plaster)
   if(!near)continue
   B(0,y+1.083,-.193,w,.053,.057,bronze)
   for(let j=0;j<n;j+=2){
     const x=(j+1-n*.5)*step,span=min(n-j,2)*step,z=y+dy*.551
     const q=(f*3+j*13)%17
     P(x,z,-2.953,span-.083,dy-.433,[0x93725d,0x60665e,0xc2b8a8,0x7d6d5f,0x9c927f][q%5])
     B(x,y+dy-.563,-1.33,span-.351,.047,.087,d.lamps)
     if(q<=4){
       const h=1.523+q*.672
       P(x,y+dy-.498-h*.5,-.082,span-.072,h,q%2?0xc5b9a6:0xb2af9d)
     }else if(q<=9){
       B(x,y+.841,-2.422,2.371,.119,.847,0x775442)
       B(x+.425,y+1.283,-2.227,.748,.416,.081,0x1c2324)
     }
   }
 }
 if(!near){
   B(.5*broadwayCut,5.446,-.071,w-broadwayCut,17.69,.143,0x344549)
   return
 }
 for(let s of S){
    const wing=w*.5-17.97-(s<0?broadwayCut:0)
    const x=s*(17.97+wing*.5),count=max(1,round(wing/1.914))
    B(x,5.112,-1.314,wing,18.317,.286,s<0?0x694837:0x41251b)
    P(x,6.71,.068,wing-.014,14.481,panes)
    for(let j=0;j<count;j++){
       const u=s*(18.01+wing*j/count)
       B(u,6.837,.126,.046,14.779,.165,alum)
       if(j%2)B(u,5.877,-.816,2.277,10.892,.146,s<0?0x91391b:0x602314)
    }
    for(let j=1;j<=3;j++)B(x,j*3.35+level,.153,wing,.039,.05,alum)
 }
 const phase=k.phases||((...jobs)=>jobs.forEach(f=>f()))
 phase(function circulation(){
    for(let f=0;f<2;f++){
       const x=-13.731+11.462*f,y=bottom+dy*(1+f)
       const a=atan2(dy,11.462),span=hypot(dy,11.462)
       B(x+5.731,y+dy*.5,-.861,span,.284,1.293,0xad3424,0,0,a)
       B(x+5.731,y+dy*.5+1.111,-.194,span,.047,.061,bronze,0,0,a)
       for(let i=0;i<24;i++){
         const X=x+(i+.5)*11.462/24,Y=y+(i+1)*dy/24
         B(X,Y,-.861,.496,.077,1.25,plaster)
         if(i%3===0)B(X,Y+.463,-.193,.019,1.059,.029,bronze)
       }
    }
 },function studio(){
    // Glass rehearsal room suspended above the hall doors.
    const x=-2.171,y=11.809,w=15.846
    B(x,y,.304,w,4.818,.202,0xc6b7a5)
    B(x,9.367,1.249,w,.311,2.53,0x594c43)
    B(x,14.208,1.248,w,.191,2.521,plaster)
    P(x,y,2.398,w,4.711,panes)
    for(let s of S){
      P(x+s*w*.5,y,1.379,2.061,4.81,panes,s*R)
      B(x+s*w*.5,y,2.42,.075,4.823,.077,alum)
      B(x+s*w*.491,y,.667,.123,4.892,.711,plaster)
    }
    for(let i=-4;i<=4;i++)B(x+i*1.581,y,2.427,.036,4.803,.042,bronze)
    B(x,10.516,2.022,w,.062,.062,0x774825)
    B(x,13.987,1.089,w,.147,.211,d.lamps)
    B(x,13.641,1.663,w,.053,.068,bronze)
    for(let j=-4;j<=4;j++){
       B(x+j*1.629,13.481,1.663,.163,.334,.162,0x1a1917)
       B(x+j*1.629,13.307,1.663,.142,.041,.151,d.lamps)
    }
    B(x+4.88,10.357,1.517,1.821,.538,.619,0x191718)
    for(let s of S)B(x+4.88+s*.789,9.8,1.525,.074,.613,.067,0x211b15)
    B(x+5.082,10.807,1.451,1.761,.091,.62,0x252321,0,0,-.337)
 },function aliceTully(){tullyLobby(k,d,level)})
}
// Use Tully's stone page on the forecourt too. A small contact mesh
// softens the open edges of the canopy and grounds the risers and leg.
function porchPaving(k,q){
 const T=k.T
 const stone=k.shared.tullyPorch??=new T.MeshStandardMaterial({
   map:k.shared.tullyFloor.map,vertexColors:true,roughness:.694,metalness:.064})
 const n=18,N=n+1
 const xyz=[],rgb=[],uv=[],idx=[]
 for(let j=0;j<=n;j++){
   const t=j/n,l=q[0][0]+(q[1][0]-q[0][0])*t,r=q[3][0]+(q[2][0]-q[3][0])*t
   for(let i=0;i<=n;i++){
      const f=i/n,x=l+(r-l)*f,z=t*(q[1][1]+(q[2][1]-q[1][1])*f)
      const step=hypot(max(0,abs(x)-3.151),max(0,abs(z-6.101)-1.848))
      const leg=hypot(x,z-.837),edge=min(x-l,r-x,12.7-z)
      const shade=(.78-.26*min(1,max(0,edge*.411)))*(.336+.664*min(1,z*.718))
           *(.417+.583*min(1,leg*.741))*(.336+.664*min(1,step*.761))
      xyz.push(x,porchDeck(x,z),z);uv.push(x*1.204,z*1.204)
      rgb.push(shade*.949,shade*.975,shade)
      if(!i||!j)continue
      const a=j*N+i
      idx.push(a-N-1,a-1,a,a,a-N,a-N-1)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);k.add(g,stone);g.dispose()
}
function schoolPorchFront(k,d,lot,near){
 const {T,box:B,plane:P}=k,porch=lot.porch
 k.group(porch.u,lot.y,porch.v,porch.angle,()=>{
   const w=porch.w,q=porch.quad,bullnose=0x998471,sand=0xd9c9b5
   const panes=broadwayGlass(k)
   function slab(vertices,idx,colour){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
      g.setIndex(idx)
      k.add(g,colour)
      g.dispose()
   }
   // Granite concourse follows the grade to either sidewalk. Two
   // facets close the warm soffit under the existing upper outline.
   const base=[],head=[],trim=[]
   for(let i=0;i<4;i++){
     const [x,z]=q[i],y=porchDeck(x,z)
     base.push(x,y,z)
     head.push(x,i?14.061:10.846,z)
     trim.push(x,y,z,x,y-.237,z)
   }
   if(near)porchPaving(k,q)
   else slab(base,[0,1,3,1,2,3],0x978f82)
   // Fascia edges are surveyed at two heights. Seat each leg of the V
   // on its own cut into the lower facet rather than a level header.
   const underside=(x,z)=>10.846+3.215*min(1,(x+w*.5)/w+z*(w*.5-q[1][0])/(w*q[1][1]))
   if(near){
      const g=new T.BufferGeometry(),uv=[],rgb=[]
      for(let j=0;j<4;j++){
         const x=head[j*3],z=head[j*3+2],a=z>1?.94:.62
         rgb.push(a*.906,a*.967,a);uv.push(x*.704,z*.512)
      }
      g.setAttribute('position',new T.Float32BufferAttribute(head,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      g.setIndex([0,3,1,1,3,2]);k.add(g,k.shared.tullyPorch);g.dispose()
   }else slab(head,[0,3,1,1,3,2],0xe1d5c2)
   slab(trim,[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6,6,5,7],bullnose)
   B(0,6.927,-1.631,w,14.319,.315,0x833516)
   P(0,7.471,.076,w,13.191,panes)
   const z=.793,y=porchDeck(0,z),bottom=y+.133
   for(const t of S){
     const a=.184*t,b=5.297*t,top=underside(b,z)+.296
     B((a+b)*.5,(bottom+top)*.5,z,.621,hypot(b-a,top-bottom),.627,0xbec5c2,0,0,-atan2(b-a,top-bottom))
   }
   B(0,y+.045,z,1.356,.162,.965,0xa49e96)
   B(0,y+.137,z,1.271,.063,.879,0x565655)
   if(near)for(const a of S)for(const b of S){
      B(a*.558,y+.191,z+b*.374,.062,.063,.061,0x524d46)
      B(a*.558,y+.223,z+b*.374,.072,.017,.073,chrome)
   }
   for(let j=0;j<=10;j++)B((j-5)*w*.1,7.529,.154,.056,13.268,.126,0x333636)
   // Eight walkable treads and a projecting wing. The back curves out
   // above head height, with clear paving underneath the high point.
   for(let j=0;j<8;j++){
     const v=4.457+j*.46,h=porchStep(0,v),r=porchWing(h)*2
     B(0,(h+.893)*.5,v,r,h-.893,.46,0xc5b8a5)
     if(near){
       B(0,h-.018,v-.139,r-.045,.036,.216,0xe0d0b9)
       B(0,h-.057,v-.235,r-.064,.033,.015,0x5f5449)
     }
   }
   const back=t=>8.032+2.658*t*t*t
   function corner(t){
      const h=.984+4.271*t,r=porchWing(h),v=back(t),u=4.119+6.571*t
      return [[-r,h,u],[r,h,u],[r,h,v],[-r,h,v]]
   }
   const stops=near?16:5
   let before=corner(-.027)
   const points=[],index=[],rgb=[],uv=[]
   function panel(a,b,c,e,tone,side){
      const i=points.length/3
      for(const pt of [a,b,c,e]){
         points.push(...pt)
         const v=tone*(.54+.46*min(1,max(0,(pt[1]-.978)*1.14)))
         rgb.push(v*.923,v*.978,v)
         uv.push(pt[side?2:0]*.77,pt[1]*.512)
      }
      index.push(i,i+1,i+2,i,i+2,i+3)
   }
   for(let i=1;i<=stops;i++){
      const now=corner(i/stops)
      panel(before[3],before[2],now[2],now[3],.82,false)
      panel(before[2],before[1],now[1],now[2],.988,true)
      panel(before[0],before[3],now[3],now[0],.978,true)
      if(i>1&&near){
         const t=before[0][1],r=porchWing(t)
         if(t>2.577){
            const u=max(7.882,before[0][2]),v=max(7.882,now[0][2])
            panel([-r,t,u],[now[0][0],now[0][1],v],[now[1][0],now[1][1],v],[r,t,u],.779,false)
         }
      }
      before=now
   }
   if(near){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      g.setIndex(index);k.add(g,k.shared.tullyPorch);g.dispose()
   }else slab(points,index,sand)
   for(const t of S){
     // The laminated glass fin cantilevers above a stepped stone return.
     const x=3.221*t,v=6.571,h=4.271,w=hypot(x,v)
     B(x*.5,3.124,7.403,.212,.264,hypot(w,h),0xe2d3bf,-atan2(x,v),-atan2(h,w))
     if(!near)continue
     const ax=x*(1-.083),bx=x*.045,az=4.119+v*.083,bz=4.119+v*.955
     const lo=1.067+h*.083,hi=1.067+h*.955,H=.773
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute([ax,lo,az,bx,hi,bz,bx,hi+H,bz,ax,lo+H,az],3))
     g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
     g.setIndex(t>0?[0,3,2,0,2,1]:[0,1,2,0,2,3]);k.add(g,panes);g.dispose()
     B((ax+bx)/2,(lo+hi)/2+H,(az+bz)/2,.048,.051,hypot(w,h)*.872,0x48524e,-atan2(x,v),-atan2(h,w))
     for(let j=0;j<=4;j++){
        const a=j*.25
        B(ax+(bx-ax)*a,lo+(hi-lo)*a+H*.5,az+(bz-az)*a,.029,H,.026,0x7e8d89)
     }
   }
   if(!near)return
   for(let j=-5;j<=5;j++){
     const x=j*1.568
     B(x,7.078,-.816,.172,14.263,.279,j%2?0xbc5228:0x92391d)
     B(x,4.266,-.865,1.381,.054,.081,d.lamps)
     B(x,9.882,-.812,1.381,.054,.081,d.lamps)
   }
   for(let j=-3;j<=3;j++){
     const x=j*2.307
     B(x,5.237,-.522,.029,2.137,.043,0x191716)
     B(x,4.211,-.522,.464,.243,.446,0x3b2822)
     B(x,4.093,-.522,.391,.058,.412,d.lamps)
     B(x,1.98,-.865,1.991,.081,.683,0xc29772)
     for(let s of S)B(x+s*.789,1.489,-.789,.068,.969,.073,0x181818)
   }
   for(let y of [4.46,7.602,10.816])B(0,y,.149,w,.042,.117,0x575958)
   B(0,2.281,8.157,2.647,1.157,.316,0x333539)
   hallBill(k,0,2.281,8.322,2.567,1.069,-1)
   P(0,2.281,8.337,2.58,1.081,panes)
   B(0,2.868,8.221,2.714,.056,.291,0x64615b)
   B(0,1.706,8.278,2.682,.045,.122,0x716e63)
 })
}
function juilliard(k,lod,lot){
 const d=library(k,lod,true),B=k.box,P=k.plane,y=lot.y,H=35.97
 window.WestSideArchitecture.roof(k,lot.p,0x807c72,y+H,[])
 if(lod!==2)schoolPorchFront(k,d,lot,!lod)
 if(!lod&&k.phases){
   for(let j=0;j<lot.p.length;){
     const first=j
     j+=j<3?1:6
     const end=min(j,lot.p.length)
     k.phases(function conservatory(){
       for(let i=first;i<end;i++)edge(k,lot.p,i,y,face)
     })
   }
 }else for(let j=0;j<lot.p.length;j++)edge(k,lot.p,j,y,face)
 function face(w,i){
   if(w<.083)return
   const Broadway=i===2,sixty=i===0||i===9
   if(lod===2){P(0,16.408,.024,w,39.2,Broadway?0x42535e:stone);return}
   if(Broadway)return schoolFront(k,d,w,H,!lod,lot.floor-y)
   if(sixty)return schoolSouth(k,d,w,H,!lod,i===0)
   if(i===1){
     B(0,25.171,-.12,w,21.553,.261,0xcfc4b3)
     B(0,14.333,-.694,w,.433,1.617,0x978673)
     return
   }
   d.masonry(0,16.406,.067,w,39.13,stone,max(1,round(w/3.864)),9)
   if(!lod)for(let g=0;g<6;g++)B(0,7.006+g*5.288,.192,w,.568,.438,cream)
 }
}
const steelBlue=0x617485
})()
