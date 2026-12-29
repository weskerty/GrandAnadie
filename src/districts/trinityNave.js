// Trinity Church on Broadway. A walk between the Glatter-Götz gallery
// and the Astor reredos. All maps and geometry are generated locally.
// See research/trinityNave.md for visual references and scope.
;(()=>{
'use strict'
const {PI:pi,cos,sin,sqrt,pow,max,min,abs,atan2,exp,hypot,floor,ceil}=Math
const tau=pi*2,side=[-1,1],pitch=5.36,aisle=6.689,Y=.894
const top=Y+.435
const grade=z=>Y+.435*min(1,max(0,(-15.411-z)/1.163))
function block(x,z){
 const u=abs(x)
 if(z< -15.391)return u>5.013||z> -16.442&&u>3.931||z< -18.328&&z> -20.656&&u<2.026
 if(u>5.659)return true
 return z< -11.332&&u>2.892
}
const arc=(u,h=1)=>h*sqrt(max(0,1-.25*(abs(u)+1)**2))/.8660254
const localColors=[0x7c241b,0x22374b,0x874836,0x291f19,0x662925]
// The repeat is deliberately finer on the wood grain than the mouldings.
function finishes(k,stage){
 const T=k.T,inv=k.frame().clone().invert(),m=k.shared.trinityNave??={}
 const uv=(tex,x,y)=>{
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(x,y)
    return tex
 }
 function basic(color=0xffffff,map=null,lit=false){
    const mat=new T.MeshBasicMaterial({color,map,side:T.DoubleSide})
    if(lit)mat.color.multiplyScalar(lit)
    mat.userData.noShadow=true
    return mat
 }
 // Use the same window spacing as the arcade for indirect light, the
 // bands crossing the pews and reflected highlights on the varnish.
 // Keeping this in room coordinates avoids a light, texture or render
 // pass per bay. The mirrors use the live camera ray even during flight.
 function painted(color,map=null,shine=0,kind=0){
    const mat=basic(color,map)
    mat.customProgramCacheKey=()=>'Trinity • daylight 7'
    mat.onBeforeCompile=s=>{
       s.uniforms.trinityFrame={value:inv}
       s.uniforms.westGlass={value:m.memorial.map}
       s.uniforms.naveSurface={value:new T.Vector2(shine,kind)}
       const vary='varying vec3 tPoint; varying vec3 tFace; uniform mat4 trinityFrame;\n'
       s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          tPoint=(trinityFrame*vec4(position,1.)).xyz-vec3(3.45,0.,0.);
          tFace=mat3(trinityFrame)*normal;
       `)
       s.fragmentShader=vary+`
          uniform vec2 naveSurface;
          uniform sampler2D westGlass;
          float trinityNoise(vec2 p){
             vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.097));
             a+=dot(a,a.yxz+33.1);
             return fract((a.x+a.y)*a.z);
          }
          float trinityPiers(float z){return 5.36*abs(fract((z-1.76)/5.36)-.5);}
          vec3 trinityPaving(vec2 v,float edge){
             vec2 c=mat2(.7071,-.7071,.7071,.7071)*v/.356;
             vec2 w=max(vec2(.002),fwidth(c));
             vec2 f=fract(c),d=min(f,1.-f);
             float gout=1.-smoothstep(.0,.011+w.x*.88,d.x)*smoothstep(.0,.011+w.y*.88,d.y);
             float bevel=smoothstep(.955-w.x,.985,f.x)+smoothstep(.955-w.y,.985,f.y);
             float n=trinityNoise(floor(c));
             vec3 cream=vec3(.78,.68,.531)*(.8+.285*n);
             vec3 wine=mix(vec3(.273,.091,.059),vec3(.481,.27,.162),n);
             if(edge>.5){
                cream=vec3(.948,.859,.751)*(.83+.2*n);
                wine=mix(vec3(.049,.043,.041),vec3(.177,.109,.104),n);
             }
             vec3 a=mix(cream,wine,mod(floor(c.x)+floor(c.y),2.));
             float wave=cos(v.y*45.+sin(v.x*15.1)*2.)*sin(v.x*7.14);
             float streak=sin(v.x*10.7+v.y*4.13+1.81*wave);
             a*=.944+.057*wave+.051*streak+.051*trinityNoise(floor(c*57.));
             a*=1.-.426*gout+.051*bevel;
             return mix(a,(wine+cream)*.472,smoothstep(.34,1.01,length(w)));
          }
       `+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 a=tPoint,n=normalize(tFace);
          if(!gl_FrontFacing)n=-n;
          vec3 eye=(trinityFrame*vec4(cameraPosition,1.)).xyz-vec3(3.45,0.,0.);
          vec3 V=normalize(eye-a);
          float sh=naveSurface.x,kind=naveSurface.y,u=abs(a.x),dz=trinityPiers(a.z);
          float high=smoothstep(7.,20.,a.y),nearWall=smoothstep(8.1,11.1,u);
          float sideWindow=1.-smoothstep(.75,2.51,2.68-dz);
          float air=.392+.239*high+.102*abs(n.x)+.19*n.y;
          float dome=smoothstep(17.231,22.48,a.y);
          vec3 ambient=vec3(.927,.875,.831)*air*(1.-.284*dome);
          float wash=sideWindow*(.64+.36*n.y)*(.19+.43*smoothstep(2.,9.77,u));
          float light=trinityPiers(a.z-.286*a.x+.246*a.y);
          float pool=smoothstep(.026,2.41,light);
          float shaft=smoothstep(1.44,2.26,light)*(.7+.3*cos(6.9*light));
          float beat=.5+.5*sin(.58*a.z+.26*a.x);
          float rays=.46+.54*smoothstep(-8.3,4.4,a.x);
          vec3 sun=vec3(1.,.812,.608)*(pool*.095+shaft*.441)*(.6+.4*n.y)*rays*(.58+beat);
          sun*=1.-smoothstep(16.,21.,a.y);
          float east=1.-smoothstep(-24.,-10.,a.z);
          vec3 window=vec3(.901,.921,1.01)*wash;
          float chancel=1.-smoothstep(-24.3,-19.,a.z);
          ambient+=vec3(.147,.119,.084)*east;
          ambient+=vec3(.461,.377,.312)*chancel*max(0.,n.z);
          ambient+=vec3(.248,.188,.124)*exp(-.23*(a.y-8.)*(a.y-8.))*nearWall*sideWindow;
          float pierShadow=exp(-.61*(u-6.689)*(u-6.689)-.86*dz*dz);
          float contact=1.-.254*exp(-1.52*max(0.,a.y-.894));
          contact*=1.-.14*(1.-sideWindow)*nearWall;
          contact*=1.-.243*exp(-.79*abs(a.z-22.7));
          contact*=1.-(.091+.364*exp(-.51*max(.0,a.y-.991)))*pierShadow;
          contact*=1.-.219*chancel*exp(-.83*abs(a.y-7.23));
          contact*=1.-.124*exp(-1.78*abs(a.y-8.434))*pierShadow;
          contact*=1.-.168*exp(-2.67*abs(a.y-2.681))*nearWall;
          if(a.z>23.4)contact*=.771;
          vec3 D=reflect(-V,n);
          vec3 gloss=vec3(0.);
          if(kind>.5&&kind<2.5){
             float choir=step(1.6,kind);
             vec3 tint=trinityPaving(a.xz,choir);
             if(choir<.5){
                float border=1.-smoothstep(.01,.052,abs(u-1.479));
                tint=mix(tint,vec3(.16,.092,.056),border);
                float inPews=smoothstep(1.4,1.9,u)*(1.-smoothstep(5.77,6.29,u));
                float row=abs(fract((a.z-(a.z>4.?18.255:2.008))/1.218+.5)-.5);
                float bank=smoothstep(-11.23,-10.29,a.z)*(1.-smoothstep(18.44,19.11,a.z));
                bank*=smoothstep(.88,1.57,abs(a.z-4.016));
                contact*=1.-inPews*bank*(.41+.41*exp(-12.*row*row));
             }
             diffuseColor.rgb=tint;
             contact*=1.-.67*pierShadow;
             vec3 wallHit=a+D*max(0.,(-24.31-a.z)/min(-.001,D.z));
             vec2 q=vec2(wallHit.x/10.49+.5,(wallHit.y-7.)/14.53);
             float through=smoothstep(.015,.107,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));
             float forward=smoothstep(.02,.22,-D.z);
             vec3 rose=texture2D(westGlass,clamp(q,vec2(.017),vec2(.983)),3.33).rgb;
             gloss+=through*forward*(rose+.034)*.674;
             float beyond=trinityPiers(wallHit.z+wallHit.x*.971);
             gloss+=vec3(.282,.123,.045)*smoothstep(.11,.8,D.z)*smoothstep(2.,2.64,beyond);
          }
          if(sh>.001){
             float outer=sign(D.x)*10.883;
             float t=(outer-a.x)/(abs(D.x)>.012?D.x:.012);
             vec2 pane=a.zy+t*D.zy;
             float seen=smoothstep(.7,2.43,trinityPiers(pane.x))*smoothstep(1.,5.,pane.y)*(1.-smoothstep(12.,18.,pane.y))*step(.0,t);
             gloss+=vec3(.853,.889,.947)*.721*seen;
             float band=pow(.5+.5*cos(D.x*22.71-D.z*9.3),6.);
             float fres=pow(max(0.,1.-abs(dot(V,n))),2.);
             gloss+=vec3(1.,.817,.644)*(.147*band+.057*fres);
             if(kind>2.5){
                float reed=.5+.5*sin(8.3*atan(D.x,D.z)+.711);
                float edge=smoothstep(.63,.914,abs(n.x));
                gloss=vec3(.944,.611,.171)*(.173+1.427*reed*reed+.777*band)*(.8+.22*sin(a.y*2.14));
                contact*=1.-.41*edge;
             }
          }
          if(kind>3.5){
             // Light from Broadway washes into the recessed porch. The front
             // door retains cooler green oxide in its low relief and warmer,
             // more reflective bronze on figures and polished mouldings.
             float open=clamp((a.z-31.84)/2.72,.0,1.);
             float val=.53+.274*open+.116*n.y+.133*n.z-.19*max(.0,-n.z);
             float pool=exp(-.43*(a.x+.45)*(a.x+.45)-.13*(a.y-4.86)*(a.y-4.86));
             ambient=vec3(.896,.88,.868)*val+vec3(.578,.338,.144)*pool;
             contact=1.-.202*exp(-.371*max(.0,a.y-.868));
             float grain=trinityNoise(floor((a.xy+.52*a.z)*63.));
             float vein=cos(7.1*a.x+3.1*a.y-2.71*a.z+sin(a.y*17.));
             diffuseColor.rgb*=.861+.141*grain+.117*vein;
             if(kind>4.5){
                float patina=smoothstep(.21,1.,-vein*.731+grain*.5);
                diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.153,.132),.58*patina);
                float high=pow(max(.0,dot(D,normalize(vec3(-.32,.793,.41)))),8.);
                high+=pow(.5+.5*cos(6.29*D.z+.31),15.)*.64;
                gloss=vec3(.735,.653,.556)*(.082+.98*high)*(1.+.136*grain);
             }
             window=vec3(.0);sun=vec3(.0);
          }
          diffuseColor.rgb=(diffuseColor.rgb*(ambient+window+sun)+sh*gloss)*contact;
       `)
    }
    return mat
 }

 function ashlar(){
    if(m.stone)return
    const random=k.rng(1846)
    const map=uv(k.tex(448,256,(g,w,h)=>{
       for(let y=0;y<8;y++)for(let i=-1;i<7;i++){
          const x=64*(i+(y%2)*.5),n=floor(214+random()*26)
          g.fillStyle='rgb('+n+','+(n-6)+','+(n-17)+')';g.fillRect(x,y*32,64,32)
          g.fillStyle='#3f291e2a';g.fillRect(x,y*32,64,.718);g.fillRect(x,y*32,.628,32)
          g.fillStyle='#fffeec68';g.fillRect(x+.924,y*32+.883,62,.771)
       }
       for(let j=0;j<5221;j++){
          g.fillStyle=j%2?'#f1e9cd5d':'#6845371e'
          g.fillRect(w*random(),h*random(),1.379+random()*1.87,.36+random())
       }
    }),.1824,.3158)
    m.stone=painted(0xeee9e4,map)
    m.light=painted(0xfff9ee)
    m.vault=painted(0xf7ece1,map)
    m.rim=painted(0xa5988a,map)
    m.dust=painted(0x796d5c)
    m.hollow=painted(0x3d2e26)
    m.carving=painted(0xf7ead6,null,.019)
    m.marble=painted(0xaaa194,map,.067)
    m.tiles=painted(0xffffff,null,.143,1)
    m.platform=painted(0xffffff,null,.257,2)
 }
 function woodwork(){
    if(m.wood)return
    const r=k.rng(2021)
    const grain=uv(k.tex(512,192,(g,w,h)=>{
       g.fillStyle='#aa7254';g.fillRect(0,0,w,h)
       for(let j=0;j<803;j++){
          const y=h*r(),x=w*r(),a=.073+.167*r()
          g.strokeStyle=j%3?'rgba(78,35,19,'+a+')':'rgba(248,195,121,'+a+')'
          g.lineWidth=.316+r();g.beginPath()
          g.moveTo(x-247,y)
          g.bezierCurveTo(x-125,y+1.114*sin(y),x+103,y+14*cos(y*.135),x+261,y-.7*sin(y*.25))
          g.stroke()
       }
       for(let i=0;i<6;i++){
          const x=w*r(),y=h*r()
          for(let a=0;a<8;a++){
             g.beginPath();g.strokeStyle='#341d0f44';g.lineWidth=.69
             g.ellipse(x,y,2+a*3.23,1+a*.419,.031,0,tau);g.stroke()
          }
       }
    }),.451,1.138)
    m.wood=painted(0xcbaf92,grain,.128)
    m.edge=painted(0xe8c9a4,grain,.208)
    m.walnut=painted(0x945e50,grain,.088)
    m.dark=painted(0x4c302b,grain,.048)
    m.black=painted(0x171315,null,.195)
    m.gilt=painted(0xe6ab5b,null,.271)
    m.pipe=painted(0xab6c27,null,.724,3)
    m.iron=painted(0x302c2b,null,.042)
    m.oldBronze=painted(0x86633b,null,.119)
    m.reveal=painted(0x997e6c,null,0,4)
    m.recess=painted(0x63493c,null,0,4)
    m.ochre=painted(0xc0a48b,null,0,4)
    m.oxidised=painted(0x312825,null,.048,5)
    m.cast=painted(0x735945,null,.167,5)
    m.rubbed=painted(0xa58866,null,.264,5)
    m.silver=painted(0xd9d5cb,null,.24)
    m.ruby=painted(0x9e2c26)
    m.cloth=painted(0xfffbeb)
    m.leaf=painted(0x365627)
    m.lamp=basic(0xffeed0,null,1.52)
    m.bulb=basic(0xffc46b,null,3.1)
    m.page=painted(0xe4d2aa)
    m.music=localColors.map(c=>painted(c))
 }
 function joinery(){
    if(m.panel)return
    const finish=k.tex(496,512,(g,w,h)=>{
       const r=k.rng(1901)
       g.fillStyle='#582f1e';g.fillRect(0,0,w,h)
       const inset=(x,y,w,h)=>{
          for(let [a,c] of [[0,'#83503b'],[2,'#492317'],[6,'#e7ae72'],[7,'#8a4a2e'],[10,'#3f2118'],[15,'#6f3b26']]){
             g.fillStyle=c;g.fillRect(x+a,y+a,w-2*a,h-2*a)
          }
       }
       for(let i=0;i<4;i++)for(let [a,b] of [[3,132],[143,362]])inset(i*124+3,a,117,b)
       for(let j=0;j<1324;j++){
          g.fillStyle=j%2?'#da996920':'#43170729';g.fillRect(w*r(),h*r(),.363+r(),14+r()*166)
       }
    })
    m.panel=painted(0xffffff,finish,.104)
    const map=k.tex(96,96,(g,w,h)=>{
       const a=g.createRadialGradient(48,48,1,48,48,47)
       a.addColorStop(0,'#120a05ca');a.addColorStop(.46,'#1a100b67');a.addColorStop(1,'#1a100a00')
       g.fillStyle=a;g.fillRect(0,0,w,h)
    })
    m.ao=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.624})
    m.ao.userData.noShadow=true
    const glow=k.tex(128,128,(g,w,h)=>{
       const a=g.createRadialGradient(64,64,1,64,64,64)
       a.addColorStop(0,'#ffda9580');a.addColorStop(.27,'#ffd8934a');a.addColorStop(1,'#ffe4b000')
       g.fillStyle=a;g.fillRect(0,0,w,h)
    })
    m.glow=new T.MeshBasicMaterial({map:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.297})
    m.glow.userData.noShadow=true
 }
 function grisaille(){
    if(m.window)return
    const r=k.rng(1844)
    const map=k.tex(384,640,(g,w,h)=>{
       g.fillStyle='#574336';g.fillRect(0,0,w,h)
       for(let i=0;i<3;i++){
          g.save();g.translate(i*128,0)
          const c=g.createLinearGradient(0,0,0,h)
          c.addColorStop(0,'#856c56');c.addColorStop(.25,'#dfcfbf');c.addColorStop(.68,'#f7f2ff');c.addColorStop(1,'#dadce2')
          g.fillStyle=c;g.fillRect(4,0,120,h)
          for(let j=0;j<36;j++)for(let p=0;p<5;p++){
             const x=14+p*21.8+10.9*(j%2),y=j*18.7
             g.beginPath();g.moveTo(x-10.9,y);g.lineTo(x,y+18.7);g.lineTo(x+10.9,y);g.lineTo(x,y-18.7);g.closePath()
             g.fillStyle=['#f0efffbd','#c0d5f08c','#fef2c173','#aaaccca6'][floor(r()*4)];g.fill()
             g.strokeStyle='#413635ca';g.lineWidth=1.478;g.stroke()
          }
          for(let q of [5,10,117,122]){
             g.fillStyle=q===5||q===122?'#34241c':'#89603a';g.fillRect(q-1,0,2,h)
          }
          for(let j=0;j<9;j++){g.fillStyle='#372e2c9e';g.fillRect(3,22+69*j,122,2)}
          g.restore()
       }
       for(let i=0;i<3200;i++){
          g.fillStyle=i%2?'#39272929':'#ffffff8a';g.fillRect(w*r(),h*r(),r()*3.47,1.04)
       }
    })
    m.window=basic(0xfff6ee,map,1.935)
    m.skylight=basic(0xfffaff,map,2.739)
 }
 stage(ashlar,woodwork,joinery,grisaille)
 if(!m.memorial)paintWestWindow(k,m,stage,basic)
 return m
}

