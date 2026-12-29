// Saks flagship at 611 Fifth and the 623 Fifth tower. Survey frame shared
// with Rockefeller Center across the street. See research/fifthWalk.md and research/rockefeller.md.
;(()=>{
 const PI=Math.PI,{sin,cos,hypot,max,min}=Math
 const front=[[146.95,-36.71],[144.52,-33.86],[144.25,22.44],[146.7,24.99],[205.04,25.26],[205.1,17.26],[207.45,17.27],[207.7,-36.43]]
 const upper=[
 [44.3,[[166.5,-32.77],[166.53,-36.62],[146.95,-36.71],[144.52,-33.86],[144.41,-13.24],[147.46,-13.21],[147.31,21.23],[205.08,21.48],[205.1,17.26],[207.45,17.27],[207.67,-32.58]]],
 [49.8,[[147.56,-32.85],[147.31,21.23],[205.08,21.48],[205.1,17.26],[207.45,17.27],[207.67,-32.58]]],
 [53.8,[[149.66,-31.06],[149.43,19.4],[204.54,19.65],[204.57,11.52],[207.48,11.54],[207.68,-30.8]]],
 [57.5,[[195.8,-29.35],[195.73,-23.67],[189.1,-23.69],[189.07,-16.76],[174.28,-16.83],[174.18,4.73],[161.07,4.68],[161.04,12.75],[173.01,12.81],[173.01,17.02],[175.99,17.05],[175.99,15.93],[189.69,16],[189.69,17.12],[191.96,17.12],[191.92,19.58],[204.54,19.65],[204.57,11.52],[207.48,11.54],[207.68,-29.31]]],
 [59,[[189,-23.69],[189,-16.76],[174.28,-16.83],[174.16,8.47],[188.95,8.54],[188.91,11.44],[191.96,11.46],[191.92,19.58],[204.54,19.65],[204.57,11.52],[207.48,11.54],[207.62,-23.6]]],
 [62.7,[[189.1,-23.69],[188.91,11.44],[191.96,11.46],[191.92,19.58],[204.54,19.65],[204.57,11.54],[207.62,-23.6]]],
 [66.6,[[189.1,-23.69],[188.91,11.44],[207.48,11.54],[207.62,-23.6]]]]
 const annex=[[207.7,-36.44],[207.45,17.26],[231.38,17.28],[233.37,14.64],[233.37,12.31],[235.35,12.29],[235.38,5.24],[233.35,5.24],[233.34,-8.87],[235.43,-8.88],[235.57,-36.31]]
 const tower=[[209.83,-28.77],[207.66,-26.45],[207.6,-15.69],[212.69,-15.68],[212.7,-10.07],[214.77,-8.4],[214.77,-3.25],[212.48,-1.1],[212.5,4.22],[207.5,4.2],[207.45,17.26],[231.38,17.28],[233.37,14.64],[233.38,-26.22],[230.64,-28.77]]
 const crown=[[212.71,-20.18],[212.7,-10.07],[214.77,-8.4],[214.77,-3.25],[212.48,-1.1],[212.47,8.76],[230.39,8.77],[233.35,6.18],[233.35,-17.59],[230.37,-20.21]]
 const deep=0x25282a,bronze=0x5d503f,brass=0xb09562,ivory=0xd9ceb8,warm=0xc1b19a,pier=0xa79885,shade=0x827669,iron=0x484845,trim=0xdbcdb3
 const S=[-1,1]
 // Prepare the visible stone, windows and dressings independently so a
 // first visit to the avenue never waits for every canvas in one task.
 // A cancelled build may safely reuse already completed material maps.
 // The centre six windows form one seasonal presentation. Inspired by
 // the April 2025 installation, with our own seascape, boats and wardrobe.
 // A single shared painting leaves the figures and hulls fully modelled.
 function summerWindows(k,m){
    if(m.sea)return
    const {T}=k
    const map=k.tex(640,512,(g,w,h)=>{
       const r=k.rng(6112504),sea=291
       const sky=g.createLinearGradient(0,0,0,h)
       for(let [t,c] of [[0,'#527db6'],[.14,'#769acd'],[.384,'#91b4d9'],[.561,'#b3c5d1'],
                         [.569,'#8aafc4'],[.667,'#81a5b7'],[.844,'#427891'],[1,'#0c3653']])sky.addColorStop(t,c)
       g.fillStyle=sky;g.fillRect(0,0,w,h)
       for(let i=0;i<29;i++){
          const x=r()*w,y=r()*sea,u=58+r()*161
          const glow=g.createRadialGradient(x,y,1,x,y,u)
          glow.addColorStop(0,'#ffe9dd19');glow.addColorStop(1,'#f7e6f200')
          g.fillStyle=glow;g.fillRect(x-u,y-u,u*2,u*2)
       }
       // Fine parallel waves tighten towards the horizon. The broadest
       // highlights careen into the join with the polished floor.
       for(let i=0;i<1380;i++){
          const q=r(),y=sea+(h-sea)*q*q
          const length=6+q**3*(6+r()*93),x=r()*(w+112)-95,h1=.31+q**5*3.73
          g.globalAlpha=(.24+.63*r())*(.172+.826*q)
          g.fillStyle=r()>.44?'#e2f0f2':r()>.37?'#386482':'#123b5d'
          g.beginPath();g.moveTo(x,y)
          g.bezierCurveTo(x+length*.21,y-h1*1.7,x+length*.51,y+h1*.77,x+length,y-.21)
          g.quadraticCurveTo(x+length*.47,y+h1,x,y);g.fill()
       }
       g.globalAlpha=1
       g.textBaseline='middle';g.textAlign='center';g.font='bold 31px Georgia'
       g.fillStyle='#161d27';g.fillText('PRADA',503,102,132)
       const side=g.createLinearGradient(0,0,w,0)
       for(let [t,c] of [[0,'#071b36aa'],[.071,'#0825562c'],[.176,'#13234700'],[.832,'#191e4b00'],[.943,'#10145128'],[1,'#101348ab']])side.addColorStop(t,c)
       g.fillStyle=side;g.fillRect(0,0,w,h)
    })
    m.sea=new T.MeshBasicMaterial({map,color:new T.Color(1.124,1.153,1.187)})
    m.sea.userData.noShadow=true
    m.paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    m.paint.userData.noShadow=true
    m.paint.onBeforeCompile=s=>{
       const header='varying vec3 yachtN,yachtEye;\n'
       s.vertexShader=header+s.vertexShader.replace('#include <project_vertex>',`
          yachtN=normalMatrix*normal;
          yachtEye=-(modelViewMatrix*vec4(position,1.)).xyz;
          #include <project_vertex>`)
       s.fragmentShader=header+s.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 N=normalize(yachtN);
          float rim=abs(dot(N,normalize(yachtEye)));
          float top=abs(N.y);
          float flash=abs(dot(N,normalize(vec3(.087,.73,.846))));
          outgoingLight=outgoingLight*(.826+top*.15+.11*rim)
             +vec3(.873,.937,1.)*(.177*pow(flash,24.)+.053*pow(max(.0,1.-rim),2.));
          #include <opaque_fragment>`)
    }
 }
 function materials(k,near){
   const {T}=k,m=k.shared.saks??={}
   function repeat(w,h,draw,size=1,alpha=false){
     const t=k.tex(w,h,draw)
     t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/size,1/size)
     return new T.MeshStandardMaterial({map:t,roughness:.73,alphaTest:alpha?.3:0,side:alpha?T.DoubleSide:T.FrontSide})
   }
   if(!m.brick)k.phases(function ashBrick(){
     m.brick??=repeat(320,320,(c)=>{
       const r=k.rng(19240916)
       c.fillStyle='#aba191';c.fillRect(0,0,320,320)
       for(let i=0;i<32;i++)for(let j=-1;j<10;j++){
         let l=161+r()*43|0,x=32*j+(i%2)*16,y=10*i
         c.fillStyle='rgb('+l+','+(l-13)+','+(l-25)+')'
         c.fillRect(x,y,30.8,8.95)
         c.fillStyle='rgba(54,42,34,.16)';c.fillRect(x,y,30.6,1.18)
         c.fillStyle='rgba(251,244,238,.28)';c.fillRect(x,y+7.6,30.6,1.34)
       }
     },2.63)
   })
   if(!m.block)k.phases(function limestone(){
     const r=k.rng(611001)
     m.block??=repeat(320,320,c=>{
       c.fillStyle='#8c8173';c.fillRect(0,0,320,320)
       for(let i=0;i<6;i++)for(let j=-1;j<3;j++){
         let l=182+r()*19|0,x=j*320/3+i%2*160/3,y=i*320/6
         let g=c.createLinearGradient(x,y,x+8,y+53)
         g.addColorStop(0,'rgb('+l+','+(l-10)+','+(l-21)+')')
         g.addColorStop(1,'rgb('+(l+8)+','+(l-1)+','+(l-11)+')')
         c.fillStyle=g;c.fillRect(x+.43,y+.8,106,52.21)
         c.fillStyle='#e6dac9';c.fillRect(x+1,y+1.36,104,1.32)
       }
       for(let i=0;i<1300;i++){
         c.fillStyle=i%2?'#4b3b3320':'#ffffff22'
         c.fillRect(r()*320,r()*320,r()*3+1.2,1.4+r()*2)
       }
     },3.42)
   })
   if(!m.windows)k.phases(function storeSashes(){
     if(m.windows)return
     const r=k.rng(6111022)
     // Sash shadows, clerestory, alternating blinds and glimpses of
     // fittings across the paired double-hung windows.
     const windows=repeat(512,768,c=>{
       for(let i=0;i<4;i++)for(let j=0;j<6;j++){
         let x=128*i,y=128*j
         c.save();c.translate(x,y)
         let g=c.createLinearGradient(0,0,0,128)
         g.addColorStop(0,'#445665');g.addColorStop(.51,'#37414b');g.addColorStop(1,'#1e242a')
         c.fillStyle=g;c.fillRect(0,0,128,128)
         c.fillStyle=r()<.78?'#292723':'#87755b';c.fillRect(1,82,126,45)
         for(let a=0;a<3;a++){
           c.fillStyle=r()<.55?'#dbcba6':'#8e9189'
           c.fillRect(5+15*r(),13+18*a,93+r()*16,1.7)
         }
         c.fillStyle='#94afc735';c.fillRect(31+r()*30,0,36+r()*26,127)
         const lowered=r()>.64
         for(let s=0;s<2;s++){
           if(lowered||r()<.42){
             c.fillStyle=r()<.68?'#97958a':'#adaea6'
             c.fillRect(64*s,0,64,lowered?111+14*r():8+r()*86)
           }
         }
         c.fillStyle='#302d28'
         for(let y of [0,23,67,124])c.fillRect(0,y,128,3.3)
         for(let x of [0,31,62,94,125])c.fillRect(x,0,x===62?5:2.1,128)
         c.fillStyle='#b8afa1'
         for(let x of [3,33,61,68,96,124])c.fillRect(x,0,1,128)
         for(let y of [22,66,123])c.fillRect(0,y,128,1)
         c.fillStyle='#17171558';c.fillRect(1,2,126,8);c.fillRect(1,1,6,127)
         c.restore()
       }
     })
     window.CityCasement?.(k,windows,'611 Fifth',`
       vec2 st611=vec2(uvSash.x,1.-uvSash.y)*vec2(4.,6.);
       vec2 pos611=fract(st611)*128.;
       vec2 px611=max(fwidth(st611)*128.,vec2(.9));
       vec2 gap611=min(pos611,128.-pos611);
       float side611=min(abs(pos611.x-64.)-2.5,min(abs(pos611.x-32.),abs(pos611.x-95.))-1.2);
       gap611=min(gap611-2.3,vec2(side611,min(abs(pos611.y-24.5),abs(pos611.y-68.5))-1.8));
       vec2 open611=smoothstep(-.58*px611,.58*px611,gap611);
       clearSash=open611.x*open611.y*(1.-smoothstep(9.,30.,max(px611.x,px611.y)));
       batchSash=dot(floor(st611),vec2(1.,4.));
       cellSash=st611*vec2(4.,2.);`,[4,6],.813)
     m.windows=windows
   })
   // Top strip for the openwork grilles. The frieze, reliefs and flags
   // occupy the rest of this same double-sided material.
   if(!m.grille)k.phases(function metalwork(){
     m.grille??=repeat(512,512,c=>{
     c.lineWidth=5
     for(let j=0;j<8;j++){
       let x=32+j*64
       for(let [d,color] of [[0,'#322e29'],[-2,'#b79d70']]){
         c.strokeStyle=color;c.fillStyle=color
         c.fillRect(x-32,121+d,64,5)
         c.fillRect(x-32,49+d,64,6)
         c.fillRect(x-32,82+d,3,36)
         for(let t=0;t<4;t++){
           c.beginPath();c.arc(x+cos(t*PI/2)*13,87+d+sin(t*PI/2)*13,11,0,2*PI);c.stroke()
         }
         c.fillRect(x-5,21+d,10,32);c.fillRect(x-14,43+d,28,4)
         c.beginPath();c.ellipse(x,19+d,10,14,0,0,PI*2);c.fill()
         c.fillRect(x-13,5+d,26,5)
       }
     }
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     function ornament(x,y,r,type){
       for(const [dy,col]of [[1.9,'#796855'],[-1.2,'#ede0c8'],[0,'#ad9d85']]){
         c.fillStyle=col
         for(let j=0;j<type;j++){
           const a=j*2*PI/type
           c.beginPath()
           c.ellipse(x+cos(a)*r*.61,y+dy+sin(a)*r*.61,.44*r,.155*r,a,0,2*PI)
           c.fill()
         }
         c.beginPath();c.arc(x,y+dy,.206*r,0,2*PI);c.fill()
       }
     }
     rect(0,128,512,128,'#c7b7a0')
     for(let q of [134,141,242,251]){rect(0,q,512,3,'#736453');rect(0,q-2,512,2,'#ebdfc8')}
     for(let j=0;j<4;j++){
       const x=64+128*j
       ornament(x,192,34.3,12)
       for(let s of S){
         c.save()
         c.translate(x,192);c.scale(s,1)
         for(let q of [1,-1]){
           c.save();c.scale(1,q)
           for(let [d,col] of [[2,'#655343'],[-2,'#f2e6d6'],[0,'#b8a68e']]){
             c.strokeStyle=col;c.lineWidth=4;c.beginPath()
             c.moveTo(0,40+d);c.bezierCurveTo(24,41+d,43,24+d,47,d)
             c.bezierCurveTo(54,-18+d,72,14+d,56,10+d)
             c.stroke()
           }
           ornament(46,31,11,8)
           c.restore()
         }
         c.restore()
       }
     }
     rect(0,256,512,256,'#f5eee3')
     const stripe=256/13
     for(let j=0;j<13;j+=2)rect(0,256+j*stripe,512,stripe+.4,'#b42940')
     rect(0,256,209,7*stripe,'#1a3057')
     c.fillStyle='#fffbf2'
     for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
       c.beginPath()
       for(let d=0;d<10;d++){
         const r=d%2?2.76:6.36,a=d*PI/5
         c.lineTo((i+.5+(j%2)*.5)*209/6+r*sin(a),256+(j+1)*stripe*.70-r*cos(a))
       }
       c.fill()
     }
   },1,true)
   })
   if(!near)return m
   if(!m.ink)k.phases(function lettering(){
     const logos=['Saks Fifth Avenue','S A K S  &  C O M P A N Y','611','623 FIFTH AVENUE','FIFTH AVENUE','SAKS FIFTH AVENUE']
     m.ink??=new T.MeshStandardMaterial({alphaTest:.18,map:k.tex(512,512,c=>{
       c.textAlign='center';c.textBaseline='middle'
       logos.forEach((s,j)=>{
         c.font=j?'bold 55px Georgia':'bold italic 57px Georgia'
         c.fillStyle=j===1?'#513418':'#fff6de'
         c.fillText(s,256,j*64+33,492)
       })
       // Bow lettering in the empty margin of the address strip.
       c.font='bold 34px Georgia';c.fillStyle='#101419';c.fillText('PRADA',45,163,71)
       // Two torsade jambs on the Indiana limestone entrance.
       for(let y of [384,448]){
         c.fillStyle='#b89f80';c.fillRect(0,y,512,64)
         for(let i=-1;i<16;i++){
           for(let [dx,col,w] of [[0,'#735738',9],[-9,'#e1c9aa',13],[-3,'#a48051',6]]){
             c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(i*32+dx+30,y);c.quadraticCurveTo(i*32+dx+28,y+32,i*32+dx,y+64);c.stroke()
           }
         }
       }
     },true)})
     k.prepare?.queueTexture?.(m.ink.map)
   })
   else k.prepare?.queueTexture?.(m.ink.map)
   if(!m.sea)k.phases(function seascape(){summerWindows(k,m)})
   if(!m.drape)k.phases(function theatre(){
     // Share only the finished cyclorama. The four folds occupy
     // separate cells, each with its own lighting and curtains.
     k.sharedSheets('saksCyclorama',(k,phase,texture,raster)=>{
       const map=texture(768,320,c=>{
         const colors=[['#081622','#39525a','#af8a54'],['#30141b','#793747','#cf8d55'],['#13262a','#174b4e','#c79253'],['#17161a','#343444','#cfab69']]
         for(let j=0;j<4;j++)phase(function curtain(){
           c.save();c.translate(j*192,0)
           c.beginPath();c.rect(0,0,192,320);c.clip()
           const [ink,tint,edge]=colors[j]
           let g=c.createLinearGradient(0,0,0,320)
           g.addColorStop(0,ink);g.addColorStop(.36,tint);g.addColorStop(.92,ink)
           c.fillStyle=g;c.fillRect(0,0,192,320)
           for(let i=-4;i<21;i++){
             const d=i*12
             c.fillStyle=i%3?'#0503093b':'#07060b70'
             c.beginPath();c.moveTo(d-8,0);c.bezierCurveTo(d-15,98,d+3,157,d-8,320)
             c.lineTo(d+1,320);c.bezierCurveTo(d+8,192,d+2,57,d+3,0);c.fill()
             c.strokeStyle='#fff2cf1e';c.lineWidth=1.2;c.stroke()
           }
           c.strokeStyle=edge
           for(let i=0;i<4;i++){
             const R=76-6*i
             c.lineWidth=i===1?2.3:.8
             c.beginPath();c.moveTo(96-R,315);c.lineTo(96-R,126);c.arc(96,126,R,PI,2*PI)
             c.lineTo(96+R,315);c.stroke()
           }
           for(let i=-13;i<=13;i++){
             let a=i*.11;c.lineWidth=.85
             c.beginPath()
             c.moveTo(96+sin(a)*42,126-cos(a)*42)
             c.lineTo(96+sin(a)*55,126-cos(a)*55)
             c.stroke()
           }
           for(let d of [-1,1]){
             const l=c.createRadialGradient(96+49*d,65,0,96+d*49,65,79)
             l.addColorStop(0,'#ffdfa578');l.addColorStop(1,'#f5deb100')
             c.fillStyle=l;c.fillRect(0,0,192,320)
           }
           c.restore()
           raster(c)
         })
       },true)
       return new T.MeshBasicMaterial({map})
     },()=>{
       m.drape=k.shared.saksCyclorama
       k.prepare?.queueTexture?.(m.drape.map)
     })
   })
   else k.prepare?.queueTexture?.(m.drape.map)
   if(!m.glazing){
     // The lower windows now reflect the opposite frontage and moving
     // camera in the same frame as the neighboring storefronts.
     const glazing=m.glazing=new T.MeshStandardMaterial({color:0x76929d,roughness:.121,metalness:.08,transparent:true,opacity:.127,depthWrite:false})
     glazing.onBeforeCompile=s=>{
       window.CityLocalGlass?.(k,s,true)
       k.night?.emission(s)
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 R=(vec4(reflect(-normalize(vViewPosition),normal),0.)*viewMatrix).xyz;
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         float f=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
         float a=atan(R.z,R.x);
         float h=.18+.59*fract(sin(floor(a*6.)*33.2)*53.9);
         vec2 w=vec2(a,asin(clamp(R.y,-1.,1.)))*vec2(29.,11.);
         float panes=step(.28,fract(w.x))*step(.28,fract(w.y));
         vec3 facade=mix(vec3(.306,.292,.266),vec3(.067,.082,.096),panes);
         vec3 sky=vec3(.51,.71,.89);
         vec3 coat=mix(facade,sky,smoothstep(h-.03,h+.02,R.y));
         #ifdef CITY_INTERIOR
           coat=nxOutside(coat);
           sky=nxOutside(sky);
         #endif
         #ifdef CITY_LOCAL_GLASS
           vec3 W=cameraPosition-inverseTransformDirection(normalize(vViewPosition),viewMatrix)*length(vViewPosition);
           vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.084,dot(R,N));
           coat=mirrorVista(W,N,slope,coat,sky,.93);
         #endif
         outgoingLight=.29*outgoingLight+.77*coat;
         diffuseColor.a=.112+.548*pow(f,2.7);
         #include <opaque_fragment>`)
     }
     m.glow=new T.MeshBasicMaterial({color:0xffdda4})
   }
   return m
 }
 // Concealed uplights rake the fluted piers above the display cases. The
 // upper stories pick up a little of this light at the projecting sills.
 const fifthLight=`
   float h=nxStone.y;
   float avenue=1.-smoothstep(145.,147.25,nxStone.x);
   float along=mix((nxStone.x-146.7)/4.2,(nxStone.z+33.86)/4.02148,avenue);
   float offset=abs(fract(along+.5)-.5);
   float beam=1.-smoothstep(.038,.146+.018*clamp(h-8.,0.,10.),offset);
   float pier=(.036+.435*beam)*smoothstep(7.63,8.67,h)*(1.-smoothstep(8.69,21.81,h));
   float sill=.15/(1.+1.48*abs(h-19.64))+.166/(1.+1.31*abs(h-39.36));
   float pediment=.108/(1.+.15*abs(h-5.99));
   float falloff=(.37+.63*avenue)*(1.-smoothstep(40.6,46.3,h));
   float bounce=.211+.674*abs(dot(normalize(nxNormal),vec3(-.871,-.379,.299)));
   nxLamp=diffuseColor.rgb*vec3(1.08,.883,.696)*(pier+sill+pediment)*falloff*bounce;
 `
 function build(k,b,lod=0){
   const {T,box:B,rod:R,plane:P,group:G}=k,near=!lod,far=lod===2
   const m=far?{}:materials(k,near)
   const quad=new T.PlaneGeometry(),M=new T.Matrix4(),v=(x,y,z)=>new T.Vector3(x,y,z)
   function card(x,y,z,w,h,mat,u=0,v=0,U=1,V=1,turn=false){
     const uv=quad.attributes.uv
     for(let i=0;i<4;i++)uv.setXY(i,turn?(i<2?U:u):(i%2?U:u),turn?(i%2?v:V):(i<2?V:v))
     k.add(quad,mat,M.makeScale(w,h,1).setPosition(x,y,z))
   }
   const label=(x,y,z,w,h,id)=>card(x,y,z,w,h,m.ink,0,1-(id+1)/8+.005,1,1-id/8-.005)
   function shell(poly,y,Y,mat,cb,defer=false){
     let q=poly.slice(),area=q.reduce((a,[x,z],i)=>a+x*q[(i+1)%q.length][1]-z*q[(i+1)%q.length][0],0)
     if(area>0)q.reverse()
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([x,z])=>[x,Y,z]),3))
     g.setIndex(T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]).flat().reverse())
     k.add(g,0x878481)
     for(let i=0;i<q.length;i++){
       let [x,z]=q[i],[X,Z]=q[(i+1)%q.length],w=hypot(x-X,z-Z)
       G((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>{
         P(0,(y+Y)*.5,0,w,Y-y,mat)
         if(!defer)cb?.(w,i,x,z,X,Z)
       })
     }
     if(defer)for(let i=0;i<q.length;i++){
       const [x,z]=q[i],[X,Z]=q[(i+1)%q.length],w=hypot(x-X,z-Z)
       G((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x),()=>{
         k.phases(function side(){cb(w,i,x,z,X,Z)})
       })
     }
   }
   const orb=new T.SphereGeometry(1,6,4)
   function egg(x,y,z,w,h,d,mat,rx=0,rz=0){
     k.add(orb,mat,M.makeRotationFromEuler(new T.Euler(rx,0,rz)).scale(v(w,h,d)).setPosition(x,y,z))
   }
   // A continuous silhouette for each window mannequin, with offset
   // hips and shoulders. Sleeve and skirt folds are modeled in profile.
   function form(rings,segments,col,seed){
     const p=[],idx=[]
     for(let j=0;j<rings.length;j++){
       const [x,y,z,a,d,fold=0,bias=0]=rings[j]
       for(let i=0;i<segments;i++){
         const t=2*PI*i/segments,r=1+fold*sin(5*t+seed)
         p.push(x+a*r*cos(t),y+bias*cos(t),z+d*r*sin(t))
         if(j){
           let u=(j-1)*segments+i,v=u+segments,b=(j-1)*segments+(i+1)%segments
           idx.push(u,v,b,b,v,b+segments)
         }
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(p,3))
     g.setIndex(idx);g.computeVertexNormals()
     k.add(g,col)
   }
   function mannequin(x,y,z,n){
     const silk=[0xc94336,0xcabc99,0x283547,0x2d695b,0xf4ebd9,0xe18e4a,0x983c52,0x171b22][n%8]
     if(atelier&&(n<15||n%5===2)){
        const kind=['gown','cocktail','trench','suit','gown'][n%5]
        return atelier.outfit(x,y,z,.368*sin(n*1.17),kind,silk,n%3?0xddb971:0x423021,.987)
     }
     const hem=[.09,.44,.33,.081,.078,.496,.138,.557][n%8],lean=n%2===0?-1:1
     const lower=hem<.21,folds=lower?.14:.056,roll=n*.697,swing=.037*lean
     const hair=n%3===0?0x261a16:ivory
     G(x,y,z,sin(n*1.44)*.435,()=>{
       for(let s of S){
         if(!lower){
           const dx=s<0?.154:.042,run=s<0?.089:-.034
           form([[s*dx,.044,run,.042,.042],[s*dx,.243,run,.048,.054],[s*.084,.51,.05,.055,.067],[s*.099+swing,.862,0,.082,.089]],6,ivory,n)
           egg(s*dx,.051,run+.056,.064,.051,.136,deep,-.109)
         }else{
           // Long hems lift slightly on the supporting side.
           R(s*.091,.051,.023,s*.095,.183,.027,.042,ivory,5)
           B(s*.091,.037,.065,.113,.078,.181,deep)
         }
         const raised=s===lean&&n%4!==2
         const elbow=s*(raised?.319:.23)-swing,xx=s*(raised?.14:.212)+swing
         const hand=.821+(raised?.133:0)
         form([[xx-s*.026,hand-.092,.121,.009,.018],[xx,hand-.046,.114,.042,.053],[xx,hand,.108,.035,.036],[elbow,1.081,.009,.048,.054],[s*.148-swing,1.341,0,.058,.064]],6,ivory,n)
         if(n%3===0)R(s*.148-swing,1.345,0,elbow,1.056,.011,.075,silk,7)
       }
       const width=lower?.308+.039*cos(n*2):.244
       form([[swing*1.1,hem,-.012,width,lower?.242:.158,folds,.026],[swing*1.5,(hem+.87)/2,-.034,width*.931,.18,.125],
             [swing,.874,-.029,.191,.119,.026,.036*lean],[swing,1.036,0,.126,.091],[0,1.252,.026,.169,.142,.028],
             [-swing,1.342,0,.204,.097,.013,-lean*.028],[-swing,1.376,0,.081,.078]],12,silk,roll)
       R(swing,1.025,0,swing,1.062,0,.136,n%2?brass:deep,9)
       R(-swing,1.331,0,-swing,1.53,0,.059,ivory,7)
       egg(-swing,1.54,.033,.086,.113,.084,ivory,-.09,-lean*.136)
       egg(-swing,1.604,-.004,.096,.094,.091,hair,0,.077)
       if(n%3===0){
         egg(-swing,1.664,.015,.209,.024,.155,deep,-.017,.12)
         egg(-swing,1.69,.002,.111,.07,.096,deep,0,.123)
       }
     })
   }
   const loop=new T.TorusGeometry(.081,.011,4,9,PI)
   function bag(x,y,z,col){
     if(atelier)return atelier.bag(x,y,z,.153,col,brass)
     B(x,y+.123,z,.342,.228,.134,col)
     B(x,y+.184,z+.074,.317,.087,.019,col)
     B(x,y+.141,z+.087,.054,.049,.012,brass)
     B(x,y+.14,z+.096,.033,.011,.011,bronze)
     B(x,y+.021,z,.364,.036,.141,col)
     k.add(loop,col,M.makeTranslation(x,y+.232,z))
   }
   // Two angled flagstaffs at each balustrade, and the larger pair over
   // the portals. A small indexed cloth avoids rods for every stripe.
   function standard(x,y,size,n){
     const wide=size>1.2,high=wide?4.35:1.72,reach=wide?2.98:2.16
     const root=.476,lean=.122*sin(3.72*n),cx=x+lean,cy=y+high,cz=root+reach
     if(near){
     R(x,y,root-.23,cx,cy,cz,.034*size,bronze,6)
     B(x,y,root-.079,.134*size,.253*size,.142,bronze)
     if(!wide){
       R(x,y+.78,.223,x+.58*lean,y+.58*high,root+.58*reach,.022,iron,4)
       R(x,y-.114,.278,x+.36*lean,y+.36*high,root+.36*reach,.029,iron,4)
     }
     egg(cx,cy,cz,.054*size,.061*size,.054*size,brass)
     }
     const nx=near?(wide?10:7):2,ny=near?(wide?7:5):2,phase=.71*n+1.38,points=[],uv=[],idx=[]
     const edge=wide?.406:.55,wind=.212+.148*sin(phase)
     for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
       const u=i/nx,v=j/ny,d=.035+edge*v
       const billow=.22*sin(9*v+phase+2.681*u)+.091*sin(14*v+phase*.5-3.63*u)
       const lateral=(u**.68)*size*(wind+.054*sin(phase*3)+billow)
       const z=cz-reach*d+size*u*(.58+.189*cos(3*v+phase)+.097*sin(7*v+u*2))
       const rise=high*d+size*u*(2.459-.08*sin(phase+v*5.7))
       points.push(cx-lean*d+lateral,cy-rise,z)
       uv.push(.006+.988*u,.495-.489*v)
       if(i<nx&&j<ny){
         const a=j*(nx+1)+i,h=a+nx+1
         idx.push(a,h,a+1,h,h+1,a+1)
       }
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(points,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     g.setIndex(idx);g.computeVertexNormals()
     k.add(g,m.grille)
   }
   const atelier=near?globalThis.CityFifthAtelier?.(k):null
   function floatWindow(w,i){
      const field=[0xe3a88c,0x96c1cd,0x9eaf79,0xe19f93,0x9e7881,0xf4c37c][i]
      const boat=[0xe5b598,0x72a1ad,0x7a9e6c,0xe7b3ab,0x7685a0,0xe6ab69][i]
      const body=[0xe6d5c9,0x1c252c,0xf0e5d3,0x2a4351,0x351d13,0x365150][i]
      const tint=[0x451416,0xcda991,0x17221d,0xe3bd96,0x1a2431,0x716342][i]
      const s=i%2?1:-1,h=3.816
      card(0,2.513,-.447,w-.093,h,m.sea,.014,0,.986,1)
      for(let t of S)G(t*(w*.5-.112),0,.18,-t*PI*.5,()=>{
         const p=t<0?.478:.971
         card(0,2.527,0,1.228,h,m.sea,p,0,p-.396,1)
      })
      B(0,.633,.197,w-.103,.051,1.278,0x91a4af)
      for(let q=-3;q<=3;q++)B(q*w*.139,.661,.173,.008,.004,1.246,0x54697a)
      egg(0,.666,.136,1.379,.004,.461,0x43545d)
      const yacht=(points,facets,dyes)=>{
         const p=[],ix=[],col=[],segments=points.length,segmentsPerRing=facets.length
         for(let j=0;j<segments;j++){
            const [t,x,y,w,h]=points[j]
            for(let a=0;a<facets.length;a++){
               const [q,b,color,intensity=1]=facets[a]
               const u=p.length/3
               p.push(x,y+h*b,w*q)
               col.push(...dyes[color].map(v=>v*intensity*(.976+.059*cos(t*2.91))))
               if(j&&a)ix.push(u-segmentsPerRing-1,u-1,u-segmentsPerRing,u-segmentsPerRing,u-1,u)
            }
         }
         const g=new T.BufferGeometry()
         g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3))
         g.setAttribute('color',new T.Float32BufferAttribute(col,3))
         g.computeVertexNormals();k.add(g,m.paint)
      }
      G(.079*s,0,.197,s*.241,()=>{
         // Rounded lapstrake hull with a raised bow, rolled gunwale
         // and a shallow interior. The rear and bow taper independently.
         const points=[],n=16,bow=i%3===1?-1:1,L=min(1.437,w*.394)
         for(let j=0;j<=n;j++){
            const u=(j/n-.5)*PI,t=sin(u),q=Math.abs(t)
            const x=L*t,y=.727+.274*q**3+.068*q*t*bow
            points.push([t,x,y,.016+.448*(1-q**2.66)**.512,.494-.062*q+.062*q*t*bow])
         }
         const dyes=[boat,field,0xf3dace,0xfff5df].map(c=>new T.Color(c).toArray())
         const facets=[[-.901,.921,1,.891],[-.397,.278,1,.64],[.372,.278,1,.639],[.891,.912,1],
          [.904,1,2],[1,1,3],[1,.936,1],[.977,.924,0,.81],[.931,.77,0,.92],
          [.954,.754,0,.62],[.949,.741,0,.844],[.846,.564,0,.852],[.859,.541,0,.553],
          [.823,.526,0,.77],[.718,.311,0,.737],[.438,.113,0,.606],[.243,.037,0,.38],
          [.179,0,0,.34],[-.205,0,0,.372],[-.519,.128,0,.58],[-.914,.543,0,.731],
          [-.984,.94,0,.884],[-.971,1,2],[-.903,1,3],[-.901,.922,1,.89]]
         yacht(points,facets,dyes)
         // Painted letters follow the gunwale. Lay each strip on two
         // existing plank stations so it stays attached from the side.
         const stamp=new T.BufferGeometry(),uv=[],pv=[]
         for(let j=0;j<3;j++){
            const [,x,y,width,rise]=points[bow>0?11+j:3+j]
            for(let side of [0,1]){
               const q=(side?.979:.781)
               const depth=width*(.937+(q-.77)*.239)+.009
               pv.push(x,y+q*rise,depth)
               uv.push((8+j*37)/512,1-(side?144:181)/512)
            }
         }
         stamp.setAttribute('position',new T.Float32BufferAttribute(pv,3))
         stamp.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
         stamp.setIndex([0,2,1,1,2,3,2,4,3,3,4,5])
         stamp.computeVertexNormals()
         k.add(stamp,m.ink)
         for(let a of S){
            B(a*.71,.731,0,.036,.114,.081,iron)
            B(a*.71,.696,0,.572,.023,.269,0x485157)
            const end=points[a>0?n:0]
            B(end[1],end[2]+end[4]*.5,0,.012,end[4],.031,boat)
            B(a*.947,1.159,0,.276,.063,.408,0x976142)
            B(a*.947,1.194,0,.28,.013,.402,ivory)
         }
         B(0,.921,0,1.572,.09,.433,0xac8367)
         if(i===0||i===2||i===4){
            const a=i===4?1:-1
            atelier.outfit(a*.524,.923,-.036,.28*a,i===4?'suit':'cocktail',body,tint,.974)
            atelier.outfit(-a*.576,.395,.002,a*1.184,'lounge',tint,body,.937)
            B(-a*.526,1.118,0,.377,.139,.523,warm)
         }else{
            atelier.outfit(s*.094,.963,-.091,-.318*s,i===3?'trench':'cocktail',body,tint,1.028)
            for(let a of S)atelier.bag(a*.941,1.207,.056,a*.313,a>0?tint:body,brass,.324,.246,.143)
         }
         // A straw boater is placed on the three even stands.
         if(i%2===0){
            const t=i===4?1:-1,x=t*.524,y=.923+.974*1.83
            egg(x,y,-.036,.219,.022,.181,0xdcb984,-.027,t*.046)
            R(x,y-.011,-.036,x,y+.117,-.036,.12,0xd9ae6f,12)
            R(x,y+.022,-.036,x,y+.059,-.036,.124,tint,12)
         }
         // Towel draped over the lapstrake edge, with alternating woven
         // stripes and individual tassels stopping short of the floor.
         const center=(i===3?-1:1)*(.42+.13*cos(i)),nstrip=11
         for(let j=0;j<nstrip;j++){
            const x=center+(j-5)*.034,mate=j%4===1?body:ivory
            const z=.039+.448*(1-Math.abs(x/L)**2.66)**.512
            const y=1.245+.167*Math.abs(x/L)**3
            B(x,y,z-.08,.033,.016,.186,mate,0,-.113)
            B(x,y-.153,z+.036,.033,.322,.018,mate,0,-.113)
            B(x,y-.336,z+.057,.013,.073,.012,mate,0,-.119)
         }
      })
   }
   function avenueDoor(w){
     const a=w*.5+.068,u=w*.5-.208,W=u*2,h=2.596
     // Glass dividers, transoms and paired push bars over a dark
     // vestibule. A scalloped grille stands in front of the lantern.
     // Shallow vestibule in front of the larger salon. Reflections carry
     // through the outer doors to the second, recessed pair of leaves.
     B(0,4.624,.141,W,3.441,.083,0x191912)
     B(0,1.404,-2.813,W+.066,3.369,.132,0x241d16)
     const bay=globalThis.CityShopDepth?.bay
     if(!bay?.(k,0,1.462,-2.736,W,2.861,{x:0,w:W,h:2.861,seed:611,salon:28,entrySide:0})){
        P(0,1.441,-2.732,W,2.862,0x764b39)
     }
     B(0,2.766,-1.019,W,.155,3.118,0x9b856b)
     B(0,.034,-1.066,W,.065,3.161,0xa89173)
     for(let j=-2;j<=2;j++){
        const x=.534*j
        B(x,2.663,-1.145,.033,.033,2.489,m.glow)
        B(x,.073,-1.115,.013,.01,2.923,0x3f3326)
     }
     for(let s of S){
        B(s*(u-.059),1.443,-1.073,.127,2.916,3.04,0x594733)
        B(s*(u-.129),1.443,-1.116,.02,2.388,2.983,0x946343)
        B(s*(u-.162),1.493,-1.093,.026,2.099,2.824,0x65472c)
        for(let q=0;q<6;q++){
           const z=.12-.47*q
           B(s*(u-.183),1.396,z,.038,2.515,.037,brass)
           B(s*(u-.188),2.495,z-.127,.035,.141,.209,m.glow)
        }
        B(s*u*.418,1.344,-2.297,.062,2.639,.082,brass)
        B(s*u*.036,1.345,-2.297,.047,2.638,.091,deep)
        B(s*u*.208,1.133,-2.214,.617,.041,.032,brass)
        B(s*u*.216,.177,-2.28,.669,.269,.071,bronze)
        P(s*u*.229,1.418,-2.304,u*.419,2.487,m.glazing)
     }
     B(0,.083,-1.025,W*.87,.011,1.568,0x231f1b)
     B(0,2.535,-2.341,W,.147,.203,bronze)
     for(let i=0;i<4;i++){
       const d=u*.5,x=d*(i-1.5)
       B(x,1.417,.268,.033,2.156,.053,brass)
       const handle=x+(i%2?-.252:.252)
       R(handle,.822,.476,handle,1.467,.476,.021,brass,7)
       for(let y of [.858,1.431])R(handle,y,.363,handle,y,.474,.018,bronze,6)
       B(x,.471,.331,d-.103,.029,.02,brass)
       P(x,1.431,.323,d-.076,2.064,m.glazing)
       B(x,1.395,.365,.014,1.046,.038,bronze)
       B(x,.166,.363,d-.019,.333,.121,0x72563a)
       B(x,.975,.453,d-.103,.052,.129,brass)
       P(x,2.407,.224,d-.132,.112,m.glow)
       label(x,1.995,.343,d*.67,.141,0)
     }
     for(let i=-2;i<=2;i++){
       const x=i*u*.5
       B(x,h*.5,.409,.096,h,.154,0xaa8350)
       B(x-.021,h*.521,.489,.023,h-.133,.023,0xf0d394)
     }
     for(let y of [.024,.322,2.613,2.728,2.871])B(0,y,.357,W+.036,.081,.237,brass)
     B(0,.058,.578,W+.104,.067,.364,0x70675d)
     B(0,4.761,.149,W,3.559,.045,0x22221e)
     B(0,4.989,.216,.024,2.883,.036,bronze)
     for(let s of S){
       B(s*.092,3.729,.227,.177,.741,.144,m.glow,0,0,s*.153)
       R(s*.124,3.339,.322,s*.266,4.082,.322,.025,bronze,6)
       R(s*.266,4.082,.322,0,4.241,.337,.027,bronze,6)
     }
     B(0,3.324,.285,.278,.076,.217,bronze)
     B(0,4.097,.295,.616,.073,.236,brass)
     P(0,4.671,.397,W,3.509,m.glazing)
     for(let j=-6;j<=6;j++){
       const x=j*W/13
       B(x,4.658,.435,.028,3.532,.068,0x493b2d)
       for(let y of [3.348,5.84])B(x,y,.46,.074,.127,.067,brass)
     }
     for(let y of [2.997,3.295,6.043,6.442])B(0,y,.426,W,.047,.083,bronze)
     for(let y of [3.164,6.231])card(0,y,.482,W,.389,m.grille,0,.754,1.503,.99)
     // A rope moulding, shallow engraved lintel and stepped reveal.
     for(let s of S){
       const x=(a+u)*.5*s
       B(x,3.511,.302,a-u,7.022,.593,trim)
       B(s*(u+.042),3.194,.393,.091,6.388,.662,warm)
       B(s*(a-.016),3.538,.342,.049,6.971,.613,ivory)
       for(let j=0;j<6;j++){
         card(s*(u+.042),.541+j*1.061,.733,.081,1.062,m.ink,.008,.004,.99,.123,true)
       }
       card(s*(u-.038),6.771,.645,.288,.288,m.grille,.023,.518,.225,.748)
     }
     B(0,6.791,.337,2*a,.759,.587,trim)
     for(let y of [6.405,6.479,7.135,7.281])B(0,y,.331,2*a+.056,.081,.691,ivory)
     B(0,7.373,.39,2*a+.218,.149,.891,warm)
     B(0,7.485,.47,2*a+.286,.092,1.055,trim)
     for(let i=0;i<3;i++)card((i-1)*W/3,6.438,.689,W/3,.079,m.ink,.007,.003,.995,.123)
     label(0,6.798,.651,W-.594,.365,1)
   }
   function display(w,id,entry,corner,canopy,delivery){
     const half=w*.5
     if(!near||entry&&canopy||delivery)B(0,2.946,.064,w,5.89,.123,deep)
     if(!near)return
     if(delivery){
       for(let j=0;j<38;j++)B(0,.063+j*.136,.172,w-.16,.121,.118,iron)
       B(0,5.19,1.125,w,.253,2.36,bronze)
       return
     }
     if(entry)k.night?.light(0,3.28,1.791,0xffdea4,1.539,'wash')
     if(entry&&!canopy)return avenueDoor(w)
     if(entry){
       const W=w-.33
       for(let s of S){
         B(s*(half-.112),3.389,.242,.298,6.778,.39,trim)
         B(s*(half-.142),3.27,.475,.139,6.528,.158,brass)
         B(s*W*.251,1.56,.243,W*.48,3.04,.122,0x2d3737)
         B(s*.063,1.749,.35,.102,3.427,.152,brass)
         R(s*.194,.801,.541,s*.194,1.943,.541,.033,brass,7)
         for(let y of [.826,1.925])B(s*.194,y,.474,.052,.057,.155,brass)
         B(s*W*.244,.208,.36,W*.473,.392,.142,bronze)
         for(let j=0;j<12;j++)B(s*(half-.141),.36+j*.509,.556,.16,.118,.074,ivory,0,0,s*.66)
       }
       for(let y of [2.94,3.58,5.71,6.484,6.698])B(0,y,.34,w+.175,.171,.583,bronze)
       for(let j=-1;j<=1;j++)card(0,4.685+j*.664,.218,W,.664,m.grille,0,.755,1.35,.992)
       B(0,6.049,.346,w+.02,.707,.487,deep)
       label(0,6.029,.603,w-.116,.697,id===91?3:0)
       B(0,6.854,.23,w+.417,.228,.874,trim)
       if(canopy){
         B(0,3.748,1.646,w+.26,.269,3.648,bronze)
         B(0,3.901,3.413,w+.389,.449,.169,deep)
         label(0,3.891,3.519,w,.389,id===91?3:0)
         for(let s of S)R(s*(half-.173),6.367,.497,s*(half-.173),4.041,3.248,.032,bronze,7)
         for(let i=-2;i<=2;i++)B(i*.674,3.602,1.898,.066,.033,2.53,m.glow)
       }
       return
     }
     // Develop the displays deep into the building rather than pushing
     // them farther out across the sidewalk. The backing wall behind
     // these windows starts at the head of the display.
     const theme=(id+Math.floor(id/3))%4,rich=[0xccae78,0xd6c6b6,0x8d6e52,0x917150][theme]
     k.night?.light(0,3.952,1.241,[0xffe9ba,0xffc2a7,0xffe9c4,0xffdea6][theme],.89,'wash')
     const env=[0x1b2527,0x401d28,0x152929,0x161519][theme]
     const deepZ=-.472,low=.598
     B(0,2.69,deepZ-.05,w,4.41,.093,env)
     const summer=!!(atelier&&id>=4&&id<=9&&!corner)
     if(!summer)card(0,2.5,deepZ+.008,w-.011,3.883,m.drape,(theme+.007)/4,.006,(theme+.993)/4,.994)
     B(0,.297,.183,w,.608,1.363,0x42382e)
     B(0,.41,.871,w-.164,.298,.044,0x614f41)
     B(0,.61,.178,w,.049,1.367,rich)
     B(0,4.566,.171,w,.278,1.361,iron)
     for(let p of [-.311,-.105,.105,.311]){
       B(p*w,4.419,.256,.238,.037,.081,m.glow)
       P(p*w,4.392,.296,.205,.014,ivory)
     }
     if(summer)floatWindow(w,id-4)
     else if(id%4===1){
       for(let s of [-1,0,1]){
         const h=s===0?1.26:.908+s*.079,x=s*w*.277
         B(x,.641+h*.5,.175,.673,h,.541,env)
         B(x,.681,.175,.725,.076,.574,brass)
         B(x,.627+h,.176,.685,.022,.563,rich)
         B(x,.65+h,.176,.709,.028,.582,brass)
         bag(x,.664+h,.187,s===1?0xcdcfb9:s===0?0xd05a39:0xb09355)
       }
       label(0,3.342,deepZ+.024,w*.593,.39,0)
     }else{
       const solo=id%3===0
       const pos=solo?.047:-w*.174
       B(pos,.715,.212,solo?.86:.717,.17,.751,env)
       B(pos,.798,.212,solo?.875:.73,.026,.757,rich)
       mannequin(pos,.809,.188,id)
       if(!solo&&id%2===0)mannequin(w*.18,.634,.254,id+1)
       else for(let s of solo?S:[1]){
         const x=s*w*(solo?.29:.226),h=solo?.528+.134*s:.883
         B(x,.634+h*.5,.184,.623,h,.587,env)
         B(x,.626+h,.184,.649,.056,.604,rich)
         bag(x,.655+h,.219,id%3?deep:s>0?0xbd4b22:0xdec394)
       }
     }
     P(0,2.532,.89,w-.141,3.791,m.glazing)
     for(let s of S){
       const x=s*(half-.067)
       B(s*(half-.014),2.553,.133,.082,4.22,1.27,env)
       B(x,2.709,.521,.149,4.453,.83,0x40332b)
       B(x,2.559,.937,.057,4.37,.051,brass)
       for(let y of [.612,4.301])B(x,y,.946,.191,.087,.113,brass)
       B(x,.315,.906,.166,.433,.105,bronze)
     }
     for(let y of [.153,.579,.627,4.434,4.612,5.17])B(0,y,.866,w,.046,.177,brass)
     P(0,4.927,.812,w,.714,deep)
     card(0,4.927,.859,w,.72,m.grille,0,.754,w*.55,.995)
     if(corner){
       B(0,4.876,.901,w-.06,.472,.071,deep)
       label(0,4.876,.953,w-.12,.446,5)
     }else{
       B(0,5.022,1.129,w+.028,.112,.871,0x242526,0,.349)
       B(0,4.831,1.539,w+.026,.216,.068,0x242427)
       if(id%3!==0)label(0,4.83,1.581,w*.341,.19,0)
     }
   }
   function window(x,y,w,h,i,j,style){
     const a=(i+1)%4/4,b=(j*2+i)%6/6
     card(x,y,.048,w,h,m.windows,a,b,a+.25,b+1/6)
     if(!near)return
     if(!style)return
     B(x,y-h/2-.052,.14,w+.211,.118,.328,trim)
     if(style===2){
       B(x,y,.14,.145,h,.196,trim)
       for(let s of S)B(x+s*(w/2+.098),y,.127,.152,h+.16,.197,trim)
     }
     if(style===3){
       B(x,y+h/2+.229,.106,w+.176,.432,.249,trim)
       for(let s of S)B(x+s*(w*.5+.109),y,.084,.153,h+.309,.156,trim)
     }
   }
   function rows(w,n,isFifth,reverse,corner,addition){
     const d=w/n
     const lit=m.carving??ivory
     for(let [y,h,depth,col] of [[.169,.338,.297,pier],[5.783,.16,.273,warm],[7.827,.229,.519,trim],[8.139,.272,.427,ivory],[13.246,.233,.52,ivory],[13.479,.177,.371,warm],[18.926,.38,.441,ivory],[19.391,.429,.57,trim],[19.825,.214,.715,ivory],[34.229,.233,.36,trim],[39.056,.16,.334,warm],[39.512,.546,.793,ivory],[40.427,.329,.695,trim]]){
       if(near||h>.305)B(0,y,.116,w+.047,h,depth,col===ivory||col===trim?lit:col)
     }
     if(near){
       card(0,39.943,.248,w,.792,m.grille,0,.792,w*.438,.99)
       card(0,19.345,.406,w,.509,m.grille,0,.504,w/3.956,.748)
       B(0,8.61,.124,w,.417,.253,warm)
       B(0,8.149,.379,w,.088,.171,warm)
       B(0,19.714,.479,w,.117,.263,trim)
       B(0,19.633,.394,w,.063,.083,shade)
     }
     function bay(i){
       const x=(i+.5)*d-w*.5,j=reverse?n-i-1:i
       const entry=!corner&&(isFifth?(j===3||j===10):addition?(j===1||j===4):j===7)
       const delivery=!isFifth&&!addition&&(j===12||reverse&&j===13)
       const id=addition&&j===4?91:j+(isFifth?0:reverse?19:36)
       if(near){
         for(let s of S)B(x+s*(d*.5-.083),2.312,.012,.161,5.371,.581,m.block)
       }
       G(x,0,0,0,()=>display(d-.307,id,entry,corner,!isFifth,delivery))
       if(isFifth){
         for(let s of S)standard(x+s*d*.248,13.667,.94,2*i+s*.5)
         if(entry)standard(x,19.851,1.675,12+i)
       }
       if(near&&!entry){
         for(let s of S){
           const x1=x+s*.609
           P(x1,6.754,.093,.82,1.04,iron)
           for(let q=-1;q<=1;q++)P(x1+q*.179,6.754,.107,.044,1.042,bronze)
           B(x1,6.208,.106,.863,.092,.29,warm)
         }
       }
       if(near&&!corner){
         const p=x-d*.5+.062
         B(p,13.542,.14,.613,9.83,.327,lit)
         for(let q=-2;q<=2;q++)P(p+q*.104,13.593,.308,.039,9.392,pier)
         for(let y of [8.813,18.163,18.494])B(p,y,.212,.869,.201,.471,lit)
         for(let q=-1;q<=1;q++)P(p+q*.202,18.337,.466,.107,.292,warm)
         B(p,36.878,.053,.646,1.075,.124,trim)
         card(p,36.879,.123,.633,.621,m.grille,.011,.517,.236,.74)
         card(p,18.312,.483,.795,.412,m.grille,.009,.522,.241,.746)
       }
       for(let s=0;s<6;s++){
         const y=[10.958,16.089,22.418,27.462,32.097,36.749][s]
         const width=corner?d*.521:s===5?d*.522:s<2?d*.709:d*.611
         window(x,y,width,s<2?3.818:s===5?3.021:3.213,i,s,s<2?2:s===2||s===5?3:1)
       }
       if(near){
         if(!corner){
           P(x,13.856,.192,d*.683,.637,bronze)
           for(let p=-4;p<=4;p++)P(x+p*d*.071,13.856,.326,.102,.636,ivory)
           B(x,14.171,.21,d*.701,.117,.297,trim)
           B(x,13.612,.232,d*.721,.068,.241,warm)
         }else for(let q=0;q<17;q++)P(x,20.45+1.113*q,.019,d,.113,trim)
       }
     }
     // Build the first display separately on the cold path. The rest
     // are paired, while the simpler middle level can run as a row.
     if(near)for(let i=0;i<n;i+=i===0?1:2)k.phases(function displays(){
       for(let j=i;j<min(i+(i===0?1:2),n);j++)bay(j)
     })
     else for(let i=0;i<n;i++)bay(i)
   }
   G(b.x,0,b.z,b.ry,()=>{
     if(!far&&k.night)k.phases(function lighting(){
       m.carving??=new T.MeshStandardMaterial({color:ivory,roughness:.79})
       for(const mat of [m.block,m.brick,m.carving])k.night.wash(mat,'fifth-store',fifthLight)
       k.night.wash(m.grille,'fifth-silk',`
         float silk=(.163+.297*abs(dot(normalize(nxNormal),vec3(.061,-.622,.779))));
         nxLamp=diffuseColor.rgb*vec3(1.08,.933,.83)*(vMapUv.y<.5?silk:.261);
       `)
       k.night.wash(m.ink,'fifth-letter',`
         nxLamp=diffuseColor.rgb*vec3(.84,.706,.49)*(vMapUv.y>.25?1.:.377);
       `)
     })
     function elevations(poly,isAnnex){
       if(far)return shell(poly,-.45,40.6,0xb5a997)
       shell(poly,near?4.723:-.389,19.873,m.block)
       shell(poly,19.873,40.6,m.brick,(w,i,x,z,X,Z)=>{
         const corner=!isAnnex&&(i===0||i===2)
         const shops=isAnnex?(i===10||i===1):(i===1||i===3||i===7||corner)
         if(near&&!shops)P(0,2.167,0,w,5.112,m.block)
         if(!isAnnex&&(i===1||i===3||i===7||corner))rows(w,corner?1:14,i===1,i===7,corner,false)
         else if(isAnnex&&(i===10||i===1))rows(w,i===10?7:6,false,i===10,false,true)
         else if(isAnnex&&w>4&&i!==0){
           const n=Math.max(1,Math.round(w/3.68))
           for(let j=0;j<n;j++)for(let f=0;f<7;f++)window(w*((j+.5)/n-.5),4.2+5.416*f,w/n*.61,3.24,j,f,1)
         }
       },true)
     }
     k.phases(function originalBuilding(){elevations(front,false)},function extension(){elevations(annex,true)},
       function serviceBays(){
         B(210.827,4.615,20.893,11.441,9.211,7.229,pier)
         B(233.38,4.64,20.76,3.791,9.224,7.178,pier)
         if(!far)G(210.88,0,25.287,0,()=>{
           G(-2.651,0,0,0,()=>display(4.178,57,false,false,false,false))
           G(2.341,0,0,0,()=>display(4.848,43,true,false,true,false))
         })
       },function setbacks(){
         let lo=40.6
         for(let [hi,p] of upper){
           shell(p,lo,hi,far?warm:m.brick,(w,j)=>{
             if(far||w<3.7)return
             let n=max(1,Math.round(w/3.62))
             B(0,hi-.149,.089,w,.291,.319,trim)
             if(hi<58||near)for(let i=0;i<n;i++){
               const x=w*((i+.5)/n-.5),h=min(hi-lo-.691,3.12)
               if(h>1)window(x,(hi+lo)/2,w/n*.61,h,i,j,0)
             }
           })
           lo=hi
         }
       },function highRise(){
         office(annex,40.6,41.82,1);office(tower,41.82,157.4,29);office(crown,157.4,170.7,3)
       })
     function office(poly,y,Y,floors){
       shell(poly,y,Y,far?warm:m.block,(w,j,x,z,X,Z)=>{
         if(far||w<1.1)return
         const ribbon=x<216&&X<216&&max(z,Z)<1&&min(z,Z)>-16
         let n=max(1,Math.round(w/2.16)),h=(Y-y)/floors
         for(let s=0;s<floors;s++){
           let H=y+(s+.5)*h
           card(0,H,.037,w-.164,h*.74,m.windows,0,s%6/6,n/4,(1+s%6)/6)
         }
         if(!ribbon)for(let i=0;i<n;i++)B((i/n-.5)*w,(y+Y)/2,.089,.429,Y-y,.195,ivory)
         B(0,Y-.416,.154,w,.712,.316,warm)
       })
     }
   })
 }
 window.Landmarks||={}
 const cases=[]
 for(let i of [0,1,2,3,7]){
   const [x,z]=front[i],[X,Z]=front[(i+1)%front.length],w=hypot(X-x,Z-z)
   const dx=.91*(z-Z)/w,dz=.91*(X-x)/w
   cases.push([[x,z],[X,Z],[X+dx,Z+dz],[x+dx,z+dz]])
 }
 window.Landmarks.saks={lon:-73.9788,lat:40.75875,north:29,bins:['1081145','1082746'],w:447,depth:76,h:170.7,walls:cases,
   nearRange:105,phased:true,phaseMid:true,build}
})()
