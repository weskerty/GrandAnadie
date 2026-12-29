'use strict'
// Temporary work on existing surveyed streets. Original artwork based on
// the striped riser and service footprint in Con Edison's July 2024 guide.
// Locations are fictional. See research/steam.md and qa/steam.cjs.
;(()=>{
const {abs,min,max,floor,sin,cos,hypot,PI}=Math,TAU=PI*2
// Style, centre in metres, curb tangent and utility casting cell. Facing
// along that tangent puts the sidewalk to local -Z. G is a bare cover,
// S a service enclosure, A–C are different temporary riser assemblies.
const plan=[
 ['B',-346.332,-2442.954,-2.03892,-23,-192], // Broadway north of Madison Square
 ['C',-964.54,-3942.26,3.08554,-84,-312], // Theatre District
 ['B',-683.596,-3149.894,3.07755,-57,-249], // Herald Square
 ['A',-34.261,-3751.351,3.08154,23,-293], // 41st east of Pershing Square
 ['C',-686.125,-4445.836,-0.05805,-48,-350], // Radio City
 ['A',-356.684,-5187.091,3.08154,-4,-406], // Fifth Avenue
 ['B',-67.738,-1556.95,-1.5578,3,-122], // Union Square
 ['A',629.046,388.741,3.00818,70,33], // Canal Street
 ['C',240.408,2102.165,1.35419,12,164], // Financial District
 ['A',-257.457,612.255,-0.44352,-35,46], // Tribeca
 ['B',-1505.073,-3639.097,1.50277,-149,-291], // Midtown West
 ['A',601.693,-3961.622,3.10357,99,-306], // Midtown East
 ['S',-1113.064,-3047.873,-0.06604,-108,-243], // Penn Station
 ['S',118.168,-2134.545,1.50676,29,-166], // Gramercy
 ['S',-122.559,1423.63,1.40302,-25,110], // Church Street
 ['S',-503.952,-832.456,1.50576,-53,-68], // South Village
 ['G',-283.205,-2263.062,1.51175,-17,-178], // Madison Square
 ['G',-301.886,-3092.754,3.07556,-13,-243], // Empire State
 ['G',-1082.819,-4180.958,-0.06204,-96,-331], // Broadway theatres
 ['G',-524.917,-3802.601,3.08154,-34,-299], // Bryant Park
 ['G',74.029,-3813.619,-1.63084,36,-297], // Lexington Avenue
 ['G',-390.772,-4384.187,-0.06803,-14,-344], // Cathedral approach
 ['G',-998.87,-4902.451,-0.06304,-81,-387], // Carnegie Hall
 ['G',-834.288,-5157.715,3.07855,-60,-406], // Central Park South
 ['G',-1260.575,-2236.369,3.08454,-131,-181], // Chelsea
 ['G',308.53,-1157.182,3.09458,44,-89], // Astor Place
 ['G',380.085,1090.81,-1.94127,36,86], // Civic Center
 ['G',417.35,419.548,3.00917,45,34], // Canal
 ['G',246.834,1674.824,-0.012,16,131], // Fulton
 ['G',136.034,-5528.376,1.50775,56,-430], // Lenox Hill
 ['G',-888.019,-3547.5,-0.06204,-78,-281], // Garment District
 ['G',65.975,-6650.92,1.50576,56,-518], // Upper East Side
]
// One rigid footprint per assembly part. Walking, vehicle sweeps,
// passenger boarding and visible components all use this same list.
const none=Object.freeze([])
function layout(k){
 const h=k.height||(()=>0)
 const sites=plan.map(([style,x,z,a,i,j],index)=>{
    const dx=cos(a),dz=sin(a),base=h(x,z)-.145
    const height=style==='A'?2.967:style==='B'?3.565:style==='C'?3.967:0
    const seed=((Math.imul(i+1,128687)^Math.imul(j,893771))>>>0)%1031/1031
    const id=index+1,kind=height?'stack':'grate',boxes=[]
    const sample=(u,v)=>h(x+dx*u-dz*v,z+dz*u+dx*v)
    const du=(sample(1.47,0)-sample(-1.47,0))/2.94
    const dv=(sample(0,.584)-sample(0,-.584))/1.168
    function add(part,u,v,len,width){
       const q={id,part,u,v,x:x+dx*u-dz*v,z:z+dz*u+dx*v,dx,dz,len,width}
       boxes.push(q)
    }
    if(height)add('pipe',0,0,.892,.892)
    if(style==='A'){
       add('cone',-.933,.303,.373,.373)
       add('cone',.923,-.217,.373,.373)
    }else if(style==='B'||style==='C'){
       add('horse',-1.341,0,.629,1.374)
       if(style==='C')add('horse',1.341,0,.629,1.374)
       add('cone',style==='B'?1.193:.763,.455,.373,.373)
       if(style==='B')add('cone',.842,-.374,.373,.373)
    }else if(style==='S'){
       add('guard',0,0,2.37,1.33)
       add('cone',-1.644,.256,.373,.373)
       add('cone',1.601,.433,.373,.373)
    }
    return {id,style,kind,x,z,y:base+height+.007,base,height,i,j,dx,dz,du,dv,seed,boxes,power:0,mesh:null}
 })
 return sites
}
const gap2=(box,x,z)=>{
 const a=x-box.x,b=z-box.z
 const s=max(0,abs(a*box.dx+b*box.dz)-box.len*.5)
 const t=max(0,abs(a*box.dz-b*box.dx)-box.width*.5)
 return s*s+t*t
}
function access(sites){
 // The common case is no site on this block. Keep collision probes
 // allocation-free, including the queries made for every vehicle sweep.
 const key=(x,z)=>floor(x/32)*4096+floor(z/32),buckets=new Map(),all=[]
 for(const s of sites)for(const b of s.boxes){
    all.push(b)
    for(let i=floor((b.x-3)/32);i<=floor((b.x+3)/32);i++)
     for(let j=floor((b.z-3)/32);j<=floor((b.z+3)/32);j++){
       const id=i*4096+j,cell=buckets.get(id)||[]
       cell.push(b);buckets.set(id,cell)
     }
 }
 function blocked(x,z,r=.22){
   const group=r>1?all:buckets.get(key(x,z))
   if(!group)return false
   for(let n=0;n<group.length;n++)if(gap2(group[n],x,z)<=r*r)return true
   return false
 }
 function boxes(x,z,r=18){
   let out
   for(let i=0;i<sites.length;i++){
     const s=sites[i]
     if(!s.boxes.length||abs(x-s.x)>r+2.1||abs(z-s.z)>r+2.1)continue
     for(let j=0;j<s.boxes.length;j++){
       const b=s.boxes[j]
       if(gap2(b,x,z)<=r*r)(out??=[]).push(b)
     }
   }
   return out||none
 }
 function near(x,z,r=24){
   let closest=null,best=r*r
   for(const s of sites)if(s.power>.01){
     const d=(x-s.x)**2+(z-s.z)**2
     if(d<=best){closest=s;best=d}
   }
   return closest
 }
 function release(){
   all.length=0;buckets.clear()
   for(const s of sites)s.boxes.length=0
 }
 return {blocked,boxes,near,release}
}

// A shared 512 px sheet. The barrel is drawn as an unwrapped skin with
// a lap joint, raised retroreflective bands, chalking and vertical runs.
// The other two strips belong to the ends of a barricade and the service gate.
function labels(k){
 const rnd=k.rng(991741)
 const map=k.tex(512,512,g=>{
   function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function mark(text,x,y,wide,size,c='#202322'){
     g.font='900 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle'
     g.fillStyle=c;g.fillText(text,x,y,wide)
   }
   fill(0,0,512,512,'#f7f6ee')
   fill(0,0,512,305,'#ed5321')
   // A few wider bands among narrow reflective stripes, with the edges
   // a little darker where rain collects under the tape.
   for(const [y,h] of [[25,20],[58,14],[86,27],[141,16],[173,16],[204,19],[242,16],[272,12]]){
      fill(0,y-2,512,h+4,'#953c20')
      fill(0,y,512,h,'#ebe9d7')
      fill(0,y,512,1.3,'#fffcea')
      fill(0,y+h-2,512,2,'#b5ab99')
   }
   for(let i=0;i<244;i++){
      const x=512*rnd(),y=295*rnd(),w=.3+4.5*rnd()**3,l=2+94*rnd()**3
      const ink=g.createLinearGradient(x,y,x,y+l)
      ink.addColorStop(0,i%4?'#49271536':'#fffce231');ink.addColorStop(1,'#3f210d00')
      fill(x,y,w,l,ink)
   }
   for(let x of [8,262]){
     fill(x,1,6,299,'#421f153e');fill(x+4,1,1.4,299,'#fff2c788')
     for(let j=11;j<300;j+=23){
       fill(x+.7,j-1,3,2.7,'#564b3f');fill(x+.7,j-1,2,1,'#f8deb3')
     }
   }
   for(let x of [128,384]){
     fill(x-44,109,88,34,'#544535');fill(x-42,110,84,31,'#e8dcc3')
     mark('STEAM',x,120,76,19)
     mark('KEEP CLEAR',x,135,77,10)
     fill(x-21,231,42,12,'#d2c4a5');mark(x===128?'S 438':'S 43B',x,237,37,9)
   }
   g.save();g.beginPath();g.rect(0,313,512,89);g.clip()
   fill(0,313,512,89,'#eae7d6')
   for(let x=-125;x<570;x+=151){
     g.fillStyle='#ef571e';g.beginPath();g.moveTo(x,313);g.lineTo(x+73,313);g.lineTo(x+162,402);g.lineTo(x+89,402);g.fill()
   }
   fill(0,315,512,3,'#fffac968');fill(0,394,512,4,'#3d210b45')
   for(let x of [42,470])for(let y of [333,379]){
     g.beginPath();g.arc(x,y,4.4,0,TAU);g.fillStyle='#5c574d';g.fill();fill(x-2,y-2,3.7,2.6,'#c8bfac')
   }
   g.restore()
   fill(0,410,512,84,'#d16124');fill(4,414,504,76,'#e2d7bf')
   fill(9,418,494,68,'#333433');fill(12,421,488,62,'#e4dac7')
   mark('UTILITY WORK',256,444,452,45)
   mark('STEAM  •  KEEP CLEAR',256,474,367,18)
   for(let i=0;i<3781;i++){
     fill(rnd()*512,rnd()*493,.5+2.7*rnd()**3,.3+1.42*rnd(),i%3?'#412b2247':'#ffebbc91')
   }
   fill(0,497,512,15,'#ffffff')
 },true)
 map.name='Street works · tape and stencils'
 return map
}
function finish(k,clock){
 const T=k.T,m=new T.MeshStandardMaterial({map:labels(k),vertexColors:true,roughness:.712})
 m.name='Street works · striped metal and timber'
 m.customProgramCacheKey=()=> 'steam-works.1'
 m.onBeforeCompile=s=>{
   s.uniforms.stmState=clock
   s.vertexShader='attribute float stmKind;varying float stmLayer;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n stmLayer=stmKind;')
   s.fragmentShader='varying float stmLayer;uniform vec4 stmState;\n'+s.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
       float stmSteel=1.-step(.4,abs(stmLayer-2.));
       float stmGlass=1.-step(.4,abs(stmLayer-3.));
       float stmFilm=step(.5,stmLayer)*(1.-step(1.5,stmLayer));
       float roughnessFactor=.772-.264*stmSteel-.19*stmFilm-.334*stmGlass-.117*stmState.y;
    `)
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=.406*stmSteel;')
    .replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       // A low, intermittent amber lens and a trace of reflected light on
       // white tape. The surrounding orange material is not self-luminous.
       if(stmGlass>.5){
         float phase=fract(.793*stmState.x);
         float flash=1.-smoothstep(.076,.157,abs(phase-.194));
         totalEmissiveRadiance+=vec3(1.,.375,.025)*(.23+2.34*flash)*(.15+.85*stmState.z);
       }
       totalEmissiveRadiance+=.023*stmFilm*stmState.z*diffuseColor.rgb*smoothstep(.22,.74,diffuseColor.g);
    `)
   k.night?.ground?.(s)
 }
 return m
}

