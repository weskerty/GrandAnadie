// Lincoln Center · Josie Robertson Plaza and the three facing halls.
// Metres relative to the Revson Fountain. See research/lincoln.md.
;(()=>{
 const pi=Math.PI,tau=2*pi,{abs,sin,cos}=Math
 const bins=['1081022','1081023','1028831','1088215'],cache=new WeakMap()
 const Y=1.57,front=25.6,stair=5.3,drop=Y+.138
 const rectangle=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const walls=[rectangle(-192.8,-25.86,-62.73,25.86),rectangle(-185,25.86,-134,35.7)]
 const column=(x,z,w,d)=>walls.push(rectangle(x-w,z-d,x+w,z+d))
 for(let j=-2.5;j<=2.5;j++)column(-56.51,j*10.1,1.05,.733)
 for(const s of [-1,1]){
   walls.push(rectangle(-62.73,s*24.88,-56.31,s*25.86))
   if(s>0)walls.push(rectangle(-29.58,31.6,29.58,104.7))
   else{
     walls.push(rectangle(-29.58,-104.7,29.58,-45.2))
     for(let d of [-1,1])walls.push(rectangle(d*14.34,-45.2,d*29.58,-31.6))
   }
   const pitch=s<0?6.418:7.22,count=s<0?4.5:4
   for(let j=-count;j<=count;j++)column(j*pitch,s*26.35,.768,.78)
 }
 walls.push(Array.from({length:32},(_,i)=>[6.58*sin(tau*i/32),6.58*cos(tau*i/32)]))
 const chairs=[[-4.68,-35.48],[4.68,-35.48]]
 const ottomans=[[-3,-41.4],[3,-41.4]]
 const piers=[[-4.62,-38.7],[4.62,-38.7]]
 // Public lobby and side routes at plaza level. Approach ramps descend
 // only beyond the east and west faces of the halls.
 for(const [x,z] of [...chairs,...ottomans,...piers])column(x,z,chairs.some(p=>p[0]===x)?1.65:.816,chairs.some(p=>p[0]===x)?1.46:.816)
 walls.push(rectangle(-14.5,-45.2,14.5,-44.68))
 for(const s of [-1,1]){
   walls.push(rectangle(s*14.5,-45.2,s*14.18,-31.5))
   walls.push(rectangle(s*14.3,-31.85,s*1.64,-31.44))
   column(8.444*s,-33.663,.414,.4)
   column(10.92*s,-42.369,2.151,.591)
   walls.push(rectangle(s*1.79,-31.54,s*1.61,-30.24))
 }
 const caseLine=[6.89,11.443,21.328]
 for(let side of [-1,1])for(let sign of [-1,1])for(let i=0;i<3;i++){
   const x=sign<0?-31.8:30.45,z=side*caseLine[i]
   column(x,z,.431,.81)
 }
 // Hearst Plaza. The existing street survey locates the grove south
 // of the pool and the pavilion at West 65th. The pool is level across
 // the gently pitched terrace. Its upper and lower edges meet the slope.
 const pavilion=[-91.65,-106.28,-46.98,-83.22]
 const pool=[-90.64,-73.39,-47.31,-55.72]
 const grove=[[-88.78,-39.56],[-88.03,-44.01],[-84.64,-39.78],[-82.95,-50.92],
  [-80.76,-39.5],[-80.41,-43.17],[-78.87,-51.33],[-76.35,-42.94],[-76.11,-38.73],
  [-75.97,-49.92],[-72.03,-51.19],[-71.44,-44.04],[-71.1,-39.83],[-69.02,-51.41],
  [-68.72,-44.27],[-66.36,-38.81],[-63.83,-44.23],[-63.82,-49.99],[-60.04,-50.29],
  [-58.84,-43.54],[-55.07,-43.01],[-54.31,-51.77],[-50.32,-49.86],[-49.69,-43.69]]
 const northBenches=[[-87.27,-51.33,pi],[-64.1,-39.54,0],[-53.371,-39.97,0],[-85.45,-44.64,0],
   [-55.655,-76.318,0],[-64.711,-76.318,0],[-78.831,-76.318,0],[-87.661,-76.318,0]]
 const northStairs=[[-102.22,-91.65,24],[-46.98,-29.51,21]]
 const plazaWalks=[
   [[-39.472,-25.381],[-39.637,-36.604],[-39.861,-49.126],[-40.591,-59.202],
      [-40.363,-69.651],[-38.274,-81.398],[-35.771,-90.836]],
   [[-44.488,-80.149],[-58.712,-79.592],[-70.537,-79.614],[-80.318,-78.53],
      [-90.127,-78.413],[-93.872,-75.535],[-94.197,-57.504],[-94.217,-46.738],[-96.218,-39.379]]
 ]
 const wayfinders=[[-46.63,-53.324,2.237],[-50.176,-76.538,1.547]]
 for(const [x,z,a] of wayfinders)
   walls.push(rectangle(-.69,-.267,.69,.267).map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]))
 const landing=-93.08
 function deck(z){return -.00865*Math.max(0,-z-35)}
 function lawn(x,z){
   const [X,Z,u,v]=pavilion
   // Flatten just the last two metres to meet the accessible east corner.
   const a=Math.max(0,(u-x-2.73)/(u-X-2.73)),b=(v-z)/(v-Z)
   return deck(v)+6.024*a*(1-b)+6.612*b*(1-a)+1.785*a*b
 }
 function northSurvey(k,b){
    const c=cos(b.ry),s=sin(b.ry),h=(x,z)=>k.height?.(b.x+x*c+z*s,b.z-x*s+z*c)??0
    const base=h(0,0)+Y
    const land=northStairs.map(([x,X])=>[h(x,pavilion[1])-base-.141,h(X,pavilion[1])-base-.141])
    function stairHeight(x,z,i){
       const [x0,x1]=northStairs[i],[a,B]=land[i]
       const g=a+(B-a)*(x-x0)/(x1-x0)
       return g+(deck(landing)-g)*(z-pavilion[1])/(landing-pavilion[1])
    }
    function northWalk(x,z){
       if(x> -29.51||x< -134.91||z< -106.28||z> -25.86)return null
       if(z> -35&&x>=-62.7||x< -102.22&&z< -44.76)return null
       if(z>pavilion[3])return deck(z)
       if(x>=pavilion[0]&&x<=pavilion[2])return lawn(x,z)
       if(z>=landing)return deck(z)
       return stairHeight(x,z,x<pavilion[0]?0:1)
    }
    function groundDelta(X,Z){
       const x=(X-b.x)*c-(Z-b.z)*s,z=(X-b.x)*s+(Z-b.z)*c
       if(x> -47||x< -91||z< -54||z> -36)return
       return base+deck(z)-(k.height?.(X,Z)??base)
    }
    return {northWalk,stairHeight,groundDelta}
 }
 // A perimeter around the glazing follows the roof edge. Its south-east
 // corner opens directly to the low end of the lawn from the promenade.
 walls.push(rectangle(...pool),rectangle(-91.74,-106.42,-91.517,-83.1),
   rectangle(-91.6,-106.4,-46.94,-106.152),rectangle(-47.09,-106.362,-46.856,-83.166),
   rectangle(-91.52,-83.318,-49.87,-83.093))
 for(const [x,z] of northBenches)column(x,z,1.365,.345)
 walls.push(rectangle(-102.284,-105.282,-101.082,-44.708))
 const housePiers=[-29.677,-14.976,0,14.976]
 for(const t of housePiers)column(-97.812,-74.981-t,.536,.465)
 for(const [x,X] of northStairs)walls.push(rectangle((x+X)*.5-.084,-106.117,(x+X)*.5+.084,-93.242))
 let northFrame
 function walk(x,z,eye){
   if(z< -25.85&&x<=-29.51&&northFrame){
     const level=northFrame.northWalk(x,z)
     if(level!=null)return Y+level
   }
   if(window.LincolnOpera&&x< -62.11){
    const grade=window.LincolnOpera.walk(x,z,eye)
    if(grade!=null)return grade
   }
   const d=abs(z)
   if(z< -31.1&&z> -45.2&&abs(x)<14.6)return Y
   if(x< -68||x>56.31||d>40.3)return null
   if(x< -62.7 && d<25.86)return null
   if(x>47.3&&d<=35)return -.138
   if(x>47.3)return null
   const t=Math.max(0,x-42,d-35,-62.7-x)
   return Y-drop*t/stair
 }
 const colors=[0x666366,0x817f7c,0x343033,0xccbeaf,0x893520,0xb9492a,0x335b73,0xf39842,0x143045]
 const phases=(k,...jobs)=>k.phases?k.phases(...jobs):jobs.forEach(fn=>fn())
 // Seven vertical commissions rotate on the north wall. These are
 // original studies of rhythm, instruments and notes, not a season copy.
 function northArt(c){
    const bg=['#c2382d','#eee1ba','#b9d5cb','#20172b','#0d4656','#ffb048','#4977b5']
    for(let j=0;j<7;j++){
      c.save();c.translate(j*128+2,0)
      c.beginPath();c.rect(0,0,124,512);c.clip()
      for(let i=0;i<5;i++){
        c.save();c.translate(62,51.2+i*102.4)
        const f=(j*3+i*2)%7
        c.fillStyle=bg[f];c.fillRect(-62,-52,124,104)
        c.fillStyle=bg[(f+3)%7]
        for(let s of [-1,1]){
          c.fillRect(s*49-9,-52,18,104)
          c.fillStyle=bg[(f+5)%7]
          for(let t=-4;t<=4;t++)c.fillRect(s*49-9,t*11,18,4)
        }
        c.fillStyle=f%3===0?'#ffebbd':'#112128'
        switch((i+j*2)%6){
         case 1:
           c.rotate(-.231)
           c.fillRect(-17,-17,34,57)
           c.fillRect(-2,-50,6,38)
           c.beginPath();c.ellipse(3,27,32,19,0,0,tau);c.fill();break
         case 2:
           c.fillRect(-23,-42,51,7)
           for(let x of [-23,23]){
             c.fillRect(x,-41,5,64);c.beginPath();c.ellipse(x-8,24,14,8,-.44,0,tau);c.fill()
           }break
         case 3:
           for(let t=0;t<5;t++)c.fillRect(-34+14*t,-34,12,69)
           c.fillStyle=bg[f]
           for(let t of [1,2,4])c.fillRect(-38+14*t,-34,9,38)
           break
         case 4:
           c.font='900 79px Arial';c.textAlign='center';c.fillText('MUSICNY'[j],0,29,73);break
         case 5:
           for(let t=-6;t<=6;t++){
             const s=31+12*cos((j+2.72)*t)
             c.fillRect(t*6-2,-s,4,2*s)
           }break
         default:
           c.beginPath();c.arc(0,0,38,0,tau);c.fill();c.fillStyle=bg[(f+1)%7]
           c.beginPath();c.arc(0,0,13,0,tau);c.fill()
        }
        c.restore()
      }
      c.restore()
    }
 }
 function recital(c){
    // A glowing abstraction of the stage for the Hauser display.
    const bg=c.createLinearGradient(0,0,900,248)
    ;['#211336','#883b2b','#934352','#321534','#160f28'].forEach((t,i)=>bg.addColorStop(i/4,t))
    c.fillStyle=bg;c.fillRect(0,0,1024,256)
    for(let j=0;j<=72;j++){
      let y=91+42*Math.sin(.154*j),x=j*14.18
      c.fillStyle=j%2?'#ffdb8c':'#fb9c86';c.fillRect(x,y-76,2,136)
    }
    for(let j=0;j<=24;j++){
      c.strokeStyle=j%3?'#ffeab771':'#fffdfebe';c.beginPath()
      for(let i=0;i<=192;i++){
        let x=i*5.4
        c.lineTo(x,108+19*sin(.017*x)+31*cos(.028*x+j*.121)+j*2.38)
      }
      c.stroke()
    }
    c.textAlign='center';c.fillStyle='#fff7e9'
    c.font='bold 26px Georgia';c.fillText('N E W   Y O R K    P H I L H A R M O N I C',512,206)
    c.font='bold 13px Arial';c.fillText('L I N C O L N   C E N T E R',512,232)
 }
 // Share one set of painted surfaces. All painters are independent so
 // they can yield between batches while the district streams in.
 function prepare(k,lod,done){
   if(cache.has(k.shared||k)||lod>=2)return done()
   const R=k.rng(1081022)
   let t,p,atlas,playbill,publicArt,display,canvases
   const block=(w,h,p)=>k.tex(w,h,c=>{
     c.fillStyle=p[0];c.fillRect(0,0,w,h)
     for(let j=0;j<4;j++)for(let i=0;i<3;i++){
       const x=i*w/3,y=j*h/4
       c.fillStyle=p[1+(R()*(p.length-1)|0)];c.fillRect(x+.59,y+.55,w/3-1.21,h/4-1.13)
       c.fillStyle='#fff6eb50';c.fillRect(x+1,y+.69,w/3-2,1)
       c.fillStyle='#372f251f';c.fillRect(x+1,y+h/4-1.2,w/3-2,.71)
     }
     for(let j=0;j<2100;j++){
       c.fillStyle=R()<.55?'#563d2722':'#fffdf642'
       const x=w*R(),y=h*R()
       c.fillRect(x,y,R()**3*14+.29,R()*1.8)
       if(j%3===0)c.fillRect(x+R()*10,y+R()*4,2.2,.9)
     }
     for(let j=0;j<240;j++){
       c.fillStyle=R()<.5?'#432b1b13':'#ffffed1c'
       c.fillRect(w*R(),h*R(),w*R()*.45,R()*2.32)
     }
   })
   phases(k,function travertine(){t=block(512,512,['#998c7d','#ddd4c4','#ece1cf','#ded3c4','#e9decd','#e5daca'])},
    function plazaSlabs(){p=block(512,512,['#655d54','#c8bcab','#bfad9d','#cdbda3','#d5c6af','#baa896'])},
    function labels(){
   atlas=k.tex(1024,1024,c=>{
     const lines=['THE METROPOLITAN OPERA','DAVID GEFFEN HALL','DAVID H. KOCH THEATER','NEW YORK PHILHARMONIC','NEW YORK CITY BALLET','SUBSCRIBERS','TICKET HOLDERS','BOX OFFICE','ORCHESTRA','LINCOLN CENTER','The Metropolitan Opera','Welcome Center','David Geffen Hall','HOME OF THE NEW YORK PHILHARMONIC','Sidewalk Studio','The LeFrak Lobby']
     c.fillStyle='#fff9ea';c.textAlign='center';c.textBaseline='middle'
     lines.forEach((t,j)=>{
       c.font=(j===0||j===10?'51px Georgia':'500 46px Arial')
       c.save();c.translate(512,j*64+32);c.scale(998/c.measureText(t).width,1);c.fillText(t,0,0);c.restore()
     })
   })
    },function posters(){
   playbill=k.tex(1024,1024,c=>{
     const lines=['Tosca','Carmen','Aida','Don Giovanni','Mahler','Bach','Balanchine','Serenade']
     for(let j=0;j<8;j++){
       c.save();c.translate(j%4*256,(j>>2)*512)
       c.beginPath();c.rect(0,0,256,512);c.clip()
       c.fillStyle=['#9d3726','#c41228','#365167','#e25837','#227480','#283158','#edcb99','#374665'][j];c.fillRect(0,0,256,512)
       for(let i=0;i<42;i++){
         c.fillStyle='#'+colors[(R()*colors.length)|0].toString(16)+'79'
         c.beginPath();c.ellipse(256*R(),60+345*R(),13+120*R(),12+26*R(),j*.74+R()*1.8,0,tau);c.fill()
       }
       c.fillStyle='#17161d';c.fillRect(0,394,256,118)
       c.textAlign='center';c.fillStyle='#ffffeb';c.font='bold 34px Georgia';c.fillText(lines[j],128,444,232)
       c.font='12px Arial';c.fillText(j<4?'METROPOLITAN OPERA':j<6?'NEW YORK PHILHARMONIC':'NEW YORK CITY BALLET',128,481)
       c.restore()
     }
   })
   },function commission(){publicArt=k.tex(896,512,northArt)},
   function performance(){display=k.tex(1024,256,recital)},
   function paintings(){window.LincolnOpera?.concertPosters(k,m=>{canvases=m})},
   function finish(){
     for(let m of [t,p]){m.wrapS=m.wrapT=k.T.RepeatWrapping;m.repeat.set(m===t?.165:.333,m===t?.21:.43)}
     materials(k,{t,p,atlas,playbill,publicArt,display,canvases})
   },done)
 }
 function materials(k,textures){
   const key=k.shared||k
   if(cache.has(key))return cache.get(key)
   const {T}=k
   if(!textures)return k.shared.lincolnFar??={stone:0xdcd3c5,face:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),pave:0xbfb3a6}
   const {t,p,atlas,playbill,publicArt,display}=textures
   const std=o=>new T.MeshStandardMaterial({side:T.DoubleSide,...o})
   const stone=std({map:t,roughness:.72,bumpMap:t,bumpScale:.042})
   const pave=std({map:p,roughness:.57,bumpMap:p,bumpScale:.055})
   const screen=std({map:playbill,emissiveMap:playbill,emissive:0xffe4c4,emissiveIntensity:.32})
   const brass=std({color:0xb78240,roughness:.27,metalness:.38,emissive:0x452300,vertexColors:true})
   const label=std({map:atlas,alphaTest:.3,emissive:0xffe5b4,emissiveMap:atlas,emissiveIntensity:.9})
   const ink=std({map:atlas,color:0x352821,alphaTest:.35,roughness:.61})
   ink.userData.noShadow=true
   const light=std({color:0xffffed,emissive:0xffdc9b,emissiveIntensity:2.15})
   const face=std({vertexColors:true,roughness:.64})
   // Analytic opposite halls, paving and skyline fill the gaps and
   // the low-quality tier. Nearby glass shares the street view cache.
   const glass=std({color:0x6c7980,transparent:true,opacity:.253,depthWrite:false,metalness:.15,roughness:.121})
   const bronzeGlass=std({color:0x61574d,metalness:.27,roughness:.22})
   for(const surface of [glass,bronzeGlass]){
     surface.forceSinglePass=true
     surface.customProgramCacheKey=()=>k.viewGlass?'Lincoln · local reflections':'Lincoln · plaza reflections'
     surface.onBeforeCompile=s=>{
       k.viewGlass?.bind(s)
        k.night?.emission(s)
       s.uniforms.cueLC=k.time||{value:0}
       s.vertexShader='varying vec3 lch;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         vec3 plaza=(modelMatrix*vec4(position,1.)).xyz-vec3(-1693.899,26.69,-5464.537);
         lch=vec3(plaza.x*.998032-plaza.z*.062705,plaza.y,plaza.x*.062705+plaza.z*.998032);
       `)
       s.fragmentShader='varying vec3 lch;uniform float cueLC;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 v=normalize(vViewPosition);
         vec3 r=inverseTransformDirection(reflect(-v,normal),viewMatrix);
         vec3 D=vec3(.998032*r.x-.062705*r.z,r.y,.062705*r.x+.998032*r.z);
         float rim=pow(1.-clamp(abs(dot(normal,v)),0.,1.),2.);
         float fy=(sign(D.z)*25.6-lch.z)/max(.001,abs(D.z))*sign(D.z);
         float fx=(-55.9-lch.x)/max(.001,abs(D.x))*sign(D.x);
         if(fy<.1)fy=999.;
         // At the Met the window plane is 7 m behind its own arches.
         // Eastbound rays pass through those bays into the open plaza.
         if(fx<.1||D.x>=.0)fx=999.;
         float d=min(fx,fy);
         vec3 H=lch+d*D;
         bool west=fx<fy;
         float u=west?H.z:H.x;
         float spacing=west?10.1:H.z>.0?7.22:6.418;
         float j=abs(fract(u/spacing+(west||H.z<.0?.5:.0))-.5);
         float cover=step(abs(u),west?25.8:29.6)*step(H.y,west?30.:22.8)*step(d,174.);
         float y=H.y;
         vec2 distorts=fract(vec2(lch.z+lch.x,lch.y)/vec2(2.389,4.122))-.5;
         // Fold the distant return around the hall. Offset adjacent
         // building bays and filter the bars before they shimmer in motion.
         vec2 ray=vec2(atan(D.z,D.x+.000001),D.y)+.006*distorts*(1.-4.*distorts.yx*distorts.yx);
         float card=floor((ray.x+.17)*2.47),tone=fract(card*.3849+.383);
         vec2 lattice=ray*vec2(23.+8.4*tone,15.+7.4*tone)+tone;
         vec2 line=abs(fract(lattice)-.5);
         float fin=max(line.x,line.y+.031);
         float aa=clamp(fwidth(fin),.051,.187);
         float windows=1.-smoothstep(.424-aa,.424+aa,fin);
         vec3 sky=mix(vec3(.745,.842,1.004),vec3(.204,.383,.634),max(0.,D.y));
         vec3 trim=mix(vec3(.143,.129,.121),vec3(.237,.223,.196),tone);
         vec3 pane=mix(vec3(.038,.056,.073),vec3(.097,.119,.131),tone);
         vec3 skyline=mix(trim,pane,windows);
         float horizon=.26+.237*tone;
         vec3 city=mix(skyline,sky,smoothstep(horizon-.018,horizon+.019,D.y));
         float opening=step(j,.422)*(1.-step(.965,fract(y*.251)));
         vec3 hall=mix(vec3(.521,.453,.367),vec3(.041,.054,.062),opening);
         // The deep arched returns and a high-contrast bronze transom.
         if(west&&cover>.0){
            float arch=24.815+sqrt(max(.0,19.758-102.01*j*j));
            hall=mix(hall,vec3(.47,.402,.348),smoothstep(arch-.07,arch+.07,y));
         }
         hall*=1.-.426*(1.-smoothstep(.1,.31,abs(y-4.69)));
         vec3 env=mix(city,hall,cover);
         vec2 ground=lch.xz+D.xz*lch.y/max(.001,-D.y);
         float radius=length(ground);
         float band=min(abs(radius-10.85),min(abs(radius-16.14),abs(radius-22.68)));
         float turn=atan(ground.x,ground.y)*1.90985932;
         float rayline=abs(fract(turn+.5)-.5)*radius*.523599;
         float ivory=1.-smoothstep(.68,1.06,min(band,rayline));
         vec3 slab=vec3(.261,.23,.185)*mix(.185,1.,max(ivory,smoothstep(25.5,25.63,max(abs(ground.x),abs(ground.y)))));
         float outside=smoothstep(31.,48.,max(abs(ground.x+4.8)*.86,abs(ground.y)));
         float fall=max(.012,-D.y);
         slab=mix(slab,vec3(.109,.121,.136)*(.74+.26*smoothstep(.0,.61,fall)),outside);
         float walkHit=smoothstep(.0,.039,-D.y)*(1.-cover*step(.009,y));
         env=mix(env,slab,walkHit);
         #ifdef CITY_INTERIOR
           float recital=cover*opening*(1.-walkHit);
           env=nxOutside(env)+nxCycle.x*(recital*vec3(.173,.092,.044)+
                cover*(1.-opening)*vec3(.148,.113,.081));
         #endif
         #ifdef CITY_VIEW_GLASS
         if(viewStrength>.0&&length(vViewPosition)<95.&&abs(D.y)<.87){
            vec3 n=inverseTransformDirection(normal,viewMatrix);
            vec3 world=cameraPosition-inverseTransformDirection(v,viewMatrix)*length(vViewPosition);
            float projected=max(.111,dot(r,n));
            float travel=min(d,D.y<-.012?lch.y/-D.y:71.);
            env=viewReflect(world,n,r/projected,clamp(travel*projected,1.4,71.),env);
         }
         #endif
         // Movable white crest in the glazing. The water needs the
         // low-frequency cue, the individual jets only a direct view.
         float closest=max(.0,-dot(lch.xz,D.xz)/max(.01,dot(D.xz,D.xz)));
         float radial=length(lch.xz+D.xz*closest);
         if(radial<4.73&&closest<d&&closest>.1){
            float high=smoothstep(-.029,.28,cos(.616*(cueLC-1.3)-.77));
            float plume=1.65+7.62*high*(1.-smoothstep(1.5,2.26,radial));
            float at=lch.y+closest*D.y;
            float mask=(1.-smoothstep(3.3,4.73,radial))*smoothstep(.12,.62,at)*(1.-smoothstep(plume-.6,plume+.63,at));
            float streak=.676+.209*sin(radial*16.51+cueLC*6.4)+.117*cos(at*15.-cueLC*16.);
            env=mix(env,vec3(.772,.803,.852),.523*mask*streak);
         }
         vec3 eyePlaza=cameraPosition-vec3(-1693.899,26.69,-5464.537);
         vec2 lens=vec2(eyePlaza.x*.998032-eyePlaza.z*.062705,eyePlaza.z*.998032+eyePlaza.x*.062705);
         float interior=step(lens.x,-62.76)*step(-192.8,lens.x)*step(abs(lens.y),25.84)+step(31.43,abs(lens.y))*(1.-step(103.,abs(lens.y)))*step(abs(lens.x),29.);
         float outer=1.-clamp(interior,.0,1.);
         outgoingLight=outgoingLight*.076+env*vec3(.874,.927,.986)*(.328+.42*rim);
         diffuseColor.a=clamp(diffuseColor.a+outer*.347+.272*rim,.0,.978);
         #include <opaque_fragment>`)
     }
   }
   // The three adjoining stone finishes share the street's scanned
   // limestone. World-space coordinates keep the wear continuous around
   // a pier. The original small maps still supply joints and bump.
   const granite=std({color:0x3c434e,map:p,bumpMap:p,bumpScale:.012,roughness:.46})
   const scans=k.shared?.wallScans?.uniforms
   for(const [i,m] of [stone,pave,granite].entries()){
     m.name=['Lincoln · travertine','Lincoln · ivory granite','Lincoln · black aggregate'][i]
     m.customProgramCacheKey=()=>(!k.eco&&scans?.cwReady?'Lincoln cladding detail':'Lincoln cladding')+(i?' floor '+i:' stone')
     m.onBeforeCompile=s=>{
        s.uniforms.linFinish={value:i}
        if(!k.eco&&scans?.cwReady){
           const {cwAshlar,cwReady}=scans
           Object.assign(s.uniforms,{cwAshlar,cwReady})
           s.fragmentShader='#define LIN_VEIN\nuniform sampler2D cwAshlar;uniform vec3 cwReady;\n'+s.fragmentShader
        }
        s.vertexShader='varying vec3 terrace;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec3 aL=(modelMatrix*vec4(position,1.)).xyz-vec3(-1693.899,26.69,-5464.537);
          terrace=vec3(aL.x*.998032-aL.z*.062705,aL.y,aL.z*.998032+aL.x*.062705);
        `)
        s.fragmentShader='varying vec3 terrace;uniform float linFinish;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 qL=terrace;
          float contactL=1.;
          float polishL=.0;
          vec2 atL=linFinish<.5?vec2(qL.x+qL.z,qL.y):qL.xz;
          vec2 uvL=atL*vec2(.337,.297);
          vec2 dxL=dFdx(uvL),dyL=dFdy(uvL);
          float pxL=max(length(dxL),length(dyL));
          #ifdef LIN_VEIN
          if(pxL<.127&&cwReady.z>.0){
             vec3 scanL=textureGrad(cwAshlar,uvL,dxL,dyL).rgb;
             float grainL=dot(scanL,vec3(.27,.62,.11))-.5;
             float rateL=linFinish<.5?1.53:1.16;
             diffuseColor.rgb*=mix(1.,.938+grainL*rateL,cwReady.z*(1.-smoothstep(.024,.127,pxL)));
          }
          #endif
          if(linFinish<.5){
             // Darkening below the balcony and under the deep arch soffits.
             float soffitL=abs(qL.z)>24.?4.4:4.72;
             contactL*=.59+.41*smoothstep(.0,.671,abs(qL.y));
             contactL*=.69+.31*smoothstep(.0,1.231,abs(qL.y-soffitL));
             float arcL=abs(qL.z)>24.?abs(qL.z)-25.5:-55.9-qL.x;
             contactL*=1.-.312*smoothstep(.2,6.8,arcL)*(1.-smoothstep(9.,13.,arcL));
             diffuseColor.rgb*=vec3(.951,.956,.924);
          }else{
             float rL=length(qL.xz);
             float maskL=max(abs(qL.x),abs(qL.z));
             float apronL=smoothstep(25.56,25.64,maskL);
             vec3 sunL=vec3(.866,.821,.756);
             // Ground joints are in metres, so their spacing stays fixed
             // across the fan, twelve rays, arcs and outer paving field.
             vec2 tileL=qL.xz/vec2(1.32,.88);
             float stepXL=1.32,stepZL=.88;
             float widthL=clamp(pxL*1.522,.002,.181);
             float cutL=10.;
             if(linFinish>1.5){
                float haloL=1.-smoothstep(6.52,7.33,rL);
                contactL*=1.-haloL*.421;
                sunL=vec3(.914,.881,.884);
                stepXL=1.296;stepZL=.648;
                tileL=vec2(qL.x+qL.z,qL.z-qL.x)*.7071068/vec2(stepXL,stepZL);
                tileL.x+=.5*mod(floor(tileL.y),2.);
                polishL=.095;
             }else{
                sunL=mix(sunL,vec3(.91,.743,.61),apronL);
                if(maskL<25.68&&rL>6.42){
                   float thetaL=atan(qL.x,qL.z);
                   float countL=rL<13.6?48.:rL<19.7?72.:96.;
                   float ringL=min(abs(rL-10.85),min(abs(rL-16.14),abs(rL-22.68)));
                   float aroundL=abs(fract(thetaL*(countL/6.2831853)+.5)-.5)*rL*6.2831853/countL;
                   float spokeL=abs(fract(thetaL*1.90985932+.5)-.5)*rL*.52359877;
                   float alongL=abs(fract((rL-10.85)*.739)*1.354-.677);
                   float distL=min(max(ringL-.192,aroundL-.239),max(spokeL-.183,alongL-.207));
                   float aaL=clamp(pxL*1.6,.003,.156);
                   sunL*=.382+.618*smoothstep(-aaL,aaL,distL);
                   cutL=min(abs(distL),abs(ringL-.839));
                   if(rL<8.105||ringL<.847){
                      stepXL=6.2831853*rL/countL;
                      stepZL=rL<8.105?.739:.842;
                      tileL=vec2(thetaL*countL/6.2831853+.5,rL<8.105?(rL-6.631)/stepZL:ringL/stepZL);
                   }else{
                      stepXL=.641;stepZL=1.354;
                      tileL=vec2(spokeL/stepXL,(rL-10.85)/stepZL);
                   }
                   if(rL<9.67){
                      // Dampness breaks into islands across the stone,
                      // densest next to the stainless catch channel.
                      float dampL=sin(thetaL*17.+rL*2.6)*.127+sin(thetaL*61.-rL*7.4)*.058;
                      dampL+=.058*sin(thetaL*93.+rL*11.)+.216*sin(thetaL*3.+rL*1.1);
                      float splashL=1.-smoothstep(6.61,8.108,rL+dampL);
                      sunL*=mix(vec3(1.),vec3(.473,.568,.622),splashL);
                      polishL=max(polishL,.862*splashL);
                      cutL=min(cutL,min(abs(rL-6.689),abs(rL-8.101)));
                   }
                }
                if(abs(qL.z)>5.39&&abs(qL.z)<25.12){
                   // Contacts beneath the double-sided poster cases and
                   // the existing long benches. The middle stays open.
                   vec2 wz=vec2(qL.x,abs(qL.z));
                   float gx=min(abs(wz.x+31.8),abs(wz.x-30.45));
                   float gz=min(abs(wz.y-6.89),min(abs(wz.y-11.443),abs(wz.y-21.328)));
                   float base=length(max(vec2(gx,gz)-vec2(.402,.761),.0));
                   float bx=min(abs(wz.x+50.55),min(abs(wz.x+36.8),abs(wz.x-34.7)));
                   float bz=abs(wz.y-23.65);
                   float bench=length(max(vec2(bx,bz)-vec2(2.318,.259),.0));
                   float foot=length(max(vec2(abs(bx-1.9),bz)-vec2(.084,.21),.0));
                   contactL*=.644+.356*smoothstep(.0,.631,min(base,bench));
                   contactL*=.564+.436*smoothstep(.0,.133,min(base,foot));
                }
                float depthL=max(abs(qL.z)-25.6,-55.9-qL.x);
                float shadeL=1.-smoothstep(6.6,7.63,depthL);
                contactL*=1.-.376*shadeL*smoothstep(.07,6.5,depthL);
                float baseL=length(vec2(abs(qL.z)-25.6,max(abs(qL.x)-29.,0.)));
                float bodyL=abs(fract(qL.x/(qL.z>0.?7.22:6.418)+(qL.z>0.?.5:.0))-.5);
                contactL*=1.-.54*(1.-smoothstep(.12,.269,bodyL))*(1.-smoothstep(.0,1.64,baseL));
                contactL*=1.-.33*(1.-smoothstep(6.43,7.11,rL));
                if(qL.z< -31.4&&qL.z> -44.75&&abs(qL.x)<14.22){
                   // LeFrak's paired piers, lounge seats and ochre ottomans.
                   vec2 p=vec2(abs(qL.x),-qL.z);
                   float pier=length(p-vec2(4.62,38.7))-.748;
                   float seat=length(p-vec2(3.,41.4))-.763;
                   float rug=length(max(abs(p-vec2(4.68,35.48))-vec2(1.472,1.37),.0));
                   float desk=length(max(abs(p-vec2(10.92,42.369))-vec2(2.07,.55),.0));
                   float wall=min(44.68-p.y,14.2-p.x);
                   float close=min(min(min(pier,seat),desk),min(wall,rug));
                   contactL*=.439+.382*smoothstep(.0,.363,close)+.179*smoothstep(.179,1.42,close);
                   float glow=1.-smoothstep(2.,7.3,length((p-vec2(.0,38.7))*vec2(.75,1.)));
                   sunL*=vec3(1.069,.998,.981)+glow*vec3(.526,.485,.426);
                }
             }
             vec2 cellL=floor(tileL);
             vec2 jointsL=(.5-abs(fract(tileL)-.5))*vec2(stepXL,stepZL);
             float gapL=min(cutL,min(jointsL.x,jointsL.y));
             float slabL=fract(dot(fract(cellL*.1031),vec2(21.621,39.117)));
             float jointL=1.-smoothstep(.0,widthL+.0056,gapL);
             sunL*=.943+slabL*.119;
             sunL*=1.-.514*jointL*min(1.,.009/widthL);
             sunL*=.936+.064*smoothstep(.0,.052,gapL);
             polishL*=1.-jointL*.74;
             diffuseColor.rgb*=sunL;
          }
          diffuseColor.rgb*=contactL;
        `)
        if(i){
           k.weather?.bind(s,i===2?'stone':'walk')
           k.night?.ground(s)
           s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`
             #include <roughnessmap_fragment>
             roughnessFactor=mix(roughnessFactor,.203,polishL);
           `).replace('#include <opaque_fragment>',`
             if(polishL>.033){
               vec3 viewL=normalize(vViewPosition);
               float edgeL=pow(1.-clamp(dot(viewL,normal),.0,1.),3.);
               vec3 bounceL=inverseTransformDirection(reflect(-viewL,normal),viewMatrix);
               float stripL=smoothstep(.21,.463,abs(fract(bounceL.x*4.+bounceL.z*2.5)-.5));
               vec3 terraceSkyL=mix(vec3(.163,.165,.17)+vec3(.297,.267,.212)*stripL,
                  vec3(.629,.789,.988),smoothstep(.273,.58,bounceL.y));
               float exposureL=min(1.,dot(outgoingLight,vec3(.722,1.795,.353)));
               outgoingLight+=terraceSkyL*polishL*exposureL*(.038+.197*edgeL);
             }
             #include <opaque_fragment>
           `)
        }else if(k.night){
           k.night.clock(s)
           s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
             if(nxCycle.x>.0){
               vec3 nL=inverseTransformDirection(normal,viewMatrix);
               float x=terrace.x,h=terrace.y,z=terrace.z;
               float met=(1.-smoothstep(1.33,8.64,abs(x+55.9)))*(1.-smoothstep(25.7,27.46,abs(z)));
               float wings=(1.-smoothstep(1.48,7.46,abs(abs(z)-25.6)))*(1.-smoothstep(29.36,31.1,abs(x)));
               float angle=.23+.81*max(.0,nL.x-.37*nL.y);
               float side=.27+.783*max(.0,-sign(z)*nL.z-.337*nL.y);
               float wash=(.145+.437/(1.+.145*abs(h-5.)));
               float crown=.21/(1.+.28*abs(h-26.1));
               vec3 metLight=vec3(1.,.798,.513)*met*angle*(wash+crown);
               vec3 arcade=vec3(.949,.841,.691)*wings*side*wash;
               outgoingLight+=diffuseColor.rgb*(metLight+arcade)*nxCycle.x;
             }
             #include <opaque_fragment>
           `)
        }
     }
   }
   const coping=std({color:0x2b2929,roughness:.181,metalness:.38})
   coping.onBeforeCompile=s=>{
     k.night?.emission(s)
     s.vertexShader='varying vec3 rimL;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       rimL=(modelMatrix*vec4(position,1.)).xyz-vec3(-1693.899,26.69,-5464.537);
     `)
     s.fragmentShader='varying vec3 rimL;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 v=normalize(vViewPosition);
       vec3 r=inverseTransformDirection(reflect(-v,normal),viewMatrix);
       float f=pow(1.-clamp(dot(normal,v),0.,1.),3.);
       float pillar=smoothstep(.404,.46,abs(fract(r.x*5.+r.z*3.)-.5));
       vec3 env=mix(vec3(.075,.077,.081)+vec3(.48,.43,.37)*pillar,vec3(.602,.731,.87),smoothstep(.47,.58,r.y));
       float radial=length(rimL.xz);
       vec2 pixel=vec2(length(dFdx(rimL)),length(dFdy(rimL)));
       float af=max(pixel.x,pixel.y);
       if(rimL.y<.096){
          float turn=atan(rimL.x,rimL.z)/6.2831853;
          float strip=min(1.,af*37.);
          float vent=.5-abs(fract(turn*1440.)-.5);
          float bar=smoothstep(.174-.241*strip,.221+.241*strip,vent);
          float grate=mix(bar,.584,strip)*smoothstep(6.509,6.52,radial)*(1.-smoothstep(6.591,6.602,radial));
          outgoingLight*=.768-.647*grate;
          env*=.934-.829*grate;
       }else{
          float edge=min(abs(radial-6.461),abs(radial-5.856));
          float bevel=(1.-smoothstep(.009,.037,edge))*smoothstep(.605,.632,rimL.y);
          float brush=sin(radial*439.)*.016+sin(radial*229.)*.019;
          env*=1.+bevel*.72+brush*(1.-smoothstep(.0,.021,af));
       }
       #ifdef CITY_INTERIOR
         float plume=pow(max(.0,r.y),3.);
         env=nxOutside(env)+nxCycle.x*(vec3(.181,.135,.089)*pillar+vec3(.157,.224,.348)*plume);
       #endif
       outgoingLight=outgoingLight*.79+env*(.061+.278*f)*smoothstep(-.3,.41,r.y);
       #ifdef CITY_INTERIOR
         float spray=.036+.087*smoothstep(.0,.63,r.y);
         outgoingLight+=nxCycle.x*(vec3(.48,.637,.841)*spray+pillar*vec3(.082,.062,.043))*(.514+.668*f);
       #endif
       #include <opaque_fragment>`)
   }
   const mural=std({map:publicArt,emissive:0xffffff,emissiveMap:publicArt,emissiveIntensity:.057})
   const digital=std({map:display,emissiveMap:display,emissive:0xffeeee,emissiveIntensity:1.28})
   for(const m of [glass,label,light])m.userData.noShadow=true
   const m={granite,bronzeGlass,stone,pave,screen,brass,label,ink,light,face,glass,mural,digital,coping,canvases:textures.canvases}
   cache.set(key,m)
   return m
 }
 function poolMaterial(k){
   const T=k.T
   const m=new T.MeshStandardMaterial({color:0x314041,side:T.DoubleSide,roughness:.237,metalness:.066})
   m.name='Hearst Plaza · reflecting pool'
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'Milstein pool 1'
   m.onBeforeCompile=s=>{
     k.night?.clock(s)
     s.uniforms.rockClock=k.time
     const common='varying vec2 milstein;\n'
     s.vertexShader=common+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec3 dir=(modelMatrix*vec4(position,1.)).xyz-vec3(-1693.899,26.69,-5464.537);
       milstein=vec2(dir.x*.998032-dir.z*.062705,dir.z*.998032+dir.x*.062705);
     `)
     s.fragmentShader=common+`
       uniform float rockClock;
       float bronze(vec3 p,vec3 d,vec3 c,vec3 r){
          vec3 q=(p-c)/r,t=d/r;
          return length(q+t*max(.0,-dot(t,q)/dot(t,t)));
       }
     `+s.fragmentShader.replace('#include <opaque_fragment>',`
       // Ray intersections with the actual theatre, pavilion and grove.
       // A shallow ripple distorts the ray, never the warm stone edge.
       vec2 p=milstein;
       float t=rockClock,scan=1.-smoothstep(.037,.172,length(fwidth(p)));
       float m1=sin(dot(p,vec2(1.73,4.22))+t*1.19);
       float m2=sin(dot(p,vec2(-3.19,7.34))+m1+t*.89+sin(p.x*4.197-p.y));
       float m3=sin(dot(p,vec2(7.49,13.82))+m2-t*1.96);
       float m4=sin(dot(p,vec2(14.77,-9.634))+m1*.913+t*2.107+sin(p.x*11.09+p.y*7.62));
       float m5=sin(dot(p,vec2(38.9,16.267))+m2*1.73-t*2.74);
       vec3 waterNormal=normalize(vec3(.008*m1+.009*m3*scan+.006*m4*scan,
          1.,.011*m2+.009*m4*scan+.007*m5*scan));
       vec3 ray=reflect(-inverseTransformDirection(normalize(vViewPosition),viewMatrix),waterNormal);
       vec2 axis=vec2(ray.x*.998032-ray.z*.062705,ray.z*.998032+ray.x*.062705);
       vec3 reflected=vec3(.394,.603,.836)*(1.-.29*max(ray.y,0.));
       float day=1.;
       #ifdef CITY_LIGHT_CLOCK
         day=1.-nxCycle.y;
         reflected*=mix(vec3(.085,.084,.11),vec3(1.),day);
       #endif
       float dA=(102.+p.x)/max(.01,-axis.x);
       float dB=(83.22+p.y)/max(.01,-axis.y);
       float dC=(-50.7-p.y)/max(.01,axis.y);
       float dD=(-29.79-p.x)/max(.01,axis.x);
       float dist=min(min(dA,dB),min(dC,dD));
       vec2 here=p+axis*dist;
       float h=dist*ray.y;
       vec3 sun=mix(vec3(.147,.101,.054),vec3(1.),day);
       vec3 glass=mix(vec3(.251,.116,.057),vec3(.063,.091,.124),day);
       if(dist==dA&&h<23.){
          float sweep=(here.y+74.981)/7.52;
          float pier=abs(fract(sweep*.501+.5)-.5);
          float strip=step(.953,fract(sweep*4.));
          if(h<5.916){
             reflected=mix(glass,vec3(.382,.361,.315)*sun,1.-smoothstep(.022,.036,pier));
             reflected*=1.-.51*strip;
             if(h>2.927&&h<3.104||h>5.1)reflected*=.199;
             if(h>5.026&&h<5.265)reflected+=vec3(.456,.32,.167)*smoothstep(.41,.47,abs(fract(sweep*4.)-.5));
          }else if(h<12.)reflected=vec3(.551,.481,.403)*sun*(.834+.166*fract(sweep*2.));
          else reflected=glass*(.74+.641*step(.628,fract(sweep*11.)));
       }else if(dist==dB){
          float roof=clamp((-here.x-49.71)*.144,.0,6.114);
          if(h<roof+.16){
             reflected=h<roof-.45?
               mix(glass,vec3(.041,.038,.033),step(.931,fract(here.x*.527))):
               vec3(.31,.214,.119)*sun;
             if(h>1.7&&h<2.11)reflected+=vec3(.291,.171,.073)*step(.846,fract(here.x*.334));
          }else if(h<6.212)reflected=vec3(.142,.224,.072)*sun;
          else if(h<17.6)reflected=vec3(.243,.249,.262)*sun;
       }else if(dist==dC&&h<10.7){
          float canopy=smoothstep(1.58,2.93,h+.79*sin(here.x*.931)+m3*.286);
          float trunk=1.-smoothstep(.023,.046,abs(fract(here.x*.276)-.5));
          vec3 wall=mix(glass,vec3(.382,.339,.317)*sun,step(.37,fract(here.x*.123)));
          reflected=mix(wall,vec3(.048,.096,.037)*sun*(.667+.476*m2),max(canopy,trunk));
       }else if(dist==dD&&h<23.)reflected=mix(glass,vec3(.512,.483,.438)*sun,step(.881,fract((here.y+35.11)/6.62)));
       vec2 center=vec2(-75.946,-64.518);
       float cut=max(.0,dot(center-p,axis)/max(.001,dot(axis,axis)));
       if(length(p+axis*cut-center)<5.1&&cut*ray.y<5.1){
          mat2 angle=mat2(.832604,.553867,-.553867,.832604);
          vec2 base=angle*(p-center),dir=angle*axis;
          vec3 P=vec3(base.x,.0,base.y),D=vec3(dir.x,ray.y,dir.y);
          float s=bronze(P,D,vec3(-2.69,.72,.343),vec3(1.167,.485,.816));
          s=min(s,bronze(P,D,vec3(-1.83,1.124,.287),vec3(.507,.624,.658)));
          s=min(s,bronze(P,D,vec3(-1.096,1.858,-.071),vec3(.686,.512,.644)));
          s=min(s,bronze(P,D,vec3(.611,.823,.012),vec3(.45,.714,.692)));
          s=min(s,bronze(P,D,vec3(1.201,1.883,.138),vec3(.394,.846,.591)));
          s=min(s,bronze(P,D,vec3(1.679,2.82,.203),vec3(.749,.61,.599)));
          s=min(s,bronze(P,D,vec3(2.307,2.061,.013),vec3(.469,.964,.779)));
          s=min(s,bronze(P,D,vec3(3.119,1.02,-.266),vec3(.901,.651,.823)));
          s=min(s,bronze(P,D,vec3(3.637,.562,-.289),vec3(.377,.491,.537)));
          reflected=mix(vec3(.021,.044,.039)*sun*(1.+.228*m2),reflected,smoothstep(.851,1.04,s));
          float d=.184/max(ray.y,.001);
          vec2 pad=abs(base+dir*d);
          if(pad.x<4.315&&pad.y<2.111)reflected=vec3(.017,.019,.021)*sun;
       }
       vec2 q=abs(p-vec2(-68.975,-64.555));
       float edge=min(21.665-q.x,8.835-q.y);
       float glow=mix(.167,.667,pow(1.-clamp(ray.y,.0,1.),1.844));
       outgoingLight=(outgoingLight*.313+reflected*glow)*(.282+.718*smoothstep(-.03,.341,edge));
       #include <opaque_fragment>
     `)
   }
   return m
 }
 function directoryPaint(c){
   c.save()
   c.translate(0,384)
   const pale='#f5f3ec',ink='#242a2b'
   const rect=(x,y,w,h,m)=>{c.fillStyle=m;c.fillRect(x,y,w,h)}
   const text=(s,x,y,n,color,bold=false,w=490)=>{
      c.font=(bold?'bold ':'')+n+'px Arial';c.fillStyle=color;c.fillText(s,x,y,w)
   }
   c.textAlign='left';c.textBaseline='middle'
   rect(0,0,512,384,ink)
   text('Lincoln Center',25,41,44,pale,true)
   text('H E A R S T   P L A Z A',27,87,19,'#d3c8ab')
   for(const [i,q] of ['Metropolitan Opera House','David Geffen Hall','Lincoln Center Theater','Library for the Performing Arts','Lincoln Ristorante'].entries()){
      const y=117+i*52
      rect(25,y,462,1,'#8a8a87')
      text(q,26,y+27,26,pale,false,391)
      text(String(i+1),454,y+27,24,'#e4c69e',true)
   }
   c.translate(512,0)
   rect(0,0,512,384,'#e8e7df')
   const x=X=>327+X*1.503,y=Z=>191+Z*1.503
   function area(X,Z,w,h,m){rect(x(X),y(Z),w*1.503,h*1.503,m)}
   rect(0,y(-119),511,12,'#bdbcb4')
   rect(x(55),0,19,384,'#bdbcb4')
   area(-194,-26,138,52,'#827f7c')
   area(-29,-104,59,78,'#6c6c69')
   area(-29,26,59,79,'#929189')
   area(-194,-105,92,60,'#676864')
   area(-194,-45,59,19,'#87867d')
   area(-92,-106,45,23,'#748a62')
   area(-91,-73,44,18,'#729398')
   for(const [X,Z] of grove)area(X-1.7,Z-1.7,3.4,3.4,'#899774')
   const dot=(X,Z,R,shade)=>{
      c.beginPath();c.fillStyle=shade;c.arc(x(X),y(Z),R,0,tau);c.fill()
   }
   dot(0,0,11,'#607b88')
   c.textAlign='center'
   for(const [i,[X,Z]] of [[-96,0],[0,-52],[-122,-84],[-122,-59],[-70,-93]].entries()){
      dot(X,Z,12,ink);text(String(i+1),x(X),y(Z),17,pale,true)
   }
   text('West 65th Street',133,15,16,ink,true)
   text('Columbus',461,124,15,ink,true)
   text('Avenue',461,145,15,ink,true)
   text('West 62nd Street',144,364,16,ink,true)
   text('You are here',313,88,17,'#ab3c37',true)
   c.restore()
 }
 function hearstMaterials(k){
    if(k.shared.hearst)return k.shared.hearst
    const T=k.T
    const label=k.tex(1024,768,c=>{
       directoryPaint(c)
       c.textAlign='center';c.textBaseline='middle'
       const lines=['L I N C O L N','R I S T O R A N T E','LINCOLN CENTER THEATER','VIVIAN BEAUMONT THEATER',
          'THE NEW YORK PUBLIC LIBRARY FOR THE PERFORMING ARTS','HEARST PLAZA','WEST 65TH STREET','CLAIRE TOW THEATER']
       for(let j=0;j<lines.length;j++){
          c.fillStyle=j===0?'#f7e8cd':'#fff9ee'
          c.font=j===0?'47px Georgia':j===4?'bold 37px Arial':'bold 42px Arial'
          c.save();c.translate(512,j*48+25)
          c.scale(988/Math.max(1,c.measureText(lines[j]).width),1)
          c.fillText(lines[j],0,0);c.restore()
       }
    })
    const sign=new T.MeshStandardMaterial({map:label,alphaTest:.39,roughness:.35,emissiveMap:label,
        emissive:0xffedd0,emissiveIntensity:.749})
    sign.userData.noShadow=true
    const grass=k.shared.grassScan?.color
    const turf=new T.MeshStandardMaterial({map:grass||null,color:grass?0x91cb8a:0x609747,roughness:.91,
       vertexColors:true,side:T.DoubleSide})
    const sculpture=new T.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.376,side:T.DoubleSide})
    const water=poolMaterial(k)
    const steel=new T.MeshStandardMaterial({color:0xbeb8a7,roughness:.27,metalness:.372,side:T.DoubleSide})
    return k.shared.hearst={sign,turf,sculpture,water,steel}
 }
 function build(k,b,lod=0){
   northFrame??=northSurvey(k,b)
   prepare(k,lod,()=>compose(k,b,lod))
 }
 function compose(k,b,lod){
   const {T,box,rod,plane,group:G}=k,near=!lod,far=lod>=2
   const R=k.rng(1028831),both=[-1,1],tint=new T.Color()
   const {granite,bronzeGlass,stone,pave,screen,brass,label,ink,light,face,glass,mural,digital,coping,canvases}=materials(k)
   const bronze=0x332e2c,iron=0x26232a,roof=0x696562,ash=0x96918a,fawn=0xafa18d
   const stoneM=far?0xdcd3c5:stone
   const quad=new T.PlaneGeometry()
   quad.setIndex([0,1,2,0,2,3]);quad.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
   function patch(P,m,uv){
     const a=quad.attributes
     if(typeof m==='number'){
       tint.set(m);m=face
       for(let j=0;j<4;j++)a.color.setXYZ(j,tint.r,tint.g,tint.b)
     }
     for(let j=0;j<4;j++)a.position.setXYZ(j,...P[j])
     a.uv.array.set(uv||[0,0,1,0,1,1,0,1])
     quad.computeVertexNormals();k.add(quad,m)
   }
   function panel(x,y,z,w,h,m,u=0,v=0,U=1,V=1){
     patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],m,[u,v,U,v,U,V,u,V])
   }
   function sign(j,x,y,z,w,h){
     panel(x,y,z,w,h,j===12||j===2?ink:label,0,(15-j)/16,1,(16-j)/16)
   }
   function art(j,x,y,z,w,h){
     const u=j%4*.25,v=j<4?.5:0
     panel(x,y,z,w,h,screen,u+.003,v+.003,u+.247,v+.497)
   }
   function poster(j,x,y,z,w,h){
      box(x,y,z,w+.084,h+.091,.087,iron)
      art(j,x,y,z+.047,w,h)
   }
   function bench(x,z){
      box(x,.26,z,4.8,.162,.55,0x51463b)
      for(const s of both)box(x+s*1.9,.125,z,.16,.25,.422,iron)
      for(let j=-3;j<=3;j++)box(x,.39,z+j*.094,4.87,.084,.082,j%2?0x89573a:0x805333)
      for(let d of [-2.297,-.12,2.294]){
        rod(x+d,.296,z-.236,x+d,.627,z-.236,.021,0x3b3026,6)
        rod(x+d,.296,z+.236,x+d,.627,z+.236,.021,0x3b3026,6)
        rod(x+d,.627,z-.236,x+d,.627,z+.236,.023,0x3b3026,6)
      }
   }
   function ring(r,R,y,H,m,n=96){
      let a=[0,y,r],b=[0,H,R]
      for(let i=1;i<=n;i++){
        const t=i*tau/n,c=[R*sin(t),H,R*cos(t)],d=[r*sin(t),y,r*cos(t)]
        patch([a,b,c,d],m);a=d;b=c
      }
   }
   function pavedBand(r,R,h,segments){
      for(let j=0;j<segments;j++){
        const a=tau*j/segments,b=tau*(j+1)/segments,d=r*(b-a)
        patch([[r*sin(a),h,r*cos(a)],[R*sin(a),h,R*cos(a)],[R*sin(b),h,R*cos(b)],[r*sin(b),h,r*cos(b)]],pave,
          [j*d,0,j*d,R-r,(j+1)*d,R-r,(j+1)*d,0])
      }
   }
   // Keep the dark corners of the square between the ivory radial bands.
   function marbleCompass(){
      box(0,.002,0,51.16,.012,51.16,granite)
      for(const r of [10.85,16.14,22.68])pavedBand(r-.843,r+.843,.013,near?120:36)
      pavedBand(6.606,8.104,.014,near?108:40)
      for(let j=0;j<12;j++)G(0,0,0,j*tau/12,()=>{
        const d=j%3?29.524:25.59,t=.71
        patch([[-t,.019,7.93],[t,.019,7.93],[1.069,.019,d],[-1.069,.019,d]],pave,[0,7.93,1.42,7.93,2.138,d,0,d])
      })

   }
   function plazaCase(j,s,east){
      const char=0x222128,rail=0x454245
      box(0,.083,0,1.563,.166,.83,bronze)
      box(0,.166,0,1.44,.038,.696,rail)
      box(0,.232,0,1.342,.102,.292,iron)
      box(0,1.481,0,1.391,2.58,.174,iron)
      for(const d of both){
        box(.687*d,1.471,0,.042,2.596,.213,ash)
        box(.663*d,1.471,0,.022,2.559,.238,char)
        for(const q of both){
           box(.697*d,.171,.324*q,.042,.016,.037,0x726858)
           box(.633*d,.21,.123*q,.047,.073,.021,rail)
        }
      }
      box(0,2.768,0,1.449,.074,.246,bronze)
      box(0,2.815,0,1.396,.033,.194,rail)
      for(const side of both)G(0,0,0,side<0?pi:0,()=>{
         const poster=(j+(s>0?3:0)+(east?2:0)+(side<0?4:0))%8
         box(0,.351,.094,1.32,.161,.037,char)
         sign(9,0,.353,.119,1.056,.085)
         box(0,.439,.109,1.284,.018,.019,rail)
         art(poster,0,1.569,.103,1.27,2.215)
         box(0,2.694,.106,1.287,.019,.018,light)
         box(.635,.496,.119,.016,.064,.011,ash)
      })
   }
   function hearstPlaza(){
      if(far){
         box(-65.86,-1.572,-68.05,72.69,2.596,65.86,fawn)
         box(-69.316,1.108,-94.721,44.61,7.584,23.052,0x646967)
         return
      }
      const m=hearstMaterials(k)
      phases(k,terrace,function flight(){for(let j of [0,1])stairs(j)},
        function sculpturePool(){poolEdge(m)},function lawnRoof(){hypar(m)},
        function diningRoom(){ristorante(m)},function glassHouse(){pavilionWalls(m)},
        function westHall(){theater(m)},function trees(){if(near){groveFurniture();northDirectory(m)}})
   }
   function northSign(i,x,y,z,w,h,m){
      const v=(15-i)/16
      panel(x,y,z,w,h,m.sign,.004,v+.0017,.996,v+.0607)
   }
   function terrace(){
      function slab(x,z,X,Z,mat=pave){
         const p=(u,v)=>[u,deck(v),v]
         patch([p(x,z),p(x,Z),p(X,Z),p(X,z)],mat,[x,z,x,Z,X,Z,X,z])
      }
      const [u,v,U,V]=pool,[x,,X,Z]=pavilion
      slab(-134.91,-44.76,-102.22,-25.86)
      slab(-102.22,-35,-62.7,-25.86)
      slab(-102.22,V,-29.51,-35)
      slab(-102.22,v,u,V)
      slab(U,v,-29.51,V)
      slab(-102.22,Z,-29.51,v)
      slab(-102.22,landing,x,Z)
      slab(X,landing,-29.51,Z)
      if(!near)return
      // Low expansion joints in the stone on the approach from the plaza.
      for(let x of [-96.69,-43.472,-35.818]){
         const z=(landing-35)/2
         box(x,deck(z)+.003,z,.021,.006,-landing-35,0x706964,0,-.00865)
      }
      for(let z of [-53.97,-74.568,-81.282])box(-65.86,deck(z)+.004,z,72.64,.009,.028,0x817667)
   }
   function stairs(i){
      const [x,X,n]=northStairs[i],Z=pavilion[1],step=(landing-Z)/n
      const h=(x,z)=>northFrame.stairHeight(x,z,i)
      const p=(x,z,y)=>[x,h(x,y),z]
      for(let j=0;j<n;j++){
         const a=Z+step*j,b=a+step,c=(a+b)*.5,prev=j===0?Z:c-step
         patch([p(x,a,c),p(x,b,c),p(X,b,c),p(X,a,c)],pave,[x,a,x,b,X,b,X,a])
         patch([p(x,a,c),p(X,a,c),p(X,a,prev),p(x,a,prev)],stone,[x,0,X,0,X,.17,x,.17])
         if(near){
           const r=x=>[x,h(x,c)+.004,a+.042],s=x=>[x,h(x,c)+.004,a+.087]
           patch([r(x),s(x),s(X),r(X)],j===0||j===n-1?0x726f6a:0xb8ac96)
         }
      }
      patch([p(x,landing,landing),p(X,landing,landing),p(X,landing,landing-step*.5),p(x,landing,landing-step*.5)],stone)
      for(const u of [x+.416,(x+X)*.5,X-.416]){
         const a=.162
         rod(u,h(u,Z+a)+.959,Z+a,u,h(u,landing-a)+.959,landing-a,.039,ash,7)
         if(!near)continue
         for(let j=0;j<7;j++){
           const z=Z+a+(landing-Z-2*a)*j/6
           rod(u,h(u,z)-.113,z,u,h(u,z)+.964,z,.032,bronze,7)
           rod(u,h(u,z)+.797,z,u,h(u,z)+.832,z,.042,light,7)
         }
      }
   }
   function northDirectory(m){
      const char=0x313537,trim=0xa9a79f
      for(let j=0;j<wayfinders.length;j++){
         const [x,z,a]=wayfinders[j]
         G(x,deck(z),z,a,()=>{
           box(0,.058,0,1.392,.13,.539,0x484749)
           box(0,.13,0,1.218,.046,.24,m.steel)
           box(0,1.148,0,1.184,2.023,.139,char)
           box(0,2.185,0,1.229,.078,.176,m.steel)
           for(let s of both)box(.593*s,1.14,0,.033,2.057,.17,trim)
           for(const d of both)G(0,0,0,d>0?0:pi,()=>{
              panel(0,1.646,.081,1.081,.807,m.sign,.004,.006,.496,.494)
              panel(0,.773,.081,1.081,.802,m.sign,.505,.006,.996,.494)
              const px=(70.49+x*1.503)*1.081/502.784,py=.773+(1-z*1.503)*.802/374.784
              rod(px,py,.085,px,py,.09,.019,0xf7ece3,10)
              rod(px,py,.091,px,py,.096,.014,0xba4037,10)
              box(0,2.09,.087,1.118,.024,.03,light)
              box(0,.302,.081,1.082,.048,.024,trim)
              for(let s of both)box(.518*s,.264,.083,.019,.018,.023,iron)
           })
         })
      }
   }
   function groveFurniture(){
      for(const [x,z] of grove){
         const h=deck(z)
         rod(x,h-.013,z,x,h+.012,z,.823,0x615c51,14)
         rod(x,h+.011,z,x,h+.018,z,.758,0x433c30,14)
         for(let j=0;j<10;j++){
            const a=tau*j/10
            box(x+.576*sin(a),h+.024,z+.576*cos(a),.086,.014,.351,0x2e2d2a,a)
         }
      }
      for(let j=0;j<northBenches.length;j++){
         const [x,z,a]=northBenches[j]
         G(x,deck(z),z,a,()=>{
            box(0,.239,0,2.649,.218,.55,0x625f5d)
            for(let d of both)box(d*1.062,.087,0,.233,.2,.534,0x403e3a)
            const open=j<4
            for(let i=-3;i<=3;i++)
               box(0,.39,i*.092,2.747,.092,.089,open?(i%2?0x956a44:0x765235):0xb3a690)
            for(let d of both){
               const x=d*1.242
               rod(x,.419,-.207,x,.639,-.207,.022,ash,6)
               rod(x,.419,.207,x,.639,.207,.022,ash,6)
               rod(x,.639,-.207,x,.639,.207,.022,ash,6)
            }
            if(j%3===2)return
            if(j===1||j===6){
               person(-.463,.029,.18,.003,.434)
               person(.44,.029,-.18,.003,.434)
            }else person(j%2?.48:-.44,.027,-.103,.002,.434)
         })
      }
   }
   function poolEdge(m){
      const [x,z,X,Z]=pool
      const y=deck((z+Z)*.5),dark=0x464749
      // Flush on the centreline. A low sill reveals the difference
      // between the sloping terrace and the level water on either side.
      patch([[x,y,z],[x,y,Z],[X,y,Z],[X,y,z]],m.water)
      for(let i=0;i<4;i++){
         const join=[[x,z],[x,Z],[X,Z],[X,z]]
         const [u,v]=join[i],[U,V]=join[(i+1)%4],len=Math.hypot(U-u,V-v)
         const dx=(V-v)/len,dz=(u-U)/len
         const edge=(x,z,w=0)=>[x+w*dx,deck(z)+.016,z+w*dz]
         const p=(x,z)=>[x,y-.15,z]
         patch([edge(u,v),edge(U,V),p(U,V),p(u,v)],dark)
         patch([edge(u,v,-.242),edge(U,V,-.242),edge(U,V),edge(u,v)],granite,[0,0,len,0,len,.25,0,.25])
         const q=(x,z)=>[x,Math.max(deck(z)+.017,y+.014),z]
         const r=(x,z)=>[x+.085*dx,y+.008,z+.085*dz]
         patch([q(u,v),r(u,v),r(U,V),q(U,V)],dark)
         patch([q(u,v),q(U,V),edge(U,V),edge(u,v)],0x25252a)
      }
      G(-75.946,y,-64.518,.587,()=>{
        box(0,.059,0,8.53,.261,4.192,0x302f2d)
        box(0,.202,0,8.692,.106,4.26,0x55504b)
        box(-2.993,.322,.267,1.324,.159,.843,0x2d3733)
        // An original pair of folded bronze forms on the reflecting pool.
        // Elliptical sections turn through a different axis on each side.
        const points=[],faces=[],tints=[],patina=new T.Color(0x52807b)
        const n=near?52:16,w=near?18:8
        // A tapered east leaf and the higher western fold. Each section's
        // radius and twist follow the centreline rather than a round tube.
        function fold(shapes,turn){
           const first=points.length/3
           const vector=(x,y,z)=>new T.Vector3(x,y,z)
           const path=new T.CatmullRomCurve3(shapes.map(v=>vector(...v)))
           const radius=new T.CatmullRomCurve3(shapes.map(v=>vector(v[3],v[4],v[5]||0)),false,'catmullrom',.337)
           const blue=new T.Color(0x436b64),warm=new T.Color(0x806338)
           for(let j=0;j<=n;j++){
             const u=j/n,p=path.getPoint(u),a=path.getTangent(u)
             const b=vector(-a.y,a.x,0).normalize(),d=a.clone().cross(b).normalize()
             const r=radius.getPoint(u)
             for(let i=0;i<w;i++){
                const t=tau*i/w,ss=sin(t),cc=cos(t),tw=r.z+turn*sin(u*2*pi)
                const dx=cc*r.x*(1+.087*sin(3*t+u*4)),dz=ss*r.y*(1+.053*cos(3*t+u*9))
                const e=dx*cos(tw)-dz*sin(tw),f=dx*sin(tw)+dz*cos(tw)
                const X=p.x+b.x*e+d.x*f,y=p.y+b.y*e+d.y*f,Z=p.z+b.z*e+d.z*f
                const v=first+j*w+i,q=first+j*w+(i+1)%w
                points.push(X,y,Z)
                const stain=.409+.16*sin(X*8.219+y*6.13)+.13*cos(Z*12.227)+.097*cos(t*5+u*31)
                tint.set(0x2c251d).lerp(patina,stain)
                  .lerp(blue,.55*Math.pow(Math.max(0,ss),2)).lerp(warm,.583*Math.max(0,cc-.384))
                  .multiplyScalar(.778+Math.max(0,y)*.127)
                tints.push(tint.r,tint.g,tint.b)
                if(j)faces.push(v-w,v,q,q,q-w,v-w)
                if((j===0||j===n)&&i&&i<w-1)faces.push(first+j*w,v,q)
             }
           }
        }
        fold([[-3.895,.227,.081,.029,.06],[-3.347,.573,.316,.397,.627],
           [-2.66,.741,.419,.518,.853,.16],[-2.05,.872,.388,.417,.674],
           [-1.57,1.356,.167,.383,.596],[-1.069,1.927,-.083,.541,.683,-.49],
           [-.619,1.767,-.132,.424,.508],[-.228,1.388,.047,.106,.236],
           [-.191,1.308,.06,.031,.033]],.372)
        fold([[.353,.205,.051,.18,.329],[.497,.747,.011,.468,.692],
           [.969,1.394,-.131,.409,.759,.274],[1.317,1.874,-.089,.358,.626],
           [1.281,2.464,.207,.328,.434],[1.635,3.004,.214,.422,.559,-.255],
           [2.082,2.734,.086,.471,.598],[2.224,2.151,.035,.423,.802],
           [2.503,1.566,-.159,.591,.72,-.284],[3.196,1.038,-.31,.623,.734],
           [3.694,.664,-.353,.416,.626],[3.789,.24,-.228,.147,.249]],-.263)
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(points,3))
        g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
        g.setIndex(faces);g.computeVertexNormals()
        k.add(g,m.sculpture)
      })
   }
   function hypar(m){
      const [x,z,X,Z]=pavilion,n=near?28:12,v=near?14:6
      const P=[],C=[],uv=[],F=[]
      for(let j=0;j<=v;j++)for(let i=0;i<=n+1;i++){
         const u=i>n?X:x+i*(X-2.73-x)/n,w=z+(Z-z)*j/v
         const f=j*(n+2)+i
         P.push(u,lawn(u,w),w)
         uv.push((u-x)*.216,(w-z)*.174)
         const shade=.849+.076*sin(u*.642)+.063*cos(w*.216)+.081*cos(u*1.64+w*.097)+.061*sin(u*1.363)
         const edge=i===0||i>n||j===0||j===v
         C.push(shade*(edge?.624:1.),shade*(edge?.674:1.),shade*(edge?.694:1.))
         if(i&&j)F.push(f-n-3,f-1,f,f,f-n-2,f-n-3)
      }
      const g=new T.BufferGeometry()
      for(let [name,list,w] of [['position',P,3],['color',C,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(list,w))
      g.setIndex(F);g.computeVertexNormals();k.add(g,m.turf)
      // A continuous timber underside follows the warped top surface.
      for(let i=0;i<(near?26:8);i++){
         const step=(X-2.73-x)/(near?26:8),a=x+i*step,b=a+step
         const p=(u,v)=>[u,lawn(u,v)-.612,v]
         patch([p(a,z),p(b,z),p(b,Z),p(a,Z)],i%2?0x745035:0x865b3a)
         if(!i)patch([p(X-2.73,z),p(X,z),p(X,Z),p(X-2.73,Z)],0x81623e)
         if(!near)continue
         const u=a+step*.5
         rod(u,lawn(u,z)-.649,z+.086,u,lawn(u,Z)-.649,Z-.086,.046,0xb8986d,6)
         if(i%2===1)for(let q=0;q<5;q++){
            const v=z+(Z-z)*(q+.5)/5
            const h=lawn(u,v)-.768
            if(h<1.969)continue
            box(u,h+.052,v,.235,.104,.197,iron)
            box(u,h-.013,v,.183,.034,.143,light)
         }
      }
      if(near){
         person(-55.21,-92.776,.903,lawn(-55.21,-92.776),0,'view')
         person(-65.936,-85.216,.973,lawn(-65.936,-85.216),0,'view')
         person(-66.574,-85.137,-.427,lawn(-66.574,-85.137),0,'view')
      }
   }
   function pavilionWalls(m){
      const [x,z,X,Z]=pavilion
      const walnut=0x61452e,steel=0x898a88,trim=0x302f28
      const corners=[[x,Z],[X,Z],[X,z],[x,z]]
      for(let side=0;side<4;side++){
        const [u,v]=corners[side],[U,V]=corners[(side+1)%4],w=Math.hypot(U-u,V-v)
        const horizontal=side%2===0,street=side===2,face=side===0
        const steps=near?(horizontal?24:13):(horizontal?10:6)
        const knots=Array.from({length:steps+1},(_,i)=>w*i/steps)
        if(face)knots.splice(steps-1,1,w-2.73)
        if(street)knots.splice(1,1,2.73)
        G((u+U)*.5,0,(v+V)*.5,Math.atan2(v-V,U-u),()=>{
           const h=t=>lawn(u+(U-u)*t/w,v+(V-v)*t/w)
           function span(a,b,y,Y,d,t,T,mat){
              patch([[a,y,d],[b,Y,d],[b,Y+T,d],[a,y+t,d]],mat,[0,0,b-a,0,b-a,T,0,t])
           }
           for(let j=0;j<steps;j++){
              const a=knots[j]-w*.5,b=knots[j+1]-w*.5,A=h(knots[j]),D=h(knots[j+1])
              const y=deck(Z)-.149
              span(a,b,A-.616,D-.616,.007,.608,.608,trim)
              span(a,b,A-.549,D-.549,.034,.453,.453,walnut)
              if(near){
                 span(a,b,A-.169,D-.169,.048,.039,.039,steel)
                 span(a,b,A-.595,D-.595,.05,.038,.038,0xac936d)
                 if(face&&j<12&&j%3===0)span(a+.086,b-.086,A-.409,D-.409,.056,.026,.026,light)
              }
              const topA=Math.max(y+.045,A-.608),topB=Math.max(y+.045,D-.608)
              // No full-height panes at the tip where the roof meets the plaza.
              const glassy=topB>y+.489&&topA>y+.389
              span(a,b,y,y,-.147,topA-y,topB-y,glassy&&near?glass:bronzeGlass)
              if(street||!horizontal)span(a,b,-5.239,-5.239,-.118,4.672,4.672,street&&near?bronzeGlass:stone)
              if(near){
                 const bottom=street?-5.052:face?y:-4.738
                 box(a,(A+bottom-.539)*.5,-.129,.067,A-bottom-.519,.189,0x3a3834)
                 box(a,(A+bottom-.521)*.5,-.018,.027,A-bottom-.517,.019,steel)
                 if(glassy&&Math.min(topA,topB)>2.26)box((a+b)*.5,2.197,-.112,b-a,.071,.142,trim)
              }
              if(face&&j===steps-1)continue
              span(a,b,A,D,-.054,.121,.121,steel)
              if(!near)continue
              span(a,b,A+.123,D+.123,-.061,1.027,1.027,glass)
              rod(a,A+.049,-.069,a,A+1.153,-.069,.023,steel,5)
              rod(a,A+1.153,-.069,b,D+1.153,-.069,.022,steel,5)
              box(a,A+.214,-.057,.062,.124,.037,trim)
           }
           if(face){
              box(-14.018,2.686,-.072,8.476,.979,.211,trim)
              northSign(0,-14.018,2.831,.046,5.842,.397,m)
              northSign(1,-14.018,2.431,.049,2.961,.252,m)
              if(near)for(let d of both){
                 box(-14.018+d*3.762,1.249,-.073,.087,3.358,.189,trim)
                 box(-14.018+d*1.016,1.028,-.058,.066,2.93,.122,trim)
                 box(-14.018+d*.083,.739,.028,.039,1.183,.044,steel)
              }
           }
           if(street){
              box(0,-.475,-.033,w,.27,.294,steel)
              box(4.3,-1.091,.191,8.101,.831,.75,trim)
              northSign(0,4.3,-1.014,.579,4.725,.419,m)
              northSign(1,4.3,-1.351,.578,2.615,.155,m)
              if(near)for(let j=0;j<11;j++)box(j*3.92-19.6,-.649,.029,3.66,.054,.055,light)
           }
        })
      }
   }
   function ristorante(m){
      const [x,z,X,Z]=pavilion,grade=deck(Z)-.105,a=(x+X)*.5,b=(z+Z)*.5
      const elm=0x835539,ink=0x35312f,table=0xebe2cc
      box(a,grade-.117,b,X-x-.174,.23,Z-z-.073,0x855d43)
      box(a,-3.017,b,X-x-.617,4.67,Z-z-.648,ink)
      // The kitchen beneath the saddle separates two dining rooms.
      box(a+.779,grade+.955,b,10.28,1.918,6.321,0x594537)
      box(a+.767,grade+1.093,b,10.781,.129,6.957,0x9b9689)
      box(a+.736,grade+2.144,b,10.639,.319,6.701,0x6b5342)
      if(!near)return
      for(let side of both){
         for(let j=0;j<11;j++){
            const u=a-3.97+j*.939,v=b+side*3.262
            box(u,grade+1.613,v,.042,1.08,.044,ink)
            if(j%2===0)box(u+.403,grade+1.395,v,.616,.478,.326,m.steel)
            box(u+.373,grade+1.934,v,.811,.059,.181,light)
         }
      }
      for(let j=0;j<10;j++)for(let side of both){
         const u=x+3.184+j*4.147,v=side>0?Z-2.412:z+2.378
         if(lawn(u,v)<2.296||side>0&&Math.abs(u+83.34)<2.37)continue
         G(u,grade,v,j*.073,()=>{
            rod(0,.035,0,0,.081,0,.33,ink,10)
            rod(0,.063,0,0,.764,0,.074,ink,8)
            rod(0,.731,0,0,.795,0,.576,table,14)
            rod(0,.802,0,0,.967,0,.064,0xb57947,8)
            rod(0,.968,0,0,1.112,0,.083,light,8)
            for(let d of both){
               const X=d*.84
               rod(d*.413,.794,.023,d*.413,.822,.023,.131,table,9)
               box(X,.459,0,.447,.087,.423,elm)
               box(d*1.046,.68,0,.073,.507,.492,elm)
               for(let i of both)box(d*.861,.224,.181*i,.275,.447,.055,ink)
               if((j+d+side*2)%3===0)person(X,0,-d*pi/2,.012,.488)
            }
         })
      }
   }
   function theater(m){
      // Glass lobby facing the pool, a deep travertine attic, then the
      // close metal blades of the terrace level. The survey mass remains
      // behind the assembly, including the Amsterdam Avenue street edge.
      const metal=0x635d58,edge=0xa6947e
      G(-101.889,0,-74.981,pi/2,()=>{
         const w=60.38,depth=5.119
         box(0,9.385,.012,w,27.984,.313,stone)
         box(0,1.992,.247,w-.132,7.317,.304,0x3f3734)
         box(0,5.526,depth*.5,w+.686,.638,depth,stone)
         box(0,5.201,depth*.5,w+.304,.099,depth-.109,0xa98963)
         box(0,8.643,depth*.5,w+.336,5.682,depth-.134,stone)
         box(0,11.651,depth*.5,w+.415,.406,depth+.087,stone)
         box(0,11.371,depth-.034,w+.361,.133,.142,0x6b635b)
         box(0,12.241,.216,w-.479,1.143,.47,metal)
         box(0,17.598,.431,w-.528,9.646,.529,0x544d4a)
         box(0,22.684,.411,w-.339,.42,.868,metal)
         for(let j=0;j<8;j++){
            const x=(j-3.5)*7.52,d=7.52
            box(x,1.521,.458,d-.014,7.155,.108,bronzeGlass)
            box(x,17.611,.778,d-.068,9.354,.118,bronzeGlass)
            box(x,2.947,.523,d-.046,.145,.165,metal)
            box(x,4.963,.556,d-.062,.226,.159,metal)
            if(!near)continue
            for(let i=0;i<4;i++){
               const q=x+(i-1.5)*1.88
               box(q,2.383,.542,.092,5.316,.155,0x453d38)
               box(q,1.267,.628,.033,3.026,.025,edge)
               box(q,17.589,.941,.067,9.337,.232,metal)
               box(q,5.117,1.931,.139,.052,.139,light)
               box(q,5.117,4.336,.168,.052,.168,light)
            }
            for(let i=0;i<11;i++){
               const q=x+(i-5)*d/11
               box(q,17.564,1.264,.109,9.326,.724,edge,-.404)
               box(q-.117,17.564,1.593,.064,9.341,.081,0x67605b)
            }
            for(let h of [13.086,15.657,18.463,21.884])box(x,h,.924,d-.041,.112,.204,metal)
            for(let i=0;i<5;i++)box(x+(i-2)*1.489,8.614,depth-.056,.033,5.358,.051,0x968c81)
            if(j===1||j===4||j===6){
               poster(j,x,2.071,.783,2.28,3.796)
               box(x,4.199,.845,2.384,.071,.255,edge)
            }else{
               for(let i of both){
                  box(x+i*1.17,1.162,.691,.077,3.46,.14,edge)
                  box(x+i*.106,1.051,.771,.043,1.142,.068,0xaaa295)
               }
               box(x,2.904,.731,2.392,.073,.177,edge)
            }
         }
         for(let x of housePiers){
            box(x,1.765,4.077,.841,6.833,.93,stone)
            box(x,.036,4.069,.94,1.317,1.019,0x908374)
            if(near)box(x,2.657,4.566,.179,1.354,.053,light)
         }
         if(!near)return
         for(let j of [-1,1]){
            const x=j*14.337
            box(x,5.785,5.191,24.988,1.269,.185,0x303236)
            northSign(j<0?4:2,x,5.798,5.304,j<0?21.628:16.613,.618,m)
         }
         box(9.402,3.99,.864,11.596,.703,.318,0x383333)
         northSign(3,9.402,3.997,1.037,9.847,.353,m)
         box(0,13.811,1.691,15.938,.856,.273,0x463d39)
         northSign(7,0,13.816,1.843,11.491,.453,m)
      })
   }
   function plaza(){
     box(-10.35,-drop/2,0,104.7,drop,70,pave)
     if(!far){
        const step=stair/10
        for(let i=0;i<10;i++){
          const h=(10-i)*drop/10
          box(42+(i+.5)*step,-drop+h/2,0,step,h,51.8,pave)
          if(near){
            box(42+(i+1)*step,-drop+h-.079,0,.012,.082,50.8,ash)
            for(let j=-3;j<=3;j++)box(42+(i+1)*step+.009,-drop+h-.079,j*7.21,.018,.032,5.55,light)
          }
        }
        for(let i=-2.5;i<=2.5;i++){
           const z=i*7.2
           rod(42.12,.9,z,47.2,.9-drop,z,.041,bronze)
           if(near)for(let j=0;j<=4;j++)rod(42.12+j*1.27,-drop*.25*j,z,42.12+j*1.27,.9-drop*.25*j,z,.036,bronze)
        }
        for(const s of both){
           const low=s<0?-29.51:-62.7
           patch([[low,0,s*35],[42,0,s*35],[42,-drop,s*40.3],[low,-drop,s*40.3]],fawn)
           patch([[42,0,s*25.9],[42,0,s*35],[47.3,-drop,s*35],[47.3,-drop,s*25.9]],ash)
           patch([[42,0,s*35],[47.3,-drop,s*35],[47.3,-drop,s*40.3],[42,-drop,s*40.3]],ash)
           if(s>0){
             patch([[-62.7,0,s*25.86],[-62.7,0,s*35],[-68,-drop,s*35],[-68,-drop,s*25.86]],fawn)
             patch([[-62.7,0,s*35],[-68,-drop,s*35],[-68,-drop,s*40.3],[-62.7,-drop,s*40.3]],fawn)
           }
        }
        marbleCompass()
        if(near)phases(k,function cases(){for(const s of both){
          for(const x of [-50.55,-36.8,34.7])bench(x,s*23.65)
          for(let j=0;j<3;j++){
             const z=s*caseLine[j]
             for(let x of [-31.8,30.45])G(x,0,z,pi/2,()=>plazaCase(j,s,x>0))
          }
        }})
     }
   }
   // The metal coping is one welded ring. Its drain sits in the gap
   // between the basin and the first course of limestone. The blades
   // carrying the rim sweep back toward the water instead of solid legs.
   function fountainSupport(){
      const dark=0x212328,lip=0x47444a
      const sections=[[.031,.065,6.112,6.423],[.031,.136,6.137,6.391],
         [.033,.358,6.033,6.26],[.039,.414,5.948,6.371]]
      for(let i=1;i<sections.length;i++){
         const [a,y,p,q]=sections[i-1],[b,h,r,s]=sections[i]
         patch([[-a,y,p],[a,y,p],[b,h,r],[-b,h,r]],dark)
         patch([[a,y,q],[-a,y,q],[-b,h,s],[b,h,s]],dark)
         for(let d of both)patch([[a*d,y,q],[a*d,y,p],[b*d,h,r],[b*d,h,s]],lip)
      }
      box(0,.414,6.17,.176,.032,.419,dark)
      box(0,.067,6.259,.191,.035,.394,dark)
      for(let d of both)box(d*.066,.094,6.374,.025,.027,.032,0x777276)
   }
   function fountainVisitors(){
      // Seating at the fountain keeps three metres free to the nearest
      // moving lane. The six long outer benches use CitySeating's seats.
      const parent=k.parent?.userData,frame=k.frame?.().elements
      if(!parent||!frame)return
      const guests=parent.diners??=[],r=6.264
      function rest(a,side=0){
         const x=r*sin(a),z=r*cos(a),turn=a+side*.146
         guests.push([frame[12]+frame[0]*x+frame[8]*z,frame[14]+frame[2]*x+frame[10]*z,
           Math.atan2(frame[8],frame[10])+turn,frame[13]+.014,.621,false,.114*side,!!side])
      }
      for(const a of [.654,1.946,-2.614,-1.341]){
         rest(a-.071,1)
         rest(a+.071,-1)
      }
      rest(2.917)
      rest(-.491)
   }
   function fountain(){
      const n=near?108:far?20:40
      if(far){rod(0,.023,0,0,.049,0,6.356,0x4e6971,n);return}
      const water=window.PlazaWater(k,b,'revson')
      // Fixtures sit beneath the two rings of spray. Give the ground and
      // nearby figures a broad reflected glow, with no separate halo.
      if(k.night)for(let i=0;i<10;i++){
         const a=i*tau/10
         k.night.light(4.729*sin(a),1.801,4.729*cos(a),0xc8e3ff,.648,'wash')
      }
      water.disk(6.468,.05,n)
      ring(6.466,6.479,.044,.056,coping,n)
      ring(6.479,6.512,.056,.042,coping,n)
      ring(6.512,6.603,.042,.027,coping,n)
      ring(6.603,6.641,.027,.022,coping,n)
      ring(6.641,6.641,.022,.012,coping,n)
      const sections=[[6.475,6.475,.426,.618],[6.475,6.45,.618,.635],[6.45,5.866,.635,.635],[5.866,5.847,.635,.616],[5.847,5.847,.616,.426],[5.847,6.475,.426,.426]]
      for(const [r,R,y,H] of sections)ring(r,R,y,H,coping,n)
      if(near)phases(k,function supportLeaves(){
         for(let i=0;i<18;i++)G(0,0,0,i*tau/18,fountainSupport)
         fountainVisitors()
      })
      else for(let j=0;j<18;j++)G(0,0,0,j*tau/18,()=>box(0,.231,6.19,.071,.431,.293,0x141419,0,.16))
      if(near)for(let i=0;i<48;i++)G(0,0,0,i*tau/48,()=>{
         box(0,.053,4.729,.207,.017,.15,0x777674)
         box(0,.053,2.617,.122,.017,.119,0x777674)
      })
      phases(k,function jets(){water.jets(near)})
      if(near)phases(k,function nozzles(){for(let [r,count] of [[1,64],[2.49,112],[4.89,177]]){
        for(let i=0;i<count;i++){
          const a=i*tau/count
          const x=cos(a)*r,z=sin(a)*r
          rod(x,.046,z,x,.071,z,r===1?.043:.049,0x585756,4)
        }
      }})
   }
   function person(x,z,turn,y=.014,h=0,role=null){
      if(!k.frame||!k.parent?.userData)return
      const a=k.frame().elements
      const people=k.parent.userData.bistro??=[]
      people.push([a[12]+a[0]*x+a[8]*z,a[14]+a[2]*x+a[10]*z,Math.atan2(a[8],a[10])+turn,a[13]+y,h,false,.03,true,role])
   }
   function lefrak(){
     // Preserve the main sightline and keep the full 3.3 m doorway clear.
     const plaster=0xf7edda,oak=0x966436
     box(0,-.051,-12.48,28.46,.111,13.32,pave)
     box(0,4.164,-12.45,28.47,.237,13.29,plaster)
     patch([[-14.19,4.043,-6.073],[14.19,4.043,-6.073],[14.19,4.043,-19.075],[-14.19,4.043,-19.075]],0xe8dfcf)
     box(0,2.088,-19.23,28.6,4.165,.211,oak)
     box(0,1.976,-19.054,15.41,3.956,.177,iron)
     panel(0,2.08,-18.948,15.24,3.469,digital)
     for(let s of both){
       box(14.28*s,2.087,-12.487,.216,4.166,13.196,oak)
       for(let i=0;i<14;i++){
         box(s*(7.84+i*.458),2.056,-19.087,.027,4.027,.027,bronze)
         box(s*14.136,2.056,-6.404-i*.945,.074,4.044,.052,0x453124)
       }
       for(let i=0;i<3;i++)G(s*14.129,0,-10.1-i*2.71,-s*pi/2,()=>poster(3+i,0,1.77,.025,1.176,1.9))
       box(s*10.92,.542,-16.769,4.09,1.056,1.013,oak)
       box(s*10.92,1.063,-16.769,4.203,.118,1.149,stone)
       box(s*10.94,.603,-16.252,3.821,.671,.061,0x40291d)
       sign(s===1?11:7,s*10.94,.643,-16.217,1.77,.193)
       for(let i of [-.96,.96]){
         box(s*10.92+i,1.319,-16.901,.583,.411,.068,iron,-i*.1,-.16)
         box(s*10.92+i,1.161,-16.916,.047,.28,.088,ash)
       }
       person(s*11.491,-17.763,0,.01,0,'clerk')
       person(s*6.56,-16.165,-s*2.95)
     }
     // Splayed supports framing a floating elliptical plaster canopy.
     for(const [x,z] of piers){
       const u=z+front
       const pillar=new T.CylinderGeometry(1.13,.733,3.716,20)
       k.add(pillar.translate(x,1.891,u),plaster)
       rod(x,.003,u,x,.147,u,.748,bronze,20)
       if(x>0)person(x+1.58,u-1.55,-2.58)
     }
     for(let i=0;i<40;i++){
       const a=i*tau/40,b=(i+1)*tau/40
       const pt=(u,h,t)=>[7.56*sin(u)*t,h,-13.1+4.43*cos(u)*t]
       patch([pt(a,3.56,1),pt(b,3.56,1),pt(b,4.059,1.033),pt(a,4.059,1.033)],plaster)
       patch([pt(a,3.56,.81),pt(b,3.56,.81),pt(b,3.56,1),pt(a,3.56,1)],plaster)
       patch([pt(a,3.56,.81),pt(b,3.56,.81),pt(b,4.062,.763),pt(a,4.062,.763)],0xb59468)
       patch([pt(a,3.545,.849),pt(b,3.545,.849),pt(b,3.545,.863),pt(a,3.545,.863)],light)
     }
     for(let j=-2;j<2;j++){
       const i=j+2,a=j*.36,b=(j+1)*.36
       const pt=(u,h)=>[7.853*sin(u),h,-13.1+4.611*cos(u)]
       patch([pt(a,3.658),pt(b,3.658),pt(b,3.858),pt(a,3.858)],ink,[i/4,.125,(i+1)/4,.125,(i+1)/4,.1875,i/4,.1875])
     }
     for(let j=-8;j<=8;j++)for(let i=0;i<7;i++){
       const x=j*1.577,z=-7.225-i*1.738
       if(abs(x)<.2&&i%2)continue
       rod(x,4.026,z,x,4.063,z,.103,light,7)
     }
     for(const [x,z] of ottomans){
       rod(x,.069,z+front,x,.389,z+front,.789,0xb5692d,20)
       rod(x,.381,z+front,x,.462,z+front,.79,0xd2893c,20)
       rod(x,.009,z+front,x,.079,z+front,.728,bronze,16)
       person(x-.06,z+front-.29,pi,.009,.46)
     }
     for(let s of both){
       box(s*8.444,2.123,-8.063,.786,4.25,.691,plaster)
       poster(3+(s+1),s*8.444,1.911,-7.64,.763,2.519)
     }
     phases(k,function sitting(){for(const [x,z] of chairs)G(x,0,z+front,x>0?-.278:.173,()=>{
       box(0,.015,0,3.52,.019,3.074,0x394761)
       for(let i=-11;i<=11;i++)box(.149*i,.026,0,.019,.004,3.061,i%3?0x7b8797:0x566884)
       for(let i=-9;i<=9;i++)box(0,.028,.157*i,3.47,.005,.021,i%4?0x536785:0x758395)
       for(let i=-2;i<=2;i++){
         G(0,0,-.21,.557*i,()=>{
           const cloth=i%2?0xa39c42:0x554844
           box(0,.358,1.116,.601,.163,.651,cloth)
           box(0,.64,1.388,.613,.541,.113,cloth,0,.145)
           for(const s of both){
              box(.288*s,.533,1.105,.051,.294,.491,cloth,0,.25)
              for(let t of both)box(.238*s,.16,1.105+t*.239,.026,.253,.026,bronze)
           }
           if(i%2===0)for(let t=-4;t<=4;t++){
              const dye=[0xecdfc9,0x6d4e39,0x465a6b,0xc39666,0x839e93][(t+4)%5]
              box(.066*t,.642,1.448,.031,.527,.012,dye,0,.145)
           }
         })
       }
       rod(0,.041,-.332,0,.531,-.332,.051,iron,6)
       rod(0,.53,-.332,0,.589,-.332,.481,0x715339,16)
       person(.079,.689,pi,.028,.423)
       if(x>0)person(-.886,.369,-2.55,.027,.425)
     })})
   }
   function entryLights(){
     const Z=-6.077
     // Clear paired leaves along the outward swing with sidelights.
     for(let s of both){
       for(let z of [.044,1.273])box(1.684*s,1.452,Z+z,.129,2.909,.099,bronze)
       G(1.684*s,0,Z+.651,s*pi/2,()=>{
         panel(0,1.452,.079,1.233,2.761,glass)
         rod(.42,.796,.128,.42,1.82,.128,.023,brass,7)
         for(let h of [.822,1.786])box(.42,h,.064,.052,.051,.144,brass)
       })
       panel(s*8.017,1.549,Z,12.45,3.097,glass)
       for(let i=0;i<=8;i++){
         const u=(1.778+i*1.55)*s
         box(u,1.565,Z,.079,3.13,.103,bronze)
         box(u,1.58,Z+.061,.033,3.158,.023,brass)
       }
       box(s*8.012,.102,Z,12.43,.205,.117,bronze)
       box(s*8.012,1.065,Z,12.43,.058,.111,brass)
       for(let j=0;j<2;j++){
         const u=s*(17.65+j*6.973)
         entry(u,Z+.081,4,j===0?6:7)
       }
       box(s*21.825,2.159,Z-.335,15.193,4.311,.41,stone)
     }
     box(0,3.121,Z,28.488,.156,.17,brass)
     panel(0,3.762,Z,28.469,1.22,glass)
     for(let j=-4;j<=4;j++)box(j*3.505,3.744,Z,.056,1.281,.07,bronze)
     box(0,4.236,Z,28.45,.394,.271,stone)
     sign(15,0,3.732,Z+.061,3.124,.224)
   }
   function approach(){
     if(far)return
     const y0=(k.height?.(b.x,b.z)??0)+Y
     const grade=(x,z)=>(k.height?.(b.x+x*cos(b.ry)+z*sin(b.ry),b.z-x*sin(b.ry)+z*cos(b.ry))??Y)-y0
     // Never depend on tile availability. The elevation sampler is global.
     function skirt(x,z,X,Z,w){
       const n=Math.ceil(abs(Z-z)/2)
       for(let i=0;i<n;i++){
          const a=z+(Z-z)*i/n,c=z+(Z-z)*(i+1)/n
          const p=(u,v)=>[u,grade(u,v)+w,v]
          patch([p(x,a),p(X,a),p(X,c),p(x,c)],pave,[x,a,X,a,X,c,x,c])
       }
     }
     skirt(47.26,-34.9,56.31,34.9,-.138)
     skirt(29.49,-103.8,44.431,-40.272,-.121)
     skirt(29.49,40.272,44.431,103.8,-.121)
     if(near){
       for(let x of [47.41,51.33,55.795])box(x,-Y-.132,0,.143,.014,68.925,0x817a72)
       for(let s of both)for(let i=0;i<5;i++){
         const z=s*(28.3+i*1.42)
         rod(55.17,-Y-.138,z,55.17,-Y+.79,z,.107,ash,10)
         rod(55.17,-Y+.62,z,55.17,-Y+.699,z,.11,iron,10)
       }
     }
   }
   function avenue(s){
     // Columbus Avenue bays and the studio windows on both street sides.
     G(s*29.566,0,0,s*pi/2,()=>{
       for(let j=0;j<11;j++){
         const x=(9.43+j*6.622)*s,d=6.622
         const low=-1.301
         box(x-s*d*.5,10.246,-.02,.851,23.22,.534,stone)
         box(x,-3.56,-.146,d-.014,4.53,.631,stone)
         box(x,4.525,-.031,d-.01,1.269,.488,stone)
         box(x,21.649,-.012,d-.008,1.531,.428,stone)
         const active=s>0&&j>=9
         if(!active)panel(x,1.239,.151,5.799,5.168,bronzeGlass)
         else panel(x,1.295,-.057,5.806,5.199,glass)
         panel(x,12.966,.132,5.837,15.861,bronzeGlass)
         for(let i=0;i<4;i++)box(x,5.835+i*4.028,.168,5.789,.149,.178,bronze)
         if(!near)continue
         for(let i of [-1,1]){
           box(x+i*1.57,9.99,.193,.093,22.537,.091,0x635849)
           box(x+i*2.772,10.013,.167,.15,22.47,.171,ash)
         }
         box(x,2.668,.196,5.707,.092,.149,0x554738)
         box(x,low,.191,5.751,.114,.178,ash)
         if(s===1&&j===9)sign(14,x,4.431,.241,3.914,.354)
         if(s===1&&j===3)sign(11,x,4.434,.239,4.069,.335)
       }
     })
   }
   function geffenStreet(){
     // Local z=-79.12 faces West 65th. The nine bays are two glazed
     // corners and seven channels for the revolving public art display.
     G(0,0,-79.12,pi,()=>{
       for(let j=-4;j<=4;j++){
         const x=j*6.418,r=j+3
         if(abs(j)<4){
           const u=(r+.023)/7,U=(r+.975)/7
           panel(x,13.23,-.414,5.199,16.33,mural,u,.202,U,.996)
           panel(x,1.414,-.414,4.615,4.221,mural,u,.006,U,.196)
         }else{
           panel(x,13.17,-.131,5.213,16.28,glass)
           for(let h=5.14;h<21;h+=3.95){
             box(x,h,-.114,5.263,.115,.111,bronze)
             box(x,h-.14,-2.586,5.363,.273,4.79,0x8d7156)
             if(near)for(const d of [-1,1])box(x+1.411*d,h-.32,-2.412,1.178,.052,.183,light)
           }
           panel(x,1.302,-.125,5.307,5.227,glass)
           for(let p=-1;p<=1;p++)box(x+p*1.756,10.22,-.106,.079,22.729,.078,bronze)
         }
         box(x,4.299,-.439,5.525,1.397,1.102,stone)
         box(x,21.818,-.303,5.971,.853,.811,stone)
         for(let s of both){
           box(x+s*2.558,13.254,-.297,.078,16.175,.213,bronze)
           box(x+s*2.456,1.424,-.292,.093,4.462,.198,bronze)
         }
       }
       for(let j=-4.5;j<=4.5;j++){
         const x=j*6.418
         box(x,10.314,-.342,1.211,23.416,1.051,stone)
         if(near)box(x,10.224,.189,.432,23.049,.064,stone)
       }
       box(0,-2.832,-.313,59.134,2.98,.912,stone)
     })
     // The studio is set down relative to the plaza. Horizontal lines
     // on the rear acoustic wall continue behind the chairs and piano.
     box(22.796,-1.417,-71.775,13.643,.199,14.321,granite)
     box(22.443,1.345,-64.422,13.929,5.834,.213,0x524537)
     box(16.171,1.348,-71.751,.144,5.833,14.276,0x615548)
     box(22.451,4.052,-71.683,13.812,.289,14.374,iron)
     if(!near)return
     for(let j=0;j<19;j++)box(16.271,-.831+j*.237,-71.68,.144,.061,12.954,j%5===0?light:ash)
     for(let j=0;j<6;j++){
       const z=-65.193-j*2.421
       box(22.313,3.918,z,13.317,.242,.19,iron)
       for(let i=0;i<5;i++){
         const x=17.861+i*2.373
         box(x,3.633,z,.322,.344,.337,0x16161a)
         box(x,3.453,z,.24,.05,.241,light)
       }
     }
     for(let i=0;i<5;i++)for(let j=0;j<4;j++)G(23.125+.89*i,-1.316,-71.632+1.081*j,-pi/2,()=>{
       box(0,.473,0,.509,.078,.474,0x292935);box(0,.72,-.207,.491,.377,.071,0x242432)
       for(let s of both)box(s*.197,.247,0,.038,.457,.143,0x68544b)
     })
     box(19.701,-.412,-73.49,2.351,.233,1.52,iron)
     box(20.061,.193,-73.463,2.283,.072,1.491,0x161618,.11,0,.468)
     for(let d of [-1,1])for(let s of both)box(19.701+d,-.913,-73.49+s*.56,.093,.829,.093,iron)
     for(let x of [21,22.66,24.2]){
       rod(x,-1.321,-73.747,x,.149,-73.747,.021,iron,5)
       box(x,.076,-73.744,.518,.383,.041,iron,.126,.31)
     }
     person(21.79,-73.229,1.492,-1.316)
     person(23.56,-74.13,1.641,-1.316)
     for(let j=0;j<3;j++)person(23.125+j*.89,-71.632+j*1.081,-1.579,-1.316,.512)
   }
   function entry(x,z,n,j){
      const pitch=1.495,w=n*pitch
      box(x,2.092,z-.142,w+.224,4.184,.152,bronze)
      panel(x,1.707,z-.053,w,3.24,0x554c42)
      for(let i=0;i<n;i++){
         const u=x+(i-(n-1)/2)*pitch
         panel(u,1.47,z,pitch-.084,2.743,bronzeGlass)
         box(u,1.44,z+.01,pitch-.096,.137,.051,bronze)
         box(u,.11,z+.028,pitch,.22,.09,ash)
         box(u-pitch/2,1.565,z+.013,.057,3.13,.097,brass)
         const p=u+pitch*.398*(i%2?-1:1)
         rod(p,.72,z+.144,p,1.92,z+.144,.023,brass,6)
         for(const h of [.728,1.91])box(p,h,z+.079,.048,.044,.122,brass)
      }
      box(x+w/2,1.565,z+.013,.058,3.13,.098,brass)
      box(x,3.07,z+.012,w+.09,.084,.098,brass)
      sign(j,x,3.678,z-.045,j===7?1.76:2.55,.22)
      box(x,4.114,z+.165,w+.284,.077,.52,bronze)
      box(x,4.073,z+.217,w-.05,.013,.046,light)
   }
   function lobby(isMet,isKoch,width,H,Z){
      const counter=Z-10.8,upper=H-5.6
      const foyer=!isMet&&!isKoch&&near
      if(!foyer)box(0,1.495,Z-.59,width,6.45,1,0x695e53)
      box(0,H*.5+(foyer?2.11:0),counter,width,H-(foyer?4.22:0),.8,isKoch?0x674023:isMet?0x331718:0x8a582f)
      if(!near){
         box(0,H*.5,Z-.03,width,H,.216,0x3f464b)
         if(!far)for(let j=-5;j<=5;j++)box(j*width/12,H*.5,Z+.07,.146,H,.21,bronze)
         return
      }
      // Stage each entrance bank independently on a drive-by. All jobs
      // remain in the current hall's captured frame and material order.
      if(foyer)phases(k,entryLights)
      else for(let j=-2;j<=2;j++)phases(k,function vestibule(){
         entry(j*(isMet?10.1:10.52),Z+.12,4,j===0?5:j===2?7:6)
      })
      phases(k,function balconyLevels(){
        if(!foyer)for(let i=-1.5;i<=1.5;i++){
           const x=i*(isMet?10.1:10.52)
           box(x,2.143,Z-.051,2.887,4.286,.156,bronzeGlass)
           for(let s of both)box(x+s*.682,2.216,Z+.04,.034,4.432,.076,bronze)
           box(x,2.99,Z+.041,2.889,.068,.089,brass)
        }
        const levels=isMet?[8.5,13.7,19.23]:[9.45,14.32,18.5]
        for(let i=0;i<levels.length;i++){
           const y=levels[i],w=isMet?28:54
           box(0,y,counter+2.65,w,.708,5.3,isMet?0x632d21:0xa76c36)
           box(0,y-.25,counter+5.34,w,.205,.17,brass)
           box(0,y+.86,counter+5.32,w,.057,.09,brass)
           for(let j=-6;j<=6;j++)box(j*w/12,y+.587,counter+5.32,.05,.63,.07,bronze)
           box(0,y-.376,counter+4.92,w*.95,.038,.14,light)
        }
        if(isMet){
          for(const s of both){
            const u=s===1?.5:0
            panel(19.657*s,15.11,counter+1,10.12,12.376,canvases||screen,
              u+.003,canvases?.003:.624,u+(canvases?.497:.247),.997)
          }
        }else for(let i=-14;i<=14;i++){
          const x=i*1.824
          box(x,H*.5+(foyer?2.113:0),counter+.48,.321,H-(foyer?4.226:0),.214,i%3?0x784125:0xb88b54)
        }
      },function windowWall(){
        panel(0,4.715+upper/2,Z,width,upper,glass)
        for(let j=-9;j<=9;j++){
           box(j*2.44,4.508,Z+.048,1.918,.023,.141,light)
           box(j*2.44,4.35,Z+.021,.055,.277,.095,brass)
        }
        const n=isMet?20:24
        for(let j=0;j<=n;j++){
           const x=(j-n/2)*width/n
           box(x,H/2+2.2,Z+.085,j%2?.069:.14,H-4.4,.188,bronze)
        }
        for(let i=0;i<=6;i++)box(0,4.715+i*upper/6,Z+.112,width,.159,.161,bronze)
        if(!isKoch)phases(k,function chandeliers(){for(let j=-2;j<=2;j++){
           const x=j*9.42,y=isMet?15+1.9*(j%2):13.34
           rod(x,y,Z-3.64,x,H-.087,Z-3.64,.044,iron,6)
           if(isMet){
             for(let i=0;i<26;i++){
               const a=i*2.4,r=.57+.72*R(),v=2*R()-1
               const X=x+sin(a)*r,Y=y+v*1.31,D=Z-3.64+cos(a)*r
               rod(x,y,Z-3.64,X,Y,D,.027,brass,4)
               box(X,Y,D,.127,.142,.132,light,a,a)
             }
           }else{
              for(let i=0;i<8;i++)box(x+i*.29-1,y+.425*sin(i+j),Z-3.64,.118,1.373,.118,light)
           }
        }})
      })
   }
   function roofing(w,d,h,x,z){
      box(x,h+.084,z,w-.052,.19,d-.063,roof)
      if(far)return
      for(const s of both){
         box(x+s*(w/2-.12),h+.31,z,.226,.621,d,ash)
         box(x,h+.31,z+s*(d/2-.128),w,.621,.239,ash)
      }
      if(near){
         for(let j=-2;j<=2;j++){
            const X=x+w*.294,Z=z+.131*d*j
            box(X,h+.495,Z,3.71,.991,2.28,ash)
            for(const s of both)rod(X+s*.785,h+.971,Z,X+s*.785,h+1.11,Z,.66,bronze,12)
            box(X-2.37,h+.416,Z,1.12,.652,.784,ash)
         }
      }
   }
   // An original gilded fanfare on the terrace. Folded strips gather at
   // a narrow foot and splay out into the light. One brass batch.
   function fanfare(){
      const P=[],C=[],I=[]
      for(let j=0;j<16;j++){
         const a=j*2.39996,turn=j%2?1:-1,h=2.09+.64*cos(j*2.13)
         for(let i=0;i<=11;i++){
            const u=i/11,t=a+turn*(u*.69+.193*sin(7*u+a))
            const r=.141+(.611+.241*sin(a))*sin(2.18*u)+u*.13
            const w=.064+.122*sin(3.1*u)+.036*sin(a*2.88+u*5)
            const rise=h*u+.12*u*sin(10*u+2*a),x=r*cos(t),z=-.421+.71*r*sin(t)
            const base=P.length/3
            for(let f=0;f<3;f++){
               const b=f*tau/3+u*3.93+a
               P.push(x+w*cos(b),6.48+rise+.044*cos(b+t),z+w*sin(b))
               const g=.426+.97*(.5+.5*sin(b*3.3+a+34*u))**2
               C.push(g*4.14,g*4.29,g*3.113)
               if(i>0){
                  const m=base+f,n=base+(f+1)%3
                  I.push(m-3,n-3,n,m-3,n,m)
               }
            }
            if(i===11)I.push(base,base+2,base+1)
         }
      }
      const mesh=new T.BufferGeometry()
      mesh.setAttribute('position',new T.Float32BufferAttribute(P,3))
      mesh.setAttribute('color',new T.Float32BufferAttribute(C,3))
      mesh.setIndex(I);k.add(mesh,brass);mesh.dispose()
   }
   function met(){
     const H=30.28,D=136.9,n=near?32:far?5:14
     const opera=near&&window.LincolnOpera
     if(opera){
       box(0,(H-7)/2,-(D+71.61)/2,51.12,H+7,D-71.61,stoneM)
       for(let s of both)box(s*24.987,(H-7)/2,-44.96,1.146,H+7,53.3,stoneM)
       box(0,29.636,-44.956,48.922,1.288,53.31,stoneM)
     }else box(0,(H-7)/2,-(D+18.31)/2,51.12,H+7,D-18.31,stoneM)
     box(-30.68,3.271,-103.85,10.24,20.54,51,stoneM)
     box(0,32.034,-84.7,48.11,3.521,96.1,stoneM)
     box(0,37.58,-98.7,32.3,9.59,42.94,stoneM)
     box(0,43.053,-111,32.18,1.6,17.79,stoneM)
     for(let i=0;i<3;i++)box(0,43.067,-81.81-7.57*i,28.16,1.61,3.937,stoneM)
     roofing(51.74,D,H,0,-D/2)
     roofing(32.19,17.68,43.862,0,-111)
     for(const s of both){
       box(s*25.38,H/2,-9.39,.975,H,17.95,stoneM)
       if(far)continue
       box(s*25.587,H/2,-71,.067,H-1,124.5,bronze)
       const count=near?136:36
       for(let j=0;j<count;j++){
         const z=-8.83-(j+.5)*124.25/count
         box(s*25.839,H/2,z,.518,H-.646,(near?.443:2.86),stone)
       }
     }
     for(let j=-2.5;j<=2.5;j++){
        const x=j*10.1
        box(x,12.374,-.885,1.21,24.75,1.77,stoneM)
        if(near){
           for(const s of both)box(x+s*.349,12.42,.026,.035,24.84,.091,ash)
           for(let h=1;h<25;h++)box(x,h,.011,1.21,.019,.031,0xaba091)
        }
     }
     box(-25.25,(H+24.814)/2,-3.54,1.21,H-24.814,7.08,stone)
     if(opera)phases(k,function operaRooms(){opera.build(k,{screen,glass,bronzeGlass,canvases})})
     else phases(k,function operaLobby(){lobby(true,false,50.2,H,-7.01)})
     phases(k,function arches(){for(let j=-2;j<=2;j++){
       const x=10.1*j,radius=4.445
       const spring=29.26-radius
       for(let i=0;i<n;i++){
          const ang=pi*i/n,A=ang+pi/n
          const x0=x-radius*cos(ang),x1=x-radius*cos(A),y0=spring+radius*sin(ang),y1=spring+radius*sin(A)
          const u=radius*ang,v=radius*A
          patch([[x0,y0,0],[x1,y1,0],[x1,H,0],[x0,H,0]],stoneM,[x0,y0,x1,y1,x1,H,x0,H])
          patch([[x0,y0,0],[x0,y0,-7.21],[x1,y1,-7.21],[x1,y1,0]],stoneM,[u,0,u,7.21,v,7.21,v,0])
          if(near){
            patch([[x0,y0,.03],[x1,y1,.03],[x1,y1+.076,.03],[x0,y0+.076,.03]],ash)
            if(i%4===0)patch([[x0,y0,.015],[x0+.023,y0,.015],[x0+.023,H,.015],[x0,H,.015]],0xa89e8e)
          }
       }
       box(x+5.05,(H+spring)/2,-3.54,1.21,H-spring,7.08,stoneM)
       if(!near)continue
       box(x,5.034,-3.575,9.101,.564,7.15,stone)
       box(x,6.27,-.57,8.98,.091,.112,bronze)
       panel(x,5.792,-.625,9,.934,glass)
       for(let i=-4;i<=4;i++)box(x+i*1.077,5.784,-.581,.044,.964,.069,bronze)
       for(const s of both){
          box(x+s*2.14,4.727,-3.485,.27,.044,.27,light)
            k.night?.light(x+s*2.14,4.576,-3.485,0xffd59e,1.084,'wash')
          if(s===1)rod(x,29.054,-3.563,x,29.272,-3.563,.211,iron,10)
       }
       if(j===0){
         box(0,5.93,-.41,1.41,1.244,1.104,stone)
         fanfare()
       }else if(abs(j)===2)sign(10,x,4.248,-6.65,6.43,.435)
     }})
   }
   function hall(koch){
     const h=koch?21.34:23,depth=79.12,w=59.14
     // Trim the solid at both street fronts for real recesses. Extend
     // all masses below the sloping streets, including low western grades.
     if(koch||far){
       box(0,(h-6)/2,-(depth+16.35)/2,w,h+6,depth-16.35,stoneM)
     }else{
       box(-6.77,8.49,-39.651,45.6,29.02,40.856,stone)
       box(22.321,8.49,-41.346,13.17,29.02,45.777,stone)
       box(-3.771,8.37,-68.45,39.818,28.74,19.835,stone)
       box(-26.118,8.37,-66.001,6.903,28.74,15.69,stone)
       box(25.997,13.303,-68.054,6.463,18.309,12.777,0x5e5b54)
       box(19.545,13.303,-69.927,6.91,18.309,16.038,0x494743)
       box(0,1.83,-22.019,31.477,7.263,5.625,stone)
       box(0,13.633,-17.813,w-.885,18.736,3.31,0x805435)
       box(0,2.087,-19.704,34.331,4.455,.976,0x60432e)
       box(0,10.774,-77.595,45.415,24.682,1.702,0x1d1920)
       box(0,-3.759,-71.359,w,4.693,14.651,stone)
     }

     box(0,h-.813,-depth/2,w,1.626,depth,stoneM)
     roofing(w,depth,h,0,-depth/2)
     const upper=koch?25.78:27.83
     box(0,(h+upper)/2,koch?-45.26:-46.69,41.88,upper-h,koch?62.45:54.34,stoneM)
     roofing(41.88,koch?62.45:54.34,upper,0,koch?-45.26:-46.69)
     if(koch){
       box(0,28.647,-68.66,24.88,5.91,17.04,stoneM)
       roofing(24.88,17.04,31.61,0,-68.66)
       for(const s of both)box(0,32.071,-68.66+s*3.068,18.79,1.08,3.506,ash)
     }
     for(const s of both){
       box(s*29.15,h/2,-11.395,.839,h,10.14,stoneM)
       if(far)continue
       if(koch)for(let j=0;j<10;j++){
          const z=-9.18-j*7.209
          box(s*29.541,h/2,z,.391,h-.103,.943,stone)
          if(near&&koch)box(s*29.661,2.31,z-3.57,.262,4.619,6.1,stone)
       }
       if(near){
          G(s*30.02,12.2,-13.4,s*pi/2,()=>poster(koch?6:4,0,0,0,7.42,13.76))
          for(let j=0;j<3;j++)G(s*29.98,0,-30.49-j*6.7,s*pi/2,()=>poster((koch?5:3)+j,0,2.239,0,1.76,3.25))
       }
     }
     box(0,4.818,-3.19,w,.806,6.3,stoneM)
     const count=koch?4:4.5,pitch=koch?7.22:6.418
     for(let j=-count;j<=count;j++){
       const x=j*pitch
       if(koch||far){
          box(x,h/2,-.75,1.31,h,1.465,stoneM)
          if(near)box(x,h/2,-.018,.042,h,.068,0xa19382)
       }else{
          // Abramovitz's concrete piers taper above and below the promenade.
          const edge=(y,r)=>[[x-r,y,-.75+r],[x+r,y,-.75+r],[x+r,y,-.75-r],[x-r,y,-.75-r]]
          const rings=[edge(0,.446),edge(4.75,.739),edge(h-1.38,.462)]
          for(let q=1;q<=2;q++)for(let i=0;i<4;i++){
             const a=rings[q-1],b=rings[q],p=(i+1)%4
             patch([a[i],a[p],b[p],b[i]],stone,[0,0,1.37,0,1.37,q===1?4.75:16.87,0,q===1?4.75:16.87])
          }
       }
       if(!near)continue
       box(x,h-1.813,-3.631,1.379,.624,6.36,stone)
       if(j<count){
          const u=x+pitch*.5
          k.night?.light(u,4.328,-3,0xffdbad,1.241,'wash')
          box(u,h-1.669,-3.771,pitch-1.33,.126,4.914,koch?0x6f4a31:0xbaa691)
          box(u,6.148,-.626,pitch-.669,.143,.217,koch?stone:bronze)
          if(!koch)panel(u,5.667,-.633,pitch-.799,.921,glass)
          for(let i=-3;i<=3;i++)box(u+i*pitch*.116,5.636,-.579,koch?.147:.046,.891,koch?.183:.05,koch?stone:bronze)
          for(let i=-2;i<=2;i++){
            box(u+i,4.374,-3,.173,.045,.173,light)
            box(u+i,h-1.757,-3.94,.11,.026,.124,light)
          }
       }
     }
     // Nested stages run after their caller. Finish the shell before
     // queuing any street rooms in both immediate and phased builds.
     function inside(){
       if(!koch&&!far){
         phases(k,geffenStreet)
         for(const s of both)phases(k,function street(){avenue(s)})
       }
       phases(k,function sideLobby(){lobby(false,koch,w-.92,h,-6.077)})
     }
     if(!near)return inside()
     if(koch){
        for(const s of [-25.27,-10.83,10.83,25.27])G(s,12.507,-2.029,0,()=>{
           for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
              const x=j*.658,y=i*.989+(j?0:.454)
              rod(x,y,-.29,x,y,.091,.351,bronze,12)
              rod(x,y,.085,x,y,.14,.249,light,12)
           }
        })
     }
     for(const s of both){
       for(let i=0;i<2;i++)poster((koch?6:4)+i,s*(24.07+i*2.532),2.099,-5.886,1.923,3.054)
       if(!koch&&s>0)poster(4,25.676,13.814,-.262,4.657,11.674)
     }
     box(0,4.828,-.02,koch?12.428:5.071,.731,.067,stone)
     sign(koch?2:12,0,4.819,.028,koch?9.48:4.231,.395)
     if(koch)sign(4,0,5.668,-5.816,12.6,.496)
     inside()
   }
   G(b.x,Y,b.z,b.ry,()=>{
      phases(k,plaza,fountain,approach,hearstPlaza,
        function metOpera(){G(-55.9,0,0,pi/2,met)},
        function geffen(){G(0,0,-front,0,()=>hall(false))},
        function koch(){G(0,0,front,pi,()=>hall(true))},
        function publicLobby(){if(near)G(0,0,-front,0,lefrak)},
        function release(){quad.dispose()})
   })
 }

 window.Landmarks ||= {}
 window.Landmarks.lincoln={plazaWalks,phased:true,phaseMid:true,label:'Lincoln Center',bins,ignoreBins:bins,north:29,lon:-73.98339447449153,lat:40.772315198310785,w:390,depth:211,h:45.5,walls,walk,build,
    init(k,b){
      if(k&&b){
        northFrame=northSurvey(k,b)
        this.groundDelta=northFrame.groundDelta
      }
      if(!window.LincolnOpera)return
      this.walls=[rectangle(-192.8,-25.86,-125.7,25.86),...walls.slice(1)]
      this.lifts=window.LincolnOpera.lifts
    },
    block(x,z,eye){return x< -62.11&&!!window.LincolnOpera?.block(x,z,eye)},
    prepareView(group,eye,site){window.LincolnOpera?.prepareView(group,eye,site)}}
})()
