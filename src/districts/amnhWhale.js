'use strict'
// Original blue whale mount for the Milstein Family Hall. The longitudinal
// stations define the arch, not the diagonal of a bounding box. The neck,
// transverse sections and foil profiles follow the museum's diving pose.
;(()=>{
const {PI,cos,sin,abs,pow,sqrt,hypot,min,max,floor,ceil,exp,atan2}=Math
const tau=2*PI,L=94*.3048,S=sin(.342),C=cos(.342),noseX=-2.948,noseZ=9.729
const sides=[-1,1],mix=(a,b,t)=>a+t*(b-a),bell=x=>exp(-x*x)
const cut=(a,b,v)=>{const s=min(1,max(0,(v-a)/(b-a)));return s*s*(3-2*s)}
// Chord, elevation, half-breadth, dorsal depth and ventral depth in metres.
const stations=[
 [0,4.024,0.053,0.04,0.036],
 [0.066,4.043,0.299,0.111,0.086],
 [0.314,4.136,0.646,0.231,0.168],
 [0.798,4.31,0.954,0.348,0.309],
 [1.862,4.775,1.288,0.627,0.516],
 [3.127,5.367,1.432,0.941,0.777],
 [4.36,5.978,1.541,1.282,1.027],
 [5.442,6.486,1.641,1.531,1.162],
 [6.287,6.859,1.728,1.739,1.299],
 [7.425,7.396,1.841,1.923,1.414],
 [8.938,8.098,1.998,2.014,1.595],
 [10.514,8.859,2.077,2.06,1.747],
 [12.46,9.731,2.043,2.056,1.819],
 [14.167,10.48,1.904,1.924,1.752],
 [15.927,11.223,1.666,1.694,1.622],
 [17.341,11.776,1.43,1.467,1.493],
 [18.575,12.12,1.193,1.292,1.275],
 [19.707,12.134,0.96,1.102,1.134],
 [20.673,11.911,0.759,0.985,1.062],
 [21.57,11.321,0.535,0.94,1.052],
 [22.3,10.472,0.403,0.821,0.951],
 [22.816,9.684,0.297,0.635,0.802],
 [23.286,8.853,0.231,0.515,0.571],
 [23.825,8.062,0.327,0.287,0.382],
 [24.456,7.764,0.563,0.163,0.209],
 [24.916,7.679,0.419,0.078,0.115],
 [25.176,7.626,0.209,0.03,0.046]
]
const end=stations.at(-1)[0]
// Cubic interpolation with a shared tangent on either side of a station.
function section(rows,x){
 let i=1
 while(i<rows.length-1&&rows[i][0]<x)i++
 const u=rows[i-1],v=rows[i],a=rows[max(0,i-2)],b=rows[min(rows.length-1,i+1)]
 const d=v[0]-u[0],t=min(1,max(0,(x-u[0])/d)),h=t*t*(3-2*t)
 const w=d*t*(1-t)*(1-t)/(v[0]-a[0]),z=-d*t*t*(1-t)/(b[0]-u[0])
 return v.map((y,j)=>u[j]+h*(y-u[j])+w*(y-a[j])+z*(b[j]-u[j]))
}
function chord(d){
 const [x,y]=section(stations,d)
 return [x*.989556,y-stations[0][1]]
}
let length=0
for(let i=1,p=chord(0);i<=500;i++){
 const q=chord(end*i/500)
 length+=hypot(q[0]-p[0],q[1]-p[1]);p=q
}
const ratio=L/length
// Section coordinates. v follows the local normal to the curved
// longitudinal axis and u runs along the fluke line.
function station(d){
 const a=chord(d-.021),b=chord(d+.021),[x,y]=chord(d)
 const slope=atan2(b[1]-a[1],b[0]-a[0]),ct=cos(slope),st=sin(slope)
 const [,,r,top,base]=section(stations,d)
 return {r,top,base,point:(u,v)=>[
   noseX+ratio*(S*(x-v*st)+C*u),4.024+ratio*(y+v*ct),noseZ+ratio*(-C*(x-v*st)+S*u)
 ]}
}
function mandible(d){
 return 1.396+.137*bell((d-4.439)/1.69)-.327*bell((d-6.68)/.683)-.161*bell((d-1.84)/1.34)
}
function body(st,d,a){
 const v=cos(a),c=sin(a),arc=abs(a),lip=arc-mandible(d)
 const head=1-cut(6.484,7.043,d)
 const crease=head*bell(lip/.038),pad=head*bell((lip+.041)/.087)
 const ridge=bell((arc-PI)/.118)*cut(.038,3.67,d)*(1-cut(5.961,7.779,d))
 const eye=bell((d-6.894)/.237)*bell((arc-1.349)/.134)
 const fold=(.061*pad-.051*crease-.047*eye)*min(1,st.r)
 const shoulder=1+.027*bell((d-8.65)/1.91)*bell((arc-1.32)/.242)
 const peduncle=cut(14.102,21.879,d)
 const mass=.82*cut(.086,3.1,d)+.18*cut(4.18,7.112,d)
 const girth=1+.228*mass*(1-.792*cut(16.55,23.69,d))
 const u=c*(st.r+fold)*shoulder*(1-peduncle*(.19*v*v))*girth
 let h=-v*((v<0?st.top:st.base)+fold)*girth+.051*ridge
 const cavities=bell((d-6.243)/.271)*bell((arc-3.032)/.066)
 h-=.089*cavities
 if(d>11.326)h+=.117*cut(11.326,15.587,d)*bell((arc-.012)/.076)
 return [st.point(u,h),d,a,-v,lip,0]
}
function meshBuilder(T){
 const points=[],uv=[],colors=[],faces=[]
 function vertex(p,d,a,t,lip,id){
    const k=points.length/3
    points.push(...p);uv.push(d,a);colors.push(t,lip,id)
    return k
 }
 function strip(n,m,f,reverse=false,close=true){
   const start=points.length/3,stride=m+1
   const tri=reverse?(a,b,c)=>faces.push(a,c,b):(a,b,c)=>faces.push(a,b,c)
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const index=vertex(...f(i/n,j/m,j,i))
      if(i&&j){
         tri(index-stride-1,index-1,index-stride)
         tri(index-stride,index-1,index)
      }
   }
   if(close)for(let i=1;i<m-1;i++){
      const stop=start+stride*n
      tri(start,start+i,start+i+1);tri(stop,stop+i+1,stop+i)
   }
 }
 function finish(){
   const g=new T.BufferGeometry()
   for(let [tag,v,n] of [['position',points,3],['uv',uv,2],['color',colors,3]])g.setAttribute(tag,new T.Float32BufferAttribute(v,n))
   g.setIndex(faces);g.computeVertexNormals()
   return g
 }
 return {finish,strip}
}
function hull(b,eco){
 const n=eco?63:107,m=eco?64:112
 const values=[]
 for(let i=0;i<=n;i++){
    const u=i/n
    const d=end*(u-.711*sin(tau*u)/tau)
    values.push([d,station(d)])
 }
 b.strip(n,m,(t,f,j,i)=>{
   const [d,frame]=values[i]
   const q=abs(2*f-1),lip=mix(mandible(d),1.38,cut(6.834,7.623,d))
   const angle=q<.375?(lip-.151)*q/.375:q<.625?lip+1.208*(q-.5):mix(lip+.151,PI,(q-.625)/.375)
   return body(frame,d,(f>.5?1:-1)*angle)
 })
}
function appendages(b,eco){
 for(let s of sides){
   // The flippers are asymmetric shoulder-mounted foils. Their roots are
   // buried in the flank and the turning edge lifts near the free tip.
   const arm=[
     [0,1.473,8.04,-.551,.476,.236],[.16,1.876,8.452,-.572,.664,.243],
     [.34,2.386,9.121,-.649,.648,.209],[.603,3.118,9.974,-.633,.527,.149],
     [.783,3.688,10.731,-.53,.328,.097],[.921,4.021,11.364,-.408,.156,.066],
     [1,4.123,11.782,-.263,.026,.016]
   ]
   b.strip(eco?14:25,eco?8:15,(t,f)=>{
      const [,u,d,h,w,r]=section(arm,t),c=cos(tau*f),v=sin(tau*f)
      const y=h+v*r*(1.317+.12*c)+w*.373*c+s*t*t*.238-.426*t
      const p=station(d-c*w*1.181).point((u+.633*t+.134*c)*s,y)
      return [p,d-c*w,PI*f,v,0,1]
   },s<0)
   // A depressed trailing notch opens into swept, recurved flukes.
   const tail=[
     [0,0,24.582,.677,.207,0],[.047,.188,24.649,.752,.234,.032],
     [.18,.694,24.703,.828,.26,.085],[.388,1.482,24.918,.826,.212,.127],
     [.625,2.412,25.321,.701,.146,.137],[.839,3.241,25.813,.412,.086,-.011],
     [.961,3.673,26.23,.179,.043,-.198],[1,3.789,26.498,.026,.012,-.398]
   ]
   b.strip(eco?17:27,eco?10:16,(t,f)=>{
      const [,u,d,w,r,y]=section(tail,t),a=cos(f*tau),v=sin(f*tau)
      const z=(d-a*w*1.178)*.989556
      const h=7.812+y+.459*a+v*r*(1.217+.27*a)+u*.143*s-.49*t
      const p=[noseX+ratio*(S*z+C*s*u),h,noseZ+ratio*(-C*z+S*s*u)]
      return [p,d-a*w,PI*f,v,0,2]
   },s<0)
   // The orbit sits behind the end of the mouth, in a shallow depression.
   const eyeD=6.898,eyeA=s*1.349
   const eye=body(station(eyeD),eyeD,eyeA)[0]
   for(let scale of [1,.609,.366]){
      const r=.093*scale,lift=s*(.023+(1-scale)*.032)
      b.strip(eco?6:10,eco?8:14,(u,v)=>{
          const q=PI*(u-.5),w=cos(q),x=r*.43*w*cos(tau*v)+lift,y=r*.856*w*sin(tau*v)
          const d=sin(q)*r*1.298
          const p=[eye[0]+C*x+S*d,eye[1]+y+.146*d,eye[2]+S*x-C*d]
          return [p,eyeD,eyeA,.5,0,scale>.9?3:scale>.5?4:5]
      },false,false)
   }
 }
 // Small falcate dorsal fin near the peduncle.
 const dorsal=[[0,17.636,1.076,.178],[.267,17.912,1.638,.103],[.564,18.311,1.805,.067],[.868,18.773,1.866,.026],[1,18.999,1.821,.011]]
 b.strip(eco?8:12,eco?7:10,(t,f)=>{
    const [,d,h,w]=section(dorsal,t),v=sin(tau*f),u=cos(tau*f)
    const [x,y,z]=station(d+(1-t)*1.043*v).point(w*u,h-.156*v)
    return [[x,y,z],d,PI*f,.769,0,1]
 })
}

// From the mezzanine most of the model is lit by the luminous ceiling.
// From below, the pools of light in the cases provide weaker, warmer
// reflected light along the underside and in the throat pleats.
const uniforms='uniform mat4 blueLocal; varying vec3 oceanPosition,oceanNormal,oceanTint; varying vec2 oceanUV;\n'
const pigment=`
 float whaleHash(vec2 p){
    vec3 a=fract(p.xyx*vec3(.16173,.15217,.18471));
    a+=dot(a,a.yzx+24.392);
    return fract((a.x+a.y)*a.z);
 }
 float whaleNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(whaleHash(i),whaleHash(i+vec2(1.,.0)),f.x),
               mix(whaleHash(i+vec2(.0,1.)),whaleHash(i+vec2(1.)),f.x),f.y);
 }
 float whaleGrain(vec3 p){
    vec2 q=vec2(.617*p.x-.83*p.z,p.y+.571*p.x+.4*p.z);
    return .47*whaleNoise(q)+.53*whaleNoise(vec2(.413*p.x+.916*p.z,p.y-.735*p.x));
 }
 float whaleSpot(vec2 uv){
    return 1.-smoothstep(.041,1.,dot(uv,uv));
 }
 vec3 whaleShade(vec3 p,vec3 n,vec3 v){
    float d=oceanUV.x,a=oceanUV.y,part=oceanTint.z;
    float body=1.-step(.5,part),appendage=step(.5,part);
    float lips=oceanTint.y,b=oceanTint.x;
    float angle=max(.0,dot(v,n));
    vec3 reflected=reflect(-v,n);
    float grade=smoothstep(.73,7.41,d)*(1.-smoothstep(16.27,20.52,d));
    vec3 grainPoint=p*vec3(1.429,1.643,1.);
    float broad=whaleGrain(grainPoint*.772);
    float cell=whaleGrain(grainPoint*3.211+.73*broad);
    float fine=whaleGrain(grainPoint*9.74+.312*cell);
    float scales=whaleGrain(grainPoint*36.284);
    float detail=1.-smoothstep(.013,.169,length(fwidth(p)));
    float fleck=detail*(whaleGrain(grainPoint*82.387)-.5);
    float mottle=smoothstep(.412,.746,.139*broad+.43*cell+.361*fine+.07*scales);
    mottle+=.401*smoothstep(.548,.712,.529*fine+.471*scales)*detail;
    float dorsal=smoothstep(-.832,.358,b);
    float belly=(1.-dorsal)*body;
    float tail=smoothstep(14.267,24.585,d);
    vec3 pigment=mix(vec3(.128,.169,.207),vec3(.049,.068,.118),dorsal);
    pigment=mix(vec3(.147,.157,.175),pigment,smoothstep(1.834,8.931,d));
    pigment+=belly*vec3(.073,.084,.086)*smoothstep(4.81,10.21,d);
    pigment+=vec3(.036,.044,.058)*mottle*(.114+.853*grade);
    pigment*=.821+.134*broad+.151*cell+.092*fine+.105*fleck;
    pigment*=1.-.197*tail-.173*appendage;
    // The 64 longitudinal throat folds taper toward the navel. The fold
    // frequency is filtered against the pixel footprint under motion.
    float jaw=abs(a)-lips;
    float theta=abs(a);
    float band=mix(jaw-.058,.827,smoothstep(6.441,8.828,d));
    band*=1.-.808*smoothstep(8.531,14.348,d);
    float phase=32.*a/max(.34,band)+.041*sin(d*7.412)+.114*fine;
    float folds=body*(1.-smoothstep(band-.047,band+.019,theta))*smoothstep(.179,.968,d)*(1.-smoothstep(11.781,14.642,d));
    float pitch=fwidth(phase);
    float filterGrooves=1.-smoothstep(.341,1.165,pitch);
    float groove=.5+.5*cos(phase*6.2831853);
    float seams=1.-smoothstep(.002,.306+.233*min(1.,pitch),groove);
    float relief=1.+.177*sin(phase*6.2831853)-.492*seams;
    pigment*=1.+folds*mix(-.119,relief-1.,filterGrooves);
    float lipDark=body*(1.-smoothstep(6.488,7.027,d))*(1.-smoothstep(.014,.053+.45*fwidth(lips),abs(lips)));
    float lipPale=body*(1.-smoothstep(6.504,6.957,d))*(1.-smoothstep(.007,.058,abs(lips+.048)));
    pigment*=1.-.813*lipDark+.164*lipPale;
    float orbit=whaleSpot(vec2((d-6.934)*2.343,(theta-1.349)*4.741));
    float navel=whaleSpot(vec2((d-14.093)*7.373,a*23.21));
    float paired=whaleSpot(vec2((d-6.295)*3.217,(theta-3.036)*18.57));
    pigment*=1.-body*(.631*orbit+.592*navel+.87*paired);
    float base=whaleSpot(vec2((d-8.442)*.859,(theta-1.287)*2.762));
    pigment*=1.-.317*base*body;
    float eye=step(2.5,part);
    vec3 iris=mix(vec3(.062,.079,.094),vec3(.031,.024,.019),step(3.5,part));
    pigment=mix(pigment,iris*(1.-.981*step(4.5,part)),eye);
    vec3 key=normalize(vec3(15.3,13.19,2.31)-p);
    vec3 fill=normalize(vec3(-9.163,14.71,12.27)-p);
    vec3 lower=normalize(vec3(.0,1.871,-15.94)-p);
    vec3 rim=normalize(vec3(-.376,.369,-.854));
    float glint=pow(max(.0,1.-angle),3.183);
    float spot=pow(max(.0,dot(reflected,key)),8.861);
    spot+=.771*pow(max(.0,dot(reflected,fill)),11.741);
    spot+=.608*pow(max(.0,dot(reflected,rim)),24.484);
    float shine=pow(max(.0,dot(reflected,normalize(vec3(.15,1.,.418)))),28.);
    float glow=max(.0,dot(n,rim));
    vec3 top=vec3(.19,.616,1.76),side=vec3(1.61,1.346,1.203);
    vec3 light=vec3(.366,.449,.603);
    light+=top*(.848*max(.0,n.y)+.48*glow);
    light+=side*(.339*max(.0,dot(n,fill))+.264*max(.0,dot(n,key)));
    light+=vec3(.541,.583,.423)*.344*max(.0,dot(n,lower));
    light*=1.-.293*smoothstep(10.154,13.345,p.y)*smoothstep(-.655,.89,b);
    light*=mix(.293,.479,smoothstep(.309,8.449,d))*(1.-.283*tail);
    vec3 specular=vec3(.739,.778,.915)*(.052*spot+.047*glint+.02*shine);
    specular+=top*(.026*shine+.034*glint+.033*glow*glow);
    specular*=.329+.112*fine+.083*fleck+.049*scales;
    specular+=eye*vec3(.671,.829,1.)*(.09*glint+.394*pow(max(.0,reflected.y),6.));
    return pigment*light+specular;
 }
`
function material(k,frame,layer){
 const {T}=k
 if(k.shared.amnhBlue)return k.shared.amnhBlue
 const local=frame.clone().invert()
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
 m.name='AMNH · 94-foot blue whale'
 m.userData={noShadow:true,localOrigin:true,amnhOcean:layer}
 m.customProgramCacheKey=()=>'AMNH blue 1'
 m.onBeforeCompile=s=>{
   s.uniforms.blueLocal={value:local}
   s.vertexShader=uniforms+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     oceanPosition=(blueLocal*modelMatrix*vec4(position,1.)).xyz;
     oceanNormal=normalize(mat3(blueLocal*modelMatrix)*normal);
     oceanTint=color;
     oceanUV=uv;
   `)
   s.fragmentShader=uniforms+pigment+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 eye=normalize((blueLocal*vec4(cameraPosition,1.)).xyz-oceanPosition);
     vec3 normalWorld=normalize(oceanNormal)*(gl_FrontFacing?1.:-1.);
     diffuseColor.rgb=whaleShade(oceanPosition,normalWorld,eye);
   `)
 }
 return k.shared.amnhBlue=m
}
function build(k,layer){
 const m=material(k,k.frame(),layer)
 k.phases(function divingWhale(){
    const b=meshBuilder(k.T);hull(b,k.eco);k.add(b.finish(),m)
 },function flukesAndFlippers(){
    const b=meshBuilder(k.T);appendages(b,k.eco);k.add(b.finish(),m)
 })
}
window.AmnhWhale={build,length:L,axis:d=>station(d).point(0,0),end}
})()
