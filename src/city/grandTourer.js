'use strict'
// A four-door electric GT. All distances in metres, nose along local -Z.
// One shared clearcoat program, four rolling hubs and a separate greenhouse.
;((host)=>{
const {PI,sin,cos,tan,atan2,sqrt,abs,max,min,hypot,pow}=Math,TAU=2*PI,S=[-1,1]
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,t)=>a+(b-a)*t
const sat=(a,b,x)=>clamp((x-a)/(b-a)),smooth=(a,b,x)=>{const u=sat(a,b,x);return u*u*(3-2*u)}
const bell=(x,w)=>Math.exp(-x*x/(w*w))
// Shared by the painted skin, trim, driver hand targets and camera.
// Local metre coordinates, +X passenger, −Z forward. The animation
// supplies eased travel. A positive fraction opens either side outward.
const hingeX=.898,hingeZ=-1.058,doorSweep=65*PI/180
const handlePivotX=.944,handlePivotZ=.092,handleSweep=Math.asin(.042/.074)
function doorAngle(side=-1,door=0){return (side<0?-1:1)*clamp(door)*doorSweep}
function doorPoint(side,door,x,y,z){
  const angle=doorAngle(side,door),c=cos(angle),s=sin(angle)
  const h=side<0?-hingeX:hingeX
  return [h+(x-h)*c+(z-hingeZ)*s,y,hingeZ+(z-hingeZ)*c-(x-h)*s]
}
function doorHandle(side=-1,door=0,latch=0){
  const a=handleSweep*clamp(latch)
  return doorPoint(side,door,side*(handlePivotX+.074*sin(a)),.720,handlePivotZ+.074*cos(a))
}
// A taxi's rear opening is shorter, with its own hinge and cable release.
// All contact functions use the same local metres and sign as the driver.
const rearHinge=.375,rearSweep=73*PI/180,rearPull=.812,rearPullX=.982
function rearAngle(side=1,door=0){return (side<0?-1:1)*clamp(door)*rearSweep}
function rearPoint(side,door,x,y,z){
  const a=rearAngle(side,door),c=cos(a),s=sin(a)
  const h=side<0?-hingeX:hingeX
  return [h+(x-h)*c+(z-rearHinge)*s,y,rearHinge+(z-rearHinge)*c-(x-h)*s]
}
const rearLeaf=Object.freeze({
  hinge:(side=1)=>[side*hingeX,.619,rearHinge],
  angle:rearAngle,point:rearPoint,
  handle:(side=1,door=0,latch=0)=>{
    const a=handleSweep*clamp(latch)
    return rearPoint(side,door,side*(rearPullX+.074*sin(a)),.766,rearPull+.074*cos(a))
  },
  inside:(side=1,door=0)=>rearPoint(side,door,side*.677,.627,.666),
  lever:(side=1,door=0,latch=0)=>{
    const a=.39*clamp(latch)
    return rearPoint(side,door,side*(.698-.016*cos(a)-.078*sin(a)),.803,.506+.078*cos(a)-.016*sin(a))
  }
})
host.CityTourerDoor=Object.freeze({
  rear:rearLeaf,
  hinge:(side=-1)=>[side*hingeX,.619,hingeZ],
  angle:doorAngle,point:doorPoint,handle:doorHandle,
  inside:(side=-1,door=0)=>doorPoint(side,door,side*.694,.664,-.246),
  lever:(side=-1,door=0,latch=0)=>{
    const a=.39*clamp(latch),x=.706-.016*cos(a)-.078*sin(a),z=-.534+.078*cos(a)-.016*sin(a)
    return doorPoint(side,door,side*x,.766,z)
  }
})
function curve(rows){
  // Cubic interpolation with level tangents at extrema, to keep highlights
  // continuous across the shoulder, fender crowns and cabin transitions.
  const slope=rows.slice(1).map(([x,y],i)=>(y-rows[i][1])/(x-rows[i][0]))
  const d=rows.map((p,i)=>{const a=slope[i-1],b=slope[i];return i===0?b:i===slope.length?a:a*b>0?2*a*b/(a+b):0})
  return z=>{
    let j=1
    while(j<slope.length&&z>rows[j][0])j++
    const [a,b]=rows[j-1],[x,y]=rows[j],q=x-a,t=sat(a,x,z),u=1-t
    return b+(y-b)*t*t*(3-2*t)+q*u*t*(u*d[j-1]-t*d[j])
  }
}
const belt=z=>.914+.046*z+.012*z*z
const sill=z=>.852-.015*z*z
const railX=curve([[-1.18,.831],[-.81,.753],[-.363,.665],[.13,.672],[.67,.665],[1.28,.749],[1.73,.807]])
const railY=curve([[-1.18,belt(-1.18)],[-.84,1.093],[-.52,1.283],[-.363,1.356],[.101,1.396],[.41,1.391],[.67,1.349],[1.23,1.155],[1.73,belt(1.73)]])
const crown=curve([[-2.43,.642],[-2.326,.693],[-2.023,.749],[-1.63,.822],[-1.18,.885],[-.78,1.149],[-.363,1.374],[.137,1.445],[.36,1.437],[.67,1.364],[1.046,1.254],[1.284,1.153],[1.54,1.042],[1.73,.96],[2.04,.932],[2.29,.94],[2.381,.915],[2.43,.849]])
const edgeX=curve([[-2.43,.722],[-2.04,.784],[-1.18,sill(-1.18)],[1.73,sill(1.73)],[2.43,.732]])
const edgeY=curve([[-2.43,.68],[-2.18,.773],[-1.864,.839],[-1.465,.879],[-1.18,belt(-1.18)],[1.73,belt(1.73)],[2.12,.972],[2.33,.944],[2.43,.858]])
const width=curve([[-2.43,.773],[-2.314,.854],[-2.02,.925],[-1.46,.963],[-.865,.935],[-.216,.926],[.316,.934],[.79,.951],[1.474,.965],[1.908,.954],[2.264,.927],[2.43,.839]])
const beltH=curve([[-2.43,.593],[-2.191,.7],[-1.97,.773],[-1.463,.833],[-.873,.805],[-.196,.823],[.504,.86],[1.24,.934],[1.592,.946],[2.134,.882],[2.43,.797]])
const axle=z=>abs(abs(z)-1.46)
// Preserve the fore-aft throat and the door openings. A rolled elliptical
// brow lets the loaded tyre rise inside the wing during opposite lock.
const archRise=.425,tubRise=.452
const hem=z=>{
 const a=axle(z)
 return a<.395?.354+archRise*sqrt(1-(a/.395)**2):mix(.354,.164,smooth(.395,.414,a))+.014*smooth(1.91,2.43,abs(z))
}
function shell(z,t=0){
 const h=railY(z)-belt(z)
 return {x:mix(sill(z),railX(z),t)+min(1,h*5)*.013*sin(PI*t),y:belt(z)+h*t}
}
const spring=[0x454644,.375,.694,16],damper=[0x5b6269,.324,.756,16]
const sideGlass=[0x11242a,.119,.173,8.25],optic=[0x78858d,.097,.322,8.58]
const beam=[0x1b2834,.157,.33,13],rearTurn=[0x8d0718,.183,.16,14],wingTurn=[0x849195,.174,.52,15]
const solar=[0x111e26,.102,.42,12],stop=[0x7c0614,.186,.287,10]
const paint=[0x0b5560,.217,.594,1],bright=[0xc6cace,.235,.91,2],brass=[0xb99e76,.249,.852,2],
 charcoal=[0x151b21,.335,.445,2],trim=[0x0b1218,.23,.47,2],seal=[0x111519,.61,.032,0],gap=[0x040608,.62,.005,0],
 rubber=[0x252628,.79,.02,3],brake=[0xcc2817,.315,.35,0],rim=[0x393d43,.31,.746,2],vent=[0x30353b,.37,.49,0],
 white=[0x8197a4,.163,.24,4],backup=[0x535d65,.151,.39,6],amber=[0x5a1521,.23,.14,7],
 glass=[0x142830,.117,.174,8],mirror=[0xc0c9ce,.104,.92,9],pearl=[0xd9e0dc,.492,.19,0],black=[0x07090b,.76,.011,0],mica=[0x16252d,.112,.444,2],lens=[0x657682,.13,.852,2],ruby=[0x8e0212,.236,.325,2],outline=[0x202930,.335,.44,2]
const xyz=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]
const unit=v=>{const r=1/(hypot(...v)||1);return [v[0]*r,v[1]*r,v[2]*r]}
const normal=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
function foundry(T,n){
  // Allocate the final buffers up front. The four size hints avoid several
  // megabytes of boxed numbers and burst copies on the frame of assembly.
  // If a later detail pass exceeds them, grow before writing each grid.
  const colors=new Map(),smoothGrids=[]
  let P=new Float32Array(3*n),C=new Float32Array(3*n),F=new Float32Array(3*n),I=n>65535?new Uint32Array(6*n):new Uint16Array(6*n)
  let cursor=0,indices=0,code=0
  const mark=value=>{code=value}
  function reserve(total){
    if(total<=n)return
    n=max(total,n*2)
    const grow=(a,Type,m)=>{const more=new Type(n*m);more.set(a);return more}
    P=grow(P,Float32Array,3);C=grow(C,Float32Array,3);F=grow(F,Float32Array,3)
    I=grow(I,n>65535?Uint32Array:Uint16Array,6)
  }
  function* weave(style,n,m,fn){
    let color=colors.get(style[0])
    if(!color)colors.set(style[0],color=new T.Color(style[0]))
    if((style===paint||style===glass||style===sideGlass||style===solar)&&n>=12&&m>=5)smoothGrids.push([cursor,n,m])
    const offset=cursor/3
    reserve(offset+(n+1)*(m+1))
    for(let j=0;j<=m;j++){
     if(j&&(n>100||j%(n>50?2:3)===0))yield
     for(let i=0;i<=n;i++){
      const [x,y,z,a=1,rough=style[1]]=fn(i/n,j/m,i,j)
      P[cursor]=x;P[cursor+1]=y;P[cursor+2]=z
      C[cursor]=color.r*a;C[cursor+1]=color.g*a;C[cursor+2]=color.b*a
      F[cursor]=rough;F[cursor+1]=style[2];F[cursor+2]=style[3]+code
      cursor+=3
      if(i&&j){
        const d=offset+j*(n+1)+i,b=d-n-1
        I[indices++]=b-1;I[indices++]=b;I[indices++]=d
        I[indices++]=b-1;I[indices++]=d;I[indices++]=d-1
      }
     }
    }
  }
  function grid(style,n,m,fn){const q=weave(style,n,m,fn);while(!q.next().done)continue}
  function cord(style,n,point,r=.003,m=5,closed=false){
    let b,axes=[]
    for(let i=0;i<=n;i++){
      const t=i/n,p=point(t),v=unit(diff(point(min(1,t+.0001)),point(max(0,t-.0001))))
      if(!b)b=abs(v[1])<.89?[0,1,0]:[0,0,1]
      const a=unit(normal(v,b));b=unit(normal(a,v))
      const radius=typeof r==='function'?r(t):r
      axes.push([p,a,b,radius])
    }
    if(closed)axes[n]=axes[0]
    grid(style,n,m,(t,h,i)=>{
      const [p,a,b,R]=axes[i],A=R*cos(TAU*h),B=R*sin(TAU*h)
      return [p[0]+a[0]*A+b[0]*B,p[1]+a[1]*A+b[1]*B,p[2]+a[2]*A+b[2]*B]
    })
  }
  const rod=(style,p,q,r,m=6)=>cord(style,1,u=>xyz(p,q,u),r,m)
  function block(st,x,y,z,w,h,l){
    for(let side of S){
      grid(st,1,1,(a,b)=>[x+(a-.5)*w,y+(b-.5)*h,z+side*l*.5])
      grid(st,1,1,(a,b)=>[x+side*w*.5,y+(b-.5)*h,z+(a-.5)*l])
      grid(st,1,1,(a,b)=>[x+(b-.5)*w,y+side*h*.5,z+(a-.5)*l])
    }
  }
  function solid(st,x,y,z,w,h,d,n=16,m=9){
    grid(st,n,m,(u,t)=>[x+w*cos(TAU*u)*sin(PI*t),y-h*cos(PI*t),z+d*sin(TAU*u)*sin(PI*t)])
  }
  function* assemble(press){
    if(press)for(let start=0;start<cursor;start+=9600){
      const end=min(start+9600,cursor)
      for(let i=start;i<end;i+=3)press(P,i)
      yield
    }
    const g=new T.BufferGeometry(),p=P.subarray(0,cursor),norm=new Float32Array(cursor)
    g.setAttribute('position',new T.BufferAttribute(p,3))
    g.setAttribute('color',new T.BufferAttribute(C.subarray(0,cursor),3))
    g.setAttribute('coatData',new T.BufferAttribute(F.subarray(0,cursor),3))
    const index=I.subarray(0,indices)
    g.setIndex(new T.BufferAttribute(index,1))
    yield
    // Accumulate area-weighted tangent pairs without allocating vector
    // objects per vertex. Work in short strips during an in-world entry.
    for(let start=0;start<indices;start+=14256){
      const end=min(indices,start+14256)
      for(let j=start;j<end;j+=3){
        const a=index[j]*3,b=index[j+1]*3,c=index[j+2]*3
        const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2]
        const vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2]
        const x=uy*vz-vy*uz,y=uz*vx-vz*ux,z=ux*vy-vx*uy
        norm[a]+=x;norm[a+1]+=y;norm[a+2]+=z
        norm[b]+=x;norm[b+1]+=y;norm[b+2]+=z
        norm[c]+=x;norm[c+1]+=y;norm[c+2]+=z
      }
      yield
    }
    // The loft stations are dense around cut lines and arch lips.
    // Raw triangle areas bias each normal toward the wider station
    // and the common diagonal. Differentiate along both grid axes
    // using chord length to preserve the designer's surface tangent.
    for(const [first,n,m] of smoothGrids){
      const row=(n+1)*3
      for(let j=1;j<m;j++){
        if(j%6===0&&n>=28&&m>=18)yield
        for(let i=1;i<n;i++){
          const k=first+j*row+i*3
          if(F[k]>.28)continue
          if(abs(p[k+2])<.975&&abs(p[k])>.817&&p[k+1]<.849&&F[k+2]%32===1){
            const z=p[k+2],y=p[k+1],s=p[k]<0?-1:1
            if(y<beltH(z)-.003&&abs(abs(p[k])-flankWidth(z,y))<.00005){
              const r=.0024
              norm[k]=-1
              norm[k+1]=s*(flankWidth(z,y+r)-flankWidth(z,y-r))/(2*r)
              norm[k+2]=s*(flankWidth(z+r,y)-flankWidth(z-r,y))/(2*r)
              continue
            }
          }
          const ax=p[k]-p[k-3],ay=p[k+1]-p[k-2],az=p[k+2]-p[k-1]
          const bx=p[k+3]-p[k],by=p[k+4]-p[k+1],bz=p[k+5]-p[k+2]
          const ia=1/max(1e-12,ax*ax+ay*ay+az*az),ib=1/max(1e-12,bx*bx+by*by+bz*bz)
          const ux=ax*ia+bx*ib,uy=ay*ia+by*ib,uz=az*ia+bz*ib
          const a=k-row,b=k+row
          const cx=p[k]-p[a],cy=p[k+1]-p[a+1],cz=p[k+2]-p[a+2]
          const dx=p[b]-p[k],dy=p[b+1]-p[k+1],dz=p[b+2]-p[k+2]
          const ic=1/max(1e-12,cx*cx+cy*cy+cz*cz),id=1/max(1e-12,dx*dx+dy*dy+dz*dz)
          const vx=cx*ic+dx*id,vy=cy*ic+dy*id,vz=cz*ic+dz*id
          const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
          if(x*norm[k]+y*norm[k+1]+z*norm[k+2]<=0)continue
          norm[k]=x;norm[k+1]=y;norm[k+2]=z
        }
      }
    }
    let r2=0
    for(let start=0;start<p.length;start+=23844){
      const end=min(p.length,start+23844)
      for(let j=start;j<end;j+=3){
        const x=norm[j],y=norm[j+1],z=norm[j+2],len=sqrt(x*x+y*y+z*z)
        if(len>1e-14){norm[j]=x/len;norm[j+1]=y/len;norm[j+2]=z/len}
        else norm[j+1]=1
        if(press?.rolled&&F[j+2]===1)press.rolled(p,j,norm)
        r2=max(r2,p[j]*p[j]+p[j+1]*p[j+1]+p[j+2]*p[j+2])
      }
      yield
    }
    g.setAttribute('normal',new T.BufferAttribute(norm,3))
    g.boundingSphere=new T.Sphere(new T.Vector3(),sqrt(r2)+.00001)
    return g
  }
  // A high bit in the existing style slot binds tiny plate components
  // to a rigid carrier without allocating a vertex stream for one part.
  function carrier(build){
    const start=cursor
    build()
    for(let j=start+2;j<cursor;j+=3)F[j]+=32
  }
  return {grid,weave,cord,rod,solid,block,assemble,carrier,mark}
}
function side(z,t,h=0){
  const y=mix(hem(z),beltH(z),t)
  return flank(z,y,h)
}
const valley=v=>.075*(1.-v)**2+.031*bell(v-.423,.19)+.013*smooth(.914,1,v)
const rake=y=>.024*bell(y-.344,.12)-.026*(1-smooth(.162,.421,y))
function flankWidth(z,y,h=0){
  const w=width(z),v=sat(.163,beltH(z),y),ax=axle(z)
  const arch=1-smooth(.41,.589,hypot(ax,(y-.354)*.395/archRise))
  const inset=valley(v)
  // A taut upper crease, inverted lower return and rear kick catch
  // the long highlights of trees, taxis and shopfronts along the street.
  const line=.706+.046*z+.043*smooth(.28,1.03,z)
  const kick=.297+.216*smooth(.39,1.172,z)
  const cut=(.009*bell(y-line,.041)-.007*bell(y-line+.074,.086)
    +.011*bell(y-kick,.063)-.010*bell(y-kick-.061,.054))*(1-smooth(.56,1.195,abs(z)))
  const end=smooth(1.876,2.43,abs(z))
  const roll=end*rake(y)
  return mix(w-inset+cut+roll,.9586,arch)+h
}
function flank(z,y,h=0){
  const x=flankWidth(z,y,h)
  return [x,y,wrap(z,x)]
}
function wrap(z,x){
 return z-Math.sign(z)*.195*smooth(1.874,2.43,abs(z))*pow(abs(x/width(z)),4.963)
}
function deck(z,u,h=0){
 const q=abs(u),x=edgeX(z)*u
 const flutes=smooth(-1.18,-1.44,z)*smooth(-2.43,-2.103,z)
 const relief=.029*bell(q-.874,.127)-.014*bell(q-.684,.11)+.008*bell(q-.504,.049)
 const y=mix(crown(z),edgeY(z),u*u)+flutes*relief
 return [x,y+h,wrap(z,x)]
}
function shoulder(z,v,h=0){
 const mid=z>=-1.18&&z<=1.73
 const p=mid?[sill(z),belt(z),z]:deck(z,1),q=side(z,1)
 const a=v*PI*.5
 const x=mix(p[0],q[0],sin(a))
 return [x,mix(p[1],q[1],1-cos(a))+h,wrap(z,x)]
}
function roof(z,u,h=0){
 const weight=u*u
 const y=mix(crown(z),railY(z),mix(weight,weight*weight,smooth(1.454,1.73,z)))
 return [railX(z)*u,y+h,z]
}
const signed=(p,s)=>[p[0]*s,p[1],p[2],p[3]]
const series=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n))
const stations=()=>{
 // A cosine ring already traces the curved wheel openings. Extra
 // regular stations there create sliver triangles at the lip.
 const z=[...series(-2.43,2.43,82).filter(x=>axle(x)>.431),-1.18,1.73]
 for(const s of S){
   for(let i=0;i<=42;i++)z.push(s*1.46+.395*cos(PI*i/42))
   for(const d of S)for(let a of [.397,.401,.405,.409,.414,.427])z.push(s*1.46+a*d)
 }
 return z.sort((a,b)=>a-b).filter((x,i)=>!i||x-z[i-1]>.00001)
}
// Add actual folded returns to the shut lines. The front and rear doors
// share one reveal cross-section from the rocker, over the convex shoulder
// and up to the glass seal. The undercut remains inside the body envelope.
const cuts=[-1.013,.378,1.037]
const fold=[[-.0075,0,1,.217],[-.0041,-.0004,.974,.234],[-.0028,-.0016,.747,.298],
 [-.0021,-.0044,.244,.649],[-.00155,-.0054,.118,.793],[.00155,-.0054,.118,.793],
 [.0021,-.0044,.244,.649],[.0028,-.0016,.747,.298],[.0041,-.0004,.974,.234],[.0075,0,1,.217]]
