// William B. Tuthill's Music Hall, Seventh Avenue and West 57th Street.
// See research/carnegie.md for the footprint, photographic survey, stage
// dimensions and which of the public routes are represented.
;(()=>{
 const {PI,abs,min,max,hypot,cos,sin,sqrt,atan2,floor,round}=Math,Q=PI*.5,S=[-1,1]
 const clamp=x=>max(0,min(1,x)),H=.432,deck=2.232,boxFloor=6.06,front=-30.724,edge=-22.921
 const rad=8.91,back=-18.193,ramp=-31.961
 const stairs=x=>H+1.8*clamp((abs(x)-10.58)/3.32)
 const first=z=>deck+3.828*clamp((-z-16.941)/6.49)
 const orchestra=z=>.60+1.632*clamp((8.66-z)/25.32)
 const rear=x=>-9.283-sqrt(max(0,rad*rad-max(0,abs(x)-4.65)**2))
 const enter=x=>min(abs(x),abs(abs(x)-4.2))
 // The floor is a single connected path. Turn outboard to climb the
 // parquet stair at each end of the lobby, or take the return stair in
 // the passage beside it to the first tier. Use eye height only where
 // balcony and passage have the same plan position.
 function upper(x,z,y){
   return z< -17.332&&x<15.413&&z> -25.26&&y>6.222
 }
 function access(site,x,z,y){
   const a=abs(x)
   if(a>23.17||z>30.957||z<ramp)return null
   if(z<front)return a<9.902?H+(site.apron(x)-H)*clamp((front-z)/(front-ramp)):null
   if(upper(a,z,y))return boxFloor
   if(a>15.413&&a<18.413&&z< -14.8&&z> -25.27)return first(z)
   if(z< -25.32)return stairs(x)
   if(z< -15.24&&a>13.49)return deck
   return window.CarnegieStern?.height(x,z)??orchestra(z)
 }
 function blocked(x,z,y){
   const a=abs(x)
   if(z<front-.144||z>30.752||x<edge-.167||x>22.954)return false
   if(z< -29.814)return enter(x)>.838
   if(upper(a,z,y)){
     if(z< -24.903)return true
     if(z< -23.358)return false
     return a>.401||z> -18.588
   }
   if(a>15.412){
     if(a>17.996||z> -15.633||z< -24.917)return true
     if(a<15.774&&z> -23.351&&z< -16.701)return true
     if(z> -23.616&&z< -16.785&&abs(a-16.903)<.148)return true
     return false
   }
   if(a>15.067&&z> -28.13&&z< -15.233){
     return z< -16.698||z> -15.63
   }
   if(z< -25.318){
     if(a<10.45){
       if(abs(z+27.712)<.798&&abs(a-3.04)<.752)return true
       if(z> -27.717&&abs(a-3.04)<.547)return true
       if(a<8.867&&z> -26.527||a>8.544&&a<9.696&&z> -26.087)return true
       if(abs(a-9.97)<.353&&abs(abs(z+26.971)-1.364)<.357)return true
       if(a>9.958&&(z< -28.165||z> -25.726))return true
       return z> -25.889
     }
     if(z< -28.168||z> -25.703&&a<14.275||a>15.025)return true
     if(a<14.07&&abs(z+26.936)<.172)return true
     return false
   }
   if(z< -24.704)return a<14.273||a>15.041
   if(a>15.12)return true
   if(z< -15.241&&z<rear(a)-.383)return false
   if(a>13.264||z<rear(a)+.256){
     if(z< -17.185&&(a<.937||abs(a-5.251)<.89))return false
     return true
   }
   return window.CarnegieStern?.block(x,z,y)??true
 }
 const rooms=new WeakMap()
 function prepareView(group,eye,site){
   let c=rooms.get(group)
   if(!c){
     const lobby=[],hall=[]
     for(const m of group.children){
       const tag=m.userData?.carnegie||m.material?.userData?.carnegie
       if(tag===1)lobby.push(m)
       if(tag===2)hall.push(m)
     }
     rooms.set(group,c={lobby,hall})
   }
   if(!c.hall.length)return
   const {x,z,ry}=site.b,h=eye.y-site.Y
   const X=abs((eye.x-x)*cos(ry)-(eye.z-z)*sin(ry))
   const Z=(eye.x-x)*sin(ry)+(eye.z-z)*cos(ry)
   const seeHall=X<18.617&&Z> -29.704&&Z<23.89&&h<27.76
   const seeLobby=seeHall||h<14.215&&Z< -22.233
   if(c.seeHall!==seeHall){
     c.seeHall=seeHall
     for(const m of c.hall)m.visible=seeHall
   }
   if(c.seeLobby!==seeLobby){
     c.seeLobby=seeLobby
     for(const m of c.lobby)m.visible=seeLobby
   }
 }
 const registry=(window.Landmarks ||= {})
 registry.carnegieHall={bins:['1023449'],ignoreBins:['1023449'],north:29,
   phased:true,phaseMid:true,phaseFar:true,nearRange:86,midRange:435,
   prepareView,block:blocked,walk(x,z,y){return access(this,x,z,y)},
   init(k,b){
     const base=k.height?.(b.x,b.z)||0
     this.apron=x=>(k.height?.(b.x+cos(b.ry)*x+sin(b.ry)*ramp,b.z-sin(b.ry)*x+cos(b.ry)*ramp)||0)-base+.036
   },
   build(k,b,lod=0){
     const set=k.shared.carnegieHall??={}
     k.group(b.x,0,b.z,b.ry,()=>{
       const hero=!lod
       k.phases(function outerWalls(){street(k,b,lod,set)})
       if(hero){
         k.phases(function arrival(){lobby(k,b,set,registry.carnegieHall)})
         k.phases(function concert(){window.CarnegieStern?.build(k,b,set,kit)})
       }
     })
   }
 }

 // Velvet, timber, gilded plaster and aged brass share one room shader.
 // Atlas panels carry painted relief. Other surfaces use their own local
 // coordinates so seams and highlights survive the long curved sections.
 const uniforms='uniform mat4 chInv;varying vec3 chP;varying vec3 chN;varying float chFinish;\n'
 const atmosphere=`
 uniform sampler2D chGrain;
 uniform int chRoom;
 float chGlow(vec2 d){return 1./(1.+dot(d,d));}
 float chEdge(float d,float w){return 1.-smoothstep(0.,w,abs(d));}
 float chTap(vec2 st){return texture2D(chGrain,st/128.).r-.5;}
 float chLines(float s){return abs(fract(s+.5)-.5);}
 float chWall(vec3 p){
   return min(13.56-abs(p.x),8.91-length(max(vec2(0.),vec2(abs(p.x)-4.65,-9.283-p.z))));
 }
 vec3 chPool(vec3 p){
   float x=abs(p.x);
   vec2 lamp=vec2(x-9.92,abs(p.z+26.93)-1.431);
   vec2 kiosk=vec2(chLines(p.x/2.71)*2.71,p.z+25.68);
   float a=chGlow(lamp*vec2(.878,1.497))/(1.+.296*abs(p.y-2.319));
   float b=chGlow(kiosk*vec2(.863,1.273))/(1.+.36*abs(p.y-2.046));
   float c=chGlow(vec2((x-3.01)*.741,(p.z+27.39)*.883));
   float d=chGlow(vec2((x-13.119)*.655,(p.z+26.973)*.516));
   return vec3(.96,.638,.305)*(a*2.107+b*.86+d*.584+c*.291);
 }
 vec3 chAuditorium(vec3 p){
   float x=abs(p.x),z=p.z,y=p.y;
   float wall=chWall(p);
   float floorY=.60+1.632*clamp((8.66-z)/25.32,0.,1.);
   float atWall=1.-smoothstep(.0,1.47,abs(wall));
   float corner=(1.-smoothstep(.05,.559,abs(wall)))*(1.-smoothstep(floorY,floorY+.612,y));
   float edge=abs(length(vec2(x,max(0.,-z-4.44)))-12.68);
   float ledge=min(abs(y-5.77),abs(y-9.47));
   float fret=min(ledge,min(abs(y-13.32),abs(y-17.47)));
   float along=z> -9.283?z+9.283:8.91*atan(-9.283-z,max(.0001,x-4.65))+max(0.,4.65-x);
   float period=chLines(along/1.533);
   float spot=chGlow(vec2(period*5.31,(y-5.581)*2.54))*atWall;
   float returnLight=chGlow(vec2((edge-.53)*1.16,fret*1.838));
   float splay=.5+smoothstep(.28,1.71,y-floorY)*.52;
   float center=length(vec2(x*.962,z+1.735));
   float disk=chEdge(center-4.15,3.58)*smoothstep(18.,24.31,y);
   // The lamps mounted under the tiers throw a scalloped grazing wash.
   // Keep the recesses in house half-light while the stage is occupied.
   float horse=length(vec2(x,max(.0,-z-4.44)));
   float under=smoothstep(11.91,14.8,horse);
   float depth=smoothstep(.1,.91,(horse-12.67)*.474);
   float stall=1.-smoothstep(floorY+.33,floorY+2.33,y);
   float ceiling=smoothstep(19.37,24.57,y);
   float box=smoothstep(5.781,6.211,y)*(1.-smoothstep(15.111,19.121,y));
   vec3 fill=vec3(.276,.184,.111)*(.94+.17*smoothstep(1.,17.,y));
   fill*=1.-.446*under*box-.145*stall;
   fill+=vec3(.975,.494,.165)*(returnLight*.371+spot*1.976);
   fill+=vec3(.897,.636,.359)*disk;
   fill+=vec3(.217,.139,.066)*ceiling*(1.-.43*depth);
   float alongRow=z> -4.689?z+4.689:12.819*atan(-4.689-z,max(.001,x));
   float gap=chLines(alongRow/2.097+.194)*2.097;
   float led=chGlow(vec2(gap*3.677,(y-11.638)*1.655))*chEdge(horse-12.67,2.446);
   float rooflight=chGlow(vec2((x-6.998)*.376,(y-22.812)*.519))*smoothstep(14.6,21.109,-z);
   fill+=vec3(.864,.441,.092)*led+vec3(.237,.332,.584)*rooflight;
   fill+=vec3(.126,.062,.037)*chEdge(y-13.137,1.833);
   fill*=1.-.29*corner;
   fill*=mix(1.,splay,.691*(1.-smoothstep(2.72,5.11,y)));
   float onset=smoothstep(8.651,13.179,z);
   float proscenium=chEdge(z-14.752,2.691)*chEdge(x-9.351,3.41);
   float flare=chGlow(vec2((x-4.626)*.547,(z-17.073)*.387));
   vec3 warm=vec3(1.174,.814,.459);
   float beam=chGlow(vec2((x-2.34)*.371,(z-14.7)*.516));
   float uplight=chEdge(y-2.25,1.036)*smoothstep(11.47,18.41,z);
   float high=smoothstep(11.11,17.13,y);
   float recess=chGlow(vec2((z-22.671)*.651,(y-5.174)*.382));
   float spotBack=chGlow(vec2((x-4.689)*.824,(y-5.274)*.518));
   vec3 stage=vec3(.672,.444,.225)+warm*(.331*flare+.581*beam+.821*uplight);
   stage+=vec3(.613,.383,.156)*(recess*.6+.447*spotBack)*smoothstep(17.,22.14,z);
   stage*=1.-high*.566;
   fill=mix(fill,stage,onset);
   return fill+proscenium*warm*.391;
 }
 `
 const finishes=`
 {
   vec3 P=chP,N=normalize(chN);
   vec3 V=normalize((chInv*vec4(cameraPosition,1.)).xyz-P);
   if(dot(N,V)<0.)N=-N;
   vec3 D=reflect(-V,N);
   float edge=pow(clamp(1.-dot(N,V),0.,1.),3.);
   float X=abs(P.x),Y=P.y,Z=P.z;
   vec2 UV=abs(N.y)>.571?P.xz:vec2(dot(P.xz,vec2(N.z,-N.x)),Y);
   float f=chTap(UV*195.371),g=chTap(UV*16.729);
   float direct=.875+.164*N.y+.098*N.z-.071*N.x;
   vec3 dye=outgoingLight;
   vec3 fill;
   if(chRoom==1){
     float vault=chEdge(Y-6.688,2.782);
     float door=chGlow(vec2(chLines(P.x/4.2)*2.31,(Z+30.52)*.852));
     float atrium=.7+smoothstep(.327,1.58,Y)*.3;
     fill=vec3(.734,.558,.387)*atrium+chPool(P);
     fill+=vec3(.421,.386,.325)*door+vec3(.698,.416,.221)*vault;
     if(Z> -25.122&&X>15.24)fill*=.846+.535*chEdge(Z+20.147,1.661);
   }else fill=chAuditorium(P);
   vec3 result=dye*fill*direct*(1.+f*.052+g*.078);
   float kind=chFinish;
   if(kind>.5&&kind<1.5){
     // Metal catches the bounced sound-shell light and the straight
     // lines of the balcony edges, even on tiny ogees and handrails.
     vec3 r=normalize(D+vec3(g,f,.0)*.017);
     float l=.27+.673*smoothstep(-.65,.721,r.y);
     float b=chEdge(r.y-.296,.11)+chEdge(r.y+.501,.081)+.761*chEdge(r.y-.86,.096);
     float flash=chEdge(length(vec2(r.x-.42,r.z-.312)),.504);
     result=result*.251+dye*mix(fill,vec3(1.,.882,.605),.478)*(l+.237*edge+2.537*b+2.614*flash);
   }else if(kind>1.5&&kind<2.5){
     result=dye*(2.01+max(.0,dot(N,V))*1.795);
   }else if(kind>2.5&&kind<3.5){
     vec2 st=UV*1.751;
     vec2 panel=floor(st);
     float saw=min(chLines(st.x),chLines(st.y));
     float line=1.-smoothstep(.0017,.005+min(.084,fwidth(saw)),saw);
     float grain=chTap(st*62.)*.178+chTap(panel*8.72)*.117;
     vec3 R=P+D*(1.27/max(.105,D.y));
     float lamps=chGlow(vec2((abs(R.x)-9.78)*1.097,(abs(R.z+26.921)-1.412)*1.093));
     float bands=chGlow(vec2(chLines(R.x/2.71)*3.942,(R.z+25.79)*1.38));
     float street=chGlow(vec2(chLines(R.x/4.2)*2.553,(R.z+30.617)*1.41));
     result=result*(1.+grain)+(.053+.206*edge)*vec3(.98,.658,.279)*(lamps*1.279+bands*.855);
     result+=street*vec3(.153,.181,.201)*(.6+edge);
     result*=1.-line*.472;
   }else if(kind>3.5&&kind<4.5){
     float pile=.932+.104*g+.331*f+.126*chTap(UV*42.1);
     float panel=abs(chLines(UV.x*3.59)-.214)+abs(chLines(UV.y*3.59)-.254);
     float thread=chEdge(panel,.062);
     result=result*pile+vec3(.066,.019,.009)*(thread+edge*.52);
     if(chRoom==2&&abs(X-4.633)<.801&&Z<9.673&&Z> -16.657&&Y<2.41){
       float aisle=(1.-smoothstep(.435,.719,abs(X-4.633)));
       result+=vec3(.092,.016,.006)*aisle*(.747+.3*sin(Z*3.01));
     }
   }else if(kind>4.5&&kind<5.5){
     float row=floor(P.z*7.41),seed=chTap(vec2(row*41.,77.));
     vec2 boards=vec2(P.x*.332+seed*7.13,P.z*7.41);
     float cut=min(chLines(boards.x)*13.6,chLines(boards.y));
     float wire=1.-smoothstep(.0,.012+min(.196,fwidth(cut)),cut);
     vec2 saw=vec2(P.x*.47,P.z*19.8+seed*9.9);
     saw.y+=.628*chTap(saw*vec2(.273,.798));
     float grain=.919+.141*seed+.128*chTap(saw)+.104*chTap(saw*4.28)+.051*f;
     result*=grain*(1.-.221*wire);
     float foot=1.-smoothstep(2.247,3.254,length(vec2(P.x*.493,P.z-14.132)));
     vec3 R=P+D*(11.562/max(.245,D.y));
     float cloud=chGlow(vec2((abs(R.x)-5.491)*.503,(R.z-17.379)*.399));
     result+=vec3(.327,.205,.113)*cloud*(.559+edge);
     float seatA=chGlow((P.xz-vec2(3.46,13.36))*vec2(3.5,4.8));
     float seatB=chGlow((P.xz-vec2(1.433,14.717))*vec2(3.7,3.9));
     float seatC=chGlow((P.xz-vec2(-1.348,14.827))*vec2(3.71,3.628));
     float seatD=chGlow((P.xz-vec2(-3.627,13.29))*vec2(3.16,3.697));
     float stands=chGlow((P.xz-vec2(2.714,12.941))*7.81)+chGlow((P.xz-vec2(.994,13.953))*7.63);
     stands+=chGlow((P.xz-vec2(-1.016,14.038))*7.641)+chGlow((P.xz-vec2(-2.901,12.844))*7.81);
     result*=1.-foot*.071-.821*(seatA+seatB+seatC+seatD)-.672*stands;
   }else if(kind>5.5&&kind<6.5){
     result*=.89+edge*.28+f*.095;
     result+=vec3(.105,.043,.026)*edge*max(N.y,.0);
     result+=dye*(.116+.249*smoothstep(4.543,7.963,Y))*max(.0,N.y*.38+.572);
   }else if(kind>6.5){
     result*=.797+.215*N.y+.334*max(0.,dot(N,normalize(vec3(-.7,.55,-.3))));
   }
   outgoingLight=result;
 }
 `
 function lit(k,b,set,room,map){
   const key='room'+room+(map?'Canvas':'Color')
   if(set[key])return set[key]
   const {T}=k
   if(!set.grain){
     const rng=k.rng(72229),raw=new Uint8Array(128*128)
     for(let i=0;i<raw.length;i++)raw[i]=rng()*255
     const noise=new T.DataTexture(raw,128,128,T.RedFormat)
     noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter
     noise.wrapS=noise.wrapT=T.RepeatWrapping
     noise.generateMipmaps=noise.needsUpdate=true
     set.grain=noise
   }
   const inv=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
   const material=new T.MeshBasicMaterial({map:map||null,side:T.DoubleSide,vertexColors:!map})
   material.userData.noShadow=true
   material.userData.carnegie=room
   material.defines={...material.defines,TERRAIN_DEPTH:1}
   material.customProgramCacheKey=()=>map?'Stern-gilt-v1':'Stern-hall-v1'
   material.onBeforeCompile=s=>{
     s.uniforms.chInv={value:inv}
     s.uniforms.chGrain={value:set.grain}
     s.uniforms.chRoom={value:room}
     s.uniforms.chMusic=k.time||{value:0}
     s.vertexShader='uniform float chMusic;\n'+uniforms+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       mat4 chObject=chInv*modelMatrix;
       #ifdef USE_INSTANCING
         chObject=chObject*instanceMatrix;
       #endif
       chP=(chObject*vec4(position,1.)).xyz;
       chN=mat3(chObject)*normal;
       #ifdef USE_MAP
         chFinish=.0;
       #else
         chFinish=uv.x;
       #endif
       #ifndef USE_INSTANCING
         ${window.CarnegieStern?.gesture||''}
       #endif
     `)
     s.fragmentShader=uniforms+atmosphere+s.fragmentShader.replace('#include <opaque_fragment>',finishes+'\n#include <opaque_fragment>\n')
   }
   set[key]=material
   return material
 }

 // The same tools handle flat reliefs, sloped floors and long radius
 // fronts. All primitive storage is temporary; the city kit copies the
 // colored faces into two resident batches per room.
 function kit(k,b,set,room,canvas){
   const {T,group:G}=k,paint=lit(k,b,set,room),atlas=canvas?lit(k,b,set,room,canvas):null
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
       const [x,y,w,h]=tone,W=canvas.image.width,H=canvas.image.height
       i.set([x/W,1-(y+h)/H,(x+w)/W,1-(y+h)/H,(x+w)/W,1-y/H,x/W,1-y/H])
       g.userData.lastU=null;k.add(g,atlas)
     }else{
       dye(g,tone,u);k.add(g,paint)
     }
   }
   function panel(x,y,z,w,h,...args){
     const tone=Array.isArray(args[0])?args[0]:args.slice(0,4),ry=(Array.isArray(args[0])?args[1]:args[4])||0
     const a=cos(ry)*w*.5,b=sin(ry)*w*.5,c=h*.5
     F([x-a,y-c,z+b],[x+a,y-c,z-b],[x+a,y+c,z-b],[x-a,y+c,z+b],tone)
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
   return {T,paint,atlas,B,G,sphere,R,F,panel,shape,make,strip,frame,arch}
 }

 // The posters advertise the small ensemble actually on stage. The
 // concert, ornament plates and simulated reflections are original art.
 function arrivalArt(k,set){
   if(set.art)return set.art
   return set.art=k.tex(2048,1024,(c,w,h)=>{
     function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
     function label(s,x,y,n,t,w=1e4,f='Georgia'){
       c.font='bold '+n+'px '+f;c.fillStyle=t;c.textAlign='center';c.fillText(s,x,y,w)
     }
     const red='#b4172a',ink='#241e1c',white='#fff8df',gilt='#b79053',leaf='#272e29'
     const lines='M U S I C   H A L L      •      F O U N D E D   B Y   A N D R E W   C A R N E G I E'
     rect(0,0,2048,92,'#b69577')
     label(lines,1024,72,67,'#e9d3b3',1953)
     label(lines,1024,69,67,'#573a2b',1953)
     rect(0,92,2048,119,leaf)
     label('C A R N E G I E   H A L L',472,177,77,white,878)
     rect(22,187,897,6,red)
     label('Z A N K E L   H A L L',1261,176,82,white,549)
     label('W E I L L   H A L L',1793,176,79,white,446)
     for(let i=0;i<4;i++){
       const x=i*302,y=215
       c.save();c.translate(x,y);c.beginPath();c.rect(0,0,302,573);c.clip()
       rect(0,0,302,573,white)
       const tone=['#3a1420','#12323c','#4e251d','#232122'][i]
       label('CARNEGIE HALL',151,42,32,ink,270);rect(15,48,272,7,red)
       rect(0,70,302,313,tone)
       for(let j=0;j<19;j++){
         c.strokeStyle=j%3?'#dfb668':'#b88349';c.lineWidth=j%3?1.3:4.4
         c.beginPath()
         c.ellipse(71+i*31,221,49+j*2.73,93+j*6.4,.57+i*.479,0,2*PI)
         c.stroke()
       }
       c.rotate(-.37);rect(42,167,33,214,'#a6362a')
       for(let [cx,cy,a,d] of [[58,263,47,48],[58,207,33,31]]){
         c.fillStyle='#b54231';c.beginPath();c.ellipse(cx,cy,a,d,0,0,2*PI);c.fill()
       }
       rect(51,108,11,126,'#151815')
       for(let j=0;j<4;j++)rect(52+j*3,114,1.01,164,white)
       c.rotate(.37)
       label(['In concert','Chamber Music','An Evening of','Strings'][i],151,416,25,red,282)
       label(['Seventh Avenue','Seventh Avenue','Seventh Avenue','Seventh Avenue'][i],151,453,34,ink,274)
       label('Quartet',151,491,43,ink,258)
       label('STERN AUDITORIUM',151,529,17,ink,245,'Arial')
       label('RONALD O. PERELMAN STAGE',151,550,13,ink,245,'Arial')
       c.restore()
     }
     rect(1212,215,830,574,white)
     for(const [i,txt] of ['BOX OFFICE','PARQUET','FIRST TIER','WILL CALL','TICKETS'].entries()){
       const y=218+112*i
       rect(1216,y,821,107,i%2?leaf:'#44301d')
       label(txt,1626,y+79,75,white,753)
     }
     const flagX=0,flagY=793
     for(let j=0;j<13;j++)rect(flagX,flagY+17.65*j,408,17.85,j%2?'#f9f5e6':'#ac2132')
     rect(0,793,172,123.55,'#1b315e')
     for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
       c.fillStyle='#fffbf5';c.beginPath();c.arc(15+i*28+14*(j%2),801+j*13.36,3.28,0,2*PI);c.fill()
     }
     rect(412,793,408,231,'#ede9df')
     c.lineWidth=22;c.strokeStyle=red;c.beginPath();c.arc(620,907,85,.728,5.57);c.stroke()
     rect(822,795,449,224,leaf)
     label('EXIT',1047,967,165,'#ff8e45',329,'Arial')
     rect(1274,795,772,224,'#322722')
     label('CARNEGIE HALL',1658,899,87,white,722)
     rect(1301,917,723,18,red)
     label('S H O P',1657,996,55,white,578)
   })
 }
 function fabric(k,set){
   if(set.brick)return
   const {T}=k,rng=k.rng(392)
   const brick=k.tex(768,768,(c,w,h)=>{
     c.fillStyle='#aa876d';c.fillRect(0,0,w,h)
     for(let j=0;j<96;j++)for(let i=-1;i<16;i++){
       const x=i*48+24*(j%2)+rng()*.7,y=j*8
       const n=floor(rng()*19)
       c.fillStyle='rgb('+(158+n)+','+(102+n)+','+(75+n)+')'
       c.fillRect(x+.75,y+1,46.75,6.89)
       c.fillStyle='rgba(64,28,20,.42)';c.fillRect(x+.89,y+7.03,46.3,.92)
       c.fillStyle='rgba(255,227,180,.31)';c.fillRect(x+.81,y+.88,46.41,.86)
     }
     for(let j=0;j<7200;j++){
       c.fillStyle=j%2?'rgba(54,22,12,.077)':'rgba(235,195,168,.088)'
       c.fillRect(w*rng(),h*rng(),2.18+rng()*19,1+rng()*4)
     }
   })
   brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(.182,.159)
   set.brick=new T.MeshStandardMaterial({map:brick,roughness:.927})
   for(let i=0;i<2;i++){
     const pane=k.tex(256,512,(c,w,h)=>{
       const g=c.createLinearGradient(0,0,0,h)
       g.addColorStop(0,i?'#7a8695':'#60727e');g.addColorStop(.71,i?'#60727b':'#313c45');g.addColorStop(1,'#262729')
       c.fillStyle=g;c.fillRect(0,0,w,h)
       for(let j=0;j<8;j++){
         const x=rng()*w-82,y=rng()*310+39
         c.fillStyle='rgba(28,28,31,.31)';c.fillRect(x,y,69,h)
         c.fillStyle='rgba(188,188,188,.24)'
         for(let v=y+7;v<h;v+=28)for(let a=0;a<3;a++)c.fillRect(x+4+a*21,v,10,19)
       }
       if(i){
         c.fillStyle='rgba(194,177,151,.37)';c.fillRect(0,0,w,207)
         c.fillStyle='rgba(16,20,24,.69)';c.fillRect(0,205,w,5)
       }
       for(let j=0;j<5;j++){
         c.fillStyle='rgba(20,20,24,.11)';c.fillRect(7*j,0,w-14*j,19-j*3)
       }
       c.fillStyle='rgba(196,195,181,.18)';c.fillRect(242,0,8,h)
     })
     set['pane'+i]=new T.MeshBasicMaterial({map:pane})
   }
 }

 function street(k,b,lod,set){
   const {T,box:B,plane:P,group:G,rod:R,sphere:ball,phases}=k
   const near=lod===0,mid=lod<2,rich=near&&!k.eco
   const bronze=0x503a2a,carbon=0x282523,terra=0xbc8865,pink=0xc09a85,cap=0xe0ba8e,sand=0xd9b598,brown=0x8f5d46
   const stone=0x785247,fern=0x313f3c,black=0x211d1c,mill=0xd4ad78,dust=0x935f47
   const brick=()=>mid?set.brick:0x9e6c54
   if(mid)phases(function paving(){fabric(k,set)})
   if(near)phases(function posters(){
     if(!set.paper)set.paper=new T.MeshBasicMaterial({map:arrivalArt(k,set),side:T.DoubleSide})
     k.night?.poster(set.paper)
     if(!set.fiber)set.fiber=new T.MeshStandardMaterial({map:set.art,side:T.DoubleSide,roughness:.92})
     if(!set.light)set.light=new T.MeshBasicMaterial({color:0xffe5ad})
   })
   const mesh=n=>{
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3))
     g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
     if(n===4)g.setIndex([0,1,2,0,2,3])
     return g
   }
   const tri=mesh(3),quad=mesh(4)
   function F(a,b,c,d,t,uv){
     const g=d?quad:tri,p=g.attributes.position.array
     p.set(a);p.set(b,3);p.set(c,6)
     if(d)p.set(d,9)
     if(uv)g.attributes.uv.array.set(uv)
     g.computeVertexNormals()
     k.add(g,t)
   }
   function panel(x,y,z,w,h,u,v,U,V){
     const a=x-w*.5,d=x+w*.5,e=y-h*.5,f=y+h*.5
     F([a,e,z],[d,e,z],[d,f,z],[a,f,z],set.paper,
       [u/2048,1-(v+V)/1024,(u+U)/2048,1-(v+V)/1024,(u+U)/2048,1-v/1024,u/2048,1-v/1024])
   }
   function arch(x,y,z,r,R,h,d,t,blind=false,n=14){
     for(let j=0;j<n;j++){
       const a=j*PI/n,b=(j+1)*PI/n
       const A=[x+r*cos(a),y+h*sin(a),z],D=[x+r*cos(b),y+h*sin(b),z]
       const C=[x+R*cos(b),y+(h+R-r)*sin(b),z],E=[x+R*cos(a),y+(h+R-r)*sin(a),z]
       if(blind)F([x,y,z-.002],A,D,null,blind)
       if(R>r){
         F(A,E,C,D,j%5?t:d===.01?t:terra)
         if(d){
           F(A,D,[D[0],D[1],z-d],[A[0],A[1],z-d],t)
           F(C,E,[E[0],E[1],z-d],[C[0],C[1],z-d],t)
         }
       }
     }
   }
   function windowBay(x,y,z,w,h,arched=true,blind=false,k0=0){
     if(!mid){B(x,y,z+.046,w,h,.075,blind?brown:0x363b3a);return}
     const base=y-h*.5,top=y+h*.5,r=w*.5
     B(x,y,z+.047,w+.154,h+.11,.061,brown)
     B(x,y,z+.092,w,h,.052,blind?terra:carbon)
     if(!blind){
       P(x,y,z+.123,w-.094,h-.067,set['pane'+(k0%2?1:0)])
       if(near){
         B(x,y-.149,z+.155,w+.011,.069,.074,bronze)
         B(x,y,z+.169,.054,h,.069,bronze)
       }
     }
     for(const s of S)B(x+s*(r+.091),y,z+.111,.142,h+.043,.202,terra)
     B(x,base-.113,z+.181,w+.41,.184,.374,cap)
     if(arched){
       arch(x,top,z+.191,r,r+.22,r,.216,terra,blind?dust:0x363638,near?12:7)
       if(near){
         arch(x,top,z+.228,r+.034,r+.096,r+.034,.024,sand)
         B(x,top,z+.199,w+.641,.098,.219,sand)
         if(!blind)B(x,top+.24*r,z+.223,.053,.512*r,.067,bronze)
         B(x,top+r+.127,z+.242,.16,.233,.122,cap)
       }
     }else B(x,top+.078,z+.185,w+.462,.136,.382,terra)
   }
   function band(x,z,w,y,h,d,t,teeth=false){
     B(x,y,z+d*.5-.021,w,h,d,t)
     if(mid){
       B(x,y+.5*h+.038,z+.5*d,w+.155,.076,d+.124,cap)
       B(x,y-.5*h-.037,z+.5*d-.058,w+.06,.067,max(.07,d-.062),brown)
     }
     if(near&&teeth){
       const n=round(w/.499)
       for(let j=0;j<n;j++){
         const a=x+w*((j+.5)/n-.5)
         B(a,y-h*.5-.178,z+d*.383,.212,.247,d*.792,terra)
         if(rich)B(a,y-h*.5-.261,z+d*.644,.196,.111,d*.534,sand)
       }
     }
   }
   function baseWalls(){
     // A hollow envelope. The 13-storey south wing and the 16-storey
     // east wing both grow through the original eight-storey mass.
     B(0,15.28,30.328,45.749,33.69,.624,brick())
     B(22.526,15.241,-.327,.637,33.622,60.543,brick())
     B(edge+.318,15.264,-.082,.636,33.682,61.281,brick())
     B(0,18.479,front+.317,45.751,27.289,.634,brick())
     for(const s of S)B(s*16.697,1.667,front+.338,12.377,6.336,.65,brick())
     B(0,30.263,-.032,45.434,3.695,60.886,0x684f44)
     B(0,32.161,-.152,45.563,.184,60.961,0x514c45)
     B(0,-1.238,0,45.61,.522,61.193,stone)
     if(!near)B(0,2.126,front+.133,21.207,5.139,.267,0x282323)
     B(18.917,43.644,front+10.106,7.898,22.944,20.212,brick())
     B(0,39.131,26.468,45.667,14.208,8.319,brick())
     for(let [x,z,w,d,h] of [[18.917,front+10.106,7.898,20.212,55.116],[0,26.468,45.667,8.319,46.235]]){
       B(x,h+.077,z,w+.68,.281,d+.836,dust)
       B(x,h+.247,z,w+.35,.097,d+.581,0x47453e)
       B(x,h+1.713,z, min(6.025,w-.75),3.002,min(5.76,d-.52),dust)
       B(x,h+3.299,z,min(6.135,w-.71),.229,min(5.92,d-.472),0x58483e)
     }
     if(mid){
       for(const s of S){
         B(s*21.94,32.558,-3.364,.278,.617,53.656,0x755d4e)
         B(0,32.566,s*29.69,44.114,.607,.26,0x755d4e)
       }
       for(let j=0;j<4;j++)for(const s of S){
         const x=s*(8.13+j*2.63)
         B(x,32.924,2.364,1.927,1.36,12.53,0x6d6761)
         for(let i=0;i<5;i++){
           const z=-2.491+i*2.431
           B(x,33.719,z,1.722,.217,1.991,0x474a47)
           R(x,33.82,z,x,34.011,z,.638,0x292d2b,12)
         }
         if(near)for(let n=0;n<4;n++)B(x-1.634+.091*n,32.423,3.356,.057,.12,18.77,0xb6aea3)
       }
     }
   }
   function highFront(x,z,w,start,h,rows,cols){
     const dx=w/cols,dy=(h-start)/rows
     if(!mid){
       for(let i=0;i<cols;i++)B(x-w*.5+dx*(i+.5),(start+h)*.5,z+.052,dx*.485,h-start-.621,.074,0x544e48)
     }else{
       for(let i=0;i<cols;i++){
         const a=x-w*.5+dx*(i+.5)
         for(let j=0;j<rows;j++){
           const y=start+(j+.472)*dy
           const ww=dx*.481,hh=dy*.644
           B(a,y,z+.046,ww+.155,hh+.153,.083,0x7d5344)
           P(a,y,z+.113,ww,hh,set['pane'+((i+j)%2)])
           if(near){
             B(a,y,z+.141,.065,hh+.013,.077,bronze)
             B(a,y-.099,z+.155,ww+.041,.047,.091,bronze)
             B(a,y-hh*.5-.097,z+.192,ww+.321,.124,.333,sand)
             if(j+1===rows)B(a,y+hh*.5+.174,z+.174,ww+.407,.188,.341,pink)
           }
         }
       }
     }
     band(x,z,w,h-.268,.33,.489,brown,near)
     if(mid)band(x,z,w,h-dy*2,.159,.281,terra)
   }

   function cornices(w){
     for(let [y,h,d,c,bracket] of [[.017,1.457,.088,stone],[3.979,.219,.162,pink],[5.939,.263,.23,dust],
         [8.663,.392,.471,sand,true],[11.592,.192,.288,terra],[14.871,.237,.269,terra],[19.149,.387,.426,sand],
         [22.516,.194,.201,terra],[25.163,.582,.72,dust,true],[26.479,.296,.268,terra],[31.806,.369,.599,brown,true]]){
       const split=y<6.648&&w<49.7
       if(!split)band(0,0,w,y,h,d,c,bracket)
       else for(const s of S)band(s*(w+21.42)/4,0,(w-21.42)*.5,y,h,d,c,bracket)
     }
   }
   function loggia(){
     cornices(45.661)
     for(let i=-2;i<=2;i++){
       const x=4.2*i
       for(const s of S){
         const a=x+s*.756
         windowBay(a,13.173,.015,1.128,2.37,false,false,i+s)
         windowBay(a,16.017,.015,1.113,1.783,false,false,i)
         if(mid)B(a,14.691,.293,1.173,.233,.172,brown)
       }
       arch(x,17.193,.326,1.549,1.96,1.473,.289,terra,0x2f3132,near?22:8)
       if(near){
         arch(x,17.193,.381,1.631,1.674,1.562,.045,sand)
         arch(x,17.193,.412,1.732,1.794,1.649,.058,cap)
         B(x,17.147,.268,3.572,.194,.472,terra)
         B(x,17.891,.372,.093,1.391,.107,bronze)
         B(x,18.927,.418,.239,.309,.153,sand)
       }
       B(x,14.471,.277,.311,5.114,.31,sand)
       if(near){
         B(x,10.194,.337,3.773,1.214,.226,carbon)
         for(let j=-7;j<=7;j++)B(x+j*.246,10.209,.508,.087,1.139,.121,terra)
       }
       B(x,9.678,.431,4.177,.124,.438,cap)
       for(let j of S)windowBay(x+j*.693,21.176,0,.929,1.935,false,false,i)
     }
     for(let j=0;j<6;j++){
       const x=4.2*(j-2.5)
       B(x,14.878,.197,.851,8.317,.364,brick())
       B(x,17.327,.321,1.024,.578,.382,sand)
       B(x,11.448,.357,.973,.419,.472,terra)
       B(x,10.323,.426,.894,1.166,.478,terra)
       if(near)for(let i=-2;i<=2;i++){
         B(x+i*.167,17.307,.581,.116,.415,.194,brown,0,.148)
         ball(x+i*.163,17.433,.641,.074,.069,.058,cap)
       }
     }
     band(0,.463,21.802,10.914,.247,.426,cap)
     band(0,.15,21.872,9.183,.421,.833,dust,true)
     for(let [x,w] of [[-12.934,3.777],[13.977,6.112],[19.592,5.073]]){
       const n=w<4?2:3
       for(let j=0;j<n;j++){
         const u=x+w*((j+.5)/n-.5)
         windowBay(u,11.887,0,1.049,1.83,true,false,j)
         windowBay(u,21.043,0,1.068,2.288,true,false,j+1)
       }
       if(mid){
         B(x,15.883,.094,w-.288,1.395,.179,dust)
         B(x,15.882,.189,w-.666,1.033,.078,brick())
       }
     }
     for(let g=0;g<5;g++){
       const x=-12.748+g*7.504
       for(let i=-1;i<=1;i++)windowBay(x+i*1.837,28.563,0,1.509,3.288,true,false,g)
       if(mid)B(x+3.182,28.934,.083,.581,5.251,.142,terra)
     }
     highFront(-18.917,.013,7.882,9.276,55.116,13,3)
   }
   function streetDoors(x,v,marquee=0,n=2){
     const h=3.266,w=n*1.261
     B(x,1.527,.164,w+.492,4.521,.289,dust)
     B(x,1.739,.348,w+.114,h+.328,.287,carbon)
     for(let j=0;j<n;j++){
       const a=x+w*((j+.5)/n-.5)
       B(a,1.836,.511,1.235,h,.092,bronze)
       if(mid)P(a,2.023,.572,1.111,h-.571,set.pane1)
       if(near){
         B(a,1.305,.606,1.134,.093,.089,bronze)
         B(a-.467,1.432,.665,.04,.647,.084,mill)
         B(a,.401,.594,1.188,.42,.071,dust)
       }
     }
     arch(x,3.661,.584,w*.51,w*.51+.283,w*.471,.491,terra,0x322e2d)
     if(near){
       B(x,3.704,.542,w+.922,.172,.422,sand)
       for(let j=0;j<5;j++){
         const a=(j+1)*PI/6
         R(x,3.759,.598,x+cos(a)*w*.494,3.715+sin(a)*w*.436,.598,.026,dust)
       }
       if(marquee){
         B(x,3.779,1.359,w+1.335,.259,2.741,fern)
         k.night?.canopy(x,3.52,1.394,w+1.1,2.566,0xffdea4,.733)
         B(x,3.918,2.618,w+1.378,.531,.254,bronze)
         panel(x,3.921,2.758,w+1.194,.489,...(marquee===1?[969,93,581,115]:[1561,93,471,115]))
         for(const s of S){
           R(x+s*w*.431,3.919,2.582,x+s*w*.468,5.681,.249,.023,carbon)
           for(let j=0;j<4;j++)B(x+s*w*.309,3.631,.598+j*.548,.183,.048,.327,set.light)
         }
       }else{
         ball(x,4.173,.747,.196,.281,.193,set.light)
         k.night?.light(x,4.173,.92,0xffdda2,.786,'globe')
         B(x,4.486,.656,.375,.123,.436,bronze)
       }
     }
   }
   function seventh(){
     cornices(61.163)
     for(let x of [-25.688,-17.842,-9.996,-2.151,5.695,13.54,21.385,27.373]){
       const w=x>24?5.661:7.413
       if(mid){
         B(x,7.336,.059,w-.689,1.973,.106,terra)
         B(x,7.336,.123,w-1.128,1.544,.038,brick())
         B(x,23.707,.111,w-.831,1.409,.109,dust)
         B(x,23.704,.176,w-1.366,.962,.086,brick())
       }
       for(let i=-1;i<=1;i++){
         const a=x+i*(x>24?1.45:1.897)
         windowBay(a,28.597,0,x>24?1.081:1.522,3.337,true,false,i+x)
       }
     }
     for(let x of [-26.495,-24.721,-22.947,16.148,17.922,19.696]){
       windowBay(x,11.893,0,1.016,1.963,true,true)
       windowBay(x,21.127,0,1.008,2.213,true,x<0)
     }
     for(let j=0;j<5;j++){
       const x=-14.847+5.972*j
       B(x,12.673,.093,4.615,4.017,.175,terra)
       B(x,12.753,.189,4.133,3.533,.111,brick())
       arch(x,15.121,.257,1.817,2.219,1.717,.195,terra,brown)
       if(mid)arch(x,15.121,.333,1.711,1.809,1.603,.124,sand)
       B(x,15.117,.306,4.777,.166,.431,sand)
     }
     const doors=[-26.83,-17.406,-11.223,-5.038,1.148,7.332,13.517]
     for(const x of doors)streetDoors(x,0)
     highFront(26.471,.021,8.046,6.619,46.118,12,3)
     streetDoors(24.771,0,1,3)
     streetDoors(28.631,0,0,1)
     if(mid){
       // Steel emergency stairs above the Seventh Avenue exits.
       for(let j=0;j<2;j++){
         const x=j?4.804:-9.065,y=j?12.752:17.859,d=j?15.393:11.419
         B(x,y,.984,d,.234,1.687,stone)
         B(x,y+.959,1.795,d,.075,.065,bronze)
         if(near){
           const n=round(d/.259)
           for(let i=0;i<n;i++)B(x+d*((i+.5)/n-.5),y+.538,1.795,.035,.885,.038,bronze)
           for(let i=0;i<d;i+=1.88)R(x-d*.5+i,y-.907,.117,x-d*.5+i,y-.067,1.746,.058,bronze)
         }
       }
       for(let j=0;j<2;j++){
         const x=j?-3.139:-15.627,y=j?17.84:22.978
         for(let a of [.369,1.74]){
           R(x,y,a,x+6.572,y-5.129,a,.104,brown,5)
           R(x,y+.937,a,x+6.572,y-4.192,a,.045,bronze)
         }
         if(near)for(let i=0;i<28;i++){
           B(x+i*.235,y-i*.183,1.055,.251,.117,1.46,brown)
           B(x+i*.235,y-i*.183+.463,1.74,.034,.944,.041,bronze)
         }
       }
       B(-16.448,21.278,.174,1.599,3.372,.269,bronze)
     }
   }

   function blade(x){
     const y=4.811
     B(x,y-.176,1.897,4.088,.361,3.735,fern)
     B(x,y-.349,1.897,4.025,.112,3.766,black)
     B(x,y+.044,1.897,4.185,.087,3.884,0x46544e)
     if(!near)return
     k.night?.canopy(x,y-.622,1.857,3.994,3.557,0xffd29b,.936)
     for(const s of S){
       B(x+s*2.009,y-.277,1.922,.103,.429,3.624,carbon)
       B(x+s*1.643,y-.393,1.924,.154,.09,3.328,dust)
       R(x+s*1.764,y+.097,3.217,x+s*1.769,6.592,.15,.028,bronze)
       R(x+s*1.764,y+.097,3.217,x+s*1.764,y+.198,3.217,.063,bronze)
       for(let j=0;j<12;j++){
         const z=.405+j*.278
         B(x+s*2.072,y-.224,z,.047,.317,.161,set.light)
         if(rich)B(x+s*2.079,y-.373,z,.061,.043,.224,bronze)
       }
     }
     for(let i=0;i<14;i++){
       const u=x+(i-6.5)*.285
       B(u,y-.223,3.786,.201,.438,.083,bronze)
       B(u,y-.239,3.844,.162,.333,.066,set.light)
       B(u,y-.462,3.803,.219,.056,.183,fern)
       if(rich){
         B(u,y-.239,3.887,.023,.341,.038,0xfff6dd)
         B(u,y-.533,3.819,.089,.093,.094,bronze)
       }
     }
     for(let i=-1;i<=1;i++){
       B(x+i*1.063,y-.422,1.791,.061,.061,3.439,fern)
       for(let j=0;j<3;j++){
         const z=.591+j*1.107
         B(x+i*1.054,y-.469,z,.577,.088,.603,bronze)
         B(x+i*1.054,y-.524,z,.517,.024,.557,set.light)
         if(rich)for(const s of S)B(x+i*1.054+s*.117,y-.549,z,.014,.022,.578,dust)
       }
     }
   }
   function banner(x,i){
     const ax=x,ay=9.623,az=.904,X=x-.373,Y=14.038,Z=5.257
     R(ax,ay,az,X,Y,Z,.046,fern)
     ball(X,Y,Z,.097,.144,.097,mill)
     B(ax,ay,az,.437,.464,.451,dust)
     if(!near)return
     const u=i===0?0:412
     const at=(t,v)=>{
       const a=t*7.76+v*3.21+i*2,u=1.-t*.364
       return [X+.139*t+.436*sin(a)*v+v*(.117+.811*t),
          Y-.182-1.74*t-v*(3.592-.944*t)-.183*v*sin(7.149*t),
          Z-.158-t*1.722+v*u*(.528+.375*cos(a))]
     }
     const n=rich?24:14,m=rich?10:5
     const U=t=>(u+.87+t*404.8)/2048,V=v=>1-(794+v*228)/1024
     for(let a=0;a<n;a++)for(let j=0;j<m;j++){
       const t=a/n,d=(a+1)/n,v=j/m,f=(j+1)/m
       F(at(t,v),at(d,v),at(d,f),at(t,f),set.fiber,[U(t),V(v),U(d),V(v),U(d),V(f),U(t),V(f)])
     }
   }
   function canopy(){
     for(let i=0;i<6;i++){
       const x=(i-2.5)*4.2
       B(x,2.004,.199,1.584,5.561,.541,pink)
       B(x,.424,.313,1.691,.867,.529,stone)
       B(x,.967,.324,1.632,.238,.487,sand)
       B(x,3.42,.287,1.637,1.845,.442,pink)
       B(x,4.388,.322,1.721,.208,.538,sand)
       B(x,5.18,.136,1.531,1.573,.369,terra)
       if(near){
         B(x,1.914,.477,1.27,1.197,.09,brown)
         B(x,1.914,.557,1.148,1.097,.08,sand)
         for(const s of S){
           const a=x+s*.621
           R(a,1.176,.523,a,4.424,.523,.137,pink,10)
           for(let [h,r] of [[1.198,.187],[1.294,.164],[4.313,.192],[4.208,.164]])
             R(a,h-.044,.523,a,h+.044,.523,r,terra,10)
         }
         if(i===1||i===4){
           B(x,2.722,.733,1.022,1.927,.315,fern)
           B(x,2.718,.903,.94,1.864,.095,mill)
           B(x,2.716,.964,.894,1.789,.07,carbon)
           panel(x,2.723,1.011,.822,1.637,i===1?1:303,217,298,568)
         }else{
           B(x,1.912,.619,.65,.236,.071,bronze)
           B(x,1.914,.676,.539,.139,.047,stone)
         }
       }
     }
     for(let i=-2;i<=2;i++){
       const x=i*4.2
       blade(x)
       arch(x,5.937,.331,1.613,2.021,1.584,.292,sand,0x3a3a34,near?22:9)
       B(x,5.233,.183,2.599,1.299,.289,carbon)
       if(near){
         arch(x,5.937,.39,1.689,1.785,1.659,.061,cap)
         arch(x,5.937,.382,1.838,1.919,1.804,.056,terra)
         B(x,7.727,.423,.232,.472,.199,pink)
         for(let j=-4;j<=4;j++){
           const h=1.56*sqrt(1-(j/4.711)**2)
           B(x+j*.333,5.922+h*.5,.39,.029,h,.049,bronze)
         }
         if(abs(i)===2){
           for(const s of S){
             B(x+s*.637,2.017,.082,1.266,3.662,.159,bronze)
             P(x+s*.627,2.183,.174,1.132,2.937,set.pane0)
             B(x+s*.652,1.367,.207,1.173,.113,.113,mill)
             B(x+s*.137,1.587,.271,.053,.981,.086,mill)
           }
         }
         for(const s of S){
           B(x+s*1.177,2.49,.048,.228,4.445,.312,bronze)
           B(x+s*1.179,2.24,.223,.143,3.779,.069,mill)
         }
         B(x,3.682,.069,2.567,.681,.306,bronze)
         P(x,3.686,.233,2.211,.46,set.pane1)
         B(x,4.172,.075,2.472,.424,.164,carbon)
       }
     }
     B(0,5.894,.498,22.559,.722,.624,cap)
     B(0,6.293,.473,22.461,.118,.738,pink)
     B(0,5.479,.351,22.664,.121,.834,terra)
     if(near)panel(0,5.897,.824,20.846,.586,0,1,2047,89)
     for(let j=-1;j<=1;j++)banner(j*6.674,j)
   }
   function shopfront(){
     streetDoors(-19.121,0,2,3)
     streetDoors(21.081,0,0,1)
     for(const x of [-13.617,13.558,17.584]){
       B(x,1.959,.188,2.969,3.281,.26,brown)
       B(x,1.974,.313,2.757,3.048,.267,bronze)
       if(mid)P(x,1.995,.457,2.572,2.859,set.pane1)
       if(!near)continue
       B(x,2.327,.493,1.365,2.514,.113,carbon)
       panel(x,2.305,.565,1.197,2.279,x<0?909:x<15?606:1,217,298,568)
       B(x,.766,.534,2.793,.561,.244,stone)
       B(x,3.736,.493,2.943,.153,.773,sand)
       for(const s of S)B(x+s*.946,1.996,.48,.064,3.118,.094,bronze)
     }
     if(near)panel(17.533,4.537,.281,3.747,.997,1277,796,766,224)
   }
   phases(baseWalls)
   G(0,0,front,PI,()=>phases(loggia,canopy,shopfront))
   G(edge,0,-.047,-Q,()=>phases(seventh))
   G(0,0,30.645,0,()=>phases(function dressingRooms(){
     highFront(0,0,45.624,5.547,46.08,12,15)
     for(let j=-3;j<=3;j++)streetDoors(j*6.669,0,0,j%2?2:3)
   }))
   G(14.963,0,front+10.103,-Q,()=>phases(function studioSide(){
     highFront(0,0,20.012,32.389,55.042,7,6)
   }))
   G(0,0,22.296,PI,()=>phases(function studioRear(){
     highFront(0,0,45.349,32.536,46.095,4,11)
   }))
 }

 function lobby(k,b,set,site){
   const {B,R,G,F,sphere,panel,arch,frame}=kit(k,b,set,1,arrivalArt(k,set)),phases=k.phases
   const cream=0xecd9ba,ivory=0xffefce,marble=0xddc2ac,rose=0xa86d48,granite=0x403637
   const peach=0xd6a885,onyx=0x231f1c,bronze=0x86562e,gold=0xe5b679,steel=0x6b6057
   const velvet=0x89242b,dark=0x42271b,milk=0xffcf82,ruby=0xa4222a,glass=0x4d4943
   const rich=!k.eco
   function entablature(x,y,z,w,d){
     for(let [dy,t,f,c,u] of [[.067,.131,.04,marble,0],[.166,.069,.072,gold,1],[.258,.111,.072,cream,0],
        [.343,.084,.147,marble,0],[.417,.063,.194,ivory,0],[.486,.073,.253,bronze,1]]){
       B(x,y+dy,z,w+f,t,d+f*.73,c,u)
     }
   }
   function pier(x,z){
     B(x,1.298,z,1.074,1.728,1.121,rose,3)
     B(x,.526,z,1.151,.196,1.215,onyx,3)
     B(x,2.088,z,1.212,.199,1.257,granite,3)
     B(x,2.264,z,1.222,.123,1.292,marble)
     B(x,2.372,z,1.159,.098,1.183,gold,1)
     B(x,4.213,z,.915,3.619,.987,marble)
     for(const s of S){
       B(x+s*.543,4.231,z,.23,3.622,1.147,cream)
       B(x+s*.469,4.217,z,.03,3.571,1.259,steel)
       B(x+s*.522,6.062,z,.359,.226,1.229,peach)
       B(x+s*.522,2.63,z,.313,.169,1.234,ivory)
       for(let j=-1;j<=1;j++){
         const a=x+s*.537+.104*j
         B(a,5.758,z,.061,.433,1.273,gold,1)
         if(rich)for(const d of S){
           sphere(a,5.938,z+.603*d,.087,.182,.074,cream,0,.0,.311*d,.281*j)
           sphere(a,6.069,z+.629*d,.066,.091,.071,gold,1)
         }
       }
     }
     entablature(x,6.159,z,1.253,1.204)
     B(x,7.447,z,1.088,1.764,1.151,cream)
   }
   function globe(x,y,z,n=4){
     // Mackintosh-style bronzed square lattice, bell gallery and globes.
     B(x,y+.056,z,.44,.091,.436,onyx,3)
     B(x,y+.159,z,.364,.135,.373,bronze,1)
     B(x,y+.243,z,.311,.056,.314,gold,1)
     for(const d of S)for(const a of S){
       B(x+a*.124,y+1.032,z+d*.124,.047,1.641,.051,bronze,1)
     }
     for(let j=0;j<7;j++){
       const h=y+.362+j*.218
       for(const a of S){
         B(x,y+.362+j*.218,z+a*.121,.212,.052,.061,bronze,1)
         B(x+a*.121,h,z,.056,.058,.222,bronze,1)
       }
     }
     for(let j=0;j<=n;j++){
       const a=2*PI*j/n,r=j===n?0:.246,u=x+cos(a)*r,v=z+sin(a)*r,h=y+(r?1.863:2.146)
       B(u,h-.145,v,.154,.324,.156,bronze,1)
       B(u,h-.027,v,.223,.082,.21,gold,1)
       R(u,h,v,u,h+.082,v,.101,bronze,1,8,.127)
       sphere(u,h+.189,v,.148,.171,.148,milk,2)
       R(u,h+.349,v,u,h+.384,v,.084,gold,1)
     }
   }
   function ticket(x,i){
     const z=-25.718
     B(x,1.822,z,1.758,2.558,.152,cream)
     B(x,1.976,z-.118,1.392,1.441,.216,bronze,1)
     B(x,1.968,z-.242,1.258,1.308,.069,0x251914)
     B(x,1.97,z-.298,1.208,1.272,.047,glass)
     B(x,2.477,z-.326,1.146,.176,.037,ivory,2)
     B(x,2.018,z-.339,.038,1.252,.051,bronze,1)
     B(x,1.458,z-.359,.369,.119,.049,dark)
     B(x,1.383,z-.413,1.894,.061,.622,granite,3)
     B(x,1.328,z-.408,1.871,.039,.674,gold,1)
     for(const s of S){
       B(x+s*.586,1.118,z-.312,.063,.389,.189,bronze,1)
       B(x+s*.586,1.194,z-.432,.054,.367,.062,gold,1,0,-.722)
     }
     panel(x,2.988,z-.161,1.297,.194,1217,220+(i?3:4)*112,817,103,PI)
   }
   function vestibule(){
     B(0,H-.143,-27.964,21.164,.286,5.746,rose,3)
     for(let x of [-9.657,-3.041,3.041,9.657]){
       B(x,H+.004,-28.036,.288,.008,5.374,granite,3)
       for(const s of S)B(x+s*.186,H+.008,-28.036,.039,.009,5.371,onyx,3)
     }
     for(let z of [-29.608,-26.217]){
       B(0,H+.014,z,20.443,.01,.185,onyx,3)
       for(const s of S)B(0,H+.012,z+s*.128,20.121,.007,.033,gold,1)
     }
     for(let j=-9;j<9;j++){
       const x=j*1.098,X=(j+1)*1.098
       F([x,H,front],[X,H,front],[X,site.apron(X),ramp],[x,site.apron(x),ramp],0xab9483,3)
       B(X,H+.013,front+.192,.038,.022,.404,bronze,1)
     }
     for(let i=-1;i<=1;i++){
       const x=i*4.2
       B(x,H+.016,-30.198,2.014,.019,.92,onyx,3)
       for(const s of S){
         const u=x+1.049*s
         B(u,1.847,-30.029,.116,2.823,1.056,bronze,1)
         B(u,1.871,-30.031,.142,2.392,.867,glass)
         B(u,2.496,-30.026,.164,.044,.945,gold,1)
         B(u,1.281,-30.015,.187,.104,.964,gold,1)
         R(u-s*.116,1.162,-29.711,u-s*.116,1.968,-29.711,.026,gold,1)
         B(u,1.989,-30.608,.189,3.132,.257,bronze,1)
       }
       B(x,3.362,-30.432,2.383,.178,.486,gold,1)
       B(x,4.227,-30.514,2.571,1.675,.164,glass)
       B(x,4.749,-30.401,2.793,.216,.176,gold,1)
       for(let j=-3;j<=3;j++)B(x+j*.334,4.101,-30.41,.043,1.294,.132,bronze,1)
       panel(x,3.972,-30.338,1.567,.195,1219,220,809,102)
     }
     for(const s of S){
       B(s*8.124,2.817,-30.265,3.527,4.888,.209,cream)
       B(s*8.236,2.163,-30.087,1.546,2.809,.159,bronze,1)
       panel(s*8.236,2.164,-29.988,1.431,2.666,302*(s>0?2:3)+1,218,299,568)
       B(s*7.758,.61,-30.018,2.938,.315,.369,granite,3)
       for(let x of [2.079,6.331]){
         B(x*s,2.638,-30.367,1.612,4.408,.404,marble)
         B(x*s,1.187,-30.133,1.721,1.514,.235,rose,3)
         B(x*s,2.033,-30.087,1.846,.183,.281,granite,3)
       }
     }
     B(0,6.393,-30.332,21.172,3.149,.296,cream)
     B(0,3.742,-25.375,21.489,6.869,.512,peach)
     B(0,.573,-25.686,21.169,.31,.174,onyx,3)
     B(0,5.838,-25.635,21.348,3.648,.073,cream)
     for(let i=-1;i<=1;i++){
       const x=i*6.086
       if(!i){
         ticket(-1.204,0);ticket(1.204,1)
       }else{
         B(x,2.203,-25.742,1.563,2.722,.177,bronze,1)
         panel(x,2.217,-25.865,1.382,2.513,302*(i<0?0:1)+2,219,298,567,PI)
         for(const s of S)ticket(x+s*1.644,i*s<0?0:1)
       }
       B(x,4.447,-25.949,4.887,1.481,.677,bronze,1)
       B(x,4.446,-26.348,4.654,1.289,.201,milk,2)
       for(let j=-6;j<=6;j++){
         B(x+j*.367,4.442,-26.481,.063,1.526,.119,bronze,1)
         B(x+j*.367,3.651,-26.43,.13,.233,.168,gold,1)
       }
       for(let j=-1;j<=1;j++)B(x,4.447+j*.341,-26.495,4.791,.028,.085,bronze,1)
       for(const s of S)B(x,4.442+s*.719,-26.411,4.943,.076,.294,gold,1)
       arch(x,5.362,-26.471,2.341,2.473,1.64,-.857,cream)
       arch(x,5.362,-26.514,2.398,2.432,1.689,-.033,gold,1)
     }
     for(const s of S){
       pier(s*3.04,-27.711)
       B(s*3.04,3.497,-26.428,.882,6.204,1.601,marble)
       B(s*3.04,1.261,-26.448,1.021,1.682,1.636,rose,3)
       for(let u of [1.817,2.096])B(s*3.04,u,-26.471,1.063,.085,1.672,gold,1)
       B(s*9.155,3.378,-25.904,1.063,6.138,.515,cream)
       entablature(s*9.155,6.123,-25.948,1.124,.673)
       for(let z of [-28.336,-25.607])globe(s*9.97,H,z)
     }
   }

   function ceiling(){
     // A three-bay cream and peach barrel. Brass coffers follow the
     // actual extrados rather than a set of overlapping facade cards.
     const n=24
     for(let j=0;j<n;j++){
       const a=j*PI/n,h=(j+1)*PI/n
       const at=(x,t,r=0)=>[x,5.462+sin(t)*(2.505-r),-27.856+cos(t)*(2.643-r)]
       F(at(-10.598,a),at(10.598,a),at(10.598,h),at(-10.598,h),j%6?cream:ivory)
       for(const s of S){
         const x=s*10.396
         F([x,5.418,-27.856],at(x,a),at(x,h),null,peach)
       }
       for(let x of [-9.238,-3.046,3.046,9.238]){
         F(at(x-.231,a,.154),at(x+.231,a,.154),at(x+.231,h,.154),at(x-.231,h,.154),marble)
         for(const s of S){
           const x1=x+s*.229,x2=x+s*.259
           F(at(x1,a),at(x1,h),at(x1,h,.148),at(x1,a,.148),peach)
           F(at(x2,a,.021),at(x2+s*.049,a,.033),at(x2+s*.049,h,.033),at(x2,h,.021),gold,1)
         }
       }
     }
     for(let z of [-30.127,-25.566])entablature(0,5.036,z,20.68,.248)
     for(let i=-1;i<=1;i++){
       const x=i*6.063,z=-27.924
       R(x,7.933,z,x,6.863,z,.048,bronze,1)
       R(x,7.859,z,x,7.744,z,.322,gold,1,14,.171)
       R(x,6.956,z,x,6.594,z,.442,bronze,1,12,.537)
       R(x,6.757,z,x,6.283,z,.286,ivory,2,12,.188)
       for(let j=0;j<12;j++){
         const a=j*PI/6,X=x+cos(a)*.788,Z=z+sin(a)*.788
         R(x,6.864,z,X,6.473,Z,.031,bronze,1,5)
         R(X,6.462,Z,X,6.218-(j%2)*.17,Z,.098,ivory,2,8,.074)
         R(X,6.49,Z,X,6.45,Z,.137,gold,1,7)
         if(rich)R(X,6.343,Z,X,6.169-(j%2)*.17,Z,.023,gold,1)
       }
     }
   }
   function railing(A,E,n){
     const at=(t,h)=>[A[0]+(E[0]-A[0])*t,A[1]+(E[1]-A[1])*t+h,A[2]+(E[2]-A[2])*t]
     R(...at(-.016,1.044),...at(1.028,1.044),.054,gold,1,10)
     R(...at(-.009,.897),...at(1.017,.897),.021,bronze,1)
     for(let j=0;j<=n;j++){
       const t=j/n
       R(...at(t,-.044),...at(t,1.041),.028,bronze,1)
       R(...at(t,.043),...at(t,.079),.079,gold,1)
     }
   }
   function stairsToParquet(s){
     const x=10.58*s,z=-26.936
     B(10.54*s,2.989,-29.502,.281,6.041,2.075,marble)
     B(10.44*s,1.196,-29.511,.314,1.671,2.033,rose,3)
     B(10.47*s,2.073,-29.523,.312,.131,2.144,onyx,3)
     for(let d of S){
       B(s*10.541,3.263,z+d*1.611,.495,5.819,.244,cream)
       B(s*10.529,4.912,z+d*1.606,.631,.206,.317,marble)
     }
     G(s*10.252,0,z,-s*Q,()=>{
       arch(0,4.903,.161,1.451,1.662,1.038,.752,cream)
       arch(0,4.903,.214,1.488,1.54,1.077,.089,gold,1)
     })
     for(let i=0;i<10;i++){
       const y=H+.18*(i+1),X=x+.332*(i+.5)*s
       B(X,y-.096,z,.33,.192,3.053,granite,3)
       B(X-.169*s,y-.063,z,.041,.12,3.039,onyx,3)
       B(X-.157*s,y+.005,z,.029,.011,3.042,gold,1)
     }
     for(let d of [-1.419,0,1.419])railing([s*10.639,H+.187,z+d],[s*13.862,deck+.021,z+d],4)
     B(s*12.811,3.098,-28.538,4.773,6.004,.188,cream)
     B(s*12.259,3.209,-25.305,3.393,5.947,.191,marble)
     B(s*14.672,deck-.118,-26.859,1.538,.236,3.434,rose,3)
     B(s*15.396,4.308,-26.911,.147,4.434,3.451,peach)
     B(s*12.953,6.391,z,5.078,.197,3.547,cream)
     for(let x of [11.677,13.827]){
       R(x*s,6.291,z,x*s,6.222,z,.19,gold,1)
       R(x*s,6.217,z,x*s,6.192,z,.142,milk,2)
     }
     G(s*15.303,0,z,-s*Q,()=>{
       B(0,4.401,0,1.584,2.873,.103,bronze,1)
       panel(0,4.395,.061,1.45,2.73,1,218,298,569)
       panel(0,6.042,.113,2.341,.292,1218,332,817,102)
     })
   }
   function boxStair(s){
     const x=16.903*s
     for(let j=0;j<22;j++){
       const y=deck+.174*(j+1),z=-16.941-.295*(j+.5)
       B(x,y-.09,z,2.775,.18,.294,granite,3)
       B(x,y-.051,z+.143,2.753,.099,.047,onyx,3)
       B(x,y+.005,z+.125,2.776,.009,.031,gold,1)
     }
     for(let a of [-1.284,0,1.248])railing([x+a,deck+.176,-17.043],[x+a,boxFloor,-23.348],7)
     B(x,deck-.129,-16.071,2.853,.258,1.743,rose,3)
     B(x,boxFloor-.113,-24.281,2.898,.226,1.696,velvet,4)
     B(s*18.356,5.753,-20.132,.198,7.656,10.245,peach)
     B(x,5.717,-15.169,2.971,7.663,.176,cream)
     B(s*15.449,5.643,-20.17,.177,7.372,6.584,marble)
     B(s*15.461,4.071,-24.37,.181,3.761,2.206,cream)
     B(s*15.435,7.474,-16.119,.166,4.033,2.351,cream)
     B(x,8.987,-20.183,3.157,.227,10.199,cream)
     B(x,7.457,-25.244,3.167,3.322,.189,marble)
     B(x,5.841,-15.304,2.941,.245,.221,peach)
     for(let j=0;j<3;j++){
       const z=-22.801+j*2.704
       G(x+s*1.306,0,z,-s*Q,()=>{
         const dy=first(z)+1.668
         B(0,dy,0,1.557,2.032,.098,dark)
         panel(0,dy,.075,1.469,1.957,(j+1)*302+1,216,298,568)
         B(0,dy+1.153,.147,1.283,.099,.368,bronze,1)
         B(0,dy+1.09,.212,1.17,.038,.156,milk,2)
       })
       R(x,8.872,z,x,8.812,z,.167,bronze,1)
       R(x,8.809,z,x,8.787,z,.126,milk,2)
     }
     G(x,0,-15.317,PI,()=>{
       B(0,3.941,.038,1.997,.379,.107,dark)
       panel(0,3.941,.099,1.907,.302,1218,445,814,102)
     })
   }
   function foyer(){
     // Use the same analytic curve as the rear parquet wall. These
     // corner strips end on the wall rather than penetrating the rake.
     B(0,deck-.116,-21.662,30.88,.232,6.934,velvet,4)
     for(const s of S){
       for(let i=0;i<16;i++){
         const z=-18.195+i*.191,Z=z+.191
         const edge=z=>4.65+sqrt(max(0,rad*rad-(z+9.283)**2))+.041
         const at=(x,z)=>[x*s,deck,z]
         F(at(edge(z),z),at(15.476,z),at(15.476,Z),at(edge(Z),Z),velvet,4)
       }
       B(s*13.395,3.886,-15.162,4.268,3.727,.198,cream)
       B(s*13.638,4.117,-24.957,.397,3.724,.622,marble)
       B(s*14.693,deck+.008,-24.526,.072,.016,1.215,gold,1)
       B(s*4.181,3.772,-25.046,7.149,3.318,.091,cream)
       B(s*10.881,3.785,-25.025,5.488,3.194,.155,marble)
       B(s*15.424,4.072,-15.143,.173,3.869,.551,cream)
       for(let i=0;i<4;i++){
         const x=s*(1.321+i*3.333)
         B(x,3.943,-24.9,1.546,2.458,.158,bronze,1)
         panel(x,3.936,-24.786,1.436,2.352,i*302+1,217,298,566)
         B(x,5.209,-24.73,1.383,.097,.357,gold,1)
         B(x,5.144,-24.667,1.241,.036,.181,milk,2)
       }
       B(s*6.843,deck+.01,-24.46,13.483,.019,.087,0xaf764e,1)
     }
     B(0,4.093,-25.078,27.357,3.836,.099,cream)
     B(0,5.612,-21.716,30.883,.165,6.671,cream)
     for(const s of S)B(s*13.398,5.636,-16.752,4.246,.174,3.356,marble)
     for(let i=-5;i<=5;i++){
       for(let z of [-23.798,-20.299]){
         R(i*2.643,5.529,z,i*2.643,5.438,z,.211,bronze,1)
         R(i*2.643,5.433,z,i*2.643,5.406,z,.162,milk,2)
       }
     }
     // Passage to the center first-tier box. The shallow arch at the
     // box opens into the space between the last two chairs.
     B(0,boxFloor-.117,-24.075,30.902,.234,2.163,velvet,4)
     B(0,7.561,-25.205,30.853,3.31,.16,peach)
     B(0,9.002,-24.099,30.784,.177,2.345,cream)
     for(const s of S){
       B(s*8.093,7.446,-22.924,14.901,3.189,.173,cream)
       B(s*8.161,6.197,-23.032,14.977,.292,.152,dark)
       B(s*8.104,8.63,-22.998,14.885,.177,.269,marble)
       for(let i=1;i<=5;i++){
         const x=s*i*2.731
         B(x,7.372,-23.047,1.14,2.502,.102,bronze,1)
         B(x,7.333,-23.113,1.017,2.398,.057,dark)
         for(let j=0;j<2;j++)frame(x,6.834+j*1.177,-23.161,.791,.94,.044,.041,bronze,1)
         R(x,8.885,-24.076,x,8.81,-24.076,.193,gold,1)
         R(x,8.802,-24.076,x,8.773,-24.076,.137,milk,2)
       }
     }
     B(0,8.729,-22.932,1.386,.422,.211,cream)
     panel(0,8.675,-23.051,1.384,.209,1218,444,811,103,PI)
     R(0,8.901,-24.146,0,8.569,-24.146,.056,bronze,1)
     sphere(0,8.438,-24.146,.211,.161,.211,milk,2)
   }
   function wayfinding(){
     // High wall rails keep the narrow turn at the foot of the return
     // flight free. The arrow leads into the parquet cross-passage.
     for(const s of S){
       for(let i=0;i<16;i++){
         const z=-18.479+i*.207,d=z+.207
         const edge=z=>4.65+sqrt(max(0,rad*rad-(z+9.283)**2))-.083
         const corner=(x,Z)=>[x*s,5.47,Z]
         F(corner(edge(z),z),corner(15.441,z),corner(15.441,d),corner(edge(d),d),cream)
       }
       for(let i=0;i<4;i++){
         const a=.313+i*.153
         G((4.65+8.959*sin(a))*s,0,-9.283-8.959*cos(a),s*(PI-a),()=>{
           B(0,2.746,.046,1.376,1.012,.11,rose,3)
           B(0,2.341,.124,1.393,.187,.144,onyx,3)
           B(0,3.261,.117,1.395,.142,.147,granite,3)
           frame(0,2.832,.115,1.144,.57,.043,.053,bronze,1)
           frame(0,4.364,.067,1.192,1.726,.064,.066,marble)
           B(0,4.354,.116,.847,1.512,.128,bronze,1)
           panel(0,4.351,.189,.774,1.429,i*302+1,217,298,566)
           B(0,5.182,.124,.965,.072,.299,bronze,1)
           B(0,5.132,.171,.882,.021,.155,milk,2)
         })
       }
       G(13.398*s,0,-15.274,PI,()=>{
         B(0,2.748,.029,4.157,.921,.092,rose,3)
         B(0,2.352,.099,4.247,.218,.143,onyx,3)
         B(0,3.269,.103,4.239,.119,.142,granite,3)
         B(0,3.363,.127,4.219,.056,.109,gold,1)
         for(const a of [-1,0,1])frame(1.301*a,2.802,.101,1.097,.597,.042,.048,bronze,1)
         B(0,4.161,.087,3.227,1.112,.154,bronze,1)
         B(0,4.161,.187,3.111,.982,.073,dark)
         frame(0,4.161,.257,3.047,.891,.043,.054,gold,1)
         for(let j=0;j<2;j++){
           const y=4.376-j*.407,a=j?-s:s
           panel(0,y,.257,2.061,.311,1219,332+112*j,813,102)
           B(1.253*a,y,.269,.246,.028,.03,gold,1)
           for(const d of S)R(1.361*a,y,.281,1.262*a,y+.091*d,.281,.016,gold,1,5)
         }
         B(0,4.932,.171,2.663,.102,.263,bronze,1)
         B(0,4.861,.224,2.471,.04,.154,milk,2)
         for(const a of S){
           B(a*1.751,4.184,.111,.113,.876,.148,bronze,1)
           sphere(a*1.751,4.479,.221,.093,.131,.099,milk,2)
         }
       })
       G(s*15.348,0,-20.937,-s*Q,()=>{
         B(0,2.758,.014,7.742,1.014,.097,rose,3)
         B(0,3.248,.099,7.688,.141,.138,granite,3)
         B(0,2.351,.117,7.732,.211,.152,onyx,3)
         for(let j=0;j<6;j++)frame((j-2.5)*1.243,2.784,.083,1.086,.583,.041,.04,gold,1)
         for(let j=-1;j<=1;j++){
           const x=j*2.377
           frame(x,4.271,.079,1.988,1.59,.048,.068,marble)
           B(x,4.246,.162,.414,.751,.218,bronze,1)
           B(x,4.499,.258,.316,.384,.128,milk,2)
           for(const d of S)B(x+.104*d,4.481,.342,.029,.547,.029,gold,1)
           B(x,4.787,.263,.46,.109,.28,gold,1)
         }
       })
       // Wainscot on the box gallery, with a picture light over each
       // opening. Floor plates pick up their warm reflections.
       for(let j=0;j<5;j++){
         const x=s*(1.867+j*2.741)
         B(x,7.562,-25.108,1.397,1.71,.143,bronze,1)
         B(x,7.561,-25.016,1.269,1.574,.074,granite,3)
         panel(x,7.553,-24.967,.856,1.409,302*(j%4)+1,218,298,566)
         B(x,8.552,-24.986,1.153,.088,.277,bronze,1)
         B(x,8.491,-24.931,.983,.04,.128,milk,2)
       }
       B(7.699*s,6.189,-25.079,15.316,.259,.231,granite,3)
       B(7.699*s,8.791,-25.092,15.396,.239,.224,cream)
     }
   }
   phases(vestibule,ceiling,foyer,wayfinding)
   for(const s of S)phases(function parquetLanding(){stairsToParquet(s)},function firstTier(){boxStair(s)})
 }
 window.CarnegieHall={orchestra,rear,deck,boxFloor,H,get seat(){return window.CarnegieStern?.reservation?.(orchestra)}}
})()
