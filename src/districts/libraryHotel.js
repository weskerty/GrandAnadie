// 299 Madison Avenue, at East 41st. The ground floor takes its datum
// from the sloping south frontage. Room heights and circulation are
// interpreted, with the two terraces laid out from the published plan.
// See research/libraryHotel.md for the photographic comparisons.
;(()=>{
'use strict'
const {abs,min,max,hypot,sin,cos,atan2,PI}=Math,Q=PI*.5,TAU=2*PI,S=[-1,1]
const west=-14.575,east=14.574,back=-3.799,front=3.807,main=21.706
const read=4.43,course=8.508,upper=39.148,roof=47.31,peak=56.671
const top=main+roof,room=main+read
const gate=4.676,bistro=-12.878,divider=-3.82
const iron=0x282323,night=0x101418,metal=0x414344,slate=0x514d46,brass=0xb18346,gilt=0xc29457,
  bronze=0x695339,oxide=0x415756,ivory=0xf0debd,cream=0xfff0d3,white=0xfcf6ed,silver=0xb1ada7,
  terra=0xa98664,sand=0xcdb89a,ash=0xab9f89,brick=0x794b41,stone=0xd6c6ac,plinth=0x766b58,
  elm=0x733b1c,oak=0x965b37,cedar=0x542918,walnut=0x3d2019,espresso=0x2a1815,
  mocha=0x5b3024,wheat=0xcca476,amber=0xefaf59,orange=0xc96127,lit=0xffce88,
  wine=0x863535,red=0xb52f2d,ruby=0x8f2229,yellow=0xa38d3a,moss=0x667852,
  olive=0x354433,leaf=0x39622a,bottle=0x193126,sea=0x598e8a,navy=0x273742
const levels=[main,room,top],floorIds=[1,2,14],liftX=-1.5,liftZ=-.55
const floors=['Lobby · Madison & Vine','The Reading Room','Bookmarks · Terrace']
const limits=[.0,read,roof]
const clamp=x=>max(0,min(1,x)),deck=y=>y>top-.382?2:y>room-.313?1:0
const chairs=[],tables=[],staff=[],guests=[],walks=[]
const dc=[-10.758,-8.581,-6.404],tc=[-10.369,-7.901,-5.433]
const rr=[-12.832,-9.833,-6.834],sr=[-11.278,-8.187,-5.096]
const walls=[[],[],[]],mark=(d,x,z,w,l,r=.179)=>walls[d].push([x,z,w*.5+r,l*.5+r])
function pair(d,x,z,w,a){
   tables.push([d,x,z,w,a])
   mark(d,x,z,1.871,.727)
   for(let s of S)chairs.push([d,x+s*.681,z,-s*Q])
}
for(let x of dc)pair(0,x,2.385,.769,0)
for(let x of tc)pair(0,x,.628,.744,0)
for(let x of rr)pair(1,x,-2.151,.801,1)
for(let x of sr)pair(1,x,2.207,.817,1)
for(let x of [-10.18,-6.496])pair(1,x,-.071,.764,1)
for(let x of [-9.616,-7.342,-3.119])mark(0,x,4.558,1.721,.826)
mark(0,-8.631,-2.32,7.171,2.411)
mark(0,-13.125,-2.914,2.295,1.062)
mark(0,-4.717,-2.303,1.519,2.814)
mark(0,9.843,-2.519,8.589,2.242)
mark(0,11.287,2.911,3.499,1.154)
mark(0,3.789,-2.778,4.791,1.47)
for(let x of [2.224,5.822])mark(0,x,-1.348,.789,1.192)
mark(0,1.213,-2.09,.99,3.167)
mark(0,6.986,-2.142,1.172,3.135)
mark(0,.31,-2.781,.773,2.104)
mark(1,-13.436,1.42,1.864,2.733)
mark(1,-8.97,-3.339,10.701,.651)
mark(1,1.221,-2.89,3.427,1.661)
mark(1,.169,2.49,2.591,1.136)
for(let d of [0,1,2])mark(d,-1.997,-2.743,3.682,1.991)
mark(2,.469,-2.753,5.985,2.07)
mark(2,-.263,2.59,6.789,2.514)
mark(2,-7.419,-2.894,6.363,1.107)
mark(2,-7.748,-.421,5.803,1.064)
mark(2,-13.612,0,1.081,6.622)
for(let x of [-12.317,-9.527,-6.737])mark(2,x,2.889,2.238,1.315)
mark(2,-11.883,-3.217,1.978,.712)
mark(2,8.469,-3.043,9.671,1.028)
mark(2,5.934,-1.744,3.646,1.18)
mark(2,10.278,-1.818,2.984,1.305)
mark(2,13.392,-1.556,1.148,3.802)
for(let x of [4.417,8.873,13.311])mark(2,x,2.196,1.228,2.584)
mark(2,8.539,3.182,10.132,.583)
for(let x of [6.527,11.122])mark(2,x,2.458,1.473,1.128)
for(let [j,[d,x,z,a]] of chairs.entries())if([0,1,3,6,7,9,12,13,17,20,23].includes(j))
   guests.push([x,z,a,levels[d],.469,d?'bench':'diner'])
for(let [d,x,z,a,h] of [[0,4.735,-2.972,0,.448],[0,2.204,-1.39,Q,.448],
   [1,-9.834,-2.998,0,.48],[2,-8.684,-2.926,0,.443],[2,-6.724,-2.912,0,.443],
   [2,-10.094,3.018,PI,.456],[2,9.459,-2.979,0,.453]])
   guests.push([x,z,a,levels[d],h,'bench'])
staff.push([9.221,-2.423,0,main,.44,'desk'],[-8.441,-2.744,0,main,.443,'counter'],[-.849,2.802,PI,top,.44,'counter'])
walks.push([main,[[4.632,4.281],[4.632,.707],[8.838,.707],[8.838,-.756]]],
   [main,[[5.848,1.11],[-1.468,1.11],[-1.468,-.743]]],
   [room,[[-1.31,-.631],[-1.31,-1.153],[-11.929,-1.153]]],
   [top,[[-1.244,-.337],[-3.613,-.337],[-4.317,-1.511],[-10.174,-1.511]]])
let relief
function threshold(x,z){
   return main+(relief(x,5.192)+.043-main)*clamp((z-3.841)/1.351)
}
function walk(x,z,y){
   if(x<west-.078||x>east+.078||z<back-.082||z>5.191)return null
   if(z>front+.094){
      if(abs(x-gate)<1.031||abs(x-bistro)<.795)return threshold(x,z)
      return null
   }
   if(z>3.82&&deck(y)===0)return threshold(x,z)
   return levels[deck(y)]
}
function block(x,z,y){
   if(x<west-.185||x>east+.184||z<back-.194||z>5.134)return false
   const d=deck(y)
   if(d===0&&z>=front-.257){
      const h=abs(x-gate),v=abs(x-bistro)
      if(z>front+.577){
         if(z<5.04&&[ -9.616,-7.342,-3.119 ].some(q=>abs(q-x)<.98))return true
         return z<front+1.106&&(abs(h-1.693)<.418||abs(h-3.179)<.428||abs(v-.952)<.212)
      }
      if(h<.816||v<.529)return false
      return true
   }
   if(x<west+.284||x>east-.293||z<back+.246||z>front-.249)return true
   if(d===0){
      if(abs(x-divider)<.225&&abs(z-1.666)>.635)return true
   }else if(d===1){
      if(x>1.752||x< -13.997||z>3.387)return true
   }else{
      if(x< -14.134||x>14.029||z< -3.291||z>3.382)return true
      if(abs(x+3.764)<.206&&abs(z+.476)>.677)return true
      if(z<.841&&abs(x+10.847)<.216&&abs(z+1.51)>.604)return true
      if(x> -10.8&&x< -3.81&&abs(z-.653)<.203)return true
      if(x>=3.424&&abs(z-.649)<.211&&min(abs(x-6.478),abs(x-11.149))>.644)return true
      if(abs(x-3.539)<.231&&abs(z+.361)>.575)return true
   }
   for(let [u,v,a,b]of walls[d])if(abs(x-u)<a&&abs(z-v)<b)return true
   return false
}
function init(k,b,p){
   const c=cos(b.ry),s=sin(b.ry)
   relief=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)??21.637
   p.ignoreBins=['1035332']
   p.walk=walk;p.block=block;p.prepareView=prepare
   p.lifts=[]
   const trip=i=>({x:liftX,z:liftZ,y:levels[i],yaw:PI,pitch:.037,fov:68})
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)p.lifts.push({
      ...trip(i),r:1.013,bank:'Library Hotel',building:'Library Hotel',
      fromFloor:floorIds[i],toFloor:floorIds[j],name:floors[j],deckLabel:floors[i],landingLabel:floors[i],
      duration:3.211+abs(limits[i]-limits[j])*.047,to:trip(j)
   })
}
const roofPlants=[[-13.347,3.106],[-13.329,-2.932],[-8.154,3.128],[-5.242,3.104],[-12.661,.684]]

/* Three floor plans at 62.5 mm per texel. The broad penumbra under
   each counter is keyed to the same extents as walk collision. Tighter
   contact marks locate the bases of the tables, seats and planters.
   Generated for the nearby view once, no per-frame depth prepass. */
function ambient(T){
   const W=512,H=128,pixels=new Uint8Array(W*H*3)
   pixels.fill(255)
   function mark(d,x,z,w,l,r,strength){
      const X=16*(x+16),Z=16*(z+4),u=w*8,v=l*8,p=r*16
      const lo=max(0,Math.floor(X-u-p)),hi=min(W,Math.ceil(X+u+p))
      const end=min(H,Math.ceil(Z+v+p))
      for(let j=max(0,Math.floor(Z-v-p));j<end;j++){
         const y=max(0,abs(j+.5-Z)-v)/p
         let i=d*W*H+j*W+lo
         for(let t=lo;t<hi;t++,i++){
            const x=max(0,abs(t+.5-X)-u)/p
            let f=max(0,1.-x*x-y*y)
            pixels[i]=max(34,Math.round(pixels[i]*(1-strength*f*f)))
         }
      }
   }
   for(let d=0;d<3;d++){
      for(let s of S){
         mark(d,14.34*s,0,.34,8,.861,.611)
         mark(d,0,3.67*s,30,.24,.823,.534)
      }
      mark(d,-1.983,-1.758,3.555,.33,.643,.571)
      for(let [i,[x,z,u,v]]of walls[d].entries()){
         if(d===0&&i<6||d===1&&i<8)continue
         mark(d,x,z,max(.081,2*u-.61),max(.072,2*v-.603),.568,.386)
      }
   }
   for(let [d,x,z]of tables){
      mark(d,x,z,.538,.472,.591,.391)
      mark(d,x,z,.113,.113,.313,.807)
   }
   for(let [d,x,z]of chairs){
      mark(d,x,z,.252,.264,.336,.473)
      for(let s of S)for(let t of S)mark(d,x+.197*s,z+.197*t,0,0,.125,.762)
   }
   for(let i=0;i<9;i++)mark(0,-8.721+(i-4)*.776,-1.482,.388,.327,.339,.707)
   for(let [x,z,w,l,d=0]of [
      [9.914,-1.734,6.146,.567],[4.094,-2.924,2.443,.591],
      [2.216,-1.417,.605,1.137],[5.884,-1.408,.611,1.128],
      [4.032,-1.919,1.704,.412],[11.383,2.928,2.793,.598],
      [-13.19,-3.076,2.091,.692],[-8.71,-1.997,6.989,.459],
      [-3.82,-1.36,.087,4.385],[-3.82,3.117,.091,1.23],
      [-8.983,-3.151,10.491,.322,1],[-13.45,1.453,1.185,1.611,1],
      [1.521,-.041,.619,6.734,1],[-.251,1.849,6.274,.492,2],
      [9.727,-2.916,3.273,.613,2],[5.933,-1.476,2.103,.658,2],
      [6.204,-3.178,1.969,1.039,2],[-7.408,-2.989,5.711,.582,2],
      [-7.561,-.279,5.447,.532,2],[-13.797,0,.541,6.211,2]
   ])mark(d,x,z,w,l,.378,.639)
   for(let x of [-12.317,-9.527,-6.737]){
      mark(2,x,3.014,1.732,.53,.381,.614)
      mark(2,x,2.291,.092,.102,.212,.735)
   }
   for(let [x,z]of roofPlants)mark(2,x,z,.221,.224,.342,.766)
   const texture=new T.DataTexture(pixels,W,3*H,T.RedFormat)
   texture.minFilter=T.LinearMipmapLinearFilter
   texture.magFilter=T.LinearFilter
   texture.generateMipmaps=true
   texture.needsUpdate=true
   return texture
}

