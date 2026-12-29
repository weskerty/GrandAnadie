// One reusable Metro-North train for Grand Central, the Park Avenue
// viaduct and Harlem–125th. The public route and the hidden tunnel
// transition use the very same body, window glass, doors and passenger
// frame. Service times are compressed for the walk. See research/centralTracks.md.
;(()=>{
'use strict'
const {PI,max,min,abs,sign,hypot,atan2,sin,cos,sqrt,round}=Math,Q=PI/2,S=[-1,1]
const steel=0xbabdb9,nickel=0x949b9c,silver=0xc4c5bf,dull=0x6a7070,chrome=0xd9dfdc,black=0x13191d,
  coal=0x282e30,brake=0x444749,warm=0xefebe0,ivory=0xeee6d9,buff=0xc1b294,ash=0xc4beb1,
  chalk=0xefedef,white=0xfffcf3,pearl=0xdad6cb,beige=0xcfcbbe,tan=0xaea692,stone=0x777b77,
  navy=0x122951,sapphire=0x123e81,indigo=0x0f356c,blue=0x064689,sky=0x89afe7,ice=0xe3f5ff,
  lagoon=0x46766d,teal=0x427468,shale=0x477783,deep=0x181f35,cobalt=0x1a2336,violet=0x20344a,
  plum=0x864140,amber=0xffa12e,honey=0xffca4b,orange=0xde6215,red=0xd91f23,fire=0xff3836,lit=0xfff9df
const lens=71.9,rise=.074,seatTop=.487,gap=25.91,door=9.286,rear=76.219
const rowZ=Array.from({length:18},(_,i)=>.944*(i-8.5))
const columns=[-1.186,-.742,-.298,.726,1.17]
const H=15.48
const views=[
  [.207,null,1.473,0,-.079,'Aisle'],
  [1.166,7,1.263,.949,-.012,'Right window'],
  [-1.183,5,1.237,-1.074,-.036,'Left window'],
  [.726,1,1.31,-.52,.032,'Aisle seat'],
  [.476,null,1.573,-1.407,-.139,'Vestibule'],
  [-.302,11,1.264,.349,.011,'Reverse seat']
]
const travelers=[
  [4,2],[0,2],[3,4],[1,7],[4,8],[0,13],[3,15],[2,16]
]
const clamp=x=>max(0,min(1,x))
function ease(a,b,x){const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
function pose(i,south){
   const [x,j,y,a,p,seat]=views[i],rev=south?-1:1
   const z=i===0?door*rev:i===4?-door*rev:rowZ[south?17-j:j]
   return [x,y+rise,z,a*rev+(i===4?0:(i===5?!south:south)?PI:0),p,seat]
}
// The graphics are drawn at run time. The two destination legends and
// route strips share UVs with a constant half-width offset.
const art={
  hudson:[2,1,503,65],grand:[514,1,503,65],
  route:[1,74,502,82],back:[513,74,502,82],
  mta:[1,163,432,115],cab:[442,164,283,111],
  flag:[730,166,175,109],unit:[906,166,116,63],
  decal:[1,284,200,94],door:[209,284,197,94],warn:[414,282,269,81],
  crest:[688,282,334,91],map:[3,391,317,318],poster:[332,392,222,314],
  notice:[565,392,218,312],fares:[795,393,224,312],arrow:[4,715,184,47],
  lamp:[199,714,288,47],exit:[508,713,247,48],end:[776,714,243,46]
}
function letters(k,cache){
   let sheet,ready=false
   sheet=k.tex(1024,768,c=>{
      const F=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const C=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=col;c.fill()}
      const T=(msg,x,y,w,face,ink)=>{
         c.font=face;c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(msg,x,y,w)
      }
      const band=(id,bg,fn)=>{
         const [x,y,w,h]=art[id]
         c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
         if(bg)F(0,0,w,h,bg);fn(w,h);c.restore()
      }
      const dark='#15171c',black='#090d12',amber='#ffb747',blue='#123571',cobalt='#104fa5',cream='#fff8ef',
       red='#b1373c',green='#186340',slate='#556168',silver='#ced0c9',aqua='#75aaad'
      const rand=k.rng(700391)
      k.phases(function destinations(){
         for(const s of S){
            const north=s>0
            band(north?'hudson':'grand',black,(w,h)=>{
               T(north?'CROTON-HARMON':'GRAND CENTRAL',w/2,h*.502,w-16,'bold 55px monospace',amber)
               for(let j=0;j<w;j+=5)F(j,0,1.03,h,'#080d1288')
               for(let j=0;j<h;j+=5)F(0,j,w,1.03,'#080d1288')
            })
            band(north?'route':'back',black,(w,h)=>{
               T('NEXT  STOP',w/2,h*.202,w-31,'bold 23px monospace','#b5d998')
               T(north?'HARLEM–125 ST':'GRAND CENTRAL',w/2,h*.674,w-18,'bold 41px monospace','#f87542')
               for(let j=0;j<w;j+=4)F(j,0,.83,h,'#080d1255')
            })
         }
         band('mta',null,(w,h)=>{
            F(6,8,96,94,'#25525b')
            T('RAIL',54,56,96,'bold 46px Arial',cream)
            T('Regional',259,36,301,'bold 51px Arial',blue)
            T('Railroad',208,86,196,'bold 46px Arial',blue)
         })
         band('cab',null,(w,h)=>T('9286',w/2,h*.54,w-15,'bold 91px Arial',blue))
         band('flag',cream,(w,h)=>{
            for(let j=0;j<13;j+=2)F(0,j*h/13,w,h/13,red)
            F(0,0,w*.423,h*7/13,blue)
            for(let j=0;j<9;j++)for(let i=0;i<(j%2?5:6);i++)C(6+(j%2)*6+i*12,5+j*6,1.42,cream)
         })
         band('unit',null,(w,h)=>T('9286',w*.5,h*.5,w-8,'bold 46px Arial',dark))
         for(const [id,str,bg,fg] of [['decal','STAND CLEAR',red,cream],['door','WATCH THE GAP','#f4c44f',dark],
            ['warn','Do not lean on doors',dark,cream],['crest','Regional Rail',null,blue],
            ['arrow','↑  EXIT   ↑',cream,red],['lamp','Emergency intercom',red,cream],['exit','Watch your step',blue,cream],
            ['end','Do not enter',red,cream]]){
            band(id,bg,(w,h)=>T(str,w*.5,h*.53,w-16,'bold 35px Arial',fg))
         }
      },function interiorCards(){
         band('map',cream,(w,h)=>{
            F(0,0,w,37,cobalt);T('Regional Rail',w*.5,18,w-33,'bold 22px Arial',cream)
            for(let i=0;i<4;i++){
               const x=49+i*64,X=82+i*46,col=[green,cobalt,red,'#d88239'][i]
               c.beginPath();c.moveTo(131,282);c.lineTo(X,184);c.lineTo(x,61);c.strokeStyle=col;c.lineWidth=5;c.stroke()
               for(let j=0;j<11;j++)C(x+j*(X-x)/11,61+j*123/11,4.3,col)
            }
            for(let j=0;j<203;j++)F(23+rand()*244,45+rand()*211,4+rand()*24,1.42,'#4a5a5f')
            T('Grand Central',w/2,296,w-13,'bold 16px Arial',black)
         })
         band('poster','#a1d2dc',(w,h)=>{
            C(155,92,44,'#ffc969')
            for(let j=0;j<3;j++)for(let i=0;i<270;i++){
               let x=i*.83,y=144+27*j+18*sin(.049*x+j*2.073)-rand()*4
               F(x,y,1.36,112,['#87a49a','#54857b','#21554c'][j])
            }
            F(0,196,w,81,'#5a99af')
            for(let i=0;i<98;i++)F(4+rand()*207,213+rand()*51,6+rand()*16,1.4,'#ffdf9b')
            F(0,269,w,51,blue)
            T('HUDSON',w*.5,34,w-27,'bold 39px Georgia',blue)
            T('V  A  L  L  E  Y',w*.5,61,w-26,'18px Georgia',blue)
            T('Catch the river',w*.5,291,w-36,'bold 19px Georgia',cream)
         })
         for(let id of ['notice','fares']){
            const help=id==='notice'
            band(id,cream,(w,h)=>{
               F(0,0,w,64,help?red:blue)
               T(help?'Emergency':'Get ready',w/2,19,w-29,'bold 23px Arial',cream)
               T(help?'instructions':'to ride',w/2,45,w-29,'bold 26px Arial',cream)
               for(let j=0;j<3;j++){
                  const y=89+j*70
                  C(31,y+12,18,help?red:cobalt)
                  T(String(j+1),31,y+13,29,'bold 19px Arial',cream)
                  F(61,y-2,115,6,slate)
                  for(let n=0;n<4;n++)F(61,y+14+n*8,68+rand()*87,2.7,'#817c78')
               }
               T('Regional Rail',w/2,h-15,w-28,'bold 12px Arial',blue)
            })
         }
         ready=true
         if(sheet){sheet.needsUpdate=true;cache.sheet=sheet}
      })
   },true)
   if(ready){sheet.needsUpdate=true;cache.sheet=sheet}
}


const shade=`
float mnHash(vec2 p){
   vec3 x=fract(p.xyx*vec3(.1873,.1328,.1996));
   x+=dot(x,x.yzx+15.17);
   return fract((x.x+x.z)*x.y);
}
float mnNoise(vec2 p){
   vec2 cell=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(mnHash(cell),mnHash(cell+vec2(1.,0.)),f.x),
      mix(mnHash(cell+vec2(0.,1.)),mnHash(cell+1.),f.x),f.y);
}
float mnPool(float x,float a){x/=a;return 1./(1.+x*x);}
float mnGrid(float p){return abs(fract(p+.5)-.5);}
float mnBox(float p,float w,float feather){return 1.-smoothstep(w-feather,w+feather,abs(p));}
vec3 cabLight(vec3 p,vec3 N,vec3 V,vec3 c,float material){
   // Varyings may interpolate the constant door finish 20 just below
   // its integer, so select between finishes at their halfway point.
   float t=material>=19.5?material-20.:material;
   float outdoor=mnState.w,run=mnState.z;
   float fres=pow(1.-clamp(dot(V,N),0.,1.),4.);
   vec3 r=reflect(-V,N),a=abs(N);
   vec2 uv=a.y>.71?p.xz:a.z>.724?p.xy:p.zy;
   float px=length(fwidth(uv));
   float age=mnNoise(uv*vec2(.829,1.276));
   float grit=(mnNoise(uv*36.719)-.5)*(1.-smoothstep(.011,.091,px));
   float x=abs(p.x),ax=abs(p.z),y=p.y-.074;
   float wall=mnPool(x-1.419,.287);
   float vestibule=mnBox(ax-9.286,1.048,.307);
   float windowCell=mnGrid(p.z/1.888);
   float bulb=mnPool(x-.427,.371);
   float pool=mnPool(windowCell,.386)*mnPool(y-1.146,.769);
   float outdoorLight=outdoor*(.509+pool*.733)*(.273+wall*.642);
   float sideLight=.461*wall*pool*(.749+.389*N.y);
   float lines=mnGrid((p.z+.183)/1.774);
   float sun=clamp(dot(N,normalize(vec3(-.525,.748,.392))),0.,1.);
   float book=mnPool(ax-10.273,.469);
   float ceiling=mnPool(y-2.096,.403);
   float station=mix(.846,1.,outdoor)-mnState.y*.08;
   vec3 warm=vec3(1.,.824,.568);
   // Warm-white lamp banks cast a soft penumbra along each rack. At
   // the viaduct, the leading jambs and aisle pick up softer blue light.
   vec3 l=vec3(.512,.411,.309)*(.662+.206*N.y+.086*N.x-.032*N.z);
   l+=vec3(.968,.846,.613)*(.093+.253*bulb+.138*mnPool(lines,.158));
   l+=vec3(.598,.764,.925)*(.514*outdoorLight+sideLight*.093);
   l+=vec3(.654,.449,.267)*vestibule*(.277+mnState.x*.205)*wall;
   l*=station*(1.-.352*wall*mnPool(y-.056,.119)-.214*book-.179*mnPool(y-1.701,.124)*wall);
   l*=.931+.142*mnPool(y-1.248,.618);
   float dither=.138*grit*(1.-.713*ceiling);
   vec3 light=c*l*(.967+.071*age+.213*dither);
   if(t<.5){
      light+=vec3(.047,.038,.031)*fres;
   }else if(t<1.5){
      // Pressed stainless on the body reflects the tubes, concrete
      // columns or afternoon sky according to the current segment.
      float seams=mnGrid((p.z+.041)/3.027);
      float seam=mnPool(seams,.0014+.11*px)*(1.-smoothstep(.037,.179,px));
      float ripple=mnNoise(uv*vec2(1.673,1.573))-.5;
      float vy=r.y+.052*ripple;
      float shine=mnPool(vy-.285,.129)+.329*mnPool(vy+.267,.064);
      float tube=mnPool(vy-.684,.071)+.232*mnPool(y-1.989,.116);
      float stain=mnNoise(uv*vec2(2.221,.386))-.5;
      float tread=mnPool(mnGrid(y/.113),.023+min(.04,.281*px))*(1.-smoothstep(.004,.047,px));
      float reflection=mnPool(mnGrid((p.z-run+.329*r.z)*.135),.081);
      vec3 top=mix(vec3(.085,.061,.044),vec3(.16,.204,.269),outdoor);
      vec3 sky=mix(vec3(.491,.387,.236),vec3(.672,.791,.958),outdoor);
      vec3 surface=mix(vec3(.089,.071,.039),sky,smoothstep(-.216,.593,vy));
      surface=mix(surface,top,.817*reflection);
      // Broad reflections, a darker skirt and fleeting glazed highlights
      // keep satin steel distinct from the cooler polished handrails.
      float clean=smoothstep(.07,.737,y);
      light=c*(.078+.077*age+.052*stain+.037*grit+.091*fres+.117*shine);
      light+=surface*(.161+.237*shine+.249*fres);
      light+=warm*tube*(1.-outdoor)*(.362+.231*ripple);
      light+=c*sun*.266*outdoor;
      light*=.693+.257*clean-.325*seam-.175*tread*(1.-smoothstep(.451,.568,y));
   }else if(t<2.5){
      float wave=mnPool(r.y-.482,.156)+.42*mnPool(r.y+.467,.175);
      light=c*(.358+.224*age+.216*grit+.132*fres+.285*wave)+vec3(.082,.107,.134)*(.754*fres+.64*wave);
      light+=vec3(.437,.577,.719)*outdoor*sun*.149;
   }else if(t<3.5){
      float band=mnPool(r.y-.416,.133)+.585*mnPool(r.y+.19,.082);
      light=c*(.119+.071*grit+.098*age)+warm*(.231*band+.123*fres);
      light+=vec3(.119,.171,.232)*mnPool(abs(r.x)-.266,.067);
   }else if(t<4.5){
      // Mottled non-slip vestibule floor with long lamp reflections.
      float seam=mnGrid((p.z-.146)/1.914);
      float reflection=mnPool(abs(p.x+r.x*2.113/max(.128,r.y))-.534,.231);
      float wear=mnPool(p.x-.176,.364);
      float low=mnPool(abs(p.x-.196)-.289,.162);
      light*=.73+.077*age+.129*grit+.115*wear-.231*mnPool(seam,.004+.137*px);
      light*=1.-(.71*smoothstep(.154,.432,abs(p.x-.186))+.176*low)*(1.-vestibule);
      light+=vec3(.657,.502,.301)*reflection*(.076+.111*fres)*(.9+.154*age);
   }else if(t<5.5){
      float pitch=mnGrid((p.z+.472)/.944);
      float cushion=mnPool(y-.529,.048);
      float spec=mnPool(r.y-.572,.154);
      float seam=mnPool(pitch-.189,.006)*(1.-smoothstep(.01,.041,px));
      float turn=mnPool(y-.937,.046);
      float top=mnPool(y-1.217,.026);
      float lit=.771+.249*N.y+.228*windowCell-.243*cushion-.141*turn;
      float gloss=mnPool(abs(r.x)-.256,.224)*mnPool(r.y-.63,.237);
      float fold=mnNoise(vec2(uv.x*33.23,uv.y*5.147));
      float pull=1.-smoothstep(.004,.035,px);
      gloss*=.76+.33*fold*pull;
      light=c*(.316+l*.928)*(.872+.126*age+.054*grit-.071*seam)*lit;
      light+=vec3(.924,.771,.583)*(.092*fres+.073*spec+.186*gloss)*(.782+.223*age);
      light+=c*(.067+.087*fold)*top;
   }else if(t<6.5){
      float panel=mnPool(mnGrid((p.z+.029)/1.888),.0025+.112*px);
      float sill=mnPool(y-.754,.114);
      float ridge=mnPool(x-.377,.037);
      float slot=mnPool(mnGrid((p.z+.161)/1.818),.002+.062*px);
      float back=mnPool(abs(p.z)-8.719,.829);
      float edge=mnPool(abs(wall-.62),.035)*(1.-smoothstep(.02,.07,px));
      light*=.89+.053*age-.192*panel-.131*sill-.159*edge;
      light*=1.-.117*ceiling*slot-.212*mnPool(y-1.851,.082)*wall;
      light+=warm*(.069*fres+.062*ceiling+.09*back*wall);
      light+=vec3(.583,.462,.28)*ceiling*mnPool(x-.804,.06)*(.145+ridge*.113);
   }else if(t<7.5){
      float seam=mnPool(mnGrid((p.z+.15)/1.81),.004+.122*px);
      float micro=mnPool(mnGrid((p.z+.15)/.022),.086)*(1.-smoothstep(.002,.017,px));
      light=c*vec3(1.,.893,.676)*(1.643+.237*age-1.448*seam-.249*micro);
   }else if(t<8.5){
      light=c*(.222+.2*age)+vec3(.102,.144,.177)*(.193+.331*fres+.292*mnPool(r.y-.332,.126));
   }else if(t<9.5){
      light=c*(3.367+.586*age);
   }else if(t<10.5){
      float edge=mnPool(mnGrid(p.z/.386),.026+px*.211);
      light*=.816-.237*edge;
   }else if(t<11.5){
      float seam=mnPool(mnGrid((p.z+.048)/1.888),.0022+.068*px);
      light*=.882-.206*seam;
   }else{
      float glow=mnPool(r.y-.372,.114)+.372*mnPool(r.y+.42,.269);
      float glint=mnPool(r.y-.12,.049);
      light=c*(.142+.246*age+.461*glow+.099*fres);
      light+=warm*(.356*glow+.229*glint+.118*fres);
   }
   return max(vec3(.0),light);
}
`
const vista=`
// The tunnel extends virtually beyond the glass while the far scene
// streams in. Intersect the view ray with three parallel planes for
// moving brick, ironwork, cable hangers, lamps and the opposite track.
float railPulse(float x,float w){x/=w;return 1./(1.+x*x);}
float railRepeat(float x,float pitch){return (fract(x/pitch+.5)-.5)*pitch;}
vec3 beyondCar(vec3 p,vec3 dir){
   float side=sign(p.x);
   float d=max(.134,abs(dir.x));
   vec2 slope=dir.yz/d;
   float delta=mnState.z;
   vec2 farWall=p.yz+slope*4.33;
   farWall.y-=delta;
   vec2 nearWall=p.yz+slope*1.731;
   nearWall.y-=delta;
   vec2 pipes=p.yz+slope*1.314;
   pipes.y-=delta;
   float y=farWall.x,z=farWall.y;
   float lamp=railRepeat(z+side*4.168,13.39);
   float glow=railPulse(lamp,1.42)*railPulse(y-1.799,1.17);
   float joint=railPulse(railRepeat(y,.193),.011)+railPulse(railRepeat(z,.706),.024);
   float panel=railPulse(railRepeat(z,2.710),.058);
   vec3 base=vec3(.039,.031,.026)*(.89-.267*joint-.414*panel);
   float nearColumn=smoothstep(.133,.267,abs(railRepeat(nearWall.y,4.635)));
   float glint=railPulse(lamp,.487)*railPulse(y-1.782,.143);
   base+=vec3(.889,.589,.331)*(.221*glow+.817*glint);
   base*=.387+.613*nearColumn;
   float conduits=railPulse(railRepeat(pipes.x-.119,.097),.027)*(1.-smoothstep(.138,.263,abs(pipes.x-1.059)));
   base+=vec3(.053,.044,.039)*conduits*(.519+glow);
   if(side<.0){
      // Glimpses of an opposing car through the structural rhythm.
      float u=nearWall.y-.872*delta+132.;
      float car=(1.-smoothstep(42.,55.,abs(u)));
      float clear=(1.-smoothstep(.338,.423,abs(railRepeat(u,1.138))))*(1.-smoothstep(.328,.47,abs(nearWall.x-1.327)));
      float head=railPulse(railRepeat(u+.156,1.013),.126)*railPulse(nearWall.x-1.25,.391);
      vec3 passing=vec3(.113,.132,.159)+vec3(.573,.524,.439)*clear*(1.-.931*head);
      base=mix(base,passing,.824*car*nearColumn);
   }
   return base;
}
vec3 windowEcho(vec3 p,vec3 ray){
   vec2 q=p.yz+ray.yz*(2.893/max(abs(ray.x),.134));
   float window=railPulse(q.x-1.389,.46)*(1.-smoothstep(.781,.889,abs(railRepeat(q.y,1.888))));
   float top=railPulse(q.x-2.147,.104);
   float seat=railPulse(q.x-1.081,.194)*railPulse(railRepeat(q.y,.944),.27);
   return vec3(.051,.061,.079)+vec3(.167,.198,.231)*window+vec3(.636,.579,.461)*top+vec3(.037,.146,.17)*seat;
}
`
function finish(k,b,set,id,map){
   const key=(map?'ink':'body')+id
   if(set[key])return set[key]
   const {T}=k,glass=id===2
   const m=new T.MeshBasicMaterial({vertexColors:!map,map:map||null,transparent:glass,alphaTest:map?.254:0,depthWrite:!glass,side:T.DoubleSide})
   m.forceSinglePass=true
   m.userData={noShadow:true,mnPassenger:id}
   m.customProgramCacheKey=()=>map?'m7-board':glass?'m7-view':'m7-car'
   m.onBeforeCompile=q=>{
      const h='uniform mat4 mnOrigin; uniform vec4 mnState; uniform float mnReturn; varying vec3 mnP,mnCam,mnN; varying float mnFinish;\n'
      q.uniforms.mnOrigin=set.origin;q.uniforms.mnState=set.state;q.uniforms.mnReturn=set.south
      q.vertexShader=h+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         if(uv.x>19.5){
            // The open leaf retracts inside the wall pocket. Keep the
            // glazing and rubber seal between the two sheets of metal.
            transformed.x-=sign(transformed.x)*.047*smoothstep(.0,.164,mnState.x);
            transformed.z+=sign(transformed.z)*1.426*mnState.x;
         }
         mat4 frame=mnOrigin*modelMatrix;
         #ifdef USE_INSTANCING
            frame=frame*instanceMatrix;
         #endif
         mnP=(frame*vec4(transformed,1.)).xyz;
         mnN=mat3(frame)*normal;mnCam=(mnOrigin*vec4(cameraPosition,1.)).xyz;
         mnFinish=uv.x;
      `)
      if(map)q.vertexShader=q.vertexShader.replace('#include <uv_vertex>',`
         #include <uv_vertex>
         if(vMapUv.y>.796&&vMapUv.x<.5)vMapUv.x+=.5*mnReturn;
      `)
      q.fragmentShader=h+(map?'':glass?vista:shade)+q.fragmentShader.replace('#include <opaque_fragment>',map?`
         outgoingLight=diffuseColor.rgb*(vMapUv.y>.796?1.677:.916);
         #include <opaque_fragment>
      `:glass?`
         vec3 mnV=normalize(mnCam-mnP),mnNorm=normalize(mnN)*(gl_FrontFacing?1.:-1.);
         float mnFres=pow(1.-clamp(dot(mnNorm,mnV),0.,1.),3.);
         bool inside=abs(mnCam.x)<1.537;
         vec3 glassView=windowEcho(mnP,reflect(-mnV,mnNorm));
         float tint=inside?.105+.18*mnFres:.31+.378*mnFres;
         float hidden=inside?mnState.y:0.;
         outgoingLight=glassView;
         if(hidden>.002)outgoingLight=mix(glassView,beyondCar(mnP,-mnV)+glassView*.321,hidden);
         diffuseColor.a=mix(tint,1.,hidden);
         #include <opaque_fragment>
      `:`
         vec3 mnV=normalize(mnCam-mnP),mnNorm=normalize(mnN)*(gl_FrontFacing?1.:-1.);
         outgoingLight=cabLight(mnP,mnNorm,mnV,diffuseColor.rgb,mnFinish);
         #include <opaque_fragment>
      `)
      if(glass&&!map)k.weather?.glazing?.(q,'train')
   }
   set.inMotion?.(m)
   return set[key]=m
}


function hull(A,V,eco){
   const {B,F,R,G,panel,instances}=A
   B(0,-.199,0,3.121,.417,25.473,brake,1)
   B(0,.041,0,2.914,.066,25.384,stone,4)
   B(0,-.566,0,2.321,.519,11.519,brake,0)
   B(0,2.566,0,2.343,.212,25.431,steel,1)
   B(0,2.687,0,1.586,.129,25.409,steel,1)
   B(0,2.361,0,2.911,.148,25.339,pearl,6)
   B(0,2.254,0,1.113,.087,25.172,chalk,6)
   const holes=[],struts=[]
   for(let s of S){
      // Rolled upper shoulder is built as tangent strips that meet the
      // end elevational profile. Taper the smaller roof ridge separately.
      const outline=[[1.579,1.921],[1.566,2.043],[1.521,2.196],[1.459,2.354],
          [1.333,2.497],[1.161,2.628],[.926,2.723],[.669,2.786],[.401,2.814],[0,2.823]]
      for(let j=1;j<outline.length;j++){
         let [x,y]=outline[j-1],[X,Y]=outline[j]
         F([x*s,y,-12.737],[X*s,Y,-12.737],[X*s,Y,12.737],[x*s,y,12.737],silver,1)
      }
      B(s*1.511,2.045,0,.132,.26,25.388,steel,1)
      B(s*1.418,1.911,0,.092,.173,25.417,beige,6)
      B(s*1.523,2.117,0,.097,.039,25.382,nickel,3)
      B(s*1.471,2.287,0,.041,.059,25.401,silver,3)
      // Nine punched windows between the passenger doors.
      B(s*1.504,.433,0,.142,.866,17.193,silver,1)
      B(s*1.422,.394,0,.064,.893,17.117,warm,6)
      B(s*1.439,.791,0,.105,.102,17.089,beige,6)
      B(s*1.486,1.828,0,.161,.234,17.212,steel,1)
      B(s*1.417,1.863,0,.087,.308,17.209,ivory,6)
      B(s*1.563,-.124,0,.043,.214,25.416,dull,1)
      B(s*1.579,.189,0,.042,.044,17.167,nickel,1)
      B(s*1.534,-.319,0,.112,.077,25.428,black,10)
      for(let j=0;j<9;j++){
         const z=(j-4)*1.888
         holes.push([s*1.489,1.288,z,s*Q])
         V.panel(s*1.507,1.284,z,1.543,.916,sky,s*Q)
         if(j<8)struts.push([s*1.488,1.29,z+.944,s*Q])
      }
      for(let t of S){
         const a=s*Q,u=t*door
         B(s*1.49,1.278,t*8.437,.163,.904,.322,steel,1)
         B(s*1.404,1.273,t*8.459,.058,.902,.251,ivory,6)
         B(s*1.482,.974,t*11.366,.181,1.941,2.723,silver,1)
         B(s*1.406,.997,t*11.344,.057,1.94,2.654,warm,6)
         B(s*1.414,1.465,t*11.642,.116,1.019,.611,nickel,3)
         B(s*1.373,1.446,t*11.642,.041,.907,.511,0x24313c,8)
         B(s*1.574,.14,t*11.404,.041,.051,2.707,nickel,1)
         B(s*1.434,2.122,u,.231,.427,1.76,pearl,6)
         B(s*1.558,2.039,u,.097,.19,1.681,silver,1)
         B(s*1.58,1.073,t*11.392,.116,.881,.757,black)
         B(s*1.644,1.085,t*11.392,.03,.793,.653,0x24313c,8)
         B(s*1.253,.079,u,.584,.044,1.625,stone,10)
         B(s*1.564,.054,u,.243,.058,1.561,honey,2)
         B(s*1.683,.056,u,.051,.074,1.589,silver,1)
         for(let j=-4;j<=4;j++)B(s*(1.407+.035*j),.112,u,.014,.02,1.356,nickel,10)
         for(let d of S){
            B(s*1.529,1.024,u+d*.684,.204,1.897,.087,black,2)
            B(s*1.602,1.027,u+d*.763,.061,1.971,.053,steel,1)
            B(s*1.41,1.044,u+d*.81,.132,1.926,.104,beige,3)
            R(s*1.321,.602,u+d*.759,s*1.321,1.789,u+d*.759,.021,steel,3,8)
            for(let y of [.606,1.781])R(s*1.441,y,u+d*.759,s*1.322,y,u+d*.759,.025,dull,3,6)
         }
         const move=s<0?20:0
         B(s*1.51,.475,u,.115,.778,1.28,steel,move+1)
         B(s*1.509,1.829,u,.113,.216,1.281,silver,move+1)
         V.panel(s*1.511,1.303,u,.827,.927,sky,s*Q,move)
         for(let d of S){
            B(s*1.512,1.295,u+d*.529,.122,.916,.216,silver,move+1)
            B(s*1.514,1.283,u+d*.431,.131,.902,.054,black,move)
            B(s*1.513,.999,u+d*.638,.153,1.861,.026,coal,move)
         }
         for(let y of [.872,1.724])B(s*1.515,y,u,.137,.066,.833,black,move)
         B(s*1.491,.17,u,.164,.064,1.259,honey,move+2)
         B(s*1.555,.124,u,.062,.073,1.291,dull,move+3)
         B(s*1.354,2.039,u,.087,.146,1.48,steel,3)
         panel(s*1.301,2.051,u,.791,.117,art.warn,-a)
         B(s*1.581,1.967,u-.934*t,.119,.218,.099,nickel,3)
         B(s*1.649,1.965,u-.934*t,.03,.141,.063,amber,9)
         panel(s*1.601,1.802,t*11.602,.548,.301,art.flag,a)
         panel(s*1.596,1.567,t*10.764,.427,.17,art.cab,a)
         panel(s*1.591,.617,t*10.772,.719,.224,art.mta,a)
         panel(s*1.587,1.287,t*8.363,.202,.294,art.decal,a)
         // Separate the doorway from the seating saloon with bent brushed
         // metal, a narrow acrylic partition and the poster at eye level.
         B(s*.974,.376,t*8.546,.963,.596,.078,beige,6)
         B(s*.919,1.142,t*8.546,.952,.864,.082,nickel,3)
         B(s*.921,1.147,t*8.539,.899,.781,.12,ivory,6)
         panel(s*.942,1.162,t*8.453,.497,.668,t*s>0?art.notice:art.poster,t>0?PI:0)
         R(s*.461,.108,t*8.531,s*.461,2.233,t*8.531,.023,chrome,3,8)
         B(s*.946,1.599,t*8.54,.977,.042,.107,steel,3)
         B(s*1.123,.159,t*8.843,.341,.231,.148,brake,3)
      }
      B(s*1.583,1.951,-5.159,.069,.234,1.699,black)
      panel(s*1.626,1.952,-5.159,1.537,.191,art.hudson,Q*s)
      panel(s*1.605,1.816,6.942,.643,.167,art.crest,s*Q)
      for(let t of S){
         const z=t*8.376
         B(s*1.194,-.577,z,.431,.419,3.643,brake,3)
         for(let d of S){
            const u=z+d*1.119
            R(s*.531,-.622,u,s*1.184,-.622,u,.376,coal,0,13)
            R(s*1.192,-.622,u,s*1.396,-.622,u,.174,brake,3,9)
         }
      }
   }
   instances('M7A · recessed windows',holes,({B,R})=>{
      for(let d of S){
         B(.739*d,0,0,.048,.882,.191,coal)
         B(.701*d,0,.024,.015,.833,.121,nickel,3)
         B(0,.419*d,.005,1.516,.061,.187,black)
         B(0,.366*d,.016,1.402,.018,.145,coal)
         if(!eco)for(let s of S){
            let point=j=>[s*(.623+.091*cos(j*Q/6)),d*(.309+.091*sin(j*Q/6)),.013]
            for(let j=0;j<6;j++)R(...point(j),...point(j+1),.031,coal,0,5)
         }
      }
   })
   instances('M7A · window jambs',struts,({B})=>{
      B(0,0,.011,.413,.889,.152,steel,1)
      B(0,0,-.089,.393,.871,.076,ivory,6)
      B(.016,0,-.133,.013,.811,.019,beige,6)
   })
}


function ends(A,V,eco){
   const {B,R,panel,G,frame,F}=A
   for(let t of S)G(0,0,t*10.494,t===1?0:PI,()=>{
      // Two vestibules. A closed cab partition keeps the rider on the
      // public side and a second pane sits behind the glazing at the nose.
      B(0,1.158,.267,2.996,2.439,.104,ash,6)
      B(0,1.208,.137,1.032,2.336,.078,brake,3)
      B(0,1.131,.074,.946,2.176,.077,steel,1)
      B(0,1.255,.027,.642,.873,.049,coal)
      B(0,1.252,-.007,.561,.786,.034,black,8)
      B(0,.852,-.023,.666,.041,.021,dull,3)
      B(0,.642,.011,.773,.211,.053,silver,1)
      panel(0,.641,-.021,.507,.106,art.end,PI)
      R(.383,.774,-.034,.383,1.312,-.034,.023,chrome,3,8)
      B(0,.11,.031,.911,.081,.071,honey,2)
      B(0,2.031,-.028,.97,.23,.173,black)
      panel(0,2.037,-.12,.861,.145,art.route,PI)
      B(0,2.219,.121,2.964,.171,.303,beige,6)
      for(let s of S){
         B(s*.943,1.364,.165,.627,.881,.051,dull,3)
         B(s*.943,1.361,.121,.583,.846,.059,warm,6)
         panel(s*.948,1.362,.081,.548,.768,t*s>0?art.fares:art.notice,PI)
         B(s*1.021,.561,.134,.73,.434,.155,ash,6)
         B(s*1.063,.563,.028,.472,.342,.063,steel,3)
         for(let j=0;j<8;j++)B(s*1.063,.456+j*.03,-.003,.407,.01,.018,black)
         R(s*.556,.266,.033,s*.556,1.903,.033,.021,chrome,3,8)
         B(s*.551,1.934,.036,.046,.082,.134,stone,3)
      }
      if(t<0){
         B(0,1.155,2.176,3.11,2.424,.128,dull,3)
         B(0,1.142,2.302,1.272,2.257,.223,brake,1)
         B(0,.964,2.403,.819,1.807,.061,steel,1)
         B(0,1.318,2.477,.552,.741,.064,coal,8)
      }
   })
   G(0,0,12.774,0,()=>{
      const edge=[[1.548,1.813],[1.503,2.04],[1.443,2.266],[1.332,2.471],[1.124,2.626],[.872,2.716],[.548,2.79],[.331,2.814],[0,2.822]]
      // The blue end wraps onto the shoulders. The roof radius changes
      // across the three upper panes and around the train's marker pair.
      B(0,.879,-.113,3.087,2.149,.163,navy,2)
      B(0,-.199,-.028,3.066,.443,.203,steel,1)
      B(0,-.491,-.021,2.799,.13,.229,brake,1)
      for(let s of S){
         for(let j=1;j<edge.length;j++){
            const [x,y]=edge[j-1],[X,Y]=edge[j]
            F([x*s,1.857,.034],[X*s,1.857,.034],[X*s,Y,.034],[x*s,y,.034],sapphire,2)
            F([x*s,y,.034],[X*s,Y,.034],[X*s,Y,-.217],[x*s,y,-.217],indigo,2)
         }
         B(s*.941,1.106,-.005,1.096,1.916,.127,indigo,2)
         B(s*1.461,1.146,-.081,.155,1.899,.164,indigo,2)
         B(s*.931,1.279,.076,.894,1.36,.101,black)
         B(s*.929,1.296,.138,.819,1.284,.046,0x2c3b46,8)
         B(s*.936,1.692,.17,.759,.042,.031,0x697977,3)
         B(s*.792,1.304,.17,.022,1.131,.024,0x494f4a,3)
         R(s*.572,.631,.144,s*1.041,1.363,.201,.018,coal,0,6)
         R(s*.834,1.071,.237,s*1.171,1.656,.204,.022,black,0,6)
         R(s*1.434,.597,.043,s*1.434,1.887,.043,.017,sapphire,2,8)
         R(s*.133,2.514,.019,s*.133,2.514,.133,.119,brake,3,16)
         R(s*.133,2.514,.139,s*.133,2.514,.171,.084,black,6,12)
         R(s*.133,2.514,.173,s*.133,2.514,.194,.064,ash,3,12)
      }
      B(0,1.127,.068,.797,2.158,.193,black)
      B(0,1.113,.172,.726,2.036,.067,sapphire,2)
      B(0,1.277,.201,.557,1.107,.093,coal,2)
      B(0,1.286,.264,.458,.983,.039,0x2d383b,8)
      B(0,.133,.193,.729,.084,.078,silver,1)
      B(0,-.043,.186,.693,.173,.077,navy,2)
      B(0,-.22,.162,.727,.136,.373,dull,1)
      B(0,-.168,.229,.578,.076,.264,honey,2)
      B(0,-.477,.229,.388,.323,.753,coal)
      B(0,-.513,.571,.557,.241,.387,black,3)
      // Three white reflective chevrons run around the hinged front door.
      for(let s of S){
         B(s*.96,.307,.128,1.092,.522,.063,indigo,2)
         for(let j=0;j<5;j++){
            const a=.227+j*.397
            const left=max(.402,a),right=min(1.469,a+.577)
            if(left>=right)continue
            let x0=left,y0=.568-(left-a),x1=right,y1=.568-(right-a)
            if(y1<.059){x1-=.059-y1;y1=.059}
            const p=(x,y,z=.167)=>[s*x,y,z],h=.157
            if(x1>x0){
               F(p(x0,y0),p(x1,y1),p(min(1.476,x1+h),y1),p(x0+h,y0),chalk,2)
            }
         }
         F([0,.618,.251],[s*.351,.267,.251],[s*.351,.093,.251],[0,.444,.251],chalk,2)
         F([0,.264,.251],[s*.21,.054,.251],[s*.043,.054,.251],[0,.108,.251],chalk,2)
         R(s*.376,.563,.277,s*.376,1.821,.277,.014,silver,3,7)
         for(let y of [.671,1.329,1.612])R(s*.374,y,.099,s*.374,y,.3,.021,steel,3,6)
         for(let n=0;n<2;n++){
            const x=s*(.868+.23*n),y=.359
            R(x,y,.113,x,y,.266,.111,black,2,15)
            R(x,y,.262,x,y,.277,.114,steel,3,14)
            R(x,y,.283,x,y,.306,.093,n?red:ash,3,12)
            R(x,y,.302,x,y,.326,.073,n?fire:dull,n?9:3,12)
            if(n)R(x,y,.324,x,y,.343,.043,0xffbe88,9,12)
         }
         B(s*1.469,.349,.174,.097,.574,.109,brake,3)
         panel(s*1.036,-.222,.084,.683,.233,s>0?art.mta:art.cab)
         for(let p=0;p<3;p++)B(s*(.666+p*.142),-.426,.118,.056,.107,.093,brake,3)
      }
      R(-1.383,.195,.277,-1.383,.883,.277,.025,dull,3,7)
      R(-1.383,.201,.281,-.47,.201,.281,.026,dull,3,7)
   })
}
function saloon(A,eco){
   const {B,R,G,panel,instances}=A
   for(let s of S){
      // Two shallow light coffers and the brushed luggage rack below the
      // ceiling. Bent outer bars turn down between adjacent rack sections.
      B(.497*s,2.244,0,.424,.147,20.632,ash,3)
      B(.495*s,2.176,0,.277,.074,20.471,lit,7)
      B(.346*s,2.135,0,.026,.035,20.489,silver,3)
      B(.782*s,2.184,0,.159,.128,20.892,dull,3)
      B(.773*s,2.119,0,.128,.017,20.665,ash,10)
      B(s*1.131,2.158,0,.681,.187,20.91,ivory,6,0,0,.293*-s)
      B(s*1.137,1.981,0,.539,.068,17.037,beige,6)
      B(s*1.411,1.822,0,.071,.117,16.956,ash,3)
      R(s*.876,1.976,-8.467,s*.876,1.976,8.467,.045,chrome,3,9)
      R(s*.882,1.91,-8.483,s*.882,1.91,8.483,.024,silver,3,7)
      B(s*.872,1.942,0,.031,.044,16.786,black)
      for(let j=0;j<(eco?5:9);j++){
         const x=.951+j*(eco?.086:.0489)
         R(s*x,1.922,-8.397,s*x,1.922,8.397,.016,chrome,3,6)
      }
      for(let z of [-9.263,9.263]){
         B(s*1.097,2.117,z,.536,.107,1.099,pearl,6)
         B(s*1.091,2.046,z,.339,.051,.647,white,7)
      }
   }
   const supports=[]
   for(let i=-4;i<=4;i++){
      const z=i*1.888
      B(0,2.195,z+.92,1.573,.073,.041,beige,3)
      for(let s of S)supports.push([s*1.123,1.91,z+.771,s*Q])
   }
   instances('M7A · overhead stanchions',supports,({B,R})=>{
      B(0,-.014,0,.047,.041,.51,silver,3)
      B(0,.074,.241,.053,.206,.081,ash,6)
      R(0,.007,-.263,0,.229,-.311,.022,nickel,3,7)
      R(0,.192,-.303,0,.29,-.351,.024,silver,3,7)
   })
   for(let j of [-1,1]){
      B(0,2.069,j*8.501,1.042,.183,.113,pearl,6)
      panel(0,2.064,j*8.406,.692,.106,art.arrow,j===1?PI:0)
      B(.026,2.155,j*7.832,.116,.09,.162,coal)
      B(.018,2.107,j*7.827,.073,.051,.079,black,8)
      for(let s of S){
         B(s*1.033,1.599,j*10.027,.686,.867,.137,ash,6)
         panel(s*1.034,1.584,j*9.946,.578,.739,s===j?art.map:art.notice,j===1?PI:0)
         B(s*1.181,1.016,j*10.036,.319,.228,.129,steel,3)
         panel(s*1.181,1.059,j*9.953,.276,.067,art.lamp,j===1?PI:0)
         B(s*1.176,.961,j*9.949,.136,.041,.035,red)
      }
   }
   // Bags on the luggage rack, well clear of the aisle and seat positions.
   for(let [s,z,c] of [[-1,-4.672,coal],[1,-2.687,plum],[-1,4.122,navy],[1,6.191,black]]){
      B(s*1.126,2.088,z,.313,.191,.54,c,5)
      B(s*1.129,2.135,z-.01,.28,.121,.537,c,5)
      for(let d of S)B(s*1.122,2.096,z+d*.163,.331,.188,.033,brake)
      R(s*.94,2.122,z-.139,s*.94,2.122,z+.139,.012,dull,3)
   }
}
function chairs(A,eco){
   const {B,R,instances}=A
   const cushions=[],arms=[],benches=[]
   for(let j=0;j<rowZ.length;j++){
      const z=rowZ[j],dir=j<9?-1:1,rot=dir<0?PI:0
      for(let i=0;i<5;i++){
         const tint=[0xeff7ff,0xf4fff8,0xfffff8,0xf4f6ff,0xffffff][(j+i*7)%5]
         cushions.push([columns[i],rise,z,rot,1,1,1,tint])
      }
      for(let s of S){
         const center=s<0?-.742:.948,w=s<0?1.317:.876
         benches.push([center,rise,z,rot,w,1,1])
         arms.push([center-s*w/2,rise,z,rot])
      }
   }
   instances('M7A · bases',benches,({B})=>{
      B(0,.206,-.026,.782,.346,.309,brake,3)
      B(0,.313,.012,.988,.099,.397,dull,3)
      B(0,.056,-.042,.882,.076,.39,black)
      B(0,.612,-.246,.981,.425,.057,beige,6,0,-.131)
   })
   instances('M7A · headrests',cushions,({T,make,shape,B,F})=>{
      // Shape the shoulder rolls and main cushion separately. Normals
      // continue smoothly around each pad, but break at the sewn piping.
      // y, outer x, inner x, spine z, face z, shoulder z
      const rows=[
         [.415,.207,.158,-.216,-.117,-.108],
         [.514,.219,.158,-.236,-.094,-.083],
         [.647,.218,.153,-.257,-.115,-.106],
         [.793,.217,.151,-.288,-.161,-.154],
         [.922,.213,.163,-.311,-.18,-.167],
         [.956,.215,.135,-.313,-.178,-.148],
         [1.001,.215,.106,-.317,-.171,-.127],
         [1.075,.216,.091,-.321,-.152,-.112],
         [1.176,.211,.082,-.339,-.166,-.132],
         [1.211,.196,.08,-.336,-.196,-.172],
         [1.223,.178,.078,-.321,-.248,-.222],
         [1.225,.172,.077,-.306,-.282,-.274]
      ].filter((_,i)=>!eco||![2,4,6,9].includes(i))
      function skin(col,sections,flip=false){
         const stride=sections[0].length,cells=[]
         for(let i=1;i<sections.length;i++)for(let j=1;j<stride;j++){
            const a=i*stride+j,b=a-stride
            if(flip)cells.push(a,a-1,b-1,a,b-1,b)
            else cells.push(a,b-1,a-1,a,b,b-1)
         }
         const g=new T.BufferGeometry()
         g.setAttribute('position',new T.Float32BufferAttribute(sections.flat(2),3))
         g.setIndex(cells)
         g.computeVertexNormals()
         shape(make(g),0,0,0,1,1,1,col,5)
      }
      skin(deep,rows.map(([y,w,d,z,f])=>[[-d,y,f],[0,y,f+.017],[d,y,f]]))
      skin(0xc4bcaa,rows.map(([y,w,d,z])=>[[-w+.005,y,z],[w-.005,y,z]]),true)
      for(const s of S){
         skin(teal,rows.map(([y,w,d,z,f,u])=>{
            const t=(w+d)*.5
            return [[s*d,y,f],[s*(d+.015),y,u-.003],[s*t,y,u+.007],[s*(w-.009),y,u-.019],
               [s*w,y,(z+u)*.5],[s*(w-.005),y,z]]
         }),s<0)
         const [y,w,d,z,f,u]=rows.at(-1)
         F([s*d,y,f],[s*(w-.005),y,z],[s*w,y,(z+u)*.5],[s*((w+d)*.5),y,u+.007],teal,5)
      }
      const [y,w,d,z,f]=rows.at(-1)
      F([-w+.005,y,z],[w-.005,y,z],[d,y,f],[-d,y,f],deep,5)
      B(0,.413,.028,.424,.109,.434,cobalt,5)
      B(0,.474,.025,.406,.033,.419,deep,5)
      for(const s of S){
         B(.185*s,.466,.024,.067,.061,.422,lagoon,5)
         F([.143*s,.49,.233],[.217*s,.49,.233],[.207*s,.465,.251],[.149*s,.465,.251],lagoon,5)
      }
      F([-.147,.49,.233],[.147,.49,.233],[.149,.465,.251],[-.149,.465,.251],deep,5)
      // Flat-backed recess and chrome ticket clip visible from behind.
      B(0,.877,-.329,.31,.339,.043,0xb9b6ad,6,0,-.114)
      B(0,.968,-.355,.198,.036,.035,0xb7b4a7,3)
   })
   instances('M7A · chrome handholds',arms,({T,B,R,shape,make})=>{
      B(0,.603,.027,.052,.057,.389,beige,2)
      B(0,.639,.028,.057,.036,.388,coal,5)
      R(0,.386,.097,0,.628,.097,.013,dull,3,6)
      R(0,.596,-.158,0,1.042,-.233,.015,chrome,3,7)
      const contour=[[-.253,.791],[-.123,.793],[-.061,.819],[-.042,.874],[-.043,1.012],
         [-.068,1.081],[-.139,1.11],[-.269,1.11]].map(([z,y])=>new T.Vector3(0,y,z))
      const hoop=new T.TubeGeometry(new T.CatmullRomCurve3(contour),eco?8:12,.0215,eco?5:7,false)
      shape(make(hoop),0,0,0,1,1,1,0xd3b98d,12)
      R(0,1.111,-.202,0,1.111,-.263,.031,0xb6a48a,12,8)
   })
}


// Front coaches are seen only from the platforms. Reserve the outer track
// at Harlem so the two independent through trains keep their timetable.
function coaches(A,from,count,eco){
   const {instances,B,R,F,panel}=A
   const positions=[],windows=[]
   for(let j=from;j<from+count;j++){
      const z=-j*gap
      positions.push([0,0,z,0])
      for(let i=-4;i<=4;i++)windows.push([-1.539,1.271,z+i*1.888,-Q])
   }
   instances('Regional Rail · consist '+from,positions,({B,F,R})=>{
      B(0,.794,0,3.065,2.392,25.414,steel,1)
      B(0,2.106,0,2.987,.353,25.447,nickel,1)
      B(0,2.341,0,2.711,.177,25.382,steel,1)
      B(0,2.491,0,2.293,.163,25.347,silver,1)
      B(0,2.624,0,1.562,.141,25.296,nickel,1)
      B(0,.891,12.936,1.461,2.411,.633,coal,10)
      B(0,-.589,.146,2.367,.369,11.636,brake,3)
      for(let s of S){
         B(s*1.491,-.131,0,.179,.317,25.263,brake,3)
         B(s*1.477,2.099,0,.127,.047,25.397,silver,3)
         B(s*1.55,1.943,-4.963,.036,.184,1.727,coal)
         B(s*1.531,.027,0,.056,.058,25.417,dull,3)
         if(s===1)for(let j=-4;j<=4;j++){
            B(s*1.539,1.277,j*1.888,.074,.791,1.536,black)
            B(s*1.582,1.276,j*1.888,.018,.711,1.45,0x24323a,8)
         }
         for(let t of S){
            const u=t*door
            B(s*1.527,.969,u,.114,1.982,1.418,coal)
            B(s*1.584,.974,u,.063,1.887,1.346,steel,1)
            B(s*1.614,1.196,u,.055,.862,.893,black)
            B(s*1.655,1.196,u,.029,.746,.769,0x27313a,8)
            B(s*1.587,.136,u,.077,.081,1.37,honey,2)
            B(s*1.541,1.292,t*11.421,.078,.723,.736,coal)
            B(s*1.571,1.266,t*11.419,.051,.648,.611,0x263841,8)
            B(s*1.21,-.564,t*8.546,.391,.559,3.854,black)
            for(let r of S)R(s*.636,-.641,t*8.546+r*1.274,s*1.314,-.641,t*8.546+r*1.274,.312,coal,0,9)
         }
      }
   })
   instances('Regional Rail · distant windows '+from,windows,({B})=>{
      B(0,0,.004,1.557,.842,.096,black)
      B(0,0,.067,1.48,.741,.039,0x293744,8)
      B(0,.262,.086,1.392,.041,.013,0xcfc6a5,7)
      B(.138,-.243,.088,.721,.18,.014,0x28384a,8)
   })
   for(let [,y,z]of positions){
      for(let t of S){
         panel(-1.56,1.731,z+t*11.671,.441,.234,art.flag,-Q)
         panel(-1.559,.584,z+t*10.749,.656,.213,art.mta,-Q)
      }
      panel(-1.58,1.942,z-4.963,1.487,.141,art.hudson,-Q)
   }
   if(from>1){
      let z=-(from+count-1)*gap-12.733
      B(0,1.114,z,3.003,2.286,.164,indigo,2)
      for(let s of S){
         B(s*.906,1.363,z-.131,.786,1.231,.082,0x1a2428,8)
         R(s*1.11,.363,z-.017,s*1.11,.363,z-.236,.135,lit,7,10)
      }
      B(0,1.23,z-.199,.717,1.857,.151,navy,2)
   }
}
function model(k,r){
   const q=makeKit(k.T,new k.T.Scene(),[])
   q.eco=k.eco;q.weather=k.weather
   const s=r.mat
   return q.stageGroup('Regional Rail · M7A · 9286',()=>{
      q.phases(function trainSheet(){letters(q,s)},function saloonBuild(){
         const kit=id=>window.PlazaLobby.kit(q,null,s,id,s.sheet,finish)
         const A=kit(1),V=kit(2)
         q.phases(
            function railwayWindows(){hull(A,V,q.eco)},
            function cabEnds(){ends(A,V,q.eco)},
            function saloonTrims(){saloon(A,q.eco)},
            function upholsteredSeats(){chairs(A,q.eco)},
            function nextPair(){coaches(kit(3),1,2,q.eco)},
            function otherCoaches(){coaches(kit(4),3,5,q.eco)}
         )
      })
   })
}
const rigs=new WeakMap()
function ensure(k){
   const key=k.eye
   let r=rigs.get(key)
   if(r)return r
   const {T}=k,find=name=>k.world.marks.places.find(q=>q.name===name)
   const mat={inMotion:k.inMotion,origin:{value:new T.Matrix4()},state:{value:new T.Vector4(1,0,0,0)},south:{value:0}}
   r={k,mat,gct:find('central'),harlem:find('harlemEast'),guests:travelers.map((_,index)=>({index})),
      body:null,pose:null,load:null,ride:null,nearby:null,legs:0,templateCount:0}
   rigs.set(key,r)
   return r
}
function warmCoach(k){
   if(!k.world?.marks||!k.scene||!k.eye||k.preview)return
   const r=ensure(k)
   if(r.body||r.upload)return
   const run=r.load||=model(k,r)
   k.phases(function trainAssembly(){
      if(r.body||r.upload||r.load!==run)return
      const body=run.step()
      if(!body){k.phases(trainAssembly);return}
      r.load=null;r.upload=body
      body.visible=false;body.matrixAutoUpdate=false
      const ready=()=>{
         r.body=body;r.upload=null;r.templateCount++
         k.scene.add(body)
      }
      if(k.prepare?.swap)k.prepare.swap(body,ready,()=>r.upload===body)
      else ready()
   })
}
function parked(r){
   if(!r.body||r.ride)return null
   const eye=r.k.eye
   if(abs(eye.z-r.gct.b.z)<142&&abs(eye.x-r.gct.b.x)<49&&eye.y<r.gct.Y+9.45&&eye.y>r.gct.Y-.23){
      const [x,z]=r.gct.toLocal(eye.x,eye.z)
      if(z>=-132.38&&z<11.438&&abs(x)<(z<-29?8.639:39.)&&r.gct.group?.visible)return 'central'
   }
   if(abs(eye.z-r.harlem.b.z)<298&&abs(eye.x-r.harlem.b.x)<176&&eye.y<89&&r.harlem.group?.visible)return 'harlemEast'
   return null
}
function stationView(name,eye,site){
   const r=rigs.get(eye)
   if(!r?.body||r.ride)return
   const home=parked(r)
   if(home===name)place(r,home)
   else if(r.home===name)hide(r)
}
function hide(r){
   r.home=null
   if(r.body)r.body.visible=false
}
function place(r,home,z,open=1,tunnel=0,miles=0){
   const el=home==='harlemEast',site=el?r.harlem:r.gct
   if(z===undefined)z=el?rear:CentralTracks.carZ
   const group=r.body,m=r.mat
   if(!group)return
   if(!r.ride&&group.visible&&r.home===home&&r.z===z&&m.state.value.x===open&&m.state.value.y===tunnel&&!r.wasMoving)return
   r.home=home;r.z=z;r.wasMoving=!!r.ride
   const u=el?9.59-3.12*clamp((z-165.4)/154):CentralTracks.axis
   const y=el?H:site.Y+CentralTracks.level
   const [X,Z]=site.toWorld(u,z)
   const face=site.b.ry+(el?atan2(-3.12,154)*Math.min(ease(157,176,z),1-ease(307,330,z)):0)
   const south=r.ride?r.ride.south:el
   const outdoor=el?1-tunnel:0
   m.state.value.set(open,tunnel,miles,outdoor)
   // The tunnel fills this entire pane. Once opaque it must occlude
   // the glass and headlights of surface traffic drawn later.
   if(m.body2)m.body2.depthWrite=tunnel>=.999
   m.south.value=south?1:0
   group.matrix.makeRotationY(face).setPosition(X,y,Z)
   group.matrixWorldNeedsUpdate=true
   m.origin.value.copy(group.matrix).invert()
   group.visible=true
   const consist=r.ride?0:el?2:1
   if(r.consist!==consist){
      r.consist=consist
      for(let mesh of group.children){
         const id=mesh.material.userData.mnPassenger
         if(id>=3)mesh.visible=id===3?consist>=1:consist===2
      }
   }
   r.pose={x:X,y,z:Z,a:face,s:sin(face),c:cos(face)}
}
// Service profile, in scene seconds. Doors close before the consist
// accelerates. The time warp ends before the viaduct is visible.
const dwell=2.821,launch=8.801,dark=10.4,speed=20.378,brakeTime=17.38
const terminalDistance=44.395,transfer=1012.5,run=(transfer-rear)/speed+brakeTime*.5
const duration=2*dwell+launch+dark+run
function active(site){return site.current===0&&!!site.group?.visible&&(!site.cache?.has(0)||site.cache.get(0)===site.group)}
function location(r,now=r.k.time.value){
   const {ride}=r
   if(!ride)return
   if(ride.stamp===now)return
   const dt=ride.stamp===undefined?0:max(0,min(.214,now-ride.stamp))
   ride.stamp=now
   let t=ride.t+dt
   const south=ride.south,to=south?r.gct:r.harlem
   if(ride.requested){
      // Hide the long jump behind the same sealed tunnel. Keep the cabin
      // responsive while a cold target settles. Open once the deck exists.
      t=active(to)?min(duration,max(duration-dwell,t)):duration-dwell-.046
      if(active(to))ride.fading=max(0,ride.fading-dt*.874)
   }
   ride.t=min(duration,t)
   const v=south?duration-ride.t:ride.t
   const a=v-dwell,b=duration-v-dwell,platform=a<launch+dark*.475
   const delay=1-ease(1.426,2.615,min(v,duration-v))
   const ga=clamp(a/launch),feet=max(0,b),slow=min(brakeTime,feet)
   const u=platform?CentralTracks.carZ-terminalDistance*ga*ga:rear+min(transfer-rear,speed*(feet-slow+slow*slow/(brakeTime*2)))
   const transit=platform?ease(launch-2.64,launch-.062,a):ease(1.46,.073,run-b)
   const destinationReady=active(to)
   const transition=ride.requested?max(ride.fading,destinationReady?0:1):transit
   const progress=ride.t/duration
   let distance=terminalDistance*ga*ga
   if(!platform)distance=terminalDistance+13.291*dark+transfer-u
   if(a>launch&&b>run)distance=terminalDistance+(a-launch)*13.291
   if(ride.requested)distance+=now*14.965
   place(r,platform?'central':'harlemEast',u,transition>.01?0:delay,transition,distance)
   // A stable sample for the listener. Derive velocity from the service
   // curve so a seat change or the hidden tunnel cut never reads as speed.
   const motion=ride.motion??={}
   const runSpeed=a<launch?2*terminalDistance*ga/launch:b>run?13.291:speed*slow/brakeTime
   motion.speed=(south?1:-1)*(ride.requested?14.965*transition:runSpeed)
   motion.door=r.mat.state.value.x;motion.tunnel=transition;motion.exposure=r.mat.state.value.w
   motion.pose=r.pose;motion.end=door;motion.side=ride.from.side
   ride.next=south?'Grand Central':'Harlem–125 St'
   ride.label=ride.requested&&!destinationReady?'Approaching '+ride.next:
      ride.t<1.42?'Boarding  ·  '+ride.next:
      ride.t<dwell?'Closing doors  ·  '+ride.next:
      ride.t>duration-dwell?'Arriving  ·  '+ride.next:
      transition>.42?'Park Avenue Tunnel  ·  '+ride.next:
      platform?'Grand Central  ·  '+ride.next:'Park Avenue  ·  '+ride.next
   ride.progress=progress
   ride.done=ride.t>=duration&&destinationReady
}
function settleFrame(r,t){
   if(r.ride)location(r,t)
   else{
      const name=parked(r)
      if(!name){if(r.body?.visible)hide(r);return false}
      place(r,name)
   }
   return !!r.pose
}
function passengers(r,t){
   // The human animation pass runs before world.update publishes k.time.
   // Advance from its explicit timestamp so the people are on the same
   // frame as the train body and the camera during high-speed motion.
   if(!r.body||!settleFrame(r,t))return null
   const p=r.pose,eye=r.k.eye
   if(!r.ride&&hypot(eye.x-p.x,eye.z-p.z)>51.8)return null
   for(let [j,[i,n]]of travelers.entries()){
      const o=r.guests[j],x=columns[i],z=rowZ[n]
      o.x=p.x+x*p.c+z*p.s;o.z=p.z-x*p.s+z*p.c
      o.y=p.y+rise;o.dir=p.a+(n<9?PI:0)
      o.seat=seatTop
   }
   return r.guests
}
function railRide(k){
   const r=ensure(k)
   let offer=null
   function near(x,y,z){
      offer=null
      if(r.ride||k.flying||!r.body||!r.gct||!r.harlem)return null
      const north=abs(z-r.gct.b.z)<100&&abs(x-r.gct.b.x)<16
      if(!north&&(abs(z-r.harlem.b.z)>97||abs(x-r.harlem.b.x)>26))return null
      const site=north?r.gct:r.harlem
      if(!active(site))return null
      const [u,v]=site.toLocal(x,z),base=north?site.Y+CentralTracks.level:H
      if(abs(y-base-1.655)>.289||u<(north?.63:5.916)||u>(north?2.56:7.524))return null
      const side=v>(north?CentralTracks.carZ:rear)?1:-1
      const dist=abs(v-(north?CentralTracks.carZ:rear)-side*door)
      if(dist>3.417)return null
      const label=north?'Hudson Line  ·  Harlem–125 St':'Hudson Line  ·  Grand Central'
      if(dist>1.973)return {enabled:false,label}
      offer={north,side,x,y,z,u:u-(north?CentralTracks.axis:9.59),v:v-(north?CentralTracks.carZ:rear),stamp:k.time.value}
      return {enabled:true,label:'Board  ·  '+label}
   }
   function board(){
      if(!offer||r.ride||k.flying||!r.body||abs(k.time.value-offer.stamp)>.871)return false
      r.ride={south:!offer.north,t:0,index:0,from:offer,requested:false,done:false,progress:0}
      r.legs++
      location(r)
      offer=null
      return true
   }
   function changeSeat(){
      if(!r.ride)return false
      r.ride.changed=true
      r.ride.index=(r.ride.index+1)%views.length
      return true
   }
   function request(){
      const q=r.ride
      if(!q)return false
      if(!q.requested){q.requested=true;q.fading=1;q.stamp=undefined}
      return true
   }
   function cancel(){
      r.ride=null;offer=null
      hide(r)
   }
   function landing(){
      const q=r.ride,site=q.south?r.gct:r.harlem
      const u=q.south?1.693:6.412,v=(q.south?CentralTracks.carZ:rear)+q.from.side*door
      const [x,z]=site.toWorld(u,v)
      const y=(q.south?site.Y+CentralTracks.level:H)+1.655
      const yaw=(q.south?PI:.0)-site.b.ry
      return {exit:true,x,y,z,yaw,pitch:.047,progress:1,label:q.next}
   }
   function step(){
      const q=r.ride
      if(!q)return null
      location(r)
      if(q.done)return landing()
      const p=r.pose
      if(!p)return null
      let [x,y,z,a,b]=pose(q.index,q.south)
      if(q.index===0){
         // Approach the threshold square to the open leaf, then step
         // through the correct end of the coach and face down the aisle.
         // Keep the eye inside the door frame even at the activation edge.
         const from=q.from
         z=from.side*door
         a=from.side>0?0:PI
         if(!q.changed&&q.t<2.057){
            const cross=ease(.316,1.386,q.t),pivot=ease(.592,1.547,q.t)
            x=from.u+(x-from.u)*cross
            y=1.655+(y-1.655)*cross+.026*sin(cross*PI*2.)
            z=from.v+(z-from.v)*ease(0,.487,q.t)
            a=Q+(a-Q)*pivot
         }
         z-=from.side*1.068*(q.changed?1:ease(1.121,2.057,q.t))
      }
      const speed=1-r.mat.state.value.x
      const roll=sin(q.t*3.103)*.005+sin(q.t*5.17)*.003
      const sway=(sin(q.t*2.146)*.008+sin(q.t*8.347)*.004)*speed
      return {x:p.x+(x+sway)*p.c+z*p.s,y:p.y+y+roll*speed,z:p.z-(x+sway)*p.s+z*p.c,
        yaw:a-p.a,pitch:b+roll*.296*speed,label:q.label,progress:q.progress,exit:false}
   }
   function flightView(){
      if(!r.ride)return null
      if(r.home==='central'){
         const [x,z]=r.gct.toWorld(.313,93.433)
         return [x,z,r.gct.Y+24.367,-r.gct.b.ry,-.266,69]
      }
      const base=r.harlem,[x,z]=base.toWorld(.788,min(984.86,max(103.24,r.z+27.931)))
      return [x,z,28.473,.089-base.b.ry,-.293,72]
   }
   return {board,step,cancel,request,changeSeat,near,flightView,passengers:t=>passengers(r,t),
      get seat(){return r.ride?views[r.ride.index][5]:''},get riding(){return !!r.ride},
      get motion(){return r.ride?.motion||null},
      get rainCabin(){return r.ride?r.pose:null},get rainExposure(){return r.ride?r.mat.state.value.w:0},
      cameraFov:lens,viewCode:()=>r.ride?.south?'harlem-hudson':'hudson-departure',
      stats:()=>({assembled:r.templateCount,site:r.home,ready:!!r.body,moving:!!r.ride,
          seconds:r.ride?.t,legs:r.legs,coaches:r.consist,tripTime:duration,cost:r.body?.userData?.peakStageMs,peak:r.body?.userData?.peakStage,
          tint:r.mat.state.value.toArray(),polygons:r.body?.children.reduce((n,o)=>n+(o.geometry.index?.count||0)/3*(o.count||1),0)})}
}
window.MetroNorth={warm:warmCoach,stationView,views,travelers,columns,rowZ,rear,door,H,duration}
window.CityMetroNorth=railRide
})()