// Models share four indexed meshes. Their supporting basis follows both
// measured grade derivatives. Uprights remain plumb in world space.
function model(k,s){
 const {T,eco}=k,p=[],n=[],c=[],uv=[],ix=[],layer=[]
 const v=(x,y,z)=>new T.Vector3(x,y,z),rgb=new T.Color()
 const black=0x272625,iron=0x666562,bright=0xaba598,clay=0xce481d,red=0xe55a23,cream=0xe9dfc9
 const stripe=[4,318,508,396],label=[6,415,506,488],plain=[256,505,256,505]
 function point(a,b,U,V,kind){
   p.push(a.x,a.y,a.z);n.push(b.x,b.y,b.z)
   c.push(rgb.r,rgb.g,rgb.b);uv.push(U/512,1-V/512);layer.push(kind)
 }
 function face(a,b,d,e,color,kind,rect=plain){
   const [u,y,w,t]=rect,r=p.length/3
   const normal=b.clone().sub(a).cross(e.clone().sub(a)).normalize()
   rgb.setHex(color)
   point(a,normal,u,t,kind);point(b,normal,w,t,kind)
   point(d,normal,w,y,kind);point(e,normal,u,y,kind)
   ix.push(r,r+1,r+2,r,r+2,r+3)
 }
 function box(x,y,z,w,h,d,color,kind=0,rotX=0,rotZ=0,skin){
   const R=new T.Euler(rotX,0,rotZ),a=[]
   for(let j=0;j<8;j++)a.push(v(j&1?w/2:-w/2,j&2?h/2:-h/2,j&4?d/2:-d/2).applyEuler(R).add(v(x,y,z)))
   face(a[4],a[5],a[7],a[6],color,kind)
   face(a[1],a[0],a[2],a[3],color,kind)
   face(a[2],a[6],a[7],a[3],color,kind)
   face(a[4],a[0],a[1],a[5],color,kind)
   for(const [A,B,C,D] of [[5,1,3,7],[0,4,6,2]])face(a[A],a[B],a[C],a[D],skin?0xffffff:color,kind,skin)
 }
 // A turned segment with independent radii and hard changes at the two
 // rims. Winding the section back down makes a real dark open bore.
 function ring(x,z,y,h,r,R,color,kind=0,sides=eco?12:20,skin){
   const [U,V,W,H]=skin||plain,start=p.length/3
   const scale=1/hypot(h-y,R-r)
   rgb.setHex(color)
   for(let j=0;j<=sides;j++){
     const a=TAU*j/sides+.32,u=sin(a),w=cos(a),s=U+(W-U)*j/sides
     const normal=v(u*(h-y)*scale,(r-R)*scale,w*(h-y)*scale)
     point(v(x+r*u,y,z+r*w),normal,s,H,kind)
     point(v(x+R*u,h,z+R*w),normal,s,V,kind)
     if(j<sides){const i=start+j*2;ix.push(i,i+2,i+3,i,i+3,i+1)}
   }
 }
 function drum(x,z,y,r,height,col,kind=0,sides=eco?8:12){
   ring(x,z,y,y+height,r,r,col,kind,sides)
   ring(x,z,y+height,y+height,r,.0004,col,kind,sides)
 }
 function cone(x,z){
   box(x,.025,z,.369,.05,.369,0x262624)
   box(x,.057,z,.321,.024,.321,0x423a33)
   const y=[.069,.126,.284,.369,.449,.557,.636,.669],rr=[.149,.132,.105,.091,.077,.058,.044,.047]
   for(let i=1;i<y.length;i++)ring(x,z,y[i-1],y[i],rr[i-1],rr[i],i===3||i===5?cream:i===1?clay:red,1,eco?9:13)
   ring(x,z,.669,.669,.047,.026,clay)
   ring(x,z,.669,.51,.026,.018,0x3b261c)
 }
 function pipe(H){
   const N=eco?18:28
   // Flanged boot over the casting and a smaller diameter upper riser.
   ring(0,0,-.006,.036,.446,.445,0x373432,0,N)
   ring(0,0,.036,.054,.445,.393,iron,2,N)
   ring(0,0,.054,.12,.393,.381,0x8b3f26,0,N)
   ring(0,0,.12,.134,.381,.313,clay,0,N)
   ring(0,0,.134,.277,.313,.273,red,0,N)
   ring(0,0,.277,.52,.273,.25,clay,0,N)
   ring(0,0,.52,.541,.25,.226,iron,2,N)
   ring(0,0,.541,H-.048,.226,.215,0xffffff,1,N,[2,4,510,298])
   ring(0,0,H-.048,H-.011,.226,.225,clay,1,N)
   ring(0,0,H-.011,H,.225,.199,0x93422c,1,N)
   ring(0,0,H,H-.061,.199,.199,0x523827,0,N)
   ring(0,0,H-.061,H-.389,.199,.19,0x1f1d1a,0,N)
   ring(0,0,H-.389,H-.383,.19,.001,0x191715,0,N)
   for(const h of [.221,.341,.485,.547,.543+.488*(H-.57),H-.062]){
     const r=h<.25?.297:h<.53?.283-(h-.25)*.083:.235-.011*(h/H)
     const color=h===.341||h===.485?bright:h>.56?0xb9411d:iron
     ring(0,0,h-.014,h+.014,r,r,color,h<.54?2:1,N)
     ring(0,0,h+.014,h+.018,r,r-.012,color,2,N)
   }
   for(let i=0;i<4;i++){
     const a=.36+i*TAU/4,u=sin(a),w=cos(a)
     box(.274*u,.091,.274*w,.159,.094,.159,0x504638,2)
     drum(.395*u,.395*w,.046,.019,.025,bright,2,6)
     if(!eco)for(const h of [.346,.49])box(.269*u,h,.269*w,.044,.041,.044,iron,2)
   }
   if(!eco){
     // Over-centre clamp, bent tail and square service tag.
     box(-.071,.434,.25,.097,.211,.031,0x79756d,2)
     box(-.072,.471,.27,.038,.114,.037,0x3f4242,2,0,.142)
     box(.063,.401,.261,.081,.067,.012,0xddb749,1,0,-.098)
   }
 }
 function lamp(x,y,z){
   box(x,y+.051,z,.107,.097,.146,0xee9126,0)
   box(x,y+.108,z,.117,.032,.159,0x4b4333)
   // Faceted prismatic amber lens on a dark rubber pedestal.
   ring(x,z,y+.124,y+.155,.055,.078,0xc77619,3,10)
   ring(x,z,y+.155,y+.225,.078,.071,0xe88b15,3,10)
   ring(x,z,y+.225,y+.253,.071,.021,0xfdb339,3,10)
   ring(x,z,y+.253,y+.254,.021,.001,0xe88b15,3,10)
 }
 function horse(x,z){
   const sign=x<0?-1:1
   for(const d of [-.518,.518]){
     for(const r of [-1,1]){
       box(x+.148*r,.433,z+d,.057,.895,.072,0x8a8b83,2,0,.308*r)
       box(x+.274*r,.026,z+d,.081,.052,.096,black)
     }
     box(x,.345,z+d,.378,.037,.039,iron,2)
     box(x,.813,z+d,.146,.131,.113,0x5f6462,2)
   }
   box(x,.46,z,.063,.16,1.272,clay,1,0,0,stripe)
   box(x,.861,z,.091,.213,1.371,clay,1,0,0,stripe)
   box(x,.958,z,.096,.017,1.371,0xb1a896,2)
   lamp(x,.967,z+.472*sign)
   if(!eco)for(let side of [-1,1])box(x+.059*sign,.84,z+side*.518,.03,.024,.024,iron,2)
 }
 function guard(){
   // Interlocking steel gate sections enclose a valve access, with a
   // closed service box and a winding of rubber hose inside the rails.
   for(const u of [-1.02,1.02])for(const d of [-.538,.538]){
      box(u,.042,d,.312,.084,.252,0x383433)
      box(u,.548,d,.046,1.012,.046,0xc25226,1)
      box(u,1.068,d,.066,.04,.066,0x373636)
   }
   for(const d of [-.538,.538]){
      for(const h of [.21,.79,1.009])box(0,h,d,2.08,.04,.045,red,1)
      for(let j=-5;j<=5;j++)box(j*.176,.493,d,.024,.561,.025,j%3?clay:bright,1)
      box(0,.898,d,2.046,.176,.033,clay,1)
      for(let u of [-.831,-.537,-.243,.051,.345,.639,.874])box(u,.898,d,.133,.178,.038,cream,1)
   }
   for(const u of [-1.032,1.032]){
      box(u,1.022,0,.051,.039,1.095,iron,2)
      box(u,.347,0,.04,.137,1.044,red,1,0,0,stripe)
      box(u,.791,0,.047,.242,1.045,red,1,0,0,label)
      for(const z of [-.349,-.172,0,.172,.349])box(u,.591,z,.033,.855,.033,red)
   }
   box(.699,.187,.041,.391,.379,.519,0x404543,2)
   box(.697,.383,.04,.416,.059,.537,0x5f6662,2)
   box(.699,.424,.041,.185,.032,.069,0x262827)
   for(let j=0;j<(eco?2:4);j++){
     const y=.018+j*.037,x=-.658,r=.218-.014*j
     ring(x,.068,y,y+.04,r,r,black,0,14)
     ring(x,.068,y+.04,y+.04,r,r-.047,0x464443,0,14)
     ring(x,.068,y+.04,y,r-.047,r-.047,black,0,14)
   }
   lamp(-1.024,1.048,.421)
 }
 for(const b of s.boxes){
   if(b.part==='pipe')pipe(s.height)
   else if(b.part==='cone')cone(b.u,b.v)
   else if(b.part==='horse')horse(b.u,b.v)
   else guard()
 }
 const g=new T.BufferGeometry()
 g.setIndex(ix)
 for(const [key,values,count] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2],['stmKind',layer,1]]){
   g.setAttribute(key,new T.Float32BufferAttribute(values,count))
 }
 g.computeBoundingBox();g.computeBoundingSphere()
 g.name='Street works · '+s.style
 return g
}

