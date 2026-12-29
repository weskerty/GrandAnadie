// Shared Central Park tulip lamp. The caller owns the geometry and can
// fit the same casting to a surveyed terrace or a lowered approach.
;window.CityTulipGeometry=function CityTulipGeometry(T){
 const {PI,sin,cos}=Math,TAU=2*PI
 const {turn,quad,finish}=CityBenches.mesh(T)
 const iron=0x2e3934
 turn(0,0,[[.182,-.069],[.182,.032],[.162,.052],[.16,.103],[.139,.123],
   [.133,.166],[.123,.173],[.119,.947],[.142,.968],[.145,1.009],
   [.132,1.044],[.083,1.086],[.092,1.118],[.066,1.146],[.047,3.162],
   [.075,3.186],[.071,3.226],[.097,3.244],[.111,3.296],[.14,3.338]],12,iron)
 // Catch the thin glints along the raised flutes of the pedestal.
 for(let i=0;i<12;i++){
   const a=TAU*(i+.5)/12
   const at=(off,r,h)=>[r*sin(a+off),h,r*cos(a+off)]
   for(let s of [-1,1]){
     const side=h=>at(s*.086,.123-h*.003,h),ridge=h=>at(0,.134-h*.004,h)
     const p=side(.169),q=side(.96),r=ridge(.96),t=ridge(.169)
     if(s>0)quad(t,p,q,r,0x353f39)
     else quad(p,t,r,q,0x313b35)
   }
 }
 turn(0,0,[[.109,3.319,.43],[.163,3.465,.872],[.201,3.656,1.056],[.213,3.761,.745]],16,0xdde4d6)
 turn(0,0,[[.211,3.745],[.241,3.768],[.241,3.797],[.218,3.817],
   [.176,3.825],[.142,3.863],[.076,3.936],[.041,3.957],[.044,4.011],
   [.051,4.03],[.02,4.087],[.001,4.112]],16,iron)
 for(let j=0;j<4;j++){
   const t=(j+.5)*PI*.5
   const p=(d,r,h,a=t)=>[r*sin(a)+d*cos(a),h,r*cos(a)-d*sin(a)]
   quad(p(-.014,.132,3.32),p(.014,.132,3.32),p(.017,.19,3.539),p(-.017,.19,3.539),iron)
   quad(p(-.017,.19,3.539),p(.017,.19,3.539),p(.021,.225,3.768),p(-.021,.225,3.768),iron)
 }
 return finish()
}

