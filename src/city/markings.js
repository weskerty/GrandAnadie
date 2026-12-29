'use strict'
// NYC street paint batched to one opaque, shadow-receiving draw per active
// tile. Source records are in global metres. Geometry has no retained images.
window.CityMarkings=function CityMarkings(k){
 const {T}=k,owned=new Map(),{ceil,floor,min,max,sin,cos}=Math
 const extraAtlas=window.CityDrivePaint?.atlas
 const glyphs=k.tex(extraAtlas?768:512,512,c=>{
  c.fillStyle=c.strokeStyle='white'
  // Atlas regions padded for mip filtering.
  c.fillRect(0,0,124,124)
  // W42 turn pockets. The narrow unused strip below the white solid
  // swatch stores both arrows, keeping all pavement paint in one draw.
  c.save()
  c.lineWidth=9
  c.beginPath();c.moveTo(50,249);c.lineTo(50,185)
  c.quadraticCurveTo(50,161,31,161)
  c.lineTo(28,161);c.stroke()
  const head=points=>{
     c.beginPath();for(let [x,y] of points)c.lineTo(x,y)
     c.closePath();c.fill()
  }
  head([[4,161],[33,134],[30,161],[33,188]])
  c.fillRect(89,157,11,92)
  head([[94.5,132],[120,175],[94.5,163],[69,175]])
  c.restore()
  c.save()
  c.textAlign='center';c.textBaseline='middle'
  c.font='900 44px Arial'
  c.translate(191,126)
  c.scale(.79,1.82)
  c.fillText('ONLY',0,-43,149)
  c.fillText('TRUCK',0,0,149)
  c.fillText('BUS',0,43,149)
  c.restore()
  function line(...p){
   c.beginPath()
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.stroke()
  }
  for(let j=0;j<2;j++){
   c.save()
   c.translate(256*j,256)
   c.lineWidth=13
   for(const x of [60,196]){
    c.beginPath();c.ellipse(x,185,37,42,0,0,Math.PI*2);c.stroke()
   }
   line(60,185,98,136,165,136,121,185,60,185)
   line(121,185,88,110)
   line(68,109,107,109)
   line(196,185,153,103,179,103,188,114)
   c.lineWidth=18
   if(j){
    line(38,52,128,24,218,52)
    line(38,84,128,56,218,84)
   }else{
    c.fillRect(117,44,22,46)
    c.beginPath()
    for(const [x,y] of [[128,6],[187,57],[159,57],[128,33],[97,57],[69,57]])c.lineTo(x,y)
    c.closePath();c.fill()
   }
   c.restore()
  }
  extraAtlas?.(c)
  c.translate(384,0)
  c.font='900 90px Arial'
  c.textAlign='center';c.textBaseline='middle'
  c.scale(.88,1.47)
  c.fillText('ONLY',0,43,246);c.fillText('BUS',0,126,246)
 })
 if(extraAtlas&&glyphs?.repeat)glyphs.repeat.x=2/3
 const noise=new Uint8Array(192*192*4)
 let seed=73929
 for(let i=0;i<noise.length;i++)noise[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
 const patina=new T.DataTexture(noise,192,192,T.RGBAFormat)
 patina.wrapS=patina.wrapT=T.RepeatWrapping
 patina.magFilter=T.LinearFilter;patina.minFilter=T.LinearMipmapLinearFilter
 patina.generateMipmaps=patina.needsUpdate=true
 const paint=new T.MeshStandardMaterial({
  vertexColors:true,map:glyphs,alphaTest:.46,depthWrite:false,
  roughness:.69,
  polygonOffset:true,polygonOffsetFactor:-.28,polygonOffsetUnits:-1
 })
 paint.name='Paint / borough road markings'
 paint.customProgramCacheKey=()=>extraAtlas?'cityPaint.14drive':'cityPaint.14'
 // The paint coat and road already overlap in world metres. Bind the
 // same lane survey to both without adding a render pass, texture copy
 // or second shader program. Tile retirement also drops the local coat.
 const surfaced=new WeakMap()
 // Surveyed blocks use clones, so the base material may never have
 // acquired a program. A jump evicting the last clone would otherwise
 // unlink the shared paint shader before the next block can use it.
 let warmPaint=null,closed=false
 const linked=m=>k.renderer?.properties?.get(m)?.currentProgram?.program
 const retire=m=>k.retire?k.retire(m):m.dispose()
 const surveyFields=s=>({
   cpLips:{value:s?.atlas||patina},cpSurvey:{value:s?1:0},cpBasis:{value:s?.grid||new T.Vector4()}
 })
 const withoutSurvey=surveyFields(null)
 function coating(id){
   const survey=k.shared?.roadWorks?.surveys?.get(id)
   if(!survey)return paint
   if(surfaced.has(survey))return surfaced.get(survey)
   const m=paint.clone(),fields=surveyFields(survey)
   m.customProgramCacheKey=paint.customProgramCacheKey
   m.onBeforeCompile=sh=>compile(sh,fields)
   const release=()=>{
     survey.atlas.removeEventListener('dispose',release)
     surfaced.delete(survey)
     // Drop the tile closure and reset the uniform cells shared by all
     // variants. Even a material waiting to retire no longer owns terrain.
     m.onBeforeCompile=paint.onBeforeCompile
     for(const name in withoutSurvey)fields[name].value=withoutSurvey[name].value
     if(!closed&&(!warmPaint||!linked(warmPaint))&&linked(m)){
       // A restored renderer needs a new owner for its own context.
       if(warmPaint)retire(warmPaint)
       warmPaint=m
     }else retire(m)
   }
   survey.atlas.addEventListener('dispose',release)
   surfaced.set(survey,m)
   return m
 }
 paint.onBeforeCompile=sh=>compile(sh,withoutSurvey)
 function compile(sh,fields){
  sh.uniforms.paintWear={value:patina}
  sh.uniforms.paintBed={value:k.shared?.cityAsphalt||patina}
  // CityMarkings is created before CityPavement. Borrow its existing
  // aggregate and noise at compile time, without owning their lifetime.
  const works=k.shared?.roadWorks
  if(works){
    sh.uniforms.cpNoise={value:works.noise}
    Object.assign(sh.uniforms,fields)
    sh.uniforms.paintRelief={value:works.relief}
    sh.uniforms.paintCracks={value:works.foundry}
  }
  const service=works?`
    uniform sampler2D cpNoise,paintRelief,paintCracks,cpLips;
    uniform vec4 cpBasis;
    uniform float cpSurvey;
    vec4 cpCell(vec2 id){return texture2D(cpNoise,(id+.5)/256.,-16.);}
    ${works.source}
  `:''
  sh.vertexShader='varying vec2 asphaltUV;attribute vec4 panel;varying vec4 strip;\n'+sh.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n asphaltUV=position.xz;strip=panel;')
  sh.fragmentShader=service+'varying vec2 asphaltUV;uniform sampler2D paintWear,paintBed;varying vec4 strip;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 wearA=texture2D(paintWear,asphaltUV*.0123);
    vec4 wearB=texture2D(paintWear,asphaltUV*.108);
    vec4 wearC=texture2D(paintWear,asphaltUV*.84);
    mat2 paveGrid=mat2(.998027,.062791,-.062791,.998027);
    vec2 surface=paveGrid*asphaltUV;
    vec3 aggregate=texture2D(paintBed,surface*.314,-.39).rgb;
    vec2 paintBump=vec2(0.);
    float slice=0.,newBinder=0.,collar=0.,split=0.,bridge=0.;
    vec4 pressure=vec4(0.);
    ${works?`
      vec2 gx=dFdx(surface),gy=dFdy(surface);
      float coverage=1.-smoothstep(.075,.247,.51*sqrt(abs(gx.x*gy.y-gx.y*gy.x)));
      paintBump=(texture2D(paintRelief,surface*.314,-.22).xy*2.-1.)*paveGrid;
      if(coverage>.0){
        vec4 grain=texture2D(cpNoise,surface*(2.17/256.));
        vec4 chips=texture2D(cpNoise,surface*(27./256.));
        CpRepair job=cpRestore(surface,gx,gy,grain,chips);
        vec4 groundCloud=texture2D(cpNoise,surface*(.119/256.));
        pressure=cpPressure(asphaltUV,gx*paveGrid,gy*paveGrid,groundCloud,chips,.51*sqrt(abs(gx.x*gy.y-gx.y*gy.x)));
        // Recently cut trenches remove the original stripe. Older work
        // may have been repainted, retaining a split over the sealed rim.
        float late=smoothstep(.373,.741,job.seed.b*.756+job.seed.a*.244);
        slice=job.rim*coverage;
        newBinder=job.fill*coverage*late;
        if(cpDeck(job,asphaltUV,paveGrid)){
          vec2 q=abs(cpPlateCoord(job))-vec2(.9144,1.2192);
          bridge=coverage*(1.-smoothstep(.034,.142,max(q.x,q.y)));
        }
        float halfPx=.52*max(length(gx),length(gy));
        if(halfPx<.088&&job.fill<.98){
          vec4 large=groundCloud;
          vec4 marks=texture2D(cpNoise,(surface*.578+13.)/256.);
          vec4 fines=texture2D(cpNoise,surface*(131./256.));
          vec2 paths=cpBreaks(surface,large,marks,grain,chips,fines);
          vec2 aa=max(vec2(.0008),.54*(abs(gx)+abs(gy)));
          float w=.024+.019*grain.w+.012*(chips.x-.5);
          vec2 width=vec2(w,.68*w);
          vec2 track=(1.-smoothstep(max(vec2(0.),width-aa),width+aa,paths))*min(vec2(1.),width/aa);
          float longitudinal=track.x*smoothstep(.435,.732,.53*large.z+.47*marks.r);
          float lateral=track.y*smoothstep(.532,.764,.38*large.b+.62*marks.g);
          split=max(longitudinal,lateral);
          vec4 net=cpWeb(surface,grain,chips,fines);
          if(net.w<.49){
            float web=texture2D(paintCracks,net.xy).g;
            float crack=smoothstep(.227,.731,web+.196*(chips.w-.5));
            split=max(split,crack*(.57+.43*net.z));
          }
          split*=coverage*(1.-smoothstep(.019,.088,halfPx))*(1.-job.fill);
        }
        if(job.fill>.0&&cpHasLid(job)){
          float radius=.361+.063*job.seed.y;
          float r=length(job.delta)-radius+.037*(chips.g-.5);
          collar=coverage*(1.-smoothstep(-.018,.064,r));
        }
      }
    `:''}
    // Scuff both the paint and its perimeter. Tire paths run along
    // the road, including *across* the bars of each zebra crossing.
    vec2 margin=strip.zw-abs(strip.xy);
    float px=max(fwidth(strip.y),.22*fwidth(strip.x));
    float fine=1.-smoothstep(.025,.129,px);
    float baseU=vMapUv.x*${extraAtlas?'1.5':'1.'};
    bool solid=vMapUv.y>.78&&baseU<.239;
    float crossRoad=solid?(baseU-.117)*400.:strip.y;
    // Paired runs have independent tyre paths but share one coat.
    // Keep a continuous film under the dashed middle line.
    if(solid&&abs(strip.w-1.524)<.0003)margin.y=3.048-abs(crossRoad+1.524);
    if(solid&&abs(strip.w-1.8796)<.00015)margin.y=3.7592-abs(crossRoad-3.7592);
    float edge=min(margin.x,margin.y);
    float border=1.-smoothstep(.0,.038,edge+.018*(wearC.g-.5));
    float age=solid?(vMapUv.y-.823)*8.:.42;
    bool thin=strip.w<.11;
    // Do not repeat the same stain on every 10 cm lane line.
    // All bars in a crossing share a tread phase, but the next block
    // has its own. The world field breaks up repeated arrows and letters.
    vec2 along=thin?vec2(strip.y+wearA.a,asphaltUV.x+asphaltUV.y):
                    solid?vec2(crossRoad,strip.x)+age*vec2(42.73,173.29):asphaltUV;
    vec2 wheel=texture2D(paintWear,along*vec2(.025,.0011)+.42).xy;
    float tread=smoothstep(.48,.752,wheel.x*.67+wheel.y*.33);
    vec4 tracks=texture2D(paintWear,along*vec2(.284,.0067)+.39);
    float streak=tracks.a;
    vec4 swipe=texture2D(paintWear,along*vec2(.0087,.00184)+.315);
    float erosion=dot(vec3(wearA.r,wearB.g,wearC.b),vec3(.27,.36,.37))
                   -.092*border-(.029+.085*streak)*tread-.071*age;
    // Worn thermoplastic exposes aggregate in hairline fissures and
    // interrupted strips. Resolve fine damage only at walking distance.
    float crack=1.-smoothstep(.009,.031,abs(wearB.r+.146*wearC.g-.582));
    float peel=smoothstep(.41,.79,wearA.a+.24*age)*crack;
    float grit=wearC.b-.5;
    erosion-=(.139*peel+.091*border*wearB.b+.074*(streak-.5)*tread)*fine;
    // The thin edge of a worn bar chips in contiguous flakes, leaving
    // the road itself visible. Feather this at medium range.
    float torn=smoothstep(.49,.773,.59*wearB.b+.26*wearC.r+.15*wearA.r);
    float nick=(.005+.026*torn*age)*(wearC.r+wearB.b-.846);
    erosion-=fine*.114*torn*border;
    bool zebra=solid&&strip.w>.148&&strip.w<.156;
    bool stopLine=solid&&strip.z>.301&&strip.z<.308;
    // Roller marks track a pair of wheel paths across the stop bar.
    // A few crossings have a partial second coat, distinct from the
    // utility cuts in the pavement which pass through both layers.
    float renewal=0.,rub=0.,heel=0.,exposed=0.;
    if(zebra||stopLine){
      vec3 job=fract(age*vec3(83.17,123.39,41.71));
      float station=crossRoad+age*11.87;
      // The two tyre paths curve slightly as an axle enters the
      // intersection. Follow an entire stripe, including chipped ends.
      station+=.191*(swipe.b-.5)+strip.x*(.079*job.z-.0395);
      float wheelBand=abs(fract(station/1.524)-.5)*1.524;
      float roller=(1.-smoothstep(.073,.302,wheelBand+.112*(wearA.b-.5)))*(.32+.68*age);
      // Long tyre scuffs are intermittently cut by shorter flakes in
      // the same direction. Keep the wheel phase across adjacent bars.
      float scrub=smoothstep(.326,.758,.67*swipe.r+.33*wheel.y);
      float lift=smoothstep(.517,.766,.372*wheel.x+.318*swipe.g+.31*streak);
      rub=clamp((.69*roller+.39*scrub)*(.41+.528*swipe.a+.361*age),0.,1.);
      erosion-=rub*(.055+.116*streak+.175*lift+.119*(wearB.g-.5));
      erosion-=.137*fine*lift*smoothstep(.284,.761,age);
      // Rubber presses broad grey marks into the film. The narrower
      // tread grooves leave irregular fine runs of surviving beads.
      float hinge=.214+.129*age+.136*(wheel.y-.5);
      float track=1.-smoothstep(.046,hinge+.161+px,wheelBand);
      // Loading is greatest over the mapped traffic lines. A broad
      // grey rubber smear remains around the freshly exposed stone.
      float swept=.55*pressure.x+.33*pressure.y+.23*pressure.w;
      float loaded=swept*(.79+.54*age);
      float rubber=smoothstep(.329,.732,.39*swipe.r+.32*wheel.x+.29*wearA.g);
      float bite=smoothstep(.371,.742,.28*wearB.a+.22*tracks.b+.31*wearA.a+.19*wearC.a);
      float shear=track*(.28+.77*rubber)*(.57+.61*age);
      heel=clamp(shear*(.807+.532*(tracks.g-.5)*fine)+.116*scrub,0.,1.);
      float fleck=smoothstep(.419,.718,.46*wearB.g+.27*wearC.r+.27*wearA.r);
      float broken=bite*smoothstep(.23,.617,.28*wearA.b+.52*age+.2*tracks.x);
      exposed=clamp((.139+.663*heel+.33*border)*broken*(.29+1.13*fleck),0.,1.)*fine;
      erosion-=.137*exposed+.046*heel*(.51+tracks.r);
      diffuseColor.rgb*=max(.323,1.-.243*rub-.126*scrub*age-.342*heel);
      diffuseColor.rgb*=mix(vec3(.948,.945,.936),vec3(.783,.761,.729),.58*age+.42*rubber);
      // Ridges and curls of the thermoplastic still catch light on
      // both sides of the long crescent abraded by each wheel.
      float embedded=loaded*(.64+.41*wheel.y+.37*(streak-.5));
      float tornBand=smoothstep(.391,.726,.36*tracks.b+.34*wearB.g+.18*wheel.x+.12*wearC.r);
      heel=clamp(heel+loaded*.72,0.,1.);
      exposed=clamp(exposed+loaded*tornBand*(.66+.72*age),0.,1.);
      erosion-=.172*embedded+.133*exposed+.047*pressure.z;
      diffuseColor.rgb*=max(.434,1.-embedded*.49-.159*pressure.z);
      float a=crossRoad-8.6*(job.x-.5);
      float b=strip.x-(job.y-.5)*1.96-.086*a;
      vec2 extent=vec2(.48+job.z*1.28,.103+.377*job.x);
      vec2 cut=abs(vec2(a,b))-extent;
      float seam=max(cut.x,cut.y)+.047*(wearB.r-.5)+.016*grit;
      float repair=1.-smoothstep(-.018,.022+px*.75,seam);
      if(job.y<.24){
        renewal=repair*.75;
        erosion=mix(erosion,.55,renewal);
        exposed*=1.-renewal;
      }
    }
    // The colored surface wears in long bands. Bus tires leave a pair
    // of broad paths while bikes and curb grit abrade a narrower strip.
    // Keep the glyphs and white rails on the same fitted triangles.
    bool red=diffuseColor.r>1.9*diffuseColor.g&&diffuseColor.b>.37*diffuseColor.g;
    bool green=diffuseColor.g>1.36*diffuseColor.r;
    bool stencil=!solid&&strip.z>3.1&&strip.w>.96;
    if((solid&&strip.w>.297&&(red||green))||stencil){
      // The aggregate under a coating is the very same scan as the
      // adjoining road, at the same metre scale and in the same phase.
      float stone=clamp(aggregate.g-.221,-.164,.213);
      float lane=strip.y+.206*(wearA.g-.5)+.047*(wearB.b-.5);
      float tire=green?abs(lane-.19*(wearA.r-.5)):abs(abs(lane)-.855);
      float track=1.-smoothstep(.072,.396+px,tire);
      float gritLoss=smoothstep(.4,.728,.34*wearA.r+.375*wearB.r+.285*wearC.r-.46*stone);
      if(stencil){
        // Buses run down the lettering as well as the red panels.
        erosion-=track*(.097+.296*gritLoss)*(.52+.67*fine);
        erosion-=.075*pressure.x*gritLoss;
        diffuseColor.rgb*=.952+stone*.68-.185*track;
      }else{
        float shoulder=1.-smoothstep(.017,.31+px,margin.y+.174*(wearA.a-.5));
        float traffic=.47+.396*age+.235*wheel.y;
        float abrasion=traffic*(track*(.542+.37*wheel.x+.31*streak)+.62*shoulder);
        float lift=abrasion*(.422+.679*gritLoss)+.242*age;
        vec3 road=aggregate*vec3(.437,.454,.476)*(.853+.244*wearA.b+.44*grit);
        // Aggregate exposed through a chipped coat, chalky film in
        // the centre and a little rubber embedded in each wheel path.
        float chalk=smoothstep(.24,.78,.63*wearA.a+.37*wearB.g);
        float rubber=track*smoothstep(.41,.724,.587*wheel.x+.413*streak);
        diffuseColor.rgb+=vec3(.047,.042,.035)*chalk*(.405+.62*age);
        diffuseColor.rgb*=1.+.157*(wheel.x-.5)+fine*.186*(streak-.5)+stone*1.43;
        diffuseColor.rgb=mix(diffuseColor.rgb,road,clamp(lift,0.,.936))*(1.-.248*rubber);
        rub=track*(.51+.437*gritLoss);
        float grey=dot(diffuseColor.rgb,vec3(.223,.669,.108));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grey)*.89,(green?.19:.105)+.114*age);
        float faded=smoothstep(.427,.749,.47*swipe.g+.29*wearA.g+.24*wearB.r);
        diffuseColor.rgb*=mix(vec3(1.),green?vec3(.893,.795,.731):vec3(.958,.934,.852),.58+.42*age);
        diffuseColor.rgb*=1.-(.106+.154*age)*faded;
        erosion+=.09-.244*abrasion*gritLoss-.061*shoulder;
        // Curb lanes age in long streaks. Preserve fragments of the
        // original paint between the treads instead of grading through
        // a solid grey haze. A rough film breaks into larger flakes.
        float friction=clamp(track*(.58+.34*streak+.42*wearA.a)+.22*pressure.y,0.,1.);
        float peelBand=smoothstep(.431,.763,.29*tracks.g+.32*swipe.a+.24*wearB.r+.15*wearC.g);
        float fragment=friction*(.343+.65*age+.463*peelBand)*(.57+.75*gritLoss);
        erosion-=.256*fragment+.217*shoulder*gritLoss;
        diffuseColor.rgb*=mix(vec3(1.),green?vec3(.851,.908,.868):vec3(1.085,.834,.834),.44+.46*chalk);
        diffuseColor.rgb*=1.-.273*fragment;
        peel*=.703;
      }
    }
    if(thin){
      // The exposed edge on a narrow guide wears in irregular runs.
      // Avoid a uniformly ruler-straight white line over older binder.
      float bite=smoothstep(.471,.727,.38*wearA.g+.33*wearB.r+.29*wearC.b);
      erosion-=fine*(.115*bite+.074*border+.117*pressure.x+.052*age);
      erosion-=.056*pressure.y;
      diffuseColor.rgb*=1.-.19*pressure.x-.22*age*bite;
    }
    float refit=max(newBinder,collar);
    float asphaltLoss=refit*(.524+.268*wearA.g)+slice*(.12+.223*wearB.r);
    // A new film can bridge a narrow split until it opens again.
    // Wear exposes the seal through older coats without painting
    // duplicate fracture lines or moving the fitted triangles.
    split*=clamp(.272+.814*age+.218*(wearB.a-.5)-.368*renewal,0.,1.);
    erosion-=asphaltLoss+.438*split;
    // A thin thermoplastic coat stands proud of the aggregate. Resolve
    // its rolled edge and flakes in metres on the actual pitched road.
    // Differentiate before alpha rejection, including on clipped panels.
    float toe=smoothstep(-.002,.009,edge-nick);
    float coatDepth=(.00183-.00045*age)*toe*smoothstep(.113,.321,erosion);
    coatDepth*=fine*(1.-.63*exposed);
    vec2 coatX=dFdx(asphaltUV),coatY=dFdy(asphaltUV);
    float coatDet=coatX.x*coatY.y-coatX.y*coatY.x;
    vec2 coatLip=(dFdy(coatDepth)*coatX.yx-dFdx(coatDepth)*coatY.yx)*vec2(1.,-1.);
    coatLip*=sign(coatDet)/max(.00000062,abs(coatDet));
    if(bridge>.52||erosion<.122||(fine>.53&&edge<nick))discard;
    float scuff=mix(.191,1.021,smoothstep(.113,.432,erosion));
    float bead=1.+fine*(grit*.196-.275*peel+.045*border);
    float coat=.691+.169*wearA.b+.182*wearB.b+.134*wearC.r-.107*age;
    // Thin strokes are subpixel above the trees. Let MSAA average
    // intact paint instead of adding a second subpixel erosion pattern.
    float weight=thin?mix(.852,scuff*bead*coat,fine):scuff*bead*coat;
    diffuseColor.rgb*=mix(weight,1.051+.1*grit,renewal)*(zebra?1.013-.154*age:.921);
    diffuseColor.rgb*=clamp(1.+(aggregate.g-.206)*.967-.192*slice,.68,1.283);
    diffuseColor.rgb*=1.-.191*fine*(1.-toe)-.656*split;
    diffuseColor.rgb=mix(diffuseColor.rgb,aggregate*vec3(.421,.457,.496),exposed*.714);
    diffuseColor.rgb+=vec3(.028,.022,.016)*tread*(1.-scuff);
  `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(.692+.109*age+.1*(wearA.g-.5)+.119*(1.-scuff)-.115*rub
                         -.071*heel-.108*fine*(1.-toe)+.143*exposed,.427,.929);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 coatSlope=paintBump*(.58+.245*age-.18*rub+.226*exposed)+.076*(wearC.gb-.5)*fine;
    coatSlope+=clamp(coatLip,vec2(-.23),vec2(.23));
    normal=normalize(normal+mat3(viewMatrix)*vec3(coatSlope.x,0.,coatSlope.y));
  `)
  k.shared?.shopLight?.bind(sh)
  k.weather?.bind(sh,'paint')
  k.night?.ground(sh,'paint')
 }
 const colors=[0xe0e0d9,0xf4b12a,0x63a48f,0xa75750,0x769889,0x6b9586,0x819889].map(c=>new T.Color(c))
 const dispose=g=>{
  const prev=owned.get(g)
  if(prev){g.remove(prev);prev.geometry.dispose();owned.delete(g)}
 }
 // Washington Heights busway. The city lane feed misses its short
 // red end panels. Keep the double yellow, stop bars and crosswalks
 // in the survey. Assign each panel to its own 160 m parent cell.
 const busway=new Map()
 const key=(x,z)=>Math.floor(x/160)*4096+Math.floor(z/160)
 const nodes=[[-2968.5,-14915],[-2892.8,-14920.2],[-2774,-14927.9],[-2639.9,-14936.5],[-2499.8,-14945]]
 for(let i=1;i<nodes.length;i++){
   const [x,z]=nodes[i-1],[X,Z]=nodes[i]
   const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len
   for(let sign of i===1?[1]:[-1,1]){
     for(let d of [26,len-26]){
       const a=x+u*d-v*2.15*sign,b=z+v*d+u*2.15*sign,id=key(a,b)
       if(!busway.has(id))busway.set(id,[])
       busway.get(id).push([a,b,8,Math.round(1e4*Math.atan2(sign*u,-sign*v)),1730,354,0])
     }
   }
 }
 // 42nd Street, Eighth to Lexington Avenue. OTI 2024 resolves
 // the red sections, offset bus lanes and a crossing missing from the
 // block centreline model. Work in the Grand Central survey frame.
 const w42=new Map()
 ;(()=>{
    const X=-83.56285855,Z=-3912.32478862,A=.06274657314,C=cos(A),S=sin(A)
    const paint=(u,v,l,w,dir=1,color=0,glyph=0,skew=0,type=11)=>{
       const x=X+C*u+S*v,z=Z-S*u+C*v,id=key(x,z)
       const bearing=dir*Math.PI*.5-A+skew
       if(!w42.has(id))w42.set(id,[])
       w42.get(id).push([x,z,type,bearing*1e4,l*100,w*100,type===10?null:[color,glyph]])
    }
    const segment=(u,U,v,V=v,w=.132,color=0)=>{
       const n=ceil(Math.hypot(U-u,V-v)/53),a=Math.atan2(V-v,U-u)
       for(let j=0;j<n;j++){
          const t=(j+.5)/n
          paint(u+(U-u)*t,v+(V-v)*t,Math.hypot(U-u,V-v)/n,w,1,color,0,a)
       }
    }
    // Submit the pigment before its lettering. Split at a gap in the
    // stencils so every white legend shares the parent tile of its red.
    const lane=(u,U,v,w)=>paint(.5*(u+U),v,U-u,w,1,3)
    lane(-605.92,-561.5,81.93,3.33)
    lane(-561.5,-515.33,81.93,3.33)
    lane(-747,-722,82.45,3.59)
    lane(-722,-643,82.45,3.59)
    lane(-747,-722,72.37,3.37)
    lane(-722,-640,72.37,3.37)
    // New 42 and the theater marquees. DDC documents extra-wide
    // bus lanes on both curbs. Leave the hatches and stop lines
    // unobscured at the short mid-block pedestrian signal.
    lane(-1152.23,-1041.61,70.83,4.116)
    lane(-1028.56,-911.63,70.83,4.116)
    lane(-1152.23,-1047.62,81.74,4.126)
    lane(-1034.19,-911.63,81.74,4.126)
    segment(-1152.23,-1041.61,73.015)
    segment(-1028.56,-911.63,73.015)
    segment(-1152.23,-1047.62,79.557)
    segment(-1034.19,-911.63,79.557)
    for(let d of [-.117,.117]){
       segment(-1152.23,-1041.67,76.18+d,76.18+d,.122,1)
       segment(-1034.25,-911.63,76.18+d,76.18+d,.122,1)
    }
    paint(-1038,76.356,6.79,15.25,1,0,0,0,10)
    paint(-1047.11,80.224,.6096,7.56)
    paint(-1029.06,72.455,.6096,7.02)
    for(const u of [-1131.44,-1093.42,-1053.01,-1000.2,-961.33,-918.87])paint(u,70.83,7.372,2.293,-1,0,3)
    for(const u of [-1145.42,-1102.54,-1057.41,-1022.45,-971.1,-925.29])paint(u,81.74,7.372,2.293,1,0,3)
    // Main park frontage and the far-side bus turn-out at Fifth.
    for(const [lo,hi] of [[-605.85,-468.25],[-452.97,-326.78]]){
       segment(lo,hi,80.081)
    }
    for(const [lo,hi] of [[-605.86,-464.42],[-443.04,-326.84]]){
       segment(lo,hi,69.975,69.975,.104)
       segment(lo,hi,73.397)
    }
    // Double yellow and stop bars stop short of the pedestrian bars.
    for(const d of [-.117,.117]){
       segment(-605.9,-464.53,76.727+d,76.727+d,.122,1)
       segment(-453.5,-326.77,76.727+d,76.727+d,.122,1)
       segment(-826.19,-755.22,77.081+d,77.081+d,.122,1)
       segment(-755.22,-735.39,77.081+d,76.79+d,.122,1)
       segment(-735.39,-639.4,76.79+d,76.79+d,.122,1)
    }
    paint(-459,76.312,9.84,14.62,1,0,0,0,10)
    paint(-467.79,80.349,.6096,6.74)
    paint(-443.57,73.317,.6096,6.22)
    // Two westbound turn pockets approaching Seventh. The taper
    // displaces one solid line. The outside line meets the parking bay.
    segment(-826.18,-773.7,74.017)
    segment(-773.7,-745.32,74.017,74.16)
    segment(-745.32,-639.4,74.16)
    segment(-826.18,-791.74,71.049)
    segment(-791.74,-745.32,71.049,70.591)
    segment(-745.32,-639.4,70.591,70.591,.104)
    segment(-826.18,-639.39,80.475)
    for(let u=-823.14;u< -754.82;u+=4.24){
       const end=71.08-.0095*max(0,u+791.74)
       segment(u,u+1.942,end-.19,68.41,.194)
    }
    for(let u of [-819.04,-801.84]){
       for(let [v,g] of [[72.537,7],[75.475,6]]){
          paint(u,v,2.984,1.132,-1,0,g)
          paint(u+3.73,v,2.478,2.183,-1,0,5)
       }
    }
    for(const u of [-598.5,-539.7,-479.03,-444.47,-366.91])paint(u,81.946,7.372,2.293,1,0,3)
    for(const u of [-590.59,-529.32,-473.49,-433.42,-382.19,-336.49])paint(u,71.704,7.372,2.293,-1,0,3)
    for(const u of [-733.21,-688.85,-646.45])paint(u,72.37,7.372,2.293,-1,0,3)
    for(const u of [-735.79,-685.43,-649.69])paint(u,82.32,7.372,2.293,1,0,3)
    // Fifth to Madison. A reversible series of arrows here would
    // suggest a through lane. These are opposed left-turn pockets
    // for buses, divided at the taper between two solid yellows.
    // Keep a legend and its pigment in one draw, even at tile seams.
    function red(lo,hi,v,width,dir,letters,arrows=[]){
       const center=.5*(lo+hi),x=X+C*center+S*v,z=Z-S*center+C*v,id=key(x,z)
       const angle=(dir*Math.PI*.5-A)*1e4
       const glyphs=letters.map(u=>[(u-center)*dir,0,6.84,2.217,0,3])
       for(const u of arrows)glyphs.push([(u-center)*dir,0,3.264,1.456,0,6])
       if(!w42.has(id))w42.set(id,[])
       w42.get(id).push([x,z,14,angle,(hi-lo)*100,width*100,glyphs])
    }
    const double=(a,b,v,w=v)=>{
       for(const s of [-.106,.106])segment(a,b,v+s,w+s,.114,1)
    }
    const bar=(u,v,w)=>paint(u,v,.6096,w)
    red(-294.17,-232.6,69.937,3.138,-1,[-285.47])
    red(-232.6,-168.38,69.937,3.138,-1,[-180.85])
    red(-296.38,-231.71,82.744,3.205,1,[-287.21])
    red(-231.71,-170.29,82.744,3.205,1,[-180.32])
    segment(-294.17,-168.38,71.585)
    segment(-296.38,-170.29,81.052)
    red(-294.17,-261.94,76.23,2.834,-1,[-285.63,-268.14],[-291.12,-273.63])
    red(-248.87,-210.51,76.23,2.834,1,[-243.44,-223.84],[-237.62,-218.02])
    red(-210.51,-170.29,76.23,2.834,1,[-200.83,-179.27],[-195.01,-173.45])
    segment(-294.17,-261.94,74.697)
    segment(-248.87,-170.29,77.747)
    double(-296.38,-261.94,77.846)
    double(-261.94,-248.87,77.846,74.618)
    double(-248.87,-168.38,74.618)
    bar(-294.7,72.945,9.31)
    bar(-169.82,79.584,9.486)
    // Wide painted median approaching Madison. The oblique bars
    // terminate on the inner edge of the two solid yellow rails.
    red(-141.05,-76.94,69.742,3.308,-1,[-133.06,-88.13])
    red(-142.79,-80.5,83.238,3.366,1,[-134.92,-89.81])
    segment(-141.05,-76.94,71.485)
    segment(-142.79,-80.5,81.462)
    for(const v of [74.693,77.921])segment(-141.05,-76.94,v,v,.141,1)
    for(let i=0;i<16;i++){
       const u=-140.72+i*3.998
       segment(u,u+2.232,74.826,77.788,.187,1)
    }
    bar(-141.53,71.306,6.291)
    bar(-80.04,81.56,6.826)
    // Vanderbilt Plaza to the viaduct. Preserve the 20.5 m clear
    // pedestrian arm, including the set-back westbound stop line.
    red(-52.76,-8.24,71.588,3.138,-1,[-45.02,-18.77])
    red(-55.55,-13.12,83.24,3.336,1,[-48.24,-21.39])
    segment(-52.76,-8.24,69.932)
    segment(-52.76,-8.24,73.245)
    segment(-55.55,-13.12,81.49)
    double(-55.55,-8.24,76.93)
    bar(-53.22,72.477,8.369)
    bar(-12.67,81.087,7.852)
    // Hotel pickup strip and the offset westbound M42. Leave an
    // unpainted gap for the Park Avenue turning arc at Depew Place.
    red(14.6,48.06,71.588,3.138,-1,[22.43])
    red(61.85,101.61,71.588,3.138,-1,[70.09])
    red(101.61,143.78,71.588,3.138,-1,[132.26])
    for(const [a,b] of [[14.6,48.06],[61.85,143.78]]){
       segment(a,b,69.932)
       segment(a,b,73.245)
    }
    red(11.37,73.62,83.24,3.336,1,[20.74,58.96])
    red(73.62,142.14,83.24,3.336,1,[94.09,132.34])
    segment(11.37,142.14,81.49)
    double(11.37,48.06,76.93)
    double(67.27,143.78,76.93,76.436)
    bar(14.14,72.498,8.31)
    bar(142.61,80.839,8.2)
    for(const u of [119.45,137.22]){
       paint(u,78.982,2.962,1.354,1,0,7)
       paint(u-3.624,78.982,2.614,2.247,1,0,5)
    }
 })()
 function bryantRows(rows,add){
    const C=.99803207957,S=.06270540765
    return rows.filter(([x,z,type,angle])=>{
       if(type!==1&&type!==2&&type!==3&&type!==7)return true
       const v=(x+83.56285855)*S+(z+3912.32478862)*C
       const u=(x+83.56285855)*C-(z+3912.32478862)*S
       if(u> -295.1&&u<143.1&&v>67&&v<85.25&&Math.abs(sin(angle*.0001))>.98)return false
       if(type===1||v<69.7||v>82.5)return true
       if(u> -1131&&u< -911&&(type===7||type===2))return false
       if(type===7||v<71.9||v>79.2)return true
       return !((u> -802&&u< -663)||(u> -580&&u< -352))
    }).concat(add)
 }
 // Fifth beside the Met. The original lane graph has two through
 // lanes. The photo also shows parallel pickup strips, interrupted
 // breaks beside the bus platforms and solid channel lines approaching
 // the transverse. Place each block as one set of fitted rectangles.
 const museum=[
   // The morning curb lane runs north from the E94 stop bar.
   // Three adjoining sections past the park wall form a single run
   // between E101 and E98. A zero width keeps those joints unbarred.
   [-5378,-5392.24,-5362.27,'bus',-309.47,12.18,-315.563],
   [-5327,-5341.32,-5282.68,'bus',-309.44,12.79,-315.549],
   [-5232,-5262.25,-5201.61,'bus',-309.63,12.91,-315.923],
   [-5152,-5182.10,-5121.85,'bus',-309.57,13.12,-316.048],
   [-5060,-5090.45,-5030.47,'bus',-309.51,13.05,-316.004],
   [-4980,-5010.17,-4951.24,'bus',-309.52,12.91,-315.883],
   [-4900,-4930.10,-4871.16,'bus',-309.52,12.97,-315.892],
   [-4821,-4851.97,-4791.06,'bus',-309.52,12.94,-315.916],
   [-4730,-4770.85,-4710.92,'bus',-309.44,12.88,-315.821],
   [-4656,-4690.37,-4622.67,'bus',-309.43,0,-315.751],
   [-4600,-4622.67,-4534.25,'bus',-309.43,0,-315.751],
   [-4503,-4534.25,-4471.66,'bus',-309.43,12.86,-315.751],
   [-4432,-4451.44,-4392.82,'bus',-309.57,10.633,-315.968],
   [-4356,-4371.01,-4311.88,'bus',-309.48,11.932,-315.951],
   [-4250,-4281.50,-4220.20,'bus',-309.59,13.01,-316.012],
   [-4171,-4201.03,-4140.56,'bus',-309.51,12.94,-315.829],
   // Fifth Avenue, 94th to 83rd Street. Orthophoto station, first
   // stroke, stop bar, west-edge treatment, centre and painted span.
   // The two through channels curve slightly south of Carnegie Hill.
   [-4106,-4120.69,-4062.03,'stop',-309.51,12.52],
   [-4011,-4040.84,-3981.45,'solid',-309.54,12.58],
   [-3930,-3961.48,-3900.86,'stop',-309.71,12.78],
   [-3852,-3881.91,-3823.48,'turn',-309.98,12.71],
   [-3770,-3799.23,-3742.91,'stop',-309.81,12.82],
   [-3692,-3722.44,-3662.85,'solid',-309.62,12.61],
   [-3613,-3643.51,-3583.30,'solid',-309.61,12.74],
   [-3532,-3562.48,-3502.53,'stop',-309.51,12.62],
   [-3442,-3472.01,-3412.39,'turn',-309.43,12.38],
   [-3361,-3388.29,-3334.26,'near',-309.74,12.63],
   [-3279,-3310.61,-3249.35,'solid',-309.71,12.72],
   [-3198,-3227.29,-3168.32,0],
   [-3118,-3148.72,-3088.12,1],
   [-3040,-3068.01,-3007.54,2],
   [-2957,-2987.86,-2930.03,3],
   [-2870,-2896.26,-2834.48,4]
 ]
 const museumRules=new Map()
 for(const [anchor,a,b,i,station=-309.68,span=i===3?12.794:13.196,curb] of museum){
   const mid=(a+b)*.5,C=.99803207957,S=.06270540765
   const stripes=[]
   function line(u,lo,hi,w=.119){
     if(hi-lo>.18)stripes.push([.5*(lo+hi)-mid,station-u,hi-lo,w])
   }
   function dashes(u,lo,hi,phase=0,pitch=12.192,l=3.048,w=.114){
     for(let v=lo+phase;v<hi;v+=pitch)line(u,v,min(hi,v+l),w)
   }
   const tail=span?b-.427:b,stop=i===3||i==='turn'?tail-9.812:tail
   dashes(station,a,stop,2.076)
   if(stop<tail)line(station,stop,tail)
   const east=station+3.303,west=station-3.342
   if(i==='bus'){
     // Keep the resin and both stencils in the same paint batch as
     // the outer rule. No separate decals at the junctions.
     const width=3.048,u=station-curb-width*.5
     stripes.push([(a+tail)*.5-mid,u,tail-a,width,3])
     line(curb+width,a,tail,.163)
     line(east,a,tail)
     if(tail-a>39){
       stripes.push([a+7.52-mid,u,7.412,2.287,0,3])
       stripes.push([tail-6.85-mid,u,7.412,2.287,0,3])
     }else stripes.push([tail-7.25-mid,u,7.412,2.287,0,3])
   }else if(typeof i==='string'){
     line(east,a,tail)
     if(i==='stop'){
       dashes(west,a,a+28.7,.49,3.664,1.232,.131)
       line(west,a+28.7,tail)
     }else if(i==='near'){
       line(west,a,tail-29.46)
       dashes(west,tail-29.46,tail,.48,3.664,1.232,.131)
     }else if(i==='turn'){
       dashes(west,a,stop,.92,3.658,1.229,.128)
       line(west,stop,tail)
     }else line(west,a,tail)
   }else if(i===3){
     // A broken outside line tightens to a solid bar for the turn.
     dashes(east,a,stop,.44,3.66,1.153,.143)
     line(east,stop,tail)
     dashes(west,a+15.24,stop,.41)
     line(west,stop,tail)
   }else{
     // Leave the two active stop zones clear at 80th and 79th.
     const pause=i===1?39.632:i===2?35.86:i===4?15.615:0
     if(pause){
       if(i!==4)line(east,a,a+pause)
       dashes(east,a+pause,tail,.27,3.654,1.124,.127)
     }else line(east,a,tail)
     if(i===2||i===4){
       dashes(west,a,a+27.4,1.91,4.266,1.246,.128)
       line(west,a+27.4,tail)
     }else dashes(west,a,tail,2.076)
   }
   // End the lines before the upstream edge of the stop bar.
   if(span)stripes.push([b-mid,curb?station-curb-span*.5:0,.6096,span])
   museumRules.set(anchor,[-83.56285855+C*station+S*mid,-3912.32478862-S*station+C*mid,
      15,(Math.PI-.06274657314)*1e4,(b-a)*100,1320,stripes])
 }
 // 79 Street Transverse approaching Fifth. Two through arrows, a
 // right turn, paired rumble strips and the western edge of the island
 // follow the 2024 orthophoto. Surveyed road width changes on the bend.
 function metApproach(out){
   // X, north curb, north and south edges of the raised divider,
   // then the two eastbound separators. Station ends keep the same
   // world X on each side of a stripe to avoid overlapping its neighbour.
   const sections=[
     [-629.014,-6808.166,-6802.083,-6800.09,-6796.867,-6793.636],
     [-624,-6807.48,-6801.33,-6799.42,-6796.123,-6792.827],
     [-618,-6806.67,-6800.52,-6798.61,-6795.297,-6791.983],
     [-612,-6806.07,-6799.9,-6797.8,-6794.54,-6791.28],
     [-606,-6805.66,-6799.29,-6797.05,-6793.88,-6790.71],
     [-600,-6805.44,-6798.83,-6796.5,-6793.357,-6790.213],
     [-595.824,-6805.42,-6798.64,-6796.25,-6793.09,-6789.923]
   ]
   for(let j=1;j<sections.length;j++){
     const a=sections[j-1],b=sections[j],dx=b[0]-a[0]
     for(let n=1;n<=5;n++){
       const offset=n===1?.236:n===2?-.165:n===3?.165:0
       const dz=b[n]-a[n],L=Math.hypot(dx,dz),m=dz/dx,yellow=n===2||n===3
       out.push([a[0]+dx*.5,a[n]+dz*.5+offset,11,Math.atan2(dx,-dz)*1e4,L*100,
         yellow?10.8:12.8,[yellow?1:0,0],{miter:[m,m]}])
     }
   }
   for(const [x,z,slope] of [[-618.51,-6793.695,.135],[-600.321,-6791.802,.078]]){
     const theta=Math.atan(slope),angle=(Math.PI*.5+theta)*1e4
     for(let i=-1;i<=1;i++){
       const d=i*3.175
       out.push([x-sin(theta)*d,z+cos(theta)*d,11,angle,3.216*100,146,[0,i===1?8:7]])
     }
   }
   for(const [x,z,slope] of [[-624.747,-6794.574,.15],[-606.312,-6792.319,.092]]){
     const bars=[]
     for(let i=-1;i<=1;i++)for(let n=-3;n<=3;n++)
       bars.push([n*.312,i*3.175,.137,2.788])
     out.push([x,z,15,(Math.PI*.5+Math.atan(slope))*1e4,210,916,bars])
   }
 }
 // East 84th, where the M86 exits the park. Use the same curved
 // centreline as the coaches. Every adjoining piece is clipped to
 // its station to keep the two edges flush across the survey tiles.
 const e84=window.CityTransverse?.east84
 if(e84){
   const {x,z,yaw,centre,slope}=e84,dx=sin(yaw),dz=-cos(yaw)
   const point=(s,v)=>[x+dx*s-dz*v,z+dz*s+dx*v]
   function add(row){
     const id=key(row[0],row[1])
     let part=busway.get(id)
     if(!part)busway.set(id,part=[])
     part.push(row)
   }
   function band(a,b,offset,width,tone){
     const y=centre(a),h=centre(b),s=(h-y)/(b-a)
     const len=Math.hypot(b-a,h-y)
     add([...point((a+b)*.5,(y+h)*.5+offset),9,(yaw+Math.atan(s))*1e4,len*100,width*(b-a)/len*100,tone,{miter:[s,s]}])
   }
   const start=-70.48,end=-.337
   for(let a=start;a<end;a+=5.84){
     const b=min(a+5.84,end)
     band(a,b,0,2.959,3)
     for(const d of [-1,1])band(a,b,d*1.56,.161,0)
   }
   for(const s of [-60.04,-35.62,-11.17]){
     const heading=(yaw+Math.atan(slope(s)))*1e4
     add([...point(s,centre(s)),11,heading,728,235,[0,3]])
     for(const d of [-1,1])add([...point(s,centre(s)+d*3.111),11,heading,321.6,146,[0,d>0?8:7]])
   }
   add([...point(.04,.518),9,yaw*1e4,60.96,919.4,0])
   // The other arm enters at 85th. Its broken divider follows
   // the curve west to the beginning of the two-way street.
   const A=.06274657314,C=cos(A),S=sin(A)
   const north=(u,v)=>[-83.56285855+C*u+S*v,-3912.32478862-S*u+C*v]
   const dash=[[-328.14,-3398.31],[-340.25,-3397.92],[-352.42,-3397.12],
     [-364.58,-3396.11],[-376.71,-3395.06],[-388.85,-3394.02],[-400.89,-3392.86]]
   for(let i=0;i<dash.length;i++){
     const [u,v]=dash[i],[a,b]=dash[max(0,i-1)],[c,d]=dash[min(i+1,dash.length-1)]
     const theta=Math.atan2(c-a,b-d)-A
     add([...north(u,v),9,theta*1e4,304.8,11.43,0])
     if(i===5)for(const side of [-1,1])add([...north(u-3.17,v+.277+side*1.727),11,theta*1e4,321.6,146,[0,7]])
   }
 }
 function museumRows(rows){
    const out=[]
    for(const row of rows){
       const [x,z,type]=row
       if(row[7]?.refuge)metApproach(out)
       if(type===7&&z< -8200&&z> -8290&&x< -666&&x> -675){
         // OTI connects the three isolated red tables at E96–98.
         const u=(x+83.56285855)*.99803207957-(z+3912.32478862)*.06270540765
         if(u> -315&&u< -314)continue
       }
       if(type===0||type===1||type===3){
         const u=(x+83.56285855)*.99803207957-(z+3912.32478862)*.06270540765
         const v=(x+83.56285855)*.06270540765+(z+3912.32478862)*.99803207957
         // The two old dashed centre lines would cut across the red
         // queue lane and duplicate the western entrance divider.
         if(e84&&type===3&&u> -361&&u< -355&&v> -3400&&v< -3340)continue
         if(e84&&u< -318&&u> -325){
           if(type===1&&Math.abs(v+3327.4)<.1)continue
           if(type===0&&(row[7]?.mouth86||Math.abs(v+3326.19)<.1||Math.abs(v+3400.63)<.1)){
             // The flared mouths carry long stripes at separate
             // angles. Each crossing keeps a protected walk line
             // between the actual pair of ramp landings.
             const exit=v> -3360,stripes=[]
             for(let i=-5;i<=5;i++)stripes.push([0,i*.799,exit?10.84:8.24,.3048])
             const {x:X,z:Z,yaw}=e84,dx=sin(yaw),dz=-cos(yaw)
             const origin=exit?[X+dx*9.15-dz*.409,Z+dz*9.15+dx*.409]:
               [-83.56285855-.99803207957*321.27-.06270540765*3399.89,
                -3912.32478862+.06270540765*321.27-.99803207957*3399.89]
             out.push([...origin,15,(exit?yaw:-Math.PI*.5-.06274657)*1e4,1084,829,stripes])
             continue
           }
         }
         if(u> -311.49&&u< -309.04&&v> -5395&&v< -4135){
           if(type===1)continue
           if(type===3){
             const replacement=museumRules.get(Math.round(v))
             if(replacement)out.push(replacement)
             continue
           }
         }
         if(u> -311.09&&u< -309.18&&v> -4107&&v< -2833){
           const anchor=Math.round(v)
           if(type===1)continue
           // Two extra CSCL chords on the 94th Street block and the
           // split frontage at the museum share one lane stripe.
           if(type===3&&(anchor===-4085||anchor===-4069||anchor===-3011))continue
           const replacement=type===3&&museumRules.get(anchor)
           if(replacement){out.push(replacement);continue}
         }
       }
       out.push(row)
    }
    return out
 }
 // Fifth Avenue, Central Park to 34th. The bus-lane feed has a single
 // centreline for each block even where the 2024 OTI survey shows two
 // painted channels. Keep the existing curved bearing and relief cuts.
 // Stations follow the Grand Central frame above. A third value marks
 // the end of a dotted section at the start of the block. The records
 // split at intermediate CSCL nodes still share one lettering phase.
 const fifth=[
   [-1361,-1313],[-1280,-1230],[-1204,-1146,31],[-1112,-1055],
   [-1032,-976,29],[-952,-896],[-873,-816,32],[-793,-737],
   [-713,-658],[-634,-578,32],[-554,-499,30],[-475,-418],
   [-396,-340,31],[-316,-260],[-236,-181],[-157,-100,32],
   [-78,-21],[1,61,34],[92,149],[172,226,28],
   [251,306],[331,384],[408,463,31],[487,541],
   [565,620,31],[643,701]
 ]
 function fifthLane(v,L,emit,detail){
    const block=fifth.find(q=>q[0]<v&&q[1]>v)
    if(!block)return false
    const [start,end,merge=0]=block
    const lead=v-L*.5,tail=v+L*.5
    // Hand the outside edge of the coating back to the gutter.
    // The two 10 ft bands have independent wheel wear on the same
    // continuous road mesh. The local centre stripe is dashed.
    emit(0,0,L-.086,3.048,3)
    emit(0,-3.048,L-.086,3.048,3)
    function strip(a,b,t,w){
       const lo=max(a,lead+.043),hi=min(b,tail-.043)
       if(hi>lo+.061)emit((lo+hi)*.5-v,t,hi-lo,w)
    }
    const edge=-4.572
    strip(merge?start+merge:start-1,end+1,edge,.18)
    if(merge){
       for(let a=start+.27;a<start+merge-.75;a+=2.16)strip(a,a+.702,edge,.241)
    }
    for(let a=start+1.28;a<end;a+=11.97)strip(a,a+3.048,-1.524,.118)
    // Both lanes read BUS / ONLY from the southbound driver's seat.
    // A clear end panel precedes the stop bar. Never print a broken
    // word across two paint batches, even at the closest tile seam.
    if(!detail)for(const s of [start+7.37,end-6.38]){
       if(s<lead+4||s>tail-4)continue
       for(const t of [0,-3.048])emit(s-v,t,7.89,2.54,0,3)
    }
    return true
 }
 // Northbound Madison, East 42nd to East 60th. Sight the east pair on
 // the existing centre rule. The outer edge stops inside the narrowest
 // surveyed curb. One block has an extra node, so neither its dashes
 // nor the BUS ONLY words reset at that join.
 function madisonLane(v,L,emit,detail){
    const w=3.7592,part=v< -255&&v> -320
    const head=v-L*.5+.078,tail=v+L*.5-.078
    const north=part?-317.41:head,south=part?-259.59:tail
    emit(0,.5*w,L-.156,w,3)
    emit(0,1.5*w,L-.156,w,3)
    function rule(a,b,t,width){
      const lo=max(head,a),hi=min(tail,b)
      if(hi>lo+.038)emit(v-(lo+hi)*.5,t,hi-lo,width)
    }
    // Breaks approaching the eastbound side streets. Preserve the
    // transverse stop bar and each of the street's zebra crossings.
    const turns=Math.round((north+1361.4)/79.68)%2===0
    if(turns){
      for(let a=north+.16;a<north+24;a+=2.4)rule(a,a+.86,0,.226)
      rule(north+24,south,0,.171)
    }else rule(north,south,0,.171)
    for(let a=north+1.54;a<south;a+=12.08)rule(a,a+3.048,w,.119)
    if(!detail)for(const s of [north+6.48,south-7.21]){
      if(s<head+4||s>tail-4)continue
      for(const t of [.5*w,1.5*w])emit(v-s,t,7.89,2.54,0,3)
    }
 }
 // CPW northbound. The six-foot bicycle lane and the seven-foot
 // painted buffer give way to one shared channel at M10 stops.
 // Fit diagonal tape using sheared ends inside the two white rails.
 // The longitudinal lane line also moves with the corrected traffic.
 const slash=[-1,-1]
 // At the Century the east-side buffer is a row of perpendicular
 // stalls, narrowing the northbound carriageway to a single lane.
 // Stop short of the skewed zebras. Trim each stall line to the
 // vertical rails so no two coplanar boundaries share a footprint.
 function centuryLane(a,b,emit,detail,coat){
   const mid=(a+b)*.5,L=b-a,south=a<1440
   emit(0,-.056,L,1.292,coat)
   emit(0,-.779,L,.147)
   emit(0,.655,L,.126)
   if(!detail)for(const s of [a+7.83,b-7.46])emit(s-mid,-.056,2.91,1.175,0,1)
   const {centuryBays}=window.CityTraffic||{}
   if(centuryBays){
     const [start,count,d]=centuryBays[south?0:1]
     const outside=-5.947,inside=-.927,half=.057,span=d*count
     emit(start+.5*span-mid,inside,span+.114,.114)
     for(let i=0;i<=count;i++){
       const s=start+i*d-mid
       emit(s,(outside+inside-half)*.5,.114,inside-half-outside)
       // Oblique tails open toward northbound drivers.
       if(i<count)emit(s+.245,outside-.245,.128,.49,0,0,false,slash)
     }
   }
   const center=-9.237
   for(const sign of [-1,1])emit(0,center+sign*.116,L,.118,1)
   const n=Math.round(L/12.192)
   for(let i=0;i<n;i++)emit((i+.5)*L/n-L*.5,center-3.111,3.048,.119)
   const start=south?a+28.56:a
   emit((start+b)*.5-mid,center-5.985,b-start,.114)
 }
 function parkLane([a,b,stop,rack],emit,detail){
   const mid=(a+b)*.5,turn=b===1760||b===3054||b===3469
   const divider=-5.83,outside=-2.77,inside=-.779
   const coat=4+(Math.imul(a,37)%3)
   if(a<1533)return centuryLane(a,b,emit,detail,coat)
   function hatched(start,end){
     if(end<=start+.5)return
     const at=(start+end)*.5-mid,L=end-start
     emit(at,outside,L,.151)
     emit(at,inside,L,.147)
     emit(at,-.005,L,1.4,coat)
     const count=floor((L-.6)/3.688)
     for(let i=0;i<count;i++){
       const s=start+(i+.5)*L/count-mid
       if(rack&&Math.abs(mid+s-rack)<19.81)continue
       emit(s,(inside+outside)*.5,.248,1.84,0,0,false,slash)
     }
     if(!detail&&L>=12){
       const n=ceil(L/43)
       for(let i=0;i<n;i++)emit(start+(i+.5)*L/n-mid,0,2.91,1.175,0,1)
     }
   }
   if(stop){
     const first=max(a,stop-18.9),last=min(b,stop+16.3)
     hatched(a,first)
     hatched(last,b)
     const n=max(1,Math.round((last-first)/1.836))
     for(let i=0;i<n;i++)emit(first+(i+.5)*(last-first)/n-mid,outside,.613,.162)
     if(!detail)for(const v of [first+4.39,last-4.29])if(v>first+1.59&&v<last-1.59)emit(v-mid,-.37,2.493,1.12,0,2)
   }else hatched(a,b)
   const d=turn?b-19.62:b
   const count=max(1,Math.round((d-a)/12.192))
   for(let i=0;i<count;i++)emit(a+(d-a)*(i+.5)/count-mid,divider,3.048,.122)
   if(turn){
     emit((d+b)*.5-mid,divider,b-d,.14)
     if(!detail)for(const v of [b-5.45,b-15.68]){
       emit(v-mid,-4.28,3.429,1.549,0,8)
       emit(v-mid-3.45,-4.28,2.393,2.063,0,5)
     }
   }
 }
 // NYC DOT TCM-1, detail D. The crossing order records a clear span
 // within a CSCL street width. At curb returns and split streets that
 // width can end several metres inside the surveyed asphalt. Find the
 // real landing along the same skew and keep the original lane axis.
 const spans=new WeakMap()
 if(k.shared)k.shared.crossingRuns=spans
 function reservations(rows){
   const all=[],tx=floor(rows[0][0]/160),tz=floor(rows[0][1]/160)
   const add=(a,adjacent=false)=>{
     for(const [x,z,t,r,l,w,f] of a){
       if(t>1||adjacent&&(Math.abs(x-tx*160-80)>138||Math.abs(z-tz*160-80)>138))continue
       all.push({x,z,stop:t===1,outside:adjacent&&t===0,u:sin(r*.0001),v:-cos(r*.0001),h:t?.418:l*.005+.12,w:w*.005+.1,f:t?0:f*.01})
     }
   }
   add(rows)
   const live=k.world?.live
   if(live){

     for(let s=-1;s<=1;s++)for(let t=-1;t<=1;t++){
       if(!s&&!t)continue
       const adjacent=live.get((tx+s)+'_'+(tz+t))?.data?.d?.m
       if(adjacent)add(adjacent,true)
     }
   }
   return all
 }
 // Intersect the entire run with surveyed curb edges in a sheared
 // street frame (s,t). This handles islands and curved returns between
 // successive bars. No raster masks, edge samples or retained geometries.
 const edgeCache=new WeakMap()
 function outlines(ids,p){
   let edge=edgeCache.get(ids)
   if(edge)return edge
   // Strip the interior diagonals shared by two road triangles.
   const pairs=new Set()
   function side(a,b){
     const r=min(a,b)*65536+max(a,b)
     if(!pairs.delete(r))pairs.add(r)
   }
   for(let j=0;j<ids.length;j+=3){
     const a=ids[j],b=ids[j+1],c=ids[j+2]
     side(a,b);side(b,c);side(c,a)
   }
   edge=[]
   for(let r of pairs){
     const a=floor(r/65536),b=r%65536
     const x=p[2*a],z=p[2*a+1]
     if((x===0||x===16000)&&x===p[2*b]||(z===0||z===16000)&&z===p[2*b+1])continue
     edge.push(a,b)
   }
   edgeCache.set(ids,edge)
   return edge
 }
 function bounds(x,z,dx,dz,f,d,h){
   const risk=[]
   let lo=-Infinity,hi=Infinity,first=-Infinity,last=Infinity
   const live=k.world?.live
   if(!live)return [lo,hi,risk]
   const wx=(h+8.5)*Math.abs(dx*f-dz)+Math.abs(dx)*d
   const wz=(h+8.5)*Math.abs(dz*f+dx)+Math.abs(dz)*d
   for(let i=floor((x-wx)/160);i<=floor((x+wx)/160);i++)
   for(let j=floor((z-wz)/160);j<=floor((z+wz)/160);j++){
     const g=live.get(i+'_'+j)?.data?.g
     if(!g)continue
     const u=x-i*160,v=z-j*160
     for(const [kind,p,ids,wall] of g){
       const s=kind===0?outlines(ids,p):wall
       if(!s?.length||kind===2||kind===3||kind===4)continue
       for(let m=0;m<s.length;m+=2){
         const a=s[m]*2,b=s[m+1]*2
         const X=p[a]*.01-u,Z=p[a+1]*.01-v,A=p[b]*.01-u,B=p[b+1]*.01-v
         if(min(X,A)>wx||max(X,A)<-wx||min(Z,B)>wz||max(Z,B)<-wz)continue
         const t=dx*Z-dz*X,T=dx*B-dz*A
         const r=dx*X+dz*Z-f*t,R=dx*A+dz*B-f*T
         if(min(r,R)>d||max(r,R)<-d)continue
         const slope=r===R?0:(T-t)/(R-r)
         const P=t+(max(-d,min(d,r))-r)*slope,Q=T+(max(-d,min(d,R))-R)*slope
         // Road triangles can overlap. Restrict precision tests to bars
         // which touch an asphalt boundary, without clipping at a join.
         if(!kind){risk.push(min(P,Q)-.161,max(P,Q)+.161);continue}
         if((r<0)!==(R<0)){
           const c=t-r*(T-t)/(R-r)
           if(c>0)last=min(last,c);else first=max(first,c)
         }
         if(min(P,Q)>0)hi=min(hi,P,Q)
         else if(max(P,Q)<0)lo=max(lo,P,Q)
         else return [0,0,risk]
       }
     }
   }
   // Centre of first stripe must clear the gutter by at least 18".
   return [max(lo+.256,first+.617),min(hi-.256,last-.617),risk]
 }
 function crossing(row,dx,dz,L,W,all,emit){
   const x=row[0],z=row[1],f=row[6]*.01,h=W*.5,d=L*.5
   const measure=k.world?.measure
   const road=(s,t)=>{
     const g=measure(x+dx*s-dz*t,z+dz*s+dx*t)
     return g===-.145||g==null
   }
   if(measure&&!road(0,0)){spans.set(row,null);return}
   const [a,b,risk]=bounds(x,z,dx,dz,f,d+.057,h)
   const near=[]
   for(const r of all){
     const A=x-r.x,B=z-r.z
     if(A*A+B*B<(h+r.w+13)**2&&(A||B))near.push(r)
   }
   const reserved=(s,t)=>{
     for(const r of near){
       const a=x-r.x+dx*s-dz*t,b=z-r.z+dz*s+dx*t
       const v=b*r.u-a*r.v,u=a*r.u+b*r.v
       const j=dx*r.u+dz*r.v,c=dz*r.u-dx*r.v
       let w=r.w
       const beyond=Math.abs(v)-d*Math.abs(c)-.16*Math.abs(j)
       if(beyond>w){
         if(!r.outside||Math.abs(t)<h-.157||beyond>w+8.4)continue
         const range=r.range??=bounds(r.x,r.z,r.u,r.v,r.f,r.h-.063,w-.1)
         const future=v>0?range[1]:-range[0]
         if(future>w+(Math.abs(r.f)<.12?8:4)||beyond>future+.24)continue
         w=future+.24
       }
       if(Math.abs(u-r.f*v)>r.h+d*Math.abs(j-r.f*c)+.16*Math.abs(c+r.f*j))continue
       if(Math.abs(a*dx+b*dz)>d+r.h*Math.abs(j)+w*Math.abs(c+j*r.f))continue
       if(Math.abs(a*dz-b*dx)<=.16+r.h*Math.abs(c)+w*Math.abs(j-c*r.f))return true
     }
     return false
   }
   function end(sign,t){
     if(t<h-.38)return t
     if(!measure||t>h+(Math.abs(f)<.12?8.1:4.1))return h-.423
     // Keep consecutive split crossings separate through the median.
     for(let m=h-.095;m<t+.82;m+=.83){
       const p=min(m,t)*sign,s=p*f
       if(reserved(s,p)||!road(s-d,p)||!road(s+d,p)||!road(s,p))return max(h-.42,min(m,t)-.71)
     }
     return t
   }
   const lo=-end(-1,-a),hi=end(1,b)
   if(hi-lo<1.49){spans.set(row,null);return}
   const steps=max(2,Math.round((hi-lo)/.9144)),pitch=(hi-lo)/steps
   let complete=true
   for(let i=0;i<=steps;i++){
     const t=lo+pitch*i,s=t*f
     let u=s-d,v=s+d
     if(reserved(s,t)){complete=false;continue}
     if(measure&&risk.length){
       for(let j=0;j<risk.length;j+=2){
         if(t<risk[j]||t>risk[j+1])continue
         const ok=x=>road(x,t-.1524)&&road(x,t+.1524)
         if(!ok(u))u+=.18
         if(!ok(v))v-=.18
         if(!ok(u)||!ok(v)||!ok((u+v)*.5))v=u
         break
       }
     }
     if(v-u<2.43){complete=false;continue}
     emit((u+v)*.5,t,v-u,.3048)
     // Claim an extended stripe before fitting the next arm.
     if(Math.abs(t)>h-.153)all.push({x:x+dx*s-dz*t,z:z+dz*s+dx*t,u:dx,v:dz,h:d+.071,w:.23,f:0})
   }
   spans.set(row,complete?[-lo+.25,hi+.25]:null)
 }
 function stop(x,z,dx,dz,W,all,emit){
   // TCM-1 detail A, 24" thermoplastic. Keep the traffic-side
   // edge at its CSCL control station so stopped bumpers stay behind.
   const u=x-dx*.1098,v=z-dz*.1098
   const g=k.world?.measure?.(u,v)
   if(g!=null&&g!==-.145)return
   // Split CSCL arms occasionally describe two stops for the same
   // approach. Keep the longer bar if their actual footprints intersect.
   for(const r of all){
     if(!r.stop||r.w<=W*.5+.1)continue
     const X=u-r.x+r.u*.1098,Z=v-r.z+r.v*.1098
     const H=W*.5,R=r.w-.1
     if(X*X+Z*Z>(H+R+1)**2)continue
     const c=Math.abs(dx*r.u+dz*r.v),s=Math.abs(dz*r.u-dx*r.v),g=.3048*(1+c)
     if(Math.abs(X*dx+Z*dz)>g+R*s||Math.abs(X*dz-Z*dx)>H+R*c+.3048*s)continue
     if(Math.abs(X*r.u+Z*r.v)<=g+H*s&&Math.abs(X*r.v-Z*r.u)<=R+H*c+.3048*s)return
   }
   const [a,b,risk]=bounds(u,v,dx,dz,0,.325,W*.5)
   let lo=max(a,-W*.5),hi=min(b,W*.5)
   if(risk.length&&g!=null){
     const ok=t=>{
       for(let s of [-.3048,0,.3048])if(k.world.measure(u+dx*s-dz*t,v+dz*s+dx*t)!==-.145)return false
       return true
     }
     if(!ok(lo))lo+=.17
     if(!ok(hi))hi-=.17
     if(!ok(lo)||!ok(hi))return
   }
   if(hi-lo>1.52)emit(-.1098,(lo+hi)*.5,.6096,hi-lo)
 }
 // Supplemental West Street crossings. Keep all markings on the
 // surveyed carriageways. Trim through-lane paint at the approach
 // instead of stacking white and yellow bars at the same depth.
 function westBars(rows,id,paths){
   const out=rows.slice()
   for(const q of paths)for(const [lo,hi,l,r,v] of q.paint){
     const u=.5*(lo+hi),[x,z]=q.point(u,0)
     if(key(x,z)!==id)continue
     const stop=l==null?null:[-v,(l+r)*.5-u,r-l]
     out.push([x,z,10,1e4*Math.atan2(q.b,q.a),432,(hi-lo)*100,stop])
   }
   return out
 }
 function trimLane(paths,x,z,a,b,s,t,length,w,emit){
   let ranges=[[s-length*.5,s+length*.5]]
   for(const q of paths){
     const [x0,y0]=q.local(x-b*t,z+a*t)
     const du=q.a*a+q.b*b,dv=q.a*b-q.b*a
     for(const [lo,hi,l,r,v] of q.paint){
       const pu=.57+Math.abs(dv)*w*.5,pv=.11+Math.abs(du)*w*.5
       const box=[[x0,du,min(lo,l??lo)-pu,max(hi,r??hi)+pu],[y0,dv,(v<0?v-.32:-2.16)-pv,(v>0?v+.32:2.16)+pv]]
       let first=-Infinity,last=Infinity
       for(const [start,d,low,high] of box){
         if(Math.abs(d)<1.e-7){if(start<=low||start>=high)last=-Infinity;continue}
         const A=(low-start)/d,B=(high-start)/d
         first=max(first,min(A,B));last=min(last,max(A,B))
       }
       if(last<=first||last<=s-length*.5||first>=s+length*.5)continue
       const next=[]
       for(const [a,b] of ranges){
         if(first>=b||last<=a){next.push([a,b]);continue}
         if(first>a+.17)next.push([a,first])
         if(last<b-.17)next.push([last,b])
       }
       ranges=next
     }
   }
   for(const [a,b] of ranges)emit((a+b)*.5,b-a)
 }
 function tile(rows,g,detail){
  stage(rows,g,detail,false).next()
 }
 // A busy crossing can contain several hundred clipped rectangles.
 // Finish the full paint mesh in private before adding it to the tile.
 function* stage(rows,g,detail,sliced=true){
  let started=sliced?performance.now():0
  dispose(g)
  if(!rows?.length||detail>1)return
  const xyz=[],normal=[],tints=[],uv=[],idx=[],panel=[]
  const id=key(rows[0][0],rows[0][1]),extra=busway.get(id)
  const paths=k.shared?.westCrossings?.get(id)
  if(paths)rows=westBars(rows,id,paths)
  if(w42.has(id))rows=bryantRows(rows,w42.get(id))
  if(id>=-4*4096-50&&id<=-4*4096-43||id>=-5*4096-59&&id<=-5*4096-46)rows=museumRows(rows)
  if(window.EastCycles)rows=window.EastCycles.markings(id,rows)
  if(window.East52)rows=window.East52.markings(id,rows)
  if(window.BroadwayCycles)rows=window.BroadwayCycles.markings(id,rows)
  if(id===3*4096+1&&window.Landmarks?.mulberryGrand?.markings)rows=window.Landmarks.mulberryGrand.markings(rows)
  if(extra)rows=rows.concat(extra)
  const height=k.height?(x,z)=>k.height(x,z)-.1434:()=>-.1434
  const all=reservations(rows)
  for(const row of rows){
   if(sliced&&performance.now()-started>=.91){yield;started=performance.now()}
   const [x,z,type,angle,length,width,f]=row
   const dx=sin(angle*.0001),dz=-cos(angle*.0001),L=length*.01,W=width*.01
   let state=(x*1000+z*817)|0
   const paintUse=((state^state>>>13)>>>0)%251/251
   const age=type===9?.27:.57*paintUse+.43*(k.shared?.stripeAge?.(x,z)??.5)
   function texCoords(u,v,a,b,l,w,glyph,t){
     // Clipping at a relief edge can put a projected corner a few
     // ulps outside the swatch, notably the reversed arrow at u=0.
     if(glyph){u=min(1,max(0,u));v=min(1,max(0,v))}
     if(glyph===5)uv.push(.512+v*.476,.755+u*.233)
     else if(glyph===6||glyph===7||glyph===8)uv.push(glyph===8?(1-v)*.12:(glyph===7?.125:0)+v*.12,.5078125+u*.24)
     else if(glyph===4)uv.push(.25+.232*v,.512+.476*u)
     else if(glyph)uv.push((glyph===1?0:.5)+.012+v*.476,(glyph===3?.5:0)+.012+u*.476)
     // The solid atlas cell is constant white throughout. Interpolate
     // road-wide transverse metres and a shared paint age inside it.
     // Each bar retains its own panel coordinates for perimeter wear.
     else uv.push(.117+(t+b)*.0025,.823+.125*age)
     panel.push(a,b,l*.5,w*.5)
   }
   function rectangle(s,t,l,w,color=0,glyph=0,cut=false,skew=null){
    if(paths&&!cut&&(type===9||type===3||type===2)){
      trimLane(paths,x,z,dx,dz,s,t,l,w,(u,d)=>rectangle(u,t,d,w,color,glyph,true))
      return
    }
    if(l<.01||w<=0)return
    const miter=skew||!glyph&&row[7]?.miter
    const c=colors[color],k1=type===9?.927:.75+((state=Math.imul(state,1664525)+1013904223>>>0)>>>24)*.00091
    if(k.height?.polygon){
     const pt=(a,b)=>{
       if(miter)a+=miter[a<0?0:1]*(skew?b-t:b)
       return [x+dx*a-dz*b,z+dz*a+dx*b]
     }
     const A=s-l*.5,B=s+l*.5,C=t-w*.5,D=t+w*.5
     k.height.polygon([pt(A,C),pt(A,D),pt(B,D),pt(B,C)],poly=>{
      const start=xyz.length/3
      for(let i=0;i<poly.length;i++){
       const [rx,rz]=poly[i],a=rx-x,b=rz-z
       xyz.push(rx,height(rx,rz),rz)
       normal.push(0,1,0);tints.push(c.r*k1,c.g*k1,c.b*k1)
       const v=dx*b-dz*a-t,u=dx*a+dz*b-s+(skew?v:0)
         texCoords(u/l+.5,v/w+.5,u,v,l,w,glyph,t)
       if(i>1)idx.push(start,start+i-1,start+i)
      }
     })
     return
    }
    const i=xyz.length/3
    for(let j=0;j<4;j++){
     const u=j>=2?1:0,v=(j===1||j===2)?1:0
     const b=t+w*(v-.5),a=s+l*(u-.5)+(miter?miter[u]*(skew?b-t:b):0)
     const px=x+dx*a-dz*b,pz=z+dz*a+dx*b
     xyz.push(px,height(px,pz),pz)
     normal.push(0,1,0);tints.push(c.r*k1,c.g*k1,c.b*k1)
     texCoords(u,v,a-s+(skew?b-t:0),b-t,l,w,glyph,t)
    }
    idx.push(i,i+1,i+2,i+2,i+3,i)
   }
   if((type===7||type===3)&&dz>.99&&x> -490&&x< -335&&z> -5280&&z< -3180){
    const u=(x+83.56285855)*.99803207957-(z+3912.32478862)*.06270540765
    const v=(x+83.56285855)*.06270540765+(z+3912.32478862)*.99803207957
    if(v> -1361&&v<701){
      // This is the obsolete dashed lane separator, not either
      // of the two general-traffic lane markings east of it.
      if(type===3&&u> -312.35&&u< -311.08)continue
      if(type===7&&u> -316.9&&u< -315.6&&fifthLane(v,L,rectangle,detail))continue
    }
   }
   if(type===3&&dz<-.99&&x> -331&&x< -219&&z> -5260&&z< -3840){
    const u=(x+83.56285855)*.99803207957-(z+3912.32478862)*.06270540765
    const v=(x+83.56285855)*.06270540765+(z+3912.32478862)*.99803207957
    if(v> -1362&&v<62){
      if(u> -153&&u< -151.8)continue
      if(u> -156&&u< -154.8){madisonLane(v,L,rectangle,detail);continue}
    }
   }
   if(type===15){
     for(const stroke of f)if(!detail||!stroke[5])rectangle(...stroke)
   }
   else if(type===14){
     rectangle(0,0,L,W,3)
     if(!detail)for(const stroke of f)rectangle(...stroke)
   }
   else if(type===13)parkLane(f,rectangle,detail)
   else if(type===12)window.CityDrivePaint?.draw?.(k,f,detail,{xyz,normal,tints,uv,idx,panel})
   else if(type===9)rectangle(0,0,L,W,f)
   else if(type===11){if(!f[1]||!detail)rectangle(0,0,L,W,f[0],f[1])}
   else if(type===10){
    const n=max(2,Math.round(W/.9144))
    for(let j=0;j<=n;j++)rectangle(0,W*(j/n-.5),L,.3048)
    if(f)rectangle(f[0],f[1],.6096,f[2])
   }
   else if(type===0&&row[7]?.priority){
    const route=row[7]
    spans.set(row,[W*.5,W*.5])
    for(const line of route.lines)rectangle(...line)
    // E 43rd bends continuously onto Vanderbilt. Each arc is
    // clipped against the terrain triangles just like its two
    // straight arms. Keep one phase of wear through the joint.
    for(const arc of route.curves||[])for(let i=2;i<arc.length;i+=2){
       const patch=[arc[i-2],arc[i-1],arc[i+1],arc[i]],c=colors[0],tone=.819+.084*age
       const [px,pz]=patch[0],[x1,z1]=patch[1],[x2,z2]=patch[3]
       const nx=x1-px,nz=z1-pz,ux=x2-px,uz=z2-pz
       const inv=.3048/(ux*nz-uz*nx)
       const wedge=poly=>{
          const start=xyz.length/3
          for(let j=0;j<poly.length;j++){
             const [X,Z]=poly[j],v=(ux*(Z-pz)-uz*(X-px))*inv-.1524
             xyz.push(X,height(X,Z),Z)
             normal.push(0,1,0);tints.push(c.r*tone,c.g*tone,c.b*tone)
             texCoords(.5,v/.3048+.5,0,v,6.72,.3048,0,0)
             if(j>1)idx.push(start,start+j-1,start+j)
          }
       }
       if(k.height?.polygon)k.height.polygon(patch,wedge);else wedge(patch)
    }
   }
   else if(type===0)crossing(row,dx,dz,L,W,all,rectangle)
   else if(type===1)stop(x,z,dx,dz,W,all,rectangle)
   else if(type===2){
    rectangle(0,-.123,L,.123,1);rectangle(0,.123,L,.123,1)
   }else if(type===3){
    const n=max(1,Math.round(L/10.4))
    for(let i=0;i<n;i++)rectangle(((i+.5)/n-.5)*L,0,min(3.04,L/n*.55),W)
   }else if(type===8){
    rectangle(0,0,L,W,3)
    if(!detail)rectangle(0,0,8.53,2.15,0,4)
   }else{
    if(type!==6){
     if(type!==5)rectangle(0,0,L,type===4?max(.04,W-.238):W,type===7?3:2)
     for(const side of [-1,1])rectangle(0,side*(W*.5-.065),L,.125)
    }
    if(!detail&&L>=(type===7?13:8)){
     const n=max(1,floor(L/32))
     for(let i=0;i<n;i++){
      const s=((i+.5)/n-.5)*L
      if(type===7)rectangle(s,0,5.28,2.17,0,3)
      else rectangle(s,0,2.61,type===6?1.17:min(1.17,max(.84,W-.352)),0,type===6?2:1)
     }
    }
   }
  }
  if(!idx.length)return
  const geo=new T.BufferGeometry()
  for(const [name,a,n] of [['position',xyz,3],['normal',normal,3],['color',tints,3],['uv',uv,2],['panel',panel,4]])
   geo.setAttribute(name,new T.Float32BufferAttribute(a,n))
  geo.setIndex(idx);geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,coating(id))
  mesh.name='DOT / road paint'
  mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.renderOrder=1
  owned.set(g,mesh);g.add(mesh)
 }
 function destroy(){
   if(closed)return
   closed=true
   for(const g of owned.keys())dispose(g)
   if(warmPaint){retire(warmPaint);warmPaint=null}
   paint.dispose();glyphs.dispose();patina.dispose()
 }
 return {tile,stage,dispose,update(){},destroy}
}
