'use strict'
// Two linked pivots at the base of the GT and yellow cab windshields.
// Model coordinates are in metres. Across the pane X points towards the
// passenger and +Z runs up the glass towards the roof.
;((host)=>{
const {min,max,sin,cos,PI}=Math
const startZ=-1.18,rake=1.162,cowl=-.014
const slices=16,hinge=.032,clip=.027,tilt=.509
// Distance along the blade, offset from its pivot, rest angle and throw.
// The shorter passenger blade travels further towards the centre.
const blades=[
  {x:-.558,h:.084,inside:.166,outside:.814,start:.011,travel:1.56},
  {x:.119,h:.081,inside:.173,outside:.654,start:.012,travel:1.91}
]
const mix=(a,b,t)=>a+(b-a)*t

// Use the actual glazing triangles, including the sedan's taller roof.
// In a given row the diagonal splits two trapezoids of different widths.
// Interpolating the correct triangle keeps the lip on the laminated pane.
function screenHeight(pane){
 const p=pane.geometry.attributes.position.array
 const row=31*3,rows=19,span=p[rows*row+2]-p[2]
 function sample(x,z){
   const f=max(0,min(rows,(z-p[2])*rows/span)),j=min(rows-1,f|0),v=f-j
   const a=j*row,b=a+row
   const wa=-p[a],wb=-p[b],w=mix(wa,wb,v)
   const i=min(29,max(0,(15*(1+x/w))|0)),u=i/15-1
   const d=x-u*w-v*wb/15
   const y=a+3*i+1
   const h=mix(p[y],p[y+row+3],v)
   const height=d>=0?h+d*15*(p[y+3]-p[y])/wa:h+d*15*(p[y+row+3]-p[y+row])/wb
   return height+min(0,z-startZ)*.139
 }
 return sample
}

// A fixed angle on a curved windshield does not describe a circle in
// local XZ. Find the projected reach of the clip first, keeping the
// distance to the pivot fixed. Fit each half of the bowed blade from
// there. The two pane profiles are solved only when the car changes.
function calibrate(height,path){
 const base=startZ+cowl/rake
 for(let j=0;j<2;j++){
   const p=blades[j],q=p.h,mid=.5*(p.inside+p.outside),span=mid-p.inside
   const y0=height(p.x,base)+hinge
   for(let i=0;i<=slices;i++){
     const a=p.start+p.travel*i/slices,c=cos(a),s=sin(a)
     let r=mid
     // The squared-length error has derivative close to twice the
     // radius after correcting for the nominal rake.
     for(let n=0;n<3;n++){
       const x=c*r-s*q,z=base+(s*r+c*q)/rake
       const dy=height(p.x+x,z)+clip*(1-.275*tilt)-y0,dz=z-base-clip*tilt
       r-=(x*x+dy*dy+dz*dz-mid*mid-q*q)/(2*mid)
     }
     const x=p.x+c*r-s*q,z=base+(s*r+c*q)/rake,y=height(x,z)
     const index=3*(j*(slices+1)+i)
     path[index+1]=r
     for(let side=-1;side<=1;side+=2){
       const target=side*span
       let d=target
       for(let n=0;n<3;n++){
         const dy=height(x+c*d,z+s*d/rake)-y
         d-=(d*d*(c*c+s*s/(rake*rake))+dy*dy-span*span)/(2*target)
       }
       path[index+1+side]=r+d
     }
   }
 }
}

// A compact set of lofted sections. Store their coordinates relative to
// the hinge. A complete sweep only needs to update one indexed buffer.
function hardware(T){
 const rest=[],colors=[],indices=[]
 function section(hex,rows,n=8){
   const offset=rest.length/3,color=new T.Color(hex)
   for(let j=0;j<rows.length;j++){
     const [along,cross,lift,half,rise]=rows[j]
     for(let i=0;i<n;i++){
       const a=(i+.5)*2*PI/n
       rest.push(along,cross+half*cos(a),lift+rise*sin(a))
       colors.push(color.r,color.g,color.b)
       const k=offset+j*n+i,l=offset+j*n+(i+1)%n
       if(j)indices.push(k-n,l-n,l,k-n,l,k)
     }
   }
   for(let j=1;j<n-1;j++){
     const end=offset+(rows.length-1)*n
     indices.push(offset,offset+j+1,offset+j,end,end+j,end+j+1)
   }
 }
 const ends=[]
 for(const p of blades){
   const a=p.inside,b=p.outside,mid=.5*(a+b),q=p.h
   // The elastomer edge contacts the glass. The steel spine above it
   // tapers towards both tips, with a wider clip at the spring joint.
   const edge=[],spine=[]
   for(let i=0;i<=16;i++){
     const t=i/16,d=mix(a,b,t),load=4*t*(1-t)
     edge.push([d,q,.00473,.00348,.00429])
     spine.push([d,q,.009+.0039*load,.0067+.0034*load,.0037+.003*load])
   }
   section(0x090d10,edge,6)
   section(0x1f262b,spine)
   section(0x272c31,[
     [mid-.038,q,.016,.008,.006],[mid-.026,q,.018,.0129,.010],
     [mid+.014,q,.019,.0129,.011],[mid+.032,q,.016,.008,.006]
   ])
   // Pressed arm, crimp and the folded return into the retaining clip.
   section(0x191f24,[
     [0,0,hinge,.016,.008],[.041,q*.079,.036,.015,.008],
     [.136,q*.237,.043,.012,.007],[mid-.089,q*.741,.042,.0087,.005],
     [mid-.045,q*.888,.038,.0078,.004],[mid,q,clip,.007,.0038],
     [mid+.008,q,.023,.007,.004]
   ])
   section(0x394248,[
     [.097,q*.157,.042,.0129,.008],[.118,q*.205,.043,.0128,.008]
   ])
   section(0x111619,[
     [-.019,0,.016,.009,.018],[-.012,0,.017,.018,.022],
     [.012,0,.017,.018,.022],[.023,0,.017,.009,.015]
   ],10)
   section(0x3d4348,[[-.007,0,.038,.006,.003],[.007,0,.038,.006,.003]])
   ends.push(rest.length)
 }
 const geometry=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array(rest.length),3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',points)
 // Flat shading derives the moving face normals from the triangles in
 // the fragment shader. Only shadow bias needs a vertex normal. Use the
 // common glass normal there to keep the narrow tips stable in motion.
 const bias=new Float32Array(rest.length)
 for(let i=0;i<bias.length;i+=3){bias[i+1]=.861;bias[i+2]=-.509}
 geometry.setAttribute('normal',new T.BufferAttribute(bias,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.121,-.824),1.01)
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.455,metalness:.265,side:T.DoubleSide,flatShading:true})
 material.name='Windscreen · rubber and satin steel'
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Windscreen · tandem blades'
 mesh.receiveShadow=true
 mesh.matrixAutoUpdate=false
 const local=new Float32Array(rest)
 function pose(phase,height,path){
   const f=.5-.5*cos(2*PI*phase),out=points.array
   const station=f*slices,k=min(slices-1,station|0),u=station-k
   let i=0
   for(let j=0;j<2;j++){
     const p=blades[j],a=p.start+p.travel*f,c=cos(a),s=sin(a)
     const index=3*(j*(slices+1)+k)
     const inner=mix(path[index],path[index+3],u)
     const center=mix(path[index+1],path[index+4],u)
     const outer=mix(path[index+2],path[index+5],u)
     const mid=.5*(p.inside+p.outside),span=mid-p.inside
     const low=(center-inner)/span,high=(outer-center)/span
     for(;i<ends[j];i+=3){
       const d=local[i],w=local[i+1],lift=local[i+2]
       const r=d<.025?d:d<p.inside-.001?d*center/mid:center+(d-mid)*(d<mid?low:high)
       const x=p.x+c*r-s*w,t=cowl+s*r+c*w,z=startZ+t/rake
       // Keep the pivot in its cowl socket. The blade and spring rise
       // along the windshield normal, not vertically through the glass.
       const lean=tilt*min(1,max(0,(t+.012)*16))
       out[i]=x
       out[i+1]=height(x,z)+lift*(1.-.275*lean)
       out[i+2]=z-lift*lean
     }
   }
   points.needsUpdate=true
 }
 return {mesh,pose}
}

