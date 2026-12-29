// East 41st and Madison. The two neighboring towers use the New York
// City LoD2 setbacks, measured in the local frame of libraryWay.js.
// See research/libraryMadison.md for dates, visual targets and assumptions.
;(()=>{
'use strict'
const {sin,cos,abs,hypot,PI,atan2,max,min,round}=Math,Q=PI/2,S=[-1,1],clamp=t=>max(0,min(1,t))
const bins=new Set(['1035322','1085972'])
const post=0x2b3031,coal=0x202124,black=0x101319,iron=0x343331,ink=0x181b20,
   slate=0x4a4a46,silver=0xb7bbb7,steel=0x777f81,tin=0x98988e,pearl=0xdcded6,
   wood=0x6c3423,walnut=0x432218,clay=0x934931,pine=0xb26f44,copper=0xbb7745,straw=0xdbad79,
   honey=0xefab42,amber=0xf4bf64,lit=0xffeac5,white=0xfffcf2,cream=0xeee6d4,linen=0xe4d7c0,
   brass=0xb99863,bronze=0x71553b,tan=0xcdb69d,beige=0xc5bcae,ash=0xb2afa7,
   stone=0xcccac0,smoke=0x757573,granite=0x555250,blue=0x354550,brick=0x645447,gray=0x837b75,
   coral=0xc55026,plum=0x8b2726,red=0xb13d36,green=0x364d32,pink=0xce7974
const low=19.842,upper=25.696,rear=22.261,room=23.116,office=22.864
const west=-61.157,east=-51.76,north=-51.767,corner=-45.316,nook=-42.635,south=-.473
const school=-48.648,avenue=-47.405,back=-56.458,entry=48.702
const flights=[
   {bottom:low,z0:-35.694,z1:-23.721,n:31,lanes:[[-54.067,1],[-55.673,-1]],stair:-58.239,h:2.741},
   {bottom:rear,z0:-5.936,z1:-12.95,n:18,lanes:[[-54.067,-1]],stair:-57.435,h:4.349}
]
const stepSize=.547
const deck=[[low,'42nd'],[upper,'Reception'],[rear,'41st']]
for(const flight of flights){
   flight.rise=(upper-flight.bottom)/flight.n
   flight.step=(flight.z1-flight.z0)/flight.n
}
const hosts=[
   [-59.731,-18.289,Q,upper,0,'desk'],[-45.073,49.273,Q,room,0,'desk'],
   [-85.237,-50.949,PI,20.155,0,'register'],[-62.149,-51.694,PI,19.776,0,'register'],
   [-48.546,-24.554,Q,20.721,0,'register']
]
const guests=[
   [-86.079,-52.721,.31,20.155,0,'spectator'],
   [-81.968,-54.642,.36,20.219,0,'spectator'],
   [-62.82,-53.493,.35,19.776,0,'spectator'],
   [-46.614,-25.163,-1.238,20.721,0,'spectator'],
   [-45.636,-32.864,.324,20.173,0,'spectator'],
   [-46.987,-16.443,-2.636,21.487,0,'spectator']
]
const walks=[
   [low,[[school,-50.931],[school,-45.684],[-54.067,-42.476],[-54.067,-37.859]]],
   [upper,[[-55.688,-22.432],[-56.186,-18.145],[-54.707,-14.173]]],
   [rear,[[back,-.91],[back,-3.36],[-54.067,-4.318]]],
   [room,[[-39.662,entry],[-43.298,entry]]]
]
const ease=(x,a,b)=>clamp((x-a)/(b-a))
function floorAt(z){
   const f=flights[z< -18.2?0:1]
   return f.bottom+(upper-f.bottom)*ease(z,f.z0,f.z1)
}
function carrier(k,b){
   if(k.preview||!k.shared||k.shared.east41Rides)return
   k.shared.east41Rides=true
   const A=sin(b.ry),C=cos(b.ry)
   ;(k.escalators||=[]).push(function madisonFlight(x,z,eye,dt,translate){
      const dx=x-b.x,dz=z-b.z
      if(dx*dx+dz*dz>6900||eye<low+1.266||eye>upper+2.11)return false
      const u=dx*C-dz*A,v=dz*C+dx*A
      if(u< -56.409||u> -53.31||v< -36.39||v> -5.279||abs(eye-1.655-floorAt(v))>.348)return false
      const f=flights[v< -18.29?0:1]
      if(v<min(f.z0,f.z1)-.44||v>max(f.z0,f.z1)+.44)return false
      for(let [x,d]of f.lanes)if(abs(u-x)<.616){
         const dist=stepSize*d*min(.123,dt)
         translate(A*dist,C*dist)
         return true
      }
      return false
   })
}
const groups=new WeakMap()
function prepare(g,eye,s){
   let p=groups.get(g)
   if(!p){
      p={meshes:[],bits:-1}
      for(let o of g.children)if(o.material?.userData?.madisonWay)p.meshes.push([o,o.material.userData.madisonWay])
      groups.set(g,p)
   }
   if(!p.meshes.length)return
   const [x,z]=s.toLocal(eye.x,eye.z),y=eye.y
   const a=hypot(x+54.2,z+25.37),b=hypot(x+49.08,z-36.811)
   let bits=0
   if(y<44&&a<91)bits|=1
   if(y<40&&b<78)bits|=2
   if(y<43&&hypot(x+81.279,z+51.48)<79)bits|=4
   if(y<72&&a<121)bits|=8
   if(y<66&&b<117)bits|=16
   if(bits===p.bits)return
   p.bits=bits
   for(let [item,bit]of p.meshes)item.visible=!!(bits&bit)
}
function init(k,b,p){
   const A=sin(b.ry),C=cos(b.ry)
   const oldWalk=p.walk,oldBlock=p.block,oldPrepare=p.prepareView
   const grade=(u,v)=>k.height?.(b.x+u*C+v*A,b.z-u*A+v*C)??low
   function apron(x,z){
      const q=max(clamp((x-corner)/3.963),clamp((north-z)/4.351))
      return low+(grade(x,z)+.022-low)*q
   }
   function vestibule(x,z){return rear+(grade(x,3.435)+.039-rear)*ease(z,south,3.435)}
   function checkin(x,z){return room+(grade(-37.803,z)+.041-room)*ease(x,-39.609,-37.803)}
   p.madisonGrade={apron,vestibule,grade,checkin}
   // Looking through the retail windows. Keep the office doors and
   // through routes along both pavements clear.
   p.exteriorGuests=[...(p.exteriorGuests||[]),
      ...[
        [-92.416,-56.739,.18,'browse'],[-89.264,-57.891,-1.148,'coffee'],
        [-80.859,-56.769,.26,'browse'],[-78.987,-57.35,-.356,'view'],
        [-66.711,-56.435,.353,'browse'],[-65.991,-57.17,-.344,'view'],
        [-58.876,-56.724,-.076,'phone'],[-40.857,-39.583,-1.32,'view'],
        [-40.674,-22.982,.79,'phone'],[-40.883,-31.485,-1.616,'browse'],
        [-40.777,-14.23,-1.445,'view'],[-40.238,-13.645,-1.914,'coffee']
      ].map(([x,z,yaw,role])=>({x,z,yaw,role,y:grade(x,z)})),
      {x:-51.045,z:-54.839,y:apron(-51.045,-54.839),yaw:-1.034,role:'phone'},
      {x:-43.382,z:-43.518,y:apron(-43.382,-43.518),yaw:.935,role:'coffee'}
   ]
   p.ignoreBins=[...(p.ignoreBins||[]),...bins]
   p.walk=(x,z,y)=>{
      if(x< -61.494||x> -37.718||z< -56.182||z>51.291)return oldWalk?.(x,z,y)
      if(x> -46.657&&x< -37.803&&z>46.273&&z<51.166)return checkin(x,z)
      if(x<west||x> -41.347||z< -56.118||z>3.435)return null
      if(z<north&&x<east)return null
      if(z<nook&&x>=east)return apron(x,z)
      if(x>east)return null
      if(z>south)return vestibule(x,z)
      return floorAt(z)
   }
   p.block=(x,z,y)=>{
      if(x< -117.03||x> -37.54||z< -55.904||z>51.701)return oldBlock?.(x,z,y)||false
      if(z>3.667){
         if(z<23.079||x< -68.125)return oldBlock?.(x,z,y)||false
         if(x< -38.472&&z>23.186-(x+38.763)*.0093&&z<51.317-(x+38.729)*.0093){
            if(z>46.402&&z<50.876&&x> -46.497){
               if(x> -39.916)return abs(z-entry)>.966
               if(x< -44.132&&z>47.613)return true
               return x< -45.884
            }
            return true
         }
         return false
      }
      if(z>2.719)return false
      if(x< -102.86&&z< -23.514||z< -55.736||x< -116.757||x> -41.773)return false
      if(x<west+.239)return true
      if(x>east-.226){
         if(z>nook-.23)return true
         if(x>corner-.212&&z>north+.171)return x<corner+.312&&abs(z-avenue)>1.076
         if(x<=corner+.27&&z<north+.197){
            if(z>north-.369)return abs(x-school)>.966
            return x<east+.11
         }
         if(x<east+.214&&z< north+.686)return true
         return false
      }
      if(z< north+.245)return true
      if(z>south-.231){
         if(z>south+.416)return false
         return abs(x-back)<1.057?false:true
      }
      if(z> -20.043&&z< -16.191&&x< -58.103)return true
      if(abs(x+52.719)<.41&&[ -39.283,-29.429,-19.575,-9.721 ].some(v=>abs(z-v)<.45))return true
      if(x> -53.021&&z> -39.458&&z< -4.654)return true
      for(let f of flights){
         if(z<min(f.z0,f.z1)-.843||z>max(f.z0,f.z1)+.843)continue
         if(abs(x-f.stair)<f.h/2-.177)return false
         for(let [u]of f.lanes)if(abs(x-u)<.558)return false
         return true
      }
      return false
   }
   p.prepareView=(g,e,s)=>{oldPrepare?.(g,e,s);prepare(g,e,s)}
   carrier(k,b)
}

// The strips encode two-dimensional cell coordinates across an entire elevation.
// The south curtain reflects a ray intersection against the opposite Romanesque
// facade at its surveyed setback. Nearby panes also use the city's live probe.
const facing=`
   vec3 maPair(vec2 uv,float seed,float fade){
      vec2 q=fract(uv)-.5;
      float a=max(abs(q.x)-.341,abs(q.y)-.307);
      float strut=lcCover(abs(q.x)-.031,fade);
      float seam=lcCover(abs(q.y-.063)-.009,fade);
      float openness=lcCover(a,fade)*(1.-strut*.921)*(1.-seam*.79);
      vec3 frame=vec3(.092,.071,.058)*(.912+.234*seed);
      vec3 glass=vec3(.075,.101,.124)*(.28+seed);
      return mix(frame,glass,openness);
   }
   float maArc(vec2 uv,float r,float spring,float bottom,float f){
      return lcCover(max(length(vec2(uv.x,max(.0,uv.y-spring)))-r,bottom-uv.y),f);
   }
   vec3 maWall(vec3 P,vec3 R,vec3 env,float px){
      if(R.z<.18)return env;
      vec3 q=P+R*((23.39-P.z)/R.z);
      float floorY=q.y-22.864;
      float side=min(q.x+68.026,-38.967-q.x);
      float setback=smoothstep(51.15,51.87,floorY);
      float mixIn=smoothstep(-.09,.24+px,side)*(1.-setback)*smoothstep(-.197,.16,floorY);
      if(mixIn<.001)return env;
      float bay=(q.x+68.026)/4.8429;
      vec2 st=vec2(bay,(floorY-16.651)/3.868);
      float fd=clamp(px*.167,.004,.18);
      vec3 stone=maPair(st,lcHash(floor(st)),fd);
      if(floorY<13.224){
         float x=(fract(bay)-.5)*4.8429;
         float arch=maArc(vec2(x,floorY),1.558,10.614,8.944,fd*2.);
         float lower=step(abs(x),1.857)*step(floorY,7.913);
         stone=mix(vec3(.488,.413,.333),vec3(.052,.072,.099),max(arch,lower));
      }
      stone*=.833+.267*lcHash(floor(q.xy*vec2(.863,2.41)));
      return mix(env,stone,.603*mixIn);
   }
`
const exterior=`
   vec3 maBuilding(vec3 p,vec3 N,vec3 V,vec3 light){
      vec3 l=(lcInverse*vec4(p,1.)).xyz;
      vec3 n=mat3(lcInverse)*N,R=mat3(lcInverse)*reflect(-V,N);
      float t=lcType;
      vec2 cell=floor(lcTex),q=fract(lcTex)-.5;
      vec2 d=fwidth(lcTex);
      float f=clamp(max(d.x,d.y)*.522,.0015,.215);
      vec2 st=vec2(abs(n.x)>.61?l.z:l.x,l.y);
      float px=length(fwidth(st));
      float seed=lcHash(cell+16.02*t),shade=lcHash(vec2(cell.y,ceil(cell.x/2.)));
      float dist=distance(p,cameraPosition);
      float fres=pow(1.-clamp(dot(V,N),.0,1.),3.);
      if(t>4.5)return lcStone(vec3(.261,.23,.197),st,px,1.)*light;
      bool historic=t>2.5;
      vec3 result=vec3(.0);
      float opening=1.;
      if(historic){
         vec3 c=lcStone(vec3(.142,.103,.079),st,px,.0)*light;
         float edge=max(abs(q.x)-.343,abs(q.y)-.318);
         float arch=0.;
         if(t>3.5){
            edge=max(length(vec2(q.x,max(.0,q.y-.067)*1.116))-.343,-.318-q.y);
            arch=lcCover(edge-.081,f);
            c=mix(c,vec3(.412,.31,.216)*light,.831*arch);
         }
         opening=lcCover(edge,f);
         float frame=lcCover(edge-.035,f);
         result=mix(c,vec3(.031,.032,.029),frame);
      }
      // Full curtain or an individual historic opening. Keep the trace
      // out of solid masonry and the two pane styles on one call site.
      vec3 env=vec3(.0);
      if(opening>.019)env=lcSky(p,V,N,historic?.816:.976);
      if(historic){
         if(opening>.019){
            float mull=lcCover(abs(q.x)-.031,f);
            float bar=lcCover(abs(q.y-.079)-.013,f);
            vec3 glass=vec3(.014,.02,.027)+env*(.099+.139*shade+.331*fres);
            float blind=step(.77,seed)*lcCover(.331-.748*shade-q.y,f);
            glass+=blind*vec3(.147,.118,.079);
            result=mix(result,mix(glass,vec3(.017,.018,.017),max(mull,bar)*.917),opening);
         }
         result*=1.-.284*lcPool(q.x-.44,.116);
      }else{
      bool base=t<.5,steel=t>1.5;
      float line=lcCover(.499-abs(q.x)-(base?.016:.014),f);
      float bar=lcCover(.499-abs(q.y)-.009,f);
      if(base&&n.z>.74)env=maWall(l,R,env,px);
      env*=vec3(.751,.899,.972)*(.92+.129*seed);
      vec2 room=q+vec2(dot(R,vec3(n.z,0.,-n.x)),R.y)/max(.13,dot(V,N))*.427;
      float ceiling=lcCover(max(abs(room.y-.264)-.023,abs(room.x)-.196),f);
      float blind=lcCover(.411-.823*shade-q.y,f)*step(.649,seed);
      vec3 warm=vec3(.486,.318,.144)*step(.45,shade)*ceiling;
      vec3 pane=env*((base?.748:.53)+.24*fres)+warm;
      pane+=vec3(.017,.024,.033)+blind*vec3(.056,.055,.053);
      if(!base){
         float band=lcCover(q.y+.127,f)+lcCover(.417-q.y,f);
         float center=lcCover(q.x-.284,f);
         float brightness=.626+.271*center+.077*seed-.142*lcPool(q.x-.411,.072);
         vec3 rim=vec3(.546,.563,.556)*light*brightness+.174*env;
         pane=mix(pane,rim,band*.926);
         pane+=vec3(.124,.138,.145)*lcCover(abs(q.x-.306)-.016,f);
      }
      if(steel){
         vec2 vent=lcTex*vec2(.5,17.);
         float slat=lcCover(lcEdge(vent.y)-.094,f*3.);
         pane=mix(pane,vec3(.129,.148,.153)*light*(.723+.612*slat),.875);
      }
      vec3 metal=mix(vec3(.064,.078,.086)*light,env,base?.211:.356);
      float taper=1.-smoothstep(.01,.136,f);
      result=mix(pane,metal,max(line,bar)*taper);
      }
      return result;
   }
`
const rooms=`
   uniform float maZone;
   vec3 maLight(vec3 P,vec3 N,vec3 V,vec3 c,float t){
      vec3 p=(lcInverse*vec4(P,1.)).xyz;
      vec3 n=mat3(lcInverse)*N,a=abs(n),r=mat3(lcInverse)*reflect(-V,N);
      vec2 uv=a.y>.671?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
      float px=length(fwidth(uv)),grain=lcNoise(uv*16.17)-.5;
      float fres=pow(1.-clamp(dot(V,N),.0,1.),3.);
      float dirt=lcNoise(uv*vec2(.746,1.667))-.5;
      bool foyer=maZone>.5&&maZone<1.5,wardrobe=maZone>1.5&&maZone<2.5;
      bool cosmetics=maZone>3.5&&maZone<4.5;
      bool travel=maZone>7.5&&p.x> -51.71&&p.x< -41.826&&p.z> -40.424&&p.z<1.352&&p.y<25.176;
      float anchor=p.z>14.?22.864:19.842;
      float y=p.y-anchor;
      float sun=max(.0,dot(N,normalize(vec3(-.533,.769,.361))));
      vec3 bright=vec3(.516,.561,.624)*(.887+.214*N.y+.061*N.z-.041*N.x);
      bright+=vec3(.826,.722,.564)*sun*(.438+.562*smoothstep(2.,28.,y));
      float shadows=1.-.284*lcPool(y,.384);
      if(p.z>14.)shadows*=1.-.265*lcPool(y-12.881,.376)-.283*lcPool(y-4.68,.437);
      else shadows*=1.-.306*lcPool(y-4.9,.431);
      bright*=shadows;
      if(foyer){
         float door=lcPool(p.z+51.38,4.316)+lcPool(p.z+.57,4.08)+lcPool(p.x+45.216,3.171);
         float upper=smoothstep(20.17,25.698,p.y);
         float ceiling=lcPool(p.y-29.974,2.46);
         vec2 cell=vec2(lcEdge((p.x+59.4)/3.011),lcEdge((p.z+46.81)/3.173));
         float lamp=lcBlur(cell,vec2(.352,.289));
         bright=vec3(.194,.188,.183)+door*vec3(.476,.55,.667);
         bright+=vec3(.796,.578,.387)*(.357+.551*lamp+.242*ceiling+.346*upper);
         bright+=vec3(.582,.259,.105)*lcPool(p.x+61.016,1.098)*lcPool(p.y-29.61,1.934);
         bright*=.871+.134*n.y-.141*n.x;
      }else if(travel){
         float roof=lcPool(p.y-24.938,.62);
         float east=lcPool(p.x+42.092,2.192);
         float aisle=lcPool(p.x+50.051,1.372);
         float lamps=lcPool(lcEdge((p.z+24.742)/1.737),.188);
         bright=vec3(.218,.226,.264)+vec3(.343,.388,.43)*east;
         bright+=vec3(.614,.68,.781)*(.273+.461*aisle+.35*lamps+.22*roof);
         bright*=.841+.062*n.x+.162*n.y;
      }else if(wardrobe||cosmetics){
         float roof=wardrobe?27.187:24.211;
         float sun=wardrobe?lcPool(p.z-23.456,2.052)+lcPool(p.x+39.01,2.737):lcPool(p.z+55.2,1.95);
         vec2 q=vec2(lcEdge(p.x/1.878),lcEdge(p.z/1.973));
         float lamp=lcBlur(q,vec2(.193,.224));
         bright=vec3(.544,.436,.317)*(.847+.861*lamp+.947*lcPool(p.y-roof,.946));
         bright+=vec3(.429,.486,.539)*sun;
         bright*=.86+.184*n.y-.057*n.z;
         if(cosmetics&&p.x< -69.516){
            vec2 room=vec2(abs(p.x+85.487),p.z+55.556);
            float bar=lcBlur(room-vec2(3.77,1.682),vec2(1.36,.537));
            float counter=lcBlur(room-vec2(.131,3.763),vec2(1.594,.842));
            float rear=lcPool(room.y-5.25,.432);
            bright*=1.-.237*rear-.63*max(bar,counter)*lcPool(p.y-20.237,.272);
         }
      }
      vec3 color=c*bright*(.961+.242*dirt+.184*grain);
      if(t<.5)color+=vec3(.026,.023,.021)*fres;
      else if(t<1.5)color=lcStone(c,uv,px,.0)*bright;
      else if(t<2.5)color=lcStone(c,uv,px,1.)*bright;
      else if(t<3.5){
         float shine=.417*lcPool(r.y-.366,.113)+.167*lcPool(r.y+.314,.063);
         color+=vec3(.638,.551,.447)*(shine+.187*lcPool(r.x+.144,.092));
         color+=c*(.317*fres+.176*grain);
      }else if(t<4.5){
         // Behind the historic arches, the recessed panes are much darker
         // than the flush office curtain wall at 300. The room light
         // and the faded blinds remain visible through their reflection.
         bool landing=p.z>14.&&p.y<31.86;
         vec3 env=lcSky(P,V,N,landing?.642:.919);
         color=env*vec3(.56,.638,.722)*(.631+.499*fres)+vec3(.017,.018,.021);
         if(landing){
            float slats=smoothstep(.091,.251,lcEdge(p.y/.176));
            color=color*.589+vec3(.039,.053,.061)*(.79+.147*slats+.481*lcPool(p.y-30.434,.211));
         }
         if(n.z>.841&&p.z<9.)color=mix(color,maWall(p,r,env,px),.533);
      }else if(t<5.5){
         float grain=lcNoise(uv*vec2(68.,2.8)+lcNoise(uv*vec2(.317,.319))*1.821);
         color*=.779+.542*grain;
         color+=vec3(.084,.043,.019)*fres;
      }else if(t<6.5){
         float seam=min(lcEdge(uv.x/1.413),lcEdge(uv.y/.906));
         float joint=lcPool(seam,.002+.172*px)*(1.-smoothstep(.071,.134,px));
         color*=1.02-.414*joint+.119*lcNoise(uv*vec2(.648,2.834));
      }else if(t<7.5)color=c*(1.477+.16*dirt+.113*grain);
      else if(t<8.5){
         float line=min(lcEdge(uv.x/.862),lcEdge(uv.y/.723));
         float seam=lcPool(line,.008+.247*px)*(1.-smoothstep(.071,.18,px));
         color=c*(1.205+.253*dirt+.062*grain-.664*seam);
      }else if(t<9.5){
         float seam=min(lcEdge(p.x/.928),lcEdge(p.z/1.366));
         float joint=lcPool(seam,.003+.184*px)*(1.-smoothstep(.074,.136,px));
         float m=lcNoise(uv*vec2(1.261,.71));
         float vein=lcPool(lcNoise(uv*vec2(.311,.956)+m*.196)-.767,.014);
         color*=.923+.161*m-.264*joint-.151*vein;
         vec2 hit=p.xz+r.xz*min(20.,(30.112-p.y)/max(.21,r.y));
         vec2 grid=vec2(lcEdge((hit.x+59.396)/3.011),lcEdge((hit.y+46.809)/3.173));
         float strips=lcBlur(grid,vec2(.131+.178*px,.099+.156*px));
         float portal=lcPool(hit.y+51.77,1.353)+lcPool(hit.y+.47,1.647)+lcPool(hit.x+45.311,1.386);
         color+=vec3(.846,.678,.421)*(.23+.678*fres)*strips;
         color+=vec3(.358,.441,.528)*portal*(.165+.624*fres);
         if(foyer){
            float trim=min(abs(p.x+61.),abs(p.x+51.761));
            color*=1.-.431*lcPool(trim,.357);
            color*=1.-.692*lcBlur(vec2(p.x+58.963,p.z+18.276),vec2(1.09,2.697));
         }
      }else if(t<10.5){
         float ripple=lcNoise(uv*vec2(61.,74.));
         color*=.728+.475*ripple;
         color+=.119*c*fres;
      }else if(t<11.5){
         vec2 tile=uv/vec2(1.334,.83);
         float seam=min(lcEdge(tile.x),lcEdge(tile.y));
         color*=.92+.131*lcHash(floor(tile))-.267*lcPool(seam,.004+.18*px);
         color+=c*(.22*fres+.114*lcPool(r.y-.219,.167));
      }else if(t<12.5){
         float edge=lcEdge(uv.y/.103);
         color*=.651+.438*smoothstep(.16,.326+px*4.,edge);
      }else if(t<13.5){
         // The ramp follows the measured corners. Keep the joints,
         // drainage slots and flush scraper mats on the same surface.
         bool rear=p.z>-5.,east=p.z>-51.767&&!rear;
         vec2 q=rear?vec2(p.x+56.458,p.z+.473):(east?
            vec2(p.z+47.405,p.x+45.316):vec2(p.x+48.648,-p.z-51.767));
         float w=rear?4.694:(east?4.55:3.21);
         float rad=rear?1.507:(east?1.428:.744);
         vec2 bay=(p.xz+vec2(45.316,51.767))/vec2(1.074,1.097);
         vec2 seam=abs(fract(bay+.5)-.5);
         float line=min(seam.x,seam.y);
         float dist=length(q-vec2(sign(q.x)*(w+1.117)*.5,-.091));
         float rim=max(abs(q.x)-w,q.y-2.307);
         float joint=lcPool(line,.004+.143*px)*(1.-smoothstep(.066,.164,px));
         float fit=lcHash(floor(bay))* .12+.856;
         float worn=lcNoise(p.xz*4.129);
         float dots=lcNoise(p.xz*145.)-.5;
         float light=.603+.324*smoothstep(.933,3.958,q.y);
         light*=1.-.478*lcPool(q.y,.357)-.15*lcPool(abs(q.x)-w,.194);
         float stain=lcPool(dist-rad,.319)+lcPool(abs(q.x)-1.24,.307);
         color=c*bright*vec3(.826,.948,1.079)*light*
            (fit+.172*grain+.324*dots+.209*dirt+.126*worn-.532*joint-.097*stain);
         float threshold=max(abs(q.x)-w+.374,abs(q.y-1.326)-1.173);
         float trim=lcCover(threshold-.044,.76*px+.001);
         float rubber=lcCover(threshold,.76*px+.001);
         float ribs=lcCover(lcEdge(q.x/.032)-.117,.108+3.*px);
         vec3 tread=vec3(.028,.029,.031)*(.87+.29*grain+.24*dirt+.164*worn-.517*ribs);
         vec3 metal=vec3(.171,.182,.195)*(.83+.441*grain+1.68*fres);
         color=mix(color,metal,trim);
         color=mix(color,tread,rubber);
         float arc=abs(dist-rad);
         float sweep=(1.-smoothstep(.008,.024+.414*px,arc))*lcCover(rim,.012);
         color=mix(color,metal,.87*sweep);
         float channel=max(abs(q.x)-w+.18,abs(q.y-3.233)-.051);
         float slots=lcCover(lcEdge(q.x/.053)-.177,.116+2.33*px);
         color=mix(color,metal,lcCover(channel-.017,.65*px));
         color=mix(color,vec3(.031,.033,.036)*(.97-.69*slots),lcCover(channel,.414*px));
      }else if(t<14.5){
         // Reflected LED columns and a hairline brush on the cases.
         float band=lcPool(r.x-.726,.093)+.419*lcPool(r.z+.391,.064);
         float hair=lcNoise(uv*vec2(63.,4.31));
         float rim=lcPool(r.y-.343,.146);
         color=c*bright*(.54+.242*hair+.59*band+.321*rim-.061*grain);
         color+=vec3(.146,.169,.208)*(.568*band+.891*fres+.214*rim);
      }else if(t>29.5){
         float line=lcPool(lcEdge(p.x/.023),.18);
         color*=1.-line*.54*(1.-smoothstep(.004,.025,px));
         color+=vec3(.136,.139,.142)*lcPool(r.y-.267,.128);
      }
      if(maZone<.5&&p.x>-55.43&&p.z< -40.42&&p.y<25.3&&t<6.5){
         float ceiling=lcPool(y-5.286,.449);
         float wall=lcPool(min(abs(p.z+51.72),abs(p.x+45.316)),.911);
         color*=vec3(.791,.83,.865)*(.953-.217*wall-.166*ceiling-.237*lcPool(y,.391));
         if(t>5.5){
            vec2 cut=uv/vec2(1.413,.906);
            float seed=lcHash(floor(cut));
            float gutter=min(lcEdge(cut.x),lcEdge(cut.y));
            float stain=lcPool(gutter,.021);
            float splash=lcNoise(vec2(uv.x*11.,uv.y*1.328));
            color*=.896+.195*seed+.076*grain-.183*splash*stain;
         }
      }
      return max(vec3(.0),color);
   }
`
function finish(k,b,set,id,map){
   const {T}=k,plate=id===64,glass=id===128,key=(map?'print':'madison')+id
   if(set[key])return set[key]
   const opts={vertexColors:!glass,side:T.DoubleSide,map:map||null,alphaTest:map?.341:0,transparent:glass,depthWrite:!glass}
   const m=plate?new T.MeshStandardMaterial({...opts,roughness:.74,metalness:.0}):new T.MeshBasicMaterial(opts)
   m.userData={localOrigin:true,noShadow:!plate,madisonWay:id<64?id:0}
   m.forceSinglePass=true
   if(glass)return set[key]=window.LibraryCorners.surfaces.streetPanes(k,m,set,true)
   const moving=id===1&&!map
   m.customProgramCacheKey=()=>plate?'madisonSkins1':map?'madisonSign1':moving?'madisonStair1':'madisonStore2'
   m.onBeforeCompile=s=>{
      const {pre,vertex,common}=window.LibraryCorners.surfaces
      s.uniforms.lcInverse={value:set.inv}
      s.uniforms.maZone={value:id}
      s.uniforms.maTime=k.time||{value:0}
      const intro=(map||plate?'#define LC_ATLAS\n':'')+pre+(moving?'uniform float maTime;\n':'')
      const step=moving?`
         if(uv.x>29.5){
            bool south=uv.x>31.5;
            float stride=south?.38966667:.38622581;
            float f=(fract(maTime*.547/stride)-.5)*(uv.x<30.5?1.:-1.)*stride;
            transformed.z+=f;
            transformed.y+=f*(south?-.48973481:.48893343);
         }
      `:''
      s.vertexShader=intro+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+step+vertex.replace('vec4(position,1.)','vec4(transformed,1.)'))
      s.fragmentShader=pre+common+facing+(plate?exterior:rooms)+s.fragmentShader.replace('#include <color_fragment>',map||plate?'':'#include <color_fragment>')
      .replace('#include <opaque_fragment>',`
         vec3 maV=normalize(cameraPosition-lcP),maN=normalize(lcN)*(gl_FrontFacing?1.:-1.);
         `+(plate?`
            outgoingLight=maBuilding(lcP,maN,maV,mix(outgoingLight,vec3(.652,.677,.721),.242));
         `:`
            outgoingLight=maLight(lcP,maN,maV,diffuseColor.rgb,lcType);
         `)+`
         #include <opaque_fragment>
      `)
      // Only tag 4 reaches lcSky on street materials. The print atlas
      // and stair hall use separate shaders and contain no such faces.
      if(!map&&!moving)window.CityLocalGlass?.(k,s,true)
   }
   return set[key]=m
}

// Surveyed levels, keeping the narrow setbacks and the separate plant
// housings visible from the neighbouring observation decks.
const c0=[[-41.96,-55.52],[-102.72,-55.58],[-102.77,-23.39],[-116.65,-23.4],[-116.69,2.45],[-42.03,2.53]]
const c1=[[-102.74,-48.7],[-102.79,-8.46],[-47.97,-8.39],[-47.93,-48.74]]
const a0=[[-38.96,23.27],[-68.03,23.53],[-67.75,51.47],[-38.69,51.17]]
const a1=[[-46.5,29.29],[-67.96,29.51],[-67.75,51.47],[-46.3,51.24]]
const a2=[[-64.27,36.05],[-67.91,36.08],[-67.75,51.47],[-52.21,51.32],[-52.27,46.62],[-50.3,46.6],[-50.42,33.48],[-64.3,33.61]]
const a3=[[-52.21,51.32],[-52.36,35.72],[-62.14,35.81],[-62.07,44.54],[-67.82,44.6],[-67.75,51.47]]
const a4=[[-62.14,35.81],[-62.07,44.54],[-52.29,44.46],[-52.36,35.72]]
function skyline(q){
   const {H,k,set,near,far}=q,{T,F,G,B,R,instances}=H
   const skin=finish(k,null,set,64)
   const basis=H.make(new T.PlaneGeometry()),M=new T.Matrix4()
   const {walls}=window.LibraryCorners.surfaces
   function row(x,z,w,base,top,n,family,kind){
      basis.attributes.uv.array.set([0,family,n,family,0,0,n,0])
      basis.attributes.color.array.fill(kind)
      k.add(basis,skin,M.makeScale(w,top-base,1).setPosition(x,(base+top)*.5,z))
   }
   function cap(ring,h,shade=granite){
      const tris=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[])
      const p=i=>[ring[i][0],h,ring[i][1]]
      for(let [i,j,t]of tris)F(p(i),p(t),p(j),null,shade)
   }
   function lip(w,y,d,w0,c,ang=0){
      if(far)return
      B(0,y+ang,.071,w+.058,w0,d,c,2)
      if(!near)return
      B(0,y-.611*w0+ang,.083,w+.059,w0*.164,d*.581,slate)
      B(0,y+.586*w0+ang,.151,w+.121,w0*.272,d*1.191,linen,2)
   }
   G(0,office,0,0,()=>{
      const frames=[]
      walls(H,a0,(j,w)=>{
         const n=6,publicFace=j===0||j===3
         if(!publicFace||!near)row(0,.0,w,-1.262,13.224,n,3,publicFace?4:5)
         row(0,0,w,13.224,16.651,n,1,3)
         row(0,0,w,16.651,32.139,n,4,3)
         row(0,0,w,32.139,36.316,n,1,4)
         row(0,0,w,36.316,39.509,n,1,3)
         row(0,0,w,39.509,43.226,n,1,3)
         row(0,0,w,43.226,47.737,n,1,4)
         row(0,0,w,47.737,51.5,n,1,4)
         if(!publicFace||far)return
         const pitch=w/6,off=j===3?.013:0
         lip(w,13.16,.381,.236,stone,off)
         lip(w,16.395,.511,.334,granite,off)
         lip(w,39.306,.655,.389,granite,off)
         lip(w,47.41,.388,.337,beige,off)
         lip(w,51.104,.827,.461,tan,off)
         for(let i=0;i<=6;i++){
            const x=(i-3)*pitch
            B(x,27.949+off,.138,.716,22.509,.341,brick,1)
            B(x,43.426+off,.154,.768,7.313,.386,beige,2)
            B(x,49.029+off,.146,.714,3.111,.276,brick,1)
            if(!near||i===6)continue
            for(let y of [16.871,39.781,47.811])B(x,y+off,.182,1.159,.366,.655,ash,2)
            for(let y of [20.702,24.58,28.469,32.305,36.557,43.627])B(x+pitch*.5,y+off,.054,pitch-.761,.281,.153,ash,2)
            for(let j=0;j<6;j++)B(x+pitch*(j+.5)/6,50.738+off,.346,.304,.377,.591,tan,2)
            const [p,r]=a0[j],[P,R0]=a0[(j+1)%4]
            frames.push([p+(P-p)*(i+.5)/6,0,r+(R0-r)*(i+.5)/6,atan2(r-R0,P-p),pitch/4.752,1,1])
         }
      })
      if(near){
         instances('292 · brick arcades',frames,({arch,B,R})=>{
            for(let y of [33.809,45.173]){
               arch(0,y,.258,1.571,1.848,1.407,.186,stone,2,14)
               arch(0,y,.343,1.745,1.866,1.555,.117,beige,2,14)
               B(0,y+1.544,.343,.331,.453,.342,tan,2)
               B(0,y-.927,.084,.157,3.903,.179,brick,1)
               for(let s of S)B(1.739*s,y-1.192,.132,.312,2.421,.271,ash,2)
            }
            for(let y of [21.11,24.974,28.853,32.731]){
               for(let s of S)B(s*.773,y,.158,1.469,.524,.143,brick,1)
               B(0,y,.173,.433,.434,.174,beige,2,0,0,.785)
            }
            for(let s of S)B(s*2.062,26.525,.191,.132,18.813,.257,0x896951,1)
         })
      }
      cap(a0,51.5)
      for(let [ring,bottom,top,count,n]of [[a1,51.5,81.2,8,5],[a2,81.2,92.9,3,3],[a3,92.9,99.5,2,3],[a4,99.5,103.8,1,2]]){
         walls(H,ring,(i,w)=>{
            const bays=max(1,round(w/4.402))
            if(bottom>98||w<2.67)row(0,0,w,bottom,top,bays,count,5)
            else{
               const sill=top-(top-bottom)/count
               if(sill>bottom+.23)row(0,0,w,bottom,sill,bays,count-1,3)
               row(0,0,w,sill,top,bays,1,4)
            }
            if(!far&&w>4.1)lip(w,top-.316,.443,.367,tan,i*.011)
            if(near&&bottom<82&&w>6.64){
               for(let t=1;t<bays;t++)B((t/bays-.5)*w,(top+bottom)*.5,.139,.513,top-bottom-.336,.339,brick,1)
               if(bottom<80)B(0,top-6.381,.184,w,.313,.397,0xb79a76,2)
            }
         })
         cap(ring,top)
      }
   })
   G(0,low,0,0,()=>{
      walls(H,c0,(i,w)=>{
         const n=max(1,round(w/1.598)),street=i===0||i===4||i===5
         if(!near||!street)row(0,0,w,-1.745,10.572,n,3,street?0:5)
         row(0,0,w,10.572,45.5,n,7,0)
         if(far||!street)return
         const step=w/n
         B(0,45.397+i*.005,.051,w+.083,.243,.241,silver,3)
         if(!near)return
         for(let j=1;j<n;j++)B((j-n*.5)*step,28.079,.018,.052,34.91,.106,steel,3)
         if(i===4)return
         const edge=i===0?-1:1
         for(let j=0;j<=6;j++){
            const x=(w*.5-j*step)*edge
            B(x,28.106+i*.009,.106,.094,34.716,.326,tin,3)
         }
         for(let j=0;j<8;j++)B((w*.5-step*3)*edge,10.689+j*4.948+i*.014,.187,step*6,.117,.417,silver,3)
      })
      cap(c0,45.5)
      walls(H,c1,(i,w)=>{
         const n=round(w/1.823)
         row(0,0,w,45.5,157.5,n,27,1)
         row(0,0,w,157.5,164.7,n,2,2)
         if(far)return
         B(0,164.469+i*.014,.132,w+.083,.283,.276,pearl,3)
         if(!near)return
         for(let j=0;j<n;j++){
            const x=(j+.823-n*.5)*w/n
            B(x,101.527,.084,.079,111.962,.22,silver,3)
         }
         B(0,157.496+i*.013,.132,w+.059,.176,.276,steel,3)
      })
      cap(c1,164.7,ash)
      B(-80.413,166.946,-32.136,8.66,4.661,6.46,smoke,6)
      B(-66.381,166.946,-32.347,3.278,4.664,6.839,smoke,6)
      if(far)return
      B(-56.866,165.712,-27.921,12.869,2.079,29.133,slate,6)
      for(let z of [-36.447,-31.363,-26.279,-21.199]){
         B(-56.602,167.554,z,6.474,1.675,4.487,steel,6)
         R(-56.616,168.272,z,-56.616,168.595,z,2.011,silver,3,14)
         R(-56.616,168.561,z,-56.616,168.692,z,1.834,post,0,14)
         if(!near)continue
         for(let j=0;j<4;j++)B(-56.616,168.735+j*.009,z,3.397,.058,.174,tin,3,j*PI/4)
      }
      for(let s of S){
         B(-56.879+s*6.283,166.441,-28.116,.221,2.91,29.441,silver,3)
         for(let r of S)R(-56.879+s*6.28,167.914,-28.117+r*14.214,-56.879,167.941,-28.117+r*9.918,.142,pearl,3,7)
      }
   })
}