const groups=new WeakMap()
function prepare(group,eye,site){
   let set=groups.get(group)
   if(!set){
      set={mask:-1,objects:[]}
      for(let o of group.children){
         const id=o.material?.userData?.libraryHotel
         if(id>=2)set.objects.push([o,1<<(id-2)])
      }
      groups.set(group,set)
   }
   if(!set.objects.length)return
   const [u,v]=site.toLocal(eye.x,eye.z),r=hypot(u,v),y=eye.y-main
   const indoor=r<18.5&&abs(v)<4.084
   let mask=0
   if(r<60&&y<10.2&&(!indoor||y<read+.041))mask|=1
   if(r<61&&y<21.6&&(!indoor||y>read-.207))mask|=2
   if(r<123&&y>roof-17&&y<roof+49)mask|=4
   if(mask===set.mask)return
   set.mask=mask
   for(let [o,bit]of set.objects)o.visible=!!(bit&mask)
}


const pre=`
   uniform mat4 lhInverse;
   uniform float lhZone;
   varying vec3 lhP,lhN;
   varying float lhType;
`
const vertex=`
   mat4 lhT=lhInverse*modelMatrix;
   #ifdef USE_INSTANCING
      lhT=lhT*instanceMatrix;
   #endif
   lhP=(lhT*vec4(position,1.)).xyz;
   lhN=mat3(lhT)*normal;
   #ifdef USE_MAP
      lhType=color.r;
   #else
      lhType=uv.x;
   #endif
`
const paintSurface=`
   uniform sampler2D lhOcclusion;
   uniform bool lhShadowed;
   float lhHash(vec2 v){
      vec3 p=fract(v.xyx*vec3(.1134,.1614,.1047));
      p+=dot(p,p.yzx+22.62);
      return fract((p.x+p.y)*p.z);
   }
   float lhNoise(vec2 p){
      vec2 s=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(lhHash(s),lhHash(s+vec2(1.,0.)),f.x),
                 mix(lhHash(s+vec2(0.,1.)),lhHash(s+vec2(1.)),f.x),f.y);
   }
   float lhLine(float h){return abs(fract(h+.5)-.5);}
   float lhLight(float a,float b){a/=b;return 1./(1.+a*a);}
   float lhPool(vec2 uv,vec2 size){vec2 a=uv/size;return 1./(1.+dot(a,a));}
   vec3 lhSky(vec3 p,vec3 r){
      // The eastern wall catches windows across 41st. Looking toward
      // Madison catches the lower setbacks and a brighter western sky.
      vec3 q=p+r*min(114.,min(23.38/max(.011,r.z),28.3/max(.011,-r.x)));
      float a=r.z>max(.0,-r.x*.82)?q.x:q.z;
      vec2 st=vec2(a,q.y);
      float bay=lhHash(vec2(floor(a/16.47),.211));
      vec2 cell=st/vec2(2.018+1.159*bay,3.741+.291*bay);
      float sill=lhHash(floor(cell));
      float edge=max(abs(fract(cell.x)-.5),abs(fract(cell.y)-.5)*1.04);
      float wall=smoothstep(.251,.327,edge);
      vec3 stone=mix(vec3(.322,.209,.126),vec3(.591,.494,.397),bay);
      vec3 building=mix(vec3(.053,.102,.154)*(.557+sill),stone,wall);
      float light=smoothstep(.885,.891,sill)*(1.-wall);
      building+=light*vec3(.49,.326,.139);
      vec3 col=mix(building,vec3(.913,1.087,1.354),smoothstep(0.,.855,q.y-31.-48.*bay));
      float leaves=.581*lhNoise(st*.33)+.419*lhNoise(st*2.75);
      col=mix(col,vec3(.061,.111,.043)*(1.+leaves),smoothstep(.426,.635,leaves)*lhLight(q.y-4.71,3.71));
      return mix(vec3(.107,.101,.085),col,smoothstep(-1.,1.,q.y));
   }
   vec3 lhRoom(vec3 p,vec3 r){
      float y=lhZone>3.5?p.y-47.31:lhZone>2.5?p.y-4.43:p.y;
      vec3 local=vec3(p.x,y,p.z);
      vec3 front=min(local-vec3(.214),vec3(-14.284,.03,-3.612));
      vec3 back=max(local+vec3(.214),vec3(14.234,3.792,3.687));
      vec3 wall=mix(front,back,step(vec3(0.),r));
      vec3 d=(wall-local)/(sign(r)*max(abs(r),vec3(.001))+vec3(.0005));
      float t=min(d.y,min(d.x,d.z));
      vec3 q=local+r*t;
      vec3 c=vec3(.061,.024,.011);
      if(d.y<t+.001&&r.y>.0){
         vec2 tile=vec2(lhLine((q.x+2.94)/3.4),lhLine(q.z/3.054));
         c=vec3(.609,.391,.187)+vec3(3.51,2.396,1.051)*lhPool(tile,vec2(.077,.056));
      }else if(d.z<t+.001&&r.z>.0||d.x<t+.001&&r.x<.0){
         float pane=smoothstep(.0,.027,lhLine((q.x+q.z)/1.091));
         c=vec3(.682,.814,.918)*(.091+pane);
      }else{
         float line=lhLine(q.y/.367);
         c=vec3(.358,.182,.071)*(.47+.33*lhHash(floor(q.xy*vec2(15.,3.))))*(.37+line);
      }
      return c;
   }
   vec3 lhPaint(vec3 p,vec3 n,vec3 v,vec3 c,float t){
      vec3 r=reflect(-v,n),a=abs(n);
      vec2 uv=a.y>.617?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
      float pixel=max(fwidth(uv.x),fwidth(uv.y));
      float speck=(lhHash(floor(uv*146.))-.5)*(1.-smoothstep(.194,.87,pixel*146.));
      float grain=lhNoise(uv*19.41)-.5,age=lhNoise(uv*2.756);
      float fres=pow(1.-clamp(dot(v,n),.0,1.),3.);
      float d=max(.0,dot(n,normalize(vec3(-.55,.721,.413))));
      bool ext=lhZone<1.5;
      bool roof=lhZone>3.5;
      bool garden=roof&&(p.x< -10.83||p.x< -3.77&&p.z>.62);
      bool reading=lhZone>2.5&&lhZone<3.5;
      float y=ext?p.y:roof?p.y-47.31:reading?p.y-4.43:p.y;
      float sun=lhLight(p.z-3.769,2.31)+.722*lhLight(p.x+14.499,2.32);
      vec2 lamps=vec2(lhLine((p.x+9.839)/3.013),lhLine((p.z+1.941)/3.427));
      float pool=lhPool(lamps,vec2(.314,.241));
      float wall=lhLight(p.z+3.294,.872);
      vec3 light=vec3(.442,.501,.601)*(.657+.227*n.y+.084*n.z-.091*n.x);
      if(ext||garden){
         float shadow=.634+.366*smoothstep(2.,23.,p.y);
         light+=vec3(.921,.771,.596)*d*shadow;
         if(p.y<8.6)light*=.971-.21*lhLight(p.y-3.127,.388)-.34*lhLight(p.y-.156,.316);
      }else{
         float high=lhLight(y-3.301,.981);
         vec3 warm=vec3(.523,.348,.197)*(.612+pool*(.553+.932*high));
         light=vec3(.146,.136,.138)+sun*vec3(.548,.583,.619)+warm;
         light+=vec3(1.1,.47,.13)*wall*(.641+.319*high);
         if(roof&&p.x< -3.824||roof&&p.x>3.516&&p.z>.592)light+=vec3(.24,.286,.363);
         light*=.833+.139*n.y+.121*n.z-.068*n.x;
         light*=1.-.26*lhLight(y-3.419,.303)*lhLight(p.z+3.336,.691);
         if(roof&&!garden&&p.x> -3.826&&p.z<1.286)light*=.684+.228*pool;
         light*=1.-.22*lhLight(y,.176);
      }
      vec3 col=c*light;
      if(t<.5){
         col*=.857+.242*age+.114*grain+.192*speck;
         col+=vec3(.051,.039,.028)*fres;
      }else if(t<1.5){
         // Fired red and brown running bond, with alternating umber
         // headers. Subpixel joints fade to their integrated colour.
         vec2 size=vec2(.217,.0738);
         vec2 q=uv/size;
         q.x+=.5*floor(q.y);
         vec2 e=abs(fract(q)-.5)*size;
         float seam=min(size.x*.5-e.x,size.y*.5-e.y);
         vec2 block=floor(q);
         float h=lhHash(block),f=lhHash(block.yx+81.71);
         vec3 dye=c*mix(vec3(.617,.485,.426),vec3(1.382,1.497,1.291),h);
         dye=mix(dye,vec3(.067,.037,.029),.314*f);
         float fade=smoothstep(.022,.137,pixel);
         float paint=mix(.79,1.16,age)+.191*grain+.167*speck;
         float joint=1.-smoothstep(.002,.007+.372*pixel,seam);
         vec3 brick=mix(dye,vec3(.314,.23,.166),.698*joint)*paint;
         col=mix(brick,c*paint,fade);
         col*=.961-.284*lhLight(p.y-7.441,.66)-.279*lhLight(p.y-38.671,.73)-.282*lhLight(p.y-.112,.336);
         if(a.y<.33&&p.y>8.441&&p.y<39.125){
            float X=a.z>.72?p.x:p.z;
            float stripe=min(lhLine((X+8.926)/6.491),lhLine((X+15.124)/6.491));
            float rim=lhLine((p.y-8.5)/3.83);
            float wave=lhLine(X*1.35+p.y*1.721)+lhLine(X*1.35-p.y*1.721);
            float knot=1.-smoothstep(.156,.247+pixel,wave);
            float keep=1.-smoothstep(.042,.22,pixel);
            col+=knot*(1.-smoothstep(.024,.086,stripe))*.041*keep;
            col*=1.-.194*lhLight(rim-.125,.036);
         }
         col*=light;
      }else if(t<2.5){
         vec2 tile=vec2(uv.x+floor(uv.y/.546)*.623,uv.y)/vec2(1.163,.546);
         float seam=min(lhLine(tile.x),lhLine(tile.y)*.519);
         col*=.862+.126*age+.094*grain+.147*speck+.14*lhHash(floor(tile));
         col*=1.-.233*(1.-smoothstep(.001,.006+.743*pixel,seam))*(1.-smoothstep(.017,.122,pixel));
         col*=.925+.106*lhNoise(uv*vec2(2.178,.763));
      }else if(t<3.5){
         vec3 env=ext||garden?lhSky(p,r):lhRoom(p,r);
         col=c*(light*.516+env*(.656+.246*fres)+.418*lhLight(r.y-.431,.11)+.054*grain+.063*speck);
         col+=vec3(.714,.449,.183)*lhLight(r.x+.267,.045);
      }else if(t<4.5){
         float y0=p.y>39.14?(p.y-39.148)/4.081:(p.y-8.508)/3.83;
         float shaft=a.x>.63?p.z:p.x;
         float floorN=lhHash(vec2(floor(y0),floor(shaft*.852)));
         float shade=smoothstep(.577,.612,floorN);
         float blind=1.-smoothstep(floorN-.013,floorN+.024,fract(y0));
         float line=.684+.316*smoothstep(.11,.394,lhLine(y0*72.)+.6*pixel*16.);
         vec3 sky=lhSky(p,r);
         vec3 inside=mix(vec3(.012,.014,.017),vec3(.234,.197,.157)*line,shade*blind);
         inside+=vec3(.409,.195,.067)*step(.944,floorN);
         col=inside+sky*(.196+.341*fres);
      }else if(t<5.5){
         col=c*(2.17+.946*max(.0,dot(n,v))+.031*grain);
      }else if(t<6.5){
         col*=.921+.071*age+.185*grain+.213*speck;
         col+=vec3(.078,.042,.027)*fres;
         col*=.933-.288*lhLight(y-.447,.121);
      }else if(t<7.5){
         col*=.783+.216*age+.232*grain+.177*speck;
         col+=vec3(.066,.079,.093)*fres+.137*lhLight(r.x+.456,.119);
      }else if(t<8.5){
         float curl=lhNoise(uv*vec2(1.847,59.47)+1.747*sin(uv.x*3.985+.283*age));
         col*=.681+.265*age+.459*curl+.093*grain+.117*speck;
         col+=vec3(.133,.061,.021)*fres+.013*lhRoom(p,r);
      }else if(t<9.5){
         vec2 tile=p.xz/.732;
         float seam=min(lhLine(tile.x),lhLine(tile.y));
         col*=.913+.126*age+.062*speck+.072*grain;
         col*=1.-.28*lhLight(seam,.002+.281*pixel);
         col+=lhRoom(p,r)*(.047+.14*fres);
         float mat=length(vec2((p.x-4.675)*.497,(p.z-.658)*.732));
         if(abs(mat-1.)<.054)col*=.411;
         if(abs(p.x-4.675)<.608&&abs(p.z-.658)<.57)col*=.652;
         float chairs=lhLine((p.x+8.581)/2.177)*2.177;
         col*=1.-.613*lhPool(vec2(chairs,p.z-2.383),vec2(.614,.426))*(1.-smoothstep(-5.,-3.,p.x));
      }else if(t<10.5){
         col=c*(.425+.497*abs(n.y)+.391*d+.208*age+.141*grain);
      }else if(t<11.5){
         col=c*(.371+.446*d+.156*age+.183*lhLight(r.y-.349,.27)+.073*grain);
      }else if(t<12.5){
         col*=.751+.226*age+.248*grain+.214*speck;
         float row=lhLine((p.x+9.833)/2.999)*2.999;
         col*=1.-.542*lhPool(vec2(row,p.z+2.151),vec2(.761,.612));
         col*=1.-.427*lhLight(p.z+3.117,.513);
      }else if(t<13.5){
         col=c*(light*.791+vec3(.042,.031,.02))*(.81+.302*age+.232*grain+.126*speck);
      }else if(t<14.5){
         col=c*(.623+.213*age+.193*d+.081*grain);
      }else if(t<15.5){
         vec3 env=ext||garden?lhSky(p,r):lhRoom(p,r);
         col=c*(light*.533+.242*grain+.086*speck)+(.351+.393*fres)*env;
      }else if(t<16.5){
         col=lhSky(p,r)*vec3(.899,.968,1.041);
      }else if(t<17.5){
         float edge=lhLine(uv.y*12.);
         col=c*light*(.917+.143*grain+.18*speck+.127*age);
         col*=.864+.136*smoothstep(.011,.087+pixel*4.,edge);
      }else if(t<18.5){
         col=c*(.486+.381*pool+.144*age+.192*sun);
         if(reading){
            vec2 ceilCell=vec2(lhLine((p.x+12.813)/3.01),lhLine((p.z+1.746)/3.46))-.009;
            float shade=smoothstep(.254,.408,max(ceilCell.x,ceilCell.y));
            col*=1.-.423*shade*lhLight(y-3.424,.107);
            col+=vec3(.896,.541,.241)*lhPool(ceilCell,vec2(.206,.211));
         }
      }else if(t<19.5){
         float seam=min(lhLine(p.x/.618),lhLine(p.z/.618));
         col*=.731+.263*age+.253*grain+.139*speck;
         col*=1.-.297*lhLight(seam,.004+.306*pixel);
      }else if(t<20.5){
         vec2 tile=vec2((p.x+.251)/.369,(p.y-47.449)/.224);
         vec2 q=fract(tile)-.5;
         vec2 cushion=1.-4.*q*q;
         float curve=pow(max(.0,cushion.x*cushion.y),.361);
         vec2 edge=.5-abs(q);
         float stud=dot(edge,edge);
         float button=1.-smoothstep(.0007,.0047,stud);
         float hem=1.-smoothstep(.0,.024+.517*pixel,min(edge.x,edge.y));
         col=c*(.239+.82*curve)*(.78+.388*age+.121*grain+.178*speck);
         col+=vec3(.511,.297,.128)*curve*pow(max(.0,.499+.911*q.y),3.);
         col*=1.-.444*hem-.496*button;
         col+=vec3(.346,.181,.058)*lhLight(y-.832,.047);
      }else{
         float ripple=lhNoise(uv*vec2(4.6,14.67)+2.026*age);
         col=c*(.431+.213*age+.396*grain+.413*speck+.353*ripple);
         col+=vec3(.651,.352,.121)*lhLight(r.y-.313,.074)+lhRoom(p,r)*(.083+.146*fres);
      }

      if(lhShadowed&&abs(p.x)<14.39&&abs(p.z)<3.83&&p.y>=-.027){
         float d=step(4.4,p.y)+step(47.27,p.y);
         float dy=abs(p.y-(d>1.5?47.31:4.43*d));
         if(dy<1.02&&(!ext||d>1.5)){
            vec2 pos=vec2((p.x+16.)/32.,(d+(p.z+4.)*.125)/3.);
            float shade=texture2D(lhOcclusion,pos).r;
            col*=mix(shade,1.,smoothstep(.021,.638,dy));
         }
      }
      return max(vec3(.0),col);
   }
`
function finish(k,b,set,id,map){
   const key=(map?'type':'surface')+id,glazing=id===5
   if(set[key])return set[key]
   const T=k.T
   const m=new T.MeshBasicMaterial({vertexColors:!glazing,side:T.DoubleSide,map:map||null,
      transparent:glazing,depthWrite:!glazing,alphaTest:map?.304:0})
   m.userData={noShadow:true,localOrigin:true,libraryHotel:glazing?1:id}
   m.forceSinglePass=true
   m.customProgramCacheKey=()=>glazing?'bookGlass1':map?'bookArt1':'bookSurface1'
   m.onBeforeCompile=s=>{
      s.uniforms.lhOcclusion=set.occlusion
      s.uniforms.lhShadowed=set.shadowed
      s.uniforms.lhZone={value:id};s.uniforms.lhInverse={value:set.inv}
      s.vertexShader=pre+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex)
      s.fragmentShader=pre+paintSurface+s.fragmentShader.replace('#include <color_fragment>',map?'':'#include <color_fragment>')
      .replace('#include <opaque_fragment>',`
         vec3 lhV=normalize((lhInverse*vec4(cameraPosition,1.)).xyz-lhP);
         vec3 lhNormal=normalize(lhN)*(gl_FrontFacing?1.:-1.);
         `+(glazing?`
            vec3 eye=(lhInverse*vec4(cameraPosition,1.)).xyz;
            bool facingStreet=eye.z>3.873||eye.x< -14.81||eye.y>51.27;
            outgoingLight=lhSky(lhP,reflect(-lhV,lhNormal))*(facingStreet?.591:.657);
            diffuseColor.a=(facingStreet?.297:.089)+.385*pow(1.-min(1.,abs(dot(lhV,lhNormal))),3.);
         `:`
            outgoingLight=lhPaint(lhP,lhNormal,lhV,diffuseColor.rgb,lhType);
         `)+`
         #include <opaque_fragment>
      `)
   }
   return set[key]=m
}