function returns(Z){
 const keep=Z.filter(z=>cuts.every(q=>z<q-.031||z>q+.009))
 const path=keep.map(z=>[z,0,1,.217,false])
 for(const q of cuts)for(const [d,h,a,r]of fold)path.push([q+d,h,a,r,true])
 return path.sort((a,b)=>a[0]-b[0])
}
// Cut through the deepest part of each folded return. The pressure
// face, shoulder and belt form a single moving leaf above the fixed
// step. The lower door edge follows the curved shut line to the seam.
const doorBase=.254
const drop=z=>sat(.164,beltH(z),doorBase)
function doorSide(z,v,h,curved){
 return side(curved?z-.020*sin(v*PI):z,v,h)
}
function* doorSkin(b,s,panels,cab){
 const front=panels.findIndex(([z])=>z>cuts[0]),back=panels.findIndex(([z])=>z>cuts[1])
 const aft=cab?panels.findIndex(([z])=>z>cuts[2]):0
 const sections=[[0,front-1,0],[front,back-1,64]]
 if(cab)sections.push([back,aft-1,128],[aft,panels.length-1,0])
 else sections.push([back,panels.length-1,0])
 for(const [first,last,leaf] of sections){
    if(leaf){
       // Roll the sill over a fixed painted threshold. The folded
       // weather seal along the inner edge sits above the carpet.
       const sill=(i,v)=>{
          const [z,h,,,curved]=panels[first+i]
          const p=doorSide(z,drop(z),h,curved)
          return [s*mix(p[0],.8,v),doorBase-.004-.009*v,p[2]]
       }
       b.grid(paint,last-first,2,(u,v,i)=>{
          const [z,h,,,curved]=panels[first+i]
          const p=doorSide(z,(drop(z)-.006)*v,h,curved)
          return signed(p,s)
       })
       b.grid(charcoal,last-first,2,(u,v,i)=>sill(i,v))
       if(leaf===64)b.cord(seal,22,t=>[s*.813,.244,mix(-.967,.316,t)],.0054,5)
       b.mark(leaf)
    }
    yield* b.weave(paint,last-first,leaf?22:21,(u,t,i)=>{
      const [z,h,a,r,curved]=panels[first+i],v=leaf?mix(drop(z),1,t):t
      const p=signed(doorSide(z,v,h,curved),s)
      p[3]=a*(.492+.508*smooth(.178,.763,p[1]));p[4]=r
      return p
    })
    yield* b.weave(paint,last-first,9,(u,v,i)=>{
      const [z,h,a,r]=panels[first+i],p=signed(shoulder(z,v,h*cos(v*PI*.5)),s)
      p[0]+=s*h*sin(v*PI*.5);p[3]=a;p[4]=r
      return p
    })
    b.mark(0)
    yield
 }
}
function* doorEnds(b,s){
 const jamb=[0x193138,.341,.356,1]
 const seam=(i,t,d)=>{
   const z=cuts[i]+(i?1:-1)*.00155*d
   if(t<=.8)return doorSide(z,mix(drop(z),1,t/.8),-.0054,true)
   // Return from the outer shoulder to the glazing.
   const v=(1-t)*5,q=shoulder(z,v,-.0054*cos(v*PI*.5))
   q[0]-=.0054*sin(v*PI*.5)
   return q
 }
 for(const i of [0,1]){
   const edge=(t,v,fixed)=>{
     const p=seam(i,t,fixed?1:-1),limit=i?.320:-.987
     const end=limit+(fixed?(i?.009:-.009):0)
     return [s*mix(p[0],fixed?.794:.808,v),p[1],mix(p[2],end,v),1.-.607*v]
   }
   b.mark(64)
   b.grid(paint,20,3,(t,v)=>edge(t,v,false))
   b.cord(seal,17,t=>edge(t,.903,false),.0042,5)
   b.mark(0)
   b.grid(jamb,20,3,(t,v)=>edge(t,v,true))
   b.grid(gap,20,1,(t,v)=>{
     const p=seam(i,t,1-2*v)
     return [s*(p[0]-.0005),p[1],p[2]]
   })
   b.cord(trim,17,t=>edge(t,.722,true),.0067,6)
   const z=i?.344:-1.005
   if(i){
     // Striker on the B-post and dark latch mouth on the moving end.
     b.block(rim,s*.834,.554,z,.034,.064,.009)
     b.cord(bright,8,t=>[s*.839,.55+.018*cos(PI*t),z-.021*sin(PI*t)],.0048,5)
     b.mark(64)
     b.block(trim,s*.845,.553,.334,.046,.061,.009)
     b.mark(0)
   }else{
     for(const y of [.383,.681]){
       b.block(rim,s*.836,y,z,.037,.058,.012)
       b.rod(charcoal,[s*.84,y-.023,z],[s*.84,y+.023,z],.0097,7)
     }
   }
   yield
 }
 const toe=(u,v)=>{
   const z=mix(-1.01145,.37645,u),t=drop(z)
   const p=doorSide(z,t,-.0054*(1-smooth(.0,.015,min(u,1-u))),u===0||u===1)
   return [s*mix(p[0],.808,v),mix(p[1],.253,v),mix(p[2],mix(-.987,.32,u),v),1.-.69*v]
 }
 b.mark(64)
 b.grid(jamb,23,2,toe)
 b.cord(seal,21,t=>toe(t,.769),.0034,5)
 b.mark(0)
 yield
}
// Fixed pillar box behind both doors, with a separate hem on the
// trailing edge. Keep the leading return behind the front weather seal.
function* rearEnds(b,s){
 const jamb=[0x192933,.367,.29,1],fixed=[0x2f3640,.59,.13,0]
 const q=(z,t)=>{
   if(t<=.8)return doorSide(z,mix(drop(z),1,t/.8),-.0054,true)
   const v=(1-t)*5,p=shoulder(z,v,-.0054*cos(v*PI*.5))
   p[0]-=.0054*sin(v*PI*.5);return p
 }
 for(const trailing of [false,true]){
   const z=trailing?1.037:.378,sign=trailing?1:-1,inner=trailing?1.006:.408
   const band=(t,v,move)=>{
     const p=q(z+(move?-1:1)*sign*.00155,t)
     return [s*mix(p[0],move?.802:.772,v),p[1],mix(p[2],inner+(move?0:sign*.01),v),1-.639*v]
   }
   b.mark(128)
   b.grid(paint,21,4,(t,v)=>band(t,v,true))
   b.cord(seal,18,t=>band(t,.941,true),.0042,5)
   if(trailing)b.block(trim,.846*s,.561,1.016,.034,.052,.01)
   b.mark(0)
   if(trailing){
     b.grid(gap,21,1,(t,v)=>{
       const p=q(z+(v*2-1)*.00155,t);return [s*(p[0]-.00045),p[1],p[2]]
     })
     b.grid(jamb,21,4,(t,v)=>band(t,v,false))
     b.block(trim,.831*s,.565,1.028,.035,.065,.013)
     b.cord(bright,9,t=>[s*.836,.565+.019*cos(PI*t),1.027-.018*sin(PI*t)],.0047,6)
     b.cord(trim,21,t=>band(t,.792,false),.0067,6)
   }else{
     b.block(fixed,.786*s,.587,.365,.064,.659,.077)
     for(const y of [.409,.728]){
       b.block(seal,.827*s,y,.379,.05,.073,.032)
       b.rod(rim,[s*.85,y-.025,.388],[s*.85,y+.025,.388],.013,8)
     }
   }
   yield
 }
 const edge=(u,v)=>{
    const z=mix(.37955,1.03545,u),p=doorSide(z,drop(z),-.0054*(1-smooth(0,.026,min(u,1-u))),u===0||u===1)
    return [s*mix(p[0],.802,v),mix(p[1],.253,v),mix(p[2],mix(.408,1.006,u),v),1-.674*v]
 }
 b.mark(128);b.grid(jamb,16,2,edge)
 b.cord(seal,16,t=>edge(t,.819),.004,5)
 b.mark(0)
 // Brushed threshold plate and black sealing strip on top of the rocker.
 b.block(rim,s*.801,.243,.701,.067,.008,.528)
 b.cord(seal,14,u=>[s*.758,.241,.415+.57*u],.008,6)
 yield
}
function* shellwork(b,g,cab=false){
 const Z=stations(),panels=returns(Z)
 yield
 for(const s of S){
   yield* doorSkin(b,s,panels,cab)
   yield* doorEnds(b,s)
   if(cab)yield* rearEnds(b,s)
   // Rounded arch lips are folded over a dark, continuous wheel tub.
   for(const a of S){
     yield
     const ring=t=>t<.087?[1.46*a+.414,.165+.189*t/.087]:t>.913?[1.46*a-.414,.165+.189*(1-t)/.087]:
        [1.46*a+.395*cos(PI*(t-.087)/.826),.354+archRise*sin(PI*(t-.087)/.826)]
     b.grid(seal,64,3,(u,v,i,j)=>{
       const [z,y]=ring(u),p=flank(z,y)
       const depth=[0,.041,.102,.36][j]
       const lift=max(0,y-.354)*(tubRise/archRise-1)*min(1,depth/.102)
       return [s*(p[0]-depth),y+lift,z,1-.82*v]
     })
     b.cord(paint,64,u=>{const [z,y]=ring(u);return signed(flank(z,y,.0006),s)},.0058,7)
     b.grid(black,32,1,(u,v)=>[s*.596,.159+v*(.201+tubRise*sin(PI*u)),a*1.46+.415*cos(PI*u)])
     yield
     // The dampers and coils sit between the movable upright and the
     // fixed body mounts. A shared vertex uniform compresses each spring.
     b.rod(damper,[s*.671,.303,a*1.46],[s*.637,.699,a*1.46],.015,8)
     b.cord(spring,40,t=>[s*(.65-.011*t+.033*cos(9*PI*t)),.481+.202*t,a*1.46+.033*sin(9*PI*t)],.0045,5)
     for(const t of [0,1]){
       const x=s*(.65-.011*t),y=.481+.2*t
       b.rod(damper,[x,y-.007,a*1.46],[x,y+.007,a*1.46],.039,10)
     }
   }
   yield
 }
 for(const [a,c] of [[-2.43,-1.18],[1.73,2.43]]){
    const rows=Z.filter(z=>z>=a-.00001&&z<=c+.00001)
    yield* b.weave(paint,42,rows.length-1,(u,v,i,j)=>deck(rows[j],u*2-1))
 }
 yield
 for(const [a,c] of [[-1.18,-.363],[.67,1.73]])g.grid(glass,30,19,(u,v)=>roof(mix(a,c,v),2*u-1))
 yield
 // Flush laminated roof with a black ceramic perimeter. Split the rail
 // caps and central pane at the same stations to avoid coincident faces.
 const length=t=>mix(-.363,.67,t),span=t=>.857-.055*(1-smooth(0,.071,t))-.083*smooth(.884,1,t)
 if(cab){
    yield* b.weave(paint,32,24,(u,t)=>roof(length(t),u*2-1))
    for(const s of S)b.cord(seal,20,t=>roof(length(t),s*.933,.0006),.004,5)
 }else{
 yield* b.weave(solar,28,24,(u,t)=>roof(length(t),(u*2-1)*span(t)))
 for(const s of S){
    b.grid(paint,6,24,(u,t)=>roof(length(t),s*mix(span(t),1,u)))
    b.cord(seal,24,t=>roof(length(t),s*span(t),.001),.0048,6)
    b.cord(charcoal,24,t=>roof(length(t),s*(span(t)+.013),.0015),.0028,5)
 }
 yield
 // Low, swept radio housing at the trailing edge of the roof. Its crown
 // stays below the highest point of the glazed panel.
 const fin=(u,t,base)=>{
   const z=.423+.226*u,a=PI*t,edge=sin(PI*u)**.61
   const x=(base?.042:.038)*edge*cos(a)
   const h=base?.0045:.003+.053*edge*sin(a)**.72*(.36+u*u)
   return roof(z,x/railX(z),h)
 }
 b.grid(seal,18,2,(u,t)=>fin(u,t,true))
 b.grid(paint,18,8,(u,t)=>fin(u,t,false))
 }
 yield
 // The high stop lamp sits under a narrow dark frit. A copper heater
 // grid is fused into the rear pane and vanishes past its pixel width.
 b.grid(trim,34,3,(u,v)=>roof(.672+.081*v,1.925*(u-.5),.0032))
 b.grid(seal,34,3,(u,v)=>roof(1.726-.077*v,1.91*(u-.5),.0028))
 b.grid(trim,34,2,(u,v)=>roof(-1.177+.039*v,1.945*(u-.5),.0022))
 b.grid(seal,34,2,(u,v)=>roof(-.365-.037*v,1.945*(u-.5),.0037))

 for(const s of S){
    const point=(z,t,d=0)=>{const p=shell(z,t);return [s*(p.x+d),p.y,z]}
    const upper=z=>clamp(1-(.052+.103*smooth(.71,1.37,z))/max(.001,railY(z)-belt(z)))*(1-smooth(1.24,1.514,z))
    // Frameless side glazing drops behind the lower rubber wiper
    // before moving. The small forward quarter stays on the body.
    const gaps=[[-1.18,-.998,false,7],[-.998,-.363,true,22],
                [-.363,.349,true,22]]
    if(cab)gaps.push([.349,.67,128,11],[.67,1.037,128,12],[1.037,1.73,false,20])
    else gaps.push([.349,.67,false,11],[.67,1.73,false,28])
    for(const [a,c,leaf,density] of gaps){
      yield
      const zAt=(u,t)=>mix(a,c,u)-.025*t*(a===.349?1-u:c===.349?u:0)
        -.109*t*(a===1.037?1-u:c===1.037?u:0)
      g.mark(leaf===128?128:leaf?64:0)
      g.grid(sideGlass,density,6,(u,v)=>{
        const z=zAt(u,v)
        return point(z,v*upper(z))
      })
      g.mark(0)
      b.grid(paint,density,5,(u,v)=>{const z=mix(a,c,u);return point(z,mix(upper(z),1,v),.002)})
      b.cord(bright,density,u=>{const z=mix(a,c,u);return point(z,upper(z),.006)},.005,6)
    }
    const trims=[[-1.18,-1.013,0,5],[-1.013,.378,64,42]]
    if(cab)trims.push([.378,1.037,128,21],[1.037,1.73,0,20])
    else trims.push([.378,1.73,0,39])
    for(const [a,c,leaf,density] of trims){
      b.mark(leaf)
      b.cord(trim,density,u=>point(mix(a,c,u),0,.004),.012,7)
      b.cord(bright,density,u=>point(mix(a,c,u),.005,.014),.0042,6)
      if(leaf){
         b.grid(charcoal,24,2,(u,v)=>{
            const z=mix(a,c,u),q=point(z,0)
            return [mix(q[0],s*.831,v),q[1]-.008*v,mix(z,leaf===128?mix(.408,1.006,u):mix(-.987,.32,u),v)]
         })
      }
      b.mark(0)
    }
    b.cord(seal,8,t=>point(-.998,t*upper(-.998),.001),.007,5)
    b.mark(64)
    b.cord(charcoal,13,t=>point(.349-.025*t,t*upper(.349-.025*t),.001),.0046,5)
    b.mark(0)
    yield
    b.grid(trim,4,15,(u,v)=>point(.38+(u-.5)*.114-.025*v,v,.009))
    b.grid(seal,3,15,(u,v)=>point(.392+(u-.5)*.012-.025*v,v,.011))
    // Polished B post and the fixed triangular glass at the rear door.
    for(const s0 of S)b.cord(charcoal,13,t=>point(.38+.055*s0-.025*t,t*.888,.012),.0028,5)
    const aperture=t=>{
      const z=1.037-.109*t
      return [z,t*upper(z)]
    }
    if(cab){
      b.mark(128)
      b.cord(seal,15,t=>point(.349-.025*t,t*upper(.349-.025*t),.004),.005,6)
      b.cord(seal,18,t=>{const [z,v]=aperture(t);return point(z-.006,v,.004)},.0063,6)
      b.mark(0)
    }
    b.grid(trim,3,18,(u,t)=>{
      const [z,v]=aperture(t)
      return point(z+.039*(u-.5),v,.009)
    })
    b.cord(rim,18,t=>{const [z,v]=aperture(t);return point(z+.015,v,.011)},.0026,5)
    b.mark(64)
    b.grid(trim,13,3,(u,v)=>{const z=-.858+.186*u;return point(z,(.013+.267*sin(u*PI))*v,.006)})
    b.mark(0)
    yield
    for(const [a,c]of [[-1.18,-.363],[.67,1.73]]){
      b.grid(trim,4,25,(u,v)=>roof(mix(a,c,v),s*(1-.060*u),.003))
      b.cord(paint,25,u=>roof(mix(a,c,u),s*.998,.002),.012,7)
    }
    yield
 }
 for(const a of [-1.18,-.363,.67,1.73])b.cord(seal,32,u=>roof(a,u*2-1,.001),.008,6)
 b.block(black,0,.177,0,1.46,.093,4.39)
}

