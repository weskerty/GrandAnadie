'use strict'
// Harlem and Washington Heights. The city data pack preserves the surveyed
// plates of long rear wings and apartment courts. Hero sites below use
// independent measured local frames. See research/manhattanville.md.
;(()=>{
const {min,max,hypot,abs,round,ceil,floor,PI,cos,sin,sqrt,atan2}=Math
const clamp=(v,a,b)=>max(a,min(b,v)),S=[-1,1],half=PI/2,Tau=2*PI
const L=window.Landmarks||={},G=window.CityGeo
const cream=0xdcd3bf,lime=0xbeb4a2,ivory=0xe3dfcc,ash=0x988f80,sky=0x788787,
  granite=0xa29c95,charcoal=0x252624,steel=0x646562,patina=0x527c73,iron=0x313533,
  gold=0xe4b763,bronze=0x785b37,brass=0xbb9053,wine=0x6e2529,walnut=0x522f22,oak=0x865133,
  pewter=0x565656,brick=0x96533e,terra=0xab7151,slate=0x414344,ink=0x242224,soil=0x60594a
function ring(points){
 const n=points.length/2,p=new Array(n)
 for(let i=0;i<n;i++)p[i]=[points[2*i]*.01,points[2*i+1]*.01]
 return p
}
function area(p){
 let q=0
 for(let i=0,j=p.length-1;i<p.length;j=i++)q+=p[j][0]*p[i][1]-p[i][0]*p[j][1]
 return q*.5
}
// Smaller ground-floor shops on mixed-use lots. The survey checks the
// complete opening first. Keep the 1.47 m residential door on the same
// side as CityShops and repeat its split BEFORE indexing the room. The
// offset landing survey (gap, in metres) differs at the corner shop.
const smallBays={
  1061376:'VILLAGE CHICKEN AND BURGER',1058892:'POPEYES',
  1058893:'HARLEM DISCOUNT LIQUOR & WINE',1060745:'WILLOW 2643 FOOD MARKET',
  1060749:"WENDY'S WINE & LIQUORS",1060752:'DUSK 2657 GROCERY',
  1053769:'BIRCH DUSK FRUIT & VEG',1053770:'PIZZA EXPRESS',1055213:'ROW HOUSE'
}
function shopWithLobby(k,p){
 if(!p||!smallBays[p.id]||smallBays[p.id]!==p.label||p.offset||p.stairs||p.n!==1||p.slot!==0)return p
 const offset=(+p.id%2?-1:1)*.735
 const gap=+p.id===1060745?1:p.gap
 const room={...p,offset,gap,x:p.edgeX+p.c*offset,z:p.edgeZ-p.s*offset,w:p.edgeW-1.83}
 // The assembled room fits entirely within the checked full-width bay.
 // Recompute the lip over the shifted pavement at Wendy's and Lenox.
 if(+p.id===1060749||+p.id===1053770){room.y+=.01;room.head-=.01;room.h-=.01}
 ;(k.landmarkRetail??=[]).push(room)
 return room
}
function blocks(opts={}){
 const names=opts.ids??window.CityRowIds?.manhattanville
 if(!names?.length||!window.CityRows)return
 const cells=new Map()
 for(let id of names){
    id=String(id)
    const row=window.CityRows.get(id)
    if(!row)continue
    const p=row[10]
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
    for(let j=0;j<p.length;j+=2){
     x0=min(x0,p[j]);z0=min(z0,p[j+1]);x1=max(x1,p[j]);z1=max(z1,p[j+1])
    }
    const x=(x0+x1)*.005,z=(z0+z1)*.005
    const cellSize=opts.uptown?133:164
    const key=floor((x-.064*z)/cellSize)+'_'+floor((z+.064*x)/cellSize)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push({id,x,z,x0:x0*.01,z0:z0*.01,x1:x1*.01,z1:z1*.01,h:row[1]*.01})
 }
 // Split dense tenement blocks by the longer axis. No single door or lot
 // ever spans multiple chunks, even on a corner or through a block.
 let serial=0
 const limit=opts.uptown?17:25
 function group(list){
    // Keep the original cell and split order when a dedicated site
    // takes a BIN. A whole cell transfer still consumes its serial.
    if(list.length<=limit&&opts.excludeBins?.size){
       list=list.filter(o=>!opts.excludeBins.has(o.id))
       if(!list.length){serial++;return}
    }
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,H=0
    for(let o of list){
      x0=min(x0,o.x0);x1=max(x1,o.x1);z0=min(z0,o.z0);z1=max(z1,o.z1);H=max(H,o.h)
    }
    if(list.length>limit){
      const key=x1-x0>z1-z0?'x':'z'
      list.sort((a,b)=>a[key]-b[key])
      group(list.slice(0,list.length>>1));group(list.slice(list.length>>1))
      return
    }
    const [lon,lat]=G.inverse((x0+x1)*.5,(z0+z1)*.5)
    const id=++serial
    // Meter all street rows, retaining the explicit wharf and custom
    // overrides. Middle distance keeps the cheap roof/shell path.
    const phaseFronts=typeof opts.phaseFronts==='function'?!!opts.phaseFronts(list):opts.phaseFronts!==false
    const phaseMid=phaseFronts&&(typeof opts.phaseMid==='function'?!!opts.phaseMid(list):opts.phaseMid===true)
    const site=L[(opts.prefix||'uptownLots')+id]={
      survey:true,surveyExtras:Boolean(opts.after),
      phased:phaseFronts,phaseMid,
      label:(opts.label||'Uptown')+' · '+id,lon,lat,north:G.theta/G.radians,w:max(1,x1-x0),depth:max(1,z1-z0),
      h:H+35,bins:list.map(o=>o.id),absoluteY:true,
      init(k,b){
       site.nearRange=(typeof opts.nearRange==='function'?opts.nearRange(k,b,list):opts.nearRange)??(k.eco?52:76)
       site.midRange=(typeof opts.midRange==='function'?opts.midRange(k,b,list):opts.midRange)??(k.eco?221:301)
       const solids=[]
       site.ignoreBins=[]
       opts.access?.(k,b,site)
       if(opts.uptown&&window.AstorRow&&list.some(o=>window.AstorRow.has(o.id))){
         site.walls=[]
         delete site.walk
         const treads=window.UptownSteps(site)
         for(const item of list)if(window.AstorRow.has(item.id)&&!k.originalPortals?.byBin(item.id))
            window.AstorRow.attach(k,site,b,item.id,ring(k.cityRows.get(item.id)[10]),treads)
       }
       for(const rec of list){
         const row=k.cityRows.get(rec.id)
         let p=k.originalPortals?.byBin(rec.id)??opts.portal?.(k,rec,row)
         if(opts.uptown)p=shopWithLobby(k,p)
         if(p){
           ;(k.retainPortals??=new Set()).add(rec.id)
           opts.enter?.(k,p)
         }
         if(!p&&!row[12]?.length)continue
         site.ignoreBins.push(rec.id)
         solids.push({rec,p,shape:b.members[rec.id]||ring(row[10]),holes:row[12].map(ring)})
       }
       if(solids.length)site.block=(x,z)=>{
         x+=b.x;z+=b.z
         for(const {rec,p,shape,holes} of solids){
           if(x<=rec.x0||x>=rec.x1||z<=rec.z0||z>=rec.z1)continue
           if(p){
             const X=x-p.x,Z=z-p.z
             const u=X*p.c-Z*p.s,v=X*p.s+Z*p.c
             if(v>=-p.depth&&v<=.16&&abs(u)<p.w*.5-.145)continue
           }
           if(G.contains(shape,x,z)&&!holes.some(h=>G.contains(h,x,z)))return true
         }
         return false
       }
      },
      build(k,b,lod=0){neighborhood(k,b,list,lod,opts,lod===0?phaseFronts:lod===1&&phaseMid)}
    }
 }
 for(let list of cells.values())group(list)
}
// Transfer dedicated 125th Street shells only after the survey split so
// the numbering of every other uptown walk and storefront stays stable.
const museumBins=new Set([...(L.studioMuseum?.bins||[]),...(L.harlemKoch?.bins||[])])
blocks({uptown:true,excludeBins:museumBins,nearRange:(k,b,sites)=>sites.length>=13?(k.eco?36:53):(k.eco?45:68),midRange:k=>k.eco?185:251})
window.CitySurvey=Object.assign(neighborhood,{register:blocks})
for(const opts of window.registerSurveys||[])blocks(opts)

// The custom upper sheet is made in place, with continuous metre UVs
// across the lintels, side returns and shop cutouts. Upper casts and room
// glass share the city optical materials with the unaltered south blocks.
function neighborhood(k,b,list,lod,opts={},phaseFronts=false){
 const T=k.T,{walls,roof,roofs}=k.shared.cityAssets
 const near=lod===0,far=lod===2,H=k.height
 const P=[],N=[],UV=[],style=[],profile=[],idx=[],colors=[],mitre=[]
 const Q=[],norm=[],V=[],C=[],indices=[],shade=new T.Color()
 const lots=[],fronts=[],rp=new Set()
 function layer(name,m,points,normals,tex,ids,tints,faces){
    if(!ids.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    if(far){
      g.setAttribute('normal',new T.Int8BufferAttribute(normals,3,true))
      g.setAttribute('color',new T.Uint8BufferAttribute(tints,3,true))
      g.setAttribute('mitre',new T.Uint16BufferAttribute(mitre,4))
    }else{
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
      if(faces){
        g.setAttribute('profile',new T.Float32BufferAttribute(profile,4))
        g.setAttribute('style',new T.Float32BufferAttribute(style,4))
      }else g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    }
    g.setIndex(ids);g.computeBoundingSphere()
    const mesh=new T.Mesh(g,m)
    mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=!far;mesh.matrixAutoUpdate=false
    k.parent.add(mesh)
    return g
 }
 const cap=(rings,y,seed,bin)=>{
   const points=rings.map(p=>p.map(([x,z])=>new T.Vector2(x,z)))
   const tris=T.ShapeUtils.triangulateShape(points[0],points.slice(1))
   const off=far?P.length/3:Q.length/3
   k.roofTones.get(shade,bin,seed)
   for(const pts of points)for(let {x,y:z} of pts){
     if(far){
       P.push(x,y,z);N.push(0,127,0);mitre.push(0,0,0,0)
       colors.push(round(shade.r*255),round(shade.g*255),round(shade.b*255))
     }else{
       Q.push(x,y,z);norm.push(0,1,0);V.push(x,z);C.push(shade.r,shade.g,shade.b)
     }
   }
   for(let [i,j,r] of tris)(far?idx:indices).push(off+r,off+j,off+i)
 }
 for(const rec of list){
   const {id,x:cx,z:cz,x0,x1,z0,z1}=rec
   const [bin,cm,type,raw,year,floors,gcm,landuse,kind,address,contour,sides,voids,styleName,mat,,survey]=k.cityRows.get(id)
   const variant=opts.palette?.(bin)??window.CityStyle?.palette(bin,type,raw)??raw
   const shape=ring(contour),holes=voids.map(ring),base=H(cx,cz),seed=bin%65536
   const g=gcm*.01,steps=[],height=survey?.length?max(...survey.map(v=>v[0]))*.01:cm*.01
   const lot={x0,z0,x1,z1,base,h:height,year,type,mat,id,shape,holes,address}
   if(opts.dedicatedRoof?.has(bin))lot.dedicatedRoof=true
   const room=near?k.portals?.byBin(id):null
   const porch=!far&&opts.uptown&&!room&&window.AstorRow?.has(id)?window.AstorRow.draw(k,lot,lod):null
   const level=y=>max(1,round(1+(y-g)*(floors-1)/max(1,height-g)))
   const initial=survey?.length?min(...survey.map(v=>v[0]))*.01:height
   steps.push({lo:0,hi:initial,plans:[shape,...holes]})
   if(survey)for(const [top,p,inn,low] of survey){
     if(!low||top<=low||top*.01<=initial+.001)continue
     // Keep the visible outer skyline. Intermediate deck caps at distant
     // range still use the actual outline and the measured surface colour.
     steps.push({lo:low*.01,hi:top*.01,plans:[ring(p),...inn.map(ring)]})
   }
   let width=0
   const palette=window.CityPalette[variant]??0x985f48
   const body=new T.Color(palette),red=round(body.r*255),green=round(body.g*255),blue=round(body.b*255)
   const match=(x,z,nx,nz,w)=>{
     let best=1.681,flag=-1
     for(let i=0;i<sides.length;i++)if(sides[i]>=0){
        const [u,v]=shape[i],[U,V]=shape[(i+1)%shape.length],dx=U-u,dz=V-v,len=hypot(dx,dz)
        if(len<1.48||dx*nz-dz*nx<len*.983)continue
        const l=(x-u)*nz-(z-v)*nx
        if(l<-.22*w||l>len+w*.22)continue
        const d=abs((x-u)*nx+(z-v)*nz)
        if(d<best){best=d;flag=sides[i]}
     }
     return flag
   }
   for(const {lo,hi,plans} of steps){
     const span=hi-lo,top=base+hi,upper=lo>.01
     if(span<.09)continue
     const size=abs(area(plans[0]))
     if(abs(hi-height)<.016&&size>width){
       lot.roof=plans[0];lot.roofHoles=plans.slice(1);width=size
     }
     cap(plans,top,seed,bin)
     // Match CityGeometry's window addresses on all tiers and through
     // door cuts. The survey's far silhouette retains its own format.
     let perimeter=0
     for(let j=0;j<plans.length;j++){
       const p=plans[j]
       if(j&&area(p)<0)p.reverse()
       for(let i=0;i<p.length;i++){
         const [x,z]=p[i],[X,Z]=p[(i+1)%p.length],dx=X-x,dz=Z-z,w=hypot(dx,dz)
         if(w<.027)continue
         const nx=-dz/w,nz=dx/w,mx=(X+x)*.5,mz=(Z+z)*.5
         const start=base+lo
         let bottom=upper?start:min(base-.36,H(x,z)-.28,H(X,Z)-.28)
         if(!upper)for(let j=7.5;j<w;j+=7.5)bottom=min(bottom,H(x+j*nz,z-j*nx)-.285)
         if(far){
           const q=P.length/3,a=min(65535,round(w*512)),d=min(65535,round((top-bottom)*512))
           P.push(x,bottom,z,X,bottom,Z,X,top,Z,x,top,z)
           mitre.push(0,0,a,d,a,0,0,d,a,d,0,0,0,d,a,0)
           const u=round(nx*127),v=round(nz*127)
           for(let j=0;j<4;j++){N.push(u,0,v);colors.push(red,green,blue)}
           idx.push(q,q+1,q+2,q,q+2,q+3)
           continue
         }
         const street=j?-1:!upper?sides[i]:lo<24&&w>2.34&&span>2.12?match(mx,mz,nx,nz,w):-1
         const front=street>=0?2:street===-1?1:0
         let count=upper?1+clamp(level(hi)-level(lo),max(1,round(span/4.8)),max(1,floor(span/2.4))):level(hi)
         let y=start,head=upper?0:min(g,span)
         const has=room&&!upper&&!j&&abs(room.edgeX-mx)<.034&&abs(room.edgeZ-mz)<.034
         if(!upper&&front===2){
           y=has?room.base:min(H(mx+.22*nx,mz+.22*nz),top-.75)
           bottom=min(bottom,y-.286)
           const pitch=clamp((span-g)/max(1,count-1),2.55,4.92)
           head=base+min(g,span)-y
           while(count>1&&head<2.68){count--;head+=pitch}
           while(head>6.15&&head>pitch+2.7){count++;head-=pitch}
           head=clamp(head,min(2.6,top-y),top-y)
         }
         const rise=top-y
         const column=perimeter&1023,storey=upper?level(lo)-1:level(hi)-count
         perimeter+=Math.ceil(w/1.26)
         const keyed=variant+(column+1024*(storey&255))/524288
         function quad(a,d,bottom,roof){
           if(d-a<.001||roof-bottom<.001)return
           const q=P.length/3,u=x+a*nz,v=z-a*nx,U=x+d*nz,V=z-d*nx
           P.push(u,bottom,v,U,bottom,V,U,roof,V,u,roof,v)
           UV.push(a,bottom-y,d,bottom-y,d,roof-y,a,roof-y)
           for(let h=0;h<4;h++){
              N.push(nx,0,nz);profile.push(type,w,rise,count);style.push(seed,keyed,front,head)
           }
           idx.push(q,q+1,q+2,q,q+2,q+3)
         }
         if(has){
           const left=w*.5+room.offset-room.w*.5+.012,right=left+room.w-.024
           quad(0,left,bottom,top);quad(right,w,bottom,top)
           quad(left,right,bottom,room.y-.015);quad(left,right,room.y+room.head-.018,top)
           rp.add(id);lot.room=room
         }else quad(0,w,bottom,top)
         if(front!==2||w<1.62||rise<2.27||porch?.front(mx,mz))continue
         const crown=hi<height-.063&&steps.some(q=>abs(q.lo-hi)<.067&&q.plans[0].some(([u,v],m)=>{
            const [U,V]=q.plans[0][(m+1)%q.plans[0].length]
            return abs((u-mx)*nx+(v-mz)*nz)<.396&&abs((U-mx)*nx+(V-mz)*nz)<.396&&
              min(w*.5,(U-mx)*nz-(V-mz)*nx)-max(-w*.5,(u-mx)*nz-(v-mz)*nx)>w*.38
         }))
         fronts.push({x:mx,z:mz,w,ry:atan2(nx,nz),id,seed,year,type,variant,column,storey,base:y,h:rise,ground:head,floors:count,
            address,kind,landuse,style:styleName,mat,room:has?room:null,upperOnly:upper,skipCrown:crown,
            street:k.world?.plan?.streets?.[street]||'',front,side:1})
       }
     }
   }
   if(room&&!rp.has(id))throw Error('Unmatched door at '+id)
   lots.push(lot)
 }
 const skin=layer('Uptown elevations',far?k.pigments:walls,P,N,UV,idx,colors,true)
 if(far){opts.after?.(k,lots,false,lod);return}
 layer('Uptown roof decks',roof,Q,norm,V,indices,C,false)
 if(roofs&&skin){
   const holder=new T.Group();k.parent.add(holder)
   roofs.tile(lots,holder,near?0:1)
   skin.addEventListener('dispose',()=>roofs.dispose(holder))
 }
 let remaining=k.eco?77:139
 function frontage(f){
   if(!near&&f.w<3.51)return
   k.group(0,f.base,0,0,()=>{
     if(opts.custom?.(k,f,near))return
     if(near&&!f.upperOnly)CityShops(k,f)
     ;(opts.dress||dress)(k,f,near)
     if(!near)return
     if(f.type===4||f.type===6||f.type===7)CityOffices(k,f)
     else if(opts.uptown){
       const cost=min(56,max(f.floors-1,0)*window.CityBays(f.type,f.w,f.seed,2))
       const standard=!!f.room||f.type===8||!!window.CityStyle?.verified?.(f.id,f.w,2,f.ry)||
         (!f.upperOnly&&remaining>0&&f.w>2.74&&(f.type!==5||f.floors<7))
       if(standard){CityUpper(k,f);remaining-=cost}
       else quietUpper(k,f)
     }else CityUpper(k,f)
     if(!opts.dress){window.HamiltonHeights?.(k,f);window.WashingtonHeights?.(k,f)}
   })
   if(f.room&&opts.room?.(k,f.room,f)!==true)k.portals.build(f)
 }
 // A portal and its front must remain in the same local frame, and the
 // close shell must only appear once all its room cuts and props exist.
 // The city kit runs the exact same sequence for synchronous builds.
 function accents(){opts.after?.(k,lots,near,lod)}
 if(phaseFronts&&k.phases){
   if(near||opts.prepareMid===true||typeof opts.prepareMid==='function'&&opts.prepareMid(list))CityShops.prepare?.(k,fronts)
   opts.phasePrepare?.(k,near,list,fronts)
   // Never yield between an aperture and its actual room. Pre-existing
   // custom passes keep their established grouping and callback order.
   const width=near&&opts.phaseFronts===undefined?1:3
   for(let i=0;i<fronts.length;i+=width)k.phases(function shopfronts(){
     for(let j=i;j<Math.min(i+width,fronts.length);j++)frontage(fronts[j])
   })
   k.phases(accents)
 }else{
   for(const f of fronts)frontage(f)
   accents()
 }
}

// Additional setbacks and repeated apartment wings use a low-polygon
// casing. The curtain and sash shader stays continuous on every floor.
// Keep the richer cast-iron and carved rowhouse model on distinctive fronts.
const ledge=[.185,.196,.172,.147,0,.224,0,0,.173,.39]
const arch=[.86,.847,.864,.875,0,.822,0,0,.84,.78]
const opening=[.777,.495,.526,.746,0,.637,0,0,.51,.65]
function quietUpper(k,f){
 const {type,w,seed,h,ground:g,year}=f
 const m=f.floors-1
 if(m<=0||!opening[type])return
 const n=window.CityBays(type,w,seed,2),bw=w/n,fh=(h-g)/m
 if(!(n>0)||bw<1.36||fh<2.24||fh>6.014)return
 const cap=k.eco?11:24,post=year>=1947
 const tone=post?0x9b9b94:[0xa49077,0xc9beaf,0xb59877,0xc0b6a1][seed%4]
 const W=min(bw-.09,bw*opening[type]+.166),B=k.box
 k.front(f,()=>{
   for(let i=0;i<min(m,max(1,floor(cap/n)),4);i++){
     const sill=g+fh*(i+ledge[type]),head=g+fh*(i+arch[type])
     if(n>cap){
       B(0,sill-.067,.064,w-.017,.133,.196,tone)
       break
     }
     for(let j=0;j<n;j++){
       const u=(j+.5)*bw-w*.5
       B(u,sill-.054,.077,W,.103,.201,tone)
       if(i===0&&!post){
         B(u,head+.097,.096,W+.074,.174,.232,tone)
         if(!k.eco&&!f.upperOnly)for(let s of S)B(u+s*(W*.5-.036),(sill+head)*.5,.048,.089,head-sill,.162,tone)
       }
     }
   }
 })
}

// Decorative work developed for the uptown stock. Coping silhouettes stay
// through middle range. Near relief only fills blank spandrels or setbacks.
const lib=new WeakMap()
function relief(k){
 const key=k.shared,T=k.T
 if(lib.has(key))return lib.get(key)
 const pieces=[],M=new T.Matrix4(),s=new T.Vector3()
 const tex=k.tex(512,512,c=>{
   function strip(x,y,w,h){
     const g=new T.PlaneGeometry(),uv=g.attributes.uv
     for(let j=0;j<4;j++)uv.setXY(j,(x+1+(w-2)*uv.getX(j))/512,1-(y+1+(h-2)*(1-uv.getY(j)))/512)
     pieces.push(g)
   }
   for(let j=0;j<8;j++){
     const y=j*54
     strip(0,y,512,54)
     const deep=['#693d32','#49352d','#695748','#564c3d','#664338','#464538','#835748','#492f28'][j]
     const light=['#c7956e','#cb916b','#dfccab','#d7c7a3','#bb926a','#a4a28c','#c6855a','#b38a71'][j]
     c.fillStyle=deep;c.fillRect(0,y,512,54)
     c.fillStyle=light;c.fillRect(0,y+3,512,3);c.fillRect(0,y+47,512,4)
     for(let i=0;i<12;i++){
       c.save();c.translate((.5+i)*512/12,y+26)
       for(let q of [0,1]){
         c.fillStyle=q?light:'#1b1716'
         c.strokeStyle=q?light:'#1b1716'
         c.lineWidth=j===5?4:2.4
         c.translate(-1.4,-1.8)
         if(j===5||j===7||j===3){
            c.save();c.rotate(j===3?PI/4:0);c.strokeRect(-11,-11,22,22)
            c.fillRect(-5,-5,10,10);c.restore()
         }else{
            c.beginPath();c.arc(0,0,17,0,Tau);c.stroke()
            for(let n=0;n<6+j;n++){
              c.rotate(Tau/(6+j));c.beginPath()
              c.ellipse(0,9,2.9,6.121,0,0,Tau);c.fill()
            }
         }
       }
       c.restore()
     }
   }
   c.fillStyle='#373332';c.fillRect(0,432,512,80)
   c.fillStyle='#dfceae';c.font='bold 54px Georgia';c.textAlign='center'
   for(let j=0;j<10;j++){
     strip(j*51,432,51,80)
     c.fillText(String(j),j*51+25,490,47)
   }
 })
 const material=new T.MeshStandardMaterial({map:tex,roughness:.731})
 const tile=(i,x,y,z,w,h)=>{
   M.makeScale(w,h,1);M.setPosition(x,y,z);k.add(pieces[i],material,M)
 }
 lib.set(key,tile)
 return tile
}
function dress(k,b,near){
 const {w,h,type,seed,variant,kind,year,room,style,address,ground:g,upperOnly:upper}=b
 if(w<2.712||h<2.94||w>169)return
 const B=k.box,doc=window.CityStyle?.lookup(b.id),family=doc?.suite?doc.motif:seed
 const row=type===2&&w<10.2,school=/^W/.test(kind),factory=/^[EFG]/.test(kind)
 const deco=/Deco|Moderne/i.test(style)||year>=1927&&year<=1940
 const church=type===8&&/^M/.test(kind),estate=/^D/.test(kind)&&year>1945&&year<1981
 const gothic=/Gothic|Medieval/.test(style)||school&&year<1936||church&&year<1941
 const modern=type===5||type===6||type===7||year>1961&&!style
 const rust=/Brownstone/.test(b.mat)||variant>=24&&variant<=27
 const stone=window.CityPalette[variant]||0x987459
 const pattern=school?2:factory?5:rust?family%2:gothic?3:deco?5:2+family%6
 const trim=window.CityStyle?.trim(b.id,doc,variant)||(rust?0xa27158:modern?0x94938a:[0xbcae9b,0xb0927f,0xc9b799,0x907461][family%4])
 const dark=modern?0x42474b:rust?0x633f34:0x67594b
 const n=window.CityBays(type,w,seed,2),bay=w/n,m=w*.5,lvl=b.floors-1,pitch=lvl?(h-g)/lvl:0
 const ref=window.CityStyle?.verified?.(b.id,w,2,b.ry)
 const W=ref?.n||n,d=w/W
 const course=min(h-.312,g+.389)
 k.front(b,()=>{
   if(!b.skipCrown){
      const drop=modern?.159:gothic?.394:deco?.312:.267
      // Keep the stone seat above the painted undercourse on the
      // Washington Heights Deco rows, including the underside in raking light.
      B(0,h-drop*.402,.121,w-.029,drop,.377,modern?dark:trim)
      if(!modern&&w>4&&near){
        B(0,h-.113,.348,w-.033,.082,.191,trim)
        if(gothic||deco||factory&&!upper){
          let n=max(2,min(7,floor(w/5.061)))
          for(let j=0;j<=n;j++){
            const x=(w-.757)*(j/n-.5)
            B(x,h-.091,.116,.577,.815,.418,stone)
            B(x,h+.352,.168,.661,.118,.569,trim)
            if(deco)B(x,h+.473,.149,.419,.139,.331,trim)
          }
        }
      }
   }
   if(!upper){
     if(near&&!modern&&course>g+.2){
        const tile=relief(k)
        const count=clamp(round(w/5.139),1,k.eco?3:7)
        for(let j=0;j<count;j++)tile(pattern,(j+.5)*w/count-m,g+.259,.452,w/count-.064,min(.318,pitch*.089||.233))
     }
     if(!near||school||church)B(0,g+.112,.173,w-.022,.198,.409,modern?dark:trim)
     if(near&&!room&&g>3.076&&w>3.692){
        const no=String(parseInt(address,10))
        if(no!=='NaN'&&no.length<=5){
          const tile=relief(k)
          const u=(seed%2===1?-1:1)*(m-.348)
          B(u,2.236,.235,.116*no.length+.105,.244,.478,trim)
          for(let i=0;i<no.length;i++)tile(8+Number(no[i]),u+.107*(i+.5-no.length*.5),2.234,.477,.111,.189)
        }
     }
   }
   if(pitch<2.3||pitch>5.67||d<1.461||!lvl)return
   if((deco||gothic||estate||school||modern&&h>23)&&W>=3){
      const count=modern?min(7,floor(W/2)):min(6,max(2,round(W/3)))
      const side=deco||school
      for(let i=0;i<=count;i++){
        // Leave a reveal beside the office glazing's metal end mullion.
        const margin=type===4||type===6||type===7?.214:.192
        const x=clamp(d*round(i*W/count)-m,-m+margin,m-margin)
        B(x,(h+g)*.5,.211,side?.255:.152,h-g-.215,.287,side?trim:stone)
        if(near&&!k.eco){
          B(x,h-.453,.321,.376,.408,.284,trim)
          if(side){
            B(x,(h+g)*.5,.386,.074,h-g-.453,.079,stone)
            B(x,g+.408,.322,.396,.31,.218,trim)
          }
        }
      }
   }
   if(!near)return
   if(row&&lvl>1&&year<1935&&!upper){
     const ornate=/Queen Anne|Romanesque|Renaissance|Beaux/.test(style)
     const y=g+pitch+.251
     for(let j=0;j<W;j++){
       const u=d*(j+.5)-m,D=min(1.3,d*.78)
       B(u,y,.289,D,.255,.242,trim)
       if(ornate||family%3===0){
         B(u,y,.414,D*.672,.174,.049,dark)
         B(u,y,.457,.17,.17,.069,trim,0,0,PI*.25)
         for(let s of S)B(u+s*D*.418,y,.409,.091,.274,.093,stone)
       }
     }
   }
   if(!row&&!modern&&lvl>2&&year<1946){
     const y=g+pitch*(deco?lvl-1:1)+.192
     const tile=relief(k)
     for(let j=0;j<W;j+=max(1,ceil(W/13))){
       const u=d*(j+.5)-m
       if(j===0||j===W-1||gothic||deco||j%2===family%2){
         B(u,y,.343,min(1.314,d*.718),.317,.222,trim)
         tile(pattern,u,y,.459,min(1.227,d*.665),.227)
       }
     }
   }
 })
}


// Decorative elements shared by the four independent buildings.
const ornaments=new WeakMap()
function art(k){
 const key=k.shared
 if(ornaments.has(key))return ornaments.get(key)
 const {T}=k,B=k.box,R=k.rod
 const shared=window.HamiltonHeights?.gothic(k)
 const matrix=new T.Matrix4(),norm=new T.Vector3()
 const amber=new T.MeshBasicMaterial({color:0xffdc95})
 const day=new T.MeshBasicMaterial({color:0xfff2d3})
 const cache=new Map(),names=new Map()
 function cone(x,y,z,r,h,t,m,n=12){
   const id=n+':'+t
   if(!cache.has(id))cache.set(id,new T.CylinderGeometry(t,1,1,n))
   k.add(cache.get(id),m,matrix.makeScale(r,h,r).setPosition(x,y+h*.5,z),Tau*r,h)
 }
 function band(x,y,z,w,r,t,h,m,n=14,point=true){
   let X=x-r,Y=y
   for(let i=1;i<=n;i++){
     const u=2*i/n-1,F=abs(u)
     const p=x+r*u,q=y+t*(point?sqrt(max(0,1-F))*(1+.453*F):sqrt(max(0,1-u*u)))
     B((p+X)*.5,(q+Y)*.5,z,hypot(p-X,q-Y)+.043,h,w,m,0,0,atan2(q-Y,p-X))
     X=p;Y=q
   }
 }
 function sign(text,x,y,z,width,h,col='#d9c99f',back='#24252a',a=0){
   const id=text+col+back
   if(!names.has(id)){
     const map=k.tex(width>6?1024:512,96,(c,w,h)=>{
       c.fillStyle=back;c.fillRect(0,0,w,h)
       c.font='bold 65px Georgia';c.fillStyle=col;c.textAlign='center'
       const wid=c.measureText(text).width
       c.scale(w*.93/wid,1);c.fillText(text,wid/.93*.5,71)
     })
     names.set(id,new T.MeshStandardMaterial({map,roughness:.725}))
   }
   k.plane(x,y,z,width,h,names.get(id),a)
 }
 function label(i,x,y,z,w,h,a=0,glow=false){
   if(shared)shared.paint(i,x,y,z,w,h,a,glow)
   else B(x,y,z,w,h,.064,sky,a)
 }
 let rose
 function oculus(x,y,z,d,a=0,illuminated=false){
   if(!rose){
     const map=k.tex(512,512,c=>{
       const rng=k.rng(7366),C=['#38508e','#2d3962','#77373e','#992c33','#70849e','#4a769b','#d2b372']
       c.translate(256,256)
       c.beginPath();c.arc(0,0,254,0,Tau);c.clip();c.fillStyle='#27233b';c.fillRect(-256,-256,512,512)
       for(let j=0;j<18;j++){
          c.save();c.rotate(Tau*j/18)
          for(let l=0;l<55;l++){
            c.fillStyle=C[floor(rng()*C.length)]
            c.fillRect(39+rng()*194,-21+rng()*37,9+rng()*12,6+rng()*11)
          }
          c.strokeStyle='#d4c9b1';c.lineWidth=8
          c.beginPath();c.ellipse(144,0,68,22,0,0,Tau);c.stroke()
          c.strokeStyle='#837663';c.lineWidth=4
          c.beginPath();c.arc(227,0,17,0,Tau);c.stroke()
          c.restore()
       }
       for(let r of [38,63,215,245]){
         c.beginPath();c.arc(0,0,r,0,Tau);c.lineWidth=12;c.strokeStyle='#ded3b8';c.stroke()
       }
       c.fillStyle='#b05937';c.beginPath();c.arc(0,0,24,0,Tau);c.fill()
     })
     rose=[new T.MeshStandardMaterial({map,alphaTest:.49}),new T.MeshBasicMaterial({map,alphaTest:.49})]
   }
   k.plane(x,y,z,d,d,rose[+illuminated],a)
 }
 const result={cone,band,sign,label,oculus,day,amber,get rock(){return shared?.stone||granite}}
 ornaments.set(key,result)
 return result
}
const naveY=38.912,X0=-14.52,door=16.351
function churchFloor(x,z){
 const dx=abs(x-X0)
 if(x< -31.59||x>-.36||z>23.11||z< -43.06)return null
 if(x< -29.11)return abs(z-door)<3.371?naveY-.144*(8-floor((x+31.59)/.31)):null
 if(z< -29.24&&dx<=5.186)return naveY+min(4,1+floor((-29.24-z)/.347))*.149
 return naveY
}
function churchSolid(x,z){
 const dx=abs(x-X0)
 if(z>44.572||z< -45.68||x< -30.096||x>30.11)return false
 if(x>-.24)return x<12.22&&z>12.55&&z<26.98||x>12.22&&z>=21.22&&z<=27.04||x<7.82&&z>24.03
 if(x< -28.033)return x> -29.31&&abs(z-door)>1.237||x> -30.057&&abs(abs(z-door)-7.536)<1.755
 if(z>=22.616||z< -42.461||x>-.937)return true
 if(z>=7.349)return x> -1.742&&abs(z-door)<2.48||z<8.299&&dx>3.916
 if(z< -29.19)return dx>=4.978||z< -37.214
 if(dx>12.911)return true
 if(dx>8.643&&dx<9.932&&abs((z-7.86)/7.48-round((z-7.86)/7.48))<.114)return true
 if(dx>1.571&&dx<7.847){
   if(z< -26.919||z>5.831)return false
   const j=round((z+26.49)/1.218)
   return j!==12&&abs(z+26.49-1.218*j)<.448
 }
 return false
}
L.riversideChurch={label:'Riverside Church',bins:['1081792','1081791'],ignoreBins:['1081792'],absoluteY:true,
 lon:-73.96289668745762,lat:40.811978146075916,north:28.88,w:68,depth:180,h:157,nearRange:108,midRange:709,walk:churchFloor,block:churchSolid,
 phased:true,phaseMid:true,
 build(k,b,lod=0){
   const draw=()=>k.group(b.x,0,b.z,b.ry,()=>riverside(k,lod))
   if(lod<2&&window.HamiltonHeights?.prepare)window.HamiltonHeights.prepare(k,draw,{stone:false})
   else draw()
 }}
function riverside(k,lod){
 const B=k.box,R=k.rod,P=k.plane,near=!lod,fine=near&&!k.eco,far=lod===2
 const {cone,band,sign,label,oculus,amber,day}=art(k)
 const ashlar=near?k.finish('limestone'):lime
 function mass(x,z,w,d,base,top,m=ashlar){B(x,(base+top)*.5,z,w,top-base,d,m)}
 // Nave and chancel. The masonry extends down past the Riverside Drive grade.
 mass(X0,-18.725,29.08,54.161,near?69.096:33.4,73.435)
 mass(X0,door,29.033,18.126,near?49.307:33.406,74.516)
 mass(X0,34.32,29.143,20.091,33.409,69.857)
 mass(X0,door,21.14,20.694,73.946,145.51)
 mass(X0,door,19.096,18.919,145.21,151.836)
 mass(X0,door,15.132,15.32,151.181,154.031)
 // Claremont cloister, southern chapel and Martin Luther King Jr wing.
 mass(5.966,19.717,12.536,14.428,33.911,49.62)
 mass(4.261,36.694,6.875,19.869,33.94,46.469)
 mass(21.13,24.133,18.116,5.807,32.823,48.966)
 mass(-7.562,67.166,42.885,44.801,32.917,50.651)
 mass(-5.867,67.182,39.977,44.619,50.327,71.832)
 mass(-12.74,49.853,17.016,9.016,71.699,77.489)
 mass(.988,82.205,18.445,10.665,71.719,77.449)
 B(-5.867,71.896,67.141,40.408,.164,44.702,steel)
 B(X0,69.92,34.381,28.461,.154,19.742,slate)
 B(X0,73.611,-18.562,28.089,.37,53.566,granite)
 for(let s of S){
   B(X0+5.932*s,78.844,-18.198,15.786,.317,51.962,slate,0,0,-s*.719)
   B(X0+4.826*s,80.273,34.26,9.913,.201,18.147,slate,0,0,-s*.31)
   for(let t of S){
     const x=X0+9.511*s,z=door+9.461*t
     mass(x,z,3.235,3.209,73.625,153.197)
     cone(x,153.196,z,1.924,4.089,.017,lime,4)
   }
 }
 cone(X0,154.021,door,8.39,3.146,.053,slate,8)
 mass(X0,-18.536,23.82,50.619,73.35,79.004,lime)
 mass(X0,-18.535,11.137,50.617,78.882,81.454,lime)
 mass(X0,34.061,18.301,19.6,69.424,80.09)
 if(far)return
 function spire(x,y,z,r,h,m){
   B(x,y+.318*h,z,r*1.574,h*.635,r*1.574,m)
   B(x,y+.552*h,z,r*1.869,r*.504,r*1.861,cream)
   cone(x,y+.633*h,z,r*1.056,h*.38,.018,m,4)
 }
 // The belfry stages progress from broad paired windows to tighter groups
 // of three, four and five openings. Recesses, louvers and colonnettes
 // remain geometry even as the visual detail of the glazing falls away.
 for(let q=0;q<4;q++)k.group(X0,0,door,q*half,()=>{
   for(let [y,h,n,z] of [[74.173,11.636,2,10.601],[85.891,14.779,3,10.598],
      [100.744,13.483,3,10.604],[114.301,12.751,4,10.593],[127.158,18.082,5,10.597],[145.37,6.618,6,9.579]]){
      // East/west faces are 20cm inset relative to the wall datum.
      const Z=z+(q%2===0?-.187:0),d=14.629/n
      B(0,y+.331,Z+.134,18.63,.439,.657,cream)
      B(0,y+.684,Z+.214,18.83,.153,.813,lime)
      for(let j=0;j<n;j++){
        const u=(j+.5)*d-7.3145
        B(u,y+h*.474,Z+.079,d-.384,h*.797,.211,slate)
        B(u-d*.5,y+h*.49,Z+.316,.357,h*.883,.698,cream)
        if(near&&h>9){
          for(let s of S)B(u+s*(d-.58)*.5,y+h*.473,Z+.258,.176,h*.836,.331,lime)
          band(u,y+h*.718,Z+.304,.38,d*.45,h*.153,.17,cream,9)
        }
        if(n>=5){
          for(let f=0;f<(near?15:6);f++)B(u,y+h*(.13+.658*f/(near?15:6)),Z+.199,d-.492,.18,.336,steel,0,.553)
        }else{
          label(3,u,y+h*.453,Z+.211,d-.41,h*.721)
          B(u,y+.362*h,Z+.283,d-.261,.364,.32,lime)
          if(near)B(u,y+h*.414,Z+.256,.167,.665*h,.252,cream)
        }
      }
      for(let s of S){
        B(s*7.534,y+h*.5,Z+.074,.723,h,1.257,lime)
        B(s*8.265,y+h*.5,Z+.269,.347,h,1.566,cream)
        B(s*9.709,y+h*.5,Z+.514,.538,h,1.034,lime)
        B(s*9.722,y+h*.053,Z+.56,.976,.327,1.315,cream)
        spire(s*8.061,y+.048*h,Z+1.033,.397,3.679,cream)
      }
   }
   B(0,145.424,10.478,21.652,.791,1.647,cream)
   for(let i=-4;i<=4;i++)spire(i*1.824,151.208,9.48,.519,i%2?2.156:3.496,lime)
   if(near){
     for(let s of S)for(let j=0;j<5;j++)B(8.693*s,89.742+j*12.927,11.044,.418,9.665,.881,cream)
     for(let j=-13;j<=13;j++)B(.684*j,84.691,11.41,.159,1.54,.241,cream)
     B(0,85.452,11.441,19.153,.201,.357,cream)
     B(0,83.763,11.088,19.694,.438,1.453,lime)
   }
 })
 // Five high bays, with three levels of glazing on either side.
 for(let s of S){
   if(near){
      mass(X0+s*14.136,-18.616,.811,53.912,33.271,69.242)
      if(s===1)mass(X0,-45.212,28.927,.748,33.65,69.156)
      if(s===1)mass(X0+14.102,door,.738,18.715,33.46,49.546)
   }
   k.group(X0+s*14.553,0,-10.861,s*half,()=>{
     for(let j=-2;j<=2;j++){
       const x=j*7.469
       for(let y of [41.096,52.523,56.406,71.279])B(x,y,.11,7.496,.194,.421,cream)
       for(let t of S){
         label(12+(j+3)%4,x+1.328*t,46.693,.068,2.516,9.336)
         label(12+(j+6)%4,x+1.313*t,62.327,.073,2.496,10.841)
         if(near){
           label(3,x+1.336*t,54.522,.067,2.343,2.958)
           B(x+2.733*t,55.924,.31,.207,29.026,.619,cream)
         }
       }
       oculus(x,68.346,.201,3.915)
       if(near){
         band(x,65.047,.362,.521,2.887,5.346,.311,cream,12)
         band(x,48.184,.364,.523,2.887,3.846,.293,lime,12)
         B(x,47.084,.209,.256,10.233,.419,cream)
         B(x,61.55,.21,.234,9.699,.412,cream)
         for(let u=-2;u<=2;u++)B(x+u*1.079,72.533,.143,.706,.736,.511,cream)
       }
     }
     for(let j=0;j<=5;j++){
       const x=(j-2.5)*7.469
       B(x,53.959,.496,1.139,37.531,1.336,ashlar)
       B(x,45.656,1.019,.974,18.797,1.911,ashlar)
       B(x,55.186,1.034,1.217,.286,2.247,cream,0,.347)
       B(x,71.648,.554,1.719,.622,1.839,cream)
       spire(x,72.154,.592,.78,5.936,cream)
       if(near){
          B(x,55.17,1.213,.282,32.058,.715,cream)
          for(let y of [41,50.493,58.723,66.717])B(x,y,.751,1.386,.317,1.613,cream)
       }
     }
   })
   k.group(X0+s*14.568,0,34.349,s*half,()=>{
     for(let j=-2;j<=2;j++){
       label(12+((j+3)%4),j*3.604,61.454,.058,2.694,12.893)
       label(3,j*3.6,50.419,.043,2.327,6.747)
       B(j*3.6+1.469,53.081,.223,.44,32.531,.552,lime)
     }
     B(0,54.382,.235,19.221,.383,.66,cream)
     B(0,69.656,.235,19.221,.352,.784,cream)
   })
 }
 k.group(X0,0,-45.834,PI,()=>{
    for(let i=-3;i<=3;i++){
      label(12+(i+5)%4,i*3.866,59.417,.039,2.941,17.333)
      B(i*3.867+1.776,54.285,.347,.483,35.267,.937,cream)
      spire(i*3.867+1.776,72.001,.312,.418,4.248,cream)
    }
    B(0,49.616,.345,29.116,.721,.897,cream)
    for(let s of S){
       B(s*8.046,39.642,.367,3.799,5.617,.382,walnut)
       band(s*8.046,41.367,.34,.839,2.28,3.478,.481,cream,12)
    }
 })
 // The west portal has concentric archivolts, a row of seven figure niches
 // and a circular rose over the two doors.
 k.group(-29.091,0,door,-half,()=>{
   B(0,35.521,-.672,17.893,6.782,1.416,ashlar)
   B(0,46.512,-.559,17.932,6.414,1.302,ashlar)
   for(let s of S){
      B(s*5.232,41.107,-.548,7.711,4.418,1.209,ashlar)
      B(s*7.511,52.476,.206,3.167,37.554,1.817,ashlar)
      B(s*6.387,52.352,.986,.475,37.708,.895,cream)
      spire(s*7.603,70.214,.148,1.172,8.874,cream)
      B(s*7.693,73.738,.04,3.497,.423,2.899,cream)
      label(3,s*7.558,56.716,1.136,1.369,7.163)
      if(near){
       // Swing the door leaves inward to leave the clear width unobstructed.
       B(s*1.403,41.07,-.826,.111,4.278,1.659,walnut)
       for(let j=0;j<4;j++){
         B(s*1.311,39.546+j*.981,-.737,.078,.809,1.416,oak)
         B(s*1.257,39.546+j*.981,-.737,.046,.702,1.337,walnut)
       }
       B(s*1.218,40.214,-1.366,.044,.543,.078,brass)
       // Project the inner stone jamb into the reveal, clear of the
       // ashlar return. The open leaves still set the minimum clear width.
       for(let j=0;j<3;j++)B(s*(1.479+j*.276),41.077,.107+j*.204,.243,4.342,.346,cream)
       for(let y of [39.764,46.112,50.523,62.856,70.145])B(s*7.512,y,.389,3.551,.433,2.322,cream)
       B(s*3.326,38.413,1.429,.599,1.942,2.416,granite)
       B(s*3.326,39.428,1.412,.79,.143,2.502,lime,0,.313)
       R(s*2.717,39.875,.113,s*2.717,38.634,2.443,.046,bronze)
       for(let j=0;j<3;j++)R(s*2.717,39.875-j*.618,.113+1.162*j,s*2.717,38.838-j*.618,.113+1.162*j,.031,bronze)
      }
   }
   for(let i=0;i<8;i++){
     let y=naveY-.144*(i+1)
     B(0,y-.24,(i+.5)*.31+.014,6.184,.48,.31,ashlar)
   }
   B(0,43.456,.177,4.619,.334,.8,lime)
   if(near)for(let q=0;q<5;q++)band(0,43.378,.242+.173*q,.447,1.437+.284*q,2.282+q*.404,.243,q%2?lime:cream,19)
   for(let i=-3;i<=3;i++){
      const x=i*1.397
      label(14,x,49.697,.221,1.174,3.462)
      cone(x,48.047,.467,.377,2.059,.414,cream,8)
      k.sphere(x,50.331,.449,.217,.271,.214,cream)
      spire(x,50.914,.347,.491,1.893,cream)
   }
   B(0,47.976,.411,10.685,.38,1.289,lime)
   B(0,52.126,.336,11.2,.329,1.041,cream)
   oculus(0,58.589,.241,10.748)
   for(let s of S){
     label(12,s*2.215,67.94,.181,3.773,6.853)
     B(s*4.86,66.651,.277,.32,9.039,.557,cream)
   }
   if(near){
     for(let j=0;j<2;j++)for(let i=0;i<32;i++){
       const a=i*PI/16,d=5.44+.31*j
       B(d*cos(a),58.589+d*sin(a),.489-.198*j,1.087,.343,.6,j?lime:cream,0,0,a+half)
     }
   }
   B(0,71.566,.26,18.627,.643,.834,cream)
 })
 // Cloister arcade and office wing. Close returns on the lower level.
 for(let q=0;q<4;q++){
   let w=q%2?43.986:39.827,n=q%2?12:11
   k.group(-5.867,0,67.182,q*half,()=>k.group(0,0,q%2?20.029:22.365,0,()=>{
     for(let j=0;j<n;j++){
       let x=(j+.5)*w/n-w*.5
       for(let f=0;f<5;f++)label(3,x,53.048+3.851*f,.056,2.229,2.717)
       B(x+w*.46/n,61.364,.185,.338,20.591,.511,cream)
       if(near){
         B(x,61.306,.107,.13,19.016,.081,lime)
         for(let f=0;f<5;f++)B(x,51.596+3.851*f,.122,2.556,.133,.256,lime)
       }
     }
     B(0,71.705,.112,w,.49,.984,cream)
   }))
 }
 for(let i=-4;i<=4;i++)label(3,-29.079,44.612,67.072+i*4.441,2.393,6.466,-half)
 for(let j=0;j<5;j++){
   const x=14.187+3.191*j
   label(12,x,42.509,27.111,2.521,7.977)
   B(x+1.517,42.946,27.104,.411,12.51,.746,cream)
 }
 if(near)sanctuary(k)
}

function sanctuary(k){
 const {label,oculus,cone,band,sign,amber,day}=art(k)
 const B=k.box,R=k.rod,P=k.plane,fine=!k.eco,y=naveY
 const floorStone=k.finish('limestone')
 k.group(X0,y,0,0,()=>{
   B(0,-.293,-10.47,28.956,.586,69.304,floorStone)
   B(0,5.193,23.146,28.57,12.939,.701,lime)
   B(0,10.08,15.63,28.155,.417,14.993,ash)
   B(0,17.431,-43.476,27.944,33.778,1.091,lime)
   B(0,19.104,7.879,28.147,23.722,.618,lime)
   oculus(0,15.691,7.531,10.094,PI,true)
   for(let t of S){
     B(t*9.173,3.743,7.862,10.089,7.592,.522,cream)
     for(let u of [5.533,8.813,12.631]){
       label(12,t*u,3.873,8.171,1.688,5.968,0,true)
       label(12,t*u,3.831,7.532,1.966,5.662,PI,true)
       label(13,t*u,4.186,22.753,2.542,6.551,PI,true)
     }
     B(t*4.437,4.259,7.923,.675,8.57,1.167,cream)
     B(t*4.437,.556,7.972,1.17,1.155,1.417,lime)
     B(t*4.437,6.71,7.917,1.219,.511,1.437,lime)
     B(t*2.847,3.315,22.856,2.664,6.617,.497,oak)
     B(t*2.847,3.306,22.56,2.489,6.393,.186,walnut)
   }
   // Vestibule welcome table and booklets, set into the return wall.
   k.group(13.712,0,door,-half,()=>{
     B(0,2.68,.113,4.971,5.337,.238,walnut)
     for(let j=-3;j<=3;j++){
       B(j*.679,2.463,.254,.585,4.711,.081,oak)
       B(j*.679,2.461,.305,.497,4.468,.044,walnut)
     }
     sign('THE RIVERSIDE CHURCH',0,3.233,.354,4.32,.519,'#e5d5b1','#512f24')
     sign('‹   NAVE',0,2.433,.354,1.65,.426,'#e5d5b1','#512f24')
     B(0,1.063,.483,4.526,.145,.812,oak)
     B(0,.562,.477,4.34,.957,.565,walnut)
     for(let j=-5;j<=5;j++){
       B(j*.37,.529,.769,.293,.679,.054,oak)
       B(j*.37,.529,.805,.229,.576,.023,walnut)
       if(fine)B(j*.37,1.177,.644,.181,.079,.329,j%2?cream:wine,j*.021)
     }
     for(let s of S){
       label(13,s*4.54,4.638,.046,2.946,7.683,0,true)
       band(s*4.54,6.514,.237,.376,1.603,2.241,.238,cream,12)
     }
   })
   band(0,5.966,8.088,.716,4.172,3.689,.428,ivory,16)
   for(let x of [-10.846,-3.546,3.546,10.846]){
     B(x,9.633,15.624,.491,.796,15.287,cream)
     R(x,9.542,16.013,x,6.821,16.013,.029,brass)
     cone(x,5.559,16.013,.365,1.266,1.147,amber)
     cone(x,6.796,16.013,.546,.426,.133,brass)
     cone(x,5.412,16.013,.303,.221,1.514,brass)
   }
   for(let u of [-1.73,1.73])B(u,.015,-10.966,.142,.027,66.423,ash)
   const V=(x,z,p)=>[x,20.313+9.966*sqrt(max(0,1-(.984*abs(x)/9.227)**2))-.717*cos(PI*p)**2,z]
   // Shallow webbing spans the six paired piers, with raised transverse
   // and diagonal ribs defining the shoulders of each pointed vault.
   const geo=new k.T.BufferGeometry(),pos=[],uv=[],idx=[]
   const quad=(a,b,c,d)=>{
     let n=pos.length/3
     for(let p of [a,b,c,d]){pos.push(...p);uv.push(p[0]*.31,p[2]*.31)}
     idx.push(n,n+1,n+2,n,n+2,n+3)
   }
   for(let j=0;j<5;j++){
     for(let i=0;i<20;i++)for(let f=0;f<5;f++){
       const x=.9227*(i-10),z=7.82-(j+f/5)*7.474
       quad(V(x,z,f/5),V(x,z-1.4948,(f+1)/5),V(x+.9227,z-1.4948,(f+1)/5),V(x+.9227,z,f/5))
     }
     const z=7.82-j*7.474
     for(let t of S){
       let prev
       for(let l=0;l<=16;l++){
         const a=l/16,v=V((a-.5)*18.453,t===1?z-7.474*a:z-7.474*(1-a),a)
         v[1]-=.123
         if(prev)R(...prev,...v,.108,ivory,6)
         prev=v
       }
     }
     cone(0,29.559,z-3.737,.467,.518,1.346,brass)
   }
   geo.setAttribute('position',new k.T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new k.T.Float32BufferAttribute(uv,2))
   geo.setIndex(idx);geo.computeVertexNormals();k.add(geo,floorStone);geo.dispose()
   for(let i=0;i<6;i++){
      const z=7.82-i*7.474
      for(let t of S){
        const x=t*9.23
        cone(x,0,z,.583,22.109,.951,lime,12)
        cone(x,.041,z,.795,.836,.916,cream)
        cone(x,.825,z,.709,.351,.887,ivory)
        for(let j=0;j<(fine?7:4);j++){
          const a=j*Tau/(fine?7:4)
          cone(x+.529*cos(a),1.086,z+.529*sin(a),.166,20.651,.844,cream,8)
        }
        for(let Y of [7.23,15.1,20.764]){
          cone(x,Y,z,.651,.476,1.431,cream,12)
          cone(x,Y+.468,z,.979,.183,1,lime,12)
        }
      }
      band(0,20.966,z,.428,9.169,8.378,.466,ivory,24,false)
   }
   for(let t of S){
     B(t*11.438,8.831,-10.847,4.239,1.186,37.841,cream)
     B(t*9.291,9.381,-10.847,.337,.268,37.841,oak)
     B(t*9.317,9.803,-10.847,.124,.128,37.841,walnut)
     B(t*11.448,21.087,-10.847,4.764,.683,37.998,lime)
     B(t*11.189,28.751,-10.847,4.891,6.41,37.994,cream)
     for(let j=0;j<5;j++){
       let z=4.081-j*7.474
       k.group(t*9.29,0,z,-t*half,()=>{
         band(0,4.963,0,.771,3.336,3.648,.447,ivory,12)
         band(0,16.053,0,.694,3.332,4.705,.368,cream,12)
         for(let s of S){
           label(12+((j+1)%4),s*1.413,4.231,-4.198,2.622,6.394,0,true)
           label(12+(j%4),s*1.483,15.301,-4.198,2.443,9.418,0,true)
           label(14,s*1.284,23.51,-4.126,2.193,4.391,0,true)
           B(s*2.715,11.118,-4.119,.177,21.635,.369,cream)
         }
         oculus(0,17.553,-4.091,3.71,0,true)
         if(fine)for(let i=-12;i<=12;i++)B(i*.258,9.596,-.061,.052,.454,.064,walnut)
       })
       const x=t*6.64
       R(x,24.98,z,x,9.49,z,.029,brass,5)
       cone(x,8.859,z,.742,.376,1.05,brass,14)
       cone(x,8.587,z,.471,.344,1.537,amber,14)
       for(let u=0;u<8;u++){
          const a=u*PI/4,X=x+.723*cos(a),Z=z+.723*sin(a)
          B(X,9.387,Z,.077,.529,.079,day)
          R(X,9.128,Z,x,10.514,z,.024,brass,4)
       }
     }
     for(let j=0;j<=26;j++)if(j!==12){
       const z=-26.49+j*1.218
       B(t*4.736,.402,z,6.059,.116,.546,oak)
       B(t*4.736,.652,z+.271,6.065,.702,.114,walnut,0,.132)
       B(t*4.736,.977,z+.318,6.109,.096,.186,oak)
       for(let u of [1.783,7.642]){
         B(t*u,.429,z,.164,.839,.694,walnut)
         B(t*u,.836,z,.203,.056,.729,oak)
         if(fine)B(t*u,.713,z-.251,.209,.274,.181,bronze)
       }
     }
     B(t*7.935,11.911,-36.106,5.731,24.531,14.195,lime)
     for(let j=0;j<21;j++){
       const x=t*(5.379+.24*j),v=4.82+.034*(j-10)**2
       cone(x,5.997,-28.962,.105,v,1,brass,8)
       cone(x,5.594,-28.962,.044,.429,2.432,bronze,8)
     }
     B(t*7.851,5.142,-28.966,5.522,.869,.742,oak)
     label(12,t*7.893,18.12,-28.846,4.527,9.367,0,true)
   }
   for(let j=0;j<4;j++)B(0,.149*(.5+j),-29.413-j*.347,10.228,.149,.347,cream)
   B(0,.281,-36.766,10.236,.628,12.277,floorStone)
   B(0,1.103,-37.751,5.762,1.03,1.541,walnut)
   B(0,1.707,-37.739,6.017,.174,1.729,ivory)
   B(0,3.861,-37.771,.187,4.367,.163,brass)
   B(0,4.813,-37.769,2.36,.171,.177,gold)
   for(let j=-2;j<=2;j++){
     label(12+((j+2)%4),1.982*j,10.158,-42.817,1.836,11.762,0,true)
     label(12+((j+4)%4),1.982*j,20.618,-42.814,1.787,8.046,0,true)
     B(1.982*j+.949,12.031,-42.738,.166,23.442,.338,cream)
   }
   oculus(0,26.246,-42.729,4.576,0,true)
   band(0,20.297,-29.121,.981,5.49,7.132,.676,cream,16)
 })
}



// General Grant National Memorial. Portico and rotunda use the monument's
// own (21 degree) bearing. A short apron blends the hillside into the stairs.
const hallY=43.112
function apron(x,z,k,b){
 const p=G.rotate(x,z,b.ry),ground=k.height(b.x+p[0],b.z+p[1])
 return 39.384+(ground+.018-39.384)*clamp((z-26.78)/13.22,0,1)
}
L.grantTomb={label:'General Grant National Memorial',bins:['1057391'],ignoreBins:['1057391'],north:21,lon:-73.96305205432688,lat:40.81346204286777,w:44,depth:84,h:86,absoluteY:true,nearRange:126,midRange:653,
 init(k,b){
    this.walk=(x,z)=>{
      const X=abs(x)
      if(z>40||z< -13.28||X>13.38)return null
      if(z>26.78)return X<9.55?apron(x,z,k,b):null
      if(z>19.65)return X<10.587?hallY-.162*(22-floor((26.78-z)/.3241)):null
      if(z>13.41&&X>11.479)return null
      return hallY
    }
 },
 block(x,z){
   const X=abs(x),r=hypot(x,z)
   if(z>40.1||z< -13.41||X>13.538)return false
   if(z>26.78)return X>9.23&&X<9.931
   if(z>19.685)return X>10.205&&X<11.491
   if(z>13.584){
      if(X>11.471)return false
      if((z-18.537)**2+(X-1.488-2.976*round((X-1.488)/2.976))**2<.871)return true
      return X>9.79&&abs(z-14.853)<.928
   }
   if(z>12.466)return X>1.571
   return X>12.02||z< -12.013||r<5.461||X>7.58&&abs(z)>7.58
 },
 build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>memorial(k,b,lod))}}
function memorial(k,b,lod){
 const {cone,sign,band,label,amber,day}=art(k)
 const B=k.box,R=k.rod,T=k.T,fine=!lod&&!k.eco,near=!lod,far=lod===2
 const gray=0xb8b5ac,m=near?k.finish('limestone'):gray
 // The two orthogonal walls meet a raised central floor. The interior deck
 // has a real polygonal opening down to the two red-granite sarcophagi.
 if(near){
   B(0,37.861,0,26.734,3.234,26.786,0xc0b9ab)
   for(let s of S){
     B(s*13.077,47.216,0,.696,26.228,26.728,m)
     B(s*7.601,47.205,13.065,11.63,26.198,.689,m)
     B(s*9.415,41.173,.019,6.799,3.864,25.431,m)
     B(0,41.179,s*9.35,12.05,3.867,6.962,m)
   }
   B(0,47.212,-13.071,26.709,26.235,.651,m)
   B(0,54.616,13.071,3.661,10.948,.66,m)
 }else B(0,47.167,0,26.827,25.856,26.812,gray)
 for(let [y,w,h,c] of [[57.144,27.04,.494,gray],[58.979,27.396,.593,cream],[59.49,27.816,.397,gray],[60.321,27.117,1.335,ash],[61.048,27.497,.244,cream]]){
   if(near)for(let s of S){
     B(s*(w-.774)*.5,y,0,.774,h,w,c)
     B(0,y,s*(w-.778)*.5,w-.781,h,.778,c)
   }else B(0,y,0,w,h,w,c)
 }
 B(0,61.103,0,26.553,.368,26.536,granite)
 cone(0,61.16,0,10.859,.591,1,lime,40)
 cone(0,61.747,0,10.55,1.143,1,cream,40)
 cone(0,62.786,0,8.845,10.463,1,m,40)
 for(let [y,w,h,c] of [[72.587,10.922,.495,lime],[73.056,11.143,.656,cream],[73.695,11.531,.291,lime],[73.962,11.007,.497,gray]])
   cone(0,y,0,w,h,1,c,40)
 if(far)cone(0,74.39,0,10.29,10.293,.17,gray,32)
 else{
   for(let j=0;j<18;j++)cone(0,74.416+.543*j,0,10.205-.482*j,.555,.994,j%2?lime:gray,40)
   cone(0,84.143,0,1.856,.466,.876,cream,24)
 }
 for(let i=0;i<30;i++){
    const a=i*Tau/30,X=9.987*sin(a),Z=9.987*cos(a)
    cone(X,62.729,Z,.539,9.917,.793,gray,far?5:10)
    if(!far){
      cone(X,62.777,Z,.647,.433,1,cream,10)
      cone(X,72.053,Z,.501,.43,1.33,cream,10)
      B(X,72.522,Z,1.438,.259,1.416,gray,a)
      if(near){
       k.group(X,0,Z,a,()=>{
         for(let s of S)R(s*.465,72.195,.328,s*.465,72.195,.697,.16,cream,8)
       })
       if(i%3===0)label(3,sin(a+.106)*8.913,67.364,cos(a+.106)*8.913,1.113,5.886,a+.106)
      }
    }
 }
 B(0,40.455,16.578,23.182,5.314,6.228,m)
 B(0,58.544,16.943,23.758,3.094,7.312,m)
 B(0,60.214,16.902,24.199,.477,7.586,cream)
 B(0,60.713,16.826,23.473,.594,7.184,gray)
 if(far){
   B(0,39.48,22.951,21.44,4.094,7.163,gray,.001,.453)
   for(let i=0;i<8;i++)B((i-3.5)*2.976,50.145,18.537,1.216,14.394,1.246,cream)
   return
 }
 // Ten columns including the second return at each side.
 for(let i=0;i<10;i++){
    const X=i<8?(i-3.5)*2.976:(i===8?-10.416:10.416),Z=i<8?18.537:14.853
    cone(X,hallY,Z,.818,13.247,.793,gray,14)
    cone(X,56.348,Z,.746,.353,1.295,cream,12)
    B(X,56.879,Z,2.024,.385,2.021,lime)
    if(fine)for(let j=0;j<14;j++){
      const a=Tau*j/14
      R(X+.812*sin(a),43.288,Z+.812*cos(a),X+.643*sin(a),56.314,Z+.643*cos(a),.045,cream,5)
    }
 }
 for(let s of S){
   B(s*10.883,39.864,23.062,.837,6.383,7.301,m)
   B(s*10.881,43.173,22.984,1.146,.343,7.582,cream)
   B(s*10.882,40.074,26.51,1.614,5.09,1.171,granite)
   B(s*10.882,42.609,26.511,1.849,.291,1.285,gray)
   for(let q of S){
     B(s*12.406,50.059,q*12.406,2.435,14.829,2.436,m)
     B(s*12.406,56.897,q*12.406,2.78,.471,2.763,cream)
   }
 }
 for(let j=0;j<22;j++){
   B(0,hallY-.162*(j+1)-.079,19.812+j*.3241,21.389,.179,.3241,m)
   if(fine)B(0,hallY-.162*(j+1)-.042,19.979+j*.3241,21.391,.046,.026,ivory)
 }
 B(0,38.34,23.087,21.438,2.127,7.497,lime)
 for(let j=0;j<4;j++)k.group(0,0,0,j*half,()=>{
   for(let s of S){
     B(s*7.563,41.732,13.431,11.671,2.243,.302,m)
     B(s*7.561,43.136,13.509,11.761,.57,.506,gray)
   }
   if(j!==0){
     B(0,49.576,13.47,21.811,12.218,.132,gray)
     for(let i=-2;i<=2;i++){
       B(4.197*i,50.184,13.655,.998,13.087,.516,m)
       B(4.197*i,56.704,13.841,1.466,.455,.722,cream)
       if(i<2){
         B(4.197*i+2.099,51.142,13.601,2.388,6.051,.192,ash)
         B(4.197*i+2.099,51.148,13.754,2.231,5.917,.228,gray)
       }
     }
   }
   if(!near)return
   for(let i=-18;i<=18;i++){
     B(i*.72,58.479,13.584,.279,.422,.552,cream)
     if(i%3===0)B(i*.72,57.928,13.591,.532,.682,.289,gray)
   }
 })
 const g=new T.BufferGeometry(),p=[],uv=[],ix=[]
 for(let i=0;i<=19;i++)for(let j=0;j<=10;j++){
   const x=19.102*i/19-9.551,z=26.78+13.22*j/10
   p.push(x,apron(x,z,k,b),z);uv.push(x,z)
   const t=i*11+j
   if(i&&j)ix.push(t-12,t-11,t-1,t-1,t-11,t)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();k.add(g,m);g.dispose()
 for(let s of S)for(let j=0;j<10;j++){
    const z=27.451+j*1.317,y=apron(s*9.573,z,k,b)
    B(s*9.523,y-.208,z,.372,1.367,1.325,gray)
    B(s*9.528,y+.541,z,.559,.221,1.328,cream)
 }
 sign('G R A N T',0,58.604,20.613,3.808,.844,'#6b6355','#c4c0ad')
 if(!near)return
 B(0,49.237,13.655,5.533,.389,.972,bronze)
 B(0,49.656,13.694,5.911,.273,1.045,cream)
 B(0,50.907,13.531,9.129,2.131,.316,gray)
 B(0,52.346,13.667,9.47,.601,.603,lime)
 B(0,52.748,13.762,9.859,.267,.877,cream)
 for(let j=-5;j<=5;j++)B(j*.797,52.143,13.922,.229,.398,.457,lime)
 sign('L E T   U S   H A V E   P E A C E',0,51.277,13.706,7.227,.684,'#756e64','#bcb7a8')
 for(let s of S){
   B(2.035*s,46.101,13.494,.349,6.093,.591,bronze)
   B(2.387*s,46.158,13.393,.29,6.179,.458,cream)
   B(s*1.766,46.192,12.201,.142,5.946,2.588,bronze)
   for(let j=0;j<5;j++)B(s*1.666,43.818+j*1.089,12.396,.127,.92,2.111,0x56412e)
   B(s*6.985,50.132,13.607,.327,6.606,.293,bronze)
   cone(s*6.985,53.449,13.664,.361,.884,.299,brass)
   for(let j=0;j<4;j++)B(s*6.985,49.12+j*.106,13.647,.424,.067,.487,brass)
 }
 for(let i=0;i<34;i++)B((i-16.5)*.672,59.468,20.559,.279,.351,.352,cream)
 // Light well, red granite, white marble piers and upper gallery.
const apronGeo=new T.BufferGeometry(),ap=[],au=[],ai=[]
 for(let i=0;i<=48;i++){
   const u=sin(Tau*i/48),v=cos(Tau*i/48)
   for(let r of [5.045,6.055/max(abs(u),abs(v))]){
     ap.push(u*r,hallY+.014,v*r);au.push(u*r,v*r)
   }
   if(i)ai.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)
 }
 apronGeo.setAttribute('position',new T.Float32BufferAttribute(ap,3));apronGeo.setAttribute('uv',new T.Float32BufferAttribute(au,2))
 apronGeo.setIndex(ai);apronGeo.computeVertexNormals();k.add(apronGeo,m);apronGeo.dispose()
 for(let j=0;j<48;j++){
   const a=j*Tau/48
   k.group(0,0,0,a,()=>{
     B(0,41.16,5.479,.751,3.916,.773,cream)
     B(0,43.013,5.629,.816,.189,1.296,ivory)
     B(0,43.743,5.212,.704,.155,.224,lime)
     B(0,44.085,5.216,.701,.145,.24,bronze)
     B(0,43.624,5.205,.104,1.022,.124,bronze)
     if(fine)B(.323,43.384,5.205,.056,.608,.076,brass)
     B(0,55.671,9.42,1.308,.427,1.201,lime)
     B(0,56.021,9.362,1.318,.253,1.066,ivory)
   })
 }
 for(let j=0;j<4;j++)k.group(0,0,0,j*half,()=>{
   B(0,56.592,11.657,19.279,4.69,3.591,ivory)
   band(0,49.343,10.282,.702,7.71,5.887,.479,cream,23,false)
   if(j>0){
      B(0,48.79,12.696,11.725,10.927,.185,cream)
      B(0,46.037,12.538,4.011,5.894,.288,bronze)
      B(0,45.991,12.368,3.524,5.718,.267,walnut)
      label(3,0,51.583,12.429,3.471,3.258,PI)
   }
   for(let s of S){
      B(s*8.97,49.654,9.283,2.724,13.194,2.863,m)
      B(s*8.931,49.393,9.259,3.083,.388,3.119,cream)
      B(s*8.931,43.592,9.259,3.186,1.023,3.241,lime)
      B(s*8.931,55.465,9.259,3.124,.713,3.298,lime)
      B(s*6.112,47.532,12.617,.601,8.818,.33,day)
   }
 })
 for(let j=0;j<16;j++){
    const a=j*Tau/16
    k.group(0,0,0,a,()=>{
      B(0,58.366,8.866,3.565,4.451,.601,ivory)
      B(0,58.497,8.451,2.457,2.77,.306,day)
      B(0,58.491,8.223,.089,2.954,.141,brass)
      B(0,58.765,8.207,2.571,.117,.105,brass)
    })
 }
 cone(0,60.638,0,8.723,.408,1,lime,32)
 cone(0,60.37,0,4.038,.373,.984,cream,32)
 cone(0,60.287,0,3.688,.136,1,day,32)
 for(let s of S){
   B(s*1.169,39.724,0,1.932,.546,3.432,ash)
   B(s*1.169,40.103,0,1.778,.213,3.243,0x75382d)
   B(s*1.169,40.621,0,1.532,.918,3.048,0x884133)
   B(s*1.169,41.059,0,1.696,.156,3.232,0x723a2f)
   B(s*1.169,41.249,0,1.399,.232,2.97,0x915140)
 }
}


// Original type and prints. Shared across the book tables, exhibition and windows.
function centerPrints(k,phase,texture,raster){
 const {T}=k,rand=k.rng(1898)
 const standard=(map,props)=>new T.MeshStandardMaterial({map,roughness:.62,...props})
 // Keep the seeded sequence across printed pages and the glass panels.
 const sheet=(w,h,draw)=>texture(w,h,g=>phase(function surface(){draw(g,w,h);raster(g)}))
 const paper=texture(1024,768,g=>{
   const fields=['#edb42e','#ece6d4','#911c39','#162443','#df673d','#203e39','#293239','#e5d4ae']
   const captions=['HARLEM','BLACK','100','JAZZ','POETRY','ARCHIVE','UPTOWN','PRINT']
   for(let i=0;i<8;i++)phase(function cover(){
     g.save();g.translate(256*(i%4),384*(i>>2));g.beginPath();g.rect(0,0,256,384);g.clip()
     const base=fields[i],ink=i===1||i===7||!i?'#282424':'#fff0d6'
     g.fillStyle=base;g.fillRect(0,0,256,384)
     g.fillStyle=ink;g.font='bold 12px Arial'
     g.fillText('SCHOMBURG   /   NEW YORK',18,26)
     g.font='900 '+(i===2?116:55)+'px Arial'
     g.fillText(captions[i],12,i===2?131:81,232)
     g.translate(0,8)
     if(i===3||i===6||i===4){
       for(let j=0;j<15;j++){
         const x=18*j,y=115+rand()*94
         g.fillStyle=j%2?'#e4b650':'#b3452e';g.fillRect(x,y,18,376)
         g.fillStyle='#312224';g.fillRect(x,y+4,15,363)
         for(let l=0;l<34;l++)if(rand()<.584){
            g.fillStyle=rand()<.5?base:ink;g.fillRect(x+3+6*(l%2),y+9+12*(l>>1),4,8)
         }
       }
       g.strokeStyle=ink;g.lineWidth=3
       for(let l=0;l<5;l++){g.beginPath();g.moveTo(0,163+l*9);g.bezierCurveTo(101,105+l*9,126,267+l*9,258,121+l*9);g.stroke()}
     }else{
       const circle=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Tau);g.fill()}
       circle(152,231,111,i===7?'#cc5737':'#da783f')
       if(i%2)g.transform(-1,0,0,1,253,0)
       circle(112,201,69,'#231e23')
       g.beginPath();g.moveTo(29,368);g.lineTo(36,319);g.lineTo(87,284);g.lineTo(81,225)
       g.lineTo(164,174);g.lineTo(190,211);g.lineTo(179,215);g.quadraticCurveTo(187,221,177,224)
       g.lineTo(180,234);g.lineTo(176,247);g.lineTo(143,251);g.lineTo(141,275);g.lineTo(211,315);g.lineTo(243,381);g.fill()
       for(let j=0;j<14;j++){let a=1.5+j*.295;circle(91+66*cos(a),206+74*sin(a),14+rand()*22,i===7?'#754035':'#231e23')}
       circle(128,222,8,'#eec573')
       g.strokeStyle='#ddac50';g.lineWidth=4
       for(let j=0;j<4;j++){g.beginPath();g.moveTo(69+j*6,299-j*5);g.lineTo(164,371-j*10);g.stroke()}
     }
     g.setTransform(1,0,0,1,256*(i%4),384*(i>>2))
     g.fillStyle=base;g.fillRect(0,341,256,43);g.fillStyle=ink;g.font='bold 12px Arial'
     g.fillText(['125 TH STREET','ART & MEMORY','1925    —    2025','IN CONCERT','SELECTED VERSE','COLLECTIONS','CITY & SOUND','NEW EDITIONS'][i],14,366)
     g.restore();raster(g)
   })
 })
 const prints=standard(paper,{emissive:0x817e78,emissiveIntensity:.21,emissiveMap:paper})
 const paving=standard(sheet(512,512,(g,w,h)=>{
   g.fillStyle='#898883';g.fillRect(0,0,w,h)
   for(let i=0;i<24;i++)for(let j=-1;j<=12;j++){
      const a=round(139+rand()*47+cos(j*1.166+i*.73)*28)
      g.fillStyle='rgb('+a+','+(a+1)+','+(a+5)+')';g.fillRect(j*w/12+(i%2)*w/24,i*h/24,w/12-1,h/24-.87)
   }
 }))
 const shade=a=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:sheet(128,128,g=>{
    const c=g.createRadialGradient(64,64,0,64,64,64)
    for(let i=0;i<=5;i++)c.addColorStop(i/5,'rgba('+a+','+(.62*(1-i/5)**1.82)+')')
    g.fillStyle=c;g.fillRect(0,0,128,128)
 }),side:T.DoubleSide})
 const pool=shade('252,226,186'),occlusion=shade('30,21,19')
 pool.opacity=.485
 const frit=standard(sheet(512,512,g=>{
   g.fillStyle='#476976';g.fillRect(0,0,512,512)
   for(let j=0;j<12;j++)for(let i=0;i<5;i++){
      let x=102*i+7,y=43*j+3
      g.fillStyle=rand()<.5?'#a3b8c3':'#7696a1';g.fillRect(x,y,88,35)
      for(let h=0;h<7;h++){g.fillStyle=rand()<.5?'#e3edf1':'#41616b';g.fillRect(x+h*12,y,10,8+rand()*26)}
   }
   g.fillStyle='#d2dfdf'
   for(let j=0;j<512;j+=5)g.fillRect(0,j,512,2)
 }))
 const glass=standard(sheet(256,256,g=>{
   const c=g.createLinearGradient(0,0,77,246)
   c.addColorStop(0,'#dce6ee');c.addColorStop(.49,'#a7b9be');c.addColorStop(1,'#5d7576')
   g.fillStyle=c;g.fillRect(0,0,256,256)
   for(let i=0;i<8;i++){
      g.fillStyle='rgba(33,41,44,.27)'
      g.fillRect(i*34,47+rand()*72,34,207)
      for(let j=0;j<10;j++){g.fillStyle=rand()<.5?'#c6cfc62a':'#2532422d';g.fillRect(i*34+4+(j%2)*15,125+floor(j/2)*26,10,21)}
   }
 }),{transparent:true,opacity:.205,roughness:.14,side:T.DoubleSide,depthWrite:false})
 return {prints,pool,occlusion,glass,paving,frit}
}
const SchY=6.28
function centerFloor(x,z){
 if(x>=1.12&&x<=15.071&&abs(z)<27.615)return SchY
 if(x>15.071&&x<15.938&&abs(z-2)<3.01)return x>15.589?5.985:6.111
 if(x>=15.38&&x<19.884&&abs(z-2)<6.415)return 5.889+.0062*(x-16)-.003*(z-2)
 return null
}
function centerBlock(x,z){
 if(x< -15.23||x>15.37||z< -29.88||z>30.35)return false
 if(x<1.55)return (z<10.32&&x>(z<3.24?-12.39:-15.24))||(abs(z-18.46)<6.573&&x> -min(3.6,7.06-abs(z-18.46)))
 if(abs(z)>26.31)return x<13.11||abs(z)<30.47-(x-12.66)
 if(x>14.53)return abs(z-2)>1.53
 if(x<2.14||x>13.53&&abs(z-2)>4.8)return true
 if(x>10.231&&x<11.72&&abs(abs(z-2)-5.584)<1.049)return true
 if(x<3.27&&abs(z-2)>2.19||x<4.41&&abs(z-2)<2.66)return true
 if(z>14.51&&z<15.04||z< -8.27&&z> -8.76)return abs(x-7.43)>2.81
 if(x>9.81&&x<12.21&&abs(z-2)<5.04&&abs(z-2)>2.49)return true
 for(let a of [-21.7,-14.1,18.21,23.14])if(abs(z-a)<.99&&(abs(x-4.52)<1.31||abs(x-10.9)<1.31))return true
 return false
}
L.schomburg={label:'Schomburg Center',bins:['1058276','1058275'],ignoreBins:['1058276'],absoluteY:true,
 lon:-73.94099527217828,lat:40.814644727478075,north:28.88,w:68,depth:64,h:34,nearRange:111,midRange:446,walk:centerFloor,block:centerBlock,
 phased:true,phaseMid:true,
 build(k,b,lod=0){
   const draw=()=>k.group(b.x,0,b.z,b.ry,()=>researchCenter(k,lod))
   const finish=()=>!lod&&!k.shared.schPrints?k.sharedSheets('schPrints',centerPrints,draw):draw()
   if(lod<2&&window.HamiltonHeights?.prepare)window.HamiltonHeights.prepare(k,finish,{stone:false})
   else finish()
 }}
