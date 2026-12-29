// Linear lighting comes from THREE.Color. Palette constants are display sRGB.
// Eight red and brown clays, eight pale brick, eight ashlar or terracotta,
// four dark masonry, four painted metallic finishes.
;(()=>{
 // Identifiable skins at the harbor and near the park. The survey
 // envelope and its streamed counterpart read the same record. Keep
 // classification independent of the door / tax-lot use. See harbor.md.
 // Glass types in the survey use palette 28..31. Reserve lower slots
 // *on glazing only* for distinct coatings. No extra attribute or draw.
 const envelopes=window.CityEnvelopes=new Map([
   // BIN, wall schedule and coating. No edits to the measured plates.
   [1000020,[7,0]], // 17 State Street, wraparound mirror
   [1000021,[7,1]], // 24 State, dark anodized grid
   [1000018,[7,2]], // 34 Whitehall, ribbon windows
   [1000029,[7,3]], // 2 Broadway, pale green glazing
   [1000005,[7,4]], // One New York Plaza
   [1001068,[7,5]], // One Liberty Plaza
   [1001027,[7,6]], // 140 Broadway
   [1001021,[7,7]], // 28 Liberty
   [1088795,[7,8]],[1088797,[7,9]], // 4 and 3 World Trade
   [1083346,[7,10]], // 55 Water
   [1082634,[4,9]], // Whitehall Building
   [1000044,[4,18]], // 11 Broadway
   [1083375,[5,20]],[1083377,[5,21]],[1083378,[5,17]], // Gateway
   [1065475,[5,7]],[1080815,[5,9]], // Rector Place
   [1087842,[5,11]],[1087238,[5,5]],[1085789,[5,7]], // West Street
   [1000301,[5,14]],[1000061,[5,12]],[1000544,[5,9]],
   [1065089,[5,8]],[1000053,[5,14]],
   [1024904,[1,22]], // 200 West 58th, marble and glazed terracotta
   [1036055,[1,21]]  // 11 East 57th, pale stone retail façade
 ])
 // Vertical color and light response for a small number of identifiable
 // office elevations. aN, aV and P in world space, y above the lot grade.
 // Filter each line at the projected footprint. Angular bands stay fixed
 // on the cylinder regardless of view, including at the chunk boundary.
 // Reflected Lower Manhattan. Sample the existing roof field in the
 // reflected direction at fixed depths along the façade normal. This is
 // shared by the leaning panes on the shaft and the Greenwich St walls.
 // Preserve thin silhouettes when two roof levels meet a single pixel.
 window.CityTradeGlass=`
 vec3 tradeVista(vec3 P,vec3 N,vec3 R,vec3 air,float px,float setback){
   vec3 floorTint=mix(vec3(.065,.067,.073),vec3(.252,.265,.266),smoothstep(-.61,.02,R.y));
   vec3 env=mix(floorTint,air,smoothstep(-.114,.027,R.y));
   #if defined(CITY_LOCAL_GLASS) || defined(TRADE_SHAFT)
     float facing=max(.24,dot(N,R));
     vec3 ray=R/facing;
     vec2 uv=(P.xz-mirrorGrid.xy)*mirrorGrid.zw;
     vec2 stepUV=ray.xz*mirrorGrid.zw;
     float travel=9.1+setback;
     float filled=0.,best=0.,height=1.,t=0.;
     float blur=min(px,5.);
     for(int i=0;i<14;i++){
       float y=P.y+travel*ray.y;
       if(y>527.||y< -3.)break;
       float rho=textureLod(mirrorRoofs,uv+stepUV*travel,0.).r;
       float top=600.*rho*rho;
       float width=1.16+blur*.73+travel*.014;
       float crossed=smoothstep(-width,width,top-y)*smoothstep(3.,13.,top);
       float amount=(1.-filled)*crossed;
       if(amount>best){t=travel;best=amount;height=top;}
       filled+=amount;
       if(filled>.995)break;
       travel=travel*1.294+3.22;
     }
     if(filled>.003){
       vec3 point=P+t*ray;
       float along=dot(point.xz,vec2(N.z,-N.x));
       float elevation=clamp(point.y/height,.0,1.);
       float high=smoothstep(64.,132.,height);
       float sharp=(1.-smoothstep(.21,1.47,px+.0018*t))*smoothstep(.32,.91,best);
       vec2 pitch=mix(vec2(2.51,3.65),vec2(1.593,4.127),high);
       vec2 cell=vec2(along,point.y)/pitch;
       float lot=fract(floor(height*.113)*.83691+.418);
       float suite=fract(floor(cell.y)*.381957+floor(cell.x*.227)*.12871);
       vec2 edge=.5-abs(fract(cell)-.5);
       vec2 pane=smoothstep(vec2(.016),mix(vec2(.32,.235),vec2(.066,.115),high),edge);
       float aperture=mix(.39+.34*high,pane.x*pane.y,sharp);
       vec3 frame=mix(vec3(.213,.157,.124),vec3(.567,.525,.451),lot);
       vec3 wall=mix(frame,vec3(.092,.133,.161)*(.84+high*.36+(suite-.5)*sharp*.68),aperture);
       wall*=.49+.62*elevation+.318*max(0.,-N.z);
       wall+=vec3(.172,.145,.109)*(1.-smoothstep(.35,2.84,abs(point.y-height+.784)));
       wall=mix(wall,vec3(.434,.481,.513),smoothstep(58.,592.,t)*.77);
       env=mix(env,wall,filled);
     }
   #endif
   return env;
 }
 `
 window.CityCoating=window.CityTradeGlass+`
 float coatStroke(float phase,float fraction,float span){
   float w=max(.0003,span);
   vec2 end=phase+.5*vec2(-w,w)+.5*fraction;
   vec2 coverage=floor(end)*fraction+min(fract(end),vec2(fraction));
   return clamp((coverage.y-coverage.x)/w,0.,1.);
 }
 // Width-integrated metallic edges for the southern high-rises. Both
 // building passes use world coordinates so the big fins and mechanical
 // bands keep their phase even across a setback or distant mesh change.
 float coatBand(float x,float lo,float hi,float w){
   float d=max(.002,w);
   return clamp((min(x+.5*d,hi)-max(x-.5*d,lo))/d,0.,1.);
 }
 void southGlass(inout vec3 body,inout vec3 light,float code,vec3 P,float y,vec3 N,vec3 V,vec2 px){
   if(P.x< -97.||P.x>694.||P.z<1500.||P.z>2470.||y<4.89)return;
   float distanceMix=smoothstep(14.,61.,length(P-cameraPosition));
   float blend=smoothstep(5.04,8.73,y)*(.72+.28*distanceMix);
   vec3 M=reflect(-V,N);
   float sky=smoothstep(-.013,.735,M.y);
   float side=1.-clamp(dot(V,N),0.,1.);
   float fres=side*side;
   float w=px.x,h=px.y;
   float q=dot(P.xz,vec2(N.z,-N.x));
   float blind=fract(sin(floor(q/2.97)*16.473+floor(y/3.86)*8.455)*1458.9);
   float blindLight=(1.-smoothstep(.4,2.3,max(w,h)))*smoothstep(.702,.811,blind);
   float a=fract(sin(floor(y*.2701)*12.736)*731.58)-.5;
   float high=smoothstep(56.,184.,y);
   float colorShift=dot(N.xz,vec2(-.41,.89));
   vec3 tint,reflection;
   if(code<4.5){
     // One New York Plaza, aligned to the long side of the surveyed
     // shaft. The service band runs across both wings at roof level.
     vec2 rel=P.xz-vec2(414.90,2414.84);
     vec2 axes=vec2(dot(rel,vec2(.7068,.7074)),dot(rel,vec2(.7074,-.7068)));
     bool endOn=abs(dot(N.xz,vec2(.7068,.7074)))<.55;
     float u=endOn?axes.x:axes.y;
     float lengthX=endOn?43.38:86.74;
     float width=3.595;
     float lower=step(y,75.);
     float row=mix((y-81.70)/3.586,(y-7.77)/3.865,lower);
     float bay=(u-3.58)/width,dx=w/width,dy=h/3.64;
     float bars=coatStroke(bay,.094,dx),rim=coatStroke(row,.139,dy);
     // Folded aluminium cassettes have sunlit top flanges, one bright
     // cheek and deep reveals inside the lip. Integrate the reveal too.
     float top=coatStroke(row+.086,.094,dy);
     float inner=coatStroke(bay+.069*sign(dot(V.xz,vec2(N.z,-N.x))),.072,dx);
     float frame=bars+rim-rim*bars;
     float notch=coatStroke(bay-.083,.073,dx);
     float rib=coatStroke(row-.104,.087,dy);
     float faceLit=clamp(N.z*.83-N.x*.39,0.,1.);
     float edge=min(u,lengthX-u);
     float column=coatBand(edge,-1.2,3.87,w);
     float join=coatBand(edge,.12,2.04,w);
     float bottom=coatBand(y,68.16,82.08,h);
     float belt=coatBand(y,69.59,80.74,h);
     float cap=coatBand(y,187.82,193.59,h);
     float rail=coatStroke((u-.99)/6.14,.118,w/6.14);
     float grille=coatStroke(y/.24,.302,h/.24);
     float strip=max(belt,cap*coatBand(y,189.22,192.37,h));
     float mechanical=max(bottom,cap);
     float metal=mix(frame*(endOn?1.:.731),1.-strip*(1.-rail),mechanical);
     metal=mix(metal,.235+.719*join,column);
     vec3 shadow=vec3(.015,.016,.021);
     tint=mix(shadow,vec3(.236,.207,.179),max(top,inner)*(.56+.42*faceLit));
     tint=mix(tint,vec3(.023,.02,.025)+.025*grille,strip);
     tint=mix(tint,vec3(.522,.531,.494),metal);
     // Recessed shadow on the undersides of the cassettes.
     tint*=1.-.41*max(notch,rib)*(1.-max(mechanical,column));
     reflection=vec3(.027,.036,.059)*(.582+.238*high+.23*a+fres)+.084*blindLight;
     reflection*=1.-.643*max(notch,rib);
     reflection+=mix(vec3(.011,.015,.021),vec3(.024,.039,.067),high)*.48*coatStroke(row+.343,.346,dy);
     reflection*=1.-.97*max(metal,mechanical);
     reflection+=vec3(.047,.051,.064)*max(rail*strip,max(join,top*frame));
     if(y>193.56)blend*=.17;
   }else if(code<7.5){
     // Black exposed flange beams, bronze flush curtain wall, and
     // 28 Liberty's silver perimeter frame have different profiles.
     bool beams=code<5.5,silver=code>6.5;
     float span=beams?12.04:silver?8.94:6.54;
     float pitch=beams?3.961:silver?3.971:3.787;
     vec2 origin=beams?vec2(59.1,1666.31):silver?vec2(296.13,1741.11):vec2(187.04,1717.38);
     float u=dot(P.xz-origin,vec2(N.z,-N.x));
     float v=(y-(beams?8.384:7.21))/pitch;
     float fin=coatStroke(u/span,silver?.152:beams?.052:.022,w/span);
     float flange=coatStroke((u-.26)/span,silver?.04:.017,w/span);
     float mullion=coatStroke(u/1.501,.046,w/1.501);
     float beam=coatStroke(v,beams?.381:.192,h/pitch);
     float shelf=coatStroke(v+.149,beams?.024:.041,h/pitch);
     float transfer=beams?max(coatBand(y,96.21,100.31,h),coatBand(y,210.74,215.31,h)):
       silver?max(coatBand(y,8.21,11.32,h),coatBand(y,234.36,239.9,h)):coatBand(y,187.34,195.16,h);
     vec3 edge=beams?vec3(.026,.028,.036):silver?vec3(.52,.556,.577):vec3(.059,.042,.029);
     float steel=clamp(fin+.62*mullion+.93*shelf,0.,1.);
     tint=mix(vec3(.009,.012,.016),edge*(.63+.115*colorShift),max(.682*beam,steel));
     tint=mix(tint,edge*(1.28+.37*colorShift),flange);
     reflection=(beams?vec3(.021,.029,.051):silver?vec3(.102,.137,.192):vec3(.023,.029,.04));
     reflection*=(.624+.441*sky+.38*high+.151*a+fres)*(1.-.89*max(beam,steel));
     reflection+=blindLight*vec3(.053,.054,.049)*(1.-beam);
     reflection*=1.-.728*transfer;
     tint+=edge*shelf*(beams?.62:.23);
   }else if(code<9.5){
     // Greenwich St. The wider silver plane of Four WTC and the cooler,
     // trussed bays of Three reflect the *same* moving Hudson skyline.
     bool south=code<8.5;
     vec2 pitch=south?vec2(1.524,4.059):vec2(1.496,4.119);
     vec2 cell=vec2(q,y-6.)/pitch;
     vec2 d=px/pitch;
     float bar=coatStroke(cell.x,.037,d.x);
     float gasket=coatStroke(cell.y,.027,d.y);
     float slot=coatStroke(cell.y+.134,.196,d.y);
     float frame=max(bar,gasket);
     float clarity=1.-smoothstep(.26,1.43,max(d.x,d.y));
     vec2 bow=fract(cell)-.5;
     float company=fract(sin(floor(cell.x*.16)*9.348+floor(cell.y)*.443)*13535.234);
     float tintRow=(.109*a+.112*(company-.5))*(1.-smoothstep(.32,1.19,d.y));
     M.y+=clarity*((company-.5)*.0057+bow.y*bow.y*bow.y*.035);
     M.xz+=vec2(N.z,-N.x)*clarity*(bow.x*bow.x*bow.x*.039+.004*a);
     vec3 air=mix(vec3(.914,1.02,1.114),vec3(.101,.23,.498),smoothstep(.02,.75,M.y));
     #ifdef NY_SKY_AVAILABLE
       air=nySky(M,air,2.16-clarity*1.4);
     #endif
     vec3 vista=tradeVista(P,N,M,air,max(w,h),0.);
     // Keep the original local windows and opposite shops near street level.
     vec3 filterColor=south?vec3(.861,.94,.946):vec3(.646,.798,.813);
     float glazing=south?.317:.263;
     float direct=.5+.5*dot(N.xz,vec2(.562,.827));
     float top=smoothstep(34.,288.,y);
     float reflectance=glazing*(.71+.32*direct+.17*top)+.449*fres;
     vec3 room=mix(vec3(.017,.022,.026),vec3(.035,.037,.04),mix(.5,company,.38+.62*clarity));
     reflection=(vista*filterColor*reflectance+room*.71)*(1.+tintRow);
     float shade=step(.783,company)*smoothstep(-.17,.31,bow.y)*clarity*clarity;
     reflection+=vec3(.053,.049,.044)*shade;
     reflection*=1.-.228*slot-.445*frame;
     float transfer=south?max(coatBand(y,51.2,56.2,h),coatBand(y,214.9,218.5,h)):
       max(coatBand(y,51.,55.45,h),coatBand(y,259.87,263.9,h));
     float roof=south?coatBand(y,288.83,298.,h):coatBand(y,313.5,329.,h);
     float ventilated=max(transfer,roof);
     float vein=coatStroke(cell.y*13.,.424,d.y*13.);
     reflection*=1.-ventilated*(.187+.247*vein);
     tint=mix(vec3(.008,.012,.016),vec3(.134,.153,.165),frame);
     tint+=vec3(.017,.018,.018)*ventilated;
     // The flight mesh already traced its environment through capMirror.
     // Its measured light remains useful as subpixel detail on a long lens.
     #ifdef AERIAL_CONTEXT
       reflection=mix(reflection,light,.41);
     #endif
     blend*=.474+.526*smoothstep(9.,44.,y);
   }else{
     // 55 Water Street. Keep the projecting fins distinct on the dark wall.
     float fin=coatStroke(q/3.404,.198,w/3.404);
     float seam=max(coatStroke(q/1.671,.039,w/1.671),coatStroke((y-6.)/3.957,.042,h/3.957));
     float slot=coatStroke((y-5.66)/3.957,.195,h/3.957);
     float skyWeight=.35+.58*high+.21*M.x+.48*sky;
     float patchLight=fract(sin(floor(q*.083)*8.348)*1873.23);
     float towers=smoothstep(.2,.84,.274+.72*high+M.x*.17+(patchLight-.5)*.173);
     float shift=1.+.087*a+.088*(patchLight-.5);
     reflection=mix(vec3(.038,.048,.071),vec3(.096,.135,.17),towers)*max(.28,skyWeight)*shift;
     reflection*=(1.-.231*slot-.45*seam)*(.61+.23*(colorShift+.24))*(1.-.95*fin);
     tint=mix(vec3(.017,.028,.049),vec3(.271,.294,.342),seam);
   }
   body=mix(body,tint,blend);
   light=mix(light,reflection,blend);
 }
 void coatFacade(inout vec3 body,inout vec3 light,float code,vec3 P,float y,vec3 N,vec3 V,vec2 px){
   if(code>3.5){
     if(code<10.5)southGlass(body,light,code,P,y,N,V,px);
     return;
   }
   if(y<4.9||P.x<186.||P.x>411.||P.z<2110.||P.z>2500.)return;
   float H=length(P-cameraPosition);
   float farMix=smoothstep(17.,98.,H);
   float foot=smoothstep(5.,7.8,y);
   float sampleY=px.y;
   float sampleX=px.x;
   vec3 skin,glow;
   float modulation=0.;
   if(code<.5){
     // The survey follows a 29.48 m arc, broken into ~3.09 m chords.
     // The sheet spans the tiny split chords too, not just long edges.
     vec2 D=P.xz-vec2(284.868,2407.275);
     vec2 radial=normalize(D);
     if(length(D)<27.7||dot(radial,N.xz)<.94)return;
     float angle=atan(radial.x,radial.y);
     float u=(angle+.9411)*19.10;
     float pitch=3.654;
     float v=(y-5.81)/pitch;
     vec3 bent=normalize(mix(N,vec3(radial.x,0.,radial.y),.93));
     float rim=clamp(dot(bent,V),.0,1.);
     vec3 reflection=reflect(-V,bent);
     float horizontal=coatStroke(v,.024,sampleY/pitch);
     float vertical=coatStroke(u,.044,sampleX*.648);
     float cap=smoothstep(152.7,155.34,y);
     float returns=smoothstep(.496,.542,angle)+1.-smoothstep(-1.062,-1.013,angle);
     float mullion=max(returns,max(vertical,horizontal));
     float backLight=dot(reflection.xz,vec2(-.607,.795));
     float glitter=pow(max(0.,backLight),8.);
     float highlight=pow(max(0.,dot(reflection.xz,vec2(-.686,.7276))),110.);
     float slope=smoothstep(-.17,.18,reflection.y);
     float roll=1.-smoothstep(.1,.91,1.-rim);
     vec3 clear=mix(vec3(.025,.052,.113),vec3(.202,.345,.481),slope);
     clear*=.57+.3*roll;
     vec3 image=clear+.463*glitter*vec3(.654,.746,.819)+.36*highlight*vec3(.92,1.,1.05);
     float floorFilm=coatStroke(v+.176,.267,sampleY/pitch);
     float hem=coatStroke(v+.054,.071,sampleY/pitch);
     float variation=fract(sin(floor(v)*.687+floor(u)*12.217)*1253.4);
     float room=1.+(variation-.5)*.125*(1.-smoothstep(.37,1.,max(sampleY/pitch,sampleX*.64)));
     skin=vec3(.026,.052,.078);
     glow=image*room*(1.-.135*floorFilm-.083*hem);
     // Metallic frame wrapping the top floor and both ends.
     skin=mix(skin,vec3(.654,.716,.78),max(cap,mullion));
     glow*=1.-max(cap,.73*mullion);
     modulation=foot*(.29+.71*farMix);
   }else{
     // Anodized piers, clear bands and white pilasters should retain
     // their relative width past the distance where a sash is subpixel.
     bool whitehall=code>1.5&&code<2.5,green=code>2.5;
     float pitch=whitehall?3.87:green?3.96:3.766;
     float unit=whitehall?2.117:1.532;
     float u=dot(P.xz-vec2(270.,2370.),vec2(N.z,-N.x))/unit;
     float v=(y-6.)/pitch;
     float f=clamp(dot(N,V),.0,1.);
     float fres=(1.-f)*(1.-f);
     vec2 span=px/vec2(unit,pitch);
     float fin=coatStroke(u,.062,span.x);
     float frame=coatStroke(u/5.,.084,span.x/5.);
     float spandrel=coatStroke(v,.233,span.y);
     float band=coatStroke(v+.17,green?.126:whitehall?.117:.048,span.y);
     float blind=fract(sin(floor(.5*u)*1.793+floor(v)*5.12)*1241.);
     float shade=smoothstep(.744,.794,blind)*(1.-smoothstep(.4,1.3,max(span.x*.5,span.y)));
     float cut=coatStroke(v+.316,.38,span.y);
     vec3 pane=green?vec3(.095,.169,.145):vec3(.03,.038,.045);
     float sky=smoothstep(-.04,.52,-V.y);
     glow=pane*(.74+sky*1.14+fres*1.43+.23*shade)*(1.-spandrel);
     glow+=vec3(.047,.049,.041)*shade*cut;
     skin=green?vec3(.081,.178,.161):vec3(.048,.045,.041);
     float louver=coatStroke(v/12.,.049,span.y/12.);
     skin*=.55+.45*spandrel;
     glow*=1.-.58*louver;
     float metal=max(max(fin,.67*frame),band);
     vec3 stripe=green?vec3(.518,.585,.525):whitehall?vec3(.283,.286,.274):vec3(.173,.188,.192);
     skin=mix(skin,stripe,metal);
     glow*=1.-metal;
     modulation=foot*(.18+.82*farMix);
   }
   body=mix(body,skin,modulation);
   light=mix(light,glow,modulation);
 }
 `
 const palette=window.CityPalette=[
   0x904e3c,0xa85d43,0x773e32,0x925340,0x77463e,0x965c4f,0x673f39,0xab694b,
   0xb38a61,0xc39669,0xbb9d76,0xd2b897,0xa38b6c,0xc7ab81,0xad8260,0x977053,
   0xd9cbbb,0xbfb6a7,0xdbd7c9,0xc3b49a,0xada8a0,0xc9c2b4,0xe2dacc,0xc5b2a5,
   0x765246,0x8e6754,0x655553,0x646462,
   0x565859,0x68716e,0x41454a,0x869298
 ]
 const spans=[3.38,2.34,2.12,2.66,2.18,2.68,1.78,1.55,3.37,3.7]
 window.CityBays=function(type,w,seed,front=2){
   const report=window.CityStyle?.schedule?.(type,w,seed,front)
   if(report)return report.n
   const bw=(spans[type]||2.4)*(1+((seed%7)-3)*.022)*(front===1?1.14:1)
   return Math.max(1,Math.round(w/bw))
 }
 // The same bay schedule is shared with nearby 3D lintels, shop piers and
 // mullions. Unit fractions describe each opening, measured from its sill.
 const rules=[
   [.777,.185,.86], [.495,.196,.847], [.526,.172,.864],
   [.746,.147,.875], [.57,.19,.83], [.637,.224,.822],
   [.78,.23,.84], [.94,.075,.925], [.51,.173,.84], [.65,.39,.78]
 ]
 // A small periodic brick field, not a projected photograph. Each channel
 // is linearly filtered in the distance. R fired tone, G joint recess,
 // B coarse weathering, A mid/fine weathering. 24 x 64 courses per repeat.
 function wallField(T,eco){
   const n=eco?256:512,nn=n*n,pix=new Uint8Array(nn*4)
   let seed=778644
   const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const field=new Float32Array(nn)
   function octave(m,w){
     const lattice=Float32Array.from({length:m*m},()=>rand()-.5)
     for(let y=0;y<n;y++){
       let v=y*m/n,j=Math.floor(v),j0=j*m,j1=((j+1)%m)*m
       v-=j;v=v*v*(3-2*v)
       for(let x=0;x<n;x++){
         let u=x*m/n,i=Math.floor(u),i1=(i+1)%m
         u-=i;u=u*u*(3-2*u)
         field[y*n+x]+=w*((1-v)*((1-u)*lattice[j0+i]+u*lattice[j0+i1])+v*((1-u)*lattice[j1+i]+u*lattice[j1+i1]))
       }
     }
   }
   function write(k){for(let i=0;i<nn;i++)pix[4*i+k]=Math.min(255,Math.max(0,128+field[i]*255))}
   octave(4,1.22);octave(8,.58);octave(16,.27);octave(32,.18)
   write(2);field.fill(0)
   octave(32,.8);octave(64,.53);octave(128,.41);octave(n,.45);write(3)
   const blocks=Float32Array.from({length:24*64},()=>rand()-.5)
   for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const index=y*n+x,rough=field[index],v=(y+.5)/n*64+.038*rough
     const row=Math.floor(v),u=(x+.5)/n*24+(row%2)*.5+.011*rough
     const col=Math.floor(u),clay=blocks[(row&63)*24+(col+24)%24]
     const edge=Math.min((.5-Math.abs(u-col-.5))*.206,(.5-Math.abs(v-row-.5))*.068)
     pix[4*index]=Math.min(255,Math.max(0,127+clay*199+rough*51))
     pix[4*index+1]=255*Math.min(1,Math.max(0,1.04-edge*87+rough*.19))
   }
   const map=new T.DataTexture(pix,n,n,T.RGBAFormat)
   map.name='Borough / fired clay and weathering'
   map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter
   map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
   map.anisotropy=eco?1:4;map.needsUpdate=true
   return map
 }
 // Mipmapped luminance, two normal components in chroma and an alpha
 // pointing mask. Project at physical scale in the world so a course
 // continues across cut-outs, setback edges and the street mesh swap.
 const scans=`
 uniform sampler2D cwClinker,cwAshlar;
 #ifndef CW_ECO
 uniform sampler2D cwCommon,cwMineral;
 uniform float cwMineralReady;
 #endif
 uniform vec3 cwReady;
 vec3 cwSurfaceNormal(vec3 n,vec2 bump){
   vec3 w=n*mat3(viewMatrix);
   vec3 axis=abs(w.y)>.5?vec3(bump.x,0.,bump.y):vec3(bump.x*w.z,bump.y,-bump.x*w.x);
   return normalize(n+mat3(viewMatrix)*axis);
 }
 #ifndef CW_ECO
 // High-passed mineral inclusions and a separate slow moisture mask. No
 // overlap in scale with the larger stone courses. Rotation keeps residue
 // out of phase with a repeating wall or landing edge.
 vec2 cwGrit(vec2 site,vec2 dx,vec2 dy,float key,inout vec2 bump){
   if(cwMineralReady<.5)return vec2(0.);
   mat2 turn=mat2(.936,.352,-.352,.936);
   float frequency=.852+.347*fract(key*.3211);
   vec2 uv=turn*site*frequency+fract(key*vec2(.394,.552));
   vec4 vein=textureGrad(cwMineral,uv,turn*dx*frequency,turn*dy*frequency);
   float y=dot(vein.rgb,vec3(.299,.587,.114));
   bump+=(vein.rb-y)*turn*.74;
   return vec2(y,vein.a)-.5;
 }
 #endif
 void cwSurface(vec2 site,float key,float mode,vec3 pigment,inout vec3 coat,out vec2 bump){
   bump=vec2(0.);
   vec2 dx=dFdx(site),dy=dFdy(site);
   float span=max(length(dx),length(dy));
   if(mode<.5||mode>2.5||span>=.19)return;
   bool stone=mode>1.5;
   bool runningBond=false;
   #ifndef CW_ECO
   runningBond=!stone&&mod(key,5.)>=3.;
   #endif
   float activeMap=stone?cwReady.z:runningBond?cwReady.y:cwReady.x;
   if(activeMap<.5)return;
   float flip=mod(key,2.)>.5?-1.:1.;
   float jitter=fract(key*.3843)-.5;
   vec2 rate=vec2(flip,1.)*(1.+.096*jitter)/(stone?vec2(3.,2.24+fract(.37*key)*.81):runningBond?vec2(1.296,1.422):vec2(2.86));
   vec2 coord=site*rate+fract(key*vec2(.346,.614));
   dx*=rate;dy*=rate;
   vec4 sampleData;
   // Keep derivatives continuous at changes in bond and face boundaries.
   float temper=0.;
   if(stone)sampleData=textureGrad(cwAshlar,coord,dx,dy);
   #ifndef CW_ECO
   else if(runningBond){
     // The running-bond scan has six stretchers per row, twenty courses
     // per repeat. Shuffle two-brick runs at head joints and preserve the
     // alternating half-brick stagger. Filter on the original derivatives.
     float course=floor(coord.y*20.);
     float brick=floor(coord.x*6.-.223-.5*mod(course+1.,2.));
     vec3 a=fract(vec3(floor(brick*.5),course,key)*vec3(.103,.174,.143));
     a+=dot(a,a.yzx+24.829);
     vec3 state=fract((a.xxy+a.yzz)*a.zyx);
     coord+=floor(state.xy*vec2(6.,10.))/vec2(6.,10.);
     temper=(state.z-.5)*(1.-smoothstep(.024,.086,span));
     sampleData=textureGrad(cwCommon,coord,dx,dy);
   }
   #endif
   else{
     sampleData=textureGrad(cwClinker,coord,dx,dy);
     #ifndef CW_ECO
     if(span<.064){
       // The older scan alternates short and long faces. Offset a second
       // run along the same mortar bed so chipped bricks do not recur
       // identically in adjacent bays. Keep the shift at a head joint.
       float row=floor(coord.y*39.);
       float band=fract(row*.414213+key*.733);
       float sector=coord.x*.517+band;
       float selector=abs(fract(sector)-.5);
       float mixIn=smoothstep(.232,.264,selector)*(1.-smoothstep(.027,.064,span));
       vec2 variant=coord+vec2((band>.58?-1.:1.)*.186,0.);
       sampleData=mix(sampleData,textureGrad(cwClinker,variant,dx,dy),mixIn);
       temper=(fract(sector*.417+band)-.5)*.64*(1.-smoothstep(.027,.064,span));
     }
     #endif
   }
   float y=dot(sampleData.rgb,vec3(.299,.587,.114));
   float weight=1.-smoothstep(.049,.19,span);
   float slope=stone?2.32:runningBond?1.32:1.48;
   bump=clamp((sampleData.rb-y)*slope,-.415,.415)*vec2(flip,1.)*weight;
   float firing=clamp(1.+(y-.5)*(stone?1.61:runningBond?1.53:1.71),.414,1.57);
   vec3 color=pigment*(firing+temper*vec3(.287,.371,.404));
   if(!stone){
     float mortar=(1.-sampleData.a)*(runningBond?.96:.91);
     vec3 pointing=vec3(.223,.202,.169)*(.885+.35*pigment.r+.89*(y-.5)+.22*jitter);
     // Fired faces vary in porosity. Keep the mortar unpigmented and
     // carry the firing variation over the two-brick run, not the bed.
     color=mix(color,pointing,mortar);
   }
   #ifndef CW_ECO
   if(span<.047){
     float sharp=1.-smoothstep(.014,.047,span);
     vec2 grit=cwGrit(site,dx/rate,dy/rate,key,bump)*sharp;
     color*=1.+(stone?.82:.57)*grit.x+grit.y*vec3(.143,.181,.215);
     float scaleLoss=smoothstep(.134,.325,grit.x+.46*grit.y-.14*temper);
     color=mix(color,vec3(.29,.244,.189),scaleLoss*(stone?.084:.193));
   }
   #endif
   coat=mix(coat,color,weight);
 }
 `
 function masonry(k,fallback){
   const T=k.T,ready=new T.Vector3(),owned=[]
   const uniforms={cwReady:{value:ready},cwClinker:{value:fallback},cwAshlar:{value:fallback},cwCommon:{value:fallback},cwField:{value:fallback},cwMineral:{value:fallback},cwMineralReady:{value:0}}
   let dead=false
   function read(channel,slot,name){
     if(!T.TextureLoader||typeof document==='undefined')return false
     return new Promise(resolve=>{
       const texture=new T.TextureLoader().load('./data/wall-'+name+'.webp',loaded=>{
         if(!dead){
           uniforms[slot].value=loaded
           if(slot==='cwMineral')uniforms.cwMineralReady.value=1
           else ready[channel]=1
         }
         resolve(!dead)
       },undefined,()=>resolve(false))
       texture.name='Borough / '+name
       texture.colorSpace=T.NoColorSpace
       texture.wrapS=texture.wrapT=T.RepeatWrapping
       texture.minFilter=T.LinearMipmapLinearFilter
       texture.magFilter=T.LinearFilter
       texture.anisotropy=k.eco||slot==='cwMineral'?2:6
       owned.push(texture)
     })
   }
   const loads=[read('x','cwClinker','clinker'),read('z','cwAshlar','ashlar')]
   if(!k.eco)loads.push(read('y','cwCommon','common'),read(null,'cwMineral','mineral'))
   // The two batched close-up layers already carry a surface class in
   // their UVs. Upper bits of U carry one of sixteen seeded treatments.
   function near(s,mode){
     Object.assign(s.uniforms,uniforms)
     const exposed=mode==='shop'&&!k.eco
     const office=mode==='office'
     const v='varying vec3 cwMetric;\n'
     s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       vec3 site=(modelMatrix*vec4(position,1.)).xyz;
       cwMetric=vec3(abs(normal.y)>.5?site.xz:vec2(dot(site.xz,vec2(normal.z,-normal.x)),site.y),
         ${office?'floor(uv.x/128.+.5)-2.':mode==='upper'?'floor(uv.x/8192.)':'floor(uv.x/1024.)'});`)
     s.fragmentShader=v+(k.eco?'#define CW_ECO\n':'')+(exposed?'uniform sampler2D cwField;\n':'')+scans+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       float cwKey=floor(cwMetric.z+.5);
       vec2 cwSlope;
       ${exposed?`
       vec2 cwDX=dFdx(cwMetric.xy),cwDY=dFdy(cwMetric.xy);
       vec2 cwUV=vec2(dFdx(at.x),dFdy(at.x));
       vec2 cwSoil=texture2D(cwField,cwMetric.xy*vec2(.159,.081)).ba;
       vec2 cwRain=texture2D(cwField,cwMetric.xy*vec2(.78,.064)).ba;
       // The shop plane extends 55 cm below grade. Dust at heel height,
       // dark splashback at the foot and broken vertical traces up the wall.
       float cwDamp=1.-smoothstep(.575,.791+.52*cwSoil.x,at.y);
       float cwDrip=smoothstep(.475,.921,cwRain.y*.53+cwRain.x*.47);
       cwPigment*=1.+.264*(cwSoil.x-.5)+.098*(cwSoil.y-.5)-.148*cwDrip-
           cwDamp*(.115+.246*cwSoil.y+.216*cwDrip);
       cwPigment+=vec3(.015,.014,.012)*smoothstep(.598,.83,cwSoil.x+.185*cwRain.x);`:''}
       ${office?'vec3 cwPigment=vColor.rgb;':''}
       cwSurface(cwMetric.xy,cwKey,${office?'cwKey<0.?0.:cwKey<16.?1.:2.':mode==='upper'?'uMode':'cwKey>15.5?0.:brick?1.:2.'},cwPigment,diffuseColor.rgb,cwSlope);
       ${mode==='upper'&&!k.eco?`
       // Fine dressed stone at returns and reliefs. Keep aggregate off
       // the glazing and preserve the profile's dark undercuts.
       vec2 edgeDX=dFdx(cwMetric.xy),edgeDY=dFdy(cwMetric.xy);
       float edgePixel=max(length(edgeDX),length(edgeDY));
       if((uMode<.5||uMode>2.5)&&edgePixel<.068){
         float shade=1.-smoothstep(.016,.068,edgePixel);
         vec2 mineral=cwGrit(cwMetric.xy,edgeDX,edgeDY,uMode,cwSlope);
         diffuseColor.rgb*=1.+shade*(.777*mineral.x+.207*mineral.y);
         cwSlope*=shade;
         if(uMode>2.5)cwSlope.y+=shapeSlope*shade;
       }`:''}
       ${exposed?`if(cwKey>16.5){
         // Solid stone on the plinth, risers and sills. Width follows
         // the true cut face even after static batching and rotation.
         vec2 vein=cwGrit(cwMetric.xy,cwDX,cwDY,cwKey,cwSlope);
         float width=length(vec2(cwDX.x,cwDY.x))/max(.00001,length(cwUV));
         float across=min(at.x,1.-at.x);
         float inset=across*width;
         float px=clamp(length(vec2(cwDX.x,cwDY.x)),.0005,.38);
         float Y=at.y;
         float edge=min(inset,Y);
         float tone=1.+.771*vein.x+.223*vein.y+.133*(cwSoil.y-.5)+.137*(cwSoil.x-.5);
         float up=dot(normal,viewMatrix[1].xyz);
         if(abs(up)<.7){
           float wear=1.-smoothstep(.001,.013+px,edge+.006*vein.x);
           tone+=wear*.152*(1.-smoothstep(.006,.04,px));
           if(cwKey>17.5&&cwKey<18.5){
             float blocks=max(1.,floor(width/.861+.5));
             float joint=abs(fract(at.x*blocks+.5)-.5)*width/blocks;
             joint+=vein.x*.003+vein.y*.003;
             float dark=1.-smoothstep(.003-px*.53,.006+px*.56,joint);
             float mortar=dark*(1.-smoothstep(.006,.048,px));
             float wet=smoothstep(.244,.677,Y+.135*vein.y+.093*cwSoil.y);
             float line=smoothstep(.474,.717,cwSoil.x*.347+cwRain.y*.552+.157*cwRain.x);
             tone*=1.-.41*mortar-.293*(1.-smoothstep(.014,.123,Y))-
                 .124*cwDrip-.081*line-.192*wet;
           }else if(cwKey>18.5){
             tone*=.97-.34*smoothstep(.088,.166,Y)-.152*cwDrip;
           }else{
             tone*=1.-.102*cwDrip-.079*smoothstep(.086,.114,Y);
           }
         }else{
           // A smooth track on the tread, darker where the riser meets it.
           tone*=1.+.09*smoothstep(.109,.467,across)-.26*(1.-smoothstep(.015,.102,Y));
         }
         diffuseColor.rgb=vColor.rgb*max(.21,tone);
       }else if(sillLayout.x>0.){
         // Contact under real ledges, including in indirect light. The
         // entrance has a different lintel and must remain clear of marks.
         float bay=at.x/sillLayout.x;
         float jamb=abs(fract(bay)-.5)*sillLayout.x-abs(sillLayout.z);
         float below=sillLayout.w+.55-at.y;
         if(abs(floor(bay)-sillLayout.y)>.25){
           float px=max(.002,length(cwDX)+length(cwDY));
           float ledge=1.-smoothstep(.087-px,.148+px+.19*max(0.,below),jamb);
           float contact=ledge*(1.-smoothstep(.038,.211+px,below))*step(.0,below);
           float side=(1.-smoothstep(.033,.145+px,jamb))*step(below,0.);
           float wet=1.-smoothstep(.006,.087,abs(jamb-.089+.023*(cwRain.x-.5)));
           float streak=wet*smoothstep(.053,.136,below)*(1.-smoothstep(.157,.451,below));
           diffuseColor.rgb*=1.-.57*contact-.251*side-streak*(.097+.303*cwDrip);
         }
       }`:''}
       normal=cwSurfaceNormal(normal,cwSlope);`)
   }
   return {uniforms,near,loaded:Promise.all(loads),dispose(){dead=true;for(const t of owned)t.dispose()}}
 }
 // Small repeated ingredients for rooms seen through windows, built once
 // per scene. The bottom row has alpha so objects can sit away from the
 // back wall and move at a different rate as the camera passes.
 function roomTiles(k){
   const random=k.rng(736009)
   return k.tex(512,512,c=>{
     const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
     const oval=(x,y,rx,ry,col,rot=0)=>{
       c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fill()
     }
     const line=(x,y,u,v,w,col)=>{
       c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     }
     const gradient=(x,y,w,h,a,b)=>{
       const g=c.createLinearGradient(x,y,x+w*.37,y+h)
       g.addColorStop(0,a);g.addColorStop(1,b)
       return g
     }
     const book=['#9f4e36','#beaa7e','#502f1e','#372322','#787969','#cfa06c','#6f8586','#d5d0c7','#465d67']
     function shelves(x,y,width,count,retail=false){
       rect(x-2,y-2,width+5,19*count+5,'#544235')
       for(let j=0;j<count;j++){
         const top=y+19*j
         rect(x,top,width,19,gradient(x,top,1,18,'#211d1b','#745043'))
         for(let u=x+1;u<x+width-4;){
           const w=1.14+random()*3.4,h=8.3+random()*7.6,col=book[Math.floor(random()*book.length)]
           if(!retail){
             rect(u,top+17-h,w-.34,h,col)
             rect(u,top+18-h,w-.34,.7,'#fff8d78a')
             rect(u,top+15,w-.34,.84,'#180e107a')
             u+=w
           }else{
             rect(u,top+16-h,4.8,h,col)
             rect(u+.3,top+18-h,4.2,h*.48,'#fff1ce80')
             u+=6.1
           }
           if(random()>.821)u+=random()*5
         }
         rect(x-2,top+17,width+4,2,'#b08761')
         rect(x,top+19,width,.72,'#291f1b')
       }
     }
     function art(x,y,w,h,key){
       rect(x+1,y+1,w+.6,h+1,'#271b1259')
       rect(x,y,w,h,'#47382c')
       rect(x+1,y+1,w-2,h-2,'#e3d4b9')
       rect(x+4,y+4,w-8,h-8,key?'#829799':'#a7664c')
       oval(x+w*.57,y+h*.36,w*.148,h*.14,key?'#e5b378':'#dbc495')
       rect(x+4,y+h*.59,w-8,h*.41-4,key?'#515e5a':'#643f2f')
       line(x+4,y+h*.66,x+w-4,y+h*.57,1.7,'#c7a478')
     }
     function wood(x,y,w,h,light){
       rect(x,y,w,h,gradient(x,y,w,h,light?'#c79861':'#866045',light?'#845832':'#3b2b22'))
       const n=Math.round(w/16)
       for(let i=0;i<n;i++){
         const a=x+i*w/n
         rect(a,y,1,h,'#2d211ab5');rect(a+1,y,1,h,'#ffeabc39')
         rect(a+w/n-6,y+4,3.2,.93,'#cfb180')
       }
       rect(x-2,y-1,w+4,2.6,'#c5a27e')
       rect(x,y+1.6,w,2,'#29191070')
     }
     for(let j=0;j<16;j++){
       c.save()
       c.translate(j%4*128,(j>>2)*128)
       c.beginPath();c.rect(0,0,128,128);c.clip()
       if(j<12){
         const tint=['#b1a088','#eadfc7','#969e93','#cec9ba','#c6a478','#819294','#efe9de','#d4cdb5','#b1907b','#435461','#b49c86','#c8c2b6'][j]
         rect(0,0,128,128,gradient(2,12,42,128,tint,'#776856'))
         rect(0,3,128,2,'#efdec4');rect(0,6,128,1,'#21171264')
         rect(0,111,128,3,'#ceb997');rect(0,114,128,14,'#694833')
         if(j===0||j===8){
           shelves(7,18,41,5);shelves(50,18,40,5)
           shelves(92,18,31,5)
           wood(6,91,118,23,false)
         }else if(j===1||j===2||j===6||j===9){
           if(j%2===0){art(23,27,30,34,j===6);art(61,29,38,43,j===2)}
           else art(35,22,55,47,j===1)
           wood(j%2?18:42,81,j%2?86:74,31,j!==6)
           oval(78,73,4,7,'#bc9575');rect(76,64,4,7,'#ad8f71')
           for(let i=0;i<3;i++)rect(47+i,78-i*2,14-i,2,book[i])
         }else if(j===3||j===7){
           wood(0,15,86,38,j===3);wood(94,15,38,38,j===3)
           rect(0,55,128,21,gradient(0,55,0,21,'#857869','#e2ccb3'))
           rect(0,53,128,1.4,'#fee9bb');wood(0,78,128,34,j!==3)
           rect(54,83,26,24,'#3e4141');rect(57,87,20,14,'#22252a')
           rect(55,83,24,2,'#a2a09a');rect(57,73,17,4,'#423730')
           rect(29,66,1.9,11,'#51453e');rect(23,66,7,1.4,'#ccc8b8')
         }else if(j===4){
           for(let i=0;i<3;i++){
             const x=13+36*i
             rect(x,21,29,93,'#443225')
             for(let u=0;u<2;u++)for(let a=0;a<5;a++)rect(x+3+12*u,24+16*a,10,14,gradient(x,21,12,88,'#a4b3b7','#635843'))
           }
         }else if(j===5){
           rect(16,21,82,54,'#665043');rect(18,23,78,50,'#ded9c7')
           for(let i=0;i<30;i++)rect(20+random()*71,24+random()*38,5,8,book[i%book.length])
           wood(13,91,104,22,false)
           for(let n of [25,79]){
             rect(n+13,79,2,11,'#50423a');rect(n,67,28,18,'#251e1c');rect(n+2,69,24,14,'#4a5452')
           }
         }else{
           shelves(4,17,50,5,true);shelves(73,17,50,5,true)
           wood(1,87,126,29,true)
           for(let u=16;u<128;u+=28)rect(u,8,18,2,'#fff1da')
         }
         const shade=c.createLinearGradient(0,0,128,0)
         shade.addColorStop(0,'#110d0b99');shade.addColorStop(.24,'#120e0a15')
         shade.addColorStop(.64,'#120c0802');shade.addColorStop(1,'#190e0d79')
         rect(0,0,128,128,shade)
       }else if(j===12){
         rect(63.6,0,1,25,'#302720');oval(64,25,3,3,'#80613e')
         oval(64,33,14,8,'#764728');rect(50,33,28,5,'#725034')
         oval(64,38,14,3,'#fff3ca')
       }else if(j===13){
         for(let i=0;i<18;i++){
           const x=60+(random()-.5)*67,y=29+random()*57
           line(62,99,x,y,1,'#364225')
           oval(x,y,5,12,i%3?'#47612e':'#243c29',.055*(x-63))
         }
         rect(51,93,21,19,gradient(51,93,21,19,'#ba704c','#563927'))
         rect(49,92,25,4,'#bc7558')
       }else if(j===14){
         wood(20,89,88,36,false)
         rect(64,52,2,38,'#8b6840')
         oval(65,87,10,2,'#d2a875')
         for(let i=0;i<22;i++)rect(54-i*.13,41+i,22+i*.26,1.1,gradient(52,41,26,19,'#f8e7b7','#d99958'))
         oval(65,63,14,2,'#ffe6a5')
         for(let i=0;i<4;i++)rect(29+random()*2,85-i*3,20+random()*4,3,book[i+3])
       }else{
         for(let i=0;i<15;i++){
           const u=9+i*7.6
           line(u,42,u,49,1,'#83593d')
           rect(u-4,49,9,30+random()*14,gradient(u,49,5,12,book[i%book.length],'#4f5054'))
           rect(u-4,48,5,3,'#dfc7a5')
         }
         rect(4,41,120,2,'#a7a092')
         for(const x of [8,118])rect(x,41,1.7,73,'#847767')
       }
       c.restore()
     }
   })
 }
 // The sight line intersects the back, reveals, ceiling or floor of one
 // finite room. A separate cutout plane holds the nearest furniture. No
 // interiors or silhouettes are positioned in real private apartments.
 const roomShader=`
 #define CW_FINITE_ROOM
 #ifdef CW_ROOM_ART
 uniform sampler2D cwRoomArt;
 vec4 cwRoomSample(float tile,vec2 uv,float lod){
   vec2 spot=vec2(mod(tile,4.),3.-floor(tile*.25));
   return textureLod(cwRoomArt,(spot+clamp(uv,.029,.971))*.25,lod);
 }
 #endif
 vec3 cwRoom(vec2 pos,vec2 slope,vec2 aperture,vec2 pixel,vec2 seed,bool retail){
   float density=max(pixel.x,pixel.y);
   float opacity=1.-smoothstep(.083,.244,density);
   float light=retail?.64:smoothstep(.748,.936,fract(seed.y*3.183+.187*seed.x));
   vec3 amber=vec3(1.,.67,.36);
   vec3 sun=mix(vec3(.816,.862,.901),vec3(1.,.91,.775),seed.x);
   vec3 average=retail?vec3(.023,.021,.018)*sun+amber*(light*.056):
                       vec3(.017,.019,.021)*sun+amber*(light*.063);
   if(opacity<.002)return average;
   float radius=max(aperture.x+.26,(retail?2.5:1.38)+seed.y*1.09);
   float offset=(seed.x-.5)*(radius-aperture.x)*1.41;
   vec2 p=pos+vec2(offset,0.);
   vec2 reach=vec2(radius,aperture.y+.392);
   float floorY=-aperture.y-(retail?.12:.73);
   float height=reach.y-floorY;
   float deep=(retail?4.24:2.47)+seed.x*1.4;
   vec2 lim=vec2(slope.x<0.?-radius:radius,slope.y<0.?floorY:reach.y);
   vec2 farT=abs(lim-p)/max(abs(slope),vec2(.00001));
   float t=min(deep,min(farT.x,farT.y));
   vec2 hit=p+t*slope;
   float ceiling=step(farT.y,min(deep,farT.x));
   float side=step(farT.x,min(deep,farT.y));
   float distanceBehind=t/deep;
   float u=hit.x*.5/radius+.5;
   float v=(hit.y-floorY)/height;
   float edge=smoothstep(0.,.16,min(min(1.-v,v),min(u,1.-u)));
   float illumination=(retail?.157:.052+.064*seed.y)+.448*light+.126*(1.-distanceBehind);
   if(!retail){
     // Taper the shaft of daylight in the room, away from the aperture.
     // The sidewall beyond the opening gets less reflected skylight.
     float across=abs(hit.x-offset);
     float spill=1.-smoothstep(aperture.x*.49,aperture.x+.29+.66*t,across);
     illumination*=.54+.46*spill;
     illumination+=.078*spill/(1.+t*t);
   }
   vec3 bounce=mix(sun,amber,light*.58);
   vec3 room=bounce*vec3(.386,.325,.262);
   #ifdef CW_ROOM_ART
   float lod=clamp(log2(max(.01,density*(1.+.33*t)*39.)),0.,2.7);
   float scene=retail?10.+floor(seed.x*1.99):floor(fract(seed.y*2.251+seed.x*.42)*9.999);
   if(ceiling+side<.5){
     vec2 coord=vec2(seed.x>.53?u:1.-u,v);
     room=cwRoomSample(scene,coord,lod).rgb*bounce;
   }else if(side>.5){
     // Finite sidewalls with a chair rail and the opening to the hall.
     vec2 coord=vec2(distanceBehind,v);
     float rail=1.-smoothstep(.002,.014+density*.31,abs(v-.32));
     float door=smoothstep(.585,.61,distanceBehind)*(1.-smoothstep(.851,.88,distanceBehind))*(1.-smoothstep(.72,.746,v));
     room*=1.-.34*rail-.62*door;
     if(seed.y>.42)room=mix(room,cwRoomSample(1.+step(.726,seed.y),coord,lod).rgb*bounce,.69);
   }
   #endif
   if(ceiling>.5){
     // Ceiling is generally the first surface seen from a sidewalk.
     vec2 spot=retail?vec2(hit.x,t-.41*deep):
                      vec2(hit.x-radius*(seed.y-.5)*.677,t-(.334+.29*seed.x)*deep);
     float spotD=length(spot);
     float edgeBand=min(radius-abs(hit.x),deep-t);
     float molding=1.-smoothstep(.04,.106+density,edgeBand);
     float lit=1./(1.+4.7*spotD*spotD);
     room=retail?bounce*.392*(.8+.19*distanceBehind-.42*molding):
                 bounce*.354*(.622+.24*distanceBehind-.327*molding);
     room+=amber*lit*light*.55;
     if(slope.y<0.)room=vec3(.154,.122,.095);
     else if(retail||seed.y<.18){
       vec2 tiles=abs(fract(spot/vec2(1.67,1.89)+.5)-.5);
       float ring=1.-smoothstep(.022,.038+density*.44,length(tiles));
       room+=amber*(ring*3.4+.074/(.05+dot(tiles,tiles)))*(.041+light);
     }else{
       // Plaster coves and flush-mounted fittings are what a pedestrian
       // actually sees when looking steeply up past the transom.
       float outer=smoothstep(.132,.154+density,edgeBand)-smoothstep(.198,.22+density,edgeBand);
       float disk=1.-smoothstep(.104,.169+density*.44,spotD);
       float rim=1.-smoothstep(.152,.202+density*.44,spotD);
       room*=1.+.29*outer-.52*rim;
       room+=mix(vec3(.31,.274,.211),amber*3.16,light)*disk;
       room*=.64+.36*smoothstep(.03,.33,t);
     }
   }
   room*=illumination*(.73+.27*max(ceiling+side,edge));
   #ifdef CW_ROOM_ART
     float style=retail?3.:floor(fract(seed.y*4.13+seed.x*.392)*3.);
     float z=style<.5?1.34:.54+.59*seed.y;
     if(z<t&&density<.156){
       vec2 at=pos+slope*z;
       float scale=style<.5?2.48:style<1.5?1.74:style<2.5?2.08:3.25;
       vec2 coord=vec2(.5+(at.x+(seed.y-.5)*aperture.x*1.45)/scale,
                     style<.5?1.+(at.y-reach.y)/scale:(at.y-floorY)/scale);
       float frame=min(min(coord.x,1.-coord.x),min(coord.y,1.-coord.y));
       if(frame>0.){
         vec4 lamp=cwRoomSample(12.+style,coord,max(0.,lod-.27));
         vec3 tone=lamp.rgb*(.107+.11*seed.x+.51*light);
         if(style==2.||style==0.)tone+=amber*smoothstep(.54,.92,lamp.r)*light*.511;
         room=mix(room,tone,lamp.a*smoothstep(.001,.033,frame)*(1.-smoothstep(.059,.155,density)));
       }
     }
   #endif
   return mix(average,room,opacity);
 }
 // A window and its neighbours share a suite key (key.y), retaining
 // individual shade heights and slight colour differences (key.x).
 // The fabric sits nearer the pane than the props in the finite room.
 vec3 cwFurnish(vec3 rgb,vec2 pos,vec2 slope,vec2 dim,vec2 px,vec2 key,float modern){
   float detail=1.-smoothstep(.038,.176,max(px.x,px.y));
   float home=key.y,unit=key.x;
   float style=fract(home*5.327+unit*.131);
   vec2 uv=(pos+slope*(.087+.051*unit))/dim+.5;
   vec2 rim=min(uv,1.-uv)*dim;
   float border=min(rim.x,rim.y);
   // The blinds sit inside the frame. At a glancing angle the ray may
   // miss them completely and hit the dark side of the reveal.
   float fabric=smoothstep(-.057,.013+px.x,border);
   float sun=.59+.343*fract(home*7.789);
   vec3 linen=mix(vec3(.423,.376,.309),vec3(.261,.296,.308),fract(2.337*home+.124*unit));
   float shade=fract(2.328*home+.282*unit);
   if(style<.357-.193*modern){
      // Paired drawn panels, with slight waist and unequal gathers.
      float curve=.062*uv.y*(1.-uv.y)*4.;
      float pull=uv.x<.5?unit:fract(unit*3.291);
      float cloth=rim.x-dim.x*(.071+.158*shade+.066*pull-curve*.821);
      float cover=1.-smoothstep(-.013-px.x,.014+px.x,cloth);
      float flute=(cloth+.24*curve)*53.;
      float folds=.73+(.224*cos(flute)+.089*cos(flute*2.))*(1.-smoothstep(.02,.067,px.x));
      rgb=mix(rgb,linen*folds*sun,.932*cover*fabric);
   }else if(style<.619+.058*modern){
      float drop=clamp(.251+.733*shade+.185*(unit-.5),.053,.988);
      float yy=(uv.y-drop)*dim.y;
      float blind=smoothstep(-.005-.5*px.y,.007+.5*px.y,yy);
      float slat=.877;
      if(home>.45){
         slat+=.124*cos(yy*134.)*(1.-smoothstep(.011,.034,px.y));
         float cord=abs(abs(uv.x-.5)-.361)*dim.x;
         slat-=.201*(1.-smoothstep(.005,.014+px.x,cord))*detail;
      }
      float hem=1.-smoothstep(.009,.019+px.y,abs(yy-.019));
      vec3 cloth=linen*slat*sun*(.51+.46*shade);
      rgb=mix(rgb,cloth*(1.-.441*hem*detail),blind*.917*fabric);
   }
   #ifdef CW_ROOM_ART
     if(style>.718&&unit<.55&&detail>.24){
       // A sill plant catches daylight even if the back room is dark.
       vec2 box=vec2(.5+((uv.x-.223-.413*unit)*dim.x)/.721,.11+uv.y*dim.y/.816);
       if(min(box.x,box.y)>.0&&max(box.x,box.y)<1.){
         vec4 pot=cwRoomSample(13.,box,clamp(log2(max(.01,max(px.x,px.y)*154.)),0.,2.9));
         rgb=mix(rgb,pot.rgb*.537,pot.a*detail);
       }
     }
   #endif
   float edge=smoothstep(-.013,.098+px.x,border);
   return rgb*(.23+.77*edge)*(.718+.417*unit);
 }
 `
 window.CityWindowRoom=function(k,s){
   const map=k.shared?.wallScans?.room
   if(map){
     s.uniforms.cwRoomArt={value:map}
     s.fragmentShader='#define CW_ROOM_ART\n'+roomShader+s.fragmentShader
   }else s.fragmentShader=roomShader+s.fragmentShader
 }
 // Shared UpperEastRows / West End courses. Older atlases baked the
 // reflected street and the shade into the same 8x8 repeating sheet.
 // Preserve the stone, air conditioners, stops and masonry shadows, and
 // separate the glass from the wall tint, especially on red brick.
 // Reference elevations https://s-media.nyc.gov/agencies/lpc/lp/0861.pdf
 // https://streeteasy.com/building/131-east-93-street-new_york
 const apartmentVars='varying vec3 aptP; varying vec3 aptN; flat varying float aptSite;\n'
 window.CityAptCourse=function(k,m){
   if(!m.tier0||!m.tier1)return
   apartment(k,m.tier0,0)
   apartment(k,m.tier1,1)
   m.roomGlazing=true
 }
 // The West Side builders share a one-cell four-light sheet. Keep its
 // dimensions and trim but use the same optics as the 8x8 uptown atlas.
 window.CityAptMiddle=(k,mt)=>apartment(k,mt,2)
 window.CityAptIron=(k,mt)=>{
   if(!mt||mt.userData.uptownIron)return
   mt.userData.uptownIron=true
   apartment(k,mt,4)
 }
 // Tripartite aluminium window and balcony stacks on the 1960s park
 // towers. Keep an entire elevation on one quad. The neutral 1px swatch
 // selects the same lit program as the two district atlases, so a corner
 // of Central Park West does not force a cold shop-art atlas allocation.
 const plates=new WeakMap(),stonePlates=new WeakMap()
 window.CityApartments={
   wimbledon(k,w,rise,h,n,near){
     const count=n-1,pitch=(h-rise)/count
     this.plate(k,0,(h+rise)*.5,.043,w-.018,h-rise,7,count,0xc6ad85)
     // Three columns of pale projecting slabs per street face at
     // Third Avenue and 82nd. Keep the podium and cornice clear.
     for(let i=-1;i<=1;i++){
       const W=Math.min(3.744,w/7-.109),x=i*(w*.5-W*.5-.244)
       this.balconies(k,x,.05,W,1.317,rise+pitch+.128,pitch,count-1,0xe0ccb1,near)
     }
   },
   plate(k,x,y,z,w,h,columns,rows,tint,ashlar=false,u=0){
     const T=k.T,cache=ashlar?stonePlates:plates
     let scratch=cache.get(k)
     if(!scratch){
       const white=new T.DataTexture(new Uint8Array([226,226,226,255]),1,1)
       white.needsUpdate=true
       const m=new T.MeshStandardMaterial({map:white,roughness:.8,vertexColors:true})
       apartment(k,m,ashlar?5:3)
       const plane=new T.PlaneGeometry()
       plane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
       scratch={m,plane,matrix:new T.Matrix4(),color:new T.Color()}
       cache.set(k,scratch)
     }
     const {m,plane,matrix,color}=scratch,a=plane.attributes
     color.set(tint)
     for(let i=0;i<4;i++)a.color.setXYZ(i,color.r,color.g,color.b)
     a.uv.setXY(0,u,rows);a.uv.setXY(1,u+columns,rows)
     a.uv.setXY(2,u,0);a.uv.setXY(3,u+columns,0)
     k.add(plane,m,matrix.makeScale(w,h,1).setPosition(x,y,z))
   },
   // One small alpha sheet for the lettering at 1, 15 and 25 Central Park
   // West. Store only the original line art. No image requests on approach.
   inscription(k,line,x,y,z,w,h,ry=0){
     if(typeof document==='undefined')return
     const T=k.T
     if(!k.shared.cpwTitles){
        const map=k.tex(1024,128,g=>{
          g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
          const write=(v,x,y,font,size)=>{g.font=font;g.fillText(v,x,y,size)}
          write('TRUMP INTERNATIONAL HOTEL',251,27,'bold 33px Georgia',492)
          write('ONE CENTRAL PARK WEST',760,27,'bold 33px Georgia',480)
          write('F I F T E E N',118,92,'34px Georgia',217)
          write('25   CPW',365,92,'bold 39px Arial',182)
          write('CENTURY',623,92,'bold 39px Arial',237)
          write('25',878,92,'bold 42px Arial',61)
        },true)
        const ink=new T.MeshBasicMaterial({map,alphaTest:.28,alphaToCoverage:!k.eco,color:0xffefc7})
        ink.name='Central Park West · canopy lettering'
        k.shared.cpwTitles={geo:new T.PlaneGeometry(),ink,matrix:new T.Matrix4()}
     }
     const {geo,ink,matrix}=k.shared.cpwTitles,uv=geo.attributes.uv
     const u=[0,512,2,251,497,837][line]/1024,v=line<2?1:.496
     const right=[508,1016,234,478,748,921][line]/1024,low=line<2?.57:.064
     uv.setXY(0,u,v);uv.setXY(1,right,v);uv.setXY(2,u,low);uv.setXY(3,right,low)
     matrix.makeRotationY(ry)
     const a=matrix.elements
     a[0]*=w;a[2]*=w;a[5]=h
     k.add(geo,ink,matrix.setPosition(x,y,z))
   },
   railing(k){
     const {T}=k
     if(!k.shared.parkSpindles){
       const map=k.tex(128,96,c=>{
         const bar=(x,y,w,h)=>{
           c.fillStyle='#423f3c';c.fillRect(x,y,w,h)
           c.fillStyle='#bcb4a5';c.fillRect(x,y,Math.min(w,.98),h)
         }
         for(let i=0;i<8;i++)bar(i*16,0,i?2.3:4.5,96)
         for(const y of [0,85]){
           c.fillStyle='#4c4a46';c.fillRect(0,y,128,y?3:5)
           c.fillStyle='#b6ad9d';c.fillRect(0,y,128,1)
         }
       },true)
       map.wrapS=T.RepeatWrapping
       map.anisotropy=4
       k.shared.parkSpindles=new T.MeshStandardMaterial({map,alphaTest:.21,alphaToCoverage:!k.eco,side:T.DoubleSide,roughness:.57})
       k.shared.parkSpindles.name='Park balconies / painted aluminium'
     }
     return k.shared.parkSpindles
   },
   // Reuse a single cutout for the front and returns of every rail.
   // A slab and three quads retain the silhouette and true cast shadow
   // without a separate mesh per spindle. Flight uses the original roof.
   balconies(k,x,z,w,d,base,pitch,count,tone,near,dividers=0){
     if(w<1.28||count<1||pitch<2)return
     const {box:B,plane:P}=k
     const rail=this.railing(k)
     for(let i=0;i<count;i++){
       const y=base+i*pitch
       B(x,y-.082,z+d*.5,w,.164,d,tone)
       P(x,y+.5,z+d-.047,w-.09,1,rail)
       for(const side of [-1,1])P(x+side*(w*.5-.047),y+.5,z+d*.5,d-.082,1,rail,side*Math.PI*.5)
       if(near&&i<12&&dividers){
         for(let j=1;j<dividers;j++)B(x+w*(j/dividers-.5),y+.834,z+d*.426,.068,1.668,d*.786,0x918b7c)
       }
     }
   }
 }
 function apartment(k,mt,type){
     mt.name=['Uptown masonry sash','Uptown paired residential sash','West Side four-light sash','Park tripartite picture window','Uptown fanlight and iron sash','Park limestone casement'][type]
     mt.customProgramCacheKey=()=>k.eco?'Uptown apartment eco':'Uptown apartment depth'
     mt.onBeforeCompile=s=>{
       s.uniforms.aptPair={value:type}
       const scans=k.shared?.wallScans?.uniforms
       if(!k.eco&&scans?.cwReady){
         // Reuse the close-up street materials. Only the visible masonry
         // can access one filtered brick or stone sample, never both.
         const {cwReady,cwClinker,cwAshlar}=scans
         Object.assign(s.uniforms,{cwReady,cwClinker,cwAshlar})
         s.fragmentShader='#define APT_MASONRY\nuniform vec3 cwReady; uniform sampler2D cwClinker,cwAshlar;\n'+s.fragmentShader
       }
       s.vertexShader=apartmentVars+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         aptP=(modelMatrix*vec4(position,1.)).xyz;
         aptN=mat3(modelMatrix)*normal;
         // A planar façade shares its address seed. Quantize before
         // interpolation, not in the fragment at an uncertain boundary.
         aptSite=floor(dot(aptP.xz,aptN.xz)*.417+dot(color.rgb,vec3(43.,73.,107.))+.119);
       `)
       s.fragmentShader=apartmentVars+'uniform float aptPair;\n'+s.fragmentShader.replace('#include <color_fragment>',`
         vec3 aptMap=diffuseColor.rgb;
         #include <color_fragment>
         bool ashlarA=aptPair>4.5,ironA=aptPair==4.,westA=aptPair>1.5&&!ironA,pictureA=aptPair==3.;
         float modernA=ironA?0.:min(aptPair,1.);
         vec2 gridA=vMapUv*(ironA?vec2(1024./170.,4.):vec2(westA?1.:8.));
         vec2 aaA=max(vec2(.001),fwidth(gridA));
         vec2 ijA=floor(gridA),stA=fract(gridA);
         float distA=max(aaA.x,aaA.y);
         // Atlas rectangles have four texels of frame on the left and
         // three on the right, plus a meeting rail at 47% from the top.
         float sideA=step(.5,stA.x);
         float cxA=westA?.361328+.289063*sideA:.50521+modernA*(sideA-.5)*.38542;
         vec2 spanA=westA?vec2(.277344,.621094):vec2(mix(.51042,.3125,modernA),.59375);
         if(ironA){
           cxA=.5;
           spanA=vec2((ijA.y<.5?80.:ijA.y<1.5?138.:112.)/170.,167./256.);
         }
         bool fixedA=ironA||ashlarA||(pictureA&&abs(stA.x-.5)<.1875);
          if(ashlarA){
            cxA=.337+.326*sideA;
            spanA=vec2(.298,.623);
          }
         if(pictureA){
           cxA=fixedA?.5:.248+.504*sideA;
           spanA=vec2(fixedA?.351:.108,.562);
         }
         vec2 qA=stA-vec2(cxA,ironA?.529297:westA?.490234:.536458),borderA=spanA*.5-abs(qA);
         vec2 clearA=smoothstep(-aaA*.45,aaA*.45,borderA);
         float railA=1.-smoothstep(.004,.014+aaA.y*.4,abs(stA.y-(westA?.490234:.551)));
         float coverA=clearA.x*clearA.y*(fixedA?1.:1.-railA);
         // The 170 × 256 iron sheet has a six-pixel meeting stile,
         // two horizontal rails and a five-spoke fan in alternate rows.
         // Leave the carved spandrel, pier and radial metalwork opaque.
         if(ironA&&coverA>.0){
           bool archA=ijA.y>2.5||ijA.y<.5;
           vec2 ptA=vec2(abs(stA.x-.5)*170.,(1.-stA.y)*256.);
           float barA=min(ptA.x-3.,min(abs(ptA.y-138.),abs(ptA.y-(archA?85.:73.)))-2.);
           if(ijA.y==1.)barA=min(barA,abs(ptA.x-36.8)-1.65);
           float aaBar=max(.55,distA*92.);
           if(archA&&ptA.y<85.){
             float rise=85.-ptA.y;
             float oval=length(vec2(ptA.x/(85.*spanA.x),rise/48.));
             float spoke=min(abs(.873*ptA.x-.488*rise),abs(.523*ptA.x-.852*rise));
             barA=min(barA,min((.963-oval)*44.,spoke-1.47));
           }
           coverA*=smoothstep(-aaBar,aaBar,barA);
         }
         // The left side of a few lower sashes has a through-window
         // cooler. Sample its solid steel end cap at the base mip only
         // in that small rectangle, keeping the grilles in front.
         if(!westA && !ironA && stA.y<.346 && stA.y>.218 && qA.x>-.5*spanA.x && qA.x<.075 && distA<.2){
            vec2 atA=(ijA+vec2(cxA,.292))/8.;
            vec3 capA=textureLod(map,atA,0.).rgb;
            if(distance(capA,vec3(.279,.271,.246))<.017)coverA=0.;
         }
         vec3 nA=normalize(aptN),tA=vec3(nA.z,0.,-nA.x);
         vec2 siteA=vec2(dot(aptP,tA),aptP.y);
         vec2 stepX=dFdx(siteA),stepY=dFdy(siteA);
         float frameA=min(borderA.x,borderA.y);
         float marginA=max(abs(stA.x-.5)-(westA?.314:modernA>.5?.39:.29),
                           abs(qA.y)-(pictureA?.308:westA?.357:.331));
         float wallA=ironA?0.:smoothstep(-.014-distA*.3,.02+distA*.3,marginA);
         float seedA=fract(aptSite*.3824);
         float redA=smoothstep(.039,.201,vColor.r-vColor.g);
         vec3 bodyA=vColor.rgb;
         // Desaturate hot reds, keeping the catalogue colour in the brick.
         bodyA=mix(bodyA,vec3(.797,1.087,1.118)*bodyA+vec3(.009,.018,.018),redA);
         diffuseColor.rgb=mix(diffuseColor.rgb,aptMap*bodyA,wallA);
         #ifdef APT_MASONRY
         float pxStone=max(length(stepX),length(stepY));
         if(wallA>.02&&pxStone<.178){
           bool brickA=!ashlarA&&(redA>.42||westA);
           vec2 rateA=brickA?vec2(.352):vec2(.334,.392);
           vec2 atA=siteA*rateA+vec2(seedA);
           vec4 grainA=brickA?textureGrad(cwClinker,atA,stepX*rateA,stepY*rateA)
                             :textureGrad(cwAshlar,atA,stepX*rateA,stepY*rateA);
           float grain=dot(grainA.rgb,vec3(.299,.587,.114))-.5;
           vec3 coat=bodyA*(.913+grain*1.53);
           if(brickA)coat=mix(coat,vec3(.192,.167,.145)*(.816+grain),.81*(1.-grainA.a));
           float blendA=wallA*(brickA?cwReady.x:cwReady.z)*(1.-smoothstep(.039,.178,pxStone));
           diffuseColor.rgb=mix(diffuseColor.rgb,coat,blendA);
         }
         #endif
         // Cast, bedded stone at the head and sill. The opening itself
         // retains its dark gasket and the original metal divider.
         if(westA){
           float stripA=min(abs(stA.y-.11),abs(stA.y-.861));
           float trimA=(1.-smoothstep(.022,.032+aaA.y*.5,stripA))*
                       (1.-smoothstep(.329,.343+aaA.x*.5,abs(stA.x-.5)));
           diffuseColor.rgb=mix(diffuseColor.rgb,pictureA?vec3(.158,.164,.171):vec3(.058,.055,.051),1.-wallA);
           if(pictureA||ashlarA)trimA=0.;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.246,.212,.171)*(.83+.37*seedA),trimA*.87);
         }
         float sillA=(pictureA?.182:westA?.086:.137)-stA.y;
         float reachA=abs(stA.x-.5)-(westA?.337:modernA>.5?.417:.336);
         float lipA=(1.-smoothstep(.0,.028+aaA.x,reachA))*smoothstep(-.011-aaA.y,.006,sillA);
         if(!ironA)diffuseColor.rgb*=1.-.386*lipA*(1.-smoothstep(.011,.089+aaA.y,sillA));
         vec3 opticalA=(pictureA||ashlarA)?vec3(.073,.095,.117):aptMap*.63;
         #ifdef CITY_INTERIOR
           opticalA=nxOutside(opticalA);
         #endif
         float amountA=1.-smoothstep(.095,.342,distA);
         if(coverA*amountA>.001){
            float address=aptSite*.0371;
            float household=fract((ijA.y+1.)*.6981+floor(ijA.x/(2.+modernA))*.3273+address);
            float phase=fract(dot(ijA,vec2(.6371,.3477))+address*.7378);
            float family=fract(household*(3.57+household*5.17));
            float windowId=fract(phase*(4.437+family)+(fixedA?.5:sideA)*modernA*.389);
            vec2 keyA=vec2(windowId,family);
            vec3 rayA=normalize(aptP-cameraPosition);
            float normalA=clamp(-dot(nA,rayA),.12,1.);
            vec2 slopeA=vec2(dot(rayA,tA),rayA.y)/normalA;
            vec2 pitchA=vec2(pictureA?3.635:2.343+.779*modernA,3.106);
            vec2 meterA=qA*pitchA,pxA=aaA*pitchA,openingA=spanA*pitchA;
            vec3 backA=cwRoom(meterA,slopeA,openingA*.5,pxA,keyA,false);
            vec3 filteredA=backA+vec3(.046,.044,.042)*family;
            if(distA<.11)backA=mix(cwFurnish(backA,meterA,slopeA,openingA,pxA,keyA,modernA),
                                     filteredA,smoothstep(.059,.11,distA));
            else backA=filteredA;
            // Project an opposite elevation with a continuous roofline
            // across the entire façade. Thin rolled panes bow at the edges.
            vec2 flexA=qA/spanA;
            slopeA+=flexA*(1.-4.*flexA.yx*flexA.yx)*(.012+.019*windowId);
            float streetA=16.+seedA*12.;
            vec2 hitA=siteA+streetA*slopeA;
            float blockA=fract(floor(hitA.x/18.)*.618+seedA);
            float aboveA=smoothstep(.13+.402*blockA,.27+.421*blockA,rayA.y);
            vec2 otherA=abs(fract(hitA*vec2(.367,.302))-.5);
            vec2 paneA=1.-smoothstep(vec2(.227),vec2(.322),otherA);
            vec3 facingA=mix(vec3(.166,.137,.112),vec3(.057,.079,.1),
                                  mix(paneA.x*paneA.y,.34,smoothstep(.036,.105,distA)));
            vec3 skyA=mix(vec3(.911,1.04,1.218),vec3(.229,.447,.773),sqrt(max(.0,rayA.y)));
            vec3 skyline=mix(facingA,skyA,aboveA);
            #ifdef CITY_INTERIOR
              skyline=nxOutside(skyline);
            #endif
            #ifdef CITY_VIEW_GLASS
            if(viewStrength>.0&&distA<.094&&abs(slopeA.y)<1.2&&length(aptP-cameraPosition)<83.){
              vec3 outA=nA+tA*slopeA.x+vec3(0.,slopeA.y,0.);
              float fadeA=(1.-smoothstep(.057,.094,distA))*(1.-smoothstep(.91,1.2,abs(slopeA.y)))*
                          (1.-smoothstep(59.,83.,length(aptP-cameraPosition)));
              skyline=mix(skyline,viewReflect(aptP,nA,outA,streetA,skyline),fadeA);
            }
            #endif
            float glare=1.-normalA;
            float border=smoothstep(.0,.057+distA*.35,frameA);
            float glintA=(.087+.617*glare*glare*glare)*(.623+.831*windowId);
            #ifdef CITY_INTERIOR
              backA=nxInterior(backA,qA/spanA+.5,gridA,aptSite,.0,aaA,glintA);
            #endif
            vec3 image=backA*(.568+.486*seedA)+skyline*glintA*vec3(.919,.989,1.07);
            opticalA=mix(opticalA,image*(.537+.463*border),amountA*(ironA?.839:.946));
         }
         // Unlike the adjacent stone, the room does not brighten when
         // the sun strikes the façade. Keep its own low interior light.
         float maskA=coverA*(1.-smoothstep(.24,.67,distA));
         diffuseColor.rgb=mix(diffuseColor.rgb,opticalA*.142,maskA);
       `).replace('#include <opaque_fragment>',`
         outgoingLight+=opticalA*maskA*.855;
         #ifdef CITY_INTERIOR
           // Keep the same tenants after the detailed parallax room
           // fades. Below one pixel, integrate both leaves of a sash.
           if(nxCycle.x>.0&&amountA<1.){
              vec2 centre=vec2(ironA||ashlarA||pictureA?.5:.50521,ironA?.529297:westA?.490234:.536458);
              vec2 frame=spanA;
              if(pictureA)frame=vec2(.567,.562);
              else if(modernA>.5)frame.x*=2.;
              vec2 opening=nxOpening(gridA+.5-centre,frame,aaA);
              vec3 lamp=nxTenancy(gridA,aptSite,.0,aaA);
              outgoingLight+=lamp*(.694*(1.-amountA)*opening.x*opening.y);
           }
         #endif
         #include <opaque_fragment>
       `)
       window.CityWindowRoom(k,s)
       if(!k.eco)k.viewGlass?.bind(s)
       k.night?.emission(s)
     }
 }
 // Filtered roof samples follow a reflected ray on the 2.8125 m ground
 // grid. Distances along the face normal keep window courses stationary
 // across neighbouring panes while the observer moves along a block.
 const localGlass=`
 #define CITY_LOCAL_GLASS
 uniform sampler2D mirrorRoofs;
 uniform vec4 mirrorGrid;
 uniform vec3 mirrorSun;
 #ifdef MIRROR_GRADE
   uniform sampler2D mirrorGrade;
   uniform vec4 mirrorGradeGrid;
 #endif
 float mirrorHash(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1089,.1123,.1167));
   a+=dot(a,a.yzx+22.46);
   return fract((a.x+a.y)*a.z);
 }
 vec3 mirrorVista(vec3 site,vec3 n,vec2 slope,vec3 before,vec3 sky,float mixIn){
   float distanceToCamera=distance(site,cameraPosition);
   // Grazing rays need a longer in-plane step. Keep their samples
   // within the same city block instead of stretching it sideways.
   float lateral=abs(slope.x);
   float reach=(1.-smoothstep(106.,219.,distanceToCamera))*
      (1.-smoothstep(2.82,5.43,lateral))*(1.-smoothstep(6.,11.,abs(slope.y)));
   if(reach<.001||dot(n.xz,n.xz)<.35)return before;
   vec2 tangent=vec2(n.z,-n.x);
   float base=0.;
   #ifdef MIRROR_GRADE
     vec2 localPos=(site.xz+n.xz*1.8-mirrorGradeGrid.xy)*mirrorGradeGrid.zw;
     if(localPos.x>.001&&localPos.x<.332&&localPos.y>.001&&localPos.y<.999)
       base=textureLod(mirrorGrade,localPos+vec2(1./3.,0.),0.).a*100.;
   #else
     // No terrain sample available, fade down-facing rays into the
     // caller's existing street approximation.
     reach*=smoothstep(-.285,-.016,slope.y);
   #endif
   float level=max(.0,site.y-base);
   #ifndef VEHICLE_GLOSS
   // A car's curved panels supply their own changing normals. World-locked
   // mullion widths would make a fixed crease flick across moving paint.
   vec2 uvPane=vec2(dot(site.xz,tangent),level);
   float close=1.-smoothstep(32.,128.,distanceToCamera);
   // Rolled sheets are slightly bowed towards the centre. Keep this
   // subtle on sashes, whose own shader already perturbs its rays.
   vec2 sheet=fract(uvPane/vec2(1.526,3.96))-.5;
   vec2 bow=sheet*(1.-sheet.yx*sheet.yx*4.);
   slope+=bow*(.016*close);
   #endif
   vec2 origin=(site.xz-mirrorGrid.xy)*mirrorGrid.zw;
   vec2 line=(n.xz+tangent*slope.x)*mirrorGrid.zw;
   vec2 dims=vec2(textureSize(mirrorRoofs,0));
   float occupancy=0.;
   #ifdef CITY_VIEW_GLASS
     float projected=0.;
   #endif
   vec3 image=vec3(0.);
   float blur=.014+.00036*distanceToCamera+.0065*lateral;
   #ifdef VEHICLE_GLOSS
     blur=max(blur,.47*VEHICLE_GLOSS);
   #endif
   float sunSide=clamp(dot(-n,mirrorSun),0.,1.);
   float foot=level/max(.001,-slope.y);
   float fall=smoothstep(.001,.044,-slope.y);
   for(int j=0;j<11;j++){
     float f=float(j),b=max(0.,f-5.);
     float depth=7.75+5.17*f+b*b*b*.861;
     if(f>6.&&site.y+slope.y*depth>530.)break;
     if(fall>.999&&depth>foot+1.23)break;
     vec2 pix=(origin+line*depth)*dims-.5;
     if(any(lessThan(pix,vec2(0.)))||any(greaterThanEqual(pix,dims-1.)))break;
     ivec2 cell0=ivec2(floor(pix));
     vec2 fr=fract(pix);
     vec4 weight=vec4(1.-fr.x,fr.x,1.-fr.x,fr.x)*vec4(1.-fr.y,1.-fr.y,fr.y,fr.y);
     vec4 roofs=vec4(texelFetch(mirrorRoofs,cell0,0).r,
            texelFetch(mirrorRoofs,cell0+ivec2(1,0),0).r,
            texelFetch(mirrorRoofs,cell0+ivec2(0,1),0).r,
            texelFetch(mirrorRoofs,cell0+ivec2(1,1),0).r);
     vec4 top=600.*roofs*roofs;
     // Filter visibility rather than height to avoid turning roof edges
     // into sloping peaks. Composite separate planes to preserve parallax.
     vec4 mask=weight*smoothstep(-blur,blur,(top-site.y)/depth-slope.y)*step(vec4(1.5),top);
     float coverage=dot(mask,vec4(1.));
     if(coverage<.007)continue;
     float crest=dot(mask,top)/coverage;
     vec2 worldUV=vec2(dot(site.xz,tangent),site.y)+slope*depth;
     float across=dot(site.xz,n.xz)+depth;
     float high=smoothstep(46.,128.,crest-base);
     float lotWidth=18.15;
     float block=floor(worldUV.x/lotWidth);
     vec2 key=vec2(block,floor(across/13.));
     float tint=mirrorHash(key),era=mirrorHash(key+13.);
     float cool=smoothstep(.53,.88,high+.46*era);
     // Keep the pane grid tied to the lot. The filtered roof height
     // changes across a reflected ray. Using it for pitch magnified small
     // height changes into whole windows of movement far from the origin.
     // Height still determines the glazing, openings and spandrels.
     vec2 pitch=vec2(mix(2.41,1.53,era)+.32*tint,3.11+1.037*era);
     float height=worldUV.y-base;
     vec2 cell=vec2(worldUV.x-block*lotWidth,height-.94)/pitch;
     vec2 edge=.5-abs(fract(cell)-.5);
     float aa=clamp(.019+.00067*distanceToCamera+.00134*depth+.0063*length(slope),.028,.392);
     #ifdef VEHICLE_GLOSS
       // One pixel can cross a complete reflected window on a fender.
       // Integrate the opening over that projected angle before blending.
       aa=max(aa,min(.421,.417*VEHICLE_GLOSS*depth/pitch.x));
     #endif
     vec2 opening=mix(vec2(.21,.158),vec2(.042,.117),cool);
     vec2 pane=smoothstep(opening-aa,opening+aa,edge);
     float windowArea=pane.x*pane.y;
     float shade=mirrorHash(floor(cell)+vec2(block*13.,5.));
     float suite=mirrorHash(vec2(floor(cell.x*.31)+block*4.,floor(cell.y)));
     float lintel=1.-smoothstep(.017,.053+aa,edge.y);
     float sunHeight=smoothstep(4.,27.+34.*era,height);
     vec3 daylight=vec3(.34,.409,.482)+vec3(.395,.408,.435)*sunHeight;
     daylight+=vec3(1.49,1.34,1.094)*sunSide*smoothstep(.16,.57,sunHeight+.16*tint);
     vec3 surface=mix(vec3(.147,.076,.057),vec3(.807,.696,.566),tint);
     surface=mix(surface,vec3(.49,.545,.59),cool*.83);
     vec3 paneLight=mix(vec3(.018,.025,.032),vec3(.066,.114,.173),cool);
     paneLight*=.53+.38*shade+.49*suite;
     float dimmer=smoothstep(.54,.866,shade*.45+suite*.69);
     float screen=smoothstep(.85-aa,.96+aa,fract(cell.y)+.61*dimmer);
     paneLight+=mix(vec3(.242,.198,.142),vec3(.17,.195,.213),tint)*screen*dimmer;
     float crown=1.-smoothstep(.11,.63+aa,abs(crest-worldUV.y-.34));
     float mullion=1.-smoothstep(.008,.036+aa,abs(edge.x-.5));
     float fins=1.-smoothstep(.02,.094+aa,abs(fract(.25*cell.x)-.54));
     vec3 facade=surface*(1.-.337*lintel+.192*fins);
     facade=mix(facade,paneLight,windowArea);
     facade+=vec3(.11,.107,.096)*(mullion*windowArea+.96*crown);
     facade*=daylight*(.677+.35*smoothstep(.036,.32,fract(worldUV.x/lotWidth)));
     // Lower shop windows sit in a darker plinth, with occasional
     // warm display lighting under the fascia rather than a solid base.
     float shop=1.-smoothstep(3.64,5.06,height);
     vec3 storefront=vec3(.033,.041,.05)+surface*daylight*.31*(1.-pane.x);
     float strip=1.-smoothstep(.08,.29+aa,abs(height-3.26));
     storefront+=vec3(.697,.396,.18)*strip*(.042+.937*suite*suite)*pane.x;
     facade=mix(facade,storefront,shop);
     facade=mix(facade,vec3(.407,.462,.495),smoothstep(59.,221.,depth)*.62);
     float alpha=(1.-occupancy)*coverage;
     image+=facade*alpha;
     #ifdef CITY_VIEW_GLASS
       projected+=alpha*depth;
     #endif
     occupancy+=alpha;
     if(occupancy>.992)break;
   }
   #if defined(CW_STREET_SKY) && defined(NY_SKY_AVAILABLE)
     if(occupancy<.99){
       vec3 ray=n+vec3(tangent.x*slope.x,slope.y,tangent.y*slope.x);
       vec3 field=nySky(normalize(ray),sky,2.46+distanceToCamera*.011);
       // The uncoated street glazing has a softer highlight than a
       // mirrored commercial tower. Keep the clouds in that highlight.
       sky=mix(sky,field,.784)*vec3(1.034,1.,.936);
     }
   #endif
   image+=sky*(1.-occupancy);
   #ifdef MIRROR_GRADE
     if(fall>.001){
       float d=min(96.,foot);
       vec2 p=site.xz+(n.xz+tangent*slope.x)*d;
       vec2 flags=fract(p/1.62);
       float joint=min(.5-abs(flags.x-.5),.5-abs(flags.y-.5));
       float mark=1.-smoothstep(.003,.043,joint);
       vec3 sidewalk=vec3(.197,.197,.185)*(.62+.38*sunSide);
       sidewalk*=1.-.19*mark*(1.-smoothstep(2.,12.,d));
       vec3 bed=mix(sidewalk,vec3(.048,.056,.063),smoothstep(3.6,7.8,d));
       image=mix(image,bed,fall*(1.-occupancy));
     }
   #endif
   #ifdef CITY_VIEW_GLASS
     if(treeOrigin.z>.5&&distanceToCamera<51.&&level<26.){
       vec3 path=n+vec3(tangent.x*slope.x,slope.y,tangent.y*slope.x);
       float limit=occupancy>.63?projected/max(.001,occupancy):92.;
       float gain=.81*(1.-smoothstep(27.,51.,distanceToCamera))*(1.-smoothstep(18.,26.,level));
       image=leafReturn(site,path,limit,image,gain);
     }
     if(viewStrength>.001&&distanceToCamera<88.&&occupancy>.62){
       vec3 direction=n+vec3(tangent.x*slope.x,slope.y,tangent.y*slope.x);
       vec3 recovered=viewReflect(site,n,direction,projected/max(.001,occupancy),image);
       image=mix(image,recovered,(1.-smoothstep(47.,88.,distanceToCamera))*smoothstep(.62,.97,occupancy));
     }
   #endif
   #ifdef CW_STOREFRONT
     // At eye level, retain the lower treeline and parked vehicles
     // painted in the shop atlas beneath the reflected opposite lots.
     float street=1.-smoothstep(.014,.316,abs(slope.y));
     float horizon=.64+.36*smoothstep(.036,.218,abs(slope.y));
     return mix(before,image,reach*mixIn*horizon)*(1.+.227*street);
   #endif
   return mix(before,image,reach*mixIn);
 }
 `
 window.CityLocalGlass=function(k,s){
   if(k.eco||!k.roofField?.tex)return
   s.uniforms.mirrorRoofs={value:k.roofField.tex}
   s.uniforms.mirrorGrid={value:k.roofField.grid}
   const dir=k.sun?.position&&k.sun.target?.position?
      k.sun.position.clone().sub(k.sun.target.position).normalize():new k.T.Vector3(-.37,.76,.547)
   s.uniforms.mirrorSun={value:dir}
   s.fragmentShader=localGlass+s.fragmentShader
   k.viewGlass?.bind(s)
   const grade=k.roofField.reflected
   if(grade?.tex){
     s.uniforms.mirrorGrade={value:grade.tex}
     s.uniforms.mirrorGradeGrid={value:grade.grid}
     s.fragmentShader='#define MIRROR_GRADE\n'+s.fragmentShader
   }
   if(s.uniforms.atlasMap)s.fragmentShader='#define CW_STOREFRONT\n'+s.fragmentShader
   // The primary wall shader samples the HDR sky in cwVista already.
   if(!s.uniforms.cwSchedule){
     s.fragmentShader='#define CW_STREET_SKY\n'+s.fragmentShader
     k.skyProbe?.(s)
   }
 }
 // All six Park Avenue elevations share one GPU program. The district has
 // already counted each level and bay. The UVs now index the actual
 // panel instead of wrapping every eight floors on a painted curtain.
 const officeGrid='varying vec2 paGrid; varying vec3 paSite; varying vec3 paFace;\n'
 const officeField=`
 uniform float paKind;
 float paRand(vec2 cell){
   vec3 v=fract(cell.xyx*vec3(.0867,.1427,.1263));
   v+=dot(v,v.zxy+29.16);
   return fract((v.y+v.z)*v.x);
 }
 // Box-filtered, periodic channels. For example a one-inch joint on
 // the opposite tower converges to its coverage instead of sparkling.
 float paBand(float phase,float span,float width){
   float w=max(.00012,width);
   vec2 ends=phase+.5*vec2(-w,w)+.5*span;
   vec2 u=floor(ends)*span+min(fract(ends),span);
   return clamp((u.y-u.x)/w,0.,1.);
 }
 void paCurtain(inout vec3 paint,out vec3 optical){
   bool seagram=paKind==5.,lever=paKind==0.,circle=paKind==6.,metal=paKind<1.5||seagram||circle;
   vec2 pitch=metal?vec2(1.528,4.025):vec2(2.71,3.828);
   if(lever)pitch=vec2(1.48,3.853);
   if(paKind==1.)pitch=vec2(1.58,4.21);
   if(circle)pitch=vec2(1.48,3.617);
   vec2 id=floor(paGrid),q=fract(paGrid);
   vec2 center=vec2(.5,seagram?.346:lever?.513:circle?.442:paKind==1.?.555:.531);
   vec2 span=circle?vec2(.977,.737):seagram?vec2(.921,.675):lever?vec2(.945,.596):paKind==1.?vec2(.929,.749):
                            vec2(paKind==2.?.584:paKind==3.?.674:.741,.675);
   vec2 px=max(vec2(.00008),fwidth(paGrid));
   float area=paBand(paGrid.x-center.x,span.x,px.x)*paBand(paGrid.y-center.y,span.y,px.y);
   vec3 n=normalize(paFace);
   vec3 incident=paSite-cameraPosition;
   float range=max(.001,length(incident));
   incident/=range;
   float normalCos=clamp(-dot(incident,n),.025,1.);
   vec3 t=vec3(n.z,0.,-n.x);
   vec2 ray=vec2(dot(incident,t),incident.y)/normalCos;
   float address=round(dot(paSite.xz,n.xz)*.071);
   float floorSeed=paRand(vec2(address,id.y));
   float office=paRand(vec2(floor((id.x+3.*floorSeed)/5.),id.y+address));
   float unit=paRand(id+vec2(address,.63));
   float footprint=max(px.x,px.y);
   float visible=1.-smoothstep(.22,1.12,footprint);
   float detail=(1.-smoothstep(57.,173.,range))*(1.-smoothstep(.084,.375,footprint));
   vec2 jamb=span*.5-abs(q-center);
   float outX=1.-smoothstep(.0,.034+px.x,abs(jamb.x));
   float outY=1.-smoothstep(.0,.021+px.y,abs(jamb.y));
   float reveal=max(outX,outY)*visible;
   float slot=paBand(paGrid.x,metal?.024:.011,px.x);
   float bed=paBand(paGrid.y-.015,.019,px.y);
   float sill=paBand(paGrid.y-center.y+.5*span.y+.016,.017,px.y);
   vec3 body;
   if(metal){
      body=circle?vec3(.156,.173,.193):lever?vec3(.164,.313,.316):seagram?vec3(.038,.035,.032):vec3(.061,.052,.044);
      body*=.897+.13*floorSeed+.067*unit;
      body*=1.-.41*bed-.218*slot-.36*reveal;
      // The opaque spandrel and the outer nosing have different gloss.
      body+=sill*(lever?vec3(.267,.348,.352):vec3(.051,.055,.061));
   }else{
      body=paKind==2.?vec3(.515,.45,.352):paKind==3.?vec3(.554,.431,.302):vec3(.439,.407,.362);
      float course=paBand(paGrid.y*7.,.019,px.y*7.);
      float drip=1.-smoothstep(.04,.39,abs(q.y-center.y+span.y*.5+.008));
      body*=1.-.106*course-.116*slot-.18*drip-.34*reveal;
      body+=.172*sill;
   }
   vec3 room=seagram?vec3(.038,.028,.023):lever?vec3(.018,.044,.044):vec3(.021,.025,.028);
   vec3 horizon=lever?vec3(.213,.36,.395):seagram?vec3(.177,.149,.136):vec3(.222,.234,.262);
   vec3 gleam=vec3(0.);
   if(visible>.001&&area>.002){
     vec2 st=(q-center)*pitch;
     vec2 size=pitch*span;
     float warm=paRand(vec2(floor((id.x+2.)/8.)+address,id.y));
     vec3 tint=seagram?vec3(1.,.327,.066):mix(vec3(.79,.927,1.),vec3(1.,.732,.482),warm);
     float on=seagram?.53+.47*smoothstep(.18,.735,office):.084+.916*smoothstep(.527,.84,office*.719+.323*unit);
     room*=.54+.75*office;
     if(ray.y>.015&&detail>.001){
       // Intersect the suspended ceiling plane behind the clear band.
       // It continues through neighbouring lights. The bronze tower's
       // illuminated coffers read as continuous luminous strips below.
       float depth=max(.0,(size.y*.5-st.y+.025)/ray.y);
       float fall=smoothstep(.08,.43,depth)*(1.-(seagram?smoothstep(5.93,6.23,depth):smoothstep(4.6,8.45,depth)));
       if(fall>.001){
         float x=paGrid.x+ray.x*depth/pitch.x;
         float z=depth/(seagram?1.509:1.26);
         float w=min(.39,px.x*(1.+depth/range)+.014*depth);
         float beam=paBand(x,.072,w);
         float crossbar=paBand(z,.052,w);
         float seam=max(beam,crossbar);
         float fixture=seagram?paBand(x-.5,.865,w)*paBand(z-.5,.838,w):
                  paBand(x*.5-.5,.796,w)*paBand(z*.5-.37,.129,w);
         float horizonFade=1./(1.+depth*.21);
         vec3 ceiling=tint*((.043+.074*on)*(1.-.72*seam)+fixture*(seagram?.539:1.32)*on);
         room=mix(room,ceiling*horizonFade,fall*detail);
       }
     }
     // The Seagram shades have just three positions. Correlate adjacent
     // occupants within the same suite, without repeating rows or floors.
     float closed=office*.423+unit*.577;
     float drop=seagram?(closed<.55?0.:closed<.772?.50:1.):lever?
                        (closed<.412?0.:closed<.624?.247:closed<.792?.613:1.):
                        smoothstep(.42,.86,closed);
     vec2 behind=st+ray*.089;
     float y=behind.y+(drop-.5)*size.y;
     float hem=.009+.48*px.y*pitch.y;
     float shade=smoothstep(-hem,hem,y)*step(.002,drop);
     float weave=paBand(y/.048,.132,px.y*pitch.y/.048);
     vec3 slat=lever?vec3(.096,.161,.144):seagram?vec3(.151,.116,.089):vec3(.219,.19,.145);
     slat*=.74+.39*unit-.32*weave-.35*(1.-smoothstep(.023,.073+hem,y));
     room=mix(room,slat,shade);
     float shadeEdge=min(jamb.x*pitch.x,jamb.y*pitch.y);
     room*=.438+.562*smoothstep(.016,.221+footprint,shadeEdge);
     vec2 bend=(q-.5)*(1.-4.*(q.yx-.5)*(q.yx-.5));
     vec2 slope=ray+detail*(.038*bend+.007*(unit-.5));
     vec3 sky=mix(vec3(.911,1.008,1.19),vec3(.202,.375,.686),sqrt(max(.0,incident.y)));
     vec2 uv=vec2(dot(paSite,t),paSite.y)+slope*46.;
     float block=paRand(vec2(floor(uv.x/32.),address));
     float roof=53.+132.*block;
     vec2 frame=abs(fract(uv/vec2(2.44,3.96))-.5);
     vec2 aperture=1.-smoothstep(vec2(.224),vec2(.408),frame);
     vec3 opposite=mix(vec3(.208,.149,.115),vec3(.386,.407,.429),block);
     opposite*=1.-.828*aperture.x*aperture.y;
     vec3 reflected=mix(opposite,sky,smoothstep(roof-.5,roof+.5,uv.y));
     #ifdef CITY_LOCAL_GLASS
       reflected=mirrorVista(paSite,n,slope,reflected,sky,.917);
     #endif
     float glancing=1.-normalCos;
     float fresnel=(circle?.491:lever?.313:seagram?.174:.213)+(circle?.42:.621)*glancing*glancing*glancing;
     vec3 coating=circle?vec3(.794,.819,.889):lever?vec3(.585,.896,.952):seagram?vec3(.927,.788,.673):vec3(.82,.91,1.);
     #ifdef CITY_INTERIOR
       reflected=nxOutside(reflected);
       room=nxInterior(room,(q-center)/span+.5,paGrid,address,1.,px,.0);
       if(seagram)room*=mix(vec3(1.),vec3(1.167,.823,.483),nxCycle.x);
     #endif
     gleam=mix(room,reflected*coating,fresnel);
   }
   vec3 average=seagram?vec3(.074,.062,.058):lever?vec3(.067,.125,.141):vec3(.076,.089,.091);
   #ifdef CITY_INTERIOR
     average=nxOutside(average)+nxTenancy(paGrid,address,1.,px)*.54;
     horizon=nxOutside(horizon);
   #endif
   optical=area*mix(.81*average+.19*horizon,mix(gleam,average,.073),visible);
   if(circle)optical+=(1.-area)*vec3(.061,.063,.069);
   paint=body*(1.-area)+.047*optical;
 }
 `
 window.CityParkCurtain=function(k,kind){
   const T=k.T
   const m=new T.MeshLambertMaterial({color:0xffffff})
   m.name=kind===6?'1 CPW · mirror wall':'Park Avenue · '+['Lever glass','Copper glass','Stone piers','Buff piers','Precast panels','Bronze glass'][kind]
   m.customProgramCacheKey=()=>k.eco?'Park Avenue glazing eco':k.roofField?'Park Avenue glazing local':'Park Avenue glazing base'
   m.onBeforeCompile=s=>{
     s.uniforms.paKind={value:kind}
     s.vertexShader=officeGrid+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       paGrid=uv*8.;
       paSite=(modelMatrix*vec4(position,1.)).xyz;
       paFace=mat3(modelMatrix)*normal;
     `)
     s.fragmentShader=officeGrid+officeField+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 paLuminance;
       paCurtain(diffuseColor.rgb,paLuminance);
     `).replace('#include <opaque_fragment>',`
       outgoingLight+=paLuminance;
       #include <opaque_fragment>
     `)
     window.CityLocalGlass(k,s,true)
     k.night?.emission(s)
   }
   return m
 }
 // Transparent entrance doors and sidelights share the street probe.
 // Back-facing panes stay clear when looking out toward the plaza.
 window.CityParkLobby=function(k,cool,fan=false){
   const T=k.T,m=new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,
                     side:T.DoubleSide,opacity:.276,forceSinglePass:true})
   m.name=fan?'270 Park · inclined glass':cool?'Lever House · lobby plate':'Seagram · lobby plate'
   m.customProgramCacheKey=()=>k.eco?'Park Avenue entry eco':k.roofField?'Park Avenue entry local':'Park Avenue entry base'
   m.onBeforeCompile=s=>{
     s.uniforms.paCool={value:cool?1:0}
     s.uniforms.paFan={value:fan?1:0}
     const v='varying vec3 paSite; varying vec3 paFace;\n'
     s.vertexShader=v+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       paSite=(modelMatrix*vec4(position,1.)).xyz;
       paFace=mat3(modelMatrix)*normal;
     `)
     s.fragmentShader=v+'uniform float paCool,paFan;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 Npa=normalize(paFace)*(gl_FrontFacing?1.:-1.);
       vec3 Vpa=normalize(paSite-cameraPosition);
       float incidence=clamp(-dot(Vpa,Npa),.012,1.);
       float edge=1.-incidence;
       vec2 tilt=vec2(dot(Vpa.xz,vec2(Npa.z,-Npa.x)),Vpa.y)/incidence;
       float incline=abs(Npa.y);
       if(paFan>.5){
          // The closed office lobby is viewed through a single skin.
          // Sloped upper panels look into the opposite tower and street.
          if(!gl_FrontFacing)discard;
          vec3 ray=reflect(Vpa,Npa);
          Npa=normalize(vec3(Npa.x,0.,Npa.z));
          tilt=vec2(dot(ray.xz,vec2(Npa.z,-Npa.x)),ray.y)/max(.067,dot(ray,Npa));
       }
       float here=dot(paSite.xz,vec2(Npa.z,-Npa.x));
       tilt.x+=.0027*sin(3.2*here+.457*paSite.y);
       vec3 skyPA=mix(vec3(.762,.894,1.127),vec3(.168,.299,.577),sqrt(max(.0,Vpa.y)));
       vec2 across=vec2(here,paSite.y-15.4)+tilt*46.;
       vec2 pane=abs(fract(across/vec2(2.16,3.77))-.5);
       float light=smoothstep(.011,.18,Vpa.y);
       float frame=max(smoothstep(.19,.284,pane.x),smoothstep(.217,.364,pane.y));
       vec3 view=mix(vec3(.054,.069,.08),vec3(.338,.293,.26),frame)*(.362+.638*light);
       view=mix(view,skyPA,smoothstep(.59,.79,Vpa.y));
       #ifdef CITY_LOCAL_GLASS
         view=mirrorVista(paSite,Npa,tilt,view,skyPA,.973);
       #endif
       float fpa=edge*edge*edge;
       #ifdef CITY_INTERIOR
         view=nxOutside(view);
       #endif
       float outward=gl_FrontFacing?1.:.54;
       vec3 tint=mix(vec3(.857,.813,.78),vec3(.763,.936,.928),paCool);
       outgoingLight=view*tint*(.843+.16*fpa)+vec3(.01,.013,.016);
       diffuseColor.a=outward*(.299+.496*fpa);
       if(paFan>.5){
          float overhang=smoothstep(.031,.164,incline);
          outgoingLight*=vec3(.927,.948,1.)+overhang*vec3(.154,.123,.067);
          diffuseColor.a=min(.934,.39+.289*overhang+.366*fpa);
       }
       #include <opaque_fragment>`)
     window.CityLocalGlass(k,s,true)
     k.night?.emission(s)
   }
   return m
 }
 const vary=`
 varying vec4 cwSite;
 varying vec4 cwCourse;
 varying vec4 cwCell;
 varying vec4 cwPaint;
 varying vec4 cwCut;
 varying vec4 cwScene;
 varying vec4 cwOptics;
 flat varying vec4 cwUnit;
 `
 // Compile the same sparse LPC exceptions as the 3D street fronts. Since
 // only a 16-bit ID is available here, also constrain by width and district.
 function lpcShader(){
   const list=window.CityStyle?.elevations
   if(!list?.length)return ''
   const match=list.map(e=>'if(seed=='+(e.bin%65536)+'.&&kind=='+e.type+'.&&abs(width-'+e.w+')<.045'+
     (e.pediment?'&&normal.z>.95':'')+'){bays='+e.n+'.;spec.x='+e.ratio+';finish=-'+
      (e.arc+(e.center?4:e.attic?8:e.hotel||e.factory?12:e.badger?16:0))+'.;'+(e.type===4?'spec.yz=vec2(.147,.875);':'')+
      (e.levels?'if('+(e.tier?'abs(height-'+e.tier+')<.06':'lower>0.')+'){floors='+(e.levels+1)+'.;'+(e.drop?'lower=-'+e.drop+';':'')+'}':'')+'}').join('\n')
   return 'if(front==2.&&(abs(position.z-885.)<161.||abs(position.z+2570.)<85.)){'+match+'}'
 }
 const vertex=vary+`
 attribute vec4 profile;
 attribute vec4 style;
 uniform vec3 cwPalette[32];
 uniform vec4 cwSchedule[10];
 void boroughSchedule(){
   float kind=clamp(floor(profile.x+.5),0.,9.);
   float width=max(.01,profile.y),height=max(.01,profile.z);
   float floors=max(1.,floor(profile.w+.5));
   float lower=style.w<.01?0.:min(height,max(.25,style.w));
   float seed=floor(style.x+.5);
   float tint=clamp(floor(style.y+.5),0.,31.);
   float front=floor(style.z+.5);
   // One source edge may be split into five quads around a usable
   // doorway. Decode its fixed grid origin once, before interpolation.
   float packedUnit=floor(fract(style.y)*524288.+.5);
   float firstFloor=floor(packedUnit/1024.);
   cwUnit=vec4(mod(packedUnit,1024.),firstFloor>=192.?firstFloor-256.:firstFloor,0.,0.);
   vec4 spec=cwSchedule[int(kind)];
   float moduleWidth=spec.w*(1.+(mod(seed,7.)-3.)*.022)*(front==1.?1.14:1.);
   float bays=max(1.,floor(width/moduleWidth+.5));
   if(kind==6.&&mod(seed,3.)==0.)spec.x=.956;
   float finish=mod(seed+3.*tint,8.);
   /* LPC schedules */
   float floorHeight=max(.18,(height-lower)/max(1.,floors-1.));
   cwSite=vec4(uv,seed,front);
   cwCourse=vec4(kind,width,height,lower);
   cwCell=vec4(width/bays,floorHeight,bays,floors);
   cwPaint=vec4(cwPalette[int(kind==7.&&tint<11.?28.+mod(tint,4.):tint)],tint);
   // A common elevation survives plate, footprint and UV boundaries.
   vec3 site=(modelMatrix*vec4(position,1.)).xyz;
   cwCut=vec4(spec.xyz,dot(site.xz,vec2(normal.z,-normal.x)));
   // A ground-plan party flag can extend above a much lower neighbour.
   // Identify only documented exceptions by both the reduced BIN and
   // their footprint. The threshold is measured above the local base.
   if(kind==7.&&site.z>1200.&&site.z<2450.){
     if(seed==41215.&&abs(site.x-281.)<20.&&abs(site.z-1352.)<14.){
       // Beekman Residences sit between Temple Court and 113 Nassau.
       cwUnit.zw=vec2(1.,normal.z<0.?46.2:102.5);
     }else if(seed==42284.&&abs(site.x+68.)<16.&&abs(site.z-1220.)<12.){
       cwUnit.zw=vec2(2.,68.1);   // 45 Park Place above 120 Church
     }else if(seed==27126.&&abs(site.x-59.)<22.&&abs(site.z-1485.)<22.){
       cwUnit.zw=vec2(3.,130.4);  // Church Street hotel above 195 Broadway
     }else if(seed==16978.&&abs(site.x-335.)<35.&&abs(site.z-2406.)<38.){
       cwUnit.zw=vec2(4.,18.9);   // One State Street Plaza above 7 State
     }
   }
   // BINs are reduced to 16 bits in geometry.js. Restrict the exceptions
   // to the Seaport blocks in case an unrelated property shares a seed.
   if(kind==7.&&site.x>540.&&site.x<860.&&site.z>1470.&&site.z<1950.){
     if(seed==17834.)finish=0.; // 180 Maiden Lane
     if(seed==17836.)finish=4.; // 88 Pine
     if(seed==18122.)finish=3.; // 199 Water
     if(seed==18097.)finish=2.; // 175 Water
     if(seed==41681.)finish=5.;
     if(seed==18123.)finish=6.;
   }
   cwScene=vec4(site,finish);
   vec4 optics=vec4(.87,.925,.984,.155);
   if(kind==7.){
     optics=finish<.5?vec4(.385,.753,.815,.323):
            finish<1.5?vec4(.702,.81,.88,.245):
            finish<2.5?vec4(.918,.745,.616,.205):
            finish<3.5?vec4(.438,.643,.779,.303):
            finish<4.5?vec4(.676,.782,.835,.201):
            finish<5.5?vec4(.665,.785,.827,.254):
            finish<6.5?vec4(.817,.893,.95,.185):vec4(.822,.682,.539,.259);
   }else if(kind==6.||kind==4.){
     optics=mod(seed,5.)==1.?vec4(.947,.778,.63,.151):
       mod(seed,2.)==0.?vec4(.631,.855,.907,.183):vec4(.756,.828,.918,.165);
     if(kind==6.)optics.w*=1.17;
   }
   cwOptics=optics;
   if(cwUnit.z==1.)cwOptics=vec4(.595,.711,.784,.233);
   if(cwUnit.z==2.)cwOptics=vec4(.471,.794,.776,.364);
   if(cwUnit.z==3.)cwOptics=vec4(.393,.485,.546,.192);
 }
 `
 const fragment=vary+scans+`
 uniform sampler2D cwField;
 uniform vec3 cwSun;
 float cwNoise(vec2 k){
   vec3 q=fract(vec3(k.xyx)*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 // Approximate fractional coverage of a stroke in one pixel. Keeps
 // one-inch mullions legible as windows shrink to a handful of pixels.
 float cwBand(float centre,float halfSize,float px){
    return clamp((halfSize-abs(centre))/px+.5,0.,min(1.,2.*halfSize/px));
 }
 float cwCover(vec2 p,vec2 halfSize,vec2 px){
   return cwBand(p.x,halfSize.x,px.x)*cwBand(p.y,halfSize.y,px.y);
 }
 float cwRepeat(float x,float pitch,float stroke,float px){
   float l=(fract(x/pitch+.5)-.5)*pitch;
   return mix(cwBand(l,stroke,px),min(1.,2.*stroke/pitch),smoothstep(.42,1.25,px/pitch));
 }
 float cwOpening(vec2 p,vec2 extent,float arch,vec2 px){
   float cap=arch*(1.-sqrt(max(0.,1.-p.x*p.x/max(.000001,extent.x*extent.x))));
   return cwCover(p+vec2(0.,cap*.5),extent-vec2(0.,cap*.5),px);
 }
 // Two planes of virtual neighbours. Along the river side of the Seaport
 // the first plane is low, exposing the more distant horizon to view.
 vec3 cwVista(vec2 slope,vec3 N,vec3 V,float seed,vec2 ripple,vec2 pixel){
   vec3 ray=reflect(-V,N);
   float high=max(ray.y,0.);
   float skyK=sqrt(smoothstep(-.05,.87,high));
   vec3 sky=mix(vec3(1.08,1.284,1.48),vec3(.153,.351,.788),skyK);
   #ifdef NY_SKY_AVAILABLE
     sky=nySky(ray,sky,2.05+2.13*smoothstep(.025,.33,max(pixel.x,pixel.y)));
   #endif
   float glow=clamp(dot(ray,cwSun),0.,1.);
   sky+=vec3(1.,.911,.81)*(.39*pow(glow,8.)+3.62*pow(glow,206.));
   vec2 local=vec2(dot(cwScene.xz,vec2(N.z,-N.x)),cwScene.y);
   float river=smoothstep(560.,751.,cwScene.x)*smoothstep(.27,.74,ray.x)
              *(1.-smoothstep(150.,491.,abs(cwScene.z-1770.)));
   vec2 dir=slope+ripple;
   float reach=18.+mod(seed,14.)+57.*river;
   vec2 pos=local-dir*reach;
   float along=pos.x/(14.+mod(seed,19.))+.37;
   float idcw=cwNoise(vec2(floor(along),seed*.008));
   float off=abs(fract(along)-.5);
   float roof=(18.+idcw*idcw*69.+mod(seed,13.))*(1.-.76*river);
   float stepBack=smoothstep(.19,.23,off)*.117+smoothstep(.345,.378,off)*.212;
   float edge=pos.y-roof*(1.-stepBack)-3.*cwBand(off,.099,.04);
   float blur=.51+pixel.y*.67+abs(dir.x)*.35;
   vec3 wall=mix(vec3(.161,.101,.076),vec3(.499,.454,.421),idcw);
   vec2 ports=fract(pos/vec2(1.84+idcw*.51,3.7));
   float glass=cwCover(ports-.5,vec2(.31,.36),vec2(.079,.061)+pixel*.48);
   wall=mix(wall,vec3(.052,.087,.116),glass);
   wall*=(.69+.35*N.x)*(.64+.39*smoothstep(1.,37.,pos.y));
   vec2 distant=local-dir*(110.+390.*river);
   float cluster=distant.x/32.;
   float tower=cwNoise(vec2(floor(cluster),332.));
   float peak=42.+tower*tower*125.-step(.34,abs(fract(cluster)-.5))*19.;
   float skyMask=smoothstep(-3.-blur,4.+blur,distant.y-peak);
   vec3 tint=mix(vec3(.126,.182,.226),vec3(.418,.468,.523),tower);
   #ifndef CW_ECO
     tint*=1.-.175*cwRepeat(distant.y,3.96,.51,blur*1.65);
     wall*=1.+.138*cwBand(off,.39,.067)-.22*cwBand(edge,.72,blur);
   #endif
   vec3 skyline=mix(tint,sky,max(skyMask,smoothstep(.19,.715,high)));
   vec3 view=mix(wall,skyline,smoothstep(-blur,blur,edge));
   view=mix(view,sky,smoothstep(.49,.86,high));
   vec3 original=mix(vec3(.082,.095,.103),view,smoothstep(-.6,2.,pos.y));
   #ifdef CITY_LOCAL_GLASS
     return mirrorVista(cwScene.xyz,N,-dir,original,sky,.925);
   #else
     return original;
   #endif
 }
 void boroughWall(vec3 N,vec3 V,out vec3 paint,out vec3 light,out vec2 bump){
   float kind=floor(cwCourse.x+.5),w=cwCourse.y,h=cwCourse.z,lower=cwCourse.w;
   float seed=floor(cwSite.z+.5),front=floor(cwSite.w+.5);
   float tone=floor(cwPaint.w+.5),floors=floor(cwCell.w+.5);
   vec2 p=cwSite.xy;
   vec2 px=clamp(fwidth(p),vec2(.005),vec2(24.));
   float detail=1.-smoothstep(.068,.34,max(px.x,px.y));
   float bay=max(.01,cwCell.x),fh=cwCell.y;
   vec3 T=vec3(N.z,0.,-N.x);
   float facing=clamp(dot(N,V),.0,1.);
   vec2 slope=vec2(dot(V,T),V.y)/max(.13,facing);
   float sunward=max(0.,dot(N,cwSun));
   vec2 sunOffset=vec2(dot(cwSun,T),cwSun.y)/max(.26,sunward);
   vec3 base=cwPaint.rgb;
   vec4 masonry=texture2D(cwField,p/vec2(4.944,4.352));
   vec4 patina=texture2D(cwField,p/vec2(18.42,27.11)+vec2(fract(seed*.019),fract(seed*.021)));
   float streak=texture2D(cwField,p/vec2(2.39,18.33)).a;
   float salt=smoothstep(.41,.89,.73*patina.b+.37*streak);
   float variation=1.+(masonry.a-.5)*.17+(masonry.b-.5)*.13+(patina.b-.5)*.2-.16*salt;
   float groundFilm=lower>.01?1.-smoothstep(.02,.74+.25*patina.b,p.y):0.;
   float u=min(p.x,w-p.x);
   float above=h-p.y;
   bool ground=lower>.01&&(p.y<lower||floors<1.5);
   bool curtain=kind==7.;
   float finish=floor(cwScene.w+.5);
   bool continuous=curtain&&(finish==0.||finish==3.);
   bool enamel=curtain&&(finish==4.||finish==6.);
   bool fins=curtain&&(finish==1.||finish==5.);
   bool strip=kind==6.&&cwCut.x>.92;
   bool office=kind==4.||kind==6.||curtain;
   bool loft=kind==0.||kind==3.;
   bool domestic=kind==1.||kind==2.||kind==5.;
   bool classical=kind==8.||kind==2.;
   // Madison House, 15 E 30th. The projected podium footprint meets a
   // lot line, but the tower above is glazed on all sides. Keep the
   // surveyed base intact, including the metal screen at service level.
   bool madisonGlass=curtain&&seed==41903.&&abs(cwScene.x+213.)<39.&&abs(cwScene.z+2910.)<46.;
   bool exposed=cwUnit.z>0.&&lower+fh*floor((p.y-lower)/fh)>=cwUnit.w;
   bool party=(front<.5&&!exposed&&!(madisonGlass&&p.y>=lower+3.*fh))||w<1.09;
   bool brick=tone<15.5&&!curtain&&kind!=6.;
   if(finish==-10.&&floors<=2.){base=vec3(.334,.098,.06);brick=true;}
   bool solid=kind==1.||kind==2.||kind==8.;
   float row=ground?-1.:floor((p.y-lower)/fh);
   float story=ground?lower:fh;
   float y=ground?p.y:p.y-lower-row*fh;
   float tint=fract(seed*.0275);
   float vintage=mod(seed,5.);
   float idx=floor(p.x/bay);
   float x=p.x-(idx+.5)*bay;
   // A shared floor style and a distinct suite across every recessed
   // part of a long facade. Keep geometric idx local to the opening.
   float bayID=idx+cwUnit.x,floorID=row+cwUnit.y;
   vec2 key=vec2(bayID,floorID)+vec2(seed*.017,mod(seed,101.));
   float rnd=cwNoise(key),r2=cwNoise(key.yx+82.);
   float bayStyle=cwNoise(vec2(bayID,mod(seed,607.)));
   float floorStyle=cwNoise(vec2(floorID,mod(seed,503.)));
   light=vec3(0.);
   // Pigment stays in linear reflectance. Relief around individual
   // apertures and pilasters is applied on top of each backing wall.
   paint=base*variation;
   if(brick){
     paint*=1.+(masonry.r-.5)*.58;
     vec3 pointing=mix(vec3(.149,.127,.103),base,.19)*(1.+.18*(patina.a-.5));
     paint=mix(paint,pointing,masonry.g*.86);
   }else if(!curtain&&!strip){
     float lines=story/max(1.,floor(story*2.3+.5));
     float joints=cwRepeat(y,lines,.009,px.y);
     float upright=cwRepeat(p.x+mod(floor(y/lines),2.)*.54,1.08,.007,px.x);
     paint*=1.-.28*max(joints,upright)*detail;
   }
   float surf=brick?1.:curtain||kind==6.||kind==3.||tone>27.5?0.:2.;
   cwSurface(vec2(cwCut.w,cwScene.y),mod(mod(seed,103.),16.),surf,base*variation,paint,bump);
   if(p.y<0.){paint=vec3(.145,.137,.123)*variation*.61;bump=vec2(0.);return;}
   if(party){
     if(curtain||kind==6.){
       // Blank lot lines remain solid. Use coursed rainscreen panels
       // instead of extrapolating the neighbouring glass or lobby.
       float panel=cwRepeat(p.x,1.42,.015,px.x);
       float rail=cwRepeat(p.y,1.13,.017,px.y);
       float vertical=cwRepeat(p.x,5.68,.062,px.x);
       vec3 screen=mix(base,vec3(.379,.371,.348),.62);
       paint=screen*(.98-.34*max(panel,rail)-.19*vertical-.26*groundFilm)*variation;
       if(curtain&&w>3.&&h>43.){
         // Opaque insulated backpans at a blind return share the main
         // façade's slab levels and coating, with no view through them.
         float slab=cwBand(y-.176*story,.115*story,px.y);
         float cap=cwRepeat(p.x,bay,.051,px.x);
         float frame=max(cap,cwBand(y-.289*story,.046,px.y));
         vec3 tone=mix(screen,vec3(.121,.167,.198),.687);
         paint=mix(paint,tone*(.93+.114*bayStyle-.203*slab-.15*rail),.932);
         paint*=.88+.12*variation-.253*frame;
         light=cwOptics.rgb*(.035+.087*max(.0,-V.y))*(1.-.62*frame-.27*slab);
         #ifdef CITY_INTERIOR
           light=nxOutside(light);
         #endif
       }
       if(seed==41170.&&abs(cwScene.x-745.)<30.&&abs(cwScene.z-1730.)<22.){
         // 161 Front St. Opaque geometric graphic on the exposed walls.
         float d=p.x+.42*p.y;
         float f=p.x-.67*p.y;
         float slant=max(cwRepeat(d,21.,.47,px.x+.42*px.y),cwRepeat(f,33.,.38,px.x+.67*px.y));
         float cut=abs(fract(d/21.)-.5);
         paint*=vec3(1.081,1.116,1.144)*(.96+.23*step(.14,cut)-.53*slant);
       }
       return;
     }
     float patched=smoothstep(.46,.56,patina.b*.8+.25*masonry.b);
     float dirt=smoothstep(.51,.91,.61*patina.b+.35*streak);
     float flash=1.-smoothstep(.03,.43,above);
     paint*=vec3(.78,.752,.71)*(1.-.2*patched-.31*dirt-.28*groundFilm);
     paint*=1.-.17*cwRepeat(p.x,6.4,.078,px.x);
     // Remnants of an older adjoining volume and the weather-darkened
     // former roof line. Keep party walls solid and unglazed.
     float seam=p.y-(lower+fh*floor((floors-1.)*(.31+.47*tint)));
     float chase=cwBand(seam-.056,.088,px.y)*step(8.,h);
     paint*=1.+.124*(1.-smoothstep(-.16,.16,seam))-.34*chase;
     paint=mix(paint,vec3(.143,.132,.128),flash*.66);
     #ifndef CW_ECO
     if(detail>0.&&w>3.6&&h>3.7){
       // Exposed pockets in a former floor band and areas of mismatched
       // repointing stay in the masonry. They are not false openings.
       float angle=fract(tint*73.39);
       float attic=seam-.73-.34*tint;
       float ledge=step(8.,h)*cwBand(attic,.053,px.y);
       float returnEdge=(.21+.43*angle)*w;
       float scar=p.x-returnEdge;
       float repairArea=step(attic,0.)*step(scar,0.);
       float eroded=smoothstep(.291,.77,.53*masonry.b+.54*patina.b+.18*streak);
       paint=mix(paint,mix(paint*vec3(.74,.793,.873),vec3(.323,.281,.214),.17+.27*tint),repairArea*eroded*.74*detail);
       float returnScar=step(attic,0.)*cwBand(scar,.064,px.x);
       paint*=1.-detail*(.36*returnScar+.48*ledge*step(scar,0.));
       float packet=fract(p.x/.638+.343)-.5;
       float beam=cwBand(packet*.638,.077,px.x)*cwBand(seam+.123,.063,px.y);
       if(brick){
         float run=fract(p.x/3.51+angle)-.5;
         float level=mod(p.y-lower+.42,fh)-.42;
         vec2 delta=vec2(run*3.51,level-.142);
         float plate=cwCover(delta,vec2(.124,.163),px);
         float stud=cwCover(delta,vec2(.035,.031),px);
         float oxide=cwBand(delta.x,.079,px.x)*(1.-smoothstep(.137,.482,abs(delta.y)));
         float use=step(.18,angle)*step(.27,p.y)*step(.19,above);
         paint*=1.-oxide*use*detail*vec3(.167,.286,.281);
         paint=mix(paint,vec3(.051,.043,.034)+.091*stud,plate*use*detail);
       }
       paint*=1.-.55*beam*detail*step(8.,h);
     }
     #endif
     return;
   }
   if(cwUnit.z==2.&&floorID>=23.){
     // The upper part of 45 Park Place is still open concrete. An
     // inset row of columns shifts behind the perimeter slab and torn,
     // sun-faded safety mesh. There are no occupied windows here.
     float pitch=(w-1.1)/max(1.,floor((w-1.1)/5.98+.5));
     float sx=p.x-.55,dx=sx-pitch*floor(.5+sx/pitch);
     float edge=cwBand(dx,.398,px.x);
     float roundness=clamp(dx*2.39,-1.,1.);
     float curved=max(0.,sunward*sqrt(max(.0,1.-roundness*roundness))+roundness*dot(T,cwSun));
     float slab=cwRepeat(y,fh,.216,px.y);
     float plank=cwRepeat(y-.228,fh,.048,px.y);
     vec2 recess=p-slope*2.76;
     float inner=cwRepeat(recess.x-.55,pitch,.384,px.x);
     float soffit=cwRepeat(recess.y-lower,fh,.348,px.y);
     float side=smoothstep(.41,1.28,abs(slope.x));
     vec3 concrete=vec3(.391,.369,.338)*(.78+.31*variation);
     vec3 voidColor=concrete*(.049+.087*side+.138*inner+.113*soffit);
     float core=1.-smoothstep(.225,.248,abs(recess.x/w-.47));
     voidColor=mix(voidColor,concrete*(.159+.019*floorStyle),core*.69);
     paint=mix(voidColor,concrete*(.548+.347*curved-.16*roundness*roundness),edge);
     float post=cwRepeat(p.x-.58,pitch*.5,.026,px.x);
     float rail=cwBand(y-1.174,.035,px.y);
     float guard=cwBand(y-.702,.488,px.y);
     float cloth=cwBand(y-.714,.429,px.y)*smoothstep(.19,.45,.35*floorStyle+.67*bayStyle);
     paint=mix(paint,vec3(.407,.154,.062)*(.688+.32*masonry.b),cloth*.54);
     paint=mix(paint,vec3(.271,.236,.188),max(rail,guard*post));
     paint=mix(paint,concrete*(.903+.142*floorStyle-.147*plank),slab);
     bump*=.15+slab*.42;
     return;
   }
   vec3 surround=mix(base,vec3(.586,.497,.392),brick?.74:.18);
   if(kind==3.&&tone>27.5)surround=mix(base,vec3(.51,.467,.413),.12);
   if(kind==4.&&tone<15.5)surround=mix(surround,base,.49);
   if(kind==5.)surround=mix(base,vec3(.38,.337,.258),.45);
   if(kind==6.)surround=mix(base,vec3(.361,.354,.334),.38);
   bool bronze=curtain?(finish==2.||finish==7.):mod(seed,5.)==1.;
   vec3 metal=bronze?vec3(.141,.10,.069):vec3(.093,.122,.138);
   if(curtain)metal=enamel?vec3(.504,.505,.478):fins?vec3(.249,.257,.264):metal;
   vec3 timber=mix(vec3(.031,.029,.026),vec3(.239,.224,.196),step(.61,tint));
   vec3 sash=office?metal:timber;
   vec3 trim=surround*variation;
   float end=bay*.5-abs(x);
   float course=cwBand(y-.035,.035,px.y);
   float pierW=loft?.155:kind==4.?.25:.127;
   float pier=cwBand(end,pierW,px.x);
   bool topFloor=h-p.y<=fh+.004&&row>=floors-2.;
   bool shop=ground&&!domestic&&kind!=9.&&kind!=8.;
   bool lobby=ground&&(kind==8.||idx==mod(seed,max(1.,floor(cwCell.z+.5))));
   bool portal=ground&&(shop||lobby||kind==9.);
   float sill=cwCut.y*story,head=cwCut.z*story;
   float spanX=bay*cwCut.x;
   if(!ground&&finish==-5.&&idx!=1.){spanX*=.846;head-=.18;}
   if(!ground&&finish==-20.&&row<.5)spanX=bay*.974;
   if(ground){
     sill=portal?(lobby?.025:.205):story*.245;
     head=story*(portal?.793:.795);
     spanX=bay*(portal?.811:.52);
   }
   spanX=max(.16,min(spanX,bay-.044));
   float spanY=max(.12,head-sill);
   vec2 size=vec2(spanX,spanY),halfSize=size*.5;
   vec2 at=vec2(x,y-.5*(sill+head));
   // Arcades vary by building and storey. Beam and sill extents remain
   // consistent with the nearby architectural geometry.
   float bow=0.;
   if((topFloor||ground||vintage==1.)&&(classical||loft||kind==4.)){
     bow=min(.42*spanX,.3*spanY)*(kind==8.?.96:kind==3.?.75:.44);
   }
   if(ground&&kind==9.)bow=0.;
   if(!ground&&finish<0.){
     float arc=mod(-finish-1.,4.)+1.;
     bow=min(.47*spanX,.33*spanY)*(arc==1.?1.:arc==2.?.36:arc==4.?.15:0.);
     if(finish==-10.&&floors<=2.)bow=0.;
     if(finish==-20.)bow=topFloor?.46*spanX:row<.5?0.:.085*spanX;
     else if(finish<=-13.&&row!=floors-3.)bow=0.;
   }
   float relief=curtain?.034:strip?.10:kind==8.?.36:loft?.187:.20;
   if(ground)relief=portal?.27:.24;
   vec2 inset=clamp(slope*relief,-size,size);
   float upright=0.;
   float rise=smoothstep(6.,86.,cwScene.y);
   float service=0.;
   if(curtain){
     float rhythm=finish==4.?5.:finish==3.?6.:3.+mod(seed,3.);
     float column=cwRepeat(p.x,bay*rhythm,enamel?.254:fins?.127:.061,px.x);
     upright=max(column,1.-smoothstep(.03,.31,u));
     float primary=cwBand(end,.049,px.x);
     float join=cwBand(end-.073,.018,px.x);
     paint=metal*mix(.49,.99,variation)*(1.+.38*primary-.35*join);
     if(!ground){
       float reveal=cwBand(y-.098*story,.086,px.y);
       paint*=1.-.32*reveal+.29*upright;
       // A recessed return behind the metal at the slab edge.
       float seam=cwBand(y-.046,.036,px.y);
       paint*=1.-.47*seam;
       service=step(38.,cwScene.y)*step(16.,fh*floors)*
          (1.-step(1.,mod(floorID+mod(seed,9.),18.+mod(seed,6.))));
     }
   }else if(kind==9.){
     paint*=1.-.33*cwBand(y-.28*story,.09,px.y);
     paint*=1.-.27*cwBand(end-.111,.03,px.x);
   }else if(!ground){
     float strong=mod(idx,2.+mod(seed,3.))==0.?1.:.0;
     float order=kind==3.?1.:kind==4.?.86:kind==8.?.88:kind==6.?.57:kind==0.?.43:.15;
     float edge=cwBand(end,.032,px.x);
     float flute=cwBand(end-pierW*.68,.02,px.x);
     float belt=cwBand(y-.112,.112,px.y);
     if(kind==4.){
       float heavy=max(pier,cwBand(x,spanX*.55,px.x)*.18);
       float spandrel=(1.-cwBand(end,.236*bay,px.x))*.81;
       if(vintage<=2.){paint=mix(paint,metal,spandrel);bump*=1.-spandrel;}
       paint=mix(paint,trim*1.18,heavy*.68);
       float band=cwBand(y-sill+.14,.079,px.y);
       paint*=1.-.23*band-.21*spandrel*cwRepeat(x,.17,.037,px.x);
       if(vintage>2.)paint*=1.-.22*cwBand(end-.34,.066,px.x);
       float shaft=cwRepeat(p.x,bay*(3.+mod(seed,4.)),.396,px.x);
       paint*=.892+.237*shaft+.11*smoothstep(0.,.613,end);
     }else if(kind==6.){
       paint=mix(paint,metal,.6*belt);
       if(strip)paint*=1.-.33*cwBand(y-.1*story,.157,px.y);
       float brow=cwBand(y-.156*story,.124,px.y);
       paint*=1.+.152*brow-.236*cwBand(y-.049*story,.082,px.y);
       if(!strip)paint*=.87+.24*cwRepeat(p.x,bay*(3.+mod(seed,3.)),.416,px.x);
     }
     paint=mix(paint,trim*(.95+.13*strong),pier*order);
     paint*=1.+order*(.18*flute-.28*edge-.12*cwBand(end-pierW,.029,px.x));
     paint=mix(paint,trim*1.154,belt*(1.-.93*pier)*order);
     bump*=1.-max(pier,belt)*order;
     paint*=1.-(.24+.28*order)*course;
     float recess=cwBand(x,.5*spanX+.069,px.x)*cwBand(y-sill+.14,.161,px.y);
     paint*=1.-.29*recess;
     float shoulder=cwBand(end,pierW*1.41,px.x)*cwBand(y-.25,.087,px.y);
     float capital=cwBand(end,pierW*1.26,px.x)*cwBand(y-.39,.074,px.y);
     paint*=1.+order*(.25*shoulder-.204*capital);
     if(classical){
       float plinth=cwBand(y-.081,.091,px.y);
       paint*=1.+.169*plinth-.28*cwBand(y-.178,.039,px.y);
       if(kind==8.)paint*=1.-.22*cwBand(end-.275,.089,px.x);
     }
   }else{
     paint=mix(paint,trim,portal?.68:.24);
     if(portal)bump*=.32;
     if(portal)paint*=1.-.41*cwBand(end,.067,px.x);
     paint*=1.-.39*groundFilm;
   }
   if(!curtain&&!strip&&kind!=9.){
     float trimWidth=ground?.16:solid?.115:.072;
     float contour=cwOpening(at,halfSize+trimWidth,bow,px);
     float surroundMask=loft||classical?.8:kind==1.?.61:.35;
     paint=mix(paint,trim*.92,contour*surroundMask);
     float lip=cwBand(x,halfSize.x+.13,px.x);
     float lintel=cwBand(y-head-.095,.11,px.y)*lip;
     float stepTop=cwBand(y-head-.214,.032,px.y)*lip;
     float ledge=cwBand(y-sill+.053,.065,px.y)*lip;
     bump*=1.-max(contour,max(lintel,ledge));
     if(bow<.01){
       float shade=mix(.29,.93,cwBand(y-head-.111,.06,px.y));
       paint=mix(paint,trim*(.66+.55*shade),lintel*(solid||loft?.91:.32));
       paint*=1.+.29*stepTop;
       if(kind==1.||kind==2.||kind==4.){
         float keyStone=cwBand(x,.116,px.x)*cwBand(y-head-.128,.134,px.y);
         float tip=cwBand(y-head-.291+.176*abs(x),.057,px.y)*lip;
         paint=mix(paint,trim*1.13,keyStone*.86);
         if(solid&&vintage<2.)paint=mix(paint,trim*1.14,tip);
       }
     }else{
       float crown=cwBand(x,.106,px.x)*cwBand(y-head-.086,.172,px.y);
       paint=mix(paint,trim*1.185,crown);
     }
     paint=mix(paint,trim*1.13,ledge);
   }
   float openFace=cwOpening(at,halfSize,bow,px);
   bump*=1.-openFace;
   if(openFace>.001){
     vec2 glassAt=at-inset;
     // For a projected recess the two footprints overlap. Multiplication
     // of their coverages overthickens every frame at skyline scale.
     float clear=min(cwOpening(glassAt,halfSize-(curtain?.011:.032),bow,px),openFace);
     float bars=1.;
     if(portal)bars=lobby?2.:1.;
     else if(kind==0.)bars=3.+mod(seed,2.);
     else if(kind==3.||kind==5.)bars=2.;
     else if(kind==8.)bars=3.;
     else if(kind==4.&&vintage<2.)bars=vintage==0.?3.:2.;
     float crossBars=ground?1.:kind==0.?4.:kind==3.?3.:kind==4.?(vintage==0.?3.:vintage==4.?1.:2.):solid||kind==5.?2.:1.;
     if(!ground&&finish<=-13.){bars=finish==-14.?9.:2.;crossBars=finish==-14.?3.:2.;}
     vec2 q=glassAt+halfSize;
     float vert=cwRepeat(q.x,spanX/bars,curtain?.015:kind==4.?.022:office?.038:.026,px.x);
     float horiz=cwRepeat(q.y,spanY/crossBars,curtain?.023:kind==4.?.03:office?.048:.033,px.y);
     if(!ground&&kind==4.&&vintage==4.)horiz=max(horiz,cwBand(q.y-.733*spanY,.04,px.y));
     if(portal||kind==8.)horiz=max(horiz,cwBand(q.y-.766*spanY,.047,px.y));
     if(!ground&&kind==5.){
       // Postwar apartment ribbons often combine a picture light and a
       // narrow operable sash. Keep the configuration tied to the shaft.
       if(mod(seed,3.)>0.){
         float hand=mod(idx+seed,2.)<1.?q.x:spanX-q.x;
         vert=cwBand(hand-.342*spanX,.031,px.x);
         horiz*=1.-smoothstep(.333,.36,hand/spanX);
       }else horiz=max(horiz,cwBand(q.y-.71*spanY,.039,px.y));
     }
     float frame=max(vert,horiz),fascia=0.;
     if(curtain&&!ground){
       // CityOffices puts the transom at the same .279-storey level.
       fascia=1.-smoothstep(.279-px.y/story,.279+px.y/story,y/story);
       frame=max(frame,cwBand(y-.279*story,continuous?.018:.032,px.y));
     }
     float rear=cwCover(q-halfSize,halfSize*.93,px);
     vec3 reveal=mix(paint*.48,trim*.67,.44+.38*sign(x*slope.x));
     if(!office){
       // Occlusion along the inside of a masonry reveal. The depth of
       // the visible return depends on the viewer's position.
       vec2 dist=halfSize-abs(at);
       vec2 layer=dist/max(abs(inset),vec2(.012));
       float depth=clamp(min(layer.x,layer.y),0.,1.);
       float lip=1.-smoothstep(.008,.033+px.x,min(dist.x,dist.y));
       reveal*=mix(1.,1.094-.51*depth-.19*lip,detail);
     }
     paint=mix(paint,reveal,openFace);
     float seam=detail*cwRepeat(q.y+.019,spanY/crossBars,.009,px.y);
     paint=mix(paint,sash*variation*(.869+.841*seam),clear);
     float glazed=clear*(1.-frame);
     if(glazed>.001){
       // Small, stable bow of the glass pane, fading before it is a
       // single pixel. The metal frame remains tied to the nominal cut.
       vec2 ripple=(vec2(rnd,r2)-.5)*(.012+.024*detail);
       #ifndef CW_ECO
         vec2 st=clamp(glassAt/halfSize,-1.,1.);
         ripple+=st*(1.-st.yx*st.yx)*(.015+r2*.016)*(.33+.67*detail);
       #endif
       // Tilt the sky ray with the same bow that bends the reflected
       // buildings. The small cant between adjacent factory units stays
       // fixed to the pane as the camera passes the façade.
       vec3 optic=V;
       #ifndef CW_ECO
       if(office){
         ripple+=vec2(bayStyle-.5,floorStyle-.5)*(.008+.015*detail);
         optic=normalize(V+facing*(T*ripple.x+vec3(0.,ripple.y,0.)));
       }
       #endif
       vec3 outside=cwVista(slope,N,optic,seed,ripple,px);
       float fres=pow(1.-facing,4.);
       outside*=cwOptics.rgb;
       float reflection=portal?.134:cwOptics.w;
       vec3 back=mix(vec3(.011,.015,.019),vec3(.039,.03,.021),r2);
       float ceiling=cwBand(glassAt.y-.57*spanY-slope.y*.78,.118,px.y);
       if(office){
         float suite=cwNoise(vec2(floor(bayID/(4.+mod(seed,4.))),floorID+mod(seed,603.)));
         float shade=smoothstep(.42,.703,floorStyle*.216+suite*.533+rnd*.321);
         float blindY=q.y-.142*slope.y-spanY*(.92-.68*shade-.14*r2);
         float blind=shade*smoothstep(-px.y,px.y,blindY);
         float occupied=smoothstep(.55,.89,suite*.46+floorStyle*.35+r2*.29);
         float trans=1.-.77*blind;
         back*=.54+.48*suite+.22*floorStyle;
         vec3 fabric=mix(vec3(.129,.156,.167),vec3(.243,.201,.153),floorStyle);
         #ifndef CW_ECO
           float venetian=cwRepeat(blindY,.061,.011,px.y);
           float vertical=cwRepeat(q.x-slope.x*.142,.109,.014,px.x);
           float pattern=floorStyle>.66?venetian:floorStyle<.29?vertical:0.;
           fabric*=1.-detail*(.46*cwBand(blindY,.028,px.y)+.292*pattern);
           // The partition grid is on a second plane behind the blinds.
           float partitions=cwRepeat(p.x-slope.x*1.81,bay*3.,.145,px.x);
           float upper=smoothstep(.58,.79,(q.y-slope.y*.94)/spanY);
           float lamp=cwRepeat(p.x-slope.x*1.18,bay,.41,px.x);
           back+=vec3(.046,.049,.05)*upper*(1.-partitions)*trans;
           back+=vec3(.36,.288,.191)*ceiling*lamp*occupied*trans;
           // A second bank of fluorescent fittings on the same tenant
           // grid. It shifts behind the first when seen from the sidewalk.
           float rowLight=cwBand(glassAt.y-.57*spanY-slope.y*2.19,.076,px.y);
           float bank=cwRepeat(p.x-slope.x*2.64,bay,.52,px.x);
           back+=mix(vec3(.36,.399,.428),vec3(.62,.448,.263),floorStyle)*
                  rowLight*bank*occupied*trans*detail*(1.-partitions);
           // Between the near lamps, sight lines hit the ceiling at a
           // finite depth. Long fixture strips and recessed coffers share
           // that depth, and stay aligned across touching curtain panels.
           if(slope.y<-.06&&detail>.08){
             float planeDepth=(.5*spanY+.204-glassAt.y)/max(.073,-slope.y);
             float t=clamp(planeDepth,.03,8.);
             float tx=p.x-slope.x*t;
             float limit=1.-smoothstep(4.9,8.,t);
             float soft=clamp(max(px.x,px.y)*(.67+t*.39),.009,.33);
             float panel=cwRepeat(tx,bay*2.,.313,soft)*cwRepeat(t,2.82,.149,soft);
             float seam=max(cwRepeat(t,.628,.014,soft),cwRepeat(tx,.628,.012,soft));
             float beam=cwRepeat(tx,4.*bay,.124,soft);
             vec3 ceilingTone=mix(vec3(.726,.847,.997),vec3(1.,.751,.499),floorStyle);
             vec3 wash=vec3(.069,.064,.057)*(.35+.82*suite)*(1.-.25*seam-.53*beam);
             wash+=ceilingTone*(.056+.492*occupied)*panel;
             back+=wash*trans*limit*detail*(1.-partitions);
           }
         #endif
         back+=fabric*blind*(continuous?.574:.814);
         back+=vec3(.069,.053,.033)*occupied*trans;
         // Floors refitted together use a common film. Slight ageing
         // along an individual stack breaks the uniform specular sheet.
         float film=.816+.092*rise+.143*bayStyle+.139*(rnd-.5)+.11*(streak-.5);
         film+=.234*(suite-.5)+.14*(floorStyle-.5);
         reflection*=film;
         #ifndef CW_ECO
           // Light reaches the blind through the opening in the metal
           // frame. Project the shading edge in the actual sun direction.
           vec2 admitted=glassAt+sunOffset*min(.335,relief+.086);
           float shadeEdge=cwCover(admitted,halfSize-.017,px+.058);
           float direct=smoothstep(.0,.48,sunward)*shadeEdge;
           back*=.797+.228*direct+.311*direct*blind;
           vec2 gap=halfSize-abs(glassAt);
           float seal=1.-smoothstep(.014,.079+px.x,min(gap.x,gap.y));
           float revealShade=detail*(.454*seal+.166*frame);
           back*=1.-revealShade;
           reflection*=1.-.733*revealShade;
         #endif
         if(curtain){
           back*=1.-.81*fascia;
           reflection*=1.-fascia*(continuous?.14:enamel?.41:.28);
           if(enamel)back+=metal*fascia*.43;
           if(madisonGlass){
             float frit=cwRepeat(q.x,.121,.027,px.x)*fascia;
             back+=vec3(.131,.158,.183)*frit;
           }
         }
       }else if(portal){
         float orange=.3+bayStyle*.54;
         float rack=cwRepeat(glassAt.x-slope.x*.77,.39,.099,px.x);
         float level=cwRepeat(glassAt.y-slope.y*.72,.56,.04,px.y);
         if(kind!=9.)back=mix(back,cwRoom(glassAt,-slope,halfSize,px,vec2(floorStyle,r2),true),.733);
         back+=vec3(.092,.049,.024)*orange*(.61*rack+.72*level);
         back+=vec3(.52,.36,.164)*ceiling*.61;
       }else{
         if(domestic||loft){
           float modern=kind==5.?1.:loft?.614:.0;
           float baysPerRoom=kind==1.?2.:kind==2.?3.:2.+mod(seed,3.);
           float suite=cwNoise(vec2(floor(bayID/baysPerRoom),floorID+mod(seed,487.)));
           vec2 decor=vec2(rnd,fract(suite+floorStyle*.719));
           vec3 inside=cwRoom(glassAt,-slope,halfSize,px,decor,false);
           if(detail>.01)inside=mix(inside,cwFurnish(inside,glassAt,-slope,halfSize*2.,px,decor,modern),detail);
           back=mix(back,inside,.933);
           reflection*=.625+.273*bayStyle+.158*modern;
         }else{
           float hem=q.y-slope.y*.093-spanY*(1.1-.82*rnd);
           float roller=smoothstep(.29,.44,rnd)*smoothstep(-.01,.022+px.y,hem);
           float clothX=glassAt.x-slope.x*.094;
           float curtainEdge=smoothstep(.21,.29,abs(clothX)/spanX)*smoothstep(.57,.71,r2);
           vec3 sheer=mix(vec3(.247,.198,.149),vec3(.147,.143,.129),r2)*(.71+.56*floorStyle);
           back=mix(back,sheer,max(roller,curtainEdge)*.946);
           back+=vec3(.14,.079,.032)*step(.954,r2)*(.45+.55*rear);
         }
       }
       if(kind==9.){back*=.42;reflection=.032;back+=vec3(.062,.06,.057)*cwRepeat(q.y,.111,.021,px.y);}
       #ifdef CITY_INTERIOR
         outside=nxOutside(outside);
         if(kind==9.)back=nxOutside(back);
         else if(portal)back=nxDisplay(back,seed,office?.53:.17);
         else{
           // Keep the same tenant on both sides of a detail transition.
           // Respect opaque service spandrels on the glass towers.
           float work=office?1.:0.;
           if(cwUnit.z==1.||cwUnit.z==3.)work=.0;
           vec3 behind=nxInterior(back,q/size,vec2(bayID,floorID),seed,work,px/size,.0);
           if(cwUnit.z==2.)behind=nxOutside(back)*.58;
           if(cwUnit.z==3.)behind*=.672;
           back=mix(behind,nxOutside(back),nxCycle.x*max(.977*fascia,.889*service));
         }
       #endif
       vec3 room=back*(1.-.61*fres)+outside*(reflection+.43*fres);
       room*=.81+.197*rear;
       if(!office&&kind!=9.){
         vec2 gasket=halfSize-abs(glassAt);
         float seal=1.-smoothstep(.014,.091+px.x,min(gasket.x,gasket.y));
         float cross=max(vert,horiz);
         room*=1.-detail*(.35*seal+.24*cross);
       }
       light=room*glazed;
       paint*=1.-glazed;
       if(kind==1.&&!ground&&rnd>.755){
         float ac=cwCover(glassAt+vec2(0.,halfSize.y-.16),vec2(.346,.176),px)*detail;
         light*=1.-ac;
         paint=mix(paint,vec3(.46,.438,.39)*(.87-.46*cwRepeat(x,.07,.019,px.x)),ac);
       }
     }
   }
   if(curtain&&!ground){
     // Opaque spandrels also carry the reflected sky in a flush unitized
     // system. Filter their coverage separately from slender metal caps.
     float slab=1.-cwBand(at.y,halfSize.y,px.y);
     float jamb=1.-cwBand(x,halfSize.x,px.x);
     float lift=max(0.,-V.y);
     float exposure=mix(.145,.94,smoothstep(.0,.625,lift+.43*rise));
     vec3 glint=cwOptics.rgb*mix(vec3(.45,.527,.616),vec3(.141,.337,.719),lift);
     #ifdef CITY_INTERIOR
       glint=nxOutside(glint);
     #endif
     float power=continuous?.82:enamel?.19:fins?.62:.51;
     float outer=max(slab,jamb);
     light+=glint*(power*exposure*outer*cwOptics.w);
     float spine=upright*(enamel?.95:continuous?.29:.68);
     light*=1.-spine;
     paint=mix(paint,metal*(.82+.19*sunward),spine);
     // Service plenums, subtly recessed between full-height uprights.
     if(service>.5){
       float cut=cwBand(y-.53*story,story*.28,px.y)*(1.-upright);
       paint=mix(paint,metal*(.438-.22*cwRepeat(y,.192,.041,px.y)),cut);
       light*=1.-.49*cut;
     }
     if(cwUnit.z==1.){
       // GKV's cast concrete surrounds are much wider than the
       // intermediate glazing bars. A transfer truss above the hotel
       // carries the residential floors on the longer faces.
       float pitch=w/(w>22.?5.:3.);
       float column=cwRepeat(p.x,pitch,.329,px.x);
       float reveal=cwRepeat(p.x-.083,pitch,.327,px.x);
       float storyEdge=cwRepeat(y,fh,.151,px.y);
       float transfer=.0;
       if(w>22.&&floorID>=12.&&floorID<15.){
         float k=(floorID-12.+y/fh-1.5)*w/6.;
         float aa=px.x+px.y*w/(6.*fh);
         transfer=max(cwRepeat(p.x+k,w*.5,.531,aa),cwRepeat(p.x-k,w*.5,.531,aa));
       }
       float frameMask=max(transfer,max(storyEdge,column));
       float shadow=max(.0,reveal-column);
       vec3 stone=vec3(.526,.521,.472)*(.705+.29*variation+.049*storyEdge);
       paint=mix(paint,stone,frameMask);
       light*=1.-frameMask;
       light*=1.-.287*shadow;
     }
   }
   if(!ground&&!curtain&&!strip){
     // Projected shade on the wall below an overhanging sill. Keep the
     // frame itself bright along the upper lip.
     float castSize=(kind==5.?.083:.144)*sunOffset.y;
     float below=cwBand(y-sill+.125+.5*castSize,.5*castSize,px.y);
     float ledge=cwBand(x+sunOffset.x*.083,halfSize.x+.142,px.x);
     float under=1.-below*ledge*(.135+.41*sunward);
     paint*=under;
     if(kind==5.){
       float exhaust=cwCover(vec2(x,y-.102*story),vec2(.38,.117),px);
       if(seed>0.&&mod(idx*5.+seed,7.)<3.)
         paint=mix(paint,vec3(.192,.183,.163)*(.79-.41*cwRepeat(y,.037,.009,px.y)),exhaust);
     }
   }
   if(ground&&portal){
     float lintel=cwBand(y-.882*story,.073*story,px.y);
     if(shop){
       float display=cwBand(y-.893*story,.03,px.y)*cwBand(x,.176*bay,px.x);
       vec3 awning=vintage==1.?vec3(.064,.096,.083):vintage==4.?vec3(.135,.047,.028):metal*.44;
       paint=mix(paint,awning,lintel);
       light+=vec3(.26,.184,.11)*display*detail*step(.46,bayStyle);
     }else if(lobby){
       float handle=cwBand(abs(x)-.102,.021,px.x)*cwBand(y-1.25,.363,px.y);
       paint+=vec3(.44,.294,.127)*handle;
     }
   }
   if(!curtain&&!strip&&kind!=9.){
     float cap=clamp(fh*.105,.16,.53);
     float beam=cwBand(above-.116,.128,px.y);
     float dentils=cwRepeat(p.x,.265,.08,px.x)*cwBand(above-cap*.62,.063,px.y);
     float cornice=cwBand(above-cap*.5,.5*cap,px.y);
     float rebate=cwBand(above-cap,.076,px.y);
     float drop=clamp(sunOffset.y*.31,.16,.92);
     float canopy=cwBand(above-cap-drop*.5,.5*drop,px.y);
     paint=mix(paint,trim*(.66+.49*beam+.31*dentils),cornice);
     bump*=1.-cornice;
     light*=1.-cornice;
     paint*=(1.-.35*rebate)*(1.-(.16+.43*sunward)*canopy);
     light*=1.-.103*canopy;
   }
   #ifndef CW_ECO
     // Cast-iron landings are silhouettes at this distance. The near
     // street module builds the physical landings and switchback stairs.
     bool ladder=(kind==1.&&vintage<4.)||(kind==3.&&vintage==0.)||(kind==0.&&vintage==2.);
     if(ladder&&!ground&&front>1.5&&floors>=3.&&floors<=9.&&w>4.3&&fh<5.8){
       float bins=floor(cwCell.z+.5);
       float span=min(min(w-.66,max(3.22,bay*1.79)),5.45);
       float axis=bins>2.?((mod(bins,2.)>.1?mod(seed,2.)-.5:0.)+(bins>4.?mod(seed,3.)-1.:0.))*bay:0.;
       float ladderX=p.x-w*.5-clamp(axis,-.5*(w-span)+.17,.5*(w-span)-.17);
       float fy=y-min(.269,fh*.075);
       float rope=cwBand(ladderX,span*.5,px.x);
       float rung=cwBand(fy-.45,.47,px.y)*cwRepeat(ladderX,.163,.013,px.x);
       float guard=cwBand(fy-.91,.031,px.y)+cwBand(fy+.025,.073,px.y);
       float diag=fy/fh-(.5+ladderX/(span-.82)*(mod(row,2.)==0.?1.:-1.));
       float ds=px.y/fh+px.x/(span-.82);
       float stair=(topFloor?0.:1.)*cwBand(ladderX,.5*span-.41,px.x)*(cwBand(diag,.022,ds)+cwBand(diag-.21,.009,ds));
       float black=clamp((guard+rung)*rope+stair,0.,1.)*(1.-smoothstep(.32,1.18,max(px.x,px.y)));
       paint=mix(paint,vec3(.039,.036,.033),black);
       light*=1.-black;
     }
   #endif
   float skyAccess=mix(.76,1.,smoothstep(0.,17.,max(p.y,cwScene.y-9.)));
   #ifndef CW_ECO
   if(!curtain&&!strip){
     // Mineral staining travels down from the ends of projecting sills.
     float runoff=1.-smoothstep(.035,.184+.102*patina.b,abs(abs(x)-halfSize.x));
     float drip=(1.-smoothstep(0.,1.32,sill-y))*step(.14,sill-y);
     paint*=1.-detail*runoff*drip*(.11+.24*streak);
   }
   #endif
   paint*=skyAccess;
 }
 `
 window.CityWalls=function CityWalls(k){
   const T=k.T,map=wallField(T,k.eco)
   const surface=masonry(k,map)
   if(!k.eco&&k.shared&&k.tex&&k.rng)surface.room=roomTiles(k)
   if(k.shared)k.shared.wallScans=surface
   const colors=palette.map(c=>new T.Color(c))
   const table=rules.map((v,i)=>new T.Vector4(...v,spans[i]))
   const sun=k.sun?.position&&k.sun.target?.position?
     new T.Vector3().subVectors(k.sun.position,k.sun.target.position).normalize():
     new T.Vector3(-.395,1.18,.84).normalize()
   const m=new T.MeshLambertMaterial({color:0xffffff})
   if(k.eco)m.defines={...m.defines,CW_ECO:1}
   m.name='Manhattan / building fabric'
   m.userData.masonryReady=surface.loaded
   m.customProgramCacheKey=()=> k.eco?'Borough walls v5 eco':k.roofField?'Borough walls v5 local':'Borough walls v5'
   m.onBeforeCompile=s=>{
     Object.assign(s.uniforms,surface.uniforms,{cwPalette:{value:colors},cwSchedule:{value:table},cwSun:{value:sun}})
     s.vertexShader=vertex.replace('/* LPC schedules */',lpcShader())+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nboroughSchedule();')
     s.fragmentShader=window.CityCoating+fragment+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       vec3 cwN=normalize(normal*mat3(viewMatrix));
       vec3 cwV=normalize(vViewPosition*mat3(viewMatrix));
       vec3 cwMaterial,cwAmbient;
       vec2 cwSlope;
       vec2 swPixel=clamp(fwidth(cwSite.xy),vec2(.003),vec2(9.));
       boroughWall(cwN,cwV,cwMaterial,cwAmbient,cwSlope);
       if(abs(cwCourse.x-7.)<.1&&cwPaint.w<10.5){
         float code=floor(cwPaint.w+.5);
         // Whole-building height above the grade used by CityGeometry.
         // The default UV y resets at each of the survey's setbacks.
         float grade=code<4.5?0.:code<5.5?8.66:code<6.5?9.43:code<7.5?8.10:code<9.5?3.40:2.27;
         vec3 coated=cwAmbient;
         coatFacade(cwMaterial,coated,code,cwScene.xyz,code<3.5?cwSite.y:cwScene.y-grade,cwN,cwV,swPixel);
         #ifdef CITY_INTERIOR
           cwAmbient=mix(coated,cwAmbient,nxCycle.y);
         #else
           cwAmbient=coated;
         #endif
       }
       normal=cwSurfaceNormal(normal,cwSlope);
       diffuseColor.rgb=cwMaterial;
       totalEmissiveRadiance+=cwAmbient;`)
     CityWindowRoom(k,s)
     CityLocalGlass(k,s)
     k.skyProbe?.(s)
     k.night?.emission(s)
   }
   m.addEventListener('dispose',()=>{
     map.dispose();surface.dispose();surface.room?.dispose()
     if(k.shared?.wallScans===surface)delete k.shared.wallScans
   })
   return m
 }
})()