// Seven lancets, three main registers. Draw individual pieces of coloured
// glass, lead and goldwork once. Geometry supplies reveals and mullions.
function paintWestWindow(k,m,stage,basic){
 const r=k.rng(1874),w=784,h=1056
 const blue=['#15276b','#164eae','#1638b1','#3b30a1','#342054','#6f1732','#216097','#774790','#82472e']
 const jewel=['#d08a22','#273ad8','#ba3124','#309398','#b3306d','#21804e','#962c1b']
 const robe=['#174db5','#e4d7bd','#166c69','#bb1d36','#1a7953','#be5c23','#116f58']
 const lining=['#d7412e','#914830','#cd400e','#253389','#ac4435','#325198','#b62137']
 let g,map
 stage(function westGlass(){
    map=k.tex(w,h,c=>{g=c})
    g.fillStyle='#151322';g.fillRect(0,0,w,h)
 })
 function polygon(pts,c,b='#241a27',t=1.56){
    g.beginPath();g.moveTo(...pts[0]);for(let q of pts.slice(1))g.lineTo(...q)
    g.closePath();g.fillStyle=c;g.fill();if(b){g.lineWidth=t;g.strokeStyle=b;g.stroke()}
 }
 function disk(x,y,w,h,c,b='#251323',t=1.69){
    g.beginPath();g.ellipse(x,y,w,h,0,0,tau)
    g.fillStyle=c;g.fill()
    if(b){g.lineWidth=t;g.strokeStyle=b;g.stroke()}
 }
 function line(x,y,u,v,d,c){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=d;g.strokeStyle=c;g.stroke()
 }
 function roundel(x,y,outer,n,col){
    disk(x,y,outer,outer,'#f8c564')
    disk(x,y,outer-3,outer-3,'#170e57')
    g.save();g.translate(x,y)
    for(let j=0;j<n;j++){
       g.rotate(tau/n)
       polygon([[0,2],[outer*.241,outer*.614],[0,outer*.896],[-outer*.236,outer*.623]],j%2?col:'#d36e21','#eecb67',1.4)
       disk(0,outer*.698,outer*.119,outer*.135,'#ede0a9')
    }
    disk(0,0,outer*.352,outer*.352,'#f2c48a')
    disk(0,0,outer*.21,outer*.21,col)
    g.restore()
 }
 function saint(i,x,y,h){
    g.save();g.translate(x,y)
    const skin=['#dd997d','#f1c5ab','#e3a18d','#d49c7b','#f4ceba','#996046','#e1ad8c'][i],n=i===3?0:i%2?1:-1
    const cloth=robe[i],edge=lining[i],tilt=n*.074
    disk(0,33,31,31,'#ffe394');disk(0,33,25,25,edge)
    disk(0,31,19,23,'#5c3426')
    polygon([[-12,36],[11,36],[9,62],[-9,64]],skin)
    disk(n*3,30,14,19,skin)
    for(let j=0;j<5;j++)disk(-13+6*j,14+abs(j-2)*2,5,6,i%2?'#663327':'#a76f49')
    for(let s of side){
       line(2*s+n*4,27,9*s+n*4,26,2.1,'#5a3021')
       line(3*s+n*4,30,8*s+n*4,30,2,'#392a29')
       disk(5*s+n*4,30,1.433,1.248,'#111529')
    }
    polygon([[n+2,30],[4+n*4,36],[-1+n*5,36]],'#b47868','#5d3a35',.86)
    if(i!==1&&i!==5)polygon([[-12,37],[-8,46],[1,53],[14,43],[13,35],[8,42],[2,41],[-6,42]],i%2?'#513028':'#95816e')
    line(-3+n*4,40,5+n*4,40,1.687,'#731b22')
    polygon([[-31,58],[-11,49],[0,58],[10,47],[36,62],[31,114],[39,h-8],[-42,h-4],[-29,109]],cloth)
    polygon([[11,48],[34,57],[41,118],[16,149],[-36,183],[-42,144],[7,98]],edge,'#f2da82',2.84)
    for(let j=0;j<5;j++){
       const x=-31+j*14
       line(x,h-9,x*.54,128,3.09,'#201744')
       line(x-4,h-12,x*.54-2,131,1.68,'#fbcf7a')
    }
    polygon([[-31,56],[-42,92],[-25,133],[11,109],[-4,96],[-20,107],[-16,72]],cloth)
    polygon([[30,57],[21,81],[9,98],[20,115],[40,95],[39,71]],edge)
    line(-41,94,-21,130,2.7,'#f5dab4')
    polygon([[-7,93],[12,89],[18,99],[3,108],[-11,104]],skin)
    if(i===3){
       line(0,55,0,110,3,'#fbc960')
       line(-16,73,15,73,3,'#fbc960')
    }else{
       g.save();g.translate(n*17,94);g.rotate(-tilt*2.91)
       polygon([[-14,-17],[10,-19],[16,12],[-8,17]],'#864536','#e4bf71',2.34)
       for(let j=0;j<3;j++)line(-7,-9+5*j,8,-10+5*j,1.718,'#ecc568')
       g.restore()
    }
    for(let j=0;j<3;j++)line(-40,h-9+6*j,40,h-9+6*j,j===1?5:2,j===1?'#8b523b':'#ffdf63')
    g.restore()
 }
 for(let i=0;i<7;i++)stage(function lancetGlass(){
    g.save();g.translate(56+112*i,0)
    g.beginPath();g.rect(-55,0,110,h);g.clip()
    for(let j=0;j<83;j++)for(let u=-4;u<4;u++){
       const x=(u+.5*(j%2))*17,y=j*13.14
       polygon([[x-8.43,y],[x,y-13.04],[x+8.43,y],[x,y+13.04]],blue[floor(r()*blue.length)],null)
    }
    for(let a of side){
       for(let j=0;j<43;j++){
          const y=21+j*24.5
          polygon([[a*43,y],[a*49,y-10],[a*53,y],[a*49,y+10]],j%2?'#96443a':'#e3ca54','#ecb764',1.293)
       }
       line(a*42,0,a*42,h,1.672,'#fae88f')
    }
    for(let j=0;j<4;j++){
       const y=h-47-j*84
       roundel(0,y,37.31,8,jewel[(i+j)%7])
       for(let s of side)disk(35*s,y-31,5.81,6.142,'#f4d681')
    }
    for(let j=0;j<3;j++)line(-47,719+5*j,47,719+5*j,2.314,j===2?'#ca5320':'#edd57a')
    saint(i,0,442,257)
    for(let s of side){
       for(let a of [0,6,14])line(0,341+a,44*s,407+a,3.61,a?'#e4c275':'#5f3112')
       line(43*s,408,41*s,491,3.114,'#ecd791')
    }
    roundel(0,406,18.65,6,jewel[i])
    for(let j=0;j<5;j++)roundel(0,315-j*68,28.26,6,jewel[(i+3*j)%7])
    for(let j=0;j<12;j++)line(-56,18+j*85,56,18+j*85,2.899,'#1d131bc9')
    for(let j=0;j<4177;j++){
       g.fillStyle=j%3?'#ffcee820':'#09051672'
       g.fillRect(112*r()-56,h*r(),.739+2*r(),.51+2.1*r())
    }
    g.restore()
 })
 stage(function glassReady(){
    map.needsUpdate=true
    m.memorial=basic(0xfff4ff,map,1.642)
 })
}