// Each bumper has one section. Hold the fixed eave and rocker values
// across its lens inserts, sensors and slats during staged assembly.
function fascia(a){
 const z=a*2.43,w=edgeX(z),top=beltH(z),bottom=hem(z),front=a<0
 const span=flankWidth(z,top),extent=width(z),middle=crown(z),lip=edgeY(z)
 return (u,v,d=0)=>{
   const t=abs(u),fraction=t*span/w
   const profile=fraction<=1?mix(middle,lip,fraction*fraction):mix(lip,top,1-sqrt(1-clamp((fraction-1)/(span/w-1))**2))
   // Follow the side at the sampled height, including the roll under
   // the bonnet. Re-space the upper two rows so the tangent stays
   // monotonic through the tight radii next to the lamp covers.
   if(front&&t>.75){
     const corner=11/12,crest=(.584-bottom)/(profile-bottom)
     v=mix(v,mix(sat(corner,1,v),sat(0,corner,v),crest),smooth(.75,.949,t))
   }
   const y=mix(bottom,profile,v),h=mix(bottom,top,sat(bottom,top,y))
   const x=u*(extent-valley(sat(.163,top,h))+rake(h))
   const fade=1-smooth(.817,1,t)
   const toe=(front?.057:.082)*(1.-smooth(.146,.462,v))
   const nose=.024*bell(v-.48,.219)*(1.-smooth(.215,.482,t))
   const duct=(front?.037:.022)*bell(t-.79,.164)*bell(v-.34,.204)
   const lamp=front?.038*smooth(.474,.656,v)*(1.-smooth(.895,1.,v)):
      .039*smooth(.524,.679,v)*(1.-smooth(.882,1.,v))
   const cut=(front?.012:.022)*bell(v-.496,.166)*smooth(.104,.438,t)
   const roll=(.007+.024*bell(t,.517))*sin(PI*v)
   return [x,y,z-a*.195*pow(abs(x/extent),4.963)+a*(d-(roll+toe+nose+duct+lamp+cut)*fade)]
 }
}
// All lettering uses original line geometry, including the small top
// line and the skyline on the enamel. No image or network dependency.
const glyph={
 0:'20 70 92 97 79 29 07 02 20',4:'70 06 96 / 70 79',5:'90 00 04 74 96 97 79 09',
 T:'00 90 / 50 59',U:'00 07 29 79 97 90',G:'91 70 20 02 07 29 79 97 94 54',
 '/':'90 09',
 H:'00 09 / 90 99 / 05 95',B:'00 09 79 97 96 74 04 / 00 70 92 74',D:'00 09 69 97 92 60 00',
 F:'09 00 90 / 04 74',M:'09 00 45 90 99',J:'90 97 79 29 07',Z:'00 90 09 99',
 A:'09 30 60 99 / 16 86',E:'90 00 09 99 / 04 74',V:'00 39 69 90',X:'00 99 / 09 90',
 N:'09 00 99 90',W:'00 29 54 79 90',Y:'00 45 90 / 45 49',K:'00 09 / 90 05 99',
 O:'20 70 92 97 79 29 07 02 20',R:'09 00 70 92 93 75 05 / 55 99',I:'50 59',
 S:'90 20 02 03 25 75 96 97 79 09',L:'00 09 99',C:'91 70 20 02 07 29 79 98',
 1:'03 40 49 / 09 99',2:'02 20 70 92 93 09 99',6:'81 60 30 03 07 29 79 97 96 74 24 05',7:'00 90 39'
}
const ink=[0x102348,.594,.134,0],blue=[0x5382a0,.521,.131,0],gold=[0xe59c25,.47,.179,0]
function inscription(b,st,text,x,y,z,width,height,thick,dir){
 const step=width/text.length
 for(let j=0;j<text.length;j++){
   const strokes=glyph[text[j]]
   if(!strokes)continue
   const xx=x+dir*step*(j-text.length*.5+.15)
   for(const list of strokes.split(' / ')){
     let prev
     for(let p of list.split(' ')){
       const next=[xx+dir*step*.7*p[0]/9,y+height*(.5-p[1]/9)]
       if(prev){
         const [x0,y0]=prev,[x1,y1]=next,dx=x1-x0,dy=y1-y0,f=.5*thick/hypot(dx,dy)
         b.grid(st,1,1,(u,v)=>[x0+dx*(u+(u*2-1)*f*.85)-dy*f*(2*v-1),
           y0+dy*(u+(u*2-1)*f*.85)+dx*f*(2*v-1),z])
       }
       prev=next
     }
   }
 }
}
function registration(b,a){
 const y=a<0?.402:.474
 // Both frames seat against a deep carrier recessed into the bumper.
 b.block(charcoal,0,y,a*2.368,.338,.184,.079)
 b.block(trim,0,y,a*2.411,.345,.187,.02)
 b.block(bright,0,y,a*2.422,.314,.157,.004)
 b.block(pearl,0,y,a*2.424,.305,.151,.002)
 b.block(blue,0,y-.063,a*2.4255,.303,.019,.001)
 b.block(gold,0,y-.052,a*2.426,.303,.002,.001)
 inscription(b,ink,'EVX 2716',0,y,a*2.4273,.267,.071,.0069,a)
 inscription(b,ink,'NEW YORK',0,y+.055,a*2.4273,.104,.015,.0019,a)
 inscription(b,pearl,'EXCELSIOR',0,y-.062,a*2.4273,.081,.009,.001,a)
 for(const s of S){
   for(const k of S)b.solid(trim,s*.091,y+k*.061,a*2.426,.004,.004,.002,7,4)
   for(let j=0;j<8;j++)b.block(blue,s*(.102+.005*j),y-.054,a*2.4263,.0045,.01+.017*abs(sin(j*4.41)),.0006)
 }
 b.solid(gold,0,y,a*2.427,.007,.012,.0019,7,5)
}
// The lamp strips, vanes and bumper lips share the underlying crown so
// the outer ends run around the quarters instead of stopping at a plane.
// A ruled optical carrier continues around the radiused bumper corner.
// The polished edge, backing, light guide and clear shell follow exactly
// the same rail. Normalised transverse coordinates in the roughness slot
// preserve a continuous, antialiased diffuser as it recedes in the chase.
function* signature(b,g,a,s){
 const front=a<0
 const path=front?
   [[0,.229,.566,2.387],[.141,.355,.574,2.388],[.288,.486,.588,2.376],
    [.421,.596,.605,2.347],[.521,.681,.616,2.307],[.594,.737,.622,2.281],
    [.664,.781,.626,2.242],[.741,.821,.633,2.194],[.883,.876,.655,2.112],[1,.907,.677,2.056]]:
   [[0,0,.714,2.379],[.203,.238,.715,2.381],[.389,.455,.721,2.383],
    [.523,.601,.736,2.360],[.635,.718,.747,2.319],[.702,.786,.749,2.292],
    [.768,.834,.748,2.259],[.839,.889,.744,2.194],[.927,.932,.745,2.11],[1,.943,.754,2.054]]
 const channel=i=>curve(path.map(p=>[p[0],p[i]]))
 const X=channel(1),Y=channel(2),Z=channel(3)
 const scatter=(t,d,h=0)=>{
   const angle=(PI/2)*(front?smooth(.395,1,t):smooth(.565,1,t))
   const lateral=d*(front?1:1.-.291*smooth(.75,.99,t))
   return [s*(X(t)+lateral*sin(angle)),Y(t)+h,a*(Z(t)+d*cos(angle))]
 }
 const fade=t=>(1.-.718*smooth(.818,1,t))*(front?.592+.408*smooth(0,.113,t):1.)
 const top=t=>(front?.023:.041+.008*smooth(.287,.607,t))*fade(t)
 const bottom=t=>front?(-.076+.046*smooth(.376,.755,t))*fade(t):
    (-.053-.026*smooth(.312,.614,t)+.027*smooth(.681,.978,t))*fade(t)
 const bed=(t,v,d)=>scatter(t,d,mix(bottom(t),top(t),v))
 const line=(style,fn,r,n=32)=>b.cord(style,n,fn,r,5)
 const rim=[0x313537,.247,.774,2],cast=front?[0x132025,.174,.429,2]:[0x320917,.165,.292,2]
 b.grid(trim,44,5,(t,v)=>bed(t,v,.0016))
 b.grid(cast,44,3,(t,v)=>bed(t,.071+.824*v,.004))
 line(seal,t=>bed(t,.025,.004),t=>.0038*fade(t),40)
 line(rim,t=>bed(t,.962,.004),t=>.0025*fade(t),40)
 for(const v of [0,1])b.grid(trim,42,1,(t,u)=>bed(t,v,mix(-.019,.005,u)))
 for(const t of front?[0,1]:[1])b.grid(trim,2,3,(u,v)=>bed(t,v,mix(-.017,.006,u)))
 g.grid(optic,42,5,(t,v)=>{
   const p=bed(t,v,.018+.011*sin(PI*v))
   p[4]=1+v
   return p
 })
 yield
 const ribbon=(style,n,lo,hi,y,width,depth)=>b.grid(style,n,2,(u,v)=>{
    const cap=style===white?.0065*(2*v-1)**2*(1-smooth(0,.026,u)):0
    const t=mix(lo,hi,u)+cap,p=scatter(t,depth,y(t)+(v-.5)*width(t))
    p[4]=1+v
    return p
 })
 if(front){
   // The rounded inner cap sweeps into one uninterrupted light guide.
   // Its dark reflector holds a single recessed projection slit.
   ribbon(white,50,.018,.998,()=>-.002,t=>.036*fade(t),.015)
   const y=t=>-.039+.009*smooth(.245,.492,t)
   const pupil=(u,v,d)=>{
     const t=.091+.412*u+.026*(v-.5)
     return scatter(t,d,y(t)+(v-.5)*.036*(.533+.467*sin(PI*u)))
   }
   b.grid(rim,19,2,(t,v)=>pupil(t,v,.006))
   b.grid(mica,19,3,(t,v)=>pupil(.019+.962*t,.089+.818*v,.008))
   b.grid(beam,22,2,(u,v)=>{
      const p=pupil(.066+.868*u,.183+.634*v,.009+.003*sin(PI*v));p[4]=1+v
      return p
   })
   line(lens,t=>pupil(.053+.894*t,.9,.01),.0017,20)
 }else{
   // The two guides meet on the centreline. Under a turn signal
   // the separate lower branch flashes, leaving the red line intact.
   ribbon(rearTurn,52,0,1,()=>0,t=>(.052+.014*smooth(.378,.724,t))*fade(t),.012)
   ribbon(amber,24,.464,.818,t=>bottom(t)*.722,t=>.024*fade(t),.012)
   ribbon(backup,14,.293,.438,t=>bottom(t)*.733,t=>.014*fade(t),.011)
 }
 yield
}
function* mask(b,g,a,point){
 const front=a<0
 const patch=(style,res,fn)=>b.grid(style,res,2,fn)
 const line=(style,fn,r,n=30,m=5)=>b.cord(style,n,fn,r,m)
 const across=(style,c,floor,ceil,d)=>{
   patch(style,52,(t,h)=>{const x=(t*2-1)*c;return point(x,mix(floor(abs(x)),ceil(abs(x)),h),d)})
 }
 const fair=(c,t)=>{const u=c*(t*2-1);return [u,abs(u)]}
 yield* b.weave(paint,76,24,(u,v)=>point(2*u-1,v))
 const toe=x=>.102+.028*smooth(.3,.726,x)+.144*smooth(.695,1,x)
 // A double return and a satin chamfer instead of a flush edge. Even
 // unlit the splitter reads against the shadow under the battery tray.
 across(trim,.994,()=>0,toe,.006)
 across(charcoal,.981,()=>.008,x=>toe(x)*.43,.011)
 line(brass,t=>{const [x,w]=fair(.98,t);return point(x,toe(w)*.456,.016)},.0037,58)
 b.grid(black,48,2,(t,v)=>{
   const [x,w]=fair(.993,t),p=point(x,.004,.011)
   return [p[0]*(1+.065*v),p[1]+.006*v,p[2]-a*.109*v]
 })
 yield
 if(front){
   // Center air shutter and its rolled recess. The tapered chines feed
   // into separate turning ducts outboard of the cooling aperture.
   const upper=x=>.366-.159*smooth(.387,.692,x)
   const mouth=(u,v,d)=>{
     const x=(2*u-1)*(.68-.033*v),w=abs(x)
     return point(x,mix(toe(w)-.023,upper(w),v),d)
   }
   b.grid(outline,52,4,(u,v)=>mouth(u,v,.019))
   b.grid(gap,52,4,(u,v)=>mouth(.019+.962*u,.083+.838*v,.023))
   line(trim,t=>mouth(t,.963,.026),.0078,45)
   yield
   for(let j=-16;j<=16;j++){
      const u=.5+.029*j
      line(vent,t=>mouth(u+(u-.5)*.017*t,.122+.761*t,.0255),.0026,2,4)
   }
   for(const level of [.242,.439,.641,.827]){
     patch(charcoal,31,(t,v)=>mouth(.023+.954*t,level+.034*v,.03+.005*v))
   }
   line(rim,t=>mouth(.021+.958*t,.121,.034),.0042,38)
   yield
   // Recessed radar and its camera. This occupies the nose's centreline
   // above the number plate, between the two inner optical modules.
   b.solid(trim,0,.542,-2.374,.059,.022,.018,16,5)
   b.solid(mica,0,.543,-2.39,.036,.016,.007,14,5)
   b.solid(lens,-.008,.544,-2.396,.009,.009,.003,9,5)
 }else{
   const top=x=>.278-.106*smooth(.494,.834,x)
   across(trim,.866,()=>.054,x=>top(x)+.076,.012)
   across(gap,.779,()=>.021,top,.015)
   line(charcoal,t=>{const [x,w]=fair(.814,t);return point(x,top(w)+.04,.02)},.012,44,6)
   yield
   // The seven undertray strakes are actual folded fins with a rounded
   // leading edge. They taper up into the charcoal valance.
   for(const j of [-3,-2,-1,0,1,2,3]){
     const x=j*.165,p=(t,v,s)=>point(x*(1.077-.077*t)+.007*s,.012+t*.234,.018+v*(1-t*t)*.051)
     for(const s of S)patch(charcoal,6,(t,v)=>p(t,v,s))
     patch(vent,6,(t,v)=>p(t,1,v*2-1))
   }
   yield
   // A shallow undercut hides the tailgate release beneath the guide.
   line(charcoal,t=>point(t*.568-.284,.626,.021),.009)
   const p=point(0,.607,.029)
   b.solid(black,...p,.021,.013,.012,10,5)
   b.solid(mirror,p[0],p[1],p[2]+.009,.008,.008,.002,8,4)
 }
 yield
 for(const s of S){
   const p=(u,v,d)=>point(u*s,v,d)
   yield* signature(b,g,a,s)
   if(front){
     const inlet=(u,v,d)=>p(.657+.253*u+v*(.049+.026*u),.116+.092*u+v*(.229+.191*u),d)
     b.grid(outline,20,4,(u,v)=>inlet(u,v,.009))
     b.grid(gap,20,4,(u,v)=>inlet(u*.844+.083,v*.873+.06,.012))
     line(trim,u=>inlet(.991,.019+.962*u,.014),.009,12)
     line(bright,u=>inlet(.042,.069+u*.867,.015),.0037,12)
     for(const j of [.221,.458,.696]){
       patch(rim,12,(t,v)=>inlet(t*.883+.052,j-.105*t+.042*v,.017+.009*v))
       line(charcoal,t=>inlet(t*.883+.052,j-.105*t,.017),.0051,12,6)
     }
   }else{
     line(trim,t=>p(.612+.302*t,.307+.092*t,.012),.014,14,7)
     line(ruby,t=>p(.645+.239*t,.314+.081*t,.022),.006,14,6)
     line(gap,t=>p(.77+.06*t,.453+.131*t,.009),.0022,11)
   }
   yield
 }
 b.carrier(()=>registration(b,a))
 yield
}
function wingMirror(b,s){
  // Clamp the stalk to the shoulder, entirely outboard of the glass.
  // Follow the compound curve along the gasket rather than planting
  // the circular end of the shaft at the inside edge of the door card.
  const start=[s*.89,.841,-.73],hinge=[s*.958,.965,-.722]
  b.grid(trim,18,4,(u,v)=>{
    const a=TAU*u,r=1.-.53*v*v,z=-.73+.069*r*sin(a)
    const p=shoulder(z,.57+.348*r*cos(a),-.008+v*.039)
    p[0]=s*(p[0]+.011*v);return p
  })
  b.rod(trim,start,hinge,.0315,12)
  b.rod(rim,[s*.91,.884,-.702],[s*.949,.956,-.698],.0075,7)
  const p=(t,v,d=0)=>{
    const a=TAU*t,u=Math.sign(cos(a))*pow(abs(cos(a)),.74),h=Math.sign(sin(a))*pow(abs(sin(a)),.83)
    const q=u*v
    return [s*(1.006+.121*q),1.004+.054*h*v-.009*q,-.679+.035*q-.011*q*q+d]
  }
  // The glass and bezel meet on opposite edges of one return. Keep
  // the shell behind them at the shallow viewing angle from the seat.
  const cup=(u,t)=>{
     const a=.5*PI*t
     const ret=p(u,cos(a),-.116*sin(a))
     ret[0]-=s*.011*sin(a);ret[1]+=.007*sin(a)
     return ret
  }
  b.grid(trim,32,3,(u,v)=>p(u,.899+.131*v))
  b.grid(mirror,32,6,(u,v)=>p(u,.919*v,.003+.009*(1-v*v)))
  b.grid(paint,18,8,(u,v)=>cup(u*.5,v))
  b.grid(trim,18,8,(u,v)=>cup(u*.5+.5,v))
  b.cord(charcoal,32,u=>p(u,1.016,.002),.0045,6,true)
  b.cord(bright,32,u=>p(u,.887,.0055),.0019,5,true)
  b.cord(wingTurn,18,u=>{
    const d=cup(.007,.065+u*.925)
    d[1]+=.001;d[0]+=s*.001;d[2]-=.002*u
    return d
  },t=>.0033+.0012*sin(t*PI),6)
}
function* bodyKit(b,g,cab=false,sweep=false){
 const ends=S.map(fascia)
 if(!cab)for(let i=0;i<ends.length;i++)yield* mask(b,g,S[i],ends[i])
 for(let s of S){
   yield
   const p=(z,v,d)=>signed(side(z,v,d*(1-.89*smooth(.71,1.03,abs(z)))),s)
   // Coated rub strips and full-width lower sill with a painted edge.
   b.grid(charcoal,35,4,(t,v)=>p(mix(-1.038,1.038,t),v*.093,.013+.018*(1-v)))
   b.cord(charcoal,24,t=>p(mix(-1.026,1.026,t),.017,.018),t=>.019*(1-.82*abs(2*t-1)**4),8)
   b.cord(cab?charcoal:brass,36,t=>p(mix(-1.019,1.019,t),.075+.028*smooth(.741,1,t),.02),.005,6)
   b.grid(paint,36,3,(t,v)=>p(mix(-1.019,1.019,t),.079+v*.036+(cab?0:.197*smooth(.722,.997,t)),.009*sin(PI*v)+.002))
   yield
   if(!cab)for(const z of [.166,.888]){
     const handle=(u,v,d)=>{
       const q=2*u-1,t=2*v-1
       return p(z+.087*q,.823+.024*t*sqrt(max(0,1-abs(q)**8)),d)
     }
     // Recessed dark cup, a flush body-colour paddle and a satin lower edge.
     const front=z<.3
     if(front)b.mark(64)
     b.grid(gap,20,3,(u,v)=>handle(u,v,.004))
     if(front)b.mark(96)
     b.grid(paint,18,4,(u,v)=>handle(.046+.908*u,.233+.706*v,.006+.0034*sin(PI*v)))
     if(front){
       // A quiet finger recess with a solid hinged lever. Its lower
       // return and brushed edge rotate with the hand target.
       b.grid(trim,14,2,(u,v)=>handle(.059+.877*u,.174+.701*v,-.004))
       for(const t of [.206,.869])b.grid(charcoal,14,1,(u,v)=>handle(.059+.877*u,t,-.004+.011*v))
       b.grid(rim,6,3,(u,v)=>handle(.933,.204+.668*u,-.004+.011*v))
     }
     b.cord(bright,18,t=>handle(.056+.883*t,.244,.0104),.0028,5)
     b.cord(trim,5,t=>handle(.799,.274+.591*t,.0107),.0016,4)
     const [cx,cy,cz]=handle(.893,.508,.0105)
     b.solid(lens,cx,cy,cz,.002,.0028,.0038,6,4)
     b.mark(0)
   }
   yield
   b.mark(64)
   wingMirror(b,s)
   yield
   // The stone guard tapers behind the front wheel. A narrow satin
   // reveal bridges the descending flank crease into the sill ledge.
   const ledge=(u,v,d)=>{
     const z=-.998+.483*u+.041*v
     const y=.274+.012*u+.058*v*(1.-.84*u)
     return signed(flank(z,y,d),s)
   }
   if(!cab){
   b.grid(outline,17,3,(u,v)=>ledge(u,v,.006))
   b.grid(charcoal,16,2,(u,v)=>ledge(.041+.885*u,.107+.664*v,.009))
   b.cord(rim,16,t=>ledge(t,.874,.011),.0031,5)
   }
   yield
   b.mark(0)
   // Door highlight break and front clamshell shutline.
   b.cord(gap,36,t=>signed(deck(mix(-2.395,-1.186,t),.771+.117*t,.0019),s),.003,5)
   if(cab)b.cord(gap,31,t=>signed(deck(mix(1.731,2.43,t),.976-.172*t,.002),s),.0024,5)
   else b.cord(gap,31,t=>signed(shoulder(mix(1.739,2.399,t),.426+.122*t,.002),s),.0024,5)
   const seals=[[-1.139,-1.013,0,3],[-1.013,.378,64,14]]
   if(cab)seals.push([.378,1.037,128,7],[1.037,1.613,0,6])
   else seals.push([.378,1.613,0,12])
   for(const [a,c,d,n] of seals){
     b.mark(d)
     b.cord(seal,n,t=>signed(shoulder(mix(a,c,t),.085,.002),s),.0047)
   }
   b.mark(0)
 }
 // The fallback mesh has parked blades. The weather rig supplies the
 // complete mechanism on cars with moving blades.
 if(!sweep)for(const s of S){
    b.cord(trim,21,u=>roof(-1.144+.025*u,(s<0?-.936:-.015)+.814*u,.0135),.007,5)
    b.rod(trim,roof(-1.145,s*.492,.013),roof(-1.17,s*.819,.013),.006)
 }
 if(!cab){
 // A low deck spoiler sits on a recessed gasket. Roll its trailing
 // edge into the deck corners, leaving the centre as a shallow lip.
 const tail=(t,v)=>{
   const u=1.853*t-.926,span=1-abs(u)**6
   const z=mix(2.185,2.372,v)-.052*abs(u)**4
   const y=(.025*smooth(.122,1,v)+.0034)*span
   return deck(z,u,y)
 }
 b.grid(paint,38,6,tail)
 b.grid(charcoal,38,2,(u,v)=>{
   const [x,y,z]=tail(u,1),w=abs(u*2-1)
   return [x,y-v*.025*max(.39,1-w**6),z-.008*v]
 })
 b.cord(paint,38,t=>tail(t,1),t=>.0058-.003*abs(t*2-1)**6,6)
 b.cord(seal,38,t=>tail(t,0),.0028,5)
 }
 b.cord(stop,18,t=>roof(.727,t*.574-.287,.0075),.0068,6)
 yield
 for(const s of S){
   if(cab)break
   // Fine parking sensors wrap the painted shoulders on both bumpers.
   for(const end of ends)for(const x of [.429,.867]){
     const point=(t,d)=>end(s*x+.014*cos(TAU*t),.475+.019*sin(TAU*t),d)
     b.cord(gap,12,t=>point(t,.0031),.00165,4,true)
   }
 }
 yield
 // AC / DC charging flap on the driver-side rear quarter panel.
 const hatch=t=>{
   const a=TAU*t,soft=x=>Math.sign(x)*abs(x)**.421
   const z=2.002+.098*soft(cos(a)),y=.568+.079*soft(sin(a))-.036*(z-2.002)
   return signed(flank(z,y,.0017),-1)
 }
 b.cord(gap,40,hatch,.0027,5,true)
 b.cord(brass,6,t=>signed(flank(2.058,.542+t*.026,.0035),-1),.0025,5)
}
function* wheelwork(w,c){
 // Revolve the tyre and alloy profiles around local X. The disc turns
 // with the wheel. The ventilated caliper follows steering alone.
 const hoop=(style,profile,n=64)=>w.grid(style,n,profile.length-1,(u,v,i,j)=>{
   const [x,r,f]=profile[j];return [x,r*cos(u*TAU),r*sin(u*TAU),f]
 })
 const polar=(a,r,x)=>[x,r*cos(a),r*sin(a)]
 const machined=[0xa1a6ac,.348,.728,11],cast=[0x51545a,.295,.83,2]
 hoop(rubber,[[-.104,.251,.39],[-.119,.277,.81],[-.1225,.307],[-.119,.325],[-.107,.344],[-.091,.352],[-.062,.354],[.062,.354],[.091,.352],[.106,.344],[.118,.326],[.1225,.31],[.121,.288],[.116,.269],[.098,.252,.77]])
 yield
 hoop(rim,[[-.106,.233],[-.106,.257],[.098,.26],[.111,.257],[.119,.25],[.114,.242],[.097,.237],[-.106,.233]])
 hoop(bright,[[.104,.257],[.119,.254],[.12,.249],[.115,.245]])
 hoop(trim,[[.076,.235],[.08,.24],[.108,.243]])
 hoop(vent,[[.035,.067],[.035,.197],[.066,.2],[.066,.079]])
 hoop(machined,[[.066,.092],[.067,.197]])
 hoop(charcoal,[[.057,.069],[.074,.073],[.076,.093],[.066,.099]])
 yield
 // Offset patterns of drilled rotor vents and a split fixed caliper.
 for(let i=0;i<18;i++)for(const r of [.146,.17,.186]){
    const angle=i*TAU/18+.512-r*3
    const [x,y,z]=polar(angle,r,.0674)
    w.grid(seal,6,1,(t,h)=>[x,y+.0036*h*cos(t*TAU),z+.0036*h*sin(t*TAU)])
 }
 // The fixed caliper is split around two bridge pins. The centre
 // recess, rounded outer corners and separate spring clips are visible
 // through the forged spokes as they move.
 const pin=(u,v,t)=>{
   const lip=(1-smooth(0,.134,u))+smooth(.866,1,u)
   const r=mix(.122+.019*lip,.223-.011*lip,v)
   const angle=PI/2+(u-.5)*(1.108-.041*(1-v)**2)
   return polar(angle,r,mix(.024,.078,t)+t*.005*sin(PI*v)*sin(PI*u))
 }
 c.grid(brake,16,5,(u,v)=>pin(u,v,1))
 // Keep the swept iron disc clear under the outside pad. The bridge
 // wraps around its rim and carries the inboard pad behind it.
 c.grid(brake,16,2,(u,v)=>pin(u,0,.885+.115*v))
 c.grid(brake,16,2,(u,v)=>pin(u,1,v))
 c.grid(brake,12,2,(u,v)=>pin(u,v,0))
 for(const e of [0,1]){
    c.grid(brake,4,2,(u,v)=>pin(e,u,.879+.121*v))
    c.grid(brake,4,2,(u,v)=>pin(e,u,.117*v))
    c.grid(brake,1,2,(u,v)=>pin(e,.964+.036*u,.117+.762*v))
 }
 c.grid([0x821713,.412,.312,0],12,2,(u,v)=>pin(.091+.818*u,.74+.096*v,1.036))
 c.cord(trim,10,t=>pin(.066+t*.862,.924,1.024),.0037,5)
 for(const j of [.208,.792]){
   c.grid(trim,3,2,(u,v)=>pin(j+.053*(u-.5),.341+.398*v,1.043))
   c.rod(cast,pin(j,.142,1.033),pin(j,.705,1.084),.0039,6)
   for(const pos of [.138,.72]){
     const [x,y,z]=pin(j,pos,1.061)
     c.grid(lens,7,2,(u,v)=>[x+(.002*v),y+.0066*v*cos(u*TAU),z+.0066*v*sin(u*TAU)])
   }
 }
 c.cord(bright,9,t=>pin(.307+.386*t,.106+.049*sin(PI*t),1.07),.002,4)
 for(let j=0;j<3;j++)c.rod(pearl,pin(.366+.09*j,.297,1.097),pin(.432+.09*j,.656,1.09),.0026,5)
 yield
 // Lower wishbones follow the unsprung upright.
 c.rod(charcoal,[-.211,-.114,-.084],[-.059,-.068,0],.012,6)
 c.rod(charcoal,[-.211,-.114,.084],[-.059,-.068,0],.012,6)
 yield
 // Forged split spokes lean into the direction of rotation. A hollow
 // central web connects the satin backs to the hub. Each outward face
 // is milled through a swept diamond chamfer and a separate narrow bevel.
 const milled=[0xbec5c9,.249,.849,2],shadow=[0x1f2429,.353,.782,2]
 for(let j=0;j<5;j++){
   const a=j*TAU/5
   const spoke=(u,t,h,s)=>{
     const radius=.044+.2045*u,w=.297-.254*u+.119*u*u
     const angle=a+s*(.135+.278*u**1.412+w*(t-.5))+.168*u+.046*sin(PI*u)
     const outward=.094+.017*smooth(.058,.931,u)+.002*sin(PI*u)+h
     return polar(angle,radius,outward)
   }
   for(const s of S){
     const path=(u,v,h)=>spoke(u,v,h,s)
     w.grid(cast,12,4,(u,v)=>path(u,v,.001+sin(PI*v)*.0045))
     for(const edge of [0,1]){
       w.grid(shadow,12,2,(u,v)=>path(u,edge,.001-v*(.012+.003*u)))
       w.grid(lens,12,1,(u,v)=>path(u,edge+(1-edge*2)*v*.088,.001+v*.0021))
     }
     // Vary the face width along each spoke while keeping its gauge
     // constant so the polished strip stays stable at cruising speed.
     const face=(u,v,h)=>path(u,.117+v*(.552+.129*u),h)
     w.grid(milled,12,3,(u,v)=>face(u,v,.0062+.0026*v))
     w.grid(bright,12,1,(u,v)=>face(u,1+.061*v,.0088-.0044*v))
     w.grid(shadow,12,1,(u,v)=>face(u,0,.0031+v*.0031))
     w.grid(shadow,8,2,(u,v)=>path(u,.801+.132*v,.0026+sin(v*PI)*.0018))
   }
   const web=(u,v,h)=>{
     const branch=.131+.276*u**1.332
     const r=.053+.184*u
     return polar(a+(v*2-1)*branch+.162*u+.048*sin(PI*u),r,.091+.0115*u+h)
   }
   w.grid(shadow,7,4,(u,v)=>web(u*.363,v,.0009))
   for(const side of S){
     w.grid(trim,9,3,(u,v)=>web(.244+.756*u,.5+side*(.483-.219*u-.166*v),.0021*sin(PI*v)))
     w.cord(charcoal,8,t=>web(.255+.728*t,.5+side*(.434-.229*t),.0035),.0021,4)
   }
   // Recessed bolt heads, cap and anti-theft sockets.
   const [x,y,z]=polar(a+PI*.2,.045,.10)
   w.solid(trim,x,y,z,.011,.011,.011,8,4)
   w.solid(lens,x+.008,y,z,.008,.007,.007,6,4)
   w.solid(seal,x+.014,y,z,.002,.0036,.0036,6,3)
   yield
 }
 hoop(charcoal,[[.068,.001],[.094,.069],[.105,.054],[.104,.016],[.103,0]],32)
 hoop(bright,[[.106,.031],[.112,.032],[.113,.028]],32)
 hoop(trim,[[.111,.029],[.116,.021],[.117,0]],32)
 hoop(brass,[[.116,.013],[.117,.015]],32)
 for(const r of [.282,.31,.319])hoop(seal,[[.1221,r],[.1225,r+.0017]])
 // Moulded sidewall size, load rating, traction marks and valve cap.
 // Rotate the mould on the opposite side to keep lettering legible.
 const stamp=[0x424448,.741,.024,3],relief=[0x343638,.715,.022,3]
 const rubberFace=r=>r<.288?mix(.116,.121,sat(.269,.288,r)):
       r<.31?mix(.121,.1225,sat(.288,.31,r)):mix(.1225,.118,sat(.31,.326,r))
 const sideLetter=(name,a,length,h)=>{
   const ring={grid(style,n,m,fn){
     w.grid(style,n,m,(u,v)=>{
       const [t,r]=fn(u,v)
       return polar(a-t/.296,r,min(.12246,rubberFace(r)+.00073))
     })
   }}
   inscription(ring,stamp,name,0,.296,0,length,h,.00226,1)
 }
 sideLetter('245/40 R20',0,.245,.0177)
 sideLetter('TOURING',PI,.202,.0196)
 sideLetter('XL',.677,.047,.014)
 for(const n of [-1,1]){
   const a=n*1.529
   for(let j=0;j<18;j++){
     const q=a+(j-8.5)*.022
     w.grid(relief,1,1,(u,v)=>{
       const r=.286+.0195*v
       return polar(q+.009*u+.019*v,r,min(.12249,rubberFace(r)+.00056))
     })
   }
 }
 const valve=polar(.814,.221,.114)
 w.rod(seal,polar(.814,.248,.109),valve,.0052,6)
 w.solid(lens,...valve,.0054,.0054,.0054,6,4)
 yield
 // Shoulder lugs fall away with the sidewall. The fine sipes and
 // sidewall mould code use the rotating local frame in the finish.
 const tread=[0x111518,.764,.009,3]
 for(let i=0;i<56;i++){
   const a=TAU*i/56
   for(let s of S)w.grid(tread,4,1,(t,v)=>polar(a+t*.058+v*.014,.3444+.0084*(1-t),s*(.087+t*.018)))
 }
}