function researchCenter(k,lod){
 const B=k.box,R=k.rod,{label,sign,cone,band,amber,day}=art(k),near=!lod,fine=!lod&&!k.eco
 const Y=SchY,rouge=0x914732,glass=0x304454,rail=0xa9abad,basalt=0x474342,white=0xeae7df,forest=0x183d35
 const clay=k.finish?.('redbrick')||rouge
 function tower(x,z,w,d,top,mat=clay){
   B(x,(top+4)*.5,z,w,top-4,d,mat)
   B(x,top,z,w+.115,.212,d+.115,basalt)
 }
 tower(-5.52,-9.86,13.31,39.9,25.51)
 tower(-13.68,6.785,3.17,6.6,22.3)
 tower(-22.25,-16.73,19.98,26.84,25.8,brick)
 tower(-21.021,7.85,11.36,22.4,22.83,brick)
 tower(-20.98,25.17,14.15,12.34,21.43,cream)
 // West reading room. Keep the diagonal returns clear of the east circulation spine.
 tower(-1.231,18.43,4.36,6.02,17.31,rouge)
 for(const s of S)B(-1.16,10.64,18.43+s*5.26,6.4,13.27,.25,rouge,s*PI/4)
 B(-.33,17.223,18.43,3.439,.212,10.21,basalt)
 B(8.08,20.676,0,13.95,12.808,55.24,clay)
 B(8.08,12.482,-18.09,13.95,3.638,19.041,clay)
 B(8.08,12.482,20.887,13.95,3.638,12.176,clay)
 B(8.08,27.1,0,14.08,.157,55.35,slate)
 B(7.09,29.35,1.75,12.2,4.9,19.3,rouge)
 B(7.09,31.78,1.75,12.29,.141,19.4,steel)
 for(const s of S){
   B(12.61,17.24,s*27.61,3.69,26.56,3.69,clay,PI/4)
   B(12.61,30.54,s*27.61,3.81,.195,3.81,basalt,PI/4)
   if(s===1)continue
   B(8.036,7.49,s*27.43,13.9,7.09,.38,rouge)
   B(7.15,11.13,s*27.68,7.8,1.53,.15,glass)
   B(7.15,15.21,s*27.68,7.8,1.53,.15,glass)
 }
 const {P,G,T}={P:k.plane,G:k.group,T:k.T}
 const details=near?k.shared.schPrints:null
 const rand=k.rng(63721),silk=0xf0ede5,char=0x272e33,alloy=0x9ea6a5,linen=0xccaa7a
 const labels=k.shared.schLabels??=new Map()
 function type(t,x,y,z,w,h,angle=half,fg='#fffaf2',bg=null,size=49){
    const key=t+fg+bg+size
    if(!labels.has(key)){
       const map=k.tex(w>6?1024:w<1.85?256:512,72,(g,W,H)=>{
         if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
         g.fillStyle=fg;g.font='bold '+size+'px Arial'
         g.textAlign='center';g.textBaseline='middle'
         g.scale((W*.965)/g.measureText(t).width,1)
         g.fillText(t,g.measureText(t).width/.965/2,39)
       })
       labels.set(key,new T.MeshStandardMaterial({map,alphaTest:.37,roughness:.48,side:T.DoubleSide}))
    }
    P(x,y,z,w,h,labels.get(key),angle)
 }
 function poster(i,x,y,z,w,h,angle=0,flat=false){
    const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
    i=(i+80)%8
    for(let n=0;n<4;n++)uv.setXY(n,((i%4)+.008+.984*uv.getX(n))*.25,(1-(i>>2)+.008+.984*uv.getY(n))*.5)
    if(flat)g.rotateX(-half)
    k.add(g.rotateY(angle).translate(x,y,z),details.prints)
 }
 const shade=(x,z,w,d,y=Y+.019,lit=false)=>P(x,y,z,w,d,lit?details.pool:details.occlusion,0,-half)
 // Two levels of glazing at the entry. White metal panels take the place
 // of the old ribbon windows at the lobby and the south shop return.
 for(let [y,h] of [[12.19,1.941],[16.25,1.81],[20.31,1.64]]){
   for(let [z,d] of y===12.19?[[-17.36,17.18],[20.29,11.51]]:[[0,52.16]]){
     B(15.061,y,z,.111,h,d,glass)
     B(15.163,y-h*.5,z,.272,.139,d,rail)
     if(lod<2)for(let j=0;j<round(d/1.68);j++){
       let D=d/round(d/1.68),v=z-d/2+D*(j+.5)
       label(3,15.127,y,v,D-.031,h-.089,half)
       B(15.173,y,v-D/2,.148,h,.057,iron)
     }
   }
 }
 for(let j=-9;j<=9;j++)B(15.108,24.04,j*2.69,.19,2.659,.861,glass)
 B(1.32,9.66,0,.481,11.51,54.69,cream)
 B(8.12,Y-.17,0,13.94,.34,55.29,0xbcb6a9)
 for(let i=-4;i<=7;i++)B(15.069,13.139,2*i-1,.201,2.459,1.981,0xe3e7e2)
 B(15.087,11.796,2.99,.198,.176,23.91,rail)
 B(15.182,9.275,2,.495,.334,4.05,steel)
 B(15.267,10.195,6,.301,3.07,4.021,alloy)
 B(15.207,7.514,6,.237,2.47,4.032,alloy)
 B(15.334,5.417,2,1.19,1.136,6.015,granite)
 B(15.249,6.006,2,.68,.209,6.015,cream)
 if(near){
   for(const [z,d] of [[-13,26],[15,22]]){
     B(14.81,Y-1.012,z,.578,2.01,d,granite)
     B(15.02,Y+.203,z,.236,.48,d,rail)
     B(15.07,9.47,z,.14,.061,d,rail)
   }
   for(let j=-13;j<=13;j++){
     const z=2*j,tall=j>=-4&&j<=7,top=tall?11.784:10.77
     const base=j===1?9.446:6.284
     B(15.062,(base+top)/2,z,.137,top-base,.068,rail)
     if(j===13)continue
     if(j===0||j===1)P(15.046,10.602,z+1,1.945,2.279,details.glass,half)
     else if(j!==2&&j!==3)P(15.046,(6.447+top)/2,z+1,1.948,top-6.448,details.glass,half)
   }
   for(let a of [0,1,2])B(15.369,8.902,4.012+a*1.977,.121,5.154,.025,steel)
   for(let z of [-1,1,3,5,7])B(15.209,12.871,z,.087,2.806,.023,alloy)
   B(15.407,7.251,6,.036,1.84,3.853,0x878d8c)
   type('The New York',15.436,7.542,6.016,2.163,.354)
   type('Public Library',15.436,7.219,6.016,2.208,.354)
   B(15.566,10.699,1.98,.197,1.708,13.997,0x424b50)
   type('Schomburg Center',15.694,10.951,1.976,11.46,1.007)
   type('FOR RESEARCH IN BLACK CULTURE',15.692,10.188,1.978,9.425,.465)
   type('515',15.439,9.271,2,.713,.271)
   // Paired stile-and-rail doors stand open. No transom or supporting
   // member crosses the walking route below the header.
   for(const s of S){
      const edge=2+s*1.927,z=2+s*1.842
      B(15.089,7.789,edge,.499,3.042,.172,steel)
      B(14.116,7.703,z,1.847,2.785,.045,details.glass)
      for(let y of [6.398,7.214,9.053])B(14.102,y,z,1.849,.115,.101,alloy)
      for(let x of [13.205,14.998]){
         B(x,7.738,z,.117,2.696,.104,steel)
         B(x+.021,7.738,z-s*.061,.056,2.681,.037,rail)
      }
      R(13.469,7.16,z-s*.147,13.469,8.018,z-s*.147,.024,alloy)
      for(let y of [7.176,8.002])R(13.469,y,z,13.469,y,z-s*.147,.021,rail)
      B(15.628,7.77,edge,.164,3.054,.162,steel)
      B(15.447,9.183,edge,.521,.121,.228,steel)
      if(s===1)for(let x of [15.531,15.854])B(x,6.105-(x>15.6?.132:0),2,.027,.008,5.896,steel)
      B(15.092,6.31,2+s*2.498,.118,.055,.98,steel)
      for(let x of [15.481,15.816])R(x,x>15.6?5.964:6.092,2+s*2.451,x,x>15.6?6.929:7.075,2+s*2.451,.033,steel)
      R(15.454,7.101,2+s*2.451,15.947,6.871,2+s*2.451,.037,alloy)
   }
   B(15.081,Y+.009,2,.132,.022,3.816,steel)
   for(let i=0;i<3;i++){
      B(14.169-1.227*i,Y+.015,2,1.23,.026,3.339,char)
      for(let j=0;j<11;j++)B(14.719-1.227*i-j*.111,Y+.034,2,.021,.012,3.31,steel)
   }
   // Flecked pavers follow the slight crossfall toward Malcolm X Blvd.
   const tiles=new T.PlaneGeometry(4.5,12.84,3,8).rotateX(-half).translate(17.629,0,2)
   for(let n=0;n<tiles.attributes.position.count;n++){
     const a=tiles.attributes.position
     a.setY(n,5.889+.0062*(a.getX(n)-16)-.003*(a.getZ(n)-2))
     tiles.attributes.uv.setXY(n,tiles.attributes.uv.getX(n),tiles.attributes.uv.getY(n)*3)
   }
   details.paving.map.wrapT=T.RepeatWrapping
   k.add(tiles,details.paving)
   for(let s of S){
     let z=2+s*8.061
     B(15.117,8.471,z,.104,3.874,1.961,char)
     poster(s===1?2:0,15.184,8.81,z,1.881,2.88,half)
     type(s===1?'CELEBRATING':'DISCOVER',15.193,7.086,z,1.531,.311)
     type(s===1?'100 YEARS':'THE ARCHIVE',15.193,6.812,z,1.513,.289)
   }
   B(15.052,9.884,21.54,.174,.759,7.862,0x47585c)
   type('Schomburg Shop',15.164,9.894,21.54,5.065,.586)
   B(8.038,8.389,27.571,13.969,4.239,.067,details.glass)
   P(8.044,12.553,27.666,13.909,4.016,details.frit)
   for(let i=-3;i<=3;i++)B(8.028+2*i,10.373,27.681,.06,8.196,.151,alloy)
   for(let y of [6.385,10.544,14.581])B(8.032,y,27.629,13.983,.178,.191,silk)
   B(8.076,5.141,27.533,14.105,2.193,.339,rail)
   // The exposed east return of the older library faces the court.
   B(-13.887,13.337,25.165,.078,15.936,12.301,k.finish('buffbrick'))
   for(let y of [8.684,13.776,18.331])for(let j=0;j<3;j++){
      const z=20.786+j*3.477
      B(-13.811,y,z,.118,2.734,1.508,ash)
      label(4,-13.71,y,z,1.318,2.494,half)
      B(-13.669,y-1.334,z,.319,.179,1.847,cream)
      B(-13.679,y+1.406,z,.31,.244,1.746,ivory)
      for(let s of S)B(-13.716,y,z+s*.679,.162,2.581,.064,lime)
   }
   for(let y of [6.687,11.673,20.49,21.308])B(-13.803,y,25.161,.32,.171,12.364,ivory)
   B(-13.823,13.223,30.878,.287,16.013,.541,lime)
   G(13.933,0,28.929,PI*.25,()=>{
      B(0,10.219,.021,3.735,8.647,.131,alloy)
      for(let j=0;j<3;j++)P(0,10.836+1.446*j,.106,3.698,1.413,details.frit)
      B(0,8.918,.115,3.704,2.447,.092,0x435458)
      poster(2,-.897,8.944,.186,1.36,2.057)
      type('Schomburg',.746,9.292,.201,1.661,.301,0)
      type('Center',.425,8.995,.201,1.022,.28,0)
      type('135 ST  /  HARLEM',.724,8.197,.201,1.584,.149,0)
   })
 }else{
    B(14.9,7.259,0,.32,6.38,52.24,glass)
    B(14.838,11.124,2,.261,1.723,22.671,glass)
    B(8.036,7.49,27.43,13.9,7.09,.38,glass)
 }
 if(lod===2)return
 // Original 135th Street library façade. Limestone base and tripartite windows.
 k.group(-20.98,0,31.36,0,()=>{
   for(let y of [6.82,10.91,11.29,17.59,19.63,20.07,21.31])B(0,y,.145,14.361,.261,.457,ivory)
   for(let j=-1;j<=1;j++){
     const x=4.173*j
     for(let i=-1;i<=1;i++){
       const u=x+1.035*i
       label(4,u,14.22,.049,.929,4.863)
       label(6,u,18.59,.049,.911,1.373)
       if(near)B(u-.508,14.53,.147,.131,5.981,.306,lime)
     }
     for(let s of S)B(x+s*1.761,14.48,.188,.283,6.17,.42,ivory)
     if(j===0)continue
     for(let s of S){
       label(2,x+s*.821,8.852,.123,1.243,3.526)
       if(near)B(x+s*.821,7.02,.242,1.431,.191,.46,ivory)
     }
   }
   for(let i=-3;i<=3;i++)B(0,6.9-i*.142,.194+(i+3)*.274,3.916,.29,.31,granite)
   B(0,8.781,.124,2.877,3.336,.217,walnut)
   for(let s of S){
     label(1,s*.665,8.93,.267,1.117,2.353)
     B(s*1.64,8.861,.211,.389,3.758,.494,ivory)
     if(near){
       R(s*1.833,7.42,.943,s*1.833,9.31,.943,.039,bronze)
       B(s*1.833,9.475,.943,.291,.39,.29,amber)
       B(s*1.833,9.69,.943,.39,.076,.39,iron)
     }
   }
   sign('NEW YORK PUBLIC LIBRARY',0,20.649,.065,9.727,.788,'#615549','#ddd5c3')
 })
 for(let j=-3;j<=3;j++)for(let i=0;i<4;i++)label(3,-5.54+j*1.61,8.51+4.534*i,10.132,1.11,2.37)
 if(!near)return
 // Gallery, tall front hall and the shop have different finishes and lighting.
 for(const [z,d,top] of [[-17.65,18,10.443],[3.043,23.401,14.19],[20.914,12.097,10.447]]){
    const shop=z>15,hall=top>11
    B(8.123,top+.144,z,13.926,.274,d,shop?0xbebeba:0xf4f1eb)
    if(hall){
       B(1.743,12.136,z,.348,4.16,d,0xcdbbae)
    }
    for(let i=0;i<floor(d/1.1);i++)B(8.113,Y+.003,z+(i-(floor(d/1.1)-1)*.5)*1.1,13.801,.009,.014,0x968f85)
    for(let j=2;j<=14;j++)B(j+.045,Y+.003,z,.013,.008,d-.054,0x989187)
    for(let x of shop?[3.32,7.7,12.17]:[3.265,7.78,12.417]){
       B(x,top-.091,z,.128,.138,d-.227,hall?silk:char)
       for(let i=0;i<d/2-1;i++){
          const a=z-d/2+1.2+i*2
          cone(x,top-.205,a,.103,.151,1,char,8)
          cone(x,top-.218,a,.087,.022,1,day,8)
          shade(x,a,2.541,3.445,Y+.021,true)
       }
    }
 }
 for(let z of [-8.52,14.76]){
   const shop=z>0,a=shop?-1:1,trim=shop?0x85a9ad:0x262730
   for(let x of [3.1,12.5]){
      const d=x<6?3.17:4.875
      B(x,8.356,z,d,4.167,.386,shop?silk:white)
      B(x,12.39,z,d,4.063,.378,silk)
      B(x,8.03,z+a*.226,d-.211,3.372,.092,trim)
      poster(shop?(x<6?7:5):(x<6?4:3),x,8.21,z+a*.294,1.476,2.211,shop?PI:0)
      type(shop?(x<6?'New titles':'Collections'):(x<6?'On view':'Exhibitions'),x,6.875,z+a*.296,1.689,.301,shop?PI:0)
   }
   B(7.421,11.889,z,5.645,5.133,.386,silk)
   B(7.421,9.792,z+a*.179,5.648,1.126,.188,trim)
   type(shop?'Schomburg Shop':'Latimer / Edison Gallery',7.419,9.79,z+a*.293,shop?3.96:5.078,.572,shop?PI:0)
   for(let s of S){
     B(7.431+s*2.755,7.814,z,.107,3.13,.601,alloy)
     shade(7.431+s*2.755,z,1.168,2.38)
   }
 }
 // Walnut balcony, backlit directory and library desk.
 B(1.721,8.34,3.058,.25,4.153,22.993,0x986945)
 for(let i=-31;i<=31;i++){
    const z=3.06+i*.358
    B(1.879,8.39,z,.112,4.177,.35,i%3?0x9c6946:0x936044)
    if(fine)for(let j=0;j<4;j++)B(1.943,8.348,z-.133+j*.088,.024,4.103,.013,0x65402c)
 }
 B(3.36,10.687,3.075,3.567,.466,23.141,white)
 B(5.164,10.677,3.058,.091,.376,23.193,linen)
 B(5.187,10.47,3.058,.113,.029,23.081,day)
 B(5.08,11.524,3.092,.038,1.206,22.971,details.glass)
 for(let i=-7;i<=7;i++)B(5.076,11.514,3.074+i*1.549,.061,1.202,.055,rail)
 R(5.08,12.134,-8.49,5.08,12.134,14.685,.061,walnut)
 for(let i=-3;i<=3;i++){
    B(1.972,12.89,3.042+i*3,.116,2.172,2.842,0x394345)
    B(2.046,13.769,3.042+i*3,.027,.056,2.191,day)
 }
 B(1.995,8.369,2,.115,3.121,7.914,0x263b41)
 type('Schomburg Center',2.082,9.165,2,6.009,.745)
 type('FOR RESEARCH IN BLACK CULTURE',2.082,8.593,2,5.657,.299)
 B(2.072,8.288,2,.045,.022,5.651,brass)
 type('The New York Public Library',2.082,8.07,2,3.697,.235)
 for(const s of S){
   const z=2+s*6.666
   B(2.016,8.129,z,.159,2.613,2.907,silk)
   B(2.109,8.126,z,.069,2.404,2.682,0x161b23)
   for(let [i,title] of (s>0?['Schomburg Shop','Research divisions','Reading room']:['Exhibitions','Collections','Auditorium']).entries()){
      type((s>0?'‹  ':'')+title+(s<0?'   ›':''),2.153,8.746-i*.513,z,1.932,.288)
      B(2.156,8.497-i*.513,z,.008,.013,2.032,steel)
   }
   for(let i=0;i<3;i++)shade(1.976,2+s*(1.61+i*2.84),1.602,6.772)
   shade(3.64,2+s*1.238,3.562,4.143)
 }
 B(3.597,6.394,2,.957,.216,4.76,char)
 B(3.597,6.903,2,1.074,.851,4.812,0xad7546)
 for(let j=-20;j<=20;j++)B(4.142,6.916,2+.117*j,.053,.818,.082,j%2?linen:0xbb8854)
 B(3.597,7.392,2,1.285,.1,4.979,cream)
 B(4.186,6.929,2,.062,.444,2.266,0x29373e)
 type('INFORMATION',4.237,6.923,2,1.78,.248)
 for(const s of S){
    const z=2+s*1.299
    B(3.484,7.559,z,.249,.033,.417,iron)
    B(3.498,7.576,z,.079,.258,.066,steel)
    B(3.531,7.794,z,.077,.391,.671,char)
    B(3.579,7.752,z,.04,.083,.094,steel)
    B(3.279,7.471,z,.179,.034,.389,iron)
    B(3.65,7.544,2+s*2.029,.25,.183,.329,white)
    poster(s>0?1:2,3.788,7.662,2+s*2.029,.251,.374,half)
 }
 // Pairs of wall-mounted lightboxes flank the open walk to the desk.
 const tall=[-3.59,7.58]
 for(let [i,z] of tall.entries()){
    const x=10.942
    cone(x,Y,z,.392,7.94,1,silk,18)
    cone(x,Y,z,.438,.135,1,rail,18)
    B(x+.376,8.072,z,.225,2.72,1.733,char)
    poster(i?0:2,x+.509,8.099,z,1.557,2.328,half)
    B(x-.358,7.719,z,.181,1.884,1.667,char)
    poster(i?4:6,x-.462,7.732,z,1.088,1.631,-half)
    shade(x,z,2.622,3.524)
 }
 for(let s of S){
    const x=11.024,z=2+s*3.826
    shade(x,z,4.301,3.525)
    B(x,6.532,z,1.557,.421,1.717,0x77685d)
    B(x,6.93,z,1.749,.59,1.856,0xaf7d4e)
    B(x,7.241,z,1.823,.089,1.937,white)
    B(x,7.574,z,1.727,.571,1.793,details.glass)
    B(x,7.884,z,1.795,.062,1.868,steel)
    for(let side of S){
       for(let a of S)B(x+.846*a,7.58,z+side*.873,.025,.601,.029,alloy)
       B(x,7.324,z+side*.363,.69,.069,.453,0x4e3a2f)
       poster(side===s?3:5,x,7.368,z+side*.363,.385,.569,half,true)
       B(x+.432,7.301,z+side*.363,.147,.026,.31,white)
    }
 }
 // Hanging banners face the entrance. The central path stays open.
 for(const s of S){
    const z=2+s*3.572
    for(let v of [-1.048,1.048])R(8.438,14.177,z+v,8.438,12.911,z+v,.012,steel,6)
    B(8.438,11.231,z,.044,3.389,2.245,ink)
    poster(s>0?6:1,8.478,11.236,z,2.223,3.331,half)
    poster(s>0?7:5,8.397,11.236,z,2.223,3.331,-half)
 }
 const tints=[0xcf8045,0x365970,0x333738,0xb44430,0xc89834,0x74544a,0x2d796d,cream]
 B(7.39,8.262,-26.659,9.516,4.012,.24,0x252329)
 type('HARLEM   /   A CENTURY IN PRINT',7.41,9.557,-26.52,6.552,.562,0)
 for(let j=-2;j<=2;j++)poster(j+4,7.41+1.372*j,7.995,-26.515,1.263,1.875)
 for(let z of [-21.7,-14.1,18.21,23.14])for(let x of [4.52,10.9]){
   const books=z>0
   shade(x,z,4.566,3.365)
   B(x,6.366,z,1.762,.158,1.043,char)
   B(x,6.804,z,1.912,.777,1.169,books?0xcdb489:0x403f42)
   B(x,7.211,z,2.108,.121,1.251,books?linen:cream)
   if(books){
      for(let j=0;j<8;j++){
         const u=x+(j%4-1.5)*.484,v=z+(floor(j/4)-.5)*.539,h=.043+rand()*.211
         const key=floor(rand()*8)
         B(u,7.271+h/2,v,.324,h,.419,tints[key])
         B(u,7.264+h/2,v,.311,h-.026,.432,cream)
         poster(key,u,7.28+h,v,.321,.423,0,true)
      }
   }else{
      for(let j=-1;j<=1;j++){
         const v=x+j*.639
         B(v,7.316,z,.576,.081,.944,white)
         poster(floor(rand()*8),v,7.367,z,.507,.76,0,true)
         B(v,7.381,z+.444,.263,.017,.074,cream)
      }
      B(x,7.539,z,1.984,.494,1.165,details.glass)
      for(let a of S)for(let s of S)B(x+.976*a,7.537,z+s*.563,.028,.531,.021,alloy)
   }
 }
 for(let side of [0,1]){
   G(side?13.91:1.645,0,0,side?-half:half,()=>{
     for(let i=0;i<4;i++){
       const x=(11.061+i*4.016)*(side?-1:1)
       B(x,8.279,.152,3.974,3.926,.349,i%2?silk:char)
       if(side){
          B(x,8.28,-.079,3.927,3.825,.084,0x34373a)
          poster(i+3,x,8.458,-.142,1.697,2.543,PI)
          type(['ART','LITERATURE','PHOTOGRAPHY','HISTORY'][i],x,6.868,-.143,1.756,.287,PI)
       }
       for(let j=0;j<3;j++){
          const v=x+.993*(j-1)
          B(v,8.123,.36,.924,1.487,.084,ink)
          B(v,8.123,.409,.868,1.432,.035,ivory)
          poster(i*3+j+side,v,8.126,.437,.785,1.171)
          B(v,7.251,.341,.269,.131,.061,ash)
          B(v,9.98,.538,.793,.052,.05,day)
       }
       type(['Harlem  /  1925','Books & Papers','The Black Press','Music & Memory','City Life','Portraits','Literature','Arts & Culture'][i+4*side],x,9.377,.362,2.251,.376,0,i%2?'#23272f':'#e3dfcf')
     }
     for(let i=0;i<3;i++){
       const x=(16.921+i*3.598)*(side?1:-1)
       B(x,side?6.899:7.94,.169,3.487,side?1.19:3.27,.421,0xb7a690)
       if(side)B(x,7.531,.18,3.493,.076,.871,linen)
       B(x,9.579,.315,3.457,.105,.48,white)
       B(x,9.516,.522,3.48,.023,.045,day)
       for(let j=0;j<(side?2:6);j++){
         const y=6.411+j*.511
         B(x,y,.468,3.49,.069,.353,cream)
         for(let l=-5;l<=5;l++){
            const n=floor(rand()*8),w=.274-rand()*.053,h=w*1.51,X=x+l*.301
            B(X,y+.04+h/2,.503,w,h,.164,tints[n])
            poster(n,X,y+.04+h/2,.599,w,h)
            if(side){
               B(X,y+.04+h/2,-.174,w,h,.174,tints[n])
               poster((n+1)%8,X,y+.04+h/2,-.278,w,h,PI)
               if(!j&&l%2===0){
                  const h=.127+rand()*.06
                  B(X,7.57+h/2,.18,.329,h,.459,tints[n])
                  poster(n,X,7.578+h,.18,.331,.46,0,true)
               }
            }
         }
       }
     }
   })
 }
}

