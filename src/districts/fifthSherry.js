// Fifth Avenue from East 59th to East 60th. Same axis as Grand Army Plaza.
// U,V put the landmark origin under the hotel. Heights in local metres.
;(()=>{
'use strict'
const {PI,abs,cos,sin,tan,max,min,round,ceil,floor,hypot,sqrt,atan2}=Math,H=PI/2,tau=PI*2,S=[-1,1]
const avg=(a,b)=>(a+b)*.5,fit=(x,a=0,b=1)=>min(max(x,a),b)
const x0=-496.3878622628,z0=-5127.8437878277,turn=.06274657313916199,U=59.084,V=-79.553
let height,base=15.152191318
function init(k,b){height=k.height;base=height(b.x,b.z)}
function grade(x,z){
 return height(x0+x*cos(turn)+z*sin(turn),z0-x*sin(turn)+z*cos(turn))-base
}
const A=40.514,E=77.652,N=-94.257,D=-64.853
const X=avg(A,E),Y=avg(N,D),P=.168,F=[P,P,62.406],deck=F[2],eye=1.655
const west=[-91.276,-85.639,-79.552,-73.481,-67.819],door=west[1],cafe=avg(west[2],west[3])
const south=[43.476,48.861,53.633,58.401,63.167,67.942,72.712,76.453]
const shaft=60.667,landing=59.298
const corridor=[A,shaft,-88.082,-83.196],room=[A,58.385,-82.852,-70.723]
const terrace=[A+.242,E-.242,N+.242,D-.242],hotel=[A,E,N,D]
const north=[[40.484,78.949,-125.285,-94.288],[78.946,85.272,-111.95,-94.288]]
const ends=['The Sherry-Netherland','Harry Cipriani','Park Terrace'],heights=[5.723,3.233,3.193]
const lifts=[0,2].map(i=>({
 bank:'The Sherry-Netherland',building:'The Sherry-Netherland',x:landing-U,z:door-V,y:F[i],r:1.28,
 fromFloor:i?18:1,toFloor:i?1:18,name:i?'Lobby':'Park Terrace',
 deckLabel:'Sherry · '+(i?ends[i]:'Lobby'),landingLabel:'Sherry · '+(i?ends[i]:'Lobby'),duration:5.57,
 to:{x:landing-U,z:door-V,y:F[2-i],yaw:i?-1.598:-1.672,pitch:.044,fov:68}
}))
const blank=()=>[[],[],[]],decor=blank(),walls=blank(),blocks=blank(),outside=[]
const diners=[],hosts=[],stools=[]
function inside([a,b,c,d],x,z,r=0){return x>a-r&&x<b+r&&z>c-r&&z<d+r}
function solid(arr,x,z,w,d,rot=0,n=.153){
 const dx=(abs(cos(rot))*w+abs(sin(rot))*d)*.5+n
 const dz=(abs(cos(rot))*d+abs(sin(rot))*w)*.5+n
 arr.push([x-dx,x+dx,z-dz,z+dz])
}
function wall(f,x,u,z,v,m=0,y=0,h=heights[f]){
 walls[f].push([x,u,z,v,m,y,h])
 blocks[f].push([x-.157,u+.157,z-.157,v+.157])
}
function item(f,kind,x,z,w,d,rot=0,n=0,clear=.119,y=F[f]){
 decor[f].push({kind,x,z,w,d,rot,n,y})
 if(clear!==false)solid(blocks[f],x,z,w,d,rot,clear)
}
const seated=(f,x,z,rot,h)=>diners.push([x-U,z-V,rot,F[f],h])
const host=(f,x,z,rot)=>hosts.push([x-U,z-V,rot,F[f]])

const mark=(x,z,w,d,clear=.165)=>solid(outside,x,z,w,d,0,clear)
const clock=[34.806,-76.346],canopy=34.224
for(let s of S)mark(canopy+.243,door+s*1.619,.422,.424)
mark(...clock,.638,.625)
function walk(u,v,h=eye+P){
 const x=u+U,z=v+V,y=h-eye
 if(y>27&&inside(hotel,x,z))return deck
 if(x<A-.478||x>E+.2||z<N-.261||z>D+.199)return
 if(inside(corridor,x,z)||inside(room,x,z))return P
 if(x<=A+.196&&(abs(z-door)<1.663||abs(z-cafe)<.734))return P
 if(x>54.009&&x<55.764&&z>=-83.225&&z<=-82.842)return P
}
function block(u,v,h=eye+P){
 const x=u+U,z=v+V,y=h-eye
 if(x<A-8.132||x>85.574||z<-127.313||z>D+.261)return false
 if(y>27&&inside(hotel,x,z,.214)){
   if(!inside(terrace,x,z,-.158))return true
   for(let p of blocks[2])if(inside(p,x,z))return true
   return false
 }
 for(let p of north)if(inside(p,x,z,.128))return true
 if(inside(hotel,x,z,.219)){
   if(x<A+.726&&(abs(z-door)<1.144||abs(z-cafe)<.487))return false
   if(abs(x-54.885)<.642&&z>-83.621&&z<-82.476)return false
   const f=inside(corridor,x,z,-.254)?0:inside(room,x,z,-.288)?1:-1
   if(f<0)return true
   for(let p of blocks[f])if(inside(p,x,z))return true
   return false
 }
 for(let p of outside)if(inside(p,x,z))return true
 return false
}
const vaults=[44.006,48.361,52.717,57.073],counter=50.538,liftX=shaft
wall(0,40.589,48.793,-88.275,-88.082)
wall(0,52.291,shaft,-88.275,-88.082)
wall(0,40.579,54.009,-83.195,-83.033)
wall(0,55.765,shaft,-83.195,-83.033)
wall(0,shaft,60.793,-88.106,-83.185)
wall(0,48.781,52.307,-88.273,-88.078,0,2.788)
item(0,'desk',counter,-87.898,3.602,.756)
host(0,counter-.367,-88.616,0)
for(let x of vaults)for(let s of S)solid(blocks[0],x,door+2.286*s,.49,.461)
for(let [x,s]of [[44.821,1],[47.576,1],[44.807,-1],[47.607,-1],[49.41,1],[51.861,1],[53.592,-1],[56.161,-1]]){
 item(0,'club',x,door+1.907*s,.718,.774,s<0?.158:PI-.168,0,.109)
}
for(let [x,s]of [[46.147,1],[46.19,-1],[50.559,1],[54.853,-1]])item(0,'lamp',x,door+1.953*s,.513,.517)
for(let s of S)item(0,'urn',42.881,door+1.821*s,.487,.476)
wall(1,40.579,54.008,-83.029,-82.853,1)
wall(1,55.772,58.401,-83.029,-82.853,1)
wall(1,58.385,58.494,-82.824,-70.711,1)
wall(1,40.593,58.385,-70.723,-70.553,1)
const booths=[42.689,45.371,48.051,50.733,53.414],barZ=-76.756
for(let s of S){
 let z=s<0?-81.379:-72.257
 for(let j=0;j<5;j++){
   const x=booths[j]
   item(1,'round',x,z,1.177,1.177)
   for(let t of S){
      let a=t>0?-H:H
      item(1,'chair',x+.795*t,z,.434,.48,a)
      if((s>0&&j%2===0||s<0&&j===1)&&t<0)seated(1,x+.795*t,z,a,.461)
   }
   item(1,'chair',x,z+.795*s,.434,.48,s<0?0:PI)
 }
}
for(let [x,z,a]of [[47.104,-78.374,-.122],[50.321,-78.171,.238],[47.051,-75.041,-.193],[50.371,-74.98,.308]]){
 item(1,'round',x,z,1.177,1.177,a)
 for(let t of S){
    item(1,'chair',x+t*.782*cos(a),z-t*.782*sin(a),.434,.48,a-H*t)
    item(1,'chair',x+t*.782*sin(a),z+t*.782*cos(a),.434,.48,a+(t>0?PI:0))
 }
}
item(1,'host',42.338,-78.567,.91,.631,-H)
item(1,'bar',56.581,barZ,5.343,.739,-H)
for(let j=-3;j<=3;j++){
 let z=barZ+j*.677
 item(1,'stool',55.727,z,.386,.382,H)
 if(j===-2||j===1)seated(1,55.727,z,H,.749)
}
host(1,57.243,barZ+.617,-H)
for(let z of [-81.793,-71.768])item(1,'urn',57.537,z,.731,.741)
const westRoom=44.306,southRoom=-67.849
const suite=[westRoom,shaft,-88.648,southRoom]
const porch=[59.144,72.007,-73.438,southRoom]
const study=[46.103,55.407,-94.22,-88.649]
const port=54.962,park=-81.007,northEnd=-89.272
const towers2=[
 [40.464,46.014,-94.293,-88.841],
 [40.504,46.051,-70.429,-64.792],
 [72.078,77.632,-70.394,-64.846],
 [55.414,59.108,-94.286,-88.654],
 [shaft,77.601,-85.732,-73.446],
 [72.011,77.601,-73.439,-70.348]
]
for(let [a,b,c,d]of towers2)solid(blocks[2],avg(a,b),avg(c,d),b-a,d-c)
wall(2,westRoom,46.103,-88.906,-88.624,2)
wall(2,46.088,48.609,-88.901,-88.621,2)
wall(2,50.797,shaft,-88.909,-88.615,2)
wall(2,45.934,46.105,-94.203,-88.741,2)
wall(2,46.086,55.417,-94.235,-94.073,3)
wall(2,55.316,55.534,-94.241,-88.873,2)
wall(2,shaft,60.859,-88.836,-87.139,2)
wall(2,shaft,60.836,-87.122,-73.411,2)
wall(2,60.833,64.722,-73.586,-73.397,2)
wall(2,66.579,72.126,-73.611,-73.394,2)
wall(2,72.007,72.155,-73.419,southRoom,2)
wall(2,44.291,44.518,-88.611,park-1.028,3)
wall(2,44.291,44.518,park+1.028,-70.658,3)
wall(2,46.024,port-1.027,southRoom-.168,southRoom,3)
wall(2,port+1.027,63.142,southRoom-.168,southRoom,3)
wall(2,65.137,72.118,southRoom-.168,southRoom,3)
wall(2,59.102,59.29,-73.498,-71.922,2)
wall(2,59.102,59.29,-69.497,southRoom,2)
wall(2,53.749,53.996,-88.63,-86.811,2)
wall(2,53.749,53.996,-84.33,-80.731,2)
wall(2,53.749,53.996,-78.014,-75.63,2)
wall(2,44.319,46.501,-77.176,-76.982,2)
wall(2,49.921,53.748,-77.171,-76.981,2)
wall(2,53.907,56.042,-73.635,-73.423,2)
wall(2,58.109,60.672,-73.632,-73.406,2)
item(2,'sofa',49.214,-83.44,3.54,.942,PI)
item(2,'tray',49.229,-84.797,1.88,.872)
item(2,'club',47.263,-84.563,.745,.813,1.026)
item(2,'club',51.286,-84.63,.745,.813,-.98)
item(2,'lamp',46.062,-87.582,.554,.547)
item(2,'club',47.774,-92.305,.745,.813,.719)
item(2,'club',51.847,-92.069,.745,.813,-.561)
item(2,'tray',49.752,-92.634,1.373,.762)
item(2,'lamp',54.413,-92.873,.592,.616)
item(2,'sofa',50.673,-74.316,3.621,.937,0)
item(2,'club',48.597,-72.131,.745,.813,1.921)
item(2,'club',52.953,-72.123,.745,.813,-1.889)
item(2,'tray',50.742,-72.604,1.644,.884)
item(2,'lamp',46.982,-69.103,.741,.714)
item(2,'piano',57.185,-77.272,2.521,1.729,.611)
item(2,'desk',57.688,-88.058,2.263,.747,0,1)
for(let [x,z,a]of [[68.678,-70.704,0],[42.499,-74.671,H],[59.662,-66.437,H],[68.724,-90.097,0]]){
   item(2,'round',x,z,1.058,1.058,a)
   for(let t of S)item(2,'chair',x+.754*t*cos(a),z-.754*t*sin(a),.436,.481,a-H*t)
}
for(let z of [-86.655,-83.893,-78.632,-72.818])item(2,'hedge',41.181,z,.844,.536,H)
for(let x of [47.314,50.502,53.326,57.21,62.113,66.693,69.837])item(2,'hedge',x,-65.511,.844,.536)
for(let x of [61.43,64.883,69.423,72.819,75.843])item(2,'hedge',x,-93.714,.844,.536)
for(let z of [-93.68,-88.165])item(2,'hedge',76.995,z,.844,.536,H)
const ivory=0xe2d6b9,bone=0xc3b398,white=0xede4cc,ink=0x171211,coal=0x312824,cream=0xd1bea1
const bronze=[0x96714e,1],gilt=[0xe2b771,1],silver=[0xc6c5bb,1],black=[0x3b322c,1]
const luminous=[0xffe3b3,2],flame=[0xffd18a,3],green=[0x224e40,4],ice=[0x9ba9ad,4]
const marble=[0xd9ceaf,5],verde=[0x647463,5],rosso=[0x7a4737,5],onyx=[0x433631,5]
const cotton=[0xd5b996,7],blue=[0x223047,7],red=[0x892726,7],leather=[0x673324,7]
const ebony=[0x301b16,8],oak=[0xa27046,8],walnut=[0x643e27,8],timber=[0x43271b,8],pine=[0x29543c,7]
const ceiling=[0xe6cb9a,6],parquet=[0x805139,10],brocade=[0xa9252d,13],taupe=[0xdcd0bf,9],travertine=[0xe5d0ad,14]
const portland=[0xcfc1b6,5],sand=[0xd6cdc3,5],rose=[0x80574e,6],polished=[0x764b40,6],grit=[0x83776b,9]
const claret=0x943236,sign=0xffe4ac,steel=[0x424340,1],blackout=0x141419,opaque=0xffffff
const buff=[0xddd3c3,5],shell=[0xdbcbb3,5],granite=[0xa29887,6],brick=[0xa39385,7]
const terra=[0xc9ad8d,5],cast=[0x383830,1],copper=[0x5b897d,1],brass=[0xb59258,1],brandy=[0xa15b30,8]
const sea=[0x243936,1],iron=[0x252b29,1],matt=0x555145,venetian=[0xf2ddba,7],umber=[0x693c25,8]
const labels=['THE SHERRY-NETHERLAND','781','Harry Cipriani','DELVAUX','BRUXELLES','1829','SHERRY-NETHERLAND',
   'HARRY CIPRIANI','GUEST SERVICES','RECEPTION','SHERRY','S N','THE SHERRY','786','MARGOT','McKINNEY','785',
   'P A R C   V','PARK TERRACE','1','2','3','4','5','6','7','8','9','10','11','12','18','LOBBY','BELLINI',
   'NEW YORK','H O T E L','E. HOWARD & CO.','BOSTON','NO PARKING','SERVICE','EAST 59TH STREET','DELIVERIES',
   'PRIVATE','CONCIERGE','H O T E L   G U E S T S','EXIT','TAXI','M','J E W E L S','THE SHERRY · NEW YORK',
   'OPEN','RÉSERVE','1875','BASILICA','ROOMS','ONE','FIFTH AVENUE','781 Fifth Avenue','AUDEMARS PIGUET','AP','LE BRASSUS']
function plate(i){
 return i<8?[i%4*256+5,floor(i/4)*313+5,246,303]:[(i-8)%3*342+5,626+floor((i-8)/3)*199+5,330,189]
}
const pipe='varying vec3 vSN,vSNN;varying vec2 vSNU;uniform mat3 snBasis;uniform vec3 snOrigin;\n'
const exteriorPipe=`
vec4 snPosition=vec4(position,1.);
vec3 snNormal=normal;
#ifdef USE_INSTANCING
 snPosition=instanceMatrix*snPosition;
 snNormal=mat3(instanceMatrix)*snNormal;
#endif
vSN=snBasis*((modelMatrix*snPosition).xyz-snOrigin);
vSNN=snBasis*mat3(modelMatrix)*snNormal;
vSNU=uv;
#include <project_vertex>`
const surfaces=`
float snLine(vec2 pos,vec2 weight){
 vec2 gap=abs(fract(pos+.5)-.5),dx=fwidth(pos)+.00001;
 vec2 seam=(1.-smoothstep(weight,weight+dx*.694,gap))*(1.-smoothstep(vec2(.148),vec2(.51),dx));
 return max(seam.x,seam.y);
}
float snHash(vec2 n){return fract(sin(dot(mod(n,vec2(64.)),vec2(52.071,12.443)))*3872.261);}
vec3 snMirror(vec3 v,vec3 n){
 vec3 r=reflect(-v,n);
 bool side=abs(n.x)>.6;
 vec2 pos=vec2(side?vSN.z:vSN.x,vSN.y);
 float d=1./(.12+abs(dot(r,n)));
 vec2 a=vec2(side?r.z:r.x,r.y);
 float h=side?24.3:18.8;
 vec2 q=pos+a*h*d;
 // Heterogeneous neighboring floor heights and setbacks in the shop glass.
 float tower=floor((q.x+14.)/26.);
 float H=20.+92.*snHash(vec2(tower,1.));
 float style=step(.585,snHash(vec2(tower,9.)));
 vec2 bays=mix(vec2(3.19,3.998),vec2(1.601,3.351),style);
 vec2 s=q/bays;
 vec2 gap=abs(fract(s+.5)-.5);
 float masked=max(gap.y*1.394,gap.x*mix(1.55,1.102,style));
 float tol=min(.236,fwidth(masked)*.637);
 float glass=1.-smoothstep(.346-tol,.384+tol,masked);
 float shade=snHash(floor(s));
 vec3 tint=mix(vec3(.153,.128,.112),vec3(.116,.108,.099),style);
 vec3 wall=mix(tint,vec3(.034,.049,.076)*(.742+.403*shade),glass);
 wall*=.65+.4*smoothstep(1.,17.,q.y);
 float sky=smoothstep(H-1.821,H+.973,q.y);
 vec3 cloud=mix(vec3(.305,.421,.577),vec3(.534,.622,.729),1.-abs(n.y-r.y));
 // The west elevation faces open park, with a low band of tree cover.
 float west=1.-smoothstep(-.893,-.523,n.x);
 float leaves=sin(q.x*3.208+cos(q.y*2.518))*cos(q.y*7.227+q.x*.433);
 float canopy=16.439+3.137*sin(q.x*.447)+1.191*leaves;
 vec3 foliage=vec3(.058,.091,.047)*(.841+.249*leaves);
 vec3 park=mix(foliage,cloud,smoothstep(canopy-.61,canopy+.886,q.y));
 wall=mix(mix(wall,cloud,sky),park,west*.68);
 return mix(vec3(.054,.061,.068),wall,smoothstep(-5.,.276,q.y));
}
`
function hook(s,a){
 Object.assign(s.uniforms,{snBasis:{value:a.basis},snOrigin:{value:a.origin}})
 s.vertexShader=pipe+s.vertexShader.replace('#include <project_vertex>',exteriorPipe)
}
function exterior(d){
 const {T,a}=d
 if(a.ready)return
 a.ready=true
 a.basis=new T.Matrix3().set(cos(turn),0,-sin(turn),0,1,0,sin(turn),0,cos(turn))
 a.origin=new T.Vector3(x0,base,z0)
 function coat(kind){
   const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.043,side:T.DoubleSide})
   m.customProgramCacheKey=()=>'SN.fronts.1'
   if(kind)m.userData.snClose=kind
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float mat=floor(diffuseColor.r*.5);
        diffuseColor.r-=mat*2.;
        vec3 N=normalize(vSNN+vec3(.00001));
        vec2 q=abs(N.y)>.53?vSN.xz:vec2(abs(N.x)>.55?vSN.z:vSN.x,vSN.y);
        if(mat>4.5){
          vec2 cell=q/(mat<5.5?vec2(1.483,.477):mat<6.5?vec2(1.588,1.149):mat<8.5?vec2(.291,.099):mat<9.5?vec2(1.629,1.626):vec2(.231,.162));
          if(mat<5.5||mat>6.5&&mat<8.5||mat>9.5)cell.x+=mod(floor(cell.y),2.)*.5;
          vec2 rib=mat>9.5?vec2(.019,.022):mat>6.5&&mat<8.5?vec2(.019,.041):vec2(.003,.004);
          float cut=snLine(cell,rib);
          float grain=snHash(floor(cell));
          float patina=sin(2.331*q.y+cos(q.x*1.113)+.117*cos(q.x*18.49));
          float light=.954+.098*grain+.021*patina;
          float det=1.-smoothstep(.008,.065,length(fwidth(q)));
          float fleck=snHash(floor(q*191.))-.5;
          float aggregate=mat<6.5?.254:mat>9.5?.38:.438;
          float veins=mat>9.5?.873+.19*grain+.074*patina:1.;
          diffuseColor.rgb*=light*veins*(1.-cut*aggregate)*(1.+det*fleck*.34);
        }
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(abs(mat-1.)<.5)roughnessFactor=.358;
        if(abs(mat-6.)<.5)roughnessFactor=.306;
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        if(abs(mat-1.)<.5)metalnessFactor=.525;
      `).replace('#include <opaque_fragment>',`
        vec3 V=normalize(snBasis*(cameraPosition-snOrigin)-vSN);
        if(mat>1.5&&mat<3.5)outgoingLight=diffuseColor.rgb*(mat<2.5?1.34:2.432);
        if(abs(mat-4.)<.5)outgoingLight+=diffuseColor.rgb*.474;
        if(abs(mat-6.)<.5||abs(mat-1.)<.5){
           float edge=pow(clamp(1.-abs(dot(V,N)),0.,1.),3.);
           vec3 r=reflect(-V,N);
           float shine=pow(abs(cos(r.x*6.294+r.z*8.91+q.y*.299)),19.);
           float brass=1.-step(2.,mat);
           outgoingLight+=snMirror(V,N)*(.114+.49*edge+.074*brass);
           outgoingLight+=shine*diffuseColor.rgb*(.182*brass+.087);
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.outside=coat(0);a.carved=coat(1);a.fine=coat(2)
 function glass(show){
   const m=new T.MeshBasicMaterial({transparent:show,depthWrite:!show,side:T.FrontSide,vertexColors:true})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=>'SN.glass.'+show
   m.onBeforeCompile=s=>{
      hook(s,a)
      s.fragmentShader=pipe+surfaces+s.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 N=normalize(vSNN+vec3(.00001));
        vec3 V=normalize(snBasis*(cameraPosition-snOrigin)-vSN);
        vec3 ref=snMirror(V,N);
        float rim=pow(clamp(1.-abs(dot(V,N)),0.,1.),2.75);
        if(${show?'true':'false'}){
           outgoingLight=ref*(1.106+.293*rim);
           diffuseColor.a=.226+.271*rim;
        }else{
           vec2 uv=fract(vSNU);
           vec2 ID=floor(vSNU);
           float seed=snHash(ID);
           float hot=step(.79,seed);
           vec3 r=reflect(-V,N);
           vec2 dir=vec2(abs(N.x)>.6?r.z:r.x,r.y);
           vec2 pt=uv+dir*vec2(.149,.39);
           vec3 room=mix(vec3(.019,.027,.043),vec3(.117,.097,.071),hot);
           float blind=smoothstep(.55,.557,uv.y-seed*.46);
           float pleat=cos(163.*uv.y)*(1.-smoothstep(.003,.027,fwidth(uv.y)));
           float lamp=smoothstep(.959,.987,cos(13.413*pt.x+.719*seed))*smoothstep(.894,.933,pt.y);
           room+=vec3(.114,.108,.106)*blind*(.716+.281*pleat);
           room+=vec3(.522,.475,.379)*lamp*(hot*.646+.069);
           float line=snLine(vSNU,vec2(.015,.016));
           outgoingLight=(1.-.701*line)*mix(room,ref*1.021,.392+.448*rim)*diffuseColor.rgb;
        }
        #include <opaque_fragment>`)
   }
   return m
 }
 a.windows=glass(false);a.shop=glass(true)
 a.clear=new T.MeshBasicMaterial({color:0x738e94,transparent:true,opacity:.127,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 a.clear.userData.noShadow=true
}
const interior=`
uniform sampler2D snNoise,snArt,snAO,snVault;
uniform vec3 snLevel;
float spot(vec2 p){return exp(-dot(p,p));}
vec3 snPaint(vec3 col){
  float m=floor(col.r*.5);
  col.r-=m*2.;
  vec3 n=normalize(vSNN+vec3(.00001));
  if(!gl_FrontFacing)n=-n;
  vec3 p=vSN;
  vec3 eye=normalize(snBasis*(cameraPosition-snOrigin)-p),r=reflect(-eye,n);
  vec2 q=abs(n.y)>.55?p.xz:vec2(abs(n.x)>.55?p.z:p.x,p.y);
  float f=snLevel.x,y=p.y-snLevel.y,h=snLevel.z;
  bool cafe=abs(f-1.)<.5;
  vec2 A=(p.xz-vec2(40.,-95.))/39.;
  A=clamp(A,vec2(.001),vec2(.999));
  vec3 shade=texture2D(snAO,vec2((f+A.x)/3.,1.-A.y)).rgb;
  float ao=1.-.31*exp(-2.32*min(abs(y),abs(h-y)))*(1.-abs(n.y));
  ao*=mix(.128+.861*shade.g,1.,smoothstep(.059,.721,y));
  float fres=pow(1.-clamp(dot(n,eye),0.,1.),3.);
  float gloss=pow(max(0.,dot(r,vec3(.155,.924,.345))),24.);
  float shine=pow(abs(cos(8.*r.x+5.948*r.z+1.3*q.x)),13.);
  vec3 noise=texture2D(snNoise,q*.658).rgb-.5;
  vec3 cloud=texture2D(snNoise,q*.136).rgb-.5;
  float grain=noise.x;
  vec2 pitch=abs(fract((p.xz-vec2(45.956,-87.491))/vec2(4.433,3.703)+.5)-.5);
  float pools=spot(pitch*4.64);
  float front=exp(-.292*abs(p.x-40.5));
  float ledge=exp(-.61*abs(y-1.668));
  float nearWall=exp(-.67*abs(p.z+87.61))+exp(-.67*abs(p.z+83.65));
  float curve=1.-smoothstep(1.419,2.571,abs(p.z+85.642));
  float ceiling=.621*curve*exp(-.416*abs(y-4.801));
  float salon=.599+.28*shade.r+.419*pools+.413*ledge*nearWall+.325*front;
  vec3 daylight=vec3(.156,.193,.259);
  vec3 light=vec3(1.161,.842,.556)*(salon+ceiling)+front*daylight;
  if(cafe){
    float booths=exp(-.682*min(abs(p.z+82.291),abs(p.z+71.412)));
    float bar=spot((p.xz-vec2(57.748,-76.444))/vec2(2.194,4.807));
    vec2 row=abs(fract((p.xz-vec2(42.622,-81.329))/vec2(2.69,4.808)+.5)-.5);
    float lamps=spot(row*4.421);
    light=vec3(1.128,.837,.653)*(.68+.131*shade.r+.427*booths*ledge+.482*lamps+.648*bar);
    light+=front*daylight*2.174;
  }
  if(f>1.5){
    float outside=max(step(p.x,44.412),step(-67.763,p.z));
    outside=max(outside,step(p.z,-85.706)*step(60.011,p.x));
    float sun=exp(-.192*abs(p.x-44.303))+exp(-.243*abs(p.z+67.809));
    vec2 row=abs(fract((p.xz-vec2(47.,-82.479))/vec2(4.214,5.483)+.5)-.5);
    float lamps=spot(row*4.219);
    light=vec3(1.063,.904,.75)*(.732+.147*shade.r+.233*lamps)+daylight*2.137*sun;
    light=mix(light,vec3(1.149,1.168,1.182),outside);
  }
  vec3 value=col*light*(.811+.177*n.y+.057*n.x+.051*n.z)*ao;
  vec3 color=value;
  if(m<.5)color=value*(.978+.083*grain+.084*cloud.z);
  else if(m<1.5){
     float stripe=step(.536,sin(r.x*4.061+r.z*6.238+2.542*p.y));
     color=col*light*(.426+.387*stripe+.643*shine+.943*gloss+.34*fres+.08*grain)+.128*shine;
  }else if(m<2.5)color=col*(1.412+.071*grain);
  else if(m<3.5)color=col*(2.814+.224*sin(r.x*3.43));
  else if(m<4.5)color=value*(.828+.21*fres+.578*shine)+gloss*.377;
  else if(m<5.5){
     vec2 v=vec2(q.x+q.y*.639-.24*noise.z,q.y*.612-q.x*.364);
     float veining=texture2D(snNoise,v*.277).z-.5;
     float vein=exp(-128.*abs(veining+.095*cloud.z+.024*noise.z));
     color=value*(.964+.205*cloud.z+.147*veining-.307*vein)+.081*fres+.018*shine;
  }else if(m<6.5){
     vec2 cell=abs(fract(q/vec2(1.74,1.512)+.5)-.5);
     float trim=exp(-77.*abs(.391-max(cell.x,cell.y)));
     color=col*light*(.743+.071*grain+.091*cloud.z+.144*trim);
  }else if(m<7.5){
     vec2 pu=q*vec2(63.41,103.538);
     float textile=(cos(pu.x+pu.y)+.721*cos(pu.x-pu.y))*(1.-smoothstep(.212,3.62,length(fwidth(pu))));
     color=value*(.952+.198*grain+.197*cloud.z+.091*textile)+.114*fres*sqrt(col);
  }else if(m<8.5){
     color=value*(.946+.381*noise.y+.184*cloud.z)+sqrt(col)*(.031+.071*fres+.092*shine);
  }else if(m<9.5){
     vec2 u=q/vec2(1.729,.883);
     float wall=.891+.078*grain+.122*cloud.z-.202*snLine(u,vec2(.0025,.004));
     color=value*wall+vec3(.084,.077,.071)*fres+.027*shine;
  }else if(m<10.5){
     vec2 u=q*vec2(7.231,.562);
     u.y+=floor(u.x)*.619;
     float wood=.914+.208*noise.y+.151*cloud.z+.134*cos(floor(u.x)*15.427)-.267*snLine(u,vec2(.014,.002));
     color=value*wood+.063*fres+.021*shine;
  }else if(m<13.5){
     vec2 v=abs(fract(vec2(q.x*8.813,q.y*7.983)+.5)-.5);
     float rose=abs(length(v)-.213-.113*cos(8.*atan(v.y,v.x)));
     float flower=1.-smoothstep(.008,.038+min(.04,fwidth(rose)*.13),rose);
     color=value*(.911+.141*grain+.171*cloud.x)+vec3(.229,.097,.042)*flower;
  }else if(m<14.5){
     vec2 v=q*vec2(.242,1.213);
     vec3 vein=texture2D(snNoise,v+.012*cloud.z).rgb-.5;
     float cleft=exp(-56.*abs(.18+vein.z+.081*cloud.x));
     float tile=1.-snLine(q/vec2(4.131,.879),vec2(.0014,.003))*.318;
     color=col*light*(.928+.111*grain+.317*vein.z+.211*cloud.z-.197*cleft)*tile*(ao+.046*n.x);
  }else if(m<15.5){
     vec3 pigment=texture2D(snVault,vSNU).rgb;
     vec2 joint=vec2(q.x*1.432,q.y*1.183);
     float age=.921+.263*cloud.z+.313*grain;
     color=pigment*light*age*(.942+.094*abs(n.y));
  }else{
     vec3 art=texture2D(snArt,vSNU).rgb;
     color=art*vec3(1.137,1.052,.976)*(1.048+.107*grain)+.014*shine;
  }
  return color;
}
`
function palette(d){
 const {a,T}=d
 if(a.tiles)return
 function layer(f,part){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   m.userData.noShadow=true;m.userData.snRoom=[f,part]
   m.snVault=a.fresco;m.snNoise=a.noise;m.snArt=a.salon;m.snAO=a.shade
   m.customProgramCacheKey=()=>'SN.rooms.1'
   m.onBeforeCompile=s=>{
      hook(s,a)
      Object.assign(s.uniforms,{snNoise:{value:a.noise},snAO:{value:a.shade},snArt:{value:a.salon},snVault:{value:a.fresco},
          snLevel:{value:new T.Vector3(f,F[f],heights[f])}})
      s.fragmentShader=pipe+surfaces+interior+s.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight=snPaint(diffuseColor.rgb);
         #include <opaque_fragment>`)
   }
   return m
 }
 a.tiles=ends.map((_,f)=>{
    const letter=new T.MeshBasicMaterial({map:a.prints,vertexColors:true,alphaTest:.288})
    letter.userData.snRoom=[f,3];letter.userData.noShadow=true
    return {frame:layer(f,0),objects:layer(f,1),feature:layer(f,2),letter}
 })
}
function labelsAt(d){
 const {k,a}=d
 if(a.prints)return
 const coords=new Map()
 const board=k.tex(1024,1024,c=>{
   for(let j=0;j<labels.length;j+=3)k.phases(function type(){
     c.fillStyle='#fff';c.textBaseline='middle'
     for(let i=j;i<min(j+3,labels.length);i++){
       const x=i%4*256,y=floor(i/4)*48,t=labels[i]
       c.font=i===2?'italic bold 45px Times New Roman':(i<38?'bold 38px Times New Roman':'bold 35px Arial')
       const w=min(242,c.measureText(t).width)
       c.fillText(t,x+7,y+24,242)
       coords.set(t,[x+3,y+1,w+9,46])
     }
   })
 })
 board.anisotropy=8
 k.phases(function typeface(){
   board.needsUpdate=true
   a.prints=board;a.locations=coords
   a.titles=new k.T.MeshBasicMaterial({map:board,vertexColors:true,alphaTest:.387,side:k.T.FrontSide})
   a.titles.userData.noShadow=true;a.titles.userData.snClose=true
 })
}
function assets(d){
 const {k,a,T}=d,rng=k.rng(19821913)
 if(a.noise)return
 const noise=k.tex(192,192,(c,w,h)=>{
   const image=c.createImageData(w,h),buf=image.data
   const lattice=[5,11,23,57].map(n=>{
      const a=Float32Array.from({length:n*n},()=>rng()-.5)
      const cell=new Uint16Array(192),next=new Uint16Array(192),mix=new Float32Array(192)
      for(let j=0;j<192;j++){
         const x=j*n/192,i=floor(x),t=x-i
         cell[j]=i;next[j]=(i+1)%n;mix[j]=t*t*(3-2*t)
      }
      return (x,z)=>{
         const i=cell[x],j=next[x],r=cell[z]*n,b=next[z]*n,u=mix[x],v=mix[z]
         return (1-v)*(a[r+i]+u*(a[r+j]-a[r+i]))+v*(a[b+i]+u*(a[b+j]-a[b+i]))
      }
   })
   for(let j=0;j<192;j+=4)k.phases(function satinGrain(){
     for(let i=j;i<j+4;i++)for(let u=0;u<192;u++){
        const at=(i*192+u)*4,x=u*PI/96,z=i*PI/96
        const d=sin(x*5+z*3)+.43*cos(3*z-x*6)+.13*sin(9*x-z*11)
        buf[at]=129+147*(rng()-.5)+43*(rng()-.5)
        buf[at+1]=132+81*cos(x*49+4*d+.36*sin(x*87))+13*sin(x*27)
        buf[at+2]=126+135*lattice[0](u,i)+81*lattice[1](u,i)+56*lattice[2](u,i)+36*lattice[3](u,i)
        buf[at+3]=255
     }
   })
   k.phases(function finishNoise(){c.putImageData(image,0,0)})
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.colorSpace=T.NoColorSpace

 const imprint=k.tex(64,64,c=>{
   const halo=c.createRadialGradient(32,32,.043,32,32,31.8)
   halo.addColorStop(0,'rgba(0,0,0,.93)')
   halo.addColorStop(.39,'rgba(0,0,0,.73)')
   halo.addColorStop(1,'rgba(0,0,0,0)')
   c.fillStyle=halo;c.fillRect(0,0,64,64)
 })
 const light=k.tex(768,256,c=>{
   c.fillStyle='#efefef';c.fillRect(0,0,768,256)
   const s=256/39
   for(let f=0;f<3;f++){
     const stamps=decor[f].map(({x,z,w,d,rot})=>{
        const r=abs(sin(rot))>.5
        return [x,z,.284+(r?d:w)*.733,.284+(r?w:d)*.733]
     })
     for(let [x,u,z,v]of walls[f])stamps.push([avg(x,u),avg(z,v),.72+(u-x)*.709,.72+(v-z)*.709])
     for(let j=0;j<stamps.length;j+=6)k.phases(function pool(){
       if(!imprint.image||typeof c.drawImage!=='function')return
       c.save();c.translate(f*256,0)
       c.beginPath();c.rect(0,0,256,256);c.clip()
       for(let i=j;i<min(j+6,stamps.length);i++){
         const [x,z,w,d]=stamps[i]
         c.drawImage(imprint.image,(x-40-w)*s,(z+95-d)*s,w*2*s,d*2*s)
       }
       c.restore()
     })
   }
 })
 light.colorSpace=T.NoColorSpace
 // CC0 panels shared by URL with the University Club.
 const salon=k.tex(96,96,c=>{c.fillStyle='#947043';c.fillRect(0,0,96,96)})
 salon.anisotropy=8
 k.phases(function publish(){
   a.salon=salon
   if(typeof Image!=='undefined'){
      const img=new Image()
      img.decoding='async'
      img.onload=()=>{salon.image=img;salon.needsUpdate=true}
      img.src='./data/university-art.webp'
   }
   light.needsUpdate=noise.needsUpdate=true
   a.noise=noise;a.shade=light
 })
}
function drawing(d){
 const {k,T,G,a}=d
 const cube=new T.BoxGeometry(),card=new T.PlaneGeometry(),cylinders=new Map()
 const ball=new T.SphereGeometry(1,7,4)
 const mat=new T.Matrix4(),q=new T.Quaternion(),euler=new T.Euler(),scale=new T.Vector3(),at=new T.Vector3()
 const top=new T.Vector3(0,1,0),v=new T.Vector3(),tint=new T.Color()
 let layer,paint,letter
 function use(f,detail=true){
    if(f<0){paint=f===-2?a.carved:f===-3?a.fine:a.outside;letter=a.titles;return}
    layer=a.tiles[f];paint=detail===2?layer.feature:detail?layer.objects:layer.frame
    letter=layer.letter
 }
 function colorize(g,s){
    const col=s[0]??s,kind=s[1]??0
    if(g.snColor===col&&g.snFinish===kind)return
    let c=g.attributes.color
    if(!c){
       c=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3)
       g.setAttribute('color',c)
    }
    tint.setHex(col)
    for(let i=0;i<c.array.length;i+=3){
       c.array[i]=tint.r+2*kind;c.array[i+1]=tint.g;c.array[i+2]=tint.b
    }
    g.snColor=col;g.snFinish=kind
 }
 function add(g,s,pose=mat,m=paint){
    if(s?.isMaterial){k.add(g,s,pose);return}
    colorize(g,s);k.add(g,m,pose)
 }
 function form(x,y,z,w,h,l,ry=0,rx=0,rz=0){
    mat.compose(at.set(x,y,z),q.setFromEuler(euler.set(rx,ry,rz,'YXZ')),scale.set(w,h,l))
 }
 function box(x,y,z,w,h,l,s,ry=0,rx=0,rz=0){
    form(x,y,z,w,h,l,ry,rx,rz);add(cube,s)
 }
 function rod(x,y,z,X,Y,Z,r,s,n=8){
    const len=v.set(X-x,Y-y,Z-z).length();if(len<.0001)return
    let m=r<.043&&n<=8?-n:n
    if(!cylinders.has(m))cylinders.set(m,new T.CylinderGeometry(1,1,1,n,1,m<0))
    mat.compose(at.set(avg(x,X),avg(y,Y),avg(z,Z)),q.setFromUnitVectors(top,v.normalize()),scale.set(r,len,r))
    add(cylinders.get(m),s)
 }
 function orb(x,y,z,u,v,t,s){
    add(ball,s,mat.makeScale(u,v,t).setPosition(x,y,z))
 }
 function image(x,y,z,w,h,u,v,U,V,s,ry=0,rx=0,m=paint){
    form(x,y,z,w,h,1,ry,rx,0)
    const uv=card.attributes.uv
    uv.setXY(0,u,1-v);uv.setXY(1,U,1-v);uv.setXY(2,u,1-V);uv.setXY(3,U,1-V)
    add(card,s,mat,m)
 }
 function pane(x,y,z,w,h,s=0xfff9ee,ry=0,n=1){
    const i=round(x*2+y*.19+z*.383),j=round(y*.526+z*.18)
    image(x,y,z,w,h,i,-j,i+n,1-j,s,ry,0,a.windows)
 }
 function text(t,x,y,z,w,h,ry=0,s=ink,rx=0){
    if(Number.isInteger(t))t=labels[t]
    const [u,v,L,H]=a.locations.get(t)||(()=>{throw Error('SN label '+t)})()
    image(x,y,z,w,h,u/1024,v/1024,(u+L)/1024,(v+H)/1024,s,ry,rx,letter)
 }
 function panel(r,y,h,s){
    const [x,u,z,v]=r
    if(u>x+.001&&v>z+.001)box(avg(x,u),y,avg(z,v),u-x,h,v-z,s)
 }
 function incline(x,y,z,X,Y,Z,w,h,s){
    const D=hypot(X-x,Z-z),A=atan2(X-x,Z-z)
    box(avg(x,X),avg(y,Y),avg(z,Z),w,h,hypot(D,Y-y),s,A,atan2(y-Y,D))
 }
 function slab(a,b,c,e,s){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...e],3))
    g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();add(g,s,mat.identity())
 }
 const gem=new T.OctahedronGeometry(),drop=new T.SphereGeometry(1,6,4)
 function jewel(x,y,z,r,h,d,s,cut=true){
    add(cut?gem:drop,s,mat.makeScale(r,h,d).setPosition(x,y,z))
 }
 function band(x,y,z,r,h,s,n=14){
    rod(x,y-.5*h,z,x,y+.5*h,z,r,s,n)
 }
 // Thin arc with a true inner radius, plus a matching curved soffit.
 function arc(x,y,z,r,R,h,s,n=19,a0=0,a1=PI){
    const p=[],idx=[],uv=[]
    for(let j=0;j<=n;j++){
       let a=a0+(a1-a0)*j/n
       for(let v of [r,R])for(let end of S){
          p.push(x+v*cos(a),y+v*sin(a),z+end*h*.5)
          uv.push(j/n,(end+1)*.5)
       }
       if(!j)continue
       const q=(j-1)*4
       for(let [A,B]of [[0,1],[1,3],[3,2],[2,0]])idx.push(q+A,q+B,q+B+4,q+A,q+B+4,q+A+4)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(idx);g.computeVertexNormals()
    add(g,s,mat.identity())
 }
 function fan(x,y,z,r,s,n=16,base=0){
    const p=[x,y-base,z],uv=[.5,0],index=[]
    for(let i=0;i<=n;i++){
       const a=PI*i/n
       p.push(x+r*cos(a),y+r*sin(a),z);uv.push(.5+.5*cos(a),sin(a))
       if(i)index.push(0,i,i+1)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index);g.computeVertexNormals();add(g,s,mat.identity())
 }
 function print(x,y,z,w,h,i,ry=0,rx=0){
    const [u,v,a,b]=plate(i)
    image(x,y,z,w,h,u/1024,v/1024,(u+a)/1024,(v+b)/1024,[0xffffff,16],ry,rx)
 }
 return {G,k,T,a,use,band,jewel,arc,fan,print,B:box,R:rod,O:orb,text,image,pane,panel,slab,add,form,mat,incline}
}
// Repeated tables and fittings share local-space meshes. Keep each set
// on its own floor so that gallery culling and transparent art still work.
function copies(d,f,items,draw,name=''){
 const item=items[0]
 d.k.instanceSet('Sherry · '+(name||ends[f]+' · '+item.kind),items,local=>{
   const model={k:local,T:d.T,G:local.group,a:d.a}
   model.c=drawing(model);model.c.use(f)
   if(draw)draw(model)
   else furniture(model,{...item,x:0,z:0,rot:0},f)
 })
}
const repeat=new Set(['stool','chair','table','round','club','lamp','hedge','urn','tray'])
function fillRoom(d,f){
 const {k}=d,clusters=new Map(),others=[]
 for(let it of decor[f]){
    if(!repeat.has(it.kind)){others.push(it);continue}
    const group=[it.kind,it.n,it.w,it.d,it.y].join('.')
    if(!clusters.has(group))clusters.set(group,[])
    clusters.get(group).push(it)
 }
 for(let items of clusters.values())if(items.length>=3)k.phases(function copiesAt(){copies(d,f,items)})
 else others.push(...items)
 for(let j=0;j<others.length;j++)k.phases(function tableSetting(){furniture(d,others[j],f)})
}
// Exterior stone work. West looks over Fifth. Turn each face so +z
// is the outside normal, keeping mirrored windows correctly wound.
function border(c,[x,u,z,v],i,y,fn){
 const p=[[x,y,avg(z,v),-H],[avg(x,u),y,v,0],[u,y,avg(z,v),H],[avg(x,u),y,z,PI]][i]
 c.G(...p,()=>fn(i%2?u-x:v-z))
}
function frame(c,x,y,z,w,h,s,w0=.072,d=.052){
 const {B}=c
 for(let i of S){
    B(x+i*(w-w0)*.5,y,z,w0,h,d,s)
    B(x,y+i*(h-w0)*.5,z,w-2*w0,w0,d,s)
 }
}
function floorline(c,w,y,p,r,s){
 c.B(0,y,p*.45,w+.11,r,p*1.137,s)
}
function mullions(d,x,y,w,h,z=0,s=cast,n=2,expense=true){
 const {B,pane}=d.c
 if(d.near)B(x,y,z+.023,w+.138,h+.122,.062,0x5b564d)
 pane(x,y,z+.065,w,h,0xfff8ea,0,n)
 if(!d.near)return
 if(n>1)for(let j=1;j<n;j++)B(x+w*(j/n-.5),y,z+.085,.128,h+.068,.096,s)
 if(expense){
    B(x,y+.146,z+.094,w,.066,.057,s)
    B(x,y-.5*h-.067,z+.082,w+.26,.103,.186,granite)
 }
}
function baluster(d,w,y,z,r=1.051,rich=false){
 const {B,band}=d.c
 const gates=ceil(w/(r*3.013))
 if(!d.near){
    B(0,y+.067*r,z,w+.05,.153*r,.257*r,terra)
    B(0,y+.888*r,z,w+.04,.166*r,.256*r,buff)
    if(d.far)return
    for(let j=0;j<=gates;j++)B((j/gates-.5)*w,y+.453*r,z,.301*r,.767*r,.241*r,bone)
    return
 }
 for(let [h,t,p,s]of [[-.052,.166,.247,bone],[.084,.121,.188,cream],[.814,.137,.261,shell],[.923,.096,.304,buff]])
    B(0,y+h*r,z,w+.057,t*r,p*r,s)
 for(let j=0;j<=gates;j++){
    const x=(j/gates-.5)*w
    B(x,y+.433*r,z,.298*r,.858*r,.309*r,terra)
    if(d.far)continue
    B(x,y+.885*r,z,.437*r,.208*r,.418*r,buff)
    if(rich)B(x,y+.433*r,z+.176*r,.183*r,.49*r,.053,cream)
 }
 if(d.far)return
 const n=ceil(w/gates/(r*.246))
 for(let i=0;i<gates;i++)for(let j=1;j<n;j++){
    const x=w*((i+j/n)/gates-.5)
    B(x,y+.429*r,z,.114*r,.727*r,.105*r,buff)
    if(rich){
       B(x,y+.284*r,z,.153*r,.204*r,.163*r,bone)
       B(x,y+.675*r,z,.148*r,.102*r,.143*r,ivory)
    }
 }
}
function dentils(d,w,y,z,r=.391,deep=true){
 const {B}=d.c
 B(0,y,z-.079,w,.318,.231,terra)
 if(!d.near)return
 const n=round(w/r)
 for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    B(x,y-.016,z+.048,r*.438,.28,.227,shell)
    if(deep){
       B(x,y+.125,z+.11,r*.553,.118,.317,ivory)
       B(x,y-.194,z-.013,r*.29,.173,.197,bone)
    }
 }
}
function arcLight(d,x,y,z,r,h,s=sea,n=3){
 const {B,arc,fan,pane,R}=d.c
 if(!d.near){
    if(d.far){
       pane(x,y-.5*h+r*.324,z+.05,2*r,h+r*.664,0xdcccbc)
       return
    }
    pane(x,y-.5*h,z+.069,2*r-.042,h,0xfff2e0)
    fan(x,y,z+.071,r,[0x43525b,4],8)
    return
 }
 B(x,y-.5*h,z-.019,2*r,h,.084,coal)
 pane(x,y-.5*h,z+.035,2*r-.091,h-.053,0xfff2e0,0,n)
 fan(x,y,z+.018,r,[0x42515c,4])
 arc(x,y,z+.073,r-.036,r+.054,.159,s,d.far?7:12)
 if(d.far)return
 for(let i=1;i<n;i++){
    const u=r*(2*i/n-1)
    let top=sqrt(max(0,r*r-u*u))-.022
    B(x+u,y+.5*(top-h),z+.083,.053,top+h,.079,cast)
 }
 for(let i of S)B(x+i*r,y-.5*h,z+.065,.094,h+.057,.166,s)
 B(x,y-.5*h,z+.109,r*2,.053,.06,s)
 B(x,y,z+.075,r*2,.074,.078,s)
 B(x,y-h-.051,z+.044,r*2+.281,.13,.187,terra)
}
function windows(d,side,level){
 const {c,near,far}=d,{B,pane}=c
 c.use(-1)
 border(c,hotel,side,0,w=>{
    const street=side<2,avenue=side%2===0,count=avenue?5:7
    const loc=avenue?[-11.658,-6.266,0,6.266,11.658]:[-15.604,-10.691,-5.345,0,5.345,10.691,15.604]
    if(level<0){
       floorline(c,w,13.46,.185,.314,bone)
       floorline(c,w,13.742,.339,.164,buff)
       floorline(c,w,17.535,.221,.18,granite)
       floorline(c,w,17.738,.131,.212,shell)
       dentils(d,w,13.217,.155,.397,street)
       baluster(d,w-.451,13.79,.172,.927,near&&street)
       for(let i=0;i<count;i++){
          let u=loc[i]
          mullions(d,u,11.703,2.265,1.963,0,cast,2,true)
          mullions(d,u,15.76,2.24,1.848,0,cast,2,true)
          if(!street||i===0||i===count-1)mullions(d,u,8.418,2.212,1.826,0,cast,2,true)
          if(i>0&&i<count-1&&avenue&&!far)for(let t of S)mullions(d,u+t*1.792,9.573,.533,1.486,0,sea,1,true)
       }
       return
    }
    if(level===0){
       for(let t of S){
          B(t*(w*.5-.272),39.996,.036,.543,44.214,.074,[0xbaab98,7])
          if(street&&!far)for(let j=0;j<5;j++){
             B(t*(w*.5-.254),20.08+j*8.384,.074,.463,.553,.09,[0xc0aa8e,7])
          }
       }
       for(let i=1;i<count-1;i++){
          const u=loc[i]
          for(let t of S)B(u+t*1.461,39.338,.067,.442,42.762,.169,[0xad9e8a,7])
          if(!far){
             B(u,58.306,.114,2.429,.404,.294,terra)
             for(let j=-2;j<=2;j++)B(u+j*.416,58.569,.136,.224,.416,.294,bone)
          }
       }
       floorline(c,w,61.372,.131,.616,terra)
       floorline(c,w,61.742,.204,.179,buff)
       floorline(c,w,62.097,.295,.186,bone)
       dentils(d,w,61.897,.152,.526,false)
    }
    for(let j=level;j<min(12,level+4);j++){
       const v=19.771+j*3.589
       for(let i=0;i<count;i++){
          const u=loc[i]
          mullions(d,u,v,2.15,1.949,.015,granite,2,street)
          if(street&&avenue&&i>0&&i<count-1){
             for(let t of S)pane(u+t*2.011,v,.074,.692,1.818,0xcfcecc)
          }
          if(!far&&street&&((j*13+i*3)%19===2||j===1&&i===2)){
             B(u+.504,v-.826,.195,.929,.368,.359,granite)
             B(u+.499,v-.824,.393,.744,.243,.062,steel)
          }
       }
    }
 })
}
function body(d){
 const {c}=d,{panel}=c
 c.use(-1)
 panel(hotel,13.371,8.821,buff)
 panel(hotel,40.016,44.48,brick)
 panel(hotel,62.307,.194,granite)
 // No hidden lower storey prism. Rear returns stop at the lobby footprint.
 panel([60.836,E,N,-70.413],4.325,9.271,buff)
 panel([A+2.301,48.707,N,-88.26],4.337,9.277,shell)
 panel([48.702,52.368,N,-89.279],4.339,9.279,shell)
 panel([52.363,60.927,N,-88.26],4.337,9.277,shell)
 panel([58.508,60.816,-82.862,-70.413],4.388,9.36,buff)
}
function tent(c,x,z,y,w,d,h,s,ribs,tip=.169){
 const {G,slab,R}=c
 G(x,y,z,0,()=>{
    for(let i=0;i<4;i++){
       const W=(i%2?d:w)*.5,D=(i%2?w:d)*.5
       G(0,0,0,i*H,()=>{
          let u=W*tip,v=D*tip
          slab([-W,0,D],[W,0,D],[u,h,v],[-u,h,v],s)
          R(-W,.014,D,-u,h,v,.064,copper,6)
          for(let j=1;j<ribs;j++){
             const a=2*j/ribs-1
             R(a*W,.008,D+.041,a*u,h,v+.041,.043,copper,6)
          }
       })
    }
 })
}
function pavilion(d,x,z){
 const {c,far}=d,{B,R,band,O,arc,pane,jewel}=c
 c.use(-1)
 const box=[x-2.734,x+2.734,z-2.698,z+2.698]
 B(x,65.992,z,5.458,7.216,5.393,[0xb4a085,7])
 B(x,69.746,z,5.673,.391,5.645,terra)
 B(x,71.094,z,3.291,2.436,3.289,bone)
 for(let side=0;side<4;side++){
    border(c,box,side,0,w=>{
       for(let t of S){
          arcLight(d,t*.987,68.176,.086,.769,4.993,granite,2)
          if(d.near)arc(t*.987,68.176,.093,.821,.989,.239,terra,12)
          B(t*2.434,66.126,.093,.423,6.792,.182,terra)
          B(t*.791,71.127,-1.03,1.179,1.783,.119,coal)
          pane(t*.791,71.127,-.954,1.111,1.681)
       }
    })
 }
 tent(c,x,z,72.293,4.066,4.051,.92,copper,far?1:4)
 band(x,73.275,z,.108,.551,copper)
 O(x,73.622,z,.204,.225,.204,brass)
 jewel(x,73.988,z,.111,.389,.119,copper)
}
const upper=[44.268,77.624,-85.707,-67.806],shoulder=[44.224,77.609,-85.709,-67.804]
const neck=[44.84,59.878,-88.239,-70.93],annex=[59.871,64.068,-85.715,-73.452],bump=[64.014,66.187,-81.594,-76.918]
function retreats(d,i){
 const {c,far}=d,{B,R,panel,arc}=c
 c.use(-1)
 if(!i){
    // Enlarged double-height living room arches at the first setback.
    panel([44.297,77.616,-85.707,-67.803],67.973,4.168,brick)
    panel([44.313,59.081,-94.247,-85.711],67.996,4.194,brick)
    panel([55.413,59.064,-94.249,-88.915],64.184,3.601,brick)
    panel([60.839,77.629,-85.725,-73.453],64.146,3.528,brick)
    for(let j=0;j<4;j++){
       border(c,hotel,j,deck,w=>{
          if(j<2)baluster(d,w-.457,.031,-.129,1.164,false)
          if(j===2)c.G(8.445,0,0,0,()=>baluster(d,11.206,.031,-.159,1.116))
          if(j===3)c.G(-9.235,0,0,0,()=>baluster(d,18.111,.031,-.159,1.116))
       })
    }
    if(!d.near){
       panel([44.319,55.414,-94.251,-85.71],64.16,3.562,brick)
       panel([44.311,59.105,-85.699,-67.808],64.11,3.541,brick)
       panel([59.087,77.628,-73.442,-67.812],64.107,3.558,brick)
    }
    for(let v of [-91.539,-67.731])pavilion(d,43.285,v)
    pavilion(d,74.821,-67.688)
 }
 border(c,shoulder,i,0,w=>{
    if(i===0||i===1){
       const centers=i?[48.842,54.921,61.024,67.151]:[-86.396,-81.065,-75.742]
       const origin=i?avg(shoulder[0],shoulder[1]):avg(shoulder[2],shoulder[3])
       for(let v of centers){
          let u=v-origin
          for(let t of S){
             if(!d.near)arcLight(d,u+t*.829,68.25,.093,.729,5.053,granite,2)
             else arcLight(d,u+t*.829,68.25,.098,.714,2.249,granite,2)
             if(d.near)arc(u+t*.829,68.25,.105,.773,.873,.114,terra,13)
          }
       }
    }
    floorline(c,w,69.604,.138,.294,bone)
    floorline(c,w,69.828,.227,.157,buff)
 })
 const r=[44.279,77.608,-85.678,-67.805]
 if(!i){
    panel(r,73.319,6.676,brick)
    panel([44.415,59.102,-94.236,-85.694],73.336,6.654,brick)
    panel([44.96,59.018,-94.23,-85.706],80.572,7.792,brick)
    panel([44.807,70.408,-85.671,-67.819],80.571,7.809,brick)
    panel([70.422,77.642,-85.661,-69.351],80.543,7.794,brick)
    for(let rect of [neck,annex,bump,[64.079,77.611,-84.061,-76.311]])panel(rect,86.594,4.247,brick)
    panel([44.294,59.103,-88.267,-85.728],80.473,7.794,brick)
 }
 border(c,r,i,0,w=>{
    const n=i%2?7:3
    for(let j=0;j<n;j++){
       const u=w*((j+.5)/n-.5)
       for(let Y of [71.543,74.829])mullions(d,u,Y,2.044,1.708,0,bone,2,false)
       if(d.near)B(u+w*.481/n,73.314,.138,.411,6.094,.306,terra)
    }
    floorline(c,w,76.44,.177,.32,terra)
    baluster(d,w-.249,76.592,.17,.94)
 })
 border(c,[44.809,70.406,-85.697,-67.815],i,0,w=>{
    const n=i%2?5:3
    for(let j=0;j<n;j++){
       let u=w*((j+.5)/n-.5)
       for(let t of S){
          arcLight(d,u+t*.942,82.63,.06,.789,4.976,granite,2)
          if(d.near)arc(u+t*.942,82.63,.076,.838,.974,.194,terra,14)
       }
    }
    floorline(c,w,84.094,.161,.453,terra)
    baluster(d,w-.334,84.223,.147,.991)
 })
}
function skyShaft(d,i){
 const {c,far}=d,{B,pane,panel,arc,R}=c
 c.use(-1)
 if(!i)for(let r of [neck,annex,bump])panel(r,107.625,37.947,brick)
 border(c,neck,i,0,w=>{
    const face=i%2===0
    for(let j=0;j<3;j++){
       const x=w*(j-1)/3
       for(let y=0;y<11;y++)mullions(d,x,86.265+y*3.569,face?2.567:1.137,2.181,.056,bone,face?2:1,!far)
       for(let t of S){
          B(x+t*w*.419/3,104.903,.114,.312,40.411,.28,[0xaba090,7])
          if(d.near)B(x+t*w*.433/3,105.048,.237,.137,40.717,.123,brick)
       }
       if(face&&j===1)B(x,122.101,.189,2.948,.56,.358,terra)
    }
    floorline(c,w,125.031,.288,.362,terra)
    dentils(d,w,125.244,.271,.698,false)
    floorline(c,w,125.529,.614,.266,buff)
    baluster(d,w-.056,125.726,.508,1.171)
 })
 if(i===1||i===3)for(let r of [annex,bump])border(c,r,i,0,w=>{
    for(let y=0;y<10;y++)mullions(d,0,89.883+y*3.568,1.328,1.993,.043,bone,1,false)
 })
 if(i===2)border(c,bump,2,0,w=>{
    for(let y=0;y<10;y++)mullions(d,0,89.895+y*3.568,2.148,2.012,.05,bone,2,false)
 })
}
function griffin(d,x,y,z,r=1){
 if(d.far)return
 const {G,B,jewel,O,R,slab}=d.c
 G(x,y,z,0,()=>{
    R(0,0,-.067,0,.11*r,.722*r,.133*r,copper,6)
    jewel(0,.139*r,.768*r,.162*r,.132*r,.327*r,copper,false)
    if(!d.near)return
    for(let s of S){
       slab([0,0,.114*r],[s*.392*r,.584*r,.349*r],[s*.31*r,.303*r,.757*r],[0,.067*r,.634*r],copper)
       R(0,.057*r,.232*r,s*.394*r,.574*r,.342*r,.028*r,copper,6)
       R(s*.098*r,.02*r,.122*r,s*.117*r,-.173*r,.501*r,.034*r,copper,6)
       jewel(s*.093*r,.268*r,.733*r,.036*r,.116*r,.055*r,copper)
    }
 })
}
function belfry(d,i){
 const {c,far}=d,{B,R,O,slab,arc,panel,jewel,pane}=c
 c.use(-1)
 if(!i){
    panel(neck,131.375,10.183,[0x897862,7])
    panel(annex,128.15,4.551,brick)
    panel(bump,128.192,4.59,brick)
 }
 border(c,neck,i,0,w=>{
    for(let j=0;j<3;j++){
       let x=w*(j-1)/3
       for(let t of S){
          const at=x+t*.749
          arcLight(d,at,131.799,.078,.611,4.184,terra,1)
          if(d.near){
             arc(at,131.799,.168,.656,.814,.293,terra,11)
             B(at,128.04,.131,1.098,1.203,.145,iron)
             B(at+t*.814,129.833,.178,.149,6.847,.215,terra)
          }
       }
       B(x,132.972,.079,.647,.774,.172,bone)
       pane(x,134.774,.097,3.313,1.949,0xcaada0)
    }
    floorline(c,w,133.518,.31,.183,bone)
    for(let j=0;j<=3;j++)griffin(d,w*((j+.032)/3.064-.5),133.574,.227,1.388)
    floorline(c,w,136.109,.288,.315,bone)
    floorline(c,w,136.412,.379,.156,terra)
    // Paired louvres, roses, crockets and stone gables in front of the hipped roof.
    B(0,139.476,.047,5.415,6.093,1.777,terra)
    B(0,143.752,-.187,2.988,3.051,1.156,brick)
    for(let s of S){
       B(s*2.603,139.898,.826,.777,6.897,.802,bone)
       B(s*2.664,142.893,.849,.898,.198,.949,terra)
       jewel(s*2.631,143.582,.801,.483,.941,.526,bone)
       slab([0,146.911,1.001],[s*2.783,142.133,1.001],[s*2.783,141.771,1.001],[0,141.771,1.001],terra)
       R(0,146.881,1.012,s*2.718,142.187,1.012,.131,terra,6)
       arcLight(d,s*.927,141.312,1.093,.659,4.606,bone,1)
       if(d.near)for(let j=0;j<7;j++)B(s*.938,137.114+j*.573,1.24,1.231,.107,.129,steel)
       const x=s*(w*.5-.712)
       B(x,138.187,-.294,.882,3.827,.898,terra)
       B(x,139.816,-.272,1.171,.167,1.087,buff)
       jewel(x,140.172,-.316,.748,.382,.673,copper)
       O(x,140.719,-.319,.199,.261,.202,brass)
    }
    if(far)return
    R(0,143.077,1.004,0,143.077,1.094,.623,ink,14)
    arc(0,143.077,1.127,.521,.708,.122,bone,17,0,tau)
    if(d.near)for(let j=0;j<4;j++){
       const a=j*PI/4
       R(.519*cos(a),143.077+.519*sin(a),1.193,-.519*cos(a),143.077-.519*sin(a),1.193,.033,gilt,6)
    }
    B(0,146.543,.853,1.058,1.688,1.192,bone)
    B(0,147.421,.851,1.211,.214,1.328,terra)
 })
}
function steeple(d){
 const {c,far}=d,{B,R,O,band,jewel,slab}=c
 c.use(-1)
 const x=avg(neck[0],neck[1]),z=avg(neck[2],neck[3])
 tent(c,x,z,136.523,15.133,17.513,12.876,copper,far?1:d.near?10:5,.173)
 B(x,150.742,z,2.802,3.349,2.729,copper)
 tent(c,x,z,152.389,3.316,3.348,.607,copper,3,.608)
 band(x,154.003,z,1.039,2.241,iron,8)
 for(let j=0;j<8;j++){
    let u=cos(j*H*.5),v=sin(j*H*.5)
    R(x+u,152.946,z+v,x+u,155.131,z+v,.151,copper)
    if(!far)R(x+u*8.483,136.633,z+v*8.374,x+u*1.494,149.212,z+v*1.419,.069,copper,6)
 }
 band(x,155.164,z,1.243,.243,copper)
 tent(c,x,z,155.244,2.237,2.227,4.83,copper,2,.137)
 R(x,159.937,z,x,161.817,z,.063,brass)
 O(x,160.342,z,.201,.221,.196,gilt)
}
// Five bays on Fifth, then the long return along 59th. The limestone
// spandrels have open arched intrados instead of black shapes over a wall.
const westRadius=[2.017,1.78,1.859,1.856,2.068]
const eastRadius=[2.055,1.866,1.857,1.858,1.849,1.865,1.871,.788]
function shoulders(d,r,top=6.113){
 const {B,slab,arc}=d.c
 let n=d.far?8:d.near?26:12
 for(let i=0;i<n;i++){
    let a=i*PI/n,b=(i+1)*PI/n
    const x=r*cos(a),u=r*cos(b),y=top+r*sin(a),v=top+r*sin(b)
    slab([x,y,0],[x,8.966,0],[u,8.966,0],[u,v,0],buff)
    slab([x,y,-.494],[x,y,0],[u,v,0],[u,v,-.494],buff)
 }
 arc(0,top,-.002,r-.03,r+.082,.098,buff,n)
 if(d.near){
    arc(0,top,-.271,r-.054,r+.02,.173,bone,n)
    arc(0,top,-.352,r-.088,r+.02,.081,cast,n)
    arc(0,top,.033,r+.14,r+.208,.097,buff,n)
 }
}
function shops(d,i){
 const {c,G,near,far,a}=d,{B,R,arc,band,text,slab,O,image,pane}=c
 c.use(-1)
 const ave=i<5,j=ave?i:i-5,p=ave?west:south,r=(ave?westRadius:eastRadius)[j]
 const offset=p[j],corner=ave?j===0||j===4:j===0||j===7
 const start=j?avg(offset,p[j-1]):ave?N:A
 const end=j===p.length-1?ave?D:E:avg(offset,p[j+1])
 G(ave?A:offset,0,ave?offset:D,ave?-H:0,()=>{
   const pier=(x,u)=>{
      B(avg(x,u),4.338,-.251,u-x,9.267,.506,buff)
      B(avg(x,u),.062,-.246,u-x-.004,.418,.544,granite)
   }
   if(i===2||i===3){
      const gap=.768
      if(i===2){pier(start-offset,-r);pier(r,cafe-offset-gap)}
      else{pier(cafe-offset+gap,-r);pier(r,end-offset)}
      if(i===2)B(cafe-offset,5.756,-.251,gap*2,6.417,.505,buff)
   }else{
      if(i!==0&&start-offset<-r)pier(start-offset,-r)
      if(i===0)pier(N-offset,-r)
      if(end-offset>r)pier(r,end-offset)
   }
   if(corner){
      B(0,7.411,-.256,r*2,3.114,.514,buff)
      B(0,5.986,.028,r*2+.084,.224,.197,sea)
      B(0,6.217,.069,r*2+.224,.137,.242,sea)
      if(near)for(let i=-4;i<=4;i++){
         B(i*.411,6.322,.089,.117,.191,.113,cast,0,0,.602)
         B(i*.411,6.351,.094,.086,.262,.069,cast,0,0,-.521)
      }
   }else{
      shoulders(d,r)
      B(0,5.918,-.18,2*r,.291,.312,sea)
      B(0,6.069,-.125,2*r+.092,.083,.249,cast)
      if(i!==1){
         c.fan(0,6.083,-.416,r-.063,[0x555c5b,4],16)
         if(near)arc(0,6.099,-.385,r-.16,r-.082,.136,iron,16)
         for(let u of [-1.103,-.49,.003,.49,1.103]){
           const h=sqrt(r*r-u*u)-.128
           B(u,6.061+h*.5,-.363,.067,h,.096,cast)
         }
         B(0,6.832,-.362,2*r-.478,.052,.084,cast)
      }
   }
   if(i===1){gate(d,r);return}
   if(i===12){
      B(0,2.962,-.231,2*r,5.967,.216,steel)
      if(near){
         c.use(-2)
         for(let j=0;j<35;j++)B(0,.226+.142*j,-.113,1.487,.019,.047,matt)
         text('DELIVERIES',0,1.891,-.06,1.122,.176,0,white)
      }
      return
   }
   const T=6.019,U=3.097,harry=i===2||i===3,graves=i===0,Z=corner?-.088:-.21
   for(let t of S)B(t*(r-.096),3.041,Z,.166,5.983,.165,sea)
   for(let y of [.169,U,5.813])B(0,y,Z+.069,r*2,.167,.119,sea)
   for(let t of S)B(t*(r-.109)*.457,4.446,Z+.076,.094,2.633,.122,sea)
   if(!near){
      pane(0,3.077,Z-.066,2*r-.211,5.682,0xc9ced2,0,2)
      return
   }
   c.use(-2)
   frame(c,0,4.453,Z+.004,r*2-.132,2.661,sea,.079,.105)
   B(0,4.483,-.769,r*2-.294,2.638,.113,[graves?0x926c49:0xc49f78,4])
   B(0,5.669,-.383,r*2-.286,.148,.564,[0xffd391,2])
   for(let t of S){
      B(t*(r-.12),4.476,-.466,.144,2.687,.633,bone)
      if(!graves)for(let j=0;j<8;j++){
         let s=t*(j+.5)*(r-.217)/8
         B(s,3.538,-.436,.18,.839,.144,[0xecd8b4,4],.276*sin(13*j+t*.39))
      }
   }
   image(0,4.461,Z+.158,r*2-.227,2.632,0,0,1,1,0xffffff,0,0,a.shop)
   if(harry){
      B(0,4.274,Z+.198,2.531,.41,.123,cast)
      text('HARRY CIPRIANI',0,4.279,Z+.272,2.013,.247,0,sign)
      for(let t of S){
         B(t*1.003,1.542,Z+.069,.076,2.622,.131,sea)
         B(t*(r-.043),1.549,-.377,.154,2.617,.364,buff)
      }
      for(let j=-13;j<=13;j++){
         const u=j*.127
         B(u,.757,-.363,.133,1.057,.086,[0xf1e8cf,4],.164*cos(j*2.1))
      }
      B(0,1.313,-.374,r*2-.23,.049,.076,brass)
      image(0,1.589,Z+.159,2*r-.161,2.807,0,0,1,1,0xffffff,0,0,a.shop)
      return
   }
   // Delvaux vitrines and Michael Graves's chalice portal. The
   // merchandise is built in depth, with a second row behind the first.
   B(0,1.514,-1.556,2*r+.078,3.411,.174,[graves?0x4b332a:0xa77751,4])
   B(0,.829,-1.451,2*r-.221,1.566,.121,[0xdbc59c,4])
   B(0,2.969,-.796,r*2,.146,1.393,black)
   B(0,.156,-.796,r*2,.129,1.441,granite)
   for(let t of S){
      B(t*(r-.069),1.546,-.804,.137,2.727,1.337,shell)
      B(t*(r-.121),1.43,-.867,.07,2.476,1.223,brass)
      B(t*.841,2.879,-.792,1.449,.062,1.061,flame)
   }
   if(graves){
      B(0,1.791,.045,1.532,3.562,.289,[0x533332,4])
      B(0,1.329,.213,.987,2.319,.096,iron)
      for(let j=-1;j<=1;j++)for(let i=0;i<7;i++)B(j*.292,.407+i*.313,.264,.266,.281,.05,[0xb68964,4])
      for(let s of S){
         B(s*.731,1.901,.213,.171,3.617,.178,0x234b34)
         B(s*.552,1.95,.214,.113,3.532,.197,brass)
      }
      B(0,3.736,.235,1.644,.183,.168,0x234b34)
      B(0,3.911,.09,.712,.296,.248,cast)
      R(0,3.074,.199,0,3.074,.279,.321,brass,18)
      R(0,3.074,.264,0,3.074,.294,.268,[0xd7c597,4],18)
      text('M',0,3.088,.307,.218,.273,0,0x422f20)
      for(let j=-1;j<=1;j++)R(.097*j,4.011,.131,.098*j,4.573,.131,.042,gilt)
      O(0,4.733,.151,.611,.217,.164,gilt)
      B(0,4.817,.134,1.291,.038,.27,gilt)
      text('MARGOT',0,2.722,.268,.796,.099,0,sign)
      text('McKINNEY',0,2.591,.268,.864,.102,0,sign)
   }else{
      B(0,2.636,.041,r*2-.256,.48,.177,[0xbfa780,4])
      text('DELVAUX',0,2.688,.141,1.633,.248,0,0x392619)
      text('BRUXELLES',0,2.481,.141,.77,.104,0,0x60442d)
      for(let s of S)B(s*.749,1.281,.046,.072,2.217,.134,[0x7b5740,1])
   }
   let colors=[0x9e3823,0x2d3944,0xb3895f,0x703733,0x475042,0xc27a33]
   for(let j=-1;j<=1;j++){
      if(graves&&j===0)continue
      let x=(graves?1.269:1.027)*j,h=.762+.139*cos(i*7+j*11)
      B(x,h*.5+.155,-.809,.697,h,.547,[0xd8bc86,4])
      B(x,h+.168,-.804,.749,.036,.597,brass)
      if(graves){
         O(x,h+.458,-.779,.192,.29,.173,[0x563b29,4])
         for(let k=-5;k<=5;k++)O(x+.144*sin(k*.287),h+.419-.098*cos(k*.281),-.624,.027,.023,.024,k===0?flame:gilt)
      }else{
         const stain=[colors[(i*7+j+7)%colors.length],4]
         B(x,h+.333,-.806,.392,.293,.19,stain)
         B(x,h+.401,-.699,.401,.133,.026,stain)
         arc(x,h+.47,-.812,.086,.11,.039,stain,8)
         B(x,h+.352,-.675,.047,.051,.017,gilt)
         for(let s of S)B(x+s*.16,h+.436,-.683,.027,.047,.014,gilt)
      }
   }
   image(0,1.589,.037,2*r-.151,2.797,0,0,1,1,0xffffff,0,0,a.shop)
 })
}
function gate(d,r){
 const {c,near,far}=d,{B,R,arc,pane,slab,text,O,band,image}=c
 c.use(-1)
 B(0,5.923,-.41,2*r,5.987,.247,terra)
 if(!near)B(0,1.522,-.769,2*r,3.012,.071,ink)
 for(let t of S){
   B(t*1.493,1.468,-.39,.541,3.211,.651,bone)
   B(t*1.421,1.473,-.028,.182,3.107,.216,brass)
   B(t*1.363,1.448,.041,.088,3.241,.086,gilt)
   B(t*1.757,4.487,-.079,.097,2.849,.317,terra)
 }
 B(0,3.006,-.043,3.458,.286,.206,terra)
 B(0,5.451,-.122,3.368,.692,.304,terra)
 B(0,5.824,-.049,3.571,.153,.264,buff)
 B(0,4.106,-.178,3.268,1.829,.26,buff)
 mullions(d,0,6.856,1.491,1.947,-.093,cast,2,true)
 arc(0,6.085,-.011,r-.227,r-.126,.193,bone,22)
 if(!near){
    const len=A-canopy
    B(0,2.908,len*.5,3.771,.339,len+.073,buff)
    for(let t of S){
       B(t*1.619,1.394,len-.243,.437,2.765,.439,ivory)
       slab([t*1.884,3.062,0],[t*1.884,3.062,len],[0,4.17,len],[0,4.17,0],ivory)
       slab([t*1.884,3.061,len],[0,3.061,len],[0,4.137,len],[t*1.877,3.069,len],ivory)
    }
    return
 }
 c.use(-2)
 for(let t of S){
    B(t*1.274,6.667,-.101,.53,1.438,.142,terra)
    arc(t*1.187,6.592,.073,.196,.261,.129,bone,17,0,tau)
    O(t*1.192,6.592,.101,.115,.112,.07,granite)
    R(t*1.313,6.781,.09,t*.816,7.411,.094,.072,bone)
    arc(t*1.172,6.596,.111,.073,.161,.029,buff,14,.46,PI*1.711)
    B(t*.754,6.895,.027,.118,1.935,.123,bone)
 }
 for(let i=-6;i<=6;i++){
    const x=i*.252
    O(x,5.467,.096,.083,.121,.071,buff)
    B(x,5.465,.072,.153,.155,.069,bone,0,0,PI*.25)
 }
 for(let i=0;i<36;i++){
    let a=PI*(i+.5)/36
    O((r-.298)*cos(a),6.104+(r-.298)*sin(a),.042,.038,.036,.046,bone)
 }
 for(let y of [3.253,5.017,5.866])B(0,y,.041,r*2-.116,.113,.227,buff)
 const len=A-canopy
 // Low bowed entrance canopy, pale buff canvas, brass seams and octagons.
 const top=v=>3.056+1.247*sqrt(max(0,1-(v/1.883)**2))
 for(let i=0;i<22;i++){
     let u=3.766*(i/22-.5),v=3.766*((i+1)/22-.5),a=top(u),b=top(v)
     slab([u,a,-.1],[u,a,len],[v,b,len],[v,b,-.1],ivory)
     slab([u,3.046,len],[v,3.046,len],[v,b,len],[u,a,len],ivory)
     R(u,a,len+.006,v,b,len+.006,.026,bronze,6)
     if(!(i%3))R(u,a+.013,-.014,u,a+.013,len-.051,.018,cream,6)
 }
 B(0,2.938,len*.5,3.771,.241,len+.073,buff)
 B(0,2.799,len*.5,3.716,.081,len+.067,bronze)
 B(0,2.721,len*.5,3.579,.097,len+.034,[0xe7dbbe,4])
 R(0,3.653,len,0,3.653,len+.065,.317,bronze,8)
 R(0,3.653,len+.057,0,3.653,len+.087,.269,[0xe5c58c,4],8)
 text('S N',0,3.666,len+.095,.365,.128,0,ink)
 text('781',0,2.988,len+.066,.472,.244,0,coal)
 B(0,.123,len*.5,3.462,.035,len,[0x917968,4])
 for(let s of S){
    text('THE SHERRY-NETHERLAND',s*1.899,2.954,len*.5,3.589,.201,s*H,coal)
    for(let v of [.38,len-.243]){
       B(s*1.619,1.413,v,.457,2.816,.447,brass)
       B(s*1.619,1.43,v,.386,2.449,.475,buff)
       B(s*1.619,1.43,v,.483,2.446,.384,buff)
       B(s*1.619,.149,v,.469,.214,.459,bronze)
       B(s*1.619,2.661,v,.489,.091,.459,gilt)
    }
    for(let i=0;i<5;i++){
       let u=s*.821,v=(i+.5)*len/5
       band(u,2.666,v,.114,.044,bronze)
       band(u,2.633,v,.089,.037,luminous)
    }
    B(s*1.211,1.348,-.84,.082,2.442,1.286,bronze)
    B(s*1.211,1.352,-.84,.101,2.292,1.169,d.a.clear)
    R(s*1.121,.811,-.836,s*1.121,1.371,-.83,.029,gilt)
 }
 B(0,2.587,-.097,2.528,.216,.324,brass)
}
function littleDoor(d){
 const {c,G,near}=d,{B,R,text,slab}=c
 c.use(-1)
 G(A,0,cafe,-H,()=>{
    for(let s of S){
       B(s*.817,1.386,.091,.184,2.654,.279,buff)
       B(s*.906,1.361,.142,.111,2.723,.148,terra)
       B(s*.834,2.502,.149,.294,.161,.366,terra)
       R(0,3.193,.164,s*1.044,2.791,.166,.082,buff)
       B(s*.713,1.348,-.376,.091,2.476,.872,brass)
       B(s*.715,1.393,-.469,.102,2.241,.791,d.a.clear)
       R(s*.654,.937,-.532,s*.654,1.367,-.529,.022,gilt)
    }
    B(0,2.662,.083,1.978,.168,.448,bone)
    slab([-1.026,2.766,.096],[1.026,2.766,.096],[0,3.177,.096],[0,3.164,.096],buff)
    if(near){
       c.use(-2)
       B(0,2.468,.011,1.369,.197,.122,brass)
       text('Harry Cipriani',0,2.464,.086,1.149,.169,0,0x281d16)
       B(.911,1.325,.228,.226,.298,.064,brass)
       text('BELLINI',.912,1.335,.263,.193,.048,0,ink)
    }else B(0,1.294,-.821,1.465,2.458,.046,ink)
 })
}
function lanterns(d,i){
 const {c,G,near,far}=d,{B,R,O,band,jewel,arc,slab}=c
 c.use(-1)
 G(A,0,[-91.276,-82.552,-76.519,-68.004][i],-H,()=>{
    const v=i===0||i===3?9.301:10.689
    B(0,v,.117,.414,.39,.513,terra)
    B(0,v+.189,.217,.534,.117,.713,buff)
    B(0,v-.227,.224,.366,.241,.438,bone)
    griffin(d,0,v+.297,.158,.831)
    R(0,v-.154,.176,0,v-.249,1.338,.082,bronze)
    R(0,6.576,1.306,0,v-.183,1.306,.034,cast)
    if(near){
       c.use(-2)
       arc(0,v-.514,1.223,.133,.21,.123,brass,15,0,tau)
       R(0,v-.916,.357,0,v-.226,1.161,.037,bronze)
       for(let y=6.957;y<v-.641;y+=.566)band(0,y,1.302,.071,.109,brass,8)
       for(let t of S)R(t*.086,v-.293,.332,t*.093,v+.136,.843,.024,gilt)
    }
    for(let [h,r,t,s]of [[5.131,.212,.107,bronze],[5.22,.284,.098,gilt],[6.093,.373,.116,bronze],[6.171,.457,.072,gilt],[6.317,.292,.129,bronze],[6.48,.207,.076,cast]])band(0,h,1.31,r,t,s,6)
    for(let j=0;j<6;j++){
       let a=tau*j/6,b=tau*(j+1)/6
       const p=(v,h,r)=>[r*cos(v),h,1.31+r*sin(v)]
       slab(p(a,5.204,.25),p(b,5.204,.25),p(b,6.075,.362),p(a,6.075,.362),luminous)
       slab(p(a,6.167,.39),p(b,6.167,.39),p(b,6.406,.213),p(a,6.406,.213),silver)
       R(...p(a,5.162,.262),...p(a,6.162,.386),.033,gilt,6)
       if(near)O(...p(a,6.167,.403),.058,.094,.056,gilt)
    }
    jewel(0,4.998,1.313,.158,.221,.138,gilt)
    O(0,6.548,1.311,.124,.151,.131,brass)
 })
}
// LP-1170, E. Howard's two-sided sidewalk clock.
function clockAt(d){
 const {c,G,near,far,k}=d,{B,R,O,band,arc,jewel,text}=c
 c.use(-1)
 const y=grade(...clock)+.008
 G(clock[0],y,clock[1],0,()=>{
    B(0,.071,0,.656,.153,.667,iron)
    B(0,1.026,0,.536,1.791,.529,iron)
    for(let [h,w,v]of [[.182,.617,.121],[.29,.586,.097],[1.827,.579,.11],[1.953,.621,.12],[2.04,.488,.079]])B(0,h,0,w,v,w,cast)
    band(0,2.933,0,.148,1.735,iron)
    for(let [h,r,v,s]of [[2.14,.211,.133,brass],[2.297,.184,.084,cast],[3.631,.216,.192,brass],[3.747,.229,.087,iron],[3.888,.277,.09,cast]])band(0,h,0,r,v,s,14)
    const axis=4.586
    R(0,axis,-.203,0,axis,.203,.731,iron,32)
    for(let t of S){
       R(0,axis,t*.204,0,axis,t*.259,.643,[0xf4ecdd,4],32)
       R(0,3.779,0,t*.492,4.085,0,.076,cast,8)
       arc(0,axis,t*.234,.643,.716,.069,cast,32,0,tau)
       if(!near)continue
       arc(t*.292,3.814,t*.051,.059,.104,.148,brass,16,0,tau)
    }
    if(!near)return
    c.use(-2)
    for(let j=0;j<4;j++)G(0,0,0,j*H,()=>{
       for(let t of S){
          R(t*.149,.379,.275,t*.149,1.565,.275,.018,gilt,6)
          R(t*.151,1.565,.275,t*.071,1.691,.275,.019,gilt,6)
       }
       B(0,1.701,.279,.16,.039,.036,gilt)
       B(0,.376,.279,.326,.036,.038,gilt)
    })
    for(let j=0;j<14;j++){
       let a=j*tau/14
       R(.144*cos(a),2.241,.144*sin(a),.144*cos(a),3.571,.144*sin(a),.019,cast,6)
    }
    for(let angle of [0,PI])G(0,axis,0,angle,()=>{
       arc(0,0,.269,.637,.666,.021,brass,48,0,tau)
       for(let j=1;j<=60;j++){
          let a=tau*j/60,r=j%5?.594:.579
          B(r*sin(a),r*cos(a),.266,j%5?.006:.013,j%5?.027:.061,.009,ink,0,0,-a)
          if(!(j%5))text(String(j/5),.46*sin(a),.46*cos(a),.273,j<50?.089:.164,.151,0,ink)
       }
       text('E. HOWARD & CO.',0,.194,.273,.318,.044,0,ink)
       text('BOSTON',0,.139,.273,.134,.028,0,ink)
       for(let [a,b,r]of [[-1.06,.388,.022],[1.57,.536,.013]]){
          R(-.062*sin(a),-.062*cos(a),.287,b*sin(a),b*cos(a),.287,r,ink,6)
          O(.567*b*sin(a),.567*b*cos(a),.293,.041,.033,.011,ink)
       }
       R(0,0,.288,0,0,.308,.027,brass,10)
    })
    const rng=k.rng(1927)
    for(let i=0;i<89;i++){
       const a=i*2.399,t=rng(),r=.269+.35*t,h=3.553-.494*t*t+.149*rng()
       const x=r*cos(a),z=r*sin(a)
       jewel(x,h,z,.169,.133,.122,i%2?0x466034:0x2c4824)
       if(i%3!==0)O(x*1.124,h+.051,z*1.117,.07,.08,.067,[0xecab6e,0xece2c2,0xc16f5c,0xe0afae][i%4])
    }
 })
}
// Emery Roth & Sons' 785 Fifth Avenue separates the two pre-war
// hotels. The ivory brick and horizontal punched lights are deliberate.
const parc=[40.484,70.231,-125.285,-94.288],drive=-97.36
for(let t of S)mark(34.703,drive+t*1.741,.094,.092)
for(let j=0;j<6;j++)mark(35.055,-101.094-j*2.084,.813,.815)
function parcAt(d,i){
 const {G,c,near,far}=d,{B,pane,panel,slab,R}=c
 c.use(-1)
 const porcelain=[0xdfdbce,7]
 if(far&&!i)panel(parc,2.397,5.123,shell)
 if(!i){
    panel([42.374,parc[1],parc[2]+1.865,parc[3]],2.68,6.047,shell)
    panel(parc,8.168,6.629,[0xd7cebb,6])
    panel(parc,28.833,34.657,porcelain)
    panel([70.24,74.279,-125.275,-107.312],17.679,35.385,[0xd2c8af,7])
    panel([70.233,85.273,-111.931,-94.302],5.612,11.64,[0xbaac9c,7])
    panel([74.31,78.959,-125.297,-111.948],5.61,11.668,buff)
 }
 border(c,parc,i,0,w=>{
    const street=i===0||i===3,N=i%2?7:6
    const z=street?.04:.022
    for(let j=0;j<N;j++){
       let x=(j+.5-N*.5)*(w-1.147)/N
       for(let level=0;level<13;level++){
          let y=6.609+level*3.16,W=i%2?2.943:j===0||j===5?3.614:3.169
          pane(x,y,z,W,1.519,0xdbd9ce,0,1)
          if(!near)continue
          B(x,y-.792,z,W+.121,.089,.118,[0xa49887,1])
          for(let t of S){
             B(x+t*W*.304,y,z+.029,.044,1.512,.058,cast)
             if(street&&level<5)B(x+t*W*.396,y+.161,z+.071,W*.183,.043,.049,cast)
          }
          if(level===0&&street)frame(c,x,y,.049,W+.097,1.62,steel,.046,.086)
          if(street&&(j+2*level)%3===1)B(x,y-1.413,z,.671,.123,.074,bone)
       }
    }
    floorline(c,w,11.434,.107,.133,buff)
    floorline(c,w,46.21,.126,.199,buff)
    if(street||far)return
    B(0,2.298,-.969,w,5.109,1.984,shell)
 })
 const sk=[
   [42.052,70.195,-123.558,-98.814,46.133,52.203],
   [43.147,70.239,-122.429,-98.823,52.19,54.647],
   [44.426,70.202,-120.957,-98.841,54.64,58.041],
   [49.164,61.613,-113.973,-102.943,58.066,69.47]
 ]
 for(let j=0;j<4;j++){
    const r=sk[j],b=r[4],h=r[5]
    if(!i)panel(r,avg(b,h),h-b,porcelain)
    border(c,r,i,0,w=>{
       if(j!==3){
          for(let a=0;a<(j===0?2:1);a++){
             const n=ceil(w/5.27),Y=b+1.36+a*3.074
             for(let k=0;k<n;k++){
                const x=w*((k+.5)/n-.5)
                pane(x,Y,.058,w/n-1.21,1.371,0xdad6cc,0,2)
                if(near)B(x,Y-.714,.048,w/n-.999,.103,.164,bone)
             }
          }
       }else if(!far){
          B(0,64.76,.012,w-.762,4.056,.116,0xb3ab98)
          for(let j=0;j<16;j++)B(0,63.024+j*.232,.094,w-.853,.059,.125,bone)
       }
       floorline(c,w,h-.019,.122,.115,buff)
    })
 }
}
function watches(d,i,j){
 const {c,G,near,far}=d,{B,band,text,image,pane,R,arc,O}=c
 const N=i?7:6
 const x=i?avg(parc[0],parc[1])-(j-3)*4.076:A-.03,z=i?-125.278:avg(parc[2],parc[3])+(j-2.5)*4.973
 const W=i?4.076:4.973,entry=!i&&j===5
 const V=i?2.406:entry?3.045:3.221
 c.use(-1)
 G(x,.194,z,i?PI:-H,()=>{
    for(let t of S)B(t*(W+V)*.25,2.178,-.452,(W-V)*.5,5.013,.911,[0xd6ccbb,6])
    B(0,4.542,-.431,V,.281,.91,shell)
    if(j===0||j===N-1){
       let s=j===0?-1:1
       B(s*(W*.5+.372),2.164,-.44,.751,5.041,.932,[0xd6ccbb,6])
    }
    B(0,4.041,-.332,V-.055,.816,.248,entry?bronze:[0xb4a080,1])
    if(!near){
       pane(0,1.875,-.181,V,3.791,0xc1ac91,0,2)
       return
    }
    c.use(-2)
    const sign=entry?'785':'AUDEMARS PIGUET'
    text(sign,0,4.074,-.19,entry?.827:V-.422,entry?.448:.241,0,entry?ivory:coal)
    for(let t of S){
       B(t*(V*.5-.047),2.167,-.171,.097,4.341,.153,bronze)
       B(t*(V*.5-.111),1.827,-.73,.09,3.623,1.295,entry?timber:brass)
    }
    B(0,1.772,-1.632,V,3.704,.145,[0x634c36,4])
    B(0,.114,-.727,V,.206,1.571,0xa49480)
    B(0,3.563,-.79,V,.151,1.342,[0xedd5ac,4])
    if(entry||i&&j===2||!i&&j===1){
       B(0,1.701,-1.421,V-.421,3.06,.228,0x32281f)
       B(0,1.752,-1.276,V-.514,2.818,.123,[0x916744,4])
       for(let t of S){
          B(t*.597,1.419,-.379,1.111,2.734,.096,[0x34413e,4])
          frame(c,t*.596,1.424,-.29,1.157,2.701,bronze,.078,.135)
          R(t*.197,.709,-.135,t*.197,1.738,-.135,.026,gilt)
          B(t*1.234,3.196,-.524,.411,.14,.241,luminous)
       }
       B(0,2.868,-.291,V,.124,.145,brass)
       if(!entry){
          B(0,3.369,.476,V+.152,.149,1.931,bronze)
          B(0,3.429,.593,V+.207,.075,1.768,brass)
       }
       pane(0,3.13,-.336,V-.19,.467,0xc3ac97)
    }else{
       for(let t of S){
          B(t*.579,1.916,-1.48,.418,2.621,.099,[0x987b52,4])
          B(t*.572,1.912,-1.375,.232,2.618,.066,bronze)
       }
       const h=1.169+.141*cos(7*j+3*i)
       B(0,h*.5,-.794,.949,h,.597,[0x9f8b71,4])
       B(0,h-.087,-.744,.971,.128,.627,gilt)
       B(0,h+.066,-.793,.881,.139,.559,[0x282c27,4])
       for(let m=-1;m<=1;m++){
          let u=.268*m
          O(u,h+.177,-.726,.072,.049,.138,[0x887352,4])
          B(u,h+.233,-.668,.093,.132,.119,0x24201a,0,-.284)
          R(u,h+.256,-.602,u,h+.276,-.567,.051,m===0?gilt:silver,8)
       }
       B(0,2.363,-1.375,.421,1.511,.112,brass)
       R(0,2.356,-1.312,0,2.356,-1.209,.414,gilt,8)
       R(0,2.351,-1.19,0,2.351,-1.113,.362,iron,20)
       for(let i=0;i<12;i++){
          let a=tau*i/12
          B(.31*cos(a),2.351+.31*sin(a),-1.093,.018,.061,.029,gilt,0,0,a-H)
       }
       R(0,2.351,-1.087,.239,2.473,-1.084,.013,silver)
       R(0,2.353,-1.087,-.142,2.438,-1.084,.016,silver)
       text('AP',0,2.571,-1.075,.168,.111,0,0xffdfaf)
       B(0,3.353,-.815,1.671,.091,.712,luminous)
       text('LE BRASSUS',0,h-.326,-.481,.691,.094,0,ink)
    }
    image(0,1.881,-.116,V-.168,3.543,0,0,1,1,0xffffff,0,0,d.a.shop)
 })
}
function parcDoor(d){
 const {c,G,near}=d,{B,R,band,O,jewel,text}=c
 c.use(-1)
 G(parc[0],.19,drive,-H,()=>{
    B(0,2.757,2.819,3.647,.261,6.211,[0x8a8782,1])
    B(0,2.923,2.855,3.755,.128,6.174,[0xc6bbb0,1])
    B(0,2.631,2.846,3.572,.047,6.114,[0xeedcbb,4])
    for(let t of S)R(t*1.741,.01,5.781,t*1.741,2.787,5.781,.053,silver)
    if(near)text('P A R C   V',0,2.811,5.967,1.488,.188,0,ink)
 })
 for(let j=0;j<6;j++){
    const x=35.055,z=-101.094-j*2.084,y=grade(x,z)
    band(x,y+.286,z,.457,.574,buff,10)
    band(x,y+.561,z,.478,.062,white,10)
    band(x,y+.598,z,.411,.022,coal,10)
    if(near)boxwood(c,x,y+.561,z,.803,.778,.822,j)
    else O(x,y+.931,z,.446,.494,.443,0x39502b)
 }
}
function art(c){
 const oval=(x,y,u,v,f,t=0)=>{
    c.fillStyle=f;c.beginPath();c.ellipse(x,y,u,v,t,0,tau);c.fill()
 }
 const path=(f,...p)=>{
    c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
 }
 const rim=(r,w,f)=>{
    c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 const leaf=(x,y,s,a,col)=>{
    c.save();c.translate(x,y);c.rotate(a)
    c.fillStyle=col;c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(s*.4,-s*.41,s*.92,-s*.19,s,0)
    c.bezierCurveTo(s*.69,s*.33,s*.32,s*.23,0,0);c.fill();c.restore()
 }
 return {oval,path,rim,leaf}
}
// Original grotesques, allegorical robes, gilt outline, ivory scrolls,
// lapis quatrefoil and angel garland for the groin vaults.
function frescos(d){
 const {a,k}=d
 if(a.fresco)return
 const rng=k.rng(193012)
 const sheet=k.tex(768,768,c=>{
    const {oval,path,rim,leaf}=art(c)
    const ink='#5d3423',ochre='#a56c35',gold='#dfa95e',white='#f4dcaf'
    const coral='#a2492f',verd='#4e613f',lapis='#202633',dove='#9ba29b',cream='#e5c792'
    function box(x,y,w,h,s){c.fillStyle=s;c.fillRect(x-w*.5,y-h*.5,w,h)}
    function pen(s,r,...p){
       c.lineWidth=r;c.strokeStyle=s;c.beginPath();c.moveTo(p[0],p[1])
       for(let i=2;i<p.length;i+=6)c.bezierCurveTo(...p.slice(i,i+6))
       c.stroke()
    }
    function face(x,y,s){
       c.save();c.translate(x,y);c.scale(s,s)
       oval(0,-3,11,15,ink);oval(-1,-10,9,10,ochre)
       oval(0,0,9,12,'#edbd8a');oval(2,1,6,10,white)
       for(let j=0;j<6;j++)oval(-9+j*3.1,-9+1.9*sin(1.41*j),2.6,3.6,j%2?ink:ochre)
       oval(-3,-1,2,.86,ink,-.31);oval(4,-2,1.9,.82,ink,.09)
       path(ochre,1,1,3,3,1,4)
       oval(2,6,2.3,.84,coral)
       c.restore()
    }
    function wreath(r,n){
       c.save()
       for(let j=0;j<n;j++){
          c.rotate(tau/n)
          leaf(0,r,14,.639,verd);leaf(0,r,14,-.632,verd)
          oval(0,r,2.9,3.5,j%3?gold:coral)
       }
       c.restore()
    }
    k.phases(function canvas(){
       const wash=c.createLinearGradient(0,0,724,768)
       wash.addColorStop(0,'#c5915b');wash.addColorStop(.53,'#f4dcb2');wash.addColorStop(1,'#d6af7e')
       box(384,384,768,768,wash)
       for(let j=0;j<4;j++){
          c.save();c.translate(384,384);c.rotate(H*j)
          box(0,375,768,17,ink);box(0,369,768,6,gold);box(0,364,768,4,coral)
          for(let i=-12;i<=12;i++){
             oval(i*30,376,4,4,cream)
             leaf(i*30,376,12,.319,verd);leaf(i*30,376,12,2.847,verd)
          }
          c.restore()
       }
    })
    for(let j=0;j<4;j++)k.phases(function silks(){
       c.save();c.translate(384,384);c.rotate(j*H)
       for(let s of S){
          c.save();c.scale(s,1)
          path(ink,353,363,364,350,153,144,132,143)
          path(gold,358,357,356,351,151,149,142,147)
          for(let i=0;i<20;i++){
             let t=158+i*10.18
             oval(t,t-1,2.1,2.2,white)
          }
          for(let k=0;k<3;k++){
             c.save();c.translate(125+k*47,289+k*4);c.rotate(-.653+k*.224)
             pen(ochre,2.7,-20,-65,-29,-19,51,21,1,62,-14,73,-26,36,-6,45)
             for(let n=0;n<10;n++){
                let y=n*8-46,x=3+14*sin(n*.375-.631)
                leaf(x,y,n%2?14:8,n%2?-.919:-2.394,n%2?verd:coral)
             }
             oval(-3,49,5,5,coral);oval(1,48,3,4,gold);c.restore()
          }
          c.save();c.translate(257,322);c.rotate(-.824)
          oval(0,0,31,43,ink);oval(0,0,27,38,ochre);oval(0,0,24,34,verd)
          for(let n=0;n<8;n++){
             c.rotate(PI/4);leaf(0,0,19,.021,gold)
          }
          oval(0,0,7,8,coral);c.restore()
          c.restore()
       }
       for(let [w,h,m]of [[89,123,ink],[86,119,gold],[81,115,coral],[77,111,cream],[74,108,lapis]]){
          box(0,268,w*2,h*1.37,m)
          oval(0,208,w*.809,h*.494,m)
       }
       box(0,339,147,11,ochre);box(0,333,141,6,cream)
       const drape=j%2?'#7e3740':'#667f77',lit=j%2?'#be6f64':'#91aaa5'
       pen(drape,14,-8,206,-88,197,-31,259,7,254,105,239,52,306,23,305)
       pen(lit,3,-8,206,-74,188,-28,251,9,251,88,239,55,298,19,304)
       path(ochre,-13,260,9,259,16,322,-19,329)
       path(white,-18,209,-6,202,7,205,18,214,11,241,29,302,1,310,-29,301,-12,247)
       for(let i=-3;i<4;i++){
          let x=8*i
          pen(i%2?cream:gold,2.8,i*3,245,i*4+4,265,x-17,286,x,301)
       }
       pen(verd,4,-15,239,-5,244,6,238,15,238)
       pen(cream,7,-13,215,-34,222,-38,246,-52,238)
       pen(white,6,13,216,35,230,42,207,52,191)
       leaf(44,203,25,-.655,verd);leaf(51,191,23,-1.64,verd)
       face(0,195,.968)
       for(let s of S){
         oval(14*s,321,9,4,white,-.137*s)
         box(56*s,275,9,63,ochre);box(55*s,275,4,59,gold)
         oval(56*s,243,6,5,cream)
       }
       c.restore()
    })
    k.phases(function sky(){
       c.save();c.translate(384,384)
       for(let [r,col]of [[162,ink],[156,white],[152,coral],[146,gold],[140,lapis]]){
          box(0,0,r*1.48,r*1.48,col)
          for(let j=0;j<4;j++)oval(cos(j*H)*r*.614,sin(j*H)*r*.614,r*.447,r*.447,col)
       }
       wreath(99,48)
       for(let [r,w,m]of [[88,3,gold],[51,2,coral],[47,8,verd],[41,6,ochre],[36,2,white]])rim(r,w,m)
       for(let i=0;i<4;i++){
          c.rotate(H)
          for(let t of S)for(let k=0;k<5;k++)leaf(t*6,68,31-k*2,(.28-k*.132)*t+(t<0?PI:0),k%2?dove:white)
          pen(cream,7,0,74,-9,81,8,102,8,110)
          path(verd,-11,76,-16,86,12,89,11,72)
          face(0,64,.816)
          pen(cream,4,-7,74,-24,83,-22,97,-34,98)
          pen(white,4,6,74,25,83,24,96,34,98)
          c.save();c.translate(0,123)
          for(let k=0;k<9;k++){c.rotate(tau/9);leaf(0,0,15,0,k%3?gold:cream)}
          oval(0,0,4,4,coral);c.restore()
       }
       for(let i=0;i<16;i++){c.rotate(tau/16);leaf(0,0,32,.033,i%2?gold:cream)}
       oval(0,0,8,8,coral)
       c.restore()
    })
    for(let j=0;j<8;j++)k.phases(function patina(){
       for(let k=0;k<576;k++){
          c.fillStyle=k%2?'rgba(240,228,189,.109)':'rgba(87,45,19,.088)'
          c.fillRect(768*rng(),96*(j+rng()),.31+4*rng(),1+2.2*rng())
       }
    })
 })
 sheet.anisotropy=8
 k.phases(function seal(){sheet.needsUpdate=true;a.fresco=sheet})
}
function paintedVault(d,x,z,w,h,r,depth){
 const {c,T}=d,{add,mat}=c
 c.use(0,false)
 let p=[],uv=[],indices=[],n=24
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    const a=i*PI/n,b=j*PI/n
    p.push(x-w*cos(a),P+h+depth*max(sin(a),sin(b)),z-r*cos(b))
    uv.push(.5-.5*cos(a),.5+.5*cos(b))
    if(i&&j){
       let d=i*(n+1)+j,b=d-1,c=d-n-1,a=c-1
       indices.push(a,b,d,d,c,a)
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 add(g,[0xffffff,15],mat.identity())
}
function floorplan(d,f){
 const {c,G}=d,{B,band,arc,panel,slab,text,image}=c
 c.use(f,false)
 const y=F[f],h=heights[f]
 if(f<2){
    const r=f?room:corridor
    panel(r,y-.084,.168,f?[0xecddc3,14]:marble)
    panel(r,y+h+.064,.128,f?white:walnut)
    const A=f?room[0]:corridor[0],z=f?cafe:door
    panel([A-.214,A+.006,z-(f?.778:1.238),z+(f?.778:1.238)],y-.064,.126,onyx)
    if(!f){
       panel([54.009,55.773,-83.2,-82.851],y-.081,.161,onyx)
       panel([48.764,52.321,-89.307,-88.083],y-.089,.177,marble)
       panel([48.761,52.311,-89.44,-89.262],y+1.489,2.991,ebony)
       panel([48.762,52.306,-89.321,-88.117],y+2.78,.143,ivory)
    }
 }else{
    panel(hotel,y-.018,.032,[0xa19680,9])
    for(let [r,s]of [[suite,parquet],[porch,parquet],[study,parquet]]){
       panel(r,y+.009,.018,s)
       panel(r,y+h+.064,.128,ceiling)
    }
    panel([westRoom,shaft,-88.649,-85.704],y+3.446,.443,brick)
 }
 for(let [a,b,z,v,m,p,q]of walls[f]){
    let r=[a,b,z,v]
    if(m===3){
       const W=max(b-a,v-z),n=max(1,round(W/2.807)),w=W/n
       G(avg(a,b),y,avg(z,v),b-a<v-z?H:0,()=>{
          B(0,.146,0,W,.28,.226,marble)
          B(0,h-.216,0,W,.433,.262,ivory)
          for(let i=0;i<n;i++){
             const x=(i+.5-n*.5)*w
             B(x,.38,0,w,.24,.178,bone)
             B(x,1.614,0,w-.21,2.177,.023,d.a.clear)
             for(let t of S){
                B(x+t*(w*.5-.151),1.629,0,.332,2.561,.291,marble)
                B(x+t*(w*.5-.342),1.62,0,.054,2.363,.114,brass)
                B(x+t*(w*.5-.214),2.751,0,.477,.164,.318,cream)
             }
             B(x,1.621,0,.064,2.476,.142,brass)
             B(x,2.234,0,w-.577,.064,.129,bronze)
             B(x,.504,0,w,.076,.285,marble)
          }
       })
       continue
    }
    let s=m===2?[0xe8dbc0,9]:m===1?brandy:[0x8c765d,5]
    panel(r,y+avg(p,q),q-p,s)
    panel([a-.017,b+.017,z-.017,v+.017],y+p+.107,.193,f===0?onyx:ebony)
    panel([a-.028,b+.028,z-.028,v+.028],y+q-.161,.239,f===2?ivory:umber)
    if(f===2)panel([a-.036,b+.036,z-.036,v+.036],y+.817,.068,bone)
 }
 if(f)return
 G(54.889,y,-83.031,0,()=>{
    for(let t of S){
       B(t*.844,1.16,0,.127,2.384,.373,ebony)
       B(t*.838,1.164,0,.067,2.437,.42,gilt)
    }
    B(0,2.617,0,1.798,.698,.42,ebony)
    text('Harry Cipriani',0,2.463,-.219,1.39,.216,PI,sign)
    B(0,4.224,0,1.872,2.721,.396,[0x907d62,5])
 })
}
function lift(d,f){
 const {c,G}=d,{B,R,arc,band,text,O}=c
 const y=F[f];c.use(f,false)
 G(shaft,y,door,-H,()=>{
    B(0,1.339,.071,2.654,2.741,.141,onyx)
    for(let s of S){
       B(s*.448,1.184,.167,.888,2.346,.067,brass)
       B(s*.449,1.126,.221,.794,1.956,.048,[0xab824d,1])
       frame(c,s*.448,1.144,.261,.636,1.766,gilt,.018,.023)
       B(s*.961,1.219,.184,.154,2.413,.206,brass)
       B(s*1.178,1.179,.204,.1,.433,.073,black)
       for(let k of S)O(s*1.181,1.189+.104*k,.249,.029,.037,.019,k===1?luminous:gilt)
       B(s*.911,.107,.18,.243,.201,.257,bronze)
    }
    B(0,2.406,.177,2.188,.136,.237,gilt)
    B(0,2.589,.17,.577,.232,.156,ink)
    text(f?'18':'1',0,2.597,.262,.143,.168,0,sign)
    B(0,.033,.177,1.928,.056,.334,brass)
    text(f?'PARK TERRACE':'THE SHERRY-NETHERLAND',0,2.882,.172,1.9,.142,0,gilt[0])
    if(!f){
       arc(0,3.126,.167,1.832,2.006,.262,brass,27)
       for(let i=0;i<17;i++){
          let a=(i+.5)*PI/17
          O(1.689*cos(a),3.129+1.69*sin(a),.149,.094,.099,.036,bronze)
       }
       R(0,4.027,.156,0,4.027,.196,.493,gilt,20)
       R(0,4.027,.204,0,4.027,.242,.412,onyx,20)
       text('S N',0,4.046,.252,.552,.291,0,sign)
    }
 })
}
function tilework(c,x,z,r){
 const {B,arc,R,G,slab}=c
 G(x,P+.011,z,0,()=>{
    for(let i=0;i<4;i++){
       G(0,0,0,i*H,()=>{
          B(0,.001,r,r*2+.146,.005,.137,onyx)
          B(0,.003,r-.126,r*2-.205,.008,.047,rosso)
          B(0,.004,r-.209,r*2-.395,.008,.038,gilt)
       })
    }
    for(let j=0;j<32;j++){
       const a=tau*j/32,b=tau*(j+1)/32
       let p=(a,v,h)=>[v*cos(a),h,v*sin(a)]
       slab(p(a,1.041,.006),p(a,.951,.006),p(b,.951,.006),p(b,1.041,.006),onyx)
       slab(p(a,.934,.007),p(a,.895,.007),p(b,.895,.007),p(b,.934,.007),rosso)
       slab(p(a,.344,.009),p(a,.263,.009),p(b,.263,.009),p(b,.344,.009),onyx)
       slab(p(a,.876,.008),p(a-.149,.421,.008),p(a,.204,.008),p(a+.149,.421,.008),j%2?verde:rosso)
    }
    c.band(0,.004,0,.237,.014,verde,24)
    c.band(0,.014,0,.151,.005,gilt,22)
 })
}
function lobbyWalls(d,j){
 const {G,c}=d,{B,O,R,arc,band,text,print}=c
 const x=vaults[j],b=vaults[j+1],u=avg(x,b),w=b-x
 c.use(0,false)
 for(let s of S)G(u,P,door+s*2.427,s>0?PI:0,()=>{
    const counter=s<0&&j===1,between=s>0&&j===2
    B(0,3.059,.049,w-.181,.271,.194,ivory)
    B(0,3.226,.081,w-.187,.126,.203,gilt)
    B(0,2.879,.07,w-.171,.147,.223,bone)
    arc(0,3.179,.08,1.938,2.111,.157,brass,19)
    arc(0,3.166,.107,1.867,1.924,.181,bronze,19)
    R(0,4.144,.061,0,4.144,.145,.483,onyx,24)
    arc(0,4.144,.153,.409,.464,.061,ivory,24,0,tau)
    for(let i=0;i<9;i++){
       const a=tau*i/9
       O(.237*cos(a),4.144+.237*sin(a),.164,.073,.078,.043,ivory)
       R(0,4.144,.161,.303*cos(a),4.144+.303*sin(a),.167,.024,cream,6)
    }
    if(counter){
       for(let t of S)B(t*1.757,1.481,.088,.156,2.837,.217,marble)
       B(0,2.673,.064,3.488,.156,.209,gilt)
       return
    }
    for(let i=-2;i<=2;i++){
       let X=i*.756
       if(between&&abs(i)<=1)continue
       B(X,1.531,.067,.754,2.644,.137,[0xd7bb8e,9])
       for(let [h,z]of [[.708,.697],[1.842,1.488]]){
          frame(c,X,h,.147,.588,z,cream,.053,.062)
          frame(c,X,h,.166,.51,z-.085,ivory,.022,.043)
       }
    }
    if(!between){
       B(0,.211,.085,w-.239,.148,.263,onyx)
       B(0,.994,.113,w-.191,.093,.214,bone)
       B(0,1.818,.192,.768,1.252,.099,bronze)
       frame(c,0,1.823,.266,.795,1.289,gilt,.077,.104)
       print(0,1.816,.257,.649,1.076,(s<0?0:3)+j)
       R(0,2.504,.133,0,2.504,.197,.153,gilt,8)
    }
 })
 tilework(c,u,door,1.843)
 paintedVault(d,u,door,w/2,3.159,2.46,2.386)
}
function columns(d,j){
 const {c,G}=d,{B,R,O,arc,jewel}=c
 c.use(0,false)
 const x=vaults[j]
 for(let s of S){
    const z=door+s*2.271
    B(x,P+1.672,z,.432,3.31,.374,[0x493931,5])
    for(let [y,w,h,m]of [[.114,.606,.196,onyx],[.261,.528,.123,bronze],[.358,.468,.081,marble],[2.727,.476,.081,bronze],[2.84,.558,.112,gilt],[3.041,.621,.298,bronze],[3.269,.667,.144,gilt]])
       B(x,P+y,z,w,h,w*.759,m)
    for(let k=-2;k<=2;k++)for(let t of S){
       let u=x+.109*k
       R(u,P+2.917,z+.216*t,u+.039*k,P+3.203,z+.276*t,.036,gilt,6)
       O(u,P+3.133,z+.268*t,.053,.064,.046,gilt)
       jewel(x+t*.322,P+3.057,z+.087*k,.051,.141,.044,gilt)
    }
 }
 if(j>0&&j<3)return
 G(x,P,door,-H,()=>{
    arc(0,3.121,0,2.164,2.401,.314,gilt,23)
    arc(0,3.133,.067,2.032,2.183,.061,ivory,21)
    for(let i=0;i<17;i++){
       const a=PI*(i+.5)/17
       B(2.291*cos(a),3.103+2.291*sin(a),.153,.165,.093,.087,onyx,0,0,a-H)
    }
    if(j)return
    for(let t of S){
       B(t*1.188,1.638,0,.096,3.247,.157,brass)
       B(t*1.697,1.717,0,.915,2.919,.038,d.a.clear)
    }
    for(let i=-5;i<=5;i++){
       let u=i*.364,l=sqrt(4.311-u*u)+.296
       B(u,2.82+l*.5,0,.031,l,.062,brass)
    }
    for(let i=0;i<5;i++)B(0,2.803+i*.406,0,2*sqrt(4.324-(i*.407)**2),.053,.1,brass)
 })
}
function vestibule(d){
 const {c,G}=d,{B,R,arc,O,print,band}=c
 c.use(0,false)
 for(let [a,b]of [[A,44.004],[57.084,shaft]]){
    let x=avg(a,b),w=b-a
    B(x,P+3.178,door,w,.196,4.904,marble)
    B(x,P+3.018,door,w-.273,.143,4.338,ivory)
    B(x,P+.022,door,w-.361,.038,2.466,[0x8b6751,13])
    for(let s of S){
       B(x,P+1.43,door+s*2.363,w-.277,2.769,.171,[0xab9774,5])
       B(x,P+1.472,door+s*2.25,w-.493,2.451,.069,[0xd2be99,9])
       B(x,P+2.715,door+s*2.22,w-.171,.127,.214,bronze)
       B(x,P+.206,door+s*2.263,w-.181,.342,.183,onyx)
       B(x,P+1.513,door+s*2.181,1.116,1.472,.121,gilt)
       print(x,P+1.521,door+s*2.102,1.004,1.341,s<0?7:4,s<0?0:PI)
    }
    for(let i=0;i<3;i++)for(let s of S){
       let u=x+(i-1)*.987
       band(u,P+2.932,door+s*.994,.102,.052,gilt)
       band(u,P+2.911,door+s*.994,.079,.059,luminous)
    }
 }
 for(let x of [44.057,57.024]){
    G(x,P,door,-H,()=>{
       B(0,4.342,x<45?.217:-.217,4.945,2.491,.119,[0xa48d69,5])
       arc(0,3.098,0,1.795,2.147,.205,brass,22)
    })
 }
}
const bars=[[1,58.292,barZ,-H,5.557]]
function bottles(d,index,row){
 const {c,G}=d,{B,R,band,jewel,O,print,text}=c
 const [f,x,z,ry,w]=bars[index],r=d.k.rng(192426+index*1321+row*1221)
 c.use(f,2)
 G(x,F[f],z,ry,()=>{
    const N=max(2,round(w/1.574)),D=w/N
    if(!row){
       B(0,1.727,.015,w,3.386,.067,ebony)
       B(0,2.003,.057,w-.118,2.195,.039,ice)
       B(0,1.024,.057,w-.113,.144,.398,walnut)
       for(let i=0;i<=N;i++){
          const u=(i-N*.5)*D
          B(u,1.681,.142,.107,3.287,.221,walnut)
          B(u,2.051,.265,.039,2.171,.071,gilt)
          for(let v of [1.036,1.211,2.896,3.133])B(u,v,.191,.179,.081,.23,bronze)
       }
       B(0,3.009,.156,w+.197,.214,.337,walnut)
       B(0,3.112,.168,w+.246,.07,.361,gilt)
       B(0,3.161,.15,w+.293,.061,.462,ebony)
       for(let i=0;i<N;i++){
          let u=(i-(N-1)*.5)*D
          B(u,3.086,.193,D-.126,.045,.209,luminous)
          B(u,2.513,.105,D-.193,.291,.064,0x66452e)
          B(u,2.725,.137,D-.191,.043,.075,gilt)
          B(u,2.265,.106,D-.197,.052,.083,bronze)
       }

    }
    const v=1.227+row*.442
    B(0,v,.198,w-.094,.044,.247,walnut)
    B(0,v+.017,.314,w-.099,.022,.027,bronze)
    for(let i=0;i<N;i++){
       let n=7
       B((i-(N-1)*.5)*D,v-.033,.205,D-.128,.022,.113,[0xf1a848,2])
       for(let j=0;j<n;j++){
          if(r()<.083)continue
          const u=(i-(N-1)*.5)*D+(j-(n-1)*.5)*(D-.274)/n
          const tone=[green,0x674229,0x8c4625,0x473524,0x445533,0x754c20,0x88603e,0x343a34][floor(r()*8)]
          const label=[white,0xbb9868,0xad5734,0xe2ca9b,0xc0cab6][floor(r()*5)]
          const h=.141+r()*.061,e=.037+r()*.012
          B(u,v+.026+h*.5,.205,e*1.983,h,e*1.923,tone)
          B(u,v+.063+h,.202,e*.899,.089,e*.866,tone)
          B(u,v+.113+h,.201,e,.024,e*1.114,bronze)
          B(u,v+.095,.209+e,e*1.893,.073,.011,label)
          if(j%2===1)B(u,v+.101,.219+e,e,.014,.008,ink)
       }
    }
 })
}
function painting(c,x,y,z,ry,w,h,i){
 const {G,B,print,O}=c
 G(x,y,z,ry,()=>{
    B(0,0,.043,w+.172,h+.171,.09,ebony)
    B(0,0,.112,w+.11,h+.11,.083,gilt)
    B(0,0,.159,w+.044,h+.05,.037,timber)
    print(0,0,.187,w,h,i)
    for(let t of S){
       B(0,t*(h+.121)*.5,.146,w+.192,.033,.081,bronze)
       B(t*(w+.117)*.5,0,.144,.035,h+.117,.083,gilt)
    }
 })
}
function cafeLight(c,x,y,z,a=0){
 const {G,B,R,band,O,slab}=c
 G(x,y,z,a,()=>{
    O(0,0,.009,.111,.171,.072,silver)
    for(let s of S){
       R(0,0,.044,.112*s,.087,.164,.021,silver)
       R(.106*s,.086,.163,.17*s,.147,.203,.016,silver)
       band(.173*s,.137,.199,.041,.029,brass,8)
       const pt=(i,R,Y)=>[.173*s+R*cos(i*PI/5),Y,.199+R*sin(i*PI/5)]
       for(let j=0;j<10;j++)slab(pt(j,.114,.139),pt(j+1,.114,.139),pt(j+1,.081,.307),pt(j,.081,.307),luminous)
       band(.173*s,.145,.197,.111,.017,steel,12)
    }
 })
}
function harrys(d,j){
 const {c,G}=d,{B,R,arc,O,band,image,text}=c
 c.use(1,false)
 const x=booths[j]
 B(x,P+3.112,barZ,.223,.497,11.986,ivory)
 B(x,P+2.848,barZ,.239,.051,11.988,ebony)
 for(let s of S){
    const z=s<0?-82.827:-70.744
    B(x,P+2.932,z-s*.204,2.691,.365,.481,ivory)
    if(j===4&&s<0)continue
    G(x,P,z,s>0?PI:0,()=>{
       B(0,1.531,.074,2.62,2.734,.147,brandy)
       for(let t of S){
          B(t*1.281,1.619,.147,.091,2.829,.114,walnut)
          B(t*1.148,1.462,.157,.146,2.53,.031,umber)
       }
       B(0,2.718,.108,2.67,.077,.186,ebony)
       B(0,.197,.156,2.634,.203,.119,ebony)
       for(let i=0;i<8;i++)B((i%2?1:-1)*.867,.479+.279*i,.154,.473,.116,.038,i%2?ebony:umber)
       if(j===2&&s>0)return
       B(0,1.628,.177,1.466,1.953,.13,ebony)
       frame(c,0,1.607,.264,1.437,1.921,walnut,.088,.136)
       B(0,1.611,.263,1.232,1.747,.067,ice)
       B(0,1.869,.301,1.246,1.169,.042,[0xf0e4d4,9])
       B(0,1.293,.327,1.241,.031,.044,bronze)
       B(0,.683,.287,1.44,.188,.181,walnut)
       cafeLight(c,-.989,1.764,.191)
    })
 }
 for(let v of [-81.374,-76.563,-71.751]){
    band(x,P+2.811,v,.112,.024,brass)
    band(x,P+2.79,v,.093,.019,luminous)
 }
 if(j)return
 // Shallow chased bronze relief, East River crossings and roundel.
 G(48.022,P+1.69,-71.079,PI,()=>{
    B(0,0,.037,3.598,1.655,.113,[0x9d7c56,1])
    B(0,0,.099,3.427,1.469,.045,[0x64432b,1])
    for(let i of S){
       let x=i*.851,r=i<0?.611:.549
       R(x,0,.123,x,0,.169,r,bronze,32)
       arc(x,0,.168,r,r+.046,.057,ebony,28,0,tau)
       if(i<0){
          for(let j=-4;j<=4;j++){
             let u=x+j*.111,h=.129+.227*sin(j*7.51)
             B(u,h-.108,.203,.088,.447,.069,j%2?black:brass)
          }
          R(x-.532,.269,.243,x+.467,-.189,.243,.024,ebony)
          R(x-.461,.361,.247,x+.473,-.113,.247,.023,brass)
          for(let j=0;j<7;j++)B(x-.394+j*.132,.106-j*.06,.236,.014,.189,.027,gilt)
       }else{
          for(let j=0;j<12;j++){
             let a=j*tau/12
             R(x,0,.203,x+.497*cos(a),.497*sin(a),.209,.018,black)
          }
          arc(x,0,.225,.338,.362,.026,ebony,22,0,tau)
          arc(x,0,.232,.156,.176,.026,brass,19,0,tau)
       }
    }
    for(let t of S)for(let s of S){
       let x=t*1.562,y=s*.544
       arc(x,y,.171,.057,.109,.076,gilt,12,0,tau)
       O(x,y,.209,.033,.038,.027,black)
    }
 })
 for(let s of S){
    const z=barZ+s*3.382
    B(57.067,P+1.523,z,2.666,3.047,.886,brandy)
    B(57.053,P+2.911,z,2.757,.22,.97,ebony)
    for(let j=0;j<8;j++)B(55.722,P+.432+.274*j,z+s*(j%2?.201:-.179),.043,.102,.336,walnut)
    cafeLight(c,55.682,P+1.791,z,-H)
 }
 G(57.914,P,barZ,-H,()=>{
    B(0,2.016,.066,.694,1.856,.207,brandy)
    B(0,2.911,.068,.746,.126,.253,bronze)
    R(0,2.377,.174,0,2.377,.25,.239,brass,20)
    R(0,2.377,.259,0,2.377,.271,.199,[0xd38946,4],20)
    R(0,2.377,.291,.142,2.503,.289,.009,ink)
    R(0,2.377,.284,-.123,2.411,.289,.009,ink)
    text('BELLINI',0,1.356,.196,.42,.067,0,sign)
 })
}
for(let s of S)solid(blocks[1],57.067,barZ+s*3.382,2.666,.886)
solid(blocks[2],57.185+1.248*sin(.611),-77.272+1.248*cos(.611),.768,.377,.611)
function suiteDetails(d){
 const {c,G}=d,{B,R,O,band,text,image,print}=c
 c.use(2,false)
 for(let [x,z,w,t]of [[49.175,-84.569,6.139,4.931],[50.614,-72.667,5.837,4.938],[50.628,-91.383,7.094,4.002],[68.947,-70.686,4.412,4.237]]){
    B(x,deck+.029,z,w,.017,t,[0x8b5e45,13])
    B(x,deck+.04,z,w-.272,.014,t-.273,[0xe1ccaa,7])
    B(x,deck+.049,z,w-.361,.013,t-.37,[0x324653,13])
    B(x,deck+.062,z,w-.614,.016,t-.621,[0x7e4b37,13])
 }
 for(let [x,z,w,t]of [[49.103,-82.966,9.113,10.947],[55.766,-70.715,6.082,5.106],[49.992,-91.438,7.111,4.444],[66.108,-70.819,10.263,5.258]]){
    for(let s of S){
       B(x+s*.5*w,deck+3.139,z,.124,.151,t+.117,bone)
       B(x,deck+3.132,z+s*.5*t,w+.108,.154,.128,bone)
       B(x+s*(.5*w-.173),deck+3.155,z,.096,.102,t-.251,gilt)
       B(x,deck+3.156,z+s*(.5*t-.164),w-.286,.093,.084,gilt)
       for(let u of S){
          band(x+s*w*.39,deck+3.148,z+t*u*.379,.092,.066,bronze)
          band(x+s*w*.39,deck+3.098,z+t*u*.379,.069,.045,luminous)
       }
    }
 }
 for(let [x,z,w]of [[49.194,-84.648,.527],[50.689,-72.561,.484],[68.614,-70.683,.437]]){
    R(x,deck+3.179,z,x,deck+2.438,z,.022,bronze)
    band(x,deck+2.819,z,.127,.118,gilt)
    band(x,deck+2.525,z,w,.059,brass,17)
    for(let i=0;i<16;i++){
       const a=tau*i/16,X=x+cos(a)*w,Z=z+sin(a)*w
       R(x+.139*cos(a),deck+2.837,z+.139*sin(a),X,deck+2.533,Z,.011,gilt,6)
       c.jewel(X,deck+2.434,Z,.051,.144,.048,i%2?luminous:silver)
       c.jewel(x+.651*w*cos(a),deck+2.318,z+.651*w*sin(a),.044,.122,.048,gilt)
    }
    O(x,deck+2.485,z,.319,.162,.326,luminous)
 }
 for(let [x,z,a,w,n]of [
    [52.213,-88.579,0,2.006,9],[53.704,-82.388,-H,2.304,11],[53.698,-76.403,-H,.86,1],
    [50.966,-76.923,0,1.715,12],[52.936,-76.918,0,1.239,8],[60.597,-81.614,-H,3.604,10],
    [60.588,-76.663,-H,2.161,13],[54.21,-88.943,PI,1.414,4],[46.147,-91.767,H,2.087,11],
    [69.187,-73.338,0,2.809,9],[71.951,-70.644,-H,2.948,8],[62.828,-73.353,0,2.291,12]
 ])painting(c,x,deck+1.758,z,a,w,n>7?1.289:1.522,n)
 // Park-facing salon hearth, moulded surround and painted frieze.
 G(45.862,deck,-77.209,PI,()=>{
    B(0,.539,.174,1.858,1.008,.32,marble)
    B(0,.49,.341,1.283,.813,.073,onyx)
    for(let s of S)B(.796*s,.58,.357,.181,1.079,.283,marble)
    B(0,1.112,.261,2.061,.163,.628,marble)
    B(0,1.214,.257,2.114,.067,.64,bone)
    for(let i=-2;i<=2;i++){
       R(i*.179-.29,.17,.453,i*.187+.15,.216,.456,.049,timber,6)
       c.jewel(i*.183,.314,.454,.089,.151+.071*cos(9*i),.069,[0xea862e,2])
    }
    painting(c,0,1.879,.051,0,1.437,.968,12)
 })
 for(let [x,z,a,w]of [[44.398,park,-H,2.14],[port,southRoom,0,2.13],[64.119,southRoom,0,2.193],[65.651,-73.516,PI,1.889],[49.715,-88.722,PI,2.288]]){
   G(x,deck,z,a,()=>{
      B(0,2.878,0,w,.729,.241,marble)
      B(0,2.561,0,w+.225,.239,.362,bone)
      B(0,2.492,0,w+.101,.132,.371,brass)
      B(0,.029,0,w,.059,.388,marble)
      for(let s of S){
         B(s*(w*.5-.035),1.244,0,.156,2.591,.317,brass)
         B(s*(w*.5-.013),1.263,-.538,.051,2.461,.971,d.a.clear)
         for(let u of S)B(s*(w*.5-.019),1.261,-.526+u*.478,.081,2.423,.076,brass)
         B(s*(w*.5-.017),1.066,-.534,.089,.069,1.029,brass)
      }
   })
 }
 // Mahogany library cases under the north windows.
 for(let [x,z,a]of [[55.254,-91.495,-H],[60.534,-79.384,-H]])G(x,deck,z,a,()=>{
    const w=2.947
    B(0,1.313,.108,w,2.554,.184,walnut)
    for(let i=-1;i<=1;i++){
       let u=i*.936
       B(u,.371,.238,.89,.663,.231,umber)
       frame(c,u,.387,.372,.786,.542,bronze,.043,.062)
       for(let j=0;j<5;j++){
          let v=.747+j*.344
          B(u,v,.204,.934,.043,.315,ebony)
          for(let k=0;k<13;k++){
             let h=.213+.053*sin(9.193*i+5.113*j+3.989*k)
             B(u-.37+.062*k,v+.023+h*.5,.281,.058,h,.115,[0x604638,0x563033,0x385152,0x715440,0x394345][(j*31+k*17+i*3+31)%5])
          }
       }
    }
 })
}
solid(blocks[2],45.863,-77.468,1.951,.611)
solid(blocks[2],55.125,-91.492,.359,2.953)
solid(blocks[2],60.337,-79.386,.352,2.952)
function furniture(d,it,f){
 const {c,G}=d,{B,R,O,band,jewel,text}=c
 const {kind,x,z,y,w,d:l,rot,n}=it
 c.use(f)
 G(x,y,z,rot,()=>{
   if(kind==='chair'||kind==='stool'){
      const high=kind==='stool',v=high?.749:.463,D=high?.139:.168
      for(let t of S){
         for(let s of S){
            R(t*D,.012,s*D,t*D*.83,v-.057,s*D*.821,.026,ebony,6)
            if(high)R(t*D,.017,s*D,t*D,.089,s*D,.027,bronze,6)
         }
         B(0,v*.411,t*D*.91,2*D,.026,.029,high?bronze:timber)
         B(t*D*.91,v*.424,0,.027,.037,2*D,high?bronze:walnut)
      }
      if(high){
         band(0,v-.104,0,.205,.056,walnut,12)
         band(0,v-.06,0,.218,.049,gilt,12)
         band(0,v-.032,0,.211,.064,brandy,12)
      }else{
         B(0,v-.109,0,.411,.083,.382,ebony)
         B(0,v-.043,0,.427,.083,.401,leather)
         for(let t of S)R(t*.167,v-.087,-.168,t*.187,v+.386,-.243,.023,walnut)
         B(0,v+.274,-.228,.398,.169,.039,walnut,0,-.209)
         B(0,v+.283,-.201,.327,.124,.032,leather,0,-.211)
         B(0,v+.378,-.251,.433,.039,.059,ebony)
      }
      return
   }
   if(kind==='round'){
      const y=.741,r=w*.5
      band(0,.036,0,r*.51,.063,black,12)
      band(0,y*.5,0,.057,y-.061,walnut,8)
      band(0,y-.029,0,r,.056,[0xfff6e8,7],18)
      for(let j=0;j<24;j++){
         const p=(i,v,t)=>[t*cos(tau*i/24),v,t*sin(tau*i/24)]
         const q=j%2?.682:.592,Y=j%2?.41:.373
         c.slab(p(j,y-.017,r),p(j+1,y-.017,r),p(j+1,Y,w*.5*(j%2?1.052:1.121)),p(j,.788-Y,w*.5*(j%2?1.121:1.052)),[j%2?0xf6eedf:0xfff7ed,7])
      }
      for(let i=0;i<4;i++)G(0,y,0,H*i,()=>{
         const z=r-.153
         band(0,.016,z,.129,.029,[0xfef9e9,9],12)
         band(0,.031,z,.092,.009,cream,12)
         B(0,.064,z,.172,.064,.108,[0xfffded,7],.163)
         B(.159,.014,z,.019,.016,.176,silver)
         for(let t of S)B(.159+t*.011,.019,z-.077,.004,.012,.038,silver)
         B(-.16,.014,z,.012,.013,.19,silver)
         for(let j=0;j<2;j++){
            const x=-.104-j*.087,u=z-.163+j*.039,h=.148-.019*j
            band(x,.009,u,.035,.011,silver,8)
            band(x,h*.39,u,.005,h*.721,silver,5)
            O(x,h,u,.043,h*.343,.044,ice)
            band(x,h+.038,u,.042,.011,white,8)
         }
      })
      for(let s of S){
         band(s*.059,.828,0,.031,.163,brandy,8)
         O(s*.059,.933,0,.039,.043,.038,s===1?walnut:bronze)
      }
      return
   }
   if(kind==='club'||kind==='sofa'){
      const m=f===0?[0xa96146,13]:f===1?leather:[0x8f9473,7]
      for(let t of S)for(let s of S)R(t*(w*.5-.117),.014,s*.281,t*(w*.5-.108),.284,s*.218,.041,walnut,7)
      B(0,.261,0,w-.083,.196,l-.101,m)
      let n=max(1,round(w/.896))
      for(let j=0;j<n;j++){
         const u=(j-(n-1)*.5)*(w-.161)/n,h=(w-.19)/n
         B(u,.406,.068,h-.016,.149,l-.226,m)
         B(u,.706,-.303,h+.005,.598,.182,m,0,-.124)
         if(kind==='sofa'&&j%2===0)B(u-.154,.697,-.091,.432,.408,.153,[0xb19d70,13],.281,-.201,.229)
         for(let k=0;k<3;k++)O(u+(k-1)*.107,.723,-.208,.017,.017,.017,gilt)
      }
      for(let t of S){
         B(t*(w*.5-.062),.461,.046,.139,.331,l-.188,m)
         R(t*(w*.5-.066),.627,-.231,t*(w*.5-.066),.627,.317,.069,m)
         O(t*(w*.5-.066),.631,.326,.062,.058,.039,bronze)
      }
      return
   }
   if(kind==='tray'||kind==='lamp'){
      const lamp=kind==='lamp',h=lamp?.716:.441
      for(let s of S)for(let t of S){
         const u=(w*.5-.071)*s,v=(l*.5-.069)*t
         R(u,.013,v,u*.914,h,v*.912,.027,walnut,6)
         band(u,.031,v,.034,.034,gilt,8)
      }
      B(0,h-.054,0,w,.101,l,walnut)
      B(0,h-.038,0,w+.026,.026,l+.017,gilt)
      B(0,h+.013,0,w-.041,.026,l-.051,marble)
      if(!lamp){
         for(let j=0;j<3;j++)B(-.217,h+.061+j*.054,0,.347,.042,.241,[walnut,ebony,verde][j],.449-.213*j)
         band(.317,h+.096,.041,.143,.147,bronze)
         O(.317,h+.273,.046,.201,.177,.194,0x4b6337)
         for(let j=0;j<7;j++)O(.317+.133*cos(j*2.39),h+.361+.087*cos(j),.044+.136*sin(j*2.39),.063,.068,.066,j%2?white:0xc88c79)
         return
      }
      band(0,h+.049,0,.146,.056,bronze)
      band(0,h+.431,0,.026,.791,gilt)
      O(0,h+.267,0,.081,.237,.081,onyx)
      band(0,h+.48,0,.086,.069,gilt)
      for(let j=0;j<39;j++){
         const pt=(i,r,v)=>[r*cos(tau*i/39),v,r*sin(tau*i/39)]
         c.slab(pt(j,.301,1.361),pt(j+1,.301,1.361),pt(j+1,.227,1.793),pt(j,.227,1.793),[j%2?0xffdfaf:0xffcd88,2])
      }
      band(0,1.358,0,.299,.023,brass,24)
      band(0,1.798,0,.224,.023,brass,21)
      O(0,1.864,0,.043,.072,.042,gilt)
      return
   }
   if(kind==='desk'||kind==='host'||kind==='bar'){
      const bar=kind==='bar',h=bar?1.109:n?.837:1.017
      B(0,h*.5,0,w,h,l,bar?brandy:walnut)
      B(0,h*.5,l*.5+.028,w-.048,h-.139,.077,bar?brandy:marble)
      B(0,h+.013,0,w+.146,.099,l+.128,bar?ebony:onyx)
      B(0,h+.062,0,w+.101,.027,l+.091,bar?walnut:marble)
      for(let y of [.136,h-.171])B(0,y,l*.5+.082,w,.044,.061,brass)
      if(bar){
         R(-w*.5,.216,l*.5+.209,w*.5,.216,l*.5+.209,.026,brass)
         for(let j=-3;j<=3;j++){
            B(j*.714,.429,l*.5+.074,.393,.059,.036,j%2?timber:umber)
            B(j*.715,h+.09,.165,.188,.026,.164,white)
            band(j*.711,h+.153,.166,.038,.081,ice,7)
         }
      }else if(kind==='desk'){
         if(!n)text('RECEPTION',0,.574,l*.5+.085,1.257,.159,0,coal)
         for(let s of S){
            let x=(w*.5-.126)*s
            B(x,.489,l*.5+.087,.081,.687,.082,brass)
            B(x*.459,h+.119,.025,.317,.063,.211,ebony,.216*s)
            B(x*.458,h+.151,.025,.274,.016,.17,white,.216*s)
         }
         band(.43,h+.099,.257,.063,.048,gilt)
         O(.43,h+.152,.258,.057,.041,.057,gilt)
      }else{
         text('Harry Cipriani',0,.578,l*.5+.087,.772,.109,0,ink)
         B(0,h+.089,0,.451,.031,.32,cotton,.061)
      }
      return
   }
   if(kind==='hedge'||kind==='urn'){
      const hedge=kind==='hedge'
      if(hedge){
         B(0,.239,0,w,.459,l,granite)
         B(0,.479,0,w+.056,.083,l+.041,terra)
         B(0,.535,0,w-.043,.043,l-.053,ink)
      }else{
         band(0,.129,0,.231,.239,onyx)
         band(0,.442,0,.135,.504,brass)
         O(0,.614,0,.257,.297,.257,verde)
         band(0,.799,0,.263,.066,gilt)
      }
      if(hedge){boxwood(c,0,.531,0,w-.061,.791,l-.031,8);return}
      for(let i=0;i<29;i++){
          const a=i*2.399,r=hedge?.277:.218,u=r*cos(a),v=.469*r*sin(a)
          const t=.894+.377*sin(i*3.134+a*.199)+i*.012
          if(!hedge)R(0,.706,0,u,t,v,.016,0x415432,5)
          jewel(u,t,v,.139,.227,.134,i%2?0x556438:0x314726)
          if(i%3===0)O(u,t+.118,v,.094,.094,.086,!hedge&&i%2?white:0x485c33)
      }
      return
   }
   if(kind==='piano'){
      const m=[0x191311,8]
      for(let [u,v]of [[-.919,.556],[.942,.541],[.252,-.513]]){
         band(u,.391,v,.064,.766,m)
         O(u,.082,v,.071,.071,.071,brass)
      }
      B(0,.776,.164,2.063,.245,.981,m)
      O(.209,.773,-.321,.791,.126,.522,m)
      B(0,.721,.701,2.073,.141,.283,m)
      for(let j=0;j<52;j++){
         let x=(j-25.5)*.035
         B(x,.791,.706,.033,.027,.179,white)
         if(j%7!==2&&j%7!==6)B(x+.018,.816,.668,.021,.03,.132,ink)
      }
      B(0,.972,.349,1.022,.398,.066,m,0,-.261)
      for(let s of S)B(.193*s,.992,.399,.361,.308,.021,ivory,0,-.266)
      B(.161,1.075,-.111,1.718,.053,1.141,m,0,.021,.26)
      R(.788,.884,-.391,.913,1.248,-.396,.024,bronze)
      B(0,.446,1.249,.763,.089,.362,m)
      for(let s of S)for(let t of S)B(s*.291,.227,1.239+t*.112,.043,.446,.052,m)
   }
 })
}
// Clipped boxwood leaves. Each branch forks into broad medium green
// growth and pale new tips. Double-sided diamonds share a single buffer.
function boxwood(c,x,y,z,w,h,l,s=0){
 const {T,mat,add,O}=c
 const p=[[],[],[],[]]
 let seed=(914401+s*1703)|0
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296}
 O(x,y+.42*h,z,.384*w,.368*h,.37*l,0x34442a)
 O(x,y+.716*h,z,.287*w,.239*h,.276*l,0x3e542f)
 for(let j=0;j<46;j++){
    let a=j*2.399+.142*rand(),t=(j+.73)/47,r=.9*sqrt(max(0,1-(2*t-1)**2))
    for(let k=0;k<10;k++){
       let theta=a+1.62*k,v=h*(.031*rand()+.019*k+t*.827)
       const radius=r*.511*(.763+.277*rand())
       const X=x+w*radius*cos(a),Z=z+l*radius*sin(a),Y=y+v
       let len=.077+.062*rand(),q=.027+.021*rand()
       let u=X+cos(theta)*len,vv=Y+len*(.198+.847*rand()),b=Z+sin(theta)*len
       const m=avg(X,u),n=avg(Y,vv)+.017,o=avg(Z,b),dx=q*sin(theta),dz=-q*cos(theta)
       let n0=floor(fit((v/h*.583+rand()*.473)*4,0,3))
       p[n0].push(X,Y,Z,m+dx,n,o+dz,u,vv,b,u,vv,b,m-dx,n,o-dz,X,Y,Z)
    }
 }
 for(let i=0;i<p.length;i++){
    if(!p[i].length)continue
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p[i],3))
    g.computeVertexNormals()
    add(g,[0x36512c,0x48612e,0x567238,0x738542][i],mat.identity())
 }
}
function lobbyTrim(d){
 const {c,G}=d,{B,band,R,arc,O,text,jewel}=c
 c.use(0)
 // Bronze and marble crest inside the far lunette.
 G(vaults[3]-.284,P,door,-H,()=>{
    arc(0,3.169,.039,1.663,1.719,.053,gilt,24)
    arc(0,3.169,.028,1.324,1.423,.064,terra,24)
    for(let j=0;j<17;j++){
       const a=PI*(j+.5)/17
       R(1.513*cos(a),3.174+1.513*sin(a),.07,1.513*cos(a),3.174+1.513*sin(a),.101,.098,verde,10)
       O(1.513*cos(a),3.174+1.513*sin(a),.124,.049,.051,.038,gilt)
       R(.583*cos(a),3.197+.583*sin(a),.071,1.292*cos(a),3.174+1.292*sin(a),.09,.019,gilt,6)
    }
    R(0,3.572,.101,0,3.572,.156,.494,bronze,20)
    R(0,3.572,.156,0,3.572,.219,.383,verde,20)
    text('S N',0,3.624,.232,.496,.241,0,sign)
    B(0,3.139,.087,3.799,.114,.211,brass)
 })
 G(counter,P,-89.247,0,()=>{
   B(0,1.716,.118,3.467,2.055,.204,ebony)
   B(0,1.704,.261,3.122,1.649,.127,walnut)
   B(0,2.698,.23,3.366,.124,.209,gilt)
   for(let t of S){
      B(t*1.291,1.802,.361,.073,1.607,.081,bronze)
      B(t*.729,1.798,.361,.061,1.658,.094,bronze)
   }
   for(let j=-4;j<=4;j++){
      B(0,1.787+.153*j,.349,2.989,.039,.119,timber)
      for(let i=0;i<8;i++){
         let x=(i-3.5)*.36
         B(x,1.873+.153*j,.364,.046,.121,.035,gilt)
         if((j*8+i)%3===1)R(x-.045,1.881+.153*j,.382,x+.092,1.841+.153*j,.398,.017,cream,6)
      }
   }
   text('GUEST SERVICES',0,2.562,.363,1.141,.136,0,sign)
   for(let s of S)B(s*1.621,1.641,.284,.076,2.176,.083,luminous)
 })
 // Low hardware on the desk surface.
 G(counter,P+1.104,-87.866,0,()=>{
    B(-.373,.154,.019,.081,.234,.076,black)
    B(-.372,.309,.031,.511,.324,.049,ebony,0,.156)
    B(-.372,.308,.003,.474,.258,.018,[0x59777f,2],0,.156)
    B(-.372,.018,-.251,.381,.031,.115,black)
    B(.941,.148,-.006,.112,.268,.103,bronze)
    band(.943,.31,0,.113,.118,verde,10)
    for(let i=0;i<9;i++){
       let x=.941+cos(i*2.398)*.176,z=sin(i*2.398)*.169,y=.567+.119*sin(3*i+.419)
       R(.938,.31,0,x,y,z,.011,0x42632e)
       O(x,y,z,.078,.096,.081,i%2?0xeecebd:0xe4cf9a)
    }
 })
}
function prepareView(group,view,site){
 if(site.current!==0)return
 const [u,v]=site.toLocal(view.x,view.z),x=u+U,z=v+V,y=view.y-site.Y
 const ground=y<16.672&&x<61.613&&x>7.157&&z>-113.779&&z<-51.017
 const lobby=ground&&inside(corridor,x,z,.583)
 const cipriani=ground&&inside(room,x,z,.576)
 const outside=ground&&x<41.051
 const connected=x>50.227&&x<59.664&&z>-86.797&&z<-79.361&&ground
 const suite=y>29.113&&y<87.691&&inside(hotel,x,z,39.414)
 const street=y<41.875&&x>-.21&&x<109.478&&z>-155.583&&z<-31.134&&(!lobby&&!cipriani||x<52.006)
 let mask=(outside||lobby||connected?1:0)+(outside||cipriani||connected?2:0)+(suite?4:0)
 let detail=(lobby||connected||outside&&x>26.669&&abs(z-door)<12?1:0)
   +(cipriani||connected||outside&&x>28.682&&abs(z-cafe)<15?2:0)+(suite&&inside(hotel,x,z,7.146)?4:0)
 const flags=mask+detail*8+64*street
 if(group.snVisible===flags)return
 group.snVisible=flags
 for(let child of group.children){
   const tag=child.material?.userData
   if(tag?.snClose){child.visible=street;continue}
   const room=tag?.snRoom
   if(room)child.visible=!!((room[1]===0?mask:detail)&(1<<room[0]))
 }
}
function build(k,b,lod=0){
 const d={k,T:k.T,G:k.group,a:k.shared.fifthSherry||={},near:lod===0,far:lod===2}
 d.c=drawing(d)
 exterior(d)
 k.group(x0,0,z0,b.ry,()=>{
    if(d.near)k.phases(function boards(){labelsAt(d)},function media(){assets(d)},function mural(){frescos(d)},function lighting(){palette(d)})
    k.phases(function core(){body(d)})
    for(let i=0;i<4;i++){
       for(let j of [-1,0,4,8])k.phases(function bays(){windows(d,i,j)})
       k.phases(function setback(){retreats(d,i)},function shaftAt(){skyShaft(d,i)},function cap(){belfry(d,i)})
    }
    k.phases(function lantern(){steeple(d)})
    if(d.far)k.phases(function shopBand(){
       const {c}=d;c.use(-1)
       c.panel([A,E,N,D],4.406,9.093,buff)
       for(let i=0;i<2;i++)border(c,hotel,i,0,w=>{
          c.pane(0,3.677,.133,w-.951,6.904,0xaaa6a1,0,i?7:5)
       })
    })
    if(!d.far)for(let i=0;i<13;i++)k.phases(function shop(){shops(d,i)})
    if(!d.far)for(let i=0;i<4;i++)k.phases(function lamps(){lanterns(d,i)})
    if(!d.far)k.phases(function harry(){littleDoor(d)},function howard(){clockAt(d)})
    for(let i=0;i<4;i++)k.phases(function parc(){parcAt(d,i)})
    if(!d.far)for(let i=0;i<2;i++)for(let j=0;j<(i?7:6);j++)k.phases(function jeweler(){watches(d,i,j)})
    if(!d.far)k.phases(function driveway(){parcDoor(d)})
    if(!d.near)return
    for(let f=0;f<3;f++){
       k.phases(function floor(){floorplan(d,f)})
       if(f!==1)k.phases(function elevator(){lift(d,f)})
       if(!f){
          k.phases(function vestibuleAt(){vestibule(d)},function reception(){lobbyTrim(d)})
          for(let j=0;j<3;j++)k.phases(function vault(){lobbyWalls(d,j)})
          for(let j=0;j<4;j++)k.phases(function piers(){columns(d,j)})
       }else if(f===1){
          for(let j=0;j<5;j++)k.phases(function cipriani(){harrys(d,j)})
          for(let j=0;j<4;j++)k.phases(function bar(){bottles(d,0,j)})
       }else k.phases(function salon(){suiteDetails(d)})
       fillRoom(d,f)
    }
 })
}
const bins=['1040751','1040765']
;(window.Landmarks||={}).fifthSherry={
 bins,ignoreBins:['1040751'],north:29,lon:-73.97253148246159,lat:40.764318342471086,w:54,depth:95,h:161.818,
 label:'The Sherry-Netherland',nearRange:34,midRange:584,phased:true,phaseMid:true,phaseFar:true,
 init,build,block,walk,lifts,prepareView,diners,hosts,stools
}
})()
