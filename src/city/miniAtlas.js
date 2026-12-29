// Background cartographer. It draws local north-up patches with an overscan
// gutter. Turning, walking and navigation do not trigger a single restroke.
;(()=>{
'use strict'
function CityMiniAtlas(){
 let paths,water,land,sheet,roads,names=[],nearby=[],prevDay=null,shore
 const step=256,index=new Map(),buildings=new Map()
 const cell=(i,j)=>i*1024+j
 const {min,max,floor,abs,round,hypot,ceil}=Math
 const ticks={1:1,2:3,3:2,6:0,8:0,9:2}
 function polygon(path,p,start,end,k=1){
   if(start>=end)return
   path.moveTo(p[start]*k,p[start+1]*k)
   for(let i=start+2;i<end;i+=2)path.lineTo(p[i]*k,p[i+1]*k)
   path.closePath()
 }
 function feed(a){
   if(a.kind==='survey'){
     names=a.names
     land=new Path2D();water=new Path2D();paths=new Path2D()
     shore=a.shore
     for(let r of shore){
       land.moveTo(r[0][0],r[0][1])
       for(let j=1;j<r.length;j++)land.lineTo(r[j][0],r[j][1])
       land.closePath()
     }
     const q=a.shapes
     for(let j=0;j<q.length;){
       let n=q[j++],end=j+abs(n)
       polygon(n<0?water:paths,q,j,end);j=end
     }
     roads=a.roads;index.clear()
     for(let j=0;j<roads.length;j+=7){
       const x=(roads[j]+roads[j+2])*.5,z=(roads[j+1]+roads[j+3])*.5
       const tile=cell(floor(x/step),floor(z/step))
       let list=index.get(tile)
       if(!list)index.set(tile,list=[])
       list.push(j)
     }
   }
   if(a.kind==='lots'){
     // Cells already loaded by the game. Never fetch a second world pack.
     for(const [key,rows] of a.lots){
       const layer=[new Path2D(),new Path2D(),new Path2D()]
       for(const r of rows){
         const p=r[1]
         if(!p||p.length<6)continue
         const shape=layer[r[0]>7800?2:r[0]>3120?1:0]
         polygon(shape,p,0,p.length,.01)
         if(r[2]?.length)for(const h of r[2])polygon(shape,h,0,h.length,.01)
       }
       buildings.delete(key);buildings.set(key,layer)
     }
     while(buildings.size>184)buildings.delete(buildings.keys().next().value)
   }
 }
 // Slate street plates, duotone parkland and inset edge lines. Color
 // temperature changes at dusk without changing the wayfinding hierarchy.
 const day={
  sea:'#154558',water:'#155066',foam:'#6793a3',pier:'#354d55',land:'#27363b',
  park:'#315649',canopy:'#416c56',lawn:'#39634d',path:'#84a68b',
  street:'#859392',avenue:'#bec5b9',highway:'#d1b681',edge:'#15252a',
  lots:['#3a484d','#415158','#4b5c63'],trim:'#647378'
 }
 const dark={
  sea:'#0a2739',water:'#103849',foam:'#41657b',pier:'#203747',land:'#17232f',
  park:'#1c3e39',canopy:'#285047',lawn:'#20463d',path:'#628278',
  street:'#627581',avenue:'#a6aca9',highway:'#c2975f',edge:'#0b1521',
  lots:['#263642','#2e404e','#354958'],trim:'#4a5d6b'
 }
 const shortName=s=>s?.replace(/^West /,'W ').replace(/^East /,'E ').replace(/\s+/g,' ')
    .replace(/ Avenue($| )/g,' Ave$1').replace(/ Street($| )/g,' St$1').replace(/ Boulevard/,' Blvd')
    .replace(/ Parkway/,' Pkwy').replace(/ Drive/,' Dr').replace(/ Place/,' Pl').replace(/ Square/,' Sq')
    .replace(/ Highway/,' Hwy').replace(/ Terrace/,' Ter').replace(/ North$/,' N').replace(/ South$/,' S')
    .replace(/Fdr /,'FDR ').replace(/(\D)(\d+) (Ave|St)$/,'$1$2 $3')
 const ordinal=['First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth','Tenth','Eleventh','Twelfth']
 function prepareName(s){
   if(!s)return ''
   let r=shortName(s)
   if(/ Ave$/.test(r)&&ordinal.includes(r.slice(0,-4)))r=(ordinal.indexOf(r.slice(0,-4))+1)+' Ave'
   return r.replace(/\b(\d+) (?=Ave|St)/g,(_,n)=>n+((n%100>=11&&n%100<=13)?'th':({1:'st',2:'nd',3:'rd'})[n%10]||'th')+' ')
 }
 function render(p){
   if(!roads)return null
   const {x,z,size,gain,scale}=p,q=scale*gain,N=round(size*gain),half=size*.5/scale
   if(!sheet)sheet=typeof OffscreenCanvas==='function'?new OffscreenCanvas(N,N):document.createElement('canvas')
   if(sheet.width!==N)sheet.width=sheet.height=N
   const c=sheet.getContext('2d',{alpha:false,willReadFrequently:true}),pal=p.night?dark:day
   c.setTransform(q,0,0,q,N*.5-x*q,N*.5-z*q)
   c.lineCap='round';c.lineJoin='round';c.setLineDash([]);c.globalAlpha=1
   function ink(a,col,w){
     c.lineWidth=w/scale;c.strokeStyle=col;c.stroke(a)
   }
   function paint(a,col){c.fillStyle=col;c.fill(a)}
   c.fillStyle=pal.sea;c.fillRect(x-half-2,z-half-2,half*2+4,half*2+4)
   if(scale>.079){
     c.globalAlpha=.28;ink(land,pal.water,24);c.globalAlpha=.66;ink(land,pal.water,12)
     c.globalAlpha=.59;ink(land,pal.foam,3.8);c.globalAlpha=1
   }
   paint(land,pal.land)
   if(scale>.073)ink(land,pal.pier,1)
   paint(paths,pal.park);ink(paths,pal.canopy,.96)
   c.save()
   if(scale>.11){
     // Faint tree canopy stipple, anchored in world space. One path per
     // patch instead of drawing a marker for every street tree.
     c.clip(paths);c.fillStyle=pal.lawn;c.beginPath()
     let pitch=scale>.3?12:32
     for(let i=floor((x-half)/pitch);i* pitch<x+half;i++)for(let j=floor((z-half)/pitch);j*pitch<z+half;j++){
       let u=(((i*73856093)^(j*19349663))>>>0)
       if(u%7<2)continue
       const a=(i+(u%113)/113)*pitch,b=(j+((u>>>13)%107)/107)*pitch,r=pitch*(.19+.17*((u>>>9)%47)/47)
       c.moveTo(a+r,b);c.arc(a,b,r,0,Math.PI*2)
     }
     c.fill()
   }
   c.restore()
   paint(water,pal.water);ink(water,pal.foam,.79)
   const {lots}=p
   let used=0
   if(scale>=.235){
     let m=half+161
     const margin=ceil(m/160)+1
     for(let i=floor(x/160)-margin;i<=floor(x/160)+margin;i++)
      for(let j=floor(z/160)-margin;j<=floor(z/160)+margin;j++){
        const b=buildings.get(cell(i,j))
        if(!b)continue
        used++
        for(let n=0;n<3;n++){
          const t=.54+.48*n
          const path=b[n]
          c.save();c.translate(.43*t/scale,-.73*t/scale)
          c.fillStyle=pal.lots[n];c.fill(path,'evenodd')
          if(scale>=.46){c.globalAlpha=.62;ink(path,pal.trim,.41)}
          c.restore()
        }
      }
   }
   const groups=[new Path2D(),new Path2D(),new Path2D(),new Path2D()],labels=[]
   const extent=half+96,stepLo=n=>floor((n-extent)/step),stepHi=n=>floor((n+extent)/step)
   for(let i=stepLo(x);i<=stepHi(x);i++)for(let j=stepLo(z);j<=stepHi(z);j++){
     const list=index.get(cell(i,j))
     if(!list)continue
     for(let k of list){
       let a=roads[k],b=roads[k+1],u=roads[k+2],v=roads[k+3],id=roads[k+4],width=roads[k+5],kind=roads[k+6]
       if(max(a,u)<x-half-14||max(b,v)<z-half-14||min(a,u)>x+half+14||min(b,v)>z+half+14)continue
       let rank=ticks[kind]??-1
       if(rank===1&&width>=74)rank=2
       if(rank<0||rank===0&&scale<.135||rank===1&&scale<.058)continue
       groups[rank].moveTo(a,b);groups[rank].lineTo(u,v)
       if(kind!==1&&kind!==2||!names[id])continue
       if(abs(u-a)+abs(v-b)<5)continue
       // Adjacent short segments of one street should be labelled on
       // their common axis. Offer multiple anchors for the rotating crop.
       const theta=Math.atan2(v-b,u-a)
       let length=hypot(u-a,v-b)
       labels.push([a,b,u,v,id,width,theta,length])
     }
   }
   if(scale>.134){
     ink(groups[0],pal.edge,max(1.26,scale*4.5))
     ink(groups[0],pal.path,max(.89,scale*2.22))
   }
   const width=[0,max(.61,scale*8.6),max(1.27,scale*13.7),max(1.68,scale*17.49)]
   for(let i=1;i<=3;i++)ink(groups[i],pal.edge,width[i]+min(2.19,.46+2.8*scale))
   for(let i=1;i<=3;i++)ink(groups[i],[null,pal.street,pal.avenue,pal.highway][i],width[i])
   const named=[],lookup=new Map()
   labels.sort((a,b)=>b[5]-a[5]||b[7]-a[7])
   for(let row of labels){
     if(named.length===112)break
     if(!lookup.has(row[4]))lookup.set(row[4],prepareName(names[row[4]]))
     let n=lookup.get(row[4])
     if(n&&n.length<24&&!/(?:Ramp|Entrance|Exit |[nsew]b En |Approach|Driveway|Unnamed)/i.test(n)){
       row.push(n);named.push(row)
     }
   }
   // Bitmap handoff releases the previous surface immediately. On old
   // browsers with no worker canvas, take the normal canvas path.
   const image=sheet.transferToImageBitmap?sheet.transferToImageBitmap():sheet
   return {x,z,size,gain,scale,night:p.night,used,image,labels:named,id:p.id}
 }
 return {feed,render}
}
if(typeof document==='undefined'){
 const book=CityMiniAtlas()
 self.onmessage=({data:a})=>{
   if(a.kind!=='render'){book.feed(a);return}
   const start=performance.now()
   try{
     const out=book.render(a)
     if(!out)throw Error('No road plate')
     out.elapsed=performance.now()-start
     self.postMessage(out,[out.image])
   }catch(e){self.postMessage({error:e.message})}
 }
}else window.CityMiniAtlas=CityMiniAtlas
})()