// A rolling garden around the eye. Ground cover follows the survey's actual
// park triangles. Natural stone positions and limitations in research/parkland.md.
;window.CityParkland=function CityParkland(k,road,canopy){
 const {T,scene}=k,{abs,sin,cos,floor,ceil,max,min,hypot,PI}=Math,TAU=2*PI,eco=!!k.eco
 const rnd=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
 const hash=(x,z)=>Math.imul(x,353299)^Math.imul(z,144029)^95653
 const clamp=x=>min(1,max(0,x))
 const height=(x,z)=>(k.height?.(x,z)||0)-.173
 const group=new T.Group();scene.add(group);group.name='Manhattan · parkland'
 const autumn=k.autumn||{value:0},windForce=k.wind||{value:1},spring=k.spring||{value:0}
 const bloom=window.CityCrownLayout?.season
 const skyFill=k.daylight?.uniforms?.nySkyLight||{value:new T.Vector3(1,1,1)}
 const stats={cells:0,grass:0,shrubs:0,herbs:0,stone:0,worst:0}
 const lake=window.CityLakeGardens?.(k,group,raster)
 if(lake)stats.lake=lake.stats
 const field=new Uint8Array(480*480*4)
 const level={value:0}
 const context=new T.DataTexture(field,480,480)
 context.wrapS=context.wrapT=T.RepeatWrapping
 context.magFilter=context.minFilter=T.LinearFilter;context.needsUpdate=true
 // Pack a local, finer-scale penumbra beside the citywide density. No
 // new texture slot or permanent screen-space pass on the road shader.
 const shadeData=new Uint8Array(320*800*2),known=new Set()
 if(canopy?.density)for(let i=0;i<canopy.density.length;i++)shadeData[i*2]=canopy.density[i]
 const grove=new T.DataTexture(shadeData,320,800,T.RGFormat)
 grove.magFilter=grove.minFilter=T.LinearFilter;grove.needsUpdate=true
 // Fill the canopy penumbra in slices after nearby rail and lamp work.
 // Unpublished tiles share a single upload when all resident rows finish.
 let shadeScan,dirtyShade=false
 function meadowShade(live,x,z,deadline){
   if(known.size===12||abs(x+1065)>460||abs(z+5810)>430)return
   while(performance.now()<deadline){
     if(!shadeScan){
       for(let tile of live.values()){
         if(tile.dead||!tile.data?.d?.t||tile.x< -1280||tile.x> -960||tile.z< -6080||tile.z> -5600)continue
         const id=tile.x*64+tile.z
         if(known.has(id))continue
         shadeScan={id,rows:tile.data.d.t,i:0};break
       }
       if(!shadeScan)break
     }
     const {rows}=shadeScan,end=min(rows.length,shadeScan.i+16)
     while(shadeScan.i<end){
       const [u,v,d]=rows[shadeScan.i++]
       if(abs(u+1057)>207||abs(v+5810)>158)continue
       const growth=canopy?.growth?.(u,v)||0
       const r=2.15+min(6.7,4.345*d+3.42*growth)
       const a=(u+1260)*.8,b=(v+6060)*1.6
       const start=max(0,floor(a-r*.8)),stop=min(320,a+r*.8)
       for(let j=max(0,floor(b-r*1.6));j<min(800,b+1.6*r);j++){
         const Z=(j+.5-b)*.625
         for(let i=start;i<stop;i++){
           const X=(i+.5-a)*1.25
           const dist=(X*X+Z*Z)/(r*r)
           if(dist>=1)continue
           const n=2*(i+j*320)+1
           shadeData[n]=max(shadeData[n],floor(255*(1-dist)**2))
         }
       }
       dirtyShade=true
     }
     if(end===rows.length){
       known.add(shadeScan.id)
       shadeScan=null
     }
   }
   if(dirtyShade&&!shadeScan){grove.needsUpdate=true;dirtyShade=false}
 }
 const install=road.onBeforeCompile,originalKey=road.customProgramCacheKey,curbs=road.userData.curbs
 const balanced=k.quality==='balanced',compact=balanced||k.quality==='low'
 // Thin overrides run per visible curb tile. The shader source itself
 // is identical across their survey fields and pavement families.
 let groundText
 function upgrade(material){
 const original=material.onBeforeCompile
 const previous=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>previous+'-woodland10'
 material.onBeforeCompile=function(s,r){
   original.call(this,s,r)
   s.uniforms.pkLevel=level;s.uniforms.pkPatch={value:context};s.uniforms.pkStand={value:grove}
   s.uniforms.pkAutumn=autumn
   s.uniforms.pkSpring=spring
   if(bloom&&!compact)s.uniforms.fallenBuds=bloom.drifts(k)
   const base=s.fragmentShader,lawn=window.CityLawnNap,pilgrim=!!window.Landmarks?.pilgrimHill
   if(!k.rebuildGround&&groundText&&groundText.base===base&&groundText.lawn===lawn&&groundText.pilgrim===pilgrim){
     s.fragmentShader=groundText.fragment
     return
   }
   // Keep the surveyed verge, tree cover and seasonal tint on compact turf,
   // without adding per-pixel blades and fallen-leaf relief to every road.
   if(compact){
     s.fragmentShader='uniform float pkLevel,pkAutumn,pkSpring; uniform sampler2D pkPatch,pkStand;\n'+
       base.replace('// low turf',`
       if(kind==3.||kind==4.){
         vec4 pt=texture2D(pkPatch,cpMetres/480.);
         float known=pkLevel*smoothstep(.0,.482,pt.a)*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
         float bank=max(0.,(pt.a-.502)*2.)+.261*(wear.b-.5)+.381*(grain.w-.5)+.282*(chips.r-.5);
         float woods=smoothstep(.041,.264,texture2D(pkStand,(cpMetres/32.+vec2(160.,620.))/vec2(320.,800.)).r);
         float verge=kind==3.?1.-smoothstep(.38,.958,bank):smoothstep(.018,.547,bank);
         tint=mix(tint,vec3(.112,.077,.036)*patina,known*verge*.66);
         tint*=1.-.41*pt.g*known;
         if(kind==3.){
           vec2 rootUV=(cpMetres+vec2(1260.,6060.))/vec2(400.,500.);
           if(min(rootUV.x,rootUV.y)>.0&&max(rootUV.x,rootUV.y)<1.)
             tint*=1.-.548*texture2D(pkStand,rootUV).g;
           tint*=mix(vec3(1.),vec3(.768,.793,.648),woods);
           tint*=mix(vec3(1.),vec3(.981,1.127,1.036),pkSpring*(.733+.19*wear.g));
           tint=mix(tint,vec3(.151,.088,.031)*patina,pkAutumn*(.29+.27*woods+.16*wear.g));${balanced?`
           // Gentle cut swaths in the uncovered parts of the meadow. Use
           // actual worn ground and root clearings instead of a second lawn map.
           float sward=fract((p.x+.137*p.y)*.186+.084*large.b+.012*wear.g);
           float nap=clamp(17.*(.25-abs(sward-.5)),-1.,1.);
           float cleared=known*max(.41*(1.-smoothstep(.03,.41,pt.r)),.72*pt.b);
           float litter=woods*smoothstep(.526,.858,.41*wear.r+.34*grain.b+.25*chips.z+.31*known*pt.g);
           tint=mix(tint,vec3(.136,.086,.037)*patina,max(cleared,.561*litter));
           tint*=1.+.052*nap*(1.-woods)*(1.-smoothstep(.224,1.12,px))+.177*fine*(chips.x-.5);`:''}
         }${balanced?`else{
           // The packed path centre and loose angular gravel both keep the
           // original ground contour and the same trampled, shaded border.
           float wash=smoothstep(.357,.781,.38*large.b+.36*wear.w+.18*grain.g+.08*chips.y);
           float gritFade=1.-smoothstep(.005,.032,aa);
           tint*=.867+.231*wash+fine*(.339*(chips.z-.5)+gritFade*.629*(grit.x-.5));
           bump=.287*(chips.zx-.5)+.273*gritFade*(grit.rg-.5);
           rough=.937;
         }
         float rim=known*(1.-smoothstep(.103,.462,abs(2.*pt.a-1.504)));
         float plants=smoothstep(.47,.722,bank+.139*(grit.r-.5));
         vec3 vergeTone=mix(vec3(.119,.064,.028),vec3(.059,.107,.022),plants);
         tint=mix(tint,vergeTone*(.51+.77*chips.g+.41*grain.r)*(1.-.38*pt.g),.74*rim);`:''}
       }`)
     if(balanced)s.fragmentShader=s.fragmentShader.replace('// balanced walk',`
           if(inside){
             // The turf margin rolls onto the footpath; trees shade both.
             vec4 grassEdge=texture2D(pkPatch,cpMetres/480.);
             float cover=pkLevel*smoothstep(.0,.482,grassEdge.a)*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
             float bank=max(0.,(grassEdge.a-.502)*2.)+.261*(wear.b-.5)+.381*(grain.w-.5)+.282*(chips.r-.5);
             float margin=cover*(1.-smoothstep(.103,.462,abs(2.*grassEdge.a-1.504)));
             float green=smoothstep(.47,.722,bank+.139*(grit.r-.5));
             vec3 blades=mix(vec3(.119,.064,.028),vec3(.059,.107,.022),green);
             tint=mix(tint,blades*(.51+.77*chips.g+.41*grain.r),margin*.689);
             tint*=1.-.37*grassEdge.g*cover;
           }`)
     if(!k.rebuildGround)groundText={base,lawn,pilgrim,fragment:s.fragmentShader}
     return
   }
   // Vary the scan phase over the site, preserving colour/normal alignment.
   // The two oblique samples have independent, gently curved domain warps.
   s.fragmentShader=`
    uniform float pkLevel,pkAutumn,pkSpring;
    ${bloom?.carpet||'vec3 forestFloor(vec3 c,vec2 p,float u,float v){return c;}'}
    uniform sampler2D pkPatch,pkStand;
    // The original 50 cm turf coverage is separate from the clearance
    // around trunks, benches and buildings. Both sides of the walk read
    // the same broken shoreline, including the side under the dirt path.
    float pkBank(vec4 patchSample,vec4 growth,vec4 grit,vec4 grain){
      float edge=max(0.,(patchSample.a-.502)*2.);
      return edge+.261*(growth.b-.5)+.381*(grain.w-.5)+.282*(grit.r-.5);
    }
    // Share one band of trampled vegetation across the height step.
    // Anchor the width to the unperturbed coverage, then let the chips
    // and creepers in the band cross the nominal survey line.
    float pkRim(vec4 surface,float presence,vec4 wear,vec4 grain,vec4 chips,vec4 grit,
                inout vec3 tint,inout vec2 bump){
      float rim=presence*(1.-smoothstep(.103,.462,abs(2.*surface.a-1.504)));
      if(rim>.001){
        float edge=pkBank(surface,wear,chips,grain)+.139*(grit.r-.5);
        float plants=smoothstep(.47,.722,edge);
        float light=.419+.56*grain.r+.61*chips.w+.399*(grit.z-.5);
        vec3 litter=mix(vec3(.239,.168,.079),vec3(.062,.038,.016),smoothstep(.11,.52,edge));
        vec3 runners=mix(vec3(.067,.052,.027),vec3(.128,.193,.039),grain.y);
        vec3 verge=mix(litter,runners,plants)*light*(1.-.38*surface.g);
        tint=mix(tint,verge,rim);
        bump=mix(bump,(chips.yw-.5)*.458+(grit.rg-.5)*.387,rim);
      }
      return rim;
    }
    // Small curled leaves on disturbed ground. Each lies over a tight
    // contact shadow. The crease turns through the stem and into the tip.
    // Never sample outside the current cell or across a movement threshold.
    void pkFallen(sampler2D atlas,vec2 metres,float pixel,vec4 grit,
                  vec4 wear,float density,inout vec3 ground,inout vec2 bump){
      if(pixel>.024||density<.04)return;
      vec2 lattice=mat2(.872,-.49,.49,.872)*metres*vec2(5.8,6.34);
      vec4 sampleA=textureLod(atlas,(floor(lattice)+.5)/256.,0.);
      vec2 L=fract(lattice)-.5-.261*(sampleA.zw-.5);
      float chance=sampleA.x*.56+wear.z*.31+.13*grit.g;
      float leaf=min(1.,density+.241*pkAutumn)*smoothstep(.47-.215*pkAutumn,.66-.215*pkAutumn,chance)*(1.-smoothstep(.0085,.024,pixel));
      vec2 h=sampleA.rb-.5;
      vec2 axis=h*inversesqrt(.00003+dot(h,h));
      float t=dot(L,axis),v=dot(L,vec2(-axis.y,axis.x));
      float len=(.145+.153*sampleA.g)*(1.+.298*pkAutumn);
      float u=t/len;
      v+=(sampleA.w-.5)*.136*(1.-u*u);
      float radius=(.061+.087*sampleA.a)*max(0.,1.-u*u)*(1.-.29*u)*(1.+.32*pkAutumn);
      float sd=max(abs(t)-len,abs(v)-radius)+.039*(grit.y-.5);
      float aa=max(.008,pixel*5.98);
      float fill=1.-smoothstep(-aa,aa,sd);
      float shadow=1.-smoothstep(.017,.068+aa,sd);
      float ridge=(1.-smoothstep(0.,.011+aa,abs(v)))*.018/(.018+aa);
      float folded=mix(.63,1.13,smoothstep(-aa,aa,v));
      vec3 dead=mix(vec3(.039,.021,.009),vec3(.388,.188,.046),sampleA.w);
      dead=mix(dead,vec3(.121,.165,.033),smoothstep(.78,.93,sampleA.g)*.718);
      vec3 fresh=mix(vec3(.316,.085,.023),vec3(.646,.396,.054),sampleA.w);
      dead=mix(dead,fresh,pkAutumn*(.37+.51*sampleA.b));
      ground=mix(ground*(1.-.67*leaf*shadow),dead*(folded+.34*ridge),leaf*fill);
      bump+=leaf*fill*vec2(-axis.y,axis.x)*(.08+.25*folded);
    }
   `+(window.CityLawnNap||'')+s.fragmentShader
    .replace('vec2 q=p*.396;','vec2 q=p*.396+.186*large.xy+.084*wear.zw;')
    .replace('p.yx*.313+5.','p.yx*.313+5.+.29*large.zw-.079*wear.rb')
    .replace('rough=.916;',`
     rough=.916;
     if(kind==3.){
       float nTrees=texture2D(pkStand,(cpMetres/32.+vec2(160.,620.))/vec2(320.,800.)).r;
       float woods=smoothstep(.041,.264,nTrees);
       float pkFade=pkLevel*(1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
       vec4 pt=texture2D(pkPatch,cpMetres/480.);
       float known=pkFade*smoothstep(.0,.482,pt.a);
       vec4 pkLocal=mix(vec4(1.,0.,0.,0.),pt,known);
       float bank=known*(1.-smoothstep(.38,.958,pkBank(pt,wear,chips,grain)));
       // The manicured centre of Sheep Meadow. Crossfade to the forest
       // floor along the actual stand density and towards the park drives.
       vec2 local=cpMetres+vec2(1057.,5810.);
       vec2 centre=abs(local)/vec2(164.,123.);
       float sheep=1.-smoothstep(.825,1.136,max(centre.x,centre.y));
       // Preserve the bright open outfield right up to the bare infields.
       // Use the same park axis and oval as the actual lawn clumps.
       vec2 ball=cpMetres+vec2(1060.,6800.);
       vec2 oval=mat2(${parkC},${parkS},${-parkS},${parkC})*ball-vec2(42.,-272.);
       float outfield=1.-smoothstep(.844,1.12,length(oval/vec2(99.,142.)));
       // The south walk divides the closely mown oval from a smaller
       // lawn with uneven drainage, patchy shade and a softer cut.
       // Follow its broad curve towards the eastern inlet. The survey
       // still owns the actual edges around the paths and shoreline.
       vec2 bankLawn=oval-vec2(8.,172.);
       bankLawn.y-=bankLawn.x*.216;
       float south=1.-smoothstep(.674,1.033,length(bankLawn/vec2(91.,51.)));
       outfield=max(outfield,south);
       float meadow=max(sheep,outfield)*(1.-woods*(.88-.626*south));
       bool diamondLawn=abs(local.y)>800.&&outfield>.0;
       vec2 cutAxis=diamondLawn?vec2(${parkS},${parkC}):vec2(.936,.352);
       vec2 lawnPos=diamondLawn?ball:local;
       ${window.Landmarks?.pilgrimHill?`
       // The northwest face of Pilgrim Hill is an open sward in summer.
       // Keep the shaded bed under the lower spreading cherry crowns.
       vec2 phDelta=cpMetres-vec2(-708.765,-6283.303);
       float phRun=1.-smoothstep(.54,1.18,length(phDelta/vec2(28.5,23.7)));
       woods*=1.-.58*phRun;
       meadow=max(meadow,.72*phRun);
       `:''}
       // Mown lawns catch pale oblique stripes. Break larger clumps with
       // blue-green sheltered hollows, bleached straw and leaf mould.
       vec2 drift=vec2(dot(p,vec2(.326,.945)),dot(p,vec2(-.945,.326)));
       vec4 bed=cpRandom(.049*p+vec2(.41,-.27)*large.r);
       float turf=smoothstep(.39,.71,.37*bed.r+.31*large.g+.20*wear.b+.12*grain.z);
       // Wide passes with a faint overlap at the mower wheel. The rows
       // break up in sheltered patches and loose, drier soils.
       float lane=drift.x*.186+.086*bed.b+.012*wear.g;
       float cut=sin(6.283185*lane);
       float overlap=1.-smoothstep(.01,.032+areaPx*.42,abs(fract(lane*2.)-.5));
       float nap=clamp(2.71*cut,-1.,1.);
       float stripe=(.063*nap-.042*overlap)
                   *(1.-woods)*(1.-smoothstep(.286,1.4,px))*(.35+.76*bed.g);
       float dry=smoothstep(.519,.756,.32*large.b+.29*bed.a+.23*wear.g+.16*grain.y);
       float edge=max(bank,1.-smoothstep(.03,.41,pkLocal.r+.16*(wear.r-.5)+.04*(chips.r-.5)));
       float exposed=max(edge*.31,dry*mix(.48,.065,meadow));
       exposed=max(exposed,sheep*pkLocal.b*(.48+.657*grain.g+.396*wear.x));
       vec3 summer=mix(vec3(1.193,1.061,.786),vec3(.698,.962,.741),turf);
       if(meadow>.001){
         // Alternating swaths bend towards one another as the machine
         // follows the grade. Directional sheen reverses with the eye.
         vec2 along=cutAxis,across=vec2(-along.y,along.x);
         float run=dot(along,lawnPos);
         float line=dot(across,lawnPos)+.72*sin(.034*run+.031*lawnPos.y)+.073*(wear.r-.5);
         float cycle=line*.169;
         float turn=sin(6.283185*cycle);
         float lay=clamp(turn*1.735,-1.,1.);
         nap=mix(nap,lay,meadow);
         vec2 toward=(cameraPosition.xz-cpMetres);
         float up=cameraPosition.y-mix(23.,33.,outfield);
         float sheen=dot(along,toward)*inversesqrt(9.+.67*up*up+dot(toward,toward));
         float tracks=1.-smoothstep(.021,.041+areaPx*.51,abs(abs(fract(2.*cycle)-.5)-.432));
         float stripeFade=1.-smoothstep(.415,1.363,areaPx);
         // A quieter crossing pass survives below the fresh swaths.
         float oldCut=clamp(1.39*sin(run*.934+.163*line+.241*large.g),-1.,1.);
         float shear=lay*(.138+.067*sheen)+oldCut*.042-tracks*.168*(1.-smoothstep(.029,.196,areaPx));
         shear*=1.-.639*south;
         stripe=mix(stripe,shear*stripeFade*(.58+.51*large.y+.241*wear.y),meadow);
         // Separate sunny leaf tips, worn yellow thatch and the deeper
         // blue-green blades below. Preserve the relief triangle normals.
         // Broken bands of dry regrowth between deeper, cooler patches.
         // The two scales are tied to local drainage and the mower pass.
         float healthy=smoothstep(.297,.803,.19*grain.g+.33*wear.y+.24*bed.r+.24*large.w);
         vec3 hue=mix(vec3(.684,1.086,.21),vec3(.344,1.369,.337),healthy);
         float crush=smoothstep(.675,.91,grain.y*.432+.41*wear.w+.158*large.z+.225*edge);
         float exposedTips=smoothstep(.593,.781,.21*grain.b+.29*wear.w+.233*bed.b+
                                                .221*large.z+.036*lay+.12*dry);
         hue=mix(hue,vec3(.949,1.117,.309),.52*crush+.381*exposedTips);
         // Deeper rye-green in the open oval. Keep the more golden
         // summer tips and patchy thatch at the Sheep Meadow gates.
         hue*=mix(vec3(1.),vec3(.898,1.037,.573),sheep);
         hue*=mix(vec3(1.),vec3(.682,.792,.519),outfield);
         float value=.943+.319*(grain.y-.5)+.245*(large.w-.5)+.268*(wear.a-.5)+.103*exposedTips;
         if(south>.001){
           // The deck and inlet sides show drier, trampled turf.
           // Broken cooler bands collect in the shallow middle swale.
           float dip=1.-smoothstep(.23,1.,abs(bankLawn.y+.03*bankLawn.x)/26.);
           float soak=.397*bed.g+.278*large.w+.209*wear.r+.116*grain.w;
           float recovery=smoothstep(.346,.696,soak+.087*dip-.069*dry-.082*edge);
           float thin=smoothstep(.55,.806,wear.a*.387+large.b*.334+grain.r*.279+.17*edge);
           vec3 swale=mix(vec3(.758,.936,.247),vec3(.237,.916,.161),recovery);
           swale=mix(swale,vec3(.781,.91,.286),thin*.721);
           hue=mix(hue,swale,south);
           value*=1.+south*(.114-.237*recovery-.13*thin+.166*(grain.w-.5));
         }
         tint=mix(tint,natural*hue*value,meadow);
         // Soft summer shade at the survey roots remains while the
         // realtime light's depth map moves between distant clusters.
         vec2 rootUV=(cpMetres+vec2(1260.,6060.))/vec2(400.,500.);
         float penumbra=texture2D(pkStand,rootUV).g;
         float shaded=penumbra*(.812+.331*wear.g+.357*(large.y-.5));
         tint*=1.-min(.69,shaded*.584)*smoothstep(0.,.112,meadow*sheep);
         summer=mix(summer,vec3(1.),meadow);
         bump+=meadow*along*lay*.065*stripeFade;
       }
       tint*=summer*(.912+stripe+.217*(grain.r-.5)+.059*(bed.z-.5));
       float flecks=.38*grit.r+.21*grit.b+.41*chips.a;
       float pepper=smoothstep(.61,.82,flecks);
       float dark=.94+.24*(grain.a-.5)+.16*(wear.r-.5);
       tint*=max(.21,dark+fine*(.72*(grit.z-.5)-.24*pepper));
       float lit=.31*bed.g+.27*large.a+.27*wear.g+.15*grain.y;
       float leafbed=woods*smoothstep(.29,.746,lit+.41*pkLocal.g+.21*pkLocal.b);
       vec3 earth=mix(vec3(.093,.061,.032),vec3(.231,.164,.085),grain.r*.5+wear.a*.5);
       vec3 soil=earth*(.68+.52*chips.y+.31*grit.a);
       tint=mix(tint,soil,clamp(max(exposed,.64*leafbed)+.18*pkLocal.b,0.,1.));
       tint*=max(.26,1.-woods*(.17+.261*bed.b)-.42*pkLocal.g-.29*pkLocal.b);
       tint=mix(tint,earth*(.53+.89*flecks),edge*.17);
       ${window.CityLawnNap?`
       ctNap(cpNoise,local,cameraPosition.xz-cpMetres,footprint,
          vec2(.936,.352),nap,(1.13-.52*woods)*(1.-.42*edge),tint,bump);
       `:''}
       // Under the trees the thin outer strip is exposed, packed earth.
       // Use the same palette on the path side to hide the polygon edge.
       tint=mix(tint,soil*(.43+.39*grain.w),bank*(.493+.389*woods));
       pkRim(pt,known*woods,wear,grain,chips,grit,tint,bump);
       // Pale stalks on mown lawns, warmer litter beneath woodland.
       // Keep the maintained centre visibly greener than the margins.
       float turn=pkAutumn*(.381+.42*dry+.302*woods+.163*wear.g);
       tint*=mix(vec3(1.),vec3(1.43,.916,.843),turn);
       float spill=pkAutumn*min(1.,.471*edge+.713*woods+.23*dry);
       tint=mix(tint,tint*vec3(1.42,.873,.622)+vec3(.057,.016,.002),spill*(.31+.417*pepper));
       pkFallen(cpNoise,p,areaPx,grit,wear,woods*(.46+.52*edge)+.535*spill,tint,bump);
       tint*=mix(vec3(1.),vec3(.981,1.127,1.036),pkSpring*(.733+.19*wear.g));
       tint=forestFloor(tint,cpMetres,areaPx,pkSpring);
       tint+=vec3(.005,.006,.002);
       if(px<.051){
         vec2 q=drift*vec2(11.,8.);
         vec4 h=cpCell(floor(q));
         vec2 d=fract(q)-.5;
         d=mat2(h.x-.5,.33,.33,.5-h.x)*d;
         float straw=1.-smoothstep(.074,.079+px*6.,abs(d.x*3.59)+abs(d.y-.07*sin(19.*d.x)));
         float seed=step(.91-.25*leafbed,h.y)*smoothstep(.40,.68,wear.y)*straw*fine;
         tint=mix(tint,mix(vec3(.061,.032,.009),vec3(.36,.226,.071),h.z),seed);
         bump+=.095*(grit.rg-.5)+.2*seed*sign(d);
         // Shallow parallel furrows where clipped grass catches the sun.
         // At foot level vary their bearing cell by cell. Fade them long
         // before the pixel footprint makes the highlights flicker.
         if(areaPx<.018){
           vec2 tufts=drift*vec2(27.,19.);
           vec4 variation=cpCell(floor(tufts));
           vec2 axis=normalize(variation.xy-.5+vec2(.06,.118));
           vec2 at=fract(tufts)-.5;
           float u=dot(axis,at),v=dot(vec2(axis.y,-axis.x),at);
           float blade=abs(v+.43*u*u+.035*(grit.x-.5))+.042*u;
           float bladeWeight=(1.-smoothstep(.013,.048+areaPx*28.,blade))
                       *(1.-smoothstep(.182,.46,abs(u)))*(1.-smoothstep(.003,.016,areaPx));
           tint*=1.+bladeWeight*((variation.z-.49)*.835+u*.362);
           bump+=axis*(.067*bladeWeight);
         }
       }
     }
   `)
   .replace('tint=vec3(.329,.216,.119)*(.51+1.14*raw.g+.28*chips.w);',`
      // Type 4 is the Parks trail survey. The worn centre shows packed
      // sandy aggregate, with earth, litter and plant runners at its rim.
      vec4 pt=texture2D(pkPatch,cpMetres/480.);
      float known=pkLevel*smoothstep(.0,.482,pt.a)*
                  (1.-smoothstep(72.,108.,length(cameraPosition.xz-cpMetres)));
      float verge=smoothstep(.018,.547,pkBank(pt,wear,chips,grain))*known;
      float shade=pt.g*known;
      float wash=smoothstep(.357,.781,.38*large.b+.36*wear.w+.18*grain.g+.08*chips.y);
      float dust=.65+.296*raw.g+.112*grain.x+.178*wear.a+.243*(chips.g-.5);
      vec3 sand=mix(vec3(.227,.164,.101),vec3(.367,.261,.162),wash);
      vec3 earth=mix(vec3(.076,.048,.026),vec3(.142,.096,.051),grain.r*.5+wear.a*.5);
      tint=mix(sand,earth,verge)*dust*(1.-.41*shade);
      if(areaPx<.131){
        // Water sheds fine particles toward the lower heel of the track.
        // Chip highlights stay tied to the shape casting the small shadow.
        float stone=.41*chips.a+.37*chips.r+.22*grain.b;
        float facet=smoothstep(.61,.787,stone)-smoothstep(.256,.421,1.-stone);
        float gritFade=1.-smoothstep(.005,.032,areaPx);
        float grainFade=1.-smoothstep(.054,.131,areaPx);
        tint*=1.+grainFade*(.346*(chips.z-.5)+.119*facet)+
              gritFade*(.69*(grit.x-.5)+.361*(grit.y-.5));
        bump+=grainFade*((chips.zx-.5)*.294+gritFade*(grit.rg-.5)*.265);
        float rim=pkRim(pt,known,wear,grain,chips,grit,tint,bump);
        tint/=mix(1.,patina*(1.-.19*damp),rim);
        pkFallen(cpNoise,p,areaPx,grit,wear,.088+.886*verge,tint,bump);
        tint=forestFloor(tint,cpMetres,areaPx,pkSpring);
      }
      rough=.942;
   `)
   if(!k.rebuildGround)groundText={base,lawn,pilgrim,fragment:s.fragmentShader}
 }
 material.needsUpdate=true
 }
 upgrade(road)
 // Sidewalk tiles receive a separate curb-field material during groundBatch.
 // Preserve its surveying pass and apply the same grass shader afterwards.
 if(curbs)road.userData.curbs=(c,h)=>{
   const m=c.group.children.find(o=>o.material===road)
   curbs(c,h)
   if(m&&m.material!==road)upgrade(m.material)
 }
 // CPU collision and edge field at 50 cm spacing. Scan convert the exact
 // municipal ground triangles rather than estimating road and path widths.
 const R=320,N=160,tiles=new Map()
 const id=(x,z)=>floor(x/N)*200+floor(z/N)
 function raster(mask,s,v,I,start=0,end=I.length){
   for(let i=start;i<end;i+=3){
     let a=2*I[i],b=2*I[i+1],c=2*I[i+2]
     if(v[a+1]>v[b+1])[a,b]=[b,a]
     if(v[b+1]>v[c+1])[b,c]=[c,b]
     if(v[a+1]>v[b+1])[a,b]=[b,a]
     const x0=v[a]*.02-.5,y0=v[a+1]*.02-.5,x1=v[b]*.02-.5,y1=v[b+1]*.02-.5,x2=v[c]*.02-.5,y2=v[c+1]*.02-.5
     const main=(x2-x0)/(y2-y0||1),left=(x1-x0)/(y1-y0||1),right=(x2-x1)/(y2-y1||1)
     for(let j=max(0,ceil(y0));j<min(R,y2);j++){
       const x=x0+(j-y0)*main,u=j<y1?x0+(j-y0)*left:x1+(j-y1)*right
       const l=max(0,ceil(min(x,u))),h=min(R,ceil(max(x,u)))
       if(l<h)mask.fill(s,j*R+l,j*R+h)
     }
   }
 }
 function* surveyRows(mask,s,v,I){
   for(let i=0;i<I.length;i+=432){
     raster(mask,s,v,I,i,min(i+432,I.length))
     if(I.length>216)yield
   }
 }
 // Keep the original surveyed turf outside the Great Lawn infields,
 // team seats and backstops. The legacy six centres cover cached builds.
 const diamonds=[[-35,-255,.044],[-31,-357,.20],[-10,-181,-.05],
   [111,-369,PI-.04],[110,-312,PI-.307],[124,-212,PI+.071]]
   .map(([x,z,a])=>({x,z,c:cos(a),s:sin(a)}))
 const azimuth=(window.CityGeo?.theta??Math.atan2(.5387,.8425))-29*PI/180
 const parkC=cos(azimuth),parkS=sin(azimuth)
 const greatZone=(x,z)=>abs(x+1035)<121&&abs(z+7036)<188
 function openOutfield(x,z){
   const u=(x+1060)*parkC-(z+6800)*parkS,v=(z+6800)*parkC+(x+1060)*parkS
   if(((u-42)/99)**2+((v+272)/142)**2>=1)return false
   if(window.Landmarks?.greatLawn?.cuts)return !window.Landmarks.greatLawn.cuts(u,v)
   for(const b of diamonds){
     const dx=u-b.x,dz=v-b.z,t=dx*b.c+dz*b.s
     if(t> -9&&t<29&&abs(dz*b.c-dx*b.s)<26)return false
   }
   return true
 }
 // Keep the inner scan in an ordinary function. A large suspended
 // generator is expensive to resume in the middle of each row.
 function clearances(mask,j0,j1,reverse){
   const d=reverse?-1:1,up=d*R
   for(let j=j0;j<j1;j++){
     let t=reverse?mask.length-1-j*R:j*R,q=t-up
     if(!j){
       for(let i=1;i<R;i++){
         t+=d
         if(mask[t])mask[t]=min(mask[t],mask[t-d]+3)
       }
       continue
     }
     if(mask[t])mask[t]=min(mask[t],mask[q]+3,mask[q+d]+4)
     for(let i=1;i<R-1;i++){
       t+=d;q+=d
       if(mask[t])mask[t]=min(mask[t],mask[t-d]+3,mask[q]+3,mask[q-d]+4,mask[q+d]+4)
     }
     t+=d;q+=d
     if(mask[t])mask[t]=min(mask[t],mask[t-d]+3,mask[q]+3,mask[q-d]+4)
   }
 }
 function writeCells(mask,visible,shade,u,v){
   let j=0,h=4*N*(480*v+u),n=0
   for(;j<N*N;h+=4*(480-N),n+=R){
     const stop=j+N
     for(;j<stop;j++,h+=4,n+=2){
       field[h]=visible[n]&&!mask[n]?255:min(255,(mask[n]+mask[n+1]+mask[n+R]+mask[n+R+1])*3.4)
       // The high bit marks a resident tile. Remaining bits cover the
       // ground before furniture, shrubs or trunk buffers were removed.
       field[h+1]=shade[j];field[h+2]=0
       field[h+3]=128+((visible[n]+visible[n+1]+visible[n+R]+visible[n+R+1])>>3)
     }
   }
 }
 function* region(c){
   const {x,z}=c,mask=new Uint8Array(R*R),shade=new Uint8Array(N*N)
   const runs=window.CityLawnRows?.[floor(x/N)+512*floor(z/N)]
   let lawn=runs?new Uint8Array(1600):null
   if(runs)for(let i=0;i<runs.length;i+=2)lawn.fill(1,runs[i],runs[i]+runs[i+1])
   const ground=c.data.g
   for(const [s,v,I] of ground)if(s===3)yield* surveyRows(mask,255,v,I)
   let trails=null
   for(const [s,v,I] of ground)if(s!==3&&s!==2){
     yield* surveyRows(mask,0,v,I)
     // Only the wooded, unpaved trail network. Never bring verge
     // planting to a bike lane, a bridle road or a surfaced sidewalk.
     if(s===4&&x<=-580&&x+N>=-1530&&(z<=-8430&&z+N>=-9290||z<=-6290&&z+N>=-6700)){
       trails??=new Uint8Array(R*R)
       yield* surveyRows(trails,1,v,I)
     }
   }
   // Retain trees and beds on bridge decks. The Transverse cuts
   // remove planting on the two sunken roadbeds and their stairs only.
   // Apply at half-metre resolution before the clearance transform so
   // broad shrubs stop at the same coping as the much smaller turf.
   const cross=window.CityTransverse
   if(cross?.forPlantCuts&&x<=-570&&x+N>=-1480&&z<=-6700&&z+N>=-7400){
     // The later 5.1/6 m planting margin leaves almost half a metre
     // beyond the furthest point in a 50 cm sample cell.
     const quad=[0,1,2,0,2,3],points=new Float64Array(8)
     cross.forPlantCuts(c,ring=>{
       for(let i=0;i<4;i++){
         points[2*i]=(ring[i][0]-x)*100
         points[2*i+1]=(ring[i][1]-z)*100
       }
       raster(mask,0,points,quad)
     })
     yield
   }
   const visible=mask.slice();yield
   if(lawn&&window.Landmarks?.greatLawn?.clearPlanting&&
      abs(x+80+1035)<201&&abs(z+80+7075)<229){
     // The generalised 4 m run table omits most of the narrow strip
     // around each diamond. Restore only cells in the main oval that
     // contain actual surveyed turf. The half-metre mask remains final.
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const q=i+40*j
       if(lawn[q])continue
       const X=x+i*4+1062,Z=z+j*4+6802
       const u=X*parkC-Z*parkS-42,v=Z*parkC+X*parkS+272
       if((u/98)**2+(v/141)**2>1)continue
       const n=i*8+j*8*R
       if(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7])lawn[q]=1
     }
     yield
   }
   // The south side of the loop wraps around an open lawn facing
   // Turtle Pond. A second strip follows the Delacorte approach.
   // Preserve turf only where the survey actually found grass,
   // excluding the theatre, plinths and steps to the viewing deck.
   let southWalk
   if(abs(x+80+1066)<252&&abs(z+80+6914)<152){
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const X=x+2+i*4+1060,Z=z+2+j*4+6800
       const u=X*parkC-Z*parkS,v=Z*parkC+X*parkS
       if(v< -166||v> -66||u< -158||u>154)continue
       if(u< -111?v> -79:u< -1&&v> -107)continue
       const n=i*8+j*8*R
       if(!(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7]))continue
       southWalk??=new Uint8Array(1600)
       lawn??=new Uint8Array(1600)
       const q=i+40*j
       southWalk[q]=1
       if(u> -64||v< -102||u< -132)lawn[q]||=2
     }
     yield
   }
   function clear(X,Z,A,B,Y=0,keepOutfield=false,start=0,end=R){
     const a=X-x,b=Z-z
     if(abs(a-80)>80+A+B||abs(b-80)>80+A+B)return
     const C=cos(Y),S=sin(Y)
     const w=A*abs(C)+B*abs(S),d=A*abs(S)+B*abs(C)
     for(let j=max(start,floor((b-d)*2));j<min(end,(b+d)*2);j++){
       const u=j*.5+.25-b
       for(let i=max(0,floor((a-w)*2));i<min(R,(a+w)*2);i++){
         const v=i*.5+.25-a
         if(abs(C*v-S*u)>A||abs(C*u+S*v)>B)continue
         if(keepOutfield){
           const q=(i>>3)+40*(j>>3)
           if(southWalk?.[q]||lawn?.[q]&&openOutfield(v+X,u+Z))continue
         }
         mask[j*R+i]=0
       }
     }
   }
   // Leave a narrow strip of worn ground under each actual run of
   // benches. The metre-grid contact survives beyond the sun map.
   let seats
   function seat(X,Z,a,w){
     const r=w*.5
     if(abs(X-x-80)>82+r||abs(Z-z-80)>82+r)return
     clear(X,Z,r+.207,.741,a)
     ;(seats??=[]).push([X-x,Z-z,cos(a),sin(a),r])
   }
   function tree(X,Z,d){
     const a=X-x,b=Z-z
     const r=1.7+min(1,d*1.49)*2.9+(canopy?.stand(X,Z)||0)*1.3
     for(let j=max(0,floor(b-r));j<min(N,b+r);j++)for(let i=max(0,floor(a-r));i<min(N,a+r);i++){
       const n=j*N+i,k=((i+.5-a)**2+(j+.5-b)**2)/(r*r)
       if(k<1)shade[n]=max(shade[n],255*(1-k)**2)
     }
     clear(X,Z,.31+d*.55,.31+d*.55)
   }
   for(let neighbor of k.world.live.values()){
     if(abs(neighbor.x-x)>N||abs(neighbor.z-z)>N||!neighbor.data)continue
     yield
     for(const lot of neighbor.lots||[]){
       const {x0,z0,x1,z1}=lot
       clear((x0+x1)*.5,(z0+z1)*.5,(x1-x0)*.5+1.6,(z1-z0)*.5+1.6)
     }
     const data=neighbor.data.d||{}
     for(let [X,Z,kind,y,w,d] of data.a||[]){
       if(kind==='base')clear(X+sin(y)*d*.54,Z+cos(y)*d*.54,d*.95,d*.88,y)
       else clear(X,Z,w*.5+.68,d*.5+.75,y)
     }
     for(let [X,Z] of data.f||[])clear(X,Z,1.42,1.42)
     for(let [X,Z,d] of data.t||[])if(X>x-7&&X<x+167&&Z>z-7&&Z<z+167)tree(X,Z,d)
     for(const path of data.p||[]){
       for(let j=5;j<path.length-2;j+=2){
         const a=path[0]+path[j]*.1,b=path[1]+path[j+1]*.1,u=path[0]+path[j+2]*.1,v=path[1]+path[j+3]*.1
         clear((a+u)*.5,(b+v)*.5,1.34,hypot(a-u,b-v)*.5+.84,Math.atan2(u-a,v-b))
       }
     }
   }
   // Let the narrow Inscope beds retain a copy of the relevant path
   // and fixture clearances before the larger park exclusions below.
   if(x===-640&&(z===-5440||z===-5600))window.CityCrownLayout?.limits?.(c,mask)
   let place=0
   for(let {name,b,cover,p} of k.world.marks?.places||[]){
     if(!(++place&63))yield
     // A park may be grouped with its surrounding landmark buildings.
     // The footprint of that group is not a building clearance. Keep the
     // ground survey's lawn inside the park, minus the custom raised walks.
     const turf=p?.park?.turf
     if(turf){
       const [L,T,Ri,B]=turf
       if(x+N<L||x>Ri||z+N<T||z>B){
         clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry);continue
       }
       const left=max(0,floor((L-x)*2)),right=min(R,ceil((Ri-x)*2))
       const top=max(0,floor((T-z)*2)),bottom=min(R,ceil((B-z)*2))
       const was=mask.slice()
       clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
       for(let j=top;j<bottom;j++){
         if(j%16===0)yield
         for(let i=left;i<right;i++){
           const n=i+R*j
           if(!was[n])continue
           const a=x+(i+.5)*.5,d=z+(j+.5)*.5
           const [u,v]=p.park.local(a,d)
           if(p.park.grass(u,v))mask[n]=was[n]
         }
       }
       continue
     }
     if(name==='strawberryFields'&&p.clearPlanting){
       if(abs(x+80-b.x)<128&&abs(z+80-b.z)<128)p.clearPlanting(clear,seat)
       continue
     }
     if(name==='dakota'){
       // The 480 m CPW streaming envelope extends through the park as
       // far as West Drive. Stop clearing at the actual park wall.
       // Both gate returns and both signs extend beyond that boundary.
       const half=b.w*.5+1,depth=b.depth*.5+1
       if(abs(x+80-b.x)>80+half+depth||abs(z+80-b.z)>80+half+depth)continue
       const a=b.ry,c=cos(a),s=sin(a),shift=max(0,(half-19.86)*.5)
       clear(b.x-c*shift,b.z+s*shift,half-shift,depth,a)
       for(const [u,v,w,d,t] of [[27.84,-11.79,7.919,.823,0],[26.04,11.73,6.873,.823,0],
          [49.714,-15.913,1.227,.581,2.16],[27.27,-12.11,1.227,.581,0]])
         clear(b.x+u*c+v*s,b.z-u*s+v*c,w,d,a+t)
       continue
     }
     // Kinderberg clears the grade change, both walks and the trellis in
     // parkSouth.maskFurniture. Its rotated bounds include park woodland.
     if(name==='reservoir'||name==='riverside'||name==='highline'||name==='kinderberg')continue
      // Two landmark envelopes extend north over the Dene trail. Keep
      // a tapered patch of surveyed turf in this one tile. Preserve the
      // half-metre cutouts for every path, tree, fixture and other site.
      if(x===-800&&z===-5760&&(name==='gapstow'||name==='parkSouth')){
        const was=mask.slice()
        clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
        for(let j=35;j<193;j++){
          const d=z+.25+.5*j+5703
          const half=34.5*Math.sqrt(max(0,1-(d/39.5)**2))
          if(!half)continue
          const u=-672+.429*d-x
          const a=ceil(2*(u-half)),b=min(R-3,floor(2*(u+half)))
          if(b>a)mask.set(was.subarray(j*R+a,j*R+b),j*R+a)
        }
        yield
        continue
      }
     if((name==='artistsGate'||name==='artisansGate'||name==='davisCenter')&&p.clearPlanting){
       const reach=81+.5*(b.w+b.depth)
       if(abs(b.x-x-80)<reach&&abs(b.z-z-80)<reach)p.clearPlanting(clear)
       continue
     }
     if(name==='fortWashington'&&p.clearPlanting){
       if(x< -3251&&x+N> -3404&&z< -15778&&z+N> -15895)p.clearPlanting(clear)
       continue
     }
     if((name==='fortTryonGarden'||name==='fortTryonBillings')&&p.clearPlanting){
       if(x< -3348&&x+N> -3610&&z< -15784&&z+N> -16198)p.clearPlanting(clear)
       continue
     }
     if(name==='northPool'&&p.clearPlanting){
       if(x< -1340&&x+N> -1519&&z< -8513&&z+N> -8664)p.clearPlanting(clear)
       continue
     }
     if(name==='northRavine'&&p.clearPlanting){
       if(x< -1088&&x+N> -1355&&z< -8628&&z+N> -8927)p.clearPlanting(clear)
       continue
     }
     if((name==='northWoods'||name==='northHuddlestone')&&p.clearPlanting){
       if(abs(b.x-x-80)<155&&abs(b.z-z-80)<155)p.clearPlanting(clear)
       continue
     }
     if(name==='greatLawn'){
       if(p.clearPlanting){
         if(abs(x+80+1037)<235&&abs(z+80+7126)<329)p.clearPlanting(clear,seat)
         continue
       }
       // The two northern practice grounds are outside the mown oval.
       for(const {X,Z} of p.fields)clear(X,Z,24,23,b.ry)
       continue
     }
     // The park pavilion batches span hundreds of metres between
     // buildings. Keep their individual sites clear without sterilising
     // the woods between them. Custom paths and gardens keep their masks.
     // Vista Rock's authored beds and mapped footpaths end 55 m
     // south of the anchor. Leave the southern Ramble to the survey.
     if(name==='belvedere'){
       const offset=(b.depth*.5-55)*.5
       const X=b.x-offset*sin(b.ry),Z=b.z-offset*cos(b.ry),w=b.w*.5+1,d=b.depth*.5-offset+1
       if(abs(X-x-80)>80+w+d||abs(Z-z-80)>80+w+d)continue
       // The ballfield exception tests six infield polygons per cell.
       // Yield between stripes of the Great Lawn instead of testing a
       // 160 m sheet in the same frame as a new batch of grass.
       if(lawn)for(let j=0;j<R;j+=12){clear(X,Z,w,d,b.ry,true,j,j+12);yield}
       else clear(X,Z,w,d,b.ry)
       continue
     }
     if(name==='isleMeer'&&abs(z+80+9234)<247){
       if(p.pathSeats)for(let a of p.pathSeats)seat(...a)
       if(p.pathLights)for(let [X,Z] of p.pathLights)clear(X,Z,.341,.341)
     }
     // Six pavilions share a 722 by 419 m envelope over North Woods.
     // Retain their local clearance and the larger garden and pool
     // sites, without removing the forest floor around the Ravine.
     if((name==='isleRamble'||name==='isleSheep'||name==='isleDairyOuter'||name==='isleMeer')&&cover?.length){
       for(const {box:[l,t,r,d]} of cover)clear((l+r)/2,(t+d)/2,(r-l)/2+5,(d-t)/2+5)
       if(name==='isleRamble')clear(-837,-6413,40,24,-.768)
       if(name==='isleMeer'){
         // Fallback footprints when the detailed sites are not loaded.
         if(!window.Landmarks?.davisCenter)clear(-1076,-9018,47,61,-.31)
         clear(-905,-9234,21,16,.346)
       }
       if(name==='isleDairyOuter'){
         clear(-1274,-5719,45,43,.28)
       }
       continue
     }
     clear(b.x,b.z,b.w*.5+1,b.depth*.5+1,b.ry)
   }
   if(abs(x+80+1032)<104&&abs(z+80+6889)<91){
     // Worn landings inside the two partial rings on Turtle Pond.
     // The same low-frequency earth channel darkens each stone foot.
     seat(-1015.48,-6885.1,1.178,5.02)
     seat(-1014.48,-6885.42,1.348,4.12)
     seat(-1016.45,-6885.36,.934,3.22)
     seat(-1048.11,-6893.69,.626,2.42)
     for(const [X,Z,w,d,,a]of turtleSites){
       seat(X,Z,a,w*1.29)
       clear(X,Z,w+.342,d+.342,a)
     }
     // Where the turf has worn through, lower its coverage before
     // the existing dirt-edge filter and half-metre clearance passes.
     function wear(X,Z,a,w,d){
       const C=cos(a),S=sin(a),reach=w+d
       for(let j=max(0,floor((Z-z-reach)*2));j<min(R,(Z-z+reach)*2);j++)
         for(let i=max(0,floor((X-x-reach)*2));i<min(R,(X-x+reach)*2);i++){
           const u=x+.25+.5*i-X,v=z+.25+.5*j-Z
           const r=((u*C-v*S)/w)**2+((v*C+u*S)/d)**2
           const n=i+j*R
           if(r<1.23){
             visible[n]*=clamp(1.62*r-.976)
             if(r<.766)mask[n]=0
           }
         }
     }
     wear(-1015.39,-6885.47,1.231,3.82,2.282)
     wear(-1015.32,-6882.56,1.566,2.16,1.128)
     wear(-1017.25,-6886.32,.538,1.923,1.403)
     wear(-1047.95,-6893.15,-.191,2.835,1.937)
     yield
   }
   clear(hard.x,hard.z,7.918,28.29,.1743)
   clear(soft.x,soft.z,7.62,23.76,.51141)
   clear(-908.76,-5780.65,2.771,22.736,.51141)
   if(pine&&abs(x+80+1168)<168&&abs(z+80+7237)<160){
     // The Pinetum is open even beneath the evergreen branches.
     // Keep the separate ground and trunk masks at half-metre scale.
     for(let j=0;j<40;j++)for(let i=0;i<40;i++){
       const n=i*8+j*8*R
       if(!(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7]))continue
       if(!pine.open(x+2+i*4,z+2+j*4))continue
       lawn??=new Uint8Array(1600)
       lawn[i+40*j]||=2
     }
     for(const [X,Z,a]of pine.tables){
       for(const side of [-.537,.537])seat(X+sin(a)*side,Z+cos(a)*side,a,1.985)
     }
     for(const [X,Z]of pine.posts)clear(X,Z,.38,.38)
     yield
   }
   if(abs(x+80+998)<135&&abs(z+80+5911)<133){
     const {X,Z,angle,bed}=lilacLayout()
     clear(X,Z,.805,.772,angle)
     for(const [x,z,w]of bed)tree(x,z,w*.036)
   }
   if(abs(x+80+1085)<239&&abs(z+80+5800)<242){
     const {lights,bays,gaps,strips}=meadowPaths()
     // Leaf-on survey omitted the grass beneath the perimeter trees.
     // The winter imagery shows open ground from every gate. Restore
     // these cells to short turf, still clipped by the actual paving.
     for(let j=0;j<40;j++){
       const strip=strips.get(z+2+j*4)
       if(!strip||strip[0]>=x+160||strip[1]<x)continue
       lawn??=new Uint8Array(1600)
       for(let i=max(0,floor((strip[0]-x)/4));i<=min(39,floor((strip[1]-x)/4));i++){
         const n=i*8+j*8*R
         if(visible[n]||visible[n+7]||visible[n+7*R]||visible[n+7*R+7])lawn[40*j+i]||=2
       }
     }
     for(const [X,Z]of lights)clear(X,Z,.384,.384)
     for(const {x:X,z:Z,w,c,s}of bays)clear(X+w*.5*c,Z-w*.5*s,w*.51,.316,Math.atan2(s,c))
     for(const [X,Z,a,r]of gaps){
       // Scattered worn patches become a softer trace beyond the gates.
       for(let j=0;j<3;j++){
         const d=.437+j*.789
         seat(X+d*sin(a),Z+d*cos(a),a,2*r*(1.-.317*j))
       }
     }
   }
   yield
   for(let index=0;index<rocksites.length;index++){
     const [X,Z,w,h,,a]=rocksites[index]
     if(abs(X-x-80)>80+w+h||abs(Z-z-80)>80+w+h)continue
     if(index<firstRock)clear(X,Z,w*1.07+.36,h*1.06+.36,a)
     else{
       // The planting line follows the exposed stone. A rectangular
       // clearing here used to leave a conspicuous lawn around every toe.
       const C=cos(a),S=sin(a),rad=w+h+.5
       for(let j=max(0,floor(2*(Z-z-rad)));j<min(R,2*(Z-z+rad));j++)
         for(let i=max(0,floor(2*(X-x-rad)));i<min(R,2*(X-x+rad));i++){
           const u=i*.5+.25+x-X,v=j*.5+.25+z-Z
           const U=(u*C-v*S)/(w+.046),V=(u*S+v*C)/(h+.046)
           if(U*U+V*V<edgeRadius(index,Math.atan2(V,U))**2)mask[j*R+i]=0
         }
     }
     for(let j=max(0,floor(Z-z-w-h));j<min(160,Z-z+w+h);j++)for(let i=max(0,floor(X-x-w-h));i<min(160,X-x+w+h);i++){
       const u=i+.5+x-X,v=j+.5+z-Z
       const d=((u*cos(a)-v*sin(a))/w)**2+((v*cos(a)+u*sin(a))/h)**2
       shade[j*N+i]=max(shade[j*N+i],255*clamp(2.54-1.57*d))
     }
   }
   // The shoulder of the low ledge has a close dark edge in the grass.
   // Keep this in the same field as the taller rocks. At oblique angles
   // the transition then survives outside the moving sun shadow.
   if(abs(x+80-ribX)<85&&abs(z+80-ribZ)<89){
     for(let i=0;i<ledgeCm.length;i++){
       const h=ledgeCm[i]
       if(h<0)continue
       const U=(i%11)*.5-2,V=floor(i/11)*.5-7.5
       const X=ribX-x+ribC*U+ribS*V,Z=ribZ-z+ribC*V-ribS*U
       for(let a=max(0,floor(X-1.61));a<min(N,X+1.61);a++)
         for(let b=max(0,floor(Z-1.61));b<min(N,Z+1.61);b++){
           const d=(a+.5-X)**2+(b+.5-Z)**2
           shade[b*N+a]=max(shade[b*N+a],min(255,(436+.7*h)*(1.-d*.491)))
         }
     }
   }
   yield
   // Two chamfer passes give path clearance in sixths of one metre.
   for(let j=0;j<R;j+=32){clearances(mask,j,j+32,false);yield}
   for(let j=0;j<R;j+=32){clearances(mask,j,j+32,true);yield}
   const u=(floor(x/N)%3+3)%3,v=(floor(z/N)%3+3)%3
   writeCells(mask,visible,shade,u,v)
   if(seats)for(const [X,Z,C,S,w] of seats){
     const A=abs(C)*w+1.66,B=abs(S)*w+1.66
     for(let j=max(0,floor(Z-B));j<min(N,ceil(Z+B));j++)for(let i=max(0,floor(X-A));i<min(N,ceil(X+A));i++){
       const a=i+.5-X,b=j+.5-Z,h=4*((j+N*v)*480+i+N*u)+2
       const d=max(0,abs(a*C-b*S)-w)**2+(a*S+b*C+.122)**2
       if(d<1.911)field[h]=max(field[h],177*(1.-d/1.911)**2)
     }
   }
   for(const site of flowerSites)if(x===site.X&&z===site.Z){
     const tile={x,z,u,v,mask,shade}
     if(!site.bed)yield* flowerRoots(tile,site)
     for(const [a,b,w] of site.bed)plantShade(tile,a,b,.612+.565*w,site.wood?237:142)
   }
   context.needsUpdate=true
   return {x,z,u,v,mask,shade,lawn,trails,source:c}
 }
 // Eight source sprays in a single cutout atlas. Leaves follow each stem.
 function* botanical(canvas,low=eco,random=rnd){
   const s=low?160:336,r=random(2502)
   const el=canvas?canvas(4*s,2*s):document.createElement('canvas')
   if(!canvas){el.width=4*s;el.height=2*s}
   const c=el.getContext('2d',canvas?{willReadFrequently:true}:undefined)
   c.scale(s/224,s/224)
   function stem(a,b,x,y,w,tone){
     c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=tone;c.lineWidth=w;c.stroke()
   }
   function leaf(x,y,t,w,h,color){
     // A slightly bowed lanceolate outline reads differently on the
     // feathered fronds, the broader bramble and the oval flower petals.
     c.fillStyle=color;c.beginPath()
     if(h<=w*1.09)c.ellipse(x,y,w,h,t,0,TAU)
     else{
       const u=cos(t)*w,v=sin(t)*w,p=sin(t)*h,q=-cos(t)*h
       c.moveTo(x-p,y-q)
       c.bezierCurveTo(x-p*.45+u*1.42,y-q*.45+v*1.42,x+p*.37+u,y+q*.37+v,x+p,y+q)
       c.bezierCurveTo(x+p*.27-u*.87,y+q*.27-v*.87,x-p*.32-u*1.57,y-q*.32-v*1.57,x-p,y-q)
     }
     c.fill()
   }
   // Two sides of an arched leaf tilt in different directions.
   // A small warm midrib remains on the broader, sunward faces.
   function folded(x,y,a,w,L,hue,sat,light){
     const p=sin(a)*L,q=-cos(a)*L,u=cos(a)*w,v=sin(a)*w
     const side=r()>.44?1:-1
     for(let s=-1;s<=1;s+=2){
       const bow=s*(.91+.69*r()),blend=s===side?1.15:.786
       c.fillStyle='hsl('+hue+','+sat+'%,'+light*blend+'%)'
       c.beginPath();c.moveTo(x,y)
       c.bezierCurveTo(x+.23*p+u*bow,y+.23*q+v*bow,x+.71*p+u*bow*.93,y+.71*q+v*bow,x+p,y+q)
       c.quadraticCurveTo(x+.5*p-.17*u,y+.5*q-.17*v,x,y);c.fill()
     }
     if(light>27&&L>8.4){
       stem(x,y,x+.83*p,y+.83*q,.399,'#e4da8c93')
       if(L>10.1){
         c.beginPath()
         for(let j=0;j<3;j++){
           const k=.161+.172*j
           c.moveTo(x+k*p,y+k*q)
           c.lineTo(x+(k+.174)*p+side*.677*u,y+(k+.174)*q+side*.677*v)
         }
         c.lineWidth=.311;c.strokeStyle='#f9eb9964';c.stroke()
       }
     }
   }
   function* tuft(species){
     if(species===3){
       // The central rachis continues through the arch of each frond.
       for(let b=0;b<11;b++){
         const p=(b+r())/11*2-1,k=1-abs(p),Y=97+k*82+r()*28
         const X=112+p*(73+r()*27),u=112+(r()-.5)*38
         let x=u,y=221
         for(let i=1;i<=17;i++){
           const f=i/17,q=f/(.47+.53*f)
           const a=u+(X-u)*f,B=221-Y*q+abs(p)*f*f*33
           stem(x,y,a,B,1.81-1.32*f,i<5?'#5c5629':'#94a548')
           if(i>3)for(let s of [-1,1]){
             const t=1.24*p*f+s*(1.17-.42*f)+r()*.36
             const L=(14+20*sin(PI*f))*(1.22-.53*f)*(.72+r()*.33)
             const lum=19+13*f+r()*14+3*s+5*k
             leaf(a+.46*sin(t)*L,B-.46*cos(t)*L,t,1.11+r()*1.88,.53*L,
               'hsl('+(80+r()*21)+',42%,'+lum+'%)')
           }
           x=a;y=B
         }
         if(b===5)yield
       }
     }else if(species===1||species===2){
       // Late seedheads, sedges and occasional branched white asters.
       const floret=species===2
       for(let i=0;i<71;i++){
         const s=r()-.5,u=112+s*103,v=222-r()*11
         const X=112+s*149+(r()-.5)*66,Y=44+r()*112+37*abs(s)
         const lean=(r()-.5)*98,dx=.51*(u+X)+lean,dy=Y-37*r()
         const w=.3+r()*1.72
         c.fillStyle='hsl('+(69+r()*27)+',42%,'+(19+22*r())+'%)'
         c.beginPath();c.moveTo(u-w,v)
         c.quadraticCurveTo(dx-w,dy,X,Y)
         c.quadraticCurveTo(dx+w,dy+1.53*w,u+w,v);c.fill()
       }
       for(let i=0;i<(floret?8:12);i++){
         let x=112+(r()-.5)*52,y=219
         const X=112+(r()-.5)*146,Y=16+r()*107
         for(let j=1;j<=7;j++){
           const t=j/7,U=x+(X-x)/(8-j),V=219-(219-Y)*t
           stem(x,y,U,V,1.47-.83*t,floret?'#718131':'#b79852')
           if(floret&&j>=3){
             const s=j%2?1:-1,a=U+17*s*r(),b=V-13*r()
             stem(U,V,a,b,.77,'#877a3d')
             folded(U,V,s*(1.2+r()),2.76,11,85,44,31+8*r())
             if(j>=5){
               for(let h=0;h<7;h++){
                 const a1=h*.897,l=1.82+r()*1.79
                 leaf(a+l*cos(a1),b+.67*l*sin(a1),a1,2.71,1.31,h<4?'#ddd0b2':'#fff5d4')
               }
               leaf(a,b,0,1.6,1.2,'#cb912e')
             }
           }
           x=U;y=V
         }
         if(!floret)for(let j=0;j<7;j++){
           const s=j%2?1:-1
           leaf(x+1.56*s,y+j*1.76,s*.68,.79,4.66,j>2?'#bcaf64':'#e8cf89')
         }
       }
     }else{
       const cane=species===7,young=species===0,cool=species===5,flower=species===6
       const count=young?3:cane?6:9
       const hue0=young?86:cane?81:cool?101:flower?82:76
       const phase=r()*TAU,offset=(r()-.5)*27
       for(let b=0;b<count;b++){
         const p=(b+.89*r())/count*2-1
         const lean=young?b===0?-.43:b===1?.61:.013:p
         const start=112+(young?offset:(r()-.5)*(cane?61:77))
         const X=112+lean*(young?77:cane?94:88)
         const reach=(young?199:cane?143:173)+19*sin(7*p+phase)-r()*28
         const rise=reach*(1-(young?.53:cane?.16:.33)*abs(lean))
         const bow=(r()-.5)*45,knee=cane?47:young?0:22
         let x=start,y=222
         const ch=sin(phase+2.81*b),hue=hue0+11*ch+r()*7
         const nodes=young?12:8
         for(let j=1;j<=nodes;j++){
           const f=j/nodes
           const u=start+(X-start)*f+bow*sin(PI*f)
           const v=222-rise*f*(1.73-.73*f)-knee*sin(PI*f)
           const wood=(young?3.18:1.93)*(1.11-.91*f)
           stem(x,y,u,v,wood,j<4?'#5b4933':'#746630')
           if(j>(young?3:0)){
             const arms=(young||!cane&&j<7)?2:1
             for(let a=0;a<arms;a++){
               const s=(a+j)%2?1:-1
               const extent=min(95-s*(u-112),(.58+.54*r())*(young?76:cane?33:41)*(.99-.29*f))
               const lift=1.4+r()*24+(young?5:0)
               let A=u,B=v
               const pair=young?8:cane?7:6
               for(let h=1;h<=pair;h++){
                 const t=h/pair
                 const U=u+extent*t*s,V=v-t*lift-6.7*sin(PI*t)+1.65*sin(3.09*h)
                 stem(A,B,U,V,.79+.33*(1.-t),'#676234')
                 const a0=h%2?1.71:.247
                 const bearing=s*(a0+.41*lean+.95*(r()-.5))
                 const L=(young?6.92:cane?10.53:cool?8.76:9.37)*(.61+.67*r())
                 const w=L*(cool?.242:cane?.323:.302)*(.81+.36*r())
                 const sun=sin(4.91*f+phase)+.76*ch
                 const lum=13.2+f*11.9+12.8*r()+sun*3.3+3.2*s+2.4*t
                 folded(U,V,bearing,w,L,hue+r()*11,36+12*r(),lum)
                 if(h===pair||h===2&&r()>.74)folded(U,V,bearing-1.17*s,.851*w,.89*L,hue+3,38,lum+3)
                 A=U;B=V
               }
             }
           }
           x=u;y=v
         }
         if(flower&&r()>.36){
           // Branched cream racemes above the outer shoots.
           const u=x-5+10*r(),v=y-8-r()*12
           stem(x,y,u,v,.72,'#8a8c40')
           for(let i=0;i<19;i++){
             const f=i/19
             leaf(x+f*(u-x)+(r()-.5)*(9-5*f),y+f*(v-y),r(),1.42,1.74,r()<f?'#f5e9c6':'#b7a483')
           }
         }
         if(b%3===1)yield
       }
     }
     const grad=c.createLinearGradient(0,19,0,222)
     grad.addColorStop(0,'rgba(226,242,153,.097)')
     grad.addColorStop(.57,'rgba(32,51,23,.076)')
     grad.addColorStop(1,'rgba(32,28,18,.394)')
     c.globalCompositeOperation='source-atop';c.fillStyle=grad;c.fillRect(0,0,224,224)
   }
   for(let i=0;i<8;i++){
     c.save();c.translate(i%4*224,(i>>2)*224);c.beginPath();c.rect(4,3,216,218);c.clip()
     yield*tuft(i);c.restore();yield
   }
   if(canvas)return c.getImageData(0,0,el.width,el.height).data
   const map=new T.CanvasTexture(el);map.anisotropy=low?1:2
   map.colorSpace=T.SRGBColorSpace;map.name='Park · summer understorey'
   return map
 }
 let foliage,atlas,brush,leafDepth,bank
 function acceptAtlas(map){
   atlas=map;brush=null
   if(bank){bank.map.dispose();bank.map=atlas;bank.needsUpdate=true}
 }
 const nursery=window.CityBotanical?.prepare?.(k,botanical,data=>{
   const s=eco?160:336
   if(atlas||data?.length!==s*s*32)return
   const map=new T.DataTexture(new Uint8Array(data.buffer),4*s,2*s,T.RGBAFormat)
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
   map.generateMipmaps=true;map.flipY=true;map.anisotropy=eco?1:2
   map.colorSpace=T.SRGBColorSpace;map.name='Park · summer understorey'
   map.needsUpdate=true
   acceptAtlas(map)
 })
 const time={value:0},reach={value:89},grassReach={value:15}
 let target=89,grassTarget=15
 function fronds(limit,range){
   if(range<=30)return lawn(limit,range)
   if(!foliage){
     foliage=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,alphaTest:.318,alphaToCoverage:!eco,vertexColors:false})
     function project(s,depth=false){
       s.uniforms.pkTime=time;s.uniforms.pkReach=reach;s.uniforms.pkEye={value:k.eye}
       s.uniforms.pkWind=windForce
       s.vertexShader='attribute vec4 foot,habit;uniform vec3 pkEye;uniform float pkTime,pkReach,pkWind;varying vec4 pkHue;\n'+s.vertexShader
       .replace('#include <uv_vertex>',`
         #include <uv_vertex>
         float id=floor(habit.z);
         // Mirror alternate fans while keeping each foot stationary.
         vec2 uvPlant=vec2(fract(habit.z*19.)>.5?1.-uv.x:uv.x,uv.y);
         vMapUv=(vec2(mod(id,4.),1.-floor(id*.25))+uvPlant)/vec2(4.,2.);
         // Through each stand, shift from cool sheltered shoots on the
         // lower bank to slightly warmer ridges catching the skyline.
         float bank=sin(.518*foot.x+.389*foot.z)+.69*cos(foot.x*.227-foot.z*.411);
         float canopy=sin(.104*foot.x+.293*foot.z)-.76*cos(.616*foot.z-.381*foot.x);
         float value=habit.w*(.932+.083*bank+.059*canopy);
         pkHue=vec4(value,clamp(.403+.27*fract(habit.z)+.158*canopy,0.,1.),uv.y,uv.x);
       `)
       .replace('#include <beginnormal_vertex>',`
         // Individual stems rise, then bow outward. A single plane normal
         // left a tube of constant brightness down each spray.
         float angle=floor(foot.w)/128.;
         float turn=fract(habit.z*17.)-.5;
         vec2 across=vec2(cos(angle),sin(angle));
         vec2 lean=across*(uv.x-.5)*1.55+vec2(-across.y,across.x)*(.539+.52*turn);
         vec3 objectNormal=normalize(vec3(lean.x,.331+.953*uv.y,lean.y));
       `)
       .replace('#include <begin_vertex>',`
         float a=floor(foot.w)/128.;
         vec2 tangent=vec2(cos(a),sin(a));
         float wind=pkTime*.894-dot(foot.xz,vec2(.2376,.1056))+.47*sin(pkTime*1.73-foot.x*.424-foot.z*.297);
         float sight=distance(foot.xyz,pkEye);
         float size=1.-smoothstep(pkReach*.76,pkReach,sight);
         // Let off-trail walkers part the nearest leaves without letting
         // camera-scale cards fill the view. Keep planted roots stationary.
         float clear=smoothstep(habit.x*.5+.47,habit.x*.75+1.02,distance(pkEye.xz,foot.xz));
         size*=mix(.29,1.,max(clear,smoothstep(2.4,5.6,abs(pkEye.y-foot.y))));
         float u=uv.x-.5;
         vec3 transformed=foot.xyz;
         float habitBias=fract(habit.z*31.)-.5;
         vec2 d=tangent*((.893+.107*uv.y)*u+.173*uv.y*habitBias)*habit.x;
         // Fold each half along the central stem, leaving a continuous
         // base. An isolated raised centre used to split a grazing fan
         // into four disconnected triangles on a downhill sight line.
         float fold=(1.-4.*u*u)*uv.y;
         float outward=fract(habit.z*13.6)-.5;
         transformed.xz+=size*(d+vec2(-tangent.y,tangent.x)*(uv.y*habit.y*(.201+.319*habitBias+.594*u*habitBias)+habit.x*fold*(.138+.169*outward)));
         transformed.xz+=size*uv.y*uv.y*habit.y*pkWind*vec2(.032,.014)*sin(wind);
         transformed.y+=habit.y*uv.y*size*(.968+.56*u*habitBias+(.084+.141*outward)*fold)+u*(fract(foot.w)-.5)*2.*size;
       `)
       if(!depth)summerLight(s)
     }
     foliage.onBeforeCompile=s=>project(s)
     foliage.customProgramCacheKey=()=> 'park-understorey9'
     // Share the cutout and the viewer's falloff with the shadow camera,
     // including wind. Flat grass clumps deliberately skip this pass.
     if(!eco){
       leafDepth=new T.MeshDepthMaterial({map:atlas,side:T.DoubleSide,alphaTest:.41,depthPacking:T.RGBADepthPacking})
       leafDepth.onBeforeCompile=s=>project(s,true)
       leafDepth.customProgramCacheKey=()=> 'park-understorey9-depth'
     }
   }
   const g=new T.InstancedBufferGeometry()
   const points=[-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],uv=[0,0,1,0,1,1,0,1],normals=[0,1,0,0,1,0,0,1,0,0,1,0]
   if(!eco){points.push(0,0,0,0,1,0);uv.push(.5,0,.5,1);normals.push(0,1,0,0,1,0)}
   g.setAttribute('position',new T.Float32BufferAttribute(points,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(eco?[0,1,2,0,2,3]:[0,4,5,0,5,3,4,1,2,4,2,5])
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(limit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('foot',new T.InterleavedBufferAttribute(buf,4,0))
   g.setAttribute('habit',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mesh=new T.Mesh(g,foliage)
   if(leafDepth){mesh.castShadow=true;mesh.customDepthMaterial=leafDepth}
   mesh.name='Understorey '+range+' m';mesh.frustumCulled=false
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false
   group.add(mesh)
   return {g,mesh,buf,limit,range}
 }
 // The stationary, hand-placed sprays around bridges share the same
 // sheet as the moving understorey. Their roots and bends are in the mesh.
 // A cold jump may request the banks while the sheet is still being drawn.
 function bankPlants(){
   if(bank)return bank
   const map=atlas||new T.DataTexture(new Uint8Array(4),1,1,T.RGBAFormat)
   if(!atlas)map.needsUpdate=true
   bank=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.318,alphaToCoverage:!eco,vertexColors:true})
   bank.name='Park · rooted sprays';bank.userData.parkPlantSheet=true
   bank.onBeforeCompile=s=>{
     s.vertexShader='varying vec4 pkHue;\n'+s.vertexShader
     .replace('#include <uv_vertex>',`
       #include <uv_vertex>
       pkHue=vec4(1.,.53,fract(2.*uv.y),fract(4.*uv.x));
     `).replace('#include <beginnormal_vertex>',`
       vec3 objectNormal=normalize(vec3(normal.x,.541+.37*pkHue.z+.41*normal.y,normal.z));
     `)
     summerLight(s)
   }
   bank.customProgramCacheKey=()=> 'park-rooted-2'
   return bank
 }
 function summerLight(s){
       s.uniforms.pkAutumn=autumn;s.uniforms.pkSpring=spring;s.uniforms.pkSky=skyFill
       const light=T.ShaderChunk.lights_lambert_pars_fragment.replace(
         'vec3 irradiance = dotNL * directLight.color;',`
           float turn=dot(geometryNormal,directLight.direction);
           float through=saturate(-dot(geometryViewDir,directLight.direction));
           float wrap=.76*saturate((turn+.26)*.82)+.089;
           float scatter=.114*saturate(-turn)+through*through*(.121+.174*through);
           vec3 irradiance=directLight.color*(wrap+vec3(.941,1.,.51)*scatter*(.37+.75*pkHue.z));
         `)
       s.fragmentShader='varying vec4 pkHue;uniform float pkAutumn,pkSpring;uniform vec3 pkSky;\n'+s.fragmentShader
       .replace('#include <lights_lambert_pars_fragment>',light)
       .replace('#include <alphatest_fragment>',`
         vec3 face=cross(dFdx(vViewPosition),dFdy(vViewPosition));
         float facing=abs(dot(normalize(face),normalize(vViewPosition)));
         float exposed=smoothstep(.036,.872,pkHue.z+.132*abs(pkHue.w-.5));
         vec3 flush=mix(vec3(.82,.926,1.202),vec3(1.149,1.033,.77),pkHue.y);
         // Correct the dark fringe where translucent leaf edges mix
         // with transparent black inside a small mip.
         diffuseColor.rgb*=pkHue.x*flush*(.701+.492*exposed)*(1.+.71*(1.-diffuseColor.a));
         float distanceFade=smoothstep(4.,38.,length(vViewPosition));
         diffuseColor.a*=smoothstep(.069,.274,facing)*(1.+.748*distanceFade);
         #include <alphatest_fragment>
       `).replace('#include <normal_fragment_begin>',`
         #include <normal_fragment_begin>
         normal*=faceDirection;
         if(pkAutumn>.001){
           float exposed=smoothstep(.12,.94,pkHue.z);
           float turn=pkAutumn*smoothstep(.137,.854,.641*pkHue.y+.37*exposed);
           float grass=smoothstep(.468,.721,vMapUv.y);
           vec3 straw=mix(vec3(1.48,.831,.736),vec3(2.153,1.116,.563),grass);
           diffuseColor.rgb*=mix(vec3(1.),straw,turn);
         }
         diffuseColor.rgb*=mix(vec3(1.),vec3(1.129,1.253,.947),pkSpring*(.62+.37*pkHue.z));
         totalEmissiveRadiance+=diffuseColor.rgb*vec3(.203,.216,.174)*pkSky;
       `)
       // In this Three revision opaque Lambert writes alpha one. Return
       // the thin leaf edge to the existing multisample target after it.
       if(!eco)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
         float fringe=.39+.61*smoothstep(.297,.58,diffuseColor.a);
         #include <opaque_fragment>
         gl_FragColor.a=fringe;
       `)
 }
 let mown
 function lawn(limit,range){
   // Blades routinely cover only a small fraction of a pixel. Sampling
   // outside the triangle extrapolates a tip to white with MSAA.
   const varying=(k.renderer?.capabilities?.isWebGL2?'centroid ':'')+'varying vec3 pkTint;\n'
   mown=new T.MeshLambertMaterial({side:T.DoubleSide})
   mown.onBeforeCompile=s=>{
     s.uniforms.pkTime=time;s.uniforms.pkMown=grassReach
     s.uniforms.pkWind=windForce;s.uniforms.pkAutumn=autumn;s.uniforms.pkSpring=spring
     s.vertexShader='attribute vec4 foot,habit;uniform float pkTime,pkMown,pkWind,pkAutumn,pkSpring;'+varying+s.vertexShader
     .replace('#include <beginnormal_vertex>',`
       bool meadow=habit.z>896.;
       vec3 objectNormal=vec3(0.,1.,0.);
       vec3 fibre=vec3(.5);
       if(meadow){
         // Every vertex on one blade carries the same small seed. A
         // second seed comes from its clump, so the same twelve stems
         // never make a repeated silhouette across the whole field.
         vec3 key=fract(normal.y*vec3(.7581,.4173,.2377)+vec3(habit.w,fract(habit.z),foot.w*.011));
         key+=dot(key,key.yzx+12.67);
         fibre=fract((key.xxy+key.yzz)*key.zyx);
         vec2 azimuth=position.xz*.827+.747*(fibre.xy-.5);
         objectNormal=normalize(vec3(azimuth.x,1.,azimuth.y));
       }
     `)
     .replace('#include <begin_vertex>',`
       bool cutLawn=habit.z>=512.&&!meadow;
       float range=distance(foot.xyz,cameraPosition);
       // Individual tufts disappear at different ranges. Keep the
       // population under budget without exposing an 8 m patch boundary.
       float rank=mod(floor(foot.w),32.)/31.;
       float limit=3.91+10.72*rank*rank;
       float crown=1.-(cutLawn?smoothstep(.63*limit,limit,range):smoothstep(.529*pkMown,pkMown,range));
       if(meadow){
         // Pigment noise supplies a continuous rank. A long tail of
         // larger tufts bridges the projected texture into the distance.
         float tail=fract(habit.z*11.);
         tail*=tail;tail*=tail;tail*=tail;
         limit=3.487+11.151*tail;
         crown=1.-smoothstep(.59*limit,limit,range);
       }
       float a=floor(foot.w)/128.;
       vec2 tangent=vec2(cos(a),sin(a));
       // Widen the bases of individual leaves as they become subpixel.
       // The cluster footprint and the tip locations remain fixed.
       float span=smoothstep(2.,11.,range);
       vec2 stemXZ=position.xz+normal.xz*(.22+span*1.24);
       if(meadow){
         vec2 root=position.xz*.771+.381*(fibre.xy-.5);
         root*=inversesqrt(max(1.,dot(root,root)*3.351));
         stemXZ=root+normal.xz*(.224+span*1.184);
         // Keep a few tall tips while laying the rest closer to the
         // cut surface. Individual tips fade before the whole cluster.
         crown*=mix(.593,1.119,fibre.z)*mix(1.,.641+.419*fibre.x,span);
       }
       vec2 d=mat2(tangent.x,tangent.y,-tangent.y,tangent.x)*stemXZ;
       vec3 transformed=foot.xyz;
       float dy=position.y*habit.y*crown;
       transformed.xz+=d*habit.x;
       float gust=sin(pkTime*1.38-dot(foot.xz,vec2(.347,.154)));
       transformed.xz+=position.y*dy*(vec2(.117,.052)*pkWind*gust+vec2(0.,.124));
       // Each clump spans a plane, unlike a single upright flower card.
       // Match both components of the slope so no blade floats downhill.
       float across=cutLawn?0.:(floor(habit.z)-(meadow?1152.:128.))/256.;
       transformed.y+=dy+(fract(foot.w)-.5)*2.*stemXZ.x+across*stemXZ.y;
       float season=clamp(fract(habit.z)*.85+position.z*.48,0.,1.);
       float flush=fract(foot.w*.223+foot.x*.36);
       pkTint=mix(vec3(.128,.195,.046),vec3(.211,.252,.085),season)*habit.w*(.842+.459*position.y);
       pkTint*=mix(vec3(.893,.936,.881),vec3(1.16,1.052,.932),flush);
       // Short leaves transmit more daylight than the woodland fringe.
       // A low, warm underside keeps the roots visible as they taper.
       if(cutLawn){
         pkTint=mix(vec3(.17,.242,.076),pkTint,.71)*vec3(1.236,1.24,1.124);
       }
       if(meadow){
         bool diamondLawn=foot.z< -6500.;
         vec2 local=foot.xz+(diamondLawn?vec2(1060.,6800.):vec2(1057.,5810.));
         vec2 along=diamondLawn?vec2(${parkS},${parkC}):vec2(.936,.352);
         float line=dot(local,vec2(-along.y,along.x))+.72*sin(.034*dot(local,along)+.031*local.y);
         float lay=clamp(sin(1.062*line)*1.735,-1.,1.);
         transformed.xz+=dy*(along*.376*lay+.211*tangent+.223*(fibre.yx-.5));
         vec3 stem=mix(vec3(.067,.173,.012),vec3(.294,.415,.039),.57*season+.43*flush);
         float pale=step(.894,season)*.58;
         vec3 green=mix(stem,vec3(.318,.298,.074),pale);
         float tip=position.y*(.886+.214*fibre.x);
         vec3 shoot=green*habit.w*(.612+1.194*tip);
         vec3 mownTone=diamondLawn?vec3(.114,.207,.032):vec3(.143,.221,.041);
         float bank=diamondLawn?smoothstep(-6948.,-6923.,foot.z):0.;
         mownTone=mix(mownTone,vec3(.17,.242,.051),bank);
         float nearContrast=.84-.39*span-bank*(.179+.116*span);
         pkTint=mix(mownTone,shoot*(diamondLawn?.798:1.),nearContrast);
       }
       pkTint*=mix(vec3(1.),vec3(1.447,.926,.814),pkAutumn*(.217+.331*season+.393*position.y));
       pkTint*=mix(vec3(1.),vec3(1.038,1.187,.974),pkSpring*(.4+.57*position.y));
     `)
     // Limit subpixel contrast on the direct eco pass. The main colour
     // pass has an additional lens resolve and can carry stronger tips.
     const tint=eco?'clamp(mix(vec3(.083,.141,.026),pkTint*.75,.51),vec3(.038,.072,.009),vec3(.148,.229,.068))':
       'clamp(pkTint,vec3(.043,.08,.008),vec3(.396,.511,.143))'
     // The sun lights through the thin stem, especially across the lay
     // of the mow. Keep that contribution inside the direct light so
     // the same shadow test applies to the field and every blade.
     const light=T.ShaderChunk.lights_lambert_pars_fragment.replace(
       'vec3 irradiance = dotNL * directLight.color;',`
          float grazing=1.-abs(dot(geometryNormal,geometryViewDir));
          float back=saturate(-dot(geometryViewDir,directLight.direction));
          float roll=grazing*grazing*(.114+.248*back*back);
          vec3 irradiance=directLight.color*(.765*dotNL+.223+vec3(1.21,1.06,.392)*roll);
       `)
     s.fragmentShader=varying+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb='+tint+';')
       .replace('#include <lights_lambert_pars_fragment>',light)
       .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
   }
   mown.customProgramCacheKey=()=>eco?'ground-blades14-eco':'ground-blades14'
   const p=[],n=[],faces=[],r=rnd(825)
   for(let i=0;i<(eco?8:12);i++){
     const x=r()*.832-.417,z=r()*.79-.398,a=TAU*r(),dx=cos(a),dz=sin(a),u=.011+r()*.0196
     const j=p.length/3,U=x+(r()-.5)*.23,H=.56+.44*r(),V=z+.11*dz
     p.push(x-dx*u,0,z-dz*u,x+dx*u,0,z+dz*u)
     // Normals are generated from the growth habit in the shader. Store
     // the offsets in xz and the blade's shared seed in y.
     n.push(-dx*u,i+1,-dz*u,dx*u,i+1,dz*u)
     // One wider, folding shoot among the fine tips. Share its knee
     // vertices so the bend only costs two extra vertices per clump.
     if(!eco&&i===7){
       const a=x+.31*(U-x)-.041*dz,b=z+.31*(V-z)+.041*dx
       const l=dx*u*.69,m=dz*u*.69
       p.push(a-l,.61*H,b-m,a+l,.61*H,b+m)
       n.push(-l,i+1,-m,l,i+1,m)
       faces.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4)
     }else faces.push(j,j+1,j+2)
     p.push(U,H,V);n.push(0,i+1,0)
   }
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   if(!eco)g.setIndex(faces)
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(limit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('foot',new T.InterleavedBufferAttribute(buf,4,0));g.setAttribute('habit',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mesh=new T.Mesh(g,mown)
   mesh.name='Park blades';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.visible=false
   group.add(mesh)
   return {g,mesh,buf,limit,range}
 }
 // Small patches generated once as the observer moves. Only their compact
 // instance records reach the two shared draws, with no object per plant.
 const patches=new Map()
 const meadowBins=new Map()
 // Upper bound of each GPU rank bin plus 1.2 m camera travel. The
 // meadow updates after one metre, before any cached leaf is exposed.
 const meadowCutoff=Float32Array.from({length:128},(_,i)=>(4.687+11.151*((i+1)/128)**8)**2)
 const meadowSite=(x,z)=>abs(x+1057)<166&&abs(z+5810)<122||greatZone(x,z)
 // The Battery aprons are thin overlays on the survey turf. Clip the
 // underlying shoots at the gravel edge, including the entrance taper.
 // Keep both kiosks in their own rotated frame.
 const kiosks=[
   [153.71,2555.32,cos(.388),sin(.388),6.801,8.064],
   [241.77,2598.4,cos(-.401),sin(-.401),7.561,6.661]
 ]
 function batteryApron(x,z,r){
   const dx=x-252.81,dz=z-2538.17
   if(dx*dx+dz*dz<=(13.72+r)**2||dz>12.7&&dz<19.72+r&&dx>-4.43-r&&dx<1.6+r)return true
   for(const [X,Z,c,s,a,b] of kiosks){
     const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
     if((u/(a+r))**2+(v/(b+r))**2<1)return true
   }
   return false
 }
 function allowed(x,z,r,short=false,meadow=false,a=tiles.get(id(x,z)),bank=false){
   if(!a?.mask)return false
   const u=x-a.x,v=z-a.z,j=floor(u*2)+R*floor(v*2)
   if(a.mask[j]<(bank?3:meadow?6:r*6.7+5.1))return false
   if(!short&&a.lawn?.[floor(u/4)+40*floor(v/4)])return false
   if(!meadow&&min(u,v,N-u,N-v)<r+.42)return false
   if(z>2518&&z<2615&&x>140&&x<274&&window.Landmarks?.seaGlass&&batteryApron(x,z,r+.048))return false
   if(window.CityPicnics?.covers?.(x,z))return false
   // The mowing mask already excludes benches and walkways. Inside
   // the Great Lawn ellipse, test the actual infield outlines first.
   // Only fringe points need the broader landmark envelopes below.
   // East of the deck on the pond side there are no infields or
   // buildings. The half-metre mask already excludes every mat,
   // tree, stone, bench and path. Skip the district-wide tests.
   if(meadow&&(!greatZone(x,z)||x> -1060&&z> -6924))return true
   if(window.ReservoirMask?.(x,z))return false
   if(meadow&&openOutfield(x,z))return true
   if(window.HighLineTrees?.(x,z)||window.Landmarks?.belvedere?.maskTree?.(x,z)||
      window.Landmarks?.belvedere?.maskFurniture?.(x,z))return false
   if(window.Landmarks?.loebBoathouse?.maskTree?.(x,z)||window.Landmarks?.loebBoathouse?.maskFurniture?.(x,z))return false
   if(window.Landmarks?.parkSouth?.maskFurniture?.(x,z))return false
   if(!short&&window.Landmarks?.pilgrimHill?.lawn(x,z))return false
   if(window.Landmarks?.amnh?.maskTree?.(x,z))return false
   if(window.Landmarks?.cloisters?.maskTree?.(x,z)||!short&&window.MadisonGardenMask?.(x,z))return false
   if(window.Landmarks?.riverside?.maskFurniture?.(x,z))return false
   return true
 }
 function add(buffer,x,z,h,w,t,a,tint,r){
   const H=height(x,z),u=.48*w*cos(a),v=.48*w*sin(a)
   const dy=height(x+u,z+v)-height(x-u,z-v)
   if(abs(dy)>min(.92,w*.6))return
   buffer.push(x,H-(.025+.018*h),z,floor(a*128)+.5+.5*dy,w,h,t+r()*.999,tint)
 }
 // Keep the stem colour and both slope components in eight floats.
 // Filling the final layout directly avoids multiple growing arrays
 // and a format conversion for each of the field's clipped patches.
 function blade(out,i,x,z,h,w,a,tint,r,rank){
   const u=.48*w*cos(a),v=.48*w*sin(a)
   const dy=height(x+u,z+v)-height(x-u,z-v)
   const dz=height(x-v,z+u)-height(x+v,z-u)
   if(abs(dy)>w*.6||abs(dz)>w*.6)return i
   const pigment=rank<0?r()*.999:(floor(r()*11)+rank)/11
   out[i]=x;out[i+1]=height(x,z)-.009;out[i+2]=z;out[i+3]=floor(a*128)+.5+.5*dy
   out[i+4]=w;out[i+5]=h;out[i+6]=(rank<0?128:1152)+Math.round(dz*256)+pigment;out[i+7]=tint
   return i+8
 }
 // Low runners and bent sedges in the narrow strip between the main
 // thicket and the packed trail. Check the feet and full swept width
 // against visible ground, including any custom bridge or lower road.
 function fringe(t,X,Z,out){
   const mat=t.trails,r=rnd(hash(X,Z)^55417),ground=k.world.measure
   if(!ground)return
   const count=eco?194:353
   for(let i=0;i<count;i++){
     const x=X+r()*16,z=Z+r()*16,u=x-t.x,v=z-t.z
     if(u<1||v<1||u>=159||v>=159)continue
     const j=floor(u*2)+R*floor(v*2)
     if(t.mask[j]<3||t.mask[j]>7)continue
     if(!(mat[j+1]||mat[j-1]||mat[j+R]||mat[j-R]||
          mat[j+2]||mat[j-2]||mat[j+2*R]||mat[j-2*R]))continue
     const wet=clamp(.53+.19*sin(x*.971+z*.266)+.28*cos(z*.746-x*.182)+.18*sin(x*1.76-z*1.71))
     if(r()>.27+.84*wet)continue
     const a=r()*TAU,fern=r()<.668*wet
     const h=(fern?.169:.106)+wet*r()*(fern?.318:.201)
     const w=h*(fern?1.56:1.14),radius=w*.72
     if(!allowed(x,z,radius,false,false,t,true)||ground(x,z)!==-.173)continue
     let suitable=true
     for(let j=0;j<8;j++){
       const sx=x+radius*cos(.785398*j),sz=z+radius*sin(.785398*j)
       if(ground(sx,sz)!==-.173||blocked(sx,sz)){suitable=false;break}
     }
     if(!suitable)continue
     const type=fern?3:r()<.075?2:1
     const shade=t.shade[floor(u)+N*floor(v)]/255
     const colour=(.93+.43*r())*(1.-.283*shade)
     add(out,x,z,h,w,type,a,colour,r)
     add(out,x,z,h*.86,w,fern?3:1,a+1.73,colour*.912,r)
   }
 }
 // Two dry margins traced along the packed Turtle Pond shoreline.
 // Keep the inlet and deck open, placing only the low bank plants.
 // The wet stems, toe and reflection remain with the water layer.
 const turtleBanks=[
   [[-1061,-6873.38],[-1054,-6881.63],[-1052,-6883.25],[-1051,-6883.63],
    [-1050,-6883.63],[-1034,-6879.88],[-1030,-6879.25],[-1027,-6879.5],
    [-1025,-6881.5],[-1023,-6882.38],[-1020,-6881.88],[-1018,-6881]],
   [[-996,-6866.75],[-993,-6868.88],[-990,-6870.25],[-986,-6871.5],
    [-984,-6872],[-983,-6872],[-977,-6870.38],[-975,-6870.13],
    [-972,-6870.88],[-969,-6872.5],[-967,-6874],[-965,-6875.88],
    [-963,-6877],[-960,-6878],[-958,-6878.13],[-956,-6877.75],[-955,-6877.25]]
 ]
 function turtleFringe(t,X,Z,out){
   const ground=k.world.measure
   if(!ground)return
   for(const line of turtleBanks)for(let i=1;i<line.length;i++){
     const [x,z]=line[i-1],[a,b]=line[i]
     if(a<X||x>=X+16||min(z,b)>Z+19||max(z,b)<Z)continue
     const span=hypot(a-x,b-z)
     const r=rnd(hash(x,z)^6930),count=ceil(span*11.38)
     const p=rnd(hash(x,z)^6193)
     for(let j=0;j<count;j++){
       // Keep each clump stable on either side of the streaming grid.
       const f=(r()+j)/count,U=x+f*(a-x)
       const lush=clamp(.62+.267*cos(.47*U)+.208*sin(1.47*U)+.113*sin(2.83*U))
       const inland=r()**1.47
       const V=z+f*(b-z)-.624-inland*(.611+1.95*lush)
       const h=.148+lush*(1.-.441*inland)*(.181+r()*.393)
       const w=min(.824,h*(1.187+.561*r())),angle=r()*TAU
       const kind=r(),density=r(),tone=.967+.582*r()
       if(U<X||U>=X+16||V<Z||V>=Z+16||density>lush+(eco?-.124:.221))continue
       if(!allowed(U,V,w*.53,true,false,t,true)||ground(U,V)!==-.173||blocked(U,V))continue
       // Check the most waterward tip against the native shore.
       if(ground(U-w*.679*(b-z)/span,V+w*.679*(a-x)/span)!==-.173)continue
       const shade=t.shade[floor(U-t.x)+N*floor(V-t.z)]/255,light=tone*(1.-.306*shade)
       const type=kind<.103?2:kind<.236&&lush>.63?7:kind>.731?3:1
       add(out,U,V,h,w,type,angle,light,p)
       add(out,U,V,h*.845,w,kind>.884?3:1,angle+1.754,light*.832,p)
       plantShade(t,U,V,.788+.243*w,89+78*lush)
     }
   }
 }
 function rockEdge(t,X,Z,out){
   const ground=k.world.measure
   if(!ground)return
   for(let i=firstRock;i<rocksites.length;i++){
     const [x,z,w,d,,a]=rocksites[i],C=cos(a),S=sin(a)
     if(abs(x-X-8)>w+d+10||abs(z-Z-8)>w+d+10)continue
     const r=rnd(56331+243*i),steps=ceil((w+d)*(eco?6:11))
     const live=rnd(27126+173*i)
     for(let j=0;j<steps;j++){
       const angle=(j+.892*r())*TAU/steps,frond=r()<.311
       const shade=.424+.341*sin(2.936*angle+i)+.249*cos(6.365*angle+.634*i)
       const foot=clamp(shade+.226*r())
       const thick=frond?.18+.237*foot:.16+.211*foot
       const h=thick*(.581+.478*r()),width=thick*(frond?1.283:.94)
       const clear=.582+.398*r()+.311*foot
       if(r()>foot+.154)continue
       const edge=edgeRadius(i,angle)
       const U=(w*edge+clear)*cos(angle),V=(d*edge+clear)*sin(angle)
       const A=x+U*C+V*S,B=z-U*S+V*C
       if(A<X||B<Z||A>=X+16||B>=Z+16)continue
       if(!allowed(A,B,width*.657,false,false,t,true)||ground(A,B)!==-.173)continue
       let safe=true
       for(let j=0;j<8;j++){
         const u=A+.711*width*cos(j*PI/4),v=B+.711*width*sin(j*PI/4)
         if(ground(u,v)!==-.173||blocked(u,v)){safe=false;break}
       }
       if(!safe)continue
       const phi=angle-a,light=.797+.311*live()
       add(out,A,B,h,width,frond?3:1,phi+.164,light,live)
       add(out,A,B,.839*h,width,1,phi+1.727,light*.914,live)
     }
   }
 }
 // Follow the actual foot inside the metre cell. A single dark texel
 // could shift contact by up to 70 cm along a diagonal.
 function plantShade(t,x,z,reach,gain){
   if(x<t.x+1||x>=t.x+159||z<t.z+1||z>=t.z+159)return
   const ax=x-t.x-.5,az=z-t.z-.5,ix=floor(ax),iz=floor(az)
   const start=4*((t.v*N+iz)*480+t.u*N+ix)+2
   const extra=reach>1.51?1:0
   for(let j=max(-extra,-iz);j<=min(1+extra,159-iz);j++){
     const dz=(j+iz-az)**2
     for(let i=max(-extra,-ix);i<=min(1+extra,159-ix);i++){
       const q=1.-((i+ix-ax)**2+dz)/(reach*reach)
       if(q<=0)continue
       const at=start+4*(i+j*480)
       field[at]=max(field[at],min(255,gain*q*q))
     }
   }
 }
 // A pair of broad, folded leaves with an inconspicuous low bud.
 // Some colonies put up the white eight-petalled flowers of twinleaf
 // in spring. All parts share a planted stem and a single draw. See
 // research/spring.md for botanical references and assumptions.
 let herbs
 const herbSide=eco?7:11,herbLimit=eco?80:150,herbSites=[]
 function woodlandHerbs(){
   const p=[],c=[],uv=[],I=[]
   function point(x,y,z,s,t,shade,petal=false){
     p.push(x,y,z);uv.push(s,t);c.push(shade,shade,petal?-shade:shade)
     return p.length/3-1
   }
   function stalk(x,y,z,w,flower=false){
     const a=point(-w,0,0,.5,0,.57,flower)
     point(w,0,0,.5,0,.61,flower)
     point(x+w*.59,y,z,.5,.17,.932,flower)
     point(x-w*.59,y,z,.5,.17,1.06,flower)
     I.push(a,a+2,a+1,a,a+3,a+2)
   }
   for(const side of [-1,1]){
     const x=side*.049,z=side<0?.029:-.012,h=side<0?.092:.133
     stalk(x,h,z,.0027)
     const phi=side<0?2.91:.482,C=cos(phi),S=sin(phi)
     function leaf(u,v,y,tone){
       return point(x+.071*C*u+.119*S*v,h+y,z+.119*C*v-.071*S*u,.5+.5*u,v,tone)
     }
     const centre=leaf(0,.351,.012,1.174)
     const edge=[leaf(0,0,0,.733),leaf(-.551,-.102,.014,.82),leaf(-.94,.142,.03,.932),
       leaf(-.741,.536,.037,.986),leaf(0,1,.017,1.192),leaf(.753,.51,.019,1.075),
       leaf(.872,.096,.028,.948),leaf(.482,-.109,.016,.839)]
     for(let i=0;i<8;i++)I.push(centre,edge[i],edge[(i+1)%8])
   }
   stalk(.021,.198,-.029,.00197,true)
   for(let j=0;j<8;j++){
     const a=j*PI*.25,C=cos(a),S=sin(a),r=.016+.003*sin(j*2.388)
     const petal=(d,w,h,tone)=>point(.021+C*d-S*w,.198+h+S*d*.211,-.029+C*w+S*d,.5+w*78,.46+d*21,tone,true)
     const n=petal(0,0,0,.734)
     petal(r*.74,-.005,.002,.976);petal(r*.791,.005,.003,1.016)
     I.push(n,n+1,n+2)
     if(!eco){petal(r,0,.006,1.095);I.push(n+2,n+1,n+3)}
   }
   // Gold stamens rise through the flower's centre.
   const centre=point(.021,.205,-.029,.5,.34,1,true)
   point(.017,.202,-.026,.3,.34,1,true)
   point(.025,.202,-.026,.7,.34,.84,true)
   point(.021,.202,-.034,.5,.34,.719,true)
   I.push(centre,centre+1,centre+2,centre,centre+2,centre+3)
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(I);g.computeVertexNormals()
   const buf=new T.InstancedInterleavedBuffer(new Float32Array(herbLimit*8),8)
   buf.setUsage(T.DynamicDrawUsage)
   g.setAttribute('rootStem',new T.InterleavedBufferAttribute(buf,4,0))
   g.setAttribute('growth',new T.InterleavedBufferAttribute(buf,4,4))
   g.instanceCount=0
   const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
   mat.customProgramCacheKey=()=> 'park-leaf-pair1'
   mat.onBeforeCompile=s=>{
     s.uniforms.herbTime=time;s.uniforms.herbSpring=spring;s.uniforms.herbAutumn=autumn
     s.uniforms.herbWind=windForce;s.uniforms.herbSky=skyFill
     s.vertexShader='attribute vec4 rootStem,growth;uniform float herbTime,herbSpring,herbAutumn,herbWind;\n'+s.vertexShader
      .replace('#include <color_vertex>',`
        float trait=fract(rootStem.w*.15915494);
        bool flower=color.b<0.;
        vec3 skin=mix(vec3(.047,.108,.023),vec3(.127,.19,.039),trait);
        skin*=mix(vec3(1.),vec3(1.25,1.45,1.02),herbSpring);
        skin=mix(skin,vec3(.194,.112,.033),herbAutumn*(.472+.396*trait));
        if(color.b<0.&&uv.y>.3){
          skin=uv.y<.4?vec3(.871,.512,.048):vec3(.764,.787,.728);
        }else{
          float rib=abs(uv.x-.5);
          skin*=mix(1.22,.875,smoothstep(.014,.29,rib));
        }
        vColor.rgb=skin*growth.y*color.r;
      `).replace('#include <beginnormal_vertex>',`
        float a=rootStem.w;
        mat2 spin=mat2(cos(a),-sin(a),sin(a),cos(a));
        vec2 axis=spin*normal.xz*sign(normal.y+.0001);
        vec3 objectNormal=normalize(vec3(axis.x,.38+abs(normal.y),axis.y));
      `).replace('#include <begin_vertex>',`
        float range=distance(cameraPosition.xz,rootStem.xz);
        float gain=(1.-smoothstep(2.81,4.78,range))*abs(growth.x);
        gain*=1.-smoothstep(5.6,11.,abs(cameraPosition.y-rootStem.y));
        if(flower)gain*=step(growth.x,0.)*smoothstep(.22,.877,herbSpring);
        vec3 transformed=position;
        transformed.y*=.888+.245*trait;
        transformed.xz=spin*transformed.xz;
        transformed.y+=dot(growth.zw,transformed.xz);
        float wind=.894*herbTime-dot(rootStem.xz,vec2(.2376,.1056));
        transformed.xz+=position.y*position.y*herbWind*vec2(.291,.129)*sin(wind+trait);
        transformed=transformed*gain+rootStem.xyz;
      `)
     s.fragmentShader='uniform vec3 herbSky;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(.134,.154,.129)*herbSky;
     `)
   }
   const mesh=new T.Mesh(g,mat)
   mesh.name='Park · wild ginger and twinleaf'
   mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.frustumCulled=false
   group.add(mesh)
   return {mesh,g,mat,buf}
 }
 // An existing accepted tuft supplies the grade, bearing, and slope.
 // The two clump fields run across tile edges. No per-frame sampling
 // or new collision sites. One pair per cell is a density ceiling only.
 function woodlandCell(X,Z){
   return Z>=-9136&&Z< -8479&&X< -907&&X> -1540||
     Z>=-6816&&Z< -6352&&X> -1280&&X< -725||
     Z>=-8370&&Z< -7360&&X> -1480&&X< -1152
 }
 function herbBed(out,used,t,X,Z,f){
   const records=[],taken=new Uint8Array(herbSide*herbSide)
   for(let j=0;j<used;j+=8){
     const x=out[j],z=out[j+2],u=x-X,v=z-Z,w=out[j+4]
     const cell=floor(u*herbSide/16)+herbSide*floor(v*herbSide/16)
     if(taken[cell]||w<.243)continue
     const shade=t.shade[floor(x-t.x)+N*floor(z-t.z)]/255
     if(f+.69*shade<.29)continue
     const wet=.38*sin(.536*x-.811*z)+.21*cos(1.31*x+.75*z)+.171*cos(.61*z-.981*x)
     if(wet+.217*f+.27*shade<.294)continue
     const angle=floor(out[j+3])/128,A=cos(angle),B=sin(angle)
     const dx=2*(out[j+3]-floor(out[j+3])-.5)/w,dz=(floor(out[j+6])-128)/(256*w)
     if(dx*dx+dz*dz>.113)continue
     const x0=x+.178*A,z0=z+.178*B
     if(k.world.measure?.(x,z)!==-.173||k.world.measure(x0,z0)!==-.173||k.world.measure(x-.178*A,z-.178*B)!==-.173)continue
     const size=.781+.449*(out[j+6]%1)
     const twin=sin(x*.719+z*.491)+cos(.416*x-.677*z)>.694
     records.push(x,out[j+1],z,angle,twin?-size:size,out[j+7],A*dx-B*dz,B*dx+A*dz)
     taken[cell]=1
   }
   return records.length?Float32Array.from(records):null
 }
 function deployHerbs(x,z){
   let count=0
   // Fade ends at 4.78 m. The inner disk covers a 2.24 m refresh and
   // another fast frame. Its area plus the cell diagonal bounds the
   // upload below 150 plants or 80 in Eco. Use any remaining entries
   // for two further bicycle frames when terrain streaming is busy.
   for(let reserve=0;reserve<2&&count<herbLimit;reserve++){
     for(const sites of herbSites)for(let i=0;i<sites.length;i+=8){
       const d=(sites[i]-x)**2+(sites[i+2]-z)**2
       if(d>9.24**2||+(d>7.94**2)!==reserve||count>=herbLimit)continue
       herbs||=woodlandHerbs()
       for(let j=0;j<8;j++)herbs.buf.array[8*count+j]=sites[i+j]
       count++
     }
   }
   stats.herbs=count;herbSites.length=0
   if(!herbs)return
   herbs.g.instanceCount=count;herbs.mesh.visible=count>0
   if(count){
     herbs.buf.clearUpdateRanges?.();herbs.buf.addUpdateRange?.(0,count*8);herbs.buf.needsUpdate=true
   }
 }
 function* patch(t,X,Z,short,bin){
   const r=rnd(hash(X,Z)^(short?449:91538)),out=[]
   const forest=canopy?.stand(X+8,Z+8)||0
   if(!t?.mask)return null
   // All sixteen cells under a mown bin use the closer-pitched
   // meadow stream. There are no rough tips to grow or copy here.
   if(short&&t.lawn&&meadowSite(X,Z)&&meadowSite(X+16,Z+16)){
     const i=(X-t.x)*.25+(Z-t.z)*10
     let open=true
     for(let row=i;row<i+160;row+=40){
       if(!t.lawn[row]||!t.lawn[row+1]||!t.lawn[row+2]||!t.lawn[row+3]){open=false;break}
     }
     if(open)return null
   }
   const dene=X>=-736&&X< -640&&Z>=-5760&&Z< -5660
   const moist=.36*sin(X*.025-Z*.037)+.22*cos(X*.16+Z*.06)
   const f=clamp(forest+moist*.34)
   // The mown meadow retains clear turf. Irregular fringe vegetation
   // gathers by the outcrops, wooded slopes and the shaded verge.
   const rocky=rocksites.filter(([x,z,w,h])=>abs(x-X-8)<w+h+16&&abs(z-Z-8)<w+h+16)
   const n=short?(eco?1120:2190):(rocky.length?41:13)+floor(31*f)
   const blades=short?new Float32Array(n*8):null
   let used=0
   for(let i=0;i<n;i++){
     if(short&&i&&!(i&255))yield
     const x=X+16*r(),z=Z+16*r(),u=x-t.x,v=z-t.z
     
     const margin=t.mask[floor(2*u)+R*floor(2*v)]/6
     if(margin<.51)continue
     const open=short&&t.lawn?.[floor(u/4)+40*floor(v/4)]
     // Preserve the colour draw in a mixed bin's random sequence.
     if(open&&meadowSite(x,z)){r();continue}
     const shade=t.shade[floor(u)+N*floor(v)]/255
     const clump=sin(x*.316+z*.417)*.33+cos(x*.59-z*.793)*.197+.277*cos(.352*z-.226*x)+sin(.15*x+.26*z)*.23
     const strength=clamp(.47+.41*clump+.29*f+.32*shade)
     const tint=(.76+.379*r())*(1-.238*shade)
     if(short){
       const large=(f>.41||shade>.32||rocky.length&&margin<4.85)&&r()+.24*clump>.58&&!open
       const w=large?.233+.146*r():.186+.19*r()
       if(!allowed(x,z,w*.55,true,false,t))continue
       let h=.022+strength*(large?.087+.117*r():open?.023+.045*r():.026+.066*r())
       if(dene)h+=deneCover(x,z)*(.103+.135*strength+.067*clump)
       used=blade(blades,used,x,z,h,w,r()*TAU,tint,r,-1)
     }else{
       const verge=margin<3.93&&margin>1.01
       // Leave the native grasses room to open between shrub borders.
       if(dene&&deneCover(x,z)>.04)continue
       let ledge=0
       for(let [X,Z,w,d,,a] of rocky){
         const u=x-X,v=z-Z
         const dist=hypot((u*cos(a)-v*sin(a))/(w+4.11),(v*cos(a)+u*sin(a))/(d+4.11))
         ledge=max(ledge,clamp(2.49-1.64*dist))
       }
       const weight=f*.663+shade*.36+clump*.389+(verge?.219:.037)+ledge*.722
       if(weight<.293||r()>weight+.082)continue
       const meadow=clamp(1.86-hypot((x+1107)*.078,(z+5431)*.051))
       if(meadow>.34&&r()<meadow*.87)continue
       const sapling=f>.54&&!verge&&meadow<.1&&weight>.735&&r()<.118
       const bush=!sapling&&weight>.48&&r()>.47
       const species=sapling?0:bush?4+(r()*4|0):r()<.23?1:r()<.16?2:3
       // On wooded slopes the outer fans meet, while the lower herbs
       // remain separate beside the mown park lawns.
       const wild=clamp((f-.257)*1.59)
       const H=sapling?1.986+1.636*r():(bush?.748+1.217*r():.295+.541*r())*
         clamp(strength+.291)*(1-.57*meadow)*(1+.237*wild)
       const m=sapling?2:bush?(eco?4:7):(eco?4:6)
       const scale=sapling?1.97:(bush?1.57:.913)+r()*.887
       for(let j=0;j<m;j++){
         const a=2.4*j+r(),rad=scale*(j/m)**.68
         const xx=x+cos(a)*rad,zz=z+sin(a)*rad
         const h=H*(1-.57*j/m)*(.78+.446*r()),w=h*((sapling?.743:bush?1.246:1.394)+.369*r())
         if(!allowed(xx,zz,w*(sapling?.77:.65)))continue
         const steps=bush||sapling?3:2
         for(let s=0;s<steps;s++)add(out,xx,zz,h*(1-.091*s),w,s===0?species:bush&&s===2?7:species,a+s*1.888,tint,r)
         const reach=bush||sapling?min(2.13,1.046+.287*w):.908+.217*w
         plantShade(t,xx,zz,reach,bush||sapling?337:201)
       }
     }
   }
   if(short){
     if(used&&woodlandCell(X,Z)){
       yield
       bin.herbs=herbBed(blades,used,t,X,Z,f)
     }
     return used?blades.slice(0,used):null
   }
   if(t.trails)fringe(t,X,Z,out)
   if(dene)yield* deneSward(t,X,Z,out)
   if(X>=-1056&&X< -944&&Z>=-5968&&Z< -5888)yield* lilacSward(t,X,Z,out)
   if(rocky.length)rockEdge(t,X,Z,out)
   if(X>=-1072&&X<=-960&&Z>=-6896&&Z<=-6864)turtleFringe(t,X,Z,out)
   // The tree survey supplies a closer understory around the Meer,
   // Conservatory Water and Inscope. Share the local clearance checks
   // and the park's clipped draw instead of streaming another layer.
   if(X<=-478&&X>=-1168&&(
       Z>=-9312&&Z<=-8992&&X<=-752||
       Z>=-6560&&Z<=-6240&&X>=-784||
       Z>=-5504&&Z<=-5248&&X>=-768))
     window.CityCrownLayout?.fringe?.(k,t,X,Z,out,allowed,add,blocked,field)
   return out.length?new Float32Array(out):null
 }
 // Four metre bins let the existing grass draw spend most of its
 // budget on the few square metres around the player's feet.
 const perMeadow=eco?418:761
 function meadowPatch(b){
   // Long-lived tufts come first. Cache the PRNG state so approaching
   // the patch fills in the shorter-lived tufts without moving any
   // existing blades. Most 4 m bins only need a handful of tall tips.
   const {X,Z}=b,rand=b.random??=rnd(hash(X,Z)^173206)
   const shade=b.t.lawn[(X-b.t.x)/4+10*(Z-b.t.z)]===2
   const pond=Z< -6800&&Z> -6948
   let out=b.grass,used=out?.length||0
   if(!out||out.buffer.byteLength<8*4*(used/8+b.take-b.sent)){
     const copy=new Float32Array(8*min(perMeadow,ceil(b.take/64)*64))
     if(used)copy.set(out)
     out=copy
   }else out=new Float32Array(out.buffer)
   const end=min(b.take,b.sent+192)
   for(let i=b.sent;i<end;i++){
     const x=X+rand()*4,z=Z+rand()*4
     if(!meadowSite(x,z)||!allowed(x,z,.157,true,true,b.t))continue
     const dim=shade?b.t.shade[floor(x-b.t.x)+160*floor(z-b.t.z)]/255:0
     if(dim&&rand()<dim*.541)continue
     // The individual bank stones have a clearance mask wider than
     // their buried skirts. The long Sheep Meadow ledge needs a test.
     if(!pond&&lift(x,z)>.004)continue
     let h=.049+.038*rand()+.012*sin(x*1.728+z*.753)
     let w=.187+.09*rand(),tint=(.782+.417*rand())*(1.-.311*dim)
     if(pond){
       // Short, spread tips on this side of the loop. Break up the
       // outline without changing the seed sequence or the density.
       const lush=.491+.267*sin(.363*x-.192*z)+.216*cos(.232*x+.464*z)
       h*=.518+.351*lush;w*=1.224+.162*lush
       tint*=.957+.173*lush
     }
     const rank=max(.001,min(.999,1-(i+rand())/perMeadow))
     used=blade(out,used,x,z,h,w,TAU*rand(),tint,rand,rank)
   }
   b.sent=end
   return used?out.subarray(0,used):null
 }
 function includeMeadow(x,z,bins){
   if((abs(x+1057)>185||abs(z+5810)>141)&&(abs(x+1035)>140||abs(z+7036)>207)){meadowBins.clear();return}
   const ix=floor(x/4),iz=floor(z/4)
   for(let i=ix-5;i<=ix+5;i++)for(let j=iz-5;j<=iz+5;j++){
     const X=i*4,Z=j*4,d=(x-X-2)**2+(z-Z-2)**2
     if(d>18.8**2)continue
     const t=tiles.get(id(X,Z))
     if(!t?.lawn?.[(X-t.x)/4+10*(Z-t.z)])continue
     const key=i*5000+j
     let q=meadowBins.get(key)
     if(!q||q.t!==t)meadowBins.set(key,q={t,X,Z,meadow:true,shrubs:null,sent:0})
     // Invert the vertex shader's eighth-power range curve at the
     // nearest point of the bin. The margin covers the quantisation
     // of the pigment in a float, 128 cutoff bins and one metre of travel.
     const near=Math.sqrt(max(0,abs(x-X-2)-2)**2+max(0,abs(z-Z-2)-2)**2)
     const required=1-clamp((near-4.74)/11.151)**.125
     q.take=min(perMeadow,ceil((required+.011)*perMeadow))
     q.d=d;bins.push(q)
   }
   for(let [id,p] of meadowBins)if((p.X-x+2)**2+(p.Z-z+2)**2>20**2)meadowBins.delete(id)
 }
 // Rectangular lawns built above the DEM (e.g. the library grounds)
 // contribute to the same rolling grass buffer. Sample in lawn metres so
 // the rectangular edge and every occupied blanket remain exactly bare.
 const courtBins=new Map()
 function courtPatch(b){
   const {X,Z,court:q}=b,r=rnd(hash(X+43,Z+23)^4581)
   const {c,s,x,z,y,u,v,w,d,avoid,surface}=q
   const n=eco?618:1184
   const out=new Float32Array(n*8)
   let used=0
   for(let i=0;i<n;i++){
     const a=X+8*r(),l=Z+8*r(),edge=min(w-abs(a),d-abs(l))
     if(edge<.142||avoid&&avoid(a+u,l+v))continue
     const t=.5+.25*sin(.37*a+.67*l)+.184*sin(.936*a-.61*l+.32*cos(l))
     const h=.023+.011*t+r()*.018+.007*max(0,1-edge*.64)
     // A registered slope reads the already meshed height, once per
     // cached tuft. Flat courts retain their established constant level.
     const base=surface?surface(a+u,l+v):y
     out[used++]=x+a*c-l*s;out[used++]=base-.005;out[used++]=z+a*s+l*c
     out[used++]=floor(r()*TAU*128)+.5;out[used++]=.148+.117*r();out[used++]=h
     out[used++]=512+r()*.999;out[used++]=(.767+r()*.313)*(.87+.23*t)
   }
   return used?used===out.length?out:out.subarray(0,used):null
 }
 function includeCourts(x,z,y,bins){
   if(!k.shared?.cutLawns?.size)return
   const current=new Set()
   for(const [name,q] of k.shared.cutLawns){
     const {c,s,w,d}=q,dx=x-q.x,dz=z-q.z
     if(abs(y-q.y)>21||dx*dx+dz*dz>(w+d+23)**2)continue
     const u=dx*c+dz*s,v=-dx*s+dz*c
     const a=floor(u/8),b=floor(v/8)
     for(let i=a-3;i<=a+3;i++)for(let j=b-3;j<=b+3;j++){
       const X=i*8,Z=j*8,D=(X+4-u)**2+(Z+4-v)**2
       if(D>23**2||abs(X+4)>w+4||abs(Z+4)>d+4)continue
       const id=name+'_'+i+'_'+j
       current.add(id)
       let p=courtBins.get(id)
       if(!p||p.court!==q){
         p={X,Z,d:D,court:q,shrubs:null}
         courtBins.set(id,p)
       }
       p.d=D;bins.push(p)
     }
   }
   for(const id of courtBins.keys())if(!current.has(id))courtBins.delete(id)
 }
 // Cover the cut fields first. Along their boundary a small, dense
 // meadow bin can otherwise lose all its long-range tips when a single
 // 16 m woodland cell gets nearer. Fill the space left over by radius,
 // never by cell centre. No per-plant sorting or new draw is needed.
 const rough=[],rings=new Uint16Array(17*17)
 function roughGrass(row,x,z,used){
   grassTarget=15
   if(!rough.length)return used
   rings.fill(0)
   for(const a of rough)for(let j=0;j<a.length;j+=8){
     const d=(a[j]-x)**2+(a[j+2]-z)**2
     if(d<rings.length)rings[floor(d)]++
   }
   let free=row.limit-used/8,cut=0
   while(cut<rings.length&&rings[cut]<=free)free-=rings[cut++]
   if(cut<rings.length){
     grassTarget=max(1.5,Math.sqrt(cut)-(meadowBins.size?1.06:2.26))
     grassReach.value=min(grassReach.value,grassTarget)
   }
   const dest=row.buf.array
   for(const a of rough)for(let j=0;j<a.length;j+=8){
     if((a[j]-x)**2+(a[j+2]-z)**2>=cut)continue
     for(let r=0;r<8;r++)dest[used++]=a[j+r]
   }
   rough.length=0
   return used
 }
 // The distance sort decides membership and the exact cutoff, including
 // the partial last patch. Most selected sprays do not change on a step.
 // Retain their contiguous prefix on the GPU even when two distant bins
 // exchange rank. One transfer replaces only the changed tail.
 const sprayOrder=[],sprayChoice=[]
 let sprayTick=0
 function packSprays(row){
   const buf=row.buf
   let kept=0,end=0
   for(const b of sprayOrder){
     if(b.chosen!==sprayTick||b.drawn!==b.size)break
     b.kept=sprayTick
     end+=b.size;kept++
   }
   const start=end
   sprayOrder.length=kept
   for(const b of sprayChoice){
     if(b.kept===sprayTick)continue
     const data=b.shrubs,n=b.size
     buf.array.set(n===data.length?data:data.subarray(0,n),end)
     end+=n;b.drawn=n;sprayOrder.push(b)
   }
   sprayChoice.length=0
   if(start===end)return
   // Several streaming steps can precede one draw. Keep the earliest
   // still-dirty offset until Three has actually consumed that range.
   const first=min(start,buf.updateRanges?.[0]?.start??start)
   buf.clearUpdateRanges?.()
   buf.addUpdateRange?.(first,end-first)
   buf.needsUpdate=true
 }
 let using=false,grass,shrubs,lastX=1e9,lastZ=1e9,lastCheck=-1,revision=0,refreshing=false
 function refresh(x,z,eyeY,force,budget){
   const moved=force||lastCheck!==revision||(x-lastX)**2+(z-lastZ)**2>=(meadowBins.size?1:5)
   if(!moved&&!refreshing)return
   if(moved){lastX=x;lastZ=z;lastCheck=revision}
   const bins=[],ix=floor(x/16),iz=floor(z/16)
   for(let i=ix-6;i<=ix+6;i++)for(let j=iz-6;j<=iz+6;j++){
     const X=i*16,Z=j*16,d=(x-X-8)**2+(z-Z-8)**2
     if(d>101*101)continue
     const t=tiles.get(id(X,Z))
     if(!t?.mask)continue
     let p=patches.get(i*5000+j)
     if(!p||p.t!==t){
       p={X,Z,t,d}
       patches.set(i*5000+j,p)
     }
     p.d=d;bins.push(p)
   }
   for(let [key,b] of patches)if((b.X-x)**2+(b.Z-z)**2>131*131)patches.delete(key)
   includeCourts(x,z,eyeY,bins)
   includeMeadow(x,z,bins)
   if(!bins.length&&!grass)return
   if(!grass){grass=fronds(eco?3648:6912,15);shrubs=fronds(eco?6656:13312,89)}
   bins.sort((a,b)=>a.d-b.d)
   let touched=false
   refreshing=false
   // If a woodland patch has not finished along the upcoming walk,
   // resume its generator before building the 89 m shrub ring. Both
   // still share the same per-frame time budget.
   let nearFirst=false
   for(const b of bins){
     if(b.d>22**2)break
     if(b.grass===undefined&&!b.court&&!b.meadow&&woodlandCell(b.X,b.Z)){nearFirst=true;break}
   }
   for(let row of nearFirst?[grass,shrubs]:[shrubs,grass]){
     if(!moved&&!row.pending)continue
     if(!moved&&performance.now()>=budget){refreshing=true;continue}
     let pending=false
     const short=row===grass,name=short?'grass':'shrubs',limit=row.limit*8
     if(!short)sprayTick++
     let used=0
     for(let b of bins){
       if(b.d>(row.range+13)**2)break
       if(b[name]===undefined||b.meadow&&short&&b.sent<b.take){
         // Retain every old meadow tip when the next ring needs a
         // second frame. Larger woodland patches resume their own
         // iterator, preserving the roots and the local random stream.
         if(performance.now()>=budget)pending=true
         else if(b.meadow){
           do b.grass=meadowPatch(b)
           while(b.sent<b.take&&performance.now()<budget)
           if(b.sent<b.take)pending=true
         }else if(b.court)b.grass=courtPatch(b)
         else{
           const key=short?'sward':'copse'
           const grow=b[key]??=patch(b.t,b.X,b.Z,short,b)
           let step
           do step=grow.next()
           while(!step.done&&performance.now()<budget)
           if(step.done){
             b[key]=null;b[name]=step.value
             if(!short&&b[name])touched=true
           }else pending=true
         }
       }
       const data=b[name]
       if(!data)continue
       if(!short){
         b.size=min(data.length,limit-used);b.chosen=sprayTick
         sprayChoice.push(b)
         used+=b.size
       }else if(b.meadow||b.court){
         // Approaching a bin appends short-lived tips in decreasing
         // range order. On departure the saved tail beyond the current
         // conservative rank cutoff cannot contribute to this frame.
         const end=b.meadow?min(data.length,8*b.take):data.length
         for(let j=0;j<end&&used<limit;j+=8){
           // Reserve enough space for any tuft that may reappear before
           // the next 2.24 m refresh, including the near side of a bin.
           const D=(data[j]-x)**2+(data[j+2]-z)**2
           if(D>17**2)continue
           if(b.court&&D>(6.22+10.72*((floor(data[j+3])%32)/31)**2)**2)continue
           if(b.meadow&&D>meadowCutoff[floor(data[j+6]*1408)&127])continue
           for(let r=0;r<8;r++)row.buf.array[used++]=data[j+r]
         }
       }else{
         rough.push(data)
         if(b.herbs&&b.d<21**2)herbSites.push(b.herbs)
       }
       if(used>=limit){if(!short)target=max(29,min(89,Math.sqrt(b.d)-4.1));break}
     }
     if(short){used=roughGrass(row,x,z,used);deployHerbs(x,z)}
     if(!short&&used<limit&&!pending)target=89
     row.pending=pending;refreshing||=pending
     row.g.instanceCount=stats[name]=used/8;row.mesh.visible=used>0
     if(!short)packSprays(row)
     else if(used){
       row.buf.clearUpdateRanges?.()
       row.buf.addUpdateRange?.(0,used)
       row.buf.needsUpdate=true
     }
   }
   if(touched)context.needsUpdate=true
 }
 // Glacially smoothed bedrock. Semi-axes and heights are estimates,
 // constrained to the exposed survey ground around the field stops.
 const rocksites=[
   [-1108.81,-5426.79,10.63,9.02,4.13,.231],
   [-1102.35,-5418.9,8.94,6.14,2.31,.305],
   [-1115.2,-5422.35,7.13,4.13,1.82,-.39],
   [-1394.1,-7107.97,3.5,2.21,1.63,-.38],
   [-973.9,-9133.11,5.06,2.85,2.43,.25],
   [-988.51,-8728.6,6.12,3.14,1.96,.14],
   [-682.11,-6722.2,5.43,4.16,2.75,-.351],
   [-1201.99,-7012.15,4.22,3.67,2.66,.322],
   [-1243.25,-8680.4,2.46,1.88,1.21,-.19],
   [-1462.1,-8677.12,2.42,1.78,1.71,-.38],
   [-1468.24,-8644.52,3.12,1.75,1.16,-.46]
 ]
 // Share the asymmetric rock perimeter with collision. No broad box or
 // radial dead zone in front of the visible bedrock.
 function rim(i,r){
   const n=i<3?45:26
   return Array.from({length:n},(_,j)=>.877+.094*r()+.05*sin(5.49*j*TAU/n))
 }
 // The three lobes of Umpire Rock share one surveyed, climbable
 // surface at Heckscher. Retain their planting masks for both builds.
 const firstRock=window.Landmarks?.heckscher?3:0
 const outlines=rocksites.map((s,i)=>rim(i,rnd(251+i*90)))
 function edgeRadius(i,angle){
   const edge=outlines[i],n=edge.length
   const f=(angle/TAU+1)*n%n,j=floor(f)
   return edge[j]+(edge[(j+1)%n]-edge[j])*(f-j)
 }
 // Follow the inclined trail south of Balto with meadow grass and
 // loose islands of flowers. The two sites fit wholly inside one
 // survey cell each. Store points, never the owning landscape tile.
 const flowerSites=[
   {X:-800,Z:-5760,x:-674,z:-5704,name:'Dene Slope',wood:false},
   {X:-1120,Z:-6560,x:-1091,z:-6509,name:'Ramble • Azalea Pond',wood:true}
 ]
 function deneCover(x,z){
   const d=z+5703
   const rim=1.-((x+672-.429*d)/34.5)**2-(d/39.5)**2
   return clamp(3.86*rim-.414+.256*sin(.38*x-.183*z)+.172*cos(.527*x+.721*z))
 }
 function* deneSward(t,X,Z,out){
   const random=rnd(hash(X,Z)^87461),paint=rnd(hash(X,Z)^18526)
   // Preserve the same large seed heads in both modes. The smaller
   // lateral stems cost one instance in the existing understorey draw.
   const n=eco?377:678
   for(let j=0;j<n;j++){
     if(!(j%64))yield
     const x=X+16*random(),z=Z+16*random(),cover=deneCover(x,z)
     const wet=.51+.22*sin(.613*x+.218*z)+.213*cos(.478*z-.363*x)+.167*sin(.824*z+.347*x)
     const q=random(),h=(.207+.306*random()+.389*wet)*(.41+.59*cover)
     const w=h*(1.193+1.172*random()),a=TAU*random(),seed=random()
     if(q>cover*(.64+.62*wet)||!allowed(x,z,.666*w,true,false,t,true))continue
     const margin=t.mask[floor((x-t.x)*2)+R*floor((z-t.z)*2)]
     if(margin<4.6*w+3.05)continue
     const tone=(.871+.518*paint())*(.86+.16*wet)
     const fern=seed<.157+.116*wet
     add(out,x,z,fern?.721*h:h,w,fern?3:seed>.781?2:1,a,tone,paint)
     if(seed>.581)add(out,x,z,.71*h,.879*w,wet>.61?3:1,a+1.49+.533*paint(),.892*tone,paint)
   }
 }
 function* flowerRoots(t,site){
   const bed=[],wood=site.wood,r=rnd(wood?778901:206491)
   const cells=new Set(),spacing=wood?1.11:.418
   // Mask values count sixths of a metre from the closest path,
   // building, trunk or furnishing. Keep a wind margin on either side.
   const accept=(x,z,w)=>{
     const u=x-t.x,v=z-t.z
     if(min(u,v,160-u,160-v)<w+.43)return false
     if(t.mask[floor(u*2)+R*floor(v*2)]<6*(.824*w+.591))return false
     if(window.Landmarks?.parkSouth?.maskFurniture?.(x,z)||blocked(x,z))return false
     if(k.world.measure?.(x,z)!==-.173)return false
     const key=floor(u/spacing)*500+floor(v/spacing)
     if(cells.has(key))return false
     cells.add(key);return true
   }
   if(!wood){
     // Surveyed dirt trail and two short forks. Stationing follows the
     // bends. Displace the flower islands sideways and along the trail.
     const lines=[
       [[-692.9,-5727],[-688.9,-5721],[-684.8,-5712],[-681.6,-5709],
        [-675.2,-5706],[-670.9,-5697],[-668.8,-5691],[-667.3,-5685],[-666.1,-5679]],
       [[-675.2,-5706],[-668.5,-5712],[-663.7,-5715],[-654.8,-5721]],
       [[-654.8,-5721],[-652.9,-5718],[-649.6,-5715],[-646.5,-5712]]
     ]
     const paint=[0xffc526,0xf9be2c,0xfaf3da,0xff8023,0x9980cd,0xb592dd]
     for(const line of lines)for(let i=1;i<line.length;i++){
       const [X,Z]=line[i-1],[U,V]=line[i]
       const d=hypot(U-X,V-Z),A=(U-X)/d,B=(V-Z)/d
       const steps=ceil(1.18*d)
       for(let j=0;j<steps;j++){
         if(!(j%4))yield
         const along=(j+r())*d/steps
         for(let side of [-1,1])for(let n=0;n<8;n++){
           const f=along+1.7*r()-.87,b=side*(1.297+Math.pow(r(),1.51)*7.38)
           const x=X+A*f-B*b,z=Z+B*f+A*b
           const lush=clamp(.72+.23*sin(.488*x+.372*z)+.26*cos(.541*z-.434*x))
           const s=r(),v=r(),yaw=r()*TAU,phase=r(),lean=r(),q=r()
           if(s>deneCover(x,z)*lush||q>(eco?.269:.548))continue
           const w=(.559+.389*v)*(eco?1.146:1)
           if(!accept(x,z,w))continue
           const tone=sin(.349*x+.571*z)+.76*cos(.52*x-.307*z)+.53*(phase-.5)
           const species=tone<-.83?3:tone<-.367?4:tone<.196?2:tone<.591?1:tone>1.35?5:0
           const h=(.39+.287*lush+.283*lean)*(species>=4?1.235:species===2?.842:1.)
           bed.push([x,z,w,h,paint[species],yaw,.81+.31*phase])
         }
       }
     }
   }else{
     // Thickets flank the lower path and the ascent into the Ramble.
     // Leave the hollow at the Conservancy's map pin clear.
     const groups=[
       [-1103.2,-6512.5,2.13,6.71,.214,0],[-1097.9,-6511.9,3.22,4.71,-.28,3],
       [-1091.1,-6515,4.44,2.72,.116,1],[-1083.6,-6517.4,5.12,3.82,.664,2],
       [-1077.4,-6504.3,3.16,6.15,.407,4],[-1093.7,-6498.6,5.41,2.23,-.164,3],
       [-1086.5,-6495.1,2.99,5.16,.589,0],[-1109,-6501.3,3.07,2.29,.37,1]
     ]
     const paint=[0xffb8ce,0xfbe7ef,0xde84b7,0xff9fa9,0xc399d4,0xf5cdef]
     for(const [X,Z,U,V,a,i] of groups){
       yield
       for(let j=0;j<38;j++){
         const angle=r()*TAU,f=Math.sqrt(r()),u=U*f*cos(angle),v=V*f*sin(angle)
         const x=X+u*cos(a)+v*sin(a),z=Z-u*sin(a)+v*cos(a)
         const w=(1.67+1.23*r())*(1.-.239*f),h=w*(.643+.369*r())
         const yaw=r()*TAU,tone=r()>.218?i:5,aspect=.81+.24*r(),keep=r()
         if(keep>(eco?.217:.463)||hypot(x+1085.03,z+6508.03)<5.1+w*.74||!accept(x,z,w))continue
         bed.push([x,z,w,h,paint[tone],yaw,aspect])
       }
     }
   }
   site.bed=bed
 }
 function wildflowers(x,y,z,before){
   for(const s of flowerSites){
     const near=abs(x-s.x)<(eco?153:196)&&abs(z-s.z)<(eco?161:202)&&y<159
     if(near&&s.bed?.length&&!s.group&&window.CityBotanical&&k.stageGroup&&!nursery?.pending&&performance.now()-before<1.12){
       s.job??=k.stageGroup(s.name,()=>{
         const p=CityBotanical(k,{name:s.name,world:true,seed:s.wood?982:737,close:eco?4:6})
         for(const [x,z,w,h,tint,yaw,aspect] of s.bed){
           p.add(s.wood?'azalea':'meadow',x,height(x,z)-.023,z,w,h,tint,{yaw,aspect,phase:aspect*2.061})
         }
         p.flush()
       })
       do{s.group=s.job.step()}while(!s.group&&performance.now()-before<.812)
       if(s.group){s.job=null;group.add(s.group)}
     }
     if(s.group)s.group.visible=near
   }
 }
 // On the Great Lawn loop the municipal street layer has no seats
 // or lights. Feed measured bench runs to the city's normal pooled
 // settees and share one turned Central Park fixture across the walk.
 const loop=window.Landmarks?.greatLawn?.loop
 const pine=window.Landmarks?.greatLawn?.pinetumSite
 let pineStage,pineGroup,pinePlaces
 // Table-local stations share each seat slab's actual level. The two
 // people at the southern turn face in across the table. A third
 // looks towards the lawn from the pair under the eastern pines.
 function pineSeats(){
   if(!pineGroup?.visible)return null
   if(pinePlaces)return pinePlaces
   pinePlaces=[]
   for(const [i,u,v]of [[7,-.22,-.655],[7,.22,.655],[0,-.236,.655]]){
     const [x,z,a]=pine.tables[i]
     pinePlaces.push([x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v,
       a+(v>0&&i===7?PI:0),height(x,z),.463])
   }
   return pinePlaces
 }
 function pineWork(x,y,z,before){
   const near=abs(x+1167)<(eco?203:235)&&abs(z+7237)<(eco?204:227)&&y<177
   if(near&&!pineGroup&&k.stageGroup&&performance.now()-before<1.24){
     pineStage??=k.stageGroup('Arthur Ross Pinetum',()=>pine.build(k,surfaceFinish))
     do{pineGroup=pineStage.step()}while(!pineGroup&&performance.now()-before<.896)
     if(pineGroup){pineStage=null;group.add(pineGroup)}
   }
   if(pineGroup)pineGroup.visible=near
 }
 let seating,loopLights,loopVisible=false
 function tulip(){
   const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.154,roughness:.571})
   const lights=new T.InstancedMesh(window.CityTulipGeometry(T),mat,48)
   lights.castShadow=!eco;lights.receiveShadow=true
   lights.name='Central Park · tulip lamps'
   lights.matrixAutoUpdate=false
   group.add(lights)
   return lights
 }
 // The walk occupies the bank north of the Meadow fence. These islands
 // use the same stations as the rail below and stay on measured turf.
 // The dedication boulder presents its inclined face to the walk.
 let lilacBeds,lilacJob,lilacs,lilacStone,inscription,tablet
 function lilacLayout(){
   if(lilacBeds)return lilacBeds
   const angle=-.589,C=cos(angle),S=sin(angle)
   const point=(u,v)=>[-998.438+C*u+S*v,-5911.433-S*u+C*v]
   const bed=[
     [-41.06,-3.92,3.72,3.123,1],[-38.456,-4.89,2.973,2.389,3],[-36.77,-3.177,3.947,3.277,4],
     [-34.72,-3.966,2.537,2.113,5],[-14.38,-5.125,3.17,3.417,2],[-12.265,-7.827,3.065,2.764,1],
     [-9.396,-10.182,3.743,3.62,3],[-7.339,-7.246,3.321,2.931,5],[-5.851,-4.125,2.924,2.61,0],
     [-3.195,-8.451,4.161,3.78,4],[-1.128,-4.947,3.164,2.744,2],[1.616,-5.446,3.49,3.36,3],
     [3.558,-7.124,3.823,3.117,0],[8.483,-5.018,3.112,3.14,4],[10.276,-6.604,3.215,2.597,3],
     [11.497,-5.051,2.664,2.182,1],[13.319,-5.294,2.547,2.84,1],[15.889,-16.765,3.51,3.568,5],
     [17.473,-13.843,4.016,3.239,4],[16.5,-10.99,3.152,3.084,0],[23.175,-16.085,3.089,2.988,3],
     [25.218,-13.458,3.528,2.761,2],[27.739,-11.596,3.939,3.268,4],[30.241,-9.182,2.982,2.634,3],
     [26.424,-8.359,3.679,3.174,0]
   ].map(([u,v,w,h,i])=>[...point(u,v),w,h,i])
   const [X,Z]=point(1.4,-2.735)
   return lilacBeds={bed,X,Z,angle,C,S}
 }
 function* lilacSward(t,X,Z,out){
   // Around the shade of each multistem shrub, break up the outer
   // edge with irregular pockets of low foliage. The existing turf
   // mask reserves the path, lampposts and face of the dedication rock.
   const {bed,X:px,Z:pz}=lilacLayout()
   for(let i=0;i<bed.length;i++){
     const [x,z,width]=bed[i]
     if(abs(x-X-8)>12||abs(z-Z-8)>12)continue
     const r=rnd(387711+27479*i),paint=rnd(5628+17*i)
     const length=.73*r()+.52,yaw=r()*TAU
     yield
     for(let j=0;j<(eco?21:39);j++){
       const a=yaw+2.39996*j+.497*r(),d=width*(.186+.475*r())
       const u=x+cos(a)*d,v=z+sin(a)*d
       const spread=.62+.34*cos(a-yaw)+.171*sin(3.62*u+.87*v)
       const h=(.137+.213*r()+.092*spread)*length,w=h*(1.391+1.164*r())
       const fern=r()>.53,q=r(),angle=a+1.69*r(),lit=r()
       if(u<X||u>=X+16||v<Z||v>=Z+16||q>spread)continue
       if((u-px)**2+(v-pz)**2<(1.413+.49*w)**2||!allowed(u,v,.67*w,true,false,t,true))continue
       if(t.mask[floor((u-t.x)*2)+R*floor((v-t.z)*2)]<4.6*w+3.21)continue
       const tone=.616+.521*lit
       add(out,u,v,h,w,fern?3:1,angle,tone,paint)
       if(fern||q<.29)add(out,u,v,h*.868,w*.817,3,angle+1.5+paint()*.61,tone*.913,paint)
     }
   }
 }
 function lilacMarker(){
   const {X,Z,angle}=lilacLayout(),Y=height(X,Z)
   const stone=new T.IcosahedronGeometry(1,4)
   const p=stone.attributes.position,tones=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
   const tone=new T.Color(0x817461)
   for(let i=0;i<p.count;i++){
     const a=p.getX(i),b=p.getY(i),d=p.getZ(i)
     const f=sin(11.45*a+5*b-2.78*d)+.61*cos(16.64*b-8.73*d)
     const h=.305+.522*b+.0218*f
     const u=.577*a*(.908-.419*b+.064*f)+.083*b+.023*cos(8.13*b+4.08*d)
     const v=min(.592*d*(.993-.236*b+.061*f),.387-.438*h)
     // The inscribed face runs across the stone's bedding plane. Keep
     // it on local +Y where the schist texture has both rock axes.
     p.setXYZ(i,u,v,-h)
     const ao=(.374+.64*clamp((h+.12)*1.91))*(.998+.076*f)
     tones.setXYZ(i,ao*tone.r,ao*tone.g,(ao-.034*b)*tone.b)
   }
   stone.setAttribute('color',tones)
   stone.computeVertexNormals()
   lilacStone=new T.Mesh(stone,material)
   lilacStone.name='Lilac Walk · dedication stone'
   lilacStone.castShadow=!eco;lilacStone.receiveShadow=true
   lilacStone.rotation.set(PI/2,angle,0,'YXZ')
   lilacStone.position.set(X,Y,Z)
   lilacStone.updateMatrix()
   lilacStone.matrixAutoUpdate=false
   k.parent.add(lilacStone)
 }
 function lilacTablet(){
   const {X,Z,angle,C,S}=lilacLayout(),Y=height(X,Z)
   // The inscription is abbreviated for the size of the in-world type.
   const map=k.tex(256,160,c=>{
     c.fillStyle='#46433c';c.fillRect(0,0,256,160)
     c.fillStyle='#afa189';c.fillRect(3,3,250,154)
     c.fillStyle='#605b50';c.fillRect(8,9,240,145)
     c.fillStyle='#928979';c.fillRect(10,12,236,138)
     for(const x of [23,233])for(const y of [23,136]){
       c.fillStyle='#3b392f';c.beginPath();c.arc(x,y,7,0,TAU);c.fill()
       c.fillStyle='#786a56';c.beginPath();c.arc(x+.3,y-1.5,5,0,TAU);c.fill()
       c.fillStyle='#c3b292';c.fillRect(x-2,y-5,4,1)
     }
     c.textAlign='center';c.font='bold 17px Georgia'
     for(let j=1;j>=0;j--){
       c.fillStyle=j?'#c6bba7':'#312e26'
       c.fillText('NELL SINGER',128,57+j)
       c.fillText('LILAC WALK',128,83+j)
       c.fillRect(79,96+j,98,1)
       c.font='bold 12px Georgia';c.fillText('CENTRAL PARK',128,118+j)
       c.font='bold 17px Georgia'
     }
   },true)
   const panel=new T.BoxGeometry(.34,.211,.016)
   const uv=panel.attributes.uv
   for(let i=0;i<uv.count;i++)if(i<16||i>19)uv.setXY(i,.003,.003)
   panel.clearGroups()
   tablet=new T.MeshStandardMaterial({map,metalness:.403,roughness:.568})
   inscription=new T.Mesh(panel,tablet)
   const h=.386,v=.387-.438*h+.008
   inscription.name='Lilac Walk · plaque'
   inscription.receiveShadow=true
   inscription.rotation.set(-Math.atan(.438),angle,0,'YXZ')
   inscription.position.set(X+S*v,Y+h,Z+C*v)
   inscription.updateMatrix();inscription.matrixAutoUpdate=false
   k.parent.add(inscription)
 }
 function lilacWork(x,y,z,before){
   const near=abs(x+998)<(eco?165:204)&&abs(z+5911)<(eco?156:189)&&y<162
   if(near&&!lilacs&&window.CityBotanical&&k.stageGroup&&!nursery?.pending&&performance.now()-before<1.265){
     lilacJob??=k.stageGroup('Nell Singer Lilac Walk',()=>{
       const g=CityBotanical(k,{name:'Nell Singer Lilac Walk',seed:373,world:true})
       const blooms=[0xd3b4d6,0xe3d5df,0xa586c6,0xc59cce,0xf3e7df,0xb3b589]
       for(const [X,Z,w,h,i]of lilacLayout().bed)g.add('lilac',X,height(X,Z)-.016,Z,w,h,blooms[i])
       g.flush()
       k.phases(lilacMarker,lilacTablet)
     })
     do{lilacs=lilacJob.step()}while(!lilacs&&performance.now()-before<.89)
     if(lilacs){lilacJob=null;group.add(lilacs)}
   }
   if(!lilacs)return
   lilacs.visible=near
   if(near)lilacStone.visible=inscription.visible=(x-lilacBeds.X)**2+(z-lilacBeds.Z)**2+(y-27)**2<79**2
 }
 // The five paths follow different grades. Stations are metres down
 // each walk, with perpendicular offsets into the meadow. They track
 // the turf edge surveyed in the ground archive. Gaps include the worn
 // approaches visible in the 2022 and 2024 city orthophotos.
 let approaches,railJob,railGroup
 function meadowPaths(){
   if(approaches)return approaches
   const lights=[],bays=[],gaps=[],boards=[],arcs=[]
   let runs=0
   function side(x,z,a,lamps,lines){
     runs+=lines.length
     const c=cos(a),s=sin(a)
     const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
     const arc=[]
     arcs.push(arc)
     for(let p of lamps)lights.push(point(...p))
     let last
     for(let [gate,...row] of lines){
       const [u,v]=row
       if(last){
         const X=(last[0]+u)*.5,Z=(last[1]+v)*.5
         gaps.push([...point(X,Z),a,min(1.731,(u-last[0])*.361)])
       }
       last=row.slice(-2)
       const count=max(2,Math.round((last[0]-u)/2.78))
       let n=2,p
       for(let j=0;j<=count;j++){
         const U=u+(last[0]-u)*j/count
         while(n+2<row.length&&U>row[n])n+=2
         const V=row[n-1]+(row[n+1]-row[n-1])*(U-row[n-2])/(row[n]-row[n-2])
         const q=point(U,V)
         arc.push(q)
         if(j){
           const X=q[0]-p[0],Z=q[1]-p[1],w=hypot(X,Z)
           const side={x:p[0],z:p[1],c:X/w,s:-Z/w,w,start:j===1,end:j===count}
           bays.push(side)
           if(gate>0&&j===1||gate<0&&j===count)boards.push(side)
         }
         p=q
       }
     }
   }
   side(-1142.295,-5895.295,.589,[
     [-74.96,3.8],[-52.41,.728],[-29.75,-1.61],[-7.84,-2.271],[14.78,-2.713],[36.25,-2.441]
   ],[
     [0,-98.2,12.261,-85,10.31,-75,8.728,-65.72,7.082],
     [1,-60.71,6.241,-49,4.81,-36,3.659,-26.67,3.171],
     [0,-22,2.915,-13,2.577,-.21,2.224],
     [1,5,2.073,19,1.862,32,1.883,39.75,1.937],
     [0,45.07,2.479,48.29,2.699,53,2.489,61.19,2.914]
   ])
   side(-998.438,-5911.433,-.589,[
     [-39.91,.493],[-19.3,-.218],[3.846,-2.441],[22.41,-4.462],[50.81,-8.804]
   ],[
     [-1,-60.79,3.186,-53.48,3.591],
     [0,-48.85,3.938,-42,4.352,-30,4.499,-16.43,3.184],
     [1,-11.39,2.817,3,1.689,7,1.374,11,.971,15,.64,22.45,-.396],
     [0,27.47,-1.338,34,-2.693,43,-4.347,47.74,-4.822],
     [0,52.91,-4.9,57.37,-4.524,59.9,-4.12]
   ])
   // West Drive, the exposed rock and the two bends north of the
   // transverse. The narrow West Drive verge has its own line of
   // trees. Leave gaps by the two large stems beside the crossing.
   side(-1211,-5769,1.7166,[
     [-52,-2.04],[-26,-0.94],[-5,-0.74],[18,-1.84],[43,-5.94]
   ],[
     [0,-56,2.723,-55,2.548,-44,2.934,-31,3.876],
     [-1,-25,4.483,2,4.323],
     [0,14,3.332,32,1.683,35,1.126],
     [1,41,-0.289,54,-3.109]
   ])
   side(-1130,-5686,2.898,[
     [-58,-1.11],[-35,-8.06],[-11,-9.66],[15,-3.26],[38,6.49],[62,3.99]
   ],[
     [0,-62,5.427,-56,4.322,-46,1.237],
     [1,-40,-0.517,-30,-3.518,-23,-4.623,-18,-4.711,-12,-3.867],
     [0,-6,-2.824,8,0.425,18,4.297],
     [1,24,7.543,30,10.881,33,12.32,35,12.982,39,13.816,42,14.079,45,14.015,47,13.669],
     [0,52,12.595,58,11.229,65,8.931]
   ])
   side(-992,-5681,-2.994,[
     [-50,-0.96],[-27,5.59],[-8,3.28],[19,-3.66],[42,-7.36],[64,-3.66]
   ],[
     [0,-54,3.2,-45,7.559,-41,8.869,-33,10.963],
     [1,-27,11.618,-23,11.532,-19,10.864,-15,10.635,-6,9.044],
     [0,0,8.08,12,5.03,18,2.895,22,1.747],
     [1,28,0.329,32,-0.556,37,-1.279,44,-1.712,47,-1.671],
     [0,55,-0.465,61,1.228]
   ])
   // The south edge curves inward under the line of trees. Bridge
   // gaps and follow the east edge of the turf west of the courts.
   const trace=[...arcs[0],...arcs[1],[-952,-5841],[-934,-5775],
     ...arcs[4],...arcs[3],...arcs[2]],strips=new Map()
   for(let j=0,p=trace[trace.length-1];j<trace.length;p=trace[j++]){
     const q=trace[j],top=min(p[1],q[1]),bottom=max(p[1],q[1])
     for(let y=ceil((top-2)/4)*4+2;y<bottom;y+=4){
       const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])
       const line=strips.get(y)
       if(!line)strips.set(y,[x,x])
       else{line[0]=min(line[0],x);line[1]=max(line[1],x)}
     }
   }
   return approaches={lights,bays,gaps,boards,runs,strips}
 }
 // Four parks records immediately east of Sheep Meadow. The two
 // northern records are the striped parts of one paved strip. The
 // southern pair share one bed of sand. Bounds include only shoulders
 // measured between existing courts, trees and the public walk.
 const hardEnd=[
   [-27.932,-7.84,6.15],[-25.91,-7.81,6.451],[-20.35,-7.66,5.993],
   [-19.63,-7.56,4.451],[-18.68,-7.53,4.392],[-17.92,-7.512,4.368],[-16.79,-7.487,5.697],
   [-16.12,-6.603,6.129],[-14.18,-6.51,6.513],[-13.19,-7.517,6.714],
   [-6.22,-7.576,6.796],[-4.38,-7.47,6.806],[-2.975,-5.359,6.813],
   [.52,-5.284,6.808],[2.63,-7.281,6.793],[7,-7.224,6.746],
   [13.76,-6.87,7.321],[15.42,-6.73,6.814],[15.993,-6.66,5.611],
   [17.839,-6.46,5.531],[18.54,-6.345,6.937],[21.74,-6.04,7.717],
   [25.31,-5.571,7.966],[26.87,-5.203,7.801]
 ]
 const softEnd=[[-22.433,-6.772,7.027],[-.98,-6.48,7.027],[23.45,-6.161,7.027]]
 const apron=[[-21.98,-11.264,-6.738],[-15.6,-10.97,-6.652],
   [-15.448,-10.96,-7.194],[-14.697,-10.93,-7.161],[-14.539,-10.921,-6.632],
   [-3.649,-10.582,-6.476],[5.19,-10.076,-6.355],[13.26,-9.706,-6.26],[21.69,-9.146,-6.145]]
 function courtPad(x,z,yaw,span,h){
   const c=cos(yaw),s=sin(yaw)
   return {x,z,c,s,h,span}
 }
 const hard=courtPad(-927,-5846,.1743,hardEnd,.043)
 const soft=courtPad(-901,-5785,.51141,softEnd,.044)
 const lane=courtPad(-901,-5785,.51141,apron,-.012)
 function bounds(p,x,z){
   const dx=x-p.x,dz=z-p.z,v=dx*p.s+dz*p.c
   if(v<p.span[0][0]||v>p.span[p.span.length-1][0])return false
   const u=dx*p.c-dz*p.s
   for(let i=1;i<p.span.length;i++){
     const b=p.span[i]
     if(v>b[0])continue
     const a=p.span[i-1],t=(v-a[0])/(b[0]-a[0])
     return u>=a[1]+t*(b[1]-a[1])&&u<=a[2]+t*(b[2]-a[2])
   }
   return false
 }
 function courtLevel(x,z){
   if(abs(x+915)>36||abs(z+5817)>62)return null
   if(bounds(hard,x,z))return hard.h
   if(bounds(soft,x,z))return soft.h
   if(bounds(lane,x,z))return lane.h
   return null
 }
 const matches=[
   [-924.25,-5831.73,.31076,5.346,false],[-930.3,-5861.43,.119817,5.23,false],
   [-895.33,-5775.39,.51141,5.419,true],[-906.6,-5795.19,.511447,5.415,true]
 ]
 function ownsVolleyball(x,z){
   if(abs(x+915)>32||abs(z+5817)>51)return false
   return matches.some(a=>abs(x-a[0])<.025&&abs(z-a[1])<.025)
 }
 // Cooperative rally across the southern net. Both rigs consume this
 // clock and the same contact points, including the actual court grade.
 // The ball appears only after the actor collector reserves both slots.
 let exchanges,period,practiceBall,practiceTick,lastPractice
 const ballShade={value:new T.Vector4(90,90,0,0)}
 function practiceMarks(){
   const [X,Z,a]=matches[2],c=cos(a),s=sin(a)
   const shots=[
     [-.723,-4.36,0,4.272],[.36,4.72,1,4.039],[.17,-4.72,1,4.316],
     [.983,4.238,0,4.192],[.74,-4.161,0,3.969],[-.359,4.61,0,4.26],
     [.072,-4.413,1,4.119],[-.868,4.799,1,4.375],[-.947,-4.765,1,4.021],
     [-.088,4.216,0,4.189],[-.07,-4.415,0,4.095],[.847,4.682,1,4.344]
   ]
   const ground=height(X,Z)+.173+soft.h
   exchanges=shots.map(([u,v,high,rise],j)=>{
     const x=X+c*u+s*v,z=Z-s*u+c*v,y=height(x,z)+.173+soft.h
     const yaw=a+(j%2?PI+.117*u:-.117*u),dx=sin(yaw),dz=cos(yaw)
     const reach=high?.30:.56
     const hit={x:x+dx*reach,y:y+(high?1.89:1.22),z:z+dz*reach}
     const ball={x:hit.x+dx*.042,y:hit.y+.09625,z:hit.z+dz*.042}
     return {x,y,z,yaw,hit,ball,kind:high?'set':'bump',rise:ground+rise,spin:j%2?3.894+.431*u:.543-.276*v}
   })
   period=0
   for(let i=0;i<exchanges.length;i++){
     const p=exchanges[i],q=exchanges[(i+1)%exchanges.length]
     p.at=period
     p.duration=Math.sqrt((p.rise-p.ball.y)/4.905)+Math.sqrt((p.rise-q.ball.y)/4.905)
     period+=p.duration
   }
 }
 function positionFor(a,b,elapsed,gap){
   const near=elapsed<gap*.5?a:b,dt=near===a?elapsed:elapsed-gap
   const t=clamp((elapsed-.327)/(gap-.739)),phase=t*t*(3-2*t)
   const x=a.x+(b.x-a.x)*phase,z=a.z+(b.z-a.z)*phase
   return {x,y:height(x,z)+.173+soft.h,z,yaw:a.yaw+(b.yaw-a.yaw)*phase,
     hit:near.hit,kind:near.kind,dt,speed:hypot(b.x-a.x,b.z-a.z)*6*t*(1-t)/(gap-.739)}
 }
 function practice(t=k.time?.value??0,show=false){
   if(!courtOn||!practiceBall)return null
   const d=hypot(k.eye.x+895.33,k.eye.z+5775.39)/(eco?38:57)
   if(d>=1||!Number.isFinite(t))return null
   if(!exchanges)practiceMarks()
   const edge=clamp((1.-d)/.16),fade=edge*edge*(3-2*edge)
   if(lastPractice?.time!==t){
     const q=(t%period+period)%period,n=exchanges.length
     let i=0
     while(i+1<n&&exchanges[i+1].at<=q)i++
     const a=exchanges[i],b=exchanges[(i+1)%n]
     const prev=exchanges[(i+n-1)%n],next=exchanges[(i+2)%n]
     const elapsed=q-a.at,span=a.duration
     // A little horizontal drag with a ballistic vertical component.
     // Flight time is solved from the selected apex and both hand heights.
     const f=(1.-Math.exp(-.121*elapsed))/(1.-Math.exp(-.121*span))
     const ball={x:a.ball.x+(b.ball.x-a.ball.x)*f,z:a.ball.z+(b.ball.z-a.ball.z)*f,
       y:a.ball.y+(b.ball.y-a.ball.y)*elapsed/span+4.905*elapsed*(span-elapsed)}
     const players=[]
     players[i%2]=positionFor(a,next,elapsed,span+b.duration)
     players[1-i%2]=positionFor(prev,b,prev.duration+elapsed,prev.duration+span)
     lastPractice={time:t,ball,players,fade,spin:a.spin+(b.spin-a.spin)*elapsed/span}
   }
   lastPractice.fade=fade
   if(show){
     const {ball,spin}=lastPractice
     practiceTick=t;practiceBall.visible=true
     practiceBall.material.opacity=fade
     practiceBall.position.set(ball.x,ball.y,ball.z)
     practiceBall.rotation.set(spin,.427*t,.412+.093*sin(1.12*t))
     // The city shadow map is still between camera moves. Project only
     // this small moving contact onto its receiving surface each frame.
     const solar=k.sun
     if(solar?.castShadow&&solar.position.y>solar.target.position.y+.5){
       const a=solar.position,b=solar.target.position
       const c=(a.x-b.x)/(a.y-b.y),s=(a.z-b.z)/(a.y-b.y)
       let x=ball.x,z=ball.z,h
       for(let i=0;i<2;i++){
         h=ball.y-height(x,z)-.173-soft.h;x=ball.x-c*h;z=ball.z-s*h
       }
       const u=x-soft.x,v=z-soft.z
       ballShade.value.set(u*soft.c-v*soft.s,u*soft.s+v*soft.c,h,fade)
     }else ballShade.value.w=0
   }
   return lastPractice
 }
 function ballMesh(){
   // Eighteen slightly inset panels, all in one smooth indexed mesh.
   const p=[],normals=[],colors=[],index=[],ink=new T.Color()
   const width=eco?5:8,rows=eco?3:4
   for(let face=0;face<6;face++)for(let panel=0;panel<3;panel++){
     const axis=face%3,swap=(face&1)===1,sign=face<3?1:-1
     const n=panel===1?0xfdfaf1:swap===(panel===0)?0xf0b534:0x236baf
     ink.setHex(n)
     for(let j=0;j<=rows;j++)for(let i=0;i<=width;i++){
       const u=i*2/width-1,v=(panel+j/rows)*2/3-1
       const a=1/hypot(u,v,1),edge=!i||i===width||!j||j===rows
       const d=edge?.1035:.105,light=edge?.843:1.
       const id=p.length/3
       p.push(0,0,0);normals.push(0,0,0)
       for(let k=0;k<3;k++){
         const t=3*id+(axis+k)%3
         const r=k===0?sign:k===1?(swap?v:u):sign*(swap?-u:v)
         normals[t]=r*a;p[t]=r*a*d
       }
       colors.push(ink.r*light,ink.g*light,ink.b*light)
       if(i&&j)index.push(id-width-2,id-width-1,id,id-width-2,id,id-1)
     }
   }
   const g=new T.BufferGeometry()
   for(const [key,a]of [['position',p],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
   g.setIndex(index)
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.584,transparent:true}))
   mesh.name='Sheep Meadow · volleyball practice'
   mesh.visible=false;mesh.receiveShadow=true
   return mesh
 }
 const groundPoint=(p,u,v)=>[p.x+p.c*u+p.s*v,p.z-p.s*u+p.c*v]
 const benchPositions=[[-9.703,-17.37],[-9.562,-14.03],[-9.441,-10.658],[-8.921,7.613],[-8.806,10.994],[-8.66,14.385]]
 // Six generous entries break the metre-high green mesh, opposite
 // the two ends and between the nets. Match the visible posts exactly.
 const sandRails=[[-16.952,-1.46],[1.522,17.946]]
 const sandRim=(side,v)=>side<0?-6.726+.01355*(v+22.433):6.932
 let courtGroup,courtJob,courtOn=false,watchers=null
 function spectatorSeats(){return courtOn?watchers:null}
 function hitCourt(x,z){
   if(!courtOn||abs(x+915)>36||abs(z+5817)>62)return false
   for(const [X,Z,a,w]of matches){
     const u=x-X,v=z-Z
     if(abs(u)>6||abs(v)>4)continue
     if(abs(u*sin(a)+v*cos(a))<.141&&abs(u*cos(a)-v*sin(a))<w+.144)return true
   }
   const dx=x-soft.x,dz=z-soft.z,u=dx*soft.c-dz*soft.s,v=dx*soft.s+dz*soft.c
   // Two end screens turn in for one bay.
   const l=sandRim(-1,v),r=sandRim(1,v)
   if(u>l-.132&&u<r+.132&&v> -22.489&&v<23.498&&
      (v< -19.831||v>20.884)&&(v< -22.177||v>23.186||u<l+.129||u>r-.129))return true
   if(abs(u-l)<.126||abs(u-r)<.126)for(const [a,b]of sandRails)if(v>a-.127&&v<b+.127)return true
   if(seating)for(const [a,b]of benchPositions)if(abs(b-v)<1.265&&abs(u-a+.04)<.374)return true
   return false
 }
 function courtWork(x,y,z,before){
   const near=abs(x+915)<204&&abs(z+5817)<233&&y<186
   if(near&&!courtGroup&&performance.now()-before<1.431){
     courtJob??=railFittings(null)
     do{
       const step=courtJob.next()
       if(step.done){courtGroup=step.value;courtJob=null;break}
     }while(performance.now()-before<1.136)
   }
   if(!courtGroup||courtOn===near)return
   courtGroup.visible=courtOn=near
   if(!near){seating?.release(courtGroup,'a');return}
   seating??=window.CityBenches?.use(k)
   if(!seating)return
   const first=!watchers
   watchers??=[]
   for(let i=0;i<benchPositions.length;i++){
     const [a,b]=benchPositions[i],[X,Z]=groundPoint(soft,a,b)
     seating.trail(courtGroup,X,Z,-soft.s,soft.c,2.394,lane.h,31+i*5)
     if(first)watchers.push([X,Z,.51141+PI*.5,height(X,Z)+.173+lane.h,.51])
   }
 }
 // One draped sheet carries the sand, raked footprints, bleached tape
 // and weathered hard court strip. All top triangles and edge faces use
 // the same elevation subdivisions as the surrounding meadow.
 function* courtGround(){
   const pos=[],uv=[],idx=[],kind=[],colors=[],ink=new T.Color()
   for(let site of [soft,lane,hard]){
     const {x,z,c,s,h,span}=site
     const type=site===hard?1:site===soft?2:3
     function vertex(p,drop=false,edge=false){
       const [X,Z]=p,u=(X-x)*c-(Z-z)*s,v=(X-x)*s+(Z-z)*c
       pos.push(X,height(X,Z)+.173+(drop?-.193:h),Z)
       kind.push(edge?0:type)
       ink.setHex(edge?0x716658:type===1?0x716f6c:type===2?0xcab084:0x838074)
       if(drop)ink.multiplyScalar(.287)
       colors.push(ink.r,ink.g,ink.b);uv.push(u,v)
     }
     function top(ring){
       const n=kind.length
       for(let v of ring)vertex(v)
       for(let i=2;i<ring.length;i++)idx.push(n,n+i-1,n+i)
     }
     function wall(p,q){
       const n=kind.length
       vertex(p,false,true);vertex(p,true,true);vertex(q,true,true);vertex(q,false,true)
       idx.push(n,n+1,n+2,n,n+2,n+3)
     }
     const side=(a,b)=>k.height?.line?k.height?.line(a,b,wall):wall(a,b)
     for(let i=1;i<span.length;i++){
       const [v,a,b]=span[i-1],[V,A,B]=span[i]
       const l=groundPoint(site,a,v),r=groundPoint(site,b,v)
       const L=groundPoint(site,A,V),R=groundPoint(site,B,V)
       const quad=[l,L,R,r]
       if(k.height?.polygon)k.height?.polygon(quad,top)
       else top(quad)
       side(l,L);side(R,r)
       if(i===1)side(r,l)
       if(i===span.length-1)side(L,R)
       if(!(i%5))yield
     }
     yield
   }
   const g=new T.BufferGeometry()
   for(let [key,src,w]of [['position',pos,3],['uv',uv,2],['color',colors,3],['csType',kind,1]])g.setAttribute(key,new T.Float32BufferAttribute(src,w))
   g.setIndex(idx);g.computeVertexNormals()
   const mat=new T.MeshStandardMaterial({roughness:.873,vertexColors:true,side:T.DoubleSide})
   mat.name='Sheep Meadow · court finish'
   const noise=k.shared?.grassScan?.noise
   if(noise)surfaceFinish(mat,noise)
   const shell=new T.Mesh(g,mat)
   shell.name='Sheep Meadow · volleyball surfaces'
   shell.receiveShadow=true
   return shell
 }
 function surfaceFinish(mat,noise){
   mat.customProgramCacheKey=()=> 'park-play-surfaces-7'
   mat.onBeforeCompile=s=>{
     s.uniforms.csNoise={value:noise}
     s.uniforms.csTurf={value:k.shared?.grassScan?.color||noise}
     s.uniforms.csShadow=ballShade
     const scope='varying vec3 courtMetres;\n'
     s.vertexShader=scope+'attribute float csType;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n courtMetres=vec3(uv,csType);')
     s.fragmentShader=scope+`
       uniform sampler2D csNoise,csTurf;
       uniform vec4 csShadow;
       vec4 courtGrain(vec2 p){return texture2D(csNoise,p/256.,-.34);}
     `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 p=courtMetres.xy;
       vec4 stain=courtGrain(p*.637),rub=courtGrain(p*4.711+stain.bg);
       vec4 grains=courtGrain(p*33.17+rub.gr*.571),flecks=courtGrain(p*134.14);
       float width=max(.001,length(fwidth(p)));
       float speed=1.-smoothstep(.058,.201,width);
       float sand=float(courtMetres.z>1.5&&courtMetres.z<2.5);
       float relief=0.;
       float fineGrain=.337*(grains.y-.5)+.488*(flecks.z-.5);
       vec3 base=diffuseColor.rgb*(.82+.128*stain.a+.231*rub.y+fineGrain*(1.-.47*sand));
       if(courtMetres.z>.5&&courtMetres.z<2.5){
         vec2 q;
         if(sand>.5)q=p-(p.y>-.98?vec2(.241349,11.155391):vec2(.103551,-11.626925));
         else if(p.y>0.)q=mat2(.990704,.136037,-.136037,.990704)*(p-vec2(.233646,14.530685));
         else q=mat2(.998516,-.054456,.054456,.998516)*(p-vec2(-.574147,-15.768489));
         vec2 limit=sand>.5?vec2(4.,8.):vec2(4.5,9.);
         vec2 edge=abs(q)-limit;
         float line=abs(max(edge.x,edge.y));
         float post=length(vec2(abs(q.x)-mix(5.28,5.416,sand),q.y));
         float shade=1.-smoothstep(.052,.512,post);
         if(sand>.5){
           // The held edges of the tape drift slightly where players
           // have disturbed them. Churn and heel marks sit over the
           // same base elevation seen by the walker and both athletes.
           vec2 wobble=.072*(stain.bg-.5)+.023*(rub.rb-.5);
           line=abs(max(edge.x+wobble.x,edge.y+wobble.y));
           vec4 lumps=courtGrain(p*vec2(7.816,8.418)+.716*rub.gr);
           // The broader offset bends several steps together, keeping
           // rows of prints from lining up with one another or the tape.
           vec2 cell=mat2(1.672,1.084,-.945,1.701)*q+.219*(rub.bg-.5)+1.244*(stain.br-.5);
           vec4 pose=texture2D(csNoise,(floor(cell)+.5)/256.,-12.);
           vec2 local=fract(cell)-.5-.418*(pose.xy-.5);
           vec2 d=normalize(pose.zw-vec2(.497,.51));
           vec2 stepUV=vec2(dot(d,local),dot(vec2(d.y,-d.x),local));
           float toe=length((stepUV-vec2(.089,0.))*vec2(5.88,9.51));
           float heel=length((stepUV+vec2(.151,0.))*vec2(11.,10.53));
           float track=min(toe,heel)+.196*(grains.g-.5);
           // Most of the uneven sand is between the tapes in the
           // landing zones of the two receivers. Leave both aprons
           // combed, without imprints right up to the fence.
           float play=1.-smoothstep(-1.471,-.052,max(edge.x,edge.y)+.277*(stain.b-.5));
           float lane=abs(abs(q.y)-4.427)+.481*abs(q.x)+.39*(stain.g-.5);
           float run=play*(.394+.606*(1.-smoothstep(.711,3.694,lane)));
           float print=speed*run*smoothstep(.026,.612,pose.b+.217*run-.152*stain.b);
           float scoop=(.723*exp(-track*track*1.123)-.321*exp(-15.*pow(abs(track-1.103),2.)))*print;
           float rake=sin(77.*p.y+1.461*p.x+1.45*stain.g+.447*rub.x)*(1.-play)*(1.-smoothstep(.013,.061,width));
           float churn=(.076+.924*run)*(1.-smoothstep(.066,.327,width));
           float ridge=.25-abs(lumps.r-.5);
           float pile=churn*(.779*(rub.z-.5)+.593*(lumps.g-.5)+.29*(lumps.a-.5)+.383*ridge+.056*(grains.b-.5));
           float buried=smoothstep(.006,.058,line);
           relief=(.093*pile-.037*scoop+.0019*(grains.r-.5))*(.361+.639*buried)+.0012*rake;
           base*=.972+.103*(grains.r-.5)+.024*rake+.246*pile-.317*scoop-.084*run;
           base*=1.-.126*smoothstep(.056,.439,-pile);
           float border=min(6.932-p.x,p.x+6.726-.01355*(p.y+22.433));
           base*=.621+.379*smoothstep(-.036,.342,border);
         }else{
           line=min(line,max(edge.x,min(abs(q.y),abs(abs(q.y)-3.))));
           float pale=smoothstep(.52,.691,.45*stain.g+.39*rub.r+.16*grains.b);
           base*=.932+.257*pale-.372*smoothstep(.698,.87,.28*grains.g+.72*flecks.a);
         }
         float paint=(1.-smoothstep(.013,.034+width*.375,line))*(1.-smoothstep(.026,.197,width));
         float ragged=smoothstep(.29,.614,.218*stain.y+.34*rub.z+.258*grains.x+.184*flecks.r);
         vec3 tape=mix(vec3(.673,.636,.561),vec3(.015,.067,.216),sand);
         base=mix(base,tape*(.763+.424*grains.y),paint*min(1.,.536+.124*sand+.442*ragged));
         base*=1.-.637*shade;
         float spread=.019+min(.083,.009*csShadow.z+.304*width);
         float spot=length((p-csShadow.xy)*vec2(.796,.967));
         base*=1.-.613*csShadow.w*sand*(1.-smoothstep(.104-spread,.104+spread,spot));
       }else if(courtMetres.z>6.5){
         float id=(courtMetres.z-7.)*31.;
         vec2 knot=(p-vec2(.643*sin(id*.813),.034*cos(id*.615)))*vec2(1.,2.82);
         float r=length(knot);
         float warp=.006*sin(id+p.x*3.238)+.008*stain.r+.0028*grains.a;
         float grain=(p.y+warp+.436*id+.019*exp(-r*11.2)*sign(knot.y));
         vec4 radial=courtGrain(vec2(p.x*9.8+id,grain*488.));
         vec4 growth=courtGrain(vec2(p.x*3.71,grain*126.));
         float fleck=1.-smoothstep(.008,.045,width);
         float check=1.-smoothstep(.001,.003+.36*width,abs(grain-.436*id-.03*cos(id)));
         float end=smoothstep(.829,.987,abs(p.x)+.032*rub.b);
         float weather=smoothstep(.423,.776,growth.r*.686+radial.g*.316+.127*end);
         float value=1.+.46*(growth.a-.5)+.69*(radial.b-.5);
         value*=1.-.41*(1.-smoothstep(.024,.068,r+.018*grains.g));
         value*=1.-.429*end*check*fleck;
         vec3 dry=mix(diffuseColor.rgb,vec3(.269,.191,.119),weather*.596);
         base=dry*value*(.888+.169*grains.b);
         float d=length(vec2(abs(p.x)-.617,p.y));
         float screw=1.-smoothstep(.007,.011+width*.371,d);
         base=mix(base,vec3(.161,.146,.108)*(.63+.52*radial.r),fleck*screw);
         base*=1.-.519*fleck*(1.-smoothstep(.001,.0045+width*.326,abs(d-.011)));
       }else if(courtMetres.z>3.5){
         // Drifted wood chips in two islands. Kicked-out hollows
         // appear beneath individual seats, away from the footings.
         vec2 q=p-(p.x<0.?vec2(-13.6,1.15):vec2(14.7,-1.65));
         float radius=length(vec2(max(0.,abs(q.x)-5.99),q.y*1.079));
         float fray=(rub.y-.5)*.604+(grains.z-.5)*.218+(stain.b-.5)*1.473;
         float chips=1.-smoothstep(4.016,4.498,radius+fray);
         float bare=length((p-vec2(24.7,-2.1))*vec2(.784,1.061));
         float exercise=1.-smoothstep(1.653,3.178,bare+fray);
         float east=step(0.,p.x);
         float traffic=length(vec2(max(0.,abs(p.x-1.)-15.),p.y+(.089*p.x)));
         float green=smoothstep(2.,11.,traffic+fray*5.36+3.6*(stain.z-.5));
         vec3 leaves=mix(vec3(1.,.93,.797),vec3(.492,.824,.426),green);
         float offset=mod(q.x,2.06)-1.03;
         float wear=length(vec2(offset*1.87,q.y-.154+.24*fray));
         float hollow=(1.-smoothstep(.448,1.508,wear+fray*.467))*step(abs(q.x),8.24);
         vec4 bark=courtGrain(mat2(23.5,15.9,-53.5,78.9)*p+stain.rg);
         float flake=(bark.g-.5)*.27+smoothstep(.57,.86,bark.a)*.31;
         vec3 fiber=vec3(1.074,.88,.758)*(.912+flake+.157*(rub.r-.5));
         fiber=mix(fiber,vec3(1.388,1.327,1.266),hollow*(.633-.216*east));
         float shoulder=smoothstep(4.755,5.647,courtMetres.z+.083*fray);
         vec3 growth=mix(leaves,vec3(1.287,1.178,1.091),exercise);
         vec3 edge=mix(vec3(.273,.391,.157),vec3(.421,.398,.266),smoothstep(.17,.62,rub.g*.58+grains.y*.42));
         float leg=abs(mod(q.x+2.06,4.12)-2.06);
         float foot=abs(q.y)-mix(0.,mix(1.299,1.021,east),max(east,step(7.,abs(q.x))));
         float contact=max(0.,1.-length(vec2(leg,foot))/.427)*step(abs(q.x),8.7);
         contact=max(contact,max(0.,1.-length(vec2(offset,q.y)*vec2(.975,1.25))/.717)*.369*step(abs(q.x),8.24));
         base*=mix(mix(growth,fiber,chips),edge,shoulder)*(1.-.636*contact*contact);
         // The same rye scan used on the adjacent park survey, with
         // darker needles and a broken margin below the tree line.
         vec3 lawn=texture2D(csTurf,p*.391+.087*stain.rg).rgb;
         float regrowth=smoothstep(.193,.974,green+.457*shoulder+.122*fray)*(1.-chips)*(1.-.94*exercise);
         vec3 tufts=lawn*mix(vec3(.829,1.,.583),vec3(.571,.829,.487),shoulder);
         base=mix(base,tufts*(.812+.293*rub.g+.419*(grains.a-.5)),.701*regrowth);
       }else if(courtMetres.z>2.5){
         float seam=abs(fract((p.y+.728)*.363)-.5);
         float cut=1.-smoothstep(.002,.01+width*.319,seam);
         base*=1.-.577*cut*speed;
       }
       diffuseColor.rgb=max(base,vec3(.007));
     `).replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       vec3 grainSlope=(grains.bgr-.5)*.246+(flecks.abg-.5)*.371;
       if(sand>.5){
         // Differentiate metre-scale sand relief, then rotate both
         // slopes into world space. The texture mips keep distant
         // troughs from sparkling at grazing angles.
         vec2 dx=dFdx(p),dy=dFdy(p);
         float det=dx.x*dy.y-dy.x*dx.y;
         vec2 tilt=(dFdx(relief)*dy.yx-dFdy(relief)*dx.yx)*vec2(-1.,1.);
         tilt=clamp(tilt*det/(det*det+1.e-11),vec2(-.606),vec2(.606));
         grainSlope*=.61;
         grainSlope.xz+=mat2(.87206,-.4894,.4894,.87206)*tilt;
       }
       normal=normalize(normal+mat3(viewMatrix)*grainSlope);
     `)
   }
 }
 // A square net on each court, with a sagging top cable, antennae
 // and short end screens around the sand. The woven texture is shared
 // with the meadow fence, rotated to make a square rather than a diamond.
 function* gameNets(rod,p,uv,index){
   function fabric(a,b,A,B,u,v,w,chain=false){
     const n=p.length/3
     p.push(...a,...b,...B,...A)
     for(const [x,z]of [[u,0],[v,0],[v,w],[u,w]]){
       if(chain)uv.push(x,z)
       else uv.push(.366*(x+z),.4186*(z-x))
     }
     index.push(n,n+2,n+1,n,n+3,n+2)
   }
   for(const [x,z,a,r,sand]of matches){
     const c=cos(a),s=sin(a),offset=sand?soft.h:hard.h
     const point=(u,h,b=0)=>{
       const X=x+u*c+b*s,Z=z-u*s+b*c
       return [X,height(X,Z)+.173+offset+h,Z]
     }
     const tone=sand?0x8f9494:0x444c4c,white=0xebeadb
     for(const sign of [-1,1]){
       const u=sign*r
       const bar=(y,h,d,t)=>rod(...point(u,y),...point(u,h),d,t)
       bar(-.081,.051,.115,0x8a8377)
       bar(.048,2.633,.049,tone)
       if(sand){
         bar(.207,1.686,.053,0x7b8485)
         bar(1.378,1.484,.065,0x222929)
         bar(2.577,2.629,.059,0x313435)
       }else{
         bar(.126,1.688,.091,0x335949)
         bar(1.661,1.711,.094,0x365966)
       }
       bar(2.611,2.655,.056,0x888982)
       const end=sign*(sand?4.38:4.72)
       for(let h of [1.467,2.409]){
         bar(h-.071,h+.062,.061,0x7e837e)
         rod(...point(u,h),...point(end,h),.0139,0xbab5a5)
         rod(...point(u,h-.063),...point((u+end)*.5,h),.0086,tone)
       }
       for(let j=0;j<8;j++)rod(...point(end,2.396+j*.1),...point(end,2.496+j*.1),.0097,j%2?0xb22e19:white)
       rod(...point(end,1.461),...point(end,2.413),.022,white)
     }
     const end=sand?4.38:4.72,N=eco?6:10
     let lower,upper
     for(let j=0;j<=N;j++){
       const v=2*j/N-1,u=v*end,fall=(1-v*v)*.073
       const low=point(u,1.466-fall*.687,.035*fall),high=point(u,2.408-fall)
       if(j){
         const t=2*end/N
         rod(...lower,...low,.0146,white);rod(...upper,...high,.032,white)
         fabric(lower,low,upper,high,u-t,u,.96)
       }
       lower=low;upper=high
     }
     yield
   }
   const mark=(u,v,h)=>{
     const [X,Z]=groundPoint(soft,u,v)
     return [X,height(X,Z)+.173+soft.h+h,Z]
   }
   for(const sign of [-1,1]){
     const z=sign===-1?-22.333:23.348,l=sandRim(-1,z),r=sandRim(1,z)
     let base,top
     for(let j=-1;j<=6;j++){
       const v=j===-1||j===6?z-sign*2.39:z
       const u=l+(r-l)*clamp(j/5),b=mark(u,v,.086),a=mark(u,v,2.971)
       rod(...mark(u,v,-.094),...mark(u,v,3.018),.047,0x384641)
       rod(...mark(u,v,-.029),...mark(u,v,.11),.083,0x5a5951)
       if(base){
         rod(...base,...b,.021,0x404a45);rod(...top,...a,.031,0x3e4943)
         fabric(base,b,top,a,0,hypot(base[0]-b[0],base[2]-b[2]),2.884,true)
       }
       base=b;top=a
     }
     yield
     for(const [start,end]of sandRails){
       let base,top
       for(let j=0;j<=6;j++){
         const v=start+(end-start)*j/6,u=sandRim(sign,v),gate=!j||j===6
         const b=mark(u,v,.054),a=mark(u,v,1.073)
         rod(...mark(u,v,-.08),...mark(u,v,1.097),gate?.048:.036,0x1f4038)
         rod(...mark(u,v,-.024),...mark(u,v,.073),.061,0x514f47)
         if(gate)rod(...mark(u,v,1.062),...mark(u,v,1.117),.054,0x23483e)
         if(base){
           rod(...base,...b,.0132,0x33453d);rod(...top,...a,.041,0x225547)
           fabric(base,b,top,a,0,hypot(base[0]-b[0],base[2]-b[2]),1.019,true)
         }
         base=b;top=a
       }
     }
     yield
   }
 }
 let parkWire
 // One shared tube, one small woven texture and one group of enamel
 // signs for both paths. Build the metal off scene in short strips.
 // A post never becomes solid before it can be seen.
 function* railFittings(data){
   const ball=!data
   const g=new T.Group()
   g.name=ball?'Sheep Meadow · volleyball':'Sheep Meadow · perimeter walks'
   if(ball){
     g.add(yield* courtGround())
     yield
     g.add(practiceBall=ballMesh())
     yield
   }
   const tube=new T.CylinderGeometry(1,1,1,eco?5:8,1,false)
   // Five members per bay plus the end posts and diagonal returns.
   const cap=ball?432:data.bays.length*5+data.runs*11
   const rail=new T.InstancedMesh(tube,new T.MeshStandardMaterial({roughness:.609,metalness:.217}),cap)
   const up=new T.Vector3(0,1,0),axis=new T.Vector3(),centre=new T.Vector3(),scale=new T.Vector3()
   const q=new T.Quaternion(),ink=new T.Color(),matrix=new T.Matrix4(),r=rnd(592111)
   let n=0
   function rod(x,y,z,u,v,w,d,tone){
     const L=axis.set(u-x,v-y,w-z).length()
     q.setFromUnitVectors(up,axis.multiplyScalar(1/L))
     centre.set((x+u)*.5,(y+v)*.5,(z+w)*.5)
     rail.setMatrixAt(n,matrix.compose(centre,q,scale.set(d,L,d)))
     rail.setColorAt(n++,ink.setHex(tone).multiplyScalar(.811+.386*r()))
   }
   const p=[],uv=[],index=[]
   function post(x,z,h,end){
     const radius=end?.046:.028
     rod(x,h-.083,z,x,h+1.181,z,radius,0x333931)
     rod(x,h+1.144,z,x,h+1.201,z,radius+.005,0x41453f)
     rod(x,h-.052,z,x,h+.024,z,.091,0x6f685a)
     if(end)for(let j of [.244,.877])rod(x,h+j,z,x,h+j+.059,z,.061,0x605e53)
   }
   if(ball)yield* gameNets(rod,p,uv,index)
   else{
     const {bays}=data
     const H=1.124,L=.096
     yield
     for(let j=0;j<bays.length;j++){
       const {x,z,c,s,w,start,end}=bays[j],X=x+w*c,Z=z-w*s
       const h=height(x,z),y=height(X,Z)
       post(x,z,h,start)
       if(end)post(X,Z,y,true)
       rod(x,h+H,z,X,y+H,Z,.0213,0x393e38)
       rod(x,h+L,z,X,y+L,Z,.0091,0x48493f)
       if(start||end){
         const u=s*.029,v=c*.029
         rod(x+u,h+(start?.953:.205),z+v,X+u,y+(start?.205:.953),Z+v,.0146,0x494a41)
         rod(x+u,h+.239,z+v,X+u,y+.239,Z+v,.0149,0x373a36)
       }
       const a=p.length/3
       p.push(x,h+L,z,X,y+L,Z,X,y+H,Z,x,h+H,z)
       uv.push(0,0,w,0,w,H-L,0,H-L)
       index.push(a,a+2,a+1,a,a+3,a+2)
       if(j%12===11)yield
     }
   }
   rail.count=n;rail.name=ball?'Sheep Meadow · posts and tapes':'Sheep Meadow · iron fittings'
   rail.receiveShadow=true;rail.castShadow=!eco;g.add(rail)
   yield
   const wire=parkWire??=k.tex(128,128,c=>{
     c.lineWidth=1.646
     for(let j=0;j<2;j++){
       c.strokeStyle=j?'#202621':'#3d463f'
       for(let i=-4;i<=8;i++){
         c.beginPath()
         c.moveTo(i*32,0);c.lineTo(i*32+(j?-128:128),128);c.stroke()
       }
     }
   },true)
   wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(3.637,3.18)
   const mat=new T.MeshLambertMaterial({map:wire,transparent:true,depthWrite:false,side:T.DoubleSide})
   mat.forceSinglePass=true
   const net=new T.BufferGeometry()
   net.setAttribute('position',new T.Float32BufferAttribute(p,3));net.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   net.setIndex(index);net.computeVertexNormals()
   const mesh=new T.Mesh(net,mat)
   mesh.name=ball?'Sheep Meadow · nets':'Sheep Meadow · low wire'
   mesh.receiveShadow=true;g.add(mesh)
   if(ball){
     for(const m of g.children)m.matrixAutoUpdate=m===practiceBall
     group.add(g)
     return g
   }
   const {boards}=data
   yield
   // A single portrait panel shared by the ten marked entrances.
   // Short, original wording keeps seasonal hours out of the scene.
   const map=k.tex(320,448,c=>{
     c.fillStyle='#55645c';c.fillRect(0,0,320,448)
     c.fillStyle='#145140';c.fillRect(6,6,308,436)
     c.strokeStyle='#d4e2ce';c.lineWidth=2.1;c.strokeRect(19,19,282,410)
     c.textAlign='center'
     c.fillStyle='#eff1df';c.font='italic 19px Georgia';c.fillText('Central Park',160,61)
     c.font='bold 28px Georgia';c.fillText('SHEEP MEADOW',160,101)
     c.fillRect(49,125,222,2)
     c.font='bold 21px Georgia';c.fillText('Quiet Zone',160,173)
     c.font='17px Georgia'
     c.fillText('Leave room for others',160,213)
     c.fillText('to rest and read.',160,236)
     c.font='italic 17px Georgia'
     c.fillText('Take your litter with you.',160,281)
     c.fillText('Let the grass recover',160,318)
     c.fillText('when the gates are closed.',160,341)
     c.fillRect(69,372,182,1)
     c.font='bold 14px Georgia';c.fillText('NEW YORK CITY',160,403)
     for(let x of [27,293])for(let y of [27,421]){
       c.fillStyle='#1c2b26';c.fillRect(x-4,y-2,8,7)
       c.fillStyle='#9bada4';c.fillRect(x-3,y-3,6,5)
     }
   },true)
   const board=new T.BoxGeometry(.429,.601,.018)
   const st=board.attributes.uv
   for(let i=0;i<st.count;i++)if(i<16||i>19)st.setXY(i,.003,.003)
   board.clearGroups()
   const signs=new T.InstancedMesh(board,new T.MeshStandardMaterial({map,roughness:.476}),boards.length)
   signs.name='Sheep Meadow · entrance signs'
   for(let j=0;j<boards.length;j++){
     const {x,z,c,s,w,start}=boards[j],u=start?.661:w-.661
     const X=x+c*u-.042*s,Z=z-s*u-.042*c
     signs.setMatrixAt(j,matrix.makeRotationY(Math.atan2(-s,-c)).setPosition(X,height(X,Z)+.775,Z))
   }
   signs.receiveShadow=true;signs.castShadow=!eco;g.add(signs)
   for(let m of g.children)m.matrixAutoUpdate=false
   group.add(g)
   return g
 }
 function approachWork(x,y,z,before){
   const near=abs(x+1085)<317&&abs(z+5800)<314&&y<186
   if(near&&!railGroup&&performance.now()-before<1.316){
     railJob??=railFittings(meadowPaths())
     do{
       const q=railJob.next()
       if(q.done){railGroup=q.value;railJob=null;break}
     }while(performance.now()-before<.846)
   }
   if(railGroup)railGroup.visible=near
 }
 function inRail(x,z){
   if(!approaches||abs(x+1085)>158||abs(z+5800)>162)return false
   if(loopLights?.visible)for(const [X,Z] of activePosts)if((x-X)**2+(z-Z)**2<.235**2)return true
   if(railGroup?.visible)for(const b of approaches.bays){
     const u=x-b.x,v=z-b.z
     if(abs(u)>4||abs(v)>4)continue
     const a=u*b.c-v*b.s
     if(a>=-.147&&a<=b.w+.147&&abs(u*b.s+v*b.c)<.158)return true
   }
   return false
 }
 const lm=new T.Matrix4(),activePosts=[],candidates=[]
 let lightX=Infinity,lightZ=Infinity,lightY=Infinity,meerPosts,pondLane=null,pondPosts
 function furnish(x,y,z){
   if(!window.CityBenches?.mesh)return
   const d=max(0,abs(x+1035)-119)**2+max(0,abs(z+7075)-161)**2+(y-35)**2
   const near=!!loop&&d<(loopVisible?196:181)**2
   if(near!==loopVisible){
     loopVisible=near
     if(near){
       seating??=CityBenches.use(k)
       if(seating)for(let {x,z,c,s,w,seed,base} of loop.chairs)seating.trail(group,x,z,c,s,w,base??loop.base,seed)
     }else seating?.release(group,'a')
   }
   // Gapstow owns the terrain offsets and clearances on both shores.
   // Use its loop as a distinct seat owner so a crossing of the park
   // releases only that promenade. It may load after the first frame.
   const pond=window.Landmarks?.gapstow?.loop
   const pondD=max(0,abs(x+717)-155)**2+max(0,abs(z+5395)-201)**2+(y-23)**2
   const lane=pond?.chairs?.length&&pondD<(pondLane?199:183)**2?pond:null
   if(lane!==pondLane){
     if(pondLane)seating?.release(pondLane,'a')
     pondLane=lane;pondPosts=null;lightX=Infinity
     if(lane){
       seating??=CityBenches.use(k)
       const h=lane.base??0
       if(seating)for(let {x,z,c,s,w,seed,base}of lane.chairs)seating.trail(lane,x,z,c,s,w,base??h,seed)
       pondPosts=lane.posts.map(([x,z,base])=>[x,z,base??h])
     }
   }
   const north=window.Landmarks?.isleMeer?.pathLights
   const sheep=abs(x+1085)<338&&abs(z+5800)<341
   const grove=pine&&abs(x+1168)<259&&abs(z+7237)<256
   if(!near&&!grove&&!sheep&&!pondPosts&&!activePosts.length&&(!north||abs(z+9234)>269))return
   if(north===meerPosts&&(x-lightX)**2+(y-lightY)**2+(z-lightZ)**2<5**2)return
   lightX=x;lightY=y;lightZ=z;meerPosts=north
   candidates.length=0
   if(near)for(let p of loop.posts)if((x-p[0])**2+(z-p[1])**2+(y-35)**2<178**2)candidates.push(p)
   if(grove)for(let p of pine.posts)if((x-p[0])**2+(z-p[1])**2+(y-35)**2<178**2)candidates.push(p)
   if(north)for(let p of north)if((x-p[0])**2+(z-p[1])**2+(y-13)**2<178**2)candidates.push(p)
   if(pondPosts)for(let p of pondPosts)if((x-p[0])**2+(z-p[1])**2+(y-23)**2<178**2)candidates.push(p)
   if(sheep)for(let p of meadowPaths().lights)if((x-p[0])**2+(z-p[1])**2+(y-24)**2<178**2)candidates.push(p)
   if(candidates.length===activePosts.length&&candidates.every((p,i)=>p===activePosts[i]))return
   loopLights??=tulip()
   activePosts.length=0
   for(let p of candidates){
     const [X,Z]=p,i=activePosts.length
     loopLights.setMatrixAt(i,lm.makeRotationY(X+.817*Z).setPosition(X,height(X,Z)+.173+(p[2]??-.173),Z))
     activePosts.push(p)
   }
   loopLights.count=activePosts.length
   loopLights.visible=loopLights.count>0
   loopLights.instanceMatrix.needsUpdate=true
   if(loopLights.visible)loopLights.computeBoundingSphere()
 }
 function hitsLoop(x,z){
   if(abs(x+1059)>164||abs(z+7060)>181)return false
   if(seating)for(let p of loop.chairs){
     const u=x-p.x,v=z-p.z
     if(abs(u)>1.62||abs(v)>1.62)continue
     if(abs(u*p.c-v*p.s)<p.w*.5+.06&&abs(u*p.s+v*p.c+.04)<.369)return true
   }
   for(let p of loop.posts)if((x-p[0])**2+(z-p[1])**2<.235**2)return true
   return false
 }
 // Only the footprint directly under an actual walker uses the top of
 // the schist. Placement, flight and building probes keep their original
 // margins. Resolve the exact triangles, including overlapping rock plates.
 function surfaceOfRock(mesh,x,z){
   const g=mesh.geometry,p=g.attributes.position.array,ix=g.index.array
   let top=-Infinity
   for(let j=0;j<ix.length;j+=3){
     const a=ix[j]*3,b=ix[j+1]*3,c=ix[j+2]*3
     const X=p[a],Z=p[a+2]
     if((x<X&&x<p[b]&&x<p[c])||(x>X&&x>p[b]&&x>p[c])||
        (z<Z&&z<p[b+2]&&z<p[c+2])||(z>Z&&z>p[b+2]&&z>p[c+2]))continue
     const dx=x-X,dz=z-Z,u=p[b]-X,v=p[b+2]-Z,U=p[c]-X,V=p[c+2]-Z
     const area=u*V-v*U
     if(abs(area)<1e-9)continue
     const r=(dx*V-dz*U)/area,s=(dz*u-dx*v)/area
     if(r>=-1e-7&&s>=-1e-7&&r+s<1.0000001)
       top=max(top,p[a+1]*(1-r-s)+p[b+1]*r+p[c+1]*s)
   }
   return top
 }
 function rockFloor(x,z){
   if(x< -1480||x> -669||z< -9144||z> -5403)return -Infinity
   let y=-Infinity
   for(let i=firstRock;i<rocksites.length;i++){
     const site=rocksites[i],span=site[2]+site[3]
     if(abs(z-site[1])>span||abs(x-site[0])>span||!rocks[i]?.visible)continue
     y=max(y,surfaceOfRock(rocks[i],x,z))
   }
   return y
 }
 function blocked(x,z,feet,step=.266){
   if(lake?.blocked(x,z))return true
   if(pine&&abs(x+1168)<78&&abs(z+7237)<69){
     if(pineGroup?.visible&&pine.blocked(x,z))return true
     if(loopLights?.visible)for(const p of pine.posts)if((p[0]-x)**2+(p[1]-z)**2<.235**2)return true
   }
   if(loopVisible&&hitsLoop(x,z))return true
   if(inRail(x,z)||hitCourt(x,z))return true
   if(lilacStone?.visible&&lilacs?.visible&&
      ((x-lilacBeds.X)/.742)**2+((z-lilacBeds.Z)/.685)**2<1)return true
   if(x< -1480||x> -669||z< -9144||z> -5403)return false
   if(Number.isFinite(feet))return rockFloor(x,z)>feet+step
   for(let i=firstRock;i<rocksites.length;i++){
     const [u,v,w,h,,a]=rocksites[i]
     if(abs(z-v)>w+h+1||abs(x-u)>w+h+1)continue
     const X=x-u,Z=z-v,U=(X*cos(a)-Z*sin(a))/(w+.17),V=(X*sin(a)+Z*cos(a))/(h+.17)
     if(U*U+V*V<edgeRadius(i,Math.atan2(V,U))**2)return true
   }
   return false
 }
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.782,side:T.DoubleSide})
 material.name='Foliated schist'
 const schistNoise=k.shared?.grassScan?.noise
 material.onBeforeCompile=s=>{
   if(schistNoise)s.uniforms.pkSchist={value:schistNoise}
   s.vertexShader='varying vec3 pkXYZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pkXYZ=position;')
   s.fragmentShader=`
      varying vec3 pkXYZ;
      ${schistNoise?'uniform sampler2D pkSchist;':''}
      float mica(vec2 q){
        vec3 p=fract(vec3(q.xyx)*vec3(.1111,.1079,.1319));
        p+=dot(p,p.yzx+19.19);
        return fract((p.x+p.y)*p.z);
      }
      float feldspar(vec2 p){
        vec2 q=floor(p),u=fract(p);u=u*u*(3.-2.*u);
        return mix(mix(mica(q),mica(q+vec2(1.,0.)),u.x),mix(mica(q+vec2(0.,1.)),mica(q+1.),u.x),u.y);
      }
      vec4 striae(vec2 p){
        ${schistNoise?'return texture2D(pkSchist,p/256.,-.28);':'return vec4(feldspar(p));'}
      }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 rock=pkXYZ;
     vec2 p=rock.xz+rock.y*vec2(.437,.745);
     vec2 q=vec2(dot(rock,vec3(.29,.73,.149)),dot(rock,vec3(-.17,.197,.74)));
     float m=feldspar(p*.58),n=feldspar(p*2.78),v=feldspar(p*9.73);
     float pixel=length(fwidth(p));
     // Scrapes parallel to the grain and finer garnet and mica chips.
     // The shared aggregate's mip levels keep both quiet in motion.
     vec2 scrape=vec2(.957*p.x+.289*p.y,.957*p.y-.289*p.x);
     vec4 cleave=striae(scrape*vec2(39.81,9.33)+vec2(2.19*n+v*.421,.88*m));
     vec4 flake=striae(p*104.381+cleave.ba*.771);
     float fleck=flake.a-.5;
     float wave=q.x+.29*m+.129*n+.038*v+.004*fleck;
     float stripes=feldspar(vec2(q.y*3.89,wave*47.));
     stripes=mix(stripes,.5,smoothstep(.012,.052,pixel));
     float band=feldspar(vec2(q.y*1.87,wave*6.));
     float wet=feldspar((q.yx+.41*m)*12.37);
     float width=max(.002,min(.047,fwidth(wave)));
     float split=abs(fract(wave*1.184+.299*m+.019*(cleave.r-.5))-.5);
     float fissure=(1.-smoothstep(.001,.007+width,split))*smoothstep(.274,.531,n)*(.018/(.015+width));
     float quartz=(1.-smoothstep(.004,.019+width,abs(fract(.719*q.y-.329*wave+.229*n)-.5)))
        *smoothstep(.33,.536,v)*(.031/(.028+width));
     float moss=smoothstep(.589,.846,.41*m+.311*n+.16*v+.107*wet+.159*cleave.g+.218*fleck);
     float patina=smoothstep(.631,.879,.451*wet+.199*n+.202*v+.142*cleave.a+.131*fleck);
     float abrasion=smoothstep(.692,.881,.38*cleave.r+.62*flake.g);
     float crystal=smoothstep(.693,.913,.771*flake.r+.229*cleave.b);
     float layers=.142+.517*band+.423*stripes+.298*v+.29*wet;
     diffuseColor.rgb*=max(.209,layers+.419*(cleave.b-.5)+.652*fleck-.451*abrasion);
     diffuseColor.rgb*=1.-.82*fissure;
     diffuseColor.rgb+=vec3(.168,.158,.127)*(.67*quartz+crystal);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.055,.018)*(.36+.71*v+.59*cleave.b),moss*.867);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.162,.152,.1)*(.66+.61*flake.b),patina*.729);
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor+=.144*moss-.181*quartz-.151*wet-.197*crystal;
   `).replace('#include <normal_fragment_begin>',`
     #include <normal_fragment_begin>
     vec3 ridge=vec3((wet-.5)*.198+.093*fleck,(stripes-.5)*.268,(v-.5)*.148-.113*fleck);
     ridge+=(cleave.gab-.5)*.226+(flake.rgb-.5)*.376;
     normal=normalize(normal+mat3(viewMatrix)*ridge);
   `)
 }
 material.customProgramCacheKey=()=> schistNoise?'schist-3':'schist-3-basic'
 function ledge(site,i){
   const [x,z,w,d,h,a]=site,p=[],ix=[],colors=[],r=rnd(251+i*90)
   const ring=rim(i,r),n=ring.length
   const base=height(x,z),u=.107+.042*r(),turn=r()*1.831-.915
   const C=cos(a),S=sin(a),tilt=cos(turn),roll=sin(turn),phase=TAU*r()
   // A long, scraped leading slope, fractured back and two oblique
   // ledges. The cuts cross the radial sampling lines instead of
   // following them, even on the steepest faces.
   const rings=[.973,1,.971,.938,.895,.838,.802,.744,.65,.535,.414,.334,.229,.119]
   function vertex(s,t,j,edge){
     const U=s*edge*cos(t),V=s*edge*sin(t)
     const A=x+w*U*C+d*V*S,B=z-w*U*S+d*V*C
     const along=U*tilt-V*roll,across=U*roll+V*tilt
     const fault=along+.418*across+.064*sin(9.*across+phase)
     const seam=across-.19*along+.061*sin(along*11.7-phase)
     const first=clamp((fault+.392)*22.2),last=clamp((.386-seam)*28)
     const summit=.593+.289*first+.262*last-.147*abs(across+.017)-.039*abs(along+.1)
     const plane=summit-.117+.123*along+.094*across+.021*sin(fault*14.7+phase)
     const slope=1.28+.915*clamp(.49+seam)+6.15*clamp(.66+1.176*along)
     const rough=s*(.038*sin(5*t+.496*j+phase)+.041*(r()-.5))
     const extent=.067+(plane-.076)*(1.-s**slope)+rough
     const local=j<3?height(A,B):base
     const y=j===0?local-.38:j===1?local+.044:base+extent*h
     p.push(A,j>1?max(y,local+.037):y,B)
     const joint=1.-.381*max(1.-abs(2*first-1),1.-abs(2*last-1))
     const shade=j===0?.21:j===1?.34:.539+.524*clamp(extent)
     const tone=u*(.843+.296*r())*joint*shade
     const lichen=j<5?.53*r():0
     colors.push(tone*(1.042-.622*lichen),tone*(1.021-.341*lichen),tone*(.981-.651*lichen))
   }
   for(let j=0;j<rings.length;j++){
     for(let l=0;l<n;l++){
       vertex(rings[j],l*TAU/n,j,ring[l])
       const b=j*n+l,c=j*n+(l+1)%n
       if(j)ix.push(b-n,b,c-n,c-n,b,c)
     }
   }
   const top=p.length/3
   vertex(0,0,rings.length,1)
   for(let i=0;i<n;i++)ix.push(top-n+i,top,top-n+(i+1)%n)
   // Discrete, overlapping plates break the profile on the shoulders.
   // Inset every corner from the collision outline, including the outer
   // beveled lip. Join each toe below the sampled ground.
   const pieces=eco?4:7
   for(let j=0;j<pieces;j++){
     const angle=phase+TAU*(j+.141*r())/pieces
     const D=cos(angle),E=sin(angle),slope=.293+.171*r()
     const spread=.249+.216*r(),shift=.578+.149*r()
     const across=E*tilt+D*roll,along=D*tilt-E*roll
     const crown=.483+.331*clamp(.621+along)+.163*r()-.094*abs(across)
     const lateral=.251*(r()-.5),tone=u*(.768+.322*r())
     const count=8,foot=p.length/3
     const arch=[[.831,-.144],[1,.38],[.873,.743],[.758,.926]]
     for(let m=0;m<arch.length;m++){
       const [rho,lift]=arch[m]
       for(let l=0;l<count;l++){
         const t=(l+.481)*TAU/count,U=cos(t),V=sin(t)
         const box=rho*(.934+.069*r())/max(abs(U),abs(V))
         const side=box*spread*V,bend=box*.329*U-.087*lift
         const dx=(shift+bend)*D-side*E,dz=(shift+bend)*E+side*D
         const reach=min(1,.991*edgeRadius(i,Math.atan2(dz,dx))/hypot(dx,dz))
         const A=x+reach*(w*dx*C+d*dz*S),B=z+reach*(d*dz*C-w*dx*S)
         const level=height(A,B),Y=base+h*(crown*lift-bend*slope+side*lateral+.023*(r()-.5))
         p.push(A,m?max(level+.034,Y):level-.27,B)
         const pigment=tone*(.851+.211*r())*(m===0?.21:m===1?.451:m===2?.837:1.)
         colors.push(1.063*pigment,pigment,.893*pigment)
         const b=foot+m*count+l,c=foot+m*count+(l+1)%count
         if(m)ix.push(b-count,b,c-count,c-count,b,c)
       }
     }
     const last=p.length/3-count
     for(let j=1;j<count-1;j++)ix.push(last,last+j+1,last+j)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
   const o=new T.Mesh(g,material);o.matrixAutoUpdate=false;o.name='Schist · '+i
   o.castShadow=!eco;o.receiveShadow=true;group.add(o);return o
 }
 // Low, exposed schist on the southwest side of Sheep Meadow.
 // Half-metre samples are centimetres of relief above the surrounding
 // sward, estimated from the 2017 NOAA returns. Negative margins turn
 // below turf. The coarse city terrain supplies the absolute datum.
 const ledgeCm=new Int8Array([
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6,
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6,
   -6,-6,-6,-6,-6, 6, 7, 5, 5,-6,-6,
   -6,-6,-6,-6,-6, 7, 9, 9, 9,-6,-6,
   -6,-6,13,12, 8,11,16,16,14,-6,-6,
   -6,-6,14,23,25,18,25,11, 6,-6,-6,
   -6,11,20,25,30,30,31,19,-6,-6,-6,
   -6, 8,18,26,30,35,30, 8,-6,-6,-6,
   -6,-6,-6,26,29,32,35,-6,-6,-6,-6,
   -6,-6,13,23,31,33,32,-6,-6,-6,-6,
   -6, 4,13,24,29,33,31,32,-6,-6,-6,
   -6, 4,11,18,24,32,32,31,28,-6,-6,
   -6,-6, 9,19,24,30,30,31,25,10,-6,
   -6,-6, 6,13,21,26,25,27,21, 9,-6,
   -6,-6, 8,14,18,22,23,22,19,-6,-6,
   -6,-6, 8,10,16,21,23,21, 9, 4,-6,
   -6,-6, 4,12,15,23,22,18,11, 4,-6,
   -6,-6,11,15,21,26,27,23,18, 8,-6,
   -6,-6, 8,15,23,24,23,27,20, 6,-6,
   -6, 6,10,16,25,27,27,29,26, 6,-6,
   -6, 4,15,20,24,28,31,31,28,-6,-6,
   -6,-6,13,18,26,32,33,32,27, 6,-6,
   -6, 8,13,22,26,29,31,32,29,11,-6,
   -6,-6,10,21,27,27,31,30,28,17,-6,
   -6, 4, 7,19,25,29,28,28,28,-6,-6,
   -6,-6, 5,16,22,26,26,26,24,-6,-6,
   -6,-6,-6,11,18,24,25,23,20,-6,-6,
   -6,-6,-6, 8,14,18,20,22,20,-6,-6,
   -6,-6,-6,-6, 8,11,13,17,11,-6,-6,
   -6,-6,-6,-6,-6, 4, 9,11, 9,-6,-6,
   -6,-6,-6,-6,-6,-6,-6,-6,-6,-6,-6
 ])
 const ribC=cos(.064),ribS=sin(.064),ribX=-1135.57,ribZ=-5740
 // The two partial rings on the north bank are deliberately low.
 // Extents follow the winter city orthos. The tops and split planes
 // interpolate the very shallow returns above their local turf.
 const turtleSites=[
   [-1051.33,-6896.33,.75,.58,.157,-.884],
   [-1049.67,-6896.75,.68,.48,.166,.698],
   [-1048.08,-6896.42,.62,.42,.109,-.136],
   [-1046.17,-6896.08,.889,.587,.194,1.164],
   [-1044.67,-6896.17,.668,.619,.207,.161],
   [-1044.58,-6894.58,.602,.412,.121,-.462],
   [-1045.17,-6892.83,.831,.751,.208,.598],
   [-1044.67,-6891,.633,.507,.167,.244],
   [-1046.5,-6889.25,.792,.607,.23,-.217],
   [-1047.92,-6890.42,.781,.518,.207,1.348],
   [-1049.58,-6890.42,.676,.413,.172,.036],
   [-1023.17,-6886.17,.728,.46,.136,1.137],
   [-1025.42,-6884,.737,.418,.178,.606],
   [-1022.08,-6883.92,.628,.409,.123,-.931],
   [-1018.83,-6885.17,.829,.663,.23,.762],
   [-1018.25,-6887.33,.73,.542,.155,.279],
   [-1017.42,-6889.5,.723,.612,.121,.864],
   [-1015.75,-6889.5,.587,.419,.141,.273],
   [-1014.33,-6889.25,.883,.39,.162,.054],
   [-1012.08,-6887,.641,.493,.196,-.375],
   [-1011.42,-6885.83,.609,.414,.178,.425],
   [-1012.42,-6884.58,.657,.478,.207,.819],
   [-1013.33,-6883,.716,.452,.236,-.984],
   [-1014.33,-6881.25,.823,.526,.184,1.134],
   [-1016.17,-6881.92,.917,.503,.196,-.466],
   [-1017.5,-6883.75,.828,.592,.187,-.34]
 ]
 let shelf,shelfJob
 function* bankStones(){
   const p=new Float32Array(63*3*turtleSites.length),color=new Float32Array(p.length),index=[]
   const r=rnd(68893)
   for(let t=0;t<turtleSites.length;t++){
     const [x,z,w,d,h,yaw]=turtleSites[t],c=cos(yaw),s=sin(yaw)
     const tilt=r()*.419-.21,cross=r()*.263-.132,grain=r()-.5,mica=.118+.147*r()
     const phase=r()*TAU,cut=r()*.481-.247,flaw=r()>.44?.18:.036
     const skew=.173*sin(phase),back=.138*cos(phase),notch=.311+.276*sin(phase*3)
     for(let j=0;j<=6;j++)for(let i=0;i<=8;i++){
       const a=(i-4)*.25,b=(j-3)/3,u=a*w,v=b*d
       const X=x+u*c+v*s,Z=z-u*s+v*c
       const edge=max(abs(a+skew*b),abs(b-back*a),abs(a-b)-.661,abs(a+b)-.457-notch)
       const rough=.069*sin(6.4*a+phase-3.89*b)+.087*(r()-.5)
       const rim=!i||!j||i===8||j===6?0:clamp((.947-edge+rough)*4.836)
       const seam=clamp(1.-6.38*abs(a-cut+b*grain+.052*sin(6*b+phase)))
       const step=clamp((b-.537*a+skew)*12.)
       const crown=.958+a*tilt-b*cross+.037*cos(6*a+3*b+phase)+.092*(r()-.5)-flaw*seam-.192*step
       const n=t*63+9*j+i
       p[n*3]=X;p[n*3+1]=height(X,Z)+h*crown*rim-.034*(1.-rim);p[n*3+2]=Z
       const light=mica*(.159+.841*rim)*(.825+.311*r())*(1.-flaw*2.46*seam)
       color[n*3]=light*(.714+.368*rim)
       color[n*3+1]=light*(1.113-.113*rim)
       color[n*3+2]=light*(.532+.344*rim)
       if(i&&j)index.push(n-10,n-1,n-9,n-9,n-1,n)
     }
     if(t%4===3)yield
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(color,3))
   g.setIndex(index);g.computeVertexNormals()
   yield
   g.computeBoundingSphere()
   shelf=new T.Mesh(g,material)
   shelf.name='Turtle Pond · bank stones'
   shelf.matrixAutoUpdate=false;shelf.castShadow=!eco;shelf.receiveShadow=true
   group.add(shelf)
 }
 function bankWork(x,y,z,before){
   const near=y<174&&(x+1032)**2+(z+6889)**2<158**2
   if(shelf){shelf.visible=near;return}
   if(!near)return
   while(performance.now()-before<1.087){
     shelfJob??=bankStones()
     if(shelfJob.next().done){shelfJob=null;return}
   }
 }
 function shelfLift(x,z){
   const p=shelf.geometry.attributes.position.array
   let rise=0
   for(let t=0;t<turtleSites.length;t++){
     const site=turtleSites[t],dx=x-site[0],dz=z-site[1]
     if(abs(dx)>1.161||abs(dz)>1.161)continue
     const c=cos(site[5]),s=sin(site[5])
     const U=4+(dx*c-dz*s)*4/site[2],V=3+(dz*c+dx*s)*3/site[3]
     if(U<0||V<0||U>=8||V>=6)continue
     const i=floor(U),j=floor(V),a=U-i,b=V-j,n=(t*63+i+9*j)*3+1
     const y=a+b<=1?p[n]*(1-a-b)+p[n+3]*a+p[n+27]*b:
       p[n+30]*(a+b-1)+p[n+3]*(1-b)+p[n+27]*(1-a)
     rise=max(rise,y-height(x,z))
   }
   return rise
 }
 let sheepRock
 function exposeRock(){
   const p=new Float32Array(21*61*3),colors=new Float32Array(p.length),index=[]
   const r=rnd(73517)
   for(let j=0;j<=60;j++)for(let i=0;i<=20;i++){
     const u=i*.25-2,v=j*.25-7.5
     const x=ribX+ribC*u+ribS*v,z=ribZ+ribC*v-ribS*u
     const at=(i>>1)+(j>>1)*11,a=i%2,b=j%2
     const base=(ledgeCm[at]+ledgeCm[at+a]+ledgeCm[at+11*b]+ledgeCm[at+a+11*b])*.0025
     const seam=abs(v+3.671+.931*u-.165*sin(4.6*u))
     const split=clamp(1.-4.25*seam)*clamp(3.+v*.35)
     const h=base+.024*(r()-.5)-.039*split+.014*sin(6.42*u-v*.24)
     const n=21*j+i
     p[3*n]=x;p[3*n+1]=height(x,z)+h;p[3*n+2]=z
     const high=clamp(.091+h*4.83),value=(.091+.071*r())*(.241+.773*high)*(1-.624*split)
     colors[3*n]=value*(.792+.269*high);colors[3*n+1]=value*(1.327-.363*high);colors[3*n+2]=value*(.579+.331*high)
     if(i&&j)index.push(n-22,n-1,n-21,n-21,n-1,n)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(colors,3))
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
   sheepRock=new T.Mesh(g,material)
   sheepRock.name='Sheep Meadow · exposed schist'
   sheepRock.matrixAutoUpdate=false;sheepRock.castShadow=!eco;sheepRock.receiveShadow=true
   group.add(sheepRock)
 }
 // Share the actual triangle diagonal and all sampled heights with
 // foot placement. This ledge can be crossed from either direction.
 function lift(x,z,ground=-.173){
   if(abs(x+1201)<28&&abs(z+7218)<22&&ground===-.173&&pineGroup?.visible)return pine.lift(x,z)
   if(abs(x+1032)<23&&abs(z+6889)<11&&ground===-.173&&shelf?.visible)return shelfLift(x,z)
   const court=courtLevel(x,z)
   if(court!==null)return court-ground
   if(abs(x-ribX)>3.51||abs(z-ribZ)>7.72)return 0
   const dx=x-ribX,dz=z-ribZ,U=(dx*ribC-dz*ribS+2)*4,V=(dz*ribC+dx*ribS+7.5)*4
   if(U<0||U>=20||V<0||V>=60)return 0
   if(!sheepRock)exposeRock()
   const p=sheepRock.geometry.attributes.position.array,i=floor(U),j=floor(V)
   const a=U-i,b=V-j,n=(i+21*j)*3+1
   const y=a+b<=1?p[n]*(1-a-b)+p[n+3]*a+p[n+63]*b:
     p[n+66]*(a+b-1)+p[n+3]*(1-b)+p[n+63]*(1-a)
   return max(0,y-height(x,z))
 }
 const rocks=[]
 let survey
 // Completed patches point back to the source city cell through their
 // terrain mask. Empty the whole chain once on takeoff, including lanes
 // where there was no turf and the plant atlas was never started.
 function leaveGround(){
   survey=null
   patches.clear();meadowBins.clear();tiles.clear()
   sprayOrder.length=sprayChoice.length=herbSites.length=0
   if(revision){field.fill(0);context.needsUpdate=true}
   lastX=lastZ=1e9;lastCheck=-1;refreshing=false;using=false
   if(grass)grass.mesh.visible=shrubs.mesh.visible=false
   if(herbs)herbs.mesh.visible=false
   stats.cells=stats.grass=stats.shrubs=stats.herbs=0
 }
 function update(t){
   time.value=Number.isFinite(t)?t:k.time?.value||0
   reach.value+=(target-reach.value)*.085
   grassReach.value+=(grassTarget-grassReach.value)*.184
   const live=k.world?.live
   if(!live)return
   lake?.update()
   const {x,y,z}=k.eye
   const before=performance.now()
   if(practiceBall?.visible&&practiceTick!==(k.time?.value??t)){
     practiceBall.visible=false;ballShade.value.w=0
   }
   furnish(x,y,z)
   courtWork(x,y,z,before)
   approachWork(x,y,z,before)
   lilacWork(x,y,z,before)
   wildflowers(x,y,z,before)
   if(pine)pineWork(x,y,z,before)
   bankWork(x,y,z,before)
   if(!sheepRock&&abs(x-ribX)<141&&abs(z-ribZ)<152&&y<197&&
       (abs(x-ribX)<13&&abs(z-ribZ)<16||performance.now()-before<1.136))exposeRock()
   meadowShade(live,x,z,before+1.433)
   if(sheepRock)sheepRock.visible=(x-ribX)**2+(z-ribZ)**2<186**2&&y<197
   stats.stone=0
   let nearest=-1,distance=Infinity
   for(let i=firstRock;i<rocksites.length;i++){
     const a=rocksites[i],d=(x-a[0])**2+(z-a[1])**2,near=d<344**2&&y<219
     if(near&&!rocks[i]&&d<distance){distance=d;nearest=i}
     if(near&&rocks[i])stats.stone++
     if(rocks[i])rocks[i].visible=near
   }
   // A jump across the Reservoir can expose five new outcrops at once.
   // Build the one below the eye first and let distant shoulders follow.
   if(nearest!==-1){rocks[nearest]=ledge(rocksites[nearest],nearest);stats.stone++}
   const altitude=y-height(x,z),active=altitude<108
   level.value=clamp((108-altitude)/42)
   if(!active){
     if(using||tiles.size||survey||patches.size)leaveGround()
     return
   }
   let closest
   if(revision&&lastX<1e8&&hypot(lastX-x,lastZ-z)>151)leaveGround()
   for(let [key,v] of tiles)if(v.source.dead||v.source.dist>149)tiles.delete(key)
   for(let c of live.values()){
     if(!c.group||!c.data?.g||c.dead||c.dist>115||tiles.has(id(c.x,c.z)))continue
     if(!c.data.g.some(row=>row[0]===3)){tiles.set(id(c.x,c.z),{source:c});continue}
     if(!closest||c.dist<closest.dist)closest=c
   }
   if(closest||using||revision||bank||k.shared?.cutLawns?.size){
     if(!atlas&&!nursery?.pending){
       brush||=botanical()
       while(performance.now()-before<1.82){
         const next=brush.next()
         if(next.done){acceptAtlas(next.value);break}
       }
     }
   }
   if(survey&&(survey.source.dead||survey.source.dist>125))survey=null
   if(!survey&&closest)survey={source:closest,work:region(closest)}
   while(survey&&performance.now()-before<1.78){
     const {done,value:a}=survey.work.next()
     if(!done)continue
     survey=null
     tiles.set(id(a.x,a.z),a);revision++
     for(let [key,b] of patches)if(abs(b.X+8-a.x-80)<90&&abs(b.Z+8-a.z-80)<90)patches.delete(key)
   }
   stats.cells=tiles.size
   if(atlas&&performance.now()-before<2.19){refresh(x,z,y,!using,before+2.39);using=true}
   if(grass){
     grass.mesh.visible=stats.grass>0&&altitude<24
     shrubs.mesh.visible=stats.shrubs>0&&altitude<102
     if(herbs)herbs.mesh.visible=stats.herbs>0&&altitude<11
   }
   stats.worst=max(stats.worst,Math.round(performance.now()-before))
 }
 function dispose(){
   nursery?.close()
   pineStage?.cancel()
   shelfJob?.return();shelfJob=shelf=null
   pineGroup?.getObjectByName('Pinetum · earth')?.material.dispose()
   lilacJob?.cancel();tablet?.map?.dispose();tablet?.dispose()
   for(const site of flowerSites){site.job?.cancel();site.job=site.group=site.bed=null}
   lake?.dispose()
   seating?.release(group,'a')
   if(pondLane)seating?.release(pondLane,'a')
   if(loopLights){loopLights.dispose();loopLights.material.dispose()}
   if(courtGroup)seating?.release(courtGroup,'a')
   for(const g of [railGroup,courtGroup])if(g)for(let m of g.children){
     if(m.isInstancedMesh)m.dispose()
     if(m.material.map!==parkWire)m.material.map?.dispose()
     m.material.dispose()
   }
   parkWire?.dispose()
   railGroup=railJob=courtGroup=courtJob=null
   survey=null
   sprayOrder.length=sprayChoice.length=0
   road.userData.curbs=curbs;road.onBeforeCompile=install;road.customProgramCacheKey=originalKey;road.needsUpdate=true
   group.removeFromParent();group.traverse(o=>o.geometry?.dispose())
   if(bank&&!atlas)bank.map.dispose()
   bank?.dispose()
   group.clear();atlas?.dispose();foliage?.dispose();leafDepth?.dispose();mown?.dispose();material.dispose()
   herbs?.mat.dispose();herbSites.length=0
   grove.dispose();context.dispose();tiles.clear();patches.clear();courtBins.clear();meadowBins.clear()
 }
 return {update,dispose,blocked,lift,rockFloor,ownsVolleyball,spectatorSeats,pineSeats,practice,stats,schist:material,bankPlants}
}