L.abyssinian={label:'Abyssinian Baptist Church',bins:['1060013'],absoluteY:true,
 lon:-73.94147949249188,lat:40.81664380545313,north:29,w:46,depth:33,h:32,nearRange:103,midRange:504,
 phased:true,phaseMid:true,phaseFar:true,
 build(k,b,lod=0){
   const draw=()=>k.group(b.x,0,b.z,b.ry,()=>abyssinian(k,lod))
   if(window.HamiltonHeights?.prepare)window.HamiltonHeights.prepare(k,draw,{glass:lod<2})
   else draw()
 }}
function abyssinian(k,lod){
 const B=k.box,R=k.rod,{rock,label,band,cone,sign,oculus,amber}=art(k),near=!lod,fine=near&&!k.eco
 const Y=8.36,mat=rock,fac=0xd3c9ae,mid=0xa59680,shadow=0x383833,red=0x742820
 const piers=[-10.681,10.681]
 B(-7.62,15.992,.24,27.61,19.05,27.72,mat)
 B(14.075,14.47,-6.65,15.96,16.04,13.89,mat)
 B(15.28,14.47,6.39,9.825,15.76,12.76,k.finish?.('sootbrick')||brick)
 B(19.46,15.61,-10.591,5.247,18.346,7.113,mat)
 B(14.139,22.537,-6.635,16.147,.202,14.02,mid)
 B(19.466,24.778,-10.582,5.351,.17,7.221,fac)
 k.group(-7.62,Y,-13.606,PI,()=>{
   // Pitched nave roof with raised stone verge, geometry ends in the tower walls.
   const slope=.654
   for(let s of S){
     B(s*3.795,19.429,-13.813,9.581,.336,27.623,slate,0,0,-s*slope)
     const x=s*10.681
     B(x,10.53,-3.116,6.117,24.308,6.313,mat)
     B(x,22.703,-3.116,6.35,.233,6.426,fac)
   }
   const n=lod===2?7:24
   for(let i=0;i<n;i++)B(0,17.05+(i+.5)*5.12/n,-13.783,15.711*(1-i/n),5.168/n,27.592,mat)
   if(lod===2)return
   function tracery(x,y,w,h,z=.062,i=14){
     label(i,x,y+h*.5,z,w,h)
     B(x,y-.112,z+.071,w+.323,.195,.274,fac)
     const rise=min(w*.671,h*.42)
     for(let s of S)B(x+s*w*.5,y+(h-rise)*.5,z+.068,.149,h-rise,.291,fac)
     band(x,y+h-rise,z+.075,.293,w*.5,rise,.178,fac,10)
   }
   function doors(x,y,w){
     B(x,y+1.256,.158,w,2.515,.268,walnut)
     for(const s of S){
       const dx=x+s*w*.239
       for(let j=0;j<3;j++)B(dx,y+.45+j*.799,.311,w*.384,.641,.069,oak)
       for(let h of [.82,1.597])B(dx+s*.093,y+h,.37,w*.357,.073,.083,iron)
       R(x+s*.139,y+1.022,.383,x+s*.139,y+1.379,.383,.029,brass)
       B(x+s*(w*.5+.227),y+1.285,.169,.458,2.644,.491,fac)
     }
     band(x,y+2.502,.232,.524,w*.5+.222,1.821,.395,fac,14)
     if(fine)band(x,y+2.502,.407,.237,w*.5+.049,1.624,.11,mid,14)
   }
   function pinnacle(x,y,z,w,h){
     B(x,y+h*.333,z,w,h*.667,w,mat)
     B(x,y+h*.647,z,1.121*w,.155,1.121*w,fac)
     cone(x,y+h*.674,z,.736*w,.322*h,.078,fac,4)
   }
   for(let x of [-4.86,0,4.86]){
     for(let j=-1;j<=1;j++){
       const u=x+1.121*j
       label(5,u,2.377,.117,.997,2.772)
       B(u-.531,2.383,.135,.139,2.977,.262,fac)
     }
     B(x+1.654,2.383,.135,.151,2.977,.262,fac)
     for(let y of [.873,3.841])B(x,y,.193,3.688,.193,.361,fac)
     const height=x?8.391:10.659
     tracery(x,5.32,4.106,height,.129,x?13:15)
     for(let j of S)B(x+j*.681,8.339,.218,.126,5.897,.254,fac)
     if(near)oculus(x,5.036+height-1.765,.239,x?1.942:2.721)
   }
   for(let x of [-2.436,2.436]){
     B(x,9.04,.315,.601,9.073,.646,mat)
     pinnacle(x,13.561,.309,.628,1.822)
   }
   band(0,11.031,.206,.398,7.12,5.879,.295,fac,26)
   for(let s of S){
     B(s*7.135,8.117,.163,.349,5.917,.421,fac)
     B(s*3.857,19.511,.179,9.744,.311,.417,fac,0,0,-s*slope)
     for(let i=0;i<7;i++)B(s*(.713+1.011*i),22.192-.78*i,.116,.606,.583,.378,fac)
     for(let i=0;i<8;i++)B(s*7.135,5.422+.701*i,.255,.691,.304,.281,fac)
   }
   for(let y of [4.711,17.16])B(0,y,.204,15.471,.283,.448,fac)
   for(let i=-8;i<=8;i++)B(i*.847,17.152,.447,.286,.353,.23,mid,PI/4)
   tracery(0,18.084,1.091,2.626,.154,13)
   pinnacle(0,21.265,.131,.854,2.124)
   for(let x of piers){
     for(let y of [5.191,12.19,17.157,20.419,21.857])B(x,y,-3.114,6.39,.267,6.814,fac)
     tracery(x,.516,2.722,4.178)
     tracery(x,6.436,2.656,4.26,.122,14)
     for(let y of [13.447,17.971]){
       for(let a of [-half,0,half])k.group(x,0,-3.113,a,()=>{
          for(let s of S)tracery(s*.678,y,1.087,y>17?1.971:2.453,.068+3.16,13)
       })
     }
     for(let s of S){
       const u=x+s*2.617
       B(u,5.039,.327,.921,11.2,.981,mat)
       B(u,14.293,.262,.771,7.531,.791,mat)
       B(u,19.782,.197,.593,3.274,.597,fac)
       for(let y of [1.77,2.152,5.21,10.597,17.151])B(u,y,.294,.997,.173,1.068,fac)
       pinnacle(u,3.241,.841,.683,1.904)
       for(let z of [-5.728,-.18])pinnacle(u,22.662,z,.721,1.834)
       pinnacle(x+s*.951,22.663,-.119,.578,.96)
       if(near){
          B(x+s*1.671,2.898,.677,.248,.822,.319,iron)
          B(x+s*1.671,2.998,.844,.177,.474,.105,amber)
       }
     }
     for(let j=0;j<4;j++)B(x,.428-.147*j,.622+.317*j,3.816,.184,.384,lime)
     if(near)doors(x,.521,2.733)
   }
   if(!near)return
   sign('ABYSSINIAN BAPTIST CHURCH',0,4.349,.241,8.019,.435,'#735b39','#d3c8ac')
   for(let s of S){
     B(s*2.37,1.896,.329,.919,1.448,.226,bronze)
     sign('SUNDAY',s*2.37,2.296,.453,.812,.248,'#d4c6a6','#634327')
     sign('WORSHIP',s*2.37,1.952,.453,.817,.199,'#d4c6a6','#634327')
   }
   if(!fine)return
   for(let s of S)for(let j=0;j<6;j++){
     const z=-7.766-j*3.37
     k.group(s*13.818,0,z,s*half,()=>{
       tracery(0,5.048,1.927,7.711,.034,12+j%4)
       B(1.619,6.61,.211,.455,13.569,.544,mat)
     })
   }
 })
 if(lod===2)return
 k.group(19.46,Y,-14.164,PI,()=>{
   for(let y of [.828,4.711,11.024,14.712,16.422])B(0,y,.093,5.362,.19,.274,fac)
   for(let s of S){
     B(s*2.271,6.63,.187,.419,14.851,.478,mat)
     for(let y of [6.476,9.294,12.861]){
       label(13,s*.617,y,.124,1.099,2.361)
       B(s*.617,y-1.189,.198,1.271,.174,.334,fac)
     }
   }
   label(14,0,2.489,.116,2.564,4.049)
   band(0,2.944,.172,.41,1.461,1.516,.31,fac)
   B(0,1.751,.197,2.526,2.423,.091,walnut)
   for(let s of S)B(s*1.412,1.584,.172,.26,2.971,.411,fac)
   for(let i=0;i<4;i++)B(0,.451-.147*i,.464+.305*i,3.563,.16,.356,lime)
   if(near)sign('COMMUNITY HOUSE',0,4.133,.467,2.748,.412)
 })
 k.group(11.48,Y,-13.616,PI,()=>{
   for(let y of [.823,4.717,11.034,14.153])B(0,y,.101,10.717,.182,.323,fac)
   for(let y of [2.469,6.342,9.48,12.57]){
     for(let x of [-3.11,0,3.11])for(let s of S){
       label(y===12.57?2:13,x+s*.61,y,.089,1.112,2.091)
       if(near)B(x+s*.61,y-1.102,.11,1.241,.183,.237,fac)
     }
     B(0,y+1.177,.138,9.557,.152,.291,fac)
   }
 })
}

// Local architectural models
})()
