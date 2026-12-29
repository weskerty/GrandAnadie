'use strict'
// Union Square Park. Metres in a local frame aligned to the numbered streets.
// Ring coordinates simplified from NYC Parks and planimetric sidewalk surveys.
// Pavers, rail sections and market bands visually referenced from
// https://www.historicpavement.com/new-page-75 and https://www.pps.org/about/
// Garden plan and seatwall from the public elevated view
// https://commons.wikimedia.org/wiki/File:Henry_Kirke_Brown_George_Washington_statue_by_David_Shankbone.jpg
// All surface patterns and pier/bench dimensions here are approximations.
;(()=>{
const pi=Math.PI,{sin,cos,atan2,hypot,abs,max,min}=Math
const L=window.Landmarks||={},cache=new WeakMap()
const X=-7,Z=-1740,A=.0627465738301
const park=[[48.9,-53.9],[49,-51],[42.4,-49.8],[46.3,-32.3],[48.7,-7.2],[48.8,38.2],[47.8,53],[43.5,70.8],[36.7,87.2],[24.9,110.1],[21.2,113.7],[16.3,115.2],[-20.5,115.1],[-22.9,112.9],[-39.9,112.8],[-44.3,115.3],[-60.9,115.2],[-62,114.7],[-64.2,111.8],[-64.2,-26.5],[-63.1,-29.7],[-62.7,-48.4],[-65.2,-52.4],[-64.6,-112.5],[-60.9,-114.8],[-53,-109.4],[-48,-107.8],[-43,-107.3],[32.4,-107.6],[40,-105.7],[45.6,-100.9],[48.5,-94.1]]
const beds=[
 [[-43.5,33.7],[-29,33.9],[-30.7,21.9],[-31,8.7],[-28.6,-12.7],[-24.8,-37.2],[-23.7,-40.1],[-25.9,-42.8],[-38.8,-42.8],[-39,-34.7],[-42,-23],[-44.6,-15.4],[-44.9,-9.3],[-39.8,-8.8],[-39.7,-.2],[-45,1.8],[-44.7,23]],
 [[-25,30.5],[-24.7,33.5],[23.9,33.1],[25.3,11.9],[24.5,-8.3],[22.3,-25.5],[18.4,-44.1],[2.4,-43.7],[2.4,-38.5],[-6.9,-38.5],[-7,-43.2],[-18.2,-43],[-22.1,-27.4],[-24.3,-11.5],[-25.4,8.6]],
 [[28.5,30.3],[28.3,32.5],[35.8,33.1],[36.2,32],[42.4,32.4],[43.4,9.7],[32.7,9.3],[32.4,.8],[43.4,.4],[43.7,-11.2],[40,-10.7],[38.7,-23.4],[42.3,-23.8],[38.8,-43.7],[23.6,-43.1],[27.1,-28],[29,-11.5],[29.6,9.1]],
 [[28.6,38],[27.5,38.2],[23.7,56],[17.7,72.1],[31.2,78.5],[38,60.8],[31,59.3],[29.7,55.6],[30.4,51.5],[33.2,49.7],[35.5,37.5]],
 [[22.3,43.4],[23.4,37.3],[-24.3,36.6],[-20.8,52],[-12.5,72.7],[-7.3,69.6],[-8.2,64.6],[-6.5,59.8],[-3.6,57.4],[-.3,56.6],[3.1,57.4],[6,59.8],[7.6,64.6],[7.1,69.6],[12.4,72.7],[17.7,62.1]],
 [[-27.6,40.2],[-28.3,37.4],[-43.1,37],[-39.2,57.2],[-30.7,79.4],[-17.7,72],[-24,55]],
 [[-61,45],[-51.2,44.6],[-45.7,61.4],[-39.1,76.7],[-30.7,89.9],[-24.6,101.4],[-12.5,109.1],[-16.2,110.9],[-38.4,109.3],[-54,106.7],[-60.7,102.3],[-60.1,92.2],[-52.4,90.8],[-50.2,85.5],[-48.6,75],[-49.9,70],[-52,67.4],[-60.9,65.4]]
]
// Local polar system for the Washington garden. Keep the lawn edge behind
// the stone seatwall so the crescent between the wall and rail is clear.
const polar=(r,deg)=>[-.3+r*cos(deg*pi/180),64.6+r*sin(deg*pi/180)]
const garden=Array.from({length:72},(_,i)=>polar(5.76,5*i))
// A small irregular bed unites the two surveyed stems at the Gandhi
// monument. Its limits are approximate. Keep the west walk continuous.
// https://mywalkinmanhattan.com/wp-content/uploads/2024/07/img_6857.jpg
const gandhiBed=[[-57.41,70.92],[-56.22,70.07],[-53.86,70.08],[-52.83,70.95],[-51.78,74.2],[-51.24,78.25],[-51.8,79.72],[-54.33,79.54],[-57.35,78.66],[-58.17,77.25],[-58.09,74.26]]
const westWells=[[-63.2,55.24],[-63.28,65.37],[-62.82,74.61],[-62.61,83.19],[-50.36,71.39],[-62.84,46.58],[-46.13,109.73]]
const piers=[205,248,292,335]
beds[4].splice(5,9,...Array.from({length:47},(_,i)=>polar(8.58,155+i*5)))
// One set of datums for both the bench frame and its seated occupants.
// Each interval references one surveyed edge by bed, vertex and local Z
// (local X along the transverse walk). +Z in bench space faces the path.
const benches=[],aisleLamps=[]
function along(i,j,list,lights=[]){
  const p=beds[i],[x,z]=p[j],[u,v]=p[(j+1)%p.length]
  const dx=u-x,dz=v-z,angle=atan2(-dz,dx)
  for(const q of list.concat(lights)){
    const t=i===4?(q-x)/dx:(q-z)/dz,X=x+dx*t+.556*sin(angle),Z=z+dz*t+.556*cos(angle)
    if(lights.includes(q))aisleLamps.push([X,Z])
    else benches.push([X,Z,angle])
  }
}
along(0,4,[-33.5,-24,-15],[-18.24]);along(0,5,[],[-39])
along(0,3,[-4.5,5.5]);along(0,2,[15],[11]);along(0,1,[25],[29])
along(5,6,[42.25,48.1,53.45],[50.79]);along(5,5,[63])
along(4,1,[-6.45,-10.41,-14.37,-18.33,-22.29])
along(2,14,[-34],[-39]);along(2,15,[-24.1,-14.2],[-17])
along(2,16,[-4.44,5.5]);along(2,17,[15.4,25.3],[11,29])
along(3,1,[40.5,48.2,54.3],[51]);along(3,2,[63.6])
along(4,1,[6.45,10.41,14.37,18.33,21.8])
const stalls=[[-39,-102,0,3],[-31,-102,0,4],[-11,-102,0,5],[9,-102,0,3],[25,-102,0,5],[-59,-84,pi/2,5],[-60,-33,pi/2,3],[-60,-5,pi/2,4]]
const tents=[...[-43,-35,-27,-23,-19,-15,-7,-3,5,13,17,21,29].map(x=>[x,-102,0]),
 ...[-44,-40,-36,31,35].map(x=>[x,-90,pi]),
 ...[-95,-91,-87.5,-78,-69.5,-65.4,-57.8,-41,-37,-29,-22,-18,-14,-9,-1,5,14,20,24,31].map(z=>[-59.4,z,pi/2])]
window.UnionStalls=stalls.map(([x,z,a,t],i)=>[X+cos(A)*x+sin(A)*z,Z+cos(A)*z-sin(A)*x,a+A,t,34,7*i+3])
const pine=0x23433c,bronze=0x34463e,patina=0x536e5e,dark=0x1b2625,iron=0x293536,gold=0xae874c
const buff=0xb0a18d,stone=0x92897e,pale=0xd1c6b2,sand=0xcdbea2,grey=0x777877,slate=0x4c5154,wood=0x936646,red=0x983d2c,white=0xf3edd9
const inPoly=(ring,x,z)=>{
 let inside=false
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  let [a,b]=ring[i],[c,d]=ring[j]
  if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return inside
}
// Union park trees from the local NYC tree layer, in bed order. These
// are size references only. The city tile still owns species, roots,
// collision radii, culling and the handoff to the airborne forest.
// Local X, Z in metres, trunk diameter in whole inches.
const surveyed=[
 [-42.17,-7.34,10],
 [-42.35,-16.57,38],[-37.51,-19.56,7],[-30.53,-14.35,9],[-30.78,-10.43,2],[-38.07,8.94,23],
 [-42.31,13.24,28],[-41.79,30.38,3],[-31.89,29.52,3],[-40.89,22.17,3],[-33.03,-40.17,6],
 [-26.48,-37.89,7],[-27.12,-34.4,7],[-28.37,-29.01,4],[-40.16,-28.19,37],[-37.81,-40.59,25],
 [5.63,18.73,37],[5.62,9.77,29],[-15.24,-13.13,33],[-22.83,7.77,30],[-22.9,31.4,19],
 [-14.34,30.74,27],[18.29,18.76,24],[21.39,-7.3,35],[16.74,-14.67,28],[6.62,-23.13,30],
 [5.99,-34.33,33],[-12.64,-41.48,25],[-16.76,-38.87,10],[-17.77,-29.31,20],[-5.25,-33.13,6],
 [-6.8,-22.49,38],[13.69,-42.01,30],
 [39.95,29.94,33],[39.73,26.38,14],[40.91,19.67,32],[32.54,12.39,10],[42.37,-1.93,36],
 [32.03,-7.7,11],[37.27,-8.57,19],[42.06,-9.04,40],[32.2,29.67,28],[33.68,-3.33,16],
 [33.65,-27.37,10],
 [29.26,73.46,28],[29.7,64.56,11],[35.02,62.97,9],[23.76,64.78,30],[29.05,47.97,13],
 [29.61,44.33,11],[30.44,41.25,25],[32.06,61,18],
 [-20.45,45.8,4],[1.59,51.73,11],[-5.89,52.7,14],[-10.72,64.45,16],[18.61,40.94,28],
 [14.91,47.37,23],[15.96,53.9,11],[11.67,67.46,14],[11.77,62.72,16],[8.56,55.58,16],
 [-29.53,39.71,7],[-21.68,65.48,18],[-40.07,41.04,11],[-38.92,45.84,32],[-38.69,51.16,10],
 [-31.71,69.22,20],[-30.19,38.2,12],
 [-42.53,72.96,8],[-55.81,48.5,8],[-54.12,56.7,7],[-52.09,65.26,9],[-47.32,78.49,10],
 [-34.26,98.79,10],[-30.35,104.48,11],[-56.8,93.5,8],[-57.15,99.88,9],[-52.73,99.04,8],
 [-54.92,101.49,8],[-54.2,99.74,6],[-50.12,104.9,36]
]
const rootKey=(x,z)=>Math.round(x*2)*1024+Math.round(z*2)
const heights=new Map()
for(const [x,z,d] of surveyed){
 // Model a fully leafed stand of American and Siberian elms and oaks.
 // Suppress extra spread over the subway canopies. Preserve young
 // growth and clearings around the central flagstaff and playground.
 if(d<8)continue
 let g=min(1.08,.099+(d-7)*.047)*(.943+.118*sin(x*.57+z*.31))
 if(z>39&&z<70&&abs(x)<21)g+=.196
 if(hypot(x-35.244,z-54.6)<9||hypot(x+45.258,z+28.18)<8)g*=.53
 // Lift the lowest boughs clear of the mother and children on the
 // James Fountain. Keep the surveyed 10 inch trunk and its tree well.
 if(x===-42.17&&z===-7.34)g=.951
 heights.set(rootKey(x,z),g)
}
function growth(x,z){
 const u=x-X,v=z-Z
 const a=Math.round(100*(cos(A)*u-sin(A)*v))/100,b=Math.round(100*(sin(A)*u+cos(A)*v))/100
 return heights.get(rootKey(a,b))||0
}
// The park and terrain are continuous. Trace the four descending flights
// at their openings, with no camera or secondary render target. Treads are
// horizontal. For a run of D and a rise H, step n is hit at y = n * H.
// Substitution in s / D gives its index directly, even for a shallow ray.
// A ray looking back up the flight can meet the preceding riser first.
function subwayFloor(T,flight){
 const m=new T.MeshStandardMaterial({color:0x665d50,roughness:.86})
 m.name=flight?.name||'Union Square • stairs below grade'
 m.userData.noShadow=true
 const layout=flight?'float id=0.;float angle='+flight.angle.toFixed(9)+';float w='+flight.half.toFixed(5)+',d='+flight.depth.toFixed(5)+';':`
      float id=floor(.5*tc.x);
      float s=id<1.5?1.:id<2.5?.69:.73;
      float angle=.06274657383+(id<.5?-.732:id<1.5?2.62:id<2.5?3.14159265:0.);
      float w=2.82*s-.012,d=2.*(2.38*s-.071);`
 m.customProgramCacheKey=()=>flight?'Measured flight '+layout:'UnionSquare below grade 1'
 m.onBeforeCompile=program=>{
  program.vertexShader='varying vec2 usUV;\n'+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n usUV=uv;')
  program.fragmentShader=`
    varying vec2 usUV;
    float usRand(vec2 p){
      vec3 u=fract(vec3(p.xyx)*vec3(.1031,.1136,.0973));
      u+=dot(u,u.yzx+33.33);
      return fract((u.x+u.y)*u.z);
    }
    float usBand(float x,float r,float px){
       float w=max(.00061,px);
       return (1.-smoothstep(r-w,r+w,abs(x)))*min(1.,r/w);
    }
    vec3 usUnderground(vec3 toViewer,vec2 tc,vec3 skylight){
      ${layout}
      float count=floor(d/.302),run=d/count,stepH=.158;
      float c=cos(angle),b=sin(angle),rise=stepH/run;
      vec3 p=vec3((tc.x-2.*id-.5)*2.*w,0.,tc.y*d);
      vec3 v=vec3(-c*toViewer.x+b*toViewer.z,max(.0001,toViewer.y),b*toViewer.x+c*toViewer.z);
      float px=max(.001,.5*length(fwidth(p.xz)));
      float toSide=(w-sign(v.x)*p.x)/max(.000001,abs(v.x));
      float toEnd=(v.z>0.?d-p.z:p.z)/max(.000001,abs(v.z));
      float delta=v.y-v.z*rise;
      float n=1.+floor(p.z*v.y/(run*max(.000001,delta)));
      float tread=delta>.00001?n*stepH/v.y:1e4;
      float riser=v.z<-.00001?max(0.,(p.z-(n-1.)*run)/(-v.z)):1e4;
      float travel=min(min(tread,riser),min(toSide,toEnd));
      vec3 hit=p+v*travel;
      float aa=min(.17,px*(1.+.33*travel));
      float wear=usRand(floor(hit.xz*112.+hit.y*31.));
      float grain=(wear-.5)*(1.-smoothstep(.004,.039,aa));
      float collapse=1.-smoothstep(.007,.257,aa);
      float fall=smoothstep(.0,1.94,hit.y);
      vec3 result;
      if(travel==toSide||travel==toEnd){
         bool wall=travel==toSide;
         vec2 side=vec2(wall?hit.z:hit.x,hit.y);
         vec2 cell=side/vec2(.309,.153);
         cell.x+=.5*mod(floor(cell.y),2.);
         vec2 gap=vec2(.309,.153)*(.5-abs(fract(cell)-.5));
         float seam=usBand(min(gap.x,gap.y),.0056,aa);
         float variation=usRand(floor(cell));
         result=mix(vec3(.367,.343,.295),vec3(.543,.509,.452),variation);
         if(side.y<.191||abs(side.y-.93)<.081)result=vec3(.056,.154,.125);
         if(side.y>1.92)result=vec3(.117,.121,.108);
         result*=1.-.593*seam;
         if(!wall&&v.z>0.){
            float inset=1.-smoothstep(.07,.143,abs(hit.x)-.713*w);
            float tunnel=smoothstep(.317,.367,hit.y)*inset;
            // The first landing continues past the back opening. Trace
            // the side returns and the floor before shading its tiled
            // walls, fluorescent bands and stainless fare gates.
            float across=(w*.738-sign(v.x)*hit.x)/max(.00001,abs(v.x));
            float landing=(count*stepH-hit.y)/v.y;
            float farWall=6.21/v.z;
            float span=max(0.,min(landing,min(across,farWall)));
            vec3 room=hit+span*v;
            vec2 tile=span==landing?room.xz:span==farWall?room.xy:room.zy;
            vec2 grout=(.5-abs(fract(tile/vec2(.372,.246))-.5))*vec2(.372,.246);
            float band=usBand(min(grout.x,grout.y),.012,aa+.013*span);
            float glow=exp(-.476*span);
            vec3 low=vec3(.062,.071,.066)*(.66+glow);
            if(span==landing){
              float gleam=1.-smoothstep(.13,1.22,abs(abs(room.x)-1.171));
              low=vec3(.073,.077,.079)+vec3(.074,.089,.095)*gleam;
            }else{
              low+=vec3(.131,.184,.192)*glow;
              low*=1.-.62*usBand(room.y-.999,.166,aa);
              low+=vec3(.286,.332,.353)*usBand(room.y-.507,.036,aa);
            }
            low*=1.-.422*band;
            float gateT=1.781/v.z;
            vec3 gate=hit+gateT*v;
            if(gateT<span&&gate.y>count*stepH-1.09){
              float stripe=fract(gate.x/1.088+.5)-.5;
              float face=1.-smoothstep(.092,.143,abs(stripe));
              float gleam=usBand(stripe+.059,.035,aa);
              vec3 steel=vec3(.073,.094,.087)+vec3(.217,.242,.25)*gleam;
              float led=usBand(gate.y-count*stepH+.981,.042,aa);
              steel+=vec3(.11,.651,.351)*led;
              low=mix(low,steel,face);
            }
            result=mix(result,low,tunnel);
            result+=inset*vec3(.64,.663,.589)*usBand(hit.y-.341,.036,aa);
            result+=inset*vec3(.141,.162,.132)*usBand(hit.y-.351,.119,aa);
         }
      }else{
         float along=hit.z-(n-1.)*run;
         float joint=usBand(hit.x,.008,aa)+usBand(abs(hit.x)-w*.5,.006,aa);
         float lip=usBand(along-.031,.026,aa);
         float edge=usBand(along-.072,.011,aa);
         float groove=usBand(abs(along-.143)-.023,.008,aa);
         float stain=usRand(vec2(floor(hit.x/(w*.5)),n));
         float broad=.44+.31*sin(hit.x*4.2+.21*n)+.163*cos(hit.x*14.8);
         result=mix(vec3(.203,.196,.172),vec3(.319,.317,.29),.5*broad+.5*stain);
         result=mix(result,vec3(.39,.404,.399),lip*.916);
         result*=1.-.42*joint-.453*groove-.72*edge;
         if(travel==riser)result=vec3(.127,.122,.109);
         float flank=smoothstep(w-.287,w,abs(hit.x));
         result*=1.-.63*flank;
      }
      result*=.8+.34*grain;
      result*=1.-.64*fall;
      result*=.35+.65*collapse;
      // Handrails along each side and one in the middle. The axis
      // at grade exactly meets the last 3D stainless segment above it.
      float slopeNorm=inversesqrt(1.+rise*rise);
      vec2 dV=vec2(v.x,(v.y-rise*v.z)*slopeNorm);
      for(int i=-1;i<=1;i++){
         vec2 gap=vec2(p.x-float(i)*(w-.181),(.881-rise*p.z)*slopeNorm);
         float t=clamp(-dot(gap,dV)/max(.0001,dot(dV,dV)),0.,travel);
         vec2 q=gap+t*dV;
         float dist=length(q),rail=usBand(dist,.035,aa);
         vec3 glint=mix(vec3(.041,.059,.063),vec3(.478,.496,.466),1.-smoothstep(.0,.029,abs(q.x-.011)));
         result=mix(result,glint,rail);
         for(int j=0;j<2;j++){
            vec2 post=vec2(float(i)*(w-.181),d*(.598+.296*float(j)));
            vec2 toPost=post-p.xz;
            float at=clamp(dot(v.xz,toPost)/max(.00001,dot(v.xz,v.xz)),0.,travel);
            float below=at*v.y-post.y*rise;
            float stem=usBand(length(v.xz*at-toPost),.026,aa);
            result=mix(result,vec3(.184,.197,.196),stem*step(-.89,below));
         }
      }
      return result*clamp(.379+1.48*skylight,.379,.893);
    }
   `+program.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 usV=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      outgoingLight=usUnderground(usV,usUV,outgoingLight);
      #include <opaque_fragment>
   `)
 }
 return m
}
// Astor Place has its own narrower measured mouth and orientation.
window.CityStairSurface=subwayFloor
// Wayfinding panels were drawn from the local grid, rail colours and
// the positions of the four kiosks. The inset is a neighbourhood diagram.
function stationChart(g){
 const paper='#f3f0e3',ink='#1b2527',teal='#285747',yellow='#f3bd34'
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function type(txt,x,y,h,w,c=paper){
   g.textAlign='left';g.textBaseline='middle';g.font='bold '+h+'px Arial';g.fillStyle=c;g.fillText(txt,x,y,w)
 }
 function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 function trail(points,c,w){
   g.beginPath();g.strokeStyle=c;g.lineWidth=w
   for(let [x,y] of points)g.lineTo(x,y)
   g.stroke()
 }
 rect(0,0,512,512,ink);rect(7,6,292,499,paper)
 rect(14,13,278,59,teal);type('Union Square',22,39,34,254)
 rect(14,77,278,364,'#d9d1b9')
 for(let j=0;j<8;j++){
   const y=89+j*48
   rect(14,y,278,11,paper);type('E '+(19-j)+' St',24,y+6,10,51,ink)
 }
 for(let x of [61,119,212,259])rect(x,77,12,364,paper)
 trail([[137,77],[140,247],[217,380],[221,440]],paper,12)
 trail([[108,77],[83,236],[173,441]],paper,14)
 rect(93,146,122,182,'#a4c890')
 rect(97,150,114,174,'#89ac6d')
 trail([[123,150],[113,188],[111,242],[163,307]],paper,3)
 trail([[191,159],[197,213],[159,304]],paper,3)
 trail([[138,150],[158,307]],paper,3)
 for(let y of [182,227,279])rect(96,y,114,4,paper)
 trail([[126,77],[107,179],[101,256],[175,440]],'#e6a129',6)
 trail([[211,77],[213,314],[226,440]],'#257c5c',7)
 trail([[14,333],[292,333]],'#747d8d',6)
 for(let q of [[112,167],[111,215],[138,296],[201,293]]){
   circ(...q,9,ink);circ(...q,4,paper)
 }
 type('UNION',130,232,13,69,teal);type('SQUARE',130,248,13,69,teal)
 type('14 STREET',172,326,12,104,ink)
 rect(14,449,278,45,teal);type('Manhattan     /     14th Street',23,469,18,246)
 rect(314,8,189,221,paper);rect(320,15,176,49,'#bb3927')
 type('Notice',329,41,31,151)
 type('Station access',325,90,19,171,ink)
 for(let j=0;j<7;j++)rect(326,107+11*j,124+34*cos(j*3.11),4,'#686368')
 type('14 ST',325,204,16,137,ink)
 rect(314,236,189,175,'#172225');rect(321,245,174,3,paper)
 type('Use stairs',327,272,23,155)
 type('to all lines',327,299,23,155)
 for(let i=0;i<4;i++){
   const x=340+i*44
   circ(x,344,17,i===0?'#879299':i===1?'#25764b':yellow)
   type('L4NQ'[i],x-7,344,23,19,i<2?paper:ink)
 }
 type('14 Street  –  Union Sq',326,386,16,168)
 rect(317,428,181,69,yellow);type('Watch your step',326,463,23,164,ink)
}
// Folding tables grouped along the garden side of the station approach.
// These are the players' temporary boards and chairs. Their footprint is
// independent of permanent park seating and leaves the diagonal walk free.
const chessTables=[
 [-27.623,90.409,-.628,'r1bq1rk1/ppp2ppp/2n2n2/2bpp3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1'],
 [-24.697,93.194,-.783,'3r1k2/3b1pp1/p1n1p2p/1pP1P3/1P1R4/P3N1P1/5PKP/8'],
 [-21.461,96.071,-.69,'2rq1rk1/pb2bppp/1pn1pn2/2pp4/2PP4/1P2PNP1/PB2QPBP/RN3RK1'],
 [-17.312,99.051,-.475,'4k3/1r3pp1/3Q4/p1n1p1P1/P3P1K1/1R6/6P1/8']
]
function foldingBoards(c){
 const ink='#262426',light='#f0e4cc'
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const text=(s,x,y,h,w,col,font='Arial')=>{
   c.textAlign='center';c.textBaseline='middle'
   c.font='bold '+h+'px '+font;c.fillStyle=col;c.fillText(s,x,y,w)
 }
 const green=['#306c4f','#245789','#955333','#292526']
 // Tournament roll-up vinyl. The board is redrawn per cell so even
 // an almost side-on view still shows the alternating squares.
 for(let i=0;i<4;i++){
   const x=i%2*256,y=(i>>1)*256
   box(x,y,256,256,green[i]);box(x+5,y+5,246,246,light)
   for(let a=0;a<8;a++)for(let b=0;b<8;b++){
      if((a+b)%2===1)box(x+18+a*27.5,y+18+b*27.5,27.9,27.9,green[i])
   }
   for(let n=0;n<8;n++){
      text(n+1+'',x+11,y+224.5-27.5*n,10,11,ink)
      text('abcdefgh'[n],x+31.5+n*27.5,y+245,10,9,ink)
   }
 }
 box(0,512,512,256,'#b19765')
 box(6,518,500,244,'#d0ae72')
 for(let x=8;x<511;x+=13)box(x,518,1,244,'#af935e')
 text('CHESS',256,609,170,463,ink)
 text('A N Y O N E   ?',256,718,53,398,ink)
 box(0,768,512,256,ink)
 for(let i=0;i<2;i++){
    const x=i*256
    box(x+7,784,241,186,'#45504d')
    box(x+14,793,227,167,'#b2b79f')
    text(i?'2.37':'3.18',x+128,874,95,216,'#1c2221','monospace')
    text(i?'B':'A',x+128,997,22,217,light)
 }
}
// A few public art vendors on the southern court, behind the contrasting
// arc of pavers. A seasonal layout inferred from plaza photographs.
// No tables are placed on the centre sight line to Washington.
const artists=[
 [-14.121,88.54,-.619],[-10.275,90.473,-.43],[-6.17,91.94,-.207],
 [14.547,89.167,.671],[18.001,86.393,.755]
]
// Ink, cut-paper silhouettes and original landscape studies for the
// print sellers. Each rack uses a different selection from this one sheet.
function paperEditions(g,k,row){
 const warm='#ffe8b4',blue='#264464',cream='#fff5de',ink='#16202a'
 const sky=['#e0b679','#e49271','#92bdca','#343645','#9abbcd','#ffcc43','#d86449','#a7c5ce','#e09067','#fec562','#264462','#eae4cf']
 const paper=['#f7e2c6','#cfd7c5','#d1ab9a',cream,warm,'#b1d4cf']
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 const line=(a,b,x,y,w,c)=>{g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 const label=(txt,x,y,h,W,c,font='Georgia')=>{
   g.fillStyle=c;g.font='bold '+h+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x,y,W)
 }
 const names=['MANHATTAN','NEW YORK','BROOKLYN','MIDTOWN','FLATIRON','THE  BRIDGE','CHELSEA','SOHO','UNION  SQ.','CENTRAL  PARK','BROADWAY','THE  VILLAGE']
 for(let j=0;j<4;j++){
    const i=row*4+j,rand=k.rng(743836+i)
    g.save();g.translate(j*256,row*300)
    rect(0,0,256,300,cream)
    rect(7,7,242,286,paper[i%6])
    g.save();g.beginPath();g.rect(17,17,222,222);g.clip()
    rect(16,16,224,224,sky[i])
    disk(78+103*rand(),67+63*rand(),33+29*rand(),[cream,warm,'#d57248'][i%3])
    if(i===0||i===3){
       for(let layer=0;layer<3;layer++){
          const paint=layer===0?'#5d8187':layer===1?blue:ink
          let X=10
          while(X<240){
             const w=8+rand()*25,H=145-24*layer-rand()*88
             rect(X,214-H,w,H+12,paint)
             rect(X+w*.29,211-H,w*.46,5,paint)
             if(rand()<.35)rect(X+w*.51,193-H,1,21,paint)
             for(let y=219-H;y<211;y+=7)for(let x=X+2;x<X+w-2;x+=6){
                if(rand()<.4)rect(x,y,2.4,3.7,rand()<.79?'#edc071':'#4e7780')
             }
             X+=w+rand()*4
          }
       }
       const x=69+73*rand()
       rect(x-14,81,28,134,ink);rect(x-9,64,18,24,ink);rect(x-5,48,10,21,ink)
       rect(x-1,24,2,31,ink)
       for(let n=-2;n<3;n++)rect(x+n*5,87,2,103,n<0?'#7a817d':'#d49548')
       rect(16,216,224,25,'#486873')
       for(let m=0;m<103;m++)rect(rand()*235,217+rand()*21,17*rand(),1.3,m%3?warm:blue)
    }else if(i===1){
       // A mustard cab at dusk, edge to edge above a broken centre line.
       for(let n=0;n<22;n++){
          const H=24+rand()*69
          rect(11*n,132-H,10,H,blue)
          for(let r=7;r<H;r+=7)rect(3+11*n,124-r,4,4,n%2?cream:warm)
       }
       rect(10,135,232,108,ink)
       for(let j=0;j<4;j++)rect(j*67,216,46,5,'#c8b49a')
       for(let t of [69,183]){
          disk(t,181,24,'#080e16');disk(t,181,15,'#9a9685');disk(t,181,5,ink)
       }
       for(let t of [100,155])line(t,114,t===100?67:187,151,11,'#d9842a')
       rect(95,102,67,14,'#fbb841');rect(109,95,35,11,ink)
       rect(89,144,83,49,'#dda231')
       rect(29,148,198,26,'#ffb536')
       rect(38,145,174,12,'#fac246')
       line(121,112,121,146,5,'#daa321')
       rect(10,180,232,7,ink)
       for(let t of [69,183]){disk(t,181,18,ink);disk(t,181,9,'#b8c2b9')}
       disk(129,159,13,ink);label('T',129,161,19,19,warm,'Arial')
       rect(216,150,9,8,cream);rect(31,149,8,9,'#bc3125')
    }else if(i===10){
       // Gold lights of a theatre marquee.
       for(let j=0;j<6;j++)rect(25+j*37,9,31,225,j%2?'#122133':'#425565')
       rect(39,56,177,102,'#9f3434');rect(51,67,153,79,ink)
       rect(86,149,79,69,'#9f3434');rect(96,153,59,67,ink)
       for(let t of [-1,1]){
          for(let j=0;j<5;j++)for(let h=0;h<8;h++)disk(128+t*(47+j*12),49+h*22,3,warm)
          line(128+t*41,160,128+t*93,234,4,cream)
       }
       for(let j=0;j<11;j++){
          disk(52+j*15,57,3,'#ffc544');disk(52+j*15,154,3,'#ffc544')
       }
       rect(48,76,161,63,cream);label('BROADWAY',128,107,27,149,ink)
       line(126,10,126,50,7,'#c98a29');disk(126,49,16,'#d49d3c')
    }else if(i===7||i===11){
       // Cast-iron storefronts and West Village fire escapes.
       for(let t=0;t<3;t++){
          const x=t*81,X=x+12,H=54+(t%2)*-18
          const paint=i===7?['#416052','#d6bd9a','#748181'][t]:['#7b3530','#ae6c4b','#814c39'][t]
          rect(x,H,81,239-H,paint)
          rect(x,H-9,81,12,ink)
          for(let j=0;j<3;j++){
             rect(X+22*j,H+8,14,86,ink)
             for(let n=0;n<4;n++)rect(X+1+22*j,H+12+n*18,7,12,n%2?'#718181':'#f8c364')
          }
          for(let n=0;n<3;n++){
             const y=H+9+n*35
             rect(x+3,y+24,75,3,ink);rect(x+3,y+27,75,1,cream)
             if(i===11){line(X,y+21,X+55,y+21,2,ink);line(X+2,y-7,X+53,y+24,2,ink)}
          }
          rect(x+11,171,61,47,ink)
          rect(x+15,168,26,41,'#bca56d')
          rect(x+49,175,18,34,blue)
          rect(x+6,161,71,13,t%2?'#ab412f':'#355042')
          if(i===7)for(let n=0;n<4;n++)rect(x+8+n*18,161,7,13,cream)
          else{line(x+36,195,x+48,219,3,ink);line(x+70,195,x+72,219,3,ink)}
       }
       rect(13,218,231,12,ink)
       rect(13,230,231,9,'#a79377')
    }else if(i===2||i===5){
       rect(15,153,228,88,'#639899')
       for(let n=0;n<118;n++)rect(rand()*236,157+rand()*81,22*rand(),.7+rand(),n%3?cream:blue)
       for(let x of [88,157]){
          rect(x-11,53,22,153,ink)
          rect(x-7,53,6,133,'#765b50')
       }
       rect(82,54,76,14,ink)
       rect(76,41,93,9,blue)
       line(-15,199,278,95,10,ink)
       for(let a of [[89,51],[161,52]]){
          for(let x=10;x<269;x+=19)line(...a,x,194-x*.354,.94,ink)
       }
       label('N Y C',124,107,26,39,ink)
    }else if(i===9||i===8){
       rect(0,159,256,92,'#899765')
       for(let n=0;n<15;n++){
          const x=rand()*233,H=95*rand()+57,y=202-rand()*26
          line(x,y,x,y-H,3+rand()*4,'#514028')
          for(let a=0;a<11;a++)disk(x+48*rand()-24,y-H+33*rand(),7+18*rand(),['#314c42','#65804b','#aac252','#dda33a'][a%4])
       }
       if(i===8){
          rect(70,139,121,17,ink)
          for(let x of [77,184])rect(x,148,7,69,ink)
          g.fillStyle=blue;g.beginPath();g.arc(130,139,56,pi,pi*2);g.fill()
          label('Union Square',131,148,15,102,cream,'Arial')
       }
       for(let n=0;n<22;n++)rect(75+rand()*83,195+rand()*45,12+rand()*14,3,cream)
    }else{
       const x=i===4?129:81
       for(let t of [-1,1]){
          const color=t>0?'#974e3a':blue
          g.beginPath();g.moveTo(x,38);g.lineTo(x+t*125,87);g.lineTo(x+t*125,253);g.lineTo(x,245);g.fillStyle=color;g.fill()
          for(let h=0;h<14;h++)for(let n=0;n<7;n++){
             const u=x+t*(n*18+9),v=63+h*13+n*6.4*(1-h/16)
             rect(u-4,v,9,9,n%2?ink:'#5c7473')
             rect(u-3,v,3,7,h%3?warm:cream)
          }
          for(let n=0;n<4;n++)line(x,42+5*n,x+t*115,86+5*n,2,cream)
       }
       rect(x-5,35,10,213,'#f4c98d')
       for(let h=0;h<14;h++)rect(x-2,61+h*13,4,9,blue)
    }
    g.restore()
    label(names[i],128,263,28,209,ink)
    label('N E W    Y O R K',128,284,8,150,ink,'Arial')
    g.restore()
 }
 if(row===2){
   rect(0,900,1024,124,ink)
   label('P R I N T S',211,960,62,383,cream)
   rect(427,903,411,118,'#efd6a1')
   label('S K E T C H E S',632,958,57,381,ink)
   for(let i=0;i<3;i++){
      rect(844+60*i,901,59,122,i===2?'#eab34a':cream)
      g.save();g.translate(874+60*i,962);g.rotate(-pi*.5)
      label(['$ 15','$ 20','$ 35'][i],0,0,46,109,ink,'Arial')
      g.restore()
   }
 }
}
function paints(k){
 if(cache.has(k.shared))return cache.get(k.shared)
 const T=k.T,r=k.rng(141720),tex=(n,draw)=>typeof document==='undefined'?null:k.tex(n,n,draw)
 const pavers=window.MadisonPaving?null:tex(512,c=>{
  c.fillStyle='#888581';c.fillRect(0,0,512,512)
  for(let y=0;y<16;y++)for(let x=-1;x<8;x++){
   let v=165+(r()-.5)*27|0
   c.fillStyle='rgb('+v+','+(v-5)+','+(v-11)+')';c.fillRect(64*x+32*(y%2),y*32,63,31)
  }
  for(let j=0;j<7500;j++){
   c.fillStyle=r()<.5?'#453b2a24':'#f4f3db27';c.fillRect(512*r(),512*r(),1.98,1.4)
  }
 })
 const lawn=window.MadisonPaving?null:tex(512,c=>{
  c.fillStyle='#78894b';c.fillRect(0,0,512,512)
  for(let j=0;j<1300;j++){
   let x=r()*512,y=r()*512,d=r()*81
   c.fillStyle=r()<.5?'#c3a64a11':'#263b1c13'
   c.beginPath();c.ellipse(x,y,d*.856,d*.5,.37,0,pi*2);c.fill()
  }
  for(let j=0;j<9000;j++){
   c.fillStyle=r()<.5?'#2935176b':'#cfca754d'
   c.fillRect(512*r(),512*r(),.8+r()*2,.9+r()*3)
  }
 })
 const ink=tex(1024,c=>{
  c.textAlign='center';c.textBaseline='middle'
  function text(s,x,y,size,width,color,font='Arial'){
   c.fillStyle=color;c.font='bold '+size+'px '+font;c.fillText(s,x,y,width)
  }
  const lines=['Union Square','Union Square Park','UNION SQUARE','GREENMARKET','PAVILION','WASHINGTON','LINCOLN','LAFAYETTE','GANDHI','INDEPENDENCE','UNION SQUARE PARK','ORCHARD   •   CIDER','LOCAL HONEY','FRESH BREAD','NEW YORK STATE','14 St – Union Sq']
  for(let i=0;i<16;i++){
   let x=i%2*512,y=(i>>1)*128
   c.fillStyle=i===0||i===15?'#101315':i===1||i===3||i>=10?'#193e31':'#3b433d'
   c.fillRect(x,y,512,128)
   if(i===2||i===10){
    c.fillStyle='#122623';c.fillRect(x,y,512,128)
    c.fillStyle='#385149';c.fillRect(x,y+4,512,5)
    c.fillStyle='#081311';c.fillRect(x,y+112,512,16)
    text(i===2?'Union Square':'Subway',x+256,y+66,91,410,'#fbfaf5')
   }else if(i===0||i===15){
    c.fillStyle='#f7f7f7';c.fillRect(x+10,y+6,491,4)
    text(i===0?'14 Street – Union Sq':'Union Square',x+256,y+39,46,470,'#f3f2ee')
    ;[...'NQRWL456'].forEach((l,j)=>{
     let at=x+56+j*57
     c.fillStyle=j<4?'#f3e8bf':'#25525b';c.fillRect(at-22,y+72,44,44)
     text(l,at,y+95,34,41,j<4?'#101414':'#fff')
    })
   }else if(i>=5&&i<=8){
    c.fillStyle=i===8?'#303b35':'#aea99f';c.fillRect(x,y,512,128)
    const words=[['TO THE CITY OF NEW YORK','FRANCE','IN REMEMBRANCE OF SYMPATHY','IN TIMES OF TRIAL','1870–1871'],
      ['WITH MALICE TOWARD NONE','WITH CHARITY FOR ALL'],['L A F A Y E T T E'],
      ['G A N D H I','OCTOBER 2, 1869 – JANUARY 30, 1948']][i-5]
    words.forEach((s,j)=>{
      const q=64+(j-(words.length-1)*.5)*Math.min(56,115/words.length)
      const h=i===7?54:i===5?20:i===8&&j?22:37
      text(s,x+257,y+q+1,h,447,i===8?'#13191a':'#d9d1bc','Georgia')
      text(s,x+256,y+q,h,447,i===8?'#cfb98b':'#5c5447','Georgia')
    })
   }else{
    c.strokeStyle='#d2ba86';c.lineWidth=3;c.strokeRect(x+8,y+9,496,110)
    text(lines[i],x+256,y+66,i===1||i>9?48:57,463,i>9||i===3?'#f8f2d8':'#dcc697','Georgia')
   }
  }
 })
 for(let t of [lawn,pavers])if(t)t.wrapS=t.wrapT=T.RepeatWrapping
 const district=tex(512,stationChart)
 const obj={
  chart:new T.MeshStandardMaterial({map:district,roughness:.58,emissiveMap:district,emissive:0x35312a}),
  bulb:new T.MeshStandardMaterial({color:0xfffcdf,roughness:.536,emissive:0xffecc2,emissiveIntensity:.82}),
  stairs:subwayFloor(T),
  flag:new T.MeshStandardMaterial({map:pavers,color:pavers?0xffffff:0xaca59e,roughness:.92}),
  grass:new T.MeshStandardMaterial({map:lawn,color:lawn?0xeaf3de:0x828c51}),
  sign:new T.MeshStandardMaterial({map:ink,color:0xffffff,roughness:.66,emissiveMap:ink,emissive:0x535353}),
  glass:new T.MeshStandardMaterial({color:0xa3bdbe,transparent:true,opacity:.764,side:T.DoubleSide,
     roughness:.287,metalness:.123,emissive:0x273736,emissiveIntensity:.497,depthWrite:false})
 }
 cache.set(k.shared,obj);return obj
}
function model(k,lod){
 const near=lod===0,far=lod===2,T=k.T,{box:B,rod:R,group:G,plane:P}=k,r=k.rng(142817)
 const M=new T.Matrix4(),plane=new T.PlaneGeometry(),m=far?{}:paints(k)
 const low=new T.SphereGeometry(1,7,5),bud=new T.IcosahedronGeometry(1,0),fruit=new T.OctahedronGeometry(1)
 const ball=(x,y,z,w,h,d,c,geo=low)=>k.add(geo,c,M.makeScale(w,h,d).setPosition(x,y,z))
 const rod=(x,y,z,u,v,w,width,c,n=6)=>R(x,y,z,u,v,w,width,c,n)
 function slab(points,y,mat,scale=1){
  let g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/scale,uv.getY(i)/scale)
  g.rotateX(-pi/2).translate(0,y,0);k.add(g,mat)
 }
 function panel(points,c){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(points.length===4?[0,1,2,2,3,0]:[0,1,2]);g.computeVertexNormals();k.add(g,c)
 }
 function label(i,x,y,z,w,h,a=0){
  if(!near)return
  let u=i%2*.5,v=1-(i>>1)*.125,uv=plane.attributes.uv
  uv.setXY(0,u,v);uv.setXY(1,u+.5,v);uv.setXY(2,u,v-.125);uv.setXY(3,u+.5,v-.125)
  G(x,y,z,a,()=>k.add(plane,m.sign,M.makeScale(w,h,1)))
 }
 function round(x,z,y,h,radius,c,n=18){rod(x,y,z,x,y+h,z,radius,c,n)}
 function beam(a,b,y,w,h,c){
  B((a[0]+b[0])*.5,y,(a[1]+b[1])*.5,hypot(a[0]-b[0],a[1]-b[1])+.021,h,w,c,atan2(a[1]-b[1],b[0]-a[0]))
 }
 // Mitred stone facing. Each width is measured normal to the bed. Adjacent
 // sections share the exact corner line, including on the chamfered arris.
 function facing(path,profile,closed=true){
   const p=[],uv=[],idx=[],n=path.length,dirs=[],joins=[]
   let limit=closed?n:n-1,run=0
   for(let i=0;i<limit;i++){
     const [a,b]=path[i],[x,z]=path[(i+1)%n],d=hypot(x-a,z-b)
     dirs.push([(z-b)/d,(a-x)/d,d])
   }
   for(let i=0;i<n;i++){
     const [x,z]=dirs[!closed&&!i?0:(i+limit-1)%limit],[u,v]=dirs[min(i,limit-1)]
     const scale=1/max(.57,1+x*u+z*v)
     joins.push([(x+u)*scale,(z+v)*scale])
   }
   function corner(i,[d,h],u,v){
     p.push(path[i][0]+d*joins[i][0],h,path[i][1]+d*joins[i][1])
     uv.push(u,v)
   }
   for(let i=0;i<limit;i++){
     const j=(i+1)%n,len=dirs[i][2],end=run+max(1,Math.round(len/1.33))
     let depth=0
     for(let k=1;k<profile.length;k++){
       const a=profile[k-1],b=profile[k],next=depth+hypot(b[0]-a[0],b[1]-a[1]),o=p.length/3
       corner(i,a,run,depth);corner(j,a,end,depth);corner(j,b,end,next);corner(i,b,run,next)
       idx.push(o,o+1,o+2,o,o+2,o+3);depth=next
     }
     run=end
   }
   if(!closed)for(const i of [0,n-1]){
     let o=p.length/3
     for(let j=0;j<profile.length;j++){
       const d=profile[j];corner(i,d,.5+d[0],d[1])
       if(j>1)i?idx.push(o,o+j,o+j-1):idx.push(o,o+j-1,o+j)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   k.add(g,window.MadisonPaving?.coping?.(k)||stone)
   g.dispose()
 }
 function coping(path,width,h,closed=true){
   const d=width*.5
   facing(path,[[-d,.014],[-d,h-.014],[.014-d,h],[d-.014,h],[d,h-.014],[d,.014]],closed)
 }
 // Cross-braced Parks rail with closely spaced cast posts. Keep the fine
 // tie bars on the near model and pin both ends of each panel to its posts.
 function rail(a,b,gardenRail=false){
    const dx=b[0]-a[0],dz=b[1]-a[1],dist=hypot(dx,dz)
    if(dist<.24)return
    const count=Math.ceil(dist/(gardenRail?1.74:2.61)),top=gardenRail?.834:.751
    beam(a,b,top,.038,.039,iron)
    beam(a,b,.234,.024,.033,dark)
    if(gardenRail)beam(a,b,.453,.021,.023,iron)
    for(let j=0;j<count;j++){
      const x=a[0]+dx*j/count,z=a[1]+dz*j/count,X=x+dx/count,Z=z+dz/count
      B(x,top*.5+.108,z,.056,top-.042,.056,dark)
      B(x,top+.029,z,.082,.058,.082,iron)
      if(gardenRail){
        ball(x,top+.106,z,.054,.058,.054,iron,bud)
        B(x,.217,z,.082,.113,.082,iron)
      }
      // Round-bar braces. Inset slightly so the two rods pass one another.
      if(dist/count>.45){
        const u=.009*dz/dist,v=-.009*dx/dist
        rod(x+u,.252,z+v,X+u,top-.025,Z+v,.0117,iron,3)
        rod(x-u,top-.025,z-v,X-u,.252,Z-v,.0117,dark,3)
      }
    }
 }
 function washingtonGarden(turf){
   slab(garden,.118,turf,10.1)
   coping(garden,.179,.141)
   if(near)for(let i=0;i<72;i+=3)rail(garden[i],garden[(i+3)%72],true)
   const at=[196,...piers,344]
   for(let i=1;i<at.length;i++){
     // Seat panels end inside the masonry piers. Local front faces inward.
     const a=at[i-1]+(i===1?0:1.86),b=at[i]-(i===at.length-1?0:1.86)
     const n=Math.ceil((b-a)/7.8),line=Array.from({length:n+1},(_,j)=>polar(8.44,a+(b-a)*j/n))
     coping(line,.548,.492,false)
     if(near)for(let j=1;j<n;j++){
       const deg=a+(b-a)*j/n,[x,z]=polar(8.216,deg)
       B(x,.496,z,.129,.023,.044,slate,-deg*pi/180)
     }
   }
   for(let theta of piers){
      const [x,z]=polar(8.44,theta)
      G(x,0,z,-theta*pi/180,()=>{
        B(0,.368,0,.651,.696,.651,stone)
        B(0,.759,0,.701,.106,.701,buff)
        B(0,.689,0,.683,.047,.683,grey)
      })
   }
 }
 // Plantings at the transverse walks, perimeter and Washington garden.
 // https://www.unionsquarenyc.org/s/USP_2021_Annual_Report_VF.pdf#page=16
 // https://commons.wikimedia.org/wiki/File:Henry_Kirke_Brown_George_Washington_statue_by_David_Shankbone.jpg
 function vegetation(){
  if(!window.CityBotanical)return
  const layer=window.CityBotanical(k,{name:'Union Square',seed:23194})
  const rnd=k.rng(17851),tau=pi*2
  const summer=[0xf1ac32,0xf8cb5e,0xfad598,0xffecd6,0xce4d51,0xe8969d,0xae698c,0xe16f42]
  // Resolve stalks and blades as walkers reach a bed. Keep the fitted
  // rosettes, flower colour and shaded broad leaves through the park.
  const detail=k.rng(3031)
  const set=(kind,x,z,w,h,col,y=.108)=>layer.add(kind,x,y,z,w,h,col,
    {phase:(y===.118?-4.25:-6.52)+3.2*detail()})
  // The square pedestal leaves a wider planting pocket on the sides.
  // Back the low, continuous edge with taller, irregular dark foliage.
  for(let j=0;j<6;j++){
   const d=5.091-.533*j,n=Math.ceil(d*tau/[.48,.46,.61,.71,.69,.58][j])
   for(let i=0;i<n;i++){
    const a=tau*(i+.32*j+.18*rnd())/n,rad=d+.087*(rnd()-.5)
    const u=rad*cos(a),v=rad*sin(a),x=u-.3,z=v+64.6
    if(abs(u)<1.806&&abs(v)<2.89)continue
    const fold=sin(5*a+sin(7*a)+.42*j),swath=Math.floor(12*a/tau+j/3)%8
    if(j===0)set('laurel',x,z,.627,.512+.093*rnd(),0,.118)
    else if(j===1||j===2&&fold<-.15){
      const color=summer[swath]||0xe0b66a
      set('annual',x,z,.569+.07*rnd(),.475+.113*rnd()+.098*j,color,.118)
    }else if(fold>.54&&j<4)set('perennial',x,z,.762,.756+.144*rnd(),swath%2?0xbca5d3:0xeadfa2,.118)
    else set('laurel',x,z,.97+.096*rnd(),.797+.194*fold+.21*rnd(),0,.118)
   }
  }
  // Do not place plants beneath bench slats, through service kiosks,
  // against ironwork, or on trunks, even at polygon turns.
  const clear=[]
  for(const [x,z,a] of benches)
    clear.push([x,z,1.29*abs(cos(a))+.434*abs(sin(a)),1.29*abs(sin(a))+.434*abs(cos(a))])
  for(const [x,z] of aisleLamps)clear.push([x,z,.238,.238])
  for(const [x,z,d] of surveyed)clear.push([x,z,d*.013+.084,d*.013+.084])
  clear.push([-45.25,-28.18,3.53,3.53],[35.24,54.6,4.75,4.75],[40.63,41.82,2.45,2.45])
  const placed=new Map()
  function free(p,x,z,w){
    if(!inPoly(p,x,z)||hypot(x+.3,z-64.6)<9.12+.55*w)return false
    const half=w*.55,d2=(half+.157)**2
    for(let i=0;i<clear.length;i++){
      const ob=clear[i]
      if(abs(x-ob[0])<ob[2]+half&&abs(z-ob[1])<ob[3]+half)return false
    }
    for(let j=0;j<p.length;j++){
      const a=p[j],b=p[(j+1)%p.length],u=a[0],v=a[1],dx=b[0]-u,dz=b[1]-v
      if(abs(x-u)>1+abs(dx)||abs(z-v)>1+abs(dz))continue
      const t=max(0,min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
      if((u+t*dx-x)**2+(v+t*dz-z)**2<d2)return false
    }
    const key=Math.floor(x)*512+Math.floor(z)
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const near=placed.get(key+dx*512+dz)
      if(near)for(const [u,v,s] of near)if((u-x)**2+(v-z)**2<(.287*(s+w))**2)return false
    }
    if(!placed.has(key))placed.set(key,[])
    placed.get(key).push([x,z,w])
    return true
  }
  for(const [idx,p] of beds.entries()){
    // Retain the centre lawn's open turf. Limit the sunny annual drifts
    // to transverse paths and the inside of the southern crescent.
    const edge=idx!==1&&idx!==4
    for(let j=0;j<p.length;j++){
      const [u,v]=p[j],[a,b]=p[(j+1)%p.length],length=hypot(a-u,b-v)
      if(length<.1)continue
      let nx=(v-b)/length,nz=(a-u)/length
      if(!inPoly(p,(a+u)*.5+.02*nx,(b+v)*.5+.02*nz)){nx=-nx;nz=-nz}
      const n=Math.ceil(length/(edge ? .913 : .605))
      for(let i=0;i<n;i++){
        const q=(i+.4+.19*rnd())/n,X=u+(a-u)*q,Z=v+(b-v)*q
        const transverse=abs(Z-33.1)<1.4||abs(Z-37)<1.5
        const court=idx===4&&Z>52&&hypot(X+.3,Z-64.6)<9.13
        const phase=.587*X+.352*Z+.816*sin(X+.216*Z)
        if(!edge&&!transverse&&!court&&Z> -37)continue
        if(edge&&sin(phase)<-.44&&!transverse)continue
        const drift=Math.floor(11.5+3.5*sin(.51*phase))%8
        for(let row=0;row<2;row++){
          const spacing=(court?1.21:edge?.921:.644)+row*(edge?.71:.481)+.128*(rnd()-.5)
          const x=X+nx*spacing,z=Z+nz*spacing
          if(row&&edge&&sin(phase*.62)<.15)continue
          const w=edge?(row?1.242:.89)+rnd()*.213:.59+.13*rnd()
          if(!free(p,x,z,w))continue
          if(court||transverse||!edge){
            const upright=row&&sin(phase)>.29
            set(upright?'perennial':'annual',x,z,w,(upright?.695:.46)+.152*rnd(),summer[drift])
          }else if(row&&sin(phase)>.44)set('hydrangea',x,z,w,.839+.255*rnd(),drift>3?0xebe1be:0xf0cbcd)
          else if(!row&&sin(phase*.5)>.54)set('grass',x,z,w,.445+.266*rnd(),0xe7ca84)
          else set('laurel',x,z,w,(row?.917:.682)+.24*sin(.55*phase)+rnd()*.188,0)
        }
      }
    }
  }
  // Short daylily-like leaves and low mixed shrubs surround the
  // memorial. Keep a view to the staff and bronze from its west face.
  const soil=cache.get(k.shared)
  if(!soil.bark){
    const map=k.tex(128,128,c=>{
      const f=k.rng(1173)
      c.fillStyle='#46372a';c.fillRect(0,0,128,128)
      for(let j=0;j<1700;j++){
        c.fillStyle=['#8f7560','#35281b','#675343','#54331a','#251e15'][j%5]
        c.save();c.translate(f()*128,f()*128);c.rotate(f()*pi)
        c.fillRect(-1,-.5,1+f()*5,.67+f()*1.24);c.restore()
      }
    })
    map.wrapS=map.wrapT=T.RepeatWrapping
    soil.bark=new T.MeshStandardMaterial({map,roughness:1})
  }
  slab(gandhiBed,.078,soil.bark,1.68)
  coping(gandhiBed,.112,.093)
  clear.push([-55.5,72.9,.56,.548],[-56.8,77.29,.24,.24],[-52.35,78.71,.26,.26])
  for(let u=0;u<14;u++)for(let v=0;v<21;v++){
    const x=-57.96+.498*u+.23*rnd(),z=70.07+.479*v+.256*rnd()
    const taller=x> -54.24||z>75.36
    const w=taller?.941:.647
    if(!free(gandhiBed,x,z,w))continue
    const kind=taller?'laurel':sin(u*1.07-v*.318)>.45?'perennial':'grass'
    set(kind,x,z,w,(taller?.731:.372)+rnd()*(taller?.592:.392),u>10?0xbe8487:0xfad79b,.078)
  }
  for(const [x,z] of westWells){
    const w=.588,ring=[[x-w,z-w],[x+w,z-w],[x+w,z+w],[x-w,z+w]]
    slab(ring,.049,soil.bark,1.13)
    for(let j=0;j<4;j++)beam(ring[j],ring[(j+1)%4],.052,.082,.06,stone)
    for(let j=0;j<6;j++){
      const a=j*pi/3+.1*rnd()
      if(rnd()>.684)set('grass',x+.339*cos(a),z+.344*sin(a),.26,.148+.121*rnd(),0xb6985b,.049)
    }
  }
  layer.flush()
 }
 function grounds(){
  const paving=window.MadisonPaving
  slab(park,.032,paving?.union?.(k,[park,...beds,garden,gandhiBed])||m.flag,7.3)
  // Close the exposed thickness to the gutter at the survey cut. Let the
  // existing roadway, sidewalk and lowered ramp geometry bury the bottom.
  // The long eastern frontage already has city-built curbs and ramps.
  // Preserve the exposed tactile strips at the actual crossing mouths.
  facing([...park.slice(7),park[0],park[1],park[2]],[[0,.032],[.009,.023],[.009,-.207]],false)
  const turf=paving?.turf?.(k)||m.grass
  // West entry, north market and southern station court share one pedestrian surface.
  for(let [i,p] of beds.entries()){
   const row=function parkBed(){
   slab(p,.108,turf,10.1)
   coping(p,.174,.143)
   if(near)for(let j=0;j<p.length;j++){
    if(i===4&&j>=11&&j<45)continue // stone seatwall replaces rail here
    rail(p[j],p[(j+1)%p.length])
   }
   }
   if(k.phases)k.phases(row)
   else row()
  }
  if(k.phases){
   k.phases(function unionSeats(){washingtonGarden(turf)})
   if(near)k.phases(vegetation)
  }else{
   washingtonGarden(turf)
   if(near)vegetation()
  }
 }

 // Curved dark fascia, two tiers of ribs, pale translucent lights and
 // the small cap above each kiosk. The two west stairways are narrower.
 // Reference: Union Square Partnership vision plan, p. 76, and the
 // 1996 National Register photograph from the southeast corner.
 function stationRoof(s,w,d){
   const R=4.91*s,H=3.061,N=32,cut=k.section
   const bright=0x386158,edge=0x204339,trim=0x53786a
   const profile=[[R-.086,H+.394],[R*.853,H+.908],[R*.671,H+1.312],[R*.463,H+1.626],[R*.256,H+1.811],[R*.113,H+1.851]]
   const shape=rows=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),N)
   k.add(shape(profile),m.glass)
   k.add(shape([[R-.083,H+.407],[R+.035,H+.389],[R+.041,H+.458],[R-.045,H+.466],[R-.188,H+.44]]),bright)
   k.add(shape([[R-.111,H-.134],[R+.061,H-.114],[R+.06,H-.056],[R+.016,H+.006],[R-.061,H+.013]]),edge)
   k.add(shape([[R-.221,H+.42],[R-.225,H-.095],[R-.08,H-.098]]),pine)
   const band=new T.PlaneGeometry(),p=band.attributes.position,uv=band.attributes.uv
   function segment(a,b,Y,Z,tile,u,v){
      for(let i=0;i<4;i++){
         const a0=i%2?b:a
         p.setXYZ(i,R*sin(a0),i<2?Z:Y,R*cos(a0))
         uv.setXY(i,.5*(i%2?v:u),1.-((tile>>1)+(i<2?.004:.996))*.125)
      }
      band.computeVertexNormals()
      k.add(band,m.sign)
   }
   for(let i=0;i<8;i++){
     const a=i*pi*.25-pi*.125,inc=pi*2/N
     for(let j=0;j<4;j++)
        segment(a+j*inc,a+(j+1)*inc,H-.009,H+.411,i%2?10:2,j*.25,(j+1)*.25)
     G(0,0,0,a,()=>{
        cut(0,H+.197,R,.069,.463,.076,trim,19)
        cut(0,H-.111,R-.167,.077,.118,.381,pine,27)
        cut(0,H-.139,R+.032,.091,.072,.037,bright,63)
     })
   }
   band.dispose()
   const hub=.508*s,Y=H+.364
   round(0,0,Y+1.424,.129,hub+.077,edge,16)
   round(0,0,Y+1.541,.214,hub-.043,bright,16)
   round(0,0,Y+1.711,.054,hub+.036,pine,16)
   k.add(new T.ConeGeometry(hub+.023,.227,16).translate(0,Y+1.876,0),trim)
   round(0,0,Y+1.926,.179,.058,edge,8)
   ball(0,Y+2.099,0,.063,.088,.063,gold)
   for(let i=0;i<16;i++){
      const a=pi*i*.125
      G(0,0,0,a,()=>{
        for(let j=1;j<profile.length;j++){
           const [r0,y0]=profile[j-1],[r1,y1]=profile[j]
           const l=hypot(r1-r0,y1-y0),angle=atan2(y1-y0,r0-r1)
           B(0,(y0+y1)*.5,(r0+r1)*.5,i%2?.052:.078,.122,l+.028,i%2?bright:edge,0,angle)
        }
        if(!k.eco)cut(0,Y+1.62,hub-.046,.069,.156,.063,pine,19)
        if(i%2)return
        B(0,H+.194,R-.143,.129,.438,.174,edge)
        B(0,H+.171,R-.696,.089,.081,1.181,edge,0,.374)
        B(0,H-.075,R-.277,.172,.117,.18,m.bulb)
      })
   }
   // The rectangular inner girder carries the round eaves. Keep the lintel
   // above the route panel so the centre rail is visible from the street.
   for(let t of [-1,1]){
     cut(0,H-.006,t*(d-.113),w*2,.159,.172,edge,60)
     cut(t*(w-.055),H-.003,0,.146,.151,d*2-.182,edge,63)
     cut(0,H-.155,t*(d-.289),w*.937,.068,.074,m.bulb,27)
     for(let j of [-1,1]){
       const a=t*(w-.055),b=j*(d-.114)
       const length=hypot(a,b),u=a/length*(R-.183),v=b/length*(R-.183)
       rod(a,2.461,b,u,H+.058,v,.051,pine,5)
       rod(a,H+.048,b,u,H+.083,v,.076,edge,6)
       if(!k.eco)rod(a,2.531,b,a*.853,H-.079,b*.845,.033,trim,5)
     }
   }
 }
 function chart(x,y,z,W,H,a=0,kind=0){
    const q=[[7,6,292,499],[314,8,189,221],[314,236,189,175],[317,428,181,69]][kind]
    const [X,Y,U,V]=q,uv=plane.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(X+2+(i%2)*(U-4))/512,1.-(Y+2+(i>=2?V-4:0))/512)
    G(x,y,z,a,()=>k.add(plane,m.chart,M.makeScale(W,H,1)))
 }
 function subway(x,z,yaw,s=1,id=0){
  G(x,0,z,yaw,()=>{
   const w=2.82*s,d=2.38*s,cut=k.section,steel=0x9da7a4,green=0x21483d,black=0x121619
   const small=s<.92,bay=2*(d-.071),edge=.075
   // No horizontal deck through the stairs. Only this open rectangle
   // projects below grade. Its y coordinate sits clear of the park paving.
   const steps=new T.PlaneGeometry(2*(w-.012),bay)
   steps.rotateX(-pi*.5).translate(0,edge,0)
   for(let j=0;j<4;j++)steps.attributes.uv.setX(j,steps.attributes.uv.getX(j)+id*2)
   k.add(steps,m.stairs)
   steps.dispose()
   cut(0,.056,d-.031,w*2,.058,.081,iron,23)
   cut(0,.069,d+.174,w*2,.056,.325,0xdda938,23)
   cut(0,.063,d+.352,w*2,.052,.048,grey,23)
   // Tactile plate with recessed transverse grooves.
   for(let j=0;j<5;j++)cut(0,.097,d+.062+.058*j,w*1.954,.01,.017,0xa8782e,4)
   for(let j=-3;j<=3;j++)cut(j*w*.249,.098,d+.181,.012,.012,.303,0x94703b,4)
   const angle=.158*Math.floor(bay/.302)/bay
   for(let a of [-1,0,1]){
      const u=a*(w-.193)
      const span=.881/angle
      rod(u,.956,bay*.5,u,edge,bay*.5-span,.034,steel)
      rod(u,.077,d+.094,u,.912,d+.094,.037,steel)
      rod(u,.912,d+.094,u,.956,bay*.5,.034,steel)
      rod(u,.08,d-.91,u,.927-angle*.91,d-.91,.026,steel,6)
      round(u,d+.094,.093,.043,.079,iron,8)
   }
   // Low cut-stone guard walls. Walkable paving remains continuous
   // outside the existing four collision polygons.
   for(let t of [-1,1]){
     const u=t*(w+.039)
     cut(u,.429,0,.189,.784,2*d-.038,0x968d80,63)
     cut(u,.113,0,.235,.164,2*d-.01,0x655e55,63)
     cut(u,.833,0,.223,.082,2*d-.018,stone,63)
     cut(u,.897,0,.24,.073,2*d+.004,0xaba395,63)
     cut(u,1.236,0,.059,.073,2*d-.083,pine,63)
     const n=small?10:15
     for(let j=1;j<n;j++)cut(u,1.071,d*(2*j/n-1),.035,.302,.036,j%4?green:pine,51)
     for(let n=-1;n<=1;n++)cut(u+t*.098,.489,n*d*.5,.014,.556,.013,0x716a60,3)
     cut(t*(w-.097),1.034,-.056,.042,.077,2*d-.264,steel,63)
     for(let v of [-1,1]){
        const a=t*(w-.055),b=v*(d-.114)
        B(a,1.558,b,.203,2.984,.198,pine)
        B(a,.367,b,.283,.659,.284,dark)
        B(a,.705,b,.296,.137,.297,green)
        B(a,1.238,b,.257,.129,.251,green)
        B(a,2.788,b,.251,.384,.23,green)
        B(a,2.974,b,.375,.124,.366,pine)
        if(k.eco)continue
        for(let i of [-1,1]){
           cut(a+t*.104,1.981,b+.063*i,.019,1.35,.036,patina,19)
           cut(a+.063*i,1.982,b+v*.099,.036,1.36,.022,patina,51)
        }
        B(a,2.628,b,.258,.054,.249,patina)
     }
   }
   cut(0,.598,-d+.031,w*2-.051,1.132,.152,0x716c64,63)
   cut(0,1.177,-d+.031,w*2-.041,.107,.197,stone,63)
   for(let t of [-1,1]){
      const width=min(3.174,w*1.498)
      cut(0,2.621,t*(d-.073),2*w-.121,.657,.144,green,63)
      cut(0,2.611,t*(d+.009),width+.038,.722,.043,black,63)
      label(t>0?0:15,0,2.607,t*(d+.038),width,.701,t>0?0:pi)
      cut(0,2.251,t*(d+.006),width+.092,.047,.097,dark,63)
      if(!small){
        cut(-2.346,2.629,t*(d+.01),.501,.49,.091,black,63)
        chart(-2.346,2.629,t*(d+.062),.471,.432,t>0?0:pi,2)
      }
      // Glazed notice case attached to the upper rail. Put it on the
      // outward face, leaving the interior side of the rail clear.
      cut(t*(w+.07),1.527,-d*.488,.129,1.218,.796,pine,63)
      cut(t*(w+.115),1.527,-d*.488,.065,1.173,.714,black,63)
      chart(t*(w+.154),1.523,-d*.488,.659,1.121,t*pi/2)
      chart(t*(w-.018),1.621,-d*.488,.597,.698,-t*pi/2,1)
      cut(t*(w+.115),2.164,-d*.488,.171,.074,.827,patina,63)
   }
   chart(0,.699,-d-.058,.928,.346,pi,3)
   chart(w-.052,1.757,d-.001,.261,.328,0,1)
   if(s>.8)k.night?.light(0,2.298,0,0xcfdca5,2.555,'street')
   stationRoof(s,w,d)
  })
 }
 function sidewalkChess(){
   if(!m.board){
      const map=typeof document==='undefined'?null:k.tex(512,1024,foldingBoards,true)
      if(map)map.anisotropy=4
      m.board=new T.MeshStandardMaterial({map,roughness:.71,emissiveMap:map,emissive:0x3b3228})
      m.board.name='Union Square • sidewalk chess'
   }
   const cut=k.section,oil=0x181d20,milk=0xd3cbaf,cream=0xf0dfbf
   const steel=0x6b6f6e,red=0xb53123,rubber=0x202224
   const men={}
   const axes=[-1,1]
   function board(i,x,y,z,w,h,flat=false,back=false){
      const [left,top,W,H]=i<4?[i%2*256,i>>1?256:0,256,256]:[0,i===4?512:768,512,256]
      const uv=plane.attributes.uv
      for(let t=0;t<4;t++)uv.setXY(t,(left+2+t%2*(W-4))/512,1-(top+2+(t>1?H-4:0))/1024)
      if(flat)M.makeRotationX(-pi/2)
      else M.makeRotationY(back?pi:0)
      k.add(plane,m.board,M.scale(new T.Vector3(w,h,1)).setPosition(x,y,z))
   }
   function chessman(type,x,z){
      const key=type.toLowerCase(),weight=key==='p'?.014:.017
      const color=type===key?0x292624:cream
      const height={p:.042,b:.062,n:.052,r:.054,q:.076,k:.083}[key]
      let g=men[key]
      if(!g){
         const tip=key==='r'?weight*.736:weight*.656
         const rows=[[weight,0],[weight,.009],[.005,height*.604],[tip,height*.788],[tip*.79,height],[0,height+.002]]
         men[key]=g=new T.LatheGeometry(rows.map(([u,v])=>new T.Vector2(u,v)),k.eco?4:6)
      }
      k.add(g,color,M.makeTranslation(x,.772,z))
      if(key==='n')cut(x+(type===key?.006:-.006),.824,z,.023,.012,.015,color,23)
      if(key==='k'){
         B(x,.867,z,.006,.024,.007,color)
         B(x,.872,z,.019,.006,.006,color)
      }
   }
   function foldingChair(u,d,color){
      G(u,0,0,u>0?-pi*.5:pi*.5,()=>{
        B(0,.429,0,.382,.042,.376,color)
        if(d){
          // Open lattice sides and chunky corner bands on the inverted
          // milk case, topped by a small removable seat cushion.
          B(0,.204,0,.372,.403,.366,oil)
          for(let t of axes){
             B(0,.027,t*.184,.405,.054,.029,color)
             B(0,.381,t*.184,.397,.059,.03,color)
             B(t*.19,.205,0,.038,.398,.374,color)
             for(let i=-2;i<=2;i++)B(.064*i,.207,t*.188,.021,.306,.015,color)
             if(!k.eco)for(let j=0;j<4;j++)B(0,.087+j*.076,t*.194,.368,.013,.013,color)
             B(t*.21,.292,0,.026,.081,.209,oil)
          }
          return
        }
        for(let t of axes){
           const x=t*.18
           rod(x,.007,.196,x,.425,-.164,.017,steel,5)
           rod(x,.425,-.164,x,.814,-.218,.016,steel,5)
           rod(t*.197,.007,-.193,t*.197,.423,.155,.015,steel,5)
           cut(x*.947,.395,0,.021,.049,.365,oil,27)
           cut(x,.761,-.211,.048,.055,.046,rubber,31)
        }
        B(0,.726,-.201,.382,.153,.036,color,0,-.145)
        B(0,.801,-.211,.394,.041,.042,color,0,-.145)
      })
   }
   function pair(i,x,z,a,position){
      G(x,.035,z,a,()=>{
        const c=[0x3a4936,0x225381,0x282623,0x654239][i]
        const table=i===2?0x786349:i===1?0xd1c6ad:0x9e8b68
        const top=.755
        B(0,top-.027,0,1.019,.054,.81,table)
        for(let s of axes){
           B(0,.721,.405*s,1.028,.049,.025,steel)
           B(.505*s,.722,0,.021,.052,.784,steel)
           rod(-.339,.013,s*.321,.361,.711,s*.321,.017,oil,5)
           rod(.339,.013,s*.292,-.368,.711,s*.292,.018,steel,5)
           rod(.319*s,.038,-.298,.319*s,.038,.318,.016,oil,5)
           cut(0,.338,s*.321,.046,.046,.103,steel,27)
           foldingChair(.935*s,i===1&&s<0||i===3&&s===1,s<0?c:rubber)
           if(k.frame&&k.parent?.userData){
              const list=k.parent.userData.diners??=[],q=k.frame().elements
              const p=.935*s
              list.push([q[12]+p*q[0],q[14]+p*q[2],atan2(q[8],q[10])-s*pi*.5,q[13],.45,false,0,false,'checkers'])
           }
        }
        const visual=(i===1||i===2)
        if(visual){
           const s=i===1?1:-1
           B(0,.536,.431*s,.698,.298,.019,0x897044)
           board(4,0,.536,.445*s,.683,.286,false,s<0)
        }
        if(i<3){
          const offset=i===1?-.308:.33
          B(0,.808,offset,.245,.102,.092,c)
          board(5,0,.811,offset+.05,.219,.078)
          for(let t of axes)cut(t*.061,.866+.011*t,offset,.052,.042,.061,t<0?red:milk,23)
        }
        if(i!==1){
          const x=i===2?-.228:.225
          round(x,-.322,.755,.171,.035,i%2?red:0x73897e,7)
          round(x,-.322,.929,.023,.017,0xd3e6e2,6)
          if(!k.eco)round(x,-.322,.811,.061,.037,0xccc6ad,7)
        }
        B(0,.761,0,.469,.012,.469,c)
        G(0,0,0,pi/2,()=>{
           board(i,0,.772,0,.457,.457,true)
           let v=0
           for(let row of position.split('/')){
              let u=0
              for(let type of row){
                 if(type>='1'&&type<='8')u+=+type
                 else{chessman(type,(u-3.5)*.0493,(v-3.5)*.0493);u++}
              }
              v++
           }
        })
        // A folded bag beside the chairs and the rolled-up spare mat.
        if(i===1||i===3){
           B(-.031,.157,-.249,.335,.301,.146,i===1?0x865d39:0x213b4f)
           for(let s of axes)rod(s*.09,.303,-.232,0,.386,-.237,.009,cream,4)
           B(-.026,.204,-.326,.192,.089,.012,milk)
        }
      })
   }
   const steps=chessTables.map(([x,z,a,pos],i)=>function chessPair(){pair(i,x,z,a,pos)})
   steps.push(function releaseChess(){for(let geo of Object.values(men))geo.dispose()})
   if(k.phases)k.phases(...steps)
   else for(let step of steps)step()
 }
 function prints(){
   // Stage one row at a time. Only cache the completed sheet. A halted
   // district job must never leave an unpainted stand on the next visit.
   const phases=k.phases||((...steps)=>steps.forEach(step=>step()))
   let editions=m.editions
   if(!editions){
      const map=typeof document==='undefined'?null:k.tex(1024,1024,g=>{
         for(let i=0;i<3;i++)phases(function cityPrints(){paperEditions(g,k,i)})
      },true)
      if(map)map.anisotropy=4
      editions=new T.MeshStandardMaterial({map,roughness:.644,emissive:0x514735,emissiveMap:map})
      editions.name='Union Square • arcade of prints'
      phases(function mountEditions(){m.editions=editions})
   }
   const cut=k.section,paper=0xe8dfc9,umber=0x754733,chalk=0xbda389,raven=0x232426,zinc=0x81837c
   const dyes=[0x9d2d30,0x33333a,0x3b5347,0xa4412d,0x263245]
   const frames=[0x282929,0x976744,0xe6ddc7,0x45352e]
   const dimensions=new T.Vector3()
   function print(i,x,y,z,w,h,a=0){
      const [u,v,U,V]=i<12?[i%4*256,Math.floor(i/4)*300,256,300]:
         i<14?[(i-12)*425,900,418,124]:[844+(i-14)*60,901,59,122]
      const uv=plane.attributes.uv
      for(let j=0;j<4;j++){
         const X=i<14?j%2:j<2?0:1,Y=i<14?(j<2?0:1):1-j%2
         uv.setXY(j,(u+2+(U-4)*X)/1024,1-(v+2+(V-4)*Y)/1024)
      }
      k.add(plane,editions,M.makeRotationX(a).scale(dimensions.set(w,h,1)).setPosition(x,y,z))
   }
   function frame(id,x,y,z,w,h,c,tilt=0){
      B(x,y,z,w,h,.041,c,0,tilt)
      print(id%12,x,y-.026*sin(tilt),z+.026*cos(tilt),w-.037,h-.038,tilt)
   }
   function shade(i,x,z){
      const n=12,r=1.688,y=2.322
      const top=2.956,col=dyes[i],binding=i===0?0xf7bc43:i===4?0xeab84f:paper
      round(x,z,.018,.093,.273,raven,9)
      round(x,z,.09,top-.073,.028,zinc,8)
      round(x,z,1.317,.126,.047,raven,6)
      round(x,z,top,.077,.067,zinc,6)
      const p=(a,d,h)=>[x+d*sin(a),h,z+d*cos(a)]
      for(let j=0;j<n;j++){
         const a=j*2*pi/n,b=(j+1)*2*pi/n,c=j%2?col:binding
         const A=p(a,r,y),B=p(b,r,y),C=p(b,.489,top-.119),D=p(a,.489,top-.119)
         const mid=p((a+b)/2,r*.966,y-.156)
         const h=(v,Y)=>[v[0],Y,v[2]]
         const e=h(A,y-.091),f=h(B,y-.091)
         panel([A,B,C,D],c);panel([D,C,[x,top,z]],c)
         const under=v=>h(v,v[1]-.016)
         panel([A,D,C,B].map(under),j%2?0x74352a:0xc29f62)
         panel([D,[x,top,z],C].map(under),j%2?0x74352a:0xbda15f)
         panel([e,f,B,A],c);panel([e,mid,f],c)
         if(k.eco&&j%2)continue
         rod(x,top-.071,z,A[0],y-.013,A[2],.014,raven,4)
         if(j%2)rod(x,2.197,z,x+(A[0]-x)*.43,2.601,z+(A[2]-z)*.43,.017,zinc,4)
      }
   }
   function skirt(i,col){
      const sides=k.eco?32:58,positions=[],indices=[]
      const noise=k.rng(114877+i)
      for(let j=0;j<=sides;j++){
         const t=j/sides,x=t*2.194-1.097
         const lift=.181+.018*cos(21*t+i*3.16)+.027*sin(5*t+i*6.97)+noise()*.013
         const depth=.411+.021*sin(83*t+.61*i)+.022*(noise()-.5)+.008*sin(49*t+.17*i)
         positions.push(x,lift,depth,x,.429,depth*.647+.146,x,.813,.427)
         if(j>0)for(let s=0;s<2;s++){
            const u=(j-1)*3+s
            indices.push(u,u+3,u+4,u,u+4,u+1)
         }
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
      g.setIndex(indices);g.computeVertexNormals();k.add(g,col);g.dispose()
   }
   function inventory(i,x,z,a){
      G(x,.035,z,a,()=>{
         const tint=dyes[i],accent=frames[(i+2)%4],high=i===1||i===3
         const count=high?3:4
         // Rolling wire wall for the framed editions.
         B(0,.091,-1.167,2.144,.111,.346,raven)
         for(let j=0;j<3;j++){
            B((j-1)*1.078,1.106,-1.171,.035,2.139,.036,raven)
            B((j-1)*1.078,.047,-1.171,.174,.082,.45,zinc)
         }
         for(let j=0;j<8;j++)B(0,.526+.223*j,-1.158,2.171,.017,.019,zinc)
         for(let j=0;j<9;j++)B((j-4)*.22,1.23,-1.176,.012,1.881,.016,zinc)
         for(let j=0;j<count;j++){
            const W=2.083/count,x=(j+.5-count/2)*W
            const aspect=1.163*W
            for(let n=0;n<2;n++){
               const id=(i*7+n*count+j)%12
               frame(id,x,2.147-(n+.5)*aspect,-1.122,W-.026,aspect-.022,frames[(i+n+j)%4])
            }
         }
         B(0,.825,.014,2.222,.096,.842,tint)
         skirt(i,tint)
         for(let s of [-1,1]){
            B(s*1.078,.524,.013,.055,.551,.801,tint)
            rod(s*.997,.033,-.314,s*.896,.77,.307,.024,zinc,5)
            rod(s*.997,.033,.326,s*.888,.769,-.284,.022,zinc,5)
            B(s*.964,.061,.009,.069,.069,.721,raven)
         }
         if(!k.eco){
            B(-.693,.794,.454,.189,.103,.027,raven,0,-.102)
            print(14+i%3,-.693,.795,.473,.182,.093,-.102)
            B(-.693,.799,.427,.069,.026,.064,zinc)
         }
         if(!high){
            B(.343,.625,.451,.969,.251,.042,raven)
            print(i===2?13:12,.343,.626,.478,.936,.214)
         }
         // Sleeves in a slanting rack, matted prints on the cloth and
         // copies by the dozen in an open corrugated carton.
         const side=i%2?-1:1
         for(let j=0;j<3;j++){
            const q=side*(.071+.351*j),n=5+(i+j*3)%6
            for(let a=0;a<n;a++){
               const height=.88+a*.014
               cut(q,height,.224,.302,.015,.312,a%4?paper:chalk,23)
            }
            print((i*3+j+4)%12,q,.88+n*.014,.224,.267,.284,-pi/2)
            frame((i*3+j+8)%12,q,1.058,-.197,.312,.361,accent,-.2)
         }
         const X=-.741*side
         B(X,.946,.064,.602,.154,.563,umber)
         for(let j=0;j<11;j++)B(X,1.08,-.153+j*.042,.536,.307,.019,j%3?paper:chalk,0,-.185)
         frame((i+5)%12,X,1.153,.269,.448,.479,accent,-.192)
         B(X,.439,.695,.692,.872,.118,raven,0,-.199)
         frame((i*5+4)%12,X,.41,.778,.651,.784,frames[i%4],-.199)
         B(X,.022,.836,.588,.037,.067,umber)
         if(high){
            for(let q=0;q<2;q++){
               const X=(.181+q*.536)*side
               frame((i*5+3+6*q)%12,X,.326,.779,.484,.618,frames[(i+q)%4],-.217)
               B(X,.019,.837,.395,.033,.064,umber)
               rod(X,.021,.556,X,.408,.74,.018,zinc,4)
            }
         }else shade(i,-side*.933,-.644)
         if(k.frame&&k.parent?.userData){
           const seats=k.parent.userData.diners??=[],m=k.frame().elements
           const yaw=atan2(m[8],m[10])
           function guest(u,v,a,role){
              seats.push([m[12]+m[0]*u+m[8]*v,m[14]+m[2]*u+m[10]*v,yaw+a,m[13],0,false,.079,false,role])
           }
           guest(.076*side,-.739,0,'market')
           if(i===0||i===2||i===3)guest((i===2?-.162:.334)*side,1.339,pi-.118,'browse')
         }
      })
   }
   phases(...artists.map(([x,z,a],i)=>function displayStall(){inventory(i,x,z,a)}))
 }
 function bench(x,z,yaw){
  G(x,0,z,yaw,()=>{
   const len=2.387
   B(0,.424,0,len-.048,.061,.387,pine)
   if(!near)return
   for(let s of [-1,1]){
    B(s*.878,.266,0,.081,.46,.287,dark)
    B(s*.878,.641,-.214,.053,.618,.071,dark,0,-.266)
    B(s*.878,.556,.123,.039,.255,.039,dark)
    B(s*.878,.678,-.05,.054,.061,.387,dark)
   }
   for(let i=0;i<5;i++)B(0,.467,-.181+.09*i,len,.045,.081,0x365744)
   for(let i=0;i<4;i++)B(0,.561+i*.103,-.219-i*.029,len,.09,.041,0x365744,0,-.276)
  })
 }
 function lamp(x,z){
  const y=4.461
  round(x,z,.032,.49,.205,pine,8)
  round(x,z,.52,y-.521,.076,pine,8)
  if(!near)return
  round(x,z,.49,.5,.144,pine,8)
  round(x,z,1.011,.097,.154,dark,8)
  for(let i=0;i<3;i++)round(x,z,y-.45+.127*i,.112,.097+.036*i,pine,8)
  ball(x,y+.091,z,.228,.336,.228,0xf5f3d7)
  round(x,z,y+.384,.078,.174,pine,8)
  round(x,z,y+.439,.124,.046,pine)
 }
 function furniture(){
  for(let [x,z,a] of benches)bench(x,z,a)
  for(let [x,z] of aisleLamps)lamp(x,z)
  for(let s of [-1,1]){
   for(let i=0;i<3;i++)lamp(s*(14.34+i*7.34),104.33-i*4.73)
  }
  for(let z of [-88,-46.33,-14.88,16.43,40.91])lamp(z>40?-47.669:-49.04,z)
  for(let x=-35;x<39;x+=14.26)lamp(x,-105.286)
  for(let [x,z] of [[-43,-49],[-50,32],[30,80],[25,94],[39,-48],[-37,78],[-14,105],[30,-94.1],[-28,32],[27,-44]]){
   round(x,z,.038,1.028,.326,iron,10)
   if(near){
    round(x,z,.95,.135,.351,pine,10)
    round(x,z,1.083,.021,.265,0x0e1011,10)
    for(let j=0;j<10;j++)B(x+.323*sin(j*pi/5),.539,z+.323*cos(j*pi/5),.036,.824,.031,0x3b4543)
   }
  }
  for(let [x,z,a] of [[-36.51,102.6,-pi/2],[31,99,pi/2],[-47.44,-74.6,-pi/2],[33,-85.68,pi]]){
   G(x,0,z,a,()=>{
    B(0,1.412,0,2.781,.985,.119,pine)
    for(let s of [-1,1])B(s*1.188,.936,0,.088,1.886,.092,dark)
    label(1,0,1.426,.067,2.681,.877)
   })
  }
  const phases=k.phases||((...steps)=>steps.forEach(step=>step()))
  phases(function southEntry(){subway(-21.5,86.5,-.732,1,0)},
    function eastEntry(){subway(35.244,54.6,2.62,1,1)},
    function westEntry(){subway(-45.258,-28.18,pi,.69,2)},
    function northEntry(){subway(-43.86,-61,0,.73,3)},sidewalkChess,prints)
 }
 function stage(){
  if(!window.UnionPavilion?.active)G(-.44,0,-72.38,0,()=>{
   B(0,.361,0,29.22,.71,8.617,buff)
   B(0,2.01,.218,22.87,3.23,4.641,0x40372f)
   for(let s of [-1,1]){
    B(s*9.008,4.581,.086,10.68,.91,7.957,sand)
    B(s*9.008,5.014,.086,11.317,.218,8.36,pale)
    B(s*9.008,4.109,.086,11.119,.19,8.22,buff)
    B(s*3.422,4.303,0,1.147,8.397,9.611,sand)
    for(let t of [-1,1]){
     B(s*9.263,5.8,t*3.869,10.972,.171,.307,buff)
     for(let j=0;j<5;j++){
      const x=s*(4.498+j*2.375),z=t*3.48
      round(x,z,.641,3.565,.278,sand,10)
      if(near){
       B(x,.987,z,.725,.677,.76,stone)
       B(x,3.919,z,.78,.288,.815,pale)
       round(x,z,3.614,.156,.368,buff,8)
       B(x,5.496,t*3.869,.336,.616,.351,sand)
       for(let q=0;q<4&&j<4;q++)B(x+s*(.44+q*.496),5.422,t*3.869,.154,.623,.154,pale)
      }
     }
    }
    for(let j=0;j<4;j++)B(s*9.22,.085+j*.138,-4.62+j*.327,9.969,.162,1.578,buff)
   }
   // Deep semicircular portal, voussoirs and terracotta hipped roof.
   B(0,7.995,0,8.07,1.121,9.643,sand)
   B(0,8.535,0,8.67,.209,10.108,buff)
   for(let i=0;i<18;i++){
    let ang=(i+.5)*pi/18
    B(cos(ang)*3.265,4.411+sin(ang)*3.265,0,.619,.936,i%2?9.704:9.67,i%2?buff:sand,0,0,ang-pi*.5)
   }
   for(let t of [-1,1]){
    const p=[-4.45,8.642,t*5.161],q=[4.45,8.642,t*5.161],v=[0,10.347,t*.88]
    panel(t>0?[p,q,v]:[q,p,v],0xb26143)
    const i=[t*4.45,8.642,5.161],j=[t*4.45,8.642,-5.161],u=[0,10.347,-.88],w=[0,10.347,.88]
    panel(t>0?[i,j,u,w]:[j,i,w,u],0x8f4935)
    if(near){
     B(0,4.507,t*4.877,6.46,.724,.179,slate)
     label(4,0,4.51,t*4.983,4.2,.67,t===1?0:pi)
     for(let i=-15;i<=15;i++)rod(i*.278,8.657,t*5.16,0,10.351,t*.882,.046,0xaf553b)
    }
   }
  })
  B(31.498,1.619,-72.218,8.633,3.299,8.569,buff)
  B(31.498,3.295,-72.218,8.937,.203,8.747,slate)
  for(let s of [-1,1])B(31.412+s*1.549,1.222,-67.902,1.216,2.428,.142,pine)
  round(40.628,41.82,.113,2.787,2.167,pine,12)
  round(40.628,41.82,2.9,.285,2.49,grey,12)
  B(40.631,1.126,43.927,1.24,2.22,.193,dark)
 }

 // Henry Kirke Brown, 1856. The Barre granite socle has curved ends
 // and no dedication panel. Ratios from CultureNow and photographs.
 // https://culturenow.org/site/george-washington-at-union-square
 // https://www.hmdb.org/m.asp?m=242872
 // https://commons.wikimedia.org/wiki/File:GWashington_Union_Sq_jeh.jpg
 // https://commons.wikimedia.org/wiki/File:Unionsquare_washington_statue.jpg
 // https://commons.wikimedia.org/wiki/File:Henry_Kirke_Brown_George_Washington_statue_by_David_Shankbone.jpg
 function monumentKit(){
   const detailed=near&&!k.eco,side=[-1,1],tau=2*pi
   const skin=0x3c4c48,coat=0x31413f,rubbed=0x4f645b,buckle=0x697465,
    shade=0x182425,hide=0x273634,muzzle=0x354240,rein=0x21302d
   const granite=0xaaa9a5,light=0xc3c1b9,basement=0x999997
   const shared=k.shared.washington ||= {}
   function finish(id,metal){
     if(shared[id])return shared[id]
     const tex=k.tex(256,256,g=>{
       const r=k.rng(metal?1856:1910)
       g.fillStyle=metal?'#c1bbb2':'#dfded7';g.fillRect(0,0,256,256)
       if(metal){
         for(let l of [31,14,6])for(let j=0;j<40;j++){
           let x=r()*256,y=r()*256,a=l*(.39+r()*.69)
           for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
             let X=x+256*u,Y=y+256*v,b=g.createRadialGradient(X,Y,.001,X,Y,a)
             b.addColorStop(0,j%2?'#6fc1ac73':'#211d1c4b');b.addColorStop(1,'#48443700')
             g.fillStyle=b;g.fillRect(X-a,Y-a,2*a,2*a)
           }
         }
       }
       for(let j=0;j<(metal?12000:27000);j++){
          const w=r()*(metal?1.1:1.84)+.394
          g.fillStyle=metal?(r()<.5?'#3c33341d':'#dde5e124'):(r()<.6?'#39373752':'#ffffff91')
          g.fillRect(255*r(),255*r(),w,w*.813)
       }
     })
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
     const mat=new T.MeshStandardMaterial({map:tex,vertexColors:true,
       roughness:metal?.443:.848,metalness:metal?.33:.018})
     mat.name=id
     // At grazing angles the burnished edges catch highlights from the
     // open sky over the square, even on the north face of the casting.
     if(metal){
       mat.customProgramCacheKey=()=>'BrownPatinatedBronze'
       mat.onBeforeCompile=q=>{
         q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
           vec3 bronzeV=normalize(vViewPosition);
           vec3 bronzeN=inverseTransformDirection(normal,viewMatrix);
           vec3 bronzeR=inverseTransformDirection(reflect(-bronzeV,normal),viewMatrix);
           float clear=pow(1.-clamp(dot(bronzeV,normal),0.,1.),3.);
           float openSky=smoothstep(-.13,.72,bronzeR.y);
           float worn=smoothstep(.031,.116,diffuseColor.g);
           vec3 bounced=mix(vec3(.71,.656,.581),vec3(.862,.969,1.06),.5+.5*bronzeN.y);
           vec3 bronzeSky=mix(vec3(.157,.136,.115),vec3(.739,.863,1.),openSky);
           outgoingLight=outgoingLight*1.53+diffuseColor.rgb*bounced*(.83+.54*bronzeN.y)
             +bronzeSky*(.018+.114*clear+.034*worn)*(.71+.36*bronzeN.y);
           #include <opaque_fragment>
         `)
       }
     }
     return shared[id]=mat
   }
   const cast=near?finish('Union Square • patinated bronze',true):null
   const rock=near?finish('Union Square • Barre granite',false):null
   const axis=new T.Vector3(),v=new T.Vector3(),p=new T.Vector3(),color=new T.Color()
   // Parametric strips carry the same weathering across neighbouring
   // surfaces. Close the column seam without doubling the profile normals.
   function sheet(w,h,pos,c,m=cast,wrap=false,reverse=false){
     const n=wrap?w:w+1,total=n*(h+1)
     const vertices=new Float32Array(total*3),uv=m?new Float32Array(total*2):null
     const cols=m?new Float32Array(total*3):null,I=[]
     color.setHex(c)
     for(let j=0;j<=h;j++)for(let i=0;i<n;i++){
       const q=j*n+i,t=j*n+(i+1)%n
       const [x,y,z,fade=1]=pos(i/w,j/h,j,i)
       vertices.set([x,y,z],q*3)
       if(m){
         uv.set([x*1.106+z*.693,y*1.137-z*.349+.169*x],q*2)
         cols.set([color.r*fade,color.g*fade,color.b*fade],q*3)
       }
       if(j&&(wrap||i<w)){
         if(reverse)I.push(q-n,q,t-n,t-n,q,t)
         else I.push(q-n,t-n,q,t-n,t,q)
       }
     }
     const g=new T.BufferGeometry()
     const put=(name,a,d)=>g.setAttribute(name,new T.BufferAttribute(a,d))
     put('position',vertices,3)
     if(m){put('uv',uv,2);put('color',cols,3)}
     g.setIndex(I);g.computeVertexNormals()
     k.add(g,m||c)
   }
   // Sweep an ellipse along anatomical sections, with a smooth local
   // frame through the changes in angle at the knee, hock and fetlock.
   function sweep(rows,c,n=10){
     n=near?(detailed?n:Math.max(5,n-2)):far?4:6
     const dirs=[]
     for(let i=0;i<rows.length;i++){
       const from=rows[Math.max(0,i-1)],to=rows[Math.min(i+1,rows.length-1)]
       axis.set(to[0]-from[0],to[1]-from[1],to[2]-from[2]).normalize()
       if(!i){if(abs(axis.x)<.94)v.set(1,0,0);else v.set(0,1,0)}
       v.addScaledVector(axis,-axis.dot(v)).normalize()
       p.crossVectors(v,axis)
       dirs.push([v.x,v.y,v.z,p.x,p.y,p.z])
     }
     sheet(n,rows.length-1,(u,t,j)=>{
       const [x,y,z,r,d=r,f=1]=rows[j],a=tau*u,V=r*sin(a),P=d*cos(a),q=dirs[j]
       return [x+V*q[0]+P*q[3],y+V*q[1]+P*q[4],z+V*q[2]+P*q[5],f]
     },c,cast,true)
   }
   function thread(pts,r,c,n=5){sweep(pts.map(([x,y,z,w=r])=>[x,y,z,w]),c,n)}
   function levels(rows,c,n=10){
     n=near?n:far?4:6
     sheet(n,rows.length-1,(u,t,j)=>{
       const [y,x,z,w,d,f=1]=rows[j]
       return [x+w*sin(tau*u),y,z+d*cos(tau*u),f]
     },c,cast,true)
   }
   function base(){
     // Thin granite apron at grade protects the planted perimeter.
     B(0,.034,0,2.924,.106,5.142,basement)
     if(far){B(0,1.899,0,1.981,3.643,4.145,granite);B(0,3.78,0,1.57,.146,3.692,hide);return}
     function drum(rows,c,bronzed=false){
       // The ends of Upjohn's plinth project from a long rectangular die.
       const plan=[],n=near?14:8
       for(const s of side){
         plan.push([s,-s*.587],[s,s*.587],[.876*s,s*.587])
         for(let j=0;j<=n;j++)plan.push([s*.876*cos(j*pi/n),s*(.602+.398*sin(j*pi/n))])
       }
       // Front starts at +x and continues toward -x (reverse angular
       // order relative to the figure's sweeps).
       sheet(plan.length,rows.length-1,(u,t,j,i)=>{
         const [x,z]=plan[i],[y,w,d,f=1]=rows[j]
         return [x*w,y,z*d,f]
       },c,bronzed?cast:rock,true,true)
     }
     drum([[.08,1.181,2.286,.72],[.72,1.181,2.286],[.791,1.158,2.247],[.839,1.112,2.201],[.839,1.075,2.167]],granite)
     drum([[.835,1.083,2.176,.75],[.915,1.094,2.164],[.998,1.031,2.106],[.998,.965,2.032]],light)
     drum([[.988,.973,2.039,.71],[1.032,1.023,2.107],[1.102,.972,2.066],[1.142,.95,2.017],[1.142,.921,1.998]],granite)
     drum([[1.139,.94,2.008],[2.04,.906,1.97],[3.552,.867,1.898,.92]],granite)
     drum([[2.013,.897,1.96,.61],[2.013,.911,1.976,.61],[2.049,.963,2.033],[2.097,.966,2.035],[2.143,.901,1.975],[2.143,.887,1.951]],light)
     drum([[3.487,.851,1.887,.8],[3.487,.869,1.902,.8],[3.53,.899,1.953],[3.57,.917,1.965],[3.625,.872,1.921],[3.686,.843,1.883],[3.708,.784,1.84]],light)
     drum([[3.697,.79,1.849],[3.835,.79,1.849],[3.851,.772,1.824],[3.852,.003,.004]],hide,true)
     if(near)for(let s of side){
       B(s*.921,1.666,0,.082,1.244,1.628,granite)
       B(s*.897,2.228,0,.114,.176,1.628,granite)
     }
   }
   function horse(){
     // Body sections give the barrel its flat belly and pronounced
     // croup, withers and taper towards the breast.
     const back=[[-1.43,.041,1.533,1.943],[-1.347,.281,1.391,2.194],
      [-1.198,.442,1.378,2.337],[-.978,.523,1.375,2.412],[-.746,.49,1.33,2.367],
      [-.551,.428,1.224,2.271],[-.212,.496,1.147,2.229],[.096,.527,1.134,2.258],
      [.342,.525,1.162,2.356],[.581,.508,1.226,2.414],[.789,.482,1.295,2.403],
      [.993,.424,1.382,2.332],[1.134,.319,1.484,2.178],[1.201,.181,1.611,2.042],
      [1.216,.015,1.736,1.914]]
     sheet(near?18:8,back.length-1,(u,t,j)=>{
       const [z,w,h,H]=back[j],a=tau*u
       return [w*cos(a),.5*(h+H+(H-h)*sin(a)),z,.89+.15*sin(a)]
     },skin,cast,true)
     sweep([[0,1.72,.666,.406,.332],[0,1.97,.713,.465,.532],
       [-.022,2.203,.823,.441,.551],[-.053,2.467,.994,.357,.491],
       [-.072,2.698,1.168,.271,.404],[-.102,2.876,1.346,.216,.291],
       [-.124,3.003,1.516,.173,.178],[-.105,3.059,1.588,.083,.105]],skin,17)
     // Cheek and jaw taper into the bony bridge of the nose. Ears are
     // alert, muzzle folded in so the bridle falls behind the bit.
     sweep([[-.124,3.153,1.456,.056,.061],[-.116,3.066,1.536,.179,.183],
       [-.103,2.959,1.597,.243,.239],[-.087,2.821,1.651,.246,.243],
       [-.056,2.654,1.741,.192,.169],[-.038,2.512,1.819,.137,.135],
       [-.019,2.363,1.909,.141,.126],[-.014,2.272,1.948,.155,.152],
       [-.014,2.207,1.968,.118,.117],[-.024,2.174,1.976,.052,.063]],muzzle,15)
     for(const s of side){
       sweep([[-.13+s*.109,3.001,1.503,.059,.086],[-.128+s*.133,3.184,1.556,.064,.065],
         [-.137+s*.158,3.314,1.558,.014,.019],[-.147+s*.162,3.342,1.563,.003,.004]],coat,7)
       // Both shoulders join the breast. The left foreleg is raised,
       // breaking first at the carpus and then through the pastern.
       const x=s*.315
       sweep([[s*.288,2.159,.599,.144,.223],[x,1.934,.711,.188,.278],
         [s*.338,1.691,.829,.188,.262],[x,1.431,.813,.158,.177],
         [x,1.316,.862,.133,.149]],skin,12)
       if(s>0){
         sweep([[x,1.584,.788,.147,.158],[.337,1.419,.912,.157,.142],
           [.367,1.394,1.118,.129,.121],[.378,1.375,1.281,.096,.094],
           [.383,1.349,1.439,.101,.11],[.389,1.262,1.486,.093,.091],
           [.384,1.169,1.474,.069,.066],[.386,.911,1.479,.063,.067],
           [.391,.832,1.491,.081,.084],[.392,.752,1.465,.064,.077],
           [.388,.678,1.439,.073,.073]],skin,11)
         sweep([[.389,.738,1.471,.067,.077],[.392,.689,1.443,.09,.094],
           [.391,.571,1.411,.119,.117],[.391,.542,1.401,.09,.109],[.391,.552,1.411,.01,.008]],hide,9)
       }else{
         sweep([[x,1.496,.809,.157,.171],[x,1.313,.844,.137,.153],
           [x,.972,.856,.096,.108],[x,.874,.879,.105,.095],
           [x,.755,.868,.071,.071],[x,.442,.852,.059,.073],
           [x,.328,.846,.087,.093],[x,.243,.892,.069,.08],
           [x,.141,.952,.079,.079]],skin,10)
       }
       // Quarter, gaskin and hock. One hind foot reaches the ground
       // beneath the rider as the other takes the weight of the croup.
       const f=s>0,z=f?-1.214:-.307
       sweep([[x,2.166,-1.004,.142,.205],[x,1.936,-.988,.223,.332],
         [s*.349,1.686,-.937,.206,.326],[s*.368,1.462,-.828,.179,.247],
         [s*.334,1.297,f?-.877:-.656,.156,.167],[x,1.126,f?-1.019:-.691,.134,.156],
         [x,.931,f?-1.189:-.781,.101,.111],[x,.803,f?-1.275:-.807,.103,.13],
         [x,.709,f?-1.281:-.749,.077,.079],[x,.469,f?-1.298:-.568,.067,.076],
         [x,.299,f?-1.311:-.443,.091,.097],[x,.201,z-.044,.064,.082],
         [x,.113,z,.083,.104]],skin,11)
       for(const zz of s<0?[z,.942]:[z]){
         levels([[-.004,x,zz+.045,.135,.185],[.036,x,zz+.042,.14,.182],[.135,x,zz,.111,.113],[.159,x,zz,.078,.082]],hide,11)
       }
     }
     sweep([[.044,2.206,-1.122,.099,.122],[.051,2.203,-1.353,.137,.176],
       [.071,2.072,-1.499,.151,.165],[.077,1.787,-1.613,.134,.148],
       [.136,1.443,-1.677,.159,.171],[.184,1.217,-1.776,.121,.165],
       [.144,.967,-1.807,.149,.15],[.09,.679,-1.891,.067,.101],
       [.063,.602,-1.927,.008,.011]],hide,11)
   }

   function tack(){
     // Double-reined bridle, a curb chain and nose band. Keep the reins
     // just clear of the animal on their way to Washington's left hand.
     for(const s of side){
       const x=s*.515
       thread([[-.105+s*.153,3.062,1.416],[-.103+s*.23,2.94,1.534],
         [-.089+s*.253,2.766,1.61],[-.064+s*.186,2.558,1.755],
         [-.026+s*.142,2.317,1.872]],.022,hide,6)
       thread([[-.112+s*.23,2.886,1.478],[-.072+s*.265,2.745,1.493],
         [-.052+s*.256,2.597,1.571],[-.062+s*.183,2.497,1.779]],.023,rein,6)
       for(let j of [0,1]){
         const h=j*.066
         thread([[-.017+s*.158,2.342-h,1.889],[-.011+s*.243,2.239-h,1.719],
           [s*.465,2.261-h,1.294],[s*.548,2.411-h,.935],[s*.524,2.701-h,.524],
           [.352,2.949,.229]],.014+j*.002,j?rein:rubbed,5)
       }
       const cx=-.017+s*.175
       for(let j=0;j<8;j++){
         const a=j*pi/4,b=(j+1)*pi/4
         rod(cx,2.373+.066*sin(a),1.893+.066*cos(a),cx,2.373+.066*sin(b),1.893+.066*cos(b),.009,buckle,4)
       }
       ball(-.084+s*.18,2.81,1.797,.042,.036,.031,coat)
       ball(-.084+s*.19,2.811,1.804,.023,.021,.028,shade)
       thread([[-.09+s*.103,2.891,1.809],[-.093+s*.181,2.852,1.798],[-.087+s*.224,2.811,1.744]],.027,rubbed)
       ball(-.017+s*.1,2.308,2.041,.038,.058,.048,shade)
       thread([[-.016+s*.126,2.268,2.036],[-.026+s*.131,2.319,2.042],[-.025+s*.098,2.352,2.047]],.013,rubbed)
       thread([[-.124+s*.143,3.172,1.609],[-.121+s*.158,3.251,1.594],[-.13+s*.161,3.296,1.591]],.026,shade)
       // Scapula and breast collar with a centre ring.
       sheet(6,1,(u,v)=>{
         const a=pi*u*.56
         return [s*.508*sin(a),1.823+.375*u+v*.187,1.229-.584*(1-cos(a)),.95+.172*v]
       },hide,cast,false,s<0)
       thread([[0,1.923,1.243],[x*.65,1.759,1.131],[x*.92,1.613,.81],[x,1.401,.592],[x*.694,1.207,.41]],.027,hide)
       ball(.41*s,2.047,1.008,.058,.061,.064,buckle)
       // Saddlecloth and stitched edges lie over the ribcage.
       sheet(9,5,(u,v)=>{
         const z=-.923+1.323*u,X=.572-.197*(v**3)-.088*Math.abs(2*u-1)**2
         return [X*s,1.687+.577*v+.052*cos(2*pi*u),z,1-.217*v]
       },hide,cast,false,s>0)
       thread([[-.503*s,1.74,.384],[-.584*s,1.657,.09],[-.594*s,1.645,-.418],[-.507*s,1.746,-.918]],.027,brassTone)
       thread([[.444*s,2.058,.02],[.561*s,1.824,.046],[.531*s,1.477,.069],[.313*s,1.202,.108],[0,1.129,.103]],.039,rein)
     }
     for(let [r,y,z] of [[.164,2.466,1.843],[.242,2.992,1.567]]){
       thread(Array.from({length:11},(_,i)=>{
         const a=(i-5)*.322
         return [r*sin(a)-(y>2.5?.115:.043),y+.071*cos(a),z+r*cos(a)]
       }),.024,rein,7)
     }
     thread([[-.144,2.211,1.992],[-.003,2.226,2.104],[.113,2.249,1.986]],.009,shade)
     levels([[2.149,-.021,1.979,.039,.03],[2.185,-.014,1.975,.097,.112],
       [2.232,-.014,1.963,.116,.139]],muzzle)
     // Rooted locks run down the neck and taper into the tail.
     for(let j=0;j<9;j++){
       const t=j/8,y=3.104-.535*t,z=1.417-.814*t,X=-.101+.066*t
       thread([[X,y,z,.058],[X+.147,y-.061,z-.114,.065],[X+.246,y-.21,z-.168,.043],
         [X+.334+.071*t,y-.394,z-.183,.008]],.033,j%2?hide:coat)
       const s=j%2?-1:1,dz=.029*cos(j*2.3)
       thread([[.039,2.233,-1.238,.032],[.048+.092*s,2.057,-1.556+dz,.051],
         [.087+.12*s,1.689,-1.675+dz,.044],[.171+.131*s,1.312,-1.768+dz,.043],
         [.132+.109*s,.984,-1.874+dz,.037],[.078+.077*s,.667+j*.015,-1.931+dz,.004]],
          .023,j%3?hide:coat)
     }
     for(let j=0;j<4;j++)thread([[-.126+j*.021,3.121,1.59,.062],
       [-.165+.015*j,3.076,1.704,.058],[-.137+.017*j,2.971,1.825,.044],
       [-.051+.026*j,2.873+j*.031,1.861,.007]],.05,j%2?coat:hide,6)
   }
   
   const brassTone=0x536052
   function rider(){
     // The cutaway uniform is high-collared, with the tails laid out
     // behind the saddle under his issued sword.
     levels([[2.139,0,-.169,.277,.353],[2.298,0,-.184,.398,.329],
       [2.487,0,-.206,.323,.242],[2.674,0,-.243,.284,.211],
       [2.82,0,-.239,.23,.182],[3.145,0,-.241,.284,.213],
       [3.329,0,-.221,.348,.216],[3.471,0,-.215,.385,.193],
       [3.556,0,-.228,.261,.16],[3.591,0,-.23,.169,.111]],coat,16)
     for(let s of side){
       const X=s*.631
       sweep([[s*.211,2.432,-.281,.131,.163],[s*.344,2.412,-.141,.196,.177],
         [s*.471,2.297,.043,.179,.166],[s*.559,2.146,.192,.141,.134],
         [s*.582,2.091,.247,.122,.134],[s*.592,1.937,.249,.104,.104]],rubbed,10)
       sweep([[s*.588,2.073,.236,.107,.124],[s*.614,1.94,.227,.107,.136],
         [X,1.852,.199,.126,.153],[X,1.662,.176,.11,.14],
         [X,1.421,.194,.076,.095],[X,1.343,.212,.073,.106]],hide,12)
       levels([[1.216,X,.317,.095,.216],[1.257,X,.337,.106,.243],
         [1.336,X,.312,.107,.229],[1.374,X,.244,.087,.153]],hide,11)
       if(!near)continue
       levels([[1.868,X,.201,.131,.156],[1.892,X,.196,.146,.159],
         [2.031,X,.213,.14,.149],[2.042,X,.209,.117,.134]],muzzle)
       levels([[1.195,X,.327,.111,.233],[1.227,X,.332,.11,.24]],shade)
       thread([[X,1.39,.012],[X,1.433,.113],[X,1.384,.265]],.021,buckle)
       // Stirrup iron, the strap over the forepart of each boot and spur.
       thread([[X-.126,1.181,.401],[X-.136,1.306,.401],[X,1.496,.371],
         [X+.136,1.306,.401],[X+.128,1.181,.401],[X-.126,1.181,.401]],.019,rubbed)
       thread([[X,1.491,.371],[X,1.837,.349],[X,2.09,.361]],.017,hide)
       rod(X,1.294,.128,X,1.309,-.023,.019,patina)
       sheet(8,4,(u,v)=>{
         const x=s*(.376+.174*sin(pi*u)-.067*v)
         return [x,2.47-.476*u+.119*v+.062*sin(u*5+v*3),-.201-.914*u,v*.29+.778]
       },coat,cast,false,s<0)
       // Collar and lapel proportions follow the frontal view.
       sheet(1,4,(u,v,j)=>{
         const [x,y,z,w]=[[.212,2.74,-.074,.025],[.019,3.096,-.008,.023],
           [.248,3.407,-.029,.104],[.161,3.486,-.045,.079],
           [.168,3.598,-.146,.031]][j]
         return [(x+u*w)*s,y,z-.051*u]
       },rubbed,cast,false,s<0)
       for(let i=0;i<4;i++)ball(s*(.081+i*.011),2.876+i*.144,-.019-(i===0?.032:0),.021,.024,.021,buckle)
       ball(s*.352,3.456,-.207,.151,.078,.19,rubbed)
       for(let j=-3;j<=3;j++){
         const x=(.478-.008*j*j)*s
         rod(x,3.437,-.211+j*.045,x+s*.018,3.318-.006*cos(j),-.207+j*.047,.015,patina,4)
       }
     }
     levels([[3.474,0,-.211,.144,.148],[3.662,0,-.198,.143,.151],[3.71,0,-.192,.12,.134]],hide)
     G(0,3.844,-.168,-.263,()=>{
       levels([[-.191,0,.064,.068,.086],[-.156,0,.04,.119,.149],
         [-.056,0,.018,.151,.163],[.02,0,0,.153,.179],[.117,0,-.008,.154,.177],
         [.183,0,-.025,.126,.143],[.215,0,-.033,.067,.092],[.223,0,-.037,.002,.001]],rubbed,14)
       ball(0,.127,-.107,.17,.136,.16,coat)
       ball(0,-.056,-.192,.104,.146,.119,coat)
       if(near){
         ball(0,-.179,-.241,.091,.085,.113,hide)
         for(let s of side){
           ball(.156*s,-.019,-.004,.031,.061,.044,skin)
           ball(.071*s,.019,.159,.048,.018,.018,shade)
           ball(.064*s,.018,.175,.023,.009,.007,skin)
           rod(.024*s,.05,.19,.114*s,.061,.135,.022,rubbed,6)
           for(let j=0;j<3;j++)ball(.152*s,.073+.054*j,-.069+j*.046,.042,.058,.083,coat)
         }
         thread([[0,.054,.171],[0,-.027,.209],[0,-.049,.206]],.024,rubbed,6)
         ball(0,-.054,.186,.048,.027,.029,rubbed)
         ball(0,-.094,.189,.057,.012,.009,hide)
         ball(0,-.122,.181,.062,.019,.019,skin)
       }
     })
     sweep([[-.273,3.402,-.229,.105,.124],[-.401,3.423,-.142,.137,.133],
       [-.553,3.511,.072,.116,.117],[-.618,3.536,.164,.109,.107],
       [-.672,3.579,.225,.112,.11],[-.722,3.658,.398,.105,.109],
       [-.773,3.799,.606,.074,.087],[-.784,3.835,.659,.059,.067]],coat,12)
     sweep([[.304,3.393,-.207,.103,.128],[.388,3.301,-.199,.119,.13],
       [.425,3.033,-.191,.109,.114],[.423,2.976,-.144,.109,.121],
       [.404,2.921,.031,.104,.117],[.384,2.932,.197,.081,.088]],coat,11)
     ball(.367,2.929,.246,.094,.096,.122,rubbed)
     sweep([[-.782,3.799,.624,.068,.069],[-.79,3.878,.702,.094,.052],
       [-.802,3.974,.757,.103,.054],[-.8,4.012,.774,.08,.043]],rubbed,10)
     for(let j=0;j<4;j++){
       const x=-.879+.052*j
       thread([[x,3.967,.761],[x+(j-1.5)*.02,4.055,.821],
         [x+(j-1.5)*.043,4.124+.041*sin(.95*j),.868,.013]],.022,rubbed)
     }
     thread([[-.718,3.91,.719],[-.668,3.951,.791],[-.645,3.962,.857,.017]],.027,skin)
     if(!near)return
     for(let i=0;i<3;i++)ball(.319+.043*i,2.913,.336,.023,.039,.032,rubbed)
     sweep([[-.691,3.611,.316,.134,.133],[-.718,3.662,.404,.128,.134],
       [-.746,3.738,.517,.128,.116],[-.752,3.747,.532,.09,.082]],skin)
     sweep([[.407,2.92,-.025,.124,.12],[.401,2.916,.105,.12,.127],
       [.38,2.916,.176,.092,.089]],skin)
     // Tricorn held beneath the left forearm and the sword at his hip.
     ball(.528,3.042,.226,.229,.14,.158,coat)
     sheet(26,3,(u,v)=>{
       const a=u*tau,r=.219+v*.075+.027*cos(a*3)
       return [.558+sin(a)*r,2.952+.188*v+.049*cos(a*3),.189+cos(a)*r*.708]
     },hide,cast,true)
     levels([[2.952,.555,.184,.278,.192],[3.007,.555,.184,.269,.193]],shade,14)
     thread([[.625,2.134,-.137],[.629,1.993,-.146],[.606,1.026,-.322],[.591,.981,-.344]],.039,hide,7)
     thread([[.625,2.134,-.137],[.617,2.465,-.077]],.032,buckle,7)
     thread([[.524,2.177,-.152],[.703,2.166,-.129],[.735,2.295,-.104],
       [.713,2.427,-.081],[.614,2.469,-.077]],.022,buckle)
     ball(.617,2.493,-.071,.05,.047,.053,rubbed)
     for(let j=0;j<3;j++)thread([[.262,2.84+j*.039,-.263],[.464,2.682+j*.039,-.236],
       [.595,2.429+j*.039,-.198]],.021,brassTone)
   }

   function globes(x,z){
     const black=0x1c2b25,arm=0x294239,milk=0xfff9e6
     G(x,.694,z,0,()=>{
       round(0,0,0,.202,.253,black,8)
       round(0,0,.184,.446,.134,black,8)
       round(0,0,.626,2.702,.063,arm,8)
       for(let [y,r] of [[.626,.165],[.819,.115],[2.673,.093],[2.856,.116],[3.193,.153],[3.336,.188]])round(0,0,y,.057,r,black,9)
       for(let j=0;j<5;j++){
         const a=j*pi/2,h=j===4?3.902:3.585,U=j===4?0:.422*sin(a),V=j===4?0:.422*cos(a)
         ball(U,h,V,.231,.236,.231,milk,near?low:bud)
         rod(U,h-.247,V,U,h-.19,V,.105,black,8)
         if(j!==4){
           rod(0,3.086,0,U*.774,3.162,V*.774,.029,arm,5)
           rod(U*.774,3.162,V*.774,U,3.361,V,.032,black,5)
           if(near){
             rod(0,2.992,0,U*.567,3.097,V*.567,.017,arm,4)
             rod(0,3.304,0,U,3.339,V,.017,arm,4)
           }
         }else round(0,0,3.306,.358,.057,arm,8)
       }
     })
   }
   function equestrian(){
     base()
     G(0,3.851,0,0,()=>{horse();rider();if(near)tack()})
     if(!far)for(let deg of [205,248,292,335]){
       const a=deg*pi/180
       globes(8.44*cos(a),8.44*sin(a))
     }
   }
   return {equestrian,levels,sweep,thread,sheet,cast,rock}
 }
 function sculpture(){
  const {equestrian,levels,sweep,thread,sheet,cast,rock}=monumentKit()
  G(-.3,.118,64.6,0,equestrian)
  // These four smaller groups sit along the park promenades.
  // https://commons.wikimedia.org/wiki/File:Lincoln_in_Union_Square_I_(4471579881).jpg
  // https://frenchsculpture.org/index.php/Detail/objects/31218
  // https://nycgovparks.org/parks/union-square-park/monuments/569
  // https://commons.wikimedia.org/wiki/File:Union_Square_Drinking_Fountain_2.jpg
  const ink=0x263735,age=0x45594f,brown=0x675446
  function face(x,y,z,t,r,kind){
    const bald=kind===8
    G(x,y,z,t,()=>{
      levels([[-.946*r,0,.412*r,.122*r,.206*r],[-.828*r,0,.325*r,.417*r,.598*r],
       [-.604*r,0,.138*r,.557*r,.761*r],[-.245*r,0,.049*r,.693*r,.888*r],
       [-.08*r,0,.047*r,.727*r,.909*r],[.064*r,0,.008*r,.719*r,.862*r,.64],
       [.182*r,0,.024*r,.737*r,.934*r,1.17],[.421*r,0,0,.747*r,.908*r],
       [.732*r,0,-.081*r,.537*r,.69*r],[.89*r,0,-.091*r,.341*r,.457*r],
       [.961*r,0,-.084*r,.004*r,.006*r]],age,14)
      if(!bald)ball(0,r*.394,-.295*r,.785*r,.691*r,.779*r,ink)
      if(kind===0)for(let j=0;j<8;j++){
        const a=j*pi*.25
        ball(.693*r*sin(a),(.369+.1*cos(a))*r,.696*r*cos(a),r*.209,r*.246,r*.209,ink)
      }
      for(let s of [-1,1]){
        ball(.732*r*s,-.064*r,0,.157*r,.294*r,.214*r,age)
        thread([[.097*s*r,.142*r,.969*r],[.269*s*r,.214*r,.932*r],
          [.451*s*r,.183*r,.816*r],[.592*s*r,.097*r,.616*r,.022*r]],.077*r,age)
        ball(.282*r*s,.064*r,.833*r,.171*r,.051*r,.041*r,dark)
        ball(.269*r*s,.043*r,.865*r,.099*r,.034*r,.032*r,patina,bud)
        if(!bald)ball(.699*r*s,.194*r,-.243*r,.237*r,.409*r,.443*r,ink)
        if(bald){
          for(let j=0;j<9;j++){
            const a=j*2*pi/9,b=(j+1)*2*pi/9,X=s*.346*r
            rod(X+.271*r*sin(a),(.058+.234*cos(a))*r,.949*r,X+.271*r*sin(b),(.058+.234*cos(b))*r,.949*r,.024*r,brown,4)
          }
          rod(.6*s*r,.084*r,.938*r,.765*s*r,.104*r,.023*r,.022*r,brown,4)
        }
      }
      thread([[0,.183*r,.916*r],[0,-.19*r,1.074*r],[0,-.253*r,1.005*r]],.106*r,age,7)
      ball(0,-.253*r,.975*r,.162*r,.097*r,.117*r,age)
      ball(0,-.449*r,.907*r,.234*r,.032*r,.072*r,ink)
      ball(0,-.518*r,.91*r,.185*r,.058*r,.067*r,age)
      if(bald){
        rod(-.176*r,.076*r,.971*r,.176*r,.076*r,.971*r,.027*r,brown,4)
        ball(0,-.356*r,.925*r,.279*r,.089*r,.081*r,ink)
      }
      if(kind===6)for(let j=-3;j<=3;j++){
        const a=j*.361
        thread([[.76*r*sin(a),r*-.439,.781*r*cos(a)],[.66*r*sin(a),r*-.843,.759*r*cos(a)],[.42*r*sin(a),-1.107*r,.591*r*cos(a),.039*r]],r*.157,ink)
      }
    })
  }
  function base(w,h,d){
    // Staged granite base, narrow string course and chamfered upper die.
    const ring=[[0,1,.74],[.083,1,1],[.128,.946,1],[.162,.868,.87],[.202,.899,.94],
       [.236,.901,1],[.251,.831,.83],[.71,.727,1],[.721,.76,.88],[.773,.762,1],
       [.789,.729,.93],[.822,.754,1],[.929,.625,1],[.949,.588,.94]]
    for(let i=0;i<4;i++)G(0,0,0,i*pi*.5,()=>sheet(1,ring.length-1,(u,v,j)=>{
      const [y,a,q]=ring[j]
      return [(u-.5)*a*(i%2?d:w),y*h,.5*(i%2?w:d)*a,q]
    },0xb6b1a8,rock))
    B(0,h*.951,0,w*.609,.065,d*.609,0xa7a49b)
    B(0,h*.981,0,w*.541,h*.063,d*.571,ink)
  }
  function shawl(y,x,height,w,d,color,wrap=pi*1.14){
    sheet(19,6,(u,v)=>{
      const a=wrap*(u-.5)-pi
      const fold=.044*cos(u*38+v*1.78)+.016*cos(u*71-v*3)
      const drape=.101*sin(5*u+v*1.27)
      return [x+(w+fold)*sin(a)*(1-v*.121),y+v*height+drape*(1-v),-.048+(d+fold)*cos(a),.82+fold*3.74]
    },color,cast)
  }
  function standing(type,h){
    const l=type===6,g=type===8
    const w=g?.798:1
    G(0,.04,0,0,()=>{
      k.frame().scale(new T.Vector3(w*h/2.5,h/2.5,w*h/2.5))
      for(let s of [-1,1]){
        const z=s*(g?.348:.154)
        sweep([[.146*s,1.315,-.024,.16,.162],[.145*s,1.022,z*.27,.137,.146],
         [.144*s,.721,z*.63,.115,.119],[.124*s,.534,z*.72,.124,.119],
         [.139*s,.161,z,.079,.082],[.143*s,.062,z,.069,.073]],l?ink:age,9)
        ball(.147*s,.063,z+.087,.102,.087,.216,ink)
      }
      levels([[1.067,0,-.031,.327,.221],[1.328,0,-.062,.281,.182],
       [1.571,0,-.031,.233,.171],[1.964,0,.012,.349,.206],[2.038,0,.024,.264,.164],
       [2.078,0,.069,.129,.111],[2.266,0,g?.189:.109,.1,.103]],l?ink:bronze,12)
      face(0,2.308,g?.227:.103,g?.09:l?-.243:.138,.181,type)
      if(g){
        shawl(.453,0,.832,.357,.37,age,2*pi)
        shawl(.977,.007,1.047,.375,.315,bronze,pi*1.918)
        sheet(10,14,(u,v)=>{
           const a=(u-.5)*pi*.876,x=.345*sin(a),d=.348+.018*sin(24*v+7*u)
           return [x,1.34+.596*v+.077*sin(a),d*cos(a),.942+.108*cos(24*v+7*u)]
        },bronze)
        thread([[-.298,1.93,.044],[-.421,1.579,.16],[-.342,1.668,.379]],.092,bronze,8)
        thread([[.282,1.946,.039],[.376,1.666,.173],[.113,1.669,.388]],.094,bronze,8)
        ball(-.351,1.68,.408,.081,.134,.079,age)
        rod(-.365,2.035,.389,-.429,.018,.644,.021,brown,7)
        return
      }
      shawl(l?.805:.247,.021,l?1.248:1.82,.382,.289,ink,l?pi*1.174:pi*1.119)
      if(l){
        sheet(24,18,(u,v)=>{
          const a=(u-.5)*pi*1.847-1.014,f=sin(31*u+v*7.15),g=sin(31*v+19*u)
          const d=.291+.057*(1-v)*f+.011*g-.042*sin(v*pi)
          return [(d+.067)*sin(a),.819+1.225*v+(.079*cos(11*u)+.15*cos(a-.42))*(1-v),d*cos(a),1+.095*g+.082*f]
        },bronze)
        thread([[-.213,2.016,.225],[-.115,2.029,.309],[.108,2.061,.314],[.283,2.031,.226],[.299,1.956,.186,.017]],.031,age)
        thread([[-.123,1.591,.342],[-.058,1.671,.301],[.084,1.813,.269],[.223,1.924,.228,.012]],.022,age)
      }else{
        for(let s of [-1,1]){
          thread([[s*.12,2.091,.16],[s*.176,2.052,.202],[s*.132,1.955,.213],[s*.016,1.786,.217,.012]],.033,bronze)
          for(let j=0;j<6;j++)ball(s*.056,1.392+j*.079,.165+.012*j,.017,.018,.019,age,bud)
        }
      }
      sweep([[-.231,1.94,.045,.094],[-.309,1.926,.087,.128],[-.379,l?1.632:1.786,.214,.111],
        [-.376,l?1.531:1.762,.281,.109],[-.296,l?1.527:1.774,.365,.081],
        [-.246,l?1.543:1.802,.368,.101],[l?-.187:.087,l?1.567:1.882,.346,.079]],bronze,9)
      const Y=l?1.601:1.922,X=l?-.11:.172
      ball(X,Y,.345,.127,.088,.064,age)
      for(let j=0;j<4;j++)thread([[X+.039,Y-.058+.033*j,.383],[X+.109,Y-.023+.033*j,.369],[X+.136,Y-.019+.034*j,.305]],.017,age)
      if(!l){
        sheet(18,15,(u,v)=>{
          const f=.033*cos(37*u+v*4),t=.296+.165*cos(u*pi*1.317)
          const width=.217+.09*sin(4.7*v)
          return [.228+width*sin(u*pi)+f+.178*(1-v),t+v*(2.055-t),.341-u*.721+f+.041*cos(17*u+v*6),1+4.77*f]
        },bronze,cast)
        sweep([[.255,1.919,.029,.124],[.306,1.942,.05,.153],[.405,1.741,.097,.143],[.487,1.571,.16,.135],[.536,1.498,.242,.094],[.549,1.448,.265,.119]],bronze,9)
        ball(.557,1.387,.296,.082,.128,.065,age)
        rod(.293,2.153,.295,-.273,1.008,.228,.018,age)
        rod(.201,2.069,.308,.411,2.016,.311,.029,brown)
      }else{
        sweep([[.244,1.914,.035,.112],[.296,1.934,.024,.14],[.377,1.629,.092,.118],
          [.384,1.571,.119,.128],[.391,1.527,.158,.111],[.354,1.275,.244,.083],[.356,1.223,.255,.09]],ink,9)
        ball(.342,1.155,.254,.077,.113,.101,age)
        B(.324,1.039,.341,.133,.368,.024,patina,.54,-.42,-.35)
      }
    })
  }
  for(let [x,z,kind,yaw,w,y,h] of [[-2.5,-41.4,6,0,2.79,3.5,2.743],[35.8,4.8,7,pi/2,1.82,2.25,2.33],[-55.5,72.9,8,-1.927,.649,1.143,1.981]]){
    G(x,.062,z,yaw,()=>{
      if(kind===8){
        B(0,.546,0,w,1.164,.776,0x797c75)
        B(0,1.086,0,w+.157,.089,.944,grey)
        label(8,0,.791,.397,.526,.172)
      }else{
        base(w,y,w)
        label(kind,0,.554*y,.389*w,w*.511,w*.139)
       if(kind===7){
          for(let j=-4;j<=4;j++)for(let u of [0,pi*.5,-pi*.5,pi]){
            G(0,0,0,u,()=>ball(j*.142,1.688,.707,.038,.038,.027,pale))
          }
          label(5,-.709,1.171,0,.996,.389,-pi/2)
          for(let j=0;j<5;j++)for(let s of [-1,1]){
            const a=j*.31-.62
            thread([[a-.154,1.639,s*.692],[a-.087,1.56,s*.683],[a,1.544,s*.681],[a+.087,1.56,s*.683],[a+.146,1.639,s*.692]],.016,pale,5)
          }
        }else for(let t of [0,pi*.5,-pi*.5,pi])G(0,0,0,t,()=>{
           for(let i=-4;i<=4;i++)ball(i*.212,2.608,1.069,.044,.047,.038,0x8b857e)
        })
      }
      G(0,y,0,0,()=>standing(kind,h))
    })
  }
  // Donndorf's Charity on the red granite four-basin James Fountain.
  // https://www.si.edu/object/union-square-drinking-fountain-sculpture%3Asiris_ari_302743
  // https://walkaboutny.com/2017/05/14/the-james-fountain-its-maternal-qualities/
  G(-43.1,.041,-4.8,-pi/2,()=>{
    const red=0x9a7164,rust=0x76564c,deep=0x38403a
    function moulding(plan,n,shade,material=cast,offset=0){
      sheet(n,plan.length-1,(u,t,j)=>{
        const [y,r,f=1]=plan[j],a=u*pi*2+offset
        return [sin(a)*r,y,cos(a)*r,f]
      },shade,material,true)
    }
    moulding([[-.044,1.749],[.136,1.749],[.168,1.72],[.17,.001]],36,red,rock)
    moulding([[.167,1.468,.72],[.323,1.468],[.356,1.437],[.356,.001]],16,0xb0897a,rock,pi/16)
    moulding([[.348,1.059,.71],[.546,1.059],[.568,1.023],[.577,.938],
      [1.061,.931],[1.077,.977],[1.119,.979],[1.147,.936],[1.148,.001]],8,red,rock,pi/8)
    moulding([[1.134,.73],[1.179,.728],[1.209,.681],[1.226,.683,.68],[1.258,.636],
      [1.428,.625],[1.456,.648,.76],[1.484,.648],[1.493,.584,.71],[2.347,.584],[2.37,.607],
      [2.397,.598],[2.416,.528],[2.589,.548],[2.62,.635],[2.658,.644],[2.742,.512],
      [2.765,.498],[2.788,.523],[2.842,.531],[2.863,.006]],8,deep,cast,pi/8)
    round(.063,.037,2.854,.062,.699,bronze,24)
    for(let i=0;i<4;i++)G(0,0,0,i*pi*.5,()=>{
      B(0,.465,1.121,.963,.167,.467,rust)
      B(0,.53,1.147,.951,.129,.484,0xaf8c7b)
      B(0,.583,1.181,.922,.037,.408,0xb6907c)
      for(let s of [-1,1]){
        B(s*.541,.791,.933,.195,.492,.438,rust)
        B(s*.541,.567,.967,.202,.127,.449,red)
        B(s*.541,1.014,.941,.226,.117,.462,red)
        B(s*.54,1.091,.945,.232,.074,.477,0xaa8271)
        B(s*.201,1.923,.545,.023,.811,.029,bronze)
      }
      B(0,2.319,.543,.421,.027,.027,bronze)
      B(0,1.523,.543,.421,.027,.027,bronze)
      G(0,0,.648,0,()=>{
        moulding([[1.214,.016],[1.263,.056],[1.306,.059],[1.327,.108],[1.356,.152],[1.433,.226],
           [1.472,.232],[1.517,.226],[1.541,.252],[1.559,.257],[1.591,.232],[1.597,.209],
           [1.557,.191,.67],[1.451,.139,.5],[1.421,.004,.5]],16,age)
        round(0,0,1.482,.011,.146,ink)
      })
      // Lion mask recessed between fillets, with curling leaves and a short spout.
      G(0,1.934,.556,0,()=>{
        levels([[-.181,0,.034,.044,.059],[-.092,0,.061,.138,.087],[.074,0,.061,.166,.106],
          [.157,0,.029,.118,.061],[.174,0,.015,.048,.013]],bronze,10)
        for(let j=-6;j<=6;j++){
          const a=j*.414,s=sin(a),c=cos(a)
          thread([[.122*s,.116*c,.064],[.175*s,.156*c,.103],[.198*s+.016,.189*c,.081],
            [.21*s-.021,.223*c,.032,.005]],.043,age,5)
        }
        for(let s of [-1,1]){
          thread([[s*.009,.061,.154],[s*.073,.091,.157],[s*.13,.088,.097,.016]],.025,age)
          ball(.064*s,.037,.157,.038,.019,.017,ink,bud)
          ball(.041*s,-.041,.176,.064,.055,.051,age)
          thread([[s*.174,-.171,.094],[s*.137,-.258,.122],[s*.058,-.238,.138,.011]],.022,age)
        }
        ball(0,-.011,.216,.042,.028,.028,deep,bud)
        rod(0,-.081,.141,0,-.096,.221,.024,0x7d6c4c)
      })
      G(0,0,0,pi/4,()=>{
        const f=i%2?-1:1
        thread([[.161*f,1.591,.563],[.069*f,1.55,.57],[-.077*f,1.601,.581],
           [-.083*f,1.741,.606],[.038*f,1.853,.631],[.022*f,1.968,.603,.038]],.021,age)
        for(let s of [-1,1])thread([[0,1.747,.594],[.081*s,1.779,.689],[.138*s,1.677,.608]],.017,bronze)
      })
    })
    G(0,2.913,0,0,()=>{
      shawl(.092,-.064,1.327,.456,.465,bronze,2*pi)
      levels([[.999,-.057,-.018,.42,.329],[1.252,0,0,.366,.249],
        [1.67,.023,-.04,.292,.199],[1.93,.021,0,.387,.232],[2.09,.016,.041,.123,.123],
        [2.164,0,.051,.111,.109]],bronze,12)
      face(0,2.216,.071,-.151,.194,9)
      shawl(1.767,.017,.617,.203,.181,ink)
      sheet(20,21,(u,v)=>{
        const a=(u-.5)*pi*1.109,f=.032*sin(25*u+13*v)+.016*cos(7*u-22*v)
        return [(.485-.162*v+f)*sin(a),.098+v*1.837+.105*sin(a)+f,.086+(.436-.235*v+f)*cos(a),.994+f*4.725]
      },age)
      thread([[-.344,1.376,.164],[-.201,1.348,.421],[.132,1.402,.425],[.346,1.522,.246]],.053,ink,8)
      // The mother's right arm supports the younger child and the older
      // child at the other side raises his cup to the apron.
      sweep([[-.22,1.897,.014,.151],[-.428,1.528,.11,.13],[-.537,1.155,.31,.133],
          [-.498,1.111,.468,.104],[-.307,1.116,.551,.082]],bronze,9)
      ball(-.265,1.143,.558,.132,.074,.079,age)
      sweep([[.23,1.928,.042,.159],[.397,1.932,.064,.133],[.534,1.784,.196,.183],
        [.49,1.683,.28,.178],[.373,1.517,.334,.094]],bronze,8)
      ball(.352,1.452,.339,.074,.128,.093,age)
      for(let s of [-1,1]){
        const x=s>0?.497:-.421,y=s>0?0:.982
        G(x,y,.388,s>0?-1.607:.287,()=>{
          const h=s<0?.997:1.397
          k.frame().scale(new T.Vector3(h,h,h))
          levels([[.291,0,-.094,.193,.148],[.418,0,-.083,.174,.143],[.521,0,-.061,.116,.115],
            [.571,0,-.046,.151,.134],[.674,-.031,-.016,.172,.124],[.751,-.061,.019,.169,.123],
            [.788,-.078,.037,.094,.098],[.812,-.09,.046,.062,.074]],age)
          face(-.091,.869,.052,s<0?.379:-.115,.135,0)
          for(let t of [-1,1]){
            const heel=s>0?-.065+.105*t:.182
            sweep([[t*.079,.416,-.108,.087],[t*.091,.278,heel*.591+.065,.071],[t*.097,.247,heel*.591+.066,.064],
               [t*.097,.186,heel*.817,.065],[t*.093,.059,heel,.039]],age,7)
            ball(t*.093,.04,heel+.043,.052,.052,.106,bronze)
            const grip=s>0?.784:.602
            sweep([[t*.077,.694,.004,.062],[t*.114,.726,.039,.078],[t*.164,.614,.155,.061],
               [t*.142,.608,.198,.059],[t*.052,grip,.277,.038]],age,7)
            ball(t*.045,grip,.287,.043,.048,.047,age)
          }
          if(s>0){
            rod(.046,.739,.274,.056,.816,.277,.067,bronze)
            ball(.066,.967,.018,.093,.067,.098,bronze)
          }
        })
      }
    })
  })
  G(-.4,.13,-5.5,0,()=>{
   round(0,0,0,.284,5.49,stone,32)
   round(0,0,.279,.671,3.722,buff,24)
   round(0,0,.954,.597,1.893,patina,16)
   round(0,0,1.55,1.18,1.239,bronze)
   round(0,0,2.712,.173,1.579,patina)
   round(0,0,2.846,27.63,.139,pale,10)
   ball(0,30.466,0,.225,.261,.225,gold)
   label(9,0,1.991,1.237,1.33,.349)
   const flag=[[-.1,29.837,0],[-1.22,29.797,.212],[-2.36,29.758,-.339],[-3.54,29.68,.168],[-4.64,29.643,-.33]]
   for(let j=0;j<13;j++)for(let i=0;i<4;i++){
    let a=flag[i],b=flag[i+1]
    let p=(q,n)=>[q[0],q[1]-n*.196,q[2]]
    let color=j<7&&i<2?0x22395a:j%2?white:0xa32324
    panel([p(b,j+1),p(a,j+1),p(a,j),p(b,j)],color)
    panel([p(b,j),p(a,j),p(a,j+1),p(b,j+1)],color)
   }
   if(near)for(let j=0;j<9;j++)for(let i=0;i<(j%2===0?6:5);i++){
    let a=-.201-i*.373-(j%2)*.176,b=29.727-j*.147,c=a> -1.22?.212*(-a-.1)/1.12:.212-.551*(-a-1.22)/1.14
    ball(a,b,c,.043,.048,.047,white,bud)
   }
  })
 }

 function market(){
  if(window.UnionMarket?.active)return
  function canopy(index){
   let col=[white,0xe3ded0,0xf8f5e7,0xded8be,pine,0x8f3536][index%6]
   B(0,2.172,0,3.47,.215,2.849,col)
   const roof=new T.CylinderGeometry(.071,1,1,4,1,false,pi/4)
   k.add(roof,col,M.makeScale(2.466,.852,2.038).setPosition(0,2.696,0))
   B(0,.454,.552,2.829,.841,.753,[wood,pine,0xb99365][index%3])
   if(!near)return
   for(let x of [-1.613,1.613])for(let z of [-1.322,1.322]){
    B(x,1.117,z,.053,2.181,.051,pale)
    B(x,.139,z,.16,.233,.162,grey)
    rod(x,1.822,z,x*.652,2.102,z,.023,stone)
   }
   B(0,.882,.537,2.958,.087,.854,wood)
   label(11+index%4,0,2.169,1.429,1.759,.203)
   for(let j=-1;j<=1;j++){
    let x=j*.876
    B(x,.993,.542,.805,.178,.721,0xa0784c)
    P(x,.987,.905,.659,.039,0x725038)
    for(let q=0;q<5;q++){
     let y=1.097+.08*r(),l=(q%3-1)*.229
     ball(x+l,y,q>2?.367:.644,.143,.16,.129,[0x9ea24d,0xa94227,0xd48e36,0x747231][(j+index+1)%4],fruit)
    }
    B(x,.506,-.803,.712,.951,.593,0x94704c)
    for(let a=0;a<4;a++)B(x,.175+a*.21,-1.117,.714,.062,.038,0xc19c68)
   }
  }
  tents.forEach(([x,z,a],i)=>G(x,0,z,a,()=>canopy(i)))
  if(near)for(let [x,z,a] of [[-49,-101,0],[38,-98,0],[-57,37,0]]){
   G(x,0,z,a,()=>{
    B(0,1.357,0,2.567,.954,.166,pine)
    for(let s of [-1,1])B(s*.91,.698,0,.092,1.346,.097,pine)
    label(3,0,1.354,.089,2.47,.737);label(3,0,1.354,-.089,2.47,.737,pi)
   })
  }
 }
 function playground(){
  B(.25,.056,-59.262,73.12,.038,19.53,0x878377)
  for(let x of [-24.63,17.635]){
   round(x,-58.851,.079,.018,8.429,0x796b58,18)
   round(x,-58.851,.099,.019,5.641,x>0?0x7d775f:0x6f726e,18)
   B(x,1.271,-59.843,3.576,.169,2.903,wood)
   for(let s of [-1,1])for(let v of [-1,1]){
    round(x+1.624*s,-59.841+1.269*v,.12,2.23,.092,pine,7)
    if(near)rod(x+1.624*s,2.293,-59.841+1.269*v,x,3.19,-59.841,.056,wood)
   }
   k.add(new T.ConeGeometry(2.26,1.013,6).translate(x,2.956,-59.841),0x718462)
   B(x,.774,-56.674,.9,.101,3.771,0x9ca5a0,0,.343)
   for(let s of [-1,1])B(x+.415*s,.899,-56.674,.06,.185,3.771,pine,0,.343)
   if(near)for(let t=0;t<4;t++)B(x-2.957+t*.395,.185+t*.318,-59.762,.49,.261,1.317,wood)
  }
  for(let z of [-48.83,-67.17])for(let s of [-1,1]){
   for(let h of [.201,1.022])B(s*20.287,h,z,34.07,.048,.056,pine)
   if(near)for(let i=0;i<130;i++)for(let t of [0,pi])P(s*(3.25+i*.264),.571,z,.026,.958,pine,t)
  }
  if(near){
   for(let i=0;i<6;i++){
    let x=1.47*i-4.441
    rod(x,.1,-60.081,x,2.471,-61.703,.052,iron)
    rod(x,.1,-63.261,x,2.471,-61.703,.052,iron)
    for(let s of [-1,1])rod(x+s*.228,.543,-61.596,x+s*.264,2.471,-61.703,.014,pine)
    B(x,.548,-61.596,.54,.087,.256,dark)
   }
   B(-.791,2.463,-61.703,7.53,.096,.08,pine)
  }
 }
 if(far){
  slab(park,.035,0xb5ad99)
  for(let p of beds)slab(p,.093,0x7a8746)
  if(!window.UnionPavilion?.active){B(0,2.509,-72.2,29,4.986,8.5,buff);B(-.43,6.36,-72.2,8,5.884,9.26,0xa96346)}
  round(-.4,-5.5,.029,30.596,.162,pale,6)
  for(let [x,z] of [[-21.5,86.5],[35.24,54.6],[-45.25,-28.18],[-43.86,-61]])round(x,z,2.84,.674,4.261,0x74918c,8)
  if(!window.UnionMarket?.active)for(let i=0;i<18;i++)B(-40+4.07*i,2.495,-102,3.524,.7,2.781,i%7?white:stone)
  return
 }
 if(near&&k.phases)k.phases(grounds,stage,market,furniture,playground,sculpture)
 else if(near){grounds();stage();market();furniture();playground();sculpture()}
 else{
  const phase=k.phases||(fn=>fn())
  phase(grounds)
  phase(function pavilion(){
    if(!window.UnionPavilion?.active){
     B(0,2.51,-72.38,29.22,4.99,8.56,buff)
     B(-.44,7,-72.38,8.26,4.872,9.55,sand)
     B(-.44,9.481,-72.38,8.567,.872,10.058,red)
    }
    B(31.498,1.642,-72.218,8.633,3.299,8.569,buff)
    round(40.628,41.82,.113,2.787,2.167,pine,8)
    round(-.4,-5.5,.023,30.59,.145,pale,8);round(-.4,-5.5,.117,1.57,3.53,bronze,12)
    for(let [x,z] of [[-21.5,86.5],[35.24,54.6],[-45.25,-28.18],[-43.86,-61]]){
     let a=x< -34?.69:1
     round(x,z,2.93,.318,4.92*a,pine,12)
     k.add(new T.ConeGeometry(4.9*a,1.03,12).translate(x,3.762,z),0x799495)
     for(let s of [-1,1])B(x+s*2.075*a,1.59,z,.19,3.27,.19,pine)
    }
  })
  phase(function equestrian(){
    G(-.3,.118,64.6,0,monumentKit().equestrian)
  })
  phase(function monuments(){
    for(let [x,z,w,h,d] of [[-2.5,-41.4,2.91,3.5,2.743],[35.8,4.8,1.82,2.25,2.33],[-55.5,72.9,.78,1.154,1.981],[-43.1,-4.8,1.86,2.91,2.41]]){
     if(x===-43.1){
       round(x,z,.014,.37,1.65,0xa47b6a,12)
       round(x,z,.353,.793,1.064,0x906458,8)
       round(x,z,1.137,1.817,.644,bronze,8)
     }else{
       B(x,h*.49,z,w*.77,h,w*.77,buff)
       B(x,h*.116,z,w,h*.221,w,grey)
       B(x,h,z,w*.6,.11,w*.6,bronze)
     }
     round(x,z,h,.42*d,.098*d,bronze,6)
     ball(x,h+.58*d,z,.153*d,.318*d,.127*d,bronze,bud)
     ball(x,h+.928*d,z,.073*d,.087*d,.073*d,patina,bud)
    }
  })
  phase(market)
 }
}
const rect=(x,z,w,d)=>[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]
const walls=[garden,rect(-2.5,-41.4,1.399,1.369),rect(-55.5,72.9,.467,.513),rect(35.8,4.8,.892,.866),rect(-43.1,-4.8,1.07,1.09)]
for(let t=196;t<344;t+=4)walls.push([polar(8.14,t),polar(8.14,t+4),polar(8.74,t+4),polar(8.74,t)])
for(let [x,z,a] of chessTables){
 const area=poly=>walls.push(poly.map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]))
 area(rect(0,0,.512,.412))
 for(let sign of [-1,1])area(rect(.935*sign,0,.214,.219))
}
for(const [i,[x,z,a]] of artists.entries()){
 const area=poly=>walls.push(poly.map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]))
 area(rect(0,.013,1.11,.42))
 area(rect(0,-1.164,1.095,.154))
 area(rect(0,-.667,.942,.227))
 const s=i%2?-1:1
 area(rect(-.741*s,.784,.344,.129))
 if(i===1||i===3)area(rect(.445*s,.78,.522,.136))
}
const marketWalls=[]
for(let [x,z,a] of stalls.concat(tents))
 marketWalls.push(rect(0,.541,1.35,.421).map(([u,v])=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]))
