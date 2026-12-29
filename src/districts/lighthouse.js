'use strict'
// Jeffrey's Hook, just outside the south foot of the New York tower.
// Distances in metres, directions in the GWB approach frame.
;(()=>{
 const {sin,cos,PI:pi,hypot,abs,min,max,atan2}=Math,tau=2*pi,N=14.652963,ns=N*pi/180
 const sides=[-1,1],cache=new WeakMap()
 const tables=[[15.11,27.466,-.452],[26.379,38.921,.49],[24.162,30.377,.104]]
 const signPose=[7.34,2.053,.453]
 const path=[[0,0],[6.4,4.78],[14.71,10.72],[25.53,18.317],[34.452,23.619],[41.431,26.583],[49.926,27.092],[64.683,28.215],[76.305,30.551]]
 const aisles=[[[[4.21,3.16],...path.slice(1)],22,'walk',1.16,.44,2]]
 let terrain
 function init(k,b){
   const c=cos(b.ry),s=sin(b.ry)
   terrain=(x,z)=>k.height?.(b.x+c*x+s*z,b.z-s*x+c*z)||0
 }
 function walk(x,z){
   if(!terrain||x<2||x>78||z<0||z>33)return null
   for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j],X=u-a,Z=v-b
      const t=max(0,min(1,((x-a)*X+(z-b)*Z)/(X*X+Z*Z)))
      if(hypot(x-a-X*t,z-b-Z*t)<1.61+1.38*max(0,1-x/13))return terrain(x,z)+.063
   }
   return null
 }
 const circle=(x,z,r,n)=>Array.from({length:n},(_,i)=>[x+r*cos(i*tau/n),z+r*sin(i*tau/n)])
 const box=(x,z,w,d,a=0)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([u,v])=>[x+.5*(u*w*cos(a)+v*d*sin(a)),z+.5*(-u*w*sin(a)+v*d*cos(a))])
 const walls=[circle(0,0,3.484,32),box(signPose[0],signPose[1],1.48,.16,signPose[2])]
 for(let [x,z,a] of tables)walls.push(box(x,z,2.067,1.58,a))
 function block(x,z,eye){
   if(x<12.94||x>42.395||eye>7.74)return false
   return abs(abs(z+31.4)-22.65)<6.873
 }
 const red=0xbd2725,deep=0x812321,pale=0xf1eadc,iron=0x313532,gray=0x928880,bronze=0x676552
 function mats(k){
   if(cache.has(k.shared))return cache.get(k.shared)
   const T=k.T,r=k.rng(1209261)
   const stipple=k.tex(128,128,c=>{
      c.fillStyle='#f1f0ec';c.fillRect(0,0,128,128)
      for(let i=0;i<2603;i++){
         c.fillStyle=r()>.27?'#665d4e48':'#fff9e5a8'
         c.fillRect(r()*128,r()*128,.51+1.923*r(),.75+1.373*r())
      }
   })
   stipple.wrapS=stipple.wrapT=T.RepeatWrapping
   const marker=k.tex(512,384,c=>{
      c.fillStyle='#173c33';c.fillRect(0,0,512,384)
      c.fillStyle='#eceddd';c.fillRect(21,21,470,2);c.fillRect(21,362,470,2)
      c.textAlign='center';c.font='bold 30px Georgia'
      c.fillText('The Little Red Lighthouse',256,70)
      c.font='18px Arial'
      c.fillText('Jeffrey’s Hook   •   Fort Washington Park',256,101)
      c.fillStyle='#ea4d40';c.fillRect(66,206,49,102);c.fillRect(58,202,64,7)
      c.fillStyle='#eee8d5';c.fillRect(76,180,29,22);c.fillRect(65,177,51,4)
      c.fillRect(89,157,3,25);c.fillRect(52,306,75,7)
      c.textAlign='left';c.font='18px Georgia'
      ;['The iron tower began its life in','1880 at Sandy Hook, New Jersey.','In 1921 it came to this rocky point','on the Hudson River.','The George Washington Bridge','opened above it ten years later.'].forEach((s,i)=>c.fillText(s,172,169+26*i,324))
   })
   const enamel=new T.MeshStandardMaterial({color:0xdb3029,roughness:.38,metalness:.171,bumpMap:stipple,bumpScale:.001})
   const panel=new T.MeshStandardMaterial({map:marker,roughness:.869})
   const lenses=new T.MeshStandardMaterial({color:0x996956,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide,roughness:.14})
   const grit=new T.MeshStandardMaterial({map:stipple,vertexColors:true,roughness:.92,side:T.DoubleSide})
   const obj={enamel,panel,lenses,grit};cache.set(k.shared,obj);return obj
 }
 function build(k,b,lod=0){
   const {T,box:B,rod:R,plane:F,group:G,sphere:S}=k,near=!lod,far=lod===2
   const M=new T.Matrix4(),V=new T.Color(),r=k.rng(49003),m=far?{}:mats(k)
   const c=cos(b.ry),s=sin(b.ry)
   const at=(x,z)=>[b.x+c*x+s*z,b.z-s*x+c*z]
   const ground=(x,z)=>k.height?.(...at(x,z))||0
   const h=ground(0,0)
   const paint=m.enamel||red
   const rot=(a,f)=>G(0,0,0,a,f)
   function put(g,x,y,z,col,rx=0){
      k.add(g,col,M.makeRotationX(rx).setPosition(x,y,z));g.dispose()
   }
   function drum(y,a,b,height,col,n=near?48:far?12:24){
      put(new T.CylinderGeometry(b,a,height,n),0,y,0,col)
   }
   function ring(y,r,g,col,n=near?44:18){
      put(new T.TorusGeometry(r,g,near?6:4,n),0,y,0,col,pi/2)
   }
   function port(x,y,z,r,col){
      put(new T.CircleGeometry(r,near?20:9),x,y,z,col)
   }
   function lantern(){
      drum(9.589,1.159,1.15,.907,pale,20)
      drum(10.63,1.105,1.105,1.324,far?0x795e45:m.lenses,10)
      drum(11.235,1.23,1.252,.116,bronze,10)
      drum(11.536,1.264,.143,.568,0x56544c,10)
      drum(11.881,.185,.073,.238,bronze,10)
      if(far)return
      S(0,12.076,0,.148,.163,.148,0x405148)
      R(0,12.118,0,0,12.625,0,.021,bronze,6)
      drum(10.118,.447,.227,.511,0x493e29,10)
      drum(10.576,.238,.243,.741,0xd4a36c,12)
      for(let i=0;i<10;i++)rot(i*tau/10,()=>{
         B(0,10.627,1.107,.051,1.235,.068,pale)
         R(0,11.293,1.247,0,11.823,.127,.013,iron,4)
      })
      rot(ns,()=>{
         B(0,9.654,1.13,.614,.794,.094,0xbabbb7)
         F(0,9.657,1.184,.532,.709,pale)
         S(.218,9.616,1.202,.041,.032,.037,bronze)
      })
      ring(10.016,1.121,.04,pale,20)
      if(near)for(let i=0;i<7;i++)ring(10.314+.087*i,.251,.028,0xe5cfad,10)
   }
   function gallery(){
      drum(9.072,2.277,2.296,.171,deep)
      if(far)return
      ring(9.112,2.286,.047,red)
      for(let y of [9.674,10.183])ring(y,2.206,.022,0xa2a3a2,24)
      for(let i=0;i<12;i++)rot(tau*i/12,()=>{
         R(0,9.093,2.206,0,10.185,2.206,.028,gray,6)
         B(0,8.934,1.986,.14,.13,.528,deep)
         R(0,8.393,1.688,0,8.925,2.212,.054,deep,6)
         if(near){
            for(let y of [9.674,10.183])S(0,y,2.207,.049,.048,.049,gray)
            S(0,8.831,2.19,.071,.103,.076,deep)
            for(let j=0;j<5;j++){
               const p=i=>[0,8.428+.422*sin(i*pi/10),2.162-.445*cos(i*pi/10)]
               R(...p(j),...p(j+1),.029,red,5)
            }
         }
      })
   }
   const radius=y=>2.214-(y-.238)*.062
   function opening(angle,Y,door=false){
      const w=door?.993:.817,h=door?2.014:1.104,t=Y+h/2
      rot(angle,()=>{
         B(0,t,radius(t)+.067,w,h,.192,deep,0,-.062)
         B(0,t,radius(t)+.148,w-.096,h-.084,.084,red,0,-.062)
         B(0,Y,radius(Y)+.102,w+.15,.078,.229,red)
         const offset=i=>[cos(pi*i/12)*w*.488,Y+h-.09+.126*sin(pi*i/12),radius(Y+h)+.152]
         for(let j=0;j<12;j++)R(...offset(j),...offset(j+1),.034,deep,5)
         for(let j of sides){
            B(j*(w*.5-.04),t,radius(t)+.167,.061,h,.089,red,0,-.062)
            if(door)B(j*.26,t,radius(t)+.194,.441,h-.138,.037,red,0,-.062)
            else{
               B(j*.257,Y+h+.184,radius(Y+h)+.049,.608,.068,.391,deep,0,0,-j*.346)
               B(j*.391,Y+h+.051,radius(Y+h)+.067,.091,.222,.147,deep,0,-.345)
            }
            if(near)for(let l=.144;l<h-.07;l+=.158)S(j*(w/2-.044),Y+l,radius(Y+l)+.221,.018,.018,.014,deep)
         }
         if(door){
            B(0,t,radius(t)+.223,.02,h,.034,deep,0,-.062)
            B(.082,t,radius(t)+.27,.041,.195,.054,iron)
            return
         }
         const z=radius(t+.148)+.207
         port(0,t+.148,z,.204,deep)
         port(0,t+.148,z+.012,.171,Y<2?gray:0x415358)
         if(near)put(new T.TorusGeometry(.182,.019,5,19),0,t+.148,z+.018,red)
      })
   }
   function tower(){
      drum(-.577,3.461,3.444,1.593,0xb9aba0)
      drum(4.674,2.211,1.67,8.967,paint)
      if(!far){
         drum(.249,3.462,3.452,.144,0xafa59a)
         for(let y of [.364,2.816,5.468,7.636,8.909])ring(y,radius(y)+.016,.023,deep)
         opening(ns,.32,true)
         opening(ns+pi,1.355);opening(ns-pi*.5,4.218);opening(ns,6.179)
         for(let i=0;i<4;i++)rot(ns+i*pi/2,()=>{
            const z=radius(8.105)+.041
            port(0,8.105,z,.171,deep);port(0,8.105,z+.008,.139,0x465456)
            if(near)put(new T.TorusGeometry(.178,.026,5,15),0,8.105,z+.023,deep)
         })
         ring(8.11,radius(8.11)+.008,.016,deep)
         if(near)for(let i=0;i<17;i++)rot(tau*i/17,()=>{
            R(0,.348,radius(.348)+.006,0,8.938,radius(8.938)+.006,.009,red,4)
         })
      }
      gallery();lantern()
      if(far)return
      for(let y of [.413,2.549])ring(y,3.35,.032,iron)
      const n=near?146:42
      for(let i=0;i<n;i++)rot(tau*i/n+ns,()=>{
         const t=i%9===0?.03:.017
         R(0,.279,3.35,0,2.746,3.35,t,iron,5)
         if(near){
            B(0,2.734,3.35,.065,.065,.022,iron,0,0,pi/4)
            if(i%9===0)B(0,.32,3.35,.077,.089,.097,iron)
         }
      })
      rot(ns,()=>{
         for(let i of sides)B(i*.611,1.509,3.294,.067,2.431,.061,iron)
         B(0,1.224,3.387,1.247,.057,.066,iron)
         B(.421,1.37,3.402,.153,.219,.089,gray)
      })
   }
   function garden(){
      // A pair of wind-shaped crowns flank the walk. Low salt-tolerant
      // grasses follow the outside of the fence toward the riprap.
      const leaf=k.shared.hookLeaves||=new T.MeshLambertMaterial({
         vertexColors:true,side:T.DoubleSide,alphaTest:.33,
         map:k.tex(512,256,(g,w,h)=>{
            const rnd=k.rng(2115)
            for(let j=0;j<27;j++){
               let a=(rnd()-.5)*1.911,L=26+rnd()*151
               let x=128+L*.658*sin(a),y=216-L*cos(a)
               g.strokeStyle='#684b3c';g.lineWidth=1.45;g.beginPath();g.moveTo(128,246);g.quadraticCurveTo(128,203,x,y);g.stroke()
               for(let i=0;i<49;i++){
                  let t=rnd()*tau,f=Math.sqrt(rnd()),X=x+cos(t)*f*48,Y=y+sin(t)*f*36
                  if(X<4||X>249||Y<5||Y>246)continue
                  g.fillStyle='hsl('+(69+21*rnd())+',41%,'+(25+21*rnd()+.055*(188-Y))+'%)'
                  g.beginPath();g.ellipse(X,Y,3.41+6.1*rnd(),1.71+2.6*rnd(),.72*sin(t)+.45,0,tau);g.fill()
               }
            }
            for(let i=0;i<197;i++){
               let x=291+186*rnd(),d=(x-382)*.28+58*rnd()-29,h=28+(191-abs(d)*.94)*rnd(),dry=rnd()>.68
               g.strokeStyle=dry?'#b69950':'hsl('+(54+31*rnd())+',41%,'+(26+29*rnd())+'%)'
               g.lineWidth=1.11+rnd()*2.13;g.beginPath();g.moveTo(x,256)
               g.quadraticCurveTo(x,256-h*.837,x+d,256-h);g.stroke()
               if(dry&&h>106){g.fillStyle='#d9be79';g.beginPath();g.ellipse(x+d,256-h,2.5,16,d*-.018,0,tau);g.fill()}
            }
         })
      })
      const pos=[],uv=[],idx=[],col=[],rnd=k.rng(761)
      function branch(x,y,z,a,w,h,D,l,dry=false){
         let u=dry?.5:0,i=pos.length/3
         for(let t of [0,1])for(let d of [-.5,.5]){
            pos.push(x+d*w*cos(a)+D*t*sin(a),y+t*h,z-d*w*sin(a)+D*t*cos(a))
            uv.push(u+.25+d*.49,t*.989)
            const c=l*(t?1:.44);col.push(c,c,c)
         }
         idx.push(i,i+1,i+2,i+2,i+1,i+3)
      }
      for(let [x,z,H,lean] of [[8.7,19.7,10.3,1.7],[18.86,34.64,12.68,-1.46],[33.3,36.43,9.96,-1.96],[42.6,6.87,12.12,-1.21],[52.16,16.24,11.82,-1.9],[64.3,44.8,13.6,-.9]]){
         const y=ground(x,z),fork=[x+.73*lean,y+.32*H,z-.61]
         R(x,y-.47,z,...fork,H*.0218,0x574339,8)
         if(near)for(let j=0;j<5;j++){
            const a=j*2.399
            R(x+cos(a)*.47,y-.041,z+sin(a)*.47,x+.33*lean,y+.142*H,z-.269,.12,0x584639,6)
         }
         for(let j=0;j<9;j++){
            const a=2.399*j+.27*rnd(),w=H*(.43-.023*j+.07*rnd()),h=H*(.49+.044*j+.111*rnd())
            const p=(d,t)=>[x+lean+w*d*cos(a),y+h*t,z+w*d*sin(a)-.72]
            const elbow=p(.46,.774),end=p(.94,1)
            R(...fork,...elbow,H*.0111,0x493a32,6)
            R(...elbow,...end,H*.0067,0x554134,5)
            for(let d of sides){
               const ang=a+d*(.56+rnd()*.584),l=.95+rnd()*1.74
               const tip=[end[0]+l*cos(ang),end[1]+1.07*rnd(),end[2]+l*sin(ang)]
               R(...end,...tip,.041,0x534035,4)
               for(let i=0;i<9;i++){
                  const t=(i-2)/7,pt=end.map((u,k)=>u+t*(tip[k]-u))
                  const A=ang+2.399*i+rnd()*.36,b=.75+.394*rnd()+j*.033
                  const w=2.121+.65*rnd(),h=1.072+.88*rnd(),D=1.18+1.03*rnd()
                  if(near||i%2===0)branch(pt[0],pt[1]-.46,pt[2],A,w,h,D,b)
               }
            }
         }
      }
      if(near)for(let i=0;i<1148;i++){
         const edge=rnd()>.68,d=rnd()<.49?-1:1
         let x=3.91+44*rnd(),z=.689*x+d*(3.06+rnd()**2*3.71)
         if(edge){z=3+48*rnd();x=-3.53+.424*z+.37+2.58*rnd()}
         if(hypot(x,z)<4.13||z>24&&x>11.1&&x<27||x>34&&z>20.22)continue
         const y=ground(x,z),h=.245+.665*rnd()**2
         for(let j=0;j<2;j++)branch(x,y-.149,z,rnd()*pi+j,1.28,h,.073,.84+rnd()*.46,true)
      }
      const foliage=new T.BufferGeometry()
      for(let [a,v,n] of [['uv',uv,2],['position',pos,3],['color',col,3]])foliage.setAttribute(a,new T.Float32BufferAttribute(v,n))
      foliage.setIndex(idx);foliage.computeVertexNormals();k.add(foliage,leaf);foliage.dispose()
   }
   function landscape(){
      if(far)return
      // Site-specific Hudson riprap along the municipal edge.
      const bank=[[15,-85],[6,-54],[-3,-32],[-6,-21],[-7,-11],[-6,1],[-4,6],[.3,12],[2,22],[8,27],[11,40],[21,60],[28,70],[34,88]]
      const boulder=new T.IcosahedronGeometry(1,near?1:0),colors=[0x645c55,0x978679,0x756d67,0x4e4946,0x847f7c]
      const rock=boulder.attributes.position
      for(let i=0;i<rock.count;i++){
         let x=rock.getX(i),y=rock.getY(i),z=rock.getZ(i)
         rock.setXYZ(i,x*(1+.194*sin(z*6+y*1.95)),min(y,.731)+.148*x-.064*z,z-.146*cos(4.3*x+y))
      }
      boulder.computeVertexNormals()
      for(let j=1;j<bank.length;j++){
         const [a,z]=bank[j-1],[u,v]=bank[j],n=Math.ceil(hypot(a-u,z-v)/(near?.608:2.18))
         for(let i=0;i<n;i++){
            const x=a+(u-a)*i/n+(r()-.5)*3.81,q=z+(v-z)*i/n
            const R=.56+1.125*r(),y=ground(x,q)
            M.makeRotationY(6*r()).scale(new T.Vector3(R*.952,R*.744,R*1.211)).setPosition(x,y-.24,q)
            k.add(boulder,colors[r()*5|0],M)
         }
      }
      for(let [x,z,w,h] of [[4.4,7.68,1.02,.76],[5.74,9.73,.86,.57],[8.74,11.66,1.41,1.36],[9.72,13.51,.97,.59],[10.93,13.74,1.1,.743],[13.92,5.27,1.5,1.3],[11.42,3.73,.87,.41],[10.54,3.11,.86,.741],[21.51,9.16,1.73,.955],[28.23,24.65,1.257,.838]]){
         M.makeRotationY(6*r()).scale(new T.Vector3(w,h,w*.86)).setPosition(x,ground(x,z)-.141,z)
         k.add(boulder,colors[r()*5|0],M)
      }
      boulder.dispose()
      garden()

      let lengths=[0]
      for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
      const pos=[],uv=[],index=[],col=[]
      for(let j=1;j<path.length;j++){
         const n=Math.ceil((lengths[j]-lengths[j-1])/1.087)
         for(let i=j===1?0:1;i<=n;i++){
            const [x,z]=path[j-1],[X,Z]=path[j],u=x+(X-x)*i/n,v=z+(Z-z)*i/n,t=atan2(z-Z,X-x)
            const w=1.617+1.377*Math.max(0,1-u/13)
            for(let l of sides){
               let a=u+l*w*sin(t),b=v+l*w*cos(t)
               pos.push(a,ground(a,b)+.063,b);uv.push(a/2.73,b/2.73)
               V.set(0xa89c83);col.push(V.r,V.g,V.b)
            }
            const q=pos.length/3-4
            if(q>=0)index.push(q,q+1,q+2,q+2,q+1,q+3)
         }
      }
      // Return both edges into the graded lawn. Keep the same triangles
      // through the turns so no gaps open up on the down-slope side.
      const top=pos.length/3
      for(let j=0;j<top;j++){
         const i=top+j
         pos.push(pos[j*3],pos[j*3+1]-.441,pos[j*3+2]);uv.push(uv[j*2],uv[j*2+1]-.17);col.push(.166,.129,.073)
         if(j>=2)index.push(j-2,j,i,i,i-2,j-2)
      }
      const mesh=new T.BufferGeometry()
      for(let [a,v,n] of [['uv',uv,2],['position',pos,3],['color',col,3]])mesh.setAttribute(a,new T.Float32BufferAttribute(v,n))
      mesh.setIndex(index);mesh.computeVertexNormals();k.add(mesh,m.grit);mesh.dispose()
      if(!near)return
      for(let seg of [[-4,-6,2,-27],[-1,5,6.591,13],[6.591,13,9.431,18.8]]){
         const [x,z,u,v]=seg,n=Math.ceil(hypot(u-x,v-z)/2.771)
         let prev
         for(let i=0;i<=n;i++){
            const X=x+(u-x)*i/n,Z=z+(v-z)*i/n,H=ground(X,Z)
            R(X,H-.144,Z,X,H+1.035,Z,.038,iron,6)
            if(prev)for(let y of [.512,1.014])R(prev[0],prev[1]+y,prev[2],X,H+y,Z,.029,iron,5)
            prev=[X,H,Z]
         }
      }
      for(let d of sides){
         let prev
         for(let i=0;i<16;i++){
            let x=4.7+i*2.13-d*1.77,z=.689*(x+d*1.77)+d*(2.74+max(0,1-i/5)*.914)
            if(i>11)z-=(i-11)*.24
            if(i>7&&i<10&&d===1){prev=null;continue}
            const y=ground(x,z)
            R(x,y-.163,z,x,y+.918,z,.026,iron,6)
            if(prev)for(let h of [.211,.48,.811]){
               const [u,t,v]=prev,X=(x+u)/2,Z=(z+v)/2,Y=(y+t)*.5+h-.087
               R(u,t+h,v,X,Y,Z,.009,iron,4)
               R(X,Y,Z,x,y+h,z,.009,iron,4)
            }
            prev=[x,y,z]
         }
      }
      const [x,z,a]=signPose
      G(x,ground(x,z),z,a,()=>{
         B(0,1.282,0,1.47,1.148,.132,0x203633)
         const g=new T.PlaneGeometry(1.392,1.059)
         put(g,0,1.286,.073,m.panel)
         for(let t of sides)B(t*.513,.449,0,.072,1.349,.091,0x24362d)
      })
      for(let [x,z,a] of tables)G(x,ground(x,z),z,a,()=>{
         for(let i of sides){
            for(let j of sides)B(.692*i,.317,.341*j,.116,1.111,.087,gray,0,j*.609)
            B(.692*i,.414,0,.106,.094,1.651,gray)
            B(0,.465,i*.691,2.025,.074,.316,0x8e7558)
         }
         for(let i=-2;i<=2;i++)B(0,.822,i*.196,2.023,.062,.183,0x957552)
      })
   }
   G(b.x,0,b.z,b.ry,()=>{G(0,h,0,0,tower);landscape()})
 }
 window.Landmarks||={}
 window.Landmarks.lighthouse={lon:-73.94696161494036,lat:40.85024740827998,north:N,w:140,depth:170,h:15,bins:[],absoluteY:true,block,walls,build,init,walk,aisles}
})()
