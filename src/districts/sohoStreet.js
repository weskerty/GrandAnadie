'use strict'
// Join the four straightened Broadway intersections to the oblique survey.
// First and last stations use the existing curbs and outer flagstone edges.
// The north station at Prince leaves a full flag behind the R/W staircase.
;(()=>{
 const H=Math.PI*.5,PI=Math.PI
 const westBroadwayTrees=[
   [-155.08,-326.45,-158.98,-326.45],[-142.38,-329.32,-141.56,-329.32],
   [-155.59,-360,-156.28,-360],[-155.07,-349.34,-155.76,-349.34],
   [-157.2,-391.27,-157.89,-391.27]
 ]
 const groups=[
   // West Broadway. Ease the southern Broome sidewalk around the fork
   // to Watts, leaving the surveyed triangular median entirely intact.
   [0,[-184,-324,-162.2,-305.5],[
    [-184,-321.418194,-318.925043,-311.113862,-308.951257],
    [-176.2,-321.55,-319.13,-311.32,-309.06],
    [-169.2,-322.5,-319.61,-310.36,-307.72],
    [-162.2,-324,-320.7,-309.3,-306]
   ]],
   [0,[-181,-163.4,-162.2,-143.6],[
    [-181,-160.852276,-157.696005,-147.113174,-144.595113],
    [-173.85,-161.04,-157.95,-147.36,-144.8],
    [-166.75,-162.08,-159.08,-148.06,-145.07],
    [-162.2,-163,-159.7,-148.3,-145]
   ]],
   [0,[-170,-.2,-162.2,29.5],[
    [-170,-.013809,3.435014,25.772166,29.183644],
    [-168.32,.002,3.415,24.44,27.93],
    [-165.94,.015,3.372,21.146,25.41],
    [-163.73,.02,3.31,17.94,22.27],
    [-162.2,0,3.3,16.7,20]
   ]],
   [0,[-175,125.9,-162.2,144],[
    [-175,127.46037,129.800249,140.320447,142.565104],
    [-168.26,127.29,129.907,140.29,143.181],
    [-162.2,126,129.3,140.7,144]
   ]],
   // The mapped sidewalk stops up to two metres short of 143
   // Prince. Extend the final flag to the shop foundation. Opposite,
   // the paved recess at 450 follows the setback behind 151 Prince.
   [1,[-165.8,-400,-137.5,-324],[
    [-400,-161.077,-157.323,-146.013,-142.099],
    [-398,-163.164,-157.22,-145.918,-140.86],
    [-390,-162.991,-156.81,-145.534,-140.41],
    [-383.78,-162.602,-156.492,-145.238,-140.14],
    [-374.28,-162.114,-156.006,-144.795,-139.41],
    [-369.5,-161.793,-155.76,-144.57,-139.217],
    [-367.16,-161.73,-155.653,-144.469,-139.169],
    [-367.097,-162.45,-155.65,-144.466,-139.164],
    [-359.25,-162.224,-155.279,-144.109,-138.918],
    [-359.211,-162.078,-155.278,-144.107,-138.915],
    [-352.75,-161.828,-154.982,-143.818,-138.602],
    [-352.66,-161.551,-154.978,-143.814,-138.598],
    [-346.16,-161.44,-154.71,-143.524,-138.282],
    [-346.12,-165.615,-154.708,-143.522,-138.28],
    [-344.763,-165.61,-154.655,-143.496,-138.232],
    [-344.74,-165.61,-154.6537,-143.495,-137.796],
    [-342.35,-165.568,-154.641,-143.515,-137.796],
    [-336.836,-165.50,-154.677,-143.562,-137.796],
    [-336.785,-161.297,-154.6773,-143.5623,-137.796],
    [-335,-161.28,-154.688891,-143.577347,-137.796],
    [-331,-161.24,-155.52,-143.09,-137.796],
    [-328.65,-161.224,-156.872,-142.642,-137.796],
    [-326.45,-161.793,-158.014,-141.985,-137.796],
    [-324,-162.2,-158.9,-141.1,-137.8]
   ]],
   [1,[-163.5,144,-137.5,157],[
    [144,-162.2,-158.9,-141.1,-137.8],
    [148,-162.33,-158.52,-142.378,-138.93],
    [153.3,-162.681,-157.54,-144.615,-140.683],
    [157,-162.900286,-157.1775,-145.75,-141.680625]
   ]],
   // Along X, stations are [x, north wall, north curb, south curb, south wall].
   [0,[172.2,-324,195,-305],[
    [172.2,-324,-320.7,-309.3,-306],
    [175.4,-322.67,-318.58,-309.28,-306.24],
    [181.8,-322.01,-316.85,-309.59,-306.89],
    [186.2,-321.62,-316.96,-309.77,-307.08],
    [195,-320.093038,-317.398310,-310.149906,-307.438862]
   ]],
   // The north Spring sidewalk meets the wall of 558 Broadway and
   // returns around 83 and 79 Spring. Hold the surveyed curb and the
   // opposite pavement under the Balthazar thresholds at full grade.
   [0,[172.2,-164,231.56,-143],[
    [172.2,-163,-159.7,-148.3,-145],
    [176.35,-162.926,-158.37,-148.29,-144.75],
    [184.6,-162.749,-155.54,-148.48,-144.92],
    [195,-162.497,-156.128928,-148.980165,-145.473068],
    [208.77,-162.182,-156.913412,-149.668420,-146.199658],
    [215.22,-162.451,-157.280871,-149.990806,-146.54],
    [216.606,-162.503,-157.359832,-150.060081,-146.603539],
    [231.56,-163.145,-158.211769,-150.807515,-147.289083]
   ]],
   [0,[172.2,-.6,195,22.35],[
    [172.2,0,3.3,16.7,20],
    [179,1.18,4.13,17.44,20.7],
    [187,1.73,4.68,18.46,21.45],
    [195,1.127763,4.168777,17.955879,21.305326]
   ]],
   [0,[172.2,125,195,151],[
    [172.2,126,129.3,140.7,144],
    [175.4,126.5,129.9,141.4,144.9],
    [182,128.8,132.1,143.6,147.4],
    [190,131.35,134.51,146.05,149.94],
    [195,131.219456,134.341343,145.918342,149.734859]
   ]],
   // Along Z, [z, west wall, west curb, east curb, east wall].
   [1,[146.5,-333,173.8,-324],[
    [-333,149.544535,154.266242,168.228758,172.622036],
    [-330,148.53,153.89,168.24,172.67],
    [-327,147.81,152.61,168.52,172.68],
    [-324,147.8,151.1,168.9,172.2]
   ]],
   [1,[145,144,172.2,155],[
    [144,146.83,151.1,168.9,172.2],
    [147.4,146.75,152.63,168.12,171.99],
    [152,146.64,154.91,166.59,170.31],
    [155,146.56875,155.746875,166.074402,170.014722]
   ]]
 ]
 // Intersect only the affected road and sidewalk surfaces. Keep each tile's
 // old vertex IDs, clipping edges and tops together along identical planes.
 const interp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
 const dist=(a,[axis,scale,offset])=>scale*a[axis]+offset
 const planes=([x,z,X,Z])=>[[0,1,-x],[0,-1,X],[1,1,-z],[1,-1,Z]]
 function split(poly,line){
   const inside=[],outside=[]
   let a=poly.at(-1),s=dist(a,line)
   for(const b of poly){
     const t=dist(b,line)
     if(s*t<0){
       const p=interp(a,b,s/(s-t))
       inside.push(p);outside.push(p)
     }
     if(t>=0)inside.push(b)
     if(t<=0)outside.push(b)
     s=t;a=b
   }
   return [inside,outside]
 }
 function segment(a,b,lines){
   let u=0,v=1
   for(const plane of lines){
     const s=dist(a,plane),t=dist(b,plane)
     if(s<0&&t<0)return
     if(s<0)u=Math.max(u,s/(s-t))
     if(t<0)v=Math.min(v,s/(s-t))
     if(u>=v)return
   }
   return [u,v]
 }
 function repair(c,g,[turn,rect,stations]){
   const tile=planes([c.x,c.z,c.x+160,c.z+160]),cut=planes(rect)
   const pt=(s,i)=>turn?[s[i],s[0]]:[s[0],s[i]]
   return g.map(row=>{
     const [kind,raw,I,S]=row
     if(kind!==0&&kind!==1)return row
     const p=raw.slice(),idx=[],edges=[]
     const pos=Array.from({length:raw.length/2},(_,j)=>[c.x+raw[2*j]*.01,c.z+raw[2*j+1]*.01])
     function add([x,z]){
       p.push((x-c.x)*100,(z-c.z)*100)
       return p.length/2-1
     }
     function face(poly){
       if(poly.length<3)return
       const [x,z]=poly[0],id=poly.map(add)
       for(let j=2;j<poly.length;j++){
         const [a,b]=poly[j-1],[d,e]=poly[j]
         const area=(b-z)*(d-x)-(a-x)*(e-z)
         if(area>1e-8)idx.push(id[0],id[j-1],id[j])
         if(area< -1e-8)idx.push(id[0],id[j],id[j-1])
       }
     }
     for(let i=0;i<I.length;i+=3){
       const a=I[i],b=I[i+1],d=I[i+2]
       let poly=[pos[a],pos[b],pos[d]]
       if(cut.some(line=>poly.every(v=>dist(v,line)<=0))){idx.push(a,b,d);continue}
       for(const line of cut){
         const [inside,outside]=split(poly,line)
         face(outside)
         poly=inside
         if(poly.length<3)break
       }
     }
     const edge=(a,b,u,v)=>{
       if((v-u)*Math.hypot(a[0]-b[0],a[1]-b[1])>.0001)
          edges.push(add(interp(a,b,u)),add(interp(a,b,v)))
     }
     for(let i=0;i<S.length;i+=2){
       const a=pos[S[i]],b=pos[S[i+1]],part=segment(a,b,cut)
       if(!part){edges.push(S[i],S[i+1]);continue}
       edge(a,b,0,part[0]);edge(a,b,part[1],1)
     }
     for(let j=1;j<stations.length;j++){
       const a=stations[j-1],b=stations[j]
       for(const i of kind?[1,3]:[2]){
         let v=[pt(a,i),pt(a,i+1),pt(b,i+1),pt(b,i)]
         for(const line of tile){
           v=split(v,line)[0]
           if(v.length<3)break
         }
         face(v)
       }
       // Back and curb of each flagstone strip, normals facing the
       // carriageway or lot. Never cap the internal terrace seams.
       if(kind)for(let n=1;n<=4;n++){
         const flip=turn?n%2===1:n%2===0
         const l=pt(flip?b:a,n),r=pt(flip?a:b,n),part=segment(l,r,tile)
         if(part)edge(l,r,...part)
       }
     }
     if(kind===1&&c.x===160&&c.z===-320&&rect[2]===231.56){
       // The last flag closes the small splay up to Crosby's side wall.
       const right=232.72-.42*(163.145-161.55)/(195.22-161.55)
       face([[231.56,-163.145],[231.56,-161.484356],[232.72,-161.55],[right,-163.145]])
       edge([231.56,-163.145],[right,-163.145],0,1)
     }
     return [kind,p,idx,edges]
   })
 }

 // Existing survey furniture near the seam. The eastern rack banks still
 // flank the subway entrances, moved just enough to follow the new curb.
 const reset=[
   [-155.41,-328.84,-157.52,-328.84,1.156],
   [-155.3,-333.72,-155.83,-333.72],
   [-144.81,149.98,-142.47,149.98],
   [-144.93,151.62,-143.28,151.62],
   [-167.55,2.87,-167.55,2.78],
   [-166.39,140.78,-166.39,141.19],
   [153.67,-327.23,152.026,-327.23],
   [168.75,-327.04,169.19,-327.04],
   [179.22,-317.24,180.74,-317.88,.24],
   [181.33,-317.35,182.41,-317.61,.035],
   [179,-308.83,180.15,-308.64],
   [180.63,-308.9,181.85,-308.86],
   [177.83,-155.84,177.83,-158.67,-.31],
   [175.75,4.61,175.75,3.072,-.12],
   [175.63,19.79,175.63,17.83,-3.25],
   [155.39,147.59,152.035,147.59],
   [155.29,151.27,153.95,151.27],
   [166.68,152.02,167.31,152.02]
 ]
 const fittings=[]
 // Historic-district street blades, one-way arrows, two crossing axes.
 // The protected corner of each warning panel (0.667 m) is raised granite.
 for(const [z,street,s] of [[-154,'SPRING ST',1],[10,'BROOME ST',-1],[135,'GRAND ST',1]]){
   const b=z===10?6.7:5.7
   for(const side of [-1,1])for(const end of [-1,1]){
     const x=160+side*9.448,j=z+end*(b+.549)
     const heads=[]
     if(end===1)heads.push(PI)
     if(side===s)heads.push(-s*H)
     // Opposite receivers get suspended heads, the other corner brackets
     // stay on the poles. +X on a north-facing post points toward the west.
     const arm=end>0&&side!==s?{dir:PI,span:6.096*side,lift:0,fore:0}:
               side===s&&end<0?{dir:-s*H,span:5.18*s,lift:0,fore:0}:undefined
     const arrows=(side===s?1:2)+(end===1?4:8)
     fittings.push([x,j,'signal',Math.atan2(-side,-end),
      [heads,street,'BROADWAY',side*H,end>0?0:PI,arrows,0,'SoHo-Cast Iron',0,{arm}]])
   }
 }
 // W Broadway carries traffic both ways. The two receiving arms share
 // crossing phase Z. Prince and Broome run west, Spring and Grand east.
 for(const [z,street,s] of [[-315,'PRINCE ST',-1],[-154,'SPRING ST',1],[10,'BROOME ST',-1],[135,'GRAND ST',1]]){
   const b=z===10?6.7:5.7
   for(const side of [-1,1])for(const end of [-1,1]){
     const x=-150+side*9.448,j=z+end*(b+.549)
     const dir=end>0?PI:0,heads=[dir]
     if(side===s)heads.push(-s*H)
     const arm=side!==s?{dir,span:6.096*side*end,lift:0,fore:0}:
               end<0?{dir:-s*H,span:4.48*s,lift:0,fore:0}:undefined
     fittings.push([x,j,'signal',Math.atan2(-side,-end),
       [heads,street,'W  BROADWAY',side*H,end>0?0:PI,side===s?1:2,0,'SoHo-Cast Iron',0,{arm}]])
   }
 }
 for(const [side,stations] of [
    [-1,[-302.82,-165.15,-142.79,-2.55,122.74]],
    [1,[-302.43,-165.43,-142.45,-2.53,22.94,122.41]]
 ])for(const z of stations)fittings.push([-150+side*9.519,z,'bin',-side*H,5])
 for(const [side,stations] of [
    [-1,[-298.27,-252.67,-209.142,-170.51,-139.26,-97.16,-55.55,-15.11,28.77,69.11,119.63]],
    [1,[-285.37,-230.63,-191.14,-168.51,-138.73,-92.76,-33.36,-5.34,25.46,58.28,95.35,117.27]]
 ])for(const z of stations)fittings.push([-150+side*9.576,z,'lamp',-side*H,1])
 for(const [side,z] of [[-1,-279.45],[1,-262.41],[-1,-179.75],[1,-129.92],[-1,-84.46],[1,-11.75],
           [-1,22.79],[1,37.99],[-1,86.27],[1,112.16]])fittings.push([-150+side*9.588,z,'hydrant',-side*H])
 for(const [side,z,n] of [[-1,-288.86,2],[-1,-176.58,2],[1,-173.21,2],[-1,-136.15,3],
         [1,-110.41,2],[1,-19.34,2],[-1,38.31,2],[1,103.57,3]]){
   for(let i=0;i<n;i++)fittings.push([-150+side*9.588,z+i*2.19,'rack',-side*H,+(i===1)])
 }
 // Paired bins outside shop corners, then mixed narrow furniture along
 // otherwise unoccupied curb reaches. Leave the offset bus berths open.
 for(const [x,z,d] of [
   [150.502,-301.63,H],[169.482,-301.39,-H],
   [150.429,-165.29,H],[169.489,-163.344,-H],
   [150.316,-142.65,H],[169.417,-142.68,-H],
   [150.487,-2.772,H],[169.445,-2.78,-H],[169.518,22.91,-H],
   [150.453,122.85,H],[169.53,123.07,-H],[146.225,141.406,PI]
 ])fittings.push([x,z,'bin',d,5])
 for(const [x,z,d] of [
   [169.574,-295.64,-H],[150.581,-251.31,H],[169.583,-176.36,-H],
   [150.51,-133.38,H],[169.57,-69.71,-H],[150.497,-14.54,H],
   [169.502,32.744,-H],[150.555,72.91,H],[169.446,118.19,-H]
 ])fittings.push([x,z,'hydrant',d])
 for(const [side,arr] of [
   [-1,[-298.9,-264.7,-230.38,-198.17,-163.02,-141.21,-106.64,-74.26,-39.31,-6.46,25.34,62.57,94.18,121.52]],
   [1,[-299.54,-261.25,-224.94,-195.24,-164.34,-136.3,-101.69,-67.12,-35.15,-4.302,24.6,58.4,90.62,120.38]]
 ]){
   for(const z of arr)fittings.push([160+side*9.57,z,'lamp',-side*H,1])
 }
 for(const [side,z,n] of [[-1,-295.63,2],[1,-273.4,3],[1,-174.72,2],[-1,-170.69,2],[-1,-137.77,2],
          [1,-119.4,3],[1,-20.73,3],[-1,-24.18,2],[1,28.32,2],[-1,33.69,2],[-1,113.85,2]]){
   for(let i=0;i<n;i++)fittings.push([160+side*9.596,z+i*2.13,'rack',-side*H,+(i===1)])
 }
 // DOT installed a six-hoop corral beside Grand Street's cycle lane in
 // spring 2024. Two of the mixed frames are occupied by locked bicycles.
 for(let n=0;n<6;n++)fittings.push([132.35+n*1.59,137.14,'rack',n&1?-H:H,'corral'])
 const access=new WeakSet()
 function install(k){
   if(access.has(k)||!k.block)return
   access.add(k)
   for(const [x,z,t,a,m] of fittings){
     if(t==='rack'){
       const seed=(Math.imul(445123,Math.round(21*x))^Math.imul(34231,Math.round(15*z)))>>>0
       const reach=seed%4===1 ? .554 : m ? .264 : .216
       for(const edge of [-1,1])k.block(x,z+reach*edge,m==='corral'?.229:.185)
       if(seed%4===1)k.block(x,z,.248)
     }else k.block(x,z,t==='hydrant'?.21:t==='bin'?.32:.205)
   }
 }
 // OTI 2024 resolves the offset red lane on Broadway, the diagonals at
 // Broome and the curbside cycle lane on the SW approach to Grand Street.
 // Reuse the city paint shader, including lettering, wheel wear and relief.
 const paint=[]
 const panel=(x,z,len,w,color=0,glyph=0,angle=PI)=>paint.push([x,z,11,1e4*angle,100*len,100*w,[color,glyph]])
 const line=(x,z,X,Z,w=.135)=>panel((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),w,0,0,Math.atan2(X-x,z-Z))
 for(const [start,end,words] of [
   [-305.6,-164.61,[-294.59,-255.02,-211.5,-176.81]],
   [-144.62,-1.63,[-132.26,-104.08,-68.47,-20.39]],
   [20.34,116.66,[31.96,66.83,102.4]]
 ]){
   const k=Math.ceil((end-start)/52)
   for(let i=0;i<k;i++)panel(155.245,start+(i+.5)*(end-start)/k,(end-start)/k,2.968,3)
   for(const x of [153.66,156.83])line(x,start,x,end,.159)
   for(const z of words)panel(155.245,z,6.03,2.13,0,3)
 }
 for(const z of [-173.62,-11.45,112.48]){
   panel(161.585,z,3.848,1.19,0,7)
   panel(158.415,z,3.848,1.19,0,7)
   if(z!==-11.45){
     panel(164.755,z,3.571,1.23,0,6)
     panel(164.755,z-4.293,2.58,2.245,0,5)
   }
 }
 // A white border and crossed diagonals, inset from the striped walks.
 // Broome has the box on the approach to the Holland Tunnel.
 const x0=151.365,x1=168.635,z0=3.44,z1=16.56
 for(let x of [x0,x1])line(x,z0-.1,x,z1+.1,.253)
 for(let z of [z0,z1])line(x0,z,x1,z,.253)
 line(x0,z0,x1,z1,.232)
 line(x0,z1,x1,z0,.232)
 // Outer lanes on opposite sides of the one-way pair, separated
 // from the vehicle lanes by their respective rows of parked cars.
 const cycleWays=[]
 for(let [z,d] of [[139.38,1],[-319.38,-1]]){
   for(let [x,X] of [[-137.8,-82.7],[-67.3,-7.7],[7.7,67.3],[82.7,147.8]]){
     const len=X-x
     cycleWays.push([x,X,z,d])
     panel((x+X)*.5,z,len-.31,1.517,2,0,d*H)
     for(let y of [z-.847,z+.847])line(x+.13,y,X-.13,y,.135)
     for(let p of [.183,.53,.862]){
       const u=x+len*(d>0?p:1-p)
       panel(u,z,2.968,1.174,0,1,d*H)
     }
     // The short buffer bars leave a gap beyond the parking line.
     if(d>0&&x>80)continue
     for(let s of [-1,1]){
       for(let j=0;j<3;j++){
         const u=(s>0?X:x)-s*(2.63+j*1.18)
         line(u,z-d*1.14,u-d*.998,z-d*2.705,.107)
       }
     }
   }
 }
 // Grand Street cycle corral. Six steel hoops sit within this pocket.
 for(let z of [136.14,138.089])line(129.87,z,142.23,z,.122)
 for(let x of [129.87,142.23])line(x,136.08,x,138.15,.122)
 for(let i=0;i<3;i++)line(143.15+i*1.12,138.076,144.27+i*1.12,136.112,.132)
 // The 2024 photos show paired sharrow chevrons in opposite directions
 // on West Broadway, a cycling arrow at Prince and a split at Watts.
 for(const [start,end] of [[-305.72,-164.52],[-143.57,-1.87],[20.86,124.11]]){
   for(let side of [-1,1]){
     const n=Math.round((end-start)/24)
     for(let j=0;j<n;j++){
       const z=start+(end-start)*(j+.5)/n
       panel(-150+side*3.89,z,2.836,1.176,0,2,side<0?PI:0)
     }
   }
 }
 for(let z of [-315,-154,10,135]){
   for(let side of [-1,1])panel(-150+side*3.89,z,2.99,1.218,0,2,side<0?PI:0)
 }
 // Staggered white stripes lead to the actual triangular divider.
 line(-164.66,12.31,-173.48,12.055,.146)
 line(-164.66,12.31,-173.44,13.98,.146)
 for(let i=0;i<4;i++)line(-168.85-1.24*i,12.28,-168.39-1.24*i,12.98+.237*i,.169)
 const remapped=new WeakMap()
 function prepare(c){
   const old=c.data
   if(!old?.g)return
   if(remapped.has(old)){c.data=remapped.get(old);c.groundAt=null;return}
   let g=old.g
   for(const q of groups){
     const [x,z,X,Z]=q[1]
     if(c.x>=X||c.z>=Z||c.x+160<=x||c.z+160<=z)continue
     g=repair(c,g,q)
   }
   const d=old.d||{}
   const f=[]
   for(const row of d.f||[]){
     const [x,z,type,r,...more]=row
     // The Grand Street signal and zebra now meet the straightened curb.
     if(type==='signal'&&x===168.31&&z===147.39)continue
     const p=reset.find(t=>t[0]===x&&t[1]===z)
     f.push(p?[p[2],p[3],type,p[4]??r,...more]:row)
   }
   // The inner cells of Spring and Broome have no streamed surface.
   // Keep each avenue's fittings in its populated perimeter column.
   const owned=([x,z])=>c.x===(x<0?-320:160)&&z>=c.z&&z<c.z+160
   for(const row of fittings)if(owned(row))f.push(row)
   const m=(d.m||[]).filter(([x,z,t])=>!(t===0&&x===160.85&&z===147.35||
       t===1&&(x===-151.63&&z===-325.42||x===-149.3&&z===145.89)))
   for(const row of paint)if(owned(row))m.push(row)
   const t=c.x===-160&&c.z===-480?d.t?.map(row=>{
       const remap=westBroadwayTrees.find(r=>r[0]===row[0]&&r[1]===row[1])
       return remap?[remap[2],remap[3],...row.slice(2)]:row
   }):d.t
   const replacement={...old,g,d:{...d,f,m,t}}
   remapped.set(old,replacement);remapped.set(replacement,replacement)
   c.data=replacement;c.groundAt=null
 }
 window.SohoStreet={prepare,groups,fittings,paint,install,westBroadwayTrees,cycleWays}
})()
