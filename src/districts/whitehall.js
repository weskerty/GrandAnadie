// Whitehall, Peter Minuit Plaza and the ferry slips. Local +X is east and
// +Z is south of the survey anchor. See research/whitehall.md.
;(()=>{
 const {cos,sin,max,min,sqrt,hypot,atan2,floor,PI}=Math,TAU=2*PI,H=.041
 const S=[-1,1],west=0x747b80,steel=0x91969b,brushed=0xb3b6b5,edge=0xd3d6d5,dark=0x41484c
 const chrome=0xbfc4c7,soot=0x22282c,sky=0x5e8390,glass=0x26444d,white=0xeeeae2
 const front=[-55.9,-11.15],end=[-11.7,-7.18]
 const body=[front,end,[10.7,22.1],[18.5,47.1],[20.5,46.6],[27.9,71.6],[-15,84.7],[-71.6,90.4],[-73.5,73.3],[-68.3,72.6],[-71.8,37.3],[-71.2,32],[-82.5,5.1]]
 const plaza=[[-86,-100],[-20.35,-100.5],[-17,-95],[-8.8,-48.4],[.6,-37.1],[7.7,-9.2],[2,10],[-72,19.4],[-83,5],[-85.4,-.4],[-52,-41],[-50,-48],[-54,-54],[-86.3,-82.5]]
 const strip=[[-81,4.5],[-69,-11.2],[-55.3,-29.2],[-47.5,-41.9],[-47.1,-49],[-50.4,-55.3],[-64.1,-67.3],[-84.4,-86.6]]
 const curl=[[-54,-31.5],[-55.2,-26.9],[-53.1,-21.1],[-47,-18.4],[-26.6,-16.7],[-20.3,-18.3],[-15.8,-23],[-15.6,-29.5],[-19.5,-33.6],[-24.8,-34],[-29.9,-30.9]]
 const waterwall=[[-71.8,90.4],[-15.2,84.8],[27.9,71.6]]
 const subway=[-20.95,-41.63,10.1,12.4,-.112],elevator=[-5.16,-29.03,5.79,5.54,.21]
 const trees=[[-69,-89,5.1],[-61,-85,6.2],[-61,-94,5.1],[-31.2,-93,5.2],[-25,-77.8,5.7],[-24,-68,5.5],[-20,-85,6.1],[-17.7,-74.6,6.4],[-16.5,-63.8,6.2],[-15,-54.8,5.9],[-51.9,-69,5],[-56.5,-78,4.7]]
 const lampSites=[[-73.7,-89.3],[-56,-71.4],[-31,-66.1],[-44.42,-40.21],[-15,-49.9],[-58.1,-36.1],[-80,-12.7],[-19,-93.3]]
 const seats=[[-53.87,-90.8,4,-.22],[-37.8,-86,4.16,-1.41],[-44,-74.9,4,.18],[-56.9,-81.8,3.76,1.18],[-37,-56,4.52,.075],[-27,-59.5,4,.125],[-12.3,-43,3,-1.82]]
 const tables=[[-36,-75],[-38.7,-83],[-52,-73],[-59,-91],[-32.1,-78]]
 const support=[]
 const bollards=[]
 for(let j=0;j<17;j++)bollards.push([-52.5+j*2.21,-26.78+j*.195])
 const rect=(x,z,w,d,a=0)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*cos(a)+v*sin(a))*.5,z+(v*cos(a)-u*sin(a))*.5])
 const walls=[rect(...subway),rect(...elevator),rect(-46.8,-84.05,6.2,6.4,.217),...seats.map(([x,z,d,a])=>rect(x,z,d,.64,a))]
 const fixed=[...trees.map(([x,z])=>[x,z,.36]),...lampSites.map(m=>[...m,.24]),...bollards.map(m=>[...m,.177]),...tables.map(m=>[...m,.626])]
 const cache=new WeakMap()
 function supplies(k){
   const key=k.shared||k
   if(cache.has(key))return cache.get(key)
   const {T}=k,rand=k.rng(42769)
   const both=T.DoubleSide,all={vertexColors:true,side:both}
   const flat=new T.MeshStandardMaterial({...all,roughness:.74})
   const metal=new T.MeshStandardMaterial({...all,roughness:.39,metalness:.33})
   // Architectural reflections are generated from the eye ray. The blue
   // sky, street-level activity and neighbouring office bays are procedural.
   const glazing=new T.MeshBasicMaterial({side:both})
   glazing.customProgramCacheKey=()=>'Whitehall · curtain wall 1'
   glazing.onBeforeCompile=s=>{
    const pre='varying vec3 vGlassP; varying vec3 vGlassN; varying vec2 vMetric;\n'
    s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vGlassP=(modelMatrix*vec4(position,1.)).xyz;
     vGlassN=mat3(modelMatrix)*normal;
     vMetric=uv;
    `)
    s.fragmentShader=pre+`
      float h21(vec2 p){return fract(43758.514*sin(dot(p,vec2(17.93,42.89))));}
      void office(vec3 pos,vec3 ray,vec4 bounds,float height,float id,inout vec3 nearest){
        vec2 slope=1./(ray.xz+vec2(.0001));
        vec2 a=(bounds.xy-pos.xz)*slope,b=(bounds.zw-pos.xz)*slope;
        vec2 lo=min(a,b),hi=max(a,b);
        float d=max(lo.x,lo.y);
        if(d<=0.||d>min(hi.x,hi.y)||d>=nearest.x||pos.y+ray.y*d>height)return;
        nearest=vec3(d,id,lo.x>lo.y?1.:0.);
      }
      vec3 foyer(){
       if(vMetric.x>990.&&dot(vGlassP-cameraPosition,vGlassN)<0.)discard;
       vec2 panel=floor(vMetric/vec2(1.874,1.49));
       float jitter=h21(panel);
       vec3 eyeDir=normalize(vGlassP-cameraPosition);
       vec3 N=normalize(vGlassN);
       vec3 r=reflect(eyeDir,N);
       r.xz+=.016*(jitter-.5)+.0017*sin(2.2*vMetric.yx);
       vec3 pos=vGlassP-vec3(465.374,0.,2509.01);
       mat2 en=mat2(.8425,.5387,-.5387,.8425);
       pos.xz=en*pos.xz;
       r.xz=en*r.xz;
       vec3 nearHit=vec3(1400.,0.,0.);
       // Low-cost reflection proxies at the surveyed State Street and
       // Whitehall tower bounds. They occlude one another as you turn.
       office(pos,r,vec4(8.,-125.,102.,-41.),202.,1.,nearHit);
       office(pos,r,vec4(-74.,-187.,-36.,-129.),135.,2.,nearHit);
       office(pos,r,vec4(-127.,-191.,-90.,-153.),167.,3.,nearHit);
       office(pos,r,vec4(-14.,-198.,20.,-157.),68.,4.,nearHit);
       office(pos,r,vec4(-23.,-244.,32.,-209.),129.,5.,nearHit);
       office(pos,r,vec4(-122.,-243.,-59.,-208.),136.,6.,nearHit);
       vec3 hit=pos+r*nearHit.x;
       float inside=step(.5,nearHit.y)*step(0.,hit.y);
       vec2 q=vec2(mix(hit.x,hit.z,nearHit.z),hit.y);
       vec2 bay=q/(nearHit.y==1.?vec2(2.68,4.32):vec2(2.43,4.26));
       vec2 f=fract(bay);
       vec2 aa=clamp(fwidth(bay),vec2(.007),vec2(.36));
       float pane=(1.-smoothstep(.397-aa.x,.398+aa.x,abs(f.x-.5)))*
                  (1.-smoothstep(.335-aa.y,.337+aa.y,abs(f.y-.56)));
       vec3 skyC=mix(vec3(.18,.38,.40),vec3(.048,.15,.23),clamp(r.y,0.,1.));
       vec3 stone=mix(vec3(.071,.123,.105),vec3(.22,.261,.194),h21(vec2(nearHit.y,1.91)));
       float row=floor(bay.y);
       float frame=smoothstep(.294,.421,abs(f.x-.5));
       float officeTint=h21(floor(bay));
       float openShade=step(.71,officeTint)*step(.535-.29*officeTint,f.y)*smoothstep(.694,.964,officeTint);
       vec3 tint=mix(vec3(.026,.042,.061),vec3(.069,.099,.112),officeTint);
       tint+=vec3(.056,.05,.031)*openShade;
       tint*=.821+.199*step(.641,f.y)+.252*frame;
       stone*=vec3(.862,.864,.875)*(.94+.09*h21(vec2(row,nearHit.y)));
       vec3 building=mix(stone,tint,pane);
       building*=.749+.48*h21(floor(bay));
       vec3 col=mix(skyC,building,inside*.962);
       col=mix(col,vec3(.029,.058,.042),1.-smoothstep(-.145,.035,r.y));
       float fres=pow(1.-abs(dot(eyeDir,N)),2.);
       float blind=step(.957,fract(vMetric.y/3.08));
       vec3 backing=mix(vec3(.015,.044,.044),vec3(.065,.123,.117),blind);
       float glow=step(.963,fract(vMetric.y/7.9))*step(.39,h21(panel));
       backing+=vec3(.24,.135,.059)*glow;
       vec3 outputC=mix(backing,col,.47+.295*fres+.075*jitter)*(.86+.18*jitter);
       return outputC*(.481+.519*smoothstep(.6,6.5,vMetric.y));
      }
    `+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=foyer();')
   }
   // Preserve the actual flag and transfer beams behind the atrium.
   // Only the near curtain wall has an interior model behind the glass.
   const curtain=new T.MeshBasicMaterial({side:both,transparent:true,depthWrite:false})
   curtain.userData.noShadow=true
   curtain.forceSinglePass=true
   curtain.customProgramCacheKey=()=>'Whitehall · glazing over the public hall'
   curtain.onBeforeCompile=s=>{
      glazing.onBeforeCompile(s)
      s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb=foyer();',`
         vec3 whRay=normalize(vGlassP-cameraPosition);
         float whCos=abs(dot(whRay,normalize(vGlassN)));
         vec2 whTile=vMetric/vec2(1.8486,1.465);
         float whTint=h21(floor(whTile));
         float whTurn=1.-smoothstep(.013,.14,min(fract(whTile.x),fract(whTile.y)));
         vec3 whReflection=foyer();
         diffuseColor.rgb=whReflection*(.821+.099*whTint)+vec3(.004,.009,.015);
         diffuseColor.a=clamp(.519+.111*whTint+.076*whTurn+.236*(1.-whCos),.522,.921);
      `)
   }
   const paving=k.paintSteps(512,512,function* plazaFlags(c,w,h){
     c.fillStyle='#706c63';c.fillRect(0,0,w,h)
     for(let j=0;j<10;j++)for(let i=-1;i<8;i++){
       const v=150+rand()*27
       c.fillStyle='rgb('+v+','+(v-3)+','+(v-9)+')';c.fillRect(64*(i+j%2*.5),j*51.2,63.17,50.49)
     }
     const img=c.getImageData(0,0,w,h),p=img.data
     for(let i=0;i<43000;i++){
       if(i%6144===0)yield
       const u=4*(floor(rand()*w)+floor(rand()*h)*w),t=i%2?-8:11
       for(let a=0;a<3;a++){p[u+a]+=t;p[u+a+4]+=t*.34;p[u+a+w*4]+=t*.28}
     }
     c.putImageData(img,0,0)
   },true)
   paving.wrapS=paving.wrapT=T.RepeatWrapping
   paving.repeat.set(.15,.15)
   const flags=new T.MeshStandardMaterial({...all,roughness:.84,map:paving})
   flags.userData.noShadow=true
   const slabMap=k.shared?.citySlabMap
   if(slabMap){
      flags.customProgramCacheKey=()=>'Whitehall · worn plaza'
      flags.onBeforeCompile=s=>{
         s.uniforms.whStone={value:slabMap}
         s.vertexShader='varying vec2 whPt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwhPt=uv;')
         s.fragmentShader='varying vec2 whPt;uniform sampler2D whStone;\n'+s.fragmentShader.replace('#include <map_fragment>',`
           vec2 p=mat2(.99593,-.08946,.08946,.99593)*(whPt+vec2(33.8,9.165));
           vec2 u=p*vec2(1.201,1.5),q=vec2(floor(u.x-.5*mod(floor(u.y),2.)),floor(u.y));
           vec2 uv=u-vec2(.5*mod(q.y,2.),0.);
           vec2 joint=abs(fract(uv+.5)-.5)*vec2(.833,.667);
           vec2 fw=max(fwidth(p),vec2(.0008));
           vec2 line=(1.-smoothstep(vec2(.0041)-fw*.55,vec2(.0041)+fw*.55,joint))*min(vec2(1.),vec2(.009)/fw);
           float grout=max(line.x,line.y);
           float big=texture2D(whStone,p*.137).g;
           vec3 grit=texture2D(whStone,p*.653).rgb;
           float sat=texture2D(whStone,p*vec2(.271,.479)).g;
           vec2 mapped=uv*vec2(.125,.1);
           vec3 field=textureGrad(map,mapped,dFdx(u)*vec2(.125,.1),dFdy(u)*vec2(.125,.1)).rgb;
           float jitter=fract(sin(dot(q,vec2(13.1,87.61)))*15902.6);
           float runoff=1.-smoothstep(.013,.51,abs(p.y+16.032)+.34*big);
           float door=1.-smoothstep(.45,2.15,-p.y);
           float edgeShade=.33*door+.266*runoff;
           float dry=.783+.42*(grit.g-.242)+.379*(sat-.24)+.454*(big-.25);
           float scuff=1.-smoothstep(.042,.56,length((p-vec2(0.,-6.))*.021));
           float aged=clamp(dry+scuff*.037-edgeShade,.354,1.16);
           vec3 shift=mix(vec3(.937,1.001,1.045),vec3(1.072,.992,.898),jitter);
           diffuseColor.rgb*=(.71*field+.29*grit)*shift*aged*(1.-.579*grout);
         `).replace('#include <roughnessmap_fragment>',`
           #include <roughnessmap_fragment>
           roughnessFactor=clamp(.869-.134*scuff-.12*big+.132*grout,.593,.978);
         `)
         k.weather?.bind(s,'stone')
         k.night?.ground(s)
      }
   }

   const leafMap=k.paintSteps(192,192,function* treeSprays(c){
     c.clearRect(0,0,192,192)
     for(let i=0;i<95;i++){
       if(i===48)yield
       const a=rand()*TAU,d=rand()**.62*83,x=96+d*cos(a),z=96+d*sin(a)
       c.fillStyle=['#7d8b43','#6a8044','#96a45a','#62813a','#657c37','#5d7134','#8d9b53'][i%7]
       c.beginPath();c.ellipse(x,z,5+4*rand(),2.4+2.33*rand(),a+rand()-.4,0,TAU);c.fill()
     }
   })
   const leaves=new T.MeshStandardMaterial({...all,map:leafMap,alphaTest:.38,roughness:.875})
   const atlas=k.paintSteps(1024,512,function* terminalLabels(c,w,h){
     const label=(row,name,fill,bg,size=48)=>{
       c.fillStyle=bg;c.fillRect(0,row*64,w,64);c.textBaseline='middle';c.textAlign='center';c.font='600 '+size+'px Arial'
       c.fillStyle=fill;c.fillText(name,w*.5,row*64+33,984)
     }
     label(0,'STATEN ISLAND FERRY     /     ENTRANCE','#f4f6ef','#21435c',37)
     label(1,'WHITEHALL TERMINAL      •      NEW YORK CITY','#e3eced','#1e4052',34)
     yield
     label(2,'South Ferry     1      Whitehall St    R   W','#fff','#1b1d1e',42)
     label(3,'NEW AMSTERDAM     •     PLEIN & PAVILION','#3b4953','#e6e5de',38)
     yield
     label(4,'EXIT     →       Battery Park     |     State Street','#eee','#203d55',39)
     label(5,'THE STATEN ISLAND FERRY IS FREE','#f5e6c3','#153353')
     yield
     label(6,'SOUTH FERRY      •      BUS TERMINAL','#ffffff','#235a92',46)
     label(7,'SLIP   1                          SLIP   2                          SLIP   3','#f0eccc','#393e49',44)
     for(let [x,v,col] of [[407,'1','#cd291f'],[807,'R','#f5c02f'],[882,'W','#f5c02f']]){
       c.fillStyle=col;c.beginPath();c.arc(x,160,26,0,TAU);c.fill()
       c.fillStyle=v==='1'?'white':'black';c.font='bold 39px Arial';c.fillText(v,x,162)
     }
   })
   const signs=new T.MeshBasicMaterial({map:atlas,side:both})
   const glow=new T.MeshStandardMaterial({color:0xe9dcb8,emissive:0xffde96,emissiveIntensity:.93})
          const output={flat,metal,glazing,curtain,flags,leaves,signs,glow}
   k.phases(function publishTerminal(){cache.set(key,output)})
   return output
 }
 // Light-weight indexed faces. A positive U axis follows the edge, and
 // coordinates for the glazing and paver shaders are expressed in metres.
 function setup(k,m){
   const {T}=k
   const geometry=new Map(),col=new T.Color()
   function quad(mat,c,a,b,d,e,uv=[0,0,1,0,1,1,0,1]){
     let g=geometry.get(mat)
     if(!g)geometry.set(mat,g={p:[],c:[],i:[],uv:[]})
     const j=g.p.length/3
     g.p.push(...a,...b,...d);g.i.push(j,j+1,j+2)
     if(e){g.p.push(...e);g.i.push(j,j+2,j+3)}
     g.uv.push(...uv.slice(0,e?8:6))
     col.setHex(c)
     for(let n=0;n<(e?4:3);n++)g.c.push(col.r,col.g,col.b)
   }
   function flush(){
     for(let [mat,a] of geometry){
       const g=new T.BufferGeometry()
       for(let [name,array,count] of [['position',a.p,3],['color',a.c,3],['uv',a.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,count))
       g.setIndex(a.i);g.computeVertexNormals();k.add(g,mat)
     }
     geometry.clear()
   }
   function poly(p,y,c,mat=m.flat){
     for(const [a,b,d] of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[])){
       const u=p[a],v=p[b],w=p[d]
       quad(mat,c,[u[0],y,u[1]],[w[0],y,w[1]],[v[0],y,v[1]],null,[...u,...w,...v])
     }
   }
   function panel(a,b,y,t,c,mat=m.flat,u=0){
     const l=hypot(a[0]-b[0],a[1]-b[1])
     quad(mat,c,[a[0],y,a[1]],[b[0],y,b[1]],[b[0],t,b[1]],[a[0],t,a[1]],[u,y,u+l,y,u+l,t,u,t])
   }
   function solid(p,y,t,c,roof=c){
     for(let i=0;i<p.length;i++)panel(p[i],p[(i+1)%p.length],y,t,c)
     poly(p,t,roof)
   }
   function local(a,b,fn){
     const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)
     k.group((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,atan2(-dz,dx),()=>fn(l))
   }
   function beam(a,b,y,h,d,c,offset=0){
     local(a,b,w=>k.box(0,y,offset,w,h,d,c))
   }
   function label(id,x,y,z,w,h,yaw=0){
     const a=1-(id+1)/8+.004,b=1-id/8-.004
     const g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv')
     for(let j=0;j<4;j++)uv.setY(j,uv.getY(j)?b:a)
     k.add(g,m.signs,new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
   }
   return {quad,flush,poly,panel,solid,local,beam,label}
 }

 // Twin extrusions give each channel letter a recessed aluminium face
 // with a narrow, deep blue return visible from the approaches.
 function title(k,a,b,lod){
   const {T}=k
   const glyph={
     S:[[[.94,.93],[.73,.995],[.29,1],[.1,.94],[.01,.81],[.04,.66],[.17,.57],[.73,.38],[.79,.3],[.74,.198],[.62,.156],[.32,.16],[.05,.239],[.05,.064],[.265,.003],[.68,.003],[.899,.082],[.99,.228],[.963,.419],[.827,.515],[.282,.695],[.222,.786],[.288,.841],[.62,.855],[.94,.792]]],
     T:[[[.02,1],[.98,1],[.98,.835],[.61,.835],[.61,0],[.39,0],[.39,.835],[.02,.835]]],
     A:[[[0,0],[.375,1],[.624,1],[1,0],[.774,0],[.696,.228],[.302,.228],[.222,0]],[[.354,.391],[.5,.786],[.646,.391]]],
     E:[[[.08,0],[.08,1],[.938,1],[.938,.842],[.294,.842],[.294,.605],[.841,.605],[.841,.447],[.294,.447],[.294,.159],[.968,.159],[.968,0]]],
     F:[[[.08,0],[.08,1],[.938,1],[.938,.842],[.294,.842],[.294,.605],[.841,.605],[.841,.447],[.294,.447],[.294,0]]],
     N:[[[.03,0],[.03,1],[.26,1],[.75,.324],[.75,1],[.965,1],[.965,0],[.732,0],[.241,.669],[.241,0]]],
     I:[[[.09,0],[.09,1],[.91,1],[.91,0]]],
     L:[[[.08,1],[.3,1],[.3,.168],[.935,.168],[.935,0],[.08,0]]],
     D:[[[.072,0],[.072,1],[.54,1],[.793,.938],[.953,.782],[.988,.528],[.955,.238],[.786,.07],[.535,0]],[[.296,.164],[.492,.164],[.647,.2],[.737,.31],[.772,.536],[.752,.71],[.653,.805],[.492,.841],[.296,.841]]],
     R:[[[.079,0],[.079,1],[.629,1],[.841,.953],[.937,.853],[.943,.663],[.843,.528],[.71,.475],[1,0],[.757,0],[.484,.426],[.29,.426],[.29,0]],[[.29,.591],[.575,.591],[.688,.631],[.726,.726],[.683,.811],[.565,.841],[.29,.841]]],
     Y:[[[.369,0],[.369,.4],[0,1],[.247,1],[.493,.582],[.75,1],[1,1],[.605,.393],[.605,0]]]
   }
   const text='STATEN ISLAND FERRY',advance=ch=>ch==='I'?.628:ch===' '?1.67:1.784
   const full=Array.from(text).reduce((v,ch)=>v+advance(ch)+.246,0)
   const dx=b[0]-a[0],dz=b[1]-a[1],angle=atan2(-dz,dx)
   k.group((a[0]+b[0])*.5,5.284,(a[1]+b[1])*.5,angle,()=>{
     let x=-full*.5
     for(const ch of text){
       const w=advance(ch)
       if(ch!==' '){
         const pts=path=>path.map(([u,v])=>new T.Vector2(u*w,v*3.665))
         const shape=new T.Shape(pts(glyph[ch][0]))
         if(glyph[ch][1])shape.holes=[new T.Path(pts(glyph[ch][1]))]
         const g=new T.ExtrudeGeometry(shape,{depth:.287,bevelEnabled:false})
         k.add(g,0x243566,new T.Matrix4().makeTranslation(x,0,0))
         if(!lod){
           const inner=new T.ShapeGeometry(shape)
           const a=new T.Matrix4().makeScale(ch==='I'?.79:.92,.954,1).setPosition(x+w*(ch==='I'?.105:.04),.085,.293)
           k.add(inner,0xc7c5c7,a)
           k.box(x+w*.5,.004,-.251,.128,.558,.243,west)
         }
       }
       x+=w+.246
     }
   })
 }
 // Paint the small parts of the public travel information system once.
 // All artwork is original. The boards do not fetch live departure times.
 const noticeCache=new WeakMap()
 const paper={
   poster:[0,0,340,500],diagram:[340,0,340,500],free:[680,0,340,500],
   entrance:[0,502,512,68],exit:[0,570,512,68],
   doors:[0,638,512,58],closed:[0,696,512,58],
   crumbs:[512,502,248,244],brew:[766,502,248,244],
   coffee:[0,758,512,256],kiosk:[512,758,512,256],
   trash:[0,470,168,30],recycle:[170,470,168,30]
 }
 function terminalGraphics(k,m){
   const key=k.shared||k
   if(noticeCache.has(key)){m.notices=noticeCache.get(key);return}
   const photos=window.CityCafeStrip?.(k),stores=window.CityRetailWalls?.(k)
   const sheet=k.paintSteps(1024,1024,function* notices(c){
     const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
     const label=(x,y,t,f,b,w,a='center')=>{
       c.textAlign=a;c.textBaseline='middle';c.font='bold '+b+'px Arial'
       c.fillStyle=f;c.fillText(t,x,y,w)
     }
     const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
     const shape=(f,...pts)=>{c.fillStyle=f;c.beginPath();for(let [x,y]of pts)c.lineTo(x,y);c.closePath();c.fill()}
     const navy='#15304a',blue='#00518a',orange='#ed7836',white='#fcf5e6',sea='#56bad0',teal='#247594'
     rect(0,0,1024,1024,navy)
     // Harbor poster. Low orange car deck under the two cream passenger decks.
     rect(1,1,338,466,'#6fcfe2')
     circle(99,192,76,'#ffeabcd9')
     const rand=k.rng(3711)
     for(let i=0;i<29;i++){
       const h=rand()*71+14
       rect(1+i*11.61,237-h,13,h,i%4?'#347697':'#5091ab')
     }
     shape(teal,[38,231],[43,167],[52,167],[61,231])
     shape(teal,[69,229],[73,121],[104,116],[111,228])
     rect(86,71,3,52,teal)
     for(let i=0;i<4;i++)rect(189+i*6,162+i*5,8,76,navy)
     rect(181,151,3,83,navy)
     rect(1,232,338,232,teal)
     for(let i=0;i<100;i++)rect(2+rand()*294,237+rand()*117,3+rand()*34,.78+rand()*2.2,i%2?'#45acc1':'#ffeaca87')
     shape(navy,[32,301],[329,301],[305,331],[56,331])
     shape(orange,[32,299],[52,267],[71,267],[81,223],[149,220],[152,205],[183,205],[186,189],[220,189],[230,209],[278,212],[289,262],[310,261],[329,299])
     for(let i=0;i<3;i++){
       rect(68-i*6,226+i*26,216+i*11,19,white)
       for(let j=0;j<14;j++)rect(71-i*6+j*(15.34+i*.77),229+i*26,11,11.5,navy)
     }
     rect(124,183,28,41,orange);rect(123,176,30,9,navy)
     rect(209,146,3,67,white);rect(221,165,3,41,white)
     rect(185,195,31,8,navy);rect(111,200,5,25,navy)
     for(let j=0;j<7;j++)circle(65+j*39,299,5.2,navy)
     label(170,34,'NEW YORK HARBOR',navy,35,298)
     label(170,380,'SEE THE CITY',white,43,313)
     label(170,421,'FROM THE WATER',white,40,313)
     rect(0,469,169,33,'#164584');rect(169,469,171,33,'#1b5d4b')
     label(84,486,'TRASH',white,22,137);label(255,486,'RECYCLE',white,22,137)
     yield
     // The two terminals and the harbor route. Drawn to fit, schematic.
     rect(343,2,334,494,'#efebdf')
     rect(343,2,334,90,blue)
     label(508,30,'Staten Island Ferry',white,32,309)
     label(508,66,'Whitehall Terminal',white,22,296)
     rect(357,103,304,278,'#79c3d5')
     shape('#f9f6e9',[357,103],[512,103],[470,172],[461,194],[357,215])
     shape('#f9f6e9',[585,103],[661,103],[661,381],[576,381],[557,300],[603,242],[576,188],[567,165])
     shape('#f9f6e9',[542,103],[580,103],[532,172],[515,189],[504,179])
     shape('#f9f6e9',[357,302],[446,284],[469,310],[489,338],[514,381],[357,381])
     for(let j=0;j<15;j++)circle(518-j*3.59,183+j*7.81,2.16,blue)
     for(let [x,y]of [[518,183],[463,300]]){circle(x,y,8,navy);circle(x,y,5,orange)}
     label(446,131,'MANHATTAN',navy,19,139)
     label(523,165,'Whitehall',blue,19,99)
     label(409,321,'St. George',blue,18,115)
     label(435,356,'STATEN ISLAND',navy,17,131)
     label(510,418,'25 MINUTES',navy,32,285)
     label(510,457,'Upper New York Bay',navy,22,282)
     rect(681,2,338,495,orange);rect(693,15,314,471,navy)
     label(849,73,'THE FERRY',white,57,289)
     label(849,141,'IS',white,67,299)
     label(849,228,'FREE','#ffcc4b',99,297)
     rect(721,294,260,3,'#ffcc4b')
     label(849,331,'NO TICKETS',white,40,294)
     label(849,377,'REQUIRED',white,40,294)
     label(849,448,'BAY   |   PASSENGERS',white,19,281)
     yield
     for(let [j,cta,bg]of [[0,'ENTRANCE',blue],[1,'EXIT   •   BATTERY PARK','#335367'],[2,'ST. GEORGE    ↑    BOARDING','#126051'],[3,'PLEASE WAIT','#8c342a']]){
       const y=[502,570,638,696][j],h=j<2?68:58
       rect(0,y,512,h,bg)
       if(j<2){
         circle(50,y+34,23,white)
         label(50,y+32,j?'→':'↑',blue,38,36)
       }
       label(j<2?294:256,y+h*.52,cta,white,j?32:44,j<2?411:493)
     }
     for(let [x,tag]of [[512,'BAGELS'],[766,'COFFEE']]){
       rect(x,502,248,244,'#3a2a24')
       label(x+124,614,tag,'#fff2da',38,197)
     }
     for(let j=0;j<2;j++){
       const x=j*512
       rect(x,758,512,256,'#281d1a')
       for(let i=0;i<3;i++)rect(x,826+i*66,512,9,'#887063')
       for(let i=0;i<121;i++)rect(x+rand()*499,795+floor(rand()*3)*66,7+rand()*4,31,['#413637','#877c6d','#458488','#8c5730'][i%4])
     }
   })
   m.notices=new k.T.MeshBasicMaterial({side:k.T.DoubleSide,map:sheet})
   m.notices.userData.noShadow=true
   k.phases(function printShops(){
     photos?.print(sheet,[[3,...paper.crumbs],[0,...paper.brew]])
     stores?.print(sheet,[[0,...paper.coffee],[6,...paper.kiosk]])
     noticeCache.set(key,m.notices)
   })
 }
 function placard(k,m,id,x,y,z,w,h,a=PI){
   const {T}=k,g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv')
   let [l,t,W,H]=paper[id]
   if(id==='poster')H=466
   for(let i=0;i<4;i++)uv.setXY(i,(l+(i%2?W-2.4:2.4))/1024,1-(t+(i<2?2.4:H-2.4))/1024)
   k.add(g,m.notices,new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
 }
 function terminal(k,m,f,lod){
   const {box:B,rod:R}=k,{quad,poly,panel,solid,local,beam,label}=f,fine=!lod,far=lod===2
   const ring=[...body.slice(0,6),[-15.3,84.7],...body.slice(7)]
   // The glass front is skewed from both the pier grid and State Street.
   poly(ring,22.96,0xb2b2ab)
   for(let i=0;i<ring.length;i++){
     const a=ring[i],b=ring[(i+1)%ring.length],w=hypot(b[0]-a[0],b[1]-a[1])
     if(i===5||i===6)continue
     const atrium=i<2||i===ring.length-1
     if(atrium){
       if(i!==0||!fine)panel(a,b,.01,5.13,glass,m.glazing)
       panel(a,b,5.12,22.77,glass,fine?m.curtain:m.glazing,fine?1000:0)
     }else{
       panel(a,b,-1.33,5.1,0x69737a)
       panel(a,b,5.1,8.8,glass,m.glazing)
       panel(a,b,8.8,17.2,0x93999b,m.metal)
       panel(a,b,17.2,20.8,glass,m.glazing)
       panel(a,b,20.8,22.9,0x959ca1)
     }
     local(b,a,L=>{
       B(0,22.901,0,L+.11,.462,.324,brushed)
       if(far)return
       const n=Math.max(1,Math.round(L/(atrium?(fine?1.854:3.71):2.69)))
       B(0,5.117,.095,L,.254,.369,steel)
       if(atrium){
         for(let h=1;h<12;h+=fine?1:2){
           const heavy=h%4===0
           B(0,5.12+h*1.465,.053,L,heavy?.132:.051,heavy?.236:.108,heavy?west:steel)
         }
         if(fine)B(0,22.51,.084,L,.117,.16,edge)
       }else{
         for(let h of [8.76,17.23,19.11,20.78])B(0,h,.069,L,.21,.23,brushed)
         if(fine)for(let j=0;j<L/.522;j++)B(j*.522-L*.5,13,.022,.047,8.19,.082,west)
       }
       for(let j=0;j<=n;j++){
         const x=L*(j/n-.5),large=j%2===0
         if(atrium){
           B(x,13.926,.097,large?.156:.046,17.608,large?.224:.099,large?west:steel)
           if(fine&&large)B(x,13.926,.218,.063,17.561,.042,chrome)
           if(fine&&i!==0){
             B(x,2.55,.089,.12,5.12,.21,brushed)
             if(j===0){
               B(0,.26,.042,L,.45,.18,dark)
               B(0,3.065,.045,L,.151,.18,steel)
             }
           }
         }else{
           B(x,6.95,.055,.116,3.62,.151,steel)
           B(x,19.034,.056,.091,3.64,.129,brushed)
         }
       }
     })
   }
   const fore=[[-70.01,61.02],[-42.55,58.31],[-42.66,54.42],[-13.41,51.77],[-13.09,55.68],[21.3,46.68],[28.17,71.75],[-15.1,85.1],[-71.72,90.6]]
   solid(fore,22.82,23.35,steel,0x626c71)
   if(!far){
     for(let i=0;i<fore.length-1;i++)beam(fore[i],fore[i+1],23.45,.38,.21,west)
     // The high white roof has sparse penetrations and a recessed plant bay.
     k.group(-27.55,23.37,63.12,.097,()=>{
       B(0,.29,0,28.23,.58,8.77,0x565d62)
       for(let s of S){
         B(6.14*s,1.68,.45,10.22,2.5,6.75,brushed)
         B(6.14*s,2.99,.45,10.32,.127,6.82,edge)
         for(let u of [-1,1]){
           R(6.14*s+u*2.44,3,.44,6.14*s+u*2.44,3.289,.44,1.927,0x373f45,16)
           if(fine)for(let j=-4;j<=4;j++)B(6.14*s+u*2.44,3.32,.44+j*.38,2*sqrt(3.7-j*j*.1444),.041,.05,west)
         }
       }
     })
     const r=k.rng(4446)
     for(let i=0;i<19;i++){
       const x=-58+r()*41,z=24+r()*14
       B(x,23.218,z,.614,.536,.682,brushed)
       B(x,23.514,z,.732,.124,.789,edge)
     }
   }
   if(!far){
     // Door pairs, transoms, kickplates, push bars and overhead notices.
     local(end,front,w=>{
       const W=w-.884,n=18,p=W/n
       const pane=(x,y,z,X,Y)=>{
          const g=new k.T.PlaneGeometry(X,Y),uv=g.getAttribute('uv')
          for(let j=0;j<4;j++)uv.setXY(j,x+(j%2?.5:-.5)*X,y+(j<2?.5:-.5)*Y)
          k.add(g,m.curtain,new k.T.Matrix4().makeTranslation(x,y,z))
       }
       if(!fine)B(0,.152,.145,w,.231,.224,0x818583)
       B(0,4.39,.21,w,.404,.292,brushed)
       for(let i=0;i<n;i++){
         const x=(i+.5)*p-W*.5
         if(!fine||i!==9)B(x-p*.5,2.55,.178,.14,5.1,.247,chrome)
         B(x,2.78,.162,p,.12,.191,chrome)
         B(x,3.86,.152,p-.128,.467,.19,0x345964)
         if(!fine)continue
         B(x,4.719,.068,p,.737,.06,glass)
         pane(x,3.45,.061,p,1.37)
         B(x,4.127,.162,p,.066,.162,brushed)
         B(x,3.866,.253,p-.234,.348,.029,i%2?0x244452:0x244857)
         for(let y of [3.736,3.876,4.016])B(x,y,.286,p-.162,.04,.062,west)
         if(openDoor(i)){
           if(i===9)continue
           const center=i===8?0:x,W0=i===8?p*2-.159:p-.156
           for(let s of S){
             const u=center+s*(W0*.5-.044)
             B(u,1.372,-.398,.049,2.61,1.011,glass)
             for(let j of S)B(u,1.375,-.398+j*.511,.106,2.636,.087,brushed)
             for(let y of [.245,1.124,2.623])B(u,y,-.394,.091,y===.245?.342:.162,.966,chrome)
             B(u-.08*s,1.064,-.369,.094,.087,.844,edge)
             B(u,2.653,-.187,.119,.105,.646,dark)
             B(center+s*(W0*.5-.123),2.864,.337,.263,.092,.08,0x74be75)
           }
           // A recessed rubber rib mat and brushed steel sill in each opening.
           B(center,.068,-.718,W0,.012,1.307,0x2e383b)
           for(let j=0;j<9;j++)B(center,.078,-.199-.132*j,W0-.157,.013,.036,0x495455)
           B(center,.066,.173,W0,.019,.418,brushed)
           B(center,.074,.357,W0-.14,.023,.051,west)
           B(center,3.196,.262,W0,.642,.223,0x1b3039)
           placard(k,m,'entrance',center,3.213,.381,W0-.062,.525,0)
           placard(k,m,'exit',center,3.213,.144,W0-.062,.525)
           B(center,3.479,.378,W0-.049,.02,.052,m.glow)
           continue
         }
         B(x,.148,.151,p,.228,.261,0x5e6466)
         for(let s of S){
           const u=x+p*.238*s
           B(u,1.469,.197,p*.427,2.497,.054,0x1b2b30)
           for(let d of S)B(u+d*p*.201,1.442,.287,.073,2.592,.082,brushed)
           for(let h of [.453,1.25,2.634])B(u,h,.279,p*.41,h===.453?.348:.157,.094,chrome)
           pane(u,1.949,.296,.895,1.252)
           pane(u,.911,.296,.895,.586)
           R(u-s*.317,1.026,.404,u-s*.317,1.467,.404,.026,edge)
           for(let h of [1.026,1.467])R(u-s*.317,h,.283,u-s*.317,h,.404,.028,edge)
           B(u+s*.194,2.517,.333,.46,.092,.062,steel)
           B(u,1.5,.32,.88,.057,.012,0xb4c6ca)
           if((i+s)%5===0)placard(k,m,i%2?'free':'diagram',u,1.817,.329,.316,.457,0)
         }
         if(i===1||i===16){
           const w=i===1?3.325:3.611
           B(x,3.257,.317,w,.533,.149,0x1b2b30)
           placard(k,m,'exit',x,3.256,.406,w-.111,.433,0)
         }
       }
       if(fine){
         label(5,0,4.39,.38,8.45,.461)
         for(let side of S){
           B(20.53*side,1.69,.526,.817,1.239,.121,dark)
           B(20.53*side,1.69,.599,.759,1.16,.039,edge)
           placard(k,m,side>0?'free':'diagram',20.53*side,1.694,.628,.716,1.107,0)
           label(1,12.601*side,4.389,.387,7.782,.417)
         }
       }
     })
     title(k,[-14.66,-16.46],[-54.43,-19.77],lod)
   }else{
     beam(front,end,4.956,.46,11.9,steel,4.28)
     beam([-54,-19.7],[-15,-16.5],6.862,2.446,.213,0x525b81)
   }
 }

 function wharf(k,m,f,lod){
   const {box:B,rod:R}=k,{quad,poly,solid,local,beam,label,panel}=f,fine=lod===0,far=lod===2
   // Three loading bays and the glazed observation strip below the pitched
   // photovoltaic canopy. The first two berths share one pier orientation.
   for(let j=0;j<2;j++){
     const a=waterwall[j],b=waterwall[j+1],n=j===0?2:1
     local(a,b,w=>{
       const doors=j===0?[[-23.89,-4.116],[7.64,27.47]]:[[-2.18,18.27]]
       if(fine&&j===0){
         // Opening through the old pier block for passengers looking
         // down the middle slip. Preserve the apron and exterior sill.
         B(0,1.613,-6.62,w,6.731,8.14,0x232b31)
         B(0,13.616,-6.62,w,4.64,8.14,0x232b31)
         B((7.66-w*.5)*.5,8,-6.62,w*.5+7.66,7.198,8.14,0x232b31)
         B((27.379+w*.5)*.5,8,-6.62,w*.5-27.379,7.198,8.14,0x232b31)
       }else B(0,7.115,-6.62,w,17.63,8.14,0x232b31)
       B(0,14.601,-.423,w,.971,1.053,brushed)
       B(0,17.297,.018,w,4.53,.237,0x416074)
       B(0,19.645,-.156,w,.452,.874,brushed)
       B(0,21.377,-2.86,w,3.216,.492,0x45515a)
       B(0,23.334,-1.87,w,.172,4.72,edge)
       B(0,24.61,-.242,w,.192,4.67,0x3b4c67,.0,.587)
       let x=-w*.5
       for(let [lo,hi] of doors.concat([[w*.5,w*.5]])){
         const left=(x+lo)*.5,span=lo-x
         if(span>.03){
           B(left,6.91,-.24,span,14.69,.62,0xaeb6bc)
           if(fine)for(let t=x+.05;t<lo;t+=.257)B(t,7.477,.097,.031,13.69,.127,steel)
         }
         if(lo===hi)break
         const l=hi-lo,u=(hi+lo)*.5
         B(u,4.76,1.83,l,.62,10.31,0x605f59)
         B(u,2.06,.86,l,.396,9.7,dark)
         B(u,14.097,2.996,l,.31,7.14,0x686d73)
         B(u,14.344,6.516,l,.5,.152,0xe67732)
         B(u,11.916,-1.427,l,.622,3.2,steel)
         B(u,7.817,-2.402,l,.285,1.8,rimColor)
         if(!far){
           for(let h of [7.3,10.87,11.22])B(u,h,-3.1,l,.163,.453,brushed)
           for(let side of S){
             B(u+side*(l*.5-.44),7.099,-1.22,.454,14.21,3.456,0x525d61)
             B(u+side*(l*.5-.6),4.071,1.39,.285,2.55,7.31,steel)
             R(u+side*(l*.5-1),5.55,5.1,u+side*(l*.5-1),13.75,.486,.097,0x353a3f)
           }
           for(let h of [2.53,5.21]){
             B(u,h,6.48,l,.354,.355,0xe5a044)
             if(fine)for(let q=-8;q<=8;q++)B(u+q*1.12,h,6.683,.423,.342,.032,rimColor)
           }
           if(fine)for(let q=0;q<10;q++)B(lo+.44+q*l/10,13.72,3,.151,.368,6.78,steel)
         }
         x=hi
       }
       if(!far){
         for(let h of [15,16.45,17.98,19.44])B(0,h,.26,w,.086,.224,edge)
         for(let q=0;q<w;q+=fine?2.97:5.94){
           const x=q-w*.5
           B(x,17.2,.219,.078,4.59,.236,chrome)
           B(x,21.506,-2.512,.097,3.661,.324,steel)
           B(x,24.708,-.17,.095,.079,4.696,brushed,0,.587)
           if(fine)for(let u=1;u<5;u++)B(x+.601*u,24.7,-.17,.021,.044,4.581,steel,0,.587)
         }
         for(let v of [-1,0,1])B(0,24.71-v*.83,-.161+v*1.245,w,.066,.094,brushed)
         if(fine&&j===0)label(1,0,17.257,.426,13.9,.871)
       }
     })
   }
   // The shore records include timber fingers as land at the waterline.
   // Outline each with a low timber wale and cylindrical fender piles.
   const footprints=[
    [[-74.7,94],[-72,120],[-82,136],[-75,141],[-70.4,138],[-66,121],[-66,94]],
    [[-48.5,94],[-42.9,119.4],[-37.3,171.8],[-34.9,175],[-29.1,174.9],[-26.4,170.1],[-32,138],[-34.5,93.6]],
    [[-17.7,91.8],[-11.4,110.7],[1.6,133.6],[7.3,137.9],[15.6,133.2],[9,86.5]],
    [[26.1,81],[51.7,140.3],[55.8,144.6],[62.4,145.8],[65,144.2],[67.2,124.7],[51.8,74.3]]]
   const random=k.rng(759)
   for(let i=0;i<footprints.length;i++){
     const p=footprints[i]
     solid(p,-1.11,.96,0x60574f,0x827f75)
     for(let t=1;t<p.length;t++){
       const a=p[t-1],b=p[t]
       beam(a,b,1.122,.322,.57,0x52473e)
       if(far)continue
       local(a,b,L=>{
         for(let j=.36;j<L;j+=fine?.751:7.2){
           const h=1.87+random()*.56,x=j-L*.5
           const timber=[0x7f6e60,0x665f55,0x928374,0x524c46,0x635c56][floor(random()*5)]
           R(x,-.91,.058,x,h,.067,.342,timber,fine?6:4)
           if(fine&&random()>.79)R(x,h-.062,.067,x,h+.039,.067,.354,0xaaac99,6)
         }
         B(0,.32,.26,L,.21,.194,0x2e3031)
       })
     }
     if(!far)for(const a of [p[2],p[p.length-3]]){
       R(a[0],1,a[1],a[0],3,a[1],.087,brushed)
       R(a[0],2.91,a[1],a[0],3.288,a[1],.239,0xb43726)
     }
   }
 }
 const rimColor=0x2b333b
 function canopy(k,m,f,lod){
   const {T,box:B,rod:R}=k,{beam,quad,poly,panel}=f
   const fine=!lod
   if(fine)support.length=0
   function path(pts,width,steps){
     const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)))
     const left=[],right=[],center=[]
     for(let i=0;i<=steps;i++){
       const a=curve.getPointAt(i/steps),t=curve.getTangentAt(i/steps)
       left.push([a.x+t.z*width*.5,a.z-t.x*width*.5]);right.push([a.x-t.z*width*.5,a.z+t.x*width*.5])
       center.push([a.x,a.z])
     }
     const shape=[...left,...right.slice().reverse()]
     poly(shape,5.152,0xa4a5a3,m.metal)
     poly(shape,4.589,0x757d83,m.metal)
     for(let i=0;i<shape.length;i++){
       const a=shape[i],b=shape[(i+1)%shape.length]
       panel(a,b,4.57,5.18,brushed,m.metal)
       if(fine){
          beam(a,b,5.127,.074,.063,edge)
          if(pts===curl){
            beam(a,b,4.642,.061,.058,0x4c575c)
            beam(a,b,4.595,.056,.072,brushed)
          }
        }
     }
     for(let i=0;i<=steps;i++){
       const [x,z]=center[i]
       if(fine){
         beam(left[i],right[i],4.503,.159,.128,dark)
         if(i%2===0){
           B(x,4.426,z,.505,.076,.446,west)
           B(x,4.372,z,.385,.041,.316,m.glow)
         }
       }
       if(i%6===1||i===steps-1){
         R(x,.017,z,x,4.669,z,.185,steel,10)
         if(fine){
           support.push([x,z])
           R(x,.02,z,x,.232,z,.269,west,10)
           R(x,4.28,z,x,4.597,z,.316,dark,10)
           if(pts===curl){
             R(x,.044,z,x,.129,z,.311,0x545655,10)
             R(x,.219,z,x,.279,z,.239,brushed,10)
             R(x,.269,z,x,.842,z,.207,0x8b9394,10)
             R(x,.814,z,x,.855,z,.209,brushed,10)
             R(x,4.201,z,x,4.291,z,.229,edge,10)
           }
         }
       }
     }
   }
   path(strip,5.28,lod?37:86)
   path(curl,4.69,lod?22:48)
   const shade=[[-56,-10.61],[-11.11,-6.6],[-14.1,-19.6],[-22.7,-18.4],[-47.6,-19.8],[-53.1,-24.7]]
   f.solid(shade,4.61,5.125,brushed,0x959897)
   poly(shade,4.59,0x767c7d)
   if(fine){
      const a=[-53.92,-19.8],b=[-15.23,-16.5]
      beam(a,b,5.202,.243,.857,steel)
      beam(a,b,5.266,.067,.096,edge,-.468)
      beam(a,b,5.099,.044,.071,0x4b555f,-.467)
      beam(a,b,5.156,.111,.103,west,.422)
      for(let j=0;j<4;j++)beam([a[0]-.11-j*.173,a[1]+1.38+j*1.362],[b[0]-.17-j*.123,b[1]+1.38+j*1.362],4.527,.115,.071,brushed)
    }
   if(fine){
     for(let i=0;i<18;i++){
       const x=-53+i*2.176,z=-11.09+(x+56)*.092
       beam([x,z],[x+.71,z-7],4.484,.221,.19,west)
       for(let j of [1,2])R(x+.28*j,4.437,z-2.2*j,x+.28*j,4.54,z-2.2*j,.29,m.glow,8)
     }
   }
 }

 function subwayHouses(k,m,f,lod){
   const {box:B,rod:R}=k,{label}=f
   for(let [x,z,w,d,a] of [subway,elevator])k.group(x,0,z,a,()=>{
     const big=w>9,Y=big?4.81:5.441
     B(0,Y*.5,0,w,Y,d,0x213740)
     B(0,Y-.148,0,w+.43,.234,d+.35,rimColor)
     B(0,Y+.056,0,w-.11,.148,d-.08,sky)
     for(let s of S){
       for(let j=0;j<6;j++){
         B(w*(j/5-.5),Y*.5,s*d*.5,.146,Y,.191,0x222f33)
         B(w*.5*s,Y*.5,d*(j/5-.5),.19,Y,.115,0x1c292f)
         B(w*(j/5-.5),Y+.134,0,.088,.13,d+.313,west)
       }
       for(let h of [.363,2.946,Y-.68]){
         B(0,h,d*.5*s,w+.149,.131,.181,0x4c595d)
         B(w*.5*s,h,0,.181,.131,d,0x3a434a)
       }
       if(big){
         B(0,1.485,d*.5*s,8.516,2.87,.34,0x0d171a)
         B(0,3.296,(d*.5+.09)*s,9.628,.826,.38,soot)
         label(2,0,3.294,(d*.5+.311)*s,8.992,.648,s===1?0:PI)
         for(let u of [-3.75,-2.95,0,2.95,3.75])R(u,.21,d*.5*s,u,2.94,d*.5*s,.075,brushed)
       }else{
         B(0,1.373,s*d*.51,2.66,2.749,.284,west)
         for(let q of S)B(q*.553,1.386,s*(d*.51+.148),1.075,2.447,.139,steel)
       }
     }
     if(!lod)for(let j=0;j<9;j++)B(0,Y+.151,(j-4)*d/8,w+.252,.129,.11,west)
   })
 }
 function pavilion(k,m,f,lod){
   const {box:B,rod:R}=k,{quad,label}=f
   const x=-46.83,z=-84.16,angle=.22
   // Four swept roof lobes and folded walls of the New Amsterdam Pavilion.
   // The corner returns roll over the top of the service counters.
   function point(a,h,r){
     return [x+cos(a)*r,h,z+sin(a)*r]
   }
   const n=lod?5:12
   for(let j=0;j<4;j++){
     let a=j*PI*.5-angle
     for(let i=0;i<n;i++){
       const A=i/n,D=(i+1)/n
       function curve(u,h){
         let e=a+(u-.5)*PI*.5
         const r=3.72+4.11*Math.pow(sin(PI*u),1.31)
         return point(e,4.57+.251*sin(PI*u)+h,r)
       }
       const t=curve(A,0),u=curve(D,0),v=curve(A,-.318),w=curve(D,-.318)
       quad(m.flat,0xf4f4ec,[x,5.174,z],t,u)
       quad(m.flat,white,v,w,u,t)
       quad(m.flat,0xb9b8b4,[x,3.926,z],w,v)
       function leg(t,h){
         const b=3.045+1.28*Math.pow(sin(t*PI),2)
         return point(a+(t-.5)*PI*.5,h,b+(h-.1)*.061)
       }
       const glassSide=A<.55&&D>.024
       quad(m.flat,glassSide?glass:white,leg(A,.079),leg(D,.079),glassSide?leg(D,3.829):w,glassSide?leg(A,3.829):v)
       if(glassSide)quad(m.flat,white,leg(A,3.829),leg(D,3.829),w,v)
     }
     const theta=PI*.5-a+.29
     const [xx,,zz]=point(a-.29,0,4.56)
     k.group(xx,0,zz,theta,()=>{
       B(0,.547,0,2.91,1.06,.74,west)
       B(0,1.137,0,3.33,.12,.913,0xbfc1be)
       B(0,1.92,-.317,2.993,1.63,.063,0x273336)
       if(!lod){
         label(3,0,2.571,.062,3.09,.221)
         for(let a of S)B(a*1.44,1.909,-.061,.11,1.621,.193,brushed)
         for(let k=-4;k<=4;k++)B(.254*k,1.495,-.089,.135,.482,.147,[0x876953,0x567468,0x3c4b3c][(k+4)%3])
       }
     })
   }
 }
 function greens(k,m,f,lod){
   const {box:B,rod:R}=k,{quad}=f,r=k.rng(393116)
   for(let [x,z,size] of trees){
     B(x,.056,z,1.7,.09,1.7,0x38372d)
     R(x,.045,z,x+.146,size*.81,z-.104,.136,0x443831,7)
     const N=lod?3:18
     for(let s=0;s<N;s++){
       const a=s*2.4,y=size*(.5+s/N*.85),reach=2.769*(.55+.45*sin(s/N*PI))*(.55+r()*.45)
       const X=x+cos(a)*reach,Z=z+sin(a)*reach
       R(x+.124,y*.571,z-.105,X,y,Z,lod?.045:.033,0x504437,4)
       for(let i=0;i<(lod?6:16);i++){
         const A=r()*TAU,h=lod?1.84:.781+r()*.39,u=sin(A)*h,v=cos(A)*h,d=r()*1.38
         const xx=X+d*sin(A),zz=Z+d*cos(A),Y=y+r()*.981-.216
         const col=[0xfdf0bc,0xd9d587,0xadb688,0xbbcaa4,0xffebae][floor(r()*5)]
         quad(m.leaves,col,[xx-u,Y-.52*h,zz-v],[xx+u,Y-.52*h,zz+v],[xx+u-.64*v,Y+h*.58,zz+v+.64*u],[xx-u-.64*v,Y+h*.58,zz-v+.64*u])
       }
     }
   }
 }
 function ground(k,m,f,lod){
   const {box:B,rod:R}=k,{quad,beam,poly,label}=f
   poly(plaza,H,0xffffff,m.flags)
   // Broad fields of alternating cool and warm granite in the main promenade.
   for(let j=0;j<6;j++){
     const z=-92+j*10.34,u=-29.5+.168*(z+88),v=-41.46+.088*(z+88)
     const p=[[u,z],[u+6.18,z-.67],[u+7.02,z+5.264],[u+.84,z+5.934]]
     poly(p,.048,0xc4bdb4,m.flags)
     if(j<4)poly(p.map(([x,t])=>[x+v-u,t]),.047,0xd0d3d5,m.flags)
   }
   for(let i=0;i<10;i++){
     const x=-73.41+i*6.4
     beam([x,-99],[x+.199,-93],.053,.011,.155,0xafa997)
   }
   if(lod)return
   for(let [x,z] of bollards){
     R(x,.041,z,x,.092,z,.201,0x525a5e,10)
     R(x,.069,z,x,.219,z,.147,0x707479,10)
     R(x,.216,z,x,1.009,z,.127,0x919da4,10)
     R(x,.967,z,x,1.023,z,.131,0x545e67,10)
     R(x,1.013,z,x,1.064,z,.133,edge,10)
     R(x,.184,z,x,.247,z,.146,brushed,10)
     B(x-.072,.565,z-.094,.021,.584,.028,0xbcc5c8)
   }
   for(let [x,z] of lampSites){
     R(x,.063,z,x,.27,z,.278,west)
     R(x,.269,z,x,4.627,z,.097,steel)
     R(x,4.411,z,x,5.006,z,.287,white,10)
     for(let y of [4.314,4.5,4.69,4.88,5.07])R(x,y,z,x,y+.055,z,y>5?.571:.364,dark,10)
   }
   for(let [x,z,w,a] of seats)k.group(x,0,z,a,()=>{
     for(let j=0;j<6;j++)B(0,.501,.103*(j-2.5),w,.065,.072,0xb2afa6)
     for(let j=0;j<5;j++)B(0,.597+j*.075,-.244-.014*j,w,.046,.072,chrome)
     for(let s=-1;s<=1;s++){
       for(let y of S)B((w*.5-.263)*s,.261,.212*y,.117,.51,.074,west)
       B((w*.5-.263)*s,.664,-.263,.059,.592,.082,west,-0,-.11)
       B((w*.5-.263)*s,.723,-.037,.08,.046,.528,steel)
     }
   })
   for(let [x,z] of tables){
     R(x,.073,z,x,.791,z,.063,steel)
     R(x,.789,z,x,.864,z,.563,white,12)
     for(let a of [.63,2.738,4.91])k.group(x+1.034*cos(a),0,z+1.034*sin(a),PI*.5-a,()=>{
       R(0,.079,0,0,.471,0,.057,west)
       R(0,.47,0,0,.53,0,.234,0xc9bb87)
       B(0,.731,.231,.434,.263,.049,0x937855)
     })
   }
   for(let [x,z] of [[-45,-32],[-49,-61],[-66,-81],[-19,-58]]){
     for(let i=0;i<2;i++){
       const u=x+i*.777
       const bin=i?0x325c53:0x214363
       R(u,.043,z,u,.177,z,.317,0x202927,12)
       R(u,.162,z,u,1.029,z,.319,bin,12)
       R(u,.145,z,u,.19,z,.331,0x474d4e,12)
       R(u,.979,z,u,1.104,z,.348,rimColor,12)
       R(u,1.092,z,u,1.127,z,.346,0x505558,12)
       R(u,1.117,z,u,1.153,z,.263,0x3c4142,12)
       R(u,1.142,z,u,1.161,z,.203,0x090b0b,12)
       for(let j=0;j<12;j++){
          const a=j*PI/6
          B(u+.317*sin(a),.419,z+.317*cos(a),.021,.443,.021,i?0x174239:0x0f2c4c,a)
       }
       for(let a of [PI,.36]){
          B(u+.317*sin(a),.794,z+.317*cos(a),.376,.131,.024,bin,a)
          placard(k,m,i?'recycle':'trash',u+.342*sin(a),.79,z+.342*cos(a),.363,.094,a)
       }
     }
   }
   for(let [x,z] of [[-78,-81],[-58,-62],[-69,-12]]){
     R(x,.05,z,x,3.167,z,.09,steel)
     B(x,2.669,z,1.423,.472,.098,0x225581)
     label(6,x,2.681,z-.062,1.38,.182,PI)
   }
 }
 // Public route. The centre flight and both pairs of escalators share
 // a continuous walking surface, with separate rails at their actual edges.
 const AX=-33.80,STEP=.064,UP=5.07,LOW=-1.58,HIGH=11.28,SPAN=HIGH-LOW
 const faceZ=x=>-9.165+(x-AX)*3.97/44.2
 const accessPitch=(hypot(44.2,3.97)-.884)/18
 const openDoor=i=>i===8||i===9||i===4||i===13
 const lines=[-7.14,-5.08,-3.034,3.034,5.08,7.14]
 const chairs=[],posts=[]
 // Three sinuous runs of passenger seats. The curves, pedestal sections
 // and sizes are original approximations of the stone furniture.
 for(const [i,x] of [-54.67,-40.204,-13.891].entries()){
   const n=i===1?10:9
   for(let j=0;j<n;j++){
     const t=j*.541+i*.73,z=30.13+2.847*j
     chairs.push([x+1.503*sin(t),z,atan2(.811*cos(t),2.847),j+i*12])
   }
 }
 for(let x of [-57.433,-43.372,-20.322,-2.661])for(let z of [16.78,32.64,49.07])posts.push([x,z])
 for(let x of [-43.372,-24.228])posts.push([x,-.225])
 function feet(x,z){
   const u=x-AX
   if(z<faceZ(x)-.44||x< -64.332||x>13.98||z>81.715)return null
   if(z<LOW)return Math.abs(u)<21.72?STEP:null
   if(z<HIGH)return Math.abs(u)<7.43?STEP+(UP-STEP)*(z-LOW)/SPAN:null
   if(z<62.64)return x<(z<34?3.36:13.99)?UP:null
   return x> -34.19&&x< -18.42?UP:null
 }
 function barred(x,z){
   const X=Math.abs(x-AX),edge=z-faceZ(x)
   if(edge<.919){
     if(edge<-.68||X>22.14)return false
     const q=X*1.004028
     return q>accessPitch-.258&&Math.abs(q-4.5*accessPitch)>accessPitch*.5-.357
   }
   if(z>=LOW-.36&&z<=HIGH+.41){
     if(X>=7.09||lines.some(a=>Math.abs(x-AX-a)<.305))return true
   }else if(z<LOW&&X>21.29)return true
   else if(z>HIGH){
     if(x< -63.78||x>13.49||x>2.91&&z<34.43||z>81.2)return true
     if(z>62.27&&(x< -33.913||x> -18.748))return true
     if(z>59.566&&z<63.33&&x> -35&&x< -17.61&&Math.abs(x+26.33)>7.103)return true
     if(z>26.2&&z<56.31&&x< -60.777||z>36.871&&z<55.367&&x>10.221)return true
     if(z<11.962&&X>7.09)return true
     if(z>=28.5&&z<57.75)for(const [u,v,a] of chairs){
       const dx=x-u,dz=z-v
       if(Math.abs(dz)<1.86&&Math.abs(dx*cos(a)-dz*sin(a))<.976&&Math.abs(dx*sin(a)+dz*cos(a))<1.635)return true
     }
   }
   return posts.some(([u,v])=>(x-u)**2+(z-v)**2<.734)
 }
 const phased=(k,...stages)=>k.phases?k.phases(...stages):stages.forEach(fn=>fn())
 const roomMaps=new WeakMap()
 function roomMaterials(k){
   const {T}=k,inv=k.frame().clone().invert(),seed=k.rng(8014)
   const stone=k.tex(256,256,c=>{
      const a=c.createImageData(256,256),p=a.data
      for(let i=0;i<p.length;i+=4){
         const v=192*seed()+48
         p[i]=v;p[i+1]=seed()*199+34;p[i+2]=v;p[i+3]=255
      }
      c.putImageData(a,0,0)
   })
   stone.wrapS=stone.wrapT=T.RepeatWrapping
   const lit=new T.MeshBasicMaterial({side:T.DoubleSide,map:stone,vertexColors:true})
   lit.userData.noShadow=true
   lit.customProgramCacheKey=()=>'Whitehall · daylit concourse'
   lit.onBeforeCompile=q=>{
     q.uniforms.hallInv={value:inv}
     const vars='uniform mat4 hallInv;varying vec3 Wp;varying vec3 Wn;varying float field;\n'
     q.vertexShader=vars+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n Wp=(hallInv*vec4(position,1.)).xyz;Wn=mat3(hallInv)*normal;field=uv.x;')
     q.fragmentShader=vars+q.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 eye=(hallInv*vec4(cameraPosition,1.)).xyz;
       vec3 ray=normalize(Wp-eye);
       vec3 n=normalize(Wn);n*=sign(-dot(n,ray));
       float x=Wp.x,z=Wp.z,y=Wp.y;
       float pier=y-(z>10.?5.07:.064);
       float daylight=1.-smoothstep(-5.,39.,z);
       float dock=smoothstep(60.,84.,z);
       float ambient=.501+.501*daylight+.443*dock;
       float front=1.-smoothstep(38.,61.,z);
       float band=abs(z-49.07);
       float j=min(min(abs(x+57.433),abs(x+43.372)),min(abs(x+20.322),abs(x+2.661)));
       float az=min(min(abs(z-16.78),abs(z-32.64)),band);
       float nearLamp=sqrt(j*j+az*az);
       vec3 c=diffuseColor.rgb;
       if(field<.5){
         float side=.774+.217*dot(n,normalize(vec3(.295,.866,-.168-.723*daylight+.69*dock)));
         float light=1.-smoothstep(.02,3.38,abs(pier-3.422));
         float above=.427+.573*smoothstep(.01,.773,pier);
         c*=side*ambient*above*(.815+.185*smoothstep(.015,.718,pier));
         c+=vec3(.536,.435,.274)*light*exp(-nearLamp*1.35)*smoothstep(3.11,4.54,pier);
         c+=vec3(.77,.56,.335)*exp(-abs(y-13.414)*1.93)*smoothstep(21.6,27.,z);
         c+=vec3(.086,.121,.183)*daylight*max(0.,-n.z);
       }else if(field<1.5){
         // Aggregate floor with four flowing pigment bands. Gloss traces the
         // ceiling fixtures, orange gate indicators and entry curtain wall.
         vec2 grain=texture2D(map,Wp.xz*.317).rg;
         float curve=x+4.405*sin((z+x*.24)*.083);
         float a=abs(fract((curve+.876)/9.642)-.5);
         vec3 stone=mix(vec3(.111,.146,.151),vec3(.314,.347,.346),smoothstep(.105,.109,a));
         if(curve> -39.25&&curve< -29.46)stone*=vec3(1.27,.982,.864);
         vec2 line=abs(fract(Wp.xz*.41+.5)-.5);
         float joint=min(line.x,line.y);
         vec2 fleck=texture2D(map,Wp.xz*1.661).rg;
         vec2 wear=texture2D(map,Wp.xz*.041).rg;
         c=stone*(.685+.226*grain.r+.337*fleck.g+.127*wear.r)*(.493+.368*daylight+.269*dock);
         c+=vec3(.118,.107,.101)*smoothstep(.771,.814,fleck.r);
         c*=.711+.289*smoothstep(.21,1.71,min(abs(x+61.251),abs(x-10.61))+(1.-smoothstep(24.,33.,z))*8.);
         float jamb=min(min(abs(x+64.22),abs(x-13.92)),abs(z-62.63));
         c*=.573+.427*smoothstep(.085,1.316,jamb);
         c*=.89+.11*smoothstep(.001,.003+fwidth(joint),joint);
         c*=.35+.65*smoothstep(.24,1.686,nearLamp);
         // Contact under the granite furniture, extending into a broad
         // ambient shadow that follows each row's serpentine centreline.
         if(z>27.7&&z<57.43){
           float cell=clamp(floor((z-30.13)/2.847+.5),.0,9.);
           float phase=cell*.541;
           vec3 local=abs(vec3(x)+vec3(54.67,40.204,13.891)-1.503*sin(vec3(phase)+vec3(0.,.73,1.46)));
           float xmin=cell<8.51?min(local.y,min(local.x,local.z)):local.y;
           float span=abs(z-30.13-2.847*cell);
           float contact=length(vec2(xmin,max(.0,span-.74)));
           c*=.493+.507*smoothstep(.11,1.269,contact);
         }
         c*=.7+.3*smoothstep(0.,1.9,abs(z-62.646));
         vec2 refl=Wp.xz+ray.xz*(8.15/max(.09,-ray.y))+.066*grain;
         vec2 pat=abs(fract(refl/3.83+.5)-.5);
         float halo=1.-smoothstep(.0,.292,length(pat));
         vec2 port=Wp.xy+vec2(ray.x,-ray.y)*(max(.0,80.8-z)/max(ray.z,.001));
         float area=(1.-smoothstep(5.,9.23,abs(port.x+26.25)))*(1.-smoothstep(8.,17.,port.y));
         vec2 rise=Wp.xy+vec2(ray.x,-ray.y)*((62.377-z)/max(.01,ray.z));
         float door=min(abs(rise.x+26.33),min(abs(rise.x+55.17),abs(rise.x-4.94)));
         float amber=(1.-smoothstep(2.01,3.04,door))*(1.-smoothstep(.329,.771,abs(rise.y-8.841)));
         amber*=smoothstep(.1,.82,ray.z)*(.43+.52*grain.y);
         float sill=(1.-smoothstep(6.98,8.1,door))*(1.-smoothstep(.034,.469,abs(rise.y-7.773)));
         vec2 glass=Wp.xy+vec2(ray.x,-ray.y)*((z+9.)/max(.001,-ray.z));
         float grid=smoothstep(0.,.162,abs(fract(glass.x/3.71)-.5))*smoothstep(0.,.129,abs(fract(glass.y/3.057)-.5));
         float glint=exp(-.52*nearLamp)*smoothstep(.26,.69,nearLamp);
         c+=vec3(.036,.028,.019)*(halo+glint)+vec3(.276,.093,.016)*amber;
         c+=vec3(.061,.057,.04)*sill*smoothstep(.33,.9,ray.z);
         c+=vec3(.188,.263,.316)*(area*smoothstep(.1,.89,ray.z)+(.31+.69*grid)*daylight*(1.-smoothstep(6.,25.,glass.y))*smoothstep(.09,.741,-ray.z));
       }else if(field<2.5){
         float rim=min(min(63.04-z,abs(z-21.24)),min(abs(x+64.),abs(x-13.71)));
         float q=x/.687;
         float seam=abs(fract(q+.5)-.5);
         float panel=.834+.086*fract(sin(floor(q)*7.16)*2752.);
         float bays=abs(fract((z-21.252)/4.115+.5)-.5);
         panel*=.699+.301*smoothstep(.003,.009+fwidth(bays),bays);
         vec2 lamp=abs(fract(Wp.xz/3.83+.5)-.5);
         float strip=smoothstep(.003,.009+fwidth(q),seam);
         float gloss=exp(-.44*nearLamp);
         float spot=1.-smoothstep(.004,.017+fwidth(lamp.y),length(lamp));
         float vent=1.-smoothstep(.045,.046+min(fwidth(q)*.07,.017),abs(fract((x+43.372)/11.11+.5)-.5));
         vent*=1.-smoothstep(.027,.032+fwidth(bays),abs(bays-.273));
         float ribs=smoothstep(.117,.121+min(.139,fwidth(z)*14.),abs(fract(z*19.4+.5)-.5));
         c=vec3(.304,.317,.329)*(.591+.317*daylight+.778*gloss)*panel*(.468+.532*strip);
         c*=1.-(.152+.312*ribs)*vent;
         c+=vec3(1.,.777,.455)*exp(-max(rim,.0)*2.161)+vec3(2.31,2.15,1.86)*spot;
         c+=vec3(.082,.131,.192)*daylight*pow(abs(ray.z),6.);
       }else if(field<3.5){
         float g=texture2D(map,(Wp.xy+vec2(1.,.47)*z)*1.4).r;
         c*=.31+1.72*g;
         c*=.54+.56*max(.0,n.y)+.22*max(.0,-n.x);
       }else if(field<4.5)c*=4.53;
       else{
         float grid=(abs(n.x)>.7?z:x)*5.977;
         c*=.501+.222*daylight-.131*(1.-smoothstep(.01,.022+min(.087,fwidth(grid)),abs(fract(grid+.5)-.5)));
         c*=.401+.599*smoothstep(.02,1.517,pier);
         c*=.751+.249*smoothstep(.01,.818,abs(y-9.784));
         c*=.845+.144*texture2D(map,vec2(grid*.021,y*.058)).g;
       }
       diffuseColor.rgb=c;
     `)
   }
   const pane=new T.MeshBasicMaterial({color:0x7094a2,opacity:.136,transparent:true,depthWrite:false,side:T.DoubleSide})
   pane.userData.noShadow=true
   let g
   const atlas=k.tex(1024,1024,c=>{g=c})
   const signs=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide})
   signs.userData.noShadow=true
   function wayfinding(){
     g.textAlign='center';g.textBaseline='middle'
     for(let [i,t,color,bg,size] of [
        [0,'STATEN ISLAND FERRY    ↑    BOARDING','#fefefa','#113959',44],
        [1,'EXIT      ↓      South Ferry      •      Whitehall Street','#ffffff','#1c364c',38],
        [2,'ST. GEORGE     /     STATEN ISLAND','#f1e9d6','#172535',45],
        [3,'THE FERRY IS FREE    •    NO TICKETS REQUIRED','#f2f0e6','#21282c',38],
        [4,'NEWS & GIFTS      ·      SNACKS     DRINKS','#fff0c0','#383230',43],
        [5,'INFORMATION       •       HARBOR','#dde9ef','#14446b',45],
        [6,'ESPRESSO      ·      COFFEE      ·      BAKERY','#f9d3aa','#251916',39],
        [7,'←   RESTROOMS          ELEVATORS   →','#fcfcfa','#183453',44]]){
         g.fillStyle=bg;g.fillRect(0,i*64,1024,64);g.fillStyle=color;g.font='bold '+size+'px Arial';g.fillText(t,512,i*64+33,969)
     }
   }
   function amberRows(){
     for(let i=0;i<3;i++){
       const y=512+96*i
       g.fillStyle='#221f20';g.fillRect(0,y,512,96)
       g.font='bold 78px Arial';g.shadowColor='#ed3800';g.shadowBlur=17;g.fillStyle='#ffba47';g.fillText('DOOR  '+(i+1),256,y+51,487);g.shadowBlur=0
       g.fillStyle='#19151396'
       for(let j=0;j<86;j++)g.fillRect(j*6,y,1,96)
       for(let j=0;j<16;j++)g.fillRect(0,y+j*6,512,1)
     }
     const colors=['#1a405c','#ac4c39','#29818d','#74855a']
     for(let i=0;i<4;i++){
       const x=512+i*128
       g.fillStyle=colors[i];g.fillRect(x,512,128,288)
       g.fillStyle='#fff2ca';g.font='bold 30px Georgia';g.fillText(['NYC','NY','CITY','THE'][i],x+64,543)
       g.beginPath();g.arc(x+65,635,48-i*3,0,TAU);g.fillStyle=['#d77d3c','#ecb87c','#1d5157','#e7d0ac'][i];g.fill()
       for(let j=0;j<8;j++){
         g.fillStyle=j%2?'#20292f':'#394a57'
         const d=26+((37*(i+j))%68)
         g.fillRect(x+9+14*j,731-d,14,d)
       }
       g.fillStyle='#f7e7dc';g.font='bold 14px Arial';g.fillText(['NEW YORK','THE DAILY','HARBOR','JOURNAL'][i],x+64,756,111)
     }
   }
   function flag(){
     for(let j=0;j<13;j++){
       g.fillStyle=j%2?'#eeeae4':'#aa213b';g.fillRect(0,800+j*17,414,17)
     }
     g.fillStyle='#173561';g.fillRect(0,800,164,119)
     g.fillStyle='#fff'
     for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++){
       g.beginPath();g.arc(14+i*27+13*(j%2),811+j*12,3,0,TAU);g.fill()
     }
     g.fillStyle='#25272a';g.fillRect(416,800,608,224)
     g.fillStyle='#eea43c';g.font='bold 32px Arial';g.fillText('ST. GEORGE',566,849)
     g.fillStyle='#fff3db';g.font='bold 21px Arial';g.fillText('STATEN ISLAND FERRY',566,898)
     g.fillStyle='#efd7bb';g.font='19px Arial';g.fillText('Travel time   •   approx. 25 minutes',566,951,281)
     g.fillStyle='#ffb260';g.fillRect(443,924,246,2)
     g.fillStyle='#201915';g.fillRect(716,800,308,224)
     for(let n=0;n<2;n++){
       const y=800+112*n
       g.fillStyle='#f4bb7d';g.font='bold 20px Georgia'
       g.fillText(n?'BAKERY':'COFFEE',870,y+20)
       g.fillStyle='#cc956d';g.fillRect(766,y+38,211,2)
       g.fillStyle='#fff2da';g.font='17px Arial'
       g.fillText(n?'Bagels    /    Croissants':'Espresso    /    Cappuccino',870,y+62)
       g.fillText(n?'Muffins    /    Soft pretzels':'Drip coffee    /    Chai latte',870,y+86)
     }
     atlas.needsUpdate=true
     roomMaps.set(k.shared||k,{lit,pane,signs})
   }
   phased(k,wayfinding,amberRows,flag)
 }
 function waitingRoom(k,m){
   const {T,add,group:G}=k,maps=roomMaps.get(k.shared||k),{lit,pane,signs}=maps
   const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,14),flat=new T.PlaneGeometry()
   const M=new T.Matrix4(),V=new T.Vector3(),C=new T.Color(),euler=new T.Euler(),types=new Map()
   for(let g of [cube,tube]){
     const a=g.attributes,b=a.position.count
     g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(b*3),3))
   }
   function item(g,x,y,z,w,h,d,c,type=0,a=0,tilt=0){
     const {uv,color}=g.attributes
     C.setHex(c)
     if(types.get(g)!==type){for(let j=0;j<uv.count;j++)uv.setX(j,type);types.set(g,type)}
     for(let j=0;j<color.count;j++)color.setXYZ(j,C.r,C.g,C.b)
     add(g,lit,M.makeRotationFromEuler(euler.set(tilt,a,0,'YXZ')).scale(V.set(w,h,d)).setPosition(x,y,z))
   }
   const B=(...params)=>item(cube,...params)
   const pole=(x,z,y,t,r,c,type=0)=>item(tube,x,(y+t)*.5,z,r,t-y,r,c,type)
   const glass=(x,y,z,w,h,a=0)=>add(flat,pane,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
   const atlas=new T.PlaneGeometry(),uv=atlas.attributes.uv
   function pic(id,x,y,z,w,h,a=PI,roll=0){
     const [X,Y,W,D]=id<8?[0,id*64,1024,64]:id<11?[0,512+96*(id-8),512,96]:id<15?[512+128*(id-11),512,128,288]:id===15?[0,800,414,221]:id===16?[416,800,300,224]:[716,id===17?800:912,308,112]
     for(let j=0;j<4;j++)uv.setXY(j,(X+(j%2?W-2:2))/1024,1-(Y+(j<2?2:D-2))/1024)
     add(atlas,signs,M.makeRotationFromEuler(euler.set(0,a,roll,'YXZ')).scale(V.set(w,h,1)).setPosition(x,y,z))
   }
   function passenger(x,z,a,h=0,role){
     const b=k.frame().elements
     if(!k.parent?.userData||k.parent===k.scene)return
     ;(k.parent.userData.diners??=[]).push([b[12]+b[0]*x+b[8]*z,b[14]+b[2]*x+b[10]*z,atan2(b[8],b[10])+a,b[13]+UP+.011,h,false,-.112,!!role,role])
   }
   const cream=0xd7d9d7,light=0xffedc9,brass=0xcf9352,alu=0xb8c1c4,apron=0x5b6269
   function slab(points,y,type,reverse=false){
     const g=new T.BufferGeometry()
     const p=points.map(([x,z])=>new T.Vector2(x,z))
     const indices=T.ShapeUtils.triangulateShape(p,[]).flat()
     g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,y,z]),3))
     g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(()=>[type,0]),2))
     g.setAttribute('color',new T.Float32BufferAttribute(points.flatMap(()=>[1,1,1]),3))
     g.setIndex(reverse?indices:indices.reverse());add(g,lit)
   }
   function entry(){
     slab([[-55.914,-11.368],[-11.682,-7.386],[-11.69,LOW],[-55.912,LOW]],STEP,1)
     slab([front,end,[10.103,21.418],[-72.456,21.418],[-79.206,5.342]],22.266,2,true)
     // The atrium is enclosed by the exterior curtain wall and upper deck.
     for(const s of S){
       const x=AX+21.742*s
       B(x,2.591,-6.471,.361,5.189,10.116,alu,5)
       B(AX+s*14.577,2.533,-1.425,14.52,5.086,.305,alu,5)
       B(AX+s*14.574,.342,-1.639,14.491,.623,.132,apron)
       B(AX+s*14.471,2.753,-1.682,10.71,.834,.13,dark)
       pic(s>0?7:5,AX+s*14.471,2.747,-1.761,10.296,.685)
       B(AX+s*13.953,2.516,4.993,13.211,5.074,12.715,apron)
       // Balcony faces framing the view back to the city.
       const u=s>0?-17.588:-53.121
       const w=s>0?17.926:24.05
       B(u,4.803,4.971,w,.534,12.741,alu,5)
       B(u,4.843,-1.464,w,.107,.068,edge)
       B(u,5.671,-1.279,w,1.244,.076,steel)
       B(u,6.308,-1.291,w,.089,.119,chrome)
       for(let i=-3;i<=3;i++){
         B(AX+14.453*s+i*1.253,1.348,-1.603,1.189,2.532,.086,apron)
         B(AX+14.453*s+i*1.253,1.37,-1.676,1.093,2.341,.096,glassTint)
         B(AX+14.453*s+i*1.253,1.032,-1.75,1.176,.137,.071,brushed)
       }
       B(AX+s*7.318,2.573,4.834,.224,5.014,12.743,apron)
       B(AX+s*7.156,5.771,4.888,.111,1.206,12.894,steel)
       B(AX+s*7.132,6.427,4.888,.116,.102,12.929,edge)
       B(AX+s*7.099,3.866,4.888,.121,.098,12.919,white,4)
     }
     // Baffled aluminum ceiling and suspended directional bridge.
     B(AX,5.438,-.716,16.248,.937,.437,soot)
     pic(0,AX,5.445,-.951,13.12,.801)
     for(let i of [-1,0,1])pole(AX+7.48*i,-.703,5.73,22.329,.031,steel)
     // The flag hangs vertically from the centre of the curtain wall.
     pic(15,AX,13.627,-3.253,9.73,5.163,PI,-PI*.5)
     B(AX,18.553,-3.254,5.421,.085,.094,chrome)
     for(let s of S)pole(AX+s*2.417,-3.253,18.56,22.35,.023,steel)
     for(let i=-5;i<=5;i++){
       B(AX+4.453*i,13.785,faceZ(AX+4.453*i)+.391,.119,17.753,.247,alu)
       for(let j=0;j<3;j++)B(AX+4.453*i,9.478+4.599*j,.449,.071,.076,15.58,steel)
     }
   }
   const glassTint=0x2f5460
   function climb(){
     const dy=UP-STEP,slope=Math.atan2(dy,SPAN),length=hypot(dy,SPAN),cz=(LOW+HIGH)*.5
     for(let i=0;i<32;i++){
       const step=SPAN/32,z=LOW+(i+.5)*step,y=STEP+dy*(i+1)/32
       B(AX,y-.093,z,6.025,.186,step,0x989697)
       B(AX,y-.028,z-step*.5-.004,5.999,.049,.026,0x464746)
       for(let s of S)for(let d of [4.049,6.109]){
         B(AX+d*s,y-.092,z,1.726,.184,step,apron)
         B(AX+d*s,y-.028,z-step*.5-.011,1.706,.043,.031,0xc9983a)
       }
     }
     for(let u of lines){
       B(AX+u,dy*.5+.535,cz,.226,1.098,length,alu,0,0,-slope)
       B(AX+u,dy*.5+1.071,cz,.247,.142,length+.008,soot,0,0,-slope)
       for(let j of [-1,1]){
          const h=j<0?STEP:UP,z=j<0?LOW:HIGH
          B(AX+u,h+.476,z+j*.218,.228,.924,.596,chrome)
          B(AX+u,h+.962,z+j*.234,.227,.106,.568,soot)
          B(AX+u,h+.688,z+j*.546,.129,.103,.051,j<0?0x20db83:0xc5332c,4)
       }
     }
     for(let u of [-2.921,2.921]){
       B(AX+u,dy*.5+1.108,cz,.062,.066,length,edge,0,0,-slope)
       for(let j=0;j<=7;j++){
          const t=j/7
          pole(AX+u,LOW+SPAN*t,STEP+dy*t+.782,STEP+dy*t+1.067,.031,chrome)
       }
     }
     B(AX,UP+.009,HIGH+.397,13.902,.018,.491,0xe3b147)
     B(AX,STEP+.008,LOW-.497,13.914,.016,.481,0xd6ab4b)
   }
   function hall(){
     B(-30.479,UP-.21,36.964,67.743,.42,51.368,white,1)
     B(8.697,UP-.21,48.321,10.609,.42,28.642,white,1)
     B(-26.303,UP-.244,72.348,16.513,.488,19.4,white,1)
     // Lower acoustic deck behind the tall glazed atrium.
     B(-30.42,13.726,27.653,68.107,.423,12.766,cream,2)
     B(-25.38,13.726,48.359,78.44,.423,28.646,cream,2)
     B(-30.407,17.904,21.465,67.875,8.917,.338,edge,5)
     B(-30.407,13.45,21.417,67.913,.284,.448,steel)
     B(-30.407,13.261,21.286,67.862,.071,.082,light,4)
     for(let x of [-59.74,-48.66,-37.49,-26.29,-15.16,-4.02]){
       B(x,18.06,21.261,.137,8.452,.107,chrome)
       B(x,13.434,41.879,.051,.071,40.7,brushed)
     }
     B(-64.471,13.776,36.74,.411,17.717,51.715,edge,5)
     B(3.474,13.79,22.672,.294,17.63,22.805,alu,5)
     B(8.697,9.276,33.885,10.721,8.594,.252,alu,5)
     B(14.128,9.273,48.023,.269,8.6,29.473,alu,5)
     B(-64.154,5.322,36.74,.289,.475,51.663,steel)
     B(3.201,5.319,22.661,.265,.472,22.526,steel)
     B(13.994,5.327,48.328,.266,.484,28.162,steel)
     for(const [x,z,w] of [[-59.133,11.345,10.414],[-3.997,11.344,14.688]]){
       B(x,5.604,z,w,1.222,.179,steel)
       B(x,6.209,z,w,.11,.229,edge)
     }
     B(AX,11.282,14.791,15.391,1.21,.391,soot)
     pic(2,AX,11.289,14.585,13.372,.898)
     pic(1,AX,11.289,15.004,14.48,1.034,0)
     for(let s of S)pole(AX+s*6.954,14.79,11.722,22.411,.037,steel)
   }
   function lights(){
     for(let [x,z] of posts){
       const lo=z<0?STEP:UP,top=z<21?22.332:13.562
       pole(x,z,lo-.012,top,.516,white)
       pole(x,z,lo,lo+1.025,.534,steel)
       for(let y of [.098,.937,3.357,3.621])pole(x,z,lo+y,lo+y+.058,.557,chrome)
       pole(x,z,lo+3.36,lo+3.64,.554,steel)
       for(let s of S)for(let u of [0,1]){
          const X=x+s*.891*u,Z=z+s*.891*(1-u)
          B((x+X)*.5,lo+3.512,(z+Z)*.5,u?.917:.092,.106,u?.092:.917,brushed)
          pole(X,Z,lo+3.364,lo+3.586,.272,steel)
          pole(X,Z,lo+3.555,lo+3.612,.284,chrome)
          pole(X,Z,lo+3.611,lo+3.641,.246,light,4)
          pole(X,Z,lo+3.348,lo+3.371,.202,cream,4)
       }
     }
   }
   function seats(){
     for(let [x,z,a,j] of chairs)G(x,0,z,a,()=>{
       // Granite backs, timber rail, angled edges, steel bearing shoe.
       const c=[0x6d6a69,0x707578,0x797a76,0x625f5e][j%4]
       for(let s of S){
         B(0,UP+.163,s*.812,.783,.336,.336,apron,3)
         B(0,UP+.041,s*.812,.927,.069,.415,steel)
         B(s*.322,UP+.377,0,.56,.184,2.503,c,3)
         B(s*.572,UP+.401,0,.106,.146,2.462,c,3)
         B(s*.072,UP+.692,0,.132,.483,2.487,c,3)
       }
       B(0,UP+.953,0,.31,.081,2.493,0x855733)
       B(0,UP+1.004,0,.143,.033,2.511,brass)
       for(let s of S){
          B(s*.579,UP+.447,0,.091,.079,2.475,0x949391,3)
          B(s*.155,UP+.929,0,.059,.113,2.497,0x7c523e)
          for(let t of S)B(s*.147,UP+.855,t*.985,.052,.087,.069,brushed)
       }
       if(j%3!==2)passenger(j%2?.326:-.326,(j%3-1)*.467,j%2?PI*.5:-PI*.5,.467)
     })
   }
   function gates(){
     for(let [x,w,id] of [[-55.17,17.34,8],[-26.33,16.14,9],[4.937,16.3,10]]){
       G(x,0,62.64,0,()=>{
         B(0,8.901,.001,w+.396,1.442,.553,soot)
         B(0,9.713,.002,w+.337,.298,.473,alu)
         pic(id,0,8.854,-.347,5.732,1.106)
         B(0,7.972,.094,w+.36,.437,.335,steel)
         B(0,7.764,-.164,w+.116,.033,.088,light,4)
         B(0,8.892,-.278,6.091,1.234,.083,0x121a24)
         for(let s of S){
            // Narrow boarding indicators under the luminous amber sign.
            const X=s*(w*.5-2.046)
            B(X,8.623,-.321,3.103,.451,.165,0x242930)
            placard(k,m,id===9?'doors':'closed',X,8.625,-.421,2.982,.346)
            B(X,10.63,-.218,.749,.751,.103,dark)
            B(X,10.634,-.278,.71,.689,.074,alu)
            for(let i=-3;i<=3;i++)B(X,10.62+i*.077,-.329,.562,.04,.036,dark)
         }
         B(0,11.743,.001,w+.345,3.864,.357,cream,5)
         for(let s of S){
           B(s*(w*.5-.099),6.438,.057,.45,2.848,.508,chrome)
           B(s*(w*.5-.578),6.439,-.176,.652,2.827,.068,alu)
           B(s*(w*.5-.62),6.687,-.253,.34,.39,.056,id===9?0x1fb178:0xc93929,4)
           B(s*(w*.5-1.693),10.018,-.207,1.72,.18,.058,dark)
           B(s*w*.19,9.603,-.193,2.88,.281,.172,steel)
           if(id===9){
              for(let j=0;j<6;j++)B(s*(w*.5-.527),6.436,.342+j*.278,.115,2.695,.084,brushed)
           }
         }
         if(id!==9){
           B(0,6.369,.067,w-.459,2.741,.113,glassTint)
           for(let j=-5;j<=5;j++)B(j*w/12,6.417,-.021,.058,2.621,.13,steel)
           B(0,6.279,-.006,w-.412,.114,.179,alu)
           for(let t of S){
             for(let j=0;j<12;j++){
               const u=t*(j+.52)*w/26
               B(u,5.681,-.459,.058,.956,.064,0xc44426)
               if(j%3===0||j===11){
                 B(u,5.201,-.454,.128,.098,.383,apron)
                 for(let d of S)B(u,5.136,-.454+d*.154,.09,.116,.102,soot)
               }
               if(j<11){
                 for(let d of S){
                   const dx=w/26,v=.697
                   B(u+t*dx*.5,5.701,-.44+d*.061,.052,hypot(dx,v),.038,0xb5432d,0,PI*.5,atan2(d*dx,v))
                 }
                 B(u,5.702,-.538,.109,.08,.056,chrome)
               }
             }
             B(t*w*.233,6.161,-.459,w*.461,.093,.14,0xd55935)
             B(t*w*.375,5.77,-.589,.871,.245,.083,white)
             placard(k,m,'closed',t*w*.375,5.772,-.641,.834,.228)
           }
         }
       })
     }
     for(let [x,w] of [[-64.112,.712],[-40.452,12.12],[-10.757,15.164],[13.624,1.239]]){
        B(x,9.221,62.641,w,8.585,.477,cream,5)
        B(x,5.259,62.347,w,.388,.158,steel)
        B(x,8.906,62.363,w,1.396,.094,apron)
        B(x,9.724,62.345,w,.077,.216,steel)
        B(x,8.14,62.246,w,.075,.166,steel)
        if(w>2)for(let s of S){
          const u=x+s*2.672
          B(u,6.877,62.248,1.107,1.672,.276,apron)
          placard(k,m,s>0?'free':x> -20?'diagram':'poster',u,6.889,62.091,1.001,1.556)
        }
        if(w>2){
          B(x,7.123,62.315,3.849,1.743,.267,steel)
          pic(16,x,7.129,62.153,3.672,1.472)
          for(let s of S){
             B(x+s*3.621,7.113,62.219,.22,.992,.287,brushed)
             B(x+s*3.621,7.165,62.067,.189,.749,.075,light,4)
          }
        }
     }
     B(-25.24,13.329,62.036,78.378,.122,.217,light,4)
     // Public boarding room beyond the central indicator. Its final glass
     // wall looks across the water rather than showing a painted backdrop.
     B(-26.31,11.26,72.455,16.748,.294,19.505,cream,2)
     for(let s of S){
       const x=-26.31+s*8.172
       B(x,8.165,72.471,.262,6.392,19.771,cream,5)
       B(x-s*.17,5.391,72.475,.118,.666,19.655,steel)
       B(x-s*.196,6.156,72.402,.099,.098,19.461,chrome)
       B(x-s*.17,10.994,72.293,.123,.043,19.195,light,4)
       for(let j=0;j<5;j++){
         const z=64.53+3.575*j
         B(x-s*.178,8.198,z,.134,6.392,.12,alu)
         B(x-s*.241,5.783,z,.139,.671,.062,chrome)
         B(x-s*.193,10.147,z,.287,.337,.958,steel)
         B(x-s*.341,10.177,z,.042,.231,.844,light,4)
         if(j===2){
           B(x-s*.179,7.582,z,.103,1.555,3.463,brushed)
           pic(16,x-s*.246,7.582,z,3.167,1.344,-s*PI*.5)
         }
       }
       B(-26.311+s*5.07,9.663,80.855,4.366,.366,.234,soot)
       pic(3,-26.311+s*5.07,9.655,80.697,4.11,.322)
     }
     glass(-26.299,8.031,81.847,16.531,5.968)
     for(let j=-5;j<=5;j++){
       const x=-26.311+j*1.46
       B(x,8.096,81.841,.071,6.127,.181,alu)
       if(Math.abs(j)<5){
         B(x+.196,6.433,81.702,.051,2.614,.034,steel)
         B(x+.121,6.159,81.569,.05,.565,.065,edge)
         B(x+.072,6.159,81.644,.347,.077,.064,brushed)
         B(x+.708,5.704,81.658,1.149,.148,.038,0xc79549)
         B(x+.708,6.512,81.716,.289,.067,.032,0xf8f0df)
         B(x+.708,7.766,81.678,.499,.107,.085,steel)
       }
     }
     for(let [y,h] of [[5.282,.441],[6.186,.117],[7.867,.256],[9.331,.117],[11.019,.237]])B(-26.293,y,81.802,16.423,h,.171,alu)
     B(-26.311,8.466,81.377,6.637,.872,.339,soot)
     pic(2,-26.311,8.472,81.164,6.191,.553)
     B(-26.25,5.083,81.056,15.818,.022,.429,0xe6b541)
     for(let x of [-32.27,-30.45,-22.77,-20.78])passenger(x,79.86,PI+.058*x)
   }
   function stalls(s){
     const x=s>0?10.61:-61.251,z=s>0?46.089:41.253,w=s>0?17.561:29.432
     G(x,0,z,-s*PI*.5,()=>{
       B(0,9.292,-1.761,w,8.588,.258,cream,5)
       B(0,8.912,-.492,w+.032,1.114,1.021,dark)
       B(0,9.531,-.516,w,.169,1.061,brushed)
       B(0,8.308,-.599,w,.081,.974,light,4)
       for(let i=0;i<5;i++)placard(k,m,s>0?'coffee':'kiosk',(i-2)*(w-.66)/5,7.21,-1.614,(w-.668)/5,2.21,0)
       if(s>0){
          for(let d of S){
            B(d*1.072,11.451,-.216,1.817,1.942,.356,soot)
            placard(k,m,d===1?'brew':'crumbs',d*1.073,11.447,-.025,1.719,1.841,0)
          }
       }
       pic(s>0?6:4,0,8.883,.048,14.916,.927,0)
       for(let d of S){
         B(d*(w*.5-.162),6.844,-.961,.334,3.716,2.191,chrome)
         B(d*w*.258,11.423,-.197,5.25,2.675,.268,brushed)
         if(s>0)pic(d>0?17:18,d*w*.258,11.421,-.027,4.992,2.344,0)
         else if(d>0)pic(16,d*w*.258,11.421,-.027,4.992,2.344,0)
         else for(let j=0;j<4;j++)pic(11+j,d*w*.258-1.891+1.261*j,11.421,-.027,1.254,2.343,0)
       }
       B(0,5.593,-.34,w-.561,1.074,.744,s>0?0x795138:apron)
       B(0,6.133,-.296,w-.42,.083,.822,cream)
       for(let i=-4;i<=4;i++){
         const X=i*w*.103
         B(X,6.923,-1.552,.078,2.765,.19,steel)
         for(let j=0;j<3;j++){
           B(X,6.326+.604*j,-1.37,w*.101,.055,.417,steel)
           if(s>0){
             if(j!==1||i%3)for(let a=-2;a<=2;a++){
               const u=X+a*.285,y=6.359+.604*j
               const mug=j===2||i%2===0
               B(u,y+.091,-1.26,.138,.174,.144,mug?0xffefdd:0xb07b4d)
               B(u,y+.136,-1.259,.148,.052,.151,mug?0x7f4032:0x4e2924)
               if(!mug)B(u,y+.222,-1.26,.115,.071,.121,0xc9985f)
             }
           }else for(let a=-2;a<=2;a++){
             const u=X+a*w*.017,y=6.607+.604*j
             B(u,y,-1.331,.226,.474,.229,[0x66978c,0xbf7454,0x8a3f38,0xe3b153][(a+i+j+8)%4])
             pic((a+i+j+8)%4+11,u,y,-1.189,.212,.459,0)
           }
         }
         if(!(i%3)){
           B(X,6.227,-.124,.468,.14,.397,soot)
           B(X,6.467,-.16,.487,.327,.092,dark)
           pic(16,X,6.473,-.109,.424,.223,0)
         }else if(s>0&&i%2){
           B(X,6.198,-.298,1.576,.043,.636,steel)
           B(X,6.743,-.311,1.572,.063,.654,chrome)
           B(X,6.692,-.273,1.54,.023,.559,light,4)
           glass(X,6.449,.032,1.531,.473)
           for(let side of S)B(X+side*.748,6.462,-.302,.044,.516,.634,alu)
           for(let a=-2;a<=2;a++)for(let j of S){
             const u=X+a*.274,t=-.307+j*.139
             pole(u,t,6.239,6.319,.113,(a+j)%2?0xd89041:0xa56739)
             pole(u,t,6.31,6.334,.092,0xda9550)
           }
         }else if(s>0){
           B(X,6.385,-.349,1.074,.417,.52,apron)
           B(X,6.572,-.327,1.186,.164,.598,chrome)
           B(X,6.281,-.103,1.098,.048,.146,dark)
           for(let a of S){
             pole(X+.202*a,-.201,6.652,6.818,.146,white)
             pole(X+.398*a,-.174,6.65,6.945,.077,cream)
           }
         }else{
           for(let j=-1;j<=1;j++)pic(11+(j+i+8)%4,X+j*.267,6.418,-.024,.231,.502,0)
           B(X,6.409,-.087,.806,.488,.101,apron)
         }
       }
       passenger(1.23,-.921,0,0,'register')
     })
   }
    function stationery(){
       // Staff can see through an uninterrupted centre span. Small wayfinding
       // panels are hung on steel rods well above the queues and benches.
       for(let [x,z,w,id]of [[-26.31,40.376,6.947,0],[-48.42,32.737,5.618,7],[-6.58,45.219,5.748,5]]){
         for(let u of S){
           pole(x+u*w*.414,z,10.486,13.509,.024,apron)
           B(x+u*w*.414,13.468,z,.199,.103,.24,steel)
         }
         B(x,10.072,z,w,.845,.299,apron)
         B(x,10.079,z,w-.07,.736,.331,soot)
         pic(id,x,10.084,z-.181,w-.191,.552)
         pic(1,x,10.084,z+.181,w-.192,.555,0)
         B(x,9.654,z,w-.273,.045,.296,light,4)
       }
       for(let [x,z]of posts){
          if(z<31)continue
          const a=Math.abs(x)<25?-.427:.376
          G(x,UP,z,a,()=>{
             // Sleeve seam, service cap and double-framed wall bulletin.
             B(-.183,.556,-.493,.038,.918,.032,apron)
             B(.172,.467,-.533,.118,.165,.04,brushed)
             B(.174,.467,-.558,.086,.116,.029,apron)
             B(0,1.984,-.525,.897,1.586,.131,steel)
             B(0,1.989,-.603,.843,1.493,.055,soot)
             placard(k,m,z<40?x< -44?'diagram':x< -25?'free':'poster':x< -25?'poster':'diagram',0,1.976,-.649,.795,1.331)
             for(let d of S)B(d*.281,2.738,-.602,.092,.038,.103,chrome)
          })
       }
       for(let [x,z]of [[-64.194,23.17],[3.264,19.04],[13.784,58.22]]){
         const a=x<0?1:-1
         G(x,0,z,a*PI*.5,()=>{
           B(0,7.725,0,5.961,3.916,.19,steel)
           B(0,7.724,.118,5.844,3.728,.181,apron)
           for(let d=-1;d<=1;d++){
             B(1.914*d,7.737,.223,1.874,3.648,.087,soot)
             placard(k,m,['diagram','poster','free'][d+1],d*1.914,7.757,.279,1.817,3.149,0)
           }
           B(0,9.486,.263,5.716,.036,.085,light,4)
         })
       }
       for(let [x,z,w]of [[-26.342,62.532,15.132],[-26.31,80.511,15.331]]){
         B(x,UP+.012,z,w,.023,.164,apron)
         for(let j of S)B(x,UP+.017,z+j*.042,w-.11,.024,.029,brushed)
       }
    }
   phased(k,entry,climb,hall,lights,seats,gates,stationery,...S.map(s=>function concessions(){stalls(s)}))
 }
 // Associations for the existing station and street actor sets. Keep the
 // three entrance spans, public step channels and boarding corridor clear.
 function terminalPlaza({talk,watch,line}){
   line(-31.732,-28.857,-30.883,-27.994,2,.86)
   watch(-37.44,-33.19,-33.75,-18,'photo',-.292)
   talk(-44.838,-29.482,.578,3)
   watch(-39.546,-28.894,-33.77,-9.17,'luggage',-.179)
   watch(-35.079,-23.589,-32.117,-9.32,'phone')
   watch(-25.092,-25.219,-22.887,-8.174,'pair',-.155)
   talk(-30.264,-19.716,-.739,2)
   watch(-36.913,-13.226,-33.829,-9.33,'luggage')
   watch(-46.211,-13.391,-44.438,-9.94,'phone')
   talk(-48.691,-20.49,-1.761,2)
   watch(-39.487,-15.764,-33.96,-8.69,'pair',-.191)
   watch(-27.413,-37.729,-20.95,-38.461,'luggage')
   talk(-33.828,-47.778,.416,2)
   watch(-39.976,-56.608,-37,-56,'phone')
 }
 function terminalHall({talk,watch,line}){
   // Stagger both outer queues so visitors see through to the slips.
   line(-22.931,62.009,-23.91,72.373,5,.864)
   line(-30.765,61.241,-30.288,74.518,4,.786)
   watch(-40.094,60.504,-40.381,62.513,'schedule',-.275)
   watch(-41.611,59.971,-40.377,62.513,'luggage',-.149)
   watch(-11.210,60.185,-10.757,62.513,'pair',-.136)
   talk(-35.614,43.227,.775,3)
   watch(-18.261,42.316,-11.11,62.636,'phone')
   watch(-43.432,37.206,-44.109,58.912,'luggage')
   watch(-32.793,33.522,-26.339,62.793,'pair',-.093)
   talk(-45.833,27.441,1.123,2)
   watch(-21.114,21.341,-26.332,62.661,'schedule',-.14)
   watch(-31.574,20.397,-27.331,62.64,'phone')
   watch(-27.966,27.972,-26.3,62.64,'luggage')
   line(9.88,43.273,10.61,43.26,3,.824)
   watch(-59.728,44.451,-61.251,44.321,'phone')
   watch(-31.059,70.114,-34.222,71.697,'schedule',-.142)
   watch(-21.118,75.142,-25.621,81.813,'pair',-.086)
 }
 const ids=['1085792','1090057','1089985']
 const LM=window.Landmarks||={}
 LM.whitehall={
   bins:ids,ignoreBins:ids,lon:-74.0127,lat:40.70135,north:0,w:191,depth:341,h:27.9,walls,
   phased:true,phaseMid:true,phaseFar:true,
   walk(x,z){
     if(x< -88||x>14||z< -102||z>82)return null
     if(z> -12){
       const y=feet(x,z)
       if(y!==null)return y
     }
     return CityGeo.contains(plaza,x,z)?H:null
   },
   block(x,z){
     if(x< -92||x>30||z< -107||z>92)return false
     if(z> -12){
        if(feet(x,z)!==null)return barred(x,z)
        if(CityGeo.contains(body,x,z))return true
     }
     if(x>0||z>3)return false
     return fixed.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r)||support.some(([u,v])=>(x-u)**2+(z-v)**2<.084)
   },
   build(k,b,lod=0){
     const m=supplies(k),f=setup(k,m)
     if(!lod)terminalGraphics(k,m)
     if(!lod&&k.parent?.userData&&k.parent!==k.scene)
        (k.parent.userData.parties??=[]).push(['street',terminalPlaza,H],['station',terminalHall,UP])
     k.group(b.x,0,b.z,b.ry,()=>{
       phased(k,function exterior(){terminal(k,m,f,lod);f.flush()},
         function berths(){wharf(k,m,f,lod);f.flush()})
       if(lod!==2)phased(k,
          function sunshade(){canopy(k,m,f,lod);f.flush()},
          function plazaFloor(){ground(k,m,f,lod);subwayHouses(k,m,f,lod);f.flush()},
          function welcomeCenter(){pavilion(k,m,f,lod);f.flush()},
          function gardens(){greens(k,m,f,lod);f.flush()})
       if(!lod)phased(k,function surfaces(){if(!roomMaps.has(k.shared||k))roomMaterials(k)},
          function passengers(){waitingRoom(k,m)})
     })
   }
 }
})()
