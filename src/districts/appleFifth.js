'use strict'
;(()=>{
// Fifth Avenue. All local dimensions in metres around the centre of
// the lift drum. +X goes back towards the GM building and +Z goes to
// 58th Street. Build from the sales floor up to the plaza above.
const {PI,atan2,sin,cos,abs,hypot,max,min,round,sqrt}=Math
const Q=PI/2,tau=2*PI,S=[-1,1]
const head=.656,drop=6.45,floor=head-drop,eyes=1.655
const count=43,first=.558,last=2*tau-Q,sweep=last-first,dt=sweep/count,rise=drop/count
const inner=1.371,outer=3.066
const clamp=t=>min(1,max(0,t))
const nearFloor=floor+eyes
const ink=0x302f2b,steel=0xe1e6e9,ice=0x7eb6b6,white=0xfffbf2
// The cut sits entirely inside the raised stone courtyard. The square
// is slightly larger than the edges of the cast-in surround.
window.AppleFifthOpening=world=>'{' +
   'vec2 af=mat2(.998032074,.06270541,-.06270541,.998032074)*(('+world+')-vec2(-444.510862,-5146.583635));'+
   'if(max(abs(af.x),abs(af.y))<4.416||(af.x>6.011&&af.x<13.942&&abs(af.y)>23.877&&abs(af.y)<27.906))discard;}'

// Return stairs on the GM side. The two public stairs occupy the
// breaks in the planter bands. Both meet the sales floor through the
// end of the east Avenues wall. U is distance toward the GM building.
const turn=7.61,landingX=13.91,join=25.893,z0=23.905,z1=27.881
function sideWalk(x,z,y){
   if(x<5.34||x>17.06||z<16.91||z>28.86)return null
   if(x>=6.044&&x<landingX&&z>z0&&z<z1){
      const f=clamp((x-turn)/(landingX-turn))
      return floor+drop*.5*(1+(z>join?f:-f))
   }
   if(y<-.66&&x>10.226&&x<15.87&&z>19.211&&z<join+.164)return floor
   // The two short stairs restore the edge of the raised court on
   // the recessed areas alongside the GM building's west face.
   if(x>15.134&&x<16.772&&z>17.228&&z<28.341)
      return .014+(head-.014)*clamp((16.736-x)/1.453)
   return null
}
function sideBlock(x,z,y){
   if(x<5.657||x>17.011||z<16.92||z>28.774)return null
   if(y<-.66&&x>10.613&&z>19.212&&z<join+.105){
      if(z>20.09&&z<21.416&&x<15.48)return false
      if(x>14.063&&x<15.48&&z>20.12&&z<25.614)return false
      if(z<z0+.216||x>15.478)return true
   }
   if(x<14.411&&z>23.337&&z<28.347){
      if(x<6.289||z<z0+.214||z>z1-.212)return true
      if(x>turn-.132&&abs(z-join)<.223)return true
      if(z>join&&x>=landingX)return false
      if(x>=landingX-.145&&z<join)return y>-.66
      return false
   }
   return null
}


function stair(f,r=2.236){
   const a=first+sweep*f
   return [-r*cos(a),r*sin(a),head-drop*clamp(f)]
}
// Convert the previous eye height to an unwrapped angle. Two treads can
// share the same X/Z, so the closest landing in 3D wins. A separate walk
// under the high span keeps the lift accessible from the lower floor.
function arc(x,z,y){
   const a=atan2(z,-x)-first
   const t=(head+eyes-y)*sweep/drop
   return a+tau*round((t-a)/tau)
}
function walk(x,z,y=head+eyes){
   const side=sideWalk(x,abs(z),y)
   if(side!=null)return side
   if(abs(x)>12.55||abs(z)>23.27)return null
   const r=hypot(x,z)
   if(r>3.155||r<1.243)return y<-.69?floor:null
   const a=arc(x,z,y)
   if(y<nearFloor+.184&&a<sweep-.81)return floor
   return head-drop*clamp(a/sweep)
}
function block(x,z,y=head+eyes){
   const ax=abs(x),az=abs(z)
   const side=sideBlock(x,az,y)
   if(side!=null)return side
   if(ax>13.48||az>24.191)return null
   const r=hypot(x,z)
   if(r<1.493)return true
   if(r<3.284){
      const a=arc(x,z,y)
      if(y<nearFloor+.19&&a<sweep-.81){
         // A full head-height clearance below the underside of the
         // previous turn. Do not let a visitor slip between risers.
         if(a>sweep-3.284&&a<sweep)return true
         return false
      }
      if(a< -1.056&&r<3.154)return true
      if(r>2.947){
         const landing=a<-.163&&a>-.957
         const toe=a>sweep+.096
         if(!landing&&!toe)return true
      }
      return false
   }
   if(y<-.69){
      if(ax>11.091||az>21.32)return true
      if(hypot(ax-5.262,az-5.262)<.419)return true
      return window.AppleGallery?.block(x,z)??false
   }
   if(max(ax,az)<4.784){
      if(x< -3.084&&az<1.235)return false
      if(max(ax,az)>4.236||x< -3.036&&abs(az-1.446)<.214)return true
      return false
   }
   return null
}
function lifts(x,z){
   const up={x:x-2.226,z,y:head,yaw:-Q,pitch:0,fov:66}
   const down={x:x-2.223,z,y:floor,yaw:-Q,pitch:0,fov:66}
   const building='Apple Fifth Avenue'
   return [{...up,r:.883,to:down,building,fromFloor:1,toFloor:0,name:'The Store',duration:4.61},
           {...down,r:1.05,to:up,building,fromFloor:0,toFloor:1,name:'Fifth Avenue Cube',duration:4.61}]
}

const rooms=new WeakMap()
function prepareView(group,eye,site){
   let cache=rooms.get(group)
   if(!cache){
      const parts=[[],[],[],[],[]]
      for(const m of group.children){
         const tag=m.material?.userData?.appleFifth
         if(tag)parts[tag].push(m)
      }
      rooms.set(group,cache={parts,bits:-1})
   }
   if(!cache.parts[1].length)return
   const {x,z,ry}=site.b,h=eye.y-site.Y
   const X=abs((eye.x-x)*cos(ry)-(eye.z-z)*sin(ry)-52.95)
   const Z=abs((eye.x-x)*sin(ry)+(eye.z-z)*cos(ry)+15.45)
   // The exposed head and the lift top are permanent. All rays into the
   // lower hall must enter the square at grade and clear the soffit.
   let bits=2|16
   const t=max(0,h-head)
   if(h<.96||X<4.689+t*5.98&&Z<4.689+t*5.98)bits|=4
   if(h<.88||X<4.682+t*5.71&&Z<4.682+t*5.71)bits|=8
   if(bits!==cache.bits){
      cache.bits=bits
      for(let j=1;j<cache.parts.length;j++)for(const m of cache.parts[j])m.visible=!!(bits&1<<j)
   }
}


const uniforms='uniform mat4 afInv; varying vec3 afP; varying vec3 afN; varying float afKind;\n'
const lighting=`
 uniform sampler2D afNoise;
 uniform sampler2D afShadows;
 float afHash(vec2 p){return texture2D(afNoise,p/128.).r-.5;}
 float afWave(float x){return abs(fract(x+.5)-.5);}
 float afFlare(float d,float sz){return 1.-smoothstep(.0,sz,abs(d));}
 float afWire(float d,float sz){
    float t=abs(d),a=min(.081,fwidth(t));
    return (1.-smoothstep(.0,sz+a,t))*sz/(sz+a*.41);
 }
 float afCloud(vec2 p){
    vec2 q=abs(fract(p/2.79+.5)-.5);
    return dot(q,q);
 }
 vec3 afSky(vec3 r){
    float h=r.y,a=atan(r.x,r.z);
    float seg=floor(a*4.121+.5);
    float top=.215+.584*fract(sin(71.356*seg)*589.135);
    float pane=min(afWave(a*16.484),afWave(h*22.));
    vec3 c=mix(vec3(.264,.271,.283),vec3(.084,.133,.149),smoothstep(.036,.056,pane));
    vec3 sky=mix(vec3(1.562,1.598,1.651),vec3(.456,.806,1.487),max(.0,h));
    float junction=afFlare(afWave(a*4.121+.5),.064);
    c*=1.-.768*junction;
    c+=vec3(.212,.203,.176)*smoothstep(.0,.8,h);
    c=mix(c,sky,smoothstep(top-.016,top+.024,h));
    float sun=clamp(dot(r,normalize(vec3(-.74,.56,-.281))),.0,1.);
    c+=vec3(1.31,1.21,1.)*pow(sun,23.);
    return mix(vec3(.173,.183,.167),c,smoothstep(-.331,-.032,h));
 }
 // Two baked fields from our own geometry. The lower one is projected
 // onto the room and tree rows, the upper one onto the plaza. Query the
 // appropriate view through the square aperture for each reflected ray.
 uniform sampler2D afEnvironment;
 uniform float afProbeReady;
 vec3 afLookup(vec3 r,float layer){
    vec3 v=normalize(r);
    vec2 uv=vec2(atan(v.x,v.z),asin(clamp(v.y,-.9999,.9999)))*.159154943+.5;
    uv.y=clamp(uv.y,.252,.748)+layer;
    vec3 raw=texture2D(afEnvironment,uv,-.891).rgb;
    vec3 c=pow(raw,vec3(2.2));
    return min(c/max(vec3(.038),1.-c),vec3(5.74));
 }
 vec3 afMirror(vec3 p,vec3 r){
    vec3 sky=afSky(r);
    vec3 q=clamp(p,vec3(-11.36,.02,-21.67),vec3(11.36,4.81,21.67));
    vec3 dir=sign(r+.00000001);
    vec3 hit=(dir*vec3(11.392,2.438,21.715)-q+vec3(.0,2.438,.0))*dir/max(abs(r),vec3(.001));
    float t=max(.0,min(hit.x,min(hit.y,hit.z)));
    vec3 b=q+r*t;
    float angle=afWave(atan(r.x,r.z)*3.81);
    vec3 wall=mix(vec3(.451,.363,.258),vec3(.061,.047,.034),smoothstep(.334,.434,angle));
    vec3 c=mix(wall,vec3(.782,.723,.663),smoothstep(1.5,3.,b.y));
    if(p.y>4.161)c=mix(c,sky,smoothstep(4.16,6.42,p.y));
    if(afProbeReady>.5){
       float deck=(6.45-p.y)*dir.y/max(.001,abs(r.y));
       float enter=(4.833-p.y)*dir.y/max(.001,abs(r.y));
       vec3 start=p+r*max(.0,enter);
       bool upper=p.y>4.83&&(r.y>.0||max(abs(start.x),abs(start.z))>4.37);
       if(upper){
          vec3 target=p+r*32.;
          if(r.y<-.08&&deck>.0)target=p+r*deck;
          c=afLookup(target-vec3(.0,8.1,.0),-.25);
       }else{
          q=clamp(p.y>4.83?start:p,vec3(-11.36,.02,-21.67),vec3(11.36,4.822,21.67));
          hit=(dir*vec3(11.392,2.438,21.715)-q+vec3(.0,2.438,.0))*dir/max(abs(r),vec3(.001));
          t=max(.0,min(hit.x,min(hit.y,hit.z)));
          b=q+r*t;
          float grove=(dir.x*5.22-q.x)*dir.x/max(.001,abs(r.x));
          vec3 stem=q+r*grove;
          if(grove>.0&&grove<t){
             float crown=(1.-smoothstep(4.156,5.067,abs(stem.z)))*smoothstep(1.43,2.726,stem.y)*(1.-smoothstep(3.79,4.562,stem.y));
             b=mix(b,stem,crown*.884);
          }
          if(r.y<-.05&&b.y<.18&&q.y>.753){
             vec3 table=q+r*((q.y-.753)/-r.y);
             b=mix(b,table,.71*smoothstep(5.1,7.79,abs(table.z)));
          }
          c=afLookup(b-vec3(.0,1.783,.0),.25);
       }
    }
    return c;
 }
`
const finishes=`
 {
    vec3 p=afP,n=normalize(afN),base=outgoingLight;
    float kind=afKind;
    vec3 view=normalize((afInv*vec4(cameraPosition,1.)).xyz-p);
    if(kind>15.5&&kind<16.5)n=normalize(vec3(p.x,0.,p.z));
    if(dot(n,view)<.0)n=-n;
    vec3 ray=reflect(-view,n);
    float edge=1.-clamp(dot(n,view),.0,1.);
    float fres=edge*edge;
    vec2 st=abs(n.y)>.744?p.xz:abs(n.x)>.605?p.zy:p.xy;
    float fine=afHash(st*77.441);
    float wall=min(11.483-abs(p.x),21.7-abs(p.z));
    float pool=max(.0,1.-afCloud(p.xz)*2.09);
    float daylight=1.-smoothstep(.2,6.914,length(p.xz));
    float contact=texture2D(afShadows,vec2(.5+p.x/24.,.5-p.z/45.)).r;
    float warm=afFlare(wall-.41,1.296)*afFlare(p.y-1.79,2.206);
    vec3 light=mix(vec3(.829,.764,.682),vec3(1.081,1.116,1.172),daylight)+vec3(.986,.729,.417)*warm;
    light*=.862+.133*pool+.452*n.y+.111*max(.0,dot(n,normalize(vec3(-.7,.5,-.5))));
    vec3 c=base*light;
    if(kind<.5){
       c*=1.+.075*fine;
       c+=vec3(.057,.05,.046)*fres;
    }else if(kind<1.5||kind>15.5&&kind<16.5){
       c=base*afMirror(p,ray)*(.807+.336*fres)+.006;
    }else if(kind<2.5){
       float glow=afFlare(ray.y-.381,.381);
       float strip=afFlare(afWave(ray.z*2.66+ray.x*1.76),.192);
       c=base*(.253+max(ray.y,.0)*.483+.676*glow+strip*.294);
       c+=vec3(.187,.162,.119)*afFlare(ray.y+.552,.281);
       c*=.991+.032*afHash(st*vec2(87.,1.241));
    }else if(kind<3.5){
       float angle=floor((6.45-p.y)/.15+.401)*.242735+.437;
       vec2 weave=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
       float a=min(afWave(weave.x/.041),afWave(weave.y/.024));
       float line=afWire(a,.056);
       c=base*(.238+.088*fine+.474*pool+.139*edge)*(1.-.617*line);
       c+=vec3(.266,.316,.356)*smoothstep(.0,.89,ray.y);
    }else if(kind<4.5){
       c=base*light+(.039+.341*fres)*afMirror(p,ray);
    }else if(kind<5.5){
       c=base*1.476+(.012+.122*fres)*vec3(.862,.871,.784);
    }else if(kind<6.5){
       float s=afCloud(p.xz),g=1.-smoothstep(.0,.231,s);
       c=base*(.395+.164*pool)+vec3(.793,.897,1.119)*g*g;
       c+=vec3(1.,.72,.399)*afFlare(wall-.66,1.57)*.47;
       c*=.872+.128*smoothstep(.0,.062,wall);
    }else if(kind<7.5){
       c=base*(1.381+1.846*pool)+.442*vec3(.79,.885,.997);
    }else if(kind<8.5){
       c=base*mix(afSky(ray),afMirror(p,ray),.52);
    }else if(kind<9.5){
       vec2 g=(p.xz+.698)*.716846;
       float seam=min(afWave(g.x),afWave(g.y));
       float groove=afWire(seam,.0019);
       float pepper=afHash(st*206.);
       float fleck=1.-smoothstep(-.443,-.248,pepper);
       float variation=.054*afHash(floor(g)*3.149);
       c=base*(.677+.097*pool+.147*daylight+.084*fine+variation-.187*fleck);
       c*=vec3(1.,.962,.903);
       vec3 hit=p+ray*(4.89/max(.004,ray.y));
       float spark=1.-smoothstep(.0,.223,afCloud(hit.xz));
       float hole=1.-smoothstep(3.709,4.7,max(abs(hit.x),abs(hit.z)));
       float reach=1.-smoothstep(16.,24.,length(hit.xz));
       c+=vec3(.853,.889,.924)*(hole*.393+.162*spark*spark)*reach*(1.+.316*fine);
       c*=1.-.367*groove;
       c*=.689+.311*smoothstep(.0,.58,wall);
    }else if(kind<10.5){
       float course=afWave(p.y/1.183);
       float tile=afWave(st.x/2.586-.5*mod(floor(p.y/1.183),2.));
       float line=afWire(min(course,tile),.0018);
       float bands=afHash(st*vec2(.723,14.952))+.671*afHash(st*vec2(1.918,46.51));
       c*=.819-.21*line+.157*bands+.071*fine;
       c*=.922+.078*smoothstep(.0,.61,p.y);
    }else if(kind<11.5){
       vec2 g=abs(n.y)>.651?p.xz:st.yx;
       float knot=afHash(g*vec2(7.165,.54));
       float grain=afHash(g*vec2(57.134,2.365)+.527*knot)+.439*knot;
       c*=.749+.233*grain+.053*fine;
       c+=vec3(.132,.103,.068)*(.29+edge*pool);
    }else if(kind<12.5){
       c=base*2.441;
    }else if(kind<13.5){
       c=base*(.421+max(.0,n.y)*.528+.375*smoothstep(1.96,4.,p.y))*(1.+.18*fine);
    }else if(kind<14.5){
       c*=.929+.218*fine;
       c+=vec3(.126,.099,.065)*(.181+.816*edge);
    }else if(kind<15.5){
       c=mix(afMirror(p,ray),vec3(.361,.752,.821),.147);
       diffuseColor.a=.081+.61*fres;
    }else if(kind<17.5)c*=1.+.162*fine;
    else{
       float wall=1.-smoothstep(.0,.25,min(p.y,abs(p.y-4.82)));
       float band=afFlare(ray.y-.27,.62);
       float gleam=afFlare(afWave(ray.x*.774+ray.z*.539+.245),.227);
       c=base*(.246+.542*band+.331*gleam+.038*fine)*(1.-.51*wall);
       c=mix(c,vec3(.372,.35,.327),.12);
    }
    c*=mix(1.,max(.127,contact),1.-smoothstep(.0,.651,p.y));
    outgoingLight=c;
 }
`
function lit(k,b,set,room,map){
   const key='room'+room+(map?'Page':'Solid')
   if(set[key])return set[key]
   const {T}=k,glass=room===4
   if(!set.noise){
      const rng=k.rng(132647),raw=new Uint8Array(128*128)
      for(let i=0;i<raw.length;i++)raw[i]=rng()*255
      const t=new T.DataTexture(raw,128,128,T.RedFormat)
      t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
      t.wrapS=t.wrapT=T.RepeatWrapping
      t.generateMipmaps=t.needsUpdate=true;set.noise=t
   }
   const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:true,
      transparent:glass,depthWrite:!glass,alphaTest:map ? .289:0})
   // The large curved panels meet on this one local grid. Centroid
   // interpolation here causes false depth seams in the contact pass.
   m.userData.appleFifth=room
   m.userData.noShadow=m.userData.localOrigin=true
   if(glass)m.forceSinglePass=true
   m.customProgramCacheKey=()=>map?'Fifth-Avenue-Page-2':'Fifth-Avenue-Solid-2'
   m.onBeforeCompile=q=>{
      q.uniforms.afInv={value:set.inv}
      q.uniforms.afNoise={value:set.noise}
      q.uniforms.afShadows={value:set.shadow}
      q.uniforms.afEnvironment={value:set.environment}
      q.uniforms.afProbeReady=set.probeReady
      q.vertexShader=uniforms+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 afObject=afInv*modelMatrix;
        #ifdef USE_INSTANCING
          afObject=afObject*instanceMatrix;
        #endif
        afP=(afObject*vec4(position,1.)).xyz;
        afN=mat3(afObject)*normal;
        #ifdef USE_MAP
          afKind=color.r;
        #else
          afKind=uv.x;
        #endif
      `)
      if(map)q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','')
      q.fragmentShader=uniforms+lighting+q.fragmentShader.replace('#include <opaque_fragment>',finishes+'\n#include <opaque_fragment>\n')
   }
   set[key]=m
   return m
}


// Match contact shading to the actual furniture and the footprint of
// each cantilever. This small shared texture also shades reflected light.
function shadows(k){
   const map=k.tex(768,1152,g=>{
      g.fillStyle='#fff';g.fillRect(0,0,768,1152)
      g.setTransform(32,0,0,25.6,384,576)
      function fall(x,z,w,d,a=.68,ry=0){
         g.save();g.translate(x,z);g.rotate(-ry);g.scale(w,d)
         const v=g.createRadialGradient(0,0,0,0,0,1)
         for(let [s,f] of [[0,1],[.28,.711],[.7,.142],[1,0]])v.addColorStop(s,'rgba(0,0,0,'+(a*f)+')')
         g.fillStyle=v;g.fillRect(-1,-1,2,2);g.restore()
      }
      for(let x of S)for(let z of S)fall(x*5.262,z*5.262,.71,.71,.886)
      fall(0,0,2.816,2.816,.95)
      fall(0,0,4.97,4.97,.358)
      for(let i=0;i<14;i++){
         const a=last-(i+.5)*dt
         fall(-2.17*cos(a),2.17*sin(a),1.344+.03*i,.57+.043*i,.729/(1+.661*i),a)
      }
      window.AppleGallery?.ambient(fall)
   })
   if(k.T.NoColorSpace!=null)map.colorSpace=k.T.NoColorSpace
   return map
}
function at(a,r,h){return [-r*cos(a),h,r*sin(a)]}
function shell(F,r,a,b,h,H,color,kind,segments=16){
   for(let i=0;i<segments;i++){
      const s=a+(b-a)*i/segments,t=a+(b-a)*(i+1)/segments
      F(at(s,r,h),at(t,r,h),at(t,r,H),at(s,r,H),color,kind)
   }
}
// The elevator skins on both landings share their axis, but each leaf
// stops at the recessed vertical reveal. No coplanar decals on the drum.
function lift({B,F,R,lathe}){
   const cap=drop+3.097,w=.463,r=inner
   shell(F,r,w,tau-w,.006,cap,steel,16,82)
   shell(F,r,-w,w,2.497,drop-.031,steel,16,15)
   shell(F,r,-w,w,drop+2.497,cap,steel,16,15)
   for(let y of [0,drop]){
      shell(F,r-.092,-w-.017,w+.017,y+.004,y+2.551,ink,0,16)
      for(let s of S){
         const a=s*.003,b=s*(w-.01)
         shell(F,r-.042,a,b,y+.019,y+2.466,0xc1c8cd,16,9)
         shell(F,r-.035,a,b,y+2.464,y+2.472,steel,1,8)
         const end=s*w
         const p=(rad,h)=>at(end,rad,y+h)
         F(p(r-.096,.007),p(r,.007),p(r,2.492),p(r-.096,2.492),0x737777,2)
         for(let j=0;j<8;j++){
            const c=s*(w*j/8),d=s*(w*(j+1)/8)
            F(at(c,r-.103,y+.01),at(d,r-.103,y+.01),at(d,r+.026,y+.01),at(c,r+.026,y+.01),steel,2)
         }
      }
      const a=-.531,x=-1.371*cos(a),z=1.371*sin(a)
      B(x,y+1.18,z,.123,.322,.021,0x333638,0,a-Q)
      for(let j=0;j<2;j++){
         const h=y+1.222-.113*j
         R(...at(a,1.372,h),...at(a,1.397,h),.034,0xe2dcd4,2,10)
         R(...at(a,1.394,h),...at(a,1.399,h),.023,j===0?0x90badd:0x3a4349,j===0?12:0,8)
      }
      const level=y>0?1:-1
      B(-r-.009,y+2.691,0,.027,.196,.269,0x181b1e)
      for(let s of S)B(-r-.027,y+2.698,s*.033,.009,.023,.093,0xf5eee0,12,0,level*s*.764)
   }
   lathe(0,0,0,[[1.319,.006],[1.385,.007],[1.374,.053]],0x666766,2,80)
   lathe(0,0,0,[[1.37,cap],[1.392,cap+.038],[1.386,cap+.069],[1.322,cap+.097],[.174,cap+.114],[.001,cap+.113]],steel,1,80)
   lathe(0,0,0,[[1.372,cap-.107],[1.378,cap-.074],[1.372,cap-.068]],0x6c797f,2,80)
}
// Make one radiused tread, then instance all 43 around the mirrored
// cylinder. The tread surface is satin. The return and belly are mirrors.
function treads(room,glass){
   const {R,instances}=room
   const poses=Array.from({length:count},(_,i)=>[0,drop-rise*(i+.53),0,first+i*dt])
   instances('Fifth Avenue · cantilever treads',poses,({F,R})=>{
      const points=[[0,inner-.017],[0,outer-.113],[.007,outer-.075],[.016,outer-.042],[.03,outer-.032],
        [dt*.346,outer-.03],[dt*.652,outer-.03],[dt-.03,outer-.032],[dt-.016,outer-.042],[dt-.007,outer-.075],
        [dt,outer-.113],[dt,inner-.017]]
      const p=(i,h,s=0)=>at(points[i][0],points[i][1]+s,h)
      for(let i=0;i<points.length;i++){
         const j=(i+1)%points.length
         F(p(i,-.046),p(j,-.046),p(j,-.008),p(i,-.008),steel,1)
         F(p(i,-.008),p(j,-.008),p(j,0,-.003),p(i,0,-.003),0xf8fafc,2)
         F(p(i,0,-.003),p(j,0,-.003),at(dt/2,2.12,0),null,0xbec2c4,3)
         F(p(j,-.046),p(i,-.046),at(dt/2,2.186,-.046),null,steel,1)
      }
      const a=dt*.75
      R(...at(a,outer-.054,-.026),...at(a,outer+.059,-.026),.026,steel,2,8)
      R(...at(a,outer+.031,-.026),...at(a,outer+.068,-.026),.035,0x9babae,1,10)
      R(...at(a,outer+.069,-.026),...at(a,outer+.075,-.026),.02,ink,2,8)
      F(at(.003,inner+.02,.002),at(.003,outer-.096,.002),at(.008,outer-.096,.002),at(.009,inner+.02,.002),0xbcc4ca,2)
   })
   // One small glass panel per five steps. Curved subdivisions keep the
   // green cut edge and the stainless tubes smooth at walking distance.
   const rail=(a,r,h,A,R2,H,d,c=steel,u=1,n=6)=>R(...at(a,r,h),...at(A,R2,H),d,c,u,n)
   for(let i=0;i<count;i++){
      const A=first+i*dt,y=drop-i*rise
      for(let j=0;j<3;j++){
         const s=j/3,t=(j+1)/3
         const a=A+dt*s,b=A+dt*t,h=y-rise*s,H=y-rise*t
         const embed=outer+.029
         const e=(a,y)=>at(a,embed,y)
         glass.F(e(a,h-.134),e(b,H-.134),e(b,H+1.101),e(a,h+1.101),white,15)
         rail(a,embed,h+1.102,b,embed,H+1.102,.012,ice,2,5)
         rail(a,embed,h-.133,b,embed,H-.133,.008,ice,2,4)
         for(const r of [inner+.086,outer-.078]){
            rail(a,r,h+.918,b,r,H+.918,.024)
            rail(a,r,h+.887,b,r,H+.887,.006,0x677071,2,4)
         }
      }
      if(i%5===0)rail(A,outer+.029,y-.135,A,outer+.029,y+1.093,.006,ice,2,4)
      if(i%3===0){
         const a=A+.108,h=y+.779
         rail(a,inner-.007,h,a,inner+.087,h,.018)
         rail(a,inner+.087,h,a,inner+.087,h+.095,.016)
         rail(a,outer-.079,h,a,outer+.025,h,.015)
         rail(a,outer-.079,h,a,outer-.079,h+.091,.013)
      }
   }
   rail(last,outer+.029,-.018,last,outer+.029,1.084,.009,ice,2,5)
   for(let r of [outer-.078,inner+.086])rail(last,r,.92,last,r,.809,.024)
}
function landing({F,R,B},glass){
   const platform=3.154,ap=4.407,A=-.53
   for(let j=0;j<12;j++){
      const a=A+(first-A)*j/12,b=A+(first-A)*(j+1)/12
      F(at(a,inner-.018,drop),at(a,platform+.014,drop),at(b,platform+.014,drop),at(b,inner-.018,drop),0xced3d1,3)
      F(at(a,inner-.014,drop-.117),at(b,inner-.014,drop-.117),at(b,platform,drop-.117),at(a,platform,drop-.117),steel,1)
   }
   for(let a of [A,first]){
      F(at(a,inner,drop-.117),at(a,platform,drop-.117),at(a,platform,drop),at(a,inner,drop),steel,1)
   }
   glass.F(at(A,inner,drop),at(A,platform,drop),at(A,platform,drop+1.104),at(A,inner,drop+1.104),white,15)
   R(...at(A,inner,drop+1.104),...at(A,platform,drop+1.104),.012,ice,2,5)
   for(let j=0;j<80;j++){
      const a=tau*j/80,b=tau*(j+1)/80
      const p=(t,h)=>at(t,ap/max(abs(cos(t)),abs(sin(t))),h)
      const d=drop-.014
      glass.F(at(a,platform,d),p(a,d),p(b,d),at(b,platform,d),white,15)
      F(at(a,platform,d-.151),at(b,platform,d-.151),at(b,platform,d),at(a,platform,d),steel,1)
      if(j%10===0)R(...at(a,platform,d-.047),...p(a,d-.047),.019,steel,2,5)
      if(j>=6&&j<74){
         glass.F(at(a,platform,d),at(b,platform,d),at(b,platform,d+1.124),at(a,platform,d+1.124),white,15)
         R(...at(a,platform,d+1.124),...at(b,platform,d+1.124),.012,ice,2,5)
         if(j%5===1)R(...at(a,platform,d),...at(a,platform,d+1.124),.006,ice,2,4)
      }
   }
   for(let j=0;j<4;j++){
      const a=Q*j
      const x=sin(a),z=cos(a)
      B(ap*x,drop-.872,ap*z,j%2?8.73:8.894,1.77,.076,0x8a9098,1,a)
      B(ap*x,drop-.019,ap*z,j%2?8.69:8.932,.061,.12,0xc9cfca,2,a)
      B(ap*x,4.819,ap*z,j%2?8.708:8.919,.064,.103,0x343731,2,a)
   }
}



function sideStairs(room,glass){
   const n=21,half=drop*.5,pitch=(landingX-turn)/n,dy=half/n
   for(const s of S){
      function B(x,y,z,w,h,d,c,u=0){room.B(x,y,s*z,w,h,d,c,u)}
      function R(x,y,z,X,Y,Z,r,c=steel,u=1,N=7){room.R(x,y,s*z,X,Y,s*Z,r,c,u,N)}
      function F(a,b,c,d,tint,u=0){
         room.F(...[a,b,c,d].map(p=>[p[0],p[1],p[2]*s]),tint,u)
      }
      function pane(a,b,c,d){
         glass.F(...[a,b,c,d].map(p=>[p[0],p[1],p[2]*s]),white,15)
      }
      // Folded lower passage. Leave the end of the wall open on both
      // sides. The nearest lights are visible from the product tables.
      B(13.824,-.064,20.807,3.991,.136,1.868,0xd9d5cd,9)
      B(14.817,-.058,23.828,1.965,.13,4.192,0xd3d2cc,9)
      B(13.662,1.821,19.798,4.423,3.705,.213,0xe5e1d8,10)
      B(15.777,1.828,22.876,.196,3.716,6.341,0xe7e2da,10)
      B(12.716,1.836,21.822,2.321,3.718,.217,0xe3ddd1,10)
      B(13.806,1.831,22.789,.201,3.704,2.147,0xe1dcd2,10)
      B(13.623,3.567,22.856,4.316,.173,6.203,0xeee9de)
      B(11.518,4.178,20.86,.267,1.449,1.945,0xebe6dd,10)
      B(14.805,5.017,z0-.061,2.004,2.89,.145,0xdad8d3,10)
      B(13.992,5.015,24.879,.158,2.91,1.994,0xe6e0d9,10)
      B(15.798,4.756,23.775,.202,2.285,.63,0xaca99e)
      for(let i=0;i<4;i++){
         const x=[12.138,13.924,14.772,14.772][i],z=[20.811,20.811,22.749,24.67][i]
         R(x,3.457,z,x,3.489,z,.099,0x8b8f90,2,12)
         R(x,3.449,z,x,3.46,z,.076,0xfff4df,12,12)
      }
      B(14.598,3.437,23.813,1.332,.041,.052,0xfff4d4,12)
      // Recessed poster on the turn, flush lettering at street level.
      B(15.62,1.671,20.856,.103,1.78,.938,0x2b2c30,2)
      room.panel(15.561,1.671,s*20.856,.907,1.738,[s<0?387:131,899,122,250,5],-Q)
      B(14.824,1.608,19.931,1.263,.411,.056,0xcfc9c1,2)
      room.panel(14.824,1.608,s*19.968,1.236,.388,[583,s<0?1475:1415,178,53],s<0?PI:0)
      // The open door leaves sit flush in the travertine return wall.
      for(let j of S){
         const z=20.783+.795*j
         B(11.624,1.379,z,.083,2.757,.047,steel,2)
         B(11.593,1.129,z+.041,.043,.736,.07,0xaab4b5,1)
         pane([11.652,.028,z],[12.404,.028,z],[12.404,2.668,z],[11.652,2.668,z])
         R(12.271,.831,z-.061*j,12.271,1.558,z-.061*j,.019)
         for(let y of [.886,1.486])R(12.271,y,z-.062*j,12.271,y,z+.047*j,.012)
      }
      B(11.62,2.715,20.785,.078,.088,1.652,steel,2)
      B(11.628,3.223,20.78,.13,.194,.542,0x827b70,2)
      B(11.564,3.226,20.78,.019,.177,.464,0xf34226,12)
      for(let j of [-1,1])B(11.541,3.231,20.76+j*.032,.009,.015,.098,white,12)
      // A shared midway landing sits west of the two flights.
      B(6.802,half-.071,join,1.639,.141,3.992,0xc1beb5,10)
      B(5.951,3.26,join,.18,6.523,4.155,0xe6dfd4,10)
      B(6.098,4.823,join,.105,1.514,2.936,0x373936,2)
      room.panel(6.162,4.823,s*join,2.872,1.458,[3,3,1018,506,5],Q)
      B(6.163,5.652,join,.114,.047,2.943,0xfff4df,12)
      B(9.986,3.257,z0-.087,7.883,6.518,.176,0xe2ddd6,10)
      B(10.023,3.268,z1+.09,7.953,6.527,.179,0xe5e2da,10)
      B(11.706,3.247,join,8.222,6.525,.147,0xe1dfd7,10)
      B(13.95,3.207,26.93,.093,6.475,1.946,0xe4ddd2,10)
      for(let flight of S){
         const a=flight>0?join+.072:z0,b=flight>0?z1:join-.07
         const h0=half,h1=flight>0?drop:0
         for(let i=0;i<n;i++){
            const x=turn+i*pitch,u=x+pitch
            const y=half+flight*dy*(i+.5)
            F([x,y,a],[u,y,a],[u,y,b],[x,y,b],0xc5c2bc,10)
            F([x,y,a],[x,y,b],[x,y-dy*flight*(i?1:.5),b],[x,y-dy*flight*(i?1:.5),a],0xb2afa6,10)
            const nose=flight>0?x+.029:u-.029
            B(nose,y+.004,(a+b)/2,.031,.005,b-a-.076,0x848380,2)
         }
         F([landingX,h1,a],[landingX,h1,b],[landingX,h1-.5*dy*flight,b],[landingX,h1-.5*dy*flight,a],0xb2aea2,10)
         for(const z of [a+.093,b-.093]){
            R(turn,h0+.91,z,landingX,h1+.91,z,.024)
            R(turn,h0+.863,z,landingX,h1+.863,z,.009,0xfff6db,12,5)
            for(let j=0;j<=5;j++){
               const x=turn+(landingX-turn)*j/5,y=h0+(h1-h0)*j/5
               R(x,y+.752,z,x,y+.918,z,.014)
               R(x,y+.751,z,x,y+.751,z+(z>a+.56 ? .11:-.11),.012)
            }
         }
      }
      for(const z of [z0+.094,z1-.094])R(6.146,half+.91,z,turn,half+.91,z,.024)
      R(6.146,half+.91,z0+.094,6.146,half+.91,z1-.094,.024)
      R(turn,half+.91,join-.164,turn,half+.91,join+.166,.024)
      // Low planted edge facing the mirrored lenses.
      B(10.031,drop+.173,23.524,7.81,.392,.469,0xbfb9ae,10)
      B(10.031,drop+.374,23.524,7.653,.038,.393,0x423828)
      for(let j=0;j<92;j++){
         const x=6.364+j*.08,z=23.496+.053*sin(j*2.74)
         const h=drop+.581+.058*cos(j*4.157)
         for(let i=0;i<3;i++){
            const u=.092*sin(j+i*2.37),v=.134*cos(i*2.27+j)
            F([x-.052,drop+.38,z],[x+.046,drop+.38,z+.062],
              [x+u+.027,h+.068*i,z+v],[x+u-.018,h+.076*i,z+v],i===1?0x58693b:0x384d24,13)
         }
      }
      // Fritted saddle glass along the stone-capped edges.
      for(const z of [z0-.078,z1+.067,join]){
         const end=z===join?14.12:13.983,x=z===join?turn:5.97
         const y=drop+.125
         B((x+end)/2,y-.105,z,end-x,.227,.209,0xb8b8ae,10)
         for(let j=0;j<5;j++){
            const a=x+(end-x)*j/5,b=x+(end-x)*(j+1)/5
            pane([a,y,z],[b,y,z],[b,y+.997,z],[a,y+.997,z])
            R(a,y,z,a,y+.996,z,.009,ice,2,4)
         }
         R(x,y+.996,z,end,y+.996,z,.026)
         R(x,y+.932,z,end,y+.932,z,.007,ice,2,4)
      }
      B(13.994,drop+.042,24.857,.183,.221,1.958,0xc5c1bc,10)
      pane([13.994,drop+.125,z0-.077],[13.994,drop+.125,join],[13.994,drop+1.121,join],[13.994,drop+1.121,z0-.077])
      R(13.994,drop+1.121,z0-.077,13.994,drop+1.121,join,.026)
      pane([5.974,drop+.117,z0],[5.974,drop+.117,z1],[5.974,drop+1.119,z1],[5.974,drop+1.119,z0])
      R(5.974,drop+1.119,z0,5.974,drop+1.119,z1,.026)
   }
}

function shellAndPaving(room,pitch){
   const {B,R,lathe}=room,r=4.444,h=4.842,t=pitch*2.5
   B(0,-.098,0,23.67,.196,44.37,0xd9d6d1,9)
   for(let s of S){
      B(11.607*s,2.481,0,.273,5.042,s>0?39.826:43.516,0xefe4d8,10)
      B(0,2.49,21.829*s,23.528,5.035,.213,0xece3d8,10)
      B(11.39*s,.084,0,.111,.157,s>0?39.828:43.519,0x877e70,2)
      B(0,.092,21.667*s,22.648,.177,.112,0x867d71,2)
      B(s*(t+r)*.5,h+.049,0,t-r,.102,2*t,white)
      B(0,h+.051,s*(t+r)*.5,2*r,.101,t-r,white)
      B(s*10.674,h+.048,0,1.811,.104,43.633,white)
      B(0,h+.046,s*21.355,19.53,.097,.868,white)
      B(s*(11.587+r)*.5,5.633,0,11.587-r,.151,43.741,ink)
      B(0,5.636,s*(21.71+r)*.5,2*r,.158,21.71-r,ink)
      for(let z of S){
         const x=5.262*s,a=5.262*z
         R(x,.013,a,x,4.832,a,.279,0xd9dbd9,18,32)
         lathe(x,0,a,[[.306,.008],[.313,.023],[.284,.071],[.279,.091]],0x7d7971,2,28)
         lathe(x,0,a,[[.278,4.716],[.288,4.792],[.337,4.816],[.335,4.859]],0x727471,2,28)
      }
   }
}
function lightwells(room,pitch){
   const {instances}=room
   const cells=[]
   for(let i=-3;i<=3;i++)for(let j=-7;j<=7;j++){
      if(abs(i)<=2&&abs(j)<=2)continue
      cells.push([pitch*i,4.84,pitch*j,0])
   }
   instances('Fifth Avenue · cloud ceiling',cells,({F,lathe,R})=>{
      // Three subdivisions per octant include all four square corners.
   const n=24,r=.486,w=pitch*.5-.0038
      const rings=[[0,.418],[.118,.291],[.337,.142],[.561,.047],[.814,.008],[1,0]]
      function cloud(a,[q,y]){
         const x=cos(a),z=sin(a),m=max(abs(x),abs(z))
         return [(1-q)*r*x+q*w*x/m,y,(1-q)*r*z+q*w*z/m]
      }
      for(let j=0;j<n;j++){
         const a=tau*j/n,b=tau*(j+1)/n
         for(let i=1;i<rings.length;i++){
            const p=rings[i-1],q=rings[i]
            F(cloud(a,p),cloud(b,p),cloud(b,q),cloud(a,q),0xfaf6f1,6)
         }
      }
      lathe(0,0,0,[[.486,.419],[.474,.401],[.454,.422],[.442,.654]],0xb2b8c0,8,n)
      lathe(0,0,0,[[.451,.639],[.462,.674],[.427,.688]],0x647588,2,n)
      R(0,.672,0,0,.681,0,.429,0xecf5ff,7,n)
   })
}
// A static reflection lookup keeps the 12 extra room and street passes
// out of gameplay. If the texture is still on the way, the same shader
// uses a broad steel-and-sky approximation.
function appearance(k,set){
   if(set.environment)return
   const {T}=k
   const map=k.tex(2,2,g=>{g.fillStyle='#7a888c';g.fillRect(0,0,2,2)})
   map.wrapS=T.RepeatWrapping
   if(T.NoColorSpace!=null)map.colorSpace=T.NoColorSpace
   map.anisotropy=2
   set.environment=map
   set.probeReady={value:0}
   if(typeof Image==='undefined')return
   const img=new Image()
   img.decoding='async'
   img.onload=()=>{
      map.image=img
      map.needsUpdate=true
      set.probeReady.value=1
   }
   img.src='./data/apple-fifth.webp'
}
function build(k,b,c,pitch){
   const set=k.shared.appleFifth??={}
   if(!set.inv){
      set.inv=k.frame().clone()
      set.inv.elements[13]=(k.height?.(b.x,b.z)||0)+floor
      set.inv.invert()
   }
   k.group(0,floor,0,0,()=>{
      let solid,glass,lower
      function room(tag){return window.PlazaLobby.kit(k,b,set,tag,set.page,lit)}
      k.phases(
         function products(){
            if(!window.AppleGallery||set.page)return
            const page=window.AppleGallery.atlas(k)
            k.phases(function publish(){page.needsUpdate=true;set.page=page})
         },
         function ambient(){set.shadow??=shadows(k);appearance(k,set)},
         function drum(){
            solid=room(1);glass=room(4);lower=room(2)
            landing(solid,glass);lift(solid)
         },
         function staircase(){treads(solid,glass)},
         function sideEntries(){sideStairs(solid,glass)},
         function stonework(){shellAndPaving(lower,pitch)},
         function luminaires(){lightwells(lower,pitch)},
         function gallery(){window.AppleGallery?.build(k,room(3))}
      )
   })
}
window.AppleFifth={sideAccess:true,lifts,walk,block,stair,prepareView,build}
})()

