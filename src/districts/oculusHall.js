// West Greenwich Street to east Church Street. All elevations are relative
// to the fixed plaza. +x follows the long axis, +z the south galleria.
;(()=>{
'use strict'
const pi=Math.PI,turn=pi/2,S=[-1,1],{sin,cos,sqrt,abs,min,max,hypot}=Math
const c=cos(.155),s=sin(.155),A=.122,U=-4.2672,L=-10.3632
const throat=5,centre=2.46,top=44.3,mid=36.6,landing=32.9,bottom=22.5
const local=(x,z)=>[x*c+(z+1.15)*s,(z+1.15)*c-x*s]
const foot=x=>{let t=(x/50.3)**2;return 17.42-7.78*t-2.41*t*t*t}
const rim=x=>throat+13.45*max(0,1-(x/landing)**2)**.81
const outside=x=>31.53*sqrt(max(0,1-(x/62)**2))
function spine(a){
 if(a>=top)return A
 if(a>mid)return U+(a-mid)*(A-U)/(top-mid)
 if(a>=landing)return U
 if(a>bottom)return L+(a-bottom)*(U-L)/(landing-bottom)
 return L
}
// Select the lower hall under the galleries by eye level. Street-level
// pedestrians on the pavement above the shops must stay on the pavement.
function walk(X,Z,eye=1.655){
 const [x,z]=local(X,Z),a=abs(x),d=abs(z)
 if(a>56.4||d>outside(a)-.3)return
 if(d<=throat){
   if(eye< -6.3&&a>landing+.25)return L
   if(a>mid&&eye< -1.8&&spine(a)+1.655-eye>1.21)return U
   if(a>53.52)return
   return spine(a)
 }
 if(eye>.51){
   if(a>=top&&a<50.3&&d<5.84)return A
   return
 }
 if(eye< -6.3||d<rim(a))return L
 return U
}
function block(X,Z,eye=1.655){
 const [x,z]=local(X,Z),a=abs(x),d=abs(z)
 if(a>60||d>36)return false
 if(eye>.51){
   if(a>51.75)return false
   if(a>50.05)return d>=1.77&&d<7.34
   if(d>=foot(a)+.45)return false
   if(a<top-.12&&d>=throat-.21)return true
   if(d>5.52||a<40)return true
 }
 if(a>56.01||d>outside(a)-.87)return eye<=.51
 if(hypot(a-44.89,d-7.18)<1.52)return true
 if(eye>.51&&hypot(a-48.57,d-4.07)<.88)return true
 if(eye< -6.3&&a>=landing+.25){
   if(a<landing+1.01&&d<throat+.24)return true
   return false
 }
 if(a>mid&&eye< -1.8&&spine(a)+1.655-eye>1.21)return a<40.85&&d<throat+.22
 const slope=a>bottom-.19&&a<landing+.21||a>mid-.2&&a<top+.19
 if(slope&&abs(d-throat)<.24)return true
 if(slope&&abs(d-centre)<.245)return true
 if(slope&&abs(d-3.74)<.148)return true
 if(eye< -6.3)return false
 if(a<landing+.21&&d>=throat-.22&&d<rim(a)+.35)return true
 if(a>landing-.25&&a<landing+.25&&d>throat-.15&&d<throat+.35)return true
 return false
}
function apron(k,outline,m){
 // The city ground is clipped separately. Overlap the inside curb by 42 cm.
 const T=k.T,shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z))),hole=[]
 for(const t of S)for(let j=-28;j<=28;j++){
    let x=t*j*49.68/28,z=t*(foot(x)-.46)
    hole.push(new T.Vector2(209.05+x*c-z*s,-35.85-x*s-z*c))
 }
 shape.holes.push(new T.Path(hole))
 const g=new T.ShapeGeometry(shape)
 k.add(g.rotateX(-turn).translate(0,.048,0),m)
}
function daylight(k,b,mirrors,steel){
 const T=k.T
 const a=b.ry-.155,u=b.x-1.15*sin(b.ry),v=b.z-1.15*cos(b.ry)
 mirrors.uniforms.hub={value:new T.Vector3(u,k.height?.(b.x,b.z)||0,v)}
 mirrors.uniforms.axis={value:new T.Vector2(cos(a),-sin(a))}
 // Keep the exterior's reflected skyline and use the reverse face of the
 // skylight to see a diffuse, faceted daylight field between the blades.
 mirrors.fragmentShader='uniform vec3 hub;uniform vec2 axis;uniform sampler2D ocPainting;\n'+mirrors.fragmentShader.replace(
   'gl_FragColor=vec4(base,1.);',`
   vec3 ctr=P-hub;
   vec2 nearPt=cameraPosition.xz-hub.xz;
   float d=dot(ctr.xz,axis);
   float offset=dot(ctr.xz,vec2(-axis.y,axis.x));
   float az=dot(nearPt,vec2(-axis.y,axis.x));
   float t=dot(nearPt,axis)/50.3;
   float zlimit=17.43-7.78*t*t-2.41*pow(abs(t),6.);
   if((cameraPosition.y<hub.y-.2 || (abs(t)<1.016 && abs(az)<max(6.,zlimit))) && cameraPosition.y<hub.y+29.){
     vec3 ray=normalize(P-cameraPosition);
     float blur=sin(dot(ray,vec3(1.2,4.4,1.9))*6.3);
     float skyFade=smoothstep(.11,.87,ray.y);
     float strip=fract((d+50.3)*.55666);
     float diffuse=.83+.23*smoothstep(0.,.69,strip)+.05*blur;
     vec3 skyCol=mix(vec3(.445,.533,.653),vec3(2.06,2.31,2.51),skyFade);
     float paneHeight=fract((ctr.y+.5)*.31);
     float back=smoothstep(.57,.62,fract(d*.38+ray.x*4.));
     vec3 street=mix(vec3(.15,.215,.27),vec3(.33,.44,.53),back);
     street+=.085*smoothstep(.85,.99,paneHeight);
     base=mix(street,skyCol,smoothstep(1.5,18.,ctr.y))*diffuse;
     if(abs(d)>50.26&&ctr.y<3.96){
       float mull=1.-smoothstep(.018,.053,abs(fract((abs(offset)-2.)*.8+.5)-.5));
       base=mix(street*.6,vec3(.42,.51,.53),max(mull,1.-smoothstep(.03,.058,abs(ctr.y-1.1))));
     }
     if(abs(offset)<2.17&&ctr.y>6.){
       vec3 zenith=mix(vec3(2.57,2.91,3.14),vec3(.521,.811,1.261),smoothstep(.31,.93,ray.y));
       base=mix(zenith,base,.116);
       base+=vec3(1.71,1.66,1.53)*smoothstep(.91,.995,dot(ray,vec3(-.266,.786,.555)));
     }
      #ifdef CITY_LIGHT_CLOCK
        float highPane=smoothstep(2.41,18.,ctr.y);
        vec3 reflected=vec3(.069,.058,.042)*(.318+back*.462+.287*diffuse);
        base*=mix(vec3(1.),mix(vec3(.31,.37,.444),vec3(.043,.061,.086),highPane),nxCycle.y);
        base+=reflected*nxCycle.x;
      #endif
   }else if(abs(d)<50.18 && abs(offset)>5.08){
      // Broad gasketed lights and a narrow ventilation band below the
      // swept steel. These read from the plaza, not through the interior.
      float u=clamp(abs(d)/50.3,0.,1.);
      float lift=29.26-17.*u*u-3.*pow(u,6.);
      vec2 st=vec2((d+50.3)*.55666,ctr.y/3.18);
      vec2 width=max(vec2(.0001),fwidth(st));
      vec2 gasket=(1.-smoothstep(vec2(.005),vec2(.011)+width*.63,abs(fract(st+.5)-.5)))*min(vec2(1.),.051/width);
      float seam=max(gasket.x,gasket.y);
      float clear=smoothstep(.18,2.37,ctr.y);
      float sill=1.-.31*(1.-clear);
      base=base*vec3(.764,.819,.841)*sill+vec3(.032,.036,.038);
      #ifdef OC_PAINT
      // The gallery wall north of the Oculus changes direction at
      // Greenwich. A reflected eye ray can cross that join, so intersect
      // the west return after the two longer runs. Keep the glass gaskets.
      if(offset< -5.&&ctr.y<10.){
         mat2 intoPlaza=mat2(.98801,.15438,-.15438,.98801);
         vec2 p=intoPlaza*vec2(d,offset)+vec2(209.05,35.85);
         vec2 delta=intoPlaza*vec2(dot(r.xz,axis),dot(r.xz,vec2(-axis.y,axis.x)));
         float incline=.23403;
         float hit=(-6.04-p.y-incline*(p.x-179.018))/min(-.14,delta.y+delta.x*incline);
         float q=p.x+delta.x*hit;
         if(q<179.018)hit=(-6.04-p.y+.0334*(p.x-179.018))/min(-.14,delta.y-delta.x*.0334);
         if(q>216.787)hit=(-14.88-p.y-.2104*(p.x-216.787))/min(-.14,delta.y+delta.x*.2104);
         q=p.x+delta.x*hit;
         float v=(ctr.y+r.y*hit-.37)/7.01;
         if(q>148.894&&q<244.978&&v>.0&&v<1.&&delta.y<-.17){
            float u=q<179.018?(q-148.894)/15.062:q<216.787?2.+(q-179.018)/12.59:5.+(q-216.787)/9.397;
            vec2 tile=vec2(mod(floor(u),4.),1.-floor(u*.25));
            vec2 atlas=(tile+clamp(vec2(fract(u),v),.012,.988))/vec2(4.,2.);
            vec3 paint=texture2D(ocPainting,atlas,.92).rgb;
            vec3 sheen=base*.27+paint*vec3(.385,.442,.498);
            #ifdef CITY_LIGHT_CLOCK
              sheen*=mix(1.,.23,nxCycle.y);
            #endif
            base=mix(base,sheen,.57+.257*fresnel);
         }
      }
      #endif
      base*=1.-.83*seam;
      float header=smoothstep(.649,.654,ctr.y/lift);
      float vent=1.-smoothstep(.013,.019,abs(ctr.y/lift-.697));
      float slats=smoothstep(.17,.2,abs(fract(st.x)-.5));
      vec3 ribPanel=vec3(.397,.424,.458)*(.857+.143*clear);
      #ifdef CITY_LIGHT_CLOCK
        ribPanel*=mix(vec3(1.),vec3(.369,.403,.481),nxCycle.y);
        float through=.44+.271*slats+.277*smoothstep(.27,.41,abs(fract(st.y)-.5));
        base+=nxCycle.x*vec3(.128,.103,.076)*through*(1.-seam)*sill;
      #endif
      base=mix(base,ribPanel,header);
      base*=1.-vent*(1.-slats)*.73;
   }
   gl_FragColor=vec4(base,1.);`)
 steel.emissive.setHex(0x424749)
}
// Each group is one side of one deck. The number selects the nearest
// category in the shared streetscape shop atlas.
const units=[
 ['Aesop',4],['BOSS',1],['Charles Tyrwhitt',1],['Cole Haan',1],['COS',1],['Banana Republic',1],
 ['Swarovski',8],['Apple',8],['Moleskine',8],['Pandora',8],['Eataly',17],['Neuhaus',3],['Calzedonia',1],['Art to Ware',1],
 ['Eye Origin',8],['Fragrance.com',4],['Beautiful Amore',4],['All Star Elite',1],['PORTABELLA',1],['Asphalt',1],
 ['BARIZI',8],['Ethan Jordan',1],['Nahualli Gallery',8],['Eye World Optical',8],['Lola Soap',4],
 ['Kate Spade New York',1],['Lady M Confections',3],['Longines',8],
 ['Industrious',8],['Gateway Newstands',0],['Sephora',4],['TUMI',1],['Sam Edelman',1],['Walgreens',4],
 ['UNIQLO',1],['Swatch',8],['Pretty Well Beauty',4],['Rebag',1],['La Maison du Chocolat',3],
 ['Stuart Weitzman',1],['POP MART',8],['& Other Stories',1],
 ['ZAGG',8],['Freedom Wine Cellar',18],['M.A.C. Cosmetics',4],["Kiehl’s Since 1851",4],['GUDSPORT',1],
 ['Under Armour',1],['DIGISO',8],['ROYCE’',3],['Watson Apparel',1],['L’OCCITANE',4],['Michele Lopriore',1],
 ['Little Asphalt',1],['Sugarfina',3],['PNC Bank',8]]
