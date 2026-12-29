// 375 Park Avenue. See research/seagram.md and research/offices.md.
// Origin is the centre of the west curtain wall, X east, Z south.
;(()=>{
 'use strict'
 const {PI,sin,cos,abs,ceil,round,min,max,hypot,atan2}=Math,A=PI/2,Y=.774
 const black=0x1b1b1b,bronze=0x302e2c,muntz=0x483c34,edge=0x876748,marble=0x595e57,stone=0xc9b4a0
 const rect=(x,X,z,Z)=>[[x,Z],[X,Z],[X,z],[x,z]],sides=[-1,1]
 const core=[[4.35,17.6],[26.44,17.6],[26.44,13.53],[35,13.53],[35,30.62],[60.29,30.62],[60.29,-29.7],[35,-29.7],[35,-13.15],[26.64,-13.15],[26.64,-17.6],[4.35,-17.6]]
 const tower=[[0,21.72],[26.43,21.72],[26.43,13.53],[34.982,13.53],[34.982,-13.15],[26.647,-13.15],[26.647,-21.65],[0,-21.65]]
 // The three elevator corridors connect the full width of the lobby. A
 // recessed vestibule drops seven risers behind the eastern cross-hall.
 const halls=[-8.43,0,8.43],bank=[[-17.49,-10.32],[-6.54,-1.89],[1.89,6.54],[10.32,17.49]]
 const walls=[rect(34.88,60.29,-29.7,30.62),rect(23.4,24.27,5.61,9.69)],columns=[]
 for(let [a,b] of bank)walls.push(rect(10.86,20.74,a,b))
 for(let [x,z] of [[8.42,-4.215],[8.42,4.215]])walls.push(rect(x-.45,x+.45,z-.45,z+.45))
 // The revolving doors are parked open on axis for the walkthrough.
 walls.push(rect(4.24,4.46,-17.62,-3.73),rect(4.24,4.46,3.73,17.62))
 for(let z of [-3.73,-1.26,1.26,3.73])walls.push(rect(3.6,5.1,z-.23,z+.23))
 for(let s of sides){
   const a=s*17.6
   walls.push(rect(4.25,20.94,a-.113,a+.113),rect(26.22,26.53,a-.113,a+.113))
   for(let x of [21.07,23.57,26.07])walls.push(rect(x-.25,x+.25,a-.71,a+.71))
   walls.push(rect(26.41,35,s===1?4.119:-13.16,s===1?13.52:-4.119))
   walls.push(rect(26.37,26.63,s===1?12:-17.62,s===1?17.62:-12))
   walls.push(rect(26.86,30.52,s*3.1-.051,s*3.1+.051))
 }
 for(let i=-3;i<3;i++)columns.push([.574,(i+.5)*8.43])
 for(let s of sides){
   walls.push(rect(-26.953,-5.657,s*20.939-7.16,s*20.939+7.16))
   walls.push(rect(-28.441,-3.721,s*28.95-.41,s*28.95+.41))
   walls.push(rect(-28.46,-27.67,s*21.102-7.81,s*21.102+7.81))
   for(let n=1;n<=3;n++)columns.push([.574+n*8.42,s*21.081])
   for(const x of [-3.268,26.169])walls.push(rect(x-.054,x+.054,s*27.95-1.97,s*27.95+1.97))
   for(let n=-1;n<=1;n++)walls.push(rect(-4.689,-2.991,s*21+n*4.43-.881,s*21+n*4.43+.881))
 }
 for(let [x,z] of columns)walls.push(rect(x-.494,x+.494,z-.494,z+.494))
 // The two cross streets fall eastward by roughly .72 and .88 m over
 // the length of the plaza. Fan the nine risers out toward the measured
 // sidewalk elevations. Level treads left a half-metre drop at the east end.
 function returnTread(x,side,i){
   const t=(x+3.5)/29.925
   return Y-(side<0?.984+.715*t:.593+.854*t)*i/9
 }
 const frontTread=(z,i)=>Y-(.129-z*.00275)*(2-i)
 function walk(x,z){
   const a=abs(z)
   if(x>26.425&&x<34.91&&a<4.122)return Y-.151*max(0,min(7,ceil((x-27.37)/.392)))
   if(x< -28.61||x>26.425||a>30.03)return
   if(x< -27.35)return frontTread(z,Math.floor((x+28.61)/.42))
   if(a<=25.88||x< -3.5)return Y
   return returnTread(x,z,ceil((a-25.88)/.4612))
 }
 function shades(k){
   // Offline solar silhouettes load only the kit and district files.
   return {glass:window.CityParkCurtain?.(k,5)||new k.T.MeshLambertMaterial({color:bronze})}
 }
 function phases(k,...jobs){
   if(k.phases)k.phases(...jobs)
   else for(const task of jobs)task()
 }
 // One granite bond, carried continuously across the glazed line.
 // A wall scan supplies rough aggregate at two scales. The survey UVs
 // already measure both slabs, so no per-floor colour atlas is needed.
 function granite(k,inside){
   const m=new k.T.MeshStandardMaterial({color:inside?0x93877b:0xb9a79b,
      roughness:inside?.353:.727,metalness:inside?.096:.042})
   m.name=inside?'Seagram · polished granite':'Seagram · plaza granite'
   m.customProgramCacheKey=()=>k.eco?'Seagram granite eco':'Seagram granite'
   m.onBeforeCompile=s=>{
     const u=k.shared.wallScans?.uniforms
     s.uniforms.sgHall={value:inside?1:0}
     const grain=!k.eco&&u?.cwMineral
     if(grain)Object.assign(s.uniforms,{sgRock:u.cwMineral,sgLoaded:u.cwMineralReady})
     const vars='varying vec2 sgUV;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       sgUV=uv;
     `)
     s.fragmentShader=vars+'uniform float sgHall;\n'+(grain?
       'uniform sampler2D sgRock; uniform float sgLoaded;\n#define SG_GRAIN\n':'')+s.fragmentShader.replace('#include <normal_fragment_maps>',`
       #include <normal_fragment_maps>
       vec2 sgWorld=sgHall>.5?(sgUV/vec2(4.6,7.31)-.5)*vec2(22.112,-35.101)+vec2(15.396,0.):
                (sgUV/vec2(11.21,10.78)-.5)*vec2(53.813,-51.755)-vec2(.46,0.);
       vec2 stSG=(sgWorld-vec2(4.35,.0))/1.204;
       vec2 blockSG=floor(stSG);
       float pSizeSG=max(.00075,max(fwidth(sgWorld.x),fwidth(sgWorld.y)));
       vec3 codeSG=fract(blockSG.xyx*vec3(.11312,.1486,.11745));
       codeSG+=dot(codeSG,codeSG.yzx+32.77);
       float seedSG=fract((codeSG.x+codeSG.z)*codeSG.y);
       float roughSG=0.;
       float exposureSG=0.;
       vec2 dSG=(.5-abs(fract(stSG)-.5))*1.204;
       float jointSG=min(dSG.x,dSG.y);
       #ifdef SG_GRAIN
         if(sgLoaded>.5){
           vec4 aggregate=texture2D(sgRock,sgWorld*.914);
           vec4 stain=texture2D(sgRock,mat2(.159,.151,-.151,.159)*sgWorld);
           float luma=dot(aggregate.rgb,vec3(.299,.587,.114));
           roughSG=(luma-.5)*1.08+(aggregate.a-.5)*.296;
           exposureSG=(stain.a-.5)*.455+(stain.g-.5)*.288;
           vec2 axis=(aggregate.rb-luma)*(.497-.343*sgHall);
           normal=normalize(normal+mat3(viewMatrix)*vec3(axis.x,0.,axis.y));
           jointSG+=(luma-.5)*.004+(aggregate.a-.5)*.002;
         }
       #endif
       float crackSG=min(1.,.009/pSizeSG)*(1.-smoothstep(.002-pSizeSG*.5,.006+pSizeSG*.5,jointSG));
       float rimSG=(1.-smoothstep(.007,.022+pSizeSG,jointSG))*min(1.,.016/pSizeSG);
       float runoffSG=1.-smoothstep(.012,.108+pSizeSG,jointSG);
       float toneSG=.983+.223*(seedSG-.5)+roughSG+exposureSG-.694*crackSG+.113*rimSG-.079*runoffSG;
       float columnSG=length(max(vec2(0.),vec2(abs(sgWorld.x-.574),abs(fract(sgWorld.y/8.43)-.5)*8.43)-.467));
       float poolSG=length(max(vec2(0.),abs(vec2(sgWorld.x+16.305,abs(sgWorld.y)-20.939))-vec2(10.61,7.136)));
       float treeSG=length(max(vec2(0.),abs(vec2(sgWorld.x+3.79,abs(sgWorld.y)-21.))-vec2(.953,5.358)));
       // Cool, indirect shadow under the projecting floor and at the plinth.
       float canopySG=smoothstep(-5.76,6.99,sgWorld.x)*(1.-smoothstep(18.2,23.6,abs(sgWorld.y)));
       float contactSG=min(columnSG,min(poolSG,treeSG));
       if(sgHall>.5){
          vec2 delta=vec2(abs(sgWorld.x-15.777)-4.914,1.89-abs(fract(sgWorld.y/8.43+.5)-.5)*8.43);
          contactSG=min(length(max(vec2(0.),delta)),
                   abs(sgWorld.x-4.35)+max(.0,3.76-abs(sgWorld.y)));
          contactSG=min(contactSG,length(max(vec2(0.),vec2(abs(sgWorld.x-8.42),abs(abs(sgWorld.y)-4.215))-.46)));
       }
       toneSG*=.49+.29*smoothstep(.0,.373,contactSG)+.22*smoothstep(.0,1.45,contactSG);
       toneSG*=1.-.236*canopySG-.146*sgHall;
       diffuseColor.rgb*=max(.124,toneSG);
       roughnessFactor=clamp(roughnessFactor+.14*roughSG+.041*crackSG,.188,.92);
     `).replace('#include <opaque_fragment>',`
       if(sgHall>.5){
         vec3 eyeSG=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
         vec2 localSG=vec2(dot(eyeSG.xz,vec2(.99757,-.06969)),dot(eyeSG.xz,vec2(.06969,.99757)));
         vec2 rSG=sgWorld-localSG*(6.807/max(.066,eyeSG.y));
         float stripSG=abs(abs(rSG.x-15.806)-5.512);
         float shineSG=1.-smoothstep(.04,.719,stripSG+roughSG*.51);
         float roomSG=(1.-smoothstep(14.5,17.2,abs(rSG.y)))*(1.-smoothstep(7.,8.1,abs(rSG.x-15.306)));
         float glowSG=.38+.62*smoothstep(.0,.374,contactSG);
         float coolSG=(1.-smoothstep(4.3,6.,rSG.x))*(1.-smoothstep(13.,20.,abs(rSG.y)));
         outgoingLight+=glowSG*(vec3(.186,.119,.073)*shineSG*roomSG+
                        vec3(.067,.083,.099)*coolSG+vec3(.038,.021,.009)*roomSG);
       }
       #include <opaque_fragment>`)
   }
   return m
 }
 function plazaShades(k){
   const T=k.T,r=k.rng(375126)
   const pink=granite(k,false)
   const water=new T.MeshStandardMaterial({color:0x819283,metalness:.103,roughness:.266})
   water.name='Seagram · reflecting pools'
   water.customProgramCacheKey=()=>k.eco?'Seagram pool eco':'Seagram pool'
   water.onBeforeCompile=s=>{
     s.uniforms.timeSG=k.time||{value:0}
     const u=k.shared.wallScans?.uniforms
     const grain=!k.eco&&u?.cwMineral
     if(grain)Object.assign(s.uniforms,{sgRock:u.cwMineral,sgLoaded:u.cwMineralReady})
     const varying='varying vec2 vPool;\n'
     s.vertexShader=varying+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvPool=uv;')
     s.fragmentShader=varying+'uniform float timeSG;\n'+(grain?
       'uniform sampler2D sgRock; uniform float sgLoaded;\n#define SG_GRAIN\n':'')+s.fragmentShader.replace('#include <opaque_fragment>',`
       // The two fountain planes carry opposite signed V coordinates.
       // Reconstruct the actual tower plane, mass and opening schedule
       // in metres instead of drawing a second scene for each basin.
       const mat2 sgTurn=mat2(.99757,.06969,-.06969,.99757);
       vec2 qSG=(vec2(vPool.x,abs(vPool.y))-.5)*vec2(20.89,-13.862);
       vec2 pointSG=qSG+vec2(-16.305,sign(vPool.y)*20.939);
       float Tsg=mod(timeSG,125.663706);
       float rSG=max(.002,length(qSG));
       vec2 radialSG=qSG/rSG;
       vec2 rippleSG=vec2(.0);
       float siltSG=.0;
       #ifdef SG_GRAIN
       if(sgLoaded>.5){
         vec4 rock=texture2D(sgRock,qSG*vec2(.342,.497)+Tsg*.00795775);
         vec4 turbulence=texture2D(sgRock,mat2(.88,.687,-.577,1.039)*qSG-Tsg*.02387324);
         vec2 chop=vec2(rock.a,turbulence.a)-.5;
         rippleSG=.419*chop+.298*(rock.rb-rock.g)+.167*(turbulence.rb-turbulence.g);
         siltSG=chop.x+.752*chop.y;
       }
       #endif
       float pressureSG=sin(rSG*12.7-5.8*Tsg+.68*sin(3.*qSG.x+1.25*Tsg)+4.*siltSG);
       float wakeSG=1.-smoothstep(.4,5.4,rSG);
       rippleSG+=pressureSG*radialSG*(.009+.078*wakeSG);
       rippleSG+=vec2(.019*sin(qSG.x*5.71+qSG.y*7.86+Tsg*1.5+5.1*siltSG),
                  .022*sin(qSG.x*9.317-qSG.y*3.599+Tsg*2.15-5.*siltSG));
       vec3 viewSG=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       viewSG.xz=sgTurn*viewSG.xz;
       vec3 normalSG=normalize(vec3(rippleSG.x,1.,rippleSG.y));
       vec3 raySG=reflect(-viewSG,normalSG);
       float cosSG=clamp(dot(viewSG,normalSG),.014,.999);
       float fresnelSG=.079+.827*pow(1.-cosSG,4.);
       vec3 skySG=mix(vec3(.674,.814,.954),vec3(.193,.383,.696),max(.0,raySG.y));
       float oppositeSG=abs(fract(raySG.z*4.114+raySG.x*1.123+raySG.y*.42)-.5);
       vec3 sideSG=mix(vec3(.164,.202,.228),vec3(.431,.498,.583),smoothstep(.04,.42,oppositeSG));
       vec3 reflectedSG=mix(sideSG,skySG,smoothstep(.129,.463,raySG.y));
       vec2 wobbleSG=vec2(.13,.29)*siltSG;
       if(raySG.x>.016){
         float travelSG=-pointSG.x/raySG.x;
         vec2 facadeSG=vec2(pointSG.y,.917)+travelSG*raySG.zy+wobbleSG;
         float towerSG=(1.-smoothstep(19.2,23.8,abs(facadeSG.x)))*(1.-smoothstep(154.,161.,facadeSG.y));
         vec2 cellSG=vec2(facadeSG.x+21.65,facadeSG.y-7.73)/vec2(1.549,4.025);
         float openSG=smoothstep(.01,.13,fract(cellSG.x))*(1.-smoothstep(.6,.735,fract(cellSG.y)));
         float tintSG=fract(dot(floor(cellSG),vec2(.3841,.6953)));
         vec3 bronzeSG=mix(vec3(.031,.026,.024),vec3(.216,.175,.141),openSG*(.495+tintSG*.401));
         if(facadeSG.y<7.73)bronzeSG=vec3(.079,.066,.049)*(.475+.53*smoothstep(.05,.29,abs(fract(facadeSG.x/8.43)-.5)));
         reflectedSG=mix(reflectedSG,bronzeSG,towerSG);
       }
       // Granite base, turbulence glints and a wind-broken reflection of
       // the actual cluster of jets. Keep the water dark near its rim.
       float rangeSG=-dot(qSG,raySG.xz)/max(.018,dot(raySG.xz,raySG.xz));
       float missSG=length(qSG+raySG.xz*rangeSG);
       float depthSG=min(10.445-abs(qSG.x),6.931-abs(qSG.y));
       float rimSG=smoothstep(.0,.312,depthSG+siltSG*.024);
       float plumeSG=(1.-smoothstep(.32,1.61,missSG+2.94*siltSG))*
         (1.-smoothstep(1.15,2.9,abs(raySG.y*rangeSG)))*step(.0,rangeSG);
       float spraySG=1.-smoothstep(.612,1.695,rSG+.116*pressureSG+.62*siltSG);
       float foamSG=clamp(.34*plumeSG+.45*spraySG+.094*wakeSG*(.45+.42*pressureSG),0.,1.);
       float flickerSG=smoothstep(.064,.175,length(rippleSG))*(.34+.66*smoothstep(.395,.92,pressureSG));
       vec3 floorSG=outgoingLight*(.613+.148*siltSG)+vec3(.032,.053,.046);
       outgoingLight=mix(floorSG,reflectedSG,clamp(fresnelSG,.0,.779))*(.467+.533*rimSG);
       outgoingLight+=vec3(.822,.926,.989)*(.451*flickerSG+.709*foamSG);
       #include <opaque_fragment>`)
   }
   // Each jet has a solid aerated core surrounded by a broken-up plume.
   let plume
   function jets(){
     plume=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.859,
       color:0xd9e9ef,side:T.DoubleSide,forceSinglePass:true,map:k.tex(128,384,c=>{
         const random=k.rng(1591123)
         const ribbon=c.createLinearGradient(0,0,0,384)
         ribbon.addColorStop(0,'#f0f9ff09')
         ribbon.addColorStop(.16,'#f9fdff8e')
         ribbon.addColorStop(.63,'#e3f0ffe2')
         ribbon.addColorStop(1,'#ffffffa4')
         c.fillStyle=ribbon
         c.beginPath();c.moveTo(64,15)
         c.bezierCurveTo(39,108,60,161,53,342)
         c.lineTo(26,384);c.lineTo(104,384);c.lineTo(74,337)
         c.bezierCurveTo(71,139,89,95,64,15);c.fill()
         const shades=['#e5f5ff3b','#fbfcff61','#d3eaff9c','#ffffffb3']
         for(let i=0;i<3696;i++){
           const u=random(),y=12+371*u,x=64+(random()+random()-1)*(39-12*u+24*Math.pow(1-u,5)+57*Math.pow(u,8))
           c.fillStyle=shades[i%4]
           c.fillRect(x,y,.293+random()*3.23,.49+(1.83+u*7)*random())
         }
       })})
     plume.onBeforeCompile=s=>{
       s.uniforms.clockSG=k.time||{value:0}
       s.vertexShader='uniform float clockSG;\n'+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         float phase=clockSG*4.+position.x*12.+position.z*18.;
         transformed.y+=uv.y*.125*(sin(phase)+.43*cos(phase*1.67));
         transformed.x+=.073*uv.y*uv.y*sin(phase*.58+uv.y*1.54);
         transformed.z+=.047*uv.y*uv.y*cos(phase*.72+uv.y*2.14);`)
     }
   }
   function finishPlaza(){
     const glow=new T.MeshBasicMaterial({color:0xfff1cc})
     const leaf=new T.MeshStandardMaterial({alphaTest:.36,side:T.DoubleSide,map:k.tex(192,192,c=>{
       for(let b=0;b<52;b++){
         const t=r()*2*PI,d=Math.sqrt(r()),x=96+69*d*cos(t),y=96+69*d*sin(t)
         for(let n=0;n<36;n++){
           const angle=r()*2*PI,radius=r()*23
           c.fillStyle='hsl('+(69+r()*29)+',43%,'+(18+(192-y)*.097+r()*16)+'%)'
           c.beginPath();c.ellipse(x+radius*cos(angle),y+radius*sin(angle),1.84+r()*4,1.23+r()*2.24,r()*PI,0,PI*2);c.fill()
         }
       }
     })})
     // Publish whole materials only. Partial jobs cannot leak to the
     // shared Park Avenue planting or to the mirrored floor.
     Object.assign(k.shared.seagram,{pink,water,glow,leaf,plume})
   }
   phases(k,jets,finishPlaza)
 }
 function hallMaterials(k,b){
   const T=k.T,r=k.rng(161665)
   // Wide vein-cut Roman travertine slabs. The shallow horizontal pores,
   // joints and reflected downlight are baked together in the colour map.
   function finish(kind){
     const stone=kind===0,ceiling=kind===1
     const map=k.tex(512,512,c=>{
       if(ceiling){
         for(let i=0;i<64;i++)for(let j=0;j<64;j++){
           c.fillStyle='hsl(30,5%,'+(27+r()*22)+'%)'
           c.fillRect(i*8,j*8,8,8)
         }
       }else{
         c.fillStyle=stone?'#e6d5b9':'#554236'
         c.fillRect(0,0,512,512)
         for(let j=0;j<512;j++){
           c.fillStyle='rgba(48,26,13,'+r()*(stone?.051:.125)+')'
           if(stone)c.fillRect(0,j,512,1);else c.fillRect(j,0,1,512)
         }
         if(stone){
           for(let i=0;i<432;i++){
             let x=r()*512,y=r()*512,w=r()*99
             c.fillStyle=i%2?'#84735d15':'#fff8ee32'
             c.fillRect(x,y,w,1+r()*3)
             for(let j=0;j<12;j++){
               c.fillStyle='rgba(93,64,48,'+(.06+r()*.24)+')'
               c.fillRect(x+r()*w,y+3*r(),.53+r()*3,.53+r()*.79)
             }
           }
           for(let i=0;i<4;i++){
             c.fillStyle='#72604c62';c.fillRect(i*128,0,1,512);c.fillRect(0,i*128,512,1)
           }
         }
         const g=c.createLinearGradient(0,0,0,512)
         g.addColorStop(0,stone?'#f9e0bc61':'#dbad8059')
         g.addColorStop(.39,'#9872531b')
         g.addColorStop(.95,'#31190f1f')
         g.addColorStop(1,'#2f251e4b')
         c.fillStyle=g;c.fillRect(0,0,512,512)
       }
     })
     map.wrapS=map.wrapT=T.RepeatWrapping
     map.repeat.set(ceiling?.344:stone?.2083:.86,ceiling?.344:stone?.146:.362)
     const mat=new T.MeshStandardMaterial({map,roughness:stone?.56:ceiling?.66:.32,metalness:kind===2?.415:.03,
       emissive:stone?0x513621:ceiling?0x2d221e:0x553825,emissiveMap:map})
     mat.name=['Seagram · vein-cut travertine','Seagram · tesserae','Seagram · aged bronze'][kind]
     mat.customProgramCacheKey=()=>'Seagram hall finishes'
     mat.onBeforeCompile=s=>{
       s.uniforms.sgFinish={value:kind}
       s.uniforms.sgOrigin={value:new T.Vector3(b.x,k.height?.(b.x,b.z)||0,b.z)}
       s.fragmentShader='uniform float sgFinish; uniform vec3 sgOrigin;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 eyeSG=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
         vec3 hSG=(cameraPosition-sgOrigin)-eyeSG*length(vViewPosition);
         hSG.xz=mat2(.99757,.06969,-.06969,.99757)*hSG.xz;
         float heelSG=smoothstep(.786,1.052,hSG.y);
         float lampSG=1.-smoothstep(5.421,7.675,hSG.y);
         float edgeSG=abs(abs(hSG.x-15.806)-5.512);
         float lineSG=(1.-smoothstep(.12,1.52,edgeSG))*(1.-smoothstep(16.4,17.15,abs(hSG.z)));
         float slotSG=1.-smoothstep(1.851,2.22,abs(fract(hSG.z/8.43+.5)-.5)*8.43);
         float washSG=(.15+.85*lineSG)*(1.-.71*lampSG);
         if(sgFinish<.5){
            // Light from the continuous high troffers washes down the
            // veined stone. Increase contrast near recessed lift reveals.
            float bedSG=abs(fract(vMapUv.y*4.+.5)-.5);
            float poresSG=1.-smoothstep(.0,.012,bedSG);
            float glowSG=.646+.354*smoothstep(.0,2.44,hSG.y-.775);
            float curveSG=.717+.283*smoothstep(.0,.743,abs(hSG.x-11.04));
            outgoingLight*=mix(vec3(.573,.557,.526),vec3(.411,.34,.201),slotSG)*glowSG*curveSG;
            outgoingLight+=diffuseColor.rgb*vec3(.638,.321,.116)*
                   (washSG+.121*slotSG+.081*(1.-slotSG)*heelSG);
            outgoingLight*=1.-.213*poresSG;
         }else if(sgFinish<1.5){
            outgoingLight*=.631;
            outgoingLight+=vec3(.121,.083,.046)*lineSG;
         }else{
            vec3 nSG=inverseTransformDirection(normal,viewMatrix);
            vec3 raySG=reflect(-eyeSG,nSG);
            float slopeSG=.78*raySG.x+1.16*raySG.z+.021*raySG.y;
            float fieldSG=1.-smoothstep(.019,.166,abs(fract(slopeSG*2.421)-.5));
            float midSG=smoothstep(-.63,-.16,raySG.y)*(1.-smoothstep(.17,.52,raySG.y));
            outgoingLight+=vec3(.119,.089,.068)*(.256+.744*fieldSG)*midSG;
            outgoingLight+=vec3(.055,.024,.009)*lineSG*(1.-lampSG);
         }
         outgoingLight*=.556+.444*heelSG;
         #include <opaque_fragment>`)
     }
     return mat
   }
   const clear=window.CityParkLobby?.(k,false)||new T.MeshBasicMaterial({transparent:true,opacity:.26})
   const directory=new T.MeshBasicMaterial({map:k.tex(512,512,c=>{
     c.fillStyle='#352f27';c.fillRect(0,0,512,512)
     c.fillStyle='#e9d3b0';c.font='bold 34px Georgia';c.fillText('375  PARK  AVENUE',34,65)
     c.font='bold 15px Georgia';c.fillText('LOBBY  DIRECTORY',35,104)
     for(let i=0;i<17;i++){
       const y=132+i*21
       c.fillStyle='#937c61';c.fillRect(32,y,448,1)
       c.fillStyle='#e4ceb1';c.fillText(String((i+1)*2).padStart(2,'0'),37,y+16)
       for(let j=0,n=9+9*r();j<n;j++)c.fillRect(79+j*16,y+7,6+r()*9,5+r()*5)
     }
   })})
   const hallFloor=granite(k,true)
   const room={clear,directory,hallFloor}
   phases(k,()=>room.trav=finish(0),()=>room.mosaic=finish(1),()=>{
     room.patina=finish(2)
     k.shared.seagramHall=room
   })
 }
 function build(k,b,lod){
   const finishes=k.shared.seagram||=shades(k)
   const jobs=[]
   if(lod<2&&!finishes.pink)jobs.push(()=>plazaShades(k))
   if(lod===0&&!k.shared.seagramHall)jobs.push(()=>hallMaterials(k,b))
   if(jobs.length)phases(k,...jobs,()=>buildStructure(k,b,lod))
   else buildStructure(k,b,lod)
 }
 function buildStructure(k,b,lod){
   const {T,box:B,rod:R,group:G,plane:P}=k,near=lod===0,mid=lod<2,rand=k.rng(37553)
   const {glass,pink,water,glow,leaf,plume}=k.shared.seagram
   const foliage=new T.PlaneGeometry()
   const plane=new T.PlaneGeometry(),uv=plane.attributes.uv,M=new T.Matrix4()
   const pane=mid&&window.CityOfficePane?.(k)
   function sheet(x,y,z,w,h,u,v,m=glass,rx=0){
      for(let j=0;j<4;j++)uv.setXY(j,j%2?u:0,j>=2?0:v)
      k.add(plane,m,M.makeRotationX(rx).scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
   function wall(x,z,X,Z,func){
     G((x+X)/2,0,(z+Z)/2,atan2(z-Z,X-x),()=>func(hypot(x-X,z-Z)))
   }
   function ring(p,func){
     for(let i=0;i<p.length;i++)wall(...p[i],...p[(i+1)%p.length],L=>func(L,i))
   }
   function face(p,y,h,rows){
     ring(p,(w,i)=>{
       const n=max(1,round(w/1.532))
       sheet(0,y+h/2,0,w,h,n/8,rows/8)
       if(!mid)return
       for(let j=0;j<=n;j++){
         const x=(j/n-.5)*w
         B(x,y+h/2,.076,.063,h,.159,bronze)
         if(near)B(x,y+h/2,.161,.115,h,.043,muntz)
       }
       for(let j=1;j<=rows;j++){
         const t=y+h*j/rows
         B(0,t-.548,.017,w,1.085,.069,bronze)
         if(near)B(0,t-1.105,.058,w,.085,.056,muntz)
       }
     })
     const path=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)))
     k.add(new T.ShapeGeometry(path),0x494640,M.makeRotationX(-A).setPosition(0,y+h,0))
   }
   function lobby(w,door=true){
     const base=Y,top=7.737,H=top-base
     if(!mid){B(0,Y+H/2,-.093,w,H,.17,bronze);return}
     const count=round(w/2.21)
     if(pane)pane(0,base+H/2,.012,w,H,w,H,0,62,2)
     else sheet(0,base+H/2,0,w,H,count/8,1/8)
     for(let i=0;i<=count;i++){
       const x=w*(i/count-.5)
       if(door&&abs(x)<3.473)continue
       B(x,base+H/2,.095,.139,H,.179,muntz)
       if(near)B(x,base+H/2,.202,.061,H,.043,edge)
     }
     for(let y of [.921,4.534,7.589])B(0,y,.115,w,.113,.162,muntz)
     if(!door)return
     for(let i=-3;i<=3;i++)B(i*1.235,2.307,.197,.103,3.056,.232,bronze)
     B(0,3.806,.166,7.524,.179,.289,bronze)
     if(near)for(let i=-2;i<=2;i+=2)for(let s of sides){
       B(i*1.235+.17*s,2.04,.409,.039,.781,.053,edge)
       B(i*1.235+.579*s,.991,.128,1.112,.279,.18,bronze)
     }
   }

   function greatHall(){
     const {clear,trav,mosaic,patina,directory,hallFloor}=k.shared.seagramHall
     sheet(15.396,Y+.006,0,22.112,35.101,4.6,7.31,hallFloor,-A)
     const H=7.588-Y,ym=Y+H*.5
     // Public western and eastern thresholds, with three revolving drums on
     // Park Avenue and a pair at either side of the elevator hall.
     function bays(w,n,lo=Y,hi=7.604,rail=true){
       const h=hi-lo,y=(lo+hi)*.5
       P(0,y,0,w,h,clear)
       for(let i=0;i<=n;i++){
         let x=(i/n-.5)*w
         B(x,y,0,.089,h,.157,patina)
         B(x,y,.095,.047,h,.039,edge)
       }
       for(let a of (rail?[lo+.084,lo+1.01,lo+3.621,hi-.054]:[lo+.055,hi-.054]))
         B(0,a,0,w,.094,.136,patina)
     }
     function revolving(n){
       bays(n*2.5,n,Y+2.941,7.601,false)
       for(let j=0;j<n;j++)G((j-(n-1)*.5)*2.5,Y,0,0,()=>{
         const r=1.192
         R(0,2.758,0,0,2.951,0,1.235,patina,24)
         R(0,2.717,0,0,2.762,0,1.157,muntz,24)
         for(let s of sides){
           for(let i=-2;i<=2;i++){
             const a=s*(A+.247*i)
             G(r*sin(a),0,r*cos(a),a,()=>{
               P(0,1.35,0,.302,2.693,clear)
               for(let h of [.081,1.065,2.673])B(0,h,0,.304,h===.081?.149:.073,.07,patina)
             })
           }
           for(let t of sides){
             const x=s*.966,z=t*.693
             B(x,1.37,z,.066,2.723,.066,patina)
             B(x,1.098,z,.145,.047,.134,edge)
           }
         }
       })
     }
     G(4.35,0,0,-A,()=>{
       revolving(3)
       for(let s of sides)G(s*10.675,0,0,0,()=>bays(13.85,6))
     })
     // Two main columns, four travertine lift banks and bronze returns.
     for(let s of sides){
       B(8.42,ym,s*4.215,.914,H,.914,patina)
       for(let t of sides)B(7.95,ym,s*4.215+t*.419,.04,H,.069,muntz)
       const yaw=s<0?PI:0
       G(12.722,0,s*17.604,yaw,()=>bays(16.744,7))
       G(23.57,0,s*17.604,yaw,()=>revolving(2))
       B(26.434,ym,15.42*s,.282,H,4.564,trav)
       B(30.685,ym,s*8.71,8.574,H,9.217,trav)
       B(23.28,7.562,s*12.833,4.133,.088,.211,glow)
       for(let i=0;i<2;i++){
         const x=i?20.582:11.037
         B(x,ym,s*4.216,.68,H,.953,patina)
       }
       for(let a of [10.69,20.914]){
         B(a,2.712,s*4.995,.204,1.521,1.223,patina)
         P(a+(a<12?-.109:.109),2.712,s*4.995,1.146,1.426,directory,a<12?-A:A)
       }
     }
     for(let [a,z] of bank)B(15.777,ym,(a+z)/2,9.824,H,z-a,trav)
     for(let z of halls)for(let s of sides){
       G(15.803,Y,z+s*1.891,s<0?0:PI,()=>{
         B(0,H-.041,.289,9.724,.081,.554,black)
         B(0,H-.092,.297,9.419,.035,.193,glow)
         for(let i=-1;i<=1;i++){
           const x=i*3.046
           B(x,1.308,.023,1.827,2.602,.086,black)
           for(let u of sides){
             B(x+u*.398,1.244,.081,.785,2.476,.077,patina)
             B(x+u*.863,1.261,.117,.112,2.517,.184,muntz)
           }
           B(x,2.549,.111,1.764,.106,.151,patina)
           B(x,2.487,.137,1.589,.031,.105,glow)
           B(x,2.881,.063,.923,.117,.113,bronze)
           B(x,2.889,.132,.764,.059,.044,i===0?glow:stone)
           if(i<1)B(x+1.51,1.116,.048,.148,.332,.066,bronze)
         }
       })
     }
     B(15.427,7.628,0,22.177,.112,35.247,mosaic)
     for(let s of sides){
       for(let x of [10.294,21.318])B(x,7.541,8.46*s,.294,.08,16.639,glow)
       B(7.4,7.523,16.942*s,4.917,.093,.257,glow)
     }
     for(let i=-10;i<=10;i++)B(5.059,7.543,1.608*i,.287,.058,.224,glow)
     // Leather-topped desk and the seven-step landing with its glazed doors.
     B(23.852,1.261,7.65,.613,.963,3.736,patina)
     B(23.852,1.768,7.65,.871,.099,4.091,muntz)
     B(23.852,1.828,7.65,.753,.034,3.99,0x392a21)
     const low=Y-7*.151
     B(26.882,Y-.162,0,.989,.323,8.265,stone)
     for(let i=1;i<=7;i++){
       const x=27.37+(i-.5)*.392,y=Y-.151*i
       B(x,y-.23,0,.392,.46,8.249,trav)
       B(x-.169,y+.002,0,.043,.006,8.19,muntz)
     }
     B(32.524,low-.143,0,4.827,.285,8.261,trav)
     B(30.663,7.627,0,8.463,.114,8.263,mosaic)
     for(let s of sides){
       B(30.696,low-.155,s*4.193,8.582,2.631,.221,trav)
       for(let i=0;i<=3;i++){
         const x=27.37+i*.914,y=Y-i*.352
         R(x,y-.071,s*3.1,x,y+.933,s*3.1,.031,bronze,5)
       }
       R(27.37,1.706,s*3.1,30.11,.652,s*3.1,.042,bronze,6)
       R(26.876,1.706,s*3.1,27.37,1.706,s*3.1,.042,bronze,6)
       R(30.11,.652,s*3.1,30.52,.652,s*3.1,.042,bronze,6)
     }
     G(34.871,0,0,-A,()=>{
       if(pane)pane(0,3.699,-.094,8.331,7.97,8.331,7.97,0,554,2)
       else B(0,3.682,-.151,8.31,8.091,.168,bronze)
       bays(8.241,6,low)
       B(0,low+2.466,.098,2.787,.115,.152,muntz)
       for(let t of sides)B(.152*t,low+1.11,.181,.05,.688,.081,edge)
     })
   }

   function forecourt(){
     const ginkgos=[]
     B(-.46,Y-.682,0,53.813,1.348,51.756,stone)
     for(let side of sides)B(-15.426,Y-.686,side*27.612,23.87,1.343,3.472,stone)
     sheet(-.46,Y,0,53.813,51.755,11.21,10.78,pink,-A)
     for(let i=0;i<3;i++){
       const x=-28.4+.42*i,level=frontTread(0,i)
       const angle=atan2(frontTread(-13.4,i)-frontTread(13.4,i),26.8)
       B(x,level-.302*cos(angle),-.302*sin(angle),.42,.604,26.8,stone,0,angle)
       if(near)B(x-.199,level-.032,0,.024,.052,26.8,0x9b9288,0,angle)
     }
     for(let s of sides){
       for(let i=1;i<=9;i++){
         const z=s*(25.88+(i-.5)*.4612),level=returnTread(11.4625,s,i)
         const fall=returnTread(26.425,s,i)-returnTread(-3.5,s,i)
         const slope=atan2(fall,29.925),length=hypot(fall,29.925)
         // Rotate each stone about the centre of its upper face.
         B(11.4625+sin(slope)*.721,level-cos(slope)*.721,z,length,1.442,.4612,stone,0,0,slope)
         if(near)B(11.4625,level-.017,z+s*.198,length+.034,.038,.069,0xaca499,0,0,slope)
       }
       if(near)for(const x of [-3.268,26.169]){
         const a=returnTread(x,s,1),b=returnTread(x,s,9)
         R(x,a+.953,26.05*s,x,b+.953,29.85*s,.038,muntz,7)
         R(x,a+.469,26.05*s,x,b+.469,29.85*s,.026,muntz,6)
         for(let j=0;j<=3;j++){
           const z=(26.05+j*3.8/3)*s,h=a+(b-a)*j/3
           R(x,h-.169,z,x,h+.953,z,.031,bronze,6)
         }
       }
       B(-16.03,.379,s*28.95,24.83,1.389,.788,stone)
       B(-16.03,1.127,s*28.95,24.902,.147,.828,marble)
       B(-28.081,.368,s*21.102,.774,1.416,15.67,stone)
       B(-28.081,1.128,s*21.102,.831,.144,15.69,marble)
       const x=-16.305,z=s*20.939
       B(x,.836,z,21.32,.144,14.321,marble)
       sheet(x,.917,z,20.89,13.862,1,s,water,-A)
       for(let u of sides){
         B(x+10.54*u,.944,z,.231,.221,14.351,stone)
         B(x,.947,z+7.054*u,20.928,.227,.247,stone)
       }
       if(s===1){
          const mast=-28.081
          R(mast,1.16,z,mast,16.969,z,.072,bronze)
          R(mast,1.162,z,mast,1.588,z,.152,muntz)
          if(near)window.CityParkFlag?.(k,mast,16.781,z,3.89,0,4.037)
       }
       for(let q=0;q<(near?21:8);q++){
         const a=q*2.4,r=1.133*Math.sqrt(q/(near?21:8))
         const X=x+cos(a)*r,Z=z+sin(a)*r,h=2.06+rand()*.948-r*.617
         for(let j=0;j<(near?3:2);j++)P(X,.929+h*.5,Z,near?.839:1.21,h,plume,a+j*1.057,rand()*.2-.092,rand()*.103-.052)
       }
       if(!near)continue
       for(let j=0;j<8;j++){
         const a=j*PI*.25+.13,xx=x+cos(a)*1.43,zz=z+sin(a)*1.43
         R(xx,.907,zz,xx,.979,zz,.071,0x5a5546,6)
       }
       B(-3.784,.806,s*20.523,1.719,.076,10.651,0x354628)
       for(let j=0;j<41;j++){
          const xx=-3.784+1.534*(rand()-.5),zz=s*(15.32+j*.252)
          M.makeRotationFromEuler(new T.Euler(rand()-.6,j*2.4,rand()-.5,'YXZ'))
          k.add(foliage,leaf,M.scale(new T.Vector3(.953,.502,1)).setPosition(xx,.898+.076*rand(),zz))
       }
       for(let j=-1;j<=1;j++){
        const tx=-3.784,tz=s*21+j*4.43
        B(tx,.869,tz,1.82,.233,1.82,marble)
        B(tx,1.057,tz,1.631,.214,1.643,0x34422e)
        ginkgos.push([tx,1.11,tz,6.474+.962*rand(),2.451+.311*rand(),.257,3,rand()*PI*2])
        for(let i=0;i<13;i++){
          const a=i*2.4,xx=tx+.681*cos(a),zz=tz+.688*sin(a)
          M.makeRotationFromEuler(new T.Euler(rand()-.5,a,rand()-.5,'YXZ'))
          k.add(foliage,leaf,M.scale(new T.Vector3(.887,.694,1)).setPosition(xx,1.202+.113*rand(),zz))
        }
       }
     }
     if(near)k.world?.motion?.t?.planted?.(ginkgos,{name:'Seagram · ginkgos'})
   }
   G(b.x,0,b.z,b.ry,()=>{
     // Five-storey restaurant wings, ten-storey rear and full-height spine.
     face(tower,7.73,144.89,36)
     face(rect(35.022,60.27,-13.14,13.49),7.73,35.76,9)
     for(const s of sides){
       face(rect(35.024,60.27,s===1?13.534:-29.697,s===1?30.63:-13.195),7.73,14.77,4)
     }
     ring(tower,L=>{
       B(0,156.865,-.031,L,8.49,.164,bronze)
       if(mid)for(let i=0;i<26;i++)B(0,153.019+i*.299,.119,L,.115,.221,muntz)
       B(0,161.318,.036,L,.38,.285,black)
     })
     B(13.264,161.361,0,26.47,.381,43.399,bronze)
     B(30.679,161.364,.181,8.638,.387,26.671,bronze)
     if(mid){
       for(let j=-2;j<=2;j++)B(14,161.652,7*j,15.69,.584,5.53,0x514e49)
       for(let j=-2;j<=2;j++)B(51,43.954,4.145*j,12.275,.971,2.781,0x6a6663)
     }
     // The floor above the arcade is closed from below.
     B(13.257,7.722,.017,26.454,.183,43.465,0x524b42)
     B(30.612,7.724,.191,8.689,.179,26.702,stone)
     if(mid)forecourt()
     for(let [x,z] of columns){
       B(x,4.221,z,.916,6.937,.917,bronze)
       if(near)for(let s of sides)B(x-.475,4.169,z+.423*s,.065,6.947,.086,muntz)
     }
     if(near)greatHall()
     else G(4.35,0,0,-A,()=>lobby(35.2))
     for(let s of sides){
       if(!near)G(15.39,0,s*17.6,s===1?0:PI,()=>lobby(22.081,false))
       B(30.728,2.124,s*13.274,8.698,11.329,.551,bronze)
     }
     B(1.255,4.829,0,6.722,.213,9.411,muntz)
     if(near){
       for(let i=0;i<2;i++)for(let j=-5;j<=5;j++)B(-1.37+1.442*i,4.703,j*.822,.237,.054,.24,glow)
       for(let i=-8;i<=8;i++){
         B(1.459,7.609,i*2.375,.439,.059,.446,glow)
         if(!i)for(let s of sides)B(12.54,7.561,19.13*s,18.381,.037,.183,glow)
       }
     }
     for(let j=3;j<=7;j++){
       const [x,z]=core[j],[X,Z]=core[j+1]
       wall(x,z,X,Z,L=>{
         if(near&&(j===3||j===4)&&window.CityEast52Park)
           return window.CityEast52Park.grill(k,L,j,pane)
         B(0,2.619,-.197,L,10.271,.377,bronze)
         if(!mid)return
         if(j===3||j===7){
           for(let i=-2;i<=2;i++){
             B(i*L/5,2.226,.013,L*.19,9.414,.103,muntz)
             B(i*L/5,2.226,.079,L*.163,9.243,.076,black)
           }
           return
         }
         if(j===5){
           for(let i=-3;i<=3;i++){
             B(i*6.876,1.107,.044,5.657,6.734,.174,muntz)
             if(near)for(let q=0;q<18;q++)B(i*6.876,-1.996+q*.352,.15,5.372,.263,.061,black)
           }
           return
         }
         G(-3.214,-2.581,0,0,()=>{
           lobby(L*.662)
           B(0,4.146,1.313,7.81,.252,2.851,muntz)
           B(0,3.986,1.41,6.92,.066,2.563,glow)
         })
         B(9.127,1.311,.031,5.253,6.561,.139,black)
         if(near)for(let q=0;q<29;q++)B(9.121,-1.711+.218*q,.099,5.151,.184,.072,muntz)
       })
     }
   })
 }
 window.Landmarks||={}
 window.Landmarks.seagram={phased:true,phaseMid:true,lon:-73.97231516861605,lat:40.7585300874656,north:28.5987332,w:120,depth:62,h:161.99,bins:['1036465'],ignoreBins:['1036465'],walls,walk,build}
})()