const art={
   number:[3,4,257,135,3],company:[265,5,263,189,0],mad:[541,5,474,88,0],
   beauty:[538,106,481,92,0],outlet:[4,147,253,146,0],street:[261,203,466,84,3],
   guide:[735,204,282,179,0],powder:[4,303,239,457,7],skin:[250,302,237,459,7],
   pastel:[495,296,233,468,7],floral:[734,391,286,366,0],
   pearlSign:[4,772,655,88,7],cibc:[666,772,354,88,0],
   notice:[4,868,361,78,0],hours:[373,868,304,78,0],
   scent:[685,868,163,35,7],clean:[856,868,164,35,7],makeup:[685,911,163,35,7],glow:[856,911,164,35,7],
   pearls:[4,954,249,322,0],earrings:[260,954,248,322,0],
   powderWall:[516,954,248,322,0],cosmetics:[772,954,248,322,7],
   zeroSign:[4,1284,508,80,7],zeroMetal:[4,1372,508,78,0],zeroFlight:[4,1458,508,74,7],
   zeroOrb:[520,1284,245,248,7],zeroCarry:[772,1284,248,248,7]
}
function signs(k,set){
   const rand=k.rng(931735)
   let map,ready=false
   map=k.tex(1024,1536,g=>{
      function tile(key,base,draw){
         const [x,y,w,h]=art[key]
         g.save();g.translate(x,y);g.beginPath();g.rect(-2,-2,w+4,h+4);g.clip()
         if(base){g.fillStyle=base;g.fillRect(-2,-2,w+4,h+4)}
         g.textAlign='center';g.textBaseline='middle';draw(w,h)
         g.restore()
      }
      function type(x,y,s,f,tone,w){g.font=f;g.fillStyle=tone;g.fillText(s,x,y,w)}
      function spot(x,y,w,h,a,tone){g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fillStyle=tone;g.fill()}
      function bar(x,y,w,h,tone){g.fillStyle=tone;g.fillRect(x,y,w,h)}
      k.phases(function johnsLetters(){
         tile('number',null,(w,h)=>{
            type(w/2+2,74,'292','bold 135px Georgia','#3b3932',226)
            type(w/2,72,'292','bold 135px Georgia','#eee8d3',226)
         })
         tile('company',null,(w,h)=>{
            bar(147,11,48,86,'#dd4622e5');bar(172,21,66,57,'#f5a747ce')
            bar(176,41,76,38,'#c52a18b7');bar(134,62,86,26,'#e8a62cce')
            type(w/2,125,'pwc','bold 124px Georgia','#262423',247)
         })
         tile('mad',null,(w,h)=>{
            type(w/2+3,50,'300 MADISON','bold 73px Georgia','#eae3cf',451)
            type(w/2,47,'300 MADISON','bold 73px Georgia','#343532',451)
         })
      },function dressingRoom(){
         tile('beauty',null,(w,h)=>type(w/2,48,'S E P H O R A','bold 66px Arial','#111012',451))
         tile('outlet','#f2efe9',(w,h)=>{
            type(97,56,'MΛD','71px Arial','#171717',171)
            type(169,111,'UNDER','36px Arial','#171717',144)
         })
         tile('street',null,(w,h)=>type(w*.5,46,'292 MADISON AVENUE','bold 57px Georgia','#edddbc',444))
         tile('guide','#223134',(w,h)=>{
            type(w*.5,28,'300 MADISON','bold 25px Arial','#f4e7d3',238)
            bar(23,51,236,2,'#ab9971')
            for(let [i,s]of ['↑    RECEPTION','←    MADISON AVE','↓    EAST 42 STREET'].entries())
               type(w*.5,78+i*36,s,'20px Arial','#eae8d9',238)
         })
      },function powder(){
         for(let [i,key]of ['powder','skin','pastel'].entries())tile(key,['#f2dbba','#eeded7','#d7c9b4'][i],(w,h)=>{
            type(w/2,42,'S E P H O R A','bold 23px Arial','#151318',w-24)
            let colors=['#7a2036','#bf7967','#c29c59']
            for(let j=0;j<6;j++){
               const r=(rand()+.3)*38
               spot(23+rand()*196,142+rand()*174,r*1.98,r*.694,-.49,colors[(i+j)%3]+'8f')
            }
            g.save();g.translate(117,244);g.rotate(i===0?.22:i===1?-.414:.052)
            bar(-31,-63,62,132,colors[i])
            bar(-31,-116,62,53,'#211e1e')
            bar(-35,-66,70,11,'#ddbf7e')
            bar(-19,-51,4,108,'#ffffff51')
            bar(-23,-109,4,36,'#ffffff61')
            type(0,-8,'S','23px Georgia','#ffffeb',39)
            g.restore()
            type(w/2,389,['ROUGE','GLOW','GOLDEN'][i],'bold 33px Georgia','#28231e',w-28)
            type(w/2,425,'THE COLLECTION','bold 14px Arial','#242023',w-21)
         })
      },function madFlowers(){
         tile('floral','#1f1e1f',(w,h)=>{
            for(let i=0;i<72;i++){
               const x=rand()*w,y=rand()*h,r=rand()*33+6
               const c=['#ecca94','#b7502c','#e4cbab','#842916','#59482b','#65734c'][Math.floor(rand()*6)]
               for(let j=0;j<7;j++)spot(x+r*.48*cos(j*.899),y+r*.48*sin(j*.899),r*.51,r*.194,j*.899,c+'b7')
               spot(x,y,r*.177,r*.177,0,'#9b7640')
            }
         })
      },function madisonBadges(){
         tile('pearlSign','#241d1a',(w,h)=>{
           type(w*.5,44,'E R W I N   P E A R L','44px Georgia','#faebce',586)
           bar(24,5,w-48,1.5,'#a2774f');bar(24,82,w-48,1.5,'#986c42')
         })
         tile('cibc',null,(w,h)=>{
           type(141,45,'CIBC','bold 83px Arial','#462126',195)
           for(let s of S){
             g.strokeStyle='#9a2036';g.lineWidth=14;g.beginPath()
             g.moveTo(283+s*6,12);g.lineTo(283+s*32,44);g.lineTo(283+s*6,76);g.stroke()
           }
         })
         tile('notice','#2d2d2c',(w,h)=>{
           type(w*.5,24,'300 MADISON AVENUE','bold 22px Arial','#fcf1d9',331)
           type(w*.5,54,'NO SMOKING ON PROPERTY','16px Arial','#d9d3ae',314)
         })
         tile('hours','#45332b',(w,h)=>{
           type(w*.5,23,'E R W I N    P E A R L','bold 21px Georgia','#ebc8a9',275)
           type(w*.5,56,'NEW YORK    •    JEWELRY','15px Arial','#edded7',273)
         })
         for(let [key,txt,bg] of [
            ['scent','F R A G R A N C E','#352c32'],['clean','S K I N C A R E','#273533'],
            ['makeup','M A K E U P','#191819'],['glow','L I P   B A R','#94352f']
         ])tile(key,bg,(w,h)=>type(w*.5,19,txt,'bold 17px Arial','#f6ebdd',148))
      },function necklace(){
         for(let [j,key] of ['pearls','earrings'].entries())tile(key,'#312525',(w,h)=>{
           const bg=g.createRadialGradient(141,107,3,118,118,195)
           bg.addColorStop(0,j?'#c8a579':'#763a3b')
           bg.addColorStop(1,j?'#715335':'#260f16')
           bar(-2,-2,w+4,h+4,bg)
           function bead(x,y,r){
              spot(x+3,y+3,r*1.1,r*1.1,0,'#39150991')
              const wash=g.createRadialGradient(x-r*.25,y-r*.31,r*.13,x,y,r)
              wash.addColorStop(0,'#fffefa');wash.addColorStop(.27,'#ffe7c7')
              wash.addColorStop(.51,'#dabd93');wash.addColorStop(.75,'#967254');wash.addColorStop(1,'#d8cbb2')
              spot(x,y,r,r,0,wash)
              spot(x-r*.31,y-r*.44,r*.21,r*.17,-.716,'#fffffb')
           }
           function chain(x,y,r){
             for(let i=0;i<3;i++){
               g.strokeStyle=['#593d22','#ffdf9b','#ffffe0'][i]
               g.lineWidth=[9,5,1][i]
               g.beginPath();g.ellipse(x,y,r,r*1.082,.16,0,2*PI);g.stroke()
             }
           }
           if(j){
              for(let t of S){
                chain(126+57*t,142+37*t,43)
                bead(126+57*t,94+37*t,15)
                bead(126+57*t,197+37*t,12)
              }
           }else{
              for(let i=-8;i<=8;i++){
                const t=i*1.371/8
                bead(126+95*sin(t),53+149*cos(t),10.271-abs(i)*.17)
              }
              chain(126,225,17)
              bead(126,227,13.7)
           }
           type(122,284,'ERWIN PEARL','bold 23px Georgia','#ffe9c4',219)
           type(122,307,'N E W   Y O R K','12px Georgia','#e4bb83',205)
         })
      },function powderShelf(){
         tile('powderWall','#1e1b1d',(w,h)=>{
           for(let i=0;i<8;i++){
             const x=i*31
             bar(x+4,14,21,24,i%3===0?'#d7af98':'#d2bbaf')
             bar(x+6,4,17,13,'#ad9087');bar(x+6,20,16,6,'#483227')
           }
           for(let j=0;j<5;j++){
             const y=44+54*j
             const light=g.createLinearGradient(0,y,0,y+49)
             light.addColorStop(0,'#9f806f');light.addColorStop(1,'#392f2e')
             bar(3,y,w-6,49,light);bar(4,y,w-8,3,'#ffede4')
             for(let i=0;i<14;i++){
               const x=7+i*17,h=13+18*rand(),colors=['#b9574a','#dd987f','#dbd2bb','#995a40','#473534']
               bar(x,y+47-h,12,h,colors[Math.floor(5*rand())]);bar(x+2,y+40-h,8,7,'#0e0e0f')
               bar(x+2,y+49-h,8,4,'#e4d0bd');bar(x+1,y+49-h,1,h-3,'#fff9d740')
             }
           }
         })
         tile('cosmetics','#d58a76',(w,h)=>{
           const bg=g.createLinearGradient(0,0,w,h)
           bg.addColorStop(0,'#edceaa');bg.addColorStop(.693,'#c67b5a');bg.addColorStop(1,'#662736')
           bar(-2,-2,w+4,h+4,bg)
           for(let i=0;i<4;i++){
             const x=34+i*58,y=106+99*rand()
             g.save();g.translate(x,y);g.rotate(.384)
             const col=['#c0324e','#82392e','#ad2e2a','#993132'][i]
             bar(-16,-36,32,65,col);spot(0,-34,18,9,.48,col)
             bar(-20,19,40,27,'#e8bd7a');bar(-22,45,44,90,'#151618')
             bar(-15,23,4,17,'#fff7b8');bar(-14,51,3,72,'#aea297')
             type(0,84,'S','bold 23px Georgia','#d7ac72',26)
             g.restore()
           }
           type(w/2,26,'S E P H O R A','bold 25px Arial','#2a1818',218)
           type(w/2,57,'ROUGE','bold 36px Georgia','#602424',199)
         })
      },function travelPlates(){
         tile('zeroSign','#141819',(w,h)=>{
            g.strokeStyle='#eef1ed';g.lineWidth=4
            g.beginPath();g.arc(43,41,28,0,2*PI);g.stroke()
            type(43,42,'Z','bold 38px Arial','#e9ede8',43)
            type(289,44,'ZERO HALLIBURTON','bold 42px Arial','#fffdf3',402)
         })
         tile('zeroMetal','#d5d8d6',(w,h)=>{
            bar(2,10,w-4,2,'#5e676e');bar(2,h-11,w-4,2,'#818589')
            type(w/2,40,'Z E R O    H A L L I B U R T O N','bold 30px Arial','#1f2527',448)
         })
         tile('zeroFlight','#1b2023',(w,h)=>{
            type(w/2,24,'300  MADISON  AVENUE','bold 20px Arial','#cbd3d5',463)
            type(w/2,53,'NEW YORK     /     EST. 1938','bold 20px Arial','#ebba6c',467)
         })
         tile('zeroOrb','#0f151b',(w,h)=>{
            for(let i=0;i<110;i++){
               const r=.4+rand()*.9
               spot(rand()*w,rand()*h,r,r,0,'#b9c4cfa0')
            }
            const moon=g.createRadialGradient(167,74,2,182,111,102)
            moon.addColorStop(0,'#fff2d7');moon.addColorStop(.47,'#babdc1')
            moon.addColorStop(.76,'#71767c');moon.addColorStop(1,'#252a34')
            spot(147,91,85,85,0,moon)
            for(let i=0;i<276;i++){
               const a=rand()*PI*2,r=rand()*78,s=rand()**4*8+.8
               const x=147+r*sin(a),y=91+r*cos(a),w=s*(1-r/110)
               spot(x,y,w,s,a,'#31364240')
               spot(x+1,y-1.15,w*.847,s*.77,a,'#fffbdf26')
            }
            const wave=g.createLinearGradient(0,149,153,193)
            wave.addColorStop(0,'#dfddd9');wave.addColorStop(1,'#484649')
            g.beginPath();g.moveTo(-3,174)
            for(let i=0;i<=28;i++)g.lineTo(i*10,178+sin(i*.37)*11.4-rand()*11)
            g.lineTo(w+4,h+4);g.lineTo(-4,h+4);g.fillStyle=wave;g.fill()
            bar(7,187,w-14,50,'#14181be6')
            type(w/2,203,'L U N A R','bold 19px Arial','#fffefa',196)
            type(w/2,224,'SAMPLE RETURN    /    1969','bold 12px Arial','#eddebd',194)
         })
         tile('zeroCarry','#c5cdd1',(w,h)=>{
            bar(16,24,21,3,'#762c28')
            type(w/2,29,'ZERO   /   CLASSIC','bold 17px Arial','#262d31',171)
            g.save();g.translate(128,134);g.rotate(-.285)
            const face=g.createLinearGradient(-56,-80,67,80)
            face.addColorStop(0,'#3e4952');face.addColorStop(.24,'#fff4d5')
            face.addColorStop(.51,'#adacab');face.addColorStop(1,'#3e4652')
            bar(-21,-87,42,18,'#1b2225');bar(-16,-82,32,13,'#c3d0d4')
            bar(-54,-67,113,142,'#313c43')
            bar(-59,-72,109,143,face)
            for(let i of [-42,-35,27,34]){
               bar(i+1,-63,3,123,'#24313577');bar(i,-63,1.5,123,'#f3f0e3')
            }
            bar(-21,-52,31,5,'#262a2b')
            for(let s of S)spot(36*s,76,7,6,0,'#232729')
            g.restore()
            bar(11,214,w-22,24,'#dce0de')
            type(w/2,225,'BUILT TO TRAVEL','bold 14px Arial','#242225',204)
         })
      },function useMadisonSheet(){
         ready=true
         if(map){map.needsUpdate=true;set.art=map}
      })
   },true)
   if(ready){map.needsUpdate=true;set.art=map}
   k.onStageCancel?.(()=>{if(set.art!==map&&map.image.width){map.dispose();map.image.width=0}})
}

