// East 41st Street at Fifth Avenue. See research/libraryCorners.md.
// The two separate ground plans share a skyline shader and a street atlas.
// The datum is absolute as in libraryWay. Local +x points toward Madison.
;(()=>{
'use strict'
const {sin,cos,abs,hypot,PI,min,max,atan2,round}=Math,Q=PI/2,S=[-1,1]
const bins=new Set(['1035330','1035328'])
const tau=2*PI,clamp=v=>min(1,max(0,v))
const ivory=0xe2d8c5,cream=0xf3e9d4,ash=0xbab0a2,sand=0xcbbcaa,biscuit=0xbcaa90,stone=0xd5cbb9,
   brass=0xc6a775,copper=0x95623e,bronze=0x896a4c,pewter=0x7b7971,silver=0xbabeae,
   iron=0x302f2b,basalt=0x363230,black=0x16161a,ink=0x171b20,mahogany=0x39241a,
   coffee=0x4d2f1d,elm=0x91603c,oak=0xb07945,pine=0xc18d5e,cedar=0x73432a,
   orange=0xb45824,gold=0xe9ba72,sun=0xffde91,white=0xfff7e6,lit=0xffeccd,
   pale=0xcca785,plum=0x90122b,red=0x9d4034,leaf=0x396427,green=0x678d3b,fern=0x274825,
   olive=0x38451d,teal=0x305254,navy=0x24373e,tar=0x43423e
const hotel=23.119,farm=23.22,corner=[-165.415,2.87,atan2(-2.98,3.27)],lobby=-147.145
const c=cos(corner[2]),a=sin(corner[2])
const home=[[-167.05,-18.52],[-167.05,1.38],[-163.78,4.36],[-135.87,4.37],
   [-135.87,2.37],[-116.69,2.45],[-116.59,-55.6],[-129.45,-55.61],
   [-129.48,-18.49],[-137.07,-11.23],[-150.46,-11.24],[-151.9,-12.75],[-151.89,-18.51]]
const trust=[[-137.46,22.32],[-167.27,22.6],[-166.98,54.79],[-150.73,54.64],
   [-150.79,47.77],[-137.46,47.64],[-137.4,54.26],[-124.44,54.13],
   [-124.71,24.06],[-137.44,24.08]]
const setback=[[-137.46,24.02],[-165.04,24.28],[-164.82,54.71],[-150.73,54.58],
   [-150.79,47.73],[-137.44,47.61],[-137.38,54.22],[-124.5,54.11],[-124.73,24.22],[-137.46,24.28]]
const penthouse=[[-155.86,30.92],[-155.73,50.89],[-149.91,50.83],[-149.93,47.68],
   [-124.62,47.441],[-124.74,30.62]]
const roof=[[-162.62,-17.07],[-162.62,-1.82],[-160.88,-.21],[-131.48,-.24],
   [-131.48,-2.43],[-121,-2.43],[-121,-18.63],[-127.49,-18.63],
   [-127.49,-13.04],[-136.15,-5.91],[-150.76,-5.91],[-157.11,-10.61],[-157.11,-17.07]]
const books=-150.501,ceiling=8.078,desk=-147.596,table=-157.416,middle=1.387
const seats=[],guests=[],staff=[],walks=[]
const obstacles=[]
const solid=(x,z,w,d)=>obstacles.push([x,z,w*.5+.164,d*.5+.164])
for(let s of S)for(let i=0;i<7;i++){
   let x=table+(i-3)*.941,z=middle+s*.842
   seats.push([x,z,s<0?0:PI])
   if((i+(s<0?0:2))%3===0)guests.push([x,z,s<0?0:PI,hotel,.466,'diner'])
}
solid(table,middle,6.731,2.317)
solid(-157.37,-2.287,12.44,2.817)
solid(-164.443,-7.216,4.874,1.709)
solid(-166.259,-2.712,1.221,4.919)
solid(-162.395,-4.31,1.003,3.214)
solid(-161.55,-1.81,.738,.661)
solid(-161.38,3.981,.774,.727)
solid(-153.81,3.941,.654,.695)
solid(-155.978,3.761,7.696,.531)
solid(desk,-1.197,3.871,.841)
solid(-147.49,-3.755,4.008,1.03)
solid(-149.952,-2.285,1.022,3.459)
solid(-144.152,-2.516,.57,3.812)
solid(-143.067,-4.417,3.369,.72)
solid(-143.529,1.389,1.224,1.729)
solid(-141.533,1.389,1.224,1.729)
solid(-142.584,1.481,.98,.64)
for(let s of S){
   solid(lobby+2.319*s,4.821,1.994,.671)
   guests.push([-142.531+s*.998,1.263,-s*Q,hotel,.439,'bench'])
}
staff.push([desk-.741,-2.145,0,hotel,.51,'desk'],[-155.186,-2.045,0,hotel,.531,'counter'])
walks.push([hotel,[[lobby,4.13],[lobby,1.184],[-145.131,1.16],[-145.131,-2.137]]],
   [hotel,[[-164.823,1.839],[-162.134,.032],[-160.501,-.459],[-152.297,-.459]]])
function crossing(x,z){
   const X=x-corner[0],Z=z-corner[1]
   return [X*c-Z*a,X*a+Z*c]
}
const groups=new WeakMap()
function prepare(group,eye,site){
   let q=groups.get(group)
   if(!q){
      q={meshes:[],bits:-1}
      for(let o of group.children)if(o.material?.userData?.libraryCorner)q.meshes.push([o,o.material.userData.libraryCorner])
      groups.set(group,q)
   }
   if(!q.meshes.length)return
   const [u,v]=site.toLocal(eye.x,eye.z),y=eye.y-hotel
   const d=hypot(u+155,v-1.56)
   let bits=0
   if(y<28&&d<78)bits|=1
   if(y<30&&hypot(u+157,v-36)<83)bits|=2
   if(y<42&&d<98)bits|=4
   if(y<43&&hypot(u+157,v-36)<103)bits|=8
   if(d<138&&y<54)bits|=16
   if(hypot(u+157,v-36)<139&&y<54)bits|=32
   if(bits===q.bits)return
   q.bits=bits
   for(let [o,b]of q.meshes)o.visible=!!(bits&b)
}
function init(k,b,p){
   const oldWalk=p.walk,oldBlock=p.block,oldView=p.prepareView
   p.ignoreBins=[...(p.ignoreBins||[]),'1035330']
   const C=cos(b.ry),A=sin(b.ry)
   const relief=(u,v)=>k.height?.(b.x+C*u+A*v,b.z-A*u+C*v)??hotel
   const lobbyStep=(x,z)=>hotel+(relief(x,5.242)+.041-hotel)*clamp((z-4.242)/1.)
   const step=(u,v)=>{
      const x=corner[0]+u*c+1.271*a,z=corner[1]-u*a+1.271*c
      return hotel+(relief(x,z)+.037-hotel)*clamp((v+1.057)/2.328)
   }
   p.walk=(x,z,y)=>{
      if(x>-103)return oldWalk?.(x,z,y)
      if(x< -168.92||z< -8.91||z>5.27||x> -140.32)return null
      if(abs(x-lobby)<1.438&&z>4.28)return lobbyStep(x,z)
      const [u,v]=crossing(x,z)
      if(abs(u)<1.379&&v> -1.138&&v<1.29)return step(u,v)
      if(x< -167.082||z>4.41||v>0||z< -4.637&&x> -161.943)return null
      return hotel
   }
   p.block=(x,z,y)=>{
      if(x> -103)return oldBlock?.(x,z,y)||false
      if(x< -168.89||z< -55.75||x> -116.461||z>5.432)return false
      for(let [u,v,r,t]of obstacles)if(abs(x-u)<r&&abs(z-v)<t)return true
      if(x> -135.875)return z<2.571&&(x>= -129.6||z> -11.31+(x+137.1)*-.963)
      if(x> -140.711)return z<4.542&&z> -11.35
      if(x> -150.614){
         if(z>4.139)return z<4.584&&abs(x-lobby)>1.117
         if(z< -11.361)return false
         return z< -4.513||x< -150.241
      }
      const [u,v]=crossing(x,z)
      if(v> -.315&&abs(u)<1.789)return v<.438&&abs(u)>.858
      if(x< -167.214||z>4.535||v>.195)return false
      if(x< -166.814||z>4.061||v> -.236)return z> -18.68
      if(z< -11.34&&x> -151.91)return false
      if(z< -18.651)return false
      return z< -8.49||z< -3.278&&x> -161.862||x> -150.889
   }
   p.prepareView=(g,e,s)=>{oldView?.(g,e,s);prepare(g,e,s)}
   p.cornerGrade={step,lobbyStep,relief}
}

// Runs of windows keep integer bay counts right across the setbacks.
// Expensive local reflections are confined to real glazing. The street
// surfaces use the coherent roof field when the renderer has one.
const pre=`
   uniform mat4 lcInverse;
   varying vec3 lcP,lcN;
   varying vec2 lcTex;
   varying float lcType;
`
const vertex=`
   mat4 lcFrame=modelMatrix;
   #ifdef USE_INSTANCING
       lcFrame=lcFrame*instanceMatrix;
   #endif
   lcP=(lcFrame*vec4(position,1.)).xyz;
   lcN=mat3(lcFrame)*normal;
   lcTex=uv;
   #ifdef LC_ATLAS
      lcType=color.r;
   #else
      lcType=uv.x;
   #endif
`
const common=`
   float lcHash(vec2 p){
      vec3 a=fract(p.xyx*vec3(.1032,.1114,.1193));
      a+=dot(a,a.yzx+22.47);
      return fract((a.x+a.y)*a.z);
   }
   float lcNoise(vec2 p){
      vec2 q=floor(p),s=fract(p);
      s=s*s*(3.-2.*s);
      return mix(mix(lcHash(q),lcHash(q+vec2(1.,0.)),s.x),mix(lcHash(q+vec2(0.,1.)),lcHash(q+1.),s.x),s.y);
   }
   float lcEdge(float a){return abs(fract(a+.5)-.5);}
   float lcPool(float p,float w){p/=w;return 1./(1.+p*p);}
   float lcBlur(vec2 p,vec2 w){p/=w;return 1./(1.+dot(p,p));}
   float lcCover(float d,float f){return 1.-smoothstep(-f,f,d);}
   vec3 lcSky(vec3 pos,vec3 V,vec3 N,float reach){
      vec3 R=reflect(-V,N);
      float fd=max(dot(V,N),.025);
      vec3 sky=mix(vec3(.886,1.053,1.291),vec3(.177,.407,.783),sqrt(max(.0,R.y)));
      vec3 env=mix(vec3(.098,.107,.116),sky,smoothstep(.066,.624,R.y));
      #ifdef CITY_LOCAL_GLASS
         if(reach>.035&&abs(N.y)<.26&&fd>.029){
            vec2 tilt=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/fd;
            env=mirrorVista(pos,N,tilt,env,sky,reach);
         }
      #else
         vec3 q=pos+R*28./max(.24,fd);
         vec2 line=vec2(dot(vec2(N.z,-N.x),q.xz)/2.71,q.y/3.694);
         float bay=step(.322,max(lcEdge(line.x),lcEdge(line.y)));
         vec3 block=mix(vec3(.027,.043,.062),vec3(.249,.192,.143),bay);
         env=mix(env,block,.781*(1.-smoothstep(62.,87.,q.y))*smoothstep(17.,21.5,q.y));
      #endif
      return env;
   }
   vec3 lcStone(vec3 c,vec2 uv,float px,float section){
      float grit=lcNoise(uv*16.71)-.5;
      float age=lcNoise(uv*vec2(1.971,.779))-.5;
      float wide=lcNoise(uv*vec2(.51,.122))-.5;
      vec2 size=section<.5?vec2(.234,.0746):vec2(1.036,.564);
      vec2 cells=uv/size;
      cells.x+=.5*floor(cells.y);
      float j=min(lcEdge(cells.x)*size.x,lcEdge(cells.y)*size.y);
      float h=lcHash(floor(cells));
      float seam=1.-smoothstep(.001,.006+.5*px,j);
      float warp=mix(.53,1.572,h);
      vec3 color=c;
      if(section<.5){
         vec3 brick=c*mix(vec3(.619,.497,.462),vec3(1.42,1.554,1.71),h);
         brick=mix(brick,c*vec3(1.129,.891,.767),.414*lcHash(floor(cells)+.75));
         color=mix(mix(brick,vec3(.291,.214,.167),seam*.626),1.03*c,smoothstep(.014,.122,px));
      }else{
         color*=mix(.836+.151*warp-.201*seam,.961,smoothstep(.02,.174,px));
      }
      return color*(1.+.313*age+.156*grit+.213*wide);
   }
`
// 0 Rogers Peet red brick, 1 Fifth Avenue office block, 2 pale stone
// storey, 3 screened addition, 4 dormer, 5 rear wall without windows.
const skyline=`
   vec3 lcBuilding(vec3 p,vec3 V,vec3 N,vec3 sun){
      vec3 P=(lcInverse*vec4(p,1.)).xyz;
      vec3 A=abs(mat3(lcInverse)*N);
      float t=lcType,w=t<.5?.337:t<1.5?.312:t<2.5?.407:t<3.5?.491:.269;
      bool glazed=t>2.5&&t<3.5;
      vec2 st=vec2(A.x>A.z?P.z:P.x,P.y);
      vec2 dp=fwidth(st);
      float px=max(dp.x,dp.y);
      vec2 cell=floor(lcTex),q=fract(lcTex)-.5;
      vec2 fw=clamp(fwidth(lcTex),vec2(.001),vec2(.361));
      float seed=lcHash(cell+floor(vec2(P.x+P.z,P.y)*.001)+13.16*t);
      float group=lcHash(vec2(ceil(cell.x/2.),cell.y));
      float hue=lcHash(cell+45.21);
      float facing=clamp(dot(V,N),.0,1.);
      float fres=pow(1.-facing,3.);
      float hemi=.484+.143*N.y-.068*N.x+.029*N.z;
      vec3 brick=t<.5?vec3(.171,.096,.061):vec3(.253,.162,.098);
      vec3 stone=t<2.5?vec3(.681,.597,.493):vec3(.452,.384,.293);
      if(t>4.5)stone=vec3(.326,.298,.254);
      vec3 c=lcStone(t<1.5?brick:stone,st,px,t<1.5?.0:1.);
      float ao=t<1.5?1.-.168*lcPool(q.x-.382,.054)-.246*lcPool(q.y-.361,.071):.963;
      c*=ao*(.879+.147*lcNoise(st*vec2(.53,.087)));
      if(t>4.5)return c*sun;
      vec2 h=vec2(w,glazed?.489:t<.5?.342:t<1.5?.303:.374);
      vec2 d=abs(q)-h;
      float edge=max(d.x,d.y);
      float f=clamp(max(fw.x,fw.y)*.504,.002,.29);
      float cover=lcCover(edge,f);
      float surround=lcCover(edge-.036,f);
      float sill=lcCover(max(abs(d.y-.051)-.016,max(d.x-.048,q.y)),f);
      vec3 frame=glazed?vec3(.214,.241,.256):t<.5?vec3(.478,.396,.297):vec3(.391,.297,.19);
      c=mix(c,frame,surround);
      c=mix(c,stone,sill*.9);
      c*=sun;
      if(cover>.002){
         float split=glazed?0.:t<.5?.012:.006;
         float bar=max(lcCover(abs(q.x)-split,f),lcCover(abs(q.y-.056)-.009,f));
         if(glazed)bar=lcCover(abs(q.y+.324)-.143,f);
         float fade=1.-smoothstep(.03,.095,f);
         float frameLine=lcCover(-edge-(glazed?.013:.024),f);
         float windowColor=.041+.089*seed+.086*hue;
         float angle=dot(V.xz,vec2(N.z,-N.x))/max(.235,facing);
         vec2 room=q+vec2(-angle,V.y/max(.179,facing))*.191;
         vec3 warm=vec3(.512,.266,.103)*(1.-smoothstep(.135,.932,hue));
         float bulb=lcCover(max(abs(room.x)-.121,abs(room.y-.281)-.019),f)*step(.36,seed);
         vec3 inside=vec3(.013,.021,.026)*(1.+.728*hue)+warm*.116+vec3(.832,.618,.369)*bulb;
         float blind=lcCover(.438-.828*group-q.y,f)*step(.393,seed);
         inside=mix(inside,vec3(.309,.303,.296)*(.291+.634*hue),blind);
         vec3 reflected=lcSky(p,V,N,.773*(1.-smoothstep(72.,155.,distance(p,cameraPosition))));
         vec3 pane=inside+reflected*vec3(.819,.886,.957)*(.955*windowColor+(glazed?.207:.048)+.339*fres);
         pane=mix(pane,glazed?vec3(.067,.107,.137):vec3(.036,.033,.028),bar*(glazed?.58:.913)*fade);
         pane=mix(pane,glazed?vec3(.327,.347,.364)*sun:vec3(.051,.043,.034),frameLine*fade);
         c=mix(c,pane,cover);
      }
      return max(vec3(.002),c);
   }
`
// Street finishes use the same corner coordinates as the walk. The
// entry terrazzo is laid at 590 mm centres. A strip grid in the lobby,
// and three pendant pools in the shop are evaluated in local metres.
const house=`
   uniform float lcZone;
   vec3 lcRoom(vec3 p,vec3 N,vec3 V,vec3 c,float t){
      vec3 P=(lcInverse*vec4(p,1.)).xyz;
      vec3 n=mat3(lcInverse)*N;
      vec3 a=abs(n),R=reflect(-mat3(lcInverse)*V,n);
      vec2 uv=a.y>.671?P.xz:vec2(a.x>a.z?P.z:P.x,P.y);
      float px=length(fwidth(uv));
      bool trust=P.z>16.;
      bool lobby=!trust&&P.x> -150.5;
      bool ext=lcZone<.5||lcZone>15.;
      float y=P.y-(trust?23.22:23.119);
      float normal=clamp(dot(V,N),.0,1.);
      float fres=pow(1.-normal,3.);
      float grain=lcNoise(uv*25.18)-.5;
      float age=lcNoise(uv*vec2(2.466,.874))-.5;
      float front=trust?lcPool(P.z-22.59,2.04):lcPool(P.z-4.36,2.37);
      float side=lcPool(P.x+167.05,2.17);
      float sun=clamp(front+side,.0,1.);
      float lit=max(.0,dot(N,normalize(vec3(-.52,.75,.372))));
      vec3 light=vec3(.506,.565,.661)*(.845+.222*N.y+.07*N.z-.061*N.x);
      if(ext){
         light+=vec3(.946,.802,.621)*lit*(.515+.485*smoothstep(1.,25.,y));
         light*=.946-.347*lcPool(y-.117,.385)-.201*lcPool(y-(trust?4.541:3.42),.294);
      }else{
         float pool=0.;
         if(trust)pool=lcPool(lcEdge((P.x+167.14)/2.86),.181)+lcPool(lcEdge((P.z-22.546)/2.697),.183);
         else if(lobby){
            vec2 v=vec2(lcEdge((P.x+149.47)/.724),lcEdge((P.z+2.001)/.694));
            pool=.68*lcBlur(v,vec2(.223,.277))+.31*lcPool(P.x+147.27,3.12);
         }else{
            vec2 v=vec2(lcEdge((P.x+157.42)/2.785)*2.785,P.z-1.443);
            pool=lcBlur(v,vec2(1.481,1.339))+.39*lcPool(P.z+1.713,.416);
         }
         light=vec3(.226,.202,.188)+sun*vec3(.479,.548,.627);
         light+=vec3(.728,.462,.267)*(.327+pool);
         if(!trust&&!lobby)light+=vec3(.929,.533,.24)*lcPool(P.x+150.991,.592);
         light*=.842+.155*n.y+.089*n.z-.050*n.x;
         light*=1.-.291*lcPool(y,.15);
      }
      vec3 color=c*light*(.968+.212*age+.157*grain);
      if(t<.5)color+=vec3(.033,.028,.025)*fres;
      else if(t<1.5)color=lcStone(c,uv,px,0.)*light;
      else if(t<2.5)color=lcStone(c,uv,px,1.)*light;
      else if(t<3.5){
         float glaze=lcPool(R.y-.374,.116)+lcPool(R.y+.153,.04);
         color+=c*(.171+.238*fres+.062*grain);
         color+=vec3(.592,.468,.338)*glaze*(ext?.142:.324);
         color+=vec3(.109,.094,.088)*lcPool(R.x-.587,.056);
      }else if(t<4.5||(t>=7.5&&t<8.5)){
         // Single inlined skyline for the shuttered and mirrored finishes.
         vec3 env=lcSky(p,V,N,t<4.5?.967:.911);
         if(t<4.5){
            vec2 g=uv*vec2(.742,.293);
            float blind=lcHash(floor(g));
            float bar=lcPool(lcEdge(g.x),.013)+lcPool(lcEdge(g.y),.011);
            color=vec3(.012,.017,.024)+vec3(.045,.026,.017)*blind;
            color+=env*(.331+.092*blind+.413*fres);
            color*=max(.34,1.-.693*bar);
         }else color=env*(.717+.279*fres)+vec3(.021,.024,.026);
      }else if(t<5.5){
         vec2 q=abs(n.x)>.423||abs(n.y)>.69?uv.yx:uv;
         q*=vec2(2.97,155.);
         float grain=lcNoise(q+lcNoise(uv*vec2(.741,5.66))*2.123);
         color*=.694+.598*grain;
         color+=vec3(.098,.056,.024)*fres;
      }else if(t<6.5){
         color=c*(.31+.583*age+.242*grain+.246*abs(n.y)+.281*lit+.117*sun);
      }else if(t<7.5)color=c*(1.313+.376*age+.278*grain);
      else if(t<9.5){
         vec2 ray=P.xz+R.xz*clamp((lobby?3.671-y:4.217-y)/max(.193,R.y),.0,14.);
         float scale=lobby?.617:.402;
         float seam=min(lcEdge(P.x/scale),lcEdge(P.z/.594));
         float roof=lcPool(ray.x+147.45,3.18)*lcPool(ray.y+.113,2.815);
         vec2 grid=vec2(lcEdge((ray.x+149.47)/.724),lcEdge((ray.y+2.001)/.694));
         float lamp=lcBlur(grid,vec2(.076+.22*px,.102+.22*px));
         vec2 wire=vec2(lcEdge((ray.x+157.42)/2.785)*2.785,ray.y-1.443);
         float mask=lobby?lamp*roof:lcBlur(wire,vec2(.291,.444));
         color*=1.034-.38*lcPool(seam,.003+.172*px);
         vec3 glazed=vec3(.271,.296,.324)*max(lcPool(ray.x+166.72,1.181),lcPool(ray.y-4.36,1.412));
         color+=vec3(.731,.579,.441)*mask*(.291+.715*fres)+glazed*(.193+.587*fres);
         if(!lobby&&!trust){
            color*=1.-.612*lcPool(P.z-1.387,1.249)*(1.-smoothstep(2.92,3.732,abs(P.x+157.416)));
            color*=1.-.427*lcPool(P.z+1.237,.361);
            float row=lcEdge((P.x+157.416)/.941)*.941;
            vec2 foot=vec2(row,abs(P.z-1.387)-.842);
            float set=1.-smoothstep(2.922,3.389,abs(P.x+157.416));
            color*=1.-.386*set*lcBlur(foot,vec2(.309,.263));
            color*=1.-.646*set*lcBlur(abs(foot)-vec2(.25,.239),vec2(.052,.056));
            color*=1.-.624*lcPool(P.z-3.476,.342);
            color*=1.-.388*lcPool(P.x+150.945,.431);
         }
         if(lobby){
            color*=1.-.612*lcBlur(vec2(P.x+147.596,P.z+1.197),vec2(2.14,.653));
            color*=1.-.639*lcBlur(vec2(abs(P.x+142.53)-.998,P.z-1.263),vec2(.673,.682));
            color*=1.-.421*lcPool(P.x+150.346,.38);
            color*=1.-.416*lcPool(P.x+144.152,.527)*(1.-smoothstep(-.796,.213,P.z));
         }
      }else if(t<10.5){
         float thread=smoothstep(.154,.232+px,lcEdge(uv.y/.053));
         color=c*(.956+.541*thread+.368*age+.474*grain+.492*normal);
      }else if(t<11.5){
         vec2 threads=uv*vec2(54.,45.);
         float fiber=lcNoise(threads)*lcNoise(threads.yx*.57);
         color=c*(.617+.737*fiber+.131*age+.14*grain+.051*sun);
      }else{
         color=c*(.692+.229*age+.764*grain+.471*lit);
      }
      return max(vec3(.0),color);
   }
`
// The two corners look across the same streets. One program can handle
// both clear batches without repeating the skyline in their branch code.
function streetPanes(k,m,set,madison){
   m.customProgramCacheKey=()=>'libraryStreetPanes3'
   m.onBeforeCompile=s=>{
      s.uniforms.lcInverse={value:set.inv}
      s.uniforms.lcMadison={value:madison}
      s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
      s.fragmentShader='uniform bool lcMadison;\n'+pre+common+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 lcV=normalize(cameraPosition-lcP),lcN0=normalize(lcN)*(gl_FrontFacing?1.:-1.);
         vec3 lcEye=(lcInverse*vec4(cameraPosition,1.)).xyz;
         float lcAngle=pow(1.-min(1.,abs(dot(lcN0,lcV))),3.);
         vec3 lcReflected=lcSky(lcP,lcV,lcN0,lcMadison?.946:.957);
         if(lcMadison){
            bool inHall=lcEye.z<-.446&&lcEye.z> -51.711&&lcEye.x> -61.37&&lcEye.x< -45.311&&lcEye.y<30.012;
            vec3 p=(lcInverse*vec4(lcP,1.)).xyz;
            bool corner=p.x> -52.15&&p.z< -42.406;
            outgoingLight=lcReflected*vec3(.716,.821,.898);
            diffuseColor.a=(inHall?.076:(corner?.328:.215))+(inHall?.11:.5)*lcAngle;
            if(!inHall){
               vec3 normal=mat3(lcInverse)*lcN0;
               vec2 uv=vec2(abs(normal.x)>abs(normal.z)?p.z:p.x,p.y);
               float f=min(.124,length(fwidth(uv)));
               float dust=lcNoise(uv*vec2(19.13,1.17))-.49;
               float track=lcPool(p.y-20.45,.62)*(.65+dust);
               float hand=lcNoise(uv*vec2(2.418,4.215));
               outgoingLight+=vec3(.059,.074,.09)*(track+dust*.336);
               diffuseColor.a+=track*.089+(.19-hand)*.057;
               if(corner){
                  float stripe=lcCover(abs(lcEdge(uv.x/.175))-.14,.026+.89*f);
                  float band=lcCover(abs(p.y-21.42)-.018,.74*f+.001)*stripe;
                  float bronze=lcPool(p.y-24.273,.743);
                  outgoingLight+=vec3(.227,.143,.022)*bronze*(.72+hand*.29);
                  outgoingLight=mix(outgoingLight,vec3(.628,.709,.737),band);
                  diffuseColor.a=mix(diffuseColor.a,.92,band);
               }
            }
         }else{
            bool lcIn=lcEye.z<4.343&&lcEye.z> -9.&&lcEye.x> -167.124&&lcEye.x< -140.7&&lcEye.y<31.72;
            outgoingLight=lcReflected*vec3(.757,.834,.823);
            diffuseColor.a=(lcIn?.07:.219)+(lcIn?.148:.441)*lcAngle;
         }
         #include <opaque_fragment>
      `)
      window.CityLocalGlass?.(k,s,true)
   }
   return m
}
function finish(k,b,set,id,map){
   const T=k.T,plate=id===64,glaze=id===48,key=(map?'art':'lc')+id
   if(set[key])return set[key]
   const opts={vertexColors:!glaze,side:T.DoubleSide,map:map||null,
      transparent:glaze,depthWrite:!glaze,alphaTest:map?.343:0}
   const m=plate?new T.MeshStandardMaterial({...opts,roughness:.769,metalness:.0}):new T.MeshBasicMaterial(opts)
   m.userData={noShadow:!plate,localOrigin:true,libraryCorner:glaze||plate?0:id}
   m.forceSinglePass=true
   if(glaze)return set[key]=streetPanes(k,m,set,false)
   m.customProgramCacheKey=()=>plate?'libraryCornice1':map?'libraryCasts1':'libraryRogers1'
   m.onBeforeCompile=s=>{
      s.uniforms.lcInverse={value:set.inv}
      s.uniforms.lcZone={value:id}
      const atlas=(map||plate?'#define LC_ATLAS\n':'')
      s.vertexShader=atlas+pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
      s.fragmentShader=pre+common+(plate?skyline:house)+s.fragmentShader.replace('#include <color_fragment>',map||plate?'':'#include <color_fragment>')
      .replace('#include <opaque_fragment>',`
         vec3 lcV=normalize(cameraPosition-lcP),lcN0=normalize(lcN)*(gl_FrontFacing?1.:-1.);
         `+(plate?`
            outgoingLight=lcBuilding(lcP,lcV,lcN0,mix(outgoingLight,vec3(.74,.783,.834),.227));
         `:`
            outgoingLight=lcRoom(lcP,lcN0,lcV,diffuseColor.rgb,lcType);
         `)+`
         #include <opaque_fragment>
      `)
      // The art atlas has no glass tags. Its cards never reach lcSky.
      if(!map)window.CityLocalGlass?.(k,s,true)
   }
   return set[key]=m
}

// 475 first six central arches and the two pairs of rectangular
// end bays. The northwest corner turns into five bays on 41st.
// The third storey across the street has a single limestone course.
function walls(H,loop,f){
   for(let j=0;j<loop.length;j++){
      const [x,z]=loop[j],[X,Z]=loop[(j+1)%loop.length]
      const w=hypot(X-x,Z-z),angle=atan2(z-Z,X-x)
      H.G((x+X)*.5,0,(z+Z)*.5,angle,()=>f(j,w))
   }
}
function tower(v){
   const {H,k,set,near,far}=v,{B,G,F,T,panel,instances}=H
   const sheet=finish(k,null,set,64)
   const basis=H.make(new T.PlaneGeometry()),M=new T.Matrix4()
   function run(x,z,w,lo,hi,bays,rows,kind){
      basis.attributes.uv.array.set([0,rows,bays,rows,0,0,bays,0])
      basis.attributes.color.array.fill(kind)
      k.add(basis,sheet,M.makeScale(w,hi-lo,1).setPosition(x,(lo+hi)/2,z))
   }
   function cap(outline,y,tone){
      const idx=T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[])
      for(let [i,j,t]of idx){
         const p=u=>[outline[u][0],y,outline[u][1]]
         F(p(i),p(t),p(j),null,tone)
      }
   }
   function cornice(w,h,stone,d=.315,top=.264,more=true){
      if(far)return
      B(0,h,.081,w+.054,top,d,stone,2)
      if(near&&more){
         B(0,h-.74*top,.027,w+.041,top*.453,d*.688,pewter)
         B(0,h+.529*top,.196,w+.231,top*.279,d*1.138,ivory)
      }
   }
   function mold(w,x,h,n){
      if(!near)return
      const sep=(w-.092)/(n*5)
      for(let j=0;j<n*5;j++){
         const u=x+(j+.5-n*2.5)*sep
         B(u,h,.201,.43*sep,.135,.203,ash)
      }
   }
   G(0,hotel,0,0,()=>{
      walls(H,home,(i,w)=>{
         const count=[6,1,8,1,6,14,4,11,3,4,1,2,5][i]
         const publicFace=i<3||i===4||i===6
         const h=8.341,office=12.587,A=42.313
         if(i<3&&near){
            // The two glazed storeys and real bevel entries are built by entrance().
         }else if(i===4||i===6){
            const lo=i===6?4.333:5.958
            panel(0,(lo-3.47)/2,-.188,w+.04,lo+3.47,basalt)
            run(0,0,w,lo,h,count,1,2)
         }else if(i<3)run(0,0,w,-1.16,h,count*2,2,2)
         else if(i===3||i===5||i===7||i===12)panel(0,(h-3.219)/2,0,w,h+3.219,ash,0,2)
         else run(0,0,w,-2.972,h,count,3,i===8||i===10?5:0)
         run(0,0,w,h,office,count,1,2)
         run(0,0,w,office,A,count,7,0)
         if(!publicFace)return
         cornice(w,h+.082+(i===1?.008:0),stone,.324,.262)
         cornice(w,office-.128+(i===1?.008:0),stone,.417,.293)
         cornice(w,A-.221+(i===1?.008:0),biscuit,.469,.342)
         if(far)return
         const bay=w/count
         for(let j=1;j<count;j++){
            let x=(j-count*.5)*bay
            B(x,(office+h)/2,.071,.299,office-h-.448,.234,ivory,2)
            if(near){
               B(x,(office+A)/2,.058,.317,A-office-.631,.189,0x895537,1)
               B(x,office+.151,.143,.533,.264,.319,ash,2)
            }
         }
         for(let n of [1,2,3,4,5,6]){
            const y=office+n*(A-office)/7
            B(0,y,.053,w+.059,i===1?.079:.102,.159,stone)
         }
         mold(w,0,office-.43,count)
         if(!near)return
         for(let j=0;j<count;j++){
            const u=(j+.5-count*.5)*bay
            B(u,h+.437,.165,.829*bay,.135,.258,stone,2)
            B(u,h+2.165,.073,.093,3.517,.113,stone,2)
         }
      })
      cap(home,42.313,0x62605c)
      walls(H,roof,(i,w)=>{
         run(0,0,w,42.313,59.821,max(1,round(w/1.418)),4,3)
         if(far)return
         B(0,59.769,.06,w+.088,.207,.326,silver,3)
         if(near&&i<5)for(let j=1;j<4;j++)B(0,42.313+4.377*j,.045,w+.086,.109,.176,pewter,3)
      })
      cap(roof,59.821,0x656563)
      B(-146.749,61.103,-2.948,15.12,2.607,4.791,0x76736e)
      if(!far)for(let i=0;i<4;i++)B(-124.611,43.059,-49.566+i*4.62,5.358,1.542,3.753,pewter)
   })
   G(0,farm,0,0,()=>{
      const low=13.361,second=47.172,third=59.174,attic=84.046
      walls(H,trust,(i,w)=>{
         const n=[10,10,5,2,5,2,4,10,4,1][i],street=i<2||i===8
         if(i>=2&&!street)run(0,0,w,-1.02,low,n,3,1)
         else if(far||!near)run(0,0,w,-.691,low,n,3,2)
         run(0,0,w,low,second,n,9,1)
         if(!street)return
         cornice(w,low-.199,ivory,.431,.359)
         cornice(w,second-.191,sand,.354,.243)
         if(far)return
         const bay=w/n
         for(let j=0;j<=n;j++){
            const x=(j-.5*n)*bay
            const pilaster=j>0&&j<n&&j%2===0
            B(x,(low+second)*.5,.058,pilaster?.544:.244,second-low-(i===1?.445:.43),.138,pilaster?0x99673e:0x986742,1)
            if(near&&pilaster){
               for(let side of S)B(x+side*.284,(low+second)*.5,.078,.075,second-low-.52,.221,0xb1845a,1)
               B(x,low+.262,.097,.714,.441,.265,biscuit,2)
               B(x,second-.448,.123,.692,.434,.281,biscuit,2)
            }
         }
         if(near){
            for(let j=0;j<n;j++){
               const u=(j+.5-n*.5)*bay
               B(u,low+.513,.105,bay*.784,.138,.231,ash,2)
               B(u,second-1.407,.077,bay*.806,.224,.196,biscuit,2)
            }
            mold(w,0,second-.563,n)
         }
      })
      cap(trust,second,0x716c68)
      walls(H,setback,(i,w)=>{
         const n=max(1,round(w/3.084))
         run(0,0,w,second,third,n,3,1)
         if(i>1&&i!==8)return
         cornice(w,third-.317+(i===8?.008:0),sand,.437,.394)
         if(!near)return
         for(let j=0;j<=n;j+=2){
            const x=(j/n-.5)*w
            B(x,(second+third)/2,.106,.456,third-second-.33,.235,0xa27048,1)
            B(x,third-.493,.192,.71,i===8?.876:.895,.285,sand,2)
         }
      })
      cap(setback,third,0x615e57)
      walls(H,penthouse,(i,w)=>{
         const n=max(1,round(w/3.441))
         run(0,0,w,third,attic,n,6,1)
         run(0,0,w,attic,87.166,n,1,4)
         if(far)return
         cornice(w,attic-.064+(i%2?.008:0),biscuit,.347,.346)
         cornice(w,87.029+(i%2?.008:0),ash,.368,.362,false)
         if(!near)return
         for(let j=0;j<=n;j++)B((j/n-.5)*w,(third+attic)*.5,.117,.485,attic-third-(i%2?.235:.225),.285,0xa4744c,1)
         for(let j=0;j<n;j++){
            const x=((j+.5)/n-.5)*w
            B(x,attic-1.277,.131,w/n-.89,.39,.188,sand)
            B(x,attic-1.078,.138,.389,.721,.241,biscuit,2)
         }
      })
      cap(penthouse,87.166,0x646560)
      let l=-155.379,r=-124.978,t=31.289,b=47.141,y=87.166
      const A=[l,y,t],B0=[l,y,b],C=[r,y,b],D=[r,y,t],P=[l+5.812,92.54,39.241],R=[r-5.761,92.54,39.241]
      F(A,B0,P,null,0x3c534e)
      F(B0,C,R,P,0x41514b)
      F(C,D,R,null,0x465e56)
      F(D,A,P,R,0x48615b)
      if(far)return
      B((l+r)*.5,92.54,39.241,R[0]-P[0]+.322,.219,.32,0x637363)
      for(let j=0;j<6;j++){
         const x=l+3.303+j*4.712
         B(x,87.916,31.791,1.511,1.63,1.417,0x5e6860)
         B(x,88.863,31.786,1.71,.293,1.561,0x485957)
         panel(x,87.991,31.041,1.096,1.256,ink,PI,4)
      }
   })
}

const art={
   andaz:[4,4,476,84,3],muji:[494,4,526,105,7],bank:[5,112,627,126,0],
   beauty:[644,118,373,92,7],fifth:[646,218,372,57,3],logo:[8,245,566,64,3],
   garland:[3,321,320,138,0],scroll:[332,317,281,285,0],gate:[621,288,212,399,3],
   branch:[836,283,185,308,6],art:[4,466,314,339,0],weave:[325,613,282,235,11],
   artist:[618,693,183,324,7],tea:[808,698,208,316,7],print:[4,815,305,203,0],
   bar:[326,856,276,161,3],square:[838,595,177,95,3]
}
function signs(k,set){
   const rand=k.rng(413548)
   let map,complete=false
   map=k.tex(1024,1024,g=>{
      function tile(key,col,f){
         const [x,y,w,h]=art[key]
         g.save()
         g.translate(x,y)
         g.beginPath();g.rect(-2,-2,w+4,h+4);g.clip()
         if(col){g.fillStyle=col;g.fillRect(-3,-3,w+6,h+6)}
         g.textAlign='center';g.textBaseline='middle'
         f(w,h)
         g.restore()
      }
      function text(x,y,line,style,col,w=990){
         g.font=style;g.fillStyle=col;g.fillText(line,x,y,w)
      }
      function dot(x,y,w,h,col,a=0){
         g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
      }
      function line(x,y,X,Y,w,col){
         g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()
      }
      function circle(x,y,w,s,col){
         g.beginPath();g.arc(x,y,w,0,tau);g.strokeStyle=col;g.lineWidth=s;g.stroke()
      }
      function petal(x,y,r,n,shade,body,shine){
         for(let j=0;j<n;j++){
            let a=j*tau/n-.47
            const X=x+r*.59*cos(a),Y=y+r*.59*sin(a)
            dot(X+1.4,Y+2.3,.381*r,.189*r,shade,a)
            dot(X,Y,.372*r,.156*r,body,a)
            dot(X-.9,Y-1.5,.328*r,.063*r,shine,a-.066)
         }
         circle(x,y,.209*r,4,shade);dot(x,y,.159*r,.162*r,shine)
      }
      k.phases(function libraryCornerSigns(){
         tile('andaz',null,(w,h)=>{
            for(let i=0;i<5;i++){
               const x=58+i*91
               text(x+3,53,'ANdAZ'[i],i===2?'italic 91px Georgia':'55px Georgia','#36322b',72)
               text(x,50,'ANdAZ'[i],i===2?'italic 91px Georgia':'55px Georgia','#c6c3b9',72)
            }
         })
      },function mujiType(){
         tile('muji',null,(w,h)=>{
            text(143,58,'MUJI','900 121px Arial Black, Arial','#fffaf3',268)
            text(403,57,'無印良品','bold 55px sans-serif','#fffaf3',224)
         })
      },function bankType(){
         tile('bank','#cbc1af',(w,h)=>{
            for(let q=0;q<470;q++)dot(rand()*w,rand()*h,.62+rand()*2,.8,'#6e604732')
            for(let [y,t]of [[36,'THE FARMERS’ LOAN AND'],[88,'TRUST COMPANY BUILDING']]){
               text(w/2+2,y+2,t,'47px Georgia','#fcf7e6',w-37)
               text(w/2,y,t,'47px Georgia','#746c58',w-37)
            }
         })
         tile('beauty',null,(w,h)=>{
            text(.5*w,37,'DECIEM','bold 78px Arial','#fffdf9',w-13)
            text(.5*w,76,'THE ABNORMAL BEAUTY COMPANY','bold 12px Arial','#fffdf9',w-87)
         })
      },function andazType(){
         tile('logo',null,(w,h)=>text(w*.5,36,'F O U R   S E V E N T Y   F I V E','bold 38px Georgia','#f5e2b7',w-18))
         tile('fifth',null,(w,h)=>text(w/2,29,'F I F T H   A V E N U E','bold 41px Georgia','#fef2d6',w-17))
         tile('square','#9d856a',(w,h)=>{
            text(w/2,31,'THE SHOP','bold 31px Georgia','#2b241d',w-21)
            text(w/2,65,'A N d A Z','15px Arial','#261d19')
         })
         tile('bar','#18181b',(w,h)=>{
            text(w/2,35,'THE BAR','bold 40px Georgia','#eadbbf',w-57)
            text(w/2,74,'D O W N S T A I R S','bold 20px Arial','#eadbbf',w-37)
            line(61,97,w-61,97,1.5,'#9f8654')
            text(w/2,125,'&   K I T C H E N','18px Georgia','#eadbbf',w-67)
         })
      },function trustRelief(){
         tile('scroll','#ad9e86',(w,h)=>{
            const s='#726551',p='#bdac93',e='#eee3d3'
            for(let q=0;q<2;q++){
               const x=7+q*15
               g.strokeStyle=q?e:s;g.lineWidth=5;g.strokeRect(x,x,w-2*x,h-2*x)
            }
            circle(w*.5,h*.5,96,10,s)
            circle(w*.5,h*.5,88,5,e)
            for(let i=0;i<22;i++)petal(w*.5+74*cos(i*tau/22),h*.5+74*sin(i*tau/22),11,5,s,p,e)
            for(let q of S)for(let t of S)petal(w*.5+q*87,h*.5+t*87,27,5,s,p,e)
            petal(w*.5,h*.5,65,11,s,p,e)
         })
         tile('garland','#c9bca6',(w,h)=>{
            for(let i=0;i<3;i++)petal(58+i*101,71,52,9,'#73634c','#b1a894','#ece2cc')
            for(let q of [7,131]){
               line(0,q,w,q,6,'#92836a');line(0,q-2,w,q-2,2,'#ece2cc')
            }
         })
         tile('gate',null,(w,h)=>{
            for(let j=-1;j<6;j++)for(let i=-1;i<4;i++){
               g.save();g.translate(36+i*71,40+j*80)
               for(let s of S){
                  g.save();g.scale(s,1)
                  for(let t of S){
                     g.save();g.scale(1,t)
                     g.strokeStyle='#443f37';g.lineWidth=2.85
                     g.beginPath();g.moveTo(0,4);g.bezierCurveTo(23,6,5,29,24,31);g.bezierCurveTo(36,31,28,9,20,18);g.stroke()
                     line(0,18,0,40,3,'#3b332d')
                     dot(21,19,2.9,3.1,'#aba090')
                     g.restore()
                  }
                  g.restore()
               }
               dot(0,0,4,5,'#ab9683')
               g.restore()
            }
         })
      },function hotelArt(){
         tile('branch',null,(w,h)=>{
            for(let j=0;j<5;j++){
               g.save();g.translate(94,h-5);g.rotate((j-2)*.158)
               let d=1-abs(j-2)*.178
               line(0,-3,0,-277*d,2,'#79902e')
               for(let i=0;i<19;i++)for(let s of S){
                  let r=sin(i*PI/19)*.67+.324,x=(13+rand()*6)*r*d*s,y=-d*(36+i*12.81)
                  dot(x,y,20*d*r,5*r,['#346c32','#517e2e','#204d1c','#6d862d'][Math.floor(rand()*4)],-s*.656)
                  line(x*.11,y+5,x*1.635,y-8,.87,'#c8c994')
               }
               g.restore()
            }
         })
         tile('art','#eee7d7',(w,h)=>{
            for(let j=0;j<6;j++){
               g.save();g.translate(168+94*sin(j*4.33),186+131*cos(j*2.98))
               for(let i=0;i<11;i++){
                  g.strokeStyle=i%3?'#231f1b':'#544838'
                  g.lineWidth=1+4*rand()
                  g.beginPath();g.ellipse(0,0,12+i*7,27+i*5,-j*.46,.42+rand()*.4,5.31+rand()*.4);g.stroke()
               }
               g.restore()
            }
         })
         tile('weave','#643621',(w,h)=>{
            for(let j=0;j<28;j++){
               line(0,j*10,w,j*10,1.23,'#b58964')
               for(let i=0;i<9;i++){
                  const x=i*34+17*(j%2),y=j*10
                  line(x,y,x,y+10,1,'#b38c68')
                  line(x+6,y+4,x+23,y+4,3,'#41221b4d')
               }
            }
         })
      },function retailLinen(){
         tile('artist','#eee8dc',(w,h)=>{
            text(w*.5,42,'MUJI','900 31px Arial','#2c3744')
            text(w*.5,72,'暮らしの道具','bold 19px Arial','#343a3c')
            text(w*.5,103,'EVERYDAY THINGS','bold 13px Arial','#343a3c',w-19)
            dot(94,157,35,34,'#243454',.7)
            for(let q of S)line(92+q*23,191,92+q*71,262,23,'#243454')
            line(92,191,92,286,48,'#243454')
            line(92,182,92,220,2,'#d8d5cb')
         })
         tile('tea','#e5e5dd',(w,h)=>{
            text(w*.5,39,'The','bold 30px Arial','#242326',w-22)
            text(w*.5,72,'Ordinary.','bold 42px Arial','#242326',w-22)
            g.fillStyle='#aeaca5';g.fillRect(0,91,w,11)
            dot(116,270,71,12,'#302e2c33')
            g.fillStyle='#aaa79d';g.fillRect(72,175,61,88)
            g.fillStyle='#fffdf8';g.fillRect(78,172,58,86);g.fillRect(82,140,49,37)
            dot(109,132,12,27,'#f5f1e8')
            g.fillStyle='#b2afa7';g.fillRect(78,206,58,6)
            text(w*.5,195,'Ordinary.','bold 10px Arial','#161615',54)
         })
         tile('print','#e9dbc1',(w,h)=>{
            const colors=['#d8966b','#ab4f38','#253f4c','#72988b','#bcad82']
            for(let i=0;i<13;i++)dot(rand()*w,rand()*h,rand()*49+18,rand()*34+8,colors[i%5],rand()*PI)
         })
         complete=true
         if(map){map.needsUpdate=true;set.art=map}
      })
   },true)
   if(complete){map.needsUpdate=true;set.art=map}
}

function stoop(H,w,start,end,n,ramp,base){
   // At the diagonal door there is a change of about 39 cm in grade.
   // Keep the seam to the sidewalk at the two surveyed end heights.
   const {F}=H
   for(let i=0;i<n;i++){
      const x=(i/n-.5)*w,X=((i+1)/n-.5)*w
      const a=[x,ramp(x,start)-base,start],b=[X,ramp(X,start)-base,start]
      const d=[x,ramp(x,end)-base,end],c=[X,ramp(X,end)-base,end]
      F(a,d,c,b,ash,2)
      if(i===0)F(a,[x,-.74,start],[x,-.74,end],d,basalt)
      if(i===n-1)F(b,c,[X,-.74,end],[X,-.74,start],basalt)
   }
}
function floorHotel(H){
   // Main room and entrance share a floor with the hotel lounge.
   const {F,B}=H
   const [x,z]=corner
   const p=(u,v)=>[x+c*u+a*v,0,z-a*u+c*v]
   const A=p(-1.423,-1.057),D=p(1.423,-1.057),C=p(1.423,0),P=p(-1.423,0)
   // Split the perimeter around the bevel so that only the ramp covers it.
   const ring=[[-167.05,0,-8.806],[-167.05,0,1.38],P,A,D,C,[-163.78,0,4.36],
      [books,0,4.36],[books,0,-3.387],[-161.927,0,-3.387],[-161.927,0,-8.806]]
   // A concave plan with a recess for the shop threshold.
   const idx=H.T.ShapeUtils.triangulateShape(ring.map(p=>new H.T.Vector2(p[0],p[2])),[])
   for(let [i,j,t]of idx)F(ring[i],ring[t],ring[j],null,0x433b37,9)
   B(-145.61,-.114,-.197,9.778,.228,8.878,0x28201e,9)
}
function entrance(v){
   const {H,D,J,glass,grade}=v
   const {B,G,F,R,panel,frame}=H
   const h=8.341
   function reveal(x,w,a,b,y=.0){
      const center=(a+b)*.5
      B(x,center,y-.057,w,b-a,.412,stone,2)
      B(x,.065,y+.032,w+.027,.36,.332,basalt)
   }
   function screen(x,w,n,lo=.134,hi=8.159,plate=true,gate=false){
      const step=w/n
      const height=hi-lo
      const post=3.407
      if(!gate)glass(x,(lo+hi)/2,.013,w,height)
      for(let i=0;i<=n;i++){
         let m=x+(i-.5*n)*step
         B(m,(lo+hi)/2,.024,.062,height,.172,i>0&&i<n?basalt:iron,3)
         B(m,(lo+hi)/2,.118,.027,height-.036,.032,0x64594e,3)
      }
      B(x,lo,.033,w+.161,.16,.211,basalt,3)
      B(x,hi,.053,w+.106,.16,.156,iron,3)
      if(plate){
         B(x,post+.536,.073,w+.035,1.069,.233,0x4f3b32,3)
         for(let i=1;i<n;i++)B(x+(i-n*.5)*step,post+.532,.191,.037,1.051,.066,iron,3)
         B(x,post+.043,.131,w+.01,.136,.183,iron,3)
         B(x,post+1.052,.11,w+.071,.083,.213,iron,3)
      }else{
         for(let y of [1.192,2.387,3.705,5.041,6.272,7.689])B(x,y,.051,w-.032,.046,.093,iron,3)
      }
   }
   // West elevation, facing the Library and its south fountain.
   G(-167.05,0,0,-Q,()=>{
      reveal(-18.173,.709,-1.873,h)
      reveal(-9.396,1.246,-1.831,h)
      reveal(.857,1.035,-1.063,h)
      panel(-13.859,3.317,-.178,8.171,10.048,ash,0,2)
      for(let i=0;i<2;i++){
         let z=-15.747+3.862*i
         B(z,4.163,-.036,3.477,8.221,.221,iron)
         panel(z,6.372,.085,3.032,3.331,ink,0,4)
         for(let s of S)B(z+s*1.57,6.296,.176,.138,3.779,.224,stone,2)
         B(z,6.286,.198,.074,3.563,.201,iron,3)
         panel(z,1.721,.119,3.238,3.459,ink,0,4)
         B(z,3.824,.163,3.383,.657,.244,basalt,3)
      }
      for(let i=0;i<8;i++)B(-13.796,3.542+i*.081,.31,7.441,.033,.084,iron,3)
      panel(-15.733,2.279,.245,1.432,.761,art.bar)
      for(let x of [-16.157,-15.263]){
         R(x,.824,.223,x,1.56,.223,.021,silver,3)
         for(let y of [.856,1.531])B(x,y,.16,.037,.033,.173,silver,3)
      }
      B(-13.807,-.237,.081,7.86,.694,.294,basalt,3)
      screen(-4.208,9.101,12)
      B(-4.152,-.332,-.031,9.39,.861,.264,iron)
      B(-5.536,3.306,.445,6.72,.129,.987,iron,3)
      for(let x of [-8.449,-7.861,-6.392]){
         B(x,1.749,.104,.107,3.293,.198,iron)
      }
      panel(-7.76,1.516,.186,.524,.567,art.square)
   })
   G(corner[0],0,corner[1],corner[2],()=>{
      B(0,5.881,0,4.427,4.917,.36,ivory,2)
      for(let s of S){
         B(s*1.785,1.247,.028,.86,4.372,.391,stone,2)
         B(s*1.804,6.084,.173,.789,4.236,.173,stone,2)
         B(s*1.804,-.247,.087,.904,.737,.346,basalt)
         B(s*1.307,1.511,.127,.131,3.867,.198,iron,3)
         B(s*1.094,1.741,.03,.085,3.317,.118,iron)
         glass(s*1.192,1.738,.05,.178,3.256)
         G(s*1.071,-.168,-.016,s*1.474,()=>{
            frame(-s*.547,1.541,0,1.069,2.862,.069,.127,iron,3)
            glass(-s*.549,1.534,0,.971,2.757)
            R(-s*.848,1.027,.081,-s*.848,1.838,.081,.019,brass,3)
         })
      }
      B(0,2.951,.125,2.611,.093,.186,iron,3)
      glass(0,3.199,0,2.467,.449)
      B(0,3.577,.597,5.369,.306,1.57,0x38302d,0)
      B(0,3.749,.616,5.438,.046,1.593,pewter,3)
      panel(0,4.093,1.364,3.532,.696,art.andaz)
      B(0,5.942,.19,2.678,3.645,.186,ash,2)
      panel(0,5.922,.303,2.517,3.283,ink,0,4)
      panel(1.815,1.33,.245,.509,.298,art.square)
      for(let x of [-1.849,-.732,.735,1.874])B(x,3.408,1.122,.132,.031,.135,lit,7)
      stoop(H,2.846,-1.057,1.271,4,grade.step,hotel)
   })
   // South windows in a twenty-light grid, the two deep hotel doors and
   // their narrower companion entrance to the right.
   G(0,0,4.36,0,()=>{
      reveal(-163.214,1.131,-.926,h)
      screen(-156.824,11.634,19)
      B(-156.814,-.26,-.016,11.715,.781,.226,iron)
      reveal(-150.693,.633,-.87,h)
      panel(-150.695,1.494,.19,.521,.117,art.andaz)
      for(let s of S){
         screen(lobby+s*2.269,1.889,3,.077,8.22,false)
         B(lobby+s*1.213,2.782,.113,.193,5.73,.335,basalt,3)
         B(lobby+s*1.314,2.742,.254,.026,5.65,.048,pewter,3)
         G(lobby+s*1.121,.036,-.022,-s*1.472,()=>{
            frame(-s*.559,1.745,0,1.139,3.419,.113,.119,iron,3)
            glass(-s*.561,1.74,0,1.007,3.31)
            panel(-s*.561,1.74,.031,1.043,3.319,art.gate)
            R(-s*.914,1.023,.14,-s*.914,1.581,.14,.022,silver,3)
         })
      }
      B(lobby,3.534,.168,2.534,.186,.171,iron,3)
      panel(lobby,4.604,.121,2.286,1.947,0x564532,0,3)
      B(lobby,5.661,.198,2.692,.196,.346,iron)
      glass(lobby,6.978,.016,2.469,2.485)
      for(let i=-2;i<=2;i++)B(lobby+i*.618,7.013,.111,.049,2.541,.161,iron,3)
      B(lobby,7.392,.136,2.493,.056,.119,iron)
      G(lobby,0,0,0,()=>stoop(H,2.796,-.118,.882,4,(u,z)=>grade.lobbyStep(u+lobby,z+4.36),hotel))
      reveal(-143.579,.764,-.734,h)
      panel(-139.775,3.904,-.758,7.839,8.939,stone,0,2)
      for(let j=0;j<2;j++){
         const x=-141.563+3.474*j
         B(x,3.981,-.227,3.432,8.691,.544,stone,2)
         B(x,1.879,.087,2.817,3.88,.221,iron,3)
         panel(x,1.881,.244,2.615,3.603,ink,0,4)
         B(x,2.862,.323,2.787,.119,.205,iron,3)
         B(x,1.394,.342,.083,2.754,.101,iron,3)
         panel(x,6.387,.112,2.491,3.289,ink,0,4)
         B(x,6.379,.211,.079,3.32,.238,iron)
         if(j)for(let q=0;q<29;q++)B(x,.083+q*.117,.311,2.713,.106,.112,0x403b36,3)
         else for(let s of S)R(x+s*.183,.917,.429,x+s*.183,1.67,.429,.019,brass,3)
      }
      reveal(-136.066,.456,-.421,h)
      panel(-141.561,4.219,.171,1.148,.198,art.andaz)
   })
   // Close the shop, porter's lobby and the second-floor gallery.
   floorHotel(D)
   B(-158.806,8.213,-3.727,16.412,.257,10.221,0x574b3d)
   const A=[-167.035,8.084,1.382],D0=[-163.787,8.084,4.352]
   F(A,D0,[-150.541,8.084,4.354],[-150.541,8.084,1.38],0x574b3d)
   B(-143.211,8.213,-2.39,14.319,.259,13.191,coffee)
   B(-164.501,4.059,-8.809,5.013,8.169,.254,coffee)
   B(-161.938,4.059,-6.046,.198,8.28,5.518,mahogany)
   B(-156.103,4.04,-3.467,11.892,8.224,.229,0x6c4537,1)
   B(books,4.073,.435,.187,8.293,7.832,mahogany)
   B(-145.56,3.977,-4.739,10.104,8.231,.179,mahogany)
   B(-140.658,4.102,.092,.179,8.228,9.293,basalt)
   B(-145.306,3.921,-.147,10.4,.212,8.868,cream)
   B(-145.322,6.051,2.419,10.219,4.214,.19,mahogany,5)
   for(let x of [-161.551,-153.81])B(x,4.041,3.969,.579,8.186,.553,cream,2)
}

function bank(v){
   const {H,U,glass,eco}=v
   const {B,panel,frame,arch,R,lathe,F}=H
   const arches=[],pairs=[],roses=[],reliefs=[]
   walls(H,trust,(side,w)=>{
      if(side!==0&&side!==1&&side!==8)return
      const [x,z]=trust[side],[X,Z]=trust[(side+1)%trust.length]
      const dx=(X-x)/w,dz=(Z-z)/w,angle=atan2(-dz,dx)
      const n=side===8?2:5,W=w/n,west=side===1
      const position=(u,y,d)=>[(x+X)*.5+dx*u-dz*d,y,(z+Z)*.5+dz*u+dx*d,angle]
      const spring=4.659,top=13.361
      B(0,(spring+top)/2,-.153,w,top-spring,.454,stone,2)
      B(0,spring+.186,.203,w+.245,.21,.319,ivory,2)
      B(0,spring-.036,.172,w+.117,.099,.261,ash)
      B(0,6.077,.132,w+.084,.211,.277,stone,2)
      B(0,9.631,.127,w+.101,.132,.261,stone,2)
      B(0,12.768,.203,w+.109,.264,.348,ivory,2)
      for(let j=0;j<=n;j++){
         const u=W*(j-.5*n),d=j>0&&j<n?.713:1.021
         B(u,1.846,-.057,d,5.69,.781,stone,2)
         B(u,.173,.042,d+.074,.597,.889,ash,2)
         B(u,.508,.119,d+.096,.129,.681,sand,2)
         B(u,4.52,.057,d+.142,.228,.749,ivory,2)
         B(u,5.421,.163,d-.072,west?1.047:1.019,.287,stone,2)
         roses.push([...position(u,5.453,.342),.531,.531,.28])
      }
      for(let j=0;j<n;j++){
         const x=W*(j+.5-n*.5)
         const portal=n===5&&j===2
         const muji=west&&j>2,drug=west&&j<3
         let left=x-W*.5+(j===0?.53:.374),right=x+W*.5-(j+1===n?.53:.374)
         let m=(left+right)*.5,width=right-left
         if(n===5&&j>0&&j<4){
            for(let s of S)arches.push([...position(x+s*W*.178,0,.133),W/6.392,1,1])
         }else{
            for(let s of S)pairs.push([...position(x+s*W*.188,0,.142),W/6.392,1,1])
         }
         if(!portal)for(let q=-1;q<2;q++)reliefs.push([...position(x+q*W*.286,5.451,.117),W*.276,1.042,1])
         if(portal){
            for(let s of S){
               const u=x+s*(width*.5-.311)
               lathe(u,.012,.658,[[.449,-.316],[.449,.217],[.411,.301],[.386,.352],[.424,.451],
                  [.427,.515],[.369,.571],[.331,.622],[.308,4.357],[.347,4.392],[.358,4.496],[.397,4.528],
                  [.445,4.732],[.509,4.793]],ivory,0,16)
               B(u,.134,.528,.941,.754,.936,stone,2)
               B(u,4.819,.581,1.037,.331,1.015,sand,2)
               for(let t=-1;t<=1;t++){
                  B(u+t*.242,4.563,1.049,.181,.348,.151,biscuit,0,0,.136,t*.192)
                  panel(u+t*.244,4.65,1.168,.236,.274,art.scroll)
               }
               B(u,5.52,.477,.913,1.095,.783,stone,2)
               panel(u,5.569,.888,.792,.971,art.scroll)
            }
            B(x,5.532,.522,width+.287,1.226,.668,stone,2)
            B(x,5.018,.598,width+.643,.195,.894,ivory)
            B(x,6.228,.64,width+1.111,.281,1.136,ivory,2)
            B(x,6.459,.719,width+1.208,.219,1.169,sand,2)
            for(let t=-13;t<=13;t++)B(x+t*(width+.677)/27,6.065,1.187,.126,.172,.316,biscuit)
            panel(x,5.557,.933,width-1.621,.945,art.bank)
         }
         const low=west?-.051:.245+(x/w)*-.42
         const cloth=portal?4.045:4.174
         let tone=drug?silver:muji?iron:basalt
         B(m,low-.292,-.169,width,.688,.576,basalt)
         B(m,4.409,-.075,width,.574,.413,muji?plum:drug?silver:iron,3)
         glass(m,(cloth+low)/2,-.082,width,cloth-low)
         for(let q of [left+.05,right-.05])B(q,(cloth+low)/2,-.061,.111,cloth-low,.153,tone,3)
         if(muji||portal||drug&&j===1){
            let door=muji?m+(j===3?-.277:.137)*width:m
            const d=portal?2.219:1.867
            for(let s of S){
               B(door+d*.5*s,2.091,-.023,.095,4.136,.152,tone,3)
               B(door+.491*s,low+2.668,.157,.913,.071,.113,tone,3)
               R(door+s*.162,.894+low,.132,door+s*.162,1.62+low,.132,.022,portal?brass:tone,3)
               for(let t of [.921,1.571])B(door+s*.162,t+low,.045,.052,.046,.207,tone,3)
            }
            B(door,1.279+low,.018,.072,2.634,.17,tone,3)
            B(door,low+2.663,.031,d+.091,.123,.151,tone,3)
            if(drug&&portal)panel(door,3.47,.176,2.71,.665,art.beauty)
            else if(portal){
               B(door,3.376,.127,d+.812,.899,.194,ink,3)
               panel(door,3.527,.245,d+.493,.266,art.logo)
               panel(door,3.248,.246,1.587,.213,art.fifth)
            }
         }
         B(m,(low+4.774)*.5,-5.057,width+.914,4.881-low,.265,muji?biscuit:drug?0x635340:coffee,5)
         B(m,4.197,-2.544,width+.483,.196,5.041,iron)
         B(m,low-.016,-2.515,width+.483,.142,5.021,muji?elm:ash,muji?5:0)
         // Physical bays are recessed behind the transparent street layer.
         // Keep a shadowed return at each flank instead of a full bright card.
         B(left+.015,2.111,-2.602,.138,4.649,4.953,muji?0x594333:drug?0x312d27:iron)
         if(j+1===n)B(right-.015,2.067,-2.608,.14,4.558,4.939,coffee)
         if(muji||drug)shop(v,m,low,width,muji,j,portal)
         else{
            panel(m,2.271,-4.896,width*.87,2.813,navy,0,4)
            frame(m,2.267,-4.759,width*.89,2.913,.099,.134,pewter,3)
            B(m,1.017,-2.667,width*.827,.082,.787,brass,3)
            B(m,.617,-2.661,width*.755,.761,.667,elm,5)
            for(let t of S)B(m+t*1.333,4.064,-2.17,1.114,.071,.191,lit,7)
            if(!portal)panel(m,2.264,-4.521,2.739,1.461,art.print)
         }
      }
      if(west){
         const x=W*1.5,d=W*2-.848
         B(x,4.396,.717,d,.083,1.311,0x780f20,0,0,.113)
         B(x,4.101,1.313,d+.001,.452,.101,plum)
         B(x,3.855,1.317,d-.206,.035,.116,0x5f0f1b)
         for(let s of S){
            B(x+s*2.691,3.777,.437,4.882,.361,.814,basalt)
            B(x+s*1.122,3.756,1.217,.031,.451,.091,iron)
         }
         panel(x,3.479,1.36,3.896,.814,art.muji)
      }
   })
   H.instances('475 · round headed banking windows',arches,({B,panel,arch,frame,R,F})=>{
      // A glazed lower sash and a semicircle above a carved spandrel.
      panel(0,7.773,.041,1.652,2.968,ink,0,4)
      frame(0,7.781,.096,1.784,3.122,.129,.172,sand,2)
      B(0,7.804,.15,.063,2.884,.096,pewter,3)
      B(0,8.743,.149,1.574,.066,.106,pewter,3)
      B(0,9.75,.114,1.864,.795,.244,ash,2)
      B(0,9.316,.244,1.924,.104,.172,biscuit,2)
      panel(0,10.821,.047,1.638,1.331,ink,0,4)
      const z=.052,R0=.812,h=11.472
      for(let j=0;j<14;j++){
         let U=j*PI/14,V=(j+1)*PI/14
         F([0,h,z],[R0*cos(U),h+R0*sin(U),z],[R0*cos(V),h+R0*sin(V),z],null,ink,4)
      }
      arch(0,h,.221,.818,1.037,.818,.197,sand,2,17)
      arch(0,h,.263,.881,.949,.881,.061,ivory,0,17)
      B(0,12.349,.248,.331,.387,.343,stone,2,0,0,.0)
      B(0,11.395,.172,.071,2.311,.129,iron,3)
      B(0,h,.172,1.638,.063,.121,iron,3)
      for(let s of S){
         B(s*.917,10.819,.128,.212,1.312,.215,sand,2)
         B(s*.951,11.431,.263,.379,.128,.191,ivory)
         R(0,h,.127,.544*s,h+.572,.127,.024,basalt,3,5)
      }
   })
   H.instances('475 · cast spandrels',arches,({panel})=>panel(0,9.768,.261,1.658,.679,art.garland))
   H.instances('475 · terminal sash',pairs,({B,panel,frame})=>{
      for(let y of [7.824,11.223]){
         panel(0,y,.057,1.762,2.691,ink,0,4)
         frame(0,y,.095,1.939,2.859,.139,.157,biscuit,2)
         B(0,y+.578,.144,1.752,.079,.089,pewter,3)
         B(0,y,.144,.065,2.709,.11,pewter,3)
      }
   })
   H.instances('475 · oval relief',roses,({panel})=>panel(0,0,0,1,1,art.scroll))
   H.instances('475 · street frieze',reliefs,({panel})=>panel(0,0,0,1,1,art.garland))
}
function shop(v,m,low,w,muji,j,portal){
   const {U:{G,B,panel,R,sphere,instances},eco}=v
   G(m,low,0,0,()=>{
      const boxes=[],lamps=[]
      let x=0
      if(muji){
         for(let q=0;q<4;q++)for(let t=0;t<2;t++){
            const x=q*1.16-1.716,y=3.113+.317*sin(q*3.41+t),z=t*-1.852-1.248
            R(x,y,z,x,4.163,z,.007,black,0,5)
            lamps.push([x,y,z,0,.76+.21*sin(q*1.771+t)])
         }
         instances('MUJI · paper lamps '+j,lamps,({sphere,B,R})=>{
            sphere(0,0,0,.471,.463,.471,lit,10)
            R(0,.422,0,0,.518,0,.123,bronze,0,8)
         })
         x=j===3?.849:-1.388
         if(j===4){
            panel(1.832,1.759,-.299,1.154,3.014,art.artist)
            B(1.832,1.767,-.356,1.219,3.197,.072,ivory)
         }
      }else{
         x=portal?1.492:j?1.673:-1.269
         if(!j)panel(.985,1.791,-.471,1.689,2.612,art.tea)
         for(let q of S)B(q*1.191,3.843,-2.265,1.632,.064,.093,lit,7)
      }
      B(x,.377,-1.013,1.551,.699,.911,muji?elm:cream,muji?5:0)
      B(x,.73,-1.006,1.595,.079,.963,ivory)
      B(0,1.951,-4.603,w-.422,3.785,.428,muji?coffee:0x282322)
      const rand=v.k.rng((muji?236:6954)+j)
      const colors=muji?[0xa7927e,0x716d5c,0x36404a,0x976444,0xcebc97,0x9e9b97]:[0xefd9bf,0xe4dec1,0xf4f2ea,0xf3e1cc,0x28241c]
      for(let i=0;i<6;i++){
         let y=.255+i*.575
         B(0,y,-4.132,w-.277,.052,.629,muji?pine:cream,muji?5:0)
         B(0,y-.051,-4.114,w-.39,.024,.326,sun,7)
         for(let t=-4;t<=4;t++)if(!eco||t%2===0){
            let height=.227+rand()*.227
            boxes.push([t*(w-.87)/9,y+.056,-4.194+rand()*.131,rand()*.081,.26+rand()*.165,height,.348,colors[Math.floor(colors.length*rand())]])
         }
      }
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)boxes.push([x+(i-1.5)*.345,.799,-.777-j*.419,rand()*.165,.228,.193+.243*rand(),.214,colors[Math.floor(colors.length*rand())]])
      instances('Fifth · '+(muji?'cotton':'cosmetics')+j,boxes,({B,R})=>{
         if(muji){
            B(0,.516,0,1,1,.972,white,11)
            B(0,.51,.513,1.04,.116,.104,sand)
         }else{
            B(0,.397,0,.748,.771,.733,white)
            B(0,.889,0,.521,.231,.581,silver,3)
            B(0,.265,.391,.684,.156,.058,ash)
         }
      })
   })
}

function bottles(H,rand,title,poses){
   H.instances(title,poses,({R,B})=>{
      R(0,.007,0,0,.201,0,.041,0xd0dfac,3,8)
      R(0,.204,0,0,.241,0,.041,0xd0dfac,3,8,.016)
      R(0,.239,0,0,.298,0,.016,0xd0dfac,3,7)
      R(0,.297,0,0,.322,0,.017,0xffd382,3,6)
      R(0,.074,0,0,.155,0,.0425,0xfff4de,0,8)
      B(0,.119,.044,.042,.012,.007,mahogany)
   })
}
function restaurant(v){
   const {D,H,J,glass,eco,k}=v
   const {B,R,panel,F,G,instances,lathe,sphere,frame}=D
   const rand=k.rng(60433),bookshelf=[],spirits=[],glasses=[],ribs=[]
   // Shop mezzanine, slatted wall and continuous bent oak ceiling.
   B(-156.443,4.24,-1.916,10.968,.523,2.86,coffee,5)
   B(-156.451,4.409,-.491,10.985,.392,.193,oak,5)
   B(-156.451,4.429,-.369,10.731,.091,.078,ivory)
   B(-156.454,5.558,-.503,11.018,.057,.093,bronze,3)
   for(let i=0;i<=10;i++){
      const x=-161.853+i*1.08
      B(x,5.038,-.517,.059,1.151,.075,bronze,3)
   }
   for(let i=0;i<10;i++)panel(-161.286+i*1.079,5.079,-.542,1.043,.879,art.weave)
   for(let i=0;i<22;i++){
      const x=-164.102+i*.606
      ribs.push([x,0,0,0])
   }
   instances('The Shop · bent slats',ribs,({B})=>{
      B(0,7.861,.31,.144,.331,6.953,oak,5)
      B(0,7.713,.318,.119,.055,6.812,pine,5)
      B(0,7.682,-1.463,.063,.022,.067,lit,7)
      B(0,7.68,2.356,.064,.025,.076,lit,7)
   })
   for(let x=-161.328;x<-151.19;x+=.513)B(x,3.921,-1.752,.123,.189,2.996,elm,5)
   for(let x=-159.74;x<-151.04;x+=.404)B(x,3.905,3.68,.153,7.751,.208,oak,5)
   B(-155.978,3.899,3.932,7.604,7.812,.167,0x31602f,6)
   B(-155.978,3.904,3.561,7.611,7.816,.079,0x416133,6)
   B(-155.978,.102,3.523,7.749,.195,.336,mahogany,5)
   // Trays of ferns. The dense side faces the table and a second,
   // sparser row faces the street between the alternating oak fins.
   const plants=[]
   for(let i=0;i<12;i++)for(let j=0;j<11;j++){
      let x=-159.782+(i+.28)*.602+(j%2)*.203,y=.418+j*.694+rand()*.184
      const d=.996+rand()*.184
      plants.push([x,y,3.434-.137*rand(),PI+rand()*.519-.257,d,d,d,rand()>.6?0xe3ebaf:0xffffff])
      if(i%2===0)plants.push([x,y,4.052,rand()*.358-.179,.873])
   }
   instances('The Shop · fern wall',plants,({panel})=>panel(0,.019,0,1.064,1.148,art.branch))
   // Floor-to-ceiling open stacks with rolling book groups and ceramics.
   G(books-.126,0,.299,-Q,()=>{
      B(0,3.969,.063,5.883,7.849,.121,oak,5)
      for(let s of S)B(s*2.785,4.002,.205,.111,7.951,.383,elm,5)
      for(let j=0;j<13;j++){
         const y=.321+j*.604
         B(0,y,.224,5.713,.08,.483,pine,5)
         B(0,y-.062,.381,5.569,.034,.077,lit,7)
         for(let i=0;i<4;i++){
            const x=(i-1.5)*1.379
            B(x-.693,y+.302,.209,.044,.578,.347,elm,5)
            if((i+j*3)%5===1){
               lathe(x,y+.052,.286,[[.094,0],[.171,.183],[.119,.279],[.062,.319],[.076,.419]],ivory,0,9)
               continue
            }
            let length=rand()>.74?5:eco?8:11
            const family=[0x36494a,0x4b615b,0x806743,0x7c4432,0x2a384a,0x613c23,0x674a3b][Math.floor(rand()*7)]
            for(let t=0;t<length;t++){
               let u=x-.543+t*.099
               bookshelf.push([u,y+.045,.292,0,.076+rand()*.021,.244+rand()*.248,.241+rand()*.041,rand()>.32?family:ivory])
            }
         }
      }
      instances('The Shop · library wall',bookshelf,({B})=>{
         B(0,.5,0,1,1,1,white)
         B(0,.789,.513,.966,.046,.081,brass,3)
         B(0,.316,.517,.986,.147,.068,ivory)
      })
   })
   // Recessed copper service bar on the north, bottle bank at eye level.
   B(-157.351,.48,-1.331,11.983,.947,.673,iron,5)
   B(-157.339,.861,-.981,12.056,.128,.133,bronze,3)
   B(-157.339,.994,-1.286,12.101,.119,.895,0xc9b28d,3)
   B(-157.339,1.058,-1.188,12.056,.041,.611,0x865332,3)
   B(-157.339,1.112,-1.193,11.863,.017,.233,lit,7)
   B(-157.235,1.723,-3.112,11.251,3.456,.309,0x6a3622,1)
   for(let j=0;j<3;j++){
      B(-157.258,1.113+.626*j,-2.801,10.642,.071,.362,bronze,3)
      B(-157.27,1.157+.626*j,-2.885,10.518,.031,.176,sun,7)
      for(let i=0;i<(eco?32:51);i++){
         const x=-162.323+i*(eco?.321:.202)
         spirits.push([x,1.182+.626*j,-2.791+rand()*.074,rand()*.724,1.081,1.027+rand()*.391,1.04,[teal,0x997341,0x694533,0x36612f,0x996537][Math.floor(rand()*5)]])
      }
   }
   bottles(D,rand,'The Shop · copper bar',spirits)
   for(let i=0;i<8;i++){
      const x=-162.281+i*1.366
      R(x,2.178,-1.412,x,3.835,-1.412,.017,iron,3)
      lathe(x,2.137,-1.412,[[.061,0],[.041,.189],[.018,.216]],lit,7,8)
      B(x,.441,-.928,.031,.754,.081,pewter,3)
   }
   for(let q=0;q<29;q++)glasses.push([-161.991+q*.337,1.136,-1.146,rand(),.912+rand()*.101])
   // A black leather corner banquette stands just inside the chamfer.
   B(-164.537,.344,-7.979,4.367,.517,.89,mahogany,5)
   B(-164.521,1.107,-8.201,4.36,1.069,.306,0x664334,11)
   for(let q of [0,1]){
      let x=-165.336+q*1.797
      R(x,.012,-6.94,x,.726,-6.94,.043,bronze,3)
      R(x,.691,-6.94,x,.784,-6.94,.469,oak,5,15)
      R(x,.01,-6.94,x,.076,-6.94,.309,basalt,3,11)
   }
   for(let s of S){
      B(-166.513,.322,-2.743+s*1.112,.803,.554,2.177,coffee,5)
      B(-166.821,.844,-2.743+s*1.112,.145,.692,2.173,0x68412b,11)
      B(-166.419,.582,-2.743+s*1.112,.57,.112,2.107,0x885335,11)
   }
   B(-162.489,.469,-4.49,1.011,.947,2.812,cedar,5)
   B(-162.489,.966,-4.49,1.067,.074,2.886,ivory,2)
   B(-162.681,1.104,-4.291,.143,.133,.266,iron,3)
   B(-162.718,1.351,-4.291,.047,.376,.593,black,3,-.024,0,.153)
   const wires=[]
   for(let [i,y]of [4.571,5.511,4.078].entries()){
      const x=table+(i-1)*2.785
      wires.push([x,y,middle,0,1+.129*sin(i*2.31)])
      R(x,y+.467,middle,x,7.958,middle,.012,ink)
   }
   instances('The Shop · woven pendants',wires,({sphere,R,lathe})=>{
      lathe(0,0,0,Array.from({length:14},(_,i)=>[.557*sin(PI*(i+.4)/13.8),-.557*cos(PI*(i+.4)/13.8)]),lit,10,19)
      R(0,.509,0,0,.606,0,.087,brass,3,9)
      if(eco)return
      for(let k=0;k<9;k++){
         let a=(k+.95)*PI/10.89
         let h=.558*cos(a),r=.558*sin(a)
         lathe(0,0,0,[[r+.008,h-.007],[r+.008,h+.003]],white,7,19)
      }
   })
   B(table,.774,middle,6.543,.122,.997,elm,5)
   B(table,.836,middle,6.597,.033,1.016,pine,5)
   for(let s of S)for(let t of S)B(table+s*2.963,.368,middle+t*.368,.091,.738,.094,coffee,5)
   const settings=[]
   for(let [x,z,a]of seats)settings.push([x,.862,middle+(z>middle?.289:-.289),a])
   instances('The Shop · bent wood',seats.map(([x,z,a])=>[x,0,z,a]),({B,R,lathe})=>{
      for(let q of S)for(let s of S)R(q*.252,.015,s*.239,q*.208,.435,s*.202,.023,mahogany,5,6,.032)
      B(0,.437,0,.496,.084,.486,0xb1997b,11)
      for(let q of S)R(q*.219,.262,-.18,q*.248,.821,-.217,.021,coffee,5,7,.037)
      for(let j=0;j<7;j++){
        const h=.601,j1=j*PI/7,j2=(j+1)*PI/7
        R(-.297*cos(j1),.733+.102*sin(j1),-.264*sin(j1),-.297*cos(j2),.733+.102*sin(j2),-.264*sin(j2),.032,coffee,5,7)
      }
   })
   instances('The Shop · place settings',settings,({B,R})=>{
      B(0,.011,.012,.464,.011,.312,0xcab79d,11)
      R(0,.024,0,0,.044,0,.126,ivory,0,14,.137)
      R(0,.045,0,0,.053,0,.091,white,0,12)
      for(let s of S)B(s*.173,.028,.002,.017,.009,.222,silver,3)
      B(-.034,.065,0,.14,.018,.067,cream,11,.24)
   })
   for(let [x,y,z,t]of settings)glasses.push([x+.177,.885,z+(z>middle?-.145:.145),0,.82])
   instances('The Shop · stemware',glasses,({lathe,R})=>{
      lathe(0,.032,0,[[.034,0],[.008,.011],[.008,.079],[.046,.137],[.037,.194]],0xc6bba6,3,7)
   })
   for(let j=0;j<4;j++){
      const x=table+(j-1.5)*1.884
      lathe(x,.856,middle,[[.094,0],[.13,.11],[.091,.191],[.095,.21]],0x859280,3,9)
      for(let i=0;i<7;i++){
         let u=x+.113*cos(i*2.43),z=middle+.107*sin(i*2.43),h=1.113+rand()*.12
         R(x,1.001,middle,u,h,z,.008,fern)
         sphere(u,h,z,.048,.047,.046,i%3?cream:green)
      }
   }
}

function lobbyRoom(v){
   const {D,J,H,k,eco}=v
   const {B,F,G,lathe,R,panel,frame,instances,sphere}=D
   const lamps=[],boxplants=[],leafsprays=[],rand=k.rng(9654)
   // A suspended field of flush cones and a lacquered reception desk.
   for(let i=0;i<7;i++)for(let j=0;j<8;j++){
      const x=-149.47+.724*i,z=-2.001+.694*j
      lamps.push([x,3.546,z,0])
   }
   instances('Andaz · reception bulbs',lamps,({B,R,lathe})=>{
      lathe(0,0,0,[[.081,.0],[.114,.071],[.128,.146],[.161,.177]],lit,7,9)
      R(0,.164,0,0,.278,0,.158,bronze,3,10)
      R(0,-.021,0,0,.007,0,.081,white,7,9)
   })
   B(desk,.422,-1.197,3.657,.786,.773,0xddd3bf)
   B(desk,.142,-1.182,3.757,.134,.789,silver,3)
   B(desk,.906,-1.199,3.798,.193,.831,cream,2)
   B(desk,.991,-1.197,3.821,.036,.868,0xf0eadf)
   for(let i=-1;i<=1;i++){
      const x=desk+i*1.205
      B(x,.559,-.797,1.157,.419,.041,ivory)
      B(x,.794,-.773,1.171,.023,.031,pewter,3)
      if(!i)continue
      B(x,1.136,-1.166,.102,.234,.081,ink,3)
      B(x,1.313,-1.199,.502,.31,.044,basalt,3,0,.128)
      B(x,1.048,-1.487,.411,.039,.158,iron)
   }
   for(let j=0;j<8;j++){
      let y=1.748+j*.254,tau0=j*1.965
      R(desk,y-.249,-1.181,desk,y+.18,-1.181,.016,brass,3)
      B(desk+.089*sin(tau0),y,-1.194,.683,.041,.379,white,0,tau0,.392,-.292)
   }
   B(-147.24,1.979,-4.596,5.322,3.699,.18,ivory,2)
   panel(-147.112,2.008,-4.46,4.34,3.47,art.art)
   frame(-147.112,2.008,-4.406,4.479,3.591,.066,.129,brass,3)
   B(-147.493,.466,-3.755,3.887,.859,1.015,mahogany,5)
   B(-147.493,.944,-3.755,3.977,.132,1.065,cedar,5)
   B(-149.944,1.834,-2.187,.783,3.691,3.374,mahogany,5)
   B(-144.152,1.811,-2.516,.536,3.697,3.813,stone,2)
   for(let s of S){
      const x=-142.497+s*.926
      B(x,1.923,-4.51,1.784,3.696,.224,black,3)
      frame(x,1.438,-4.281,1.528,2.781,.119,.222,bronze,3)
      for(let t of S)B(x+.333*t,1.358,-4.297,.641,2.626,.116,basalt,3)
      B(x,3.002,-4.297,.459,.186,.163,silver,3)
      B(x,3.002,-4.196,.191,.026,.042,sun,7)
   }
   // High backed club chairs and a brass coffee table in the lobby lounge.
   for(let s of S){
      const x=-142.531+s*.998
      B(x,.307,1.263,.971,.363,1.171,0x9a502d,11)
      B(x,.451,1.263,.938,.131,1.037,0x9c532e,11)
      B(x+s*.389,.867,1.263,.231,.891,1.143,0x814121,11,0,0,-s*.08)
      for(let t of S){
         B(x,.641,1.263+t*.539,1.028,.334,.173,0xb16d42,11)
         B(x,.843,1.263+t*.552,.94,.064,.161,coffee,5)
         B(x+s*.387,.127,1.263+t*.468,.073,.244,.076,mahogany)
      }
   }
   R(-142.559,.417,1.392,-142.559,.499,1.392,.451,silver,3,16)
   R(-142.559,.043,1.392,-142.559,.418,1.392,.081,bronze,3,9)
   R(-142.559,.016,1.392,-142.559,.078,1.392,.287,brass,3,11)
   lathe(-142.484,.515,1.321,[[.061,0],[.106,.12],[.041,.21],[.069,.264]],cream,0,10)
   for(let j=0;j<9;j++){
      const x=-142.484+sin(j*2.313)*.129,z=1.321+cos(j*2.313)*.131,y=1.093+.077*sin(j*.606)
      R(-142.484,.766,1.321,x,y,z,.006,leaf,0,5)
      sphere(x,y,z,.062,.057,.064,j%2?gold:pale)
   }
   for(let j=0;j<3;j++){
      let z=.11+j*1.311
      R(-142.461,3.127,z,-142.461,3.807,z,.011,iron,3,6)
      lathe(-142.461,2.627,z,[[.442,0],[.391,.411],[.151,.43],[.097,.536]],iron,0,16)
      R(-142.461,2.608,z,-142.461,2.675,z,.407,lit,7,16)
   }
   for(let s of S){
      const x=lobby+s*2.319,z=4.821
      H.B(x,.261,z,1.924,.68,.657,0x343338,3)
      H.B(x,.578,z,1.979,.107,.71,iron,3)
      H.B(x,.639,z,1.827,.031,.622,0x281d15)
      for(let u of S){
         boxplants.push([x+u*.467,.934,z,0,.959,.92,.791])
         for(let j=0;j<(eco?15:32);j++){
            let t=j*2.398,r=.33+.111*rand(),h=.211*rand()
            leafsprays.push([x+u*.467+sin(t)*r,.94+h,z+cos(t)*r*.848,t,.24,.28,.248])
         }
      }
   }
   J.instances('Andaz · clipped laurel',boxplants,({sphere})=>{
      for(let i=0;i<6;i++)sphere(.167*sin(i*2.314),.128*sin(i*3.891),.155*cos(i*2.314),.286,.287,.297,i%2?green:leaf,6)
   })
   J.instances('Andaz · exterior planting',leafsprays,({panel})=>panel(0,0,0,1.42,1.327,art.branch))
}
function build(k,b,lod=0){
   const {T,phases}=k,near=!lod,far=lod===2
   const set=k.shared.libraryCorners||={}
   set.inv||=k.frame().clone().invert()
   if(near&&!set.art)phases(function cornerAtlas(){signs(k,set)})
   phases(function fifthCorner(){
      const tool=id=>window.PlazaLobby.kit(k,b,set,id,near?set.art:null,finish)
      const H=tool(0),D=near?tool(1):H,U=near?tool(2):H,J=near?tool(4):H
      const grade=window.Landmarks.libraryWay.cornerGrade
      const pane=new T.PlaneGeometry(),M=new T.Matrix4()
      const mat=near&&finish(k,b,set,48)
      function glass(x,y,z,w,h){
         k.add(pane,mat,M.makeScale(w,h,1).setPosition(x,y,z))
      }
      const v={H,D,J,U,near,far,k,eco:k.eco,glass,set,grade}
      tower(v)
      if(!near)return
      k.group(0,hotel,0,0,()=>{
         phases(function andazCorner(){entrance(v)},
             function theShop(){restaurant(v)},
             function hotelLounge(){lobbyRoom(v)})
      })
      k.group(0,farm,0,0,()=>{
         phases(function trustCompany(){bank(v)})
      })
   })
}
window.LibraryCorners={bins,home,trust,build,init,seats,guests,staff,walks,hotel,farm,corner,lobby,
   surfaces:{walls,pre,vertex,common,finish,streetPanes}}
})()
