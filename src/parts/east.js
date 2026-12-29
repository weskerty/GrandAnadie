// Greene Street, east side. LPC SoHo–Cast Iron Historic District report,
// pp. 59, 99–101 (1973), and NYC building footprints & LPC materials.
// 56 is the brick Greene return of 464–468 Broome. The report gives ten
// Greene bays in its Broome description and eight in the secondary index.
// 66 & 68 were commissioned separately but share Snook's structural grid.
// Window treatments, ornamental profiles and repaints are interpretations.
;(()=>{
window.parts.east = function(k) {
 const {T,box:B,plane:P,mat,finish:F}=k
 const dark=F('charcoal'),glass=F('glass'),warm=F('cream'),stone=F('limestone'),pale=F('white')
 const reveal=mat(0x524b43,.94),bronze=mat(0x65564a,.59,.28)
 const clear=F('shopglass')
 const plum=mat(0x854939,.65,.19),rust=mat(0x995944,.62,.17)
 const back=mat(0x262725,.95),shutter=F('iron')
 const rows={
 // levels above store, bays, field, lintel, sash, pier, arch, sash divisions
  56:[4,10,F('redbrick'),stone,dark,1.35,0,2],
  58:[4,6,pale,pale,bronze,.52,.28,2],
  62:[4,6,warm,warm,dark,.51,0,2],
  66:[4,3,stone,warm,dark,.41,.17,2],
  68:[4,4,plum,rust,bronze,.41,.17,2],
  70:[3,3,F('redbrick'),stone,dark,1.22,0,2],
  78:[5,4,stone,warm,dark,.45,0,2],
  80:[4,6,pale,pale,dark,.48,.18,2],
  84:[5,6,F('redbrick'),F('sandstone'),dark,.92,.28,2]
 }
 const rng=k.rng(4851873)
 // Cross-hatched textile blinds with a darker gradient inside the reveal.
 const linen=new T.MeshStandardMaterial({
   map:k.tex(128,256,(c,w,h)=>{
    let g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#665e54');g.addColorStop(.18,'#b7ae9e')
    g.addColorStop(.86,'#d1c9b9');g.addColorStop(1,'#ada795')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<2500;i++){
     c.fillStyle=rng()>.5?'#3028200e':'#ffffff0c'
     c.fillRect(w*rng(),h*rng(),rng()*9,.9)
    }
    for(let i=0;i<h;i+=5){
     c.fillStyle='#130f0b24';c.fillRect(0,i,w,1)
     c.fillStyle='#fffdea38';c.fillRect(0,i+1,w,1)
    }
    for(const u of [14,113]){c.fillStyle='#4f473b54';c.fillRect(u,0,1.5,h)}
   }),roughness:.95
 })
 const dateTex=k.tex(384,128,(c,w,h)=>{
  c.font='bold 105px Georgia, serif';c.textAlign='center';c.fillStyle='#f8ebd0'
  c.fillText('1 8 7 2',w/2,106)
  c.fillStyle='#655b4f';c.fillText('1 8 7 2',w/2,102)
 })
 const year=new T.MeshStandardMaterial({map:dateTex,alphaTest:.36,roughness:.75})
 year.userData.noShadow=true

 // Triangle strips for molded arches. Build the underside and vertical
 // face separately so the highlight breaks cleanly at the bead.
 function band(x,y,z,w,rise,thickness,d,m,filled=false,n=10){
  const vs=[],uv=[],indices=[]
  function strip(backEdge){
   const base=vs.length/3
   for(let j=0;j<=n;j++){
    const u=j/n,xx=x+(u-.5)*w,hh=rise*(1-(2*u-1)**2)
    if(backEdge)vs.push(xx,y+hh,z-d,xx,y+hh,z)
    else vs.push(xx,y+(filled===true?0:hh),z,xx,y+(filled==='above'?rise:hh)+thickness,z)
    uv.push(u,0,u,1)
    const a=base+j*2
    if(j<n)indices.push(a,a+2,a+1,a+1,a+2,a+3)
   }
  }
  strip(false)
  if(!filled)strip(true)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vs,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
  k.add(g,m)
 }
 // The box and plane helpers tile in metres. Fabric and lettering each
 // use exactly one full texture in the local XY plane.
 function decal(x,y,z,w,h,m){
  k.add(new T.PlaneGeometry(w,h).translate(x,y,z),m)
 }
 function panel(x,y,z,w,h,body,shadow){
  B(x,y,z,w,h,.065,body)
  P(x,y,z+.034,w-.065,h-.052,shadow)
  B(x,y,z+.04,w-.112,h-.096,.03,body)
 }
 function circular(x,y,z,r,m){
  k.rod(x,y,z-.03,x,y,z+.025,r,m,10)
 }
 // Accordion leaves stored upright in the jamb, with paired hinge straps.
 // The 1973 survey records retained iron shutters at 58 and 68.
 function foldedShutters(x,y,z,w,h,m){
  for(let side of [-1,1]){
   const xx=x+side*(w*.5-.047)
   for(let i=0;i<3;i++)B(xx-side*i*.021,y+h*.5,z,.015,h-.072,.17,m,side*(i===1?.074:-.074))
   for(const t of [.12,.52,.88])B(xx-side*.014,y+t*h,z+.024,.106,.054,.168,bronze)
  }
 }
 function sash(x,base,w,h,z,sashMat,divisions,top,seed,shade){
  const center=base+h/2,edge=.064,meet=base+h*(top?.41:.49)
  B(x,center,z-.081,w,h,.082,back)
  const partial=seed<.38&&shade
  if(!partial)P(x,center,z,w-.06,h-.06,glass)
  else P(x,center,z+.021,w-.06,h-.06,clear)
  // Blinds and AC hardware vary by occupant rather than by floor plate.
  if(partial){
   const drop=(.16+seed*1.63)*h
   decal(x,base+h-drop*.5,z+.008,w-.075,drop,linen)
   B(x,base+h-drop,z+.015,w-.07,.029,.023,bronze)
  }else if(seed>.955){
   const cx=x-w*.18,cy=base+.227
   B(cx,cy,z+.136,.645,.369,.34,stone)
   B(cx-.045,cy,z+.31,.468,.285,.018,reveal)
   for(let j=-3;j<=3;j++)B(cx-.045,cy+j*.036,z+.32,.463,.014,.029,stone)
   B(cx+.243,cy+.05,z+.31,.072,.093,.027,sashMat)
  }
  for(const sign of [-1,1]){
   B(x+sign*(w-edge)*.5,center,z+.042,edge,h,.095,sashMat)
   B(x,center+sign*(h-edge)*.5,z+.044,w-.11,edge,.09,sashMat)
  }
  B(x,meet,z+.055,w-.09,.055,.106,sashMat)
  for(let i=1;i<divisions;i++)B(x+w*(i/divisions-.5),center,z+.041,.035,h-.095,.064,sashMat)
  if(top)B(x,base+h*.763,z+.046,w-.09,.033,.076,sashMat)
 }
 function column(x,y0,y1,z,d,body,accent,round,flute){
  const mid=(y0+y1)*.5,h=y1-y0
  if(round){
   k.rod(x,y0+.13,z,x,y1-.2,z,d*.35,body,12)
   for(const [y,w] of [[y0+.135,.46],[y0+.235,.41],[y1-.22,.44]])
    k.rod(x,y-.049,z,x,y+.049,z,d*w,accent,10)
  }else{
   B(x,mid,z,d*.78,h-.08,.16,body)
   B(x,mid,z+.083,d*.6,h-.59,.054,accent)
   if(flute){
    for(let i=-1;i<=1;i++)B(x+d*i*.155,y1-.77,z+.122,.023,.81,.025,body)
   }else P(x,mid,z+.112,d*.34,h-.81,body)
  }
  for(const [y,w,h,t] of [[y0+.067,.91,.134,.30],[y1-.068,1.06,.139,.345],[y1-.164,.89,.068,.282]])
   B(x,y,z,d*w,h,t,accent)
 }
 function fascia(y,W,trim,depth){
  B(0,y+.014,-.012,W,.103,.43,trim)
  B(0,y+.10,-.01,W,.054,.32,trim)
  B(0,y-.087,.013,W,.054,.24,trim)
  B(0,y-.043,.048,W,.053,depth,trim)
 }
 function cornice(W,H,n,m,bays){
  const simple=n===56||n===70
  B(0,H-.35,-.152,W,.7,.625,m)
  B(0,H-.08,.106,W,.14,.625,m)
  B(0,H-.186,.12,W,.066,.457,m)
  B(0,H-.633,.068,W,.122,.326,m)
  B(0,H-.733,.01,W,.078,.344,m)
  B(0,H-.02,.03,W+.025,.064,.806,shutter)
  const f=W/bays
  for(let i=0;i<bays;i++){
   let x=(i+.5)*f-W/2
   if(simple&&!(n===56&&i>=bays-2))continue
   if(n===62||n===80){
    panel(x,H-.428,.193,f-.69,.263,m,reveal)
    circular(x,H-.428,.257,.089,m)
   }
   const teeth=Math.ceil(f/.33)
   for(let q=0;q<teeth;q++) B(x+f*((q+.5)/teeth-.5),H-.252,.213,.114,.106,.19,m)
  }
  if(!simple){
   for(let i=0;i<=bays;i++){
    let x=(W-.48)*(i/bays-.5)
    for(let dx of n===62?[-.1,.1]:[0]){
     B(x+dx,H-.44,.208,.131,.363,.169,m)
     B(x+dx,H-.33,.243,.157,.148,.248,m)
     B(x+dx,H-.446,.258,.116,.233,.108,m,0,.41)
    }
   }
  }
  if(n===62){
   band(0,H,.24,5.52,.84,.05,.42,m,true,28)
   band(0,H,.326,5.57,.84,.092,.31,m,false,28)
   band(0,H+.093,.382,5.69,.84,.044,.31,m,false,28)
   decal(0,H+.38,.25,1.42,.473,year)
  }
 }
 function draw(b) {
  const n=+b.num
  if(!rows[n])return
  const [N,count,wall,mold,frame,pier,rise,div]=rows[n]
  const W=b.w, snook=n===66||n===68,iron=n===58||snook||n===62||n===80
  const H=snook?23.08:b.h
  const pitch=(W-pier)/count
  const level=i=>4.65+(H-5.35)*(i+.045*i*(N-i))/N
  const shaft=n===58||n===62
  k.front(b,()=>{
   // A recessed dark reveal closes oblique views into the shallow cavity.
   B(0,(H+4.65)/2,-.438,W-.024,H-4.65,.084,reveal)
   for(let i=0;i<N;i++){
    const y=level(i),v=level(i+1),h=v-y
    const base=y+(i===0&&n===62?1:.62)
    const top=v-(iron?.44:.53),wh=top-base
    const glazeZ=iron?-.181:-.235
    const lower=base-y,upper=v-top
    B(0,y+lower*.5,-.192,W,lower,.384,wall)
    B(0,v-upper*.5,-.192,W,upper,.384,wall)
    if(iron){
     fascia(y+.126,W,mold,snook?.274:.339)
     B(0,y+.24,.019,W,.049,.19,mold)
    }else{
     if(n===56||n===84||i===0)B(0,y+.094,.006,W,.12,.142,mold)
     if(n===78&&i===1)B(0,y-.011,.05,W,.158,.26,mold)
    }
    for(let j=0;j<=count;j++){
     const x=pitch*(j-count*.5)
     const edge=j===0||j===count
     const projection=(n===62&&(j<2||j>count-2))||(n===56&&j<=2)
     const d=projection?.072:0
     B(x,base+wh*.5,-.19+d*.5,pier,wh,.38+d,wall)
     if(iron){
      column(x,y+.28,v-.181,d+.012,pier,wall,mold,shaft&&!projection&&!edge,n===62||snook)
      if(edge&&n!==62)B(x,y+h*.5,.02,pier*.3,h-.81,.19,mold)
     }else if(n===56&&[0,2,count-2,count].includes(j)){
      const steps=Math.round((h-.21)/.44)
      for(let r=0;r<steps;r++){
       const hh=(h-.21)/steps
       B(x,y+.19+hh*(r+.5),.022,r%2?.48:.71,hh-.019,.099,mold)
      }
     }else if(n===78){
      const outer=edge||j===2
      const foot=outer?.072:.024
      B(x,y+h*.5,.004,pier*.87,h,foot*2,wall)
      B(x,v-.308,foot,pier*.91,.25,.101,mold)
      for(let r=0;r<4;r++)B(x,y+h*(.16+r*.196),foot*.5,pier,.138,foot+.049,F('redbrick'))
     }
     if(j===count)continue
     const cx=x+pitch*.5,ww=pitch-pier
     const out=(n===62&&(j===0||j===count-1))||(n===56&&j<2)
     const off=out?.078:0
     // Place each window inside a full-depth, shadowed structural opening.
     sash(cx,base,ww,wh,glazeZ+off,frame,div,n===58||n===80||n===56,rng(),i!==N-1)
     if(n===58||n===68)foldedShutters(cx,base,-.018,ww,wh-rise-.05,n===68?plum:shutter)
     B(cx,base-.037,off-.03,ww+.19,.102,.331,mold)
     if(iron){
      B(cx,base-.128,.036+off,ww+.064,.064,.144,mold)
      B(cx,top-.023,off-.023,ww+.09,.076,.22,mold)
      if(n===62&&out&&i===0){
       P(cx,y+.655,.002,ww,.547,reveal)
       for(let j=-4;j<=4;j++){
        const x0=cx+j*ww*.106
        k.rod(x0,y+.41,.117,x0,y+.92,.117,.043,mold,6)
        k.rod(x0,y+.51,.117,x0,y+.672,.117,.073,mold,6)
       }
       B(cx,y+.392,.109,ww,.081,.17,mold)
      }else if(n===62&&i===0)panel(cx,y+.642,.026,ww-.064,.438,wall,bronze)
     else if(n===80||n===58||snook)panel(cx,y+.394,.017,ww-.206,.186,wall,bronze)
     }else{
      if(n!==84) B(cx,top+.096,.015,ww+.334,.206,.151,mold)
      if(n===56&&j<2)panel(cx,y+.372,.04,ww+.2,.282,wall,reveal)
      if(n===70)B(cx,top+.224,.046,ww+.409,.08,.176,mold)
     }
     if(rise>0){
      const r=Math.min(rise,upper-.117),zz=off+.105,dy=top-r-.049
      // Low segmental archivolts with pronounced impost blocks.
      band(cx,dy,.004,ww,r,.068,.1,wall,'above')
      band(cx,dy,zz,ww+.109,r,.118,.289,mold)
      band(cx,dy+.116,zz+.031,ww+.149,r,.043,.132,mold)
      if(n!==80)B(cx,top+.055,zz+.008,.132,.244,.083,mold)
      for(const side of [-1,1])B(cx+side*ww*.5,dy,off+.02,.156,.078,.20,mold)
     }
    }
   }
   cornice(W,H,n,n===70||n===56||n===78?dark:mold,count)
  })
 }
 for(const b of k.buildings)if(+b.side===1){
   if(k.phases)k.phases(()=>draw(b))
   else draw(b)
 }
}
})()