// At dusk and in full shade the finest feet are smaller than a screen-
// space contact sample. A few feathered triangles anchor the actual
// feet to the grade. No decal texture or extra shadow-map draw.
function contacts(s,T){
 const p=[],rgba=[],index=[]
 function spot(x,z,rx,rz,strength,inner=.48,N=8,square=false){
   const k=p.length/3
   for(const r of [inner,1])for(let j=0;j<N;j++){
     const a=(j+.5)*TAU/N,u=sin(a),v=cos(a)
     const m=square?r/max(abs(u),abs(v)):r
     p.push(x+rx*u*m,.008,z+rz*v*m)
     rgba.push(0,0,0,r<1?Math.round(255*strength):0)
   }
   for(let i=0;i<N;i++){
     const a=k+i,b=k+(i+1)%N
     index.push(a,a+N,b+N,a,b+N,b)
     if(i>0&&i<N-1)index.push(k,a,b)
   }
 }
 for(const b of s.boxes){
   const x=b.u,z=b.v
   if(b.part==='pipe')spot(x,z,.721,.721,.37,.53,16)
   else if(b.part==='cone')spot(x,z,.307,.307,.38,.544,8,true)
   else if(b.part==='horse'){
     spot(x,z,.412,.736,.103,.294)
     for(const i of [-.274,.274])for(const j of [-.518,.518])spot(x+i,z+j,.114,.126,.412,.36)
   }else{
     spot(x,z,1.277,.739,.114,.434,8,true)
     for(const i of [-1.02,1.02])for(const j of [-.538,.538])spot(x+i,z+j,.236,.196,.366,.538,8,true)
     spot(-.658,.068,.327,.327,.314,.594)
     spot(.699,.041,.336,.393,.367,.544,8,true)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(rgba,4,true))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}

// Sample a three-dimensional vapour column along its curved centreline.
// At each height the projected strip spans a circular cross section. Its
// optical depth integrates several chords of one advecting density field,
// so there are no overlapping particle disks or cycling sprite frames.
function vapour(k,clock){
 const T=k.T,eco=k.eco,steps=eco?19:31
 const g=new T.InstancedBufferGeometry(),p=[],ix=[]
 for(let i=0;i<=steps;i++){
   const j=i*2,t=(i/steps)**1.19
   p.push(-1,t,0,1,t,0)
   if(i<steps)ix.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 g.setIndex(ix)
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const instances=new T.InstancedInterleavedBuffer(new Float32Array(8*8),8)
 instances.setUsage(T.DynamicDrawUsage)
 g.setAttribute('smOutlet',new T.InterleavedBufferAttribute(instances,4,0))
 g.setAttribute('smJet',new T.InterleavedBufferAttribute(instances,4,4))
 g.instanceCount=0
 const values=new Uint8Array(32**3),rnd=k.rng(293811)
 for(let j=0;j<values.length;j++)values[j]=floor(rnd()*256)
 const field=new T.Data3DTexture(values,32,32,32)
 field.name='Street works · turbulence'
 field.format=T.RedFormat;field.unpackAlignment=1
 field.minFilter=field.magFilter=T.LinearFilter
 field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping
 field.needsUpdate=true
 const wind=new T.Vector2(),sun=new T.Vector4()
 const vertexShader=`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 attribute vec4 smOutlet,smJet;
 uniform vec4 stmState,smSun;
 uniform vec2 smWind;
 varying vec3 puff,section,look,lit;
 varying vec4 profile;
 void main(){
   float t=position.y,height=smJet.y;
   float y=t*height;
   float angle=smOutlet.w*61.73;
   float speed=mix(.64,1.47,smJet.w);
   float phase=angle+stmState.x*speed-y*.92;
   float twist=phase*1.14+sin(.562*phase);
   vec2 eddy=vec2(sin(twist),cos(twist*.83));
   vec2 breeze=smWind*mix(.81,.597,smJet.w);
   float drift=t*t*(.27+.39*t);
   vec2 offset=height*(breeze*drift+.066*t*eddy);
   vec3 at=smOutlet.xyz+vec3(offset.x,y,offset.y);
   vec2 d=breeze*(.54*t+1.17*t*t)+.066*eddy;
   vec3 axis=normalize(vec3(d.x,1.,d.y));
   vec3 eye=normalize(cameraPosition-at);
   vec3 side=normalize(cross(axis,eye)+vec3(.0001,.0,.00017));
   vec3 front=normalize(cross(side,axis));
   float width=smJet.z+y*(.148+.178*t);
   width*=1.+.114*sin(phase*1.52)+.052*sin(phase*3.7);
   section=side*(position.x*width*1.27);
   look=front*width;
   // Slow the motion as entrained air cools and spreads. Turbulence
   // remains continuous as the camera orbits the opening.
   puff=vec3(angle+y*.12+eddy.x*.17, y*(.75+.21*t)-stmState.x*speed,angle*.77+eddy.y*.23);
   profile=vec4(position.x,t,smJet.x,smJet.w);
   float scatter=pow(max(0.,dot(-eye,smSun.xyz)),3.);
   vec3 day=vec3(.708,.775,.867)*(1.-.24*stmState.w);
   day+=vec3(.563,.498,.37)*smSun.w*(.651+.75*scatter);
   lit=mix(day,vec3(.071,.084,.112),stmState.z);
   #ifdef CITY_NIGHT
     if(nxRetail.y>.001)lit+=min(vec3(.857),1.29*nightAir(at));
   #endif
   gl_Position=projectionMatrix*viewMatrix*vec4(at+section,1.);
   #include <logdepthbuf_vertex>
 }
 `
 const fragmentShader=`
 #include <common>
 #include <logdepthbuf_pars_fragment>
 uniform highp sampler3D smField;
 varying vec3 puff,section,look,lit;
 varying vec4 profile;
 float field(vec3 p){
   return texture(smField,p*(1./32.)).r;
 }
 float depthSlice(vec3 p,float r2,float fine){
   vec3 q=p*2.07;
   float a=field(q);
   float b=field(q.yzx*2.03+vec3(1.61*a,-.73*a,3.4));
   float f=.614*a+.386*b;
   #ifndef STM_ECO
    float c=field(q.zxy*4.69+vec3(4.3,.57*b,2.28*a));
    f+=.229*(c-.5)*fine;
   #endif
   float core=1.-smoothstep(.067,.677,r2);
   return smoothstep(.225+.44*r2,.744+.297*r2,f+.138*core);
 }
 void main(){
   #include <logdepthbuf_fragment>
   float x=profile.x,t=profile.y,r2=x*x,j=profile.w;
   float rim=1.-smoothstep(.28,.985,r2);
   float birth=smoothstep(.0,mix(.123,.043,j),t);
   float dissipate=1.-smoothstep(.225,1.,t);
   float fine=1.-smoothstep(.127,.79,max(length(dFdx(section)),length(dFdy(section))));
   vec3 p=puff+section;
   float b=depthSlice(p,r2,fine);
   float a=depthSlice(p+look*.491,r2+.217,fine);
   #ifdef STM_ECO
     float v=.63*b+.37*a;
   #else
     float c=depthSlice(p-look*.468,r2+.202,fine);
     float v=.44*b+.31*a+.25*c;
   #endif
   // The newly condensed core is denser than its feathered margins.
   float white=(1.-smoothstep(.034,.36,t))*(1.-smoothstep(.047,.487,r2));
   float volume=.644*v+.356*v*v+white*(.43+.29*j);
   float column=profile.z*birth*dissipate*rim;
   float opacity=1.-exp(-column*volume*mix(1.51,1.86,j));
   vec3 color=lit*(.82+.23*v+.114*(a-b)+.097*white);
   gl_FragColor=vec4(color,opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }
 `
 const material=new T.ShaderMaterial({
   name:'Street works · condensing steam',transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,
   blending:T.CustomBlending,blendEquation:T.AddEquation,
   blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
   // Preserve the wet-street and traffic tags in the scene's alpha channel.
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
   defines:eco?{STM_ECO:1}:{},vertexShader,fragmentShader,
   uniforms:{stmState:clock,smWind:{value:wind},smSun:{value:sun},smField:{value:field}}
 })
 material.forceSinglePass=true
 k.night?.bind?.(material,'vertex')
 const mesh=new T.Mesh(g,material)
 mesh.name='Street works · steam'
 mesh.frustumCulled=mesh.matrixAutoUpdate=mesh.visible=false
 mesh.renderOrder=6
 mesh.userData.noShadow=material.userData.noShadow=true
 k.scene.add(mesh)
 function set(count){
   g.instanceCount=count;mesh.visible=count>0
   if(!count)return
   const v=k.weather?.velocity,air=k.atmosphere||{},light=k.daylight,dir=light?.sunDir
   if(v)wind.copy(v).multiplyScalar(.579)
   else wind.set(.754,.317).multiplyScalar(air.wind??1)
   wind.clampLength(0,1.95)
   sun.set(dir?.x??-.293,dir?.y??.798,dir?.z??.58,light?.direct??1)
   instances.clearUpdateRanges?.()
   instances.addUpdateRange?.(0,count*8)
   instances.needsUpdate=true
 }
 return {data:instances.array,set,dispose(){mesh.removeFromParent();g.dispose();field.dispose();material.dispose()}}
}

function CitySteam(k){
 const T=k.T,sites=layout(k),{blocked,boxes,near,release}=access(sites),meshes=new Map()
 const clock={value:new T.Vector4()},stats={works:0,plumes:0,models:0,peak:0}
 const radius=k.eco?119:184,range=k.eco?87:151
 const fade=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 let common,contact,jet,dead=false
 function show(s){
   let g=meshes.get(s.style)
   if(!g){g={solid:model(k,s),feet:contacts(s,T)};meshes.set(s.style,g);stats.models=meshes.size}
   common??=finish(k,clock)
   contact??=new T.MeshBasicMaterial({
     name:'Street works · contact',vertexColors:true,transparent:true,depthWrite:false,
     blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
     blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor
   })
   const m=s.mesh=new T.Mesh(g.solid,common),feet=new T.Mesh(g.feet,contact)
   m.name='Street works · '+(s.height?'steam stack ':'utility access ')+s.id
   m.matrixAutoUpdate=false
   m.matrix.set(s.dx,0,-s.dz,s.x, s.du,1,s.dv,s.base, s.dz,0,s.dx,s.z, 0,0,0,1)
   m.matrixWorldNeedsUpdate=true
   m.receiveShadow=m.castShadow=true
   m.userData.steam=s.id
   feet.matrixAutoUpdate=false
   feet.userData.noShadow=contact.userData.noShadow=true
   feet.renderOrder=2;m.add(feet)
   k.scene.add(m)
 }
 function update(time=0){
   if(dead)return
   const eye=k.eye,air=k.atmosphere||{},wet=air.wet||0
   const night=k.daylight?.night??(air.hour<5.5||air.hour>19.75?1:0)
   clock.value.set(time,wet,night,air.cloud||0)
   let awake=0,count=0
   for(const s of sites){
     const dx=s.x-eye.x,dz=s.z-eye.z
     s.power=0
     if(abs(dx)>radius||abs(dz)>radius||dx*dx+dz*dz>radius*radius||abs(s.y-eye.y)>125){
       if(s.mesh?.visible){s.mesh.visible=false;k.shadowDirty=true}
       continue
     }
     if(s.boxes.length){
       if(!s.mesh){show(s);k.shadowDirty=true}
       if(!s.mesh.visible){s.mesh.visible=true;k.shadowDirty=true}
       s.mesh.children[0].visible=dx*dx+dz*dz<59*59
       awake++
     }
     const stack=!!s.height,d=hypot(dx,dz)
     const far=stack?range:range*.437
     if(d>far||abs(s.y-eye.y)>43)continue
     const a=37*s.seed,t=time*(.852+.297*s.seed)
     const flow=.52+.29*sin(t*.481+a)+.13*cos(.953*t-a)+.06*sin(t*2.76+a)
     // Open gratings breathe intermittently, especially after water
     // reaches hot street hardware. A fitted riser has a sustained head.
     const cool=.051*(air.autumn||0)+.038*night
     const pressure=stack?.486+.308*flow+.143*wet+cool:
       (.14+.165*wet+cool)*fade(flow+.17*wet,.364,.87)*(s.style==='S'?.741:1.)
     const power=min(1,pressure)*(1.-fade(d,far*.66,far))*(1.-fade(abs(s.y-eye.y),22,43))
     if(power<.009||count>=8)continue
     s.power=power
     jet??=vapour(k,clock)
     const data=jet.data,i=count++*8
     data[i]=s.x;data[i+1]=s.y;data[i+2]=s.z;data[i+3]=s.seed
     data[i+4]=power
     data[i+5]=stack?4.16+2.28*flow+1.15*wet+.618*s.seed:1.24+.842*flow+.503*wet
     data[i+6]=stack?.187:.158
     data[i+7]=stack?1:0
   }
   jet?.set(count)
   stats.works=awake;stats.plumes=count
   stats.peak=max(stats.peak,count)
 }
 function dispose(){
   if(dead)return
   dead=true
   release()
   stats.works=stats.plumes=stats.models=0
   for(const s of sites){s.mesh?.removeFromParent();s.mesh=null;s.power=0}
   for(const g of meshes.values()){g.solid.dispose();g.feet.dispose()}
   meshes.clear();common?.map.dispose();common?.dispose();contact?.dispose();jet?.dispose()
   jet=common=contact=null
 }
 return {update,dispose,sites,stats,blocked,boxes,near}
}
window.CitySteam=CitySteam
})()
