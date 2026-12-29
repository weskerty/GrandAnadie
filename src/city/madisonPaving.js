// Madison Square Park. Metres in the district's Flatiron frame.
// All park paths except the missing SW entry and kiosk terrace are
// part of the city's surveyed sidewalk mesh, including its cutouts.
;(()=>{
 const cache=new WeakMap()
 // The survey stops short at the 23rd Street end of the two walks.
 // Carry the alignment around the monument planting, preserving all
 // four trunks in the centre island. Rounded corners approximate the
 // gates, not surveyed engineering lines.
 const west=[
   [18.76,-73.16],[20.35,-73.36],[21.08,-73.37],[22.65,-74.14],
   [23.5,-74.47],[24.4,-74.84],[25.25,-76.22],[25.13,-77.02],
   [24.96,-77.66],[25.39,-77.94],[28.37,-76.93],[28.26,-76.08],
   [27.93,-75.3],[27.12,-74.05],[25.65,-72.89],[24.55,-72.35],
   [22.78,-72.01],[21.54,-71.52],[20.45,-70.85],[20.17,-70.3],[20.16,-69.55]
 ]
 const south=[
   [31.22,-60.26],[32.37,-64.23],[33.73,-68.87],[34.81,-72.33],
   [35.62,-73.71],[36.78,-74.62],[38.34,-69.42],[38.01,-68.68],
   [37.54,-67.93],[37.08,-67.32],[36.73,-66.51],[36.66,-64.12],
   [36.95,-61.8],[37.62,-60.26]
 ]
 // Surfaces in the survey are cut up to 29 cm beyond the masonry
 // at some angles. Carry the first radial course under the wall and
 // overlap 6 mm above the walk, ending at the first grout joint.
 const collars=[[50.55,-221.55,7.356],[58.6,-115.8,5.406],[33,-80,3.67]]
 function walk(x,z){
   if(x>=29&&x<64&&z> -230&&z< -76)
     for(const [a,b,r] of collars)if((x-a)**2+(z-b)**2<r*r)return .006
   if(x<17||x>41||z< -79||z> -60)return null
   return (x<30?CityGeo.contains(west,x,z):CityGeo.contains(south,x,z)) ? .011 : null
 }
 function entry({k,ring,far}){
   if(far)return
   const flags=cache.get(k.shared||k)?.flags||0x8a8681
   for(const p of [west,south])ring(p,-.202,.011,0x847e74,flags)
   for(const [x,z,r] of collars){
     const circle=Array.from({length:64},(_,i)=>{
       const t=i*Math.PI/32
       return [x+r*Math.cos(t),z+r*Math.sin(t)]
     })
     ring(circle,-.202,.006,0x767069,flags)
   }
 }
 function gravel(k){return cache.get(k.shared||k)?.gravel}
 // The Conservancy's photos show the curved pool forecourt, the shaded
 // honeycomb walks and the gravel dining terrace. Joint widths, repairs
 // and individual radial courses are interpreted, not a paving survey.
 // https://www.nycstreetdesign.info/index.php/material/hexagonal-asphalt-paver
 // https://madisonsquarepark.org/park/park-guide/location/the-fountain/
 // https://cargocollective.com/Uofanycstudiolandarch/MADISON-SQUARE
 // https://thecapitolchelsea.com/gallery
 // Coarse outlines in CityGeo metres. Only the actual surveyed flags
 // are eligible, never grass, trails, streets, play areas or plazas.
 // Extend the bounds a little into carriageways, avoiding seams along
 // the curb. The Park survey is NYC Planimetric Open Space, y6ja-fw4f.
 //
 // References for treatment families
 // https://www.nyc.gov/assets/planning/download/pdf/applicants/env-review/soho-noho/08-feis.pdf#page=63
 // https://www.historicpavement.com/hexagonal-asphalt-pavers-gallery/
 // https://www.centralparknyc.org/restoration/park-perimeter
 // https://www.nyc.gov/assets/lmcr/downloads/pdf/Battery-Coastal-Resilience-Newsletter-7-December-2025.pdf#page=2
 // https://www.nycgovparks.org/planning-and-building/capital-project-tracker/project/10505
 // https://www.nycgovparks.org/parks/city-hall-park
 // https://nacto.org/wp-content/uploads/sdm_lores.pdf#page=146
 // https://bryantpark.org/the-park/horticulture
 // Hex size follows the DOT spec. Colour bands, granite units,
 // shoulders and resurfacing limits are visual approximations.
 const zones=[
   // Washington Square. Dedicated Arch and fountain decks stay intact.
   [2,[-73,-866,-377,-867,-377,-1018,-73,-1017]],
   // Rolled asphalt with granite edging at Tompkins, Marcus Garvey,
   // Morningside, Inwood, Fort Tryon, Columbus and Seward parks.
   [3,[1285,-1154,1080,-1140,1066,-1348,1272,-1362]],
   [3,[-644,-10138,-922,-10119,-943,-10424,-669,-10444]],
   // Keep Morningside's concrete perimeter flagging outside the asphalt.
   // https://s-media.nyc.gov/agencies/lpc/lp/2254.pdf#page=19
   [3,[-1761,-9444,-1750,-9290,-1769,-9285,-1770,-9267,-1864,-9260,-1880,-9306,-1959,-9554,-1984,-9632,-1990,-9662,-2006,-9950,-2020,-10030,-2046,-10150,-2060,-10189,-2094,-10210,-2097,-10263,-1949,-10269,-1913,-9718,-1897,-9691,-1779,-9514,-1763,-9471]],
   [3,[-3949,-17909,-3830,-17964,-3683,-18028,-3614,-18012,-3522,-17826,-3414,-17734,-3300,-17720,-3236,-17799,-3262,-17843,-3427,-17911,-3423,-17962,-3229,-17975,-3201,-17865,-3119,-17848,-3143,-17695,-3052,-17616,-3124,-17352,-3234,-17238,-3204,-17220,-3390,-17070,-3461,-16797,-3907,-16928,-4027,-17603]],
   [3,[-3223,-16006,-3216,-15977,-3278,-15942,-3233,-15678,-3295,-15655,-3318,-15763,-3375,-15752,-3400,-15874,-3461,-15817,-3481,-15731,-3554,-15716,-3521,-15858,-3665,-16462,-3687,-16612,-3655,-16669,-3467,-16649,-3316,-16690,-3373,-16446,-3270,-16250]],
   [3,[639,727,558,728,482,630,476,550,545,542,566,626]],
   [3,[1391,112,1398,145,1391,151,1401,162,1387,174,1409,203,1360,243,1290,256,1278,237,1259,137]],
   // The Battery. Keep adjacent ferry concourses separate.
   [4,[81,2318,138,2295,163,2305,164,2333,221,2433,264,2463,330,2487,324,2503,367,2572,358,2592,312,2597,312,2611,325,2613,324,2669,213,2643,100,2601,15,2561,-34,2513,-53,2469,-37,2459,-19,2437,-18,2408,-25,2385,46,2332]],
   // Central Park. Perimeter walk differs from inner paths.
   [5,[-1334,-9270,-779,-9305,-733,-9274,-482,-5282,-546,-5252,-548,-5190,-1267,-5147,-1332,-5204,-1584,-9213,-1541,-9257]],
   // Bluestone at Carl Schurz and flagstones at City Hall.
   [6,[887,-7782,928,-7743,953,-7760,936,-7787,965,-7785,1001,-7740,1029,-7684,1015,-7654,1034,-7597,1044,-7524,1038,-7298,917,-7307]],
   [6,[213,1026,246,1020,363,1022,358,1098,343,1140,222,1290,194,1305,174,1297,161,1279,161,1031]]
 ]
 // Preclip each eastward parity test once, in the same 160 m frame as
 // the ground batches. A tile deep inside the park has no crossing edges.
 // The shared ground program uses the inside flag there and skips this
 // treatment entirely for tiles outside the park.
 const regions=new Map()
 function add(key,style,lines,base){
   const edges=new Float32Array(64),prior=regions.get(key)
   let count=0
   // Inwood Hill and Fort Tryon occupy disjoint bands of the same
   // three cells. Keep both sets of asphalt crossings. Their interiors
   // are separated by 107 m, so parity on the combined edges is a union.
   if(prior&&prior.info[1]===style){
     edges.set(prior.edges)
     count=prior.info[0]
     if(prior.info[2])base=!base
   }
   for(const line of lines)edges.set(line,4*count++)
   regions.set(key,{edges,info:new Float32Array([count,style,base?style:0,0])})
 }
 for(const [style,p] of zones){
   let left=Infinity,right=-Infinity,north=Infinity,south=-Infinity
   for(let i=0;i<p.length;i+=2){
     left=Math.min(left,p[i]);right=Math.max(right,p[i])
     north=Math.min(north,p[i+1]);south=Math.max(south,p[i+1])
   }
   for(let x=Math.floor(left/160)*160;x<right;x+=160)for(let z=Math.floor(north/160)*160;z<south;z+=160){
      let lines=[],inside=false
      for(let j=0;j<p.length;j+=2){
         let a=p[j]-x,b=p[j+1]-z,c=p[(j+2)%p.length]-x,d=p[(j+3)%p.length]-z
         if(b>d){[a,c]=[c,a];[b,d]=[d,b]}
         if(d<=0||b>=160||d===b)continue
         const slope=(c-a)/(d-b)
         if(b<0){a-=b*slope;b=0}
         if(d>160){c+=(160-d)*slope;d=160}
         if(a<=0&&c<=0)continue
         if(a>=160&&c>=160&&b===0&&d===160){inside=!inside;continue}
         lines.push([a,b,d,slope])
      }
      if(inside||lines.length)add(x*32768+z,style,lines,inside)
   }
 }
 const district=`
   uniform vec4 pkEdge[16],pkInfo;
   float pkArea(vec2 q){
      // The polygon edges are clipped to [0,160). Under MSAA the
      // pixel centre may lie beyond the covered tile, leaving a thin
      // strip of concrete on continuous asphalt. Keep only the parity
      // probe inside. Material coordinates and log depth stay unchanged.
      q=clamp(q,vec2(0.),vec2(159.99998));
      float zone=pkInfo.z;
      for(int i=0;i<int(pkInfo.x);++i){
        vec4 edge=pkEdge[i];
        if(q.y>=edge.y&&q.y<edge.z&&q.x<edge.x+(q.y-edge.y)*edge.w)
          zone=pkInfo.y-zone;
      }
      return zone;
   }
 `
 const shader=`
 bool msInside(vec2 q){
   // The public walk and plaza polygons are already clipped at lawns,
   // sidewalks, streets and ramps. Stop in the surrounding carriageways.
   return q.y>=-284.&&q.y<=-54.&&q.x<123.&&q.x>max(-21.,.324*(q.y+120.)-10.1);
 }
 float msPixel(vec2 axis, vec2 dx, vec2 dy){
   return max(.00045,.53*(abs(dot(dx,axis))+abs(dot(dy,axis))));
 }
 void msPark(vec2 q,float margin,vec2 dx,vec2 dy,float px,float areaPx,
             out vec3 albedo,out float roughness,out vec2 slope,float style){
   vec4 cloud=cpRandom(q*.154),shade=cpRandom(q*.654),distress=cpRandom(q*3.833);
   vec4 chips=cpRandom(q*34.8),grit=cpRandom(q*164.);
   float detail=1.-smoothstep(.017,.106,areaPx);
   float resolved=1.-smoothstep(.004,.021,areaPx);
   vec2 dr=vec2(dFdx(margin),dFdy(margin));
   float det=dx.x*dy.y-dx.y*dy.x;
   vec2 N=vec2(dr.x*dy.y-dr.y*dx.y,dr.y*dx.x-dr.x*dy.x);
   N=length(N)>.0000001?normalize(N)*sign(det):vec2(1.,0.);
   vec2 uv=mat2(.971,.251,-.251,.971)*q*.537;
   vec3 rock=texture2D(cpSlab,uv).rgb;
   float sand=texture2D(cpAsphalt,q*.493+vec2(17.,0.)).g;
   vec2 stoneN=texture2D(cpAsphaltN,q*.493+vec2(17.,0.)).rg-.5;

   // Style from the park polygon, or the original plaza geometry.
   // 1 Madison, 2 Washington, 3 asphalt, 4 The Battery, 5 Central Park,
   // 6 bluestone, 7 Union Square, 8 Bryant Park.
   bool borderWalk=style==5.&&(q.x< -991.||q.x> -162.||q.y> -5229.||q.y< -9326.);
   bool rolled=style==3.||(style==5.&&!borderWalk);
   bool flag=style==6.||style==8.;
   bool stoneBlue=style==6.||(style==8.&&q.x> -43.96);
   vec2 cellUV=q+.6383;
   if(style==2.)cellUV=mat2(.99779,-.06635,.06635,.99779)*q;
   vec2 id=vec2(0.),normal=vec2(1.,0.);
   float corner=0.,gap=.5,zone=0.;
   if(flag){
      // Random start to each course of cut bluestone, half-bond
      // granite at the library.
      vec2 unit=stoneBlue?vec2(.9144,.4572):vec2(1.067,.6096);
      vec2 at=cellUV/unit;
      float row=floor(at.y);
      vec4 pick=cpCell(vec2(row,37.));
      if(stoneBlue)at.x=at.x*(.835+floor(pick.r*3.)*.1875)+floor(pick.z*4.)*.25;
      else at.x+=.5*mod(row,2.);
      id=floor(at);
      vec2 side=fract(at)-.5;
      vec2 g=(.5-abs(side))*unit;
      gap=min(g.x,g.y);
      normal=g.x<g.y?vec2(sign(side.x),0.):vec2(0.,sign(side.y));
   }else if(!rolled){
      // DOT asphalt Parks hex. Staggered rectangular lattices keep
      // opposite faces exactly 8 inches (0.2032 m) apart.
      vec2 unit=vec2(.2032,.35195272);
      vec2 a=mod(cellUV,unit)-unit*.5,b=mod(cellUV+unit*.5,unit)-unit*.5;
      vec2 offset=dot(a,a)<dot(b,b)?a:b;
      id=floor((cellUV-offset)*2./unit+.5);
      vec2 diagonal=vec2(.5,.8660254);
      vec2 side=abs(offset);
      float facet=dot(side,diagonal);
      normal=side.x>facet?vec2(1.,0.):diagonal;
      normal*=sign(offset);
      corner=max(min(side.x,facet),dot(side,vec2(-.5,.8660254)));
      gap=.1016-max(side.x,facet);
      if(style==2.)normal=normal*mat2(.99779,-.06635,.06635,.99779);
      if(style==7.){
         // Greenmarket's contrasting bands consist of the same hexagonal
         // units as the promenade. Evaluate at cell centres so there are no
         // painted half-hexes and no second surface above the walking plane.
         vec2 center=cellUV-offset-.6383;
         float u=center.x,bow=min(center.y,0.);
         float distanceToOval=abs(u)+.0037*bow*bow+.00274*pow(max(center.y-29.,0.),2.);
         float sideBand=max(abs(distanceToOval-28.42)-.254,abs(center.y-8.)-58.);
         vec2 a=center-vec2(-.3,64.6);
         float apron=max(abs(length(a)-8.52)-.361,-a.y-1.);
         float plaza=max(abs(length(a)-30.61)-.594,7.-a.y);
         zone=1.-smoothstep(-areaPx,areaPx,min(sideBand,min(apron,plaza)));
         if(center.y< -76.||center.x< -48.4){
            float k=center.y< -76.?center.x+.552*abs(center.y+91.):center.y-.512*abs(center.x+55.);
            float arc=abs(length(center-vec2(-.5,-68.))-23.76)-.98;
            float ribbon=abs(mod(k+5.4,10.8)-5.4)-1.034;
            zone=.925-(1.-smoothstep(-areaPx,areaPx,min(arc,ribbon)));
         }
      }
   }
   vec4 lot=rolled?vec4(.5):mix(vec4(.5),cpCell(id),detail);
   float aa=msPixel(normal,dx,dy);
   float loss=smoothstep(.564,.815,.24*lot.z+.19*distress.r+.39*chips.x+.18*grit.b);
   float crumb=.0018*(grit.x-.5)+.0046*(chips.y-.5)+.0072*loss;
   float edge=gap-crumb-.0021*smoothstep(.091,.1016,corner);
   float joint=cpLine(max(0.,edge),(flag?.0037:style==4.?.003:.00161)+.00103*lot.x,aa);
   float bevel=cpLine(max(0.,edge),.0061+.0025*lot.y,aa);
   float weather=cpLine(max(0.,edge),.019,aa);
   float scale=.826+.223*lot.r+.101*lot.z;
   float age=.42*cloud.x+.302*shade.g+.198*distress.a+.08*chips.g;
   float lichen=smoothstep(.51,.829,age);
   float shell=smoothstep(.627,.889,.62*grit.z+.38*chips.z);
   float pit=smoothstep(.652,.906,.61*grit.w+.39*chips.r);
   float scar=smoothstep(.642,.867,.5*chips.x+.35*distress.w+.15*lot.w);
   float scuff=.675+.336*cloud.g+.238*shade.r+.076*distress.z;
   float oxide=smoothstep(.384,.78,.463*cloud.b+.312*shade.b+.225*lot.a);
   vec3 base=mix(vec3(.526,.559,.614),vec3(.719,.661,.573),oxide);
   float mineral=.63*rock.g+.22*sand+.052;
   albedo=base*mineral*scale*scuff;
   // Tumbled edge and pushed-up aggregate. Fade to an area average
   // as soon as the joints and aggregate cease to resolve.
   albedo*=1.-.267*lichen-.165*scar+.096*(chips.x-.5);
   albedo*=1.+resolved*(.63*shell-.59*pit+.35*(grit.r-.5));
   float relief=(.532*joint+.21*bevel+.055*weather);
   albedo*=1.-mix(.068,relief,detail);
   albedo*=1.-detail*.216*loss*weather;
   roughness=.794+.115*lot.g-.107*lichen-.074*weather;
   slope=stoneN*.548+.098*(grit.rg-.5)+.047*(chips.yx-.5);
   slope+=normal*(bevel-.62*joint)*(.329+.121*lot.r)*detail;

   if(style==1.){
      // Whole darker replacement hexes interrupt the sun-bleached
      // paving. Keep the installed 8-inch lattice right up to the cut.
      vec2 centre=id*vec2(.1016,.17597636)-.6383;
      vec4 repair=cpCell(floor(centre*vec2(.783,.617)));
      float reset=smoothstep(.708,.87,.57*repair.w+.43*lot.w)*detail;
      float dry=smoothstep(.319,.731,.45*cloud.y+.28*shade.z+.27*distress.b);
      float tracked=smoothstep(.377,1.263,margin+.34*(shade.r-.5))*(.57+.43*dry);
      albedo*=mix(vec3(.761,.765,.761),vec3(.986,.991,.984),tracked);
      albedo*=1.-.303*reset+.079*(.5-lot.r);
      albedo=mix(albedo,vec3(dot(albedo,vec3(.298,.595,.107))),.267);
      albedo*=1.-.096*(1.-dry)-.083*detail*loss;
      // Slightly polished paths. Broken corners and patch replacements
      // keep the rough surface of the aggregate. No painted lane stripe.
      float polish=tracked*(1.-reset)*(.092+.057*dry);
      roughness=clamp(roughness-polish+.097*reset+.075*detail*loss,.57,.936);
      slope+=detail*(lot.xz-.5)*(.043+.074*reset);
      if(areaPx<.015&&lot.g>.761){
         vec2 at=q-centre;
         float fracture=abs(at.x*(.56+lot.b)+at.y*(lot.r-.5)*2.
                     +.043*(lot.w-.5)+.016*(distress.z-.5)+.006*(chips.g-.5));
         float trace=cpLine(fracture,.0012,areaPx)*resolved*smoothstep(.77,.976,lot.g);
         albedo*=1.-.71*trace;
      }
   }

   if(rolled){
      // Binder bleached at the shoulders, fine sealed fissures and
      // sparse chips. A park service path carries no lane tracks.
      float shoulder=1.-smoothstep(.268,1.023,margin+.154*(distress.z-.5));
      float binder=.79+.167*shade.b+.182*cloud.a+.062*distress.g;
      float tar=smoothstep(.34,.742,.62*cloud.w+.38*shade.y);
      float aggregate=texture2D(cpAsphalt,q.yx*.328+vec2(0.,61.)).g;
      float asphalt=mix(sand,aggregate,.16+.28*shade.r);
      albedo=mix(vec3(.212,.233,.251),vec3(.419,.398,.348),tar)*(.99*asphalt+.054)*binder;
      albedo*=1.+.097*shoulder+.159*(distress.x-.5)+.256*(chips.x-.5);
      albedo*=1.+resolved*(.813*shell-.475*pit+.513*(grit.g-.5));
      float gritPatch=smoothstep(.568,.834,.39*distress.g+.48*chips.r+.13*cloud.a);
      albedo*=1.-.269*gritPatch*detail;
      albedo+=.129*gritPatch*shoulder*rock*vec3(1.21,.914,.68);
      float fault=abs(fract((q.x+.469*q.y+.34*shade.x+.132*distress.g+.025*chips.y)/6.151)-.5)*6.151;
      float seal=cpLine(fault,.0085,areaPx)*smoothstep(.481,.837,.63*cloud.y+.37*distress.x);
      albedo*=1.-.611*seal;
      roughness-=.229*seal;
      slope+=stoneN*.29;
   }else if(flag){
      vec3 stone=stoneBlue?mix(vec3(.447,.519,.573),vec3(.693,.718,.738),lot.b):
                           mix(vec3(.59,.604,.622),vec3(.924,.836,.73),.186+.649*lot.g);
      albedo=stone*mix(vec3(rock.g),rock,.368)*(.895+.215*lot.r)*scuff;
      albedo*=1.-.221*zone-.269*lichen-.091*scar;
      float pits=smoothstep(.512,.885,.353*distress.w+.647*chips.g);
      albedo*=1.+resolved*(.92*shell-.76*pit+.42*(grit.r-.5));
      albedo*=1.-mix(.034,.493*joint+.16*bevel+.074*weather,detail)-.172*pits;
      slope*=.86;roughness-=.097;
   }else{
      if(style==2.)albedo*=vec3(1.082,1.1,1.142);
      if(style==4.)albedo*=vec3(1.213,1.173,1.105);
      if(style==7.){
         albedo*=vec3(1.113,1.124,1.138)*(1.-.436*zone);
         // Barnacled aggregate, hairline joints and discoloured binder.
         albedo*=1.-.13*weather*detail+.174*(lot.b-.5)*detail+.146*(shade.a-.5);
#ifdef USQ_TERRACE
         // Reset and darkened batches follow complete pavers, including
         // corners on the alternating offset. Slip and wear cross joints.
         if(q.y>64.&&areaPx<.11){
            vec2 centre=id*vec2(.1016,.17597636)-.6383;
            vec4 batch=cpCell(floor(centre*vec2(.664,.715)+.17));
            float renewal=smoothstep(.648,.823,.48*batch.w+.28*lot.b+.24*batch.y);
            float crush=smoothstep(.463,.846,.31*shade.z+.359*distress.b+.331*chips.a);
            vec2 wearUV=(q-vec2(-40.,68.)+.163*(distress.xz-.5)+.06*(chips.yz-.5))/vec2(80.,48.);
            vec2 marks=texture2D(msTerrace,wearUV).rg*detail;
            float dirt=marks.r*(.796+.412*crush);
            float polish=marks.g*(.923+.134*distress.a)*(1.-.59*renewal);
            float dust=smoothstep(.566,.812,.584*cloud.y+.284*shade.b+.132*distress.a);
            float resetLot=renewal*detail;
            albedo*=mix(vec3(1.),vec3(.694,.773,.866),resetLot);
            albedo*=mix(vec3(1.),vec3(.643,.588,.512),dirt);
            albedo*=1.-.152*dust*detail-.124*polish+.111*detail*(distress.w-.5);
            albedo*=1.-.317*weather*dirt-.209*loss*detail*weather;
            roughness=clamp(roughness-.192*polish+.077*resetLot+.04*dirt,.481,.973);
            slope+=detail*(lot.zw-.5)*(.061+.101*resetLot)-slope*.23*polish;
            // Pale abraded spots, crumbled binder and heel traces.
            if(areaPx<.018){
               vec2 p=q*2.497;
               vec4 s=cpCell(floor(p)-vec2(15.,11.));
               vec2 delta=(fract(p)-.5-.731*(s.xy-.5))*.399;
               float scar=length(delta*vec2(.917,1.264))+.016*(chips.w-.5)+.011*(grit.z-.5);
               float tar=cpLine(scar,.009+.018*s.a,areaPx)*smoothstep(.781,.94,s.b);
               albedo*=1.+tar*(s.g>.74?.614:-.74)*resolved*(.39+.61*max(dirt,polish));
            }
         }
#endif
         albedo*=1.+resolved*(.284*shell+.412*(chips.y-.5));
      }
      if(borderWalk)albedo*=vec3(1.065,1.111,1.14);
   }
   if(rolled||flag)albedo*=1.-.074*weather*detail;
   // Radial cut stones bedded around the pool and fountain. A broad
   // edge course gives way to staggered narrower radial courses. Integer
   // divisions keep the fan closed across the arctangent discontinuity.
   bool pool=q.y< -166.;
   vec2 v=pool?q-vec2(50.55,-221.55):q-vec2(58.6,-115.8);
   float radius=length(v),baseR=pool?7.04:5.09;
   float reach=radius-baseR;
   bool seward=style==1.&&distance(q,vec2(33.,-80.))<3.94;
   if(seward){v=q-vec2(33.,-80.);radius=length(v);baseR=3.2;reach=radius-baseR;}
   if(style==8.){
      v=q-vec2(-182.82,.42);radius=length(v);baseR=5.12;reach=radius-baseR;
   }
   if(style==7.){
      v=q-vec2(-.3,64.6);radius=length(v);baseR=5.76;reach=radius-baseR;
   }
   float width=style==7.?.316:style==8.?1.594:seward?.47:pool?3.71:2.446;
   float blockMask=0.;
   if((style==1.||style==7.||style==8.)&&reach<width+max(.04,px)&&radius>.1){
      float r=reach;
      vec2 axis;vec2 joints;vec4 block;
      if(style==1.&&pool&&r>=.316){
         // The reflecting pool has a circular coping but straight
         // staggered courses, cut to the raised edge course.
         vec2 slab=vec2(1.097,.505);
         vec2 side=v/slab+.27;
         side.x+=mod(floor(side.y),2.)*.5;
         block=cpCell(floor(side)+130.);
         vec2 d=(fract(side)-.5)*slab;
         joints=.5*slab-abs(d);
         axis=joints.x<joints.y?vec2(sign(d.x),0.):vec2(0.,sign(d.y));
      }else{
         vec2 along=v/radius,across=vec2(-along.y,along.x);
         float cut=seward?.47:.316;
         float ring=r<cut?0.:1.+floor((r-cut)/.426);
         float start=ring==0.?0.:cut+(ring-1.)*.426;
         float thickness=ring==0.?cut:min(.426,max(.132,width-start));
         float span=ring==0.?1.148:.82;
         float count=floor(6.2831853*(baseR+start+.5*thickness)/span+.5);
         float theta=(atan(v.y,v.x)/6.2831853+.5)*count+mod(ring,2.)*.5;
         block=cpCell(vec2(mod(floor(theta),count),ring+71.));
         vec2 d=vec2(r-start-.5*thickness,(fract(theta)-.5)*span);
         joints=.5*vec2(thickness,span)-abs(d);
         axis=joints.x<joints.y?along*sign(d.x):across*sign(d.y);
      }
      float split=max(0.,min(joints.x,joints.y)-.53*crumb);
      if(style==1.&&pool&&r>=.316&&r-.316<split){
         split=r-.316;
         axis=-v/radius;
      }
      float texel=msPixel(axis,dx,dy);
      float grout=cpLine(split,.0039,texel);
      float nose=cpLine(split,.012,texel);
      float runoff=(1.-smoothstep(.015,.54,r+.108*(distress.x-.5)));
      vec3 granite=mix(vec3(.695,.692,.68),vec3(.971,.882,.804),block.x);
      granite*=mix(rock,vec3(rock.g),.545)*(.89+.172*block.b+.09*(shade.a-.5));
      granite*=1.+resolved*(.925*shell-.821*pit+.56*(grit.x-.5));
      granite*=1.-.541*grout-.113*nose-.185*lichen;
      granite*=style==1.&&!seward?1.-.292*runoff-(pool?0.:.079*step(r,.316))-.111*step(width-.16,r):
                                 1.-.355*runoff-.079*step(r,.316)-.138*step(width-.16,r);
      if(style==1.&&!seward){
         // Broken gray granite, mica flecks and a restrained ochre cast.
         // At the southern fountain, runoff fans from the eight plinths.
         float flake=smoothstep(.58,.779,.41*chips.z+.35*grit.g+.24*distress.x);
         float mark=smoothstep(.63,.871,.61*chips.w+.39*grit.y);
         float deposit=.142*(shade.a-.5)+.189*(distress.y-.5)+.084*(chips.w-.5);
         float damp=r+deposit;
         if(!pool){
            float xy=2.*v.x*v.y/(radius*radius);
            float urn=1.-smoothstep(.157,.486,abs(1.-2.*xy*xy));
            damp-=.237*urn;
         }
         float reachWet=pool?.263:.381;
         float wet=1.-smoothstep(.015,reachWet,damp);
         float waterLine=1.-smoothstep(.01,.058,abs(damp-reachWet*.816));
         float drops=mark*(1.-smoothstep(.22,.76,r+deposit));
         granite*=mix(vec3(.871,.914,.976),vec3(.836,.866,.934),block.r);
         granite*=1.+.134*(block.b-.5)+.228*resolved*(flake-.91*mark);
         granite*=mix(vec3(1.),vec3(.671,.699,.741),wet);
         granite*=1.+.152*waterLine*distress.a-.17*drops;
         runoff=max(.49*runoff,wet+.25*drops);
      }
      blockMask=1.-smoothstep(width-areaPx,width+areaPx,r);
      albedo=mix(albedo,granite,blockMask);
      albedo*=1.-.533*cpLine(width-r,.007,areaPx);
      roughness=mix(roughness,.672-.153*runoff+.112*block.w,blockMask);
      slope=mix(slope,.21*(grit.zy-.5)+.53*stoneN+axis*.328*(nose-.712*grout),blockMask);
   }

   // Buff granite coping and darker soldier setts around the bends.
   // The metric curb field is shared with city drainage and ramps.
   float border=(1.-smoothstep(.17,.263,areaPx))*(1.-blockMask);
   if(margin<1.137&&border>0.){
      // The circular cutout at Strawberry Fields is part of the walk.
      // It carries a slate rim instead of a curb. Keep asphalt here and
      // let all three path edges retain the standard granite treatment.
      if(style==5.){
         vec2 imagine=q-vec2(-927.42080,-6227.50547);
         float court2=dot(imagine,imagine);
         border*=smoothstep(6.95,9.41,court2);
         if(court2<357.){
            // Fine, warm grit collects behind the bench legs and in
            // the small gap around the Imagine slate. Fade inside the
            // existing 1.137 m park edge band, even at oblique angles.
            float here=(1.-smoothstep(103.,357.,court2))*(1.-smoothstep(.48,1.134,margin));
            float dust=smoothstep(.32,.793,.44*cloud.z+.373*shade.x+.187*distress.x);
            float grain=smoothstep(.617,.849,.567*chips.r+.297*grit.b+.136*distress.g);
            float close=1.-smoothstep(2.96,3.49,court2+.029*(chips.x-.5));
            vec3 wear=albedo*vec3(1.193,1.046,.913)*(1.+.278*(dust-.49)-.28*close);
            wear+=vec3(.136,.099,.051)*grain*detail;
            albedo=mix(albedo,wear,here);
            roughness+=here*(.039-.08*close);
         }
      }
      vec2 tangent=vec2(-N.y,N.x);
      float coord=abs(tangent.x)>abs(tangent.y)?q.x:q.y;
      float facing=max(abs(tangent.x),abs(tangent.y));
      float depth=.166;
      bool granite=margin<depth;
      float len=granite?1.217:.211;
      float width=granite?depth:.133;
      float v=granite?margin:margin-depth;
      float row=floor(v/width);
      float at=coord/len+.5*row;
      vec4 block=cpCell(vec2(floor(at),row+19.));
      vec2 d=vec2((fract(at)-.5)*len/facing,mod(v,width)-width*.5);
      vec2 gap=.5*vec2(len/facing,width)-abs(d);
      vec2 axis=gap.x<gap.y?tangent*sign(d.x):-N*sign(d.y);
      float texel=msPixel(axis,dx,dy);
      float split=max(0.,min(gap.x,gap.y)-.65*crumb);
      float joint=cpLine(split,granite?.0047:.0061,texel);
      float bevel=cpLine(split,.013,texel);
      vec3 stone=vec3(.713,.729,.762)*mix(vec3(rock.g),rock,.346);
      stone*=granite?.92+.186*block.w:.519+.401*block.z;
      stone*=1.-.548*joint-.141*bevel-.226*lichen;
      stone*=1.+resolved*(.82*shell-.714*pit+.48*(grit.g-.5));
      float top=borderWalk?.698:rolled?.432:stoneBlue?.166:style==7.?.21:.299;
      if(borderWalk&&row>=1.)stone*=1.11+.09*block.b;
      float edging=1.-smoothstep(top-areaPx,top+areaPx,margin);
      albedo=mix(albedo,stone,edging*border);
      slope=mix(slope,axis*.358*(bevel-.75*joint)+.22*(grit.xy-.5)+.52*stoneN,edging*border);
      roughness=mix(roughness,.746+.073*block.y,edging*border);
      float dirt=(1.-smoothstep(.243,1.021,margin+.171*(distress.g-.5)))*border;
      albedo*=1.-dirt*(.071+.396*age)-.311*cpLine(margin-top,.012,px)*border;
      albedo*=mix(vec3(1.),vec3(1.051,1.018,.862),dirt*lichen);
      if(style==1.){
         float tucked=1.-smoothstep(.024,.153,margin+.032*(chips.y-.5));
         float moss=smoothstep(.451,.762,age+.117*(distress.x-.5));
         albedo*=1.-.471*tucked*border;
         albedo*=mix(vec3(1.),vec3(.696,.784,.536),moss*dirt);
         roughness-=.124*moss*dirt;
      }
   }
   // Small dark gum and chalky chips lodge along the more heavily
   // trodden paths, with only sparse patches on protected stone.
   if(areaPx<.018){
      vec2 cell=q*2.14;
      vec4 spot=cpCell(floor(cell)+vec2(17.,241.));
      vec2 dev=(fract(cell)-.5-.79*(spot.xy-.5))*.4673;
      float stain=length(dev*vec2(.914,1.167))+.0068*(grit.g-.5)-.0048*(chips.z-.5);
      float faded=1.-smoothstep(.004,.018,areaPx);
      float gum=cpLine(stain,.006+.01*spot.b,areaPx)*step(.932,spot.a);
      float chip=cpLine(stain,.004+.006*spot.b,areaPx)*step(spot.a,.071);
      albedo*=1.+faded*(.457*chip-.693*gum);
      roughness-=.145*gum*faded;
   }
   albedo=max(albedo,vec3(.009));
 }
 `
 // UVs from MadisonSquare.ring stay in local metres when batched.
 // The small apron batches share the same scanned aggregate and noise
 // textures as the public paths. Only the loose screenings need a
 // different finish, with larger fresh chips over worn paths.
 const gritShader=`
 void msGravel(vec2 q,out vec3 color,out float roughness,out vec2 slope){
   vec2 dx=dFdx(q),dy=dFdy(q);
   float px=.51*max(length(dx),length(dy));
   float resolved=1.-smoothstep(.002,.012,px);
   vec4 cloud=cpRandom(q*.266),dust=cpRandom(q*2.574),stone=cpRandom(q*34.);
   vec4 grit=cpRandom(q*142.);
   float scan=texture2D(cpAsphalt,q*.482).g;
   vec2 fineN=texture2D(cpAsphaltN,q*.482).rg-.5;
   float old=smoothstep(.25,.811,.58*cloud.x+.21*dust.x+.21*stone.w);
   float rub=smoothstep(.389,.78,.53*cloud.y+.37*dust.z+.1*stone.w);
   vec3 warm=mix(vec3(.387,.299,.198),vec3(.473,.409,.342),old);
   color=warm*(.704+scan*.671+.18*cloud.z+.23*(stone.x-.5)+.081*dust.a);
   color*=1.-.239*rub+.099*(dust.x-.5)+.297*(grit.z-.5);
   slope=.833*fineN+.224*(grit.xy-.5)+.061*(stone.zw-.5);
   roughness=.91-.135*rub;
   if(resolved>0.){
      // Scatter a few chips among the finer screenings. Distort the
      // local coordinates so loose stones never form regular rows.
      vec2 pt=mat2(.673,-.74,.74,.673)*q*45.+stone.xz*.743+dust.rb*1.191;
      vec4 seed=cpCell(floor(pt));
      vec2 at=fract(pt)-.5-.479*(seed.zy-.5);
      at.x+=at.y*(seed.a-.52);
      float r=length(at*vec2(.895,1.23))+.139*(grit.x-.5);
      float radius=.057+.191*seed.g;
      float aa=.008+px*45.;
      float activeChip=resolved*smoothstep(.292,.567,seed.a);
      float chip=activeChip*(1.-smoothstep(radius-aa,radius+aa,r));
      float pocket=activeChip*(1.-smoothstep(radius-aa,radius+.107+aa,r));
      color*=1.-.393*(pocket-chip);
      color=mix(color,color*(.264+1.274*seed.x),chip);
      slope+=at*.877*chip;
      float fragment=smoothstep(.596,.79,.593*grit.g+.407*stone.z);
      color*=1.+resolved*(fragment*.422-.671*smoothstep(.654,.859,.733*grit.w+.267*dust.g));
   }
 }
 `
 // Flatiron's temporary plaza surfacing. Local metre-space UVs give
 // the two tapered aprons their own resurfacing cuts. The utility plates
 // and wear are part of the receiving surface, with no floating decals.
 const flatironApron=`
   uniform sampler2D cpFoundry;
   void msAggregate(vec2 q,out vec3 base,out float rough,out vec2 slope){
     vec2 dx=dFdx(q),dy=dFdy(q);
     float px=max(.00055,.59*max(length(dx),length(dy)));
     float area=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.235*px,px);
     vec4 cloud=cpRandom(q*.292+9.17);
     vec4 cut=cpRandom(q*1.57+.18*cloud.xz);
     vec4 crumb=cpRandom(q*13.35+.66*cut.xy);
     vec4 grain=cpRandom(q*58.27+.147*cut.yz);
     vec4 grit=cpRandom(q*184.);
     float chip=1.-smoothstep(.003,.026,area);
     float spot=1.-smoothstep(.013,.127,area);
     float north=step(q.y,-45.);
     vec2 strip=q;
     strip.x-=mix(.383,.013,north)*(q.y+57.);
     vec2 slab=strip/vec2(3.96,5.873)+.173;
     vec4 pour=cpCell(floor(slab));
     vec2 fence=(.5-abs(fract(slab)-.5))*vec2(3.96,5.873);
     float joint=min(fence.x,fence.y)+.033*(crumb.w-.5)+.02*(grain.x-.5);
     float fill=cpLine(joint,.0093,px);
     float loose=cpLine(joint-.006,.026,px);
     vec2 border=abs(q-vec2(-13.667,-79.837))-vec2(1.913,16.519);
     float edge=max(border.x,border.y);
     float shade=(1.-smoothstep(.021,.228,edge+.094*(crumb.z-.5)))*north;
     vec2 slabUV=mat2(.44,.082,-.082,.44)*q;
     float pebbles=texture2D(cpAsphalt,slabUV).g;
     float rock=texture2D(cpSlab,q*.232+cloud.xz*.017).g;
     vec2 groove=texture2D(cpAsphaltN,slabUV).xy-.5;
     float worn=smoothstep(.287,.821,.48*cloud.x+.31*cut.z+.16*crumb.g+.05*grain.w);
     float activeStrip=north*(1.-smoothstep(.192,2.931,abs(q.x+9.324)+.47*(cut.y-.5)));
     vec3 bright=mix(vec3(.319,.276,.227),vec3(.412,.369,.297),pour.w);
     vec3 cool=vec3(.18,.165,.151);
     float wash=clamp(worn*.408+.092*activeStrip+.147*(rock-.32),.023,.79);
     base=mix(bright,cool,wash);
     float roughCut=1.-smoothstep(.352,.576,.517*cut.r+.283*grain.y+.2*cloud.w);
     float stains=smoothstep(.618,.823,.377*cloud.z+.37*cut.y+.253*crumb.r);
     float chips=smoothstep(.666,.789,.51*grain.x+.28*crumb.y+.21*grit.a);
     float dark=smoothstep(.627,.899,.43*grit.b+.39*grain.g+.18*crumb.x);
     base*=.761+.37*pebbles+.331*rock+.079*pour.x+.13*(cloud.b-.5);
     base*=1.-.215*stains-.079*roughCut-.359*shade;
     base*=1.-.563*fill-.167*loose+spot*(.302*(crumb.r-.5)+.341*(grain.b-.5));
     base*=1.+chip*(.572*(grit.w-.5)+.297*chips-.636*dark);
     slope=.743*groove+.166*spot*(grain.rb-.5)+.136*chip*(grit.yx-.5);
     slope+=.12*loose*(step(fence.xy,fence.yx)*(step(vec2(.5),fract(slab))*2.-1.));
     rough=.911-.085*activeStrip-.137*stains+.044*loose;
     // Full-size locations from the seating and planter plan. Local
     // grit settles in the drag marks. Watering leaves a chalky edge.
     vec2 wear=texture2D(msTerrace,(q+vec2(21.,119.)+.093*(crumb.xw-.5))/vec2(44.,128.)).rg;
     float drag=wear.r*(.47+.53*grain.w);
     float tide=wear.g*(.58+.42*cut.r);
     float scale=4.*tide*(1.-tide);
     base*=1.-.43*drag-.53*tide;
     base+=vec3(.059,.053,.044)*scale*smoothstep(.21,.77,crumb.z);
     rough-=.186*drag+.156*tide;
     if(spot>.008){
       // Flattened gum, pale chips and scuffs. Vary the spacing and
       // soften the edges at distance so a moving bike stays stable.
       vec2 cell=mat2(1.776,.213,-.243,1.82)*q;
       vec4 fleck=cpCell(floor(cell));
       vec2 dq=(fract(cell)-.5-.721*(fleck.rg-.5))*.559;
       dq.x+=dq.y*(fleck.w-.5);
       float radius=.009+.023*fleck.g;
       float r=length(dq*vec2(.868,1.174))+.014*(grit.w-.5);
       float chipFill=cpLine(r,radius,area)*smoothstep(.676,.891,fleck.b);
       base*=1.+spot*chipFill*(fleck.a<.21?.432:-.666);
     }
     if(north>.5){
       vec2 a=q-vec2(-9.39,-88.725),b=q-vec2(-3.37,-74.539),c=q-vec2(-13.13,-113.47);
       vec2 u=dot(a,a)<dot(b,b)?a:b;
       u=dot(c,c)<dot(u,u)?c:u;
       bool large=all(equal(u,b));
       float radius=large?.387:.331;
       float r=length(u)-radius;
       if(r<.416){
          float seam=r+.033*(crumb.w-.5)+.043*(cut.g-.5);
          float tar=cpLine(seam-.023,.044,px);
          float repairCut=1.-smoothstep(.071,.262,seam);
          base*=1.-(.531*repairCut+.311*tar)*spot;
          rough-=.137*tar*spot;
          vec2 norm=u/radius;
          vec2 delta=mat2(.947,.321,-.321,.947)*norm;
          vec2 uv=vec2(large?.75:.25,.75)+vec2(.231,-.231)*clamp(delta,-1.037,1.037);
          float tread=textureGrad(cpFoundry,uv,dx*.231/radius,dy*.231/radius).r;
          float mask=cpLine(length(u),radius,px)*(1.-smoothstep(.079,.181,px));
          float slot=cpLine(r+.022,.0077,px),toe=cpLine(r+.011,.008,px);
          vec3 oxide=mix(vec3(.122,.142,.156),vec3(.19,.108,.068),smoothstep(.196,.78,crumb.r));
          vec3 cover=oxide*(.119+tread*tread*(1.34+.393*grain.a));
          cover=cover*(1.-.862*slot)+vec3(.215,.193,.176)*toe;
          base=mix(base,cover,mask);
          rough=mix(rough,.787-.427*tread-.124*toe,mask);
          slope=mix(slope,(.18*toe-.181*slot)*norm+.147*(grain.xy-.5),mask);
       }
     }
   }
 `
 const head=`
   varying vec2 mLocal;
   uniform sampler2D cpNoise,cpSlab,cpAsphalt,cpAsphaltN;
   vec4 cpRandom(vec2 p){return texture2D(cpNoise,p/256.);}
   vec4 cpCell(vec2 id){return texture2D(cpNoise,(id+.5)/256.,-16.);}
   float cpLine(float dist,float w,float aa){
     return (1.-smoothstep(max(0.,w-aa),w+aa,abs(dist)))*min(1.,w/aa);
   }
 `
 // Carry the coping around the entry crescents but never across
 // the clear openings at either end. This is only compiled for the
 // gate mesh. The terrain shader uses its existing survey texture.
 function ends(path,skip){
   const v=(a,b)=>'vec2('+a.toFixed(4)+','+b.toFixed(4)+')'
   let s=''
   for(let i=0;i<path.length-1;i++){
     if(i===skip)continue
     const [x,z]=path[i],[a,b]=path[i+1],u=a-x,w=b-z,l=u*u+w*w
     s+='d=q-'+v(x,z)+';d-='+v(u,w)+'*clamp(dot(d,'+v(u/l,w/l)+'),0.,1.);b=min(b,dot(d,d));\n'
   }
   return s
 }
 const gates=`
   float msMargin(vec2 q){
      if(q.y < -79. || q.x>41. || distance(q,vec2(33.,-80.))<3.69)return 3.;
      float b=9.;
      vec2 d;
      if(q.x<30.){${ends(west,9)}}
      else{${ends(south,5)}}
      return sqrt(b);
   }
 `
 // A compact distance atlas for an authored park in local metres. Rasterise
 // only the metre and a half beside each perimeter. This keeps the shader
 // cost independent of ring count and matches the beds at every mesh LOD.
 function borders(T,rings){
   let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
   for(const p of rings)for(const [x,z] of p){
     x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)
   }
   x0-=2;z0-=2
   const res=6,w=Math.ceil((x1+2-x0)*res),h=Math.ceil((z1+2-z0)*res),r=res*1.5
   const data=new Uint8Array(w*h).fill(255)
   for(const path of rings)for(let j=0;j<path.length;j++){
      const [a,b]=path[j],[c,d]=path[(j+1)%path.length]
      const dx=(c-a)*res,dy=(d-b)*res,l=1/Math.max(.000001,dx*dx+dy*dy)
      const x=(a-x0)*res-.5,y=(b-z0)*res-.5
      const last=Math.ceil(Math.max(x,x+dx)+r),row=Math.ceil(Math.max(y,y+dy)+r)
      for(let v=Math.floor(Math.min(y,y+dy)-r);v<=row;v++){
         const q=v-y
         for(let u=Math.floor(Math.min(x,x+dx)-r);u<=last;u++){
            const p=u-x,t=Math.max(0,Math.min(1,(p*dx+q*dy)*l))
            const e=p-t*dx,f=q-t*dy,i=v*w+u
            data[i]=Math.min(data[i],Math.sqrt(e*e+f*f)*(255/r)+.5)
         }
      }
   }
   const tex=new T.DataTexture(data,w,h,T.RedFormat,T.UnsignedByteType)
   tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
   tex.name='Park · walking edge distances'
   return {tex,bounds:new T.Vector4(x0,z0,res/w,res/h)}
 }
 // R follows chair scrapes and the lip of the apron. G locates exposed
 // soil around roots. Project the live furniture in its local metre frame.
 function terrace(T,plaza=false,union=false){
   // All three sites use eight samples per metre and two channels
   // in a single lookup without a second decal layer.
   const w=union?640:plaza?352:416,h=union?384:plaza?1024:312,bytes=new Uint8Array(2*w*h)
   const U=union?-40:plaza?-21:36,V=union?68:plaza?-119:-112
   function plate(name){
      const tex=new T.DataTexture(bytes,w,h,T.RGFormat)
      tex.magFilter=tex.minFilter=T.LinearFilter
      tex.needsUpdate=true;tex.name=name
      return tex
   }
   function spot(x,z,angle,rx,rz,amount,channel=0){
     const u=Math.cos(angle),v=Math.sin(angle),r=Math.max(rx,rz)
     const a=Math.max(0,Math.floor((x-U-r)*8)),b=Math.min(w-1,Math.floor((x-U+r)*8))
     const c=Math.max(0,Math.floor((z-V-r)*8)),d=Math.min(h-1,Math.floor((z-V+r)*8))
     for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
       const X=U+(i+.5)/8-x,Z=V+(j+.5)/8-z
       const s=(X*u-Z*v)/rx,t=(X*v+Z*u)/rz
       const q=1-s*s-t*t
       if(q<=0)continue
       const idx=2*(i+w*j)+channel
       bytes[idx]=Math.min(255,bytes[idx]+Math.round(q*q*amount))
     }
   }
   // The plaza has a darker second course in the travel lanes. Stamp the
   // under-table and door marks once in the same frame as the fixtures.
   // R is dirt around fixed objects, G is burnished shoe traffic.
   if(union){
      const site=window.Landmarks?.union||{}
      function at(x,z,a){
         const c=Math.cos(a),s=Math.sin(a)
         return(u,v,w,h,t,ch=0)=>spot(x+c*u+s*v,z-s*u+c*v,a,w,h,t,ch)
      }
      for(const [x,z,a] of site.artists||[]){
         const mark=at(x,z,a)
         mark(0,-.596,2.07,1.844,112)
         mark(0,-1.164,1.619,.224,165)
         mark(0,.359,1.746,.596,84)
         mark(0,1.547,2.428,1.448,114,1)
         for(const sign of [-1,1])mark(.968*sign,.014,.31,.847,172)
      }
      for(const [x,z,a] of site.chessTables||[]){
         const mark=at(x,z,a)
         mark(0,0,2.443,1.261,95)
         mark(0,0,.731,.663,64)
         for(const sign of [-1,1]){
            mark(.946*sign,0,.64,.748,86)
            mark(.56*sign,0,.46,.55,146,1)
            for(const side of [-1,1])mark(1.026*sign,.199*side,.582,.121,163)
         }
      }
      const mark=at(-21.5,86.5,-.732)
      mark(0,-2.42,4.166,.622,174)
      mark(0,2.713,3.997,1.043,144)
      for(const sign of [-1,1]){
         mark(sign*2.82,0,.932,3.941,129)
         for(const side of [-1,1])mark(sign*2.883,2.221*side,.658,.666,198)
         mark(sign*1.427,4.061,1.468,4.324,167,1)
         mark(sign*4.71,.391,2.526,7.876,123,1)
      }
      // Keep the approaches free of any extra geometry. These are
      // broad tracks into the side doors and across to 14th Street.
      spot(-28.179,85.979,-.834,13.731,2.67,94,1)
      spot(-15.68,96.978,-.818,15.28,2.877,147,1)
      spot(-5.29,104.42,-.412,3.051,13.251,103,1)
      spot(1.11,89.537,.005,4.113,20.723,116,1)
      spot(10.84,96.67,-.872,3.591,16.923,101,1)
      spot(25.41,82.71,.685,13.49,3.061,111,1)
      return plate('Union Square · southern court')
   }
   const cafe=window.MadisonCafe||{}
   const tables=plaza?[...(cafe.tables||[]),...(cafe.southTables||[])]:cafe.tables||[]
   for(const {x,z,y,a,pair} of tables){
     if(plaza?Math.abs(y-.032)<.001:Math.abs(y-.032)>.001)continue
     spot(x,z,a,.93,1.59,71)
     spot(x,z,a,.51,.56,39)
     const u=Math.cos(a),v=Math.sin(a)
     for(const [dx,dz,r] of pair||[]){
       const X=x+u*dx+v*dz,Z=z-v*dx+u*dz
       const U=Math.cos(a+r),V=Math.sin(a+r)
       spot(X,Z,a+r,.54,.68,67)
       // Two short scrape trails where a chair was drawn back.
       for(let sign of [-1,1]){
         const ox=sign*.187,oz=-.15
         spot(X+ox*U+oz*V,Z-ox*V+oz*U,a+r,.116,.426,127)
       }
     }
   }
   // Water stains extend beyond the planter feet.
   if(plaza)for(const [x,z] of [...(cafe.northEdge||[]),...(cafe.containers||[])]){
     spot(x,z,-.13,1.248,1.212,114,1)
     spot(x,z,.63,.836,.751,223,1)
   }
   // Five surveyed trunk centres inside the café terrace.
   else for(const [x,z,d] of [[65.615,-98.772,.635],[59.72,-91.537,.279],
      [66.923,-96.295,.203],[80.285,-82.831,.813],[60.392,-87.086,.279]]){
     spot(x,z,.17,1.25+d,1.38+d,95,1)
     spot(x,z,-.56,.57+d,.49+d,238,1)
   }
   const outlines=plaza?[cafe.southSkin||[],cafe.northSkin||[]]:[window.Landmarks?.madisonSquare?.park?.apron||[]]
   for(const outline of outlines)for(let i=0;i<outline.length;i++){
     const [x,z]=outline[i],[X,Z]=outline[(i+1)%outline.length]
     const n=Math.ceil(Math.hypot(X-x,Z-z)*6)
     for(let j=0;j<n;j++)spot(x+(X-x)*j/n,z+(Z-z)*j/n,0,.236,.236,73)
   }
   return plate(plaza?'Flatiron · plaza wear':'MSP · terrace wear')
 }
 function make(T,uniforms,mode,border,k){
    const m=new T.MeshStandardMaterial({roughness:.85})
    const screenings=mode===0||mode===9,bryant=mode===8||mode===9
    m.name=['MSP · granite screenings','MSP · Seward gate pavers'][mode]||
      (mode===7?'Union · square and park':mode===8?'Bryant · court':mode===10?'Park · turf':mode===11?'Park · dressed granite':'Bryant · gravel')
    m.customProgramCacheKey=()=>'Park-masonry-6-'+mode+(border?'b':'')
    if(mode!==11)m.userData.noShadow=true
    if(mode===12)m.name='Flatiron • public plaza aggregate'
    const foot=mode===0||mode===12||mode===7?terrace(T,mode===12,mode===7):null
    if(foot)m.addEventListener('dispose',()=>foot.dispose())
    m.onBeforeCompile=s=>{
       for(const key of ['cpNoise','cpSlab','cpAsphalt','cpAsphaltN'])s.uniforms[key]=uniforms[key]
       if(border){
         s.uniforms.msBounds={value:border.bounds}
         s.uniforms.msEdges={value:border.tex}
       }
       if(foot)s.uniforms.msTerrace={value:foot}
       if(mode===12)s.uniforms.cpFoundry=uniforms.cpFoundry
       if(mode===10)for(const key of ['cpGrass','cpGrassN'])s.uniforms[key]=uniforms[key]
       const at=bryant?
          'mat2(.99803206,.06270541,-.06270541,.99803206)*((modelMatrix*vec4(position,1.)).xz+vec2(466.092435,3729.150222))':
          mode===7?'uv*vec2(7.3,-7.3)':mode===10?'uv*vec2(10.1,-10.1)':'uv'
       s.vertexShader='varying vec2 mLocal;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n mLocal='+at+';')
       const margin=border?'1.5*texture2D(msEdges,(mLocal-msBounds.xy)*msBounds.zw).r':mode===1?'msMargin(mLocal)':'3.'
       const call=mode===12?'msAggregate(mLocal,colorMS,rMS,nMS);':mode===10?`
         vec4 wear=cpRandom(mLocal*.65),large=cpRandom(mLocal*.099),grain=cpRandom(mLocal*36.);
         vec2 q=mLocal*.396;
         vec3 lawn=texture2D(cpGrass,q).rgb;
         vec3 thatch=texture2D(cpGrass,mLocal.yx*.313+5.).rgb;
         vec3 hue=mix(vec3(.481,1.203,.838),vec3(.92,1.153,.817),smoothstep(.32,.79,large.b));
         colorMS=mix(lawn,thatch,.12+.42*wear.a)*hue*(.777+.24*large.a+.164*wear.y+.12*grain.r);
         float pocket=1.-smoothstep(.46,.704,large.r*.36+wear.g*.51+grain.b*.13);
         float mulch=1.-smoothstep(.19,.71,${margin}+.32*(wear.r-.5));
         mulch=max(mulch,1.-smoothstep(5.61,5.77,distance(mLocal,vec2(-.3,64.6))));
         vec3 soil=vec3(.137,.092,.055)*(.761+.516*grain.g)*(.42+.46*wear.a+.56*pocket);
         colorMS=mix(colorMS,soil,mulch);
         nMS=(texture2D(cpGrassN,q).rg-.5)*1.18+.247*(grain.xz-.5);
         rMS=.927;
       `:mode===11?`
         vec2 stone=mLocal*vec2(1.276,1.);
         vec4 grit=cpRandom(stone*173.),marks=cpRandom(stone*6.17),chunk=cpCell(vec2(floor(mLocal.x),31.));
         vec3 face=texture2D(cpSlab,stone*.748).rgb;
         float edge=min(fract(mLocal.x),1.-fract(mLocal.x))*1.276;
         float joint=cpLine(edge,.005,max(.0003,.59*fwidth(stone.x)));
         float bleach=.823+.162*chunk.r+.155*marks.z;
         float crust=1.-smoothstep(.018,.212,mLocal.y+.062*(marks.g-.5));
         float detail=1.-smoothstep(.004,.02,fwidth(mLocal.x)+fwidth(mLocal.y));
         colorMS=mix(face,vec3(face.g),.485)*vec3(.838,.838,.819)*bleach;
         colorMS*=1.-.66*joint-.33*crust+.85*detail*(grit.r-.5);
         nMS=(texture2D(cpAsphaltN,stone*.558).rg-.5)*.364+.083*(grit.xz-.5);
         rMS=.712+.158*joint+.061*marks.x;
       `:screenings?'msGravel(mLocal,colorMS,rMS,nMS);'+(bryant?`
         // Pale compressed walks, cooler mineral aggregate near the
         // tree rows and the two games clearings on either side.
         float s=abs(mLocal.y);
         float usePath=1.-smoothstep(.61,2.429,min(abs(s-36.92),abs(s-49.67)));
         float fill=mix(.856,1.08,usePath);
         colorMS*=vec3(.904,.963,1.032)*fill;
         nMS*=1.09;
       `:`
         // Crushed buff stone, compressed and cooler along the queue.
         // The zinc counter's front edge is at +5.026 in its own frame.
         vec2 q=mLocal;
         vec2 dx=dFdx(q),dy=dFdy(q);
         float area=max(.00046,.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)));
         float visible=1.-smoothstep(.031,.167,area);
         vec4 cloud=cpRandom(q*.429+7.8),rake=cpRandom(q*4.77+13.);
         vec4 crumb=texture2D(cpNoise,(q*17.46+.297*rake.xw)/256.,-.31);
         vec4 grain=texture2D(cpNoise,(q*72.13+.362*crumb.yx)/256.,-.38);
         vec2 uv=(q-vec2(36.,-112.)+.151*(rake.xz-.5)+.094*(crumb.xy-.5))/vec2(52.,39.);
         vec2 traffic=texture2D(msTerrace,uv).rg*visible;
         vec2 counter=mat2(.71648,-.69761,.69761,.71648)*(q-vec2(78.04,-100.84));
         float side=abs(counter.x)-4.986;
         float reach=counter.y-5.026;
         float queue=1.-smoothstep(1.09,4.51,max(side,reach)+.395*(cloud.x-.5)+.26*(rake.g-.5));
         float skirting=1.-smoothstep(.003,.188,max(side,reach)+.044*(crumb.g-.5));
         float rim=distance(q,vec2(58.6,-115.8))-7.536;
         float apron=1.-smoothstep(.025,.334,rim+.072*(crumb.y-.5));
         float dense=smoothstep(.412,.817,.411*cloud.z+.331*rake.g+.258*crumb.r);
         float press=traffic.r*(.671+.576*dense);
         float dirt=smoothstep(.051,.934,traffic.g+.193*(rake.x-.5)+.111*(crumb.a-.5));
         vec3 packedStone=mix(vec3(.934,.817,.698),vec3(.762,.783,.838),queue*.89);
         colorMS*=packedStone*(1.-.42*skirting-.237*apron-.321*press);
         colorMS*=.949+.109*cloud.g-.213*dense+.192*(rake.a-.5);
         vec3 soil=vec3(.131,.079,.043)*(.583+.535*crumb.x+.467*grain.a);
         colorMS=mix(colorMS,soil,dirt*.923);
         // Coarse fragments remain visible beyond the closest grains.
         float fine=1.-smoothstep(.004,.023,area);
         float loose=visible*(1.-.197*fine)*(.763-.351*queue+.187*traffic.x+.241*dirt);
         float chip=smoothstep(.607,.829,crumb.z*.42+grain.x*.58);
         float pit=smoothstep(.594,.837,crumb.x*.53+grain.g*.47);
         float gravel=smoothstep(.55,.791,.294*rake.x+.46*crumb.a+.246*grain.z);
         colorMS*=1.+loose*(.378*(crumb.r-.5)-.28*gravel-.383*pit);
         colorMS+=vec3(.214,.177,.119)*loose*chip;
         nMS+=.203*loose*(crumb.xy-.5)+.33*loose*fine*(grain.yz-.5);
         rMS=clamp(rMS-.131*queue-.079*apron-.063*press+.114*(crumb.z-.5),.549,.984);
       `):`
         vec2 dx=dFdx(mLocal),dy=dFdy(mLocal);
         float px=max(.0005,.52*max(length(dx),length(dy)));
         float areaPx=clamp(.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)),.32*px,px);
         msPark(mLocal,${margin},dx,dy,px,areaPx,colorMS,rMS,nMS,${mode}.);`
       const define=mode===7?'#define USQ_TERRACE\n':''
       s.fragmentShader=head+define+(foot?'uniform sampler2D msTerrace;\n':'')+(border?'uniform vec4 msBounds;uniform sampler2D msEdges;\n':'')+
          (mode===10?'uniform sampler2D cpGrass,cpGrassN;\n':mode===12?flatironApron:mode===11?'':screenings?gritShader:shader+(mode===1?gates:''))+s.fragmentShader
         .replace('#include <map_fragment>',`
           vec3 colorMS;float rMS;vec2 nMS;
           ${call}
           nMS=nMS*mat2(.99803206,.06270541,-.06270541,.99803206);
           diffuseColor.rgb*=colorMS;`)
         .replace('#include <roughnessmap_fragment>','float roughnessFactor=rMS;')
         .replace('#include <normal_fragment_maps>',`
           normal=normalize(normal+mat3(viewMatrix)*vec3(nMS.x,0.,nMS.y));
         `)
       if(mode!==10){
         k.weather?.bind(s,screenings?'gravel':mode===11?'stone':'walk')
         k.night?.ground(s)
       }
    }
    return m
 }
 const madisonRegion={edges:new Float32Array(64),info:new Float32Array([0,1,1,0])}
 function bindGround(k,uniforms){
    const key=k.shared||k,materials=new Map()
    let unionEdges
    function shared(mode,rings){
      const T=k.T||window.THREE
      if(rings&&!unionEdges)unionEdges=borders(T,rings)
      if(!materials.has(mode))materials.set(mode,make(T,uniforms,mode,mode===7||mode===10?unionEdges:null,k))
      return materials.get(mode)
    }
    const m={shader:district+shader,tile:(x,z)=>
      (x===-320||x===-160)&&(z===-2400||z===-2560)?madisonRegion:regions.get(x*32768+z),
      get flags(){return shared(1)},get gravel(){return shared(0)},shared,
      dispose(){
        if(cache.get(key)===m)cache.delete(key)
        unionEdges?.tex.dispose()
        for(const mat of materials.values())mat.dispose()
      }}
    cache.set(key,m)
    return m
 }
 const from=mode=>(k,rings)=>cache.get(k.shared||k)?.shared(mode,rings)
 window.MadisonPaving={entry,walk,gravel,bindGround,union:from(7),court:from(8),bryant:from(9),turf:from(10),coping:from(11),flatiron:from(12)}
})()
