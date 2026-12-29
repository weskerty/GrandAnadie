// SUMMIT daylight. The distant radiance map is a single capture of our
// Manhattan, in the exact frame used to project the glass. Close glazing,
// steel, void, cylinders, bubbles and moving clouds are resolved in-room.
;(()=>{
'use strict'
const {PI,cos,sin,abs,round,floor,hypot}=Math,Q=PI/2,S=[-1,1],tau=2*PI
const mirror={x:[-22.627,21.015],z:[9.178,18.507],gap:[-13.74,11.033,9.813,18.507],
  levels:[319.4,326.136],affinity:[-16.54,-19.854,5.804,-13.352],guests:{value:null},guestStrength:{value:0}}
const A=window.VanderbiltAir={mirror,appearance,finish,glass,reflect,affinity,unity}
function appearance(k,set){
   if(set.airMap)return
   const {T}=k,map=k.tex(2,2,c=>{c.fillStyle='#a3bdc7';c.fillRect(0,0,2,2)})
   map.wrapS=T.RepeatWrapping;map.anisotropy=2
   if(T.NoColorSpace!=null)map.colorSpace=T.NoColorSpace
   set.airMap=map;set.airReady={value:0}
   if(typeof Image==='undefined')return
   const poster=new Image()
   poster.decoding='async'
   poster.onload=()=>{map.image=poster;map.needsUpdate=true;set.airReady.value=1}
   poster.src='./data/summit-skyline.webp'
}
const fields=`
 uniform mat4 airFrame;
 uniform float airTime;
 varying vec3 airXYZ;
 varying vec3 airNormal;
 varying float airID;
 varying vec4 airClip;
 float airHash(vec2 p){
    vec3 v=fract(p.xyx*vec3(.103,.115,.126));v+=dot(v,v.zyx+17.114);
    return fract((v.x+v.y)*v.z);
 }
 vec4 airBall(vec2 c){
    float n=airHash(c+1.928),r=.309+.217*n;
    float t=airTime*(.348+.236*airHash(c+3.779))+n*36.3;
    float b=airHash(c+.129);
    float hop=.112+step(.513,b)*(b-.513)*9.641;
    vec2 xz=vec2(-15.849,-19.171)+c*vec2(1.229,1.234);
    xz+=.121*vec2(sin(t*1.604),cos(t*1.218));
    vec2 toEye=xz-(airFrame*vec4(cameraPosition,1.)).xz;
    float d=length(toEye);
    xz+=.376*toEye/max(.041,d)*(1.-smoothstep(.15,1.186,d));
    return vec4(xz.x,r+.017+hop*abs(sin(t)),xz.y,r);
 }
`
const vertex=`
 #include <begin_vertex>
 mat4 airObject=airFrame*modelMatrix;
 #ifdef USE_INSTANCING
    airObject=airObject*instanceMatrix;
 #endif
 airXYZ=(airObject*vec4(position,1.)).xyz;
 airXYZ.y-=319.4;
 airNormal=mat3(airObject)*normal;
 airID=uv.x;
 #ifdef USE_INSTANCING
    if(airID>23.5&&airID<25.5){
       float ds=(fract(airTime*.692/.328609756)-.5)*.328609756;
       vec3 shift=vec3(.0,ds*.49996289,ds);
       transformed+=shift*mat3(airObject);
       airXYZ+=shift;
    }
    if(airID>10.5&&airID<11.5){
       vec3 at=airObject[3].xyz;
       vec2 cell=floor((at.xz-vec2(-15.849,-19.171))/vec2(1.229,1.234)+.5);
       vec4 ball=airBall(cell);
       vec3 delta=ball.xyz+vec3(.0,319.4,.0)-at;
       transformed=position*ball.w+delta*mat3(airObject);
       airXYZ=ball.xyz+mat3(airObject)*position*ball.w;
    }
 #endif
`
const common=`
 uniform sampler2D airView;
 uniform float airReady;
 #if defined(AIR_CLOCK) && !defined(NY_SKY_AVAILABLE)
    uniform vec3 nySkyLight,nyStormTint,nyHorizon,nyZenith,nyFog;
    uniform float nyCloud,nyHaze;
 #endif
 float airWave(float x){return abs(fract(x+.5)-.5);}
 float airHalo(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
 float airEdge(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
 float airNoise(vec2 p){
    vec2 c=floor(p),v=fract(p);v=v*v*(3.-2.*v);
    return mix(mix(airHash(c),airHash(c+vec2(1,0)),v.x),mix(airHash(c+vec2(0,1)),airHash(c+vec2(1)),v.x),v.y);
 }
 // The skyline probe was rendered at midday. Retain its
 // parallax below the horizon. Above it use the same hour, orientation
 // and drifting cloud field that a visitor sees beyond the glazing.
 vec3 airBackdrop(vec3 c,vec3 v){
    #ifdef AIR_CLOCK
       float mist=(.37*nyCloud+.36*nyHaze)*(1.-smoothstep(.0,.42,-v.y));
       vec3 city=mix(c*nySkyLight,nyFog,mist);
       float sky=smoothstep(-.019,.057,v.y);
       // Preserve the crowns of taller buildings across the skyline.
       sky*=mix(smoothstep(.051,.186,c.g),1.,smoothstep(.02,.153,v.y));
       vec3 dome=city;
       if(sky>.001){
          #ifdef NY_SKY_AVAILABLE
             dome=nySky(v*mat3(airFrame),c,1.36);
          #else
             dome=mix(nyZenith,nyHorizon,exp2(-5.6*max(.0,v.y)));
             vec3 storm=nyStormTint*(.68+.54*c.g/(.4+c.g));
             dome=mix(dome,storm,nyCloud*smoothstep(.0,.167,v.y));
          #endif
       }
       return mix(city,dome,sky);
    #else
       return c;
    #endif
 }
 vec3 airLookup(vec3 p,vec3 r){
    // Parallax correct to the lower skyline for steeply downward rays.
    // Radiance probe is centred 6.219 m above the first floor.
    vec3 a=p-vec3(0.,6.219,0.);
    vec3 s=sign(r+.0000001);
    vec3 hit=(vec3(467.,316.,493.)-s*a)/max(abs(r),vec3(.0001));
    float reach=min(hit.x,min(hit.y,hit.z));
    vec3 v=normalize(a+max(reach,4.)*r);
    vec3 c=mix(vec3(.148,.168,.184),vec3(.436,.624,.947),smoothstep(-.33,.469,v.y));
    if(airReady>.5){
       vec2 st=vec2(.5+atan(v.x,v.z)*.159154943,.5+asin(clamp(v.y,-.99999,.99999))*.318309886);
       vec3 raw=texture2D(airView,st,-.743).rgb;
       c=pow(raw,vec3(2.2));
       c=c/max(vec3(.055),1.-c);
       c=min(c*vec3(.964,1.001,1.061),vec3(5.321));
    }
    return airBackdrop(c,v);
 }
 vec3 airSkyline(vec3 p,vec3 r,float bay,float rail){
    float edge=airEdge(bay,.053,.029);
    float girder=airEdge(rail,.117,.042);
    float fins=airEdge(bay-.048,.024,.018);
    vec3 c=airLookup(p,r);
    vec3 metal=vec3(.086,.123,.144)*(.823+.183*sin(rail*14.821))+.288*c;
    return mix(c,metal,max(edge,girder))+.167*fins;
 }
`
const trace=`
 uniform sampler2D floorVisitors;
 uniform float guestStrength;
 bool airReactive=false;
 vec3 airVisitors(vec3 c){
    if(guestStrength<.002)return c;
    vec2 st=airClip.xy/max(.000001,airClip.w)*.5+.5;
    vec4 guest=texture2D(floorVisitors,vec2(st.x,1.-st.y));
    // The shared skinning shader puts -5 in moving HDR pixels for
    // temporal rejection. Eco draws opaque +1. Zero is clear glass.
    float mask=clamp(guest.a<0.?-.2*guest.a:guest.a,0.,1.);
    airReactive=guest.a<-.052;
    // Samples at the edge interpolate with transparent black.
    vec3 body=guest.rgb/max(.045,mask);
    return mix(c,body,clamp(guestStrength*mask*.928,0.,1.));
 }
 float airColumn(vec2 p,vec2 d,vec2 o){
    vec2 a=p-o;
    float q=dot(d,d),b=dot(a,d),h=b*b-q*(dot(a,a)-1.338649);
    if(h<=.0||b>=.0)return 500.;
    float t=(-b-sqrt(h))/max(.00001,q);
    return t>.013?t:500.;
 }
 float airGrid(vec2 st,vec2 scale,float w){
    vec2 q=st/scale;
    vec2 v=abs(fract(q+.5)-.5)*scale;
    float a=clamp(max(length(dFdx(st)),length(dFdy(st)))*.421,.0021,.068);
    return airEdge(min(v.x,v.y),w,a)*min(1.,.016/a);
 }
 vec3 airHall(vec3 p,vec3 r){
    vec3 gain=vec3(.994,1.,1.),sum=vec3(0.);
    bool west=p.x< -14.28&&p.z<8.98;
    bool east=p.x>18.421&&p.z<8.98;
    float zp=west? -14.427:east? -16.142:9.178;
    float lo=east?18.617:-22.627,hi=west?-14.31:21.015;
    p+=r*.011;
    for(int i=0;i<5;i++){
       float end=p.x>11.582?15.239:18.507;
       vec3 dir=sign(r+.0000001);
       vec3 bound=vec3(dir.x>.0?hi:lo,dir.y>.0?12.996:0.,dir.z>.0?end:zp);
       if(dir.x>.0&&p.z>15.239)bound.x=min(11.582,hi);
       vec3 hit=(bound-p)*dir/max(abs(r),vec3(.00001));
       if(dir.y>.0&&p.y<6.402||dir.y<.0&&p.y>6.745){
          float edge=dir.y>.0?6.412:6.736;
          float t=(edge-p.y)/r.y;
          vec2 pt=p.xz+t*r.xz;
          bool opening=min(length(pt-vec2(-18.104,12.742)),length(pt-vec2(15.374,12.742)))<1.206;
          if(!opening&&(pt.x< -13.74||pt.x>9.813||pt.y<11.033))hit.y=t;
       }
       hit=max(hit,vec3(.001));
       float d=min(min(hit.x,hit.y),hit.z);
       float left=airColumn(p.xz,r.xz,vec2(-18.104,12.742));
       float right=airColumn(p.xz,r.xz,vec2(15.374,12.742));
       float post=min(left,right);
       float at=p.y+r.y*post;
       bool column=post<d&&at>6.389&&at<6.807;
       p+=r*(column?post:d);
       if(column){
          vec2 c=left<right?vec2(-18.104,12.742):vec2(15.374,12.742);
          vec2 n=normalize(p.xz-c);
          float band=airEdge(airWave(atan(n.x,n.y)*2.546479),.019,.013);
          gain*=vec3(.781,.811,.816)*(1.-.277*band);
          r=reflect(r,vec3(n.x,.0,n.y));
       }else if(d==hit.y){
          float joint=min(airWave((p.x+22.627)/1.828),airWave((p.z-9.178)/1.819));
          float line=airEdge(joint,.003,.0039);
          gain*=vec3(.798,.838,.851)*(1.-.516*line);
          r.y=-r.y;
       }else if(d==hit.z&&dir.z<0.){
          if(west||east){
             float bay=airWave(p.x/1.82)*1.82;
             return sum+gain*airSkyline(p,r,bay,airWave(p.y/6.6)*6.6);
          }
          if(abs(p.x-7.129)<1.209&&p.y<2.729)return sum+gain*vec3(1.427,1.612,1.986);
          if(abs(p.x-17.058)<1.491&&p.y>6.733&&p.y<9.743)return sum+gain*vec3(.094,.127,.154);
          if(p.x< -14.34||p.x>18.62)return sum+gain*airLookup(p,r)*.643;
          float joint=min(airWave((p.x+14.31)/1.714),airWave(p.y/1.617));
          gain*=vec3(.795,.831,.839)*(1.-.482*airEdge(joint,.002,.004));
          r.z=-r.z;
       }else if(d==hit.x&&(west&&dir.x>.0||east&&dir.x<.0)){
          r.x=-r.x;gain*=.724;
       }else{
          float bay=d==hit.x?airWave((p.z+14.441)/1.938)*1.938:airWave((p.x+22.627)/1.9005)*1.9005;
          float rail=min(abs(p.y-.071),abs(p.y-12.927));
          if(p.x< -13.744||p.x>9.812)rail=min(rail,abs(p.y-6.549)-.14);
          float ledge=airEdge(p.y-7.969,.029,.023)*airHalo(p.z-11.003,.195);
          return sum+gain*airSkyline(p,r,bay,rail)*(1.-.387*ledge);
       }
       sum+=vec3(.004,.009,.011);
       p+=r*.019;
    }
    return sum+gain*airLookup(p,r)*.641;
 }
`


const exhibits=mirror=>`
 vec3 airClouds(vec2 q){
    q=vec2(q.x*.221+airTime*.0163,q.y*.274);
    float high=clamp((q.y-1.841)*.719,.0,1.);
    float a=airNoise(q*.961+vec2(airTime*.007,.0));
    float b=airNoise(q*2.41-vec2(.51,.317)*a);
    float d=airNoise(q*6.711+.461*b-.311*a);
    float w=airNoise(q*14.141-.186*b);
    float vapor=.51*a+.292*b+.157*d+.079*w-high*.28;
    float core=smoothstep(.263,.59,vapor);
    vec3 sky=mix(vec3(.796,.371,.651),vec3(.023,.147,.743),smoothstep(.0,.669,high));
    vec3 cloud=mix(vec3(.344,.224,.538),vec3(1.49,.783,.967),smoothstep(.296,.613,vapor));
    cloud+=vec3(1.13,.87,.693)*airHalo(vapor-.574,.128)*(.371+.629*d);
    return mix(sky,cloud,core);
 }
 vec3 airNorth(vec3 p,vec3 r,bool room){
    vec3 s=sign(r+.0000001);
    vec3 a=vec3(s.x>.0?5.804:-16.54,s.y>.0?6.412:0.,s.z>.0?-13.441:-19.854);
    vec3 t=(a-p)*s/max(abs(r),vec3(.00001));
    float d=max(.01,min(t.x,min(t.y,t.z)));
    vec3 result=vec3(.0);
    bool found=false;
    ${mirror?`if(room){
       vec2 stepSign=s.xz;
       vec2 cell=floor((p.xz-vec2(-15.849,-19.171))/vec2(1.229,1.234)+.5);
       vec2 farEdge=vec2(-15.849,-19.171)+(cell+.5*stepSign)*vec2(1.229,1.234);
       vec2 twice=vec2(1.229,1.234)/max(abs(r.xz),vec2(.0001));
       vec2 next=(farEdge-p.xz)*stepSign/max(abs(r.xz),vec2(.0001));
       // Follow only cells crossed by this ray. The same time-dependent
       // centres drive the physical orbs and the view below the glass.
       for(int i=0;i<8;i++){
          if(cell.x<0.||cell.x>17.||cell.y<0.||cell.y>4.)break;
          vec4 c=airBall(cell);
          vec3 v=p-c.xyz;
          float b=dot(v,r),disc=b*b-dot(v,v)+c.w*c.w;
          if(disc>.0&&b<.0){
             float u=-b-sqrt(disc);
             if(u>.009&&u<d){
                vec3 hit=p+r*u;
                vec3 n=normalize(hit-c.xyz);
                vec3 shine=reflect(r,n);
                float glint=airHalo(shine.y-.63,.137);
                result=airLookup(hit,shine)*.859+vec3(.032,.047,.061)+vec3(.358,.359,.37)*glint;
                found=true; break;
             }
          }
          if(min(next.x,next.y)>d)break;
          if(next.x<next.y){next.x+=twice.x;cell.x+=stepSign.x;}
          else{next.y+=twice.y;cell.y+=stepSign.y;}
       }
    }
    `:''}vec3 hit=p+d*r;
    if(t.z<t.y&&t.z<t.x&&r.z<.0){
       float bay=airWave((hit.x+16.54)/1.862)*1.862;
       if(!found)result=airSkyline(hit,r,bay,min(abs(hit.y),abs(hit.y-6.399)));
       found=true;
    }
    float line=max(airHalo(airWave(hit.y/2.171),.016),airHalo(airWave((hit.x+16.54)/1.863),.006));
    vec3 sampleRay=vec3(r.x,abs(r.y)*.768,-abs(r.z)-.196);
    if(!found)result=airLookup(hit,sampleRay)*(.737-.388*line);
    return result;
 }
 vec3 airUpper(vec3 p,vec3 r){
    float d=(-13.442-p.z)/max(.002,r.z);
    vec3 hit=p+d*r;
    vec3 reflected=airLookup(p,r)*.732;
    if(d>.0&&d<25.&&abs(hit.x+5.)<9.552&&hit.y<12.97&&hit.y>6.74)reflected=airClouds(hit.xy);
    return reflected;
 }
`
const paint=mirror=>`
 vec3 airFinish(vec3 base,vec3 p,vec3 n,vec3 v,float f){
    #ifdef AIR_CLOCK
       // The café and the exhibits have their own electric lighting.
       // Ease into the daylight on the two exposed sides of the terrace.
       if(p.y>13.26){
          float west=mix(-16.61,-14.26,smoothstep(-10.53,-9.43,p.z))-p.x;
          float terrace=max(west,max(p.z-15.19,min(p.z-9.13,-1.60-p.x)));
          vec3 fill=nySkyLight*(1.-.31*nyCloud)+vec3(.052,.041,.032)*(1.-nySkyLight.g);
          base*=mix(vec3(1.),fill,smoothstep(-.46,.34,terrace));
       }
    #endif
    vec3 r=reflect(-v,n);
    float fr=pow(1.-clamp(dot(v,n),.0,1.),3.);
    vec2 st=abs(n.y)>.68?p.xz:vec2(abs(n.z)>.69?p.x:p.z,p.y);
    float noise=airHash(floor(st*226.))-.5;
    float d=min(min(abs(p.x+22.627),abs(p.x-21.015)),min(abs(p.z+19.854),abs(p.z-18.507)));
    float light=.682+.301*n.y+.112*max(0.,n.z)+.193*airHalo(d,3.484);
    vec3 c=base*(light+.054*noise);
    if(f<.5)return c;
    ${mirror?`if(f<1.5||f>11.5&&f<12.5||f>21.5&&f<23.5){
       bool floorPlane=n.y>.841;
       vec2 bay=vec2(1.828,1.819);
       if(!floorPlane&&abs(n.y)<.673)bay=vec2(1.714,1.617);
       if(f>21.5)c=f<22.5?airNorth(p,r,true):airUpper(p,r);
       else c=airHall(p,r);
       float seam=airGrid(st+vec2(22.627,-9.178),bay,.0048);
       if(f>11.5&&f<12.5)seam=0.;
       c*=vec3(.952,.972,.993)*(.931+.053*fr+.017*noise);
       if(floorPlane){
          float above=(airFrame*vec4(cameraPosition,1.)).y-319.4-p.y;
          if(above>.025&&above<6.611)c=airVisitors(c);
          c*=.721+.279*smoothstep(.046,.287,d);
          float dx=min(length(p.xz-vec2(-18.104,12.742)),length(p.xz-vec2(15.374,12.742)));
          if(p.y>5.)c*=.69+.31*smoothstep(1.239,1.536,dx);
       }
       c*=1.-.723*seam;
    }else `:''}if(f<2.5){
       float spot=airHalo(r.y-.298,.132)+.619*airHalo(r.y+.464,.038);
       c=base*(.119+.587*airLookup(p,r)+.712*spot+.102*fr);
       c*=.957+.037*noise;
    }else if(f<3.5){
       c*=.934+.113*airHash(floor(st*81.));
    }else if(f<4.5){
       c=base*2.47;
    }else if(f<5.5){
       c=base*.521+.332*airLookup(p,r);
    }else if(f<6.5){
       c=base*(.528+.112*noise)+vec3(.033,.038,.046)*(.267+1.866*fr);
       float gleam=airHalo(airWave(st.x*.414),.043)*airHalo(st.y-1.728,3.346);
       c+=vec3(.236,.277,.309)*gleam;
    }else if(f<8.5){
       vec2 q=f<7.5?vec2(.791,1.358):vec2(1.236,1.592);
       float line=airGrid(st,q,.0054),fleck=airHash(floor(st*107.))-.5;
       c*=.896+.127*noise+.119*fleck+.134*airHash(floor(st/q))-.272*line;
       c+=airLookup(p,r)*(.04+.136*fr);
       if(p.y>13.263){
          float edge=min(abs(p.z-9.243),abs(p.x+14.374));
          c*=.678+.322*smoothstep(.04,.879,min(edge,d));
       }
    }else if(f<9.5){
       c=airClouds(p.xy)*(.948+.113*noise);
    }else if(f<10.5){
       c=base*1.284;
    }else if(f<11.5){
       c=airNorth(p,r,false)*.883+vec3(.019,.021,.028);
       float line=airHalo(r.y-.728,.062);
       c+=vec3(.408,.448,.552)*line;
    }else if(f<13.5){
       c=airLookup(p,r)*vec3(.79,.843,.881);
       float tube=airHalo(airWave((p.z+r.z*2.114)*.649),.028);
       c+=vec3(.819,.836,.864)*tube;
    }else if(f<14.5){
       float g=airNoise(vec2(st.x*.949,st.y*41.226));
       c*=.816+.337*g+.106*noise;
    }else if(f<16.5){
       c=vec3(.932,1.148,1.336)*(.653+.301*airHalo(p.y-2.878,1.417));
    }else if(f<17.5){
       float glow=airHalo(airWave((p.x+p.z*.472+airTime*.744)*.237),.239);
       c=vec3(.811,.941,1.129)*(.937+.584*glow);
    }else if(f<18.5){
       c=base*(.73+.166*airNoise(st*1.714))+.151*airLookup(p,r);
    }else if(f<19.5){
       float ember=airNoise(st*vec2(11.871,6.241)-vec2(0.,airTime*4.713));
       c=base*(.732+2.418*ember);
    }else if(f>23.5&&f<25.5){
       float pitch=airWave(p.x*74.11);
       c*=.86+.43*airEdge(pitch,.049,.04)*(1.-smoothstep(.053,.429,fwidth(p.x*74.11)));
    }else if(f>25.5){
       float bay=airEdge(airWave(st.x/1.792),.04,.022);
       c=vec3(.098,.163,.207)+airLookup(p,r)*.427;
       c=mix(c,vec3(.389,.418,.436),bay);
    }else c*=1.042;
    return c;
 }
`


// Mirror floors and gallery walls (finish IDs 1, 12, 22 and 23)
// are solid meshes. Repeated furniture, steps, drops and floating balls
// never trace the hall or the other balls. The balls themselves still
// use the room's skyline, as in airNorth(p,r,false).
const roomFinish=fields+common+trace+exhibits(true)+paint(true)
const propFinish=fields+common+trace+exhibits(false)+paint(false)

function bind(k,set,s){
   s.uniforms.airFrame={value:set.inv}
   s.uniforms.airTime=k.time||{value:0}
   s.uniforms.airView={value:set.airMap}
   s.uniforms.airReady=set.airReady
   s.uniforms.floorVisitors=mirror.guests
   s.uniforms.guestStrength=mirror.guestStrength
   s.vertexShader=fields+s.vertexShader.replace('#include <begin_vertex>',vertex)
     .replace('#include <project_vertex>','#include <project_vertex>\n airClip=gl_Position;')
}
function timeOfDay(k,s){
   if(!k.daylight?.uniforms?.nySkyLight)return
   s.fragmentShader='#define AIR_CLOCK\n'+s.fragmentShader
   if(k.skyProbe)k.skyProbe(s)
   else Object.assign(s.uniforms,k.daylight.uniforms)
}
function finish(k,b,set,id,map){
   const key='air'+id+(map?'label':'')
   if(set[key])return set[key]
   const {T}=k,m=new T.MeshBasicMaterial({map:map||null,vertexColors:!map,side:T.DoubleSide})
   Object.assign(m.userData,{localOrigin:true,vanderbilt:id,noShadow:true})
   if(!map){
      // The deck is the only opaque row that receives rain. Use the same
      // program for the other solid batches and keep their uniforms dry.
      m.customProgramCacheKey=()=> 'summit-polished-5'
      m.onBeforeCompile=s=>{
         bind(k,set,s)
         s.fragmentShader=(s.instancing?propFinish:roomFinish)+s.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 airEye=normalize((airFrame*vec4(cameraPosition,1.)).xyz-vec3(0.,319.4,0.)-airXYZ);
            vec3 airN=normalize(airNormal);
            if(dot(airEye,airN)<.0)airN=-airN;
            outgoingLight=airFinish(diffuseColor.rgb,airXYZ,airN,airEye,airID);
            #include <opaque_fragment>
            if(airReactive)gl_FragColor.a=-5.;
         `)
         if(k.weather){
            // Three retains one uniforms object per material. The same
            // paint can appear on solid and instanced meshes. Populate
            // both sets, keeping the smaller fragment on the instances.
            const dry=s.fragmentShader
            k.weather.bind(s,'summit')
            if(s.instancing)s.fragmentShader=dry
            if(id!==5)s.uniforms.wxState=set.airDry||={value:new T.Vector4(0,0,0,0)}
         }
         timeOfDay(k,s)
      }
   }
   return set[key]=m
}
function glass(k,set,id){
   const key='glassAir'+id
   if(set[key])return set[key]
   const {T}=k,m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide})
   m.forceSinglePass=true
   Object.assign(m.userData,{localOrigin:true,vanderbilt:id,noShadow:true})
   m.customProgramCacheKey=()=> 'summit-clearglass-2'
   m.onBeforeCompile=s=>{
      bind(k,set,s)
      s.fragmentShader=fields+common+s.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 viewDirAir=normalize((airFrame*vec4(cameraPosition,1.)).xyz-vec3(.0,319.4,.0)-airXYZ);
         vec3 NAir=normalize(airNormal);
         float airFr=pow(1.-clamp(abs(dot(viewDirAir,NAir)),0.,1.),3.);
         vec3 airRay=reflect(-viewDirAir,NAir);
         vec3 airSky=airLookup(airXYZ,airRay);
         float airLamp=airHalo(airWave((airXYZ.x+airXYZ.z+airRay.x*2.57)*.427),.039);
         outgoingLight=airSky*vec3(.612,.743,.809)+vec3(.037,.071,.079)+vec3(.127,.137,.154)*airLamp;
         diffuseColor.a=.071+.448*airFr;
         #include <opaque_fragment>
      `)
      k.weather?.glazing?.(s,'summit')
      timeOfDay(k,s)
   }
   return set[key]=m
}
function reflect({k,kit,D,label}){
   const {B,instances,panel}=kit(7),r=k.rng(73591)
   const x=-18.688,z=-.961,y=D.levels[0]
   B(x,y+.082,z,4.201,.176,10.763,0x586065,6)
   B(x,y+.214,z,4.313,.135,10.849,0x767f83,8)
   const parts=[[],[],[]]
   for(let j=0;j<14;j++)for(let i=0;i<5;i++){
      const u=x+(i-2)*.801+(r()-.5)*.133,v=z+(j-6.5)*.755+(r()-.5)*.101
      const h=.121+r()*.116,w=.311+r()*.089,d=.271+r()*.088,a=r()*.762-.346
      parts[(i+j)%3].push([u,y+.286,v,a,w,h,d])
   }
   // Low, softly creased polished drops with different hand-shaped edges.
   for(let [i,list] of parts.entries()){
      instances('SUMMIT · liquid steel '+i,list,({F,T,make,shape})=>{
         const ring=(a,t)=>{
            const r=(1.+.082*sin(3*a+.736*i)+.051*cos(2*a+i*.031))*Math.pow(cos(t*Q),.57)
            return [r*cos(a)+.127*t,sin(t*Q)+.069*sin(4*a)*r,r*sin(a)+.172*t]
         }
         const geo=new T.BufferGeometry(),v=[],tri=[],n=k.eco?15:23,L=k.eco?5:9
         for(let h=0;h<=L;h++)for(let j=0;j<n;j++){
            v.push(...ring(j*tau/n,h/L))
            if(h===L)continue
            const a=h*n+j,b=h*n+(j+1)%n
            tri.push(a,a+n,b+n,a,b+n,b)
         }
         geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(tri)
         geo.computeVertexNormals()
         shape(make(geo),0,0,0,1,1,1,D.white,13)
      })
   }
   panel(-18.985,y+2.715,6.907,3.835,.459,label(2),PI)
   for(let i=0;i<8;i++){
      const u=-21.684+i*.987
      B(u,y+4.087,-1.424,.047,.041,16.417,D.light,4)
   }
   B(-18.478,y+4.184,-1.444,8.153,.143,16.822,D.white,8)
}
function affinity({k,kit,D,label}){
   const {instances,panel,B}=kit(8)
   const y=D.levels[0],centres=[]
   for(let j=0;j<5;j++)for(let i=0;i<18;i++)centres.push([-15.849+i*1.229,y+1,-19.171+j*1.234,0])
   instances('SUMMIT · Affinity',centres,({T,make,shape})=>shape(make(new T.SphereGeometry(1,k.eco?15:23,k.eco?10:15)),0,0,0,1,1,1,D.chrome,11))
   panel(-5.011,y+3.333,-13.468,18.672,6.175,D.white,PI,22)
   panel(5.681,y+2.518,-13.421,2.244,.311,label(3),-Q)
   for(let v of [-16.551,-13.511])B(-5.312,y+6.321,v,21.791,.056,.079,D.light,4)
}
function unity({kit,D,label}){
   const {B,panel}=kit(9),y=D.levels[1]
   panel(-5.011,y+3.154,-13.466,18.546,6.299,D.white,PI,9)
   B(-5.011,y+.057,-13.527,18.466,.086,.089,0xddb6e7,4)
   panel(5.681,y+2.671,-13.421,2.244,.311,label(5),-Q)
   for(let j=0;j<8;j++)B(-15.537+j*2.843,y+6.119,-16.411,.084,.102,5.472,D.white,4)
}
})()