function workshop(k,C,m,survey){
 const {T,box:B,rod:R,plane:P,group:G,add,sphere:S}=k
 const full=!k.eco
 function mesh(p,idx,mat,uv){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals();add(g,mat);g.dispose()
 }
 const cyl=(x,z,y,h,a,b,mat,n=8)=>{
    if(h<=0)return
    const g=new T.CylinderGeometry(b,a,h,n,1)
    add(g.translate(x,y+h*.5,z),mat);g.dispose()
 }
 function wheel(x,y,z,r,t,mat,n=12){
    const g=new T.TorusGeometry(r,t,4,n)
    add(g.translate(x,y,z),mat);g.dispose()
 }
 function mould(x,y,z,w,h,lift,t,mat,posts=true,d=t*1.27){
    const rad=w/2,knot=y+h-lift
    const N=full?min(16,max(4,ceil(w*1.65))):max(3,min(7,ceil(w*1.32)))
    if(posts&&knot>y+.001)for(let s of side)B(x+s*rad,(y+knot)/2,z,t,knot-y,d,mat)
    const p=[],idx=[],uv=[]
    for(let s of side){
       for(let i=0;i<=N;i++){
          const a=pi*i/(3*N),V=lift*cos(a)/.8660254,U=2*rad*sin(a),length=hypot(V,U)
          const X=x+s*rad*(2*cos(a)-1),Y=knot+lift*sin(a)/.8660254
          const dx=t*.5*s*V/length,dy=t*.5*U/length,k=p.length/3
          p.push(X+dx,Y+dy,z-d*.5,X+dx,Y+dy,z+d*.5,X-dx,Y-dy,z+d*.5,X-dx,Y-dy,z-d*.5)
          const v=i/N*lift
          uv.push(0,v,d,v,d+t,v,2*d+t,v)
          if(i)for(let j=0;j<4;j++){
             const a=k+j,b=k+(j+1)%4
             idx.push(a-4,a,b-4,a,b,b-4)
          }
       }
    }
    mesh(p,idx,mat,uv)
 }
 function pane(x,y,z,w,h,rise,mat,over=0,u0=0,u1=1,v0=0,v1=1){
    const n=w>4.6?32:full?16:10,p=[],idx=[],uv=[]
    for(let i=0;i<=n;i++){
       const u=i/n,x0=x+w*(u-.5),v=y+h-rise+arc(2*u-1,rise)
       const a=over?v:y,b=over||v,j=i*2
       p.push(x0,a,z,x0,b,z)
       const U=u0+u*(u1-u0)
       if(over)uv.push(x0,a,x0,b)
       else uv.push(U,v0,U,v0+(b-y)/h*(v1-v0))
       if(i)idx.push(j-2,j,j+1,j-2,j+1,j-1)
    }
    mesh(p,idx,mat,uv)
 }
 function leaf(x,y,z,r,h,d,mat,tilt=0){
    const g=new T.OctahedronGeometry(1)
    add(g.scale(r,h,d).rotateZ(tilt).translate(x,y,z),mat);g.dispose()
 }
 function knot(x,y,z,w,t,color,petals=4){
    const r=w*.25
    for(let j=0;j<petals;j++){
       const a=tau*j/petals
       wheel(x+r*sin(a),y+r*cos(a),z,r*.895,t,color,full?8:5)
    }
 }
 return {...survey,C,T,B,G,P,R,S,m,full,k,mesh,cyl,leaf,wheel,mould,knot,pane}
}

function clerestory(f,y,z,w,h,above){
 const {B,m,mould,pane,knot,wheel,full}=f
 const r=w*.551,l=w/3
 const bottom=y+.085,split=y+(h-r)*.529
 const hi=y+h-r-.065
 pane(0,y,z-.03,w,h,r,above?m.skylight:m.window)
 mould(0,y,z,w,h,r,.204,m.rim)
 mould(0,y,z+.08,w-.204,h-.064,r,.074,m.light)
 B(0,y-.032,z+.108,w+.486,.163,.344,m.marble)
 B(0,y-.196,z+.031,w+.316,.142,.274,m.rim)
 B(0,split,z+.037,w,.091,.157,m.rim)
 for(let s of side)B(s*l*.5,(bottom+hi)/2,z+.063,.099,hi-bottom,.181,m.marble)
 for(let j=-1;j<=1;j++){
    const x=l*j
    for(let [a,b] of [[bottom,split],[split,hi]]){
       mould(x,a,z+.077,l-.081,b-a,l*.599,.071,m.dust,false)
       if(full)mould(x,a,z+.121,l-.211,b-a-.082,l*.607,.035,m.light,false)
    }
    const peak=y+h-.179-abs(j)*r*.439
    B(x,hi+(peak-hi)*.395,z+.042,.069,max(.06,(peak-hi)*.625),.107,m.rim)
    if(full){
       const Y=hi+(peak-hi)*.367
       wheel(x,Y,z+.078,.174,.031,m.light)
       f.S(x,Y,z+.077,.113,.113,.027,j%2?m.ruby:m.music[1])
    }
 }
 if(full)for(let s of side)knot(s*l*.481,hi+.162,z+.079,l*.445,.042,m.marble,3)
}
function arcadeBay(f,s,i){
 const {B,G,R,m,pane,mould,arcades,full}=f,z=arcades[i]-pitch*.5
 // Looking at the arcade from the centre aisle, +Z in this frame
 // points towards the viewer and −Z into the window reveals.
 G(s*aisle,0,z,-s*pi/2,()=>{
    const spring=8.586,rise=3.516,w=5.359
    for(let a of side)pane(0,spring,a*.228,w,rise,rise,m.stone,12.803)
    B(0,17.72,0,w,9.894,.468,m.stone)
    // A dark underside between two carved mouldings gives the arch real
    // thickness from the side aisle, with no flat panel in the opening.
    mould(0,spring,0,w-.162,rise+.061,rise,.317,m.marble,false,.553)
    for(let a of side){
       mould(0,spring-.064,.314*a,w-.291,rise+.044,rise,.152,m.rim,false,.162)
       mould(0,spring-.057,.406*a,w-.592,rise-.124,rise,.103,m.light,false,.083)
       if(full)mould(0,spring+.072,.399*a,w-.093,rise+.099,rise,.077,m.dust,false,.075)
    }
    B(0,13.942,.276,w,.088,.183,m.rim)
    B(0,14.056,.278,w,.117,.221,m.light)
    clerestory(f,14.114,.276,3.396,5.761,true)
    B(0,1.926,-4.181,w-.013,2.02,.363,m.walnut)
    f.C.decal(0,1.938,-3.994,w-.071,1.856,m.panel)
    for(let y of [1.064,1.153,2.801,2.922])B(0,y,-3.971,w-.017,.067,.153,m.wood)
    for(let p=-3;p<=3;p++)B(p*.66,1.98,-3.963,.049,1.624,.074,m.edge)
    clerestory(f,3.315,-4.356,3.556,8.174,false)
    for(let a of side)B(a*2.514,6.047,-4.265,.318,5.917,.301,m.rim)
    if(full)for(let j=0;j<3;j++){
       B(0,3.06+j*.035,-4.156,w-.039,.021,.148,j===2?m.rim:m.marble)
    }
 })
}