function CityWipers(k,group,pane,screen){
 const {mesh,pose}=hardware(k.T)
 const path=new Float32Array(6*(slices+1))
 k.inMotion?.(mesh.material)
 let glass,height,phase=1,pause=2,previous=2,disposed=false,engaged=false
 function update(dt,rain,speed,active){
   if(disposed)return
   const current=pane()
   if(!current)return
   const changed=current!==glass
   if(changed){glass=current;height=screenHeight(current);calibrate(height,path)}
   // A new shower starts immediately. Drizzle inserts a dwell between
   // complete strokes. Turning off the motor lets the crank finish.
   const last=phase,wanted=active&&rain>.036
   if(phase===1){
     const dwell=max(0,.73-rain)*2.37
     if(wanted&&(!engaged||pause>=dwell)){
       previous=pause;phase=0
     }else pause=min(2,pause+dt)
   }
   engaged=wanted
   if(phase<1){
     const rate=.699+.179*rain+.143*speed
     phase=min(1,phase+dt*rate)
     if(phase===1)pause=0
   }
   screen.y=phase
   screen.w=phase===1?pause:previous
   if(changed||last!==phase)pose(phase,height,path)
 }
 function dispose(){
   if(disposed)return
   disposed=true
   mesh.removeFromParent()
   mesh.geometry.dispose();mesh.material.dispose()
   glass=height=null
 }
 update(0,0,0,false)
 group.add(mesh)
 return {update,dispose,path}
}
// Invert the same linkage on the exterior pane to find each drop's last
// blade crossing. The outward and return strokes share one crank phase.
CityWipers.glsl=`
uniform vec3 wxReach[${2*(slices+1)}];
float wxPass(vec2 p,vec4 blade,vec2 motion,int start){
  p-=vec2(blade.x,${cowl});
  float r=sqrt(max(.00001,dot(p,p)-blade.y*blade.y));
  if(r<blade.z-.04||r>blade.w+.04)return .0;
  float angle=atan(p.y,p.x)-atan(blade.y,r);
  float a=(angle-motion.x)/motion.y;
  if(a<.0||a>1.)return .0;
  float u=a*${slices}.;
  int j=min(${slices-1},int(u));
  vec2 limits=mix(wxReach[start+j].xz,wxReach[start+j+1].xz,u-float(j));
  float edge=min(r-limits.x,limits.y-r);
  if(edge<-.004)return .0;
  float first=.1591549431*acos(clamp(1.-2.*a,-1.,1.));
  float phase=wxGlass.y,age=phase-first;
  if(phase>=1.-first)age=phase-1.+first;
  else if(age<.0)age=phase+wxGlass.w+first;
  if(phase>=1.)age+=wxGlass.w;
  return smoothstep(-.004,.004,edge)*(1.-smoothstep(.051,.536,age*(.56+.69*wxState.y)));
}
float wxSwept(vec2 p){
  return max(${blades.map((b,j)=>'wxPass(p,vec4('+[b.x,b.h,b.inside,b.outside].join(',')+'),vec2('+b.start+','+b.travel+'),'+j*(slices+1)+')').join(',')});
}`
host.CityWipers=CityWipers
})(typeof window==='undefined'?globalThis:window)
