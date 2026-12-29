'use strict'
// Studio Museum in Harlem. Local origin at the center of the West 125th
// street line. In this building positive Z runs into the museum. The
// alignment and study exhibition are documented in research/studioMuseum.md.
;(()=>{
const {abs,min,max,floor,ceil,PI,cos,sin,hypot,round,sqrt}=Math,D=[-1,1],tau=2*PI,H=PI/2
const dark=0x25272b,black=0x121418,coal=0x343333,iron=0x4d4b47,bronze=0x967247,
 steel=0xb2b2ad,red=0xca392c,green=0x127c4e,glass=0x455967,sky=0xb1c7cd,grey=0x938f89,
 ivory=0xece8df,white=0xfffaf5,beige=0xe4cdb1,oak=0xcb9462,maple=0xd7a26b,
 walnut=0x864d2e,ebony=0x391f15,brass=0xe1bd79,stone=0x727270,marble=0x9d9a96
const STONE=1,TERRAZZO=2,PLY=3,STEEL=4,BULB=5,WALL=6,SLAB=7,GLASS=8,SEAT=9,MESH=10,BOOK=11
const Y=[-4.174,.194,6.462,12.644,18.918,25.376,31.196]
const x0=-1306.4255,z0=-10480.7445,c=.99803207957,s=.06270540765
const world=(x,z)=>[x0+c*x+s*z,z0-s*x+c*z]
const sat=f=>min(1,max(0,f)),mix=(a,b,f)=>a+(b-a)*f
const entrance=-1.263,lift=[8.378,28.449],r=1.514
const sections=['Stoop and café','Lobby and store','Galleries','Education','Reading room','Lofts','Terrace']
const lifts=Y.flatMap((y,i)=>Y.map((end,j)=>i===j?null:{
 building:'Studio Museum in Harlem',bank:'Studio Museum',cabin:'studio',x:lift[0],z:lift[1],y,r,
 fromFloor:i+1,toFloor:j+1,name:sections[j],duration:2.042+.361*abs(i-j),
 to:{x:lift[0],z:lift[1],y:end,yaw:-H,pitch:.086,fov:68}
}).filter(Boolean))
// Discard terrain only below the permanent walls. The apron, facade
// ring and both city sidewalks stay intact outside this inset rectangle.
window.StudioMuseumOpening=point=>'{vec2 sm=mat2(.99803208,.06270541,-.06270541,.99803208)*(('+point+
 ')-vec2(-1306.4255,-10480.7445));if(all(lessThan(abs(sm-vec2(.0,30.88)),vec2(10.994,30.586))))discard;}'
const S={x:-.456,a:5.842,b:15.423,w:11.928}
const G={w:3.191,gap:.398,a:19.733,b:26.447,t:29.438}
const turn=(G.b+G.t)*.5,u=(G.w+G.gap*.5)*.5
const lookout={left:2.624,right:5.679,a:44.735,b:34.709,end:31.544,rise:5.064}
const stairHint=-31.886,stoopHint=-24.887
const thick=.337,slab=.266
const stair=(x,z)=>abs(x)<G.w&&z>G.a&&z<G.t
const stoop=(x,z)=>abs(x-S.x)<S.w*.5&&z>=S.a&&z<=S.b
const foot=z=>mix(Y[1],Y[0],sat((z-S.a)/(S.b-S.a)))
const between=(x,z,i)=>{
 const t=sat((z-G.a)/(G.b-G.a))
 return mix(Y[i],Y[i+1],x<0?t*.5:1-t*.5)
}
const inside=(x,z)=>abs(x)<11.512&&z>-.024&&z<61.878
const door=(x,z)=>abs(x-entrance)<1.198&&z<2.814&&z> -1.441
function nearest(h){
 for(let i=1;i<Y.length;i++)if(h<(Y[i]+Y[i-1])*.5)return i-1
 return 6
}
function floorAt(x,z,h){
 if(abs(h+1.655-stoopHint)<.005)return foot(z)
 if(h< -28&&h> -39){
   const i=round(stairHint-h-1.655)
   if(i>=0&&i<4)return stair(x,z)?between(x,z,i):Y[x<0?i:i+1]
 }
 if(!inside(x,z)&&!door(x,z))return null
 let i=nearest(h)
 if(i===1&&door(x,z))return mix(.024,Y[1],sat((z+1.441)/1.953))
 if(i===6&&x>lookout.left&&x<lookout.right&&z>lookout.end&&z<lookout.a)
   return Y[6]+lookout.rise*sat((lookout.a-z)/(lookout.a-lookout.b))
 if(i<2&&stoop(x,z))return foot(z)
 if(i<=4&&stair(x,z)){
   let y=Infinity
   for(let j=0;j<4;j++){
     let v=between(x,z,j)
     if(abs(v-h)<abs(y-h))y=v
   }
   return y
 }
 return Y[i]
}
function walk(x,z,y=1.655){return floorAt(x,z,y-1.655)}
// Axis-aligned fixtures use the same plan and origin for the pedestrian
// capsule, furnishings and displays. Z increases towards West 124th.
const rooms=[
 [[-8.533,12.526,3.311,16.549,'coat'],[7.363,14.186,3.016,13.213,'office'],
  [-8.312,27.682,1.235,6.372,'cafe'],[-10.143,27.682,.944,6.068,'shelf'],[-5.811,23.767,.874,.877,'table'],
  [-5.758,27.153,.884,.878,'table'],[5.476,24.276,.878,.884,'table'],
  [8.967,24.214,.882,.893,'table'],[5.317,36.092,3.799,.825,'bench'],[-5.437,36.092,3.797,.825,'bench']],
 [[-8.423,3.407,2.121,1.346,'store'],[-8.667,8.413,2.201,1.311,'store'],
  [-8.497,12.796,1.999,1.229,'store'],[8.625,9.317,1.163,6.648,'desk'],
  [8.768,19.717,1.078,3.018,'bench'],[-7.632,26.174,.975,3.864,'bench']],
 [[-8.706,7.117,.881,3.986,'bench'],[6.437,23.168,.875,3.728,'bench'],
  [-7.217,24.653,.826,3.612,'bench']],
 [[-6.194,6.442,4.148,1.696,'class'],[2.544,6.467,4.135,1.687,'class'],
  [-6.226,11.117,4.144,1.668,'class'],[2.471,11.083,4.156,1.678,'class'],
  [7.591,9.724,1.354,7.396,'books'],[-7.412,23.633,.924,4.804,'bench']],
 [[-6.631,8.065,4.253,1.593,'read'],[2.713,8.072,4.251,1.627,'read'],
  [-6.654,13.277,4.25,1.625,'read'],[2.629,13.225,4.24,1.64,'read'],
  [-9.974,10.149,1.087,11.91,'books'],[9.824,10.113,1.096,12.153,'books'],
  [6.568,21.969,1.068,4.017,'bench']],
 [[-7.357,11.376,3.678,.917,'bench'],[6.668,14.172,3.533,.892,'bench'],
  [0,21.279,5.277,5.786,'vista'],[6.661,37.426,3.534,.816,'bench'],
  [-6.664,37.446,3.541,.848,'bench']],
 [[-7.914,35.976,3.087,8.668,'grass'],[-7.636,44.886,4.188,6.588,'tank'],
  [-7.99,53.079,3.113,7.368,'grass'],[8.246,36.928,2.871,8.472,'grass'],
  [8.276,49.875,2.884,13.75,'grass'],[-.701,40.173,1.041,3.963,'bench'],
  [-5.259,35.724,.996,3.827,'bench'],[-3.462,50.163,1.063,4.152,'bench']]
]
const partitions=Y.map(()=>[])
function barrier(i,x,z,w,d){partitions[i].push([x,z,w,d])}
function threshold(i,z,a=-1.836,b=1.836){
 barrier(i,(-11.126+a)*.5,z,11.126+a,.247)
 barrier(i,(11.126+b)*.5,z,11.126-b,.247)
}
for(let i=0;i<=4;i++)threshold(i,32.633)
for(let i=0;i<=3;i++){
 for(let x of [-4.824,4.824])barrier(i,x,45.426,5.631,.371)
 barrier(i,0,55.486,4.483,.411)
 rooms[i].push([0,39.321,3.887,.819,'bench'])
}
rooms[4].push([0,52.331,4.368,4.511,'sculpture'])
for(let x of D)barrier(4,x*4.824,43.741,5.637,.371)
threshold(2,16.847,-9.727,-6.783)
threshold(3,16.874);threshold(4,16.874)
threshold(5,24.638,-9.122,-6.563)
threshold(5,31.718,-3.776,.91)
threshold(6,31.281,-2.481,2.481)
barrier(1,-6.632,1.872,.144,1.442)
barrier(1,-6.632,10.661,.213,9.716)
barrier(0,-.061,4.379,20.661,.463)
barrier(0,8.168,20.711,5.464,.112)
barrier(0,-8.412,20.821,3.934,.126)
barrier(1,S.x,S.b+.049,S.w+.155,.196)
for(let i=0;i<=6;i++)barrier(i,10.266,28.444,1.008,4.795)
function blocked(x,z,y=1.655){
 if(!inside(x,z)&&!door(x,z))return false
 const h=y-1.655,i=nearest(h)
 if(i===1&&door(x,z))return abs(x-entrance)>1.014
 if(i===1&&z<2.262)return true
 if(i===0&&z<4.617||i===2&&z<2.772||i===3&&z<2.152||i===4&&z<3.098||
    i===5&&z<7.167||i===6&&(z<17.616||z>57.887))return true
 if(abs(x)>10.613||z>60.654)return true
 if(i===2&&x> -5.789&&z<16.847)return true
 if(i===6&&z>lookout.end-.227&&z<lookout.a+.194&&x>lookout.left-.203&&x<lookout.right+.201)
    return z<lookout.end+.231||x<lookout.left+.301||x>lookout.right-.298
 if(i<2&&stoop(x,z)){
   const w=abs(x-S.x)
   return w<4.211||w>5.713
 }
 if(i<2&&z>S.a-.161&&z<S.b+.211&&abs(x-S.x)<6.179){
   const w=abs(x-S.x)
   if(i===1&&z>S.a||i===0&&z<S.b)return true
   return w<4.203||w>5.696
 }
 if(i===0&&z<S.b-.036)return true
 if(i<=4&&stair(x,z)){
   if(abs(x)>G.w-.247||z>G.t-.216)return true
   return z<G.b+.291&&abs(x)<G.gap*.5+.218
 }
 if(i<=4&&abs(x)<G.w+.197&&z>G.a-.205&&z<G.t+.31){
   if(z>G.a)return true
   if(i===0&&x>0||i===4&&x<0)return true
   return abs(x)>G.w-.239||abs(x)<.425
 }
 for(let row of [partitions[i],rooms[i]])for(let [a,b,w,d,type] of row){
   const desk=type==='class'||type==='read',table=type==='table'
   if(abs(x-a)<(table?.688:.191)+w*.5&&abs(z-b)<(desk?.705:.191)+d*.5)return true
 }
 return false
}

const tone=[0xe6e0da,0x6e6663,0x1b2023,0xb86d41,0x425452,0x8a5d55,0x858d93]
const palette=k=>k.shared.studioMuseum||={}
function material(k,frame,id){
 const cache=palette(k),name='room'+id,T=k.T
 if(cache[name])return cache[name]
 const m=cache[name]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const inv=frame.clone().invert()
 m.name='Studio Museum · '+(id===8?'vertical gallery':sections[id-1]||'street')
 m.userData.smh=id;m.userData.noShadow=true
 m.customProgramCacheKey=()=>'Harlem Studio 2'
 m.onBeforeCompile=s=>{
   const vars='uniform mat4 smInv;varying vec3 smP;varying vec3 smN;varying vec2 smT;\n'
   s.uniforms.smInv={value:inv}
   s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     smP=(smInv*modelMatrix*vec4(position,1.)).xyz;
     smN=normalize(mat3(smInv*modelMatrix)*normal);
     smT=uv;
   `)
   s.fragmentShader=vars+`
     float smRand(vec2 p){
       vec3 q=fract(p.xyx*vec3(.121,.1471,.1501));
       q+=dot(q,q.zxy+32.39);
       return fract((q.x+q.z)*q.y);
     }
     float smNoise(vec2 p){
       vec2 v=fract(p),a=floor(p);v=v*v*(3.-2.*v);
       return mix(mix(smRand(a),smRand(a+vec2(1.,0.)),v.x),
                  mix(smRand(a+vec2(.0,1.)),smRand(a+vec2(1.)),v.x),v.y);
     }
     float smLine(float p,float w){
       float d=clamp(.71*fwidth(p),.001,.053);
       return 1.-smoothstep(w-d,w+d,abs(p));
     }
     // A first bounce from the stepped Harlem State Office Building
     // opposite the museum. This samples a simple surveyed envelope
     // and the low shop fronts to its east in reflected site space.
     vec3 smAcross(vec3 p,vec3 r){
       float d=max(.065,-r.z);
       vec2 at=p.xy+r.xy*((63.32+p.z)/d);
       float shell=max(max(-64.61-at.x,at.x+2.8),at.y-88.93);
       vec2 v=at/vec2(2.075,3.731);
       vec2 q=abs(fract(v)-.5);
       float bars=smoothstep(.324,.398,q.x)+.63*smoothstep(.193,.335,q.y);
       vec3 tower=mix(vec3(.168,.277,.321)*(.37+.47*smRand(floor(v))),
                 vec3(.367,.343,.285),clamp(bars,.0,1.));
       tower=mix(tower,vec3(.197,.22,.226),smoothstep(.0,.42,length(fwidth(v))));
       vec2 low=p.xy+r.xy*((30.163+p.z)/d);
       float height=mix(11.48,21.82,1.-smoothstep(.0,.13,abs(low.x+6.)/52.));
       float row=max(min(23.644-low.x,low.x+70.),low.y-height);
       vec3 shops=mix(vec3(.084,.11,.127),vec3(.267,.182,.126),
                    step(.936,fract(low.x*.143)));
       vec3 sky=mix(vec3(.699,.815,.886),vec3(.209,.438,.647),smoothstep(.0,.738,r.y));
       vec3 far=mix(vec3(.086,.105,.106),sky,smoothstep(.03,.127,r.y));
       vec3 env=mix(tower,far,smoothstep(-.168,.168,shell));
       return mix(shops,env,smoothstep(-.128,.08,row));
     }
     float smSeat(vec2 uv,vec2 halfSize){
       return 1.-smoothstep(.0,.748,length(max(abs(uv)-halfSize,.0)));
     }
     vec3 smShade(vec3 c){
       vec3 p=smP,n=normalize(smN);
       if(!gl_FrontFacing)n=-n;
       float f=smT.x,a=smT.y;
       if(f>4.5&&f<5.5)return c*a;
       vec3 eye=(smInv*vec4(cameraPosition,1.)).xyz;
       vec3 view=normalize(eye-p),r=reflect(-view,n);
       float grazing=pow(1.-clamp(dot(view,n),.0,1.),2.);
       if(f>11.5){
         if(view.z<-.04)return .651*smAcross(p,r)+vec3(.018,.022,.028);
         vec2 d=mod(p.xy,vec2(3.117,1.846));
         float pane=(1.-smoothstep(.0,.039,abs(d.x-.291)));
         return vec3(.074,.094,.091)*(.96+.32*pane);
       }
       vec2 uv=abs(n.y)>.671?p.xz:vec2(abs(n.x)>.682?p.z:p.x,p.y);
       vec2 pixel=fwidth(uv);
       float fine=1.-smoothstep(.003,.061,length(pixel));
       float grain=(smRand(floor(uv*421.))-.5)*fine;
       float clouds=smNoise(uv*1.414)-.5;
       float ll=p.y+.011<.194?-4.174:p.y<6.391?.194:p.y<12.573?6.462:
         p.y<18.85?12.644:p.y<25.308?18.918:p.y<31.132?25.376:31.196;
       float localY=p.y-ll;
       float lampHeight=ll<0.?3.648:4.728;
       vec3 d=vec3(mod(-p.x+1.449,3.526)-1.763,lampHeight-localY,mod(2.519-p.z,3.885)-1.9425);
       float inc=mix(.363,max(.0,dot(n,normalize(d))),1.-smoothstep(1.083,1.775,length(d.xz)));
       float spot=(.49+.51*inc)/(1.+dot(d,d)/13.47);
       float film=.0,windowLight=1.-smoothstep(.0,13.9,p.z);
       float portal=1.-smoothstep(.0,7.8,abs(p.z-18.));
       float band=1.-smoothstep(3.4,8.2,abs(p.x));
       float zone=portal*band;
       float sun=windowLight*(.31+.66*max(.0,-n.z)+.32*max(.0,n.y));
       float lamp=.467+.811*spot+.381*sun;
       vec3 tint=vec3(1.029,.971,.898),add=vec3(.0);
       if(p.y<5.94&&p.z<21.08){
         float side=abs(p.x+.456)-5.753;
         float stepY=clamp(.194-(p.z-5.842)*.456,-4.174,.194);
         float v=length(vec2(side,p.y-stepY-.295));
         float warm=(1.-smoothstep(.0,1.927,v))*(1.-smoothstep(15.,16.87,p.z));
         warm*=.676+.324*cos((p.z-6.278)*7.214);
         // Brass inset lights throw short scalloped pools over the oak.
         float pool=(1.-smoothstep(.014,.932,length(vec2(abs(side-.103)*2.346,p.y-stepY-.246))));
         pool*=1.-smoothstep(.031,.503,abs(mod(p.z-5.842,.871)-.435));
         add+=pool*vec3(.317,.164,.047);
         lamp*=.73+.243*smoothstep(.05,1.68,abs(side));
         lamp+=.196*pool;
         lamp+=warm*.397;
         tint=mix(tint,vec3(1.088,.834,.604),.641*zone+.359*warm);
         add+=vec3(.265,.11,.014)*warm;
         lamp*=.771+.229*smoothstep(.002,.438,abs(p.y-stepY));
       }
       float focus=1.-smoothstep(3.96,10.12,length((p.xz-vec2(0.,23.687))*vec2(.84,.61)));
       lamp+=focus*.079+.137*max(.0,n.y);
       float wallDist=min(10.924-abs(p.x),60.892-p.z);
       float base=smoothstep(.04,.718,max(.0,min(wallDist,localY+max(.0,n.y)*2.211)));
       lamp*=.676+.324*base;
       if(n.y>.78&&p.y> -4.23){
         float occ=.0;
         if(p.z>32.3&&p.y<24.9){
           if(p.y<16.)occ=smSeat(p.xz-vec2(0.,39.321),vec2(1.888,.374));
           if(p.y<0.)occ=max(occ,smSeat(abs(p.xz)-vec2(5.371,36.092),vec2(1.774,.418)));
           float zi=p.y>17.?43.741:45.426;
           occ=max(occ,smSeat(abs(p.xz)-vec2(4.824,zi),vec2(2.793,.165)));
           occ=max(occ,p.y<17.?smSeat(p.xz-vec2(0.,55.486),vec2(2.178,.184)):
                                   smSeat(p.xz-vec2(0.,52.331),vec2(2.189,2.22)));
         }
         if(p.z<17.623&&p.y>11.&&p.y<25.2){
           vec2 sep=p.y<17.?vec2(4.371,2.338):vec2(4.651,2.601);
           vec2 loc=abs(p.xz-(p.y<17.?vec2(-1.83,8.781):vec2(-1.965,10.673)));
           occ=smSeat(loc-sep,vec2(2.062,1.213));
         }
         if(p.y<3.&&p.z<17.2){
           if(p.x< -6.4)occ=max(smSeat(p.xz-vec2(-8.386,3.407),vec2(1.06,.66)),
               smSeat(abs(p.xz-vec2(-8.554,10.605))-vec2(.0,2.191),vec2(1.042,.593)));
           if(p.x>5.6)occ=max(occ,smSeat(p.xz-vec2(8.625,9.317),vec2(.618,3.253)));
         }
         if(p.y<0.&&p.z>21.){
           float f=min(length(abs(p.xz-vec2(-5.803,25.46))-vec2(.0,1.692)),
                   length(abs(p.xz-vec2(7.221,24.231))-vec2(1.746,.0)));
           occ=max(occ,.69*(1.-smoothstep(.123,1.063,f)));
         }
         lamp*=1.-.573*occ;
         vec2 at=p.xz+4.36*r.xz/max(.078,r.y);
         vec2 q=mod(at-vec2(1.449,2.519),vec2(3.526,3.885))-vec2(1.763,1.9425);
         float light=1.-smoothstep(.011,.737,length(q));
         float incidence=smoothstep(.19,.77,r.y);
         film=(.031+.088*grazing)*(.114*light*incidence+.617*(1.-smoothstep(-.061,4.481,at.y)));
         film*=1.-occ;
       }
       if(f<1.5){
         float strip=smNoise(uv*vec2(53.3,1.091));
         vec2 cell=fract(uv/vec2(1.463,3.54))-.5;
         float gap=max(smLine(cell.x,.0028),smLine(cell.y,.0014));
         c*=.926+.123*strip+.107*clouds+.175*grain;
         c*=1.-.521*gap;
       }else if(f<2.5){
         float chip=smRand(floor(uv*121.94));
         vec2 q=fract(uv*121.94)-.5;
         float pepper=step(.73,chip)*(1.-smoothstep(.142,.423,length(q)))*fine;
         float chipRock=smNoise(uv*35.07)-.5;
         c*=.776+.314*grain+.277*chip*fine+.147*clouds+.13*chipRock;
         if(p.z>19.225&&p.z<29.916&&abs(p.x)<3.542&&p.y<22.334){
            // The charcoal terrazzo continues over the solid stair cheeks.
            float top=smoothstep(.274,.812,n.y);
            c*=vec3(.311,.294,.302)*(.767+.29*top+.119*grazing);
            c+=vec3(.022)*chip*fine;
         }
         if(n.y<-.771&&(p.z>32.776||p.z<17.183&&p.y>11.863)){
           c=vec3(.684,.666,.637)*(.97+.045*clouds+.058*grain);
         }
         c+=pepper*vec3(.087,.083,.077);
         add+=film*vec3(.985,.918,.833);
       }else if(f<3.5){
         float x=abs(n.z)>.7?uv.x:uv.y;
         float board=fract(uv.x/.369)-.5;
         float flow=smNoise(uv*vec2(58.41,1.672));
         c*=.809+.376*flow+.117*(smRand(vec2(floor(uv.x/.369),.57))-.5)+.139*grain;
         if(p.z>5.814&&p.z<15.541&&p.y<1.56){
             c*=vec3(.873,.608,.479);
             c+=vec3(.043,.016,.005);
         }
         c*=1.-.218*smLine(board,.0031);
         add+=film*.397*vec3(1.,.81,.545);
       }else if(f<4.5){
         c*=.639+.904*grazing+2.412*pow(abs(dot(r,normalize(vec3(-.392,.871,.46)))),13.);
         add+=.038*sun*vec3(.834,.891,.93);
       }else if(f<6.5){
         c*=.978+.047*clouds+.102*grain;
         if(abs(n.y)<.252){
           float plane=1.-smoothstep(.374,2.706,abs(localY-2.142));
           float rhythm=.726+.274*cos(p.x*1.45+p.z*1.704);
           lamp=.606+.257*spot+.354*plane*rhythm+.089*sun;
           float lo=smoothstep(.021,.716,max(.0,localY));
           float corner=min(10.946-abs(p.x),60.874-p.z);
           if(abs(n.x)>.69)corner=min(p.z-32.716,60.963-p.z);
           else corner=10.946-abs(p.x);
           lamp*=max(.423,(.607+.393*lo)*(.688+.312*smoothstep(.003,1.182,abs(corner))));
         }
       }else if(f<7.5){
         vec2 beat=fract(uv/vec2(1.522,.761))-.5;
         float joint=max(smLine(beat.x,.0022),smLine(beat.y,.0028));
         c*=.981+.146*grain+.122*clouds;
         c*=1.-.389*joint;
         add+=film*vec3(.792,.827,.88);
       }else if(f<8.5){
         float u=abs(n.z)>.519?r.x:r.z;
         float h=r.y+.0038*p.y+.032;
         vec2 q=vec2(floor(u*8.24+p.x*.035),.512);
         float sky=smoothstep(.16*smRand(q)-.018,.16*smRand(q)+.017,h);
         vec3 opp=vec3(.178,.127,.103)*(.451+.391*smRand(floor(vec2(u*28.,h*33.))));
         vec3 env=mix(opp,vec3(.527,.729,.893)*(.671-r.y*.53),sky);
         if(p.z<6.982&&n.z<-.741){
            env=smAcross(p,r);
            env*=.796+.108*smRand(vec2(floor(p.x/1.411),1.144));
         }
         float win=step(.573,smRand(floor(uv*vec2(.671,.312))));
         c*=.581+.371*win;
         lamp=.661;
         add+=env*(.428+.568*grazing);
         tint=vec3(.86,.911,1.);
       }else if(f<9.5)c*=.761+.422*grazing+.217*grain;
       else if(f<10.5){
         vec2 q=fract(uv*vec2(67.1,54.3))-.5;
         c*=.821-.592*(1.-smoothstep(.106,.368,length(q)))*fine;
       }else{
         float height=fract(uv.y*3.19);
         float strip=uv.x*19.18;
         float hash=smRand(vec2(floor(strip),floor(uv.y*3.19)));
         vec3 a=mix(vec3(.037,.087,.11),vec3(.637,.546,.447),hash);
         vec3 b=mix(vec3(.434,.081,.099),vec3(.126,.34,.244),hash);
         c=mix(a,b,step(.41,fract(hash*4.273)));
         c*=1.-.714*smLine(fract(strip)-.5,.063);
         c*=smoothstep(.05,.126,height);
         c+=vec3(.38)*step(.34,hash)*(1.-smoothstep(.043,.061,abs(height-.711)));
       }
       return c*tint*(lamp*a)+add*a+vec3(.001);
     }
   `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=smShade(diffuseColor.rgb);')
 }
 return m
}
const words=['Studio Museum in Harlem','STUDIO MUSEUM','STUDIO STORE','THE STOOP','STUDIO CAFE',
 'ILLUMINATION CENTER','COAT CHECK','TEEN STUDIO','READING ROOM','WORKSHOP','LOFT','TERRACE',
 'NORTH LOFT','SOUTH LOFT','125 ST','144','L','1','2','3','4','5','6','EXIT',
 'HARLEM','PORTRAITS','STREETS','AFTER DARK','TANNER','LANDSCAPES','OPEN STUDIO','LIGHT WORK',
 'RHYTHM','THE CITY','GALLERY','THE STUDIO MUSEUM IN HARLEM','WELCOME','THE COLLECTION',
 'IN FOCUS','ME','WE','VISTA ROOM','SELF PORTRAITS','PAINTING THE CITY','IN THE STUDIO',
 'THE READING ROOM','HENRY OSSAWA TANNER','FIRST FLOOR','LOBBY','ELEVATOR','EDUCATION','ARTISTS',
 'LIFT','CAFÉ','W 125 STREET','COFFEE','MENU','NEW YORK','STUDIO','IN HARLEM','HARLEM ARTISTS',
 'PORTRAITS AND PLACES','LAND AND LIGHT','GALLERIES','PROGRAMS','SOUND','TERRACE STAIR',
 'WELCOME TO HARLEM','DOWNSTAIRS','LOOK','LISTEN']
function printKit(k,id){
 const cache=palette(k),T=k.T
 if(!cache.wordMap){
   const entries=cache.entries={}
   cache.wordMap=k.tex(1024,1024,(c,W,h)=>{
     c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
     words.forEach((q,i)=>{
       const X=i%3*340+170,Y=floor(i/3)*42+21
       c.font=i===0?'600 36px Arial':'bold 34px Arial'
       const w=min(330,ceil(c.measureText(q).width))
       c.fillText(q,X,Y+1,w)
       entries[q]=[X-w*.5-3,Y-20,w+6,40]
     })
   })
 }
 const key='words'+id
 if(!cache[key]){
   const m=cache[key]=new T.MeshBasicMaterial({map:cache.wordMap,vertexColors:true,alphaTest:.361})
   m.userData.smh=id;m.name='Studio Museum · labels '+id;m.userData.noShadow=true
 }
 const tri=new T.PlaneGeometry(),c=new T.Color()
 tri.setAttribute('color',new T.BufferAttribute(new Float32Array(12),3))
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),p=new T.Vector3()
 return (str,x,y,z,w,h,tint=white,a=0,gain=1,b=0)=>{
   const [u,v,U,V]=cache.entries[str]||[]
   if(u===undefined)throw Error('Missing Studio Museum caption '+str)
   c.set(tint).multiplyScalar(gain)
   for(let i=0;i<4;i++){
     tri.attributes.uv.setXY(i,(u+U*(i%2))/1024,1-(v+V*(i>>1))/1024)
     tri.attributes.color.setXYZ(i,c.r,c.g,c.b)
   }
   k.add(tri,cache[key],m.compose(p.set(x,y,z),q.setFromEuler(e.set(b,a,0,'YXZ')),s.set(w,h,1)))
 }
}
function kit(k,id){
 const frame=k.frame().clone()
 return window.ApolloHouse.tools(k,frame,id,{paint:material(k,frame,id),print:printKit(k,id)})
}

function facade(g,lod){
 const {k,X,print}=g,{box:B,rod:R}=k,near=!lod
 const slab=k.finish('slate'),raw=k.finish('charcoal')
 // Each projecting frame wraps a different gallery. Heights use the
 // front elevation proportions scaled to the BIN, with a 3.1 m setback
 // to the two high volumes. The street facade is the north elevation.
 function frame(x,y,w,h,z,t,d,kind=0){
   for(let s of D){
     B(x+s*(w-t)*.5,y,z+d*.5,t,h,d,slab)
     B(x,y+s*(h-t)*.5,z+d*.5,w-t*2,t,d,slab)
     if(near){
       B(x+s*(w-2*t-.054)*.5,y,z+.113,.052,h-2*t,.316,iron)
       B(x,y+s*(h-2*t-.041)*.5,z+.113,w-t*2,.054,.299,iron)
     }
   }
   const W=w-2*t,Y=h-2*t,back=z+d-.117
   B(x,y,back+.066,W+.063,Y+.032,.184,raw)
   const fill=kind===1?.519:kind===2?.295:kind===3?.614:kind===4?.019:1
   if(kind===4){
     // Deep upper niche, with a stage-like soffit on the left.
     B(x-W*.18,y,z+.671,W*.646,Y,.258,slab)
     for(let j=0;j<4;j++)B(x-W*.5+j*W*.16,y,z+.528,.036,Y,.039,iron)
     X(x+W*.315,y,back-.142,W*.294,Y*.951,.163,0x1a2733,GLASS,.678)
     if(near)B(x+W*.161,y,z+d*.5,.112,Y,d,raw)
     return
   }
   const wh=Y*fill,top=kind===1?Y*(1-fill)*.5:kind===2?-Y*(1-fill)*.458:kind===3?-Y*(1-fill)*.496:0
   X(x,y+top,back-.115,W-.081,wh-.067,.082,kind===2?0x698b92:0x375364,GLASS,kind===3?.866:1)
   const n=max(3,round(W/1.426))
   if(near)for(let j=0;j<=n;j++){
     const u=x+(j/n-.5)*W
     B(u,y+top,back-.179,.041,wh,.063,iron)
     if(kind===1)B(u,y-Y*.271,back-.171,.026,Y*.443,.027,0x302f2e)
   }
   for(let t of D)B(x,y+top+t*(wh-.028)*.5,back-.204,W,.066,.103,iron)
 }
 frame(-.017,37.502,21.724,9.687,3.084,.781,2.899,4)
 frame(3.168,30.033,14.822,5.183,3.833,.733,2.526,2)
 frame(-7.511,30.091,6.613,5.114,4.286,.689,2.161)
 frame(-3.858,24.047,15.232,6.847,.481,.798,1.556,3)
 frame(7.359,24.013,7.782,6.802,.714,.753,2.018,3)
 frame(-7.831,14.743,7.351,11.763,.118,.826,1.419)
 frame(3.437,17.319,15.648,6.723,.212,.731,1.486,1)
 frame(3.492,11.494,15.487,4.927,.644,.69,1.145,2)
 if(near){
   for(let j=0;j<3;j++){
     R(-9.731+j*.521,12.19,1.162,-7.413+j*.48,17.55,1.161,.027,steel,5)
     X(-8.557+j*.51,14.879,1.081,.029,5.534,.021,0xffc291,BULB,1.232,0,0,-.367)
   }
   B(-.038,27.611,2.774,22.879,.183,4.924,raw)
   for(let j=-8;j<=8;j++)B(j*1.319,27.831,2.443,.049,.568,.053,iron)
   B(0,28.104,2.442,21.193,.062,.077,steel)
 }
 // Street entry. Continuous glass over the center of the Stoop,
 // separate shop window at the west end and a narrow recessed vestibule.
 B(-10.928,4.413,.643,.746,9.087,1.536,slab)
 B(10.987,4.479,.643,.643,9.097,1.466,slab)
 B(3.226,8.941,.654,15.702,.612,1.417,slab)
 B(-7.311,8.933,.978,6.699,.773,2.451,slab)
 B(-4.56,5.647,.735,.649,6.311,1.454,slab)
 B(-7.589,3.945,.912,6.863,.548,1.891,slab)
 B(-10.028,1.936,.812,.913,4.093,1.491,slab)
 B(-3.348,1.572,.607,.481,3.861,1.264,slab)
 B(3.721,3.488,.638,14.395,.676,1.318,raw)
 B(-1.179,3.227,.092,4.031,.184,1.644,steel)
 B(-1.184,3.431,.099,4.027,.224,1.527,raw)
 // Mids keep tinted windows and a recessed dark door even with the
 // museum interior retired.
 if(lod){
   X(3.206,6.263,1.176,14.687,5.411,.131,0x486374,GLASS)
   X(-7.497,6.152,1.466,5.793,4.694,.133,0x365466,GLASS)
   X(-6.769,1.997,1.187,5.788,3.542,.184,0x5e5e57,GLASS)
   X(5.741,1.778,1.135,9.603,3.063,.198,0x465866,GLASS)
   B(-1.197,1.665,1.084,3.576,3.142,.169,black)
   return
 }
 print('144',10.731,2.381,-.158,.415,.206,steel,PI)
 print('Studio Museum in Harlem',4.471,3.479,-.064,8.336,.409,white,PI)
 // Red, black and green cloth bands on projecting staffs.
 for(let h of [12.352,24.724]){
   const x=-10.86
   R(x,h,.513,x,h+1.553,-3.172,.042,steel,8)
   for(let i=0;i<8;i++){
     const f=i/8,G=(i+1)/8
     const at=(t,y)=>[x-1.569*t,h+1.29-y+.21*t+.131*sin(t*6.179),-2.592-.475*t+.075*sin(t*9.873)]
     for(let j=0;j<3;j++){
       const u=.387*j,v=.387*(j+1)
       const a=at(f,u),b=at(G,u),c=at(G,v),d=at(f,v)
       g.face(a,b,c,d,[red,dark,green][j],SEAT,1.29)
     }
   }
 }
}
function envelope(k,lod){
 const {box:B}=k,concrete=lod>=2?0x45454a:k.finish('slate')
 if(lod){
   B(0,12.735,31.864,22.814,28.061,59.773,concrete)
   B(0,28.932,33.655,22.754,4.642,55.872,concrete)
 }else{
   for(let t of D){
     B(t*11.262,15.197,30.927,.378,32.178,61.652,concrete)
     B(t*11.147,31.707,38.525,.472,1.119,46.493,concrete)
     B(t*11.016,37.351,10.262,.483,9.267,14.502,concrete)
   }
   B(0,15.237,61.549,22.461,32.351,.39,concrete)
   B(0,31.81,61.558,22.538,1.262,.458,concrete)
   B(0,14.723,1.728,22.462,10.95,.321,concrete)
   B(0,23.953,2.216,22.444,7.087,.416,concrete)
   B(0,29.916,6.613,22.273,5.648,.317,concrete)
 }
 B(0,37.267,11.197,22.139,9.796,11.284,concrete)
 B(0,42.194,10.241,22.151,.329,14.352,concrete)
 if(lod>=2)return
 for(let t of D){
   // Two solid party walls with a run of dark panels above the neighbors.
   for(let j=0;j<17;j++)B(t*11.461,22.741,2.039+j*3.599,.042,16.619,.037,iron)
   B(t*11.346,31.216,31.027,.353,.173,61.599,iron)
 }
 // West 124th Street doors, service panels, clerestories and punched glass.
 const exterior=kit(k,0)
 for(let i=0;i<6;i++){
   const y=i?3.175+i*4.917:2.202
   for(let j=0;j<4;j++){
     let x=(j-1.5)*5.412
     const h=i===0?4.139:2.16
     B(x,y,61.791,4.811,h+.279,.212,iron)
     exterior.X(x,y,61.913,4.51,h,.123,0x435968,GLASS)
     for(let s of D)B(x+s*.864,y,61.993,.097,h,.131,iron)
     if(!i){
       B(x,y-1.594,61.989,4.492,.783,.161,dark)
       B(x,.119,61.974,4.561,.139,.467,grey)
     }
   }
 }
 B(-.019,6.133,62.117,22.231,.614,.977,iron)
 exterior.print('Studio Museum in Harlem',1.933,6.166,62.623,8.482,.397)
}

// One continuous floor plate per level, cut around the Stoop and flights.
// At the top of the stairs the bridge is wider than the clear aisle.
function decks(g){
 const {X,R}=g
 const W=11.128
 for(let [i,y] of Y.entries()){
   const tile=(a,b,z,t)=>X((a+b)*.5,y-slab*.5,(z+t)*.5,b-a,slab,t-z,
     i===6?0xafaaa0:0x8c8b89,i===6?SLAB:TERRAZZO)
   if(i===1){
     tile(-W,W,.511,S.a)
     tile(-W,S.x-S.w*.5,S.a,S.b);tile(S.x+S.w*.5,W,S.a,S.b)
     tile(-W,W,S.b,G.a)
   }else if(i===2){
     tile(-W,-5.511,2.486,16.848)
     tile(-W,W,16.848,G.a)
   }else{
     const z=[.511,.511,2.486,1.946,2.789,6.886,17.324][i]
     tile(-W,W,z,G.a)
   }
   if(i>0&&i<=4){
     tile(-W,-G.w,G.a,G.t);tile(G.w,W,G.a,G.t)
   }else tile(-W,W,G.a,G.t)
   tile(-W,W,G.t,61.348)
 }
 // Bridge across the head of the Stoop on the lobby floor.
 X(S.x,Y[1]+.584,S.b+.071,S.w+.079,1.166,.177,coal,STONE)
 X(S.x,Y[1]+1.183,S.b+.074,S.w+.126,.068,.206,iron,STEEL)
 // High gallery wall over the rear of the Stoop.
 X(-.065,8.584,16.828,10.736,8.221,.278,ivory,WALL)
 X(7.993,8.642,16.838,5.694,8.169,.268,white,WALL)
 // Upper side of the central stair. A fourth-floor visitor can see down
 // the void over the exposed grey parapet.
 for(let i=1;i<=4;i++){
   for(let s of D){
     X(s*(G.w+.053),Y[i]+.559,(G.a+G.t)*.5,.179,1.129,G.t-G.a+.134,stone,TERRAZZO)
     X(s*(G.w+.021),Y[i]+1.124,(G.a+G.t)*.5,.217,.031,G.t-G.a+.151,grey,TERRAZZO)
   }
   X(0,Y[i]+.562,G.t+.059,G.w*2+.268,1.146,.194,stone,TERRAZZO)
 }
 for(let j of [0,4])X((j===0?1:-1)*G.w*.5,Y[j]+.557,G.a-.054,G.w,1.127,.158,stone,TERRAZZO)
 for(let i=0;i<6;i++){
   const y=Y[i],h=Y[i+1]-y
   for(let s of D){
     const start=i<2?2.782:i===2?2.447:i===3?1.993:i===4?2.69:6.883
     const span=61.266-start,long=start+span*.5
     X(s*11.043,y+h*.5,long,.212,h,span,ivory,WALL)
     X(s*10.915,y+.106,long,.073,.212,span-.02,steel,STEEL)
   }
   X(0,y+h*.5,61.243,22.154,h,.224,i===5?coal:ivory,i===5?STONE:WALL)
 }
 X(-5.493,9.253,9.715,.188,6.745,14.295,dark,STONE)
 X(-8.107,9.336,2.532,5.266,6.621,.247,coal,STONE)
 X(0,15.749,1.841,W*2,6.342,.186,ivory,WALL)
 X(0,22.144,2.689,W*2,6.676,.211,ivory,WALL)
 X(0,28.273,6.774,W*2,5.967,.193,coal,STONE)
 X(0,31.059,12.042,W*2,.261,10.813,ivory,WALL)
 X(0,34.256,17.267,W*2,6.386,.244,coal,STONE)
 X(0,37.486,24.43,W*2,.382,14.64,coal,STONE)
 for(let s of D)X(s*11.021,34.327,24.291,.384,6.591,14.534,dark,STONE)
}
function flights(g){
 const {X,R}=g,midZ=(G.a+G.b)*.5,run=G.b-G.a,w=G.w-G.gap*.5
 for(let i=0;i<4;i++){
   const y=Y[i],rise=(Y[i+1]-Y[i])*.5,n=ceil(rise/.18)
   const y0=y+rise
   X(0,y0-.173,turn,2*G.w,.346,G.t-G.b,stone,TERRAZZO)
   X(0,y0+.569,G.t-.091,2*G.w,1.151,.181,stone,TERRAZZO)
   for(let s of D){
     const x=s*u,t=s===-1?1:-1,m=y0-t*rise*.5,angle=-t*Math.atan2(rise,run)
     X(s*(G.w-.114),y0+.404,turn,.233,1.493,G.t-G.b,stone,TERRAZZO)
     X(x,m-.214,midZ,w,.258,hypot(run,rise),0x676566,TERRAZZO,1,0,angle)
     for(let j=0;j<n;j++){
       const z=G.a+run*(j+.5)/n,h=m+t*rise*((j+.5)/n-.5)
       X(x,h-.111,z,w-.034,.222,run/n+.001,stone,TERRAZZO)
       X(x,h-.019,z-(run/n*.5-.022)*t,w-.176,.039,.066,0x414346,TERRAZZO)
     }
     for(let a of D){
       // Parapet sides, ramps and the soffit below each stair.
       const u=x+a*(w*.5-.087)
       X(u,m+.391,midZ,.176,1.482*cos(angle),hypot(run,rise),0x777675,TERRAZZO,1,0,angle)
       R(u-a*.144,m-t*rise*.5+.938,G.a,u-a*.144,m+t*rise*.5+.938,G.b,.032,brass,STEEL)
       for(let j=0;j<5;j++){
         const z=G.a+.358+j*(run-.716)/4,h=m+t*(z-midZ)*rise/run
         R(u-a*.029,h+.911,z,u-a*.154,h+.911,z,.024,bronze,STEEL,5)
       }
     }
     for(let j=0;j<5;j++){
       const z=midZ+(j-2)*1.316
       X(x,m+(z-midZ)*rise*t/run-.369,z,.301,.027,.105,0xffedc5,BULB,2.37,0,angle)
     }
     X(s*1.61,y0-.352,turn,.338,.066,.183,0xffecd6,BULB,3.29)
   }
 }
 R(-2.261,Y[0],turn,-2.261,(Y[0]+Y[1])*.5-.351,turn,.167,stone,TERRAZZO,12)
}
// Reverse stoop. The wide central tiers have side aisles at half-rise.
// The oak end-grain returns on the risers and the inset aisle lights
// are visible from the room below and from the lobby balcony.
function stairs(g){
 const {X,R,print}=g,w=S.w*.5,run=S.b-S.a,t=run/11
 for(let j=0;j<11;j++){
   let z=S.a+(j+.5)*t,y=foot(z)
   X(S.x,y-.23,z,8.213,.461,t+.002,walnut,PLY)
   X(S.x,y-.027,z,8.269,.054,t+.004,maple,PLY)
   X(S.x,y-.107,z+t*.5,8.262,.097,.041,ebony,PLY)
   X(S.x,y-.056,z+t*.5,8.274,.028,.087,0xffdeac,BULB,.762)
   for(let s of D){
     let x=S.x+s*(w-.947)
     for(let i of D){
       const r=z+i*t*.25,h=foot(r)
       X(x,h-.119,r,1.838,.238,t*.5+.002,0xc77c41,PLY)
       X(x,h-.018,r+t*.225,1.831,.036,.089,0xf2b770,PLY)
     }
     const u=S.x+s*(w-.133)
     X(u,y+.239,z,.109,.114,.138,brass,STEEL)
     X(u-s*.052,y+.226,z,.054,.093,.117,0xffc784,BULB,4.182)
   }
 }
 for(let s of D){
   let x=S.x+s*w
   X(x,-1.746,(S.a+S.b)*.5,.203,6.122,run,oak,PLY)
   X(x,-1.551,S.a+.126,.219,5.695,.222,maple,PLY)
   X(x,1.282,(S.a+S.b)*.5,.316,.081,run+.216,dark,STONE)
   X(x-s*.121,.31,(S.a+S.b)*.5,.026,.91,run-.022,oak,PLY)
   R(x-s*.181,Y[1]+.853,S.a,x-s*.181,Y[0]+.853,S.b,.036,beige,PLY,8)
   for(let j=0;j<8;j++){
      const z=S.a+.324+(run-.648)*j/7,y=foot(z)+.802
      R(x,y,z,x-s*.173,y,z,.02,brass,STEEL,6)
   }
   X(x-s*.115,-1.671,13.369,.035,1.467,.601,black,MESH)
   for(let j=0;j<27;j++){
     const z=S.a+(j+.5)*run/27
     X(x-s*.113,-1.57,z,.017,5.642,.019,0x9d5b34,PLY)
   }
 }
 X(S.x,-2.328,5.774,S.w+.131,4.613,.143,oak,PLY)
 // Low, warm beam over the opening to the vertical gallery.
 X(S.x,-.182,S.b+.041,S.w+.102,.34,.389,oak,PLY)
 for(let j=-4;j<=4;j++)X(S.x+j*1.21,-.194,16.911,.146,.127,2.632,oak,PLY)
 X(S.x,-.126,17.019,S.w,.218,2.939,maple,PLY)
 for(let j=-3;j<=3;j++)X(S.x+j*1.467,-.259,17.313,.231,.048,.286,white,BULB,3.371)
 // Lettering is set directly in the gallery wall, beside the stair.
 X(-6.648,6.878,10.663,.198,11.132,9.661,coal,STONE)
 // Thin tubes keep their silhouette even from the opposite aisle.
 const tube=(a,b,c,d,light)=>{
   const x=-6.472
   R(x,a,12.356-b,x,c,12.356-d,.023,light?white:black,light?BULB:STEEL,6,light?3.217:1)
 }
 for(let t of D){
   const light=t===1,m=2.584+t*.477,p=m-.411*t,q=m+.411*t
   tube(p,-.828,q,-.828,light);tube(q,-.828,m,-.436,light)
   tube(m,-.436,q,-.069,light);tube(q,-.069,p,-.069,light)
   tube(p,.136,q,.136,light)
   for(let h of [p,m,q])tube(h,.136,h,h===m?.627:.746,light)
   for(let b of [-.828,-.069,.136,.712])R(-6.529,q,12.356-b,-6.472,q,12.356-b,.023,dark,STEEL,5)
 }
}

function thresholdDoors(g){
 const {k,T,X,print,face,R}=g
 const mat=material(k,k.frame().clone(),9)
 mat.name='Studio Museum · lobby glass'
 mat.transparent=true;mat.depthWrite=false;mat.opacity=.352
 mat.forceSinglePass=true
 const pane=new T.PlaneGeometry(),tr=new T.Matrix4()
 for(let i=0;i<4;i++)pane.attributes.uv.setXY(i,12,1)
 const glass=(x,y,z,w,h,a=0)=>{
   tr.makeRotationY(a);tr.scale(new T.Vector3(w,h,1));tr.setPosition(x,y,z)
   k.add(pane,mat,tr)
 }
 // Pitched sill from the public sidewalk to the level vestibule.
 face([entrance-1.243,.024,-1.441],[entrance+1.243,.024,-1.441],
   [entrance+1.243,Y[1],.512],[entrance-1.243,Y[1],.512],stone,SLAB)
 X(entrance,.203,.664,2.612,.018,.277,iron,STEEL)
 X(entrance,.204,2.604,2.489,.017,.247,iron,STEEL)
 for(let t of D){
   X(entrance+t*1.217,1.741,1.576,.116,3.104,2.292,black,STEEL)
   glass(entrance+t*1.053,1.583,1.622,1.94,2.806,H)
   for(let z of [.626,2.572])X(entrance+1.063*t,1.632,z,.122,2.946,.093,black,STEEL)
   for(let y of [.372,1.246,2.914])X(entrance+t*1.046,y,1.597,.084,.088,1.98,black,STEEL)
   R(entrance+t*.955,1.026,.814,entrance+t*.955,1.026,1.514,.029,steel,STEEL)
 }
 X(entrance,3.051,1.418,2.838,.169,2.681,black,STEEL)
 X(entrance,2.966,1.423,1.282,.054,.124,white,BULB,2.617)
 X(entrance,3.016,2.832,.582,.259,.096,0x581e12,WALL)
 print('EXIT',entrance,3.017,2.896,.511,.173,white,0,2.847)
 for(let [l,r,y,h,n,z] of [
    [-10.533,-3.452,1.936,3.608,4,1.233],[-10.447,-4.644,6.389,4.437,4,1.382],
    [-4.229,10.676,6.031,4.973,13,1.032],[.009,10.692,1.776,3.188,7,1.027],
    [-3.504,-2.461,1.746,3.14,1,1.024]]){
   const w=(r-l)/n
   for(let i=0;i<n;i++){
     const x=l+w*(i+.5)
     glass(x,y,z,w-.046,h)
     X(x-w*.5,y,z,.053,h,.113,black,STEEL)
     if(y<3&&z<1.2)X(x,1.188,z+.062,w-.037,.083,.062,iron,STEEL)
   }
   X(r,y,z,.079,h,.127,black,STEEL)
   for(let a of D)X((l+r)*.5,y+a*(h-.038)*.5,z,r-l,.094,.186,iron,STEEL)
 }
 for(let t of D)X(entrance+t*1.379,1.603,2.471,.094,2.856,.776,iron,STEEL)
 X(5.368,.079,.624,10.629,.211,.904,stone,SLAB)
 X(-6.771,-.041,.693,8.296,.446,1.013,stone,SLAB)
 // Ceiling recesses frame the arrival desk.
 X(2.686,9.154,8.146,16.237,.462,14.756,white,WALL)
 X(-8.96,5.612,8.109,4.39,.441,14.478,coal,STONE)
 X(1.415,8.853,8.074,15.677,.132,12.388,ivory,WALL)
 for(let j=0;j<5;j++){
   const z=3.046+j*2.513
   for(let x of [-3.813,6.528])X(x,8.779,z,.16,.089,.179,white,BULB,2.738)
 }
}
function doorframes(g,i){
 const {X,R,print,group}=g,y=Y[i],h=i===6?5.984:Y[i+1]-y
 const passage=i<=4?32.633:i===5?31.718:31.281
 for(let [x,z,w,d] of partitions[i]){
   if(i===1&&z===S.b+.049)continue
   let dark=i===0||i===1&&z<16.488||i===5||i===6
   let water=i===1&&x< -6.4&&z<16
   if(water&&z>8)continue
   X(x,y+h*.5,z,w,h,d,dark?i===0?walnut:coal:white,dark?i===0?PLY:STONE:WALL)
   if(w>1.431)X(x,y+.069,z,w,.138,d+.069,dark?iron:steel,STEEL)
 }
 if(i===1){
   X(-8.589,y+3.122,5.78,3.917,.466,.111,dark,STEEL)
   for(let t of D)R(-8.589+t*1.431,y+3.299,5.78,-8.589+t*1.431,5.479,5.78,.028,iron,STEEL)
   print('STUDIO STORE',-8.542,y+3.122,5.711,3.768,.328,white,PI)
 }
 if(i<=4){
   const l=3.717
   X(0,y+(h+l)*.5,passage,3.698,h-l,.276,ivory,WALL)
   X(0,y+l-.004,passage,3.671,.047,.313,steel,STEEL)
   for(let s of D)X(s*1.851,y+l*.5,passage,.031,l,.327,steel,STEEL)
   print(['ILLUMINATION CENTER','PAINTING THE CITY','PORTRAITS AND PLACES','HENRY OSSAWA TANNER','LAND AND LIGHT'][i],
      0,y+4.023,passage-.151,4.224,.288,i===0?ivory:coal,PI)
 }
 if(i===2||i===3||i===4){
   const z=i===2?16.847:16.874,x=i===2?-8.255:0
   const width=i===2?2.957:3.684
   X(x,y+4.396,z,width,2.961,.25,white,WALL)
   print(i===2?'GALLERY':i===3?'TEEN STUDIO':'READING ROOM',x,y+3.318,z+.143,width*.923,.327,dark)
 }
 const a=i===6?'TERRACE':i===5?'NORTH LOFT':i===4?'READING ROOM':i===3?'EDUCATION':
    i===2?'GALLERIES':i===1?'LOBBY':'THE STOOP'
 group(9.731,y,lift[1],-H,()=>{
   X(0,1.518,0,2.737,3.071,.181,iron,STEEL)
   X(0,1.292,.108,2.216,2.647,.126,black,STEEL)
   for(let s of D){
     X(s*.493,1.298,.176,.966,2.562,.121,0xa2a19f,STEEL,1.18)
     X(s*1.027,1.319,.206,.064,2.609,.087,steel,STEEL)
     X(s*1.061,1.26,.247,.028,2.53,.037,white,BULB,1.697)
     X(s*.492,.112,.236,.936,.142,.033,grey,STEEL)
   }
   X(0,2.857,.173,2.309,.389,.181,black,STEEL)
   print(a,.144,2.867,.277,min(a.length*.132,1.764),.176)
   print(i?String(i):'L',-.896,2.867,.28,.189,.249,brass)
   X(0,.041,.376,2.264,.083,.414,steel,STEEL)
   X(1.236,1.268,.115,.188,.574,.072,black,STEEL)
   for(let t of D)R(1.229,1.259+t*.127,.152,1.229,1.26+t*.127,.191,.047,0xffe4b6,BULB,11,2.764)
 })
 // A slim directory on each landing keeps the E action readable.
 X(10.793,y+1.844,25.202,.144,2.257,1.534,coal,STONE)
 for(let j=0;j<7;j++){
   const h=y+1.054+.249*j
   print(['THE STOOP','LOBBY','GALLERIES','EDUCATION','READING ROOM','LOFT','TERRACE'][j],
    10.699,h,25.227,.996,.123,j===i?brass:white,-H)
   print(j===0?'L':String(j),10.699,h,24.62,.089,.137,j===i?brass:white,-H)
 }
}

function galleryLights(g,i){
 const {X,R}=g,floor=Y[i],rise=i===6?5.97:Y[i+1]-floor
 const y=floor+rise-.416
 if(i<=4||i===5){
   for(let [j,x] of [-8.897,-5.529,-1.879,1.866,5.536,8.986].entries()){
     const start=i===5?32.227:33.128
     X(x,y,(start+60.793)*.5,.083,.083,60.793-start,iron,STEEL)
     for(let n=0;n<7;n++){
       const z=start+1.788+n*3.934,dx=j%2?.174:-.174,dz=n%2?.163:-.163
       R(x,y-.017,z,x,y-.109,z,.031,steel,STEEL,5)
       R(x,y-.113,z,x+dx,y-.321,z+dz,.071,black,STEEL,7)
       R(x+dx,y-.325,z+dz,x+dx*1.093,y-.35,z+dz*1.101,.057,white,BULB,7,3.732)
     }
   }
 }
 for(let s of D){
   const x=s*6.694
   for(let j=0;j<4;j++){
     const z=18.86+j*3.478
     X(x,y+.059,z,1.326,.094,.248,white,BULB,2.116)
   }
 }
 if(i===3||i===4||i===5){
   for(let j=0;j<5;j++){
     const x=(j-2)*4.273,start=i===5?7.031:3.252
     X(x,y-.043,(start+16.853)*.5,.064,.088,16.853-start,coal,STEEL)
     for(let n=0;n<3;n++){
       const z=start+1.473+(15.284-start)*n*.485
       R(x,y-.079,z,x,y-.288,z-.083,.08,white,STEEL)
       R(x,y-.284,z-.088,x,y-.311,z-.094,.059,white,BULB,7,2.731)
     }
   }
 }
}
function occupant(k,x,y,z,a,h=0,role='view'){
 const m=k.frame().elements,seats=k.parent.userData.diners??=[]
 seats.push([m[12]+m[0]*x+m[8]*z,m[14]+m[2]*x+m[10]*z,Math.atan2(m[8],m[10])+a,
    m[13]+y,h,role==='diner',0,false,role])
}
function serve(g,i){
 const {X,R,L,lathe,group,k,print}=g,y=Y[i]
 const cover=(x,a,z,t,c)=>{
   X(x,a,z,.226,.042,.311,c,SEAT,1,t)
   X(x,a+.026,z,.159,.011,.134,ivory,WALL,1,t)
 }
 for(let [x,z,w,d,use] of rooms[i]){
   if(use==='bench'){
     X(x,y+.086,z,w-.18,.176,d-.18,iron,STEEL)
     X(x,y+.298,z,w-.074,.31,d-.07,walnut,PLY)
     X(x,y+.464,z,w,.094,d,oak,PLY)
     if(i===6)for(let j=-2;j<=2;j++)X(x+j*w*.186,y+.52,z,w*.171,.021,d-.016,oak,PLY)
     continue
   }
   if(use==='store'){
     X(x,y+.476,z,w-.04,.922,d-.038,0x553923,PLY)
     X(x,y+.941,z,w,.066,d,maple,PLY)
     for(let j=0;j<4;j++)for(let t of D){
       let u=x+(j-1.5)*.432,v=z+t*.32
       for(let a=0;a<3;a++)cover(u,y+.991+a*.051,v,.04*t+sin(a*4.379)*.023,tone[(i+j+t+4)%7])
     }
     continue
   }
   if(use==='coat'||use==='office'){
     X(x,y+2.044,z,w,4.203,d,walnut,PLY)
     X(x,y+1.673,z+d*.5+.031,w-.276,1.558,.121,black,STEEL)
     print(use==='coat'?'COAT CHECK':'ILLUMINATION CENTER',x,y+2.867,z+d*.5+.029,w-.271,.243)
     X(x,y+.985,z+d*.5+.061,w-.071,.081,.179,steel,STEEL)
     for(let t of D)X(x+t*w*.466,y+2.002,z+d*.5+.096,.037,3.948,.062,brass,STEEL)
     continue
   }
   if(use==='shelf'){
     X(x,y+.479,z,w,.956,d,walnut,PLY)
     X(x,y+1.035,z,w,.112,d,marble,TERRAZZO)
     X(x-w*.298,y+2.471,z,.229,2.781,d,dark,STEEL)
     for(let j=0;j<3;j++)X(x,y+1.469+j*.369,z,w-.149,.061,d-.113,oak,PLY)
     for(let j=-8;j<=8;j++)for(let t=0;t<2;t++){
       const b=y+1.505+t*.369,v=z+j*.314
       if((j+t)%3)R(x+.173,b,v,x+.173,b+.178,v,.082,t?walnut:ivory,SEAT,7)
       else X(x+.177,b+.124,v,.22,.247,.193,t?0x774432:0x41786c,PLY)
     }
     continue
   }
   if(use==='desk'||use==='cafe'){
     const a=x>0?-H:H
     group(x,y,z,a,()=>{
       X(0,.533,0,d,1.069,w-.163,0xc5905f,PLY)
       X(0,1.061,0,d+.03,.091,w,0x79604f,PLY)
       X(0,.119,w*.5-.067,d,.051,.054,0xffddb2,BULB,2.66)
       for(let j of D){
         const u=j*d*.328
         X(u,1.221,.117,.073,.263,.133,iron,STEEL)
         X(u,1.372,.119,.485,.298,.071,black,STEEL,1,0,-.108)
         X(u,1.373,.071,.424,.272,.017,0x7a96a4,BULB,1.391)
         X(u+.406,1.129,.157,.166,.084,.207,iron,STEEL)
       }
       if(use==='cafe'){
         X(0,1.461,.027,1.317,.702,.626,steel,STEEL)
         X(0,1.41,.359,.968,.396,.131,black,STEEL)
         for(let j=-2;j<=2;j++){
           R(j*.194,1.121,.362,j*.194,1.258,.362,.067,ivory,WALL,7)
           R(j*.194,1.249,.362,j*.194,1.265,.362,.048,ebony)
         }
         X(0,2.971,-1.946,4.906,.867,.175,coal,STONE)
         print('STUDIO CAFE',0,3.032,-1.839,3.923,.391,ivory)
         for(let j=-4;j<=4;j++){
           X(j*.513,2.428,-1.698,.331,.403,.092,tone[(j+9)%7],SEAT)
           X(j*.513,2.466,-1.639,.16,.084,.043,ivory,WALL)
         }
       }else{
         X(0,1.408,.167,.867,.586,.058,coal,STEEL)
         print('WELCOME',0,1.434,.214,.764,.164)
       }
     })
     occupant(k,x+(x>0?1.121:-.994),y,z+d*.327,a,.0,'register')
     continue
   }
   if(use==='table'){
     R(x,y+.026,z,x,y+.772,z,.046,ebony,STEEL)
     R(x,y+.012,z,x,y+.050,z,.238,iron,STEEL,14)
     R(x,y+.754,z,x,y+.816,z,.443,maple,PLY,20)
     for(let t of D){
       const u=x+t*.782
       R(u,y+.432,z,u,y+.526,z,.223,walnut,PLY,10)
       for(let j=0;j<3;j++)R(u+.112*sin(j*tau/3),y+.446,z+.112*cos(j*tau/3),u+.187*sin(j*tau/3),y,z+.187*cos(j*tau/3),.019,iron,STEEL,5)
       R(x+t*.224,y+.823,z,x+t*.224,y+.958,z,.065,white,WALL,8)
       R(x+t*.224,y+.958,z,x+t*.224,y+.966,z,.043,ebony,PLY,8)
     }
     continue
   }
   if(use==='books'){
     X(x,y+1.824,z,w,3.611,d,walnut,PLY)
     X(x-Math.sign(x)*w*.488,y+1.723,z,.077,3.14,d-.284,white,BOOK)
     for(let j=0;j<10;j++)X(x,y+.178+j*.339,z,w+.111,.038,d,oak,PLY)
     for(let j=0;j<7;j++)X(x,y+1.696,z+d*(j/6-.5),w+.119,3.164,.034,oak,PLY)
     continue
   }
   if(use==='class'||use==='read'){
     X(x,y+.728,z,w,.094,d,oak,PLY)
     for(let s of D)for(let t of D)X(x+s*w*.464,y+.351,z+t*d*.447,.146,.69,.147,walnut,PLY)
     for(let j=-1;j<=1;j++){
       let a=x+j*1.369
       for(let t of D){
         const b=z+t*(d*.5+.241)
         X(a,y+.448,b,.513,.106,.487,j===0?walnut:steel,SEAT)
         X(a,y+.758,b+t*.224,.516,.569,.077,walnut,PLY)
         for(let v of D)X(a+v*.219,y+.224,b,.041,.449,.398,iron,STEEL)
         cover(a-.027,y+.812,z+t*.414,.074*t,tone[(i+j+t+2)%7])
       }
       if(use==='read'){
         R(a,y+.785,z,a,y+1.232,z,.029,brass,STEEL,8)
         R(a,y+1.232,z,a,y+1.309,z,.21,bronze,STEEL,12)
         R(a,y+1.186,z,a,y+1.218,z,.187,0xffe7af,BULB,12,3.495)
       }else{
         R(a,y+.782,z,a,y+.907,z,.074,white,WALL)
         for(let u=-2;u<=2;u++)R(a,y+.837,z,a+u*.04,y+1.069+u*.009,z+.01,.011,tone[u+3],PLY,5)
       }
     }
     continue
   }
   if(use==='vista'){
     X(x,y+.341,z,w,.644,d,iron,STONE)
     for(let t of D){
       X(x+t*(w*.5-.033),y+2.756,z,.081,4.316,d,glass,GLASS)
       X(x,y+2.754,z+t*(d*.5-.018),w,4.321,.089,glass,GLASS)
       for(let j=-2;j<=2;j++)X(x+j*w*.248,y+2.821,z+t*d*.5,.052,4.483,.079,black,STEEL)
     }
     print('VISTA ROOM',x,y+2.997,z+d*.5+.059,2.873,.421,ivory)
   }
 }
}

function garden(g,lod){
 const {k,R,lathe,X}=g,{box:B,rod:rod}=k,y=Y[6]
 const {left,right,a,b,end,rise}=lookout
 const length=a-b,x=(left+right)*.5,angle=Math.atan2(rise,length)
 const raw=lod>=2?iron:k.finish('charcoal'),roof=lod>=2?grey:k.finish('concrete')
 // South-facing roof terrace. The stair roof has a triangular glass
 // cheek and a small top landing facing the downtown skyline.
 B(x,y+rise*.5,(b+end)*.5,right-left,rise,b-end,raw)
 if(lod)B(x,y+rise*.5-.199,(a+b)*.5,right-left,.663,hypot(length,rise),roof,0,angle)
 else{
   for(let j=0;j<29;j++){
     const h=rise*(j+.5)/29,z=a-length*(j+.5)/29
     B(x,y+h*.5,z,right-left,h,length/29+.001,raw)
     B(x,y+h-.027,z,right-left+.006,.054,length/29+.004,roof)
   }
 }
 for(let t of D){
   const u=x+t*((right-left)*.5-.056)
   B(u,y+rise*.5+.451,(a+b)*.5,.173,1.028,hypot(length,rise),raw,0,angle)
   B(u,y+rise+.486,(b+end)*.5,.197,1.062,b-end,raw)
   if(!lod){
     rod(u-.077*t,y+.958,a,u-.077*t,y+rise+.958,b,.041,steel,7)
     rod(u-.077*t,y+rise+.958,b,u-.077*t,y+rise+.958,end,.041,steel,7)
     for(let j=0;j<26;j++){
       const h=rise*(j+.5)/26,z=a-length*(j+.5)/26
       X(u+t*.094,y+h*.5,z,.047,h,length/26+.001,0x436067,GLASS)
       if(j%4===1)B(u+t*.167,y+h*.5,z,.078,h+.058,.083,raw)
     }
   }
 }
 // Steel crib, diagonals, staves and hoops of the roof tank.
 const tx=-7.638,tz=44.858,h=3.143,r=2.043
 for(let t of D)for(let s of D){
   const u=tx+t*1.498,v=tz+s*1.496
   B(u,y+h*.5,v,.133,h,.14,black)
   if(lod>=2)continue
   rod(u,y+.251,v,u-t*2.986,y+h-.146,v,.034,iron,5)
   rod(u,y+.251,v,u,y+h-.146,v-s*2.988,.034,iron,5)
   B(u,y+.144,v,.411,.278,.44,stone)
 }
 rod(tx,y+h,tz,tx,y+h+4.124,tz,r,0x604331,18)
 lathe(tx,y+h+4.124,tz,[[2.188,0],[2.077,.144],[.105,1.18],[.051,1.27]],0x4d4d4b,STEEL,lod?12:27)
 if(lod>=2)return
 for(let j=0;j<8;j++)rod(tx,y+h+.166+j*.531,tz,tx,y+h+.221+j*.531,tz,r+.029,0x292626,23)
 B(tx,y+h-.093,tz,3.793,.186,3.827,black)
 if(!lod){
   for(let j=0;j<52;j++){
     const a=tau*j/52
     B(tx+r*sin(a),y+h+2.039,tz+r*cos(a),.042,4.067,.027,j%3?0x4a382f:0x8c644a,a)
   }
   for(let u of [-.273,.273])rod(tx+u,y+.091,tz+r+.149,tx+u,y+h+4.571,tz+r+.149,.032,iron)
   for(let j=0;j<24;j++)rod(tx-.276,y+.193+j*.321,tz+r+.149,tx+.276,y+.193+j*.321,tz+r+.149,.026,iron,5)
 }
 const greens=[0x627452,0x879249,0x587035,0x657d55,0xbdaa67,0x99ab60,0x505e3c,0xaf8661]
 const rnd=k.rng(1091054),beds=[]
 for(let [x,z,w,d,type] of rooms[6]){
   if(type!=='grass')continue
   beds.push(function planting(){
   B(x,y+.263,z,w,.544,d,raw)
   B(x,y+.563,z,w-.143,.097,d-.144,0x48402f)
   if(lod)B(x,y+.813,z,w-.183,.449,d-.168,greens[floor(rnd()*5)])
   else{
     // Clumps are tapered and lean into one another across the planter.
     const points=greens.map(()=>[]),tri=greens.map(()=>[])
     for(let i=0;i<d*31;i++){
       const U=x+(rnd()-.5)*(w-.463),V=z+(rnd()-.5)*(d-.477),h=.221+rnd()*.552
       const color=floor(rnd()*greens.length)
       for(let j=0;j<5;j++){
         const a=rnd()*tau,t=.103+rnd()*.239,b=rnd()*.069+.034,B=y+.561
         const dx=sin(a)*t,dz=cos(a)*t,W=h*(.741+rnd()*.532)
         const P=points[color],K=tri[color],q=P.length/3
         P.push(U,B,V,U-b*cos(a)+dx*.37,B+.52*W,V+b*sin(a)+dz*.37,
           U+dx,B+W,V+dz,U+b*cos(a)+dx*.37,B+.52*W,V-b*sin(a)+dz*.37)
         K.push(q,q+1,q+2,q,q+2,q+3)
       }
     }
     for(let n=0;n<greens.length;n++)if(points[n].length)g.mesh(points[n],tri[n],greens[n],SEAT,1.095)
     for(let j=0;j<d*.88;j++){
       const u=x+(rnd()-.5)*w*.751,v=z+(rnd()-.5)*d*.811,h=y+1.274+rnd()*.43
       rod(u,y+.606,v,u+.13,h,v-.116,.013,greens[2],4)
       rod(u+.13,h,v-.116,u+.211,h+.197,v-.211,.044,0xdab777,5)
     }
   }
   })
 }
 B(0,y+1.018,58.133,21.147,.132,.162,raw)
 for(let j=-7;j<=7;j++)B(j*1.492,y+.531,58.133,.062,1.091,.089,raw)
 B(0,y+4.484,54.157,22.371,.459,.548,raw)
 for(let s of D)B(s*10.873,y+2.247,54.159,.439,4.487,.548,raw)
 if(k.phases)k.phases(...beds);else for(let bed of beds)bed()
}
// Original changing-light and sculptural studies. No image of a current
// installation is projected over the geometry.
function installations(g,i){
 const {X,R,print}=g,y=Y[i]
 if(i===0){
   X(0,y+2.096,60.955,14.664,3.918,.179,black,STONE)
   for(let j=-21;j<=21;j++){
     const h=1.312+.728*sin(j*.447)+.367*cos(j*1.738)
     X(j*.304,y+1.987,60.836,.126,h,.053,j%3?0xee7125:0x459cd3,BULB,2.713)
   }
   for(let s of D)for(let t=0;t<2;t++){
     let a=s*10.886,z=t?51.218:38.227
     X(a,y+1.994,z,.137,2.476,5.327,black,STEEL)
     for(let m=-5;m<=5;m++)for(let n=-2;n<=2;n++){
       const c=(n+m+t+9)%4
       X(a-s*.081,y+2.014+n*.391,z+m*.431,.061,.256,.256,[0xff814b,0xffe3a8,0x24507c,0x643627][c],
         c===2?SEAT:BULB,1+.71*cos(m*.571+n*1.47))
     }
   }
 }
 if(i===4){
   X(0,y+.158,52.331,4.31,.319,4.414,ivory,WALL)
   X(0,y+.331,52.331,1.853,.039,1.217,bronze,STEEL)
   for(let t of D){
     const u=t*.271
     R(u,y+.344,52.331-u*.512,u,y+.608,52.331-u*.512,.039,bronze,STEEL,9)
     R(u,y+.602,52.331-u*.512,0,y+.594,52.331,.032,brass,STEEL,9)
   }
   print('LAND AND LIGHT',-4.061,y+2.073,61.088,5.341,.566,coal,PI)
   X(-4.084,y+1.532,61.089,5.292,.047,.021,bronze,STEEL)
   print('THE COLLECTION',-4.054,y+1.161,61.088,3.073,.218,iron,PI)
   const point=a=>[1.647*sin(2*a)+.143*cos(5*a),y+2.061+1.467*sin(a),52.331+1.864*cos(a)]
   for(let j=0;j<89;j++){
     let a=tau*j/89
     const p=point(a),q=point(a+tau/89)
     R(...p,...q,.084,brass,STEEL,8)
     if(j%3===1)R(...p,...point(PI-a),.024,bronze,STEEL,6)
   }
 }
 if(i===5){
   for(let s of D){
     X(s*10.833,y+2.539,13.663,.111,3.754,7.642,ivory,WALL)
     for(let j=-7;j<=7;j++){
       let z=13.652+j*.467
       X(s*10.712,y+2.383+.278*sin(j*.529),z,.154,2.973,.317,tone[(j+9)%7],SEAT,.898,0,.067*sin(j*.419))
     }
   }
   print('NORTH LOFT',0,y+3.691,7.006,4.321,.389)
   print('SOUTH LOFT',0,y+3.673,61.117,4.321,.389,ivory,PI)
 }
}

function visitors(k){
 // Eight seated patrons leave both stair aisles open. A half-depth
 // offset places each at the edge of the correct broad timber tread.
 for(let [j,x] of [[1,-2.953],[1,-2.378],[3,1.955],[4,-3.317],[6,.941],[7,-1.487],[8,2.543],[8,3.098]]){
    let t=(S.b-S.a)/11,z=S.a+(j+.5)*t
    occupant(k,x,foot(z)-.397,z+t*.294,.061*cos(j),.397,'spectator')
 }
 occupant(k,-6.54,Y[0],23.767,H,.526,'diner')
 occupant(k,6.257,Y[0],24.276,-H,.526,'diner')
 occupant(k,-6.184,Y[3],6.442+1.089,PI,.499,'desk')
 occupant(k,3.909,Y[3],11.083-1.089,.035,.499,'desk')
 occupant(k,1.344,Y[4],8.072+1.054,PI,.499,'reader')
 for(let i of [1,2,3,4]){
    occupant(k,-8.073,Y[i],38.603,-H+.147)
    occupant(k,6.389,Y[i],41.393,PI-.438)
 }
 occupant(k,-8.179,Y[1],10.763,PI+.103,0,'browse')
 occupant(k,1.137,Y[6],56.726,.021)
}
const routes=[]
const path=(i,p,step=11.613,pace=.858,hint=Y[i]+1.655)=>routes.push([p,step,'walk',pace,.146,hint])
path(1,[[entrance,1.344],[entrance,3.391],[1.834,3.595],[4.653,3.714],
 [4.651,5.842],[4.653,9.778],[4.648,13.564],[4.658,15.434],[4.649,17.193]],12.419,.801,stoopHint)
path(1,[[-5.383,3.993],[-3.418,3.984],[2.722,4.216],[6.649,4.187],[6.738,8.914],
 [6.728,13.837],[6.616,18.246],[6.431,22.217],[6.298,26.409]],15.481)
for(let i of [1,2,3,4]){
  const z=i===4?43.738:45.426
  path(i,[[.043,30.814],[.053,34.282],[-3.091,36.236],[-3.916,39.547],
   [-2.291,z-1.774],[.031,z-.662],[.041,z+1.963],[3.527,z+4.611],[6.157,52.611]],14.426)
}
path(3,[[-.143,17.857],[-.128,15.131],[-.351,11.037],[-.408,6.306],[-2.409,4.139]],13.417)
path(5,[[2.387,45.234],[-3.062,41.311],[-2.941,35.741],[-1.711,31.145],[-3.071,28.497]],15.431)
path(6,[[-.416,29.871],[-.061,32.694],[-2.678,36.168],[-2.637,40.109],
 [-2.518,46.042],[1.343,49.036],[2.391,54.614]],14.172)
const bodies=new WeakMap()
function prepareView(group,eye,o){
 let bins=bodies.get(group)
 if(!bins){
   bins=[[],[],[],[],[],[],[],[],[]]
   for(let m of group.children){
     const id=m.material?.userData?.smh
     if(id&&bins[id])bins[id].push(m)
   }
   bodies.set(group,bins)
 }
 const [x,z]=o.toLocal(eye.x,eye.z),h=eye.y-o.Y
 const inside=abs(x)<11.678&&z>-.347&&z<61.798&&h<39.328
 const front=abs(x)<31.784&&z> -39.834&&z<3.994&&h<15.126
 const deck=h>30.931&&abs(x)<57.429&&z> -26.72&&z<102.376&&h<81.314
 const i=nearest(h-1.655),close=z>12.519&&z<34.724
 for(let id=1;id<=8;id++){
   const visible=id===8?inside||front||deck:
     id===7?deck||inside&&i===6:
     inside&&(i===id-1||close&&abs(i+1-id)<2||i<=1&&id<=3)||front&&id<=3
   for(let m of bins[id])m.visible=visible
 }
}
function build(k,b,lod=0){
 const phases=(...jobs)=>{if(k.phases)k.phases(...jobs);else for(let fn of jobs)fn()}
 k.group(b.x,0,b.z,b.ry,()=>{
   envelope(k,lod)
   if(lod>=2){
      k.box(-7.64,36.25,44.858,3.808,4.62,3.881,walnut)
      k.box(0,34.339,24.251,22.127,6.376,14.71,coal)
      return
   }
   const front=kit(k,0)
   phases(function frames(){facade(front,lod)},function terrace(){garden(front,lod)})
   if(lod)return
   const core=kit(k,8)
   phases(function glazing(){thresholdDoors(front)},function plates(){decks(core)},
     function terrazzo(){flights(core)},function oakStoop(){stairs(core)})
   for(let i=0;i<7;i++)phases(function floor(){
     const g=kit(k,i+1)
     phases(function landing(){doorframes(g,i)},function tracks(){galleryLights(g,i)},
       function furnishings(){serve(g,i)},function exhibits(){
         installations(g,i)
         window.StudioExhibit?.display?.(g,i,Y[i])
       })
   })
   visitors(k)
 })
}
window.Landmarks ||= {}
window.Landmarks.studioMuseum={label:'Studio Museum in Harlem',bins:['1091054'],ignoreBins:['1091054'],
 lon:-73.9475058307077,lat:40.80847982552933,north:29,w:23.04,depth:124,h:42.367,
 walk,block:blocked,build,prepareView,lifts,phased:true,phaseMid:true,nearRange:168,midRange:667}
window.StudioMuseum={world,levels:Y,lift,entrance,S,G,u,turn,lookout,stairHint,inside,walk,
 blocked,rooms,partitions,stair,between,foot,stoop,routes}
})()