function pier(f,s,i){
 const {B,G,R,S,m,full,k,arcades,cyl,leaf}=f
 const z=arcades[i],x=s*aisle
 G(x,0,z,0,()=>{
    f.C.lathe(0,0,[[Y,.69],[1.019,.694],[1.103,.639],[1.138,.617],[1.201,.567],[1.372,.493],[1.481,.391],[8.022,.36],[8.104,.451],[8.241,.482],[8.437,.439],[8.59,.581]],m.stone,10)
    cyl(0,0,1.025,.095,.712,.686,m.rim)
    for(let j=0;j<8;j++){
       const a=tau*(j+.5)/8,u=.363*sin(a),v=.363*cos(a)
       R(u,1.24,v,u,8.208,v,.128,j%2?m.light:m.marble,full?7:5)
       if(full)for(let y of [1.379,7.998,8.107])cyl(u,v,y,.063,.154,.166,m.rim)
       const h=8.207+.142*cos(j)
       leaf(u*1.42,h,v*1.42,.166,.254,.141,j%2?m.light:m.stone,-sin(a)*.384)
    }
    for(let [y,r] of [[8.376,.547],[8.497,.6],[8.582,.632]])cyl(0,0,y,.098,r-.028,r,m.marble,8)
    for(let j=-1;j<=1;j++){
       const u=-s*(j?.239:.368),v=.125*j
       R(u,8.393,v,u,17.586,v,j?.083:.097,j?m.rim:m.light,6)
       cyl(u,v,16.977,.085,.138,.158,m.marble)
    }
    for(let j=-1;j<=1;j++)leaf(-s*.312,17.126,j*.192,.226,.299,.183,m.light,j*.221)
    B(-s*.274,17.462,0,.452,.166,.763,m.rim)
    if(full)f.P(0,Y+.013,0,2.84,2.691,m.ao,0,-pi/2)
 })
}
function vault(f,i,s){
 const {B,G,R,S,m,mesh,arcades,full,leaf,cyl}=f,z=arcades[i]-pitch*.5
 const low=s!==0,r=low?2.212:aisle,spring=low?8.664:17.412,rise=low?3.794:4.878
 G(low?s*8.931:0,0,z,0,()=>{
    const crown=(u,v)=>spring+rise*(1-(1-arc(u))*(1-arc(v)*(low?.896:.587)))
    const pos=(u,v,a=0)=>[u*r,crown(u,v)+a,v*pitch*.5]
    const nx=low?12:full?20:14,nz=full?10:8
    const p=[],idx=[],uv=[]
    for(let row=0;row<=nz;row++)for(let col=0;col<=nx;col++){
       let u=2*col/nx-1,v=2*row/nz-1
       const j=p.length/3
       p.push(...pos(u,v,.149));uv.push(r*u,z+v*pitch*.5)
       if(row&&col)idx.push(j-nx-2,j-1,j,j-nx-2,j,j-nx-1)
    }
    mesh(p,idx,m.vault,uv)
    function rib(x0,z0,x1,z1,w,c,drop,N){
       let a=pos(x0,z0,drop)
       for(let j=1;j<=N;j++){
          const q=pos(x0+(x1-x0)*j/N,z0+(z1-z0)*j/N,drop)
          R(...a,...q,w,c,full?6:4);a=q
       }
    }
    for(let d of side){
       rib(d,1,0,1,low?.097:.137,m.marble,.035,7)
       if(i===7)rib(d,-1,0,-1,low?.097:.137,m.marble,.035,7)
       if(!low&&full)for(let z of [.937,.969])rib(d,z,0,z,.047,z>.94?m.rim:m.light,.059,7)
       for(let a of side){
          rib(d,a,0,0,low?.071:.116,m.marble,.056,8)
          if(!low&&full){
             rib(d,a,.433*d,0,.061,m.rim,.086,7)
             rib(0,a,.433*d,0,.045,m.rim,.061,6)
             rib(.436*d,0,.005,a*.072,.063,m.light,.033,6)
          }
       }
       if(!low&&full){
          const [x,y]=pos(.43*d,0)
          S(x,y,0,.187,.153,.172,m.light)
          for(let j=0;j<4;j++)leaf(x+.142*sin(j*pi/2),y-.067,.139*cos(j*pi/2),.117,.093,.104,m.oldBronze)
       }
    }
    R(0,spring+rise+.02,-pitch*.5,0,spring+rise+.02,pitch*.5,low?.092:.129,m.rim,6)
    cyl(0,0,spring+rise-.192,.237,low?.126:.234,low?.17:.301,m.marble)
    if(!low)for(let j=0;j<8;j++){
       const t=tau*j/8
       leaf(.209*sin(t),spring+rise-.154,.207*cos(t),.107,.164,.126,m.gilt,.372*cos(t))
    }
 })
}
function lantern(f,s,z){
 const {B,G,R,S,m,cyl,full,P}=f
 G(s*5.216,0,z,0,()=>{
    const base=12.279
    R(0,base+1.921,0,0,21.533,0,.018,m.iron,5)
    cyl(0,0,base+.061,1.731,.357,.357,m.lamp,8)
    for(let [y,r,d,c] of [[-.265,.073,.258,m.oldBronze],[-.188,.189,.359,m.iron],[-.081,.349,.411,m.iron],[.011,.421,.432,m.oldBronze],[.133,.403,.412,m.iron],[1.726,.409,.407,m.iron],[1.825,.433,.428,m.oldBronze],[1.923,.361,.139,m.iron]])cyl(0,0,base+y,.124,r,d,c)
    for(let j=0;j<8;j++){
       const t=pi*j/4,x=.365*sin(t),v=.365*cos(t)
       B(x,base+.944,v,.038,1.711,.04,m.iron,t)
       if(full){
          for(let h of [base+.172,base+1.622])B(x,h,v,.078,.123,.081,m.oldBronze,t)
          R(.127*sin(t),base+2.028,.127*cos(t),0,base+2.508,0,.017,m.iron,4)
       }
    }
    S(0,base-.332,0,.073,.145,.073,m.gilt)
    if(full){
       P(0,base+1.009,.42,2.471,3.873,m.glow)
       P(0,base+.949,-.42,2.471,3.873,m.glow,pi)
    }
 })
}

function pew(f,s,i){
 const {B,G,R,P,m,pewRows,full,cyl,wheel,leaf}=f,z=pewRows[i]
 G(s*3.778,Y,z,0,()=>{
    B(0,.423,-.042,4.064,.088,.506,m.wood)
    B(0,.471,-.267,4.022,.056,.059,m.edge)
    B(0,.663,.193,4.069,.551,.087,m.wood,0,.143)
    B(0,.892,.232,4.116,.132,.117,m.edge,0,.057)
    B(0,.962,.234,4.134,.042,.134,m.wood)
    B(0,.204,.139,4.056,.17,.081,m.walnut)
    for(let t of side){
       const d=t*2.007
       B(d,.465,-.029,.081,.931,.653,m.wood)
       B(d,.955,-.026,.118,.059,.651,m.edge)
       B(d,.117,-.034,.119,.149,.671,m.walnut)
       for(let dz of [-.321,.258])B(d,.506,dz,.123,.829,.066,m.edge)
       if(!full)continue
       G(t*2.056,0,-.026,t*pi*.5,()=>{
          B(0,.524,0,.487,.71,.031,m.walnut)
          B(0,.536,.022,.403,.61,.024,m.wood)
          for(let u of side)B(.188*u,.538,.037,.016,.603,.012,m.edge)
          for(let v of [.236,.835])B(0,v,.038,.387,.019,.015,m.edge)
          wheel(0,.689,.049,.101,.011,m.edge,10)
          for(let j=0;j<4;j++)leaf(.061*sin(j*pi/2),.689+.063*cos(j*pi/2),.031,.046,.021,.034,m.edge,j*pi/2)
          B(0,.322,.046,.117,.043,.013,m.oldBronze)
       })
    }
    for(let j of [-.689,.689])B(j,.221,.014,.077,.411,.359,m.walnut)
    if(!full)return
    // Worn prayer rail, hymnal shelf and small clusters of bound books.
    B(0,.151,.303,3.812,.06,.136,m.walnut)
    B(0,.176,.323,3.788,.045,.099,m.ruby)
    for(let j of [-1.248,0,1.248]){
       B(j,.474,.303,.861,.053,.127,m.walnut)
       B(j,.557,.359,.861,.076,.031,m.edge)
       for(let t of side)B(j+t*.405,.535,.296,.037,.161,.129,m.walnut)
       for(let b=0;b<2;b++){
          let x=j+(b-.5)*.189+.064*cos(i*12.81+j),h=.246+.014*sin(i*2.14+j+b)
          const paint=m.music[(i+b+(j>0?2:s>0?3:1))%5]
          B(x,.491+h*.5,.296,.152,h,.061,paint,.07,.188)
          B(x,.49+h,.32,.131,.017,.046,m.page,.078)
          if(!b)B(x,.667,.348,.048,.014,.008,m.gilt)
       }
    }
    P(0,.016,.024,5.231,1.186,m.ao,0,-pi*.5)
 })
}
function vestibule(f){
 const {m,B,G,P,R,C,S,cyl,mould,full,arcades}=f
 B(0,22.683,-1.047,13.467,.423,48.513,m.vault)
 for(let s of side){
    B(s*8.886,13.067,-1.046,4.634,.418,48.507,m.stone)
    B(s*8.866,6.782,22.645,4.728,11.851,.446,m.stone)
    B(s*8.806,7.581,-23.691,4.743,14.814,.446,m.stone)
    for(let [a,b] of [[20.516,22.959],[-24.91,-22.373]]){
       B(s*aisle,12.493,(a+b)*.5,.743,21.617,b-a,m.stone)
       B(s*aisle,1.527,(a+b)*.5,.781,1.332,b-a,m.marble)
    }
    for(let z of [-22.341,20.47]){
       G(s*8.731,0,z,z>0?pi:0,()=>{
          mould(0,8.421,.015,4.028,4.102,3.946,.165,m.marble,false)
       })
    }
    G(s*8.887,0,22.011,pi,()=>{
       B(0,4.123,0,3.751,6.309,.647,m.marble)
       B(0,2.929,.364,3.051,4.031,.141,m.wood)
       C.decal(0,2.938,.45,2.963,3.788,m.panel)
       for(let x of [-1.492,0,1.494])B(x,2.932,.489,.09,4.119,.119,m.walnut)
       mould(0,.884,.496,3.091,6.867,2.886,.262,m.rim)
       f.pane(0,4.867,.401,2.988,2.801,2.592,m.hollow)
       for(let a of side)B(a*.135,2.578,.622,.038,.584,.071,m.oldBronze)
    })
 }
 // Low aisle-to-narthex arch and paired wall lamps.
 G(-.45,0,22.912,pi,()=>{
    mould(0,.899,.29,4.062,6.22,2.324,.236,m.light)
    mould(0,.899,.192,4.454,6.622,2.412,.142,m.rim)
    for(let s of side){
       B(s*3.212,2.701,.091,2.116,3.421,.218,m.marble)
       B(s*3.212,2.726,.215,1.791,3.081,.063,m.stone)
       B(s*3.21,3.333,.29,.248,.578,.132,m.lamp)
    }
 })
}

