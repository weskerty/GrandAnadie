// Lexington and East 42nd Street. This is the existing bronze glass hotel,
// before any work on 175 Park Avenue. Its entrances, grade and restaurant
// use the Grand Central frame in libraryEast.js. See research/hyatt.md.
;(()=>{
'use strict'
const {cos,sin,abs,min,max,hypot,atan2,PI,floor,round}=Math,Q=PI/2,tau=PI*2,S=[-1,1]
const center=103.755,A=.06274657314,C=cos(A),D=sin(A),X=-83.56285855+center*C,Z=-3912.32478862-center*D
const world=(x,z)=>[X+C*x+D*z,Z-D*x+C*z]
const ink=0x161716,iron=0x323332,slate=0x464a49,tin=0x95918a,nickel=0xcac8c0,white=0xf4f2ec,
   honey=0xd6a565,bronze=0x735a3b,brass=0x9a7c52,blue=0x303c41,marble=0xc9bdab,granite=0x706557,
   stone=0xaaa396,green=0x245842,leaf=0x61703f,black=0x0c0e10,light=0xffe4ab,sun=0xfff1ce
const west=-41.255,east=41.245,lower=17.061,main=20.756,upper=23.329
const casings=[-13.316,13.316],sideDoors=[-4.38,0,4.38]
function open(x){return abs(x)<1.072||abs(abs(x)-4.38)<.807}
function init(p,k,b,u,v){
   const x0=u-center
   const lobby=window.HyattLobby
   if(lobby){
      p.ignoreBins=['1035383']
      lobby.init(k)
   }
   function walk(x,z,y){
      if(!lobby||x< -27.782||x>27.756||z<20.735||z>63.587)return null
      if(z>60.842&&y<upper+.72)return null
      return lobby.walk(x,z,y)
   }
   function block(x,z,y){
      if(z< -3.3||z>64.12||x<west-.796||x>east+.93)return false
      if(lobby&&y>upper+.72&&z>53.402&&z<62.95&&abs(x)<27.42)return lobby.block(x,z,y)
      if(z>59.871&&z<62.181&&x> -25.214&&x< -19.718)return true
      if(abs(z-62.879)<.317&&casings.some(q=>abs(x-q)<.317))return true
      if(abs(z-60.712)<.462&&[6.995,9.511,-6.995,-9.511].some(q=>abs(x-q)<.488))return true
      if(!lobby||x<west-.113||x>east+.138||z< -3.031||z>60.162)return false
      if(z>59.147)return !open(x)
      if(z<18.861||abs(x)>27.84)return true
      return lobby.block(x,z,y)
   }
   p.walk=(x,z,h)=>walk(x+x0,z+v,h)
   p.block=(x,z,h)=>block(x+x0,z+v,h)
   p.address=(x,z,h)=>{
      x+=x0;z+=v
      if(lobby&&z>20.742&&z<(h>upper+.72?62.86:60.237)&&abs(x)<27.751){
         if(h>upper+1&&z>51.167)return 'New York Central'
         return h<main+.47?'Hyatt · East 42nd Street':'Hyatt · Atrium Lobby'
      }
      return z< -3.1?'Graybar Building':'Lexington Avenue'
   }
   api.du=-x0;api.dv=-v
}
const active=new WeakMap()
function prepare(group,eye){
   let rec=active.get(group)
   if(!rec){
      rec={detail:[],lounge:[],mode:-1}
      for(const m of group.children){
         const tag=m.material?.userData?.hyatt
         if(tag===2)rec.detail.push(m)
         if(tag===3)rec.lounge.push(m)
      }
      active.set(group,rec)
   }
   const x=(eye.x-X)*C-(eye.z-Z)*D,z=(eye.z-Z)*C+(eye.x-X)*D
   const mode=eye.y>39.1||z<4.1||abs(x)>61?0:z<63.192&&abs(x)<31.334?2:1
   if(mode===rec.mode)return
   rec.mode=mode
   for(const m of rec.detail)m.visible=mode!==0
   for(const m of rec.lounge)m.visible=mode===2
}
function build(k,near){
   const set=k.shared.chryslerStreet||={},phase=k.phases
   const {T}=k,b={x:X,z:Z,ry:A}
   set.inv||=new T.Matrix4().makeRotationY(A).setPosition(X,0,Z).invert()
   const glass=clear(k,set),geo=new T.PlaneGeometry(),m=new T.Matrix4(),v=new T.Vector3()
   function pane(x,y,z,w,h,a=0,tilt=0){
      k.add(geo,glass,m.makeRotationFromEuler(new T.Euler(tilt,a,0,'YXZ')).scale(v.set(w,h,1)).setPosition(x,y,z))
   }
   const ground=(x,z)=>k.height?.(...world(x,z))||0
   k.group(center,0,0,0,()=>{
      if(!set.art)phase(function avenueArt(){
         if(set.art)return
         const art=lettering(k)
         let privateArt=true
         k.onStageCancel?.(()=>{if(privateArt)art.dispose()})
         phase(function labels(){
            privateArt=false
            if(set.art)return art.dispose()
            set.art=art
            k.prepare?.queueTexture?.(art)
         })
      })
      phase(function bronzeBase(){
         const H=window.PlazaLobby.kit(k,b,set,1,set.art,finish)
         const d={H,set,k,b,phase,pane,ground,near,open:near&&!!window.HyattLobby}
         approach(d)
         phase(function corner(){banners(d)},function lexington(){passage(d)},
            function westernCourt(){cabDoor(d)},function centralAtrium(){cantilever(d)})
         if(near&&window.HyattLobby)phase(function hotelInterior(){window.HyattLobby.build(d)})
      })
   })
}


// The metal spandrels and dark bronze glazing form one continuous grid, with
// a narrow horizontal rail between the two panes of every hotel floor.
function curtain(k){
   const set=k.shared.chryslerStreet||={}
   if(set.wall)return set.wall
   const T=k.T,m=new T.MeshBasicMaterial({side:T.DoubleSide})
   Object.assign(m.userData,{localOrigin:true,noShadow:true})
   m.customProgramCacheKey=()=>k.eco||!k.roofField?.tex?'GrandHyatt-tower-1':'GrandHyatt-mirror-1'
   m.onBeforeCompile=s=>{
      const h='varying vec3 hcP,hcN;\n'
      s.vertexShader=h+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         hcP=(modelMatrix*vec4(position,1.)).xyz;hcN=mat3(modelMatrix)*normal;
      `)
      s.fragmentShader=h+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 n=normalize(hcN)*(gl_FrontFacing?1.:-1.);
         vec3 ray=normalize(hcP-cameraPosition);
         vec3 side=vec3(n.z,0.,-n.x),dir=reflect(ray,n);
         float facing=max(.057,dot(n,dir));
         vec2 st=vec2(dot(side,hcP-vec3(19.988,0.,-3918.833))/1.533,(hcP.y-21.431)/1.591);
         vec2 id=floor(st),u=fract(st)-.5,edge=.5-abs(u);
         vec3 hashC=fract(id.xyx*vec3(.08917,.10152,.09446));
         hashC+=dot(hashC,hashC.yzx+17.6);
         float variation=fract((hashC.x+hashC.y)*hashC.z);
         vec2 pix=clamp(fwidth(st),.0004,.25);
         vec2 uv=vec2(dot(side,dir),dir.y)/facing;
         uv+=.0046*sin(u*6.283)+.0048*(variation-.5);
         vec2 distant=vec2(dot(side,hcP),hcP.y)+uv*28.54;
         vec2 pane=abs(fract(distant/vec2(2.793,3.597))-.5);
         vec2 aa=clamp(fwidth(distant)*.18,.002,.34);
         vec2 mask=smoothstep(vec2(.284)-aa,vec2(.334)+aa,pane);
         float roof=54.+37.*sin(floor(distant.x/54.)*2.91);
         vec3 sky=mix(vec3(1.554,1.647,1.633),vec3(.467,.731,1.119),smoothstep(.04,.813,dir.y));
         vec3 base=mix(vec3(.084,.106,.118),vec3(.554,.492,.421),max(mask.x,mask.y));
         base=mix(base,sky,smoothstep(roof-.67,roof+.31,distant.y));
         #ifdef CITY_LOCAL_GLASS
            base=mirrorVista(hcP,n,uv,base,sky,.95);
         #endif
         float shade=1.-smoothstep(.114,.192,abs(fract(st.y*.5)-.883));
         vec3 bronze=base*vec3(.971,.851,.643)*(.561+.331*pow(1.-facing,2.));
         bronze*=.874+.121*variation-.058*shade;
         bronze+=vec3(.045,.036,.018)*(.367+.633*variation);
         vec2 trim=smoothstep(vec2(.012,.009)-pix*.52,vec2(.026,.022)+pix*.52,edge);
         vec2 seam=smoothstep(vec2(.011,.008)-pix,vec2(.015,.011)+pix,edge);
         vec3 metal=mix(vec3(.021,.018,.013),vec3(.136,.133,.099),seam.x*seam.y);
         outgoingLight=mix(metal,bronze,trim.x*trim.y);
         #include <opaque_fragment>
      `)
      window.CityLocalGlass?.(k,s,true)
   }
   return set.wall=m
}

const head='uniform mat4 hyFrame; uniform float hyTime; varying vec3 hyP,hyN; varying float hyId;\n'
const vertex=`
   #include <begin_vertex>
   mat4 hyT=hyFrame*modelMatrix;
   #ifdef USE_INSTANCING
      hyT=hyT*instanceMatrix;
   #endif
   hyP=(hyT*vec4(position,1.)).xyz;hyN=mat3(hyT)*normal;
   #ifdef USE_MAP
      hyId=color.r;
   #else
      hyId=uv.x;
      if(hyId>17.5&&hyId<21.5){
         float dx=(fract(hyTime*1.762425)-.5)*.3175;
         dx*=mod(hyId,2.)>.5?1.:-1.;
         vec3 movement=vec3(dx,-dx*.58188976,0.);
         transformed+=movement*mat3(hyT);
         hyP+=movement;
      }
   #endif
`
const common=`
   float hyRand(vec2 p){
      vec3 u=fract(p.xyx*vec3(.0971,.11638,.0988));u+=dot(u,u.yzx+17.114);
      return fract((u.x+u.z)*u.y);
   }
   float hyNoise(vec2 p){
      vec2 f=fract(p),q=floor(p);f=f*f*(3.-2.*f);
      return mix(mix(hyRand(q),hyRand(q+vec2(1,0)),f.x),mix(hyRand(q+vec2(0,1)),hyRand(q+1.),f.x),f.y);
   }
   float hyLine(float t){return abs(fract(t+.5)-.5);}
   float hyBeam(float r,float s){r/=s;return 1./(1.+r*r);}
   float hyRect(vec2 p,vec2 b){
      vec2 t=abs(p)-b;
      return length(max(vec2(0.),t))+min(max(t.x,t.y),0.);
   }
   vec3 hyRoad(vec3 p,vec3 r,float rough){
      vec3 q=p+r*31.14/max(.186,max(abs(r.x),abs(r.z)));
      vec2 v=vec2((q.x+q.z)/2.516,q.y/3.417);
      vec2 m=smoothstep(vec2(.176)-rough,vec2(.205)+rough,abs(fract(v)-.5));
      vec3 bldg=mix(vec3(.084,.118,.142),vec3(.431,.392,.328),max(m.x,m.y));
      bldg*=.657+.427*hyRand(floor(v));
      vec3 sky=mix(vec3(1.181,1.376,1.791),vec3(.352,.598,.989),smoothstep(.14,.77,r.y));
      vec3 result=mix(bldg,sky,smoothstep(.18,.494,r.y));
      return mix(vec3(.13,.121,.107),result,smoothstep(13.3,16.8,q.y));
   }
   vec3 hyRoom(vec3 p,vec3 r,float rough){
      vec3 dir=sign(r)*max(abs(r),vec3(.00021))+vec3(.00001);
      // The lower escalator, dining wing and entrance extend past the
      // main room. Keep the probe origin inside the box in those bays.
      vec3 lo=min(p-.38,vec3(-25.78,20.721,25.39));
      vec3 hi=max(p+.38,vec3(25.77,32.737,51.68));
      vec3 t=(mix(lo,hi,step(vec3(0.),r))-p)/dir;
      float h=min(t.x,min(t.y,t.z));
      vec3 q=p+r*h;
      vec3 base=vec3(.18,.143,.102);
      if(t.y<=min(t.x,t.z)){
         if(r.y>0.){
            vec2 line=vec2(hyLine(q.x/4.689),hyLine((q.z-24.52)/6.07));
            float beam=smoothstep(.048-rough,.083+rough,min(line.x,line.y));
            float spots=hyBeam(line.x-.117,.014+rough*.18)*hyBeam(line.y,.035+rough*.176);
            base=mix(vec3(.018,.017,.016),vec3(.597,.533,.459),beam)+vec3(3.481,2.863,1.135)*spots;
         }else base*=.681;
      }else if(t.z<t.x&&r.z<0.){
         float slab=hyLine(q.x/4.689);
         float stripe=hyBeam(hyLine(q.x/.226),.104+.231*rough);
         float glow=(1.-smoothstep(.139,.268,slab))*stripe;
         base=vec3(.053,.045,.036)+vec3(1.971,1.513,.794)*glow;
      }else{
         float rib=hyLine((q.z+.217)/1.17);
         vec3 tint=vec3(.093,.065,.042);
         base=mix(tint,vec3(.807,.636,.298),hyBeam(rib,.033+rough));
         if(q.z>51.62&&r.z>.312)base=hyRoad(p,r,rough)*.42;
      }
      return base;
   }
   vec3 hyShade(vec3 p,vec3 n,vec3 v,float f,vec3 tone){
      vec3 N=abs(n),r=reflect(-v,n);
      vec2 uv=N.y>.62?p.xz:vec2(N.x>N.z?p.z:p.x,p.y);
      float pixel=max(fwidth(uv.x),fwidth(uv.y));
      float micro=(hyRand(floor(uv*154.))-.5)*(1.-smoothstep(.17,.69,pixel*154.));
      float patina=hyNoise(uv*14.719)-.5;
      float fres=pow(1.-clamp(dot(n,v),0.,1.),3.);
      float led=hyBeam(hyLine(p.x/4.689),.127);
      float arc=hyBeam(p.z-29.13,3.531);
      float light=hyBeam(p.z-57.642,3.907);
      float floorGlow=hyBeam(p.y-20.788,.841);
      vec3 env=mix(vec3(.441,.349,.281),vec3(.718,.731,.752),light);
      env+=vec3(.341,.257,.171)*(led*.787+arc*.484);
      if(p.z>59.372||abs(p.x)>37.)env=mix(env,vec3(.677,.692,.762),.791);
      env*=.712+.233*n.y+.062*n.z-.079*n.x;
      vec3 result=tone*env;
      if(f<.5){
         result*=.987+.063*patina+.065*micro;
      }else if(f<1.5){
         float edge=min(hyLine(uv.x/1.537),hyLine(uv.y/.781));
         float wave=hyNoise(uv*.53);
         vec2 drift=vec2(uv.x*1.171,uv.y*3.754+sin(uv.x*4.68+wave*2.93));
         float vein=hyNoise(drift*.76+.329*hyNoise(uv*6.317));
         float line=hyBeam(vein-.533,.021+.29*pixel);
         result*=.737+.193*patina+.312*wave+.212*vein+.183*micro;
         result+=vec3(.048,.037,.024)*line;
         result*=1.-.337*hyBeam(edge,.0018+.407*pixel);
         vec3 ray=normalize(r+vec3(patina*.015,micro*.029,.0));
         vec3 reflection=p.z<54.?hyRoom(p,ray,.093):hyRoad(p,ray,.179);
         result+=reflection*(.071+.294*fres);
      }else if(f<3.5){
         float rough=f<2.5?.163:.042;
         float stroke=hyNoise(uv*vec2(3.641,108.457))-.5;
         stroke*=1.-smoothstep(.114,.64,pixel*103.);
         vec3 ray=normalize(r+rough*vec3(.632*micro,stroke,.321*patina));
         vec3 reflection=p.z>58.728||abs(p.x)>34.425?hyRoad(p,ray,rough):hyRoom(p,ray,rough);
         result*=.496+.163*stroke+.052*micro;
         float flare=hyBeam(ray.z-.183,.061+rough)+hyBeam(ray.y-.529,.057+rough);
         result+=tone*(.194+.277*flare+reflection*(.811+.59*fres));
      }else if(f<4.5){
         vec3 street=hyRoad(p,r,.038);
         #ifdef CITY_LOCAL_GLASS
            vec3 norm=normalize(n*mat3(hyFrame));
            vec3 eyeDir=normalize(r*mat3(hyFrame));
            vec3 pos=(p-hyFrame[3].xyz)*mat3(hyFrame);
            vec3 side=vec3(norm.z,0.,-norm.x);
            vec2 local=vec2(dot(side,eyeDir),eyeDir.y)/max(.078,dot(norm,eyeDir));
            if(abs(norm.y)<.25)street=mirrorVista(pos,norm,local,street,vec3(.719,.898,1.152),.839);
         #endif
         vec3 inside=vec3(.011,.013,.017)+.017*hyBeam(hyLine(p.y*.341),.134);
         result=inside+street*vec3(.517,.462,.354)*(.477+.324*fres);
      }else if(f<5.5)result=tone*(2.827+.163*patina);
      else if(f<6.5){
         float y=hyLine(p.y*.164);
         result=tone*(.489+.736*hyBeam(p.y-20.993,1.824)+.198*led+.136*y);
      }else if(f<7.5){
         float slat=hyLine(uv.x/.137);
         result*=.711+.347*slat+.115*micro+.171*patina;
         result+=vec3(.094,.08,.067)*hyBeam(slat,.117);
      }else if(f<8.5){
         float strip=hyLine((p.z+.73)/2.214);
         float border=hyLine((p.x+.11)/5.692);
         float panelBand=smoothstep(.11,.143,strip)*smoothstep(.18,.212,border);
         result*=.447+.681*panelBand+.074*micro+.062*patina;
         float dx=hyLine(p.x/4.689)*4.689;
         float dz=abs(p.z-37.245);
         float chair=hyRect(vec2(dx,dz-3.709),vec2(1.269,.447));
         float table=hyRect(vec2(dx,dz-2.26),vec2(.591,.348));
         float seat=abs(p.x)<16.428?min(chair,table):9.;
         result*=1.-.264*hyBeam(max(.0,seat),.145);
         float leg=min(abs(p.z-47.273),abs(p.z-29.621));
         result*=1.-.392*hyBeam(max(.0,min(leg,seat)),.52);
      }else if(f<9.5){
         float h=(p.y-17.297)*11.7;
         float wave=hyNoise(vec2(p.x*8.,h*.218+hyTime*2.311));
         float crest=mix(.139,hyBeam(hyLine(h),.114),1.-smoothstep(.23,.749,pixel*11.7));
         vec3 wet=hyRoom(p,normalize(r+.079*vec3(micro,wave-.5,patina)),.116);
         result=vec3(.011,.012,.018)+wet*(.099+.123*fres)+vec3(.106,.169,.279)*crest*(.483+.417*wave);
         result+=vec3(.069,.176,.424)*hyBeam(p.y-17.488,.363);
      }else if(f<10.5){
         vec3 q=vec3(p.x,p.y,p.z);
         float band=hyLine(q.y/.473);
         float swirl=hyNoise(vec2((q.x+q.z)*.784,q.y*2.356+.586*sin(q.x*2.937)+patina*.275));
         float vein=hyBeam(swirl-.362,.092);
         float aniso=.539+.467*n.y+.341*n.z+.281*n.x;
         float glow=hyBeam(p.y-21.677,1.846)+.617*hyBeam(p.y-24.31,1.236);
         result=tone*(.429+.173*glow-.291*vein+.163*swirl+.047*micro)*aniso;
         result+=vec3(.171,.118,.057)*hyBeam(p.y-25.547,1.626);
         result+=vec3(.046,.077,.085)*glow+vec3(.096,.116,.118)*fres;
         result*=1.-.34*hyBeam(band,.007+.66*pixel);
      }else if(f<11.5){
         result*=.908+.217*patina+.148*micro;
         result+=tone*(.184+.327*hyBeam(r.y-.381,.227))+.061*hyRoom(p,r,.192);
      }else if(f<12.5){
         result*=.831+.37*hyNoise(uv*vec2(3.343,36.114))+.082*micro;
         result+=hyRoom(p,r,.117)*(.064+.177*fres);
      }else if(f<13.5)result=tone*(1.118+.104*patina);
      else if(f<14.5)result=tone*vec3(.98,1.041,1.114)*(.853+.116*n.y);
      else if(f<15.5){
         vec3 reflection=hyRoom(p,normalize(r+vec3(.008*micro,.014*patina,0.)),.026);
         result=tone*.077+reflection*(.643+.327*fres);
      }else if(f<16.5){
         float tile=min(hyLine(uv.x/.378),hyLine(uv.y/.117));
         result*=.813+.183*patina-.322*hyBeam(tile,.011+.878*pixel);
      }else if(f<17.5){
         float edge=min(hyLine(uv.x/.149),hyLine(uv.y/.096));
         result*=.772+.122*micro-.199*hyBeam(edge,.022);
         result+=vec3(.26,.754,1.89)*hyBeam(hyLine(uv.x*1.782),.148);
      }else if(f<21.5){
         float rib=hyBeam(hyLine(uv.y*63.),.154);
         result*=.862+.334*rib*(1.-smoothstep(.15,.7,pixel*63.));
      }else{
         float sweep=hyNoise(uv*.817+.051*hyTime);
         vec3 reflection=hyRoom(p,normalize(r+vec3(.011*patina,.013*sweep,.007*micro)),.083);
         result=tone*.079+reflection*(.419+.453*fres)+vec3(.164,.242,.297)*hyBeam(sweep-.331,.139);
      }
      return result;
   }
`
function mat(k,set,id,map,pane){
   const key=pane?'glazing':'room'+id+(map?'Label':'')
   if(set[key])return set[key]
   const T=k.T,m=new T.MeshBasicMaterial({side:T.DoubleSide,map:map||null,alphaTest:map?.29:0,vertexColors:!pane,transparent:pane,depthWrite:!pane})
   m.forceSinglePass=true
   Object.assign(m.userData,{localOrigin:true,hyatt:id,noShadow:true})
   const facade=id===1&&!map&&!pane&&!!k.roofField?.tex&&!k.eco
   m.customProgramCacheKey=()=>pane?'LexBase-glass-1':map?'LexBase-type-1':facade?'LexBase-mirror-1':'LexBase-surface-1'
   m.onBeforeCompile=s=>{
      s.uniforms.hyFrame={value:set.inv};s.uniforms.hyTime=k.time||{value:0}
      s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',vertex)
      s.fragmentShader=head+common+s.fragmentShader.replace('#include <color_fragment>',map?'':'#include <color_fragment>')
      .replace('#include <opaque_fragment>',`
         vec3 hyV=normalize((hyFrame*vec4(cameraPosition,1.)).xyz-hyP);
         vec3 hyUnit=normalize(hyN)*(gl_FrontFacing?1.:-1.);
         `+(pane?`
           vec3 hv=reflect(-hyV,hyUnit);
           bool outward=hyP.z>59.223||abs(hyP.x)>36.;
           float gloss=pow(1.-abs(dot(hyV,hyUnit)),3.);
           outgoingLight=outward?hyRoad(hyP,hv,.063)*vec3(.823,.762,.681):hyRoom(hyP,hv,.072);
           diffuseColor.a=(outward?(gl_FrontFacing?.339:.122):.163)+.336*gloss;
         `:`
           outgoingLight=hyShade(hyP,hyUnit,hyV,hyId,diffuseColor.rgb);
         `)+`
         #include <opaque_fragment>
      `)
      if(facade)window.CityLocalGlass?.(k,s,true)
   }
   return set[key]=m
}
function finish(k,b,set,id,map){return mat(k,set,id,map,false)}
function clear(k,set){return mat(k,set,1,null,true)}


const logo=[3,2,516,109,5],hotel=[6,114,758,78,13],transit=[8,203,985,135,14],
      passageName=[5,345,820,81,13],arrow=[828,350,157,75,5],lex=[6,434,759,80,14],
      ad=[1032,3,493,327,14],adTwo=[1032,337,493,327,14],postcard=[1032,671,493,340,13],
      market=[9,529,732,94,5],restaurant=[3,636,663,74,5],water=[7,724,512,288,13],
      host=[532,729,446,94,13],screen=[536,839,212,157,13],card=[765,846,200,142,13],medal=[766,514,242,208,5]
function lettering(k){
   return k.tex(1536,1024,c=>{
      const paper='#fffdf3',light='#fff0c6',bronze='#bc9864',chocolate='#321e17',night='#0d1011'
      const box=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)}
      const put=(s,x,y,w,h,ink=paper,bold=600,font='Arial',alignment='center')=>{
         c.font=bold+' '+h+'px '+font;c.textAlign=alignment;c.textBaseline='middle';c.fillStyle=ink
         c.fillText(s,x,y,w)
      }
      const rng=k.rng(19009)
      k.phases(function streetWords(){
         put('HYATT',254,65,483,106,paper,500,'Georgia')
         c.beginPath();c.moveTo(23,95);c.quadraticCurveTo(276,17,491,62)
         c.strokeStyle=paper;c.lineWidth=5;c.stroke()
         put('GRAND CENTRAL',383,151,735,67,paper,700)
         put('→',632,58,153,95);put('←',834,58,153,95)
      },function transitSign(){
         box(6,204,988,131,night)
         put('Subway',28,244,213,50,paper,700,'Arial','left')
         put('Grand Central – 42 St',28,302,508,44,paper,600,'Arial','left')
      },function transitCircles(){
         for(let [i,l]of ['4','5','6','7','S'].entries()){
            c.fillStyle='#25525b';c.fillRect(550+81*i,235,68,68)
            put(l,584+81*i,273,57,46,paper,700)
         }
         put('↘',962,271,63,61)
      },function passageSigns(){
         put('GRAND CENTRAL TERMINAL',413,386,802,51,light,500,'Georgia')
         put('↘',911,389,93,53)
         put('LEXINGTON PASSAGE',341,476,652,57,paper,500)
         put('→',719,476,79,62)
      },...[0,1].map(i=>function avenuePoster(){
         const x=1032,y=i?337:3
         const g=c.createLinearGradient(x,y,x,y+317)
         g.addColorStop(0,i?'#752c21':'#702411');g.addColorStop(.56,'#b8471c');g.addColorStop(1,i?'#de7623':'#d88426')
         box(x,y,493,327,g)
         for(let t=0;t<181;t++){
            const a=493*rng(),h=94*rng()
            box(x+a,y+327-h,8+rng()*12,h,'#efa5421f')
         }
         if(i===0){
            put('Explore New York',x+246,y+118,431,47,light,600,'Georgia')
            put('from the heart of it all.',x+246,y+173,451,38,light,500,'Georgia')
            box(x+184,y+231,125,3,paper)
            put('H Y A T T',x+246,y+264,147,23,light)
         }else{
            c.beginPath();c.arc(x+246,y+135,73,0,tau);c.fillStyle='#e89c23';c.fill()
            c.beginPath();c.arc(x+246,y+135,66,0,tau);c.fillStyle='#7d2b12';c.fill()
            put('NY',x+246,y+140,103,68,paper,400,'Georgia')
            put('GRAND CENTRAL',x+246,y+258,347,32,light)
         }
      }),function skyline(){
         box(1032,671,493,340,'#283742')
         c.fillStyle='#ba5144';c.beginPath();c.arc(1396,770,61,0,tau);c.fill()
         for(let j=0;j<73;j++){
            const x=1032+rng()*478,h=16+rng()*196
            box(x,1011-h,13,h,j%2?'#a57858':'#cbad88')
            for(let n=18;n<h-6;n+=13)box(x+3,1011-n,5,8,'#364147')
         }
         put('NEW YORK',1149,727,201,41,light,400,'Georgia')
      },function counterWords(){
         put('M A R K E T',371,578,641,76,paper,400)
         put('NEW YORK CENTRAL',335,673,626,51,paper,500)
         box(535,729,443,94,chocolate)
         put('FRONT  DESK',753,778,387,49,light,500,'Georgia')
      },function deskScreen(){
         box(536,839,212,157,'#334963')
         put('HYATT',641,897,164,35,paper);put('GRAND CENTRAL',642,939,174,17,light)
         box(765,846,200,142,'#f9f3e6')
         put('NY',865,877,109,31,chocolate,600,'Georgia')
         for(let n=0;n<5;n++)box(807,909+n*14,n===3?99:119,3,bronze)
         c.strokeStyle=light;c.lineWidth=4
         c.beginPath();c.arc(885,619,92,0,tau);c.stroke()
         put('NEW  YORK',884,574,139,20);put('NY',884,618,118,57);put('CENTRAL',884,664,138,19)
      },...['WELCOME TO','HYATT','GRAND CENTRAL','NEW YORK'].map((l,i)=>function neon(){
         const y=762+67*i
         c.shadowColor='#3077ad';c.shadowBlur=12
         put(l,263,y,488,52,'#91bfff',600)
         c.shadowBlur=0
      }))
   },true)
}
// Street entry below the glazed dining room. This building spans an
// unusually steep curb, so each bay meets its own point on the survey.
function approach({H:{B,R,G,panel,F,lathe},k,ground,near,pane,open:inside}){
   // One broad continuous light canopy, two flared columns. The clear
   // centreline runs all the way to the lower fountain.
   const y=20.473
   B(0,y,61.47,30.911,.373,3.425,iron,2)
   B(0,y+.126,61.458,30.936,.143,3.47,nickel,2)
   B(0,y-.097,63.193,30.923,.411,.167,ink,3)
   if(near){
      B(0,y-.147,61.491,30.727,.112,3.194,tin,2)
      for(let i=-13;i<=13;i++)B(i*1.133,y-.232,61.633,.064,.065,3.231,slate,3)
      for(let x of casings){
         const g=ground(x,62.879)
         lathe(x,g,62.879,[[.211,.0],[.211,.188],[.161,.227],[.153,y-g-.692],[.161,y-g-.44],[.221,y-g-.233],[.261,y-g-.131]],nickel,3,16)
         for(const dx of S)R(x,y-.745,62.882,x+dx*.831,y-.235,62.882,.061,nickel,3,8)
      }
      for(let i=-13;i<13;i++)for(let z of [60.597,62.432]){
         R(i*1.133+.566,y-.224,z,i*1.133+.566,y-.199,z,.102,iron,3,7)
         R(i*1.133+.566,y-.234,z,i*1.133+.566,y-.217,z,.078,sun,5,8)
      }
   }
   B(0,20.382,63.276,9.258,1.019,.207,ink,3)
   panel(-2.486,20.401,63.396,3.01,.717,logo)
   panel(1.694,20.393,63.395,5.274,.542,hotel)
   for(const s of S)G(s*15.454,0,61.822,Q*s,()=>{
      B(0,20.468,.017,2.78,.756,.189,iron,3)
      panel(0,20.486,.122,2.429,.543,logo)
   })
   // Dark metal transom, two revolving doors, and three open leaves.
   B(0,21.361,59.912,12.179,1.959,.412,iron,3)
   B(0,20.203,59.984,12.136,.229,.471,nickel,2)
   if(!inside){
      B(0,17.027,59.933,12.073,6.242,.271,blue,4)
      return
   }
   for(let x of sideDoors){
      const w=x?1.864:2.463,h=ground(x,60.03)+.135
      B(x,(20.176+h+2.826)*.5,59.903,w,20.176-h-2.826,.151,blue,4)
      B(x,h+2.775,59.926,w+.044,.162,.438,tin,2)
      for(let s of S){
         const u=x+s*(w*.5-.062)
         B(u,(h+20.3)*.5,59.887,.122,20.469-h,.251,nickel,3)
         B(u,h+.222,59.618,.083,.51,.583,slate,2)
         B(u,h+1.328,59.326,.092,2.634,.097,nickel,3)
         B(u,h+2.599,59.612,.079,.107,.579,nickel,3)
         for(let y of [1.029,1.113])B(u,h+y,59.635,.082,.044,.604,brass,3)
         pane(u,h+1.474,59.624,.517,2.062,Q)
      }
   }
   for(let s of S){
      const x=s*2.345,h=ground(x,60.073)+.077
      R(x,h+2.797,59.862,x,20.088,59.862,1.046,iron,3,25)
      R(x,h+2.777,59.862,x,h+2.884,59.862,1.098,nickel,3,25)
      R(x,h-.024,59.862,x,h+2.788,59.862,.082,brass,3,12)
      for(let a of [0,Q,PI,-Q])G(x,h,59.862,a+.423,()=>{
         pane(.477,1.467,0,.914,2.312)
         B(.986,1.394,0,.052,2.765,.063,slate,2)
         B(.492,.192,0,.976,.364,.059,nickel,3)
         B(.508,.995,0,.974,.071,.077,bronze,3)
      })
      const u=5.652*s,y=ground(u,60.062)
      B(u,(20.115+y)*.5,59.909,.793,20.352-y,.319,iron,3)
      panel(u,18.168,60.088,.629,.836,postcard)
      for(let x of [6.995,9.511]){
         const h=ground(s*x,60.712)
         R(s*x,h-.099,60.712,s*x,h+.673,60.712,.363,iron,3,16,.477)
         R(s*x,h+.647,60.712,s*x,h+.714,60.712,.481,nickel,3,16)
         for(let j=0;j<13;j++){
            const a=j*tau/13
            R(s*x,h+.698,60.712,s*x+.306*sin(a),h+1.307+.132*sin(j*4.391),60.712+.306*cos(a),.146,j%3?green:leaf,7,6,.067)
         }
      }
   }
}