// The Mall atlas has two stripes. Belvedere uses a full image and a
// shorter fly. Keep each ripple in its original coordinates, selected
// once per draw without compiling a second Lambert program.
window.CityParkland.flagWind=function(k,m,vista){
 m.customProgramCacheKey=()=>'ParkFlagWind1'
 m.onBeforeCompile=s=>{
   s.uniforms.parkFlagTime=k.time||{value:0}
   s.uniforms.parkFlagWind=k.wind||{value:1}
   s.uniforms.parkFlagVista={value:vista}
   s.vertexShader='uniform float parkFlagTime,parkFlagWind; uniform bool parkFlagVista;\n'+
     s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       if(parkFlagVista){
         float gust=2.26*parkFlagTime-7.9*uv.x+.55*uv.y;
         float weight=uv.x*min(1.66,parkFlagWind);
         float bend=weight*(.173*sin(gust)+.093*sin(1.73*gust+.9*uv.y));
         transformed+=vec3(.843*bend,.063*weight*cos(1.17*gust),-.538*bend);
       }else{
         float f=uv.x,v=fract(2.*uv.y);
         float a=10.*f+1.17*v-parkFlagTime*2.47+.73*sin(parkFlagTime*1.71);
         float q=16.*f-1.96*v-parkFlagTime*4.21;
         float h=f*(.241*sin(a)+.083*sin(q));
         transformed+=vec3(.258*h,-.094*f*cos(a),.965*h);
       }
     `)
 }
}
