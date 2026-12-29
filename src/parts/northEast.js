// Greene, east side north of Spring.  The two blocks south use different
// castings.  Details and provenance by address in research/northEast.md.
;(()=>{
const matByKit=new WeakMap(),reliefByKit=new WeakMap()
function fabric(k){
 if(matByKit.has(k))return matByKit.get(k)
 const roll=k.rng(18801881)
 const tex=k.tex(256,512,(g,w,h)=>{
   const fill=g.createLinearGradient(0,0,w,0)
   ;['#504e4d','#948679','#ccbbaa','#c8bdaa','#a9a596','#665f56'].forEach((v,i)=>fill.addColorStop([0,.04,.14,.79,.94,1][i],v))
   g.fillStyle=fill;g.fillRect(0,0,w,h)
   for(let i=0;i<h;i+=7){
    g.fillStyle='#2b261f54';g.fillRect(0,i,w,1.6)
    g.fillStyle='#fffcee42';g.fillRect(0,i+1.4,w,1.6)
   }
   for(let i=0;i<1350;i++){
    g.fillStyle=roll()>.5?'#fffcee15':'#241c1614'
    g.fillRect(roll()*w,roll()*h,22*roll(),1)
   }
   for(const u of [38.5,216.8]){
    g.fillStyle='#4e463962';g.fillRect(u,0,2,h)
    g.fillStyle='#fff9e147';g.fillRect(u+2,0,1,h)
   }
   const shade=g.createLinearGradient(0,0,0,h)
   shade.addColorStop(0,'#160b059b');shade.addColorStop(.14,'#1a100925')
   shade.addColorStop(1,'#39261a12')
   g.fillStyle=shade;g.fillRect(0,0,w,h)
 })
 const m=new k.T.MeshStandardMaterial({map:tex,roughness:.93})
 m.name='North Greene · venetian shades'
 // Linen folds seen through the reflected sky. Their illumination drops
 // towards the hanging rail and wall rather than following the sun.
 const linen=k.tex(128,192,(c,w,h)=>{
  for(let x=0;x<w;x++){
   const t=x/w
   const fold=28*Math.cos(26*t)+14*Math.sin(48*t+.47)+6*Math.sin(151*t)
   const f=Math.round(130+fold+26*t+roll()*9)
   c.fillStyle='rgb('+f+','+(f-11)+','+(f-24)+')'
   c.fillRect(x,0,1,h)
  }
  const wash=c.createLinearGradient(0,0,0,h)
  wash.addColorStop(0,'#27180fdc');wash.addColorStop(.22,'#281c1510')
  wash.addColorStop(.84,'#4b402513');wash.addColorStop(1,'#302621a4')
  c.fillStyle=wash;c.fillRect(0,0,w,h)
 })
 const drape=new k.T.MeshStandardMaterial({map:linen,roughness:.95})
 drape.name='North Greene · linen'
 const set={blind:m,drape}
 matByKit.set(k,set)
 return set
}
function facade(k,b){
 const {T,box:B,plane:P,finish:F}=k
 const n=Number(b.num),W=b.w,H=b.h,r=k.rng(3799+n*317+(Number(b.id)||0)+(b.returning?3:0))
 const glass=F('glass'),clear=F('shopglass'),pale=F('white'),cream=F('cream')
 const red=F('redbrick'),black=F('charcoal'),iron=F('iron'),stone=F('limestone')
 const bronze=0x4b4338,voidM=0x1d1c1b
 const localZ=k.group
 const textile=fabric(k)
 // Most castings sit flush against another solid. Leave off only the
 // hidden face toward the building, keeping both returns and the soffit.
 if(!reliefByKit.has(k)){
  const casting=window.parts.hardware.profiles(k)
  const g=casting(0,1,2,3,4)
  // One shared raised leaf, and one open-sided length of rolled trim.
  // Only the buried mounting faces are removed.
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,.3008,0,-.5,0,.5,.08,0,0,.5,0,-.5,.08,0],3))
  leaf.setAttribute('uv',new T.Float32BufferAttribute([.5,.5,0,0,.5,1,1,0,.5,0],2))
  leaf.setIndex([0,1,2,0,2,3,0,3,4,0,4,1]);leaf.computeVertexNormals()
  const trim=casting(2,3,4)
  reliefByKit.set(k,{block:g,leaf,trim,quad:new T.PlaneGeometry()})
 }
 const {block,leaf,trim:rolled,quad}=reliefByKit.get(k),blockPose=new T.Matrix4()
 const origin=4.65
 const landings=b.hardwareLevels=[]
 // All reveals have solid side returns. The dark plane across the back
 // closes any remaining glints of roof material at highly oblique angles.
 function gap(y0,y1,x0,x1,z,m){
  if(y1>y0&&x1>x0)B((x0+x1)/2,(y0+y1)/2,(z-.475)/2,x1-x0,y1-y0,z+.475,m)
 }
 function belt(y0,y1,z,m,w=W,x=0){
  if(w!==W||n===90||n===122)gap(y0,y1,x-w/2,x+w/2,z,m)
  else if(y1>y0)k.add(rolled,m,blockPose.makeScale(w,y1-y0,z+.475).setPosition(x,(y0+y1)*.5,(z-.475)*.5),w,y1-y0)
 }
 function emboss(x,y,z,w,h,m,d=.06){
  k.add(block,m,blockPose.makeScale(w,h,d).setPosition(x,y,z-d/2))
 }
 function decal(x,y,z,w,h,m){
  k.add(quad,m,blockPose.makeScale(w,h,1).setPosition(x,y,z))
 }
 function grille(x,y,z,w,h,m,rot=0){
  B(x,y,z,w,h,.058,m,0,0,rot)
 }
 // Short radial reliefs, stem leaves, fan motifs. Each uses only a few
 // faces. No sphere segmentation or cutout alpha is needed.
 function petal(x,y,z,w,h,angle,m){
  const dx=Math.cos(angle),dy=Math.sin(angle)
  k.add(leaf,m,blockPose.set(dx*w,-dy*h,0,x,dy*w,dx*h,0,y,0,0,w,z,0,0,0,1))
 }
 function wheel(x,y,z,radius,m,count=7,fan=false){
  for(let j=0;j<count;j++){
   const a=fan?(j/(count-1)-.5)*2.55:j*Math.PI*2/count
   petal(x-Math.sin(a)*radius*.52,y+Math.cos(a)*radius*.52,z,radius*.43,radius,a,m)
  }
  k.rod(x,y,z-.02,x,y,z+.036,radius*.24,m,7)
 }
 // A shaped opening with a curved soffit. Profile is defined from the
 // springing line at y to the crown of the arch, preserving real shadows.
 function arch(x,y,z,w,rise,thick,body,trim,square=false,roof=false){
  const graph=(t)=>rise*(square?Math.pow(Math.max(0,1-t**8),.32):1-t*t)
  function strip(low,high,m){
   const v=[],uv=[],ix=[]
   for(let i=0;i<=12;i++){
    const t=i/6-1,dx=t*w/2
    for(const [a,b] of [low(graph(t)),high(graph(t))]){
     v.push(x+dx,y+a,b);uv.push(dx,a+b)
    }
    const a=i*2
    if(i<12)ix.push(a,a+2,a+1,a+1,a+2,a+3)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(ix);g.computeVertexNormals();k.add(g,m)
  }
  if(roof)strip(()=>[-.04,z],t=>[t,z],body)
  else{
   strip(t=>[t-.01,z],()=>[rise+.085,z],body)
   strip(t=>[t,-.212],t=>[t,z+.088],trim)
  }
  strip(t=>[t,z+.088],t=>[t+thick,z+.088],trim)
  strip(t=>[t+thick,z+.088],t=>[t+thick,z-.009],trim)
 }
 // Tilted light gaps, cut-down occupation blinds and mismatched shades.
 // For venetians, draw a reflecting sheet in front of the blind instead
 // of sticking a decal onto opaque reflective glass.
 function sash(x,low,high,w,z,s,mode='loft',allowAC=false){
  const h=high-low,mid=(low+high)/2
  const slim=mode==='tower',clean=mode==='steel',pane=mode==='pair'||mode==='loft'||clean||mode==='warehouse'
  const weight=slim?.044:.057,half=(w-weight)/2,random=r()
  const blind=mode!=='transom'&&random<(slim?.25:.30),curtain=!slim&&mode!=='warehouse'&&mode!=='transom'&&random>=.30&&random<.455
  P(x,mid,z-.125,w,h,voidM)
  if(blind){
   const drop=Math.min(.98*h,.12*h+random*h*2.4)
   decal(x,high-drop/2,z-.07,w-.034,drop,textile.blind)
   B(x,high-drop,z-.067,w-.041,.022,.019,0x736c63)
  }
  if(curtain){
   for(const dir of [-1,1]){
    const span=w*(.18+.2*Math.abs(Math.sin(x*4.59+low*dir)))
    decal(x+dir*(w-span)*.5,mid,z-.097,span,h-.021,textile.drape)
   }
   if(random>.38){
    P(x,high-h*.146,z-.119,w*.435,.027,0xe5cc96)
    P(x,high-h*.073,z-.119,.015,h*.146,bronze)
   }
  }
  P(x,mid,z,w,h,blind||curtain?clear:glass)
  for(const side of [-1,1]){
   emboss(x+side*half,mid,z+.076,weight,h,s,.088)
   emboss(x,mid+side*(h-weight)*.5,z+.0715,w-.071,weight,s,.083)
  }
  if(pane)emboss(x,mid,z+.0695,clean?.074:.046,h-.047,s,.069)
  const meet=low+h*(clean?.74:mode==='warehouse'?.56:.49)
  if(mode!=='transom')emboss(x,meet,z+.0925,w-.061,clean?.057:.048,s,.093)
  // Back-band, tapered brass keeper and reflected edge of the meeting rail.
  if(low<12&&mode!=='transom'){
    P(x,meet-.038,z+.056,w-.096,.022,0x28241e)
    if(!clean)for(const dir of [-1,1])emboss(x+dir*w*.205,meet+.015,z+.115,.076,.037,bronze,.024)
  }
  if(mode==='warehouse'||mode==='loft'){
   B(x,high-h*.237,z+.037,w-.062,.032,.071,s)
   if(w>2.9)for(const a of [-1,1])B(x+a*w*.287,mid,z+.03,.066,h-.06,.075,s)
  }
  if(mode==='steel'){
   B(x,low+.25,z+.044,w-.04,.065,.084,s)
   for(const d of [-1,1])B(x+w*d*.225,high-h*.133,z+.04,.022,h*.252,.04,s)
  }
  if(allowAC&&random>.925&&w>1.1){
   const cx=x-w*.16,cy=low+.198
   B(cx,cy,z+.189,.654,.368,.428,0xaaa69a)
   P(cx,cy,z+.404,.577,.301,voidM)
   for(let i=-3;i<=3;i++)B(cx,cy+i*.039,z+.414,.555,.018,.021,0x97968e)
   for(const d of [-1,1])B(cx+d*.242,cy-.249,z+.22,.025,.034,.327,iron)
  }
 }
 function course(y,z,x,w,m,profile){
  for(const [dy,dz,hh,tint] of profile){
   const outward=z+dz,depth=Math.max(.04,outward+.082)
   emboss(x,y+dy,outward,w,hh,tint||m,depth)
  }
 }
 const mould=[[.051,.161,.102],[.122,.086,.041],[.16,.194,.035],[.198,.219,.044]]
 function bracket(x,y,z,w,h,m,pair=false){
  for(const axis of pair?[-.42,.42]:[0]){
   const X=x+axis*w,ww=pair?w*.6:w
   emboss(X,y-h*.47,z+.093,ww,h*.91,m,.14)
   emboss(X,y-.102*h,z+.236,ww*1.15,.204*h,m,.26)
   B(X,y-.456*h,z+.097,ww*.84,h*.64,.087,m,0,.43)
   emboss(X,y-.895*h,z+.082,ww*.97,.119*h,m,.146)
  }
 }
 function crown(W,H,bays,m,kind,topHeight=.85){
  const wide=kind==='double',snook=kind==='snook',simple=kind==='tenement'
  const line=H-topHeight,frieze=snook?red:m
  belt(line,H,.011,frieze,W)
  course(line,0,0,W,m,[[.045,.139,.09,snook?stone:m],[.12,.164,.043],[topHeight-.29,.189,.104],[topHeight-.166,.354,.142],[topHeight-.066,.446,.059],[topHeight-.021,.47,.042,iron]])
  const p=(W-.405)/bays
  for(let i=0;i<=bays;i++){
   const x=p*(i-bays/2),edge=!i||i===bays
   const heavy=edge||(wide&&bays===10&&i===5)||(snook&&i%3===0)
   bracket(x,H-.21,.059,heavy?.244:.146,topHeight-.299,m,kind==='loft'&&edge)
   if(wide&&heavy){
    emboss(x,H+.019,.225,.358,.204,m,.35)
    wheel(x,H+.077,.149,.294,m,5,true)
   }
   if(i===bays)continue
   const xx=x+p/2
   if(snook){
    const nn=Math.round((p-.523)/.10)
    for(let j=0;j<nn;j++){
     const at=xx+(j-(nn-1)/2)*.1
     P(at,line+.304,.033,.076,.264,j%3===0?0x7b4333:0x915244)
    }
   }else if(wide){
    const step=p/3
    for(let j=-1;j<=1;j++){
     const u=xx+j*step
     P(u,line+.323,.014,step-.058,.321,0x998978)
     wheel(u,line+.176,.036,.315,m,7,true)
    }
   }else if(!simple){
    emboss(xx,line+.29,.06,p-.47,.253,m,.05)
    P(xx,line+.29,.061,p-.535,.198,0x8a8177)
    emboss(xx,line+.29,.079,p-.618,.132,m,.033)
   }
   if(!snook&&!simple){
    const pieces=Math.floor(p/.237)
    for(let j=0;j<pieces;j++)emboss(xx+p*((j+.5)/pieces-.5),H-.288,.277,.107,.105,m,.149)
   }
  }
 }
 function levels(top,count,slant=.036){
  const a=[]
  for(let i=0;i<=count;i++)a.push(origin+(top-origin)*(i+slant*i*(count-i))/count)
  return a
 }
 function masonry(){
  const snook=n===90,bays=b.returning?(snook?3:5):snook?9:3,step=snook?.86:.71
  const line=levels(H-step,4,.034)
  const major=snook?1.069:b.returning?1.38:.888,p=(W-major)/bays,minor=snook?.684:major
  const lintel=snook?stone:0xbbb0a3,s=snook?black:iron
  for(let i=0;i<4;i++){
   const y=line[i],h=line[i+1],bottom=y+(snook?.693:.58),top=h-(snook?.642:.565)
   landings.push(bottom-.139)
   belt(y,bottom,-.046,red);belt(top,h,-.046,red)
   if(i===0)course(y,0,0,W,iron,mould)
   for(let j=0;j<=bays;j++){
    const a=j*p-(W-major)/2,d=snook&&j%3===0,ww=d?major:minor
    gap(y,h,a-ww*.5,a+ww*.5,d?.06:-.01,red)
    if(snook){
     B(a,(y+h)/2,d?.067:.002,ww-.105,h-y,.064,red)
     emboss(a,top+.117,d?.122:.045,ww+.034,.243,lintel,.106)
     if(d)B(a,top+.262,.065,ww+.134,.061,.143,lintel)
    }
    if(j===bays)continue
    const x0=a+ww*.5,x1=a+p-((snook&&(j+1)%3===0)?major:minor)*.5
    const w=x1-x0,x=x0+w/2
    sash(x,bottom,top,w,-.232,s,snook?'loft':'single',true)
    emboss(x,bottom-.059,.111,w+.165,.118,lintel,.355)
    emboss(x,top+.107,snook?.013:.115,w+.095,.218,lintel,.299)
    if(snook){
     B(x,bottom-.163,.007,w+.132,.042,.106,stone)
     B(x,top+.262,.002,w,.062,.117,stone)
    }else{
     course(top+.211,.013,x,w+.265,lintel,[[.02,.116,.044],[.071,.171,.062]])
     for(const d of [-1,1])emboss(x+d*(w/2+.054),top+.051,.079,.114,.325,lintel,.14)
    }
   }
  }
  crown(W,H,bays,snook?iron:black,snook?'snook':'tenement',step)
 }
 function column(x,lo,hi,width,m,style,pilaster){
  const h=hi-lo,y=(lo+hi)/2,depth=pilaster?.148:.065
  if(pilaster){
   emboss(x,y,depth,width-.033,h,m,.209)
   emboss(x,y,depth+.049,width*.67,h-.273,m,.084)
   P(x,y,depth+.052,width*.504,h-.515,0x877f74)
   emboss(x,y,depth+.058,width*.409,h-.607,m,.031)
  }else if(style==='mett'){
   k.rod(x,lo+.093,.022,x,hi-.174,.022,width*.289,m,10)
   for(const u of [lo+.093,hi-.195])k.rod(x,u-.031,.022,x,u+.031,.022,width*.344,m,10)
   for(let j=-1;j<=1;j++)petal(x+width*j*.192,hi-.131,.177,.077,.173,-.21*j,m)
  }else{
   emboss(x,y,depth+.02,width*.69,h,m,.164)
   const count=style==='double'?4:2
   for(let i=0;i<count;i++)emboss(x+width*.56*((i+.5)/count-.5),y,.124,.041,h-.297,m,.044)
  }
  const top=pilaster?.281:.216
  emboss(x,hi-.049,top,width*.979,.105,m,.272)
  emboss(x,hi-.129,top-.045,width*.817,.068,m,.216)
  emboss(x,lo+.046,top-.022,width*.909,.091,m,.255)
  if(!pilaster&&(style==='double'||style==='loft')){
   for(const s of [-1,1]){
    const X=x+width*s*.319
    k.rod(X,hi-.11,.151,X,hi-.11,.21,.067,m,8)
    k.rod(X,hi-.11,.21,X,hi-.11,.222,.031,0xa1998b,7)
   }
  }
 }
 function cast(){
  const pair=n===98||n===100,double=n===114||n===118
  const style=pair?'mett':double?'double':'loft'
  const stories=double||n===112?5:n===102?2:4
  const bays=double?(W>20?10:5):n===112?5:3
  const frontH=pair?22.79:double?28.346:H
  const top=double?.973:pair?.811:.88
  const line=levels(frontH-top,stories,.033)
  const m=pair||double||n===96?cream:pale
  const frame=n===102?0xb3ab99:pair?0x766656:n===96?bronze:black
  const support=double?.481:pair?.416:n===112?.478:.508
  const pitch=(W-support)/bays,ww=pitch-support
  if(frontH<H-.03){
   // Set higher rooftop additions back behind the continuous paired cornice.
   b.streetH=frontH;b.setback=double?2.5:3.2
   B(0,frontH-.073,-.5*b.setback-.19,W,.14,b.setback+.38,black)
   B(0,(frontH+H)/2,-b.setback-.22,W-1.2,H-frontH,.51,iron)
   B(0,H-.088,-b.setback,W-1.2,.112,.171,black)
   const ribs=Math.ceil(W/.433)
   for(let j=0;j<=ribs;j++)
    B((W-1.28)*(j/ribs-.5),(frontH+H)/2,-b.setback+.061,.031,H-frontH,.074,iron)
  }
  for(let i=0;i<stories;i++){
   const y=line[i],next=line[i+1]
   const low=y+(pair&&i===0?.811:i===0?.681:.529),high=next-(i===stories-1?.346:.388)
   const last=i===stories-1
   const archRise=double&&last?.302:pair?.21:n===96?.152:n===112&&last?.269:0
   landings.push(low-.11)
   belt(y,low,-.034,m);belt(high,next,-.034,m)
   course(y,0,0,W,m,mould)
   B(0,y+.27,.025,W,.042,.227,m)
   if(i===0||i===2)B(0,y+.066,.196,W,.053,.045,stone)
   for(let j=0;j<=bays;j++){
    const x=(j-bays/2)*pitch,major=j===0||j===bays||(double&&bays===10&&j===5)
    B(x,(high+low)/2,-.183,support,high-low,.323,m)
    column(x,y+.285,next-.276,support,m,style,major)
    if(pair&&!major)wheel(x,next-.139,.019,.123,m)
    if(j===bays)continue
    const cx=x+pitch*.5
    const sashType=pair||double||n===102?'pair':'loft'
    sash(cx,low,high,ww,-.204,frame,sashType,n!==102)
    emboss(cx,low-.059,.088,ww+.076,.119,m,.304)
    emboss(cx,low-.137,.042,ww+.101,.044,m,.154)
    if(archRise){
     arch(cx,high-archRise-.034,-.029,ww,archRise,.08,m,m,pair)
     if(!pair){
      emboss(cx,high+.058,.105,.197,.237,m,.208)
      emboss(cx,high+.071,.136,.133,.178,m,.115)
      emboss(cx,high+.202,.144,.222,.058,m,.139)
     }
    }else{
     B(cx,high+.038,-.042,ww+.104,.08,.334,m)
     B(cx,high+.098,.007,ww+.139,.053,.166,m)
    }
    if(i===0&&pair){
     P(cx,y+.474,-.031,ww-.113,.239,0x907e69)
     emboss(cx,y+.474,.004,ww-.163,.183,m,.063)
     for(const sign of [-1,1])for(const flip of [-1,1])
      grille(cx+sign*.065,y+.474+flip*.041,.034,.151,.018,m,sign*flip*.53)
    }else if(i===0||double){
     emboss(cx,y+.354,.027,ww-.143,.049,m,.085)
    }
   }
  }
  crown(W,frontH,bays,m,style,top)
 }
 function mercer(){
  // Lombardi's paired expression of the lower castings is seven bays.
  // An open terrace separates the fifth-story front from two attic floors.
  const L=22.8,inset=3.4
  b.streetH=L;b.setback=inset
  for(const upper of [false,true]){
   const w=upper?W-1.2:W,lo=upper?L:origin,hi=upper?H:L
   const fy=upper?.353:.589,d=(hi-lo-fy)/(upper?2:4),p=(w-.38)/7
   localZ(0,0,upper?-inset:0,0,()=>{
    for(let row=0;row<(upper?2:4);row++){
     const y=lo+d*row,bot=y+.622,top=y+d-.699
     belt(y,bot,-.02,pale,w);belt(top,y+d,-.022,pale,w)
     course(y,.002,0,w,pale,[[.051,.133,.104],[.128,.064,.064]])
     for(let j=0;j<=7;j++){
      const x=(j-3.5)*p
      gap(bot,top,x-.19,x+.19,.003,pale)
      emboss(x,y+d*.5,.093,.175,d-.267,pale,.11)
      for(let s of [-1,1])emboss(x+s*.111,y+d*.5,.061,.039,d-.31,pale,.076)
      if(j===7)continue
      const cx=x+p*.5,ww=p-.38
      sash(cx,bot,top,ww,-.185,iron,'steel')
      emboss(cx,bot-.051,.063,ww+.058,.101,pale,.265)
      emboss(cx,top+.052,.131,ww+.187,.102,pale,.321)
      emboss(cx,top+.131,.166,ww+.209,.057,pale,.227)
      P(cx,top+.366,-.019,ww-.159,.286,0xa29d92)
      emboss(cx,top+.366,.008,ww-.224,.228,pale,.036)
     }
    }
    belt(hi-fy,hi,.047,pale,w)
    course(hi-.313,.012,0,w,pale,[[.033,.131,.067],[.111,.274,.103],[.233,.348,.126],[.302,.353,.044,iron]])
    if(!upper){
     arch(0,hi-.029,.171,5.143,.604,.097,pale,pale,false,true)
    }
   })
  }
  B(0,L-.055,-1.9,W,.11,3.8,0x665d52)
  for(const sign of [-1,1]){
   B(sign*(W/2-.078),L+.295,-1.95,.156,.59,3.9,iron)
   B(sign*4.814,L+.49,-.711,4.25,.042,.052,iron)
   for(let j=-9;j<=9;j++)B(sign*4.814+.235*j,L+.246,-.711,.026,.492,.026,iron)
  }
 }
 function inscription(){
  const texture=k.tex(1024,80,(g,w,h)=>{
   g.font='38px Georgia, serif'
   g.textAlign='center'
   for(let [dy,color] of [[2,'#fff1d3'],[-1,'#6c5c4e'],[0,'#8d7f71']]){
    g.fillStyle=color
    Array.from('CHARLES  BROADWAY  ROVSS').forEach((c,j)=>g.fillText(c,w*.5+(j-11.5)*39,h*.5+15+dy))
   }
  })
  const m=new T.MeshStandardMaterial({map:texture,alphaTest:.39,roughness:.8})
  m.userData.noShadow=true
  decal(0,8.192,.19,W*.443,1.026,m)
 }
 function rouss(){
  // The projecting rustication and the five-part base are taken from
  // TPG Architecture sheet LPC-02. Side windows sit directly over doors.
  const z=8.89,baseW=W*.5,trim=F('sandstone')
  const bay=[-.36,-.168,0,.168,.36]
  const low=5.405,high=7.615
  const centers=bay.map(q=>q*W),widths=bay.map(q=>(Math.abs(q)>.3?.043:.101)*W)
  const joint=(a,c,lo,hi)=>{
   gap(lo,hi,a,c,-.062,red)
   for(let j=0;j<6;j++){
    const y=origin+j*.501,bot=Math.max(y,lo),top=Math.min(y+.461,hi)
    if(top>bot)gap(bot,top,a,c,.082,red)
   }
  }
  for(let j=0;j<=5;j++){
   const a=j===0?-baseW:centers[j-1]+widths[j-1]/2
   const c=j===5?baseW:centers[j]-widths[j]/2
   joint(a,c,origin,high)
   if(j===5)continue
   const x=centers[j],w=widths[j],edge=!j||j===4
   if(edge)joint(x-w/2,x+w/2,origin,low)
   else{
    gap(origin,low,x-w/2,x+w/2,.007,stone)
    for(const [s,wf] of [[-.282,.329],[0,.166],[.282,.329]]){
     P(x+s*w,5.016,.023,w*wf,.438,0xa69580)
     B(x+s*w,5.016,.044,w*wf-.063,.363,.095,0xd6c8b3)
    }
    B(x,5.282,.065,w,.066,.135,stone)
    B(x,origin+.054,.064,w,.087,.123,black)
   }
   sash(x,low,high,w,-.174,black,edge?'single':'transom')
   if(!edge)for(let s of [-1,1])B(x+s*w*.276,(low+high)/2,-.099,.078,high-low,.092,black)
   B(x,low-.058,-.029,w+.104,.114,.308,stone)
  }
  belt(high,z,.134,stone)
  course(high,0,0,W,stone,[[.033,.232,.072],[.119,.179,.11],[.223,.191,.06],[1.059,.24,.109],[1.155,.338,.086],[1.214,.454,.093,iron],[1.262,.502,.047,black]])
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)wheel(side*(W*.293+j*1.9),8.195,.162,.218,trim,9)
   for(const u of [.226,.347,.433])B(side*u*W,8.209,.141,.022,.758,.019,0x7d6554)
  }
  inscription()
  // Rouss has three paired central stacks and two isolated end stacks.
  // Nine regular floors and a decorative attic above the inscribed base.
  const count=10,step=(H-1.11-z)/count
  const X=[-.36,-.216,-.131,-.042,.042,.131,.216,.36].map(v=>v*W)
  const w=.051*W
  for(let i=0;i<count;i++){
   const y=z+i*step,y1=y+step
   const bottom=y+.592,top=y1-.522
   belt(y,bottom,-.021,red);belt(top,y1,-.021,red)
   for(let j=0;j<=8;j++){
    const a=!j?-baseW:X[j-1]+w/2,c=j===8?baseW:X[j]-w/2
    gap(bottom,top,a,c,-.021,red)
    if(j===8)continue
    const x=X[j],edge=j===0||j===7
    sash(x,bottom,top,w,-.26,black,'tower')
    B(x,bottom-.07,-.077,w+.105,.143,.303,i===8?stone:0x9d6950)
    if(i===count-1){
     arch(x,top-.281,-.016,w,.253,.102,red,trim)
     B(x,top+.014,.07,.162,.247,.188,trim)
    }
    if(edge)continue
    if(j%2===1){
     const mid=(x+X[j+1])/2
     gap(y+.203,bottom-.183,mid-1.57,mid+1.57,.014,red)
     if(i===count-2)emboss(mid,top+.231,.074,3.609,.093,trim,.116)
    }
   }
   if(i===count-2)course(y-.007,-.03,0,W,trim,[[.033,.167,.066],[.13,.253,.132]])
   if(i===count-1){
    course(y,.05,0,W,trim,[[.048,.21,.096],[.225,.37,.224],[.395,.47,.104]])
    for(let j=0;j<39;j++)bracket((j-19)*(W-.304)/38,y+.149,.043,.164,.45,trim)
   }
  }
  belt(H-1.11,H,.023,red)
  for(const x of X){
   emboss(x,H-.75,.097,w+.204,.061,trim,.201)
   petal(x,H-.583,.071,.244,.244,0,stone)
  }
  B(0,H-.111,.034,W,.221,.39,trim)
  B(0,H-.038,.054,W,.076,.503,iron)
  // Recessed industrial sash on the exposed south wall above Cartier.
  // The uninterrupted side wall is backed by the main building solid.
  // A thin additional outer wythe reveals each opening in profile.
  localZ(W*.5,0,0,Math.PI/2,()=>{
   const depth=b.depth-.02
   const pos=[4.45,7.95,11.45,15.15,19.07,22.56,26.05,29.54].filter(x=>x<depth-1.2)
   function side(x0,x1,y0,y1){
    B((x0+x1)*.5,(y0+y1)*.5,.074,x1-x0,y1-y0,.134,F('buffbrick'))
   }
   for(let j=0;j<=pos.length;j++){
    const x=pos[j]??depth+.644
    side(j?pos[j-1]+.644:.042,x-.644,15.1,H-.08)
    if(j===pos.length)break
    let y0=15.1
    for(let i=2;i<count;i++){
     const y=z+i*step+.592,h=step-1.114,mid=y+h*.5
     side(x-.644,x+.644,y0,y)
     P(x,mid,.019,1.288,h,glass)
     P(x,mid,.04,1.285,.067,black)
     for(const s of [-1,1]){
      P(x+.612*s,mid,.042,.063,h,black)
      P(x,mid+s*(h-.08)/2,.042,1.158,.08,black)
     }
     B(x,y-.061,.139,1.413,.122,.189,0xa08570)
     y0=y+h
    }
    side(x-.644,x+.644,y0,H-.08)
   }
   B(depth*.5,H-.091,.085,depth,.154,.249,iron)
   B(.15,(15.1+H)/2,.083,.25,H-15.1,.153,red)
  })
  // A blind party wall emerges above the lower building on Prince's side.
  // Ties are inset into bond joints, the lead cap returns over both edges.
  localZ(-W*.5,0,0,-Math.PI/2,()=>{
   const d=b.depth-.12,ox=0x654439
   B(-d*.5,H-.117,.031,d,.139,.159,iron)
   B(-d*.5,H-.273,.016,d,.176,.083,ox)
   B(-.68,(H+28.1)*.5,.024,1.22,H-28.1,.082,red)
   B(-d+.282,(H+28.1)*.5,.03,.542,H-28.1,.082,red)
   for(const x of [-d+.79,-19.35,-5.37]){
    B(x,38.14,.058,.114,20.994,.116,0x665248)
    for(let j=0;j<5;j++)B(x,29.6+j*step,.077,.208,.17,.151,ox)
   }
   for(let j=0;j<5;j++){
    const y=z+(j+5)*step-.097
    for(let i=1;i<=7;i++){
     const x=-1.4-i*3.627
     if(Math.abs(x+19.35)<.25)continue
     for(const side of [-1,1])B(x,y,.034,.072,.426,.041,iron,0,0,.79*side)
     B(x,y,.064,.086,.086,.055,ox)
    }
   }
  })
 }
 if(n===90||n===122)masonry()
 else if(n===92)mercer()
 else if(n===104)rouss()
 else cast()
}
window.parts.northEast=function(k,b){
 k.front(b,()=>facade(k,b))
 if(b.num===90||b.num===122){
  const south=b.num===90,depth=b.returnWidth||b.depth
  k.group(b.x+depth*.5,0,b.z+(south?1:-1)*b.w*.5,south?0:Math.PI,
   ()=>facade(k,{...b,w:depth,returning:true}))
 }
}
})()