function johns(q){
   const {H,X,U,glass,k,grade,eco}=q,{B,F,R,G,panel}=H
   const {walls}=window.LibraryCorners.surfaces
   const arches=[],spandrels=[],suits=[],plants=[],lanterns=[]
   const rand=k.rng(117933)
   const palettes=[0x362d29,0x353d37,0x1c242d,0x905434,0x70645a,0xd8bf92,0x332e30,0xad9c89]
   walls(H,a0,(i,w)=>{
      if(i!==0&&i!==3)return
      const side=i===3
      const [x,z]=a0[i],[u,v]=a0[(i+1)%4],a=atan2(z-v,u-x)
      const dx=(u-x)/w,dz=(v-z)/w,W=w/6
      const pose=(along,h,d,spin=0)=>[(x+u)*.5+dx*along-dz*d,h,(z+v)*.5+dz*along+dx*d,a+spin]
      const offset=side?.014:0
      const sill=office+8.317
      B(0,office+10.714+offset,-.227,w-.058,4.91,.546,stone,2)
      B(0,office+8.571+offset,.133,w+.096,.221,.254,linen,2)
      B(0,office+8.018+offset,-.091,w+.224,.478,.591,stone,2)
      B(0,office+4.739+offset,-.09,w+.072,.638,.565,stone,2)
      for(let j=0;j<6;j++){
         const m=(j-2.5)*W
         const gate=side&&j===0
         const pi=side?[1,3,4]:[1,2,4,5]
         const left=j===0?.821:pi.includes(j)?.453:.066
         const right=j===5?.807:pi.includes(j+1)?.453:.066
         const l=m-W*.5+left,r=m+W*.5-right,M=(l+r)*.5,d=r-l
         const floor=gate?room:side?22.946-m*.026:22.702
         arches.push([...pose(m,office,.087),W/4.77,1,1])
         if(j<5)spandrels.push([...pose(m+W*.5,office+11.582,.092),W/4.77,1,1])
         if(j===0||pi.includes(j)){
            const x=m-W*.5+(j===0?.242:0)
            B(x,office+3.596+offset,-.051,j===0?1.127:.903,9.285,.641,stone,2)
            B(x,office+.047+offset,.044,j===0?1.188:.933,.719,.553,beige,2)
            B(x,office+9.118+offset,.081,.824,.374,.224,linen,2)
         }else{
            B(m-W*.5,office+3.672,-.082,.121,9.776,.287,silver,3)
         }
         // A continuous deep reveal separates the two shop-window registers.
         panel(M,office+6.411,-.211,d,2.751,blue,0,4)
         B(M,office+5.094,-.091,d,.121,.448,silver,3)
         B(M,office+7.733,.021,d,.133,.466,silver,3)
         for(let s of S)B(M+s*(d*.5-.053),office+6.427,-.084,.117,2.703,.376,steel,3)
         if(gate)continue
         const top=office+4.412,h=top-floor
         B(M,floor-.294,-.061,d,.754,.537,beige,2)
         B(M,top-.041,.018,d,.173,.476,steel,3)
         glass(M,(top+floor)/2,-.039,d,h)
         for(let s of S)B(M+s*(d*.5-.046),(top+floor)/2,.012,.071,h,.17,steel,3)
         B(M,floor+.119,.019,d,.077,.227,tin,3)
         if((side&&j===2)||(!side&&j===2)){
            B(M,floor+3.711,.129,d-.123,.967,.222,pearl)
            panel(M,floor+3.72,.274,1.646,.943,art.outlet)
            for(let s of S){
               B(M+.921*s,floor+1.731,.051,.077,3.398,.178,iron,3)
               R(M+.173*s,floor+.943,.204,M+.173*s,floor+1.64,.204,.022,silver,3,7)
            }
            B(M,floor+1.758,.062,.067,3.434,.161,iron,3)
            B(M,floor+2.83,.114,1.878,.144,.181,iron,3)
         }
         if(side&&j===5)continue
         U.B(M,floor+.014,-2.283,d+.116,.084,4.368,slate,9)
         U.B(M,top-.133,-2.28,d+.131,.146,4.379,0x686158,0)
         U.B(M,floor+h*.5,-4.423,d+.16,h,.221,walnut,5)
         U.panel(M,floor+h*.531,-4.293,d-.08,h-.076,art.floral)
         for(let j=0;j<3;j++)U.B(M+(j-1)*1.124,top-.271,-2.18,.183,.061,2.913,lit,7)
         U.B(M,floor+.764,-2.616,d*.741,.141,1.111,pine,5)
         for(let t of S)U.B(M+d*.299*t,floor+.422,-2.633,.127,.793,.764,walnut,5)
         for(let t=-2;t<=2;t++){
            const val=palettes[Math.floor(rand()*palettes.length)]
            suits.push([...pose(M+t*.381,floor+.868,-2.626,rand()*.56-.28),.291,.318+rand()*.096,.536,val])
         }
         const width=d*.74
         U.R(M-width*.5,floor+2.061,-1.367,M+width*.5,floor+2.061,-1.367,.028,steel,3,7)
         for(let t of S){
            U.R(M+width*.5*t,floor+.047,-1.367,M+width*.5*t,floor+2.11,-1.367,.033,silver,3,7)
            U.B(M+width*.5*t,floor+.086,-1.367,.089,.084,.751,coal)
         }
         const n=eco?6:9
         if((side&&j===2)||(!side&&j===2))continue
         for(let j=0;j<n;j++){
            const u=(j+.5-n*.5)*width/n,colour=palettes[Math.floor(rand()*palettes.length)]
            plants.push([...pose(M+u,floor+2.07,-1.366,.863+.209*rand()),.727,.916+.151*rand(),.802,colour])
         }
      }
      B(w*.5-.259,office+3.627+offset,.017,1.104,9.329,.584,stone,2)
      B(w*.5-.246,office+.037+offset,.084,1.179,.761,.563,beige,2)
   })
   H.instances('292 · stone archivolts',arches,({B,F,arch,panel,R})=>{
      const r=1.495,y=10.417
      panel(0,9.676,.014,2*r,1.531,black,0,4)
      for(let j=0;j<16;j++){
         const a=j*PI/16,b=(j+1)*PI/16
         F([0,y,.022],[r*cos(a),y+r*sin(a),.022],[r*cos(b),y+r*sin(b),.022],null,black,4)
      }
      arch(0,y,.182,1.523,1.896,1.532,.212,cream,2,17)
      arch(0,y,.226,1.793,1.912,1.823,.076,linen,2,17)
      arch(0,y,.093,1.416,1.531,1.423,.112,silver,3,17)
      for(let s of S){
         B(s*1.719,9.697,.103,.359,1.439,.214,cream,2)
         B(s*1.452,9.691,.087,.078,1.483,.153,steel,3)
         B(s*1.716,y-.013,.193,.558,.136,.314,stone,2)
      }
      B(0,8.894,.052,3.033,.117,.272,steel,3)
      B(0,8.781,.148,3.79,.164,.334,linen,2)
      B(0,9.089,.116,2.971,.041,.143,pearl,3)
      B(0,10.409,.087,2.916,.044,.103,silver,3)
   })
   H.instances('292 · limestone leaves',spandrels,({B,F,R})=>{
      B(0,.127,.114,.414,.429,.214,beige,2,0,0,PI/4)
      F([0,-.692,.25],[.268,.081,.173],[0,.482,.253],null,linen,2)
      F([0,.482,.253],[-.268,.081,.173],[0,-.692,.25],null,cream,2)
      R(0,-.641,.268,0,.394,.266,.031,cream,0,6)
   })
   U.instances('292 · folded cashmere',suits,({B})=>{
      for(let j=0;j<3;j++)B(0,j*.264+.143,0,1,.244,1,j===0?beige:cream,10,j*.065)
   })
   U.instances('292 · coat rails',plants,({B,R,F})=>{
      R(0,.034,0,0,-.234,0,.028,pearl,3,5)
      for(let s of S){
         R(0,-.121,0,.29*s,-.26,0,.033,pine,5,5)
         B(.298*s,-.617,0,.164,.743,.201,cream,10,.033,.09,.164*s)
      }
      B(0,-.788,.012,.512,1.014,.219,white,10)
      B(0,-.739,.129,.023,.853,.035,tin)
   })
   G(-39.609,room,entry,Q,()=>{
      // Narrow porter's room by the last bay on Madison.
      H.B(0,1.898,-6.819,4.746,4.241,.209,pine,5)
      for(let s of S){
         H.B(s*2.32,1.816,-3.343,.178,4.371,6.947,walnut,5)
         H.B(s*1.768,2.128,.516,.227,4.564,.733,steel,3)
         H.B(s*1.282,1.402,.429,.08,2.782,.154,bronze,3)
         glass(s*1.529,1.391,.421,.42,2.684)
         H.B(s*1.091,1.355,-.015,.098,2.703,1.087,bronze,3)
      }
      H.B(0,2.889,.536,3.852,.189,.741,steel,3)
      H.B(0,3.549,.221,3.921,1.158,.221,wood,5)
      H.panel(0,3.506,.397,1.406,.691,art.number)
      H.B(0,4.167,.327,4.588,.291,1.081,tan,2)
      H.B(0,4.017,-3.311,4.737,.164,6.761,pine,5)
      U.B(0,-.094,-3.331,4.685,.188,6.669,beige,9)
      for(let i=0;i<4;i++)for(let s of S)U.B(.879*s,3.901,-.731-i*1.671,.354,.079,.308,lit,7)
      U.B(-.599,.462,-4.908,2.839,.88,.715,walnut,5)
      U.B(-.599,.977,-4.908,2.968,.151,.869,stone,2)
      U.panel(-.519,2.382,-6.638,3.259,.51,art.street)
      U.B(-1.049,1.211,-4.921,.312,.396,.101,ink)
      U.B(-1.081,1.476,-4.884,.592,.364,.071,post)
      for(let s of S){
         U.B(2.16*s,1.631,-3.937,.131,1.264,.274,lit,7)
         U.B(2.226*s,1.615,-3.944,.123,1.416,.472,brass,3)
      }
      const a=-1.171,b=1.171
      F([a,0,0],[a,grade.checkin(-37.803,entry-a)-room,1.806],[b,grade.checkin(-37.803,entry-b)-room,1.806],[b,0,0],ash,6)
   })
}