// Six impulses belong to the controller. Evaluate the same continuous
// displacement on sheet metal, seams, plates, sensors and both lens shells.
// Small vertex-space tangent probes keep reflections attached to the fold.
// A single optical driver supplies the complete wrap-around guide.
// A failure follows the force at its corner, independent of any local
// distance falloff applied to the dent in the surrounding bodywork.
const fadeStart=.267,fadeEnd=.584
const lampCurrent=force=>1-smooth(fadeStart,fadeEnd,force)
const impactVertex=`
 uniform vec3 gtPort,gtStarboard;
 uniform vec4 gtDoor;
 uniform vec2 gtPivot;
 uniform vec2 gtPull;
 uniform vec3 gtGroundNormal;
 uniform float gtImpact;
 varying float gtWear;
 vec4 gtFold(vec3 p,bool plate){
   vec3 amt=mix(gtPort,gtStarboard,smoothstep(-.381,.381,p.x));
   float z=abs(p.z),x=abs(p.x),y=p.y;
   vec4 result=vec4(0.);
   if(plate){
     // Keep the carrier and its embossed characters on a single plane.
     float a=p.z<0.?gtPort.x:gtPort.z,b=p.z<0.?gtStarboard.x:gtStarboard.z;
     float force=mix(a,b,.5+1.73*p.x);
     result=vec4(.011*(b-a),-.034*force,-sign(p.z)*.197*force,0.);
   }else if(z>1.69){
     // The crash beams retreat into their mounts. Each headlamp and
     // its surrounding bumper corner turn as a broad unit. A common
     // displacement for metal, cover and guide keeps the optics seated.
     bool front=p.z<0.;
     float end=front?amt.x:amt.z;
     float pressure=smoothstep(1.705,2.108-.098*smoothstep(.48,.907,x),z);
     float crush=pressure*end;
     float lower=.82+.18*smoothstep(.148,.477,y);
     float yaw=front?.117:.079;
     float lever=yaw*max(-.133,z-2.194)*smoothstep(.016,front?.216:.692,x);
     float shift=(front?.231:.213)-yaw*max(0.,x-.164);
     // The unsupported sheet above the lamp buckles at the pressed
     // rails, with one diagonal ridge and one following trough. A
     // stronger corner changes its angle without disturbing the cabin.
     float lid=front?smoothstep(.674,.749,y):smoothstep(.806,.883,y);
     float ramp=smoothstep(1.744,1.938,z)*(1.-smoothstep(2.256,2.416,z));
     float strain=end*lid*ramp;
     float diagonal=front?gtStarboard.x-gtPort.x:gtStarboard.z-gtPort.z;
     float crease=z-(1.989+.097*p.x+.108*x*x+.084*p.x*diagonal);
     float rib=x-(.438+.24*(z-2.041));
     float ridge=1.-smoothstep(.006,.136,abs(crease));
     float trough=1.-smoothstep(.005,.093,abs(crease-.137));
     float rail=1.-smoothstep(.004,.105,abs(rib));
     result.x=-sign(p.x)*crush*lever*lower-.011*p.x*strain*ridge;
     result.y=-crush*lower*(.045-.03*x)+strain*(.058+.054*ridge-.027*trough+.039*rail);
     // Leave the swept wheel envelope intact even at full lock.
     // The energy absorber shortens against the arch reinforcement.
     float room=.822*max(0.,z-1.839);
     float axial=mix(pressure*shift,min(pressure*shift,room),smoothstep(.39,.548,x));
     result.z=-sign(p.z)*(end*lower*axial-strain*.017*ridge);
     result.w=end*max(pressure,.86*ramp);
   }else{
     float side=amt.y*smoothstep(.815,.867,x)*(1.-smoothstep(.73,1.041,z));
     float crease=y-.511+.113*p.z;
     float band=smoothstep(.193,.461,y)*(1.-smoothstep(.676,.824,y));
     float ripple=sin(8.5*p.z+14.1*p.y+2.6*sin(4.*p.z-p.y));
     float groove=1.-smoothstep(.014,.081,abs(crease+.042*ripple));
     float bruise=side*band;
     // Stay outside the side-impact bar. The crease crosses the door
     // shutline, dying before either wheel opening or the weatherstrip.
     float depth=min(max(0.,x-.856),.031+.013*ripple+.017*groove);
     result=vec4(bruise*vec3(-sign(p.x)*depth,.005*ripple-.008,.003*ripple),bruise);
   }
   return result;
 }
`
const impactNormal=`
 #include <beginnormal_vertex>
 vec3 gtOffset=vec3(0.);
 gtWear=0.;
 if(gtImpact>.0001&&(abs(position.z)>1.69||(abs(position.x)>.815&&position.y<.832))){
    bool plate=coatData.z>31.5&&coatData.z<63.5;
    vec4 impact=gtFold(position,plate);
    gtOffset=impact.xyz;gtWear=impact.w;
    float style=coatData.z;
    if((style>3.5&&style<7.5)||abs(style-8.58)<.12||(style>12.5&&style<14.5)){
       vec3 hit=position.x<0.?gtPort:gtStarboard;
       gtWear=position.z<0.?hit.x:hit.z;
    }
    if(impact.w>.0002||plate){
      vec3 ortho=abs(objectNormal.y)<.816?vec3(0.,1.,0.):vec3(1.,0.,0.);
      vec3 a=normalize(cross(ortho,objectNormal))*.002;
      vec3 b=cross(objectNormal,a);
      a+=gtFold(position+a,plate).xyz-gtOffset;
      b+=gtFold(position+b,plate).xyz-gtOffset;
      vec3 n=cross(a,b);
      if(dot(n,n)>1.e-15)objectNormal=normalize(n);
    }
 }
 // Static and moving strips never share an index at a hinge or sill.
 // The shared coatData channel marks both sides and the grip. This
 // avoids rebuilding surface buffers or rebatching a closed vehicle.
 float gtCode=coatData.z;
 bool gtRearLeaf=gtCode>127.5;
 if(gtRearLeaf)gtCode-=64.;
 bool gtLeaf=gtCode>63.5,gtHandle=gtCode>95.5;
 if(gtLeaf)gtCode-=gtHandle?96.:64.;
 if(gtLeaf&&position.x*gtDoor.x>0.&&gtRearLeaf==(gtPivot.x>0.)){
    vec3 moved=position+gtOffset;
    if(gtHandle){
      mat2 pull=mat2(gtPull.x,-gtPull.y,gtPull.y,gtPull.x);
      vec2 pin=vec2(gtDoor.x*(gtRearLeaf?${rearPullX}:${handlePivotX}),gtPivot.y);
      moved.xz=pin+pull*(moved.xz-pin);
      objectNormal.xz=pull*objectNormal.xz;
    }
    vec2 pivot=vec2(gtDoor.x*${hingeX},gtPivot.x);
    mat2 swing=mat2(gtDoor.y,-gtDoor.z,gtDoor.z,gtDoor.y);
    moved.xz=pivot+swing*(moved.xz-pivot);
    objectNormal.xz=swing*objectNormal.xz;
    if(gtCode>8.1&&gtCode<8.4)moved.y-=gtDoor.w;
    gtOffset=moved-position;
 }
 // Both tyres flatten over the same short contact patch.
 // Work in the wheel's current orientation, including spin and camber.
 // The hub and rolling radius stay on the physics datum.
 if(gtCode>2.5&&gtCode<3.5){
    vec3 upAxis=gtGroundNormal*mat3(modelMatrix);
    float gap=dot(upAxis,position)+.354*gtGroundNormal.y;
    if(gap<.109){
      float fade=1.-smoothstep(.019,.082,gap);
      float belt=smoothstep(.291,.338,length(position.yz));
      float shoulder=smoothstep(.047,.096,abs(position.x));
      float deflect=.0078*fade*belt;
      gtOffset+=upAxis*max(-gap-.0004,-deflect);
      float room=max(0.,.1225-abs(position.x));
      gtOffset.x+=sign(position.x)*min(room,.0039*shoulder*fade*belt);
      float compression=(1.-smoothstep(.004,.019,gap))*belt;
      objectNormal=normalize(mix(objectNormal,-upAxis,.426*compression));
    }
 }
`

