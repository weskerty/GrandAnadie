// Silhouette for the moving sun pass. The handlebar, frame and crank
// share the dimensions of CityBikes.parked(..., pilot=true). Keep one
// indexed mesh outside the colour scene, including for the first person
// camera where the cyclist's head would otherwise be missing.
;(()=>{
'use strict'
window.CityPedalShadow=function CityPedalShadow(k,source){
 const {T}=k,{sin,cos,sqrt,hypot,PI,min,max}=Math
 const vertices=[],faces=[],axes=[]
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 function vertex(p,part){
   vertices.push(p.x,p.y,p.z)
   axes.push(part)
 }
 function join(a,b,n){
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     faces.push(a+i,a+j,b+j,a+i,b+j,b+i)
   }
 }
 function tube(a,b,r,t=r,part=0,n=6){
   const A=V(...a),B=V(...b),w=B.clone().sub(A).normalize()
   const u=w.clone().cross(Math.abs(w.x)<.75?V(1,0,0):V(0,0,1)).normalize()
   const v=w.clone().cross(u),i0=axes.length
   for(const end of [false,true]){
     const h=end?t:r
     for(let j=0;j<n;j++){
       const a=j*2*PI/n
       vertex((end?B:A).clone().addScaledVector(u,h*cos(a)).addScaledVector(v,h*sin(a)),part)
     }
   }
   join(i0,i0+n,n)
   for(let i=1;i<n-1;i++)faces.push(i0,i0+i,i0+i+1,i0+n,i0+n+i+1,i0+n+i)
 }
 function profile(x,rows,part=0,n=10){
   for(let i=0;i<rows.length;i++){
     const [y,z,rx,rz]=rows[i],start=axes.length
     for(let j=0;j<n;j++){
       const a=j*2*PI/n
       vertex(V(x+rx*cos(a),y,z+rz*sin(a)),part)
     }
     if(i)join(start-n,start,n)
   }
 }
 function oval(x,y,z,X,Y,Z,part=0){
   const rows=[]
   for(let j=-2;j<=2;j++)rows.push([y+Y*sin(j*PI/4),z,X*cos(j*PI/4),Z*cos(j*PI/4)])
   profile(x,rows,part,8)
 }
 // Surface texels at street level span 35 mm. Project tyres as annuli,
 // keeping the open gaps between the hub, fenders and crossing spokes.
 for(const side of [-1,1]){
   const z=side*.533,part=side===1?1:0,start=axes.length
   for(let i=0;i<36;i++){
     const a=i*PI/18
     for(const [x,r] of [[0,.336],[.024,.313],[0,.286],[-.024,.313]])
       vertex(V(x,.337+sin(a)*r,z+cos(a)*r),part)
     join(start+((i+35)%36)*4,start+i*4,4)
   }
   tube([-.075,.337,z],[.075,.337,z],.047,.047,part)
   for(let i=0;i<4;i++){
     const a=i*PI/4+.33,dy=.302*sin(a),dz=.302*cos(a)
     tube([0,.337-dy,z-dz],[0,.337+dy,z+dz],.0038,.0038,part,4)
   }
   tube([side*.054,.337,.533],[0,.809,.354],.022,.026,1)
   tube([side*.054,.337,-.533],[0,.306,-.05],.026)
   tube([side*.054,.337,-.533],[0,.737,-.218],.02)
   tube([0,1.115,.341],[side*.296,1.109,.296],.021,.018,1)
 }
 tube([0,.306,-.05],[0,.508,.292],.068,.049)
 tube([0,.508,.292],[0,.896,.331],.049,.039)
 tube([0,.306,-.05],[0,.889,-.236],.045,.022)
 tube([0,.808,.339],[0,1.136,.345],.026,.019,1)
 oval(0,.888,-.247,.114,.043,.131)
 tube([-.06,.306,-.05],[.06,.306,-.05],.105)
 // Basket has an open top and rail rather than a single solid block.
 for(const side of [-1,1]){
   tube([.169*side,.684,.396],[.169*side,.684,.7],.016)
   tube([.177*side,.806,.393],[.177*side,.806,.7],.016)
   for(const z of [.406,.54,.692])tube([.169*side,.684,z],[.177*side,.81,z],.013)
 }
 for(const z of [.405,.694])tube([-.17,.804,z],[.17,.804,z],.016)
 for(let m=0;m<5;m++)tube([-.16,.688,.407+m*.068],[.16,.688,.407+m*.068],.03)
 const frame=faces.length,upperBegin=axes.length
 profile(0,[[.881,-.245,.102,.091],[.952,-.237,.184,.124],[1.127,-.269,.164,.129],[1.287,-.304,.196,.141],[1.36,-.316,.154,.105],[1.385,-.319,.042,.048]])
 // The canvas sling extends about 85 mm beyond the jacket.
 oval(0,1.157,-.429,.161,.101,.069)
 tube([0,1.289,-.326],[0,1.49,-.275],.102,.078)
 oval(0,1.503,-.271,.098,.128,.111)
 profile(0,[[1.559,-.279,.121,.144],[1.626,-.288,.133,.161],[1.684,-.287,.094,.134],[1.715,-.289,.013,.022]],0,12)
 tube([-.077,1.591,-.132],[.077,1.591,-.132],.023)
 const upperEnd=axes.length
 for(const side of [-1,1]){
   const x=.108*side,leg=side===1?2:4
   tube([.152*side,1.32,-.281],[.286*side,1.054,-.029],.092,.071,6)
   tube([.286*side,1.054,-.029],[.27*side,1.092,.104],.072,.059,6)
   tube([.27*side,1.092,.104],[.233*side,1.115,.286],.059,.049,6)
   oval(.239*side,1.129,.308,.058,.049,.075,1)
   tube([x,.96,-.235],[x,.61,.102],.092,.066,leg)
   oval(x,.61,.10,.067,.068,.069,leg)
   tube([x,.61,.1],[x,.225,-.13],.067,.041,leg+1)
   tube([x,.184,-.207],[x,.178,.041],.057,.051,leg+1)
 }
 const geometry=new T.BufferGeometry()
 const position=new T.Float32BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',position)
 geometry.setIndex(faces)
 const proxy=new T.Mesh(geometry,source.material)
 proxy.name='Bike share · sun silhouette'
 proxy.frustumCulled=false;proxy.matrixAutoUpdate=false;proxy.matrixWorldAutoUpdate=false
 const rest=new Float32Array(vertices),out=position.array
 // Precompute the chest and sleeve weights from firstBike's rest pose.
 const weight=new Float32Array(axes.length)
 for(let i=upperBegin;i<axes.length;i++)if(i<upperEnd||axes[i]===6){
   const a=min(1,max(0,(rest[i*3+1]-.966)/.341)),b=min(1,max(0,(rest[i*3+2]+.049)/.22))
   weight[i]=a*a*(3-2*a)*(1-b*b*(3-2*b))
 }
 let crank=NaN,steer=NaN,work=NaN,mounted=false
 function solve(r,visible,pulse){
   if(mounted===visible&&r.crank===crank&&r.steer===steer&&work===r.pedalWork)return
   mounted=visible;crank=r.crank;steer=r.steer;work=r.pedalWork
   geometry.setDrawRange(0,mounted?faces.length:frame)
   const sa=sin(steer),ca=cos(steer)
   // Interpolate the two steering endpoints using the sleeve's vertex
   // weight so the outer elbow remains on the body when countersteering.
   for(let i=0,j=0;i<axes.length;i++,j+=3){
     const mode=axes[i]
     if(mode!==1&&mode!==6)continue
     let c=ca,s=sa
     const x=rest[j],z=rest[j+2]-.323
     if(mode===6){
       const u=min(1,max(0,(rest[j+2]+.139)/.358)),t=steer*u*u*(3-2*u)
       c=cos(t);s=sin(t)
     }
     out[j]=c*x+s*z
     out[j+2]=.323-s*x+c*z
   }
   if(mounted&&pulse)for(let i=upperBegin,j=3*i;i<axes.length;i++,j+=3){
     const u=weight[i]
     if(!u)continue
     const x=rest[j],z=rest[j+2],sleeve=axes[i]===6
     out[j]=(sleeve?out[j]:x)+u*(pulse.x+pulse.w*(z+.319))
     out[j+1]=rest[j+1]+u*(pulse.y-1.15*pulse.x*x)
     out[j+2]=(sleeve?out[j+2]:z)+u*(pulse.z-pulse.w*x)
   }
   if(mounted)for(let leg=2;leg<=4;leg+=2){
     // Same two-link knee and seated hip solution as firstBike's shader.
     const side=leg===2?1:-1
     const y=.398+side*.163*cos(crank)-.953,z=-.13+side*.163*sin(crank)+.23
     const reach=hypot(y,z),bend=sqrt(max(.002,.454*.454-reach*reach*.25))/reach
     const ky=.953+.5*y+z*bend,kz=-.23+.5*z-y*bend
     for(let part=leg;part<=leg+1;part++){
       const hip=part===leg
       const a=hip?.953:.61,b=hip?-.23:.10
       const u=hip?.61-.953:.225-.61,v=hip?.10+.23:-.13-.10,len=hypot(u,v)
       const ya=hip?.953:ky,za=hip?-.23:kz
       const dy=(hip?ky:y+.953)-ya,dz=(hip?kz:z-.23)-za,ll=hypot(dy,dz)
       for(let i=0,j=0;i<axes.length;i++,j+=3){
         if(axes[i]!==part)continue
         const l=rest[j+1]-a,f=rest[j+2]-b
         const along=(l*u+f*v)/(len*len),across=(f*u-l*v)/(len*ll)
         out[j+1]=ya+dy*along-dz*across
         out[j+2]=za+dz*along+dy*across
       }
     }
   }
   position.needsUpdate=true
 }
 return {proxy,source,solve}
}
})()