function mat(x,z,w,d,h,fn,shade=1){
   // Triangulated threshold and corner apron. Use the same continuous
   // profile for each short diagonal as the live camera follows.
   const q=(u,v)=>[x+u*w,fn(x+u*w,z+v*d),z+v*d]
   return F=>{
      for(let i=0;i<h;i++)for(let j=0;j<shade;j++)
         F(q(i/h,j/shade),q(i/h,(j+1)/shade),q((i+1)/h,(j+1)/shade),q((i+1)/h,j/shade),0x8d908f,13)
   }
}
function portals(q){
   const {H,J,glass,grade}=q,{B,F,G,R,panel,frame}=H
   mat(east,-56.118,corner-east,north+56.118,5,grade.apron,4)(F)
   mat(corner,north,-41.353-corner,nook-north,4,grade.apron,6)(F)
   mat(corner,-56.118,-41.353-corner,north+56.118,5,grade.apron,6)(F)
   mat(west,south,east-west,3.435-south,6,grade.vestibule,2)(F)
   function rack(x,y,z,w,h,f=0,turn=true){
      G(x,y,z,f,()=>{
         const W=w*.5,H=h*.5
         for(let s of S){
            B(s*(W-.077),H,.114,.167,h,.236,steel,3)
            B(s*1.217,1.563,.03,.135,3.133,.311,tin,3)
            if(turn){
               const cx=s*(W+1.117)*.5
               G(cx,0,-.091,0,()=>{
                  const rad=(W-1.375)*.48
                  // Rolled stainless headers, the dark motor band, and
                  // recessed ring light over a four-leaf revolving door.
                  R(0,2.748,0,0,2.844,0,rad+.097,post,3,20)
                  R(0,2.835,0,0,3.056,0,rad+.12,steel,3,20)
                  J.R(0,2.863,0,0,2.919,0,rad+.134,granite,0,20)
                  J.R(0,3.038,0,0,3.089,0,rad+.146,pearl,3,20)
                  J.R(0,2.722,0,0,2.751,0,rad*.908,lit,7,18)
                  J.R(0,2.713,0,0,2.727,0,rad*.81,smoke,3,18)
                  R(0,0,0,0,2.814,0,.071,silver,3,8)
                  J.R(0,.014,0,0,.329,0,.132,ink,3,8)
                  J.R(0,2.496,0,0,2.766,0,.157,post,3,8)
                  J.B(0,2.923,rad+.135,.338,.164,.062,coal,0)
                  J.B(0,2.918,rad+.171,.191,.023,.011,lit,7)
                  for(let j=0;j<2;j++)G(0,0,0,Q*j+.17*s,()=>{
                     glass(0,1.451,.01,rad*1.919,2.524)
                     B(0,1.221,.00,rad*1.92,.058,.051,steel,3)
                     B(0,2.631,.001,rad*1.891,.047,.054,slate,3)
                     B(0,.158,-.003,rad*1.893,.179,.044,steel,3)
                     for(let t of S){
                        B(rad*t*.958,1.411,.008,.045,2.656,.044,silver,3)
                        J.B(rad*t*.522,1.131,t*.108,rad*.689,.034,.032,tin,3)
                        for(let y of [.236,.812])J.B(rad*t*y,1.131,t*.068,.032,.031,.119,steel,3)
                     }
                  })
                  // Curved stationary outer jambs. Their tangent
                  // segments stop short of the open, accessible doors.
                  for(let t of S)for(let j=-1;j<=1;j++){
                     const arc=(rad+.028),a=t*Q+j*.417
                     G(arc*sin(a),0,arc*cos(a),a,()=>{
                        glass(0,1.409,0,arc*.423,2.526)
                        J.B(0,1.092,.016,arc*.426,.041,.042,tin,3)
                        J.B(0,2.626,.013,arc*.43,.099,.046,slate,3)
                        if(j)B(j*arc*.21,1.388,.02,.036,2.602,.046,steel,3)
                     })
                  }
               })
            }
            B(s*(W+1.221)/2,2.943,.081,W-1.222,.153,.227,pearl,3)
            if(!turn)glass(s*(W+1.221)/2,1.429,.063,W-1.249,2.887)
            G(s*1.131,0,-.181,-s*1.461,()=>{
               frame(-s*.538,1.426,0,1.092,2.731,.078,.132,steel,3)
               glass(-s*.537,1.424,.012,1.031,2.649)
               // Pulls, pivots and drop seals on the pair held open.
               R(-s*.814,.872,-.127,-s*.814,1.74,-.127,.023,pearl,3)
               J.B(-s*.537,.179,.012,.913,.121,.107,tin,3)
               J.B(-s*.904,1.122,.017,.069,.173,.114,slate,3)
               for(let y of [.956,1.591])J.B(-s*.814,y,-.068,.062,.052,.132,steel,3)
               for(let y of [.277,2.587])J.B(-s*.039,y,-.072,.126,.141,.074,post,3)
            })
         }
         glass(0,(h+3.03)/2,.018,w-.144,h-3.042)
         B(0,2.962,.017,w,.156,.264,silver,3)
         B(0,h-.076,.054,w,.136,.179,silver,3)
         for(let j=-2;j<=2;j++){
            let u=j*w/6
            B(u,(h+3.036)*.5,.093,.064,h-3.096,.168,tin,3)
         }
         if(h>5.6)B(0,5.144,.037,w,.064,.173,steel,3)
         J.B(0,3.124,.207,2.578,.128,.379,post,3)
         J.B(0,3.044,.358,2.448,.041,.057,lit,7)
         J.B(0,3.076,.411,.277,.126,.081,ink,3)
         for(let s of S){
            J.B(s*1.202,.192,.052,.191,.324,.331,slate,3)
            J.B(s*1.221,1.175,.211,.129,.493,.106,post)
            J.B(s*1.221,1.192,.272,.103,.262,.037,black)
            J.B(s*1.221,1.274,.298,.068,.032,.017,0xa5dfae,7)
            J.B(s*(W-.097),.169,.116,.187,.396,.273,ink,3)
         }
         B(0,.027,.093,2.286,.043,.226,tin,3)
         for(let j=0;j<3;j++)B(0,.054,.049+j*.049,2.204,.013,.025,post)
      })
   }
   rack(school,low,north,corner-east,5.292,PI)
   rack(corner,low,avenue,nook-north,5.293,Q)
   rack(back,rear,south,east-west,7.898,.0,true)
   // Recessed vestibule beneath a two-way cantilever at 42nd and Madison.
   B(-46.848,low+5.358,-49.032,9.883,.193,13.121,granite,3)
   B(-46.871,low+5.921,-55.507,9.986,1.079,.241,stone,6)
   B(-42.009,low+5.906,-49.002,.259,1.127,13.059,stone,6)
   for(let x of [-50.102,-47.651,-45.206,-42.736])for(let z of [-54.718,-52.361,-49.534,-46.852,-44.237]){
      if(x<-44.984&&z> -52.214)continue
      J.R(x,low+5.215,z,x,low+5.283,z,.138,post,3,8)
      J.R(x,low+5.201,z,x,low+5.23,z,.104,lit,7,8)
   }
   for(let z of [-55.14,-52.98,-50.824,-48.656,-46.47,-44.31]){
      let w=z< -52?9.718:3.274
      J.B(-41.994-w*.5,low+5.263,z,w,.027,.037,coal)
   }
   for(let x of [-50.998,-49.354,-47.712,-46.078,-44.424,-42.793]){
      let w=x< -45?3.531:12.907
      J.B(x,low+5.257,-55.417+w*.5,.029,.021,w,coal)
   }
   B(east-.138,low+2.498,-53.588,.368,5.88,3.814,stone,6)
   B(-43.624,low+2.482,nook+.091,3.596,5.907,.281,stone,6)
   // Buff stainless recesses and safety notices on each gate return.
   // The adjacent office identities stand proud of the limestone.
   function camera(u,y,z,angle){
      J.B(u,y+.167,z+.009,.234,.241,.113,granite,3)
      J.B(u,y+.164,z+.16,.109,.084,.276,silver,3)
      J.R(u,y-.039,z+.286,u,y+.209,z+.286,.067,silver,3,8)
      G(u,y,z+.29,angle,()=>{
         J.B(0,.03,.051,.163,.121,.358,pearl,3,0,.26)
         J.B(0,-.011,.193,.133,.092,.095,ink,0,0,.26)
         J.R(0,-.009,.208,0,-.017,.267,.037,steel,3,8)
         J.R(0,-.017,.266,0,-.024,.281,.026,black,0,7)
      })
   }
   for(let [x,z,a,w,side] of [[east+.046,-53.537,Q,3.626,1],[-43.566,nook-.05,PI,3.446,-1]]){
      G(x,low,z,a,()=>{
         J.B(0,.084,.035,w,.549,.093,slate,6)
         J.B(0,.352,.079,w-.017,.048,.051,tin,3)
         J.B(0,4.764,.071,w-.016,.143,.173,steel,3)
         J.B(0,4.691,.103,w-.081,.036,.094,lit,7)
         for(let s of S){
            J.B(s*(w*.5-.031),2.522,.02,.037,4.336,.062,slate,3)
            J.B(s*.91,2.598,.03,.029,.076,.057,steel,3)
         }
         panel(0,2.698,.055,2.342,.434,art.mad)
         J.B(-side*.841,1.618,.038,.793,.206,.053,steel,3)
         J.panel(-side*.841,1.618,.073,.76,.17,art.notice)
         camera(side*1.127,4.068,.065,-side*.761)
      })
   }
   for(let [x,z,a]of [[east-1.824,-55.563,PI],[-41.908,nook+1.323,Q]]){
      G(x,low,z,a,()=>{
         B(0,2.56,0,3.727,5.819,.255,stone,6)
         B(0,.075,.107,3.722,.964,.223,granite,6)
         B(0,.563,.187,3.71,.051,.117,tin,3)
         panel(0,2.993,.18,1.594,1.081,art.company)
         panel(0,2.188,.182,1.697,.427,art.cibc)
         panel(0,1.612,.183,1.802,.343,art.mad)
         J.B(0,2.451,.148,1.713,.014,.021,tin,3)
         J.B(0,1.879,.148,1.713,.015,.021,tin,3)
         for(let s of S){
            B(s*1.771,2.903,.129,.036,4.597,.047,post,3)
            J.B(s*1.662,.283,.217,.067,.11,.027,steel,3)
         }
         B(0,4.733,.214,.314,.195,.388,steel,3)
         B(0,4.611,.289,.257,.071,.164,white,7)
      })
   }
   // 41st Street. The opening sits behind the curtain and steel soffit.
   B(back,30.251,.977,east-west,.189,3.364,bronze,3)
   B(west-.082,25.381,.988,.279,9.643,3.264,stone,6)
   B(east+.079,25.386,.988,.253,9.637,3.274,stone,6)
   J.B(back,30.143,1.047,8.876,.043,2.527,lit,8)
}
function podium(q){
   const {H,J,k,E,glass,grade,eco}=q,{B,G,panel,R}=H
   const base=low+10.572
   // A transparent two-storey corner. The floor at mezzanine height is
   // recessed, preserving the amber gallery visible from across 42nd.
   function gallery(x,z,w,a,gate=false){
      G(x,0,z,a,()=>{
         const start=low+6.391,h=base-start
         const n=round(w/1.576)
         B(0,low+5.911,-.018,w,1.065,.316,stone,6)
         B(0,base-.103,-.082,w,a===PI?.179:.161,.323,post,3)
         if(gate){
            glass(0,start+h*.5,-.061,w,h)
         }else{
            panel(0,start+h*.5,-1.363,w,h+.201,walnut,0,5)
            B(0,base-.152,-.781,w,.158,1.526,0xe5b173,8)
            glass(0,start+h*.5,-.061,w,h)
            for(let j=0;j<n;j++){
               let u=(j+.5-n*.5)*w/n
               if(j%5!==1)J.B(u,base-.289,-.933,.814,.077,.309,lit,7)
               J.B(u,start+.397,-.982,1.416,.674,.71,0x544234,5)
               J.B(u,start+.911,-.934,.72,.493,.061,black,3)
            }
         }
         for(let j=0;j<=n;j++){
            let u=(j-n*.5)*w/n
            B(u,start+h*.5,.066,.071,h,.197,j%3===0?pearl:steel,3)
         }
         B(0,start+h*.564,.038,w,.076,.19,steel,3)
      })
   }
   gallery(-46.884,-55.52,9.745,PI,true)
   gallery(-77.231,-55.564,50.974,PI)
   gallery(-41.971,-49.046,12.868,Q,true)
   gallery(-42.017,-20.067,45.139,Q)
   // Warm rear wall of the glazed corner volume.
   B(-47.478,low+8.534,-46.058,.172,4.133,6.791,0xb98754,5)
   B(-50.16,low+8.581,-49.499,5.371,4.008,.181,0x986238,5)
   for(let j=0;j<5;j++){
      B(-45.862,base-.211,-53.839+j*2.117,5.076,.113,.223,lit,7)
      B(-45.642,low+6.442,-53.891+j*2.148,3.771,.056,.229,steel,3)
   }
   // East 41st service facade and its long band of black louvres.
   const left=-116.678,right=west
   B((left+right)*.5,25.519,2.281,right-left,9.791,.401,beige,6)
   B((left+right)*.5,28.911,2.489,right-left,1.913,.221,post,12)
   for(let j=0;j<17;j++)B((left+right)*.5,28.017+j*.11,2.619,right-left,.034,.088,steel,3)
   B((left+right)*.5,30.217,2.475,right-left,.366,.327,silver,3)
   for(let [x,w]of [[-108.361,8.416],[-84.864,6.668],[-70.922,3.293]]){
      const y=grade.grade(x,2.549)
      B(x,y+2.452,2.582,w,4.962,.146,coal)
      B(x,y+2.29,2.688,w-.359,4.576,.151,steel,12)
      B(x,y+4.987,2.681,w+.178,.266,.216,stone,6)
      for(let s of S){
         const a=x+s*(w*.5-.446)
         R(a,y,2.867,a,y+1.027,2.867,.082,honey,0,9)
         R(a,y+.791,2.867,a,y+.896,2.867,.087,black,0,9)
         B(x+s*(w*.5+.217),y+3.243,2.629,.158,.356,.292,tin,3)
      }
   }
   B(-46.911,25.184,2.299,9.72,10.441,.351,stone,6)
   B(-46.928,28.311,2.501,9.677,3.972,.131,silver,6)
   panel(-46.911,28.308,2.628,9.741,3.968,blue,0,4)
   for(let j=-3;j<=3;j++)B(-46.911+j*1.572,28.326,2.698,.086,4.036,.152,tin,3)
   for(let x of [west-.85,east+.838]){
      B(x,25.544,2.722,.319,.293,.484,silver,3)
      B(x,25.38,2.821,.184,.051,.213,lit,7)
   }
}
// One hard-sided case with a radiused shell, pressed twin ribs, wheel
// pods and retractable handle. Every size and finish shares this mesh.
function caseModel({F,B}){
   const edge=[],front=[]
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const a=(j+i*.5)*Q,s=j===0||j===3?1:-1,t=j<2?1:-1
      const x=s*.405+.095*cos(a),y=.527+t*.372+.063*sin(a)
      edge.push([x,y,.398]);front.push([x*.927,.527+(y-.527)*.945,.497])
   }
   for(let j=0;j<12;j++){
      let a=edge[j],c=edge[(j+1)%12],d=front[j],e=front[(j+1)%12]
      let r=[a[0],a[1],-.448],s=[c[0],c[1],-.448]
      F(d,e,[0,.527,.497],null,white,14)
      F(a,c,e,d,pearl,14)
      F(r,s,c,a,stone,14)
      F(s,r,[0,.527,-.448],null,ash,14)
   }
   for(let s of S){
      // Two vertical raised ribs on each side of the case.
      for(let n of [.273,.356]){
         const x=s*n
         F([x-.029,.18,.498],[x,.188,.541],[x,.866,.541],[x-.029,.874,.498],ash,14)
         F([x,.188,.541],[x+.024,.18,.498],[x+.024,.874,.498],[x,.866,.541],white,14)
      }
      F([s*.505,.181,-.046],[s*.505,.188,.024],[s*.505,.879,.024],[s*.505,.886,-.046],coal)
      B(s*.193,.99,.001,.033,.098,.103,iron,3)
      B(s*.349,.063,.012,.142,.126,.263,black)
   }
   B(0,1.038,.002,.441,.038,.114,ink,3)
   F([-.173,.804,.512],[.173,.804,.512],[.173,.859,.512],[-.173,.859,.512],coal)
   F([-.121,.82,.515],[.121,.82,.515],[.121,.841,.515],[-.121,.841,.515],pearl,7)
}
// Madison Avenue's historical Zero Halliburton showroom. The return from
// 42nd climbs almost 2.5 m. Four display terraces follow the grade, with
// a clear entrance in the long glazed elevation. Local +X is north.
function showroom(q){
   const {H,J,k,glass,grade,eco}=q
   const {G}=H,{B,R,panel}=J
   const P=10.394,step=P/6
   const cases=[],tones=[0xbbc1c6,0x293038,0xd9d0b6,0x873438,0x3d4e69,0x84878a,0xbca67b,0xdae1e5]
   const levels=[20.173,20.721,21.487,22.029]
   const deck=24.976
   const luggage=(x,y,z,a,h,t,w=.664,d=.362)=>cases.push([x,y,z,a,h*w,h,h*d,tones[t%8]])
   G(-42.017,0,-24.742,Q,()=>{
      for(let i=0;i<=24;i++){
         if(i===15)continue
         const u=(i-15)*step
         const y=grade.grade(-42.017,-24.742-u)-.129
         H.B(u,(y+25.237)*.5,-.067,.087,25.237-y,.196,steel,3)
         B(u,(y+25.173)*.5,.042,.017,25.173-y,.027,pearl,3)
      }
      H.B(-P*.5,25.119,-.017,P*4,.206,.317,granite,3)
      H.B(-P*.5,25.014,.146,P*4-.069,.048,.067,silver,3)
      B(-P*.5,24.984,-1.139,P*4-.075,.087,.157,steel,3)
      for(let [u,y] of [[-P*2.498,22.029],[P*1.498,20.173]]){
         H.B(u,(y+24.777)*.5,-4.277,.239,25.527-y,8.693,stone,6)
         B(u,(y+24.774)*.5,-.111,.494,25.583-y,.388,iron,3)
      }
      // Upright jambs and chrome gate cap align with one complete module.
      const door=20.316
      for(let s of S){
         H.B(s*step,(door+23.494)*.5,.014,.121,23.494-door,.247,slate,3)
         H.B(s*.042,(door+23.427)*.5,-.058,.063,23.427-door,.193,steel,3)
         B(s*.864,door+.147,-.021,1.612,.249,.141,iron,3)
         B(s*.211,door+1.347,.181,.039,1.217,.053,silver,3)
         for(let y of [.91,1.807])B(s*.211,door+y,.096,.055,.049,.197,steel,3)
         B(s*.846,door+1.913,-.097,.536,.013,.032,pearl)
         B(s*.863,door+1.948,-.098,.739,.019,.031,pearl)
      }
      H.B(0,door-.227,-.014,3.496,.462,.367,coal,3)
      H.B(0,door+.017,.113,3.448,.031,.387,silver,3)
      H.B(0,23.532,.074,3.674,.203,.462,slate,3)
      H.B(0,24.173,.051,5.673,.927,.403,coal,3)
      H.panel(0,24.171,.265,5.499,.851,art.zeroSign)
      B(0,23.694,.191,5.614,.036,.217,white,7)
      B(0,24.665,.157,5.674,.041,.177,silver,3)
      function front(u,y,w){
         const height=25.054-y
         H.B(u,y-.659,-.115,w-.033,1.406,.268,granite,6)
         H.B(u,y+.065,-.048,w-.051,.072,.193,steel,3)
         glass(u,y+height*.5,-.128,w-.054,height)
      }
      function wing(j){
         const center=P*(1-j),y=levels[j],h=deck-y,w=P-.038
         const n=j%2?0x49525c:0x37414b
         if(j===1){
            for(let s of S){
               front(s*step*2,y,step*2)
               B(s*step*2,y-.227,-1.832,step*2-.018,.454,3.382,tin,6)
               B(s*step,y-.024,-1.822,.054,.057,3.361,pearl,3)
            }
            glass(0,(door+25.054)*.5,-.128,step*2-.041,25.054-door)
            J.F([-step,door,-.072],[step,door,-.072],[step,y,-3.541],[-step,y,-3.541],coal,13)
            B(0,y-.197,-6.057,w,.394,5.048,tin,6)
         }else{
            front(center,y,w)
            B(center,y-.481,-4.359,w,.962,8.454,tin,6)
         }
         B(center,deck+.058,-4.416,w+.017,.131,8.527,ash,11)
         B(center,y+h*.5,-8.625,w+.009,h+.149,.239,n)
         B(center,y+.182,-8.463,w-.003,.329,.139,smoke,3)
         for(let i=0;i<5;i++){
            const u=center+(i-2)*1.738
            B(u,deck-.026,-4.286,.217,.054,7.152,coal)
            B(u,deck-.059,-4.271,.059,.017,7.031,white,7)
            for(let z of [-.774,-3.713,-6.377]){
               R(u,deck-.081,z,u,deck-.238,z,.089,post,3,8)
               R(u,deck-.232,z,u,deck-.256,z,.078,lit,7,8)
            }
         }
         for(let s of S){
            const col=center+4.759*s
            B(col,y+h*.5,-1.047,.221,h,.241,steel,3)
            B(col,y+h*.5,-.906,.143,h-.196,.063,0xceebff,7)
            B(col,y+.149,-1.013,.324,.284,.358,slate,3)
            B(col,y+h*.5,-6.434,.228,h,.203,steel,3)
            B(col,y+h*.5,-6.313,.163,h-.134,.06,white,7)
         }
         // Satin wall bands and brackets behind the product bays.
         for(let row=0;row<3;row++){
            const h=y+.384+row*.906
            B(center,h,-8.083,w-.426,.076,.698,silver,3)
            B(center,h-.034,-7.731,w-.478,.051,.053,lit,7)
            for(let i=0;i<5;i++){
               const x=center+(i-2)*1.623
               if(i===j||i===j+1||j===1&&i===0||row===2&&eco)continue
               luggage(x,h+.043,-8.091,.21*sin(j*3.56+row+i),(j===3?.564:.656)+.051*cos(i*6.55+row),i+j*4+row)
            }
         }
         const x=center+(j-1.5)*1.623
         B(x,y+1.499,-7.736,2.653,2.783,.167,iron,3)
         panel(x,y+1.49,-7.633,2.59,2.636,j%2?art.zeroCarry:art.zeroOrb)
         // Suspended individual cases and a low white display island.
         for(let s of S){
            const a=(s===1?j:j+1)%3
            const u=center+s*3.46
            const c=u+(j%2?s*.074:-s*.18)
            const v=-1.139
            if(a===2){
               B(c,y+h*.5,-1.287,1.492,h-.116,.164,coal)
               B(c,y+1.676,-1.186,1.524,1.644,.096,steel,3)
               panel(c,y+1.673,-1.122,1.482,1.491,j%2?art.zeroOrb:art.zeroCarry)
               panel(c,y+.72,-1.194,1.413,.218,art.zeroMetal)
            }else{
               const t=.347*s* (j%2?-1:1),height=a?.805:.769
               const drop=y+1.526+.197*sin(j*1.48+s)
               luggage(c,drop,v,t,height,j*4+(a?5:0))
               for(let w of S){
                  const dx=height*.126*w
                  const x=c+dx*cos(t),z=v-dx*sin(t)
                  R(x,deck-.019,z,x,drop+height*1.039,z,.008,iron,3,4)
               }
               B(c,y+.304,-1.234,1.391,.603,.867,pearl)
               B(c,y+.616,-1.226,1.433,.056,.891,steel,3)
               B(c,y+.571,-.79,1.357,.024,.033,white,7)
               panel(c,y+.366,-.782,1.164,.169,art.zeroFlight)
               luggage(c+s*.282,y+.646,-1.082,-s*.106,.571,j*2+a+1)
               luggage(c-s*.313,y+.646,-1.346,s*.161,.51,j+2,.984,.408)
            }
         }
         if(j===1){
            B(0,y+.516,-5.653,3.927,1.044,.936,post)
            B(0,y+1.048,-5.653,4.039,.099,.993,silver,3)
            B(0,y+.981,-5.172,3.91,.036,.063,lit,7)
            panel(0,y+.593,-5.153,2.717,.412,art.zeroSign)
            B(-.983,y+1.244,-5.849,.132,.357,.17,steel,3)
            B(-.981,y+1.424,-5.835,.711,.448,.097,ink,3,0,-.092)
            B(-.51,y+1.153,-5.379,.213,.147,.194,coal,0,0,.219)
            luggage(1.169,y+1.098,-5.637,.249,.493,4,1.307,.416)
         }else{
            // A stepped podium, offset across the aisle from the cases
            // hung on each side of the bay.
            const x=center+(j===3?-.296:.318),v=j===2?-2.354:-1.746
            B(x,y+.31,v,2.989,.617,1.439,ash,3)
            B(x,y+.624,v,3.032,.039,1.478,cream)
            B(x,y+.863,v-.336,2.964,.449,.689,j===2?iron:smoke,3)
            B(x,y+1.1,v-.334,2.973,.038,.704,pearl)
            B(x,y+.173,v+.689,3.006,.051,.113,0xb5d5e7,7)
            for(let i=-1;i<=1;i++){
               const size=.729+.091*cos(j*1.312+i)
               luggage(x+i*.926,y+.644,v+.364,-.322*i,.632,j+i+3)
               luggage(x+i*.849,y+1.124,v-.346,-.132+i*.251,size,j+i+5)
            }
            if(j===2){
               B(x,24.192,v,3.652,.68,.123,black)
               panel(x,24.188,v+.073,3.551,.553,art.zeroSign)
               for(let t of S)R(x+1.477*t,24.514,v,x+1.477*t,deck,v,.018,tin,3,6)
            }else{
               B(x,24.517,v,3.676,.512,.141,pearl,3)
               panel(x,24.518,v+.076,3.415,.478,art.zeroMetal)
               for(let t of S)R(x+1.632*t,24.747,v,x+1.632*t,deck,v,.017,tin,3,6)
            }
         }
      }
      k.phases(function casesNorth(){wing(0)},function zeroEntry(){wing(1)},
         function caseDisplays(){wing(2)},function caseReturn(){wing(3)},
         function travelInventory(){J.instances('Madison · travel cases',cases,caseModel)})
   })
}
// The 45-foot 42nd Street jewel case adjoins the longer beauty frontage.
// Use real counters, stepped busts and recessed light tracks behind the plate.
function jewelry(q){
   const {H,E,glass,grade,eco}=q
   const x=-62.412,z=-55.532,w=14.272,n=8,p=w/n
   const y=grade.grade(x,z)+.058,h=low+5.363-y
   const rosewood=0x512f27,garnet=0x59262c,alloy=0xc5a078
   H.G(x,y,z,PI,()=>{
      const {B,R,panel,lathe,sphere,G}=E
      H.B(0,-.476,-.107,w,.959,.288,ash,6)
      H.B(0,h-.124,-.082,w,.216,.312,steel,3)
      glass(0,h*.5,-.073,w,h)
      H.B(0,h-.741,.047,w-.117,1.051,.291,rosewood,5)
      H.panel(0,h-.716,.213,6.716,.859,art.pearlSign)
      H.B(0,h-1.24,.194,w-.119,.039,.071,honey,7)
      for(let i=0;i<=n;i++){
         const u=(i-n*.5)*p
         H.B(u,h*.5,-.043,.091,h,.162,i%2===0?bronze:steel,3)
         if(i!==n){R(u+p*.5,3.946,-1.302,u+p*.5,4.405,-1.302,.028,bronze,3,5);B(u+p*.5,3.911,-1.302,.211,.102,.269,lit,7)}
      }
      H.B(0,3.341,.032,3.677,.213,.322,brass,3)
      H.B(0,.033,.038,3.611,.076,.371,steel,3)
      for(let s of S){
         const t=s*(p-.056)
         H.B(t,1.697,.018,.094,3.377,.168,brass,3)
         H.B(s*.048,1.646,.022,.061,3.333,.144,brass,3)
         H.B(s*.169,1.201,.179,.043,1.387,.044,brass,3)
         for(let a of S)H.B(s*.17,1.197+a*.514,.12,.051,.054,.133,steel,3)
         H.B(s*.908,.219,-.017,1.589,.217,.163,brass,3)
         H.B(s*4.473,.213,-.133,5.337,.544,.317,granite,6)
         H.B(s*4.481,.456,.038,5.311,.079,.097,steel,3)
         H.B(s*4.476,3.517,.052,5.294,.076,.135,steel,3)
         H.B(s*6.991,2.079,-2.147,.249,4.635,4.197,walnut,5)
         const axis=4.461*s
         B(axis,2.136,-1.147,1.576,2.673,.211,bronze,3)
         panel(axis,2.139,-1.034,1.452,2.53,s>0?art.earrings:art.pearls)
         B(axis,.627,-1.096,1.483,.532,.428,rosewood,5)
         B(axis,.86,-1.11,1.534,.061,.438,lit,7)
         B(axis,1.914,-4.313,5.382,4.253,.242,garnet,5)
         B(axis,1.028,-3.639,5.114,.955,1.132,walnut,5)
         B(axis,1.506,-3.635,5.166,.087,1.188,pearl,1)
         for(let j=0;j<4;j++){
            const X=(2.594+1.261*j)*s
            B(X,2.513,-4.123,1.078,1.697,.132,alloy,3)
            panel(X,2.52,-4.036,.977,1.552,j%2?art.pearls:art.earrings)
         }
      }
      panel(.792,1.842,.012,.827,.242,art.hours)
      B(0,1.862,-4.321,3.789,4.283,.198,walnut,5)
      B(0,.821,-3.104,3.687,1.131,.914,walnut,5)
      B(0,1.389,-3.089,3.742,.123,.991,beige,1)
      B(0,2.72,-4.16,3.571,.548,.217,rosewood,5)
      panel(0,2.729,-4.041,3.486,.467,art.pearlSign)
      B(0,.014,-2.242,13.983,.083,4.224,beige,9)
      B(0,4.411,-2.136,w,.156,4.286,linen,11)
      for(let [u,i] of [[-6.248,0],[-2.664,1],[2.664,2],[6.248,3]]){
         const c=[black,plum,linen,ink][i]
         G(u,0,-.995,sin(i*2.418)*.269,()=>{
            B(0,.633,0,1.431,.326,.878,rosewood,5)
            B(0,.766,0,1.464,.063,.932,brass,3)
            B(0,.962,0,1.402,.329,.812,walnut,5)
            B(0,1.127,0,1.471,.079,.919,white,1)
            for(const s of S){
               R(s*.679,1.146,.417,s*.679,2.091,.417,.017,brass,3,5)
               B(s*.679,2.083,0,.037,.042,.869,brass,3)
               B(.019,2.081,s*.409,1.37,.046,.033,alloy,3)
            }
            B(0,2.094,.046,1.331,.012,.132,lit,7)
            lathe(0,1.137,-.049,[[.219,0],[.214,.148],[.286,.432],[.197,.493],
               [.123,.554],[.102,.716],[.017,.724]],c,0,10)
            // Necklace follows the curvature of each display form.
            const steps=eco?6:12
            let last
            for(let s=0;s<=steps;s++){
               const t=s*2/steps-1,pt=[.167*t,1.371+.303*t*t,.21-.185*t*t]
               if(last)R(...last,...pt,.013,alloy,7,4)
               last=pt
            }
            sphere(0,1.353,.221,.047,.068,.019,i%2?amber:pearl,7)
            for(let s of S){
               B(.493*s,1.255,.171,.289,.182,.236,c,0,0,-.289)
               sphere(.491*s,1.374,.187,.053,.044,.05,i%2?brass:straw,3)
            }
         })
      }
   })
}

