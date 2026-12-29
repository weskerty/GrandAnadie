// MSG, Eighth Avenue. See research/gardenBowl.md for orientation, levels
// and the limits of the reconstruction. All heights are above street grade.
;(()=>{
 const {PI,sin,cos,tan,atan2,hypot,min,max,abs,floor,round,ceil,sqrt}=Math
 const TAU=2*PI,H=PI/2,both=[-1,1],cx=-2.803,cz=-.378
 const clamp=t=>max(0,min(1,t)),lerp=(a,b,t)=>a+(b-a)*t
 const kx=cos(.478),kz=sin(.478)
 // The two diagonal entrances share the registration of the occupied
 // facade in penn.js. u increases toward 32nd, v always points inside.
 const ex=-75.66+5.052+7.236*kz-.264*kx-cx,ez=33.829+7.236*kx+.264*kz
 const door=(s,u,v)=>[ex-kz*u+kx*v,s*(ez-kx*u-kz*v)]
 const entry=(s,u,v)=>{const [x,z]=door(s,u,v);return [x+cx,z+cz]}
 const shaft=(x,z)=>[(ez-abs(z))*kx-(x-ex)*kz,(ez-abs(z))*kz+(x-ex)*kx]
 // The playing floor is 52 feet above grade. The raked bowl uses the
 // same radius metric for tread surfaces, seat arrays and navigation.
 const court=52*.3048,rink=12.25,lip=12.802,row=.714,rise=.2735,rows=21
 const rim=lip+row*rows,deck=court+rise*rows,wall=31.35
 const slot=4.097,guard=.803,cross=11.163
 const radius=(x,z)=>hypot(max(abs(x)-rink,0),z)
 const stepHeight=r=>court+clamp((r-lip)/(rim-lip))*(deck-court)
 const treadHeight=r=>court+rise*max(0,min(rows,ceil((r-lip)/row)))
 const entryY=.127,first=3.624,last=35.994,tail=36.723,speed=.711,lane=.959
 const ramp=v=>entryY+clamp((v-first)/(last-first))*(deck-entryY)
 const sideOf=(x,z)=>z<0?-1:1
 const landing=(x,z)=>abs(x)<=rink?abs(abs(x)-slot):abs(z)
 const seats=[0,-3.675,-2.943,-2.211,-1.479,1.479,2.211,2.943,3.675]
 const suiteFloor=z=>deck+clamp((z-30.432)/2.44)*1.392
 function inSuite(x,z){
    const d=abs(x)
    if(z<30.432||z>38.294||d>6.286)return false
    if(z<32.874)return d<.881
    if(z<34.184&&d>.949&&d<4.211)return false
    if(z>36.302&&d>2.392)return false
    if(z>34.78&&d>5.505)return false
    return true
 }
 function floorAt(x,z){
    if(x>65.3||x< -74.7||abs(z)>64.94)return null
    if(x< -27.74&&abs(z)>20.281){
       const [u,v]=shaft(x,z)
       if(v>=-1.162&&v<tail&&abs(u)<5.148){
          if(v<0)return abs(u)<1.77?entryY*clamp((v+1.162)/1.162):null
          if(v<2.786)return entryY
          if(abs(u)<2.134)return ramp(v)
       }
    }
    if(abs(x)<6.655&&z>=30.432&&z<38.699&&(abs(x)<.885||z>=32.874))return suiteFloor(z)
    const r=radius(x,z)
    return r<cross-.628||r>wall+.273?null:stepHeight(r)
 }
 function walk(x,z){return floorAt(x-cx,z-cz)}
 function block(x,z){
    if(x>62.51||x< -76.494||abs(z-cz)>64.89)return false
    const X=x-cx,Z=z-cz
    if(X< -27.7&&abs(Z)>20.245){
       const [u,v]=shaft(X,Z),w=abs(u)
       if(v>-.443&&v<tail&&w<5.571){
          if(v<.403)return w>1.188
          if(v<2.661)return w>4.295
          if(w<=2.335)return abs(w-lane)>.554
          if(v<33.034)return true
       }
       if(v>-.283&&v<7.188&&u> -6.468&&u<11.028)return true
    }
    if(inSuite(X,Z))return false
    if(Z>30.43&&Z<31.364&&abs(X)>.881&&abs(X)<1.175)return true
    const r=radius(X,Z)
    if(r>wall)return X*X+Z*Z<64.56**2||x>=-75.61&&x<=-49&&abs(Z)<35.12
    if(r>rim+.109)return false
    if(r>lip-.146)return landing(X,Z)>guard
    return r<cross
 }
 function carrier(k,b){
    const c=cos(b.ry),s=sin(b.ry),Y=k.height?.(b.x,b.z)??13.8
    return function move(X,Z,eye,dt,translate){
       const dx=X-b.x,dz=Z-b.z
       if(dx> -25||dx< -75||abs(dz)<17||abs(dz)>48)return false
       const x=dx*c-dz*s-cx,z=dz*c+dx*s-cz
       const [u,v]=shaft(x,z)
       if(v<2.647||v>tail+.041||abs(abs(u)-lane)>.598||abs(eye-Y-ramp(v)-1.655)>.583)return false
       const sign=sideOf(x,z),dir=u<0?1:-1
       if(dir>0?v>tail+.017:v<2.657)return false
       const travel=dt*dir*speed
       translate((kx*c-sign*kz*s)*travel,(-kx*s-sign*kz*c)*travel)
       return true
    }
 }
 // The aisle is usable in both directions. Each featured chair is at
 // the immediate edge of a clear lane, with a reserved seat in front.
 const sr=lip+row*14.56
 const seat={site:'gardenBowl',name:'Section 107',x:cx+2.742,z:cz-sr,
    gate:[cx+slot,cz-sr,stepHeight(sr)],eye:treadHeight(sr)+1.259,
    yaw:atan2(-2.742,-sr),pitch:.074,fov:79}
 // Choose the aisle end of 112. On the exact centre line the near
 // stanchion would mask the jump circle and the opposite basket.
 const wr=rim-row*.5,wgap=.837/wr,wn=floor((PI*.25-2*wgap)*wr/.548)
 const wa=wgap+10.5*(PI*.25-2*wgap)/wn,wx=-rink-wr*cos(wa),wz=wr*sin(wa)
 const west={seat:{site:'gardenBowl',name:'Section 112',x:cx+wx,z:cz+wz,
    gate:[cx-rink-(rim+.747)*cos(wa),cz+(rim+.747)*sin(wa),deck],eye:deck+1.286,
    yaw:atan2(-wx,wz),pitch:.037,fov:59}}
 const club={seat:{site:'gardenBowl',name:'Garden suite',x:cx+1.479,z:cz+33.512,
    eye:deck+1.392+1.323,gate:[cx+.486,cz+33.553,deck+1.392],yaw:-.045,pitch:-.091,fov:62}}
 const L=window.Landmarks||={},registry=new WeakMap()
 const navy=0x0b1421,black=0x080b11,iron=0x343a44,steel=0x81899a,bright=0xd6e2ed,
    warm=0xffebbf,blue=0x054f9f,orange=0xff7023,indigo=0x16284c
 function material(T,name,opt={},portal=false){
    const m=new T.MeshBasicMaterial({fog:false,toneMapped:false,side:T.DoubleSide,...opt})
    m.name='Garden · '+name;m.userData.noShadow=true;m.userData.portal=portal
    return m
 }
 // Baked vertical falloff keeps the stands in shadow independent of
 // the outdoor clock. Quads share templates with the dynamic game rig.
 function kit(k){
    const {T}=k,mat=material(T,'bowl',{vertexColors:true}),portal=material(T,'lobby',{vertexColors:true},true)
    const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
    const tint=new T.Color(),euler=new T.Euler(),q=new T.Quaternion(),matrix=new T.Matrix4(),scale=new T.Vector3(),point=new T.Vector3()
    const c=new T.BufferAttribute(new Float32Array(72),3),d=new T.BufferAttribute(new Float32Array(12),3)
    cube.setAttribute('color',c);quad.setAttribute('color',d)
    quad.setIndex([0,1,2,0,2,3])
    const weights=[]
    for(let i=0;i<24;i++){
       const n=cube.attributes.normal,p=cube.attributes.position
       weights.push((.689+.282*n.getY(i)+.088*n.getX(i)+.039*n.getZ(i))*(p.getY(i)<0?.746:1))
    }
    function B(x,y,z,w,h,l,color,a=0,b=0,g=0,m=mat){
       tint.set(color)
       for(let i=0;i<24;i++){
          const v=weights[i]
          c.setXYZ(i,tint.r*v,tint.g*v,tint.b*v)
       }
       matrix.compose(point.set(x,y,z),q.setFromEuler(euler.set(b,a,g,'YXZ')),scale.set(w,h,l))
       k.add(cube,m,matrix)
    }
    function R(x,y,z,X,Y,Z,d,h,color,m=mat){
       const u=X-x,v=Z-z
       B((x+X)*.5,(y+Y)*.5,(z+Z)*.5,d,h,hypot(u,v,Y-y),color,atan2(u,v),-atan2(Y-y,hypot(u,v)),0,m)
    }
    function Q(p,color=0xffffff,m=mat,U=0,V=0,u=1,v=1){
       const a=quad.attributes
       if(!Array.isArray(color))tint.set(color)
       for(let i=0;i<4;i++){
          const t=p[i]
          a.position.setXYZ(i,t[0],t[1],t[2])
          if(Array.isArray(color))tint.set(color[i])
          d.setXYZ(i,tint.r,tint.g,tint.b)
       }
       a.uv.array.set(Array.isArray(U)?U:[U,V,u,V,u,v,U,v])
       quad.computeVertexNormals();k.add(quad,m)
    }
    function panel(x,y,z,w,h,m,U=0,V=0,u=1,v=1,col=0xffffff){
       Q([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],col,m,U,V,u,v)
    }
    function tiles(x,z,X,Z,y,c,m=mat){
       Q([[x,y,Z],[X,y,Z],[X,y,z],[x,y,z]],c,m)
    }
    function dispose(){cube.dispose();quad.dispose()}
    return {B,Q,R,panel,tiles,mat,portal,dispose,k,T,phase:k.phases||((...a)=>a.forEach(fn=>fn())),G:k.group}
 }
 const phrases=[
    'MADISON SQUARE GARDEN','THE WORLD’S MOST FAMOUS ARENA','NEW YORK','THE GARDEN',
    'GARDEN CONCOURSE','↑   SECTIONS 101  –  120','EXIT    8TH AVENUE','ESCALATOR   •   UP',
    'CHASE ENTRANCE   C','CHASE ENTRANCE   B','TONIGHT   /   BASKETBALL','NEW YORK   •   BROOKLYN',
    'SEASON TICKETS','NORTH   /   CHASE BRIDGE','SOUTH   /   CHASE BRIDGE','GARDEN SUITES',
    'DEFENSE!','MAKE SOME NOISE','STAND UP NEW YORK','MADISON SQUARE GARDEN  •  NYC',
    '01       10       12       15       19       22       24       33       613',
    'HOME OF NEW YORK BASKETBALL','←    111     •     110    →','←    114     •     113    →',
    'EXIT    C','EXIT    B','THE BRIDGE','WELCOME TO NEW YORK',
    '10','1994','1970','1973',
    'ONE  /  HUNDRED  &  SEVENTEEN','SUITE    17','VISITORS','HOME',
    'TICKETS','GUEST SERVICES','RETURN    •    8TH AVENUE','EXIT',
    'CHASE','WORLD CHAMPIONS','UP','DOWN',
    '←   107   →','←   112   →','←   117   →','LIVE'
 ]
 const icons=new WeakMap()
 function artwork(a){
    const {k,T,phase}=a,key=k.shared||k
    const old=icons.get(key)
    if(old){a.signs=old;return}
    const lines=16,W=1024,H=768,w=384,h=48
    const used=phrases.map((s,i)=>[s,i%lines*h,i<16?0:i<32?384:768,i<32?w:256])
    let c
    const map=k.tex(W,H,g=>{c=g})
    const m=material(T,'lettering',{map,alphaTest:.35,vertexColors:true})
    const l=material(T,'wayfinding',{map,alphaTest:.35,vertexColors:true},true)
    a.signs={m,l}
    for(let i=0;i<used.length;i+=8)phase(function legends(){
       for(const [s,y,x,w] of used.slice(i,i+8)){
          c.textAlign='center';c.textBaseline='middle';c.fillStyle='white'
          c.font='900 35px Arial'
          const sw=c.measureText(s).width
          c.save();c.translate(x+w/2,y+24)
          c.scale((w-8)/max(1,sw),1);c.fillText(s,0,1);c.restore()
       }
       if(i+8>=used.length){map.needsUpdate=true;icons.set(key,{m,l})}
    })
 }
 function legend(a,n,x,y,z,w,h,tone=0xffffff,door=false){
    const W=n>=32?256:384,left=n<16?0:n<32?384:768,row=n%16
    a.panel(x,y,z,w,h,door?a.signs.l:a.signs.m,(left+1)/1024,1-(row+.95)/16,(left+W-1)/1024,1-(row+.05)/16,tone)
 }
 function entryWork(a,s){
    const {B,Q,R,G,portal:m,k,T}=a
    const box=(x,y,z,w,h,l,col,rx=0)=>B(x,y,z,w,h,l,col,0,rx,0,m)
    const run=(x,y,z,X,Y,Z,d,h,col)=>R(x,y,z,X,Y,Z,d,h,col,m)
    const sign=(i,x,y,z,w,h,c)=>legend(a,i,x,y,z,w,h,c,true)
    const plane=(x,z,X,Z,y,col)=>a.tiles(x,z,X,Z,y,col,m)
    const light=0xfef5d6,band=0x164280,slate=0x424b5a
    // +u increases toward the centre of the block. Both landings use
    // the same path, speed and travel direction as their tread shaders.
    box(0,.039,-1.33,10.179,.176,2.66,0x939aa3)
    Q([[-1.596,.008,1.162],[1.596,.008,1.162],[1.596,.127,.001],[-1.596,.127,.001]],0x6a6e72,m)
    for(let t of both){
       box(t*5.092,2.137,-1.381,.319,4.351,2.807,0x57616e)
       box(t*3.526,2.13,-2.778,2.956,4.29,.233,0x526074)
       box(t*3.548,1.883,-2.624,2.716,3.224,.107,navy)
       box(t*3.548,1.959,-2.541,2.483,2.947,.073,indigo)
       sign(t<0?10:21,t*3.548,2.844,-2.496,2.187,.249,warm)
       sign(t<0?11:3,t*3.548,.92,-2.495,2.141,.199,bright)
       for(let j=-4;j<=4;j++){
          const x=t*3.548+j*.215
          box(x,1.753,-2.475,.181,.972-abs(j)*.146,.08,j%2?blue:orange)
       }
       for(let j=0;j<3;j++){
          box(t*4.879,1.929,-.49-.866*j,.121,3.357,.773,slate)
          box(t*4.785,1.95,-.927-.865*j,.113,3.331,.039,light)
       }
    }
    box(0,4.079,-1.415,10.418,.223,3.173,0x303a47)
    box(0,3.616,-2.641,4.612,.72,.325,band)
    sign(5,0,3.622,-2.467,3.639,.401,light)
    for(let j=-9;j<=9;j++)box(.531*j,3.962,-1.322,.068,.13,2.322,j%3===1?0xfff7d8:steel)
    for(let j=-2;j<=2;j++)box(1.536*j,.142,-1.244,.011,.017,2.249,iron)
    for(let i=0;i<4;i++)box(0,.143,-.386-i*.603,8.856,.011,.012,iron)
    box(0,.161,-.812,3.014,.038,.986,0x242835)
    // Split the flights at each change in slope. A narrow strip of the
    // tread comb overlaps the fixed floor at the top and bottom.
    const profile=[[2.666,entryY],[first,entryY],[last,deck],[tail,deck]]
    for(let i=1;i<profile.length;i++){
       const [v,y]=profile[i-1],[V,Y]=profile[i],trim=i===2?.031:0
       for(let end of both){
          const x=(i===2?2.158:2.13)*end
          run(x,y+1.962,-v,x,Y+1.962,-V,.224,4.779,0x424954)
          run(x*.949,y+1.446,-v,x*.949,Y+1.446,-V,.08,.089,0xe3bb73)
          run(x*.955,y+2.207,-v,x*.955,Y+2.207,-V,.079,.93,0x1b3657)
          run(x*.95,y+2.769,-v,x*.95,Y+2.769,-V,.069,.029,0x80b4ce)
       }
       for(const p of [-1.836,0,1.836]){
          run(p,y+.413,-v,p,Y+.413,-V,.333+trim,1.093,slate)
          run(p,y+.183,-v,p,Y+.183,-V,.461+trim,.414,0x838893)
          run(p,y+.876,-v,p,Y+.876,-V,.439+trim,.175,0x9eabbd)
          run(p,y+1.021,-v,p,Y+1.021,-V,.247+trim,.133,black)
       }
       run(0,y-.244,-v,0,Y-.244,-V,4.3,.217,black)
       run(0,y+3.674,-v,0,Y+3.674,-V,4.33,.272,0x252d39)
       for(let j=-4;j<=4;j++)run(j*.441,y+3.488,-v,j*.441,Y+3.488,-V,.071,.109,j%3===0?warm:iron)
    }
    for(let j=0;j<17;j++){
       const v=4.029+j*1.944,y=ramp(v)
       box(0,y+3.232,-v,4.071,.113,.163,j%2?0xdde5f9:iron)
       for(let end of both)box(end*1.978,y+2.109,-v,.083,2.164,.091,steel)
    }
    for(let dir of both){
       const x=lane*dir*s
       box(x,.141,-2.594,1.483,.039,.218,0xd8af56)
       // Signs are attached to the solid outside end caps.
       const end=x*1.899
       box(end,.56,-2.683,.447,1.078,.196,0x464e5c)
       box(end,.86,-2.543,.401,.241,.098,dir>0?0x2e9769:0xba3529)
       sign(dir>0?42:43,end,.86,-2.483,.334,.161,0xffffff)
       const run=tail-2.66,n=117,pitch=run/n
       const geo=new T.BoxGeometry(1,1,1)
       const color=new T.BufferAttribute(new Float32Array(72),3),paint=new T.Color()
       for(let j=0;j<24;j++){
          paint.set(geo.attributes.normal.getY(j)>.5?0x6c7784:0x2a303a)
          color.setXYZ(j,paint.r,paint.g,paint.b)
       }
       geo.setAttribute('color',color)
       if(!a.comb){a.comb=m.clone();a.comb.name='Garden · treads';k.inMotion?.(a.comb)}
       const treads=new T.InstancedMesh(geo,a.comb,n*2)
       treads.name='Garden · '+(dir>0?'ascend':'descend')
       treads.instanceMatrix.setUsage(T.DynamicDrawUsage)
       const frame=k.frame().clone(),M=new T.Matrix4(),L=new T.Matrix4()
       treads.userData.gardenMotion=time=>{
          for(let j=0;j<n;j++){
             const v=2.66+((j+.5)*pitch+dir*(time*speed%run)+run)%run,y=ramp(v)
             M.makeScale(1.414,.251,pitch-.003).setPosition(x,y-.126,-v)
             treads.setMatrixAt(j*2,L.multiplyMatrices(frame,M))
             M.makeScale(1.371,.018,.028).setPosition(x,y-.004,-v+.118)
             treads.setMatrixAt(j*2+1,L.multiplyMatrices(frame,M))
          }
          treads.instanceMatrix.needsUpdate=true
       }
       treads.userData.gardenMotion(0)
       for(let j=0;j<n;j++){
          treads.setColorAt(j*2,paint.set(0xf9fbff))
          treads.setColorAt(j*2+1,paint.setRGB(2.46,1.879,.388))
       }
       treads.computeBoundingSphere();treads.boundingSphere.radius+=.754
       treads.castShadow=treads.receiveShadow=false
       geo.addEventListener('dispose',()=>treads.dispose())
       k.parent.add(treads)
    }
    for(const v of [12.61,25.61,35.19]){
       const y=ramp(v)
       box(0,y+2.864,-v,3.965,.653,.24,navy)
       sign(v>30?4:0,0,y+2.873,-v+.126,3.482,.293,0xffedba)
       G(0,y+2.864,-v-.126,PI,()=>sign(s<0?24:25,0,0,0,2.141,.319,0xf4e8b8))
    }
 }
 // Seats follow the straight sidelines and two semicircular ends.
 // The main aisle breaks at the actual end of each escalator comb.
 function arc(s,a,r,y){return [s*(rink+r*cos(a)),y,r*sin(a)]}
 function band(a,r,y,R,Y,c,n=44){
    for(let s of both){
       a.Q([[-rink,y,s*r],[rink,y,s*r],[rink,Y,s*R],[-rink,Y,s*R]],c)
       for(let i=0;i<n;i++){
          const p=PI*i/n-H,q=PI*(i+1)/n-H
          a.Q([arc(s,p,r,y),arc(s,q,r,y),arc(s,q,R,Y),arc(s,p,R,Y)],c)
       }
    }
 }
 function ringFloor(a){
    const {Q,R,B,G}=a
    const deckTone=[0x4d5058,0x515360,0x242a39,0x202535]
    for(let s of both){
       Q([[-rink,deck,s*rim],[rink,deck,s*rim],[rink,deck,s*wall],[-rink,deck,s*wall]],deckTone)
       const cuts=[0]
       for(let j=1;j<23;j++)if(abs(j*H/23-.867)>.126)cuts.push(j*H/23)
       cuts.push(.8014,.846,.889,.9337,H);cuts.sort((p,q)=>p-q)
       for(let t of both)for(let j=1;j<cuts.length;j++){
          const p=cuts[j-1],q=cuts[j],gate=s<0&&p>=.8014&&q<=.9337
          const edge=r=>gate?((-rink-ex)*kx+ez*kz-tail+.005)/(kx*cos(r)+kz*sin(r)):wall
          Q([arc(s,p*t,rim,deck),arc(s,q*t,rim,deck),arc(s,q*t,edge(q),deck),arc(s,p*t,edge(p),deck)],deckTone)
          if(!gate){
             const base=(h,r=wall)=>[arc(s,p*t,r,h),arc(s,q*t,r,h)]
             Q([...base(deck-.083),...base(deck+3.789).reverse()],[0x161a27,0x141724,0x393946,0x343744])
             R(...arc(s,p*t,wall-.048,deck+2.418),...arc(s,q*t,wall-.048,deck+2.418),.081,.048,0xe2cbb0)
             if(j%5===0){
                const [x,,z]=arc(s,p*t,wall-.124,deck)
                G(x,deck,z,atan2(-s*cos(p),-sin(p*t)),()=>{
                   B(0,1.245,0,2.222,2.493,.175,navy)
                   legend(a,39,0,2.148,.093,.643,.228,0x8fe9ae)
                   for(let d of both){
                      B(d*.528,.966,.127,1.013,1.925,.098,0x373f4f)
                      B(d*.53,.898,.218,.837,.077,.11,steel)
                   }
                })
             }
          }
       }
       // Sideline suite boxes. One opening leads to the south lounge.
       for(let dir of both){
          const u=s>0?6.627:0
          const x=dir*(u+rink)*.5
          B(x,deck+1.65,s*(wall+.128),rink-u,3.346,.249,0x161f2c)
          B(x,deck+.457,s*(wall-.006),rink-u,.918,.103,0x343744)
          if(s>0){
             B(dir*3.854,deck+.457,wall-.006,5.746,.918,.103,0x343744)
             B(dir*3.854,deck+.946,wall-.059,5.746,.077,.073,0x876849)
          }
          B(x,deck+.946,s*(wall-.059),rink-u,.077,.073,0x876849)
          for(let i=1;i<8;i++){
             const X=dir*(i*1.584)
             if(s>0&&i<5)continue
             B(X,deck+1.836,s*(wall-.096),1.489,1.521,.046,0x242c3d)
             B(X,deck+2.471,s*(wall-.13),1.386,.032,.047,0x8d7059)
             B(X,deck+1.131,s*(wall-.132),1.49,.054,.082,0x4f5258)
          }
       }
       G(0,deck,s*(wall-.088),s<0?0:PI,()=>{
          B(0,s<0?2.846:3.636,0,13.323,s<0?.648:.385,.197,black)
          legend(a,s<0?44:46,0,s<0?2.848:3.636,.107,3.144,.318,0xe6eaf5)
       })
    }
    for(let s of both){
       const [x,z]=door(s,0,tail)
       G(x,deck,z,-H+s*.478,()=>{
          B(0,2.826,-.223,4.561,.842,.24,navy)
          legend(a,s<0?22:23,0,2.83,-.094,3.345,.443,warm)
          G(0,2.827,-.363,PI,()=>legend(a,s<0?24:25,0,0,0,2.016,.413,0xf2e598))
          for(let t of both){
             B(t*2.088,1.322,.014,.231,2.657,.561,0x626675)
             B(t*2.088,1.839,-.283,.121,.644,.052,0xffebbf)
          }
       })
    }
 }
 function trim(a){
    const {B,Q,R,G}=a,F=court,D=deck
    band(a,rim-.052,D+.009,rim+.069,D+.009,0xd1bb81)
    band(a,lip-.124,F+.004,lip-.033,F+.004,0x918369)
    band(a,cross-.338,F,cross-.338,F+.732,[0x141c2a,0x141c2a,0x26354c,0x26354c])
    band(a,cross-.362,F+.742,cross-.285,F+.742,0x626c78)
    const hem=[0x191c26,0x1d2026,0x262d3a,0x1a1f29]
    for(let s of both){
       Q([[-rink,F,s*8.52],[rink,F,s*8.52],[rink,F,s*lip],[-rink,F,s*lip]],hem)
       for(let i=0;i<53;i++){
          const p=PI*i/53-H,q=PI*(i+1)/53-H
          const f=t=>arc(s,t,lip,F)
          // Keep a rectangular opening all the way around the apron.
          const inside=t=>arc(s,t,min(4.043/max(.0001,cos(t)),8.52/max(.0001,abs(sin(t)))),F)
          Q([inside(p),inside(q),f(q),f(p)],hem)
       }
    }
    // Muted aisle lighting and intermittent tube rails. The broad
    // crosswalk and both turns at the gate are kept clear of rails.
    for(let end of both)for(let x of [0,slot,-slot]){
       const base=x?[x,0,end*lip]:[end*(rink+lip),0,0]
       const turn=x?(end<0?PI:0):end*H
       G(...base,turn,()=>{
          for(let j=0;j<rows;j++){
             const z=j*row,y=F+(j+1)*rise
             for(let side of both)B(side*.721,y+.005,z+.133,.062,.007,.124,j%4===1?0xead1a4:steel)
             if(j%5===2&&j<rows-2){
                const d=j%2===0?-.926:.926
                const start=z+.161
                for(let i of [0,2])B(d,y+i*rise+.393,start+i*row,.036,.811,.046,0x697484)
                R(d,y+.807,start,d,y+rise*2+.807,start+2*row,.043,.047,0x9099a7)
             }
          }
       })
    }
 }
 function lounge(a){
    const {B,Q,G,tiles}=a
    const oak=0x895641,leather=0x282f39,brass=0xc29664,pane=0x292e3b,d=deck,h=deck+1.392
    // Lift the south suite above the back row. Eight steps lead
    // from the concourse to the aisle beside the two sofa bays.
    for(let j=0;j<8;j++){
       const z=30.432+j*.305
       B(0,d+(j+1)*.174-.121,z+.1525,1.948,.242,.305,oak)
       B(0,d+(j+1)*.174+.005,z+.071,1.932,.009,.039,brass)
    }
    for(let t of both){
       B(t*.971,d+.647,30.511,.065,1.276,.066,brass)
       B(t*.971,d+1.834,32.732,.065,1.142,.066,brass)
       a.R(t*.971,d+1.263,30.511,t*.971,d+2.419,32.732,.069,.067,brass)
    }
    B(0,h-.164,35.749,12.932,.328,5.754,0x705042)
    for(let t of both){
       B(t*3.773,h-.114,32.052,5.619,.228,1.64,pane)
       B(t*6.619,h+1.267,34.888,.236,2.647,7.354,0x332930)
       B(t*6.512,h+1.213,34.991,.217,2.236,7.147,0x674330)
       B(t*6.37,h+1.403,34.671,.144,.747,4.783,0x19202b)
       for(let i=0;i<5;i++)B(t*6.272,h+1.407,32.83+i*.911,.086,.638,.747,i%2?0x503932:0x594a41)
       B(t*4.177,h+.47,37.458,3.334,.947,1.857,oak)
       B(t*4.173,h+.951,37.462,3.496,.103,2.007,0xbeb0a1)
       for(let i=0;i<12;i++){
          const x=t*(2.793+i*.253)
          B(x,h+.466,36.497,.088,.849,.049,0x47302a)
          if(i%3!==0){
             B(x,h+1.129,37.218,.098,.254,.102,i%2?0x2e4345:0x79473a)
             B(x,h+1.314,37.218,.046,.123,.044,0xd9d8cb)
             B(x,h+1.143,37.145,.096,.094,.049,i%2?0xe7e1c3:orange)
          }
       }
       B(t*4.279,h+1.713,38.219,3.318,1.213,.139,black)
       B(t*4.281,h+1.782,38.124,3.144,.993,.121,0x283646)
       for(let j=0;j<4;j++){
          const x=t*(3.025+j*.829)
          B(x,h+1.754,38.039,.054,1.101,.073,brass)
          B(x,h+2.619,35.743,.121,.374,.103,brass)
       }
    }
    B(0,h+1.345,38.519,13.276,2.748,.217,leather)
    B(0,h+2.814,35.021,13.411,.159,7.227,pane)
    for(let i=-7;i<=7;i++)B(i*.865,h+2.671,35.021,.233,.131,6.881,i%3===0?0xf8dfbc:0x463533)
    B(0,h+1.421,38.327,4.843,1.897,.179,black)
    B(0,h+1.424,38.226,4.616,1.693,.044,blue)
    G(0,h+1.422,38.187,PI,()=>{
       legend(a,33,0,.232,0,2.401,.433,warm)
       legend(a,0,0,-.327,0,3.343,.283,0xe2d6c3)
    })
    for(let x of seats.slice(1)){
       B(x,h+.243,33.643,.364,.512,.368,black)
       B(x,h+.522,33.527,.647,.152,.669,0x654739)
       B(x,h+.816,33.865,.692,.768,.168,leather,0,.114)
       B(x,h+.942,33.772,.597,.432,.143,0x5d4338,0,.106)
       B(x,h+1.146,33.787,.639,.157,.211,0x372b29)
       for(let t of both){
          B(x+t*.303,h+.584,33.421,.058,.316,.453,iron)
          B(x+t*.306,h+.763,33.451,.087,.088,.613,oak)
       }
    }
 }
 // One fixed draw per seating tier. All spectator motion occurs in
 // the vertex path, including a staggered reaction to a made basket.
 const wardrobe=[0x232733,0x294173,0x223879,0xca6226,0x201e27,0x2a3135,0x304c84,0xb85516,
    0x3d3c49,0xe8dfce,0x626775,0x8d8492,0xbfc4c5,0x673745,0xed772a,0x384064,
    0x272733,0x463e3f,0x264eac,0x3d4858,0x204b6f,0x57646a,0x313843,0xeee9df]
 const skin=[0x6e3a24,0x995635,0xae6948,0xb57055,0xe4a178,0xefc3a6,0xeeb89f,0xd99568,0xdba382,0xcb9363]
 const hair=[0x191410,0x312327,0x38251b,0x75432a,0x150f12,0x24191a,0x837865,0xb47b3d,0x402913]
 function closeFans(profile){
    // Navy upholstered shells, seat pans, brackets and wood handles.
    profile(0,10,[[.232,.221,.039,-.176,0,.31],[.42,.258,.052,-.181,0,.39],
       [.806,.256,.067,-.226,0,.76],[.908,.227,.057,-.244,0,.91],[.951,.156,.027,-.259,0,.981],[.954,.001,.001,-.261,0,1]])
    profile(-1,10,[[.424,.208,.037,-.122,0,.768],[.817,.238,.05,-.191,0,.989],[.918,.181,.024,-.223,0,1]])
    profile(-2,4,[[.043,.127,.077,.017,0,.22],[.369,.141,.076,.017,0,.69]])
    profile(-1,8,[[.322,.216,.218,.01,0,.41],[.433,.258,.256,.017,0,.69],[.455,.239,.217,.029,0,.81],[.458,.011,.019,.023,0,.927]])
    for(let t of both){
       profile(-2,4,[[.236,.017,.045,.019,t*.242,.39],[.588,.024,.058,.049,t*.245,.619]])
       profile(-3,6,[[.568,.031,.178,.052,t*.246,.714],[.611,.044,.207,.064,t*.246,.971],[.626,.019,.167,.056,t*.246,1]])
       // The sitter's legs are independent of the reclining torso.
       profile(4,7,[[.091,.038,.057,.219,t*.126,.394],[.306,.059,.074,.228,t*.113,.586],
          [.481,.083,.12,.179,t*.124,.717],[.541,.098,.205,.087,t*.093,.89],[.612,.059,.108,.02,t*.083,.91]])
       profile(6,8,[[.009,.069,.113,.261,t*.132,.519],[.057,.067,.108,.257,t*.132,.84],[.126,.047,.069,.213,t*.13,1]])
    }
    // Profile changes direction around the waistband, shoulder and
    // jacket collar. Slightly different posture for every seed.
    profile(1,12,[[.431,.144,.089,.027,0,.373],[.528,.183,.14,.03,0,.497],[.655,.17,.133,.016,0,.719],
       [.72,.167,.132,.026,0,.789],[.812,.178,.132,.041,0,.868],[.901,.197,.128,.041,0,.971],
       [.946,.21,.117,.037,0,1],[.974,.165,.088,.035,0,.975],[.997,.083,.075,.037,0,.877],[1.01,.052,.064,.04,0,.712]])
    profile(7,9,[[.974,.088,.078,.032,0,.752],[.997,.089,.081,.032,0,.924],[1.01,.069,.066,.04,0,.849]])
    for(let t of both){
       profile(1,7,[[.622,.057,.052,.086,t*.219,.53],[.701,.064,.06,.056,t*.211,.633],
          [.83,.072,.071,.023,t*.196,.819],[.923,.074,.078,.031,t*.18,.972],[.963,.052,.039,.032,t*.162,.991]])
       profile(8,7,[[.621,.058,.063,.092,t*.219,.694],[.662,.049,.107,.138,t*.181,.771],[.733,.046,.076,.202,t*.121,.897]])
       profile(5,6,[[.706,.048,.061,.194,t*.113,.691],[.741,.048,.06,.19,t*.085,.887],[.779,.027,.044,.174,t*.06,.941]])
    }
    profile(5,8,[[.954,.061,.057,.041,0,.421],[1.052,.049,.057,.044,0,.643],[1.096,.063,.064,.058,0,.781]])
    profile(2,12,[[1.027,.033,.048,.109,0,.427],[1.063,.071,.091,.083,0,.73],
       [1.107,.088,.104,.074,0,.853],[1.148,.086,.119,.067,0,.91],[1.207,.084,.107,.068,0,.992],
       [1.248,.068,.09,.063,0,.928],[1.268,.036,.064,.056,0,.912]])
    for(let t of both){
       profile(2,6,[[1.084,.015,.016,.067,t*.08,.688],[1.119,.021,.021,.06,t*.089,.84],[1.152,.017,.018,.064,t*.088,.942]])
    }
    profile(2,7,[[1.092,.013,.011,.173,0,.633],[1.11,.016,.021,.185,0,.941],[1.148,.012,.017,.173,0,.92]])
    profile(3,12,[[1.071,.059,.033,.009,0,.553],[1.15,.106,.093,.017,0,.85],[1.199,.107,.132,.057,0,.921],
       [1.24,.094,.118,.062,0,.976],[1.268,.083,.092,.065,0,.998],[1.284,.041,.06,.067,0,1],[1.292,.004,.004,.055,0,1]])
    profile(9,12,[[1.181,.116,.138,.062,0,.893],[1.211,.118,.145,.067,0,1],[1.281,.092,.11,.057,0,.971],[1.31,.001,.001,.067,0,.99]])
    profile(9,8,[[1.192,.083,.062,.188,0,.676],[1.2,.087,.078,.188,0,.893],[1.204,.002,.002,.183,0,1]])
 }
 // Do not submit 17,000 detailed bodies. A moving, bounded window
 // swaps the nearest seat records into a single articulated mesh. The
 // rest of the bowl retains its inexpensive upper and lower profiles.
 function closeRange(a,source){
    const {k,T}=a,capacity=k.eco?96:178,geo=fanShape(T,true,true)
    const detail=new T.InstancedMesh(geo,a.fanMaterial,capacity)
    detail.name='Garden · neighbours'
    detail.matrixAutoUpdate=false;detail.matrix.copy(k.frame())
    detail.castShadow=detail.receiveShadow=false;detail.raycast=()=>{}
    detail.instanceMatrix.setUsage(T.DynamicDrawUsage)
    const attrs=['sweater','head','haircut'],slots=source.geometry.attributes
    for(const name of attrs)geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage))
    const nodes=source.instanceMatrix.array,n=source.count
    const chosen=new Int32Array(capacity),memo=new Float32Array(capacity),dist=new Float32Array(n)
    const order=new Uint16Array(n),sort=(i,j)=>dist[i]-dist[j]
    detail.boundingSphere=new T.Sphere(new T.Vector3(0,26,0),51)
    detail.count=0;geo.addEventListener('dispose',()=>detail.dispose())
    k.parent.add(detail)
    let lastX=1e4,lastZ=1e4,lastY=1e4
    a.replace=(x,z,y)=>{
       if((x-lastX)**2+(z-lastZ)**2+(y-lastY)**2<.549**2)return
       lastX=x;lastY=y;lastZ=z
       const occupied=detail.count,near=k.eco?5.967:8.126
       let count=0
       for(let i=0,j=12;i<n;i++,j+=16){
          const dx=x-nodes[j]
          if(dx>near||dx< -near)continue
          const dz=z-nodes[j+2],dy=(y-.834-nodes[j+1])*.871
          const d=dx*dx+dz*dz+dy*dy
          if(d>near*near)continue
          dist[i]=d;order[count++]=i
       }
       if(!count&&!occupied)return
       if(count>capacity){order.subarray(0,count).sort(sort);count=capacity}
       const prior=slots.haircut
       for(let j=0;j<occupied;j++)prior.setW(chosen[j],memo[j])
       detail.count=count
       for(let j=0;j<count;j++){
          const id=chosen[j]=order[j]
          memo[j]=prior.getW(id)
          const arr=detail.instanceMatrix.array
          for(let t=0;t<16;t++)arr[j*16+t]=nodes[id*16+t]
          for(const key of attrs){
             const A=slots[key]
             geo.attributes[key].setXYZW(j,A.getX(id),A.getY(id),A.getZ(id),A.getW(id))
          }
          prior.setW(id,-2)
       }
       prior.needsUpdate=true
       for(const key of attrs)geo.attributes[key].needsUpdate=true
       detail.instanceMatrix.needsUpdate=true
    }
 }
 function fanShape(T,close,detailed=false){
    const p=[],ids=[],idx=[]
    function profile(mode,segments,points){
       const first=p.length/3
       for(let j=0;j<points.length;j++){
          const [y,w,l,z,x,ao]=points[j]
          for(let i=0;i<segments;i++){
             const r=TAU*(i+.5)/segments
             p.push(x+w*sin(r),y,z+l*cos(r))
             ids.push(mode,ao*(.802+.124*cos(r)+.088*sin(r)),detailed?1:0)
             if(!j)continue
             const a=first+(j-1)*segments+i,b=first+(j-1)*segments+(i+1)%segments
             idx.push(a,b,a+segments,b,b+segments,a+segments)
          }
       }
    }
    if(detailed)closeFans(profile)
    else{
    // Folded backs stay in place even on empty seats.
    profile(0,4,[[.201,.346,.066,-.189,0,.296],[.874,.359,.071,-.239,0,.818],[.923,.314,.061,-.246,0,.991]])
    if(close){
       profile(0,4,[[.317,.32,.323,.027,0,.333],[.461,.32,.323,.027,0,.721],[.464,.001,.031,.027,0,.714]])
       profile(4,4,[[.121,.216,.116,.222,0,.31],[.486,.234,.124,.211,0,.772],[.571,.23,.269,.063,0,.849]])
    }
    profile(1,close?6:4,close?[[.415,.196,.161,-.017,0,.433],[.784,.211,.127,.023,0,.786],[.938,.248,.138,.042,0,.96],[1.025,.059,.073,.039,0,.936]]:
       [[.513,.219,.211,0,0,.425],[.961,.246,.149,.024,0,.919],[1.023,.001,.001,.032,0,1]])
    if(close)for(let side of both){
       profile(1,4,[[.627,.074,.076,.135,.217*side,.491],[.918,.083,.101,.041,.185*side,.874]])
       profile(5,4,[[.647,.051,.051,.133,.213*side,.594],[.74,.054,.051,.238,.121*side,.939]])
    }
    profile(2,close?6:4,[[.968,.062,.071,.073,0,.485],[1.117,.101,.12,.081,0,.926],[1.219,.086,.091,.081,0,1]])
    profile(3,close?6:4,[[1.129,.108,.104,.03,0,.647],[1.231,.119,.133,.063,0,.993],[1.294,.002,.002,.058,0,1]])
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('zone',new T.Float32BufferAttribute(ids,3))
    g.setIndex(idx);g.computeVertexNormals()
    return g
 }
 function fanKit(a){
    const {k,T}=a
    const m=material(T,'supporters')
    const pulse=a.pulse
    m.customProgramCacheKey=()=> 'garden-audience-6'
    m.onBeforeCompile=s=>{
       s.uniforms.courtTime=k.time||{value:0}
       s.uniforms.fanWave=pulse
       s.vertexShader=`
          attribute vec3 zone;
          attribute vec4 sweater,head,haircut;
          varying vec3 palette;
          varying vec3 face;
          uniform float courtTime;
          uniform float fanWave;
       `+s.vertexShader.replace('#include <begin_vertex>',`
          vec3 transformed=position;
          float pose=haircut.a;
          vec3 shade=vec3(.025,.052,.098);
          face=vec3(0.);
          if(zone.x<-.5){
             shade=zone.x< -2.5?vec3(.184,.098,.056):zone.x< -1.5?vec3(.032,.035,.041):vec3(.061,.093,.162);
          }
          if(zone.x>.5){
             if(pose<0.)transformed=vec3(0.);
             else{
               float b=sin(courtTime*.764+18.*pose);
               float cheer=fanWave*fanWave*max(.0,sin(courtTime*6.42+3.27*pose));
               float f=max(.0,(position.y-.42)*1.125);
               transformed.y=.417+head.w*(position.y-.417)+f*(.009*b+.153*cheer);
               transformed.x+=f*(.016*b+.035*pose);
               transformed.z+=f*(.018*b+.117*pose-.087*cheer);
               shade=zone.x<1.5?sweater.rgb:zone.x<2.5?head.rgb:zone.x<3.5?haircut.rgb:zone.x<4.5?vec3(.036,.041,.058):head.rgb;
               if(zone.x==6.)shade=pose>.667?vec3(.361,.337,.266):vec3(.024,.018,.011);
               if(zone.x==7.)shade=mix(sweater.rgb,vec3(.136,.20,.31),.44);
               if(zone.x==8.)shade=pose>.492?sweater.rgb:head.rgb;
               if(zone.x==9.)shade=pose>.253?vec3(.36,.097,.023):pose>.173?vec3(.086,.073,.081):vec3(.021,.094,.262);
               if(zone.x==2.){
                  face=position;
                  transformed.x+=.033*b;
               }
               if(zone.x==3.){
                  transformed.x+=.033*b;
                  transformed.y-=(.061+.227*pose)*step(.693,pose)*(1.-smoothstep(.04,.124,position.z))*(1.-smoothstep(1.169,1.224,position.y));
                  transformed.x+=.005*sin(223.*position.y+113.*position.x)*pose;
                  transformed.z+=.008*pose;
                  transformed.x*=1.079+.09*step(.79,pose);
               }
               if(zone.x==9.){
                  if(pose>.293)transformed=vec3(0.);
                  else{transformed.x+=.033*b;transformed.x*=1.133;transformed.y+=.013;transformed.z=.061+1.052*(transformed.z-.061);}
               }
               transformed.x*=.907+.204*pose;
               if(zone.z>.5){
                  float yaw=.363*sin(15.*pose+.36*courtTime)+.191*sin(19.*pose);
                  if(zone.x==2.||zone.x==3.||zone.x==9.){
                     transformed.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*transformed.xz;
                  }
                  float weight=.723+.381*max(0.,normal.y-.12*normal.x+.31*normal.z);
                  shade*=weight;
                  if(zone.x==1.){
                     float seam=.98-.096*step(.37,sin(202.*position.y+16.*position.x));
                     shade*=mix(seam,1.,position.y);
                     if(pose>.61&&pose<.85){
                        float stripe=1.-smoothstep(.004,.011,abs(position.y-.813));
                        shade=mix(shade,vec3(.41,.42,.45),stripe);
                     }
                  }
               }
             }
          }
          if(pose< -1.5)transformed=vec3(0.);
          vec3 emissive=shade*(vec3(.723,.687,.711)+.31*fanWave*vec3(.46,.27,.162));
          palette=(emissive+vec3(.007,.011,.024))*zone.y*sweater.a;
       `)
       s.fragmentShader='varying vec3 palette; varying vec3 face;\n'+s.fragmentShader.replace('#include <color_fragment>',`
          diffuseColor.rgb=palette;
          if(face.z>.132){
             vec2 eye=vec2(abs(face.x)-.033,face.y-1.141);
             float aa=clamp(fwidth(eye.x),.004,.024);
             diffuseColor.rgb*=.82+.18*smoothstep(.007,.016+aa,length(eye));
             diffuseColor.rgb*=.52+.48*smoothstep(.002,.006+aa,length(eye));
             diffuseColor.rgb*=.721+.279*smoothstep(.004,.011+aa,length(vec2(.336*face.x,face.y-1.069)));
          }
       `)
    }
    k.inMotion?.(m,'zone.x>.5&&fanWave>.12')
    a.fanMaterial=m
 }
 function stands(a,upper){
    const {k,T,phase}=a
    const N=upper?23:rows,beg=upper?31.684:lip,d=upper?.673:row,height=upper?.509:rise,
       start=upper?deck+3.867:court,col=upper?0x181c2a:0x2b3242
    const rand=k.rng(upper?206317:107117),M=new T.Matrix4(),C=new T.Color()
    const crowd=[],shade=[],heads=[],haircuts=[]
    function color(arr,table,t){
       const i=floor(rand()*table.length)
       C.set(table[i]);arr.push(C.r,C.g,C.b,t)
    }
    function fan(x,y,z,yaw,glow,prob=.899,empty=false){
       crowd.push(x,y,z,yaw)
       color(shade,wardrobe,glow*(.723+.442*rand()))
       color(heads,skin,.893+.171*rand())
       color(haircuts,hair,empty||rand()>prob?-1:rand())
    }
    function section(index){
       const r=beg+index*d,R=r+d,y=start+(index+1)*height
       const bright=upper?.086+rand()*.039:.199+.312*(1-index/N)
       const back=(r+R)*.5
       band(a,r,y-height,r,y,[0x070a11,0x070a11,col,col])
       band(a,r,y,R,y,[col,col,0x151a27,0x151822])
       const width=upper?(k.eco?.697:.558):.548
       for(let s of both){
          for(let n of [-1,0,1]){
             const mid=n*8.167,count=floor(6.11/width+.24)
             for(let j=0;j<count;j++){
                const x=mid+(j+.5-count/2)*width
                const reserved=!upper&&(s<0&&abs(x-2.742)<.59&&index>=12&&index<=15||s>0&&abs(x)<4.64&&index===20)
                fan(x,y,back*s,s>0?PI:0,bright,.926,reserved)
             }
          }
          for(let l=-2;l<=1;l++){
             const gap=.837/back,n=floor((PI*.25-2*gap)*back/width)
             for(let j=0;j<n;j++){
                const alpha=l*PI/4+gap+(j+.5)*(PI*.25-2*gap)/n
                const [x,,z]=arc(s,alpha,back,y)
                const reserved=!upper&&s<0&&abs(alpha-wa)<.047&&index>=18
                fan(x,y,z,atan2(-s*cos(alpha),-sin(alpha)),bright,.897,reserved)
             }
          }
       }
    }
    for(let j=0;j<N;j+=3)phase(function seating(){
       for(let i=j;i<min(j+3,N);i++)section(i)
    })
    if(!upper)phase(function baseline(){
       for(let s of both){
          for(let j=0;j<3;j++)for(let i=-22;i<=22;i++){
             if(!i||s<0&&j===0&&abs(i)<7)continue
             fan(i*.557,court,(8.975+j*.671)*s,s>0?PI:0,.87,.921)
          }
          for(let j=0;j<7;j++)for(let i=-13;i<=13;i++){
             if(abs(i)<2&&j<3)continue
             const x=17.194+j*.657,z=i*.566
             if(hypot(x-rink,z)<10.387)fan(x*s,court,z,-H*s,.696,.94)
          }
          for(let j=0;j<2;j++)for(let i=-47;i<=47;i++){
             if(i%14===0)continue
             fan(i*.701,35.427+.56*j,s*(24.662+j*.921),s>0?PI:0,.154,.684)
          }
       }
    })
    phase(function audience(){
       const geo=fanShape(T,!upper),n=crowd.length/4
       const people=new T.InstancedMesh(geo,a.fanMaterial,n)
       people.name=upper?'Garden · gallery':'Garden · lower bowl'
       people.matrixAutoUpdate=false;people.matrix.copy(k.frame())
       people.castShadow=people.receiveShadow=false
       for(const [name,arr] of [['sweater',shade],['head',heads],['haircut',haircuts]])
          geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(arr),4))
       for(let j=0;j<n;j++){
          const i=j*4
          M.makeRotationY(crowd[i+3]);M.setPosition(crowd[i],crowd[i+1],crowd[i+2]);people.setMatrixAt(j,M)
       }
       people.boundingSphere=new T.Sphere(new T.Vector3(0,27,0),upper?65:51)
       people.raycast=()=>{}
       geo.addEventListener('dispose',()=>people.dispose())
       k.parent.add(people)
       if(!upper){geo.attributes.haircut.setUsage(T.DynamicDrawUsage);phase(function ringside(){closeRange(a,people)})}
       a.n+=n;a.fans+=haircuts.reduce((n,v,i)=>n+(i%4===3&&v>=0?1:0),0)
    })
 }
 function gallery(a){
    const {G,Q,B,R,phase}=a,top=deck+3.867
    const gold=0xffce89
    band(a,wall,deck+3.58,31.684,top,0x0b1018)
    band(a,31.684,top,31.684,top+1.024,0x141828)
    band(a,wall-.062,deck+3.293,wall-.062,deck+3.626,0x202d49)
    band(a,wall-.128,deck+3.31,wall-.128,deck+3.364,0x95b3fc)
    band(a,47.163,top+23*.509,47.163,42.302,0x0d111d)
    // Shallow, recessed strips above the box doors.
    for(let s of both)phase(function crown(){
       for(let i=0;i<28;i++){
          const angle=(i+.5)*PI/28-H
          const [x,y,z]=arc(s,angle,wall-.197,deck+3.36)
          G(x,y,z,atan2(-s*cos(angle),-sin(angle)),()=>{
             B(0,.257,0,3.267,.676,.094,0x0f2347)
             legend(a,[2,21,3,0][i%4],0,.234,.063,2.727,.327,i%3?0x95b5ee:gold)
             if(i%2)B(0,-.156,.007,3.373,.074,.066,orange)
          })
       }
       for(let j=-3;j<=3;j++){
          G(3.503*j,deck+3.287,s*(wall-.193),s<0?0:PI,()=>{
             B(0,.293,0,3.46,.669,.074,0x0c315a)
             legend(a,j%2?17:2,0,.29,.053,3.028,.331,j%2?bright:0xfbc793)
          })
       }
    })
    for(let s of both)phase(function bridge(){
       // A pair of 233' × 22' suspended spectator decks.
       const x=233*.3048/2,w=22*.3048,y=35.429,z=23.711
       G(0,y,s*(z+w/2),s<0?0:PI,()=>{
          B(0,-.441,0,2*x,.875,w,0x171d24)
          B(0,.271,-.672,2*x,.552,4.121,0x202735)
          B(0,-.387,w/2,2*x,.993,.289,0x142546)
          B(0,-.826,w/2+.184,2*x,.065,.091,0x2265c7)
          B(0,.077,w/2+.118,2*x,.046,.084,0x7e87a4)
          for(let i=-6;i<=6;i++){
             legend(a,i?i%2?19:40:s<0?13:14,i*5.33,-.307,w/2+.161,4.416,.368,i?0xbacbf2:gold)
             for(let j=-1;j<=1;j++){
                B(i*5.331+j*1.675,.476,w/2-.028,.056,1.217,.097,0x4e5361)
                B(i*5.331+j*1.675,-.884,-.048,.094,.124,w-.134,0x525769)
             }
          }
          B(0,1.122,w/2-.086,2*x,.063,.084,steel)
          for(let j=-5;j<=5;j++){
             B(j*6.493,1.844,-2.079,.137,6.231,.186,0x323642)
             B(j*6.493,2.021,.667,.084,5.746,.117,0x1c222b)
             B(j*6.493,-.977,.764,.317,.241,.283,0xacb3c3)
          }
          for(let x of [-35.431,35.431])B(x,1.042,0,.489,3.918,6.884,iron)
       })
    })
 }
 const honors=[
    [['10','FRAZIER'],['12','BARNETT'],['15','McGUIRE'],['15','MONROE'],['19','REED'],
     ['1970','CHAMPIONS'],['1973','CHAMPIONS'],['22','DeBUSSCHERE'],['24','BRADLEY'],['33','EWING'],['613','HOLZMAN']],
    [['1','GIACOMIN'],['2','LEETCH'],['3','HOWELL'],['7','GILBERT'],['9','BATHGATE'],['9','GRAVES'],
     ['1994','STANLEY CUP'],['11','HADFIELD'],['11','MESSIER'],['19','RATELLE'],['30','LUNDQVIST'],['35','RICHTER']]
 ]
 const silk=new WeakMap()
 function rafters(a){
    const {k,T}=a,key=k.shared||k
    let m=silk.get(key)
    if(m)return m
    const map=k.tex(1024,480,c=>{
       c.textBaseline='middle';c.textAlign='center'
       let j=0
       for(let [i,team] of honors.entries())for(let [number,name] of team){
          c.save();c.translate((j%8)*128,floor(j/8)*160)
          const fill=i?'#164781':'#e9e1c7',ink=i?'#e0e3dc':'#16365d',accent=i?'#a84841':'#d67838'
          c.fillStyle=fill;c.fillRect(0,0,128,160)
          c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(5,5,118,150)
          c.fillStyle=accent;c.fillRect(6,8,116,5);c.fillRect(6,146,116,5)
          c.fillStyle=ink;c.font='900 17px Arial';c.fillText(name,64,34,107)
          c.font='900 86px Arial';c.fillText(number,64,88,102)
          c.font='bold 13px Arial';c.fillText('NEW YORK',64,136,102)
          const g=c.createLinearGradient(0,0,128,0)
          for(let t=0;t<=6;t++)g.addColorStop(t/6,t%2===0?'#ffffff0a':'#220f0732')
          c.fillStyle=g;c.fillRect(0,0,128,160)
          j++;c.restore()
       }
    })
    m=material(T,'rafters',{map})
    silk.set(key,m)
    return m
 }
 function cover(a){
    const {B,R,Q,G,phase}=a
    const high=r=>37.879+5.777*(r/61.57)**2
    const polar=(r,u,y=high(r))=>[sin(u)*r,y,cos(u)*r]
    const t=TAU/48
    const N=5
    for(let j=0;j<48;j+=8)phase(function cables(){
       for(let i=j;i<j+8;i++){
          const p=t*i,q=t*(i+1)
          const m=[0x53372a,0xc0834b,0x875f38,0x5c3c28,0x2d241d,0x161419]
          const n=[0x62412d,0xe29a59,0xb07a48,0x785233,0x49291f,0x1c1719]
          for(let k=0;k<N;k++){
             const r=7.721+10.284*k,Rr=r+10.284
             Q([polar(r,p),polar(r,q),polar(Rr,q),polar(Rr,p)],[m[k],n[k],n[k+1],m[k+1]])
             R(...polar(r,p,high(r)-.113),...polar(Rr,p,high(Rr)-.113),.187,.285,0x18191e)
             R(...polar(Rr,p,high(Rr)-.059),...polar(Rr,q,high(Rr)-.059),.142,.156,0x282027)
             if(k===0||k===2||k===3){
                const r1=r+4.877
                R(...polar(r1,p,high(r1)-.029),...polar(r1,q,high(r1)-.029),.067,.087,0x33282a)
             }
          }
          Q([polar(7.726,p,37.99),polar(7.726,q,37.99),polar(.008,q,37.99),polar(.008,p,37.99)],0x090c12)
          Q([polar(58.91,p),polar(58.91,q),polar(60.91,q,33.377),polar(60.91,p,33.377)],black)
          for(let r of [7.741,9.246,17.481,22.532,35.52]){
             const y=high(r)-.327
             R(...polar(r,p,y),...polar(r,q,y),.279,.352,black)
             if(i%3||r<8)continue
             const l=polar(r,p,y-.34)
             G(...l,p,()=>{
                B(0,0,0,1.367,.473,.962,0x0f1119)
                for(let j of [-1,0,1])B(j*.343,-.204,-.21,.247,.219,.324,r<10?0x5398ee:0xfff9dd,0,-.34)
             })
          }
          if(i%6===0){
             G(...polar(9.781,p,36.747),p,()=>{
                for(let h=0;h<8;h++){
                   B(0,-.346*h,-.009*h*h,1.143,.314,.816,black,0,.046*h)
                   B(0,-.346*h,-.009*h*h+.427,1.034,.225,.083,0x20222b,0,.046*h)
                }
             })
          }
       }
    })
    phase(function banners(){
       const texture=rafters(a)
       let j=0
       for(let i=0;i<2;i++)for(let k=0;k<honors[i].length;k++){
          const s=i===0?-1:1,d=k-(honors[i].length-1)/2
          const x=s*(34.953-.044*d*d),z=d*3.098
          G(x,34.948,z,-s*H,()=>{
             B(0,1.841,0,2.886,.086,.089,steel)
             for(let t of both)B(t*1.296,3.034,0,.034,2.384,.037,steel)
             const u=j%8*.125,v=1-floor(j/8)/3
             a.panel(0,0,0,2.741,3.594,texture,u+.002,v-.329,u+.123,v-.004)
             j++
          })
       }
    })
 }
 function vision(a,screen){
    const {B,Q,G,R,panel,phase}=a
    // Above the south lounge seats the front apron of the upper tier
    // masks the center display. Two small repeater panels above the
    // stair rails use the score region of the same live texture.
    phase(function suiteScores(){
       const brass=0xbf8d57,walnut=0x6d4637
       for(let t of both){
          const x=t*1.778,y=deck+3.379,z=31.655
          B(3.256*t,y+.054,31.457,6.508,.577,.177,walnut)
          B(3.256*t,y-.224,31.536,6.5,.035,.042,brass)
          for(let i=0;i<24;i++)B(t*(i*.27+.114),y+.038,31.561,.026,.468,.045,0x583927)
          B(x,y+.003,z-.054,1.348,.466,.103,0x25282d)
          B(x,y+.003,z+.006,1.297,.411,.041,black)
          B(x+.56,y-.211,z+.016,.027,.011,.016,0x86d4ca)
          panel(x,y,z+.031,1.266,.377,screen,.003,.515,.997,.997)
          for(let i of [0,1])B(t*(3.04+1.715*i),y+.136,31.597,1.47,.057,.084,0xfedab4)
       }
    })
    const top=34.079,bottom=top-18*.3048
    const sectors=12
    for(let j=0;j<4;j++)G(0,0,0,j*H,()=>phase(function display(){
       const form=(r,y,x)=>[r*sin(x),y,r*cos(x)]
       for(let i=0;i<sectors;i++){
          const p=H*i/sectors-PI/4,q=H*(i+1)/sectors-PI/4
          const strip=(r,y,R,Y,c,m=a.mat)=>Q([form(r,y,p),form(r,y,q),form(R,Y,q),form(R,Y,p)],c,m,i/sectors,0,(i+1)/sectors,1)
          strip(4.688,bottom-.238,6.062,top+.132,0x0c1322)
          strip(4.387,bottom-.721,4.686,bottom-.228,0x101725)
          strip(4.469,bottom-.614,4.513,bottom-.527,0x569af3)
          strip(4.382,bottom-.721,.012,bottom-.723,0x0d1420)
          strip(4.794,bottom,6.13,top,0xffffff,screen)
          strip(6.233,top-.016,6.376,top+1.156,black)
          strip(6.22,top+.041,6.361,top+.111,0x27538e)
          strip(6.374,top+1.059,6.445,top+1.228,0xb6916e)
          strip(6.445,top+1.228,6.073,top+1.327,0x383947)
          if(i%2===0)B(4.91*sin(p),36.317,4.91*cos(p),.108,3.714,.092,black)
          if(i===0)R(...form(4.842,bottom,p),...form(6.194,top,p),.134,.103,0x102038)
          if(i===0||i===sectors-1)continue
          const p0=form(6.268,top+.139,p),p1=form(6.268,top+.139,q)
          const p2=form(6.406,top+1.074,q),p3=form(6.406,top+1.074,p)
          const u=2/1024,w=380/1024
          Q([p0,p1,p2,p3],0xffe1aa,a.signs.m,u+w*(i-1)/10,1-.95/16,u+w*i/10,1-.05/16)
       }
       B(0,bottom-.765,3.441,3.496,.097,.498,black)
       B(0,bottom-.786,3.439,3.224,.046,.187,0x28519b)
       B(0,bottom-.287,4.537,3.345,.477,.188,0x091322)
       legend(a,40,0,bottom-.303,4.674,1.669,.293,0xe7f2fb)
    }))
 }
 function prepareView(group,eye,site){
    if(site.current!==0)return
    const a=registry.get(group)
    if(!a)return
    const [u,v]=site.toLocal(eye.x,eye.z)
    const x=u-cx,z=v-cz,h=eye.y-site.Y
    const r2=x*x+z*z
    const inside=h>12.3&&h<45.74&&r2<64.62**2
    const entrance=x<18.64&&abs(z)<89.17&&h<31.21&&r2>36**2
    const hash=Number(inside)+2*Number(entrance)
    if(group.userData.bowl!==hash){
       group.userData.bowl=hash
       for(let o of group.children)o.visible=o.material?.userData.portal?entrance:inside
    }
    const time=a.k.time?.value??0
    if(entrance&&x< -22.272&&abs(z)>12&&r2<86**2&&a.ridesAt!==time){
       a.ridesAt=time
       for(const o of a.rides)o.userData.gardenMotion(time)
    }
    if(inside)a.replace?.(x,z,h)
    if(inside&&a.game&&a.played!==time){
       a.played=time;a.game.update(time)
    }
 }
 function build(k,b,lod=0){
    if(lod)return
    k.group(b.x,0,b.z,b.ry,()=>k.group(cx,0,cz,0,()=>{
       const a=kit(k),{G,phase}=a
       a.pulse={value:0};a.n=a.fans=0
       registry.set(k.parent,a)
       artwork(a)
       for(let s of both){
          const [x,z]=door(s,0,0)
          G(x,0,z,-H+s*.478,()=>phase(function lobby(){entryWork(a,s)}))
       }
       phase(function aisle(){ringFloor(a)})
       phase(function rails(){trim(a)})
       phase(function suite(){lounge(a)})
       phase(function audienceMaterial(){fanKit(a)})
       stands(a,false);stands(a,true)
       phase(function upperRing(){gallery(a)})
       phase(function ceiling(){cover(a)})
       phase(function basketball(){
          a.game=window.GardenGame?.build(a,court)
          vision(a,a.game?.screen||a.mat)
       })
       phase(function close(){
          a.dispose()
          // Keep only the animation handles after static batches publish.
          registry.set(k.parent,{k,n:a.n,fans:a.fans,pulse:a.pulse,replace:a.replace,game:a.game,rides:k.parent.children.filter(o=>o.userData.gardenMotion)})
       })
    }))
 }
 const people=[
    [-5.044,34.572,deck+1.392,PI-.418,'spectator'],[-5.873,34.651,deck+1.392,2.517,'spectator'],
    [3.631,35.92,deck+1.392,.112,'order'],
    [3.239,-29.423,deck,-.627,'spectator'],[-6.155,-29.201,deck,.484,'spectator']
 ].map(([x,z,h,yaw,role])=>[x+cx,z+cz,h,yaw,role])
 window.GardenBowl={seat,west,club,walk,block,entry,radius,deck,court,cross,rim,lip,row,rise,stepHeight,
    first,last,lane,tail,speed,ramp,shaft,carrier,cx,cz,rink,slot,registry,people}
 L.gardenBowl={bins:[],lon:-73.993438,lat:40.750504,north:29,w:150,depth:128,h:45.72,
    nearRange:43,midRange:72,phased:true,walk,block,build,prepareView,
    init(k,b){
       if(!k.preview)(k.escalators||=[]).push(carrier(k,b))
       window.GardenGame?.locate(k,b,cx,cz)
    }
 }
})()