// One original atlas, a mix of painted signs, library shelves, picture
// frames and the catalogue drawers behind reception. All material samples
// borrow the room coordinate system so a pooled light crosses the joins.
const A={address:[3,2,1018,127,14],logo:[3,135,1018,87,14],
   wine:[1028,3,504,125,14],bar:[1028,135,504,86,14],
   door:[3,229,377,278,14],picture:[388,229,376,276,13],
   tile:[771,229,248,178,14],cards:[770,411,250,95,13]}
const label=i=>[1028,228+i*94,505,89,14]
const shelf=i=>[3+(i&3)*384,515+((i>>2)&1)*256,378,250,13]
function art(k,set){
   let sheet
   const rand=k.rng(19341),phase=k.phases
   const map=k.tex(1536,1024,c=>sheet=c,true)
   const c=sheet
   const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
   const word=(s,x,y,font,w,t)=>{c.font=font;c.textBaseline='middle';c.textAlign='center';c.fillStyle=t;c.fillText(s,x,y,w)}
   function lettering(){
      const g=c.createLinearGradient(0,0,423,127)
      g.addColorStop(0,'#b99e75');g.addColorStop(.69,'#d7c7a8');g.addColorStop(1,'#c0ac8a')
      rect(0,0,1024,132,g)
      for(let [i,t]of ['T W O   N I N E T Y   N I N E','M A D I S O N   A V E N U E'].entries()){
         const y=35+62*i,f='bold 58px Georgia'
         word(t,514,y+3,f,967,'#fff7dd');word(t,510,y-1,f,967,'#322516')
      }
   }
   function librarySign(){
      rect(0,132,1024,94,'#dabb78')
      word('Library Hotel',512,183,'italic bold 89px Georgia',931,'#34231a')
   }
   function bistroSign(){
      rect(1024,0,512,132,'#f6edd9')
      word('Madison',1280,39,'60px Georgia',437,'#4b2f26')
      word('&  Vine',1280,96,'italic 58px Georgia',408,'#714c39')
   }
   function gallerySigns(){
      rect(1024,132,512,94,'#301f1a')
      word('B O O K M A R K S',1280,182,'bold 41px Georgia',481,'#f7d69e')
      for(let [i,t]of ['1   •   Reception','2   •   Reading Room','14   •   Bookmarks'].entries()){
         const y=226+94*i
         rect(1024,y,512,94,'#3c251e')
         word(t,1280,y+49,'bold 41px Georgia',459,'#ffdfa5')
      }
      rect(768,226,256,184,'#3f574c')
      for(let j=0;j<10;j++)for(let s of S){
         c.save();c.translate(777+j*26,318+s*62);c.rotate(.76)
         rect(-8,-8,16,16,'#c39457');c.restore()
      }
      for(let s of [0,1,2]){
         c.save();c.translate(817+s*79,316);c.rotate(.785)
         rect(-28,-28,56,56,'#201b14')
         rect(-25,-25,50,50,s===1?'#b56441':'#2f3d42')
         rect(-16,-16,32,32,s===1?'#66342e':'#102027')
         c.restore()
      }
      rect(768,410,256,101,'#2f1511')
      for(let i=0;i<6;i++)for(let j=0;j<5;j++){
         const x=768+i*42.666,y=410+j*20.2
         rect(x+1,y+1,40,18,rand()>.5?'#8a4324':'#6f351b')
         rect(x+3,y+2,36,1,'#d99b57');rect(x+9,y+7,24,8,'#311b0b')
         rect(x+11,y+8,19,5,'#ffe2ab');rect(x+11,y+13,19,2,'#d6a155')
      }
   }
   function paintings(){
      for(let i=0;i<2;i++){
         c.save();c.translate(384*i,226);c.beginPath();c.rect(0,0,384,284);c.clip()
         const grad=c.createLinearGradient(0,0,0,284)
         grad.addColorStop(0,i?'#84979a':'#d68a43')
         grad.addColorStop(.44,'#fff1b2');grad.addColorStop(1,i?'#646f44':'#895433')
         rect(0,0,384,284,grad)
         for(let j=0;j<38;j++){
            const x=j*10,y=75+rand()*89
            rect(x,y,11+rand()*21,179-y,i?'#9a9782':'#885439')
            for(let k=y+7;k<169;k+=9)rect(x+2,k,5,4,i?'#f9db9e':'#ebbe6f')
         }
         for(let j=0;j<76;j++){
            const x=rand()*389,y=127+rand()*77
            rect(x,y,2+rand()*6,39,'#4c3420')
            for(let n=0;n<15;n++){
               const a=['#1f3c2f','#626232','#816127','#a67236','#817551','#414126'][n%6]
               rect(x-22+rand()*46,y+rand()*28-36,3+rand()*22,2+rand()*13,a)
            }
         }
         for(let j=0;j<82;j++){
            const x=rand()*387,y=194+rand()*68
            rect(x,y,3+rand()*21,rand()*4,'#eceaa754')
            if(j%6===0){rect(x,y-18,6,22,'#61351c');rect(x-2,y-18,8,9,'#c78d5f')}
         }
         if(!i){
            rect(0,0,384,284,'#dd962787')
            for(let x=0;x<391;x+=38)for(let y=5;y<284;y+=48){
               c.save();c.translate(x,y);c.scale(.728,.921);c.rotate(.785)
               c.strokeStyle='#573e19ae';c.lineWidth=1.86;c.strokeRect(-18,-18,36,36)
               c.restore()
            }
         }
         c.restore()
      }
   }
   function stacks(i){
      const x=(i&3)*384,y=512+(i>>2)*256
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,384,256);c.clip()
      rect(0,0,384,256,'#190f0d')
      const cloth=['#77322a','#9a4138','#39282a','#263d50','#1c3541','#434944','#765131','#9d7442','#e4d0a6','#e7debd','#7b755a','#57706b','#3d2b1e','#4d6235','#ccb07e','#3f2f46']
      for(let j=0;j<3;j++){
         const baseline=(j+1)*85-5
         let u=4
         while(u<378){
            const w=5+rand()*16,h=50+rand()*28,t=cloth[~~(rand()*cloth.length)]
            c.save();c.translate(u,baseline);c.rotate(rand()>.939?-.148:.0)
            rect(0,-h,w,h,t)
            rect(0,-h,1,h,'#f1d79e85');rect(w-2,-h,2,h,'#20140a85')
            if(w>11){
               rect(1,-h+4,w-2,2,'#ffd479');rect(1,-9,w-2,1,'#e2b871')
               rect(1,-h+13,w-2,11,rand()>.34?'#281f22':'#eff2c8')
               rect(2,-h+16,w-4,1.5,'#c38d50')
               rect(2,-h+19,w-4,1,'#bc9e53')
            }
            for(let k=0;k<7;k++)rect(w*.45,-11-k*3,1.95,rand()*2.4,'#ded59b')
            c.restore();u+=w+.84
         }
         rect(0,baseline,384,5,'#58301e')
         rect(0,baseline,384,1,'#a57245')
         const fade=c.createLinearGradient(0,baseline-82,0,baseline)
         fade.addColorStop(0,'#0e0d0aaf');fade.addColorStop(.28,'#12080200');fade.addColorStop(.9,'#12080200');fade.addColorStop(1,'#190f0c44')
         rect(0,baseline-82,384,82,fade)
      }
      c.restore()
   }
   phase(lettering,librarySign,bistroSign,gallerySigns,paintings,...[0,2,4,6].map(i=>function bookShelves(){stacks(i);stacks(i+1)}),function hotelArt(){map.needsUpdate=true;set.art=map})
}