function sephora(q){
   const {H,E,glass,eco,k}=q
   const z=-55.556,x=-86.069,w=33.103,d=25.429
   const y=20.126,t=low+5.372,h=t-y
   const rand=k.rng(718293)
   H.G(x,y,z,PI,()=>{
      const {B,panel,instances}=E
      const m=-.582
      // Recess the paired doors into the kerb instead of leaving the
      // shopping windows' raised granite base across their threshold.
      H.B(0,-.484,-.131,w,.927,.402,ash,6)
      for(let s of S){
         const l=m+s*1.773,r=s*w*.5,x0=(l+r)*.5
         H.B(x0,.147,-.124,abs(r-l),.407,.419,slate,6)
         H.B(x0,.372,.004,abs(r-l)-.023,.066,.257,steel,3)
      }
      H.B(0,h-.131,.016,w,.347,.381,silver,3)
      H.B(w*.5-2.187,h*.5,-.096,4.369,h,.381,stone,6)
      H.B(-w*.5+1.687,h*.5,-.097,3.369,h,.381,stone,6)
      glass(m,h*.5,-.028,d,h)
      for(let j=0;j<=13;j++){
         const u=m+(j/13-.5)*d,cut=(j===6||j===7)?3.433:.036
         H.B(u,(h+cut)*.5,.039,.063,h-cut,.157,silver,3)
         if(cut<1)H.B(u,1.91,.127,.017,3.127,.023,slate,3)
      }
      H.B(m,-.081,.071,3.587,.283,.492,slate,6)
      H.B(m,.066,.216,3.497,.024,.244,silver,3)
      for(let j=0;j<4;j++)H.B(m,.082,.143+j*.046,3.46,.014,.017,coal,0)
      for(let s of S){
         H.B(m+s*.847,.158,.113,1.593,.142,.13,ink,3)
         H.B(m+s*.842,.246,.119,1.608,.035,.162,steel,3)
         H.B(m+s*.855,3.184,.128,1.563,.114,.139,black,3)
         H.B(m+s*1.687,1.749,.166,.058,3.358,.084,black,3)
         for(let row of [1.112,1.646])H.B(m+s*.211,row,.209,.059,.047,.171,tin,3)
         for(let j=0;j<4;j++)H.B(m+s*.862,1.721-j*.051,.004,[.461,.579,.419,.347][j],.014,.017,pearl,0)
      }
      B(m,.041,-1.167,3.371,.067,2.139,ink,0)
      for(let i=-11;i<=11;i++)B(m+i*.139,.079,-1.146,.041,.014,1.936,slate,0)
      for(let s of S){
         const u=m+7.598*s
         B(u,1.994,-.667,5.993,4.226,.491,white)
         for(let i=0;i<9;i++)B(u,.301+i*.441,-.369,5.862,.193,.126,black)
         panel(u,1.861,-.248,1.856,3.25,s<0?art.cosmetics:art.skin)
      }
      for(let j=-2;j<=2;j++){
         const u=m+j*5.381
         B(u,1.85,-5.321,5.242,4.651,.156,ink)
         B(u,4.596,-2.834,5.337,.158,5.414,cream)
         B(u,j?.036:-.028,-2.641,5.271,.113,5.263,beige,9)
         if(abs(j)===2)panel(u,1.838,-4.971,2.157,3.246,art.pastel)
      }
      H.B(m,h-.686,.007,6.154,.872,.254,cream)
      H.panel(m,h-.687,.172,4.278,.552,art.beauty)
      H.B(m,3.428,.046,4.432,.192,.281,silver,3)
      for(let s of S){
         H.B(m+s*1.697,1.721,.052,.117,3.412,.253,steel,3)
         H.R(m+s*.203,.954,.299,m+s*.203,1.789,.299,.019,silver,3,7)
      }
      H.B(m,1.693,.081,.079,3.448,.231,steel,3)
      for(let i=0;i<14;i++){
         const u=m+(i-6.5)*1.824
         B(u,4.282,-2.372,.147,.084,2.973,lit,7)
      }
      // A centre till, a lit fragrance wall, shelf rails and sampling bars.
      // Leave separation between the display islands and the glass.
      for(let i=-7;i<=7;i++){
         const u=m+1.648*i
         B(u,2.156,-5.215,1.624,3.593,.219,coal,0)
         const swatch=art.powderWall.slice()
         if(i%2){swatch[0]+=8;swatch[1]+=43;swatch[2]-=35;swatch[3]-=44}
         panel(u,2.073,-5.085,1.561,2.663,swatch)
         B(u,3.451,-5.089,1.594,.069,.081,lit,7)
         B(u,.684,-5.079,1.606,.087,.121,black,3)
         if(i%2===0)panel(u,3.72,-5.081,1.354,.298,[art.scent,art.makeup,art.clean,art.glow][(i+6)/2%4])
      }
      B(m,.543,-3.763,3.013,1.079,.876,black,3)
      B(m,1.111,-3.763,3.097,.089,.927,white,1)
      B(m,.978,-3.321,2.95,.041,.068,lit,7)
      B(m,.612,-3.316,2.117,.463,.037,white,1)
      panel(m,.611,-3.286,1.918,.376,art.beauty)
      B(m-.714,1.387,-3.912,.571,.38,.118,iron,3,0,-.16)
      B(m-.713,1.182,-3.923,.167,.122,.254,black,0)
      B(m-.281,1.222,-3.491,.173,.169,.183,steel,3,0,.181)
      for(let i=0;i<3;i++){
         const u=m+.317+i*.358
         B(u,1.361,-3.754,.293,.447,.161,cream,0)
         for(let j=0;j<5;j++)B(u,1.189+j*.091,-3.663,.295,.052,.035,black,0)
         for(let s of S)H.R(u+s*.087,1.589,-3.765,u+s*.054,1.696,-3.72,.009,ink,0,4)
         H.R(u-.054,1.696,-3.72,u+.054,1.696,-3.72,.008,ink,0,4)
      }
      for(let s of S){
         const u=m+s*3.772
         const offset=s>0?.161:-.339
         B(u,.401,-1.674,2.327,.762,.523,ink,3)
         panel(u,.443,-1.396,1.917,.413,s>0?art.makeup:art.glow)
         B(u,.814,-1.663,2.371,.062,.582,white,1)
         B(u,.765,-1.402,2.292,.039,.058,lit,7)
         B(u+s*.725,1.768,-1.827,.846,1.892,.172,black,3)
         panel(u+s*.725,1.765,-1.723,.786,1.812,s>0?art.powder:art.cosmetics)
         B(u,3.847,-3.959,3.629,.082,.193,lit,7)
         H.R(u,.834,-1.713,u,1.914,-1.713,.031,steel,3,6)
         H.R(u,1.848,-1.795,u,1.848,-1.694,.211,black,0,12)
         H.R(u,1.848,-1.692,u,1.848,-1.674,.192,steel,3,12)
         for(let t of S)H.R(u+t*1.459,3.872,-3.959,u+t*1.459,4.521,-3.959,.018,iron,3,6)
         for(let i=0;i<7;i++){
            const x=u-s*(i*.212-.224)
            const color=[plum,honey,red,copper,pink,coral,tan][i]
            const cap=.981+.067*cos(i*5.183+offset)
            H.R(x,.844,-1.52,x,cap,-1.52,.062,color,0,6)
            H.R(x,cap,-1.52,x,cap+.086,-1.52,.053,black,3,6)
            B(x,.904,-1.451,.071,.055,.011,linen,0)
         }
      }
      const list=[],col=[0xd56961,0xc79d63,0xf8eee0,0xe5b6a7,0xdad3c4,0x4b3330,0xb05439]
      for(let u of [-11.677,-4.46,3.173,10.633]){
         B(u,.497,-2.892,2.882,.871,1.507,ink)
         for(let j=0;j<4;j++){
            let v=-2.478-j*.248
            B(u,.969+j*.208,v,2.942,.227,.271,black)
            B(u,1.026+j*.208,v+.139,2.744,.052,.045,lit,7)
            const n=eco?9:15
            for(let i=0;i<n;i++)list.push([u+(i/n-.5)*2.717+.112,1.091+j*.208,v,0,.083,.102+.113*rand(),.087,col[Math.floor(rand()*col.length)]])
         }
      }
      instances('E 42 · powder counters',list,({B})=>{
         B(0,.431,0,1,.842,.884,white)
         B(0,.938,0,.827,.185,.772,black)
         B(0,.391,.462,.811,.199,.065,pearl)
      })
   })
}