function banners({H:{B,panel,R,G},near,ground}){
   // Corner pavilion. Three frames on 42nd and five down Lexington.
   for(let [x,z,ry,n,w]of [[34.196,59.979,0,3,14.164],[41.279,47.698,Q,5,24.542]]){
      const pitch=w/n
      G(x,0,z,ry,()=>{
         B(0,27.163,-.087,w,7.584,.153,bronze,4)
         B(0,17.199,-.398,w,12.734,.77,iron,2)
         for(let i=0;i<n;i++){
            const u=(i+.5)*pitch-w*.5
            const h=ground(x+cos(ry)*u,z-sin(ry)*u)
            B(u,h+2.051,.023,pitch-.081,4.42,.143,blue,4)
            for(let y of [17.974,21.379]){
               B(u,y,.079,pitch-.224,3.449,.179,iron,3)
               B(u,y,.188,pitch-.351,3.248,.047,tin,2)
               panel(u,y,.222,pitch-.556,3.043,y>19?ad:adTwo)
               for(let s of S){
                  B(u+s*(pitch*.5-.335),y,.21,.053,3.14,.077,bronze,3)
                  B(u,y+s*1.542,.226,pitch-.479,.038,.073,brass,3)
               }
            }
            B(u,h+2.711,.127,pitch-.141,.088,.198,nickel,2)
            for(let j=-1;j<=1;j++)B(u+j*pitch*.272,h+1.847,.136,.074,4.219,.167,slate,3)
            if(near){
               B(u,14.86,.177,pitch,.762,.268,tin,2)
               for(let j=0;j<15;j++)B(u+(j-7)*.308,14.859,.335,.147,.668,.069,iron,2)
               for(let j=0;j<3;j++)B(u+(j-1)*1.547,26.931,.076,.039,7.751,.077,tin,2)
            }
         }
         for(let j=0;j<=n;j++){
            const u=-w*.5+j*pitch
            B(u,17.21,.234,.271,12.937,.409,tin,2)
            B(u,15.137,.338,.304,8.781,.313,slate,3)
            B(u,17.869,.468,.234,10.966,.08,nickel,3)
            if(near)for(let t of S)B(u+t*.081,19.752,.519,.027,7.272,.044,iron,3)
         }
         for(let h of [15.923,19.725,23.217])B(0,h,.292,w+.107,.133,.279,nickel,3)
         for(let h of [25.18,26.771,28.362,29.953])B(0,h,.091,w,.053,.12,iron,3)
      })
   }
}
function passage({H:{B,G,R,panel},near,ground}){
   // Lexington Avenue side, shadowed office bays, recessed lobby, and
   // passage signage. Metered display cases step up toward Grand Central.
   const span=38.277,z=35.421-span*.5
   G(east,0,z,Q,()=>{
      B(0,16.557,-.428,span,13.104,.873,ink,3)
      B(0,27.037,-.207,span,7.743,.386,bronze,4)
      const pitch=span/8
      for(let i=0;i<8;i++){
         const x=(i-3.5)*pitch,h=ground(east,z-x)
         B(x,(22.923+h)*.5,.057,pitch-.144,22.933-h,.143,blue,4)
         for(let j=0;j<4;j++)B(x+(j-1.5)*pitch*.249,(22.93+h)*.5,.137,.059,22.964-h,.15,iron,3)
         for(let y of [14.46,16.431,19.124,21.043])B(x,y,.172,pitch,.094,.168,tin,2)
         B(x-pitch*.5,17.291,.222,.242,11.77,.291,tin,2)
         if(!near)continue
         if(i===5||i===6){
            B(x,h+1.832,.236,pitch-.441,3.722,.211,ink,3)
            for(let j=-1;j<=1;j++){
               const u=x+j*1.39
               B(u,h+1.592,.381,1.376,3.173,.081,nickel,2)
               B(u,h+1.787,.429,1.291,2.683,.063,blue,4)
               for(let s of S)B(u+s*.133,h+1.233,.478,.031,.861,.072,brass,3)
               B(u,h+1.001,.481,1.337,.049,.073,tin,2)
            }
         }else{
            B(x,h+1.974,.243,2.174,2.372,.102,iron,2)
            panel(x,h+1.966,.306,2.038,2.23,i%3===0?postcard:i%3===1?ad:adTwo)
         }
      }
      B(2*pitch,15.697,.581,pitch*2,.696,1.266,ink,2)
      panel(2*pitch,15.712,1.225,pitch*1.495,.588,lex)
      B(0,23.273,.247,span,.212,.484,slate,2)
      if(near)for(let j=0;j<23;j++)B((j-11)*span/23,26.987,.045,.047,7.731,.103,iron,3)
   })
   // Under the west edge of the restaurant. A non-playable headhouse,
   // behind the line of the hotel doors and away from the curb.
   const x=-22.45,y=ground(x,60.013)
   B(x,y+1.821,60.768,4.814,3.742,1.478,ink,3)
   B(x,22.041,60.738,5.127,.657,2.361,iron,2)
   for(let s of S){
      B(x+s*2.398,y+1.937,61.521,.288,4.276,.465,tin,2)
      R(x+s*2.379,21.108,61.721,x+s*2.379,21.644,61.721,.027,bronze,3,8)
      R(x+s*2.379,21.617,61.721,x+s*2.379,21.87,61.721,.111,green,4,9)
   }
   B(x,21.309,61.571,4.874,.701,.314,black)
   panel(x,21.304,61.749,4.717,.628,transit)
   panel(x,22.043,61.961,4.871,.429,passageName)
   if(near){
      for(let j=0;j<7;j++){
         const u=x+(j-3)*.592
         B(u,y+1.113,61.539,.041,2.64,.117,nickel,3)
         B(u,y+1.143,61.517,.531,2.403,.029,blue,4)
         B(u,y+1.199,61.583,.531,.043,.061,nickel,2)
         if(j%3===1)panel(u,y+1.759,61.563,.44,.52,postcard)
      }
      B(x,y+.037,61.761,4.672,.124,.369,slate,1)
      B(x,20.831,61.597,4.461,.034,.127,sun,5)
   }
}
function cabDoor({H:{B,G,F,panel,R},near,pane}){
   const width=62.594
   G(west,0,28.574,-Q,()=>{
      B(0,20.283,-.199,width,21.329,.389,blue,4)
      for(let j=0;j<width/1.532;j++)B((j-20)*1.532,23.819,.048,.052,14.105,.109,iron,2)
      for(let j=0;j<8;j++)B(0,18.773+j*1.591,.05,width,.059,.122,slate,3)
      for(let j=0;j<9;j++){
         const x=(j-4)*2.271
         B(x,25.751,.087,2.236,4.054,.183,iron,3)
         B(x,25.936,.192,2.063,3.199,.073,blue,4)
         if(near){
            B(x,25.778,.251,.061,3.844,.147,nickel,3)
            B(x,25.161,.279,2.141,.066,.138,nickel,3)
            B(x,27.678,.276,2.182,.211,.158,iron,2)
            R(x,27.468,.336,x,27.416,.344,.113,sun,5,7)
         }
      }
      // Vaulted porte-cochère over the upper taxi entrance.
      for(let j=0;j<8;j++){
         const a=j*Q/8,b=(j+1)*Q/8
         const y=27.648+2.118*cos(a),z=.244+3.977*sin(a)
         const Y=27.648+2.118*cos(b),Z=.244+3.977*sin(b)
         F([-11.714,y,z],[11.714,y,z],[11.714,Y,Z],[-11.714,Y,Z],blue,4)
         B(0,y+.025,z+.023,23.583,.057,.081,nickel,2)
         for(let t=-5;t<=5;t++)R(t*2.336,y,z,t*2.336,Y,Z,.061,slate,3,7)
      }
      B(0,27.64,4.163,23.732,.259,.289,iron,3)
      for(let s of S)B(10.736*s,25.994,3.81,.324,3.526,.291,tin,3)
   })
   B(0,20.167,-2.855,82.512,21.766,.213,blue,4)
   B(-34.191,24.032,59.827,14.145,14.049,.286,blue,4)
   for(let i=-3;i<=4;i++)B(-34.736+i*1.519,24.996,60.021,.077,11.909,.173,iron,3)
   for(let h of [22.478,24.041,25.643,27.225,28.803,30.371])B(-34.577,h,60.046,13.434,.062,.179,tin,2)
   B(-33.987,22.152,60.029,10.295,.889,.631,iron,2)
   panel(-33.932,22.158,60.368,8.501,.763,passageName)
}
function cantilever({H:{B,R,G,panel,F},pane,near,open:inside,ground}){
   // The tilted glass roof of New York Central slopes toward 42nd Street.
   // Each end of the glass bay is enclosed by a triangular return.
   const w=54.323,half=w/2,z=62.763,spring=26.778,top=30.936,rear=59.786
   const pitch=w/34
   B(0,22.753,62.366,w,1.024,.935,iron,3)
   B(0,22.409,62.83,w,.283,.182,nickel,3)
   B(0,26.781,62.823,w,.136,.144,nickel,3)
   for(let s of S){
      B(s*half,24.417,61.382,.234,4.771,3.283,blue,4)
      F([s*half,spring,rear],[s*half,spring,z],[s*half,top,rear],null,blue,4)
      R(s*half,top,rear,s*half,spring,z,.123,tin,2,6)
      B(s*half,24.509,z,.229,4.814,.208,iron,3)
   }
   for(let i=0;i<34;i++){
      const x=(i-16.5)*pitch
      if(inside)pane(x,24.633,z,pitch-.035,4.222)
      else panel(x,24.611,z,pitch-.03,4.288,blue,0,4)
      F([x-pitch*.5,spring,z],[x+pitch*.5,spring,z],[x+pitch*.5,top,rear],[x-pitch*.5,top,rear],stone,4)
      const u=x-pitch*.5
      B(u,24.619,z+.04,.067,4.32,.118,iron,3)
      R(u,spring,z+.041,u,top+.014,rear,.041,nickel,2,6)
      if(!near)continue
      R(u,22.659,z-.097,u,22.633,rear+.118,.034,nickel,3,6)
      R(u,spring-.106,z-.027,u,27.448,rear+.172,.041,white,2,6)
      R(u,25.782,z-.071,u,25.831,rear+.056,.032,white,2,6)
      R(u,spring-.103,z-.064,u,top-.063,rear+.188,.097,white,2,6)
      R(u,spring-.246,z-.018,u,25.74,rear+.044,.028,white,2,6)
      B(u,25.811,z-.038,.047,.042,.22,white,2)
   }
   for(let i=1;i<6;i++){
      const t=i/6
      B(0,spring+(top-spring)*t+.01,z-(z-rear)*t+.025,w,.063,.098,nickel,2)
      B(0,spring+(top-spring)*t-.08,z-(z-rear)*t-.025,w,.039,.161,white,2)
   }
   B(0,25.81,z-.034,w,.055,.171,nickel,3)
   B(0,22.761,z-.039,w,.093,.154,bronze,3)
   B(0,top,59.723,54.863,.333,.388,slate,2)
   for(let s of S){
      for(let j=0;j<10;j++){
         const x=s*(7.018+j*2.118),h=ground(x,60.047),v=22.248-h
         B(x,h+v*.5-.102,59.914,2.11,v+.294,.164,blue,4)
         B(x-1.056,h+v*.5-.098,60.004,.091,v+.347,.174,tin,3)
         B(x,h+2.614,60.026,2.141,.086,.152,iron,2)
         if(near&&s>0){
            B(x,h+1.546,60.074,1.725,2.107,.074,iron,3)
            panel(x,h+1.547,60.119,1.564,1.974,j%2?postcard:ad)
         }
      }
      for(let j=0;j<9;j++){
         const x=s*(7.171+j*2.375)
         if(s<0&&abs(x+22.45)<2.41)continue
         R(x,22.174,62.356,x,20.659,60.202,.072,iron,2,7)
      }
   }
   // Two flags on slender poles under the near roof.
   if(near)for(let s of S){
      const x=s*7.427
      R(x,31.5,59.756,x,36.119,64.201,.067,nickel,3,8)
      for(let i=0;i<6;i++){
         const u=x+.072*sin(i*1.31),v=x+.072*sin((i+1)*1.31)
         const z=64.036-.291*i,y=35.947-.303*i
         if(s<0){
            for(let j=0;j<9;j++){
               const h=y-.122*j
               F([u,h,z],[u,h-.122,z],[v,h-.425,z-.291],[v,h-.303,z-.291],i<3&&j<5?0x1e344e:j%2?white:0x984436,14)
            }
         }else F([u,y,z],[u,y-1.113,z],[v,y-1.412,z-.291],[v,y-.303,z-.291],0x242a30,14)
      }
   }
}
const api={init,build,curtain,prepare,X,Z,A,world,lower,main,upper,open,finish,
   labels:{logo,hotel,transit,passageName,right:[541,7,182,103,5],left:[742,7,182,103,5],market,restaurant,water,host,screen,card,postcard,medal}}
window.ChryslerStreet=api
})()