// The 41st Street elevation is punched brick. The narrow projecting
// oriel faces Madison Avenue, perpendicular to the main entrance.
const piers=[-14.112,-11.408,-5.692,1.147,8.184,13.993]
const lights=[-12.798,-10.266,-8.512,-6.754,-4.201,-2.271,-.342,2.578,4.651,6.689,9.327,11.058,12.783]
function tower({H:h,near,far}){
   const {B,R,panel,G,instances}=h
   const width=east-west
   const y0=course-.18
   B(0,(y0+roof)*.5,-.071,width-.051,roof-y0,7.443,brick,1)
   B(.014,y0*.5-.19,back+.079,width-.101,y0+.623,.148,brick,1)
   B(east-.109,3.988,.007,.143,8.793,7.542,brick,1)
   B(0,roof-.172,.01,width-.07,.342,7.448,0x9e9180,19)
   B(-.149,roof+5.517,-.138,7.186,4.143,6.897,brick,1)
   B(-.139,peak-.897,-.612,6.813,1.782,5.438,0x70544b,1)
   B(-.141,peak-.035,-.638,7.115,.086,5.763,metal,7)
   B(-.147,roof+7.551,-.128,7.364,.184,7.162,terra,2)
   if(far){
      B(0,4.02,0,width-.089,9.323,7.542,brick,1)
      B(west-.403,21.47,.016,.873,35.262,4.218,oxide,4)
      B(0,roof+.547,.014,width-.048,1.181,7.533,brick,1)
      B(0,roof+1.877,-1.614,width-.637,3.694,3.877,brick,1)
      B(0,roof+1.796,1.936,width-.832,3.552,2.973,metal,4)
      for(let y of [course,upper,roof])B(0,y-.239,.013,width+.124,.403,7.812,terra,2)
      return
   }
   // Setbacks and pair of tall blind arches on the equipment enclosure.
   for(let x of [-1.862,1.583]){
      B(x,roof+5.081,3.326,2.716,2.393,.099,0x6b493b,1)
      h.arch(x,roof+5.193,3.459,1.249,1.408,1.306,.113,0x4b3129,1,10)
      for(let s of S)B(x+s*1.327,roof+4.321,3.39,.146,1.728,.133,0x654436,1)
   }
   for(let y of [course-.132,upper-.17,roof-.17]){
      B(0,y,front-.057,width+.077,.218,.527,sand,2)
      B(0,y-.164,front+.027,width+.167,.113,.498,stone,2)
      B(0,y+.161,front+.078,width+.198,.117,.512,terra,2)
      for(let s of S)B(s*14.499,y+.008,.012,.421,.419,7.454,sand,2)
   }
   const win=[],bows=[]
   for(let i=0;i<10;i++){
      const high=i>=8,y=high?upper+(i-8)*4.081:course+i*3.83
      for(let [j,x]of lights.entries()){
         let w=(j===0||j===12?1.228:j>=7&&j<=9?1.248:1.101)
         win.push([x,y+1.954,3.73,0,w,high?1.141:1,1])
      }
      if(i<8)bows.push([west-.609,y+.077,.015,-Q])
      else{
         for(let j=-1;j<=1;j++)win.push([west-.019,y+1.89,j*1.457,-Q,1.239,1.128,1])
      }
      if(!near)continue
      if(i>2)for(let j=0;j<4;j++)win.push([14.57,y+1.937,-2.709+j*1.646,Q,.841,.935,1])
   }
   // The two-storey picture frame above the upper brick field.
   for(let x of lights)for(let s of S){
      const w=x===-12.798||x===12.783?.697:.648
      B(x+w*s,42.991,3.699,.138,7.68,.171,terra,2)
      if(near)B(x+(w+.047)*s,42.972,3.838,.066,7.649,.102,sand,2)
   }
   for(let y of [39.654,42.833,43.716,46.902])B(0,y,3.713,28.94,.391,.147,terra,2)
   for(let x of piers)B(x,43.114,3.869,.41,7.759,.279,brick,1)
   const casement=({B,panel})=>{
      B(0,.036,-.014,1.094,2.298,.194,0x241d19)
      panel(0,.034,.091,1,2.195,night,0,4)
      B(0,.179,.128,.997,.069,.067,iron,7)
      B(0,-1.126,.105,1.206,.097,.246,plinth,2)
      if(!near)return
      B(0,1.236,-.004,1.218,.157,.139,0x683b2f,1)
      for(let s of S)B(.507*s,.009,.144,.053,2.224,.064,metal,7)
      B(0,-1.051,.132,1.018,.063,.082,iron,7)
   }
   instances('Library Hotel · punched casements',win,casement)
   instances('Library Hotel · projecting bays',bows,({B,panel,R})=>{
      B(0,1.771,-.213,4.438,3.805,.936,oxide,7)
      for(let j=-1;j<=1;j++){
         const x=j*1.354
         B(x,2.06,.269,1.327,2.718,.102,night)
         panel(x,2.086,.338,1.245,2.636,metal,0,4)
         B(x,2.038,.384,1.304,.091,.067,slate,7)
         if(near){
            for(let t of [-1,0,1]){
               const u=x+t*.407
               for(let s of S)R(u+s*.19,.534,.308,u,.715,.318,.023,0x8a8873,11,4)
               B(u-.194,.364,.313,.044,.513,.042,0x67685c,11)
            }
         }
      }
      for(let j=0;j<4;j++)B((j-1.5)*1.365,1.809,.318,.081,3.788,.174,metal,7)
      B(0,.051,.312,4.396,.128,.228,metal,7)
      B(0,.739,.319,4.424,.085,.173,slate,7)
      for(let s of S){
         B(2.199*s,1.831,-.214,.094,3.754,.922,iron,7)
         panel(2.257*s,2.056,-.195,.677,2.698,night,s*Q,4)
      }
   })
   if(!near)return
   const corners=[],lattice=[]
   for(let x of piers)for(let y of [course-.23,upper-.181,roof-.291])corners.push([x,y,4.072,0])
   for(let s of S)for(let j=0;j<27;j++){
      const y=8.891+j*1.1
      lattice.push([s*13.949,y,3.702,0,.791,1,.713])
      if(s<0)lattice.push([west-.028,y,2.967,-Q,.79,1,.824])
   }
   instances('Library Hotel · diaper work',lattice,({B})=>{
      for(let s of S)for(let t of S){
         const a=s*t*.785
         B(s*.287,t*.278,.031,.837,.114,.061,0xab805e,2,0,0,-a)
         B(s*.264,t*.262,.059,.729,.054,.033,0xc7a77e,2,0,0,-a)
      }
      B(0,0,.014,.203,.204,.116,0x734439,1,0,0,.785)
   })
   instances('Library Hotel · limestone crockets',corners,({B,arch,sphere})=>{
      B(0,-.05,0,.648,1.097,.464,terra,2)
      for(let i=0;i<4;i++)B(0,-.659-i*.092,.042-i*.033,.604-i*.08,.097,.352-i*.037,slate,2)
      for(let s of S)B(.283*s,-.096,.276,.096,.783,.157,stone,2)
      arch(0,.291,.364,.221,.369,.28,.219,stone,2,13)
      sphere(0,.74,.168,.097,.197,.111,sand,2)
      B(0,.128,.248,.242,.399,.068,sand,2)
   })
   for(let j=0;j<5;j++){
      const x=(piers[j]+piers[j+1])*.5,w=piers[j+1]-piers[j]
      for(let y of [course-.343,upper-.268,roof-.412]){
         B(x,y,4.013,w-.617,.462,.102,terra,2)
         const n=Math.ceil((w-.642)/1.327),a=(w-.692)/n
         for(let i=0;i<n;i++)panel(x+(i+.5-n*.5)*a,y,4.082,a-.022,.414,A.tile)
      }
   }
}


