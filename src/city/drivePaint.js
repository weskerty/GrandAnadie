/*
 * Central Park Drives. Chainage in metres follows the anticlockwise loop
 * from the north of the park. Positive v is to a rider's right.
 * Crossings surveyed on NYC OTI 2024 orthophotos, registered to our
 * curb edges, with the DOT 2025-26 lane treatment. See research/drivePaint.md.
 */
;(function(host){
'use strict'
const {min,max,abs,sin,cos,hypot,floor,round,ceil}=Math
// s, ds/dv, stripe length, safe inner and outer limits, two walking landings.
const crossings=[
  [430.968,0.077,4.08,-4.365,5.247,-5.433,6.446],
  [543.263,0.062,4.04,-4.961,4.756,-6.046,5.838],
  [628.384,0.251,4.02,-5.4,4.534,-6.502,5.591],
  [1015.79,-0.041,4.76,-4.877,4.409,-5.939,5.456],
  [1135.05,0.025,4.01,-4.978,4.767,-6.086,5.872],
  [1220.19,0.011,4.03,-4.721,5.256,-5.827,6.311],
  [1413.1,0.011,4.02,-4.958,4.999,-6.052,6.53],
  [1705.78,0.31,4.64,-5.047,4.799,-6.136,5.855],
  [1898.93,-0.014,4.03,-4.831,4.676,-5.911,5.731],
  [1983.29,0.01,5.53,-5.222,5.383,-6.339,8.004],
  [2358.12,-0.031,4.12,-4.827,4.497,-5.889,5.551],
  [2488.42,0.005,3.95,-4.948,5.03,-5.996,6.097],
  [3001.96,-0.071,4.78,-5.761,8.057,-6.991,10.029],
  [3245.28,-0.268,4.66,-4.967,4.825,-6.024,5.956],
  [3277.63,-0.105,4.19,-5.159,4.663,-6.249,5.765],
  [3409.417,-0.029,4.91,-6.517,6.015,-10.273,7.289],
  [3705.078,-0.196,12.847,-4.803,4.527,-5.872,6.345],
  [3798.251,0.001,7.26,-5.899,6.602,-7.289,8.454],
  [3891.07,0.007,4.53,-6.386,6.351,-7.458,7.396],
  [4008.24,-0.025,5.62,-6.356,6.399,-7.419,7.458],
  [4133.17,0.024,5.53,-6.479,6.358,-7.599,7.424],
  [4358.04,0.013,7.59,-6.17,6.241,-7.25,7.306],
  [4546.72,-0.01,10.36,-6.103,6.392,-7.166,7.554],
  [4699.212,-0.281,5.96,-6.733,6.636,-7.82,7.683],
  [5047.37,-0.05,7.05,-4.631,4.717,-5.703,5.765],
  [5271.3,-0.021,6.48,-4.603,4.657,-5.742,5.72],
  [5377.08,-0.046,7.54,-4.316,4.917,-5.366,6.063],
  [5751.41,0.022,8.15,-4.626,4.995,-5.821,6.08],
  [5961.22,-0.074,4.08,-4.961,5.002,-6.102,14.66],
  [6042.33,0.041,8.36,-5.077,4.76,-7.285,5.821],
  [6171.16,-0.017,5.34,-4.775,5.023,-5.951,6.125],
  [6213.46,0.047,5.91,-6.09,6.123,-7.16,7.205],
  [6609.58,0.131,6.34,-6.14,6.373,-7.272,7.419],
  [7057.47,0.023,11.25,-6.584,6.252,-7.632,7.486],
  [7176.4,0.05,4.07,-5.993,6.416,-7.076,7.469],
  [7614.46,0.023,8.76,-6.095,6.062,-7.239,7.143],
  [7637.95,0.02,6.58,-6.149,5.996,-7.222,7.081],
  [8039.91,0.08,6.59,-6.276,6.114,-7.329,7.211],
  [8288.82,0.004,5.31,-5.56,5.579,-6.744,6.687],
  [8561.06,0.041,6.24,-6.125,6.349,-7.182,7.436],
  [8686.13,0.089,6.51,-6.071,7.082,-7.154,7.1],
  [8734.64,-0.073,6.48,-6.147,6.045,-7.329,7.104],
  [8836.61,0.086,5.12,-5.985,5.952,-7.064,7.031],
  [9022.96,0.122,4.67,-6,6.207,-7.132,7.467],
  [9560.287,-0.059,4.57,-6.166,6.584,-7.211,7.728],
  [9720.928,0.278,4.11,-5.618,5.789,-6.676,6.969]
]
const arms=crossings.map(([s,skew,width,inner,outer,start,end],id)=>({
  id,s,skew,width,inner,outer,start,end,
  // Flashing caution, not a timed red/green phase. Stop for all pedestrians.
  signal:false,
  point(v){return host.ParkDrive.spot(s+v*skew,v)},
  hold(v=0){return s+v*skew-width*.5-3.15}
}))

// Measured curb tangents for the two sides of each crossing. Several
// recreational paths meet the asphalt without a raised stone kerb.
const landings=[
  [-1393.76541,-9065.65614,3.197535,2],
  [-1392.63112,-9055.48151,0.076676,2],
  [-1306.63137,-9000.88319,2.251875,2],
  [-1313.71005,-8993.48742,-0.835726,2],
  [-1244.81528,-8943.37002,2.09767,2],
  [-1252.85355,-8936.3999,-1.03766,2],
  [-1311.17733,-8575.67092,1.018717,2],
  [-1319.29626,-8581.03937,-2.107563,2],
  [-1376.50966,-8477.56008,1.20852,2],
  [-1386.06381,-8481.38324,-2.010674,2],
  [-1389.3197,-8396.41403,1.641622,2],
  [-1399.77759,-8395.85846,-1.521641,2],
  [-1361.34049,-8205.87051,1.58721,2],
  [-1343.90574,-7940.84442,1.97757,2],
  [-1352.14495,-7933.84974,-1.194083,2],
  [-1407.20454,-7762.31054,1.0853,2],
  [-1415.99377,-7767.02732,-2.035048,2],
  [-1431.24108,-7683.51294,1.41372,2],
  [-1443.7329,-7685.65411,-2.432014,1],
  [-1274.6065,-7371.02904,1.985469,2],
  [-1283.63137,-7367.27105,-1.130409,2],
  [-1264.46192,-7240.0601,1.449246,2],
  [-1274.81862,-7241.24849,-1.699223,2],
  [-1261.17588,-6757.20294,1.31753,2],
  [-1275.38752,-6763.11862,-1.550977,2],
  [-1303.91359,-6518.04945,1.195224,2],
  [-1312.46807,-6524.43339,-1.911969,2],
  [-1314.94179,-6488.75424,1.204088,2],
  [-1324.32236,-6493.24815,-1.936799,2],
  [-1328.62884,-6363.14304,1.873896,2],
  [-1342.29606,-6362.16731,-1.564799,2],
  [-1201.36943,-6106.36736,1.19176,2],
  [-1209.89519,-6111.58303,-1.900373,2],
  [-1253.20831,-6031.3542,1.214656,2],
  [-1265.82774,-6037.58522,-1.664772,1],
  [-1255.42462,-5942.68026,1.656053,2],
  [-1268.57193,-5941.62855,-1.498187,2],
  [-1234.69813,-5828.63597,1.839057,2],
  [-1247.5288,-5825.48402,-1.295837,2],
  [-1210.82292,-5705.21008,1.55092,2],
  [-1224.17595,-5704.71537,-1.555596,2],
  [-1258.08084,-5485.04382,1.445885,2],
  [-1270.8617,-5486.70659,-1.719398,2],
  [-1241.07012,-5307.68215,2.323317,2],
  [-1250.44855,-5298.60337,-0.817288,2],
  [-1102.66381,-5258.57902,3.038475,2],
  [-1107.54558,-5245.08097,-0.063089,2],
  [-918.49762,-5433.28222,4.870508,1],
  [-908.72294,-5434.14581,1.492336,1],
  [-902.31962,-5655.26856,4.068423,2],
  [-894.6801,-5649.13804,0.939501,2],
  [-804.12176,-5694.01812,3.125102,2],
  [-804.78883,-5684.27012,-0.002111,2],
  [-683.75626,-5997.68373,4.237404,2],
  [-674.39162,-5993.5498,1.120948,2],
  [-704.16622,-6192.5515,5.418554,1],
  [-688.61273,-6202.79896,2.75967,2],
  [-1371.80504,-8205.2599,-1.547905,2],
  [-753.97846,-7301.40704,3.534296,2],
  [-768.34834,-6238.91225,5.436291,1],
  [-761.11847,-6246.32234,2.33437,1],
  [-795.6623,-6364.05582,4.726848,2],
  [-785.2738,-6363.38948,1.53898,2],
  [-787.99875,-6406.81877,4.353152,2],
  [-775.83836,-6403.11342,1.222204,2],
  [-846.54513,-6772.20133,4.779499,2],
  [-833.76769,-6775.25273,1.675993,2],
  [-831.09696,-7218.17057,4.251807,2],
  [-818.94507,-7212.38779,1.07869,2],
  [-740.77188,-7292.71098,0.390907,2],
  [-669.512,-7683.30929,4.776326,2],
  [-656.8204,-7684.0352,1.527796,1],
  [-671.09335,-7706.41473,4.783924,2],
  [-658.52608,-7707.72548,1.629414,2],
  [-740.3296,-8089.85817,5.320556,2],
  [-730.24317,-8097.9224,2.208104,2],
  [-889.89484,-8275.87798,5.142827,2],
  [-878.97275,-8280.24312,1.90598,2],
  [-884.57862,-8548.35514,4.501674,2],
  [-871.83534,-8545.99268,1.336466,2],
  [-920.8572,-8704.39639,2.085886,2],
  [-961.61197,-8798.04432,1.945067,2],
  [-945.63958,-8971.20788,4.499002,2],
  [-932.86769,-8970.24254,1.385729,2],
  [-1153.74385,-9158.54443,4.991091,2],
  [-1140.78155,-9161.48778,1.898985,2],
  [-1270.06991,-9234.09865,6.170698,2],
  [-1272.0689,-9246.37093,3.076779,2]
]


// Fitted outside the running lane, cycle carriageway, side branches and
// curb returns. Station offsets are relative to each skew zebra. For each
// row: downstream head, upstream sign, optional speed limit repeater.
// The last coordinate of a head is its signed mast span (0 for a bracket).
const stations=[
  [3.324,5.999,0,-5.19,-5.243],
  [3.304,5.747,0,-6.09,-5.999,16.92,5.999],
  [2.787,5.369,0,-5.16,-5.999],
  [3.664,5.243,-3.953,-5.53,-5.621],
  [3.289,6.251,-4.961,-5.155,-5.747,16.905,-5.999],
  [3.299,6.125,0,-5.165,-5.369],
  [3.294,5.873,0,-5.16,-5.873],
  [3.604,5.747,-4.457,-5.47,-5.999,17.22,5.747],
  [3.299,-5.621,6.3,-5.165,5.621],
  [5.079,-6.251,0,-5.915,5.495],
  [3.344,5.369,-4.079,-5.21,5.369,16.96,5.747],
  [3.259,5.873,0,-5.585,-5.747],
  [4.154,8.267,-6.3,-5.06,-6.251],
  [3.614,5.621,-4.331,-5.48,-5.747,17.23,-6.377],
  [3.379,5.621,0,-5.245,-6.125],
  [3.739,-8.771,6.3,-5.605,6.503],
  [7.707,5.495,-4.205,-9.573,-5.873,23.643,7.007],
  [4.914,7.385,-6.095,-6.78,-6.503],
  [3.549,7.133,-5.843,-5.415,-7.133],
  [4.094,7.259,0,-5.96,-7.133,17.71,7.889],
  [4.049,7.133,-5.843,-5.915,-7.511],
  [5.079,7.133,-5.843,-6.945,-7.007],
  [6.464,7.385,-6.095,-8.33,-7.007,20.08,7.385],
  [4.264,7.511,-6.221,-6.13,-7.763],
  [4.809,5.621,-4.331,-6.675,-5.621],
  [4.524,5.495,0,-6.39,-5.117,18.14,5.369],
  [5.054,5.747,-4.457,-6.92,-5.243],
  [5.359,5.873,-4.583,-7.225,-5.747],
  [3.324,-6.125,6.3,-5.19,-5.747,16.94,7.259],
  [5.464,5.495,-4.205,-7.33,-6.251],
  [3.954,-5.999,0,-5.82,5.873],
  [4.239,7.007,-5.717,-6.105,-7.133,17.855,6.881],
  [4.934,7.007,-5.717,-6.32,-7.259],
  [6.909,7.385,0,-8.775,-7.385],
  [3.319,7.259,0,-5.185,-7.007,16.935,7.133],
  [5.664,-7.259,6.3,-7.53,7.007],
  [4.574,6.881,-5.591,-6.44,-7.385],
  [4.579,7.007,-5.717,-6.445,-7.133,18.195,7.007],
  [3.939,6.629,0,-5.805,-6.251],
  [4.404,7.259,-5.969,-6.27,-7.007],
  [4.539,7.637,-6.3,-6.405,-6.881,18.155,7.007],
  [4.524,6.881,0,-6.39,-7.385],
  [3.844,6.881,-5.591,-5.71,-6.755],
  [3.619,7.133,0,-5.485,-6.629,17.235,7.133],
  [3.569,7.385,0,-5.435,-7.007],
  [3.339,6.503,0,-5.205,-6.629]
]
function fixtures(D){
  for(const q of arms){
    const [u,v,span,a,b,s,t]=stations[q.id]
    function put(ds,w,kind,reach=0){
      const station=q.s+ds+w*q.skew,p=D.frame(station)
      const x=p.x-p.dz*w,z=p.z+p.dx*w
      const ry=Math.atan2(-p.dx,-p.dz)
      const r=[x,z,'driveHead',ry,[kind,Math.sign(w),reach,q.id]]
      record(x,z).fixtures.push(r)
    }
    put(u,v,1,span);put(a,b,2)
    if(s!=null)put(s,t,3)
  }
}

// New stencils share the borough atlas. Coordinates below use its 512 px
// base unit to match the original bike and sharrow icons in the left pane.
function atlas(c){
  c.save();c.translate(512,0)
  c.fillStyle=c.strokeStyle='white'
  function word(t,x,y,w,h){
    c.save()
    c.textAlign='center';c.textBaseline='middle'
    c.font='700 78px Arial'
    c.translate(x,y);c.scale(1,h/58)
    if(h>60){
      const step=216/t.length
      for(let i=0;i<t.length;i++)c.fillText(t[i],(i+.5-t.length*.5)*step,3,32)
    }else c.fillText(t,0,3,w)
    c.restore()
  }
  // Messages are read on approach, with STOP at the upstream end.
  for(const [i,label] of ['PEDS','FOR','STOP'].entries())word(label,128,46+86*i,221,64)
  word('LOOK!',128,307,155,52)
  for(const dir of [1,-1]){
     c.save();c.translate(128,308);c.scale(dir,1)
     c.fillRect(80,-5,25,10)
     c.beginPath();c.moveTo(116,0);c.lineTo(97,-17);c.lineTo(98,17);c.closePath();c.fill()
     c.restore()
  }
  c.translate(8,362)
  c.beginPath();c.arc(62,15,12.5,0,Math.PI*2);c.fill()
  c.lineCap=c.lineJoin='round'
  function line(w,...ps){
     c.lineWidth=w;c.beginPath()
     for(let i=0;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1])
     c.stroke()
  }
  line(20,58,39,50,79);line(14,50,78,67,100,80,132)
  line(14,50,79,40,108,15,130)
  line(12,53,37,29,52,24,76);line(12,60,41,76,64,94,73)
  c.restore()
}
const stencil={
   walker:[515,360,116,148],slow:[3,351,250,147],fast:[259,257,250,251],
   stop:[515,6,250,255],look:[516,269,248,77]
}
const rumble=[2804.7,3673.5,5914.2,5946.2]
const message=q=>[4,6,12,16,18,22,24,27,29,31,33,37,39,42].includes(q.id)
const lane=-1.73,flex=1.10,span=160
const tile=(x,z)=>floor(x/span)*4096+floor(z/span)
const cells=new Map(),compiled=new WeakMap()
function record(x,z){
  const id=tile(x,z)
  let c=cells.get(id)
  if(!c)cells.set(id,c={id,segments:[],crossings:[],symbols:[],rumble:[],returns:[],fixtures:[]})
  return c
}
// The outside white line should flow through minor changes in survey
// clearance without following each short turn pocket. The hydraulic
// width still leaves 30 cm of asphalt beyond its outer edge.
const shoulder=(D,s)=>{
  const [a,b,c,d,e]=[-8,-4,0,4,8].map(t=>D.frame(s+t).right)
  return min(s>=5232&&s<=5257?4.03:6.02,c-.41,(a+3*b+4*c+3*d+e)/12-.56,b-.24,d-.24)
}
let built=null,stride=0
function init(D){
  if(built===D)return
  cells.clear();built=D
  const count=round(D.length/2.4384)
  stride=D.length/count
  const radii=new Float32Array(count)
  for(let i=0,r={};i<count;i++)radii[i]=D.frame(i*stride,r).right
  const outer=i=>{
    const j=(i+count)%count,s=i*stride
    let a=radii[(j+count-3)%count],b=radii[(j+count-2)%count],c=radii[j],d=radii[(j+2)%count],e=radii[(j+3)%count]
    return min(s>=5232&&s<=5257?4.03:6.02,c-.41,(a+3*b+4*c+3*d+e)/12-.56,b-.24,d-.24)
  }
  const skip=arms.map(q=>[q.s-q.width*.5-abs(q.skew)*7-(message(q)?10.74:4.19),q.s+q.width*.5+abs(q.skew)*7])
  for(let s of rumble)skip.push([s-2.71,s+2.71])
  skip.sort((a,b)=>a[0]-b[0])
  let k=0
  function clear(s,r){
    while(k<skip.length&&skip[k][1]<s-r)k++
    return k===skip.length||skip[k][0]>s+r
  }
  // Use circular station arithmetic. At the Harlem end the last paired
  // line reaches the exact first cross section even after a tile reload.
  let right=outer(0)
  for(let i=0;i<count;i++){
    const s=i*stride,t=(i+1)*stride,v=(s+t)*.5
    const next=outer(i+1)
    record(...D.spot(v)).segments.push([s,right,next,clear(v,.52)])
    right=next
  }
  k=0
  const stamps=round(D.length/72)
  for(let i=0;i<stamps;i++){
    const s=(i+.45)*D.length/stamps
    if(clear(s,5.4))record(...D.spot(s)).symbols.push(s)
  }
  for(let q of arms)record(...D.spot(q.s)).crossings.push(q)
  fixtures(D)
  for(let s of rumble)record(...D.spot(s)).rumble.push(s)
  for(const row of landings){
    const [x,z]=row
    for(let i=floor((x-3)/span);i<=floor((x+3)/span);i++)for(let j=floor((z-3)/span);j<=floor((z+3)/span);j++)
      record(i*span,j*span).returns.push(row)
  }
}
// Only the projected portions of historic bicycle, vehicle and dashed
// lane records on the Drives are superseded. Branch arms stay untouched.
function keep(row){
  const [x,z,type]=row
  if(type!==2&&type!==3&&type!==4&&type!==6)return true
  // Superseded by the second arm across the Terrace slip lane.
  if(z===-6199.13&&x===-688.75||z===-6200.03&&x===-691.29)return false
  const D=host.ParkDrive,pos=D.local(x,z)
  if(!pos)return true
  const [s,v]=pos,F=D.frame(s)
  return abs(v)>(v>0?F.right:F.left)+2
}

// Two short aprons join the kerb to the existing paved path at its
// recorded corner. Split both boundary edges at the shoulders of the
// apron to avoid duplicate faces and visible risers across the walk.
const aprons=[
  [-1328.62884,-6363.14304,1.873896,1.62,-1325.84,-6363.67],
  [-768.34834,-6238.91225,5.436291,1.24,-769.64,-6237.91]
]
const joined=new WeakMap()
function bridgePaths(c){
  const g=c.data?.g
  if(!g)return
  const row=aprons.find(([x,z])=>tile(x,z)===tile(c.x,c.z))
  if(!row)return
  let out=joined.get(g)
  if(!out){
    const [X,Z,r,half,x,z]=row,i=sin(r),j=cos(r)
    out=g.map(([layer,p,I,E],n)=>{
      if(layer!==1)return g[n]
      const match=u=>abs(p[u*2]+100*(c.x-x))<.03&&abs(p[u*2+1]+100*(c.z-z))<.03
      const P=p.slice(),index=I.slice(),sides=[]
      let L,R,B
      for(let k=0;k<E.length;k+=2){
        const a=E[k],b=E[k+1]
        if(match(b)){L=a;B=b}
        else if(match(a)){R=b;B=a}
        else sides.push(a,b)
      }
      if(L==null||R==null)return g[n]
      const xt=100*(X-c.x),zt=100*(Z-c.z)
      const along=u=>((p[2*u]-xt)*j-(p[2*u+1]-zt)*i)*.01
      function back(a,d){
        const t=(d-along(B))/(along(a)-along(B))
        if(!(t>0&&t<1))return null
        return P.push(p[2*B]*(1-t)+p[2*a]*t,p[2*B+1]*(1-t)+p[2*a+1]*t)/2-1
      }
      const front=d=>P.push(xt+100*(d*j+.012*i),zt+100*(-d*i+.012*j))/2-1
      const l=back(L,-half),v=back(R,half),a=front(-half),b=front(half)
      if(l==null||v==null)return g[n]
      index.push(a,l,B,a,B,b,b,B,v)
      sides.push(L,l,l,a,a,b,b,v,v,R)
      return [1,P,index,sides]
    })
    joined.set(g,out);joined.set(out,out)
  }
  if(g!==out){c.data={...c.data,g:out};c.groundAt=null}
}
// The north edge of this small median is two metres from its other
// face. A level cut and two sets of warning dots fit the refuge without
// superimposing two opposing curb ramps in that short space.
const terrace={
   x:-699.769939,z:-6195.484737,a:.83493550047,b:-.55034780825,lo:5.19,hi:7.67,
   point(u,v){return [this.x+this.a*u-this.b*v,this.z+this.b*u+this.a*v]},
   local(x,z){return [(x-this.x)*this.a+(z-this.z)*this.b,(z-this.z)*this.a-(x-this.x)*this.b]}
}
terrace.point=terrace.point.bind(terrace);terrace.local=terrace.local.bind(terrace)
const island=[terrace],excavated=new WeakMap()
function median(c){return c.x===-800&&c.z===-6240?island:null}
function join(c,cut){
  const refuge=median(c),foot=c.x===-1440&&c.z===-8320
  if(!refuge&&!foot||refuge&&!cut)return
  const g=c.data.g
  if(!g)return
  let out=excavated.get(g)
  if(!out){
    if(refuge)out=cut(c,g,terrace)
    else{
      // The short outer landing immediately south of the transverse is
      // a waiting pad, not a straight path across the planted bank.
      out=g.map(([layer,p,I,S],j)=>{
        if(layer!==1)return g[j]
        const r=-1.547905,i=sin(r),h=cos(r),a=p.length/2
        const pt=(u,v)=>[100*(-1371.80504-c.x+h*u+i*v),100*(-8205.2599-c.z-i*u+h*v)]
        const P=p.concat(pt(-1.96,.021),pt(-1.96,2.14),pt(-1.53,2.57),pt(1.53,2.57),pt(1.96,2.14),pt(1.96,.021))
        const ids=I.slice(),sides=S.slice()
        for(let j=1;j<=4;j++)ids.push(a,a+j,a+j+1)
        for(let j=0;j<6;j++)sides.push(a+j,a+(j+1)%6)
        return [1,P,ids,sides]
      })
    }
    excavated.set(g,out);excavated.set(out,out)
  }
  if(g!==out){c.data={...c.data,g:out};c.groundAt=null}
}
function prepare(c,cut){
  const D=host.ParkDrive
  if(!D||!c.data||c.x< -1600||c.x> -480||c.z< -9440||c.z> -5120)return
  init(D);bridgePaths(c);join(c,cut)
  const f=cells.get(tile(c.x,c.z)),data=c.data,d=data.d
  if(!f&&!d?.m)return
  let out=compiled.get(d)
  if(!out){
    const original=d?.m||[]
    let m=original.filter(keep)
    if(f?.segments.length||f?.symbols.length||f?.crossings.length||f?.rumble.length){
      // Index only. All actual lane geometry is evaluated in drive metres,
      // including over the transverse underpasses.
      const x=c.x+6.5,z=c.z+5.5
      m.push([x,z,12,0,1,1,f.id])
    }
    if(!f?.fixtures.length&&m.length===original.length&&m.every((r,i)=>r===original[i]))return
    out={...d,m}
    if(f?.fixtures.length)out.f=(d?.f||[]).concat(f.fixtures)
    if(d)compiled.set(d,out)
    compiled.set(out,out)
  }
  if(d!==out)c.data={...data,d:out}
}
function fit(c,broad){
  const f=cells.get(tile(c.x,c.z))
  if(!f)return
  for(const [x,z,angle,modules] of f.returns){
    const shared=tile(x,z)!==f.id
    const r=broad(x,z,angle,1,modules===1?[0]:[-.5,.5],false,shared,.08)
    r.park=true
  }
}

// Emit directly into the existing road-marking batch. A lane is a chain
// of shared-edge quadrilaterals, not a succession of overlapping boxes.
// Intersect each with the same relief planes as the surface underneath.
function draw(k,id,detail,{xyz,normal,tints,uv,idx,panel}){
  const D=host.ParkDrive,cell=cells.get(id)
  if(!cell||!D)return
  const relief=k.height?.polygon
  let age=.23
  function quad(poly,glyph=false,y=0,smooth=false,green=false,zebra=null){
    const [[x,z],[ax,az],[bx,bz],[cx,cz]]=poly
    const A=cx-x,B=cz-z,U=ax-x,V=az-z
    const det=A*V-B*U
    if(det<.0001)return
    const l=hypot(A,B),w=hypot(U,V)
    const mask=stencil[glyph]
    const fade=.784-.115*age,red=fade*(green?.389:.922),g=fade*(green?.783:.932),b=fade*(green?.53:.862)
    function emit(piece){
      const base=xyz.length/3
      for(let i=0;i<piece.length;i++){
        const [X,Z]=piece[i]
        xyz.push(X,k.height?D.height(k,X,Z)+.0016:-.1434,Z)
        normal.push(0,1,0);tints.push(red,g,b)
        const dx=X-x,dz=Z-z
        const p=(dx*V-dz*U)/det
        // Use the actual outside width at this station on tapered lines.
        const denominator=det+p*((bz-az)*A-(bx-ax)*B)
        const r=(A*dz-B*dx)/denominator
        if(mask)uv.push((mask[0]+r*mask[2])/512,1-(mask[1]+(1-p)*mask[3])/512)
        else uv.push(.117+(y+(r-.5)*w)*.0025,.823+.125*age)
        if(zebra)panel.push(zebra[0]+zebra[1]*p,(r-.5)*w,zebra[2],w*.5)
        else panel.push((p-.5)*l,(r-.5)*w,smooth?l+1:l*.5,w*.5)
        if(i>=2){
          // Quantisation can invert a submillimetre corner at the north
          // end of the park. Test the actual Float32 upload coordinates.
          const dx=Math.fround(X)-Math.fround(xyz[3*base])
          const dz=Math.fround(Z)-Math.fround(xyz[3*base+2])
          const x1=Math.fround(piece[i-1][0])-Math.fround(xyz[3*base])
          const z1=Math.fround(piece[i-1][1])-Math.fround(xyz[3*base+2])
          if(z1*dx>x1*dz)idx.push(base,base+i-1,base+i)
        }
      }
    }
    if(relief)relief(poly,emit);else emit(poly)
  }
  const step=stride
  function ribbon(a,b,u,v,w,t,continuous=false,color=false){
     quad([D.spot(a,u),D.spot(a,v),D.spot(b,t),D.spot(b,w)],false,(u+v+w+t)*.25,continuous,color)
  }
  function straight(s,v,l,w,glyph,angle=0){
    const f=D.frame(s),x=f.x-f.dz*v,z=f.z+f.dx*v
    const a=f.dx*cos(angle)-f.dz*sin(angle),b=f.dz*cos(angle)+f.dx*sin(angle)
    const point=(r,t)=>[x+a*r-b*t,z+b*r+a*t]
    quad([point(-l*.5,-w*.5),point(-l*.5,w*.5),point(l*.5,w*.5),point(l*.5,-w*.5)],glyph,v)
  }
  for(const [s,R,S,dashed] of cell.segments){
    age=.27+.137*sin((s+45)*.037)
    const t=s+step,m=s+.5*step
    ribbon(s,t,lane-.168,lane-.053,lane-.168,lane-.053,true)
    ribbon(s,t,lane+.053,lane+.168,lane+.053,lane+.168,true)
    // The outer shoulder opens at the Terrace Drive merge.
    if(t<5906||s>5972)ribbon(s,t,R-.055,R+.055,S-.055,S+.055,true)
    if(dashed)ribbon(m-.415,m+.415,flex-.076,flex+.076,flex-.076,flex+.076)
  }
  for(const q of cell.crossings){
    const {s,width,skew}=q
    age=.207+.19*abs(sin(s*2.56))
    const a=lane+.397,b=min(q.outer-.24,shoulder(D,s)-.348),n=round((b-a)/.895)
    for(let i=0;i<=n;i++){
      const v=a+(b-a)*i/n
      const j=ceil(width/2.42)
      for(let h=0;h<j;h++){
        const from=s+skew*v+width*(h/j-.5),to=from+width/j
        quad([D.spot(from,v-.1524),D.spot(from,v+.1524),D.spot(to,v+.1524),D.spot(to,v-.1524)],
             false,v,false,false,[width*(h/j-.5),width/j,width*.5])
      }
    }
    if(q.id===28){
       for(let j=0;j<=5;j++){
         const u=8.56+4.22*j/5,r=.289+.374*j/5
         const point=(v,t)=>terrace.point(u+r*v+t,v)
         quad([point(-1.92,-.156),point(1.92,-.156),point(1.92,.156),point(-1.92,.156)],false,u)
       }
    }
    // The hold line is the same skew and chainage as the movement
    // controller's hold(). Divide across S bends instead of bowing it.
    const first=lane+.312,last=shoulder(D,q.hold(2))-.162
    for(let i=0;i<5;i++){
      const u=first+(last-first)*i/5,v=first+(last-first)*(i+1)/5
      quad([D.spot(q.hold(u)-.21,u),D.spot(q.hold(v)-.21,v),
            D.spot(q.hold(v)+.21,v),D.spot(q.hold(u)+.21,u)],false,(u+v)*.5)
    }
    if(!detail){
      straight(s+skew*(lane-.61),lane-.61,.468,1.73,'look',Math.PI*.5)
      if(!message(q))continue
      const s0=q.hold(flex)-3.14
      const R=min(shoulder(D,s0-2.78),shoulder(D,s0+2.78))
      // One message in the slow lane and one in the fast lane.
      for(const [lo,hi] of [[first,flex-.058],[flex+.058,R-.036]]){
         const v=(lo+hi)*.5
         straight(q.hold(v)-3.14,v,4.51,min(2.52,(hi-lo)*.924),'stop')
      }
    }
  }
  for(let s of cell.rumble){
    const u=lane+.287,b=min(shoulder(D,s-2.5),shoulder(D,s+2.5))-.18
    for(let n=-3;n<=3;n++)straight(s+n*.676,(u+b)*.5,.123,b-u)
  }
  if(!detail)for(let s of cell.symbols){
    age=.255+.134*sin(s*.157)
    const lw=min(4.88,D.frame(s).left-.29,D.frame(s-1).left-.22,D.frame(s+1).left-.22)
    const rw=shoulder(D,s)-.12,p=lw+lane-.226
    const l=min(1.715,p*1.16),w=min(.762,p*.405)
    straight(s,-lw+.255*p,l,w,'walker',Math.PI)
    straight(s,-lw+.759*p,l,w,'walker')
    straight(s,(flex+lane)*.5,1.421,1.086,'slow')
    straight(s,(rw+flex)*.5,2.38,1.123,'fast')
  }
}

host.CityDrivePaint={arms,atlas,draw,prepare,fit,median,
  get posts(){
     if(!host.ParkDrive)return []
     init(host.ParkDrive)
     return Array.from(cells.values()).flatMap(c=>c.fixtures)
  }
}
})(typeof window==='undefined'?globalThis:window)
