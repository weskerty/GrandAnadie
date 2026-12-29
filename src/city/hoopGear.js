'use strict'
// West Fourth. Rim-local equipment in metres. The game owns the ball
// transform and flight. Neither the passive hoop nor a shot needs a clock
// uniform or a secondary scene.
;(()=>{
const {PI,sin,cos,asin,abs,atan2,sqrt,min,max}=Math
const TAU=PI*2,R=.120

// Offline 1024 x 512 paint from sources/west4-ball.cjs. As on the court,
// each instance owns its GPU texture and material until the site retires.
function leather(T){
 const tex=typeof document==='undefined'?new T.Texture():
    new T.TextureLoader().load('./data/west-4-ball.webp')
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 tex.name='West Fourth · pebbled hide and worn press marks'
 return tex
}

// A and B are the great circles x=0 and y=0. A third continuous
// channel z=K*(x*x-y*y) winds through them, giving eight matching panels.
// Sample half the winding channel by arc length, then reflect the actual
// samples. Adjacent panels meet point for point even at the tight turns.
function ballPanels(){
 const K=2.14,lut=new Float64Array(257)
 let x0=0,y0=0,z0=0
 for(let i=0;i<=256;i++){
   const a=i*PI/1024,q=2*K*cos(2*a),z=q/(sqrt(1+q*q)+1),r=sqrt(1-z*z),x=r*cos(a),y=r*sin(a)
   if(i)lut[i]=lut[i-1]+sqrt((x-x0)**2+(y-y0)**2+(z-z0)**2)
   x0=x;y0=y;z0=z
 }
 const stations=[0,.010,.017,.0225,.029,.039,.059]
 for(let i=1;i<=15;i++)stations.push(.059+(lut[256]-.059)*i/15)
 const lip=[0,.011,.018,.023,.029,.041],rows=21,cols=2*stations.length-1
 const panel=(cols-1)*rows+1,verts=8*panel
 const p=new Float32Array(3*verts),n=new Float32Array(3*verts),rgb=new Float32Array(3*verts)
 const uv=new Float32Array(2*verts),faces=new Uint16Array(24*(2*cols-3)*(rows-1))
 const ink=[0,3,3,1,3,2,3,3],tone=[1,.934,.993,.963,.91,.984,.948,1.01]
 const ca=cos(1.2),sa=sin(1.2),cb=cos(.393),sb=sin(.393)
 function orient(buffer,i,x,y,z){
   const d=sa*y+ca*z
   buffer[i]=ca*y-sa*z
   buffer[i+1]=-cb*x+sb*d
   buffer[i+2]=sb*x+cb*d
 }
 let count=0
 function sample(u,b,s,c){
   const x=sin(b),arc=cos(b),y=arc*s,z=arc*c
   // Tangential gradient of the nearest channel. Match the normal to
   // the 1.84 mm compression around the rubber.
   const q=K*(x*x-y*y),projection=z-2*q
   let X=-2*K*x-projection*x,Y=2*K*y-projection*y,Z=1-projection*z
   let len=max(.00001,sqrt(X*X+Y*Y+Z*Z)),d=max(0,(z-q)/len)
   if(x<d){d=x;X=1-x*x;Y=-x*y;Z=-x*z;len=sqrt(1-x*x)}
   if(y<d){d=y;X=-y*x;Y=1-y*y;Z=-y*z;len=sqrt(1-y*y)}
   const t=max(0,min(1,(d-.009)/.029)),r=R-.00184*(1-t*t*(3-2*t))
   const slope=.00184*6*t*(1-t)/(.029*R),inv=1/sqrt(1+slope*slope)
   const nx=(x-X*slope/len)*inv,ny=(y-Y*slope/len)*inv,nz=(z-Z*slope/len)*inv
   const skin=max(0,min(1,(d-.018)/.009)),rubber=1-skin
   const scuff=(.943+.043*sin(18*x+9*y-5*z)+.034*sin(32*y-18*x))*(.796+.204*min(1,d/.056))
   const v=28+242*b
   for(let face=0;face<8;face++){
     const i=face*panel+count,back=face>=4,sx=face&1?-1:1,sy=face&2?-1:1
     orient(p,i*3,r*sx*(back?y:x),r*sy*(back?x:y),r*(back?-z:z))
     orient(n,i*3,sx*(back?ny:nx),sy*(back?nx:ny),back?-nz:nz)
     const body=scuff*tone[face]*skin,cell=ink[face]
     rgb[i*3]=body+.021*rubber
     rgb[i*3+1]=body*(.951+.01*face)+.068*rubber
     rgb[i*3+2]=body*(.931+.016*face)+.227*rubber
     uv[i*2]=(.5*(cell&1))+u
     uv[i*2+1]=1-(.5*(cell>>1))-(v+(cell===3?face*2-8:0))/512
   }
   count++
 }
 for(let col=0;col<cols;col++){
   const t=stations[min(col,cols-1-col)]
   let j=1
   while(j<256&&lut[j]<t)j++
   const a=PI/1024*(j-1+(t-lut[j-1])/(lut[j]-lut[j-1]))
   const u=2*K*cos(2*a),h=u/(sqrt(1+u*u)+1),r=sqrt(1-h*h)
   const flip=col>=stations.length
   const x=r*(flip?sin(a):cos(a)),y=r*(flip?cos(a):sin(a)),z=flip?-h:h
   const alpha=atan2(y,z),width=asin(x)
   const U=(12+196*alpha)/1024,S=sin(alpha),C=cos(alpha)
   if(col===cols-1){sample(U,0,S,C);continue}
   // Correct for crossing the curving shoulder obliquely. The two thin
   // bands share the final few millimetres at the tapered end.
   const alignment=x*(2*K-z)/(sqrt(1-x*x)*sqrt(1+4*K*K)*r)
   const l=min(1,.399*width/.041),right=min(1/max(.15,alignment),.399*width/.041)
   for(let i=0;i<rows;i++){
     const b=i<6?lip[i]*l:i>=15?width-lip[20-i]*right:
       .041*l+(width-.041*(l+right))*(i-5)*.1
     sample(U,b,S,C)
   }
 }
 let at=0
 for(let face=0;face<8;face++){
   const flip=!!(face&1)!==!!(face&2)
   for(let col=0;col<cols-1;col++)for(let j=0;j<rows-1;j++){
     const i=face*panel+col*rows+j,end=col===cols-2,t=end?face*panel+panel-1:i+rows
     faces[at++]=i;faces[at++]=flip?t:i+1;faces[at++]=flip?i+1:t
     if(!end){faces[at++]=i+1;faces[at++]=flip?t:t+1;faces[at++]=flip?t+1:t}
   }
 }
 return {faces,p,n,rgb,uv}
}

function ballMesh(k){
 // The game rotates a rigid ball. Cache only the immutable CPU arrays
 // on return visits. Buffer attributes, textures and net state stay local.
 const T=k.T
 const {faces,p,n,rgb,uv}=k.shared?(k.shared.west4Panels??=ballPanels()):ballPanels()
 const g=new T.BufferGeometry()
 g.setIndex(new T.BufferAttribute(faces,1))
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3))
 g.setAttribute('color',new T.BufferAttribute(rgb,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
 g.boundingSphere=new T.Sphere(new T.Vector3(),R)
 const mat=new T.MeshStandardMaterial({map:leather(T),vertexColors:true,roughness:.618})
 const ball=new T.Mesh(g,mat)
 ball.name='West Fourth · worn eight-panel streetball'
 ball.receiveShadow=ball.castShadow=true
 return ball
}

// Pin twelve attachment loops to the rim. Each successive course is
// staggered by half a diamond. Opposite cords share actual knot positions.
function netMesh(k){
 const T=k.T,N=12,rows=8,rings=N*rows,links=2*(rings-N),wrap=10
 const cords=links+wrap*N,points=rings+N*(wrap-1)
 const home=new Float32Array(points*3)
 const end=new Uint16Array(cords*2),rest=new Float32Array(links)
 const widths=[.235,.173,.144,.127,.113,.106,.1,.099]
 const drops=[.013,.104,.174,.235,.294,.347,.394,.439]
 let l=0
 function cord(a,b){end[l++]=a*3;end[l++]=b*3}
 function set(i,a,r,y){home[i*3]=r*cos(a);home[i*3+1]=y;home[i*3+2]=r*sin(a)}
 for(let j=0;j<rows;j++)for(let i=0;i<N;i++){
   const q=j*N+i,t=j/(rows-1)
   const a=TAU*(i+.5+(j&1)*.5)/N+.045*t+.014*sin(i*3.34+j)*t
   set(q,a,widths[j]+.0033*t*sin(i*4.34+j),-drops[j]+.0055*t*sin(i*2.41+j*.33))
   if(j){
     cord(q-N,q)
     cord((j-1)*N+(i+(j&1?1:N-1))%N,q)
   }
 }
 for(let i=0;i<N;i++){
   const a=TAU*(i+.5)/N
   let prev=i
   for(let j=1;j<wrap;j++){
     const q=rings+(wrap-1)*i+j-1,v=TAU*j/wrap
     set(q,a,.235+.013*sin(v),-.013*cos(v))
     cord(prev,q);prev=q
   }
   cord(prev,i)
 }
 for(let e=0;e<links;e++){
   const a=end[2*e],b=end[2*e+1]
   rest[e]=sqrt((home[a]-home[b])**2+(home[a+1]-home[b+1])**2+(home[a+2]-home[b+2])**2)
 }
 const pos=home.slice(),velocity=new Float32Array(rings*3),prior=new Float32Array(rings*3)
 const size=8*cords+6*rings,xyz=new Float32Array(size*3),nor=new Float32Array(size*3)
 const color=new Float32Array(size*3),tri=new Uint16Array(24*(cords+rings))
 const knots=[1,0,0,0,0,-1,-1,0,0,0,0,1,0,1,0,0,-1,0]
 let cursor=0
 function face(a,b,c){tri[cursor++]=a;tri[cursor++]=b;tri[cursor++]=c}
 function fibre(i,shade,rust){
   color[i*3]=shade;color[i*3+1]=shade*(.97-.064*rust);color[i*3+2]=shade*(.893-.147*rust)
 }
 for(let e=0;e<cords;e++){
   const i=e*8,rust=e<links?max(0,1-e/34):1
   for(let j=0;j<4;j++){
     const a=i+j,b=i+(j+1)%4
     face(a,b,a+4);face(b,b+4,a+4)
     const dye=.788+.034*sin(3.53*e+j)-.066*rust
     fibre(a,dye-.083,rust);fibre(a+4,dye,rust)
   }
 }
 for(let i=0;i<rings;i++){
   const v=8*cords+i*6
   for(let j=0;j<4;j++){
     const a=v+j,b=v+(j+1)%4
     face(v+4,a,b);face(v+5,b,a)
   }
   for(let j=0;j<6;j++){
     const a=3*(v+j),b=3*j
     nor[a]=knots[b];nor[a+1]=knots[b+1];nor[a+2]=knots[b+2]
     fibre(v+j,(i<N?.534:.64)+(j===4?.099:0),i<N?1:0)
   }
 }
 // Stable local frames for the four-sided lengths. Only the moving
 // courses are rebuilt on contact. The upper lacing never leaves the rim.
 function shape(initial){
   for(let e=0;e<(initial?cords:links);e++){
     const a=end[2*e],b=end[2*e+1],q=e*24
     let x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
     const d=sqrt(x*x+y*y+z*z)
     if(d>.00001){x/=d;y/=d;z/=d}else{x=0;y=-1;z=0}
     const vertical=abs(y)>.97
     let u=vertical?y:z,v=vertical?-x:0,w=vertical?0:-x
     const inv=1/sqrt(u*u+v*v+w*w)
     u*=inv;v*=inv;w*=inv
     const r=e>=links?.0029:e<2*N?.00333:.00283,pad=e>=links?.00118:.00051
     for(let j=0;j<4;j++){
       const sign=j>=2?-1:1,i=q+j*3
       const dx=sign*(j&1?y*w-z*v:u),dy=sign*(j&1?z*u-x*w:v),dz=sign*(j&1?x*v-y*u:w)
       nor[i]=nor[i+12]=dx;nor[i+1]=nor[i+13]=dy;nor[i+2]=nor[i+14]=dz
       xyz[i]=pos[a]+r*dx-pad*x;xyz[i+1]=pos[a+1]+r*dy-pad*y;xyz[i+2]=pos[a+2]+r*dz-pad*z
       xyz[i+12]=pos[b]+r*dx+pad*x;xyz[i+13]=pos[b+1]+r*dy+pad*y;xyz[i+14]=pos[b+2]+r*dz+pad*z
     }
   }
   for(let j=0;j<rings;j++){
     const a=j*3,q=cords*24+j*18
     for(let b=0;b<18;b+=3){
       xyz[q+b]=pos[a]+.0057*knots[b]
       xyz[q+b+1]=pos[a+1]+.0067*knots[b+1]
       xyz[q+b+2]=pos[a+2]+.0057*knots[b+2]
     }
   }
 }
 shape(true)
 const g=new T.BufferGeometry()
 const positions=new T.BufferAttribute(xyz,3),normals=new T.BufferAttribute(nor,3)
 positions.setUsage(T.DynamicDrawUsage);normals.setUsage(T.DynamicDrawUsage)
 g.setIndex(new T.BufferAttribute(tri,1))
 g.setAttribute('position',positions);g.setAttribute('normal',normals)
 g.setAttribute('color',new T.BufferAttribute(color,3))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,-.233,0),.75)
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.87}))
 mesh.name='West Fourth · knotted cotton net'
 mesh.receiveShadow=true

 const free=N*3,total=rings*3,reach=R+.0053
 // Resist pulling a diamond taut but allow its diagonals to fold.
 // Shared endpoints keep both sides of each knot together.
 function tension(){
   for(let e=0;e<links;e++){
     const a=end[e*2],b=end[e*2+1],x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2]
     const d2=x*x+y*y+z*z,h=rest[e]
     if(d2<=h*h||d2<1e-12)continue
     const s=(1-h/sqrt(d2))*(a<free?.56:.28),u=s*x,v=s*y,w=s*z
     if(a>=free){pos[a]+=u;pos[a+1]+=v;pos[a+2]+=w}
     pos[b]-=u;pos[b+1]-=v;pos[b+2]-=w
   }
 }
 // Resolve the closest point on each cord against the leather, not just
 // its knots. An outside miss can brush just one or two diamonds.
 function contact(x,y,z){
   let hit=false
   for(let e=0;e<links;e++){
     const a=end[e*2],b=end[e*2+1],X=pos[a]-x,Y=pos[a+1]-y,Z=pos[a+2]-z
     const u=pos[b]-pos[a],v=pos[b+1]-pos[a+1],w=pos[b+2]-pos[a+2]
     const t=min(1,max(0,-(X*u+Y*v+Z*w)/max(1e-9,u*u+v*v+w*w)))
     let dx=X+t*u,dy=Y+t*v,dz=Z+t*w,d2=dx*dx+dy*dy+dz*dz
     if(d2>=reach*reach)continue
     if(d2<1e-10){dx=.0001*home[b];dy=0;dz=.0001*home[b+2];d2=dx*dx+dz*dz}
     const d=sqrt(d2),k=a<free?0:1-t
     const scale=min(.039,(reach-d)/max(.15,t*t+k*k))/d
     dx*=scale;dy*=scale;dz*=scale
     if(k){pos[a]+=k*dx;pos[a+1]+=k*dy;pos[a+2]+=k*dz}
     pos[b]+=t*dx;pos[b+1]+=t*dy;pos[b+2]+=t*dz
     hit=true
   }
   return hit
 }
 let awake=0,scored=false,tracking=false,X=0,Y=0,Z=0
 function step(dt,p){
   if(!(dt>0&&Number.isFinite(dt)))return
   const frame=min(dt,.125),steps=Math.ceil(frame*120),h=frame/steps
   const live=p&&Number.isFinite(p.x+p.y+p.z)
   const x=live?p.x:0,y=live?p.y:0,z=live?p.z:0
   const vx=live&&Number.isFinite(p.vx)?p.vx:0,vy=live&&Number.isFinite(p.vy)?p.vy:0
   const vz=live&&Number.isFinite(p.vz)?p.vz:0
   const follow=live&&tracking&&(x-X)**2+(y-Y)**2+(z-Z)**2<3.24
   const x0=follow?X:x-vx*frame,y0=follow?Y:y-vy*frame,z0=follow?Z:z-vz*frame
   X=x;Y=y;Z=z;tracking=!!live
   const near=live&&min(y0,y)<.18&&max(y0,y)>-.82&&
     min(x0,x)<.52&&max(x0,x)>-.52&&min(z0,z)<.52&&max(z0,z)>-.52
   if(!live||!p.made||y>.2)scored=false
   // The trailing mesh is tugged down on a make, carrying a fraction of
   // the horizontal velocity. A latched score cannot pump it each frame.
   if(near&&p.made&&!scored&&y<.11&&x*x+z*z<.075){
     scored=true;awake=1.54
     const down=min(1.48,.58+.104*max(0,-vy))
     const u=max(-.92,min(.92,.125*vx+2.68*x)),v=max(-.92,min(.92,.125*vz+2.68*z))
     for(let i=free;i<total;i+=3){
       const f=-home[i+1]*2.28
       velocity[i]+=(u+1.4*home[i])*f
       velocity[i+1]-=down*f
       velocity[i+2]+=(v+1.4*home[i+2])*f
     }
   }
   if(!near&&!awake)return
   const friction=Math.exp(-9.42*h)
   let dirty=awake>0
   for(let j=1;j<=steps;j++){
     const t=j/steps,bx=x0+(x-x0)*t,by=y0+(y-y0)*t,bz=z0+(z-z0)*t
     const touch=near&&by<.135&&by>-.82&&bx*bx+bz*bz<.27
     if(!touch&&!awake)continue
     for(let i=free;i<total;i++){
       prior[i]=pos[i]
       pos[i]+=h*(friction*velocity[i]+88*h*(home[i]-pos[i]))
     }
     let hit=false
     for(let pass=0;pass<3;pass++){
       tension()
       if(touch&&contact(bx,by,bz))hit=true
     }
     if(hit){awake=1.54;dirty=true}
     else awake=max(0,awake-h)
     for(let i=free;i<total;i++){
       const limit=i%3===1?min(-.018,home[i]+.246):home[i]+.285
       pos[i]=max(home[i]-.285,min(limit,pos[i]))
       // A soft cord loses speed on the leather. Apply only part of a
       // contact correction as velocity to limit the rebound.
       const freeSpeed=friction*velocity[i]+88*h*(home[i]-prior[i])
       const speed=(pos[i]-prior[i])/h
       velocity[i]=min(3.8,max(-3.8,hit?.34*speed+.66*freeSpeed:speed))
     }
   }
   if(!dirty)return
   if(!awake){pos.set(home);velocity.fill(0)}
   shape(false)
   positions.needsUpdate=true;normals.needsUpdate=true
 }
 return {mesh,step}
}

window.CityHoopGear=function(k){
 const ball=ballMesh(k),{mesh:net,step}=netMesh(k)
 let disposed=false
 function dispose(){
   if(disposed)return
   disposed=true
   ball.removeFromParent();net.removeFromParent()
   ball.geometry.dispose();ball.material.map.dispose();ball.material.dispose()
   net.geometry.dispose();net.material.dispose()
 }
 return {ball,net,step,dispose}
}
})()
