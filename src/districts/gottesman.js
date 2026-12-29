'use strict'
// The Polonsky exhibition, Gottesman Hall and west lobby arcade.
// All objects and printed studies are original. See research/gottesman.md.
;(()=>{
const {abs,cos,sin,PI,hypot,atan2}=Math,S=[-1,1],TAU=2*PI
const FLOOR=4.61,Z0=-3.762
const ivory=0xe6dfd4,blanc=0xfffbec,stone=0xb3a292,shadow=0x947c67
const bronze=0x604123,oak=0x94582a,ebony=0x20150d,dark=0x281e18
const gold=0xba8240,brass=0xd9b678,matte=0xd5c9ae,paper=0xfff8e8
const sky=0x192c51,ink=0x192027,wine=0x803328,velvet=0x233335
const piers=[-5.597,0,5.597]
// Three main showcases and side bays share their physical clearances.
// Each pose is rotated about the centerline of the aisle it addresses.
const cases=[
   [0,3.405,0,1.639,1.031,'folio'],
   [0,-1.353,0,1.075,.946,'globe'],
   [0,-6.227,0,2.228,1.269,'castello'],
   [0,-10.376,0,4.1,1.168,'papers']
]
for(const s of S){
   cases.push([3.826*s,3.092,-s*PI/2,3.087,1.128,s>0?'writing':'printing'])
   cases.push([3.826*s,-3.092,-s*PI/2,3.087,1.128,s>0?'atlases':'life'])
   cases.push([7.385*s,8.859,PI,3.987,1.362,s>0?'posters':'papers'])
   cases.push([7.493*s,.134,-s*PI/2,3.892,1.459,s>0?'writing':'printing'])
   cases.push([7.398*s,-8.537,0,3.654,1.244,s>0?'atlases':'life'])
   cases.push([10.179*s,-.106,-s*PI/2,2.756,1.12,s>0?'parakeets':'chart'])
   for(const t of S)cases.push([10.331*s,t*6.087,-s*PI/2,3.274,1.067,t*s>0?'posters':'papers'])
   cases.push([3.826*s,0,-s*PI/2,1.153,.823,s>0?'globe':'leaf'])
}
function onDeck(x,z,h){
   if(!(h>3.73&&h<8.1&&z> -16.774&&z<24.879))return false
   if(z>8.589)return abs(x)<5.256
   return abs(x)<11.687
}
function label(x,z,h){
   if(!onDeck(x,z,h)||z>23.412)return null
   if(z>8.753)return 'Gottesman Hall · Gallery entrance'
   return 'Gottesman Hall · Treasures'
}
function clear(x,z,a,b,w,d){
   return abs(x-a)<w*.5+.248&&abs(z-b)<d*.5+.248
}
function blocked(x,z,h){
   const a=abs(x)
   if(z>23.812)return z<24.813&&abs(a-1.566)<.742
   if(z>21.452)return Math.min(a,abs(a-3.132))>1.013
   if(z>9.132){
      if(a>4.54)return true
      for(let v of [12.3,16.04,19.786])if(clear(a,z,4.175,v,.83,.839))return true
      return false
   }
   if(z>7.942)return a>1.393
   const v=z-Z0
   if(a>10.716||v< -11.617)return true
   for(let d of piers){
      if(abs(v-d)<.913&&abs(a-3.826)<1.377)return true
   }
   if(abs(v)<1.819&&abs(a-3.826)<.931)return true
   for(let [u,w,r,b,d] of cases){
      if(abs(cos(r))<.5?clear(x,v,u,w,d,b):clear(x,v,u,w,b,d))return true
   }
   if(a>9.732&&abs(abs(v)-10.167)<1.22)return true
   return false
}
function material(k,b,map,glass=false){
 const {T}=k
 const m=new T.MeshBasicMaterial({vertexColors:true,map:map||null,transparent:glass,depthWrite:!glass})
 m.name='Gottesman · '+(glass?'museum glazing':map?'printed studies':'stone, walnut and bronze')
 m.userData.noShadow=m.userData.libraryRoom=m.userData.gottesman=m.userData.localOrigin=true
 m.defines={TERRAIN_DEPTH:1}
 const origin=new T.Matrix4().makeRotationY(b.ry)
 origin.setPosition(b.x,(k.height?.(b.x,b.z)||0)+FLOOR,b.z)
 origin.invert()
 m.customProgramCacheKey=()=> 'SASB-treasures-'+(glass?'g':map?'p':'r')
 m.onBeforeCompile=q=>{
    q.uniforms.treasureOrigin={value:origin}
    const head='uniform mat4 treasureOrigin;varying vec3 tmP;varying vec3 tmN;varying float tmStyle;\n'
    q.vertexShader=head+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec4 tmQ=vec4(position,1.);
       vec3 tmA=normal;
       #ifdef USE_INSTANCING
         tmQ=instanceMatrix*tmQ;
         tmA=mat3(instanceMatrix)*tmA;
       #endif
       tmP=(treasureOrigin*modelMatrix*tmQ).xyz;
       tmN=mat3(treasureOrigin*modelMatrix)*tmA;
       tmStyle=${map?'color.r':'uv.x'};
    `)
    q.fragmentShader=head+`
       float tmHash(vec2 v){
          vec3 s=fract(v.xyx*vec3(.1121,.1314,.1149));
          s+=dot(s,s.yzx+33.531);return fract((s.x+s.y)*s.z);
       }
       float tmN2(vec2 v){
          vec2 i=floor(v),t=fract(v);t=t*t*(3.-2.*t);
          return mix(mix(tmHash(i),tmHash(i+vec2(1,0)),t.x),
             mix(tmHash(i+vec2(0,1)),tmHash(i+1.),t.x),t.y);
       }
       float tmPool(vec2 x){return 1./(1.+dot(x,x));}
       float tmSlot(float x){return 1./(1.+x*x);}
    `+q.fragmentShader.replace('#include <color_fragment>',map?'':'#include <color_fragment>').replace('#include <opaque_fragment>',`
       vec3 p=tmP+vec3(0.,0.,3.762);
       vec3 N=normalize(tmN);
       vec3 eye=normalize((treasureOrigin*vec4(cameraPosition,1.)).xyz-tmP);
       vec3 R=reflect(-eye,N);
       float edge=pow(clamp(1.-abs(dot(eye,N)),.0,1.),4.);
       float x=abs(p.x),z=abs(p.z),h=p.y;
       float season=mod(z+2.796,5.597)-2.796;
       vec2 u=abs(N.y)>.61?p.xz:vec2(abs(N.x)>.68?p.z:p.x,h);
       ${map?printLight:glass?glassLight:stoneLight}
       #include <opaque_fragment>
    `)
 }
 return m
}
// Sectional highlights follow the display cases and the pendant centers.
// The polished floor is an analytic reflection of the stationary joinery.
const stoneLight=`
   float aisleLight=tmPool(vec2((x-3.833)*1.414,season*.517));
   float pier=tmPool(vec2((x-3.846)*1.1,(z-5.61)*1.27));
   float lamp=tmPool(vec2((x-7.171)*.679,(mod(z+4.02,8.04)-4.02)*.623));
   float warm=tmPool(vec2((x-7.171)*.481,(h-4.514)*.89));
   float lateral=tmPool(vec2((x-10.714)*.891,(h-2.179)*.51));
   float upright=tmPool(vec2((x-4.097)*.493,(h-3.1)*.473));
   float shoulder=tmPool(vec2((z-12.477)*.684,(h-2.432)*.41));
   vec3 fill=vec3(.316,.227,.156)*(.78+.29*N.y+.128*N.x);
   fill+=vec3(1.021,.882,.738)*(lateral*.78+upright*.61+shoulder*.47);
   fill+=vec3(.79,.48,.27)*(lamp*.72+warm);
   if(z>12.501)fill=vec3(.338,.281,.218)*(.962+.19*N.y)+vec3(.532,.36,.207)*tmPool(vec2((z-19.756)*.241,(h-4.163)*.446));
   if(tmStyle<.5){
      // Carrara bands and variegated marble piers. Low-contrast large
      // veins sweep across faces, cut by individual block boundaries.
      vec2 uv=u*mat2(.833,.407,-.509,1.013);
      // Stone near the raised end bays catches the brightest uplight.
      // Raking spill from the exhibits leaves deep but colored shoulders
      // on the other sides of the columns.
      float endBay=tmPool(vec2((x-4.793)*1.684,(z-5.641)*1.017));
      float windowSill=tmPool(vec2((x-10.571)*1.442,(z-2.451)*.981));
      float wallSpot=tmSlot((h-1.962)*.586);
      float beam=tmSlot((x-4.839)*.881+(h-2.38)*.13)*tmSlot((z-6.141)*.761);
      float sideFill=(.201+.799*tmSlot((h-2.385)*.574))*(.731+.269*N.y);
      fill*=vec3(.468,.445,.454)+.259*max(0.,-.812*N.x-.448*N.z);
      fill+=vec3(.929,.758,.597)*(endBay*.848+windowSill*.502+beam*.273)*sideFill;
      fill+=vec3(.19,.137,.091)*wallSpot*max(0.,N.z)*shoulder;
      fill*=.629+.371*smoothstep(.01,.81,abs(z-5.32));
      if(z>12.)fill*=1.278;
      float sw=tmN2(uv*.69)+.411*tmN2(uv*2.661);
      float wav=tmN2(uv*vec2(.633,3.181)+sw*1.897)+.081*tmN2(uv*18.);
      float pat=pow(max(0.,1.-abs(wav-.537)*12.),2.)*smoothstep(.441,.981,sw);
      float strong=tmN2(uv*vec2(.437,1.741)+.714*sw+1.26*tmN2(uv*1.27));
      float broad=smoothstep(.61,.841,strong)*(.391+.681*sw);
      vec2 tile=u/vec2(1.441,.583);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 rim=abs(fract(tile+.5)-.5);
      float seams=1.-smoothstep(.002,.013,min(rim.x*2.,rim.y));
      float block=.674+.233*tmHash(floor(tile))+.094*sw+.131*wav;
      float ao=.59+.41*smoothstep(.03,.82,h);
      outgoingLight*=fill*block*ao*(1.-.188*seams-.568*pat-.217*broad);
      outgoingLight+=vec3(.117,.106,.09)*edge;
   }else if(tmStyle<1.5){
      vec2 ws=abs(N.y)>.7?u:vec2(u.y,u.x);
      float grain=tmN2(ws*vec2(93.,4.36)+tmN2(u*4.1)*1.13);
      float stripe=.81+.23*grain+.089*tmN2(ws*vec2(36.,1.26));
      float rail=tmSlot((h-.733)*9.);
      float contact=.62+.38*smoothstep(.0,.218,h);
      outgoingLight*=vec3(.883,.714,.569)*contact*stripe*(.433+.526*rail+.33*N.y);
      outgoingLight+=vec3(.075,.069,.066)*(.19+.62*edge+.37*tmSlot((R.y+.27)*9.));
   }else if(tmStyle<3.5){
      float n=tmN2(vec2(h*143.,(p.z+p.x)*5.33));
      float glint=tmSlot((abs(R.x)-.862)*22.)+.62*tmSlot((abs(R.z)-.955)*31.);
      float rail=tmSlot((R.y+.063)*21.);
      float line=tmSlot((R.y-.317)*27.);
      float upper=tmSlot((R.y-.775)*7.);
      vec3 mirror=vec3(.397,.398,.439)*(glint+rail*.57+edge*.733)+vec3(.891,.619,.374)*(line+.243*upper);
      outgoingLight*=vec3(.861,.781,.756)*(.218+.31*n+.387*N.y+glint+.361*rail);
      outgoingLight+=mirror*(tmStyle>2.5?.403:.192);
   }else if(tmStyle<4.5){
      outgoingLight*=vec3(3.271,2.441,1.682);
   }else if(tmStyle<5.5){
      float lip=.76+.21*max(N.y,.0);
      float diffuse=1.171+.211*tmSlot((h-1.548)*2.81);
      outgoingLight*=vec3(.897,.879,.861)*lip*diffuse;
      outgoingLight+=vec3(.118,.112,.109)*edge;
   }else if(tmStyle<6.5){
      float g=tmN2(vec2(47.1,2.634)*u+tmN2(u*3.)*1.62);
      float poolLight=tmPool(vec2((x-7.13)*.579,(mod(z+4.02,8.04)-4.02)*.673));
      float lit=.168+1.437*poolLight+.385*tmSlot((x-3.71)*1.11);
      float end=tmSlot((abs(z-8.166)-2.65)*3.91);
      lit*=.791+.337*end;
      if(z>12.)lit=.711+.862*tmSlot((z-18.7)*.486);
      outgoingLight*=vec3(1.11,.921,.739)*lit*(.679+.43*g)*(.97-.34*N.y);
      outgoingLight+=vec3(.131,.083,.047)*(edge+.281*abs(N.x));
   }else if(tmStyle<7.5){
      float stripe=tmN2(u*vec2(4.639,3.164));
      float grad=tmSlot((x-2.726)*1.741);
      outgoingLight*=vec3(.582,.497,.338)*(.719+.319*stripe+.251*grad);
      outgoingLight+=vec3(.002,.006,.004)*(.419+grad);
   }else if(tmStyle<8.5){
      outgoingLight*=vec3(.677,.642,.591);
      outgoingLight+=vec3(.097,.103,.121)*edge;
   }else if(tmStyle<9.5){
      float layers=1.-smoothstep(.0005,.004,length(fwidth(u)));
      outgoingLight*=vec3(.882,.767,.61)*(.819+.157*layers*sin(2134.*h));
   }else if(tmStyle<10.5){
      outgoingLight*=.683+.22*N.y;
   }else{
      vec2 grid=vec2(p.x,p.z)/.713;
      vec2 g=abs(fract(grid+.5)-.5);
      float seam=1.-smoothstep(.002,.011,min(g.x,g.y));
      float mineral=tmN2(u*3.162)+.121*tmN2(u*31.);
      float flecks=tmN2(u*vec2(5.72,1.53)+mineral*.846)+.32*tmN2(u*18.);
      float dash=tmSlot((flecks-.613)*17.9)*(.2+.8*tmN2(u*1.45));
      float wide=tmSlot((abs(flecks-.612)-.154)*4.);
      float band=min(abs(x-3.217),abs(x-4.584));
      float inlay=1.-smoothstep(.052,.064,min(band,abs(z-5.61)));
      float ring=length(vec2((x-3.713),abs(z-8.036)));
      float medallion=(1.-smoothstep(.089,.104,abs(ring-.76)));
      vec3 stone=mix(vec3(.627,.504,.394),vec3(.324,.298,.287),max(medallion,inlay));
      stone*=.536+.306*tmHash(floor(grid))+.271*mineral+.089*wide-.131*dash-.317*seam;
      vec3 Q=p+normalize(R+vec3(.014,0.,-.012)*(mineral-.54))*(1.438/max(.069,R.y));
      float v=abs(Q.x),localZ=abs(Q.z);
      float led=tmPool(vec2((v-3.826)*1.479,(localZ-3.113)*.541));
      float plinth=tmPool(vec2((v-3.826)*1.313,(localZ-5.596)*2.07));
      float bright=tmPool(vec2((v-7.432)*.513,(mod(localZ+4.,8.)-4.)*.974));
      float glow=tmPool(vec2((v-10.39)*1.43,(localZ-6.087)*.61));
      float west=tmPool(vec2((v-.307)*.694,(localZ-10.289)*.79));
      float carpet=tmPool(vec2((v-.01)*1.61,(localZ-3.126)*1.634));
      float shadow=.883-.46*pier-.29*aisleLight;
      shadow*=.69+.31*smoothstep(.01,.617,min(abs(x-3.824),abs(x-10.354)));
      if(z>12.)shadow=.71+.221*tmSlot((z-19.612)*.232);
      vec3 sheen=vec3(.432,.463,.533)*(led+.91*bright+.74*west+.77*glow+.94*carpet);
      sheen+=vec3(.118,.071,.042)*tmPool(vec2((v-7.219)*.373,(localZ-3.1)*.438));
      // Blurred vertical image of each island and the lit tray above
      // its walnut plinth. The secondary ray is tested in gallery space.
      vec3 T=p+R*(.81/max(.083,R.y));
      float dis=abs(T.x)-3.826,aisle=abs(T.z)-3.104;
      float cabinets=tmPool(vec2(dis*1.946,aisle*.692));
      float showcase=tmPool(vec2((abs(T.x)-7.39)*.832,(abs(T.z)-8.689)*1.769));
      float bent=tmPool(vec2((abs(T.x)-7.48)*1.582,(T.z-.134)*.729));
      float cube=tmPool(vec2(T.x*1.384,(T.z-3.405)*2.251))+
         tmPool(vec2(T.x*2.436,(T.z+1.353)*2.441))+
         tmPool(vec2(T.x*.972,(T.z+6.227)*1.932));
      float reflected=min(1.,cabinets+showcase+bent+cube);
      float radial=tmSlot((x-3.881)*1.783)*tmSlot((z-3.081)*.618);
      float nearCase=tmPool(vec2(p.x*1.056,(p.z-3.405)*1.735))+
        tmPool(vec2(p.x*1.673,(p.z+1.353)*1.761))+
        tmPool(vec2(p.x*.891,(p.z+6.227)*1.441));
      float porch=tmPool(vec2((x-4.813)*1.449,(z-6.163)*1.253));
      vec3 C=p+R*(4.424/max(.082,R.y));
      float shadeLight=tmPool(vec2((abs(C.x)-7.57)*2.273,(mod(abs(C.z)+4.,8.)-4.)*1.894));
      if(p.z>12.3)shadeLight=tmPool(vec2(C.x*1.418,(mod(abs(C.z)-1.642,5.246)-2.63)*1.129));
      vec3 bounced=stone*vec3(.354,.319,.287)*(.844+.632*lamp+.672*porch);
      bounced*=1.-min(.62,1.126*nearCase+.488*radial+.342*reflected);
      bounced+=vec3(.407,.296,.184)*shadeLight;
      bounced+=sheen*.326*(.928+.21*mineral)+vec3(.061,.049,.04)*reflected;
      outgoingLight=bounced*shadow*(1.-plinth*.492);
   }
`
const printLight=`
   float soft=.883+.135*N.y;
   if(tmStyle<.5)soft*=1.264;
   else if(tmStyle<1.5)soft*=1.964;
   else if(tmStyle<2.5)soft*=.841+.13*abs(N.x);
   else if(tmStyle<3.5)soft*=.712+.647*tmSlot((x-7.17)*.627);
   else {
      soft*=.262+.664*max(.0,dot(N,normalize(vec3(.56,.784,.516))));
      float sparks=tmSlot((R.y-.724)*6.342)*tmSlot((R.x-.367)*7.32);
      float windows=tmSlot((abs(R.x)-.762)*23.18)*tmSlot((R.y-.13)*5.21);
      float halo=tmSlot((R.y+.421)*11.982);
      outgoingLight+=vec3(.318,.247,.143)*sparks+vec3(.118,.105,.083)*windows+vec3(.067,.049,.029)*halo;
   }
   outgoingLight*=vec3(1.042,1.011,.973)*soft;
   outgoingLight+=vec3(.081,.076,.061)*edge;
`
const glassLight=`
   // Soft virtual reflections of the room fall across a continuous
   // front pane. The dark frame and bright tray remain real geometry.
   vec3 w=p+R*(3.47/max(.53,abs(dot(N,R))));
   float pillar=tmSlot((abs(w.x)-3.826)*3.83)*tmSlot((abs(w.z)-5.596)*1.56);
   float caseLight=tmSlot((abs(w.x)-3.826)*1.452)*tmSlot((abs(w.z)-3.121)*.632);
   float strip=tmSlot((w.y-2.482)*23.)*tmSlot((abs(w.x)-3.826)*2.47);
   float spark=tmSlot((abs(R.x)-.822)*144.)*tmSlot((R.y-.41)*66.);
   float flare=tmSlot((R.y-.857)*15.)*tmSlot((abs(R.z)-.518)*15.);
   float warm=tmSlot((abs(w.x)-7.271)*.763)*tmSlot((abs(w.z)-.421)*.612);
   float top=tmSlot((w.y-5.138)*4.)*tmSlot((w.z-3.127)*.402);
   float lift=.051+.321*edge+.284*(caseLight+pillar+warm)+.39*strip+.438*spark+.312*flare+.128*top;
   outgoingLight=vec3(.37,.459,.519)*(.68+.612*pillar+.93*caseLight)+vec3(.879,.538,.306)*(1.31*warm+spark+flare)+vec3(.98,.944,.898)*strip;
   diffuseColor.a=min(.548,lift);
`

// Ink plates. Every stamp, roof and feather is local to a 1536 × 1024
// atlas. Smaller vignettes share the same plate and only change the crop.
const plates={
   birds:[3,3,224,504],leafA:[234,4,226,437],leafB:[465,4,226,437],
   globe:[699,3,392,207,4],ceiling:[1102,4,429,210,3],
   chart:[4,519,621,496],tower:[639,520,288,486],treasures:[940,518,267,498],
   author:[1219,518,310,347],postcard:[1221,876,305,139]
}
const labels={
   folio:['Gutenberg Bible','MAINZ     ·     c. 1455','The Lenox copy. Two columns of 42 lines set by hand.'],
   globe:['Hunt–Lenox Globe','COPPER     ·     c. 1510','An early view of the Americas on a hollow sphere.'],
   castello:['New Amsterdam','CASTELLO PLAN     ·     1660','A study after the 1916 redraft. Follow the canal to Broad Street.'],
   parakeets:['Carolina Parakeet','J. J. AUDUBON     ·     PLATE 26','Birds of America. A lost flock among the cockleburs.'],
   posters:['City of Print','NEW YORK     ·     ARCHITECTURE','An elevation and a street scene from around the city.'],
   writing:['Manuscripts','IN THE MARGIN','Notes and revisions in pen and ink on paper.'],
   printing:['The Printed Page','TYPE AND PAPER','Impressions of lettering, numerals and ornament.'],
   atlases:['Mapping the World','GEOGRAPHY','The city and the world in maps and drawings.'],
   life:['Natural History','PLATES AND PRINTS','Fine lines and layered color bring the subject to life.'],
   papers:['The City in Ink','MANHATTAN','From the southern tip of the island to Midtown.'],
   chart:['New York Harbor','CHARTS','A view of the walls around the early settlement.'],
   leaf:['Illuminated Text','MANUSCRIPTS','Metal leaf catches light beside the letterpress.']
}
const tags=Object.keys(labels)
function card(name,kind=0){
   const i=tags.indexOf(name)
   return [701+(i%3)*278,224+Math.floor(i/3)*72,272,64,kind]
}
function engrave(c,seed=814){
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   function line(points,tone,w=1,closed=false){
      c.beginPath()
      for(let [x,y] of points)c.lineTo(x,y)
      if(closed)c.closePath()
      c.lineWidth=w;c.strokeStyle=tone;c.stroke()
   }
   function polygon(points,tone,border,w=.8){
      c.beginPath()
      for(let [x,y] of points)c.lineTo(x,y)
      c.closePath()
      c.fillStyle=tone;c.fill()
      if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
   }
   function oval(x,y,w,h,a,tone,stroke,sw=1){
      c.beginPath()
      c.ellipse(x,y,w,h,a,0,TAU)
      c.fillStyle=tone;c.fill()
      if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke()}
   }
   function field(x,y,w,h,top,bottom){
      const d=c.createLinearGradient(x,y,x+w,y+h)
      d.addColorStop(0,top);d.addColorStop(1,bottom)
      c.fillStyle=d;c.fillRect(x,y,w,h)
   }
   function text(x,y,w,size,tone,words,face='Georgia, serif',weight=''){
      c.font=weight+' '+size+'px '+face
      c.fillStyle=tone;c.fillText(words,x,y,w)
   }
   function tile(name,draw){
      const [x,y,w,h]=plates[name]
      c.save();c.translate(x,y);c.beginPath();c.rect(-3,-3,w+6,h+6);c.clip()
      c.textAlign='center';draw(w,h);c.restore()
   }
   return {rand,line,polygon,oval,field,text,tile}
}
function parakeets(c){
 const {rand,line,polygon,oval,field,text,tile}=engrave(c)
 tile('birds',(w,h)=>{
   field(-3,-3,w+6,h+6,'#fffae7','#f6ebd0')
   text(114,20,143,7,'#806440','P L A T E   X X V I')
   function twig(x,y,u,v,r){
      line([[x,y],[u,v]],'#493e1f',r)
      line([[x+1,y],[u+1,v]],'#a88655',r*.54)
      for(let i=0;i<4;i++){
         const t=.21+rand()*.68,X=x+(u-x)*t,Y=y+(v-y)*t
         c.save();c.translate(X,Y);c.rotate((i%2?-1:1)*(.5+rand()*1.12))
         const shade=i%2?'#465528':'#868d48'
         polygon([[0,0],[1,-9],[-6,-12],[-5,-19],[-9,-23],[-1,-35],[4,-30],[7,-19],[4,-16],[5,-11]],shade,'#4a4928')
         for(let j=0;j<5;j++)line([[0,-j*4-5],[-5,-j*4-12],[0,-j*4-8],[4,-j*4-13]],'#c0a469',.45)
         line([[0,0],[0,-29]],'#d5b97d',.72)
         c.restore()
      }
   }
   twig(195,477,110,363,7);twig(110,363,68,240,5);twig(71,253,19,191,4)
   twig(88,301,153,231,5);twig(153,232,199,122,3)
   twig(149,418,54,383,3);twig(130,267,166,74,3);twig(169,74,92,41,2)
   for(let [x,y] of [[193,125],[19,192],[63,242],[64,379],[147,228],[111,61]]){
      for(let i=0;i<3;i++){
         const X=x+rand()*9,Y=y+rand()*12
         oval(X,Y,4,6,-.2,'#705329','#3c3321')
         for(let j=0;j<10;j++)line([[X+4*sin(j*1.1),Y+5*cos(j*1.1)],[X+8*sin(j*1.1),Y+8*cos(j*1.1)]],'#392d19',.72)
      }
   }
   function bird(x,y,a,s,f){
      c.save();c.translate(x,y);c.rotate(a);c.scale(f*s,s)
      for(let i=-2;i<=2;i++){
         const d=abs(i)*7
         polygon([[-15+4*i,9],[-22+6*i,79-d],[-18+6*i,84-d],[-6+4*i,12]],i%2?'#005e4a':'#226a59','#21422d')
         line([[-18+6*i,79-d],[-10+4*i,22]],'#9ac084',.8)
      }
      for(let i of S){
         const X=12+i*4
         line([[9,9],[X,21],[X+5,24]],'#627771',3)
         for(let j=-1;j<=1;j++)line([[X,21],[X+j*2+8,23],[X+j*2+9,26]],'#382e23',1)
      }
      oval(0,0,17.5,35,.293,'#498638','#203f20')
      for(let i=0;i<21;i++)oval(2+rand()*8,-19+rand()*32,3,7,.19,i%3?'#80b444':'#a1c344')
      oval(-5,-3,14,29,.408,'#186949','#243632')
      for(let i=0;i<8;i++){
         const r=8-i,X=i*2-14
         oval(X-7,11+r*.75,3.42,19+r*.75,.347,i%3?'#16684f':'#0f766a','#153c28',.72)
         line([[X,1],[X-10,27+r]],'#adcc93',.73)
      }
      for(let i=0;i<27;i++){
         const X=i%5*3-7,Y=Math.floor(i/5)*4-26
         oval(X-Y*.07-5,Y,2.9,6.3,.52,i%4?'#397c40':'#729b3d','#154b37',.77)
      }
      oval(11,-29,13,17,.403,'#ecca32','#674421')
      oval(16,-37,11,10,-.13,'#df6716','#7c441b')
      for(let i=0;i<6;i++)line([[8+i*2,-32],[5+i*2,-22]],i%2?'#cb8529':'#fce266',1)
      oval(17,-36,2.96,3.11,.0,'#21211b','#ddd7ac',1.2)
      oval(17.8,-36.77,.63,.63,0,'#fff8ad')
      polygon([[24,-39],[30,-36],[32,-32],[29,-26],[28,-30],[23,-31],[22,-35]],'#ebddd0','#563d29')
      line([[24,-32],[29,-30]],'#5f4829',.82)
      c.restore()
   }
   bird(80,91,.85,.941,1);bird(161,141,-.347,.837,-1);bird(52,178,-.529,.706,1)
   bird(105,234,.825,.835,1);bird(183,277,1.02,.84,-1)
   bird(58,318,-1.012,.799,-1);bird(117,398,-.428,.88,1)
   text(112,474,202,13,'#533d21','CAROLINA   PARAKEET')
   text(112,490,184,9,'#625238','Conuropsis carolinensis','Georgia, serif','italic')
 })
}
function fortyTwoLines(c,which){
   const {line,oval,text,tile,rand}=engrave(c,1455)
   for(let [i,name] of ['leafA','leafB'].entries())if(i===which)tile(name,(w,h)=>{
      const paper=c.createLinearGradient(0,0,w,0)
      paper.addColorStop(1-i,'#a98656');paper.addColorStop(i,'#e1c693')
      paper.addColorStop(.044+i*.904,'#f5e2af');paper.addColorStop(.393,'#f7ebc9')
      paper.addColorStop(.903-i*.819,'#eed8a6')
      c.fillStyle=paper;c.fillRect(-3,-3,w+6,h+6)
      for(let j=0;j<260;j++)oval(rand()*w,rand()*h,rand()*2.7,rand()*.9,.1,'#9a631828')
      for(let col=0;col<2;col++){
         const X=17+col*96,first=i?(col?21:29):(!col?0:34)
         const red=col===i
         if(!i||!col){
            const x=X+8,y=49+first*8.26
            c.strokeStyle=red?'#295166':'#b53d22';c.lineWidth=.7;c.strokeRect(x-8,y-8,18,23)
            text(x+1,y+12,17,22,red?'#aa3420':'#315578',i?'M':col?'E':'I','Georgia','bold')
            for(let j=0;j<7;j++){
               oval(x+(j%2?-7:10),y-7+3*j,2.9,2.1,0,'#fff3bc31',j%2?'#ac3021':'#305970',.88)
               if(!col)line([[x-9,y-7],[x-12-rand()*2,y+j*8],[x-13,y+j*8+12]],j%2?'#aa352983':'#3c4f7447',.67)
            }
         }
         // Each row keeps a blackletter rhythm and a variable word space.
         // At case scale the text is a block study, not a transcription.
         c.fillStyle='#352512'
         for(let j=0;j<42;j++){
            const inset=j>=first&&j<first+3&&(!i||!col)
            const y=41.52+j*8.26
            let x=X+(inset?22:0),end=X+87-(j===first-1?31:0)
            if(rand()<.09)c.fillStyle='#ad4226'
            while(x<end-1){
               const rise=rand()>.65?1.5:0,drop=rand()>.84?1.91:0
               c.fillRect(x,y+1-rise,.94,4.611+rise+drop)
               c.fillRect(x+.36,y+1.39,1.55,.997)
               c.fillRect(x+.37,y+4.347,1.29,.823)
               x+=rand()<.17?4:2.012
               c.fillStyle='#382418'
            }
         }
      }
      text(113,26,72,9,'#903a24',i?'II':'I')
   })
}

// Indicative roofscape from the Castello plan. Preserve the orientation,
// defensive line, main street, fort, canal, slips and two very different
// shorelines instead of using a rectangular street grid.
function shoreline(c,phases){
 let complete
 const {line,oval,text,tile,field,polygon,rand}=engrave(c,1660)
 tile('chart',(w,h)=>{
   field(-4,-4,w+8,h+8,'#e4dcbf','#b1b29c')
   for(let i=0;i<480;i++){
      const x=rand()*w,y=rand()*h
      line([[x,y],[x+8+rand()*11,y-.238]],i%2?'#eee2bf90':'#62583735',.84)
   }
   polygon([[115,326],[129,250],[159,187],[187,138],[212,118],[222,92],[483,29],[617,20],[617,472],[526,472],[440,447],[359,420],[291,398],[233,369],[194,344],[161,357]],'#ead39c','#6d5837',2)
   const parcels=[
    [[220,93],[398,52],[406,120],[236,143]],[[408,51],[494,35],[495,118],[415,120]],
    [[252,186],[317,168],[348,245],[276,255]],[[324,166],[418,146],[427,233],[358,243]],
    [[427,143],[493,134],[495,219],[436,231]],[[439,236],[495,225],[497,336],[454,342]],
    [[285,268],[353,255],[375,294],[320,311]],[[361,251],[431,238],[442,281],[382,294]],
    [[330,319],[379,303],[390,344],[355,358]],[[387,301],[444,291],[451,343],[396,348]],
    [[253,263],[198,340],[236,358],[285,297]],[[274,257],[294,286],[322,324],[292,361],[241,369],[293,389],[337,331]],
    [[316,393],[350,365],[387,355],[401,405],[366,414]],[[396,361],[455,351],[500,348],[502,457],[455,451],[409,403]],
    [[236,198],[254,240],[201,280],[182,236]],[[154,233],[180,184],[200,205],[170,220]],
    [[134,282],[147,247],[187,285],[162,327],[125,318]],[[208,294],[263,248],[252,260],[200,334],[182,315]]
   ]
   function house(x,y,a,s,r){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
      polygon([[-3,-1],[3,-1],[3,6],[-3,6]],'#ad8b60','#4a381f')
      polygon([[-3,-1],[3,-1],[3,3],[-3,3]],r?'#943d21':'#88452a','#543326')
      line([[-3,.74],[3,.74]],'#d98c51',.93)
      c.fillStyle='#473822';c.fillRect(-1,4,1.6,2.3)
      c.restore()
   }
   function housing(n){
      tile('chart',()=>{
       for(let block of parcels.slice(n,n+6)){
      polygon(block,rand()>.67?'#afa06a':'#98865a','#634720')
      c.save();c.beginPath();for(let pt of block)c.lineTo(...pt);c.closePath();c.clip()
      let x=Math.min(...block.map(p=>p[0])),X=Math.max(...block.map(p=>p[0]))
      let y=Math.min(...block.map(p=>p[1])),Y=Math.max(...block.map(p=>p[1]))
      const tilt=(rand()-.5)*.71
      for(let i=x-45;i<X+40;i+=4)line([[i,y],[i+(Y-y)*tilt,Y]],'#302f1f63',i%8===0?1.91:.86)
      for(let j=y;j<Y;j+=12)line([[x,j],[X,j-(X-x)*.163]],'#ded69091',.92)
      for(let i=0;i<21;i++)oval(x+rand()*(X-x),y+rand()*(Y-y),1.159,1.839,.09,'#605126')
      c.restore()
      for(let i=0;i<block.length;i++){
         const [x,y]=block[i],[X,Y]=block[(i+1)%block.length]
         const d=hypot(X-x,Y-y)
         if(rand()>.732)continue
         for(let j=4;j<d-2;j+=7+rand()*5)if(rand()>.19)house(x+(X-x)*j/d,y+(Y-y)*j/d,atan2(Y-y,X-x),.86+rand()*.29,i%2)
      }
       }
      })
   }
   complete=()=>phases(function fort(){housing(0)},function canal(){housing(6)},
     function waterfront(){housing(12)},function wharves(){tile('chart',()=>{
   polygon([[186,183],[164,170],[181,161],[174,141],[194,143],[211,127],[214,145],[231,165],[224,180],[239,196],[207,191],[194,202]],'#75603b','#432e18',2)
   polygon([[196,186],[180,159],[207,144],[223,173]],'#ead095','#321b14',2)
   house(191,158,-.46,1.76,1);house(215,173,-.46,1.66,0)
   line([[405,427],[390,350],[372,290],[349,239],[329,177]],'#664628',8.36)
   line([[404,428],[390,350],[372,290],[349,239],[329,177]],'#a5bcc0',5)
   for(let i=0;i<4;i++)line([[339+i*15,207+i*47],[353+i*15,202+i*47]],'#a2693c',3.71)
   for(let j=0;j<7;j++)line([[233+j*13,370+j*5],[219+j*13,397+j*5]],'#583d23',1.8)
   line([[502,27],[506,134],[509,303],[514,469]],'#502e1b',4)
   for(let j=0;j<8;j++)line([[502+j*1.52,36+j*54],[513+j*1.52,48+j*54],[502+j*1.52,59+j*54]],'#502e1b',2)
   for(let j=0;j<5;j++)house(542+rand()*58,52+rand()*368,.18,1.4,1)
   for(let [x,y,s] of [[77,222,.81],[168,414,1.12],[316,462,.713],[75,366,.52]]){
      c.save();c.translate(x,y);c.scale(s,s)
      line([[-9,3],[0,8],[16,8],[23,2]],'#664126',4)
      line([[4,4],[4,-29]],'#44301a',1)
      polygon([[2,-26],[-6,0],[2,0]],'#f4e8c5','#665337')
      polygon([[6,-21],[22,-1],[6,-1]],'#f4e8c5','#665337')
      c.restore()
   }
   field(10,11,302,51,'#f4e5b9','#ded3ab')
   c.strokeStyle='#7b5c39';c.lineWidth=1.5;c.strokeRect(10,11,302,51)
   text(161,32,281,19,'#50361d','N E W   A M S T E R D A M')
   text(161,49,233,12,'#624827','after the Castello Plan of 1660','Georgia, serif','italic')
   for(let j of S)c.strokeRect(5-j,5-j,w-10+2*j,h-10+2*j)
   text(39,175,74,12,'#674727','H u d s o n','Georgia, serif','italic')
   text(225,465,96,11,'#674727','East River','Georgia, serif','italic')
     })})
 })
 complete()
}
function copper(c){
 const {line,oval,text,tile,field,polygon,rand}=engrave(c,1505)
 tile('globe',(w,h)=>{
   field(-3,-3,w+6,h+6,'#675543','#c19971')
   for(let i=-33;i<182;i++){
      const points=[]
      for(let j=0;j<=80;j++)points.push([j*4.95,i*1.81+sin(.39*j+sin(i*.11))*6.92+
        2.07*sin(1.991*j+i*.02)+7*cos(j*.19+i*.09)])
      line(points,i%3?'#312a20bb':'#3c392ac1',.84)
   }
   for(let i=0;i<713;i++)oval(rand()*w,rand()*h,rand()*9,rand()*5,-.11,i%3?'#fbe6b314':'#46221e20')
   const pieces=[
     [[19,23],[42,14],[72,25],[66,59],[51,61],[37,46]],
     [[117,108],[96,104],[98,121],[89,132],[103,142],[117,181],[127,156],[143,145],[152,128],[135,116]],
     [[145,22],[136,6],[154,4],[172,20],[151,46]],
     [[193,81],[180,79],[169,103],[173,116],[198,120],[213,161],[231,137],[230,126],[244,108],[232,107],[216,88]],
     [[186,37],[197,53],[177,62],[181,78],[210,68],[220,78],[226,80],[214,86],[241,101],[257,88],[268,111],[277,86],[294,107],[303,91],[328,92],[350,53],[334,37],[302,32],[267,26],[233,37],[199,24]],
     [[297,115],[302,122],[320,124],[321,105],[311,112]],
     [[167,43],[173,49],[165,60],[160,59]]
   ]
   for(let piece of pieces){
      const coast=[]
      for(let i=0;i<piece.length;i++){
         const [x,y]=piece[i],[u,v]=piece[(i+1)%piece.length]
         const n=Math.max(2,Math.floor(hypot(x-u,y-v)/1.3))
         for(let j=0;j<n;j++){
            const t=j/n,h=sin(PI*t)
            coast.push([x+(u-x)*t+h*(rand()-.5)*3.83,y+(v-y)*t+h*(rand()-.5)*4.7])
         }
      }
      polygon(coast,'#ac8052','#473825',.884)
      c.save();c.beginPath();for(let v of coast)c.lineTo(...v);c.clip()
      for(let j=-80;j<440;j+=4)line([[j,0],[j+29,207]],'#48221231',.81)
      for(let i=0;i<62;i++)line([[rand()*w,rand()*h],[rand()*w,rand()*h]],'#e6be8347',.87)
      c.restore()
   }
   for(let j of [44,80,104,127,161])line([[0,j],[393,j]],'#3d2015',1.14)
   for(let j=0;j<10;j++)line([[11+j*36.6,53],[11+j*36.6,55]],'#452717',1)
   text(206,101,31,7,'#38250f','AFRICA')
   text(199,68,33,6,'#433019','EVROPA')
   text(191,89,23,4,'#624128','LIBIA')
   text(248,101,24,5,'#624128','INDIA')
   text(256,67,39,7,'#28160f','A S I A')
   text(128,131,43,7,'#3f2210','MVNDVS')
   text(305,161,55,6,'#f7c579','O C E A N V S')
 })
}
function placards(c){
 const {line,text,tile,field,oval}=engrave(c,42)
 for(let [name,[head,sub,body]] of Object.entries(labels)){
    const [x,y,w,h]=card(name)
    c.save();c.translate(x,y)
    field(-2,-2,w+4,h+4,'#fffef6','#f7f3ec')
    line([[10,30],[260,30]],'#c9a970',.97)
    text(10,24,254,22,'#1f1a1c',head,'Georgia','bold')
    text(10,42,254,10,'#6d4430',sub,'Arial','bold')
    text(10,56,254,10,'#29231d',body,'Georgia')
    c.restore()
 }
 tile('treasures',(w,h)=>{
    field(-3,-3,w+6,h+6,'#0c1226','#1d355f')
    for(let i=0;i<43;i++){
       const x=133+102*cos(i*.146122),y=240+102*sin(i*.146122)
       oval(x,y,1.5,1.5,0,'#dcc496')
    }
    for(let d of [105,109])oval(133,240,d,d,0,'#ffffff02','#ba9565',1)
    text(133,49,232,15,'#e0be92','N E W   Y O R K')
    text(133,74,246,15,'#e0be92','P U B L I C   L I B R A R Y')
    text(133,209,165,14,'#f1f4fb','T H E   P O L O N S K Y')
    c.fillStyle='#142342';c.fillRect(4,216,258,45)
    text(133,251,254,39,'#f6eded','TREASURES')
    text(133,287,156,14,'#f1f4fb','E X H I B I T I O N')
    text(133,445,217,18,'#d5c7a1','GOTTESMAN HALL')
    for(let i of S)line([[133+92*i,127],[133+92*i,114],[133+78*i,114]],'#cbae70',2)
    c.strokeStyle='#b89663';c.lineWidth=1.74;c.strokeRect(7,7,w-14,h-14)
 })
}

// Companion studies of the Flatiron, a pen-and-wash field notebook,
// the harbor and a bronze suspended ceiling medallion.
function lithographs(c){
 const {line,polygon,oval,text,tile,field,rand}=engrave(c,1902)
 tile('tower',(w,h)=>{
    field(-3,-3,w+6,h+6,'#cbc2ac','#f7e8cd')
    for(let i=0;i<129;i++)line([[0,rand()*394],[w,rand()*403]],'#8b7c6413',.77)
    for(let i=0;i<14;i++){
       const x=i*22,y=247+rand()*93
       c.fillStyle=i%3?'#99826b':'#ae9b83'
       c.fillRect(x,y,21,183)
       for(let j=y+5;j<406;j+=9)for(let k=0;k<3;k++){
          c.fillStyle='#49392e';c.fillRect(x+2+5*k,j,2.79,5)
       }
       line([[x,y-1],[x+21,y-1]],'#5d4735',2.3)
    }
    for(let s of S){
       const arm=s<0?-89:121
       const at=(u,v)=>[127+arm*u+(1-v)*18*s*u,58+v*363+u*(48-45*v)]
       polygon([at(0,0),at(1,0),at(1,1),at(0,1)],s<0?'#89745f':'#d9c9ac','#473725',1.27)
       for(let j=0;j<21;j++){
          const step=1/21,y=j*step
          line([at(0,y),at(1,y)],'#4a3927',j===0||j===2||j===17?3:1.06)
          for(let i=0;i<9;i++){
             const x=1-Math.pow(1-i/9,1.342),u=1-Math.pow(1-(i+.55)/9,1.342)
             polygon([at(x,y+.009),at(u,y+.009),at(u,y+.037),at(x,y+.037)],i%3?'#534539':'#6e5a44')
             line([at(u,y+.009),at(u,y+.041)],'#fff1c998',1)
          }
       }
    }
    for(let j=0;j<21;j++){
       const y=58+j*17.285
       line([[120,y],[126,y+2],[134,y]],'#423321',2)
       line([[127,y+4],[127,y+16]],'#40321c',5.63)
    }
    field(4,423,280,62,'#ddc8a6','#ebdbb9')
    text(143,453,257,18,'#463120','T H E    F L A T I R O N')
    text(143,472,184,9,'#6b5134','FIFTH AVENUE  AT  BROADWAY')
    for(let i of [5,9]){c.strokeStyle='#83694a';c.strokeRect(i,i,w-2*i,h-2*i)}
 })
 tile('author',(w,h)=>{
    field(-3,-3,w+6,h+6,'#f3e6c7','#cdb589')
    const r='#523423'
    c.textAlign='left'
    text(31,44,242,22,r,'Along the Hudson','Georgia','italic')
    for(let i=0;i<14;i++){
       const y=74+i*16.1
       for(let j=0;j<8;j++){
          const start=28+j*31.4+rand()*3,run=5+rand()*15
          if(i===5&&j>5||i===13&&j>3)continue
          const pts=[]
          for(let x=0;x<run;x+=3){
             const h=rand()*9+1
             pts.push([start+x,y],[start+x+2,y-h],[start+x-.18,y-3],[start+x+.69,y+.3])
          }
          line(pts,r,1.03)
       }
    }
    for(let a of [68,124,211])line([[31,a],[275,a-2]],'#985031a8',1.7)
    text(111,319,163,21,'#3c301e','The Western Shore','Georgia','italic')
 })
 tile('postcard',(w,h)=>{
    field(-3,-3,w+6,h+6,'#8099aa','#f6d7aa')
    field(-3,97,w+6,47,'#867d6a','#415056')
    for(let i=0;i<59;i++){
       const x=i*5.3,y=61+rand()*30
       c.fillStyle=rand()<.5?'#483c31':'#5a4b3c'
       c.fillRect(x,y,6.8,98-y)
       if(i%6===1)c.fillRect(x+2,y-16,3,18)
       c.fillStyle='#cbb190'
       for(let j=0;j<2;j++)c.fillRect(x+rand()*5,y+rand()*8,1.18,1.76)
    }
    for(let x of [79,239]){
       c.strokeStyle='#342717';c.lineWidth=5;c.strokeRect(x-3,35,18,61)
       c.fillStyle='#3b302d';c.fillRect(x+3,29,5,41)
       const pts=[]
       for(let i=-80;i<=80;i+=4)pts.push([x+6+i,29+44*(1-Math.pow(1-abs(i)/80,2))])
       line(pts,'#413223',1.67)
       for(let j=0;j<pts.length;j++)line([pts[j],[pts[j][0],79]],'#302c2282',.78)
    }
    line([[-1,77],[307,77]],'#3d3124',4.9)
    text(158,21,222,13,'#fff4df','N E W   Y O R K   H A R B O R')
    for(let i=0;i<72;i++){
       const x=rand()*w,y=99+rand()*39
       line([[x,y],[x+5+rand()*14,y]],'#ebdbab62',.74)
    }
 })
}
function medallion(c){
 const {polygon,oval,tile,field,line}=engrave(c)
 tile('ceiling',(w,h)=>{
   field(-3,-3,w+6,h+6,'#331c15','#75411e')
   c.translate(w/2,h/2);c.scale(2.05,1)
   for(let [r,color] of [[106,'#552613'],[99,'#753c1e'],[92,'#a6693a'],[87,'#4f301d'],[81,'#8d491c'],[70,'#ca7f36']]){
      const points=[]
      for(let i=0;i<8;i++)points.push([r*cos((i+.5)*PI/4),r*sin((i+.5)*PI/4)])
      polygon(points,color,'#e8ac58',1.14)
   }
   for(let i=0;i<8;i++){
      c.save();c.rotate(i*PI/4)
      for(let t of S)for(let j=0;j<4;j++){
         const x=31+8*j
         oval(76,x*t-31*t,6.1,2.99,t*.74,'#7a4521','#f1b378',.92)
         line([[85,43*t],[98,77*t],[65,66*t]],'#cf8b47',2.3)
      }
      c.restore()
   }
   for(let j=0;j<24;j++)oval(58*sin(j*PI/12),58*cos(j*PI/12),1.45,5.1,-j*PI/12,'#743312','#dfa15b',.84)
   for(let j=0;j<13;j++)oval(16*sin(j*TAU/13),16*cos(j*TAU/13),5.11,15.1,-j*TAU/13,'#985523','#f2c276',1.06)
   oval(0,0,11,11,0,'#783d13','#e1ae6c',2.9)
 })
}

// Segmented barrel over each glazed opening. The wedge between the
// raised rim and the bond course is solid, including at grazing views.
function opening(A,rise,r,h,z,d,top,style=0){
   const {arch,F,B}=A
   arch(0,rise,z,r,r+.116,h,d,ivory,style,24)
   arch(0,rise,z+.031,r+.063,r+.109,h+.061,.036,blanc,style,24)
   for(let i=0;i<24;i++){
      const a=i*PI/24,u=(i+1)*PI/24
      const x=(r+.116)*cos(a),X=(r+.116)*cos(u)
      const y=rise+(h+.116)*sin(a),Y=rise+(h+.116)*sin(u)
      F([X,Y,z-.028],[x,y,z-.028],[x,top,z-.028],[X,top,z-.028],ivory,style)
      if(i%2===0)F([(r+.011)*cos(a),rise+(h+.011)*sin(a),z+.037],
        [(r+.105)*cos(a),rise+(h+.105)*sin(a),z+.037],
        [(r+.105)*cos(a+.004),rise+(h+.105)*sin(a+.004),z+.037],
        [(r+.011)*cos(a+.004),rise+(h+.011)*sin(a+.004),z+.037],shadow,style)
   }
   B(0,rise+h+.082,z+.061,.242,.348,.197,blanc,style)
}
function shafts({B,R,lathe,sphere}){
   B(0,.256,0,.828,.516,.823,stone)
   B(0,.532,0,.839,.073,.836,ivory)
   lathe(0,0,0,[[.351,.53],[.371,.598],[.364,.647],[.319,.673],[.326,.721],
      [.295,.749],[.271,4.931],[.294,4.961],[.293,5.032],[.346,5.053],
      [.357,5.098],[.318,5.12],[.385,5.267],[.413,5.337]],blanc,0,18)
   for(let s of S){
      for(let t of S){
         const x=.298*s,z=.298*t
         R(x,5.179,z*.714,x,5.276,z,.089,stone,0,8,.111)
         sphere(x,5.266,z,.112,.091,.119,ivory)
         B(x,5.217,z,.131,.261,.174,blanc,0,0,.339*t,-.28*s)
      }
      for(let j=-1;j<=1;j++){
         B(s*.352,5.191,j*.119,.047,.139,.08,ivory,0,0,0,-.413*s)
         B(j*.119,5.191,s*.352,.08,.139,.047,ivory,0,0,.413*s,0)
      }
   }
   B(0,5.349,0,.896,.121,.879,ivory)
   B(0,5.469,0,.843,.133,.866,stone)
}
function suspension({B,R,lathe,sphere}){
   R(0,4.511,0,0,5.851,0,.014,bronze,2,6)
   lathe(0,0,0,[[0,4.086],[.054,4.109],[.06,4.153],[.181,4.229],[.236,4.245],
     [.279,4.361],[.294,4.384],[.294,4.424],[.283,4.429],[.22,4.633],
     [.221,4.667],[.094,4.707],[.064,4.764],[.02,4.84]],gold,3,12)
   for(let y of [4.278,4.491,4.607]){
      const r=y>4.5?.272:y<4.3?.267:.308
      for(let n=0;n<8;n++){
         const a=n*TAU/8,x=r*sin(a),z=r*cos(a)
         sphere(x,y,z,.083,.09,.082,0xffdc92,4)
         R(.149*sin(a),y+.15,.149*cos(a),x,y+.087,z,.021,bronze,2,5)
      }
   }
   lathe(0,0,0,[[0,5.181],[.039,5.21],[.013,5.327],[.04,5.348],[.018,5.376],[.021,5.61],[.126,5.703],[.173,5.749],[.18,5.839]],brass,3,12)
   for(let i=0;i<6;i++){
      const x=sin(i*TAU/6),z=cos(i*TAU/6)
      R(.274*x,4.353,.274*z,.047*x,5.268,.047*z,.011,brass,3,5)
      B(.337*x,4.447,.337*z,.031,.249,.027,bronze,2,i*TAU/6)
   }
}
function makeRoom(k,A,L,phases){
   const {B,G,panel,F,R,frame,arch,instances}=A
   const columns=[],lights=[]
   function repeat(name,list,fn){
      instances(name,list,fn)
      k.parent.children.at(-1).name='Gottesman · '+name
   }
   function envelope(){
      B(0,-.136,0,22.619,.272,24.702,ivory,11)
      B(0,6.015,0,22.568,.202,24.793,oak,6)
      B(0,2.973,-12.559,22.548,6.037,.491,ivory)
      B(0,5.382,12.503,22.632,1.378,.372,ivory)
      for(let s of S){
         B(s*6.403,2.427,12.453,9.624,4.906,.502,ivory)
         B(s*11.361,2.964,0,.412,6.095,24.442,ivory)
         B(s*11.099,.192,0,.182,.376,24.369,stone)
         B(s*11.049,.402,0,.243,.077,24.267,blanc)
         B(s*11.091,5.317,0,.229,.216,24.26,blanc)
         B(s*11.063,5.491,0,.16,.116,24.312,stone)
         for(let t of S){
            const z=t*12.196
            B(s*6.356,.279,z,9.472,.571,.136,stone)
            B(s*6.355,.603,z,9.49,.071,.211,blanc)
            B(s*5.496,5.311,z,10.931,.164,.259,ivory)
            B(s*5.511,5.491,z,10.919,.117,.158,stone)
         }
      }
      B(0,.296,-12.243,3.215,.61,.149,stone)
      B(0,.62,-12.154,3.225,.055,.164,blanc)
      // Hipped central emblem over the western bays.
      B(0,3.36,-12.117,3.662,3.701,.291,ivory)
      for(const s of S)B(.853*s,5.179,-11.906,1.914,.141,.231,blanc,0,0,0,-s*.387)
      B(0,4.803,-11.956,3.825,.154,.231,blanc)
      B(0,2.677,-11.933,3.093,3.902,.206,velvet,8)
      for(let i=-3;i<=3;i++)B(.402*i,2.681,-11.808,.039,3.844,.051,brass,2)
      panel(0,2.723,-11.763,1.724,3.219,plates.treasures)
      G(0,0,12.24,PI,()=>opening(A,3.688,1.581,1.413,.161,.49,5.515))
      for(let s of S){
         for(let t of S){
            const z=t*5.597
            B(3.826*s,2.701,z,1.106,5.429,.911,ivory)
            B(3.826*s,.248,z,1.232,.515,1.139,stone)
            B(3.826*s,.536,z,1.278,.064,1.178,blanc)
            for(let y of [4.63,5.121,5.446])B(3.826*s,y,z,y>5?1.406:1.167,.117,1.123,blanc)
            columns.push([4.656*s,0,z,0])
            // Raised exhibition friezes on each entry face.
            G(3.688*s,0,z+.562*t,t>0?0:PI,()=>{
               B(0,3.604,0,.813,2.436,.134,ebony,2)
               frame(0,3.604,.083,.788,2.41,.032,.056,brass,3)
               panel(0,3.604,.084,.731,2.351,s*t>0?plates.birds:plates.treasures)
            })
            columns.push([3.826*s,0,t*11.741,0])
            columns.push([10.62*s,0,t*10.211,0])
            columns.push([10.72*s,0,t*2.237,0,.902,1,.902])
         }
      }
   }
   function crossing(){
      for(let s of S){
         for(let t of S){
            const z=t*1.237
            B(s*3.826,2.711,z,1.249,5.461,.558,ivory)
            B(s*3.826,.251,z,1.393,.529,.639,stone)
            for(let y of [.561,3.695,5.212])B(s*3.826,y,z,1.367,.133,.642,blanc)
            B(s*3.826,3.812,z,1.465,.082,.662,blanc)
         }
         B(s*3.826,5.282,0,1.232,.679,2.611,stone)
         for(let d of S)G(s*3.826+d*.722,0,0,d*PI/2,()=>{
            opening(A,3.78,.965,1.082,.03,.697,5.398)
            for(let t of S){
               B(t*1.24,2.785,-.078,.417,4.681,.194,ivory)
               for(let j=0;j<4;j++){
                  const x=t*(1.168-j*.127),y=4.329+j*.196
                  B(x,y,.037,.157,.158,.099,stone,0,0,0,t*.459)
                  R(x, y,.042,x+t*.073,y+.169,.104,.053,ivory,0,6,.024)
               }
            }
            B(0,5.197,.017,2.839,.143,.231,ivory)
            for(let j=-8;j<=8;j++)B(.15*j,5.086,.032,.066,.089,.135,stone)
         })
      }
   }
   function windows(){
      for(let s of S)for(let t of S){
         G(s*7.121,0,t*12.056,t>0?PI:0,()=>{
            B(0,3.02,0,5.348,4.368,.369,bronze,2)
            for(let j=-3;j<=3;j++){
               B(.722*j,3.038,.186,.65,4.138,.092,0x4a3b2d,8)
               L.panel(.722*j,3.038,.238,.66,4.137,blanc)
            }
            for(let j=-3.5;j<=3.5;j++)B(.722*j,3.038,.245,.035,4.255,.09,bronze,2)
            for(let h of [1.083,2.393,3.681,4.98])B(0,h,.252,5.051,.046,.114,brass,2)
            frame(0,3.021,.273,5.33,4.413,.124,.207,stone)
            B(0,.728,.206,5.791,.217,.372,blanc)
            B(0,.453,.482,4.891,.124,.531,ivory)
            for(let x of [-2.19,0,2.19])B(x,.216,.448,.215,.436,.364,stone)
         })
         G(s*11.082,0,t*5.913,-s*PI/2,()=>{
            for(let u of S){
               const x=2.618*u
               B(x,2.594,.027,1.191,4.017,.237,ebony,1)
               frame(x,2.594,.167,1.098,3.905,.081,.158,bronze,2)
               B(x,2.594,.171,.055,3.81,.061,brass,2)
               for(let y of [1.467,2.563,3.701])B(x,y,.18,.949,.043,.073,gold,2)
            }
         })
      }
      // Birds of America is the lightbox at the north end.
      for(const s of S)G(s*11.069,0,-.106,-s*PI/2,()=>{
         B(0,2.34,.009,2.756,4.67,.204,dark,2)
         B(0,2.29,.111,2.625,4.581,.139,sky,7)
         opening(A,3.798,1.217,1.139,.354,.232,5.034)
         arch(0,3.791,.284,1.065,1.21,1.01,.098,bronze,2,24)
         for(let d of S){
            B(d*1.417,1.919,.146,.428,3.854,.421,ivory)
            B(d*1.147,1.896,.273,.14,3.813,.089,bronze,2)
         }
         panel(0,2.454,.247,2.206,4.112,s>0?[...plates.birds,1]:plates.tower)
         for(let j=0;j<24;j++){
            const a=j*PI/24,b=(j+1)*PI/24
            F([0,3.78,.244],[1.196*cos(a),3.78+1.023*sin(a),.244],
              [1.196*cos(b),3.78+1.023*sin(b),.244],null,s>0?paper:0x968259,5)
         }
      })
   }

   function highCarving(){
      // Recessed blue spine, with a stepped edge over the crossings.
      B(0,5.866,0,6.33,.112,24.644,sky,7)
      for(let s of S){
         B(s*3.826,5.643,0,1.33,.245,24.627,dark,6)
         B(s*3.817,5.479,0,1.628,.119,24.651,bronze,6)
         B(s*3.817,5.389,0,1.734,.054,24.638,oak,6)
         B(s*3.027,5.653,0,.208,.369,24.641,oak,6)
         B(s*2.833,5.78,0,.189,.167,24.657,bronze,6)
         B(s*2.692,5.791,0,.082,.083,24.617,gold,3)
         for(let t of S){
            const Z=t*5.597
            B(s*7.788,5.474,Z,6.798,.205,.823,bronze,6)
            B(s*7.782,5.338,Z,6.769,.094,1.022,oak,6)
            B(s*7.802,5.274,Z,6.638,.069,.707,dark,6)
            B(s*7.781,5.227,Z,6.649,.048,.163,brass,3)
            G(s*2.528,0,t*11.577,-PI*.25*s*t,()=>{
               B(0,5.753,0,1.642,.302,.348,bronze,6)
               B(0,5.561,0,1.667,.162,.467,oak,6)
               B(0,5.463,0,1.713,.051,.252,gold,3)
            })
         }
         for(let i=-3;i<=3;i++)B(s*7.736,5.672,i*3.935,6.72,.31,.263,oak,6)
         for(let i=0;i<4;i++)B(s*(4.263+2.164*i),5.733,0,.214,.313,24.117,bronze,6)
         for(let i=-1;i<=1;i++){
            const x=s*7.556,z=i*8.01,hw=2.666,hd=2.958
            lights.push([x,0,z,0])
            F([x-hw,5.467,z-hd],[x+hw,5.467,z-hd],[x+hw,5.467,z+hd],[x-hw,5.467,z+hd],plates.ceiling)
            for(let j=0;j<8;j++){
               const a=(j+.5)*PI/4,u=a+PI/4
               A.strip(x+hw*cos(a),z+hd*sin(a),x+hw*cos(u),z+hd*sin(u),5.445,.103,.184,oak,6)
               A.strip(x+hw*.958*cos(a),z+hd*.958*sin(a),x+hw*.958*cos(u),z+hd*.958*sin(u),5.392,.053,.041,brass,3)
            }
         }
      }
      const carving=[],trimmed=[]
      // The carved border returns into the corners. Each short acanthus
      // leaf is present in relief so a low-angle view can read the depth.
      for(let s of S){
         for(let i=-11;i<=11;i++){
            carving.push([s*3.313,5.353,i*1.017,0])
            trimmed.push([s*2.831,5.653,i*1.017,0])
            trimmed.push([s*4.327,5.361,i*1.017,0])
         }
         for(let t of S){
            const r=PI*(s===t?.249:-.249),x=s*2.164,z=t*11.338
            B(x,5.656,z,.279,.424,2.337,bronze,6,r)
            B(x,5.495,z,.379,.122,2.346,oak,6,r)
            B(x,5.411,z,.207,.067,2.358,gold,3,r)
            B(s*1.485,5.613,t*11.811,1.492,.311,.698,dark,6)
            if(t>0)B(0,5.751,s*11.831,2.946,.146,.474,oak,6)
            if(t>0)B(0,5.694,s*11.672,2.892,.058,.164,bronze,6)
         }
         for(let z of [-6.766,-4.472,4.472,6.766]){
            const t=sin(z*1.231)>0?1:-1,r=s*t*.747
            B(s*2.646,5.567,z,.351,.371,1.655,bronze,6,r)
            B(s*2.646,5.367,z,.446,.085,1.664,oak,6,r)
         }
         for(let t of S){
            B(s*2.11,5.621,t*5.597,.317,.429,1.543,bronze,6)
            B(s*2.568,5.661,t*5.597,.923,.419,1.351,0x452314,6)
            B(s*2.11,5.379,t*5.597,.403,.093,1.552,oak,6)
            B(s*2.11,5.326,t*5.597,.363,.046,1.586,brass,3)
         }
      }
      repeat('carved acanthus panels',carving,({B,R})=>{
         B(0,.017,0,.644,.061,.986,dark,6)
         B(0,-.011,0,.558,.049,.929,0x63391c,6)
         for(let t of S){
            B(0,-.037,.448*t,.701,.054,.059,gold,3)
            for(let i=0;i<3;i++){
               const z=t*(.109+i*.109)
               R(0,-.059,z-.101*t,.196,-.071,z,.033,oak,6,5,.051)
               R(0,-.061,z-.093*t,-.176,-.073,z,.033,oak,6,5,.048)
            }
         }
         B(0,-.058,0,.045,.047,.823,gold,3)
      })
      repeat('gilt egg and dart',trimmed,({B})=>{
         for(let j=-2;j<=2;j++){
            B(0,0,j*.198,.107,.086,.111,0x885329,6,0,.308)
            B(0,-.041,j*.198+.078,.057,.026,.044,gold,3)
         }
      })
      const rail=[]
      for(let s of S)for(let i=-25;i<=25;i++)rail.push([s*3.091,5.458,i*.47,0])
      repeat('oak belly moulding',rail,({B})=>{
         for(let t of S)B(t*.066,0,.104*t,.112,.153,.118,oak,6)
         B(0,-.063,0,.216,.041,.29,gold,3)
      })
   }
   function entrance(){
      // All Z coordinates here are in the original Astor Hall frame.
      G(0,0,-Z0,0,()=>{
         B(0,-.089,16.157,9.233,.192,15.214,ivory,11)
         B(0,5.563,15.349,9.473,.272,13.696,ivory)
         for(let s of S){
            B(4.712*s,2.753,15.386,.357,5.582,13.821,ivory)
            B(4.466*s,.19,15.357,.179,.397,13.72,stone)
            B(4.431*s,.412,15.349,.22,.068,13.653,blanc)
            B(4.466*s,5.041,15.355,.197,.237,13.694,stone)
            B(4.345*s,5.205,15.336,.382,.121,13.683,blanc)
            B(4.62*s,5.491,20.673,.419,.223,2.956,ivory)
            for(let i=0;i<3;i++){
               const z=12.3+i*3.742
               columns.push([4.175*s,0,z-Z0,0,.957,.943,.957])
               G(s*4.456,0,z-1.846,-s*PI/2,()=>{
                  B(0,2.714,.017,2.214,3.941,.177,ivory)
                  B(0,2.317,.115,1.651,3.361,.18,ink,2)
                  frame(0,2.317,.218,1.596,3.309,.047,.071,gold,3)
                  panel(0,2.317,.226,1.502,3.213,
                    i===1?plates.treasures:i===2&&s>0||i===0&&s<0?plates.birds:plates.tower)
                  B(0,4.389,.196,2.434,.137,.39,stone)
                  B(0,4.502,.246,2.481,.071,.441,blanc)
               })
               B(s*2.011,5.373,z,4.568,.151,.358,stone)
               B(s*2.021,5.264,z,4.627,.078,.239,ivory)
            }
            B(s*1.712,2.239,8.945,.261,4.5,.686,ivory)
            B(s*1.763,.279,9.019,.396,.563,.794,stone)
            B(s*1.768,.603,9.063,.438,.103,.82,blanc)
            B(s*1.789,3.711,9.051,.48,.197,.774,ivory)
            B(s*3.092,.24,9.013,2.563,.49,.258,stone)
            B(s*3.084,2.413,9.018,1.053,2.347,.421,bronze,2)
            panel(s*3.085,2.409,9.241,.981,2.266,plates.treasures)
         }
         for(let z of [10.631,16.004,21.12]){
            lights.push([0,0,z-Z0,0,.93,.932,.93])
            const width=2.03,depth=2.104
            F([-width,5.199,z-depth],[width,5.199,z-depth],[width,5.199,z+depth],[-width,5.199,z+depth],plates.ceiling)
            for(let s of S){
               B(0,5.233,z+depth*s,4.144,.194,.111,stone)
               B(s*width,5.236,z,.117,.221,4.16,ivory)
            }
         }
         opening(A,3.701,1.56,1.391,9.307,.589,5.416)
         B(0,5.229,9.159,7.651,.273,.563,blanc)
         // Bronze doors folded into the jambs keep all three aisles open.
         for(let j=-1;j<=1;j++){
            const x=3.132*j
            for(let t of S){
               B(x+t*1.183,1.94,22.548,.066,3.877,1.972,bronze,2)
               B(x+t*1.135,1.913,22.54,.049,3.696,1.784,dark,8)
               for(let h of [.117,.669,2.483,3.832])B(x+t*1.111,h,22.544,.076,.081,1.906,brass,3)
               for(let e of S)B(x+t*1.094,1.898,22.544+e*.864,.053,3.717,.079,gold,2)
               R(x+t*1.038,.854,22.827,x+t*1.038,1.549,22.827,.022,brass,3)
               for(let h of [.861,1.542])R(x+t*1.036,h,22.827,x+t*1.131,h,22.827,.016,brass,3)
            }
            B(x,3.857,22.556,2.435,.167,1.911,bronze,2)
            B(x,3.969,23.551,2.563,.072,.152,gold,3)
            G(x,0,21.684,PI,()=>opening(A,4.503,1.274,.974,.176,.261,5.589))
         }
      })
   }
   phases(envelope,crossing,windows,highCarving,entrance,
      function marble(){repeat('turned marble Ionic shafts',columns,shafts)},
      function bronzeChandeliers(){repeat('gilded leaded lights',lights,suspension)})
}

// Vitrine assemblies. Deep reveal at the base, backlit vellum, dark
// bronze edges and a second reader rail just inside the front pane.
function exhibits(k,A,L,phases){
 const {B,R,G,F,panel,frame,lathe,T}=A
 const shade=0x473621,rail=0x382a20,cotton=0xe8e2cc
 function inclined(x,y,z,w,d,rx,crop){
    const l=w*.5,a=d*.5*cos(rx),b=d*.5*sin(rx)
    F([x-l,y-b,z+a],[x+l,y-b,z+a],[x+l,y+b,z-a],[x-l,y+b,z-a],crop)
 }
 function caption(x,y,z,w,type,tilt=.53){
    const d=w*64/272
    B(x,y,z,w+.013,.009,d+.014,matte,5,0,tilt)
    inclined(x,y+.0069,z,w,d,tilt,card(type))
    R(x,y-.106,z-.032,x,y-.001,z,.014,brass,3)
 }
 function mount(w,d,height,base){
    B(0,.097,0,w-.114,.153,d-.082,rail,8)
    B(0,.139,0,w-.183,.036,d-.07,gold,2)
    B(0,base/2+.049,0,w-.026,base-.137,d-.035,0x815833,1)
    B(0,base-.009,0,w,.067,d,shade,2)
    for(let s of S)for(let t of S){
       B((w*.5-.015)*s,(height+base)*.5,(d*.5-.017)*t,.021,height-base,.023,0x473220,2)
    }
    B(0,base+.04,0,w-.059,.023,d-.067,0xfffdf5,5)
    for(let t of S)G(0,0,0,t>0?0:PI,()=>{
       L.panel(0,(height+base)/2,d*.5-.016,w-.027,height-base-.034,blanc)
       L.panel(w*.5-.015,(height+base)/2,0,d-.032,height-base-.035,blanc,PI/2)
       B(0,height,d*.5-.023,w,.051,.046,dark,2)
       B(0,base+.059,d*.5-.021,w-.033,.016,.028,0xe4c693,3)
       B(w*.5-.021,height,0,.043,.052,d-.05,shade,2)
       B(0,height-.019,d*.5-.077,w-.109,.011,.023,0xffebcf,4)
       B(0,height-.002,d*.5-.071,w-.116,.024,.041,rail,2)
    })
    L.F([-w/2,height-.006,d/2],[w/2,height-.006,d/2],[w/2,height-.006,-d/2],[-w/2,height-.006,-d/2],blanc)
    if(w>1.97){
       for(let x of [-.418,.418])B(x,.441,d*.5-.014,.006,.594,.006,dark,8)
    }
 }
 function easel(x,y,z,w,h,pic){
    const h0=y-.5*h
    B(x,y,z,w,h,.049,shade,1)
    B(x,y,z+.021,w-.04,h-.042,.028,paper,5)
    frame(x,y,z+.038,w,h,.026,.037,gold,3)
    frame(x,y,z+.047,w-.056,h-.054,.013,.018,brass,3)
    panel(x,y,z+.04,w*.827,h*.82,pic)
    for(let s of S){
       R(x+s*w*.36,.838,z+.089,x+s*w*.36,h0+.118,z+.022,.011,brass,3)
       R(x+s*w*.39,.82,z-.127,x+s*w*.36,h0+.118,z+.02,.015,bronze,2)
    }
 }
 function bible(scale=1,raised=.825,all=true){
    const rx=.587,roll=.261
    // The text stays on two scored surfaces and curves down to the
    // sewn gutter. Three thin edges mark the gatherings underneath.
    function point(x,y,z){
       return [x*scale,raised+(y*cos(rx)-sin(rx)*z)*scale,z*cos(rx)*scale+y*sin(rx)*scale]
    }
    for(let s of S){
       const page=s>0?plates.leafB:plates.leafA
       const unit=(u,h,v)=>point(s*(.008+.281*u),.133+.028*Math.sqrt(u)+roll*u*.284+h,v)
       const face=(a,b,c,d,t,tag)=>s>0?F(a,b,c,d,t,tag):F(b,a,d,c,t,tag)
       for(let j=0;j<7;j++){
          const x=j/7,Q=(j+1)/7
          const uv=page.slice()
          uv[2]=page[2]/7
          uv[0]+=s>0?j*uv[2]:(6-j)*uv[2]
          face(unit(x,0,.201),unit(Q,0,.201),unit(Q,0,-.201),unit(x,0,-.201),uv)
          face(unit(x,-.068,.201),unit(Q,-.068,.201),unit(Q,0,.201),unit(x,0,.201),0xe1bf83,9)
          face(unit(x,0,-.201),unit(Q,0,-.201),unit(Q,-.063,-.201),unit(x,-.063,-.201),0xe1bf83,9)
       }
       face(unit(1,-.068,.201),unit(1,-.063,-.201),unit(1,0,-.201),unit(1,0,.201),0xc4a06b,9)
       face(unit(0,-.077,.213),unit(1.06,-.077,.213),unit(1.06,-.061,.213),unit(0,-.061,.213),0x563218,1)
       face(unit(1.06,-.077,.213),unit(1.06,-.077,-.213),unit(1.06,-.061,-.213),unit(1.06,-.061,.213),0x543017,1)
       face(unit(0,-.063,.212),unit(1.06,-.063,.212),unit(1.06,-.063,-.212),unit(0,-.063,-.212),0x6f4324,1)
       face(unit(0,-.08,-.214),unit(1.06,-.08,-.214),unit(1.06,-.08,.213),unit(0,-.08,.213),0x452717,1)
       R(.19*scale*s,.842,-.111*scale,.191*scale*s,raised+.191*scale,-.107*scale,.009,brass,3)
       R(.191*scale*s,.83,.241*scale,.191*scale*s,raised+.064*scale,.235*scale,.009,brass,3)
       if(all){
          for(let t of S)R(.119*s,.829,t*.09,.209*s,.83,t*.214,.006,brass,3)
       }
    }
    R(...point(0,.13,.211),...point(0,.13,-.208),.009*scale,0x673219,1,8)
    R(...point(0,.13,.211),...point(0,.017,.27),.005*scale,wine,1,5)
 }
 function lenox(){
    // The engraved copper shell is 112 mm across, the documented
    // diameter of the object. The larger square under it is the stand.
    B(0,1.049,0,.315,.391,.311,0xefe8d3,5)
    B(0,1.248,0,.309,.009,.308,0xbc9955,3)
    lathe(0,1.253,0,[[.064,0],[.046,.019],[.037,.052],[.047,.068],[.047,.079]],bronze,3,28)
    const g=new T.SphereGeometry(.056,42,24)
    const uv=g.attributes.uv,style=new Float32Array(uv.count*3)
    for(let j=0;j<uv.count;j++){
       uv.setXY(j,(699+392*uv.getX(j))/1536,1-(210-207*uv.getY(j))/1024)
    }
    style.fill(4)
    g.setAttribute('color',new T.BufferAttribute(style,3))
    k.add(g,A.atlas,new T.Matrix4().makeRotationY(-1.542).setPosition(0,1.364,0))
    const hoop=[[.0561,-.00031],[.0565,-.00031],[.0565,.00031],[.0561,.00031]]
    lathe(0,1.364,0,hoop,0x63381a,8,44)
    for(let t of S){
       R(0,1.364+t*.053,0,0,1.364+t*.06,0,.0024,gold,3,6)
       R(.045*t,1.304,0,.043*t,1.332,0,.0021,bronze,3)
    }
    panel(0,1.137,.159,.292,.073,card('globe'))
    caption(0,.92,.329,.446,'globe',.47)
 }
 function cityMap(){
    B(0,1.109,-.108,1.497,.031,.993,bronze,2,0,.693)
    B(0,1.129,-.108,1.468,.014,.963,matte,5,0,.693)
    inclined(0,1.143,-.108,1.196,.914,.693,plates.chart)
    for(let t of S){
       R(.602*t,.84,-.353,.602*t,1.291,-.353,.013,gold,3)
       R(.604*t,.84,-.119,.604*t,1.073,-.119,.013,gold,3)
       B(.609*t,1.147,-.092,.019,.015,.758,gold,3,0,.693)
    }
    caption(0,.951,.491,.621,'castello',.694)
 }
 function secondary(name,w,d){
    const pictures={
       writing:[plates.author,plates.leafA,plates.postcard],
       printing:[plates.leafA,plates.leafB,plates.tower],
       atlases:[plates.chart,plates.postcard,plates.author],
       life:[plates.birds,plates.leafA,plates.birds],
       posters:[plates.tower,plates.postcard,plates.author],
       papers:[plates.postcard,plates.chart,plates.tower]
    }[name]
    B(0,1.747,-d*.26,w-.197,1.839,.078,0xf4f2ea,5)
    if(w>3.39)G(0,0,-d*.26,PI,()=>{
       panel(0,1.931,.046,w*.499,.873,plates.postcard)
       frame(0,1.931,.061,w*.499+.021,.899,.027,.071,gold,3)
       panel(0,1.28,.049,.695,.159,card('papers'))
    })
    for(let i=-1;i<=1;i++){
       const x=w*.304*i,plate=pictures[i+1]
       const ratio=plate[2]/plate[3]
       const W=Math.min(.811,1.13*ratio),H=W/ratio
       B(x,1.919,-d*.26+.047,W+.134,H+.143,.058,matte,5)
       frame(x,1.919,-d*.26+.093,W+.153,H+.157,.039,.062,brass,3)
       panel(x,1.919,-d*.26+.087,W,H,plate)
       const Z=d*.154
       if(i===0&&(name==='printing'||name==='writing'||name==='atlases')){
          G(x,0,Z,0,()=>bible(.709,.917,false))
       }else{
          const w=Math.min(.513,.359*ratio),h=w/ratio
          B(x,.923,Z,w+.061,.018,h+.046,bronze,1,0,.463)
          inclined(x,.943,Z,w,h,.463,pictures[i+1])
          R(x,.842,Z-.114,x,.979,Z-.112,.011,brass,3)
       }
       caption(x,.897,d*.41,.331,name,.35)
    }
 }
 function exhibit([x,z,a,w,d,name]){
    const core=x===0&&z> -9,isolated=abs(x)<4&&z===0
    const low=name==='parakeets'||name==='chart'
    const h=core?name==='castello'?1.741:name==='folio'?1.897:2.174:isolated?2.632:low?1.293:2.84
    G(x,0,z,a,()=>{
       mount(w,d,h,.782)
       if(name==='folio'){
          bible(1.027,.918)
          caption(0,.934,.392,.597,'folio',.711)
       }else if(name==='castello')cityMap()
       else if(low){
          const print=name==='chart'?plates.chart:plates.birds
          for(let t of S){
             B(.616*t,.863,-.052,.789,.022,.621,bronze,1,0,.074)
             B(.616*t,.879,-.052,.755,.01,.587,matte,5,0,.074)
             inclined(.616*t,.89,-.052,t<0?.653:Math.min(.6,.54*print[2]/print[3]),.536,.074,t<0?plates.postcard:print)
          }
          caption(0,.939,.376,.618,name,.413)
       }else if(core)lenox()
       else if(isolated){
          B(0,1.028,0,.603,.391,.372,cotton,5)
          easel(0,1.528,0,.457,.599,name==='globe'?plates.chart:plates.leafB)
          caption(0,.924,.283,.398,name,.593)
       }else secondary(name,w,d)
    })
 }
 const sets=Array.from({length:6},(_,i)=>cases.filter((_,j)=>Math.floor(j/4)===i))
 phases(...sets.map(list=>function treasures(){for(const row of list)exhibit(row)}))
}

function build(k,b){
   const phases=k.phases||((...f)=>f.forEach(fn=>fn()))
   const set=k.shared.gottesman ||= {}
   const atlas=set.atlas||k.tex(1536,1024,()=>{},true)
   if(!set.atlas){
      const c=atlas.image.getContext('2d')
      phases(function wildlife(){parakeets(c)},
        function verso(){fortyTwoLines(c,0)},function recto(){fortyTwoLines(c,1)},
        function harbor(){shoreline(c,phases)},function sphere(){copper(c)},function cards(){placards(c)},
        function streets(){lithographs(c)},function panel(){medallion(c)},
        function finishPlates(){atlas.needsUpdate=true;set.atlas=atlas})
   }
   phases(function arcade(){
      const stone=set.stone ||= material(k,b)
      const glass=set.glass ||= material(k,b,null,true)
      const page=set.page ||= material(k,b,atlas)
      const A=PlazaLobby.kit(k,b,set,0,atlas,(k,b,s,n,m)=>m?page:stone)
      const L=PlazaLobby.kit(k,b,set,0,null,()=>glass)
      k.group(0,FLOOR,Z0,0,()=>{
         makeRoom(k,A,L,phases)
         exhibits(k,A,L,phases)
      })
   })
}
const areas=new WeakMap()
function prepare(group,x,z,y){
   let list=areas.get(group)
   if(!list){
      list=group.children.filter(m=>m.material?.userData?.gottesman)
      areas.set(group,list)
   }
   // A sight line through all four open portals remains visible on
   // the approach from Fifth Avenue and while climbing the stairs.
   const open=y<14.03&&y>3.1&&z> -16.89&&z<52.841&&abs(x)<22.5
   for(let m of list)m.visible=open
}
const routes=[
   [[-1.341,17.422],[-1.117,10.11],[-1.104,7.387],[-1.793,4.916],[-1.693,-9.328],[-2.101,-12.027]],
   [[1.529,4.647],[1.881,.713],[1.898,-9.339],[1.871,-11.221],[5.788,-11.198]],
   [[9.271,-9.814],[9.271,1.71],[8.972,3.04],[5.631,3.09]],
   [[-5.632,3.201],[-5.632,-1.417],[-5.772,-8.537],[-5.401,-10.624]]
]
window.Gottesman={build,prepare,onDeck,blocked,label,routes,cases,FLOOR,Z0}
})()