function pipework(f,x,y,z,w,h,n,small=false){
 const {m,B,cyl,mould,full,pane}=f,lift=w*.643,spacing=w/n
 B(x,y+.193,z,w+.012,.389,.52,m.walnut)
 pane(x,y,z+.105,w,h,lift,m.dark)
 mould(x,y,z+.29,w,h,lift,w*.056,m.wood,true,w*.116)
 mould(x,y+.066,z+.39,w*.89,h-.147,lift*.936,w*.026,m.edge,false,w*.072)
 for(let j=0;j<n;j++){
    const u=(j+.5)*2/n-1,X=x+u*w*.435
    const r=spacing*(.333+.056*cos(j*2.863)),Y=y+h-lift+arc(u,lift)-w*.113
    const key=y+(small?.36:.811)+.137*h*abs(u)
    const d=z+.204+.053*cos(j*3.27)
    cyl(X,d,key-.043,Y-key,r,r,m.pipe,full?12:7)
    cyl(X,d,y+.266,key-y-.28,r*.231,r*.96,m.pipe,full?9:6)
    B(X,key+.044,d+r*.973,r*1.421,small?.05:.104,.039,m.dark)
    B(X,key+.096,d+r*1.042,r*1.497,.026,.042,m.gilt)
    if(full){
       B(X,key+.153,d+r*.979,r*1.126,.086,.066,m.pipe,0,-.256)
       cyl(X,d,Y-.083,.079,r*1.064,r*1.051,m.gilt)
    }
 }
 for(let a of side){
    const X=x+a*w*.515
    B(X,y+h*.381,z+.297,w*.057,h*.789,w*.118,m.dark)
    for(let v of [y+.246,y+h*.623,y+h*.656])B(X,v,z+.297,w*.11,.128,w*.14,m.wood)
    cyl(X,z+.301,y+h*.766,.372*w,w*.058,.012,m.walnut,6)
    cyl(X,z+.303,y+h*.766+.372*w,.161,w*.014,.022,m.gilt,6)
 }
 B(x,y+.078,z+.318,w*1.071,.154,.422,m.edge)
}
function gallery(f){
 const {m,B,G,P,S,mould,cyl,full,knot}=f
 G(0,0,22.072,pi,()=>{
    B(0,14.431,-.398,13.411,15.94,.505,m.stone)
    B(0,7.144,.244,12.971,.562,2.217,m.walnut)
    B(0,7.412,.321,13.128,.181,2.202,m.edge)
    B(0,6.782,.379,12.734,.121,1.701,m.dark)
    mould(0,8.496,.071,12.493,13.186,7.118,.333,m.marble)
    f.pane(0,8.496,.035,12.395,13.099,7.118,m.hollow)
    B(0,8.626,.239,11.418,2.226,.378,m.dark)
    for(let a of side){
       pipework(f,a*3.674,9.228,.366,2.723,7.436,9)
       pipework(f,a*3.281,16.189,.228,1.729,1.984,7,true)
       for(let j=0;j<2;j++){
          const u=a*(2.226+j*3.042),y=17.049-2.734*j
          B(u,(y+8.48)*.5,.792,.17,y-8.434,.243,m.walnut)
          cyl(u,.786,y,2.656,.224,.021,m.wood)
          S(u,y+2.74,.792,.077,.124,.083,m.gilt)
          for(let i=0;i<6;i++){
             B(u,y+.373*i,.78,.432-.053*i,.089,.459-.049*i,m.edge)
          }
       }
    }
    pipework(f,0,9.358,.674,4.032,10.061,9)
    f.wheel(0,19.861,.77,.384,.052,m.gilt)
    knot(0,19.869,.786,.652,.044,m.edge)
    for(let s of side){
       f.C.bevel(0,20.969,s*2.306,17.191,.861,.213,.243,m.wood)
       f.C.bevel(0,20.687,s*2.278,16.921,.929,.071,.106,m.edge)
    }
    B(0,7.999,1.287,12.691,1.113,.146,m.walnut)
    for(let i=-10;i<=10;i++){
       let u=i*.577
       B(u,7.914,1.392,.057,1.041,.103,m.edge)
       if(full&&i!==10){
          mould(u+.289,7.605,1.42,.526,.911,.377,.054,m.wood,true,.086)
          f.leaf(u+.289,8.187,1.438,.071,.185,.041,m.edge)
       }
    }
    for(let y of [7.511,8.412,8.616])B(0,y,1.425,12.827,.089,.209,m.edge)
    for(let j=-3;j<=3;j++){
       const x=j*1.831
       B(x,8.481,1.362,.121,2.142,.159,m.walnut)
       cyl(x,1.346,9.383,.498,.101,.009,m.wood)
    }
    pipework(f,0,7.441,1.656,2.753,3.819,11,true)
    B(0,7.329,1.74,2.974,.177,.927,m.wood)
    B(0,7.183,1.527,2.653,.132,.911,m.dark)
    for(let j of side){
       B(j*.985,6.936,1.327,.134,.956,.141,m.wood,0,.628)
       f.wheel(j*1.213,8.79,1.987,.126,.033,m.gilt)
    }
 })
}
function choirOrgan(f,s){
 const {m,B,G,R,cyl,full,C,wheel}=f
 G(s*5.584,0,-18.093,-s*pi/2,()=>{
    B(0,7.881,-.986,5.379,13.976,.267,m.stone)
    B(0,2.146,-.754,5.194,2.407,.234,m.walnut)
    C.decal(0,2.081,-.624,5.083,2.173,m.panel)
    for(let y of [1.083,3.019,3.278,3.411]){
       B(0,y,-.612,5.243,.071,.149,m.wood)
    }
    for(let j=0;j<3;j++){
       const y=3.403+j*.24
       B(0,y,-.582+.119*j,5.288,.246,.517+j*.232,m.walnut)
    }
    for(let t of side){
       for(let j=0;j<3;j++){
          const x=t*(2.353+j*.193)
          B(x,8.142,-.196,.119,8.469,.902,m.walnut)
          cyl(x,.187,12.271,.831+j*.351,.126,.023,m.wood)
          B(x,12.211,.149,.189,.086,.278,m.edge)
       }
       B(t*2.433,2.119,-.536,.14,2.422,.118,m.wood)
    }
    B(0,9.712,-.419,5.497,10.447,1.092,m.dark)
    for(let j of [-1,0,1]){
       const u=j*1.663,h=j?6.622:8.441,d=j?.131:.381
       pipework(f,u,5.874,d,1.43,h,j?5:7)
       B(u,5.219,d,1.629,1.288,.628,m.walnut)
       B(u,4.476,d-.149,1.726,.21,.872,m.edge)
       B(u,4.217,d-.311,1.662,.278,.737,m.dark)
       B(u,4.004,-.36,1.619,.411,.826,m.wood)
       R(u,3.146,-.763,u,4.37,d+.114,.147,m.wood,6)
       wheel(u,5.224,d+.387,.211,.032,m.oldBronze)
       if(full)for(let i=-2;i<=2;i++){
          R(u+i*.298,3.292,-.716,u+i*.298,4.469,d+.197,.061,m.wood,5)
          f.leaf(u+i*.298,4.216,d-.037,.063,.138,.061,m.gilt)
       }
       if(full)for(let j=-2;j<=2;j++)B(u+j*.294,5.223,d+.39,.058,1.19,.071,m.edge)
    }
    for(let j=0;j<3;j++)B(0,5.643+j*.085,.17,5.457-j*.043,.069,.814,m.wood)
 })
}

