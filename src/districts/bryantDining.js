// Bryant Park Grill, on the library terrace. The front faces local −Z.
// The 2025 event brochure shows both plans including the south entrance,
// stairs, roof bar and the two setbacks. See research/bryantGrill.md.
;(()=>{
'use strict'
const {sin,cos,PI,min,max,abs,atan2,hypot}=Math,tau=PI*2,Q=PI/2,S=[-1,1]
const floor=.366,grade=1.038,roof=5.391,main=grade+floor,deck=grade+roof
const H=4.742,west=-60.56,north=-12.802,south=-46.79,east=-47.04,gate=-43.346,service=-50.136
const sx=-38.227,arm=.949,foot=-57.132,top=-48.991,turn=.782,run=(top-foot-turn)*.5
const mid=foot+run,start=mid+turn,stairY=(roof-floor)*.5,hole=-54.584
const pine=0x14392b,ivy=0x28512e,leaf=0x42702c,sage=0x73895c,iron=0x1c2621,black=0x181a1b,
   oak=0x875232,walnut=0x502411,red=0xb42b5b,plum=0x893047,blush=0xffc8c2,
   bronze=0x805537,brass=0xb88e4f,gilt=0xe1bc71,tin=0x95928b,steel=0xced2cf,slate=0x605e58,
   white=0xfffaf1,ivory=0xfff0d6,cream=0xffeabf,lamp=0xffd588,warm=0xffb34b,brick=0x886a51,
   floorWood=0x663d2b,linen=0xfff9ee,cloth=0xede8df,stone=0xaea995,rose=0xd84253
const plan=[
   [south,-22.111,west],[-22.111,-16.301,-59.074],[-16.301,north,-55.792]
]
const edge=x=>x< -22.111?west:x< -16.301?-59.074:-55.792
const clamp=t=>min(1,max(0,t))
const high=y=>y>deck+.527
const step=z=>main+stairY*(clamp((z-foot)/run)+clamp((z-start)/run))
const flight=(x,z)=>abs(x-sx)<arm+.036&&z>foot-.072&&z<top+.078
const access=(x,z)=>abs(x-gate)<1.483&&z>west-1.146&&z<west+.038
const side=(x,z)=>abs(z-service)<1.376&&x>south-1.139&&x<south+.042
const inside=(x,z)=>x>south-.117&&x<north+.123&&z>edge(x)-.103&&z<east+.132
const tables=[
   [-34.891,-58.686],[-31.461,-58.686],[-28.031,-58.686],[-24.601,-58.686],
   [-34.891,-55.175],[-31.461,-55.175],[-28.031,-55.175],[-24.601,-53.429],
   [-20.838,-57.31],[-17.564,-57.31],[-20.838,-53.429],[-17.564,-53.429]
]
const cocktail=[[-35.656,-58.623],[-32.116,-58.623],[-28.728,-58.623],[-34.276,-52.986],[-30.667,-52.986],[-27.381,-52.986]]
const covers=[],chairs=[],people=[],guests=[]
for(const [i,[x,z]]of tables.entries()){
   for(let j=0;j<4;j++){
      const a=j*Q+PI*.25+.079*sin(i*2.611),u=x-.924*sin(a),v=z-.924*cos(a)
      chairs.push([u,floor,v,a])
      covers.push([x-.492*sin(a),floor,v+.432*cos(a),a])
      if([1,3,5,7,8,11].includes(i)&&j%2===0||i===4&&j!==3||i===9&&j===1)
         people.push([u,v,a,main,.465,'diner'])
   }
}
for(let i=0;i<6;i++)for(let s of S)for(let j=0;j<4;j++){
   const x=-20.164-i*.958,z=-55.357+s*(1.139+j*.591)
   guests.push([x,roof,z,Q+.019*sin(x+z)])
}
people.push([-41.045,-56.162,-Q,main,.441,'counter'],[-41.04,-53.601,-Q,main,.443,'counter'],
   [-44.016,-54.927,Q,deck,.448,'counter'],[-34.926,-58.53,-Q,deck,.447,'desk'],[-27.913,-58.548,-Q,deck,.436,'desk'])
const aisles=[
   [[-43.31,-51.013],[-43.31,-58.72],[-36.693,-58.72],[-36.693,-56.935],[-26.079,-56.935]],
   [[-15.121,-55.08],[-24.663,-55.093],[-26.343,-56.867],[-32.916,-56.92]],
   [[-40.121,-48.554],[-40.121,-56.083],[-36.347,-56.083],[-31.681,-55.365],[-26.974,-55.365]]
]
function walk(x,z,y){
   if(z<west-1.17||z>east+.146||x<south-1.16||x>north+.135)return null
   if(access(x,z))return grade+.122*min(3,1+Math.floor((z-west+1.146)/.382))
   if(side(x,z))return grade+.122*min(3,1+Math.floor((x-south+1.139)/.38))
   if(!inside(x,z))return null
   if(flight(x,z)&&(!high(y)||z>=hole))return step(z)
   return high(y)?deck:main
}
function block(x,z,y){
   if(x<south-1.234||x>north+.248||z<west-1.269||z>east+.279)return false
   const d=abs(x-sx)
   if(high(y)){
      if(x<south+.309||x>north-.316||z<edge(x)+.397||z>east-.309)return true
      if(x< -21.837&&z<west+.711||x> -16.667&&z< -55.324)return true
      if(d<arm+.212&&z>=hole-.124&&z<=top+.217){
         if(z<hole+.106||d>arm-.19)return true
         return false
      }
      if(z> -51.84&&x> -36.795)return true
      if(x< -41.918&&x> -45.576&&z> -58.313&&z< -51.336)return true
      if(abs(x+18.027)<1.387&&abs(abs(z+55.357)-1.974)<.311)return true
      if(x> -25.428&&x< -19.77&&abs(z+55.357)>.762&&abs(z+55.357)<3.331)return true
      for(const [u,v]of cocktail)if(hypot(x-u,z-v)<.632)return true
      return false
   }
   if(abs(x-gate)<1.752&&z<west+1.16)return abs(x-gate)>1.135
   if(abs(z-service)<1.591&&x<south+1.12)return abs(z-service)>1.057
   if(x<south-.22||x>north+.232||z<edge(x)-.75)return false
   if(z<edge(x)+.319||x<south+.291||x>north-.311||z>east-.328)return true
   if(abs(x+22.111)<.234&&z< -58.793||abs(x+16.301)<.243&&z< -55.496)return true
   if(d<arm+.22&&z>foot-.181){
      if(d>arm-.17||z>top)return true
      return false
   }
   if(z> -51.354&&x> -26.868||z> -53.754&&x> -37.287&&x<= -26.868)return true
   if(x> -42.297&&x< -39.591&&z> -57.387&&z< -48.618)return true
   if(x< -44.861&&z< -51.644)return true
   for(let [u,v]of tables)if(abs(x-u)<1.134&&abs(z-v)<1.099)return true
   return false
}


const pre=`
   uniform mat4 bgInv;
   uniform float bgZone;
   varying vec3 bgP,bgN;
   varying float bgKind;
`
const vertex=`
   mat4 bgT=bgInv*modelMatrix;
   #ifdef USE_INSTANCING
      bgT=bgT*instanceMatrix;
   #endif
   bgP=(bgT*vec4(position,1.)).xyz;
   bgN=mat3(bgT)*normal;
   #ifdef USE_MAP
      bgKind=color.r;
   #else
      bgKind=uv.x;
   #endif
`
const surface=`
   float bgRand(vec2 v){
      vec3 p=fract(v.xyy*vec3(.1163,.1071,.1093));p+=dot(p,p.yxz+22.87);
      return fract((p.x+p.z)*p.y);
   }
   float bgNoise(vec2 v){
      vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);
      return mix(mix(bgRand(a),bgRand(a+vec2(1.,0.)),b.x),
         mix(bgRand(a+vec2(0.,1.)),bgRand(a+vec2(1.)),b.x),b.y);
   }
   float bgLine(float x){return abs(fract(x+.5)-.5);}
   float bgBeam(float x,float w){x/=w;return 1./(1.+x*x);}
   float bgEllipse(vec2 p,vec2 r){
      vec2 a=p/r;
      return 1./(1.+dot(a,a));
   }
   vec3 bgPark(vec3 p,vec3 r){
      vec3 q=p+r*(27./max(.271,abs(r.z)));
      vec2 cell=vec2(q.x+q.z,q.y)*vec2(.491,.291);
      vec2 e=abs(fract(cell)-.5);
      float corner=smoothstep(.196,.361,max(e.x,e.y));
      float band=bgRand(vec2(floor((q.x+q.z)*.0367),.67));
      vec3 wall=mix(vec3(.124,.166,.217),vec3(.551,.477,.372),corner)*(.611+.532*band);
      vec3 blue=mix(vec3(.947,1.144,1.631),vec3(.44,.674,1.113),smoothstep(.03,.46,r.y));
      float a=bgNoise(q.xy*.21),b=bgNoise(q.zy*1.31);
      float canopy=smoothstep(.067,.153,r.y+.143)*smoothstep(.037,.248,.254+.42*a+.147*b-r.y);
      vec3 trees=vec3(.037,.066,.023)*(.724+2.73*b+.841*a);
      return mix(mix(wall,blue,smoothstep(.573,.626,r.y-.205*band)),trees,canopy);
   }
   vec3 bgInterior(vec3 p,vec3 r){
      vec3 st=step(vec3(0.),r);
      vec3 front=min(p-vec3(.214),vec3(-46.761,.362,-60.412));
      vec3 back=max(p+vec3(.214),vec3(-13.257,4.847,-51.297));
      vec3 d=(mix(front,back,st)-p)/(sign(r)*max(vec3(.003),abs(r))+vec3(.00027));
      float h=min(d.x,min(d.y,d.z));
      vec3 q=p+r*h;
      vec3 result=vec3(.084,.062,.034);
      if(d.z<h+.001){
         if(r.z<0.){
            float glass=smoothstep(.0,.08,bgLine(q.x/2.104))*smoothstep(.181,.74,q.y);
            result=mix(vec3(.025,.037,.028),.554*bgPark(p,r)+vec3(.371,.35,.269),glass);
         }else{
            float up=bgBeam(q.y-2.548,.243);
            result=mix(vec3(.077,.031,.015),vec3(1.758,.57,.098),up);
         }
      }else if(d.y<d.x&&r.y>0.){
         float glow=bgEllipse(vec2((bgLine((q.x+34.92)/4.067)*4.067),q.z+56.68),vec2(.587,.391));
         result=vec3(.447,.368,.267)+glow*vec3(4.7,3.17,1.61);
      }
      return result;
   }
   vec3 bgFinish(vec3 p,vec3 n,vec3 v,float f,vec3 c){
      vec3 A=abs(n),r=reflect(-v,n);
      vec2 uv=A.y>.64?p.xz:vec2(A.x>A.z?p.z:p.x,p.y);
      float pixel=max(fwidth(uv.x),fwidth(uv.y));
      float fine=(bgRand(floor(uv*161.47))-.5)*(1.-smoothstep(.28,.873,pixel*161.47));
      float grain=bgNoise(uv*19.42)-.5,age=bgNoise(uv*2.175);
      float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
      float windowZ=p.x< -22.111?-60.56:p.x< -16.301?-59.074:-55.792;
      float serveryZ=p.x< -26.93?-53.747:-51.215;
      float alcove=bgBeam(p.z-serveryZ,1.153)*bgBeam(p.y-2.584,1.089);
      float sun=bgBeam(p.z-windowZ,3.32);
      float lampGlow=bgEllipse(vec2(bgLine((p.x+34.923)/4.07)*4.07,p.z+56.76),vec2(1.423,1.654));
      float candle=lampGlow*bgBeam(p.y-3.462,1.526);
      bool inside=bgZone>1.5&&bgZone<2.5;
      float d=clamp(dot(n,normalize(vec3(-.41,.757,-.42))),.0,1.);
      vec3 illumination=vec3(.0);
      if(inside){
         illumination=vec3(.278,.194,.158)+sun*vec3(.541,.563,.617);
         illumination+=vec3(.447,.341,.193)*(.421*lampGlow+candle)+alcove*vec3(1.816,.421,.038);
         illumination*=.823+.189*n.y-.176*n.z-.044*n.x;
      }else{
         illumination=vec3(.41,.479,.57)*(.637+.301*n.y-.077*n.x-.137*n.z);
         float lace=bgNoise(p.xz*.619+vec2(p.y*.246,0.))+.247*bgNoise(p.xy*5.313);
         illumination+=vec3(.947,.842,.692)*d*(.319+.681*smoothstep(.337,.584,lace));
         if(p.y<5.2)illumination*=.893-.324*bgBeam(p.y-3.845,.932)-.171*bgBeam(p.y-.222,.617);
      }
      vec3 col=c*illumination;
      if(f<.5){
         col*=.892+.108*age+.117*grain+.122*fine;
         col+=vec3(.033,.039,.045)*fres;
      }else if(f<1.5){
         vec2 plank=uv*vec2(.582,6.077);
         plank.x+=.457*floor(plank.y);
         float j=min(bgLine(plank.x)*4.,bgLine(plank.y));
         float grain2=bgNoise(uv*vec2(3.227,77.931)+.951*age);
         col*=.669+.294*bgRand(floor(plank))+.357*grain2+.126*grain;
         col*=.743+.257*smoothstep(.012,.046+.723*pixel,j);
         col+=bgInterior(p,normalize(r+.041*vec3(grain,fine,age-.5)))*(.044+.165*fres);
         vec2 field=vec2(bgLine((p.x+34.891)/3.43)*3.43,min(abs(p.z+58.686),abs(p.z+55.175)));
         col*=1.-.663*bgEllipse(field,vec2(.672,.622));
         vec2 legs=abs(field-vec2(.672,.659));
         col*=1.-.493*bgEllipse(legs,vec2(.324,.282));
         col*=1.-.53*bgBeam(p.z-serveryZ,.635)-.301*bgBeam(p.z+47.367,.454);
         col*=1.-.44*bgBeam(p.z-windowZ,.454);
      }else if(f<2.5){
         vec3 e=inside?bgInterior(p,r):bgPark(p,r);
         float edge=bgBeam(r.y-.457,.069)+bgBeam(r.x+.543,.12);
         col=col*.437+c*(e*(.644+.253*fres)+edge*.497+.034*fine);
      }else if(f<3.5){
         col*=.68+.172*grain+.311*fine+.248*n.y;
         col+=c*(.092+.392*fres)+vec3(.153,.052,.074)*bgBeam(r.x-.642,.092);
         col*=1.-.317*bgBeam(p.y-.78,.143);
      }else if(f<4.5){
         col*=.92+.089*grain+.193*fine;
         col+=vec3(.081,.073,.064)*fres;
         col*=.821+.179*smoothstep(.4,1.21,inside?p.y:p.y-5.);
      }else if(f<5.5){
         col=c*(2.563+.564*max(.0,dot(n,v))+.083*grain);
      }else if(f<6.5){
         col*=.927+.136*age+.17*grain+.091*fine;
         col+=c*(.109+.144*fres);
      }else if(f<7.5){
         col*=.772+.239*grain;
         col+=vec3(.157,.165,.158)*bgBeam(r.y-.421,.103);
      }else if(f<8.5){
         vec3 e=inside?bgInterior(p,r):bgPark(p,r);
         col=col*.826+e*(.136+.27*fres);
      }else if(f<9.5){
         vec3 e=bgInterior(p,normalize(r+.034*vec3(age-.5,fine,grain)));
         col=c*(.476+.081*fine)+e*vec3(.643,.377,.243);
         col+=vec3(1.583,.358,.042)*bgBeam(p.y-2.751,.506);
      }else if(f<10.5){
         col=bgPark(p,r)*(.351+.349*fres)+illumination*.043;
      }else if(f<11.5){
         col=c*(.469+.123*n.y+.49*d+.146*grain+.089*fine);
         col+=vec3(.176,.134,.079)*fres;
      }else if(f<12.5){
         float gland=min(bgLine(uv.x/.918),bgLine(uv.y/.918));
         col*=.81+.208*age+.138*grain+.178*fine-.29*bgBeam(gland,.006+.263*pixel);
         col*=1.-.621*bgBeam(p.z-windowZ,.621);
         if(p.x< -26.06)col*=.59+.41*smoothstep(.16,1.92,abs(p.z+58.582));
         else if(p.x< -19.57){
            float row=bgLine((p.x+20.164)/.958);
            float seats=bgLine((abs(p.z+55.357)-1.139)/.591);
            col*=1.-.503*bgEllipse(vec2(row,seats),vec2(.212,.336));
         }
      }else if(f<13.5){
         vec2 lattice=abs(fract(vec2(uv.x+uv.y,uv.x-uv.y)*6.106)-.5);
         float dim=min(lattice.x,lattice.y);
         if(dim>.077+.424*pixel)discard;
         col*=.911+.143*grain;
      }else if(f<14.5){
         col=c*(.812+.116*grain);
      }else if(f<15.5){
         vec3 e=inside?bgInterior(p,r):bgPark(p,r);
         col=.216*col+e*(.314+.421*fres)+vec3(.984,.894,.761)*bgBeam(r.x+.371,.062);
      }else if(f<17.5){
         float flame=bgNoise(uv*vec2(1.209,48.113)+sin(uv.x*1.811+age*.412));
         col*=.821+.222*age+.227*flame+.184*fine;
         col+=vec3(.112,.078,.049)*fres;
      }else if(f<18.5){
         col=c*(.437+.229*sun+lampGlow*.142+vec3(.734,.435,.112)*lampGlow*lampGlow+.043*grain);
         col+=vec3(.627,.214,.124)*bgBeam(p.z-serveryZ,.621);
         col*=1.-.293*bgBeam(p.z-windowZ,.29)-.227*bgBeam(p.z+47.117,.396);
      }else if(f<19.5){
         col=c*vec3(.768,.542,.367)*(.837+.253*age+.213*grain+.239*fine);
         col+=vec3(.476,.214,.054)*bgBeam(p.y-3.011,.538);
      }else if(f<20.5){
         col=c*(.247+.497*d+.24*age-.083*fine);
         col+=c*.133*abs(n.y);
      }else if(f>21.5){
         // Brushed cane frames occupy only a few pixels at the aisle.
         // Integrate the thin gold highlight before the subpixel turn.
         float lift=.5+.5*n.y;
         float sheen=bgBeam(dot(r,normalize(vec3(.32,.79,.51)))-.626,.312);
         col=c*(.319+.523*d+.166*lift+.21*sheen)+vec3(.082,.067,.049)*fres;
      }else{
         float mesh=bgLine(uv.x*27.)+bgLine(uv.y*27.);
         float weave=1.-smoothstep(.19,.794,pixel*27.);
         col*=.947+.056*age+.586*(mesh-.5)*weave+.144*fine;
      }
      return max(vec3(.0),col);
   }
`
function finish(k,b,set,id,map,glass=false){
   const key=glass?'glazing':'zone'+id+(map?'Label':'')
   if(set[key])return set[key]
   const T=k.T,m=new T.MeshBasicMaterial({side:T.DoubleSide,map:map||null,vertexColors:!glass,transparent:glass,depthWrite:!glass,alphaTest:map?.321:0})
   m.forceSinglePass=true
   Object.assign(m.userData,{noShadow:true,localOrigin:true,bryantDining:id})
   m.customProgramCacheKey=()=>glass?'GrillGlass-1':map?'GrillType-1':'GrillSurface-1'
   m.onBeforeCompile=s=>{
      s.uniforms.bgInv={value:set.inv};s.uniforms.bgZone={value:id}
      s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
      s.fragmentShader=pre+surface+s.fragmentShader.replace('#include <color_fragment>',map?'':'#include <color_fragment>')
      .replace('#include <opaque_fragment>',`
         vec3 bgV=normalize((bgInv*vec4(cameraPosition,1.)).xyz-bgP);
         vec3 bgNormal=normalize(bgN)*(gl_FrontFacing?1.:-1.);
         `+(glass?`
            float bgLobe=pow(1.-abs(dot(bgNormal,bgV)),3.);
            vec3 bgR=reflect(-bgV,bgNormal);
            outgoingLight=bgPark(bgP,bgR)*vec3(.821,.914,.986);
            diffuseColor.a=(gl_FrontFacing?.166:.068)+.411*bgLobe;
         `:`
            outgoingLight=bgFinish(bgP,bgNormal,bgV,bgKind,diffuseColor.rgb);
         `)+`
         #include <opaque_fragment>
      `)
   }
   return set[key]=m
}


const title=[3,3,760,102,14],frontCard=[800,6,197,296,14],tableCard=[1028,5,188,251,14],
      stairSign=[3,115,767,81,14],barTag=[3,214,511,96,14],bottleTag=[537,217,214,91,14],
      picture=[4,331,1271,432,19]
function paint(k,set){
   if(set.art)return
   const t=k.tex(1280,768,c=>{
      const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
      const text=(txt,x,y,w,size,family,color='#f4e4be')=>{
         c.fillStyle=color;c.font=family.replace('@',size+'px');c.textBaseline='middle';c.textAlign='center'
         c.fillText(txt,x,y,w)
      }
      const serif='600 @ Georgia',sans='600 @ Arial',italic='italic @ Georgia'
      const dark='#112f23'
      box(2,2,765,107,dark)
      text('BRYANT  PARK',306,60,556,63,serif)
      text('Grill',658,60,157,71,italic)
      box(3,115,768,83,'#203327')
      text('ROOFTOP   TERRACE',357,158,586,47,serif)
      text('↑',702,157,69,76,sans)
      box(3,214,512,97,'#57251c')
      text('BRYANT  PARK  GRILL',261,262,483,38,serif)
      box(537,217,214,92,'#f5edd3')
      text('RÉSERVE',643,259,186,34,serif,'#57271f')
      for(let j=0;j<2;j++){
         const x=j?1028:800,w=j?188:197,h=j?251:296
         box(x,6,w,h,'#fff8e7')
         c.strokeStyle='#94764d';c.lineWidth=2;c.strokeRect(x+8,14,w-16,h-17)
         const u=x+w/2
         text('BRYANT PARK',u,39,w-32,18,serif,dark)
         text(j?'Summer menu':'Lunch',u,69,w-56,21,italic,dark)
         for(let i=0;i<(j?5:6);i++){
            box(x+22,101+30*i,w-74-(i%3)*9,3,dark)
            box(x+w-48,101+30*i,23,3,dark)
            box(x+22,109+30*i,w-45-(i%2)*14,2,'#a27a49')
         }
      }
      const rnd=k.rng(3657)
      const oval=(x,y,w,h,a,ink)=>{
         c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
      }
      k.phases(function diningMural(){
         // A loose, original mural of an afternoon on the lawn.
         c.save();c.beginPath();c.rect(0,322,1280,446);c.clip()
         const g=c.createLinearGradient(0,324,0,768)
         g.addColorStop(0,'#96abaf');g.addColorStop(.491,'#e5c59f');g.addColorStop(1,'#8b9843')
         box(0,322,1280,446,g)
         for(let j=0;j<18;j++){
            const x=j*78-23,y=320+rnd()*135
            box(x,y,82,205,['#ba8267','#e6b392','#e6d1ab','#98a4ac'][j%4])
            for(let i=0;i<18;i++)box(x+13+(i%3)*22,y+12+21*Math.floor(i/3),11,14,'#433f335f')
         }
         for(let j=0;j<26;j++){
            const x=j*54-27,y=439+rnd()*75
            box(x,y,11,95+86*rnd(),'#6f5034')
            for(let n=0;n<19;n++)oval(x+118*rnd()-57,y+123*rnd()-76,25,37,2*n,
               ['#405337','#5b6c37','#b7b651','#b57937','#849158','#b65e3b'][n%6])
         }
         for(let j=0;j<64;j++){
            const x=rnd()*1280,y=517+rnd()*163,h=31+rnd()*63
            oval(x+12,y+h,h*.76,h*.087,.3,'#38423887')
            oval(x,y,h*.107,h*.151,.081,'#cc9468')
            oval(x,y-h*.101,h*.198,h*.076,.06,j%3?'#dfccaa':'#684d3b')
            for(let s of S)oval(x+s*7,y+h*.71,h*.061,h*.319,s*.159,'#393023')
            oval(x,y+h*.312,h*.173,h*.355,.127*sin(j),['#af3a37','#292427','#bc8b52','#e6bd96','#234e69'][j%5])
         }
         for(let j=0;j<560;j++)oval(1280*rnd(),323+451*rnd(),14,3.6,rnd()*tau,j%2?'#f5cd7844':'#31170e35')
         c.restore()
      })
   })
   k.phases(function canvasReady(){t.needsUpdate=true;t.anisotropy=8;set.art=t})
}


function body({H:h,D,distant,near,pane}){
   const {B}=h
   const slab=(tool,x,u,z,v,t,thick,c,id)=>tool.B((x+u)*.5,t-thick*.5,(z+v)*.5,u-x,thick,v-z,c,id)
   for(const [l,r,z]of plan){
      slab(D,l,r,z,east,floor,.381,floorWood,1)
      const cap=(x,u,z,v)=>{
         slab(h,x,u,z,v,roof,.48,stone,12)
         if(near)slab(D,x+.002,u-.002,z+.003,v-.003,H+.043,.078,white,18)
      }
      if(sx<l||distant)cap(l,r,z,east)
      else{
         cap(l,sx-arm,z,east)
         cap(sx+arm,r,z,east)
         cap(sx-arm,sx+arm,z,hole)
         cap(sx-arm,sx+arm,top,east)
         B(sx,4.821,hole-.076,1.935,.226,.213,iron,7)
      }
      // The solid sill and roof bands continue over the glazed returns.
      B((l+r)*.5,4.656,z,r-l+.061,.729,.222,pine)
      B((l+r)*.5,5.275,z-.027,r-l+.127,.137,.242,bronze,2)
      B((l+r)*.5,5.405,z-.023,r-l+.148,.121,.332,pine)
      if(distant)B((l+r)*.5,2.351,z,r-l,4.247,.142,iron)
   }
   B(-29.805,2.626,east-.077,33.926,5.278,.154,0x354436)
   B(north-.108,2.617,-51.425,.158,5.247,8.799,pine)
   B(-36.921,5.539,east-.057,19.736,.356,.147,pine)
   B(-24.758,6.722,-49.36,23.809,2.667,4.642,0x4d4e43)
   B(-24.759,8.087,-49.362,23.924,.161,4.771,0x414035)
   if(distant){
      B(south,2.61,(west+east)*.5,.141,5.22,13.509,pine)
      return
   }
   // Three shallow thresholds. The second is a useful walk-through
   // between the main room and the umbrellas in the South Garden.
   for(let side of [false,true]){
      const u=side?south:gate,v=side?service:west
      h.G(u,0,v,side?Q:0,()=>{
         const w=side?2.702:2.951
         for(let j=1;j<=3;j++){
            const z=-1.146+(j-.5)*.382
            B(0,j*.061-.011,z,w,j*.122+.022,.382,0xb6ab98)
            B(0,j*.122-.022,z-.186,w+.032,.032,.047,0xe3d6be)
         }
         B(0,.213,.008,w,.303,.187,iron)
         B(0,3.7,.008,w,1.536,.212,pine)
         if(near){
            pane(0,3.522,-.124,w-.194,.873,PI)
            for(let s of S){
               const x=s*(side?1.161:1.245)
               B(x,1.746,0,.126,3.106,.212,pine)
               for(let y of [.488,3.149])B(x,y,.653,.096,.145,1.262,bronze,2)
               pane(x,1.863,.688,1.07,2.581,Q)
               B(x-s*.064,1.73,.711,.044,.073,1.046,iron,7)
               for(let j=0;j<3;j++)B(x,1.854,.143+.546*j,.093,2.855,.058,brass,2)
               h.R(x-s*.132,.988,.972,x-s*.132,2.016,.972,.022,gilt,2,8)
            }
         }
      })
   }
}
function windows({H:h,near,pane}){
   const {B,R,F,G,instances}=h
   const clips=[],pillars=[]
   function screen(x,z,a,w,n,kitchen=false){
      G(x,0,z,a,()=>{
         B(0,a?.544:.531,.057,w-.039,.918,.316,pine)
         B(0,1.013,-.054,w+.045,.126,.319,0x263229)
         B(0,4.256,.028,w,.165,.218,pine)
         B(0,4.879,.044,w+.027,.137,.291,pine)
         B(0,3.639,-.021,w,.089,.174,iron)
         if(near){
            B(0,1.057,-.158,w+.036,.039,.192,brass,2)
            B(0,a?4.073:4.042,-.38,w+.042,.078,.751,bronze,2)
            B(0,3.679,-.762,w+.076,.148,.119,iron)
            h.panel(0,3.861,-.739,w,.307,0x71593e,PI,13)
            for(let j=0;j<n;j++){
               const u=(j+.5)*w/n-w*.5
               if(kitchen)B(u,2.782,.019,w/n-.047,3.564,.139,0x375048,10)
               else pane(u,2.687,.024,w/n-.002,3.389,PI)
               const m=w/n
               B(u,3.898,.033,.061,.647,.089,pine)
               for(let s of S)B(u+s*m*.366,2.682,-.054,.037,3.413,.079,0x19291e)
               B(u,1.837,-.041,m-.078,.064,.129,0x1b271e)
               B(u,2.907,-.052,m-.076,.073,.111,0x1b271e)
               B(u,a?3.601:3.593,-.717,m-.021,.033,.102,gilt,2)
               B(u,1.942,-.702,.176,3.24,.057,0xb7a477,13)
               for(let s of S)B(u+s*.097,1.93,-.697,.036,3.328,.112,pine)
               if(!kitchen){
                  B(u,a?1.213:1.197,.182,m-.218,.201,.184,walnut,17)
                  B(u,1.311,.279,m-.158,.038,.036,brass,2)
               }
               R(u,3.652,-.647,u,3.94,-.067,.024,iron,7)
            }
         }else B(0,2.518,0,w,3.447,.121,0x273b34,10)
         for(let j=0;j<=n;j++){
            const u=j*w/n-w*.5
            B(u,2.392,.021,.147,4.426,.214,pine)
            if(near)B(u,2.452,-.096,.069,4.356,.033,bronze,2)
         }
      })
      if(!near)return
      for(let i=1;i<n;i++){
         const u=i*w/n-w*.5
         pillars.push([x+cos(a)*u-.769*sin(a),0,z-sin(a)*u-.769*cos(a),a])
         clips.push([x+cos(a)*u-.243*sin(a),4.594,z-sin(a)*u-.243*cos(a),a])
      }
   }
   const face=(l,r,z,n)=>screen((l+r)*.5,z,0,r-l,n)
   face(south,gate-1.343,west,1)
   face(gate+1.327,-22.111,west,9)
   face(-22.111,-16.301,-59.074,3)
   face(-16.301,north,-55.792,2)
   screen(-22.111,-59.817,-Q,1.486,1)
   screen(-16.301,-57.433,-Q,3.282,2)
   screen(south,(west+service-1.267)*.5,Q,service-1.267-west,4)
   screen(south,(service+1.273+east)*.5,Q,east-service-1.273,1)
   if(near){
      instances('Bryant Grill · trellis standards',pillars,({lathe,B})=>{
         lathe(0,0,0,[[.156,0],[.154,.107],[.105,.187],[.086,3.423],[.117,3.49],[.129,3.608],[.171,3.622]],iron,7,10)
         for(let y of [.136,3.446,3.591])B(0,y,0,.224,.039,.213,brass,2)
      })
      instances('Bryant Grill · metal diamonds',clips,({B})=>{
         B(0,0,0,.255,.255,.066,0x785a36,2,0,0,.785)
         B(0,.041,-.047,.133,.133,.041,0xc69a59,2,0,0,.785)
      })
   }
}


function door({H:h,near}){
   const {B,R,panel,G,lathe,sphere}=h
   G(gate,0,west,0,()=>{
      // Rounded leading corners and stitched valance of the dark awning.
      B(0,3.499,-1.154,3.425,.119,2.188,pine,0,0,-.146)
      B(0,3.149,-2.204,3.452,.621,.091,0x114735)
      for(let s of S){
         B(s*1.694,3.226,-1.122,.089,.633,2.187,pine,0,0,-.156)
         R(s*1.765,.06,-.91,s*1.765,3.918,-.91,.069,iron,7,10)
         R(s*1.768,.111,-.913,s*1.768,.278,-.913,.143,bronze,2,10)
         B(s*1.842,.455,-.339,.364,.875,.462,pine)
      }
      if(!near)return
      panel(0,3.156,-2.257,3.267,.484,title,PI)
      for(let j=0;j<6;j++)B((j-2.5)*.563,3.397,-1.131,.044,.112,2.191,0x264132,0,0,-.145)
      B(0,2.806,-.353,2.486,.049,.076,brass,2)
      for(let s of S){
         const x=s*1.764
         B(x,1.804,-.986,.572,.845,.096,brass,2,0,-.084)
         panel(x,1.792,-1.084,.514,.766,frontCard,PI)
         R(x,2.489,-.953,x,2.489,-1.24,.043,iron,7,7)
         lathe(x,2.243,-1.224,[[0,0],[.128,.046],[.143,.084],[0,.086]],iron,7,9)
         lathe(x,2.243,-1.224,[[0,.372],[.183,.373],[.19,.43],[.04,.538],[0,.642]],iron,7,9)
         sphere(x,2.468,-1.244,.172,.19,.172,cream,5)
         R(x,2.246,-1.222,x,2.141,-1.222,.052,gilt,2,7)
         B(x,2.836,-1.868,.036,.041,.831,gilt,2)
      }
      for(let j=0;j<5;j++){
         const x=(j-2)*.621
         R(x,3.287,-1.486,x,3.339,-1.486,.071,cream,5)
      }
      B(0,.379,.845,2.082,.028,1.414,0x243229)
      B(0,.374,-.136,2.446,.018,.049,brass,2)
   })
}
function stairs({D:d,H:h}){
   const {B,R,panel,instances}=d,stepH=stairY/15,stepD=run/15,treads=[]
   const bank=(west,y)=>{
      for(let j=0;j<15;j++)treads.push([sx,y+stepH*(j+1),west+stepD*(j+.5),0])
      for(let s of S){
         const x=sx+s*(arm-.019)
         R(x,y+1.088,west,x,y+1.088+stairY,west+run,.031,gilt,2,8)
         R(x,y+.068,west,x,y+.068+stairY,west+run,.052,black,7,7)
         for(let j=0;j<6;j++){
            const z=west+run*j/5,v=y+stairY*j/5
            R(x,v,z,x,v+1.089,z,.023,black,7,6)
         }
      }
      B(sx,y+stairY*.5-.217,west+run*.5,1.847,.251,hypot(run,stairY),walnut,16,0,-atan2(stairY,run))
   }
   bank(foot,floor);bank(start,floor+stairY)
   B(sx,floor+stairY-.128,(start+mid)*.5,1.892,.256,turn,oak,16)
   instances('Bryant Grill · oak treads',treads,({B})=>{
      B(0,-stepH*.504,0,1.857,stepH*1.008,stepD,oak,16)
      B(0,-.091,-stepD*.5-.005,1.792,.126,.018,walnut,17)
      B(0,-.017,-stepD*.5-.012,1.823,.037,.042,brass,2)
      B(0,-.049,-stepD*.5-.028,1.549,.018,.012,lamp,5)
   })
   for(let s of S){
      const x=sx+s*(arm-.019)
      R(x,floor+stairY+1.088,mid,x,floor+stairY+1.088,start,.031,gilt,2,8)
      B(sx+s*(arm+.096),2.436,(foot+top)*.5,.191,4.779,top-foot+.135,0x5c3428,16)
      B(sx+s*(arm+.092),5.843,(hole+top)*.5,.172,1.327,top-hole+.027,pine)
      R(x,roof+1.084,hole-.027,x,roof+1.084,top+.112,.037,brass,2,9)
      for(let j=0;j<11;j++){
         const z=hole+(top-hole)*j/10
         B(x,roof+.564,z,.042,1.132,.037,iron,7)
      }
      B(x,roof+.287,top+.056,.081,.608,.125,brass,2)
   }
   h.B(sx,roof+.464,hole-.122,1.933,.961,.157,0x3c4b3b)
   h.R(sx-arm,roof+1.081,hole-.157,sx+arm,roof+1.081,hole-.157,.046,bronze,2,7)
   // A canopy covers the cut in the terrace and becomes the backdrop of
   // the event. Clear landing at the rear opens toward the cocktail bar.
   for(let s of S){
      h.B(sx+s*(arm+.11),6.973,(hole+top)*.5,.148,3.399,top-hole+.327,0x334336)
      h.B(sx+s*(arm+.11),6.931,top+.915,.116,3.066,.149,iron)
      h.B(sx+s*(arm+.206),6.832,-51.831,.079,2.738,5.064,0x364536)
   }
   h.B(sx,6.879,hole-.151,2.167,3.122,.104,0x203c2d)
   h.B(sx,8.487,-51.212,2.487,.221,7.352,pine)
   h.B(sx,8.344,-51.219,2.114,.071,7.188,linen,11)
   for(let j=0;j<5;j++){
      const z=-54.033+j*1.407
      h.B(sx,8.261,z,2.031,.127,.07,iron)
      h.R(sx,8.163,z,sx,8.219,z,.105,cream,5,7)
   }
   B(sx,3.523,foot-.037,2.113,.526,.161,bronze,2)
   panel(sx,3.509,foot-.128,2.057,.403,stairSign,PI)
   for(let s of S)B(sx+s*.943,3.315,-55.777,.064,.063,1.367,lamp,5)
}


function room({D:d}){
   const {B,R,F,G,panel,lathe,instances}=d
   const sections=[[-31.953,-53.513,10.148],[-20.719,-51.073,12.46]]
   for(let [x,z,w]of sections){
      B(x,2.439,z+.066,w,4.561,.163,oak,17)
      B(x,3.953,z-.142,w+.062,1.772,.382,white,18)
      panel(x,3.944,z-.349,w-.031,1.514,picture,PI)
      B(x,3.097,z-.193,w+.088,.121,.42,brass,2)
      B(x,3.064,z-.27,w-.052,.045,.211,lamp,5)
      B(x,2.148,z-.076,w-.087,1.754,.103,0x93462c,9)
      B(x,1.387,z-.145,w-.04,.064,.254,gilt,2)
      B(x,1.043,z-.343,w-.072,1.317,.412,plum,3,0,-.044)
      B(x,.746,z-.574,w-.078,.181,.702,0xd14361,3)
      B(x,.584,z-.495,w-.083,.274,.632,walnut,16)
      const count=Math.ceil(w/.688)
      for(let j=0;j<count;j++){
         const X=x+(j+.5-count*.5)*w/count
         B(X,1.171,z-.567,.028,.816,.051,0x872243,3)
         B(X,1.809,z-.133,.027,1.879,.061,0xd4955c,2)
         if(j%2===0)B(X,2.773,z-.244,.193,.033,.194,warm,5)
      }
   }
   B(-26.862,2.503,-52.221,.226,4.831,2.577,walnut,16)
   B(-26.716,3.935,-52.202,.094,1.726,2.562,0xfadba2,19)
   B(-26.702,2.569,-52.193,.091,.063,2.369,cream,5)
   B(-26.694,1.133,-52.217,.093,1.479,2.613,red,3)
   B(-14.108,2.576,-49.457,2.596,4.59,4.671,0x324237)
   B(-13.062,2.575,-53.433,.169,4.321,4.584,0x48341f,9)
   B(-13.161,4.119,-53.383,.093,.144,4.415,brass,2)
   for(let z of [-54.981,-53.784,-52.621,-51.706]){
      B(-13.157,2.44,z,.06,3.768,.061,brass,2)
   }
   B(-13.135,.763,-53.431,.421,.57,4.613,walnut,17)
   B(-13.331,1.042,-53.411,.195,.056,4.557,brass,2)
   B(-14.301,2.492,-51.094,2.401,4.536,.115,pine)
   // Close the narrow wall above the kitchen door and lead the stair
   // volume into the first of the two dining bays.
   B(-37.147,2.559,-51.135,.114,4.824,8.198,0x62291c,16)
   B(-37.096,2.219,-55.169,.112,3.747,3.341,0x793414,9)
   B(-36.998,2.369,-55.179,.106,3.932,.082,brass,2)
   for(let z of [-54.131,-56.304]){
      B(-36.983,2.638,z,.114,.211,.166,brass,2)
      B(-36.893,2.684,z,.122,.519,.116,cream,5)
   }
   // Compact five-globe fixtures on slim curved arms, matching the
   // family of brass pendants in the long window gallery.
   const fixtures=[]
   for(let j=0;j<5;j++)fixtures.push([-34.923+j*4.07,4.709,j===4?-55.128:-56.76,0])
   fixtures.push([-43.845,4.704,-54.591,0,.928])
   instances('Bryant Grill · milk glass and brass',fixtures,({B,R,lathe,sphere})=>{
      lathe(0,0,0,[[0,-.077],[.087,-.073],[.151,-.042],[.178,-.039],[.184,.003],[0,.003]],bronze,2,12)
      R(0,-.083,0,0,-1.301,0,.018,brass,2,7)
      for(let y of [-.411,-.6,-.854])R(0,y,0,0,y+.071,0,.052,bronze,2,8)
      lathe(0,-1.254,0,[[0,0],[.173,.036],[.331,.122],[.381,.259],[.403,.301],[0,.304]],cream,5,16)
      R(0,-.961,0,0,-.909,0,.407,bronze,2,16)
      sphere(0,-1.272,0,.099,.059,.097,brass,2)
      for(let s of S)for(let t of S){
         let X=.334*s,Y=-.981,Z=.16*t
         for(let j=1;j<=4;j++){
            const a=j/4,x=(.331+.469*a)*s,y=-.984+.266*a,z=t*(.16+.37*a*a)
            R(X,Y,Z,x,y,z,.016,brass,2,5)
            X=x;Y=y;Z=z
         }
         R(X,Y,Z,X,Y+.131,Z,.058,bronze,2,6)
         sphere(X,Y-.105,Z,.157,.148,.157,0xffe6b9,5)
      }
   })
   const flowers=[]
   for(let j=0;j<15;j++){
      const x=-35.858+j*1.486,z=x< -26.92?-53.698:-51.26
      if(x> -15.039)continue
      flowers.push([x,1.407,z,1.8*j])
   }
   instances('Bryant Grill · reflected bud vases',flowers,({R,sphere})=>{
      R(0,0,0,0,.169,0,.054,0x79552a,15,7,.068)
      for(let s of S){
         R(0,.137,0,s*.057,.31,0,.004,leaf,20,4)
         sphere(.056*s,.304,0,.061,.065,.049,s<0?white:blush,6)
      }
   })
}
function bar({D:d,U:u}){
   // A picture light grazes the park scene between the two dark mirrors.
   // The shallow projecting cases leave the South Garden exit clear.
   d.G(-42.992,0,-47.209,PI,()=>{
      const {B,R,panel}=d
      B(0,2.537,0,7.371,4.402,.097,0x683521,17)
      for(const s of S){
         const x=s*2.789
         B(x,2.542,.048,1.521,3.316,.088,walnut,16)
         B(x,2.56,.097,1.409,3.226,.036,brass,2)
         B(x,2.561,.122,1.348,3.165,.029,0x6c5143,8)
         for(const j of [-1,0,1])B(x,2.523+j*.797,.143,1.407,.017,.023,bronze,2)
         B(x,2.56,.152,.022,3.236,.029,brass,2)
         for(const i of [-1,1])B(x+i*.806,2.56,.063,.057,4.16,.098,oak,16)
      }
      B(0,2.647,.063,3.842,2.036,.106,walnut,16)
      B(0,2.651,.139,3.782,1.961,.091,brass,2)
      B(0,2.649,.197,3.684,1.863,.054,ivory,4)
      panel(0,2.648,.241,3.582,1.762,[324,338,877,419,19])
      for(const x of [-1.085,1.085])R(x,3.614,.216,x,3.696,.416,.018,bronze,2,6)
      B(0,3.721,.42,2.863,.089,.112,bronze,2)
      B(0,3.673,.408,2.791,.016,.088,lamp,5)
      B(0,.915,.13,7.348,.081,.229,oak,16)
      B(0,.85,.118,7.306,.047,.176,brass,2)
      B(0,4.368,.141,7.394,.083,.277,oak,16)
      B(0,4.471,.149,7.144,.051,.097,cream,5)
      for(let j=0;j<19;j++)B(.389*(j-9),.607,.086,.048,.438,.072,0x8f5639,16)
   })
   const ground=[-41.114,-54.652,5.527,floor,-1]
   const garden=[-43.755,-54.824,6.474,roof,1]
   for(let [x,z,l,y,s]of [ground,garden]){
      const kit=s>0?u:d
      const {G,B,R,panel,instances}=kit
      const spirits=[],bottles=[],labels=[]
      G(x,y,z,s*Q,()=>{
         const f=s<0?.855:1.32,b=s<0?-1.225:-1.247
         B(0,.514,f,l,1.027,.533,walnut,17)
         B(0,1.088,f+.054,l+.149,.126,.68,0x6c4933,8)
         B(0,1.018,f+.347,l+.071,.034,.071,brass,2)
         B(0,.107,f+.293,l+.027,.093,.059,brass,2)
         B(0,.93,f+.286,l,.026,.072,lamp,5)
         for(let j=0;j<20;j++)B((j-9.5)*l/20,.522,f+.289,.032,.763,.042,bronze,2)
         R(-l*.5,.243,f+.52,l*.5,.243,f+.52,.025,bronze,2,8)
         for(let j=0;j<7;j++){
            const a=(j-3)*l/6
            R(a,.24,f+.281,a,.241,f+.518,.022,brass,2,6)
         }
         for(let t of S){
            B(t*(l*.5-.13),.491,0,.357,1.006,f-b+.186,walnut,17)
            B(t*(l*.5-.133),1.077,0,.491,.131,f-b+.191,0x8d6544,8)
            B(t*(l*.5-.122),2.008,b+.086,.146,3.898,.157,bronze,2)
         }
         B(0,.515,b,l,.986,.346,walnut,17)
         B(0,1.019,b+.044,l,.101,.618,0x875843,8)
         B(0,2.181,b-.132,l,2.229,.137,s<0?0x946448:pine,s<0?9:10)
         B(0,3.53,b-.062,l+.121,.319,.367,pine)
         panel(0,3.535,b+.132,2.476,.301,barTag)
         for(let j=0;j<4;j++){
            const Y=1.114+j*.473
            B(0,Y,b+.094,l-.197,.055,.321,bronze,2)
            B(0,Y-.033,b+.23,l-.302,.029,.037,cream,5)
            for(let i=0;i<23;i++){
               if((19*i+7*j)%11===7)continue
               const u=(i-11)*(l-.984)/23
               const W=.92+.114*sin(i*7+j),H=.877+.176*cos(3.57*i+.79*j)
               const C=[0x6d3512,0x284431,0x26322d,0x77493a,0xbc8944,0x679597][(i+j*2)%6]
               bottles.push([u,Y+.031,b+.119,0,W,H,W,C])
               labels.push([u,Y+.177*H,b+.187,0,W,H,W])
            }
         }
         for(let j=0;j<5;j++){
            const a=(j-2)*.943
            B(a,1.155,f+.017,.369,.013,.462,0x2c2822)
            for(let i=0;i<2;i++)spirits.push([a-.091+i*.18,1.161,f-.083,0])
         }
         instances('Bryant Grill · '+(s<0?'cocktail bottles':'roof bottles'),bottles,({lathe})=>{
            lathe(0,0,0,[[.055,0],[.061,.017],[.063,.213],[.044,.253],[.023,.267],[.019,.341],[.022,.357],[.011,.364]],white,8,7)
         })
         instances('Bryant Grill · sleeve labels',labels,({panel})=>panel(0,0,0,.089,.116,bottleTag))
         instances('Bryant Grill · bar glasses',spirits,({lathe})=>lathe(0,0,0,[[.042,0],[.043,.016],[.037,.022],[.04,.124],[.044,.129],[.039,.139]],0xb0b7ac,15,9))
      })
   }
}


function linenDrop({F,R},r,y,low,col){
   // A scalloped hem follows the drape around the table.
   const n=48
   const row=(j,t)=>{
      const a=tau*j/n,w=r+t*(.042+.029*cos(a*14)+.033*sin(a*7))
      return [w*sin(a),y-t*(y-low+.028*cos(a*4)),w*cos(a)]
   }
   for(let i=0;i<n;i++){
      F(row(i,0),row(i+1,0),row(i+1,.183),row(i,.183),col,4)
      F(row(i,.183),row(i+1,.183),row(i+1,1),row(i,1),col,4)
   }
   R(0,y-.02,0,0,y,0,r,col,4,24)
}
function dinner({D:d}){
   const {instances}=d
   instances('Bryant Grill · draped linen',tables.map(([x,z])=>[x,floor,z,0]),kit=>{
      const {R,B,lathe,sphere}=kit
      linenDrop(kit,.691,.769,.139,linen)
      R(0,0,0,0,.013,0,.27,black,7,10)
      R(0,.011,0,0,.677,0,.053,bronze,7,8)
      lathe(0,.768,0,[[.058,0],[.079,.046],[.071,.144],[.042,.197],[.046,.222],[.041,.226]],0xbeaf8f,15,14)
      // Low votive lights and small table numbers.
      for(let s of S){
         R(.212*s,.77,.069,.212*s,.873,.069,.038,cream,8,8)
         sphere(.212*s,.882,.069,.014,.032,.013,warm,5)
      }
      B(.182,.843,-.143,.112,.141,.026,ivory,4,.213,.093)
      B(.192,.891,-.124,.084,.008,.012,brass,2,.213)
   })
   instances('Bryant Grill · upholstered dining chairs',chairs,({B,R,F})=>{
      for(let s of S)for(let t of S){
         R(s*.2,.016,t*.192,s*.181,.444,t*.172,.018,black,7,6,.023)
         R(s*.198,.001,t*.192,s*.198,.025,t*.192,.024,gilt,2,6)
      }
      B(0,.397,0,.439,.067,.416,walnut,16)
      B(0,.444,.014,.472,.073,.441,red,3)
      B(0,.705,-.212,.446,.483,.067,red,3,0,-.124)
      B(0,.693,-.168,.397,.412,.044,0xb4295d,3,0,-.129)
      for(let s of S){
         R(s*.218,.424,-.179,s*.218,.946,-.244,.022,plum,3,7)
         R(s*.212,.477,-.186,s*.212,.477,.211,.011,0xcf4276,3,5)
      }
      R(-.205,.925,-.228,.205,.925,-.228,.022,red,3,6)
   })
   instances('Bryant Grill · place settings',covers,({B,R,lathe,F})=>{
      lathe(0,.771,0,[[0,0],[.059,0],[.143,.019],[.143,.023],[.087,.014],[0,.013]],ivory,8,14)
      R(0,.791,0,0,.794,0,.13,brass,2,13)
      R(0,.793,0,0,.798,0,.123,white,8,13)
      B(0,.809,-.014,.091,.022,.217,cloth,4,.132)
      B(.01,.821,.044,.104,.009,.049,gilt,2,.132)
      for(let s of S){
         R(.177*s,.778,-.11,.177*s,.778,.046,.008,tin,2,5)
         B(s*.177,.779,.078,.017,.009,.07,steel,2)
      }
      lathe(.105,.773,.13,[[0,0],[.04,.005],[.007,.011],[.005,.077],[.038,.087],[.041,.132],[.033,.165],[.027,.167]],0xd2dbd9,15,8)
      R(-.133,.771,.124,-.133,.879,.124,.033,0xb2b5b1,15,7,.037)
   })
   instances('Bryant Grill · orchid sprays',tables.map(([x,z],i)=>[x,floor,z,.773*i]),({R,F,sphere})=>{
      for(let s of S){
         const h=s>0?1.564:1.418
         R(0,.883,0,s*.073,h-.12,.016,.004,leaf,20,5)
         R(s*.073,h-.12,.016,s*.216,h,.053,.005,ivy,20,5,.003)
         for(let j=0;j<4;j++){
            const x=s*(.101+j*.041),y=h-.09+j*.03,z=.038+.053*sin(j*4.34)
            for(let k=0;k<5;k++){
               const a=tau*k/5
               const pt=(b,r,Z)=>[x+r*cos(b),y+r*sin(b),z+Z]
               F(pt(a,.0,0),pt(a-.62,.043,.023),pt(a,.076,.017),pt(a+.62,.043,.023),j%2?white:blush,6)
            }
         }
         F([0,.94,0],[s*.033,1.084,.048],[s*.204,1.043,.111],[s*.122,.995,.097],leaf,20)
      }
   })
}
function ceremony({U:u}){
   const {B,R,F,G,instances}=u
   // Clear pale runner between two banks of gold cane chairs.
   B(-22.791,roof+.017,-55.357,8.984,.019,1.416,0xeadecc,4)
   for(let s of S)B(-22.792,roof+.033,-55.357+.66*s,8.943,.009,.026,gilt,2)
   instances('Bryant Grill · cane chairs',guests,({B,R,F})=>{
      for(let s of S)for(let t of S){
         R(s*.208,0,t*.217,s*.186,.47,t*.179,.016,brass,22,6,.022)
         if(s>0)R(s*.202,.151,t*.202,-s*.202,.151,t*.201,.009,gilt,22,5)
      }
      B(0,.429,0,.418,.06,.43,brass,22)
      B(0,.467,0,.423,.057,.428,ivory,4)
      for(let s of S)R(s*.197,.432,-.191,s*.203,.759,-.237,.017,gilt,22,6)
      const point=(a,r)=>[r*cos(a),.738+r*1.103*sin(a),-.237-.029*sin(a)]
      for(let i=0;i<16;i++) {
         const a=tau*i/16,b=a+tau/16
         F(point(a,.194),point(b,.194),point(b,.225),point(a,.225),brass,22)
         F(point(a,.183),point(b,.183),point(b,.194),point(a,.194),gilt,22)
         F(point(a,.183),point(b,.183),[0,.738,-.237],null,0xdbbb84,21)
      }
   })
   const low=[]
   for(let i=0;i<6;i++){
      const X=-20.242-i*.961
      for(let s of S)low.push([X,roof,-55.357+.82*s,.174*i])
   }
   instances('Bryant Grill · aisle votives',low,({lathe,R})=>{
      lathe(0,0,0,[[.072,0],[.084,.019],[.084,.251],[.08,.261]],0xcdbb94,15,8)
      R(0,.018,0,0,.219,0,.068,white,4,8)
      R(0,.215,0,0,.277,0,.026,cream,5,7,.006)
      R(0,.231,0,0,.244,0,.087,brass,2,8)
   })
   // Open garden chuppah with silk drapes, twined leafy garlands and
   // ivory roses. The event aisle remains walkable from the bar.
   const x=-18.027,z=-55.357
   for(let s of S)for(let t of S){
      const X=x+s*1.071,Z=z+t*1.974
      B(X,roof+.096,Z,.272,.192,.262,brass,2)
      R(X,roof+.101,Z,X,roof+3.087,Z,.066,gilt,2,9)
      B(X,roof+1.846,Z,.17,2.331,.188,ivory,11)
      B(X,roof+1.066,Z,.181,.132,.194,brass,2)
      B(X,roof+.562,Z,.257,.967,.283,linen,11)
      for(let j=0;j<7;j++){
         const a=j/7,b=(j+1)/7,Y=roof+1.181
         const e=(w,v)=>[X-s*w*.343,Y+1.657*w,Z+t*(.149*sin(4.71*w)+v*(.143+.247*w))]
         F(e(a,0),e(a,1),e(b,1),e(b,0),white,11)
      }
   }
   for(let s of S){
      R(x+s*1.071,roof+3.013,z-2.21,x+s*1.071,roof+3.013,z+2.21,.062,bronze,2)
      R(x+1.16,roof+3.003,z+s*1.974,x-1.16,roof+3.003,z+s*1.974,.066,brass,2)
   }
   for(let i=0;i<12;i++){
      const a=i/12,b=(i+1)/12
      const A=(t,j)=>[x+(t-.5)*2.333,roof+2.976-.342*sin(t*PI)+.033*sin(j*7.84),z+j]
      for(let j=0;j<5;j++){
         const u=-2.077+j*.824
         F(A(a,u),A(b,u),A(b,u+.821),A(a,u+.821),ivory,11)
      }
   }
   const spray=[]
   for(let i=0;i<42;i++)spray.push([x-1.13,roof+2.974+.123*sin(i*.4),z+(i-20.5)*.104,.671*i,.819+.261*sin(i*2.1)])
   for(let s of S){
      for(let i=0;i<24;i++)spray.push([x-1.137,roof+.2+i*.114,z+1.978*s,.64*i,1+.262*sin(i*2.69)])
      for(let i=0;i<20;i++)spray.push([x+(i-9.5)*.119,roof+2.964+.073*sin(i*.71),z+1.984*s,.811*i])
   }
   botanical(u,spray,true)
}


function botanical(kit,poses,light){
   kit.instances('Bryant Grill · '+(light?'floral arch':'ivy over the promenade'),poses,({F,R})=>{
      for(let j=0;j<(light?7:10);j++){
         const a=2.39996*j,s=sin(a),c=cos(a),y=.166*sin(j*.813)
         const point=(u,v,h)=>[(u*c-v*s),y+h,u*s+v*c]
         F([0,0,0],point(.164,-.064,.044),point(.241,0,.029),point(.135,.076,0),j%3?ivy:leaf,20)
         F(point(.164,-.061,.041),point(.19,0,.062),point(.238,0,.039),null,sage,20)
      }
      if(light)for(let j=0;j<3;j++){
         const a=j*tau/3,x=.146*cos(a),z=.146*sin(a),y=j===0?-.072:.018
         for(let k=0;k<7;k++){
            const b=k*2.4
            const point=(u,v,w)=>[x+u*cos(b)+v*sin(b),y+w,z+u*sin(b)-v*cos(b)]
            F(point(0,0,0),point(.044,.039,.021),point(.068,0,.054),point(.047,-.044,.031),k%2?white:ivory,6)
         }
         F([x,y+.051,z],[x+.025,y+.079,z+.016],[x+.051,y+.06,z],[x+.033,y+.061,z-.023],cream,6)
      }
   })
}
function trellis({H:h,U:u,eco,sprig}){
   const {B,R,sphere,F}=h,plants=[]
   const vine=(x,z,t,i)=>{
      let prev
      for(let j=0;j<11;j++){
         const y=5.753-j*.477,X=x+.19*cos(j*.741+i)+.041*sin(i+j)
         const Z=z+.093*sin(j*1.418)
         if(prev)R(...prev,X,y,Z,j<4?.026:.04,0x3b3223,16,5)
         if(j%2===0&&sprig)sprig(X,y-.195,Z,1.807+j*.023,.988,j*7+i,t)
         plants.push([X,y,Z,j*2.441,.907+.293*sin(j+i)])
         if(!eco)plants.push([X+.213,y+.093,Z-.078,j*1.217,.789])
         prev=[X,y,Z]
      }
   }
   for(let i=0;i<11;i++){
      const x=-46.237+i*2.347
      if(abs(x-gate)<1.754)continue
      vine(x,west-.822,PI,i)
   }
   for(let i=0;i<5;i++)vine(south-.721,-59.557+i*1.876,Q,17+i)
   for(let i=0;i<4;i++)vine(-21.611+i*1.627,-59.747,PI,23+i)
   for(let [x,y,z]of [[-45.32,.231,west-.986],[-41.472,.162,west-.747]]){
      R(x,.002,z,x,.623,z,.331,0x413a2f,7,10,.432)
      R(x,.591,z,x,.716,z,.446,bronze,2,10,.447)
      for(let i=0;i<11;i++)plants.push([x+.272*sin(i*2.4),.692+.42*cos(i*.379),z+.274*cos(i*2.4),i*2.19])
   }
   for(let i=0;i<37;i++){
      const x=-45.91+i*.629,z=west-.476,y=4.268+.418*sin(i*1.685)
      plants.push([x,y,z,1.373*i,1.326])
      if(sprig&&abs(x-gate)>1.713)sprig(x,y+.119,z-.197,1.644,1.143,i+10,PI)
   }
   botanical(h,plants,false)
   const moss=[],flowers=[]
   for(let [l,r,z] of plan){
      const width=r-l,n=Math.ceil(width/1.713)
      for(let i=0;i<n;i++){
         const x=l+(i+.5)*width/n,w=width/n-.072
         B(x,roof+.247,z+.234,w,.442,.411,0x3d4b3e,16)
         B(x,roof+.476,z+.231,w+.063,.072,.456,0x435343,16)
         B(x,roof+.512,z+.242,w+.014,.06,.421,0x382f26)
         for(let j=0;j<4;j++){
            const X=x+w*(j-1.5)*.23
            moss.push([X,roof+.646+.074*cos(i+j),z+.141,(j+i)*1.642,1.421])
            for(let k=0;k<3;k++)flowers.push([X+k*.119-.179,roof+.71+.089*sin(7.129*i+j+k),z+.18*sin(i+k),
               (i+j+k)*1.212,1,1,1,[0xec6a91,0xdd3448,0xe5d3bb,0x9f2548][(i+j+k)%4]])
         }
      }
   }
   botanical(h,moss,false)
   h.instances('Bryant Grill · geranium troughs',flowers,({F})=>{
      for(let i=0;i<10;i++){
         const a=i*tau*.382,y=.056*sin(i*1.531)
         function p(x,d,h){return [x*sin(a)+d*cos(a),y+h,x*cos(a)-d*sin(a)]}
         F(p(.022,0,-.046),p(.061,-.037,.002),p(.096,.011,.028),p(.05,.041,.019),white,6)
      }
   })
}
function rooftop({U:u,H:h,near}){
   const {B,R,instances}=u
   // Open railings around the stepped perimeter. Their top tubes are
   // continuous and visible from the lawn through the planter pockets.
   function handrail(a,b,c,d){
      const n=Math.ceil(hypot(a-c,b-d)/.613)
      h.R(a,roof+1.099,b,c,roof+1.099,d,.036,pine,7,9)
      h.R(a,roof+.676,b,c,roof+.676,d,.019,bronze,2,7)
      for(let i=0;i<=n;i++){
         const x=a+(c-a)*i/n,z=b+(d-b)*i/n
         h.B(x,roof+.551,z,.047,1.109,.046,pine)
      }
   }
   for(let [x,u,z]of plan)handrail(x+.04,z+.097,u-.027,z+.097)
   handrail(-22.103,west+.171,-22.103,-58.981)
   handrail(-16.297,-58.902,-16.297,-55.766)
   handrail(south+.117,west+.021,south+.117,east-.075)
   handrail(south+.127,east-.111,-36.521,east-.111)
   handrail(north-.146,-55.672,north-.146,-51.117)
   if(!near)return
   for(let j=0;j<21;j++){
      const x=-35.996+j*1.121
      B(x,roof+1.301,-51.684,1.073,2.619,.155,0x424d3c,16)
      B(x,roof+2.372,-51.786,.812,.123,.161,iron,7)
      if(j%2===1)B(x,roof+2.346,-51.868,.653,.049,.048,lamp,5)
      if(j%3===0)B(x,roof+1.194,-51.795,.055,2.365,.089,bronze,2)
   }
   B(-34.973,roof+1.167,-51.824,1.73,2.323,.171,0x655947,16)
   B(-34.991,roof+1.158,-51.935,.057,2.252,.072,brass,2)
   const linen=cocktail.map(([x,z],i)=>[x,roof,z,1.479*i])
   instances('Bryant Grill · white cocktail linen',linen,kit=>{
      linenDrop(kit,.418,1.074,.09,ivory)
      const {R,B,lathe,sphere}=kit
      R(0,0,0,0,.026,0,.281,black,7)
      lathe(0,1.076,0,[[0,0],[.071,.021],[.071,.122],[.041,.184]],bronze,15,10)
      for(let i=0;i<7;i++){
         const a=i*tau/7
         sphere(.106*sin(a),1.277+.031*sin(3*a),.103*cos(a),.059,.063,.046,i%2?white:blush,6)
      }
      for(let s of S){
         R(s*.222,1.077,.107,s*.222,1.193,.107,.037,cream,8,8)
         R(s*.222,1.19,.107,s*.222,1.236,.107,.012,white,5,7,.002)
         lathe(s*.18,1.074,-.181,[[.03,.008],[.005,.018],[.005,.089],[.032,.123],[.032,.206],[.031,.208]],0xb5ada2,15,7)
      }
   })
   const strings=[],supports=[[-46.349,-60.217],[-37.046,-60.217],[-27.357,-60.217],[-19.187,-58.714],[-14.013,-55.474]]
   for(let [x,z]of supports)h.R(x,roof+.066,z,x,roof+3.284,z,.027,iron,7)
   const bulbs=(a,b)=>{
      const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.503)
      let prev
      for(let j=0;j<=n;j++){
         const t=j/n,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]),y=roof+3.222-.363*sin(PI*t)
         if(prev)R(...prev,x,y,z,.009,black,7,4)
         if(j>0&&j<n)strings.push([x,y,z,0])
         prev=[x,y,z]
      }
   }
   for(let i=0;i<supports.length-1;i++)bulbs(supports[i],supports[i+1])
   for(let i=0;i<3;i++){
      let pt=i===0?[-39.211,-49.812]:[supports[i][0]+2.168,-51.927]
      bulbs(supports[i],pt);bulbs(pt,supports[i+1])
      h.R(pt[0],roof+2.44,pt[1],pt[0],roof+3.331,pt[1],.022,black,7)
   }
   instances('Bryant Grill · garden festoons',strings,({R,sphere})=>{
      R(0,0,0,0,-.071,0,.017,iron,7,5)
      sphere(0,-.102,0,.043,.057,.043,cream,5)
   })
}


