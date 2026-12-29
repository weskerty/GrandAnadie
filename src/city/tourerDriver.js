'use strict'
// Single-mesh Nocturne player. The original rig uses +Z as forward,
// with the performer's right hand on the negative X side.
;(()=>{
const {abs,min,max,floor}=Math
const limit=x=>min(1,max(0,x))
function cityLocalPlayer(T){
 const {cos,sin,PI,max,min,sqrt,atan2,acos}=Math,TAU=PI*2
 const clamp=(v,l=0,h=1)=>max(l,min(h,v))
 const bones=[],bind=[],parts=[],weights=[],indices=[],positions=[],colors=[],joints=[]
 const rig={bones,legs:{},arms:{}}
 function joint(name,parent,x,y,z){
   const id=bones.length,b=new T.Bone()
   b.name=name
   if(parent!==null)bones[parent].add(b)
   const p=new T.Vector3(x,y,z)
   parts.push(p)
   b.position.copy(p)
   if(parent!==null)b.position.sub(parts[parent])
   bones.push(b);bind.push(b.position.clone())
   return id
 }
 const U=rig.hip=joint('pelvis',null,0,.923,0)
 const C=rig.chest=joint('ribcage',U,0,1.105,0)
 const H=rig.head=joint('neck',C,0,1.523,.004)
 rig.skirt=joint('hem',U,0,.998,0)
 for(const side of [-1,1]){
   const mark=side<0?'R ':'L ',x=side*.204
   const upper=joint(mark+'shoulder',C,x,1.423,0)
   const lower=joint(mark+'elbow',upper,x,1.121,0)
   const hinge=joint(mark+'sleeve',upper,x,1.121,0)
   const hand=joint(mark+'wrist',lower,x,.858,0)
   const fingers=joint(mark+'knuckles',hand,x,.767,0)
   const curl=joint(mark+'distal',fingers,x,.725,0)
   const thumb=joint(mark+'thumb',hand,x-side*.013,.824,.026)
   rig.arms[side]={upper,lower,hinge,hand,fingers,curl,thumb}
   const hip=joint(mark+'femur',U,.093*side,.923,0)
   const knee=joint(mark+'shin',hip,.093*side,.491,0)
   const foot=joint(mark+'ankle',knee,.093*side,.061,0)
   rig.legs[side]={hip,knee,foot}
 }
 const palette=new Map()
 function point(x,y,z,c,j,tone=1){
   let rgb=palette.get(c)
   if(!rgb){
     const scale=k=>((c>>k&255)/255)**2.14
     rgb=[scale(16),scale(8),scale(0)]
     palette.set(c,rgb)
   }
   positions.push(x,y,z)
   colors.push(rgb[0]*tone,rgb[1]*tone,rgb[2]*tone)
   if(typeof j==='number'){joints.push(j,0,0,0);weights.push(255,0,0,0)}
   else{
     const a=Math.round(255*clamp(j[2]))
     joints.push(j[0],j[1],0,0);weights.push(255-a,a,0,0)
   }
 }
 function join(a,b,n){
   for(let i=0;i<n;i++){
     const k=(i+1)%n
     indices.push(a+i,a+k,b+i,b+i,a+k,b+k)
   }
 }
 function cap(first,n,up){
   for(let i=1;i<n-1;i++)if(up)indices.push(first,first+i,first+i+1)
    else indices.push(first,first+i+1,first+i)
 }
 // Horizontal sections are specified from the bottom up. The last
 // fields can shift a section, paint a fold or blend neighbouring bones.
 function loft(j,c,x,z,rows,n=12,power=1){
   const first=positions.length/3
   const curve=v=>power===1?v:Math.sign(v)*Math.abs(v)**power
   for(const [y,rx,rz,dz=0,dx=0,shade=1,b=j] of rows){
     const at=positions.length/3
     for(let i=0;i<n;i++){
       const t=TAU*i/n,u=sin(t),v=cos(t)
       point(x+dx+rx*curve(u),y,z+dz+rz*curve(v),c,b,shade)
     }
     if(at!==first)join(at-n,at,n)
   }
   cap(first,n,false);cap(positions.length/3-n,n,true)
 }
 function oval(j,c,x,y,z,w,h,d,n=10,r=6){
   const rows=[]
   for(let i=0;i<=r;i++){
     const a=PI*(.97*i/r-.485)
     rows.push([y+h*sin(a),w*cos(a),d*cos(a)])
   }
   loft(j,c,x,z,rows,n)
 }
 function line(j,c,r,p,q,n=6){
   const axis=new T.Vector3().subVectors(new T.Vector3(...q),new T.Vector3(...p)).normalize()
   const u=new T.Vector3(0,0,1)
   if(Math.abs(axis.z)>.92)u.set(1,0,0)
   u.cross(axis).normalize()
   const v=axis.clone().cross(u)
   const first=positions.length/3
   for(const a of [p,q])for(let i=0;i<n;i++){
     const d=cos(i*TAU/n)*r,s=sin(i*TAU/n)*r
     point(a[0]+u.x*d+v.x*s,a[1]+u.y*d+v.y*s,a[2]+u.z*d+v.z*s,c,j)
   }
   join(first,first+n,n)
   cap(first,n,false);cap(first+n,n,true)
 }
 const ink=0x171d25,shadow=0x242a31,fabric=0x526c77,canvas=0x637f89,trim=0x344551,
       zipper=0x9d9988,copper=0xad6d39,denim=0x303949,fade=0x485564,
       sole=0xc5c2b3,cream=0xeee7d6,suede=0x877c70,skin=0xac704c,light=0xbf815b,
       hair=0x231c1b,beard=0x44302a,lips=0x834d3f
 // Shirt, collar and tapered zip jacket. A narrow band of ribbing
 // joins the upper body to the waistband so it also folds when seated.
 loft(U,denim,0,-.009,[[.855,.128,.073],[.896,.172,.106],[.948,.163,.115],[1.01,.149,.099]],18,.86)
 loft(U,shadow,0,-.007,[[.978,.151,.104],[1.015,.152,.102]],18,.83)
 loft(C,fabric,0,0,[
   [.955,.157,.113,-.007,0,.66,U],[.971,.169,.119,-.006,0,.6,U],
   [1.003,.17,.119,-.005,0,.81,[U,C,.18]],[1.022,.181,.131,-.007,0,.89,[U,C,.34]],
   [1.045,.177,.124,-.004,0,.82,[U,C,.45]],[1.106,.17,.123,-.005,0,.93,[U,C,.71]],
   [1.19,.177,.122,-.007],[1.32,.198,.129,-.006],[1.383,.211,.119,-.008],
   [1.436,.212,.103,-.012],[1.468,.177,.085,-.008],[1.494,.092,.072]
 ],22,.88)
 loft(C,trim,0,-.008,[[1.452,.092,.086],[1.473,.098,.093],[1.501,.09,.084],[1.511,.083,.081]],18)
 loft(C,cream,0,.008,[[1.411,.046,.074],[1.456,.066,.09],[1.498,.068,.085],[1.507,.064,.079]],14)
 loft(C,skin,0,.003,[[1.46,.061,.061],[1.517,.054,.06,0,0,.69],[1.591,.059,.066,0,0,.81,H]],14)
 const zip=[[.967,.115,U],[1.012,.121,[U,C,.25]],[1.045,.125,[U,C,.46]],[1.109,.12,[U,C,.74]],[1.198,.117,C],[1.32,.126,C],[1.38,.115,C],[1.435,.098,C]]
 for(let i=1;i<zip.length;i++){
   const [y,z,b]=zip[i],[yp,zp]=zip[i-1]
   line(b,trim,.007,[0,yp,zp],[0,y,z])
   line(b,zipper,.0022,[.001,yp,zp+.006],[.001,y,z+.006])
 }
 oval(C,zipper,0,1.392,.121,.0045,.017,.0045,7,4)
 for(const s of [-1,1]){
   line(C,trim,.011,[.003*s,1.435,.093],[s*.061,1.499,.067])
   line(C,trim,.006,[s*.105,1.302,.111],[s*.16,1.311,.08])
   line([U,C,.67],trim,.007,[s*.088,1.053,.107],[s*.138,1.146,.077])
   line(C,canvas,.0026,[s*.13,1.359,-.11],[s*.005,1.36,-.134])
 }
 // Broken stitching and a contrasting leather patch catch the light
 // from the follow camera. The collar follows the jacket on a head turn.
 loft(C,trim,0,-.013,[[1.48,.088,.088],[1.489,.089,.089],[1.503,.084,.087],[1.516,.079,.08]],16)
 loft(C,copper,0,-.013,[[1.502,.085,.088],[1.506,.084,.087]],16)
 for(const s of [-1,1]){
    const b=[s*.15,1.376,-.104],m=[s*.08,1.363,-.128]
    line(C,trim,.0022,b,m)
    line(C,trim,.0022,m,[0,1.36,-.14])
    line(C,canvas,.0022,[s*.133,1.35,-.113],[s*.127,1.22,-.102])
    line(C,canvas,.0023,[s*.127,1.22,-.102],[s*.116,1.113,-.102])
    line(C,trim,.003,[s*.099,1.012,-.107],[s*.046,1.031,-.129])
    line(C,trim,.003,[s*.046,1.031,-.129],[0,1.048,-.132])
 }
 loft(C,copper,.002,-.122,[[1.377,.022,.008],[1.399,.022,.008]],10,.49)
 line(C,shadow,.0013,[-.009,1.385,-.132],[.008,1.393,-.132])
 // Side seams, cuffs, palms, four independent fingertip shapes and
 // articulated thumbs. The back of each hand faces the outside.
 for(const s of [-1,1]){
   const x=s*.204,{upper:A,hinge:E,lower:B,hand:W,fingers:F,curl:D,thumb:L}=rig.arms[s]
   loft(A,fabric,x,0,[
     [.889,.038,.038,0,0,.62,B],[.926,.042,.04,0,0,.72,B],
     [.937,.049,.048,0,0,.9,B],[.965,.045,.047,0,0,.92,B],
     [1.064,.055,.05,-.003,0,.8,[B,E,.13]],[1.097,.056,.056,0,0,.96,[B,E,.51]],
     [1.123,.055,.056,-.002,0,.75,E],[1.146,.058,.058,0,0,.85,[A,E,.54]],
     [1.175,.056,.056,0,0,.84,[A,E,.13]],[1.293,.067,.068],
     [1.37,.069,.075],[1.421,.069,.072,0,-s*.004],[1.46,.053,.058,0,-s*.013],[1.48,.028,.044,0,-s*.026,C]
   ],14)
   loft(B,trim,x,0,[[.877,.034,.034],[.883,.038,.036],[.91,.04,.039],[.918,.043,.04]],12)
   if(s>0){
     loft(B,shadow,x,0,[[.85,.031,.034],[.875,.032,.033]])
     oval(B,zipper,x+s*.031,.865,0,.007,.018,.018)
     oval(B,ink,x+s*.036,.865,0,.004,.015,.015)
   }
   loft(W,skin,x,0,[
     [.76,.015,.034],[.782,.02,.043],[.812,.022,.042],
     [.847,.018,.029],[.87,.023,.029,0,0,.83,[B,W,.31]],[.902,.028,.032,0,0,.72,B]
   ],10)
   for(let i=0;i<4;i++){
     const z=.029-.0195*i,h=[.043,.047,.045,.035][i]
     loft(F,light,x,z,[
       [.723-h,.005,.004,0,-s*.004,.75,D],[.73-h,.008,.008,0,-s*.003,.82,D],
       [.723,.009,.008,0,0,.87,[F,D,.55]],[.751,.009,.009],[.772,.009,.009,0,0,.91,[F,W,.44]]
     ],7)
   }
   loft(L,skin,x,.031,[[.757,.006,.007,.028,-s*.039],[.775,.01,.011,.023,-s*.035],[.799,.014,.015,.009,-s*.025],[.827,.016,.015,0,-s*.011]],8)
   const a=rig.legs[s],t=s*.093,m=a.hip,k=a.knee,f=a.foot
   loft(m,denim,t,0,[
     [.108,.059,.064,-.004,0,.68,k],[.134,.064,.069,-.004,0,.85,k],
     [.148,.06,.06,-.007,0,.92,k],[.178,.056,.055,-.006,0,.91,k],
     [.262,.058,.061,-.009,0,.96,k],[.355,.064,.066,-.016,0,1,k],
     [.43,.059,.064,0,0,.89,k],[.468,.063,.072,.004,0,.94,[k,m,.21]],
     [.496,.064,.071,.008,0,1,[k,m,.51]],[.532,.072,.078,.004,0,1.04,[m,k,.13]],
     [.612,.075,.087],[.764,.085,.095],[.852,.092,.094],
     [.919,.089,.099,-.007,0,.93,[m,U,.21]],[.965,.077,.086,-.008,0,.82,[m,U,.9]]
   ],14,.92)
   loft(k,fade,t,-.005,[[.092,.058,.067],[.1,.061,.069],[.129,.061,.071],[.135,.062,.071]],14)
   line(m,fade,.0023,[t+s*.092,.86,-.012],[t+s*.075,.613,-.012])
   // Ankle in the standing pose sits 87 mm over the sole. The binder
   // stores the legs fully extended, below the rest stance.
   loft(f,sole,t,.052,[[-.026,.056,.125],[-.021,.061,.133],[.001,.061,.139],[.006,.06,.135]],14,.72)
   loft(f,cream,t,.053,[
     [.002,.06,.136],[.025,.058,.13,0,0,.92],[.039,.058,.122,-.004],
     [.051,.054,.096,-.022],[.077,.052,.072,-.044],[.115,.051,.061,-.052]
   ],14,.74)
   loft(f,suede,t,-.054,[[.003,.045,.028],[.042,.048,.029],[.068,.039,.026,.001]],10,.78)
   for(let i=0;i<4;i++){
     const y=.049+i*.008,z=.121-.014*i
     line(f,sole,.0032,[t-.031,y,z],[t+.031,y,z-.002],5)
   }
 }
 // A single profiled surface carries the cheeks, eye sockets, eyelids,
 // nasal bridge, lips and jaw. The denser front arc follows the brows
 // and lips. Facial hair shades this skin instead of sitting on a mask.
 const abs=Math.abs
 const soft=(lo,hi,v)=>{const t=clamp((v-lo)/(hi-lo));return t*t*(3-2*t)}
 const arc=(x,y,w,d)=>Math.exp(-((x/w)**2+(y/d)**2))
 const profile=[
   [1.513,.011,.068,.051],[1.521,.038,.088,.021],
   [1.533,.052,.096,-.006],[1.55,.065,.098,-.042],
   [1.57,.069,.097,-.064],[1.594,.074,.094,-.077],
   [1.615,.077,.093,-.081],[1.637,.076,.09,-.083],
   [1.652,.077,.096,-.086],[1.681,.078,.095,-.086],
   [1.71,.076,.088,-.081],[1.738,.064,.068,-.064],[1.754,.036,.041,-.037]
 ]
 const first=positions.length/3,n=122
 const rows=[]
 for(let i=0;i<=84;i++)rows.push(1.513+i*.002)
 rows.push(1.69,1.7,1.71,1.724,1.738,1.749,1.754)
 let k=1
 for(const y of rows){
   while(y>profile[k][0]+.00001)k++
   const a=profile[k-1],b=profile[k],r=(y-a[0])/(b[0]-a[0])
   const curve=j=>{
     const left=profile[max(0,k-2)],right=profile[min(k+1,profile.length-1)]
     const u=(b[j]-left[j])/(b[0]-left[0]),v=(right[j]-a[j])/(right[0]-a[0])
     return a[j]+(b[j]-a[j])*r*r*(3-2*r)+(b[0]-a[0])*r*(1-r)*(u*(1-r)-v*r)
   }
   const w=curve(1),front=curve(2),rear=curve(3)
   const base=positions.length/3
   for(let i=0;i<n;i++){
     const t=i<=50?i*PI/100:i<72?PI/2+(i-50)*PI/22:3*PI/2+(i-72)*PI/100
     const x=w*sin(t),d=abs(x),v=cos(t)
     let tint=light,shade=.92,z=(front+rear+(front-rear)*v)*.5
     if(v>0){
       const xx=d-.032,ey=y-(1.634+.09*xx)
       const brow=y-(1.652+.004*cos((xx-.005)*89))
       const lip=y-(1.561+.0015*cos(d*146)-.0011*cos(d*259))
       const lid=arc(xx,ey,.015,.0055),temple=arc(xx,brow,.023,.01)
       const socket=arc(xx,ey,.021,.013),cheek=arc(d-.041,y-1.605,.027,.02)
       const ridge=arc(x,y-1.62,.01,.038)
       const wing=arc(d-.011,y-1.595,.008,.007)
       const nostril=arc(d-.009,y-1.592,.004,.0026)
       const nose=arc(x,y-1.6,.011,.012)
       const mouth=arc(x,lip,.025,.008)
       z+=v*(.005*cheek+.003*temple-.008*socket+.004*lid+.016*ridge+.018*nose+.009*wing-.004*nostril+
          .004*mouth+.003*arc(x,lip+.004,.015,.0035)-.003*arc(x,lip,.016,.0015)+.004*arc(x,y-1.536,.024,.012))
       const stubble=max(.8*arc(x,lip-.014,.024,.006),soft(-.012,.019,1.562+.046*soft(.035,.072,d)+.056*soft(.068,.078,d)-y))*(1-.81*arc(x,lip,.021,.007))
       shade=(.95+.09*v-.23*socket-.27*nostril-.07*wing+.12*ridge-.15*arc(x,y-1.587,.017,.004))*
         (1-stubble*(.681+.034*sin(i*15.07+y*1914+sin(88*i+365*y))))
       if(abs(ey)<.0049*max(0,1-(xx/.0155)**2)){
         tint=0xe2cdbb;shade=.9
         const pupil=xx*xx+(ey-.0006)**2
         if(pupil<.0062**2)tint=0x372620
         if(pupil<.0038**2)tint=0x110f0d
       }else if(ey>0&&ey<.0064*max(0,1-(xx/.016)**2))shade*=.32
       shade*=1-.85*soft(-.001,.0014,.0046*max(0,1-(xx/.023)**2)-abs(brow))
       if(abs(lip)<.0047*max(0,1-(x/.023)**2)){tint=lips;shade=.87+.12*(lip<0)}
       if(abs(lip)<.0013&&d<.022)shade*=.41
       if(nostril>.26)shade*=.34
     }else shade*=.74
     point(x,y,z,tint,H,shade)
   }
   if(base!==first)join(base-n,base,n)
 }
 cap(first,n,false);cap(positions.length/3-n,n,true)
 // The short cut grows out from a curved line across the nape to a
 // side part. The crown lifts over the forehead in the opposite direction.
 const hairN=62
 for(let j=0;j<21;j++){
   const h=j/20,base=positions.length/3
   for(let i=0;i<hairN;i++){
     const t=TAU*i/hairN,u=sin(t),v=cos(t)
     const front=soft(.27,.85,v),part=arc(u-.51,v-.855,.057,.08)
     const lineY=1.575+.091*(v+1)/2+.041*front-.024*arc(v-.19,abs(u)-.97,.082,.19)-.007*part+.003*sin(4*t)
     const a=Math.asin(clamp((lineY-1.672)/.105,-1,1))
     const l=a+(1.552-a)*h,fold=sin(t*24+4*h)*.0019+cos(t*13+7*h)*.0015
     const lift=front*sin(PI*h)*(.012-.006*u)
     const x=(.089+fold+.004*h)*cos(l)*u-.008*h
     const z=.004+(.108+fold+lift)*cos(l)*v
     const wave=sin(12*t+7*h)+.66*cos(17*t+6*h)
     const y=1.672+.111*sin(l)+lift-abs(u)*.005*part+.0027*sin(5*t)*cos(l)+front*cos(l)*wave*.0041
     point(x,y,z,hair,H,.77+.37*h+fold*103+.218*sin(33*t+6*h)-.28*part)
   }
   if(j)join(base-hairN,base,hairN)
 }
 cap(positions.length/3-hairN,hairN,true)
 for(const s of [-1,1]){
    oval(H,skin,s*.076,1.604,-.001,.012,.03,.018,10,8)
    oval(H,0x885442,s*.082,1.606,.001,.007,.02,.011,9,6)
    oval(H,light,s*.08,1.595,.01,.007,.011,.007,8,6)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute(joints,4))
 g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true))
 g.setIndex(indices)
 g.computeVertexNormals()
 g.userData.control=bones.map((_,i)=>i)
 // Build gait loops from the travel distance and an ankle target.
 // During support the ankle moves back by exactly the distance walked.
 // A smooth return and knee lift bring it forward on the next step.
 const stride=3+4*bones.length,euler=new T.Euler(),q=new T.Quaternion()
 const A=.432,B=.430
 const make=(speed,rate,running)=>{
   const phaseCount=64,frames=new Int16Array(stride*phaseCount)
   const span=speed/rate,w=.238-.116*running
   for(let i=0;i<phaseCount;i++){
     const u=i/phaseCount,o=i*stride
     const phase=TAU*u,swing=sin(phase),breath=sin(phase)
     const power=clamp(speed/1.8)
     let height=speed ? .925-.03*power*sin(phase)**2-.084*running*cos(phase)**2:.923
     for(let b=0;b<bones.length;b++)frames[o+6+b*4]=32767
     function rotate(b,x,y=0,z=0){
       q.setFromEuler(euler.set(x,y,z,'YXZ'))
       const k=o+3+4*b
       frames[k]=q.x*32767;frames[k+1]=q.y*32767;frames[k+2]=q.z*32767;frames[k+3]=q.w*32767
     }
     const pitch=speed ? .037+.158*running:.013+.006*breath
     const counter=swing*(.116*power+.074*running)
     rotate(C,pitch,counter,-.019*cos(phase)*power)
     rotate(H,-pitch*.81,-counter*.72+.031*breath,.012*cos(phase))
     const feet=[]
     for(const s of [-1,1]){
       const arm=rig.arms[s],leg=rig.legs[s]
       const p=(u+(s<0?.5:0))%1
       const reach=-sin(TAU*p)
       const t=clamp((p-w)/(1-2*w))
       const returnStep=t*t*(3-2*t)
       const z=speed?span*(returnStep-p):-s*.035
       const footPitch=speed?sin(PI*t)*(.25+.6*running+.41*cos(PI*t))*power:0
       const airborne=running*.058*max(0,sin(phase)**2-.58)
       const lift=sin(PI*t)**2*(.072*power+.168*running)+airborne
       const y=.087*cos(footPitch)+max(.181*sin(footPitch),-.073*sin(footPitch))+lift
       height=min(height,y+sqrt(max(.14,(A+B-.004)**2-z*z)))
       feet.push({s,leg,y,z,footPitch})
       const pump=power*.358+.219*running
       rotate(arm.upper,.11+.187*running+reach*pump,.028*s,.112*s+.057*running*s)
       rotate(arm.lower,-.275-.265*power-.75*running+min(0,reach)*pump*.41,-.093*s*running,-.037*s)
       rotate(arm.hand,.013,s*.139,s*.044)
       rotate(arm.fingers,0,0,-s*(.24+.82*running))
       rotate(arm.curl,0,0,-s*(.435+.92*running))
       rotate(arm.thumb,-.184,.287*s,-.119*s)
     }
     frames[o+1]=Math.round(height*16384)
     for(const {s,leg,y,z,footPitch} of feet){
       const h=height-y,d=sqrt(z*z+h*h)
       const thigh=atan2(-z,h)-acos(clamp((A*A+d*d-B*B)/(2*A*d),-1,1))
       const knee=acos(clamp((d*d-A*A-B*B)/(2*A*B),-1,1))
       rotate(leg.hip,thigh)
       rotate(leg.knee,knee)
       rotate(leg.foot,footPitch-thigh-knee,0,.003*s)
     }
   }
   return {speed,rate,phaseCount,frames}
 }
 const motions=[make(0,.297,0),make(.94,.859,0),make(1.57,1.076,0),make(2.25,1.362,.078),make(3.77,1.596,.79),make(5.9,1.875,1)]
 return {g,rig,bones,bind,motions,stride}
}
function unpack(T,raw){
 const buffer=ArrayBuffer.isView(raw)?raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength):raw
 const b=new DataView(buffer)
 if(b.byteLength<8||b.getUint32(0,false)!==0x4e594431)throw Error('Driver file header')
 const length=b.getUint32(4,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)))
 const {count,indices,joints,motions,rig}=meta
 const stride=3+4*joints.length
 let ptr=8+length+length%2
 if(joints.length!==24||!count||count>65535||indices%3||motions.length<4||
   ptr+count*20+indices*2+motions.reduce((s,m)=>s+2*stride*m.phaseCount,0)!==buffer.byteLength)
    throw Error('Driver file size')
 const p=new Float32Array(count*3),n=new Int8Array(count*3),c=new Float32Array(count*3)
 const skin=new Uint8Array(count*4),weights=new Uint8Array(count*4)
 for(let i=0;i<count;i++,ptr+=20){
   for(let j=0;j<3;j++){
     const v=b.getUint8(ptr+9+j)/255
     p[3*i+j]=b.getInt16(ptr+2*j,true)/16384
     n[3*i+j]=b.getInt8(ptr+6+j)
     c[3*i+j]=v*v
   }
   for(let j=0;j<4;j++){
     skin[4*i+j]=b.getUint8(ptr+12+j)
     weights[4*i+j]=b.getUint8(ptr+16+j)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(n,3,true))
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.setAttribute('skinIndex',new T.BufferAttribute(skin,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
 g.setIndex(new T.BufferAttribute(new Uint16Array(buffer,ptr,indices),1))
 ptr+=indices*2
 for(const m of motions){
   m.frames=new Int16Array(buffer,ptr,m.phaseCount*stride)
   ptr+=m.frames.byteLength
 }
 const bones=[],bind=[]
 for(const [name,parent,x,y,z] of joints){
   const joint=new T.Bone()
   joint.name=name
   joint.position.set(x,y,z)
   if(parent>=0)bones[parent].add(joint)
   bones.push(joint);bind.push(joint.position.clone())
 }
 rig.bones=bones
 return {g,rig,bones,bind,motions,stride}
}
// The high-detail suit uses the original 37 weights and UV atlas. Its
// fitted bones live under their matching control joints, sharing the same
// movement and yielding one skin draw in the colour and contact passes.
function wardrobe(T,raw){
 const buffer=ArrayBuffer.isView(raw)?raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength):raw
 const b=new DataView(buffer)
 if(b.byteLength<8||b.getUint32(0,false)!==0x4e595731)throw Error('Costume file header')
 const length=b.getUint32(4,true)
 const {count,indices,mapping,sizes,profiles}=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,8,length)))
 let ptr=8+((length+3)&~3)
 if(mapping.length!==37||!count||count>65535||!indices||indices%3||sizes.length!==8||
   sizes[0]!==count*12||sizes[1]!==count*3||sizes[2]!==count*4||sizes[3]!==count*4||
   sizes[4]!==count*4||sizes[5]!==indices*2||sizes[6]<8||sizes[7]<8||
   ptr+sizes.reduce((s,n)=>s+((n+3)&~3),0)!==buffer.byteLength)throw Error('Costume file size')
 if(mapping.some(row=>row.length!==21||!Number.isInteger(row[1])||row[1]<0||row[1]>23)||
   profiles?.length!==2||profiles.some(p=>!p.length||p.length%3))throw Error('Costume skeleton')
 const g=new T.BufferGeometry(),images=[]
 function channel(i,type,size,normalized=false){
   const view=new type(buffer,ptr,sizes[i]/type.BYTES_PER_ELEMENT)
   ptr+=(sizes[i]+3)&~3
   return new T.BufferAttribute(view,size,normalized)
 }
 g.setAttribute('position',channel(0,Float32Array,3))
 g.setAttribute('normal',channel(1,Int8Array,3,true))
 g.setAttribute('uv',channel(2,Uint16Array,2,true))
 g.setAttribute('skinIndex',channel(3,Uint8Array,4))
 g.setAttribute('skinWeight',channel(4,Uint8Array,4,true))
 g.setIndex(channel(5,Uint16Array,1))
 for(let i=6;i<8;i++){
   images.push(new Uint8Array(buffer,ptr,sizes[i]))
   ptr+=(sizes[i]+3)&~3
 }
 g.userData.control=mapping.map(row=>row[1])
 const bones=[],inverse=[]
 for(const row of mapping){
   const joint=new T.Bone()
   joint.name=row[0];joint.matrix.fromArray(row,5)
   joint.matrixAutoUpdate=false
   bones.push(joint)
   inverse.push(new T.Matrix4().makeTranslation(-row[2],-row[3],-row[4]))
 }
 return {g,images,profiles,bones,inverse}
}
async function textures(T,fit){
 const results=await Promise.allSettled(fit.images.map(bytes=>
   createImageBitmap(new Blob([bytes],{type:'image/jpeg'}),{colorSpaceConversion:'none'})))
 if(results.some(r=>r.status!=='fulfilled')){
   for(const r of results)r.value?.close()
   throw Error('Could not open driver atlas')
 }
 const maps=results.map((r,j)=>{
   const tex=new T.Texture(r.value)
   tex.name=j?'GT • Boulevard surface':'GT • Boulevard colour'
   if(!j)tex.colorSpace=T.SRGBColorSpace
   tex.flipY=false;tex.anisotropy=4;tex.needsUpdate=true
   return tex
 })
 fit.map=maps[0];fit.normalMap=maps[1]
 return fit
}
function closeFit(fit){
 if(!fit)return
 for(const map of [fit.map,fit.normalMap]){
   if(!map)continue
   map.image?.close?.()
   map.dispose()
 }
}
// The taxi keeps the same rig and atlas as the walking character. Work
// from the rest pose in metres so the check follows the cloth as it moves.
// Build only on the first cab ride. Neither the original suit nor its
// uv/weight streams are edited.
function* cabOutfit(T,g){
 const {sin,cos,PI,exp,hypot,round}=Math
 const org=g.attributes.position.array,N=org.length/3,index=g.index.array
 const geo=new T.BufferGeometry()
 const rows=[],faces=[],skip=new Uint8Array(N)
 // The brim, crown and feather are discrete UV islands. Keep islands
 // connected to the head below the lowest brim point, including the
 // separate eyelid. Close the forehead at the fedora seam. The face (including ears),
 // the back of the neck and the short sideburns retain their original UVs.
 const parent=new Uint16Array(N)
 for(let i=0;i<N;i++){
   if((i&16383)===16383)yield
   parent[i]=i
   const y=org[3*i+1],z=org[3*i+2]
   skip[i]=y>1.6941&&!(y<1.711&&z>.08&&z<.115&&abs(org[3*i])<.058)?1:0
 }
 function find(i){
    while(i!==parent[i])i=parent[i]=parent[parent[i]]
    return i
 }
 for(let i=0;i<index.length;i+=3){
   if((i&16383)===0)yield
   const ia=index[i]
   if(org[ia*3+1]<1.622)continue
   const a=find(ia),b=find(index[i+1]),c=find(index[i+2])
   parent[b]=parent[c]=a;skip[a]&=skip[b]&skip[c]
 }
 for(let i=0;i<N;i++)skip[i]=skip[find(i)]
 yield
 // A grid panel with weighted border normals. Open grids permit separate
 // outside and fold normals on the collar. Closed rings weld at the nape.
 let added=0
 function panel(n,h,loop,sign,tag,point){
   const stride=n+(loop?0:1),base=N+added,v=[]
   for(let j=0;j<=h;j++)for(let i=0;i<stride;i++)v.push(point(i/n,j/h))
   const at=(i,j)=>max(0,min(j,h))*stride+(loop?(i+n)%n:min(n,max(0,i)))
   for(let j=0;j<=h;j++)for(let i=0;i<stride;i++){
     const l=v[at(i-1,j)],r=v[at(i+1,j)],d=v[at(i,j-1)],t=v[at(i,j+1)]
     const a=r[0]-l[0],b=r[1]-l[1],c=r[2]-l[2]
     const u=t[0]-d[0],f=t[1]-d[1],w=t[2]-d[2]
     const x=b*w-c*f,y=c*u-a*w,z=a*f-b*u,k=sign*127/(hypot(x,y,z)||1)
     const q=v[at(i,j)]
     rows.push([q[0],q[1],q[2],round(k*x),round(k*y),round(k*z),tag,i/n,j/h])
     if(i<n&&j<h){
       const A=base+at(i,j),B=base+at(i+1,j),C=A+stride,D=B+stride
       if(sign>0)faces.push(A,B,C,C,B,D)
       else faces.push(A,C,B,C,D,B)
     }
   }
   added+=v.length
 }
 const bump=x=>exp(-x*x)
 panel(64,9,true,1,2,(u,v)=>{
   const a=u*2*PI,s=sin(a),c=cos(a),y=1.713+.055*v
   // Sit beneath the original brow and sideburns. Draw the upper edge
   // back inside the hair so the part can remain finely scalloped.
   const temple=limit((.81-c)*2.3)
   const taper=Math.sqrt(1-((y-1.705)/.114)**2)
     *(1-.128*temple-.051*bump(v*6)-.112*limit((v-.635)/.365))
   return [s*.0803*taper,y,.024+c*.0987*taper]
 })
 yield
 // Short tapered cut. Sweep the part back from the driver's left temple
 // and lift the locks around it. A deliberately uneven edge sits over the
 // forehead patch and below the old hairline behind the ears.
 function crop(a,v){
   const c=cos(a),s=sin(a),fore=limit((c-.18)*1.32)
   const temple=limit((c+.71)*1.5)
   const line=1.635+.067*temple+fore*(.045+.009*bump((abs(s)-.51)*7))
     +.0015*sin(7*a)+.0012*sin(23*a)+.0011*cos(38*a)
   const y=line+(1.811-line)*sin(v*1.569)
   const cap=max(0,(y-1.716)/.095)
   const roundness=Math.sqrt(max(.00008,1-cap*cap))
   const sweep=sin(PI*v)*(.87+.32*c)
   const stripe=26*a-3.4*sweep+1.2*sin(7*a)+.32*sin(11*a+v*8)
   const curl=.0034*sin(stripe)+.0018*sin(46*a+11*v)
   const part=.006*bump((a-.624+.44*v)*23)*fore
   const nape=limit((1.704-y)/.071)
   const bulk=roundness*(.99+.033*sweep)-.067*bump(v*27)-.20*nape
   const radius=(curl*sweep-part)*roundness
   const x=s*((.0857-.005*c)*bulk+radius)-.008*v*v
   const z=.024+c*((.106+.005*c)*bulk+radius)-.009*v*v
   return [x,y+(.004*sin(a*3+.57)+.006*c)*sweep+radius*(cap+.19),z]
 }
 panel(104,23,true,1,1,(u,v)=>crop((u-.5)*2*PI,v))
 yield
 // Break up the profile with a few small groups of swept hair. They
 // belong to the same skinned draw as the scalp, with a shared root.
 for(let i=0;i<37;i++){
   if(i%12===11)yield
   const a=(i/37-.5)*2*PI,root=.09+.28*(.5+.5*sin(i*36.76))
   const height=.19+.15*(.5+.5*sin(i*3.226)),span=.037+.012*sin(i*2.28)
   panel(4,5,false,1,1,(u,v)=>{
     const theta=a+span*(2*u-1)*(1-v*.97)-v*(.064+.09*cos(a))
     const q=crop(theta,root+v*height)
     const lift=.0069*(1-v*.71)*sin(PI*u)*sin(2.21*v)-.0016*(1-v)
     q[0]+=lift*sin(theta);q[1]+=lift*(.65+v);q[2]+=lift*cos(theta)
     return q
   })
 }
 // A pair of rolled button-down leaves. The overlap lies in front of
 // the tee, continuing as a soft stand around the back of the neck.
 for(const side of [-1,1])panel(36,6,false,side,3,(u,v)=>{
    const a=.522-.176*v+(PI-.522+.176*v)*u,c=cos(a),s=sin(a)
    const f=max(c,0),b=max(-c,0),arch=sin(PI*v)
    const point=bump(u*13)
    const x=side*(s*(.108-.033*v+.004*arch)+.021*point*(1-v))
    const y=1.516+.038*b-.042*f-.029*point*(1-v)+(.057+.010*f-.019*b)*v
    const z=c*(.109+.026*f-.032*v+.006*arch)-.011+.011*b-.003*point
    return [x,y,z]
 })
 yield
 const count=N+added
 if(count>65535)throw Error('Taxi outfit exceeds the fitted skin index range')
 for(const [name,src] of Object.entries(g.attributes)){
   const a=new src.array.constructor(count*src.itemSize)
   a.set(src.array)
   geo.setAttribute(name,new T.BufferAttribute(a,src.itemSize,src.normalized))
 }
 const tags=new Uint8Array(count)
 geo.setAttribute('taxiPanel',new T.BufferAttribute(tags,1))
 const {position,normal,skinIndex,skinWeight,uv}=geo.attributes
 const P=position.array,Q=normal.array,J=skinIndex.array,W=skinWeight.array,U=uv.array
 for(let i=0;i<added;i++){
    const q=rows[i],id=N+i
    for(let j=0;j<3;j++){P[3*id+j]=q[j];Q[3*id+j]=q[3+j]}
    tags[id]=q[6]
    U[2*id]=round(q[7]*65535);U[2*id+1]=round(q[8]*65535)
    if(q[6]===3){
      const neck=round(255*limit((q[1]-1.461)/.085))
      const head=round(52*limit((q[1]-1.541)/.043))
      J[id*4]=4;J[id*4+1]=5;J[id*4+2]=6
      W[id*4]=255-neck;W[id*4+1]=neck-head;W[id*4+2]=head
    }else{J[4*id]=6;W[4*id]=255}
 }
 yield
 // Reduce the relief of the old lapels and tie, retaining the shoulder
 // cap, pocket welt, sleeve creases and articulation at the waist.
 for(let i=0;i<N;i++){
   if((i&8191)===8191)yield
   const x=P[3*i],y=P[3*i+1],z=P[3*i+2],a=abs(x)
   if(y>1.712&&a<.079&&z>.04&&!skip[i]){
     // The former brim bent the normals down along a sloped arc.
     // Continue the restored upper cranium under the hair in both
     // position and normal, feathering out at the outer brow.
     const fade=limit((y-1.712)/.011)*limit((z-.04)/.023)
     const dz=.099*Math.sqrt(max(.02,1-(x/.081)**2-((y-1.705)/.114)**2))
     P[3*i+2]+=fade*(.024+dz-z)
     const nx=x/.081**2,ny=(y-1.705)/.114**2,nz=dz/.099**2
     const r=127/hypot(nx,ny,nz)
     for(let h=0;h<3;h++){
       const d=3*i+h
       Q[d]=round(Q[d]*(1-fade)+(h===0?nx:h===1?ny:nz)*r*fade)
     }
   }
   if(y<1.01||y>1.574||z<.018||a>.192)continue
   const rise=limit((y-1.296)/.31)
   const layer=limit((z-.018)/.043)*limit((.192-a)/.063)*limit((y-1.01)/.063)
      *limit((1.574-y)/.037)
   const target=.136+.008*bump((y-1.296)*14)-1.44*x*x-.091*rise**1.18
   P[3*i+2]+=layer*(target-z)*.925
   const nx=2.88*x,ny=.345*rise,l=127/hypot(nx,ny,1)
   Q[3*i]=round(Q[3*i]*(1-layer)+nx*l*layer)
   Q[3*i+1]=round(Q[3*i+1]*(1-layer)+ny*l*layer)
   Q[3*i+2]=round(Q[3*i+2]*(1-layer)+l*layer)
 }
 const I=new Uint16Array(index.length+faces.length)
 let end=0
 for(let q=0;q<index.length;q+=3){
   if((q&16383)===0)yield
   const a=index[q],b=index[q+1],c=index[q+2]
   if(skip[a]||skip[b]||skip[c])continue
   I[end++]=a;I[end++]=b;I[end++]=c
 }
 I.set(faces,end)
 geo.setIndex(new T.BufferAttribute(I.subarray(0,end+faces.length),1))
 geo.userData.control=g.userData.control
 return geo
}
function cabCloth(T,base){
 const cloth=new T.MeshStandardMaterial({map:base.map,normalMap:base.normalMap,
   roughness:.79,metalness:.006,side:T.DoubleSide})
 cloth.name='Cab • navy gilet and brushed cotton'
 cloth.normalScale.set(.48,-.48)
 cloth.customProgramCacheKey=()=>'cab-shirt-1'
 cloth.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float taxiPanel; varying vec4 vCabRest;\n'+
     shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nvCabRest=vec4(position,taxiPanel);')
   shader.fragmentShader=`
   varying vec4 vCabRest;
   float cabGrain(vec3 a){
     a=fract(a*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);
     return fract((a.x+a.y)*a.z);
   }
   float cabBand(float d,float size,float pixel){
     return (1.-smoothstep(max(0.,size-pixel),size+pixel,d))*min(1.,size/max(.00005,pixel));
   }
   vec3 cabWeave(vec2 m,float blur){
     // Plaid in fabric space. Average the fine pinstripes and then
     // the wider checks as each passes below the visible pixel size.
     vec2 q=abs(fract(m/.052+.5)-.5)*.052;
     vec2 wide=vec2(1.)-smoothstep(vec2(.008-blur),vec2(.008+blur),q);
     vec2 mid=vec2(1.)-smoothstep(vec2(.0026-blur),vec2(.0026+blur),abs(q-.016));
     float crossThread=wide.x+wide.y;
     vec3 navy=vec3(.038,.087,.154),blue=vec3(.196,.325,.413);
     vec3 body=mix(blue,navy,clamp(.48*crossThread+.13*(mid.x+mid.y),0.,1.));
     float fine=cabBand(min(q.x,q.y),.0014,blur);
     float copper=cabBand(min(abs(q.x-.022),abs(q.y-.022)),.0011,blur);
     body=mix(body,vec3(.52,.58,.57),fine*.62);
     body=mix(body,vec3(.337,.166,.08),copper*.72);
     return mix(body,vec3(.146,.229,.311),smoothstep(.005,.022,blur));
   }
   void cabTailor(inout vec4 surface){
     vec3 base=surface.rgb;
     vec3 p=vCabRest.xyz;
     float kind=vCabRest.w,x=abs(p.x),y=p.y,z=p.z;
     vec3 delta=fwidth(p);
     float blur=max(.0001,.52*length(delta));
     float fine=1.-smoothstep(.00048,.0027,blur);
     float fuzz=(cabGrain(floor(903.*p))-.5)*fine;
     float jaw=smoothstep(1.553,1.591,y)*smoothstep(.073,.1,z);
     float neck=1.612-.043*smoothstep(-.033,.078,z);
     float face=max(jaw,smoothstep(neck-.005,neck+.005,y));
     // The nape, sideburns and temples carry across onto the original
     // UV islands. Keep colour at the beard line. Preserve the ears.
     if(kind<1.5&&(face>.95||kind>.5)){
       float dark=1.-smoothstep(.042,.125,dot(base,vec3(.25,.64,.11)));
       float grown=smoothstep(1.644,1.67,y)*smoothstep(.031,.061,x)*(1.-smoothstep(.048,.081,z));
       float nape=smoothstep(1.614,1.636,y)*(1.-smoothstep(-.041,-.014,z));
       float hair=kind>.5?1.:max(grown,nape)*dark;
       if(hair>.02){
         float t=y-1.695;
         float a=atan(p.x,abs(z-.023)<.00001?.00001:z-.023);
         float wave=a+(.31+.24*cos(a))*sin(t*19.)+.029*sin(a*6.+t*51.);
         float salt=smoothstep(.05,.083,x)*(1.-smoothstep(1.711,1.76,y));
         float tuft=.58+.17*sin(21.*wave)+.22*sin(34.*wave+.13*sin(16.*a)+t*39.);
         float filaments=cabGrain(vec3(floor(108.*wave),floor(y*52.),floor(t*28.)));
         float gleam=smoothstep(.75,.99,filaments)*(.24+.76*salt);
         vec3 strands=vec3(.026,.017,.012)*(.44+tuft)+vec3(.053,.051,.049)*salt*.34;
         strands+=vec3(.166,.157,.148)*(mix(.078,gleam,fine)*.74+fuzz*.065);
         if(kind>.5){surface=vec4(strands,0.);return;}
         base=mix(base,strands,hair);
         if(hair>.88){surface=vec4(base,.3);return;}
       }
     }
     vec3 skin=vec3(.667,.356,.226)*(.983+.037*fuzz);
     if(kind>1.5&&kind<2.5){surface=vec4(skin,0.);return;}
     if(kind<.5&&face>.01){
       float forehead=smoothstep(1.7135,1.723,y)*(1.-smoothstep(.052,.067,x))*smoothstep(.049,.075,z);
       base=mix(base,skin,forehead);
       float side=smoothstep(.017,.071,x);
       float beardLine=1.603+.045*side+.016*(1.-smoothstep(.039,.095,z));
       float jawLine=smoothstep(1.558,1.587,y)*smoothstep(.026,.059,z)
         *(1.-smoothstep(beardLine-.009,beardLine+.018,y));
       float upperLip=smoothstep(1.622,1.631,y)*(1.-smoothstep(1.633,1.644,y+.085*x))
         *(1.-smoothstep(.019,.038,x))*smoothstep(.097,.11,z);
       float beard=max(jawLine,upperLip);
       float fleck=(cabGrain(floor(p*1437.))-.5)*fine;
       base=mix(base,vec3(.038,.024,.02),beard*(.551+fleck*.364));
       base+=beard*vec3(.073,.062,.054)*smoothstep(.373,.49,fleck);
       if(face>.99){surface=vec4(base*mix(vec3(.925,.911,.89),vec3(1.),forehead),.93*(1.-forehead));return;}
     }
     // Leave the original grips, nails, trouser legs and shoes alone.
     float cuff=y-.974-.406*(x-.42)+.106*(z-.02);
     if((x>.292&&cuff<-.005)||y<.607)return;
     if(y<.935){surface=vec4(base*vec3(.69,.805,.918),.75);return;}
     float collar=step(2.5,kind);
     float outer=x-.19-.11*(1.40-y)-.52*abs(z+.033)*smoothstep(1.36,1.49,y);
     float sleeve=smoothstep(-.003,.003,outer);
     float front=smoothstep(.014,.045,z);
     float openWidth=.038+.24*clamp(y-1.296,0.,.245);
     float opening=(openWidth-x)*front-(1.-front);
     float check=max(sleeve,max(smoothstep(-.002,.002,opening),collar));
     check=max(check,smoothstep(1.524,1.551,y+.251*z));
     vec2 arms=vec2(x*.806+(y-1.416)*.419+.67*z,
                    y*.908-.42*x+.078*z);
     vec2 thread=mix(vec2(p.x,y-.26*z),arms,sleeve);
     if(collar>.5)thread=vec2(x-.58*z+.017,.67*y+.61*z);
     vec3 cotton=cabWeave(thread,blur);
     float slit=(y-1.451)*.439-x;
     float chest=smoothstep(-.001,.002,slit)*front*(1.-collar);
     float band=cabBand(abs(slit-.004),.002,blur);
     float placket=cabBand(x,.0105,blur)*(1.-smoothstep(1.422,1.462,y));
     float stud=cabBand(length(vec2(x,mod(y-.049,.087)-.0435)),.0053,blur);
     cotton*=1.-.18*placket;
     cotton=mix(cotton,vec3(.579,.59,.57),stud*.66*placket);
     cotton=mix(cotton,vec3(.068,.076,.081),band*front*.45*(1.-collar));
     cotton*=.92+.18*collar;
     // Quilted navy shell. The armhole binding and twin rows of
     // topstitching wrap around the padded shoulder seam.
     float yoke=abs(y-1.436+.077*x-.042*z);
     float segment=abs(fract((y+1.1*x*x)/.117+.082)-.5);
     vec3 vest=vec3(.023,.041,.069)*(.97+.14*cos(segment*6.283));
     vest*=1.-.39*cabBand(yoke,.0027,blur)-.17*cabBand(abs(yoke-.0048),.0009,blur);
     float welt=cabBand(abs(outer+.004),.006,blur);
     vest=mix(vest,vec3(.012,.024,.039),welt);
     float zip=cabBand(abs(opening+.003),.0021,blur);
     vest=mix(vest,vec3(.195,.215,.221),zip*(.64+.12*cos(y*1420.)*fine));
     vec3 tint=mix(vest,cotton,check);
     vec3 chestTone=vec3(.465,.22,.139)*(.74+.2*clamp((y-1.436)*7.,0.,1.));
     tint=mix(tint,chestTone,chest);
     tint=mix(tint,base,face*(1.-collar));
     surface=vec4(tint*(1.+fuzz*.166),mix(.64,.027,max(chest,collar)));
   }
   `+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec4 cabSurface=vec4(diffuseColor.rgb,.93);
     cabTailor(cabSurface);
     diffuseColor.rgb=cabSurface.rgb;
   `).replace('#include <normal_fragment_maps>',`
     vec3 cabSmoothNormal=normal;
     #include <normal_fragment_maps>
     normal=normalize(mix(cabSmoothNormal,normal,cabSurface.w));
   `)
 }
 return cloth
}
function CityTourerDriver(k,raw,dress){
 const {T}=k,group=new T.Group()
 group.name='GT • performer'
 let disposed=false,ready=false,mesh,rig,bones,bind,motions,stride,error=null
 let cycle=0,playing=false,fit=null,wardrobeError=null
 let suit,cab=null,cutting=null,onDuty=false
 function linkAlternate(enteringCab){
   // The proxy only goes through the shader queue, never the scene.
   const proxy=new T.SkinnedMesh(enteringCab?cab.geometry:fit.g,enteringCab?cab.material:suit)
   proxy.skeleton=mesh.skeleton
   k.prepare.swap(proxy,()=>{if(cab)cab.linked=true},()=>!disposed)
 }
 function duty(active,preflight=false){
   if(!fit||!ready||onDuty===active)return true
   if(active&&!cab){
     // On a real car the first cut shares the streaming budget with
     // the body and cabin. A paused or offline inspection can finish
     // it synchronously without relying on an animation frame.
     const sliced=k.playerCar&&k.prepare?.swap
     const until=sliced?performance.now()+2.6:Infinity
     cutting??=cabOutfit(T,fit.g)
     let step
     do step=cutting.next()
     while(!step.done&&(!sliced||performance.now()<until))
     if(!step.done)return false
     cutting=null
     cab={geometry:step.value,material:cabCloth(T,suit),linked:true,deferSuit:false}
     k.inMotion?.(cab.material)
     if(sliced){
       // A cold tour stages the taxi with the car. Submit the other
       // material now for the walk back out. When a running car becomes
       // a taxi, keep the old skin visible until its replacement links.
       cab.linked=preflight
       linkAlternate(!preflight)
     }else cab.deferSuit=preflight&&!!k.initialGame
   }
   if(active&&!cab.linked&&!preflight)return false
   onDuty=active
   mesh.geometry=active?cab.geometry:fit.g
   mesh.material=active?cab.material:suit
   return true
 }
 function costume(s,preflight=true){
   // A direct tour link assembles its car before fares takes control.
   // The initial request is the authoritative mode during that handoff.
   const mode=s&&k.initialGame?.mode
   if(cab?.deferSuit&&k.prepare?.swap){
     cab.deferSuit=false
     linkAlternate(false)
   }
   return duty(!!((s?.taxi||s?.tour||mode==='tour'||mode==='taxi')&&!s?.parked&&!s?.boarding),preflight)
 }
 const panels=[],carry=[],fold=new T.Matrix4()
 const pole=new T.Vector3(),shin=new T.Vector3(),axis=new T.Vector3()
 const bend=new T.Quaternion(),lower=new T.Quaternion()
 const anchor=new T.Vector3(),pelvis=new T.Quaternion()
 let lastSpan=0,moving=0,phase=0,step=0,stance=0,travel=0,endSpan=0,runSpeed=0
 function shoe(chain,points){
   const [,calf,foot]=chain
   return {chain,points,A:bind[calf].length(),B:bind[foot].length(),
     last:new T.Vector3(),start:new T.Vector3(),goal:new T.Vector3(),joint:new T.Vector3(),
     old:new T.Quaternion(),flat:new T.Quaternion(),tilt:new T.Quaternion(),height:0,clear:0,base:0}
 }
 const a=new T.Quaternion(),b=new T.Quaternion()
 const hip=new T.Vector3(),controllers=[],soles=[]
 const reach=new T.Vector3(),root=new T.Vector3()
 function boot(bytes,costume){
   if(disposed){closeFit(costume);return false}
   fit=costume||null
   const decoded=bytes?unpack(T,bytes):cityLocalPlayer(T)
   ;({rig,bones,bind,motions,stride}=decoded)
   const cloth=new T.MeshStandardMaterial({vertexColors:!fit,roughness:.784,metalness:.01,side:T.DoubleSide})
   cloth.name='GT • day suit'
   if(fit){
     cloth.map=fit.map||null;cloth.normalMap=fit.normalMap||null
     cloth.normalScale.set(.56,-.56)
     for(let i=0;i<fit.bones.length;i++)bones[fit.g.userData.control[i]].add(fit.bones[i])
     for(let j=0;j<4;j++){
       const joint=fit.bones[25+j]
       const panel={joint,bind:joint.matrix.clone(),pivot:new T.Vector3().setFromMatrixPosition(joint.matrix)}
       if(j%2){
         panel.thigh=fit.bones[29+2*(j-1)]
         panel.thighRest=panel.thigh.matrix.clone()
         panel.tilt=new T.Quaternion()
       }
       panels.push(panel)
     }
     decoded.g.dispose()
   }
   k.inMotion?.(cloth)
   suit=cloth
   mesh=new T.SkinnedMesh(fit?fit.g:decoded.g,cloth)
   mesh.name=bytes?'GT • Nocturne':'Manhattan • local player'
   mesh.add(bones[0])
   if(fit)mesh.bind(new T.Skeleton(fit.bones,fit.inverse),new T.Matrix4())
   else mesh.bind(new T.Skeleton(bones))
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.91,.07),1.36)
   group.add(mesh)
   mesh.receiveShadow=true
   k.actorLight?.skin?.(mesh)
   controllers.push(rig.arms[-1],rig.arms[1])
   for(const id of [rig.chest,rig.head])carry.push({pose:bones[id].quaternion,last:new T.Quaternion()})
   for(const arm of controllers)for(const id of [arm.upper,arm.lower,arm.hand])
      carry.push({pose:bones[id].quaternion,last:new T.Quaternion()})
   // Keep the very same shoe support profile used by Nocturne's stride.
   for(const side of [-1,1]){
     const l=rig.legs[side],chain=[l.hip,l.knee,l.foot],points=[]
     if(fit){
       soles.push(shoe(chain,new Float32Array(fit.profiles[side<0?0:1])))
       continue
     }
     const {position,skinIndex}=decoded.g.attributes
     root.copy(bind[0])
     for(const id of chain)root.add(bind[id])
     for(let i=0;i<position.count;i++){
       if(skinIndex.getX(i)!==l.foot||position.getY(i)>.122)continue
       reach.fromBufferAttribute(position,i).sub(root)
       points.push(reach.x,reach.y,reach.z)
     }
     soles.push(shoe(chain,new Float32Array(points)))
   }
   // A neutral coat still stands away from the body. Preserve that
   // resting shape on reset as well as on the first animation sample.
   if(fit){
     drape()
     for(const panel of panels)panel.rest=panel.joint.matrix.clone()
   }
   ready=true;walk(0,0,0)
   return true
 }
 // The original fitted sleeves fold on a bisector at the elbow.
 function hinges(){
   if(!ready)return
   for(let j=0;j<2;j++){
     const arm=controllers[j],fore=bones[arm.lower],seam=bones[arm.hinge]
     seam.position.copy(fore.position)
     seam.quaternion.identity().slerp(fore.quaternion,.5)
   }
 }
 function reset(){
   if(!ready)return
   for(let i=0;i<bones.length;i++){
     const q=bones[i]
     q.position.copy(bind[i]);q.quaternion.identity();q.scale.setScalar(1)
   }
   for(let i=0;i<panels.length;i++){
     const {joint,rest,thigh,thighRest}=panels[i]
     if(thigh){thigh.matrix.copy(thighRest);thigh.matrixWorldNeedsUpdate=true}
     joint.matrix.copy(rest);joint.matrixWorldNeedsUpdate=true
   }
   playing=false;launched=false
 }
 function rotation(q,data,j){
   return q.set(data[j]/32767,data[j+1]/32767,data[j+2]/32767,data[j+3]/32767).normalize()
 }
 function sample(motion,t,w){
   const {frames,phaseCount}=motion
   t+=motion.lead||0
   const r=(t-floor(t))*phaseCount,f=floor(r),s=r-f
   const u=f*stride,v=(f+1)%phaseCount*stride
   hip.set((1-s)*frames[u]+s*frames[v],(1-s)*frames[u+1]+s*frames[v+1],(1-s)*frames[u+2]+s*frames[v+2])
      .multiplyScalar(1/16384)
   if(w===1)bones[0].position.copy(hip)
   else bones[0].position.lerp(hip,w)
   for(let i=0;i<bones.length;i++){
     const j=3+4*i
     const q=bones[i].quaternion
     rotation(a,frames,u+j).slerp(rotation(b,frames,v+j),s)
     if(w===1)q.copy(a)
     else q.slerp(a,w)
   }
 }
 // Distance of the lowest point of the tilted boot below the ankle.
 function depth(shoe){
   const {x,y,z,w}=shoe.tilt,p=shoe.points
   const u=2*(x*y+z*w),v=1-2*(x*x+z*z),r=2*(y*z-x*w)
   let d=0
   for(let i=0;i<p.length;i+=3)d=min(d,u*p[i]+v*p[i+1]+r*p[i+2])
   return .00045-d
 }
 // Preserve the loaded sole at the pavement. A genuine running stride
 // still has its free flight with both feet off the ground.
 function plant(speed){
   let ground=1
   for(let j=0;j<2;j++){
     const s=soles[j],pose=s.tilt
     pose.copy(bones[0].quaternion)
     s.goal.copy(bones[0].position)
     for(let i=0;i<3;i++){
       const joint=bones[s.chain[i]]
       s.goal.add(reach.copy(joint.position).applyQuaternion(pose))
       pose.multiply(joint.quaternion)
     }
     s.clear=s.goal.y-depth(s)
     ground=min(ground,s.clear)
   }
   const air=limit((speed-1.8)/1.05)
   const shift=-ground+air*max(0,ground)
   bones[0].position.y+=shift
   for(let j=0;j<2;j++){
     soles[j].goal.y+=shift;soles[j].clear+=shift
   }
 }
 // The original thigh and shin lengths are invariant. Point each link
 // towards the measured ankle without changing its sole's orientation.
 function solve(s,guide){
   const thigh=bones[s.chain[0]],knee=bones[s.chain[1]],foot=bones[s.chain[2]]
   const base=bones[0].quaternion,A=s.A,B=s.B
   axis.subVectors(s.goal,s.joint)
   const d=max(.095,axis.length()),along=(A*A-B*B+d*d)/(2*d)
   const height=Math.sqrt(max(0,A*A-along*along))
   axis.multiplyScalar(1/d)
   a.multiplyQuaternions(base,thigh.quaternion)
   b.multiplyQuaternions(a,knee.quaternion)
   reach.copy(knee.position).applyQuaternion(a).normalize()
   pole.copy(reach).addScaledVector(axis,-axis.dot(reach))
   // A nearly straight leg needs a stable forward bend plane.
   pole.z+=.095
   pole.lerp(root.set(s===soles[0]?-.073:.073,0,1),guide)
   pole.addScaledVector(axis,-axis.dot(pole)).normalize()
   shin.copy(axis).multiplyScalar(along).addScaledVector(pole,height).normalize()
   bend.setFromUnitVectors(reach,shin).multiply(a)
   thigh.quaternion.copy(base).invert().multiply(bend)
   reach.copy(foot.position).applyQuaternion(b).normalize()
   shin.copy(axis).multiplyScalar(d-along).addScaledVector(pole,-height).normalize()
   lower.setFromUnitVectors(reach,shin).multiply(b)
   knee.quaternion.copy(bend).invert().multiply(lower)
   foot.quaternion.copy(lower).invert().multiply(s.tilt)
 }
 function begin(direction,remaining,sign){
   phase=direction?1:2;travel=step=0;endSpan=remaining
   stance=soles[0].height<soles[1].height?0:1
   if(remaining&&abs(soles[0].height-soles[1].height)<.042)stance=soles[0].last.z*sign>soles[1].last.z*sign?0:1
   if(direction&&abs(soles[0].height-soles[1].height)<.01)stance=soles[0].last.z*direction>soles[1].last.z*direction?0:1
   for(let j=0;j<2;j++){
     const s=soles[j]
     s.start.copy(s.last);s.flat.copy(s.old);s.base=s.height
   }
   anchor.copy(bones[0].position)
   pelvis.copy(bones[0].quaternion)
 }
 function smooth(x){const t=limit(x);return t*t*(3-2*t)}
 function transition(delta,left){
   travel+=delta
   const launch=phase===1
   const progress=launch?step/.242:endSpan?1-left/endSpan:step/.324
   if(progress>=1){phase=0;return}
   const amount=smooth(progress)
   bones[0].position.lerp(anchor,1-amount)
   bones[0].quaternion.slerp(pelvis,1-amount)
   let drop=0,split=.486
   if(!launch&&endSpan){
     // Divide a stop in proportion to the two remaining step lengths.
     // The trailing foot may have farther to travel at a car door.
     const r=endSpan*Math.sign(travel)
     const d0=abs(r+soles[0].goal.z-soles[0].start.z)
     const d1=abs(r+soles[1].goal.z-soles[1].start.z)
     split=min(.73,max(.27,(stance===0?d1:d0)/(d0+d1+.0001)))
   }
   for(let j=0;j<2;j++){
     const s=soles[j],support=j===stance
     const t=launch?amount:support?smooth((progress-split)/(1-split)):smooth(progress/split)
     const blend=launch&&support?smooth((progress-.38)/.62):t
     const start=s.start.z-(support||!launch?travel:travel*(1-smooth(progress/.38)))
     const end=s.goal.z+(endSpan?Math.sign(travel)*left:0)
     const landing=launch&&!support?.315*Math.sign(travel)*min(1,runSpeed):end
     const aim=end+(landing-end)*(1-amount)
     s.goal.z=start+(aim-start)*blend
     s.goal.x=s.start.x+(s.goal.x-s.start.x)*(support?blend:t)
     s.tilt.slerp(s.flat,1-t)
     const arch=launch?support?0:.029:min(.053,.157*abs(end-start))
     const base=!launch&&support?s.base*(1-smooth(progress/.22)):s.base
     s.clear=base+(s.clear-base)*t+4*t*(1-t)*arch
     s.goal.y=depth(s)+s.clear
     s.joint.copy(bones[s.chain[0]].position).applyQuaternion(bones[0].quaternion).add(bones[0].position)
     const dx=s.goal.x-s.joint.x,dz=s.goal.z-s.joint.z,len=s.A+s.B-.00001
     const height=Math.sqrt(max(.16,len*len-dx*dx-dz*dz))
     const excess=s.joint.y-s.goal.y-height-.019
     if(!launch&&excess>0){
       // Roll off the toe or settle the leading heel on long final
       // steps. Avoid an exaggerated dip to reach a distant ankle.
       const pitch=dz<0?min(.64,excess*7.5):-min(.46,excess*14)
       a.setFromAxisAngle(axis.set(1,0,0),pitch*min(1,8*progress,8*(1-progress)))
       s.tilt.premultiply(a)
       s.goal.y=depth(s)+s.clear
     }
     drop=max(drop,s.joint.y-s.goal.y-height)
   }
   bones[0].position.y-=drop
   for(let j=0;j<2;j++){
     const s=soles[j]
     s.joint.y-=drop
     // The incoming clip may be on the opposite stride when a stop
     // reverses mid-step. Keep each kneecap over its own foot.
     solve(s,.51)
   }
 }
 // Animate in the runner's frame. The walker supplies the world-space
 // flight, so the boots only need their clearance relative to that arc.
 let lead=1,launched=false,arc=0,brace=0,planting=0
 const attitude=new T.Euler()
 function airPose(jump,pace){
   arc=brace=planting=0
   if(!jump){launched=false;return}
   const airborne=jump.air??jump.height>0
   if(airborne&&!launched)lead=soles[0].last.z>soles[1].last.z?0:1
   launched=airborne
   const rise=jump.vy,h=max(0,jump.height)
   const left=(rise+Math.sqrt(rise*rise+28.8*h))/14.4
   arc=airborne?smooth(jump.t/.171)*smooth(left/.181):0
   // The compressed stance peaks after contact, then returns both
   // shoes to the ordinary stride without adding a second camera bob.
   const settle=Math.sin(Math.PI*limit(jump.land))
   brace=settle*settle
   planting=airborne?1-smooth(left/.127):smooth(jump.land/.84)
   const run=smooth(pace/4),extension=arc+brace
   const ahead=(lead===0?1:-1)*run
   const armLift=airborne?smooth(jump.t/.165)*smooth(left/.25):0
   const spread=.28*extension+.26*arc*smooth((-rise+1.4)/5)
   const chest=bones[rig.chest],head=bones[rig.head]
   chest.quaternion.slerp(a.identity(),arc)
   chest.rotation.x+=.154*arc+.22*brace
   chest.rotation.y+=.083*ahead*arc
   head.rotation.x-=.107*arc+.144*brace
   for(let j=0;j<2;j++){
     const {upper,lower,hand}=controllers[j],side=j?1:-1
     const swing=(j===lead?1:-1)*run
     a.setFromEuler(attitude.set(.16*brace-.35*armLift+.57*swing,-.083*side,side*(.21+spread),'ZXY'))
     bones[upper].quaternion.slerp(a,arc+.68*brace)
     a.setFromEuler(attitude.set(-.6-.483*run-.19*armLift,side*.18,0))
     bones[lower].quaternion.slerp(a,arc+.68*brace)
     bones[hand].quaternion.slerp(a.identity(),.93*arc+.6*brace)
   }
 }
 function tuck(pace){
   if(!arc&&!brace&&!planting)return
   const run=smooth(pace/4)
   const center=bones[0]
   center.position.lerp(reach.set(0,.861,-.02),arc)
   center.quaternion.slerp(a.identity(),arc)
   center.position.y-=.109*brace
   center.position.z-=.039*brace
   let drop=0
   const floor=min(soles[0].clear,soles[1].clear)*planting
   center.position.y-=floor
   for(let j=0;j<2;j++){
     const s=soles[j],side=j?1:-1,front=j===lead
     const z=front?.054+.148*run:-.121-.106*run
     const tilt=front?.12-.145*run:.456+.239*run
     a.setFromEuler(attitude.set(tilt,.064*side,0,'YXZ'))
     s.tilt.slerp(a,arc)
     s.clear-=floor
     s.clear+=(.087+.112*run+(front?.023:0)-s.clear)*arc
     s.goal.x+=(side*(.112+.007*run)-s.goal.x)*arc
     s.goal.z+=(z-s.goal.z)*arc
     s.goal.y=depth(s)+s.clear
     s.joint.copy(bones[s.chain[0]].position).applyQuaternion(center.quaternion).add(center.position)
     const dx=s.goal.x-s.joint.x,dz=s.goal.z-s.joint.z,len=s.A+s.B-.00001
     drop=max(drop,s.joint.y-s.goal.y-Math.sqrt(max(.17,len*len-dx*dx-dz*dz)))
   }
   center.position.y-=drop
   for(let j=0;j<2;j++){
     const s=soles[j]
     s.joint.y-=drop
     solve(s,max(arc,.68*brace))
   }
 }
 // Gait banks use the same support-foot phase. Advancing by
 // travelled metres keeps direction changes independent of frame rate.
 function walk(time,speed,dt,distance,remaining){
   if(!ready)return false
   duty(false)
   // A free walk supplies jump state (null at rest) and metres travelled.
   // A door approach supplies metres travelled and its remaining distance.
   const jump=typeof distance==='object'?distance:null
   if(typeof distance==='object'){distance=remaining;remaining=undefined}
   mesh.position.set(0,0,0);mesh.quaternion.identity();mesh.scale.setScalar(1)
   const blend=playing&&dt>0
   if(!playing){reset();playing=true}
   if(blend)for(let j=0;j<carry.length;j++)carry[j].last.copy(carry[j].pose)
   const seconds=min(.125,max(0,dt||0))
   const v=abs(speed||0)
   const dist=distance===undefined?min(v,6)*seconds:min(.73,max(0,distance))
   const direction=speed<0?-1:1,delta=direction*dist
   const forward=soles[0].last.z*direction>soles[1].last.z*direction?soles[0]:soles[1]
   const braking=remaining>=0&&(remaining<.438||endSpan&&phase===2||
      remaining<.598&&forward.last.z*direction>-.034&&forward.height<.012)
   const move=dist>.0001&&!braking?direction:0
   let start=false
   if(!blend){
     phase=0;moving=move;runSpeed=v
   }else if(moving!==move||braking&&dist>0&&!phase&&remaining>0){
     start=!!move
     begin(move,braking?dist+remaining:0,direction)
     runSpeed=start?max(v,min(dist/seconds,5.9)):0
     moving=move
   }else if(move){
     runSpeed+=max(-seconds*6.2,min(seconds*6.2,v-runSpeed))
   }else runSpeed=0
   const pace=blend?runSpeed:v
   let i=0
   while(i<motions.length-2&&pace>=motions[i+1].speed)i++
   const low=motions[i],high=motions[i+1]
   const mix=limit((pace-low.speed)/(high.speed-low.speed))
   const span=i?(1-mix)*low.speed/low.rate+mix*high.speed/high.rate:high.speed/high.rate
   const increment=i?dist/span:pace>.02?seconds*high.rate:0
   if(start){
     // Start on the foot already ahead in the direction of travel.
     cycle=(stance===0?.5:0)-soles[stance].start.z/span
   }
   if(!start&&lastSpan!==span&&lastSpan&&move){
     const half=cycle-.5*Math.round(2*cycle)
     cycle+=half*(lastSpan/span-1)*smooth((.22-abs(half))/.12)
   }
   lastSpan=span
   if(phase)step+=phase===1?increment:seconds
   cycle+=direction*increment
   cycle-=floor(cycle)
   sample(low,i===0?time*low.rate:cycle,1)
   if(mix>0)sample(high,cycle,mix)
   airPose(jump,pace)
   if(blend){
     // A first step can cross two gait banks in a frame. Ease the
     // pocket gesture independently of the rate of the legs.
     const limit=dt*(3.65+1.25*min(4,v)),threshold=Math.cos(limit*.5)
     let dot=1
     for(let j=0;j<carry.length;j++)dot=min(dot,abs(carry[j].pose.dot(carry[j].last)))
     if(dot<threshold){
       const hold=1-limit/(2*Math.acos(dot))
       for(let j=0;j<carry.length;j++)carry[j].pose.slerp(carry[j].last,hold)
     }
   }
   plant(pace)
   if(phase){
     transition(delta,remaining||0)
     if(pace<=1.8&&min(soles[0].base,soles[1].base)<.001){
       const level=min(soles[0].clear,soles[1].clear)
       bones[0].position.y-=level
       for(let j=0;j<2;j++){
          soles[j].goal.y-=level;soles[j].clear-=level
       }
     }
   }
   tuck(pace)
   for(let j=0;j<2;j++){
     const s=soles[j]
     s.last.copy(s.goal);s.old.copy(s.tilt);s.height=s.clear
   }
   update()
   return true
 }
 // The front quarters follow the rising thigh while the back panels
 // trail. As the leg folds into a seat, the cloth gathers under the hip.
 function drape(){
   if(!fit)return
   let shared=0,crest=0
   for(let j=0;j<2;j++){
     const leg=bones[soles[j].chain[0]],knee=bones[soles[j].chain[1]]
     reach.set(0,-1,0).applyQuaternion(leg.quaternion)
     const flex=Math.atan2(reach.z,-reach.y),side=j?1:-1
     root.set(0,-1,0).applyQuaternion(knee.quaternion).applyQuaternion(leg.quaternion)
     // The returning calf can rise above the hem on a sprint. The
     // other leg can still be straight, so lift these tails separately.
     const kick=smooth((-root.z-.35)/.59)*smooth((root.y+.69)/.61)
     const front=panels[2*j+1],out=side*reach.x
     front.flare=side*max(0,out-.056)
     front.travel=flex;front.sweep=kick;front.splay=out
     shared=max(shared,-flex);crest=max(crest,kick)
     const seated=front.seated=playing?0:max(smooth((flex-.59)/.7),smooth((out-.20)/.28))
     const f=front.joint.matrix.makeRotationX(-max(0,flex*1.05)-.09).multiply(front.bind)
     f.elements[4]-=.71*front.flare
     root.copy(front.pivot)
     root.x+=.01*reach.x+side*.011*smooth((flex-.45)/.5)
     root.y+=smooth(flex/1.2)*.018
     // Give the last centimetre above a high running knee to the waist seam.
     if(playing&&flex>.9)root.y+=.009*smooth((flex-.9)/.4)
     f.setPosition(root)
     if(seated){
       // The IK pole goes around the wheel. Let the trousers roll
       // around that axis so the inseam stays inside as the knee lifts.
       const facing=axis.set(0,0,1).applyQuaternion(leg.quaternion)
       const lateral=shin.set(1,0,0).applyQuaternion(leg.quaternion)
       const twist=Math.atan2(lateral.y,facing.y)
       const angle=seated*max(-1.35,min(1.35,twist))
       front.thigh.matrix.multiplyMatrices(fold.makeRotationY(angle),front.thighRest)
       front.thigh.matrixWorldNeedsUpdate=true
       // The front quarter lies along the thigh over the bolster.
       const rise=Math.acos(min(1,max(-1,-reach.y)))+.09
       const yaw=Math.atan2(reach.x,max(.045,reach.z))
       front.tilt.setFromEuler(attitude.set(-rise,yaw,0,'YXZ'))
       fold.makeRotationFromQuaternion(front.tilt).multiply(front.bind)
       root.set(side*.007,.002,.113).applyQuaternion(front.tilt).add(leg.position)
       fold.setPosition(root)
       for(let i=0;i<15;i++)f.elements[i]+=(fold.elements[i]-f.elements[i])*seated
     }
     front.joint.matrixWorldNeedsUpdate=true
   }
   // The back seam couples the two tails. Leave some give at the
   // pleat instead of turning the back into one rigid plate.
   for(let j=0;j<2;j++){
     const front=panels[2*j+1],tail=panels[2*j]
     const kick=front.sweep+(crest-front.sweep)*.44
     const pitch=max(shared*.55,-1.14*front.travel)+.145+kick*.47
     const t=tail.joint.matrix.makeRotationX(pitch).multiply(tail.bind)
     t.scale(reach.set(1,1-.21*kick-.66*front.seated,1))
     t.elements[4]-=.57*front.flare
     root.copy(tail.pivot)
     root.z-=.021+shared*.035
     root.y+=kick*.099
     root.x+=(j?1:-1)*.012*kick
     t.setPosition(root)
     // A knee turned outward pulls the corresponding tail underneath.
     const under=front.seated*.95*smooth((front.splay-.35)/.15)
     if(under){
       fold.makeRotationFromQuaternion(front.tilt).multiply(tail.bind)
       root.set((j?1:-1)*.101,.002,-.19).applyQuaternion(front.tilt).add(bones[soles[j].chain[0]].position)
       fold.scale(reach.set(1,.7,1)).setPosition(root)
       for(let i=0;i<15;i++)t.elements[i]+=(fold.elements[i]-t.elements[i])*under
     }
     tail.joint.matrixWorldNeedsUpdate=true
   }
 }
 function update(s){
   costume(s,false)
   hinges();drape()
 }
 function dispose(){
   if(disposed)return
   disposed=true;ready=false
   cutting=null
   group.removeFromParent();group.clear()
   if(mesh){
     k.actorLight?.removeSkin?.(mesh)
     closeFit(fit)
     mesh.skeleton.dispose()
     const original=fit?fit.g:mesh.geometry
     original.dispose();suit.dispose()
     if(cab){cab.geometry.dispose();cab.material.dispose();cab=null}
   }
 }
 const load=name=>fetch('data/'+name+'.bin').then(r=>{
   if(!r.ok)throw Error(name+' '+r.status)
   return r.arrayBuffer()
 })
 async function start(){
   if(window.CityAssets?.driver===false)return boot(null,null)
   const outfit=window.CityAssets?.fittedDriver!==false
   const [base,suit]=await Promise.allSettled([load('tourerDriver'),outfit?
      load('tourerWardrobe').then(bytes=>disposed?null:textures(T,wardrobe(T,bytes))):null])
   if(suit.status==='rejected')wardrobeError=suit.reason
   try{
     if(base.status==='rejected')throw base.reason
     return boot(base.value,suit.value)
   }catch(e){
     error=e
     closeFit(suit.value)
     return false
   }
 }
 const loaded=raw?Promise.resolve(boot(raw,dress?wardrobe(T,dress):null)):start()
 return {group,loaded,reset,hinges,walk,costume,update,dispose,get ready(){return ready},get error(){return error},
   get fitted(){return !!fit},get wardrobeError(){return wardrobeError},
   get mesh(){return mesh},get rig(){return rig},get bones(){return bones},get bind(){return bind}}
}
// The walking and vehicle controllers already check factory availability.
// The source edition supplies a procedural actor when the fitted files are absent.
window.CityTourerDriver=CityTourerDriver
})()