function bridge(q){
   const {A,H,glass}=q,{G,B,panel,R,instances}=A
   const x=(east+west)*.5,w=east-west,sky=30.17
   function floor(l,r,z,Z,y){
      B((l+r)*.5,y-.161,(z+Z)*.5,r-l,.322,Z-z,0x927f6d,9)
   }
   floor(west,corner,north,nook,low)
   floor(west,east,nook,flights[0].z0,low)
   floor(west,east,flights[0].z1,flights[1].z1,upper)
   floor(west,east,flights[1].z0,south,rear)
   B(west-.1,24.747,(north+south)*.5,.229,11.667,south-north,0x713622,5)
   B(east+.104,24.738,(nook+south)*.5,.227,11.669,south-nook,0x743f25,5)
   B((east+corner)*.5,24.746,nook+.109,corner-east,11.708,.237,0x743b24,5)
   B(x,24.719,north-.121,w,11.593,.239,stone,6)
   B(x,sky+.077,(north+south)*.5,w+.041,.218,south-north+.017,cream,6)
   B((east+corner)*.5,25.317,(north+nook)*.5,corner-east,.233,nook-north,cream,6)
   B((east+corner)*.5,25.211,(north+nook)*.5,corner-east-.535,.091,nook-north-.67,lit,8)
   // The stone reveals climb with the flights, concealing the escalator
   // trusses. A continuous nickel cap turns into each landing reveal.
   for(let f of flights){
      const edge=f.z1,side=f.z1>f.z0?1:-1
      const z=(f.z0+edge)*.5,l=(upper+f.bottom)*.5,run=abs(edge-f.z0)
      const length=hypot(upper-f.bottom,run),slope=-side*atan2(upper-f.bottom,run)
      for(let [m,u,s]of [[-52.491,1.447,-1],[-60.384,1.553,1]]){
         B(m,l-.013,z,u,.544,length+.121,stone,6,0,slope)
         B(m,l+.277,z,u+.014,.089,length+.116,beige,6,0,slope)
         B(m+s*u*.481,l+.335,z,.081,.068,length+.079,steel,3,0,slope)
         for(let [zz,y,t]of [[f.z0,f.bottom,side],[edge,upper,-side]])
            B(m,y+.149,zz-.131*t,u-.017,.344,.292,stone,6)
      }
   }
   for(let i=0;i<4;i++){
      const z=-39.283+i*9.854
      R(-52.719,low-.067,z,-52.719,sky,z,.371,ash,6,14)
      R(-52.719,sky-.111,z,-52.719,sky+.082,z,.434,bronze,3,14)
      if(i>0)R(-52.719,upper-.017,z,-52.719,upper+.201,z,.404,steel,3,14)
      else R(-52.719,low-.037,z,-52.719,low+.179,z,.399,steel,3,14)
   }
   for(let i=0;i<17;i++){
      const z=-49.984+i*2.953
      for(let s of S)B(x+s*4.509,sky-.062,z,.082,.077,2.707,lit,7)
   }
   B(x,sky-.104,-25.917,4.337,.121,51.082,lit,8)
   for(let i=0;i<15;i++){
      let z=-46.809+i*3.173
      for(let x of [-59.396,-53.374]){
         B(x,sky-.061,z,1.216,.092,1.276,brass,3)
         B(x,sky-.147,z,1.102,.126,1.145,lit,7)
      }
   }
   B(x,sky-.102,-2.047,8.774,.122,2.853,lit,8)
   // Bronze door leaves and the block faced in pale marble behind reception.
   G(west+.059,upper,-18.337,Q,()=>{
      B(0,2.191,0,15.821,4.488,.207,cream,6)
      panel(0,2.829,.189,2.741,1.898,art.company)
      for(let s of S)for(let j=0;j<2;j++){
         const x=s*(3.49+2.415*j)
         B(x,1.497,.122,2.058,3.093,.246,granite,3)
         for(let t of S)B(x+t*.429,1.447,.254,.837,2.814,.091,bronze,3)
         B(x,2.971,.281,.216,.114,.078,lit,7)
      }
      B(0,3.994,.286,15.987,.062,.27,lit,7)
      B(0,.109,.19,15.887,.167,.097,ash,3)
   })
   B(-58.833,upper+.518,-18.226,.981,1.014,3.317,0x5b3220,5)
   B(-58.866,upper+1.072,-18.236,1.091,.139,3.413,cream,2)
   B(-58.319,upper+.947,-18.213,.036,.036,3.263,lit,7)
   B(-58.335,upper+.147,-18.216,.051,.132,3.411,bronze,3)
   for(let z of [-19.184,-17.34]){
      B(-58.831,upper+1.33,z,.126,.396,.109,iron)
      B(-58.762,upper+1.497,z,.068,.34,.594,post)
      B(-59.201,upper+1.171,z,.179,.051,.481,iron)
   }
   for(let [x,z,a]of [[west+.037,-39.756,Q],[east-.067,-4.022,-Q]]){
      let y=z<-20?low:rear
      panel(x,y+1.931,z,1.534,1.004,art.guide,a)
   }
   B(-56.47,low+2.872,north+.049,8.728,5.603,.181,0x90543b,5)
   panel(-56.453,low+2.593,north+.211,3.011,2.233,art.company)
   B(-56.514,low+.103,north+.156,8.992,.207,.279,iron,3)
   for(let s of S){
      B(-56.467+s*3.264,low+2.498,north+.19,.046,4.887,.116,lit,7)
   }
}
function flight(q,f){
   const {A,H,glass,eco}=q,{B,G,R,panel,instances,F}=A
   const {z0,z1,n,step,rise,bottom,lanes,stair,h}=f
   const side=z1>z0?1:-1
   const run=abs(z1-z0),length=hypot(run,upper-bottom),slope=-side*atan2(upper-bottom,run)
   const m=(z0+z1)*.5,l=(bottom+upper)*.5
   const stairs=Array.from({length:n},(_,i)=>[stair,bottom+(i+.5)*rise,z0+(i+.5)*step,0])
   instances('300 · granite stair '+side,stairs,({B})=>{
      B(0,-rise*.506,0,h,rise*1.017,abs(step),stone,6)
      B(0,.001,-step*.5+side*.019,h-.061,.009,.047,bronze,3)
      B(0,-.023,-step*.5,h-.049,.041,.017,iron)
   })
   B(stair,l-.212,m,h+.037,.231,length+.082,beige,6,0,slope)
   for(let [j,[x,dir]]of lanes.entries()){
      const t=side===1?30+j:32
      const poses=stairs.map(([,y,z])=>[x,y,z,0])
      instances('300 · moving flight '+t,poses,({B})=>{
         B(0,-rise*.535,0,1.437,1.044*rise,abs(step)-.001,slate,t)
         B(0,-.019,-step*.5+side*.011,1.373,.046,.033,amber,t)
         for(let s of S)B(s*.675,-.001,0,.039,.009,abs(step)-.012,straw,t)
      })
      B(x,l-.203,m,1.473,.243,length+.158,post,0,0,slope)
      for(let [z,y,d]of [[z0,bottom,-side],[z1,upper,side]]){
         B(x,y+.023,z+d*.559,1.511,.067,1.182,iron,12)
         B(x,y+.057,z+d*.13,1.481,.029,.189,steel,3)
         B(x,y+.077,z+d*.198,1.478,.021,.045,amber)
         for(let i=-6;i<=6;i++)B(x+i*.108,y+.062,z+d*.723,.043,.013,.639,smoke)
      }
   }
   const rails=[-53.253,-54.876]
   if(lanes.length===2)rails.push(-56.494)
   for(let [j,x]of rails.entries()){
      const y=l+.396
      B(x,y,m,.179,1.007,length+.147,steel,3,0,slope)
      B(x,l+.671,m,.198,.473,length+.061,0x6d8083,3,0,slope)
      R(x,bottom+1.002,z0,x,upper+1.002,z1,.067,black,0,9)
      R(x,bottom+.087,z0,x,upper+.087,z1,.089,silver,3,8)
      for(let s of S)R(x+s*.094,bottom+.841,z0,x+s*.094,upper+.841,z1,.021,lit,7,6)
      for(let [z,y,d]of [[z0,bottom,-side],[z1,upper,side]]){
         B(x,y+.479,z+d*.292,.198,.899,.627,steel,3)
         R(x,y+1.002,z,x,y+1.002,z+d*.607,.067,black,0,8)
         const knots=eco?7:11
         for(let k=0;k<knots;k++){
            const p=i=>[x,y+.576+.426*cos(i*PI/knots),z+d*(.607+.426*sin(i*PI/knots))]
            R(...p(k),...p(k+1),.067,black,0,8)
            F(p(k),p(k+1),[x,y+.573,z+d*.607],null,tin,3)
         }
      }
   }
   for(let s of S){
      const x=stair+s*(h*.5-.037)
      B(x,l+.318,m,.117,.756,length+.051,0x657274,3,0,slope)
      R(x,bottom+.951,z0,x,upper+.951,z1,.039,silver,3,8)
      for(let i=0;i<=4;i++){
         const y=bottom+(upper-bottom)*i*.25,z=z0+(z1-z0)*i*.25
         R(x,y,z,x,y+.95,z,.029,tin,3,7)
      }
   }
}
function build(k,b,lod=0){
   const {T,phases}=k,near=!lod,far=lod===2
   const set=k.shared.madison41||={}
   set.inv||=k.frame().clone().invert()
   if(near&&!set.art)phases(function madisonAtlas(){signs(k,set)})
   phases(function madisonExterior(){
      const tool=id=>window.PlazaLobby.kit(k,b,set,id,near?set.art:null,finish)
      const H=tool(0),A=near?tool(1):H,U=near?tool(2):H,E=near?tool(4):H,J=near?tool(8):H
      const grade=window.Landmarks.libraryWay.madisonGrade
      const pane=new T.PlaneGeometry(),M=new T.Matrix4()
      const mat=near&&finish(k,b,set,128)
      function glass(x,y,z,w,h){
         k.add(pane,mat,M.makeScale(w,h,1).setPosition(x,y,z))
      }
      const q={H,A,J,U,E,near,far,k,eco:k.eco,glass,set,grade}
      skyline(q)
      if(!near)return
      phases(function johnsManville(){johns(q)},
          function madisonEntry(){portals(q)},
          function madisonShops(){podium(q)},
          function madisonCases(){showroom(q)},
          function jeweler42(){jewelry(q)},
          function room42(){sephora(q)},
          function pwcBridge(){bridge(q)},
          function lowerSteps(){flight(q,flights[0])},
          function upperSteps(){flight(q,flights[1])})
   })
}
window.LibraryMadison={bins,build,init,staff:hosts,guests,walks,flights,low,upper,rear,room,entry,
   school,avenue,back,west,east,north,south,floorAt,corner}
})()
