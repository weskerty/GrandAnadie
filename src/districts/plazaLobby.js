'use strict'
;(()=>{
// The two loggias of the Plaza are almost a quarter turn apart. Keep the
// tilted hotel footprint as a local coordinate system. +X faces Fifth,
// -Z faces Central Park South. Heights are above the main mosaic floor.
const {sin,cos,abs,min,max,floor,atan2,hypot,PI}=Math,Q=PI/2,S=[-1,1]
const angle=.0152,c=cos(angle),s=sin(angle),deck=.945
const ivory=0xf4e7cf,gilt=0xd5ab58,brown=0x704529,bronze=0x664222
const breccia=0xe6d6ba,gold=0xf1cc82,shadow=0x968570,umber=0x3a2118
const clamp=n=>min(1,max(n,0))
function toSite(x,z){return [-92.94+x*c+z*s,-15.43-x*s+z*c]}
function toHotel(x,z){
   const u=x+92.94,v=z+15.43
   return [u*c-v*s,u*s+v*c]
}
function walk(x,z){
   const [X,Z]=toHotel(x,z)
   if(X>48.83||X< -25||Z>16.51||Z< -34.243)return null
   if(X>=44.87&&abs(Z)<8.145)return .02+.925*clamp((48.82-X)/1.962)
   if(Z<= -32.14&&abs(X+.34)<7.86)return .62*clamp((Z+34.243)/1.28)
   if(Z< -16.25&&abs(X+.34)<8.14)return .62+.325*clamp((Z+30.51)/.718)
   if(X<8.2&&Z> -6.17){
      const y=window.PlazaTerrace?.step(X,Z)
      if(y!=null)return deck+y
   }
   if(X> -14.17&&X<=44.87&&abs(Z)<16.32)return deck
   return null
}
// Seats, flower bowls and the low saddle of the bar block only their own
// footprints. The route around the Court is physically connected to the
// second entrance and the raised corridor at the west end of the south arm.
function block(x,z){
   const [X,Z]=toHotel(x,z),A=abs(Z),N=abs(X+.34)
   if(X>49.21||X< -45.6||Z< -34.35||Z>32.94)return false
   if(X>43.56&&A<8.17){
      const u=min(A,abs(A-4.66))
      if(X>48.96)return abs(A-2.33)<.592&&X<49.79
      if(X>46.29)return u>1.58
      return u>.844
   }
   if(Z< -30.92&&N<8.18){
      const u=min(N,abs(N-4.6))
      if(Z< -33.73)return false
      return u>(Z< -32.54?1.552:.895)
   }
   const edge=X>42.07?32.84-max(0,X-42.07)*.914:32.84
   if(X>45.58||Z< -edge||Z>32.78||X< -33.66&&Z<0||X< -40.21&&Z>29.74)return false
   if(Z< -16.22){
      if(N>7.813)return true
      if(Z< -30.47)return min(N,abs(N-4.6))>1.045
      if(Z< -29.67)return N>6.238
      if(Z< -26.871)return N>6.714
      if(Z< -26.187)return min(N,abs(N-5.235))>1.311
      if(Z> -16.995)return min(N,abs(N-5.235))>1.334
      if(N>6.44)return true
      if(X>4.148&&abs(Z+21.91)<3.071)return true
      if(N<1.076&&abs(Z+21.8)<1.036)return true
      return false
   }
   if(X>25.505){
      if(A>10.536)return true
      if(X>43.09)return min(A,abs(A-4.66))>1.147
      if(X>42.019)return A>6.198
      if(X>40.532&&A>5.848)return true
      if(hypot(X-32.93,Z)<1.247)return true
      if(A>6.86&&X<39.68&&X>26.67){
         if(A>9.888)return true
         if(Z>0&&X<32.918)return true
         if(Z<0&&X>36.54)return true
         if(Z<0&&hypot(abs(X-32.172)-2.087,A-8.36)<1.472)return true
      }
      if(A>6.918&&X<27.335)return true
      if(A>5.947&&X<26.353)return true
      return false
   }
   if(X>=24.508){
      if(A>10.94&&A<15.994)return false
      return min(A,abs(A-4.69))>1.209
   }
   if(X>20.901){
      if(A>15.93)return true
      if(X<21.63&&min(abs(A-2.56),abs(A-7.512),abs(A-12.305))<.714)return true
      if(A>12.73)return false
      if(X<21.928&&A>1.617)return true
      return false
   }
   if(A<12.478){
      if(X>4.215)return window.PlazaPalmCourt?.block(Z,12.55-X)??true
      return window.PlazaTerrace?.block(X,Z)??true
   }
   if(A>15.961)return Z>0||min(N,abs(N-5.235))>1.301
   if(Z>0&&X<8.24)return window.PlazaTerrace?.block(X,Z)??true
   if(X< -13.175)return true
   if(A<13.169&&X>4.167)return Z>0||abs(X-7.152)>1.128
   if(A>15.54&&Z<0&&N<8.006)return min(N,abs(N-5.235))>1.357
   if(A>15.239&&Z<0&&(X>9.755||X< -9.865))return true
   return false
}
const rooms=new WeakMap()
function prepareView(group,eye,site){
   let cache=rooms.get(group)
   if(!cache){
      const parts=[[],[],[],[],[],[],[],[]]
      for(const m of group.children){
         const tag=m.material?.userData?.plaza
         if(tag)parts[tag].push(m)
      }
      rooms.set(group,cache={parts,bits:-1})
   }
   if(!cache.parts[1].length)return
   const {x,z,ry}=site.b,h=eye.y-site.Y
   const [X,Z]=toHotel((eye.x-x)*cos(ry)-(eye.z-z)*sin(ry),(eye.x-x)*sin(ry)+(eye.z-z)*cos(ry))
   const outer=X>44.94||X< -23.55||Z< -32.24||Z>16.96
   const fifth=X>43.48&&abs(Z)<8.42+max(X-44,0)*2.17&&h<5.271+max(X-44,0)*1.13
   const north=Z< -30.47&&abs(X+.34)<8.11+max(-Z-31,0)*2.3&&h<6.409+max(-Z-31,0)*1.37
   // Portal trim lives on the street. Keep it visible at grazing
   // angles even when all of the enclosed geometry is out of sight.
   let bits=128
   if(h<13.15&&(!outer||north||fifth)){
      bits|=2|4|8|16|32
      if(!outer||north||fifth&&abs(Z)<15.3+max(0,X-44.93)*.45)bits|=64
      if(X>26.33&&Z> -10.074||X< -2.37&&Z> -5.972)bits&=~16
   }
   if(bits!==cache.bits){
      cache.bits=bits
      for(let j=1;j<cache.parts.length;j++)for(const m of cache.parts[j])m.visible=!!(bits&1<<j)
   }
}


// One warm local light field, anchored to the architecture. The trimmings
// pick up a moving glint from the coffer lights, skylight and chandeliers.
// Reflection directions also determine the image in the marble floor.
const uniforms='uniform mat4 pzInv; varying vec3 pzP; varying vec3 pzN; varying float pzFinish;\n'
const lighting=`
 uniform sampler2D pzGrain;
 uniform sampler2D pzFall;
 uniform int pzRoom;
 float pzPool(vec2 st){return 1./(1.+dot(st,st));}
 float pzTap(vec2 st){return texture2D(pzGrain,st/128.).r-.5;}
 float pzWire(float d,float w){return 1.-smoothstep(.0,w,abs(d));}
 float pzFold(float a){return abs(fract(a+.5)-.5);}
 float pzRib(float d,float w){return 1.-smoothstep(.001,w+min(fwidth(d),.15),abs(d));}
 vec3 pzDome(vec3 v){
    float y=v.y;
    float band=pzWire(y-.098,.24),toe=pzWire(y+.432,.187);
    float blink=pzWire(y-.772,.157);
    float f=pzFold(v.x*2.48+v.z*3.42);
    float hot=pzWire(f,.172);
    return vec3(.605,.443,.253)*(.176+.818*band+.305*toe)+
         vec3(1.,.906,.733)*(.584*blink+hot*(band*2.96+toe*.346+blink*2.62))+
         vec3(.538,.541,.447)*max(y,.0);
 }
 vec3 pzAmbient(vec3 p,vec3 n){
    float h=p.y,a=abs(p.z),side=abs(p.x-12.55);
    bool court=pzRoom==2||pzRoom==5||pzRoom==6;
    bool north=pzRoom==4;
    bool west=pzRoom==3;
    vec3 white=vec3(1.,.87,.718);
    vec3 warm=vec3(1.,.758,.429);
    float wall=1.,pool=.0,day=.0,gild=.0,ground=h;
    if(court){
       wall=min(12.4-a,8.28-side);
       float glass=pzPool(vec2(a*.123,side*.19));
       float sides=pzPool(vec2((a-10.51)*.879,pzFold(p.x/5.462)*3.68));
       float orchid=pzPool(vec2((a-5.055)*1.44,(abs(p.x-11.74)-3.95)*1.44));
       day=.231+glass*.753;
       pool=sides*.816+orchid*.395;
       gild=pzWire(h-6.63,1.023)*.793;
       white=vec3(1.,.917,.821);
    }else if(west){
       wall=min(6.02-abs(p.z),13.65-abs(p.x+9.381));
       if(p.z>6.02)wall=min(2.27-abs(p.z-8.205),13.65-abs(p.x+9.381));
       ground-=p.z>5.96?2.145:(p.x< -15.22?1.295:(p.x< -6.36?.815:.495));
       pool=1.91*pzPool(vec2(p.z*.89,pzFold((p.x+9.38)/8.44)*6.52));
       gild=1.787*pzPool(vec2((a-5.58)*1.466,pzFold((p.x+9.35)/2.939)*3.912));
       gild+=1.28*pzPool(vec2((p.x+22.41)*1.047,abs(a-2.789)*1.608));
       white=vec3(.953,.663,.469);
    }else if(north){
       float x=abs(p.x+.34);
       wall=min(8.01-x,min(p.z+31.74,-p.z-16.33));
       pool=1.31*pzPool(vec2(x*.371,(p.z+21.788)*.413));
       day=2.25*pzPool(vec2(x*.178,(p.z+31.92)*.536));
       gild=.879*pzPool(vec2((x-6.371)*.932,(p.z+21.79)*.46));
    }else if(p.x>25.24&&a<11.04){
       wall=min(10.91-a,9.84-abs(p.x-35.075));
       pool=.926*pzPool(vec2((p.x-32.93)*.353,a*.353));
       day=1.754*pzPool(vec2((p.x-44.59)*.297,(a-2.823)*.172));
       gild=1.19*pzPool(vec2((p.x-32.1)*.271,(a-8.11)*.693));
    }else{
       float arm=a>12.36?abs(a-14.24):abs(p.x-22.921);
       float lamps=a>12.36?pzFold((p.x-1.57)/4.917):pzFold(p.z/4.73);
       wall=1.997-arm;
       pool=.963*pzPool(vec2(arm*.69,lamps*3.23));
       gild=.89*pzWire(h-6.41,1.611);
       day=.163;
    }
    float soft=.537+.091*n.y+.202*dot(n,vec3(.41,.658,-.339));
    float wash=.258+.693/(1.+abs(h-3.96)*.535);
    float edge=.511+.489*smoothstep(-.151,1.599,wall);
    float base=.517+.483*smoothstep(-.015,1.129,ground);
    return (white*(soft+.071)+vec3(.864,.935,.971)*day*(.416+.15*n.y)
            +warm*(pool*wash+gild*(.689-.148*n.y)))*edge*base;
 }
 vec3 pzLookingGlass(vec3 p,vec3 r){
    vec3 dir=normalize(r+vec3(.00007,.00005,.00006));
    vec3 span=pzRoom==3?vec3(13.47,3.385,5.934):vec3(8.25,3.392,12.353);
    vec3 center=pzRoom==3?vec3(-9.379,3.385,.0):vec3(12.545,3.392,.0);
    if(pzRoom==4){span=vec3(8.52,3.46,7.93);center=vec3(-.34,3.46,-24.154);}
    if(pzRoom==1||pzRoom==7){span=vec3(9.83,3.69,10.878);center=vec3(35.037,3.69,.0);}
    vec3 local=clamp(p-center,-span+.114,span-.114);
    vec3 hit=(sign(dir)*span-local)/dir;
    float depth=min(hit.x,min(hit.y,hit.z));
    vec3 v=local+depth*dir;
    float w=hit.x<hit.z?v.z:v.x;
    float arch=pzFold(w/4.731)*4.731;
    float ht=v.y+span.y;
    float rim=length(vec2(arch,max(.0,ht-4.088)));
    float light=pzWire(rim-1.846,.157);
    float panel=1.-smoothstep(1.43,1.535,rim);
    float rail=pzWire(pzFold(w/.974),.059)+pzWire(pzFold(ht/.974),.047);
    float seam=pzWire(pzFold((ht-.299)/5.95),.022);
    vec3 wall=mix(vec3(.857,.733,.58),vec3(.37,.32,.202),panel);
    wall+=panel*pzWire(ht-3.676,1.873)*vec3(.394,.521,.437);
    wall+=vec3(.92,.784,.579)*(light*.687+seam*.749);
    wall*=1.-min(.612,rail*panel*.606);
    if(depth==hit.y){
       float bars=min(pzFold(v.z*.317),pzFold(v.x*.317));
       float ridge=pzWire(bars-.023,.041);
       wall=dir.y>.0?vec3(.921,.804,.61)*(1.54-ridge):vec3(.347,.221,.11)*(.926-.314*ridge);
    }
    float path=clamp(dot(-local.xz,dir.xz)/max(dot(dir.xz,dir.xz),.013),.0,depth);
    vec3 proj=local+dir*path;
    float lamp=pzPool(vec2(length(proj.xz)*1.643,(proj.y-1.651)*1.118));
    float crystal=pzTap(proj.xy*22.565);
    wall+=lamp*lamp*vec3(1.,.851,.609)*(3.746+5.719*crystal);
    if(pzRoom==2){
       float low=1.-smoothstep(.95,1.218,proj.y+span.y);
       wall*=1.-.636*low*pzWire(length(proj.xz),4.42);
       // Leafy silhouettes behind the reflected bronze grid. Approximate
       // each hanging crown by its closest approach to the reflected ray.
       float spray=.0;
       for(int j=0;j<4;j++){
          vec3 stem=vec3(j<2?4.81:-4.25, .0,(j==0||j==2)?-3.51:3.51);
          vec3 delta=stem-local;
          vec3 q=dir*clamp(dot(dir,delta),.0,depth)-delta;
          float frond=pzTap(q.xy*vec2(4.72,11.27))+.612*pzTap(q.zy*vec2(9.61,3.52));
          float lobes=length(q*vec3(.82,.763,.82))+.762*frond;
          spray=max(spray,1.-smoothstep(.614,1.54,lobes));
       }
       wall=mix(wall,wall*vec3(.19,.295,.184),spray*.933);
    }
    return wall;
 }
`
const finishes=`
 {
    vec3 dye=outgoingLight,p=pzP,n=normalize(pzN);
    vec3 view=normalize((pzInv*vec4(cameraPosition,1.)).xyz-p);
    if(dot(view,n)<.0)n=-n;
    vec3 ray=reflect(-view,n);
    float fres=1.-max(.0,dot(n,view));
    float kind=pzFinish;
    vec2 st=abs(n.y)>.661?p.xz:(abs(n.x)>.629?p.zy:p.xy);
    float rough=pzTap(st*47.2);
    vec3 illumination=pzAmbient(p,n);
    vec3 result=dye*illumination*(1.+.074*rough);
    if(kind<.5){
       result+=vec3(.032,.023,.016)*fres;
    }else if(kind<1.5){
       result=result*.175+dye*pzDome(ray)*(1.738+.392*fres)
          +vec3(.126,.095,.067)*fres*fres;
    }else if(kind<2.5){
       result=dye*(2.384+1.716*max(.0,n.y));
    }else if(kind<3.5){
       float a=pzTap(st*1.747),b=pzTap(st*5.452),d=pzTap(st*14.87);
       float fleck=.869*a+.432*b+.254*d+.062*rough;
       float vein=pzWire(fleck-.07,.057)+.439*pzWire(fleck+.246,.037);
       result*=1.048+fleck*.581+rough*.106-vein*.47;
       result+=pzDome(ray)*(.068+.213*fres*fres);
    }else if(kind<4.5){
       vec2 grid=vec2(st.x+st.y,st.y-st.x)*.917;
       float seam=min(pzFold(grid.x),pzFold(grid.y));
       float grain=pzTap(st*2.828)+.351*pzTap(st*16.);
       float inset=pzRib(seam-.031,.0075);
       float fleck=pzTap(floor(grid)*7.128);
       float edge=max(pzRib(seam,.006),.474*inset);
       result*=1.019+fleck*.145+grain*.129-.263*pzWire(grain+.058,.063);
       vec3 hit=p+ray*(4.814/max(.031,ray.y));
       float ch= pzPool(vec2((hit.x-32.93)*.714,hit.z*.714))
              +pzPool(vec2((hit.x-22.981)*.658,pzFold(hit.z/4.73)*3.787))
              +pzPool(vec2((hit.x+.34)*.632,(hit.z+21.81)*.632));
       float door=pzPool(vec2((hit.x-44.64)*.711,(abs(hit.z)-3.06)*.418))
              +pzPool(vec2((hit.z+32.17)*.89,(abs(hit.x)-3.01)*.531));
       float shade=pzPool(vec2((p.x-32.93)*1.112,p.z*1.112));
       result+=vec3(1.,.769,.423)*ch*ch*(1.677+1.93*rough);
       result+=vec3(.626,.734,.849)*door;
       result+=pzDome(ray)*(.036+.399*pow(fres,3.));
       result*=(1.-.639*edge)*(1.-.78*shade);
    }else if(kind<5.5){
       float wood=pzTap(st*vec2(1.65,24.52));
       result*=1.+.218*wood+.075*rough;
       result+=pzDome(ray)*(.069+.192*fres*fres);
    }else if(kind<6.5){
       result*=.921+.132*rough+.187*pzTap(st*7.843);
       result+=vec3(.088,.063,.036)*fres;
    }else if(kind<7.5){
       float a=pzTap(st*2.235),b=pzTap(st*17.5);
       result*=.873+.186*a+.086*b;
       result+=pzDome(ray)*(.159+.316*fres);
    }else if(kind<8.5){
       result=.071*result+pzLookingGlass(p,ray)*dye*(.706+.242*fres);
    }else if(kind<9.5){
       vec3 glint=pzDome(ray);
       float fire=pzWire(ray.y-.452,.17)+pzWire(ray.z+.32,.116);
       result=.218*result+dye*(glint*1.23+vec3(.52,.491,.438)*fire);
    }else if(kind<10.5){
       result+=pzDome(ray)*(.098+.156*fres*fres);
    }else if(kind<11.5){
       result=dye*vec3(1.76,1.92,2.22)*(.84+.159*pzTap(st*1.237));
    }else if(kind<12.5){
       result=dye*(p.y>6.51 ? (1.127+.117*pzTap(st*2.74)) : (2.132+.603*pzTap(st*2.74)));
    }else if(kind<13.5){
       result=dye*(illumination*.832+.236)*(.911+.136*rough);
    }else{
       result*=.961+.257*rough+.133*pzTap(st*20.427);
    }
    float hh=.0;
    if(pzRoom==3){
       hh=p.z>5.96?2.145:(p.x< -15.22?1.295:(p.x< -6.36?.815:.495));
    }
    float contact=texture2D(pzFall,vec2((p.x+25.)/72.,(18.-p.z)/54.)).r;
    float strength=1.-smoothstep(.0,.731,p.y-hh);
    result*=mix(1.,max(.139,contact),strength);
    outgoingLight=result;
 }
`
function lit(k,b,set,room,map){
   const key='room'+room+(map?'Canvas':'Color')
   if(set[key])return set[key]
   const {T}=k
   if(!set.grain){
      const rng=k.rng(190705),raw=new Uint8Array(128*128)
      for(let i=0;i<raw.length;i++)raw[i]=rng()*255
      const noise=new T.DataTexture(raw,128,128,T.RedFormat)
      noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter
      noise.wrapS=noise.wrapT=T.RepeatWrapping
      noise.generateMipmaps=noise.needsUpdate=true
      set.grain=noise
   }
   const inv=set.inv
   const m=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:true,alphaTest:map ? .319:0})
   m.userData.noShadow=true
   m.userData.localOrigin=true
   m.userData.plaza=room
   m.defines={...m.defines,TERRAIN_DEPTH:1}
   m.customProgramCacheKey=()=>map?'Plaza-paint-1':'Plaza-gold-1'
   m.onBeforeCompile=q=>{
      q.uniforms.pzInv={value:inv}
      q.uniforms.pzGrain={value:set.grain}
      q.uniforms.pzFall={value:set.fall}
      q.uniforms.pzRoom={value:room}
      q.vertexShader=uniforms+q.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat4 pzObject=pzInv*modelMatrix;
        #ifdef USE_INSTANCING
          pzObject=pzObject*instanceMatrix;
        #endif
        pzP=(pzObject*vec4(position,1.)).xyz;
        pzN=mat3(pzObject)*normal;
        #ifdef USE_MAP
          pzFinish=color.r;
        #else
          pzFinish=uv.x;
        #endif
      `)
      if(map)q.fragmentShader=q.fragmentShader.replace('#include <color_fragment>','')
      q.fragmentShader=uniforms+lighting+q.fragmentShader.replace('#include <opaque_fragment>',finishes+'\n#include <opaque_fragment>\n')
   }
   set[key]=m
   return m
}


// Soft contact shading is independent of the scene's exterior sun map.
// One texel spans 7 cm and the receivers are evaluated in hotel space.
// The terraced floor gets the same projection at each of its three levels.
function shadowMap(k){
   const tex=k.tex(1024,768,g=>{
      g.fillStyle='#fff';g.fillRect(0,0,1024,768)
      g.setTransform(1024/72,0,0,1024/72,1024*25/72,768*36/54)
      function fall(x,z,w,d,p=.72){
         g.save();g.translate(x,z);g.scale(w,d)
         const a=g.createRadialGradient(0,0,0,0,0,1)
         a.addColorStop(0,'rgba(0,0,0,'+p+')')
         a.addColorStop(.36,'rgba(0,0,0,'+p*.548+')')
         a.addColorStop(.74,'rgba(0,0,0,'+p*.139+')')
         a.addColorStop(1,'rgba(0,0,0,0)')
         g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
      }
      for(let s of S){
         fall(41.162,7.066*s,1.386,1.209,.922)
         fall(44.276,s*2.371,2.069,.934,.819)
         fall(44.216,s*6.761,1.997,1.187,.744)
         for(let X of [2.618,7.438])for(let z of [-26.514,-16.431])fall(-.34+s*X,z,1.417,1.171)
         for(let Z of [2.345,8.609])fall(25.041,Z*s,1.151,1.814)
         for(let X of [2.618,7.438])fall(-.34+X*s,-30.979,1.183,1.513)
         fall(-.34+5.788*s,-25.376,1.079,1.189,.72)
      }
      fall(32.93,0,2.701,2.447,.951)
      fall(-.34,-21.771,1.755,1.654,.94)
      fall(38.04,-8.732,1.86,2.987,.957)
      fall(29.53,8.732,1.86,2.987,.975)
      for(const x of [30.085,34.259]){
         fall(x,-8.36,1.491,1.585,.835)
         for(let j=0;j<3;j++){
            const a=2*PI*j/3+.644
            fall(x+.939*sin(a),-8.36+.939*cos(a),.678,.639)
         }
      }
      for(let x of [-7.048,4.728])fall(x,-21.761,1.932,5.613,.882)
      window.PlazaPalmCourt?.ambient(fall)
      window.PlazaTerrace?.ambient(fall)
   })
   if(k.T.NoColorSpace!=null)tex.colorSpace=k.T.NoColorSpace
   return tex
}

// Retained paint is shared. Staging only keeps a handful of primitive
// templates while faces stream into the current material batch.
 function kit(k,b,set,room,canvas,factory=lit){
   const {T,group:G}=k,paint=factory(k,b,set,room),atlas=canvas?factory(k,b,set,room,canvas):null
   const molds=new Map(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),t=new T.Vector3()
   const sz=new T.Vector3(),up=new T.Vector3(0,1,0),wash=new T.Color()
   function make(g){
     const n=g.attributes.position.count
     g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n),3))
     if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*n),2))
     return g
   }
   const unit=make(new T.BoxGeometry()),ball=make(new T.SphereGeometry(1,8,5))
   const quad=make(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(12),3)).setIndex([0,1,2,0,2,3]))
   const tri=make(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),3)))
   function dye(g,c,u=0){
     if(g.userData.lastC!==c){
       wash.set(c)
       const a=g.attributes.color.array
       for(let i=0;i<a.length;i+=3){a[i]=wash.r;a[i+1]=wash.g;a[i+2]=wash.b}
       g.userData.lastC=c
     }
     if(g.userData.lastU!==u){
       g.attributes.uv.array.fill(u)
       g.userData.lastU=u
     }
   }
   function shape(g,x,y,z,w,h,d,c,u=0,ry=0,rx=0,rz=0){
     dye(g,c,u)
     m.compose(t.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),sz.set(w,h,d))
     k.add(g,paint,m)
   }
   function B(x,y,z,w,h,d,c,u=0,ry=0,rx=0,rz=0){
     shape(unit,x,y,z,w,h,d,c,u,ry,rx,rz)
   }
   function sphere(x,y,z,w,h,d,c,u=0,ry=0,rx=0,rz=0){
     shape(ball,x,y,z,w,h,d,c,u,ry,rx,rz)
   }
   function R(x,y,z,X,Y,Z,r,c,u=0,n=7,end=r){
     const l=t.set(X-x,Y-y,Z-z).length()
     if(l<.00001||!r)return
     const taper=end/r,key=n+'v'+taper
     let g=molds.get(key)
     if(!g)molds.set(key,g=make(new T.CylinderGeometry(taper,1,1,n)))
     dye(g,c,u);q.setFromUnitVectors(up,t.normalize())
     m.compose(t.set((X+x)*.5,(Y+y)*.5,(Z+z)*.5),q,sz.set(r,l,r))
     k.add(g,paint,m)
   }
   function F(a,b,c,d,tone,u=0){
     const g=d?quad:tri,j=g.attributes.position.array
     j.set(a);j.set(b,3);j.set(c,6);if(d)j.set(d,9)
     g.computeVertexNormals()
     if(Array.isArray(tone)){
       const i=g.attributes.uv.array
       const [x,y,w,h,kind=0]=tone,W=canvas.image.width,H=canvas.image.height
       i.set([x/W,1-(y+h)/H,(x+w)/W,1-(y+h)/H,(x+w)/W,1-y/H,x/W,1-y/H])
       g.attributes.color.array.fill(kind)
       g.userData.lastC=g.userData.lastU=null;k.add(g,atlas)
     }else{
       dye(g,tone,u);k.add(g,paint)
     }
   }
   function panel(x,y,z,w,h,tone,ry=0,u=0){
     const a=cos(ry)*w*.5,b=sin(ry)*w*.5,c=h*.5
     F([x-a,y-c,z+b],[x+a,y-c,z-b],[x+a,y+c,z-b],[x-a,y+c,z+b],tone,u)
   }
   function strip(x,z,X,Z,y,h,d,c,u=0){
     B((x+X)*.5,y,(z+Z)*.5,hypot(x-X,z-Z),h,d,c,u,atan2(z-Z,X-x))
   }
   function frame(x,y,z,w,h,r,d,c,u=0){
     for(const a of S){
       B(x+a*(w-r)*.5,y,z,r,h,d,c,u)
       B(x,y+a*(h-r)*.5,z,w-2*r,r,d,c,u)
     }
   }
   function arch(x,y,z,r,R,h,d,c,u=0,n=20){
     for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       const A=[x+r*cos(a),y+h*sin(a),z],D=[x+r*cos(b),y+h*sin(b),z]
       const C=[x+R*cos(b),y+(h+R-r)*sin(b),z],E=[x+R*cos(a),y+(h+R-r)*sin(a),z]
       F(A,E,C,D,c,u)
       if(d){
         F(A,D,[D[0],D[1],z-d],[A[0],A[1],z-d],c,u)
         F(E,C,[C[0],C[1],z-d],[E[0],E[1],z-d],c,u)
       }
     }
   }
   function lathe(x,y,z,rows,c,u=0,n=12){
     const g=make(new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n))
     dye(g,c,u)
     k.add(g,paint,m.makeTranslation(x,y,z))
   }
   // Compact repeated china, foliage and upholstery. The same authoring
   // functions write a small template in place of hundreds of unique copies.
   function instances(title,poses,draw){
     if(!poses.length)return
     const points=[],normal=[],color=[],uv=[],idx=[]
     const A=new T.Matrix4(),N=new T.Matrix3(),v=new T.Vector3()
     let parent=new T.Matrix4(),material=null
     function add(g,mat,m){
       if(material&&material!==mat)throw Error('Mixed Plaza materials in '+title)
       material=mat
       const first=points.length/3
       if(m)A.multiplyMatrices(parent,m);else A.copy(parent)
       N.getNormalMatrix(A)
       const {position:p,normal:n,color:c,uv:t}=g.attributes
       for(let i=0;i<p.count;i++){
         v.fromBufferAttribute(p,i).applyMatrix4(A);points.push(v.x,v.y,v.z)
         v.fromBufferAttribute(n,i).applyNormalMatrix(N);normal.push(v.x,v.y,v.z)
         color.push(c.getX(i),c.getY(i),c.getZ(i))
         uv.push(t.getX(i),t.getY(i))
       }
       if(g.index)for(let j=0;j<g.index.count;j++)idx.push(first+g.index.getX(j))
       else for(let j=0;j<p.count;j++)idx.push(first+j)
     }
     function group(x,y,z,ry,f){
       const old=parent
       parent=old.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
       f()
       parent=old
     }
     draw(kit({T,add,group},b,set,room,canvas,factory))
     const geo=new T.BufferGeometry()
     for(const [name,list,num] of [['position',points,3],['normal',normal,3],['color',color,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(list,num))
     geo.setIndex(idx)
     const mesh=new T.InstancedMesh(geo,material,poses.length)
     mesh.name='Plaza · '+title
     mesh.matrixAutoUpdate=false;mesh.matrix.copy(k.frame())
     mesh.castShadow=mesh.receiveShadow=false
     const tint=new T.Color(),sz=new T.Vector3()
     for(let j=0;j<poses.length;j++){
       const [x,y,z,a,w=1,h=w,d=w,tone=0xffffff]=poses[j]
       A.makeRotationY(a).scale(sz.set(w,h,d)).setPosition(x,y,z)
       mesh.setMatrixAt(j,A)
       if(material===paint)mesh.setColorAt(j,tint.set(tone))
     }
     mesh.instanceMatrix.needsUpdate=true
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
     mesh.computeBoundingSphere()
     geo.addEventListener('dispose',()=>mesh.dispose())
     k.parent.add(mesh)
   }
   return {T,paint,atlas,B,G,sphere,R,F,panel,shape,make,strip,frame,arch,lathe,instances}
 }


// Locally drawn fragments. Glyphs and engraved work are kept in one
// small atlas. Shrink every crop a few texels to protect neighboring texels
// in the lower mip levels. Last number selects a physical finish.
const art={
   carpet:[2,2,508,508,14],band:[515,3,506,122],crown:[514,130,252,248],
   fan:[771,131,250,245],palm:[514,387,508,121],leaf:[1026,2,508,185,13],
   orchid:[1027,195,250,244,13],sun:[1284,194,248,249],
   lifts:[3,515,250,506,5],rail:[259,515,250,506,1],
   tea:[515,515,506,506,14],glass:[1027,515,506,506,12],
   arabesque:[3,1027,506,506,14],ceiling:[516,1028,504,504],
   crystal:[1027,1028,250,248,12],mural:[1283,1027,250,248],
   spandrel:[1027,1283,506,250],plaza:[1028,450,503,58]
}
function ornament(k){
 const rng=k.rng(592007)
 return k.tex(1536,1536,g=>{
   const dark='#6c4219',shade='#875728',mid='#bc8843',gold='#e2b765',high='#fff3b5'
   function tile(x,y,w,h,base,f){
      k.phases(function ornamentTile(){
      g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y)
      if(base){g.fillStyle=base;g.fillRect(0,0,w,h)}
      f();g.restore()
      })
   }
   function dot(x,y,w,h,c,a=0){
      g.beginPath();g.ellipse(x,y,w,h,a,0,2*PI)
      g.fillStyle=c;g.fill()
   }
   function line(p,c,w=1){
      g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])
      g.strokeStyle=c;g.lineWidth=w;g.stroke()
   }
   function grad(x,y,X,Y,tone){
     const f=g.createLinearGradient(x,y,X,Y)
     for(let j=0;j<tone.length;j++)f.addColorStop(j/(tone.length-1),tone[j])
     return f
   }
   function box(x,y,w,h,c){
      g.fillStyle=c;g.fillRect(x,y,w,h)
   }
   function inset(x,y,w,h,n,a,b){
      line([[x,y+h],[x,y],[x+w,y]],a,n)
      line([[x+w,y],[x+w,y+h],[x,y+h]],b,n)
   }
   function fleur(x,y,r,n=10,a=mid,b=gold,h=high){
      dot(x,y,r,r,a)
      for(let j=0;j<n;j++){
         const t=j*2*PI/n
         dot(x+cos(t)*r*.605,y+sin(t)*r*.605,r*.46,r*.191,b,t)
         dot(x+cos(t)*r*.622,y+sin(t)*r*.622-r*.066,r*.331,r*.059,h,t)
      }
      dot(x,y,r*.302,r*.302,a);dot(x,y-r*.033,r*.22,r*.22,h)
   }
   function swirl(x,y,r,d=1,t=0){
      const p=[]
      for(let j=0;j<=43;j++){
         const a=t+j*.22,f=r*(1-j/48)
         p.push([x+d*f*cos(a),y+f*sin(a)])
      }
      line(p,dark,r*.225);line(p,gold,r*.152);line(p.map(([u,v])=>[u-1,v-1.5]),high,r*.047)
      dot(x,y,r*.151,r*.151,mid)
   }
   function carpet(type){
      const a=type===0?'#7a2625':type===1?'#b2874c':'#aa744c'
      const b=type===0?'#41352c':type===1?'#89795d':'#723e29'
      const c=type===0?'#a5533b':type===1?'#ceb17b':'#d4a570'
      const d=type===0?'#d8ab69':type===1?'#e0ca98':'#e3b178'
      const e=type===0?'#84613a':type===1?'#9c7233':'#d79357'
      box(0,0,512,512,a)
      for(let i=-1;i<=1;i++)for(let s of S){
         const p=[[0,256+512*i],[512,256+512*(i+s)]]
         line(p,e,66);line(p,c,52);line(p,d,37);line(p,b,17);line(p,c,9)
         for(let j=0;j<8;j++){
            const x=32+j*64,y=p[0][1]+s*x
            if(y<0||y>512)continue
            for(const t of S){
               dot(x+12*t,y-12*t*s,24,6,b,s*.38)
               dot(x+11*t,y-10*t*s,18,4,d,s*.38)
            }
            fleur(x,y,10,6,b,c,d)
         }
      }
      for(let x=0;x<513;x+=256)for(let y=0;y<513;y+=256){
         if((x===256)!==(y===256))continue
         const r=type===1?56:86
         for(let j=0;j<8;j++){
            const t=j*PI*.25,X=x+cos(t)*r*1.24,Y=y+sin(t)*r*1.24
            dot(X,Y,r*.581,r*.218,b,t)
            dot(X,Y,r*.507,r*.124,d,t)
            fleur(X,Y,r*.15,6,a,c,d)
         }
         fleur(x,y,r,14,b,c,d);fleur(x,y,r*.42,8,b,e,d)
      }
   }
   tile(0,0,512,512,null,()=>carpet(0))
   tile(512,512,512,512,null,()=>carpet(1))
   tile(0,1024,512,512,null,()=>carpet(2))
   tile(512,0,512,128,'#ccaf77',()=>{
      box(0,1,512,127,grad(0,3,0,126,[high,shade,mid,gold,high,shade]))
      box(0,24,512,83,'#a67737')
      for(let i=0;i<4;i++){
         const x=64+i*128
         for(const s of S)swirl(x+38*s,65,24,s,1.749)
         fleur(x,66,27)
      }
      for(let x=8;x<512;x+=16)for(const y of [15,115]){
         dot(x,y,7,7,dark);dot(x-1,y-1,6,6,gold);dot(x-2,y-2,4,3,high)
      }
   })
   tile(512,128,256,256,'#855227',()=>{
      for(let j=0;j<7;j++){
         const x=7+40*j
         for(let h=0;h<3;h++){
            const y=90+h*67,a=(j-3)*.071
            dot(x,y,28,75,dark,a);dot(x-2,y-1,23,73,gold,a)
            for(let l=0;l<6;l++)for(let s of S){
               dot(x+s*10,y-39+l*11,17,5,shade,.707*s)
               dot(x+s*10,y-41+l*11,18,4,high,.707*s)
            }
         }
      }
      for(let s of S)swirl(128+82*s,49,47,s,.813)
      fleur(128,47,34)
      for(let y of [1,235])box(0,y,256,18,grad(0,y,0,y+18,[shade,high,gold,shade]))
   })
   tile(768,128,256,256,'#54381f',()=>{
      for(let a=-256;a<512;a+=38)for(let s of S){
         const p=[[a,0],[a+148*s,256]]
         line(p,shade,9);line(p,high,4)
      }
      for(let j=0;j<3;j++)for(let i=0;i<6;i++)dot(24+j*76,9+i*63,6,6,gold)
   })
   tile(1280,192,256,256,null,()=>{
      for(let j=0;j<28;j++){
         const a=j*PI/14
         dot(128+88*cos(a),128+88*sin(a),34,10,shade,a)
         dot(128+88*cos(a),126+88*sin(a),34,8,gold,a)
      }
      fleur(128,128,78,16,shade,gold,high)
      fleur(128,128,43,10,dark,gold,high)
   })
   tile(512,384,512,128,'#27211b',()=>{
      inset(8,8,496,112,4,high,mid)
      g.fillStyle='#f4daa2';g.font='italic 29px Georgia';g.textAlign='center'
      g.fillText('The',256,40);g.font='bold 42px Georgia';g.fillText('P A L M   C O U R T',256,91,474)
   })
   tile(1024,446,512,66,'#322319',()=>{
      inset(5,4,502,57,3,high,mid)
      g.fillStyle='#ffe9ba';g.font='bold 37px Georgia';g.textAlign='center'
      g.fillText('T H E    P L A Z A',256,46)
   })
   tile(1024,0,512,192,null,()=>{
      for(let side of S)for(let j=0;j<24;j++){
         const x=28+18*j+rng()*7,y=96+side*(7+75*sin((j+3)*PI/29))*(.793+rng()*.273)
         const end=min(509,x+54+rng()*54)
         g.fillStyle=grad(x,96,end,y,[side>0?'#183b21':'#305123',j%3?'#537338':'#849348','#1a4119'])
         g.beginPath();g.moveTo(x,96)
         g.quadraticCurveTo(x+24,y,end,y+side*2)
         g.quadraticCurveTo(x+27,y+side*(-18),x+14,96);g.fill()
         line([[x+5,96],[x+33,96+(y-96)*.702],[end-3,y]],'#75934c',.91)
      }
      line([[0,96],[489,96]],'#a6af59',5);line([[0,99],[484,99]],'#24411a',3)
   })
   tile(1024,192,256,252,null,()=>{
      for(let q=0;q<3;q++){
         const a=42+67*q
         line([[133,252],[a,111],[a+23,62],[a+44,29]],'#4d5b25',4)
         for(let j=0;j<7;j++){
            const x=a+39-j*7+18*(j%2),y=25+j*18+rng()*8
            for(let l=0;l<5;l++){
               const w=l*2*PI/5
               dot(x+10*cos(w),y+10*sin(w),14,10,'#fdf5df',w)
               dot(x+7*cos(w),y+8*sin(w),10,5,'#eee6d2',w)
            }
            dot(x,y+3,7,7,'#fff');dot(x,y+6,4,7,'#c87f20')
         }
      }
   })
   tile(0,512,256,512,null,()=>{
      box(0,0,256,512,grad(0,0,256,0,['#583815','#bb8740','#f6d390','#85582a','#4b301d','#bb8643','#f5c379','#6f4622']))
      for(let x of [0,128]){
         for(let y of [9,123,370]){
            const h=y===123?232:102
            inset(x+10,y,108,h,8,high,shade)
            inset(x+20,y+10,88,h-20,5,dark,mid)
            if(y===123){
               for(let j=0;j<7;j++)line([[x+28+j*12,y+19],[x+28+j*12,y+h-19]],dark,4)
               for(let j=0;j<4;j++)swirl(x+57,y+45+j*47,20,j%2?-1:1)
            }else fleur(x+64,y+h/2,35)
         }
      }
      box(126,0,4,512,dark)
   })
   tile(256,512,256,512,null,()=>{
      inset(5,5,246,502,10,gold,high)
      for(let j=0;j<3;j++)for(let l of S)for(let t of S){
         const x=128+l*62,y=87+j*169+t*42
         swirl(x,y,47,l*t,t*1.213)
      }
      for(let x of [38,127,219])line([[x,2],[x,510]],gold,5)
   })
   tile(1024,512,512,512,'#f6e9ce',()=>{
      for(let i=0;i<4;i++)for(let j=0;j<3;j++){
         const x=i*128,y=j*171
         box(x,y,128,171,grad(x,y,x+82,y+171,[j%2?'#faf1dd':'#6eac86','#edeccc','#7eaa93']))
         line([[x+64,y],[x+128,y+85.5],[x+64,y+171],[x,y+85.5],[x+64,y]],'#285b49',18)
         line([[x+64,y],[x+128,y+85.5],[x+64,y+171],[x,y+85.5],[x+64,y]],'#70a98d',10)
         for(let d of S)line([[x+64+d*64,y],[x+64-d*64,y+171]],'#16392f',6)
         for(let d of [0,64])line([[x+d,y],[x+d,y+171]],'#19372c',4)
         line([[x,y],[x+128,y]],'#3c4f38',6)
         line([[x,y+85.5],[x+128,y+85.5]],'#699277',4)
         fleur(x+64,y+85.5,13,6,'#406247','#698257','#ebd396')
      }
   })
   tile(1024,1024,256,256,null,()=>{
      for(let i=0;i<11;i++){
         const x=11+i*23,n=7+floor(6*sin(i*PI/10))
         line([[x,0],[x,16*n]],'#b68953',2)
         for(let j=0;j<n;j++){
            const y=7+j*16
            dot(x,y,6,9,'#967655');dot(x-1,y-1,4,7,j%3?'#efe7dc':'#ffecbe')
            dot(x-3,y-3,2,4,'#fff')
         }
         dot(x,12+16*n,9,18,'#bca986')
         dot(x-2,11+16*n,6,15,'#fff7eb')
      }
   })
   tile(512,1024,512,512,null,()=>{
      box(0,0,512,512,grad(0,0,512,512,['#8c4220','#b87135','#ba7533','#8d4825']))
      for(let i=9;i<44;i+=13)inset(i,i,512-2*i,512-2*i,7,high,shade)
      for(let j=0;j<4;j++){
         g.save();g.translate(256,256);g.rotate(j*Q)
         for(let s of S){
            swirl(97*s,-151,56,s,2.596)
            dot(s*54,-154,34,11,gold,s*.621)
            dot(s*41,-167,26,7,high,s*.748)
            swirl(120*s,-82,33,s,.764)
         }
         fleur(0,-143,53,12,shade,gold,high);g.restore()
      }
      dot(256,256,96,96,shade);dot(256,255,89,89,'#d59552')
      fleur(256,256,78,16);fleur(256,256,39)
   })
   tile(1280,1024,256,256,null,()=>{
      box(0,0,256,256,grad(26,0,13,257,['#6b6449','#e6bb7a','#b28d50','#68512f']))
      for(let i=0;i<90;i++){
         const x=rng()*256,y=99+rng()*64
         dot(x,y,19,15,i%2?'#ad9052':'#947046')
      }
      for(let [x,y] of [[25,79],[65,119],[184,74],[239,49]]){
         line([[x,211],[x+13,y]],'#54411f',6)
         for(let i=0;i<39;i++)dot(x+rng()*45-19,y+rng()*60-29,21,11,i%2?'#a48040':'#67552b')
      }
      for(let i=0;i<21;i++)line([[26,205+i*3],[228,208+i*3]],i%2?'#957034':'#ad8446',3)
   })
   tile(1024,1280,512,256,'#a65e2d',()=>{
      for(let s of S)for(let j=0;j<3;j++)swirl(256+s*(52+64*j),152-j*21,47,s,2.96)
      for(let j=-4;j<=4;j++)fleur(256+j*51,55+4*j*j,19,7)
      fleur(256,138,57)
      inset(5,6,502,244,7,high,shade)
   })
 })
}


function detail(H){
 const {B,G,F,R,panel,frame,arch,sphere,lathe}=H
 function rug(x,y,z,w,d,tile=art.carpet,u=1,v=1){
   for(let j=0;j<v;j++)for(let i=0;i<u;i++){
      const a=x-w*.5+i*w/u,b=a+w/u,o=z-d*.5+j*d/v,t=o+d/v
      F([a,y,t],[b,y,t],[b,y,o],[a,y,o],tile)
   }
 }
 function border(x,y,z,w,h,c=gilt){
    frame(x,y,z,w,h,.078,.114,c,1)
    frame(x,y,z-.025,w-.176,h-.176,.033,.148,gold,1)
 }
 function fluted(x,z,w,h=5.648,round=false){
    if(round){
       lathe(x,0,z,[[w*.62,.023],[w*.63,.274],[w*.515,.341],[w*.596,.394],[w*.473,.515],
          [w*.411,h-.635],[w*.487,h-.574],[w*.517,h-.556]],breccia,3,20)
       for(const a of [0,Q,PI,-Q]){
          G(x,0,z,a,()=>panel(0,h-.29,.452*w,.928*w,.576,art.crown))
       }
       R(x,h-.623,z,x,h-.089,z,w*.438,gilt,1,10,w*.561)
    }else{
       B(x,h*.484-.012,z,w,h*.968+.024,w*.67,breccia,3)
       B(x,.241,z,w+.153,.452,w*.74,shadow,3)
       B(x,.477,z,w+.097,.074,w*.773,ivory)
       B(x,h-.381,z,w+.102,.528,w*.791,gilt,1)
       for(let s of S)panel(x,h-.361,z+s*w*.407,w+.196,.616,art.crown,s<0?PI:0)
    }
    B(x,h,z,w+.335,.22,w+.274,ivory)
    B(x,h-.127,z,w+.243,.087,w+.195,gold,1)
 }
 function portal(x,z,r=1.34,spring=3.578,top=6.18,d=.183,closed=false){
    const rise=r*.91,span=r+.188
    for(let j=0;j<14;j++){
       const a=j*PI/14,b=(j+1)*PI/14
       const u=x+span*cos(a),v=x+span*cos(b)
       const y=spring+(rise+.147)*sin(a),Y=spring+(rise+.147)*sin(b)
       F([u,y,z-.118],[v,Y,z-.118],[v,top,z-.118],[u,top,z-.118],ivory)
    }
    arch(x,spring,z,r,r+.163,rise,d,ivory,0,16)
    arch(x,spring,z+.032,r+.121,r+.173,rise+.128,.053,gold,1,16)
    arch(x,spring,z+.016,r-.115,r+.012,rise-.109,.056,brown,5,16)
    for(const s of S){
       B(x+s*(r+.071),spring*.5,z-.087,.144,spring,d,ivory)
       B(x+s*(r-.061),spring*.5,z-.007,.107,spring,.141,brown,5)
       B(x+s*(r-.149),spring*.495,z+.029,.034,spring*.99,.055,gilt,1)
    }
    B(x,spring,z-.027,r*1.927,.141,.158,brown,5)
    B(x,spring+.038,z+.045,r*1.909,.042,.084,gilt,1)
    if(closed){
       panel(x,spring*.5,z-.094,r*1.893,spring,0xf9e6c7,0,8)
       for(let j=-1;j<=1;j++)B(x+j*r*.468,spring*.5,z-.031,.051,spring,.073,brown,5)
       for(let j=1;j<4;j++)B(x,spring*j/4,z-.042,r*1.794,.048,.07,brown,5)
       for(let j=0;j<12;j++){
          const a=j*PI/12,b=(j+1)*PI/12
          F([x,spring,z-.094],[x+(r-.086)*cos(a),spring+(rise-.096)*sin(a),z-.094],
            [x+(r-.086)*cos(b),spring+(rise-.096)*sin(b),z-.094],null,0xf6e4cd,8)
       }
    }
    for(let a of [PI*.25,Q,PI*.75])R(x+.442*r*cos(a),spring+.442*rise*sin(a),z-.008,
        x+(r-.103)*cos(a),spring+(rise-.071)*sin(a),z-.008,.023,brown,5,5)
    arch(x,spring,z+.008,r*.423,r*.46,rise*.416,.039,brown,5,10)
 }
 function coffer(x,y,z,w,d,size=.275){
    for(let [t,h,v,c,u] of [[0,.18,.12,shadow,0],[.064,.135,.106,ivory,0],[.13,.088,.074,gilt,1],[.192,.057,.084,ivory,0]]){
       const W=w-2*t,D=d-2*t,b=.069
       for(const s of S){
          B(x,y-h,z+s*(D-b)*.5,W,v,b,c,u)
          B(x+s*(W-b)*.5,y-h,z,b,v,D-b*2,c,u)
       }
    }
    rug(x,y-.019,z,w-size*2,d-size*2,0xffefd1)
    rug(x,y-.032,z,min(w,d)*.327,min(w,d)*.327,art.sun)
 }
 function light(x,y,z,r=1,count=10,large=false){
    // Crystal prisms are cut as bands of pendants running between bent
    // brass branches. Each branch carries a real lit flame and drip pan.
    const levels=large?3:2
    R(x,y-.014,z,x,y-1.938*r,z,r*.039,gilt,1,6)
    lathe(x,y-2.503*r,z,[[.014,0],[.145,.193],[.371,.369],[.263,.584],[.109,.66],[.207,.941],[.109,1.17],
         [.197,1.545],[.031,2.13]].map(([a,b])=>[a*r,b*r]),gold,9,12)
    for(let i=0;i<levels;i++){
       const n=i===0?count:max(4,count-3*i),radius=r*(.96-.245*i)
       const Y=y-r*(1.965-.488*i),offset=i*.155
       for(let j=0;j<n;j++){
          const a=j*2*PI/n+offset,b=(j+1)*2*PI/n+offset
          const X=x+radius*cos(a),Z=z+radius*sin(a)
          const X2=x+radius*cos(b),Z2=z+radius*sin(b)
          const v=r*.377
          F([X,Y-v,Z],[X2,Y-v,Z2],[X2,Y,Z2],[X,Y,Z],art.crystal)
          const X1=x+.728*radius*cos(a),Z1=z+.728*radius*sin(a)
          R(x,Y+.138*r,z,X1,Y-.111*r,Z1,.019*r,gold,1,5)
          R(X1,Y-.111*r,Z1,X,Y+.039*r,Z,.021*r,gold,1,5)
          R(X,Y-.011*r,Z,X,Y+.049*r,Z,.072*r,gold,1,6,.111*r)
          R(X,Y+.052*r,Z,X,Y+.276*r,Z,.051*r,0xffdfa6,2,7,.068*r)
          if(large){
             R(X,Y+.275*r,Z,X,Y+.332*r,Z,.057*r,0xfff9d5,2,6,.033*r)
             const I=x+radius*.261*cos(a),J=z+radius*.261*sin(a)
             F([I,Y+.417*r,J],[X,Y+.029*r,Z],[X2,Y+.029*r,Z2],[x+radius*.261*cos(b),Y+.417*r,z+radius*.261*sin(b)],art.crystal)
          }
       }
    }
    R(x,y-2.648*r,z,x,y-2.047*r,z,.023*r,0xffe6be,9,9,.293*r)
 }
 function fern(x,y,z,w,h,variant=0){
    for(let j=0;j<18;j++){
       const a=2.4*j+variant*.839,dx=cos(a),dz=sin(a)
       const width=w*(.819+.179*sin(17.31*j)),elevation=h*(.74+.199*cos(1.714*j))
       const span=j%3===1 ? .649 : 1.117
       const pt=(t,s)=>{
          const l=width*(.084+t*span),side=s*width*(.211+.056*t)
          return [x+dx*l-dz*side,y+elevation*(.423+.446*sin(t*2.573)+.178*t-.311*t*t*span)-side*.412,z+dz*l+dx*side]
       }
       const p0=pt(0,0)
       R(x,y+.008,z,...p0,.014*w,0x7a8646,0,4)
       for(let m=0;m<4;m++){
          const u=m*.25,v=u+.25
          F(pt(u,-1),pt(v,-1),pt(v,1),pt(u,1),[art.leaf[0]+u*508,2,127,185,13])
       }
    }
 }
 function urn(x,y,z,w=.457,H=.889,glaze=0x3e502e){
    const a=[[.821,.009],[.918,.063],[.711,.124],[.682,.229],[.79,.276],[.937,.468],[.969,.868],[1.086,.917],[1.064,.977],[.831,.991]]
    lathe(x,y,z,a.map(([r,h])=>[w*r,H*h]),glaze,7,14)
    R(x,y+H*.91,z,x,y+H*.975,z,w*.871,0x251e17,0,12)
    R(x,y+H*.953,z,x,y+H*.969,z,w*1.081,gilt,1,14)
 }
 function flowers(x,y,z,w,h){
    for(let i=0;i<4;i++){
       const a=i*PI/2+.683
       panel(x+cos(a)*w*.2,y+h*.5,z+sin(a)*w*.2,w*(1+.21*sin(i)),h,art.orchid,-a+.23)
    }
 }
 return {...H,rug,border,fluted,portal,coffer,light,fern,urn,flowers}
}


function eastWing(k,H){
 const {G,B,R,F,frame,panel,arch,sphere,lathe,strip,instances,light,coffer,portal,border,
    fluted,fern,urn,rug,flowers}=H
 const rand=k.rng(1919)
 function floorwork(){
    function slab(x,X,z,Z){
       F([x,0,Z],[X,0,Z],[X,0,z],[x,0,z],0xe6d8c4,4)
    }
    slab(25.04,44.864,-10.87,10.87)
    slab(20.801,25.04,-12.49,12.49)
    slab(-13.497,25.04,-16.253,-12.49)
    slab(8.2,25.04,12.49,16.253)
    for(const x of [20.987,21.214,24.598,24.821]){
       const z=x<22?12.074:15.924
       B(x,.001,0,.057,.012,2*z,0xa58c66,1)
    }
    for(let s of S)for(let z of [12.762,15.877]){
       const a=s===1?8.257:-13.229
       B((a+20.81)*.5,.003,z*s,20.81-a,.014,.053,0xb29462,1)
    }
    for(let n=-1;n<=1;n++){
       const x=42.826,z=n*4.66
       B(x,.002,z,4.071,.019,3.29,0x822615,6)
       for(const s of S)B(x,.01,z+s*1.518,4.069,.014,.061,gilt,6)
    }
    rug(33.226,.014,0,11.831,8.317,art.carpet,7,5)
    for(const s of S){
       B(33.226,.004,s*4.224,12.208,.027,.154,0x7d2b15,6)
       B(33.226,.009,s*4.207,12.132,.027,.031,0xe4bf74,1)
       B(33.226+s*6,.008,0,.164,.022,8.401,0x842d1d,6)
       B(33.226+s*6.024,.014,0,.035,.02,8.354,0xe2be7d,1)
    }
    rug(22.919,.015,0,2.901,26.376,art.carpet,2,16)
    rug(5.58,.014,-14.349,36.432,2.295,art.carpet,22,2)
    rug(16.16,.014,14.349,15.455,2.295,art.carpet,9,2)
    for(let s of S){
       B(22.921+s*1.443,.016,0,.048,.011,26.303,gold,1)
       B(5.58,.013,-14.349+s*1.128,36.382,.016,.054,midGold,1)
       B(16.161,.015,14.349+s*1.128,15.413,.017,.054,midGold,1)
    }
 }
 const midGold=0xb3854e
 function walls(){
    // The mirrored piers and three tall glazed portals face the flower
    // table. A clear opening through each portal continues to the arcade.
    G(25.041,0,0,Q,()=>{
       for(const s of S){
          B(s*2.345,2.919,0,1.571,5.838,.494,ivory)
          B(s*8.609,2.935,0,4.74,5.87,.502,ivory)
          for(const face of S){
             panel(s*2.345,3.123,face*.263,1.156,4.07,0xfbedd1,face<0?PI:0,8)
             border(s*2.345,3.123,face*.293,1.36,4.364)
             frame(s*2.345,.542,face*.262,1.294,.616,.042,.067,shadow)
             panel(s*2.345,5.557,face*.273,1.357,.571,art.band)
             frame(s*8.478,3.241,face*.271,3.574,4.992,.061,.044,shadow)
             panel(s*8.478,4.313,face*.295,3.34,2.413,art.rail)
             B(s*8.478,4.287,face*.238,3.371,2.468,.086,0x5e4033)
          }
       }
       for(let j=-1;j<=1;j++){
          const x=4.69*j
          portal(x,.323,1.403,3.922,5.864,.56)
          G(x,0,-.327,PI,()=>portal(0,0,1.404,3.921,5.867,.081))
          for(let s of S){
             B(x+s*1.393,1.974,.096,.097,3.944,.446,brown,5)
             B(x+s*1.309,1.984,.286,.07,3.886,.159,bronze,1)
             R(x+s*1.27,1.096,.431,x+s*1.27,1.916,.431,.031,gold,1,6)
          }
       }
       B(0,6.431,.008,21.736,1.231,.507,ivory)
       for(let s of S){
          B(0,5.891,s*.274,21.625,.162,.332,0xd0bb9a)
          B(0,6.057,s*.251,21.716,.102,.273,gilt,1)
          for(let j=-4;j<=4;j++)panel(j*2.38,6.275,s*.264,2.38,.351,art.band)
       }
    })
    G(43.671,0,0,-Q,()=>{
       B(0,5.263,-.309,21.783,3.402,.335,ivory)
       for(let s of S){
          B(s*2.328,1.811,-.177,1.624,3.622,.318,ivory)
          B(s*8.545,1.799,-.174,4.716,3.598,.336,ivory)
          for(let u of [2.322,6.538,10.27])fluted(s*u,.089,.551,5.803)
          panel(s*2.322,3.028,.301,.697,4.23,art.rail)
          frame(s*8.533,3.167,.041,3.067,4.873,.101,.109,0xbda789)
          panel(s*8.533,3.166,.017,2.762,4.578,0xfcefd4,0,8)
          for(const t of S)B(s*8.533+t*.499,3.161,.073,.069,4.681,.058,gilt,1)
       }
       for(let j=-1;j<=1;j++){
          const x=4.66*j
          portal(x,.026,1.382,3.539,5.836,.151)
          panel(x,4.439,-.124,2.54,1.529,0xecd4af,0,11)
       }
       B(0,6.032,.065,21.621,.213,.376,0xbba67d)
       B(0,6.183,.147,21.643,.087,.249,gold,1)
    })
    for(const s of S)G(34.57,0,s*10.891,s<0?0:PI,()=>{
       B(0,3.489,-.113,18.967,7.001,.242,0xf2e2cc)
       B(0,.176,.031,18.933,.322,.166,0xa99677,3)
       B(0,1.024,.067,18.991,.096,.153,ivory)
       B(0,5.989,.097,18.942,.326,.277,0xe8d2af)
       B(0,6.16,.136,18.885,.083,.316,gilt,1)
       for(let i=-2;i<=2;i++){
          const x=3.611*i
          B(x,3.296,.048,2.46,4.31,.108,0x7b6a50,1)
          panel(x,3.296,.114,2.305,4.161,0xb9c1b8,0,s<0?11:8)
          for(let j of S){
             B(x+j*.571,3.294,.132,.04,4.101,.064,bronze,1)
             for(let n=0;n<5;n++)B(x+j*(1.071+.096*n),3.373,.182+n%2*.106,.119,4.843+n*.014,.159,
                n%2?0xa49b91:0xc4b9a5,6,.241*j)
          }
          B(x,4.484,.162,2.227,.061,.086,gilt,1)
          frame(x,3.311,.175,2.81,4.669,.057,.045,breccia,3)
          B(x,5.742,.21,3.119,.181,.219,ivory)
          panel(x,5.712,.34,3.13,.173,art.band)
       }
    })
 }
 function canopy(){
    F([25.072,6.981,10.862],[43.812,6.981,10.862],[43.812,6.981,-10.862],[25.072,6.981,-10.862],ivory)
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
       const x=27.398+j*4.637,z=i*7.148
       coffer(x,6.951,z,4.619,7.126)
       for(let s of S){
          const X=x+s*1.936
          B(X,6.82,z,.123,.287,6.621,gold,1)
          rug(x,6.801,z+s*2.66,3.443,.577,art.band)
       }
    }
    for(let s of S){
       B(34.5,6.608,s*3.583,18.46,.48,.346,ivory)
       B(34.5,6.361,s*3.583,18.51,.073,.361,0xd3ba91)
       B(34.5,6.303,s*3.583,18.47,.061,.24,gold,1)
    }
    light(32.93,6.718,0,1.22,14,true)
    light(39.439,6.945,0,.754,9)
    for(let s of S)light(32.337,6.884,s*8.081,.866,10)
 }
 function flowersMain(){
    // Silver cachepots encircle a larger evergreen spray. Sunflowers are
    // individual stalks and petals, so the arrangement reads from either door.
    const x=32.93
    lathe(x,.021,0,[[.023,.002],[.773,.003],[.769,.125],[.683,.182],[.632,.68],[.811,.716],[1.026,.757],[1.031,.866],[.017,.869]],umber,5,28)
    R(x,.779,0,x,.803,0,1.039,gilt,1,28)
    R(x,.887,0,x,.909,0,1.019,0x786859,7,32)
    urn(x,.902,0,.278,.879,0x776d5f)
    fern(x,1.665,0,.71,1.334,8)
    fern(x,1.691,0,.995,.736,11)
    for(let i=0;i<8;i++){
       const a=i*PI/4,tall=i%2===1,X=x+.65*cos(a),Z=.65*sin(a)
       const h=tall ? .701:.321
       lathe(X,.918,Z,[[.144,0],[.159,h*.096],[.094,h*.24],[.183,h*.47],[.203,h*.99],[.231,h],[.203,h+.014]],0xc1b5a4,9,14)
       for(let j=0;j<8;j++){
          const t=j*2.4,X1=X+.211*cos(t),Z1=Z+.211*sin(t),Y=1.218+h*(tall?1.517:1.133)-rand()*.279
          R(X,1.013+h*.474,Z,X1,Y,Z1,.012,0x476025,0,4)
          panel(X1,Y,Z1,tall ? .254:.197,tall ? .236:.183,art.sun,Q-t)
          if(j%3===0)panel(X1,Y-.182,Z1,.284,.164,art.leaf,PI-t)
       }
    }
 }
 function furnishings(){
    // Champagne service on the north wall, velvet seats at two low tables.
    const seats=[]
    for(let x of [30.085,34.259]){
       const z=-8.36
       R(x,.031,z,x,.082,z,.358,gilt,1,16,.259)
       R(x,.084,z,x,.657,z,.061,bronze,1,8)
       R(x,.648,z,x,.714,z,.576,0xb49264,1,22)
       R(x,.709,z,x,.734,z,.563,0xf0e4cb,3,22)
       for(let j=0;j<3;j++){
          const a=2*PI*j/3+.644
          seats.push([x+.939*sin(a),.021,z+.939*cos(a),a])
          const X=x+.371*sin(a),Z=z+.371*cos(a)
          R(X,.738,Z,X,.746,Z,.105,0xf7efde,10,10)
          R(X,.748,Z,X,.83,Z,.059,0xf5e6d0,10,9,.071)
       }
       urn(x,.733,z,.075,.175,0xd8c095)
       flowers(x,.872,z,.256,.291)
    }
    instances('Champagne Bar chairs',seats,({B,R})=>{
       for(let s of S)for(let t of S)R(.228*s,.021,.224*t,.197*s,.369,.188*t,.02,0x604432,5,4,.036)
       B(0,.389,0,.594,.194,.541,0xe7daca,6)
       B(0,.666,.237,.587,.574,.142,0xcdbdae,6,-.012,.115)
       B(0,.666,.328,.021,.522,.038,gold,1,0,.115)
       for(let s of S)B(s*.269,.559,.027,.091,.274,.46,0xe4d4bd,6)
    })
    for(let t of S){
       G(t===1?29.533:38.018,0,t*8.732,t<0?Q:-Q,()=>{
          B(0,.486,0,2.523,.964,1.27,0x634327,5)
          B(0,.137,0,2.621,.172,1.311,bronze,1)
          B(0,.968,0,2.683,.113,1.384,breccia,3)
          B(0,1.054,0,2.675,.051,1.374,0xc09857,1)
          for(let j=-1;j<=1;j++){
             frame(.788*j,.565,.661,.691,.623,.059,.054,0xad8147,1)
             panel(.788*j,.565,.654,.561,.463,art.band)
          }
          if(t>0)panel(0,.557,.706,1.271,.151,art.plaza)
          for(let s of S){
             const x=s*.996
             lathe(x,1.079,0,[[.137,0],[.156,.051],[.074,.082],[.026,.138],[.027,.494],[.104,.549]],gilt,1,9)
             R(x,1.574,0,x,1.907,0,.264,0xffe3ba,2,14,.19)
             R(x,1.557,0,x,1.588,0,.269,gold,1,14)
          }
          if(t<0)for(let j=0;j<6;j++){
             const x=(j-2.5)*.204
             lathe(x,1.08,-.049,[[.064,0],[.067,.254],[.036,.29],[.029,.419]],j%2?0x40311d:0x29371e,7,7)
             R(x,1.185,-.049,x,1.299,-.049,.07,0xe7d8b6,0,7)
             R(x,1.432,-.049,x,1.531,-.049,.033,gold,1,7)
          }
       })
    }
    for(let s of S){
       const x=41.162,z=s*7.066
       urn(x,.016,z,.443,.844)
       fern(x,.816,z,1.097,2.582,s)
    }
 }
 k.phases(floorwork,walls,canopy,flowersMain,furnishings)
}


function vestibules(H){
   const {G,R,B,F,panel,frame}=H
   for(let north of [false,true]){
      G(north?-.34:44.87,north?-.325:0,north?-32.14:0,north?PI:Q,()=>{
         const stride=north?4.6:4.66
         for(let i=-1;i<=1;i++){
            G(i*stride,0,0,0,()=>{
               const h=north?4.423:3.462,z=north ? .073:.261,r=north?1.168:1.19
               for(const s of S){
                  B(s*1.37,h*.509,.107,.183,h*1.02,.327,bronze,1)
                  B(s*1.401,h*.5,.274,.093,h,.094,gold,1)
                  B(s*1.114,h*.489,-.721,.124,h*.984,.619,bronze,1)
                  B(s*1.738,h*.472,.037,.354,h*.943,.053,0xb8945e,5)
                  panel(s*1.738,h*.489,.077,.31,h*.887,art.rail)
                  if(north){
                     frame(s*1.128,1.704,.094,.273,3.376,.052,.074,gilt,1)
                     R(s*.976,1.029,.192,s*.976,1.891,.192,.026,gold,1,6)
                  }else{
                     for(let j=-3;j<=3;j++){
                        const a=Q*s+.226*j,b=a+.226,X=r*sin(a),Z=z+r*cos(a),U=r*sin(b),V=z+r*cos(b)
                        R(X,.029,Z,X,h-.016,Z,.029,gilt,1,6)
                        if(j===3)break
                        F([X,.111,Z],[U,.111,V],[U,h-.116,V],[X,h-.116,Z],0xbcab92,8)
                        for(let y of [.141,1.027,h-.162])R(X,y,Z,U,y,V,.039,bronze,1,5)
                     }
                  }
               }
               B(0,h+.074,.066,3.452,.246,.123,bronze,1)
               if(north)panel(0,h+.362,.214,3.121,.431,art.plaza)
               else B(0,h-.011,-.288,2.812,.114,1.007,gilt,1)
            })
         }
      })
   }
}
function northWing(k,H){
 const {G,B,R,F,panel,frame,coffer,light,portal,fluted,urn,fern,flowers,border,rug,lathe}=H
 function stonework(){
    F([-8.39,0,-16.253],[7.711,0,-16.253],[7.711,0,-29.792],[-8.39,0,-29.792],0xe5d8c3,4)
    F([-8.39,-.325,-30.51],[7.711,-.325,-30.51],[7.711,-.325,-32.117],[-8.39,-.325,-32.117],0xe1d1bd,4)
    for(let i=0;i<2;i++){
       const z=-30.51+i*.359,h=-.325+(i+1)*.1625
       B(-.34,h-.117,z+.1795,14.201,.234,.359,ivory,3)
       B(-.34,h-.024,z-.004,14.223,.055,.029,gilt,1)
    }
    for(let s of S){
       const x=-.34+6.468*s
       B(x,.107,-29.309,.444,1.067,3.912,breccia,3)
       B(x,.728,-29.319,.515,.177,3.955,ivory)
       R(x,.917,-30.879,x,.917,-27.44,.055,gilt,1,7)
    }
    G(-.34,0,-31.003,0,()=>{
       for(let s of S){
          B(s*6.821,3.173,0,1.83,7.185,.238,ivory)
          B(s*2.286,2.22,0,1.947,5.361,.247,breccia,3)
          fluted(s*2.308,.14,.586,5.804)
          panel(s*2.308,4.712,.387,.776,.781,art.sun)
       }
       for(let x of [-4.6,0,4.6])portal(x,.219,1.392,3.517,5.883,.189)
       B(0,5.602,-.211,15.842,2.377,.177,ivory)
    })
    for(let z of [-26.514,-16.431])G(-.34,0,z,z< -20?0:PI,()=>{
       for(let j=-1;j<=1;j++)portal(5.235*j,.171,1.537,3.991,6.155,.36)
       for(let s of S){
          B(s*2.618,3.112,-.037,1.895,6.252,.411,ivory)
          B(s*7.438,3.107,-.051,1.071,6.23,.442,ivory)
          fluted(s*3.271,.154,.573,5.611)
          fluted(s*1.953,.156,.574,5.608)
          panel(s*2.602,3.238,.182,.729,4.276,0xf9eacd,0,8)
          border(s*2.604,3.239,.222,.826,4.426)
       }
       B(0,6.416,-.083,16.062,.961,.491,ivory)
       B(0,5.837,.214,15.966,.221,.396,0xbaa480)
       B(0,5.967,.259,15.907,.098,.311,gold,1)
       for(let i=-3;i<=3;i++)panel(i*2.22,6.346,.174,2.223,.573,art.band)
    })
    for(let s of S){
       G(-.34+s*8.126,0,-23.633,s>0?-Q:Q,()=>{
          B(0,3.301,-.146,15.48,6.994,.337,ivory)
          for(let i=-2;i<=2;i++){
             const x=i*3.031
             fluted(x,.168,.662,5.986)
             if(i<2)panel(x+1.514,3.032,.041,2.187,4.887,0xf8ebd4,0,8)
          }
          B(0,5.831,.218,15.266,.126,.379,gilt,1)
       })
    }
    rug(-.34,.013,-21.613,10.412,8.984,art.carpet,6,5)
    for(let s of S){
       B(-.34+s*5.282,.006,-21.613,.179,.021,9.226,0x602b1a,6)
       B(-.34,.007,-21.613+s*4.572,10.393,.023,.156,0x672817,6)
    }
 }
 function reception(){
    // Four bronze elevator cages with gilded transoms and a marble clock.
    G(-7.048,0,-21.709,Q,()=>{
       B(0,3.062,-.278,9.556,6.152,.661,0xd6bfa2,3)
       for(let j=0;j<4;j++){
          const x=(j-1.5)*2.101
          panel(x,1.516,.071,1.721,3.027,art.lifts)
          frame(x,1.55,.178,1.932,3.106,.095,.194,gilt,1)
          B(x,3.493,.047,1.733,.659,.083,0x34231b)
          panel(x,3.497,.113,.561,.551,art.sun)
          for(let s of S)panel(x+s*.563,3.491,.115,.487,.52,art.band)
          B(x,3.917,.033,2.098,.147,.398,breccia,3)
          if(j<3){
             B(x+1.052,1.46,.117,.198,.376,.105,gilt,1)
             for(let y of [1.381,1.531])R(x+1.052,y,.173,x+1.052,y,.212,.038,gold,2,7)
          }
       }
       panel(0,4.96,.062,8.172,1.751,art.spandrel)
       border(0,4.958,.097,8.348,1.924)
    })
    G(4.618,0,-21.865,-Q,()=>{
       B(0,.531,-.663,5.826,1.062,1.311,0xc7b298,3)
       B(0,1.094,-.626,5.993,.139,1.392,ivory,3)
       B(0,.976,.016,5.91,.114,.187,gilt,1)
       for(let j=-1;j<2;j++){
          border(j*1.861,.529,.014,1.653,.71)
          panel(j*1.861,.535,.073,1.412,.421,j===0?art.plaza:art.band)
       }
       for(let s of S){
          const x=2.421*s
          urn(x,1.164,-.278,.172,.317,0xb89861)
          flowers(x,1.428,-.278,.598,.519)
          B(s*1.487,1.341,-.721,.584,.339,.073,0x251e19,0,0,.191)
          B(s*1.487,1.219,-.787,.06,.18,.169,0x382f29)
       }
       B(0,3.559,-2.283,6.77,5.936,.391,breccia,3)
       panel(0,3.339,-2.059,5.517,2.847,0xf8e9d4,0,8)
       border(0,3.338,-2.041,5.753,3.092)
       panel(0,5.429,-2.045,5.797,.773,art.plaza)
    })
    lathe(-.34,.018,-21.771,[[.69,.012],[.691,.144],[.609,.233],[.578,.321],[.632,.414],[.802,.453],[.803,.579],[.423,.581]],0x8f3822,6,24)
    R(-.34,.488,-21.771,-.34,.513,-21.771,.808,gilt,1,22)
    urn(-.34,.571,-21.771,.397,.866,0xa8885c)
    flowers(-.34,1.373,-21.771,1.144,.958)
    for(let s of S){
       const x=-.34+5.788*s
       urn(x,.008,-25.376,.298,.638)
       fern(x,.599,-25.376,.871,1.919,s)
    }
 }
 function soffit(){
    F([-8.377,6.796,-16.217],[7.735,6.796,-16.217],[7.735,6.796,-31.493],[-8.377,6.796,-31.493],0xf6e7ca)
    coffer(-.34,6.723,-21.435,9.619,9.526)
    for(let s of S){
       coffer(-.34+s*6.393,6.704,-21.438,3.107,9.489)
       coffer(-.34+s*3.971,6.722,-28.846,7.876,4.498)
    }
    light(-.34,6.681,-21.773,1.238,15,true)
    light(-.34,6.754,-28.754,.729,8)
 }
 k.phases(stonework,reception,soffit)
}


function mainPassages(k,H){
 const {B,G,R,F,panel,frame,coffer,fluted,light,portal,border,rug,fern,urn}=H
 function corridors(){
   // The east, south and north arms have a framed mosaic runner, white
   // marble dado, illuminated coffers and a frieze of leaves and beads.
   for(const s of S){
      const a=s<0?-13.641:8.197,b=25.14,x=(a+b)*.5,w=b-a
      F([a,6.298,16.321*s],[b,6.298,16.321*s],[b,6.298,12.421*s],[a,6.298,12.421*s],0xf4e4bf)
      G(x,0,16.304*s,s<0?0:PI,()=>{
         function wall(x,X){
            const m=(x+X)/2,n=X-x,count=max(1,Math.round(n/3.511))
            B(m,3.148,-.107,n,6.296,.249,0xe1d6c1,3)
            B(m,.204,.087,n-.028,.381,.149,0x938068,3)
            B(m,1.097,.061,n-.017,.098,.193,0xf6dfb7)
            for(let j=0;j<count;j++){
               const stride=n/count,d=x+(j+.5)*stride
               if(stride>1.512){
                  panel(d,4.418,.047,stride-.597,1.804,0xf9e8ca,0,8)
                  border(d,4.413,.071,stride-.458,1.923)
                  panel(d,2.044,.042,stride-.661,2.631,j%3===1?art.lifts:art.fan)
                  frame(d,2.044,.089,stride-.439,2.85,.108,.091,breccia,3)
                  if(j%3!==1)B(d,1.129,.249,stride-.461,.114,.47,0xd6ba8d,3)
               }
               if(j)fluted(x+j*stride,.113,.41,5.662)
            }
         }
         if(s<0){wall(-w*.5,-8.374-x);wall(7.753-x,w*.5)}
         else wall(-w*.5,w*.5)
         B(0,5.797,.166,w-.071,.219,.393,0xd6b891)
         B(0,5.939,.219,w-.049,.101,.438,gold,1)
      })
      const count=s>0?4:8
      for(let j=0;j<count;j++){
         const stride=w/count,X=a+(j+.5)*stride
         coffer(X,6.259,14.359*s,stride-.049,3.806)
         const Y=5.987
         for(let t of S){
            B(X,Y,14.362*s+1.516*t,stride-.534,.062,.067,0xffedc5,2)
            B(X+(stride*.5-.253)*t,Y+.013,14.362*s,.058,.061,3.061,0xffe2ad,2)
         }
      }
      G(25.067,0,13.617*s,-Q,()=>{
         B(0,3.086,-.032,5.449,6.228,.256,breccia,3)
         portal(.502*s,.224,1.406,3.622,5.873,.177,true)
      })
   }
   G(-13.646,0,-14.36,Q,()=>{
      B(0,3.097,-.041,3.944,6.357,.229,ivory)
      panel(0,2.078,.107,2.117,3.919,art.lifts)
      border(0,2.127,.168,2.416,4.147)
      panel(0,4.803,.094,2.931,.464,art.plaza)
   })
   // Outer ends of the passage return beside the adjoining salons.
   G(-4.649,0,-12.463,PI,()=>{
      B(0,3.032,-.031,18.018,6.422,.235,breccia,3)
      for(let j=-2;j<=2;j++)portal(j*3.463,.154,1.36,3.653,5.855,.167,true)
   })
 }
 function central(){
   F([20.718,6.424,12.421],[25.062,6.424,12.421],[25.062,6.424,-12.421],[20.718,6.424,-12.421],ivory)
   for(let j=-2;j<=2;j++){
      const z=j*4.956
      coffer(22.92,6.382,z,4.319,4.933)
      for(let s of S){
         B(22.914+s*1.797,6.099,z,.093,.081,4.254,0xffecc2,2)
         B(22.916,6.093,z+s*2.101,3.521,.084,.097,0xffe8bc,2)
         panel(24.619,5.379,z+s*1.584,.687,.782,art.sun,-Q)
      }
      if(abs(j)<2)light(22.947,6.103,z,.791,9)
   }
   for(const s of S){
      G(22.935,0,s*12.465,0,()=>{
         portal(0,.102,1.734,3.936,6.229,.271)
         G(0,0,-.207,PI,()=>portal(0,0,1.753,3.945,6.238,.106))
      })
      G(20.756,0,s*14.33,-Q,()=>{
         portal(0,.087,1.587,3.891,6.081,.224)
      })
   }
 }
 k.phases(corridors,central)
}
function build(k,b){
   const set=k.shared.plazaRooms??={}
   const h=k.height?.(b.x,b.z)||0
   if(!set.inv){
      set.inv=k.frame().clone()
      set.inv.elements[13]=h+deck
      set.inv.invert()
   }
   function room(tag){return detail(kit(k,b,set,tag,set.atlas))}
   k.group(0,deck,0,0,()=>{
      let lobby
      k.phases(function decoration(){
           if(set.atlas)return
           const page=ornament(k)
           k.phases(function publish(){page.needsUpdate=true;set.atlas=page})
        },
        function contacts(){set.fall??=shadowMap(k)},
        function arrival(){lobby=room(1);vestibules(room(7));eastWing(k,lobby)},
        function gallery(){mainPassages(k,lobby)},
        function reception(){northWing(k,room(4))},
        function palms(){window.PlazaPalmCourt?.build(k,room,art)},
        function terrace(){window.PlazaTerrace?.build(k,room,art)})
   })
}
window.PlazaLobby={kit,toSite,toHotel,walk,block,prepareView,build}
})()

