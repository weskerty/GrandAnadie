// The Terrace at the head of the Mall. Dimensions, dates and caveats in research/bethesda.md.
;(()=>{
 const PI=Math.PI, TAU=2*PI, {sin,cos,min,max,abs,sqrt,atan2}=Math
 const sides=[-1,1], X=11.375, span=3.25, H=6.06, F=.54
 // Local spans follow the 2017 LiDAR returns. The lens over the third
 // coffer, the urns above the landing and the Mall parapet share this axis.
 const FRONT=52.92,REAR=82.6,rearEdge=REAR+.35
 const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 const half=21.64, CROSS=(FRONT+REAR)/2, aisle=span, hall=1.5*aisle, bay=(REAR-FRONT)/10
 // The full 142 ft balustrade brackets two straight end platforms.
 // Only the central 87 ft girder spans open water.
 // Two broadside views of the Lake (CPC, summer 2017 and winter 2019)
 // put the parapet crest about one metre above the two inner urns.
 // Ease out to those posts before rolling down onto the surveyed paths.
 const archHalf=13.2588,wingTop=1.97,landingTop=.781,crown=2.938
 function bowRise(z){
   const v=abs(z)
   if(v>archHalf){
     const t=(v-archHalf)/(half-archHalf)
     return wingTop-(wingTop-landingTop)*t*(.36+.64*t*(2-t))
   }
   const u=(v/archHalf)**2
   return crown-(crown-wingTop)*u*(1.65-.65*u)
 }
 // A separate elliptical curve turns down into the wet abutment shoe.
 const soffit=z=>{
   const u=(z/archHalf)**2
   return -.139+2.703*sqrt(max(0,1-u))*(1-.095*u)
 }
 const bowNorth=[
   [21.64,-2.214,2.272],[22.74,-1.854,3.258],[23.89,-1.31,3.797],
   [25.06,-.81,4.566],[26.188,-.221,5.223],[27.3,.445,6.238]
 ]
 const bowSouth=[
   [21.64,-2.211,2.273],[22.74,-1.82,2.214],[23.89,-1.879,2.219],
   [25.06,-2.033,2.218],[26.188,-2.16,2.222],[27.3,-2.516,2.221]
 ]
 const apronRise=v=>.017+(landingTop-.017)*(1-smooth(half,27.3,v))
 function bridgeApproach(x,z){
   const v=abs(z)
   if(v<=half||v>27.3)return null
   const points=z>0?bowSouth:bowNorth
   for(let i=1;i<points.length;i++){
     const [p,a,b]=points[i-1],[q,c,d]=points[i]
     if(v>q)continue
     const t=(v-p)/(q-p)
     if(x<a+(c-a)*t-.012||x>b+(d-b)*t+.012)return null
     return apronRise(v)
   }
   return null
 }
 const circ=(r,n)=>Array.from({length:n},(_,i)=>[r*sin(TAU*i/n),r*cos(TAU*i/n)])
 // Bow Bridge Boat Landing. The reconstruction follows the east-bank
 // plan and keeps the trunk at (+22.875,-14.496) outside the rail.
 const landingX=25.542,landingZ=-12.58,landingAngle=-Math.acos(.67)
 const dc=cos(landingAngle),ds=sin(landingAngle)
 const dock=(u,v)=>[landingX+dc*u+ds*v,landingZ-ds*u+dc*v]
 function withinDock(x,z,m=0){
   const X=x-landingX,Z=z-landingZ
   if(abs(X)>4+m||abs(Z)>4+m)return false
   const v=ds*X+dc*Z
   return v>=-1.23-m&&v<=2.165+m&&abs(dc*X-ds*Z)<=2.577+m
 }
 function landingClearance(x,z,r=0){
   const u=x+1074.0568516,v=z+6315.581916
   if(abs(u)>45||abs(v)>45)return false
   return withinDock(.44563512*u-.89521469*v,.89521469*u+.44563512*v,.27+r)
 }
 const urnStations=[-20.96,-13.57,13.57,20.96]
 const bowWalls=sides.map(s=>rect(s*2.233,0,.204,2*half))
 for(let x of sides)for(let z of urnStations)bowWalls.push(rect(x*2.266,z,.697,.699))
 for(let points of [bowSouth,bowNorth]){
   const s=points===bowNorth?-1:1
   for(let j=1;j<points.length-1;j++){
     const a=points[j-1],b=points[j]
     for(let i=1;i<=2;i++){
       const p=a[i],q=b[i]
       bowWalls.push([[p-.087,a[0]*s],[p+.087,a[0]*s],[q+.087,b[0]*s],[q-.087,b[0]*s]])
     }
   }
 }
 for(let x of [-.578,1.812])bowWalls.push(rect(x,-22.588,.211,.211))
 function dockWall(x,z,w,d){
   bowWalls.push(rect(x,z,w,d).map(([u,v])=>dock(u,v)))
 }
 for(let s of sides){
   dockWall(s*2.193,.473,.656,3.02)
   for(let v of [-.928,1.969])dockWall(s*1.602,v,1.856,.246)
 }
 dockWall(.816,-1.253,.103,.692)
 const walls=[circ(14.57,64)]
 for(const s of sides){
   walls.push(rect(s*23.03,46.85,.85,40),rect(s*X,50.17,.82,19.3),rect(s*5.72,92,.963,18.75))
   for(let i=0;i<3;i++)walls.push(rect(s*(i+.5)*span,FRONT,.53,.76))
   walls.push(rect(s*.5*aisle,REAR,.59,.87))
   walls.push(rect(s*16.7,26.83,9.4,.8))
   walls.push(rect(s*5.72,104.21,.927,6.48),rect(s*10.285,REAR,9.138,.6),rect(s*22.126,REAR,1.91,.59))
   walls.push(rect(s*16.58,-23.18,13.41,.91),rect(s*20.36,-19.84,.46,.46))
   for(let t of sides)walls.push(rect(s*22.45,t*17.05,.512,9.3))
 }
 const clamp=t=>max(0,min(1,t))
 const low=41.74,mid=48.38,resume=53.04,high=59.81
 function steps(z){return F+(H-F)*.5*(clamp((z-low)/(mid-low))+clamp((z-resume)/(high-resume)))}
 // The 2017 NOAA returns place the lower gallery at 17.7 m, the
 // intermediate landing at 20.4 m and the crossing at about 23 m.
 // The 16 m city grid originally continued the lake datum under
 // both banks and much of the Mall. Restore the upper grade once
 // for paths, cast shadows, crowds, benches and all levels of trees.
 function relief(values,head){
   for(let Z=-6160;Z<=-5984;Z+=16)for(let X=-1008;X<=-752;X+=16){
      const p=X+920.2821746,q=Z+6223.9724531
      const x=.960803*p-.277232*q,z=.277232*p+.960803*q
      if(z<=90.4||z>=211||abs(x)>=74)continue
      const w=(1-smooth(31,74,abs(x)))*(1-smooth(167,211,z))
      const y=23.02+.01*max(0,z-123)+.000186*x*x
      const i=head(X,Z),rise=(y-17.3)*clamp((z-90.4)/18)
      values[i]+=Math.round(w*max(0,1730+rise*100-values[i]))
   }
   // Hold the three cells beneath the stair clear of its walking surface.
   values[head(-896,-6128)]=2011
   values[head(-880,-6128)]=2162
   values[head(-896,-6112)]=2340
   // Terrace Drive crosses over the lower terrace. Restore the rolling
   // shoulders of the two approaches that the broad lake-level pad cut
   // through. Sampled on the same 16 m lattice as the adjoining roads.
   // Heights in cm include the road subgrade and leave the low paths
   // and the body of the arcade open under the separate bridge deck.
   const rows=[
      [-992,-6176,2165,2200,2109,1838],
      [-992,-6160,2300,2370,2317,2261],
      [-992,-6144,2210,2240,2265,2306],
      [-992,-6128,2134,2190,2247,2297,2267],
      [-992,-6112,2115,2162,2229,2291,2310],
      [-992,-6096,2090,2157,2241,2299,2311],
      [-976,-6080,2140,2209,2273,2313],
      [-976,-6064,2141,2207,2252,2304],
      [-864,-6208,2100,2242,2221,2110],
      [-864,-6192,2178,2333,2267,2186,2141],
      [-864,-6176,2305,2321,2270,2214,2169],
      [-864,-6160,2288,2327,2285,2238,2246],
      [-864,-6144,2275,2329,2341,2379,2456],
      [-848,-6128,2361,2435,2464,2501],
      [-848,-6112,2348,2412,2457],
      [-848,-6096,2337,2337]
   ]
   for(const [X,Z,...row] of rows)for(let j=0;j<row.length;j++){
      const i=head(X+j*16,Z)
      values[i]=max(values[i],row[j])
   }
 }
 let terrain=()=>0
 function init(k,b){
   const h=k.height,c=cos(b.ry),s=sin(b.ry),origin=h(b.x,b.z)
   terrain=(x,z)=>h(b.x+c*x+s*z,b.z-s*x+c*z)-origin
 }
 const first=85.475,lower=92.82,upper=98.2,last=104.69,landing=3.14,headway=4.911
 function portal(z){
   return F+(landing-F)*clamp((z-first)/(lower-first))+(headway-landing)*clamp((z-upper)/(last-upper))
 }
 function approach(z,x){
   return headway+(terrain(x,107.5)+.033-headway)*clamp((z-last)/(107.5-last))
 }
 // The drive is raised above the gallery. Keep its flanking lawns,
 // footpaths and the two approaches from the Mall on the same grade.
 // Samples follow the edges of the local NYC walk and roadbed polygons.
 const northRuns=[
   [[53.42,23.8,2.57],[54.51,34,2.21],[54.66,44,2.13],[53.25,48.61,2.16],
    [50.5,52.38,2.25],[47.21,55.51,2.073],[43.09,58.03,2.214],[39,59.84,2.34],
    [35.24,61.02,2.181],[30.11,62.27,2.56],[24.8,62.21,2.49],[21.26,62.1,2.32]],
   [[55.89,23.6,2.95],[57.19,33,2.484],[57.34,42.44,2.583],[55.73,47.42,2.614],
    [51.12,52.962,2.209],[47.16,56.24,2.09],[43.12,58.423,2.157],[38.68,59.94,2.35],
    [34.89,61.13,2.37],[30.26,62.38,2.66],[24.91,62.64,2.515],[21.26,62.64,2.5]]
 ]
 const westRun=[[56,90.4,2.57],[49.52,94.08,1.932],[45.92,97.03,1.721],
    [43.94,99.11,1.53],[40.48,103,1.418],[37.41,107.1,1.47],[35.8,109.5,1.53]]
 function pathDistance(points,u,z){
   let d=99
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],x=b[0]-a[0],v=b[1]-a[1]
     const t=clamp(((u-a[0])*x+(z-a[1])*v)/(x*x+v*v))
      const dx=a[0]+x*t-u,dz=a[1]+v*t-z
      d=min(d,sqrt(dx*dx+dz*dz)-a[2]-(b[2]-a[2])*t)
   }
   return d
 }
 function route(s,u,z){
   if(z<67)return min((s>0?61.11+.073*u:61.081+.053*u)-z,pathDistance(northRuns[s>0?1:0],u,z))
   return min(z-(s>0?84.28:84.07),abs(u-(s>0?18.522:17.49))-(s>0?2.49:2.105),
     max((s>0?104.92:105.814)-z,u-(s>0?35.34:28.78)),s<0?pathDistance(westRun,u,z):99)
 }
 function smooth(a,b,value){
   const q=clamp((value-a)/(b-a))
   return q*q*(3-2*q)
 }
 function grade(u,z,s,distance){
   const top=u<=23.03?H:driveSurface(u,z<67?66.67:rearEdge,s)+driveCurb(u)-.019
   let h,edge
   if(z<67){
     // A little below the flanking stair coping at both landings.
     const base=.414*smooth(26.56,39.61,z)+2.809*smooth(39.5,49.31,z)+2.837*smooth(50.58,60.71,z)
     const q=1-smooth(23,44,u),earth=terrain(s*u,z)
     const t=smooth(49.01,65.7,z)
     h=max(earth,(base*q+earth*(1-q))*(1-t)+top*t)
     edge=min(56-u,z-26.56)
   }else{
     const t=smooth(88.3,107.5,z),base=terrain(s*u,z)
     const h0=top,h1=terrain(s*u,107.5)
     const lip=1-smooth(35,56,u)*smooth(rearEdge,93,z)
     // The southern seam crosses the city grid diagonally. End the
     // paved side of the bank 32 mm above it, like the Mall footway.
     h=base+max(0,h0+(h1-h0)*t-base)*lip+.013*smooth(101,107.5,z)
     edge=min(56-u,107.5-z)
   }
   // Feather into the existing, slightly sunken turf while keeping
   // the raised asphalt above its original survey surface at the join.
   if(edge<2.8)h-=.229*(1-smooth(0,2.8,edge))*smooth(.824,1.931,distance??route(s,u,z))
   const lip=smooth(29.6,46.1,u)*(1-.427*smooth(54.25,56,u))
   if(z<67)h+=lip*(s<0?.057:.061)*(1-smooth(60,66.67,z))
   else if(s<0)h+=lip*.018*smooth(rearEdge,90,z)*(1-smooth(104,107.5,z))
   return .019+h
 }
 function bank(x,z){
   const u=abs(x)
   if(u>56)return null
   if(u>=23&&z>=26.56&&z<66.67||u>=5.713&&z>rearEdge&&z<=107.5)return grade(u,z,x<0?-1:1)
   return null
 }
 function groundDelta(x,z){
   const p=x+920.2821746,q=z+6223.9724531
   if(q>108&&q<211){
     const rise=window.Landmarks.mall?.groundDelta?.(x,z)
     if(rise>0)return rise
   }
   if(abs(p)>86||q<9||q>122)return 0
   const u=.960803*p-.277232*q,v=.277232*p+.960803*q
   const pad=bank(u,v)
   return pad===null?0:max(0,pad-terrain(u,v))
 }
 const curbPosts=[1.43,4.288,7.998,13.95,16.765,19.612,22.202]
 function block(x,z,y){
   const u=abs(x)
   if(abs(u-5.716)<.638&&z>106.86&&z<108.13)return true
   if(y>5.04){
     if(abs(u-8.67)<.253&&abs(z-(REAR-.591))<.253)return true
     if(abs(x-22.202)<.309&&abs(z-79.548)<.297)return true
     if((abs(u-X)<.596||abs(u-23.08)<.596)&&abs(z-56.67)<3.988)return true
     // Isolate moving traffic and refreshment furniture from the
     // gallery below. Only the cart itself blocks the exposed deck.
     if(abs(x+7.998)<.872&&abs(z-67.758)<.301)return true
     if(abs(x-4.288)<.963&&abs(z-67.63)<.337)return true
     if(x>9.725&&x<12.274&&abs(z-67.666)<.377)return true
     if(abs(x-7.32)<1.207&&abs(z-66.19)<.623)return true
     if(abs(z-68.205)<.233)for(let i=0;i<curbPosts.length;i++){
        if(abs(u-curbPosts[i])<.238)return true
     }
     if(u<X+.27&&abs(z-FRONT)<.48)return true
     if(u<6.2&&abs(z-REAR)<.42)return true
   }else{
     if(abs(z-40.04)<.693&&(abs(u-X)<.672||abs(u-23.06)<.672))return true
     if(abs(z-48.976)<.626&&(abs(u-X)<.613||abs(u-23.06)<.613))return true
     if(abs(z-26.83)<.603&&(abs(u-11.989)<.611||abs(u-21.548)<.611))return true
     // Five lateral arches into each loggia. Nothing spans the middle
     // of the walk from the Mall stairs to the three central portals.
     if(z>CROSS-.52&&z<REAR+.449&&u>hall-.58&&u<X+.1)return true
     if(z>FRONT+.16&&z<=CROSS&&u>X-.877&&u<X+.1)return true
     if(abs(u-hall)<.49&&z>FRONT+.86&&z<CROSS){
       const j=Math.round((z-FRONT)/bay)
       if(j>0&&abs(z-FRONT-j*bay)<.442)return true
     }
     if(abs(z-REAR)<.49&&abs(u-.5*aisle)<.42)return true
     if(abs(z-FRONT)<.503&&u<X&&abs(u%span-.5*span)<.383)return true
   }
   return false
 }
 function curbLevel(u){
    return u<5.05?.032:u<9.76?.139:u<12.73?.221:.126
 }
 function driveGrade(u,z){
    if(z>79.36)return H+.015
    if(z>=78.975)return H+.071
    if(z>=68.445)return H+.02
    if(z>=67.984&&u<22.94)return H+curbLevel(u)
    return H+.002
 }
 // The carriage uses the road above the gallery at every approach.
 // This is a road-only sample. Walkers retain both levels below.
 // Sample both the renderer and the tyres against the very same
 // polygonal kerbs. The two sides bend by different amounts.
 const roadBands=[
    [23.03,68.445,68.445,78.975,78.975],
    [26.81,68.5157,68.5594,78.7174,78.9093],
    [34,68.6529,68.8706,78.3923,78.9527],
    [42,68.81,69.3611,78.2844,79.2603],
    [47,68.9106,69.7448,78.3527,79.5913],
    [50,68.9717,70.0035,78.4439,79.8411],
    [53,69.0335,70.2836,78.5726,80.1293],
    [55,69.0751,70.4822,78.6794,80.3428],
    [56,69.096,70.585,78.739,80.456]
 ]
 function kerb(u,j){
   if(u<=23.03)return roadBands[0][j]
   if(u>=56)return roadBands[8][j]
   let i=1
   while(u>roadBands[i][0])i++
   const p=roadBands[i-1],q=roadBands[i]
   return p[j]+(q[j]-p[j])*(u-p[0])/(q[0]-p[0])
 }
 const driveNorth=(u,s)=>kerb(u,s<0?1:2),driveSouth=(u,s)=>kerb(u,s<0?3:4)
 // Continuous on to the packed asphalt. City road height is 145 mm
 // below the walk grid. The two open drive ends meet its actual slope,
 // with just enough cover to prevent the old triangles showing through.
 function driveSurface(u,z,s,ground){
   if(u<=23.03)return H+.02
   const t=(u-23.03)/32.97
   const crown=H+.02-t*t*(s<0?.716:.292*t)
   if(u<=45)return crown
   const road=(ground??terrain(s*u,z))-.145+.004+.005*clamp((56-u)*2)+.033*clamp((56-u)/3)
   return road+max(0,crown-road)*(1-smooth(45,56,u))
 }
 const driveCurb=u=>.145*smooth(23.03,26.81,u)+.005*clamp((u-55.5)*2)
 function driveHeight(x,z,height){
   if(x< -962||x> -838||z< -6178||z> -6125)return null
   const p=x+920.2821746,q=z+6223.9724531
   const a=.9608028000388*p-.2772327171125*q,u=abs(a),v=.2772327171125*p+.9608028000388*q,s=a<0?-1:1
   if(u>56||v<driveNorth(u,s)||v>driveSouth(u,s))return null
   return 17.3+driveSurface(u,v,s,u>45&&height?height(x,z)-17.3:null)
 }
 function walk(x,z,y){

   const u=abs(x)
   const raised=bank(x,z)
   if(raised!==null)return raised
   if(z>=66.67&&z<=rearEdge&&u>=23.03){
     if(u>56)return null
     const s=x<0?-1:1
     return driveSurface(u,z,s)+(z<driveNorth(u,s)||z>driveSouth(u,s)?driveCurb(u):0)
   }
   if(z>=REAR&&z<107.5&&u<5.71)return z<last?portal(z):approach(z,x)
   if(z>=40.64&&z<=rearEdge&&u<=23.15){
     if(u>X)return z<59.81?steps(z):driveGrade(u,z)
     if(z>FRONT-.32&&y>5.04)return driveGrade(u,z)
     return F
   }
   if(u<=23.1&&z>=25&&z<=40.64)return .037+(F-.037)*clamp((z-26.56-3.65*max(0,1-x*x/100))/1.1)
   if(u<=23.1&&z>-23.7&&z<25)return .037
   return null
 }
 const resources=new WeakMap()
   // Project the gallery's openings into the ceiling and floor. A slight
   // normal change from one old tile to the next breaks up the reflected
   // light. Occlude the back of the loggia when viewed obliquely.
   const galleryVertex=`
        #include <uv_vertex>
        btRoom=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
   `
    // Approximate the bounded daylight entering from each end, including
    // the change of section at the loggia. Reflected shafts are evaluated
    // analytically so they survive off-screen, even at the small render
    // scales used while streaming. The arch softens with the ray length.
    const galleryCode=`
      varying vec2 btRoom;
      uniform vec3 btSky;
      // Distance in metres to the suspended pair of uplights.
      vec2 lampPoint(vec2 p){
         float x=abs(p.x);
         return vec2(min(abs(x-1.625),min(abs(x-4.116),abs(x-8.125))),mod(p.y-${FRONT},${bay.toFixed(3)})-${(bay*.5).toFixed(3)});
      }
      float galleryDaylight(vec2 p){
        float portal=max(0.,min(p.y-${FRONT},${REAR}-p.y));
        return 1./(1.+.242*portal*portal);
      }
      float lightThroughPortal(vec3 d,vec2 p,float startHeight,float bump){
        float axis=dot(d.xz,vec2(.277232,.960803));
        float crossAxis=dot(d.xz,vec2(.960803,-.277232));
        float along=max(.075,abs(axis));
        float stepZ=max(0.,axis>0.?p.y-${FRONT}:${REAR}-p.y);
        float scatter=step(startHeight,1.);
        vec2 offset=vec2(crossAxis+bump*.027,abs(d.y)+bump*.031)/along;
        float x=p.x-stepZ*offset.x;
        float y=startHeight-stepZ*offset.y*sign(startHeight-1.);
        float u=abs(fract(x/3.25+.5)-.5)*3.25;
        float limit=axis>0.?11.375:4.875;
        float blur=.17+min(1.15,stepZ*(.026+.025*scatter)/along);
        float clear=1.327-length(vec2(u,max(0.,y-2.72)));
        float aperture=1.-smoothstep(-blur,blur,abs(x)-limit);
        aperture*=smoothstep(-blur,blur,min(clear,y+.122));
        float mid=p.y-${CROSS.toFixed(2)};
        if(mid*axis>0.){
          float gate=abs(p.x-abs(mid)*offset.x);
          aperture*=1.-smoothstep(4.21-blur,4.69+blur,gate);
        }
        // The secondary opening looks at a staircase, not sky at grade.
        if(axis<0.)aperture*=.28+.47*smoothstep(.7,3.3,y);
        return aperture*abs(axis);
      }
   `
 function materials(k,bow){
   const key=k.shared||k
   const old=resources.get(key)
   if(bow?old?.boards:old?.ceiling)return old
   // Paint in small CPU jobs. A cancelled build never exposes a partially
   // painted texture to the next group or the other side of the Lake.
   const phases=k.phases||((...steps)=>{for(const step of steps)step()})
   const out={granite:old?.granite}
   function publish(){
     phases(function finishPaint(){resources.set(key,Object.assign({},resources.get(key),out))})
     return out
   }
   const {T}=k,rand=k.rng(bow?88442:74439)
   const sky=k.daylight?.uniforms?.nySkyLight||{value:new T.Color(1,1,1)}
   function tile(w,h,meters,draw,roughness=.8,opts={}){
     const canvas=document.createElement('canvas')
     canvas.width=w;canvas.height=h
     phases(function paintTile(){draw(canvas.getContext('2d',{willReadFrequently:true}),w,h)})
     const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     map.wrapS=map.wrapT=T.RepeatWrapping
     if(meters)map.repeat.set(1/meters,1/meters)
     return new T.MeshStandardMaterial({map,roughness,...opts})
   }
   function grime(c,w,h,power){
     // Read the CPU canvas once, then advance the RNG in short strips
     // without writing its intermediate states back into the job closure.
     let seed=171+rand()*65533|0,image
     const step=49152*4
     phases(function readStone(){image=c.getImageData(0,0,w,h)})
     for(let start=0;start<w*h*4;start+=step)phases(function stoneGrain(){
       const d=image.data,end=min(d.length,start+step)
       let state=seed|0
       for(let i=start;i<end;i+=4){
         state=Math.imul(1664525,state)+1013904223|0
         const a=power*(((state>>>24)+((state>>>10)&255))*.00392-.942-((state&127)?0:1.6))|0
         d[i]+=a;d[i+1]+=a;d[i+2]+=a
       }
       seed=state
     })
     phases(function writeStone(){c.putImageData(image,0,0);image=null})
   }
   // A deferred 2D context can charge the full cost of a painted panel
   // to its first read. Drain completed strokes between short jobs while
   // retaining the vector paths, clip state and exact paint sequence.
   function paintDetail(c,job){
     phases(function strokeSet(){
       if(job.next().done)return
       c.getImageData(0,0,1,1)
       phases(strokeSet)
     })
   }
   function* weather(c,w,h,power){
     for(let i=0;i<3;i++){
       washes(c,w,h,24)
       yield
     }
     grime(c,w,h,power)
   }
   function washes(c,w,h,n=72){
      for(let i=0;i<n;i++){
       let x=w*rand(),y=h*rand(),r=w*(.001+.141*rand())
       let g=c.createRadialGradient(x,y,0,x,y,r)
       g.addColorStop(0,rand()<.56?'#3b2a1c13':'#fff8eb0b');g.addColorStop(1,'#75664c00')
       c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
     }
   }
   out.granite||=tile(384,384,2.97,(c,w,h)=>{
      c.fillStyle='#b5a28c';c.fillRect(0,0,w,h)
      washes(c,w,h);grime(c,w,h,31)
   })
   if(!bow){
   // Three tones of the same carved sandstone. Let the stains continue
   // from the raised mouldings onto the returns, even on short arch ribs
   // whose generated strip UVs have different scales.
    const cut=tile(384,384,0,(c,w,h)=>{
     c.fillStyle='#c1bbae';c.fillRect(0,0,w,h)
     const r=k.rng(813947)
     for(let i=0;i<264;i++){
       const x=r()*w,y=r()*h,b=2+r()*23,d=b*(.6+r()*3)
       const g=c.createRadialGradient(0,0,0,0,0,1)
       g.addColorStop(0,r()<.61?'#31281246':'#ffede030');g.addColorStop(1,'#75664c00')
       for(let a of [x,x>w*.5?x-w:x+w])for(let v of [y,y>h*.5?y-h:y+h]){
         if(a< -b||a>w+b||v< -d||v>h+d)continue
         c.save();c.translate(a,v);c.scale(b,d);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
       }
     }
     grime(c,w,h,29)
   })
   const carve=hue=>{
     const m=cut.clone()
     m.name='Bethesda · carved sandstone '+hue.toString(16)
     m.color.setHex(hue)
      m.customProgramCacheKey=()=>'BethesdaCarving10'
     m.onBeforeCompile=s=>{
       s.uniforms.btSky=sky
       s.vertexShader='varying vec3 carving; varying vec2 rockUV;\n'+s.vertexShader.replace('#include <uv_vertex>',`
          #include <uv_vertex>
          vec2 localP=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
          carving=vec3(localP.x,position.y-17.3,localP.y);
          // Keep coordinates independent of the changing vertex normals
          // on curls and leaves. The earlier projection stretched across
          // many repeats at the edges of small three-dimensional carvings.
          rockUV=vec2(localP.x+.78*localP.y,carving.y+.16*localP.x-.29*localP.y)*.662;
       `)
       s.fragmentShader='uniform vec3 btSky; varying vec3 carving; varying vec2 rockUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`
          vec3 n=texture2D(map,rockUV).rgb;
          vec3 q=texture2D(map,rockUV*vec2(.719,.249)+.396).rgb;
          float drip=texture2D(map,rockUV*vec2(2.851,.721)+.163).r;
          float fleck=texture2D(map,rockUV*3.726+.348).r;
          float y=carving.y-.54;
          float portal=min(carving.z-${FRONT},${REAR}-carving.z);
          float arcade=smoothstep(-.452,.217,portal)*(1.-smoothstep(4.863,5.213,y))*(1.-smoothstep(11.,11.78,abs(carving.x)));
          float contact=1.-smoothstep(.026,.649,carving.y+.62*(n.r-.42));
          float water=1.-smoothstep(.318,.48,q.g*.76+.24*drip);
          float shadeBase=.31*contact+.75*water;
          float worn=1.-smoothstep(.27,.492,n.g*.26+q.g*.58+drip*.16-.163*contact);
          vec3 patina=mix(vec3(1.),vec3(.645,.667,.362),worn*.488);
          float pores=1.-smoothstep(.18,.311,fleck);
          float age=clamp(.459+.345*n.r+.286*q.r+.168*drip+.313*fleck,.543,1.22);
          vec3 aged=patina*age*(1.-.23*pores-.099*shadeBase);
          diffuseColor.rgb*=aged*(1.-.271*contact);
          // The long stair cheeks are cut in large sandstone blocks.
          // Water darkens the joint under each wash and the outer foot.
          float outer=abs(carving.x);
          // Radially cut voussoirs, key joints and a narrow pale arris
          // on the public facade. Leave the interior soffit continuous.
          float facadeAA=clamp(.61*length(fwidth(carving.xy)),.004,.044);
          if(abs(carving.z-52.47)<.33&&outer<11.26&&y>2.652&&y<4.664){
             vec2 a=vec2(abs(mod(carving.x+1.625,3.25)-1.625),y-2.72);
             float r=length(a);
             float rim=smoothstep(1.284,1.315,r)*(1.-smoothstep(1.542,1.61,r));
             float index=atan(a.x,a.y)*4.774648;
             float t=fract(index);
             float m=abs(t-.5)*r*.20944;
             float aa=facadeAA;
             float seam=1.-smoothstep(.0,.009+aa,m+.013*(n.r-.436));
             float lip=1.-smoothstep(.001,.008+aa,abs(m-.017));
             float weather=fract(floor(index+.5)*.716+floor(outer/3.25)*.37);
             float dye=.926+.154*weather-.57*seam+.125*lip;
             diffuseColor.rgb*=mix(1.,dye,rim*smoothstep(-.058,.026,a.y));
          }
          if(outer>10.63&&carving.z>39.21&&carving.z<60.79){
             float v=carving.z,h=carving.y;
             float stair=.54+2.76*(smoothstep(41.49,48.58,v)+smoothstep(52.39,60.12,v));
             float contact=1.-smoothstep(-.12,.437,h-stair+.226*(drip-.49));
             float wash=1.-smoothstep(.031,.591,abs(h-5.663)+.442*(drip-.47));
             float damp=1.-smoothstep(.21,.663,.641*n.g+.359*drip);
             diffuseColor.rgb*=mix(vec3(1.),vec3(.603,.69,.427),damp*(.103+.54*contact+.182*wash));
             diffuseColor.rgb*=1.-.32*contact-.121*wash;
             if(v>52.813&&h>6.53){
                // A small rose-coloured breccia disc between pale tablets.
                vec2 p=vec2(v-56.67,h-7.341);
                float mask=1.-smoothstep(.466,.486,length(p));
                float vein=1.-smoothstep(.012,.062,abs(n.r-.37-.53*(fleck-.379)));
                vec3 marble=mix(vec3(.342,.212,.158),vec3(.559,.426,.391),vein);
                diffuseColor.rgb=mix(diffuseColor.rgb,marble*age,mask);
             }else if(v>41.1&&h<5.83){
                vec2 block=vec2((v-53.73)*.4167,(h-2.631)*1.084);
                block.x+=.5*mod(floor(block.y),2.);
                vec2 edge=abs(fract(block+.5)-.5)*vec2(2.4,.923);
                float seam=min(edge.x,edge.y)+.016*(fleck-.455);
                float incise=1.-smoothstep(.001,.012,seam);
                float bead=1.-smoothstep(.001,.008,abs(seam-.019));
                float wear=fract(floor(block.x)*.754+floor(block.y)*.317);
                diffuseColor.rgb*=.927+.121*wear-.382*incise+.075*bead;
             }
          }
          if(carving.z>${(REAR-.76).toFixed(2)}){
            // Under the elms the return walls acquire a cooler cast, with
            // mineral staining beneath the high coping and at soil level.
            float rain=smoothstep(${(REAR-.76).toFixed(2)},${(REAR+.233).toFixed(3)},carving.z);
            float foot=.54+2.6*smoothstep(85.3,92.98,carving.z)+1.77*smoothstep(98.,104.81,carving.z);
            float edge=1.-smoothstep(-.12,1.07,carving.y-foot+.647*(drip-.44));
            float moss=smoothstep(.32,.53,.581*q.g+.419*drip);
            float runoff=1.-smoothstep(.004,.48,abs(carving.y-5.674)+.237*(q.g-.56));
            vec3 mineral=mix(vec3(.737,.791,.657),vec3(.957,1.035,1.042),moss);
            diffuseColor.rgb*=mix(vec3(1.),mineral*(1.-.256*edge-.251*runoff),rain);
          }
          if(arcade>0.){
            // Compress the skylight between the two rows of piers. Warm
            // light returns from the Minton panels onto the archivolts.
            // A narrow skylight, then a long run of deep shadow. Each
            // pier shields the inner face of its neighbour from the sky.
            float well=1.-1./(1.+.67*max(0.,portal));
            float shaft=smoothstep(.11,1.28,y+.145*(n.r-.46))*(1.-smoothstep(1.87,2.42,y));
            float cornice=smoothstep(2.56,2.672,y)*(1.-smoothstep(2.68,2.79,y));
            float toe=smoothstep(-.047,.185,y+.081*(drip-.5));
            float eave=smoothstep(2.37,4.84,y);
            float facing=.5+.5*cos(${(TAU/bay).toFixed(4)}*(carving.z-${(FRONT+bay*.5).toFixed(3)}));
            vec3 shadow=mix(vec3(.463,.421,.396),vec3(.315,.291,.221),well);
            vec3 bounce=vec3(.538,.294,.081)*(eave*eave)*(.223+.777*facing*facing);
            float sill=.233+.767*toe;
            float flank=.529+.449*shaft+.268*cornice+.133*eave;
            diffuseColor.rgb*=mix(vec3(1.),(shadow*flank+bounce)*sill*(1.19-.19*age),arcade);
          }
       `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          float pits=.112*fleck+.06*drip;
          normal=normalize(normal+vec3(dFdx(pits),dFdy(pits),.0));
       `).replace('#include <emissivemap_fragment>',`
         #include <emissivemap_fragment>
         if(arcade>0.) {
           // The cold sky behind a jamb and the light returning from
           // the red plaza graze opposed faces of the recessed mouldings.
           vec3 wn=inverseTransformDirection(normal,viewMatrix);
           vec2 localN=mat2(.960803,.277232,-.277232,.960803)*wn.xz;
           float end=carving.z<${CROSS.toFixed(3)}?-1.:1.;
           float skyLobe=max(0.,end*localN.y+.25*wn.y);
           float returnLobe=max(0.,.59*abs(localN.x)-.61*wn.y+.18);
           float gap=1./(1.+.163*portal*portal);
           vec2 lens=carving.xz-vec2(0.,${(FRONT+bay*2.5).toFixed(3)});
           float glass=max(0.,wn.y*.26-dot(localN,normalize(lens+vec2(.0007))))/(1.+.092*dot(lens,lens));
           float wear=(.43+.591*age)*(.367+.633*smoothstep(.024,.585,y));
           vec3 wash=btSky*(vec3(.487,.497,.516)*(gap*skyLobe+glass)+vec3(.528,.393,.262)*gap*returnLobe);
           // Small uplights along the inner loggia reveal the dropped
           // capitals. Their warm return stays lit after sunset.
           float lip=smoothstep(1.94,3.76,y);
           float arch=abs(localN.x)*.433+abs(localN.y)*.246+max(0.,-wn.y);
           vec3 gold=vec3(.467,.274,.122)*(.089+lip*arch);
           totalEmissiveRadiance+=diffuseColor.rgb*wear*arcade*(wash+gold);
         }
       `)
     }
     return m
   }
   const stone=carve(0xc0a47a),shade=carve(0x947954),cream=carve(0xcfb88e)
   const coping=out.granite.clone()
   coping.name='Bethesda · cut granite, steps and coping'
   coping.customProgramCacheKey=()=>'BethesdaCoping5'
   coping.onBeforeCompile=s=>{
     const fields='varying vec2 cp; varying vec4 btStep;\n'
     s.vertexShader=fields+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       cp=uv;
       vec2 run=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
       btStep=vec4(run,position.y-17.3,normal.y);
     `)
     s.fragmentShader=fields+s.fragmentShader.replace('#include <map_fragment>',`
       if(btStep.y>35.){
         // Alternating granite blocks on the two stair flights. Dark
         // faces and pale chipped nosings continue across each joint.
         bool centre=btStep.y>72.;
         float x=centre?btStep.x:abs(btStep.x)-17.24;
         float z=btStep.y,h=btStep.z;
         float start=centre?(z>97.9?98.2:85.475):(z>52.?${resume}:${low});
         float depth=centre?(z>97.9?6.49/13.:7.345/17.):(z>52.?${(high-resume).toFixed(2)}:${(mid-low).toFixed(2)})/17.;
         bool landing=centre?(z>92.822&&z<98.401||z>104.693):(z>${(mid+.001).toFixed(3)}&&z<${(resume+.153).toFixed(3)});
         float count=landing?z/1.286:(z-start+.002)/depth+.5;
         float slot=floor(count);
         float fraction=fract(count);
         float width=landing?1.56:2.889;
         float bay=x/width+mod(slot,2.)*.5;
         float aa=max(.0009,.59*fwidth(x));
         float seam=abs(fract(bay+.5)-.5)*width;
         if(landing)seam=min(seam,abs(fract(count+.5)-.5)*1.286);
         vec2 q=vec2(x,z+.477*h);
         float mottle=texture2D(map,q*.251).r-.43;
         float pores=texture2D(map,q*1.451).g-.335;
         float stain=texture2D(map,vec2(.84*x,.236*z)+.717).g-.332;
         float grain=pores*1.378+mottle*.953+stain*2.043;
         float slab=fract((floor(bay)+slot*.551)*.33179);
         float joint=1.-smoothstep(.001-aa,.009+aa,seam+.017*pores);
         float lip=landing?0.:1.-smoothstep(.078,.149,fraction+.331*mottle);
         float foot=landing?1.:.726+.274*(1.-smoothstep(.71,.984,fraction));
         float rim=.63+.37*smoothstep(.01,.73,(centre?5.18:5.47)-abs(x)+.48*pores);
         float hue=clamp(.963+.11*slab+grain,.364,1.37);
         float face=.824+.176*step(.48,btStep.w);
         vec3 exposed=vec3(.296,.268,.215)*hue;
         vec3 speck=mix(exposed,vec3(.427,.399,.352),.491*lip);
         diffuseColor.rgb=speck*rim*face*foot*(1.-.669*joint);
       }else{
       float sector=cp.x*58.;
       vec2 uvRock=vec2(sector*.524,cp.y*.427);
       float grain=texture2D(map,uvRock).r;
       float wash=texture2D(map,uvRock*vec2(1.499,.51)+.175).g;
       float joint=abs(fract(sector+.5)-.5)+.008*(grain-.415);
       float aa=max(.00087,.62*fwidth(sector));
       float crack=1.-smoothstep(.002-aa,.002+aa,joint);
       float chip=1.-smoothstep(.004-aa,.007+aa,joint);
       float shade=fract(1.745*floor(sector)+.324)*.28+.816;
       float wet=smoothstep(.768,.863,cp.y+.071*wash);
       float slope=smoothstep(.49,.627,cp.y);
       float stain=mix(.348,1.,smoothstep(.057,.316,cp.y+wash*.24));
       vec3 hue=mix(vec3(.103,.086,.077),vec3(.167,.142,.128),slope);
       diffuseColor.rgb=hue*shade*stain*(.46+grain*1.16+wash*.702)*(1.-wet*.57);
       diffuseColor.rgb*=1.-.36*chip-.435*crack;
       }
     `)
   }
   const brick=tile(512,512,2.66,(c,w,h)=>{
      c.fillStyle='#715849';c.fillRect(0,0,w,h)
      const wear=k.rng(9186)
      const brick=(x,y,l,b)=>{
        c.fillStyle=['#96564d','#88493e','#934f42','#9c584a','#84463d','#835046','#93544c','#97544a'][Math.floor(rand()*8)]
        c.fillRect(x+.71,y+.71,l-1.47,b-1.47)
        for(let j=0;j<6;j++){
          const k=rand(),u=x+rand()*l,v=y+rand()*b
          c.fillStyle=k<.63?'#35180747':'#e8cc9852'
          c.fillRect(u,v,rand()*1.82+.5,rand()*2+.411)
        }
        c.fillStyle='#fce0c147';c.fillRect(x+1,y+1,l-2,1);c.fillRect(x+1,y+1,1,b-2)
        if(wear()<.176){
          c.fillStyle='#60483b8a';c.beginPath();c.moveTo(x+.3,y+.2)
          c.lineTo(x+2+5*wear(),y+.3);c.lineTo(x+2.4,y+1.83);c.lineTo(x+.3,y+5*wear());c.fill()
        }
        const dx=x+4.3+wear()*(l-10),dy=y+2+wear()*(b-12)
        c.lineWidth=.71;c.strokeStyle=wear()<.62?'#62382c5c':'#e4c39369'
        c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+wear()*6,dy+1+wear()*6);c.stroke()
      }
      for(let j=-2;j<25;j++)for(let i=-2;i<25;i++){
        let s=512/24,t=(i+j+8)%4
        if(t===0)brick(i*s,j*s,s*2,s)
        if(t===2)brick(i*s,j*s,s,s*2)
      }
      washes(c,w,h);grime(c,w,h,23)
   })
   // Lower herringbone apron. The octagonal white straps are inlaid in
   // the paving itself, so their crossings cannot float or fight in depth.
   const apron=brick.clone()
   apron.name='Bethesda · plaza and inlaid radial bands'
   apron.customProgramCacheKey=()=>'BethesdaApron11'
   apron.onBeforeCompile=s=>{
     s.uniforms.btRock={value:out.granite.map}
     s.vertexShader='varying vec2 btApron;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nbtApron=uv*vec2(1.,-1.);')
     s.fragmentShader='uniform sampler2D btRock; varying vec2 btApron;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       vec2 p=abs(btApron);
       float aa=clamp(.39*length(fwidth(btApron)),.001,.135);
       vec3 speck=texture2D(map,p*.571+vec2(.381,.65)).rgb;
       float mottle=texture2D(map,btApron*.0131).r;
       float grit=speck.r-.277;
       vec3 limestone=texture2D(btRock,btApron*.318).rgb;
       float dust=texture2D(btRock,btApron*.022).g;
       float runnel=texture2D(btRock,btApron*.098).r;
       float salt=clamp(.812+.721*(mottle-.193)+.621*(dust-.293)+.72*(runnel-.417),.484,1.232);
       float stone=0.,wet=0.,relief=0.;
       if(btApron.y>${(FRONT-.095).toFixed(3)}){
          // Worn block crossing above the arcade, dark asphalt on
          // the winding approaches. The kerb-relative coordinate runs
          // south across both carriageways.
          if(abs(p.y-73.71)<5.266){
             vec2 cell=vec2(btApron.x*4.213,(p.y-68.445)*9.212);
             cell.x+=.5*mod(floor(cell.y),2.);
             vec2 brickGap=abs(fract(cell+.5)-.5)*vec2(.237,.109);
             vec2 block=floor(cell);
             float tint=fract((block.x*1.33+block.y*.299)*(block.y*.168+block.x*.069));
             float close=1.-smoothstep(.013,.11,aa);
             float seam=close*(1.-smoothstep(.001,.007+aa,min(brickGap.x,brickGap.y)));
             // Surveyed centrelines cross the two outer seams at
             // different offsets. Bring the double yellow back into
             // one stripe and stop before the open central crossing.
             float east=step(0.,btApron.x);
             float exitY=mix(73.73828,75.13580,east)+mix(.072,.089,east)*clamp(56.-p.x,0.,4.);
             float axis=mix(73.713,exitY,smoothstep(31.,55.,p.x));
             float laneOffset=abs(p.y-axis);
             float gapY=.133*smoothstep(31.,42.,p.x);
             float cut=aa+.012;
             float lead=max(5.84-p.x,abs(laneOffset-gapY)-.066);
             float yellow=1.-smoothstep(-cut,cut,lead+.078*grit);
             float line=abs(laneOffset-2.111);
             float doubled=abs(line-.098);
             float horizontal=max(max(6.16-p.x,p.x-42.26),mix(doubled-.041,line-.052,step(21.42,p.x)));
             float bars=abs(p.x-21.47)-.087;
             float stop=max(abs(p.x-6.84)-.166,max(2.083-laneOffset,(btApron.x<0.?-1.:1.)*(p.y-axis)));
             float stripe=1.-smoothstep(-cut,cut,min(stop,min(bars,horizontal))+.117*grit);
             stripe*=1.-smoothstep(32.71,42.26,p.x+.714*grit);
             // The bicycle stencils wear away with the same surface
             // as the stripe. Their edges share the paving derivatives.
             vec2 lane=vec2(p.x-13.298,laneOffset-3.553);
             if(abs(lane.x)<1.4&&abs(lane.y)<1.02){
                vec2 wheel=vec2(abs(lane.x)-.548,lane.y-.159);
                float rims=abs(length(wheel)-.243)-.036;
                float fork=max(abs(wheel.x-.393*wheel.y)-.032,abs(wheel.y+.265)-.276);
                float saddle=max(abs(lane.x+.329)-.139,abs(lane.y+.373)-.042);
                float barsD=max(abs(lane.x-.335)-.112,abs(lane.y+.394)-.038);
                float stem=max(abs(wheel.x+.94*wheel.y+.48)-.037,abs(wheel.y+.21)-.218);
                float frame=max(abs(lane.y+.234)-.037,abs(lane.x)-.38);
                float glyph=min(min(fork,rims),min(min(saddle,barsD),min(stem,frame)));
                stripe=max(stripe,.91*(1.-smoothstep(-aa,aa,glyph+.138*grit)));
             }
             float dustLine=.721+.279*smoothstep(0.,.356,5.264-abs(p.y-73.71)+.041*grit);
             float paintAge=smoothstep(.16,.42,abs(grit)*.451+.55*dust+.37*runnel);
             float sett=1.-smoothstep(21.58-aa,21.61+aa,p.x);
             float pebble=.541+.631*limestone.r+.67*grit+.053*close+close*.25*(tint-.5);
             float patches=.854+.493*(dust-.282)+.441*(runnel-.332)+.344*grit;
             float track=1.-smoothstep(.118,.484,abs(abs(laneOffset-1.897)-.738)+.174*grit);
             vec3 tar=vec3(.138,.133,.131)*patches*(1.-.065*track);
             vec3 blockwork=mix(tar,vec3(.106,.104,.102)*pebble,sett);
             vec3 paint=vec3(.555,.524,.473)*(.89+.512*grit);
             vec3 road=mix(blockwork,paint,stripe*(.71+.29*paintAge));
             vec3 pigment=vec3(.761,.426,.043)*(.91+.489*grit);
             road=mix(road,pigment,yellow*(.76+.24*paintAge));
             diffuseColor.rgb=road*mix(.78+.22*salt,salt,sett)*dustLine*(1.-.56*seam*sett);
          }else{
             // Double stone borders turn at each stair. The central
             // octagon encloses the cast-iron pavement light.
             vec2 btDelta=vec2(p.x,p.y-60.34);
             vec2 a=abs(btDelta);
             float octagon=max(max(a.x,a.y),dot(a,vec2(.70710678)));
             float trim=max(abs(p.x-10.612),p.y-59.38);
             trim=min(trim,max(abs(p.y-${(FRONT+1.358).toFixed(3)}),p.x-10.614));
             float key=abs(octagon-7.01);
             float crossA=min(abs(p.y-60.52),abs(p.y-67.35));
             float arm=max(max(crossA,(p.y>64.?2.837:7.)-p.x),p.x-22.12);
             float cap=max(abs(p.x-22.12),max(60.52-p.y,p.y-67.35));
             float inner=abs(max(abs(p.x-16.787)-3.318,abs(p.y-64.073)-1.319));
             float stem=max(abs(p.x-10.585),max(60.49-p.y,p.y-67.35));
             // Diagonal returns from each head landing to its inset.
             vec2 fan=vec2(abs(p.x-16.787),p.y-64.073);
             vec2 delta=abs(fan)-vec2(3.318,1.319);
             float miter=max(max(-delta.x,-delta.y),max(delta.x-2.16,.7071*abs(delta.x-delta.y)));
             float d=min(min(key,min(trim,arm)),min(min(stem,inner),min(cap,miter)));
             float node=min(length(vec2(p.x-10.585,crossA)),length(vec2(p.x-22.12,crossA)));
             node=min(node,length(delta));
             float join=abs(fract((p.x+p.y)*.964+.5)-.5);
             float vein=mix(abs(d-.076),abs(node-.249),1.-step(.275,node));
             float edge=min(d-.159,node-.393);
             float chalk=1.-smoothstep(-aa,aa,edge+.025*grit);
             float cool=smoothstep(.054-aa,.064+aa,d);
             vec3 color=mix(vec3(.421,.369,.289),vec3(.268,.264,.252),cool);
             float joint=1.-smoothstep(.001,.012+aa,min(join,vein));
             vec3 inlay=color*(.566+.895*limestone.r+.33*grit)*(1.-.49*joint);
             vec3 tile=diffuseColor.rgb*vec3(.696,.781,.807)*(.837+.69*dust+.211*grit);
             // Occlusion below the balustrades, step curbs and cart.
             float rim=min(p.y-${(FRONT+.26).toFixed(2)},min(max(11.09-p.x,p.y-59.73),${(REAR-.26).toFixed(2)}-p.y));
             float curb=abs(p.y-68.34);
             vec2 cart=abs(btApron-vec2(7.32,66.19))-vec2(1.032,.444);
             float shade=min(min(rim,curb),length(max(cart,vec2(0.))));
             float fade=.61+.39*smoothstep(.0,.475,shade+.13*grit);
             diffuseColor.rgb=mix(tile,inlay,chalk)*salt*fade;
              if(p.y>67.23&&p.y<68.121){
                float stripWidth=.116+.069*cos(btApron.x*2.71)+.096*runnel;
                float clump=smoothstep(.32,.551,limestone.g+.962*grit+.461*runnel);
                float gather=smoothstep(.004,stripWidth,stripWidth+p.y-67.991+.176*grit);
                vec2 u=btApron-vec2(-7.998,67.758);
                float contact=length(vec2((abs(u.x)-.493)*.481,u.y+.032*u.x));
                vec2 roadBike=btApron-vec2(4.288,67.63);
                float roadHub=roadBike.y-.041*roadBike.x;
                contact=min(contact,length(vec2((abs(roadBike.x)-.521)*.453,roadHub)));
                float tires=.367+.633*smoothstep(.005,.071,contact);
                float bike=.8+.2*smoothstep(.005,.186,length(vec2(max(abs(u.x)-.573,0.),u.y+.032*u.x)));
                bike*=.82+.18*smoothstep(.012,.179,length(vec2(max(abs(roadBike.x)-.573,0.),roadHub)));
                vec2 cans=btApron-vec2(10.108,67.666);
                cans.x-=.587*clamp(floor(cans.x/.587+.5),0.,3.);
                bike*=.27+.73*smoothstep(.176,.357,length(cans)+.057*grit);
                vec3 husks=mix(vec3(.139,.072,.034),vec3(.51,.317,.126),clump);
                float weight=gather*clump*smoothstep(4.17,6.73,p.x)*(.122+smoothstep(.337,.613,limestone.g));
                diffuseColor.rgb=mix(diffuseColor.rgb,husks,weight)*tires*bike;
              }
             stone=chalk;
             // Above, a round bullet-glass lens in a square surround.
             // Below, daylight falls onto the separate nine-pane diffuser.
             if(a.x+a.y<2.443){
                float r=length(a);
                float frame=1.-smoothstep(2.254-aa,2.254+aa,a.x+a.y);
                float ring=1.-smoothstep(-aa,aa,r-1.336);
                float spoke=atan(btDelta.y,a.x)*3.1831;
                float flute=min(abs(fract(spoke+.5)-.5)*r*.3142,abs(r-.781));
                vec2 unit=fract(a/.096+.5)-.5;
                float lens=1.-smoothstep(.034-aa,.038+aa,.096*length(unit));
                lens*=smoothstep(.011,.033+aa,min(flute,min(r-.116,1.287-r)));
                float gleam=1.-smoothstep(.019,.034+aa,length(.096*unit+vec2(.018,.012)));
                vec3 glass=vec3(.064,.098,.097)+gleam*vec3(.088,.125,.134);
                vec3 iron=mix(vec3(.041,.031,.027),glass,lens);
                iron*=.686+.574*limestone.r+.66*grit;
                diffuseColor.rgb=mix(diffuseColor.rgb,mix(inlay,iron,ring),frame);
                wet=ring*(.32+.68*lens);
             }
          }
       }else{
          vec2 q=vec2(max(p.x,p.y),min(p.x,p.y));
          float d=length(q);
          float f=.3826834*q.x-.9238795*q.y;
          // Fold the eight sectors into one 22.5 degree half-bay.
          if(f<0.)q=vec2(q.x+q.y,q.x-q.y)*.70710678;
          float lobe=length(q-vec2(16.74,0.));
          float lines=min(abs(d-16.52)-.157,abs(d-17.416)-.116);
          float spoke=abs(abs(f)-.429)-.129;
          float arc=min(abs(lobe-8.904)-.127,abs(lobe-9.69)-.129);
          float trim=max(min(spoke,arc),max(17.412-d,lobe-9.691));
          lines=min(lines,trim);
          float edge=min(abs(p.x-21.82),abs(p.x-22.481))-.128;
          float foot=min(abs(p.x-9.68),abs(p.x-10.348))-.117;
          float sideLine=min(abs(p.x-12.41),abs(p.x-13.052))-.136;
          float riser=min(abs(p.y-40.62),abs(p.y-41.281))-.114;
          float crossLine=min(abs(p.y-27.431),abs(p.y-28.116))-.127;
          float turn=min(sideLine,max(min(crossLine,riser),abs(p.x-17.411)-5.118));
          lines=min(lines,max(turn,max(26.778-btApron.y,btApron.y-41.74)));
          vec2 drainP=vec2(p.x-17.306,btApron.y-34.162);
          lines=min(lines,max(abs(drainP.x),abs(drainP.y))-.578);
          lines=min(lines,max(edge,24.79-p.y));
          lines=min(lines,max(foot,24.07-btApron.y));
          // Paired stone frames at the foot and head of the curved steps.
          float stepY=26.56+3.65*max(0.,1.-p.x*p.x*.01);
          float delta=btApron.y-stepY;
          float coeff=inversesqrt(1.+.005329*p.x*p.x*step(p.x,10.));
          float spring=min(abs(coeff*delta+.172)-.151,abs((delta-.74)*coeff-.164)-.155);
          lines=min(lines,max(spring,p.x-10.704));
          // Narrow Roman brick laid in a herringbone field. Sampling one
          // repeat of the old paving map for the surface, its shadows and
          // its high-frequency grit made the joints beat against themselves.
          // Instead index a continuous field in metres. IDs are shared by
          // both halves of the same brick. The antialiased joints recede
          // to a consistent area average at walking height.
          vec2 course=vec2(btApron.x-btApron.y,btApron.x+btApron.y)*6.536102;
          vec2 id=floor(course);
          float jointCode=mod(id.x+id.y,4.);
          float vert=step(2.,jointCode);
          id-=vec2((1.-vert)*jointCode,vert*(jointCode-2.));
          vec2 ext=vec2(2.-vert,1.+vert);
          vec2 ofc=(course-id-.5*ext)*.10818;
          vec3 h=fract(vec3(id.xyx)*vec3(.1031,.103,.0973));
          h+=dot(h,h.yzx+31.32);
          vec3 kiln=fract((h.xxy+h.yzz)*h.zyx);
          vec2 rim=.05409*ext-.003-abs(ofc);
          float sep=min(rim.x,rim.y);
          sep-=.008*(1.-smoothstep(.0,.013,.008+max(rim.x,rim.y)))*kiln.z;
          sep+=grit*.009+(.327-limestone.r)*.006;
          float dissolve=1.-smoothstep(.015,.082,aa);
          float joinWidth=1.-smoothstep(-aa,aa,sep);
          float mortar=mix(.067,joinWidth,dissolve);
          float worn=(1.-smoothstep(.003-aa,.006+aa,sep))*(1.-joinWidth)*dissolve;
          vec3 batch=vec3(.189,.066,.035);
          batch+=mix(vec3(.241,.033,.005),vec3(.056,.091,.073),kiln.y)*.284;
          batch*=.758+.484*kiln.x;
          batch=mix(batch,vec3(.211,.079,.047),.974*smoothstep(.012,.091,aa));
          // Brown silt settles beneath the bevelling. Vary the grain on
          // three octaves so the wear can bridge bricks and stone inserts.
          float fine=texture2D(btRock,btApron*.929).r-.364;
          float tide=.782+.577*(dust-.336)+.525*(runnel-.464)+.451*(mottle-.197);
          float fleck=clamp(.966+1.21*fine+.432*grit,.584,1.287);
          // Renewed outer bands retain more red than the sun-bleached
          // centre. Keep the foot-stripe immediately beside each stair.
          float middle=1.-smoothstep(6.58,10.42,p.x+.863*grit);
          float tread=smoothstep(27.682,32.944,btApron.y)*middle;
          batch*=mix(vec3(1.),vec3(1.131,1.042,.978),tread);
          vec3 clay=mix(batch,vec3(.069,.046,.031),mortar);
          clay+=vec3(.064,.057,.049)*worn;
          clay+=vec3(.061,.053,.047)*smoothstep(.491,.574,dust+.61*grit);
          clay*=fleck;
          // Keep very distant treads quiet when the brick joints run
          // nearly parallel to the eye ray.
          float joint=fract(atan(q.y,q.x)*15.27887+.5);
          joint=mix(joint,fract((d+abs(f)*.47)*.87),step(17.538,d));
          float gap=1.-smoothstep(-aa,.012+aa,abs(joint-.5));
          vec3 inlay=vec3(.475,.411,.329)*(.614+.787*limestone.r+.384*fine-.29*gap);
          stone=1.-smoothstep(-aa,aa,lines+.021*grit);
          float drain=1.-smoothstep(-aa,.015+aa,length(drainP)-.189);
          float grate=step(.52,fract(17.82*drainP.x));
          inlay*=1.-(.516+.372*grate)*drain;
          float side=1.-smoothstep(.0,.019+aa,abs(lines+.025*grit));
          diffuseColor.rgb=mix(clay,inlay,stone)*(1.-.294*side);
          wet=1.-smoothstep(14.428,15.391,d+grit*.351+(runnel-.437)*3.21);
          wet+=.46*(1.-wet)*(1.-smoothstep(.174,.529,dot(drainP,drainP)+.321*grit));
          float lime=smoothstep(.377,.543,dust-.103*wet+.709*grit);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.284,.224),lime*.149);
          diffuseColor.rgb*=clamp(tide,.508,1.056)*(1.-wet*.574);
          relief=(1.-stone)*(.311*joinWidth-.073*worn)*dissolve+.145*side;
          diffuseColor.rgb*=.53+.47*smoothstep(14.481,14.697,d+grit*.143);
          diffuseColor.rgb*=.65+.35*smoothstep(.0,.352,abs(delta));
          // Narrow run of drainage slots just outside the seven
          // arches. Their sill continues under the piers inside.
          if(btApron.y>${(FRONT-1.609).toFixed(3)}&&p.x<11.379){
            float approach=${FRONT}-btApron.y;
            float apron=1.-smoothstep(1.343-aa,1.343+aa,approach);
            float rail=abs(approach-.89);
            float slot=1.-smoothstep(.184-aa,.184+aa,rail);
            float lip=1.-smoothstep(.002,.014+aa,min(abs(rail-.194),abs(approach-1.343)));
            float bay=abs(fract(p.x/3.25+.5)-.5)*3.25;
            float barley=abs(fract(bay*17.786+.5)-.5)/17.786;
            float rung=abs(fract(approach*11.2+.5)-.5)/11.2;
            float holes=smoothstep(.004-aa,.009+aa,min(barley,rung));
            float pipe=mix(.127,.021,mix(holes,.62,smoothstep(.009,.038,aa)));
            float joint=1.-smoothstep(.002,.013+aa,min(abs(bay-.614),abs(bay-1.328)));
            vec3 flag=vec3(.294,.275,.248)*(.446+.971*limestone.r+.453*salt-.477*joint);
            vec3 sill=mix(flag,vec3(1.16,.936,.784)*pipe*fleck,slot);
            diffuseColor.rgb=mix(diffuseColor.rgb,sill,apron)*(1.-.421*lip);
            relief+=.161*lip+.212*slot*holes;
          }
          // Drainage grilles in the upper border. The ribs integrate
          // to their area average at the grazing angle from the parapet.
          vec2 gratePt=vec2(min(p.x,abs(p.x-2.011)),delta-.903);
          if(abs(gratePt.x)<.556&&abs(gratePt.y)<.328){
             float frame=max(gratePt.x-.383,abs(gratePt.y)-.152);
             float plate=1.-smoothstep(-aa,.008+aa,frame);
             float dx=abs(fract(gratePt.x*23.64+.5)-.5)*.0423;
             float dy=abs(fract(gratePt.y*14.12+.5)-.5)*.0708;
             float slots=1.-smoothstep(-.003-aa,.01+aa,min(min(dx,dy)-.004,-frame-.021));
             float iron=mix(.033,.129,slots);
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.04,.896,.814)*iron*fleck,plate);
             wet=max(wet,.459*plate);
             relief+=.209*(1.-slots)*plate;
          }
          vec2 seats=abs(p-vec2(22.45,17.05))-vec2(.235,4.62);
          diffuseColor.rgb*=.365+.635*smoothstep(.0,.386,length(max(seats,vec2(0.)))+.07*grit);
          float shadow=max(40.671-btApron.y,10.834-p.x);
          diffuseColor.rgb*=.584+.416*smoothstep(.041,.721,shadow+.146*grit);
          // The lower roundel is flush with the surrounding brick. Use
          // the same surface for the sectors, dark channels and vent slots,
          // which used to be layered fans separated by only millimetres.
          vec2 disk=vec2(p.x,btApron.y-40.64);
          if(p.x<3.32&&abs(disk.y)<3.32){
             float r=length(disk);
             float med=1.-smoothstep(3.145-aa,3.145+aa,r);
             float t=atan(max(.0001,disk.x),disk.y);
             float ring=min(abs(r-3.029)-.031,min(abs(r-1.621)-.022,abs(r-.814)-.044));
             float radial=abs(fract(t*2.5464791+.5)-.5)*r*.392699;
             float seams=min(abs(r-3.145),min(abs(r-1.621),radial));
             float join=1.-smoothstep(.002-aa,.011+aa,seams+.009*grit);
             float accent=1.-smoothstep(-aa,.012+aa,ring);
             float gritStone=.798+.573*limestone.r+.744*fine+.629*grit;
             float tone=fract(floor(2.5464791*t)*.381966);
             vec3 rock=vec3(.32,.293,.221)*(.893+.214*tone);
             rock=mix(rock,vec3(.152,.119,.083),accent);
             vec2 fan=vec2(max(disk.x,abs(disk.y))-2.41,min(disk.x,abs(disk.y)));
             float surround=1.-smoothstep(.29-aa,.313+aa,length(fan));
             float cap=1.-smoothstep(1.612-aa,1.612+aa,r);
             float inner=1.-smoothstep(.77-aa,.77+aa,r);
             float rays=abs(fract(t*5.092958+.5)-.5)*r*.19635;
             float roll=abs(fract(r*7.199+.282)-.5)*.139;
             float stripe=abs(fract(14.839*fan.x+.5)-.5)*.0674;
             float smallSlots=max(length(fan)-.248,.018-stripe);
             float vent=1.-smoothstep(-aa,aa,smallSlots);
             float grooves=mix(1.-smoothstep(-aa,aa,rays-.012),1.-smoothstep(-aa,aa,roll-.014),inner);
             vec3 tablet=mix(vec3(.093,.069,.035),vec3(.132,.094,.04),inner);
             tablet*=1.-.517*grooves-.377*accent;
             rock=mix(rock,tablet,cap);
             rock=mix(rock,vec3(.137,.117,.076)*(1.-.861*vent),surround);
             diffuseColor.rgb=mix(diffuseColor.rgb,rock*gritStone*(1.-.486*join),med);
             relief=mix(relief,.386*join+.21*grooves*cap+.42*vent,med);
             wet=mix(wet,.366*cap+.572*surround,med);
             stone=max(stone,med);
          }
       }
     `).replace('#include <roughnessmap_fragment>',`
       float roughnessFactor=clamp(.843-.15*stone-.351*wet+.293*grit,.284,.947);
     `).replace('#include <normal_fragment_maps>',`
       float granular=.238*diffuseColor.r+.217*limestone.r-relief;
       normal=normalize(normal+vec3(dFdx(granular),dFdy(granular),0.));
     `)
   }
   const ashlar=tile(512,512,3.6,(c,w,h)=>{
     c.fillStyle='#7c6650';c.fillRect(0,0,w,h)
     for(let y=0;y<8;y++)for(let x=-1;x<=4;x++){
       c.fillStyle=['#b69975','#ad9475','#ac8c65','#bda37c','#b29874'][Math.floor(rand()*5)]
       let u=x*128+(y%2)*64,v=y*64
       c.fillRect(u+1,v+1,126,62);c.fillStyle='#f3dabc5b';c.fillRect(u+2,v+2,124,2)
     }
     washes(c,w,h);grime(c,w,h,23)
   })
   const bronze=tile(256,256,1,(c,w,h)=>{
      c.fillStyle='#41493e';c.fillRect(0,0,w,h);washes(c,w,h)
      for(let j=0;j<530;j++){
        c.fillStyle=rand()>.6?'#71bea532':'#452e141e'
        c.fillRect(w*rand(),h*rand(),.31+rand()*3.6,rand()*27.4)
      }
      grime(c,w,h,9)
   },.483,{color:0xb7c8bf,metalness:.423})
   bronze.name='Bethesda · weathered bronze'
   bronze.customProgramCacheKey=()=>'BethesdaCastBronze2'
   bronze.onBeforeCompile=s=>{
     s.uniforms.btSky=sky
     s.uniforms.btSun=k.daylight?.uniforms?.nySunDir||{value:new T.Vector3(-.263,.785,.559)}
     s.vertexShader='varying vec3 btCast;\n'+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vec2 pt=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
       btCast=vec3(pt.x,position.y-17.3,pt.y);
     `)
     s.fragmentShader='varying vec3 btCast; uniform vec3 btSky,btSun;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       #include <map_fragment>
       // Patches and water streaks span separate pieces of the same
       // casting. Keep the bronze at the ends of the arcade unchanged.
       float btRadius=length(btCast.xz);
       float btWet=0.,btSeason=0.;
       if(btRadius<3.62){
         vec2 grain=vec2(btCast.x+.731*btCast.z,btCast.y+.21*btCast.x-.28*btCast.z);
         vec3 wash=texture2D(map,grain*vec2(2.981,.868)).rgb;
         vec3 bloom=texture2D(map,grain*.819).rgb;
         float flank=smoothstep(.033,.075,bloom.r+.127*wash.r);
         float lower=1.-smoothstep(5.338,5.699,btCast.y);
         float pocket=max(0.,.034-bloom.r)*11.1;
         float drip=smoothstep(.018,.045,wash.g-wash.r+.423*(bloom.g-bloom.r));
         btWet=lower*(.566+.431*flank);
         btSeason=clamp(drip*(.626+.348*lower)+pocket,0.,1.);
         vec3 metal=mix(vec3(.047,.045,.039),vec3(.058,.046,.033),flank);
         vec3 verdigris=vec3(.039,.066,.057);
         diffuseColor.rgb=mix(metal,verdigris,btSeason)*(.463+4.29*wash.r+4.17*bloom.g)*(.991-.224*btWet);
       }
     `).replace('#include <roughnessmap_fragment>',`
       #include <roughnessmap_fragment>
       if(btRadius<3.62)roughnessFactor=.479+.087*btSeason-.177*btWet;
     `).replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       if(btRadius<3.62){
         // A bronze fold sees cool sky above and rose paving below.
         // The wetted mouldings also return light from the green pool.
         vec3 V=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
         vec3 N=inverseTransformDirection(normal,viewMatrix);
         vec3 R=reflect(-V,N);
         float facing=max(0.,dot(N,V));
         float edge=pow(1.-min(1.,facing),3.);
         float band=smoothstep(-.412,.476,R.y);
         vec3 base=mix(vec3(.016,.012,.009),vec3(.018,.029,.027),btWet);
         vec3 reflectance=mix(base,vec3(.037,.042,.047),band);
         float gloss=pow(max(0.,dot(R,btSun)),21.+56.*btWet);
         float shade=.53+.47*smoothstep(-.51,.38,N.y);
         float worn=.954-.394*btSeason;
         totalEmissiveRadiance+=btSky*worn*shade*(reflectance*(.571+edge*1.342)+vec3(.195,.171,.139)*gloss);
       }
     `)
   }
   function rosette(c,x,y,r,n,outer,inner){
     c.save();c.translate(x,y)
     c.beginPath()
     for(let i=0;i<n;i++){
       c.rotate(TAU/n);c.moveTo(r*.96,0);c.ellipse(r*.54,0,r*.42,r*.173,0,0,TAU)
     }
     c.fillStyle=outer;c.fill();c.strokeStyle=inner;c.lineWidth=r*.036;c.stroke()
     c.beginPath();c.arc(0,0,.24*r,0,TAU);c.fillStyle=inner;c.fill()
     c.restore()
   }
   // Two central motifs share the same corner stencils and the 18-by-18
   // Minton grid. The top strip is UV-mapped to the lower flange of each
   // blue-and-gold iron beam, with a raised gilded leaf in each diamond.
   const tileSize=k.eco?360:576
   const ceiling=tile(2*tileSize,tileSize,0,(c,w,h)=>{
      const white='#fff0d1',navy='#1f3555',red='#863a34',ink='#31292a',blue='#3d6481',green='#34493f'
      function stroke(a,b,r,color,l){
        c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.arc(a,b,r,PI,PI*1.5);c.stroke()
      }
      function leaf(x,y,a,size,color){
        c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
        c.fillStyle=color;c.beginPath();c.moveTo(0,0)
        c.quadraticCurveTo(5,-4,5,-9);c.quadraticCurveTo(5,-12,0,-17)
        c.quadraticCurveTo(-5,-12,-5,-9);c.quadraticCurveTo(-5,-5,0,0);c.fill()
        c.restore()
      }
      function curl(x,y,scale,color){
        c.save();c.translate(x,y);c.scale(scale,scale)
        c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.moveTo(1,0)
        c.bezierCurveTo(6,-25,26,-17,24,-30)
        c.bezierCurveTo(21,-42,6,-30,17,-27);c.moveTo(0,-6)
        c.bezierCurveTo(-2,-28,9,-29,7,-43);c.stroke()
        leaf(3,-8,.5,.88,color);leaf(7,-37,.067,.8,color);leaf(10,-20,1.18,.88,color)
        c.restore()
      }
      function* panelField(index){
        c.save();c.scale(tileSize/576,tileSize/576);c.translate(576*index,18);c.scale(1,558/576)
        c.beginPath();c.rect(0,0,576,576);c.clip()
         c.fillStyle='#ddc598';c.fillRect(0,0,576,576)
        for(let i=0;i<18;i++)for(let j=0;j<18;j++){
           const tone=rand()
            c.fillStyle=tone<.36?'#93594914':tone<.75?'#fff5e332':'#f9dab32c'
           c.fillRect(i*32,j*32,32,32)
        }
        c.translate(288,288)
        const frame=(r,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.strokeRect(-r,-r,2*r,2*r)}
        frame(280,16,ink);frame(274,3,red);frame(270,2,white);frame(266,6,navy)
        frame(253,18,blue);frame(242,3,white);frame(239,2,red)
        for(let i=0;i<4;i++){
          c.rotate(PI*.5)
          for(let j=-8;j<=8;j++){
             const p=31.1*j
             rosette(c,p,-253,j%2?7:8,6,j%2?white:'#d1a464',navy)
             if(j<8)rosette(c,p+15.6,-253,5.8,4,red,white)
          }
          c.save();c.translate(236,236)
          // Blue arabesques on a white spandrel around the red quarter-fan.
            c.fillStyle='#e9ddbb';c.beginPath();c.moveTo(0,0);c.lineTo(-183,0);c.lineTo(0,-183);c.closePath();c.fill()
          for(let j=0;j<5;j++){
            const x=-130+25*j,y=-22-25*j
            c.save();c.translate(x,y);c.rotate(-.785)
            leaf(0,0,0,.95,blue)
            leaf(4,2,.812,.61,blue);leaf(-4,2,-.812,.61,blue);c.restore()
          }
            for(let s of sides)for(let a=0;a<5;a++){
              const i=151+a*17
              c.save();c.translate(s>0?-24:-i,s>0?-i:-24)
              c.rotate(PI*.25);c.fillStyle=navy;c.fillRect(-2.1,-2.1,4.2,4.2)
              c.rotate(-PI*.25);leaf(s>0?8:0,s<0?8:0,s*PI*.25,.397,red);c.restore()
            }
            c.beginPath();c.arc(0,0,98,PI,PI*1.5);c.lineTo(0,0);c.closePath();c.fillStyle='#88472d';c.fill()
          for(let [r,l,col] of [[118,3,navy],[108,16,blue],[97,2,white],[91,2,'#d8ad75']])stroke(0,0,r,col,l)
          for(let j=0;j<7;j++){
             const a=PI+.2244*(j+.5)
             rosette(c,108*cos(a),108*sin(a),7.6,6,white,red)
             c.save();c.rotate(-PI*.5+.2244*(j+.32))
             if(j<6)curl(0,-36,.78,white)
             c.restore()
          }
            c.save();c.rotate(-.785);curl(0,-4,1.13,white);c.scale(-1,1);curl(0,-4,1.13,white);c.restore()
            for(let j=0;j<10;j++){
              c.rotate(-.15708)
              c.fillStyle=navy;c.fillRect(-125,5.5,4,4)
              c.fillStyle='#fff6cb';c.fillRect(-130,6.2,3,3)
            }
          c.restore()
          if(i%2)yield
        }
        // Eight-pointed star with branching, paired scrolling foliage.
         c.save();c.scale(index?.627:1.108,index?.627:1.108)
        for(let i=0;i<4;i++){
          c.rotate(PI*.5)
          c.save();c.rotate(.785)
          for(let s of sides){
              c.save();c.scale(s,1)
            c.beginPath();c.moveTo(0,-37);c.bezierCurveTo(3,-51,22,-67,0,-104)
            c.strokeStyle=green;c.lineWidth=3;c.stroke()
            curl(0,-81,.803,green);curl(0,-38,.72,green);leaf(11,-73,.64,.917,green)
              leaf(1,-103,.084,.85,green);leaf(9,-95,.713,.77,red)
              leaf(18,-67,.821,.593,red);c.restore()
          }
          c.restore()
          c.beginPath();c.moveTo(0,-22);c.lineTo(13,-37);c.lineTo(4,-42);c.lineTo(0,-57)
          c.lineTo(-4,-42);c.lineTo(-13,-37);c.closePath();c.fillStyle=ink;c.fill()
        }
        for(let i=0;i<2;i++){
          c.rotate(.785398)
          c.fillStyle='#642f28';c.fillRect(-26,-26,52,52)
          frame(26,3,ink);frame(23,1.52,'#b99267')
        }
        rosette(c,0,0,17,4,white,blue);rosette(c,0,0,8,6,blue,ink)
        c.restore()
         for(let [x,y] of [[0,205],[0,-205]])rosette(c,x,y,11,8,blue,ink)
         for(let q=0;q<4;q++){
           c.rotate(.5*PI)
           for(let u of [116,139,159]){
             c.save();c.translate(u,u);c.rotate(.25*PI)
             c.fillStyle=navy;c.fillRect(-1.6,-1.6,3.2,3.2)
             for(let v of sides){leaf(v*6,2,-v*.72,.452,'#80502c')}
             c.restore()
           }
         }
        c.translate(-288,-288)
        for(let n=0;n<=18;n++){
          c.fillStyle='#68452653';c.fillRect(32*n-.34,0,.78,576);c.fillRect(0,32*n-.34,576,.78)
          c.fillStyle='#fff9e390';c.fillRect(32*n+.44,0,.53,576);c.fillRect(0,32*n+.44,576,.53)
        }
        c.restore()
        yield
      }
      paintDetail(c,panelField(0));paintDetail(c,panelField(1))
      phases(function gilding(){
        c.save();c.scale(tileSize/576,tileSize/576)
         c.fillStyle='#0b1529';c.fillRect(0,0,1152,18)
        c.fillStyle='#cf9857';c.fillRect(0,0,1152,1.47);c.fillRect(0,16.53,1152,1.47)
        for(let i=0;i<25;i++){
          const x=11.52+i*23.04
          c.beginPath();c.moveTo(x-11.52,9);c.lineTo(x,1.5);c.lineTo(x+11.52,9);c.lineTo(x,16.54);c.closePath()
          c.strokeStyle='#406098';c.lineWidth=2;c.stroke()
           for(let s of sides)leaf(x-1*s,9,s*1.57,.61,s===1?'#cc7422':'#ffda80')
           c.fillStyle='#fff3ac';c.fillRect(x-1.1,6.7,2.2,4.6)
        }
        c.restore();paintDetail(c,weather(c,w,h,12))
      })
   },.52)
   ceiling.customProgramCacheKey=()=>'BethesdaEncaustic9'
   ceiling.onBeforeCompile=s=>{
     s.uniforms.btSky=sky
     s.vertexShader='varying vec2 btRoom;\n'+s.vertexShader.replace('#include <uv_vertex>',galleryVertex)
      s.fragmentShader=galleryCode+s.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec2 p=btRoom;
       vec2 field=(p-vec2(-1.625,${FRONT}))/vec2(3.25,${bay.toFixed(3)});
       vec2 tileCoord=field*18.;
       vec2 cell=fract(tileCoord),t=floor(tileCoord);
       float wear=fract((t.x*1.571+t.y*.917)*(t.y*.311+t.x*.544));
        float detail=1.-smoothstep(.294,1.17,max(fwidth(tileCoord.x),fwidth(tileCoord.y)));
       float tilt=(wear-.5+.37*sin(19.*cell.x+t.y)*cos(16.*cell.y+t.x)+.61*cell.y-.305)*detail;
       vec3 d=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       float window=lightThroughPortal(d,p,4.858,tilt);
       // Pairs of bronze uplights in the central aisle and in each loggia.
        vec2 nearLamp=lampPoint(p);
       float r2=dot(nearLamp,nearLamp);
        // Cosine falloff from the uplighter onto the soffit above it.
        float pool=.399/(.399+r2);
        float glow=pool*(.377+1.067*pool);
       vec2 hit=p-.514*mat2(.960803,.277232,-.277232,.960803)*d.xz/max(.21,abs(d.y));
        vec2 trace=lampPoint(hit)+vec2(.037,.109)*tilt;
        vec2 spot=trace*vec2(6.31,4.26);
        float bulb=exp(-dot(spot,spot));
        float halo=exp(-.166*dot(spot,spot));
        float seal=smoothstep(.003,.057,min(min(cell.x,1.-cell.x),min(cell.y,1.-cell.y)));
        // The illuminated arch mouths interrupt the reflected warm lamps.
        // Undersides of the painted cast channels have separate gilding.
        float iron=step(.969,vMapUv.y);
        vec2 border=abs(fract(field+.5)-.5);
        float rim=smoothstep(.011,.048,min(border.x,border.y));
        float kiln=(.677+wear*.231+.139*seal)*(.412+.588*rim);
        float daylight=galleryDaylight(p);
        vec3 glaze=diffuseColor.rgb*mix(kiln,.73,iron);
        diffuseColor.rgb=glaze*(vec3(.221,.154,.082)+daylight*vec3(.51,.524,.54));
        // Broad amber pools surround the compact light sources. The
        // opposing arches leave a paler, pearly reflection in the glaze.
        vec3 warm=glaze*vec3(1.334,.668,.164)*(.112+glow);
        vec3 shine=btSky*vec3(.187,.214,.243)*window+vec3(2.037,1.033,.246)*(bulb+.096*halo);
        float polish=(.18+.82*seal)*(.569+wear*.657)*(1.-iron);
        totalEmissiveRadiance+=warm+shine*polish;
        // The one glass bay borrows the ceiling pass. Diffuse wired
        // panes admit the sky behind bronze stops and mottled edges.
        vec2 lens=p-vec2(0.,${(FRONT+2.5*bay).toFixed(3)});
        if(abs(lens.x)<1.607&&abs(lens.y)<1.457&&iron<.5){
           vec2 pane=lens/vec2(1.0713,.9723)+1.5;
           vec2 edge=abs(fract(pane)-.5);
           vec2 row=floor(pane);
           float lead=max(edge.x,edge.y);
           float stop=1.-smoothstep(.36,.518,lead);
           float chance=fract(dot(row,vec2(.3761,.3173)));
           float milk=.713+.162*stop+.123*chance+.043*sin(7.1*pane.x+4.3*pane.y);
           diffuseColor.rgb=vec3(.076,.072,.051);
           totalEmissiveRadiance=mix(vec3(.212,.121,.064),btSky*vec3(1.046,.956,.816)+vec3(.14,.095,.054),milk);
        }
     `)
   }
   const grille=tile(288,288,0,(c,w,h)=>{
      // Open geometric fret carved from the stone parapets. Narrow
      // cast shadows and a recessed centre distinguish the inside edge.
      function bar(x,y,t,length,width){
        c.save();c.translate(x,y);c.rotate(t)
        const g=c.createLinearGradient(0,-width/2,0,width/2)
        for(const [v,col] of [[0,'#6d583e'],[.09,'#87694e'],[.21,'#dab992'],[.29,'#b38e63'],[.71,'#c5a378'],[.85,'#d1b78d'],[1,'#72533b']])g.addColorStop(v,col)
        c.fillStyle=g;c.fillRect(-length/2,-width/2,length,width);c.restore()
      }
      for(let s of sides){
        bar(144,144,s*PI*.25,399,27)
        bar(144,144+s*131,0,288,27)
        bar(144+s*131,144,PI/2,288,27)
        bar(144,144+s*85,PI/2,124,23)
        bar(144+s*85,144,0,124,23)
      }
      c.fillStyle='#846248';c.fillRect(89,89,110,110)
      for(let s of sides){
        bar(144,144+s*55,0,123,15)
        bar(144+s*55,144,PI/2,123,15)
      }
      rosette(c,145,149,52,8,'#563f2c','#684529')
      rosette(c,144,143,52,8,'#d1b184','#745333')
      c.save();c.globalCompositeOperation='source-atop';c.fillStyle='rgba(151,144,102,.231)'
      c.fillRect(0,0,w,h);c.restore()
      rosette(c,144,143,27,8,'#ab8152','#6a4f3a')
      washes(c,w,h);grime(c,w,h,26)
   },.82,{alphaTest:.56,side:T.DoubleSide})
   grille.shadowSide=T.DoubleSide
   const relief=tile(512,192,0,(c,w,h)=>{
       c.fillStyle='#785d46';c.fillRect(0,0,w,h)
       // Winding vines, curled stems and five-leaved stone flowers.
       for(let k=0;k<2;k++){
         c.save();c.translate(0,k?0:6)
         for(let j=-1;j<3;j++){
           const x=256*j
           c.beginPath();c.moveTo(x,96);c.bezierCurveTo(x+104,-83,x+152,275,x+256,96)
           c.strokeStyle=k?'#b29774':'#4f3c29';c.lineWidth=k?9:15;c.stroke()
           for(let i=0;i<9;i++){
             const u=x+14+i*27,t=u/256,y=96-50*sin(t*TAU),s=i%2?-1:1
             c.save();c.translate(u,y);c.rotate(-.68*cos(t*TAU)+s*1.127)
             const g=c.createLinearGradient(6,-14,5,14)
             g.addColorStop(0,'#d9c297');g.addColorStop(.48,'#ae9677');g.addColorStop(.54,'#785339');g.addColorStop(1,'#b39874')
             c.beginPath();c.moveTo(-4,0);c.bezierCurveTo(16,-8,20,-22,39,-5);c.lineTo(51,0);c.quadraticCurveTo(20,21,-4,0)
             c.fillStyle=k?g:'#523f31';c.fill();c.restore()
           }
           rosette(c,x+63,122,36,7,k?'#cbb18e':'#573f2b',k?'#85654c':'#624533')
           rosette(c,x+188,69,33,6,k?'#b29572':'#56412f',k?'#79593a':'#4f3b26')
         }
         c.restore()
       }
       for(let y of [6,180]){
         c.fillStyle='#654633';c.fillRect(0,y,w,11)
         c.fillStyle='#c8b291';c.fillRect(0,y,w,6)
       }
       grime(c,w,h,21)
   })
   // Blind arcades alternate ochre and faded blue lozenges. Two niches
   // in the long wall of each loggia carry a worn figurative panel. The
   // third quarter is reserved for the lattice beside the Mall stair.
   const mural=tile(k.eco?784:1280,k.eco?336:548,0,(c,w,h)=>{
     function paintedFigure(){
       // An interpretation of the small, weathered trompe-l'œil group.
       // Draw the figure and its painted architectural canopy in layers,
       // then run the same scouring and water-damage pass over the wall.
       const brown='#69503a',umber='#826446',ochre='#bc9265',verdigris='#707a73',plaster='#d8be95'
       const trace=(d,fill,stroke=brown,size=1.72)=>{
         const shape=new Path2D(d)
         if(fill){c.fillStyle=fill;c.fill(shape)}
         if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke(shape)}
       }
       trace('M60 439V193 A108 108 0 0 1 276 193V439Z',umber,brown,2.2)
       for(const u of sides){
         c.save();c.translate(168,0);c.scale(u,1)
         trace('M6 93 Q106 145 99 211 L91 222 Q26 192 6 93Z',ochre)
         trace('M6 93 Q31 180 91 222 Q3 199 6 93',plaster)
         for(let j=0;j<6;j++){
           trace('M12 105 Q'+(31+j*11)+' 162 '+(44+10*j)+' 208',null,'#6551368f',1.6)
         }
         trace('M3 175 Q59 215 99 159 Q76 224 5 205Z',verdigris)
         trace('M17 192 Q58 213 93 175',null,plaster,3.8)
         trace('M95 212 H103 V411 H84 V282Z',ochre)
         trace('M37 265 Q69 271 88 287 L77 359 29 365Z',verdigris)
         trace('M45 318 Q70 310 74 301 L67 369 28 365Z',ochre)
         c.restore()
       }
       trace('M160 164 Q168 154 175 164 L184 185 178 202 181 237 152 218 143 195Z','#745037')
       trace('M145 202 Q147 180 157 179 Q173 178 175 195 L170 209 166 220 174 235 140 230 151 219 149 208Z',plaster)
       trace('M143 198 Q140 167 160 170 Q182 174 174 200 Q166 190 164 180 Q156 194 143 198Z',brown)
       trace('M148 200 Q151 198 156 200L153 204 149 205 M155 210 Q159 213 164 209',null,umber,1.17)
       trace('M122 226 Q140 211 164 231 L187 216 219 235 201 258 199 289 217 321 125 327 145 267Z',verdigris)
       trace('M134 222 Q144 257 195 253 Q168 269 146 267 L166 276 199 267 147 292Z',ochre)
       trace('M122 226 L98 292 118 300 139 235Z',plaster)
       trace('M101 283 L100 299 142 318 150 308 113 285Z',ochre)
       trace('M212 237 Q238 248 230 276 L181 269 148 257 167 253 218 259Z',plaster)
       trace('M142 285 Q183 292 199 279 L224 319 199 349 203 405 224 417 183 424 124 422 146 372 129 355 125 317Z',ochre)
       trace('M159 296 Q128 308 146 331 L157 341 Q176 339 154 391L137 415 161 401 174 354 200 337 183 309Z',plaster)
       trace('M184 310 Q203 331 179 362 L172 404 202 413 186 397 199 344 219 321Z',verdigris)
       trace('M77 419 Q92 388 119 412 L147 404 Q168 415 181 408 L224 416 243 401 266 424 266 433H77Z','#82713f')
       for(let j=0;j<13;j++){
          const x=76+j*14,y=420-11*cos(j*.54)
          rosette(c,x,y,5+(j*7)%6,5,j%3?ochre:plaster,umber)
       }
     }
     function* archPanel(n){
       c.save();c.scale(w/1344,h/576);c.translate(n*336,0)
       c.beginPath();c.rect(0,0,336,576);c.clip()
       const center=194,cream='#ceb891',chalk='#e5cfa9',stone='#ae875e',red='#a84a3a',blue=n?'#37697a':'#835233'
       c.fillStyle=stone;c.fillRect(0,0,336,576)
       const arc=(r,b,col,sw)=>{
         c.beginPath();c.arc(168,center,r,PI,TAU);c.lineTo(168+r,b);c.lineTo(168-r,b);c.closePath()
         c.strokeStyle=c.fillStyle=col;c.lineWidth=sw||1
         if(sw)c.stroke();else c.fill()
       }
       arc(153,491,cream);arc(151,491,red,2);arc(146,487,chalk,3)
       arc(131,470,blue,24);arc(116,456,red,3);arc(111,452,chalk,3)
       function medallion(x,y){
         c.fillStyle=red;c.beginPath();c.arc(x,y,13.2,0,TAU);c.fill()
         c.strokeStyle=chalk;c.lineWidth=3.2;c.stroke()
         rosette(c,x,y,11,6,'#ab815b','#68452a')
         rosette(c,x,y,7.8,8,stone,chalk)
       }
       for(let i=0;i<7;i++){
         const a=i*PI/6
         medallion(168+131*cos(a),center-131*sin(a))
       }
       for(let i=1;i<=4;i++)for(let x of [37,299])medallion(x,194+i*69)
       for(let i=1;i<=3;i++)medallion(37+i*65.5,470)
       c.fillStyle=blue;c.fillRect(61,center-1,214,244)
       c.fillStyle=red;c.fillRect(57,center-8,222,4);c.fillRect(57,center+248,222,4)
       c.save();c.beginPath();c.rect(60,center,216,244);c.clip()
       for(let j=-1;j<=7;j++)for(let i=0;i<=3;i++){
          if(!i&&!(j%3))yield
         const x=60+i*72+(j%2)*36,y=center+40.6*j
         c.beginPath();c.moveTo(x,y-40.6);c.lineTo(x+36,y);c.lineTo(x,y+40.6);c.lineTo(x-36,y)
         c.closePath();c.fillStyle=(n?['#387483','#486783','#255866']:['#a05a44','#996b4e','#8b503a'])[rand()*3|0];c.fill()
         c.strokeStyle=chalk;c.lineWidth=8;c.stroke()
         c.strokeStyle='#996d48';c.lineWidth=2;c.stroke()
         const hue=n?'#b09570':cream
         rosette(c,x,y,n?13:23,6,hue,blue)
         rosette(c,x,y,n?7:13,4,red,stone)
         for(let u of sides)rosette(c,x+32*u,y,5.2,5,stone,chalk)
       }
       c.restore()
       for(let u of sides){
         c.beginPath();c.moveTo(168+u*38,179);c.lineTo(168+u*103,179)
         c.quadraticCurveTo(168+u*97,130,168+u*59,110);c.closePath()
         c.fillStyle=blue;c.fill();c.strokeStyle=red;c.lineWidth=3;c.stroke()
         rosette(c,168+u*71,158,18,7,cream,blue)
       }
       for(const [r,tint] of [[51,red],[48,chalk],[45,blue],[42,cream],[37,'#90664a']]){
         c.fillStyle=tint;c.beginPath();c.arc(168,133,r,0,TAU);c.fill()
       }
       rosette(c,168,133,35,4,cream,blue);rosette(c,168,133,29,4,blue,cream);rosette(c,168,133,12,5,chalk,red)
       if(n===3)paintedFigure()
       // Water staining and irregular loss of pigment on the old plaster.
       const gradient=c.createLinearGradient(0,0,0,576)
       gradient.addColorStop(0,'#40250e86');gradient.addColorStop(.34,'#e0b6841d')
       gradient.addColorStop(.61,'#d8af7923');gradient.addColorStop(.851,'#664b312a')
       gradient.addColorStop(1,'#301a0acc')
       c.fillStyle=gradient;c.fillRect(0,0,336,576)
       const rim=c.createLinearGradient(0,0,336,0)
       for(let [t,ink]of [[0,'#160906c7'],[.12,'#3b2f2426'],[.52,'#ffe1a523'],[.88,'#43322626'],[1,'#160906ca']])rim.addColorStop(t,ink)
       c.fillStyle=rim;c.fillRect(0,0,336,576)
       for(let i=0;i<196;i++){
          c.fillStyle=rand()>.4?'#e7cb992b':'#62381920'
          c.fillRect(rand()*336,rand()*571,1.24+4*rand(),2.4+51*rand())
       }
       for(let i=0;i<12;i++){
         const v=i*46+12
         c.fillStyle='#4d291922';c.fillRect(0,v,336,1)
         c.fillStyle='#fdeac223';c.fillRect(0,v+1,336,1)
       }
        c.restore()
        yield
      }
      function* entryLattice(){
        c.save();c.scale(w/1344,h/576);c.translate(672,0)
       c.beginPath();c.rect(0,0,336,576);c.clip()
        c.fillStyle='#726858';c.fillRect(0,0,336,576)
        for(let j=0;j<=18;j++)for(let i=0;i<=6;i++){
          if(!i&&j&&j%4===0)yield
          const x=56*i+j%2*28,y=32*j
          c.beginPath();c.moveTo(x,y-32);c.lineTo(x+28,y);c.lineTo(x,y+32);c.lineTo(x-28,y);c.closePath()
          const g=c.createLinearGradient(x,y-29,x,y+29)
          g.addColorStop(0,'#544d3e');g.addColorStop(1,'#ae9f7d')
          c.fillStyle=g;c.fill();c.strokeStyle='#d6c7a1';c.lineWidth=6;c.stroke()
          c.strokeStyle='#786645';c.lineWidth=1;c.stroke()
          rosette(c,x,y+3,15,4,'#63513b','#5b4636')
          rosette(c,x,y,14,4,'#bbac89','#846d4c')
       }
        c.restore()
        yield
      }
      for(const n of [0,1,3])paintDetail(c,archPanel(n))
      paintDetail(c,entryLattice())
      paintDetail(c,weather(c,w,h,24))
   },.789,{emissive:0x210f04})
   mural.emissiveMap=mural.map
   const time=k.time||{value:0}
    const gonfalon=tile(160,320,0,(c,w,h)=>{
      // Fine, slightly glossy warp and reinforced edges on the pair of
      // green standards visible in the Conservancy's May 2018 photograph.
      const textile=c.createLinearGradient(0,0,w,0)
      for(let [t,col] of [[0,'#689128'],[.116,'#5d9123'],[.476,'#77ae2b'],
           [.5,'#6c9822'],[.694,'#73ad22'],[1,'#60972e']])textile.addColorStop(t,col)
      c.fillStyle=textile;c.fillRect(0,0,w,h)
      for(let i=0;i<w;i+=2){
        c.fillStyle=i%4?'#2b48081c':'#e2f8a91b';c.fillRect(i,0,1,h)
      }
      for(let i=0;i<h;i+=3){
        c.fillStyle=i%2?'#52691623':'#efecc419';c.fillRect(0,i,w,.8)
      }
      for(let t of [1,76,82,156]){
        c.fillStyle='#47653099';c.fillRect(t,0,2,h)
        for(let i=0;i<h;i+=3){
          c.fillStyle='#dde382bd';c.fillRect(t+.37,i,.74,1.9)
        }
      }
      for(let y of [5,9,314,316]){
        c.fillStyle='#c1d766db';c.fillRect(0,y,w,.94)
      }
      grime(c,w,h,7)
    },.824,{side:T.DoubleSide})
    gonfalon.name='Bethesda · summer standards'
    // Pin the hoist. A slow, coherent billow travels to the points.
    gonfalon.customProgramCacheKey=()=>'BethesdaGonfalons'
    gonfalon.onBeforeCompile=s=>{
      s.uniforms.btClock=time
      s.vertexShader='uniform float btClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float freeEnd=1.-uv.y;
        float gust=1.34*btClock - 4.5*freeEnd + .692*position.x;
        float flex=freeEnd*freeEnd*(.76+.24*sin(.768*btClock+position.z));
        transformed+=flex*vec3(.186*sin(gust*.721),.137*(1.+cos(gust)),.339*sin(gust+3.*uv.x));
      `)
    }
    out.gonfalon=gonfalon
   // Two polished stones share a draw call. Their joints follow the eight
   // outfalls and the pink shafts each have a different mineral grain.
   const honed=out.granite.clone()
   honed.name='Bethesda · wet bluestone and cut granite'
   honed.roughness=.43
   honed.customProgramCacheKey=()=>'BethesdaPlinth3'
   honed.onBeforeCompile=s=>{
     s.uniforms.btLeaf={value:relief.map}
     s.vertexShader='varying vec3 btBase;\n'+s.vertexShader.replace('#include <uv_vertex>',`
       #include <uv_vertex>
       vec2 localP=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
       btBase=vec3(localP.x,position.y-17.30,localP.y);
     `)
     s.fragmentShader='varying vec3 btBase; uniform sampler2D btLeaf;\n'+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 p=btBase.xz;float y=btBase.y, r=length(p);
       float q=atan(p.x,p.y)*1.273239545+4.;
       vec2 uv0=vec2(p.x+p.y*.718,y-.156*p.y);
       float grain=texture2D(map,uv0*1.057).r;
       float rain=texture2D(map,vec2(q*2.,y*.267)).g;
       float salt=texture2D(map,uv0*4.27).r;
       float strata=fract(17.583*floor(q))*.184+.89;
       float seam=min(fract(q),1.-fract(q));
       // Blue-grey coping, warm fluting, individually honed pink shafts.
       float aa=min(.064,max(.0002,fwidth(q)));
       float joint=1.-smoothstep(.001,.004+.45*aa,seam);
       // Damp streaks from the spouts follow the face of the octagon.
       float trail=texture2D(map,vec2(q*.773,y*.062)).g;
       float jet=1.-smoothstep(.0,.109,seam+.031*(rain-.415));
       float streak=smoothstep(.171,.409,.41*trail+.43*rain+.091*salt);
       vec3 c=vec3(.094,.071,.052);
       float wetness=.41;
       if(y<1.24){
         float dark=1.-smoothstep(.353,.833,y+.167*(trail-.36));
         wetness=.612+.32*dark;
         // Copper run-off and a mineral tidemark on the faceted base.
          float stain=smoothstep(.299,.471,.604*rain+.396*trail+.071*jet);
          c*=mix(vec3(1.),vec3(.469,.754,.556),stain*dark);
          c*=1.-dark*.312;
          float highWater=1.-smoothstep(.007,.047,abs(y-.403+.112*(rain-.341)+.154*(salt-.432)));
          c+=vec3(.037,.042,.031)*highWater;
         // Low spillway mouths bracket the splash plate. Model them
         // within the stone shader so they cannot flash in silhouette.
         float hole=1.-smoothstep(.0,.013,max(abs(fract(q)-.5)-.072,y-.485));
         c*=1.-.846*hole;
         if(y>.848 && y<1.131){
           vec3 leaf=texture2D(btLeaf,vec2(q,(y-.848)*3.53)).rgb;
           c=mix(vec3(.026,.019,.013),vec3(.128,.085,.057),leaf.r*1.48);
           wetness=.71;
         }
         c*=1.-.6*joint-.185*jet;
         c*=1.-.57*(1.-smoothstep(.004,.011,abs(y-.559)));
       }else if(y<2.095){
          c=mix(vec3(.015,.013,.011),vec3(.174,.121,.073),smoothstep(1.21,1.69,r));
          c*=.32+.526*smoothstep(1.23,1.45,y)*(1.-smoothstep(1.76,2.04,y));
          strata=fract(23.81*floor(2.*q+.5))*.24+.86;
       }else if(y<2.881 && r>1.05){
          float sun=smoothstep(1.29,2.76,r);
          c=mix(vec3(.032,.023,.014),vec3(.166,.127,.09),sun*sun);
          float lip=smoothstep(2.36,2.607,y);
          float drip=smoothstep(.18,.718,1.19-trail*1.89+jet*.417);
          c*=1.-.411*lip-.291*lip*drip-.118*jet;
          float spoke=abs(fract(q*7.+.5)-.5);
          c*=1.-.24*(1.-smoothstep(.012,.057+aa,spoke))-.46*joint;
          wetness=.22+.628*drip;
       }else{
          c=mix(vec3(.057,.036,.027),vec3(.132,.089,.056),smoothstep(3.13,3.37,y));
          c*=1.-.53*joint;
          wetness=.843;
       }
       diffuseColor.rgb=c*strata*(.129+grain*.93+rain*.784+salt*.342)*(.632+.413*streak);
     `).replace('#include <roughnessmap_fragment>',`
       float roughnessFactor=clamp(.591-.394*wetness+.147*(salt-.419),.155,.67);
     `).replace('#include <opaque_fragment>',`
       vec3 mirror=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
       float reflection=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
       float bright=smoothstep(.135,.61,mirror.y+.21*salt);
       float openSky=smoothstep(1.52,2.29,r)*smoothstep(.268,1.15,y)+.332*step(2.886,y);
       vec3 echo=mix(vec3(.019,.024,.011),vec3(.248,.303,.349),bright);
       outgoingLight+=echo*wetness*openSky*(.091+.418*reflection)*(.68+.518*streak);
       #include <opaque_fragment>
     `)
   }
   const pond=new T.MeshStandardMaterial({color:0x556547,roughness:.19,metalness:.05})
   pond.customProgramCacheKey=()=>'BethesdaRipples7'
   pond.onBeforeCompile=s=>{
      s.uniforms.btClock=time
      s.uniforms.btSurface={value:out.granite.map}
      s.vertexShader='varying vec2 btP; varying float btLevel;\n'+s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        btLevel=position.y-17.30;
        vec2 planeP=mat2(.960803,.277232,-.277232,.960803)*(position.xz-vec2(-920.2821746,-6223.9724531));
        btP=planeP*vec2(1.,-1.)/27.76+.5;
      `)
      s.fragmentShader='uniform sampler2D btSurface; uniform float btClock; varying vec2 btP; varying float btLevel;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
        vec2 p=(btP-.5)*27.76;
        float d=length(p), t=btClock;
        // Two anisotropic scales of drifting roughness reuse the granular
        // granite sheet. Project in pool space so glints do not stick to
        // the screen. The ripples originate at each of the eight spouts.
        vec2 grain=vec2(texture2D(btSurface,mat2(.127,.013,-.023,.059)*p+vec2(.034,-.008)*t).r,
                        texture2D(btSurface,mat2(.054,-.025,.026,.171)*p+vec2(-.012,.051)*t).r)-.462;
        float phase=sin(dot(p,vec2(-1.88,2.43))+.836*t);
        float r=sin(dot(p,vec2(4.231,9.13))+1.661*t+2.97*phase)*.020
               +sin(dot(p,vec2(-14.9,3.47))-2.192*t-1.71*phase)*.012;
        // Eight sources, rather than an unbroken ring of foam. Fold into
        // the nearest octant and measure distance to each ballistic landing.
        vec2 landing=abs(p+vec2(-.032,-.013));
        vec2 quadrant=vec2(max(landing.x,landing.y),min(landing.x,landing.y));
        float ring=min(length(quadrant-vec2(3.746,0.)),length(quadrant-vec2(2.65)));
        if(btLevel>1.)ring=abs(d-(btLevel>4.?.737:1.672));
        ring+=.03*sin(42.*p.y+11.*r)+.027*sin(p.x*16.+3.*t)+grain.y*.198;
        float w=sin(24.*ring-6.7*t+9.*r)*exp(-.719*abs(ring));
        float impact=exp(-(btLevel>1.?43.:7.22)*ring*ring);
        vec2 riffle=sin(vec2(dot(p,vec2(27.91,-16.21)),dot(p,vec2(17.314,36.94)))+t*vec2(-3.79,3.65)+vec2(63.,127.)*r);
        vec2 ripple=vec2(r+.017*phase,.014*sin(13.82*p.y-5.47*p.x+31.*r+t));
        ripple+=.019*riffle+.108*w*vec2(1.,cos(21.*p.x))+.187*grain;
        normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
        float sky=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
        float foam=impact*smoothstep(-.67,.811,w+3.*r+grain.x*5.33+.32*sin(p.y*63.+7.*t));
        totalEmissiveRadiance+=sky*vec3(.19,.309,.36)+vec3(foam*.39);
        diffuseColor.rgb*=.73+r*2.+.49*w;
      `).replace('#include <opaque_fragment>',`
         // A reflection of the actual stepped pedestal, bowls and angel.
         // Probe the reflected ray at each horizontal ledge and along
         // the axis. The close water surface only needs the fountain's
         // silhouette, so it costs no second camera or texture target.
         // World anchor, heading and 17.3 m relief pad match the city projection.
         vec2 poolPt=(btP-.5)*27.76*vec2(1.,-1.);
         vec2 eyeXZ=cameraPosition.xz-vec2(-920.2821746,-6223.9724531);
         eyeXZ=mat2(.960803,.277232,-.277232,.960803)*eyeXZ;
         vec2 sight=poolPt-eyeXZ; float len=max(.1,length(sight));
         vec2 axis=sight/len;
         float h=max(.03,abs(cameraPosition.y-17.3-btLevel));
         vec2 btNoise=ripple*vec2(.53,.31)+.018*vec2(sin(p.y*53.+t*.3),sin(p.x*49.-t*.4));
         float slope=max(.01,h/len+btNoise.x);
         vec2 drift=normalize(axis+vec2(axis.y,-axis.x)*btNoise.y);
         float run=-dot(poolPt,drift), plane=run*slope+btLevel-.319;
         vec2 closeXZ=poolPt+drift*run;
         float crossD=length(closeXZ);
         float pedestal=mix(2.22,1.46,smoothstep(.45,1.04,plane));
         pedestal=mix(pedestal,.71,smoothstep(1.79,2.5,plane));
         pedestal=mix(pedestal,.38,smoothstep(4.54,5.22,plane));
         float base=(1.-smoothstep(pedestal-.12,pedestal+.08,crossD))*step(.0,run)*(1.-smoothstep(6.8,7.42,plane));
         float wing=(1.-smoothstep(.09,.378,abs(plane-7.11-.235*crossD)))*(1.-smoothstep(.61,1.74,crossD))*step(.0,run);
         float face=max(wing,base);
         float lower=length(poolPt+drift*(2.53/slope));
         float upper=length(poolPt+drift*(4.864/slope));
         if(btLevel<1.)face=max(face,max(1.-smoothstep(2.82,3.1,lower),1.-smoothstep(1.27,1.5,upper)));
         else if(btLevel<4.)face=max(face,1.-smoothstep(1.41,1.54,length(poolPt+drift*(2.245/slope))));
        // Seen from the upper deck, a lower blue-grey sky band gives
        // way to the wooded north bank. Keep a narrow open slot over
        // the lake on the camera's left rather than a level skyline.
        float canopy=.184+.046*sin(13.*axis.y+15.*axis.x)+.033*cos(34.*axis.y+41.*axis.x);
        canopy-=.076*(1.-smoothstep(.018,.156,abs(axis.x+.034)))*(1.-step(.0,axis.y));
        float cut=smoothstep(canopy-.069,canopy+.083,slope+.021*sin(axis.x*83.)+grain.x*.19+riffle.y*.026);
        vec3 skyLight=mix(vec3(.036,.062,.022)*(.877+3.41*r),vec3(.199,.261,.314),cut);
        skyLight*=.872+.216*riffle.x+.181*riffle.y+.586*grain.y;
        vec3 basin=vec3(.047,.063,.028)*(.929+2.71*r+.326*w+.136*riffle.y);
         vec3 echo=mix(skyLight,vec3(.017,.025,.018),face*.982);
        // The sheltered water close to the stone is darker than the
        // canopy. Keep the white impact rings visible in the reflection.
        outgoingLight=mix(outgoingLight*.146+basin,echo,clamp(.211+.736*sky,.194,.921));
        if(btLevel<1.)outgoingLight*=.35+.65*smoothstep(2.11,3.28,d);
        // Bright edges roll outwards from the eight impacts. Damp the
        // narrower bands when they become smaller than a screen pixel.
        float support=1.-smoothstep(.062,.216,fwidth(ring));
        float crest=.5+.5*cos(31.612*ring-8.3*t+4.6*phase+28.*r);
        float rings=support*crest*crest*smoothstep(.091,.259,ring)*exp(-1.635*ring);
        outgoingLight+=vec3((foam*.677+.052*impact+.139*rings)*(btLevel>1.?.73:1.));
         if(btLevel>1.)outgoingLight*=.69+.34*smoothstep(.5,2.15,d);
         outgoingLight*=.38+.62*smoothstep(.0,.62,13.95-d);
         #include <opaque_fragment>
      `)
   }
   pond.userData.noShadow=true
   // Water film divides along the bronze scallops and disintegrates as it
   // accelerates. Particle trajectories underneath use the same fall times.
   const flow=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
   flow.name='Bethesda · spillway'
   flow.forceSinglePass=true
   flow.customProgramCacheKey=()=>'BethesdaCascade8'
   flow.userData.noShadow=true
   flow.onBeforeCompile=s=>{
      s.uniforms.btClock=time
      s.vertexShader='uniform float btClock; varying vec4 btDrop;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float u=uv.x,seed=floor(uv.y*.5),v=uv.y-2.*seed;
        float phase=u*8.-btClock*11.22+seed*33.7;
        float billow=sin(phase)+.43*sin(phase*1.91+v);
        transformed.xz+=u*u*vec2(.049+.032*billow,.024*sin(phase*1.7));
        btDrop=vec4(u,v,phase,1.-step(16.,seed));
      `)
      s.fragmentShader='varying vec4 btDrop;\n'+s.fragmentShader.replace('#include <color_fragment>',`
         float u=btDrop.x,phase=btDrop.z;
         float x=btDrop.y+.042*u*sin(phase*1.3+btDrop.y*8.);
         float a=sin(phase*1.7+2.5*sin(x*33.+phase*.26)+cos(x*21.));
         float b=cos(phase*4.17+4.*sin(x*41.+1.4*a));
         float pulse=.42*b+.62*a+.27*cos(x*39.);
         float silver=smoothstep(-.13,.84,pulse);
         float thread=.11+.89*smoothstep(-.32,.91,sin(22.*x+phase*.31)+sin(53.*x+u*7.));
         float edge=smoothstep(0.,.093,min(x,1.-x));
         float breakup=smoothstep(.17,.98,u);
         float lip=.717+.275*sin(phase*.121+3.81*sin(phase*.0172));
         // The upper bowl runs over its whole lip. Each of the lower
         // eight spouts begins with a smooth dark core and becomes a
         // bead chain as it falls. Keep gaps between the lit droplets.
         float wet=smoothstep(.29,.96,a+.32*b);
         float jet=btDrop.w*(1.-.763*breakup);
         float alpha=edge*mix(.064+thread*.424*silver,.011+thread*.439*silver,breakup)*lip;
         float body=1.-smoothstep(.186,.483,abs(x-.512+.051*b));
         alpha=mix(alpha,edge*(.18+.45*body+.143*wet),jet);
         vec3 tone=mix(vec3(.28,.367,.424),vec3(.037,.073,.113),jet);
         diffuseColor=vec4(tone+vec3(.97,1.01,1.06)*(silver*.652+.778*wet*wet+.136*thread),alpha);
      `)
   }
   // Velocity-aligned billboards are batched once. Each seed stores a
   // launch velocity in the colour attribute, flight time and phase in UV.
   const spray=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true})
   spray.name='Bethesda · splash and drift';spray.userData.noShadow=true
   spray.customProgramCacheKey=()=>'BethesdaMist3'
   spray.onBeforeCompile=s=>{
      s.uniforms.btClock=time
      s.vertexShader='uniform float btClock; varying vec2 btD; varying vec2 btF;\n'+s.vertexShader.replace('#include <project_vertex>',`
         float period=abs(uv.x), phase=abs(uv.y);
         float mist=step(1.,phase);
         float u=fract(phase+btClock/period),t=u*period;
         vec3 pt=position+color*t;
         pt.y-=4.905*t*t;
         pt.x+=.137*t*t*(.77+.21*sin(btClock*1.553));
         vec4 mvPosition=modelViewMatrix*vec4(pt,1.);
         vec2 v=(mat3(modelViewMatrix)*(color-vec3(0.,9.81*t,0.))).xy;
         vec2 along=normalize(v+vec2(.0001));
         btD=sign(uv);
         vec2 size=vec2(mix(.008+.006*u,.049+.058*u,mist));
         size.y+=length(v)*.0039;
         mvPosition.xy+=mat2(along.y,-along.x,along.x,along.y)*(size*btD);
         gl_Position=projectionMatrix*mvPosition;
         float alpha=mix(.887,.107,mist)*(1.-smoothstep(44.,88.,-mvPosition.z));
         btF=vec2(alpha*(1.-u*u*.68),phase*133.+u*15.);
      `)
      s.fragmentShader='varying vec2 btD; varying vec2 btF;\n'+s.fragmentShader.replace('#include <color_fragment>',`
         float fall=max(0.,1.-dot(btD,btD));
         float spark=.5+.5*sin(btF.y);
         diffuseColor=vec4(vec3(.835,.91,.972)+fall*spark*1.42,btF.x*fall*fall);
      `)
   }
   Object.assign(out,{honed,stone,shade,cream,brick,apron,coping,ashlar,bronze,ceiling,grille,relief,mural,pond,flow,spray})
   }else{
   // Full-width weathered longitudinal boards. The studs, end checks,
   // occasional Dutchman and long fibres are in board space.
   // The restored planks run the length of the crossing. Each has a
   // separate stain, offset end cuts and arched earlywood rings. Keep
   // colour and height in one mip chain so the fine joints fade out
   // gradually at the crown. Generate the grain in short CPU slices.
   function decking(){
     const width=768,slat=24,planks=width/slat
     const data=new Uint8ClampedArray(width*width*4)
     const ring=new Float32Array(2048),tint=new Float32Array(2048)
     for(let i=0;i<ring.length;i++){
       const r=.5+.5*cos(TAU*i/2048)
       ring[i]=r*r*r*r
       tint[i]=sin(TAU*i/2048)
     }
     const map=new T.DataTexture(new Uint8Array(data.buffer),width,width)
     map.colorSpace=T.SRGBColorSpace
     map.generateMipmaps=true
     map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
     map.wrapT=map.wrapS=T.RepeatWrapping
     map.anisotropy=4
     const m=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0057,roughness:.697,side:T.DoubleSide})
     m.name='Bow Bridge · long boards'
     const r=k.rng(70696),slots=[]
     for(let i=0;i<planks;i++){
       const edge=abs(i-15.5)
       slots.push({
         drift:r()*2-1,lean:r()*1.253-.64,tone:r()*31-16,
         sway:.1+r()*.199,phase:r()*2048|0,taper:.32+.68*r(),
         point:r()*1.37-.785,salt:r()*0x7fffffff|0,
         start:r()*width|0,cut:i%3?311+(r()*204|0):width,
         shade:1-.121*clamp((edge-12.8)*.63)
       })
     }
     function grain(i,start){
       const q=slots[i],grain=.716+.203*q.drift
       let seed=q.salt
       for(let j=start;j<start+384;j++){
         const y=(j+q.start)%width,u=2048*y/width,t=1-abs(2*y/width-1)
         const age=clamp(t*5)
         const butt=y===0||y===q.cut,cut=y>=q.cut
         const centre=.151*q.lean*tint[(u*3+q.phase)&2047]+.473*q.drift
         const wind=q.sway*tint[(u+q.phase)&2047]+.034*tint[(u*3+q.phase)&2047]
         const sag=q.taper*(.47+.53*tint[(u+q.phase)&2047])
         const swale=.05+.041*tint[(u*2+q.phase)&2047]
         const belly=.25+.44*t+.09*tint[(u*3+q.phase)&2047]
         // January 2024 resurfacing. Warm and silvery lengths interleave,
         // with short dark end-grain shoulders at the staggered joins.
         const shade=q.tone+(cut?-12*q.drift+5*q.lean:0)-5.6*(1-age)+
           4.7*tint[(u*4+q.phase)&2047]+2.2*tint[(u*17+q.phase)&2047]
         const Y=(y-248)/37,Y2=Y*Y
         const base=(j*width+i*slat)*4
         for(let x=0;x<slat;x++){
           const p=base+4*x,a=(x+.5)/slat-.5,U=a+centre+wind
           const K=a-q.point,D=K*K*63+Y2
           const knot=D<1.6?.81/(.66+D):0
           const bump=.19*knot*(K<0?-1:1)
           const arc=sqrt(U*U+.111+sag*swale)+.26*belly+.094*wind+bump
           const late=ring[(arc*12352+q.phase)&2047]
           const fibre=tint[(a*22939+wind*979+q.phase)&2047]
           const flame=ring[(arc*3178+q.phase)&2047]
           seed=Math.imul(1664525,seed)+1013904223|0
           const noise=((seed>>>24)+((seed>>>12)&255)-255)*.088
           const pit=(seed&1023)<2?-39:0
           const edge=x===0?.587:x===slat-1?.887:x===1?1.046:1
           const join=butt?.528:1
           const v=(165+shade+noise+pit-25*late-13*flame+6.3*fibre-36*knot)*q.shade*edge*join
           data[p]=v
           data[p+1]=v*.817+8.4*grain
           data[p+2]=v*.641+14.9*grain
           data[p+3]=255
         }
       }
       q.salt=seed
     }
     for(let i=0;i<slots.length;i++)phases(function plankGrain(){grain(i,0)},function plankGrain(){grain(i,384)})
     phases(function dryBoards(){map.needsUpdate=true})
     return m
   }
   const boards=decking()
   // The interlocked ring and quatrefoil are a recessed iron casting.
   // Model the outer beads in relief and shade the recessed tracery.
   const lace=tile(384,384,0,(c,w,h)=>{
      c.save()
      c.fillStyle='#ad9974';c.fillRect(0,0,w,h)
      function ring(x,y,r){
         c.beginPath();c.arc(x,y,r,0,TAU)
         for(let [stroke,width] of [['#554333',53],['#93816f',47],['#f7e6c6',42],['#a49883',30],['#e4d7bd',23],['#fff9e9',10]]){
           c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
         }
      }
      function opening(x,y,r){
        c.beginPath()
        for(let j=0;j<80;j++){
          const a=TAU*j/80,k=r*(.822+.178*cos(a*4))
          c.lineTo(x+k*cos(a),y+k*sin(a))
        }
        c.closePath()
        c.lineWidth=22;c.strokeStyle='#7c6c58';c.stroke()
        c.lineWidth=13;c.strokeStyle='#eee1c5';c.stroke()
        c.fillStyle='#ac9a7f';c.fill()
      }
      for(let x of [-192,192,576])ring(x,192,168)
      for(let x of [0,384])ring(x,192,166)
      ring(192,192,111);opening(192,192,84)
      for(let x of [0,384]){
         c.beginPath();c.moveTo(x-43,3);c.lineTo(x+43,3);c.lineTo(x,27);c.closePath()
         c.fillStyle='#5e513d';c.fill()
      }
      c.restore()
      grime(c,w,h,14)
   },.63,{side:T.DoubleSide})
   lace.bumpMap=lace.map;lace.bumpScale=.007
   const patina=tile(256,256,0,(c,w,h)=>{
     c.fillStyle='#ead6ae';c.fillRect(0,0,w,h)
     washes(c,w,h)
     for(let i=0;i<94;i++){
       const x=rand()*w,y=rand()*h
       c.fillStyle='#64442d31';c.fillRect(x,y,1.36,1.37+rand()*4.7)
       c.fillStyle='#35231d2a';c.fillRect(x+.45,y+.62,.818,.912)
     }
     grime(c,w,h,14)
   },.45,{metalness:.12,side:T.DoubleSide})
   // Stalks and axillary leaflets on the sedge clumps that hide the
   // survey shoreline.
   const reed=tile(256,256,0,(c,w,h)=>{
      function stalk(x,y,u,v,tint,line){
        c.strokeStyle=tint;c.lineWidth=line;c.beginPath()
        c.moveTo(x,y);c.lineTo(u,v);c.stroke()
      }
      for(let i=0;i<27;i++){
        const a=(i/26-.5)*1.44,L=132+rand()*84,dx=L*sin(a)*.72
        let x=128+(rand()-.5)*39,y=249
        const X=x
        for(let j=1;j<=9;j++){
          const t=j/9,u=X+dx*t*t,v=249-L*cos(a)*t
          stalk(x,y,u,v,'#68632b',3.14-2.26*t)
          if(j>3)for(const s of sides){
            const angle=a*1.5+s*(.29+rand()*.9),size=4.8+rand()*14
            const tint='hsl('+(69+rand()*29)+',42%,'+(11+29*t+6*s+rand()*5)+'%)'
            c.save();c.translate(u,v);c.rotate(angle)
            c.fillStyle=tint;c.beginPath();c.moveTo(0,0)
            c.quadraticCurveTo(-8,-size*.49,0,-size)
            c.quadraticCurveTo(8,-size*.52,0,0);c.fill()
            stalk(0,0,0,-size*.74,'#daeca360',.78)
            c.restore()
          }
          if(j===9&&i%4===0){
             stalk(u,v,u+3,v-16,'#786127',3.1)
             stalk(u-.68,v,u+2,v-16,'#dcc090',1.18)
          }
          x=u;y=v
        }
      }
   },.85,{side:T.DoubleSide,alphaTest:.34})
   const walkway=tile(384,384,0,(c,w,h)=>{
     c.fillStyle='#6c635e';c.fillRect(0,0,w,h)
     washes(c,w,h)
     const band=c.createLinearGradient(0,0,0,h)
     band.addColorStop(0,'#2917087b');band.addColorStop(.102,'#23150710')
     band.addColorStop(.509,'#f7e5ca08');band.addColorStop(.911,'#624c2910');band.addColorStop(1,'#29170878')
     c.fillStyle=band;c.fillRect(0,0,w,h);grime(c,w,h,28)
   },.92)
   const wingStone=tile(384,384,2.383,(c,w,h)=>{
     c.fillStyle='#665141';c.fillRect(0,0,w,h)
     for(let j=0;j<7;j++)for(let i=-1;i<3;i++){
       const x=128*i+(j%2?64:0),y=h*j/7
       c.fillStyle='#c5a07e';c.fillRect(x+.82,y+1,127,h/7-1.35)
       c.fillStyle=['#785339','#92654c','#a37154','#986a4b','#855841'][rand()*5|0]
       c.fillRect(x+1.43,y+2,125.91,h/7-3)
       c.fillStyle='#39261b46';c.fillRect(x+1,y+1,127,2.35)
       for(let n=0;n<47;n++){
         c.fillStyle=['#41261125','#ffe3bc1f'][n%2]
         c.fillRect(x+rand()*118,y+rand()*(h/7-2),rand()*10,rand()*2.68)
       }
     }
     washes(c,w,h);grime(c,w,h,26)
   },.89)
   // Acanthus and bosses on the four faces of each urn pedestal.
   // Use the painted high points as a height field for raking light.
   const rosette=tile(256,256,0,(c,w,h)=>{
     c.translate(128,128)
     for(const [r,v] of [[128,'#e2d9c2'],[123,'#907f68'],[118,'#f4ecd6'],[111,'#9d896f'],[106,'#c2b29a']]){
       c.fillStyle=v;c.fillRect(-r,-r,r*2,r*2)
     }
     function disc(x,y,r,col){
       c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
     }
     function boss(x,y,r){
       disc(x,y,r+2,'#6d5743')
       const g=c.createRadialGradient(x-.19*r,y-.31*r,.05*r,x,y,r)
       g.addColorStop(0,'#faf3dd');g.addColorStop(.62,'#d0bfa3');g.addColorStop(1,'#948168')
       disc(x,y,r,g)
     }
     function petal(x,y,j,r,a){
       c.save();c.translate(x,y);c.rotate(j)
       const g=c.createLinearGradient(-a,0,a,0)
       for(let [u,v] of [[0,'#6a543c'],[.241,'#ddcdb0'],[.466,'#f4eed9'],[.62,'#c1b297'],[1,'#826f5a']])g.addColorStop(u,v)
       c.fillStyle=g;c.strokeStyle='#705f49';c.lineWidth=2
       c.beginPath();c.moveTo(0,0)
       c.bezierCurveTo(-a*.38,-.48*r,-a*1.57,-.65*r,0,-r)
       c.bezierCurveTo(a*1.57,-.65*r,a*.45,-.44*r,0,0)
       c.stroke();c.fill();c.restore()
     }
     for(const s of sides)for(const t of sides){
       const x=s*88,y=t*88
       petal(x,y,-s*PI/2,56,17)
       petal(x,y,t<0?PI:0,56,17)
       boss(x,y,14)
     }
     for(let [r,v] of [[103,'#745e49'],[99,'#ecdec0'],[93,'#f1ebd8'],[87,'#715e4f'],[83,'#b09b80']])disc(0,0,r,v)
     for(let i=0;i<12;i++)petal(0,0,TAU*i/12,83,24)
     for(let i=0;i<8;i++)petal(0,0,TAU*i/8+.192,59,19)
     for(let i=0;i<8;i++)boss(35*sin(TAU*i/8),35*cos(TAU*i/8),8.16)
     boss(0,0,24);grime(c,w,h,9)
   },.49,{metalness:.086})
   rosette.bumpMap=rosette.map;rosette.bumpScale=.021
   // Four independent sprays for the iron urns. Roots run along the
   // upper edge of a cell. Two wrap down over the rim as ivy and
   // white bacopa, two turn upwards into the centre of the planting.
   const sprays=tile(640,640,0,(c,w,h)=>{
      for(let kind=0;kind<4;kind++){
       const r=k.rng(5081+kind*9013),ivy=kind===0,spires=kind===3
       const ox=320*(kind%2),oy=kind<2?0:320
        const n=spires?17:ivy?7:10,step=spires?5:3
       function line(x,y,X,Y,width,tint){
         c.strokeStyle=tint;c.lineWidth=width;c.beginPath()
         c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
       }
       function leaf(x,y,t,L,br){
         const tint=ivy?83+24*r():kind===2?64+18*r():78+21*r()
         const H=br*(.84+r()*.32),s=ivy?33:49
         c.save();c.translate(x,y);c.rotate(t)
         c.scale((spires?.121:ivy?.577:.382)*L,L)
         c.beginPath();c.moveTo(0,0)
         if(ivy){
           c.bezierCurveTo(-.28,-.221,-.465,.087,-.926,.103)
           c.lineTo(-.618,.282);c.lineTo(-.923,.633);c.lineTo(-.314,.574)
           c.lineTo(.084,1);c.lineTo(.369,.556);c.lineTo(.925,.671)
           c.lineTo(.646,.318);c.lineTo(.873,.046)
           c.bezierCurveTo(.442,.088,.381,-.228,0,0)
         }else{
           c.bezierCurveTo(-.692,.197,-1.423,.723,.043,1)
           c.bezierCurveTo(1.34,.671,.833,.326,0,0)
         }
         const grad=c.createLinearGradient(-.66,0,.82,.379)
         for(let [p,v] of [[0,.651],[.43,.911],[.51,1.23],[1,.838]])
           grad.addColorStop(p,'hsl('+tint+','+s+'%,'+H*v+'%)')
         c.fillStyle=grad;c.fill()
         if(ivy){c.strokeStyle='#e5dfad86';c.lineWidth=.056;c.stroke()}
         if(!spires){
           line(0,.03,.04,.83,.044,'#ecf3c18e')
           for(let t of sides)line(0,.2,.782*t,.581,.032,'#f4efd27d')
         }
         c.restore()
       }
       function bloom(x,y,L,purple){
         c.save();c.translate(x,y);c.rotate(r())
         for(let i=0;i<5;i++){
           c.rotate(TAU/5);c.beginPath();c.ellipse(0,L*.44,L*.399,L*.548,.18,0,TAU)
           c.fillStyle=purple?['#ab3648','#cf5866','#e6898d'][i%3]:['#ebdfd3','#fffaf1','#e0e0ce'][i%3];c.fill()
         }
         c.fillStyle=purple?'#fcad52':'#f2bd38';c.beginPath();c.arc(0,0,L*.267,0,TAU);c.fill()
         c.restore()
       }
        function stem(i){
         const hue=.756+.242*r(),q=(i/(n-1)-.5)*2
         const L=(251+36*r())*(1-(spires?.29:.611)*abs(q)**1.73)
         const base=q*42,dirs=r(),count=5+((r()*4)|0)
         let x=base,y=-151
         for(let j=1;j<=count;j++){
            const t=j/count,d=sin(4.269*t+dirs*4.71)
            const u=base+q*(77*t)+d*22*t,v=t*L-151
            line(x,y,u,v,5.94-2.47*t,t<.24?'#404424':'#748143')
            const a=((q>0?-.391:.391)+d*.51)
            for(let s of sides){
              const theta=a+s*(.618+r()*.83),len=(spires?44:ivy?41:31)*(.64+.52*r())*(1-.314*t)
              leaf(u,v,theta,len,(23+20*t+14*r()-5*abs(q))*hue)
            }
            if(kind===1&&t>.343&&r()>.34)bloom(u+3,v,6.53+r()*4.6,false)
            if(kind===2&&j>=count-1){
              for(let b=0;b<3;b++)bloom(u+r()*22-11,v+r()*19,6+3*r(),true)
            }
            if(spires&&j===count)for(let b=0;b<9;b++)bloom(u+11*r()-5,v+b*2.54,2+4*r(),false)
            x=u;y=v
         }
       }
        for(let start=0;start<n;start+=step)phases(function urnLeaves(){
          c.save();c.translate(ox+160,oy+160);c.lineCap='round'
          c.beginPath();c.rect(-156,-156,312,312);c.clip()
          for(let i=start;i<min(start+step,n);i++)stem(i)
          c.restore();c.getImageData(ox,oy,1,1)
        })
      }
   },.836,{alphaTest:.296,side:T.DoubleSide})
   // Mica bands and darker wet lower faces in a narrow mineral tile.
   const schist=tile(384,256,0,(c,w,h)=>{
     const r=k.rng(58072),band=c.createLinearGradient(0,0,0,h)
     for(const [t,ink] of [[0,'#8b8476'],[.386,'#777369'],[.615,'#544e43'],[.821,'#3c4233'],[1,'#28291e']])band.addColorStop(t,ink)
     c.fillStyle=band;c.fillRect(0,0,w,h);washes(c,w,h)
     for(let i=0;i<528;i++){
       let x=w*r(),y=h*r(),length=3+66*r(),slope=(r()-.453)*.527
       c.beginPath();c.moveTo(x,y)
       for(let j=1;j<=6;j++)c.lineTo(x+j*length/6,y+j*length*slope/6+2*r())
       c.strokeStyle=['#23191132','#21171b34','#e2e2c933','#f2e3c61f'][i%4]
       c.lineWidth=.35+2*r();c.stroke()
     }
     for(let i=0;i<18;i++){
       let x=w*r(),y=h*r()
       c.beginPath();c.moveTo(x,y)
       for(let j=1;j<=9;j++){
         x+=14*r()-1.92;y-=r()*7.47
         c.lineTo(x,y)
       }
       c.strokeStyle='#30291b4f';c.lineWidth=1.16;c.stroke()
     }
     grime(c,w,h,39)
   },.734)
   schist.bumpMap=schist.map;schist.bumpScale=.043
   Object.assign(out,{boards,lace,patina,reed,walkway,wingStone,rosette,sprays,schist})
   return publish()
   }
   // The red tile paving is crossed by pairs of bluestone straps.
   // Repeat a small, worn running surface instead of scaling up a single
   // low-detail floor photograph to the entire 35-metre arcade.
   const floor=tile(k.eco?288:512,k.eco?288:512,0,(c,w,h)=>{
      c.save();c.scale(w/512,h/512)
       c.fillStyle='#49382c';c.fillRect(0,0,512,512)
       const colors=['#a66348','#a76553','#b16b5a','#965743','#9d5640','#ab6b51','#aa6d54']
       const age=k.rng(66311)
      for(let j=0;j<16;j++)for(let i=0;i<16;i++){
         const x=32*i,y=32*j,L=.18+.69*rand(),R=31.1+.56*rand()
         c.fillStyle=colors[rand()*colors.length|0]
         c.fillRect(x+L,y+.58,R-L,30.96)
         c.fillStyle='#4a241626';c.fillRect(x+L,y+29,L+30,1.75)
         c.fillStyle='#edb88c54';c.fillRect(x+L,y+.47,R-L,.86)
         c.fillStyle='#e8c7a946';c.fillRect(x+.37,y+1.44,.7,28.33)
         for(let a=0;a<8;a++){
           c.fillStyle=rand()<.5?'#573c3153':'#f3cea23e'
           c.fillRect(x+32*rand(),y+32*rand(),.54+rand()*1.46,.81+rand()*1.23)
         }
          // Old, rounded quarry tiles with uneven chamfers. Narrow rakes
          // of light pick up the small abrasions along visitors' routes.
          for(let j=0;j<4;j++){
            const dx=x+2+age()*24,dy=y+2+age()*23
            c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+1+age()*6,dy+age()*4)
            c.lineWidth=.4+age()*.87;c.strokeStyle=age()>.43?'#371f1342':'#dfbd812c';c.stroke()
          }
          if(rand()<.176){
           c.beginPath();c.moveTo(x+.2,y+.2);c.lineTo(x+5*rand(),y+.4)
           c.lineTo(x+1.6,y+2.6);c.lineTo(x+.3,y+5*rand())
           c.closePath();c.fillStyle='#4a3024a3';c.fill()
         }
      }
       c.restore();washes(c,w,h);grime(c,w,h,21)
   },.57)
   floor.name='Bethesda · arcade floor'
   floor.customProgramCacheKey=()=>'BethesdaPavers10'
   floor.onBeforeCompile=s=>{
     s.uniforms.btSky=sky
     s.vertexShader='varying vec2 btRoom;\n'+s.vertexShader.replace('#include <uv_vertex>',galleryVertex)
     s.fragmentShader=galleryCode+s.fragmentShader.replace('#include <map_fragment>',`
       vec2 p=btRoom;
       vec2 grid=(p-vec2(-1.625,${FRONT}))/vec2(3.25,${bay.toFixed(3)});
       vec2 t=grid*15.;
       vec3 paving=texture2D(map,t/16.).rgb;
        vec2 edge=abs(fract(grid+.5)-.5);
        vec2 band=abs(edge-vec2(.114,.131));
        vec2 fw=fwidth(grid);
        float aa=max(.00042,min(.022,.5*(band.x<band.y?fw.x:fw.y)));
        float grain=texture2D(map,p*.662).r;
        float notch=min(band.x,band.y)+.0042*(grain-.361);
        float strap=1.-smoothstep(.029-aa,.029+aa,notch);
        float sill=1.-smoothstep(.529-aa*3.,.529+aa*3.,p.y-${FRONT});
        strap=max(strap,sill);
        // Granite is laid in sections along the strips, which continue
        // through the intersections. Riven edges break up the highlights.
        float seams=(band.x>band.y?p.x:p.y)*1.341;
        float slab=fract(floor(seams+.817)*.18627);
        float seam=abs(fract(seams+.317)-.5);
        vec3 gray=vec3(.161,.153,.147)*(.087+.91*paving.r+1.334*grain+.222*slab);
        float cut=1.-smoothstep(.0002,.00142+aa,abs(notch-.029));
        cut=max(cut,strap*(1.-smoothstep(.0002,.004+aa,seam)));
        cut=max(cut,1.-smoothstep(0.,.009+aa*2.,abs(p.y-${FRONT}-.529)));
        cut*=.00221/(.00221+aa);
        vec2 edgeUV=abs(fract(t+.5)-.5);
        float bruise=clamp((.413-grain)*1.682,0.,.433);
        float lineDist=min(edgeUV.x,edgeUV.y)+.025*(grain-.357);
        float grout=(1.-strap)*(1.-smoothstep(.003,.025+aa*6.+.122*bruise,lineDist))*(.00213/(.00213+aa));
        float ramp=(1.-strap)*(1.-smoothstep(.003,.017+aa*6.+.099*bruise,abs(lineDist-.047)))*(.0017/(.0017+aa));
       // Buffed walking lanes have lost much of the original
       // saturation. Remaining oxide collects along undisturbed edges.
       vec2 scar=mat2(.791,.603,-.603,.791)*p;
       float speck=texture2D(map,scar*.178+vec2(.11,.73)).g;
       float finish=clamp(.76+.72*(grain-.361)+1.74*(speck-.119)-.33*smoothstep(3.53,4.873,abs(p.x)),0.,1.);
       vec3 clay=mix(paving,vec3(.223,.231,.202)*(.371+1.91*paving.r),.29+.383*finish);
       vec3 worn=mix(clay,gray,strap);
       worn*=1.+.492*ramp-.208*bruise+.184*finish;
       // Contact in each corner and on the shadow side of the shafts.
       float proximity=length(edge*vec2(3.25,${bay.toFixed(3)}));
       float walls=mix(10.71,4.83,smoothstep(${(CROSS-.84).toFixed(2)},${(CROSS+.05).toFixed(2)},p.y))-abs(p.x);
       float edgeScale=(.47+.53*smoothstep(-.2,1.36,walls));
        float jamb=mix(.28,1.,smoothstep(.28,1.09,proximity));
       edgeScale*=mix(jamb,1.,smoothstep(.24,.89,abs(abs(p.x)-4.875)));
       edgeScale*=mix(jamb,1.,max(smoothstep(.2,1.2,min(p.y-${FRONT},${REAR}-p.y)),smoothstep(${(REAR+.1).toFixed(2)},${(REAR+.76).toFixed(2)},p.y)));
        // Cool entry light dies out within a few bays. A square roof
        // light above the central aisle returns a softer patch of sky.
        float sun=galleryDaylight(p);
        vec2 lens=p-vec2(0.,${(FRONT+2.5*bay).toFixed(3)});
        float sky=1./(1.+.217*dot(lens,lens));
        vec2 tray=lampPoint(p);
        float pool=1./(1.+1.637*dot(tray,tray));
        float joint=(1.-.723*cut)*(1.-.513*grout);
        vec3 lightLevel=vec3(.282,.216,.185)+vec3(.79,.757,.768)*sun+vec3(.577,.579,.593)*sky;
        diffuseColor.rgb=worn*edgeScale*joint*(lightLevel+vec3(.282,.127,.043)*pool);
     `).replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 dir=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
       vec2 tile=floor(t);
       float pitch=fract(dot(tile,vec2(.71231,.35738))*(.562+fract(tile.y*.37)))-.5;
       float detail=1.-smoothstep(.36,1.19,max(fwidth(t.x),fwidth(t.y)));
       float mark=(pitch+2.475*(grain-.367)+.713*grout+4.238*(speck-.112))*detail;
       float shine=lightThroughPortal(dir,p,.005,mark*1.41);
       float polish=clamp(.338+.301*finish+.816*(grain-.36)+.786*(speck-.109)+pitch*.129*detail-.106*strap-.412*bruise+.342*ramp,.14,.889);
       float glaze=polish*polish*(1.-.87*grout)*(1.-.968*cut);
       // Worn-enough tiles act as broken mirrors at grazing incidence.
       // Stop the highlight at real jambs and vary direction per tile.
       vec2 along=mat2(.960803,.277232,-.277232,.960803)*dir.xz;
       float rake=.279+.721*abs(along.y);
       float fresnel=1.-clamp(abs(dir.y),0.,1.);
       float reflection=shine*rake*(.141+.849*fresnel*fresnel-.328*sun);
       // Reflect the actual nine-pane roof light, including its two
       // pairs of bars. Diffusion increases as the reflected ray grows.
       float rise=max(.117,dir.y+.063*mark);
       vec2 trace=lens-(along+vec2(.026*mark,0.))*4.859/rise;
       vec2 width=vec2(1.625,${(bay*.5).toFixed(3)});
       float spread=.113+.118/rise;
       vec2 shell=abs(trace)-width;
       float pane=1.-smoothstep(-spread,spread,max(shell.x,shell.y));
       vec2 lead=abs(abs(trace)-width/3.);
       float line=1.-.37*(1.-smoothstep(.026,.127+spread,min(lead.x,lead.y)));
       vec3 wash=btSky*(vec3(.583,.65,.721)*max(0.,reflection)+vec3(.323,.292,.237)*pane*line);
       totalEmissiveRadiance+=edgeScale*glaze*(wash+vec3(.171,.082,.021)*pool);
     `)
   }
   out.floor=floor
   return publish()
 }
 // Reflect the deck over the woven rail and the iron arch over the real
 // surface plane. Ponds supplies the water point, normal and reflected
 // direction. The projection is independent of the passing rowboats.
 function waterGLSL(hdr){
   return `
   {
     bool useScreen=true;
     // Project the angular footprint of this water pixel onto the iron.
     // Evaluate derivatives outside the silhouette branches.
     float waveWidth=min(.076,fwidth(D.y));
     const mat2 toBow=mat2(.44563512,.89521469,-.89521469,.44563512);
     vec2 bow=toBow*(site+vec2(1074.05685,6315.58192));
     if(abs(bow.x)<169.&&abs(bow.y)<101.){
       vec2 dir=toBow*D.xz;
       float underneath=(1.-smoothstep(2.262,3.61,abs(bow.x)))*
                         (1.-smoothstep(14.2,16.13,abs(bow.y)));
       float bank=(1.-smoothstep(2.4,6.7,abs(bow.x)))*
                  (1.-smoothstep(1.31,3.9,abs(abs(bow.y)-16.)));
       float ground=17.3-cameraPosition.y-ray.y;
       float t=(sign(bow.x)*2.274-bow.x)/(dir.x+.000001);
       if(t>0.&&t<179.){
         // Hold a little cross ripple along the sheltered shore.
         float wave=.0041*comb.g+.0017*rough.b+.0034*fine.r;
         float station=bow.y+(dir.y+wave)*t;
         float a=abs(station);
         if(a<21.64){
           float r=a/${archHalf};
           float u=r*r,v=(a-${archHalf})/(${half}-${archHalf});
           float deck=ground+(a>${archHalf}?${wingTop}-(${wingTop}-${landingTop})*v*(.36+.64*v*(2.-v)):
               ${crown}-(${crown}-${wingTop})*u*(1.65-.65*u));
           float arch=ground-.139+2.703*sqrt(max(0.,1.-u))*(1.-.095*u);
           float height=t*(D.y+wave*.68);
           float h=height-deck;
           float dist=height-arch;
           float blur=clamp(.012+t*(.00125+.34*waveWidth),.019,.59);
           float edge=1.-smoothstep(21.64-max(.26,blur),21.64,a);
           float wet=smoothstep(-.16-blur,.16+blur,height-ground);
           float pier=min(abs(a-13.57),abs(a-20.96));
           // Project the *opening* as well as the iron. The view-depth
           // estimate can land on the deck when a ray has already gone
           // under it, creating a second rail floating in the open arch.
           // Keep the distant shore from the planar lake camera instead.
           if(a<=13.2588&&dist<=-blur)useScreen=false;
           if(a>13.2588&&height<deck-.138&&wet>0.){
             // Red sandstone piers, dark at the waterline and under the coping.
             float course=fract((height-ground)*3.32);
             float mortar=1.-smoothstep(.018,.076+blur,abs(course-.5));
             float plinth=1.-smoothstep(.269,.373+blur,pier);
             float shadow=mix(.52,.92,smoothstep(.16,1.32,height-ground));
             vec3 stone=vec3(.281,.143,.094)*(.64+.58*rough.a+.34*breeze.r-.19*mortar);
             stone*=shadow*(.86+plinth*.32);
             outRGB=mix(outRGB,mix(body*.56,stone,fresnel),edge*wet*mix(.55,.92,light));
             // Reprojection picks up the shrub or schist where it stands
             // in front of the abutment. Keep the exposed shoe analytic.
             useScreen=a>14.044;
           }else if(dist>-blur&&h<1.086+blur&&wet>0.){
             vec3 iron=vec3(.58,.489,.367);
             float shade=.63;
             if(h<-.041){
               float rib=abs(fract(station*.69316)-.5);
               shade=mix(.284,.516,smoothstep(.461,.486,rib));
               if(dist<.147)shade=.891;
               else if(dist<.196)shade=.211;
               else if(a>8.24){
                 float scroll=cos(15.*log(1.+a-7.7))*.43+
                     sin(max(.01,dist)*8.)*.38;
                 shade=mix(.145,.796,smoothstep(-.18,.178,scroll));
               }
             }else if(h>.182&&h<.911){
               float u=fract((station+21.64)/.721333)-.5;
               float v=(h-.5465)/.771;
               float d=length(vec2(u,v));
               float f=.822+.178*cos(atan(v,u+.00001)*4.);
               // Match the four-lobed aperture and its raised round bead.
               shade=.732+.263*cos(d*50.);
               if(d<.219*f)shade=.111;
               if(pier<.309)shade=.805-.46*smoothstep(.25,.319,pier);
             }else if(h>.956)shade=.973;
             float fill=smoothstep(-blur,blur,dist)*(1.-smoothstep(1.086-blur,1.086+blur,h));
             shade=mix(shade,h<0.?.375:.635,.55*smoothstep(.07,.46,blur));
             float wash=clamp(.829+.365*rough.r+.186*rough.b+.206*comb.g,.47,1.14);
             vec3 reflection=iron*shade*wash;
             outRGB=mix(outRGB,mix(body*.82,reflection,max(.249,fresnel)),fill*edge*wet*(.88+.1*light));
             useScreen=false;
           }else if(pier<.643&&h<2.916&&h>1.056){
             // The urn has a narrow stem, a dark bowl and a wider lip.
             // Preserve the view of reflected leaves through the neck.
             float radius=h<1.266?.334:h<1.397?.193:h<1.596?.123:
                  h<1.84?.17+1.22*(h-1.596):h<1.986?.478:.573*(1.-smoothstep(2.13,2.86,h));
             float w=smoothstep(-blur,blur,radius-pier+.058*comb.r);
             if(w>.01){
               vec3 tint=h>1.98?vec3(.063,.103,.038)*(1.+rough.b):
                   (h>1.657&&h<1.861?vec3(.075,.061,.047):vec3(.39,.328,.267));
               outRGB=mix(outRGB,mix(body,tint,fresnel),w);
               useScreen=false;
             }
           }
         }
       }
       if(underneath>.001||bank>.106){
         outRGB*=1.-.37*underneath-.162*bank;
         useScreen=false;
       }
     }
     ${hdr?'if(useScreen)pondCoverage=12.+clamp((D.y-eye.y)*36.,-1.9,1.9);':''}
   }
   `
 }
 function bankMaterial(k,near=true){
    const {T}=k
    const turf=k.shared?.grassScan
    let m=0x728253
    if(turf&&near){
      if(!k.shared.bethesdaBanks){
        const mat=new T.MeshStandardMaterial({roughness:.92})
        mat.name='Bethesda · raised banks and paths'
        mat.customProgramCacheKey=()=>'BethesdaBanks2'
        mat.onBeforeCompile=s=>{
          Object.assign(s.uniforms,{btLawn:{value:turf.color},btN:{value:turf.normal},btNoise:{value:turf.noise}})
          s.vertexShader='varying vec4 btBank;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            btBank=vec4(position.xz,uv);
          `)
          s.fragmentShader=`
            uniform sampler2D btLawn,btN,btNoise;
            varying vec4 btBank;
            ${window.CityLawnNap||''}
          `+s.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 p=btBank.xy;
            vec2 a=p+vec2(920.282,6223.972);
            vec4 scatter=texture2D(btNoise,(a*.161+22.2)/256.);
            vec4 blade=texture2D(btNoise,(a*2.31+13.22)/256.);
            vec4 grit=texture2D(btNoise,a*.504);
            vec2 q=a*.374+scatter.rg*.38;
            vec2 r=mat2(.574,-.819,.819,.574)*a*.457+blade.zw*.075;
            vec3 leaf=texture2D(btLawn,q).rgb;
            vec3 fine=texture2D(btLawn,r).rgb;
            vec3 cut=mix(leaf,fine,.21+.56*scatter.z);
            vec2 n=texture2D(btN,q).rg-.5;
            n+=.67*(texture2D(btN,r).rg-.5);
            float side=btBank.z+(grit.g-.5)*.036+.045*(blade.r-.5);
            float fade=1.-smoothstep(.17,1.63+scatter.w,side);
            float straw=smoothstep(.59,.89,.54*blade.r+.31*scatter.y+.17*leaf.g+fade*.24);
            float worn=.52*straw+.41*fade;
            vec3 green=mix(vec3(.471,1.089,.809),vec3(.834,1.16,.778),scatter.r);
            vec3 tint=mix(cut*green,cut*vec3(.969,.861,.659)+vec3(.035,.027,.012),worn);
            vec2 px=vec2(length(dFdx(a)),length(dFdy(a)));
            float aa=clamp(fwidth(side)*.58,.002,.144);
            float path=1.-smoothstep(-aa,aa,side);
            ${window.CityLawnNap?`if(path<1.)ctNap(btNoise,a,cameraPosition.xz-p,
                px,vec2(.96,-.277),.6,.842,tint,n);`:''}
            float value=.741+.131*blade.a+.159*scatter.b+.15*scatter.g;
            vec2 slope=n*.72;
            diffuseColor.rgb=tint*value;
            float crossUV=btBank.w*.823;
            float widthUV=clamp(.47*fwidth(crossUV),.001,.094);
            if(path>0.){
              // Faded aggregate, a gravel lip and a line of damp chips
              // in the gutter. Resolve the toe and the crown separately.
              float lod=max(0.,log2(15.*length(px)));
              vec4 fines=textureLod(btNoise,vec2(a.x*.049+a.y*.038,a.y*.058-a.x*.027),lod);
              float wear=.842+.418*(scatter.g-.5)+.154*blade.r+.251*(fines.g-.5);
              float island=smoothstep(.686,.891,.591*blade.z+.287*scatter.r+.179*fines.x);
              vec3 tar=vec3(.096,.087,.074)*(wear-.149*island);
              float fleck=smoothstep(.743,.934,grit.b)*.121;
              tar+=vec3(.089,.088,.083)*(grit.g-.5)+fleck;
              float lip=side+.19+.022*(fines.r-.5)+.073*(blade.y-.5);
              float pocket=1.-smoothstep(.026,.195+.338*blade.g,abs(lip));
              float chip=smoothstep(.701,.848,.27*grit.a+.397*fines.w+.418*blade.b);
              tar*=1.-.251*pocket;
              tar=mix(tar,vec3(.427,.263,.127),chip*pocket*.799);
              float curb=1.-smoothstep(.094-aa,.094+aa,abs(side+.094));
              float cutLine=abs(fract(crossUV+.5)-.5)+.0042*(fines.b-.5);
              float joint=1.-smoothstep(.001-widthUV,.009+widthUV,cutLine);
              float bevel=1.-smoothstep(.004-aa,.019+aa,abs(lip));
              vec3 edge=vec3(.214,.189,.148)*(.461+.49*grit.r+.371*blade.g+.269*fines.r);
              edge*=1.-.589*joint+.177*bevel;
              tar*=1.-.433*bevel;
              diffuseColor.rgb=mix(diffuseColor.rgb,mix(tar,edge,curb),path);
              vec2 gritNormal=(grit.rg-.5)*.23+(fines.ba-.5)*.132;
              slope=mix(slope,gritNormal*(1.-.51*curb),path);
            }
          `).replace('#include <normal_fragment_maps>',`
            normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
          `)
        }
        k.shared.bethesdaBanks=mat
      }
      m=k.shared.bethesdaBanks
    }
    return m
 }
 function build(k,b,lod=0,bow=false){
  const {box,group,rod,T}=k, near=lod===0,far=lod>=2
  const {honed=0x63574a,stone=0xac8e65,shade=0x856947,cream=0xc4af89,brick,apron,coping,ashlar,granite,bronze,ceiling,grille,relief,mural,pond,flow,spray,lace,patina,boards,reed,walkway,wingStone,rosette,sprays,schist,floor,gonfalon}=near?materials(k,bow):{
    brick:0xad6a55,ashlar:0xb69b78,granite:0xb2a28e,bronze:0x30423d,pond:0x52604b
  }
  const pale=0xd8c6a3,iron=0x282a23,gilt=0x836845,rand=k.rng(663)
  const pos=new T.Matrix4(),rot=new T.Euler(),planeGeo=new T.PlaneGeometry()
  const pt=(x,y,z,ry=0,rx=0,rz=0)=>pos.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).setPosition(x,y,z)
  function panel(x,y,z,w,h,m,ry=0,rx=0,rz=0){
     k.add(planeGeo,m,pt(x,y,z,ry,rx,rz).scale(new T.Vector3(w,h,1)))
  }
  const orbGeo=new T.SphereGeometry(1,near?8:5,near?5:3)
  const bead=new T.SphereGeometry(1,k.eco?5:6,3),size=new T.Vector3()
  function orb(x,y,z,a,h,d,m,ry=0,rx=0,rz=0){
     k.add(near&&max(a,h,d)<.136?bead:orbGeo,m,pt(x,y,z,ry,rx,rz).scale(size.set(a,h,d)))
  }
  // k.add copies attributes into its batch immediately. Reuse the source
  // buffers for the many identically sized arch bands and reed blades.
  const shapes=new Map()
  function shapeBuffer(n,indices){
     const key=n*65536+indices
     let g=shapes.get(key)
     if(!g){
       g=new T.BufferGeometry()
       g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3))
       g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
       g.setIndex(new T.BufferAttribute(new Uint16Array(indices),1))
       shapes.set(key,g)
     }
     return g
  }
  function submit(g,m){
     g.computeVertexNormals()
     k.add(g,m)
  }
  function mesh(m,p,uv,index){
     const g=shapeBuffer(p.length/3,index.length)
     g.attributes.position.array.set(p);g.attributes.uv.array.set(uv)
     g.index.array.set(index)
     submit(g,m)
  }
  function strip(m,a,norm=1,u=a.length-1){
     const n=a.length,g=shapeBuffer(n*2,(n-1)*6)
     const {position,uv}=g.attributes,idx=g.index.array
     for(let i=0;i<n;i++){
       const p=a[i][0],q=a[i][1],j=i*2,t=u*i/(n-1)
       position.setXYZ(j,p[0],p[1],p[2]);position.setXYZ(j+1,q[0],q[1],q[2])
       uv.setXY(j,t,0);uv.setXY(j+1,t,1)
       if(i){
          const h=(i-1)*6
          idx[h]=j-2;idx[h+1]=norm===1?j-1:j;idx[h+2]=norm===1?j:j-1
          idx[h+3]=j;idx[h+4]=norm===1?j-1:j+1;idx[h+5]=norm===1?j+1:j-1
       }
     }
     submit(g,m)
  }
  function shape(m,path,y){
    const g=new T.ShapeGeometry(new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z))))
    k.add(g,m,pt(0,y,0,0,-PI/2))
  }
  function lathe(m,points,n=near?48:24){
     k.add(new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),n),m)
  }
  function band(m,r,w,y,n=near?96:48,a=0,b=TAU){
     const g=new T.RingGeometry(r-w/2,r+w/2,n,1,a,b-a)
     k.add(g,m,pt(0,y,0,0,-PI/2))
  }
  function rampBox(x,start,end,bottom,top,width,thick,m){
     const slope=atan2(top-bottom,end-start),length=Math.hypot(end-start,top-bottom)
     box(x,(top+bottom)/2-thick*.5*cos(slope),(start+end)/2+thick*.5*sin(slope),width,thick,length,m,0,-slope)
  }
  // Lofted sculpture sections. The folded lower robe narrows toward the raised foot.
  function loft(rows,ribs=0,mat=bronze,n=near?16:7){
     const g=shapeBuffer(rows.length*(n+1),(rows.length-1)*n*6)
     const {position,uv}=g.attributes,index=g.index.array
     let off=0
     for(let j=0;j<rows.length;j++){
       const [y,x,z,w,d,swell=0]=rows[j]
       for(let i=0;i<=n;i++){
         const a=TAU*i/n,rad=1+cos(ribs*a+j*.31)*swell,h=j*(n+1)+i
         position.setXYZ(h,x+w*rad*sin(a),y,z+d*rad*cos(a));uv.setXY(h,i/n,y*.77)
         if(j&&i){
           index[off++]=h-n-2;index[off++]=h-n-1;index[off++]=h-1
           index[off++]=h-n-1;index[off++]=h;index[off++]=h-1
         }
       }
     }
     submit(g,mat)
  }
  // Cast forms share one weathered metal. Close each seam in geometry as
  // well as in the normals: the sheen must travel around each fold and quill.
  const fine=near&&!k.eco, detail=(hi,lo,mid=5)=>fine?hi:near?lo:mid
  const phases=k.phases||((...steps)=>{for(const step of steps)step()})
  function skin(m,n,rows,fn){
    const g=shapeBuffer(rows*n,(rows-1)*n*6)
    const {position,uv}=g.attributes,index=g.index.array
    let off=0
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
       const v=fn(j,i*TAU/n,i),x=v[0],y=v[1],z=v[2],a=j*n+i
       position.setXYZ(a,x,y,z);uv.setXY(a,x+.68*z,y-.21*z)
       if(j){
          const b=i+1===n?j*n:a+1
          index[off++]=a-n;index[off++]=b-n;index[off++]=a
          index[off++]=b-n;index[off++]=b;index[off++]=a
       }
    }
    submit(g,m)
  }
  function interpolate(a,t){
    const l=a.length-1,i=min(l-1,Math.floor(t)),s=t-i
    const p=a[max(0,i-1)],q=a[i],r=a[i+1],u=a[min(l,i+2)]
    return q.map((v,j)=>v+.5*s*((r[j]-p[j])+s*((2*p[j]-5*v+4*r[j]-u[j])+s*(-p[j]+3*v-3*r[j]+u[j]))))
  }
  // A stroke is a chain of elliptical sections. The reference vector
  // specifies which way the flat side faces, e.g. out of the robe.
  function stroke(a,n=detail(7,5),sub=1,ref=[0,0,1],m=bronze,ridge=0){
    const l=(a.length-1)*sub, v=sub===1?a:Array.from({length:l+1},(_,j)=>interpolate(a,j/sub))
    const t=new T.Vector3(),w=new T.Vector3(),d=new T.Vector3(),r=new T.Vector3(...ref)
    skin(m,n,l+1,(j,f,i)=>{
      if(!i){
        const q=v[max(0,j-1)],u=v[min(l,j+1)]
        t.set(u[0]-q[0],u[1]-q[1],u[2]-q[2]).normalize()
        w.crossVectors(r,t)
        if(w.lengthSq()<.0005)w.set(1,0,0).cross(t)
        w.normalize();d.crossVectors(t,w)
      }
      const [x,y,z,wide,deep=wide]=v[j],W=wide*cos(f),D=deep*sin(f)*(1+ridge*(1-abs(cos(f)))**3)
      return [x+w.x*W+d.x*D,y+w.y*W+d.y*D,z+w.z*W+d.z*D]
    })
  }
  function pinion(s){
    // The upper wrist is arched, with short ranks of broad coverts
    // and long primaries lying almost horizontal in the front elevation.
    const feather=(p,q,w,d,bow,ridge)=>{
      const a=[]
      for(const t of [0,.223,.56,.833,.958,1]){
        const f=t===0?.48:t===1?.036:t===.958?.581:t===.833?.913:1, arch=4*t*(1-t)
        a.push([s*(p[0]+t*(q[0]-p[0])),p[1]+t*(q[1]-p[1])+bow*arch,
            p[2]+t*(q[2]-p[2])+.016*arch,w*f,d*f])
      }
      stroke(a,ridge?detail(8,6):detail(6,5),1,[0,0,1],bronze,ridge?.31:.12)
    }
    const tips=[[.389,1.598],[.438,1.659],[.47,1.71],[.516,1.772],[.585,1.834],[.633,1.89],[.655,1.949],
      [.668,2.019],[.741,2.061],[.875,2.113],[1.091,2.168],[1.269,2.228],[1.431,2.282],
      [1.566,2.331],[1.661,2.366],[1.714,2.409]]
    const lift=x=>-s*(.023+.146*(x-.206))
    const arm=[[.132,1.722,-.06,.128,.126],[.197,1.885,-.116,.146,.111],[.246,2.03,-.174,.077,.097],
      [.231,2.137,-.218,.085,.111],[.311,2.224,-.264,.106,.123],[.486,2.276,-.321,.094,.117],
      [.715,2.341,-.329,.057,.075],[.955,2.346,-.307,.011,.024]]
    stroke(arm.map(([x,y,z,w,d])=>[s*x,y+lift(x),z,w,d]),detail(12,7),near?2:1)
    // A thin web at the base of the quills keeps slivers of sky out
    // between the two rows. Use the same outline for the distance mesh.
    const web=near?.029:0
    const top=[[.189,1.91,-.115],[.278,2.15,-.248],[.456,2.312,-.341],[.636,2.362,-.362],[.842,2.365,-.343],[1.11,2.38,-.31],[1.478,2.398,-.22],[1.665,2.398,-.177]]
    const low=[[.265,1.61,-.078],[.415,1.729,-.17],[.508,1.811,-.224],[.633,2.026,-.25],[.831,2.106,-.278],[1.126,2.184,-.292],[1.471,2.305,-.267],[1.643,2.37,-.188]]
    const v=top.map((p,i)=>[p,low[i]].map(([x,y,z],j)=>[s*x,y+lift(x)+(j?web:-web),z-web]))
    strip(bronze,v,s);strip(bronze,v,-s)
    if(!near)return
    if(fine)for(let j=0;j<6;j++){
      const u=j/5,a=.206+.194*u,h=1.943+.312*u
      feather([a-.027,h+lift(a)+.044,-.079-.151*u],
        [a+.119+.134*u,h+lift(a)-.151+.116*u,-.095-.113*u],.047,.022,-.036,false)
    }
    tips.forEach(([x,y],i)=>{
      const u=i/15,a=.156+u*.314,h=1.809+.518*u
      const start=[a,h+lift(a),-.095-.231*u]
      const end=[x,y+lift(x),-.126-.145*sin(u*2.82)]
      feather(start,end,.049+u*.005,.014+.007*(1-u),u>.5?-.011:.004,true)
      if(i>0&&(fine||i%2===0)){
        const t=i<8?.584:.36
        feather([a-.051,h+lift(a)+.026,start[2]+.014],
          [a+(x-a)*t+.015,h+lift(a)+(end[1]-h)*t-.039,start[2]+t*(end[2]-start[2])+.039],.051,.019,-.032,false)
      }
      if(fine&&i%2===0)feather([a-.039,h+lift(a)+.016,start[2]-.043],
        [a+(x-a)*.52,h+lift(a)+(end[1]-h)*.51-.038,start[2]+.51*(end[2]-start[2])-.044],.073,.023,-.023,false)
    })
  }
  function garment(){
    // Airborne skirt: the forward knee holds one section taut while the
    // hem blows up to the figure's left. Rows move around her as they rise.
    const sections=[
      [.133,.048,-.16,.352,.406,.88],[.137,.05,-.154,.418,.46,1],[.184,.05,-.141,.407,.448,.92],
      [.312,.037,-.13,.366,.408,.8],[.51,.03,-.126,.343,.382,.63],[.684,.026,-.103,.333,.383,.55],
      [.846,.017,-.06,.32,.36,.44],[1.042,.003,-.021,.293,.296,.38],[1.21,-.013,.003,.271,.224,.42],
      [1.331,-.015,.016,.22,.178,.31],[1.435,-.014,.027,.204,.154,.35],[1.49,-.013,.028,.181,.145,.13]]
    // Allocate most of the vertices to the light-catching front.
    // Raised folds crest and fall into a pocket on the same cloth.
    const count=detail(58,29,12),rows=Array.from({length:count},(_,i)=>{
      const u=i/(count-1)
      return interpolate(sections,near?(u<.381?6*u/.381:6+5*(u-.381)/.619):(sections.length-1)*u)
    })
    function crease(v,w){
      const h=v/w
      return 1/(1+h*h)-.744/(1+(h+1.216)*(h+1.216))
    }
    function surface(v,t){
      const [y,x,z,w,d,e]=v,f=sin(t),g=cos(t),front=clamp(g*1.3),knee=Math.exp(-(((f-.356)*2.85)**2))*front
      const angle=t+(.74-y)*.41+.48*front*clamp(1.4-y)+.23*sin(4*y+.5*sin(t))*front
      const ridges=e*(.047*sin(10*angle-.18)+.034*cos(14*angle+.55*y)+.023*sin(21*angle+y))
      const swell=knee*(.126*Math.exp(-(((y-.814)*4.13)**2))+.064*clamp(.8-y))
      let fold=ridges*(1-.86*knee)
      if(near&&front>0){
        const sweep=clamp((1.472-y)*13.)*clamp((y-.19)*3.29)
        const upper=y-1.287-.41*(f+.177)**2
        const diagonal=y-1.079-.493*f-.119*f*f
        const ridge=y-1.021+.716*(f-.374)**2
        // Shallow cowl below the belt, long bias pleats down the hip,
        // nearly taut cloth over the leading knee.
        const lap=clamp((1.324-y+.481*f)*3.86)*clamp((.841-f)*3.1)
        const gather=.022*crease(upper,.032)+.016*crease(upper-.081,.025)
        const bias=.037*crease(diagonal,.062)+.029*crease(diagonal-.148,.058)+.028*crease(diagonal+.136,.064)
        const arc=.022*crease(ridge,.046)+.021*crease(ridge+.092,.043)+.016*crease(ridge+.189,.052)
        const creaseAtHeel=.032*crease(f+.492-.147*sin(y*4.32),.08)*clamp((.872-y)*2.57)
        fold=fold*(1.-.52*front)+sweep*front*(gather+lap*(bias+arc*knee)+creaseAtHeel)
      }
      const hem=clamp((.68-y)*2)*(.14*clamp(f)+.091*clamp(-g)+.039*cos(12*t)+.024*sin(19*t))
      return [x+(w+fold)*f,y+hem,z+(d+fold)*g+swell]
    }
    skin(bronze,detail(78,41,14),count,(j,t)=>surface(rows[j],near?t-.566*sin(t):t))
    // Bare foot rests on the first wave, the other still aloft.
    stroke([[.108,.354,.147,.077,.095],[.103,.167,.19,.064,.078],[.094,.077,.233,.074,.078],
      [.085,.02,.323,.079,.037],[.083,.014,.365,.062,.017]],detail(10,6),1,[0,1,.3])
    stroke([[-.072,.47,-.254,.078],[-.081,.248,-.345,.06],[-.098,.086,-.312,.062],[-.124,.034,-.264,.034]],detail(8,6))
    if(!near)return
    if(fine)for(let i=0;i<5;i++)orb(.022+.029*i,.014+.003*i,.367-.007*i,.018-.0014*i,.023-.002*i,.038-.003*i,bronze,0,.35)
    phases(function drapery(){
      // The end of the cloak lifts and curls underneath the left wrist.
      const tail=[[.196,.267,-.261,.082,.089,.41],[.257,.349,-.262,.144,.165,.43],
        [.36,.395,-.225,.13,.2,.36],[.453,.407,-.21,.12,.169,.46],[.56,.44,-.183,.13,.163,.31],
        [.695,.421,-.161,.104,.163,.24],[.89,.336,-.08,.079,.127,.27],[1.16,.242,.006,.065,.135,.12],
        [1.407,.16,.057,.063,.075,.12]]
      loft(tail,5,bronze,detail(23,16))

    })
  }
  function bodice(){
    const tunic=[
      [1.445,-.011,.034,.169,.137,.03],[1.453,-.01,.034,.215,.17,.052],[1.472,-.01,.038,.214,.173,.056],
      [1.478,-.01,.038,.197,.163,.051],[1.496,-.011,.038,.229,.179,.123],[1.634,-.009,.042,.234,.17,.065],
      [1.744,-.009,.054,.289,.199,.061],[1.805,-.011,.055,.289,.201,.037],[1.864,-.015,.057,.29,.178,.055],
      [1.913,-.019,.065,.248,.142,.055],[1.957,-.019,.074,.141,.115,.083],[1.986,-.018,.097,.086,.083],
      [2.102,-.021,.142,.083,.092]]
    if(!near){loft(tunic,11,bronze,9);return}
    // Drape the pleats over one continuous surface. The folds open
    // into an arc below the crossing of the two narrow embroidered bands.
    function fitted(y,t,extra=0){
      let i=0
      while(i<tunic.length-2&&tunic[i+1][0]<y)i++
      const a=tunic[i],b=tunic[i+1],m=clamp((y-a[0])/(b[0]-a[0]))
      const mix=j=>a[j]+(b[j]-a[j])*m
      const sn=sin(t),cs=cos(t),outer=abs(sn),front=clamp(1.31*cs)
      const gathered=clamp((y-1.463)*19)*clamp((1.971-y)*8.94)
      const slack=sin(49*y-9.78*(sqrt(.021+sn*sn)-.144)+.34*sn)
      const roll=sin(16.91*t+3.14*y+.52*cos(21*t))
      const fold=gathered*(.006*roll+front*(.012*slack*(.89-.61*outer)+.007*sin(46*t+3*y)*outer))
      const waist=clamp(1.-abs(y-1.477)*36.)
      const r=fold+extra+.009*waist*cos(15*t)
      return [mix(1)+(mix(3)+r)*sn,y,mix(2)+(mix(4)+r)*cs]
    }
    const rows=[1.445,1.453,1.472,1.478],count=detail(21,11)
    for(let i=0;i<=count;i++)rows.push(1.496+.461*i/count)
    rows.push(1.986,2.102)
    skin(bronze,detail(46,24),rows.length,(j,t)=>fitted(rows[j],t))
    for(let j=0;j<(fine?2:1);j++){
      const points=[]
      for(let i=0;i<=22;i++){
        const t=(i-11)*.093,p=fitted(1.899-.022*j+.031*t*t,t,.005)
        points.push([...p,i===0||i===22?.001:.008,.005])
      }
      stroke(points,5)
    }
    for(const s of sides){
      const p=[],uv=[],idx=[],pieces=detail(25,16)
      const trim=fine?[[-1.16,-.006],[-1,.013],[-.744,.014],[-.613,.009],[.613,.009],[.744,.014],[1,.013],[1.16,-.006]]:
        [[-1.11,-.006],[-.91,.014],[.91,.014],[1.11,-.006]]
      for(let i=0;i<=pieces;i++){
        const v=i/pieces,base=1.914-.437*v
        const cross=s>0?.018*clamp(1.-abs(v-.427)*5.):0
        for(let j=0;j<trim.length;j++){
          const [f,h]=trim[j],t=s*(.962-2.048*v-.213*v*v+.068*f)
          const n=p.length/3,x=fitted(base-.0142*f,t,h+cross)
          p.push(...x);uv.push(v,j/trim.length)
          if(i&&j){
            const a=n-trim.length-1,b=n-trim.length
            if(s>0)idx.push(a,n-1,b,n-1,n,b)
            else idx.push(a,b,n-1,n-1,b,n)
          }
        }
      }
      mesh(bronze,p,uv,idx)
      stroke([[s*.208,1.91,.127,.022,.012],[s*.208,1.924,.011,.026,.012],[s*.123,1.858,-.089,.028,.016],
         [-s*.017,1.728,-.141,.031,.013],[-s*.137,1.582,-.11,.028,.013],[-s*.21,1.474,-.047,.017,.018]],6)
    }
  }
  function countenance(){
    group(-.015,2.171,.146,-.386,()=>{
      if(k.frame)k.frame().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.497,0,-.088)))
      if(!near){
        orb(0,0,0,.14,.184,.137,bronze)
        orb(0,.061,-.041,.177,.151,.16,bronze)
        return
      }
      // Cheek bones, brow ridge and lips are all part of one smooth skin.
      // Y, half-breadth, forehead-to-chin profile, rear skull, nose relief.
      const levels=[
       [-.178,.012,.095,.082,.001],[-.164,.046,.122,.018,.002],[-.138,.078,.13,-.054,0],
       [-.123,.088,.124,-.077,0],[-.109,.098,.132,-.082,0],[-.103,.1,.129,-.087,0],[-.095,.1,.134,-.09,0],
       [-.078,.102,.128,-.106,.005],[-.07,.107,.129,-.117,.017],[-.059,.112,.13,-.124,.049],
       [-.043,.117,.131,-.131,.046],[-.025,.122,.132,-.14,.032],[-.006,.122,.122,-.143,.024],
       [.013,.125,.124,-.148,.021],[.027,.125,.14,-.149,.013],[.042,.126,.141,-.15,0],
       [.075,.127,.132,-.144,0],[.102,.125,.122,-.117,0],[.148,.078,.086,-.107,0],[.18,.025,.02,-.044,0]]
      skin(bronze,detail(38,21),levels.length,(j,t)=>{
         const [y,w,z,back,nose]=levels[j],g=cos(t),u=sin(t),x=.962*w*u
         const face=(back+z)*.5+(z-back)*.5*g*(1+.211*u*u)
         const cheeks=.015*Math.exp(-(((abs(x)-.066)*31)**2+((y+.048)*39)**2))
         const eye=.011*Math.exp(-(((abs(x)-.048)*32)**2+(y*48)**2))
         const bridge=nose*Math.exp(-((x*54)**2))
         return [x,y,face+clamp(g*4)*(cheeks+bridge-eye)]
      })
      for(const s of sides){
         orb(s*.119,-.029,-.014,.018,.043,.024,bronze,0,.31)
         orb(s*.013,-.058,.137,.012,.009,.008,bronze)
         stroke([[s*.016,.016,.141,.003],[s*.046,.027,.14,.007],[s*.079,.023,.126,.007],[s*.108,.017,.093,.003]],6)
         stroke([[s*.02,-.004,.124,.002],[s*.043,.001,.127,.006],[s*.061,-.001,.117,.007],[s*.082,-.006,.103,.002]],6)
         if(fine){
           stroke([[s*.022,-.007,.126,.001],[s*.042,-.012,.124,.004],[s*.061,-.012,.119,.003],[s*.081,-.006,.106,.002]],6)
           stroke([[0,-.097,.134,.003],[s*.009,-.095,.136,.004],[s*.033,-.102,.13,.003],[s*.044,-.104,.119,.001]],5)
         }
      }
      orb(0,-.109,.13,.03,.007,.008,bronze)
      orb(0,.014,-.169,.095,.087,.085,bronze)
      // Undulating hairline and continuous parted waves over the crown.
      // The lower locks spiral out from the temples into the low knot.
      const rows=detail(18,10)
      function crown(t,v){
        const part=abs(sin(t)),fringe=clamp((cos(t)+.075)*1.46)
        const first=2.471-fringe*(.935+.151*part+.062*cos(12*t))
        const a=(1.-v)*first,b=.102*v*cos(6*t)-.057*sin(6*t)
        const wave=sin(22*a+3.48*part+1.582*cos(6*t))*sin(PI*v)**.42
        const rope=.0057*wave+.004*sin(21*t)*clamp(1.-v*2.5)
        const ear=clamp(part*4.-2.98)*clamp(1.47-2.1*v)
        const x=(.162+rope+.013*ear)*sin(a)*sin(t+b)
        const y=.061+(.143+rope)*cos(a)
        const z=-.033+(.176+rope-.014*ear)*sin(a)*cos(t+b)
        return [x,y,z]
      }
      skin(bronze,detail(38,21),rows,(j,t)=>crown(t,j/(rows-1)))
      for(const s of sides){
         for(let i=0;i<(fine?5:3);i++){
           const u=i/(fine?4:2)
           const band=[]
           for(let j=0;j<=9;j++){
             const v=j/9,t=(.012+1.358*v+.209*u)*s
             const q=crown(t,.029+.317*u+.058*sin(PI*v)+.034*sin(PI*(3.1*v+.13*u)))
             const h=j===0?.003:j===9?.002:.008*(1+.427*sin(v*PI))
             band.push([q[0]*1.016,q[1]+.006*sin(12*v+4*u),q[2]*1.023,h,h*.666])
           }
           stroke(band,detail(6,5),1,[0,1,.161])
         }
         for(let i=0;i<4;i++){
           const u=i*.25,z=.058-.166*u
           stroke([[s*.089,.118-.046*u,z+.045,.009],[s*.157,.11-.112*u,z+.012,.023],
             [s*.173,.071-.141*u,z-.022,.021],[s*.148,.041-.151*u,z-.055,.014],
             [s*.134,.049-.153*u,z-.034,.004]],detail(7,5),fine?2:1)
         }
         stroke([[s*.114,.091,-.109,.049],[s*.139,.029,-.104,.044],[s*.119,-.042,-.088,.041],
            [s*.088,-.086,-.128,.028],[s*.065,-.073,-.176,.012]],detail(8,6),fine?2:1)
         if(fine)for(let j=0;j<3;j++){
           let x=.034*j,z=-.256+.026*j
           stroke([[s*x,.058,-.184,.019],[s*(x+.015),.06,z+.011,.025],[s*(x+.023),.006,z,.022],
             [s*(x+.011),-.046,z+.013,.023],[s*x,-.078,-.179,.014]],6)
         }
      }
    })
  }
  function sleeves(){
    for(let s of sides){
      const right=s<0,Z=right?.132:0,Y=right?-.004:-.034
      const count=detail(24,16,7)
      skin(bronze,detail(28,17,8),count,(j,t)=>{
        const v=clamp((j-1)/(count-2)),f=sin(t)*s,g=cos(t)
        const bend=.014*sin(18*v-2*f-2.13*g)*sin(v*PI)**.55
        const fold=bend+.014*sin(7*t+3.61*v)*sin(PI*v)**.415
        const seam=.008*clamp(1-abs(.064-v)*14)-.009*clamp(1-abs(.121-v)*13)
        const bell=.116+.018*sin(PI*v)+fold+seam-.077*clamp(4.7*v-3.7)-(j?0:.035)
        return [s*(.384-.17*v**1.69+bell*f),
            1.459+.456*v+Y*(1-v)+.031*sin(4*t+.74*v)*(1-v)-.014*f*v+.026*g+(j?0:.012),
            .142-.077*v+Z*(1-v)**1.53+g*(bell+.019*(1-v))]
      })
    }
    // Keep the foreshortened palm below the forearm, and let the
    // lily stem, petals and curled fingers follow the other wrist.
    const place=(x,y,z,...q)=>{
       const down=x<0?.082+.177*clamp((z-.186)/.612):.031+.088*clamp((1.568-y)*2.21)
       return [x+(x<0?-.048:.033)*down,y-down,z,...q]
    }
    const arm=(pts,...args)=>stroke(pts.map(p=>place(...p)),...args)
    // Her right arm reaches towards the viewer in blessing, palm down.
    const cuff=[[-.372,1.628,.174,.085],[-.398,1.536,.224,.092]]
    const rings=detail(19,12,5)
    for(let j=0;j<rings;j++){
      const v=j/(rings-1),r=.094-.041*v+.005*sin(8.46*PI*v)*sin(v*PI)
      cuff.push([-.413+.051*v,1.511-.082*v,.283+.35*v,r])
    }
    arm(cuff,detail(16,9),1,[0,1,0])
    arm([[-.362,1.433,.616,.05,.043],[-.361,1.421,.662,.065,.039],[-.35,1.411,.73,.074,.03],
       [-.35,1.408,.757,.059,.023]],detail(9,7),1,[0,1,0])
    // The left hangs almost vertically and holds a spray of lilies.
    arm([[.374,1.584,.086,.079],[.395,1.421,.106,.09],[.416,1.383,.124,.089],
      [.425,1.275,.146,.073],[.431,1.156,.162,.05],[.421,1.115,.179,.052],[.399,1.082,.211,.064],
      [.376,1.026,.236,.056],[.368,1.008,.249,.021]],detail(12,8))
    if(!near)return
    for(let i=0;i<4;i++){
      const x=-.402+i*.032,d=[.074,.11,.125,.121][i]
      arm([[x,1.414,.723,.021],[x,1.403,.765,.018],[x+(i-1)*.009,1.392,.76+.51*d,.015],
         [x+(i-1)*.015,1.375,.762+d,.013],[x+(i-1)*.015,1.378,.768+d,.005]],detail(7,5),1,[0,1,0])
      arm([[.376+.02*i,1.055,.228-.011*i,.014],[.366+.014*i,1.014,.258-.009*i,.016],
         [.339+.008*i,.977+.009*i,.249-.008*i,.012],[.333,.99+.009*i,.226-.01*i,.007]],detail(6,5))
    }
    arm([[-.329,1.418,.675,.028],[-.288,1.391,.707,.022],[-.255,1.385,.745,.017],[-.25,1.397,.775,.011]],6)
    arm([[.375,1.098,.199,.02],[.338,1.057,.224,.019],[.339,1.025,.268,.016],[.36,1.017,.274,.01]],6)
    const band=[[1.124,.051],[1.132,.067],[1.143,.064],[1.147,.057],[1.178,.059],[1.183,.066],[1.193,.064],[1.194,.05]]
    skin(bronze,detail(16,9),band.length,(j,t)=>{
      const [y,r]=band[j]
      return place(.429+r*sin(t),y+.006*sin(t),.166+r*cos(t))
    })
    for(let i=0;i<3;i++){
      let x=.452+.052*i,y=1.339+.068*i,z=.271+.005*i
      // The three lilies share a single stem through the closed hand.
      if(!i)arm([[.32,.889,.206,.007],[.342,1.024,.237,.012],[.373,1.171,.248,.01],[x,y,z,.009]],6)
      else arm([[.37,1.157,.246,.006],[.406+.017*i,1.224,.243+.012*i,.008],[x,y,z,.009]],6)
      for(let j=0;j<5;j++){
        const a=j*TAU/5+i,u=sin(a),v=cos(a)
        arm([[x-.038,y-.043,z-.014,.009,.01],[x,y,z,.018,.006],[x+.049*u,y+.046*v,z+.031,.023,.006],
           [x+.067*u,y+.059*v-.011,z+.033,.012,.004],[x+.065*u,y+.057*v-.028,z+.02,.004,.003]],detail(6,5))
      }
      orb(...place(x,y,z+.037),.016,.016,.011,bronze)
    }
    for(let i=0;i<4;i++){
      const x=.383+i*.035,y=1.194+.095*i,s=i%2===0?-1:1
      arm([[x-.021,y-.036,.233,.006,.004],[x,y,.222,.016,.009],[x+s*.029,y+.091,.232,.021,.006],
        [x+s*.061,y+.156,.206,.017,.005],[x+s*.085,y+.19,.203,.002,.002]],detail(8,5))
    }
  }
  function angel(){
    phases(garment,bodice,sleeves,countenance,()=>pinion(-1),()=>pinion(1))
  }

  function basin(){
    // The splash plate and the stepped plinth are octagons, not circular
    // lathe work. Each lip comes to a point just above a stone shaft.
    function oct(m,profile,n=detail(8,8,8)){
      skin(m,n,profile.length,(j,a)=>{
        const [r,y,round=0]=profile[j],u=(a%(PI/4))-PI/8
        const rho=r*(round+(1-round)*cos(PI/8)/cos(u))
        return [rho*sin(a),y,rho*cos(a)]
      })
    }
    oct(honed,[[2.343,.216],[2.343,.727],[2.326,.765],[2.302,.803],[2.281,.835],[1.92,1.136],
       [1.896,1.165],[1.868,1.208],[1.804,1.236],[.871,1.236]])
    oct(bronze,[[2.316,.729],[2.383,.768],[2.377,.811],[2.313,.824],[2.258,.854]])
    oct(bronze,[[1.974,1.092],[1.954,1.137],[1.849,1.159]])
    if(fine&&k.frame)phases(function acanthus(){
      // The lower apron is a band of cast leaves climbing eight pitched
      // plaques. Lay relief on each actual octagonal plane. The two arcs
      // meet at a diverging central stem under every pair of shafts.
      const angle=-Math.atan2((2.281-1.92)*cos(PI/8),1.136-.835)
      const tilt=new T.Matrix4().makeRotationX(angle)
      for(let j=0;j<8;j++)group(0,0,0,(j+.5)*PI/4,()=>{
        group(0,.837,2.281*cos(PI/8),0,()=>{
          k.frame().multiply(tilt)
          for(let s of sides){
            const stem=[]
            for(let i=0;i<=10;i++){
              const u=i/10
              stem.push([s*(.03+u*.709),.039+.287*sin(PI*u),.014,(i===0||i===10)?.008:.023,.024])
            }
            stroke(stem,4,1,[0,0,1],bronze)
            for(let i=0;i<5;i++){
              const a=(.09+i*.137)*PI
              leaf(s*(.122+i*.12),.086+.172*sin(a),.011,-s*(.937-i*.337),.087,.124+.034*sin(a),.053,bronze)
            }
            leaf(s*.036,.05,.019,-s*.517,.097,.328,.049,bronze)
          }
          leaf(0,.058,.01,0,.107,.34,.063,bronze)
        })
      })
    })
    phases(function shafts(){
      oct(honed,[[1.105,1.225],[1.041,1.318],[.978,1.397],[.978,1.984],[1.112,2.089],[1.562,2.126]])
      const count=near?16:8
      // The sixteen shafts alternate between two profiles. Turn each
      // profile once, then reuse its vertices while merging the batch.
      const turn=(rows,n)=>new T.LatheGeometry(rows.map(v=>new T.Vector2(...v)),n)
      const pedestal=(t,wide)=>({
        base:wide&&turn([[.259,1.191],[.242,1.312],[.203,1.365],[.139,1.39]],detail(8,6,5)),
        shaft:turn([[t+.011,wide?1.337:1.25],[t,1.986]],detail(12,8,6)),
        foot:turn([[.183,1.321],[.207,1.397],[.166,1.431],[t,1.449]],detail(10,7,6)),
        crown:turn([[t,1.883],[.158,1.924],[.17,1.979],[.216,2.027],[.219,2.088],[.252,2.111]],detail(10,7,6))
      })
      const major=pedestal(.122,true),minor=near&&pedestal(.105,false)
      for(let i=0;i<count;i++){
        const f=i*TAU/count,r=near&&i%2?1.333:1.684
        group(r*sin(f),0,r*cos(f),f,()=>{
          const wide=i%2===0||!near
          const parts=wide?major:minor
          if(wide)k.add(parts.base,honed)
          k.add(parts.shaft,honed)
          k.add(parts.foot,bronze)
          k.add(parts.crown,bronze)
          if(fine&&wide)for(let j=0;j<5;j++){
             const q=(j-2)*.72
             orb(.147*sin(q),1.973,.147*cos(q),.055,.078,.041,bronze,q,.281)
          }
        })
      }
    },function splashPlate(){
      oct(honed,[[1.08,2.067],[1.714,2.053],[1.992,2.099],[2.337,2.143],[2.596,2.247],
          [2.758,2.383],[2.811,2.52],[2.839,2.595],[2.913,2.658],[2.956,2.712],[2.91,2.783],[2.78,2.748],[.74,2.733]],detail(56,32,16))
      oct(bronze,[[2.795,2.546],[2.869,2.565],[2.867,2.624],[2.941,2.638],
         [2.967,2.693],[3.027,2.744],[3.045,2.789],[3.009,2.819],[2.924,2.848],[2.873,2.826],[2.804,2.745]],detail(32,16,8))
      if(near){
        oct(pond,[[2.835,2.811],[.969,2.811]],16)
        // Fan-shaped mouths at the points and narrow reeding below.
        for(let i=0;i<8;i++)group(0,0,0,PI*i/4,()=>{
          const f=[[2.822,2.735,.156],[3.009,2.748,.153],[3.098,2.741,.129],[3.131,2.703,.108]]
          const a=[]
          for(const [z,y,w] of f)for(const t of [-1,-.5,0,.5,1]){
            a.push([t*w,y+.103*t*t,z-.028*t*t])
          }
          const p=[],idx=[],uv=[]
          a.forEach(([x,y,z],j)=>{
             p.push(x,y,z);uv.push(x,z)
             if(j>4&&j%5)idx.push(j-6,j-1,j-5,j-1,j,j-5)
          })
          mesh(bronze,p,uv,idx)
          for(let s of sides)stroke(f.map(([z,y,w],j)=>[s*w,y+.103,z-.028,j===3?.017:.031]),6)
          if(fine)for(let j=1;j<7;j++){
            const v=j/7,x=v*2.828*sin(PI/4),z=2.82*(1+v*(cos(PI/4)-1))
            orb(x,2.613,z,.112,.041,.081,bronze,PI/8)
          }
        })
      }
    },function upperBowl(){
      oct(honed,[[1.024,2.726],[1.027,2.954],[.985,3.013],[.936,3.052],[.882,3.116],
          [.895,3.17],[.837,3.226],[.819,3.322],[.744,3.39],[.527,3.42]])
      oct(bronze,[[1.01,2.895],[1.055,2.921],[1.039,2.977],[.983,3.004]])
      oct(bronze,[[.93,3.107],[.958,3.123],[.922,3.143],[.886,3.151]])
      lathe(bronze,[[.709,3.316],[.745,3.351],[.782,3.364],[.77,3.384],[.742,3.415],[.661,3.485],[.467,3.54],[.357,3.799],
         [.33,4.207],[.362,4.611],[.46,4.73],[.63,4.798],[1.032,4.886],
         [1.354,4.932],[1.479,4.972],[1.527,5.028],[1.509,5.192],[1.436,5.222],
         [1.384,5.151],[.48,5.07],[.41,5.266],[.341,5.458],[.262,5.527],[.029,5.536]],detail(48,32,17))
    })
    if(near)phases(function flutes(){
      for(let i=0;i<16;i++)group(0,0,0,TAU*i/16,()=>{
        stroke([[0,4.191,.321,.041,.025],[0,4.472,.349,.068,.044],[.012,4.633,.388,.079,.061],
          [.041,4.742,.521,.084,.063],[.032,4.831,.749,.131,.042],[0,4.88,1.047,.092,.017]],6,1,[1,0,0])
        const shell=[[.015,4.738,.535,.058,.047],[0,4.77,.695,.084,.034],[0,4.877,1.168,.151,.025],
          [0,4.935,1.349,.123,.02],[0,4.982,1.452,.043,.041]]
        stroke(shell,detail(8,5),1,[0,1,0],bronze,.29)
      })
    },function eggAndDart(){
      for(let i=0;i<40;i++)group(0,0,0,TAU*i/40,()=>{
        // Cast egg-and-dart border and narrow bright fillets.
        orb(0,5.104,1.51,.089,.079,.024,bronze,0,-.053)
        if(fine)stroke([[-.105,5.185,1.494,.008],[-.086,5.096,1.528,.015],[-.062,5.044,1.536,.016],
          [0,5.025,1.534,.021],[.061,5.044,1.536,.016],[.086,5.096,1.528,.016],[.105,5.185,1.494,.008]],5)
      })
      for(let i=0;i<8;i++)group(0,0,0,i*PI/4,()=>{
        orb(0,5.356,.21,.184,.153,.149,bronze,0,.153)
        if(i%2===0){
          orb(0,3.677,.491,.165,.317,.152,bronze)
          for(let s of sides)stroke([[0,3.402,.607,.031,.034],[s*.097,3.556,.594,.087,.052],[s*.132,3.781,.541,.093,.068],
             [s*.067,3.985,.478,.063,.036],[0,4.11,.391,.004,.014]],6)
        }
      })
    })
  }
  function attendant(i){
    // The four smaller allegories turn in alternating directions, standing
    // and kneeling around the shaft. Keep a gap beneath the cantilever.
    const s=i%2?1:-1,down=i===1||i===3,h=down?-.176:0
    const reach=i===0||i===1
    const Z=.524
    loft([[3.386,.024,Z-.038,.148,.137,.2],[3.523,s*.02,Z,.13,.119,.18],
       [3.691,-.025*s,Z+.051,.152,.151,.1],[3.859+h*.43,.014*s,Z+.039,.14,.12,.15],
       [3.989+h,.019*s,Z+.02,.122,.11,.063],[4.113+h,-.024*s,Z+.033,.147,.105,.085],
       [4.172+h,-.031*s,Z+.052,.183,.113,.06],[4.231+h,-.031*s,Z+.049,.091,.08],
       [4.257+h,-.04*s,Z+.063,.063,.068]],6,bronze,detail(14,9))
    for(let u of sides){
      const bent=u===s,k=bent?.145:.012
      stroke([[u*.082,3.789+h*.66,Z+.049,.087],[u*.124,3.655+h*.2+k*.956,Z+.084+k,.079],
       [u*.113,3.567+k,Z+.114+k,.075],[u*.096,3.455+k,Z+.12+k*.53,.049],
       [u*.118,3.414+k,Z+.186+k*.35,.048],[u*.139,3.403+k,Z+.245,.029]],detail(8,6))
      const up=reach&&u===s
      let arm=up?[[u*.129,4.169+h,.572,.071],[u*.211,4.217+h,.61,.064],
        [u*.288,4.313+h,.603,.049],[u*.302,4.449+h,.567,.039],[u*.302,4.516+h,.556,.028],
        [u*.258,4.587+h,.529,.043],[u*.236,4.616+h,.491,.012]]:
        [[u*.117,4.154+h,.591,.069],[u*.185,4.046+h,.631,.06],[u*.162,3.965+h,.67,.049],
          [u*.091,3.916+h+(i%2)*.101,.731,.04],[u*.038,3.874+h+(i%2)*.156,.749,.033],
          [u*.016,3.851+h+(i%2)*.182,.742,.021]]
      stroke(arm,detail(8,5))
      // Folds of the sash and softly tapered mantle, seen from below.
      stroke([[u*.152,4.134+h,.53,.036,.021],[u*.131,4.105+h,.624,.045,.021],
        [u*.038,4.031+h,.679,.042,.029],[-u*.081,3.896+h,.649,.043,.024],
        [-u*.126,3.774+h*.42,.579,.014,.017]],detail(6,5))
      for(let j=0;j<(fine?3:1);j++)stroke([[u*.018,3.968+h,.635,.017],
        [u*(.066+.033*j),3.816+h*.5,.718-.023*j,.022],[u*(.101+.026*j),3.634,.677-.034*j,.026],
        [u*(.088+.044*j),3.464,.6-.023*j,.007]],5)
    }
    group(-s*.04,4.339+h,.608,.77*s,()=>{
      if(k.frame)k.frame().multiply(new T.Matrix4().makeRotationX((upward(i)?-.26:.23)))
      loft([[-.138,0,.046,.039,.033],[-.116,0,.035,.076,.072],[-.071,0,.021,.102,.102],
        [-.029,0,.007,.116,.119],[.011,0,0,.122,.113],[.043,0,-.003,.122,.122],
        [.111,0,-.032,.089,.086],[.145,0,-.044,.024,.023]],0,bronze,detail(11,8))
      orb(0,.066,-.029,.136,.104,.143,bronze)
      if(fine){
        orb(0,-.033,.122,.02,.032,.021,bronze,0,.23)
        orb(0,-.078,.111,.028,.008,.008,bronze)
        for(const u of sides)orb(u*.042,-.005,.107,.028,.007,.009,bronze,u*.29,0,u*.076)
      }
      const count=detail(10,6)
      for(let j=0;j<count;j++){
        const f=TAU*j/count
        orb(.113*sin(f),.028+.051*cos(f)+.016*sin(9*f),.109*cos(f)-.022,.047,.059,.044,bronze,f,.031,.554)
      }
    })
    function upward(j){return j===0||j===3}
  }
  // Day bags sit between occupied stretches of the granite coping. Keep
  // their full footprint within the 50 cm seating depth and keep the
  // handholds down, beside the straps. Merge into the existing colour batch.
  function dayBag(body,piping,accent){
    const base=0x332d23,zip=0x9f946b
    loft([[0,0,0,.151,.082],[.018,0,0,.186,.101,.016],[.08,0,0,.191,.109,.022],
      [.14,-.003,0,.182,.105,.028],[.282,.009,-.017,.164,.097,.028],
      [.349,.013,-.024,.144,.082,.014],[.394,.013,-.026,.098,.057],
      [.416,.015,-.031,.021,.014],[.416,.015,-.031,0,0]],7,body,14)
    loft([[.001,0,0,.164,.097],[.016,0,0,.191,.109],[.069,0,0,.195,.112],
      [.081,0,0,.194,.111],[.084,0,0,.178,.104]],0,piping,14)
    // Cross-grain front pocket with a narrow welt and a brass zip pull.
    loft([[.062,-.006,.081,.061,.048],[.077,-.006,.081,.12,.054],
      [.172,.001,.078,.127,.069,.013],[.209,.003,.072,.114,.067],
      [.217,.003,.066,.102,.061],[.226,.003,.061,.059,.023]],6,body,10)
    stroke([[-.113,.184,.105,.005],[-.087,.197,.125,.006],[.007,.207,.146,.004],
      [.087,.202,.127,.006],[.12,.18,.099,.005]],5,1,[0,0,1],base)
    box(.069,.185,.139,.009,.036,.006,zip,.31,.176,.125)
    box(0,.13,.149,.063,.038,.006,accent,-.062,-.079,.091)
    for(const s of sides){
      stroke([[.151*s,.076,.068,.007],[.157*s,.201,.043,.007],
        [.139*s,.302,.031,.006],[.105*s,.369,.041,.006],[.013,.402,.019,.005]],
        5,1,[0,0,1],piping)
      stroke([[.133*s,.061,-.07,.016,.011],[.194*s,.099,-.089,.021,.012],
        [.177*s,.227,-.124,.023,.014],[.113*s,.31,-.117,.027,.015],
        [.067*s,.347,-.098,.022,.011]],6,1,[0,0,1],body)
      box(.159*s,.211,-.126,.039,.029,.017,base,-s*.411,-.1,s*.13)
    }
    stroke([[-.056,.385,-.067,.012],[-.049,.432,-.039,.011],
      [-.014,.464,-.052,.009],[.046,.451,-.034,.011],[.063,.386,-.041,.011]],
      6,1,[0,0,1],piping)
  }
  function flask(x,z,tone){
    group(x,0,z,0,()=>{
      lathe(tone,[[.029,.001],[.037,.004],[.039,.022],[.038,.171],
        [.037,.18],[.025,.197],[.021,.205]],9)
      lathe(0xc1c5b4,[[.021,.191],[.025,.197],[.024,.205]],9)
      lathe(0x2c343c,[[.021,.199],[.025,.204],[.024,.221],[.019,.225],[0,.225]],9)
      rod(-.016,.214,0,-.03,.235,0,.004,0x2c343c,5)
      rod(-.03,.235,0,.014,.231,0,.004,0x2c343c,5)
      rod(.014,.231,0,.017,.218,0,.004,0x2c343c,5)
    })
  }
  function foldedGuide(){
    // A quarter-fold park guide propped on a closed paperback.
    const cover=0x253f3c,leaf=0xddd4b4
    box(0,.016,0,.158,.029,.206,cover)
    box(.004,.015,.001,.154,.021,.205,leaf)
    box(0,.035,0,.191,.005,.223,0xd9d7c8,-.19)
    box(.083,.043,.018,.16,.004,.223,0xeee7cd,-.19,0,.084)
    box(.078,.054,.055,.073,.003,.139,0x748542,-.19,0,.084)
    box(.008,.048,-.074,.16,.003,.044,0x334b4b,-.19,0,.084)
    box(.012,.051,-.062,.085,.003,.009,leaf,-.19,0,.084)
  }
  function rimVisits(){
    const at=(a,yaw,task)=>group(14.153*sin(a),.592,14.153*cos(a),a+yaw,task)
    at(-.528,-.173,()=>{
      dayBag(0x8b5436,0x4e3025,0xc8a063)
      flask(.295,.023,0x638c96)
    })
    at(.672,.282,()=>{
      dayBag(0x33474a,0x20252b,0xc59148)
      flask(-.296,.024,0x813d2f)
    })
    if(!fine)return
    phases(function lakesideBags(){
      at(-1.971,.386,()=>dayBag(0x785538,0x2f261f,0xb59571))
      at(2.318,-.438,()=>dayBag(0x515743,0x2c271e,0xb19161))
      at(-2.611,.174,()=>flask(0,0,0xf0d1a2))
      at(1.462,.342,()=>flask(0,0,0xa27542))
    },function reading(){
      at(-.487,-.051,foldedGuide)
      at(-1.094,.173,foldedGuide)
      at(2.616,-.137,foldedGuide)
    })
  }
  function sweptLeaves(){
    // The busiest paths are almost bare. Dry leaf curls collect in
    // the draft beside the broadest step, at the lake edge, around the
    // lower cove of the fountain and in front of the two little drains.
    const r=k.rng(761367)
    for(let tone of [0x6d4828,0x997044,0xb59252,0x635435]){
      const p=[],uv=[],ix=[]
      const point=(x,y,z,w,h,t,c)=>{
        const i=p.length/3,a=sin(t),b=cos(t),curl=.073+.159*r()
        for(const [u,v,f] of [[-.001,-.62,.02],[-.79,-.26,.061],[-.92,.016,.017],
            [.06,.54,.09],[.812,.061,.029],[.559,-.313,.117],[.038,.064,curl]]){
          p.push(x+a*w*u+b*h*v,y+h*f*c,z+b*w*u-a*h*v)
          uv.push(.5+.52*u,.5+.64*v)
        }
        for(let j=0;j<6;j++)ix.push(i+6,i+(j+1)%6,i+j)
      }
      for(let i=0;i<(fine?107:48);i++){
        let x,z,y=.041
        if(i%8<4){
          const f=r(),a=f*TAU+sin(6*f*TAU)*.143
          const d=14.587+(i%8===0?5.616:1.269)*r()**3
          x=d*sin(a);z=d*cos(a)
        }else if(i%8===4){
          x=(r()<.5?1:-1)*(11.57+9.2*r())
          z=-22.874+1.812*r()**2
        }else if(i%8===5){
          x=(r()<.5?1:-1)*(16.71+1.176*r())
          y=.546;z=33.51+1.357*r()
        }else{
          x=39.4*(r()-.5)
          z=26.491+3.65*max(0,1.-x*x*.01)-4.61*r()**2
        }
        const h=.054+.074*r()
        point(x,y+.003*r(),z,h*(.182+.225*r()),h,r()*TAU,.41+.739*r())
      }
      mesh(tone,p,uv,ix)
    }
  }
  function fountain(){
     if(far){
       lathe(0x8c826a,[[14,0],[14,.36],[0,.37]],32)
       lathe(0x35483e,[[1.56,.37],[1.4,1.95],[2.92,2.56],[2.92,2.91],[.65,3.12],[.57,4.8],[1.38,5.26],[.4,5.43],[.32,7.37],[0,7.95]],12)
       for(let s of sides)rod(s*.16,7.19,0,s*1.44,7.89,-.3,.128,0x35483e,5)
       return
     }
     lathe(near?coping:0x8c7b69,[[14.54,-.04],[14.54,.164],[14.47,.22],[14.37,.22],[14.37,.438],[14.43,.47],[14.43,.546],[14.38,.592],[13.88,.592],[13.828,.512],[13.828,.216]],near?174:48)
     lathe(0x61564a,[[14.383,.388],[14.39,.423]],near?128:48)
     k.add(new T.CircleGeometry(13.88,near?112:48),pond,pt(0,.319,0,0,-PI/2))
     if(near&&k.frame&&k.parent?.userData){
       // Seat centres lie inside the rim, feet on the apron. Keep the
       // main reflected view, lake-side walking crescent and stairs clear.
       const e=k.frame().elements,visitors=k.parent.userData.diners??=[]
       for(const a of [-2.71,-2.656,-1.911,-1.148,-.641,-.578,.721,1.351,1.414,2.186,2.257,2.671]){
         const x=14.281*sin(a),z=14.281*cos(a)
         visitors.push([e[12]+e[0]*x+e[8]*z,e[14]+e[2]*x+e[10]*z,atan2(e[8],e[10])+a+.091*sin(a*29),
             e[13]+.037,.555,false,.106*cos(44*a),sin(11*a)>0])
       }
     }
     phases(basin)
     if(near)phases(...[0,1,2,3].map(i=>()=>group(0,0,0,i*PI/2+.446,()=>attendant(i))))
     group(0,5.514,0,-.021,angel)
     if(near){
        phases(spill,rimVisits,sweptLeaves)
        for(let start of [0,4,8]){
           const r=k.rng(3994882+start*977)
           phases(function lilyCluster(){plantBasin(start,r)},function lilyCluster(){plantBasin(start+2,r)})
        }
     }
  }
  function spill(){
       const P=[],V=[],UV=[],I=[],G=new T.BufferGeometry()
       let R=k.rng(61394)
       const drop=(x,y,z,a,dx,vy,h,mist)=>{
         const base=P.length/3,phase=.001+R()*.996+(mist?1:0)
         const period=(vy+sqrt(vy*vy+19.62*h))/9.81
         for(let j=0;j<4;j++){
           P.push(x,y,z)
           V.push(dx*sin(a+b.ry),vy,dx*cos(a+b.ry))
           UV.push((j&1)?period:-period,j<2?-phase:phase)
         }
         I.push(base,base+1,base+2,base+2,base+1,base+3)
       }
       const waterfall=(rad,y,h,width,n,dx)=>{
         const period=sqrt(h/4.905)
         for(let j=0;j<n;j++){
           const jet=n===8,a=(j+(jet?0:.36*R()))*TAU/n,wa=width/rad*(jet?1:.72+.52*R())
           const reach=dx*(jet?(.957+.078*R()):.811+.418*R()),phase=2*j+2*n
           const p=[],uv=[],idx=[]
           for(let i=0;i<=10;i++){
              const t=i/10,r=rad+reach*t,f=y-h*t*t,w=wa*(1.053-(jet?.44:.23)*t+.074*sin(i*1.32+j))
              for(let u of [-1,1]){
                const q=a+u*w+t*(jet?.003:.009)*cos(i*.427+j)
                p.push(sin(q)*r,f,cos(q)*r)
                uv.push(t,phase+(u+1)*.5)
              }
              const q=2*i
              if(i)idx.push(q-2,q-1,q,q,q-1,q+1)
           }
           mesh(flow,p,uv,idx)
           const count=jet?detail(61,29):detail(24,11)
           for(let i=0;i<count;i++){
             const side=a+wa*(R()*2.5-1.25)
             const falling=i<count*.58
             if(falling){
               const speed=reach/period*(jet?(.853+.312*R()):.638+.71*R())
               drop(rad*sin(side),y,rad*cos(side),side+.46*(R()-.5),speed,-.18*R(),h,i%10===0)
             }else{
               const r=rad+reach+.29*(R()-.5)
               drop(r*sin(side),y-h+.014,r*cos(side),R()*TAU,R()*1.23,.59+R()*1.476,.026,i%3===0)
             }
           }
         }
       }
        waterfall(3.111,2.743,2.424,.079,8,.634)
        phases(function waterfallEdge(){
          waterfall(1.532,5.211,2.4,.090,40,.164)
        },function cascade(){
          // From the rock beneath the angel into the first collecting bowl.
          waterfall(.318,5.443,.239,.041,16,.429)
          G.setAttribute('position',new T.Float32BufferAttribute(P,3))
          const velocity=new T.Float32BufferAttribute(V,3)
          G.setAttribute('normal',velocity)
          G.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
          G.setAttribute('color',velocity)
          G.setIndex(I)
          k.add(G,spray)
          lathe(pond,[[1.472,5.199],[.39,5.199]],36)
        })
  }
  const blooms=new Map()
  function plantBasin(start,r){
    // Summer water garden. Each pair of beds still shares one pigment mesh.
    // Keep both the southern reflection and the mist around the jets open.
    const P=[],C=[],I=[],water=.319
    const greens=[0x677d41,0x879745,0x485e31,0x829451,0x605332,0x62783e,0x4f6d44]
    const petals=[[0x8251c9,0xdacbff],[0xd94d82,0xffd1d3],[0xe8b276,0xfff7da],[0xffadbc,0xfff7e6]]
    const emit=(x,y,z,tint,exposure)=>{
      const index=P.length/3
      P.push(x,y,z)
      let ink=blooms.get(tint)
      if(!ink)blooms.set(tint,ink=new T.Color(tint))
      C.push(ink.r*exposure,ink.g*exposure,ink.b*exposure)
      return index
    }
    // Petioles run from just below the water into the leaf or calyx.
    function stem(x,z,h,dx,dz,w){
      const b=P.length/3
      for(let q=0;q<2;q++)for(let i=0;i<3;i++){
        const a=i*TAU/3
        emit(x+w*sin(a)-(q?0:dx),q?h:water-.019,z+w*cos(a)-(q?0:dz),0x668040,q?.94:.34)
        if(q){
          const u=b+i,v=b+(i+1)%3
          I.push(u,v,u+3,u+3,v,v+3)
        }
      }
    }
    function pad(x,z,size,tone,index){
      // A cleft, scalloped margin and mottled radial shoulders distinguish
      // floating water lilies from the continuous shields of the lotuses.
      const a=TAU*r(),n=detail(14,10),h=water+.005+.003*(index%3)+r()*.002
      const folded=size>.244,b=emit(x,h,z,tone,.52),curl=index%3===2?.032:.014
      for(let i=0;i<=n;i++){
        const t=i/n*5.994,phase=t+a,d=size*(.96-.096*cos(t)+.041*sin(4*t+a)+.073*r())
        const y=h+.005+.004*sin(5*t)+curl*(.45+.45*cos(3*phase))
        const tint=(i+index)%7===3?(index%4?0xb4ad42:0x743b38):tone
        const u=d*sin(phase),v=d*cos(phase)
        const p=emit(x+u,y,z+v,folded?tone:tint,.62+r()*.62)
        if(folded){
          // The wider leaves have a shallow, ribbed bowl under the rippled lip.
          emit(x+u*.68,h+(y-h)*.41,z+v*.68,tint,(i%3?.73:1.18))
          if(i)I.push(b,p-1,p+1,p-1,p-2,p,p-1,p,p+1)
        }else if(i)I.push(b,p-1,p)
      }
    }
    function shield(x,z,h,size,a,tone){
      stem(x,z,h-.016,.238*sin(a),.238*cos(a),.012)
      const n=detail(13,9),fold=.16+r()*.24,slant=r()*.51-.25
      const b=emit(x,h,z,0xb9bb78,.81),back=emit(x,h-.033,z,0x577040,.39)
      for(let i=0;i<n;i++){
        const t=i*TAU/n,d=size*(.97+.043*cos(3*t+a)+r()*.048)
        const u=d*sin(a+t),v=d*cos(a+t)
        const dy=d*(fold+.081*sin(t*3+a)+.051*cos(6*t)+slant*cos(t)+.211*sin(2*t+a))
        const c=i%3?.76:1.03
        emit(x+u,h+dy,z+v,tone,c+.11*r())
        emit(x+u,h+dy,z+v,0x81975c,c*.59)
        if(fine)emit(x+u*.53,h+dy*.53-.009,z+v*.53,tone,c*.81)
      }
      for(let i=0;i<n;i++){
        const p=b+2+i*(fine?3:2),q=b+2+(i+1)%n*(fine?3:2)
        // A thin, darker underside with its own normals reads from the
        // opposite rim when the far edges of the leaves tip upwards.
        I.push(back,q+1,p+1)
        if(fine)I.push(b,p+2,q+2,p+2,p,q,p+2,q,q+2)
        else I.push(b,p,q)
      }
    }
    function flower(x,z,h,size,kind,a,bud=false){
      const [base,tip]=petals[kind],high=kind===1||kind===3
      const n=bud?6:high?detail(10,7):detail(9,7)
      stem(x,z,h+size*.039,(h-water)*.17*sin(a),(h-water)*.17*cos(a),high?.011:.007)
      const b=emit(x,h,z,0x6c5034,.67)
      if(bud){
        const top=emit(x+.016*sin(a),h+size,z+.016*cos(a),base,1.44)
        for(let i=0;i<n;i++){
          const t=i*TAU/n+a,u=b+2+i,v=b+2+(i+1)%n
          emit(x+.339*size*sin(t),h+size*.47,z+.339*size*cos(t),i%3?base:tip,i%2?.98:.69)
          I.push(b,v,u,top,u,v)
        }
        return
      }
      // Flared guard petals, shorter upright inner whorl and warm centre.
      // Raised lotus heads also need a visible underside near eye level.
      const cup=high?emit(x,h-.002,z,0x7a5f3c,.66):0,rings=high||fine?2:1
      for(let ring=0;ring<rings;ring++)for(let i=0;i<n-3*ring;i++){
        const t=a+i*TAU/(n-3*ring)+ring*.46,u=sin(t),v=cos(t)
        const d=size*(ring?.64:.96+.079*sin(t*3)),w=d*(high?.28:.201)
        const rise=size*(high?.49:.28)*(ring?1.73:1+.27*sin(t*4+a))
        const start=I.length,p=emit(x+u*d*.56-v*w,h+rise*.45,z+v*d*.56+u*w,base,.93)
        emit(x+u*d,h+rise,z+v*d,ring?tip:base,1.44)
        emit(x+u*d*.56+v*w,h+rise*.45,z+v*d*.56-u*w,tip,.91)
        if(high&&fine&&!ring){
          emit(x+u*d*.61,h+rise*.29,z+v*d*.61,tip,1.08)
          I.push(b,p,p+3,p,p+1,p+3,p+3,p+1,p+2,b,p+3,p+2)
        }else I.push(b,p,p+1,b,p+1,p+2)
        if(high&&!ring){
          const count=P.length/3-p
          for(let k=p*3;k<(p+count)*3;k+=3){
            P.push(P[k],P[k+1]-.002,P[k+2])
            C.push(C[k]*.76,C[k+1]*.63,C[k+2]*.61)
          }
          for(let k=I.length-1;k>=start;k--)I.push(I[k]===b?cup:I[k]+count)
        }
      }
      const crown=emit(x,h+size*(high?.51:.32),z,0xffcf41,1.32)
      for(let i=0;i<n;i++){
        const t=a+i*TAU/n,u=crown+1+i,v=crown+1+(i+1)%n
        emit(x+size*.34*sin(t),h+size*.066,z+size*.34*cos(t),0xf19512,1.03)
        I.push(crown,u,v)
      }
    }
    function cane(x,z,h,t,w,curve,tint,twist){
      const u=sin(t),v=cos(t)
      const bend=curve*h
      const slant=twist*.27
      const point=(q,y,a,p,b)=>emit(x+q*u+a*v,water-.023+y,z+q*v-a*u,tint,p*b)
      for(let side=0;side<=1;side++){
        const e=side?.81:.97
        const b=point(0,0,0,.165,e)
        point(.128*bend,.573*h,.624*w,.47,e)
        point(.086*bend,.609*h,.08*w,.517,e)
        point(.091*bend,.582*h,-.591*w,.56,e)
        point(.387*bend,h*(.832-.316*curve+slant*w),w,.79,e)
        point(.304*bend,h*(.888-.29*curve),twist*w*.22,.974,e)
        point(.408*bend,h*(.82-.314*curve-slant*w),-w,.887,e)
        point(.757*bend,h*(.973-.521*curve+slant*w),w*(.61+twist*.58),.93,e)
        point(.715*bend,h*(.963-.511*curve-slant*w),w*(-.61+twist*.58),1.013,e)
        point(bend,h*(1-.652*curve),w*twist,1.044,e)
        for(let i=0;i<blade.length;i+=3){
          I.push(b+blade[i],b+blade[i+1+side],b+blade[i+2-side])
        }
      }
    }
    const blade=[0,1,2,0,2,3,1,4,2,2,4,5,2,5,6,2,6,3,4,7,5,5,7,8,5,8,6,7,9,8]
    // First three values set a floating raft. The optional pair sets the
    // offset of its taller planting, separate from the low flowering fringe.
    const rafts=[[-9.18,5.26,1.94,.24,-.18],[-3.59,11.29,2.25,-.77,-.32],
      [4.89,10.41,1.98,.47,-.16],[9.71,3.88,1.88],
      [10.04,-3.79,1.84,-.31,-.25],[4.47,-9.84,2.03],
      [-2.21,-10.37,1.32],[-6.47,-8.35,1.91,.13,.36],
      [-9.59,-3.18,1.79],[-6.97,.98,1.44,.04,-.02],
      [5.53,3.56,1.21],[-3.59,-5.61,1.17]]
    const channels=[1.38,3.82,5.39],spread=[.26,.48,.93,1.06],garnet=[0x733834,0x70402d,0x502220]
    for(let j=start;j<start+2;j++){
      const [x,z,size,dx,dz]=rafts[j],n=detail(15,9)*size
      const rot=atan2(x,z)+.31*sin(j*1.262),co=cos(rot),si=sin(rot),scale=min(1,size*.52)
      for(let i=0;i<n;i++){
        const a=i*2.4+r()*.08,d=size*sqrt((i+.45)/n)*(.966+.081*r())
        const tx=d*sin(a),tz=d*cos(a)*.842
        const u=x+tx*co+tz*si,v=z+tz*co-tx*si
        if(u*u+v*v>175.82||abs(u)<1.08)continue
        const south=j===1&&(i===14||i===24||i===27)
        if((south||i%9===7)&&(dx===undefined||(u-x-dx)**2+(v-z-dz)**2>2.53)){
          const h=water+.063+r()*.186
          flower(u,v,h,.081+.046*r(),j%4===3?2:0,a,i===25&&j%2===0||south&&i===27)
        }else pad(u,v,(.147+.131*r())*scale,greens[(i+3*j)%7],i)
      }
      if(dx===undefined)continue
      // Plant stems in the gaps between the high leaves, not across them.
      const cx=x+dx,cz=z+dz,turn=rot*2.535+j,lift=.816+.184*sin(j*1.54)
      const angles=[3.93,1.38,j%2?.24:4.05,j%2?5.31:2.83]
      for(let i=0;i<detail(9,6);i++){
        const a=turn+i*2.419,d=.434+i*.111,h=water+(.811-d*.449+.073*cos(3*a))*lift
        shield(cx+d*sin(a),cz+d*cos(a),h,.219+.091*r(),a,i%3===1?0x779450:0x4d7748)
      }
      for(let i=0;i<detail(12,6);i++){
        const a=turn+channels[i%3]+.55*r()-.275,d=.144*r(),h=(.694+.411*r())*lift
        const tone=j===7?garnet[i%3]:greens[i%3]
        cane(cx+d*sin(a),cz+d*cos(a),h,a,.023+.029*r(),.137+.433*r(),tone,2*r()-1)
      }
      for(let i=0;i<detail(4,3);i++){
        const a=turn+angles[i],d=spread[i]
        const h=water+(1.132-.149*i+.081*sin(a))*lift
        flower(cx+d*sin(a),cz+d*cos(a),h,i%2?.133:.154,j===0||j===7?3:1,a,i%2!==0)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setIndex(I);g.computeVertexNormals()
    k.add(g,k.pigments)
  }
  function standard(s){
    // The reconstructed bronze and aluminium standards sit at the two
    // lakeside returns. Heights follow the upper terrace photograph:
    // the crossbar is well above the angel, the finial above the cloth.
    group(20.36*s,.037,-19.84,0,()=>{
      const ferrule=0x61533a,stem=0x423b2e,cross=11.329
      lathe(stone,[[.364,0],[.357,.085],[.309,.122],[.317,.179],[.286,.204],[.276,.298],[.256,.332],[.101,.334]],8)
      lathe(bronze,[[.258,.332],[.278,.38],[.255,.419],[.251,.521],[.216,.55],[.202,.819],
            [.168,.992],[.223,1.042],[.224,1.107],[.145,1.151],[.137,1.531],[.178,1.642],
            [.185,1.785],[.118,1.899],[.104,2.357],[.133,2.398],[.129,2.503],[.085,2.556]],12)
      for(let n=0;n<8;n++){
        const a=n*PI/4
        orb(.198*sin(a),.756,.198*cos(a),.043,.213,.038,ferrule,a,-.166)
      }
      lathe(stem,[[.085,2.531],[.075,5.563],[.064,9.22],[.052,11.53]],10)
      for(let y of [3.98,7.61,10.526]){
         lathe(ferrule,[[.074,y],[.097,y+.031],[.094,y+.081],[.062,y+.123]],8)
      }
      lathe(iron,[[.066,10.777],[.114,11.287],[.158,11.407],[.107,11.512],[.059,11.69],
             [.168,11.753],[.142,11.835],[.043,11.905],[.032,13.476],[.061,13.553],[.028,13.638],[.006,14.402]],9)
      rod(-1.288,cross,.117,1.288,cross,.117,.022,stem,7)
      orb(0,13.627,0,.079,.089,.079,ferrule)
      for(let j of sides){
        orb(j*1.294,cross,.117,.042,.047,.042,gilt)
        const a=[[.029,13.395],[.214,13.027],[.352,12.798],[.373,12.557],[.296,12.459],
                 [.162,12.462],[.112,12.517],[.139,12.589],[.181,12.562]]
        stroke(a.map(([x,y],i)=>[x*j,y,.0,i===8?.037:.022]),5,1,[0,0,1],iron)
        const b=[[.026,12.356],[.36,12.079],[.549,12.034],[.727,12.056],[.804,12.188],[.707,12.26],[.636,12.224]]
        stroke(b.map(([x,y],i)=>[x*j,y,.011,i===6?.029:.021]),5,1,[0,0,1],iron)
        for(let i=0;i<5;i++){
          const x=j*(.067+.244*i)
          rod(x,11.192,.131,x,11.357,.131,.016,ferrule,5)
        }
        rod(j*1.211,cross,.117,.041*j,11.962,0,.013,iron,5)
        const A=[],UV=[],idx=[]
        const cols=fine?23:12,rows=fine?16:11
        for(let i=0;i<=cols;i++)for(let h=0;h<=rows;h++){
           const u=i/cols,v=h/rows,w=v*v,taper=v*.189+w*.484
           const phi=13.643*u+.799*j+.771*s+v*(2.747+1.7*u)
           const x=(.012+u*1.046)*(1.-taper)*j+.191*w*sin(s*1.87+v*2.559)
           const z=.18+(.054+.108*v)*sin(phi)+.037*sin(2.343*phi+.593*v)+.238*v+.404*w
           A.push(x,11.242-6.658*v+.579*(1-u)*max(0,(v-.762)/.238)+.087*w*sin(phi),z)
           UV.push(.5+.496*u*j,.996-.992*v)
           if(i&&h){
             const n=i*(rows+1)+h
             if(j>0)idx.push(n-rows-2,n-1,n,n-rows-2,n,n-rows-1)
             else idx.push(n-rows-2,n,n-1,n-rows-2,n-rows-1,n)
           }
        }
        mesh(gonfalon,A,UV,idx)
      }
    })
  }
  // Seat runs above the existing stone plinths. The arm ends stay
  // within each surveyed wall and the path entries remain open.
  function sideSeats(){
    const enamel=0x23342d,slats=[0x405448,0x475c4f,0x354a3d,0x405541]
    for(const side of sides)for(const end of sides){
      group(side*22.45,0,end*17.05,-side*PI/2,()=>{
        for(let i=0;i<4;i++){
          const x=(i-1.5)*2.276
          for(let j=0;j<5;j++)box(x,.468+.003*(j-2)**2,.089*j-.174,2.267,.045,.082,slats[(j+i*3)&3])
          for(let j=0;j<4;j++){
             const z=-.22-.019*j
             box(x,.663+j*.089,z,2.267,.081,.04,slats[(3*i+2-j)&3],0,-.21)
          }
          if(i===1||i===3){
             // Small dark brass memorial plaque, letter grooves, rivets.
             box(x,.928,-.248,.253,.059,.012,0x282a23,0,-.21)
             for(let j=0;j<3;j++)box(x,.944-.016*j,-.24+.003*j,.172-j*.038,.003,.003,0xad9c6a)
             if(fine)for(let j of sides)orb(x+j*.111,.929,-.236,.006,.006,.005,gilt)
          }
          if(k.frame&&k.parent?.userData&&(i===1||i===(side===end?3:0))){
             const m=k.frame().elements,seats=k.parent.userData.diners??=[]
             const pair=i===1
             for(let h of pair?sides:[side]){
               const u=x+h*(pair?.512:.314),v=.026
               seats.push([m[12]+m[0]*u+m[8]*v,m[14]+m[2]*u+m[10]*v,
                 atan2(m[8],m[10])-.137*h,m[13]+.037,.455,false,-.125*h,pair])
             }
          }
        }
        for(let j=-2;j<=2;j++){
          const x=2.276*j
          rod(x,.437,-.197,x,.963,-.306,.026,enamel,6)
          rod(x,.441,-.209,x,.441,.217,.022,enamel,5)
          stroke([[x,.465,.159,.024],[x,.586,.174,.024],[x,.670,.205,.028],
            [x,.709,.17,.029],[x,.727,.087,.026],[x,.724,-.137,.023],
            [x,.689,-.219,.024]],5,1,[1,0,0],enamel)
        }
      })
    }
  }
  function plaza(){
    let path=[[-23.1,-23.73],[-9.45,-23.73]]
    for(let i=0;i<=22;i++)path.push([-9.35*cos(i*PI/22),-23.71-4.41*sin(i*PI/22)])
    path.push([9.45,-23.73],[23.1,-23.73],[23.1,-9.16])
    for(let i=0;i<=20;i++)path.push([23.1+3.99*sin(i*PI/20),-9.1*cos(i*PI/20)])
    path.push([23.1,9.16],[23.1,31.35],[-23.1,31.35],[-23.1,9.16])
    for(let i=0;i<=20;i++)path.push([-23.1-3.99*sin(i*PI/20),9.1*cos(i*PI/20)])
    path.push([-23.1,-9.16])
    shape(near?apron:brick,path,.037)
    if(far)return
    if(!near){band(pale,16.52,.31,.046);band(cream,17.416,.231,.044)}
    if(!near)for(let i=0;i<8;i++)for(let j of [-1,1]){
       const a=PI*(i+.5)/4+j*.026
       const len=i===3||i===4?12.52:8.02
       group(0,0,0,a,()=>box(0,.045,17.539+len*.5,.282,.009,len,cream))
    }
    for(let s of sides){
       if(near)standard(s)
       if(!near)box(21.78*s,.047,1.3,.3,.011,46.4,pale)
       if(!near)box(17.75*s,.049,-21.95,8.4,.013,.3,pale)
       for(let j=0;j<3;j++){
          const z=-23.46,x=s*(10.2+j*5.98)
          box(x,.236,z,1.5,.424,.785,granite)
       }
       box(16.42*s,.206,-23.73,13.37,.36,.512,granite)
       for(let j=0;j<2;j++){
         const z=(j?1:-1)*17.05
         box(s*22.45,.225,z,.47,.41,9.24,granite)
       }
    }
    // Join the exposed treads at their risers. The three curves and
    // walking grade share spring points 10 m either side of the axis.
    const stepEdge=[[-23.12,26.56]],cuts=near?54:18
    for(let i=0;i<=cuts;i++){
       const x=-10+20*i/cuts
       stepEdge.push([x,26.56+3.65*(1-x*x/100)])
    }
    stepEdge.push([23.12,26.56])
    for(let j=0;j<3;j++){
       const bottom=.037+j*.168,top=bottom+.168
       const edge=stepEdge.map(([x,z])=>[x,z+.37*j])
       strip(granite,edge.map(([x,z])=>[[x,bottom,z],[x,top,z]]),1,22)
       if(j<2)strip(granite,edge.map(([x,z])=>[[x,top,z],[x,top,z+.37]]),1,19)
       else shape(near?apron:brick,[...edge,[23.12,low],[X,low],
         [X,FRONT-.19],[-X,FRONT-.19],[-X,low],[-23.12,low]],top)
    }
    if(!near)for(let s of sides)for(let u of [9.65,10.22,21.76])box(u*s,.548,35.2,.217,.011,10.8,cream)
    if(!near)for(let s of sides)box(16.08*s,.55,30.,11.8,.011,.283,cream)
    if(near){
       for(let s of sides)for(let i of [0,1])group(s*(i?17.16:13.06),0,-23.07,0,()=>{
          for(let j=0;j<5;j++)box(0,.507,-.079+j*.09,3.747,.071,.074,0x604934)
          if(k.frame&&k.parent?.userData&&(s<0||!i)){
             const m=k.frame().elements,seats=k.parent.userData.diners??=[]
             for(let t of (s<0&&i)?sides:[1]){
               const x=.618*t
               seats.push([m[12]+m[0]*x+.103*m[8],m[14]+m[2]*x+.103*m[10],
                 Math.atan2(m[8],m[10])-.185*t,m[13]+.037,.506,false,-.171*t,!!i])
             }
          }
          for(let x of [-1.45,0,1.45]){
            box(x,.281,.098,.099,.434,.23,iron)
            rod(x,.541,-.09,x,1.01,-.218,.042,iron)
          }
          for(let j=0;j<4;j++)box(0,.696+j*.084,-.121-j*.027,3.73,.072,.07,0x5b4732)
       })
    }
  }

  // Each radius is shared along a row of bays. Smooth round the two
  // rolls and stop at the reveal between them. A continuous cross
  // section returns from the soffit to the face of the spandrel.
  const archivolts=new Map()
  function archivolt(x,y,z,r,n,s){
    const id=r*s
    let rings=archivolts.get(id)
    if(!rings){
      rings=[]
      const roll=(m,points)=>{
        const p=[],uv=[],index=[],stride=points.length
        for(let i=0;i<=n;i++){
          const a=PI*i/n
          for(let j=0;j<stride;j++){
            const [width,h]=points[j],v=p.length/3,radius=r+width*min(1,(r*.25-.008)/.306)
            p.push(radius*cos(a),radius*sin(a),s*h)
            uv.push(i/n,j/(stride-1))
            if(i&&j){
              const l=v-stride-1,u=v-stride
              if(s>0)index.push(l,u,v-1,v-1,u,v)
              else index.push(l,v-1,u,v-1,v,u)
            }
          }
        }
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(p,3))
        g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        g.setIndex(index);g.computeVertexNormals()
        rings.push([g,m])
      }
      roll(cream,[[0,0],[.003,.099],[.021,.128],[.051,.137],[.079,.128],[.101,.093]])
      roll(shade,[[.101,.093],[.132,.068],[.154,.071]])
      roll(stone,[[.154,.071],[.168,.109],[.205,.113],[.236,.076],[.265,.069]])
      roll(cream,[[.265,.069],[.281,.107],[.302,.089],[.306,0]])
      archivolts.set(id,rings)
    }
    for(const [g,m] of rings)k.add(g,m,pt(x,y,z))
  }
  // Open arcades. Arch soffits are physical surfaces and not painted cutouts.
  function arch(x,z,w,d,base,top,details=true){
    const r=.4*w,centerY=base+2.72,segs=near?(details==='wall'?14:20):8
    const arc=(i,r,z)=>[x+cos(i*PI/segs)*r,centerY+sin(i*PI/segs)*r,z]
    const path=Array.from({length:segs+1},(_,i)=>i)
    const f=z-d/2,e=z+d/2
    strip(shade,path.map(i=>[arc(i,r,f),arc(i,r,e)]),1,segs)
    for(let s of sides){
       const depth=s>0?e:f
       strip(stone,path.map(i=>{
         const a=arc(i,r,depth)
         return [a,[a[0],top,depth]]
       }),s)
       if(near&&details==='wall'&&s<0){
         for(const [r0,r1,d,dr,mat] of [[.014,.124,.168,-.038,stone],[.124,.194,.131,.018,shade],[.194,.244,.19,-.025,cream]]){
           strip(mat,path.map(i=>[arc(i,r+r0,depth-d),arc(i,r+r1,depth-d-dr)]),s)
           strip(mat,path.map(i=>[arc(i,r+r0,depth),arc(i,r+r0,depth-d)]),s)
         }
       }else if(near&&details&&details!=='wall'){
         if(fine)archivolt(x,centerY,depth,r,segs,s)
         else for(let [width,add,h,dr,m] of [[.088,.0,.142,-.061,cream],[.062,.088,.078,-.024,shade],[.125,.15,.087,.008,stone],[.032,.275,.099,.035,cream]]){
           strip(m,path.map(i=>[arc(i,r+add,depth+s*h),arc(i,r+add+width,depth+s*(h+dr))]),s)
           strip(m,path.map(i=>[arc(i,r+add,depth),arc(i,r+add,depth+s*h)]),s)
         }
       }
    }
    for(let s of sides)box(x+s*(r+w*.5)*.5,(centerY+top)*.5,z,w*.5-r,top-centerY,d,stone)
  }
  // Ribbed leaves flare at mid-length and curl back into the carving.
  // Reuse this low-relief casting on the capitals, spandrels and gateposts.
  let leafGeo
  function leaf(x,y,z,a,w,l,d,m=stone){
    if(!leafGeo){
      const p=[],u=[],index=[]
      for(const [t,b,h] of [[0,.08,.19],[.28,.38,.63],[.603,.503,.912],[.862,.271,1],[1,.015,.34]]){
        const i=p.length/3
        for(let s=-1;s<=1;s++){
          p.push(s*b-.041*sin(t*TAU),t-.049*abs(s)*b,h*(s===0?1:.174))
          u.push(.3+s*b,.38*t)
        }
        if(i)for(let j=i;j<i+2;j++)index.push(j-3,j-2,j,j-2,j+1,j)
      }
      leafGeo=new T.BufferGeometry()
      leafGeo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      leafGeo.setAttribute('uv',new T.Float32BufferAttribute(u,2))
      leafGeo.setIndex(index);leafGeo.computeVertexNormals()
    }
    k.add(leafGeo,m,pt(x,y,z,0,0,a).scale(size.set(w,l,d)))
  }
  function frieze(count,back,face){
    const mid=(count-1)/2
    group(0,0,back,face,()=>{
      for(let i=-mid;i<=mid;i++){
        const x=i*span
        // Recessed field, thin fillets, and a carved circular boss
        // directly above the crown of each arch.
        box(x,5.154,.044,3.249,.507,.078,stone)
        box(x,5.386,.107,3.247,.051,.081,cream)
        box(x,4.931,.115,3.247,.064,.087,cream)
        box(x,4.984,.092,3.243,.021,.037,shade)
        box(x,5.341,.114,3.243,.02,.053,shade)
        k.add(new T.CircleGeometry(.172,18),shade,pt(x,5.157,.095))
        k.add(new T.RingGeometry(.159,.182,20),cream,pt(x,5.157,.116))
        for(let j=0;j<8;j++)leaf(x,5.157,.109,j*PI/4,.077,.145,.056,j%2?stone:cream)
        orb(x,5.157,.137,.042,.042,.026,stone)
      }
      for(let i=-mid+.5;i<mid;i++){
        const x=i*span,wide=count===7&&abs(i)===1.5
        // Concave sides of the carved field follow the two arch rings.
        const edge=(t,s,off)=>[x+s*(.049+.606*t*t+off),3.753+.978*t,.014+.34*off]
        const path=[0,.19,.39,.57,.72,.84,1]
        const p=[],uv=[],index=[]
        for(let j=0;j<path.length;j++){
          const t=path[j]
          for(let s of sides){
            let v=edge(t,s,.01)
            p.push(...v);uv.push(.5+.51*(v[0]-x),t)
          }
          const h=2*j
          if(j)index.push(h-2,h-1,h,h-1,h+1,h)
        }
        mesh(relief,p,uv,index)
        for(let s of sides){
          strip(shade,path.map(t=>[edge(t,s,.009),edge(t,s,.045)]),s)
          strip(cream,path.map(t=>[edge(t,s,.045),edge(t,s,.067)]),s)
          leaf(x+s*.27,4.54,.027,-s*.91,.115,.214,.068,stone)
          if(!wide)leaf(x+s*.044,4.304,.021,-s*.59,.097,.233,.061,cream)
        }
        if(!wide)leaf(x,4.051,.026,0,.091,.26,.052,stone)
        box(x,4.747,.039,1.418,.032,.054,cream)
      }
    })
  }
  // In the covered arcade each opposed pair of archivolts encloses a
  // shallow triangle of foliage. A reused UV strip keeps them in one batch.
  function spandrels(n,width,z,yaw=0){
    if(!fine)return
    group(0,0,z,yaw,()=>{
      const half=(n-2)/2
      for(let i=-half;i<=half;i++){
        const x=i*width
        const edge=(t,s,a)=>[x+s*(.042+.619*t*t+a),3.808+1.018*t,.013+.52*a]
        const stops=[0,.31,.57,.78,1]
        // The stone fans above the piers follow the rolls in relief.
        strip(shade,stops.map(t=>[edge(t,-1,0),edge(t,1,0)]),1,1)
        for(let s of sides){
           strip(stone,stops.map(t=>[edge(t,s,.003),edge(t,s,.046)]),s)
           leaf(x+.061*s,4.314,.031,-s*.51,.087,.317,.056,stone)
           leaf(x+.134*s,4.537,.039,-s*.76,.108,.274,.052,cream)
           leaf(x+.245*s,4.665,.038,-s*1.041,.071,.232,.064,stone)
        }
        leaf(x,4.139,.024,0,.096,.532,.056,stone)
      }
    })
  }
  let bell
  function pier(x,z,base,w=.52){
    box(x,base+1.37,z,w,2.75,.797,stone)
    if(!near)return
    box(x,base+.162,z,w+.186,.324,.992,shade)
    box(x,base+.459,z,w+.121,.287,.918,stone)
    bell||=new T.CylinderGeometry(.126,.077,1,8,1,true)
    for(let s of sides)for(let u of sides){
      const a=x+s*w*.429,b=z+u*.373
      rod(a,base+.591,b,a,base+2.491,b,.082,cream,8)
      k.add(bell,cream,pt(a,base+2.559,b).scale(size.set(1,.189,1)))
    }
    for(let [y,h,width,m] of [[.268,.055,.207,stone],[.334,.032,.147,cream],[.601,.028,.136,stone],[2.497,.028,.093,cream],[2.663,.047,.166,stone],[2.703,.034,.207,cream]])
       box(x,base+y,z,w+width,h,.818+width,m)
    for(let s of sides)group(x,base+2.47,z+s*.454,s<0?PI:0,()=>{
      for(let t of sides){
        leaf(t*.235,0,0,-t*.14,.08,.168,.089,stone)
        leaf(t*.251,.011,.007,-t*.458,.063,.148,.078,cream)
        if(fine)leaf(.008*t,-.115,-.043,-t*.334,.092,.23,.048,stone)
      }
    })
  }
  // The shallow lobed niche casts its own shadows. All subjects project
  // beyond the recess and remain readable when seen in profile.
  function intaglio(){
    const outline=[]
    for(let i=0,n=fine?48:30;i<=n;i++){
      const a=i===n?0:i*TAU/n,u=max(sin(a),sin(a+TAU/3),sin(a-TAU/3))*.119,r=u+sqrt(.00173+u*u)
      outline.push([cos(a),sin(a),r])
    }
    function ring(m,r0,r1,d0,d1){
      strip(m,outline.map(([x,y,t])=>{
        const a=typeof r0==='number'?r0:t+r0[0],b=typeof r1==='number'?r1:t+r1[0]
        return [[x*a,y*a,d0],[x*b,y*b,d1]]
      }))
    }
    k.add(new T.CircleGeometry(.264,32),0x55422f,pt(0,0,.006))
    ring(shade,[0],[.012],.006,.052)
    ring(stone,[.012],.261,.052,.041)
    ring(cream,.261,.274,.041,.065)
    ring(stone,.274,.289,.065,.051)
    ring(shade,.289,.312,.051,.021)
  }
  function nest(){
    // Woven twigs and eggs at the east balustrade.
    orb(.003,-.057,.058,.136,.068,.096,shade)
    for(let j=0;j<4;j++){
      const y=-.103+j*.024,r=.077+j*.017
      stroke([[-r,y+.005,.069,.008],[-r*.5,y-.013,.123,.012],[.003,y-.019,.157,.011],
          [r*.6,y,.124,.009],[r,y-.01,.083,.008]],5,fine?2:1,[0,0,1],j%2?stone:cream)
    }
    for(let j=0;j<3;j++)orb(.048*(j-1),j===1?.016:.004,j===1?.081:.106,.026,.033,.025,cream,0,.275,j*.186)
    for(let t of sides){
       leaf(.048*t,-.026,.036,-t*.464,.052,.137,.029)
       leaf(.06*t,-.001,.038,-t*1.018,.048,.114,.039,cream)
       leaf(.086*t,-.068,.069,-t*1.524,.046,.095,.038)
    }
    leaf(0,.055,.024,.391,.044,.139,.025,cream)
    leaf(0,.065,.023,-.647,.036,.103,.03)
  }
  let modelGeo
  function bird(symbol){
    modelGeo ||= new T.SphereGeometry(1,fine?12:7,fine?7:4)
    function orb(x,y,z,a,h,b,m,ry=0,rx=0,rz=0){
      k.add(modelGeo,m,pt(x,y,z,ry,rx,rz).scale(size.set(a,h,b)))
    }
    const night=symbol==='owl',dark=0x463727
    if(night){
      stroke([[-.174,-.104,.064,.016],[-.104,-.12,.077,.028],[0,-.132,.108,.023],
        [.114,-.133,.095,.021],[.16,-.152,.092,.008]],6,1,[0,0,1],stone)
      loft([[-.111,0,.076,.048,.034],[-.043,0,.087,.081,.054],[.029,0,.076,.084,.066],
         [.095,0,.072,.063,.052],[.14,0,.068,.031,.036]],6,stone,detail(18,9))
      orb(0,.121,.077,.067,.064,.056,stone)
      for(let s of sides){
        leaf(s*.047,.13,.093,-s*.43,.028,.089,.026,cream)
        leaf(s*.033,.119,.097,-s*.28,.024,.077,.031)
        orb(s*.031,.126,.129,.026,.025,.008,shade)
        orb(s*.03,.125,.134,.014,.012,.008,stone)
        orb(s*.03,.125,.141,.007,.007,.004,dark)
        leaf(s*.007,.136,.134,-s*1.199,.019,.055,.015)
        leaf(s*.048,.053,.094,PI+s*.142,.046,.142,.033)
        for(let t=-1;t<=1;t++)stroke([[s*.032,-.074,.105,.009],[s*.031+t*.012,-.116,.122,.006],
           [s*.034+t*.013,-.141,.133,.003]],4,1,[0,0,1],cream)
        if(fine)for(let j=0;j<6;j++){
          leaf(s*.018,.081-.023*j,.131-.001*j,PI-.64*s,.027,.046,.014,j%2?cream:stone)
          leaf(s*.047,.057-.021*j,.121-.002*j,PI-.377*s,.024,.041,.013,stone)
        }
      }
      leaf(0,.121,.134,PI,.018,.034,.014,cream)
      // Bat, poised behind the owl in the shaded right lobe.
      for(let s of sides)leaf(.139,-.039,.031,-s*.973,.034,.051,.024,shade)
    }else{
      orb(0,-.123,.079,.147,.038,.086,stone,0,-.07,-.1)
      loft([[-.073,-.009,.082,.039,.038],[-.034,.001,.092,.074,.056],[.022,.016,.086,.087,.063],
        [.059,.023,.071,.063,.059],[.095,.043,.07,.031,.034],[.129,.037,.072,.032,.033]],7,stone,detail(19,10))
      for(let s of sides){
        rod(s*.037,-.033,.09,s*.045,-.123,.111,.011,stone,5)
        for(let t of sides)rod(s*.045,-.112,.116,s*.047+t*.023,-.115,.144,.005,stone,4)
      }
      for(let i=0;i<4;i++){
        const y=.146-.027*i
        stroke([[-.028,.021,.042,.024],[-.081,y-.043,.067,.019],[-.119,y-.026,.063,.016],
          [-.147,y-.072,.053,.017],[-.141,y-.132,.048,.003]],detail(8,5),fine?3:2,[0,0,1],i%2?cream:stone)
        leaf(.037,.053-.013*i,.133,2.186+.074*i,.031,.118-.01*i,.016,i%2?stone:cream)
      }
      orb(.043,.144,.081,.031,.038,.036,stone)
      for(let j=0;j<4;j++)orb(.019+.009*j,.168+.006*j,.059+.006*j,.008,.024,.011,cream,0,.268,.22)
      orb(.059,.149,.111,.006,.006,.006,dark)
      leaf(.063,.143,.101,-1.766,.014,.039,.024,cream)
      leaf(.061,.135,.091,PI+.08,.019,.044,.02)
    }
  }
  function plaque(which){
    // Rolled scrolls spread out beneath the roundel and end in leaves.
    for(let s of sides){
      const x=.354*s
      box(x,-.32,.012,.049,.649,.04,stone)
      box(x*.852,-.308,.029,.023,.634,.024,shade)
      stroke([[s*.02,-.322,.052,.009],[s*.111,-.373,.048,.021],[s*.214,-.34,.048,.024],
        [s*.251,-.23,.059,.014],[s*.237,-.173,.063,.006]],5,1,[0,0,1],stone)
      leaf(s*.157,-.362,.052,-1.13*s,.073,.144,.046,cream)
      leaf(s*.233,-.272,.047,-.4*s,.062,.116,.044)
      leaf(s*.116,-.374,.056,PI+s*.34,.068,.143,.057)
      leaf(s*.018,-.345,.043,PI+s*.307,.076,.178,.066,cream)
      if(fine){
        leaf(s*.231,-.271,.068,s*.514,.06,.097,.036,cream)
        leaf(s*.039,.324,.021,-1.266*s,.063,.17,.059,stone)
        leaf(s*.163,.36,.018,-2.11*s,.041,.119,.057,cream)
      }
    }
    box(0,-.643,.02,.718,.057,.037,shade)
    if(which==='owl'||which==='rooster')bird(which)
    else if(which==='nest')nest()
    else if(which==='fledglings'){
      for(const t of sides){
        orb(t*.061,-.031,.072,.065,.048,.055,stone,0,.073,t*.31)
        orb(t*.026,.008,.087,.033,.037,.033,cream)
        leaf(t*.019,.019,.099,PI*t*.315,.021,.035,.01,stone)
        leaf(t*.082,-.033,.084,-t*.993,.054,.098,.045,cream)
      }
      for(const t of sides)leaf(t*.052,-.098,.047,-t*1.037,.089,.12,.06,stone)
    }else{
      for(let j=0;j<6;j++)leaf(0,.02,.054,j*PI/3,.088,.143,.07,j%2?stone:cream)
      orb(0,.016,.095,.051,.051,.041,stone)
    }
  }
  function principalPost(x,y,z,ry,scale,which){
    group(x,y,z,ry,()=>{
      if(k.frame)k.frame().scale(size.set(scale,scale,scale))
      box(0,.156,0,1.148,.331,1.146,stone)
      box(0,.354,0,1.101,.077,1.094,shade)
      box(0,.418,0,1.064,.089,1.062,cream)
      box(0,1.067,0,1.027,1.271,1.023,stone)
      for(const [h,w,d,m] of [[1.743,1.077,.089,stone],[1.825,1.156,.084,shade],
         [1.906,1.23,.116,cream],[1.977,1.148,.057,stone],[2.022,1.049,.068,shade]]){
         box(0,h,0,w,d,w,m)
      }
      lathe(stone,[[.521,2.045],[.454,2.109],[.237,2.206],[.092,2.24],[.02,2.257]],12)
      orb(0,2.262,0,.082,.067,.082,stone)
      group(0,1.238,.513,0,()=>{intaglio();plaque(which)})
      // Fluted returns and two carved side panels. Vary the fruit and
      // the branch direction instead of repeating a single flat face.
      for(let t of sides)group(t*.516,1.231,0,t*PI*.5,()=>{
        panel(0,-.176,.007,.593,.743,relief)
        for(let u of sides){
          box(u*.346,-.171,.015,.053,.887,.045,stone)
          leaf(.113*u,-.327,.027,-u*.537,.141,.304,.073)
        }
        leaf(0,.096,.033,0,.163,.227,.094,cream)
        if(fine)orb(0,.013,.037,.12,.118,.05,stone)
      })
    })
  }
  function finial(x,z,y,s=1){
    if(near&&s>1.325){
      const motif=z<30?(x<0?'fledglings':abs(x)>15?'nest':'flower'):(x<0?'flower':'nest')
      principalPost(x,y,z,PI,s/1.49,motif)
      return
    }
    // Bed the newels into the retaining wall. Their underside can be seen
    // from the banks, where this used to coincide with the bottom rail.
    box(x,y+s*.581,z,.728*s,1.338*s,.764*s,ashlar)
    box(x,y+1.196*s,z,.91*s,.136*s,.891*s,stone)
    if(!near)return
    box(x,y+.12*s,z,.897*s,.224*s,.9*s,shade)
    box(x,y+1.285*s,z,.821*s,.084*s,.818*s,cream)
    box(x,y+1.342*s,z,.668*s,.119*s,.678*s,stone)
    if(z>=REAR&&y===H&&(abs(x)===5.716||abs(x)===.5*aisle)){
      // Low domes with outward curls at the shoulder of each principal
      // return. Capitals across the centre span sit below the flanks.
      group(x,y,z,0,()=>{
        lathe(stone,[[.287*s,1.37*s],[.299*s,1.448*s],[.244*s,1.54*s],
           [.129*s,1.634*s],[0,1.675*s]],fine?10:8)
        if(fine)for(let j=0;j<6;j++)group(0,1.397*s,0,j*PI/3,()=>{
          leaf(0,0,.272*s,0,.178*s,.204*s,.058*s,cream)
        })
        orb(0,1.701*s,0,.073*s,.106*s,.073*s,shade)
      })
    }else{
      orb(x,y+1.417*s,z,.311*s,.161*s,.311*s,stone)
      orb(x,y+1.604*s,z,.105*s,.101*s,.105*s,shade)
    }
    for(let d of sides){
       panel(x,y+.747*s,z+d*.385*s,.57*s,.537*s,relief,d===1?0:PI)
       panel(x+d*.369*s,y+.756*s,z,.635*s,.516*s,relief,d*PI/2)
    }
    if(s>1.1){
      // High-relief acanthus and seed heads on the principal stair posts.
      for(let dir of [PI,PI/2,-PI/2])group(x,y+.762*s,z,dir,()=>{
         for(let i=0;i<9;i++){
           const a=i*TAU/9
           const p=(u,v,h)=>[s*(u*cos(a)+v*sin(a)),s*(-u*sin(a)+v*cos(a)),s*(.395+h)]
           mesh(i%2?stone:cream,[...p(0,.049,.043),...p(.061,.145,.049),...p(0,.254,.004),...p(-.061,.145,.049),...p(0,.124,.097)],
             [0,0,1,0,1,1,0,1,.5,.5],[0,1,4,1,2,4,2,3,4,3,0,4])
         }
         orb(0,0,.451*s,.069*s,.069*s,.071*s,stone)
      })
    }
  }
  function rail(x,z,y,length,slope=0){
     group(x,0,z,slope,()=>{
       const key=slope?.067:.041
       box(0,y+.164-key*.5,0,length,.328+key,.532,ashlar)
       box(0,y+(near?1.01025:1.024),0,length,near?.1695:.197,.559,stone)
       if(near){
         box(0,y+.3435,0,length,.031,.49,cream)
         box(0,y+.90825,0,length,.0345,.506,shade)
         box(0,y+1.123,0,length,.056,.596,cream)
         if(x===0&&z===REAR){
           // Four saltire panels flank four deep lozenges over the
           // centre arch. Both faces can be seen from the crossing.
           for(let u of sides)for(let s of sides){
             const m=pt(u*3.617,y+.638,s*.083,s<0?PI:0)
             k.add(planeGeo,grille,m.scale(size.set(3.442,.617,1)),4,1)
           }
           for(let i=-2;i<2;i++){
             const t=(i+.5)*.663,h=y+.622
             box(t,h,0,.138,.571,.132,stone)
             box(t,h,.004,.628,.115,.148,stone)
             for(let a of sides)for(let b of sides){
               box(t+a*.162,h+b*.135,0,.44,.054,.208+.009*a*b,cream,0,0,-a*b*.699)
             }
             for(let a of sides)group(t,h,a*.091,a<0?PI:0,()=>{
               for(let j=0;j<(fine?8:4);j++){
                 const q=j*PI/(fine?4:2)
                 leaf(0,0,-.03,q,.086,.172,.066,j%2?cream:stone)
               }
               orb(0,0,.021,.049,.049,.036,cream)
             })
           }
           for(let j=-2;j<=2;j++)box(j*.663,y+.632,0,.052,.587,.239,stone)
         }else{
           const slots=Math.round(length/.65)
           for(let s of sides)k.add(planeGeo,grille,pt(0,y+.638,s*.083,s<0?PI:0).scale(size.set(length,.617,1)),slots,1)
         }
       }
       else box(0,y+.641,0,length-.054,.65,.306,shade)
     })
  }
  // Subregions of the two ornament sheets. Keep the recessed loggia
  // panels and the beam undersides in the same batches as the ceiling.
  const panels=new Map()
  function painted(x,y,z,w,h,mat,slot,ry=0,rx=0,rz=0){
    let g=panels.get(slot)
    if(!g){
      g=new T.PlaneGeometry()
      const uv=g.attributes.uv
      for(let i=0;i<4;i++){
        const u=uv.getX(i),v=uv.getY(i)
        if(slot===-1)uv.setXY(i,.002+.496*u,1-(1+16*v)/576)
        else if(slot<2)uv.setXY(i,(slot+.002+.996*u)*.5,.004+.963*v)
         else uv.setXY(i,(slot-2+.003+.994*u)/4,.003+.994*v)
      }
      panels.set(slot,g)
    }
    k.add(g,mat,pt(x,y,z,ry,rx,rz).scale(size.set(w,h,1)))
  }
  // The double bays north and south of the transverse arches are
  // loggias. Keep their blind arcades in front of the adjoining stairs.
  function niches(n,width,tint,corner=0){
    spandrels(n,width,-.0765,PI)
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*width
      arch(x,0,width,.153,F,H-.618,'wall')
      const design=n===5&&!tint?(i%2?5:i===2?2:3):2+(i+tint)%2
      painted(x,F+2.103,-.102,width*.843,4.127,mural,design,PI)
      // Terminate the end ledges against the returns at both inside corners.
      const trim=corner&&(corner<0?i===0:i===n-1)?.302:0
      box(x-.5*trim*corner,F+.143,-.192,width*.892-trim,.294,.434,shade)
      box(x-.5*trim*corner,F+.318,-.191,width*.899-trim,.059,.46,stone)
      for(let s of sides)box(x+s*width*.403,F+1.39,-.242,.087,2.721,.157,stone)
    }
    for(let i=0;i<=n;i++){
      const x=(i-n*.5)*width
      box(x,F+1.39,-.172,.407,2.78,.481,stone)
      box(x,F+.242,-.218,.559,.486,.607,shade)
      box(x,F+.529,-.215,.574,.078,.608,stone)
      for(let s of sides){
        rod(x+.143*s,F+.543,-.334,x+.143*s,F+2.492,-.334,.063,stone,8)
        box(x+s*.149,F+2.534,-.338,.187,.172,.153,shade,0,-.247,s*.205)
      }
      box(x,F+2.704,-.213,.612,.117,.618,cream)
      panel(x,F+2.552,-.426,.41,.163,relief,PI)
    }
  }
  let uplight
  function ceilingBay(start,n,radius,row){
    const z=start+(row+.5)*bay,y=H-.661
    const lamp=k.shared.btBrassLight||=new T.MeshBasicMaterial({color:0xfff1d1})
    const cast=0x392c2a,leaf=0xc89849
    // One nine-pane light occupies a bay in the fifty-panel grid.
    for(let i=0;i<n;i++){
      const x=(i+.5)*span-radius
      if(start===FRONT&&row===2&&i===3){
        painted(x,y,z,span-.036,bay-.051,ceiling,0,0,PI/2)
        for(let t of sides){
          box(x+t*span/6,y-.036,z,.063,.081,bay-.041,cast)
          box(x,y-.051,z+t*bay/6,span-.038,.095,.069,cast)
        }
      }else painted(x,y,z,span-.088,bay-.081,ceiling,(i+row)%2,0,PI/2)
    }
    const section=(x,z,horizontal)=>{
      const length=horizontal?span:bay
      const yaw=horizontal?0:PI/2
      // Butt the transverse beams into the long flanges. Overlapping UVs
      // on the underside flickered where the loggia meets the main aisle.
      box(x,y-.043,z,length-(horizontal?.121:0),.098,.121,cast,yaw)
      box(x,y-.099,z,length-(horizontal?.146:0),.017,.146,leaf,yaw)
      painted(x,y-.113,z,length-(horizontal?.125:0),.125,ceiling,-1,yaw,PI/2)
    }
    for(let i=0;i<=n;i++){
      const x=i*span-radius
      section(x,z,false)
      const a=z-.5*bay
      box(x,y-.121,a,.178,.086,.181,cast)
      if(i<n){
        section(x+.5*span,a,true)
        if(row===4&&(start===CROSS||abs(x+.5*span)>hall))section(x+.5*span,z+.5*bay,true)
      }
    }
    for(let s of sides)for(let u of n===7?[span*.5,4.116,span*2.5]:[span*.5,4.116]){
      const x=s*u,h=.562
      // A bronze trough blocks the source from below. The lit patch
      // on the ceiling sits ~51 cm above the centre of the optic.
      for(const t of sides)box(x,y-h*.5,z+t*.194,.014,h,.014,iron)
      uplight||=new T.CylinderGeometry(.116,.116,.438,10,1,false,-PI/2,PI)
      k.add(uplight,0x684233,pt(x,y-h+.034,z,0,PI/2))
      box(x,y-h+.032,z,.248,.011,.476,gilt)
      box(x,y-h+.044,z,.213,.013,.419,lamp)
    }
  }
  function arcade(){
    const roof=H-.618,roomZ=(FRONT+REAR)*.5,length=REAR-FRONT
    // Level at the lower terrace, cut out below the cross drive.
    // A continuous floor through the rear portal avoids the T-junction
    // between the full arcade width and the narrower Mall entrance.
    shape(near?floor:granite,[[X,FRONT-.19],[X,REAR-.003],[5.735,REAR-.003],[5.735,first],
      [-5.735,first],[-5.735,REAR-.003],[-X,REAR-.003],[-X,FRONT-.19]],F)
    box(0,H-.306,roomZ,2*X,.606,length,stone)
    if(near){
       // The apron UVs are measured in metres. Use one continuous
       // polygon through both head landings to align every stone band.
       shape(apron,[[-X,FRONT],[X,FRONT],[X,59.81],[23.03,59.81],[23.03,68.445],
         [-23.03,68.445],[-23.03,59.81],[-X,59.81]],H+.002)
    }else box(0,H-.008,(FRONT+68.445)*.5,X*2,.02,68.445-FRONT,brick)
    phases(function portals(){
    for(let i=-3;i<=3;i++)arch(i*span,FRONT,span,.782,F,roof)
    for(let i=0;i<=7;i++)pier(-X+i*span,FRONT,F)
    spandrels(7,span,FRONT+.391)
    // NYC Municipal Archives' plan of the refreshment concession shows
    // ten spans along the central arcade and five along each loggia.
    // Retain the aligned side piers on both sides of this open axis.
    },...sides.map(s=>function loggia(){
      group(s*hall,0,CROSS,-PI/2,()=>{
        for(let j=-5;j<0;j++)arch((j+.5)*bay,0,bay,.583,F,roof)
        for(let j=-4;j<=0;j++)pier(j*bay,0,F,.533)
         group(-2.5*bay,0,0,0,()=>{
           spandrels(5,bay,.2915)
           spandrels(5,bay,-.2915,PI)
         })
      })
    }),function stairPortals(){
      const z=REAR
      for(let i=-1;i<=1;i++)arch(i*aisle,z,aisle,.794,F,roof,true)
      for(let i=0;i<=3;i++)pier((-1.5+i)*aisle,z,F,.59)
       spandrels(3,aisle,z-.397,PI)
       if(near){
         // The south cornice runs across the three arches, then stops
         // against the flights. Its lowest hollow catches the runoff.
         for(let [u,h,d,m] of [[-.132,.213,.191,stone],[-.279,.112,.145,cream],
             [-.397,.129,.116,shade],[-.503,.061,.161,stone],[-.556,.045,.184,cream]]){
           box(0,H+u,REAR+.394+d*.5,10.511+.214*d,h,d+.033,m)
         }
       }
      if(near)frieze(3,z+.397,0)
    },function wings(){
    for(let s of sides){
       box(s*(X+hall+.013)*.5,(F+roof)*.5,(REAR+CROSS+.025)*.5,X-hall-.013,roof-F,REAR-CROSS-.025,ashlar)
       box(s*(X+hall+.013)*.5,(F+roof)*.5,CROSS-.149,X-hall-.013,roof-F,.388,ashlar)
       box(s*(hall+X)*.5,3,REAR+.011,X-hall,5.981,.87,ashlar)
       box(s*11.64,2.856,roomZ,.372,5.67,length,ashlar)
       box(s*17.24,2.77,71.07,11.618,5.54,22.57,ashlar)
       box(s*17.24,near?5.748:5.779,64.26,11.68,.562,9.13,brick)
       box(s*17.24,5.812,75.56,11.653,.446,13.81,granite)
       for(let i of [0,1]){
          const x=s*(i?X:span*1.5)
          if(!near||!i)finial(x,FRONT,H,near?1.217:.994)
          if(near&&!i)group(x,H,FRONT,0,()=>{
             // A tapering crown over the two central piers. The lower
             // swept moulding rests against the balustrade on both sides.
             for(let t of sides){
               const top=[[.18,1.785],[.301,1.443],[.383,1.34],[.449,1.278],[.518,1.219],[.744,1.141]]
               strip(stone,top.map(([a,h])=>[[a*t,1.011,-.372],[a*t,h,-.372]]),t)
               strip(cream,top.map(([a,h])=>[[a*t,h,-.372],[a*t,h,.372]]),t)
               strip(stone,top.map(([a,h])=>[[a*t,1.011,.372],[a*t,h,.372]]),-t)
               group(t*.347,1.241,-.398,PI,()=>leaf(0,0,0,t*.198,.116,.361,.138,shade))
               box(0,1.676,t*.419,.861,.194,.23,stone)
             }
             box(0,1.782,0,.991,.085,1.019,shade)
             box(0,1.854,0,1.031,.113,1.038,stone)
             lathe(stone,[[.423,1.889],[.371,2.026],[.304,2.111],[.202,2.211],[.084,2.277],[0,2.288]],12)
             orb(0,2.316,0,.079,.096,.079,stone)
          })
          box(x,F+3.914,FRONT-.469,.468,2.92,.36,ashlar)
          box(x,H-.481,FRONT-.468,.658,.14,.604,cream)
       }
       if(!near)rail(s*X,(FRONT+60)*.5,H,60-FRONT,PI/2)
       rail(s*23.08,63.238,H,7.13,PI/2)
    }
    for(let [u,h,d,m] of [[-.07,.154,1.294,cream],[-.223,.184,1.097,stone],[-.399,.148,.967,shade],[-.518,.091,1.015,cream]]){
      // Return each course at a slightly different width so the
      // projecting cornice and the narrow ledge below end separately.
      box(0,H+u,FRONT,22.588+.182*d,h,d,m)
    }
    rail(0,FRONT,H,22.75)
    })
    if(near)phases(function keystones(){
       frieze(7,FRONT-.391,PI)
       for(let s of sides)finial(s*.5*aisle,REAR,H,.852)
       for(let i of [-2.5,-.5,.5,2.5])finial(i*span,FRONT,H,.81)
       for(let i of [-3.5,-1.5,1.5,3.5]){
          const x=span*i
          // Shape the pilaster as one return. Separate box courses
          // left slots of daylight under the plinth and capital.
          const moulding=(m,pts)=>{
            const face=([h,w,d],s)=>[x+s*w*.5,F+h,FRONT-d]
            strip(m,pts.map(p=>[face(p,-1),face(p,1)]),-1)
            for(const s of sides)strip(m,pts.map(p=>{
              const a=face(p,s)
              return [a,[a[0],a[1],FRONT-.31]]
            }),-s)
          }
          moulding(shade,[[0,.802,.747],[.418,.802,.747],[.472,.731,.709]])
          moulding(stone,[[.472,.731,.709],[.512,.739,.719],[.553,.723,.701],[.61,.672,.69]])
          moulding(stone,[[.61,.672,.69],[2.379,.672,.69]])
          moulding(cream,[[2.379,.672,.69],[2.455,.702,.717],[2.54,.765,.738],[2.63,.713,.709]])
          moulding(stone,[[2.63,.713,.709],[2.681,.813,.753],[2.733,.813,.753],[2.758,.635,.671],[2.811,.439,.632]])
          box(x,F+4.007,FRONT-.668,.336,2.344,.083,stone)
       }

    })
    if(!near)return
    for(let j=0;j<5;j++)phases(function ceilingRows(){
      ceilingBay(FRONT,7,X,j)
      ceilingBay(CROSS,3,hall,j)
    })
    for(let s of sides){
      phases(function paintedBays(){
        group(s*(X-.521),0,(FRONT+CROSS)*.5,s*PI/2,()=>niches(5,bay,0))
      },function narrowBays(){
        group(s*(hall-.098),0,(CROSS+REAR)*.5,s*PI/2,()=>niches(5,bay,1))
      },function endBays(){
        const w=(X-hall-.782)*.5
        group(s*(hall+.261+w),0,CROSS-.412,0,()=>niches(2,w,0,s))
      })
    }
  }

  function flight(x,width,z0,z1,y0,y1,n){
     if(!near){rampBox(x,z0,z1,y0,y1,width,.448,granite);return}
     const t=(z1-z0)/n
     // Centre each tread on the smooth walking grade. The first and
     // last half-depth treads meet their landing at exactly its height.
     for(let j=0;j<=n;j++){
       const h=y0+(y1-y0)*j/n
       const a=j?z0+t*(j-.5)+.029:z0,b=j===n?z1:z0+t*(j+.5)+.029
       box(x,h*.5-.036,(a+b)/2,width,h+.072,b-a,coping)
       if(j)box(x,h-.023,a,width,.05,.056,coping)
     }
  }
  function stairWall(x,z0,z1,y0,y1){
     const d=z1-z0
     for(let s of sides){
        let u=x+s*.378
        strip(ashlar,[[[u,-.09,z0],[u,y0+1.021,z0]],[[u,-.09,z1],[u,y1+1.021,z1]]],s,d)
        if(near){
           u+=.011*s
           strip(relief,[[[u,y0+.393,z0],[u,y0+.925,z0]],[[u,y1+.393,z1],[u,y1+.925,z1]]],s,d/1.47)
        }
     }
     rampBox(x,z0,z1,y0+.33,y1+.33,.822,.12,stone)
     rampBox(x,z0,z1,y0+1.056,y1+1.056,.856,.113,shade)
     rampBox(x,z0,z1,y0+1.17,y1+1.17,.928,.144,cream)
  }
  // Four broad piers beside the upper flights. The face visible
  // on the stairs shows a breccia disc and two greyer tablets. The
  // fluted bronze urn sits over the first pier, set back from the
  // descending stair. Its plants join the bank nursery below.
  function terracePier(x){
    const z=56.67
    group(x,H+.217,z,0,()=>{
       box(0,-.78,0,.956,4.912,7.645,stone)
       box(0,.073,0,1.073,.162,7.814,stone)
       box(0,.173,0,.992,.071,7.676,shade)
       box(0,1.672,0,.994,.099,7.726,shade)
       box(0,1.769,0,1.133,.126,7.851,cream)
       box(0,1.863,0,1.019,.067,7.782,stone)
       for(const s of sides){
          group(0,.99,3.825*s,s<0?PI:0,()=>{
             panel(0,0,.012,.659,1.178,relief)
             for(let d of sides){
                box(d*.362,-.037,.028,.051,1.258,.063,stone)
                box(0,-.037+d*.607,.036,.728,.058,.051,cream)
                for(let h=0;h<3;h++)leaf(.021*d,.195-.127*h,.029,PI+d*(.83-h*.12),.104,.213,.075)
             }
             leaf(0,-.115,.047,PI,.126,.231,.088,cream)
          })
          group(s*.487,.99,0,s*PI/2,()=>{
             for(let d of sides){
                box(3.229*d,-.046,.031,.574,1.273,.081,stone)
                panel(3.229*d,.031,.086,.506,.868,relief)
                box(1.799*d,.074,.015,1.977,1.002,.032,shade)
                box(1.799*d,.074,.044,1.917,.928,.035,cream)
                panel(1.799*d,.074,.066,1.834,.852,granite)
             }
             k.add(new T.RingGeometry(.507,.613,22),shade,pt(0,.074,.039))
             k.add(new T.RingGeometry(.467,.541,22),cream,pt(0,.074,.062))
             k.add(new T.CircleGeometry(.481,24),cream,pt(0,.074,.082))
          })
       }
       group(0,0,-3.533,0,()=>{
         box(0,1.932,0,1.026,.131,1.038,shade)
         box(0,2.028,0,.963,.092,.96,stone)
         lathe(0x635247,[[.465,2.053],[.41,2.14],[.216,2.188],[.189,2.224],
            [.173,2.372],[.37,2.391],[.511,2.508],[.598,2.644],[.604,2.743],
            [.584,2.794],[.503,2.807],[.475,2.713],[0,2.722]],fine?18:12)
         lathe(0x897157,[[.429,2.12],[.426,2.143],[.415,2.159]],12)
         lathe(0x8c7354,[[.608,2.671],[.616,2.703],[.607,2.728]],18)
         const seed=k.rng(318918+Math.round(x*256))
         for(let j=0;j<(fine?26:17);j++){
            const a=j*2.399,c=cos(a),s=sin(a),r=.086+seed()*.147,h=3.621-seed()*.41
            const w=.015+seed()*.026,u=r*(1.679+seed())
            const P=[],U=[],I=[]
            for(let i=0;i<4;i++){
               const t=i/3,K=P.length/3,W=w*(.224+sin(t*2.88+.231))
               const d=r+(u-r)*t*t,y=2.72+(h-2.72)*(1.84*t-.84*t*t)
               P.push(d*c+s*W,y,d*s-c*W,d*c-s*W,y+.016,d*s+c*W)
               U.push(0,t,1,t)
               if(i)I.push(K-2,K,K+1,K-2,K+1,K-1)
            }
            mesh(j%3===0?0x663f27:j%2?0x45562a:0x284322,P,U,I)
         }
       })
    })
  }
  // Each lower staircase has an open fret above a solid sandstone
  // cheek. A low scroll turns from the level landing up toward the urn.
  function landingCheek(x){
     const z0=40.345
     const rail=[[z0,F],[41.176,F],[41.481,F+.028],[41.719,F+.105],
                 [43.29,1.297],[45.62,2.276],[48.692,3.563]]
     const rise=[[49.094,5.564],[49.656,5.545],[49.988,5.582],
                 [50.31,5.684],[50.636,5.839],[50.904,6.029],[51.091,6.316],
                 [51.213,6.613],[51.342,6.626],[51.484,6.649],[51.668,6.877],
                 [51.835,7.058],[52.012,7.247],[52.31,7.392],[52.91,7.456]]
     // Butt each raised bead into the side course. The top remains
     // continuous even where the short return switches curvature.
     function banded(rows,u,d,h,m){
       strip(m,rows.map(([z,y])=>[[x+u,y+h,z],[x-u,y+h,z]]))
       for(const s of sides){
         const a=x+s*u
         strip(m,rows.map(([z,y])=>[[a,y+d,z],[a,y+h,z]]),s)
       }
     }
     for(const s of sides){
       const a=x+s*.341,b=x+s*.108,c=x+s*.361
       strip(stone,rail.map(([z,y])=>[[a,-.094,z],[a,y+.393,z]]),s)
       for(let i=1;i<rail.length;i++){
         const span=rail.slice(i-1,i+1)
         strip(grille,span.map(([z,y])=>[[b,y+.447,z],[b,y+1.124,z]]),s,
           i===1?1:i===2||i===3?.5:i===4?2:i===5?3:4)
       }
       strip(relief,rise.map(([z,y])=>[[c,4.551,z],[c,y-.157,z]]),s,1.615)
     }
     banded(rail,.381,.335,.48,shade)
     banded(rail,.386,.461,.508,cream)
     banded(rail,.319,1.096,1.184,shade)
     banded(rail,.364,1.172,1.285,stone)
     banded(rail,.323,1.284,1.331,cream)
     strip(cream,rail.map(([z,y])=>[[x-.316,y+1.096,z],[x+.316,y+1.096,z]]))
     banded(rise,.413,-.214,-.151,shade)
     banded(rise,.446,-.164,-.087,cream)
     banded(rise,.397,-.089,0,stone)
     box(x,2.152,50.989,.886,4.524,4.226,stone)
     box(x,3.128,50.931,1.004,.132,4.226,shade)
     box(x,3.011,50.972,.985,.111,4.243,stone)
     box(x,4.401,50.937,.976,.13,4.19,shade)
     box(x,4.499,50.941,1.009,.122,4.29,cream)
     // Masonry below the urn remains flush with the upper step face.
     box(x,1.782,56.702,.92,3.767,7.829,stone)
     box(x,5.789,56.621,1.002,.17,7.736,shade)
     box(x,5.923,56.654,1.054,.116,7.796,stone)
     // Carved face of the stair return, on both the gallery and the
     // tread side. Reuse the acanthus casting from the arch spandrels.
     for(const s of sides)group(x+s*.367,4.542,49.4,s*PI/2,()=>{
       const a=(y,z)=>[-s*y,z,.051]
       stroke([[...a(.043,.055),.052],[...a(.946,.273),.081],[...a(1.735,.81),.052],
           [...a(2.239,1.39),.063],[...a(2.792,2.313),.031]],5,1,[0,0,1],stone)
       const n=fine?14:8
       for(let i=0;i<n;i++){
          const t=i/(n-1),u=t*2.798,v=.099+.246*u*u+.034*cos(17*t)
          const d=(i%2?1:-1)*s
          leaf(-s*u,v,.043,s*.48+d*.981,.197,.451,.125,i%3?stone:cream)
          if(fine)leaf(-s*(u+.064),v+.03,.015,s*.731+d*.312,.161,.364,.108)
       }
       for(let [u,v] of [[.461,.486],[1.359,.321],[2.327,.789],[2.553,1.769]]){
          for(let i=0;i<(fine?6:4);i++)leaf(-s*u,v,.045,i*TAU/(fine?6:4),.117,.203,.076,i%2?stone:cream)
       }
     })
     // Landing newel and wreath, just above the end of the fretwork.
     const z=48.976
     box(x,2.733,z,1.021,5.727,1.109,stone)
     for(const [y,w,h,m] of [[3.329,1.103,.193,shade],[3.447,1.157,.081,cream],
           [5.551,1.104,.147,shade],[5.663,1.178,.078,stone],[5.779,1.088,.143,stone],
           [5.874,.906,.069,shade],[5.965,.85,.129,cream]]){
       box(x,y,z,w,h,w+.012,m)
     }
     for(const side of sides)group(x+side*.516,4.524,z,side*PI/2,()=>{
       const n=fine?17:11,ring=[]
       for(let i=0;i<=n;i++){
          const a=TAU*i/n,c=cos(a),s=sin(a)
          ring.push([[.211*c,.426*s,.023],[.233*c,.457*s,.053]])
          if(i<n)leaf(.251*c,.476*s,.039,a-.25,.109,.182,.108,i%3?stone:cream)
       }
       strip(shade,ring)
       for(let s of sides){
          leaf(.064*s,.483,.032,-s*.541,.138,.303,.157,stone)
          leaf(.051*s,-.468,.039,s*2.514,.158,.263,.137,cream)
       }
       leaf(0,.48,.028,0,.18,.342,.15,cream)
       leaf(0,-.467,.039,PI,.159,.324,.134)
     })
     group(x,4.445,z-.562,PI,()=>{
       panel(0,0,.004,.679,1.61,stone)
       for(let s of sides){
         for(let j=0;j<(fine?8:5);j++){
            const t=j/(fine?7:4),a=PI*(.08+t*.84)
            leaf(.249*s*sin(a),.499*cos(a),.038,s*(PI-a+.201),.133,.224,.099,j%3?stone:cream)
         }
       }
       leaf(0,-.476,.061,PI,.169,.274,.11,cream)
       leaf(0,.397,.061,0,.188,.286,.111,stone)
     })
  }
  function sideFlight(s){
       const h=(F+H)*.5
       const x=17.24*s
       flight((23.12+X)*.5*s,23.12-X,low,mid,F,h,17)
        box(x,(h-.08)*.5,(mid+resume)/2,11.64,h+.08,resume-mid,near?coping:granite)
       flight(x,11.64,resume,high,h,H,17)
       for(let u of [X,23.06]){
          const a=s*u
          finial(a,40.04,F,1.49)
          if(near)continue
          stairWall(a,40.26,low,F,F)
          stairWall(a,low,mid,F,h)
          stairWall(a,mid,resume,h,h)
          stairWall(a,resume,high,h,H)
          finial(a,mid,h,1.22)
          finial(a,resume,h,1.22)
       }
       const left=s*11.989,right=s*21.548
       // The coping is on the high landing, but its plinth extends
       // through all three curved apron steps down to the brick plaza.
       box(16.766*s,.266,26.83,9.571,.552,.629,ashlar)
       box(16.766*s,.486,26.83,9.55,.074,.657,stone)
       for(let u of [left,right]){
          box(u,.254,26.83,1.094,.593,1.133,ashlar)
          box(u,.126,26.83,1.172,.172,1.215,granite)
       }
       box(23.063*s,.253,33.402,.639,.594,13.212,ashlar)
       rail(s*16.766,26.83,F,9.54)
       for(let u of [left,right])finial(u,26.83,F,1.44)
       rail(s*23.063,33.372,F,13.092,PI/2)
       if(near)for(let u of [X,23.06])phases(function carvedScroll(){landingCheek(s*u)})
  }
  // Recessed diamonds run horizontally across each bay. Cut the lower
  // row to follow the stair instead of stretching an entire square
  // panel into each triangle. The two small side doors are opaque.
  function screen(s,a,b,l,r,top){
    const x=s*5.351,p=[x,l,a,x,top,a,x,r,b,x,top,b]
    const scale=min(.987/(top-l),7/12/(b-a)*.981)
    const idx=s>0?[0,2,1,2,3,1]:[0,1,2,2,1,3]
    mesh(mural,p,[.501,.995-(top-l)*scale,.501,.995,.748,.995-(top-r)*scale,.748,.995],idx)
    const t=(a+b)/2
    box(s*5.315,top+.064,t,.092,.139,b-a+.091,cream)
    rampBox(s*5.307,a-.049,b+.049,l,r,.104,.139,stone)
    for(let [z,y] of [[a,l],[b,r]]){
      box(s*5.309,(top+y)/2,z,.089,top-y+.06,.094,stone)
    }
  }
  function returnWall(s){
    const x=s*5.716, y=landing
    // End each sloping course with a plumb cut so it meets the return
    // without either side face continuing across the joint.
    const course=new T.BoxGeometry()
    function trim(x,a,b,h,y,w,d,m){
       const frame=pos.set(w,0,0,x, 0,d,y-h,(y+h-d)*.5, 0,0,b-a,(a+b)*.5, 0,0,0,1)
       k.add(course,m,frame)
    }
    // Balustrade at the level of the carriage drive, a lintel above
    // the service landing, then a carved drop to the Mall approach.
    box(x,2.986,93.792,.664,6.112,21.872,ashlar)
    box(x,H-.342,93.894,.764,.211,21.734,shade)
    box(x,H-.135,93.767,.809,.225,21.826,stone)
    rail(x,93.851,H,21.86,PI/2)
    const stations=[REAR+.407,84.234,first,87.889,90.318,lower,94.142,96.886,upper,100.487,102.657,last]
    for(let j=1;j<stations.length;j++){
      const a=stations[j-1],b=stations[j],base=portal(b)
      box(x,base+(H-base)*.5,b,.884,H-base+.014,.245,ashlar)
      if(j===1||j===3||j===5||j===8||j===10)finial(x,b,H,.954)
      if(!near)continue
      if(j!==7){
        const left=a+.197,right=b-.193
        const l=portal(left)+.673,r=min(H-.727,portal(right)+.673)
        if(j<11)screen(s,left,right,l,r,H-.596)
        trim(s*5.271,a+.034,b-.028,l-.192,r-.192,.129,.186,shade)
        trim(s*5.287,a+.014,b-.012,portal(a)+.254,base+.254,.142,.349,stone)
      }else{
        // Deep bronze service doors with reveals, clerestory, kick
        // plates and angled floodlight housings above the heads.
        const t=(a+b)*.5
        const w=1.165,h=2.295
        box(s*5.371,y+h*.5,t,.04,h,w,0x151912)
        for(let sign of sides){
          const z=t+sign*(w*.5+.197)
          box(s*5.26,y+h/2,z,.268,h,.377,ashlar)
          box(s*5.281,y+h+.115,z,.204,.223,.431,stone)
          box(s*5.325,y+h*.5,t+sign*(w*.5-.041),.063,h,.074,iron)
        }
        for(let dh of [.158,.884,1.854,2.24])box(s*5.328,y+dh,t,.058,.067,w,iron)
        box(s*5.332,y+.088,t,.046,.164,w-.143,bronze)
        box(s*5.329,y+2.028,t,.046,.267,w-.139,bronze)
        rod(s*5.233,y+.828,t+.424,s*5.233,y+1.229,t+.424,.021,gilt,6)
        for(let v of [.88,1.16])box(s*5.277,y+v,t+.424,.146,.046,.055,gilt)
        box(s*5.233,y+h+.128,t,.296,.288,w+.074,stone)
        box(s*5.179,y+h+.519,t,.215,.321,.31,iron,0,0,.55*s)
        box(s*5.088,y+h+.463,t,.041,.23,.248,pale,0,0,.55*s)
      }
    }
    // The southern baluster terminates on a taller pier. Set the
    // sandstone cornice level with its counterpart on the drive.
    box(x,(H+headway)/2,last+.063,.915,H-headway,.707,ashlar)
    box(x,H-.077,last+.063,.949,.176,.817,stone)
    finial(x,last+.063,H,1.041)
    // Short carved bracket where the high wall meets the low rail.
    for(let side of sides){
      const u=s*(5.716+side*.349)
      const rows=[]
      for(let j=0;j<=9;j++){
        const t=j/9,z=last+.313+t*2.014
        rows.push([[u,approach(z,x)+.673,z],
          [u,approach(z,x)+1.13+1.376*(1-sqrt(1-(1-t)**2)),z]])
      }
      strip(ashlar,rows,s*side,2)
      if(near)strip(relief,rows.map(([b,t])=>[[u+.012*s*side,b[1]+.435,b[2]],
        [u+.012*s*side,t[1],t[2]]]),s*side,1)
    }
    if(near){
      const top=[]
      for(let j=0;j<=10;j++){
        const t=j/10,z=last+.309+2.019*t
        const h=approach(z,x)+1.149+1.368*(1-sqrt(1-(1-t)**2))
        top.push([[-.435+x,h,z],[.435+x,h,z]])
      }
      strip(cream,top,-1)
    }
  }
  // Looking south from the drive, two large crowned posts frame the
  // Mall. The entrance posts down the slope carry the owl and rooster.
  function crownedPost(x){
    group(x,H,REAR,PI,()=>{
      box(0,.117,0,1.047,.367,1.053,ashlar)
      box(0,.325,0,1.008,.126,1.019,shade)
      box(0,.419,0,.954,.087,.949,cream)
      box(0,1.087,0,.918,1.273,.902,stone)
      for(const [y,w,h,m] of [[1.696,.967,.086,shade],[1.779,1.088,.079,cream],
         [1.85,1.179,.093,stone],[1.924,1.136,.05,shade],[1.997,1.032,.112,stone]]){
        box(0,y,0,w,h,w,m)
      }
      // A sunken panel with a hanging spray and two half-scrolls.
      group(0,1.102,.455,0,()=>{
        box(0,.004,.006,.592,.808,.021,shade)
        box(0,0,.021,.543,.767,.009,stone)
        for(let s of sides){
          box(.321*s,-.041,.034,.047,.913,.065,cream)
          box(.278*s,-.052,.032,.026,.855,.042,stone)
          stroke([[.247*s,.45,.034,.014],[.222*s,.309,.028,.028],
            [.116*s,.247,.033,.022],[0,.222,.031,.021]],5,1,[0,0,1],cream)
          leaf(.032*s,.067,.056,s*2.301,.117,.258,.105,shade)
          leaf(.015*s,.028,.082,s*2.388,.09,.189,.109,cream)
          leaf(.068*s,-.109,.072,s*2.691,.083,.131,.079,stone)
          leaf(.13*s,.013,.056,s*.253,.079,.122,.099,stone)
          leaf(.036*s,-.113,.061,s*1.934,.085,.185,.097,cream)
          leaf(.11*s,-.178,.062,s*2.78,.066,.106,.067)
          leaf(.142*s,.133,.046,s*2.305,.075,.104,.079)
          leaf(.12*s,.128,.05,-s*.586,.072,.081,.063,cream)
        }
        leaf(0,-.084,.057,PI,.143,.237,.131)
        box(0,-.472,.033,.692,.046,.071,cream)
        box(0,-.433,.023,.57,.03,.031,stone)
      })
      for(let s of sides)panel(.465*s,1.387,0,.654,.469,relief,s*PI/2)
      // Bead-and-reel cornice, convex corner rolls and a foliate knop.
      for(let i=0;i<4;i++)group(0,2.152,0,i*PI/2,()=>{
        box(0,-.044,.444,.886,.139,.048,stone)
        if(fine||i%2===0)for(let j=-5;j<=5;j++){
          const a=.084*j
          leaf(a,-.09,.47,0,.088,.109,.058,j%2?stone:cream)
        }
        box(0,.031,.46,i%2?.839:1.001,.047,.081,cream)
        box(0,.117,.394,.763,.159,.048,stone)
        orb(0,.266,.351,.251,.251,.082,stone)
        for(let s of sides){
          leaf(.264*s,.059,.431,s*.708,.116,.336,.13,stone)
          leaf(.296*s,.056,.441,-s*.047,.127,.16,.086,cream)
        }
        k.add(new T.RingGeometry(.107,.149,14),cream,pt(0,.247,.445))
        k.add(new T.CircleGeometry(.114,14),0x55422f,pt(0,.247,.442))
        for(let j=0;j<6;j++)leaf(0,.247,.443,j*PI/3,.059,.091,.051,stone)
        orb(0,.247,.462,.039,.037,.035,cream)
      })
      lathe(stone,[[.466,2.039],[.428,2.22],[.385,2.394],[.326,2.519],[.191,2.673],
         [.143,2.709],[.197,2.722],[.195,2.787],[.135,2.818],[.102,2.851],
         [.11,2.901],[.169,2.945],[.157,3.006],[.062,3.041],[0,3.052]],fine?14:10)
      for(let j=0;j<6;j++)group(0,2.768,0,j*PI/3,()=>{
        leaf(0,.036,.113,.042,.107,.19,.094)
      })
      orb(0,3.089,0,.103,.115,.103,stone)
    })
  }
  function stairs(){
     const approachWidth=5.733
     flight(0,11.476,first,lower,F,landing,17)
     box(0,(landing-.08)*.5,(lower+upper)*.5,11.473,landing+.08,upper-lower,near?coping:granite)
     flight(0,11.474,upper,last,landing,headway,13)
     // Carry a small crossfall over the apron to the exact height of the
     // north edge of the Mall, where the steps open into the elm court.
     const apron=[]
     for(let j=0;j<=16;j++){
       const x=approachWidth*(j/8-1)
       apron.push([[x,headway,last],[x,approach(107.5,x),107.5]])
     }
     strip(near?coping:granite,apron,1,3.92)
     for(let s of sides){
        const x=s*5.716,end=approach(107.5,x)
        phases(function flightWall(){
          returnWall(s)
          stairWall(x,last,107.5,headway,end)
          if(!near){finial(x,107.5,end);finial(x,REAR,H,1.16)}
        })
        if(near)phases(function crown(){crownedPost(x)})
     }
  }
  function shoulders(){
    const m=bankMaterial(k,near)
    for(let s of sides)for(let rear of [false,true])phases(function bankSlope(){
       const start=rear?5.714:23,front=rear?rearEdge:26.56,end=rear?107.5:66.67
       // Sample four extra strips across the west fork where the survey
       // surface climbs back through the edge of the raised path.
       const n=near?(rear?(s<0?41:37):29):far?7:14,d=near?(rear?22:47):far?6:12
       const g=shapeBuffer((n+1)*(d+1),6*n*d)
       const {position,uv}=g.attributes,idx=g.index.array
       let at=0
       for(let i=0;i<=n;i++){
         const u=start+(56-start)*i/n
         for(let j=0;j<=d;j++){
           const z=front+(end-front)*j/d,k=i*(d+1)+j
           const distance=route(s,u,z)
           position.setXYZ(k,s*u,grade(u,z,s,distance),z)
           uv.setXY(k,distance,rear?z:u-.264*z)
           if(i&&j){
             const a=s>0?k-d-1:k-1,b=s>0?k-1:k-d-1
             idx[at++]=k-d-2;idx[at++]=a;idx[at++]=b
             idx[at++]=b;idx[at++]=a;idx[at++]=k
           }
         }
       }
       submit(g,m)
    })
  }
  function terraceFlowers(garden){
    // Shrubs follow four grass wedges behind the seating, separated by
    // the pair of east-west footpaths. The verge is wider on the east.
    const rnd=k.rng(196329)
    const roses=[0xe2748d,0xe391af,0xf5dacb,0xb74462,0xf18ca7]
    function root(kind,x,z,w,h,tint){
       garden.add(kind,x,terrain(x,z)-.19,z,w,h,tint)
    }
    for(let s of sides){
      for(let t of sides){
        const edge=s<0?23.36:t>0?25.179:24.686
        for(let j=0;j<8;j++){
          const z=t*(12.627+j*1.258+.421*rnd())
          const u=edge+1.266+.418*cos(1.42*j+t)+.234*rnd()
          const width=.849+.565*rnd(),height=.842+.466*rnd()+.286*sin(7.27*j+s)
          const bloom=roses[(j*2+(s<0?2:0)+(t>0?1:0))%5]
          root(j%3===1?'hydrangea':'azalea',s*u,z,width,height,bloom)
          if(j%2===0)root('laurel',s*(u+.821),z+.311*t,width*1.438,height*1.177)
        }
        for(let j=0;j<6;j++){
           const z=t*(13.491+j*1.649+.559*rnd())
           const w=1.714+rnd()*1.372,h=1.957+.616*rnd()+.807*sin(j*1.327+t)
           root('laurel',s*(edge+3.299+.955*rnd()),z,w,h)
        }
        for(let j=0;j<7;j++){
           const y=t*(12.628+j*1.317+.162*rnd())
           root('perennial',s*(edge+.533+.163*rnd()),y,.437+.187*rnd(),.373+.28*rnd())
        }
      }
      // The two outer spits of grass between diverging paths.
      for(let j=0;j<9;j++){
        const x=29.776+.779*j+.162*rnd()
        const z=.71*cos(j*2.6+s)+.31*rnd()-.298
        root('laurel',s*x,z,1.731+.938*rnd(),1.24+.897*rnd())
      }
    }
  }
  function plantBanks(){
    if(!window.CityBotanical||!k.parent||!k.frame)return
    // Masses of evergreen understorey come close to the high stairs,
    // opening into rough lawn at the outside bends and upper crossing.
    // Keep even a full-size spread off the mapped walk and coping.
    const garden=window.CityBotanical(k,{name:'Bethesda banks',seed:9909})
    const r=k.rng(272133)
    function cluster(s,u,z,count,d,w,h){
      for(let j=0;j<count;j++){
        const a=j*2.399+r()*.49,rad=d*(j/count)**.62
        const x=u+rad*cos(a),y=z+rad*sin(a)*1.21
        const b=w*(.65+.62*r())*(1-.31*rad/d)
        const head=h*(.83+.36*r())*(1-.56*rad/d)
        if((x<(y<67?23.71:6.41)+.772*b)||route(s,x,y)<.82*b+.35)continue
        const soil=grade(x,y,s)
        // Sink the higher side of the root fan into the changing slope.
        const drop=max(.089,(soil-grade(x+.37*b,y,s))*.77,abs(soil-grade(x,y+.34*b,s))*.62)
        garden.add('laurel',s*x,soil-drop,y,b,head+drop)
      }
    }
    for(const s of sides){
      const shift=s>0?1.33:-1.21
      cluster(s,26.67,32.4+shift,7,3.33,2.97,2.06)
      cluster(s,27.72,39.2-shift,9,4.03,3.55,2.99)
      cluster(s,27.11,47.75+shift,10,4.23,3.46,2.69)
      cluster(s,29.52,54.57-shift,8,3.88,3.37,2.39)
      cluster(s,36.35,49.8+shift,7,3.82,2.94,2.36)
      cluster(s,9.62,88.9+shift,11,3.89,2.96,2.15)
      cluster(s,9.08,96.4+shift,9,3.54,2.72,1.63)
      cluster(s,11.12,101.3-shift,5,2.592,2.45,.92)
      cluster(s,24.24,87.72,6,3.351,2.7,1.94)
      for(let u of [X,23.08])for(let j=0;j<3;j++){
         const a=j*TAU/3+u*.7+s
         garden.add('annual',s*u+.219*sin(a),H+2.91,53.137+.22*cos(a),.925,.639,
             j===1?0xe5a246:0xad344b)
      }
    }
    terraceFlowers(garden)
    garden.flush()
  }
  // One small sign sheet serves both canopies and the glazed cart.
  // Give smaller type room to mip independently from the striped hems.
  function vendorSigns(){
     if(k.shared.btMenu)return k.shared.btMenu
     const paper=document.createElement('canvas')
     paper.width=512;paper.height=512
     const c=paper.getContext('2d')
     const ink='#09473b',warm='#eee1bf',red='#b63222'
     const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
     const label=(txt,x,y,col,h,w)=>{
        c.fillStyle=col;c.font='900 '+h+'px Arial';c.fillText(txt,x,y,w)
     }
     rect(0,0,512,384,warm)
     c.textAlign='center'
     rect(0,0,256,72,ink);rect(256,72,256,2,ink)
     for(let i=0;i<2;i++){
        let x=128+i*256,col=i?ink:warm
        rect(i*256,59,256,3,col)
        label(i?'LEMONADE':'ICE CREAM',x,44,col,35,222)
     }
     // Screen-printed price list and a row of flavours. Keep forms
     // small enough to fit the same draw as the easel-shaped side menu.
     const list=['Vanilla','Chocolate','Strawberry','Mint chip','Lemon ice','Rocket pop']
     for(let i=0;i<6;i++){
       const x=47+i%3*81,y=111+101*(i/3|0)
       const color=['#f8cf8c','#773c24','#d9655d','#8fb872','#edd942','#447493'][i]
       rect(x-39,y-34,78,98,ink);rect(x-37,y-32,74,94,'#ddd7be')
       c.fillStyle='#c38c43'
       c.beginPath();c.moveTo(x-13,y);c.lineTo(x+13,y);c.lineTo(x,y+32);c.fill()
       for(let j=1;j>=0;j--){
          c.beginPath();c.fillStyle=j?'#804932':color;c.arc(x,y-6+j*3,16,0,TAU);c.fill()
       }
       label(list[i].toUpperCase(),x,y+49,ink,12,68)
     }
     rect(257,77,252,199,red);rect(262,82,242,189,warm)
     c.beginPath();c.fillStyle='#ebc52c';c.arc(382,134,43,0,TAU);c.fill()
     for(let i=0;i<8;i++){
        c.strokeStyle=warm;c.lineWidth=4;c.beginPath();c.moveTo(382,134)
        c.lineTo(382+cos(.785*i)*43,134+sin(.785*i)*43);c.stroke()
     }
     label('FRESH',382,213,ink,38,213);label('LEMONADE',382,252,red,42,218)
     rect(0,281,512,103,ink);rect(0,290,512,3,warm);rect(0,371,512,3,warm)
     label('COLD  DRINKS',256,353,warm,61,446)
     // Use the spare quarter of the same sheet for the folded hems
     // and brushed panels, including light scattered by the rolled edge.
     const alloy=c.createLinearGradient(0,384,141,512)
     for(const [k,t]of [[0,'#565961'],[.182,'#d6d7d1'],[.244,'#979692'],
          [.536,'#b5bdbd'],[.658,'#ecebe3'],[.733,'#898e91'],[1,'#535b62']])alloy.addColorStop(k,t)
     rect(0,384,256,128,alloy)
     for(let i=0;i<2;i++){
       const cloth=c.createLinearGradient(0,384,0,512)
       for(let [u,v]of [[0,['#427b63','#efe5ce']],[.318,['#155639','#faf4da']],
          [.54,['#22623f','#f1e9cf']],[.947,['#36804c','#f5ebd9']],[1,['#185731','#bcb29f']]])
            cloth.addColorStop(u,v[i])
       const x=256+i*128
       rect(x,384,128,128,cloth)
       rect(x+1,385,5,126,'#171a1b45');rect(x+122,385,5,126,'#34312832')
       rect(x+1,495,125,1,'#eaddcb94')
     }
     const r=k.rng(7391)
     for(let i=0;i<397;i++){
       rect(r()*190,386+r()*122,52+r()*9,.349+r()*.72,r()<.62?'#282d3540':'#fffdf43a')
     }
     const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     const m=new T.MeshStandardMaterial({map,roughness:.606,side:T.DoubleSide})
     m.name='Bethesda · lemonade counter'
     return k.shared.btMenu=m
  }
  function kiosk(){
    const green=0x0b503c,cream=0xe7ddc4,tire=0x20211f,steel=0x899398
    const bright=0xc7d1d1,red=0xae3925
    const signs=near?vendorSigns():green
    const makeSign=(x,y,z,w,h,yaw,u,v,a,b)=>{
       const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
       for(let j=0;j<4;j++)uv.setXY(j,(u+a*uv.getX(j))/512,1-(v+b*(1-uv.getY(j)))/512)
       k.add(g,signs,pt(x,y,z,yaw))
    }
    function cartBody(){
       box(0,.612,0,2.033,.727,.875,steel)
       box(0,.278,0,2.056,.096,.891,tire)
       box(0,.966,0,2.08,.094,.92,bright)
       box(0,.854,0,2.046,.051,.9,red)
       for(let s of sides)for(let t of sides){
          const x=s*.827,z=t*.414
          rod(x,.191,z-.057,x,.191,z+.057,.189,tire,near?16:8)
          box(x,.286,z,.124,.18,.117,iron)
          if(!near)continue
          rod(x,.191,z+t*.055,x,.191,z+t*.064,.128,steel,12)
          rod(x,.191,z+t*.063,x,.191,z+t*.081,.05,0x41474c,10)
          for(let i=0;i<5;i++){
            const a=i*TAU*.2,u=x+.085*sin(a),v=.191+.085*cos(a)
            rod(u,v,z+t*.062,u,v,z+t*.071,.014,tire,5)
          }
          rod(s*.983,.245,t*.414,s*.983,.941,t*.414,.045,bright,8)
       }
       if(!near)return
       makeSign(0,.619,-.453,1.67,.334,PI,4,284,504,96)
       for(let s of sides){
          makeSign(s*1.023,.61,0,.602,.471,s*PI/2,3,76,247,200)
          box(.291,.991,s*.195,1.019,.059,.341,0x656c6d)
          rod(.103,1.038,s*.191,.27,1.038,s*.191,.013,tire,6)
          for(let x of [.103,.27])box(x,1.024,s*.191,.022,.031,.021,tire)
       }
       // Insulated cream cooler, glass-fronted rack, canned drinks
       // on two shelves and the lemonade pitcher on top.
       box(-.637,1.293,-.088,.72,.596,.61,0x37413c)
       for(let j=0;j<3;j++)box(-.637,1.036+j*.292,-.095,.767,.044,.672,steel)
       for(let s of sides)box(-.637+s*.362,1.32,-.104,.03,.607,.648,bright)
       makeSign(-.637,1.32,.223,.644,.506,0,258,77,249,198)
       for(let j=0;j<2;j++)for(let i=0;i<7;i++){
         const x=-.927+i*.096,y=1.058+j*.292
         const color=[0x365879,0xe3ae42,0x26935e,0xcd4031,0xd47632,0x98b8c4,0x598c91][(i+3*j)%7]
         rod(x,y,-.422,x,y+.198,-.422,.043,color,7)
         rod(x,y+.1,-.422,x,y+.122,-.422,.045,cream,7)
         rod(x,y+.196,-.422,x,y+.228,-.422,.023,bright,7)
       }
       group(-.579,1.639,-.111,0,()=>{
          lathe(0xdda432,[[.124,-.028],[.157,.024],[.174,.127],[.174,.291],[.159,.321]],16)
          lathe(0xcecebe,[[.146,.288],[.18,.302],[.18,.337],[.148,.339],[.062,.356],[0,.357]],16)
          orb(0,.38,0,.035,.042,.035,tire)
          rod(0,.124,-.149,0,.124,-.212,.034,steel,9)
          rod(0,.081,-.217,0,.182,-.217,.022,red,8)
       })
       box(-.597,1.649,-.281,.069,.139,.062,tire)
       box(.76,1.213,-.418,.442,.365,.037,red)
       makeSign(.76,1.213,-.443,.438,.348,PI,259,77,248,198)
       for(let i=0;i<2;i++)group(.37+i*.096,1.014,-.19,0,()=>{
          lathe(cream,[[.031,0],[.044,.238],[.044,.253],[.039,.253],[.039,.179]],9)
          for(let j=0;j<3;j++)lathe(red,[[.043,.169+j*.022],[.044,.176+j*.022]],9)
       })
       box(-.586,.659,.445,.788,.301,.036,0x525457)
       for(let j=0;j<6;j++)box(-.58,.539+j*.047,.47,.735,.014,.023,tire)
       for(let z of [-.262,.248])rod(1.024,.871,z,1.194,.979,z,.018,bright,7)
       rod(1.191,.979,-.264,1.191,.979,.251,.025,tire,9)
    }
    function canopy(sign){
       // Paired eight-rib parasols. Corded edges turn down into a
       // curved valance, gathered between alternate panels.
       const h=sign>0?2.693:2.503,R=.873,x=sign*.844,z=sign*.117
       rod(x,.971,z,x,h+.068,z,.024,steel,7)
       const N=near?4:1
       for(let k=0;k<8;k++){
          const a=(k+.1)*PI/4,b=a+PI/4
          function point(r,t,v=0){
             const sag=sin(t*PI),d=R*r*(1-.012*sag-.016*v*sag)
             return [x+d*((1-t)*sin(a)+t*sin(b)),
                 h-r*(.089+.293*r+.039*sag)-v*(.131+.038*sag),
                 z+d*((1-t)*cos(a)+t*cos(b))]
          }
           function fabric(valance,lining=false){
             const p=[],uv=[],idx=[]
             const rows=valance?[0,1]:near?[.007,.313,.652,.946,1]:[.009,.612,1]
             for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
                const t=i/N,r=rows[j],m=p.length/3
                 const v=valance?point(1,t,r):point(r,t)
                 if(lining){
                   v[0]=x+(v[0]-x)*.989;v[1]+=.003;v[2]=z+(v[2]-z)*.989
                 }
                 p.push(...v)
                 if(valance&&!lining)uv.push(((k%2)*256+3+t*250)/512,1-(2+r*65)/512)
                else uv.push((260+k%2*128+t*120)/512,1-(386+r*124)/512)
                if(i&&j)idx.push(m-N-2,m-1,m,m-N-2,m,m-N-1)
             }
             mesh(near?signs:k%2?cream:green,p,uv,idx)
          }
          fabric(false)
          if(!near)continue
           fabric(true)
           // Unprinted lining behind the folded hem, visible under the canopy.
           fabric(true,true)
          rod(x,h-.485,z,...point(.64,0),.008,bright,4)
          rod(...point(.64,0),...point(1,0),.01,steel,4)
          rod(...point(1,0),...point(1,0,1),.007,cream,4)
       }
       if(near){
          rod(x,h-.51,z,x,h-.431,z,.044,tire,8)
          rod(x,h-.019,z,x,h+.025,z,.071,cream,8)
       }
    }
    for(const fn of [cartBody,()=>canopy(-1),()=>canopy(1)]){
       phases(function refreshment(){group(7.32,H+.002,66.19,0,fn)})
    }
  }
  // The small-wheel bicycle at the curb is a parked prop. Use the
  // existing vertex-colour batch and keep all four crossing routes clear.
  function foldingBicycle(){
    if(!near)return
    const enamel=0x992716,dark=0x201f1e,steel=0x9a9488,spoke=0x636563
    const leather=0x874420,ochre=0xba7932
    const n=fine?26:18
    const tyre=new T.TorusGeometry(.209,.0177,fine?6:4,n)
    const rim=new T.TorusGeometry(.19,.008,4,n)
    const guard=new T.TorusGeometry(.236,.01,4,11,2.738)
    group(-7.998,H+.002,67.758,.032,()=>{
      for(let x of [-.493,.493]){
        k.add(tyre,dark,pt(x,.227,0))
        k.add(rim,steel,pt(x,.227,0))
        const fender=x<0?.576:-.203
        k.add(guard,steel,pt(x,.227,0,0,0,fender))
        if(fine)for(let s of sides){
          const a=fender+(x<0?2.561:.158)
          rod(x,.227,s*.036,x+.236*cos(a),.227+.236*sin(a),s*.006,.0037,steel,4)
        }
        rod(x,.227,-.057,x,.227,.057,.021,spoke,7)
        for(let j=0;j<(fine?18:10);j++){
          const a=TAU*j/(fine?18:10)
          // Narrow taper, turned toward the outer side of the hub.
          const h=j%2?.022:-.022
          rod(x,.227,h,x+.19*cos(a),.227+.19*sin(a),0,.0014,spoke,3)
          if(fine&&j%9===4)box(x+.143*cos(a),.227+.143*sin(a),0,.041,.014,.014,ochre,0,0,a)
        }
        for(let s of sides){
          const z=s*.039
          rod(x,.227,z,x*.726,.478,z*.42,.014,enamel,5)
          if(x>0)rod(x,.227,z,-.023,.287,z,.012,enamel,5)
        }
      }
      // Hinged centre tube, polished steerer and two brake cables.
      rod(-.403,.504,0,-.207,.396,0,.031,enamel,7)
      rod(-.207,.396,0,.149,.347,0,.032,enamel,7)
      rod(.149,.347,0,.362,.476,0,.019,enamel,6)
      rod(.172,.377,-.042,.172,.377,.042,.046,dark,6)
      rod(-.074,.386,0,-.009,.275,0,.022,enamel,5)
      rod(-.374,.464,0,-.325,.621,0,.024,enamel,6)
      rod(-.325,.621,0,-.373,.965,0,.015,steel,6)
      rod(-.325,.602,-.027,-.325,.602,.027,.029,dark,6)
      for(let s of sides){
        const z=.246*s
        rod(-.373,.965,0,-.389,1.027,z*.67,.013,steel,5)
        rod(-.389,1.027,z*.67,-.336,1.031,z,.018,leather,5)
        rod(-.336,1.031,z,-.33,1.031,z*1.038,.018,iron,5)
        rod(-.392,1.006,z*.629,-.394,.979,z*.854,.008,steel,4)
        if(fine)stroke([[-.392,.996,z*.676,.004],[-.456,.839,z*.69,.004],[-.472,.682,z*.367,.004],
           [-.391,.541,.014*s,.004]],4,1,[0,0,1],dark)
      }
      // Crank, pedals, chain and prop stand.
      k.add(new T.TorusGeometry(.079,.011,4,14),steel,pt(-.009,.275,-.067))
      rod(-.009,.275,-.099,-.009,.275,.099,.015,spoke,6)
      for(let j=0;j<5;j++){
        const a=j*1.256637
        rod(-.009,.275,-.067,-.009+.076*cos(a),.275+.076*sin(a),-.067,.007,spoke,4)
      }
      for(let s of sides){
        rod(-.009,.275,.078*s,.059*s,.275+s*.106,.083*s,.011,spoke,5)
        box(.059*s,.275+s*.106,.117*s,.069,.024,.088,dark)
        rod(-.009,.275+s*.078,-.066,.493,.227+s*.026,-.05,.005,dark,4)
      }
      rod(.296,.254,.01,.339,.012,-.143,.009,spoke,5)
      box(.339,.009,-.143,.042,.016,.031,dark)
      // Telescoping seat post and buckled bag just behind the saddle.
      rod(.149,.347,0,.271,.893,0,.018,steel,6)
      rod(.181,.486,-.031,.181,.486,.031,.021,dark,6)
      orb(.248,.902,0,.156,.036,.087,leather)
      if(!fine)return
      for(let s of sides)rod(.364,.883,s*.036,.434,.742,s*.079,.012,leather,4)
      box(.435,.731,0,.172,.226,.245,0x394738,0,0,-.136)
      box(.466,.792,0,.157,.143,.263,0x665338,0,0,-.173)
      for(let s of sides){
        box(.529,.775,s*.062,.018,.179,.027,leather,0,0,-.158)
        box(.547,.761,s*.062,.021,.035,.042,ochre,0,0,-.158)
      }
      // An orange tag on the elastic gives the bag a visible rear face.
      box(.417,.774,-.138,.027,.146,.014,ochre,0,0,-.133)
      box(.407,.801,-.143,.041,.029,.016,leather,0,0,-.133)
      // Continuously threaded chain around the nearest iron curb post.
      stroke([[-.057,.384,-.044,.012],[-.104,.314,.061,.011],[-.088,.265,.466,.012],
        [-.008,.281,.531,.012],[.11,.314,.463,.012],[.097,.431,.028,.011],
        [.039,.458,-.043,.011],[-.057,.384,-.044,.012]],5,1,[1,0,0],iron)
      box(.011,.423,-.051,.085,.049,.045,0x45544c,0,0,.406)
    })
  }
  // Four tapered slatted baskets beside the return. The fluted
  // panels and bag rims read as separate bins from the crossing.
  function baskets(){
     const colors=[0x4b8c31,0x777a78,0x343b39,0x353832]
     for(let i=0;i<colors.length;i++){
       const tone=colors[i],slot=i===0?0x296127:i===1?0x5c6264:0x222622
       const n=near?(fine?18:12):8
       group(10.108+.587*i,H+.002,67.666,.174*i,()=>{
         if(!near){
           lathe(tone,[[.194,0],[.262,.926],[0,.926]],n)
           return
         }
         const profile=[[.202,.014],[.214,.051],[.217,.187],[.261,.864],[.266,.911]]
         lathe(slot,profile,n)
         lathe(0x232423,[[.205,-.007],[.214,.022],[.208,.043]],n)
         for(let j=0;j<n;j++){
           const a=TAU*j/n
           const points=fine?4:3
           const blade=shapeBuffer(points*2,(points-1)*6)
           const pos=blade.attributes.position,uv=blade.attributes.uv
           for(let h=0;h<points;h++){
             const y=h===0?.057:h===1?.192:h===points-1?.857:.725
             const r=(y<.193?.222:.222+(y-.192)*.0645)
             for(let side=0;side<2;side++){
               const b=a+(side-.5)*.837*TAU/n,k=h*2+side
               pos.setXYZ(k,r*sin(b),y,r*cos(b));uv.setXY(k,side,y)
             }
             if(h){
               const o=h*2
               blade.index.array.set([o-2,o-1,o,o,o-1,o+1],(h-1)*6)
             }
           }
           submit(blade,tone)
         }
         lathe(tone,[[.265,.835],[.277,.854],[.276,.899],[.265,.912],[.243,.913]],n)
         lathe(0x1d201e,[[.268,.901],[.267,.921],[.251,.94],[.226,.939],[.214,.901],[.207,.796],[0,.771]],n)
         for(let j=0;j<3;j++){
           const a=TAU*j/3+.563
           box(.269*sin(a),.804,.269*cos(a),.083,.039,.005,0xc9c7b5,a)
           box(.272*sin(a),.805,.272*cos(a),.062,.013,.002,0x58604e,a)
         }
       })
     }
  }
  // Lock a full-size road bike to the second crossing post. Its
  // wheelbase, narrow dropped bars and long fork differ from the
  // folding bicycle on the other side of the refreshment stall.
  function roadBicycle(){
     if(!near)return
     const yellow=0xd4a322,dark=0x23221f,steel=0xaea798,rubber=0x302f2a
     const n=fine?24:18,tyre=new T.TorusGeometry(.329,.0157,4,n)
     const rim=new T.TorusGeometry(.313,.006,3,n)
     group(4.288,H+.002,67.63,-.041,()=>{
        for(let s of sides){
          const x=s*.521
          k.add(tyre,dark,pt(x,.345,0))
          k.add(rim,steel,pt(x,.345,0))
          rod(x,.345,-.046,x,.345,.046,.017,dark,6)
          const count=fine?20:10
          for(let j=0;j<count;j++){
             const a=TAU*j/count
             rod(x,.345,j%2?.018:-.018,x+.312*cos(a),.345+.312*sin(a),0,.00125,0x827f76,3)
          }
          rod(-.521,.345,.037*s,-.141,.731,.016*s,.009,dark,5)
          rod(-.521,.345,.038*s,-.068,.282,.026*s,.01,yellow,5)
          rod(.521,.345,.031*s,.358,.657,.014*s,.013,yellow,5)
          rod(.358,.657,.014*s,.356,.702,0,.017,dark,5)
          rod(-.094,.297,.037*s,-.169,.929,.074*s,.0021,rubber,3)
        }
        rod(-.161,.906,0,-.068,.284,0,.019,steel,7)
        rod(-.142,.771,0,-.068,.284,0,.022,yellow,7)
        rod(-.141,.739,0,.331,.791,0,.017,yellow,7)
        rod(-.068,.284,0,.356,.679,0,.022,yellow,7)
        rod(.355,.655,0,.318,.853,0,.022,dark,7)
        rod(.318,.846,0,.431,.879,0,.013,steel,6)
        rod(.431,.879,-.187,.431,.879,.187,.014,steel,6)
        for(let s of sides){
          stroke([[.431,.879,.171*s,.016],[.493,.866,.191*s,.016],[.503,.806,.197*s,.016],
             [.462,.772,.202*s,.016],[.382,.789,.204*s,.016]],5,1,[0,0,1],rubber)
          stroke([[.498,.864,.18*s,.004],[.501,.814,.104*s,.004],[.393,.681,.034*s,.004]],3,1,[0,1,0],dark)
          rod(.471,.821,.196*s,.455,.785,.196*s,.006,steel,4)
          orb(-.196,.913,.05*s,.079,.023,.044,dark)
        }
        orb(-.128,.903,0,.106,.018,.043,rubber)
        rod(-.068,.284,-.051,-.068,.284,.064,.062,steel,8)
        rod(-.521,.345,.042,-.521,.345,.054,.036,steel,7)
        for(let s of sides){
          rod(-.521,.345+.03*s,.056,-.068,.284+.059*s,.056,.006,dark,4)
          rod(-.068,.284,.066*s,-.068+.103*s,.284+.087*s,.069*s,.012,dark,4)
          box(-.068+.103*s,.284+.087*s,.102*s,.056,.015,.079,dark)
        }
        stroke([[-.196,.435,.033,.01],[-.09,.416,-.028,.01],[.077,.352,.062,.01],
           [.097,.356,.56,.01],[0,.376,.653,.01],[-.087,.392,.561,.01],[-.196,.435,.033,.01]],4,1,[0,1,0],0x464546)
     })
  }
  function carriageLight(s){
    // The curved arms above the return walls project into Terrace
    // Drive, beyond the row of signal heads. No extra point lights.
    const paint=0x28312c
    group(8.67*s,H+.015,(REAR-.591),s*.249,()=>{
      if(!near){
        rod(0,0,0,0,7.855,0,.081,paint,6)
        rod(0,7.681,0,0,7.867,-1.37,.04,paint,5)
        rod(0,7.867,-1.37,0,7.291,-2.691,.04,paint,5)
        box(0,7.279,-2.689,.341,.151,.645,iron)
        return
      }
      lathe(paint,[[.212,-.006],[.213,.052],[.187,.091],[.172,.411],
        [.155,.447],[.113,.461],[.11,1.504],[.093,1.582],[.071,7.872],[0,7.937]],9)
      stroke([[0,7.617,0,.036],[0,7.782,-.351,.035],[0,7.889,-.772,.034],
        [0,7.898,-1.159,.032],[0,7.784,-1.555,.031],
        [0,7.384,-2.321,.03],[0,7.329,-2.539,.031]],6,1,[1,0,0],paint)
      stroke([[0,6.973,0,.022],[0,7.263,-.402,.023],[0,7.62,-1.087,.021],[0,7.848,-1.363,.02]],5,1,[1,0,0],paint)
      for(let t of [6.92,7.606])lathe(iron,[[.083,t],[.088,t+.068]],8)
      orb(0,7.318,-2.721,.19,.106,.382,paint)
      orb(0,7.243,-2.777,.149,.083,.261,0xe2dcbe)
      box(0,7.433,-2.899,.081,.078,.093,iron)
    })
  }
  function signal(s){
     // A pair of signals sits at diagonal corners. The sign facing
     // the footpath is perpendicular to the three driver lenses.
     const pole=0x273632,paint=0xd6962c,lens=0x20241e
     const x=s*22.202,z=s>0?79.548:68.205
     group(x,H+(s>0?.015:.126),z,0,()=>{
        if(!near){
           rod(0,0,0,0,4.32,0,.072,pole,6)
           box(0,3.72,0,.285,.932,.291,paint)
           return
        }
        lathe(pole,[[.24,-.015],[.235,.114],[.202,.151],[.187,.524],[.176,.538],
           [.118,.554],[.099,.604],[.097,2.06],[.076,2.137],[.069,4.434],[0,4.446]],10)
        for(let h of [.156,2.292,2.944,3.197,4.245])lathe(0x363e34,[[.11,h],[.111,h+.045]],9)
        group(0,0,0,s*PI/2,()=>{
           box(0,3.764,.166,.316,.964,.246,paint)
           box(0,3.764,.307,.287,.908,.041,0x242723)
           for(let i=0;i<3;i++){
              const y=3.471+i*.294
              rod(0,y,.327,0,y,.36,.127,lens,12)
              rod(0,y,.359,0,y,.372,.101,i===2?0xe35128:i?0x693917:0x184239,14)
              const arc=[]
              for(let j=0;j<=9;j++){
                 const t=(j/9-.5)*PI
                 arc.push([[.134*sin(t),y+.134*cos(t),.335],[.134*sin(t),y+.134*cos(t),.538]])
              }
              strip(paint,arc)
              strip(iron,arc.map(([a,b])=>[[a[0],a[1]-.007,a[2]],[b[0],b[1]-.007,b[2]]]),-1)
           }
        })
        group(0,0,0,s>0?PI:0,()=>{
           for(let y of [2.27,2.91])rod(.025,y,0,.563,y,0,.036,paint,7)
           box(.417,2.576,0,.506,.542,.262,paint)
           box(.417,2.576,.144,.444,.484,.037,0x262327)
           box(.417,2.821,.172,.484,.034,.288,paint)
           // The stop hand is drawn individually from small lamps.
           const mask=['001010100','101010101','101010101','101010101','111111111',
             '111111111','11111111101','11111111111','01111111110','01111111100','00111111000']
           const p=[],uv=[],idx=[]
           for(let i=0;i<mask.length;i++)for(let j=0;j<mask[i].length;j++)if(mask[i][j]==='1'){
              const k=p.length/3,a=.417+s*.026*(j-4.7),b=2.745-.031*i
              p.push(a-.009,b-.012,.167,a+.009,b-.012,.167,a+.009,b+.012,.167,a-.009,b+.012,.167)
              uv.push(0,0,1,0,1,1,0,1);idx.push(k,k+1,k+2,k,k+2,k+3)
           }
           mesh(0xf7862d,p,uv,idx)
        })
     })
  }
  function windfall(){
    // A few curls of dry leaves caught against the stone. Bank the
    // scatter in pockets and taper it away from the outer crossings.
    if(!near)return
    const r=k.rng(89273)
    for(let tint of [0x634932,0x947245,0xae864e,0xb7925d,0x947040]){
      const p=[],uv=[],idx=[]
      for(let i=0;i<(fine?44:20);i++){
        const x=(r()<.6?-1:1)*(5.19+r()*12.3)
        const h=H+.007+r()*.006
        const z=67.928-r()**2*(.081+.206*abs(cos(x*.89)))
        const a=6.283*r(),c=cos(a),s=sin(a),w=.013+.015*r(),L=.042+.039*r()
        const t=p.length/3
        p.push(x-.5*L*c,h,z-.5*L*s,x+s*w,h-.003,z-c*w,
          x+.5*L*c,h+.01*r(),z+.5*L*s,x-s*w,h+.003,z+c*w,
          x+.042*L*c,h+.008,z+.042*L*s)
        uv.push(0,.5,.55,0,1,.5,.55,1,.55,.5)
        idx.push(t,t+4,t+1,t+1,t+4,t+2,t+2,t+4,t+3,t+3,t+4,t)
      }
      mesh(tint,p,uv,idx)
    }
  }
  function carriageCurb(s){
     // The centre and both stair axes stay flush for crossing. The
     // other stones return to the running surface between bollards.
     function course(a,b,y,z=68.206,d=.444,h=.104){
       const n=Math.ceil((b-a)/1.472)
       for(let i=0;i<n;i++){
          const x=a+(b-a)*(i+.5)/n
          box(s*x,H+y-h*.5,z,(b-a)/n-.009,h,d,granite)
       }
     }
     course(.002,5.05,.032)
     course(5.05,9.76,.139)
     course(9.76,12.73,.221)
     course(12.73,22.94,.126)
     course(.002,22.986,.071,79.166,.382,.132)
     // Recessed paired curb markers keep the carriage stop separate
     // from the free pedestrian routes through the middle.
     for(let x of [10.536,11.997]){
        box(s*x,H+.253,68.212,.34,.096,.322,iron)
        orb(s*x,H+.296,68.212,.161,.112,.159,0x42423c)
     }
     for(let x of curbPosts){
        if(s<0&&x===22.202)continue
        const y=curbLevel(x)
        group(s*x,H+y,68.205,0,()=>{
           if(!near){rod(0,0,0,0,.811,0,.079,iron,6);return}
           lathe(0x222520,[[.117,-.013],[.114,.121],[.084,.133],[.064,.153],[.056,.754],
               [.062,.763],[.054,.804],[.023,.828],[0,.831]],8)
           lathe(0x545249,[[.086,.121],[.078,.132],[.076,.142]],8)
        })
     }
  }
  function approachWing(s){
     // The terraces and the lower arcade through them are separate
     // surfaces. Continue the top road only, bending its kerbs on to
     // the mapped edges of both winding paths. Denser samples near
     // the ends follow the triangular ground rather than cutting it.
     const u0=near?[23.03,24,25,26,26.81,30,34,38,42,45,47,49,50,51,52,53,54,54.5,55,55.5,56]:
       far?[23.03,39,49,56]:[23.03,26.81,34,42,47,50,53,55,56]
     const n=u0.length-1
     const paving=near?bankMaterial(k,true):0x665f55
     for(let side=-1;side<=1;side++){
        const road=side===0,d=near?(road?15:7):far?1:road?6:2
        const g=shapeBuffer((n+1)*(d+1),6*n*d)
        const {position,uv}=g.attributes,idx=g.index.array
        let at=0
        for(let i=0;i<=n;i++){
           const u=u0[i],north=driveNorth(u,s),south=driveSouth(u,s)
           const start=side<0?66.67:road?north:south
           const end=side>0?rearEdge:road?south:north
           const curb=road?0:driveCurb(u)
           for(let j=0;j<=d;j++){
              const f=j/d,v=start+(end-start)*f,k=i*(d+1)+j
              position.setXYZ(k,s*u,driveSurface(u,v,s)+curb,v)
              if(road)uv.setXY(k,s*u,-68.445-10.53*f)
              else uv.setXY(k,side<0?v-north:south-v,u)
              if(i&&j){
                 const a=s>0?k-d-1:k-1,b=s>0?k-1:k-d-1
                 idx[at++]=k-d-2;idx[at++]=a;idx[at++]=b
                 idx[at++]=b;idx[at++]=a;idx[at++]=k
              }
           }
        }
        submit(g,road?(near?apron:0x655e54):paving)
        if(!side)continue
        const curb=[],back=[]
        for(const u of u0){
           const x=s*u,v=side<0?driveNorth(u,s):driveSouth(u,s)
           const y=driveSurface(u,v,s),rise=driveCurb(u)
           const z=side<0?66.67:rearEdge,h=driveSurface(u,z,s)+rise
           curb.push([[x,y-.037,v],[x,y+rise,v]])
           back.push([[x,h-.268,z],[x,h,z]])
        }
        strip(granite,curb,s*side,7.6)
        strip(ashlar,back,-s*side,7.6)
     }
  }
  function drive(){
     // Across the arcade and away toward the lakeside carriage drive.
     const road=0x655e54
     if(near){
       // Share the top material with the plaza. Asphalt joints, paint
       // and curb shadow remain registered with the sloping approaches.
       const path=[[-23.03,H+.02],[23.03,H+.02]]
       const p=[],uv=[],idx=[]
       for(let i=0;i<path.length;i++){
          const [x,y]=path[i],j=i*2
          for(let z of [68.445,78.975]){p.push(x,y,z);uv.push(x,-z)}
          if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
       }
       mesh(apron,p,uv,idx)
       shape(apron,[[-23.03,78.975],[23.03,78.975],[23.03,REAR-.065],[-23.03,REAR-.065]],H+.015)
     }else{
       box(0,H-.056,73.71,46.06,.152,10.53,road)
       box(0,H-.047,80.756,46.06,.129,3.562,brick)
     }
     // Retain the same order for the ashlar at the curb returns and
     // the ashlar on the newels in staged and immediate construction.
     for(let s of sides)phases(function terraceApproach(){approachWing(s)},function newels(){
       // The two avenues beside the Mall run through actual breaks
       // in the parapet, level with the raised sidewalk on both sides.
       rail(s*10.285,REAR+.021,H,9.138)
       rail(s*22.126,REAR+.021,H,1.91)
       finial(s*14.86,REAR,H,1.09)
       finial(s*21.176,REAR,H,1.09)
       finial(s*22.924,REAR,H)
       finial(s*23.081,66.71,H)
     })
     phases(function centralRail(){rail(0,REAR,H,11.45)},
       kiosk,()=>carriageCurb(-1),()=>carriageCurb(1),()=>signal(-1),()=>signal(1),
       function lamps(){carriageLight(-1);carriageLight(1)},foldingBicycle,roadBicycle,baskets,windfall)
  }
  function boatLanding(){
    if(far)return
    let oak=0x6f4a34
    if(near){
       if(!k.shared.btLanding){
         // Mortised members are oiled brown wood. Use the bridge
         // grain at timber scale, with an independent weathered finish.
         const m=boards.clone()
         m.name='Bow Bridge · varnished oak'
         m.roughness=.61
         m.customProgramCacheKey=()=>'BowLanding2'
         m.onBeforeCompile=shader=>{
           shader.vertexShader='varying vec3 btWood;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
             #include <uv_vertex>
             btWood=vec3(position.x+1074.057,position.y-17.3,position.z+6315.582);
           `)
           shader.fragmentShader='varying vec3 btWood;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
              vec2 u=mat2(.9631,.2691,-.2691,.9631)*btWood.xz;
              vec2 q=vec2(.66*u.x+.82*u.y+.231*btWood.y,btWood.y*.48+.022*u.y);
              float v=texture2D(map,q*.361).r;
              float fine=texture2D(map,q.yx*vec2(.373,.682)).g;
              float wash=clamp(.346+.83*btWood.y+.58*(fine-.157),.02,.98);
              vec3 paint=mix(vec3(.067,.031,.014),vec3(.198,.096,.045),wash);
              diffuseColor.rgb=paint*(.628+1.18*v+.514*fine);
           `)
         }
         k.shared.btLanding=m
       }
       oak=k.shared.btLanding
    }
    group(landingX,0,landingZ,landingAngle,()=>{
       const floor=.042,ebony=0x392b23,edge=0xa8845f
       box(0,floor-.167,.458,5.166,.334,3.424,granite)
       box(0,floor-.012,-1.343,1.644,.052,.251,granite)
       for(let s of sides){
          const x=s*2.477
          box(x,floor-.452,.484,.198,.661,3.165,ebony)
          if(!near){
            box(s*2.47,floor+.561,.52,.174,1.052,3.11,oak)
            for(let v of [-.928,1.969])box(s*1.65,floor+.56,v,1.725,1.05,.184,oak)
          }
       }
       if(!near)return
       // Carved square balusters taper into a raised cap and stepped foot.
       // Flat normals keep the arris crisp along each turned profile.
       function square(x,z,rings,mat){
          const points=[],uv=[],ix=[]
          const pairs=[[1,1],[1,-1],[-1,-1],[-1,1]]
          for(let j=0;j<4;j++){
             const [a,b]=pairs[j],[u,v]=pairs[(j+1)%4]
             for(let i=0;i<rings.length;i++){
                const [y,r]=rings[i],idx=points.length/3
                points.push(x+r*a,floor+y,z+r*b,x+r*u,floor+y,z+r*v)
                uv.push(0,y,1,y)
                if(i)ix.push(idx-2,idx-1,idx,idx,idx-1,idx+1)
             }
          }
          mesh(mat,points,uv,ix)
       }
       function post(x,z){
         square(x,z,[[.015,.159],[.132,.159],[.143,.14],[.154,.14],[.178,.118],
           [.849,.118],[.859,.101],[.991,.101],[1.012,.116],[1.182,.116],
           [1.217,.152],[1.249,.152],[1.292,.124],[1.294,.078],
           [1.343,.071],[1.369,.042],[1.37,.001]],oak)
         box(x,floor+.147,z,.284,.011,.284,ebony)
         box(x,floor+.979,z,.215,.016,.213,edge)
         box(x,floor+1.202,z,.319,.033,.318,oak)
       }
       function rail(x,v,d,a,n){
         group(x,0,v,a,()=>{
            box(0,floor+.213,0,d,.132,.147,oak)
            box(0,floor+.286,0,d,.014,.137,edge)
            box(0,floor+.967,0,d,.119,.151,oak)
            box(0,floor+1.031,0,d,.016,.176,ebony)
            box(0,floor+1.064,0,d,.057,.193,oak)
            rod(-d/2,floor+1.089,0,d/2,floor+1.089,0,.079,oak,9)
            for(let j=0;j<n;j++){
              const a=d*((j+1)/(n+1)-.5)
              square(a,0,[[.273,.062],[.359,.062],[.383,.039],[.827,.039],[.851,.063],[.933,.063]],oak)
              box(a,floor+.361,0,.129,.019,.129,oak)
              box(a,floor+.852,0,.131,.02,.131,oak)
            }
         })
       }
       // Wood benches face one another. The rendered seat and the
       // occupant use the same location, top height and azimuth.
       function bench(s){
          const x=s*2.127
          for(let t of sides){
            box(x,floor+.266,.524+t*.911,.107,.321,.141,oak)
            box(x,floor+.116,.524+t*.911,.219,.214,.218,oak)
            box(x,floor+.406,.524+t*.911,.461,.093,.123,ebony)
            rod(x-s*.21,floor+.196,.524+t*1.042,x+s*.153,floor+.408,.524+t*1.041,.033,ebony,6)
          }
          for(let i=0;i<5;i++){
            const u=x+s*(i-2)*.097
            box(u,floor+.47,.521,.091,.055,2.521,oak)
            for(let t of sides)box(u,floor+.498,.524+t*.919,.013,.004,.015,edge)
          }
          box(s*2.344,floor+.824,.521,.078,.096,2.547,oak,0,0,-s*.155)
          if(k.frame&&k.parent?.userData){
             const frame=k.frame().elements,z=.512+s*.426,people=k.parent.userData.diners??=[]
             people.push([frame[12]+x*frame[0]+z*frame[8],frame[14]+x*frame[2]+z*frame[10],
               atan2(frame[8],frame[10])-s*PI/2+.173,frame[13]+floor,.498,false,s*.115,true])
          }
       }
       for(let s of sides){
          for(let z of [-.928,1.969]){
             post(s*2.452,z);post(s*.799,z)
             rail(s*1.626,z,1.523,0,3)
          }
          rail(s*2.452,.52,2.75,PI/2,4)
          bench(s)
       }
       // Cast rail and the flush concrete entry slab on the asphalt side.
       for(let z of [-1.47,-.35])rod(.816,floor,z,.816,floor+.804,z,.026,iron,7)
       rod(.816,floor+.804,-1.47,.816,floor+.801,-.35,.027,iron,7)
       for(let s of sides){
         box(0,floor+.003,.469+s*.873,3.688,.003,.008,0x665a4d)
         box(s*2.554,floor-.049,.452,.048,.072,3.343,oak)
       }
    })
  }
  function bowBridge(){
    const paint=near?patina:0xcebfa3,bottom=0x85725e,N=near?60:far?10:20
    const path=Array.from({length:N+1},(_,j)=>(j*2/N-1)*half)
    const arch=soffit
    // Top grain follows the long axis, perpendicular to the crossbeams.
    const deck=[],uv=[],index=[]
    for(let i=0;i<=N;i++){
      const z=path[i],y=bowRise(z)
      deck.push(-2.31,y,z,2.31,y,z);uv.push(0,i/N*9,1,i/N*9)
      if(i){const j=i*2;index.push(j-2,j,j-1,j,j+1,j-1)}
    }
    mesh(near?boards:0x88654e,deck,uv,index)
    strip(0x4e4135,path.map(z=>[[-2.28,bowRise(z)-.174,z],[2.28,bowRise(z)-.174,z]]),1)
    phases(...sides.map(s=>function ironCasts(){
      const rail=near?path.map(z=>max(-21.244,min(21.244,z))):path
      const run=(x1,y1,x2,y2,m)=>strip(m,rail.map(z=>[[x1*s,bowRise(z)+y1,z],[x2*s,bowRise(z)+y2,z]]),s)
      const web=Array.from({length:near?57:far?13:21},(_,i)=>
        archHalf*sin(PI*.5*(i/(near?28:far?6:10)-1)))
      const beam=(x1,h1,x2,h2,m,n=s)=>strip(m,web.map(z=>[
        [s*x1,arch(z)+h1,z],[s*x2,arch(z)+h2,z]]),n)
      // The two cast-iron ribs are deep I-sections, with daylight
      // through the volutes near each of the four springing points.
      beam(2.324,.001,2.324,.152,paint)
      beam(1.977,.001,2.324,.001,0x736356)
      beam(2.324,.152,1.977,.152,paint)
      beam(1.977,.152,1.977,.001,bottom)
      if(!near){
        strip(bottom,web.map(z=>[[s*2.27,arch(z)+.127,z],[s*2.27,bowRise(z)-.03,z]]),s)
      }else{
        beam(2.342,.044,2.342,.08,paint)
        beam(2.293,.152,2.293,.19,paint)
        run(2.291,-.224,2.291,-.116,paint)
        run(1.992,-.224,2.291,-.224,0x867766)
        // Rolled transverse joists and riveted stringers under the
        // oiled plank bed. Darken the recesses between the returns.
        for(const x of [.36,1.164,2.03]){
          strip(0x625948,web.map(z=>[[s*x,bowRise(z)-.334,z],[s*x,bowRise(z)-.161,z]]),s)
          strip(0x40372b,web.map(z=>[[s*(x-.026),bowRise(z)-.334,z],[s*(x-.026),bowRise(z)-.161,z]]),-s)
          strip(0x76664f,web.map(z=>[[s*(x-.086),bowRise(z)-.334,z],[s*(x+.059),bowRise(z)-.334,z]]),s)
        }
        if(s>0)for(let i=-9;i<=9;i++){
          const z=1.422*i,y=bowRise(z)
          box(0,y-.306,z,4.129,.128,.118,0x584431)
        }
        function arabesques(d){
          // Fit each returning spiral to the actual local web depth.
          // The convex ridge catches sun on alternating sides of a curl.
          function curl(z,w,sign){
            const P=[],U=[],J=[],n=fine?33:22
            for(let j=0;j<=n;j++){
              const t=j/n,a=t*2.73*PI,b=1-.86*t
              const u=z+w/2*(1-b*cos(a)),v=.5+sign*.53*b*sin(a)
              const r=.018+.008*b+.012*sin(t*TAU)**4
              const pos=(x,l,h)=>{
                const p=d*(u+l),top=bowRise(p)-.208,bot=arch(p)+.174
                P.push(x*s,bot+(top-bot)*v+h,p);U.push(t,.29+l+h)
              }
              const dy=sign*cos(a),dz=-sin(a)
              pos(2.237,-r*dy,-r*dz);pos(2.291+.013*sin(a),0,0);pos(2.237,r*dy,r*dz)
              if(j){let h=j*3;J.push(h-3,h-2,h,h,h-2,h+1,h+1,h-2,h-1,h+1,h-1,h+2)}
            }
            mesh(paint,P,U,J)
            const l=P.length
            orb(P[l-6],P[l-5],P[l-4],.041,.041,.041,paint)
          }
          const widths=[7.959,8.32,8.75,9.29,9.988,10.88,11.984,13.211]
          for(let j=1;j<widths.length;j++){
            const z=widths[j-1],w=widths[j]-z
            curl(z,w,1);curl(z+w,-w,-1)
            const side=d*z
            rod(s*2.263,arch(side)+.144,side,s*2.263,bowRise(side)-.195,side,.023,paint,6)
          }
          // Broad end shoe over the red masonry. Continue down to
          // the stone footing so the last scroll has a positive seat.
          box(s*2.222,.848,d*13.182,.309,1.864,.168,paint)
          box(s*2.321,-.027,d*13.174,.243,.146,.248,0x9e9078)
          box(s*2.333,.062,d*13.179,.236,.046,.218,paint)
          for(const z of [9.988,10.88,11.984,13.127]){
            const y=arch(z)+.126
            rod(s*2.3,y,d*z,s*2.3,bowRise(z)-.181,d*z,.018,paint,5)
            box(s*2.3,y+.035,d*z,.067,.054,.082,paint)
          }
          for(let j=0;j<=18;j++){
            const v=d*j*.714,y=arch(v)+.119
            rod(s*2.316,y,v,s*2.348,y,v,.022,0xbbaa8b,5)
          }
        }
        phases(...sides.map(d=>()=>arabesques(d)))
      }
      phases(function kickPlates(){
      // Continuous kick plates and projecting mouldings.
      run(2.342,-.15,2.342,.175,paint);run(2.342,.175,2.139,.175,paint)
      run(2.139,.175,2.139,-.02,paint)
      run(2.337,.916,2.337,1.027,paint);run(2.337,1.027,2.13,1.027,paint)
      run(2.13,1.027,2.13,.916,paint)
      run(2.13,.916,2.337,.916,0x746759)
      })
      if(near){
        // A repeating central aperture is backed by two raised oval bands.
        const step=2*half/60,x=s*2.236
        // The slot and both cast beads have fixed topology. Fill the
        // same short buffers for all 116 openings. Only the height and
        // camber differ between panels, including the four lap joints.
        const M=16,collar=[[1,0],[.936,.049],[.804,-.052]],radii=[.279,.306,.333]
        function ribbon(width){
          const g=shapeBuffer((M+1)*width,M*(width-1)*6),I=g.index.array
          let p=0
          for(let j=1;j<=M;j++)for(let i=0;i<width-1;i++){
             const n=j*width+i
             I[p++]=n-width;I[p++]=n-width+1;I[p++]=n
             I[p++]=n;I[p++]=n-width+1;I[p++]=n+1
          }
          return g
        }
        phases(...Array.from({length:N/10},(_,part)=>function ovals(){
          const plate=ribbon(2),trim=ribbon(3)
          const {position:P,uv:U}=plate.attributes,{position:L,uv:E}=trim.attributes
          for(let i=part*10;i<(part+1)*10;i++){
            if(i===0||i===N-1)continue
            const z=path[i]+step*.5
            // Aperture width is 168/384 of the panel pitch. The
            // return under the cutout continues through the plate.
            for(let j=0;j<=M;j++){
              const t=TAU*j/M,c=cos(t),a=sin(t),f=.858+.142*cos(t*4),u=f*c,v=f*a
              const h=z+u*step*84/384,y=bowRise(h)+.5465+v*.771*84/384
              const g=.5/max(abs(c),abs(a))
              for(let k=0;k<2;k++){
                const r=k?u*84/384:c*g,l=k?v*84/384:a*g,w=z+step*r
                P.setXYZ(j*2+k,x,bowRise(w)+.5465+l*.771,w)
                U.setXY(j*2+k,.5+r,.5+l)
              }
              for(let k=0;k<3;k++){
                const r=collar[k][0],dx=collar[k][1]
                L.setXYZ(j*3+k,s*(2.236-dx),y+(r-1)*v*.1686,h+(r-1)*u*.1578)
                E.setXY(j*3+k,.476+.367*u+dx,.42+.416*v)
              }
            }
            submit(plate,lace)
            submit(trim,patina)
            // The half-round rises then falls at the crossings.
            for(let j=0;j<=M;j++){
              const a=TAU*j/M,v=sin(a),u=cos(a),high=.027+.013*sin(2*a)
              for(let k=0;k<3;k++){
                const r=radii[k],b=k===1?high+.017:k===2?.004:.007,h=z+u*r
                L.setXYZ(j*3+k,s*(2.236-b),bowRise(h)+.5465+v*r*1.024,h)
                E.setXY(j*3+k,.372+r*u,.432+r*v)
              }
            }
            submit(trim,patina)
          }
        }),function capRail(){
        for(let j=1;j<=N;j++){
          let z=rail[j],v=rail[j-1]
          rod(x,bowRise(z)+1.024,z,x,bowRise(v)+1.024,v,.086,paint,7)
        }
        run(2.121,.978,2.121,.997,0xb5a689)
        run(2.129,.925,2.129,.947,0x8c785f)
        run(2.142,.884,2.142,.915,paint)
        run(2.143,.176,2.147,.188,0xa1937e)
        for(let i=3;i<N;i+=4){
          const z=path[i],y=bowRise(z),slope=atan2(bowRise(z-.1)-bowRise(z+.1),.2)
          box(2.138*s,y+.116,z,.004,.112,.006,0x807465,0,slope)
          for(let u of sides)rod(2.139*s,y+.129,z+.022*u,2.125*s,y+.129,z+.022*u,.009,gilt,6)
        }
        run(2.13,.165,2.13,.201,paint);run(2.13,.201,2.251,.201,paint)
        run(2.11,.008,2.11,.053,0x938377)
         run(2.113,.041,2.142,.068,paint)
         run(2.063,.008,2.111,.008,0x493421)
         // Leaf fragments collect against the outside of the toe board.
         // Keep their tips above the timber even as the deck rises.
         const debris=k.rng(s>0?3571:3187),leaves=[],grain=[],cuts=[]
         for(let i=0;i<165;i++){
            const u=2.085+.044*debris()-.057*debris(),v=41.5*(debris()-.5)
            const h=bowRise(v)+.015,t=debris()*TAU
            const a=.009+.023*debris(),b=a*.624
            for(let j=0;j<4;j++){
               const f=t+PI*j*.5
               leaves.push(s*(u+b*sin(f)),h+.006*(j%2),v+a*cos(f));grain.push(u,v)
            }
            const o=i*4
            cuts.push(o,o+1,o+2,o+2,o+3,o)
         }
         mesh(0x885632,leaves,grain,cuts)
        run(2.35,-.041,2.35,.013,0x876f56)
        })
      }else for(let j=1;j<N;j++){
        const z=path[j]
        box(s*2.236,bowRise(z)+.55,z,.1,.85,.081,paint)
      }
      phases(function abutments(){
        for(const d of sides){
          const stone=near?wingStone:0x956749,a=d*archHalf,b=d*half
          // Closed stone wing walls follow the new camber. One continuous
          // face keeps the courses running through the decking segments.
          const stations=Array.from({length:9},(_,i)=>a+(b-a)*i/8)
          strip(stone,stations.map(z=>[
            [s*2.404,-.558,z],[s*2.404,bowRise(z)-.24,z]]),s*d)
          if(s<0){
            for(const z of [a,b]){
              const y=bowRise(z)-.244
              strip(stone,[-2.404,2.404].map(x=>[[x,-.558,z],[x,y,z]]),z===a?d:-d)
            }
            for(let i=1;i<stations.length;i++){
              const h=stations[i-1],t=stations[i]
              rampBox(0,min(h,t),max(h,t),bowRise(min(h,t))-.156,bowRise(max(h,t))-.156,4.935,.121,granite)
            }
          }
          const v=d*(archHalf+.305),shoulder=bowRise(v)-.108
          box(s*2.263,shoulder*.5-.161,v,.603,shoulder+.322,.837,stone)
          box(s*2.311,-.265,v,.784,.248,1.03,0x645040)
          box(s*2.302,shoulder-.129,v,.681,.227,.923,granite)
          box(s*2.291,shoulder,v,.619,.067,.891,paint)
          if(near){
             const h=shoulder-.294
             box(s*2.593,h*.5-.039,v,.073,h+.078,.277,0x735642)
             box(s*2.589,h*.5-.112,v,.087,h-.121,.148,0xb08c67)
             for(let i=0;i<3;i++){
               const t=.147+i*.042
               box(s*2.593,h-.059+i*.051,v,.063+i*.014,.052,t*2,0xac805d)
             }
             orb(s*2.648,h-.223,v,.058,.131,.117,0xab7851)
          }
        }
      })
    }))
    // The rail dies into a cast quadrant at the last urn. The crown
    // of the quadrant rolls out to meet the park fence below. Bend
    // each scroll to follow the splayed path through the bank.
    function quadrant(s,d,end){
       const x0=2.236*s,z0=21.233,z1=22.679
       const dx=(end-x0)/(z1-half),w=z1-z0
       const start=bowRise(20.96)+1.014,finish=apronRise(z1)+.119
       const base=t=>bowRise(20.96)+.038+t*(finish-bowRise(20.96)-.038)
       const height=t=>finish+(start-finish)*sqrt(max(0,1-t*t))
       const edge=(t,y,x=0)=>{
          const z=z0+t*w
          return [x0+x*s+dx*max(0,z-half),y,z*d]
       }
       const count=fine?17:12
       const band=(metal,profile,top)=>{
          const p=[],v=[],idx=[]
          for(let j=0;j<=count;j++){
             const a=j*PI/(2*count),t=sin(a),Y=top?height(t):base(t)
             for(let i=0;i<profile.length;i++){
                const [x,b]=profile[i],h=p.length/3,u=h-profile.length
                p.push(...edge(t+(top?.64*b*t:0),Y+b*(top?cos(a):1),x))
                v.push((z0+t*w)*.667,x+Y)
                if(j&&i)idx.push(h-1,u-1,h,h,u-1,u)
             }
          }
          mesh(metal,p,v,idx)
       }
       band(paint,[[-.121,-.059],[-.121,.018],[-.113,.057],[-.077,.083],
           [-.019,.098],[-.005,.092],[.003,.086],[.015,.094],[.037,.092],[.115,.049],[.117,-.042]],true)
       band(0x88765d,[[-.112,-.059],[.114,-.043]],true)
       band(paint,[[-.113,-.154],[-.113,.029],[-.122,.041],[-.121,.071],[-.104,.083],[-.077,.089],[-.061,.099],[.103,.099],[.112,.052],[.112,-.158]],false)
       // Spandrel tendrils have a raised central rib, with daylight
       // between the returning lobes all the way down to the base.
       function cast(n,curve){
          const p=[],uv=[],idx=[]
          for(let j=0;j<=n;j++){
             const [t,y,x,h]=curve(j/n)
             const v=height(t)-base(t),u=base(t)+v*y
             const u0=p.length/3
             p.push(...edge(t+x/w,u+h,-.013),...edge(t,u,-.074),...edge(t-x/w,u-h,-.009))
             uv.push(t,y,t+.02,y+.03,t+.052,y+.061)
             if(j)idx.push(u0-3,u0,u0-2,u0-2,u0,u0+1,u0-2,u0+1,u0-1,u0-1,u0+1,u0+2)
          }
          mesh(paint,p,uv,idx)
       }
       for(let [u,y,a,b,q]of [[.201,.604,.152,.263,-1],[.227,.32,.204,.227,1],[.156,.796,.118,.137,-1],
          [.496,.401,.151,.282,-1],[.438,.668,.146,.192,1],[.69,.623,.109,.214,-1],[.759,.341,.126,.229,1]]){
          cast(fine?23:15,f=>{
             const t=TAU*1.127*f+.333,R=1-.872*f
             const r=.015+.012*R+.021*f**7
             return [u+q*R*a*cos(t),y+R*b*sin(t),q*r*cos(t),r*sin(t)]
          })
       }
       for(let q of sides){
          cast(17,f=>[.029+f*.844,.5+q*(.373-.069*f)*sin(f*7.4+.37),.014,.037-.021*f])
          cast(17,f=>[f*.846,.5+q*(.387-.066*f),.007,.029])
       }
    }
    function plantedUrn(x,z){
      const r=k.rng((z+25)*886+x*171|0)
      // The cast plinth steps out three times before the foot of the
      // urn. Keep each mitred cornice sharp at walking distance.
      const mould=[[-.044,.694],[.123,.694],[.151,.711],[.176,.711],[.215,.635],
        [.953,.635],[.997,.732],[1.047,.732],[1.066,.782],[1.112,.782],
        [1.133,.686],[1.18,.612],[1.207,.612],[1.223,.461],[1.266,.436],[1.266,0]]
      for(let i=0;i<4;i++)group(0,0,0,i*PI/2,()=>{
        const p=[],u=[],idx=[]
        for(let j=1;j<mould.length;j++){
          const [h,a]=mould[j-1],[y,b]=mould[j],q=(j-1)*4
          p.push(-a/2,h,a/2,a/2,h,a/2,-b/2,y,b/2,b/2,y,b/2)
          u.push(-a*.5,h,a*.5,h,-b*.5,y,b*.5,y);idx.push(q,q+1,q+2,q+2,q+1,q+3)
        }
        mesh(paint,p,u,idx)
        if(i%2){
          panel(0,.588,.322,.531,.54,rosette)
          const flower=[],tex=[],faces=[]
          for(let j=0;j<12;j++){
             const a=j*PI/6,l=flower.length/3
             for(const [d,w,r]of [[.043,0,.019],[.111,-.035,.004],[.172,0,.015],
                 [.111,.035,.004],[.116,0,.042]]){
                const x=d*sin(a)+w*cos(a),y=d*cos(a)-w*sin(a)
                flower.push(x,.588+y,.323+r);tex.push(x+.813,y+.419)
             }
             faces.push(l,l+1,l+4,l+1,l+2,l+4,l+2,l+3,l+4,l+3,l,l+4)
          }
          mesh(paint,flower,tex,faces)
          orb(0,.588,.345,.059,.059,.036,paint)
          for(let d of sides){
             box(0,.588+d*.269,.33,.552,.017,.029,paint)
             box(.267*d,.588,.33,.016,.523,.029,paint)
          }
        }
      })
      const N=fine?24:16
      lathe(paint,[[.201,1.24],[.217,1.286],[.217,1.318],[.19,1.329],
        [.17,1.362],[.14,1.377],[.139,1.402],[.11,1.461],[.101,1.574],
        [.158,1.593],[.171,1.624],[.273,1.637],[.278,1.666]],N)
       lathe(0x3a3024,[[.235,1.648],[.355,1.687],[.416,1.757],[.46,1.862],[.459,1.905]],N)
      lathe(paint,[[.448,1.839],[.474,1.854],[.477,1.915],[.462,1.922],
        [.463,1.937],[.497,1.943],[.497,1.971],[.424,1.981]],N)
      // Reeds around the lip, and four broad iron straps with a bead
      // on the ridge. The rivet passes through a fin on the low collar.
      skin(paint,N*2,3,(i,a)=>{
        const d=.482+.006*cos(N*a)
        return [d*sin(a),1.851+i*.031,d*cos(a)]
      })
      for(let i=0;i<4;i++)group(0,0,0,i*PI/2+.127,()=>{
        stroke([[0,1.61,.21,.028,.033],[0,1.646,.322,.024,.058],
          [0,1.695,.414,.022,.069],[0,1.753,.469,.024,.076],
          [0,1.846,.5,.028,.079],[0,1.919,.491,.03,.074],
          [0,1.959,.469,.021,.057],[0,1.961,.422,.016,.044]],fine?7:5,1,[1,0,0],paint,.086)
        orb(0,1.903,.496,.079,.064,.06,paint)
        for(let d of sides){
          orb(.077*d,1.905,.496,.009,.039,.036,0x917c5e)
          orb(.082*d,1.905,.496,.012,.025,.023,paint)
        }
        if(i%2){
          stroke([[0,1.119,.296,.018,.02],[0,1.193,.241,.031,.021],
            [0,1.293,.215,.038,.022],[0,1.366,.162,.031,.021],[0,1.457,.099,.011,.019]],
            5,1,[1,0,0],paint)
          orb(0,1.281,.244,.013,.013,.012,0x695941)
          // The lower brackets splay at the plinth, then bind the
          // neck of each urn. A folded leaf frames the mounting bolt.
          const leaf=[],tex=[],faces=[]
          for(let s of sides)for(let l=0;l<3;l++){
            const k=leaf.length/3
            const dx=[.046,.058,.037][l],dy=[1.273,1.365,1.433][l],dz=[.249,.214,.158][l]
            for(let [u,v,t]of [[.007,-.041,-.017],[dx*.85,-.017,.009],[dx,.011,.006],
                  [dx*.74,.039,-.039],[.006,.009,-.024],[dx*.46,.001,.014]]){
               leaf.push(s*u,dy+v,dz+t);tex.push(u+s,v+dy)
            }
            for(let j=0;j<5;j++)faces.push(k+j,k+(j+1)%5,k+5)
          }
          mesh(paint,leaf,tex,faces)
        }
      })
      lathe(0x253311,[[.429,1.939],[.412,2.033],[.22,2.083],[0,2.126]],16)
      // Curved sprays leave the soil at different angles. A few low
      // stems drape over the bowl and the rest make up a deep crown.
      for(let i=0;i<43;i++){
        const fall=i<7,filler=i>=7&&i<26,kind=(fall||filler?0:2)+(i%2)
        const a=2.399963*i+.384*r(),d=.418+r()*.267,w=.408+r()*.26
        const lean=.176+r()*.217,r0=fall?.347:filler?.18+r()*.09:r()*.285
        const theta=a+(r()-.5)*(fall?.487:2.87),sway=(r()-.5)*.212
        const P=[],U=[],J=[],vine=[],M=fall?6:3
        for(let j=0;j<=M;j++){
          const t=fall?.811*sqrt(j/M)+.189*j/M:j/M
           const radial=fall?r0+.237*sin(t*2.19):r0+t*lean
           const h=fall?1.965+.62*t*(1-t)-d*.628*t*t:filler?1.949+t*.197+.116*sin(PI*t):1.904+(.166+d-lean*.41)*t
          if(fall)vine.push([sin(a)*radial+cos(theta)*sway*t,h,cos(a)*radial-sin(theta)*sway*t,.0059-.003*t])
          for(let side of sides){
            const offset=side*w*.5*(.696+.304*t)+sway*t
            const u=sin(a)*radial+cos(theta)*offset,v=cos(a)*radial-sin(theta)*offset
            P.push(u,h,v)
            U.push((kind%2+(side===1?.994:.006))*.5,1-((kind<2?0:1)+j/M)*.5)
          }
          if(j){const k=2*j;J.push(k-2,k-1,k,k,k-1,k+1)}
        }
        mesh(sprays,P,U,J)
        if(fall)stroke(vine,3,1,[1,.78,.206],0x475a22)
      }
    }
    if(near)phases(...sides.flatMap(s=>urnStations.map(z=>function urn(){
      group(s*2.266,bowRise(z),z,0,()=>plantedUrn(s,z))
    })))
    // The two service paths are different widths and axes. Keep the
    // asphalt, curb and actual walk surface on the same sampled grade.
    phases(...sides.map(s=>function approaches(){
      const data=s<0?bowNorth:bowSouth, rows=[]
      for(let j=0;j<data.length;j++){
        const p=data[j],q=data[j+1]
        rows.push(p)
        if(q&&!far)rows.push(p.map((x,i)=>(x+q[i])*.5))
      }
      strip(near?walkway:0x80786d,rows.map(([z,a,b])=>[
        [a,apronRise(z),z*s],[b,apronRise(z),z*s]]),-s,1.24)
      for(let i=1;i<=2;i++){
        const u=i===1?-1:1
        strip(near?wingStone:0x675747,rows.map(row=>{
          const z=row[0],x=row[i]
          return [[x,-.32,z*s],[x,apronRise(z),z*s]]
        }),s*u,5.737)
        if(!far){
          const finish=rows.filter(v=>v[0]<26.2)
          const curb=(x,y)=>row=>[row[i]+x*u,apronRise(row[0])+y,s*row[0]]
          const panel=(a,b)=>strip(granite,finish.map(row=>[a(row),b(row)]),s*u,4.52)
          panel(curb(.116,-.147),curb(.116,.057))
          panel(curb(.116,.057),curb(-.111,.057))
          panel(curb(-.111,.057),curb(-.111,-.024))
          if(near){
            const r=k.rng(4637*i+793*s)
            for(let c=0;c<9;c++){
              const row=finish[c>>1],x=row[i]+u*(.387+r()*.182)
              const H=.428+r()*.547
              for(let n=0;n<3;n++)k.add(planeGeo,reed,pt(x,H*.5-.088,s*(row[0]+.468*r()),n*1.09+r(),.084+r()*.215).scale(size.set(H*.823,H,1)))
            }
          }
        }
        if(!far)for(let j=0;j<data.length-1;j++){
          const row=data[j],a=row[0],y=apronRise(a),x=row[i]
          if(near&&j===0)continue
          if(j>(near?1:0)){
             const q=data[j-1],b=q[0],h=apronRise(b),v=q[i]
             rod(v,h+.112,b*s,x,y+.112,a*s,.069,0x8d8372,5)
             for(let f of [.17,.919])rod(v,h+f,b*s,x,y+f,a*s,.031,iron,7)
             if(near)for(let c=1;c<5;c++){
               const t=c/5,p=v+(x-v)*t,g=h+(y-h)*t,l=(b+(a-b)*t)*s
               rod(p,g+.17,l,p,g+.91,l,.016,0x35342b,5)
             }
          }
          rod(x,y-.027,a*s,x,y+.941,a*s,.044,iron,7)
          if(near){
            rod(x,y+.01,a*s,x,y+.173,a*s,.069,iron,8)
            rod(x,y+.869,a*s,x,y+.903,a*s,.062,0x35352a,8)
            orb(x,y+.977,a*s,.054,.076,.054,iron)
          }
        }
      }
      // A pair of capped steel bollards at the Ramble entrance.
      if(!far&&s<0)for(let x of [-.578,1.812])group(x,apronRise(22.588),-22.588,0,()=>{
        if(near){
          lathe(0x3e3d34,[[.141,0],[.14,.057],[.094,.067],[.079,.146],[.071,.717],
            [.088,.73],[.088,.748],[.075,.757],[.075,.788],[.068,.809],[.038,.843],[0,.847]],12)
          lathe(0xab9d79,[[.081,.655],[.081,.681]],12)
        }else box(0,.4,0,.144,.8,.144,iron)
      })
      if(near)for(let i of [1,2])phases(function endCasting(){
         quadrant(i===1?-1:1,s,data[1][i])
      })
    }))
    if(!far)phases(boatLanding)
    if(!near)return
    // Sampled limits of the Lake in the bridge frame. The water line
    // wanders between the schist and the taller clumps of rushes.
    const flanks=[
      [[-43,13.23],[-38,15.05],[-30,16.64],[-23,17.35],[-16,16.78],[-10,16.29],[-5,15.51],[-3,15.15]],
      [[3,15.64],[6,15.81],[8,17.33],[10,20.36],[12,26.76]],
      [[-3,-15.11],[-6,-16.55],[-10,-19.32],[-12,-23.38],[-14,-26.67]],
      [[33,-3.9],[29,-7.59],[25,-11.34],[17,-14.1],[11,-15.95],[6,-16.87],[3,-15.93]]
    ]
    function outcrop(x,z,ax,az,amount,length,r){
      const P=[],U=[],J=[],n=fine?8:6,t0=r(),skew=r()*.105-.047
      const scale=Array.from({length:n},()=>.761+r()*.308)
      const across=.238+r()*.163,top=-.121+.124*amount
      const base=atan2(az,ax),c=cos(base),s=sin(base)
      const rise=.058+.105*amount
      for(let j=0;j<3;j++)for(let i=0;i<=n;i++){
         const a=TAU*i/n+t0,jag=scale[i%n]
         const l=(j===0?.84:j===1?1.12:.736)*jag
         const u=length*l*sin(a),v=across*l*cos(a)
         const y=(j===0?-.466:j===1?top-.133:top+rise*.59)+skew*sin(a)
         P.push(x+c*u-s*v,y,z+s*u+c*v)
         U.push(t0+i/n,.072+j*.307+.109*skew)
         if(j&&i){const q=j*(n+1)+i;J.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1)}
      }
      const cap=P.length/3
      P.push(x-.067,top+rise,z+.032);U.push(t0+.5,.916)
      for(let i=0;i<n;i++)J.push(cap-n-1+i,cap-n+i,cap)
      mesh(schist,P,U,J)
    }
    phases(function landingShrubs(){
      if(!window.CityBotanical||!k.parent||!k.frame)return
      // On either side of the abutments on dry turf at Lake grade. Keep
      // each crown clear of the coping, pavement and bollards even at
      // maximum summer spread. A few of the lowest tips hang over water.
      const bed=window.CityBotanical(k,{name:'Bow Bridge banks',seed:179733})
      for(const [x,z,w,h] of [
          // Side planted thickly almost down to the Lake on Cherry Hill.
          [3.41,16.37,1.13,1.22],[4.12,16.86,1.87,2.22],
          [4.07,18.72,1.78,2.07],[4.55,17.72,2.06,2.65],
          [4.92,19.96,2.69,2.42],[6.13,19.09,2.23,2.82],
          [7.24,18.73,1.79,1.34],[7.55,20.69,2.41,2.01],
          [7.08,23.11,2.79,2.85],[5.26,22.19,2.63,2.07],
          [3.83,21.3,1.54,1.15],[3.49,20.31,.98,.71],
          [5.18,16.67,1.45,1.41],[6.33,17.14,1.17,.816],
          // A lower gap over the exposed schist on the Ramble bank.
          [3.88,-17.52,1.64,1.05],[3.85,-18.57,1.51,1.84],
          [4.61,-19.42,2.32,1.48],[5.61,-18.64,2.12,1.92],
          [6.47,-17.57,1.64,1.26],[7.18,-18.65,2.37,2.51],
          [6.47,-20.48,2.82,2.73],[5.41,-21.76,2.31,2.02],
          [4.34,-20.75,1.41,1.12],[6.88,-22.91,2.63,2.37],
          [9.22,-18.38,2.62,2.75],[11.25,-17.76,2.3,2.71],
          // Counter-bank visible on the walk out of the Cherry Hill path.
          [-3.79,16.34,1.32,.86],[-4.48,17.34,2.13,1.62],
          [-5.29,18.95,2.73,2.25],[-4.18,19.8,1.86,1.64],
          [-4.04,-17.32,1.73,1.73],[-5.72,-18.68,2.55,2.6],
          [-4.65,-19.59,2.42,1.52],[-4.36,-21.42,1.85,1.11]
        ])bed.add('laurel',x,-.204,z,w,h)
      bed.flush()
    })
    phases(function rambleSchist(){
      // The broad slanted schist outcrop beside the north abutment has
      // a distinct dark wet skirt. Its crest falls toward the iron shoe.
      const r=k.rng(27473)
      function slab(x,z,w,d,h,twist){
        const n=fine?13:8,P=[],U=[],J=[],shift=r()
        const edge=Array.from({length:n},()=>.885+.173*r())
        const cap=Array.from({length:n},()=>.82+.14*r())
        for(let j=0;j<5;j++)for(let i=0;i<=n;i++){
          const a=i*TAU/n+shift,p=edge[i%n]
          const reach=j<2?1:j===2?.961:j===3?.85:.61
          const u=p*reach*sin(a),v=p*reach*cos(a)
          const y=j===0?-.511:j===1?-.064:j===2?.07:h*(cap[i%n]-(j===3?.334:.008))
          const slope=(.161*u-.251*v)*h
          P.push(x+u*w*cos(twist)-v*d*sin(twist),y+slope,z+u*w*sin(twist)+v*d*cos(twist))
          U.push(shift+2*i/n,.027+[0,.143,.377,.56,.869][j]+slope*.047)
          if(j&&i){
            const q=j*(n+1)+i
            J.push(q-n-2,q-n-1,q-1,q-n-1,q,q-1)
          }
        }
        const top=P.length/3
        P.push(x+.087,h,z-.115);U.push(shift+.984,.966)
        for(let i=0;i<n;i++)J.push(top-n-1+i,top-n+i,top)
        mesh(schist,P,U,J)
      }
      slab(3.89,-16.49,1.09,1.645,.959,.137)
      slab(3.12,-15.34,.463,.544,.285,-.291)
      slab(4.87,-16.57,.718,1.039,.547,-.16)
      slab(3.16,15.91,.54,.862,.394,.498)
      slab(-3.84,15.81,.838,1.128,.449,.343)
      slab(-4.67,-16.91,.957,1.214,.514,-.219)
    })
    phases(...flanks.map((line,idx)=>function lakeBank(){
       const R=k.rng(21923+idx*457),rock=k.rng(9813+idx*559)
       const side=idx<2?1:-1
       let count=0
       for(let j=1;j<line.length;j++){
         const [x,z]=line[j-1],[u,v]=line[j]
         const len=Math.hypot(u-x,v-z),steps=Math.ceil(len/.411)
         for(let i=0;i<steps;i++,count++){
           const t=(i+.375)/steps,a=x+(u-x)*t,b=z+(v-z)*t
           if(withinDock(a,b,.741))continue
           const f=.48+.43*sin(count*.393+idx*67)+R()*.36
           const m=.16+.39*R()
           outcrop(a,b,u-x,v-z,f,.33+m,rock)
           if(f<.19)continue
           for(let n=0;n<7;n++){
             const p=a+(R()-.5)*.534,q=b+side*(.662*R()-.066),y=-.292
             const h=.21+f*(.421+.668*R()),w=.013+.023*R(),dx=.51*(R()-.5),dz=.51*(R()-.5)
             const color=[0x6f772c,0x515d21,0x879340,0x676529,0x94a558,0x7e7338][n%6]
             mesh(color,[p-w,y,q,p+w,y,q,p+w+dx*.23,y+h*.62,q+dz*.27,p-w+dx*.23,y+h*.62,q+dz*.27,p+dx,y+h,q+dz],
               [0,0,1,0,1,.62,0,.62,.5,1],[0,1,2,0,2,3,2,4,3,2,1,0,3,2,0,3,4,2])
           }
           if(f>.537&&count%2===0){
             for(let c=0;c<3;c++){
               const t=c*2.4,x1=a+sin(t)*.18,z1=b+side*(.21+.37*R())+cos(t)*.28
               const h=f*(.28+R()*.613)
               panel(x1,h*.5-.235,z1,h*(.78+R()*.46),h,reed,t+.28*R(),.128+R()*.18)
             }
           }
         }
       }
    }))
  }
  group(b.x,0,b.z,b.ry,()=>{
      if(bow){phases(bowBridge);return}
      if(far){
         plaza();fountain();shoulders()
         box(0,2.94,70.835,46,5.88,23.878,stone)
         box(0,2.94,55.99,2*X,5.88,6.42,shade)
         box(0,6.28,FRONT+.11,2*X+.074,1.12,.587,stone)
         for(let s of sides){
           rampBox(s*17.228,40.63,59.81,F,H,11.61,.74,granite)
           approachWing(s)
         }
         return
      }
      phases(plaza,fountain,arcade,()=>sideFlight(-1),()=>sideFlight(1),stairs,drive,shoulders)
      if(near)phases(sideSeats,...sides.map(s=>function mallGate(){
        principalPost(5.716*s,approach(107.5,s*5.716),107.5,0,1.08,s>0?'rooster':'owl')
      }),plantBanks)
      if(near)for(let s of sides)for(let u of [X,23.08])phases(function urnPier(){terracePier(s*u)})
  })
 }
 window.Landmarks ||= {}
 window.Landmarks.bowBridge={
   // Occasional pauses along the two railings, out of the running lane.
   exteriorGuests:[
     [1.589,-10.272,1.79,'view'],[1.588,-9.378,1.28,'phone'],
     [-1.601,-4.774,-1.27,'coffee'],[-1.548,5.864,-1.747,'view'],
     [1.588,9.291,1.376,'view'],[1.585,10.163,1.808,'view']
   ].map(([x,z,yaw,role])=>({x,z,y:bowRise(z),yaw,role})),
   phased:true,phaseMid:true,waterGLSL,
   lon:-73.9717817551276,lat:40.77576250684869,north:-30.94090543680619,
   bins:[],w:9,depth:46,h:5,nearRange:119,
   walls:bowWalls,landingClearance,
   walk(x,z){return abs(z)<=half&&abs(x)<2.37?bowRise(z):withinDock(x,z,0)?.042:bridgeApproach(x,z)},
   build(k,b,lod=0){build(k,b,lod,true)}
 }
 window.Landmarks.bethesda={
   // Gatherings on the paving skirt sit outside the seated visitors'
   // leg room. Keep the axis of the Angel, the grate and stair mouths free.
   exteriorGroups:[
     [-6.29,16.7,.037,-.69,3],[12.1,16.99,.037,.59,2],
     [15.94,-8.28,.037,.32,3],[-4.1,-22.165,.037,-.43,2],
     [-18.38,8.1,.037,.39,2],[-5.89,36.08,F,.883,2],
     [8.9,56.02,H,2.45,3],[-6.81,64.35,H,-1.23,2],
     [-10.44,21.23,.037,-.26,2],[8.74,39.94,F,.89,2],
     [-8.16,46.7,F,-.62,3],[13.91,-15.07,.037,-1.27,2],
     // Shelter under the loggia and beside the second run of reliefs.
     // Guests below the Mall drive use the lower floor at F.
     [3.022,59.494,F,.934,2],[-6.762,64.1,F,.244,3],[-3.096,76.25,F,-.014,2]
   ].map(([x,z,y,yaw,size])=>({x,z,y,yaw,size})),
   exteriorGuests:[
     [5.31,15.02,.037,-2.802,'view'],[5.97,14.98,.037,-2.98,'browse'],
     [-11.07,12.42,.037,2.415,'view'],[-18.20,-2.71,.037,1.414,'phone'],
     [15.27,4.3,.037,-1.84,'browse'],[-4.68,25.45,.037,2.95,'view'],
     [4.73,-24.32,.037,-2.72,'view'],[-9.38,-18.87,.037,1.62,'coffee'],
     [-5.27,54.23,H,2.948,'view'],[3.014,53.858,H,-2.88,'phone'],
     [3.92,53.84,H,-2.67,'view'],[-4.07,65.33,H,1.04,'coffee'],
     [5.63,38.16,F,-.39,'phone'],[17.22,21.56,.037,-2.39,'view'],
     [6.94,53.72,H,3.1,'view'],[-8.72,53.69,H,2.85,'view'],
     [3.731,66.94,F,-2.407,'phone'],[-3.464,57.78,F,-2.766,'view'],
     [-9.492,60.1,F,-1.439,'browse'],[9.777,63.375,F,1.263,'view'],
     [3.27,73.43,F,1.461,'browse'],[3.252,79.679,F,-2.35,'coffee']
   ].map(([x,z,y,yaw,role])=>({x,z,y,yaw,role})),
   arcadeSurvey:{front:FRONT,rear:REAR,bay,flights:[low,mid,resume]},
   vendor:{x:7.73,z:67.13,yaw:Math.PI,reach:.637,counter:1.013,height:H+.002},
   phased:true,phaseMid:true,
   bins:['1090516','1091041'],ignoreBins:['1090516','1091041'],
   lon:-73.97083273,lat:40.77432133,w:114,depth:216,north:16.5,nearRange:94,
   walls,walk,block,driveHeight,groundDelta,bankMaterial,relief,init,build
 }
})()