function material(k,state,signal,supports,rear,impact,windowGlass=false){
 const {T}=k
 const Finish=windowGlass?T.MeshStandardMaterial:T.MeshPhysicalMaterial
 const m=new Finish({vertexColors:true,side:T.DoubleSide,roughness:.26,metalness:.26,
     transparent:windowGlass,depthWrite:!windowGlass,opacity:windowGlass?.31:1})
 if(!windowGlass){m.clearcoat=.89;m.clearcoatRoughness=.153}
 m.name=windowGlass?'GT · laminated glazing':'GT · midnight enamel and machined metal'
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>windowGlass?'grand-tourer-glass-18':'grand-tourer-enamel-18'
 m.onBeforeCompile=q=>{
    Object.assign(q.uniforms,impact)
    q.uniforms.gtLamp=state;q.uniforms.gtSignal=signal;q.uniforms.gtSupports=supports
    q.uniforms.gtRear=rear.texture;q.uniforms.gtRearReady=rear.active
    q.uniforms.gtDatum={value:k.sohoGrade??0}
    q.vertexShader=impactVertex+'uniform vec4 gtSupports;attribute vec3 coatData;varying vec3 gtSurface,gtLocal;varying float gtCenter;\n'+q.vertexShader.replace('#include <beginnormal_vertex>',impactNormal).replace('#include <begin_vertex>',
       `#include <begin_vertex>
       transformed+=gtOffset;
       gtSurface=vec3(coatData.xy,gtCode);gtLocal=position;gtCenter=modelMatrix[3].y;
       if(gtCode>31.5)gtSurface.z-=32.;
       else if(gtCode>15.5){
         vec2 axle=position.z<0.?gtSupports.xy:gtSupports.zw;
         float lift=position.x<0.?axle.x:axle.y;
         transformed.y+=lift*(1.-smoothstep(.469,.695,position.y));
       }`)
    q.fragmentShader='varying float gtWear;uniform sampler2D gtRear;uniform float gtRearReady;uniform float gtDatum,gtTaxi,gtNight;uniform vec4 gtLamp;uniform vec3 gtSignal;varying vec3 gtSurface,gtLocal;varying float gtCenter;\n'+q.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
         bool gtCab=gtTaxi>.5&&abs(gtSurface.z-1.)<.5;
         if(gtCab){
            diffuseColor.rgb=vec3(.926,.309,.0016)*clamp(diffuseColor.g*11.02,.224,1.12);
         }else if(gtTaxi>.5&&gtSurface.z<.5&&gtSurface.y>.34&&diffuseColor.r>.52){
            diffuseColor.rgb=vec3(.098,.101,.103);
         }`)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=gtSurface.x<.998?gtSurface.x:abs(gtSurface.z-8.58)<.12?.105:.192;')
       .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=gtCab?.103:gtSurface.y;')
       .replace('#include <lights_physical_fragment>',`
         #include <lights_physical_fragment>
         #ifdef USE_CLEARCOAT
          material.clearcoat*=(abs(gtSurface.z-1.)<.5||abs(gtSurface.z-12.)<.5)?1.-smoothstep(.221,.292,roughnessFactor):0.;
         #endif`)
       .replace('#include <opaque_fragment>',`
         vec3 gtEye=normalize(vViewPosition);
         vec3 gtRay=(vec4(reflect(-gtEye,normal),0.)*viewMatrix).xyz;
         #ifdef VEHICLE_GLOSS
           gtRaySpread=min(.29,.81*length(fwidth(gtRay)));
         #endif
         float gtEdge=pow(1.-clamp(dot(normal,gtEye),0.,1.),4.);
         float gtKind=gtSurface.z;
         float gtFlash=gtLocal.x<0.?gtSignal.x:gtSignal.y;
         vec3 gtAmber=vec3(1.93,.451,.002)*gtFlash;
         float gtRun=gtSignal.z;
         // A milled rectangular light guide beneath the lens. Its
         // Fresnel rim stays dark around a continuous luminous core.
         float strip=2.*abs(gtSurface.x-1.5);
         float gtPixel=min(.47,max(.062,fwidth(gtSurface.x)*2.));
         float penumbra=1.-smoothstep(.018,1.,strip);
         float gtBand=1.-smoothstep(.52-gtPixel*.59,.52+gtPixel*.59,strip);
         float lightGuide=.731*gtBand+.269*penumbra;
         float gtSkyAmount=smoothstep(-.142,.272,gtRay.y);
         vec3 gtAir=mix(vec3(.064,.072,.079),vec3(.69,.845,1.051),gtSkyAmount)*mix(vec3(1.),vec3(.019,.028,.054),gtNight);
         vec3 gtSite=cameraPosition-vViewPosition*mat3(viewMatrix);
         if((gtKind>.5&&gtKind<2.5)||(gtKind>7.5&&gtKind<9.5)||abs(gtKind-12.)<.5){
           float gtRough=roughnessFactor*3.;
           #ifdef NY_SKY_AVAILABLE
             if(gtRay.y>.07)gtAir=nySky(gtRay,gtAir,1.+gtRough);
           #endif
           #ifdef GT_GREENE
             if(abs(gtSite.x)<48.&&gtSite.z> -266.&&gtSite.z<58.){
               gtAir=gaReflectDistrict(gtSite-vec3(0.,gtDatum,0.),gtRay,gtRough);
             }else
           #endif
           {
             #ifdef CITY_LOCAL_GLASS
             if(gtRay.y>-.27&&gtRay.y<.975){
               vec2 gx=vec2(.998032,-.062706),gz=vec2(.062706,.998032);
               vec2 ax=abs(dot(gx,gtRay.xz))>abs(dot(gz,gtRay.xz))?gx:gz;
               if(dot(gtRay.xz,ax)<0.)ax=-ax;
               vec2 uv=vec2(dot(gtRay.xz,vec2(ax.y,-ax.x)),gtRay.y)/max(.045,dot(ax,gtRay.xz));
               gtAir=mirrorVista(gtSite,vec3(ax.x,0.,ax.y),uv,gtAir,gtAir,.967);
             }
             #endif
           }
           gtAir=min(gtAir,vec3(2.5));
         }
         if(gtKind>.5&&gtKind<1.5){
           if(!gtCab)outgoingLight*=vec3(.622,.908,.831);
           float flake=fract(52.982*fract(dot(gtLocal.xz+gtLocal.y*.817,vec2(.06711,.005838))*1811.3));
           float distanceFade=1.-smoothstep(1.45,3.23,length(vViewPosition));
           float footprint=length(fwidth(gtLocal));
           float grain=distanceFade*(1.-smoothstep(.0013,.0059,footprint));
           float recess=smoothstep(.231,.457,roughnessFactor);
           float mica=.024*smoothstep(.768,.992,flake)*grain;
           // A deep green base shifts towards blue at grazing angles.
           // Dull the coat inside the wheel returns and rocker reveal.
           float rimlight=smoothstep(.018,.394,gtEdge);
           float ridge=1.-smoothstep(.031,.231,abs(gtLocal.y-.791));
           float low=1.-smoothstep(.173,.587,gtLocal.y);
           float occlusion=1.-.451*low;
           vec3 pearl=gtCab?vec3(.997,.859,.612):mix(vec3(.642,.939,1.),vec3(.83,.941,1.),rimlight);
           outgoingLight+=gtAir*(.104+.604*gtEdge+.021*ridge+mica)*pearl;
           outgoingLight*=occlusion;
           outgoingLight*=1.+(flake-.5)*.062*grain;
           outgoingLight+=vec3(.0011,.0041,.004);
           outgoingLight*=1.-.957*recess;
           if(gtCab){
             // Road film builds up below the sill and on the rear lower panel.
             float grit=fract(52.982*fract(dot(gtLocal.zy+gtLocal.x*.771,vec2(.0401,.01237))*173.8));
             float soil=(1.-smoothstep(.188,.387,gtLocal.y))*(.74+.26*grit);
             outgoingLight*=mix(vec3(.955,.897,.468),vec3(.761,.652,.51),soil);
           }
         }else if(gtKind>1.5&&gtKind<2.5){
           outgoingLight+=gtAir*(.053+.328*gtEdge)*(.32+diffuseColor.rgb);
         }else if(gtKind>2.5&&gtKind<3.5){
           float gtRad=length(gtLocal.yz);
           float gtAz=atan(gtLocal.z,gtLocal.y);
           float gtTex=1.-smoothstep(.0026,.019,length(fwidth(gtLocal)));
           float channels=smoothstep(.64,.956,cos((gtLocal.x-.023)*136.59));
           float sipes=smoothstep(.659,.921,cos(gtAz*68.+abs(gtLocal.x)*42.));
           float scruff=cos(1392.*gtRad)*.103+.077*sin(186.*gtAz);
           float raised=smoothstep(.37,.68,cos(gtAz*6.))*smoothstep(-.44,.667,sin(gtAz*160.));
           float sideband=smoothstep(.272,.28,gtRad)*(1.-smoothstep(.302,.31,gtRad));
           outgoingLight*=1.+gtTex*(scruff+.331*sideband*raised-smoothstep(.335,.352,gtRad)*(.489*channels+.369*sipes));
           float cheek=smoothstep(.254,.275,gtRad)*(1.-smoothstep(.322,.354,gtRad));
           outgoingLight+=vec3(.0024,.0027,.0033)*(.36+.93*cheek+1.15*gtEdge);
           outgoingLight*=1.-.451*smoothstep(.133,.343,gtSite.y-gtCenter);
         }else if(gtKind>18.5){
           outgoingLight=.35*outgoingLight+diffuseColor.rgb*(.364+gtNight*.619);
         }else if(gtKind>16.5){
           // Lit medallion for hire. The operator call extinguishes
           // both the centre number and the small amber wings.
           vec3 glow=gtKind<17.5?vec3(1.46,1.24,.791):vec3(1.96,.726,.071);
           outgoingLight=gtTaxi<1.5?.49*outgoingLight+glow:.148*outgoingLight;
         }else if(gtKind>15.5){
           outgoingLight*=.583;
         }else if(gtKind>14.5){
           outgoingLight+=gtAmber;
         }else if(gtKind>13.5){
           // Keep the running guide intact under braking. The brighter
           // stop circuit is concentrated at the two outer shoulders.
           // A curved red substrate and dim internal lip carry its
           // saturated colour through the filmic highlight rolloff.
           float stop=gtLamp.y*smoothstep(.249,.736,abs(gtLocal.x));
           float u=2.*(gtSurface.x-1.5);
           float core=1.-smoothstep(0.,.764+.11*gtPixel,strip);
           float cavity=1.-smoothstep(.06,.24+gtPixel*.46,abs(u+.684));
           float side=.925+.075*smoothstep(.29,.677,abs(gtLocal.x));
           float flux=(.378*gtRun+.082*gtLamp.x)*side+.473*gtLamp.y+.437*stop;
           if(gtTaxi>.5)flux*=.48+.479*gtNight;
           float glow=.372*lightGuide+.279*penumbra+.349*core;
           vec3 resin=mix(vec3(.028,.0004,.002),vec3(.078,.0008,.006),penumbra);
           outgoingLight=.327*outgoingLight+resin+vec3(1.,.0016,.023)*flux*(glow+.081*cavity);
         }else if(gtKind>12.5){
           outgoingLight=outgoingLight*.683+vec3(2.18,2.056,1.909)*gtLamp.x*lightGuide*(1.+1.36*gtNight);
         }else if(gtKind>11.5){
           // Ceramically printed black perimeter, just inside the rails.
           float edge=min(.574-abs(gtLocal.x),min(gtLocal.z+.363,.67-gtLocal.z));
           float ceramic=1.-smoothstep(.037,.047,edge);
           vec2 dots=gtLocal.xz*228.;
           float distanceToDot=length(fract(dots)-.5);
           float coverage=1.-smoothstep(.27,.93,length(fwidth(dots)));
           float print=ceramic+.53*coverage*(1.-smoothstep(.21,.44,distanceToDot))*(1.-smoothstep(.042,.068,edge));
           outgoingLight+=gtAir*(.157+.651*gtEdge)*vec3(.723,.862,.941);
           outgoingLight*=1.-.363*min(1.,print);
         }else if(gtKind>10.5){
           float gtRad=length(gtLocal.yz);
           outgoingLight*=.914+.086*sin(gtRad*1166.)*(1.-smoothstep(.0008,.0041,fwidth(gtRad)));
         }else if(gtKind>3.5&&gtKind<4.5){
           vec3 light=vec3(1.178,1.386,1.563)*(.692*gtRun+.501*gtLamp.x);
           outgoingLight=.467*outgoingLight+lightGuide*mix(light,gtAmber,gtFlash);
         }else if(gtKind>5.5&&gtKind<6.5){
           if(gtTaxi>.5)outgoingLight+=vec3(.384,.404,.411);
           outgoingLight=.151*outgoingLight+vec3(2.32,2.53,2.67)*gtLamp.z*lightGuide;
         }else if(gtKind>6.5&&gtKind<7.5){
           outgoingLight=.306*outgoingLight+gtAmber*lightGuide;
           if(gtTaxi>.5&&gtLocal.z>0.)outgoingLight+=vec3(.027,.016,.011);
         }else if(gtKind>8.42&&gtKind<8.75){
           float rear=step(0.,gtLocal.z);
           float v=gtSurface.x-1.;
           float span=min(.34,max(.019,fwidth(v)));
           float lip=1.-smoothstep(.006,.034+span*.47,abs(v-.918));
           float bottom=1.-smoothstep(0.,.118+span*.36,abs(v-.123));
           vec3 coat=mix(vec3(.756,.871,.952),vec3(.711,.176,.27),rear);
           outgoingLight=.084*outgoingLight+gtAir*(.27+.296*gtEdge+.183*lip)*coat;
           outgoingLight+=mix(vec3(.038,.052,.076),vec3(.092,.001,.009),rear)*bottom;
           diffuseColor.a=.089+.221*gtEdge+.087*lip+.043*bottom;
         }else if(gtKind>7.5&&gtKind<8.42){
           float side=step(8.147,gtKind);
           float back=smoothstep(.36,.456,gtLocal.z);
           float sideBelt=.914+.046*gtLocal.z+.012*gtLocal.z*gtLocal.z;
           float foot=gtLocal.y-sideBelt;
           float pillar=abs(gtLocal.z-.366);
           float topFront=smoothstep(1.237,1.37,gtLocal.y);
           float perimeter=side*max(1.-smoothstep(.021,.054,foot),1.-smoothstep(.057,.083,pillar));
           float band=side*(1.-smoothstep(.93,1.318,gtLocal.y));
           // A cool heat-absorbing laminate. Exterior reflection stays on
           // the first surface. Inside, the same pane is nearly clear
           // except for the smoked belt and frit next to the pillar.
           vec3 coating=mix(vec3(.527,.678,.752),vec3(.523,.638,.714),side);
           float film=.84-side*(.072+.107*back+.096*band)-.54*perimeter;
           film*=1.-.246*topFront;
           outgoingLight=(.154*outgoingLight+gtAir*coating*(.412+.436*gtEdge))*film;
           float density=.455+.337*gtEdge+.115*back+side*(.091+.051*back)+.208*perimeter+.071*topFront;
           float inside=.036+.019*topFront+side*(.039+.039*band+.023*back+.067*perimeter);
           diffuseColor.a=mix(min(.919,density),inside,gtLamp.w);
           if(side<.5&&gtLocal.z>.756&&gtLocal.z<1.655){
             float row=(gtLocal.z-.756)*13.3;
             float pix=max(.001,fwidth(row));
             float copper=(1.-smoothstep(.003,.003+pix*.69,abs(fract(row)-.5)))*min(1.,.014/pix);
             outgoingLight=mix(outgoingLight,vec3(.108,.045,.012),copper*.59);
           }
         }else if(gtKind>8.79&&gtKind<8.95){
           // Interior polycarbonate has no rain or exterior tint.
           diffuseColor.a=.046+.209*gtEdge;
           outgoingLight=gtAir*vec3(.296,.319,.344)+.109*outgoingLight;
         }else if(gtKind>9.5){
           outgoingLight+=vec3(1.34,.002,.027)*gtLamp.y;
         }else if(gtKind>8.5){
           outgoingLight=mix(outgoingLight,gtAir,.61);
           if(gtRearReady>.5&&abs(gtLocal.x)>.85&&gtLocal.z<-.5){
             // The +Z rear camera sees the left-hand lane on the right
             // of its sensor. Reverse it in glass and overlap the centre
             // mirror at each inner edge of this pair.
             float q=(abs(gtLocal.x)-1.006)/.121;
             float h=(gtLocal.y-1.004+.009*q)/.054;
             vec2 rearUV=vec2(.5-sign(gtLocal.x)*(.307+.173*q),.445+.218*h);
             vec3 rearImage=texture2D(gtRear,rearUV).rgb;
             float bezel=1.-smoothstep(.783,.961,length(vec2(q,h)))*.13;
             outgoingLight=max(rearImage,vec3(.0))*vec3(.855,.903,.947)*bezel+.024*gtAir;
           }
         }
         if(gtWear>.047){
           // Hard light hangs on the broken edge. A sufficiently damaged
           // lamp loses its output and the corresponding road projection.
           float chip=smoothstep(.121,.851,gtWear);
           bool lit=(gtKind>3.5&&gtKind<7.5)||(gtKind>12.5&&gtKind<14.5);
           bool cover=abs(gtKind-8.58)<.12;
           if(lit||cover){
              // Fracture coordinates follow the moulded guide onto its
              // rounded corner. These live in undeformed car space, so
              // the shards cannot swim as the car or camera turns.
              float failed=smoothstep(${fadeStart},${fadeEnd},gtWear);
              bool front=gtLocal.z<0.;
              float along=abs(gtLocal.x)+.71*(2.389-abs(gtLocal.z));
              float centre=front?.566+.064*smoothstep(.234,.858,along):
                                 .714+.034*smoothstep(.354,.798,along);
              vec2 tap=vec2(along-(front?.638:.732)+.047*sign(gtLocal.x),gtLocal.y-centre);
              tap.x+=.34*tap.y;
              float radius=length(tap);
              float split=atan(tap.y,tap.x+.000001);
              float wave=.0037*sin(97.*tap.x+149.*tap.y)+.0017*sin(227.*tap.x-168.*tap.y);
              float fringe=.224*smoothstep(.144,.637,gtWear);
              float voided=1.-smoothstep(fringe,fringe+.017,abs(tap.x+wave*1.72));
              if(lit){
                // One local interruption in a weakened guide. At higher
                // force the entire module loses power, including its tip.
                float live=(1.-failed)*(1.-.987*voided*chip);
                vec3 reflector=front?vec3(.013,.016,.021):vec3(.034,.001,.003);
                outgoingLight=mix(reflector,outgoingLight,live);
              }else{
                float fan=fract(1.59*split+wave*36.+radius*1.23);
                float ring=fract(19.*(radius+wave)+.092*sin(4.*split));
                float w=clamp(length(fwidth(tap)),.0004,.012);
                float seam=min(fan,1.-fan)*.653*radius;
                float splinter=1.-smoothstep(.00045,.00097+.76*w,seam);
                splinter*=1.-smoothstep(.043,.213,radius);
                float arc=1.-smoothstep(.006,.022+8.*w,min(ring,1.-ring));
                splinter=max(splinter,.81*arc*(1.-smoothstep(.042,.121,radius)));
                splinter*=chip*(1.-smoothstep(.004,.016,w)*.68);
                float shard=step(.461,fan)*step(.37,ring)*voided*chip;
                vec3 bed=front?vec3(.008,.01,.014):vec3(.021,.001,.003);
                outgoingLight=mix(outgoingLight,bed,.65*failed+.264*shard);
                outgoingLight+=gtAir*shard*.083;
                outgoingLight=mix(outgoingLight,vec3(.127,.148,.157)+.217*gtAir,splinter);
                diffuseColor.a=min(1.,diffuseColor.a+.24*failed+.26*shard+.41*splinter);
              }
           }else if(abs(gtKind-1.)<.5||abs(gtKind-2.)<.5){
              vec2 st=vec2(abs(gtLocal.z)>1.61?gtLocal.x:gtLocal.z,gtLocal.y);
              float y=st.y-.505+.116*st.x+.01*sin(7.34*st.x);
              float seed=.57*sin(7.3*st.x+7.12*st.y)+.27*sin(31.*st.x-17.1*st.y)+.17*sin(79.*st.x);
              float grain=sin(541.*y+seed*9.3)+.66*sin(901.*y-7.*seed);
              float score=smoothstep(.23,1.37,grain)*(1.-smoothstep(.001,.009,fwidth(y)));
              float cut=1.-smoothstep(.0008,.004+fwidth(y),abs(y+.007*seed));
              float abrasion=(1.-smoothstep(.003,.068,abs(y+.021*seed)))*(.78+.22*seed);
              float weight=(.157+.469*score)*abrasion+.39*cut;
              outgoingLight=mix(outgoingLight,vec3(.166,.148,.124)*(.82+.33*seed),weight*chip);
           }
         }

         #include <opaque_fragment>`)
    host.CityLocalGlass?.(k,q)
    if(q.uniforms.mirrorRoofs){
      q.fragmentShader='#define VEHICLE_GLOSS gtRaySpread\nfloat gtRaySpread;\n'+q.fragmentShader
    }
    k.skyProbe?.(q)
    if(!k.eco&&k.probes?.install){
      k.probes.install(q)
      q.fragmentShader='#define GT_GREENE\n'+q.fragmentShader
    }
    if(windowGlass)k.weather?.glazing?.(q)
 }
 if(!windowGlass)k.inMotion?.(m,null,true)
 return m
}
function footprint(k,lamp,power,impact){
 const {gtDoor:door,gtPort,gtStarboard}=impact,plane=impact.gtGroundNormal.value
 const {T}=k,angle={value:new T.Vector2()},turn={value:0},street={value:null},use={value:0}
 const aggregate={value:null},grain={value:null},dust={value:null},film=new T.Vector4()
 const course=host.parts?.street?.settCourse
 const settAxis=new T.Vector4(),run=new T.Vector4(),profile={value:null},noise={value:null}
 const nextAxis=new T.Vector4(),nextRun=new T.Vector4()
 const slab={value:null},caps=Array.from({length:3},()=>new T.Vector3(0,0,-1))
 // Nine stone blocks in the hand-built district. Borrow the road's
 // packed height map and its actual registration without a second load.
 function receiver(state,c,s){
   aggregate.value=k.shared?.cityAsphalt||null
   grain.value=k.shared?.roadWorks?.relief||null
   dust.value=k.shared?.roadWorks?.noise||null
   film.set(s,-c,(k.weather?.wet||0)*impact.gtNight.value,
            aggregate.value?.image&&grain.value?.image&&dust.value?1:0)
   run.x=nextRun.x=0
   const rows=k.roadAssets
   if(!course||!k.district?.visible||!rows?.settRuns)return
   // Halfway between the outer lamp rows. On a short crossing a front
   // and a tail lamp can land on different blocks at the same time.
   const d=lamp.value.x?5.95:-4.05,X=state.x+s*d,Z=state.z-c*d
   let dist=lamp.value.x?13:3.31,other=dist,seg,adjacent
   for(const r of rows.settRuns){
     const x=X-r.x,z=Z-r.z,along=-x*r.s-z*r.c
     const edge=max(-along-3.3,along-r.length-3.3,abs(x*r.c-z*r.s)-r.half)
     if(edge<dist){other=dist;adjacent=seg;dist=edge;seg=r}
     else if(edge<other){other=edge;adjacent=r}
   }
   if(!seg||!rows.settProfile?.image)return
   profile.value=rows.settProfile
   noise.value=rows.settNoise
   slab.value=rows.settSlab
   settAxis.set(seg.x,seg.z,seg.c,seg.s)
   run.set(seg.half,seg.length,seg.shift,k.district.position.y-.145)
   if(adjacent){
     nextAxis.set(adjacent.x,adjacent.z,adjacent.c,adjacent.s)
     nextRun.set(adjacent.half,adjacent.length,adjacent.shift,run.w)
   }
   // The lamp may straddle an iron lid or a cut in the stone bed. Use
   // only the covers inside the existing front and rear projection.
   let n=0
   for(let j=0;j<(adjacent?2:1)&&n<3;j++)for(const a of (j?adjacent:seg).covers){
      const dx=a[0]-state.x,dz=a[1]-state.z,along=s*dx-c*dz
      if(along< -6.4||along>18.34||abs(c*dx+s*dz)>5.74)continue
      caps[n++].fromArray(a)
      if(n===3)break
   }
   while(n<3)caps[n++].z=-2
 }
 const mat=new T.ShaderMaterial({name:'GT · road contact',transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false,uniforms:{gtLamp:lamp,gtPower:power,gtDoor:door,gtPivot:impact.gtPivot,gtPort,gtStarboard,gtThrow:angle,gtTurn:turn,gtStreet:street,gtUseStreet:use,
    gtRock:aggregate,gtGrain:grain,gtDust:dust,gtFilm:{value:film},gtGroundNormal:impact.gtGroundNormal,
    gtRow:{value:settAxis},gtRun:{value:run},gtProfile:profile,gtSettNoise:noise,
    gtNextRow:{value:nextAxis},gtNextRun:{value:nextRun},
    gtSlab:slab,gtCaps:{value:caps},
    gtDay:impact.gtDay,gtNight:impact.gtNight,gtProject:{value:k.sun?.shadow?.matrix||new T.Matrix4()}},
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  vertexShader:`varying vec2 p;
    varying vec3 roadPoint;
    varying vec3 gtSunPoint;
    uniform mat4 gtProject;
    #include <common>
    #include <logdepthbuf_pars_vertex>
    void main(){
    p=vec2(position.x,-position.z);
    roadPoint=(modelMatrix*vec4(position,1.)).xyz;
    gtSunPoint=(gtProject*(modelMatrix*vec4(position,1.)+vec4(0.,.048,0.,0.))).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`varying vec2 p; uniform vec2 gtThrow; uniform vec4 gtLamp,gtPower,gtDoor; uniform vec2 gtPivot;
    varying vec3 roadPoint;
    uniform sampler2D gtRock,gtGrain,gtDust;
    uniform vec4 gtFilm;
    uniform vec3 gtGroundNormal;
    ${course?`
    uniform vec4 gtRow,gtRun,gtNextRow,gtNextRun;
    uniform sampler2D gtProfile,gtSettNoise,gtSlab;
    uniform vec3 gtCaps[3];
    vec4 snowise(vec2 p){return texture2D(gtSettNoise,p/256.);}
    vec4 gtStation(vec2 pt,vec4 axis,vec4 info){
        vec2 v=pt-axis.xy;
        vec2 uv=vec2(dot(v,vec2(axis.z,-axis.w)),dot(v,-axis.wz));
        float endD=min(uv.y,info.y-uv.y)+3.3;
        return vec4(uv.x,uv.y+info.z,endD,min(info.x-abs(uv.x),endD));
    }
    float gtBlock(vec3 ray,float asphalt){
        vec3 sp=cameraPosition+ray*((gtRun.w-cameraPosition.y)/min(-.09,ray.y));
        vec4 pos=gtStation(sp.xz,gtRow,gtRun),axis=gtRow,info=gtRun;
        if(gtNextRun.x>.0&&pos.w<.0){
           vec4 alt=gtStation(sp.xz,gtNextRow,gtNextRun);
           if(alt.w>pos.w){pos=alt;axis=gtNextRow;info=gtNextRun;}
        }
        vec2 roadUV=pos.xy;
        float margin=pos.w;
        vec3 roadAxis=vec3(axis.zw*(1.+max(.0,pos.z)),info.z==.0?-info.x:info.x);
        ${course}
        vec2 scratch=texture2D(gtSlab,p*.52).rg;
        vec3 arm=textureGrad(gtProfile,st,dx,dy).rgb;
        // Correct the row position against its measured height. Keep
        // recessed mortar dim and ease back to the crossing at each end.
        ${k.eco?'':'if(dist<10.)arm=textureGrad(gtProfile,st+stride*(arm.b-.69),dx,dy).rgb;'}
        ${host.parts.street.settCuts}
        float crown=smoothstep(.368,.769,arm.b);
        float block=(.423+.653*crown)*(.228+.798*arm.r)*(1.-.716*joint);
        block*=1.+.173*(grain.x-.5)+.115*(blockN.y-.5)-.083*tracks;
        block=mix(block,asphalt*.84,infill);
        float edge=2.;
        for(int i=0;i<3;i++)edge=min(edge,length(sp.xz-gtCaps[i].xy)-gtCaps[i].z);
        float plate=(.441+.114*grain.r)*(.641+.359*smoothstep(.005,.043,abs(edge+.014)));
        block=mix(plate,block,smoothstep(-.016,.024,edge));
        return mix(asphalt,block,smoothstep(-.021,.414,margin));
    }`:''}
    uniform vec3 gtPort,gtStarboard;
    varying vec3 gtSunPoint;
    uniform sampler2D gtStreet;
    uniform float gtDay, gtNight, gtUseStreet, gtTurn;
    #include <logdepthbuf_pars_fragment>
    float sunTap(ivec2 ij,float target){
      vec4 raw=texelFetch(gtStreet,ij,0);
      float z=dot(raw,vec4(1./16777216.,1./65536.,1./256.,1.))*(255./256.);
      return 1.-smoothstep(.000032,.000145,target-z);
    }
    float sunlight(){
      // Leave only ambient contact under an existing canopy or wall.
      if(gtUseStreet<.5||max(abs(gtSunPoint.x-.5),abs(gtSunPoint.y-.5))>.497)return gtDay;
      vec2 uv=gtSunPoint.xy*vec2(textureSize(gtStreet,0))-.5;
      ivec2 a=ivec2(floor(uv));vec2 q=fract(uv);
      float z=gtSunPoint.z;
      return gtDay*mix(mix(sunTap(a,z),sunTap(a+ivec2(1,0),z),q.x),
                       mix(sunTap(a+ivec2(0,1),z),sunTap(a+ivec2(1),z),q.x),q.y);
    }
    // A dipped pair, selected on the dashboard, and reflected red from
    // the wide stop lamps. Expanding beams overlap smoothly on axis.
    vec3 spill(vec2 q,float sun){
      float x=abs(q.x);
      float light=1.-.805*sun;
      // The projector floats a few centimetres over the road. Intersect
      // the eye ray with the tyre plane before looking up the aggregate,
      // so the mineral faces under a dipped beam stay put during a turn.
      vec3 ray=roadPoint-cameraPosition;
      vec2 point=roadPoint.xz+ray.xz*.031/max(.23,-dot(ray,gtGroundNormal));
      mat2 grid=mat2(.998027,.062791,-.062791,.998027);
      vec2 uv=(grid*point)*.314;
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      if(gtFilm.w>.5&&abs(q.y)>2.43){
        float rock=textureGrad(gtRock,uv,dx,dy).g;
        vec2 normal=textureGrad(gtGrain,uv,dx,dy).rg*2.-1.;
        // A shallow beam favours the sides of exposed aggregate facing
        // a lamp. Under water those little facets lose some contrast.
        float face=dot(normal,grid*gtFilm.xy)*sign(q.y);
        // Resolve the same mineral grains as the underlying street.
        // Continuous gradients suppress shimmer at the far beam cut.
        vec2 chips=textureGrad(gtDust,uv*.335887,dx*.335887,dy*.335887).rb-.5;
        float fleck=textureGrad(gtDust,uv*1.62968,dx*1.62968,dy*1.62968).b-.5;
        float scatter=.392*chips.x-.164*chips.y+.631*fleck;
        float dry=clamp(.487+2.282*rock-.518*face+scatter,.265,1.582);
        float wet=clamp(.347+2.121*rock-.457*face+.713*scatter,.204,1.254);
        float grit=mix(dry,wet,gtFilm.z);
        ${course?'if(gtRun.x>0.)grit=gtBlock(ray,grit);':''}
        light*=grit;
      }else light*=.911;
      if(q.y>2.43&&gtLamp.x>.5){
        float d=q.y-2.43;
        float spread=.326+.153*d;
        float center=.647+.041*d;
        vec2 beams=(x+vec2(-center,center))/spread;
        vec2 lobes=exp2(-1.83*beams*beams);
        float path=smoothstep(.04,2.01,d)*(1.-smoothstep(5.63,15.13,d));
        float heel=1./(1.+.017*d*d);
        float mask=path*heel*dot(lobes,q.x<0.?gtPower.xy:gtPower.yx)*(1.-smoothstep(1.51+.186*d,2.08+.183*d,x));
        return vec3(1.,.885,.751)*((.064+.063*gtNight)*light*mask);
      }
      if(q.y< -2.43&&(gtLamp.y>.001||gtLamp.z>.5||gtLamp.x>.5)){
        float d=-q.y-2.43;
        float spread=.369+.243*d;
        float lateral=(x-.653)/spread;
        float mask=exp2(-1.89*lateral*lateral)*smoothstep(.017,.396,d)*(1.-smoothstep(.53,3.24,d));
        float power=mix(gtPower.z,gtPower.w,smoothstep(-.19,.19,q.x));
        return (.075*light*mask*power)*(max(gtLamp.y,.137*gtLamp.x)*vec3(1.,.016,.007)+gtLamp.z*vec3(.53,.618,.667));
      }
      return vec3(0.);
    }
    float box(vec2 q,vec2 size,float r,float edge){
      vec2 d=abs(q)-size+r;
      return 1.-smoothstep(-edge,edge,length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-r);
    }
    // Compound sections of the lower valance, haunches, hood, deck
    // and cabin. Shift each contour along the actual solar azimuth by
    // its height over the road. Wider penumbrae belong to the higher
    // sections. The overlapping falloffs avoid an axis-aligned stamp
    // behind the bumper, including during cornering on a cambered road.
    float contour(vec2 q,vec2 size,float radius,float edge,float crush){
      vec2 x=abs(q);
      // Cast length follows physical crush, independent of when the
      // affected optical driver loses current.
      vec2 pair=q.y>0.?vec2(gtPort.x,gtStarboard.x):vec2(gtPort.z,gtStarboard.z);
      float lost=mix(pair.x,pair.y,smoothstep(-.381,.381,q.x));
      float ends=smoothstep(size.y*.53,size.y,x.y);
      x.x+=ends*ends*(q.y>0.?.149:.071);
      x.y+=ends*lost*crush;
      return box(x,size,radius,edge);
    }
    float castSun(vec2 q){
      float base=contour(q-gtThrow*.242,vec2(.913,2.344),.306,.074,.193);
      float hip=contour(q-gtThrow*.553,vec2(.948,2.402),.255,.106,.207);
      float brow=contour(q-gtThrow*.758+vec2(0.,.136),vec2(.952,2.242),.282,.134,.163);
      float deck=contour(q-gtThrow*.922+vec2(0.,.382),vec2(.902,1.839),.341,.166,.076);
      float glass=box(q-gtThrow*1.172+vec2(0.,.239),vec2(.771,1.059),.318,.203);
      float roof=box(q-gtThrow*1.409+vec2(0.,.134),vec2(.663,.665),.257,.241);
      return max(max(base,hip),max(max(brow,deck),max(glass,roof)));
    }
    void main(){
      #include <logdepthbuf_fragment>
      // The sills occlude a broad patch of sky. At the tread itself
      // contact is tighter, and travels around the actual steering pivots.
      float ambient=contour(p,vec2(1.006,2.357),.519,.648,.14);
      float deep=contour(p,vec2(.891,2.253),.286,.374,.151);
      vec2 delta=p-sign(p)*vec2(.829,1.46);
      if(p.y>0.){
        vec2 u=normalize(vec2(1.+sign(p.x)*(.829/2.92)*gtTurn,gtTurn));
        delta=mat2(u.x,-u.y,u.y,u.x)*delta;
      }
      float tyre=box(delta,vec2(.175,.219),.128,.164);
      float print=box(delta,vec2(.129,.095),.043,.043);
      float sun=sunlight();
      float shade=sun>.001?castSun(p)*sun:0.;
      float ao=.418*ambient+.467*deep;
      if(gtDoor.x!=0.){
        // Resolve the swinging panel in the local hinge frame. The
        // opaque sill casts a denser shadow than the frameless window.
        vec2 axis=vec2(gtDoor.z,-gtDoor.y),inner=vec2(gtDoor.y,gtDoor.z);
        vec2 hinge=vec2(gtDoor.x*${hingeX},-gtPivot.x);
        float lengthRatio=gtPivot.x>0.?.469:1.;
        vec2 q=p-hinge-.724*lengthRatio*axis+.042*gtDoor.x*inner;
        vec2 uv=vec2(dot(q,inner),dot(q,axis));
        vec2 ray=vec2(dot(gtThrow,inner),dot(gtThrow,axis));
        uv.y/=lengthRatio;
        ray.y/=lengthRatio;
        float fade=smoothstep(.02,.46,abs(gtDoor.z));
        float skirt=box(uv,vec2(.098,.644),.077,.208);
        float bottom=box(uv-ray*.259,vec2(.085,.692),.051,.077);
        float belly=box(uv-ray*.487,vec2(.113,.695),.074,.096);
        float middle=box(uv-ray*.69,vec2(.103,.693),.066,.118);
        float top=box(uv-ray*.877,vec2(.08,.681),.057,.126);
        float pane=box(uv-ray*1.106+vec2(.095*gtDoor.x,-.114),vec2(.119,.515),.094,.181);
        float panelShade=max(max(bottom,belly),max(max(middle,top),pane*.216));
        shade=max(shade,panelShade*fade*sun);
        ao=1.-(1.-ao)*(1.-.267*skirt*fade);
      }
      float a=1.-(1.-ao)*(1.-.77*tyre-.22*print)*(1.-shade*.524);
      // No constant colour floor. The cast shadow still sees scattered
      // skylight, but the recess beneath the chassis does not glow on
      // deep blue asphalt in the shade of surrounding buildings.
      vec3 bounce=vec3(.009,.013,.02)*shade*(1.-ao)*(1.-tyre);
      gl_FragColor=vec4(bounce*a+spill(p,sun),a);
    }`})
 // Work in chassis space. A short strip follows the wheel supports, and
 // additional rows beyond the bumpers are submitted only while lit. The
 // same pass darkens under the body and adds light just above the asphalt.
 const supports=[-5.74,-4.58,-3.72,-2.43,-1.46,0,1.46,2.43,3.72,4.64,6.23,8.36,11.05,14.25,17.64]
 // Keep the valance and tyre rows fixed. Subdivide the long throw of
 // the lamps on the city survey, where a crest can fall between rows.
 const terrain=k.height?.grid?k.height:null
 const rows=[],knots=[]
 for(let j=0;j<supports.length;j++){
   const d=supports[j],from=supports[j-1]
   const n=terrain&&d>3.72?Math.ceil((d-from)/.805):1
   for(let i=1;i<n;i++){rows.push(mix(from,d,i/n));knots.push(false)}
   rows.push(d);knots.push(true)
 }
 const cols=terrain?9:5,axis=(cols-1)/2,step=(cols-1)*6,last=rows.length-1
 const offsets=new Float32Array(rows.length*cols*3),indices=[]
 const heights=new Float64Array(rows.length*2)
 const surveyed=new Uint8Array(rows.length)
 for(let j=0;j<=last;j++){
   const d=rows[j],span=2.48+max(0,d-3.72)*.187
   for(let i=0;i<cols;i++){
     const a=j*cols+i
     const side=i-axis
     offsets[a*3]=side?Math.sign(side)*mix(.829,span,(abs(side)-1)/(axis-1)):0
     offsets[a*3+1]=.016;offsets[a*3+2]=-d
     if(i&&j)indices.push(a-cols-1,a-cols,a,a-cols-1,a,a-1)
   }
 }
 const geo=new T.BufferGeometry(),position=new T.BufferAttribute(offsets,3)
 position.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',position)
 geo.setIndex(indices);geo.setDrawRange(2*step,6*step)
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,0,-6),13.6)
 const mesh=new T.Mesh(geo,mat)
 mesh.name='GT · wheel contacts and underbody'
 let oldX=Infinity,oldZ=Infinity,oldYaw=Infinity,oldStart=2,oldEnd=8
 function conform(state,c,s,travel){
   const start=lamp.value.x||lamp.value.y>.001||lamp.value.z?0:2,end=lamp.value.x?last:8
   if(!start)receiver(state,c,s);else film.w=0
   const {roadHeight,x,z,y,yaw=0,pitch=0,roll=0}=state
   const road=roadHeight&&Number.isFinite(x+z+y)
   const sample=road&&(abs(x-oldX)+abs(z-oldZ)>.19||abs(yaw-oldYaw)>.009||oldStart>start||oldEnd<end)
   if(oldStart!==start||oldEnd!==end){
     geo.setDrawRange(start*step,(end-start)*step)
     oldStart=start;oldEnd=end
   }
   if(sample){oldX=x;oldZ=z;oldYaw=yaw}
   const cp=cos(pitch),cr=cos(roll),sr=sin(roll)
   const pitchY=sin(pitch),rollY=sr*cp,inv=1/(cp*cr)
   const sideSlope=(travel[1]+travel[3]-travel[0]-travel[2])/3.316+rollY
   const alongSlope=(travel[0]+travel[1]-travel[2]-travel[3])/5.84+pitchY
   plane.set(-c*sideSlope-s*alongSlope,1,-s*sideSlope+c*alongSlope).normalize()
   // The cached grade moves with the tyres on a steady slope. Pure
   // suspension travel at the same position has no effect on it.
   const advance=sample||!road?0:((x-oldX)*c+(z-oldZ)*s)*sideSlope+
                                ((x-oldX)*s-(z-oldZ)*c)*alongSlope
   const height=1/clamp(1+angle.value.x*sideSlope+angle.value.y*alongSlope,.8,1.26)
   angle.value.multiplyScalar(height)
   let changed=false
   for(let j=start;j<=end;j++){
     const base=j*cols*3,d=rows[j],t=(d+1.46)/2.92
     const reach=abs(d)<=3.72?1.02*abs(door.value.z):0
     const span=2.48+max(0,d-3.72)*.187
     const west=Math.fround(-span-(door.value.x<0?reach:0))
     const east=Math.fround(span+(door.value.x>0?reach:0))
     if(west!==offsets[base]||east!==offsets[base+3*(cols-1)]){
       offsets[base]=west;offsets[base+3*(cols-1)]=east;changed=true
     }
     const levelY=.5*mix(travel[2]+travel[3],travel[0]+travel[1],t)
     // Never extrapolate diagonal suspension twist to the end of a beam.
     const crossSlope=mix(travel[3]-travel[2],travel[1]-travel[0],clamp(t))/1.658
     // Lamp rows follow surveyed grade. Hold a sub-metre movement budget
     // for samples, independent of suspension pitch and cornering roll.
     // Probe above the same traffic lane at the centre and valances.
     // An extrapolated axle plane cuts through sharp road crests.
     const actual=road&&abs(d)!==1.46
     const half=abs(d)<=3.72?1.226:span
     if(actual&&sample){
       const X=x+s*d,Z=z-c*d
       // Reuse the surveyed surface between two ordinary road probes.
       // A bridge or service deck still asks the local road for its level.
       const direct=terrain&&abs(d)>=2.43
       const lo=direct?terrain(X-c*half,Z-s*half)-.145-y:0
       const hi=direct?terrain(X+c*half,Z+s*half)-.145-y:0
       const follow=direct&&!knots[j]&&surveyed[j-1]
       let a=follow?lo:roadHeight(X-c*half,Z-s*half)-y
       let b=follow?hi:roadHeight(X+c*half,Z+s*half)-y
       surveyed[j]=direct&&abs(lo-a)<.012&&abs(hi-b)<.012
       // At a bridge or elevated road the wide outer edge of a light
       // can land on another level. Keep its centre on the roadway and
       // continue the crossfall from the edge still on that same level.
       const limit=.12+.22*half
       if(!surveyed[j]&&(abs(a-b)>2*limit||abs(.5*(a+b)-levelY)>.84+.17*abs(d))){
         const mid=roadHeight(X,Z)-y
         const left=abs(a-mid)<=limit,right=abs(b-mid)<=limit
         if(!left)a=right?2*mid-b:mid
         if(!right)b=left?2*mid-a:mid
       }
       // Cache world heights so a bounce at rest cannot lift the beam.
       heights[j*2]=a+y;heights[j*2+1]=b+y
     }
     const left=heights[j*2]-y+advance,right=heights[j*2+1]-y+advance
     for(let i=0;i<cols;i++){
       const k=base+i*3,u=offsets[k]
       let h=levelY+u*crossSlope
       if(actual){
         const level=mix(left,right,.5+.5*u/half)
         const ground=(level-rollY*u-pitchY*d)*inv
         if(Number.isFinite(ground))h=ground
         if(surveyed[j]){
           // Pitch and roll shift the footprint horizontally on steep
           // hills. Reproject at the actual column before adding clearance.
           const side=cr*u-sr*h,along=cp*d-pitchY*(sr*u+cr*h)
           const worldY=terrain(x+c*side+s*along,z+s*side-c*along)-.145
           h+=clamp((worldY-y-level)*inv,-.45,.45)
         }
       }
       // Allow a small extra margin on the distant wing where the
       // support row projects beyond the sampled tyre track.
       const wing=abs(u)>1.7&&abs(d)===1.46?.004:0
       // The valance transition and outermost projection triangles
       // have longer spans than the dense centre of the light pool.
       const ridge=surveyed[j]&&d>0?.014*(1-smooth(3.72,4.64,d))+.008*smooth(9,12,d):0
       const margin=d===0?.029:abs(d)===1.46?.016:.025+.002*smooth(2.45,5,d)+ridge
       h=Math.fround(h+margin+wing)
       if(h!==offsets[k+1]){offsets[k+1]=h;changed=true}
     }
   }
   if(changed)position.needsUpdate=true
 }
 return {mesh,angle,turn,street,use,conform}
}
function CityGrandTourer(k){
 const mountWipers=k.weather?.wipers
 const {T}=k,group=new T.Group(),lamp={value:new T.Vector4()},signal={value:new T.Vector3(0,0,1)}
 const port=new T.Vector3(),starboard=new T.Vector3(),power={value:new T.Vector4(1,1,1,1)}
 const door=new T.Vector4(0,1,0,0),pull=new T.Vector2(1,0)
 const impact={gtPort:{value:port},gtStarboard:{value:starboard},gtImpact:{value:0},gtTaxi:{value:0},
               gtDay:{value:1},gtNight:{value:0},
               gtDoor:{value:door},gtPivot:{value:new T.Vector2(hingeZ,handlePivotZ)},gtPull:{value:pull},gtGroundNormal:{value:new T.Vector3(0,1,0)}}
 group.name='Grand Tourer · electric fastback'
 group.visible=false
 const pivots=[],resources=new Set(),rear={texture:{value:null},active:{value:0}}
 function setRear(texture){rear.texture.value=texture||null;rear.active.value=texture?1:0}
 let disposed=false,ready=false,ground,bodyMaterial,glassMaterial,standard,glazing
 let cab=null,cabJob=null,inService=false,serviceWheel=null,serviceBrake=null,serviceGlass=null
 function* buildCab(){
   // Same finish, vertex format and driver anchors. Build only once and
   // stream the press work over several frames if the car is already out.
   const tools=host.CityYellowCab
   if(!tools)return
   const b=foundry(T,90000),g=foundry(T,4700)
   yield* shellwork(b,g,true)
   yield* bodyKit(b,g,true,!!mountWipers)
   yield* tools.sedan(b,g,{paint,wrap,fascia,flank,flankWidth,deck,roof,inscription})
   const fleet=new T.Group()
   fleet.name='7T26 · medallion sedan'
   const sheet=new T.Mesh(own(yield* b.assemble(tools.press)),bodyMaterial)
   const panes=new T.Mesh(own(yield* g.assemble(tools.press)),glassMaterial)
   sheet.name='7T26 · coachwork';panes.name='7T26 · glazing'
   sheet.receiveShadow=panes.receiveShadow=true
   fleet.add(sheet,panes);fleet.visible=false
   const tyre=foundry(T,12288),axle=foundry(T,580)
   yield* tools.wheels(tyre,axle,inscription)
   serviceWheel=own(yield* tyre.assemble())
   serviceWheel.boundingSphere.radius+=.011
   serviceBrake=own(yield* axle.assemble())
   group.add(fleet);cab=fleet;serviceGlass=panes
 }
 function preheatCab(ms=1){
   if(!ready||cab||!host.CityYellowCab||disposed)return !!cab
   cabJob??=buildCab()
   const t=performance.now()
   do{
     if(cabJob.next().done){cabJob=null;break}
   }while(performance.now()-t<ms)
   return !!cab
 }
 const own=r=>{resources.add(r);return r}
 function* construct(){
   const finish=own(material(k,lamp,signal,supports,rear,impact)),pane=own(material(k,lamp,signal,supports,rear,impact,true))
   bodyMaterial=finish;glassMaterial=pane
   k.prepare?.drivePaint?.(finish,pane)
   const b=foundry(T,65400),g=foundry(T,4000),w=foundry(T,12000),c=foundry(T,710)
   yield* shellwork(b,g);yield* bodyKit(b,g,false,!!mountWipers);yield* wheelwork(w,c)
   yield
   const mesh=(name,parent,geometry,mat)=>{
     const o=new T.Mesh(geometry,mat)
     o.name='GT · '+name;o.receiveShadow=true;parent.add(o)
     return o
   }
   const geo=own(yield* b.assemble())
   yield
   standard=mesh('coachwork',group,geo,finish)
   glazing=mesh('laminated glazing',group,own(yield* g.assemble()),pane)
   yield
   const wipers=mountWipers?.(group,()=>inService?serviceGlass:glazing)
   if(wipers){own(wipers);yield}
   const rim=own(yield* w.assemble()),caliper=own(yield* c.assemble())
   rim.boundingSphere.radius+=.011
   for(let a of S)for(let s of S){
     const joint=new T.Group()
     joint.position.set(s*.829,.354,a*1.46)
     joint.name='GT · '+(a<0?'front ':'rear ')+(s<0?'left':'right')
     group.add(joint)
     const wheel=mesh('forged wheel',joint,rim,finish),pin=mesh('caliper',joint,caliper,finish)
     wheel.scale.x=wheel.scale.z=pin.scale.x=s
     if(a>0)pin.scale.z=-1
     pivots.push({joint,wheel,pin,rim,caliper,a,s,i:pivots.length})
   }
   yield
   ground=footprint(k,lamp,power,impact);own(ground.mesh.material);own(ground.mesh.geometry);group.add(ground.mesh)
   if(host.CityYellowCab&&(k.initialGame?.mode==='taxi'||k.initialGame?.mode==='tour'||k.playerCar?.taxi))yield* buildCab()
   group.visible=ready=true
 }
 const job=construct()
 function build(budget=4){
   if(ready||disposed)return ready
   const t=performance.now()
   do{if(job.next().done)break}while(performance.now()-t<budget)
   return ready
 }
 const travel=new Float64Array(4),supports={value:new T.Vector4()}
 function update(state={}){
   const {steer=0,wheel=0,brake=0,headlights=false,reverse=false,cockpit=false,yaw=0,
          suspension,accel=0,speed=0,indicator=0,blink=false}=state
   impact.gtTaxi.value=state.taxi?(state.hired?2:1):0
   impact.gtDay.value=k.daylight?.direct??k.lens?.day?.value??1
   impact.gtNight.value=max(k.daylight?.night??0,1-(k.daylight?.day??1))
   if(state.taxi&&ready&&!cab)preheatCab(1.4)
   if(cab&&inService!==!!state.taxi){
      cab.visible=inService=!!state.taxi
      standard.visible=glazing.visible=!inService
      for(const p of pivots){
        p.wheel.geometry=inService?serviceWheel:p.rim
        p.pin.geometry=inService?serviceBrake:p.caliper
      }
   }
   if(state.door>0||state.latch>0){
     const back=state.taxi&&state.rearDoor&&inService
     const side=state.doorSide===1?1:-1,a=(back?rearAngle:doorAngle)(side,state.door||0)
     impact.gtPivot.value.set(back?rearHinge:hingeZ,back?rearPull:handlePivotZ)
     const latch=side*clamp(state.latch||0)*handleSweep
     door.set(side,cos(a),sin(a),.013*smooth(0,.14,abs(a)+abs(latch)*.235))
     pull.set(cos(latch),sin(latch))
   }else if(door.x){door.set(0,1,0,0);pull.set(1,0)}
   // [front L/R, doors L/R, rear L/R], saturated impulses retained by motor.
   const d=state.damage
   port.set(clamp(d?.[0]||0),clamp(d?.[2]||0),clamp(d?.[4]||0))
   starboard.set(clamp(d?.[1]||0),clamp(d?.[3]||0),clamp(d?.[5]||0))
   impact.gtImpact.value=max(port.x,port.y,port.z,starboard.x,starboard.y,starboard.z)
   power.value.set(lampCurrent(port.x),lampCurrent(starboard.x),
                   lampCurrent(port.z),lampCurrent(starboard.z))
   lamp.value.set(+headlights,clamp(brake),+reverse,+!!(cockpit||state.tour&&k.cabView?.inside))
   signal.value.set(blink&&(indicator===-1||indicator===2)?1:0,blink&&(indicator===1||indicator===2)?1:0,state.parked?0:1)
   const turn=tan(steer),lean=clamp(turn*speed*speed/2.92,-7,7)*.0037,nod=clamp(accel*.0013,-.012,.008)
   for(const p of pivots)travel[p.i]=clamp(suspension?.[p.i]??(p.s*.829*lean+p.a*1.46*nod),-.11,.072)
   supports.value.fromArray(travel)
   for(const p of pivots){
     const pair=p.i&2,h=travel[p.i]
     const angle=p.a<0?atan2(turn,1+p.s*.829*turn/2.92):0
     const bank=atan2(travel[pair+1]-travel[pair],1.658)
     const camber=bank*.61+p.s*(.005+.185*h)+.009*angle
     p.joint.position.y=.354+h
     p.joint.rotation.set(0,angle,camber,'YXZ')
     p.wheel.rotation.x=-wheel
   }
   if(ground){
     const c=cos(yaw),s=sin(yaw)
     const map=k.sun?.castShadow&&k.sun.shadow?.map?.texture
     ground.street.value=map||null;ground.use.value=map?1:0
     ground.turn.value=turn
     // Transform sun into the right/forward frame used by contact patches.
     const dir=k.daylight?.sunDir
     if(dir)ground.angle.value.set(-dir.x*c-dir.z*s,dir.z*c-dir.x*s).multiplyScalar(1/max(.43,dir.y))
     else ground.angle.value.set((.395*c-.84*s)/1.18,(.84*c+.395*s)/1.18)
     ground.conform(state,c,s,travel)
   }
 }
 function dispose(){
   if(disposed)return
   disposed=true;ready=group.visible=false
   job.return();cabJob?.return();cabJob=null;cab=standard=glazing=null;group.removeFromParent();group.clear()
   for(const r of resources)r.dispose()
   resources.clear();pivots.length=0;ground=serviceWheel=serviceBrake=serviceGlass=null;setRear(null)
 }
 return {group,get ready(){return ready},build,update,preheatCab,setRear,dispose}
}
CityGrandTourer.shell=shell
CityGrandTourer.roof=roof
host.CityGrandTourer=CityGrandTourer
})(typeof window==='undefined'?globalThis:window)
