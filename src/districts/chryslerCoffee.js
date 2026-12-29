// East 43rd Street. One working entrance to the street and one to the
// Van Alen lobby. Retail fit-out, lighting and sightlines in research/chrysler.md.
;(()=>{
'use strict'
const {PI,min,max,hypot,sin,cos,abs,atan2}=Math,Q=PI/2,tau=PI*2,S=[-1,1]
const front=-30.3,g=2.40815,shop=-2.43785,pitch=4.846,grade=.11,top=.144,gate=6.793
const bright=0xfff0d3,red=0x802c21,maroon=0x5e2017,cherry=0x461512,black=0x151316,
  nickel=0xb2aca1,steel=0x93918a,chrome=0xd6d8d6,brown=0x6e3d28,oak=0xaa7146,cream=0xead7b6,ivory=0xf3ede4,
  saffron=0xe1a469,leaf=0x648052,iron=0x373532,white=0xf9f8f2,milk=0xf5ecd7,gold=0xc39c68
const cafeTables=[1.741,3.11,4.479]
const tea=[[-1.892,7.678,0],[-1.892,9.109,0],[-3.184,9.64,Q]]
// Exposed positions are in Chrysler coordinates. Chairs and bar staff
// share the same datum as the walking surface, including the step.
const seats=[
  ...cafeTables.flatMap(d=>[[-3.139,d+front,Q,.462],[-1.956,d+front,-Q,.451]]),
  ...tea.flatMap(([x,d,a])=>[[x+.529*cos(a),d+front+.529*sin(a),a-Q,.466],
       [x-.533*cos(a),d+front-.533*sin(a),a+Q,.453]]),
  [3.83,front+1.114,0,.677]
]
const staff=[[1.478,front+4.79,Q],[1.71,front+6.013,-Q]]
const aisles=[[[2.406,front+1.09],[1.512,front+1.985],[-1.061,front+1.985],[-1.062,front+4.906]],
   [[-5.535,front+gate],[-2.418,front+gate],[-2.418,front+5.712]]]
const clamp=t=>min(1,max(0,t))
function walk(x,z){
   const d=z-front
   if(d<-.372||d>11.05||x>4.851||x< -4.608)return null
   if(d<.482&&abs(x-g)<.977)return .014+(grade-.014)*clamp((d+.257)/.638)
   if(x< -4.123&&abs(d-gate)>.876)return null
   if(x< -4.525||d<.168)return null
   if(x< -1.01&&d>=5.958&&d<10.83){
      const h=top*clamp((d-5.958)/.302)
      return .095+(grade+h-.095)*clamp((x+4.363)/.315)
   }
   return grade
}
function block(x,z){
   const d=z-front
   if(x< -4.528||x>4.886||d<-.105||d>11.034)return null
   if(d<.633)return abs(x-g)>.616
   if(x< -4.003)return abs(d-gate)>.484
   if(x>4.374||d>10.541||x> -1.169&&d>8.511)return true
   if(d>=5.867&&x< -1.125){
      if(d<6.133&&x< -3.307||x> -1.469&&d>6.129)return true
      if(d>7.072&&x> -1.696||d>9.87)return true
      for(const [u,v,a] of tea)if(hypot(u-x,v-d)<.469||hypot(u-.533*cos(a)-x,v-.533*sin(a)-d)<.367)return true
      return false
   }
   if(d>5.417&&x>=-1.556&&x<-.227)return true
   if(x>3.356&&d<1.514||x>3.956&&d<5.964)return true
   if(d<1.632&&x<.268||d<5.967&&x< -2.758)return true
   for(const u of cafeTables)if(hypot(x+2.521,d-u)<.476||hypot(x+1.956,d-u)<.376)return true
   if(x>-.415&&x<3.474&&d>2.602&&d<7.493)return true
   return false
}
function build(k,b,shell){
   const set=k.shared.chryslerCoffee||={}
   const {T,group:G}=k,phase=k.phases||((...fs)=>fs.forEach(f=>f()))
   const cx=b.x+sin(b.ry)*front,cz=b.z+cos(b.ry)*front
   set.inv||=new T.Matrix4().makeRotationY(b.ry).setPosition(cx,(k.height?.(b.x,b.z)||0)+grade,cz).invert()
   G(0,grade,front,0,()=>{
      if(!set.art)phase(function coffeeAtlas(){
         const atlas=graphic(k,phase)
         phase(function publishCoffeeAtlas(){set.art=atlas})
      })
      phase(function coffeeRoom(){
         const H=window.PlazaLobby.kit(k,b,set,31,set.art,surface)
         const glass=shader(k,set,true),geo=new T.PlaneGeometry(),m=new T.Matrix4(),v=new T.Vector3()
         const pane=(x,y,z,w,h,ry=0,rx=0)=>k.add(geo,glass,m.makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
         const d={H,pane,k,b,set,shell}
         room(d)
         phase(function fortyThird(){shopfront(d)},function arcade(){vestibule(d)},function bakery(){counters(d)},
           function pastries(){food(d)},function bar(){espresso(d)},function tins(){retail(d)},
           function banquette(){tables(d)},function posies(){china(d)})
      })
   })
}


const head='uniform mat4 whFrame; varying vec3 whP; varying vec3 whN; varying float whID;\n'
const vertex=`
  #include <begin_vertex>
  mat4 whObject=whFrame*modelMatrix;
  #ifdef USE_INSTANCING
    whObject=whObject*instanceMatrix;
  #endif
  whP=(whObject*vec4(position,1.)).xyz;whN=mat3(whObject)*normal;
  #ifdef USE_MAP
     whID=color.r;
  #else
     whID=uv.x;
  #endif
`
const formula=`
  float whHash(vec2 p){
     vec3 v=fract(p.xyx*vec3(.1213,.1179,.0967));v+=dot(v,v.zyx+17.314);
     return fract((v.x+v.y)*v.z);
  }
  float whWave(vec2 p){
     vec2 q=floor(p),v=fract(p);v=v*v*(3.-2.*v);
     return mix(mix(whHash(q),whHash(q+vec2(1,0)),v.x),mix(whHash(q+vec2(0,1)),whHash(q+vec2(1)),v.x),v.y);
  }
  float whPeak(float t,float r){t/=r;return 1./(1.+t*t);}
  float whLine(float x){return abs(fract(x+.5)-.5);}
  float whDist(vec2 p,vec2 b){
     vec2 q=abs(p)-b;
     return length(max(q,vec2(.0)))+min(max(q.x,q.y),0.);
  }
  vec3 whSky(vec3 p,vec3 d){
     vec3 wall=p+d*(18.17/max(.128,-d.z));
     vec2 cut=wall.xy/vec2(2.794,3.845);
     float light=step(.131,whLine(cut.x))*step(.137,whLine(cut.y));
     vec3 building=mix(vec3(.751,.733,.722),vec3(.234,.293,.319),light);
     building*=.84+.22*whHash(floor(cut));
     vec3 sky=mix(building,vec3(1.94,2.647,3.264),smoothstep(.14,.661,d.y));
     vec3 street=mix(vec3(.127,.126,.128),vec3(.537,.484,.449),smoothstep(-.137,-.075,d.y));
     return mix(street,sky,smoothstep(-.08,.019,d.y));
  }
  vec3 whEnvironment(vec3 p,vec3 d,float blur){
     vec3 s=mix(vec3(-1.),vec3(1.),step(vec3(.0),d));
     vec3 t=(mix(vec3(-3.362,.012,.138),vec3(4.663,3.534,8.879),step(vec3(.0),d))-p)/
       (s*max(abs(d),vec3(.00013)));
     float h=min(t.x,min(t.y,t.z));
     vec3 q=p+d*h;
     vec3 warm=vec3(.318,.232,.167);
     if(q.z<.141){
       float wx=whLine(q.x/4.846);
       float light=smoothstep(.052,.081,wx)*(1.-smoothstep(.063,.136,abs(wx-.331))*.06);
       vec3 street=whSky(q,d);
       warm=mix(vec3(.035,.021,.019),street*1.527,light);
     }else if(t.y<=t.x&&t.y<=t.z){
       if(d.y<0.)warm*=1.287;
       else{
         float r=length(q.xz-vec2(1.577,2.71));
         float grid=length(fract((q.xz+vec2(.867,.419))/vec2(1.217,1.459))-.5);
         vec3 ceiling=mix(vec3(.043,.014,.006),vec3(.263,.017,.008),1.-smoothstep(1.47,1.63,r));
         warm=ceiling+vec3(2.972,2.378,1.751)*(1.-smoothstep(1.09-blur,1.116+blur,r))+
           vec3(4.73,3.891,2.411)*whPeak(grid,.023+blur*.37);
       }
     }else{
       float band=1.-smoothstep(.084,.135+blur,abs(q.y-1.307));
       warm=mix(warm,vec3(.068,.017,.011),band);
       if(q.x>4.647&&q.z<5.921&&q.y<2.324){
          float rows=whLine((q.y-.943)/.646);
          float shelf=1.-smoothstep(.068,.133+blur,rows);
          warm=mix(vec3(.619,.372,.194),vec3(.046,.013,.011),shelf);
          if(q.y>1.953)warm+=vec3(.627,.543,.449)*whPeak(whLine(q.z/.235),.088);
       }
       if(q.x< -3.331&&q.y<.952)warm=vec3(.659,.293,.11);
       warm*=.579+.412*whPeak(q.z-1.,2.7);
     }
     return warm;
  }
  vec3 whSurface(vec3 p,vec3 n,vec3 v,float id,vec3 dye){
     vec3 N=abs(n);
     vec2 uv=N.y>.55?p.xz:vec2(N.x>N.z?p.z:p.x,p.y);
     vec2 footprint=fwidth(uv);
     float grainScale=max(footprint.x,footprint.y);
     float shimmer=1.-smoothstep(.18,.69,grainScale*253.);
     float grit=(whHash(floor(uv*253.))-.5)*shimmer;
     vec3 r=reflect(-v,n);
     float fresnel=pow(1.-clamp(dot(n,v),0.,1.),4.);
     float sun=whPeak(p.z-.37,2.876);
     vec2 off=p.xz-vec2(1.577,2.71);
     float dish=whPeak(length(off),2.177);
     float aisle=whPeak(p.x+2.238,.921);
     float down=clamp(.49+.411*n.y+.066*n.z-.078*n.x,.19,1.);
     vec3 lamp=vec3(.447,.302,.202)+vec3(.361,.214,.104)*dish+vec3(.573,.689,.815)*sun;
     lamp*=.579+.487*down+.042*grit;
     if(p.x> -1.59&&p.x<-.328&&p.z>5.478&&p.z<6.745)lamp*=.591;
     if(p.x< -1.038&&p.z>5.926)lamp*=vec3(1.434,1.426,1.276);
     float lampL=whLine((uv.x-.691)/1.421);
     lamp+=vec3(.217,.139,.058)*whPeak(lampL,.178)*whPeak(p.y-2.482,.796);
     if(p.x>3.966&&p.z<5.87&&p.y<2.406){
       float cove=whLine((p.y-.873)/.627);
       lamp+=vec3(.612,.329,.114)*whPeak(cove,.311);
     }
     if(id>4.5&&id<5.5)return dye*(2.654+.477*grit);
     if(id>12.5&&id<13.5)return dye*(1.371+.046*grit);
     if(id>11.5&&id<12.5){
        float joint=min(whLine(uv.x/1.186),whLine((uv.y+.086)/1.367));
        float detail=1.-smoothstep(.21,.76,grainScale*61.);
        float minerals=(whWave(uv*56.)-.5)*detail;
        float dots=smoothstep(.33,.48,grit)+.178*smoothstep(.334,.452,minerals);
        float seam=.00168+grainScale*.573;
        float edgeLight=whPeak(joint,seam)*.00168/seam;
        float stone=.021+.27*(whWave(uv*5.431)-.5)+.455*minerals+.493*grit;
        return dye*(.741+stone)+vec3(.057,.053,.044)*(dots+.581*edgeLight)+
              whSky(p,r)*(.037+.163*fresnel);
     }
     float edge=min(min(abs(p.x-4.648),abs(p.x+3.388)),abs(p.z-8.876));
     float contact=1.-.374*whPeak(p.y,.142)-.161*whPeak(p.y-3.54,.168);
     vec3 result=dye*lamp*contact;
     if(id<.5){
       result*=.938+.071*grit+.039*whWave(uv*4.);
       if(abs(p.y-1.306)<.191)result*=.831+.169*smoothstep(.139,.191,abs(p.y-1.306));
     }else if(id<1.5||id>=9.5&&id<10.5){
       vec2 st=vec2(uv.x*8.,uv.y*.78);
       float grain=whWave(st+vec2(.572*whWave(uv*1.814),.0));
       float ribbon=whWave(st*vec2(7.91,1.47));
       result*=.721+.319*grain+.217*ribbon;
       float coat=id>9.5?.09:.061;
       result+=whEnvironment(p,r,.074)*(coat+.213*fresnel);
     }else if(id<3.5){
       float lineFade=1.-smoothstep(.14,.76,footprint.y*476.);
       float scratch=(whHash(floor(uv*vec2(5.92,476.)))-.5)*lineFade;
       float brushed=id<2.5?.107:.023;
       float brushedWave=whWave(uv*vec2(4.87,33.6))-.5;
       vec3 dir=normalize(r+brushed*vec3(.319*grit,scratch+.239*brushedWave,.376*grit));
       vec3 reflected=whEnvironment(p,dir,brushed);
       float flare=whPeak(dir.y-.214,.094)+whPeak(dir.z+.273,.058)+whPeak(dir.z-.772,.107);
       result*=.463+.076*scratch+.103*grit;
       result+=dye*reflected*(.819+.506*fresnel)+dye*(.063+.421*flare);
       if(p.y<1.037&&p.x>-.296&&p.x<3.339&&p.z>2.653&&p.z<7.493){
          float y=whLine((p.y-.356)/.376);
          result*=.953-.527*whPeak(y,.121);
          result+=vec3(.137,.123,.116)*whPeak(y-.162,.051);
       }
     }else if(id<4.5||id>7.5&&id<8.5){
       vec2 tile=uv/vec2(1.112,.436);
       float shift=whHash(vec2(floor(tile.y),1.));
       tile.x+=shift;
       float seam=min(whLine(tile.x),whLine(tile.y)*.44);
       float stone=whWave(tile*vec2(4.6,36.)+vec2(0.,1.273*whWave(tile*1.726)));
       float vein=whWave(tile*vec2(3.,8.)+vec2(.0,.384*stone));
       float stream=whWave(tile*vec2(10.,119.));
       float red=id<4.5?1.:.369;
       result*=.984+red*(.094*grit+.343*(stone-.5)+.534*(vein-.5)+.341*(stream-.5)+.138*(shift-.5));
       result*=1.-.197*whPeak(seam,.0022);
       float bar=whDist(p.xz-vec2(1.546,5.006),vec2(1.784,2.125));
       float booth=whDist(p.xz-vec2(-3.164,3.151),vec2(.312,2.231));
       float col=whDist(p.xz-vec2(-.946,6.152),vec2(.466,.531));
       float ao=min(edge,min(booth,min(col,bar)));
       result+=whEnvironment(p,r,.26)*(.036+.137*fresnel);
       if(n.y>.58&&p.y<.172){
          float base=length(vec2(p.x+2.521,whLine((p.z-1.741)/1.369)*1.369));
          float chair=length(vec2(p.x+1.956,whLine((p.z-1.741)/1.369)*1.369));
          if(p.z>1.01&&p.z<5.32)ao=min(ao,min(base-.175,chair-.093));
          if(p.z>=6.106&&p.x< -1.136){
             float table=length(vec2(p.x+1.892,whLine((p.z-7.678)/1.431)*1.431));
             if(p.z>7.132)ao=min(ao,table-.191);
             ao=min(ao,min(length(p.xz-vec2(-3.184,9.64))-.181,min(abs(p.x+1.677),abs(p.z-9.957))));
          }
          result*=(.93+.124*aisle)*(1.-.633*whPeak(max(0.,ao),.239));
       }
     }else if(id<6.5){
       result*=.777+.233*whWave(uv*87.)+.258*grit+.339*max(0.,n.y);
       result+=vec3(.154,.078,.03)*whPeak(r.y-.536,.207);
     }else if(id<7.5){
       result=whEnvironment(p,r,.036)*.738+dye*.272+vec3(.018,.019,.016)*grit;
     }else if(id<9.5){
       result*=.918+.087*grit+.112*whWave(uv*111.);
       result+=dye*vec3(.449,.287,.126)*whPeak(r.y-.534,.241);
     }else if(id>14.5){
       result=dye*vec3(.721,.678,.611)+whEnvironment(p,r,.652)*.086;
       result+=vec3(.123,.063,.021)*whPeak(whLine(p.x/1.217),.188)*whPeak(p.y-2.803,.608);
       result*=.841+.129*whPeak(whLine(p.x*1.114)-.5,.346);
     }else if(id>13.5){
       vec2 grid=p.xz/vec2(1.217,1.459);
       float joint=min(whLine(grid.x),whLine(grid.y));
       float grain=whWave(grid*vec2(5.,31.));
       result*=.62+.274*grain+.421*whWave(grid*3.7);
       result+=.068*whEnvironment(p,r,.17);
       result*=1.-.699*whPeak(joint,.002);
     }
     return result;
  }
`
function shader(k,set,pane=false,map=null){
   const key=pane?'glass':map?'script':'solids'
   if(set[key])return set[key]
   const {T}=k
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,map:map||null,vertexColors:!pane,
      alphaTest:map?.298:0,transparent:pane,depthWrite:!pane})
   mat.forceSinglePass=true
   Object.assign(mat.userData,{localOrigin:true,noShadow:true,chryslerInterior:true,chryslerCoffee:true})
   mat.customProgramCacheKey=()=> 'watch43rd_'+key+'_1'
   mat.onBeforeCompile=s=>{
      s.uniforms.whFrame={value:set.inv}
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',vertex)
      s.fragmentShader=head+formula+s.fragmentShader
         .replace('#include <color_fragment>',map?'':'#include <color_fragment>')
         .replace('#include <opaque_fragment>',`
             vec3 whView=normalize((whFrame*vec4(cameraPosition,1.)).xyz-whP);
             vec3 whNorm=normalize(whN)*(gl_FrontFacing?1.:-1.);
             `+(pane?`
                vec3 whRay=reflect(-whView,whNorm);
                float whF=pow(1.-abs(dot(whNorm,whView)),3.);
                bool whStreet=whP.z<.267&&abs(whNorm.z)>.87;
                outgoingLight=whStreet?whSky(whP,whRay):whEnvironment(whP,whRay,.078);
                diffuseColor.a=(whStreet?.196:.105)+whF*.36;
             `:`
                outgoingLight=whSurface(whP,whNorm,whView,whID,diffuseColor.rgb);
             `)+`
             #include <opaque_fragment>
         `)
   }
   return set[key]=mat
}
function surface(k,b,set,id,map){return shader(k,set,false,map)}


// All typography and wall pictures are drawn once on a shared page.
function graphic(k,phase){
   return k.tex(1024,1024,c=>{
      const ink='#291711',light='#fff4df',white='#ffffff',gold='#d8ae7d'
      function text(s,x,y,w,size,color=white,f='Arial',weight=400,align='center'){
         c.fillStyle=color;c.textBaseline='middle';c.textAlign=align
         c.font=weight+' '+size+'px '+f;c.fillText(s,x,y,w)
      }
      function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
      phase(function marquees(){
      text('WatchHouse.',341,61,663,119,'#faf8f3','Georgia',700)
      text('WatchHouse.',341,185,663,119,ink,'Georgia',700)
      text('WatchHouse.',187,284,334,55,light,'Georgia',700)
      },function drinksList(){
      for(const [i,l] of [
         ['Coffee',''],['Espresso','4.5'],['Long Black','5'],['Flat White','6.5'],['Latte','6.5'],['Cortado','5.5'],
         ['Filter','5'],['Pour Over','8'],['Iced',''],['Cold Brew','6'],['Iced Matcha','7.5'],['Mocha','7'],
         ['Tea',''],['Earl Grey','5'],['Peppermint','5'],['Chai','6']].entries()){
         const y=344+32*i
         if(l[1]==='')box(14,y-19,358,1,light)
         text(l[0],17,y,276,24,light,'Arial',l[1]===''?700:400,'left')
         text(l[1],368,y,58,23,light,'Arial',500,'right')
      }
      },function roastLabels(){
      box(408,267,263,196,'#ede4cf');text('WatchHouse.',540,304,222,34,ink,'Georgia',700)
      text('MODERN    COFFEE',540,361,179,19,ink)
      text('•    01     /     BLEND     •',540,421,195,16,ink)
      box(408,483,119,176,'#efe9e3')
      text('01',468,510,78,27,ink)
      text('BRAZIL',468,557,90,14,ink,'Arial',700)
      text('SERRA NEGRA',468,586,98,12,ink)
      text('WatchHouse.',468,633,105,16,ink,'Georgia',700)
      box(542,483,130,173,'#f6f2e9');box(552,492,110,105,'#aabad4')
      text('COLD BREW',607,626,123,16,ink,'Arial',700)
      box(405,679,272,215,'#39211a');box(412,686,258,201,'#d8be97')
      const seed=k.rng(7813)
      for(let j=0;j<34;j++){
        const x=419+seed()*227,y=693+seed()*153
        box(x,y,8+seed()*22,12+seed()*34,j%4?'#25180f':'#ece3ce')
      }
      },function sandwichBoard(){
      box(707,6,311,462,'#38150f');box(718,18,288,439,'#561d15')
      text('WatchHouse.',860,78,266,47,light,'Georgia',700)
      text('MODERN COFFEE',860,166,229,22,gold)
      text('Espresso',860,245,252,31,light,'Georgia',400)
      text('Filter',860,290,252,31,light,'Georgia',400)
      text('Fresh Pastry',860,335,252,31,light,'Georgia',400)
      text('OPEN   •   43RD ST',860,411,226,21,gold)
      box(713,493,301,268,'#f4ecd8');box(728,511,271,231,'#d3bd97')
      c.beginPath();c.arc(865,626,99,0,tau);c.fillStyle='#b3c7c7';c.fill()
      c.strokeStyle='#ebe4ce';c.lineWidth=4;c.stroke()
      box(709,803,295,58,'#5e1910')
      text('E X I T',855,834,231,42,'#ff6954','Arial',700)
      },function pastryLabels(){
      for(const [i,l] of ['CROISSANT','DANISH','DOUGHNUT','ALMOND','COOKIE'].entries())text(l,103+i*201,996,183,29,ink,'Arial',600)
      })
   },true)
}
const logo=[2,3,678,119,13],darkLogo=[2,126,678,116,11],menu=[7,253,374,615,13],pack=[408,267,263,196,11],
   coffee=[408,483,119,176,11],tap=[542,483,130,173,11],piece=[405,679,272,215,11],sign=[707,6,311,462,11],
   circle=[713,493,301,268,11],exit=[709,803,295,58,5]
function room({H:{B,R,F,panel,lathe,instances}}){
   B(.312,-.095,5.474,8.776,.19,10.722,cream,8)
   B(-2.613,top*.5,8.377,2.969,top,4.543,0xba785a,4)
   B(.282,3.629,5.473,8.846,.191,10.784,0x653523,14)
   // The 43rd Street shop is shallow at the front and broadens into the
   // triangular seat nook. Follow this jog at the real step into the room.
   for(const [x,z,w,d]of [[4.721,5.471,.161,10.804],[-3.507,3.213,.17,5.746],[-3.772,5.975,.68,.223],
      [.313,10.751,8.831,.176],[1.845,8.813,5.737,.151],[-.967,8.63,.261,4.217]]){
      B(x,1.772,z,w,3.571,d,ivory)
      for(const [y,h]of [[.102,.211],[1.306,.166],[3.431,.207]])B(x,y,z,w+.034,h,d+.029,maroon,10)
   }
   B(-3.752,2.032,3.097,.477,4.112,5.794,ivory)
   B(-3.746,1.988,5.91,.677,3.904,.265,ivory)
   B(4.454,1.756,5.958,.457,3.523,.668,ivory)
   B(4.429,.652,5.948,.473,1.303,.712,maroon,10)
   B(4.629,1.592,7.276,.11,.748,1.969,brown,1)
   panel(4.569,1.602,7.274,1.921,.701,piece,-Q)
   B(1.873,2.396,8.658,5.533,2.103,.128,0xc1bb9c,15)
   B(1.866,1.308,8.664,5.466,.112,.141,maroon,10)
   for(const x of [-.891,4.598])B(x,2.416,8.613,.053,2.024,.129,iron)
   // Projected drinks list on the flat face of a square pier.
   B(-.936,1.736,6.12,1.015,3.594,1.108,ivory)
   B(-.94,.649,6.123,1.049,1.349,1.153,red,10)
   panel(-.944,2.099,5.557,.864,1.397,menu,PI)
   panel(-.418,2.182,6.123,.926,1.523,menu,Q)
   B(-.939,3.477,6.125,1.066,.19,1.128,maroon,1)
   B(-.952,3.512,5.247,.341,.079,.143,black)
   // Polished cylindrical rim. The bent return encloses a single satin
   // diffuser almost three metres across with an exposed soft bevel.
   const x=1.577,z=2.71
   lathe(x,0,z,[[1.493,3.552],[1.549,3.484],[1.538,3.423],[1.516,3.402],[1.409,3.395],
      [1.291,3.407],[1.178,3.448],[1.143,3.493],[1.137,3.517],[1.129,3.534]],red,10,64)
   lathe(x,0,z,[[1.147,3.491],[1.138,3.472],[1.102,3.479],[1.101,3.522]],cherry,1,64)
   lathe(x,0,z,[[1.106,3.498],[.964,3.496],[.717,3.492],[.384,3.489],[0,3.488]],bright,5,64)
   const points=[]
   for(let j=0;j<7;j++)for(let i=0;i<7;i++){
      const u=-3.052+i*1.217,v=.313+j*1.459
      if(v<.51||u>4.357||hypot(x-u,z-v)<1.721||v>8.769&&u>-.991||hypot(u+.928,v-6.108)<.88)continue
      points.push([u,3.534,v,0])
   }
   instances('WatchHouse · cylinder lights',points,({lathe})=>{
      lathe(0,0,0,[[.057,0],[.053,-.022],[.019,-.029],[.015,-.068],[.04,-.069],[.039,-.174],[.032,-.177]],chrome,3,10)
      lathe(0,0,0,[[.032,-.171],[.031,-.182],[0,-.182]],bright,5,10)
   })
}


function shopfront({H:{B,G,panel,F,R,lathe},pane}){
   // Two bays on 43rd. The open central door is folded toward the
   // counter. The left of the pair is on the east, camera facing south.
   const ink=0x211d1b,plinth=0x141514
   for(const [x,door] of [[shop,false],[g,true]]){
      B(x,3.988,.156,pitch,1.309,.414,plinth,12)
      if(!door)B(x,.259,.201,pitch,.749,.477,plinth,12)
      for(const s of S){
         B(x+s*(pitch*.5-.233),1.62,.178,.466,3.477,.454,plinth,12)
         B(x+s*1.942,1.723,.057,.052,3.252,.095,ink,3)
         B(x+s*.69,1.546,.128,.067,2.946,.134,steel,3)
         B(x+s*1.317,3.063,.178,1.212,.42,.102,iron,3)
         pane(x+s*1.317,door?1.439:1.724,.147,1.216,door?2.84:2.213,PI)
         if(door){
            B(x+s*1.317,.183,.138,1.213,.368,.137,steel,2)
            B(x+s*1.309,.938,.186,1.215,.033,.146,nickel,3)
         }else{
            const u=x+s*.252
            R(u,.239,-.046,u,.239,-.114,.123,steel,3,14)
            R(u,.239,-.122,u,.239,-.148,.087,iron,3,10)
         }
      }
      B(x,2.823,.119,3.843,.068,.124,nickel,3)
      B(x,3.322,.127,3.862,.058,.134,steel,3)
      B(x,3.065,.194,1.357,.458,.142,iron,3)
      if(!door){
         pane(x,1.711,.151,1.324,2.164,PI)
         B(x,.645,.143,3.898,.056,.121,nickel,3)
         B(x,.62,.432,3.839,.134,.515,0xb78978,4)
         B(x,.984,.457,3.828,.145,.447,maroon,10)
         for(let i=0;i<9;i++)B(x+.178*i-.237,1.15,.484,.136,.19,.091,i<5?0xb07d79:cream,11)
         // Steamer connection and projecting hose cap at the transom.
         const u=x+1.722
         R(u,.264,-.04,u,.264,-.193,.143,gold,3,14)
         R(u,.263,-.172,u,.263,-.225,.087,brown,3,10)
         for(const s of S)R(u+s*.076,.28,-.16,u+s*.158,.255,-.224,.043,gold,3,8)
         B(u-.457,.255,-.068,.427,.196,.019,nickel,2)
         for(let y=.193;y<.34;y+=.043)B(u-.447,y,-.082,.351,.01,.012,iron)
      }else{
         panel(x,3.787,-.064,2.268,.409,logo,PI)
         B(x,2.747,.187,1.333,.147,.239,steel,3)
         for(let i=0;i<5;i++)B(x+1.557,2.927+i*.082,.077,.669,.041,.081,nickel,3)
         B(x,2.53,.203,.373,.149,.143,black)
         panel(x,2.53,.289,.331,.079,exit)
         for(let s of S){
            const u=x+.691*s
            pane(u,1.519,.486,.639,2.271,Q)
            B(u,.198,.484,.052,.47,.719,steel,2)
            for(let h of [.948,1.012,2.629])B(u,h,.484,.068,.038,.716,nickel,3)
            B(u,1.307,.82,.073,2.628,.073,nickel,3)
            B(u-.039*s,1.138,.718,.041,.525,.041,iron,3)
         }
      }
   }
   // Interior reveal of the street windows and the return to the service tap.
   B(-.026,1.754,.546,.974,3.533,.689,ivory)
   B(-.027,.645,.563,.997,1.339,.689,red,10)
   for(let i=0;i<2;i++){
      const x=i?4.467:-3.811,w=i?.372:.776
      B(x,1.773,.56,w,3.547,.599,ivory)
      B(x,.652,.568,w+.016,1.339,.637,red,10)
   }
   B(.426,3.247,.581,8.313,.569,.655,ivory)
   for(let x of [g,shop])R(x,2.944,.519,x,2.968,.519,.067,bright,5,13)
   B(g,-.084,.042,1.369,.132,.673,nickel,2,0,-.142)
   // Semicircular coir mat ends before the first pastry case.
   for(let j=0;j<24;j++){
      const a=PI*j/24,b=PI*(j+1)/24
      F([g,.007,.232],[g+cos(b)*1.241,.007,.232+sin(b)*1.223],[g+cos(a)*1.241,.007,.232+sin(a)*1.223],null,0xae714a,9)
   }
   F([g-.702,.011,.762],[g+.702,.011,.762],[g+.702,.011,1.05],[g-.702,.011,1.05],darkLogo)
   // Narrow bar seat beside the entry. The second sill holds packaged beans.
   B(3.837,.525,.379,.92,1.028,.29,maroon,10)
   B(3.834,1.038,.43,.916,.048,.463,steel,2)
   B(3.833,1.198,.572,.907,.03,.334,nickel,2)
   for(let x of [3.429,4.226])R(x,1.057,.521,x,1.188,.521,.017,steel,3)
   const x=-.465
   B(x,.449,1.111,.842,.883,.558,nickel,2)
   B(x,.916,1.124,.856,.048,.611,chrome,3)
   for(let i=-4;i<=4;i++)B(x+.07*i,.941,1.128,.028,.007,.342,iron,3)
   let a=[x-.238,.926,.968]
   const pts=[[x-.238,1.121,.968],[x-.211,1.183,.988],[x-.146,1.214,1.048],[x-.104,1.198,1.104],[x-.079,1.101,1.164]]
   for(const v of pts){R(...a,...v,.017,chrome,3,9);a=v}
   B(-.026,1.923,.912,.513,.62,.041,maroon,1);panel(-.026,1.922,.946,.465,.562,circle)
   // Black slatted bench on the grate, an A-board and bronze standpipe.
   B(0,.225,-.308,.952,.059,.272,iron,2)
   for(let j=0;j<19;j++){
      const x=(j-9)*.049
      B(x,.269,-.317,.027,.035,.347,nickel,3)
      if(j%9===0)B(x,.048,-.312,.038,.353,.292,iron)
   }
   G(4.146,0,-.982,-.454,()=>{
      for(const s of S){
         B(0,.297,s*.168,.565,.855,.042,maroon,1,0,-.362*s)
         const a=-s*.362
         const pts=[]
         for(const [x,h] of [[-.257,-.396],[.257,-.396],[.257,.396],[-.257,.396]]){
            pts.push([x*s,.297+h*cos(a),s*.198+h*sin(a)])
         }
         F(...pts,sign)
      }
      R(-.296,.711,0,.289,.711,0,.031,gold,3,8)
   })
}
function vestibule({H:{B,G,F,panel,R},pane}){
   // North side of the terminal corridor. In lobby coordinates, the full
   // opening is z=-24.37..-19.64 in the east wall at x=-4.308.
   G(-4.265,0,0,-Q,()=>{
      const lo=5.93,hi=10.66
      const edge=7.526,mid=(hi+edge)/2
      B((lo+hi)/2,2.928,-.127,hi-lo,.231,.342,steel,3)
      for(const x of [lo+.093,edge-.028,hi-.093]){
         B(x,1.466,-.167,.12,2.729,.248,steel,3)
         for(const t of S)B(x+t*.043,1.474,-.008,.024,2.704,.043,iron,3)
      }
      for(let j=0;j<28;j++){
         const u=lo+(j+.5)*(hi-lo)/28,h=j%2?.098:.168
         B(u,3.048+h*.5,-.023,.109,h,.139,nickel,3)
         B(u,3.074+h,-.011,.06,.057,.15,steel,3)
      }
      pane(mid,1.729,-.136,hi-edge-.127,2.169)
      panel(mid,1.728,-.118,1.426,.252,darkLogo)
      B(mid,.411,-.117,hi-edge,.644,.123,iron,3)
      for(const h of [.117,.713])B(mid,h,-.028,hi-edge,.038,.141,nickel,3)
      // Fluted triangular steel grille below the glass, facing the lobby.
      for(let i=0;i<6;i++){
         const x=edge+.059+i*.491
         B(x,.389,-.04,.028,.601,.117,nickel,3)
         for(let j=0;j<5;j++){
            const h=.554-.1*j
            R(x+.025,.123+h,-.009,x+.45-j*.078,.123,-.009,.018,chrome,3,6)
         }
      }
      B(mid,.412,-.284,hi-edge,.606,.198,maroon,10)
      B(mid,.736,-.291,hi-edge,.05,.203,nickel,3)
      B(gate,2.641,-.151,1.357,.314,.147,iron,3)
      panel(gate,2.621,-.236,.325,.095,exit,PI)
      for(const s of S){
         const u=gate+s*.674
         B(u,.276,-.318,.061,.277,.55,nickel,3)
         B(u,2.435,-.322,.062,.081,.551,nickel,3)
         B(u,1.274,-.59,.065,2.341,.069,iron,3)
         pane(u,1.434,-.323,.481,2.104,Q)
         R(u,1.264,-.077,u,1.259,-.567,.019,nickel,3)
         R(u,.438,-.068,u,.224,-.34,.03,steel,3)
         R(u,.438,-.58,u,.224,-.34,.03,steel,3)
      }
      B(gate,-.013,-.076,1.498,.158,.47,0xaf7351,4,0,.326)
   })
}


function counters({H:{F,B,R,panel,lathe},pane}){
   // Three rolled stainless bands. Quarter-cylinder bends run continuously
   // into the flat brushed steel faces without double caps at the shoulder.
   function island(x,z,w,d){
      const layer=(y,h,r,margin,c,kind,cap)=>{
         const u=w*.5-margin,v=d*.5-margin
         const edge=[]
         for(let i=0;i<4;i++){
            const a=Q*i
            for(let j=0;j<=5;j++){
               const t=a+j*Q/5
               edge.push([x+(i===0||i===3?u-r:r-u)+r*cos(t),z+(i<2?v-r:r-v)+r*sin(t)])
            }
         }
         for(let j=0;j<edge.length;j++){
            const [a,b]=edge[j],[c0,d0]=edge[(j+1)%edge.length]
            F([a,y,b],[a,y+h,b],[c0,y+h,d0],[c0,y,d0],c,kind)
            if(cap)F([x,y+h,z],[c0,y+h,d0],[a,y+h,b],null,c,kind)
         }
      }
      B(x,.403,z,w-.167,.796,d-.171,iron)
      for(const [i,y] of [.013,.394,.765].entries()){
         const h=[.298,.272,.259][i]
         layer(y,h,.096,.0,nickel,2,true)
         if(i<2)layer(y+h,.11,.071,.043,chrome,3,false)
      }
   }
   island(1.547,3.328,3.396,1.049)
   island(2.785,5.646,.898,3.455)
   island(.252,5.991,.884,2.671)
   // Wine-red working strip and the shallow wash-area fascia behind.
   B(1.554,.394,7.221,1.745,.763,.428,cherry,1)
   B(1.551,.79,7.211,1.757,.044,.446,nickel,2)
   B(2.396,.489,5.875,.254,.887,2.802,maroon,1)
   B(2.384,1.064,5.876,.314,.085,2.911,red,10)
   B(2.38,.977,5.883,.178,.181,2.92,maroon,1)
   // Vitrine on a brushed tray, transparent hinged cover, two shelves.
   const x=1.542,z=3.229
   B(x,1.047,z,2.911,.046,.716,steel,2)
   B(x,1.077,z,2.813,.019,.638,0x62412c,1)
   for(let t of S){
      B(x,1.386,z+t*.336,2.918,.046,.042,nickel,2)
      B(x+t*1.432,1.386,z,.051,.043,.644,nickel,2)
      for(const u of [-1,0,1])B(x+u*1.433,1.222,z+t*.337,.044,.32,.047,nickel,2)
      pane(x,1.222,z+t*.335,2.814,.309,t<0?PI:0)
      pane(x+t*1.432,1.219,z,.625,.314,Q*t)
   }
   pane(x,1.382,z,2.836,.627,0,-Q)
   B(x,1.362,z+.291,2.836,.026,.024,bright,5)
   for(let j=0;j<5;j++){
      const u=.465+j*.542
      B(u,1.149,z-.257,.158,.078,.011,ivory,0,0,-.154)
      panel(u,1.153,z-.269,.131,.046,[4+201*j,974,198,44,11],PI)
   }
   // Square display and receipt printer turned toward the street.
   B(2.967,1.135,3.661,.372,.22,.275,iron,3)
   B(2.966,1.239,3.652,.339,.039,.243,black)
   R(2.937,1.101,3.672,2.927,1.351,3.687,.031,steel,3,10)
   B(2.944,1.411,3.69,.382,.254,.052,iron,3,-.221,.124)
   panel(2.949,1.413,3.726,.337,.193,pack,-.221)
}
function food({H:{instances},k}){
   const rng=k.rng(435)
   const twists=[],round=[],chips=[],rings=[]
   for(let r=0;r<3;r++)for(let i=0;i<17;i++){
      const x=.25+i*.161+(rng()-.5)*.014,z=3.011+r*.189
      const a=(rng()-.5)*.61
      const v=[x,1.097,z,a,.947+rng()*.142]
      if(i<5||i>=11&&i<14)twists.push(v)
      else if(i<8)round.push(v)
      else if(i<11)rings.push(v)
      else chips.push(v)
   }
   instances('WatchHouse · croissants',twists,({sphere})=>{
      for(let i=-3;i<=3;i++){
         const u=abs(i)
         sphere(i*.019,.016-u*.003,-u*u*.0031,.024-u*.001,.034-u*.006,.046-u*.005,
           [0xd08031,0xb55f21,0xdf9140,0x9b4719][u],6,i*.193,0,-i*.105)
      }
   })
   instances('WatchHouse · fruit danish',round,({lathe,sphere})=>{
      lathe(0,0,0,[[.041,-.008],[.064,.012],[.061,.026],[.049,.031],[.044,.022],[0,.019]],0xc07734,6)
      sphere(0,.019,0,.041,.014,.041,0xf1b361,6)
      for(let t of S)sphere(t*.014,.034,.008*t,.016,.013,.018,0x8e2e1a,6)
   })
   instances('WatchHouse · glazed rings',rings,({lathe})=>{
      lathe(0,0,0,[[.037,-.008],[.057,.004],[.061,.018],[.047,.044],[.021,.037],[.018,.021],[.019,.0]],0xa26334,6)
      lathe(0,0,0,[[.055,.034],[.044,.047],[.021,.041],[.016,.031]],0x6f341c,6)
   })
   instances('WatchHouse · chocolate cookies',chips,({lathe,sphere})=>{
      lathe(0,0,0,[[.047,-.006],[.059,.009],[.05,.021],[0,.028]],0xba7138,6)
      for(let j=0;j<6;j++)sphere(.038*sin(j*2.3),.024,.036*cos(j*2.3),.008,.006,.008,0x40231a,6)
   })
}
function espresso({H:{B,G,R,F,panel,sphere,lathe,instances}}){
   // Triple-group machine, tapered end panels, horizontal cup rail, pressure
   // gauge, three portafilter handles and milk wands on the working side.
   G(2.796,1.024,5.852,Q,()=>{
      for(const s of S)for(const t of S)R(s*.531,0,t*.211,s*.531,.083,t*.211,.04,black,2,10)
      B(0,.105,0,1.281,.067,.584,iron,2)
      B(0,.281,.019,1.214,.308,.362,red,10)
      B(0,.373,.084,1.349,.211,.446,maroon,10)
      B(0,.462,0,1.371,.041,.674,chrome,3)
      B(0,.496,0,1.299,.027,.593,iron,3)
      for(const s of S){
         B(.665*s,.324,.001,.042,.279,.574,chrome,3)
         B(.68*s,.274,.071,.027,.155,.436,red,10)
         for(const y of [.193,.267,.441])B(0,y,.312,1.352,.022,.029,nickel,3)
         B(.63*s,.321,.334,.039,.191,.049,nickel,3)
         R(.527*s,.273,-.116,.567*s,.173,-.236,.012,chrome,3)
         R(.567*s,.173,-.236,.558*s,.069,-.311,.012,chrome,3)
         R(.687*s,.464,.286,.687*s,.591,.286,.014,chrome,3)
      }
      R(-.686,.581,.286,.686,.581,.286,.014,chrome,3)
      panel(0,.366,.337,.476,.089,logo)
      for(let i=-1;i<=1;i++){
         const x=i*.339
         R(x,.156,-.19,x,.285,-.19,.063,chrome,3,10)
         R(x,.191,-.192,x,.191,-.361,.029,black,3,9)
         R(x,.326,-.15,x,.326,-.217,.046,steel,3,12)
         R(x,.326,-.212,x,.326,-.223,.038,ivory,11,12)
         for(let j=-2;j<=2;j++)B(x+.048*j,.417,-.186,.027,.028,.018,j?steel:bright,j?2:5)
      }
   })
   const cups=[]
   for(let i=0;i<8;i++)for(let j=0;j<3;j++)for(let r=0;r<(i>4?2:1);r++)cups.push([2.622+j*.144,1.534+.093*r,5.346+i*.141,.13+.391*(i%3)])
   instances('WatchHouse · cups warming',cups,({lathe,R})=>{
      lathe(0,0,0,[[.052,0],[.053,.012],[.046,.066],[.033,.086],[.032,.094],[.019,.094],[.017,.09],[0,.089]],white,0,10)
      R(.051,.016,0,.066,.029,0,.006,milk,0,5);R(.066,.029,0,.061,.053,0,.006,milk,0,5);R(.061,.053,0,.037,.064,0,.006,milk,0,5)
   })
   for(const [x,z,j]of [[2.779,4.161,0],[2.779,4.489,0],[2.779,4.817,0],[.293,6.82,1]]){
      const body=j?ivory:iron
      B(x,1.054,z,.304,.059,.281,black,3)
      lathe(x,1.067,z,[[.111,0],[.116,.068],[.139,.089],[.121,.332],[.098,.406],[.074,.42]],body,2,12)
      R(x,1.484,z,x,1.524,z,.084,nickel,3,11)
      lathe(x,1.504,z,[[.064,0],[.105,.091],[.149,.208],[.148,.314],[.121,.328],[0,.328]],0x402416,10,12)
      R(x,1.823,z,x,1.861,z,.15,black,3,12)
      B(x-.131,1.325,z,.051,.104,.128,chrome,3)
      B(x-.116,1.214,z,.054,.079,.071,iron)
      panel(x+.138,1.235,z,.131,.182,coffee,Q)
   }
   // Digital taps above a perforated drip tray and stainless pitcher rinser.
   for(const [x,z] of [[.226,5.219],[.226,5.728]]){
      B(x,1.026,z,.348,.011,.412,iron,3)
      for(let j=-5;j<=5;j++)B(x,1.033,z+j*.033,.337,.01,.012,chrome,3)
      R(x,1.032,z,x,1.418,z,.028,nickel,3,10)
      R(x,1.319,z,x+.16,1.317,z,.017,nickel,3,9)
      R(x+.16,1.318,z,x+.16,1.264,z,.017,nickel,3,9)
      B(x,1.435,z,.083,.262,.196,iron,3)
      panel(x-.051,1.439,z,.179,.226,tap,-Q)
      panel(x+.051,1.439,z,.179,.226,coffee,Q)
   }
   for(let j=0;j<4;j++){
      const z=6.46+j*.237
      lathe(2.748,1.026,z,[[.072,0],[.076,.031],[.068,.149],[.064,.158],[.061,.158],[.059,.138],[.057,.04]],steel,3,11)
      for(const y of [1.072,1.153])R(2.682,y,z,2.637,y,z,.009,nickel,3,6)
      R(2.637,1.072,z,2.637,1.153,z,.009,nickel,3,6)
   }
}


function retail({H:{B,panel,R,lathe,instances}}){
   const z=3.312,width=4.428
   const tins=[],packets=[],pots=[],label=[],boxes=[]
   for(let j=0;j<3;j++){
      const y=.878+j*.627
      B(4.496,y,z,.373,.165,width,maroon,10)
      B(4.501,y-.087,z,.296,.022,width-.017,red,10)
      B(4.377,y-.099,z,.027,.013,width-.105,bright,5)
      for(let i=0;i<(j===2?18:22);i++){
         const t=1.286+i*(j===2?.231:.191)
         if(j===0){
            if(i%8===6||i%8===7)continue
            pots.push([4.466,y+.083,t,0,1,i%3?.816:1])
            label.push([4.39,y+.152,t,0,.602])
         }else if(j===1){
            if([2,8,9,16,17].includes(i))continue
            const tint=i>16?0xebdac1:i>8?0xc79689:0xb493a7
            boxes.push([4.49,y+.189,t,0,1,1,1,tint])
            packets.push([4.407,y+.197,t,0])
         }else{
            tins.push([4.456,y+.084,t,0])
            label.push([4.359,y+.207,t,0,1])
         }
      }
   }
   instances('WatchHouse · single origin tins',tins,({lathe})=>{
      lathe(0,0,0,[[.087,0],[.091,.013],[.089,.197],[.093,.209],[.093,.237],[.082,.244],[0,.245]],nickel,3,12)
   })
   instances('WatchHouse · tasting packs',boxes,({B})=>B(0,0,0,.158,.211,.167,white,11))
   instances('WatchHouse · sample jars',pots,({lathe})=>{
      lathe(0,0,0,[[.062,0],[.071,.089],[.066,.13],[.055,.143],[0,.146]],white,0,10)
      lathe(0,0,0,[[.069,.127],[.067,.161],[0,.165]],cherry,1,10)
   })
   instances('WatchHouse · labels',label,({panel})=>panel(0,0,0,.086,.131,coffee,-Q))
   instances('WatchHouse · cartons',packets,({panel})=>panel(0,0,0,.127,.092,pack,-Q))
   for(const [z,y] of [[1.655,1.59],[2.909,1.59],[4.449,1.59],[2.569,.972],[4.158,.972]]){
      B(4.411,y+.103,z,.046,.21,.146,brown,1)
      panel(4.381,y+.106,z,.132,.193,coffee,-Q)
   }
}
function tables({H:{B,panel,R,G,F,lathe,sphere,instances}}){
   // Saffron banquette along the curved corner wall, fine steel chairs
   // opposite. Rear club seating is one step above the public sales area.
   B(-3.176,.205,3.174,.532,.407,4.525,cherry,1)
   B(-3.397,.612,3.166,.074,.716,4.544,brown,1)
   for(let i=0;i<4;i++){
      const z=1.479+1.131*i
      B(-3.152,.414,z,.586,.099,1.127,saffron,9)
      B(-3.368,.735,z,.153,.492,1.129,saffron,9,0,0,.079)
      R(-2.86,.423,z-.549,-2.86,.423,z+.549,.039,saffron,9,8)
      R(-3.379,.967,z-.558,-3.379,.967,z+.558,.046,saffron,9,9)
   }
   function seating(x,z,a,w,n){
      G(x,top,z,a,()=>{
         B(0,.196,0,.512,.39,w,cherry,1)
         B(.187,.777,0,.153,.861,w,maroon,1)
         B(.187,1.216,0,.156,.052,w,red,10)
         B(.187,1.191,0,.158,.011,w,bright,5)
         for(let j=0;j<n;j++){
            const u=(j+.5-n/2)*w/n,v=w/(2*n)
            B(-.036,.431,u,.546,.072,v*2-.007,cream,9)
            F([.108,.612,u],[.071,1.146,u+v-.006],[.071,1.146,u-v+.006],null,cream,9)
            for(const s of S)R(.105,.612,u,.066,1.145,u+s*(v-.009),.016,cream,9,7)
            R(.07,1.143,u-v+.005,.07,1.143,u+v-.005,.019,cream,9,7)
         }
      })
   }
   seating(-1.387,8.741,0,3.183,4)
   seating(-2.901,10.22,-Q,2.269,3)
   B(-1.369,.859,7.125,.541,1.398,.075,brown,1)
   B(-1.112,1.979,8.812,.149,.638,3.031,brown,1)
   B(-1.194,1.922,8.82,.043,.485,2.988,chrome,7)
   B(-1.211,2.161,8.821,.052,.034,2.996,bright,5)
   for(let i=0;i<12;i++)B(-1.222,1.918,7.45+.249*i,.006,.493,.006,chrome,3)
   B(-.986,1.992,6.921,.074,.776,.681,brown,1)
   panel(-1.032,1.997,6.922,.647,.748,circle,-Q)
   const round=cafeTables.map(d=>[-2.521,0,d,0])
   const stools=[]
   for(const [x,d,a] of tea){
      B(x,top+.747,d,.621,.053,.632,nickel,2)
      B(x,top+.776,d,.598,.009,.609,red,10)
      stools.push([x-.533*cos(a),top,d-.533*sin(a),a])
   }
   stools.push([3.827,0,1.111,Q,1,1.495,1])
   const bases=[...round,...tea.map(([x,d])=>[x,top,d,0])]
   instances('WatchHouse · foot plates',bases,({lathe})=>{
      lathe(0,0,0,[[.194,.003],[.197,.014],[.181,.033],[.049,.037],[.045,.669],[.089,.701],[.09,.74]],steel,2,14)
   })
   instances('WatchHouse · café tables',round,({lathe})=>{
      lathe(0,0,0,[[0,.711],[.291,.711],[.312,.721],[.313,.748],[.307,.758],[.298,.759]],nickel,2,20)
      lathe(0,0,0,[[.303,.752],[.301,.764],[0,.764]],white,8,20)
   })
   instances('WatchHouse · bent wire stools',stools,({lathe,R})=>{
      lathe(0,0,0,[[0,.393],[.169,.394],[.179,.411],[.184,.432],[.172,.453],[0,.453]],oak,1,14)
      for(let t of S)for(let s of S){
         R(.157*s,.011,.146*t,.094*s,.405,.084*t,.011,steel,3,7)
         R(.157*s,0,.146*t,.157*s,.018,.146*t,.015,iron,3,7)
         R(.135*s,.157,.121*t,.135*t,.157,-.121*s,.009,nickel,3,7)
      }
   })
   const chairs=cafeTables.map((z,i)=>[-1.956,0,z,i===0?.082:i===2?-.076:.017])
   instances('WatchHouse · bentwood chairs',chairs,({lathe,R,F})=>{
      lathe(0,0,0,[[0,.408],[.187,.403],[.202,.415],[.206,.434],[.197,.451],[.131,.449],[0,.433]],0x956039,1,16)
      for(let s of S){
         for(let t of S){
            R(.202*t,.012,.173*s,.133*t,.397,.152*s,.011,nickel,3,8)
            R(.202*t,.001,.173*s,.202*t,.023,.173*s,.015,black,3,7)
         }
         R(.144,.362,.153*s,.208,.691,.133*s,.011,chrome,3,9)
         R(-.152,.387,.153*s,.129,.387,.153*s,.014,steel,3,8)
      }
      R(.201,.671,-.148,.201,.671,.148,.015,nickel,3,9)
      for(let i=0;i<7;i++){
         const p=(i-3.5)*.056,q=p+.056,a=.225-p*p*1.545,b=.225-q*q*1.545
         F([a,.704,p],[a+.017,.836,p],[b+.017,.836,q],[b,.704,q],oak,1)
         R(a,.704,p,b,.704,q,.008,brown,1,6)
         R(a+.017,.836,p,b+.017,.836,q,.011,brown,1,6)
      }
   })
}
function china({H:{instances}}){
   const surfaces=[...cafeTables.map(d=>[-2.521,.765,d]),...tea.map(([x,d])=>[x,top+.781,d])]
   const vases=surfaces.map(([x,y,z],i)=>[x,y,z+.166,i*.46])
   vases.push([3.794,1.215,.531,0])
   instances('WatchHouse · bud vases',vases,({lathe,sphere,R})=>{
      lathe(0,0,0,[[.037,.002],[.038,.055],[.021,.085],[.021,.112],[.025,.12],[.018,.126],[.016,.115]],0x999584,7,10)
      for(let i=0;i<3;i++){
         const a=2.157*i,x=.049*sin(a),z=.041*cos(a),y=.203+i*.031
         R(.009, .037,.007,x,y,z,.0027,leaf,0,5)
         sphere(x*.698+.018,y*.754,z*.698,.025,.008,.011,leaf,0,a,.32,.41)
         sphere(x,y,z,.01,.009,.01,gold)
         for(let j=0;j<4;j++)sphere(x+.012*sin(j*Q),y+.002,z+.012*cos(j*Q),.01,.008,.013,white,0,.53*j,.39,.133*j)
      }
   })
   const drinks=surfaces.map(([x,y,z],i)=>[x+.071*(i%2?-1:1),y,z-.095,1.41*i])
   instances('WatchHouse · flat whites',drinks.filter((q,i)=>i%3!==2),({lathe,R})=>{
      lathe(0,0,0,[[.029,.001],[.096,.011],[.098,.017],[.052,.012],[.032,.009],[.026,.013],[0,.013]],ivory,0,13)
      lathe(0,0,0,[[.033,.012],[.046,.037],[.05,.084],[.046,.085],[.043,.07]],white,0,15)
      lathe(0,0,0,[[.045,.079],[.037,.08],[0,.079]],0xb16f39,10,15)
      for(let i=-1;i<=1;i++)R(i*.009,.081,-.014,(i-1)*.003,.081,.014,.0032,cream,0,6)
      R(.04,.021,0,.066,.031,0,.006,ivory,0,6)
      R(.066,.031,0,.067,.061,0,.006,ivory,0,6)
      R(.067,.061,0,.047,.071,0,.006,ivory,0,6)
   })
   instances('WatchHouse · iced matcha',drinks.filter((q,i)=>i%3===2),({lathe,R,B})=>{
      lathe(0,0,0,[[.037,.001],[.041,.019],[.048,.129],[.044,.152],[0,.151]],0x839b54,10,13)
      lathe(0,0,0,[[.048,.139],[.05,.154],[.046,.167],[0,.167]],0xedeabe,0,13)
      R(.021,.149,.008,.033,.236,-.003,.004,ivory,0,6)
      for(const s of S)B(.013*s,.166,.01*s,.02,.012,.021,0xb1bda2,7,.24*s)
   })
}
window.ChryslerCoffee={walk,block,build,seats,staff,aisles}
})()