function west(f){
 const {B,G,P,R,S,m,pane,mould,knot,wheel,full}=f
 G(0,0,-24.474,0,()=>{
    B(0,11.516,-.148,13.54,21.451,.263,m.stone)
    pane(0,7.181,.061,10.492,14.239,6.367,m.memorial)
    for(let j=0;j<4;j++)mould(0,7.139,.149+j*.086,10.543+.289*j,14.332+.133*j,6.311,.164,j%2?m.rim:m.marble)
    for(let j=0;j<7;j++){
       const x=(j-3)*1.494,H=13.342-abs(j-3)*1.086
       for(let [a,y,h] of [[7.265,0,4.637],[11.912,.016,4.787],[16.719,.023,max(.01,H-9.671)]]){
          if(h<.77)continue
          mould(x,a,.161+y,1.411,h,min(1.148,h*.726),.083,m.marble)
          if(full){
             mould(x,a,.216+y,1.313,h-.077,min(1.137,h*.695),.039,m.light,false)
             knot(x,a+h-.649,.188,.637,.037,m.rim,3)
          }
       }
       for(let s of side)R(x+.269*s,7.292,.126,x+.269*s,min(16.417,H+6.899),.126,.021,m.dust,4)
       for(let y of [11.829,16.638]){
          B(x,y,.188,1.515,.141,.158,m.rim)
          B(x,y+.084,.217,1.533,.048,.132,m.light)
       }
    }
    for(let j=-3;j<=3;j++){
       const x=j*1.494
       for(let a of side){
          const u=x+a*.706,h=6.367*arc(u/5.242)
          B(u,15.052+h/2,.178,.062,h,.123,m.rim)
       }
    }
    for(let s of side){
       for(let j=0;j<4;j++)B(s*(5.645+j*.213),11.563,.261,.147,20.33,.236,j%2?m.light:m.marble)
       for(let j=0;j<3;j++)knot(s*5.987,10.471+1.317*j,.563,.721,.063,m.marble)
    }
    if(full)for(let s of side)for(let j=0;j<41;j++){
       const a=j*pi/(3*41)
       S(s*5.493*(2*cos(a)-1),15.097+6.497*sin(a)/.866,.427,.071,.073,.072,j%3?m.gilt:m.light)
    }
 })
}
function carved(f,x,y,z,scale,index,wings=false){
 const {B,R,S,m,G,leaf,wheel,cyl,mesh,full}=f
 G(x,y,z,0,()=>{
    const n=full?22:12,p=[],idx=[]
    const path=[[0,.177],[.092,.192],[.319,.167],[.541,.122],[.827,.138],[.947,.18],[.989,.148],[1.041,.066]]
    for(let j=0;j<path.length;j++){
       const [Y,w]=path[j]
       for(let i=0;i<n;i++){
          const t=i*tau/n,c=cos(t),s=sin(t),u=w*(1+.102*sin(7*t+3*Y)+.061*sin(4*t-1.681*Y))
          p.push(scale*(u*s+.041*sin(4*Y+index)),scale*(Y+.033*(1-Y)*cos(t*3)),scale*(u*c*.823+.021*Y))
          if(!j)continue
          const a=n*(j-1)+i,b=n*(j-1)+(i+1)%n
          idx.push(a,b,a+n,b,b+n,a+n)
       }
    }
    mesh(p,idx,m.carving)
    const a=sin(index*1.924),u=.051*scale*a
    S(u,1.126*scale,-.032*scale,.118*scale,.157*scale,.107*scale,m.marble)
    S(u,1.107*scale,.048*scale,.083*scale,.122*scale,.079*scale,m.carving)
    S(u+.013*a*scale,1.103*scale,.118*scale,.021*scale,.031*scale,.026*scale,m.light)
    if(full){
       for(let side of [-1,1]){
          S(u+(.013*a+side*.035)*scale,1.132*scale,.118*scale,.023*scale,.009*scale,.012*scale,m.dust)
          S(u+side*.094*scale,1.174*scale,.026*scale,.039*scale,.076*scale,.058*scale,m.marble)
       }
       wheel(u,1.126*scale,-.123*scale,.167*scale,.016*scale,m.oldBronze,12)
    }
    for(let s of side){
       const arm=.765+s*.089*a
       R(.149*s*scale,.943*scale,.024*scale,.19*s*scale,.664*scale,.063*scale,.058*scale,m.carving,6)
       R(.19*s*scale,.664*scale,.063*scale,s*.067*scale,arm*scale,.194*scale,.05*scale,m.carving,6)
       S(s*.079*scale,arm*scale,.194*scale,.029*scale,.049*scale,.036*scale,m.marble)
       if(wings){
          for(let j=0;j<5;j++)leaf(s*(.242+.052*j)*scale,(1.241-.056*j)*scale,-.132*scale,.122*scale,(.468-.04*j)*scale,.096*scale,j%2?m.light:m.carving,-s*(.339+j*.119))
       }
    }
    if(index%2||wings)B(.042*scale,.811*scale,.208*scale,.186*scale,.236*scale,.061*scale,m.marble,0,.085,a*.221)
    else R(.176*scale,.082*scale,.139*scale,.182*scale,1.196*scale,.16*scale,.021*scale,m.oldBronze,5)
    cyl(0,0,-.077,.084,.226*scale,.211*scale,m.marble)
 })
}
function reredos(f){
 const {B,G,S,P,cyl,wheel,mould,knot,m,full,R,C,leaf}=f
 G(0,0,-24.246,0,()=>{
    B(0,4.146,.332,10.598,5.596,.676,m.carving)
    B(0,7.079,.361,10.716,.683,.753,m.marble)
    for(let [y,h,d,paint] of [[1.512,.222,.189,m.marble],[2.643,.164,.274,m.rim],[2.779,.085,.321,m.light],[3.783,.213,.222,m.marble],[3.944,.089,.257,m.gilt],[6.913,.228,.251,m.carving],[7.207,.068,.24,m.light],[7.421,.134,.385,m.marble],[7.53,.073,.307,m.carving]]){
       B(0,y,.732,10.876,h,d,paint)
    }
    // The central canopy breaks through the broad horizontal cornice.
    C.pediment(0,7.414,.809,3.418,2.101,.637,m.marble,m.carving)
    wheel(0,8.136,.931,.592,.057,m.dust,24)
    wheel(0,8.136,.997,.568,.079,m.light,24)
    knot(0,8.136,1.033,.929,.057,m.marble,6)
    S(0,8.144,1.084,.169,.166,.116,m.gilt)
    for(let s of side){
       for(let j=0;j<7;j++){
          const t=j/7
          leaf(s*1.691*(1-t),7.652+2.098*t,1.079,.081,.137,.091,m.light,s*.512)
       }
       for(let i=0;i<4;i++){
          const x=s*(1.822+i*.974)
          for(let y of [2.067,3.289]){
             B(x,y,.706,.863,.792,.118,m.marble)
             B(x,y,.772,.739,.687,.048,y<2.4?m.dust:m.stone)
             if(y<2.4){
                knot(x,y,.803,.538,.039,m.carving,4)
                for(let n of [-1,0,1]){
                   B(x+n*.16,y,.817,.033,.67,.028,m.marble)
                   B(x,y+n*.174,.817,.708,.033,.028,m.marble)
                }
             }else for(let a of side)leaf(x+.135*a,y,.786,.174,.312,.079,m.carving,-a*.227)
          }
       }
       for(let j=0;j<3;j++){
          const x=s*(2.32+j*1.067)
          B(x,5.044,.704,.951,2.037,.182,m.hollow)
          mould(x,4.004,.951,.976,2.558,.793,.105,m.marble)
          for(let a of side)mould(x+.217*a,4.032,.977,.422,1.949,.432,.048,m.light)
          knot(x,6.297,.938,.386,.038,m.carving,4)
          for(let i=-1;i<=1;i++){
             const u=x+.461*i
             cyl(u,.979,3.979,1.852,.042,.041,m.oldBronze)
             cyl(u,.974,5.713,.128,.064,.115,m.marble)
             cyl(u,.972,4.076,.143,.102,.067,m.light)
          }
          for(let a of side)carved(f,x+a*.219,4.221,1.002,.918,7*j+3*s+a)
       }
       for(let j=0;j<4;j++){
          const u=s*(1.781+j*1.06),h=j===0?8.351:j===3?8.103:7.311
          B(u,5.775,1.093,.119,3.192,.108,m.light)
          for(let a of [6.131,6.214,6.581])B(u,a,1.119,.192,.049,.171,m.marble)
          cyl(u,1.09,6.69,h-6.69,.133,.012,m.carving)
          S(u,h,1.092,.044,.057,.046,m.gilt)
       }
       carved(f,s*4.79,7.687,.811,.864,19,true)
       knot(s*.977,6.776,.826,.581,.038,m.marble,6)
    }
    for(let j=-13;j<=13;j++)if(abs(j)>4)leaf(j*.399,7.097,.921,.122,.117,.091,m.light,j*.714)
    B(0,4.821,.761,2.219,1.997,.142,m.rim)
    mould(0,3.017,1.112,2.643,3.633,1.644,.191,m.marble)
    mould(0,3.106,1.277,2.431,3.301,1.524,.083,m.light)
    for(let s of side)mould(s*.527,4.054,1.073,.965,1.504,.857,.081,m.light,false)
    for(let i=-2;i<=2;i++)carved(f,.376*i,4.101,1.078,i===0?1.212:.785,5+i)
    B(0,3.479,.972,2.163,.691,.337,m.stone)
    B(0,3.89,1.041,2.27,.121,.486,m.gilt)
    B(0,3.065,1.07,2.31,.093,.524,m.light)
    for(let j=-2;j<=2;j++)leaf(j*.344,3.483,1.191,.139,.262,.094,m.carving,.241*j)
    B(0,2.463,1.232,3.06,.171,.916,m.marble)
    B(0,2.573,1.36,3.211,.093,.849,m.light)
    for(let j=-2;j<=2;j++)B(j*.557,1.954,1.421,.183,.927,.199,m.carving)
 })
}

