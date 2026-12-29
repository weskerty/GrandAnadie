'use strict'
// A new, original carriage and four-beat draft horse for the lower loop.
// Road coordinates and motion model in research/carriage.md.
;((host)=>{
 const {PI:pi,sin,cos,abs,hypot,floor,ceil,round,max,min,sqrt,atan2,acos,exp,pow,sign}=Math
 const TAU=pi*2,HALF=pi/2,S=[-1,1],clamp=(v,l=0,h=1)=>max(l,min(h,v))
 const mix=(x,z,t)=>x+(z-x)*t,smooth=t=>(t=clamp(t),t*t*(3-2*t))
 const OX=-496.38786226276,OZ=-5127.84378782775,A=.06274657313916,C=cos(A),D=sin(A)
 const world=(x,z)=>[OX+C*x+D*z,OZ+C*z-D*x]
 const park=(x,z)=>[C*(x-OX)-D*(z-OZ),D*(x-OX)+C*(z-OZ)]
 const radius=14.845,origin=pi+.394
 const turn=a=>world(-512.34+radius*sin(a),-1079.38+radius*cos(a))
 const centre=world(-512.34,-1079.38),stop=turn(origin)
 const lane=s=>2.55-.251*smooth((abs(s-4884.12)-31)/-17)
 const junctionW=3734,junctionE=5996
 const terrace=[
   [-1217.54,-6085.22],[-1211,-6087.12],[-1203.79,-6089.92],[-1196.29,-6092.36],[-1188.85,-6094.48],
   [-1181.08,-6095.99],[-1173.37,-6096.94],[-1165.46,-6097.37],[-1157.61,-6097.2],[-1149.69,-6096.72],
   [-1141.86,-6095.65],[-1134.01,-6094.47],[-1126.28,-6092.6],[-1118.8,-6089.84],[-1111.74,-6086.63],
   [-1104.66,-6083.93],[-1097.17,-6081.19],[-1089.57,-6079.02],[-1081.99,-6077.34],[-1074.07,-6076.35],
   [-1066.11,-6076.05],[-1058.22,-6076.26],[-1050.3,-6077.3],[-1042.47,-6078.88],[-1034.81,-6081.15],
   [-1027.38,-6084.09],[-1020.23,-6087.63],[-1013.41,-6091.79],[-1007.05,-6096.61],[-1001,-6101.83],
   [-994.88,-6106.98],[-988.9,-6112.28],[-983.01,-6117.68],[-977.04,-6122.99],[-970.84,-6128.03],
   [-964.23,-6132.51],[-957.08,-6136.06],[-949.6,-6138.84],[-941.98,-6141.26],[-934.31,-6143.5],
   [-926.61,-6145.66],[-918.9,-6147.78],[-911.19,-6149.86],[-903.52,-6152.1],[-895.87,-6154.41],
   [-888.21,-6156.69],[-880.5,-6158.82],[-872.77,-6160.83],[-865,-6162.74],[-857.21,-6164.51],
   [-849.38,-6166.13],[-841.52,-6167.58],[-833.65,-6168.97],[-825.82,-6170.58],[-818.03,-6172.33],
   [-810.63,-6175.15],[-803.78,-6179.24],[-797.32,-6183.94],[-791.27,-6189.16],[-785.67,-6194.84],
   [-780.23,-6200.45],[-774.11,-6205.54],[-767.39,-6209.84],[-760.17,-6213.14],[-752.6,-6215.52],
   [-744.79,-6217.2],[-736.95,-6218.23],[-732.64,-6218.44]
 ]
 function crossing(t) {
    const [x,z]=terrace[t],[u,v]=terrace[t-1],[m,n]=terrace[t+1]
    const r=1.665/hypot(n-v,m-u)
    return [x+r*(n-v),z-r*(m-u)]
 }
 function route(){
    const drive=host.ParkDrive
    if(!drive)return null
    const pts=[],dist=[0],unit=[]
    function add(a,...b){pts.push(b.length?world(a,b[0]):a)}
    // Fixed route through the two narrow lanes avoids sidewalks and
    // the planted island. The turn stays inside the waiting pedicabs.
    for(let j=0;j<7;j++)add(turn(origin+j*(4.738-origin)/6))
    add(-526.691,-1075.26);add(-525.033,-1069.83);add(-522.951,-1064.05)
    add(-521.638,-1058.72);add(-521.276,-1052);add(-521.36,-1045.1)
    add(-522.63,-1037.17);add(-525.073,-1029.77);add(-528.371,-1022.72)
    add(-532.78,-1017.01);add(-539.526,-1010.769);add(-547.16,-1006.184)
    add(-553.71,-1003.367);add(-560.221,-1002.413)
    for(let i=12;i>=2;i--)add(crossing(i))
    add(-652.315,-1005.172);add(-658.179,-1003.905)
    const west=pts.length
    const count=ceil((junctionE-junctionW)/1.215),ds=(junctionE-junctionW)/count
    for(let j=0;j<=count;j++){
       const t=junctionW+j*ds
       add(drive.spot(t,lane(t)))
    }
    const east=pts.length-1
    add(-165.281,-1104.11);add(-170.392,-1104.984)
    for(let i=65;i>=31;i--)add(crossing(i))
    add(-436.925,-1010.981);add(-443.517,-1008.716)
    add(-449.575,-1009.335);add(-455.265,-1012.049);add(-463.243,-1016.768)
    add(-470.974,-1022.452);add(-478.068,-1029.04);add(-484.709,-1036.64)
    add(-489.569,-1044.204);add(-492.632,-1052.268);add(-495.452,-1060.364)
    add(-497.027,-1068.762);add(-497.384,-1075.024)
    for(let j=0;j<11;j++)add(turn(HALF+j*(origin-HALF)/11))
    const n=pts.length
    let total=0
    for(let i=0;i<n;i++){
       const a=pts[i],b=pts[(i+1)%n]
       const dx=b[0]-a[0],dz=b[1]-a[1],d=hypot(dx,dz)
       total+=d;dist.push(total);unit.push([dx/d,dz/d])
    }
    // Use normalized bisectors across the Drive joins. This keeps cart
    // steering independent of the park's projected coordinate axes.
    const tangents=unit.map(([x,z],i)=>{
       const [u,v]=unit[(i+n-1)%n],r=1/hypot(x+u,z+v)
       return [(x+u)*r,(z+v)*r]
    })
    for(let [i,s]of [[west,junctionW],[east,junctionE]]){
       const a=drive.spot(s-.019,lane(s)),b=drive.spot(s+.019,lane(s))
       const x=b[0]-a[0],z=b[1]-a[1],r=1/hypot(x,z)
       tangents[i]=[x*r,z*r]
    }
    function frame(s,out={}){
       s=s<0||s>=total?((s%total)+total)%total:s
       let i=0,j=n
       while(i+1<j){const k=(i+j)>>1;if(dist[k]<=s)i=k;else j=k}
       const a=pts[i],b=pts[j%n],u=tangents[i],v=tangents[j%n]
       const d=dist[j]-dist[i],t=(s-dist[i])/d,w=1-t,curve=t*t*(3-2*t),V=t*w
       out.x=mix(a[0],b[0],curve)+d*V*(u[0]*w-v[0]*t)
       out.z=mix(a[1],b[1],curve)+d*V*(u[1]*w-v[1]*t)
       const f=w*(1-3*t),g=t*(3*t-2),h=6*V/d
       const dx=(b[0]-a[0])*h+f*u[0]+g*v[0],dz=(b[1]-a[1])*h+f*u[1]+g*v[1],r=1/hypot(dx,dz)
       out.dx=dx*r;out.dz=dz*r
       out.p=i>=west&&i<east?junctionW+(i-west+t)*ds:null
       return out
    }
    function at(s,v=0){
       const p=frame(s)
       return [p.x-v*p.dz,p.z+v*p.dx]
    }
    function station(t){
       const j=clamp((t-junctionW)/ds,0,count-.0000001),i=floor(j)
       return mix(dist[west+i],dist[west+i+1],j-i)
    }
    return {at,frame,length:total,drive:station,from:dist[west],to:dist[east],lane}
 }
 let path
 const current=new Set()
 const H=3.154,front=.837,rear=-.91,tip=H+1.564,tail=1.398
 const hoofs=[]
 for(let side of S)for(let fore of [false,true]){
    const x=side*(fore?.184:.202),z=H+(fore?.636:-.769)
    const j=(fore?'fore':'hind')+(side<0?'R':'L')
    // Rest pose. Upper shoulder/hip, elbow/stifle, carpus/hock,
    // fetlock, coronary band and sole reference, in metres.
    const a=[x,fore?1.327:1.295,H+(fore?.581:-.737)]
    const b=[x,fore?.963:.918,H+(fore?.49:-.468)]
    const c=[x,fore?.589:.572,H+(fore?.637:-.77)]
    const d=[x,fore?.224:.227,z-.043]
    const e=[x,.107,z+.002]
    const f=[x,0,z+.024]
    hoofs.push({side,fore,x,z,j,a,b,c,d,e,f})
 }
 function floorY(k,x,z){
    if(abs(x-centre[0])<25&&abs(z-centre[1])<25){
       const [a,b]=park(x,z)
       const y=host.Landmarks?.cherryHill?.walk(a+530,b+1081)
       if(Number.isFinite(y))return y
    }
    return host.ParkDrive.height(k,x,z)
 }
 // A larger weight than the coach itself. Account for the front of the
 // horse when checking the stop bar and the rear when clearing a walk.
 function control(k,track){
    const row={s:0,speed:0,phase:0,t:0,rolling:0,action:'pulling away'}
    const crossings=[],zones=[]
    function reset(u){
       row.s=u;row.speed=0;row.phase=0;row.t=0;row.rolling=0;row.action='pulling away'
       crossings.length=0
       for(const arm of host.CityDrivePaint?.arms||[]){
          if(arm.s<=junctionW||arm.s>=junctionE)continue
          const v=lane(arm.s),hold=arm.hold?.(v)??arm.s+v*arm.skew-arm.width*.5-3.15
          const a=track.drive(hold)-tip-.25,b=track.drive(hold+arm.width+3.34)+tail+.56
          crossings.push({arm,a,b})
       }
       zones.length=0
       for(let t of [204,2489])zones.push({t,yield:false})
    }
    const braking=v=>v*.32+v*v/(2*1.71)
    function approach(arm){
       if(!current.has(row))return false
       const station=arm?.s??arm
       for(const c of crossings)if(c.arm===arm||abs(station-c.arm.s)<.01){
          if(row.s<c.a-.06&&c.arm.active)return false
          return row.s>=c.a-braking(row.speed)-.32&&row.s<c.b+.12
       }
       return false
    }
    function advance(dt,multiplier){
       const p=row.s,v=row.speed
       const limit=multiplier>1.184?4.08:1.82
          let desired=limit
       if(p<132||p>2767||abs(p-track.from)<14||abs(p-track.to)<19)
          desired=min(desired,2.164+.32*sin(.113*p-.36))
       else if(p<155||p>2755||abs(p-track.from)<22||abs(p-track.to)<27)
          desired=min(desired,3.16)
       const q=track.frame(p+3.41)
       desired*=1+.022*sin(row.t*1.2343)-.019*cos(p*.131)
       let wait=track.length-p,action='arriving'
       for(let c of crossings){
          if(c.b<p||c.a>p+18)continue
          desired=min(desired,2.44+.188*max(0,c.a-p-4))
          if(c.arm.active&&c.a-p>=-.008&&c.a-p<wait){wait=max(0,c.a-p);action='crosswalk'}
       }
       for(let zone of zones){
          const d=zone.t-p
          if(d<-.008||d>15)continue
          if(k.walkers?.bikes?.carriageClear?.(zone.t)===false&&d<wait){wait=max(0,d);action='cyclists'}
       }
       desired=min(desired,sqrt(max(0,2*1.51*wait)))
       const h=floorY(k,q.x,q.z)-floorY(k,...track.at(p+1.4))
       desired*=clamp(1-h*.371,.8,1.086)
       const next=v+clamp(desired-v,-1.87*dt,.981*dt)
       const ds=min(wait,.5*(next+v)*dt)
       row.s+=ds;row.t+=dt
       row.speed=wait-ds<.00001?0:next
       const trot=smooth((.5*(v+next)-2.21)/1.132)
       const L=mix(1.862,2.758,trot)*(.843+.157*smooth(next/1.427))
       row.phase+=ds/L
       row.rolling+=ds
       row.action=wait<.157?action:row.speed>2.85?'trot':'walk'
       return {ds,L,trot}
    }
    return {advance,reset,approach,row}
 }
 // Flat bone palette in the moving carriage frame. All joints share the
 // same rest frame. Vertices around a joint have two weights so a bent
 // hock or pastern has a continuous contour through the gait cycle.
 function skeleton(k,track){
    const {T}=k,{Vector3:V,Matrix4:M,Quaternion:Q,Euler:E}=T
    const bones=[],index={},B={}
    function bone(id){
       if(index[id]!==undefined)return index[id]
       const n=index[id]=bones.length,b=new T.Bone()
       bones.push(b);b.name=id;b.matrixAutoUpdate=false
       B[id]=b.matrix
       return n
    }
    for(let id of ['cab','box','hat','chest','head','tail','lock'])bone(id)
    for(let i=0;i<4;i++)bone('wheel'+i)
    for(let h of S){bone('ear'+h);bone('lid'+h)}
    for(let {j}of hoofs)for(let part of ['leg','shin','ankle','pastern','hoof'])bone(j+part)
    const p0={},horse={},A=new M(),C=new M(),G=new M(),J=new M(),turn=new Q(),euler=new E()
    const P=new V(),R=new V(),L=new V(),K=new V(),U=new V(),D=new V()
    let yaw=0,base=0,sc=0,cc=0,ground=0
    function rigid(out,yaw=0,pitch=0,roll=0){
       return out.makeRotationFromEuler(euler.set(pitch,yaw,roll,'YXZ'))
    }
    function pivot(out,from,x,y,z,yaw,pitch,roll){
       rigid(out,yaw,pitch,roll)
       P.set(x,y,z);R.copy(P).applyMatrix4(out)
       out.setPosition(P.sub(R)).premultiply(from)
    }
    function orient(out,q,t,z){
       const x=(q.x-p0.x)*cc-(q.z-p0.z)*sc,d=(q.x-p0.x)*sc+(q.z-p0.z)*cc
       const u=.81,v=.654,r=atan2(q.dx,q.dz)
       const y=floorY(k,q.x,q.z)
       const a=floorY(k,q.x+u*q.dx,q.z+u*q.dz),b=floorY(k,q.x-u*q.dx,q.z-u*q.dz)
       const c=floorY(k,q.x+v*q.dz,q.z-v*q.dx),w=floorY(k,q.x-v*q.dz,q.z+v*q.dx)
       const pitch=-atan2(a-b,2*u),roll=atan2(c-w,2*v)
       rigid(out,r-yaw,pitch,roll)
       out.setPosition(P.set(0,0,-z).applyMatrix4(out).add(R.set(x,y-base,d)))
    }
    function world(x,y,z,out=new V()){
       return out.set(p0.x+cc*x+sc*z,base+y,p0.z-sc*x+cc*z)
    }
    function fit(out,a,b,c,d){
       P.fromArray(a);R.fromArray(b);K.fromArray(c);L.fromArray(d)
       U.subVectors(R,P);D.subVectors(L,K)
       const f=U.length(),g=D.length(),v=g/f-1
       U.normalize();D.normalize()
       // Scale along the segment alone. The volume of a fetlock and
       // the dimensions across a joint are independent of stride.
       out.makeRotationFromQuaternion(turn.setFromUnitVectors(U,D))
       const {x,y,z}=U
       A.set(1+v*x*x,v*x*y,v*x*z,0,v*y*x,1+v*y*y,v*y*z,0,v*z*x,v*z*y,1+v*z*z,0,0,0,0,1)
       out.multiply(A).setPosition(K.sub(P.applyMatrix4(out)))
    }
    const feet=hoofs.map(shape=>({shape,touch:0,down:true,u:0,phase:0,floor:new M()}))
    const wheelFloor=Array.from({length:4},()=>new M())
    function reset(s){
       for(let leg of feet){
          leg.touch=s+leg.shape.f[2];leg.down=true;leg.u=0;leg.phase=0;leg.target=null;leg.release=.62
       }
    }
    function gait(leg,row,trot,stride){
       const {fore,side,j,a,b,c,d,e,f}=leg.shape
       // Lateral four beat walk LH / LF / RH / RF and two diagonal
       // pairs in trot. A planted hoof stays at its contact station.
       const offset=(side<0?.5:0)+(fore?mix(.251,.5,trot):0)
       const phase=row.phase-offset-floor(row.phase-offset)
       const duty=mix(.626,.427,trot),active=smooth(row.speed/.483)
       const rest=row.s+f[2]
       if(active<.024){leg.touch=rest;leg.down=true;leg.target=null}
       const lift=active>0&&(phase>=duty||phase>.12&&(!leg.down||rest-leg.touch>.531))
       if(lift&&leg.down){
          leg.release=min(phase,duty);leg.down=false
       }
       const swing=lift?clamp((phase-leg.release)/(1-leg.release)):0,sine=sin(pi*swing)
       if(!lift&&!leg.down){
          leg.touch=leg.target??rest;leg.down=true
       }
       const aim=rest+active*stride*(1-phase+duty*.462)
       if(lift)leg.target=aim
       const x=f[0]+side*.035*sine*active
       // Smoothly attenuate an incomplete first or last step as the
       // horse draws up. In the steady part of stance this is constant.
       const t=rest+clamp(mix(leg.touch,aim,smooth(swing))-rest,fore?-.598:-.638,fore?.605:.541)*active
       const rise=(fore?.172:.131)*pow(sine,1.28)*active*(1+.331*trot)
       const kin=atan2(p0.dx,p0.dz)
       const contact=track.at(t,-x)
       const [wx,wz]=contact
       const y=floorY(k,wx,wz)
       const point=P.set((wx-p0.x)*cc-(wz-p0.z)*sc,y-base+rise,(wx-p0.x)*sc+(wz-p0.z)*cc)
       const tilt=track.frame(t)
       const pitch=-atan2(floorY(k,wx+.1*tilt.dx,wz+.1*tilt.dz)-floorY(k,wx-.1*tilt.dx,wz-.1*tilt.dz),.2)
       const roll=atan2(floorY(k,wx+.1*tilt.dz,wz-.1*tilt.dx)-floorY(k,wx-.1*tilt.dz,wz+.1*tilt.dx),.2)
       const toe=active*sine*(.211+.513*cos(pi*swing))
       const foot=B[j+'hoof']
       rigid(leg.floor,atan2(tilt.dx,tilt.dz)-kin,pitch,roll).setPosition(point)
       leg.floor.elements[13]-=rise
       rigid(foot,atan2(tilt.dx,tilt.dz)-kin,pitch+toe,roll)
       foot.setPosition(point.sub(R.fromArray(f).applyMatrix4(foot)))
       const E1=R.fromArray(e).applyMatrix4(foot).toArray()
       const D1=R.fromArray(d).applyMatrix4(foot).toArray()
       const T1=B.chest
       const A1=K.fromArray(a).applyMatrix4(T1).toArray()
       const B1=K.fromArray(b).applyMatrix4(T1).toArray()
       const u=t-rest
       B1[2]+=clamp(u,-.696,.696)*(fore?.622:.594)+rise*(fore?-.42:.604)
       B1[1]+=rise*.47-abs(u)*.082+(fore?.04:.02)*sine*active
       B1[0]+=side*.024*sine
       A1[2]+=u*.291;A1[1]-=.041*abs(u)
       const d1=hypot(A1[1]-B1[1],A1[2]-B1[2])
       const ratio=clamp(hypot(a[1]-b[1],a[2]-b[2])/d1,.803,1.239)
       A1[1]=mix(B1[1],A1[1],ratio);A1[2]=mix(B1[2],A1[2],ratio)
       // Two-link solver in the limb's sagittal plane. Knees fold
       // forward and hocks fold back, both with a spring at toe-off.
       const dz=D1[2]-B1[2],dy=D1[1]-B1[1],l=hypot(dz,dy)
       const m=hypot(c[1]-b[1],c[2]-b[2]),n=hypot(d[1]-c[1],d[2]-c[2])
       const g=clamp((m*m-n*n+l*l)/(2*l),.01,l-.01)
       const fwd=(fore?1:-1)*sqrt(max(.000014,m*m-g*g))
       const C1=[mix(B1[0],D1[0],.57),B1[1]+(g*dy+fwd*dz)/l,B1[2]+(g*dz-fwd*dy)/l]
       fit(B[j+'leg'],a,b,A1,B1)
       fit(B[j+'shin'],b,c,B1,C1)
       fit(B[j+'ankle'],c,d,C1,D1)
       fit(B[j+'pastern'],d,e,D1,E1)
       leg.u=u;leg.phase=phase;leg.rise=rise;leg.y=y;leg.x=wx;leg.z=wz
    }
    function pose(row,t){
       const {s,speed,phase}=row
       track.frame(s,p0);track.frame(s+H,horse)
       yaw=atan2(p0.dx,p0.dz);cc=p0.dz;sc=p0.dx;base=floorY(k,p0.x,p0.z)
       orient(B.cab,p0,s,0);orient(G,horse,s+H,H)
       const trot=smooth((speed-2.21)/1.132),active=smooth(speed/.483)
       const stride=mix(1.862,2.758,trot)*(.843+.157*smooth(speed/1.427))
       const wave=TAU*phase,beat=wave*2
       const body=active*mix(.014*cos(beat-2.61),.033*cos(beat-5.81),trot)
       const sway=(1.-.87*trot)*active*sin(wave-.133)
       const still=(1-active),breathe=.0047*sin(t*1.712)
       const neck=active*.056*sin(beat+.57)+.037*still*cos(.914*t)
       const glance=still*(.106*sin(.728*t)+.062*cos(1.702*t))+.017*sway
       const dip=still*pow(max(0,cos(.518*t+.4)),12)
       C.copy(G);C.elements[13]+=body+breathe
       pivot(B.chest,C,0,1.13,H,.017*sway,.019*cos(beat)*active,.021*sway)
       pivot(B.head,B.chest,0,1.612,H+.597,glance,.232*dip+neck,.023*sin(1.89*t))
       for(let side of S){
          const flick=pow(max(0,cos(2.428*t+side*1.16)),11)
          pivot(B['ear'+side],B.head,side*.072,1.979,H+.986,side*.411*flick,.268*flick,.172*side*flick)
          const blink=pow(max(0,cos(1.47*t+.4)),247)
          pivot(B['lid'+side],B.head,side*.139,1.832,H+1.188,0,0,.09*blink)
       }
       const swish=pow(max(0,cos(1.039*t)),3)*sin(4.7*t)
       pivot(B.tail,B.chest,0,1.494,H-.831,0,.032+.066*active,.077*sin(wave)+.114*swish)
       pivot(B.lock,B.tail,0,.976,H-1.054,0,.061*active*cos(wave-.7),.371*swish+.059*sin(wave-1.191))
       pivot(B.box,B.cab,0,.997,.769,0,.012*body+.0072*active*sin(beat+.24),.0123*sin(wave+.67))
       pivot(B.hat,B.box,.17,1.691,.678,.111*sin(t*.67),.044*still*sin(t*1.41),.013*sin(t*1.1))
       for(let f of feet)gait(f,row,trot,stride)
       let i=0
       const a=track.frame(s+front),b=track.frame(s+rear)
       const steer=atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)
       for(let frontPair of [false,true])for(let side of S){
          const z=frontPair?front:rear,r=frontPair?.431:.557,x=side*(frontPair?.697:.722)
          const wheel=B['wheel'+i++]
          pivot(J,B.cab,0,0,z,frontPair?steer:0,0,0)
          pivot(wheel,J,x,r,z,0,row.rolling/r,0)
          P.set(x,0,z).applyMatrix4(J)
          world(P.x,P.y,P.z,R)
          const correction=floorY(k,R.x,R.z)-R.y
          wheel.elements[13]+=correction
          P.y+=correction
          wheelFloor[i-1].copy(J).setPosition(P)
       }
    }
    function apply(mesh){
       mesh.position.set(p0.x,base,p0.z)
       mesh.rotation.y=yaw
       mesh.updateMatrixWorld(true)
    }
    function point(id,x,y,z){
       P.set(x,y,z).applyMatrix4(B[id])
       return world(P.x,P.y,P.z)
    }
    return {bones,index,B,feet,pose,apply,reset,point,world,horseFloor:G,wheelFloor,get yaw(){return yaw},get base(){return base}}
 }
 // Ambient occlusion remains under the coach even in the shade of a tree.
 // Reuse the fitted wheel and shoe contacts, including the road's grade.
 // Each raised hoof loses its contact progressively through the swing.
 function contacts(T,rig){
    const g=new T.BufferGeometry(),n=12,size=10*(n+1),ix=[]
    const p=new T.BufferAttribute(new Float32Array(size*3),3).setUsage(T.DynamicDrawUsage)
    const c=new T.BufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage)
    const unit=Array.from({length:n},(_,i)=>[cos(TAU*i/n),-sin(TAU*i/n)])
    for(let i=0;i<size;i++)c.setXYZW(i,.002,.003,.005,0)
    for(let i=0;i<size;i+=n+1)for(let j=0;j<n;j++)ix.push(i,i+1+j,i+1+(j+1)%n)
    g.setAttribute('position',p);g.setAttribute('color',c);g.setIndex(ix)
    g.boundingSphere=new T.Sphere(new T.Vector3(0,0,1.6),4)
    const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false})
    const obj=new T.Mesh(g,m),v=new T.Vector3()
    obj.name='Pavement · carriage contact';obj.matrixAutoUpdate=false
    let at=0
    function shadow(frame,w,d,alpha,offset=.007){
       const e=frame.elements
       p.setXYZ(at,v.x,v.y+offset,v.z);c.setW(at++,alpha)
       for(let j=0;j<n;j++){
          const x=w*unit[j][0],z=d*unit[j][1]
          p.setXYZ(at++,v.x+e[0]*x+e[8]*z,v.y+offset+e[1]*x+e[9]*z,v.z+e[2]*x+e[10]*z)
       }
    }
    function update(body){
       const {B,feet,horseFloor,wheelFloor}=rig
       at=0
       v.set(0,0,0).applyMatrix4(B.cab);shadow(B.cab,1.1,1.82,.286,.014)
       v.set(0,0,H).applyMatrix4(horseFloor);shadow(horseFloor,.785,1.389,.199,.014)
       for(const leg of feet){
          v.setFromMatrixPosition(leg.floor)
          const h=leg.rise
          shadow(leg.floor,.196+h*.487,.236+h*.49,.566/(1.+28.*h))
       }
       for(const frame of wheelFloor){
          v.setFromMatrixPosition(frame)
          shadow(frame,.139,.287,.68)
       }
       p.needsUpdate=c.needsUpdate=true
       obj.matrix.copy(body.matrix);obj.matrixWorldNeedsUpdate=true;obj.visible=true
    }
    return {obj,update,dispose(){obj.removeFromParent();m.dispose();g.dispose()}}
 }
 // A compact surface net through overlapping elliptical volumes gives
 // the horse a continuous hide. Work remains in short resumable slices.
 function* bayHorse(k){
    const {T}=k,d=k.eco?.0337:.0245
    const n=ceil(.471/d),nx=2*n+1,ny=ceil(2.093/d),nz=ceil(2.823/d),z0=-1.141
    const Z=nx*ny,count=Z*nz
    const field=new Float32Array(count).fill(1)
    // Each primitive uses its own elliptical frame. Positive off-axis
    // centres are mirrored for the paired shoulders, legs and cheeks.
    function ell(x,y,z,w,h,l,a=0,blend=.049){
       const wr=1/(w*w),hr=1/(h*h),lr=1/(l*l),r=min(w,h,l)
       const s=sin(a),c=cos(a)
       const padding=1+(blend+d*1.3)/r
       const zR=hypot(h*s,l*c)*padding,yR=hypot(h*c,l*s)*padding,xR=w*padding
       const L=max(0,ceil((x-xR)/d)),R=min(n,floor((x+xR)/d))
       const Y1=max(0,ceil((y-yR)/d)),Y2=min(ny-1,floor((y+yR)/d))
       const Z1=max(0,ceil((z-zR-z0)/d)),Z2=min(nz-1,floor((z+zR-z0)/d))
       for(let i=Z1;i<=Z2;i++){
          const v=z0+d*i-z
          for(let j=Y1;j<=Y2;j++){
             const u=d*j-y,Y=u*c+v*s,Zi=v*c-u*s,h2=Y*Y*hr+Zi*Zi*lr
             if(h2>padding*padding)continue
             let t=i*Z+j*nx+n+L
             for(let f=L;f<=R;f++,t++){
                const dx=d*f-x,b=(sqrt(h2+dx*dx*wr)-1)*r,a=field[t]
                const w=max(0,blend-abs(a-b))
                field[t]=field[t-2*f]=min(a,b)-.25*w*w/blend
             }
          }
       }
    }
    // Barrel, withers, croup, hindquarters, breast.
    ell(0,1.198,.068,.365,.415,.706,.027)
    ell(0,1.338,-.329,.289,.257,.51,.052,.088)
    ell(0,1.302,-.649,.32,.337,.364,.081,.112)
    ell(.141,1.231,-.714,.197,.359,.269,-.092,.085)
    yield
    ell(0,1.228,.452,.301,.446,.337,.14,.113)
    ell(.114,1.125,.49,.209,.358,.287,.317,.114)
    ell(.111,1.07,.619,.159,.283,.203,.14,.071)
    ell(0,1.194,.5,.272,.259,.242,.211,.071)
    // Crest, throat and upper neck.
    ell(0,1.428,.627,.232,.481,.314,.666,.101)
    ell(0,1.604,.783,.171,.438,.222,.618,.087)
    ell(0,1.788,.902,.137,.288,.185,.582,.077)
    ell(0,1.941,1.024,.11,.107,.104,.592,.068)
    yield
    // Lower jaw, poll and nasal bridge. Noseband leaves the nostrils clear.
    ell(.058,1.771,1.116,.104,.165,.146,.34,.053)
    ell(0,1.75,1.19,.119,.279,.149,-.55,.066)
    ell(0,1.834,1.156,.142,.204,.141,-.483,.044)
    ell(0,1.661,1.288,.096,.281,.116,-.566,.042)
    ell(0,1.501,1.349,.088,.208,.116,-.561,.035)
    ell(0,1.432,1.437,.116,.114,.102,-.411,.032)
    ell(0,1.377,1.419,.102,.061,.094,-.426,.027)
    ell(.067,1.46,1.439,.068,.076,.069,.143,.031)
    ell(.111,1.826,1.211,.05,.047,.049,.074,.023)
    // Triceps and forearms. Quarters, stifles and gaskins.
    ell(.177,1.108,.484,.142,.281,.173,.373,.082)
    ell(.185,.941,.493,.109,.198,.122,-.364,.059)
    ell(.187,.79,.566,.079,.233,.093,-.373,.043)
    ell(.183,.653,.627,.06,.131,.076,-.236,.034)
    ell(.198,1.043,-.592,.144,.299,.211,-.526,.076)
    ell(.207,.96,-.506,.124,.207,.151,-.239,.061)
    ell(.202,.826,-.577,.099,.224,.134,.853,.041)
    ell(.208,.727,-.692,.074,.217,.087,.517,.04)
    ell(.204,.625,-.76,.055,.127,.082,.263,.029)
    for(let {x,j,c,b,e}of hoofs){
       if(x<0)continue
       const z=c[2]-H,t=c[1],dz=e[2]-H
       ell(x,t,z,.06,.094,.071,.021,.023)
       ell(x,t-.116,z-.013,.048,.151,.055,.068,.023)
       ell(x,.348,z-.023,.042,.144,.052,.013,.031)
       ell(x,.226,dz-.046,.064,.087,.081,-.035,.025)
       ell(x,.158,dz-.018,.061,.082,.068,-.528,.021)
       ell(x,.104,dz,.064,.034,.071,-.167,.018)
    }
    yield
    const P=[],C=[],I=[],map=new Uint32Array(count)
    const step=[1,nx,Z],shift=[0,1,nx,nx+1,Z,Z+1,Z+nx,Z+nx+1]
    const E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7]
    const bay=new T.Color(0x894832),neck=new T.Color(0x995336),burnt=new T.Color(0x532c22)
    const leg=new T.Color(0x35241e),ash=new T.Color(0xe6d6bd),tip=new T.Color(0x48322c)
    const pigment=new T.Color(),mark=new T.Color(0xe8d6b8)
    function colour(x,y,z){
       const upper=smooth((z-.272)/.65)
       pigment.copy(bay).lerp(neck,.62*upper)
       const under=smooth((1.144-y)/.456)*.43
       pigment.lerp(burnt,under).lerp(leg,smooth((.93-y)/.354))
       if(y<.565){
          const white=(x>0)===(z>0),h=white?(z>0?.347:.404):0
          pigment.lerp(ash,smooth((h-y+.022*sin(43*z)+.017*cos(80*x))/.023))
       }
       const nose=smooth((z-1.258)/.17)*smooth((1.625-y)/.172)
       pigment.lerp(tip,nose)
       const stripe=smooth((z+.591*(y-1.734)-1.288)/.052)*
          smooth((.032-abs(x+.019*cos(14*y)))/.022)*smooth((y-1.513)/.241)
       pigment.lerp(mark,stripe)
       const shade=.912+.128*smooth((y-.85)/.967)+.033*sin(11*z+5*y+4*x)
       C.push(pigment.r*shade,pigment.g*shade,pigment.b*shade)
    }
    const f=field
    for(let u=0;u<nz-1;u++){
       for(let v=0;v<ny-1;v++)for(let w=0;w<nx-1;w++){
          const p=w+v*nx+u*Z
          const sign=f[p]<0
          if(sign===(f[p+1]<0)&&sign===(f[p+nx]<0)&&sign===(f[p+nx+1]<0)&&
             sign===(f[p+Z]<0)&&sign===(f[p+Z+1]<0)&&sign===(f[p+Z+nx]<0)&&sign===(f[p+Z+nx+1]<0))continue
          let x=0,y=0,z=0,U=0
          for(let e=0;e<24;e+=2){
             const a=E[e],b=E[e+1],left=f[p+shift[a]],right=f[p+shift[b]]
             if((left<0)===(right<0))continue
             const d=left/(left-right)
             x+=a&1;y+=a>>1&1;z+=a>>2
             if(e<8)x+=d;else if(e<16)y+=d;else z+=d
             U++
          }
          x=d*(w-n+x/U);y=d*(v+y/U);z=z0+d*(u+z/U)
          const i=map[p]=P.length/3
          P.push(x,y,z+H);colour(x,y,z)
          for(let a=0;a<3;a++){
             if(sign===(field[p+step[a]]<0))continue
             const b=step[(a+1)%3],c=step[(a+2)%3]
             const j=map[p-b],h=map[p-b-c],l=map[p-c]
             if(sign)I.push(i,j,h,i,h,l)
             else I.push(i,h,j,i,l,h)
          }
       }
       if(u%25===0)yield
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setIndex(I);g.computeVertexNormals()
    return g
 }
 const coat=0x965035,muscle=0x8b482e,russet=0x72361f,sable=0x42261d,dark=0x2f211f,
    strand=0x251e1c,lock=0x362725,sock=0xdecbb0,snow=0xf2e8d6,hoof=0x483e34,shoe=0x746c64,
    coal=0x232021,hide=0x352721,leather=0x2d2320,amber=0xc19a51,silver=0xb7babb,lamp=0xffd775,
    brass=0xd8ad57,gilt=0xeaca86,cream=0xede5d6,crimson=0x912a26,ruby=0x7c2023,linen=0xe9dcc8
 function finish(k){
    const {T}=k,m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.55,metalness:.013})
    m.customProgramCacheKey=()=>'cherry-carriage-walnut-and-bay'
    m.defines={USE_UV:''}
    m.onBeforeCompile=q=>{
       // Rest-space grain follows the hair, leather and enamel as the
       // bones move. A separate highlight runs across the brightwork.
       q.vertexShader='varying vec3 original; varying vec2 substance;\n'+q.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n original=position;substance=uv;')
       q.fragmentShader=`
         varying vec3 original;
         varying vec2 substance;
         float seedHair(vec2 uv){
           vec3 p=fract(uv.xyx*vec3(.1031,.103,.0973));
           p+=dot(p,p.yzx+33.33);
           return fract((p.x+p.y)*p.z);
         }
         float patchHair(vec2 x){
           vec2 q=floor(x),t=fract(x);t=t*t*(3.-2.*t);
           return mix(mix(seedHair(q),seedHair(q+vec2(1.,0.)),t.x),
                      mix(seedHair(q+vec2(0.,1.)),seedHair(q+1.),t.x),t.y);
         }
       `+q.fragmentShader.replace('#include <roughnessmap_fragment>',`
         #include <roughnessmap_fragment>
         roughnessFactor=substance.x;
         float fur=step(.2,substance.y);
         float spec=step(.8,substance.y);
         float animal=fur*(1.-spec);
         vec2 p=original.zy+original.x*vec2(.811,.412);
         float spray=patchHair(p*17.31),grain=patchHair(p*vec2(157.,873.)+spray*2.271);
         float AA=1.-smoothstep(.0012,.009,length(fwidth(p)));
         float sheen=.73+.316*spray+.17*grain*AA;
         diffuseColor.rgb*=mix(1.,sheen,animal);
         diffuseColor.rgb*=1.+.187*(grain-.5)*AA*(1.-spec);
         roughnessFactor*=1.+(grain-.5)*AA*.18;
       `).replace('#include <metalnessmap_fragment>',`
         #include <metalnessmap_fragment>
         metalnessFactor+=.547*spec;
       `).replace('#include <opaque_fragment>',`
         vec3 eyeDir=normalize(vViewPosition);
         vec3 refl=(vec4(reflect(-eyeDir,normal),0.)*viewMatrix).xyz;
         float edge=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
         float sky=smoothstep(.086,.347,refl.y+.142*cos(7.37*refl.z)+.064*sin(24.61*refl.x));
         vec3 mirror=mix(vec3(.149,.136,.109),vec3(.633,.712,.896),sky);
         #ifdef NY_SKY_AVAILABLE
         if((spec>.5||edge>.11)&&sky>.001){
             vec3 image=nySky(refl,mirror,1.58+3.62*roughnessFactor);
             mirror=mix(mirror,image,sky*.94);
         }
         #endif
         // At a multisampled silhouette the pixel centre can lie
         // outside the triangle. Extrapolated colour then dips below
         // zero, which poisons the reflection and successive frames.
         outgoingLight+=mirror*(.177+.421*edge)*spec*sqrt(max(diffuseColor.rgb,vec3(0.)));
         outgoingLight+=mirror*edge*(.053+.071*animal+.111*(1.-smoothstep(.12,.38,roughnessFactor)));
         #include <opaque_fragment>
       `)
       k.skyProbe?.(q)
    }
    k.inMotion?.(m)
    return m
 }
 function* fabricate(k,rig){
    const {T,eco}=k,fine=!eco,detail=fine?2:1
    if(!host.CityParkCast)throw Error('Carriage foundry not loaded')
    const pieces=[]
    let vertexCount=0,indexCount=0
    function section(bind,style,draw){
       const api={T,add:g=>{
          const offset=vertexCount
          pieces.push({g,offset,style,bind})
          indexCount+=g.index.count;vertexCount+=g.attributes.position.count
       }}
       const f=host.CityParkCast.foundry(api,detail,false)
       // Rounded leather edges, sheet metal and lap joints.
       f.box=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
          f.group(x,y,z,ry,rx,rz,()=>{
             for(let i=0;i<3;i++)for(let s of S){
                f.sheet(1,1,(u,v)=>{
                   const p=[];p[i]=s*.5;p[(i+1)%3]=s*(u-.5);p[(i+2)%3]=v-.5
                   return [p[0]*w,p[1]*h,p[2]*d]
                },c)
             }
          })
       }
       draw(f)
       f.emit(null)
    }
    const fur=[.528,.41],hair=[.51,.58],shine=[.214,1],matte=[.716,0],
       varnish=[.262,0],skin=[.633,0],fabric=[.844,0],webbing=[.371,0]
    const atHorse=(bind,style,fn)=>section(bind,style,f=>f.group(0,0,H,0,0,0,()=>fn(f)))
    const neck=(x,y,z)=>['chest','head',smooth((z-H-.47)/.558)*smooth((y-1.211)/.592)]
    const bind=(x,y,z)=>{
       const fore=z>H,side=x<0?0:2,l=hoofs[side+(fore?1:0)]
       const {j,a,b,c,d,e}=l
       if(y>1.381||abs(z-H)<.149)return neck(x,y,z)
       if(y>c[1]+.071){
          const lateral=smooth((abs(x)-.009)/.157)
          const longitudinal=smooth((abs(z-H)-.222)/.296)
          const top=1-smooth((y-.861)/.334)
          const weight=top*mix(1,lateral*longitudinal,smooth((y-.569)/.181))
          return [j+'shin',j+'leg',smooth((y-b[1]+.144)/.267),'chest',1-weight]
       }
       if(y>d[1]+.057)return [j+'ankle',j+'shin',smooth((y-c[1]+.079)/.15)]
       if(y>d[1]-.053)return [j+'pastern',j+'ankle',smooth((y-d[1]+.053)/.11)]
       return [j+'hoof',j+'pastern',smooth((y-e[1]+.009)/.07)]
    }
    const hideMesh=yield* bayHorse(k)
    pieces.push({g:hideMesh,offset:vertexCount,style:fur,bind})
    vertexCount+=hideMesh.attributes.position.count;indexCount+=hideMesh.index.count
    yield
    atHorse('head',fur,({oval,tube})=>{
       for(let h of S){
          oval(h*.109,1.459,1.469,.031,.038,.039,sable,.291,.451*h,.163*h,9)
          oval(h*.121,1.461,1.484,.02,.031,.029,coal,.331,.581*h,.21*h,9)
          oval(h*.13,1.824,1.218,.031,.03,.046,sable,-.113,.524*h,0,11)
          tube([[h*.131,1.841,1.251,.012],[h*.148,1.853,1.208,.014],[h*.133,1.832,1.159,.009]],muscle,7)
       }
       oval(0,1.36,1.428,.099,.017,.093,0x251c1c,.438,0,0,11)
       oval(0,1.344,1.406,.086,.03,.066,0x49312d,.471,0,0,10)
    })
    for(let h of S){
       atHorse('ear'+h,fur,({tube,oval})=>{
          tube([[h*.068,1.957,.981,.046,.05],[h*.099,2.019,1.015,.041,.053],
             [h*.108,2.105,1.041,.031,.043],[h*.104,2.159,1.083,.009,.014]],sable,10,[1,0,0],detail)
          oval(h*.107,2.081,1.066,.024,.064,.024,0x75463c,.478,0,-h*.072,7)
       })
       atHorse('lid'+h,varnish,({oval})=>{
          oval(h*.151,1.828,1.204,.018,.019,.029,0x231918,-.142,.147*h,0,9)
          oval(h*.165,1.834,1.214,.006,.005,.004,cream,0,0,0,6)
       })
    }
    yield
    atHorse(neck,hair,({tube,curve})=>{
       const mane=curve([[0,1.659,.314,.027],[0,1.698,.451,.073],[0,1.763,.554,.051],
          [0,1.873,.651,.066],[0,1.967,.774,.061],[0,2.019,.914,.068],[0,2.021,1.051,.032]],fine?6:3)
       tube(mane,strand,9,[1,0,0])
       for(let j=1;j<mane.length;j++){
          const [x,y,z,r]=mane[j],v=j/mane.length
          const f=1-v,h=(j%5===2?1:-1)
          const len=.214+.051*cos(j*1.276)
          tube([[x,y+.016,z,.011],[h*.051,y-.012,z-.023,.018],
             [h*(.116+.092*f),y-len*.496,z-.046,.017],
             [h*(.149+.133*f),y-len,z-.096+.022*sin(19*v),.002]],j%4?strand:lock,5)
       }
    })
    atHorse('head',hair,({tube})=>{
       for(let n=-3;n<=3;n++)tube([[.016*n,1.983,1.052,.021],
          [.017*n,2.001,1.139,.018],[.022*n,1.927+.014*n,1.226,.012],
          [.031+.015*n,1.878+.013*n,1.256,.002]],n%3?strand:lock,5)
    })
    atHorse((x,y,z)=>['tail','lock',smooth((1.27-y)/.496)],hair,({tube})=>{
       tube([[0,1.479,-.853,.062],[0,1.454,-.99,.078],[0,1.296,-1.054,.083],
          [0,1.116,-1.083,.093],[0,.881,-1.09,.104],[0,.581,-1.158,.071],
          [0,.317,-1.239,.042]],strand,fine?14:8,[1,0,0],detail)
       const n=fine?27:13
       for(let i=0;i<n;i++){
          const a=i*TAU/n,u=sin(a),v=cos(a),g=.12*sin(i*1.412)
          tube([[.042*u,1.478,-.927,.026],[.078*u,1.302,-1.071+.061*v,.024],
             [.094*u,1.079,-1.101+.081*v,.022],[.1*u+.013*sin(2*a),.79,-1.124+.095*v,.019],
             [.081*u,.519,-1.173+.085*v,.012],[.093*u,.271+g,-1.257+.127*v,.003]],
             [strand,lock,0x231b18,0x392820][i%4],5,[1,0,0],detail)
       }
    })
    yield
    for(let {fore,side:h,j,x,a,b,c,d,e,f}of hoofs){
       const white=(fore&&h===1)||(!fore&&h===-1)
       section(bind,white?fur:hair,({tube})=>{
          const colour=white?sock:sable
          for(let i=-2;i<=2;i++){
             const u=i*.417,z=cos(u),w=sin(u)
             tube([[x+.046*w,d[1]+.018,d[2]-.05*z,.018],
                [x+.049*w,.204,d[2]-.081*z,.017],
                [x+.061*w,.119+.016*sin(2*i),d[2]-.077*z,.003]],colour,5)
          }
       })
       let n=fine?13:8
       section(j+'hoof',matte,({tube,sheet})=>{
          const X=f[0],Z=f[2]
          tube([[X,.006,Z,.076,.088],[X,.026,Z,.081,.096],
             [X,.08,Z-.013,.071,.083],[X,.117,Z-.022,.059,.066]],white?0x847362:hoof,n,[1,0,0])
          tube([[X,-.001,Z,.074,.087],[X,.011,Z,.08,.093]],shoe,n)
       })
       yield
    }
    // Collar, breastplate, girth and breeching are attached to the
    // horse, with the long traces interpolating to the spring mount.
    atHorse('chest',webbing,({tube,hoop,oval,box})=>{
       for(let [z,x,y,w,h,r]of [[.238,0,1.181,.386,.476,.052],[-.392,0,1.208,.346,.415,.021]]){
          hoop(x,y,z,w,h,r,coal,29)
          hoop(x,y,z+.044,w,h,.009,0x513f32,29)
          hoop(x,y,z-.042,w,h,.009,0x5f5041,29)
       }
       for(let h of S){
          tube([[0,1.137,.922,.032,.052],[h*.187,1.16,.872,.036,.064],
             [h*.311,1.221,.736,.031,.056],[h*.371,1.214,.547,.029,.065],
             [h*.389,1.181,.414,.028,.065],[h*.417,1.122,.225,.023,.056]],coal,8,[0,0,1],detail)
          tube([[0,1.723,.397,.041],[h*.224,1.602,.44,.039],
             [h*.317,1.434,.514,.038],[h*.368,1.193,.589,.03]],leather,6)
          tube([[h*.431,1.088,.248,.021],[h*.367,1.076,-.252,.016],
             [h*.336,1.095,-.431,.018],[h*.389,1.161,-.684,.031],
             [h*.293,1.197,-.976,.043],[0,1.199,-1.053,.042]],hide,8,[1,0,0],detail)
          tube([[0,1.654,-.67,.018],[h*.261,1.573,-.737,.021],
             [h*.359,1.391,-.779,.021],[h*.354,1.166,-.785,.022]],hide,7)
          box(h*.407,1.152,.237,.021,.122,.098,leather,-.016,.028)
       }
       oval(0,1.674,.242,.187,.049,.111,hide,.036)
    })
    atHorse('chest',shine,({tube,hoop,oval,box})=>{
       for(let h of S){
          for(let z of [.211,.273])box(h*.428,1.211,z,.012,.095,.013,silver)
          for(let y of [1.165,1.253])box(h*.428,y,.241,.012,.014,.077,silver)
          hoop(h*.431,1.088,.232,.054,.067,.01,brass,12,0,HALF)
          hoop(h*.241,1.571,.239,.041,.054,.008,brass,10)
          hoop(h*.377,1.093,-.402,.044,.044,.007,silver,10,0,HALF)
          for(let i=0;i<7;i++){
             const f=i/6
             oval(h*(.374+.025*f),1.212-.051*f,.557-.212*f,.014,.013,.017,gilt,0,0,0,6)
          }
          oval(h*.174,1.678,.246,.021,.024,.026,brass,0,0,0,7)
       }
    })
    yield
    atHorse('head',webbing,({tube,hoop,oval,box})=>{
       hoop(0,1.547,1.35,.112,.133,.021,leather,21,1.111)
       hoop(0,1.546,1.347,.129,.145,.005,0x806249,21,1.111)
       tube([[0,2.002,.941,.023],[0,2.035,1.036,.025],[0,1.995,1.131,.022]],hide)
       for(let h of S){
          tube([[h*.044,1.979,.966,.013],[h*.141,1.912,1.054,.019],
             [h*.167,1.808,1.127,.017],[h*.15,1.684,1.221,.016],
             [h*.114,1.535,1.309,.016],[h*.121,1.414,1.373,.013]],coal,8)
          tube([[h*.131,1.898,1.112,.02],[h*.175,1.765,1.022,.016],
             [h*.166,1.587,1.049,.015],[0,1.532,1.016,.014]],leather,7)
          tube([[h*.134,1.899,1.104,.019],[h*.101,1.917,1.195,.019],
             [0,1.921,1.235,.018]],coal,7)
          // Stitched cheek blinders. The sightline remains open in front.
          oval(h*.172,1.789,1.142,.021,.087,.071,leather,-.289,h*.17,-h*.132,10)
          oval(h*.189,1.792,1.139,.011,.074,.06,coal,-.29,h*.164,-h*.117,10)
       }
    })
    atHorse('head',shine,({hoop,tube,rod,oval})=>{
       rod([-.128,1.414,1.38],[.128,1.414,1.38],.011,silver)
       for(let h of S){
          hoop(h*.121,1.411,1.36,.044,.046,.008,silver,13,.56,HALF)
          oval(h*.15,1.898,1.107,.018,.032,.032,brass,0,0,0,10)
          oval(h*.177,1.77,1.15,.022,.016,.017,amber,0,0,0,7)
          for(let i=1;i<6;i++)
             oval(h*(.134+.027*sin(.61*i)),1.894-i*.046,1.062+i*.027,.016,.014,.012,amber,0,0,0,6)
          for(let i=0;i<6;i++){
             const a=i*.269
             oval(h*.126*sin(a),1.546-.054*cos(a),1.353+.123*cos(a),.013,.012,.011,gilt,0,0,0,6)
          }
       }
    })
    // Twin reins span the coachman's hands, the saddle rings and bit.
    section((x,y,z)=>z<H+.241?['box','chest',clamp((z-1.137)/(H-.896))]:
       ['chest','head',clamp((z-H-.241)/1.111)],webbing,({tube})=>{
       for(let h of S)tube([[.174+h*.079,1.472,1.117,.007],
          [.152+h*.187,1.464,1.372,.011],[.022+h*.384,1.462,1.782,.011],
          [.013+h*.438,1.471,2.24,.009],[h*.331,1.513,2.789,.008],
          [h*.244,1.583,H+.241,.009],[h*.284,1.531,H+.669,.008],
          [h*.214,1.445,H+1.151,.009],[h*.121,1.412,H+1.358,.007]],leather,5,[1,0,0],detail)
    })
    yield
    // Twelve and fourteen-spoke wheels on their own axles. The dish,
    // pinstripe, rolled iron hoop and raised brass hub turn together.
    let wheelNo=0
    for(let small of [false,true])for(let h of S){
       const id='wheel'+wheelNo++,r=small?.431:.557,z=small?front:rear,x=(small?.697:.722)*h
       const N=small?12:14
       section(id,varnish,({tube,hoop,oval})=>{
          // The outer hoop uses a hexagonal section on full and a square
          // on eco. Allow 1 mm for the 36 chords at the contact patch.
          const outer=r+.001-.024*(fine?cos(pi/6):1)
          hoop(x,r,z,outer,outer,.024,0x322e2c,36,0,HALF)
          hoop(x,r,z,r-.054,r-.054,.03,cream,35,0,HALF)
          if(fine)hoop(x+h*.027,r,z,r-.051,r-.051,.0038,amber,36,0,HALF)
          for(let i=0;i<N;i++){
             const t=TAU*i/N,Y=d=>r+d*cos(t),Z=d=>z+d*sin(t)
             tube([[x+h*.019,Y(.05),Z(.05),.0195],[x+h*.012,Y(.094),Z(.094),.017],
                [x,Y(r-.102),Z(r-.102),.011],[x,Y(r-.055),Z(r-.055),.014]],cream,6)
          }
          tube([[x-h*.058,r,z,.069],[x+h*.031,r,z,.073],[x+h*.064,r,z,.052]],cream,14)
       })
       section(id,shine,({hoop,oval,tube})=>{
          hoop(x+h*.019,r,z,.068,.068,.0068,amber,14,0,HALF)
          oval(x+h*.072,r,z,.024,.045,.045,brass,0,0,0,9)
          tube([[x+h*.064,r,z,.049],[x+h*.069,r,z,.049]],silver,12)
       })
       if(h===1)yield
    }
    section('cab',varnish,({tube,box,rod,hoop})=>{
       tube([[-.737,.557,rear,.044],[.737,.557,rear,.044]],coal,10,[0,1,0])
       tube([[-.698,.431,front,.044],[.698,.431,front,.044]],coal,10,[0,1,0])
       for(let h of S){
          const x=h*.389
          tube([[x,.69,-1.149,.032],[x,.64,-.675,.037],[x,.438,-.334,.04],
             [x,.439,.279,.04],[x*.862,.601,.817,.038],[x*.741,.699,1.161,.027]],coal,8,[1,0,0],detail)
          for(let f of [false,true]){
             const z=f?front:rear,y=f?.449:.581
             box(x,y,z,.078,.134,.121,coal)
             for(let j=0;j<(fine?3:1);j++)for(let v of S){
                const w=.369-.047*j,p=.082-.013*j
                tube([[x,y+.071,z-w,.017,.008],[x,y+.071+p*v*.757,z-w*.571,.023,.007],
                   [x,y+.071+p*v,z,.021,.007],[x,y+.071+p*v*.757,z+.571*w,.021,.007],
                   [x,y+.071,z+w,.017,.008]],coal,6,[1,0,0],detail)
             }
          }
          box(h*.66,.319,-.012,.277,.047,.641,coal)
          box(h*.661,.35,-.012,.264,.026,.621,0x4b443b)
          for(let s of S)rod([h*.371,.49,s*.278],[h*.689,.322,s*.278],.018,coal)
          for(let j=-4;j<5;j++)box(h*.656,.364,-.012+j*.063,.228,.009,.009,0x302d2a)
       }
       box(0,.418,.014,.847,.048,.921,hide)
       box(0,.471,.049,.899,.057,.912,cream)
       box(0,.511,.054,.879,.032,.892,0x665541)
       box(0,.699,.784,.962,.179,.68,cream)
    })
    section((x,y,z)=>['cab','chest',smooth((z-.543)/(H-.41))],varnish,({tube,hoop,rod})=>{
       for(let h of S){
          tube([[h*.433,.541,.774,.038],[h*.514,.719,1.231,.031],
             [h*.548,.876,1.719,.029],[h*.508,.937,2.252,.031],
             [h*.457,1.068,H+.224,.027],[h*.449,1.098,H+.367,.019]],coal,9,[1,0,0],detail)
          tube([[h*.447,.571,.803,.009],[h*.524,.746,1.234,.009],[h*.563,.897,1.72,.009],
             [h*.519,.96,2.252,.009],[h*.47,1.091,H+.217,.008]],0x554944,5,[1,0,0],detail)
          tube([[h*.404,.664,1.069,.012],[h*.489,.812,1.829,.014],
             [h*.461,.883,2.66,.012],[h*.383,1.146,H+.411,.016]],hide,6)
          for(let d of [1.341,1.542])hoop(h*.54,.77+(d-1.323)*.331,d,.038,.043,.006,brass,9)
       }
    })
    yield
    section('cab',varnish,({box,tube,rod,sheet,curve})=>{
       // Curved coach sides wrap around a recessed footwell. Raised
       // enamel beads and a thin gold line follow each cutaway.
       const cut=curve([[-1.283,1.384,.61,.668],[-1.003,1.239,.608,.643],
          [-.76,1.141,.589,.601],[-.521,1.006,.53,.553],[-.413,.698,.502,.531],
          [-.281,.552,.486,.515],[.128,.551,.491,.517],[.296,.765,.504,.526],
          [.474,.912,.521,.542],[.697,.972,.628,.539],[.954,.957,.674,.561],
          [1.262,.909,.693,.58]],fine?3:2)
       for(let h of S){
          const surf=(t,n)=>{
             sheet(cut.length-1,2,(u,v,i)=>{
                const [z,y,b,w]=cut[i]
                return [h*(mix(w-.059,w,v)+t),mix(b,y,v),z,.832+v*.21]
             },n)
          }
          surf(.015,cream);surf(-.039,0xcfc4b1)
          const rail=cut.map(([z,y,b,w])=>[h*(w-.009),y,z,.035])
          const trim=cut.map(([z,y,b,w])=>[h*(w+.017),y-.05,z,.0056])
          tube(rail,cream,8,[1,0,0])
          tube(trim,amber,5,[1,0,0])
          tube(cut.map(([z,y,b,w])=>[h*(w-.067),b,z,.033]),cream,7,[1,0,0])
          tube([[h*.537,1.104,-.751,.029],[h*.536,1.25,-.989,.023],
             [h*.582,1.381,-1.257,.029]],cream,7)
          rod([h*.536,.714,.396],[h*.56,.971,.431],.013,amber)
          tube([[h*.561,.979,.392,.027],[h*.576,1.069,.358,.034],
             [h*.555,1.16,.223,.024],[h*.537,1.169,.139,.019]],cream,7,[1,0,0],detail)
          box(h*.669,.44,.283,.043,.162,.091,coal)
       }
       box(0,.753,-.873,1.129,.319,.563,cream)
       box(0,.764,.46,.968,.181,.286,cream)
       box(0,.944,-1.222,1.14,.483,.117,cream,-.159)
       box(0,.872,.934,1.014,.197,.602,cream)
       box(0,.981,1.242,1.087,.403,.087,cream,.113)
       box(0,.821,1.322,.956,.039,.139,cream)
       rod([-.511,1.184,1.263],[.511,1.184,1.263],.024,amber)
       box(0,1.012,1.293,.477,.124,.019,0x293526,.113)
    })
    section('cab',webbing,({box,tube,oval,rod,hoop})=>{
       // Burgundy leather with hand-pulled channels and contrasting
       // piping. Exposed footboard slats remain visible from the seat.
       for(let h of S){
          box(h*.556,1.086,-.851,.096,.089,.571,ruby,-.123)
          rod([h*.555,1.116,-.607],[h*.555,1.171,-1.106],.009,0xdab697)
       }
       box(0,.969,-.842,1.128,.144,.47,ruby)
       box(0,1.16,-1.132,1.219,.427,.129,ruby,-.164)
       box(0,.956,.457,.937,.133,.299,ruby)
       for(let i=0;i<12;i++){
          const x=(i-5.5)*.093
          oval(x,1.031,-.852,.054,.028,.246,crimson,-.067,0,0,8)
          oval(x,1.166,-1.065,.058,.214,.036,crimson,-.171,0,0,9)
          if(i>0&&i<11)oval(x,1.018,.467,.055,.027,.157,crimson,.083,0,0,8)
       }
       rod([-.526,1.026,-.613],[.526,1.026,-.613],.009,0xb87860)
       rod([-.523,1.373,-1.11],[.523,1.373,-1.11],.012,0xb87860)
       for(let j=0;j<8;j++)box(0,.539,-.344+j*.081,.852,.015,.071,j%2?0x5c3826:0x65442c)
       box(0,1.031,.766,.931,.139,.365,coal)
       box(0,1.152,.556,.942,.229,.083,leather,-.095)
    })
    yield
    // The passenger looks straight at the driver's seat from just over
    // a metre away. A padded saddle-leather insert, piping and a turned
    // handgrip break up the back of the box without a second material.
    section('cab',webbing,({group,sheet,tube})=>{
       group(0,1.152,.556,0,-.095,0,()=>{
          sheet(fine?22:10,4,(u,v)=>{
             const curl=sin(pi*u)*sin(pi*v)
             return [.918*(u-.5),.222*(.5-v),-.045-.014*curl,.764+.21*curl+.24*(1-v)]
          },0x784631)
          tube([[-.473,.084,0,.017,.038],[-.447,.109,0,.023,.05],
             [0,.112,0,.023,.051],[.447,.109,0,.023,.05],[.473,.084,0,.017,.038]],
             0x643628,9,[0,1,0])
          tube([[-.46,-.106,-.046,.005],[-.46,.079,-.046,.005],[-.443,.099,-.046,.005],
             [0,.102,-.052,.005],[.443,.099,-.046,.005],[.46,.079,-.046,.005],[.46,-.106,-.046,.005]],
             0xaf7752,5,[0,0,1])
          if(fine)for(let i=0;i<58;i++)sheet(1,1,(u,v)=>{
             const x=(i-28.86+u*.72)*.0153
             return [x,.089-v*.00175,-.049-.004*cos(x*3.44)]
          },0xd2b895)
          tube([[-.092,.018,-.108,.012],[-.086,.018,-.108,.016],
             [.086,.018,-.108,.016],[.092,.018,-.108,.012]],0x462b1d,9,[0,1,0])
       })
    })
    section('cab',shine,({group,oval,rod,hoop,tube})=>{
       group(0,1.152,.556,0,-.095,0,()=>{
          for(let h of S){
             for(let i=0;i<(fine?6:3);i++){
                const x=h*(.171+i*(fine?.052:.13))
                oval(x,.069,-.048-.008*cos(x*3.44),.0058,.0058,.0042,gilt,0,0,0,5)
             }
             oval(.117*h,.018,-.061,.023,.03,.0058,brass,0,0,0,8)
             tube([[.117*h,.018,-.06,.012],[.117*h,.018,-.094,.009],
                [.108*h,.018,-.108,.009],[.089*h,.018,-.108,.014]],brass,7,[0,1,0])
          }
       })
       // A painted coach line and two catches on the rear boot.
       group(0,.944,-1.222,0,-.159,0,()=>{
          const path=[[-.416,-.181],[.416,-.181],[.462,-.14],[.462,.137],[.416,.176],
             [-.416,.176],[-.462,.137],[-.462,-.14],[-.416,-.181]]
          tube(path.map(([x,y])=>[x,y,-.062,.0047]),amber,5,[0,0,1])
          for(let s of S){
             const x=.317*s
             rod([x,.189,-.066],[x,.116,-.066],.014,brass,7)
             oval(x,.123,-.076,.014,.014,.009,coal,0,0,0,6)
          }
       })
       // Reflectors are unlit during the day, with a rolled brass rim
       // on the face visible from the carriage.
       for(let h of S){
          const x=h*.553
          oval(x,1.325,1.032,.045,.052,.025,0x928274,0,0,0,8)
          hoop(x,1.325,1.016,.044,.051,.0053,brass,10)
          rod([x,1.275,1.005],[x,1.375,1.005],.0028,amber,5)
       }
    })
    yield
    section('cab',fabric,({tube,sheet,oval})=>{
       // Lowered hood packed into a fan of dark navy canvas.
       for(let j=0;j<6;j++){
          const z=-1.329+.046*j,y=1.482-.047*j
          const a=[[0,y+.043,z,.074]]
          for(let h of S){
             const push=v=>{if(h===-1)a.unshift(v);else a.push(v)}
             push([h*.361,y+.033,z+.021,.069])
             push([h*.557,y,z+.04,.076])
             push([h*.641,y-.099,z+.228,.071])
             push([h*.596,1.186,-.813,.031])
          }
          tube(a,j%2?0x262832:0x313342,8,[0,1,0],detail)
       }
       for(let h of S)tube([[h*.416,1.381,-1.161,.012],
          [h*.421,1.55,-1.257,.014],[h*.426,1.536,-1.391,.014],
          [h*.421,1.441,-1.436,.013],[h*.42,1.218,-1.319,.013]],hide,6)
    })
    section('cab',shine,({rod,tube,hoop,oval,box})=>{
       for(let h of S){
          oval(h*.597,1.187,-.857,.053,.057,.057,amber,0,0,0,10)
          rod([h*.617,1.176,-.857],[h*.684,1.434,-1.243],.011,brass)
          rod([h*.684,1.434,-1.24],[h*.651,1.417,-1.303],.012,brass)
          box(h*.532,.978,-1.303,.09,.094,.036,0xcd2118)
          for(let i=0;i<3;i++)oval(h*(.272+.055*i),1.01,1.296,.011,.013,.014,amber)
          // Pair of side lanterns clear the driver's foot box.
          const x=h*.553,z=1.083
          tube([[x,.884,z,.021],[x,1.201,z,.024],[x,1.23,z,.07],
             [x,1.262,z,.063],[x,1.382,z,.064],[x,1.409,z,.079],[x,1.434,z,.023]],brass,8)
          oval(x,1.325,z+.044,.046,.054,.037,0xf4dec1,0,0,0,9)
          oval(x,1.454,z,.026,.026,.026,brass)
          hoop(x,1.329,z+.061,.048,.048,.008,amber,11)
       }
    })
    yield
    const skinTone=0xb67856,shadowSkin=0x86503a,shirt=0xe4e1d9,vest=0x2d313b,pant=0x26272d,boot=0x382d28
    const driver=(id,m,fn)=>section(id,m,f=>f.group(.174,0,.724,0,0,0,()=>fn(f)))
    driver('box',fabric,({tube,box,oval,rod})=>{
       tube([[0,1.119,-.027,.121,.102],[0,1.199,-.021,.161,.124],
          [0,1.352,-.038,.146,.119],[0,1.487,-.045,.166,.124],
          [0,1.559,-.047,.19,.118],[0,1.619,-.038,.168,.089],
          [0,1.648,-.033,.081,.067]],vest,14,[1,0,0],detail)
       oval(0,1.594,.031,.101,.087,.059,shirt,.119,0,0,9)
       tube([[0,1.617,.069,.013],[0,1.59,.079,.027],[0,1.511,.096,.007]],0x6c201d,6)
       for(let h of S){
          tube([[h*.063,1.186,-.031,.112,.093],[h*.107,1.177,.058,.103,.081],
             [h*.135,1.145,.19,.086,.071],[h*.158,1.097,.318,.071,.079],
             [h*.154,1.014,.353,.065,.064],[h*.149,.853,.359,.053,.058]],pant,9,[1,0,0],detail)
          tube([[h*.151,1.589,-.029,.086,.083],[h*.187,1.563,-.031,.081,.077],
             [h*.203,1.482,-.022,.067,.066],[h*.214,1.392,.036,.059,.062],
             [h*.184,1.371,.137,.056,.051],[h*.164,1.392,.193,.046,.048]],shirt,10,[1,0,0],detail)
          tube([[h*.191,1.365,.115,.061],[h*.178,1.383,.143,.061],
             [h*.176,1.388,.164,.053]],linen,8)
          tube([[h*.044,1.64,.059,.027],[h*.075,1.601,.06,.029],
             [h*.052,1.569,.077,.009]],shirt,7)
          tube([[h*.111,1.619,.033,.024],[h*.089,1.56,.073,.019],
             [h*.017,1.468,.089,.006]],0x393c47,6)
          tube([[h*.132,1.623,-.074,.011],[h*.15,1.572,-.111,.009],
             [h*.08,1.341,-.137,.006],[h*.049,1.224,-.136,.003]],0x56545a,5)
       }
       rod([-.031,1.292,-.154],[.031,1.292,-.154],.012,amber)
       for(let j=0;j<3;j++)oval(.017,1.442-.071*j,.086,.009,.009,.007,brass)
    })
    driver('box',skin,({tube,oval})=>{
       tube([[0,1.593,-.018,.061],[0,1.682,-.017,.055],[0,1.767,-.003,.054]],skinTone,9)
       for(let h of S){
          tube([[h*.161,1.389,.183,.047],[h*.14,1.416,.244,.042],
             [h*.079,1.459,.351,.032]],skinTone,8,[1,0,0],detail)
          oval(h*.079,1.462,.382,.034,.045,.05,skinTone,.126,0,.152*h,9)
          for(let j=0;j<4;j++){
             const y=1.435+j*.016
             tube([[h*.082,y,.398,.012],[h*.071,y+.006,.418,.011],
                [h*.058,y+.002,.392,.009]],skinTone,6)
          }
          oval(h*.055,1.49,.39,.016,.014,.027,skinTone,.237)
       }
    })
    driver('box',webbing,({tube,oval,box})=>{
       for(let h of S){
          oval(h*.147,.852,.407,.063,.053,.119,boot,-.047)
          box(h*.147,.802,.414,.113,.025,.194,coal)
          tube([[h*.142,.844,.356,.057],[h*.145,.918,.359,.068]],boot,8)
       }
    })
    yield
    driver('hat',skin,({tube,oval})=>{
       tube([[0,1.706,.053,.031,.041],[0,1.719,.029,.058,.063],
          [0,1.747,.009,.073,.083],[0,1.789,.004,.082,.091],
          [0,1.835,-.001,.079,.098],[0,1.881,-.006,.077,.09],
          [0,1.912,-.009,.049,.069],[0,1.923,-.012,.011,.016]],skinTone,14,[1,0,0],detail)
       tube([[0,1.832,.086,.014],[0,1.792,.102,.012],
          [0,1.783,.112,.014],[0,1.775,.097,.017]],skinTone,7)
       oval(0,1.749,.091,.031,.004,.006,shadowSkin,0,0,0,7)
       oval(0,1.741,.088,.022,.006,.007,0xa65b48)
       for(let h of S){
          oval(h*.078,1.779,-.003,.017,.034,.016,skinTone,-.271,0,.237*h,8)
          oval(h*.086,1.784,.004,.008,.017,.012,shadowSkin,-.171,0,.237*h,7)
          oval(h*.032,1.804,.087,.024,.009,.006,0x513629,0,h*.254,0,7)
          oval(h*.032,1.802,.092,.015,.006,.003,linen,0,h*.248,0,7)
          oval(h*.033,1.801,.096,.006,.006,.003,coal,0,h*.228,0,7)
          tube([[h*.011,1.819,.095,.004],[h*.034,1.825,.091,.006],[h*.057,1.816,.071,.002]],0x3e302a,5)
       }
    })
    driver('hat',hair,({tube,oval})=>{
       oval(0,1.828,-.039,.084,.097,.091,dark)
       for(let h of S){
          tube([[h*.069,1.77,.029,.012],[h*.059,1.733,.048,.017],
             [h*.031,1.721,.078,.019],[0,1.719,.083,.016]],lock,7)
          tube([[0,1.767,.098,.011],[h*.022,1.765,.097,.009],[h*.043,1.751,.082,.002]],lock,6)
       }
       for(let i=0;i<11;i++){
          const t=i*.321-1.571,x=.076*sin(t),z=-.036-.079*cos(t)
          tube([[x,1.869,z,.014],[x*1.057,1.822,z-.006,.013],
             [x*.962,1.772+.011*sin(i*1.316),z+.007,.006]],i%3?lock:strand,5)
       }
    })
    driver('hat',fabric,({tube,oval})=>{
       oval(0,1.86,-.006,.148,.015,.157,coal,-.036,0,0,21)
       tube([[0,1.86,-.011,.097,.111],[0,1.902,-.01,.1,.113],
          [0,1.971,-.011,.088,.106],[0,1.991,-.011,.078,.098]],0x28272c,16,[1,0,0],detail)
       tube([[0,1.872,-.009,.102,.114],[0,1.912,-.009,.1,.116]],0x5e3337,16)
    })
    yield
    // One indexed, skinned draw. Build attribute blocks in short pieces
    // so an arriving fast-flight camera does not pay one big main-thread cost.
    const geometry=new T.BufferGeometry(),ix=vertexCount>65535?new Uint32Array(indexCount):new Uint16Array(indexCount)
    const P=new Float32Array(3*vertexCount),N=new Float32Array(P.length),C=new Float32Array(P.length)
    const UV=new Float32Array(2*vertexCount),I=new Uint16Array(4*vertexCount),W=new Float32Array(I.length)
    let j=0,since=0
    for(const {g,offset,style,bind}of pieces){
       const {position,normal,color}=g.attributes
       const n=position.count,a=g.index.array
       P.set(position.array,offset*3);N.set(normal.array,offset*3);C.set(color.array,offset*3)
       for(let i=0;i<a.length;i++)ix[j++]=a[i]+offset
       for(let h=offset;h<offset+n;h++){
          UV[h*2]=style[0];UV[h*2+1]=style[1]
          const t=h*4
          if(typeof bind==='string'){I[t]=rig.index[bind];W[t]=1;continue}
          const [a,b,f,c,v=0]=bind(P[h*3],P[h*3+1],P[h*3+2])
          I[t]=rig.index[a];I[t+1]=rig.index[b]
          W[t]=(1-v)*(1-f);W[t+1]=(1-v)*f
          if(c){I[t+2]=rig.index[c];W[t+2]=v}
       }
       g.dispose()
       if((since+=n)>4450){since=0;yield}
    }
    for(let [name,data,n]of [['position',P,3],['normal',N,3],['color',C,3],['uv',UV,2],['skinIndex',I,4],['skinWeight',W,4]])
       geometry.setAttribute(name,new T.BufferAttribute(data,n))
    geometry.setIndex(new T.BufferAttribute(ix,1))
    const mesh=new T.SkinnedMesh(geometry,finish(k))
    mesh.name='Cherry Hill · carriage and bay'
    mesh.castShadow=true;mesh.receiveShadow=true
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.28,1.72),4.163)
    geometry.boundingSphere=mesh.boundingSphere
    for(let b of rig.bones)mesh.add(b)
    const skeleton=new T.Skeleton(rig.bones,rig.bones.map(()=>new T.Matrix4()))
    // The bind transform is identity even if the first rider has
    // already advanced up the hill while the model was being assembled.
    mesh.bind(skeleton,new T.Matrix4())
    return mesh
 }
 function CherryCarriage(k){
    const track=CherryCarriage.route
    if(!track)return null
    const ctrl=control(k,track),row=ctrl.row
    const returnPose={x:-1079.45,y:23.424,z:-6182.77,yaw:-.977,pitch:-.079,fov:58}
    const gate={x:stop[0],y:22.991,z:stop[1]}
    const gateHint=Object.freeze({...gate})
    let active=false,view=0,rig=null,mesh=null,job=null,shade=null,cool=0,prepared=false,dead=false
    function near(x,y,z){
       if(active||dead)return false
       return abs(y-returnPose.y)<1.438&&hypot(x-gate.x,z-gate.z)<5.576?gateHint:false
    }
    function refresh(t){
       if(!rig){
          rig=skeleton(k,track)
          rig.reset(row.s)
          job=fabricate(k,rig)
       }
       if(job){
          const start=performance.now()
          do{
             const q=job.next()
             if(q.done){
                job=null;mesh=q.value;prepared=true
                shade=contacts(k.T,rig)
                k.scene.add(shade.obj)
                k.scene.add(mesh)
                k.actorLight?.skin?.(mesh)
                break
             }
          }while(performance.now()-start<(k.eco?2.491:3.734))
       }
       rig.pose(row,t)
       if(mesh){
          rig.apply(mesh);mesh.visible=true;shade.update(mesh)
          // The lightweight renderer has no per-frame sun map. Never
          // leave a static horse painted on the road after departure.
          if(!k.actorLight?.skin&&mesh.castShadow===active){
             mesh.castShadow=!active;k.shadowDirty=true
          }
       }
    }
    function release(){
       if(mesh){
          shade.dispose();shade=null
          k.actorLight?.removeSkin?.(mesh)
          mesh.removeFromParent()
          mesh.geometry.dispose();mesh.material.dispose();mesh.skeleton.dispose()
       }
       if(job)job.return()
       mesh=job=rig=null;prepared=false
    }
    function update(eye,t){
       if(dead||active)return
       const r=hypot(eye.x-gate.x,eye.z-gate.z,(eye.y-gate.y)*.93)
       if(r>126){
          if(mesh)mesh.visible=shade.obj.visible=false
          if(r>201&&rig&&++cool>76)release()
          return
       }
       cool=0;refresh(t??k.time.value)
    }
    function board(u=0){
       if(active||dead)return false
       const s=Number.isFinite(u)?clamp(u,0,track.length-1.001):0
       active=true;view=0
       ctrl.reset(s);current.add(row);rig?.reset(s)
       refresh(k.time.value)
       return true
    }
    function cancel(){
       if(!active)return
       active=false;current.delete(row)
       ctrl.reset(0);rig?.reset(0)
       if(rig)refresh(k.time.value)
    }
    function step(dt,multiplier=1){
       if(!active||dead)return null
       let remain=max(0,min(dt,.42))
       while(remain>.00001){
          const h=min(.035,remain)
          ctrl.advance(h,multiplier)
          remain-=h
       }
       refresh(k.time.value)
       const {s,phase,speed}=row
       if(s>=track.length-.000001){
          cancel()
          return {...returnPose,phase,speed:0,label:'Cherry Hill',exit:true}
       }
       const lean=.008*sin(phase*TAU)*smooth(speed/1.304)
       let eye,target,angle,pitch,fov
       if(view===0){
          eye=rig.point('cab',-.418,1.793+lean,-.562)
          target=rig.point('cab',-.449,1.561,3.842)
          pitch=-.071;fov=63
       }else if(view===1){
          eye=rig.point('cab',-.398,2.026+lean,.914)
          target=rig.point('cab',-.057,1.586,4.493)
          pitch=-.159;fov=58
       }else if(view===2){
          eye=rig.point('cab',5.811,1.521,2.944)
          target=rig.point('cab',0,1.097,1.629)
          pitch=0;fov=45
       }else{
          eye=rig.point('cab',.27,3.341,-5.261)
          target=rig.point('cab',0,1.075,2.381)
          pitch=0;fov=49
       }
       const dx=target.x-eye.x,dz=target.z-eye.z
       angle=atan2(dx,-dz)
       pitch=atan2(target.y-eye.y,hypot(dx,dz))
       const district=s<111||s>2811?'Cherry Hill':s<track.from||s>track.to?'Terrace Drive':
          s<948?'West Drive':s<1460?'South Drive':'East Drive'
       const paused=row.action==='crosswalk'||row.action==='cyclists'
       const label=paused?'Yielding · '+district:district
       return {x:eye.x,y:eye.y,z:eye.z,yaw:angle,pitch,fov,label,phase,speed,progress:s/track.length,
          hoof:rig.point('chest',0,.031,3.539),trotting:speed>2.851,ready:prepared,exit:false}
    }
    function changeView(){view=(view+1)%4;return view}
    function dispose(){
       current.delete(row);active=false;dead=true
       if(CherryCarriage.parked===parked)delete CherryCarriage.parked
       if(k.shared.carriageApproach===ctrl.approach)delete k.shared.carriageApproach
       release()
    }
    const waiting=track.frame(0),horse=track.frame(H)
    function parked(x,z){
       if(dead||active||!mesh?.visible||abs(x-gate.x)>6||abs(z-gate.z)>6)return false
       const u=(x-waiting.x)*waiting.dz-(z-waiting.z)*waiting.dx
       const v=(x-waiting.x)*waiting.dx+(z-waiting.z)*waiting.dz
       if(abs(u)<.941&&v> -1.541&&v<1.473)return true
       const a=(x-horse.x)*horse.dz-(z-horse.z)*horse.dx
       const b=(x-horse.x)*horse.dx+(z-horse.z)*horse.dz
       return abs(a)<.538&&b> -1.874&&b<1.662
    }
    ctrl.reset(0)
    CherryCarriage.parked=parked
    k.shared.carriageApproach=ctrl.approach
    return {near,board,cancel,step,update,changeView,returnPose,dispose,
       get riding(){return active},get ready(){return prepared},get view(){return view}}
 }
 Object.defineProperty(CherryCarriage,'route',{get(){return path||=route()}})
 CherryCarriage.current=current
 host.CherryCarriage=CherryCarriage
})(typeof window==='undefined'?globalThis:window)