walls.push(...marketWalls)
for(let [x,z,theta,s] of [[-21.5,86.5,-.732,1],[35.244,54.6,2.62,1],[-45.258,-28.18,pi,.69],[-43.86,-61,0,.73]])
 walls.push(rect(0,0,2.94*s,2.354*s).map(([u,v])=>[x+u*cos(theta)+v*sin(theta),z-u*sin(theta)+v*cos(theta)]))
walls.push(Array.from({length:16},(_,i)=>[-.4+sin(i*pi/8)*3.751,-5.5+cos(i*pi/8)*3.751]))
walls.push(Array.from({length:16},(_,i)=>[-43.1+1.477*sin(i*pi/8),-4.8+1.477*cos(i*pi/8)]))
L.union={label:'Union Square Park',bins:['1016108','1089484','1090084'],lon:-73.9903291008273,lat:40.73587687951276,north:29,w:130,depth:236,h:31,walls,growth,
 benches,marketWalls,chessTables,artists,phased:true,phaseMid:true,
 walk(x,z){
  if(x< -66||x>50||z< -116||z>116||!inPoly(park,x,z))return null
  if(z< -66&&z> -81&&abs(x)<16.6){
   const h=window.UnionPavilion?.walk?.(x,z)
   if(Number.isFinite(h))return h
  }
  if(hypot(x+.3,z-64.6)<5.76)return .118
  if(x< -51&&z>70&&z<80&&inPoly(gandhiBed,x,z))return .078
  return beds.some(p=>inPoly(p,x,z))?.108:.035
 },
 build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>model(k,lod))}
}
window.UnionMarket?.attach?.(L.union)
window.UnionPavilion?.attach?.(L.union)
})()