function altar(f){
 const {m,B,P,G,S,R,wheel,cyl,full,C,leaf}=f
 const w=10.831
 B(0,1.064,-20.418,w,.482,7.678,m.dust)
 B(0,1.307,-20.62,w,.044,8.093,m.platform)
 for(let j=0;j<3;j++){
    const y=Y+(j+.719)*.145,z=-15.409-(j+.5)*.389
    B(0,y-.103,z,w,.206,.383,j===2?m.platform:m.dust)
    B(0,y-.016,z+.161,w+.023,.033,.079,m.marble)
    B(0,y-.096,z+.194,w-.046,.016,.012,m.dust)
 }
 for(let x of side)B(x*5.225,1.341,-20.063,.118,.023,7.323,m.rim)
 for(let [r,y,c] of [[1.201,1.333,m.dust],[1.11,1.338,m.light],[.839,1.342,m.rim],[.788,1.345,m.gilt],[.483,1.351,m.marble]])cyl(0,-21.873,y-.015,.015,r,r,c,40)
 for(let j=0;j<12;j++)G(0,0,-21.873,tau*j/12,()=>B(0,1.356,.658,.061,.017,.224,m.rim))
 G(0,top,-19.484,0,()=>{
    B(0,.081,0,3.626,.157,1.866,m.marble)
    B(0,.521,0,2.518,.822,.763,m.hollow)
    for(let x of [-1.11,-.533,.533,1.11]){
       cyl(x,.358,.121,.847,.13,.13,m.light)
       for(let y of [.176,.863])cyl(x,.357,y,.104,.192,.192,m.marble)
    }
    B(0,1.017,0,3.251,.207,1.346,m.marble)
    B(0,1.141,0,3.343,.046,1.414,m.cloth)
    for(let s of side)B(1.654*s,.787,0,.045,.718,1.427,m.cloth)
    B(0,.733,.716,.933,.859,.026,m.ruby)
    B(0,.806,.742,.058,.492,.021,m.gilt)
    B(0,.871,.743,.393,.056,.018,m.gilt)
    if(full)for(let j=-7;j<=7;j++)B(j*.056,.271,.722,.023,.076,.012,m.gilt,0,0,.061*sin(j*3))
    for(let x of [-1.283,1.283]){
       cyl(x,.014,1.134,.063,.127,.109,m.gilt)
       cyl(x,.014,1.172,.297,.047,.031,m.oldBronze)
       cyl(x,.014,1.419,.082,.059,.113,m.gilt)
       cyl(x,.014,1.491,.347,.043,.041,m.cloth)
       S(x,1.888,.014,.023,.044,.023,m.bulb)
    }
    B(-.31,1.208,-.166,.294,.068,.432,m.ruby,0,.004,.065)
    B(-.311,1.226,-.158,.268,.052,.405,m.page)
    P(0,.037,0,5.662,3.801,m.ao,0,-pi/2)
 })
 for(let s of side){
    G(s*4.172,Y,-13.519,0,()=>{
       B(0,.105,0,2.033,.224,3.947,m.wood)
       B(s*.668,.659,0,.732,.864,3.749,m.walnut)
       B(s*.896,1.171,0,.115,1.046,3.804,m.wood)
       for(let j=-2;j<=2;j++){
          const z=j*.682
          B(.362*s,.819,z,.115,.599,.089,m.edge)
          B(.61*s,1.147,z,.612,.083,.088,m.edge)
       }
       for(let t of side){
          const x=t*.71,z=t*1.768
          B(x,.812,z,.076,1.361,.081,m.walnut)
          leaf(x,1.527,z,.067,.114,.064,m.oldBronze)
       }
    })
 }
}
function piano(f){
 const {m,B,G,S,R,mesh,cyl,full}=f
 const outline=[[-.872,.881],[.904,.881],[.906,-.143],[.778,-.291],[.521,-.442],[.386,-.718],[.302,-1.035],[.111,-1.209],[-.243,-1.33],[-.523,-1.289],[-.735,-1.172],[-.87,-.955]]
 G(-3.942,Y+.215,-13.223,-.041,()=>{
    function body(y,h,a){
       const p=[],idx=[],n=outline.length
       for(let q of [0,h])for(let [x,z] of outline)p.push(x,y+q+a*(x+.87),z)
       for(let i=0;i<n;i++){
          const j=(i+1)%n
          idx.push(i,j,i+n,j,j+n,i+n)
          if(i&&j)idx.push(n,n+i,n+j,0,j,i)
       }
       mesh(p,idx,m.black)
    }
    body(.538,.307,0);body(.886,.046,.371)
    for(let [x,v] of [[-.756,.748],[.739,.741],[-.426,-1.076]]){
       cyl(x,v,.017,.581,.056,.081,m.black)
       cyl(x,v,.048,.046,.064,.077,m.oldBronze)
       S(x,.019,v,.053,.049,.051,m.iron)
    }
    R(.419,.812,-.044,.689,1.478,.218,.027,m.wood,6)
    B(0,.626,.971,1.709,.102,.378,m.black)
    B(0,.704,1.037,1.536,.067,.246,m.page)
    for(let i=0;i<51;i++){
       const x=(i-25)*.0294
       B(x,.744,1.042,.002,.017,.213,m.black)
       if((i%7)!==2&&(i%7)!==6)B(x,.768,.989,.016,.057,.127,m.black)
    }
    B(0,.962,.813,.812,.536,.034,m.iron,0,-.281)
    for(let s of side){
       B(.162*s,1.018,.863,.296,.374,.022,m.page,0,-.281)
       if(full)for(let j=-3;j<=3;j++)B(.166*s,1.038+.038*j,.867-.011*j,.245,.006,.015,m.dust)
    }
    B(0,.431,1.531,.779,.113,.431,m.black)
    for(let t of side)for(let s of side)B(t*.311,.199,1.531+s*.131,.042,.424,.054,m.black)
 })
}
function ambo(f){
 const {m,B,G,R,S,cyl,leaf,full}=f
 G(3.711,Y+.224,-13.207,.221,()=>{
    cyl(0,0,.009,.081,.376,.352,m.oldBronze)
    cyl(0,0,.071,.195,.277,.113,m.gilt)
    cyl(0,0,.217,.701,.114,.055,m.oldBronze)
    for(let y of [.271,.313,.764,.839,.926])cyl(0,0,y,.044,.118,.124,m.gilt)
    S(0,1.038,0,.173,.311,.149,m.oldBronze)
    R(0,1.077,0,0,1.378,.149,.085,m.gilt,7)
    S(0,1.387,.131,.11,.09,.125,m.gilt)
    leaf(0,1.364,.269,.073,.061,.103,m.oldBronze)
    for(let s of side)for(let j=0;j<9;j++){
       const x=(.118+.042*j)*s
       leaf(x,1.094-.024*j,.044,.081,.304-.017*j,.076,j%3?m.oldBronze:m.gilt,-s*(.218+.09*j))
    }
    B(0,1.336,-.186,.698,.047,.512,m.wood,0,-.36)
    B(0,1.359,-.169,.627,.051,.451,m.page,0,-.361)
    R(.211,1.347,-.225,.251,1.668,-.11,.013,m.iron)
    R(.251,1.668,-.11,.134,1.753,-.27,.014,m.iron)
    S(.134,1.753,-.27,.036,.038,.041,m.iron)
 })
 if(!full)return
 for(let s of side)G(s*4.539,Y,-15.93,0,()=>{
    cyl(0,0,.189,.612,.276,.411,m.dark)
    for(let j=0;j<39;j++){
       const t=2.399*j,r=.016*j,y=.683+.617*cos(1.869*j)**2
       R(0,.649,0,r*sin(t),y,r*cos(t),.019,m.leaf,4)
       leaf(r*sin(t),y,r*cos(t),.097,.179,.092,j%5?m.leaf:m.cloth,-.872*sin(t))
    }
 })
}


// Bas-relief bodies run into the ground plane along their backs. Vary the
// drapery, lean and reach, with a compact shared glyph for distant figures.
function reliefFigure(f,x,y,z,h,seed,gesture=0,limestone=false){
 const {m,full,B,mesh,wheel,leaf,R,k}=f
 const tone=limestone?m.reveal:m.cast,rub=limestone?m.ochre:m.rubbed
 const dark=limestone?m.recess:m.oxidised
 const lean=.072*sin(seed*1.224),n=full?11:6
 const path=[[0,.149],[.092,.147],[.293,.122],[.54,.098],[.687,.137],[.772,.141],[.811,.081]]
 const p=[],idx=[]
 for(let i=0;i<path.length;i++){
    const [v,w]=path[i]
    for(let j=0;j<=n;j++){
       const a=pi*(j/n-.5),d=1.+.14*sin(13*a+v*2.27+seed)
       const u=(lean*v+d*w*sin(a))*h
       p.push(x+u,y+v*h,z+h*(d*cos(a)*w*.78-.024))
       if(i&&j){
          const b=p.length/3-1,l=b-n-1
          idx.push(l-1,l,b,l-1,b,b-1)
       }
    }
 }
 mesh(p,idx,tone)
 const head=x+(lean*.92+.014*cos(seed))*h
 const oval=(dx,dy,dz,r,w,d,mat)=>k.add(f.reliefHead,mat,f.reliefPose.makeScale(r*h,w*h,d*h).setPosition(head+dx*h,y+dy*h,z+dz*h))
 oval(0,.903,.029,.097,.134,.084,tone)
 oval(.007,.89,.067,.082,.093,.081,rub)
 if(full){
    oval(.015,.88,.135,.021,.027,.034,tone)
    for(let d of side)oval(.008+d*.031,.91,.141,.016,.008,.006,dark)
 }
 if(gesture===3||gesture===4){
    wheel(head,y+h*.933,z+.002,h*.157,h*.022,rub,10)
 }
 for(let s of side){
    const hand=gesture===1?s*.321:gesture===2?s*.381:gesture===3?s*.284:s*.074
    const palm=gesture===2?.841:gesture===3?.67:.537+.1*cos(seed+s)
    const a=x+(lean*.716+.114*s)*h,b=y+.737*h
    const X=x+(lean*.621+.156*s)*h,H=y+(.532+.054*s*cos(seed))*h
    R(a,b,z+h*.056,X,H,z+h*.113,h*.048,tone,5)
    R(X,H,z+h*.113,x+h*hand,y+h*palm,z+h*.151,h*.041,rub,5)
    if(gesture===4){
       const span=full?5:3
       for(let j=0;j<span;j++)leaf(x+s*(.158+j*.037)*h,y+h*(.936-.042*j),z,h*.069,h*(.381-.049*j),h*.043,j%2?tone:rub,-s*(.421+j*.135))
    }
 }
 if(full&&!gesture&&seed%2)B(x,y+.611*h,z+.132*h,.147*h,.211*h,.043*h,dark,.121,-.081,.149)
}
function eastRelief(f,index){
 const {m,B,R,leaf,full}=f,r=f.k.rng(2731+index*577)
 const figure=(a,b,h,p,g)=>reliefFigure(f,a,b,.133+p*.008,h,p+index*7,g)
 // A worn, irregular bronze field sits behind each of the six scenes.
 const p=[],idx=[],n=full?13:7
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=i/n-.5,y=(j/n-.5)*.881
    p.push(x,y,.133+(r()-.5)*.017+.005*sin(x*13+y*9.4))
    if(i&&j){
       const u=p.length/3-1,v=u-n-1
       idx.push(v-1,v,u,v-1,u,u-1)
    }
 }
 f.mesh(p,idx,m.cast)
 B(0,-.424,.154,1.017,.028,.062,m.rubbed)
 // Expulsion from the garden, Jacob's dream, Easter, Annunciation,
 // worship in heaven and judgement. Figures are interpreted at this scale.
 if(index===0){
    for(let j=0;j<2;j++)R(.374,.006,.15,.279+j*.116,.417,.146,.043,m.oxidised,6)
    if(full)for(let i=0;i<8;i++)leaf(.311+.14*sin(i*2.1),.288+.111*cos(i*2.16),.178,.052,.122,.037,m.cast,i*.74)
    figure(-.299,-.164,.513,1,4);figure(.142,-.378,.476,2,1);figure(.331,-.358,.438,4,0)
 }else if(index===1){
    R(-.221,-.224,.155,.229,.443,.159,.027,m.rubbed,5)
    R(-.037,-.224,.156,.413,.443,.163,.024,m.rubbed,5)
    for(let i=0;i<6;i++)B(-.119+i*.078,-.214+i*.118,.164,.191,.026,.028,m.rubbed)
    figure(.137,.051,.247,1,4);figure(-.29,-.337,.305,3,0)
    leaf(-.176,-.344,.171,.338,.084,.083,m.cast,-.08)
 }else if(index===2){
    for(let i=0;i<4;i++)B(-.214,-.271+i*.076,.16,.58-.087*i,.053,.045,m.cast)
    for(let a of [-.354,-.16])B(a,.093,.148,.046,.44,.052,m.oxidised)
    figure(.21,-.358,.639,3,0);figure(-.147,-.171,.464,4,4)
 }else if(index===3){
    for(let a of [-.14,.119,.387])B(a,.081,.141,.022,.43,.037,m.oxidised)
    for(let i=-3;i<=3;i++)B(.161+i*.092,.344,.141,.038,.124,.042,m.cast,0,0,.071*i)
    B(.224,-.229,.168,.383,.082,.077,m.rubbed)
    figure(-.228,-.254,.547,1,4);figure(.218,-.331,.364,3,0)
 }else{
    if(index===4)figure(0,.17,.231,3,3)
    const n=full?7:4
    for(let i=0;i<n;i++){
       const x=(i/(n-1)-.5)*.868
       figure(x,-.311+x*x*(index===4?1.341:2.026),.193+.108*r(),i,i%3?1:0)
    }
    if(index===5)R(.18,.374,.167,.343,.034,.179,.024,m.rubbed,5)
 }
}
function eastDoor(f,s){
 const {B,R,G,m,mould,full,leaf}=f
 G(s*1.782,0,32.031,-s*1.519,()=>{
    const X=s*.863
    B(X,2.856,0,1.704,3.897,.121,m.oxidised)
    B(X,2.867,.067,1.676,3.819,.035,m.cast)
    for(let a of side){
       B(X+a*.809,2.85,.101,.037,3.827,.081,m.rubbed)
       B(X+a*.538,2.851,.116,.033,3.352,.094,m.rubbed)
       for(let j=0;j<3;j++){
          const v=1.76+j*1.097,x=X+a*.67
          B(x,v,.109,.217,1.019,.052,m.oxidised)
          B(x,v-.419,.16,.212,.083,.146,m.cast)
          mould(x,v-.342,.134,.199,.797,.166,.025,m.cast)
          reliefFigure(f,x,v-.346,.156,.614,18+3*s+2*a+j)
          leaf(x,v+.493,.156,.086,.046,.068,m.rubbed)
       }
    }
    for(let j=0;j<3;j++){
       const y=1.769+j*1.094
       B(X,y,.081,1.036,1.026,.077,m.oxidised)
       for(let a of side){
          B(X,y+a*.47,.151,1.024,.039,.038,m.rubbed)
          B(X+a*.501,y,.149,.027,.929,.043,m.rubbed)
       }
       G(X,y,0,0,()=>eastRelief(f,j*2+(s>0?1:0)))
    }
    for(let a of side){
       const y=2.857+1.779*a
       B(X,y,.117,1.549,.241,.074,m.oxidised)
       for(let i=-2;i<=2;i++){
          const x=X+.31*i
          B(x,y,.139,.258,.218,.051,m.cast)
          leaf(x,y,.204,.105,.076,.063,m.rubbed,.217*i)
          if(full)for(let q of side)B(x+q*.126,y,.191,.014,.223,.027,m.rubbed)
       }
    }
    B(X,1.01,-.061,1.716,.198,.047,m.rubbed)
    for(let j=0;j<3;j++){
       const y=1.304+j*1.528
       R(s*.027,y-.126,.073,s*.027,y+.122,.073,.063,m.rubbed,9)
    }
 })
}

