// South Greene, Grand to Broome. 1973 LPC designation report pp. 57–61,
// 84–87 and 94–96. Survey and interpretation notes in research/king.md.
;(()=>{
const moduleCache=new WeakMap(),sides=[-1,1],radians=Math.PI
// Upper story count, Greene bays, surface, primary finish, sash,
// typical opening ratio, sill height, top recess and main cornice height.
const profile={
  33:[4,8,'stone','limestone',0x3a3834,.66,.56,.52,.75],
  37:[5,5,'berger','green',0x272e29,.82,.24,.41,.47],
  41:[5,5,'berger','green',0x272e29,.82,.24,.41,.47],
  45:[5,3,'slade','white',0xaca99b,.84,.27,.42,.82],
  47:[5,6,'tile','redbrick',0x2d2926,.59,.65,.49,.88],
  51:[5,4,'tile','sootbrick',0x373634,.58,.69,.53,.66],
  53:[5,4,'arc','pale',0x473e38,.61,.53,.56,.68],
  55:[5,5,'gunther','white',0x575b59,.81,.26,.41,.88],
  38:[4,11,'thomas','limestone',0x423d37,.73,.44,.48,.79],
  42:[4,6,'appleton','sandstone',0x484039,.68,.35,.49,.82],
  46:[4,6,'howard','pink',0x292829,.575,.48,.6,1.14],
  52:[2,3,'arch','redbrick',0x2e2b25,.68,.38,.59,.41],
  54:[5,9,'tile','redbrick',0x27211d,.50,.66,.585,.79]
}
// Auxiliary faces in the brick returns of Green Street shops.
const returns={33:[12,'stone','limestone'],38:[9,'thomas','limestone'],54:[6,'townsend','white'],55:[10,'gunther','white']}
function cache(k){
 if(moduleCache.has(k))return moduleCache.get(k)
 const paints={},letters=new Map(),T=k.T
 // Preserve the triplanar cast iron wear and brick bond of the shared materials.
 function finish(name){
   if(paints[name])return paints[name]
   const paint={green:['iron',0x3d554b],pink:['redbrick',0xa35e62],pale:['buffbrick',0xd7c5a9]}[name]
   if(!paint)return k.finish(name)
   const src=k.finish(paint[0]),mat=src.clone()
   mat.onBeforeCompile=src.onBeforeCompile;mat.customProgramCacheKey=src.customProgramCacheKey
   mat.color.set(paint[1]);mat.name='Greene | '+name
   return paints[name]=mat
 }
 function sign(text,light=false){
   if(letters.has(text))return letters.get(text)
   const map=k.tex(512,96,(c,w,h)=>{
      c.clearRect(0,0,w,h);c.fillStyle=light?'#fff4e3':'#423b35'
      c.font=(text==='1860'?'bold 85px Georgia':text==='GUNTHER BUILDING'?'bold 63px Georgia':'bold 58px Arial')
      c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.52,w*.94)
   })
   const m=new T.MeshStandardMaterial({map,alphaTest:.35,roughness:.63})
   m.userData.noShadow=true;letters.set(text,m);return m
 }
 // Thin mouldings, stone returns and sash strips sit against a wall. Their
 // reverse faces are never visible. Trim unreferenced vertices as well as
 // indices before feeding the static batcher.
 const stripGeo=new T.BoxGeometry()
 for(const attr of Object.keys(stripGeo.attributes)){
   const a=stripGeo.attributes[attr]
   stripGeo.setAttribute(attr,new T.BufferAttribute(a.array.slice(0,20*a.itemSize),a.itemSize))
 }
 stripGeo.setIndex(Array.from(stripGeo.index.array.slice(0,30)))
 stripGeo.clearGroups()
 const ret={finish,sign,stripGeo,scale:new T.Matrix4()}
 moduleCache.set(k,ret)
 return ret
}
window.parts.southGreene=function(k,b){
 const num=b.num,spec=profile[num]
 if(!spec)return
 if(num===55){b.cutCorner=2.1;b.returnWidth=30.7}
 if(num===45||num===53){b.streetH=Math.min(b.h,num===45?26.6:26.1);b.setback=4}
 const [F,N,style,kind,sash,opening,sill,head,cap]=spec
 const H=b.streetH||b.h,span=H-4.65-cap
 const {finish,sign,stripGeo,scale}=cache(k)
 const T=k.T,B=k.box,P=k.plane,R=k.rod,g=finish('glass'),random=k.rng(81007+num)
 const dark=0x4b453e,ink=0x302d28,light=0xe3d9c5,shade=0x958677
 function label(x,y,z,w,h,text,pale){
   const geo=new T.PlaneGeometry(w,h)
   geo.translate(x,y,z)
   k.add(geo,sign(text,pale))
 }
 const levels=[4.65],dip=span/F*.035
 for(let i=0;i<F;i++)levels.push(levels[i]+span/F+dip*(F-1-i*2))
 b.hardwareLevels=levels.slice(0,-1).map((h,i)=>h+.194+(i===0&&[55,45].includes(num)?.366:0))
 b.hardwareBays=N
 const strip=(x,y,z,w,h,d,m)=>k.add(stripGeo,m,scale.makeScale(w,h,d).setPosition(x,y,z-d/2))
 const line=(x,y,u,v,z,h,d,m)=>B((x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y),h,d,m,0,0,Math.atan2(v-y,u-x))
 function field(x,y,z,w,h,d,m){
   if(h>.001&&w>.001)strip(x,y+h/2,z,w,h,d,m)
 }
 // Small polychrome tympanum inserts. Triangle faces, a back and true returns.
 function shape(points,x,y,z,d,m){
   const s=new T.Shape(points.map(([u,v])=>new T.Vector2(u,v)))
   const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,steps:1})
   geo.clearGroups();geo.translate(x,y,z-d);k.add(geo,m)
 }
 function peak(x,y,z,w,h,m,edge,large=false){
   shape([[-w/2,0],[w/2,0],[0,h]],x,y,z,.125,m)
   strip(x,y,z+.037,w+.09,.056,.23,edge)
   for(let s of sides){
     line(x+s*w*.52,y-.04*h,x,y+h+.011,z+.018,large?.112:.053,large?.276:.098,edge)
     if(large)line(x+s*w*.514,y+.081,x,y+h+.139,z+.096,.051,.232,light)
   }
 }
 function flowers(x,y,z,r,m){
   R(x,y,z-.009,x,y,z+.035,r,dark,10)
   for(let i=0;i<4;i++)B(x,y,z+.038,r*1.69,r*.217,.028,m,0,0,radians*i/4)
   R(x,y,z+.054,x,y,z+.069,r*.329,m,7)
 }
 // One arc profile for semicircular openings, segmental heads and Italianate hoods.
 // The open arch is recessed into the actual spandrel, never printed on glass.
 function arch(x,y,z,w,r,m,border,stone=false){
   const a=w/2,pts=[[-a,.086],[a,.086]],n=stone?12:8
   for(let j=0;j<=n;j++){
     const t=j*radians/n
     pts.push([a*Math.cos(t),r*(Math.sin(t)-1)])
   }
   shape(pts,x,y,z,.34+z,m)
   const outer=[],inner=[]
   const t=stone?.128:.079
   for(let j=0;j<=n;j++){
     const angle=j*radians/n,cos=Math.cos(angle),sin=Math.sin(angle)
     outer.push([(a+t)*cos,(r+t)*sin-r])
     inner.unshift([(a-.006)*cos,(r-.006)*sin-r])
   }
   shape([...outer,...inner],x,y,z+.063,.111,border)
 }
 function sillTrim(x,y,z,w,trim){
   strip(x,y-.042,z+.113,w+.211,.099,.461+z,trim)
   P(x,y-.11,z+.008,w+.166,.043,shade)
 }
 function glazing(x,lo,hi,w,z,m,split=1,rounded=0){
   const h=hi-lo,mid=(hi+lo)*.5
   P(x,mid,z-.043,w,h,ink)
   P(x,mid,z,w-.069,h-.058,g)
   for(let s of sides){
     strip(x+s*(w-.054)*.5,mid,z+.052,.058,h,.083,m)
     strip(x,mid+s*(h-.048)*.5,z+.048,w,.05,.07,m)
   }
   // Individual light divisions, meeting rails and angled jamb beads.
   const bar=lo+h*(.435+random()*.073)
   strip(x,bar,z+.062,w-.068,.053,.081,m)
   P(x,bar+.021,z+.064,w-.081,.011,0x958875)
   if(split>1)for(let a=1;a<split;a++){
     const u=x+w*(a/split-.5)
     strip(u,mid,z+.03,.032,h-.03,.055,m)
   }
   if(random()<.38&&h>1.89){
     const drop=Math.max(rounded,.156)+random()*Math.min(1.36,h*.39)
     const color=[0xa79e8f,0x787977,0xbdb5a6,0x68625a,0x555451,0x4f5654][Math.floor(random()*6)]
     P(x,hi-drop*.5-.04,z+.008,w-.101,drop,color)
     P(x,hi-drop-.044,z+.016,w-.098,.036,dark)
   }
 }
 function dentils(x,y,z,width,m,step=.29,size=.095){
   const n=Math.floor(width/step)
   for(let i=0;i<n;i++){
     const u=x+((i+.5)/n-.5)*width
     strip(u,y,z,size,size*1.31,.176,m)
   }
 }
 function bracket(x,y,z,w,h,m){
   strip(x,y,z,w,h*.56,.336,m)
   B(x,y-h*.314,z-.154,w*.81,h*.236,.41,m,0,-.685)
   R(x-w*.553,y-h*.126,z-.027,x+w*.553,y-h*.126,z-.027,w*.468,m,7)
 }
 function caps(x,lo,hi,z,w,m,ornate=false){
   strip(x,lo+.053,z+.08,w+.158,.106,.296,m)
   strip(x,hi-.132,z+.047,w+.114,.113,.194,m)
   strip(x,hi-.037,z+.106,w+.162,.074,.289,m)
   if(ornate){
     for(let s of sides){
       R(x+s*w*.44,hi-.123,z+.02,x+s*w*.44,hi-.123,z+.109,.067,m,7)
       R(x+s*w*.44,hi-.123,z+.11,x+s*w*.44,hi-.123,z+.117,.029,shade,6)
     }
     for(let j=-1;j<=1;j++)B(x+j*.075,hi-.183,z+.031,.036,.158,.053,m,0,.211,-.27*j)
   }else P(x,hi-.216,z+.004,w,.034,shade)
 }
 function quoin(x,lo,hi,z,w,m){
   const n=Math.max(1,Math.round((hi-lo)/.48)),dy=(hi-lo)/n
   for(let j=0;j<n;j++)strip(x,lo+(j+.5)*dy,z+.068,w,dy-.038,.149,m)
 }
 // Segmented cast iron rails with real apertures in front of the window base.
 function balusters(x,lo,z,w,m,n){
   const bottom=lo+.082
   strip(x,bottom,z+.056,w,.089,.239,m)
   strip(x,bottom+.416,z+.079,w,.078,.219,m)
   for(let i=0;i<n;i++){
     const X=x+w*((i+.5)/n-.5)
     B(X,bottom+.197,z,.065,.376,.066,m)
     B(X,bottom+.139,z,.105,.112,.109,m,0,.092)
     B(X,bottom+.311,z,.082,.059,.082,m)
   }
 }
 function crown(w,mode,n,trim,fieldColor,ret,course){
   const y=H-cap,mid=y+cap*.5,flags=mode==='berger'||mode==='howard'
   const stripe=mode==='berger'?finish('redbrick'):mode==='howard'?0xb5a898:trim
   field(0,y,.04,w,cap+.046,.565,stripe)
   if(flags){
     strip(0,H+.036,.137,w,.118,.616,finish('limestone'))
     if(mode==='howard'){
       for(let i=-2;i<=2;i++)strip(i*w/5.1,mid,.103,.133,cap-.09,.111,stripe)
       label(0,mid+.064,.121,.94,.388,'1860')
     }
     return
   }
   course(y+.068,.16,.128,.496,trim)
   course(H-.107,.408,.182,.87,trim)
   course(H+.016,.473,.094,.911,trim)
   course(H+.079,.476,.037,.92,mode==='tile'?dark:shade,.056)
   dentils(0,H-.257,.321,w,trim,.367,.114)
   for(let i=0;i<=n;i++){
     const x=(i/n-.5)*(w-.306)
     if(i===0||i===n||mode!=='slade')bracket(x,H-.327,.4,i===0||i===n?.238:.15,cap*.73,trim)
   }
   if(mode==='appleton'||(mode==='thomas'&&ret)){
     peak(0,H+.092,.428,w*(mode==='appleton'?.426:.72),mode==='appleton'?.903:1.216,fieldColor,trim,true)
   }
 }
 function elevation(w,n,mode,paint,ret=false){
   const wall=finish(paint),iron=['berger','slade','gunther','townsend'].includes(mode)
   const archway=['arch','arc','thomas'].includes(mode),panel=mode==='gunther',green=mode==='berger'
   const doric=mode==='thomas',howard=mode==='howard',appl=mode==='appleton',tile=mode==='tile'
   const trim=green?wall:howard?finish('limestone'):appl?0xc6a370:
     iron?wall:num===47?0x342b27:mode==='arch'?0x775340:finish('cream')
   const edge=num===47?0xb48c67:num===51?0x988479:num===54&&tile?0xe6dcc5:trim
   const spacing=w/n,ratio=ret?({33:.66,38:.712,54:.787,55:.815})[num]:opening
   const width=spacing*ratio,pier=spacing-width
   const inkSash=ret&&num===54?0x292222:green?0x23332d:sash
   // At an exposed end the projecting stone courses need a lip on the
   // side as well as the front. Keep the party-wall end exactly in place.
   const openEnd=ret||!returns[num]||num===55?0:num===54?-b.side:b.side
   function course(y,z,h,d,m,lip=z*.1){
     strip(openEnd*lip*.5,y,z,w+Math.abs(openEnd)*lip,h,d,m)
   }
   // High iron water-table and drip line above the street-level glazing.
   course(4.703,.239,.126,.696,trim)
   course(4.777,.275,.039,.734,num===47||green?dark:light)
   if(mode==='slade'||panel||appl||howard)dentils(0,4.697,.285,w,trim,.306,.082)
   for(let f=0;f<F;f++){
     const a=levels[f],u=levels[f+1]
     const btm=iron?(f===0&&(panel||mode==='slade'||mode==='townsend')?.722:.278):doric&&f===0?.729:sill
     const lo=a+btm,hi=u-head,mid=(lo+hi)/2
     const low=f===0
     const radius=mode==='arch'?width*.5:mode==='arc'?.229:doric?.174:0
     const finishBand=iron||appl||doric||howard&&f<3||num===47
     const currTrim=num===47?edge:trim
     field(0,a,-.021,w,btm,.496,wall)
     field(0,hi+(archway?.06:0),-.018,w,head-(archway?.06:0),.481,wall)
     if(low&&(panel||mode==='slade'||mode==='townsend'||doric)){
         course(lo-.056,.141,.107,.283,currTrim)
         course(lo-.124,.093,.041,.248,currTrim)
     }
     if(finishBand){
       const heavy=iron||doric||appl
         course(u-.051,heavy?.227:.133,.104,.419,currTrim)
         course(u-.156,heavy?.115:.067,heavy?.116:.058,.25,green?0x364438:currTrim)
       if(heavy){
           course(u-.024,.291,.045,.354,green?0x567060:currTrim)
         P(0,u-.116,.122,w,.026,green?0x1c2423:shade)
           course(u-.261,.076,.034,.176,currTrim)
       }
     }
     // Shafts, columns, cast terminal blocks, and rusticated end piers.
     for(let i=0;i<=n;i++){
       const end=i===0||i===n,t=(i-n*.5)*spacing
       const x=end?t-Math.sign(t)*pier*.25:t
       const cornerX=end?t-Math.sign(t)*Math.max(.153,pier*.21):t
       const wt=end?pier*.5:pier
       const column=mode==='slade'&&!end||mode==='townsend'&&!end||panel&&ret&&Math.abs(t)<spacing*1.1||green&&!end
       const central=(appl||howard)&&Math.abs(t)<=spacing*1.05
       const z=central?.087:iron?.061:0
       field(x,lo,z-.043*(+column),wt,hi-lo,z+.496,wall)
       if(iron||doric||appl){
         const w0=Math.min(.324,wt-.053),base=low&&btm>.5?lo:a+.084,top=u-.273
         const shaftH=top-base
         if(column){
           const r=Math.min(.151,wt*.33)
           R(cornerX,base,.048,cornerX,top,.048,r,wall,10)
           if(green&&i%2===1){
             for(let s of sides)strip(cornerX+s*.086,base+.181,.156,.051,.36,.18,wall)
           }
         }else{
           strip(cornerX,base+shaftH*.5,z+.053,w0,shaftH,z+.156,wall)
           if(end&&(panel||green||mode==='townsend'||doric&&ret)){
             quoin(cornerX,base,top,z+.023,w0+.016,wall)
           }else if(panel||appl&&end||mode==='slade'){
             strip(cornerX,base+shaftH*.49,z+.063,w0*.705,shaftH-.554,.045,shade)
             strip(cornerX,base+shaftH*.49,z+.08,w0*.583,shaftH-.62,.031,wall)
           }
         }
         caps(cornerX,base,top,z+.083,w0,wall,mode==='slade'||(panel||mode==='townsend')&&f<3)
         if(low&&btm>.5){
           strip(cornerX,a+.414,.175,w0+.109,.514,.298,wall)
           strip(cornerX,a+.39,.195,w0+.011,.29,.067,midTone(mode))
           strip(cornerX,a+.399,.208,w0-.041,.234,.061,wall)
         }
       }else if(howard&&low){
         strip(cornerX,mid,.036,wt*.77,hi-lo,.263,edge)
         caps(cornerX,lo-.103,hi+.011,.037,wt*.765,edge)
         strip(cornerX,lo-.095,.115,wt*.869,.274,.168,edge)
       }
     }
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*spacing,central=Math.abs(x)<spacing*1.3
       const z=(appl||howard)&&central?.082:0
       const faceZ=iron?-.074:z
       const split=num===47||num===51||green||mode==='slade'||panel||mode==='townsend'||appl?2:1
       if(archway)arch(x,hi,faceZ,width,radius,wall,mode==='arch'?wall:edge,mode==='arch')
       // Shadow return strips and rebate proud of the sash.
       const inset=green?-.224:iron?-.205:-.263
       glazing(x,lo,hi,width,inset,inkSash,split,radius)
       for(let s of sides){
           // Rebate overlaps the jamb, with 19 mm of sash showing inside.
           const side=x+s*(width-.031)/2
           strip(side,mid,inset+.117,.043,hi-lo,.16,green?0x344534:shade)
       }
       sillTrim(x,lo,Math.max(.005,faceZ),width,edge)
       if(low&&(panel||mode==='townsend')){
          balusters(x,a+.133,.144,width-.038,trim,Math.max(6,Math.round(width/.256)))
       }else if(low&&(doric||mode==='slade'||appl)){
          strip(x,a+.424,.041,width-.078,.349,.209,shade)
          strip(x,a+.424,.068,width-.165,.277,.103,trim)
          if(doric)for(let q=-3;q<=3;q++)P(x+q*width/8,a+.424,.074,.044,.209,shade)
       }
       if(mode==='slade'){
          strip(x,hi+.022,.095,width,.076,.171,trim)
          for(let a=-6;a<=6;a++)B(x+a*width/13,hi+.046,.111,.051,.063,.056,light,0,0,.57)
       }else if(panel){
          strip(x,hi+.033,.047,width,.053,.123,wall)
          if(f===1&&(j===0||j===n-1||ret&&j===Math.floor(n/2))){
            strip(x,u-.007,.625,spacing,.107,.762,wall)
            for(let s of sides)bracket(x+s*spacing*.385,u-.209,.512,.16,.49,wall)
          }
       }else if(howard||appl){
          const z0=z+.089
          for(let s of sides)strip(x+s*(width/2+.057),mid,z0,.132,hi-lo+.087,.215,trim)
          strip(x,hi+.05,z0,width+.235,.126,.238,trim)
          if(howard&&f<3){
            if(low){
               strip(x,hi+.149,z+.151,width+.317,.082,.274,edge)
               for(let s of sides)bracket(x+s*.376*width,hi+.17,z+.196,.125,.197,edge)
               peak(x,hi+.256,z+.143,width+.316,.211,edge,light)
            }else{
               for(let s of sides){
                 line(x+s*(width*.49),hi+.157,x,hi+.374,z+.112,.055,.084,trim)
                 R(x+s*width*.398,hi+.186,z+.077,x+s*width*.398,hi+.186,z+.156,.077,trim,7)
               }
               B(x,hi+.372,z+.112,.093,.108,.138,trim,0,0,.72)
            }
          }else if(appl){
             for(let s of sides)B(x+s*(width/2+.061),hi-.028,z+.129,.22,.232,.153,trim)
             strip(x,hi+.156,z+.157,width+.395,.074,.251,trim)
          }
       }else if(tile){
          strip(x,hi+.063,.046,width+.269,.131,.27,edge)
          strip(x,hi+.147,.088,width+.357,.047,.192,edge)
          if(num===54)shape([[-.147,0],[.147,0],[.196,.179],[-.196,.179]],x,hi,.106,.115,edge)
       }else if(mode==='stone'){
          strip(x,hi+.112,.107,width+.285,.178,.274,edge)
          for(let s of sides)strip(x+s*width*.528,mid,.05,.093,hi-lo+.069,.14,edge)
       }else if(green){
          strip(x,hi+.029,.111,width+.118,.077,.26,wall)
          P(x,hi+.136,.046,width-.188,.078,0x233d31)
       }
     }
   }
   crown(w,mode,n,trim,wall,ret,course)
 }
 function midTone(mode){return mode==='slade'?0xa89f8f:0xb9afa1}
 // Folded garment sweeps. Irregular hem, ridge at collar, outward shoulder
 // creases, two denser cuffs. All fabric is opaque and shares the colour batch.
 function garment(x,y,z,h,color){
   const pos=[],idx=[],n=12,twist=(random()-.5)*.45
   const tiers=[[0,.072,.115],[.088,.224,.081],[.217,.247,.073],[.64,.227,.049],[1,.241,.064]]
   for(let j=0;j<tiers.length;j++){
     const [t,w,d]=tiers[j],ca=Math.cos(twist*t+.27),sa=Math.sin(twist*t+.27)
     for(let i=0;i<n;i++){
       const a=i*2*radians/n+.049*t
       const dx=d*Math.sin(a)*(1+.24*Math.cos(6*a)),dz=w*Math.cos(a)
       pos.push(x+dx*ca+dz*sa,y-h*t+t*t*.036*Math.sin(a*4),z+dz*ca-dx*sa)
       const u=i+j*n,v=(i+1)%n+j*n
       if(j>0)idx.push(u-n,u,v,v,v-n,u-n)
     }
   }
   for(let i=2;i<n;i++)idx.push(0,i-1,i)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   k.add(geo,color)
   R(x,y,z,x,y+.107,z,.011,0xc4aa87,5)
   B(x,y-.026,z,.149,.074,.127,color)
 }
 function bags(x,z,w,seed){
   const palette=[0xbc5831,0xba8742,0x657258,0xa3352d,0x35424e,0x275c61,0x787066]
   for(let j=0;j<2;j++){
      const y=.936+.627*j
      B(x,y,z,w,.049,.527,0xb88150)
      for(let i=-1;i<=1;i++){
        const tone=palette[(seed+i+1+j*3)%palette.length],u=x+w*.318*i
        B(u,y+.239,z,.339,.441,.178,tone)
        B(u,y+.187,z+.123,.289,.204,.086,tone)
        B(u,y+.281,z+.164,.28,.016,.011,0x7b6451)
        P(u,y+.374,z+.091,.081,.077,0xd1bca1)
        B(u,y+.536,z,.156,.023,.021,tone)
        for(const s of sides)B(u+s*.072,y+.49,z,.02,.1,.021,tone)
      }
   }
   for(const s of sides)B(x+s*w*.467,1.457,z-.187,.035,1.19,.037,0xa0754c)
 }
 // Side-street shops. The first four metres by Greene are an L-shaped
 // return of the main shop, so keep their two sightlines completely clear.
 function shop(w,n){
   const d=w/n,glass=finish('shopglass'),metal=num===55?0x262624:num===33?0xeee7db:0x243936
   const pier=finish(({33:'white',38:'sandstone',54:'cream',55:'limestone'})[num])
   const name=({33:'Acne Studios',38:'FJÄLLRÄVEN',54:'SAVOIR',55:'ISABEL MARANT'})[num]
   const door=({33:8,38:3,54:2,55:3})[num]
   const reverse=num===33||num===54,corner=i=>reverse?w-(i+.5)*d:(i+.5)*d
   const open=w-(num===55?2.1:4.04)
   const warm=k.mat(0xefdeb3)
   warm.emissive.setHex(0xffdb97);warm.emissiveIntensity=.73
   const mainBay=reverse?1:-1
   if(open>0){
     B(-mainBay*(w-open)/2,.012,-1.837,open,.055,3.67,0x70614e)
     B(-mainBay*(w-open)/2,4.119,-1.827,open,.134,3.65,0x4a413a)
     B(-mainBay*(w-open)/2,2.059,-3.588,open,4.1,.061,num===33?0x9b9186:0x53463b)
   }
   strip(0,4.268,.057,w,.764,.536,metal)
   strip(0,4.575,.194,w,.144,.557,pier)
   strip(0,4.471,.187,w,.043,.563,0x857f73)
   strip(0,3.918,.117,w,.105,.473,metal)
   for(let j=0;j<=n;j++){
     const x=(j-n*.5)*d-(j===0?-.144:j===n?.144:0)
     if((num===54||num===38)&&j!==0&&j!==n){
       R(x,.45,.022,x,3.808,.022,.149,pier,10)
     }else strip(x,2.176,.141,.282,3.516,.561,pier)
     strip(x,.277,.206,.362,.539,.609,pier)
     strip(x,.066,.245,.4,.13,.634,0x7e7872)
     caps(x,.523,3.93,.098,.277,pier,true)
   }
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*d,isDoor=j===door||(num===55&&j===8)
     const wd=d-.242
     strip(x,1.945,-.171,wd,3.882,.036,glass)
     strip(x,3.087,-.092,wd,.118,.125,metal)
     for(let s of sides)strip(x+s*(wd-.047)*.5,1.947,-.11,.078,3.87,.195,metal)
     strip(x,isDoor?.077:.242,-.054,wd,isDoor?.155:.485,.325,metal)
     strip(x,.079,.055,wd,.144,.386,0x958d84)
     if(isDoor){
        const span=Math.min(wd,1.97)
        for(let s of sides){
          strip(x+s*(span-.063)*.5,1.514,-.051,.094,3.016,.209,metal)
          strip(x+s*.049,1.514,-.053,.081,3.016,.208,metal)
          R(x+s*.149,.845,.029,x+s*.149,1.65,.029,.018,0xbf9c6a)
        }
        strip(x,.094,.184,wd,.058,.673,pier)
        B(x,.057,-1.073,span,.027,1.593,0x342e29)
        for(let s of sides)for(let a of [.852,1.644])R(x+s*.149,a,-.068,x+s*.149,a,.028,.014,0xbf9c6a)
        strip(x,3.86,.105,wd,.039,.355,warm)
        label(x,4.235,.062,Math.min(wd+.35,2.56),.329,num===55&&j===8?'RE/DONE':name,num!==33)
     }else{
        strip(x,.497,.016,wd,.047,.336,metal)
        strip(x,3.484,-.102,.053,.749,.184,metal)
        if(corner(j)-.5*d>(num===55?2.09:4.03)){
          // Recessed merchandise plinths, lighting track and racks. Rear
          // returns facing the galleries share the reflection atlas.
          B(x,3.711,-1.194,d-.239,.045,.078,0x161718)
          B(x,3.682,-1.194,d-.343,.028,.071,warm)
          B(x,.437,-1.178,d-.503,.87,1.15,num===33?0x8d8075:num===38?0x876442:0xbbae98)
          B(x,.879,-1.178,d-.43,.034,1.22,0xd3c8ad)
          B(x,2.164,-3.424,wd*.7,2.556,.084,num===54?0x846946:num===38?0xb5946d:0x927e67)
          if(num===38){
            bags(x,-1.199,wd*.87,j)
            continue
          }
          if(num===54){
            B(x,.998,-1.242,wd*.88,.248,1.131,0xe1dac8)
            B(x,1.13,-.908,wd*.835,.086,.437,[0x543232,0x59695a,0x846557][j%3])
            for(let s of sides){
              k.sphere(x+s*wd*.196,1.228,-1.577,wd*.197,.131,.235,0xe1d4bf)
              B(x+s*wd*.253,1.347,-1.744,wd*.48,.509,.117,0x544135,0,-.168)
            }
            continue
          }
          if(j%3===0){
            for(let i=0;i<3;i++){
              const u=x+(i-1)*wd*.247,p=.922+[.222,.558,.088][i]
              const bag=[0x6d3f2b,0x2a2827,0xad906b][i]
              B(u,(.889+p)/2,-1.31,.472,p-.889,.418,num===33?0xe9e2d5:0x907f6c)
              B(u,p+.137,-1.31,.394,.274,.174,bag)
              B(u,p+.217,-1.216,.39,.115,.036,bag)
              B(u,p+.16,-1.194,.045,.061,.024,0xbf9c6a)
              for(const s of sides)B(u+.1*s,p+.367,-1.312,.014,.207,.022,bag,0,0,s*.213)
              B(u,p+.47,-1.31,.169,.016,.022,bag)
            }
            continue
          }
          for(let s of sides)R(x+s*wd*.354,.903,-1.47,x+s*wd*.354,2.44,-1.47,.019,0xa99276)
          R(x-wd*.377,2.44,-1.47,x+wd*.377,2.44,-1.47,.021,0xa99276)
          for(let i=-2;i<=2;i++){
             const p=x+wd*.133*i
             const tone=[0x543629,0x70675e,0x343331,0x997359,0xdac9ae,0x474c46][Math.floor(random()*6)]
             garment(p,2.345,-1.47,.621+.482*random(),tone)
          }
        }
     }
   }
 }
 // Quarter-cylinder corner of the Gunther Building. The rotating profiles
 // produce correct tangents at both street lines and true three-dimensional
 // returns on every cornice, rather than a square corner behind a curved sign.
 function gunther(){
   const radius=2.1,angle=radians/2,stone=finish('white')
   const C=(a,r,d,fn)=>k.group(r*Math.sin(a),d,r*Math.cos(a),a,fn)
   // Shell cross section, radius offset + vertical level. Sweep open through
   // 90 degrees, including the undersides of cap mouldings and reveals.
   function ring(bottom,tall,outer,inner,m){
     const xyz=[],n=17,vtx=(j,r,y)=>[(radius+r)*Math.sin(j*angle/n),y,(radius+r)*Math.cos(j*angle/n)]
     for(let i=0;i<n;i++){
       const a=vtx(i,outer,bottom),d=vtx(i,outer,bottom+tall),A=vtx(i,inner,bottom),D=vtx(i,inner,bottom+tall)
       const e=vtx(i+1,outer,bottom),f=vtx(i+1,outer,bottom+tall),E=vtx(i+1,inner,bottom),F=vtx(i+1,inner,bottom+tall)
       xyz.push(...a,...e,...f,...a,...f,...d,...d,...f,...F,...d,...F,...D,...a,...A,...E,...a,...E,...e)
     }
     const geom=new T.BufferGeometry()
     geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
     geom.computeVertexNormals()
     k.add(geom,m)
   }
   ring(.013,.154,.194,-.614,shade)
   ring(.154,.362,.088,-.267,stone)
   ring(.514,3.387,-.112,-.181,g)
   ring(3.036,.068,-.033,-.131,ink)
   ring(3.842,.792,.078,-.473,stone)
   ring(4.349,.142,.158,-.179,stone)
   ring(4.529,.153,.281,-.455,stone)
   for(let i=1;i<=3;i++)C(angle*i/4,radius-.061,0,()=>strip(0,2.147,.077,.047,3.379,.148,ink))
   for(let f=0;f<F;f++){
     const lo=levels[f],hi=levels[f+1],bh=f===0?.723:.286
     ring(lo,bh,.079,-.493,stone)
     ring(lo+bh-.091,.108,.135,-.228,stone)
     ring(lo+bh,hi-lo-bh-.406,-.13,-.223,g)
     ring(hi-.432,.351,.023,-.546,stone)
     ring(hi-.292,.053,.107,-.15,shade)
     ring(hi-.206,.133,.145,-.293,stone)
     ring(hi-.117,.153,.241,-.374,stone)
     ring(hi-.045,.062,.319,-.291,stone)
     ring((lo+bh+hi)*.5-.237,.069,-.054,-.161,0x69635b)
     for(let i=1;i<=3;i++)C(angle*i/4,radius-.092,0,()=>field(0,lo+bh,.031,.051,hi-lo-bh-.398,.094,0x686660))
     for(let s of sides)C(s>0?angle-.035:.035,radius,0,()=>{
       field(0,lo+.064,.071,.218,hi-lo-.162,.515,stone)
       quoin(0,lo+.064,hi-.156,.073,.281,stone)
     })
     if(!f){
       for(let j=0;j<12;j++)C((j+.5)*angle/12,radius+.153,0,()=>{
         B(0,lo+.405,0,.064,.426,.073,stone)
         B(0,lo+.337,0,.121,.145,.112,stone)
       })
       ring(lo+.175,.084,.213,-.268,stone)
       ring(lo+.591,.084,.241,-.273,stone)
       // Curved projecting namepiece, scroll shoulders and fluted terminal urns.
       const y=hi+.016
       ring(y,.363,.431,-.193,stone)
       ring(y+.347,.058,.49,.131,shade)
       ring(y+.41,.061,.526,.039,stone)
       C(angle*.5,radius+.329,0,()=>{
         peak(0,y+.393,.113,2.317,.377,stone,light)
         flowers(0,y+.919,.101,.138,stone)
         for(let s of sides){
           flowers(s*1.032,y+.621,-.039,.112,stone)
           line(s*.836,y+.513,s*.517,y+.734,.056,.076,.125,stone)
         }
       })
       const title=sign('GUNTHER BUILDING')
       for(let i=0;i<10;i++)C(angle*(.5+(i-4.5)*.057),radius+.446,y+.189,()=>{
         const p=new T.PlaneGeometry(.23,.257),uv=p.attributes.uv
         for(let q=0;q<uv.count;q++)uv.setX(q,(i+uv.getX(q))/10)
         k.add(p,title)
       })
       for(let s of sides)C(s>0?angle-.135:.135,radius+.266,y+.42,()=>{
         B(0,.114,0,.263,.228,.27,stone)
         k.sphere(0,.309,0,.126,.153,.126,stone)
         R(0,.413,0,0,.567,0,.036,stone)
       })
     }
   }
   ring(H-cap,cap,.086,-.62,stone)
   ring(H-cap,.121,.211,-.469,stone)
   ring(H-.235,.214,.391,-.549,stone)
   ring(H-.026,.121,.463,-.534,stone)
   for(let j=0;j<8;j++)C((j+.5)*angle/8,radius,0,()=>bracket(0,H-.373,.397,.153,.672,stone))
   ring(H+.042,.024,0,-radius,shade)
 }
 k.front(b,()=>{
   if(num===55){
     k.group(-1.05,0,0,0,()=>elevation(b.w-2.1,N,style,kind))
     k.group(b.w/2-2.1,0,-2.1,0,gunther)
   }else elevation(b.w,N,style,kind)
 })
 if(returns[num]){
   const [n,mode,paint]=returns[num]
   const end=num===54||num===55
   // Tuck square Broome/Grand returns behind Greene's recessed (-21 mm)
   // masonry. At 54 the exposed white end cap otherwise shares the red
   // pier's plane. Stagger horizontal ledges too, preserving the far end,
   // storefront datum, and Gunther's curved junction.
   const round=num===55,cut=round?2.1:.032
   const w=(b.returnWidth||b.depth)-cut
   k.group(b.side*(7.7+cut+w*.5),0,end?20:126,end?radians:0,()=>{
     k.group(0,round?0:.007,end?0:.009,0,()=>elevation(w,n,mode,paint,true))
     shop(w,n)
   })
 }
}
})()
