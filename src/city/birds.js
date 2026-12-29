// Park wildlife. Coordinates are small habitat islands in the local city projection.
// Heights follow the actual authored water and plaza tops, including the south Pond overlay.
;(()=>{
const {PI,sin,cos,abs,hypot,min,max,atan2}=Math,tau=2*PI
const smooth=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const pulse=(t,c,w)=>smooth(1-abs(t-c)/w)
const sites=[
 // center x,z, surveyed surface, yaw, species, activity radius, local trajectories
 [-691.33539,-5395.50626,9.501,-.54625343,'ducks',83,
  [[28.24,.12,3.054,4.36,.087,.40,true],[28.24,.12,2.967,4.127,.087,-.684],[28.24,.12,3.318,4.694,.087,-1.932],
   [-19,-2,3.35,1.32,-.126,1.31],[-19,-2,3.43,1.54,-.126,2.37,true]]],
 [-1060.10807,-6318.02148,17.165,1.10891273,'ducks',70,
  [[0,0,2.38,.69,.161,.4,true],[0,0,2.28,.81,.161,-.83]]],
 // North shore of the Reservoir. Loose rafts pass from left to right,
 // staggered from 17 to 51 metres out. Each raft shares a frequency so
 // a pause to feed never brings the birds through one another.
 [-1043.34149,-8022.22076,35.003,.062746573,'ducks',121,
  [[1.23,-14.43,2.9,0.99,0.105,-0.18,true],
   [1.21,-14.64,2.92,0.87,0.105,1.56],
   [1.24,-14.52,2.75,0.87,0.105,3.38,true],
   [-3.84,-7.34,4.81,1.51,-0.11,2.32],
   [-3.85,-7.42,4.6,1.45,-0.11,3.27,true],
   [-3.68,-7.45,4.61,1.32,-0.11,5.05],
   [2.71,-2.08,3.62,1.41,0.104,1.78,true],
   [2.79,-2.04,3.88,1.55,0.104,3.06],
   [-9.34,5.86,5.45,2.56,0.075,2.75],
   [-9.07,6.47,5.24,1.96,0.075,1.65,true],
   [-1.82,14.38,5.64,2.34,-0.076,4.19,true],
   [-1.57,14.88,5.91,2.58,-0.076,3.4]]],
 // The south marsh overlook and the water in front of Dana both
 // sit on flat parts of the surveyed 3.895 m Meer water surface.
 [-1074.738247,-9100.076937,3.895,-.31,'ducks',41,
  [[-.018,.103,2.452,1.146,.136,-.32,true],[.164,.012,2.33,1.27,.136,-1.604]]],
 [-896.674483,-9214.388847,3.895,.3548,'ducks',55,
  [[.228,.14,2.324,1.176,-.143,1.432,true],[.261,.089,2.53,1.028,-.143,2.657]]],
 [-1078.04830,-6863.99421,30.215,.06274657,'turtles',53,
  [[6.16,3.8,0,0,0,2.8],[6.64,3.67,0,0,0,-.54],
   [3.35,2.43,1.01,.66,.153,.74],[8.03,1.42,1.64,.56,-.118,3.4]]],
 [-212.588,-957.009,8.519,-.00427407,'pigeons',43,
  [[-.96,-.42],[.22,-.52],[.97,.36],[-.37,.45]]],
 [-6.444,-1662.583,14.282,.06274657,'pigeons',43,
  [[-1,.31],[.56,-.48],[.15,.84]]],
 // Bethesda Terrace, south skirt of the fountain. The small feeding
 // patch stays a full step beyond the circular stone trim.
 [-916.35205,-6204.43625,17.337,.28091273,'pigeons',62,
  [[-1.12,.07],[-.198,-.419],[.891,.175],[.103,.632]]],
 // East of the bottom tread at the Metropolitan Museum. The sidewalk
 // starts four metres behind the group, beyond its entire turning room.
 [-601.23937,-7038.37126,26.244,1.63354290,'pigeons',62,
  [[-.964,-.412],[.325,-.291],[.876,.618],[-.40,.453]]],
 // Columbus Circle’s east walk. The full turning envelope lies inside
 // the paving at least half a metre from the fountain return.
 [-1312.38956,-5140.84382,24.388,.06274657,'pigeons',62,
  [[-1.058,-.195],[-.27,.432],[.602,-.498],[1.226,.143]]]
]
const [pondSite,lakePair,reservoirSite]=sites
const plazaFlock=sites.find(site=>site[4]==='pigeons'&&site[6].length===4)
window.CityBirds=function(k){
 const {T,scene}=k
 const stats={active:false,animals:0,ducks:0,pigeons:0,turtles:0,calls:0,triangles:0}
 let here,active
 const mallards=[]
 function* build(site){
  let [x,z,y,angle]=site
  const kind=site[4],paths=site[6]
  const stride=kind==='ducks'?3:5
  const group=new T.Group(),joints=Array.from({length:36},()=>new T.Matrix4())
  group.name='Wildlife / '+kind;group.position.set(x,y,z);group.rotation.y=angle
  const clock={value:0},beats=new Float32Array(24*4)
  if(kind==='turtles')for(let j=0;j<beats.length;j+=4)beats[j]=.54
  const surface=()=>({p:[],c:[],j:[],i:[]})
  let body=surface(),film=surface()
  const color=new T.Color(),euler=new T.Euler(0,0,0,'YXZ')
  let joint=0,lastColor
  function vertex(m,X,Y,Z,c,light=1,a=1){
   if(c!==lastColor){color.setHex(c);lastColor=c}
   m.p.push(X,Y,Z);m.j.push(joint)
   m.c.push(color.r*light,color.g*light,color.b*light)
   if(m===film)m.c.push(a)
  }
  function strip(m,n,a,b){
   for(let i=0;i<n;i++){
    const t=(i+1)%n
    m.i.push(a+i,a+t,b+i,b+i,a+t,b+t)
   }
  }
  // Cross-sections in metres along +Z (the bird's heading). Lighter dorsal plumage.
  function loft(c,rows,n=9){
   let last
   for(const [Z,Y,rx,ry,X=0,tone=c] of rows){
    const start=body.j.length
    for(let i=0;i<n;i++){
     const a=tau*i/n
     vertex(body,X+cos(a)*rx,Y+sin(a)*ry,Z,tone,.86+.19*sin(a))
    }
    if(last!=null)strip(body,n,last,start)
    last=start
   }
  }
  function oval(c,x,y,z,w,h,d,n=7,l=4){
   const rings=[]
   for(let i=0;i<=l;i++){
    const a=PI*i/l
    rings.push([z-d*cos(a),y,w*sin(a),h*sin(a),x])
   }
   loft(c,rings,n)
  }
  const along=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),pole=new T.Vector3()
  function rod(c,X,Y,Z,u,v,w,r,q=r,n=6){
   along.set(u-X,v-Y,w-Z).normalize()
   if(abs(along.y)>.94)pole.set(1,0,0);else pole.set(0,1,0)
   side.crossVectors(along,pole).normalize();up.crossVectors(along,side)
   const base=body.j.length
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const a=tau*i/n,b=(j?q:r)*cos(a),d=(j?q:r)*sin(a)
    vertex(body,(j?u:X)+b*side.x+d*up.x,(j?v:Y)+b*side.y+d*up.y,(j?w:Z)+b*side.z+d*up.z,c,.89+.12*sin(a))
   }
   strip(body,n,base,base+n)
   for(let i=1;i<n-1;i++)body.i.push(base,base+i+1,base+i,base+n,base+n+i,base+n+i+1)
  }
  function contact(rx,rz,a){
   let last
   for(const r of [0,.52,1]){
    const start=film.j.length
    for(let i=0;i<16;i++){
     const t=tau*i/16
     vertex(film,rx*r*cos(t),.005,rz*r*sin(t),0x181713,1,a*(1-r*r))
    }
    if(last!=null)strip(film,16,last,start)
    last=start
   }
  }
  // Project a low-resolution copy of the moving silhouette onto the
  // water. The low crest and high crown separate as the eye drops.
  function reflection(rows){
   const n=k.eco?7:9
   let last
   for(const [y,z,w,l,tone] of rows){
    const start=film.j.length
    for(let i=0;i<n;i++){
     const a=tau*i/n
     vertex(film,w*cos(a),.174+y,z-l*sin(a),tone,.439,.27)
    }
    if(last!=null)strip(film,n,last,start)
    last=start
   }
  }
  function wake(s){
   contact(.143*s,.286*s,.612)
   if(s===1){
    // Two advancing circles are emitted by the bill on a feeding dip.
    const n=k.eco?13:18
    for(let j=0;j<2;j++){
     let start=film.j.length
     for(let i=0;i<=n;i++){
      const a=i*tau/n
      for(let m=0;m<4;m++){
       const r=.091+.0068*m
       vertex(film,r*cos(a),.015+.004*j,r*sin(a),m===1?0x12231c:0xb5cfc5,1,m===1?.261:m===2?.191:0)
       if(i&&m>0){
        const b=start+4*i+m
        film.i.push(b-5,b-4,b,b,b-1,b-5)
       }
      }
     }
    }
   }
   for(let d of [-1,1])for(let j=0;j<3;j++){
    let start=film.j.length
    for(let i=0;i<=12;i++){
     const f=i/12,X=s*d*(.02+.105*sin(min(f*7,1.57))+.16*f+.125*f*f),Z=s*(.19-j*.207-f*.95)
     const fade=sin(PI*f)**.82*(1-.29*j)
     for(let u=0;u<4;u++)vertex(film,X+d*s*((u-1)*(.014+.015*f)+.009*sin(14*f+1.4*d+j)),.009,Z,
       u===1?0xaeccc0:0x101919,1,u===1?.211*fade:u===2?.393*fade:0)
     if(i)for(let u=0;u<3;u++){
      const a=start+4*i+u
      film.i.push(a-4,a-3,a,a,a-3,a+1)
     }
    }
   }
  }
  function eye(d,x,y,z,r,c){
   oval(c,d*x,y,z,r*.63,r,r,7,3)
   oval(0x110e0c,d*(x+r*.37),y,z,r*.51,r*.7,r*.7,7,3)
   oval(0xf5efe0,d*(x+r*.84),y+.2*r,z+.14*r,r*.19,r*.18,r*.18,4,2)
  }
  function mallard(male){
   const breast=male?0x683727:0x866045,back=male?0x898478:0x64472f,flank=male?0xb0afa6:0x89623e
   loft(flank,[[-.286,.105,.007,0,0,0xd5ccb5],[-.225,.076,.052,.029,0,0x282520],[-.164,.05,.081,.064,0,0x252222],
    [-.125,.043,.096,.071],[-.02,.046,.106,.081],[.062,.052,.101,.081],[.102,.057,.093,.081,0,breast],
    [.161,.059,.068,.063,0,breast],[.188,.058,.045,.042,0,breast],[.203,.061,0,0,0,breast]],14)
   for(let d of [-1,1]){
    loft(back,[[-.238,.103,0,0,.027*d,0x393630],[-.173,.105,.034,.009,.041*d,0x433d34],
     [-.094,.1,.046,.024,.05*d],[-.023,.094,.052,.038,.053*d],[.056,.095,.039,.032,.055*d],[.093,.09,0,0,.061*d]],10)
    // Folded secondaries show a sliver of blue and two pale edges.
    rod(0xb9b5a8,.069*d,.095,-.181,.101*d,.093,-.075,.006,.009)
    rod(0x263563,.073*d,.096,-.174,.104*d,.094,-.081,.004,.007)
    for(let j=0;j<5;j++){
     const u=j*.011,v=.139-j*.0033
     rod(male?0xaba69b:0x9c7c59,d*(.034+u),v-.012,.002-u,d*(.026+u*1.17),v-.019,-.097-u*.66,.004,.001,5)
    }
   }
   // The drake has a narrow pale tail margin and two upturned curls
   // above the dark rump. Brown-edged tertials on the hen overlap the
   // flash of blue on the folded wing.
   for(let d of [-1,1]){
    if(male){
     rod(0xe6dac4,d*.014,.111,-.276,d*.049,.094,-.226,.005,.007,5)
     rod(0x292622,d*.013,.102,-.192,d*.009,.139,-.214,.005,.0039,5)
     rod(0x201f1b,d*.009,.139,-.214,d*.008,.144,-.197,.004,.0032,5)
     rod(0x262421,d*.008,.144,-.197,d*.008,.129,-.19,.0034,.002,5)
    }else{
     for(let n=0;n<4;n++){
      const x=d*(.034+.013*n)
      rod(0x533423,x,.133-.005*n,-.047,x*.78,.115-.002*n,-.142,.007,.001,4)
      rod(0xcb9a60,x+.006*d,.133-.005*n,-.047,x*.78,.114-.002*n,-.142,.0019,.0013,4)
     }
    }
   }
   reflection([[.003,-.044,.084,.195,flank],[.054,-.002,.105,.202,flank],
    [.092,.007,.081,.162,breast],[.127,.017,.031,.107,back]])
   joint++
   // Vertical sections blend the lower neck into the cheeks. The bill
   // sits under the forehead, with a shallow curve at its darker nail.
   const neck=male?0x173d32:0x896544,cheek=male?0x105441:0xa88b61
   const brow=male?0x12382e:0xa68760,cap=male?0x1b302e:0x5f442e
   const rows=[
     [-.031,-.013,.062,.059,breast],[.003,-.006,.056,.056,breast],
     [.026,-.002,.048,.048,breast],[.036,.001,.044,.044,male?0x512c1e:0x91623d],
     [.038,.002,.043,.042,male?0xe4ded6:0xa67c49],[.045,.003,.041,.041,male?0xf1eee4:0xae8451],
     [.048,.004,.04,.041,neck],[.063,.009,.04,.046,neck],
     [.08,.013,.046,.055,cheek],[.093,.017,.047,.059,cheek],
     [.107,.017,.048,.063,cheek],[.117,.014,.047,.063,brow],
     [.126,.011,.046,.059,cheek],[.137,.009,.043,.054,brow],
     [.15,.006,.033,.042,cap],[.16,.008,.022,.026,cap],[.164,.009,0,0,cap]
   ]
   const n=k.eco?11:15
   for(const [m,[y,z,w,l,c]] of rows.entries()){
     const b=body.j.length
     for(let j=0;j<n;j++){
       const a=tau*j/n,u=cos(a),v=sin(a)
       const stripe=!male&&m===11&&v>-.719&&abs(u)>.452,gloss=male&&m>=7&&m<14
       const shade=.83+.169*sin(a+1.17)+.088*cos(j*4.63+m*1.725)
       vertex(body,w*u,y-(stripe?.0012:0),z-l*v,stripe?0x4e3620:c,shade)
       if(gloss){
         const a=.5+.5*cos(2.4*u+v*1.429-.53*m)
         body.c[body.c.length-2]*=.716+.722*a
         body.c[body.c.length-1]*=1.153-.325*a
       }
     }
     if(m)strip(body,n,b-n,b)
   }
   const bill=male?0xc79528:0x65432e
   loft(bill,[[.052,.086,.026,.023],[.076,.085,.025,.016],[.097,.078,.022,.009],
    [.126,.074,.026,.008,0,male?0xd39e31:0x905629],[.137,.074,.021,.006],
    [.143,.073,.011,.004,0,0x392a22],[.145,.071,0,0,0,0x211e1a]],10)
   for(let d of [-1,1]){
    rod(male?0x70501c:0xce7a29,d*.021,.078,.072,d*.025,.072,.131,.0021,.0015,5)
    oval(0x3e3323,.012*d,.091,.086,.0022,.0014,.0052,5,2)
    eye(d,.046,.114,.035,.0084,0x593920)
   }
   reflection([rows[0],rows[2],rows[6],rows[9],rows[12],rows[14],rows[16]])
   joint++;wake(1)
  }
  function rockDove(i){
   const base=[0x828990,0x5e6165,0x9f9e99,0x757784][i],cap=0x3f4650
   loft(base,[[-.191,.025,.027,.002,0,0x313338],[-.159,.024,.032,.006,0,0x242429],[-.151,.024,.034,.007],
    [-.087,.013,.04,.021],[-.073,.008,.046,.029],[-.011,.003,.055,.055],[.032,.007,.054,.061,0,cap],[.067,.016,.044,.052,0,cap],[.089,.016,0,0,0,cap]],11)
   for(let d of [-1,1]){
    loft(base,[[-.158,.036,.003,.001,.017*d,0x2e3034],[-.087,.037,.022,.009,.029*d,0x48494e],
     [-.04,.024,.029,.028,.035*d],[.002,.023,.03,.032,.034*d],[.049,.023,0,0,.04*d]],10)
    for(let j=0;j<2;j++){
     const Z=-.065+j*.024
     rod(0x28282b,.017*d,.05,Z,.049*d,.044,Z+.008,.0048)
     rod(0x28282b,.049*d,.044,Z+.008,d*(.059+.006*j),.01,Z+.022,.005,.003)
    }
   }
   joint++
   rod(0x61425d,0,-.006,0,0,.029,.012,.042,.032,10)
   rod(i===2?0x416660:0x265553,0,.018,.006,0,.056,.021,.036,.024,10)
   oval(cap,0,.069,.024,.031,.034,.036,10,6)
   loft(0x222121,[[.047,.065,.013,.012],[.066,.057,.008,.007],[.085,.048,0,0]],7)
   oval(0xe2e0d5,0,.065,.061,.009,.006,.012)
   for(let d of [-1,1])eye(d,.028,.073,.036,.005,0xda822e)
   for(let d of [-1,1]){
    joint++
    rod(0x96484a,0,.068,-.005,0,.029,-.016,.005,.003)
    rod(0xc35754,0,.032,-.016,0,.005,0,.0035,.0025)
    for(let j=-1;j<=1;j++)rod(0xbc5751,0,.004,0,j*.018,.003,.031-.008*abs(j),.0022,.0013,4)
    rod(0x904344,0,.006,0,0,.003,-.017,.002,.001,4)
   }
   joint++;contact(.097,.161,.58)
  }
  function slider(i){
   const shell=i%2?0x46442b:0x383926
   oval(shell,0,.022,0,.099,.052,.141,14,8)
   oval(0x94824a,0,.013,0,.101,.024,.143,12,6)
   for(let j=-2;j<=2;j++)for(let u=-1;u<=1;u++){
    let r=1-j*j*.095-u*u*.34
    oval((u+j)%2?0x575736:0x494f2f,u*.054,.02+.052*Math.sqrt(r),j*.046,.026,.007,.025,6,3)
   }
   for(let d of [-1,1])for(let q of [-1,1]){
    rod(0x3e492c,.051*d,.016,.064*q,.103*d,.008,.107*q,.021,.013)
    rod(0xb5a04f,.062*d,.033,.077*q,.106*d,.018,.109*q,.003,.001)
    for(let j=0;j<3;j++)rod(0x4d5430,(.093+j*.009)*d,.005,.093*q,(.107+j*.009)*d,0,.124*q,.004,.001,4)
   }
   joint++
   rod(0x464d2b,0,0,0,0,.012,.065,.024,.018)
   oval(0x474d29,0,.018,.071,.026,.021,.029,9,5)
   for(let d of [-1,1]){
    for(let j=0;j<2;j++)rod(0xdbc363,d*.021,.008-j*.011,.014,d*.021,.015-j*.008,.083,.0024,.0011)
    rod(0xd74e26,d*.019,.026,.04,d*.025,.025,.067,.002,.005)
    eye(d,.021,.026,.08,.0045,0xcdaf46)
   }
   joint++;if(i>1)wake(.51);else contact(.1,.145,.8)
  }
  // Partly submerged deadfall alongside the wildlife viewing deck.
  if(kind==='turtles'){
   joint=23
   rod(0x544331,5.61,-.035,3.95,7.15,.002,3.53,.136,.093,11)
   for(let i=0;i<7;i++){
    const a=(i+.4)*.411
    const l=.11*sin(11*i),h=.03*cos(i*19),c=i%2?0x352d22:0x866e49
    const step=6.25+l
    rod(c,5.78+l,.124*sin(a)-.033,3.89+.13*cos(a)-l*.26,step,.119*sin(a)-.012,3.78+.118*cos(a)-l*.26,.015,.009)
    rod(c,step,.119*sin(a)-.012,3.78+.118*cos(a)-l*.26,7.06+h,.089*sin(a),3.55+.092*cos(a)-h*.26,.012,.003)
   }
   rod(0x735b41,7.139,.002,3.53,7.155,.001,3.526,.087,.08,11)
   rod(0x463220,7.148,.004,3.527,7.16,.004,3.524,.047,.036,8)
   rod(0x443529,6.92,.034,3.61,7.13,.234,3.48,.044,.016)
   rod(0x544331,7.036,.15,3.54,7.26,.16,3.55,.017,.006)
   rod(0x58402b,5.77,.014,3.94,5.48,.125,4.02,.039,.011)
   rod(0x5b4b36,5.85,.006,3.88,5.7,.083,3.45,.041,.018)
  }
  // The same male and female share all dimensions, joints and paint
  // across the Lake, Reservoir, Pond and Meer. Solve normals only once
  // for each. The draw still uses one contiguous body and one wake.
  function geometry(data,coat){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,coat?4:3))
   g.setAttribute('wildJoint',new T.Float32BufferAttribute(data.j,1))
   g.setIndex(data.i)
   if(!coat)g.computeVertexNormals()
   return g
  }
  function assemble(parts){
   let nv=0,ni=0
   for(const g of parts){nv+=g.attributes.position.count;ni+=g.index.count}
   const combined=new T.BufferGeometry()
   const idx=new Uint16Array(ni)
   for(const [name,a] of Object.entries(parts[0].attributes))
    combined.setAttribute(name,new T.BufferAttribute(new Float32Array(nv*a.itemSize),a.itemSize))
   nv=0;ni=0
   for(let j=0;j<parts.length;j++){
    const g=parts[j],ia=g.index.array
    for(const [name,a] of Object.entries(g.attributes)){
     const buf=combined.attributes[name].array
     if(name==='wildJoint'){
      for(let q=0;q<a.count;q++)buf[nv+q]=a.array[q]+stride*j
     }else buf.set(a.array,nv*a.itemSize)
    }
    for(let q=0;q<ia.length;q++)idx[ni+q]=ia[q]+nv
    nv+=g.attributes.position.count;ni+=ia.length
   }
   combined.setIndex(new T.BufferAttribute(idx,1))
   return combined
  }
  const flock=paths.map((p,i)=>({i:stride*i,p,phase:i*1.671,x:0,z:0,step:0,heading:0}))
  let skin,wakes
  if(kind==='ducks'){
   const sexes=paths.map(p=>p[6]?1:0)
   for(const male of sexes)if(!mallards[male]){
    body=surface();film=surface();joint=0
    mallard(male)
    yield
    mallards[male]=[geometry(body,false),geometry(film,true)]
    yield
   }
   skin=assemble(sexes.map(sex=>mallards[sex][0]))
   yield
   wakes=assemble(sexes.map(sex=>mallards[sex][1]))
  }else{
   for(let i=0;i<paths.length;i++){
    joint=stride*i
    if(kind==='turtles')slider(i)
    else rockDove(i)
    yield
   }
   skin=geometry(body,false)
   yield
   wakes=geometry(film,true)
  }
  body=film=null
  let triangles=0
  function finish(geo,coat){
   const mat=coat?new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
    :new T.MeshStandardMaterial({vertexColors:true,roughness:.8})
   mat.forceSinglePass=true
   const pond=site===pondSite,reservoir=site===reservoirSite
   if(pond||reservoir)mat.defines={...mat.defines,LAKE_WATER:reservoir?2:1}
   const ripples=coat&&kind!=='pigeons'
   const plumes=!coat&&kind==='ducks'
   if(plumes)mat.defines={...mat.defines,MALLARD_COAT:1}
   if(ripples)mat.defines={...mat.defines,SMALL_RIPPLES:1}
   mat.onBeforeCompile=s=>{
    s.uniforms.wildPose={value:joints}
    if(plumes){
     s.vertexShader='varying vec4 wildCoat;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nwildCoat=vec4(position,mod(wildJoint,3.));')
     s.fragmentShader='varying vec4 wildCoat;\n'+(s.fragmentShader||'').replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       // Down and fine contour feathers in body coordinates. Fade
       // detail before the smaller marks approach a pixel in width.
       vec3 bird=wildCoat.xyz;
       vec3 coat=diffuseColor.rgb;
       float small=1.-smoothstep(.003,.012,length(fwidth(bird)));
       if(wildCoat.w>.5){
         float neck=smoothstep(.012,.052,coat.g-coat.r);
         float glint=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
         diffuseColor.rgb+=neck*glint*vec3(.003,.034,.082);
         roughnessFactor-=.221*neck;
       }else if(small>.001){
         float flank=smoothstep(.031,.076,abs(bird.x));
         float hen=smoothstep(.056,.113,coat.r-coat.g);
         vec2 uv=vec2(bird.z*26.+2.1*bird.y,42.*(bird.y-abs(bird.x)*.63));
         uv+=.116*sin(uv.yx*3.419);
         float edge=fract(uv.x+.462*floor(uv.y))-.5;
         float line=fract(uv.y+1.98*edge*edge+.576*edge);
         float shaft=smoothstep(.27,.72,line)-smoothstep(.75,.99,line);
         float veil=(.071+.31*hen)*flank;
         diffuseColor.rgb*=1.+small*(veil*(1.-2.6*shaft)+.082*sin(924.*bird.y+114.*bird.z));
       }`)
    }
    if(ripples){
     s.uniforms.pondClock=clock
     s.uniforms.waterBeat={value:beats}
     s.vertexShader='uniform float pondClock; uniform vec4 waterBeat[24];\n'+s.vertexShader
      .replace('#include <color_vertex>',`#include <color_vertex>
       vec4 wake=waterBeat[int(wildJoint/3.)];
       float speed=wake.x;
       #ifdef USE_COLOR_ALPHA
        if(position.y>.03){
          vColor.a*=.767+.199*cos(pondClock*4.+157.*position.z);
        }else if(position.y>.012){
          float age=wake.z-step(.017,position.y)*.138;
          vColor.a*=smoothstep(.011,.076,age)*(1.-smoothstep(.083,.956,age));
        }else if(position.y>.007){
          vColor.a*=(.29+.71*speed)*(.69+.225*sin(34.*position.z+pondClock*4.6+wildJoint)+.172*cos(position.x*71.-pondClock*2.3));
        }
       #endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
       if(position.y>.03){
         transformed.y-=.174;
       }else if(position.y>.012){
         float age=max(0.,wake.z-step(.017,position.y)*.138);
         transformed.xz=position.xz*(.218+2.47*min(age,1.))+vec2(wake.w,waterBeat[int(wildJoint/3.)+12].x);
         transformed.y=.0078;
       }else if(position.y>.007){
         float behind=max(0.,-position.z);
         transformed.z+=behind*.61*(1.-speed);
         transformed.x*=1.-.32*(1.-speed)*behind;
         transformed.x+=behind*(behind*wake.y+.021*sin(position.z*11.+pondClock*3.+wildJoint));
       }`)
      .replace('#include <morphtarget_vertex>',`#include <morphtarget_vertex>
       if(position.y>.03){
         vec3 eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
         float h=max(.0,transformed.y);
         transformed.xz+=(eye.xz-transformed.xz)*h/max(.2,eye.y+h);
         transformed.xz+=vec2(.009,.007)*sin(vec2(191.,103.)*position.xz+2.79*pondClock+wildJoint);
         transformed.y=.0032;
         #ifdef USE_COLOR_ALPHA
           vColor.a*=smoothstep(.02,.083,h)*(1.-smoothstep(6.,21.,distance(eye,transformed)));
         #endif
       }`)
    }
    // Match the local water surface depth offset used over the city hydrography.
    // Applying it in view space keeps every wake exactly on the waterline.
    if(pond||reservoir)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',
     '#include <project_vertex>\nmvPosition.xyz*=1.-clamp((LAKE_WATER==2?.28:.21)/max(abs(modelMatrix[3].y-cameraPosition.y),2.),LAKE_WATER==2?.004:.0036,.042);gl_Position=projectionMatrix*mvPosition;')
    s.vertexShader='uniform mat4 wildPose[36]; attribute float wildJoint;\n'+s.vertexShader
     .replace('#include <morphtarget_vertex>','transformed=(wildPose[int(wildJoint)]*vec4(transformed,1.)).xyz;\n#include <morphtarget_vertex>')
     .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(wildPose[int(wildJoint)])*objectNormal;')
   }
   const mesh=new T.Mesh(geo,mat)
   triangles+=geo.index.count/3
   const bounds=reservoir?27:pond?34:kind==='turtles'?11:4.5
   geo.boundingSphere=new T.Sphere(new T.Vector3(),bounds)
   mesh.name=group.name+(coat?' / waterline and contact':' / plumage')
   mesh.renderOrder=coat?396:0
   mesh.raycast=()=>{}
   group.add(mesh)
  }
  finish(skin,false);finish(wakes,true)
  function pose(i,X,Y,Z,yaw,pitch=0,roll=0){
   return joints[i].makeRotationFromEuler(euler.set(pitch,yaw,roll)).setPosition(X,Y,Z)
  }
  const size=new T.Vector3()
  let ca=cos(angle),sa=sin(angle)
  let bias=0,last,lx=0,lz=0
  // The two Meer sites share the Bow Bridge pair. Move the same two
  // meshes between basins and reset only the local motion history.
  function anchor(next){
   if(next===site)return
   site=next
   ;[x,z,y,angle]=site
   ca=cos(angle);sa=sin(angle)
   group.position.set(x,y,z);group.rotation.y=angle
   for(let i=0;i<flock.length;i++)flock[i].p=site[6][i]
   last=undefined;bias=0
  }
  function move(t,dt){
   const fresh=last===undefined||abs(t-last)>.75
   clock.value=t;last=t
   const E=k.eye,ex=(E.x-x)*ca-(E.z-z)*sa,ez=(E.z-z)*ca+(E.x-x)*sa
   const vx=fresh||dt<=0?0:(ex-lx)/dt,vz=fresh||dt<=0?0:(ez-lz)/dt
   lx=ex;lz=ez
   // Sub-pixel arrival without transparent plumage, material variants
   // or a second flock at the same plaza. Shrink about each bird's own
   // planted foot. The next site may re-use this already-warm geometry.
   const presence=kind==='pigeons'?max(.02,smooth((site[5]-hypot(ex,ez,E.y-y))/10)):1
   if(presence<1)size.setScalar(presence)
   if(site===lakePair){
    let d=13
    if(k.rowboats)for(const boat of k.rowboats.boats||[]){
     const lead=3.7*boat.speed
     d=min(d,hypot(boat.x+lead*boat.dx-x,boat.z+lead*boat.dz-z))
    }
    bias+=(.34*smooth((11-d)/5)-bias)*(fresh?1:min(1,dt*.72))
   }
   for(const f of flock){
    const {p,i,phase}=f,[u,v,ru,rv,rate,off]=p
    const q=t+phase
    if(kind==='pigeons'){
     const j=q*.171,c=Math.floor(j),a=c*1.69+phase+1.69*smooth((j-c)*2.32)
     let X=u+.283*sin(a),Z=v+.246*cos(a)
     // Step out of the projected path instead of running directly ahead of a walker.
     const speed=hypot(vx,vz),reach=min(.41,1.68/max(speed,.01))
     const rx=X-ex,rz=Z-ez,lead=max(0,min(reach,(rx*vx+rz*vz)/max(.1,speed*speed)))
     const r=rx-vx*lead,s=rz-vz*lead,d=hypot(r,s)
     const force=abs(E.y-y)<3?smooth((1.62-d)/1.33):0
     if(force){
      const nr=fresh?r:f.x-ex-vx*lead,ns=fresh?s:f.z-ez-vz*lead
      const n=hypot(nr,ns)
      X+=force*(n>.01?nr/n:1);Z+=force*(n>.01?ns/n:0)
     }
     for(const other of flock)if(other!==f&&!fresh){
      const dx=X-other.x,dz=Z-other.z,r=hypot(dx,dz)
      if(r<.48&&r>.001){X+=dx*(.48-r)/r;Z+=dz*(.48-r)/r}
     }
     const dx=max(-2.14,min(2.14,X))-f.x,dz=max(-1.32,min(1.32,Z))-f.z
     const distance=hypot(dx,dz),move=fresh?1:min(1,dt*(6.7+4*force),dt*(.94+1.25*force)/max(.0001,distance))
     f.x+=dx*move;f.z+=dz*move;f.step+=distance*move*36
     for(const other of flock)if(other!==f&&!fresh){
      const ox=f.x-other.x,oz=f.z-other.z,r=hypot(ox,oz)
      if(r<.325&&r>.0001){f.x=other.x+ox*.325/r;f.z=other.z+oz*.325/r}
     }
     const gap=hypot(f.x-ex,f.z-ez)
     if(abs(E.y-y)<3&&gap<.42){
      let a=atan2(f.x-ex,f.z-ez)
      for(let j=0;j<12;j++){
       const nx=ex+.42*sin(a),nz=ez+.42*cos(a)
       let free=abs(nx)<2.18&&abs(nz)<1.36
       for(const other of flock)if(other!==f&&hypot(nx-other.x,nz-other.z)<.32)free=false
       if(free){
        f.x=nx;f.z=nz;break
       }
       a+=PI/6
      }
     }
     const h=atan2(dx,dz)-f.heading
     if(distance>.008)f.heading+=atan2(sin(h),cos(h))*(fresh?1:min(1,dt*13))
     const yaw=f.heading,walk=smooth(distance/.036)
     const nib=(pulse(j-c,.647,.075)+pulse(j-c,.83,.07))*(1-walk)
     const bob=sin(f.step),lift=abs(cos(f.step))
     const root=pose(i,f.x,presence*(.096+.007*lift*walk),f.z,yaw,nib*.5,walk*.032*bob)
     if(presence<1)root.scale(size)
     pose(i+1,0,.038,.056+walk*.01*bob,.42*sin(2.77*q)*(1-nib),nib*1.317-.12+.12*nib).premultiply(root)
     for(let b=0;b<2;b++){
      const s=b?1:-1
      const dx=.017*s*cos(yaw)+.042*s*bob*walk*sin(yaw),dz=-.017*s*sin(yaw)+.042*s*bob*walk*cos(yaw)
      const foot=pose(i+2+b,f.x+presence*dx,presence*.027*walk*max(0,s*cos(f.step)),f.z+presence*dz,yaw)
      if(presence<1)foot.scale(size)
     }
     const shade=pose(i+4,f.x,0,f.z,yaw)
     if(presence<1)shade.scale(size)
     continue
    }
    const swim=rate!==0
    const a=off+rate*(t+1.06*sin(t*.354)+.34*sin(q*.72))
    const X=swim?u+ru*cos(a):u,Z=swim?v+rv*sin(a)+bias:v
    const yaw=swim?atan2(-ru*sin(a)*rate,rv*cos(a)*rate):off
    let glide=1
    const float=sin(3*q)*.003+sin(1.7*q)*.0035
    if(kind==='ducks'){
     // Speed and turning rate along this exact ellipse, including its
     // feeding pauses. A slowly turning hen leaves a short broken trail.
     const beat=(q*1.643+phase)%14,age=(beat-6.69)/1.643
     const da=rate*(1+.37524*cos(.354*t)+.2448*cos(.72*q))
     const vx=-ru*sin(a),vz=rv*cos(a),length=hypot(vx,vz)
     const speed=min(1,abs(da)*length/.537)
     const curvature=-ru*rv*da/(length*length)
     const id=i/3*4
     beats[id]=speed
     beats[id+1]=max(-.19,min(.19,.325*curvature/max(.143,speed)))
     const dip=pulse(beat,7,.95)
     const root=pose(i,X,float,Z,yaw,.026*sin(q*2.4)+.23*dip,.036*sin(q*2.09))
     pose(i+1,0,.097,.117,.39*sin(q*.78)*cos(q*.483)*(1-dip),1.04*dip+.073*sin(q*3.07)).premultiply(root)
     // Freeze the ripple centre where the leading edge of the bill
     // actually meets the water. The bird can turn while the ring grows.
     const head=joints[i+1].elements
     const tx=head[12]+.077*head[4]+.145*head[8]
     const ty=head[13]+.077*head[5]+.145*head[9]
     const tz=head[14]+.077*head[6]+.145*head[10]
     if(fresh||t<f.touch){
       f.touch=t-2;f.x=tx;f.z=tz
       if(age>=0&&age<=1.17){
         f.touch=t-age
         f.x-=sin(yaw)*age*speed*.537;f.z-=cos(yaw)*age*speed*.537
       }
     }else if(f.h>0&&ty<=0){
       const s=f.h/(f.h-ty)
       f.x=f.tx+(tx-f.tx)*s;f.z=f.tz+(tz-f.tz)*s
       f.touch=f.t+(t-f.t)*s
     }
     f.tx=tx;f.tz=tz;f.h=ty;f.t=t
     beats[id+2]=t-f.touch
     if(beats[id+2]<1.19){
       const c=cos(yaw),s=sin(yaw),x=f.x-X,z=f.z-Z
       beats[id+3]=x*c-z*s
       beats[id+48]=x*s+z*c
     }
    }else{
     const sink=swim?pulse(q%21,11,5):0
     glide=1-smooth(sink*2.4)
     const root=pose(i,X,swim?float-.034-.135*sink:.093+.001*sin(q*2),Z,yaw,swim?.032*sin(2*q):.016,.01*cos(q*1.82))
     pose(i+1,0,.019,.112+.012*cos(.47*q),.22*sin(.78*q),-.32-.19*sin(.57*q)).premultiply(root)
    }
    pose(i+2,X,swim?-.056*(1-glide):.096,Z,yaw)
   }
  }
  return {group,move,triangles,anchor}
 }
 const cache=new Map()
 const forSite=site=>site[4]==='ducks'&&site[6].length===2?lakePair:
   site[4]==='pigeons'&&site[6].length===4?plazaFlock:site
 function stage(site){
   const key=forSite(site)
   let a=cache.get(key)
   if(!a){
     a={steps:build(key)}
     cache.set(key,a)
   }
   if(a.steps){
     // During play, approach from outside the activity radius and
     // budget the geometry across updates. Offscreen preparation never
     // attaches a stale group if the viewer changes course.
     const prep=k.prepare?.swap&&window.walk?k.prepare:null
     const stop=prep?performance.now()+.68:Infinity
     do{
       const result=a.steps.next()
       if(!result.done)continue
       a.steps=null
       const rig=result.value
       if(prep)prep.swap(rig.group,()=>{rig.group.visible=true;a.rig=rig})
       else a.rig=rig
       break
     }while(!prep||performance.now()<stop)
   }
   return a.rig
 }
 function update(t,dt=.016){
  const {x,z,y}=k.eye
  let site,near
  if(z>-9380&&z< -860&&x>-1410&&x<93){
   for(const c of sites){
    const d=(c[0]-x)**2+(c[1]-z)**2+(c[2]-y)**2
    if(d<c[5]**2){site=c;break}
    if(d<(c[5]+29)**2)near=c
   }
  }
  if(site!==here){
   if(here){
    active.group.removeFromParent()
    stats[here[4]]=0
    here=active=undefined
    stats.animals=stats.calls=stats.triangles=0
    stats.active=false
   }
   if(site){
    active=stage(site)
    if(!active)return
    here=site
    active.anchor(here)
    scene.add(active.group)
    stats.active=true
    stats[here[4]]=stats.animals=here[6].length
    stats.calls=active.group.children.length
    stats.triangles=active.triangles
   }
  }
  if(here)active.move(t,dt)
  else if(near&&k.prepare?.swap)stage(near)
 }
 return {update,stats}
}
})()