function broadway(f,stage){
 const {m,T,G,B,P,R,cyl,leaf,full,mould,pane,mesh}=f
 f.reliefHead=new T.IcosahedronGeometry(1,full?1:0)
 f.reliefPose=new T.Matrix4()
 G(3,0,0,0,()=>{
    stage(function porchVault(){
       const y=4.896,h=2.58,w=1.873
       // The porch is cut back behind the front gable. Keep the reveal
       // extruded all the way to the jamb rather than hanging in air.
       const p=[],idx=[]
       for(let i=0;i<=32;i++){
          const u=i/16-1,v=y+arc(u,h)
          p.push(u*w,v,31.862,u*w,v,33.908)
          if(i){const j=i*2;idx.push(j-2,j,j+1,j-2,j+1,j-1)}
       }
       mesh(p,idx,m.reveal)
       pane(0,y,33.914,w*2,h,h,m.recess,9.257)
       pane(0,y,31.986,w*2,h,h,m.recess,9.221)
       pane(0,4.74,32.017,w*2,2.723,2.567,m.recess)
       B(0,6.197,31.879,4.033,2.969,.161,m.reveal)
       for(let s of side){
          B(s*3.317,4.661,31.752,3.04,7.554,.295,m.reveal)
          B(s*3.127,4.377,32.817,2.463,6.961,2.016,m.reveal)
          B(s*3.118,2.474,31.574,2.164,3.11,.118,m.recess)
          B(s*3.129,2.544,31.494,1.973,2.803,.115,m.reveal)
          G(s*3.129,0,31.403,pi,()=>{
             B(0,2.628,.01,1.54,1.89,.081,m.cast)
             B(0,2.628,.063,1.446,1.787,.032,m.oxidised)
             f.C.sign(0,2.998,.096,1.163,.221,'TRINITY')
             f.C.sign(0,2.782,.096,.91,.139,'CHURCH')
             B(0,2.581,.087,1.199,.018,.016,m.rubbed)
             f.C.sign(0,2.417,.096,1.098,.098,s<0?'BROADWAY':'WALL STREET')
             f.C.sign(0,2.181,.096,.867,.083,s<0?'NEW YORK':'1846')
          })
          for(let j=0;j<5;j++){
             const z=32.125+.391*j
             B(s*1.886,2.901,z,.044,3.967,.196,m.recess)
             B(s*1.878,1.217,z,.055,.44,.288,m.recess)
          }
       }
       for(let z of [32.098,32.422,32.855,33.308,33.679,33.931]){
          mould(0,.901,z,3.746,6.569,2.578,.052,m.ochre)
       }
       for(let j=0;j<6;j++){
          const w=3.876+j*.321,z=33.934+.084*j
          mould(0,.891,z,w,6.691+j*.174,2.681+j*.144,j%2?.109:.194,j%2?m.recess:m.reveal,true,.247)
          if(full)mould(0,.944,z+.147,w-.027,6.646+j*.174,2.681+j*.144,.041,m.ochre)
          if(j%2)for(let s of side){
             const x=s*w*.499
             cyl(x,z+.061,.871,.559,.183,.141,m.reveal)
             cyl(x,z+.061,1.418,.114,.13,.157,m.ochre)
             cyl(x,z+.061,1.522,3.222,.092,.093,m.reveal)
             cyl(x,z+.061,4.704,.193,.101,.168,m.ochre)
             cyl(x,z+.061,4.891,.062,.169,.171,m.recess)
          }
       }
       B(0,4.788,32.073,3.824,.131,.299,m.ochre)
       B(0,4.704,32.106,3.612,.044,.163,m.recess)
       B(0,5.443,32.109,3.344,.078,.184,m.reveal)
       for(let a of side)B(a*1.768,2.771,32.131,.101,3.697,.107,m.rubbed)
    },function portico(){
       // Gable crest and the band of pierced decoration seen from the
       // steps. Its projections clear the outermost ring of the portal.
       for(let s of side){
          for(let i=0;i<8;i++){
             const x=(.202+i*.392)*s,y=9.483-.543*abs(x)
             f.wheel(x,y+.246,34.457,.105,.034,m.reveal,9)
             B(x,y+.091,34.398,.177,.094,.103,m.reveal,0,0,-.487*s)
             B(x+.197*s,y+.211,34.421,.081,.622,.191,m.ochre)
          }
          f.C.bevel(0,10.117,s*3.18,8.404,34.419,.142,.287,m.reveal)
          f.C.bevel(0,9.579,s*3.18,7.832,34.401,.167,.297,m.reveal)
       }
       // Inner door reveals. This stone facing conceals the rough back of
       // the Broadway tower when looking through the outer doors.
       B(0,6.641,24.008,9.327,1.649,.16,m.stone)
       for(let s of side){
          B(s*3.407,3.537,24.074,2.89,5.493,.123,m.stone)
          B(s*3.324,1.506,24.161,2.593,1.212,.119,m.marble)
          B(s*3.324,2.171,24.251,2.642,.136,.194,m.rim)
          B(s*3.328,3.778,24.269,.371,.895,.221,m.lamp)
          for(let q of side){
             B(s*3.328+.174*q,3.771,24.397,.036,.891,.055,m.oldBronze)
             B(s*3.328,3.768+.462*q,24.352,.433,.057,.297,m.oldBronze)
          }
          P(s*3.327,3.759,24.458,2.381,2.95,m.glow)
       }
       pane(0,5.361,24.099,3.916,1.813,1.806,m.rim,7.561)
       mould(0,.876,24.169,3.969,6.332,1.861,.136,m.marble)
       mould(0,.883,24.178,4.326,6.547,1.887,.096,m.light)
    },function tympanum(){
       // Twelve pointed niches below the standing figure and attendants.
       for(let j=0;j<12;j++){
          const x=(j-5.5)*.269
          mould(x,4.844,32.183,.251,.549,.141,.033,m.reveal)
          reliefFigure(f,x,4.831,32.105,.438,j,0,true)
       }
       for(let a of side)for(let j=0;j<3;j++){
          const x=(.407+j*.338)*a,h=.744-.109*j
          reliefFigure(f,x,5.491,32.16,h,27+j+a,4,true)
          leaf(x,5.559,32.197,.213,.091,.126,m.ochre,.262*a)
       }
       reliefFigure(f,0,5.504,32.177,1.486,0,3,true)
    })
    for(let s of side)stage(function portalLeaf(){eastDoor(f,s)})
 })
}

function reflections(f){
 const {k}=f,t=k.frame().elements,X=t[12],L=t[14],s=t[8],c=t[0]
 window.OculusHall?.visitorReflections?.(k,{
    title:'Trinity Church',x:X,z:L,floor:t[13]+Y,aisle:'trinity',gloss:.384,range:36,
    inside(x,z){
       const a=x-X,d=z-L,u=a*c-d*s,v=a*s+d*c
       return abs(u)<10.83&&v> -13.87&&v<31.33
    }
 })
}
function prepareView(group,eye,site){
 const d=group.userData
 if(d.trinityStart==null)return
 d.trinityEnd??=group.children.length
 const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
 const inside=x> -9.01&&x<15.92&&z> -26.74&&z<33.871&&y<25.169
 const entry=z>22.56&&z<96&&abs(x-3)<7.213+(z-22.56)*.483&&y<10.239+(z-22.56)*.143
 const show=inside||entry
 if(show===d.trinityVisible)return
 d.trinityVisible=show
 for(let i=d.trinityStart;i<d.trinityEnd;i++)group.children[i].visible=show
}
function build(k,C,survey){
 const stage=k.phases||((...jobs)=>jobs.forEach(fn=>fn()))
 const m=finishes(k,stage)
 const f=workshop(k,C,m,survey)
 broadway(f,stage)
 stage(function narthex(){
    survey.porch(m)
    k.flush()
    k.parent.userData.trinityStart=k.parent.children.length
 })
 k.group(survey.A,0,0,0,()=>{
    stage(function westEnd(){west(f)},function canopy(){reredos(f)},function sanctuaryStep(){altar(f);piano(f);ambo(f)})
    for(let s of side)stage(function chancelOrgan(){choirOrgan(f,s)})
    for(let s of side){
       for(let i=0;i<survey.arcades.length;i++)stage(function arcade(){
          pier(f,s,i)
          if(i!==survey.arcades.length-1){
             arcadeBay(f,s,i);lantern(f,s,survey.arcades[i]-.4)
          }
       })
       for(let j=0;j<survey.pewRows.length;j+=5)stage(function benches(){
          for(let i=j;i<min(j+5,survey.pewRows.length);i++)pew(f,s,i)
       })
    }
    for(let i=0;i<survey.arcades.length-1;i++)stage(function pointedVault(){
       vault(f,i,0);vault(f,i,-1);vault(f,i,1)
    })
    stage(function organ(){gallery(f)},function entry(){vestibule(f)},function congregation(){reflections(f)})
 })
}
window.TrinityNave={build,prepareView,grade,block}
})()