const zones=new WeakMap()
function prepare(group,eye,site,active){
   let memo=zones.get(group)
   if(!memo){
      memo={parts:[],mode:-1}
      for(let o of group.children){
         const kind=o.material?.userData?.bryantDining
         if(kind)memo.parts.push([o,1<<(kind-1)])
      }
      zones.set(group,memo)
   }
   if(!memo.parts.length)return
   let mode=0
   if(active){
      const [x,z]=site.toLocal(eye.x,eye.z),y=eye.y-site.Y
      const close=x> -93&&x<28&&z> -121&&z< -38
      const meal=close&&y<8.94
      const terrace=y>5.21&&y<88||close
      mode=1+(meal?2:0)+(terrace?4:0)
   }
   if(memo.mode===mode)return
   memo.mode=mode
   for(let [o,flag]of memo.parts)o.visible=!!(mode&flag)
}
function build(k,tools,lod){
   const {T}=k,near=lod===0,distant=lod===2,phase=k.phases
   const set=k.shared.bryantDining||={}
   set.inv||=k.frame().clone().invert()
   if(near&&!set.art)phase(function grillLettering(){paint(k,set)})
   phase(function diningStructure(){
      const G=new T.PlaneGeometry(),M=new T.Matrix4(),V=new T.Vector3()
      const glazing=near&&finish(k,null,set,1,null,true)
      const pane=(x,y,z,w,h,a=0)=>{
         if(!near)return
         k.add(G,glazing,M.makeRotationY(a).scale(V.set(w,h,1)).setPosition(x,y,z))
      }
      const kit=id=>window.PlazaLobby.kit(k,null,set,id,near?set.art:null,finish)
      const H=kit(1),D=near?kit(2):H,U=near?kit(3):H
      const args={H,D,U,near,distant,k,eco:k.eco,pane,sprig:tools.sprig}
      body(args)
      if(distant)return
      phase(function grillWindows(){windows(args);door(args)},function upperGarden(){rooftop(args)})
      if(near)phase(
         function grillStairs(){stairs(args)},
         function muralRoom(){room(args)},
         function frontAndRoofBars(){bar(args)},
         function dinnerService(){dinner(args)},
         function roofCeremony(){ceremony(args)},
         function plantedTrellis(){trellis(args)})
   })
}
window.BryantDining={build,walk,block,prepare,gate,main,deck,people,aisles,guests,step,edge,flight}
})()