// Slim rolled-iron windows hinge into the restaurant. The centre hotel
// doorway has two sets of receding brick and stone mouldings. Retain
// the polygonal crown of the arch below the address tablet.
function approach({H:h,near,glass}){
   const {B,R,G,F,panel,frame,sphere,lathe}=h
   B(0,-.503,.012,29.061,.906,7.507,slate,2)
   B(0,read-.203,.012,29.062,.374,7.471,walnut,8)
   B(0,course-.296,.021,29.066,.198,7.446,stone,2)
   for(let [x,w]of [[west+.523,1.049],[-11.459,1.302],[-4.742,1.105],[1.002,1.329],[8.24,1.242],[14.197,.761]]){
      B(x,4.025,3.632,w,8.866,.406,brick,1)
      B(x,.257,3.717,w+.113,.627,.433,plinth,2)
      B(x,4.23,3.67,w+.079,.209,.297,slate,2)
   }
   B(-12.828,4.146,3.621,1.735,.727,.308,slate,7)
   B(-12.838,3.357,3.689,1.587,.953,.286,0x312a25,7)
   for(let s of S)B(-12.865+s*.772,1.411,3.756,.098,2.963,.307,espresso,8)
   B(-12.873,2.823,3.751,1.591,.133,.212,espresso,8)
   if(near){
      panel(-12.862,3.352,3.853,1.511,.782,A.wine)
      for(let s of S)G(bistro+s*.724,0,front-.353,-s*Q,()=>{
         for(let x of [-.332,.332])B(x,1.359,.027,.066,2.727,.077,cedar,8)
         for(let y of [.163,.724,1.447,2.137,2.671])B(0,y,.032,.747,.094,.081,cedar,8)
         R(0,.881,.103,0,1.477,.103,.013,gilt,3)
         glass(0,1.456,.027,.704,2.323)
      })
   }
   function bay(x,z,a,w,y,H,n,kind){
      G(x,y,z,a,()=>{
         B(0,.243,.012,w,.554,.283,kind===2?brick:slate,kind===2?1:2)
         B(0,.536,.014,w+.076,.101,.347,iron,7)
         B(0,H-.111,-.014,w+.054,.257,.331,metal,7)
         if(!near){B(0,H*.5,0,w-.061,H-.041,.181,metal,4);return}
         glass(0,H*.5+.143,.012,w,H-.674)
         for(let j=0;j<=n;j++){
            const X=w*(j/n-.5)
            B(X,H*.5,.043,.089,H,.159,iron,7)
            B(X+.024,H*.5,.146,.024,H-.059,.07,oxide,7)
         }
         const bars=kind===2?[1.275,2.387]:kind===1?[.923,1.399,1.846,2.317,2.779,3.25]:[.89,2.643,3.318]
         for(let v of bars)B(0,v,.047,w-.053,.088,.163,kind===1?mocha:iron,7)
         for(let j=0;j<n;j++){
            const X=(j+.5-n*.5)*w/n
            if(kind!==2&&kind!==1)B(X,2.918,.072,.047,.58,.118,oxide,7)
            if(kind===2){
               B(X,H-.348,-.041,w/n-.091,.379,.083,mocha,8)
               for(let t=0;t<6;t++)B(X,H-.162-.071*t,-.123,w/n-.138,.04,.111,oak,8,0,.24)
            }
         }
      })
   }
   // West side, including the projected bay above the restaurant's
   // original sliding glazed garage doors.
   for(let s of S)B(west+.176,4.078,s*3.526,.417,8.534,.469,brick,1)
   bay(west,-.051,-Q,6.596,0,4.119,4,1)
   for(let z of [-2.191,2.114])panel(west-.2,1.552,z,1.024,.433,near?A.wine:ivory,-Q)
   bay(west-.677,-.012,-Q,4.221,read,3.754,3,2)
   for(let s of S){
      B(west+.111,6.04,s*2.964,.363,3.952,1.628,brick,1)
      B(west-.379,6.124,s*2.111,.884,3.799,.191,metal,7)
      B(west-.438,6.22,s*2.236,.639,2.721,.091,metal,4)
   }
   B(west+.047,4.172,-.051,.389,.592,7.667,0x584f45,7)
   B(west-.202,4.446,-.051,.371,.259,7.621,oxide,7)
   B(west-.228,4.681,.033,.107,.263,7.64,slate,7)
   B(west-.257,4.899,.038,.134,.083,7.691,oxide,7)
   if(near)for(let j=0;j<=17;j++){
      const z=(j-8.55)*.433
      B(west-.301,4.667,z,.074,.611,.038,metal,7)
      for(let t of S)R(west-.324,4.706,z,west-.322,4.887,z+t*.213,.012,bronze,11,4)
   }
   // Main picture windows, both levels.
   const bays=[[-7.993,5.716,5],[-1.954,4.582,4],[11.31,5.07,5]]
   for(let [x,w,n]of bays){
      bay(x,front-.085,0,w,0,4.111,n,0)
      bay(x,front-.032,0,w,read,3.581,n,2)
      B(x,4.223,3.847,w+.151,.353,.413,metal,7)
   }
   bay(bistro,front-.071,0,1.461,read,3.628,1,2)
   for(let [x,w]of [[-9.471,2.661],[-6.617,2.669],[-3.019,2.181]]){
      B(x,2.837,4.629,w,.062,1.911,red,6,0,.324)
      B(x,2.435,5.506,w,.217,.098,ruby,6)
      if(!near)continue
      B(x,2.302,5.53,w,.05,.09,0xbc5337,6)
      for(let s of S){
         R(x+s*(w*.49),2.363,3.946,x+s*(w*.49),2.397,5.469,.022,iron,7,6)
         R(x+s*(w*.47),2.784,3.937,x+s*(w*.47),2.397,5.469,.021,metal,7,6)
      }
      for(let j=1;j<7;j++)B(x+w*(j/7-.5),2.879,4.631,.012,.015,1.874,0xbb453b,6,0,.324)
   }
   // Return the limestone ground floor into the twin inset arches.
   for(let s of S){
      const x=gate+2.035*s
      bay(x,front-.087,0,1.293,0,4.254,1,0)
      B(x,4.599,3.859,1.393,1.083,.316,sand,2)
      if(near){
         R(x,4.607,4.016,x,4.607,4.073,.424,0x9c8e70,2,16)
         R(x,4.607,4.073,x,4.607,4.091,.352,oxide,7,16)
         for(let t of S)for(let j of S)R(x+t*.177,4.607+j*.177,4.09,x+t*.177,4.607+j*.177,4.114,.103,terra,2,8)
      }
      for(let u of [1.204,2.741]){
         B(gate+u*s,4.112,3.856,.216,8.14,.385,sand,2)
         B(gate+u*s,.217,3.868,.372,.561,.477,plinth,2)
      }
      B(gate+s*2.883,3.91,3.661,.384,8.368,.244,brick,1)
      B(gate+s*1.127,1.438,3.819,.352,2.835,.452,stone,2)
      for(let j=0;j<3;j++){
         const X=gate+s*(1.016+j*.163)
         B(X,1.486,3.778+j*.114,.127,2.924,.163,terra,2)
      }
   }
   B(gate,4.654,3.785,2.914,1.023,.36,sand,2)
   B(gate,5.156,3.866,5.809,.171,.464,stone,2)
   B(gate,4.171,3.879,5.833,.098,.373,terra,2)
   B(gate,3.889,3.643,2.98,.487,.426,brick,1)
   const crown=(r,h,d)=>Array.from({length:19},(_,j)=>{
      const a=PI*j/18
      return [gate+r*cos(a),2.697+h*sin(a)+.197*(1-abs(cos(a))),d]
   })
   for(let j=0;j<4;j++){
      const z=3.78+j*.111,r=.959+.139*j
      const a=crown(r,.742+.134*j,z),b=crown(r+.163,.909+.134*j,z)
      for(let i=0;i<a.length-1;i++){
         const u=a[i],v=a[i+1]
         F(u,b[i],b[i+1],v,j%2?stone:sand,2)
         F(u,v,[v[0],v[1],z-.128],[u[0],u[1],z-.128],terra,2)
         if(j===3&&near&&i%2===0)R(...u,...b[i],.006,plinth,2,4)
      }
   }
   bay(gate,3.672,0,5.266,4.754,3.437,3,2)
   if(!near){B(gate,1.817,3.817,1.971,3.629,.101,brass,3);return}
   panel(gate,4.688,4.017,2.757,.684,A.address)
   frame(gate,4.684,4.039,2.836,.761,.059,.091,terra,2)
   B(gate,2.674,3.739,2.017,.361,.26,brass,3)
   panel(gate,2.668,3.887,1.876,.294,A.logo)
   const arch=crown(.942,.771,3.716)
   for(let j=0;j<18;j++){
      const [x,y,z]=arch[j],[u,v]=arch[j+1]
      if(y>2.713&&v>2.713){
         const l=(x-gate+.946)/1.892,r=(u-gate+.946)/1.892
         F([u,2.694,z],[x,2.694,z],arch[j],arch[j+1],[2+r*377,233,(l-r)*377,271,14])
      }
   }
   for(let s of S)G(gate+s*.951,0,3.354,-Q*s,()=>{
      for(let x of [-.411,.411])B(x,1.249,.0,.078,2.524,.083,brass,3)
      B(0,.163,0,.886,.312,.089,brass,3)
      for(let y of [.437,1.012,1.568,2.067,2.426])B(0,y,0,.864,.073,.111,brass,3)
      R(-s*.36,.849,.117,-s*.36,1.446,.117,.021,brass,3,8)
      glass(0,1.36,0,.809,2.077)
   })
   for(let s of S){
      const x=gate+s*3.493
      B(x,2.164,4.002,.089,.634,.357,iron,7)
      const z=4.237
      lathe(x,2.141,z,[[.014,-.334],[.139,-.286],[.186,.178],[.127,.229]],cream,5,8)
      lathe(x,2.143,z,[[.233,.172],[.247,.211],[.089,.371],[.02,.428]],bronze,3,8)
      for(let j=0;j<7;j++){
         const a=TAU*j/7
         R(x+.141*cos(a),1.864,z+.141*sin(a),x+.196*cos(a),2.364,z+.196*sin(a),.012,iron,7,4)
      }
      B(x,3.395,3.893,.472,1.06,.086,brass,3)
      panel(x,3.399,3.954,.433,.983,A.logo,0)
   }
   panel(-11.461,5.87,3.893,1.092,1.531,A.wine)
   frame(-11.462,5.879,3.919,1.119,1.559,.029,.042,brass,3)
   for(let [x,w]of [[gate,1.989],[bistro,1.593]]){
      B(x,-.093,3.786,w,.185,.127,slate,2)
      const t=(u,z)=>[u,threshold(u,z)-main,z]
      for(let j=0;j<3;j++){
         const z=3.842+(5.192-3.842)*j/3,v=z+.45
         F(t(x-w*.5,z),t(x-w*.5,v),t(x+w*.5,v),t(x+w*.5,z),plinth,2)
      }
   }
}


// The common two-leaf bronze bank is repeated at exactly the same XZ
// on all three public stops. A single call panel serves both landings.
function elevator(o,d){
   const {B,panel,R}=o
   B(-1.987,1.991,-2.752,3.615,4.044,1.939,walnut,8)
   for(let [j,x]of [-2.818,-1.196].entries()){
      B(x,1.325,-1.716,1.441,2.643,.159,brass,3)
      B(x,1.219,-1.618,1.318,2.459,.092,night)
      for(let s of S){
         B(x+.312*s,1.192,-1.551,.611,2.374,.078,bronze,3)
         B(x+.312*s,1.221,-1.497,.497,2.109,.061,0x8b693d,11)
         B(x+.312*s,.204,-1.458,.56,.11,.033,brass,3)
         for(let t of S)B(x+s*.312+t*.198,1.251,-1.454,.021,1.923,.032,gilt,11)
      }
      panel(x,2.844,-1.742,1.331,.238,label(d))
      R(x,3.151,-1.763,x,3.151,-1.72,.076,lit,5,10)
   }
   B(-2.003,1.189,-1.499,.134,.462,.084,brass,3)
   for(let t of S)R(-2.003,1.209+t*.062,-1.463,-2.003,1.209+t*.062,-1.43,.033,t>0?cream:bronze,t>0?5:11,10)
}
function books(o,x,z,a,w=1.227,H=2.68,n=0,y=.062){
   const {G,B,panel}=o
   G(x,y,z,a,()=>{
      B(0,H*.5,-.119,w-.024,H,.237,walnut,8)
      for(let s of S)B(s*(w*.5-.027),H*.5,.139,.054,H,.334,cedar,8)
      for(let j=0;j<3;j++){
         const Y=(j+.5)*H/3
         panel(0,Y,.079,w-.051,H/3-.033,shelf(n+j))
         for(let i=-1;i<=1;i++)B(0,Y+(i+.5)*H/9,.124,w-.119,.027,.173,mocha,8)
      }
      B(0,H-.021,.163,w+.034,.087,.448,espresso,8)
      B(0,.046,.147,w-.155,.114,.294,espresso,8)
   })
}
function softSeat(o,x,z,a,w,c,t=0){
   const {B,G,R}=o
   G(x,0,z,a,()=>{
      for(let j of S)for(let s of S)B(j*(w*.5-.104),.134,.254*s,.056,.251,.064,espresso,8)
      B(0,.271,0,w,.17,.717,espresso,8)
      B(0,.432,.014,w-.022,.201,.789,c,6)
      B(0,.691,-.318,w,.745,.156,c,6,0,-.095)
      B(0,1.058,-.351,w-.019,.024,.106,0xd0b483,6)
      if(t)for(let s of S)B(s*(w*.5-.051),.53,-.04,.145,.419,.728,c,6)
      if(w>1.36){
         B(0,.43,.398,.012,.192,.017,0xae9066,6)
         for(let s of S)B(s*w*.346,.767,-.155,.412,.414,.18,s>0?moss:wheat,6,.141*s,-.163,.198*s)
      }
      for(let i=0,n=Math.floor(w/.344);i<n;i++)R((i+.5-.5*n)*w/n,.788,-.241,(i+.5-.5*n)*w/n,.788,-.218,.027,bronze,11,5)
   })
}
function bouquet(o,x,y,z,h=.386,s=0){
   const {R,sphere,lathe}=o
   lathe(x,y,z,[[.071,0],[.085,h*.24],[.069,h*.391],[.041,h*.531],[.048,h*.553]],0x797757,15,8)
   for(let j=0;j<5;j++){
      const a=j*2.414,x1=x+.083*cos(a),z1=z+.091*sin(a),Y=y+h*(.904+.131*sin(3.31*j))
      R(x,y+h*.476,z,x1,Y,z1,.005,leaf,10,4)
      sphere(x1,Y,z1,.057,.054,.047,s?cream:j%2?0xce3154:0x8c113c,6)
   }
}
function lamp(o,x,y,z,r=.294){
   const {lathe,sphere}=o
   lathe(x,y,z,[[.133,0],[.132,.042],[.081,.052],[.041,.174],[.021,.294],[.013,.478]],brass,3,10)
   lathe(x,y,z,[[r,.374],[r,.389],[.084,.621],[.06,.647]],cream,5,14)
   sphere(x,y+.67,z,.025,.043,.024,bronze,3)
}
function reception({D:d}){
   const {B,G,panel,frame,R,lathe}=d
   B(0,-.0655,-.061,28.903,.131,7.611,0xdac3a4,9)
   B(0,3.937,-.089,28.864,.086,7.311,0xf7ecda,18)
   B(1.119,1.746,-2.622,1.968,3.873,2.114,walnut,8)
   B(5.478,1.949,-3.536,17.897,4.106,.211,cedar,8)
   elevator(d,0)
   // The three-sided seating nook is flanked by paired bookcases.
   for(let [j,x]of [1.206,6.888].entries()){
      books(d,x,-.585,0,1.193,3.448,3*j)
      B(x,1.83,-2.174,1.122,3.968,3.238,walnut,8)
      for(let i=0;i<3;i++)B(x+(j?-.581:.581),1.926,-.924-.94*i,.067,3.781,.902,mocha,8)
      softSeat(d,j?5.881:2.215,-1.382,j?-Q:Q,1.226,0xdfceb1)
      const U=j?5.884:2.217
      B(U,.367,-2.873,.606,.628,.653,walnut,8)
      B(U,.719,-2.873,.646,.068,.683,oak,8)
      lamp(d,U,.757,-2.871)
      for(let i=0;i<4;i++)B(U,.803+.043*i,-2.626,.223,.041,.169,[red,olive,navy,wine][i],6,i*.24)
   }
   for(let j=0;j<5;j++)B(2.238+j*.904,1.78,-3.381,.893,3.567,.068,mocha,8)
   softSeat(d,4.052,-2.929,0,2.512,0xe5cfab)
   frame(4.054,2.097,-3.229,2.397,1.426,.084,.094,gilt,3)
   panel(4.054,2.097,-3.212,2.244,1.274,A.picture)
   for(let x of [3.54,4.568]){
      B(x,.541,-1.928,.643,.063,.503,oak,8)
      for(let s of S)for(let t of S)B(x+.249*s,.259,-1.928+.186*t,.036,.518,.041,oak,8)
      B(x,.581,-1.928,.287,.021,.205,navy,6,.191)
   }
   B(4.047,.014,-1.934,4.166,.014,2.787,0xb39a70,12)
   // Small brass catalogue pulls behind a stone desk.
   B(10.672,1.954,-3.269,6.429,3.937,.408,mocha,8)
   for(let j=0;j<4;j++)for(let t=0;t<3;t++)
      panel(8.943+j*1.191,1.454+t*.497,-3.047,1.187,.481,A.cards)
   frame(10.731,1.943,-3.029,4.946,1.613,.064,.104,cedar,8)
   B(10.578,.527,-1.741,5.572,1.044,.619,0xdcc5a1,2)
   B(10.574,1.079,-1.737,5.662,.093,.685,0xe2d6c2,15)
   B(10.573,.109,-1.421,5.472,.158,.094,brass,3)
   for(let j of [-1,1]){
      const x=10.507+j*1.173
      B(x,1.221,-1.807,.377,.241,.048,iron,7,0,.087)
      B(x,1.139,-1.896,.313,.043,.132,espresso,8)
      B(x+.47,1.136,-1.497,.377,.016,.188,mocha,8)
      B(x+.47,1.154,-1.485,.341,.009,.16,ivory)
   }
   bouquet(d,8.314,1.132,-1.708,.683)
   for(let i=0;i<11;i++)B(12.481+.068*i,1.304,-1.673,.062,.374+.117*sin(i*1.757),.207,[oak,navy,wine,olive][i%4],8)
   B(14.026,2.053,-.128,.367,3.912,7.492,walnut,8)
   for(let i=0;i<3;i++)books(d,13.789,-1.264+1.486*i,-Q,1.448,2.793,2*i)
   softSeat(d,11.364,2.974,PI,2.871,0x744131,1)
   for(let x of [1.201,6.769,12.47]){
      B(x,3.614,-1.738,.164,.418,3.864,mocha,8)
      B(x,3.707,-1.682,.284,.033,3.969,cream,5)
   }
   for(let z of [.421,-3.138]){
      B(4.039,3.591,z,5.406,.239,.162,mocha,8)
      B(4.042,3.696,z,5.427,.039,.301,lit,5)
   }
   for(let j=0;j<6;j++)for(let z of [-2.114,.072,2.191]){
      R(1.224+j*2.187,3.851,z,1.224+j*2.187,3.923,z,.074,cream,5,8)
   }
   // Perimeter timber trims and the light over the reception hall.
   for(let y of [3.311,3.372])lathe(7.212,y,.759,[[.968,0],[.978,.027],[.943,.03],[.941,0]],bronze,3,28)
   for(let j=0;j<6;j++){
      const x=7.212+.96*sin(j*TAU/6),z=.759+.96*cos(j*TAU/6)
      R(x,3.361,z,x,3.923,z,.013,brass,3,4)
      R(x,3.266,z,x,3.371,z,.067,cream,5,8)
   }
}
function tableware(o){
   const {B,R,lathe}=o
   lathe(0,0,0,[[.112,.0],[.137,.029],[.141,.036],[.101,.019],[0,.016]],white,6,12)
   B(0,.038,0,.172,.031,.081,ivory,6)
   for(let s of S){
      B(s*.173,.007,.0,.018,.013,.189,silver,11)
      B(s*.173,.012,.082,.031,.012,.062,silver,11)
   }
   lathe(.111,0,.154,[[.042,.003],[.038,.008],[.011,.012],[.008,.081],[.045,.106],[.05,.177],[.049,.192]],0xc1afa1,15,8)
}
function meals(o,d){
   const {B,R,instances}=o,top=[],china=[]
   for(let [id,x,z,w]of tables){
      if(id!==d)continue
      top.push([x,0,z,0,w/.801,1,1])
      for(let s of S)china.push([x+s*.218,.772,z,s>0?0:PI])
      if(!d||x< -7.446)bouquet(o,x,.772,z,.287,d)
   }
   instances('Library Hotel · dining surfaces',top,({B,R})=>{
      B(0,.732,0,.799,.079,.727,d?espresso:walnut,8)
      B(0,.695,0,.726,.021,.654,brass,11)
      R(0,.022,0,0,.689,0,.066,iron,7,7)
      R(0,.0,0,0,.044,0,.289,bronze,11,9)
   })
   instances('Library Hotel · place settings',china,tableware)
   instances('Library Hotel · upholstered side chairs',chairs.filter(q=>q[0]===d).map(([,x,z,a])=>[x,0,z,a]),({B,R})=>{
      for(let j of S)for(let t of S){
         R(.197*j,.0,.199*t,.168*j,.483,.181*t,.024,cedar,8,5,.031)
         if(t<0)R(.167*j,.452,-.181,.209*j,.978,-.258,.028,oak,8,5)
      }
      B(0,.426,.033,.42,.094,.413,d?0xe6d7b8:0x6e412c,6)
      B(0,.739,-.244,.389,.432,.063,d?0xe1c9a1:espresso,6,0,-.147)
      B(0,.981,-.275,.477,.057,.081,oak,8)
   })
}



