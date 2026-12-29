// SoHo sidewalks and carriageways. Use SI units in the local road frame.
// Pavement and covers are interpretations, not contemporary surveys.
// Designation report, pp. 206–208 (material by address, existing in 1973):
// https://sohobroadway.org/wp-content/uploads/2018/08/LPC-SoHo-CastIron-Historic-District-Designation-Report_1973.pdf#page=210
// Setts through asphalt: https://glassian.org/Prism/CastIron/soho_walking_tour_jpg.pdf#page=28
// CC0 scans: https://polyhaven.com/a/cobblestone_square and
// https://polyhaven.com/a/gravel_concrete. aoh = AO, roughness, height.
;(()=>{
const roadAssets=new WeakMap(), pi=Math.PI
// The road material and a car's light projection use the same block
// layout, profile and derivatives. Keep the stagger even through turns.
const settCourse=`
        vec2 p=roadUV;
        // Direction magnitude carries distance to the asphalt seam. This
        // also works on rotated strips and at both ends of a short road.
        float reach=length(roadAxis.xy);
        vec3 across=vec3(roadAxis.x,0.,-roadAxis.y)/reach;
        vec3 along=vec3(-roadAxis.y,0.,-roadAxis.x)/reach;
        vec4 region=snowise(p*vec2(.8,.28)),blockN=snowise(p*vec2(2.,1.12));
        vec4 grain=snowise(p*36.);
        float curb=abs(roadAxis.z)-abs(p.x);
        float wheel=abs(abs(p.x-.31*sin(.21*p.y))-.87);
        float tracks=exp(-wheel*wheel*10.);
        vec2 warp=vec2(.052,.021)*(blockN.zw-.5)+vec2(.238,.123)*(region.xy-.5)+.0037*(grain.xy-.5);
        // Long granite setts across the lane, turned back along the gutter.
        // The captured tile contains 12 courses. Put each course on a
        // fresh stretcher bond with varying lengths. Keep screen gradients
        // continuous either side of the stagger for anisotropic filtering.
        float endD=reach-1.;
        float verge=curb+.027*(blockN.x-.5)+.008*(grain.z-.5);
        float ax=step(verge,.286);
        vec2 scaleB=vec2(.244,.596);
        vec2 bed=mix(p+warp,vec2(p.y+warp.x,verge+.078),ax);
        vec2 st=bed*scaleB;
        vec2 dx=dFdx(p),dy=dFdy(p);
        float detail=1.-smoothstep(.035,.097,max(length(dx),length(dy)));
        dx=mix(dx,dx.yx,ax)*scaleB;
        dy=mix(dy,dy.yx,ax)*scaleB;
        float row=st.y*12.+.5+.049*(grain.r-.5)+.028*(grain.g-.5);
        float idx=floor(row), hatch=abs(fract(row)-.5);
        vec2 sizeJitter=fract(idx*vec2(.71821,.32459));
        float stretch=.846+.294*sizeJitter.x;
        st.x=st.x*stretch+sizeJitter.y+.042*mod(idx,2.);
        dx.x*=stretch;dy.x*=stretch;
        float split=1.-smoothstep(.0,.018,abs(verge-.286));
        float joint=max(smoothstep(.437,.498,hatch),split)*detail;
        vec3 viewRay=cameraPosition-sp;
        float dist=length(viewRay);
        float above=clamp(viewRay.y,.65,9.);
        vec2 sight=vec2(dot(viewRay,across),dot(viewRay,along));
        vec2 stride=mix(sight,sight.yx,ax)/above*scaleB*.032*(1.-smoothstep(5.,10.,dist))*(1.-joint);
        vec2 at=st;`
const settCuts=`
        float tarBase=.62*region.a+.27*blockN.y+.12*grain.r+.11*(scratch.r-.26);
        float work=max(max(0.,.138-.115*abs(p.x+1.58)),.24*(1.-smoothstep(.0,.27,curb)));
        // Irregular asphalt remnants and recent, straighter utility patches.
        p.y=mod(p.y,145.);
        float cut=min(max(abs(p.x-.45)-1.36,abs(p.y-39.1)-.54),max(abs(p.x+1.50)-.23,abs(p.y-110.6)-5.28));
        cut=min(cut,max(abs(p.x-2.08)-.46,abs(p.y-62.2)-1.63));
        if(roadAxis.z<0.){
          cut=min(cut,max(abs(p.x+.47)-.612,abs(p.y-86.94)-.62));
          cut=min(cut,max(abs(p.x-1.255)-.55,abs(p.y-76.44)-.59));
          cut=min(cut,max(abs(p.x-1.27)-.167,abs(p.y-77.29)-.83));
        }
        cut=min(cut,endD-.41+.15*(blockN.z-.5)+.032*(grain.w-.5));
        float infill=smoothstep(.786,.882,tarBase+work+.21*(.6-arm.b));
        infill=max(infill,1.-smoothstep(-.032,.023,cut+.071*(grain.a-.5)+.092*(blockN.y-.5)));`
function assets(k){
  const {T}=k, random=k.rng(721858)
  const loader=new T.TextureLoader()
  function scan(name,color=false){
    const t=loader.load('./data/greene-street-'+name+'.jpg')
    if(color)t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.anisotropy=8
    return t
  }
  // The district can stream in after the rest of Manhattan. Reuse the
  // exact same granite and concrete scans when they are already resident.
  const setts=k.shared?.citySettMap||scan('pave',true),normals=scan('normal')
  const surface=k.shared?.citySettProfile?.()||scan('aoh'),slab=k.shared?.citySlabMap||scan('slab',true)
  function floorMaterial(opts){
    const m=new T.MeshStandardMaterial(opts)
    m.userData.noShadow=true
    return m
  }
  // Different frequencies of the aggregate account for traffic polish,
  // oil, surface buckling and asphalt bedding re-emerging between stones.
  const rand=new Uint8Array(256*256*4)
  for(let i=0;i<rand.length;i++)rand[i]=random()*256
  const noise=new T.DataTexture(rand,256,256,T.RGBAFormat)
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
  noise.generateMipmaps=true;noise.needsUpdate=true
  function streetSpace(s){
    s.uniforms.streetNoise={value:noise}
    s.vertexShader='varying vec3 sp;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    sp=(modelMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader=`
      varying vec3 sp;
      uniform sampler2D streetNoise;
      vec4 snowise(vec2 p){return texture2D(streetNoise,p/256.);}
    `+s.fragmentShader
  }

  // Mesh colors transport the local frame and carriageway half width.
  // This lets a single program and shared materials render arbitrary turns.
  function roadSpace(s){
    streetSpace(s)
    s.vertexShader='varying vec2 roadUV; varying vec3 roadAxis;\n'+s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      roadUV=uv;
      roadAxis=color.rgb;
    `)
    s.fragmentShader='varying vec2 roadUV; varying vec3 roadAxis;\n'+s.fragmentShader.replace('#include <color_fragment>','')
  }
  const street=floorMaterial({color:0xffffff,roughness:.74,map:setts,vertexColors:true})
  street.customProgramCacheKey=()=> 'Greene-1870-setts-3'+(k.eco?'-eco':'')
  street.onBeforeCompile=s=>{
    roadSpace(s)
    Object.assign(s.uniforms,{pebble:{value:slab},settARM:{value:surface},settN:{value:normals}})
    s.fragmentShader='uniform sampler2D pebble,settARM,settN;\n'+s.fragmentShader
      .replace('#include <map_fragment>',`
        ${settCourse}
        vec2 scratch=texture2D(pebble,p*.52).rg;
        if(dist<10.&&${k.eco?'false':'true'}){
          at+=.31*stride;
          float lastZ=1.;
          for(int i=0;i<7;i++){
            float gap=1.-float(i)/7.-textureGrad(settARM,at,dx,dy).b;
            if(gap<0.){
              at+=stride*(-gap/(7.*max(.001,lastZ-gap)));
              break;
            }
            lastZ=gap;
            at-=stride/7.;
          }
        }
        vec3 bas=textureGrad(map,at,dx,dy).rgb;
        vec3 arm=textureGrad(settARM,at,dx,dy).rgb;
        float warm=clamp(.48+3.1*(bas.r-bas.b)+.27*(blockN.r-.5),.04,.93);
        vec3 granite=mix(bas,vec3(dot(bas,vec3(.34,.48,.18))),.57)*mix(vec3(.655,.765,.882),vec3(.852,.793,.777),warm);
        granite*=smoothstep(-.29,.955,arm.r)*(.725+.30*arm.b);
        granite=mix(granite,vec3(.057,.049,.042)*(.71+.57*grain.g),.813*joint);
        float patina=.73+.25*region.z+.15*blockN.y-.081*tracks;
        float oil=clamp(1.3-abs(curb-1.)*.89,0.,1.)*smoothstep(.46,.88,.45*blockN.x+.55*region.z);
        ${settCuts}
        vec4 fines=snowise(p*131.);
        vec3 pitch=vec3(.073,.071,.068)*(.19+scratch.r*1.35+grain.r*.25+fines.x*.47+blockN.y*.20);
        pitch+=vec3(.11)*smoothstep(.82,.99,fines.z);
        pitch*=.82+.23*arm.r;
        pitch+=vec3(.014,.012,.01)*region.g;
        vec3 ground=mix(granite,pitch,infill)*patina*(1.-.53*oil);
        ground*=mix(.42,1.,smoothstep(.0,.37,curb))*(1.-.26*(1.-smoothstep(.0,.07,abs(cut))));
        // Salt remnants and grit collect along the vertical face of the curb.
        float inlet=1.-smoothstep(.25,.89,abs(endD-5.4)+.117*(grain.w-.5));
        float dirt=exp(-max(curb,0.)*4.1)*(.4+.85*blockN.w);
        ground*=1.-.443*inlet*(1.-smoothstep(.52,.863,curb));
        ground+=vec3(1.,.806,.593)*(.18*smoothstep(.56,.88,grain.z)+.24*smoothstep(.72,.92,fines.g))*dirt;
        ground*=1.-.457*dirt*smoothstep(.52,.84,grain.x);
        ground*=1.+.23*(fines.r-.5)*detail;
        diffuseColor.rgb*=ground;
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(mix(.25+.57*arm.g-.24*arm.b,.83,infill)-.18*oil-.117*tracks+.068*joint,.30,.91);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec3 settNormal=textureGrad(settN,at,dx,dy).xyz*2.-1.;
        settNormal.xy*=vec2(.715,1.278)*(1.-.86*infill)*(1.-.82*joint);
        settNormal.xy=mix(settNormal.xy,settNormal.yx*vec2(-sign(p.x),1.),ax);
        settNormal.xy+=(.20*(grain.xy-.5)+.40*(fines.wz-.5))*infill+.116*(blockN.zw-.5)+.056*detail*(fines.xy-.5);
        normal=normalize(mat3(viewMatrix)*(across*settNormal.x+along*settNormal.y+vec3(0.,settNormal.z,0.)));
      `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'setts')
    k.night?.ground(s)
  }

  const asphalt=floorMaterial({color:0xffffff,roughness:.82,map:slab,vertexColors:true})
  asphalt.customProgramCacheKey=()=> 'Soho-asphalt-3'
  asphalt.onBeforeCompile=s=>{
    roadSpace(s)
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=roadUV;
      vec4 speck=snowise(p*192.), stones=snowise(p*48.);
      vec4 broad=snowise(p*vec2(.83,.34)), middle=snowise(p*vec2(1.87,1.13));
      vec3 grains=texture2D(map,p*.57).rgb;
      vec3 grit=texture2D(map,p.yx*1.28).rgb;
      float curb=roadAxis.z-abs(p.x);
      float slope=p.x-.14*sin(.53*p.y)+.07*(middle.z-.5);
      float t=abs(mod(slope+1.63,3.26)-1.63)-.89;
      float wheels=exp(-9.*t*t)*smoothstep(1.24,2.,curb)*(.37+.7*broad.w);
      float fuel=smoothstep(.62,.92,middle.r*.52+.48*broad.r)*(1.-smoothstep(.26,.81,abs(curb-1.22)));
      float patchY=mod(p.y,24.)-11.;
      vec2 patchRand=fract(vec2(.6354,.7912)*(floor(p.y/24.)+1.));
      float cut=max(abs(p.x+1.67+1.2*patchRand.x)-.29-.28*patchRand.y,abs(patchY)-1.4-3.1*patchRand.y);
      cut=min(cut,max(abs(p.x-2.1)-.55-2.1*patchRand.y,abs(patchY+6.75)-.34-.47*patchRand.x));
      float crackZ=p.y+.26*middle.x+.052*stones.y+.017*speck.w+.59*broad.y;
      float fissure=abs(mod(crackZ,4.86)-2.43);
      float breakup=smoothstep(.29,.67,broad.z);
      float repairs=1.-smoothstep(-.03,.016,cut+.045*(stones.r-.5));
      float seam=1.-smoothstep(.003,.04,abs(cut));
      float crack=(1.-smoothstep(.0,.015,fissure))*breakup;
      float halo=(1.-smoothstep(.0,.084,fissure))*breakup;
      float scar=p.x+.49*broad.g-.14*middle.r+.058*stones.r;
      float split=abs(mod(scar,3.24)-1.32);
      crack+=.60*(1.-smoothstep(.0,.022,split))*smoothstep(.43,.63,broad.r);
      float rugosity=.18*grit.g+.42*grains.g+.142*speck.z+.10*stones.r;
      float scarWidth=abs(slope+1.64+.046*(middle.r-.5)+.015*stones.r);
      float edgeWear=1.-smoothstep(.0,.73,curb);
      float seal=(1.-smoothstep(.007,.033,scarWidth))*(.41+.47*broad.g);
      float baseTone=.63+.278*broad.z+.21*middle.z+.4*(rugosity-.25);
      baseTone*=1.-.177*wheels-.36*fuel-.206*repairs-.09*step(-1.64,slope)*(.57+.47*broad.z);
      baseTone*=1.-.47*crack-.48*seam-.26*seal-.109*halo;
      baseTone*=1.-edgeWear*(.274+.456*middle.w);
      vec3 ground=mix(vec3(.101,.096,.092),vec3(.058,.062,.068),.24+.34*repairs+.096*middle.x);
      ground*=baseTone*(.22+2.87*rugosity);
      ground+=.101*vec3(1.,.79,.602)*smoothstep(.54,.83,stones.w)*exp(-max(curb,0.)*3.);
      ground+=.126*smoothstep(.84,.995,speck.r);
      ground*=1.+.39*(speck.g-.5)+.26*(stones.r-.5);
      // Short asphalt repairs at the Wooster and Prince stone return.
      vec2 offsetW=sp.xz-vec2(-75.,-309.3);
      if(abs(offsetW.x)<4.33&&offsetW.y> -4.1&&offsetW.y<0.){
         float seamW=offsetW.y+.47+.76*(middle.g-.5)+.052*(stones.y-.5);
         float patchW=max(abs(offsetW.x-.35)-1.216,abs(offsetW.y+1.61)-1.36);
         patchW+=.171*(middle.b-.5)+.037*(speck.w-.5);
         float aged=smoothstep(-.23,.10,seamW);
         float score=min(abs(patchW),abs(seamW));
         float edge=(1.-smoothstep(.003,.038,score))*(.29+.57*middle.w);
         ground*=1.-.141*aged-.337*edge-.194*(1.-smoothstep(-.032,.021,patchW));
         ground+=.057*aged*smoothstep(.692,.871,.33*middle.b+.67*stones.w);
      }
      diffuseColor.rgb*=max(ground,vec3(.008));
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=clamp(.754-.149*wheels-.34*fuel-.054*repairs+.13*(middle.w-.5)-.19*seal,.36,.88);
    `).replace('#include <normal_fragment_maps>',`
      vec2 n=.26*(speck.xz-.5)+.12*(stones.xz-.5)+.06*(middle.yz-.5);
      normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.,n.y));
    `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'road')
    k.night?.ground(s)
  }
  // Tinted granite slabs, bluestone and cast-in-place replacement flags.
  // Per-coordinate noise breaks up joints, darkens traffic edges, adds grit.
  function stone(color,roughness=.81){
    const m=floorMaterial({color,roughness,map:slab,vertexColors:true})
    m.customProgramCacheKey=()=> 'Greene-flagstones-3'
    m.onBeforeCompile=s=>{
      streetSpace(s)
      s.vertexShader='varying vec2 slabUv;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        slabUv=uv;
      `)
      s.fragmentShader='varying vec2 slabUv;\n'+s.fragmentShader
      s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
        vec3 planeN=normalize(cross(dFdx(sp),dFdy(sp)));
        vec2 p=sp.xz+sp.y*planeN.xz;
        vec4 macro=snowise(p*.77), stain=snowise(p*3.54), speck=snowise(p*150.);
        vec3 s0=texture2D(map,p*.59).rgb;
        float stainMask=smoothstep(.55,.77,stain.x*.4+macro.y*.5+.10*speck.r);
        float joint=max(0.,slabUv.y-.018*(speck.z-.5));
        float crease=exp(-abs(slabUv.x-.23)*85.);
        vec4 sand=snowise(p*64.);
        float drip=stain.r*.67+macro.g*.23+sand.r*.1;
        float lip=slabUv.x-.09*drip;
        float dripwet=1.-smoothstep(-.06,.092,lip);
        float weather=1.-smoothstep(.0,.414,abs(slabUv.x-.242));
        float baseShade=.637+.363*smoothstep(0.,.51,3.3-slabUv.x);
        baseShade*=1.-.25*dripwet-.19*crease-.34*stainMask-.141*weather*(.27+drip);
        float fleck=sand.y;
        float dirt=(weather+.52*dripwet)*smoothstep(.46,.81,.56*drip+.3*sand.g+.14*speck.x);
        float wear=abs(slabUv.x-1.256+.14*(macro.y-.5));
        vec3 mixCol=mix(vec3(s0.g),s0,.23);
        diffuseColor.rgb*=mixCol*(.761+.373*macro.x+.136*stain.z)*baseShade;
        diffuseColor.rgb*=1.-.6*smoothstep(.90,.98,fleck);
        diffuseColor.rgb*=.55+.45*smoothstep(0.,.032,joint);
        diffuseColor.rgb*=1.-min(.52,dirt*.46)-.058*(1.-smoothstep(.17,.68,wear));
        float gum=smoothstep(.85,.94,snowise(p*29.).z+.17*(speck.x-.5));
        diffuseColor.rgb*=1.-gum*.46;
        diffuseColor.rgb+=.111*(speck.rrr-.5)+.044*(sand.xxx-.5);
        diffuseColor.rgb=max(vec3(.013),diffuseColor.rgb);
      `).replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(.79+.085*(macro.b-.5)-.14*stainMask-.149*dripwet+.062*weather,.45,.9);
      `).replace('#include <normal_fragment_maps>',`
        vec3 surfaceN=mix(normal,mat3(viewMatrix)*planeN,.94-.86*abs(planeN.y));
        normal=normalize(surfaceN+mat3(viewMatrix)*(.095*(speck.rgb-.5)+.046*(stain.rgb-.5)+.027*(sand.rgb-.5)));
      `)
      k.shared?.shopLight?.bind(s)
      k.weather?.bind(s,'walk')
      k.night?.ground(s)
    }
    return m
  }

  const flags=stone(0xffffff)
  const dark=floorMaterial({color:0x3e3a36})
  // A common iron frame carries three distinct foundry patterns. Relief,
  // pick holes and rust are all drawn once, keeping covers to a single
  // disk plus the irregular annulus of the cut. No stacked coplanar disks.
  const iron=floorMaterial({color:0x504942,roughness:.56,metalness:.36})
  iron.customProgramCacheKey=()=> 'Greene-grates-1'
  iron.onBeforeCompile=s=>{
    streetSpace(s)
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      vec2 p=sp.xz+sp.y*.72;
      vec4 rust=snowise(p*11.),chip=snowise(p*116.);
      float oxide=smoothstep(.40,.94,rust.y*.57+chip.x*.43);
      diffuseColor.rgb*=.68+.49*chip.rrr+.47*rust.bbb;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.130,.054,.027),oxide*.78);
      diffuseColor.rgb+=.275*smoothstep(.763,.976,chip.w);
    `).replace('#include <roughnessmap_fragment>',`
      float roughnessFactor=.47+.29*oxide+.112*chip.z;
    `)
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'iron')
    k.night?.ground(s)
  }
  const seam=floorMaterial({color:0x201f1e})
  function lid(c,label,index){
      c.save();c.translate(192+index*384,192)
      c.beginPath();c.rect(-192,-192,384,384);c.clip()
      function circle(r,col,width=0,x=0,y=0){
        c.beginPath();c.arc(x,y,r,0,2*pi)
        if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
        else{c.fillStyle=col;c.fill()}
      }
      circle(194,'#423d38');circle(187,'#736152',8)
      circle(184,'#a18e7c',2);circle(179,'#211f1d',8)
      circle(175,'#675e58');circle(171,'#9b8a76',3)
      for(let i=0;i<108;i++){
        const a=random()*pi*2,r=161*Math.sqrt(random())
        circle(6+random()*40,random()<.39?'#8a37222e':'#130f0d19',0,r*Math.sin(a),r*Math.cos(a))
      }
      c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';c.textAlign='center'
      function cast(draw){
        for(const [y,w,col] of [[2,7,'#1d1916'],[-1,5,'#aa9c8c'],[.5,4,'#87796a']]){
          c.save();c.translate(0,y);c.fillStyle=c.strokeStyle=col;c.lineWidth=w;draw();c.restore()
        }
      }
      if(label==='ELECTRIC'){
        cast(()=>{
          c.beginPath()
          for(let i=0;i<20;i++){
            const a=pi*i/10,X=Math.sin(a),Y=Math.cos(a)
            c.moveTo(X*(i%2?51:17),Y*(i%2?51:17))
            c.lineTo(X*(Y<-.74?104:167),Y*(Y<-.74?104:167))
          }
          for(let radius of [17,53,104,145]){
            const begin=radius>130?-.273*pi:0,end=radius>130?1.273*pi:pi*2
            c.moveTo(radius*Math.cos(begin),radius*Math.sin(begin));c.arc(0,0,radius,begin,end)
          }
          c.stroke()
          c.font='bold 31px Arial'
          for(let i=0;i<4;i++){c.save();c.rotate((i-1.5)*.281);c.fillText('CECo'[i],0,-135);c.restore()}
        })
      }else{
        cast(()=>{
          c.beginPath()
          for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
            if(!j||Math.hypot(i,j)>5.89)continue
            const X=i*25.8,Y=j*25.8
            for(let d of [-1,1]){
              if((i+j)%2){c.moveTo(X-7,Y+d*6);c.lineTo(X+7,Y+d*6)}
              else{c.moveTo(X+d*6,Y-7);c.lineTo(X+d*6,Y+7)}
            }
          }
          c.stroke()
          c.font='bold 28px Arial';c.fillText('N.Y.C.  '+label,0,1,262)
        })
        for(let d of [-1,1]){
          circle(10,'#917c68',0,150*d,2);circle(8,'#15130f',0,150*d,0)
        }
      }
      for(let j=0;j<9900;j++){
        c.fillStyle=random()<.5?'#160c0944':'#e6bb9339';c.fillRect(random()*384-192,random()*384-192,1.5,1.5)
      }
      c.restore()
  }
  // Share the three plates in a horizontal atlas. The smaller pavement
  // valves share the water artwork but have fewer silhouette vertices.
  const labels=['SEWER','WATER','ELECTRIC']
  // The street material library is requested only by the SoHo pass.
  // Its queued paint steps execute in order before the first road flush.
  const phase=fn=>k.phases?k.phases(fn):fn()
  const paint=(w,h,draw)=>k.tex(w,h,c=>phase(()=>draw(c)))
  const lidTex=k.tex(384*labels.length,384,c=>labels.forEach((l,i)=>phase(()=>lid(c,l,i))))
  const lids=floorMaterial({map:lidTex,roughness:.54,metalness:.32,bumpMap:lidTex,bumpScale:.0027})
  const disk=[...labels,'WATER'].map((label,j)=>{
    const g=new T.CircleGeometry(1,j===3?18:48),uv=g.attributes.uv
    const stripe=labels.indexOf(label)
    for(let i=0;i<uv.count;i++)uv.setX(i,(stripe+.003+.994*uv.getX(i))/3)
    return g
  })

  // Resurfaced iron cellar doors with diamond plate tops and worn edges.
  function ironSheet(glazed){
    const tex=paint(256,256,c=>{
      c.fillStyle=glazed?'#262624':'#3c3937';c.fillRect(0,0,256,256)
      for(let i=-1;i<9;i++)for(let j=-1;j<9;j++){
        c.save();c.translate(32*i+16,32*j+16)
        if(glazed){
          const disk=(r,col,dx=0,dy=0)=>{c.fillStyle=col;c.beginPath();c.arc(dx,dy,r,0,2*pi);c.fill()}
          disk(11,'#5f5958');disk(9,'#181515');disk(7,random()<.8?'#645468':'#4c5250');disk(3,'#8c828b',1,-3)
          for(let n=0;n<6;n++){c.rotate(pi/3);disk(1.6,'#999181',14)}
        }else{
          c.rotate((i+j)%2?pi/4:-pi/4)
          c.fillStyle='#181715';c.fillRect(-14,-3,30,8)
          c.fillStyle='#8c8274';c.fillRect(-15,-4,30,6)
          c.fillStyle='#5d5753';c.fillRect(-15,-2,30,5)
        }
        c.restore()
      }
      // Tarnish, worn edges and pits in the plate. Wrap on both axes.
      for(let i=0;i<4400;i++){
        const x=random()*256,y=random()*256,sz=random()*1.7+.4
        c.fillStyle=i%3?'#150f0a59':'#dcb5925a'
        c.fillRect(x,y,sz,sz*.54)
      }
      for(let i=0;i<27;i++){
        c.fillStyle=i%3?'#531d0c24':'#0e0d0a31'
        c.beginPath();c.arc(16+random()*224,16+random()*224,3+random()*12,0,pi*2);c.fill()
      }
    })
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.setScalar(glazed?2.15:3.7)
    return floorMaterial({map:tex,bumpMap:tex,bumpScale:.0016,roughness:.61,metalness:.28})
  }
  const plate=[ironSheet(false),ironSheet(true)]
  for(const m of [lids,...plate])m.onBeforeCompile=s=>{
    k.shared?.shopLight?.bind(s)
    k.weather?.bind(s,'iron')
    k.night?.ground(s)
  }

  // Chipped joints fracture near the curb. Paint and high-water marks
  // are small isolated transparent patches, never a repeated road tile.
  const faultMap=paint(512,512,c=>{
    c.lineJoin='round'
    c.lineCap='round'
    function crack(x,y,a,n,w){
      const pts=[[x,y]]
      for(let i=0;i<n;i++){
        const theta=a+1.9*(random()-.5)+.32*Math.sin(i*.28)
        const length=3+random()*8
        x+=length*Math.cos(theta);y+=length*Math.sin(theta)
        if(x<9||x>502||y<9||y>502)break
        pts.push([x,y])
        if(n>38&&i>4&&random()<.052)crack(x,y,a+1.75*(random()<.5?-1:1),14+24*random(),w*.65)
      }
      for(const [off,t,col] of [[1.8,w*1.6,'#dbd2c661'],[0,w*2.9,'#332d2635'],[0,w,'#282523ae']]){
        c.strokeStyle=col;c.lineWidth=t;c.beginPath()
        for(const [x,y] of pts)c.lineTo(x,y+off)
        c.stroke()
      }
    }
    crack(9,401,-.53,105,1.37)
  })
  const faults=floorMaterial({map:faultMap,transparent:true,depthWrite:false,roughness:.96})
  const decal=new T.PlaneGeometry()

  const repairs=paint(256,256,c=>{
    c.strokeStyle='#f1a259';c.lineWidth=6;c.shadowBlur=4;c.shadowColor='#ecc082'
    c.beginPath();c.moveTo(9,7);c.lineTo(9,216);c.lineTo(118,218);c.lineTo(118,109)
    c.moveTo(55,51);c.lineTo(56,185);c.moveTo(41,66);c.lineTo(54,48);c.lineTo(76,66)
    c.moveTo(148,48);c.lineTo(229,48);c.moveTo(148,62);c.lineTo(229,62)
    c.stroke()
    c.font='30px monospace';c.fillStyle='#e59c54';c.fillText('12’',139,171)
    c.shadowBlur=0
    for(let i=0;i<8400;i++)c.clearRect(random()*256,random()*256,random()*2,random()*3)
  })
  const locate=floorMaterial({map:repairs,transparent:true,opacity:.62,roughness:.91,depthWrite:false})

  return {street,asphalt,flags,dark,plate,faults,decal,locate,disk,lids,iron,seam,
          settProfile:surface,settNoise:noise,settSlab:slab,settRuns:[]}
}

// Historical material shifts follow the frontages. Modern concrete repairs
// and non-Greene sites are approximated using independently seeded runs.
const granite=[0xfff8ee,0xddd9d5,0xf6efe8,0xe3dacf],blue=[0xb8bbc3,0xbebfc1,0x999fab]
const cement=[0xffffff,0xf9f8f5,0xfaf5f0],curbM=[0xc7c4be,0xa9adae,0xcccac0]
const greeneBlue=new Set([51,53,77,81,83,85,87,89,90,91,96,98,100,102,103,105])
const greeneCement=new Set([43,47,49,70,78,79,101,104,106,107,108,109,110,111,115,117,119,121,122,123,125])
const vaultLights=new Set([37,45,56,75,87,90,114])

window.parts.street=function(k,road={}){
  const {T,box,rod,plane,add}=k
  const {street:name='Greene Street',x:X=0,z:Z=0,ry=0,length:L=145,half:H=7.7,asphalt:A=4.35,stone=true,seed=721858}=road
  // DOT repaired the Wooster granite roadbed. Retain the concrete-heavy
  // sidewalk palette stored with these three blocks. The intersections
  // keep the asphalt crossing mesh. See research/pavementWear.md.
  const paved=stone||name==='Wooster Street'
  if(!(L>0&&A>0&&H>A+.3))return
  const random=k.rng(seed>>>0), c=Math.cos(ry), s=Math.sin(ry)
  if(!roadAssets.has(k))roadAssets.set(k,assets(k))
  k.roadAssets=roadAssets.get(k)
  const {street,asphalt,flags,dark,plate,faults,decal,locate,disk,lids,iron,seam}=roadAssets.get(k)
  const greene=/^Greene( Street| St)?$/i.test(name)
  const hero=greene&&Math.abs(L-145)<.2&&Math.abs(X)+Math.abs(Z)<.1
  const choose=a=>a[Math.floor(random()*a.length)]
  const lots=[]
  for(const b of k.buildings||[]){
    if(!Number.isFinite(b.x+b.z+b.w)||b.w<=0)continue
    const across=(b.x-X)*c-(b.z-Z)*s, station=-(b.x-X)*s-(b.z-Z)*c
    if(Math.abs(Math.abs(across)-H)>.72||station<0||station>L)continue
    const side=across<0?-1:1
    const mat=greene?(greeneBlue.has(b.num)?blue:greeneCement.has(b.num)?cement:granite):null
    lots.push({b,side,station,mat})
  }
  lots.sort((a,b)=>a.station-b.station||a.side-b.side)
  k.group(X,0,Z,ry,()=>{
    const shift=hero?0:random()*238
    const covers=paved?[]:null
    if(paved)k.roadAssets.settRuns.push({x:X,z:Z,c,s,length:L,half:A,shift,covers})
    const geo=new T.PlaneGeometry(A*2,L+6.6,1,paved?2:1)
    const meta=[]
    for(let i=0;i<geo.attributes.position.count;i++){
      const pos=geo.attributes.position
      geo.attributes.uv.setXY(i,pos.getX(i),pos.getY(i)+L/2+shift)
      const reach=paved&&i>=2&&i<4?1+L/2+3.3:1
      meta.push(c*reach,s*reach,hero&&paved?-A:A)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(meta,3))
    add(geo,paved?street:asphalt,new T.Matrix4().makeRotationX(-pi/2).setPosition(0,-.145,-L/2))

    // A single shader draws all flags, including bevels, lips and curbs.
    // The kit copies scratch geometry on submission. Only the outer curb
    // has a deep face. The dark subbase closes all joints.
    const tile=new T.BufferGeometry(), tint=new T.Color(), move=new T.Matrix4()
    const attr=(key,n)=>{const a=new T.BufferAttribute(new Float32Array(12*n),n);tile.setAttribute(key,a);return a}
    const pos=attr('position',3),uv=attr('uv',2),colors=attr('color',3),normal=attr('normal',3)
    const faces=[0,1,2,0,2,3]
    for(let ring=0;ring<8;ring++){
      const a=ring,b=(ring&4)+((ring+1)&3)
      faces.push(b,a,a+4,b,a+4,b+4)
    }
    tile.setIndex(faces)
    function flag(side,offset,w,lo,hi,palette,isCurb){
      const d=hi-lo
      if(d<=.012)return
      const x=side*(A+offset+w/2),r=isCurb?.012:.007
      const y=.0028*(random()-.5),gap=.003+random()*.002
      tint.set(choose(palette))
      const tilt=(random()-.5)*.002
      for(let i=0;i<12;i++){
        const sx=[-1,1,1,-1][i&3],sz=[1,1,-1,-1][i&3]
        const chip=i<4?(isCurb?.009:.004)*chips()**3:0
        const xx=sx*(w/2-gap-(i<4?r:0)-chip), zz=sz*(d/2-gap-(i<4?r:0)-chip)
        const yy=i<4?y+tilt*sz:i<8?y+tilt*sz-r*.57:isCurb?-.16:-.017
        pos.setXYZ(i,xx,yy,zz)
        const f=i<4?0:i<8?.25:.707
        normal.setXYZ(i,sx*f,Math.sqrt(Math.max(0,1.-2*f*f)),sz*f)
        uv.setXY(i,offset+w/2+side*xx,i<4?.03:0)
        colors.setXYZ(i,tint.r,tint.g,tint.b)
      }
      add(tile,flags,move.makeTranslation(x,0,-(lo+hi)*.5))
    }
    function row(side,a,b,offset,w,depth,palette,isCurb=false){
      const n=Math.max(1,Math.round((b-a)/depth))
      for(let i=0,t=a;i<n;i++){
        const next=i===n-1?b:a+(b-a)*(i+1)/n+(random()-.5)*.22
        flag(side,offset,w,t,next,palette,isCurb)
        t=next
      }
    }
    const walkWidth=H-A,chips=k.rng(seed+5351)
    for(const side of [-1,1]){
      box(side*((A+H)*.5+.005),-.095,-L/2,walkWidth-.01,.164,L,dark)
      row(side,0,L,0,.23,1.58,curbM,true)
      const parcels=lots.filter(q=>q.side===side)
      let t=0
      for(let i=0;t<L;i++){
        const lot=parcels[i]
        const next=lot?Math.min(L,Math.max(t,lot.station+lot.b.w/2)):Math.min(L,t+8+random()*12)
        const m=lot?.mat||choose(stone?[granite,blue,granite,cement]:[cement,cement,granite])
        const mid=.23+(walkWidth-.23)*(.49+.062*random())
        row(side,t,next,.23,mid-.23,m===cement?1.6:2.05,m)
        row(side,t,next,mid,walkWidth-mid,m===cement?1.6:1.96,m)
        if(next===t&&!lot)break
        t=next
      }
    }
    // A varied saw cut prevents perfectly circular silhouettes against
    // the rough sett bond, while a smaller cover fits the valve plates.
    const ring=new T.CircleGeometry(1,32), valve=new T.CircleGeometry(1,18)
    const pad=ring.attributes.position,rag=k.rng(3503+seed)
    const turn=new T.Matrix4(),sc=new T.Vector3()
    function cover(x,z,r,y,label){
      const small=r<.2
      if(covers&&!small&&y<-.11)covers.push([X+x*c+z*s,Z-x*s+z*c,r+.049])
      turn.makeRotationY(random()*2*pi).multiply(new T.Matrix4().makeRotationX(-pi/2))
      function layer(geometry,radius,top,material){
        const tf=turn.clone().scale(sc.set(radius,radius,1)).setPosition(x,y+top,z)
        add(geometry,material,tf)
      }
      if(!small)for(let i=0;i<32;i++){
        const a=pi*i/16,R=.973+rag()*.077
        pad.setXY(1+i,R*Math.cos(a),R*Math.sin(a))
        if(!i)pad.setXY(33,R,0)
      }
      layer(small?valve:ring,r+(small?.029:.066),small?.003:.002,seam)
      layer(disk[small?3:label],r+(small?.013:.037),.006,lids)
    }
    if(hero){
      for(const [x,z,r,j] of [[-.5,-7.5,.31,0],[1.7,-20,.36,2],[.4,-42,.35,0],[-2.7,-66,.33,1],[1.255,-76.44,.309,2],[-.56,-87,.36,0],[1.8,-106,.31,2],[.4,-126,.35,0],[-.85,-139,.32,1]])cover(x,z,r,-.145,j)
    }else{
      for(let z=5+random()*6;z<L-4;z+=12+random()*10){
        const j=choose([0,0,1,2])
        cover((random()-.5)*(j?A*1.34:1.64),-z,.31+random()*.064,-.145,j)
      }
    }
    for(const side of [-1,1]){
      for(let n=4+random()*9;n<L-3;n+=15+random()*12)cover(side*(A+.60+random()*.33),-n,.128,0,1)
      const sections=Math.max(1,Math.round(L/50)),inset=Math.min(L*.25,2.1)
      if(L>2.1)for(let i=0;i<=sections;i++){
        const z=-inset-i*(L-2*inset)/sections
        const x=(A-.295)*side
        box(x,-.142,z,.585,.012,.958,seam)
        box(side*(A-.005),-.086,z,.018,.11,.82,seam)
        if(greene)box(side*(A+.015),-.022,z,.086,.029,.879,iron)
        for(const d of [-1,1]){
          box(x+d*.275,-.133,z,.031,.019,.96,iron)
          box(x,-.133,z+.457*d,.54,.019,.041,iron)
          box(side*(A-.014),-.088,z+d*.399,.027,.115,.03,iron)
        }
        for(let j=-7;j<=7;j++)box(x,-.133,z+j*.059,.533,.016,.023,iron)
        box(x,-.132,z,.032,.017,.90,iron)
      }
    }
    if(walkWidth>1.4)for(const {b,side,station} of lots){
      if(greene&&[33,43,53,70,79,81,83,78,84,101].includes(b.num))continue
      if(b.w<3||!greene&&random()>.45)continue
      const span=b.w>10?2:1
      for(let i=0;i<span;i++){
        const x=side*(H-.755),z=-station+(span===1?Math.min(b.w*.25,b.w*.5-1.1):b.w*(i-.5)*.58)
        if(z>-.95||z<.95-L)continue
        const m=plate[+(greene&&vaultLights.has(b.num))]
        box(x,.002,z,1.145,.011,1.80,seam)
        for(const d of [-1,1]){
          const mid=z+d*.438
          box(x,.008,mid,1.107,.014,.853,iron)
          plane(x,.0166,mid,1.056,.814,m,0,-pi/2)
          box(x,.017,mid-d*.31,.157,.006,.044,seam)
          for(const h of [-1,1])box(x+side*.532,.017,mid+.29*h,.052,.029,.11,iron)
        }
      }
    }
    // Broken joints and utility markings. A single decal mesh is shared.
    function decalAt(x,y,z,size,angle,m){
      const tr=new T.Matrix4().makeRotationY(angle)
      tr.multiply(new T.Matrix4().makeRotationX(-pi/2)).scale(sc.set(size,size,1))
      add(decal,m,tr.setPosition(x,y,z))
    }
    for(const side of [-1,1])for(let pos=2+random()*2;pos<L-1.5;pos+=3+4*random()){
      const r=Math.min(.63+.93*random(),walkWidth*.45)
      decalAt(side*(A+walkWidth*(.335+.17*random())),.0038,-pos,r,pi*random(),faults)
    }
    if(hero){
      for(const [x,z] of [[1.86,-62.67],[-1.77,-105.4],[-3.67,-38.8]])decalAt(x,-.143,z,.70,random()*.27,locate)
    }else for(let z=7+random()*25;z<L-5;z+=34+random()*50){
      decalAt((random()-.5)*(A*1.5),-.143,-z,.42+random()*.37,random()*pi,locate)
    }
  })
}
window.parts.street.settCourse=settCourse
window.parts.street.settCuts=settCuts
})()


