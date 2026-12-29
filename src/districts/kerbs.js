'use strict'
// Kerbs Memorial Boathouse and Conservatory Water. Coordinates in the 29 degree
// park grid, heights in metres NAVD88. See research/kerbs.md.
;(()=>{
 const {PI:pi,sin,cos,abs,hypot,floor,ceil,round,max,min,sqrt,atan2,pow}=Math
 const TAU=pi*2,HALF=pi/2,S=[-1,1],clamp=(v,l=0,r=1)=>max(l,min(r,v))
 const mix=(x,z,t)=>x+(z-x)*t,s=t=>(t=clamp(t),t*t*(3-2*t))
 const OX=-496.38786226276,OZ=-5127.84378782775,A=.06274657313916,C=cos(A),D=sin(A)
 const X0=-77,Z0=-1263,world=(x,z)=>[OX+C*x+D*z,OZ+C*z-D*x]
 const park=(u,v)=>[C*(u-OX)-D*(v-OZ),D*(u-OX)+C*(v-OZ)]
 const axis=(x,z,a)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)]
 const move=(x,z,a,u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)]
 const white=0xe0dace,coal=0x353635,smoke=0x565752,grey=0x97968a,stone=0xb7ad98
 const coping=0xc5bca7,pine=0x795137,cedar=0x8b7d62,reed=0xb49f79,dry=0x524b3d
 const brass=0xb79652,quartz=0xdaccaf,iron=0x42433f,steel=0x84898a,chrome=0xd0d5d1
 const navy=0x245081,chestnut=0x803629,burgundy=0xa04e3e,clay=0x975040,terra=0xa45847
 const turf=0x6e824a,leaf=0x42573a,bark=0x65523e

 const house=-19.051,pool=-1263.107,F=14.744,H=13.812
 const alice=[-75.56,-1365.89,15.167,9.692],poet=[-122.083,-1241.46,14.33,6.89]
 const gravel=0xb4ac98,basalt=0x87847d,roof=0x7d9c8d,beam=0x688475,windowBlue=0x37555a
 const cream=0xe1d3b1,glass=0x344947,rosy=0xa6614e,slab=0xccccbd
 let height=()=>13.63,rim=[],rimLength=0
 const ground=(x,z)=>height(OX+C*x+D*z,OZ+C*z-D*x)
 function relief(values,head){
   // Three samples under the enclosed building. The ramp above this
   // foundation meets the open sill at 14.74 m. Lake level is untouched.
   for(let j=0;j<3;j++)values[head(-592,-6400+j*16)]=[1398,1392,1399][j]
   // The centre of the circular path follows a surveyed landing.
   values[head(-656,-6496)]=1498;values[head(-656,-6480)]=1487
   values[head(-672,-6496)]=1521;values[head(-640,-6496)]=1576
 }
 const river=(x,z)=>x>=-49.583&&x< -43.099&&abs(z-pool)<=1.124
 function covered(x,z){return x>=-42.463&&x< -11.5&&abs(z-Z0)<26}
 function approach(x,z){
   const g=ground(x,z)
   if(!covered(x,z))return g+.039
   const v=abs(z-Z0)
   const pad=13.819+.156*clamp((x+43.107)/8.18)
   const ramp=14.489+.191*clamp((x+33.18)/9.54)
   const step=mix(pad,ramp,clamp((x+34.72)/1.54))
   const edge=mix(pad,ramp,s((x+37.91)/7.92))
   let y=mix(step,edge,s((v-3.9)/9))
   const land=s(min(26-v,-11.5-x)/3.4)
   if(x> -25)y=mix(y,F,s((x+25)/1.337))
   if(x> -23.705&&x< -14.476&&v<6.619)y=F
   return max(g+.043,mix(g+.052,y,land))
 }
 const spoke=(a,x,z)=>hypot(x-a[0],z-a[1])
 function rimAt(u,v){
    let best=Infinity,width=0
    for(let j=0;j<rim.length;j++){
       const r=rim[j],x=u-r.x,z=v-r.z,t=clamp((x*r.dx+z*r.dz)*r.inv)
       const n=(x-r.dx*t)**2+(z-r.dz*t)**2
       if(n>=best)continue
       best=n;width=x*r.dz-z*r.dx
    }
    return (width<0?-1:1)*sqrt(best)
 }
 function floorAt(a,x,z){
    const g=ground(x,z),r=spoke(a,x,z),y=a[2]
    if(r>a[3])return g+.043
    return max(g+.049,mix(g+.049,y,s((a[3]-r)*.317)))
 }
 function grade(x,z){
    if(river(x,z))return H
    if(covered(x,z)){
       if(x>=-34.72&&x< -33.18&&abs(z-Z0)<3.91)return 13.975+.1285*(1+floor((x+34.72)/.385))
       return approach(x,z)
    }
    for(const a of [alice,poet])if(spoke(a,x,z)<=a[3])return floorAt(a,x,z)
    if(x> -120.5&&x< -36.7&&z> -1340&&z< -1184){
       const d=rimAt(x,z)
       if(d>=-.037&&d<5.212)return rimY(x,z,d)
    }
 }
 function rimY(x,z,d){
   const y=ground(x,z)+.043+.074*(1-s((d-.12)/5.08))
   const kerb=y+.068*(1-s((d-.538)/.088))
   if(x< -43.8||abs(z-Z0)>27)return kerb
   const t=clamp(27-abs(z-Z0))
   return mix(kerb,approach(max(x,-42.462),clamp(z-Z0,-25.999,25.999)+Z0),t*s((d-.361)/.28))
 }
 function groundDelta(x,z){
    if(!height)return 0
    const [u,v]=park(x,z),y=grade(u,v)
    return y==null?0:y-height(x,z)
 }
 function maskTree(x,z){
    const [u,v]=park(x,z)
    // This inventory point is inside the boathouse service annex.
    if(abs(x+589.78)<.061&&abs(z+6396.81)<.061)return true
    if(abs(x+685.05)<.061&&abs(z+6413.22)<.061||abs(x+681.27)<.061&&abs(z+6351.96)<.061||
       abs(x+660.16)<.061&&abs(z+6317.31)<.061)return true
    return (u> -24.427&&u< -14&&abs(v-Z0)<13.4)||
      (u> -43.47&&u< -24.39&&abs(v-Z0)<3.69)||spoke(alice,u,v)<7.05||spoke(poet,u,v)<3.63
 }
 function grass(x,z){
    if(covered(x,z)||spoke(alice,x,z)<alice[3]+.22||spoke(poet,x,z)<poet[3]+.22)return false
    if(x<=-120||x>=-37||z<=-1340||z>=-1185)return true
    return rimAt(x,z)>5.229
 }
 function maskFurniture(x,z){
    if(x< -731||x> -566||z< -6512||z> -6264)return false
    return !grass(...park(x,z))
 }
 function init(k){
   height=k.height
   const data=window.CityPonds?.kerbsRing?.()
   if(!data)return
   rimLength=0
   rim=data.map((p,i)=>{
      const [x,z]=park(...p),[r,s]=park(...data[(i+1)%data.length])
      const dx=r-x,dz=s-z,len=hypot(dx,dz)
      const along=rimLength;rimLength+=len
      return {x,z,dx,dz,len,along,inv:1/(len*len),ux:dz/len,uz:-dx/len}
   })
   for(let i=0;i<rim.length;i++){
     const p=rim[i],a=rim[(i+rim.length-1)%rim.length],e=max(.258,1+a.ux*p.ux+a.uz*p.uz)
     p.nx=(p.ux+a.ux)/e
     p.nz=(p.uz+a.uz)/e
   }
   // Ease only the longitudinal station of the outer walk at the four
   // right-angle recessed corners. Untrimmed mitres would fold back.
   for(const [i,z] of [[11,-1321.849],[31,-1202.916],[46,-1201.695],[47,-1202.797],[78,-1321.617],[79,-1322.971]])rim[i].nz=(z-rim[i].z)/5.212
   promenade();setSeats()
 }

 function station(a,d=0){
   const u=((a%rimLength)+rimLength)%rimLength
   let j=0
   while(j<rim.length-1&&rim[j+1].along<=u)j++
   const p=rim[j],q=rim[(j+1)%rim.length],t=clamp((u-p.along)/p.len)
   const blend=j===21?s(min(t,1-t)*14):0
   const x=mix(p.x+p.dx*t+d*mix(p.nx,q.nx,t),-43.107+d,blend)
   const z=p.z+p.dz*t+d*mix(p.nz,q.nz,t)*(1-blend)
   return [x,z]
 }
 function along(a,d,water=true){
    const [x,z]=station(a,d),[u,v]=station(a-.671,d),[p,q]=station(a+.671,d)
    return [x,z,atan2(v-q,p-u)+(water?0:pi)]
 }
 // Openings follow the northeast branch, both path forks at the south
 // end, Andersen's circle and the opening toward Alice at the north.
 const railRuns=[[-13.1,2],[14.35,30.02],[43.98,65.83],[130.03,147.3],[164.46,182.34],
    [193.55,208.71],[224.44,243.33],[262.8,297.2],[302.44,329.3],[344.42,348.37]]
 const quays=[],lanterns=[],fences=[],groves=[],slips=[]
 const benchRuns=[[-10.25,-7.72,-5.19], [16.03,18.693,21.356,24.019,26.682],
    [46.89,49.386,51.882], [56.98,59.427,61.874],
    [132.67,135.175,137.68,140.185], [166.52,169.297,172.074,174.851,177.628],
    [196.072,198.62,201.168,203.716], [228.79,231.57,234.35],
    [267.85,270.48,273.11,275.74], [282.991,285.72,288.452,291.184],
    [305.311,308.172,311.033],[317.11,319.61,322.11,324.61]]
 const lampRuns=[-1.31,14.34,44.65,64.13,130.36,145.87,164.62,180.43,194.02,207.48,225.13,240.71,264.11,279.45,295.37,303.41,327.21,345.07]
 function promenade(){
   for(const array of [quays,lanterns,fences,groves,slips])array.length=0
   for(const row of benchRuns)for(let a of row){
      const [x,z,yaw]=along(a,4.552)
      quays.push([x,z,yaw,2.164])
   }
   for(let a of lampRuns)lanterns.push(along(a,4.339))
   for(let [a,b] of railRuns){
      const n=ceil((b-a)/1.78)
      for(let i=0;i<n;i++){
         const s=mix(a,b,i/n),t=mix(a,b,(i+1)/n)
         const [x,z]=station(s,5.061),[u,v]=station(t,5.061)
         const length=hypot(x-u,z-v),yaw=atan2(x-u,z-v)
         fences.push([(x+u)*.5,(z+v)*.5,yaw,length*.5,x,z,u,v])
         const [p,q]=station((s+t)*.5,5.932)
         if(spoke(poet,p,q)>poet[3]+.7)groves.push([p,q])
      }
   }
   for(let i of [248.96,311.13,202.26])slips.push(station(i,6.113))
 }
 const benches=[
    [-37.741,-1275.317,-HALF,2.21],[-37.741,-1271.832,-HALF,2.21],[-37.741,-1254.538,-HALF,2.21],[-37.741,-1251.141,-HALF,2.21],
    [-31.647,-1254.431,HALF,2.21],[-31.647,-1251.184,HALF,2.21],[-31.647,-1247.971,HALF,2.21]
 ]
 const bistro=[[-29.627,-1279.264],[-29.627,-1275.12],[-29.627,-1270.968]]
 const seats=[],stoneSeats=[]
 function setSeats(){
   seats.length=stoneSeats.length=0
   for(let i of [1,2,4,6]){
      const [x,z,a]=benches[i],v=z+.292
      seats.push([x-X0,v-Z0,grade(x,v),a,.448])
   }
   for(let index of [20,33]){
      const [x,z,a]=quays[index]
      for(let h of S)seats.push([x-X0+.419*h*cos(a),z-Z0-.419*h*sin(a),grade(x,z),a,.448])
   }
   for(let a of [alice,poet]){
      const w=a===alice,n=w?28:18,t=w?.79:.361,angle=w?.026:HALF+.038
      for(let i=1;i<n-1;i++){
         if(i%3===2||w&&i===n-4)continue
         const r=a[3]-1.387,b=angle+t+(TAU-2*t)*(i+.5)/n
         const x=a[0]+r*sin(b),z=a[1]+r*cos(b),y=floorAt(a,x,z)
         const h=(a[3]-.588)*sin((TAU-2*t)*.5/n)
         stoneSeats.push([x,z,b,h])
         if(i===(w?6:13))seats.push([x-X0,z-Z0,y,b+pi,.446,'reader'])
      }
   }
 }
 function walk(u,v,h){
   const x=u+X0,z=v+Z0
   if(x>=-23.67&&x<=-14.5&&abs(v)<6.603)return F
   return grade(x,z)
 }
 function block(u,v,h){
   const x=u+X0,z=v+Z0
   if(covered(x,z)){
      if(x>=-23.794&&x< -14.336&&abs(v)<6.745){
         if((x<=-23.137&&abs(v)>.937)||x>=-14.983||abs(v)>6.045)return true
         if(abs(v)>5.202&&x< -16.833&&x> -22.193)return true
         if(x> -16.055&&abs(v)<5.424)return true
         if(x> -20.445&&x< -17.04&&abs(v)>2.093&&abs(v)<3.757)return true
      }
      if(x> -22.704&&x< -15.33&&abs(v)>6.237&&abs(v)<13.278)return true
      if(x> -15.48&&x< -10.058&&v< -5.81&&v> -12)return true
      if(x>=-37.345&&x<=-32.777&&abs(v)>4.063&&abs(v)<16.459)return true
      for(const [a,b,,w]of benches)if(abs(x-a)<.376&&abs(z-b)<w*.5+.108)return true
      for(const [a,b]of bistro)if(hypot(x-a,z-b)<1.159)return true
   }
   if(spoke(alice,x,z)<2.729||spoke(poet,x,z)<1.508)return true
   for(let a of [alice,poet]){
      const d=spoke(a,x,z),u=atan2(x-a[0],z-a[1])-(a===alice?.026:HALF+.038)
      if(d>a[3]-1.028&&d<a[3]-.237&&cos(u)<cos(a===alice?.79:.361))return true
   }
   for(let [a,b,yaw,d] of stoneSeats){
      if(abs(x-a)>1.48||abs(z-b)>1.48)continue
      const [u,v]=axis(x-a,z-b,-yaw)
      if(abs(u)<d+.017&&abs(v)<.321)return true
   }
   if(x> -120&&x< -36&&z> -1341&&z< -1184){
      for(let [a,b] of lanterns)if((x-a)**2+(z-b)**2<.121)return true
      for(let [a,b] of slips)if((x-a)**2+(z-b)**2<.153)return true
      for(let [a,b,yaw,w] of quays){
         if(abs(x-a)>1.49||abs(z-b)>1.49)continue
         const [u,v]=axis(x-a,z-b,-yaw)
         if(abs(v)<.392&&abs(u)<.5*w+.074)return true
      }
      for(let [a,b,yaw,d] of fences){
         if(abs(x-a)>2.41||abs(z-b)>2.41)continue
         const [u,v]=axis(x-a,z-b,-yaw)
         if(abs(u)<.168&&abs(v)<d+.101)return true
      }
   }
   return false
 }
 function rig(group,b){
   const {M,N,e,v,radio,color}=b,t=b.time?.value||0
   if(t===b.stamp&&!radio.active&&b.index<0)return
   b.stamp=t;radio.present()
   const selected=radio.active?radio.station:-1
   for(const o of group.children){
      const part=o.userData.kerbsPart
      if(part==null)continue
      if(part===5){
         for(let i=0;i<radio.gates.length;i++){
            const row=radio.gates[i]
            for(let j=0;j<2;j++){
               const u=row.marks[j],q=4*i+2*j,swell=.018*sin(4.91*t+1.187*q)
               M.makeScale(.13,.14,.13).setPosition(u.x,13.553+swell,u.z);o.setMatrixAt(q,M)
               M.makeScale(.039,.1,.039).setPosition(u.x,13.712+swell,u.z);o.setMatrixAt(q+1,M)
               if(selected!==b.index){
                  const lit=i===selected
                  o.setColorAt(q,color.setHex(lit?0xff5714:0xc7954a))
                  o.setColorAt(q+1,color.setHex(lit?0xffdd46:0xeee8d4))
               }
            }
         }
         if(selected!==b.index)o.instanceColor.needsUpdate=true
      }else for(let i=0;i<radio.fleet.length;i++){
         const p=radio.fleet[i]
         M.makeRotationFromEuler(e.set(p.pitch,pi-p.a,p.heel,'YXZ'))
         M.scale(v.setScalar(p.scale));M.setPosition(p.x,p.y,p.z)
         if(part===1||part===3)M.multiply(N.makeRotationY(p.boom))
         if(part===2){
            M.multiply(N.makeTranslation(0,0,.591))
            M.multiply(N.makeRotationY(p.boom*.49))
            M.multiply(N.makeTranslation(0,0,-.591))
         }
         if(part===4){
            M.multiply(N.makeTranslation(0,0,-.571))
            M.multiply(N.makeRotationY(p.rudder))
         }
         o.setMatrixAt(i,M)
      }
      o.instanceMatrix.needsUpdate=true
   }
   b.index=selected
 }
 function prepareView(group,eye){
   const b=group?.userData?.kerbs
   if(b&&(b.radio.active||abs(eye.x+652.433)<228&&abs(eye.z+6383.53)<254))rig(group,b)
 }
 function build(k,b,lod=0){
   const {T,box,rod,group:G}=k,near=!lod,far=lod===2,full=near&&!k.eco
   const phase=k.phases||(fn=>fn()),cache=k.shared.kerbs||={}
   // One shared nursery gives leaves a single culling controller across
   // the loop, terrace and both courts. add() captures the active frame.
   const nursery=near?window.CityBotanical?.(k,{name:'Kerbs waterfront',seed:7167,fine:false}):null
   const mat=(key,opts={})=>cache[key]||=new T.MeshStandardMaterial({side:T.DoubleSide,...opts})
   const metal=near?mat('alloy',{roughness:.334,metalness:.32,vertexColors:true}):null
   const flash=near?mat('chrome',{roughness:.18,metalness:.431,vertexColors:true}):null
   const lambert=near?mat('castStone',{roughness:.826,vertexColors:true}):null
   const colour=new T.Color(),tints=new Map()
   function tint(c){
      if(!tints.has(c))tints.set(c,colour.setHex(c).toArray())
      return tints.get(c)
   }
   const unit=new T.BoxGeometry,post=new T.CylinderGeometry(1,1,1,near?7:4),orb=new T.SphereGeometry(1,8,5)
   const M=new T.Matrix4(),rot=new T.Quaternion(),e=new T.Euler(),V=new T.Vector3(),U=new T.Vector3(),up=new T.Vector3(0,1,0)
   function token(g,x,y,z,w,h,d,col,m,ry=0,rx=0,rz=0){
      if(!m)m=col
      else if(m.vertexColors){
         const a=g.userData.tints??=new Map()
         let attr=a.get(col)
         if(!attr){
            const f=new Float32Array(g.attributes.position.count*3),c=tint(col)
            for(let i=0;i<f.length;i+=3){f[i]=c[0];f[i+1]=c[1];f[i+2]=c[2]}
            a.set(col,attr=new T.BufferAttribute(f,3))
         }
         g.setAttribute('color',attr)
      }
      M.compose(V.set(x,y,z),rot.setFromEuler(e.set(rx,ry,rz,'YXZ')),U.set(w,h,d))
      k.add(g,m,M)
   }
   const B=(...q)=>token(unit,...q),dot=(...q)=>token(orb,...q)
   function bar(x,y,z,X,Y,Z,r,col,m,flat=false){
      const h=hypot(X-x,Y-y,Z-z)
      if(h<.0005)return
      e.setFromQuaternion(rot.setFromUnitVectors(up,V.set(X-x,Y-y,Z-z).normalize()),'YXZ')
      if(!flat&&r<.027){flat=true;r*=1.72}
      token(flat?unit:post,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,h,r,col,m,e.y,e.x,e.z)
   }
   function geo(P,I,m,UV,C){
      if(!I.length)return
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      if(UV)g.setAttribute('uv',new T.Float32BufferAttribute(UV,2))
      if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3))
      g.setIndex(I);g.computeVertexNormals()
      k.add(g,m);g.dispose()
   }
   function quad(a,b,c,d,m,uv,col){
      const t=col&&tint(col)
      geo([...a,...b,...c,...d],[0,1,2,0,2,3],m,uv,t?[...t,...t,...t,...t]:null)
   }
   function ring(x,z,rows,n,m,col,a=0,b=TAU){
      const P=[],I=[],C=[],UV=[],count=rows.length,use=m?.vertexColors&&col
      for(let i=0;i<=n;i++){
         const t=mix(a,b,i/n)
         for(let j=0;j<count;j++){
            const [r,y,l=1]=rows[j],u=P.length/3
            P.push(x+r*sin(t),y,z+r*cos(t))
            UV.push(t*rows[0][0],y)
            if(use){const f=tint(col);C.push(f[0]*l,f[1]*l,f[2]*l)}
            if(i&&j)I.push(u-1,u-1-count,u,u-1-count,u-count,u)
         }
      }
      geo(P,I,m,UV,use?C:null)
   }
   function disk(x,y,z,r,col,n=24){
      const p=[x,y,z],i=[],uv=[0,0]
      for(let q=0;q<n;q++){
         const u=r*sin(TAU*q/n),v=r*cos(TAU*q/n)
         p.push(x+u,y,z+v);i.push(0,q+1,(q+1)%n+1);uv.push(u,v)
      }
      geo(p,i,col,uv)
   }
   function faded(draw,key,w,h,u,v,grain,relief=.01,roughness=.837){
      if(cache[key])return cache[key]
      const map=k.tex(w,h,g=>{
         draw(g)
         if(!grain)return
         const r=k.rng(7581+key.length),im=g.getImageData(0,0,w,h),a=im.data
         for(let q=0;q<h;q+=54)phase(function dapple(){
            const end=min(q+54,h)*w*4
            for(let j=q*w*4;j<end;j+=4){
               const n=(r()+r()-1)*grain
               a[j]+=n;a[j+1]+=n;a[j+2]+=n
            }
            if(end===a.length)g.putImageData(im,0,0)
         })
      },true)
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.repeat.set(u,v)
      const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness,bumpMap:relief?map:null,bumpScale:relief})
      phase(function publish(){cache[key]=material})
      return material
   }
   let pave,wall,copper,grout,decking,porcelain,plinth,grassWalk,trim,inside
   function textures(){
      if(far){
         pave=gravel;wall=rosy;copper=roof;grout=slab;decking=pine;porcelain=cream;plinth=stone;grassWalk=turf;trim=windowBlue;inside=cedar
         return
      }
      pave=faded(g=>{
         const rnd=k.rng(3619)
         g.fillStyle='#847b6b';g.fillRect(0,0,384,384)
         for(let i=0;i<4;i++)for(let j=0;j<4;j++){
            const h=floor(rnd()*15)+163
            g.fillStyle='rgb('+(h+13)+','+(h+7)+','+(h-4)+')'
            g.fillRect(i*96+1,j*96+1,95,95)
            g.fillStyle='#fff5de65';g.fillRect(i*96+2,j*96+2,92,1)
            for(let s=0;s<65;s++){
               g.fillStyle=rnd()<.5?'#fffdf84d':'#544d3c3e'
               g.fillRect(i*96+2+rnd()*92,j*96+2+rnd()*92,1+rnd()*2,1+rnd())
            }
         }
         g.lineWidth=.55;g.strokeStyle='#665d4db0';g.beginPath()
         for(let i=0;i<74;i++)g.lineTo(187-1.71*i+4*rnd(),(3+2*rnd())+.99*i)
         g.stroke()
      },'walk',384,384,.186,.186,25,.0071)
      grout=faded(g=>{
         const r=k.rng(718)
         g.fillStyle='#a49c89';g.fillRect(0,0,384,192)
         for(let j=0;j<3;j++)for(let i=-1;i<4;i++){
            const x=96*i+48*(j%2),y=j*64
            const n=floor(r()*19)
            g.fillStyle='rgb('+(178+n)+','+(172+n)+','+(153+n)+')'
            g.fillRect(x+.61,y+.61,95.12,62.89)
            g.fillStyle='#fffae086';g.fillRect(x+1,y+1,94,1)
         }
      },'edge',384,192,.247,.499,31,.006)
      decking=faded(g=>{
         const r=k.rng(611)
         g.fillStyle='#5d4932';g.fillRect(0,0,256,256)
         for(let j=0;j<8;j++){
            const h=floor(146+26*r())
            g.fillStyle='rgb('+h+','+(h-18)+','+(h-44)+')'
            g.fillRect(0,j*32+1,256,30)
            for(let i=0;i<56;i++){
               g.fillStyle=r()<.5?'#f5eee223':'#50382039'
               g.fillRect(r()*238,j*32+r()*31,3+r()*54,.37+.87*r())
            }
            for(let x of [12,244])for(let y of [7,24]){
               g.fillStyle='#534335';g.fillRect(x,j*32+y,1.9,1.9)
            }
         }
      },'timber',256,256,.446,.798,23,.009,.648)
      grassWalk=faded(g=>{
         const r=k.rng(35)
         g.fillStyle='#526030';g.fillRect(0,0,196,196)
         for(let j=0;j<733;j++){
            g.fillStyle=r()<.36?'#282f2758':'#beac5a48'
            g.fillRect(196*r(),196*r(),4.2*r(),8*r())
         }
      },'herb',196,196,.46,.46,51,.017)
   }
   let basaltWalk,curb,drain
   function granite(){
      if(far){curb=0x918e82;basaltWalk=0x77736c;return}
      curb=faded(g=>{
         const r=k.rng(46101)
         g.fillStyle='#504d46';g.fillRect(0,0,512,192)
         for(let j=0;j<4;j++){
            const x=128*j
            const c=g.createLinearGradient(0,0,0,192)
            const m=floor(156+15*r())
            c.addColorStop(0,'#8e8b81');c.addColorStop(.032,'#aba79e')
            c.addColorStop(.41,'rgb('+(m+3)+','+(m+1)+','+(m-6)+')')
            c.addColorStop(.46,'#99978d');c.addColorStop(.49,'#88877b')
            c.addColorStop(.54,'#47473c');c.addColorStop(.61,'#2f372b');c.addColorStop(1,'#33372c')
            g.fillStyle=c;g.fillRect(x+.79,0,126.48,192)
            g.fillStyle='#eee9d86b';g.fillRect(x+1,0,1,113)
            for(let i=0;i<1291;i++){
               const q=x+r()*127,v=r()*162
               g.fillStyle=r()<.38?'#6b665d55':'#e5dfd52f'
               g.fillRect(q,v,.38+r()*2,.62+r()*2)
            }
            for(let i=0;i<26;i++){
               const q=r()*127,c=2+r()*41
               g.fillStyle=i%2?'#2231212b':'#73735274'
               g.fillRect(x+q,81+r()*19,1+r()*5,c)
            }
         }
      },'granite coping',512,192,.196,.928,45,.012,.786)
   }
   function asphalt(){
      if(far)return
      basaltWalk=faded(g=>{
         const R=k.rng(51976)
         g.fillStyle='#646464';g.fillRect(0,0,640,256)
         for(let j=0;j<79;j++){
            const x=R()*627,y=R()*254,r=4+R()*51
            const t=g.createRadialGradient(x,y,r*.014,x,y,r)
            t.addColorStop(0,R()<.42?'#c9c1a92f':'#34333242');t.addColorStop(1,'#66686700')
            g.fillStyle=t;g.fillRect(x-r,y-r,2*r,2*r)
         }
         for(let i=0;i<4;i++){
            const x=64+139*i+R()*95,y=21+R()*81
            g.strokeStyle='#38332d6e';g.lineWidth=.9
            g.beginPath();g.moveTo(x,y)
            for(let j=1;j<24;j++)g.lineTo(x+sin(j*.41)*12+R()*4,y+j*4+R()*3)
            g.stroke()
         }
         for(let i=0;i<4178;i++){
            const x=R()*640,y=R()*256
            g.fillStyle=i%2?'#42474b33':'#e6e6da43';g.fillRect(x,y,R()*2,R()*2)
         }
         for(let j=0;j<2;j++){
            const y=j*226,c=g.createLinearGradient(0,y,0,y+30)
            c.addColorStop(j,'#3d3a2b91');c.addColorStop(1-j,'#7c745900')
            g.fillStyle=c;g.fillRect(0,y,640,30)
            for(let i=0;i<519;i++){
               const x=640*R(),v=R()**2*(j===0?47:29)
               g.fillStyle=i%2?'#39352670':'#c2ab77a1'
               g.fillRect(x,j?255-v:v,R()*3.1,R()*1.6)
            }
         }
      },'basin path',640,256,1/11.63,1/4.568,23,.0065,.877)
   }
   function waterside(){
      if(!rim.length)return
      // Every station is tied to the hydrographic polygon. The stepped
      // coping has a wet lower face, two chamfers and a recessed joint.
      const paths=[[],[]]
      const decks=far?[[[0,-.451,1],[0,0,.45],[.644,0,.014]],[[.644,0,4.568],[5.212,0,0]]]:
         [[[.02,-.593,1],[-.022,-.289,.682],[-.022,-.047,.532],[-.002,-.009,.478],[.029,0,.452],
           [.498,0,.048],[.543,-.012,.019],[.59,-.033,.003],[.644,0,0]],
          [[.644,0,4.568],[.722,0,4.49],[2.181,0,3.031],[4.114,0,1.098],[4.971,0,.241],[5.212,0,0]]]
      for(let i=0;i<2;i++)paths[i]=[[],[],[]]
      for(let j=0;j<rim.length;j+=12)phase(function promenadeSurface(){
         for(let i=j;i<min(j+12,rim.length);i++){
            const p=rim[i],n=ceil(p.len/(far?3.9:1.342))
            const points=Array.from({length:n+1},(_,i)=>p.along+p.len*i/n)
            if(i===21)points.push(p.along+Z0-26-p.z,p.along+Z0+26-p.z)
            points.sort((a,b)=>a-b)
            for(let h=0;h<2;h++){
               const [P,I,uv]=paths[h],profile=decks[h],m=profile.length
               for(let j=0;j<points.length;j++){
                  const a=points[j],side=i===21&&h===1&&abs(p.z+.5*(a+points[j-1])-p.along-Z0)<26
                  for(let l=0;l<m;l++){
                     const [d,off,w]=profile[l],u=P.length/3,[x,z]=station(a,d)
                     const y=rimY(x,z,d)
                     P.push(x,y+off,z);uv.push(a,h?w:1.063-.914*w)
                     if(l&&j&&!side)I.push(u-m-1,u-1,u,u-m-1,u,u-m)
                  }
               }
            }
         }
      })
      for(let i=0;i<2;i++)phase(function basinPath(){
         const [P,I,uv]=paths[i]
         geo(P,I,i?basaltWalk:curb,uv)
      })
   }
   function terrace(){
      const xs=[-42.463,-41.6,-39.6,-37.91,-36,-34.72,-33.18,-32,-30,-28,-26,-25,-24.2,-23.64,-22,-20,-18,-16,-15.01,-14.546,-13.8,-13.1,-12.3,-11.5]
      const zs=[-26,-25,-24,-23,-22,-20,-18,-16,-14,-12,-9,-7,-5,-3.91,0,3.91,5,7,9,12,14,16,18,20,22,23,24,25,26]
      const P=[],I=[],UV=[]
      for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++){
         const x=xs[i],z=zs[j]+Z0,u=P.length/3,n=xs.length
         P.push(x,approach(x,z),z);UV.push(x,-z)
         if(i&&j&&!(x===-33.18&&zs[j]<=3.91&&zs[j-1]>=-3.91))
            I.push(u-n-1,u-1,u-n,u-n,u-1,u)
      }
      geo(P,I,pave,UV)
      for(let i=0;i<4;i++){
         const x=-34.72+.385*i,y=13.975+.1285*(1+i),v=3.91
         const q=(a,h,b)=>[x+a,y+h,Z0+v*b]
         quad(q(0,0,-1),q(0,0,1),q(.385,0,1),q(.385,0,-1),grout,[0,0,7.82,0,7.82,.385,0,.385])
         quad(q(0,0,-1),q(0,-.1285,-1),q(0,-.1285,1),q(0,0,1),stone)
         if(!far)B(x-.007,y-.013,Z0,.021,.031,7.811,slab)
      }
      if(!far)for(let h of S){
         const z=Z0+h*3.814
         for(let i=0;i<=6;i++){
            const x=-35.29+i*.433
            const y=grade(x,z)
            const top=14.887+.505*clamp((x+34.855)/1.745)
            if(i%2===0)bar(x,y-.089,z,x,top,z,.029,iron,metal)
            if(i){
               const last=14.887+.505*clamp((x+34.422)/1.745)
               bar(x-.433,last,z,x,top,z,.036,iron,metal)
            }
         }
      }
      for(let a of [alice,poet]){
         const [x,z,,r]=a,m=far?2:near?7:4,n=far?22:near?72:38
         const p=[x,floorAt(a,x,z),z],uv=[0,0],ix=[]
         for(let i=0;i<m;i++)for(let j=0;j<n;j++){
            const t=TAU*j/n,d=r*(i+1)/m,u=x+d*sin(t),v=z+d*cos(t)
            const q=p.length/3,k=j===n-1?q-n+1:q+1
            p.push(u,floorAt(a,u,v),v);uv.push(u-x,z-v)
            if(i>0)ix.push(q-n,q,k,q-n,k,k-n)
            else ix.push(0,q,k)
         }
         geo(p,ix,pave,uv)
      }
   }
   function pier(){
      const z=pool
      B(-46.34,H-.153,z,6.46,.185,2.161,0x755940)
      quad([-49.583,H,z-1.124],[-49.583,H,z+1.124],[-43.096,H,z+1.124],[-43.096,H,z-1.124],decking,[0,0,2.248,0,2.248,6.487,0,6.487])
      for(let s of S){
         B(-46.38,H-.064,z+1.101*s,6.39,.122,.072,cedar)
         if(!far)for(let x of [-49.5,-47.47,-45.41,-43.41]){
            token(post,x,H-.197,z+1.194*s,.076,.66,.076,steel,metal)
            token(post,x,H+.158,z+1.194*s,.088,.041,.088,chrome,metal)
         }
      }
      if(far)return
      for(let x of [-49.183,-43.594]){
         for(let h of S){
            const d=z+h*.911
            B(x,H+.031,d,.089,.065,.041,steel,metal)
            B(x,H+.07,d,.183,.023,.032,chrome,metal)
         }
      }
      B(-49.537,H-.123,z,.111,.218,2.197,0x4a443c)
      for(let i=0;i<8;i++){
         const h=i*.721,x=-49.323+h
         B(x,H-.131,z-1.148,.341,.119,.042,0x53483a)
      }
   }
   let print,glazing
   function masonry(){
      if(far){glazing=glass;return}
      wall=faded(g=>{
         const r=k.rng(52)
         g.fillStyle='#b99576';g.fillRect(0,0,384,256)
         for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
            const x=i*48+(j%2)*24,y=j*16
            const n=floor(32*r()),v=floor(13*r())
            g.fillStyle='rgb('+(130+n+v)+','+(75+n-v)+','+(59+n)+')'
            g.fillRect(x+1,y+1,46.6,14.41)
            g.fillStyle='#e4c49d97';g.fillRect(x+1,y+1,46,1.1)
            g.fillStyle='#411c195e';g.fillRect(x+1,y+14,46,1.54)
            for(let n=0;n<28;n++){
               g.fillStyle=r()<.42?'#d5b19653':'#66301f53'
               g.fillRect(x+2+43*r(),y+2+11*r(),1+4*r(),.63+r())
            }
         }
      },'salmon',384,256,.584,.791,29,.011)
      inside=faded(g=>{
         const r=k.rng(7237)
         g.fillStyle='#a88657';g.fillRect(0,0,192,256)
         for(let i=0;i<16;i++){
            const t=floor(30*r())
            g.fillStyle='rgb('+(154+t)+','+(111+t)+','+(71+t)+')'
            g.fillRect(i*12,0,11.3,256)
            g.fillStyle='#d2b990';g.fillRect(i*12,0,.7,256)
            g.fillStyle='#5f401e';g.fillRect(i*12,i%5*53,12,.91)
            for(let j=0;j<56;j++){
               g.fillStyle=r()<.5?'#3f321e23':'#f5d6be2c'
               g.fillRect(i*12+r()*10,r()*256,r(),2+26*r())
            }
         }
      },'cedar',192,256,.61,.36,12,.006,.541)
      plinth=faded(g=>{
         const r=k.rng(235)
         g.fillStyle='#cfbb9e';g.fillRect(0,0,196,182)
         for(let i=0;i<521;i++){
            g.fillStyle=i%3?'#715f5126':'#ffe8dd68';g.fillRect(r()*196,r()*182,1+2*r(),r()*2)
         }
      },'sandstone',196,182,.634,.768,24,.009)
   }
   function patina(){
      if(far)return
      copper=faded(g=>{
         const r=k.rng(475)
         g.fillStyle='#83a997';g.fillRect(0,0,256,384)
         for(let i=0;i<8;i++){
            const n=floor(23*r())
            g.fillStyle='rgb('+(111+n)+','+(148+n)+','+(132+n)+')'
            g.fillRect(i*32,0,32,384);g.fillStyle='#496d5e';g.fillRect(i*32,0,1.1,384)
            g.fillStyle='#b8c7aa';g.fillRect(i*32+1.1,0,.8,384)
            const y=i%2*176+104
            g.fillStyle='#537265';g.fillRect(i*32,y,32,1.36)
            for(let v=0;v<41;v++){
               const x=i*32+30*r()
               g.fillStyle=v%2?'#33584923':'#f3f2c71a';g.fillRect(x,r()*384,1+r(),15+170*r())
            }
         }
      },'verdigris',256,384,.391,.196,16,.015,.523)
      copper.metalness=.162
      trim=mat('frames',{roughness:.341,metalness:.138,vertexColors:true})
      if(cache.windows){glazing=cache.windows;return}
      const map=k.tex(448,224,g=>{
         const v=g.createLinearGradient(0,0,0,224),r=k.rng(312)
         for(let [t,c] of [[0,'#98a5a4'],[.32,'#67868b'],[.64,'#374b4f'],[.69,'#142f31'],[1,'#425957']])v.addColorStop(t,c)
         g.fillStyle=v;g.fillRect(0,0,448,224)
         for(let j=0;j<26;j++){
            const x=448*r(),y=28+88*r(),w=7+11*r()
            g.fillStyle='#b9b69b31';g.fillRect(x,y,w,133-y)
            for(let u=y+2;u<121;u+=5){g.fillStyle='#17283243';g.fillRect(x+1,u,w-2,3)}
         }
         for(let j=-8;j<468;j+=7){
            const h=67+43*r()
            g.fillStyle='#18242188';g.fillRect(j,h,2,157-h)
            for(let i=0;i<23;i++){
               g.fillStyle=['#6d734b50','#141d1d69','#15292a5d'][i%3]
               g.beginPath();g.arc(j+8*r()-4,h+39*r(),2+12*r(),0,TAU);g.fill()
            }
         }
         for(let j=0;j<57;j++){
            g.fillStyle=r()<.5?'#071e2063':'#bcb48433';g.fillRect(431*r(),143+81*r(),3+31*r(),r()*3)
         }
      })
      map.wrapS=T.RepeatWrapping
      glazing=cache.windows=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.113,metalness:.274,color:0xbbd3d3})
      glazing.onBeforeCompile=q=>q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
         vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(vNormal)),viewMatrix);
         vec2 index=vec2(r.z*.443+r.x*.218,.365+.752*r.y);
         vec3 grove=texture2D(map,index).rgb;
         diffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,grove,.538);
      `)
      glazing.customProgramCacheKey=()=>'kerbs-panes-2'
   }
   function letters(){
      if(!near)return
      if(cache.ledger){print=cache.ledger;return}
      const map=k.tex(1024,768,g=>{
         const title=(t,x,y,w,size,fill,font='Georgia')=>{
            g.fillStyle=fill;g.textAlign='center';g.font='bold '+size+'px '+font;g.fillText(t,x,y,w)
         }
         g.fillStyle='#d6c7a9';g.fillRect(0,0,1024,768)
         title('ALICE H. AND EDWARD A.',512,71,946,57,'#6c5c49')
         title('KERBS MEMORIAL',512,129,917,49,'#71614f')
         g.fillStyle='#212f37';g.fillRect(0,154,1024,198)
         title('CONSERVATORY WATER',512,230,932,69,'#f2dfb8')
         title('MODEL  YACHT  CLUB',512,308,883,42,'#c79651')
         g.fillStyle='#284443';g.fillRect(0,353,1024,415)
         g.strokeStyle='#a68f5e';g.lineWidth=2
         for(let j=0;j<4;j++){
            const x=j*256,c=x+128
            g.strokeRect(x+7,360,241,400)
            title(['CAFÉ','SAILING','REGATTA','KERBS'][j],c,408,205,36,'#ddd8be')
            g.beginPath();g.moveTo(c,443);g.lineTo(c,535);g.lineTo(c-48,535);g.closePath()
            g.fillStyle='#e3d6ae';g.fill();g.fillRect(c-54,543,101,7)
            g.beginPath();g.moveTo(c+7,476);g.lineTo(c+7,535);g.lineTo(c+42,535);g.closePath()
            g.fillStyle='#bd7453';g.fill()
            const rows=[['Espresso','Cold brew','Fresh lemonade','Ice cream','Pastries'],['Rental quay','Model boats','Radio control','Return here','after sailing'],['The pond','Six gates','Course opens','at the pier','Good luck'],['Conservatory','Water','Central Park','New York','Boat storage']]
            for(let i=0;i<5;i++)title(rows[j][i],c,601+i*31,206,22,'#e4dbbe')
         }
      })
      print=cache.ledger=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.764})
   }
   function notice(x,y,z,w,h,i,a=0){
      if(!near)return
      const shape=(u,v)=>[x+u*w*.5*cos(a),y+v*h*.5,z-u*w*.5*sin(a)]
      const u=i<2?0:(i-2)*.25,v=i<1?0:i===1?154/768:353/768
      const U=u+(i<2?1:.25),V=i===0?152/768:i===1?352/768:1
      quad(shape(-1,-1),shape(1,-1),shape(1,1),shape(-1,1),print,[u,1-V,U,1-V,U,1-v,u,1-v])
   }
   function brick(x,y,z,w,h,d,m=wall){
      if(far){B(x,y,z,w,h,d,m);return}
      const q=(i,j,k)=>[x+w*i*.5,y+h*j*.5,z+d*k*.5]
      for(let i of S){
         quad(q(-i,-1,i),q(i,-1,i),q(i,1,i),q(-i,1,i),m,[x-w*.5,y-h*.5,x+w*.5,y-h*.5,x+w*.5,y+h*.5,x-w*.5,y+h*.5])
         quad(q(i,-1,i),q(i,-1,-i),q(i,1,-i),q(i,1,i),m,[z-d*.5,y-h*.5,z+d*.5,y-h*.5,z+d*.5,y+h*.5,z-d*.5,y+h*.5])
      }
      quad(q(-1,1,-1),q(-1,1,1),q(1,1,1),q(1,1,-1),m,[0,0,0,d,w,d,w,0])
   }
   function lanternRoof(){
      // A coved lower slope, short axial ridge and drawn ribs terminating
      // exactly on the hips, following the retained lidar cross-sections.
      const profile=far?[[4.784,3.703],[3.125,4.639],[.021,7.716]]:
        [[4.784,3.703],[4.64,3.741],[4.17,3.91],[3.58,4.24],[2.918,4.836],[2.06,5.604],[1.459,6.241],[.863,6.91],[.335,7.413],[.021,7.716]]
      const row=(r,y,h,q)=>[h*(1.947+1.035*r),y,q*r]
      for(let h of S)for(let i=1;i<profile.length;i++){
         const [r,y]=profile[i-1],[R,Y]=profile[i]
         const w=1.947+1.035*r,W=1.947+1.035*R
         quad(row(r,y,-h,h),row(r,y,h,h),row(R,Y,h,h),row(R,Y,-h,h),copper,[-w,y,w,y,W,Y,-W,Y])
         quad(row(r,y,h,h),row(r,y,h,-h),row(R,Y,h,-h),row(R,Y,h,h),copper,[-r,y,r,y,R,Y,-R,Y])
         if(near){
            for(let a of S)bar(...row(r,y+.029,h,a),...row(R,Y+.029,h,a),.033,beam,metal)
            for(let j=-20;j<=20;j++){
               const x=j*.32
               function seam(cap,d,across){
                  if(abs(x)>cap-.044)return
                  const t=clamp((cap-abs(x))/(cap-d))
                  const a=mix(r,R,t),b=mix(y,Y,t)
                  const p=(v,y)=>across?[h*(1.947+1.035*v),y+.012,x]:[x,y+.012,h*v]
                  bar(...p(r,y),...p(a,b),.0123,0x597b6e,metal)
               }
               seam(w,W,false);seam(r,R,true)
            }
         }
      }
      B(0,7.711,0,3.968,.078,.098,beam,metal)
      B(0,3.631,0,13.839,.158,9.537,0x778c7e)
      for(let h of S){
         B(0,3.723,4.801*h,13.848,.116,.088,beam,metal)
         B(6.923*h,3.718,0,.077,.112,9.574,beam,metal)
      }
      // Copper chimney cap and flued ventilator on the south hip.
      brick(5.569,4.652,-.082,.921,2.263,.774)
      B(5.569,5.77,-.082,1.005,.175,.878,stone)
      B(5.569,5.891,-.082,.817,.105,.69,0x754533)
      if(near)for(let i of S)B(5.569+i*.201,5.944,-.082,.334,.022,.533,coal)
      ring(0,0,[[.338,7.691],[.362,7.91],[.367,8.432],[.445,8.498],[.445,8.587],[.298,8.628],
         [.286,8.972],[.18,9.368],[.019,10.367]],near?8:6,near?metal:roof,0x627f72)
      if(near)for(let i=0;i<8;i++){
         G(0,0,0,TAU*i/8,()=>{
            B(0,8.177,.345,.222,.438,.041,0x293a35)
            for(let j=0;j<8;j++)B(0,7.991+j*.054,.369,.228,.021,.044,0x9aa998,metal,0,-.33)
         })
      }
      token(post,0,10.536,0,.019,.478,.019,brass,metal)
      dot(0,10.457,0,.069,.067,.069,brass,metal)
      if(near){
         bar(-.377,10.622,0,.47,10.622,0,.017,brass,metal)
         quad([.45,10.622,0],[.311,10.69,0],[.329,10.621,0],[.311,10.559,0],0x9e874f)
         B(-.312,10.626,0,.153,.103,.021,brass,metal)
      }
   }
   function arcade(x,z,right=false){
      const r=1.045,h=2.58,sill=.396
      const section=(u)=>h+.389*(1-u*u)
      B(x,1.56,z,2.119,2.36,.043,windowBlue)
      B(x,1.491,z+.027,1.962,2.108,.024,glazing)
      B(x,.352,z+.057,2.303,.109,.208,slab)
      if(far)return
      const n=near?15:8
      for(let i=0;i<n;i++){
         const u=-1+2*i/n,v=u+2/n,a=section(u),b=section(v)
         const p=(s,y,z1)=>[x+s*r,y,z+z1]
         quad(p(u,h-.069,.043),p(v,h-.069,.043),p(v,b,.043),p(u,a,.043),glazing,[u*.5+.5,.667,v*.5+.5,.667,v*.5+.5,.95,u*.5+.5,.95])
         quad(p(u,a,.046),p(v,b,.046),p(v,b+.145,.046),p(u,a+.145,.046),i%2?0xb9745f:0xa76149)
         if(near){
            bar(...p(u,a,.057),...p(v,b,.057),.029,cream,metal)
            if(i>0)bar(...p(u,a+.028,.051),...p(u,a+.141,.051),.0068,stone,lambert)
         }
      }
      B(x,h+.476,z+.051,.201,.218,.111,slab)
      B(x,2.551,z+.057,2.114,.072,.062,cream)
      if(!near)return
      for(let i=-2;i<=2;i++){
         const u=i*.49,H=section(u)
         B(x+u*r,(sill+H)*.5,z+.058,i===0?.059:.031,H-sill,.034,i%2?cream:0xb5b79d,metal)
      }
      for(let i=1;i<5;i++)B(x,sill+i*.428,z+.071,2.026,.029,.019,0xacae9f,metal)
      for(let i of S)B(x+i*1.064,1.485,z+.047,.054,2.203,.072,cream)
   }
   function front(){
      // A genuine opening with two jambs. Both leaves are hinged back.
      for(let h of S){
         brick(h*3.855,1.784,4.424,5.534,3.704,.352)
         B(h*3.875,.094,4.631,5.574,.315,.097,stone)
         B(h*3.861,3.394,4.613,5.541,.064,.069,stone)
         arcade(h*4.449,4.614)
      }
      brick(0,3.078,4.425,2.183,1.015,.323)
      for(let h of S){
         B(h*1.251,1.494,4.59,.414,3.032,.315,plinth)
         B(h*1.043,1.275,4.389,.083,2.55,.488,0x635040)
         if(near){
            for(let i=1;i<=6;i++)B(h*1.251,.435*i,4.751,.412,.012,.019,0x9b8f79)
            B(h*1.256,.206,4.601,.489,.397,.415,stone)
            B(h*1.247,2.58,4.606,.557,.161,.412,0xddcfb1)
            B(h*1.095,1.313,3.838,.097,2.554,.985,windowBlue)
            B(h*1.029,1.54,3.829,.023,1.775,.769,glazing)
            B(h*1.004,.297,3.829,.031,.402,.791,0x465d58)
            for(let i=0;i<4;i++)B(h*1.003,1.069+i*.364,3.83,.031,.037,.828,0xb69c72)
            B(h*.971,1.105,3.495,.072,.213,.037,brass,metal)
         }
      }
      B(0,2.895,4.613,2.957,.594,.338,plinth)
      notice(0,2.895,4.79,2.807,.446,0)
      B(0,3.201,4.594,3.084,.099,.447,stone)
      if(near){
         B(-2.213,1.562,4.65,.598,.841,.075,brass,metal)
         notice(-2.213,1.566,4.691,.539,.782,5)
         for(let i of S){
            const x=i*1.759
            B(x,2.01,4.762,.087,.359,.274,iron,metal)
            B(x,2.043,4.949,.156,.294,.159,cream)
            B(x,2.205,4.949,.222,.045,.229,iron,metal)
            B(x,1.874,4.949,.199,.041,.204,iron,metal)
         }
      }
   }
   function wings(){
      brick(0,1.793,-4.411,13.239,3.707,.361)
      if(!far)G(0,0,0,pi,()=>{for(let x of [-4.36,0,4.36])arcade(x,4.603)})
      for(let h of S){
         brick(h*6.471,1.768,0,.264,3.612,8.893)
         brick(h*9.886,1.414,.024,6.542,3.123,7.057)
         B(h*9.894,.123,.024,6.566,.421,7.138,stone)
         B(h*9.902,2.969,.024,6.76,.115,7.294,beam,metal)
         B(h*9.901,3.036,.024,6.543,.044,7.083,0x62695f)
         for(let t of S){
            B(h*9.934,2.664,.024+t*3.564,6.472,.094,.062,0xbb947b)
            if(near)for(let j=0;j<10;j++){
               const x=h*(6.975+j*.641)
               B(x,.652,t*3.573+.024,.307,.307,.035,j%2?0xd9c7a4:0xcdb490,null,0,0,.7854)
               B(x,.652,t*3.596+.024,.191,.191,.025,rosy,null,0,0,.7854)
            }
         }
         G(h*13.164,0,0,h*HALF,()=>{
            B(.116,1.166,.017,1.19,2.305,.068,0x493d32)
            B(.117,1.164,.059,1.024,2.214,.036,0x364c4e)
            if(near){
               B(.48,1.027,.111,.072,.174,.099,brass,metal)
               for(let i=0;i<9;i++)B(.12,.263+i*.069,.084,.745,.029,.026,0x756e62)
            }
         })
      }
      brick(-8.94,1.074,-6.268,5.679,2.578,5.56)
      B(-8.954,2.39,-6.297,5.802,.149,5.682,0x75817a)
      for(let i=0;i<3;i++){
         const x=7.81+i*1.967
         B(x,1.774,3.58,1.609,1.489,.078,windowBlue)
         B(x,1.789,3.633,1.413,1.327,.049,glazing)
         B(x,.979,3.62,1.76,.086,.208,stone)
         if(near){
            for(let h of S)B(x+h*.246,1.792,3.666,.036,1.342,.04,0xbdbeab)
            for(let j=0;j<2;j++)B(x,1.568+j*.47,3.683,1.539,.036,.038,0xb4b79e)
         }
      }
      B(-9.9,1.732,3.6,5.663,1.574,.168,0x263337)
      B(-9.9,1.046,3.901,5.883,.119,.792,stone)
      B(-9.9,2.651,4.255,6.057,.101,1.648,copper,-0,.234)
      if(near){
         for(let h of S){
            B(-9.9+h*2.741,1.784,3.769,.096,1.422,.111,windowBlue)
            B(-9.9+h*.942,1.784,3.752,.091,1.378,.087,windowBlue)
            bar(-9.9+h*2.785,1.623,3.629,-9.9+h*2.785,2.45,4.995,.026,iron,metal)
         }
         for(let i=0;i<3;i++)notice(-11.752+1.847*i,1.813,3.695,.706,1.053,i===1?3:2)
         for(let i=0;i<8;i++)token(post,-12.41+i*.703,1.204,4.011,.071,.194,.071,i%3?cream:pine)
      }
   }
   function building(){
      G(house,F,Z0,-HALF,()=>{
         phase(lanternRoof);phase(front);phase(wings);phase(cabin)
         for(let h of S)phase(function hullRack(){racks(h)})
      })
   }
   function boatModel(x,y,z,a,s,m,setup=true){
      const stations=full&&setup?12:setup?7:4
      G(x,y,z,a,()=>{
         // A hollow varnished half-model built on the same mould as the
         // pond boats. Wider underbody on those displayed in shop cradles.
         const p=(t,i,d)=>{
            const h=.131+.033*(t-.37)**2,w=.137*(1-.626*pow(1-t,6))*(1-.96*pow(t,2))
            return [s*(t-.5),s*((1-.783*d)*h+.014),s*(1-.51*d)*i*w]
         }
         for(let i of S)for(let j=0;j<stations;j++){
            const t=j/stations,u=(j+1)/stations
            quad(p(t,i,1),p(u,i,1),p(u,i,.24),p(t,i,.24),m)
            quad(p(t,i,.24),p(u,i,.24),p(u,i,0),p(t,i,0),cream)
            quad(p(t,i,0),p(u,i,0),p(u,0,0),p(t,0,0),0x9b6c45)
         }
         for(let i of S)B(i*.236*s,.054*s,0,.046*s,.107*s,.234*s,0x7b553e)
         B(-.036*s,.159*s,0,.263*s,.077*s,.166*s,0x71452f)
         if(!setup)return
         bar(0,.167*s,0,0,1.268*s,0,.009,0x9b7248)
         bar(-.418*s,.262*s,0,0,.262*s,0,.007,brass)
         quad([-.012*s,.273*s,0],[-.012*s,1.224*s,0],[-.057*s,1.206*s,0],[-.405*s,.279*s,0],lambert,null,0xeee4c8)
         quad([.018*s,1.086*s,-.011],[.039*s,1.043*s,-.011],[.446*s,.244*s,-.011],[.124*s,.267*s,-.011],lambert,null,0xeee2c5)
         quad([-.009*s,1.148*s,.003],[-.007*s,1.221*s,.003],[-.056*s,1.206*s,.003],[-.078*s,1.142*s,.003],m)
         bar(0,1.261*s,0,.475*s,.152*s,0,.003,0x886e4b)
         bar(0,1.261*s,0,-.45*s,.149*s,0,.003,0x886e4b)
      })
   }
   function cabin(){
      if(far)return
      // The central open floor is real; shell mass remains only in the
      // two side service wings. The rack and craft display is interpretive.
      const plaster=0xc9baa0,timber=0x6f4835
      quad([-6.36,.009,-4.247],[-6.36,.009,4.306],[6.36,.009,4.306],[6.36,.009,-4.247],inside,[0,0,0,8.55,12.72,8.55,12.72,0])
      B(0,.012,4.413,2.074,.016,.462,stone)
      B(0,3.463,0,12.887,.161,8.659,plaster)
      B(0,2.958,4.207,2.194,.861,.096,plaster)
      B(0,1.574,-4.221,12.679,3.541,.062,0xb8ac96)
      for(let h of S){
         B(h*6.309,1.62,0,.089,3.501,8.453,plaster)
         B(h*3.794,1.678,4.217,5.572,3.37,.073,plaster)
         B(h*6.24,.46,0,.107,.858,8.412,timber)
         B(h*3.802,.467,4.138,5.511,.881,.094,timber)
         B(h*4.398,1.907,4.133,1.696,1.984,.053,glazing)
         B(h*4.398,.92,4.073,1.833,.072,.223,0xb3916b)
         for(let j=0;j<5;j++)B(h*4.398,1.003+j*.428,4.091,1.719,.034,.033,cream)
         for(let j=0;j<4;j++)B(h*(3.55+j*.56),1.914,4.091,.031,1.872,.043,cream)
      }
      if(!near)return
      // Wall ledgers, tie beams and suspension brackets under the ceiling.
      const opal=mat('opal',{roughness:.263,color:0xfff1cc,emissive:0xf8c77e,emissiveIntensity:1.333})
      for(let i=-3;i<=3;i++){
         const x=i*1.961
         B(x,3.285,0,.132,.261,8.502,timber)
         for(let h of S){
            bar(x,3.163,h*3.271,x,2.514,h*4.178,.073,timber,null,true)
            if(i%2)continue
            const z=h*1.936
            bar(x,3.22,z,x,2.927,z,.011,iron,metal)
            ring(x,z,[[.041,2.968],[.064,2.936],[.196,2.837],[.219,2.79],[.196,2.771],[.044,2.854]],10,metal,0x315044)
            dot(x,2.793,z,.121,.076,.121,opal)
         }
      }
      for(let j=-2;j<=2;j++)B(0,3.148,j*1.896,12.59,.071,.094,0x916341)
      B(0,2.397,-4.126,4.796,1.126,.132,timber)
      notice(0,2.412,-4.048,4.693,1.004,1)
      for(let h of S){
         B(3.564*h,2.416,-4.115,1.163,1.691,.109,brass,metal)
         notice(3.564*h,2.416,-4.049,1.062,1.611,h===1?4:3)
         const x=2.864*h
         B(x,.798,-.248,1.361,.982,3.119,0x705239)
         B(x,1.317,-.248,1.437,.137,3.208,0xa26e45)
         B(x,.227,-.248,1.257,.413,2.943,0x583b2f)
         for(let i of S){
            B(x+i*.678,.767,-.248,.039,.782,2.674,0xaa784c)
            for(let j=0;j<3;j++)B(x+i*.704,.529+.213*j,-.248,.031,.033,2.693,0x6c4935)
            for(let j=0;j<6;j++)dot(x+i*.738,.602+.201*floor(j/2),-.829+1.162*(j%2),.027,.021,.049,brass,metal)
         }
         boatModel(x,1.386,-.287,HALF*h,1.308,h<0?navy:burgundy)
         B(x,1.411,1.028,.445,.091,.168,brass,metal)
         notice(x,1.561,1.061,.246,.347,5)
      }
      // Counter and brass fittings, ledger slots, stacked varnish tins.
      B(0,.48,-3.587,10.936,.936,.838,0x77543c)
      B(0,.977,-3.588,11.07,.075,.91,0xb18058)
      for(let i=-7;i<=7;i++){
         const x=i*.708
         B(x,.45,-3.163,.617,.738,.045,0x986d4c)
         B(x,.779,-3.115,.144,.037,.057,brass,metal)
         if(i%3!==1)continue
         for(let j=0;j<4;j++)B(x,.924+j*.042,-3.462,.258,.037,.298,j%2?cream:windowBlue)
      }
      for(let i=-2;i<=2;i++){
         const x=i*.811
         token(post,x,1.147,-3.761,.098,.257,.098,enamel[i+3])
         token(post,x,1.286,-3.761,.107,.024,.107,brass,metal)
      }
      for(let i of S){
         B(i*4.821,1.181,-3.933,.957,.039,.354,cedar)
         boatModel(i*4.821,1.204,-3.781,0,.791,navy)
      }
   }
   function racks(h){
      if(!near)return
      B(6.15*h,1.674,.452,.192,3.235,5.089,0x493828)
      for(let j=0;j<5;j++){
         const z=-2.037+j*1.237
         B(5.582*h,1.651,z,.087,3.264,.104,0xb5956b)
         B(5.471*h,1.655,z,.029,3.261,.026,brass,metal)
      }
      for(let j=0;j<5;j++){
         const y=.382+j*.616
         B(5.634*h,y,.432,.689,.067,5.13,cedar)
         for(let i=0;i<4;i++){
            const z=-1.427+i*1.234
            boatModel(5.445*h,y+.034,z,h*HALF,.922,enamel[(i+2*j+(h===1?2:0))%8],false)
            B(5.27*h,y,z,.019,.044,.179,cream)
         }
      }
   }
   const lamps=[[-36.97,-1267.568],[-36.97,-1258.432],[-29.955,-1242.719],[-25.032,-1282.983]]
   function planters(){
      const t=k.world?.motion?.t
      const trees=[[-34.94,14.81,-1277.2,9.813,4.732,.238,8,.631],[-34.728,14.81,-1248.862,11.962,5.34,.348,1,.256]]
      t?.planted?.(trees,{name:'Kerbs planters',far:!near})
      for(let h of S){
         const z=Z0+10.261*h
         B(-35.061,14.238,z,4.568,1.019,12.396,basalt)
         B(-35.061,14.711,z,4.623,.104,12.467,grout)
         B(-35.061,14.791,z,4.139,.112,12.021,grassWalk)
         if(far)continue
         for(let i=0;i<=12;i++){
            const y=z-6.212+1.036*i
            B(-37.352,14.281,y,.018,.76,.015,0x5a5650)
         }
         for(let i of S){
            const x=-35.061+2.173*i
            bar(x,15.316,z-6.123,x,15.316,z+6.123,.029,iron,metal)
            for(let j=0;j<=8;j++){
               const w=z-6.125+j*1.53125
               bar(x,14.733,w,x,15.344,w,.024,iron,metal)
               if(near)dot(x,15.354,w,.038,.046,.038,iron,metal)
            }
            const w=z+6.122*i
            bar(-37.231,15.314,w,-32.884,15.314,w,.026,iron,metal)
            if(near){
               for(let j=1;j<26;j++)B(-37.232+4.346*j/26,15.049,w,.015,.532,.018,0x3b4137,metal)
               for(let j=1;j<71;j++)B(x,15.04,z-6.125+12.25*j/71,.016,.561,.019,0x313630,metal)
            }
         }
      }
   }
   function laurels(h){
      const R=k.rng(h>0?7819:628)
      const bed=nursery
      for(let j=0;j<11;j++)for(let i=0;i<3;i++){
         const x=-36.276+i*1.221+R()*.328,z=Z0+h*(5.057+j*1.054+R()*.245),top=.433+.428*R()+sin(j*.381)*.24
         const green=0x37462a
         if(bed){
            bed.add(i===1?'laurel':'grass',x,14.806,z,1.118+R()*.691,top+.163,i===1?0x91b17a:0xcdc382)
            if(i===1)dot(x,14.884,z,.681,top*.554,.674,green)
         }else dot(x,14.891,z,.804,top*.796,.715,green)
         if(near&&i===0){
            for(let q=0;q<4;q++){
               const u=x+R()*.841-.504,v=z+R()*.772-.345,y=15.157+R()*.427
               bar(u-.079,14.791,v-.052,u,y,v,.007,leaf)
               dot(u,y,v,.042,.049,.039,q%2?0xe9ad5f:0xb8553e)
            }
         }
      }
   }
   function furniture(){
      if(far)return
      for(let [x,z,a,w] of benches){
         const y=grade(x,z)
         G(x,y,z,a,()=>{
            if(!near){
               B(0,.418,0,w,.111,.441,0x23443b)
               B(0,.699,-.245,w,.42,.086,0x2d493f)
               return
            }
            for(let h of S){
               const u=h*(w*.5-.293)
               bar(u,-.103,-.163,u,.447,-.187,.043,iron,metal)
               bar(u,-.083,.187,u,.396,.126,.047,iron,metal)
               bar(u,.336,-.17,u,.942,-.322,.034,iron,metal)
               bar(u,.391,-.223,u,.386,.251,.042,iron,metal)
               bar(u,.693,-.253,u,.672,.166,.027,iron,metal)
               bar(u,.672,.166,u,.497,.215,.026,iron,metal)
            }
            for(let j=0;j<5;j++){
               const c=[0x305147,0x284c40,0x294a40,0x335444,0x2c483e][j]
               B(0,.419,-.174+j*.101,w,.059,.091,c)
               B(0,.519+j*.093,-.201-j*.021,w,.084,.048,c,null,0,-.212)
            }
            B(0,.868,-.242,.327,.076,.021,brass,metal,0,-.212)
         })
      }
      for(let [x,z] of lamps){
         const y=x< -35?14.76:grade(x,z)
         ring(x,z,[[.23,y-.12],[.219,y+.312],[.161,y+.531],[.082,y+.823],[.043,y+3.142],[.117,y+3.237],[.117,y+3.371]],9,near?metal:iron,0x2d332e)
         dot(x,y+3.598,z,.198,.319,.198,0xe8dcd0)
         if(near){
            ring(x,z,[[.221,y+3.744],[.203,y+3.83],[.12,y+3.964],[.034,y+4.016]],10,metal,0x343731)
            for(let j=0;j<4;j++){
               const a=HALF*j
               bar(x+.094*sin(a),y+3.31,z+.094*cos(a),x+.204*sin(a),y+3.779,z+.204*cos(a),.009,iron,metal)
            }
            dot(x,y+4.034,z,.05,.087,.05,iron,metal)
         }
      }
      for(let [x,z] of [[-32.972,-1267.544],[-32.972,-1258.435]]){
         const g=14.787
         for(let h of S)B(x,g+.531,z+.241*h,.045,1.132,.046,iron,metal)
         B(x,g+.885,z,.063,.802,.55,0x3c4233)
         notice(x-.037,g+.879,z,.491,.731,z<Z0?3:4,-HALF)
      }
   }
   function cafe(){
      if(far)return
      for(let [x,z] of bistro){
         const y=grade(x,z)
         token(post,x,y+1.441,z,.039,2.978,.039,cedar)
         token(post,x,y+.744,z,.596,.069,.596,0x829083,metal)
         token(post,x,y+.124,z,.273,.336,.273,0x31433d,metal)
         const t=y+2.796
         ring(x,z,[[.039,t+.174],[.389,t+.025],[1.411,t-.286],[1.493,t-.358],[1.499,t-.464]],10,near?lambert:stone,0xe1dbc7)
         if(!near)continue
         for(let j=0;j<10;j++){
            const a=TAU*j/10
            bar(x,t+.116,z,x+1.476*sin(a),t-.387,z+1.476*cos(a),.014,pine,metal)
         }
         for(let j=0;j<3;j++){
            const a=TAU*j/3+.232,c=cos(a),d=sin(a)
            G(x+.869*d,y,z+.869*c,pi+a,()=>{
               for(let o=0;o<5;o++){
                  B(0,.443,-.166+o*.084,.426,.026,.069,0x8c6645)
                  B(0,.587+o*.058,-.211-.011*o,.421,.042,.014,0x917351)
               }
               for(let h of S){
                  bar(.177*h,-.078,.196,.177*h,.842,-.244,.014,iron,metal)
                  bar(.177*h,-.077,-.192,.177*h,.493,.138,.015,iron,metal)
               }
            })
         }
         token(post,x-.167,y+.858,z+.218,.041,.16,.041,cream)
         B(x+.16,y+.787,z-.143,.176,.013,.218,stone)
      }
   }
   function courts(){
      for(let a of [alice,poet]){
         const [x,z,y,d]=a,book=a===poet
         G(x,y,z,book?HALF+.042:.025,()=>{
            const r=book?2.112:2.844
            ring(0,0,[[r+.109,-.037],[r+.109,.035],[r+.091,.046],[r,.046],[r,.063],[r-.028,.074],[r-.085,.074]],near?62:26,grout)
            disk(0,.074,0,r-.085,book?plinth:grout,near?62:26)
            ring(0,0,[[r+.151,.018],[r+.224,.019]],near?62:26,0x655341)
            if(book){
               brick(0,.358,-.113,2.308,.649,1.222,plinth)
               brick(0,.717,-.113,2.407,.097,1.319,plinth)
               B(0,.67,.515,2.258,.044,.043,0x8e7563)
            }
            if(!near)return
            for(let j=0;j<13;j++){
               const a=TAU*j/13
               B((r+.321)*sin(a),.011,(r+.321)*cos(a),.462,.009,.139,0x8d7245,metal,a)
            }
         })
      }
   }
   function courtFurniture(){
      if(!near)return
      const R=k.rng(39618)
      for(let a of [alice,poet]){
         const [x,z,y,d]=a,w=a===alice,angle=w?.026:HALF+.038
         const r=d-.588,t=w?.79:.361
         const arc=TAU-2*t
         const n=w?28:18
         const point=(r,u)=>[x+r*sin(angle+t+arc*u),z+r*cos(angle+t+arc*u)]
         const hedge=nursery
         for(let i=0;i<n;i++){
            const b=angle+t+arc*((i+.5)/n),len=2*r*sin(arc*.5/n)
            const [u,v]=point(r,(i+.5)/n),top=floorAt(a,u,v)+.618
            {
               B(u,top-.526,v,len+.004,.943,.46,0xa39887,null,b)
               B(u,top-.055,v,len+.024,.114,.545,0xb7aa94,null,b)
            }
            if(i%3!==2&&i>0&&i<n-1&&(i!==n-4||!w)){
               const [sx,sz]=point(r-.799,(i+.5)/n),seat=floorAt(a,sx,sz)+.446
               G(sx,seat,sz,b,()=>{
                  for(let q of S)B(q*.573,-.338,0,.184,.614,.428,0x9c907c)
                  for(let j=0;j<4;j++)B(0,-.034,j*.114-.157,len-.241,.067,.103,0x2d4e45)
               })
            }
            const [x0,z0]=point(r+.333,(i+.5)/n)
            hedge?.add('laurel',x0,floorAt(a,x0,z0)-.056,z0,1.524+.573*R(),.72+.663*R(),0x95b789)
         }
      }
   }
   // Sculptures are hand built in metres. Deep creases retain patina and
   // the heavily rubbed cap and paws catch the warm, polished reflection.
   const honey=0xd39448,gold=0xe8b966,wax=0xf5c678,mahogany=0x966446,umber=0x593927
   const bronze=0xb47c4b,rub=0xffdb83,bronzeDark=0x7d5731
   function bronzes(){
      const library=window.CityParkCast
      if(!library)return
      if(far){
         for(let a of [poet,alice]){
            const [x,z,y]=a
            dot(x,y+.78,z,.562,1.11,.546,0x594431)
            dot(x,y+1.98,z,.331,.397,.312,0x876748)
         }
         return
      }
      const job=library.palette(k)
      phase(function castMetal(){
         const step=job.next()
         if(!step.done){phase(castMetal);return}
         function process(a,name,fn){
            const F=library.foundry(k,near?full?2:1:0,true)
            const material=cache[name]||=castFinish(step.value.bronze,a)
            F.group(a[0],a[2]+(a===alice?.084:.056),a[1],a===alice?.025:HALF+.042,0,0,()=>fn(F))
            F.emit(material)
         }
         phase(function cap(){process(alice,'Alice',mushroomBed)})
         phase(function aliceDress(){process(alice,'Alice',aliceFrock)})
         phase(function aliceLocks(){process(alice,'Alice',aliceHair)})
         phase(function whiteRabbit(){process(alice,'Alice',rabbit)})
         phase(function teaParty(){process(alice,'Alice',hatter)})
         phase(function kitten(){process(alice,'Alice',cats)})
         phase(function book(){process(poet,'Andersen',storyteller)})
         phase(function poetPose(){process(poet,'Andersen',andersenHead)})
      })
   }
   function castFinish(source,a){
      const mat=source.clone()
      mat.defines={...source.defines}
      mat.userData.kerbsBronze=a===alice?1:2
      mat.roughness=.327
      mat.customProgramCacheKey=()=>'Kerbs-burnished-2'
      mat.onBeforeCompile=q=>{
         source.onBeforeCompile(q)
         q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',`
             #if PLAZA_METAL > 0
             float polished=smoothstep(.092,.183,diffuseColor.r);
             outgoingLight+=vec3(.348,.201,.063)*polished*(.46+.54*shine);
             outgoingLight+=vec3(.069,.053,.032)*smoothstep(.023,.13,diffuseColor.r);
             outgoingLight+=polished*reflection*.16*vec3(.9,.712,.439);
             #endif
             #include <opaque_fragment>
         `)
      }
      return mat
   }
   function mushroom(F,x,z,h,w,d,lean){
      const {tube,sheet,fine,mid}=F
      const n=mid?10:fine?37:21,r=fine?2:1
      const b=w*.286
      tube([[x,.036,z,b*1.277],[x+lean,.196*h,z+.094*w,b*.993],[x-lean*.24,.49*h,z+.148*w,b*.774],
         [x,.803*h,z,b*1.163],[x,.939*h,z,b*1.67]],mahogany,n,null,r)
      const rings=[[.018,-.023,.872],[.271,-.02,.887],[.634,-.071,.981],[.872,-.128,1.07],
        [.978,-.189,1.021],[1,-.258,.951],[.977,-.334,.871],[.866,-.308,.57],[.641,-.295,.491],[.319,-.345,.476]]
      const point=(a,j)=>{
         const [R,v,q]=rings[j],t=a*TAU
         const r=R*(1+.029*sin(5*t)+.017*cos(3*t))
         const y=h+min(.998,h*.717)*(v+.028*r*cos(3*t)+.019*r*sin(6*t))
         return [x+w*r*sin(t),y,z+d*r*cos(t),q*(.93+.14*sin(5*t+j)+.09*cos(17*t))]
      }
      sheet(n,9,(u,v,i,j)=>point(u,j),rub,true)
      if(!mid)for(let i=0;i<(fine?29:16);i++){
         const t=i/(fine?29:16)
         tube([9,8,7].map(j=>[...point(t,j).slice(0,3),.027*min(w,.847)]),bronzeDark,4)
      }
   }
   function mushroomBed(F){
      const {oval,sheet,fine,mid}=F
      sheet(fine?47:23,4,(u,v)=>{
         const a=TAU*u,r=(1-v*.93)*(1+.023*sin(11*a)+.05*sin(7*a))
         return [2.451*r*sin(a),.038+.059*v+.023*sin(a*9),1.963*r*cos(a),.56+.32*cos(a*3)]
      },bronze,true)
      mushroom(F,0,-.053,1.596,1.687,1.432,-.063)
      mushroom(F,1.104,1.121,1.072,.593,.542,.026)
      mushroom(F,.445,1.509,.503,.328,.321,-.073)
      mushroom(F,-1.619,-.441,.681,.617,.637,.012)
      mushroom(F,.826,-1.115,.961,.81,.557,-.016)
      if(!mid)for(let i=0;i<(fine?21:14);i++){
         const t=i*2.64,u=sin(t),v=cos(t)
         oval(1.937*u,.089,1.546*v,.131,.072,.157,i%3?mahogany:gold,.25,t,.16,5)
      }
   }
   function aliceFrock(F){
      const {fine,mid,group,oval,sheet,tube,hoop}=F,n=fine?16:mid?7:11,r=fine?2:1
      const hem=(a,v)=>{
        const t=TAU*a,h=1.963-.484*v
        const wave=.048*sin(13*t+1.66*v)+.024*cos(19*t-1.5*v)+.018*sin(7*t)
        const w=.232+v*(1.146-.519*v+wave)
        const y=h+v*.012*cos(t)+sin(t*2)*v*.046+v*.612*wave-.164*(1-v)*v
        const d=.183+v*(1.072-.26*v+wave)
        return [w*sin(t),y,-.114+v*.191+d*cos(t),.744+wave*3.772+.135*cos(t)]
      }
      sheet(fine?53:mid?13:35,mid?4:8,(u,v)=>hem(u,v),honey,true)
      if(!mid){
         tube(Array.from({length:49},(_,i)=>[...hem(i/48,1).slice(0,3),.027]),gold,5)
         for(let i=0;i<19;i++){
            const u=(i+.25)/19
            tube([.153,.43,.718,.977].map(v=>[...hem(u,v).slice(0,3),.018]),i%4?gold:honey,5)
         }
      }
      tube([[0,1.798,-.164,.298,.237],[0,1.934,-.199,.232,.216],[0,2.046,-.207,.249,.184],
        [0,2.215,-.202,.296,.222],[0,2.354,-.182,.312,.201],[0,2.412,-.168,.194,.152],
        [0,2.423,-.163,.127,.116]],honey,n,[1,0,0],r)
      tube([[0,2.301,-.159,.151,.163],[0,2.484,-.128,.103,.113],[0,2.564,-.114,.146,.144]],gold,n)
      if(!mid){
         const bib=(u,v)=>{
            const m=2*u-1,w=.181+.067*v
            return [m*w,2.327-.426*v+.078*m*m,-.006+.083*sin(pi*v)-.054*m*m+.032*v,.884+.085*cos(u*38)]
         }
         sheet(14,7,bib,gold)
         for(let i of [0,1])tube([0,.264,.65,1].map(v=>[...bib(i,v).slice(0,3),.016]),wax,5)
         hoop(0,1.93,-.159,.277,.223,.028,mahogany,n,HALF)
         for(let i=0;i<4;i++)oval(0,2.259-.077*i,.062,.019,.021,.023,rub,0,0,0,5)
      }
      oval(0,1.611,.019,.827,.194,.684,bronze,.038,-.168,.078,n)
      oval(-.527,1.629,.12,.427,.164,.456,honey,.152,.233,-.109,n)
      if(!mid)for(let h of S){
         tube([[.211*h,1.613,.101,.102],[.536*h,1.657,.271,.124],[.702*h,1.635,.091,.103],
           [.675*h,1.616,-.144,.108],[.471*h,1.607,-.267,.082]],honey,n,null,2)
         for(let i=0;i<7;i++){
            const t=i/6
            tube([[h*(.431+t*.214),1.768,.029+t*.221,.016],
               [h*(.491+t*.329),1.717,.066+t*.187,.025],[h*(.578+t*.317),1.641,.108+t*.197,.019],
               [h*(.541+t*.398),1.55,.143+t*.272,.009]],i%3===0?gold:honey,5)
         }
      }
      for(let h of S){
         oval(.318*h,2.298,-.174,.168,.159,.193,bronze,-.222,-h*.494,h*.443,n)
         const x=h>0?1.338:-1.128,y=h>0?1.894:2.002
         tube([[.365*h,2.244,-.151,.109],[.501*h,2.141,-.107,.084],
           [.744*h,2.047-.036*h,-.045,.082],[.837*h,2.053-.062*h,-.002,.067],
           [mix(.876*h,x,.61),mix(2.046-.067*h,y,.605),.137,.053],[x,y,.229,.048]],gold,n,null,r)
         if(!mid){
            hoop(.439*h,2.201,-.139,.122,.114,.012,wax,11,1.004,0,h*.766)
            group(x,y,.229,1.116*h,1.977,-.193*h,()=>window.CityParkCast.hand(F,true),.829)
         }else oval(x,y,.231,.092,.082,.11,rub)
      }
      oval(.716,1.573,.093,.342,.145,.339,gold,.119,.214,.032,n)
      oval(.746,1.586,.232,.29,.126,.29,honey,.186,.437,.063,n)
   }
   function aliceHair(F){
      const {fine,mid,group,oval,tube,sheet}=F
      group(0,2.673,-.061,-.384,.234,-.101,()=>{
         const n=fine?19:mid?8:12
         // Rounded cheeks, brow and nose. A second skin builds the long
         // hair and overhanging curls, preserving the hollow at her nape.
         tube([[0,-.235,.093,.038,.057],[0,-.209,.073,.103,.107],[0,-.163,.04,.146,.147],
            [0,-.092,.011,.177,.174],[0,-.025,.018,.188,.169],[0,.035,.013,.189,.177],
            [0,.113,.021,.177,.169],[0,.199,0,.142,.134],[0,.251,-.013,.037,.046]],gold,n,[1,0,0],fine?2:1)
         oval(0,.073,-.049,.213,.223,.197,honey,.114,0,.026,n)
         if(!mid){
            tube([[0,.037,.179,.021],[0,-.001,.191,.019],[0,-.033,.213,.023],[0,-.049,.187,.032]],wax,7)
            for(let i of S){
               oval(i*.178,.002,.016,.029,.062,.043,bronze,0,0,0,6)
               oval(i*.071,-.008,.178,.049,.019,.014,bronzeDark,0,i*.223,i*.164,7)
               oval(i*.07,-.009,.183,.041,.012,.015,gold,0,i*.254,i*.193,7)
               oval(i*.061,-.009,.193,.012,.012,.006,umber,0,0,0,6)
               tube([[i*.022,.031,.189,.008],[i*.074,.042,.188,.013],[i*.128,.033,.158,.004]],mahogany,5)
               tube([[0,-.107,.191,.006],[i*.024,-.112,.188,.009],[i*.063,-.097,.169,.003]],mahogany,6)
               tube([[i*.032,-.018,.178,.005],[i*.092,-.002,.182,.009],[i*.127,.001,.154,.002]],honey,4)
               oval(i*.027,-.048,.193,.016,.012,.012,gold,0,0,0,5)
            }
            oval(0,-.121,.186,.047,.011,.011,wax,0,0,0,6)
         }
         for(let i of S){
            oval(.16*i,-.037,-.121,.119,.285,.193,bronze,-.344,0,0,n)
            const curls=mid?4:fine?14:9
            for(let j=0;j<curls;j++){
               const v=j/curls,x=i*(.023+.17*sin(v*1.793)),f=sin(j*.237)
               tube([[x*.126,.254,-.018,.022],[x*.739,.235+.036*v,.078-v*.207,.041],
                 [i*(.071+.129*v),.159+.029*f,.163-v*.29,.045],
                 [i*(.178+.045*v),.041+.023*f,.111-v*.343,.041],
                 [i*(.231+.054*f),-.178,.068-v*.36,.056],
                 [i*(.192+.101*v),-.308-.168*v,.093-v*.398,.042],
                 [i*(.206+.135*f),-.369-.219*v,.174-v*.358,.046],
                 [i*(.226+.089*v),-.436-.212*v,.194-v*.404,.016]],
                 [bronze,mahogany,honey,bronzeDark][j%4],fine?6:4,null,fine?2:1)
            }
         }
         if(!mid)for(let j=0;j<12;j++){
            const a=(j-5.5)*.183
            tube([[0,.251,.012,.021],[.119*sin(a),.25,.116,.034],
              [.216*sin(a),.204,.162-.014*abs(a),.032],[.195*sin(a),.144-.029*cos(7*a),.197-.039*abs(a),.026],
              [.201*sin(a)+.021,.112-.033*cos(7*a),.176-.022*abs(a),.017]],j%2?bronze:honey,5)
         }
      })
   }
   function rabbit(F){
      const {fine,mid,group,oval,tube,hoop,rod}=F,n=fine?13:mid?6:9
      group(-1.986,.08,.397,1.17,-.079,.011,()=>{
         oval(0,.662,-.103,.312,.451,.269,bronze,-.319,0,0,n)
         tube([[0,.343,-.151,.137,.179],[0,.565,-.115,.254,.299],[0,.853,-.088,.227,.247],
            [0,1.024,-.038,.263,.218],[0,1.181,.013,.214,.169],[0,1.301,.041,.108,.107]],honey,n)
         oval(0,1.431,.073,.206,.223,.213,gold,.121,0,0,n)
         oval(0,.591,-.329,.163,.159,.173,bronze)
         for(let h of S){
            oval(h*.149,.385,-.006,.171,.295,.198,bronze,.409,0,-h*.219,n)
            oval(h*.144,.164,.063,.1,.19,.111,mahogany,.047,0,0,n)
            oval(h*.184,.061,.245,.113,.089,.266,gold,0,h*.223,0,n)
            tube([[h*.05,1.545,.044,.047,.046],[h*.119,1.807,-.026,.081,.058],
               [h*.154,2.014,-.039-h*.041,.079,.049],[h*.209,2.179,-.069-h*.081,.049,.034],
               [h*.182,2.249,-.097-h*.093,.013,.016]],wax,n,null,fine?2:1)
            oval(.158*h,1.96,-.004-.07*h,.047,.238,.026,bronzeDark,-.187,0,-h*.189,n)
            oval(h*.119,1.502,.232,.044,.049,.032,bronzeDark,.085,0,0,n)
            oval(h*.119,1.509,.254,.023,.028,.026,wax,0,0,0,7)
            oval(h*.063,1.394,.272,.091,.067,.079,wax,0,0,0,n)
            oval(h*.11,1.209,.218,.088,.043,.056,bronze,.011,h*.236,-h*.321,n)
            tube([[.193*h,1.115,.037,.116],[.282*h,1.046,.144,.081],[.227*h,.998,.296,.087],
                 [.141*h,1.183+.069*h,.43,.075],[.131*h,1.291+.073*h,.524,.049]],gold,n)
            oval(.115*h,1.311+.066*h,.543,.077,.042,.107,wax,-.285,0,0,n)
         }
         oval(0,1.426,.338,.053,.042,.045,mahogany)
         if(mid)return
         for(let h of S){
            tube([[.101*h,1.18,.171,.043],[.173*h,1.159,.14,.048],
              [.092*h,1.055,.193,.037],[.019*h,.848,.18,.012]],wax,6)
            for(let j=0;j<3;j++)rod([.076*h,1.391,.316],[h*(.243+.021*j),1.425-.042*j,.312-.039*j],.004,honey,4)
         }
         hoop(0,1.201,.031,.249,.21,.028,wax,13,1.366)
         // Pocket watch and chain.
         oval(-.119,1.392,.54,.128,.128,.036,bronzeDark,-.241,.061,0,12)
         hoop(-.119,1.392,.576,.114,.114,.016,rub,16,-.241)
         rod([-.119,1.393,.603],[-.18,1.431,.585],.009,rub)
         rod([-.118,1.393,.601],[-.075,1.47,.575],.008,rub)
         tube([[-.18,1.298,.538,.012],[-.229,1.161,.469,.013],[-.193,.914,.423,.012],
            [-.185,.867,.363,.014],[-.098,.971,.204,.013]],gold,5,null,2)
         for(let i=0;i<4;i++)oval(.036,.76+i*.081,.179,.029,.031,.029,rub,0,0,0,5)
      })
   }
   function hatter(F){
      const {mid,fine,group,oval,tube,hoop,sheet}=F,n=fine?14:mid?7:10
      group(1.817,.077,.468,-.883,.026,.024,()=>{
         oval(-.035,.783,-.127,.412,.471,.332,bronze,.147,0,0,n)
         tube([[0,.694,-.145,.296,.299],[0,.946,-.175,.231,.28],
            [0,1.203,-.079,.287,.221],[0,1.348,.006,.337,.264],[0,1.432,.04,.219,.178]],honey,n)
         for(let h of S){
            tube([[.166*h,.774,-.066,.133],[.29*h,.662,.172,.154],[.269*h,.52,.365,.142],
               [.204*h,.286,.201,.093],[.184*h,.179,.091,.085]],bronze,n)
            oval(.181*h,.088,.208,.146,.107,.251,gold,.147,h*.291,0,n)
            tube([[h*.282,1.31,-.008,.112],[h*.421,1.208,.058,.097],[h*.49,1.091,.139,.139],
               [h*.335,1.029,.313,.092],[h*.152,1.226,.364,.087]],bronze,n)
            oval(h*.141,1.291,.394,.087,.128,.083,gold,-.242,0,-.123,n)
            tube([[h*.207,1.446,.062,.049],[h*.176,1.283,.197,.079],[h*.063,.951,.123,.021]],gold,7)
         }
         group(0,1.654,.076,-.224,-.194,-.109,()=>{
            window.CityParkCast.portrait(F,false,true)
            oval(0,-.058,.184,.046,.062,.101,wax,.363,0,0,n)
            for(let h of S)oval(h*.119,-.031,.096,.051,.044,.044,gold)
            oval(0,.151,-.022,.376,.043,.336,gold,.017,0,.092,n*2)
            tube([[0,.128,-.032,.229,.216],[0,.227,-.043,.204,.206],[0,.543,-.091,.251,.24],
                [0,.599,-.108,.281,.268],[0,.634,-.114,.279,.268]],honey,n*2,[1,0,0])
            hoop(0,.246,-.043,.223,.211,.034,bronzeDark,n,1.738)
            if(!mid)sheet(4,4,(u,v)=>[.151*(u-.52),.353+.11*v,-.067+.241-.043*(u-.52)**2],wax)
         },1.213)
         if(!mid){
            oval(.027,1.381,.347,.158,.073,.114,mahogany)
            hoop(.027,1.414,.347,.142,.122,.021,wax,14,HALF)
            hoop(-.132,1.36,.351,.043,.057,.012,gold,9)
         }
      })
   }
   function cats(F){
      const {mid,fine,oval,group,tube,hoop}=F,n=fine?10:mid?5:8
      function tabby(small){
         const c=small?bronze:mahogany
         oval(0,.088,-.014,.193,.248,.173,c,.17,0,.11,n)
         oval(0,.34,.044,.212,.177,.184,c,.09,.09,0,n)
         for(let h of S){
            tube([[.114*h,.39,.026,.083],[.143*h,.472,-.016,.063],[.177*h,.595,.033,.008]],honey,n)
            oval(.108*h,.341,.194,.053,.026,.018,gold,.1,.35*h,h*.291,6)
            oval(.091*h,.344,.208,.011,.023,.009,umber,0,0,0,5)
            oval(.052*h,.287,.206,.07,.047,.031,honey,0,0,0,6)
            oval(.139*h,.025,.088,.075,.163,.074,bronze,-.576,0,0,n)
            oval(.169*h,-.116,.152,.081,.064,.103,gold,-.422,.31,0,n)
            if(!small)tube([[.004*h,.21,.201,.012],[.072*h,.213,.197,.014],[.147*h,.261,.152,.009]],wax,5)
         }
         oval(0,.288,.232,.033,.021,.021,bronzeDark)
         tube([[0,.057,-.116,.067],[.243,-.062,-.147,.07],[.391,.068,-.166,.059],[.375,.278,-.147,.045],
            [.269,.287,-.102,.034],[.273,.227,-.067,.021]],c,n,null,fine?2:1)
      }
      group(-.048,1.786,.686,-.328,.051,-.214,()=>tabby(true),.72)
      tube([[-.694,1.419,-.543,.251],[-.813,1.73,-.583,.157],[-.773,1.991,-.514,.146],
           [-.921,2.191,-.469,.084]],bronzeDark,n)
      group(-.884,2.279,-.457,.388,.235,.144,()=>tabby(false),1.072)
      // The small figure emerging from the vessel on the rear side.
      group(.717,1.259,-1.124,2.361,.154,-.314,()=>{
         oval(0,0,0,.272,.242,.264,honey,0,0,0,n)
         hoop(.231,.047,-.012,.147,.153,.033,rub,14)
         hoop(0,.163,0,.238,.219,.034,wax,n,HALF)
         oval(0,.312,.028,.153,.143,.177,gold)
         oval(0,.284,.135,.08,.091,.146,wax)
         oval(0,.248,.279,.031,.033,.029,umber)
         for(let h of S){
            oval(h*.123,.437,-.016,.105,.108,.055,mahogany)
            oval(h*.084,.343,.169,.016,.019,.012,umber)
            oval(h*.123,.196,.194,.043,.028,.056,gold)
         }
      })
   }
   function storyteller(F){
      const {fine,mid,tube,oval,group,sheet,hoop}=F,n=fine?16:mid?7:11,r=fine?2:1
      const coat=0x805333
      tube([[.019,.675,-.104,.279,.244],[.052,.806,-.163,.406,.316],[.042,1.011,-.166,.333,.263],
         [.027,1.191,-.113,.291,.216],[-.021,1.384,-.089,.376,.247],[-.057,1.603,-.073,.405,.251],
         [-.105,1.704,-.046,.267,.187],[-.119,1.728,-.027,.183,.136]],coat,n,[1,0,0],r)
      for(let h of S){
         const l=h===1
         const x=l?.376:-.154,z=l?.668:.486
         tube([[.155*h,.856,-.092,.151,.212],[.204*h,.908,.137,.184,.161],
            [x,.91,z-.166,.142,.154],[x,.857,z,.153,.134],
            [x+.022,.779,z+.013,.145,.131],[x+.061,.553,z+.062,.124,.111],
            [x+.085,.286,z+.136,.103,.097],[x+.091,.181,z+.155,.118,.103]],mahogany,n,[1,0,0],r)
         const dx=x+.092,dz=z+.151
         group(dx,0,dz,l?.193:-.156,0,0,()=>{
            tube([[0,.097,-.101,.089,.091],[0,.113,.024,.124,.114],[0,.064,.159,.124,.079],
               [0,.051,.302,.101,.062],[0,.044,.344,.046,.042]],bronze,n,[1,0,0])
            oval(0,.041,.122,.13,.052,.244,gold,0,0,0,n)
            if(!mid)for(let i=0;i<4;i++)oval(0,.212-.018*i,.017+.038*i,.091,.018,.017,gold,0,0,0,6)
         })
         if(!mid){
            for(let j=0;j<5;j++){
               const t=j*1.14-.861
               tube([[x+.118*cos(t),.714,z+.117*sin(t)+.033,.012],
                 [x+.062+.11*cos(t+.17),.538,z+.111*sin(t)+.079,.016],
                 [x+.095+.089*cos(t-.06),.286,z+.087*sin(t)+.144,.013],
                 [x+.094+.087*cos(t+.37),.213,z+.099*sin(t)+.164,.005]],bronze,5)
            }
            const edge=(u,v)=>{
               const m=sin(v*pi),k=.035*sin(15*u+4*v)
               return [.023+h*(.015+.438*u+.016*m),1.177-v*(.586+.269*(1-u))+k,.087+.469*m-.336*u*u+k,.931+.221*cos(15*u)]
            }
            sheet(13,9,edge,coat)
            tube([0,.3,.7,1].map(j=>[...edge(.012,j).slice(0,3),.016]),bronze,5)
         }
      }
      // Sleeves turn into the hand above the duck and the forearm
      // balancing the open book. Both lapels cut across the button line.
      tube([[-.361,1.559,-.087,.177],[-.48,1.497,-.008,.142],[-.553,1.317,.092,.118],
         [-.654,1.231,.138,.142],[-.698,1.118,.236,.109],[-.801,.962,.384,.097],
         [-.87,.866,.437,.093]],bronze,n,null,r)
      tube([[.315,1.602,-.119,.159],[.397,1.503,-.023,.132],[.551,1.346,.12,.128],
         [.647,1.29,.186,.117],[.665,1.232,.24,.134],[.57,1.169,.322,.121],
         [.451,1.116,.4,.083]],bronze,n,null,r)
      oval(.434,1.117,.488,.127,.076,.093,honey,.192,0,-.333,n)
      oval(-.927,.838,.483,.114,.052,.114,gold,-.031,-.574,-.102,n)
      for(let j=0;j<4;j++){
         const d=.048*(j-1.5)
         tube([[-.969+d,.839,.521-d*.42,.028],[-1.017+d,.804,.595-d*.327,.023],
            [-1.041+1.42*d,.732,.623-d*.279,.017],[-1.047+1.46*d,.721,.605,.009]],gold,6)
      }
      tube([[-.874,.856,.544,.036],[-.873,.849,.632,.027],[-.897,.823,.659,.019]],gold,6)
      for(let h of S){
         tube([[h*.082-.092,1.772,.08,.042,.064],[h*.173-.086,1.701,.128,.064,.035],
            [h*.222-.067,1.616,.153,.057,.052],[h*.171-.053,1.577,.166,.054,.033],
            [h*.172-.035,1.53,.156,.069,.033],[h*.04-.018,1.375,.17,.014,.017]],honey,n,[1,0,0])
      }
      if(!mid)for(let h of S){
         // Raglan creases and stitching catch a narrower band of sky
         // than the larger cloth panels.
         for(let i=0;i<5;i++){
            const p=i*.051,dy=i*.034
            tube([[h*(.208+p),1.258+dy,.134-p*.776,.006],
               [h*(.138+p),1.182+dy*.412,.16-p*.392,.012],
               [h*(.059+p),1.151+dy*.481,.159-p*.281,.007]],i%2?honey:bronze,5)
            tube([[h*.103,1.715+dy*.292,.099,.012],[h*(.108+p),1.571+dy*.691,.193-p*.237,.014],
               [h*(.019+p),1.414+dy,.197-p*.111,.007]],bronze,5)
         }
      }
      if(!mid)for(let i=0;i<4;i++)oval(.012,1.34-i*.092,.157-.024*i,.023,.023,.012,gold,0,0,0,7)
      group(.285,1.106,.54,.178,-.147,-.071,()=>{
         for(let h of S){
            const page=(u,v,i)=>[u*h*.322,.051*u-.032*sin(pi*u)+u*(h===1?.167:0)+i,(v-.5)*.444]
            for(let j=0;j<(mid?1:4);j++)sheet(8,2,(u,v)=>page(u,v,.012*j),j===0?bronzeDark:wax)
            if(!mid)for(let j=0;j<10;j++){
               const v=.085+.081*j
               tube([.111,.393,.594,.836].map(u=>[...page(u,v,.039),.003]),mahogany,4)
            }
         }
      })
      // Top hat beside the reader.
      oval(-.851,.737,-.097,.258,.027,.231,bronze)
      tube([[-.851,.724,-.097,.174,.162],[-.851,.937,-.107,.151,.151],[-.845,1.022,-.111,.193,.183]],coat,n)
   }
   function andersenHead(F){
      const {fine,mid,oval,tube,hoop,group,rod}=F,n=fine?14:mid?6:9
      group(-.125,1.983,.053,-.296,.259,.037,()=>{
         window.CityParkCast.portrait(F,false,true)
         tube([[0,.013,.156,.027],[0,-.039,.184,.024],[0,-.067,.211,.022],[0,-.079,.18,.024]],gold,7)
         for(let i of S){
            for(let j=0;j<(mid?1:7);j++){
               const t=j/7
               tube([[.116*i,.192,.046-.195*t,.042],[.171*i,.124,.062-.159*t,.046],
                  [.162*i,.049,.001-.115*t,.031],[.141*i,-.037,-.046-.128*t,.029],
                  [.182*i,-.068,-.064-.084*t,.016]],j%2?bronzeDark:bronze,n)
            }
            oval(.091*i,-.222,.121,.089,.048,.061,bronze,-.472,i*.172,-i*.339,n)
         }
         oval(0,-.227,.149,.039,.051,.052,gold)
         oval(0,-.246,-.019,.127,.169,.124,mahogany)
      },1.163)
      group(-1.019,.067,.983,-.614,-.177,-.046,()=>{
         oval(0,.193,.012,.123,.154,.201,gold,.441,0,0,n)
         tube([[0,.171,.077,.097],[0,.298,.136,.075],[0,.389,.177,.052],
           [0,.501,.166,.041],[0,.556,.123,.047]],honey,n,null,2)
         oval(0,.545,.134,.077,.094,.089,wax,.273,0,0,n)
         tube([[0,.553,.091,.062,.016],[0,.586,.033,.056,.021],[0,.621,-.009,.025,.009]],honey,8)
         for(let i of S){
            oval(.106*i,.218,.035,.041,.086,.161,bronze,.673,0,0,n)
            oval(.067*i,.561,.105,.017,.014,.013,umber,0,0,0,6)
            rod([.038*i,.117,.029],[.061*i,.021,.065],.017,bronze,5)
            oval(.062*i,.013,.041,.043,.014,.069,honey,0,.224*i,0,n)
         }
      })
   }
   function promenadeTrees(){
      if(!slips.length)return
      // Three measured centres were on the granite lip itself. Keep
      // their diameters and crowns, setting roots behind the bank rail.
      const sizes=[[11.34,5.36,.164,8,1.336],[15,6.34,.329,8,4.713],[10.15,4.22,.173,3,.829]]
      const points=slips.map(([x,z],i)=>[x,ground(x,z)-.113,z,...sizes[i]])
      k.world?.motion?.t?.planted?.(points,{name:'Conservatory overlook',far:!near})
   }
   function shoreBenches(start){
      for(let i=start;i<start+7&&i<quays.length;i++){
         const [x,z,a,d]=quays[i],y=grade(x,z)??ground(x,z)+.042
         G(x,y,z,a,()=>{
            const c=[0x31574a,0x335749,0x21443d,0x264a40,0x335146][i%5]
            if(!near){
               B(0,.398,0,d,.111,.486,c)
               B(0,.714,-.262,d,.462,.082,c,null,0,-.137)
               return
            }
            for(let h of S){
               const u=h*(d*.5-.312)
               bar(u,-.095,-.061,u,.407,-.17,.043,iron,metal,true)
               bar(u,-.099,.17,u,.406,.099,.042,iron,metal,true)
               bar(u,.349,-.149,u,.933,-.31,.047,iron,metal,true)
               bar(u,.389,-.161,u,.389,.238,.052,iron,metal,true)
               bar(u,.683,-.268,u,.628,.19,.036,iron,metal,true)
               bar(u,.628,.19,u,.409,.229,.046,iron,metal,true)
            }
            B(0,.374,-.171,d*.79,.081,.055,iron,metal)
            for(let j=0;j<5;j++){
               B(0,.419,-.164+j*.097,d,.058,.085,j===1?0x254939:c)
               B(0,.501+j*.092,-.183-j*.023,d,.078,.046,j===4?0x385b4d:c,null,0,-.243)
            }
            if(i%3!==1)B(0,.868,-.243,.309,.069,.012,0xae8853,metal,0,-.243)
         })
      }
   }
   function shoreLights(start){
      for(let i=start;i<start+6&&i<lanterns.length;i++){
         const [x,z,a]=lanterns[i],y=grade(x,z)??ground(x,z)+.06
         if(!near){
            B(x,y+1.874,z,.134,3.841,.134,iron)
            dot(x,y+3.791,z,.182,.263,.182,stone);continue
         }
         ring(x,z,[[.231,y-.171],[.214,y+.088],[.156,y+.111],[.147,y+.422],[.176,y+.471],
            [.105,y+.624],[.081,y+.734],[.051,y+3.159],[.123,y+3.195],[.123,y+3.292],[.064,y+3.357],
            [.089,y+3.478],[.163,y+3.574]],9,metal,0x2d322e)
         const opal=mat('park opal',{roughness:.312,color:0xebdbba,emissive:0xfdd69f,emissiveIntensity:.384})
         dot(x,y+3.779,z,.216,.329,.216,opal)
         ring(x,z,[[.204,y+3.89],[.238,y+3.923],[.161,y+4.042],[.061,y+4.103],[.018,y+4.176]],9,metal,iron)
         for(let j=0;j<4;j++){
            const u=sin(a+j*HALF),v=cos(a+j*HALF)
            bar(x+.132*u,y+3.531,z+.132*v,x+.212*u,y+3.83,z+.212*v,.014,iron,metal)
            B(x+.087*u,y+.874,z+.087*v,.022,.474,.014,steel,metal,a+j*HALF)
         }
         if(i%4===2){
            G(x,y,z,a,()=>{
               B(0,1.962,.067,.333,.484,.052,iron,metal)
               notice(0,1.962,.099,.307,.461,3)
               for(let h of S)B(0,1.969+h*.186,-.017,.163,.028,.113,steel,metal)
            })
         }
      }
   }
   function shoreFence(start){
      if(!near)return
      const beds=nursery
      const R=k.rng(81091+start)
      for(let i=start;i<start+19&&i<fences.length;i++){
         let [,,a,n,x,z,u,v]=fences[i]
         const y=ground(x,z)+.048,Y=ground(u,v)+.048
         bar(x,y-.229,z,x,y+.82,z,.039,iron,metal,true)
         bar(x,y+.722,z,u,Y+.722,v,.031,iron,metal,true)
         bar(x,y+.209,z,u,Y+.209,v,.026,iron,metal,true)
         for(let j=1;j<(full?4:2);j++){
            const t=j/(full?4:2)
            B(mix(x,u,t),mix(y,Y,t)+.481,mix(z,v,t),.015,.519,.022,iron,metal,a)
         }
         if(i%2===0){
            const p=groves[i]
            if(!p)continue
            const [l,t]=p,h=ground(l,t)-.095
            if(spoke(poet,l,t)<poet[3]+.39)continue
            beds?.add(i%6===4?'grass':'laurel',l,h,t,2.32+.868*R(),.737+.621*R(),i%8===2?0x9baa67:0xa4bf8a)
            if(full&&i%6===0)beds?.add('grass',l+.671,h,t+.53,.998,.596,0xc6b379)
         }
      }
   }
   function runoff(){
      if(!near)return
      const R=k.rng(784)
      for(let a of [3.19,21.45,54.19,68.21,135.21,154.34,170.27,203.55,230.11,251.2,272.44,298.27,318.83,333.32,356.14]){
         const [x,z,yaw]=along(a,.972)
         const y=grade(x,z)
         if(y==null)continue
         G(x,y,z,yaw,()=>{
            B(0,.002,0,.447,.007,.312,0x494640)
            for(let i=0;i<9;i++)B(.188-.047*i,.009,0,.022,.007,.304,0x77716a,metal)
            for(let h of S)B(0,.012,h*.153,.459,.009,.025,0x6b655d,metal)
         })
      }
      for(let j=0;j<(full?276:142);j++){
         const a=R()*rimLength
         if(a>69.9&&a<126.51)continue
         const d=R()<.67?4.951-R()*.812:.694+R()*.573
         const [x,z]=station(a,d),y=grade(x,z)
         if(y==null)continue
         const t=R()*TAU,w=.024+R()*.023,h=.038+R()*.045
         const c=[0x8d6737,0x817349,0x694e30,0x6c723a,0x8d7240][j%5]
         const a0=[x+sin(t)*h,y+.011,z+cos(t)*h],a1=[x+cos(t)*w,y+.007,z-sin(t)*w]
         const a2=[x-sin(t)*h,y+.011,z-cos(t)*h],a3=[x-cos(t)*w,y+.013,z+sin(t)*w]
         quad(a0,a1,a2,a3,lambert,null,c)
      }
   }
   function circuit(){
      if(!rim.length)return
      phase(promenadeTrees)
      if(far)return
      for(let i=0;i<quays.length;i+=7)phase(function slats(){shoreBenches(i)})
      for(let i=0;i<lanterns.length;i+=6)phase(function ironStandards(){shoreLights(i)})
      for(let i=0;i<fences.length;i+=19)phase(function rails(){shoreFence(i)})
      phase(runoff)
   }
   // The eight sloops share one hull, foresail and main. The sailcloth
   // panels are cambered strips, with leech, foot, headboard and bolt rope.
   const radio=window.KerbsRadio?.(k)
   const enamel=[0xad3323,0x173959,0x3c634b,0x965432,0x1b3e5a,0x533940,0x154f5d,0x404c55]
   function sailcloth(){
      if(cache.sailcloth)return cache.sailcloth
      const map=k.tex(1024,1024,g=>{
         const palette=['#b83b22','#234976','#3d694f','#ab5a28','#416591','#722d48','#25676d','#394251']
         const tissue=['#eee6d0','#ebe4cf','#f2f2e7','#eee5c7']
         for(let i=0;i<8;i++){
            const u=i%4*256,v=floor(i/4)*512
            g.save();g.translate(u,v)
            g.fillStyle=tissue[i%4];g.fillRect(0,0,256,512)
            const glow=g.createLinearGradient(0,0,256,0)
            glow.addColorStop(0,'#80583825');glow.addColorStop(.24,'#fff6dc26')
            glow.addColorStop(.93,'#76533108');glow.addColorStop(1,'#7b553228')
            g.fillStyle=glow;g.fillRect(0,0,256,512)
            g.fillStyle=palette[i];g.fillRect(0,0,256,99);g.fillRect(0,105,256,8)
            g.fillRect(0,484,256,28);g.fillRect(0,462,256,8)
            g.fillStyle='#ce9a4a';g.fillRect(0,116,256,4);g.fillRect(0,475,256,4)
            for(let j=1;j<=9;j++){
               g.fillStyle='#60452e49';g.fillRect(1,51*j,254,2)
               g.fillStyle='#fcf5de56';g.fillRect(1,51*j-1,254,1)
            }
            g.fillStyle='#443b2c25';g.fillRect(0,0,13,512)
            g.fillStyle='#ffeed1a3';g.fillRect(10,0,2,512)
            for(let j=12;j<256;j+=6){g.fillStyle='#59483644';g.fillRect(j,444,3,1)}
            g.fillStyle='#252e38';g.font='bold 57px Arial';g.textAlign='center'
            g.fillText([76,21,57,38,11,63,27,49][i],65,273)
            g.font='bold 23px Arial';g.fillText('N  Y',53,209)
            g.beginPath();g.moveTo(32,164);g.lineTo(54,128);g.lineTo(54,164)
            g.closePath();g.fill()
            g.fillStyle=palette[i];g.fillRect(31,168,35,5);g.restore()
         }
      })
      const m=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.762,vertexColors:true})
      m.userData.noShadow=true
      m.onBeforeCompile=q=>{
         q.vertexShader='attribute vec2 issue;\n'+q.vertexShader.replace('#include <uv_vertex>',`
           #include <uv_vertex>
           vMapUv=vMapUv*vec2(.25,.5)+issue;
         `)
         q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>',`
           vec2 card=fract(vMapUv*vec2(4.,2.));
           vec2 paper=vMapUv;
           if(!gl_FrontFacing&&card.y>.421&&card.y<.641&&card.x>.072&&card.x<.436)
              paper.x+=(.5078125-2.*card.x)*.25;
           diffuseColor*=texture2D(map,paper);
         `).replace('#include <opaque_fragment>',`
           outgoingLight+=diffuseColor.rgb*(.062+.049*abs(normal.x));
           #include <opaque_fragment>
         `)
      }
      m.customProgramCacheKey=()=>'kerbs-linen-2'
      k.inMotion?.(m)
      return cache.sailcloth=m
   }
   function sailing(kind){
      if(!radio||far)return
      const P=[],I=[],U=[],Q=[],V=new T.Vector3(),W=new T.Vector3(),L=new T.Vector3()
      function point(x,y,z,c,l=1,u=0,v=0){
         const p=tint(c)
         Q.push(p[0]*l,p[1]*l,p[2]*l);U.push(u,v);P.push(x,y,z)
      }
      function rect(a,b,c,d,col,light=1){
         const i=P.length/3
         for(const p of [a,b,c,d])point(...p,col,light)
         I.push(i,i+1,i+2,i,i+2,i+3)
      }
      function section(x,y,z,a,h,d,col){
         const p=(s,t,v)=>[x+s*a*.5,y+t*h*.5,z+v*d*.5]
         rect(p(-1,1,-1),p(-1,1,1),p(1,1,1),p(1,1,-1),col)
         for(let i of S){
            rect(p(i,-1,-1),p(i,1,-1),p(i,1,1),p(i,-1,1),col,.81)
            rect(p(-1,-1,i),p(-1,1,i),p(1,1,i),p(1,-1,i),col,.72)
         }
      }
      function wire(a,b,r,c){
         V.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
         W.set(1,0,0).cross(V).normalize().multiplyScalar(r)
         L.crossVectors(V,W)
         const p=(q,t,d)=>[q[0]+t*W.x+d*L.x,q[1]+t*W.y+d*L.y,q[2]+t*W.z+d*L.z]
         rect(p(a,-1,0),p(a,1,0),p(b,1,0),p(b,-1,0),c)
         rect(p(a,0,-1),p(a,0,1),p(b,0,1),p(b,0,-1),c,.79)
      }
      if(kind===0){
         // Transom, flared sheer, cream strakes and sprung deck planking.
         const n=near?21:9
         function sheer(t,j){
            const z=-.594+1.23*t,w=.169*pow(max(.007,1-(1.43*t-.472)**2),.706)*(1-.46*pow(1-t,6))
            const y=.079+.044*(t-.21)**2
            return [[0,-.079],[.73*w,-.046],[.94*w,.004],[.965*w,.021],[w,y-.011],[w,y],[0,y+.014]][j].concat(z)
         }
         for(let h of S)for(let j=0;j<6;j++)for(let i=0;i<n;i++){
            function ship(s,d){
               const q=sheer((i+s)/n,j+d)
               return [h*q[0],q[1],q[2]]
            }
            rect(ship(0,0),ship(1,0),ship(1,1),ship(0,1),[0x222d36,0x893224,navy,0xece6d6,0x744327,0xab6a40][j],.86+.13*i/n)
         }
         for(let j=0;j<6;j++){
            const a=sheer(0,j),b=sheer(0,j+1)
            rect(a,b,[-b[0],b[1],b[2]],[-a[0],a[1],a[2]],j<2?navy:cream)
         }
         wire([0,.088,0],[0,1.615,0],.012,0x91633e)
         wire([0,1.577,0],[0,.096,-.569],.0022,0xb4a282)
         wire([0,1.59,0],[0,.129,.604],.0025,0x6a5e4b)
         if(near){
            section(0,.119,-.157,.185,.063,.292,0xe1d3b1)
            section(0,.154,-.153,.192,.016,.302,0x593822)
            section(0,.169,-.119,.124,.018,.141,0xb08857)
            section(0,.112,-.421,.149,.029,.12,0x744225)
            section(0,.125,-.43,.113,.007,.087,0x2b3439)
            section(0,.108,.326,.094,.021,.148,0x8a532a)
            for(let i of S){
               wire([.151*i,.082,-.107],[0,1.47,0],.0022,0xc2baa7)
               wire([.147*i,.09,.156],[.055*i,.827,0],.0019,0xb6a68e)
               wire([.055*i,.827,0],[0,1.511,0],.0019,0xb6a68e)
               wire([.055*i,.827,0],[0,.827,0],.0042,brass)
               for(let j=0;j<3;j++){
                 section(.049*i,.129,-.245+j*.076,.094,.029,.034,0x334352)
                 section(.105*i,.101,-.299+j*.256,.014,.034,.024,chrome)
               }
               for(let j=0;j<4;j++){
                 const x=(j+.53)*.029*i
                 for(let q=1;q<n;q++){
                    const w=sheer(q/n,5),p=sheer((q+1)/n,5)
                    if(min(p[0],w[0])<=abs(x)+.005)continue
                    const point=r=>[x,r[1]+.0156-.014*abs(x)/r[0],r[2]]
                    wire(point(w),point(p),.00146,0x633f26)
                 }
               }
            }
         }
      }else if(kind===1||kind===2){
         const main=kind===1,n=near?9:4,m=near?10:4
         for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
            const u=i/n,v=j/m,width=main?mix(.508,.048,v):mix(.378,.012,v),index=P.length/3
            const belly=sin(u*pi)*sin((.84*v+.063)*pi)*width
            const z=main?-.012-u*width:.59-v*.559-u*width
            const y=main?.236+1.326*v+.016*u*(1-v):.198+1.181*v+.063*u*(1-v)
            point(.122*belly,y,z,0xffffff,.923+.077*sin(u*pi),main?.021-.019*v-.002+u*width/.514:.806+.153*u,.019+.963*v)
            if(i&&j)I.push(index-n-2,index-n-1,index,index-n-2,index,index-1)
         }
      }else if(kind===3){
         wire([0,.222,0],[0,.222,-.539],.0093,0x8c562e)
         wire([0,.149,-.118],[0,.225,-.391],.0028,0x6b5b43)
         section(0,1.606,0,.024,.027,.027,brass)
         rect([0,1.603,-.007],[0,1.552,-.007],[.023,1.567,-.148],[.023,1.58,-.117],0xbc3625)
      }else{
         section(0,.066,-.013,.007,.136,.026,0x79472b)
         wire([0,.132,.008],[0,.178,.191],.009,0x754127)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(P,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
      g.setAttribute('color',new T.Float32BufferAttribute(Q,3))
      g.setIndex(I);g.computeVertexNormals()
      const cloth=kind===1||kind===2
      const material=cloth?sailcloth():mat('regatta',{roughness:.412,metalness:.123,vertexColors:true})
      if(!cloth){material.userData.noShadow=true;k.inMotion?.(material)}
      const o=new T.InstancedMesh(g,material,radio.fleet.length)
      if(cloth){
         const uv=[]
         for(let i=0;i<radio.fleet.length;i++)uv.push((i%4)*.25,.5-.5*floor(i/4))
         g.setAttribute('issue',new T.InstancedBufferAttribute(new Float32Array(uv),2))
      }
      o.name=['Hull and stays','Main','Jib','Boom','Tiller'][kind]+' · Conservatory Water'
      o.matrixAutoUpdate=false
      o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      o.boundingSphere=new T.Sphere(new T.Vector3(-652.43,14.37,-6383.53),76.6)
      o.receiveShadow=true
      o.userData.kerbsPart=kind
      g.addEventListener('dispose',()=>o.dispose());k.parent.add(o)
   }
   function marks(){
      if(!radio||far)return
      const g=new T.SphereGeometry(1,9,6)
      const m=mat('marks',{roughness:.34,metalness:.033});m.userData.noShadow=true;k.inMotion?.(m)
      const o=new T.InstancedMesh(g,m,radio.gates.length*4)
      o.name='Windswept race buoys';o.userData.kerbsPart=5;o.matrixAutoUpdate=false
      o.boundingSphere=new T.Sphere(new T.Vector3(-652.43,13.67,-6383.53),75)
      o.receiveShadow=true
      for(let i=0;i<radio.gates.length*4;i++)o.setColorAt(i,colour.setHex(white))
      g.addEventListener('dispose',()=>o.dispose());k.parent.add(o)
      const state=k.parent.userData.kerbs={radio,time:k.time,M:new T.Matrix4(),N:new T.Matrix4(),e:new T.Euler(),v:new T.Vector3(),color:new T.Color(),stamp:-1,index:-2}
      rig(k.parent,state)
   }
   phase(granite);phase(asphalt);phase(textures);phase(masonry);phase(patina);phase(letters)
   G(OX,0,OZ,A,()=>{
      phase(waterside);phase(terrace);phase(pier);building();circuit();phase(planters)
      if(!far)for(let h of S)phase(function hedges(){laurels(h)})
      phase(furniture);phase(cafe);phase(courts);phase(courtFurniture);phase(bronzes)
      if(nursery)phase(function shorePlanting(){nursery.flush()})
   })
   if(!far){
      for(let i=0;i<5;i++)phase(function rigging(){sailing(i)})
      phase(marks)
   }
 }
 const bins=['1087579']
 ;(window.Landmarks||={}).kerbs={label:'Conservatory Water and Kerbs Memorial Boathouse',
   lon:-73.96714312221695,lat:40.77423148917107,north:29,absoluteY:true,
   w:152,depth:236,h:17,bins,ignoreBins:bins,nearRange:149,midRange:356,
   phased:true,phaseMid:true,phaseFar:true,init,build,prepareView,walk,block,relief,
   seats,maskTree,maskFurniture,groundDelta,
   get length(){return rimLength},
   promenade(s,d=1.942){
      if(!rim.length)return
      const [x,z]=station(s,d)
      return [x-X0,z-Z0,grade(x,z)??ground(x,z)]
   },
   park:{turf:[-745,-6525,-560,-6252],local:park,grass}}
})()