// Leather front bows toward the guest by 19 cm between the end caps.
// The polished ledge and its reading lights follow the same curve.
function tuftedFront({F,R,B},w){
   const count=32,z=x=>.286+.192*(1.-4*x*x/(w*w))
   for(let j=0;j<count;j++){
      const x=w*(j/count-.5),u=x+w/count,p=z(x),q=z(u)
      const panel=(y,h,d,t,c)=>F([x,y,p+d],[u,y,q+d],[u,h,q+d],[x,h,p+d],c,t)
      panel(.018,.143,-.009,3,bronze)
      panel(.138,.806,.005,20,0xa76131)
      panel(.807,.852,.012,3,bronze)
      panel(.846,.994,-.045,8,oak)
      panel(.91,.953,-.033,5,amber)
      panel(.992,1.09,.017,21,0x936132)
      F([x,1.09,p+.017],[u,1.09,q+.017],[u,1.09,-.262],[x,1.09,-.262],0x82603a,21)
      for(let y of [.786,1.083])R(x,y,p+.019,u,y,q+.019,y>.85?.019:.013,brass,3,5)
      if(j%2)R(x,.897,p-.029,x,.974,p-.029,.014,cream,5,6)
   }
   for(let s of S){
      B(s*w*.499,.486,.153,.073,.986,.373,walnut,8)
      B(s*w*.497,1.025,.033,.111,.117,.523,brass,3)
   }
}
// The Madison & Vine counter faces the windows on 41st. Cellar doors
// and the small vestibule beside the restaurant are represented closed.
function cellarBar(o,x,z,a,w,roof=false){
   const {B,G,R,panel,instances}=o
   G(x,0,z,a,()=>{
      const drinks=[],stems=[],chairs=[]
      const put=(u,y,d,j)=>{
         const l=.76+.176*sin(j*1.776),v=.79+.165*cos(j*.874)
         drinks.push([u,y,d,0,l,v,l,[0x392417,0x253127,0x1d281f,0x884429,0x3d542c,0x532524][j%6]])
      }
      B(0,1.738,-1.446,w+.092,3.581,.347,walnut,8)
      const n=roof?4:5
      for(let j=0;j<n;j++){
         const X=(j+.5-n*.5)*w/n,L=w/n
         B(X,1.977,-1.219,L-.114,1.879,.089,0x8a6949,15)
         B(X,2.857,-1.184,L-.212,.041,.106,lit,5)
         for(let i=0;i<3;i++){
            const y=1.199+.48*i
            B(X,y,-1.079,L-.137,.047,.244,oak,8)
            for(let t=0;t<6;t++)put(X+(t-2.5)*L*.128,y+.024,-1.018,18*j+6*i+t)
            B(X,y-.021,-.966,L-.136,.032,.025,brass,11)
         }
         for(let s of S)B(X+L*.47*s,1.947,-1.197,.066,2.296,.334,cedar,8)
         if(!roof){
            for(let s of S){
               B(X+s*L*.231,2.854,-1.019,L*.823,.079,.331,cedar,8,0,0,-s*1.014)
               B(X+s*L*.231,2.55,-1.006,L*.823,.063,.293,oak,8,0,0,-s*1.014)
            }
         }
      }
      B(0,.506,-1.161,w,1.021,.623,cedar,8)
      B(0,1.073,-1.147,w+.04,.143,.679,0xa87b53,15)
      if(roof){
         B(0,.477,-.056,w,.945,.393,espresso,8)
         tuftedFront(o,w)
         bouquet(o,-2.176,1.097,.084,.647)
         bouquet(o,2.072,1.097,.084,.724)
      }else{
         B(0,.502,.037,w,1.006,.486,mocha,8)
         B(0,1.033,.086,w+.099,.103,.647,0xc7bba5,15)
         B(0,1.072,.431,w+.129,.051,.073,brass,3)
         B(0,.959,.289,w-.122,.037,.092,brass,3)
         R(-w*.477,.191,.446,w*.477,.191,.446,.032,brass,3,8)
      }
      const count=roof?7:9
      for(let i=0;i<count;i++){
         const u=(i+.5-count*.5)*w/count
         if(!roof||i!==1&&i!==5)for(let t of S)stems.push([u+t*.114,roof?1.092:1.087,.017,0])
         if(i%3===0)put(u,1.092,.078,4*i+6)
         if(!roof)chairs.push([u,0,.673,PI])
      }
      if(!roof)for(let j=0;j<count*2;j++)B((j+.5-count)*w/(2*count),.473,.293,.036,.888,.041,elm,8)
      instances('Library Hotel · bistro bottles',drinks,({lathe,R})=>{
         lathe(0,0,0,[[.052,0],[.065,.031],[.062,.222],[.053,.254],[.019,.298],[.021,.406]],0xf2ece6,15,7)
         R(0,.089,0,0,.164,0,.067,0xffedcc,14,7)
      })
      instances('Library Hotel · stemware',stems,({lathe})=>{
         lathe(0,0,0,[[.047,0],[.04,.008],[.008,.016],[.007,.106],[.054,.146],[.058,.197],[.049,.232]],0xb5b1a0,15,7)
      })
      if(chairs.length)instances('Library Hotel · counter stools',chairs,({B,R})=>{
         for(let s of S)for(let t of S){
            R(s*.201,.014,t*.198,s*.155,.749,t*.144,.021,walnut,8,5)
            if(s>0)R(-.184,.241,t*.186,.184,.241,t*.186,.016,brass,11,5)
            if(t<0)R(s*.15,.739,-.156,s*.179,1.157,-.211,.021,walnut,8,5)
         }
         B(0,.748,0,.394,.091,.402,0x794733,6)
         B(0,1.042,-.223,.36,.263,.049,walnut,8,0,-.126)
      })
   })
}
function bistroRoom({D:d}){
   const {B,R,panel}=d
   cellarBar(d,-8.721,-2.155,0,6.984)
   for(let [a,b]of [[back,.851],[2.44,front]]){
      B(divider,1.983,(a+b)*.5,.139,4.061,b-a,cedar,8)
      B(divider-.047,.473,(a+b)*.5,.174,.983,b-a-.026,espresso,8)
   }
   B(divider,3.263,1.634,.18,1.557,1.677,mocha,8)
   B(-4.499,1.788,-2.257,1.297,3.717,2.867,walnut,8)
   for(let j=0;j<6;j++)B(-4.903+.162*j,1.629,-.8,.068,.299,.066,brass,3)
   for(let s of S)B(-4.474+s*.446,1.49,-.722,.121,.796,.137,cream,5)
   B(-13.186,1.982,-3.263,2.303,3.963,.653,oak,8)
   books(d,-13.197,-2.927,0,1.549,2.617,5,.762)
   for(let t of [-1,0,1]){
      const x=-9.131+t*3.188
      B(x,3.763,-.323,2.936,.237,5.944,0xc39867,18)
      B(x,3.626,-.339,2.725,.057,5.343,0x9d6b42,8)
      for(let s of S){
         B(x,3.552,-.326+s*2.864,2.935,.144,.277,cream,18)
         B(x+s*1.485,3.693,-.327,.197,.433,5.749,ivory,18)
         for(let j=0;j<3;j++)R(x+.617*s,3.53,-2.479+j*2.262,x+.617*s,3.604,-2.479+j*2.262,.078,cream,5,9)
      }
   }
   for(let x of [-11.421,-5.191]){
      B(x,1.729,3.468,.743,3.581,.223,0xd6bd8e,2)
      B(x,1.831,3.316,.231,.947,.096,brass,3)
      B(x,1.841,3.25,.164,.713,.101,cream,5)
   }
   meals(d,0)
}
// The carpeted reading room faces Madison. The furniture is scaled to
// maintain a passage between the window tables and cushioned recesses.
function readingRoom({L:l}){
   const {B,panel,R,F,G,lathe,sphere,instances}=l
   G(0,read,0,0,()=>{
      const y=3.276
      B(0,-.049,.009,28.921,.098,7.456,0xc39d6b,12)
      B(-6.219,3.517,-.021,16.115,.139,7.439,0xf2dfb8,18)
      B(8.104,1.624,-2.737,12.366,3.714,1.991,0x372319,8)
      B(8.041,3.539,-.026,12.472,.149,7.423,0xe6dbbf,18)
      B(14.108,1.743,.011,.284,3.631,7.349,walnut,8)
      B(8.21,1.72,.984,.332,3.711,5.453,walnut,8)
      for(let i=0;i<8;i++){
         const x=2.672+1.452*i
         books(l,x,-1.668,0,1.404,2.839,i+1)
         R(x,3.44,1.72,x,3.467,1.72,.095,cream,5,7)
      }
      for(let x of [4.64,11.268]){
         softSeat(l,x,1.717,0,2.64,wheat,1)
         for(let s of S){
            B(x+1.752*s,.326,1.731,.602,.632,.605,walnut,8)
            lamp(l,x+1.752*s,.648,1.737,.244)
         }
      }
      elevator(l,1)
      B(-8.997,1.698,-3.527,10.394,3.374,.392,mocha,8)
      for(let [j,x]of rr.entries()){
         B(x,1.491,-3.232,1.831,2.927,.203,0xb9925c,6)
         for(let t of S)B(x+t*.911,1.446,-3.141,.122,2.959,.286,cedar,8)
         for(let row=0;row<9;row++)for(let col=0;col<6;col++){
            const a=x+(col-2.5)*.258,h=.769+row*.239
            B(a,h,-3.117,.246,.224,.064,0xd5ad74,6)
            if((row+col)%2===0)R(a+.123,h+.112,-3.141,a+.123,h+.112,-3.091,.029,0x875d39,11,5)
         }
         B(x,.326,-3.072,1.829,.398,.559,0xd5af7b,6)
         const X=x+1.511
         books(l,X,-3.129,0,1.128,2.804,j*3)
         B(X,3.102,-3.079,1.213,.358,.501,mocha,8)
         R(X,3.213,-2.904,X,2.912,-2.751,.021,brass,3,6)
         lathe(X,2.826,-2.747,[[.093,0],[.046,.129],[.018,.162]],lit,5,8)
      }
      // Raised keyboard cover, hinged lid and feet of the small grand.
      G(-13.443,0,1.598,-Q,()=>{
         B(0,.841,0,1.424,.347,1.337,night,15)
         B(.184,.846,-.728,1.013,.311,.367,iron,15)
         B(0,.776,.761,1.406,.181,.396,night,7)
         B(0,.876,.826,1.311,.032,.224,ivory)
         for(let j=0;j<41;j++)if(![2,6].includes(j%7))B((j-20)*.031,.911,.787,.017,.036,.114,night)
         for(let s of S)B(s*.59,.351,.527,.077,.723,.084,iron)
         B(.28,.369,-.749,.074,.776,.067,iron)
         B(0,1.074,-.039,1.46,.069,1.556,iron,15)
         B(0,1.173,.648,.914,.328,.038,iron,7,0,.346)
      })
      B(1.475,1.679,-.156,.625,3.472,6.823,mocha,8)
      for(let x of [-.502,.404]){
         B(x,.488,2.819,.861,.969,1.012,walnut,8)
         B(x,1.001,2.821,.866,.085,1.12,0x9c8364,15)
         B(x,1.263,2.909,.604,.456,.359,iron,7)
         B(x,1.518,2.91,.611,.147,.397,silver,11)
         for(let s of S)R(x+.112*s,1.067,2.557,x+.112*s,1.194,2.557,.074,cream,6,9)
      }
      B(.447,1.71,-2.533,1.187,3.655,2.128,cedar,8)
      books(l,.476,-1.447,0,1.146,2.863,7)
      for(let j=0;j<6;j++)B(-14.321+j*3.01,y,-.083,.264,.382,7.348,0xeedcc0,18)
      for(let z of [-3.412,.021,3.426])B(-6.846,y-.073,z,15.788,.248,.261,0xebd5b3,18)
      const pendants=[]
      for(let j=0;j<5;j++)for(let z of [-1.746,1.714])pendants.push([-12.813+j*3.01,y,z,0])
      instances('Library Hotel · reading room pendants',pendants,({R,lathe})=>{
         lathe(0,0,0,[[.043,-.56],[.26,-.493],[.338,-.376],[.367,-.218],[.362,-.143]],cream,5,16)
         R(0,-.136,0,0,.15,0,.107,bronze,3,8)
         for(let y of [-.529,-.41,-.196]){
            const r=y<-.5?.202:y<-.3?.344:.39
            R(0,y-.024,0,0,y+.016,0,r,bronze,11,12)
         }
         for(let j=0;j<10;j++){
            const a=j*TAU/10
            R(.214*sin(a),-.54,.214*cos(a),.399*sin(a),-.21,.399*cos(a),.014,brass,11,5)
         }
      })
      meals(l,1)
   })
}