const signs=['RAIL  •  New Jersey','Fulton Center','Greenwich Street','Church Street','West Concourse','South Concourse',
 'RAIL  •  New Jersey','Fulton Center','World Trade Center','Upper Concourse','Transit Hall','Elevator']
function resources(k){
 if(k.shared.oculusInside)return k.shared.oculusInside
 const {T}=k,r=k.rng(810451)
 const phase=k.phases||(f=>f())
 const map=k.tex(1536,1024,(g,W,h)=>{
  for(let row=0;row<80;row+=12)phase(function fascia(){
   for(let i=row;i<min(row+12,80);i++){
     const x=i%4*512,y=Math.floor(i/4)*64
     g.save();g.scale(.75,.8);g.translate(x,y);g.textBaseline='middle';g.textAlign='center'
     const serif=[0,2,5,6,8,9,11,13,16].includes(i)||i>=48&&i%3!==2
     if(i<24||i>=48){
       g.fillStyle=i%4===1?'#e7e6df':'#17191c';g.fillRect(0,0,512,64)
       g.font=(serif?'normal ':'bold ')+(i===1?53:42)+'px '+(serif?'Georgia':'Arial')
       g.fillStyle=i%4===1?'#17191c':'#fffef1';g.fillText(units[i<24?i:i-24][0],256,33,482)
     }else if(i<36){
       g.fillStyle='#15191d';g.fillRect(0,0,512,64)
       g.fillStyle='#fbf8ed';g.font='bold 29px Arial'
       g.textAlign='left';g.fillText(signs[i-24],72,33,422)
       g.font='bold 48px Arial';g.fillText([24,25,28].includes(i)?'↑':i%2?'→':'←',11,29)
     }else if(i<40){
       g.fillStyle='#15191d';g.fillRect(0,0,512,64)
       g.font='bold 28px Arial'
       g.fillStyle='#fff';g.fillText('Subway',71,32)
       const set=['ACE123','RWJZ45','23ACE1','456JZR'][i-36]
       for(let j=0;j<6;j++){
         const letter=set[j]
         g.fillStyle='RW'.includes(letter)?'#f3e8bf':'#25525b';g.fillRect(134+59*j,10,44,44)
         g.fillStyle='RW'.includes(letter)?'#101216':'#fff';g.fillText(letter,156+59*j,33)
       }
     }else if(i===47){
       g.fillStyle='#13131b';g.fillRect(0,0,512,64)
       g.save();g.beginPath();g.rect(0,0,512,64);g.clip()
       g.scale(5.6,1)
       for(let j=0;j<4;j++){
         const X=[43,61,18,76][j],Y=[31,32,74,-16][j],R=[64,51,49,42][j]
         const f=g.createRadialGradient(X,Y,0,X,Y,R)
         f.addColorStop(0,'#090d19');f.addColorStop(.62,'#171a27')
         f.addColorStop(.823,['#ca3821','#8333ff','#1655e3','#c73a18'][j])
         f.addColorStop(.983,'#faefe3');f.addColorStop(1,'#761b5a')
         g.fillStyle=f;g.beginPath();g.arc(X,Y,R,0,2*pi);g.fill()
       }
       g.restore()
     }else{
       // Abstract lightboxes with a stepped white fan on deep indigo.
       let f=g.createLinearGradient(0,0,512,0)
       f.addColorStop(0,['#0e2c4d','#702921','#1d4e56','#075868'][i%4]);f.addColorStop(1,'#151c2d')
       g.fillStyle=f;g.fillRect(0,0,512,64)
       for(let t=0;t<42;t++){
         g.strokeStyle='rgba(216,244,255,'+(.16+.7*t/42)+')';g.lineWidth=2
         g.beginPath();g.moveTo(t*11.5,69);g.bezierCurveTo(256,20,194,40,450-t*9,-5);g.stroke()
       }
       g.fillStyle='white';g.font='bold 23px Arial'
       g.fillText(i%2?'WORLD  TRADE  CENTER':'W E S T F I E L D',256,33)
     }
     g.restore()
   }
  })
 },true)
 const label=new T.MeshBasicMaterial({map})
 const glass=new T.MeshStandardMaterial({color:0xa1c5ca,metalness:.13,opacity:.197,roughness:.21,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true})
 const steel=new T.MeshStandardMaterial({color:0xe7edf1,metalness:.09,roughness:.38,emissive:0x696966,side:T.DoubleSide})
 const pearl=new T.MeshStandardMaterial({color:0xefefea,emissive:0x737777,roughness:.36,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({color:0x8b9ca2,metalness:.29,roughness:.31,emissive:0x353736,side:T.DoubleSide})
 const pale=new T.MeshStandardMaterial({color:0xb9c2c3,roughness:.53,emissive:0x474d51,side:T.DoubleSide})
 const trim=new T.MeshBasicMaterial({color:0x283335,side:T.DoubleSide})
 const light=new T.MeshBasicMaterial({color:new T.Color(3,2.85,2.4),side:T.DoubleSide})
 // Bounce lighting follows the actual deck levels and the low clerestory.
 // Model the skylight wash, warmer upward lighting and shaded sockets on
 // the ribs without adding a second lighting pass or dynamic lights.
 for(const m of [pearl,steel]){
   m.customProgramCacheKey=()=> 'WTC • folded ribs 4'
   m.onBeforeCompile=q=>{
     q.vertexShader='varying vec3 ribPos;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ribPos=position;')
     q.fragmentShader='varying vec3 ribPos;\n'+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 P=ribPos-vec3(-52.757815,3.4,1497.17313);
       float x=dot(P.xz,vec2(.99542,.095598));
       float z=abs(dot(P.xz,vec2(-.095598,.99542)));
       vec3 N=inverseTransformDirection(normal,viewMatrix);
       float shade=abs(dot(N.xz,vec2(.99542,.095598)));
       float base=clamp(.5+.5*N.y,.0,1.);
       float rim=smoothstep(1.,7.,P.y);
       float cove=1.-smoothstep(0.,7.2,abs(P.y-.51));
       float bounce=smoothstep(.58,1.,cos(x*3.49768));
       float tint=smoothstep(.4,.92,sin(x*.27+P.y*.176));
       float outside=smoothstep(16.,22.,z);
       float deep=(1.-rim)*outside;
       float basement=1.-smoothstep(-4.71,-2.9,P.y);
       float occ=1.-.32*shade-.237*outside-.098*deep;
       vec3 ancillary=vec3(.092,.089,.085)*base+vec3(.153,.174,.191)*rim;
       ancillary+=vec3(.94,.71,.452)*(1.-shade)*cove*(.168+.357*bounce)*(.68+.32*tint)*(1.-outside);
       ancillary+=vec3(.342,.262,.118)*deep*smoothstep(.41,.92,base)*basement;
       vec3 coating=outgoingLight*mix(vec3(1.063,1.049,1.024),vec3(.994,.953,.91),basement);
       coating*=occ;
       float polish=pow(1.-clamp(dot(N,normalize(cameraPosition-ribPos)),0.,1.),3.);
       float wash=smoothstep(.74,.99,dot(N,normalize(vec3(.09,.68,-.71))));
       outgoingLight=coating+ancillary+vec3(.097,.114,.127)*polish+vec3(.27,.25,.225)*wash;
       #include <opaque_fragment>
     `)
   }
 }
 const floor=k.tex(256,256,(g,w,h)=>phase(function veins(){
   g.fillStyle='#ecebe7';g.fillRect(0,0,w,h)
   for(let i=0;i<1700;i++){
     g.lineWidth=r()*1.7+.11;g.strokeStyle=i%2?'#f7f9ee26':'#5049370c'
     let x=r()*435,y=r()*256
     g.beginPath();g.moveTo(x,y)
     for(let j=0;j<9;j++){x-=9;y+=r()*9-1.8;g.lineTo(x,y)}
     g.stroke()
   }
 }),true)
 floor.wrapS=floor.wrapT=T.RepeatWrapping
 const marble=new T.MeshBasicMaterial({map:floor,side:T.DoubleSide})
 marble.customProgramCacheKey=()=> 'WTC • veined travertine floor 4'
 // Reflected ribs are evaluated analytically against a curved virtual
 // ceiling. Only visible marble fragments pay the reflection cost.
 marble.onBeforeCompile=q=>{
   q.vertexShader='varying vec3 pv;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pv=position;')
   q.fragmentShader='varying vec3 pv;\n'+q.fragmentShader.replace('#include <map_fragment>',`
     const vec2 axis=vec2(.995420,.095598);
     vec2 delta=pv.xz-vec2(-52.757815,1497.17313);
     vec2 pos=vec2(dot(delta,axis),dot(delta,vec2(-axis.y,axis.x)));
     vec3 incident=normalize(pv-cameraPosition);
     vec2 line=vec2(dot(incident.xz,axis),dot(incident.xz,vec2(-axis.y,axis.x)));
     float x=abs(pos.x),z=abs(pos.y);
     vec2 st=pos/vec2(1.538,.772);
     vec2 seam=abs(fract(st+.5)-.5);
     vec2 grout=1.-smoothstep(vec2(.001),vec2(.0025)+fwidth(st),seam);
     float band=1.-smoothstep(.008,.018+fwidth(z),min(abs(z-1.24),abs(z-15.55)));
     float tile=fract(sin(dot(floor(st),vec2(14.2,7.73)))*2319.);
     float tone=texture2D(map,pos*.127).r;
     float shopDist=31.53*sqrt(max(0.,1.-pos.x*pos.x/3844.))-z;
     float hall=1.-smoothstep(.67,1.39,length(pos/vec2(34.,21.)));
     vec3 stone=mix(vec3(.204,.201,.198),vec3(.427,.456,.487),hall);
     stone*=.342+.781*tone+.067*tile;
     stone*=1.-.281*max(grout.x,grout.y)-.34*band;
     // Intersect the reflected ray with the ellipse of the lower shops.
     vec2 start=pos/vec2(62.,31.53),ray=line/vec2(62.,31.53);
     float r=max(.00001,dot(ray,ray)),b=dot(ray,start);
     float dist=(sqrt(max(0.,b*b-r*(dot(start,start)-1.)))-b)/r;
     vec2 hit=pos+line*dist;
     float angle=atan(hit.y,hit.x*.53);
     float elevation=abs(incident.y)*dist;
     float wobble=(tone-.78)*.481;
     float wave=angle*14.38+wobble;
     float ribs=smoothstep(.195,.5,abs(fract(wave)-.5))*(1.-smoothstep(.3,.98,fwidth(wave)));
     float streak=.5+.5*sin(angle*46.+wobble);
     float v=smoothstep(.21,.95,length(line));
     float glint=.36+.64*streak*streak;
     vec3 reflected=mix(vec3(.016,.019,.025),vec3(.24,.134,.06),streak);
     reflected+=vec3(1.,.78,.44)*glint*pow(.5+.5*sin(angle*195.),8.)*.32;
     float lintel=elevation+1.63*wobble;
     reflected+=vec3(.85,.81,.71)*(1.-smoothstep(.01,.361,abs(lintel-3.7)))*glint;
     reflected=mix(reflected,vec3(.22,.28,.33)+.25*ribs,smoothstep(3.76,5.74,lintel));
     reflected=mix(reflected,vec3(.61,.665,.72)+.25*ribs,smoothstep(8.,25.,elevation));
     // Approach the projected skylight once, then correct for the lower
     // crown at the curved ends. Blur the reflection on the honed stone.
     vec2 slope=line/max(.05,abs(incident.y));
     float drop=32.66-pv.y;
     float archX=clamp(abs(pos.x+slope.x*drop*.76)/50.3,0.,1.);
     vec2 sky=pos+slope*(drop-17.*archX*archX-3.*pow(archX,6.));
     float glass=1.-smoothstep(.84,3.23+fwidth(sky.y),abs(sky.y)+.78*archX);
     reflected+=vec3(.34,.43,.52)*glass*(1.-smoothstep(42.,51.,abs(sky.x)));
     float pool=1.-smoothstep(.45,4.1,abs(pos.y+pos.x*.38+1.7));
     float arch=1.-smoothstep(19.,28.,x);
     float stair=smoothstep(20.,24.,x)*(1.-smoothstep(3.5,7.5,z));
     // Direct sun through the glass spine and the raked north
     // blades. Feather where the beam meets the shaded shop soffits.
     float strip=(pos.x-.627*pos.y+2.14)*.55666;
     float beam=1.-smoothstep(.395,.52+fwidth(strip),abs(fract(strip)-.5));
     float slat=mix(beam,.803,smoothstep(.11,.71,fwidth(strip)));
     float path=pos.y+.337*pos.x+2.85;
     float sun=(1.-smoothstep(.93,2.25,abs(path)))*arch;
     float daylight=smoothstep(-17.,-7.3,pos.y)*smoothstep(-3.,6.,path)*(1.-smoothstep(12.,16.,path));
     stone+=arch*(.29*pool+sun*(.745+.276*slat)+.244*daylight*slat)*vec3(1.,.901,.747);
     float lower=1.-step(-3.,pv.y);
     float stairBase=1.-smoothstep(0.,1.52,length(max(vec2(0.),vec2(mix(36.55,22.52,lower)-x,z-5.))));
     float lift=1.-smoothstep(1.1,1.98,length(abs(pos)-vec2(44.89,7.18)));
     stone*=1.-.23*stair-.42*stairBase-.34*lift;
     stone*=.319+.681*smoothstep(.1,1.47,shopDist);
     // Gentle spill at the transoms and under the narrow clerestory.
     float distShop=shopDist-1.26;
     stone+=vec3(.164,.102,.044)*exp(-.561*distShop*distShop)*(.61+.39*streak);
     float bal=5.+13.45*pow(max(0.,1.-x*x/1082.41),.81);
     float railing=(1.-lower)*(1.-smoothstep(0.,.98,z-bal));
     stone*=1.-.34*railing;
     float under=smoothstep(-2.,2.,z-bal);
     stone*=1.-.162*under*lower;
     stone+=vec3(.23,.196,.16)*(1.-lower)*(1.-smoothstep(.193,1.61,abs(z-bal-.95)))*(.18+.82*slat);
     diffuseColor.rgb=mix(stone,reflected,.054+v*(.234+.154*lower));
     if(incident.y>0.)diffuseColor.rgb=vec3(.36,.394,.416);
   `)
 }
 for(const m of [glass,label,light,marble])m.userData.noShadow=true
 const shop=window.CityShopDepth?.(k)
 const set={glass,steel,pearl,metal,pale,trim,light,label,marble,shop}
 phase(function finishPaint(){k.shared.oculusInside=set})
 return set
}
// The ends of the spine bars and curved handrails join another member.
// Omit their hidden cap fans to keep this large batch below a second page.
function tubes(k){
 const {T}=k,geo=[],up=new T.Vector3(0,1,0),v=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion()
 return function rod(x,y,z,X,Y,Z,r,mat,n){
   const h=v.set(X-x,Y-y,Z-z).length()
   if(h<1e-5)return
   const g=geo[n]??=new T.CylinderGeometry(1,1,1,n,1,true)
   q.setFromUnitVectors(up,v.divideScalar(h))
   m.makeRotationFromQuaternion(q).scale(v.set(r,h,r)).setPosition((x+X)*.5,(y+Y)*.5,(z+Z)*.5)
   k.add(g,mat,m)
 }
}
// Soft marble reflections use the current visible visitor list. Project a
// small, inverted figure through the eye onto the actual walking surface.
// This needs neither a scene copy nor a second camera or render target.
function visitorReflections(k,gallery=null){
 const {T,walkers}=k
 if(!walkers?.active)return
 const aisle=gallery?.aisle||'oculus'
 const title=gallery?.title||(gallery?'One World':'Oculus')
 const cap=48,rows=()=>new Float32Array(cap*4)
 const state=k.shared['reflectedVisitors.'+aisle]??=(()=>{
   const feet=rows(),stride=rows(),shirt=rows(),pants=rows()
   const m=new T.ShaderMaterial({
     name:title+' · reflected visitors',
     transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
     uniforms:{feet:{value:feet},stride:{value:stride},shirt:{value:shirt},pants:{value:pants},
       gloss:{value:gallery?.gloss??(gallery?1:0)}},
     vertexShader:`
       uniform vec4 feet[${cap}],stride[${cap}],shirt[${cap}],pants[${cap}];
       attribute float slot;
       varying vec3 projected;
       varying vec3 point;
       varying vec4 stance,top,base;
       #include <common>
       #include <logdepthbuf_pars_vertex>
       void main(){
          int i=int(slot+.5);
          vec4 foot=feet[i];
          stance=stride[i];top=shirt[i];base=pants[i];
          vec2 D=foot.xz-cameraPosition.xz;
          vec2 lateral=vec2(D.y,-D.x)/max(.01,length(D));
          vec2 q=vec2(position.x*.862,uv.y*1.081);
          vec2 virtualFoot=foot.xz+lateral*q.x*foot.w;
          float rise=max(.04,cameraPosition.y-foot.y);
          float f=rise/(rise+q.y*foot.w);
          vec2 hit=mix(cameraPosition.xz,virtualFoot,f);
          point=vec3(hit.x,foot.y+.009,hit.y);
          // Perspective-correct the soft silhouette through the floor.
          projected=vec3(q,1.)*f;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
          #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
          uniform float gloss;
       varying vec3 projected;
       varying vec3 point;
       varying vec4 stance,top,base;
       #include <logdepthbuf_pars_fragment>
       float limb(vec2 p,vec2 a,vec2 b,float w){
          vec2 q=p-a,d=b-a;
          return length(q-d*clamp(dot(q,d)/max(.0001,dot(d,d)),0.,1.))-w;
       }
       void main(){
          #include <logdepthbuf_fragment>
          const vec2 axis=vec2(.995420,.095598);
          vec2 rel=point.xz-vec2(-52.757815,1497.17313);
          vec2 site=abs(vec2(dot(rel,axis),dot(rel,vec2(-axis.y,axis.x))));
          if(gloss<.01){
             if(point.y>-3.){
                float rim=5.+13.45*pow(max(0.,1.-site.x*site.x/1082.41),.81);
                if(site.y<rim+.03)discard;
             }else if(site.x>22.46&&site.y<5.05)discard;
          }
          vec2 q=projected.xy/max(.001,projected.z);
          float stepWidth=stance.x;
          float bulk=stance.y;
          float w=.065+.026*bulk;
          float tilt=stance.z;
          float shoulder=.085+.022*bulk;
          float d=limb(q,vec2(0.,.521),vec2(tilt,.789),w);
          d=min(d,limb(q,vec2(tilt,.802),vec2(tilt,.893),.044));
          d=min(d,limb(q,vec2(tilt,.893),vec2(tilt,.928),.061));
          for(int i=0;i<2;i++){
            float s=i==0?1.:-1.;
            d=min(d,limb(q,vec2(s*.044,.479),vec2(s*stepWidth,.037),.038));
            d=min(d,limb(q,vec2(tilt+s*shoulder,.765),vec2(s*(.128-stepWidth*.39),.464),.029));
          }
          float soft=.028+.092*q.y+.34*min(.18,length(fwidth(q)));
          float polish=mix(.456-.286*q.y,.744-.377*q.y,gloss);
          float alpha=(1.-smoothstep(-.034,soft,d))*stance.w*polish;
          vec3 shade=mix(base.rgb,top.rgb,smoothstep(.42,.63,q.y));
          gl_FragColor=vec4(vec3(.012,.014,.016)+shade*.429,alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
   })
   return {m,feet,stride,shirt,pants}
 })()
 const {m,feet,stride,shirt,pants}=state
 const geom=new T.InstancedBufferGeometry(),unit=new T.PlaneGeometry()
 geom.setAttribute('position',unit.attributes.position)
 geom.setAttribute('uv',unit.attributes.uv);geom.setIndex(unit.index)
 geom.setAttribute('slot',new T.InstancedBufferAttribute(Float32Array.from({length:cap},(_,i)=>i),1))
 geom.instanceCount=0
 geom.boundingSphere=gallery
    ?new T.Sphere(new T.Vector3(gallery.x,gallery.floor,gallery.z),gallery.range||34)
    :new T.Sphere(new T.Vector3(-52.757815,-3.4,1497.17313),65)
 const reflections=new T.Mesh(geom,m)
 reflections.name=title+' · reflected visitors'
 reflections.matrixAutoUpdate=false
 reflections.onBeforeRender=()=>{
    const {active,stats}=walkers,eye=k.eye
    let n=0
    if(gallery?Math.abs(eye.y-gallery.floor)<11:eye.y<13.7)for(let i=0;i<stats.drawn&&n<cap;i++){
       const person=active[i]
       if(person?.aisle!==aisle||!person.colors||eye.y-person.ground<.096)continue
       if(gallery&&Math.abs(person.ground-gallery.floor)>.18)continue
       const {x,z,d,ground,gait,dir,width,scale,colors}=person
       if(gallery?.inside&&!gallery.inside(x,z))continue
       if(d<.499||d>57)continue
       const forward=sin(dir),across=cos(dir)
       const side=((x-eye.x)*across-(z-eye.z)*forward)/d
       const j=n++*4
       feet[j]=x;feet[j+1]=ground;feet[j+2]=z;feet[j+3]=1.773*scale
       stride[j]=.049*(1-abs(side))+.162*side*cos(gait*2*pi)
       stride[j+1]=width*(1-.6*abs(side));stride[j+2]=-.032*side
       stride[j+3]=min(1,(57-d)*.1,(d-.499)*3)
       for(let c=0;c<3;c++){shirt[j+c]=colors[8+c];pants[j+c]=colors[12+c]}
    }
    geom.instanceCount=n
    m.uniformsNeedUpdate=true
 }
 k.parent.add(reflections)
}
function build(k,b,profile){
 const R=tubes(k)
 const {T,box:B,group:G,add}=k,phase=k.phases||(f=>f())
 const {glass,steel,pearl,metal,pale,trim,light,label,marble,shop}=resources(k)
 const slab=new T.PlaneGeometry(),uv=slab.attributes.uv,M=new T.Matrix4(),sc=new T.Vector3()
 function plate(id,x,y,z,w,h,a=0){
   const u=id%4/4,v=1-Math.floor(id/4)/20
   for(let j=0;j<4;j++)uv.setXY(j,u+(j%2?.995:.005)/4,v-(j<2?.022:.978)/20)
   add(slab,label,M.makeRotationY(a).scale(sc.set(w,h,1)).setPosition(x,y,z))
 }
 const pane=new T.PlaneGeometry()
 pane.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12),3))
 function retail(id,x,y,z,w,h){
   if(!shop){B(x,y+h*.5,z,w,h,.07,trim);return}
   const type=units[id][1]
   // Use the indoor specialty atlas for the books, fragrances, optical
   // frames and jewellery cases in place of street window fixtures.
   const salon=({6:28,8:21,9:28,14:29,22:24,23:29,27:28,29:21,55:30})[id]||
     (type===4?32:0)
   shop.userData.encode(pane,x,0,h,w,0,{x,w,h,j:type,salon,seed:13569+id*731,entrySide:0})
   add(pane,shop,M.makeScale(w,h,1).setPosition(x,y+h*.5,z))
 }
 function customer(x,y,z,angle,role){
   if(!k.frame||!k.parent?.userData)return
   const f=k.frame().elements,people=k.parent.userData.diners??=[]
   people.push([f[12]+x*f[0]+z*f[8],f[14]+x*f[2]+z*f[10],Math.atan2(f[8],f[10])+angle,
     f[13]+y,0,false,.157,false,role])
 }
 // The two-storey north gallery. A glazed, flush-fronted bay looks into
 // the illuminated timber room, with actual depth and sightlines at both
 // levels. The glazing forms the closed boundary of the public floor.
 const oak=new T.MeshStandardMaterial({color:0xe9b976,emissive:0x98622b,roughness:.48})
 function techFloor(y,w,lev){
   const h=lev?3.49:4.21
   B(0,y-.025,-2.64,w,.113,5.951,pearl)
   B(0,y+h-.02,-2.693,w,.18,5.721,steel)
   if(lev)B(0,y+3.811,-.081,w+.062,.919,.325,pearl)
   B(0,y+h/2,-5.45,w,.001+h,.194,oak)
   B(0,y+2.1,-5.212,w-.62,2.76,.203,pearl)
   for(const d of S){
     B(d*(w/2-.04),y+h*.5,-2.491,.144,h,5.58,pearl)
     B(d*(w/2-.29),y+1.63,-2.621,.36,2.594,4.535,oak)
     for(let j=0;j<5;j++){
       const n=y+.526+j*.453
       B(d*(w/2-.518),n,-2.63,.104,.052,4.48,pearl)
       for(let i=0;i<9;i++)B(d*(w/2-.495),n+.194,-.77-i*.469,.092,.281,.244,(i+j)%3?steel:trim)
     }
     const x=d*1.786
     for(const row of [-1.001,-3.49]){
       B(x,y+.862,row,2.201,.133,.963,oak)
       B(x,y+.078,row,1.965,.078,.716,metal)
       for(const a of S)B(x+a*.954,y+.455,row,.105,.712,.853,oak)
       for(let j=-2;j<=2;j++){
         const q=x+j*.416
         const wide=lev?j%2===0:j===0
         B(q,y+.971,row,.102,.083,.138,metal)
         B(q,y+1.089,row+.026,wide?.318:.116,wide?.213:.18,.022,trim,0,-.198)
         B(q,y+1.09,row+.043,wide?.293:.102,wide?.179:.154,.016,(j+lev)%2?steel:metal,0,-.198)
       }
     }
     for(let j=0;j<4;j++)B(x,y+h-.124,-.781-1.21*j,3.244,.028,1.101,light)
     B(d*1.237,y+1.552,.201,.021,3.098,.065,metal)
     B(d*.129,y+1.147,.271,.031,.571,.036,metal)
     B(d*(w/2-.138),y+h*.5,.179,.258,h,.403,pearl)
     plate(47,x*.918,y+2.158,-5.05,3.141,2.195)
   }
   B(0,y+1.623,.157,w-.41,3.228,.018,glass)
   B(0,y+h/2+1.525,.102,w-.297,h-3.05,.239,steel)
   B(0,y+h-.417,.237,2.513,.419,.102,trim)
   plate(7,0,y+h-.416,.297,2.424,.354)
   B(0,y+h-.078,.281,w-.407,.052,.111,light)
   if(!lev){
     B(0,y+4.907,.037,w,1.492,.418,pale)
     for(let i=-3;i<=3;i++)B(i*1.13,y+4.909,.239,.177,1.546,.301,pearl)
   }
   customer(1.637,y+.032,-2.067,.13,'clerk')
   if(!lev)customer(-1.956,y+.032,-2.764,-.33,'browse')
 }
 function display(id,y,w){
   // Slim freestanding vitrines bring the merchandise up to the glass.
   const tech=[7,42,48].includes(id),jewel=[6,9,27,35].includes(id)
   for(let dir of S){
     const x=dir*w*.269
     if(!tech){
       B(x,y+.059,.344,1.678,.121,.372,trim)
       B(x,y+.466,.404,1.799,.725,.354,jewel?trim:pale)
       B(x,y+.852,.404,1.821,.071,.396,steel)
       B(x,y+1.123,.592,1.811,.467,.016,glass)
       B(x,y+1.369,.404,1.798,.018,.383,metal)
       B(x,y+1.338,.552,1.778,.029,.052,light)
       for(const s of S)B(x+s*.888,y+1.093,.575,.022,.523,.019,metal)
       for(let j=-2;j<=2;j++){
         const q=x+j*.327,r=.087+.047*((j+id+2)%3)
         B(q,y+.929,.418,.254,.083,.226,jewel?metal:steel)
         B(q,y+.969+r*.5,.413,.119,r,.103,(j+id)%2?trim:metal)
         B(q,y+1.026,.471,.092,.053,.012,pearl)
         B(q,y+1.003+r,.415,.076,.057,.071,steel)
       }
     }else{
       for(let s of S)B(x+s*.847,y+.482,.431,.093,.724,.359,pearl)
       B(x,y+.866,.413,1.866,.094,.429,steel)
       for(let j=-2;j<=2;j++){
         const q=x+j*.347
         B(q,y+.948,.398,.068,.079,.113,metal)
         B(q,y+1.038,.437,.111,.185,.018,trim,0,-.29)
         B(q,y+1.038,.451,.094,.157,.014,(j+id)%2?steel:metal,0,-.29)
       }
     }
   }
 }
 function fabric(material){
   const v=[],idx=[]
   function face(a,b,c,d){
     const i=v.length/3;v.push(...a,...b,...c,...d)
     idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   function finish(){
     if(!idx.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);add(g,material)
   }
   return {face,finish}
 }
 const vault=fabric(pearl),ledge=fabric(pale),balcony=fabric(marble)
 function beam(a,b,y,z,r,m,dy=0){
   const w=b-a
   B((a+b)*.5,y+dy*.5,z,hypot(w,dy),r,r,m,0,0,Math.atan2(dy,w))
 }
 function along(x,z,X,Z,y,t,d,m){
   B((x+X)*.5,y,(z+Z)*.5,hypot(X-x,Z-z)+.01,t,d,m,-Math.atan2(Z-z,X-x))
 }
 function barrier(x,z,X,Z,y){
   // Low-iron laminated glass with dark green polished edges.
   const w=hypot(X-x,Z-z)
   along(x,z,X,Z,y+.539,.981,.027,glass)
   along(x,z,X,Z,y+1.025,.016,.042,trim)
   R(x,y+1.066,z,X,y+1.066,Z,.037,metal,8)
   along(x,z,X,Z,y+.093,.183,.138,steel)
   along(x,z,X,Z,y+.186,.019,.127,metal)
   const n=Math.ceil(w/1.55)
   for(let i=0;i<n;i++){
     const a=x+i*(X-x)/n,d=z+i*(Z-z)/n
     B(a,y+.602,d,.015,.812,.033,metal)
     B(a,y+.216,d,.106,.109,.063,steel)
   }
 }
 // The oval columns continue from the clerestory into two cantilevered
 // galleries. Carry a rounded section along the sweep. Shared vertices
 // across the rings keep both the highlights and the silhouettes smooth.
 function flutes(){
   const vertices=[],indices=[],segments=k.eco?8:10
   const section=[]
   for(let j=0;j<segments;j++){
     const u=cos(j*2*pi/segments),v=sin(j*2*pi/segments)
     const f=Math.pow(u**4+v**4,-.25)
     section.push([u*f,v*f])
   }
   function sweep(x,t,anchors){
     const rows=[]
     // Hermite midpoints with a chord-length limiter avoid overshooting
     // a tight elbow when the neighbouring bays shorten near each end.
     for(let j=0;j<anchors.length-1;j++){
       const a=anchors[max(0,j-1)],b=anchors[j],c=anchors[j+1],d=anchors[min(j+2,anchors.length-1)]
       rows.push(b)
       const chord=hypot(c[0]-b[0],c[1]-b[1])
       const p=chord/(chord+hypot(b[0]-a[0],b[1]-a[1]))
       const q=chord/(chord+hypot(d[0]-c[0],d[1]-c[1]))
       const row=[]
       for(let n=0;n<4;n++)row.push((b[n]+c[n])*.5+((c[n]-a[n])*p-(d[n]-b[n])*q)*.125)
       rows.push(row)
     }
     rows.push(anchors[anchors.length-1])
     for(let i=0;i<rows.length;i++){
       const [y,z,r,d]=rows[i],a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)]
       const dz=b[1]-a[1],dy=b[0]-a[0],len=hypot(dy,dz)||1
       const base=vertices.length/3
       for(const [u,v] of section)vertices.push(x+r*u,y-d*v*dz/len,t*(z+d*v*dy/len))
       if(i>0)for(let j=0;j<segments;j++){
          const a=base+j,b=base+(j+1)%segments
          indices.push(a-segments,a,b,a-segments,b,b-segments)
       }
       if(i===0||i===rows.length-1)for(let j=2;j<segments;j++){
         if(i===0)indices.push(base,base+j,base+j-1)
         else indices.push(base,base+j-1,base+j)
       }
     }
   }
   function draw(){
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
     g.setIndex(indices);g.computeVertexNormals();k.add(g,steel)
   }
   return {sweep,draw}
 }
 // Main atrium. White lower fork ends fan toward the shop galleries.
 for(const t of S){
   function base(x){return [x,-.243,t*(foot(x)-.37)]}
   for(let first=0;first<=56;first+=6)phase(function fans(){
    const shell=flutes()
    for(let j=first;j<min(first+6,57);j++){
     const x=(j-28)*50.3/28,p=profile(x,t),v=abs(p.u),z=foot(x)
     const top=p.H-1.31
     const roots=[
       [p.H-.287,abs(p.g[2])+.126,.179,.167],
       [p.H-.951,p.top-2.307,.225,.318],
       [p.H-1.862,p.top-.988,.247,.439],
       [p.H*.79,p.top-.22,.302,.528],
       [p.H*.586,p.top+1.25-1.17*v*v,.33,.604],
       [p.H*.391,p.top+3.46-3.31*v*v,.365,.661],
       [p.H*.176,z-3.51+1.5*v*v,.399,.682],
       [1.104,z-1.593,.446,.692]
     ]
     if(abs(x)<31){
       const z0=z-.75,d=rim(x)-.68
       const high=min(z-1.593,d+1.18),delta=d-high
       roots[6][1]=min(roots[6][1],high-.441)
       roots[7][1]=high
       // Tilt the supporting column towards the hall. Its bottom turns
       // into the supporting frame under the upper gallery floor.
       roots.push([.064,high+.22*delta,.411,.548],
         [-1.58,high+.58*delta,.354,.453],[-2.63,high+.824*delta,.311,.411],
         [U-.21,d,.269,.358],[U-1.39,d+.194,.216,.281],
         [U-1.58,d+.411,.192,.256],[U-1.568,d+.727,.171,.201],
         [U-.872,d+1.418,.161,.172],[U-.619,d+2.262,.135,.148],
         [U-.585,outside(x)-.273,.115,.147])
       // A splayed shoulder continues horizontally above the storefronts.
       shell.sweep(x,t,[[.622,high+.08*delta,.36,.582],[-.304,z-.602,.412,.514],
          [-.604,z+1.71,.371,.365],[-.595,z+3.351,.283,.277],
          [-.546,outside(x)-.34,.157,.158]])
       B(x,-.37,t*(z0+.58),.497,.249,.352,metal)
       B(x,-.51,t*(z0+.58),.326,.066,.227,light)
       B(x,.41,t*(z-1.12),.32,.251,.171,steel)
       B(x,.547,t*(z-1.12),.217,.041,.126,light)
     }else{
       roots.push([-.054,z-.732,.467,.572],[-.476,z+.227,.419,.417],
         [-.587,z+2.678,.332,.276],[-.562,outside(x)-.326,.16,.163])
     }
     shell.sweep(x,t,roots)
     if(j===56)break
     const X=x+50.3/28,d=foot(X)
     // Seal the rim of the opening to the custom cut in the city plaza.
     const a=base(x),q=base(X)
     vault.face(a,q,[X,-.242,t*(outside(X)+.58)],[x,-.242,t*(outside(x)+.58)])
     ledge.face(a,q,[X,.125,t*(d-.37)],[x,.125,t*(z-.37)])
     ledge.face([x,.104,t*(z-.37)],[X,.104,t*(d-.37)],[X,.104,t*(d+.76)],[x,.104,t*(z+.76)])
     along(x,t*(z-.53),X,t*(d-.53),.218,.142,.491,pearl)
     along(x,t*(z-.83),X,t*(d-.83),.228,.025,.055,light)
     const end=profile(X,t)
     const a1=[x,top,t*(p.top-.66)],a2=[X,end.H-1.31,t*(end.top-.66)]
     R(...a1,...a2,.213,pearl,5)
   }
    shell.draw()
   })
   const knots=[-56.3,-52,-48,-44,-40,-mid,...Array.from({length:33},(_,j)=>landing*(j/16-1)),mid,40,44,48,52,56.3]
   for(let first=1;first<knots.length;first+=11)phase(function mezzanine(){
    for(let i=first;i<min(first+11,knots.length);i++){
     const x=knots[i-1],X=knots[i],z=t*outside(x),Z=t*outside(X)
     // Continuous upper deck from elliptical rail to the shopfronts.
     const v0=t*rim(x),v1=t*rim(X)
     balcony.face([x,U,v0],[X,U,v1],[X,U,Z],[x,U,z])
     vault.face([x,U-.396,v0],[X,U-.396,v1],[X,U-.396,Z],[x,U-.396,z])
     ledge.face([x,U,v0],[X,U,v1],[X,U-.407,v1],[x,U-.407,v0])
     if(abs((x+X)*.5)<landing){
       barrier(x,v0,X,v1,U)
       // Recessed return air grille and linear underside lighting,
       // with material breaks where the fan steel meets the balcony.
       const side=.046*t
       along(x,v0-side,X,v1-side,U-.525,.313,.186,steel)
       along(x,v0-2*side,X,v1-2*side,U-.51,.223,.133,trim)
       for(let n=0;n<3;n++)along(x,v0-3.5*side,X,v1-3.5*side,U-.424-n*.077,.021,.018,metal)
       along(x,v0-2*side,X,v1-2*side,U-.68,.031,.093,light)
     }
     // Coved edge lighting and ceiling fins on the underside of the balcony.
     for(let f of [.17,.84]){
       const amin=v0+(z-v0)*f,amax=v1+(Z-v1)*f
       along(x,amin,X,amax,U-.443,.092,.291,pale)
       along(x,amin,X,amax,U-.494,.026,.096,light)
     }
     if(abs((x+X)*.5)<landing){
        // Radial service coffers over the upper gallery.
        const p0=t*(foot(x)+.27),p1=t*(foot(X)+.27)
        for(const u of [.33,.85]){
          const a=p0+(z-p0)*u,b=p1+(Z-p1)*u
          along(x,a,X,b,-.724,.167,.272,steel)
          along(x,a,X,b,-.815,.026,.115,light)
        }
     }
     for(let j=0;j<2;j++){
        const a=x+j*(X-x)*.5,p=t*rim(a),r=t*outside(a)
        B(a,U-.453,(r+p)*.5,.085,.135,abs(r-p)-.58,pearl)
        B(a,U-.526,p+(r-p)*.515,.065,.022,.549,light)
     }
   }
   })
 }
 // The two stair portals. First and second flights are broken at C1.
 function flight(a,b,lo,hi,n){
   const rise=(hi-lo)/n,run=(b-a)/n,angle=Math.atan2(hi-lo,b-a),length=hypot(b-a,hi-lo)
   B((a+b)/2,(hi+lo)/2-.269,0,length+.073,.442,9.965,steel,0,0,angle)
   for(let start=0;start<n;start+=13)phase(function treads(){
    for(let i=start;i<min(n,start+13);i++){
     const x=a+run*(i+.5),y=lo+(i+1)*rise
     B(x,y-rise*.579,0,run+.002,rise*1.17,4.921,pearl)
     if(i%2===0)for(const t of S){
       B(x-.07,y+.105,t*2.406,.176,.144,.067,steel)
       B(x-.07,y+.107,t*2.365,.121,.067,.036,light)
     }
     B(x-run*.5+.038,y+.007,0,.036,.013,4.876,metal)
     for(let t of S){
       const z=t*3.735
       B(x,y-rise*.579,z,run+.002,rise*1.17,2.38,trim)
       B(x-run*.5+.015,y+.004,z,.019,.009,2.33,0xd2ae5b)
     }
   }
   })
   for(let t of S)phase(function rubberReturns(){
    for(let q of [centre,3.74,4.958]){
     const z=t*q
     B((a+b)/2,(hi+lo)/2+.569,z,length+.06,.826,.066,glass,0,0,angle)
     B((a+b)/2,(hi+lo)/2+.174,z,length+.111,.36,.211,metal,0,0,angle)
     beam(a,b,lo+1.049,z,.091,trim,hi-lo)
     beam(a,b,lo+.981,z,.032,metal,hi-lo)
     // Glass seams and ferrules with rounded black rubber returns.
     const count=Math.ceil(length/1.83)
     for(let j=1;j<count;j++){
       const t=j/count
       B(a+(b-a)*t,lo+(hi-lo)*t+.642,z,.015,.664,.072,metal)
     }
     beam(a,b,lo+.372,z,.036,light,hi-lo)
     for(let u of [0,1]){
       B(a+(b-a)*u,lo+(hi-lo)*u+.556,z,.082,1.067,.101,steel)
       let X=a+(b-a)*u,Y=lo+(hi-lo)*u,d=u*2-1
       B(X+d*.123,Y+1.031,z,.334,.085,.091,trim)
       B(X+d*.098,Y+.68,z,.173,.683,.077,metal)
       for(let i=0;i<6;i++){
         const r=i*pi/6,R0=r+pi/6
         R(X+d*(.29+.224*sin(r)),Y+.807+.224*cos(r),z,X+d*(.29+.224*sin(R0)),Y+.807+.224*cos(R0),z,.048,trim,6)
       }
       B(X+d*.275,Y+.809,z,.365,.433,.079,metal)
       k.rod(X+d*.282,Y+.812,z-.069,X+d*.282,Y+.812,z+.069,.083,light,8)
     }
   }
   })
   phase(function grabBars(){
   for(let t of S){
     const z=t*2.301
     for(let j=0;j<=5;j++)B(a+(b-a)*j/5,lo+(hi-lo)*j/5+.598,z,.039,.912,.044,metal)
     R(a-.209,lo+.96,z,b+.227,hi+1.08,z,.038,metal,8)
     k.rod(a-.209,lo+.96,z,a-.321,lo+.858,z,.038,metal,8)
     k.rod(b+.227,hi+1.08,z,b+.421,hi+1.08,z,.038,metal,8)
   }
   })
 }
 function elevator(x,z){
   function barrel(y,h,r,m,n=28){
     add(new T.CylinderGeometry(r,r,h,n,1,true),m,M.makeTranslation(x,y,z))
   }
   barrel((L+3.35)*.5,3.35-L,1.193,glass)
   for(let y of [L+.12,L+2.671,U+.12,U+2.68,A+.14,A+2.75,A+3.123]){
     barrel(y,.144,1.219,metal)
     barrel(y+.103,.049,1.209,light)
   }
   for(let j=0;j<9;j++){
     const a=j*pi*2/9
     B(x+1.19*cos(a),(L+3.35)/2,z+1.19*sin(a),.071,3.35-L,.056,metal)
   }
   B(x+.354,(L+3.35)*.5,z,.433,3.35-L,.587,pale)
   for(let y of [U,L,A]){
     B(x-1.16,y+1.334,z,.13,2.581,1.112,steel)
     for(let t of S)B(x-1.247,y+1.291,z+t*.246,.091,2.473,.484,metal)
     plate(35,x-1.33,y+2.749,z,1.273,.161,-turn)
   }
 }
 for(const t of S)G(0,0,0,t===1?0:pi,()=>phase(function arrivals(){
   B(47.657,A-.136,0,6.719,.272,11.624,marble)
   B(48.87,A-.428,0,7.98,.505,11.982,pearl)
   B(34.75,U-.172,0,3.7,.344,10.005,marble)
   B(46.45,U-.183,0,19.7,.366,10.012,marble)
   B(44.56,U-.434,0,23.34,.136,10.014,pearl)
   for(let z of [-4.58,-2,2,4.58])B(44.55,U-.54,z,23.3,.096,.133,light)
   for(let j=0;j<13;j++)B(33.33+1.812*j,U-.529,0,.106,.159,9.96,steel)
   B(53.57,-.413,0,6.889,.302,32.3,pearl)
   for(let a of S){
     // End cheek walls and open center pair of sliding doors.
     B(50.743,1.401,a*2.021,.193,2.573,.071,metal)
     B(50.976,1.411,a*2.533,.059,2.538,1.056,glass)
     B(50.893,1.137,a*2.49,.073,.053,.927,steel)
     if(a>0)B(50.911,2.793,0,.267,.071,4.265,light)
     for(let j=0;j<5;j++){
       const z=a*(2.01+j*1.25)
       B(50.014,1.79,z,.154,3.481,.086,metal)
       if(j<4){
         B(49.926,1.18,z+a*.64,.116,.045,.973,steel)
         B(49.94,1.31,z+a*1.04,.095,.592,.044,steel)
       }
     }
     B(49.959,2.689,a*4.51,.246,.11,5.111,metal)
     barrier(44.29,a*5.781,50.319,a*5.781,A)
     elevator(44.89,a*7.18)
     // Stainless info pylons on either side of the traffic line.
     B(48.57,1.343,a*4.071,.391,2.425,1.444,trim)
     for(let j=0;j<5;j++)plate(j===4?(t===1?37:36):[t>0?25:24,33,34,35][j],48.369,2.11-j*.347,a*4.071,1.375,.199,-turn)
   }
   phase(function mainStair(){flight(bottom,landing,L,U,35)})
   phase(function topStair(){flight(mid,top,U,A,25)})
 }))
 for(const t of S)G(0,0,0,t===1?0:pi,()=>phase(function concourse(){
   // Concourse portal and simplified ribbed connector to PATH / Fulton.
   for(let j=0;j<9;j++){
     const q=56.24+j*1.38
     B(q,L+5.081,0,.266,.641,15.613,pearl)
     for(let a of S)B(q,L+2.518,a*7.198,.251,5.124,.438,steel)
   }
   B(62,L+5.225,0,12,.36,16.25,pale)
   for(let a of S){
     B(62,L+2.494,a*7.47,12,5.263,.451,pale)
     B(62,L+4.616,a*6.882,12,.094,.064,light)
     B(56.34,L+2.661,a*10.361,.452,5.32,6.564,steel)
   }
   B(68.1,L+2.42,0,.325,5.78,15.019,trim)
   B(56.235,L+1.608,0,.121,3.23,14.124,glass)
   for(let j=-5;j<=5;j++){
      B(56.144,L+1.815,j*1.297,.145,3.623,.065,metal)
      if(j<5)B(56.108,L+1.071,j*1.297+.642,.095,.046,1.221,metal)
   }
   B(56.207,L+3.697,0,.295,.207,14.24,steel)
   B(56.211,L+4.276,0,.084,.741,14.128,trim)
   plate(t===1?25:24,56.16,L+4.294,0,5.621,.712,-turn)
   plate(t===1?37:36,56.15,L+4.304,4.91,3.446,.438,-turn)
   plate(t===1?29:28,56.14,L+4.304,-4.81,3.408,.423,-turn)
   B(56.43,U+2.031,0,.439,4.141,27.212,pale)
   for(let j=-2;j<=2;j++){
     B(56.174,U+1.744,4.29*j,.137,3.312,3.948,trim)
     for(let d of [-1,1]){
       B(56.074,U+1.486,4.29*j+d*.965,.081,2.629,1.874,metal)
       B(56.002,U+1.717,4.29*j+d*.965,.066,1.674,1.638,trim)
       B(55.923,U+1.246,4.29*j+d*.965,.081,.082,1.699,steel)
     }
     plate(j===0?(t===1?27:26):j<0?36:37,56.093,U+3.252,4.29*j,3.7,.461,-turn)
   }
 }))
 // Side stores below a continuous blade canopy. No access through these rooms.
 for(let t of S)for(let j=0;j<14;j++){
   const x=-56.3+j*112.6/14,X=x+112.6/14,z=outside(x)*t,Z=outside(X)*t
   const w=hypot(X-x,Z-z)
   G((x+X)/2,0,(z+Z)/2,Math.atan2(z-Z,X-x)+(t>0?pi:0),()=>phase(function boutique(){
     for(let lev of [0,1]){
       const y=lev?U:L,h=lev?3.95:5.709
       const id=j+(t>0?14:0)+lev*28
       if(id===7||id===35){techFloor(y,w,lev);continue}
       B(0,y+h*.5,-.231,w+.35,h+.244,.427,pale)
       B(0,y+1.867,.056,w-.287,3.774,.198,trim)
       retail(id,0,y+.114,.179,w-.67,3.124)
       if(units[id][1]===8||units[id][1]===4)display(id,y,w)
       B(0,y+3.345,.229,w-.37,.605,.128,trim)
       plate(id<24?id:id+24,0,y+3.329,.308,3.872,.492)
       for(let a of S){
         B(a*(w/2-.141),y+h*.5,.204,.299,h,.415,steel)
         B(a*w*.283,y+1.623,.185,.059,3.158,.055,metal)
         B(a*.863,y+1.634,.188,.062,3.115,.103,metal)
         B(a*.242,y+1.101,.283,.026,.616,.042,metal)
       }
       if(!lev)for(let a of [-2,-1,0,1,2]){
         B(w*a*.185,y+4.638,.052,.234,1.677,.521,pearl,0,0,a*.032)
       }
       B(0,y+.127,.212,w-.27,.167,.259,metal)
       if(id%4===2&&id!==22)customer(.983,y,1.126,3.01,'browse')
       B(0,y+3.809,.19,w-.324,.063,.29,light)
       B(0,y+3.949,.404,w-.101,.217,.579,steel)
       if(!lev&&j%3===1){
         B(0,y+4.828,.38,w*.746+.042,.891,.143,trim)
         plate(40+(j%7),0,y+4.828,.466,w*.746,.846)
       }
     }
   }))
 }
 phase(function directionBoards(){
 // Lower floor, shop gallery and underground slot covers.
 B(0,L-.127,0,136.27,.254,65.23,marble)
 for(let x of [-18,18])for(let z of [-1,1]){
   const d=(rim(x)+1.18)*z
   for(const a of S)B(x+a*1.61,U-1.091,d,.042,1.401,.047,metal)
   B(x,U-2.135,d,4.941,.886,.184,trim)
   B(x,U-1.69,d,4.963,.022,.21,metal)
   for(const side of S){
     const a=side<0?pi:0,west=side>0
     plate(west?30:31,x,U-1.929,d+.107*side,3.105,.387,a)
     plate(west?36:37,x,U-2.337,d+.107*side,3.105,.387,a)
   }
 }
 })
 phase(function fasciaPanels(){vault.finish();ledge.finish();balcony.finish()})
 phase(function reflectedCrowd(){visitorReflections(k)})
}
window.OculusHall={walk,block,daylight,apron,build,tubes,visitorReflections}
})()

