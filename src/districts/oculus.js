;(()=>{
'use strict'
const pi=Math.PI, tau=2*pi, ft=.3048
const silver=0x919a99,porcelain=0xf5f6f2,shadow=0x34373a,white=0xe3e8e7
const mix=(a,b,t)=>a+(b-a)*t
const lerp=(a,b,t)=>a.map((s,i)=>mix(s,b[i],t))
// Assemble faceted skins, allowing metric UVs on arbitrary surfaces.
function mesh(k,m){
 const a=[],uv=[],idx=[]
 function quad(A,B,C,D,u=1,v=1){
   const i=a.length/3
   a.push(...A,...B,...C,...D)
   uv.push(0,0,u,0,u,v,0,v)
   idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function draw(){
   if(!idx.length)return
   const T=k.T,g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(a,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx)
   k.add(g,m)
 }
 return {quad,draw}
}
function flat(k,poly,y,m){
 const T=k.T,p=poly.map(([x,z])=>new T.Vector2(x,-z)),g=new T.ShapeGeometry(new T.Shape(p))
 g.rotateX(-pi*.5).translate(0,y,0)
 k.add(g,m)
}
function texture(k,type){
 const T=k.T,rng=k.rng(2219+type),map=k.tex(512,512,(ctx,w,h)=>{
   const pix=ctx.createImageData(w,h),d=pix.data
   const cols=type===1?8:4,rows=type===1?12:4
   const offsets=Array.from({length:rows*cols+rows},()=>rng()*15)
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const Y=y*rows/h,X=x*cols/w+(Math.floor(Y)%2)*.5
      const e=Math.min((X%1)/cols,(Y%1)/rows)*512
      const n=(type===2?112:158)+offsets[Math.floor(Y)*cols+Math.floor(X)%cols]+rng()*19-(e<.85?55:e<2?-13:0)
      d[i]=n+1;d[i+1]=n;d[i+2]=n-3;d[i+3]=255
   }
   ctx.putImageData(pix,0,0)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(type===1?1/7.3:1/5.3)
 return new T.MeshStandardMaterial({map,roughness:.68})
}
function lettering(k,x,y,z,w,h,text,light=false){
 const T=k.T,cache=(k.shared||k).wtcLetters??=new Map(),id=text+light
 if(!cache.has(id)){
    const map=k.tex(1024,96,(c,W,H)=>{
       c.font='500 60px Arial';c.fillStyle=light?'#fffef3':'#2d3031'
       c.textBaseline='middle';c.textAlign='center'
       c.fillText(text,W/2,H/2,W*.98)
    },true)
    cache.set(id,new T.MeshBasicMaterial({map,alphaTest:.181}))
 }
 k.plane(x,y,z,w,h,cache.get(id))
}
function glass(k,pavilionView=false){
 const T=k.T
 const material=new T.ShaderMaterial({
   uniforms:T.UniformsUtils.clone(T.UniformsLib.fog),side:T.DoubleSide,fog:true,
   defines:pavilionView?{WTCP_GLAZING:1}:{},
   vertexShader:`
   varying vec3 P,N;
   #include <common>
   #include <fog_pars_vertex>
   #include <logdepthbuf_pars_vertex>
   void main(){
     vec4 mvPosition=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*mvPosition;
     P=(modelMatrix*vec4(position,1.)).xyz;
     N=mat3(modelMatrix)*normal;
     #include <logdepthbuf_vertex>
     #include <fog_vertex>
   }`,
   fragmentShader:`
   varying vec3 P,N;
   #include <fog_pars_fragment>
   #include <logdepthbuf_pars_fragment>
   void main(){
     #include <logdepthbuf_fragment>
     vec3 e=normalize(P-cameraPosition),n=normalize(N),r=reflect(e,n);
     if(dot(n,e)>0.)n=-n;
     vec2 ray=r.xz/max(.09,length(r.xz));
     float sky=smoothstep(.03,.82,r.y);
     vec3 base=mix(vec3(.025,.042,.052),vec3(.145,.235,.338),sky);
     vec2 panel=vec2(dot(P.xz,vec2(n.z,-n.x))/1.6+ray.x*15.,(P.y+r.y*48.)/3.88);
     vec2 f=abs(fract(panel)-.5);
     float shade=1.-smoothstep(.2,.9,length(fwidth(panel)));
     float joint=max(smoothstep(.43,.49,f.x),smoothstep(.27,.43,f.y));
     base+=vec3(.075,.081,.096)*joint*shade;
     float incidence=clamp(abs(dot(n,e)),0.,1.);
     float fresnel=pow(1.-incidence,3.);
     base+=vec3(.067,.070,.082)*fresnel;
     base+=vec3(.10,.18,.29)*sky*max(0.,ray.y);
     #ifndef WTCP_GLAZING
       base+=vec3(.21,.17,.12)*max(0.,.50-r.y)*step(.95,fract(P.y*.31));
     #endif
     #ifdef CITY_LOCAL_GLASS
       // Narrow low-iron panels between the ribs follow the curvature
       // of the hall. Retain a warm back layer under the plaza reflection.
       vec2 slope=vec2(dot(r.xz,vec2(n.z,-n.x)),r.y)/max(.115,incidence);
       vec3 white=mix(vec3(.895,.984,1.138),vec3(.15,.329,.541),sky);
       vec3 env=mirrorVista(P,n,slope,base,white,.88);
       float u=dot(P.xz,vec2(n.z,-n.x));
       float closeView=1.-smoothstep(38.,144.,length(P-cameraPosition));
       float slide=P.y+slope.y*3.7;
       float col=abs(fract((u+slope.x*3.7)*.24)-.5);
       float rib=smoothstep(.335,.414,col);
       float gallery=1.-smoothstep(.075,.27,abs(slide-4.61));
       vec3 behind=mix(vec3(.027,.031,.032),vec3(.139,.117,.085),rib);
       behind+=gallery*vec3(.271,.173,.085);
       vec3 outside=env*vec3(.733,.897,1.03)*(.231+.311*fresnel);
       float seam=1.-smoothstep(.0,.017+.01*fwidth(P.y),abs(fract(P.y*.239+.117)-.5));
       float cut=1.-smoothstep(.017,.09,abs(fract(u*.393)-.5));
       float etched=1.-closeView*(.211*seam+.069*cut);
       #ifdef WTCP_GLAZING
           // Through the atrium skin the lobby, the Tridents and the
           // stainless fin cavities are physical. Reflect the real
           // surroundings without compositing a second synthetic room.
           float panelHash=fract(.381*floor(u*.672+.513));
           vec3 resin=mix(vec3(.016,.023,.028),vec3(.008,.011,.019),panelHash);
           vec3 tint=mix(vec3(.71,.835,.917),vec3(.829,.939,1.02),panelHash);
           base=(resin+env*tint*(.34+.51*fresnel))*(.923-.058*cut);
        #else
           base=mix(base,(outside+behind*(.94-.54*fresnel))*etched,.331+.643*closeView);
        #endif
     #endif
     #ifdef CITY_LIGHT_CLOCK
       // The pavilion, vents and lower wings share low-iron glass.
       // Reduce the reflected day sky while retaining the lit gallery.
       vec3 room=vec3(.063,.051,.038)*(1.-.61*fresnel)*(.71+.29*joint*shade);
       base*=mix(vec3(1.),vec3(.173,.214,.282),nxCycle.y);
       base+=nxCycle.x*(room+vec3(.016,.022,.034)*fresnel);
     #endif
     gl_FragColor=vec4(base,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     #include <fog_fragment>
   }`
 })
 window.CityLocalGlass?.(k,material,true)
 k.night?.clock(material)
 return material
}
function transit(k){
 const T=k.T
 const map=k.tex(256,512,(g,w,h)=>{
    g.fillStyle='#181b20';g.fillRect(0,0,w,h)
    g.fillStyle='#f2f4ef';g.font='bold 23px Arial'
    g.fillText('World Trade',15,38)
    g.fillText('Center',15,62)
    g.fillRect(16,79,221,2)
    g.fillText('RAIL',15,115)
    g.font='17px Arial'
    g.fillText('New Jersey',15,137)
    g.fillText('Subway',15,188)
    g.textAlign='center';g.textBaseline='middle'
    for(let [i,label] of Array.from('ACE123RW').entries()){
      const x=38+i%4*57,y=228+Math.floor(i/4)*56
      g.fillStyle=i<6?'#25525b':'#f3e8bf';g.fillRect(x-21,y-21,42,42)
      g.fillStyle=i<6?'#fff':'#101114';g.font='bold 28px Arial';g.fillText(label,x,y)
    }
    g.fillStyle='#edf0ed';g.fillRect(16,335,221,2)
    g.font='18px Arial';g.fillText('Westfield',128,376)
    g.fillText('World Trade Center',128,399)
 })
 return new T.MeshBasicMaterial({map})
}
// The plaza cut surrounds an active underground concourse. Prepare its
// staggered flags separately so assembling the shell never waits on a full
// canvas readback. The memorial to the west has a different paving pattern.
function plazaStone(k,mat){
 mat.customProgramCacheKey=()=>'WTC plaza stone'
 mat.onBeforeCompile=s=>{
   k.weather?.bind(s,'stone')
   k.night?.ground(s)
 }
 return mat
}
// The corner of Greenwich and Fulton in its summer-plaza arrangement.
// Eight original paintings, each carried over the returns of an industrial
// panel. No photographs are sampled in the mural or the reflection.
const ocApron=[[147,15.5],[269,2.8],[273,54.2],[155,59.2]]
const ocHoard=[[148.894,-7.582,2],[179.018,-6.576,3],[216.787,-15.415,3],[244.978,-21.346,0]]
function ocSeed(v){return ()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296)}
function* ocPaint(c){
 const seed=ocSeed(82644)
 const blue='#23639b',ink='#122e47',navy='#0a384b',orange='#ff8954',pink='#e93c67',sun='#ffce50',mint='#65dfce',jade='#05abae',milk='#f8ecd0'
 const col=[jade,navy,milk,pink,orange,sun,blue,mint]
 const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,v)=>{c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const bar=(x,y,u,v,a,t)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=t;c.lineWidth=a;c.stroke()}
 const shape=(p,t)=>{c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=t;c.fill()}
 const type=(x,y,s,f,w,t)=>{c.fillStyle=t;c.font='900 '+f+'px Arial Black,Arial';c.textAlign='center';c.fillText(s,x,y,w)}
 function sunrise(x,y,n,turn){
    for(let i=0;i<n;i++){
       c.save();c.translate(x,y);c.rotate((i+turn)*tau/n)
       shape([0,0,0,510,510*Math.tan(tau/n+.004),510],col[(i+4)%8])
       c.restore()
    }
 }
 function skyline(start){
    for(let x=-3;x<391;){
       const w=11+Math.floor(seed()*19),v=start+seed()*71
       rect(x,v,w,305-v,navy);rect(x,v,w*.47,295-v,ink)
       if(seed()>.5)bar(x+w*.54,v,x+w*.54,v-18,1.7,ink)
       for(let n=0;n<10;n++)for(let q=0;q<3;q++){
          if(seed()>.33)rect(x+2+w*.295*q,v+5+n*8,w*.13,3.4,seed()>.4?jade:sun)
       }
       x+=w-.2
    }
 }
 function blossom(x,y,w,a,i){
    c.save();c.translate(x,y);c.rotate(a)
    for(let j=0;j<13;j++){
       c.rotate(tau/13)
       c.fillStyle=col[(i+j%2)%8]
       c.beginPath();c.ellipse(0,w*.64,w*.163,w*.441,0,0,tau);c.fill()
    }
    dot(0,0,w*.446,navy);dot(0,0,w*.305,sun);dot(-w*.053,-w*.09,w*.1,milk)
    c.restore()
 }
 for(let j=0;j<8;j++){
   c.save()
   c.translate((j%4)*384,j>3?256:0)
   c.beginPath();c.rect(0,0,384,256);c.clip()
   rect(0,0,384,256,col[j])
   if(j===0){
      sunrise(164,164,28,.341)
      dot(164,162,79,milk);dot(164,162,63,sun)
      skyline(135)
      shape([176,256,184,52,204,52,214,256],milk)
      shape([176,256,204,52,214,256],blue)
      shape([176,256,184,52,194,162],mint)
      bar(194,53,194,5,3,navy)
      for(let i=0;i<17;i++)bar(178,96+i*9,210,96+i*9,1.3,navy)
   }else if(j===1){
      for(let i=0;i<17;i++)dot(366,268,362-21*i,col[i%8])
      skyline(172)
      for(let i=0;i<9;i++){
         const y=27+19*i
         bar(0,y,100+i*4,y,9,col[(i+3)%8])
         dot(156-i*5,y,6,i%2?milk:pink)
      }
      for(let x of [93,267]){
         bar(x,79,x-8,256,15,milk)
         bar(x+26,79,x+34,256,15,milk)
         bar(x,91,x+27,91,11,milk)
      }
      for(let i=0;i<39;i++){
         const x=i*10,d=Math.min(Math.abs(x-106),Math.abs(x-280)),z=77+d*1.03-d*d*.004
         bar(x,z,x,166-.043*x,1.8,milk)
         dot(x,z,3.24,orange)
      }
      bar(-10,182,395,166,12,milk)
      bar(-10,196,395,180,5,jade)
   }else if(j===2||j===5){
      // Strong black outlines behind a staggered field of arch bands.
      for(let i=0;i<8;i++){
         const x=67*(i%6)+7,y=i%2===0?67:177
         for(let d=0;d<5;d++)dot(x,y,83-14*d,col[(i+d+j)%8])
      }
      for(let i=0;i<48;i++){
         const x=seed()*384,y=seed()*256
         dot(x,y,1.9+3.43*seed(),i%2?milk:ink)
      }
      const word=j===2?'NYC':'WTC'
      for(let z=12;z>=0;z-=3)type(185+z,181+z,148,word,331,ink)
      type(185,178,148,word,331,milk)
   }else if(j===3){
      for(let n=0;n<21;n++)bar(n*35-300,260,n*35+29,-4,34,col[(n+3)%8])
      for(let [x,y,w] of [[53,52,77],[138,183,86],[263,122,93],[350,35,57],[346,235,51]]){
         dot(x,y,w*1.104,navy)
         blossom(x,y,w,seed(),x%7)
      }
   }else if(j===4){
      rect(0,0,384,256,blue)
      for(let i=0;i<17;i++){
         const y=i*28-117
         shape([0,y,108,y-51,231,y+18,384,y-21,384,y+8,231,y+47,108,y-22,0,y+29],col[(i+1)%8])
      }
      dot(192,128,119,navy);dot(192,128,112,mint);dot(192,128,107,ink)
      for(let i=0;i<6;i++)bar(149-i*2,63,184+i,194-13*i,3.1,milk)
      for(let i=0;i<6;i++)bar(235+i*2,63,200-i,194-13*i,3.1,milk)
      shape([174,188,222,188,239,172,247,181,229,211,180,211,169,174,160,166],sun)
   }else if(j===6){
      sunrise(256,162,21,.171)
      dot(253,155,99,sun);dot(253,155,84,pink)
      for(let i=0;i<10;i++){
        const y=15+i*28
        bar(-12,y,124,y-34,12,i%2?blue:milk)
        dot(124,y-34,6,i%2?blue:milk)
      }
      skyline(165)
      shape([133,255,187,139,218,137,243,255],jade)
      for(let i=0;i<8;i++){
        const a=i*.384+.13
        shape([179,109,190+78*Math.cos(a),137-82*Math.sin(a),200,132],mint)
      }
      dot(193,141,21,mint);dot(200,142,14,jade)
      bar(182,156,140,71,17,navy);bar(181,156,137,71,9,mint)
      shape([114,64,129,23,136,48,146,31,159,64],orange)
      bar(111,69,161,69,12,milk)
   }else{
      for(let i=0;i<20;i++)dot(18,239,479-i*24,col[(i+3)%8])
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
         const x=i*71+21,y=j*90+22
         if((j+i)%3===0)blossom(x,y,47,i*.551,j+1)
      }
   }
   // Weathered paint, panel joins and fastener heads.
   for(let i=0;i<730;i++){
      const x=seed()*382,y=seed()*253
      rect(x,y,.57+seed()*3.61,.31+seed()*1.331,i%2?'#221d251d':'#f5dfc62b')
   }
   for(let i=1;i<13;i++){
      const u=i*384/13
      bar(u,0,u,256,1.088,'#0815245a');bar(u+1,0,u+1,256,.946,'#fffffd75')
      for(let y of [6,122,250])dot(u+4,y,.795,'#dedccb')
   }
   const fade=c.createLinearGradient(0,0,0,256)
   for(const [t,f] of [[0,'#1819265b'],[.075,'#16171e00'],[.82,'#11161708'],[1,'#2924218c']])fade.addColorStop(t,f)
   rect(0,0,384,256,fade)
   c.restore()
   yield
 }
}
function ocPanels(k){
 if(k.shared.ocPanels)return
 const map=k.paintSteps?k.paintSteps(1536,512,ocPaint,true):k.tex(1536,512,c=>{for(const _ of ocPaint(c)){}},true)
 map.anisotropy=4
 ;(k.phases||(fn=>fn()))(function plazaPaint(){
    if(k.shared.ocPanels){map.dispose();return}
    const paint=new k.T.MeshStandardMaterial({map,roughness:.649,metalness:.037,emissiveMap:map,emissive:0x735c50,emissiveIntensity:.226})
    paint.name='Oculus · open studios'
    paint.customProgramCacheKey=()=>'WTC2 corrugated wall'
    paint.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         float bay=vMapUv.x*208.;
         float detail=1.-smoothstep(.076,.481,fwidth(bay));
         float wave=clamp(sin(bay*6.283185)*1.374,-1.,1.);
         float line=pow(max(0.,cos(bay*6.283185)),14.);
         diffuseColor.rgb*=1.+detail*(.081*wave+.119*line);
         float streaks=sin(bay*2.934)+cos(bay*14.232+vMapUv.y*.044)+sin(bay*.411);
         diffuseColor.rgb*=1.-.047*streaks;
      `).replace('#include <normal_fragment_maps>',`
         #include <normal_fragment_maps>
         vec3 railN=normalize(cross(normal,vec3(0.,1.,0.)));
         normal=normalize(normal+railN*.063*detail*wave);
      `)
    }
    k.shared.ocPanels=paint
 })
}
function ocArtWall(k,index,near){
 const {box:B,rod:R,T}=k,[x,z,n]=ocHoard[index],[X,Z]=ocHoard[index+1]
 const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z),t=w/n,paint=k.shared.ocPanels
 const frame=0x465259,rim=0xa3a8a7,foot=0x51565a
 const panel=new T.PlaneGeometry(),M=new T.Matrix4()
 k.group((x+X)/2,0,(z+Z)/2,a,()=>{
   B(0,3.699,.217,w+.038,7.71,.462,frame)
   B(0,9.958,.111,w+.021,4.896,.466,0x343d41)
   B(0,.139,.439,w+.014,.46,.338,foot)
   B(0,7.462,.405,w+.137,.19,.492,frame)
   B(0,12.369,.218,w+.062,.173,.486,0x626a6e)
   for(let i=0;i<n;i++){
      const j=i+[0,2,5][index],u=(j%4)*384,v=j>=4?256:0
      const lo=(u+.349)/1536,hi=(u+383.65)/1536,top=1-(v+.349)/512,bot=1-(v+255.65)/512
      panel.attributes.uv.array.set([lo,top,hi,top,lo,bot,hi,bot])
      M.makeScale(t-.037,7.01,1).setPosition((i-(n-1)*.5)*t,3.875,.523)
      k.add(panel,paint,M)
   }
   if(!near)return
   const posts=Math.round(w/3.32)
   for(let i=0;i<=posts;i++){
      const u=(i/posts-.5)*w
      B(u,9.934,.41,.117,4.967,.181,frame)
      B(u+.039,9.934,.506,.021,4.876,.013,rim)
      if(i>0){
         B(u-t*.053,7.698,.738,.077,.079,.951,frame)
         B(u-t*.053,7.659,1.176,.512,.111,.163,foot,.0,-.285)
         B(u-t*.053,7.578,1.148,.427,.037,.092,0xe0ddd6)
      }
   }
   for(let i=0;i<25;i++)B(0,7.653+.193*i,.37,w+.012,.093,.187,i%3===1?0x596265:0x505b61,0,.33)
   for(let i=0;i<=n;i++){
      const u=(i-n/2)*t
      B(u,3.89,.53,.053,7.07,.063,frame)
      for(let j of [.553,3.795,7.169])B(u,j,.565,.114,.126,.036,rim)
   }
   R(-w*.5,.364,.607,w*.5,.364,.607,.034,rim,5)
 })
}

// The apron surrounds a real cut into the concourse. Use the apron
// vertices' original XY survey coordinates for all three paving levels,
// including the lowered, traffic-bearing band along Fulton Street.
const ocFulton=[[149.75,4.648],[160,3.93],[188,1.344],[210,-1.11],[240,-4.423],[260,-5.743],[269,-6.315]]
const ocNorth=[[149.68,-7.51],[178.998,-6.558],[216.764,-15.396],[244.955,-21.316],[266.51,-24.675],...ocFulton.slice().reverse()]
function ocStone(k,mat){
 const aggregate=k.shared.citySlabMap
 if(!aggregate)return plazaStone(k,mat)
 const y=k.frame().elements[13]
 mat.name='Oculus · dressed granite'
 mat.customProgramCacheKey=()=>'Oculus stone dress'
 mat.onBeforeCompile=s=>{
    s.uniforms.ocRock={value:aggregate};s.uniforms.ocGrade={value:y}
    s.vertexShader='uniform float ocGrade; varying vec3 ocGround;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ocGround=vec3(uv.x,-uv.y,position.y-ocGrade);
    `)
    s.fragmentShader=`
     uniform sampler2D ocRock;
     varying vec3 ocGround;
     float ocSlot(float d,float radius,float aa){
       return (1.-smoothstep(radius-.52*aa,radius+.52*aa,abs(d)))*min(1.,radius*2./aa);
     }
     float ocRand(vec2 id){
       vec3 a=fract(id.xxy*vec3(.15951,.19173,.23171));
       a+=dot(a,a.yzx+31.76);
       return fract((a.x+a.y)*a.z);
     }
    `+s.fragmentShader.replace('#include <map_fragment>',`
       // Metered joints, blistered tooling and different quarry lots.
       vec2 ocP=ocGround.xy;
       vec2 ocRoad=mat2(.99462,.10353,-.10353,.99462)*(ocP-vec2(147.,15.5));
       float ocLane=1.-step(-.04,ocGround.z);
       float ocEdge=min(abs(ocRoad.y),abs(ocRoad.y+10.68));
       vec2 ocQ=mix(ocP,ocRoad,ocLane);
       vec2 ocPitch=mix(vec2(1.351,.682),vec2(.705,.349),ocLane);
       vec2 ocBlock=ocQ/ocPitch;
       ocBlock.x+=.5*mod(floor(ocBlock.y),2.);
       vec2 ocNoise=texture2D(ocRock,ocQ*.374).gr;
       vec2 ocWx=texture2D(ocRock,ocQ*.091).gr;
       float ocMode=ocRand(floor(ocBlock));
       vec2 ocBorder=(.5-abs(fract(ocBlock)-.5))*ocPitch;
       // Average each cut over its own screen footprint. The metre-scale
       // depth derivative across a grazing walk must not erase the
       // perpendicular joint. Keep the pale arris to one shoulder.
       vec2 ocPx=max(fwidth(ocQ),vec2(.0007));
       float ocPixel=max(ocPx.x,ocPx.y);
       vec2 ocCut=max(vec2(0.),ocBorder+.0087*(ocNoise-.23));
       vec2 ocGrout=clamp((vec2(.0057)+ocPx*.5-ocCut)/ocPx,vec2(0.),min(vec2(1.),vec2(.0114)/ocPx));
       float ocGasket=max(ocGrout.x,ocGrout.y);
       vec2 ocShoulder=1.-smoothstep(.004+.16*ocPx,.022+.56*ocPx,ocCut);
       ocShoulder*=min(vec2(1.),vec2(.038)/ocPx);
       float ocScuff=max(ocShoulder.x,ocShoulder.y);
       float ocLine=min(ocCut.x,ocCut.y);
       float ocCrown=ocSlot(ocLine-.019,.005,ocPixel)*step(.5,fract(ocBlock.y));
       float ocShade=1.-smoothstep(.018,.792,ocEdge);
       float ocDark=1.-smoothstep(.032,.239,ocEdge);
       float ocWheel=(1.-smoothstep(.04,.712,abs(abs(ocRoad.y+5.36)-1.983)))*ocLane;
       float ocDirt=ocShade*(.098+.246*ocWx.x)+ocDark*.081+ocWheel*.142;
       vec3 ocTint=mix(vec3(.386,.371,.352),vec3(.256,.267,.271),ocMode);
       ocTint=mix(ocTint,ocTint*vec3(.683,.695,.734),ocLane);
       ocTint*=clamp(.984+.56*(ocWx.x-.22)+.88*(ocNoise.x-.218),.75,1.29);
       ocTint*=max(.129,1.+.115*ocCrown-.716*ocGasket-(.113+.187*ocWx.y)*ocScuff-ocDirt);
       // Thin slot grating and a brushed-stainless edge along the kerb.
       float ocSlotting=ocSlot(ocEdge-.206,.032,ocPixel);
       float ocBrush=ocSlot(ocEdge-.165,.008,ocPixel);
       float ocTeeth=ocSlot(abs(fract(ocRoad.x/.066+.5)-.5)*.066,.009,ocPixel);
       vec3 ocChannel=vec3(.061,.069,.072)*(.64+.37*ocNoise.y+ocTeeth);
       diffuseColor.rgb=mix(ocTint,ocChannel,ocSlotting)+vec3(.148,.161,.169)*ocBrush;
    `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       roughnessFactor=clamp(.674+.245*ocNoise.x+.123*ocMode-.135*ocWheel+.183*ocGasket+.104*ocScuff-.244*ocSlotting,.351,.941);
    `)
    k.weather?.bind(s,'stone')
    k.night?.ground(s)
 }
 return mat
}
function ocLane(k,mat,near){
 flat(k,[...ocFulton,[269,2.977],[149.72,15.391]],-.118,mat)
 flat(k,ocNorth,.012,mat)
 if(!near)return
 const B=k.box
 const a=ocApron[0],b=ocApron[1]
 const run=Math.hypot(b[0]-a[0],b[1]-a[1])
 k.group((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,Math.atan2(a[1]-b[1],b[0]-a[0]),()=>{
    B(0,-.056,.117,run,.201,.239,0x95999a)
    for(let i=0,n=Math.round(run/1.53);i<n;i++){
      const x=((i+.5)/n-.5)*run
      B(x,.043,.103,run/n-.009,.039,.234,i%5===2?0xb0aeab:0xbebeb9)
    }
 })
}

function court(k){
 if(k.shared.citySlabMap)return k.shared.oculusCourt??=ocStone(k,new k.T.MeshStandardMaterial({roughness:.68}))
 if(!k.paintedSurface)return texture(k,0)
 const random=k.rng(2219),offsets=Array.from({length:32},()=>random()*16)
 const mat=k.paintedSurface(k.shared,'oculusCourt',512,512,()=>{},(d,y0)=>{
   for(let i=0;i<d.length;i+=4){
     const y=y0+(i>>11),x=(i>>2)&511,row=y>>6,u=(x+64*(row%2))&511
     const e=Math.min(u%128,127-u%128,y%64,63-y%64)
     const vein=4*Math.sin(.02454*x+.13*Math.cos(y*.09817))+3*Math.sin(.19635*x+.0553*y)
     const n=133+vein+offsets[(u>>7)+4*row]+random()*31+(e===0?-53:e===1?14:0)
     d[i]=n+1;d[i+1]=n;d[i+2]=n-3;d[i+3]=255
   }
 },.68)
 mat.map.wrapS=mat.map.wrapT=k.T.RepeatWrapping
 mat.map.repeat.setScalar(1/5.3)
 return plazaStone(k,mat)
}
// The Oculus lift, stairs, market customers and paving all use this
// surveyed datum. Keep each footprint outside the cross-street lane,
// station feet, and the sightline between the two sets of entrance doors.
const ocSizes={pot:[.632,.632],seat:[1.71,.381],pole:[.17,.17],
  bowl:[.645,.645],bench:[1.71,.386],map:[.441,.137],dir:[.441,.137],boll:[.125,.125],
  table:[1.263,.826],steel:[.063,.063],bar:[5.394,1.457]}
const ocPlacements=[
  ['pot',151.37,2.164,0,0],['pot',163.794,2.415,0,0],['pot',171.053,1.129,0,0],
  ['pot',180.931,0.194,0,0],['pot',198.832,-1.511,0,0],['pot',219.443,-3.573,0,0],
  ['pot',231.379,-4.976,0,0],['pot',245.467,-6.104,0,0],['pot',256.087,-6.478,0,0],
  ['pot',266.145,-7.533,0,0],['seat',158.431,2.433,0.105,3.466],['seat',176.481,0.705,0.105,3.466],
  ['seat',188.966,-0.529,0.105,3.466],['seat',211.753,-2.795,0.105,3.466],['seat',239.113,-5.511,0.105,3.466],
  ['seat',261.434,-7.096,0.105,3.466],['pole',154.531,2.786,0.102,0],['pole',183.43,0.029,0.102,0],
  ['pole',207.515,-2.643,0.102,0],['pole',234.781,-5.265,0.102,0],['bowl',153.301,19.12,0,0],
  ['bowl',154.736,35.146,0,0],['bowl',162.946,55.011,0,0],['bowl',174.251,56.282,0,0],
  ['bowl',191.947,55.348,0,0],['bowl',234.488,8.424,0,0],['bowl',254.615,6.143,0,0],
  ['bowl',263.054,8.331,0,0],['bowl',225.228,9.987,0,0],['bowl',206.883,11.682,0,0],
  ['bowl',188.548,13.721,0,0],['bowl',167.237,16.029,0,0],['bench',153.051,42.536,-1.397,3.44],
  ['bench',169.041,55.971,0.08,3.44],['bench',182.589,55.426,0.08,3.44],['bench',196.042,54.923,0.079,3.44],
  ['bench',202.081,12.555,0.107,3.44],['bench',217.782,10.668,0.107,3.44],['bench',237.915,8.246,0.107,3.44],
  ['bench',251.165,6.497,0.1,3.44],['boll',158,15.303,0,0],['boll',161.146,14.975,0,0],
  ['boll',165.1,14.564,0,0],['boll',171.856,13.86,0,0],['boll',174.772,13.557,0,0],
  ['boll',178.391,13.18,0,0],['boll',181.565,12.85,0,0],['boll',184.702,12.523,0,0],
  ['boll',192.228,11.74,0,0],['boll',195.353,11.414,0,0],['boll',199.426,10.99,0,0],
  ['boll',204.468,10.466,0,0],['boll',211.337,9.751,0,0],['boll',214.611,9.41,0,0],
  ['boll',221.615,8.681,0,0],['boll',228.253,7.99,0,0],['boll',231.558,7.646,0,0],
  ['boll',242.117,6.546,0,0],['boll',245.269,6.218,0,0],['boll',248.389,5.893,0,0],
  ['boll',257.233,4.973,0,0],['boll',260.355,4.648,0,0],['boll',265.896,4.071,0,0],
  ['map',153.836,20.931,-1.691,0],['map',157.588,37.423,-1.724,0],['map',156.826,48.444,0.119,0],
  ['map',266.244,9.644,0.177,0],['dir',194.16,-1.212,0.386,0],['dir',257.826,-6.947,0.195,0],
  ['table',204.377,-7.33,0.197,2.518],['table',208.257,-8.103,0.197,2.518],['table',212.137,-8.876,0.197,2.518],
  ['table',216.017,-9.649,0.197,2.518],['table',219.897,-10.422,0.197,2.518],['steel',202.167,-9.126,0,0],
  ['steel',203.027,-4.814,0,0],['steel',206.937,-10.079,0,0],['steel',207.797,-5.767,0,0],
  ['steel',211.707,-11.032,0,0],['steel',212.567,-6.72,0,0],['steel',216.477,-11.985,0,0],
  ['steel',217.337,-7.673,0,0],['steel',221.247,-12.938,0,0],['steel',222.107,-8.626,0,0],
  ['bar',230.337,-13.746,0.202,10.784]
].map(([id,x,z,a=0,w=0])=>{
  const [u,d]=ocSizes[id]
  const y=['seat','pot','bar','steel','pole','dir','table'].includes(id)?.012:.048
  return {id,x,z,a,w,y,u,d,c:Math.cos(a),s:Math.sin(a)}
})
function ocBlocked(X,Z,eye=1.655){
 if(window.OculusHall?.block(X,Z,eye))return true
 if(eye<.51||X< -65||X>65||Z< -63||Z>24)return false
 const u=X+209.05,v=Z+37
 for(const o of ocPlacements){
   const x=u-o.x,z=v-o.z
   if(Math.abs(x)>6.2||Math.abs(z)>2.86)continue
   if(Math.abs(x*o.c-z*o.s)<o.u+.12&&Math.abs(x*o.s+z*o.c)<o.d+.12)return true
 }
 return false
}
function ocBloom(k){
 const T=k.T
 if(k.shared.ocFlowers)return k.shared.ocFlowers
 const map=k.tex(256,256,c=>{
    const seed=k.rng(421)
    function leaf(x,y,w,h,a,t){c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()}
    const col=['#6a8327','#4d6228','#64742b','#83a343','#b8c655','#a2b355']
    for(let i=0;i<142;i++){
       const d=seed()-.5,x=128+d*231,y=13+seed()*102+146*d*d
       const c0=col[i%6]
       c.strokeStyle=c0;c.lineWidth=seed()*2.6+.75
       c.beginPath();c.moveTo(128+d*109,253);c.quadraticCurveTo(x-d*51,113,x,y);c.stroke()
       if(i%3===0)for(let j=0;j<5;j++){
          const s=j%2?1:-1,t=x-d*11+(j*3-6)*s
          leaf(t,132+j*21,14*seed()+6,seed()*5+3,-s*.566,c0)
       }
       if(i%4===0)for(let j=0;j<12;j++){
          const hue=i%3===0?'#f9efd7':i%3===1?'#c491cd':'#996ebb'
          leaf(x+seed()*5,y+j*1.932,2+seed()*3.6,1.494,seed()*1.091-.466,hue)
       }
    }
 },true)
 return k.shared.ocFlowers=new T.MeshStandardMaterial({map,alphaTest:.48,side:T.DoubleSide,roughness:.844,emissive:0x625037,emissiveIntensity:.381,emissiveMap:map})
}
function ocInk(k){
 if(k.shared.ocInk)return k.shared.ocInk
 const map=k.tex(512,512,c=>{
   const navy='#182a3b',teal='#006778',gold='#e99432',white='#f7f7f4'
   const B=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const name=(s,x,y,f,w,col=white)=>{c.textAlign='center';c.font='bold '+f+'px Arial';c.fillStyle=col;c.fillText(s,x,y,w)}
   B(0,0,512,512,navy)
   B(9,11,214,11,'#38bcd2');name('Oculus',116,81,57,202)
   name('WORLD TRADE CENTER',116,112,17,213)
   B(9,132,214,194,'#9aadb5')
   for(let x=16;x<207;x+=39)for(let y=142;y<312;y+=35)B(x,y,30,27,'#dbe1e4')
   for(let j=0;j<2;j++){B(21+51*j,163+j*61,51,51,'#486b6d');B(27+51*j,169+j*61,39,39,'#809fa1')}
   B(11,286,208,3,'#d1a337');B(126,148,4,172,'#d1a337')
   c.fillStyle='#216498';c.beginPath();c.ellipse(168,205,49,17,-.16,0,tau);c.fill()
   name('WTC',168,211,15,50)
   name('RAIL   ·   Subway',114,366,23,194)
   name('Shops   /   Dining',115,402,23,199)
   name('9/11 Memorial',115,444,22,199)
   B(13,464,206,2,'#8ca6aa')
   name('LOWER MANHATTAN',116,493,17,191)
   B(235,2,126,507,'#22688b')
   for(let j=0;j<15;j++)B(239+j*8,27+15*j,6,122-j*4,j%3?'#6bd7cb':'#eca85e')
   name('WTC',298,365,51,107)
   name('WORLD',298,394,21,91)
   name('TRADE',298,418,21,91)
   name('CENTER',298,442,21,98)
   B(364,0,148,512,teal)
   name('O C U L U S',438,41,19,132)
   name('Garden',438,91,48,136)
   B(375,112,125,2,'#f0ce8a')
   for(let [i,s] of ['COFFEE','COLD BREW','SPARKLING','LEMONADE','PRETZELS','LUNCH','SANDWICHES','SALADS','SNACKS'].entries()){
      name(s,438,151+i*33,i===5?20:16,121,i===5?gold:white)
   }
   name('2   W T C',438,477,20,114)
 },true)
 map.anisotropy=4
 return k.shared.ocInk=new k.T.MeshStandardMaterial({map,roughness:.48,emissiveMap:map,emissive:0xb1c7cc,emissiveIntensity:.236})
}
function ocTools(k){
 const T=k.T,d=k.shared
 const flower=ocBloom(k),ink=ocInk(k)
 const ao=d.ocContact??=new T.MeshBasicMaterial({map:k.tex(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#121116cc');g.addColorStop(.43,'#11131a88');g.addColorStop(1,'#12131a00')
    c.fillStyle=g;c.fillRect(0,0,64,64)
 },true),transparent:true,depthWrite:false,opacity:.62})
 const steel=d.ocMetal??=new T.MeshStandardMaterial({color:0x9da4a6,roughness:.357,metalness:.742,envMapIntensity:1.87})
 const stem=d.ocPost??=new T.CylinderGeometry(.63,.472,.671,16,1,true)
 const seat=d.ocBench??=(()=>{
   const s=new T.Shape()
   s.moveTo(-1.39,-.323);s.lineTo(1.39,-.323);s.absarc(1.39,0,.323,-pi*.5,pi*.5,false)
   s.lineTo(-1.39,.323);s.absarc(-1.39,0,.323,pi*.5,pi*1.5,false)
   return new T.ExtrudeGeometry(s,{curveSegments:5,depth:.107,bevelSize:.037,bevelThickness:.023,bevelSegments:2}).rotateX(-pi*.5)
 })()
 const M=new T.Matrix4(),plane=new T.PlaneGeometry()
 function print(x,y,z,w,h,i){
    const [u,v]=[[2,230],[237,359],[367,509]][i]
    plane.attributes.uv.array.set([u/512,.997,v/512,.997,u/512,.003,v/512,.003])
    k.add(plane,ink,M.makeScale(w,h,1).setPosition(x,y,z))
 }
 function visitor(x,y,z,a,h=0,dining=false,talk=false,role=null){
    const f=k.frame().elements,list=k.parent?.userData
    if(!list)return
    ;(list.bistro??=[]).push([f[12]+f[0]*x+f[8]*z,f[14]+f[2]*x+f[10]*z,a+Math.atan2(f[8],f[10]),f[13]+y,h,dining,.043,talk,role])
 }
 return {B:k.box,G:k.group,R:k.rod,P:k.plane,print,visitor,seat,stem,ao,steel,M,flower}
}


function ocSet(k,C,o,i){
 const {B,G,R,P,print,visitor,seat,stem,ao,steel,M,flower}=C
 const dark=0x353c41,light=0xdcdeda,timber=0x966439,tag=o.id
 G(o.x,o.y,o.z,o.a,()=>{
   if(tag==='pot'||tag==='bowl'){
      P(0,.012,0,2.82,2.32,ao,0,-pi/2)
      R(0,-.02,0,0,.131,0,.444,dark,14)
      k.add(stem,i%3===1?0xa6a9a5:0xd1d2cc,M.makeTranslation(0,.398,0))
      R(0,.701,0,0,.766,0,.637,steel,16)
      R(0,.763,0,0,.772,0,.598,0x504638,14)
      for(let j=0;j<8;j++){
         const a=j*2.417+i,l=.24+.193*Math.sin(a*3.863)
         P(l*Math.sin(a),1.08+.085*Math.cos(a),l*Math.cos(a),.889,1.153,flower,a,.186+.527*Math.cos(a))
      }
      return
   }
   if(tag==='seat'||tag==='bench'){
      P(0,.014,0,5.32,1.741,ao,0,-pi/2)
      B(0,.193,0,2.697,.335,.434,0x575d5f)
      B(0,.101,0,2.937,.176,.487,0x777974)
      k.add(seat,light,M.makeTranslation(0,.334,0))
      for(let s of [-1,1]){
         B(.759*s,.466,0,.031,.018,.665,steel)
         B(.759*s,.395,.347,.028,.137,.028,steel)
         B(.759*s,.395,-.347,.028,.137,.028,steel)
      }
      const sign=tag==='seat'?1:-1
      if(i%5!==1)visitor(.393,0,-.064*sign,sign===1?.16:pi-.21,.462,false,i%3===2)
      if(i%3===2)visitor(-.562,0,-.078*sign,sign===1?-.226:pi+.25,.462,false,true)
      return
   }
   if(tag==='map'||tag==='dir'){
      P(0,.011,0,1.51,.945,ao,0,-pi/2)
      B(0,.063,0,.896,.124,.333,steel)
      B(0,1.171,0,.861,2.19,.193,dark)
      B(0,2.244,0,.829,.035,.197,light)
      for(let s of [-1,1]){
         B(s*.434,1.177,0,.021,2.186,.203,steel)
         G(0,0,0,s<0?pi:0,()=>print(0,1.253,.104,.822,1.911,0))
      }
      return
   }
   if(tag==='boll'){
      P(0,.009,0,.66,.62,ao,0,-pi/2)
      R(0,-.099,0,0,.874,0,.115,steel,10)
      R(0,.821,0,0,.853,0,.118,dark,10)
      R(0,.871,0,0,.889,0,.111,light,9)
      return
   }
   if(tag==='pole'){
      P(0,.009,0,.668,.664,ao,0,-pi/2)
      R(0,.014,0,0,.264,0,.184,steel,10)
      R(0,.193,0,0,7.981,0,.076,steel,8)
      for(let y of [3.016,5.809])R(0,y,0,1.044,y,0,.021,dark,5)
      B(.552,4.415,0,.826,2.76,.021,0x1b5975)
      for(let t of [-1,1])G(.552,4.415,0,t>0?0:pi,()=>print(0,0,.016,.815,2.739,1))
      R(0,7.967,0,0,8.133,0,.184,dark,8)
      k.night?.light(0,7.897,0,0xffefd9,1.41,'lantern')
      return
   }
   if(tag==='steel'){
      B(0,1.62,0,.096,3.263,.111,dark)
      B(0,.039,0,.281,.067,.251,steel)
      return
   }
   if(tag==='bar')return ocBar(k,C)
   if(tag!=='table')return
   P(0,.009,0,4.364,3.157,ao,0,-pi/2)
   for(let s of [-1,1]){
      B(.863*s,.381,0,.086,.729,.582,dark)
      B(.863*s,.161,0,.084,.088,1.576,dark)
      B(.863*s,.303,.663,.079,.332,.083,dark)
      B(.863*s,.303,-.663,.079,.332,.083,dark)
      for(let j of [-1,1])B(0,.451,s*.679+j*.072,2.42,.061,.13,j===1?0xb38452:0x996b41)
   }
   for(let j=0;j<6;j++)B(0,.752,(j-2.5)*.119,2.513,.077,.107,j%3===0?0xb57a43:0x956239)
   for(let j of [-1,1]){
      const X=j*.576,Z=j*.21
      R(X,.792,Z,X,.918,Z,.046,0xe2d5bd,7)
      R(X,.878,Z,X,.911,Z,.05,0xaf7748,7)
   }
   if(i%5!==0)for(let t of [-1,1])visitor(.417+t*.061,0,t*.679,t===1?pi-.14:.17,.477,true,true)
   if(i%2===1)visitor(-.698,0,.674,pi-.287,.477,true)
 })
}
function ocBar(k,C){
 const {B,G,R,P,print,visitor,ao,steel}=C
 P(0,.013,0,14.45,6.864,ao,0,-pi/2)
 const frame=0x202a30,wood=0xa57950,light=0xf0d8a6,sea=0x175560
 B(0,1.474,-1.235,10.496,2.96,.303,sea)
 B(0,.036,0,10.657,.082,2.751,frame)
 B(0,2.955,0,10.947,.182,3.034,0x495452)
 B(0,.566,1.051,10.534,1.033,.496,wood)
 B(0,1.115,1.05,10.686,.096,.759,frame)
 for(let j=0;j<54;j++){
    const x=(j-26.5)*.195
    B(x,.579,1.313,.126,.943,.049,j%4===0?0x926344:0xb28559)
 }
 for(let i=0;i<4;i++){
    const x=(i-1.5)*2.641
    for(let j=0;j<2;j++){
       const y=1.274+j*.481
       B(x,y,-.941,2.527,.077,.364,wood)
       for(let t=-6;t<=6;t++){
          const u=x+t*.171,h=.176+.093*Math.cos(7.31*t+i+j)
          B(u,y+.029+h*.5,-.951,.112,h,.13,t%2===0?0xd9d0b9:0x405f4b)
       }
    }
    B(x,2.814,0,2.24,.036,1.292,light)
    print(x,2.252,-1.066,.866,1.114,2)
    if(i!==1)visitor(x+.437,.082,.164,(i-2)*.366,0,false,false,'market')
 }
 for(let t of [-1,1]){
    B(5.175*t,1.476,0,.124,2.782,2.833,sea)
    for(let d of [-1,1])B(5.219*t,1.57,1.343*d,.096,3.044,.14,frame)
    B(3.861*t,1.428,.943,.814,.501,.431,steel)
    G(4.637*t,0,1.16,0,()=>{
       B(0,1.996,0,.724,1.62,.082,frame)
       print(0,2.022,.047,.665,1.453,2)
    })
    visitor(2.093*t,0,2.355,pi+t*.147,0,false,false,'browse')
 }
 B(0,2.893,1.459,10.857,.539,.125,sea)
 lettering(k,0,2.906,1.536,5.218,.413,'O C U L U S   /   G A R D E N',true)
 k.night?.light(0,2.872,1.338,0xffd9ac,1.73,'lantern')
}
function ocPergola(k,C){
 const {B,G,R,visitor}=C
 const iron=0x37454a,warm=0x9d6b46
 const bulbs=k.shared.ocGardenLight??=new k.T.MeshStandardMaterial({emissive:0xffbf74,emissiveIntensity:1.834,color:0xffe2cd})
 G(212.137,0,-8.876,.197,()=>{
   for(let t of [-1,1])B(0,3.256,t*2.196,19.695,.14,.134,iron)
   for(let i=-2;i<=2;i++)B(i*4.857,3.286,0,.119,.162,4.719,iron)
   for(let i=-40;i<=40;i++)B(i*.241,3.377,0,.068,.087,4.731,i%4===0?0x644c36:warm,0,0,.298)
   for(let n=0;n<4;n++){
      const X=(n-1.5)*4.857
      for(let i=-4;i<=4;i++){
         const x=X+.5396*i,h=2.82+.36*(i/4.5)**2
         const z=(n%2===0?1:-1)*i*.432
         const point=u=>[X+.5396*u,2.82+.36*(u/4.5)**2,(n%2===0?1:-1)*u*.432]
         if(i<4)R(...point(i),...point(i+1),.012,iron,3)
         R(x,h,z,x,h-.073,z,.029,iron,5)
         R(x,h-.066,z,x,h-.132,z,.045,bulbs,6)
      }
   }
   k.night?.light(-6.59,2.738,0,0xffd499,1.32,'lantern')
   k.night?.light(6.59,2.738,0,0xffd499,1.32,'lantern')
 })
 const list=k.parent?.userData
 if(!list)return
 const a=k.frame().elements,point=(x,z)=>[a[12]+x*a[0]+z*a[8],a[14]+x*a[2]+z*a[10]]
 const visitors=list.outlooks??=[]
 for(const [x,z,X,Z,tilt,deck] of [
    [165.272,.486,218,23,-.341,.012],[165.881,.295,213,27,null,.012],
    [174.333,-1.578,209,29,-.279,.012],[173.623,-1.252,211,29,null,.012],
    [185.46,-1.598,192,21,-.238,.012],[195.626,-2.266,184,23,null,.012],
    [204.296,-2.952,207,19,-.25,.012],[248.187,-8.667,218,26,-.262,.012],
    [164.162,17.831,175,-4,-.19,.048],[173.611,15.457,186,-8,null,.048],
    [185.487,14.122,170,-7,-.159,.048],[202.59,14.072,200,-11,-.151,.048],
    [222.96,11.934,212,-12,-.165,.048],[223.577,12.161,218,-14,null,.048],
    [245.263,9.367,218,25,-.251,.048],[246.269,9.9,225,29,null,.048],
    [153.461,23.743,162,26,-.114,.048],[153.17,31.613,160,28,null,.048],
    [158.163,49.687,172,39,-.201,.048],[169.451,53.079,194,37,null,.048],
    [189.46,54.961,210,32,-.163,.048],[259.649,52.177,236,40,-.173,.048]
 ])visitors.push([...point(x,z),...point(X,Z),tilt,a[13]+deck])
}
function ocPlaza(k){
 const phase=k.phases||(fn=>fn()),kit=ocTools(k)
 for(let i=0;i<ocPlacements.length;i+=7)phase(function cafeDistrict(){
    for(let j=i;j<Math.min(i+7,ocPlacements.length);j++)ocSet(k,kit,ocPlacements[j],j)
 })
 phase(function stringLights(){ocPergola(k,kit)})
}

function station(k,b,lod){
 const T=k.T,near=!lod,far=lod===2,L=50.3,hall=near&&window.OculusHall
 const phase=k.phases||(f=>f()),tube=window.OculusHall?.tubes?.(k)||k.rod
 const steel=new T.MeshStandardMaterial({color:porcelain,roughness:.36,metalness:.08,side:T.DoubleSide})
 const mirrors=glass(k),paving=far?0xbfbab3:court(k)
 const strip=k.night?(k.shared.oculusStrip??=k.night.tint(k.mat(0xf3efe2).clone(),'lantern',.795)):0xffffef
 let routes
 if(near)phase(function signs(){routes=k.shared.oculusRoutes??=transit(k)})
 if(!far)phase(function studioPanels(){ocPanels(k)})
 if(hall)hall.daylight(k,b,mirrors,steel)
 function profile(x,s){
    const u=x/L,t=u*u,H=96*ft-17*t-3*t*t*t
    const foot=17.42-7.78*t-2.41*t*t*t,top=7.35-1.54*t
    const f=[x,.09,s*foot],a=[x,H*.71,s*(top+1.13)],r=[x,H-.75,s*top],g=[x,H,s*(2.15-.75*t)]
    return {H,foot,top,u,f,a,r,g}
 }
 // Wing-tip extents follow the Wedge of Light plan. The long northeast
 // arm and southwest return sweep past the roof on opposite diagonals.
 function sweepProfile(p,s){
   const {u,top,H}=p
   const span=s<0?33.52+18.38*u+1.22*u*u*u+.68*u*u:29.12-13.39*u-.706*u*u*u+.25*u*u
   const tip=Math.min(H+(span-2.5)*.658,168*ft-.072)
   const shoulder=[H+(top+3.)*.66,top+5.4]
   const tie=lerp(shoulder,[tip,span],Math.max(.15,(span*.754-shoulder[1])/(span-shoulder[1])))
   return {shoulder,span,tip,tie:[p.f[0],tie[0],s*tie[1]]}
 }
 function struts(){
   const positions=[],normals=[],indices=[]
   const section=near?[[-.74,-1],[.74,-1],[1,-.72],[1,.72],[.74,1],[-.74,1],[-1,.72],[-1,-.72]]:[[-1,-1],[1,-1],[1,1],[-1,1]]
   const n=section.length
   function add(x,s,path){
     const end=path.length-1
     for(let i=0;i<=end;i++){
       const [y,z,r]=path[i],p=path[Math.max(0,i-1)],q=path[Math.min(end,i+1)]
       const dy=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dy,dz)
       const thick=(near?.25:.29)*(i===end?.40:1)
       const base=positions.length/3
       for(const [w,h] of section){
          positions.push(x+w*thick,i?y-h*r*dz/d:0,s*(z+h*r*dy/d))
          const nx=Math.sign(w)*(Math.abs(w)<1?.269:.963)
          const nv=Math.sign(h)*Math.sqrt(1-nx*nx)
          normals.push(nx,-nv*dz/d,s*nv*dy/d)
       }
       if(i)for(let j=0;j<n;j++){
          const a=base+j,b=base+(j+1)%n
          if(s>0)indices.push(a-n,a,b,a-n,b,b-n)
          else indices.push(a-n,b,a,a-n,b-n,b)
       }
       if(i===end)for(let j=2;j<n;j++)indices.push(base,base+j-1,base+j)
     }
   }
   function draw(){
      if(!indices.length)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
      g.setIndex(indices)
      k.add(g,steel)
   }
   return {add,draw}
 }
 function rib(x,s,p,bone,blades){
   const {H,top,foot}=p
   const {shoulder:D,span,tip:tipY,tie}=sweepProfile(p,s)
   // Cubic shoulder tangent to both inclined leg and straight cantilever.
   const A=[H*.68,top+1.9],B=[H*.94,top+.075]
   const C=[H+(top-.4)*.66,top+2.45]
   const path=[[0,foot+.24,1.12],[H*.35,mix(foot+.24,A[1],.515),.77],[...A,1.03]]
   for(let i=1,n=near?9:3;i<=n;i++){
      const t=i/n
      const p=lerp(lerp(lerp(A,B,t),lerp(B,C,t),t),lerp(lerp(B,C,t),lerp(C,D,t),t),t)
      path.push([...p,1.03+.96*Math.sin(t*pi*.73)])
   }
   path.push([mix(D[0],tipY,.53),mix(D[1],span,.53),1.15],[tipY,span,.085])
   if(far){
     const pt=(i,j)=>[x+j,path[i][0],s*path[i][1]]
     const a=2,e=path.length-1
     bone.quad(pt(0,-.65),pt(0,.65),pt(a,.65),pt(a,-.65))
     bone.quad(pt(a,-.65),pt(a,.65),pt(e,.23),pt(e,-.23))
     bone.quad(pt(a,0),pt(e,0),[x,tipY-.24,s*span],[x,H*.73,s*(top-.4)])
     return tie
   }
   blades.add(x,s,path)
   if(near){
      k.box(x,.317,s*(foot+.154),.652,.528,2.22,white)
      k.box(x,.072,s*(foot+.14),.725,.078,2.463,0x888a8a)
      k.box(x,.579,s*(foot+1.15),.636,.061,.182,0xc6cbca)
   }
   return tie
 }
 k.group(b.x,0,b.z,b.ry,()=>{
   k.group(-209.05,0,-37,0,()=>{
    const range=ocApron
    if(!far){
       phase(function fultonStreet(){ocLane(k,paving,near)})
       for(let j=0;j<3;j++)phase(function openStudios(){ocArtWall(k,j,near)})
       if(near)phase(function marketFurniture(){ocPlaza(k)})
       if(hall)phase(function plazaReflector(){
          mirrors.uniforms.ocPainting={value:k.shared.ocPanels.map}
          mirrors.defines={...mirrors.defines,OC_PAINT:1}
       })
    }
    phase(function pavingApron(){
    if(hall)hall.apron(k,range,paving)
    else flat(k,range,.048,paving)
    if(near){
     for(let i=0;i<14;i++){
       let x=165+i*7.72
       if(!hall||i===0||i===13){
         k.box(x,.056,19-(x-165)*.105,.16,.015,9.95,0x949795)
         k.box(x,.056,51,.16,.015,6.1,0x949795)
       }
     }
     for(let i=0;i<13;i++){
       const z=5+i*4.05
       k.rod(271,0,z,271,.9,z,.109,silver,10)
       k.rod(271,.84,z,271,.87,z,.112,shadow,10)
     }
    }
    })
   })
   k.group(0,0,-1.15,-.155,()=>{
    // The recessed strip between each pair of feet grazes the inclined
    // web. Light from the galleries picks up its narrow inside bevel.
    // Coordinates remain fixed to the wing through all three LODs.
    k.night?.wash(steel,'Oculus wings',`
      float arm=abs(nxStone.x),h=max(.0,nxStone.y);
      float u=min(1.,arm/50.3),sq=u*u;
      float knee=29.2608-17.*sq-3.*sq*sq*sq;
      float lengthwise=abs(nxNormal.x);
      float toe=1./(1.+.247*h);
      float underside=max(.0,-nxNormal.y);
      float reach=clamp((h-knee)*.044,.0,1.);
      float edge=1.-lengthwise;
      float outside=smoothstep(.01,.96,sign(nxStone.z)*nxNormal.z);
      vec3 lamp=vec3(.846,.951,1.141)*(.082+.337*toe+.116*edge+.162*outside);
      lamp*=1.-.512*reach;
      lamp+=vec3(.086,.075,.057)*underside;
      if(arm>50.54&&h<12.6&&abs(nxStone.z)<7.55){
        float inset=smoothstep(6.9,7.46,abs(nxStone.z));
        float door=1.-smoothstep(3.42,6.55,h);
        lamp=mix(vec3(.119,.141,.174),vec3(.392,.346,.273),door);
        lamp*=.981-.562*inset-.27*lengthwise;
      }
      nxLamp=lamp-.74*totalEmissiveRadiance;
    `)
    if(!far&&k.night)for(let s of [-1,1])for(let j=-9;j<=9;j++){
      const x=5.255*j,p=profile(x,s)
      k.night.light(x,1.353,s*(p.foot+.624),0xe0ebff,.423,'wash')
    }
    const count=far?40:near?56:50
    for(let s of [-1,1])for(let first=0;first<=count;first+=12)phase(function wing(){
     const bone=mesh(k,steel),pane=mesh(k,mirrors),blades=struts()
     for(let i=first;i<=Math.min(count,first+11);i++){
       const x=L*(2*i/count-1),p=profile(x,s)
       const tie=rib(x,s,p,bone,blades)
       if(i===count)continue
       const q=profile(x+L*2/count,s)
       const top=r=>r.g.map((a,j)=>j===2?0:a+.0)
       pane.quad(p.f,q.f,q.r,p.r)
       bone.quad(p.r,q.r,q.g,p.g)
       pane.quad(p.g,q.g,top(q),top(p))
       if(!far){
         const end=sweepProfile(q,s).tie
         tube(...tie,...end,.101,white,6)
         tube(...p.g,...q.g,.21,white,5)
         tube(...p.r,...q.r,.19,white,5)
         tube(...p.f,...q.f,.22,white,5)
         if(near){
           // Individual sill, drainage slot and shallow linear uplight in
           // the recess between neighbouring white-painted steel feet.
           const X=q.f[0],z=p.f[2],Z=q.f[2]
           k.group((x+X)*.5,0,(z+Z)*.5,-Math.atan2(Z-z,X-x),()=>{
              const w=Math.hypot(X-x,Z-z)
              k.box(0,.119,s*.417,w-.487,.133,.724,0xaaaead)
              k.box(0,.19,s*.614,w-.53,.029,.159,0x41474e)
              k.box(0,.208,s*.611,w-.606,.012,.089,k.night?strip:0xb7b7aa)
              k.box(0,.071,s*.942,w-.511,.057,.071,0x4c5151)
           })
           // Parallel skylight track and recessed rain channel.
           const track=pt=>[pt[0],pt[1]+.137,pt[2]+s*.336]
           const slot=pt=>[pt[0],pt[1]+.077,pt[2]+s*.499]
           tube(...track(p.g),...track(q.g),.079,0xadb5b6,5)
           tube(...slot(p.g),...slot(q.g),.048,0x51585a,5)
           k.box(...tie,.638,.214,.224,0xc8cccb)
           tube(...p.g,...top(p),.057,silver,5)
           for(let t of [.22,.47,.74])tube(...lerp(p.f,p.r,t),...lerp(q.f,q.r,t),.042,silver,4)
         }
       }
    }
     bone.draw();pane.draw();blades.draw()
    })
    for(let s of [-1,1])k.group(s*L,0,0,s*pi/2,()=>phase(function pavilion(){
       const H=profile(L,1).H
       if(hall){
         for(const dir of [-1,1])k.box(dir*4.5,1.92,.42,5,3.86,.72,mirrors)
         k.box(0,3.272,.402,4.08,1.218,.72,steel)
       }else k.box(0,1.92,.42,14,3.86,.72,mirrors)
       // Curving white terminal wall wraps the glazed end doors.
       const steps=far?8:24,nose=mesh(k,steel)
       for(let i=0;i<steps;i++){
          const at=(j,t)=>{
            const a=(j/steps-.5)*pi
            return [(7.27+t*.17)*Math.sin(a),3.5+t*(H+3.3-5.96*Math.cos(a)-3.5),(.03+(3.1+.27*t)*Math.cos(a))]
          }
          const ridge=j=>[6.83*Math.sin((j/steps-.5)*pi),H+.06,-.38]
          nose.quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1))
          nose.quad(at(i,1),at(i+1,1),ridge(i+1),ridge(i))
          if(!far)tube(...at(i,0),...at(i+1,0),.14,white,5)
          if(near)tube(...at(i,1),...at(i+1,1),.11,white,6)
       }
       nose.draw()
       for(let dir of [-1,1]){
         k.box(dir*6.59,1.8,.7,1.26,3.65,1.54,white)
         k.box(dir*5.97,1.81,1.03,.19,3.62,.5,silver)
       }
       if(far)return
       k.night?.canopy(0,2.966,2.306,10.78,2.732,0xfff0d9,1.264)
       k.box(0,3.21,1.88,11.91,.15,2.28,silver)
       k.box(0,3.36,1.84,11.95,.17,2.45,white)
       k.box(0,.062,1.85,13,.12,2.45,0xb2afab)
       for(let j=-6;j<=6;j++){
          if(!hall||Math.abs(j)>=2)k.box(j,1.62,.83,.077,3.13,.12,silver)
          if(near&&j<6&&(!hall||j< -2||j>=2)){
            k.box(j+.5,.31,.87,.92,.32,.097,silver)
            k.box(j+.5,1.14,.92,.94,.063,.12,white)
            k.box(j+.5,2.6,.87,.96,.073,.13,silver)
            const dir=j%2===0?.78:.22
            k.rod(j+dir,.71,1.03,j+dir,1.63,1.03,.021,white,8)
            for(let y of [.78,1.56])k.rod(j+dir,y,.86,j+dir,y,1.03,.021,silver,6)
            k.box(j+.5,1.71,.847,.155,.155,.06,0x41515a)
            k.box(j+.5,1.71,.883,.107,.017,.012,porcelain)
          }
       }
       if(near){
         lettering(k,0,3.96,3.50,6.1,.62,'WORLD TRADE CENTER')
         // Narrow stainless entrance valance, dark recessed vents and
         // continuous downlights. Leave the central pair of doors open.
         k.box(0,3.057,1.925,11.51,.109,1.87,steel)
         k.box(0,3.005,2.306,11.22,.021,.13,shadow)
         k.box(0,3.035,1.143,11.19,.061,.12,silver)
         for(let j=-4;j<=4;j++){
           k.box(j*1.18,2.992,2.306,.94,.017,.065,strip)
           k.box(j*1.18+.321,3.196,3.065,.012,.119,.024,shadow)
         }
         for(let j=-13;j<=13;j++)k.box(j*.121,.13,1.87,.082,.014,2.23,0x5a6161)
         for(let d of [-1,1]){
           k.box(d*2.046,1.46,1.021,.129,2.661,.243,steel)
           k.box(d*2.148,1.314,1.065,.101,.68,.078,shadow)
           k.box(d*2.148,1.342,1.109,.03,.458,.027,white)
           for(let j=0;j<4;j++){
             let x=d*(j+2.5)
             k.box(x,2.555,1.069,.797,.059,.129,silver)
             k.box(x,2.639,1.055,.837,.028,.116,shadow)
           }
         }
         for(let d of [-1,1]){
           k.box(d*6.47,1.55,1.56,.81,1.53,.10,0x24262c)
           k.add(new T.PlaneGeometry(.76,1.48),routes,new T.Matrix4().makeTranslation(d*6.47,1.55,1.625))
         }
       }
    }))
    if(hall)phase(function galleries(){hall.build(k,b,profile)})
   })
 })
}
window.Landmarks ||= {}
window.Landmarks.oculus={bins:['1089309'],north:29.2,build:station,phased:true,phaseMid:true,phaseFar:true,
 init(){if(window.OculusHall)Object.assign(this,{ignoreBins:this.bins,walk:window.OculusHall.walk,block:ocBlocked})}}

// Memorial plaza. Pool positions and pavilion outline use the 1 WTC grid.
// The pavilion BIN is the coordinate anchor used by the loader.
const mx=114.75,mz=88.15
const pools=[[47,51.55],[113.27,153.16]],half=29.26,lip=26.82
const poolWalls=pools.map(([x,z])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+half*u-mx,z+half*v-mz]))

// A small mip chain lets tiny ripples and falling spray diminish in flight.
// Sample continuous fields in metres so a walk along the rim has no shimmer.
function rippleMap(k){
 const T=k.T,cache=k.shared||k
 if(!cache.memorialWater){
   const a=new Uint8Array(128*128*4),r=k.rng(937)
   for(let i=0;i<a.length;i++)a[i]=r()*256
   const t=new T.DataTexture(a,128,128,T.RGBAFormat)
   t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter
   t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
   t.name='Memorial · ripple and spray'
   cache.memorialWater=t
 }
 return cache.memorialWater
}
// 8 ft water table, 2 ft above the paving. Project both below-grade pools
// onto this sheet. No holes in the contiguous Manhattan pedestrian terrain.
const tableY=.049+2*ft,tableEdge=28.91
function waterfall(k,b){
 const T=k.T,shared=k.shared||k
 if(shared.memorialFalls)return shared.memorialFalls
 const water=new T.ShaderMaterial({
   name:'Reflecting Absence · curtains, apron and weir',
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),seconds:k.time||{value:0},
     noiseMap:{value:rippleMap(k)},yaw:{value:new T.Vector2(Math.cos(b.ry),Math.sin(b.ry))}},
   fog:true,
   vertexShader:`
    varying vec3 P;
    varying vec2 p;
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      p=(uv-vec2(${tableEdge.toFixed(3)}))*vec2(1.,-1.);
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      #include <fog_vertex>
    }`,
   fragmentShader:`
    uniform float seconds;
    uniform vec2 yaw;
    uniform sampler2D noiseMap;
    varying vec3 P;
    varying vec2 p;
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    vec4 textureField(vec2 q){return texture2D(noiseMap,q*(1./128.));}
    float extent(vec2 q){return max(abs(q.x),abs(q.y));}
    vec2 hit(vec2 o,vec2 r,float width){
       vec2 d=(width-sign(r)*o)/max(abs(r),vec2(.00001));
       return vec2(min(d.x,d.y),step(d.x,d.y));
    }
    float joint(float t){
       float footprint=max(.002,fwidth(t));
       return (1.-smoothstep(0.,.011+footprint*.72,abs(fract(t+.5)-.5)))*min(1.,.046/footprint);
    }
    // Unlike the dark central void, the settling table can mirror the
    // skyline and open sky. Project a gently disturbed wet reflection.
    vec3 table(vec2 uv,vec3 eye,float t){
       float d=extent(uv)-${lip.toFixed(2)};
       float s=mix(uv.x,uv.y,step(abs(uv.y),abs(uv.x)));
       vec4 drift=textureField(uv*vec2(1.9,3.4)+vec2(.27,-.31)*t);
       vec4 tremor=textureField(uv*vec2(18.,31.)+vec2(-.42,.67)*t);
       vec3 E=normalize(eye),N=normalize(vec3((drift.x-.5)*.016,1.,(drift.w-.5)*.018)+
                                     vec3(tremor.x-.5,0.,tremor.y-.5)*.009);
       vec3 R=reflect(-E,N);
       float horizon=1.-abs(dot(E,N));
       vec2 q=R.xz/max(.04,R.y);
       float block=textureField(floor(q*8.)*.13).z;
       float glazing=1.-smoothstep(.45,1.36,abs(q.x)*.92+abs(q.y)*.44+block*.41);
       vec3 sky=mix(vec3(.081,.098,.116),vec3(.655,.754,.898),glazing);
       vec2 wall=fract(q*vec2(31.,14.));
       float reveal=step(.069,wall.x)*step(.096,wall.y);
       sky+=vec3(.044,.062,.079)*(reveal-.27)*min(1.,length(q))*(1.-glazing);
       float gleam=pow(max(0.,dot(R,vec3(-.264,.793,.553))),173.);
       float seam=joint(s/1.525)+joint(d/.76);
       vec3 stone=vec3(.016,.022,.025)*(.86+.29*drift.z)*(1.-min(1.,seam)*.42);
       vec3 wet=stone+sky*(.20+.73*pow(max(.0,horizon),3.))+.46*gleam;
       #ifdef CITY_LIGHT_CLOCK
         wet*=mix(vec3(1.),vec3(.129,.173,.239),nxCycle.y);
         wet+=nxCycle.x*vec3(.146,.11,.068)*reveal*(1.-glazing)*smoothstep(.526,.884,block);
       #endif
       float weir=1.-smoothstep(.024,.049,d);
       float teeth=joint(s/.1524);
       return mix(wet,vec3(.237,.182,.131)*(.92-.51*teeth),weir);
    }
    void main(){
       #include <logdepthbuf_fragment>
       float t=mod(seconds,1536.);
       vec3 eye=cameraPosition-P;
       vec2 r=-mat2(yaw.x,yaw.y,-yaw.y,yaw.x)*eye.xz/max(.001,eye.y);
       const float outer=${lip.toFixed(2)},inner=6.28,fall=9.144;
       vec2 wall=hit(p,r,outer);
       vec2 q=p+r*clamp(wall.x,0.,fall);
       float edge=extent(q),d=max(outer-edge,0.);
       vec2 hole=hit(q,r,inner);
       float along=mix(q.x,q.y,wall.y);
       float depth=min(fall,max(wall.x,0.));
       // Long pinstripes at the comb become aerated, broken streams
       // near the foot. Gravity accelerates the texture with depth.
       float phase=sqrt(depth+.031)*3.32-t*7.35;
       vec4 sheet=textureField(vec2(along*1.33,phase*.33));
       vec4 drop=texture2D(noiseMap,vec2(along*9.2,phase*1.49)/128.,-.65);
       vec4 mist=texture2D(noiseMap,vec2(along*14.,phase*2.4)/128.,-1.13);
       float jet=abs(fract(along/.1524+.08*(drop.x-.5))-.5);
       float aa=smoothstep(.06,.58,fwidth(along)*6.56);
       float column=mix(1.-smoothstep(.025,.15,jet),.176,aa);
       float wet=smoothstep(.15,6.,depth);
       float glitter=smoothstep(.643,.951,.72*mist.w+.28*drop.z);
       float grit=joint(along/1.524)+joint(depth/.762);
       // The comb splits each curtain into distinct ribbons before gravity
       // aerates the stream. Keep the irregular vertical openings fixed
       // at the lip, letting them widen and drift further down the wall.
       float streak=textureField(vec2(along*.91,3.1)).r;
       float spread=depth*.013;
       vec2 trickle=textureField(vec2(along*4.41+spread*(sheet.r-.5),depth*.167)).ra;
       float thread=textureField(vec2(along*11.7+spread*3.*(sheet.g-.5),depth*.127)).z;
       float strands=smoothstep(.24,.87,.44*trickle.x+.39*thread+.17*drop.w);
       float jacket=smoothstep(.12,.94,.67*streak+.33*trickle.y);
       float blendAir=1.-smoothstep(.09,.49,fwidth(along));
       float flood=mix(.48,.45*jacket+.55*strands,blendAir);
       float updraft=smoothstep(7.41,9.26,depth+sheet.x*.269);
       float tile=textureField(floor(vec2(along/1.524,depth/.762))+.5).x;
       float sun=.5+.5*mix(-sign(q.y),.71*sign(q.x),wall.y);
       float glow=(.51+.49*sun)*(.46+.54*streak);
       float jetLight=column*(.43+.63*drop.y)*(1.-wet*.86);
       float foam=(.15+.74*sheet.y)*(.15+.85*drop.z);
       float foot=smoothstep(8.64,9.26,depth+.14*mist.y);
       vec3 granite=vec3(.009,.012,.016)*(.76+.52*tile-.38*grit);
       vec3 curtain=granite+vec3(.018,.026,.029)*glow;
       float froth=wet*(.024+.165*flood+.97*glitter+.446*foam);
       curtain+=vec3(.558,.677,.732)*glow*(.65*jetLight+froth*(.12+1.6*flood*flood)+.63*foot);
       curtain+=vec3(.112,.131,.131)*updraft*(.14+flood+.37*mist.r);
       curtain+=vec3(.206,.213,.221)*(.28+.89*column)*(1.-smoothstep(.02,.31,depth));
       // Crossing fields break the sky reflection into scale-filtered flecks.
       vec4 sweep=textureField(q*vec2(.51,.73)+vec2(.07,-.1)*t);
       vec4 wave=textureField(q*vec2(2.,5.3)+vec2(.44,.63)*t+sweep.xy*.4);
       vec4 chop=texture2D(noiseMap,(q*vec2(6.3,12.2)-vec2(.73,.81)*t+wave.xy*.45)/128.,-.85);
       float ripple=mix(wave.x,chop.y,.62);
       float twinkle=smoothstep(.543,.85,ripple);
       float inlet=1.-smoothstep(.08,.38,d-.21*(chop.x-.33));
       float current=1.-smoothstep(.25,2.2,d-.62*(wave.w-.36));
       vec3 bed=mix(vec3(.004,.008,.009),vec3(.031,.044,.049),.24*sweep.y+.76*ripple);
       float eddy=.88*sweep.z+.12*chop.w;
       float splashes=smoothstep(.54,.83,eddy)*current;
       float unbroken=smoothstep(1.,9.,d+.37*chop.w);
       // Broken bands of reflected sky, with tiny highlights surviving
       // the far edge where the fine ripples have faded into a mip.
       vec2 breeze=q*vec2(3.4,7.13)+sweep.yz*1.81+wave.zw*1.632;
       vec4 riffle=texture2D(noiseMap,(breeze-vec2(.17,1.37)*t)/128.,-1.36);
       float chopLight=smoothstep(.602,.921,.66*riffle.g+.34*wave.r);
       bed+=vec3(.022,.041,.054)*smoothstep(.13,.94,.39*eddy+.61*riffle.y)*unbroken;
       bed+=vec3(.144,.158,.149)*twinkle*(.34+sweep.r)+vec3(.192,.247,.259)*chopLight;
       bed+=vec3(.574,.638,.621)*(inlet*(.43+.39*chop.w)+current*current*(.18*wave.z+.064));
       bed+=vec3(.399,.462,.48)*splashes*(.62*chop.w+.19);
       // A shallow granite apron runs around the smaller 20 ft drop.
       float sill=1.-smoothstep(1.32,1.35,edge-inner);
       float comb=joint(mix(q.y,q.x,step(abs(q.x),abs(q.y)))/.774);
       float line=joint((edge-inner)/.68);
       float shine=.023+.094*ripple+.083*twinkle;
       bed+=vec3(1.,.97,.88)*sill*shine*(1.-.4*min(1.,comb+line));
       bed+=vec3(.22,.218,.19)*(1.-smoothstep(.022,.135,edge-inner));
       float drain=clamp(hole.x,0.,6.096);
       vec2 Q=q+r*drain;
       float axis=mix(Q.x,Q.y,hole.y);
       vec4 innerStream=textureField(vec2(axis*17.,sqrt(drain+.062)*2.17-t*3.45));
       vec3 abyss=vec3(.002,.0023,.0027)+
           (vec3(.019,.019,.02)+vec3(.051,.058,.062)*innerStream.x*innerStream.x)*
           (1.-smoothstep(0.,5.63,drain))*(.7+.3*innerStream.z);
       // Only a high flight or a very steep view can see this landing.
       if(hole.x>6.096){
          float corner=1.-smoothstep(4.26,6.28,extent(Q));
          float gleam=1.-smoothstep(1.05,2.92,length(Q-vec2(-1.63,1.1)));
          abyss+=vec3(.009,.026,.021)*(.65+.48*corner)+
              vec3(.165,.172,.137)*gleam*(.32+.83*chop.w);
          abyss+=vec3(.098,.127,.124)*(1.-smoothstep(6.18,6.28,extent(Q)))*smoothstep(5.86,6.25,extent(Q));
       }
       #ifdef CITY_LIGHT_CLOCK
         // A soft line at the weir and light scattered by the aerated
         // sheet at the foot. Keep the smaller central well nearly black.
         float night=nxCycle.x;
         vec3 white=vec3(1.,.944,.808);
         float back=.229*(1.-smoothstep(.0,1.337,depth))+.657*smoothstep(6.6,9.18,depth);
         vec3 flow=white*(.043+.102*streak+back*(.275+.522*foam+.193*glitter));
         flow+=vec3(.391,.425,.478)*jetLight;
         curtain=mix(curtain,flow,night);
         bed*=mix(vec3(1.),vec3(.442,.485,.529),nxCycle.y);
         bed+=white*night*(.174+.344*chop.z)*current*current;
         abyss*=1.-nxCycle.y*.75;
       #endif
       vec3 result=wall.x<fall?curtain:(edge<inner?abyss:bed);
       if(extent(p)>=outer)result=table(p,eye,t);
       gl_FragColor=vec4(result,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
    }`
 })
 water.userData.noShadow=true
 k.night?.clock(water)
 return shared.memorialFalls=water
}
// Mitered, recessed bronze wings with a rolled front edge. No invented
// inscriptions. The reflective face is continuous, with individual seams,
// a fine brushed patina and light from the surrounding skyline.
// Illustrative tributes, with no personal attribution. Tuck each stem
// inside the high lip so the sloped sheet remains free of false lettering.
// [pool, side, root in metres, lateral lean, offset from front]
const flowers=[
  [0,0,28.036,.096,.526],[0,0,4.56,.132,.555],
  [0,1,-13.11,-.044,.56],[0,2,-17.72,.074,.54],[0,3,11.1,-.016,.655],
  [1,0,19.22,-.059,.553],[1,1,-5.6,.075,.51],[1,2,14.75,-.112,.624]
]
function bronzeFinish(k,b){
 const T=k.T,shared=k.shared||k
 if(shared.memorialBronze)return shared.memorialBronze
 const bloom=flowers.map(([p,i,x,lean,d])=>{
    const t=i*pi/2,u=x+lean,v=half-d
    const a=pools[p][0]+u*Math.cos(t)+v*Math.sin(t)-mx
    const h=pools[p][1]+v*Math.cos(t)-u*Math.sin(t)-mz
    return new T.Vector2(b.x+a*Math.cos(b.ry)+h*Math.sin(b.ry),b.z+h*Math.cos(b.ry)-a*Math.sin(b.ry))
 })
 const m=new T.ShaderMaterial({
    name:'Memorial · patinated bronze',fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),patina:{value:rippleMap(k)},bloom:{value:bloom}},
    vertexShader:`
     varying vec3 P,N;
     varying vec2 v;
     #include <common>
     #include <fog_pars_vertex>
     #include <logdepthbuf_pars_vertex>
     void main(){
       P=(modelMatrix*vec4(position,1.)).xyz;
       N=mat3(modelMatrix)*normal;
       v=uv;
       vec4 mvPosition=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*mvPosition;
       #include <logdepthbuf_vertex>
       #include <fog_vertex>
     }`,
    fragmentShader:`
     uniform sampler2D patina;
     uniform vec2 bloom[8];
     varying vec3 P,N;
     varying vec2 v;
     #include <fog_pars_fragment>
     #include <logdepthbuf_pars_fragment>
     void main(){
       #include <logdepthbuf_fragment>
       vec3 E=normalize(cameraPosition-P),n=normalize(N);
       vec3 r=reflect(-E,n);
       vec2 line=vec2(n.z,-n.x)/max(.01,length(n.xz));
       vec2 uv=vec2(dot(P.xz,line),P.y/.225);
       vec4 grain=texture2D(patina,uv*vec2(.644,4.5));
       vec4 brush=texture2D(patina,uv*vec2(.091,2.3));
       vec4 weather=texture2D(patina,(uv+vec2(8.,27.))*.041);
       float side=clamp(dot(E,n),0.,1.);
       float grazing=pow(1.-side,3.);
       float rim=1.-smoothstep(.02,.121,min(v.y,.84-v.y));
       vec4 brass=texture2D(patina,uv*vec2(.147,1.02));
       vec4 cloud=texture2D(patina,(uv+3.)*.017);
       float worn=smoothstep(.58,.93,.55*cloud.x+.45*weather.z);
       float marks=.213*(grain.x-.5)+.21*(brush.y-.5)+.196*(weather.z-.5);
       vec3 oxide=mix(vec3(.037,.025,.021),vec3(.105,.069,.043),.34*rim+.44*worn);
       oxide*=1.+marks+.14*rim+.31*(brass.z-.5);
       oxide+=vec3(.004,.013,.010)*smoothstep(.64,.84,.59*cloud.w+.41*weather.y);
       vec3 sky=mix(vec3(.508,.583,.647),vec3(.318,.48,.71),clamp(r.y,0.,1.));
       vec3 image=mix(vec3(.065,.063,.055),sky,smoothstep(-.05,.51,r.y));
       #ifdef CITY_LOCAL_GLASS
          vec3 axis=normalize(vec3(n.x,0.,n.z));
          if(dot(r,axis)<0.)axis=-axis;
          vec2 tangent=vec2(axis.z,-axis.x);
          vec2 slope=vec2(dot(tangent,r.xz),r.y)/max(.07,dot(r,axis));
          slope+=.045*(weather.xy-.5)+.021*(brush.xz-.5)+.013*(grain.xy-.5);
          if(distance(P,cameraPosition)<22.)image=mirrorVista(P,axis,slope,image,sky,.81);
       #endif
       float edge=1.-smoothstep(.002,.008+fwidth(v.x)*.15,1.511-abs(v.x-1.511));
       float specular=pow(max(0.,dot(r,vec3(-.264,.793,.553))),129.);
       vec3 c=oxide+image*vec3(.091,.076,.065)*(.711+grazing*1.31+rim*.36+marks+.137*worn)+
            vec3(.333,.247,.126)*specular;
       c+=vec3(.051,.041,.019)*edge*(1.-smoothstep(.02,.06,fwidth(v.x)));
       float eyeRange=distance(cameraPosition,P);
       float nearField=1.-smoothstep(2.,5.,eyeRange);
       if(nearField>0.){
          // A very fine mist sometimes reaches the high inner edge.
          // Each bead has its own refracted rim and reflected sky.
          vec2 grid=uv*vec2(86.,79.);
          vec4 seed=texture2D(patina,(floor(grid)+.5)/128.,-5.);
          vec2 delta=fract(grid)-.5-.50*(seed.rg-.5);
          float radius=.058+.164*seed.z*seed.z;
          float ray=length(delta)/radius;
          float bead=(1.-smoothstep(.38,1.03,ray))*smoothstep(.887,1.,seed.w+.175*(v.y-.56)+.21*(cloud.y-.54));
          float sparkle=exp(-43.*dot(delta+vec2(.044,-.054),delta+vec2(.044,-.054)));
          c+=(vec3(.211,.246,.268)*sparkle*ray-.38*c)*bead*nearField;
          // Flowers reflect in the bronze and cast a soft short shadow.
          vec2 probe=P.xz+r.xz*(.237-.225*v.y)/max(.111,r.y)
                    +vec2(.023,.051)*(grain.xy-.5)+.049*(brass.xy-.5);
          float contact=20.,ghost=20.;
          for(int j=0;j<8;j++){
             vec2 a=P.xz-bloom[j]-vec2(.019,-.045);
             vec2 d=probe-bloom[j];
             contact=min(contact,dot(a,a));ghost=min(ghost,dot(d,d));
          }
          c*=1.-.39*nearField*(1.-smoothstep(.0003,.010,contact));
          c+=vec3(.041,.032,.017)*nearField*(1.-smoothstep(.0003,.014,ghost))*(.26+grain.x*.75);
       }
       #ifdef CITY_LIGHT_CLOCK
         // Dark bronze with the weir reflected softly in its inner roll.
         c*=mix(vec3(1.),vec3(.331,.401,.487),nxCycle.y);
         c+=nxCycle.x*vec3(.057,.043,.027)*(.17+rim*.92+marks+.574*edge);
       #endif
       gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 })
 window.CityLocalGlass?.(k,m,true)
 k.night?.clock(m)
 return shared.memorialBronze=m
}
function rose(k,x,dx,offset){
 const T=k.T,shared=k.shared||k
 let rose=shared.memorialRose
 if(!rose){
   const p=[],c=[],indices=[]
   function tab(a,b,d,e,lo,hi){
     const i=p.length/3,u=new T.Color(lo),v=new T.Color(hi)
     p.push(...a,...b,...d,...e)
     for(const t of [u,u,v,v])c.push(t.r,t.g,t.b)
     indices.push(i,i+1,i+2,i,i+2,i+3)
   }
   // The outer petals reflex at the rim. The creamy throat remains
   // darker and more tightly rolled even when seen against the water.
   for(let i=0;i<19;i++){
     const angle=i*2.39996,ring=i/18
     function point(u,t){
       const twist=(.59-.23*ring)*t
       const a=angle+u*(1.37-.35*ring)-twist
       const bow=1.28*t-.7*t*t
       const r=.002+.012*ring+(.013+.023*ring)*bow+t*t*t*(.021*ring-.007)+u*(.0034+.002*ring)
       const lift=t*(.071-.022*ring-.013*u*u+.004*Math.cos(a*5.+angle))
       return [Math.sin(a)*r,lift-.008*ring,Math.cos(a)*r]
     }
     const shades=[0x72824b,i>13?0xbfc49e:0xd7c59b,i<6?0xf4e3ba:0xfff4d7,0xfffbec,0xfffffb]
     for(let j=-3;j<3;j++)for(let h=0;h<4;h++){
       const u=j/3,v=h/4
       tab(point(u,v),point(u+1/3,v),point(u+1/3,v+.25),point(u,v+.25),shades[h],shades[h+1])
     }
   }
   for(let i=0;i<5;i++){
      const a=1.2566*i
      const at=(u,r,h)=>[Math.sin(a+u)*r,h,Math.cos(a+u)*r]
      for(let s of [-1,1])tab(at(0,.003,-.022),at(s*.43,.008,-.013),at(s*.21,.029,.003),at(0,.046,.023),0x3d5423,0x798545)
   }
   // Compound leaves are shallow folded blades with a midrib and
   // alternating serrations. Place them in the frame of the stem.
   for(let i=0;i<3;i++){
      const angle=i*2.21+.44
      function leaf(s,t){
         const a=t*(.077+i*.01),b=s*Math.sin(t*3.1)*(.021+.003*Math.sin(t*15.))
         return [a*Math.cos(angle)-b*Math.sin(angle),
           -.055+.011*i+.041*t+.011*Math.sin(t*3.1)+Math.abs(b)*.37,
           a*Math.sin(angle)+b*Math.cos(angle)+.105-i*.021]
      }
      for(const s of [-1,1])for(let j=0;j<6;j++){
         const a=j/6,b=a+1/6
         tab(leaf(0,a),leaf(s,a),leaf(s,b),leaf(0,b),s<0?0x213f23:0x46682b,s<0?0x465e2e:0x627c36)
      }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(indices);g.computeVertexNormals()
   rose=shared.memorialRose={g,m:new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82,emissive:0x100e08})}
 }
 const z=half-offset,a=x+dx,y=1.144+.007*Math.sin(7*x)
 const turn=Math.atan2(dx,.815-offset)
 k.rod(x,1.072,half-.824,x,1.135,half-.819,.0038,0x364b26,5)
 k.rod(x,1.135,half-.819,a,y,z,.0043,0x496337,6)
 // +z along the leaf runs back down to the high lip, away from the viewer.
 const matrix=new T.Matrix4().makeRotationY(pi+turn).multiply(new T.Matrix4().makeRotationX(-.195))
 matrix.setPosition(a,y,z)
 k.add(rose.g,rose.m,matrix)
 for(let i=0;i<3;i++){
   const end=new T.Vector3(0,-.055+.011*i,.105-i*.021).applyMatrix4(matrix)
   const t=.48+i*.096
   k.rod(mix(x,a,t),mix(1.135,y,t),mix(half-.819,z,t),end.x,end.y,end.z,.0029,0x465d34,5)
 }
}

function poolsAndRails(k,b,lod){
 const T=k.T,water=waterfall(k,b),far=lod===2,near=!lod
 const granite=lod?0x343738:k.mat(0x343638,.37,.12)
 const bronze=near?bronzeFinish(k,b):0x544d49
 const width=.815,angle=13*pi/180,high=.049+3.5*ft,low=high-Math.tan(angle)*width
 const pitch=(half*2-width)/19
 for(let p=0;p<2;p++){
    const [x,z]=pools[p]
    const rim=()=>k.group(x,0,z,0,()=>{
       k.plane(0,tableY,0,tableEdge*2,tableEdge*2,water,0,-pi/2)
       for(let i=0;i<4;i++)k.group(0,0,0,i*pi/2,()=>{
          // Inset granite plinth and knee recess. Each corner returns to
          // its neighbour without overlapping the adjacent side.
          const w=.412,outer=half-.254
          k.box(w/2,.353,outer-w/2,2*outer-w,.61,w,granite)
          k.box(.356,.731,half-.417,half*2-.832,.166,.712,0x262423)
          const face=mesh(k,bronze),ends=mesh(k,near?0x463c36:0x433d38)
          const edge=mesh(k,0x73685c),n=near?19:1
          for(let j=0;j<n;j++){
            const a=(j-n*.5)*(2*half-width)/n+.006
            const d=(j+1-n*.5)*(2*half-width)/n-.006
            const A=[a-(j===0?width*.5-.005:0),low,half]
            const B=[d+(j===n-1?width*.5-.005:0),low,half]
            const C=[d-(j===n-1?width*.5+.004:0),high,half-width]
            const D=[a+(j===0?width*.5+.004:0),high,half-width]
            face.quad(A,B,C,D,pitch-.012,.838)
            function below([x,y,z]){return [x,y-.084,z]}
            const E=below(A),F=below(B),G=below(C),H=below(D)
            if(near){
              const L=lerp(A,E,.082),R=lerp(B,F,.082)
              L[2]+=.002;R[2]+=.002
              edge.quad(L,R,B,A)
              ends.quad(E,F,R,L)
              ends.quad(H,E,A,D)
              ends.quad(F,G,C,B)
              ends.quad(E,H,G,F)
            }else ends.quad(E,F,B,A)
            ends.quad(G,H,D,C)
          }
          face.draw();ends.draw();edge.draw()
          if(far)return
          k.box(.28,.682,half-.54,half*2-.83,.024,.56,0x544c46)
          k.box(.28,.116,outer+.016,outer*2-.55,.14,.082,0x222424)
          if(!near)return
          k.box(.28,.628,outer+.009,outer*2-.54,.021,.021,0x6e6c62)
          k.box(.28,.805,half-.192,half*2-.388,.034,.30,0x272521)
          for(let j=1;j<19;j++){
             const a=(j-9.5)*pitch
             k.box(a,.374,outer+.002,.011,.482,.009,0x242424)
             k.box(a,.757,half-.197,.054,.115,.214,0x5a544e)
          }
          for(const [pool,side,a,dx,d] of flowers)if(pool===p&&side===i)rose(k,a,dx,d)
       })
    })
    if(k.phases)k.phases(rim)
    else rim()
 }
}

// A brushed, folded stainless rainscreen. Fold crests and sheet seams are
// analytic so their proportions survive the transition to the skyline.
function pavilionSteel(k){
 const T=k.T,cache=k.shared||k
 if(cache.pavilionSteel)return cache.pavilionSteel
 const m=new T.ShaderMaterial({
   name:'Museum pavilion · folded stainless steel',side:T.DoubleSide,fog:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),brushed:{value:rippleMap(k)}},
   vertexShader:`
    varying vec3 P,N;varying vec2 st;
    #include <common>
    #include <fog_pars_vertex>
    #include <logdepthbuf_pars_vertex>
    void main(){
      P=(modelMatrix*vec4(position,1.)).xyz;
      N=mat3(modelMatrix)*normal;st=uv;
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      #include <fog_vertex>
    }`,
   fragmentShader:`
    varying vec3 P,N;varying vec2 st;
    uniform sampler2D brushed;
    #include <fog_pars_fragment>
    #include <logdepthbuf_pars_fragment>
    void main(){
      #include <logdepthbuf_fragment>
      vec3 e=normalize(cameraPosition-P),n=normalize(N);
      if(dot(e,n)<0.)n=-n;
      vec2 axis=normalize(n.xz),tangent=vec2(axis.y,-axis.x);
      vec2 cell=vec2(dot(P.xz,tangent)/3.048,st.y);
      vec2 u=fract(cell);
      vec4 group=texture2D(brushed,(floor(cell)+.5)/128.);
      vec4 grain=texture2D(brushed,cell*vec2(22.,50.)/128.);
      vec2 pp=max(fwidth(cell),vec2(.0002));
      float close=1.-smoothstep(.19,.73,pp.y);
      float rib=smoothstep(.66-.18*pp.y,.72+.18*pp.y,u.y);
      float pitch=(.077-.153*rib+.031*(group.g-.5)+.008*(grain.z-.5))*close;
      vec3 normal=normalize(n+vec3(tangent.x*.014*(group.z-.5),pitch,tangent.y*.014*(group.z-.5)));
      vec3 r=reflect(-e,normal);
      vec3 sky=mix(vec3(.722,.806,.91),vec3(.191,.403,.731),clamp(r.y,0.,1.));
      float horizon=smoothstep(-.23,.68,r.y);
      vec3 diffuse=mix(vec3(.137,.146,.143),sky,horizon);
      vec3 env=diffuse;
      #ifdef CITY_LOCAL_GLASS
       vec2 slope=vec2(dot(r.xz,tangent),r.y)/max(.086,dot(r.xz,axis));
       if(distance(P,cameraPosition)<161.)env=mirrorVista(P,vec3(axis.x,0.,axis.y),slope,diffuse,sky,.77);
      #endif
      float facing=clamp(dot(e,normal),0.,1.);
      float glint=pow(max(0.,dot(r,vec3(-.264,.793,.553))),37.);
      float fresnel=pow(1.-facing,2.);
      vec2 seams=abs(u-.5);
      float split=(1.-smoothstep(.003,.008+pp.x*.72,.5-seams.x))*min(1.,.015/pp.x);
      float gap=(1.-smoothstep(.011,.026+pp.y*.62,.5-seams.y))*min(1.,.061/pp.y);
      float folded=(1.-smoothstep(0.,.029+pp.y*.43,abs(u.y-.69)))*min(1.,.055/pp.y);
      float satin=(.91+.16*group.x+.16*(grain.x-.5))*close+(1.-close);
      float light=.74+.16*max(0.,dot(normal,vec3(-.264,.793,.553)));
      vec3 color=(mix(diffuse,env,.52)+vec3(.089,.087,.08)+glint*vec3(.71,.648,.521))*
          light*satin*(1.+fresnel*.08+(.11-.23*rib)*close);
      float field=dot(P.xz,tangent)+r.x*26.;
      float street=texture2D(brushed,vec2(field*.111,st.y*.028)*.0078125).x;
      color*=(.46+.37*street+.057*horizon)*(1.-.65*gap-.31*split);
      color+=vec3(.147,.151,.142)*folded;
      #ifdef CITY_LIGHT_CLOCK
        color*=mix(vec3(1.),vec3(.126,.168,.251),nxCycle.y);
        color+=nxCycle.x*vec3(.044,.041,.033)*satin*(.43+street+.116*folded);
      #endif
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
 })
 window.CityLocalGlass?.(k,m)
 k.night?.clock(m)
 return cache.pavilionSteel=m
}
function museumRoof(k,lod,top,height){
 const T=k.T,far=lod===2,near=!lod,cache=k.shared||k
 const roof=cache.memorialRoof??=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.5,metalness:.18,color:0x727d83})
 const m=mesh(k,roof)
 const at=(x,z,dy=0)=>[x,height(x,z)+dy,z]
 const center=at(118,92)
 for(let i=0;i<6;i++)m.quad(top[i],top[(i+1)%6],center,center)
 m.draw()
 if(far)return
 const curb=mesh(k,cache.memorialCurb??=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.69,color:0xbbb9ac}))
 const A=at(87.3,98.5,.031),B=at(104.2,86.9,.031),C=at(127.4,86.7,.031),D=at(119.4,96.2,.031)
 const E=at(103.3,97.7,.031)
 curb.quad(A,B,C,D);curb.quad(A,D,E,E)
 curb.draw()
 // Room for rooftop building services follows the rotated roof grid.
 k.group(117.2,0,99.1,.347,()=>{
    k.box(0,19.11,0,5.99,4.04,10.16,0x6c7377)
    k.box(0,21.19,0,6.18,.165,10.43,0xdddcd3)
    k.box(0,21.296,0,5.65,.096,9.92,0xaaa79a)
    if(near){
       for(let x of [-2.902,2.902])k.box(x,21.421,0,.132,.31,10.25,white)
       for(let z of [-4.99,4.99])k.box(0,21.42,z,5.69,.31,.128,white)
       for(let i=0;i<8;i++)k.box(0,21.357,i*1.19-4.15,5.41,.051,.048,0x696e74)
    }
 })
 const duct=0x777d81
 for(let j=0;j<4;j++){
    const x=91.3+j*3.24,z=96.47-j*1.91
    const y=height(x,z)
    k.box(x,y+.29,z,1.79,.943,1.62,duct,.38)
    k.box(x,y+.8,z,1.861,.13,1.7,0xc7c9c7,.38)
    k.rod(x,y+.87,z,x,y+.92,z,.605,0x515659,12)
    if(near)for(let i=-3;i<4;i++)k.box(x+i*.126,y+.941,z,.031,.052,1.03,0x939b99)
 }
 if(!near)return
 const seams=k.mat(0x878e90,.57,.224)
 for(let i=0;i<35;i++){
    const t=(i+.5)/35
    const a=lerp(top[0],top[4],t)
    const d=lerp(top[0],top[1],.46)
    const e=lerp(d,top[3],t)
    if(t<.26)e[2]=Math.max(e[2],98-27*t)
    k.rod(...at(a[0],a[2]-.29,.014),...at(e[0],e[2],.014),.041,seams,4)
 }
 for(let j=0;j<7;j++){
    const a=lerp(top[0],top[1],.082*j)
    const b=lerp(top[4],top[3],.116*j)
    k.rod(...at(a[0],a[2],.018),...at(b[0],b[2],.018),.032,0x444c52,4)
 }
 for(let p of [A,B,C,D,E])p[1]+=.022
 for(let [a,b] of [[A,B],[B,C],[C,D],[D,E],[E,A]])k.rod(...a,...b,.086,0xa5a59d,5)
}
// Ground-floor pavilion. The shallow vestibule can be seen behind the
// closed doors. The glazing of the north and west walls encloses separate
// fin cavities rather than an identical false lobby in every bay.
function museumVestibule(k){
 const B=k.box,R=k.rod,steel=k.mat(0x858b8c,.31,.59)
 const glow=k.shared.memLintel??=new k.T.MeshBasicMaterial({color:0xfff1d1})
 const trim=0x3f4141
 B(118.71,.146,104.05,22.16,.092,5.945,0x8b8680)
 B(118,3.97,104.02,20.74,.147,6.44,0x8f785c)
 B(118,1.83,100.45,21.83,3.63,.21,0x574436)
 B(118.1,2.604,100.63,17.82,.527,.142,0x262a2b)
 B(118.1,2.217,100.66,17.81,.039,.163,glow)
 for(let i=0;i<18;i++){
   const x=109.61+.991*i
   B(x,.192,104.884,.025,.012,4.31,0x696966)
   B(x,3.802,104.237,.199,.113,5.546,0x584d41)
   B(x,3.75,104.446,.053,.052,3.78,glow)
   B(x,1.198,101.76,.887,.872,.591,i%4===0?0x534a42:0x9f7b5d)
   B(x,1.65,101.661,.883,.112,.554,steel)
   if(i%2===0)B(x,1.031,101.661,.642,1.82,.286,0x514236)
 }
 for(let i=0;i<9;i++){
   const x=110.1+i*1.98
   B(x,3.75,108.083,1.941,.136,.132,steel)
   B(x,3.478,108.1,1.941,.045,.115,0x454441)
   B(x,3.504,107.5,1.94,.038,.021,glow)
   B(x,3.279,106.832,1.94,.529,.175,trim)
   B(x,.145,107.19,1.89,.02,.072,steel)
   B(x,2.858,107.16,1.96,.036,.089,steel)
   B(x,1.146,107.182,.168,.159,.029,trim)
   B(x,1.146,107.202,.073,.079,.012,0x61777f)
   B(x+.94,1.751,107.22,.088,.248,.053,trim)
   B(x+.94,1.834,107.25,.065,.021,.015,0xa49a62)
   if(i%2===0){
      B(x+.977,1.592,104.296,.412,2.943,.423,steel)
      B(x+.977,1.021,104.341,.527,.14,.486,trim)
      B(x+.977,2.387,104.347,.529,.533,.534,0x393d42)
   }
 }
 for(let x of [109.078,127.104]){
    B(x,1.64,106.522,.137,3.151,1.301,steel)
    B(x,3.26,106.921,.184,.433,.695,trim)
    B(x,3.56,107.924,.154,.042,.131,trim)
 }
 // The far wall and the two low rails below the tridents give the
 // gallery a ground plane and a visible human scale through the glass.
 flat(k,[[127.62,104.637],[127.62,90.81],[141.69,90.81],[144.74,104.521]],.104,0x918a7d)
 B(133.97,4.202,87.298,10.271,8.21,1.222,0x4e4b47)
 B(134,2.312,88.961,10.32,.823,.103,0x27292b)
 B(134,1.81,88.968,10.32,.027,.095,glow)
 for(let i=0;i<15;i++){
    B(129.194+i*.686,1.016,89,.279,1.284,.178,0x7f6750)
    if(i%2===0)B(129.194+i*.686,2.289,89.051,.043,.421,.037,0x8a8274)
 }
 for(let x of [133.63,138.38]){
    const z=100.51
    B(x,.153,z,1.643,.181,1.669,0x393533)
    B(x,.278,z,1.151,.151,1.247,0x713f2a)
    for(let s of [-1,1]){
       B(x+s*.372,4.59,z+.457,.071,8.607,.049,0x4a2f24)
       B(x+s*.438,4.58,z+.515,.072,8.636,.052,0x894e35)
       for(let h=1.21;h<8.611;h+=.803)B(x+s*.438,h,z+.54,.053,.064,.034,0xb0704e)
       for(let zz of [-1,1])R(x+s*.524,.308,z+zz*.545,x+s*.524,.403,z+zz*.545,.052,trim,6)
    }
    B(x,.584,z+1.498,.711,.374,.043,trim,0,-.41)
    B(x,.588,z+1.519,.571,.272,.018,0x9f9890,0,-.41)
    R(x,.123,z+1.439,x,.517,z+1.498,.037,trim,6)
 }
 for(const [x,z,X,Z] of [[129.661,103.699,141.75,103.699],[141.75,103.699,140.936,98.665]]){
    const steps=Math.ceil(Math.hypot(X-x,Z-z)/1.883)
    for(let j=0;j<=steps;j++){
       const u=mix(x,X,j/steps),v=mix(z,Z,j/steps)
       R(u,.061,v,u,.862,v,.025,steel,6)
    }
    for(const h of [.836,.333])R(x,h,z,X,h,Z,h===.836?.026:.008,steel,6)
 }
}

function pavilion(k,lod){
 const T=k.T,near=!lod,far=lod===2,cache=k.shared||k
 const wall=cache.pavilionGlass??=glass(k)
 const light=k.mat(0xbec1c1,.41,.18)
 const base=[[84.5,106.2],[86.8,91.4],[105.7,86.1],[137.1,69.5],[145,104.8],[109.1,106.8]]
 const shell=base.map(([x,z])=>[x,.04,z])
 const band=base.map(([x,z],i)=>[x,4.23+(i%2)*.26,z])
 const height=(x,z)=>14.32+(x-86.3)*.162+(106-z)*.017
 const top=[[86.2,105.3],[86.9,91.2],[104.5,86.7],[137.1,69.5],[146.4,104.6],[109,106.6]].map(([x,z])=>[x,height(x,z),z])
 function facades(){
   const outer=mesh(k,pavilionSteel(k))
   const shine=mesh(k,wall)
   if(!cache.museumAtrium){
      const clear=glass(k,true)
      clear.transparent=true;clear.depthWrite=false;clear.forceSinglePass=true;clear.userData.noShadow=true
      clear.fragmentShader=clear.fragmentShader.replace('vec4(base,1.)','vec4(base*1.22,.251+.49*fresnel)')
      cache.museumAtrium=clear
   }
   const glazed=mesh(k,cache.museumAtrium)
   function portal(A,B,C,D,cols){
      glazed.quad(A,B,C,D)
      if(far)return
      function tuck([x,y,z]){return [x+(117-x)*.029,y,z+(92-z)*.029]}
      function at(u,v){return lerp(lerp(A,B,u),lerp(D,C,u),v)}
      for(let i=0;i<=cols;i++){
        const u=i/cols
        k.rod(...at(u,0),...at(u,1),i===0||i===cols?.085:.045,silver,5)
        if(i===cols||!near)continue
        const v=(i+1)/cols
        for(let j=0;j<4;j++){
           k.rod(...tuck(at(u,j/4)),...tuck(at(v,(j+1)/4)),.031,light,5)
           k.rod(...tuck(at(v,j/4)),...tuck(at(u,(j+1)/4)),.017,light,5)
        }
      }
      for(let i=1;i<8;i++)k.rod(...at(0,i/8),...at(1,i/8),i%2?.022:.052,i%2?silver:light,5)
   }
   for(let i=0;i<6;i++){
      const j=(i+1)%6,A=band[i],B=band[j],C=top[j],D=top[i]
      const glassBay=i===3||i===4
      // The door bank projects forward from the splayed south wall.
      // Leave the shell open behind it to see into the vestibule.
      const keep=i===4?(145-127.1)/(145-109.1):1
      if(near)glazed.quad(shell[i],lerp(shell[i],shell[j],keep),lerp(A,B,keep),A)
      else shine.quad(shell[i],shell[j],B,A)
      if(!far)k.rod(...D,...C,.102,white,5)
      if(i===3){
         const E=lerp(A,B,.641),F=lerp(D,C,.31)
         outer.quad(A,E,F,D,1,32)
         portal(E,B,C,F,6)
      }else if(i===4){
         const E=lerp(A,B,.61),F=lerp(D,C,.397)
         portal(A,E,F,D,6)
         outer.quad(E,B,C,F,1,32)
      }else{
         outer.quad(A,B,C,D,1,i===2?31:i===5?23:19)
      }
      if(far)continue
      const span=Math.hypot(A[0]-B[0],A[2]-B[2])
      k.rod(...A,...B,.109,railMetal,6)
      if(!near)continue
      const n=Math.ceil(span/1.62)
      for(let m=0;m<n;m++){
         const p=lerp(A,B,m/n)
         if(i===4&&m/n>=keep)continue
         k.rod(p[0],.08,p[2],...p,.043,silver,4)
         const q=lerp(A,B,Math.min(keep,(m+1)/n)),mid=lerp(p,q,.5)
         const a=Math.atan2(p[2]-q[2],q[0]-p[0]),step=Math.hypot(q[0]-p[0],q[2]-p[2])
         // Viewed from outside the polygon, edge order runs right
         // to left. Local +z here points into the building.
         k.group(mid[0],0,mid[2],a,()=>{
            k.box(0,.136,0,step+.006,.154,.19,0x393e3f)
            if(m%3===1){
               k.box(-step*.5,.97,0,.101,.158,.138,0x313438)
               k.box(-step*.5,3.931,0,.103,.154,.138,0x525656)
            }
            if(glassBay)return
            const tint=[0x292d2e,0x353a3a,0x3e3f40,0x272b2b][(m+3*i)%4]
            k.box(0,2.257,1.313,step+.107,4.471,.109,tint)
            k.box(0,4.41,.684,step+.062,.268,1.42,0x55534c)
            k.box(0,.109,.692,step+.065,.095,1.39,0x4e4a41)
            k.box(-step*.5,2.28,.164,.082,4.407,.327,0x343838)
            if((m+i*7)%5===1){
               k.rod(0,.05,.819,0,4.531,.819,.226,0x767573,8)
               k.box(0,.19,.822,.573,.039,.576,0x424040)
            }else{
               k.box(.191,2.21,1.246,.029,4.34,.061,0x1d2123)
               k.box(-.314,2.21,1.246,.025,4.34,.061,0x1e2325)
               if((m+i)%7<4)k.box(.03,4.241,.866,step-.21,.079,.139,0xd1c5ac)
            }
         })
      }
   }
   outer.draw();shine.draw();glazed.draw()
 }
 function tridents(){
   if(far)return
   // A shallow public-facing atrium behind the glass. Both salvaged steel
   // facade tridents are visible from the south and east approaches.
   k.box(120.4,8.94,94.23,17.2,17.55,6.4,0x635953)
   k.box(133.9,10.05,88.1,10.4,20,1.4,0x424246)
   k.box(126.2,2.24,97.1,9.2,4.4,4.1,0x4b4744)
   k.box(116.77,2.4,100.2,22.6,4.8,.27,0x705948)
   k.box(134.9,18.95,95,15.7,.26,14.54,0xc7b297,.097)
   for(let x of [133.63,138.38]){
      const z=100.51
      k.box(x,4.58,z,.846,9.13,.894,0x693b2a)
      k.box(x,8.83,z,1.146,1.31,.92,0x73402e)
      if(near)for(let a of [-1,1]){
        k.box(x+.44*a,4.63,z,.088,9.21,1.001,0x84442b)
        k.box(x,5.36,z+a*.464,.93,.282,.079,0x995134)
      }
      for(let d of [-1,0,1]){
         const a=x+d*1.368
         k.rod(x+d*.32,8.94,z,a,12.78,z,.34,0x874833,4)
         k.box(a,16.22,z,.481,7.18,.752,0x8c5436)
         if(near){
           k.box(a,16.23,z+.38,.56,7.2,.056,0x9a5b40)
           k.rod(x+d*.32,9.02,z+.362,a,12.78,z+.362,.223,0x9d553a,5)
         }
      }
   }
   if(!near)return
   k.box(123.66,8.01,98.94,13.6,.61,4.92,0x806344)
   for(let i=0;i<54;i++){
      const x=117.02+.242*i
      k.box(x,8.83,101.43,.112,1.63,.077,i%3?0x765438:0x956c46)
   }
   k.box(123.5,7.68,101.4,13.43,.07,.12,0xe2d0af)
   for(let x of [115.51,122.03,129.16,140.51]){
      k.rod(x,.08,98.06,x,17.49,98.06,.197,0xbfb8ab,10)
   }
   for(let y of [5.2,12.2,17.91]){
      k.rod(130.16,y,92,142.05,y,92,.111,silver,6)
      k.rod(138.7,y,89.27,143.5,y,101.64,.12,light,6)
   }
 }
 function entry(){
   if(far)return
   k.night?.canopy(118,3.437,107.749,18.28,2.29,0xffe4bc,.968)
   k.box(118,3.61,107,20,.235,2.27,light)
   k.box(118,3.224,106.56,18.35,.714,1.22,0x282b2b)
   for(let j=0;j<9;j++){
      const x=110.1+j*1.98
      if(near)k.plane(x,1.463,107.114,1.91,2.816,cache.museumAtrium)
      else k.box(x,1.463,107.052,1.91,2.816,.124,wall)
      k.box(x-.972,1.497,107.121,.091,2.887,.11,light)
      if(!near)continue
      k.box(x,1.054,107.124,1.813,.045,.083,silver)
      k.box(x,1.464,107.13,.041,2.817,.086,0x63666a)
      k.box(x,.169,107.133,1.844,.201,.081,0x5c6366)
      k.box(x,2.791,107.134,1.852,.116,.082,0x676e70)
      for(const d of [-1,1]){
         k.rod(x+.117*d,.741,107.231,x+.117*d,1.384,107.231,.022,light,6)
         for(let h of [.751,1.371])k.rod(x+.117*d,h,107.147,x+.117*d,h,107.231,.018,silver,5)
         for(let a=0;a<4;a++)k.box(x+d*(.282+a*.153),1.499,107.129,.031,.042,.009,0xd3d4c8)
      }
      k.rod(x,3.467,107.701,x,3.495,107.701,.068,0xddd4bd,8)
   }
   k.box(126.959,1.497,107.121,.091,2.887,.11,light)
   if(near){
      k.box(118.05,.067,107.436,17.92,.024,.534,0x555853)
      museumVestibule(k)
      const entryLetters=()=>lettering(k,118,3.219,107.193,10.19,.644,'9/11 MEMORIAL MUSEUM',true)
      if(k.phases)k.phases(entryLetters)
      else entryLetters()
   }
 }
 function roof(){museumRoof(k,lod,top,height)}
 if(k.phases)k.phases(facades,roof,tridents,entry)
 else {facades();roof();tridents();entry()}
}
const railMetal=0x5d6060
function service(k,lod){
 // Low service structures along West Street, with exposed transfer frames,
 // screened air intakes and square roof hatches between the rails.
 const cache=k.shared||k,fascia=cache.pavilionGlass??=glass(k)
 for(let [x,z,w,d,h] of [[8.7,113.2,14,35,10.45],[22.7,152.6,8.8,25.4,7.65]]){
    k.group(x,0,z,.31,()=>{
      k.box(0,h*.5,0,w,h,d,fascia)
      k.box(0,h+.06,0,w+.36,.18,d+.25,0x656e75)
      if(lod===2)return
      for(let side of [-1,1]){
        for(let i=0;i<d;i+=1.58)k.box(side*w*.5,h/2,i-d*.5,.13,h,.075,railMetal)
        k.box((w*.5+.068)*side,h+.195,0,.145,.365,d+.27,silver)
        k.box(0,h+.195,(d*.5+.08)*side,w+.18,.365,.144,silver)
        if(lod)continue
        for(let y=1;y<h;y+=.78)k.box(side*w*.5,y,0,.128,.088,d,0x777d81)
        for(let i=0;i<d-3.28;i+=3.28){
           const a=-d*.5+.315+i
           k.rod(w*.479*side,h+.192,a,-w*.479*side,h+.192,a+3.28,.062,silver,4)
        }
      }
      if(lod)return
      for(let z=-d*.47;z<d*.5;z+=.965)k.box(0,h+.156,z,w-.23,.053,.065,0x464e53)
      for(const x of [-.34,.06,.37])k.box(w*x,h+.185,0,.116,.074,d-.03,railMetal)
      const z=-d*.25
      if(w>10){
         k.box(-2,h+.196,z,5.92,.117,6.62,0x333b40)
         for(let i=0;i<4;i++){
            k.box(-3.89+i*1.32,h+.422,z,1.21,.389,3.1,0x858a8d)
            k.box(-3.89+i*1.32,h+.647,z,1.17,.071,3.04,0xb5b1a4)
         }
      }
      for(const direction of [1,-1]){
        const Z=direction*d*.5
        k.box(0,h*.664,Z,w-.131,h*.558,.109,0x333a40)
        for(let y=h*.39;y<h*.94;y+=.214)k.box(0,y,Z,w-.113,.087,.164,0x707477)
        for(let x=-w*.467;x<w*.5;x+=1.96)k.box(x,h*.49,Z,.084,h*.962,.231,0x86898b)
      }
    })
 }
}

function canopy(k,lod){
 if(k.shared?.memorialCanopy)return k.shared.memorialCanopy
 const T=k.T,r=k.rng(555)
 const map=k.tex(384,384,(c,w,h)=>{
    // Each spray is built from overlapping flecks, grouped into small leaves.
    const sprigs=[]
    for(let i=0;i<136;i++){
      const a=r()*tau,d=Math.pow(r(),.62)*143
      const x=192+Math.sin(a)*d,y=192+Math.cos(a)*d
      for(let j=0;j<3;j++){
        const b=r()*tau,t=r()*23
        sprigs.push([x+Math.cos(b)*t,y+Math.sin(b)*t])
      }
    }
    sprigs.sort((a,b)=>b[1]-a[1])
    const colors=['#223820','#304420','#3a5226','#445d2a','#536f33','#628036','#72943d','#85a744','#9cad59','#b0c467']
    for(let [x,y] of sprigs){
       const b=r()*3.5+Math.max(0,4-y/93)
       for(let n=0;n<14;n++){
          const a=r()*tau,rad=Math.sqrt(r())*17,dx=rad*Math.cos(a),dy=rad*Math.sin(a)
          c.fillStyle=colors[Math.max(0,Math.min(9,Math.floor(b-dy*.13+r()*2)))]
          c.fillRect(x+dx,y+dy,2+5*r(),2+4.4*r())
       }
    }
 })
 const m=new T.MeshBasicMaterial({map,alphaTest:.39,side:T.DoubleSide,color:0xb9b59d})
 const noon=m.color.clone()
 m.onBeforeRender=()=>{
    if(k.daylight?.skyLight)m.color.copy(noon).multiply(k.daylight.skyLight)
 }
 if(k.shared)k.shared.memorialCanopy=m
 return m
}
// Shared surfaces for the civic plaza. Grain is baked in staged scanlines,
// so flying over the towers does not synchronously paint a whole texture.
function memorialSurfaces(k,lod){
 const {T}=k,cache=(k.shared||k).memorialStone??={}
 if(lod===2)return {paving:0x939391,basalt:0x80807d,lawn:0x52652c}
 function warm(key,size,span,draw,grain,rough=.8){
   if(cache[key])return cache[key]
   let seed=1282+key.length*17
   function finish(p){
     for(let i=0;i<p.length;i+=4){
       seed=Math.imul(seed,1664525)+1013904223|0
       const grit=((seed>>>24)+((seed>>>8)&255)-255)*grain/255
       p[i]+=grit;p[i+1]+=grit;p[i+2]+=grit
     }
   }
   const m=k.paintedSurface?k.paintedSurface(cache,key,size,size,draw,finish,rough):
       (cache[key]=new T.MeshStandardMaterial({roughness:rough,map:k.tex(size,size,draw)}))
   m.map.name='Memorial · '+key
   m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.setScalar(1/span)
   return m
 }
 const paving=warm('granite paving',768,7.4,(c,w,h)=>{
   const r=k.rng(8127)
   c.fillStyle='#5b5c59';c.fillRect(0,0,w,h)
   const tones=['#959791','#999a97','#919492','#a2a2a0','#939591','#989995','#91928e','#9a9b9a']
   for(let j=0;j<16;j++){
     const y=j*48,pitch=j%8===0?32:128
     // Darker bands of short setts interrupt the wider honed courses.
     for(let x=(j%2?-.5:0)*pitch;x<w;x+=pitch){
       c.fillStyle=j%8===0?['#818384','#80817f','#7d7e7f'][Math.floor(3*r())]:tones[Math.floor(8*r())]
       c.fillRect(x+1.1,y+.9,pitch-1.3,47)
       c.fillStyle='#ffffff39';c.fillRect(x+.7,y+.84,pitch-1.2,1.08)
       c.fillStyle='#32373836';c.fillRect(x+1.3,y+46.7,pitch-1.8,.72)
       c.fillRect(x+1.1,y+1.1,.66,46)
     }
   }
   for(let i=0;i<480;i++){
     const x=r()*w,y=r()*h,R=6+26*r(),g=c.createRadialGradient(x,y,1,x,y,R)
     g.addColorStop(0,i%2?'#2b373711':'#ebe2b810');g.addColorStop(1,'#7b827d00')
     c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2)
   }
 },32,.77)
 plazaStone(k,paving)
 if(lod)return {paving,basalt:0x858381,lawn:0x536534}
 const basalt=warm('split granite',256,.628,(c,w,h)=>{
   const r=k.rng(72)
   c.fillStyle='#828482';c.fillRect(0,0,w,h)
   for(let j=0;j<1400;j++){
      c.fillStyle=j%2?'#29272838':'#f0e9db49'
      c.fillRect(r()*w,r()*h,1+4*r(),.86+3*r())
   }
 },57,.71)
 const lawn=warm('sward',384,3.7,(c,w,h)=>{
   const r=k.rng(102)
   c.fillStyle='#445625';c.fillRect(0,0,w,h)
   for(let j=0;j<6;j++){
     c.fillStyle=j%2?'#253d181c':'#6f94551a'
     c.fillRect(0,h*j/6,w,h/6)
   }
   for(let j=0;j<3200;j++){
     c.fillStyle=j%2?'#adc16e54':'#13251342'
     c.fillRect(r()*w,r()*h,.9+1.2*r(),2+r()*4)
   }
 },33)
 if(!cache.earth){
   const map=k.tex(256,256,(c,w,h)=>{
     const r=k.rng(912)
     c.fillStyle='#6f6252';c.fillRect(0,0,w,h)
     for(let i=0;i<5100;i++){
       c.fillStyle=['#4e4638','#958574','#352c249f','#a499736e'][i%4]
       c.fillRect(w*r(),h*r(),1+5*r(),1+2*r())
     }
     for(let i=0;i<26;i++){
       c.fillStyle=i%2?'#9f733e':'#a6a449a1'
       c.beginPath();c.ellipse(r()*w,r()*h,2.4,5.3,r()*pi,0,tau);c.fill()
     }
     const g=c.createRadialGradient(128,128,5,128,128,130)
     g.addColorStop(0,'#161613e0');g.addColorStop(.76,'#1b1d130f');g.addColorStop(1,'#13130e67')
     c.fillStyle=g;c.fillRect(0,0,w,h)
     c.strokeStyle='#47474a';c.lineWidth=15;c.strokeRect(0,0,w,h)
     c.strokeStyle='#a5a39b';c.lineWidth=2;c.strokeRect(5,5,w-10,h-10)
   })
   cache.earth=new T.MeshStandardMaterial({map,roughness:.94})
 }
 if(!cache.shade)cache.shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:k.tex(64,64,(c,w,h)=>{
   const g=c.createRadialGradient(32,32,1,32,32,31)
   g.addColorStop(0,'#0f151a6b');g.addColorStop(.52,'#181e2519');g.addColorStop(1,'#13181900')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })})
 return {paving,basalt,lawn,earth:cache.earth,shade:cache.shade}
}
// Meet the measured West Street radius and stop behind the return
// at Liberty. These points leave the full sloping tactile toe clear.
const libertyKerb=[[29.167,205.049],[27.289,203.893],[26.52,203.061],
 [24.762,199.351],[22.96,195.022],[24.854,194.728],[23.357,191.052],
 [21.242,190.851],[7.991,157.733],[.547,138.903]]
const memorialOutline=[[-41,8],[128,18.4],[142.3,66],[162.7,141],[179.4,211.8],...libertyKerb]
function libertySkirt(k,m){
 const face=mesh(k,m)
 for(let j=1;j<libertyKerb.length;j++){
   const [x,z]=libertyKerb[j-1],[X,Z]=libertyKerb[j]
   face.quad([x,.049,z],[X,.049,Z],[X,-.004,Z],[x,-.004,z],Math.hypot(X-x,Z-z),.053)
 }
 face.draw()
}
const seats=[[-8,41],[-6,60],[12.6,84.5],[54,85.5],[46,103],[64,103],[86,20],[115,28],[115,48],[119,58],[70,160],[102,193],[145,194],[31,139],[69,123],[129,115],[107,115],[96,115],[57,125],[51,176],[44,125]]
const lamps=[[12,22],[12,76],[82,25],[82,74],[28,107],[57,111],[69,177],[91,116.3],[132,116.3],[148.7,126],[158,175],[97,190],[123,194],[70,187]]
const stations=[[25,94],[59,97],[77,101],[48,114],[121,119],[154.4,113.4]]
const glade=[[-1,59,4.6,1.06],[-1,69,4.2,1.27],[-1,80.7,4.53,1.18],[1,62.5,4.19,1.25],[1,73.3,4.18,1.02],[1,84.5,4.45,1.14]]
let layout
const infoSlabs=[
   [81.9,81.54,-1.68],[126.5,68.5,-2.24],[88.75,84.84,-1.82],
   [76.8,114.2,1.22],[104.09,116.9,.66],[143.8,114.7,-1.63],
   [38.61,87.62,1.6],[68.82,148,-1.27],[154.3,118.2,-1.04],
   [66.6,191.23,.2],[109.43,197,.2],[89.37,21.32,1.52],[17.3,15.9,0]
]
const admissionPosts=[109.53,111.13,113.51,115.16,119.19,121.79,124.62]
function museumInk(k){
 const T=k.T
 if(k.shared.memSign)return k.shared.memSign
 const map=k.tex(768,768,c=>{
   const coal='#242729',paper='#ebe9e3',blue='#1b86b8'
   function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function words(s,x,y,h,w,color=paper,bold=false){
      c.fillStyle=color;c.font=(bold?'bold ':'')+h+'px Arial'
      c.fillText(s,x,y,w)
   }
   box(0,0,768,768,coal)
   words('9/11',18,67,48,100,paper,true)
   words('MEMORIAL',115,45,20,151,paper,true)
   words('& MUSEUM',115,68,20,151,paper,true)
   box(19,88,244,2,paper)
   words('Memorial Plaza',19,129,31,243,paper,true)
   // The little plan is drawn from the very same grid as the ground
   // model. The pools, pavilion and green all share one orientation.
   box(19,149,243,241,'#b1b3b1')
   box(21,155,118,36,'#8d959a')
   box(139,151,3,238,paper)
   box(19,260,243,3,paper)
   const u=x=>61+x*1.077,v=z=>159+z*1.077
   for(const [x,z] of memorialPlan().grove){
      if(x<-34||x>178)continue
      box(u(x)-1.39,v(z)-1.39,2.78,2.78,'#839476')
   }
   c.fillStyle='#5c676d';c.beginPath()
   for(const [x,z] of [[84,106],[87,91],[106,86],[137,70],[145,105],[109,107]])
      c.lineTo(u(x),v(z))
   c.closePath();c.fill()
   words('MUSEUM',u(99),v(100),9,43)
   box(u(34),v(121),34,61,'#6e8056')
   for(const [i,[x,z]] of pools.entries()){
      const X=u(x),Z=v(z)
      box(X-32,Z-32,64,64,paper);box(X-30,Z-30,60,60,'#47606a')
      box(X-8,Z-8,16,16,'#273035')
      words(i?'South Pool':'North Pool',X-25,Z+23,9,52)
   }
   words('N',239,177,14,20,coal,true);box(243,185,2,14,coal)
   words('North Pool',19,429,23,203,paper,true);words('N',241,429,17,25)
   words('Memorial Museum',19,465,23,221,paper,true)
   words('South Pool',19,501,23,204,paper,true);words('S',241,501,17,25)
   box(19,522,244,2,'#8b908c')
   words('Visitor Information',19,553,19,239)
   for(const [i,t] of ['Please respect the Memorial','as a place of remembrance.','National September 11','Memorial & Museum'].entries())
      words(t,19,584+i*19,14,244,'#c1c6c7')
   box(19,676,244,2,'#8b908c')
   words('911memorial.org',19,714,18,236)
   box(281,0,269,768,blue)
   words('9/11',303,84,51,198,paper,true)
   words('MEMORIAL',303,117,22,205,paper,true)
   words('& MUSEUM',303,145,22,205,paper,true)
   box(304,200,224,3,paper)
   words('Museum',303,277,49,224,paper,true)
   words('Entrance',303,333,49,224,paper,true)
   box(304,367,224,3,paper)
   words('Ticket holders',303,433,29,224,paper,true)
   words('Timed entry',303,472,26,224)
   box(412,585,9,93,paper)
   c.strokeStyle=paper;c.lineWidth=9;c.beginPath()
   c.moveTo(366,627);c.lineTo(417,576);c.lineTo(467,627);c.stroke()
   words('Museum',573,63,32,157,paper,true)
   words('Entrance',573,102,32,157,paper,true)
   box(573,121,156,3,blue)
   words('Tickets',573,168,26,157)
   words('9/11',573,231,19,157)
   box(557,278,207,162,'#354958')
   words('9/11',579,337,42,143,paper,true)
   words('MEMORIAL',579,376,22,159,paper,true)
   words('& MUSEUM',579,404,22,159,paper,true)
 },true)
 map.anisotropy=4
 return k.shared.memSign=new T.MeshStandardMaterial({map,roughness:.42,metalness:.07,emissive:0xc1cdd3,emissiveMap:map,emissiveIntensity:.169})
}
function museumPlaza(k,m){
 const T=k.T,B=k.box,G=k.group,R=k.rod,P=k.plane
 const ink=museumInk(k),plane=new T.PlaneGeometry(),M=new T.Matrix4()
 const coal=0x282c2d,frame=k.mat(0x414343,.43,.39),silver=k.mat(0x8b9393,.351,.56)
 const arrivals=k.parent?.userData
 const visitors=arrivals&&(arrivals.bistro??=[])
 function person(x,z,a,seat=0,foot=.049,role='view'){
    const f=k.frame().elements
    visitors?.push([f[12]+f[0]*x+f[8]*z,f[14]+f[2]*x+f[10]*z,a+Math.atan2(f[8],f[10]),f[13]+foot,seat,false,.072,false,role])
 }
 function print(x,y,z,w,h,page){
    const [a,b,c,d]=[[2,2,278,766],[283,2,548,766],[559,8,757,262],[559,280,760,438]][page]
    plane.attributes.uv.array.set([a/768,1-b/768,c/768,1-b/768,a/768,1-d/768,c/768,1-d/768])
    k.add(plane,ink,M.makeScale(w,h,1).setPosition(x,y,z))
 }
 for(const [i,[x,z,a]] of infoSlabs.entries())G(x,.05,z,a,()=>{
    P(0,.034,0,1.93,.932,m.shade,0,-pi*.5)
    B(0,1.08,0,.782,2.156,.136,coal)
    B(0,.096,0,.821,.163,.167,frame)
    B(0,2.158,0,.794,.017,.142,frame)
    for(const s of [-1,1]){
       B(.388*s,1.157,0,.018,1.96,.151,frame)
       G(0,0,0,s<0?pi:0,()=>{
          print(0,1.164,.072,.749,1.943,0)
          B(0,.201,.079,.741,.014,.024,0x535555)
          B(0,2.146,.084,.751,.019,.041,0x414644)
       })
    }
    if(i===1||i===3||i===5||i===7||i===10)person(.09,1.358,pi+.043,0,0)
    if(i===2||i===6)person(-.178,-1.573,-.089,0,0)
 })
 // Timed entries flank an open middle aisle. The brass caps, stanchion
 // feet and black belts share one surveyed strip for each line.
 for(const [i,x] of admissionPosts.entries()){
    const count=i===6?3:4
    for(let j=0;j<count;j++){
       const z=107.953+j*1.777
       R(x,.054,z,x,.087,z,.181,coal,10)
       R(x,.087,z,x,.137,z,.079,frame,8)
       R(x,.114,z,x,.991,z,.035,coal,7)
       R(x,.914,z,x,1.056,z,.056,frame,8)
       R(x,1.056,z,x,1.064,z,.049,0x9a9285,7)
       P(x,.067,z,.746,.571,m.shade,0,-pi*.5)
       if(j<count-1){
          B(x,.974,z+.889,.011,.061,1.714,0x222527)
          B(x,.973,z+.09,.054,.093,.131,coal)
       }
       if(j===count-1&&i%2===0){
          B(x,1.319,z,.383,.47,.037,frame)
          print(x,1.321,z+.023,.354,.438,2)
       }
    }
 }
 for(const x of [115.16,119.19])G(x,.049,114.335,(117-x)*.046,()=>{
    P(0,.027,0,1.516,.831,m.shade,0,-pi*.5)
    B(0,.054,0,.814,.081,.467,coal)
    B(0,1.044,0,.747,1.957,.087,frame)
    print(0,1.044,.047,.724,1.912,1)
    B(0,.637,-.096,.076,1.118,.132,frame)
    B(0,1.573,-.047,.612,.48,.045,coal)
    G(0,0,0,pi,()=>print(0,1.573,.073,.597,.456,3))
 })
 // Visitors at the perimeter are managed by CitySeating. These anchors
 // belong to the entrance and to real stone benches within the grove.
 for(const [x,z,a] of [[110.49,108.46,3.29],[110.28,109.631,3.05],[110.61,110.59,3.14],
    [112.144,108.706,3.21],[112.8,108.964,3.425],[112.61,110.49,3.011],
    [114.322,109.313,2.991],[114.17,111.25,3.017],
    [120.58,108.81,3.276],[120.91,110.334,3.03],[120.22,110.575,3.64],
    [123.584,108.39,3.23],[123.67,109.34,3.166],[122.87,109.53,3.012],
    [131.071,106.673,2.611],[132.062,107.234,2.569],[138.798,106.26,3.296],
    [95.446,86.33,-1.902],[96.041,86.558,-1.989],[122.134,74.642,-1.872],
    [112.733,80.117,2.851],[133.391,68.43,-2.924]])person(x,z,a)
 for(const [x,z,a] of [[110.64,104.905,-.39],[120.06,105.43,.212],[123,103.71,.18]])person(x,z,a,0,.192,'desk')
 for(const [i,offset,s] of [[1,.529,1],[2,-1.18,-1],[3,.815,-1],[3,-.123,-1],
    [4,-.194,-1],[6,.613,1],[7,.19,1],[9,-1.28,-1],[11,.36,1],[13,-.293,-1],
    [15,1.04,-1],[16,-.483,1],[16,.316,1],[17,1.173,-1],[19,-.486,1]]){
    const [x,z]=seats[i]
    person(x+offset,z+.246*s,(s<0?pi:0)+.085*offset,.414,.049,null)
 }
}
function memorialPlan(){
 if(layout)return layout
 const grove=[],bins=new Map(),pitch=5.55
 function solid(x,z,w,h,round=false){
    const obstacle=[x,z,w,h,round]
    for(let i=Math.floor((x-w)/8);i<=Math.floor((x+w)/8);i++)
     for(let j=Math.floor((z-h)/8);j<=Math.floor((z+h)/8);j++){
       const id=i*256+j
       if(!bins.has(id))bins.set(id,[])
       bins.get(id).push(obstacle)
     }
 }
 function blocked(x,z){
    const list=bins.get(Math.floor(x/8)*256+Math.floor(z/8))
    if(list)for(let j=0;j<list.length;j++){
       const [u,v,w,h,round]=list[j],a=x-u,b=z-v
       if(round?a*a+b*b<w*w:Math.abs(a)<w&&Math.abs(b)<h)return true
    }
    return false
 }
 for(const [x,z] of seats)solid(x,z,2.15,.47)
 for(const [x,z] of infoSlabs)solid(x,z,.411,.411,true)
 for(const [i,x] of admissionPosts.entries())solid(x,i===6?109.73:110.619,.091,i===6?1.913:2.783)
 for(const x of [115.16,119.19])solid(x,114.335,.386,.233)
 for(const [x,z] of lamps)solid(x,z,.228,.228,true)
 for(const [x,z] of stations)solid(x,z,.436,.436,true)
 for(const [s,x,d] of glade)solid(x,194+s*(2.59+d*.46),1.06,d*.44)
 for(let x=46.75-pitch*15;x<182;x+=pitch)for(let z=19.5-pitch;z<208;z+=pitch){
    if(x<.332*z-42||x>125.5+.253*z||z>196+x*.049)continue
    if(z<19&&x>55||seats.some(([a,b])=>Math.abs(x-a)<3.16&&Math.abs(z-b)<1.53))continue
    if(lamps.some(([a,b])=>Math.hypot(x-a,z-b)<1.8)||stations.some(([a,b])=>Math.hypot(x-a,z-b)<1.82))continue
    if(pools.some(([X,Z])=>Math.abs(x-X)<34.22&&Math.abs(z-Z)<34.22))continue
    if((z>84-.43*(x-89)&&z<111&&x>79&&x<149)||(z>83&&z<114&&x>75))continue
    if(z>88&&z<169&&Math.abs(x-(9.5+(z-114)*.323))<11.6)continue
    if(z>119&&z<183&&x>34&&x<67&&!((x<42&&z>135&&z<146)||(x>51&&z>137&&z<149)||(x>57&&z>155&&z<168)))continue
    if(z>90&&z<94&&x>19||z>113&&z<116&&x>104||x>97&&x<104&&z<74)continue
    if(Math.hypot(x-73,z-148)<5.4)continue
    if(x>53&&x<92&&z>184)continue
    // Shift just the last two tree pits inside the new kerb line.
    grove.push([Math.abs(x-24.55)<.01&&z>190?25.36:x,z])
 }
 // Broad left and right aisles reach the pavilion's glazed front.
 for(let x of [83.5,89,94.5,100,105.5,110.8,126.2,131.7,137.2,142.7,148.2])grove.push([x,118.2])
 for(let x of [86,91.5,97,102.5,108,131.7,137.2,142.7])grove.push([x,112.2])
 for(let x of [57.8,63.3,68.8,74.3,79.8])grove.push([x,16.55])
 // Rows close over the Glade but leave the angled stone faces and aisle
 // open. Keep both rows outside the pools' perimeter walks.
 for(let x of [55.7,63.2,66.9,72.5,76.1,84.4,89.7])grove.push([x,186.95])
 for(let x of [55.7,59.5,65.7,70.2,77.3,81.2,89.7])grove.push([x,201.03])
 grove.push([73,148,true])
 for(const [x,z,pear] of grove)solid(x,z,pear?.398:.251,pear?.398:.251,true)
 return layout={grove,blocked}
}
function groveDetails(k,lod,material){
 const {T}=k,near=!lod,far=lod===2,random=k.rng(20110911)
 const planted=near&&k.world?.motion?.t?.planted
 const leaves=planted?null:canopy(k,lod),groups=new Map()
 const {grove}=memorialPlan()
 for(let [x,z,pear] of grove){
    const r=(pear?4.6:3.81)+random()*.78,h=(pear?8.89:9.83)+random()*2.65,seed=random()*tau
    const id=Math.floor((x+42)/62)*10+Math.floor((z-7)/67)
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push([x,.054,z,h,r,pear?.51:.276+random()*.082,pear?2:16,seed])
 }
 const jobs=[]
 for(const rows of groups.values())jobs.push(function memorialGrove(){
    if(planted)planted(rows,{name:'Memorial'})
    for(const [x,y,z,h,r,d,species,seed] of rows){
       if(!planted){
         if(far&&Math.cos(x*9.1+z)>-.15)continue
         if(!far)k.rod(x,.05,z,x,h*.44,z,d*.5,0x514435,4)
         k.plane(x,h*.657,z,r*2.01,h*.855,leaves,seed,.14)
         k.plane(x,h*.693,z,r*2.24,r*2.06,leaves,seed,-pi/2)
         if(!far)k.plane(x,h*.67,z,r*2.04,h*.836,leaves,seed+1.6,.22)
       }
       if(!near)continue
       if(!(x>34&&x<67&&z>119&&z<183||x>53&&x<90&&z>184))k.plane(x,.067,z,1.89,1.89,material.earth,0,-pi/2)
       k.plane(x,.103,z,r*1.68,r*1.74,material.shade,0,-pi/2)
    }
 })
 if(k.phases)k.phases(...jobs)
 else jobs.forEach(run=>run())
}
function memorialGlade(k,m){
 const r=k.rng(20190530)
 k.box(71.4,.056,194,37,.019,5.04,m.basalt)
 for(let i=0;i<9;i++){
    const x=54.65+i*4.17
    k.box(x,.067,194,.252,.018,4.99,0xa0a19c)
    k.box(x+.12,.075,194,.017,.012,5.01,0x4c4842)
 }
 for(let s of [-1,1]){
    k.box(71.57,.06,194+s*5.3,35.3,.026,5.58,m.lawn)
    k.box(71.57,.072,194+s*2.55,35.3,.037,.12,m.basalt)
 }
 // The six split boulders rise out of the lawn, leaning toward the path.
 // Vary each fracture course around the same underlying wedge.
 function monolith([sign,x,d,height]){k.group(x,0,194+sign*2.53,sign>0?0:pi,()=>{
   const facet=mesh(k,m.basalt),n=41
   const nodes=Array.from({length:n},(_,i)=>{
      const a=tau*i/n,s=Math.sin(a),c=Math.cos(a)
      const q=Math.pow(Math.pow(s,8)+Math.pow(c,8),-.125)
      return [s*q*(1.031+.125*r()),.5+c*q*(.483+.021*r())]
   })
   let prev=null
   const surface=t=>.074+height*(1-t*.982)
   for(let layer of [0,.23,.275,.5,.536,.716,.738,1]){
      const cut=layer===.275||layer===.536||layer===.738
      let row=nodes.map(([u,v])=>{
         const t=Math.max(-.011,v+.012*(r()-.45))
         return [u*(.911+.134*r()-(cut?.068:0))+.083*layer,
             .036+(surface(t)-.036)*layer+.088*(r()-.4),t*d+(cut?.059:0)+.082*(r()-.5)]
      })
      if(prev)for(let i=0;i<n;i++){
         const j=(i+1)%n,L=Math.hypot(row[j][0]-row[i][0],row[j][2]-row[i][2])
         facet.quad(prev[i],prev[j],row[j],row[i],L,Math.max(.015,row[i][1]-prev[i][1]))
      }
      prev=row
   }
   const top=[.056,surface(.5),d*.5]
   for(let i=0;i<n;i++){
      const j=(i+1)%n
      facet.quad(prev[i],prev[j],top,top,.31,1.2)
   }
   facet.draw()
   // Recessed steel inlays pick up a warm edge against the grey stone.
   for(let offset of [.14,.53]){
      let last=null
      for(let j=0;j<=7;j++){
        const t=offset+.013*j+(r()-.5)*.033
        const pt=[-.836+j*.28,surface(t)+.018,d*t]
        if(last)k.rod(...last,...pt,.012,0x714838,5)
        last=pt
      }
   }
   k.plane(0,.087,1.54,4.9,6.6,m.shade,0,-pi/2)
 })}
 if(k.phases)k.phases(...glade.map(stone=>function splitStone(){monolith(stone)}))
 else glade.forEach(monolith)
}
function siteFurniture(k,lod,m){
 for(let i=0;i<5;i++){
    const x=37.6+i*6.24
    k.box(x,.059,150.72,4.4,.028,57.7,m.lawn)
    if(!lod)for(let s of [-1,1])k.box(x+s*2.269,.068,150.72,.135,.031,57.78,0x747774)
 }
 if(lod===2)return
 for(const [x,z] of seats){
    k.box(x,.284,z,4.16,.311,.96,m.basalt)
    if(!lod){
       k.box(x,.118,z,3.92,.165,.742,0x424549)
       k.box(x,.445,z,4.135,.027,.947,m.basalt)
       k.box(x,.135,z,4.18,.037,.94,0x535653)
       k.plane(x,.094,z,6.82,2.14,m.shade,0,-pi/2)
       for(let s of [-1,1])k.box(x+s*.705,.464,z,.015,.012,.948,0x525253)
    }
 }
 if(lod)return
 for(const [x,z] of lamps){
    const metal=k.mat(0x585955,.44,.38)
    k.night?.light(x,5.202,z,0xffe9ca,.762,'lamp')
    k.rod(x,.05,z,x,5.43,z,.073,metal,8)
    k.rod(x,.07,z,x,.331,z,.142,0x3c4042,8)
    k.rod(x,4.74,z,x,5.48,z,.092,metal,8)
    for(const s of [-1,1]){
       k.box(x+.16*s,5.31,z,.27,.108,.238,0x3c4042,0,0,s*.163)
       k.box(x+.19*s,5.26,z,.184,.025,.163,0xc6c4ae,0,0,s*.163)
    }
 }
 for(const [x,z] of stations){
    k.rod(x,.07,z,x,.907,z,.323,0x656c6b,12)
    k.rod(x,.841,z,x,.947,z,.341,0x9c9b93,12)
    k.rod(x,.938,z,x,.958,z,.255,shadow,12)
    k.rod(x,.086,z,x,.164,z,.33,0x282b30,12)
    for(let j=0;j<20;j++){
      const u=x+.323*Math.sin(j*tau/20),v=z+.323*Math.cos(j*tau/20)
      k.rod(u,.205,v,u,.821,v,.009,0x383c3e,4)
    }
 }
}
function memorial(k,b,lod=0){
 k.group(b.x,0,b.z,b.ry,()=>k.group(-mx,0,-mz,0,()=>{
   const m=memorialSurfaces(k,lod)
   const phases=[
      function plazaPaving(){flat(k,memorialOutline,.049,m.paving);libertySkirt(k,m.basalt)},
      function cascades(){poolsAndRails(k,b,lod)},
      function museum(){pavilion(k,lod)},
      function serviceBuildings(){service(k,lod)},
      function plantings(){groveDetails(k,lod,m)},
      function landscape(){siteFurniture(k,lod,m)},
      function reception(){if(!lod)museumPlaza(k,m)},
      function glade(){if(!lod)memorialGlade(k,m)}
   ]
   if(k.phases)k.phases(...phases)
   else phases.forEach(run=>run())
 }))
}
window.Landmarks.memorial={bins:['1088798','1088802','1088803'],north:29.2,walls:poolWalls,build:memorial,
 phased:true,phaseMid:true,phaseFar:true,
 basin(u,v){return pools.some(([x,z])=>Math.abs(u+mx-x)<half&&Math.abs(v+mz-z)<half)},
 block(u,v,y){
    if(y>3.04||u< -158||u>68||v< -83||v>126)return false
    return memorialPlan().blocked(u+mx,v+mz)
 }}

})()