// The public plan is oriented with 41st Street along its upper edge.
// From the lifts the Poetry Garden is on the Madison side and the
// Writer's Den beyond the bar, with a separate glazed terrace.
function terrace({H:h,near,glass}){
   const {B,G,F,R,panel}=h
   const top=roof+3.636
   // Transparent canopy and mullions are part of the shell so the
   // sloping and barrel-roof silhouettes survive interior culling.
   B(0,roof-.096,0,28.769,.208,7.574,0x978974,19)
   B(0,roof+.537,3.629,29.108,1.076,.319,brick,1)
   B(0,roof+1.121,3.577,29.132,.189,.468,stone,2)
   B(west+.177,roof+.537,-.001,.32,1.094,7.249,brick,1)
   B(west+.189,roof+1.129,.006,.442,.176,7.184,terra,2)
   B(0,roof+1.983,back+.151,28.985,3.97,.339,brick,1)
   B(east-.184,roof+1.955,-.703,.315,3.971,5.633,brick,1)
   B(-.114,top-.099,-.013,7.373,.296,7.314,brick,1)
   B(-.129,roof+1.674,3.483,7.24,3.591,.165,brick,1)
   B(8.902,top+.054,-1.489,10.614,.177,4.379,terra,2)
   for(let x of piers)for(let s of S){
      // Small Gothic gables, as visible from the outside tables.
      B(x+s*.35,roof+1.611,3.622+s*.007,.982,.179,.419,stone,2,0,0,-s*.754)
      B(x+s*.374,roof+1.456,3.628+s*.007,.764,.24,.338,brick,1,0,0,-s*.755)
   }
   for(let z of [-2.519,-.014,2.491])for(let s of S)
      B(-14.354+s*.008,roof+1.497,z+s*.338,.383,.207,.97,sand,2,0,.778*s)
   const panes=(x,y,z,w,H,a=0,rx=0)=>{
      if(!near){B(x,y,z,w,H,.037,oxide,4,a,rx);return}
      glass(x,y,z,w,H,a,rx)
   }
   const W=7.092,X=-7.303,y0=roof+2.591
   for(let j=0;j<6;j++){
      const t=j*Q/6,u=(j+1)*Q/6
      const row=a=>[y0+1.661*sin(a),-1.037+1.66*cos(a)]
      const [y,z]=row(t),[v,w]=row(u)
      const length=hypot(z-w,y-v)
      panes(X,(y+v)*.5,(z+w)*.5,W,length,0,atan2(w-z,v-y))
      for(let i=0;i<7;i++){
         const x=X+(i-3)*W/6
         R(x,y,z,x,v,w,.041,metal,7,6)
      }
      if(j%3===0)B(X,v,w,W,.043,.049,metal,7)
   }
   panes(X,y0+1.654,-2.377,W,2.673,0,-Q)
   panes(X,roof+1.31,.619,W,2.602)
   for(let i=0;i<7;i++){
      const x=X+(i-3)*W/6
      B(x,roof+1.335,.631,.053,2.673,.069,slate,7)
      B(x,y0+1.656,-2.394,.072,.066,2.765,metal,7)
   }
   for(let y of [.314,1.172,2.561])B(X,roof+y,.622,W+.044,.061,.087,metal,7)
   for(let [x,center]of [[-10.847,-1.511],[-3.763,-.476]]){
      for(let [a,b]of [[back+.187,center-.767],[center+.767,.619]]){
         if(b<=a+.03)continue
         panes(x,roof+1.406,(a+b)*.5,b-a,2.797,Q)
         for(let y of [.167,1.102,2.621])B(x,roof+y,(a+b)*.5,.087,.071,b-a,iron,7)
      }
      panes(x,roof+3.297,-1.727,3.776,1.487,Q)
      for(let s of S)B(x,roof+1.362,center+s*.778,.097,2.763,.088,metal,7)
      B(x,roof+2.677,-1.37,.135,.133,4.076,iron,7)
      for(let j=0;j<5;j++)B(x,roof+3.385,-3.143+j*.727,.059,1.391,.047,slate,7)
   }
   const X2=8.893,D=10.601
   panes(X2,roof+2.213,3.413,D,2.173)
   panes(X2,roof+3.479,2.041,D,2.883,0,-Q+.187)
   for(let i=0;i<9;i++){
      const x=X2+(i-4)*D/8
      B(x,roof+2.194,3.419,.071,2.224,.084,iron,7)
      B(x,roof+3.474,2.047,.07,.094,2.876,metal,7,0,.187)
   }
   panes(14.171,roof+1.859,2.003,2.831,3.248,Q)
   B(X2,roof+3.219,3.427,D,.086,.119,iron,7)
   B(X2,roof+1.205,3.415,D,.081,.126,iron,7)
   B(3.498,roof+1.821,2.007,.151,3.712,2.991,brick,1)
}
function roofBar({U:u}){
   const {B,panel,G,R,frame}=u
   G(0,roof,0,0,()=>{
      B(-.108,1.702,3.362,7.042,3.452,.098,mocha,8)
      B(-.084,3.449,-.137,7.013,.142,6.887,white,18)
      elevator(u,2)
      B(1.813,1.803,-2.697,3.429,3.621,1.982,walnut,8)
      for(let j=0;j<7;j++)B(.339+j*.487,1.694,-1.713,.451,3.364,.089,cedar,8)
      B(1.588,1.302,-1.636,1.169,2.589,.119,mocha,8)
      frame(1.611,1.302,-1.533,1.256,2.662,.06,.084,brass,3)
      B(1.148,1.145,-1.484,.078,.374,.064,brass,3)
      panel(1.593,2.219,-1.541,.727,.112,A.bar)
      B(3.523,1.828,-2.371,.143,3.742,2.531,walnut,8)
      B(3.527,1.859,.527,.191,3.843,.309,cedar,8)
      B(3.514,3.039,-.311,.174,1.132,1.731,mocha,8)
      B(3.623,3.46,-1.448,.112,.288,4.241,cedar,8)
      B(-3.751,1.831,2.043,.137,3.612,2.917,walnut,8)
      cellarBar(u,-.251,1.806,PI,6.273,true)
      for(let j=0;j<5;j++)for(let z of [-1.183,1.669])
         R(-2.906+j*1.41,3.32,z,-2.906+j*1.41,3.388,z,.064,cream,5,8)
   })
}
function poetry({U:u}){
   const {B,G,R,lathe,panel,instances}=u
   G(0,roof,0,0,()=>{
      B(-7.306,2.124,-3.549,7.021,4.417,.143,0xd4ad6c,18)
      for(let [j,X]of [-8.895,-5.898].entries()){
         softSeat(u,X,-2.987,0,2.754,navy)
         B(X,1.731,-3.389,1.892,.559,.112,oak,8)
         B(X,1.73,-3.309,1.761,.443,.066,0x998a7a,15)
         for(let s of S){
            softSeat(u,X+s*.544,-.298,PI,.812,moss,1)
            const x=X+.532*s
            B(x,.427,-1.951,.838,.055,.546,0xe3d4ad,2)
            for(let t of S)B(x+.305*t,.226,-1.948,.036,.452,.393,bronze,3)
            lathe(x,.468,-1.958,[[.058,0],[.064,.103],[.053,.119]],0xd69349,15,7)
         }
      }
      for(let i=0;i<20;i++){
         const x=-10.605+i*.346
         B(x,2.067,-3.447,.021,4.129,.03,0xc99a54,2)
      }
      for(let X of [-10.534,-4.192]){
         lathe(X,0,-3.119,[[.223,0],[.321,.603],[.332,.703]],slate,7,10)
         for(let j=0;j<3;j++){
            const x=X+.221*sin(j*2.4),z=-3.137+.201*cos(j*2.4),Y=1.683+j*.41
            R(X,.616,-3.121,x,Y,z,.035,oak,8,6,.028)
            for(let i=0;i<12;i++){
               const a=i*2.4,H=Y+.193*sin(i*3.715)
               const x1=x+.351*cos(a),z1=z+.331*sin(a)
               R(x,Y,z,x1,H,z1,.009,olive,10,4)
               R(x1,H,z1,x1+.284*cos(a),H-.427,z1+.307*sin(a),.042,i%2?leaf:moss,10,4,.003)
            }
         }
      }
      const seats=[],tables=[]
      for(let x of [-12.317,-9.527,-6.737]){
         seats.push([x,0,3.014,PI])
         tables.push([x,0,2.291,0])
      }
      for(let z of [-2.236,.031,2.298]){
         seats.push([-13.798,0,z,Q,.843,1,.894])
         tables.push([-13.176,0,z,Q])
      }
      instances('Library Hotel · striped terrace benches',seats,({B})=>{
         for(let s of S){
            for(let t of S)B(.889*s,.246,.273*t,.081,.503,.067,oak,8)
            B(.917*s,.648,-.058,.108,.093,.732,oak,8)
            B(.913*s,.478,.198,.074,.297,.061,oak,8)
         }
         B(0,.363,0,1.896,.093,.702,oak,8)
         B(0,.932,-.281,1.943,.114,.081,oak,8)
         for(let j=0;j<17;j++)B((j-8)*.108,.665,-.282,.078,.427,.063,0x9e754d,8)
         B(0,.455,.019,1.784,.107,.592,yellow,6)
         for(let j=-4;j<=4;j++){
            B(0,.514, .019+j*.064,1.768,.014,.028,j%2?white:0xe8c962,6)
            if(j===0)B(0,.456,.319,1.771,.024,.025,0xe8c962,6)
         }
      })
      instances('Library Hotel · terrace drinks tables',tables,({lathe,R})=>{
         lathe(0,0,0,[[.179,0],[.181,.024],[.034,.043],[.027,.401],[.156,.431],[.254,.441],[.246,.483],[0,.483]],0x487065,11,12)
         R(-.096,.488,0,-.096,.589,0,.045,lit,15,8)
         R(.071,.49,.091,.071,.603,.091,.056,amber,15,8)
      })
   })
}
function den({U:u,glass}){
   const {B,G,R,panel,frame,lathe,sphere}=u
   G(0,roof,0,0,()=>{
      B(8.946,1.757,-3.487,10.738,3.637,.133,walnut,8)
      B(8.937,3.542,-1.46,10.672,.141,4.411,0xefe6ca,18)
      B(8.929,.017,-1.374,10.491,.019,4.187,0x8a7156,12)
      B(13.848,1.79,-.883,.595,3.721,3.161,walnut,8)
      B(12.872,1.745,-2.882,1.964,3.814,1.214,mocha,8)
      for(let j=0;j<4;j++){
         const x=8.653+j*.889
         B(x,1.901,-3.291,.877,3.816,.201,mocha,8)
         if(j>2)continue
         frame(x,1.727,-3.123,.56,.743,.042,.094,bronze,3)
         panel(x,1.714,-3.12,.476,.672,A.picture)
      }
      for(let x of [4.63,7.841])books(u,x,-3.197,0,1.174,2.739,Math.floor(x),.133)
      // Polished black fireplace in a full-height mahogany pier.
      B(6.18,1.802,-3.119,1.955,3.619,.724,walnut,8)
      B(6.192,.634,-2.729,1.699,1.249,.191,night)
      B(6.182,.452,-2.6,1.364,.833,.096,0x110e0b)
      B(6.184,.973,-2.492,1.92,.063,.367,iron,7)
      for(let i=-3;i<=3;i++)R(5.63,.156+.032*i,-2.574+i*.027,6.697,.118,-2.602+i*.027,.053,espresso,8,7)
      softSeat(u,9.888,-2.971,0,3.274,0xc37a38,1)
      softSeat(u,5.926,-1.448,PI,2.231,orange,1)
      softSeat(u,13.105,-.677,-Q,.987,moss,1)
      for(let x of [6.814,9.637,10.653]){
         lathe(x,0,-1.583,[[.404,0],[.401,.066],[.34,.286],[.436,.331],[.434,.39],[0,.389]],walnut,8,13)
         lathe(x,.399,-1.611,[[.05,0],[.057,.12],[.045,.126]],lit,15,8)
      }
      for(let j=0;j<2;j++){
         const x=5.461+j*5.739
         R(x,0,-2.774,x,1.72,-2.774,.017,brass,3,7)
         sphere(x,1.713,-2.778,.142,.146,.137,cream,5)
      }
      for(let [x,w]of [[4.479,1.889],[8.756,2.963],[13.012,2.112]]){
         B(x,.317,.61,w,.646,.186,mocha,8)
         B(x,3.047,.614,w,.84,.202,brick,1)
         B(x,3.009,.496,w-.023,.829,.074,walnut,8)
         for(let s of S)B(x+s*(w*.5-.074),1.618,.616,.151,2.167,.226,cedar,8)
         for(let s of [-1,0,1])B(x+s*w*.251,1.642,.614,.059,2.187,.131,iron,7)
         for(let y of [.638,2.147,2.627])B(x,y,.614,w-.136,.079,.22,metal,7)
         glass(x,1.643,.611,w-.18,2.017)
         B(x,.665,.449,w+.013,.07,.143,oak,8)
         B(x,1.934,.787,.081,.298,.269,iron,7)
         R(x,1.946,.889,x,1.946,.967,.174,cream,5,11)
      }
      for(let x of [6.472,11.124]){
         B(x,3.142,.63,1.979,.975,.206,iron,7)
         for(let s of S){
            B(x+s*.865,1.32,.625,.122,2.696,.169,metal,7)
            B(x+s*.803,1.323,.605,.04,2.661,.093,bronze,3)
         }
         B(x,2.686,.676,1.886,.135,.23,brass,3)
      }
      // Tea tables in the glazed room with cane-backed settees.
      for(let x of [4.384,8.891,13.311]){
         B(x,.269,2.223,.661,.461,1.792,walnut,8)
         B(x,.458,2.233,.759,.196,1.736,sea,6)
         for(let s of S)B(x,.806,2.231+.726*s,.764,.701,.167,moss,6)
      }
      for(let x of [6.527,11.122]){
         B(x,.247,2.469,1.436,.441,.943,metal,7)
         B(x,.481,2.464,1.453,.072,.978,0xdac8b1,2)
         bouquet(u,x,.526,2.48,.322)
      }
      for(let x of [4.034,8.236,11.479,13.563]){
         B(x,.329,3.102,1.209,.621,.464,0x806044,8)
         for(let j=0;j<16;j++){
            const X=x+.493*sin(j*2.394),Z=3.119+.164*cos(j*2.341),Y=1.361+.195*sin(j*1.881)
            R(X,.616,Z,X+.09*sin(j),Y,Z-.057,.05,j%2?moss:leaf,10,4,.009)
         }
      }
   })
}


// Ivy spills from the book-lined second story toward the restaurant.
function greenery({H:h,U:u,eco}){
   const {B,R,lathe,instances}=h
   const entries=[],gardens=[],maple=[],spill=[]
   function leaves(o,list,tag,large){
      if(!list.length)return
      o.instances('Library Hotel · '+tag,list,({F})=>{
         for(let j=0;j<(large?eco?4:7:eco?6:9);j++){
            const a=j*2.387,c=cos(a),s=sin(a)
            const y=.088*cos(j*1.56),t=(j%5)*(large?.051:.057),tip=.072*sin(j*1.714)+.019
            const p=(x,w,h)=>[c*(x+t)-s*w,h+y+s*w*.491,s*(x+t)+c*w]
            if(large){
               // The narrow lobes droop independently either side of the
               // raised central rib. Turning these toward the light changes
               // the apparent colour of the whole spray as the player walks.
               const base=p(.012,0,-.019),centre=p(.085,0,.036)
               const edge=[[.015,-.067,-.019],[.043,-.048,.008],[.108,-.09,tip*.32],
                  [.098,-.025,tip*.61],[.193,0,tip],[.101,.027,tip*.59],
                  [.111,.086,tip*.34],[.053,.045,.012],[.014,.071,-.013]]
               let prev=base
               for(let [i,q]of edge.entries()){
                  const next=p(...q)
                  F(centre,next,prev,null,i%3?0xf4d9bc:0xfff7d6,10)
                  prev=next
               }
               F(centre,base,prev,null,0xba9c81,10)
            }else{
               const base=p(.004,0,-.017),ridge=p(.081,0,.048),tip0=p(.162,0,tip)
               F(base,p(.069,.044,.031),tip0,ridge,0xd8f3be,10)
               F(base,ridge,tip0,p(.075,-.041,.026),0xfffce6,10)
            }
         }
      })
   }
   for(let s of S){
      for(let d of [1.694,3.223]){
         const x=gate+s*d,z=4.276,y=relief(x,z)+.045-main
         lathe(x,y,z,[[.224,.005],[.281,.456],[.276,.691],[.299,.698],[.289,.746],[.221,.745]],d>2?stone:night,7,9)
         R(x,y+.638,z,x+.017,y+1.627,z,.027,walnut,8,6,.009)
         for(let j=0;j<18;j++)entries.push([x+.148*cos(j*2.41),y+.727+j*.048,z+.166*sin(j*2.371),j*.673,1.1-j*.028,1.023,1.213-j*.047,j%3?leaf:olive])
      }
   }
   for(let [x,w]of [[-12.866,1.37],[-8.001,5.341],[-1.946,4.376],[11.293,4.984]]){
      B(x,4.968,4.024,w,.463,.549,oxide,7)
      B(x,5.174,4.038,w+.051,.061,.599,bronze,11)
      for(let j=0;j<Math.floor(w*5.61);j++){
         const X=x+(j+.5)/5.61-w*.5,Y=5.273+.117*sin(j)
         spill.push([X,Y,4.169,j*.754,1.3,.976,1.192,j%2?leaf:olive])
         for(let i=0;i<2+(j%5===1?3:0);i++)spill.push([X+.107*cos(i+j),Y-.152*i-.131,4.364,i*1.37,.858,1.137,.652,i%3?olive:leaf])
      }
   }
   leaves(h,entries,'front topiaries')
   leaves(h,spill,'trailing ivy')
   for(let [x,z]of roofPlants){
      const y=roof
      u.lathe(x,y,z,[[.271,.017],[.337,.481],[.361,.546],[.287,.582]],0x6c553e,8,10)
      for(let j=0;j<15;j++)gardens.push([x+.213*sin(j*2.391),y+.686+.117*sin(j),z+.217*cos(j*2.39),j*.411,1.09,1.181,1.171,j%3?bottle:j%2?red:olive])
      if(z>.44&&z<1.129)continue
      const x1=x+.207,z1=z-.059
      u.R(x,y+.312,z,x1,y+1.901,z1,.043,walnut,8,6,.016)
      for(let j=0;j<7;j++){
         const a=j*2.36,X=x1+.613*sin(a),Y=y+2.146+.512*sin(j*.974),Z=z1+.481*cos(a)
         u.R(x1,y+1.677,z1,X,Y,Z,.021,walnut,8,4,.008)
         for(let i=0;i<(eco?3:7);i++){
            const c=x> -6||x< -13&&z>1?(j%2?0x55812a:0x3f6826):j%3===2?0xa33827:i%2?0xc36238:0x843132
            const p=X+.291*cos(i*2.431),r=Y+.212*sin(i*.993),v=Z+.251*sin(i*2.316)
            u.R(X,Y,Z,p,r,v,.008,walnut,8,4,.003)
            maple.push([p,r,v,a+i*.62,.948+.173*cos(i*1.743),.816,.898+.196*sin(j),c])
         }
      }
   }
   leaves(u,gardens,'roof herbs')
   leaves(u,maple,'Japanese maples',true)
}
function outsideTables({H:h}){
   const {G,R,B}=h
   for(let x of [-9.616,-7.342,-3.119]){
      const z=4.558,y=relief(x,z)+.046-main
      G(x,y,z,0,()=>{
         R(0,.019,0,0,.047,0,.284,iron,7,10)
         R(0,.04,0,0,.72,0,.046,metal,7,8)
         R(0,.718,0,0,.762,0,.344,brass,3,13)
         R(0,.761,0,0,.774,0,.326,0xd5c6ad,2,14)
         bouquet(h,0,.779,0,.278)
         for(let s of S)G(s*.663,0,0,-s*Q+.09,()=>{
            for(let a of S){
               R(a*.204,.053,-.211,a*.207,.496,.201,.017,oak,8,5)
               R(a*.21,.05,.211,a*.203,.483,-.189,.017,oak,8,5)
               R(a*.198,.46,-.187,a*.218,.924,-.258,.019,oak,8,6)
            }
            B(0,.469,.017,.424,.043,.429,terra,6)
            for(let j=0;j<8;j++){
               B(0,.555+.043*j,-.196-.007*j,.393,.041,.049,j%2?terra:wheat,6)
            }
         })
      })
   }
}
function build(k,b,lod=0){
   const {T}=k,near=!lod,far=lod===2,phase=k.phases
   const set=k.shared.libraryHotel||={}
   k.group(0,main,0,0,()=>{
      set.inv||=k.frame().clone().invert()
      set.occlusion||={value:null}
      set.shadowed||={value:false}
      if(near&&!set.occlusion.value)phase(function hotelContact(){set.occlusion.value=ambient(T);set.shadowed.value=true})
      if(near&&!set.art)phase(function hotelAtlas(){art(k,set)})
      phase(function hotelShell(){
         const tool=id=>window.PlazaLobby.kit(k,b,set,id,near?set.art:null,finish)
         const H=tool(1),D=near?tool(2):H,L=near?tool(3):H,U=near?tool(4):H
         const quad=new T.PlaneGeometry(),M=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),r=new T.Vector3(),e=new T.Euler()
         const mat=near&&finish(k,b,set,5)
         function glass(x,y,z,w,h,a=0,rx=0){
            if(!near)return
            M.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,a,0,'YXZ')),r.set(w,h,1))
            k.add(quad,mat,M)
         }
         const scene={H,D,L,U,near,far,k,eco:k.eco,glass}
         tower(scene)
         if(!far)phase(function hotelArrival(){approach(scene)},function bookmarksRoof(){terrace(scene)})
         if(near)phase(
            function cardCatalogue(){reception(scene)},
            function madisonAndVine(){bistroRoom(scene)},
            function readingLounge(){readingRoom(scene)},
            function bookmarks(){roofBar(scene)},
            function poetryGarden(){poetry(scene)},
            function writersDen(){den(scene)},
            function terraceGardens(){greenery(scene);outsideTables(scene)}
         )
      })
   })
}
window.LibraryHotel={build,init,walk,block,prepare,gate,bistro,levels,read,main,top,
   walks,guests,staff,liftX,liftZ}
})()
